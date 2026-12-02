// Cliff Young 1983 — EASY-RENDER version (CliffYoungEasy, 720x1280, 30 fps, 2526 frames).
// A long Australian country road (asphalt, x -140..+140) through farmland: green and
// gold fields, gum trees with ROUND canopies, fences, farmhouses, hills on the
// horizon, a wide blue sky + many puff clouds. START arch at x=-70, FINISH arch at
// x=+72, the NIGHT CAMP (mats) at x=20..26, z=8, and the FARM callback at
// x=95..115, z=32..48 with MANY sheep + storm clouds. THE CUTAWAY (S6): Cliff's
// feet shuffling low + a wooden box SLIDING across the ground. Rain streaks fall
// in the night shots (S1, S3b, S4a). The cash stack appears only in S8a (the
// money handover). Green grass = thin blades, NEVER green cones. No DOF, no bloom,
// MSAA 0, shadow map 1024.
// Anti-flicker: grass / rocks / paths sit 0.05-0.1 m above the ground plane, never
// coplanar; the box slide / rain / cash animations run over many frames (no pop-in).
// Camera safety (Video 17 lesson): every tree trunk stands >= 5 m from every camera
// path (roadside trees only on the -z side at |z| >= 10; the +z side has trees only
// at |z| >= 18), every camera stays >= 2 m from every house wall / arch post /
// fence post. Verified by ~/cartoon-shorts-10/cliff-young/check-clearance.py.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Batch, V, lam, house } from "./build";
import { ctex } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, D0, SHOTS, START_X, FINISH_X, CAMP_X, CAMP_Z, FARM,
  camAt, V3, smooth, clamp01, ShotDef, lightAt, cliffX, cliffZ, boxX,
  NIGHTFALL, SLEPT, SHEEP } from "./story";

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

