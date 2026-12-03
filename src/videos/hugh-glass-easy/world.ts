// Hugh Glass — EASY-RENDER version (HughGlassEasy, 720x1280, 30 fps, 2308 frames).
// The 1823 Dakota prairie in daylight: grass + Grand River + cottonwoods +
// rocks + berry bushes + distant buttes, the real grizzly (rearing, charging,
// dead), the driftwood raft on the Cheyenne, Fort Kiowa's log palisade, the
// shallow grave, the bear hide. Golden hour for the callback (shot 8).
// No DOF, no bloom, MSAA 0, shadow map 1024.
// Anti-flicker: grass / rocks / paths sit 0.05-0.1 m above the ground plane, never
// coplanar; the bear's parts scale/rotate smoothly, never pop in (the bear is
// hidden in S2 by visible=false on the whole group — a place change, not a pop).
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Batch, V, lam, buildHughGlass, HughGlassRefs } from "./build";
import { ctex, water, grassHD } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, SHOTS, camAt, V3, smooth, clamp01, ShotDef,
  bearPose, hideAt, graveAt, raftAt, raftShown,
  ATTACK, CUB1, CUB2, GRAVE, GRAND_RIVER_X, BERRY1, BERRY2, CHEYENNE_X, RAFT_X,
  FORT_GATE, FORT_C, FORGIVE, CHEYENNE, SIX, DIED, CHARGED, NEAR, SETTING } from "./story";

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

/** deterministic hash in [0, 1) */
const hh = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

