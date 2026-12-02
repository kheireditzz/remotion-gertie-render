// Alex Honnold — EASY-RENDER version (AlexHonnoldEasy, 720x1280, 30 fps, 2385 frames).
// El Capitan, Yosemite: the granite wall at z=-28 (x -35..35, y 0..55) with the
// valley floor in front (meadow, pine forest, tents + campfire, river strip on
// the east side, dirt path to the wall base, the piano cutaway in the meadow,
// the Oscar on its display rock at the summit) and rounded mountains ringing
// the horizon. MANY round-canopy pines, real grass blades, rocks, bushes, clouds.
// No DOF, no bloom, MSAA 0, shadow map 1024.
// Honnold climbs vertically (honnoldAt in story.ts); a chalk bag rides at his
// waist and white chalk puffs burst at his hands at CHALK / PENCIL / COIN.
// Anti-flicker: grass / rocks / paths sit 0.05-0.1 m above the ground plane, never
// coplanar; chalk puffs and campfire flames animate over 5-30 f (no pop-in
// anywhere). Morning blue sky (shots 1-7); the callback (S8) turns golden hour.
// Camera safety (Video 17 lesson): every tree trunk stands >= 5 m from every camera
// path — enforced at build time by camClear() (every camera, every 3 f) and verified
// by ~/workspace/cartoon-shorts-10/alex-honnold/check-clearance.py.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Batch, V, lam, buildValley } from "./build";
import { ctex, water, grassHD } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, SHOTS, camAt, V3, smooth, clamp01, ShotDef,
  chalkAt, honnoldAt, CAMPFIRE, RIVER_X0, RIVER_X1, SO, PIANIST } from "./story";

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

