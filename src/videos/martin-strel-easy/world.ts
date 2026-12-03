// Martin Strel — EASY-RENDER version (MartinStrelEasy, 720x1280, 30 fps, 2397 frames).
// The Amazon River between Atalaya (Peru) and Belém (Brazil): brown muddy water
// with pale flow streaks, dense rainforest on both banks, the Atalaya riverbank +
// stilt houses + palms (west), the Belém dock + palms + umbrellas + houses (east),
// the support boat + canoe following Martin along the lane, a school of piranhas,
// one drifting caiman, an anaconda coiled on a floating log, a stingray under the
// boat (S5 only), the blood cloud (S4b only), lane logs, jungle hills.
// No DOF, no bloom, MSAA 0, shadow map 1024.
// Martin swims +x along the lane (strelAt in story.ts); the boat + canoe follow
// him; white splash bursts at the slip-in (SLIPPED) and the blood buckets (THREW).
// Anti-flicker: sand / banks sit 0.05-0.1 m above the water plane, never
// coplanar; splashes and the caiman animate over 5-30 f (no pop-in anywhere).
// Morning blue sky (shots 1-7); the callback (S8) turns golden hour.
// Camera safety (Video 17 lesson): every palm trunk stands >= 5 m from every camera
// path — enforced at build time by camClear() (every camera, every 3 f) and verified
// by ~/workspace/cartoon-shorts-10/martin-strel/check-clearance.py.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Batch, V, lam, buildAmazon, boatGroup, dugoutCanoeGroup, piranhaGroup, caimanGroup, anacondaGroup, stingrayGroup, bucketGroup } from "./build";
import { ctex, riverWater, grassHD, mudHD, cloudHD } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, SHOTS, camAt, V3, smooth, clamp01, ShotDef,
  splashAt, strelAt, strelPose, boatAt, canoeAt, SO, THINK, THREW, UNLUCKILY, REMEMBER } from "./story";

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

/** palm positions (x, z, height, base y): Atalaya riverbank, Belém dock.
 *  Enforced by camClear at build time. */
