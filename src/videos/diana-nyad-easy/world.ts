// Diana Nyad — EASY-RENDER version (DianaNyadEasy, 720x1280, 30 fps, 2385 frames).
// The open sea between Havana and Key West: bright blue water with white wave
// streaks, the Havana seawall + colourful houses + palms (west), the Key West
// beach + palms + umbrellas + houses (east), the escort boat + kayak following
// Diana along the lane, glowing jellyfish, one circling shark, the yellow
// brick road hallucination under a translucent water slab, lane buoys, gulls.
// No DOF, no bloom, MSAA 0, shadow map 1024.
// Diana swims +x along the lane (dianaAt in story.ts); the boat + kayak follow
// her; white splash bursts at the dive (JUMPED) and the sick moment (VOMITED).
// Anti-flicker: sand / paths sit 0.05-0.1 m above the water plane, never
// coplanar; splashes and the shark fin animate over 5-30 f (no pop-in anywhere).
// Morning blue sky (shots 1-7); the callback (S8) turns golden hour.
// Camera safety (Video 17 lesson): every palm trunk stands >= 5 m from every camera
// path — enforced at build time by camClear() (every camera, every 3 f) and verified
// by ~/workspace/cartoon-shorts-10/diana-nyad/check-clearance.py.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Batch, V, lam, buildOcean, boatGroup, kayakGroup, sharkGroup } from "./build";
import { ctex, water, grassHD } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, SHOTS, camAt, V3, smooth, clamp01, ShotDef,
  splashAt, dianaAt, dianaPose, boatAt, kayakAt, SO, WALK, ROAD, UNLUCKILY, NEVER } from "./story";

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

/** one cartoon palm: leaning trunk + 6 drooping fronds + 3 coconuts, merged
 *  into the given batches. Fronds are long thin boxes, angled down — never
 *  cones, never round blobs (a palm is not a pine). */
function addPalm(bTrunk: THREE.BufferGeometry[], bLeaf: THREE.BufferGeometry[], x: number, z: number, h: number, y0: number, seed: number) {
  const lean = 0.06 + (seed % 5) * 0.02;
  const trunk = new THREE.CylinderGeometry(0.10 * h / 6, 0.16 * h / 6, h, 8);
  trunk.applyMatrix4(new THREE.Matrix4().makeTranslation(0, h / 2, 0));
  trunk.applyMatrix4(new THREE.Matrix4().makeRotationZ(lean));
  trunk.applyMatrix4(new THREE.Matrix4().makeTranslation(x, y0, z));
  bTrunk.push(trunk);
  const topX = x - Math.sin(lean) * h, topY = y0 + Math.cos(lean) * h, topZ = z;
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2 + seed;
    const frond = new THREE.BoxGeometry(2.4, 0.05, 0.55);
    frond.translate(1.2, 0, 0); // pivot at the trunk top
    frond.applyMatrix4(new THREE.Matrix4().makeRotationZ(-0.55)); // droop down
    frond.applyMatrix4(new THREE.Matrix4().makeRotationY(-a));
    frond.applyMatrix4(new THREE.Matrix4().makeTranslation(topX, topY, topZ));
    bLeaf.push(frond);
  }
  for (let k = 0; k < 3; k++) {
    const nut = new THREE.SphereGeometry(0.14, 8, 6);
    nut.applyMatrix4(new THREE.Matrix4().makeTranslation(topX + Math.cos(k * 2.1) * 0.25, topY - 0.25, topZ + Math.sin(k * 2.1) * 0.25));
    bTrunk.push(nut);
  }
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
 *  look target). The ray test is 3D, not 2D. Mirrors check-clearance.py. */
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

/** jellyfish positions along the swim lane (x, z, scale) — the big one at
 *  (-8, 3) is the S4a close-up box jellyfish. */
export const JELLYFISH_POS: [number, number, number][] = [
  [-26, 2.5, 1.0], [-20, -2, 1.0], [-8, 3, 1.3], [2, -2.5, 1.0],
  [10, 2, 0.9], [18, -3.5, 1.1], [26, 2.5, 1.0],
];
/** palm positions (x, z, height, base y): Havana promenade, Key West beach,
 *  the boardwalk cutaway. Enforced by camClear at build time. */