/** all camera (pos, look) samples, every 3 f across all 8 shots — computed once
 *  and shared by camClear (a camera glides ~2 m/frame, so a 15 f sample once
 *  missed a glide passing 2.1 m from a tree). */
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
 *  look target). The ray test is 3D, not 2D: a 2D test flags every tree under
 *  a sky-looking camera (S1a looks up the wall — its ray is 20-50 m above the
 *  trees). Mirrors check-clearance.py. */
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

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight; private fill: THREE.DirectionalLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#b8d0ec", 25, 600);
  private sunDisc: THREE.Sprite; private sunHalo: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private clouds: THREE.Mesh[] = [];
  private birds: { g: THREE.Group; wl: THREE.Mesh; wr: THREE.Mesh; r: number; y: number; a0: number }[] = [];
  private chalkPuffs: THREE.Mesh[] = [];
  private chalkBag: THREE.Group;
  private piano: THREE.Group | null = null; // the S6a-only piano cutaway (build.ts)
  private fireCones: THREE.Mesh[] = [];
  private fireSmoke: THREE.Mesh[] = [];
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
    R.add(this.hemi, this.sun, this.sun.target, this.fill, this.fill.target);
    // ---- 10 big puff clouds, always visible (billboarded toward the camera) ----
    // Their colour is set per shot in update(): white in the morning (shots 1-7),
    // warm golden clouds in the callback (shot 8).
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

    // ---- static world: meadow ground, dirt path, camp clearing, river strip ----
    const b = new Batch();
    M.ground = lam("ahGround", () => ({ map: grassHD() }));
    M.dirt = lam("ahDirt", () => ({ color: "#8a6a4a" }));
    M.sand = lam("ahSand", () => ({ color: "#c8a878" }));
    M.river = lam("ahRiver", () => ({ map: water() }));
    b.add(quadUp(-140, 140, -140, 120, 40, 60), M.ground); // Yosemite meadow y=0
    b.add(quadUp(-2, 2, -26, 16, 1, 6, 0.05), M.dirt); // dirt path: wall base -> camp, raised 0.05
    b.add(quadUp(-26, 20, 4, 22, 8, 3, 0.05), M.dirt); // camp clearing dirt, raised 0.05
    b.add(quadUp(RIVER_X0, RIVER_X1, -26, 40, 2, 8, 0.07), M.river); // the river strip, raised 0.07
    b.add(quadUp(RIVER_X0 - 2, RIVER_X0, -26, 40, 1, 8, 0.04), M.sand); // west river bank, raised 0.04
    b.add(quadUp(RIVER_X1, RIVER_X1 + 2, -26, 40, 1, 8, 0.04), M.sand); // east river bank, raised 0.04
    b.build(R);

    // ---- the valley: El Capitan + tents + campfire + piano + Oscar + mountains ----
    // Sight rays for the wall-ledge culling: from every sampled camera toward its
    // look target (core rays only — a ledge framing a shot is fine).
    {
      const rays = CAM_SAMPLES.map((c) => {
        const d = new THREE.Vector3(c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]);
        const len = d.length() + 5;
        return { o: new THREE.Vector3(...c.pos), d: d.normalize(), len, core: true };
      });
      this.piano = buildValley(R, {}, rays).piano;
    }

    // ---- chalk puffs at Honnold's hands (positioned every frame from chalkAt) ----
    {
      const chalkMat = new THREE.MeshLambertMaterial({ color: "#f4f2ec", transparent: true, opacity: 0 });
      for (let i = 0; i < 3; i++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), chalkMat.clone());
        puff.layers.set(NOINK);
        this.chalkPuffs.push(puff);
        R.add(puff);
      }
    }
    // ---- Honnold's chalk bag at his waist (follows him up the wall, world.ts) ----
    // A small DARK pouch at his hip — the bag is part of the story (chalk on his
    // hands), so it must travel with him, never float alone. Dark + small + at
    // the hip edge, so it reads as a chalk bag, not a slab on his chest.
    {
      this.chalkBag = new THREE.Group();
      const bagMat = twoTone(new THREE.MeshLambertMaterial({ color: "#3f3f46" }), 0.15);
      const rimMat = twoTone(new THREE.MeshLambertMaterial({ color: "#c9c2b2" }), 0.15);
      const pouch = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.2, 0.1), bagMat);
      pouch.castShadow = true;
      this.chalkBag.add(pouch);
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.04, 10), rimMat);
      rim.position.y = 0.11;
      this.chalkBag.add(rim);
      this.chalkBag.traverse((o) => o.layers.set(NOINK));
      this.chalkBag.frustumCulled = false;
      R.add(this.chalkBag);
    }
    // ---- the campfire flames: layered cones + smoke, always burning ----
    {
      const f1 = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.6, 10),
        new THREE.MeshBasicMaterial({ color: "#c22e12", transparent: true, opacity: 0.95, fog: false }));
      f1.position.set(CAMPFIRE[0], 0.3, CAMPFIRE[2]);
      const f2 = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.75, 10),
        new THREE.MeshBasicMaterial({ color: "#e86a2a", transparent: true, opacity: 0.95, fog: false }));
      f2.position.set(CAMPFIRE[0], 0.38, CAMPFIRE[2]);
      const f3 = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.9, 10),
        new THREE.MeshBasicMaterial({ color: "#ffd98a", transparent: true, opacity: 0.95, fog: false }));
      f3.position.set(CAMPFIRE[0], 0.45, CAMPFIRE[2]);
      f1.layers.set(NOINK); f2.layers.set(NOINK); f3.layers.set(NOINK);
      this.fireCones.push(f1, f2, f3);
      R.add(f1, f2, f3);
      const smokeMat = new THREE.MeshLambertMaterial({ color: "#8a8a8a", transparent: true, opacity: 0.3 });
      for (let i = 0; i < 2; i++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(0.3, 8, 6), smokeMat.clone());
        puff.position.set(CAMPFIRE[0], 1.2 + i * 0.4, CAMPFIRE[2]);
        puff.layers.set(NOINK);
        this.fireSmoke.push(puff);
        R.add(puff);
      }
    }

    // ---- trees: MANY, round sphere canopies ----
    // Keep-out circles around every set piece + the path/river/camp/piano, then
    // camClear (6 m from every camera, 3 m from every look-ray).
    {
      const trunks: THREE.BufferGeometry[] = [], leaves: THREE.BufferGeometry[] = [];
      let seed = 17;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const keepOut = (x: number, z: number) =>
        z < -24 || // the wall base strip (boulders + the climb line)
        (x > RIVER_X0 - 4 && x < RIVER_X1 + 4) || // the river + banks
        (x > -2 && x < 2 && z > -26 && z < 16) || // the dirt path
        (x > -26 && x < 20 && z > 4 && z < 22) || // the camp clearing
        Math.hypot(x + 14, z - 8) < 5 || // the piano cutaway
        (x > -16 && x < 16 && z > -14 && z < 2) || // the watchers' meadow (cameras look through it)
        Math.hypot(x - CAMPFIRE[0], z - CAMPFIRE[2]) < 5;
      const tryTree = (x: number, z: number, h: number, i: number) => {
        if (keepOut(x, z)) return false;
        if (!camClear(x, z, h)) return false;
        addTree(trunks, leaves, x, z, h, i * 1.7 + 1);
        return true;
      };
      let placed = 0;
      for (let i = 0; i < 60 && placed < 24; i++) { // west forest
        const x = -70 + rnd() * 50, z = -20 + rnd() * 55;
        if (tryTree(x, z, 10 + rnd() * 5, i)) placed++;
      }
      placed = 0;
      for (let i = 0; i < 60 && placed < 22; i++) { // east forest (between camp and river)
        const x = 24 + rnd() * 22, z = -18 + rnd() * 55;
        if (tryTree(x, z, 10 + rnd() * 5, i + 100)) placed++;
      }
      placed = 0;
      for (let i = 0; i < 50 && placed < 18; i++) { // south meadow edge
        const x = -60 + rnd() * 120, z = 26 + rnd() * 22;
        if (tryTree(x, z, 9 + rnd() * 4, i + 200)) placed++;
      }
      placed = 0;
      for (let i = 0; i < 40 && placed < 12; i++) { // far tree line
        const a = (i / 40) * Math.PI * 2;
        if (tryTree(Math.cos(a) * (85 + rnd() * 15), -20 + Math.sin(a) * 90, 11 + rnd() * 4, i + 300)) placed++;
      }
      const trunkMat = twoTone(new THREE.MeshLambertMaterial({ color: "#8f5d3b" }), 0.15);
      const leafMat = twoTone(new THREE.MeshLambertMaterial({ color: "#2f6b28" }), 0.15);
      const tm = new THREE.Mesh(mergeGeometries(trunks)!, trunkMat);
      const lm = new THREE.Mesh(mergeGeometries(leaves)!, leafMat);
      tm.castShadow = lm.castShadow = true; tm.receiveShadow = lm.receiveShadow = true;
      R.add(tm, lm);
    }

    // ---- grass: REAL GRASS — thin blades standing from the ground, never cones/pyramids ----
    {
      const pos: number[] = [], col: number[] = [];
      let seed = 7;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const inNoGrass = (x: number, z: number) =>
        (x > RIVER_X0 - 2 && x < RIVER_X1 + 2) || // the river + banks
        (x > -2 && x < 2 && z > -26 && z < 16) || // the dirt path
        (x > -26 && x < 20 && z > 4 && z < 22) || // the camp clearing
        (x > -18 && x < -10 && z > 5 && z < 12) || // the piano area
        (z < -25.5); // the wall base strip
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

    // ---- rocks: grey flattened boulders at the wall base + river banks + forest, raised 0.06 ----
    {
      const parts: THREE.BufferGeometry[] = [];
      let seed = 41;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let i = 0; i < 12; i++) { // wall-base rocks (clear of the climb line |x| < 3)
        const x = (rnd() < 0.5 ? -1 : 1) * (4 + rnd() * 24), z = -25 + rnd() * 3;
        const s = new THREE.SphereGeometry(0.35 + rnd() * 0.4, 10, 8);
        s.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.06, z), new THREE.Quaternion(), new THREE.Vector3(1, 0.55, 1)));
        parts.push(s);
      }
      for (let i = 0; i < 10; i++) { // river-bank rocks
        const x = (rnd() < 0.5 ? RIVER_X0 - 3 : RIVER_X1 + 3) + (rnd() - 0.5) * 2, z = -20 + rnd() * 55;
        const s = new THREE.SphereGeometry(0.3 + rnd() * 0.35, 10, 8);
        s.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.06, z), new THREE.Quaternion(), new THREE.Vector3(1, 0.55, 1)));
        parts.push(s);
      }
      for (let i = 0; i < 14; i++) { // forest rocks
        const x = -60 + rnd() * 120, z = -20 + rnd() * 50;
        const s = new THREE.SphereGeometry(0.3 + rnd() * 0.35, 10, 8);
        s.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.06, z), new THREE.Quaternion(), new THREE.Vector3(1, 0.55, 1)));
        parts.push(s);
      }
      const rockMat = twoTone(new THREE.MeshLambertMaterial({ color: "#9a9a96" }), 0.15);
      const rocks = new THREE.Mesh(mergeGeometries(parts)!, rockMat);
      rocks.castShadow = rocks.receiveShadow = true;
      R.add(rocks);
    }

    // ---- round bushes (flattened spheres) + flowers near the camp and the path ----
    {
      const bushParts: THREE.BufferGeometry[] = [];
      let seed = 61;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let i = 0; i < 16; i++) {
        const x = -50 + rnd() * 100, z = -20 + rnd() * 50;
        if (x > RIVER_X0 - 4 && x < RIVER_X1 + 4) continue;
        if (x > -26 && x < 20 && z > 4 && z < 22) continue;
        const s = new THREE.SphereGeometry(0.5 + rnd() * 0.5, 10, 8);
        s.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.06, z), new THREE.Quaternion(), new THREE.Vector3(1, 0.6, 1)));
        bushParts.push(s);
      }
      const bushMat = twoTone(new THREE.MeshLambertMaterial({ color: "#3f8f3c" }), 0.15);
      const bushes = new THREE.Mesh(mergeGeometries(bushParts)!, bushMat);
      bushes.castShadow = bushes.receiveShadow = true;
      R.add(bushes);
      const parts: [THREE.BufferGeometry[], string][] = [[[], "#c8352c"], [[], "#e8c33a"], [[], "#7b5ac9"]];
      const stemParts: THREE.BufferGeometry[] = [];
      for (let i = 0; i < 24; i++) {
        const x = -12 + rnd() * 24, z = rnd() < 0.5 ? 4 + rnd() * 4 : -10 + rnd() * 3;
        const h = 0.35 + rnd() * 0.15;
        // stem first: a floating head with no stem reads as a marble
        const stem = new THREE.CylinderGeometry(0.015, 0.015, h, 5);
        stem.applyMatrix4(new THREE.Matrix4().makeTranslation(x, 0.06 + h / 2, z));
        stemParts.push(stem);
        const head = new THREE.SphereGeometry(0.15, 8, 6);
        head.applyMatrix4(new THREE.Matrix4().makeTranslation(x, 0.06 + h, z));
        parts[Math.floor(rnd() * 3)][0].push(head);
      }
      if (stemParts.length) {
        const stems = new THREE.Mesh(mergeGeometries(stemParts)!, twoTone(new THREE.MeshLambertMaterial({ color: "#2f6b28" }), 0.15));
        R.add(stems);
      }
      parts.forEach(([list, col]) => {
        if (!list.length) return;
        const m = new THREE.Mesh(mergeGeometries(list)!, twoTone(new THREE.MeshLambertMaterial({ color: col }), 0.15));
        R.add(m);
      });
    }

    // ---- small birds circling in the day sky (they fly in golden hour too) ----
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
    // Morning blue sky (shots 1-7); the callback (8) keeps the golden sky.
    const golden = s.light === "golden";
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color);
    this.fog.near = L.fogNear; this.fog.far = L.fogFar;
    scene.fog = this.fog; scene.background = null;
    const showSun = golden;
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
      (m2.material as THREE.MeshBasicMaterial).color.set(golden ? "#ffd2a8" : "#fbf8f1");
    }
    // ---- the piano cutaway is S6a-only (f 1541-1654): hidden in every other
    // shot, so it can never leak into the valley wide (S2a) again. The cut to
    // S6b at 1654 hides the switch (same hard cut that hides the camera move).
    if (this.piano) this.piano.visible = id === 6 && f >= SO && f < PIANIST;
    // ---- chalk puffs at Honnold's hands (fade in/out, drift down — gravity) ----
    {
      const ch = chalkAt(f);
      this.chalkPuffs.forEach((puff, i) => {
        puff.visible = ch.alpha > 0.01;
        if (!puff.visible) return;
        const u = ((f * 0.01 + i * 0.33) % 1);
        puff.position.set(ch.pos[0] + Math.sin(i * 2.1) * 0.15, ch.pos[1] - u * 0.9, ch.pos[2] + Math.cos(i * 1.7) * 0.12);
        puff.scale.setScalar(0.7 + u * 0.9);
        (puff.material as THREE.MeshLambertMaterial).opacity = ch.alpha * 0.55 * (1 - u * 0.6);
      });
    }
    // ---- Honnold's chalk bag rides at his waist, on the camera side of his hip ----
    // NOT dead-centre in front of his belly (that read as a grey slab on his
    // chest): offset sideways to the hip edge + slightly toward the camera, low.
    {
      const h = honnoldAt(f);
      const dx = cam.position.x - h.x, dz = cam.position.z - h.z, dl = Math.hypot(dx, dz) || 1;
      const tx = dx / dl, tz = dz / dl; // toward the camera (horizontal)
      this.chalkBag.position.set(h.x + tx * 0.28 - tz * 0.24, h.y + 0.82, h.z + tz * 0.28 + tx * 0.24);
      this.chalkBag.rotation.y = Math.atan2(dx, dz);
    }
    // ---- the campfire flames (flickering) + smoke ----
    {
      const flick = 1 + Math.sin(f * 0.9) * 0.1 + Math.sin(f * 1.7) * 0.06;
      this.fireCones.forEach((cone, i) => {
        cone.scale.set(flick, 1 + Math.sin(f * 1.3 + i) * 0.15, flick);
      });
      this.fireSmoke.forEach((puff, i) => {
        const u = ((f * 0.008 + i * 0.5) % 1);
        puff.position.set(CAMPFIRE[0] + Math.sin(f * 0.2 + i) * 0.15, 1.2 + u * 1.6, CAMPFIRE[2]);
        puff.scale.setScalar(0.7 + u * 1.0);
        (puff.material as THREE.MeshLambertMaterial).opacity = 0.3 * (1 - u * 0.5);
      });
    }
    // ---- small birds circle in the day sky ----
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
    void tau; void smooth; void clamp01;
    return focus;
  }
}
