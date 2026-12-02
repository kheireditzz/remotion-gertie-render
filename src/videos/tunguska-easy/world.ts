// Tunguska 1908 — EASY-RENDER version (TunguskaEasy, 720x1280, 30 fps, 2441 frames).
// The Siberian taiga: the Evenki camp at the origin, the cold clear Podkamennaya
// Tunguska river, the blast centre at (0,0,-48) where 80 million pines fall radially,
// the bare telegraph-pole trunks at the centre, the firecracker-analogy diorama at
// (-42,0,-30), and the bright-night square in Europe at (58,0,-36).
// MANY round-canopy pines, real grass blades, rocks, bushes, clouds. No DOF, no bloom,
// MSAA 0, shadow map 1024.
// Anti-flicker: grass / rocks / paths sit 0.05-0.1 m above the ground plane, never
// coplanar; the fireball / burst / shockwave / tents / crater / mini trees animate
// over 12-90 f (no pop-in anywhere); falling trees lift 0.14h as they lean so the
// canopy rests ON the ground instead of sinking through it.
// Camera safety (Video 17 lesson): every tree trunk stands >= 5 m from every camera
// path — enforced at build time by camClear() (every camera, every 3 f) + fallClear()
// (fallen canopies must not swallow a camera) and verified by
// ~/workspace/cartoon-shorts-10/tunguska/check-clearance.py.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Batch, V, lam, house, quad, boxGeo } from "./build";
import { ctex, water, grassHD, cobbleHD } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, D0, SHOTS, BLAST, CRATER_PATCH, AIR_PATCH, EUROPE,
  camAt, V3, smooth, clamp01, ShotDef, fireballAt, shockU, treeFall, tentFly,
  craterU, miniFall, fireAlive, smokeU, walkAt, kulikAt } from "./story";

const discTex = () => ctex("sunDisc", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 58, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});
const haloTex = () => ctex("sunHalo", 256, 256, (g) => {
  const im = g.createImageData(256, 256);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
    const u = Math.hypot(x - 127.5, y - 127.5) / 128;
    const a = (0.55 * Math.exp(-((u / 0.25) ** 2)) + 0.35 * Math.exp(-((u / 0.6) ** 2))) * (1 - Math.min(1, Math.max(0, (u - 0.8) / 0.2)));
    const i = (y * 256 + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = Math.round(255 * Math.min(1, a));
  }
  g.putImageData(im, 0, 0);
});

/** horizontal quad facing up at height y covering x0..x1, z0..z1 */
function quadUp(x0: number, x1: number, z0: number, z1: number, u: number, v: number, y = 0) {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([x0, y, z1, x1, y, z1, x1, y, z0, x0, y, z1, x1, y, z0, x0, y, z0], 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, u, 0, u, v, 0, 0, u, v, 0, v], 2));
  return g;
}
/** box geometry placed by matrix (for merged single-material groups) */
function boxAt(w: number, h: number, d: number, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0) {
  const g = new THREE.BoxGeometry(w, h, d);
  const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1));
  g.applyMatrix4(m);
  return g;
}
/** cylinder (beam) between two points */
function beamBetween(a: THREE.Vector3, b: THREE.Vector3, r: number) {
  const d = new THREE.Vector3().subVectors(b, a), len = d.length();
  const g = new THREE.CylinderGeometry(r, r, len, 8);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5), q, new THREE.Vector3(1, 1, 1)));
  return g;
}

type Mats = Record<string, THREE.Material>;

/** one cartoon pine: tapered trunk + 4 ROUND sphere canopy lobes, merged into the given batches.
 *  Round canopies (never cones) — Kualitas Referensi, Video Es Puter. */
function addTree(bTrunk: THREE.BufferGeometry[], bLeaf: THREE.BufferGeometry[], x: number, z: number, h: number, seed: number) {
  const s = Math.sin(seed * 12.9898) * 43758.5453, r1 = s - Math.floor(s);
  const trunk = new THREE.CylinderGeometry(0.09 * h, 0.16 * h, 0.55 * h, 8);
  trunk.applyMatrix4(new THREE.Matrix4().makeTranslation(x, 0.275 * h, z));
  bTrunk.push(trunk);
  const lobes: [number, number, number, number][] = [
    [0, 0.68 * h, 0, 0.30 * h],
    [-0.16 * h, 0.58 * h, 0.08 * h, 0.22 * h],
    [0.15 * h, 0.60 * h, -0.07 * h, 0.21 * h],
    [0.02 * h, 0.86 * h, 0.01 * h, 0.20 * h],
  ];
  for (const [lx, ly, lz, lr] of lobes) {
    const lobe = new THREE.SphereGeometry(lr, 14, 10);
    lobe.applyMatrix4(new THREE.Matrix4().makeTranslation(x + lx, ly, z + lz));
    bLeaf.push(lobe);
  }
  void r1;
}

/** deterministic hash in [0, 1) */
const hh = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

/** distance from a point to a segment (xz plane) */
const segDist2 = (px: number, pz: number, ax: number, az: number, bx: number, bz: number) => {
  const dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz;
  const t = L2 === 0 ? 0 : Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / L2));
  return Math.hypot(px - (ax + t * dx), pz - (az + t * dz));
};
/** all camera (pos, look) samples, every 3 f across all 9 shots — computed once
 *  and shared by camClear / fallClear (a camera glides ~2 m/frame, so a 15 f
 *  sample once missed the S6b glide passing 2.1 m from a river-bank tree). */