export const PALM_POS: [number, number, number, number][] = [
  [-52, -14, 6, 1.3], [-54, 2, 7, 1.3], [-50, 12, 6, 1.3], [-56, -6, 7, 1.3],
  [56, -14, 6, 0.06], [60, 6, 7, 0.06], [64, -8, 6, 0.06], [58, 14, 6, 0.06], [66, 10, 7, 0.06],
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
  private boat: THREE.Group; private canoe: THREE.Group; private caiman: THREE.Group;
  private anaconda: THREE.Group; private stingray: THREE.Group; private bucket: THREE.Group;
  private piranhas: THREE.Group[] = [];
  private bloodCloud: THREE.Group | null = null;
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
    // ---- 10 big puff clouds, always visible (billboarded toward the camera);
    // 3-tone painted sprites (Sun Kink std: clouds have a lit crown + cool
    // belly, not one flat white blob) ----
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + 0.35, d = 500 + (i % 3) * 120;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: cloudHD(i + 1), transparent: true, opacity: 0.95, depthWrite: false, fog: false }));
      const w = 100 + (i % 4) * 20;
      m.position.set(Math.cos(a) * d, 110 + (i % 3) * 30, Math.sin(a) * d); m.scale.set(w, w / 2, 1);
      m.layers.set(NOINK);
      this.clouds.push(m); R.add(m);
    }

    // ---- static world: the brown river, the jungle banks, the Belém mud bank ----
    const b = new Batch();
    M.river = lam("msRiver", () => ({ map: riverWater() }));
    M.bank = lam("msBank", () => ({ map: grassHD() })); // textured jungle floor, not flat green
    M.mud = lam("msMudBank", () => ({ map: mudHD() })); // grain + footprints, not flat tan
    b.add(quadUp(-160, 160, -30, 30, 40, 8), M.river); // the Amazon, brown water y=0
    b.add(quadUp(-160, 160, -160, -30, 40, 16, 0.06), M.bank); // north jungle bank, raised 0.06
    b.add(quadUp(-160, 160, 30, 160, 40, 16, 0.06), M.bank); // south jungle bank, raised 0.06
    b.add(quadUp(38, 70, -32, 32, 8, 8, 0.06), M.mud); // Belém mud bank, raised 0.06
    b.build(R);

    // ---- the shores: Atalaya bank + houses + jungle + logs + blood cloud ----
    // Sight rays for the culling: from every sampled camera toward its look
    // target (core rays only — a prop framing a shot is fine).
    {
      const rays = CAM_SAMPLES.map((c) => {
        const d = new THREE.Vector3(c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]);
        const len = d.length() + 5;
        return { o: new THREE.Vector3(...c.pos), d: d.normalize(), len, core: true };
      });
      this.bloodCloud = buildAmazon(R, {}, rays).bloodCloud;
    }

    // ---- splash bursts at Martin's slip-in + the blood buckets (positioned every frame from splashAt) ----
    {
      const splashMat = new THREE.MeshLambertMaterial({ color: "#f4fbff", transparent: true, opacity: 0 });
      for (let i = 0; i < 3; i++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), splashMat.clone());
        puff.layers.set(NOINK);
        this.splashPuffs.push(puff);
        R.add(puff);
      }
    }
    // ---- the support boat + the canoe (they follow Martin; positioned every frame) ----
    this.boat = boatGroup();
    this.boat.traverse((o) => o.layers.set(NOINK));
    this.boat.frustumCulled = false;
    R.add(this.boat);
    this.canoe = dugoutCanoeGroup(); // wooden dugout (REFERENCES.md #7), not the yellow kayak
    this.canoe.traverse((o) => o.layers.set(NOINK));
    this.canoe.frustumCulled = false;
    R.add(this.canoe);
    // ---- the caiman (drifts mid-river; positioned every frame) ----
    this.caiman = caimanGroup();
    this.caiman.traverse((o) => o.layers.set(NOINK));
    this.caiman.frustumCulled = false;
    R.add(this.caiman);
    // ---- the anaconda coiled on its floating log (positioned every frame near Martin) ----
    this.anaconda = anacondaGroup();
    this.anaconda.traverse((o) => o.layers.set(NOINK));
    this.anaconda.frustumCulled = false;
    R.add(this.anaconda);
    // ---- the stingray under the boat (S5 only) ----
    this.stingray = stingrayGroup();
    this.stingray.traverse((o) => o.layers.set(NOINK));
    this.stingray.frustumCulled = false;
    R.add(this.stingray);
    // ---- the red bucket the crew tips (S4b only) ----
    this.bucket = bucketGroup();
    this.bucket.traverse((o) => o.layers.set(NOINK));
    this.bucket.frustumCulled = false;
    R.add(this.bucket);
    // ---- the piranha school: 7 fish circling Martin (positioned every frame) ----
    for (let i = 0; i < 7; i++) {
      const p = piranhaGroup();
      p.traverse((o) => o.layers.set(NOINK));
      p.frustumCulled = false;
      this.piranhas.push(p);
      R.add(p);
    }

    // ---- palms: Atalaya riverbank, Belém dock (camClear-enforced) ----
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

    // ---- lily pads: foreground layer on the water (Sun Kink std 3 — depth
    // layers: near pads, mid river, far banks + haze). Flat on the water,
    // never in the swim lane (z 0) or the boat/canoe lanes. ----
    {
      const padA = new THREE.MeshLambertMaterial({ color: "#4a8a3c" });
      const padB = new THREE.MeshLambertMaterial({ color: "#3a7a34" });
      const pads: [number, number, number][] = [
        [-30, 8, 0.9], [-18, 9.5, 0.7], [-6, 7.5, 1.0], [4, 9, 0.8], [16, 7.5, 0.9], [26, 9.5, 0.7],
        [-24, -13, 0.8], [-10, -14, 0.9], [8, -12.5, 0.7], [22, -14, 0.8], [36, -12, 0.9], [-38, 12, 0.8],
      ];
      for (const [x, z, r2] of pads) {
        const pad = new THREE.Mesh(new THREE.CircleGeometry(r2, 14), r2 > 0.85 ? padA : padB);
        pad.rotation.x = -Math.PI / 2; pad.position.set(x, 0.03, z);
        pad.layers.set(NOINK); R.add(pad);
      }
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
    // ---- the blood cloud is S4b-only (f 1055-1222): hidden in every other
    // shot, so it can never leak into the open-river wides. The cut to S5a at
    // 1222 hides the switch (same hard cut that hides the camera move).
    if (this.bloodCloud) {
      const showBlood = id === 4 && f >= THREW;
      this.bloodCloud.visible = showBlood;
      if (showBlood) {
        const b = boatAt(f);
        this.bloodCloud.position.set(b[0] + 1.5, 0, b[2] + 1.5);
      }
    }
    // ---- the red bucket is S4b-only, tipping over the boat rail for ~2 s,
    // then SINKING below the opaque river (animation std: no pop — it must
    // never vanish mid-shot; the S5a hard cut hides the reset) ----
    {
      const showBucket = id === 4 && f >= THREW;
      this.bucket.visible = showBucket;
      if (showBucket) {
        const b = boatAt(f);
        const u = smooth((f - THREW) / 60); // tip over 60 f
        const sink = smooth((f - (THREW + 60)) / 45); // sink 45 f after tipping
        this.bucket.position.set(b[0] + 0.5, 1.3 - u * 0.6 - sink * 1.2, b[2] + 1.2);
        this.bucket.rotation.set(0, 0, -u * 1.8 - sink * 0.6); // keeps tipping as it sinks (follow-through)
      }
    }
    // ---- the stingray is S5b-only (f 1339-1458): flat on the surface between
    // the boat and Martin. v2: y 0.02 was STILL invisible (stingray2 f1339) —
    // a flat diamond seen edge-on from the low S5b camera, camouflaged on the
    // brown water. Now raised to y 0.12 + tilted +0.25 rad so the patterned
    // top faces the camera. (v1: was 0.22 m UNDER the opaque river.) ----
    {
      const showRay = id === 5 && f >= UNLUCKILY;
      this.stingray.visible = showRay;
      if (showRay) {
        const b = boatAt(f);
        this.stingray.position.set(b[0] + 2, 0.12, b[2] + 4);
        this.stingray.rotation.set(0.25, Math.sin(f * 0.02) * 0.2, 0);
      }
    }
    // ---- splash bursts at Martin's slip-in + the blood buckets (fade in/out, drift down — gravity) ----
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
    // ---- the support boat follows Martin (gentle bob + roll on the swell);
    // the canoe paddles beside him on the other side. S6b hides the canoe:
    // the cutaway is Martin + the endless river, and the canoe would loom
    // at the lens (f1546 still) — the hard cut at 1546 hides the switch.
    // S3a hides it too (f625-755): the paddler loomed at the lens and occluded
    // Martin (s3a still v2) — the hard cut at 755 hides the switch. ----
    {
      const b = boatAt(f), k = canoeAt(f);
      this.boat.position.set(b[0], Math.sin(f * 0.05) * 0.05, b[2]);
      this.boat.rotation.set(Math.sin(f * 0.04) * 0.02, 0, Math.sin(f * 0.06) * 0.03);
      this.canoe.visible = !((id === 6 && f >= 1546) || (id === 3 && f < 755));
      this.canoe.position.set(k[0], Math.sin(f * 0.07 + 1) * 0.04, k[2]);
      this.canoe.rotation.set(0, 0, Math.sin(f * 0.08) * 0.05);
    }
    // ---- the caiman drifts mid-river, half-submerged like a floating log ----
    // v2: one spot [d.x+1.1, -2.5] works in S1 (hook3/hookwide3: dark log right
    // of Martin) but NOT in S3b — the tight S3b camera leaves it out of frame
    // (caiman3 f850: no caiman at its own beat). So S3+ rides nearer the lane
    // ([d.x+0.3, -1.8], gentler drift) where the S3b camera can see it; S1 keeps
    // the proven spot. The jump at the f294 hard cut is hidden by the cut.
    {
      const d = strelAt(f);
      const cx = f < 294 ? d.x + 1.1 + Math.sin(f * 0.004) * 1.5 : d.x + 0.3 + Math.sin(f * 0.004) * 0.6;
      const cz = f < 294 ? -2.5 + Math.sin(f * 0.006) * 0.8 : -1.8 + Math.sin(f * 0.006) * 0.4;
      this.caiman.position.set(cx, -0.08 + Math.sin(f * 0.05) * 0.02, cz);
      this.caiman.rotation.y = Math.PI + Math.sin(f * 0.003) * 0.3; // nose toward +x (downstream)
      this.caiman.rotation.z = Math.sin(f * 0.04) * 0.03;
    }
    // ---- the anaconda lies coiled on its floating log near the lane ----
    // v2: was [d.x-7, -8.5] — 7 m behind Martin on the far side, NEVER in frame
    // (anaconda2 f900: no anaconda at its own beat). Now 1 m behind Martin,
    // just beyond the lane, so it reads at the anaconda beat (and as a log in
    // the hook background).
    {
      const d = strelAt(f);
      this.anaconda.position.set(d.x - 1, 0.05, -3);
      this.anaconda.rotation.y = 0.3 + Math.sin(f * 0.01) * 0.05;
      this.anaconda.rotation.z = Math.sin(f * 0.03) * 0.02;
    }
    // ---- the piranha school circles Martin, darting in and out ----
    // During the hook the circle is tight (r 2.5 m) so the red bellies are in
    // frame right around him. They never pop: positions are continuous in f.
    this.piranhas.forEach((p, i) => {
      const d = strelAt(f);
      const a = f * 0.012 + i * 0.9;
      const r = 2.5 + (i % 3) * 0.7;
      const px = d.x + Math.cos(a) * r, pz = d.z + Math.sin(a) * r * 0.8;
      p.position.set(px, 0.1 + Math.sin(f * 0.08 + i) * 0.04, pz); // rides high so the red belly rim breaks the surface
      p.rotation.y = -a - Math.PI / 2; // tangent to the circle
      p.rotation.z = Math.sin(f * 0.15 + i * 1.7) * 0.25; // darting wiggle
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
    void tau; void smooth; void clamp01; void strelPose; void SO; void THINK; void REMEMBER;
    return focus;
  }
}