/** one cartoon cottonwood: tapered trunk + 4 ROUND sphere canopy lobes.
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

/** all camera (pos, look) samples, every 3 f across all 8 shots — computed once
 *  and shared by camClear. */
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
 *  look target). Mirrors check-clearance.py. */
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
  private fog = new THREE.Fog("#b8d0ec", 25, 420);
  private sunDisc: THREE.Sprite; private sunHalo: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private clouds: THREE.Mesh[] = [];
  private hg: HughGlassRefs;
  private dummy = new THREE.Object3D();
  private frustum = new THREE.Frustum();
  private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph = new THREE.Sphere();

  constructor() {
    const R = this.root, M: Mats = {};
    // ---- sky + light (day: warm sun, blue sky; golden in shot 8) ----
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

    // ---- static world: prairie ground, dirt trail, rivers + sand banks ----
    const b = new Batch();
    M.ground = lam("hgGround", () => ({ map: grassHD() }));
    M.dirt = lam("hgDirt", () => ({ color: "#8a6a4a" }));
    M.sand = lam("hgSand", () => ({ color: "#c8a878" }));
    M.river = lam("hgRiver", () => ({ map: water() }));
    b.add(quadUp(-160, 160, -140, 140, 50, 50), M.ground); // Dakota prairie, y=0
    b.add(quadUp(-14, 10, 1, 4, 4, 1, 0.05), M.dirt); // the crawl trail, raised 0.05
    b.add(quadUp(-22, -16, -6, 8, 1, 2, 0.05), M.dirt); // trampled dirt at the attack site
    b.add(quadUp(GRAND_RIVER_X[0], GRAND_RIVER_X[1], -40, 40, 1, 12, 0.07), M.river); // Grand River
    b.add(quadUp(GRAND_RIVER_X[0] - 2, GRAND_RIVER_X[0], -40, 40, 1, 12, 0.04), M.sand); // west bank
    b.add(quadUp(GRAND_RIVER_X[1], GRAND_RIVER_X[1] + 2, -40, 40, 1, 12, 0.04), M.sand); // east bank
    b.add(quadUp(CHEYENNE_X[0], CHEYENNE_X[1], -30, 30, 1, 9, 0.07), M.river); // Cheyenne River
    b.add(quadUp(CHEYENNE_X[0] - 2, CHEYENNE_X[0], -30, 30, 1, 9, 0.04), M.sand); // west bank
    b.add(quadUp(CHEYENNE_X[1], CHEYENNE_X[1] + 2, -30, 30, 1, 9, 0.04), M.sand); // east bank
    b.add(quadUp(76, 106, -6, 16, 4, 3, 0.05), M.dirt); // fort yard dirt, raised 0.05
    b.build(R);

    // ---- distant buttes: big rounded mesas ringing the horizon ----
    {
      const parts: THREE.BufferGeometry[] = [];
      let seed = 91;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2 + rnd() * 0.5;
        const d = 160 + rnd() * 40;
        const s = new THREE.SphereGeometry(1, 20, 12);
        s.applyMatrix4(new THREE.Matrix4().compose(
          new THREE.Vector3(Math.cos(a) * d, -2, Math.sin(a) * d),
          new THREE.Quaternion(),
          new THREE.Vector3(38 + rnd() * 22, 13 + rnd() * 7, 18 + rnd() * 10)));
        parts.push(s);
      }
      const butteMat = twoTone(new THREE.MeshLambertMaterial({ color: "#8a6a52" }), 0.15);
      const buttes = new THREE.Mesh(mergeGeometries(parts)!, butteMat);
      buttes.receiveShadow = true;
      R.add(buttes);
    }

    // ---- trees: MANY round-canopy cottonwoods (keep-out + camClear) ----
    {
      const trunks: THREE.BufferGeometry[] = [], leaves: THREE.BufferGeometry[] = [];
      let seed = 17;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const keepOut = (x: number, z: number) =>
        Math.hypot(x - ATTACK[0], z - ATTACK[2]) < 9 ||
        Math.hypot(x - GRAVE[0], z - GRAVE[2]) < 6 ||
        (x > GRAND_RIVER_X[0] - 3 && x < GRAND_RIVER_X[1] + 3 && z > -42 && z < 42) ||
        (x > CHEYENNE_X[0] - 3 && x < CHEYENNE_X[1] + 3 && z > -32 && z < 32) ||
        (x > 76 && x < 106 && z > -8 && z < 18) ||
        (x > -14 && x < 10 && z > 0 && z < 5) ||
        Math.hypot(x - BERRY1[0], z - BERRY1[2]) < 4 ||
        Math.hypot(x - BERRY2[0], z - BERRY2[2]) < 4;
      const tryTree = (x: number, z: number, h: number, i: number) => {
        if (keepOut(x, z)) return false;
        if (!camClear(x, z, h)) return false;
        addTree(trunks, leaves, x, z, h, i * 1.7 + 1);
        return true;
      };
      let placed = 0;
      for (let i = 0; i < 50 && placed < 16; i++) { // riverbank ring (Grand River)
        const a = (i / 50) * Math.PI * 2 + rnd() * 0.3;
        const r = 12 + rnd() * 10;
        if (tryTree(-26 + Math.cos(a) * r, Math.sin(a) * r * 1.6, 8 + rnd() * 4, i)) placed++;
      }
      placed = 0;
      for (let i = 0; i < 70 && placed < 28; i++) { // prairie ring
        const a = (i / 70) * Math.PI * 2 + rnd() * 0.2;
        const r = 45 + rnd() * 30;
        if (tryTree(Math.cos(a) * r, Math.sin(a) * r, 9 + rnd() * 5, i + 100)) placed++;
      }
      placed = 0;
      for (let i = 0; i < 40 && placed < 14; i++) { // far tree line
        const a = (i / 40) * Math.PI * 2;
        if (tryTree(Math.cos(a) * (95 + rnd() * 20), -30 + Math.sin(a) * 100, 11 + rnd() * 4, i + 200)) placed++;
      }
      const cheySpots: [number, number, number][] = [[40, -20, 9], [54, -18, 10], [40, 16, 9], [54, 20, 8]];
      cheySpots.forEach(([x, z, h], i) => tryTree(x, z, h, i * 2.3 + 4));
      const fortSpots: [number, number, number][] = [[70, -12, 9], [70, 20, 10], [110, -10, 9], [110, 18, 10]];
      fortSpots.forEach(([x, z, h], i) => tryTree(x, z, h, i * 3.1 + 7));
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
        (x > GRAND_RIVER_X[0] - 2 && x < GRAND_RIVER_X[1] + 2 && z > -42 && z < 42) ||
        (x > CHEYENNE_X[0] - 2 && x < CHEYENNE_X[1] + 2 && z > -32 && z < 32) ||
        (x > -14 && x < 10 && z > 1 && z < 4) ||
        (x > 76 && x < 106 && z > -6 && z < 16);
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

    // ---- rocks: grey flattened boulders, raised 0.06 ----
    {
      const parts: THREE.BufferGeometry[] = [];
      let seed = 41;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let i = 0; i < 12; i++) { // Grand River bank rocks
        const a = (i / 12) * Math.PI * 2 + rnd() * 0.4;
        const r = 8.5 + rnd() * 3;
        const x = -26 + Math.cos(a) * r, z = Math.sin(a) * r;
        const s = new THREE.SphereGeometry(0.35 + rnd() * 0.4, 10, 8);
        s.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.06, z), new THREE.Quaternion(), new THREE.Vector3(1, 0.55, 1)));
        parts.push(s);
      }
      for (let i = 0; i < 14; i++) { // prairie rocks
        const x = -60 + rnd() * 120, z = -70 + rnd() * 50;
        const s = new THREE.SphereGeometry(0.3 + rnd() * 0.35, 10, 8);
        s.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.06, z), new THREE.Quaternion(), new THREE.Vector3(1, 0.55, 1)));
        parts.push(s);
      }
      for (let i = 0; i < 8; i++) { // Cheyenne bank rocks
        const a = (i / 8) * Math.PI * 2 + rnd() * 0.4;
        const r = 7.5 + rnd() * 2.5;
        const x = 47 + Math.cos(a) * r, z = Math.sin(a) * r;
        const s = new THREE.SphereGeometry(0.3 + rnd() * 0.35, 10, 8);
        s.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.06, z), new THREE.Quaternion(), new THREE.Vector3(1, 0.55, 1)));
        parts.push(s);
      }
      const rockMat = twoTone(new THREE.MeshLambertMaterial({ color: "#9a9a96" }), 0.15);
      const rocks = new THREE.Mesh(mergeGeometries(parts)!, rockMat);
      rocks.castShadow = rocks.receiveShadow = true;
      R.add(rocks);
    }

    // ---- round bushes (flattened spheres) across the prairie ----
    {
      const bushParts: THREE.BufferGeometry[] = [];
      let seed = 61;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let i = 0; i < 16; i++) {
        const x = -50 + rnd() * 100, z = -60 + rnd() * 70;
        if (Math.hypot(x - ATTACK[0], z - ATTACK[2]) < 10) continue;
        if (Math.hypot(x, z) < 11) continue;
        const s = new THREE.SphereGeometry(0.5 + rnd() * 0.5, 10, 8);
        s.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.06, z), new THREE.Quaternion(), new THREE.Vector3(1, 0.6, 1)));
        bushParts.push(s);
      }
      const bushMat = twoTone(new THREE.MeshLambertMaterial({ color: "#3f8f3c" }), 0.15);
      const bushes = new THREE.Mesh(mergeGeometries(bushParts)!, bushMat);
      bushes.castShadow = bushes.receiveShadow = true;
      R.add(bushes);
    }

    // ---- the bear, the cubs, the raft, the fort, the grave, the hide ----
    this.hg = buildHughGlass(R);
  }

  /** camera-relative sunlight, frozen per shot */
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
    // ---- sky, fog, sun, clouds ----
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color);
    this.fog.near = L.fogNear; this.fog.far = L.fogFar;
    scene.fog = this.fog; scene.background = null;
    // sun disc high in the sky, up-left of the camera's forward axis
    const sunDir2 = new THREE.Vector3(0.35, 0.55, -0.75).normalize();
    this.sunDisc.position.copy(cam.position).addScaledVector(sunDir2, 900);
    this.sunDisc.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(2.2)));
    this.sunHalo.position.copy(this.sunDisc.position); this.sunHalo.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(10)));
    for (let i = 0; i < this.clouds.length; i++) {
      const m2 = this.clouds[i];
      m2.lookAt(cam.position.x, m2.position.y, cam.position.z);
      m2.visible = true;
    }
    // ---- the bear: rear / charge / die (story.ts bearPose) ----
    {
      const bp = bearPose(f);
      const bear = this.hg.bear;
      bear.group.visible = bp.visible;
      bear.group.position.set(bp.x, 0, bp.z);
      bear.group.rotation.set(0, 0, 0);
      // face the camera-side: the bear charges toward +x (Glass at ATTACK)
      bear.group.rotation.y = bp.charge > 0 && bp.charge < 1 ? Math.atan2(ATTACK[2] - bp.z, ATTACK[0] - bp.x) : 0;
      if (bp.dead > 0) {
        // dead: roll onto her side, legs splayed, head down
        bear.group.rotation.x = 1.35 * bp.dead;
        bear.body.rotation.z = 0;
        bear.head.rotation.z = -0.3 * bp.dead;
        bear.legFL.rotation.z = 0.6 * bp.dead;
        bear.legFR.rotation.z = -0.4 * bp.dead;
        bear.legBL.rotation.z = 0.5 * bp.dead;
        bear.legBR.rotation.z = -0.5 * bp.dead;
      } else {
        // rearing: body pitches up, front paws rise, head up
        bear.body.rotation.z = 0.55 * bp.rear;
        bear.body.position.y = 0.45 * bp.rear;
        bear.head.rotation.z = 0.15 * bp.rear;
        bear.legFL.rotation.z = 1.0 * bp.rear;
        bear.legFR.rotation.z = 1.0 * bp.rear;
        // charging: legs pump, body bobs
        if (bp.charge > 0) {
          const w = Math.sin(f * 0.55) * 0.6 * bp.charge;
          bear.legFL.rotation.z += w; bear.legBR.rotation.z += w;
          bear.legFR.rotation.z -= w; bear.legBL.rotation.z -= w;
          bear.body.position.y += Math.abs(Math.sin(f * 0.55)) * 0.12 * bp.charge;
        }
        if (bp.rear === 0 && bp.charge === 0) {
          bear.legFL.rotation.z = 0; bear.legFR.rotation.z = 0;
          bear.legBL.rotation.z = 0; bear.legBR.rotation.z = 0;
          bear.body.position.y = 0;
        }
      }
    }
    // ---- the grave grows while they dig ----
    {
      const u = graveAt(f);
      this.hg.grave.scale.setScalar(Math.max(0.01, u));
    }
    // ---- the bear hide on Glass's shoulders ----
    {
      const h = hideAt(f);
      this.hg.hide.visible = !!h;
      if (h) {
        this.hg.hide.position.set(h.x, h.y, h.z);
        this.hg.hide.rotation.y = h.onRaft ? 0 : 0.4;
      }
    }
    // ---- the raft floats down the Cheyenne ----
    {
      this.hg.raft.visible = raftShown(f);
      if (raftShown(f)) {
        const p = raftAt(f);
        this.hg.raft.position.set(p.x, 0.12 + Math.sin(f * 0.06) * 0.03, p.z);
        this.hg.raft.rotation.y = Math.sin(f * 0.03) * 0.05;
      }
    }
    // ---- cast + effects ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const st = stage(id, t, f, { pos: cam.position, right });
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    const tint = "#ffffff";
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
    void tau; void smooth; void clamp01; void CHEYENNE; void SIX; void DIED; void CHARGED; void NEAR; void SETTING;
    void CUB1; void CUB2; void GRAVE; void BERRY1; void BERRY2; void FORT_GATE; void FORT_C; void FORGIVE; void RAFT_X;
    return focus;
  }
}