/** grey asphalt with speckles + expansion joints */
const asphaltTex = () => ctex("asphalt", 512, 512, (g) => {
  g.fillStyle = "#3d3d40"; g.fillRect(0, 0, 512, 512);
  let s = 17; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 1200; i++) {
    g.fillStyle = rnd() < 0.5 ? `rgba(20,20,22,${0.15 + rnd() * 0.25})` : `rgba(110,110,115,${0.1 + rnd() * 0.2})`;
    g.beginPath(); g.arc(rnd() * 512, rnd() * 512, 0.8 + rnd() * 2, 0, Math.PI * 2); g.fill();
  }
  g.fillStyle = "rgba(20,20,22,0.5)";
  for (let i = 0; i <= 512; i += 128) { g.fillRect(i, 0, 2, 512); g.fillRect(0, i, 512, 2); }
});
/** black-and-white chequerboard for the finish arch board (no text in the video) */
const checkerTex = () => ctex("checker", 256, 64, (g) => {
  for (let y = 0; y < 2; y++) for (let x = 0; x < 8; x++) {
    g.fillStyle = (x + y) % 2 ? "#1a1a1a" : "#f4f1ea";
    g.fillRect(x * 32, y * 32, 32, 32);
  }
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

type Mats = Record<string, THREE.Material>;

/** one tree: tapered trunk + 3-4 ROUND green canopy lobes, merged into the
 *  given batches. Round canopies (never cones) — Kualitas Referensi, Video Es Puter. */
function addTree(bTrunk: THREE.BufferGeometry[], bLeaf: THREE.BufferGeometry[], x: number, z: number, h: number, seed: number) {
  const s = Math.sin(seed * 12.9898) * 43758.5453, r1 = s - Math.floor(s);
  const trunk = new THREE.CylinderGeometry(0.08 * h, 0.15 * h, 0.5 * h, 8);
  trunk.applyMatrix4(new THREE.Matrix4().makeTranslation(x, 0.25 * h, z));
  bTrunk.push(trunk);
  const lobes: [number, number, number, number][] = [
    [0, 0.62 * h, 0, 0.30 * h],
    [-0.18 * h, 0.52 * h, 0.08 * h, 0.22 * h],
    [0.17 * h, 0.54 * h, -0.07 * h, 0.21 * h],
    [0.02 * h, 0.78 * h, 0.01 * h, 0.18 * h],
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

/** a roadside fence: posts + 2 rails, merged. z = the fence line, x0..x1. */
function fenceParts(parts: THREE.BufferGeometry[], x0: number, x1: number, z: number) {
  for (let x = x0; x <= x1; x += 4) parts.push(boxAt(0.14, 1.1, 0.14, x, 0.55, z));
  for (const y of [0.45, 0.85]) parts.push(boxAt(x1 - x0, 0.09, 0.05, (x0 + x1) / 2, y, z));
}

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
  private stormClouds: THREE.Mesh[] = [];
  private birds: { g: THREE.Group; wl: THREE.Mesh; wr: THREE.Mesh; r: number; y: number; a0: number }[] = [];
  private box: THREE.Mesh;
  private cash: THREE.Mesh;
  private rain: THREE.Group;
  private rainDrops: THREE.Mesh[] = [];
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
    // ---- 8 big puff clouds, always visible (billboarded toward the camera) ----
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
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.35, d = 500 + (i % 3) * 120;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: cloudTex, transparent: true, opacity: 0.95, depthWrite: false, fog: false }));
      const w = 100 + (i % 4) * 20;
      m.position.set(Math.cos(a) * d, 110 + (i % 3) * 30, Math.sin(a) * d); m.scale.set(w, w / 2, 1);
      m.layers.set(NOINK);
      this.clouds.push(m); R.add(m);
    }
    // ---- 3 dark storm clouds over the farm (golden callback only) ----
    for (let i = 0; i < 3; i++) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: cloudTex, transparent: true, opacity: 0.9, depthWrite: false, fog: false, color: "#5a5a6a" }));
      m.position.set(96 + i * 10, 70 + (i % 2) * 12, 34 + (i % 2) * 8); m.scale.set(70 + i * 12, 30 + i * 5, 1);
      m.layers.set(NOINK); m.visible = false;
      this.stormClouds.push(m); R.add(m);
    }

    // ---- static world: grass fields, the asphalt road, centre dashes, gold field ----
    const b = new Batch();
    M.grass = lam("cyGrass", () => ({ color: "#5a9a42" }));
    M.goldField = lam("cyGoldField", () => ({ color: "#c8a54a" }));
    M.asphalt = lam("cyAsphalt", () => ({ map: asphaltTex() }));
    M.dash = lam("cyDash", () => ({ color: "#f4f1ea" }));
    M.hill = lam("cyHill", () => ({ color: "#3d7a30" }));
    M.hillDark = lam("cyHillDark", () => ({ color: "#2f5f26" }));
    b.add(quadUp(-160, 160, -120, 120, 40, 30), M.grass); // grass ground y=0
    b.add(quadUp(88, 125, 28, 52, 6, 4, 0.01), M.goldField); // the farm's golden field, raised 0.01
    b.add(quadUp(-60, -30, -60, -20, 5, 6, 0.01), M.goldField); // a second gold field, far side
    b.add(quadUp(-140, 140, -3.5, 3.5, 60, 2, 0.02), M.asphalt); // the road, raised 0.02
    for (let x = -138; x <= 138; x += 6) b.add(quadUp(x, x + 2, -0.15, 0.15, 1, 1, 0.04), M.dash); // white centre dashes
    // ---- green hills on the horizon (flattened spheres) ----
    const hillSpots: [number, number, number, number, number][] = [
      [-120, -100, 45, 9, 20], [0, -105, 60, 11, 22], [120, -95, 48, 10, 20], [-140, 50, 40, 8, 18], [140, 60, 42, 8, 18],
      [-70, 105, 38, 7, 16], [70, 110, 40, 8, 18], [0, 115, 55, 10, 20],
    ];
    for (const [mx, mz, sx, sy, sz] of hillSpots) {
      const m = new THREE.SphereGeometry(1, 20, 12);
      m.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(mx, -0.5, mz), new THREE.Quaternion(), new THREE.Vector3(sx, sy, sz)));
      b.add(m, M.hill);
      const cap = new THREE.SphereGeometry(1, 20, 12);
      cap.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(mx, sy * 0.55, mz), new THREE.Quaternion(), new THREE.Vector3(sx * 0.92, sy * 0.5, sz * 0.92)));
      b.add(cap, M.hillDark);
    }
    b.build(R);

    // ---- farmhouses along the road (gabled, warm walls) + the farmhouse ----
    {
      const hb = new Batch();
      house(hb, -95, -28, 0, 9, 8, 8.4, 0);
      house(hb, -40, 30, Math.PI, 7, 8, 7, 1);
      house(hb, -10, -32, 0, 9, 8, 9.8, 2);
      house(hb, 30, 28, Math.PI, 7, 8, 7, 3);
      house(hb, 55, -30, 0, 9, 8, 8.4, 4);
      house(hb, 85, 30, Math.PI, 7, 8, 7, 5);
      house(hb, -120, 25, Math.PI, 9, 8, 8.4, 6);
      house(hb, 110, 46, Math.PI, 10, 9, 9.8, 1); // the farmhouse (callback)
      house(hb, -60, -38, 0, 7, 8, 7, 7);
      hb.build(R);
    }

    // ---- fences along the road (both sides, z=+-5.5) + the farm fence ----
    {
      const parts: THREE.BufferGeometry[] = [];
      fenceParts(parts, -100, -74, -5.5); fenceParts(parts, -66, 16, -5.5); fenceParts(parts, 30, 66, -5.5);
      // +z fence is gapped where the low cameras swoop (x -6..2 for S1c, x 30..42 for S4b)
      fenceParts(parts, -100, -74, 6.5); fenceParts(parts, -66, -8, 6.5); fenceParts(parts, 4, 10, 6.5); fenceParts(parts, 42, 66, 6.5);
      fenceParts(parts, 90, 118, 28); // farm fence (north edge of the farm field)
      const fenceMat = twoTone(new THREE.MeshLambertMaterial({ color: "#8a6a4e" }), 0.15);
      const fences = new THREE.Mesh(mergeGeometries(parts)!, fenceMat);
      fences.castShadow = fences.receiveShadow = true;
      R.add(fences);
    }

    // ---- START arch (x=-70, plain red board) + FINISH arch (x=+72, chequered board) ----
    {
      const postMat = twoTone(new THREE.MeshLambertMaterial({ color: "#5a4a3a" }), 0.15);
      const startMat = twoTone(new THREE.MeshLambertMaterial({ color: "#c8323a" }), 0.15);
      const finishMat = twoTone(new THREE.MeshLambertMaterial({ map: checkerTex() }), 0.15);
      for (const [ax, mat] of [[START_X, startMat], [FINISH_X, finishMat]] as [number, THREE.Material][]) {
        for (const z of [-4, 4]) {
          const post = new THREE.Mesh(new THREE.BoxGeometry(0.3, 3.6, 0.3), postMat);
          post.position.set(ax, 1.8, z); post.castShadow = true;
          R.add(post);
        }
        const board = new THREE.Mesh(new THREE.BoxGeometry(0.25, 1.0, 8.6), mat);
        board.position.set(ax, 3.4, 0); board.castShadow = true;
        R.add(board);
      }
    }

    // ---- the night camp: 5 mats beside the road (x 18.5..26, z 7.2..8.8) ----
    {
      const matCols = ["#3b5b9a", "#7a4a9a", "#2f7a3a", "#c8323a", "#5a4a3a"];
      const mats: [number, number][] = [[20, 8.8], [24, 7.2], [26, 8.5], [18.5, 7.5], [22, 8]];
      mats.forEach(([x, z], i) => {
        const mat = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.08, 0.7),
          twoTone(new THREE.MeshLambertMaterial({ color: matCols[i % 5] }), 0.15));
        mat.position.set(x, 0.06, z); mat.rotation.y = (i % 2 ? 0.12 : -0.08); mat.receiveShadow = true;
        R.add(mat);
      });
    }

    // ---- SHEEP: MANY white round sheep in the farm field (x 96..108, z 33..42) ----
    {
      const bodies: THREE.BufferGeometry[] = [], heads: THREE.BufferGeometry[] = [], legs: THREE.BufferGeometry[] = [];
      let seed = 31;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const spots: [number, number, number][] = [
        [102, 34, 0.5], [104, 37, -0.3], [106, 35, 0.2], [100, 39, 0.9], [107, 40, -0.6],
        [98, 36, 0.4], [105, 41, 0.1], [103, 33, -0.8], [108, 38, 0.5], [99, 41, -0.4],
      ];
      for (const [x, z, yaw] of spots) {
        const s = 0.85 + rnd() * 0.3;
        const body = new THREE.SphereGeometry(0.45 * s, 12, 9);
        body.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.5 * s, z), new THREE.Quaternion(), new THREE.Vector3(1.25, 0.85, 1)));
        bodies.push(body);
        const head = new THREE.SphereGeometry(0.16 * s, 10, 8);
        head.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x + 0.55 * s * Math.cos(yaw), 0.72 * s, z + 0.55 * s * Math.sin(yaw)), new THREE.Quaternion(), new THREE.Vector3(1, 1, 1)));
        heads.push(head);
        for (const [lx, lz] of [[-0.3, -0.18], [-0.3, 0.18], [0.3, -0.18], [0.3, 0.18]] as [number, number][]) {
          const leg = new THREE.CylinderGeometry(0.045, 0.045, 0.35, 6);
          leg.applyMatrix4(new THREE.Matrix4().makeTranslation(x + lx * s, 0.18, z + lz * s));
          legs.push(leg);
        }
      }
      const woolMat = twoTone(new THREE.MeshLambertMaterial({ color: "#f4f1ea" }), 0.15);
      const darkMat = twoTone(new THREE.MeshLambertMaterial({ color: "#2a2a2e" }), 0.15);
      const bm = new THREE.Mesh(mergeGeometries(bodies)!, woolMat);
      const hm = new THREE.Mesh(mergeGeometries(heads)!, darkMat);
      const lm = new THREE.Mesh(mergeGeometries(legs)!, darkMat);
      bm.castShadow = hm.castShadow = lm.castShadow = true; bm.receiveShadow = hm.receiveShadow = lm.receiveShadow = true;
      R.add(bm, hm, lm);
    }

    // ---- THE SLIDING BOX (S6 cutaway): a wooden crate beside the road ----
    {
      const wood = twoTone(new THREE.MeshLambertMaterial({ color: "#a8724a" }), 0.15);
      const dark = twoTone(new THREE.MeshLambertMaterial({ color: "#6e4b33" }), 0.15);
      this.box = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.6, 0.6), wood);
      this.box.castShadow = true;
      // a darker lid band so the box reads as a crate, not a plain cube
      const lid = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.1, 0.64), dark);
      lid.position.y = 0.28;
      this.box.add(lid);
      R.add(this.box);
      // THE CASH STACK (S8a only): green banknotes at Cliff's hand
      const cashMat = twoTone(new THREE.MeshLambertMaterial({ color: "#2f7a3a" }), 0.15);
      this.cash = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.1, 0.25), cashMat);
      this.cash.position.set(72.5, 1.05, 0.9); this.cash.rotation.y = 0.4;
      R.add(this.cash);
      // the abandoned work boot at the start line (one boot left by the roadside)
      const bootMat = twoTone(new THREE.MeshLambertMaterial({ color: "#5a3b2a" }), 0.15);
      const boot = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.18, 0.16), bootMat);
      boot.position.set(-68, 0.11, 2.8); boot.rotation.y = 0.5;
      R.add(boot);
    }

    // ---- RAIN: 70 thin streaks in a 24x12x16 m volume, centred on the camera ----
    {
      this.rain = new THREE.Group();
      const rainMat = new THREE.MeshBasicMaterial({ color: "#aebfd4", transparent: true, opacity: 0.45 });
      const dropGeo = new THREE.BoxGeometry(0.02, 0.55, 0.02);
      let seed = 97;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let i = 0; i < 70; i++) {
        const d = new THREE.Mesh(dropGeo, rainMat);
        d.position.set((rnd() - 0.5) * 24, rnd() * 12, (rnd() - 0.5) * 16);
        d.rotation.z = 0.08;
        this.rainDrops.push(d);
        this.rain.add(d);
      }
      this.rain.visible = false;
      R.add(this.rain);
    }

    // ---- grass: REAL GREEN GRASS — thin blades standing from the ground, varied
    // height and green, dense tufts along both road edges + the farm field, never
    // cones/pyramids ----
    {
      const pos: number[] = [], col: number[] = [];
      let seed = 7;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const greens = ["#3d8a2f", "#4a9a35", "#2f7a28", "#57a83e", "#6ab84a"].map((c) => new THREE.Color(c));
      const blade = (x: number, z: number) => {
        const h = 0.3 + rnd() * 0.45, w = 0.03 + rnd() * 0.025;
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
      const tuft = (x: number, z: number) => { const n = 5 + Math.floor(rnd() * 5); for (let k = 0; k < n; k++) blade(x + (rnd() - 0.5) * 0.5, z + (rnd() - 0.5) * 0.5); };
      for (let i = 0; i < 240; i++) { // road edges, both sides
        const x = -110 + rnd() * 190, z = (rnd() < 0.5 ? -1 : 1) * (4.2 + rnd() * 5);
        tuft(x, z);
      }
      for (let i = 0; i < 90; i++) { // the farm field
        const x = 92 + rnd() * 22, z = 30 + rnd() * 16;
        tuft(x, z);
      }
      const gg = new THREE.BufferGeometry();
      gg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      gg.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
      gg.computeVertexNormals();
      const grassMat = twoTone(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), 0.15);
      const grass = new THREE.Mesh(gg, grassMat);
      grass.receiveShadow = true;
      R.add(grass);
      // green bushes: flattened green spheres, scattered in the fields
      const bushParts: THREE.BufferGeometry[] = [];
      let seed2 = 55;
      const rnd2 = () => { seed2 = (seed2 * 16807) % 2147483647; return seed2 / 2147483647; };
      for (let i = 0; i < 14; i++) {
        const x = -110 + rnd2() * 200, z = (rnd2() < 0.5 ? -1 : 1) * (8 + rnd2() * 14);
        const s = new THREE.SphereGeometry(0.4 + rnd2() * 0.35, 10, 8);
        s.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.06, z), new THREE.Quaternion(), new THREE.Vector3(1, 0.5, 1)));
        bushParts.push(s);
      }
      const bushMat = twoTone(new THREE.MeshLambertMaterial({ color: "#3d7a30" }), 0.15);
      const bushes = new THREE.Mesh(mergeGeometries(bushParts)!, bushMat);
      bushes.castShadow = bushes.receiveShadow = true;
      R.add(bushes);
    }

    // ---- trees: MANY, round green canopies — roadside trees ONLY on the -z side
    // (|z| >= 10, so no trunk ever comes near a camera), far trees at |z| >= 18,
    // farm trees around the farmhouse (kept clear of the S8b camera path) ----
    {
      const trunks: THREE.BufferGeometry[] = [], leaves: THREE.BufferGeometry[] = [];
      const spots: [number, number, number][] = [
        // roadside gum trees, north side only (z -10..-14)
        [-120, -11, 6.5], [-104, -12, 7], [-88, -10.5, 6], [-72, -13, 7.5], [-56, -11, 6.5],
        [-40, -12, 7], [-24, -10.5, 6], [-8, -13, 7], [8, -11, 6.5], [24, -12, 7],
        [40, -10.5, 6], [56, -13, 7.5], [72, -11, 6.5], [86, -12, 7],
        // far trees, south side (z 18..26)
        [-110, 20, 7], [-80, 24, 8], [-50, 19, 6.5], [-20, 22, 7.5], [10, 20, 7],
        [40, 24, 8], [66, 19, 6.5], [80, 22, 7],
        // farm trees (kept >= 5 m from the S8b camera path x 92..95, z 41)
        [92, 29, 7], [114, 30, 6.5], [93, 50, 7.5], [112, 47, 7], [104, 49, 6.5],
      ];
      spots.forEach(([x, z, h], i) => addTree(trunks, leaves, x, z, h, i * 2.3 + 4));
      for (let i = 0; i < 10; i++) { // far tree line
        const a = (i / 10) * Math.PI * 2;
        addTree(trunks, leaves, Math.cos(a) * 130, -10 + Math.sin(a) * 100, 5.5 + (i % 3), i * 3.3 + 5);
      }
      const trunkMat = twoTone(new THREE.MeshLambertMaterial({ color: "#6e4b33" }), 0.15);
      const leafMat = twoTone(new THREE.MeshLambertMaterial({ color: "#3d8a2f" }), 0.15);
      const tm = new THREE.Mesh(mergeGeometries(trunks)!, trunkMat);
      const lm = new THREE.Mesh(mergeGeometries(leaves)!, leafMat);
      tm.castShadow = lm.castShadow = true; tm.receiveShadow = lm.receiveShadow = true;
      R.add(tm, lm);
    }

    // ---- rocks: grey flattened boulders in the fields, raised 0.06 ----
    {
      const parts: THREE.BufferGeometry[] = [];
      const spots: [number, number, number][] = [
        [-90, -16, 0.5], [-30, 16, 0.4], [10, -17, 0.6], [50, 16, 0.45], [80, -16, 0.5], [100, 28, 0.4],
        [-60, 14, 0.5], [20, -15, 0.4], [115, 44, 0.5], [-110, -18, 0.45],
      ];
      for (const [x, z, r] of spots) {
        const s = new THREE.SphereGeometry(r, 10, 8);
        s.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.06, z), new THREE.Quaternion(), new THREE.Vector3(1, 0.55, 1)));
        parts.push(s);
      }
      const rockMat = twoTone(new THREE.MeshLambertMaterial({ color: "#8a8a84" }), 0.15);
      const rocks = new THREE.Mesh(mergeGeometries(parts)!, rockMat);
      rocks.castShadow = rocks.receiveShadow = true;
      R.add(rocks);
    }

    // ---- small birds circling in the day sky (hidden at night) ----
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
    const effLight = lightAt(id, f);
    const L = LIGHTS[effLight];
    // ---- camera ----
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.2; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);
    // ---- light rig ----
    const K = LOOK[effLight], sunDir = this.shotSun(id, s, L);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    const Rr = THREE.MathUtils.clamp(dist * 1.15 + 7, 12, 95);
    this.sun.position.copy(focus).addScaledVector(sunDir, 220); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 480; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    this.fill.intensity = 0;
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...LOOK[effLight].bounce); TONE.uSat.value = LOOK[effLight].sat;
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
    const showSun = effLight === "golden";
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
    // ---- storm clouds over the farm (golden callback only) ----
    for (let i = 0; i < this.stormClouds.length; i++) {
      const m2 = this.stormClouds[i];
      m2.lookAt(cam.position.x, m2.position.y, cam.position.z);
      m2.visible = id === 8;
    }
    // ---- THE SLIDING BOX (S6 cutaway only): slides +4 m from "shuffle" (1780f) ----
    this.box.visible = id === 6;
    if (this.box.visible) this.box.position.set(boxX(f), 0.32, 0.8);
    // ---- THE CASH STACK (S8a only): at Cliff's hand during the money handover ----
    this.cash.visible = id === 8 && f < SHEEP;
    // ---- RAIN in the night shots (S1, S3b, S4a): streaks fall around the camera ----
    const raining = effLight === "night";
    this.rain.visible = raining;
    if (raining) {
      this.rain.position.set(cam.position.x, 0, cam.position.z);
      this.rainDrops.forEach((d, i) => {
        const y = 12 - ((f * 0.35 + i * 0.173) % 12);
        d.position.y = y;
      });
    }
    // ---- small birds circle in the day sky only ----
    const daySky = effLight !== "night";
    this.birds.forEach((bd, i) => {
      bd.g.visible = daySky;
      if (!daySky) return;
      const a = bd.a0 + f * 0.0016;
      bd.g.position.set(cliffX(f) + Math.cos(a) * bd.r, bd.y, 10 + Math.sin(a) * bd.r);
      bd.g.rotation.set(0, Math.atan2(-Math.sin(a), Math.cos(a)), 0);
      const flap = Math.sin(f * 0.25 + i * 1.3) * 0.5;
      bd.wl.rotation.z = flap; bd.wr.rotation.z = -flap;
    });
    // ---- cast + effects ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const st = stage(id, t, f, { pos: cam.position, right });
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    const tint = effLight === "golden" ? "#ffcf9e" : "#ffffff";
    let ai = 0;
    const used: Actor[] = [];
    for (const p2 of st.places) {
      const sc2 = p2.scale ?? 1;
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p2.x, p2.y + 1.1 * sc2, p2.z), 3.5))) continue;
      const a = this.actor(ai++);
      const [w2, h2, k] = p2.size ?? [300, 500, 0.5];
      a.r = this.pool.req(p2.key, w2, h2, k, p2.draw);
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
    void tau; void smooth; void clamp01; void D0; void NIGHTFALL; void SLEPT; void FARM; void cliffZ;
    return focus;
  }
}