const CAM_SAMPLES: { pos: V3; look: V3 }[] = (() => {
  const out: { pos: V3; look: V3 }[] = [];
  for (let id = 1; id <= SHOTS.length; id++) {
    const s = SHOTS[id - 1];
    for (let f = s.a; f < s.b; f += 3) {
      const c = camAt(id, f);
      out.push({ pos: c.pos, look: c.look });
    }
  }
  return out;
})();
/** 3D distance between two segments (Ericson, Real-Time Collision Detection) */
const segSegDist3 = (p1: V3, q1: V3, p2: V3, q2: V3) => {
  const d1 = [q1[0] - p1[0], q1[1] - p1[1], q1[2] - p1[2]];
  const d2 = [q2[0] - p2[0], q2[1] - p2[1], q2[2] - p2[2]];
  const r = [p1[0] - p2[0], p1[1] - p2[1], p1[2] - p2[2]];
  const dot = (a: number[], b: number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const a = dot(d1, d1), e = dot(d2, d2), f = dot(d2, r);
  let s: number, t: number;
  if (a <= 1e-12 && e <= 1e-12) return Math.hypot(r[0], r[1], r[2]);
  if (a <= 1e-12) { s = 0; t = clamp01(f / e); }
  else {
    const c = dot(d1, r);
    if (e <= 1e-12) { t = 0; s = clamp01(-c / a); }
    else {
      const b = dot(d1, d2), denom = a * e - b * b;
      s = denom > 1e-12 ? clamp01((b * f - c * e) / denom) : 0;
      t = (b * s + f) / e;
      if (t < 0) { t = 0; s = clamp01(-c / a); }
      else if (t > 1) { t = 1; s = clamp01((b - c) / a); }
    }
  }
  const c1 = [p1[0] + d1[0] * s, p1[1] + d1[1] * s, p1[2] + d1[2] * s];
  const c2 = [p2[0] + d2[0] * t, p2[1] + d2[1] * t, p2[2] + d2[2] * t];
  return Math.hypot(c1[0] - c2[0], c1[1] - c2[1], c1[2] - c2[2]);
};
/** camera clearance (Video 17 lesson): a trunk at (x,z) must be >= 6 m from every
 *  camera position and >= 3 m (3D) from every look-ray (extended 5 m past the
 *  look target). The ray test is 3D, not 2D: a 2D test flagged every tree under
 *  a sky-looking camera (S3a tracks the fireball — its ray is 20-50 m above the
 *  trees) and rejected 51 of 64 falling trees. Mirrors check-clearance.py. */
const camClear = (x: number, z: number, h: number) => {
  for (const c of CAM_SAMPLES) {
    if (Math.hypot(c.pos[0] - x, c.pos[2] - z) < 6) return false;
    const d = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
    const L = Math.hypot(d[0], d[1], d[2]) || 1;
    const end: V3 = [c.look[0] + (d[0] / L) * 5, c.look[1] + (d[1] / L) * 5, c.look[2] + (d[2] / L) * 5];
    if (segSegDist3(c.pos, end, [x, 0, z], [x, h, z]) < 3) return false;
  }
  return true;
};

/** landing clearance for a FALLEN canopy: at full fall (85°) the four canopy
 *  lobes are spheres (0.20-0.30h) at head height — a camera inside one is a
 *  solid green frame (S6c at f=1800). Each lobe sphere (+0.5 m margin) must
 *  stay clear of every camera position. No ray test here — a fallen canopy
 *  near the look-ray is ordinary forest content; the 3D checker tests the
 *  ray against the real fallen canopy instead. */
const fallClear = (x: number, z: number, h: number, fdx: number, fdz: number) => {
  const s = Math.sin(85 * Math.PI / 180), c = Math.cos(85 * Math.PI / 180);
  const lobes: [number, number][] = [[0.68, 0.30], [0.58, 0.22], [0.60, 0.21], [0.86, 0.20]];
  for (const [ly, lr] of lobes) {
    const cx = x + fdx * ly * h * s, cy = 0.14 * h * s + ly * h * c, cz = z + fdz * ly * h * s;
    const rr = lr * h + 0.5;
    for (const cm of CAM_SAMPLES) {
      if (Math.hypot(cm.pos[0] - cx, cm.pos[1] - cy, cm.pos[2] - cz) < rr) return false;
    }
  }
  return true;
};

/** a falling tree: position, height, distance from the blast centre, fall axis */
type FallTree = { x: number; z: number; h: number; dist: number; ax: number; az: number };
/** unit-height falling-tree geometry: trunk + canopy in unit-h space, base at y=0 */
const fallTrunkGeo = (() => {
  const g = new THREE.CylinderGeometry(0.09, 0.16, 0.55, 8);
  g.translate(0, 0.275, 0);
  return g;
})();
const fallCanopyGeo = (() => {
  const lobes: [number, number, number, number][] = [
    [0, 0.68, 0, 0.30], [-0.16, 0.58, 0.08, 0.22], [0.15, 0.60, -0.07, 0.21], [0.02, 0.86, 0.01, 0.20],
  ];
  const parts = lobes.map(([lx, ly, lz, lr]) => {
    const s = new THREE.SphereGeometry(lr, 12, 9);
    s.translate(lx, ly, lz);
    return s;
  });
  return mergeGeometries(parts)!;
})();

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight; private fill: THREE.DirectionalLight;
  private campLight: THREE.PointLight; // warm light over the campfire (only reaches ~9 m)
  private lampLight: THREE.PointLight; // cool lamp over the Europe square (only reaches ~12 m)
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#b8d0ec", 25, 600);
  private sunDisc: THREE.Sprite; private sunHalo: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private clouds: THREE.Mesh[] = [];
  private birds: { g: THREE.Group; wl: THREE.Mesh; wr: THREE.Mesh; r: number; y: number; a0: number }[] = [];
  private fireball: THREE.Group;
  private fireCore: THREE.Mesh; private fireOuter: THREE.Mesh; private fireHalo: THREE.Sprite;
  private fireTrail: THREE.Mesh[] = [];
  private asteroid: THREE.Mesh;
  private shockRings: THREE.Mesh[] = [];
  private smoke: THREE.Mesh[] = [];
  private tents: THREE.Group[] = [];
  private tent3: THREE.Group;
  private campfire: THREE.Group;
  private crater: THREE.Group;
  private burstGround: THREE.Mesh; private burstAir: THREE.Mesh;
  private fallTrunks: THREE.InstancedMesh; private fallCanopy: THREE.InstancedMesh;
  private fallTrees: FallTree[] = [];
  private miniTrunks: THREE.InstancedMesh; private miniCanopy: THREE.InstancedMesh;
  private miniTrees: FallTree[] = [];
  private saplings: THREE.Group;
  private scorch: THREE.Mesh;
  private dummy = new THREE.Object3D();
  private frustum = new THREE.Frustum();
  private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph = new THREE.Sphere();

  constructor() {
    const R = this.root, M: Mats = {};
    // ---- sky + light ----
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() },
        c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; varying vec3 vP;
        void main(){ float el = asin(clamp(normalize(vP).y, -1.0, 1.0));
          vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el));
          c = mix(c, c2, smoothstep(e.x, e.y, el));
          c = mix(c, c3, smoothstep(e.y, e.z, el));
          c = mix(c, c4, smoothstep(e.z, e.w, el));
          gl_FragColor = vec4(c, 1.0); }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1100, 48, 24), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK);
    R.add(this.sky);
    this.sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: discTex(), color: new THREE.Color(6.0, 4.4, 2.4), fog: false, depthWrite: false }));
    this.sunHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: new THREE.Color(1, 1, 1), fog: false, depthWrite: false, depthTest: true,
      transparent: true, blending: THREE.AdditiveBlending }));
    this.sunDisc.renderOrder = -0.5; this.sunHalo.renderOrder = 5;
    for (const m of [this.sunDisc, this.sunHalo]) { m.frustumCulled = false; m.layers.set(NOINK); R.add(m); }
    this.hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 1.1);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.6);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(1024, 1024); // EASY: 1024 shadow map
    this.fill = new THREE.DirectionalLight("#9fb8ff", 0.35);
    // warm point light over the campfire (only reaches ~9 m, so the river/forest never see it)
    this.campLight = new THREE.PointLight("#ff9a3a", 5, 9, 1.5);
    this.campLight.position.set(0, 1.2, -2);
    // cool lamp over the Europe square (only reaches ~12 m)
    this.lampLight = new THREE.PointLight("#ffe2a8", 4, 12, 1.5);
    this.lampLight.position.set(56, 3, -34);
    R.add(this.hemi, this.sun, this.sun.target, this.fill, this.fill.target, this.campLight, this.lampLight);
    // ---- 10 big puff clouds, always visible (billboarded toward the camera) ----
    const cloudTex = (() => {
      const cv = document.createElement("canvas"); cv.width = 256; cv.height = 128;
      const g = cv.getContext("2d")!;
      const blob = (x: number, y: number, r: number) => {
        const gr = g.createRadialGradient(x, y, 0, x, y, r);
        gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.7, "rgba(255,255,255,0.9)"); gr.addColorStop(1, "rgba(255,255,255,0)");
        g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
      };
      blob(128, 78, 55); blob(78, 88, 42); blob(180, 88, 42); blob(128, 55, 38);
      const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
    })();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + 0.35, d = 500 + (i % 3) * 120;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: cloudTex, transparent: true, opacity: 0.95, depthWrite: false, fog: false }));
      const w = 100 + (i % 4) * 20;
      m.position.set(Math.cos(a) * d, 110 + (i % 3) * 30, Math.sin(a) * d); m.scale.set(w, w / 2, 1);
      m.layers.set(NOINK);
      this.clouds.push(m); R.add(m);
    }

    // ---- static world: ground, river, banks, camp dirt, Europe cobbles, diorama patches ----
    const b = new Batch();
    M.ground = lam("tgGround", () => ({ map: grassHD() }));
    M.dirt = lam("tgDirt", () => ({ color: "#8a6a4a" }));
    M.sand = lam("tgSand", () => ({ color: "#c8a878" }));
    M.river = lam("tgRiver", () => ({ map: water() }));
    M.cobble = lam("tgCobble", () => ({ map: cobbleHD() }));
    M.scorch = lam("tgScorch", () => ({ color: "#3a2a20" }));
    M.trunk = lam("tgTrunk", () => ({ color: "#8f5d3b" }));
    M.pole = lam("tgPole", () => ({ color: "#6a5a4a" }));
    M.rock = lam("tgRock", () => ({ color: "#9a9a96" }));
    M.bush = lam("tgBush", () => ({ color: "#3f8f3c" }));
    M.leafGreen = lam("tgLeafGreen", () => ({ color: "#2f6b28" }));
    b.add(quadUp(-130, 130, -130, 110, 40, 60), M.ground); // taiga grass ground y=0
    b.add(quadUp(-90, 90, -24, -14, 20, 2, 0.07), M.river); // the Podkamennaya Tunguska, raised 0.07
    b.add(quadUp(-90, 90, -26.5, -24, 20, 1, 0.04), M.sand); // north river bank, raised 0.04
    b.add(quadUp(-90, 90, -14, -11.5, 20, 1, 0.04), M.sand); // south river bank, raised 0.04
    b.add(quadUp(-6, 6, -9, 5, 2, 2, 0.05), M.dirt); // trampled camp dirt, raised 0.05
    b.add(quadUp(48, 68, -44, -26, 5, 4, 0.05), M.cobble); // Europe square cobbles, raised 0.05
    b.build(R);
    // scorched ground at the blast centre (appears after the blast, animated in update())
    {
      const sc = new THREE.Mesh(new THREE.CircleGeometry(9, 24), M.scorch);
      sc.rotation.x = -Math.PI / 2; sc.position.set(BLAST[0], 0.03, BLAST[2]); sc.scale.setScalar(0.001);
      sc.receiveShadow = true;
      this.scorch = sc; R.add(sc);
    }
    // diorama patches: bare dirt circles at the crater + air patches
    for (const [px, pz] of [[CRATER_PATCH[0], CRATER_PATCH[2]], [AIR_PATCH[0], AIR_PATCH[2]]] as const) {
      const disc = new THREE.Mesh(new THREE.CircleGeometry(3.6, 24), M.dirt);
      disc.rotation.x = -Math.PI / 2; disc.position.set(px, 0.04, pz); disc.receiveShadow = true;
      R.add(disc);
    }

    // ---- Europe: 3 houses around the square (shared house builder) ----
    {
      const hb = new Batch();
      house(hb, 52, -42, 0, 8, 10, 7, 1);
      house(hb, 64, -40, 0, 8, 10, 8, 2);
      house(hb, 58, -48, 0, 10, 10, 9, 3);
      hb.build(R);
    }
    // ---- Europe lamp post (glowing sphere + pole) ----
    {
      const lamp = new THREE.Group();
      const poleMat = twoTone(new THREE.MeshLambertMaterial({ color: "#2a2a30" }), 0.15);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 3, 8), poleMat);
      pole.position.y = 1.5; pole.castShadow = true;
      lamp.add(pole);
      const glow = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 8),
        new THREE.MeshBasicMaterial({ color: "#fff2c8" }));
      glow.position.y = 3.1;
      lamp.add(glow);
      lamp.position.set(56, 0, -34);
      R.add(lamp);
    }

    // ---- the camp: 3 tents (2 fly away at "tents", 1 tips over), campfire, logs, packs ----
    const tentMat = twoTone(new THREE.MeshLambertMaterial({ color: "#b98a5a", side: THREE.DoubleSide }), 0.15);
    const tentDark = twoTone(new THREE.MeshLambertMaterial({ color: "#8a6a4a", side: THREE.DoubleSide }), 0.15);
    const makeTent = () => {
      const g = new THREE.Group();
      // two slanted canvas sides (ridge along z) + two triangle ends
      const hw = 1.1, len = 1.4, h = 1.5;
      const left = quad(V(-hw, 0, -len), V(0, h, -len), V(0, h, len), V(-hw, 0, len));
      const right = quad(V(hw, 0, len), V(0, h, len), V(0, h, -len), V(hw, 0, -len));
      const endA = new THREE.BufferGeometry();
      endA.setAttribute("position", new THREE.Float32BufferAttribute([-hw, 0, len, hw, 0, len, 0, h, len], 3));
      endA.setAttribute("normal", new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1], 3));
      endA.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 1, 0, 0.5, 1], 2));
      const endB = new THREE.BufferGeometry();
      endB.setAttribute("position", new THREE.Float32BufferAttribute([hw, 0, -len, -hw, 0, -len, 0, h, -len], 3));
      endB.setAttribute("normal", new THREE.Float32BufferAttribute([0, 0, -1, 0, 0, -1, 0, 0, -1], 3));
      endB.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 1, 0, 0.5, 1], 2));
      const m1 = new THREE.Mesh(left, tentMat); m1.castShadow = true;
      const m2 = new THREE.Mesh(right, tentMat); m2.castShadow = true;
      const m3 = new THREE.Mesh(endA, tentDark);
      const m4 = new THREE.Mesh(endB, tentDark);
      g.add(m1, m2, m3, m4);
      // ridge pole
      const ridge = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 3.2, 6),
        twoTone(new THREE.MeshLambertMaterial({ color: "#6e4b33" }), 0.15));
      ridge.rotation.x = Math.PI / 2; ridge.position.y = h + 0.05;
      g.add(ridge);
      return g;
    };
    {
      const t1 = makeTent(); t1.position.set(-4, 0, -3); R.add(t1); this.tents.push(t1);
      const t2 = makeTent(); t2.position.set(4, 0, -4.5); t2.rotation.y = 0.4; R.add(t2); this.tents.push(t2);
      const t3 = makeTent(); t3.position.set(-0.5, 0, -7.5); t3.rotation.y = -0.3; R.add(t3); this.tent3 = t3;
      // campfire: stone ring + logs + 2 flickering cones
      this.campfire = new THREE.Group();
      const stoneMat = twoTone(new THREE.MeshLambertMaterial({ color: "#9a9a96" }), 0.15);
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        const st = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), stoneMat);
        st.position.set(Math.cos(a) * 0.45, 0.08, Math.sin(a) * 0.45);
        this.campfire.add(st);
      }
      const logMat = twoTone(new THREE.MeshLambertMaterial({ color: "#6e4b33" }), 0.15);
      for (let i = 0; i < 3; i++) {
        const log = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.7, 8), logMat);
        log.rotation.z = Math.PI / 2; log.rotation.y = (i / 3) * Math.PI;
        log.position.y = 0.12;
        this.campfire.add(log);
      }
      const f1 = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.5, 10), new THREE.MeshBasicMaterial({ color: "#e86a2a" }));
      f1.position.y = 0.3;
      const f2 = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.32, 10), new THREE.MeshBasicMaterial({ color: "#ffd98a" }));
      f2.position.y = 0.2;
      this.campfire.add(f1, f2);
      this.campfire.position.set(0, 0.06, -2);
      R.add(this.campfire);
      // firewood stack + packs beside the tents
      const b2 = new Batch();
      for (let i = 0; i < 5; i++) {
        const log = new THREE.CylinderGeometry(0.09, 0.09, 1.1, 10);
        log.rotateZ(Math.PI / 2);
        log.translate(-5.8, 0.12 + Math.floor(i / 3) * 0.2, -5.4 + (i % 3) * 0.22);
        b2.add(log, lam("tgWoodDark", () => ({ color: "#6e4b33" })));
      }
      b2.add(boxAt(0.7, 0.5, 0.5, 5.5, 0.3, -6, 0, 0.3, 0), lam("tgPack", () => ({ color: "#7a5238" })));
      b2.add(boxAt(0.6, 0.4, 0.4, 6.2, 0.25, -5.2, 0, -0.2, 0), lam("tgPack2", () => ({ color: "#5a6a8a" })));
      b2.build(R);
    }

    // ---- the fireball: glowing core + orange outer + additive halo + trail ----
    {
      this.fireball = new THREE.Group();
      // Colours are plain sRGB (<= 1), NOT HDR: the NEUTRAL tone mapper pulls
      // HDR highlights toward white, so (3.5,1.2,0.05) rendered as flat peach.
      // sRGB orange survives the pipeline and stays orange.
      this.fireCore = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14),
        new THREE.MeshBasicMaterial({ color: "#ffe600", fog: false }));
      this.fireOuter = new THREE.Mesh(new THREE.SphereGeometry(1.6, 20, 14),
        new THREE.MeshBasicMaterial({ color: "#ff5e00", transparent: true, opacity: 0.95, fog: false }));
      this.fireHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: new THREE.Color(1, 0.5, 0.1),
        transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
      this.fireHalo.scale.setScalar(8);
      this.fireHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: new THREE.Color(1, 0.7, 0.3),
        transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
      this.fireHalo.scale.setScalar(14);
      this.fireball.add(this.fireCore, this.fireOuter, this.fireHalo);
      this.fireball.layers.set(NOINK);
      R.add(this.fireball);
      const trailMat = new THREE.MeshBasicMaterial({ color: "#ff9a2a", transparent: true, opacity: 0.85, fog: false });
      for (let i = 0; i < 5; i++) {
        const s = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), trailMat.clone());
        s.layers.set(NOINK);
        this.fireTrail.push(s); R.add(s);
      }
      // the stony asteroid (S6a): a grey lumpy rock, visible until it bursts
      this.asteroid = new THREE.Mesh(new THREE.DodecahedronGeometry(2.4, 1),
        twoTone(new THREE.MeshLambertMaterial({ color: "#8a8578", flatShading: true }), 0.15));
      this.asteroid.position.set(0, 34, -72);
      this.asteroid.castShadow = true;
      R.add(this.asteroid);
    }

    // ---- shockwave rings on the ground (expand from the blast centre) ----
    {
      const ringMat = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false });
      for (let i = 0; i < 2; i++) {
        const ring = new THREE.Mesh(new THREE.RingGeometry(0.85, 1, 48), ringMat.clone());
        ring.rotation.x = -Math.PI / 2; ring.position.set(BLAST[0], 0.12 + i * 0.02, BLAST[2]);
        ring.layers.set(NOINK);
        this.shockRings.push(ring); R.add(ring);
      }
    }

    // ---- smoke column above the blast centre (rises from 760f on) ----
    {
      const smokeMat = new THREE.MeshLambertMaterial({ color: "#b8b8b8", transparent: true, opacity: 0.55 });
      for (let i = 0; i < 5; i++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(2.2, 10, 8), smokeMat);
        puff.position.set(BLAST[0], 12 + i * 7, BLAST[2]);
        puff.scale.setScalar(0.8 + i * 0.3);
        puff.layers.set(NOINK);
        this.smoke.push(puff);
        R.add(puff);
      }
    }

    // ---- the diorama crater + firecrackers + burst flashes ----
    {
      this.crater = new THREE.Group();
      const hole = new THREE.Mesh(new THREE.CircleGeometry(1.3, 24),
        twoTone(new THREE.MeshLambertMaterial({ color: "#241a12" }), 0.15));
      hole.rotation.x = -Math.PI / 2; hole.position.y = 0.06;
      this.crater.add(hole);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.28, 8, 20),
        twoTone(new THREE.MeshLambertMaterial({ color: "#6a4a30" }), 0.15));
      rim.rotation.x = -Math.PI / 2; rim.position.y = 0.08;
      this.crater.add(rim);
      this.crater.position.set(CRATER_PATCH[0], 0, CRATER_PATCH[2]);
      this.crater.scale.setScalar(0.001);
      R.add(this.crater);
      // little red firecrackers: one on the ground patch, one on a stick in the air patch
      const crackMat = twoTone(new THREE.MeshLambertMaterial({ color: "#c8352c" }), 0.15);
      const c1 = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.5, 8), crackMat);
      c1.position.set(CRATER_PATCH[0], 0.3, CRATER_PATCH[2] - 1.8);
      R.add(c1);
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.2, 6),
        twoTone(new THREE.MeshLambertMaterial({ color: "#6e4b33" }), 0.15));
      stick.position.set(AIR_PATCH[0] + 2.5, 1.1, AIR_PATCH[2] - 1.8);
      R.add(stick);
      const c2 = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.5, 8), crackMat);
      c2.position.set(AIR_PATCH[0] + 2.5, 2.3, AIR_PATCH[2] - 1.8);
      R.add(c2);
      // burst flashes at the two pops
      this.burstGround = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8),
        new THREE.MeshBasicMaterial({ color: "#ffd23e", transparent: true, opacity: 0, fog: false }));
      this.burstGround.position.set(CRATER_PATCH[0], 0.6, CRATER_PATCH[2] - 1.8);
      this.burstGround.layers.set(NOINK);
      R.add(this.burstGround);
      this.burstAir = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8),
        new THREE.MeshBasicMaterial({ color: "#ffd23e", transparent: true, opacity: 0, fog: false }));
      this.burstAir.position.set(AIR_PATCH[0] + 2.5, 2.3, AIR_PATCH[2] - 1.8);
      this.burstAir.layers.set(NOINK);
      R.add(this.burstAir);
    }

    // ---- trees: MANY, round sphere canopies ----
    // (a) STATIC standing trees — merged batches. Never within 42 m of the blast
    // centre (that zone is the falling set) and always camera-clear (camClear).
    // (b) FALLING trees — instanced, annulus radius 10..40 around the blast centre
    // plus the river banks; they stand until the shockwave reaches them (S4).
    // (c) BARE POLES at the centre — stripped trunks like telegraph posts.
    // (d) SAPLINGS regrowing — visible only in the callback (S9).
    {
      const trunks: THREE.BufferGeometry[] = [], leaves: THREE.BufferGeometry[] = [];
      let seed = 17;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const distBlast = (x: number, z: number) => Math.hypot(x - BLAST[0], z - BLAST[2]);
      const inRiver = (x: number, z: number) => z > -25 && z < -13;
      const tryTree = (x: number, z: number, h: number, i: number) => {
        if (distBlast(x, z) < 42) return false;
        if (inRiver(x, z)) return false;
        if (!camClear(x, z, h)) return false;
        addTree(trunks, leaves, x, z, h, i * 1.7 + 1);
        return true;
      };
      let placed = 0;
      for (let i = 0; i < 40 && placed < 14; i++) { // camp ring (south side survives the blast-zone cut)
        const a = (i / 40) * Math.PI * 2 + rnd() * 0.3;
        const r = 13 + rnd() * 9;
        if (tryTree(Math.cos(a) * r, Math.sin(a) * r, 9 + rnd() * 5, i)) placed++;
      }
      placed = 0;
      for (let i = 0; i < 60 && placed < 26; i++) { // blast ring (outside the flattened zone)
        const a = (i / 60) * Math.PI * 2 + rnd() * 0.2;
        const r = 45 + rnd() * 25;
        if (tryTree(BLAST[0] + Math.cos(a) * r, BLAST[2] + Math.sin(a) * r, 10 + rnd() * 5, i + 100)) placed++;
      }
      placed = 0;
      for (let i = 0; i < 30 && placed < 12; i++) { // far tree line
        const a = (i / 30) * Math.PI * 2;
        if (tryTree(Math.cos(a) * (85 + rnd() * 15), -20 + Math.sin(a) * 90, 11 + rnd() * 4, i + 200)) placed++;
      }
      const euroSpots: [number, number, number][] = [[50, -46, 9], [66, -44, 10], [70, -30, 9], [48, -28, 8]];
      euroSpots.forEach(([x, z, h], i) => { if (camClear(x, z, h)) addTree(trunks, leaves, x, z, h, i * 2.3 + 4); });
      const dioSpots: [number, number, number][] = [[-52, -22, 8], [-28, -16, 9], [-50, -38, 8], [-34, -20, 9]];
      dioSpots.forEach(([x, z, h], i) => { if (camClear(x, z, h)) addTree(trunks, leaves, x, z, h, i * 3.1 + 7); });
      const trunkMat = twoTone(new THREE.MeshLambertMaterial({ color: "#8f5d3b" }), 0.15);
      const leafMat = twoTone(new THREE.MeshLambertMaterial({ color: "#2f6b28" }), 0.15);
      const tm = new THREE.Mesh(mergeGeometries(trunks)!, trunkMat);
      const lm = new THREE.Mesh(mergeGeometries(leaves)!, leafMat);
      tm.castShadow = lm.castShadow = true; tm.receiveShadow = lm.receiveShadow = true;
      R.add(tm, lm);

      // (b) falling trees: annulus 10..40 around the blast centre + river banks
      const fallList: FallTree[] = [];
      for (let i = 0; i < 64 && fallList.length < 48; i++) {
        const a = (i / 64) * Math.PI * 2 + (hh(i, 1) - 0.5) * 0.2;
        const r = 10 + hh(i, 2) * 30;
        const x = BLAST[0] + Math.cos(a) * r, z = BLAST[2] + Math.sin(a) * r;
        if (inRiver(x, z)) continue;
        if (Math.abs(x) < 7 && z > -42 && z < -14) continue; // Kulik's walk corridor stays clear
        const h = 9 + hh(i, 3) * 5;
        if (!camClear(x, z, h)) continue;
        const dx = x - BLAST[0], dz = z - BLAST[2], d = Math.hypot(dx, dz) || 1;
        // the fallen canopy must not swallow a camera (S6c green frame, f=1800)
        if (!fallClear(x, z, h, dx / d, dz / d)) continue;
        fallList.push({ x, z, h, dist: d, ax: dz / d, az: -dx / d });
      }
      for (let i = 0; i < 14; i++) { // river banks: the bank trees fall too
        const x = -42 + i * 6.5, z = i % 2 ? -12.5 : -25.5;
        const h = 9 + hh(i, 5) * 4;
        if (!camClear(x, z, h)) continue;
        const dx = x - BLAST[0], dz = z - BLAST[2], d = Math.hypot(dx, dz) || 1;
        if (!fallClear(x, z, h, dx / d, dz / d)) continue;
        fallList.push({ x, z, h, dist: d, ax: dz / d, az: -dx / d });
      }
      this.fallTrees = fallList;
      const n = fallList.length;
      const trunkIMat = twoTone(new THREE.MeshLambertMaterial({ color: "#8f5d3b" }), 0.15);
      const leafIMat = twoTone(new THREE.MeshLambertMaterial({ color: "#2f6b28" }), 0.15);
      this.fallTrunks = new THREE.InstancedMesh(fallTrunkGeo, trunkIMat, n);
      this.fallCanopy = new THREE.InstancedMesh(fallCanopyGeo, leafIMat, n);
      for (const m of [this.fallTrunks, this.fallCanopy]) {
        m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false;
        R.add(m);
      }

      // (c) bare poles at the centre: stripped trunks, like telegraph posts
      const poleParts: THREE.BufferGeometry[] = [];
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + 0.3, r = 2 + hh(i, 7) * 5;
        const h = 12 + hh(i, 8) * 4;
        const cyl = new THREE.CylinderGeometry(0.14, 0.24, h, 8);
        cyl.applyMatrix4(new THREE.Matrix4().compose(
          new THREE.Vector3(BLAST[0] + Math.cos(a) * r, h / 2, BLAST[2] + Math.sin(a) * r),
          new THREE.Quaternion().setFromEuler(new THREE.Euler((hh(i, 9) - 0.5) * 0.1, 0, (hh(i, 10) - 0.5) * 0.1)),
          new THREE.Vector3(1, 1, 1)));
        poleParts.push(cyl);
      }
      const poles = new THREE.Mesh(mergeGeometries(poleParts)!, twoTone(new THREE.MeshLambertMaterial({ color: "#6a5a4a" }), 0.15));
      poles.castShadow = poles.receiveShadow = true;
      R.add(poles);

      // (d) saplings regrowing among the fallen trunks (callback only)
      this.saplings = new THREE.Group();
      const sTrunks: THREE.BufferGeometry[] = [], sLeaves: THREE.BufferGeometry[] = [];
      for (let i = 0; i < 20; i++) {
        const a = (i / 20) * Math.PI * 2 + hh(i, 11) * 0.4;
        const r = 12 + hh(i, 12) * 23;
        const x = BLAST[0] + Math.cos(a) * r, z = BLAST[2] + Math.sin(a) * r;
        if (inRiver(x, z)) continue;
        if (Math.abs(x) < 7 && z > -42 && z < -14) continue;
        addTree(sTrunks, sLeaves, x, z, 1.2 + hh(i, 13) * 1.0, i * 1.3 + 2);
      }
      const stm = new THREE.Mesh(mergeGeometries(sTrunks)!, trunkMat);
      const slm = new THREE.Mesh(mergeGeometries(sLeaves)!, leafMat);
      stm.castShadow = slm.castShadow = true;
      this.saplings.add(stm, slm);
      this.saplings.visible = false;
      R.add(this.saplings);
    }

    // ---- mini trees for the diorama air patch (instanced, fall at POPS_AIR) ----
    // They fall TOWARD the S6b/S6c cameras, so base AND landing point must stay
    // clear of both diorama cameras (3.5 m / 2 m — the minis are only ~2 m tall,
    // the full 6 m / 3 m rule would empty the patch).
    {
      const dioClear = (x: number, z: number, h: number) => {
        // 5 m from the diorama cameras (the checker's cam-tree rule) — NO ray
        // test: the minis ARE the subject of S6c, they topple during the exact
        // window the S6b->S6c glide ray sweeps (1738-1766f), and a toppling mini
        // crossing the frame is the air-pop action itself, not an obstruction.
        // By the time the camera settles (1766f) every mini is flat.
        for (let f = 1626; f <= 1869; f += 10) {
          const c = camAt(6, f);
          if (Math.hypot(c.pos[0] - x, c.pos[2] - z) < 5) return false;
        }
        return true;
      };
      // a FALLEN mini is a 0.5 m log on the ground — it cannot block the ray,
      // so the landing point only needs to stay 2.5 m from the cameras
      const dioLandClear = (x: number, z: number) => {
        for (let f = 1626; f <= 1869; f += 10) {
          const c = camAt(6, f);
          if (Math.hypot(c.pos[0] - x, c.pos[2] - z) < 2.5) return false;
        }
        return true;
      };
      const minis: FallTree[] = [];
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2 + hh(i, 21) * 0.5;
        const r = 1.2 + hh(i, 22) * 2.2;
        const x = AIR_PATCH[0] + Math.cos(a) * r, z = AIR_PATCH[2] + Math.sin(a) * r;
        const dx = x - AIR_PATCH[0], dz = z - AIR_PATCH[2], d = Math.hypot(dx, dz) || 1;
        const h = 2 + hh(i, 23) * 0.6;
        if (!dioClear(x, z, h)) continue;
        if (!dioLandClear(x + (dx / d) * 0.68 * h, z + (dz / d) * 0.68 * h)) continue;
        minis.push({ x, z, h, dist: d, ax: dz / d, az: -dx / d });
      }
      this.miniTrees = minis;
      const trunkIMat = twoTone(new THREE.MeshLambertMaterial({ color: "#8f5d3b" }), 0.15);
      const leafIMat = twoTone(new THREE.MeshLambertMaterial({ color: "#2f6b28" }), 0.15);
      this.miniTrunks = new THREE.InstancedMesh(fallTrunkGeo, trunkIMat, minis.length);
      this.miniCanopy = new THREE.InstancedMesh(fallCanopyGeo, leafIMat, minis.length);
      for (const m of [this.miniTrunks, this.miniCanopy]) {
        m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false;
        R.add(m);
      }
    }

    // ---- grass: REAL GRASS — thin blades standing from the ground, never cones/pyramids ----
    {
      const pos: number[] = [], col: number[] = [];
      let seed = 7;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const inNoGrass = (x: number, z: number) =>
        (z > -25 && z < -13) || // the river
        (x > 48 && x < 68 && z > -44 && z < -26) || // Europe cobbles
        (x > -6 && x < 6 && z > -9 && z < 5) || // trampled camp dirt
        (Math.hypot(x - CRATER_PATCH[0], z - CRATER_PATCH[2]) < 5) || // diorama patches
        (Math.hypot(x - AIR_PATCH[0], z - AIR_PATCH[2]) < 5);
      const greens = ["#2f6b28", "#3f8f3c", "#4a9a3a", "#55a243", "#6fb84e", "#8fb84a"].map((c) => new THREE.Color(c));
      const blade = (x: number, z: number) => {
        const h = 0.35 + rnd() * 0.5, w = 0.035 + rnd() * 0.03;
        const a = rnd() * Math.PI * 2, lean = 0.1 + rnd() * 0.22;
        const lx = Math.cos(a) * lean, lz = Math.sin(a) * lean;
        const px = -Math.sin(a), pz = Math.cos(a);
        const c = greens[Math.floor(rnd() * greens.length)];
        const base = new THREE.Color(c).multiplyScalar(0.72), tip = new THREE.Color(c).multiplyScalar(1.18);
        const v = (vx: number, vy: number, vz: number, cc: THREE.Color) => { pos.push(vx, vy, vz); col.push(cc.r, cc.g, cc.b); };
        v(x - px * w / 2, 0.06, z - pz * w / 2, base);
        v(x + px * w / 2, 0.06, z + pz * w / 2, base);
        v(x + lx, 0.06 + h, z + lz, tip);
      };
      for (let i = 0; i < 300; i++) {
        const x = -90 + rnd() * 180, z = -80 + rnd() * 150;
        if (inNoGrass(x, z)) continue;
        const n = 5 + Math.floor(rnd() * 5);
        for (let k = 0; k < n; k++) blade(x + (rnd() - 0.5) * 0.5, z + (rnd() - 0.5) * 0.5);
      }
      const gg = new THREE.BufferGeometry();
      gg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      gg.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
      gg.computeVertexNormals();
      const grassMat = twoTone(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), 0.15);
      const grass = new THREE.Mesh(gg, grassMat);
      grass.receiveShadow = true;
      R.add(grass);
    }

    // ---- rocks: grey flattened boulders near the river + in the forest, raised 0.06 ----
    {
      const parts: THREE.BufferGeometry[] = [];
      let seed = 41;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let i = 0; i < 18; i++) {
        const x = -70 + rnd() * 140, z = rnd() < 0.5 ? -28 + rnd() * 4 : -12 + rnd() * 4;
        const s = new THREE.SphereGeometry(0.35 + rnd() * 0.4, 10, 8);
        s.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.06, z), new THREE.Quaternion(), new THREE.Vector3(1, 0.55, 1)));
        parts.push(s);
      }
      for (let i = 0; i < 8; i++) {
        const x = -60 + rnd() * 120, z = -70 + rnd() * 50;
        const s = new THREE.SphereGeometry(0.3 + rnd() * 0.35, 10, 8);
        s.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.06, z), new THREE.Quaternion(), new THREE.Vector3(1, 0.55, 1)));
        parts.push(s);
      }
      const rockMat = twoTone(new THREE.MeshLambertMaterial({ color: "#9a9a96" }), 0.15);
      const rocks = new THREE.Mesh(mergeGeometries(parts)!, rockMat);
      rocks.castShadow = rocks.receiveShadow = true;
      R.add(rocks);
    }

    // ---- round bushes (flattened spheres) + flowers near the camp and river ----
    {
      const bushParts: THREE.BufferGeometry[] = [];
      let seed = 61;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let i = 0; i < 16; i++) {
        const x = -50 + rnd() * 100, z = -60 + rnd() * 70;
        if (z > -25 && z < -13) continue;
        if (Math.hypot(x, z) < 11) continue;
        const s = new THREE.SphereGeometry(0.5 + rnd() * 0.5, 10, 8);
        s.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.06, z), new THREE.Quaternion(), new THREE.Vector3(1, 0.6, 1)));
        bushParts.push(s);
      }
      const bushMat = twoTone(new THREE.MeshLambertMaterial({ color: "#3f8f3c" }), 0.15);
      const bushes = new THREE.Mesh(mergeGeometries(bushParts)!, bushMat);
      bushes.castShadow = bushes.receiveShadow = true;
      R.add(bushes);
      const parts: [THREE.BufferGeometry[], string][] = [[[], "#c8352c"], [[], "#e8c33a"], [[], "#7b5ac9"]];
      for (let i = 0; i < 24; i++) {
        const x = -12 + rnd() * 24, z = rnd() < 0.5 ? 4 + rnd() * 4 : -10 + rnd() * 3;
        const h = 0.35 + rnd() * 0.15;
        const head = new THREE.SphereGeometry(0.09, 8, 6);
        head.applyMatrix4(new THREE.Matrix4().makeTranslation(x, 0.06 + h, z));
        parts[Math.floor(rnd() * 3)][0].push(head);
      }
      parts.forEach(([list, col]) => {
        if (!list.length) return;
        const m = new THREE.Mesh(mergeGeometries(list)!, twoTone(new THREE.MeshLambertMaterial({ color: col }), 0.15));
        R.add(m);
      });
    }

    // ---- small birds circling in the day sky (hidden at night / silver midnight) ----
    {
      const birdMat = twoTone(new THREE.MeshLambertMaterial({ color: "#2a2a30" }), 0.15);
      for (let i = 0; i < 5; i++) {
        const g = new THREE.Group();
        const body = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), birdMat);
        body.scale.set(1, 0.7, 2.2);
        g.add(body);
        const wingGeoL = new THREE.BoxGeometry(0.7, 0.04, 0.3); wingGeoL.translate(-0.35, 0, 0);
        const wingGeoR = new THREE.BoxGeometry(0.7, 0.04, 0.3); wingGeoR.translate(0.35, 0, 0);
        const wl = new THREE.Mesh(wingGeoL, birdMat); wl.position.set(-0.05, 0.05, 0);
        const wr = new THREE.Mesh(wingGeoR, birdMat); wr.position.set(0.05, 0.05, 0);
        g.add(wl, wr);
        this.birds.push({ g, wl, wr, r: 18 + i * 4, y: 24 + i * 1.5, a0: i * 1.26 });
        R.add(g);
      }
    }
  }

  /** camera-relative sun, frozen per shot */
  private shotSun(id: number, s: ShotDef, L: LightPreset) {
    let v = this.sunCache.get(id);
    if (v) return v;
    let fx = 0, fz = 0;
    for (let f = s.a; f < s.b; f += 3) {
      const c = camAt(id, f), x = c.look[0] - c.pos[0], z = c.look[2] - c.pos[2], n = Math.hypot(x, z) || 1;
      fx += x / n; fz += z / n;
    }
    const n = Math.hypot(fx, fz) || 1; fx /= n; fz /= n;
    const ss = s as ShotDef & { sunAz?: number; sunEl?: number };
    const az = THREE.MathUtils.degToRad(ss.sunAz ?? L.az), el = THREE.MathUtils.degToRad(ss.sunEl ?? L.el);
    const hx = fx * Math.cos(az) - fz * Math.sin(az), hz = fz * Math.cos(az) + fx * Math.sin(az);
    v = new THREE.Vector3(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
    this.sunCache.set(id, v);
    return v;
  }

  private actor(i: number) {
    while (this.actors.length <= i) this.actors.push(new Actor(this.root));
    return this.actors[i];
  }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  /** pose one instanced tree: rotate about the fall axis by theta, lift 0.14h*sin(theta)
   *  so the canopy rests ON the ground instead of sinking through it */
  private poseTree(mesh: THREE.InstancedMesh, i: number, t: FallTree, theta: number) {
    const q = new THREE.Quaternion().setFromAxisAngle(this.v.set(t.ax, 0, t.az), theta);
    this.dummy.position.set(t.x, 0.14 * t.h * Math.sin(theta), t.z);
    this.dummy.quaternion.copy(q);
    this.dummy.scale.setScalar(t.h);
    this.dummy.updateMatrix();
    mesh.setMatrixAt(i, this.dummy.matrix);
  }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = SHOTS[id - 1];
    const tau = s.tau(t);
    const L = LIGHTS[s.light];
    // ---- camera ----
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.2; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);
    // ---- light rig ----
    const K = LOOK[s.light], sunDir = this.shotSun(id, s, L);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    const Rr = THREE.MathUtils.clamp(dist * 1.15 + 7, 12, 95);
    this.sun.position.copy(focus).addScaledVector(sunDir, 220); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 480; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    this.fill.intensity = 0;
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...LOOK[s.light].bounce); TONE.uSat.value = LOOK[s.light].sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    // ---- sky, fog, sun disc + halo, clouds ----
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color); this.fog.near = L.fogNear; this.fog.far = L.fogFar;
    scene.fog = this.fog; scene.background = null;
    const showSun = s.light === "golden";
    this.sunDisc.visible = this.sunHalo.visible = showSun;
    if (showSun) {
      this.sunDisc.position.copy(cam.position).addScaledVector(sunDir, 900);
      this.sunDisc.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(1.7)));
      this.sunHalo.position.copy(this.sunDisc.position); this.sunHalo.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(24)));
      (this.sunHalo.material as THREE.SpriteMaterial).color.set(L.sunDisc).multiplyScalar(1.3);
    }
    for (let i = 0; i < this.clouds.length; i++) {
      const m2 = this.clouds[i];
      m2.lookAt(cam.position.x, m2.position.y, cam.position.z);
      m2.visible = true;
    }
    // ---- the fireball (core + outer + halo + trail) ----
    {
      const fb = fireballAt(f);
      this.fireball.visible = fb.a > 0.01;
      this.fireball.position.set(...fb.pos);
      this.fireball.scale.setScalar(fb.r);
      // callback echo (f>=2263): a soft warm glow only — the core/outer spheres
      // read as pink soap bubbles at low alpha, so hide them and keep the halo
      const echo = f >= 2263;
      (this.fireCore.material as THREE.MeshBasicMaterial).opacity = echo ? 0 : fb.a;
      (this.fireOuter.material as THREE.MeshBasicMaterial).opacity = echo ? 0 : 0.95 * fb.a;
      (this.fireHalo.material as THREE.SpriteMaterial).opacity = echo ? 0.5 : fb.a;
      // the trail: only while the fireball streaks (524-732f)
      const streaking = f >= 524 && f < 732;
      const dir = new THREE.Vector3(85, -22, 22).normalize();
      this.fireTrail.forEach((sph, i) => {
        sph.visible = streaking;
        if (!streaking) return;
        const back = 4 + i * 4;
        sph.position.set(fb.pos[0] - dir.x * back, fb.pos[1] - dir.y * back, fb.pos[2] - dir.z * back);
        sph.scale.setScalar(Math.max(0.6, 4.2 - i * 0.7));
        (sph.material as THREE.MeshBasicMaterial).opacity = 0.7 * (1 - i / 5);
      });
      // the asteroid: visible in the explanation sky until it bursts (1550f)
      this.asteroid.visible = f >= 1448 && f < 1550;
      if (this.asteroid.visible) this.asteroid.rotation.y = f * 0.01;
    }
    // ---- shockwave rings expand from the blast centre after SPLIT ----
    {
      const sh = shockU(f);
      this.shockRings.forEach((ring, i) => {
        const u = smooth((f - (732 + i * 20)) / 90);
        const vis = f >= 732 + i * 20 && u < 1;
        ring.visible = vis;
        if (!vis) return;
        const r = 62 * u;
        ring.scale.setScalar(Math.max(0.01, r));
        (ring.material as THREE.MeshBasicMaterial).opacity = (1 - u) * 0.85;
      });
      void sh;
    }
    // ---- smoke column above the blast centre (from 760f on) ----
    // It disperses: fully faded by ~1500f, so no hard dark ball looms over the
    // S7b pole shot (a shadowed smoke puff read as a blue UFO at f=2050).
    {
      const su2 = smokeU(f);
      const fade = 1 - smooth((f - 1100) / 400);
      this.smoke.forEach((puff, i) => {
        puff.visible = su2 > 0 && fade > 0.01;
        if (!puff.visible) return;
        const u = ((f * 0.006 + i * 0.2) % 1);
        puff.position.set(BLAST[0] + u * 5, 10 + u * 34, BLAST[2] - u * 2);
        puff.scale.setScalar(0.9 + u * 2.4);
        (puff.material as THREE.MeshLambertMaterial).opacity = 0.55 * (1 - u * 0.5) * su2 * fade;
      });
    }
    // ---- the tents tumble through the air at "tents" (892f), the third tips over ----
    {
      for (let k = 0; k < 2; k++) {
        const tf = tentFly(f, k);
        const g = this.tents[k];
        g.position.set(tf.x, tf.y, tf.z);
        g.rotation.set(0, k === 1 ? 0.4 : 0, tf.rz);
      }
      const tip = smooth((f - 929) / 20);
      this.tent3.rotation.z = -tip * 1.25; // tips onto its side, stays wrecked
      this.tent3.position.y = tip * 0.55;
    }
    // ---- the campfire burns until the blast blows it out (929f) ----
    {
      const alive = fireAlive(f);
      this.campfire.visible = alive;
      this.campLight.visible = alive;
      if (alive) {
        const fl = 1 + Math.sin(f * 0.5) * 0.12 + Math.sin(f * 1.3) * 0.08;
        this.campfire.scale.set(fl, 1 + Math.sin(f * 0.7) * 0.15, fl);
      }
    }
    // ---- the diorama crater appears when the ground firecracker pops (1661f) ----
    {
      const cu = craterU(f);
      this.crater.scale.setScalar(Math.max(0.001, cu));
      const bg = (f - 1661) / 18, ba = (f - 1738) / 18; // burst flashes, 18 f each
      (this.burstGround.material as THREE.MeshBasicMaterial).opacity = bg >= 0 && bg < 1 ? (1 - bg) * 0.9 : 0;
      this.burstGround.scale.setScalar(Math.max(0.01, 0.3 + bg * 2.2));
      (this.burstAir.material as THREE.MeshBasicMaterial).opacity = ba >= 0 && ba < 1 ? (1 - ba) * 0.9 : 0;
      this.burstAir.scale.setScalar(Math.max(0.01, 0.3 + ba * 2.2));
    }
    // ---- the falling trees: standing until the shockwave reaches them, then flat ----
    {
      for (let i = 0; i < this.fallTrees.length; i++) {
        const tr = this.fallTrees[i];
        const th = treeFall(f, tr.dist);
        this.poseTree(this.fallTrunks, i, tr, th);
        this.poseTree(this.fallCanopy, i, tr, th);
      }
      this.fallTrunks.instanceMatrix.needsUpdate = true;
      this.fallCanopy.instanceMatrix.needsUpdate = true;
      // the mini trees in the diorama air patch
      for (let i = 0; i < this.miniTrees.length; i++) {
        const tr = this.miniTrees[i];
        const th = miniFall(f, tr.dist);
        this.poseTree(this.miniTrunks, i, tr, th);
        this.poseTree(this.miniCanopy, i, tr, th);
      }
      this.miniTrunks.instanceMatrix.needsUpdate = true;
      this.miniCanopy.instanceMatrix.needsUpdate = true;
    }
    // ---- saplings regrow only in the callback (S9); scorched ground after the blast ----
    this.saplings.visible = id === 9;
    this.scorch.scale.setScalar(Math.max(0.001, smooth((f - 929) / 30)));
    // ---- small birds circle in the day sky only (not at silver midnight) ----
    const daySky = s.light === "day" || s.light === "golden";
    this.birds.forEach((bd, i) => {
      bd.g.visible = daySky;
      if (!daySky) return;
      const a = bd.a0 + f * 0.0016;
      bd.g.position.set(Math.cos(a) * bd.r, bd.y, 10 + Math.sin(a) * bd.r);
      bd.g.rotation.set(0, Math.atan2(-Math.sin(a), Math.cos(a)), 0);
      const flap = Math.sin(f * 0.25 + i * 1.3) * 0.5;
      bd.wl.rotation.z = flap; bd.wr.rotation.z = -flap;
    });
    // ---- cast + effects ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const st = stage(id, t, f, { pos: cam.position, right });
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    const tint = s.light === "golden" ? "#ffcf9e" : "#ffffff";
    let ai = 0;
    const used: Actor[] = [];
    for (const p2 of st.places) {
      const sc2 = p2.scale ?? 1;
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p2.x, p2.y + 1.1 * sc2, p2.z), 3.5))) continue;
      const a = this.actor(ai++);
      const [w, h, k] = p2.size ?? [300, 500, 0.5];
      a.r = this.pool.req(p2.key, w, h, k, p2.draw);
      a.mesh.visible = true;
      a.mesh.position.set(p2.x, p2.y, p2.z);
      a.mesh.rotation.set(0, p2.yaw ?? Math.atan2(cam.position.x - p2.x, cam.position.z - p2.z), p2.roll ?? 0);
      a.mesh.scale.set(p2.mirror ? -sc2 : sc2, sc2, sc2);
      if (a.mat.emissiveMap) a.mat.emissive.set(tint);
      a.mesh.castShadow = L.actorShadow;
      used.push(a);
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = false;
    let fi = 0;
    const fused: Fx[] = [];
    for (const p2 of st.fx) {
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p2.x, p2.y, p2.z), Math.max(p2.w, p2.h)))) continue;
      const e = this.fx(fi++);
      e.r = this.pool.req(p2.key, p2.cw, p2.ch, 1, p2.draw);
      e.use(!!p2.soft);
      e.mesh.visible = true;
      e.mesh.position.set(p2.x, p2.y, p2.z);
      if (p2.flat) e.mesh.rotation.set(-Math.PI / 2, 0, p2.rot ?? 0);
      else { e.mesh.quaternion.copy(cam.quaternion); e.mesh.rotateZ(p2.rot ?? 0); }
      e.mesh.scale.set(p2.w, p2.h, 1);
      fused.push(e);
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    for (const a of used) a.bind();
    for (const e of fused) e.bind();
    void tau; void smooth; void clamp01; void D0; void walkAt; void kulikAt; void EUROPE;
    return focus;
  }
}