export const PALM_POS: [number, number, number, number][] = [
  [-52, -14, 6, 1.3], [-54, 2, 7, 1.3], [-50, 12, 6, 1.3], [-56, -6, 7, 1.3],
  [56, -14, 6, 0.06], [60, 6, 7, 0.06], [64, -8, 6, 0.06], [58, 14, 6, 0.06], [66, 10, 7, 0.06],
  [-4, 27, 6, 0.06], [22, 23.5, 6, 0.06],
];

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
  private splashPuffs: THREE.Mesh[] = [];
  private boat: THREE.Group; private kayak: THREE.Group; private shark: THREE.Group;
  private jellyfish: THREE.Group[] = [];
  private guideLine: THREE.Mesh;
  private banana: THREE.Mesh;
  private brickRoad: THREE.Group | null = null;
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

    // ---- static world: the open sea, Key West sand, the boardwalk path ----
    const b = new Batch();
    M.sea = lam("dnSea", () => ({ map: water() }));
    M.sand = lam("dnSand", () => ({ color: "#e8d5a8" }));
    b.add(quadUp(-160, 160, -160, 160, 40, 40), M.sea); // the open sea y=0
    b.add(quadUp(38, 70, -32, 32, 8, 8, 0.06), M.sand); // Key West beach, raised 0.06
    b.add(quadUp(-2, 22, 22, 28, 6, 2, 0.06), M.sand); // the boardwalk beach path, raised 0.06
    b.build(R);

    // ---- the shores: Havana seawall + houses + umbrellas + buoys + islands ----
    // Sight rays for the culling: from every sampled camera toward its look
    // target (core rays only — a prop framing a shot is fine).
    {
      const rays = CAM_SAMPLES.map((c) => {
        const d = new THREE.Vector3(c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]);
        const len = d.length() + 5;
        return { o: new THREE.Vector3(...c.pos), d: d.normalize(), len, core: true };
      });
      this.brickRoad = buildOcean(R, {}, rays).brickRoad;
    }

    // ---- splash bursts at Diana's dive + the sick moment (positioned every frame from splashAt) ----
    {
      const splashMat = new THREE.MeshLambertMaterial({ color: "#f4fbff", transparent: true, opacity: 0 });
      for (let i = 0; i < 3; i++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), splashMat.clone());
        puff.layers.set(NOINK);
        this.splashPuffs.push(puff);
        R.add(puff);
      }
    }
    // ---- the escort boat + the kayak (they follow Diana; positioned every frame) ----
    this.boat = boatGroup();
    this.boat.traverse((o) => o.layers.set(NOINK));
    this.boat.frustumCulled = false;
    R.add(this.boat);
    this.kayak = kayakGroup();
    this.kayak.traverse((o) => o.layers.set(NOINK));
    this.kayak.frustumCulled = false;
    R.add(this.kayak);
    // ---- the shark (circles mid-lane; positioned every frame) ----
    this.shark = sharkGroup();
    this.shark.traverse((o) => o.layers.set(NOINK));
    this.shark.frustumCulled = false;
    R.add(this.shark);
    // ---- the jellyfish (translucent bells + hanging tentacles, bobbing gently) ----
    {
      const bellMat = new THREE.MeshLambertMaterial({ color: "#ff9ecf", transparent: true, opacity: 0.75, emissive: new THREE.Color("#ff6fb0"), emissiveIntensity: 0.35 });
      const tentMat = new THREE.MeshLambertMaterial({ color: "#ffc2e2", transparent: true, opacity: 0.6, emissive: new THREE.Color("#ff8fc0"), emissiveIntensity: 0.25 });
      for (const [jx, jz, js] of JELLYFISH_POS) {
        const g = new THREE.Group();
        const bell = new THREE.Mesh(new THREE.SphereGeometry(0.45 * js, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), bellMat);
        bell.scale.y = 0.7; bell.position.y = 0.28;
        g.add(bell);
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * Math.PI * 2;
          const tent = new THREE.Mesh(new THREE.CylinderGeometry(0.025 * js, 0.015 * js, 0.55 * js, 5), tentMat);
          tent.position.set(Math.cos(a) * 0.28 * js, 0.02, Math.sin(a) * 0.28 * js);
          g.add(tent);
        }
        g.position.set(jx, 0, jz);
        g.traverse((o) => o.layers.set(NOINK));
        this.jellyfish.push(g);
        R.add(g);
      }
    }
    // ---- the guide line she follows: a thin white rope on the water from the
    // boat toward Diana (repositioned + stretched every frame) ----
    this.guideLine = new THREE.Mesh(new THREE.BoxGeometry(1, 0.03, 0.06),
      twoTone(new THREE.MeshLambertMaterial({ color: "#f4f1ea" }), 0.15));
    this.guideLine.layers.set(NOINK);
    R.add(this.guideLine);
    // ---- the banana the crew holds out (S5a only): a curved yellow torus segment ----
    this.banana = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.04, 6, 12, Math.PI * 0.8),
      twoTone(new THREE.MeshLambertMaterial({ color: "#f2d13c" }), 0.15));
    this.banana.layers.set(NOINK);
    R.add(this.banana);

    // ---- palms: Havana promenade, Key West beach, the boardwalk (camClear-enforced) ----
    {
      const trunks: THREE.BufferGeometry[] = [], leaves: THREE.BufferGeometry[] = [];
      let placed = 0, skipped = 0;
      PALM_POS.forEach(([x, z, h, y0], i) => {
        if (!camClear(x, z, h)) { skipped++; return; }
        addPalm(trunks, leaves, x, z, h, y0, i * 1.7 + 1);
        placed++;
      });
      void placed; void skipped;
      const trunkMat = twoTone(new THREE.MeshLambertMaterial({ color: "#8f5d3b" }), 0.15);
      const leafMat = twoTone(new THREE.MeshLambertMaterial({ color: "#3f8f3c" }), 0.15);
      const tm = new THREE.Mesh(mergeGeometries(trunks)!, trunkMat);
      const lm = new THREE.Mesh(mergeGeometries(leaves)!, leafMat);
      tm.castShadow = lm.castShadow = true; tm.receiveShadow = lm.receiveShadow = true;
      R.add(tm, lm);
    }

    // ---- small gulls circling in the day sky (they fly in golden hour too) ----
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
    // ---- the yellow brick road is S4b-only (f 977-1143): hidden in every other
    // shot, so it can never leak into the open-sea wides. The cut to S5a at
    // 1143 hides the switch (same hard cut that hides the camera move).
    if (this.brickRoad) this.brickRoad.visible = id === 4 && f >= ROAD;
    // ---- the banana is S5a-only (f 1143-1300): the crew holds it out while
    // Diana is stopped at the boat. Hidden everywhere else.
    {
      const showBanana = id === 5 && f < UNLUCKILY;
      this.banana.visible = showBanana;
      if (showBanana) {
        const b = boatAt(f);
        this.banana.position.set(b[0] + 0.5, 1.15, b[2] + 1.2);
        this.banana.rotation.set(0.4, 0.3, -0.6);
      }
    }
    // ---- splash bursts at Diana's dive + the sick moment (fade in/out, drift down — gravity) ----
    {
      const sp = splashAt(f);
      this.splashPuffs.forEach((puff, i) => {
        puff.visible = sp.alpha > 0.01;
        if (!puff.visible) return;
        const u = ((f * 0.01 + i * 0.33) % 1);
        puff.position.set(sp.pos[0] + Math.sin(i * 2.1) * 0.2, sp.pos[1] + u * 0.7, sp.pos[2] + Math.cos(i * 1.7) * 0.15);
        puff.scale.setScalar(0.7 + u * 1.1);
        (puff.material as THREE.MeshLambertMaterial).opacity = sp.alpha * 0.7 * (1 - u * 0.6);
      });
    }
    // ---- the escort boat follows Diana (gentle bob + roll on the swell);
    // the kayak paddles beside her on the other side ----
    {
      const b = boatAt(f), k = kayakAt(f);
      this.boat.position.set(b[0], Math.sin(f * 0.05) * 0.05, b[2]);
      this.boat.rotation.set(Math.sin(f * 0.04) * 0.02, 0, Math.sin(f * 0.06) * 0.03);
      this.kayak.position.set(k[0], Math.sin(f * 0.07 + 1) * 0.04, k[2]);
      this.kayak.rotation.set(0, 0, Math.sin(f * 0.08) * 0.05);
      // the guide line: white rope on the water from the boat's bow toward Diana
      const ax = b[0] + 2.75, az = b[2], d = dianaAt(f);
      const mx = (ax + d.x) / 2, mz = (az + d.z) / 2;
      const len = Math.hypot(d.x - ax, d.z - az) || 0.01;
      this.guideLine.position.set(mx, 0.05, mz);
      this.guideLine.scale.x = len;
      this.guideLine.rotation.y = -Math.atan2(d.z - az, d.x - ax);
    }
    // ---- the shark circles mid-lane, dorsal fin breaking the surface ----
    // During the hook (S1, f<330) the circle is centred 4 m behind Diana so the
    // fin is in frame right past her — the money shot. At the f330 hard cut the
    // shark jumps back to mid-lane (0,-9); the cut hides the jump, like Diana's
    // own hook->setting reset.
    {
      const a = f * 0.0035 + 1.2, cx = f < 330 ? dianaAt(f).x - 4 : 0, cz = -9, r = 7;
      const sx = cx + Math.cos(a) * r, sz = cz + Math.sin(a) * r;
      this.shark.position.set(sx, -0.35 + Math.sin(f * 0.05) * 0.05, sz);
      this.shark.rotation.y = -a - Math.PI / 2; // tangent to the circle
      this.shark.rotation.z = Math.sin(f * 0.09) * 0.12; // tail sway
    }
    // ---- the jellyfish bob gently on the swell, tentacles swaying ----
    this.jellyfish.forEach((j, i) => {
      j.position.y = Math.sin(f * 0.04 + i * 1.3) * 0.06;
      j.rotation.y = Math.sin(f * 0.02 + i) * 0.2;
      j.rotation.z = Math.sin(f * 0.03 + i * 0.7) * 0.06;
    });
    // ---- small gulls circle in the day sky ----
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
    void tau; void smooth; void clamp01; void dianaPose; void SO; void WALK; void NEVER;
    return focus;
  }
}
