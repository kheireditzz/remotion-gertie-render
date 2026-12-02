// Terry Fox — EASY-RENDER version (TerryFoxEasy, 720x1280, 30 fps, 2618 frames).
// Canada, 1977-1981: the Atlantic shore at St. John's (Terry dips his prosthetic
// leg in the surf), the hospital (bed + kids + doctor), the Trans-Canada highway
// (Terry runs a marathon a day, Doug's van behind him, rain then snow, towns
// cheering), Thunder Bay (he stops, hand to chest, grey sky), the explanation set
// (the big prosthetic leg + the long staircase), the "$24 MILLION" check and the
// September park run with maple-leaf flags, and the golden Pacific ridge callback.
// MANY round-canopy trees, real grass blades, rocks, bushes, clouds. No DOF, no bloom,
// MSAA 0, shadow map 1024.
// Anti-flicker: grass / rocks / paths sit 0.05-0.1 m above the ground plane, never
// coplanar; the rain / snow / boards animate over 12-30 f (no pop-in anywhere).
// Grey sky in the snap (S4) and the "Unluckily" hospital beat (S5b); the callback
// (S8) clears to golden hour.
// Camera safety (Video 17 lesson): every tree trunk stands >= 5 m from every camera
// path — enforced at build time by camClear() (every camera, every 3 f) and verified
// by ~/workspace/cartoon-shorts-10/terry-fox/check-clearance.py.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Batch, V, lam, house } from "./build";
import { ctex, water, grassHD } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, SHOTS, camAt, V3, smooth, clamp01, ShotDef,
  rainU, snowU, roadRunAt, vanAt, boardU,
  SHORE, HOSPITAL, BED, STOP, CHECK1_BOARD, CHECK2_BOARD, BIGLEG, STAIRS, PARK_Z, RIDGE,
  UNLUCKILY } from "./story";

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

type Mats = Record<string, THREE.Material>;

/** one cartoon tree: tapered trunk + 4 ROUND sphere canopy lobes, merged into the given batches.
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
 *  a sky-looking camera. Mirrors check-clearance.py. */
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

/** the Canadian flag: red-white-red bands with a red maple leaf in the centre.
 *  The leaf is a simple symmetric 11-point polygon — it reads as a maple leaf
 *  at flag scale (1.2 m wide, seen from ~8 m). */
const canadaFlagTex = () => ctex("flagCanada", 256, 128, (g) => {
  g.fillStyle = "#f4f0e6"; g.fillRect(0, 0, 256, 128);
  g.fillStyle = "#d42a2a"; g.fillRect(0, 0, 64, 128); g.fillRect(192, 0, 64, 128);
  // maple leaf (centred at 128, 64, ~76 px wide)
  g.fillStyle = "#d42a2a";
  g.beginPath();
  const pts: [number, number][] = [[128, 14], [138, 34], [154, 26], [151, 44], [170, 40], [158, 58], [174, 64],
    [154, 68], [161, 84], [141, 79], [139, 96], [128, 85], [117, 96], [115, 79], [95, 84], [102, 68], [82, 64],
    [98, 58], [86, 40], [105, 44], [102, 26], [118, 34]];
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath(); g.fill();
  g.fillStyle = "rgba(120,100,90,0.10)"; g.fillRect(0, 118, 256, 10); // soft hem shade
});
/** a big fundraising check board: white, red border, the amount in bold red */
const checkTex = (key: string, amount: string) => ctex(key, 512, 288, (g) => {
  g.fillStyle = "#fdf8ec"; g.fillRect(0, 0, 512, 288);
  g.strokeStyle = "#d42a2a"; g.lineWidth = 14; g.strokeRect(14, 14, 484, 260);
  g.strokeStyle = "rgba(60,30,20,0.4)"; g.lineWidth = 3; g.strokeRect(28, 28, 456, 232);
  g.fillStyle = "#d42a2a"; g.font = "900 92px Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText(amount, 256, 118);
  g.fillStyle = "#2f3a4a"; g.font = "900 34px Arial, sans-serif";
  g.fillText("TERRY FOX — MARATHON OF HOPE", 256, 208);
});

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
  private van: THREE.Group;
  private board1: THREE.Group; private board2: THREE.Group;
  private rain: THREE.Mesh; private rainMat: THREE.MeshBasicMaterial;
  private snow: THREE.Mesh; private snowMat: THREE.MeshBasicMaterial;
  private dummy = new THREE.Object3D();
  private frustum = new THREE.Frustum();
  private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph = new THREE.Sphere();
  private stormCol = new THREE.Color("#7a8296");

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
    // Their colour is set per shot in update(): dark slate storm clouds (the snap
    // and the "Unluckily" hospital beat), warm golden clouds in the callback (shot 8).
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

    // ---- static world: grass ground, Atlantic + Pacific, beach, highway, hospital yard, park road, ridge path ----
    const b = new Batch();
    M.ground = lam("tfGround", () => ({ map: grassHD() }));
    M.asphalt = lam("tfAsphalt", () => ({ color: "#5a5a62" }));
    M.sand = lam("tfSand", () => ({ color: "#c8a878" }));
    M.ocean = lam("tfOcean", () => ({ map: water() }));
    M.foam = lam("tfFoam", () => ({ color: "#f4f8ff" }));
    M.pave = lam("tfPave", () => ({ color: "#b8b0a0" }));
    M.line = lam("tfLine", () => ({ color: "#f4f1ea" }));
    b.add(quadUp(-130, 130, -130, 110, 40, 60), M.ground); // grass ground y=0
    b.add(quadUp(-130, -30, -130, -20, 20, 20, 0.07), M.ocean); // the Atlantic, raised 0.07
    b.add(quadUp(95, 130, -60, 30, 6, 16, 0.07), M.ocean); // the Pacific (callback distance), raised 0.07
    b.add(quadUp(-70, -28, -20, -12, 8, 2, 0.05), M.sand); // St. John's sand beach, raised 0.05
    b.add(quadUp(-70, -30, -20.5, -19, 8, 1, 0.08), M.foam); // surf foam at the water's edge, raised 0.08
    b.add(quadUp(-48, 80, 0, 4, 22, 1, 0.05), M.asphalt); // the Trans-Canada highway, raised 0.05
    b.add(quadUp(-48, 80, 0.15, 0.45, 22, 1, 0.06), M.line); // highway edge line, raised 0.06
    b.add(quadUp(-48, 80, 3.55, 3.85, 22, 1, 0.06), M.line); // highway edge line, raised 0.06
    b.add(quadUp(-36, -20, -28, -20, 3, 2, 0.05), M.pave); // hospital front yard, raised 0.05
    b.add(quadUp(55, 88, 12, 16, 6, 1, 0.05), M.asphalt); // the September park road, raised 0.05
    b.build(R);
    // the Pacific ridge: a rounded hill mound Terry runs along in the callback.
    // Flattened (scale y 0.12 -> max height 1.08 m): ridgeRunAt in story.ts puts
    // Terry ON the crest (y = the mound surface) — a taller mound buried him.
    {
      const hill = new THREE.Mesh(new THREE.SphereGeometry(9, 20, 12),
        twoTone(new THREE.MeshLambertMaterial({ color: "#5a8a3a" }), 0.15));
      hill.scale.set(1.4, 0.12, 1); hill.position.set(78, -0.1, -6); hill.receiveShadow = true;
      R.add(hill);
    }

    // ---- the hospital building (cream, red cross on the front) + the bed ----
    {
      const hb = new Batch();
      house(hb, HOSPITAL[0], HOSPITAL[2], 0, 9, 7, 6, 0); // cream hospital building
      hb.build(R);
      // red cross sign on the front wall (front face at z = -34 + 3.5 = -30.5)
      const crossMat = twoTone(new THREE.MeshLambertMaterial({ color: "#d42a2a" }), 0.15);
      const cb = new Batch();
      cb.add(boxAt(0.9, 0.3, 0.12, -28, 4.6, -30.4), crossMat);
      cb.add(boxAt(0.3, 0.9, 0.12, -28, 4.6, -30.4), crossMat);
      cb.build(R);
      // the bed: frame + white mattress + pillow + blue blanket, front edge at z=-24.9
      const frameMat = twoTone(new THREE.MeshLambertMaterial({ color: "#6e4b33" }), 0.15);
      const sheetMat = twoTone(new THREE.MeshLambertMaterial({ color: "#f4f1ea" }), 0.15);
      const blankMat = twoTone(new THREE.MeshLambertMaterial({ color: "#3f6fb5" }), 0.15);
      const bb = new Batch();
      bb.add(boxAt(1.1, 0.3, 2.2, BED[0], 0.2, BED[2]), frameMat); // frame
      bb.add(boxAt(1.0, 0.18, 2.1, BED[0], 0.44, BED[2]), sheetMat); // mattress
      bb.add(boxAt(0.8, 0.12, 0.5, BED[0], 0.58, BED[2] - 0.7), sheetMat); // pillow
      bb.add(boxAt(1.02, 0.1, 1.1, BED[0], 0.56, BED[2] + 0.5), blankMat); // blanket
      for (const [lx, lz] of [[-0.5, -1], [0.5, -1], [-0.5, 1], [0.5, 1]] as const)
        bb.add(boxAt(0.08, 0.35, 0.08, BED[0] + lx, 0.18, BED[2] + lz), frameMat); // legs
      bb.build(R);
    }

    // ---- town houses: Town 1 (x -8..14) and Town 2 (x 24..42), fronts on the highway ----
    {
      const hb = new Batch();
      house(hb, -8, -12, 0, 7, 6, 5, 1);
      house(hb, 2, -13, 0, 9, 6, 6, 2);
      house(hb, 12, -12, 0, 7, 6, 5, 4);
      house(hb, -6, 12, Math.PI, 8, 6, 5.5, 3);
      house(hb, 6, 13, Math.PI, 7, 6, 5, 5);
      house(hb, 14, 12, Math.PI, 9, 6, 6, 6);
      house(hb, 24, -12, 0, 8, 6, 5.5, 0);
      house(hb, 32, -13, 0, 7, 6, 5, 7);
      house(hb, 40, -12, 0, 9, 6, 6, 1);
      house(hb, 26, 12, Math.PI, 7, 6, 5, 2);
      house(hb, 36, 13, Math.PI, 8, 6, 5.5, 4);
      house(hb, 60, 20, Math.PI, 8, 6, 5, 3); // park-side house
      house(hb, 78, 20, Math.PI, 7, 6, 5, 5); // park-side house
      hb.build(R);
    }

    // ---- Doug's van: white body + red stripe, cab + windshield, 4 round wheels on the ground ----
    // Real-life check: a van has FOUR round wheels touching the ground, a cab with a
    // windshield, a tall box body — never a floating box. It follows 7 m behind Terry (S3).
    {
      const g = new THREE.Group();
      const bodyMat = twoTone(new THREE.MeshLambertMaterial({ color: "#f4f1ea" }), 0.15);
      const stripeMat = twoTone(new THREE.MeshLambertMaterial({ color: "#d42a2a" }), 0.15);
      const winMat = twoTone(new THREE.MeshLambertMaterial({ color: "#b8d0ec" }), 0.15);
      const tireMat = twoTone(new THREE.MeshLambertMaterial({ color: "#2a2a2a" }), 0.15);
      const hubMat = twoTone(new THREE.MeshLambertMaterial({ color: "#c8c8c8" }), 0.15);
      // tall box body (the cargo hold)
      const box = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.7, 1.8), bodyMat);
      box.position.set(-0.6, 1.35, 0); box.castShadow = true;
      g.add(box);
      // red stripe along the body
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.62, 0.28, 1.82), stripeMat);
      stripe.position.set(-0.6, 1.15, 0);
      g.add(stripe);
      // cab (front, +x) with windshield + side windows
      const cab = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.3, 1.8), bodyMat);
      cab.position.set(1.3, 1.15, 0); cab.castShadow = true;
      g.add(cab);
      const shield = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.7, 1.6), winMat);
      shield.position.set(1.92, 1.35, 0); g.add(shield);
      for (const sz of [0.91, -0.91] as const) {
        const side = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.55, 0.06), winMat);
        side.position.set(1.3, 1.4, sz);
        g.add(side);
      }
      // headlights + bumper on the front (+x)
      const lampMat = twoTone(new THREE.MeshLambertMaterial({ color: "#ffe9a8" }), 0.15);
      for (const hz of [0.55, -0.55] as const) {
        const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.06, 10), lampMat);
        lamp.rotation.z = Math.PI / 2; lamp.position.set(1.96, 0.75, hz); g.add(lamp);
      }
      const bumper = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.2, 1.8), tireMat);
      bumper.position.set(1.98, 0.4, 0); g.add(bumper);
      // 4 wheels, round, touching the ground (r 0.4, centre y 0.4)
      for (const [wx, wz] of [[1.4, 0.85], [1.4, -0.85], [-1.2, 0.85], [-1.2, -0.85]] as const) {
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.28, 14), tireMat);
        wheel.rotation.x = Math.PI / 2; wheel.position.set(wx, 0.4, wz); wheel.castShadow = true;
        g.add(wheel);
        const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.3, 10), hubMat);
        hub.rotation.x = Math.PI / 2; hub.position.set(wx, 0.4, wz);
        g.add(hub);
      }
      this.van = g;
      this.van.visible = false;
      this.van.frustumCulled = false;
      R.add(this.van);
    }

    // ---- the fundraising check boards: "$1 MILLION+" (S5a) and "$24 MILLION" (S7a) ----
    // White boards on two posts, facing the camera (+z); they scale in over 12 f
    // from boardU — never a pop.
    const mkBoard = (key: string, amount: string, at: V3): THREE.Group => {
      const g = new THREE.Group();
      const postMat = twoTone(new THREE.MeshLambertMaterial({ color: "#6e4b33" }), 0.15);
      for (const px of [-1.3, 1.3] as const) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.0, 0.12), postMat);
        post.position.set(px, 1.0, 0); post.castShadow = true;
        g.add(post);
      }
      const board = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.9),
        new THREE.MeshLambertMaterial({ map: checkTex(key, amount) }));
      board.position.set(0, 1.5, 0.08); board.castShadow = true;
      g.add(board);
      const back = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.9, 0.06),
        twoTone(new THREE.MeshLambertMaterial({ color: "#8a6a4a" }), 0.15));
      back.position.set(0, 1.5, 0.02);
      g.add(back);
      g.position.set(at[0], 0, at[2]);
      g.scale.setScalar(0.001);
      g.visible = false;
      R.add(g);
      return g;
    };
    this.board1 = mkBoard("check1M", "$1 MILLION+", CHECK1_BOARD);
    this.board2 = mkBoard("check24M", "$24 MILLION", CHECK2_BOARD);

    // ---- the explanation set: the BIG prosthetic leg (no ankle, no spring) on a
    // round platform + three red gravity arrows pointing down above it ----
    {
      const g = new THREE.Group();
      const greyMat = twoTone(new THREE.MeshLambertMaterial({ color: "#8a8a96" }), 0.15);
      const darkMat = twoTone(new THREE.MeshLambertMaterial({ color: "#5a5a62" }), 0.15);
      const platMat = twoTone(new THREE.MeshLambertMaterial({ color: "#b8b0a0" }), 0.15);
      // round platform
      const plat = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.2, 0.25, 20), platMat);
      plat.position.y = 0.12; plat.receiveShadow = true;
      g.add(plat);
      // the leg itself: a straight grey cylinder (2.2 m tall — no ankle joint, no spring)
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 2.2, 16), greyMat);
      leg.position.y = 0.25 + 1.1; leg.castShadow = true;
      g.add(leg);
      // a knee disc at the top (where it would join the body) and a FLAT foot at the bottom
      const knee = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.18, 16), darkMat);
      knee.position.y = 0.25 + 2.2 + 0.05;
      g.add(knee);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.22, 1.0), greyMat);
      foot.position.set(0, 0.25 + 0.11, 0.2); foot.castShadow = true;
      g.add(foot);
      // three red gravity arrows pointing DOWN just above the leg (ay 3.2-3.4:
      // the S6a frame tops out at y ~3.6, so higher arrows would be cut off)
      const arrowMat = twoTone(new THREE.MeshLambertMaterial({ color: "#d42a2a" }), 0.15);
      for (const [ax, ay] of [[-0.8, 3.2], [0, 3.4], [0.8, 3.2]] as const) {
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.6, 8), arrowMat);
        shaft.position.set(ax, ay, 0);
        g.add(shaft);
        const head = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.4, 8), arrowMat);
        head.rotation.x = Math.PI; head.position.set(ax, ay - 0.5, 0);
        g.add(head);
      }
      g.position.set(BIGLEG[0], 0, BIGLEG[2]);
      R.add(g);
    }

    // ---- the long staircase (12 steps, 0.5 m deep, 0.18 m rise) + handrail ----
    {
      const g = new THREE.Group();
      const stepMat = twoTone(new THREE.MeshLambertMaterial({ color: "#b8b0a0" }), 0.15);
      const railMat = twoTone(new THREE.MeshLambertMaterial({ color: "#6e4b33" }), 0.15);
      for (let i = 0; i < 12; i++) {
        const step = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.18 * (i + 1), 2.0), stepMat);
        step.position.set(0.25 + i * 0.5, 0.09 * (i + 1), 0); step.castShadow = true; step.receiveShadow = true;
        g.add(step);
      }
      // handrail: a slanted beam on posts along the far side (z = -1.1)
      const rail = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.08, 0.08), railMat);
      rail.position.set(3.0, 2.9, -1.1); rail.rotation.z = Math.atan2(2.16, 6.0);
      g.add(rail);
      for (let i = 0; i < 4; i++) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.0, 0.08), railMat);
        post.position.set(0.5 + i * 1.8, 1.2 + i * 0.55, -1.1);
        g.add(post);
      }
      g.position.set(STAIRS[0], 0, STAIRS[2]);
      R.add(g);
    }

    // ---- maple-leaf flags along the park road (S7b) ----
    {
      const flagMat = new THREE.MeshLambertMaterial({ map: canadaFlagTex(), side: THREE.DoubleSide });
      const poleMat = twoTone(new THREE.MeshLambertMaterial({ color: "#6e4b33" }), 0.15);
      const parts: THREE.BufferGeometry[] = [];
      const flagParts: THREE.BufferGeometry[] = [];
      for (let i = 0; i < 5; i++) {
        const x = 58 + i * 7;
        for (const z of [10, 18] as const) {
          const pole = new THREE.CylinderGeometry(0.05, 0.06, 3.2, 8);
          pole.applyMatrix4(new THREE.Matrix4().makeTranslation(x, 1.6, z));
          parts.push(pole);
          const flag = new THREE.PlaneGeometry(1.2, 0.6);
          flag.applyMatrix4(new THREE.Matrix4().makeTranslation(x + 0.62, 2.8, z));
          flagParts.push(flag);
        }
      }
      const poles = new THREE.Mesh(mergeGeometries(parts)!, poleMat);
      poles.castShadow = true;
      R.add(poles);
      const flags = new THREE.Mesh(mergeGeometries(flagParts)!, flagMat);
      R.add(flags);
    }

    // ---- rain streaks around Terry (S3c): thin slanted pale streaks, one merged mesh ----
    {
      const parts: THREE.BufferGeometry[] = [];
      let seed = 23;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let i = 0; i < 60; i++) {
        const x = (rnd() - 0.5) * 18, y = 0.5 + rnd() * 5, z = (rnd() - 0.5) * 8;
        const streak = new THREE.BoxGeometry(0.03, 1.1, 0.03);
        streak.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z),
          new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, 0.22)), new THREE.Vector3(1, 1, 1)));
        parts.push(streak);
      }
      this.rainMat = new THREE.MeshBasicMaterial({ color: "#cfe0f4", transparent: true, opacity: 0, depthWrite: false });
      this.rain = new THREE.Mesh(mergeGeometries(parts)!, this.rainMat);
      this.rain.frustumCulled = false; this.rain.layers.set(NOINK); this.rain.visible = false;
      R.add(this.rain);
    }
    // ---- snow flakes around Terry (S3c): small white spheres, one merged mesh ----
    {
      const parts: THREE.BufferGeometry[] = [];
      let seed = 31;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let i = 0; i < 44; i++) {
        const flake = new THREE.SphereGeometry(0.06 + rnd() * 0.05, 6, 5);
        flake.applyMatrix4(new THREE.Matrix4().makeTranslation((rnd() - 0.5) * 16, 0.5 + rnd() * 4.5, (rnd() - 0.5) * 7));
        parts.push(flake);
      }
      this.snowMat = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0, depthWrite: false });
      this.snow = new THREE.Mesh(mergeGeometries(parts)!, this.snowMat);
      this.snow.frustumCulled = false; this.snow.layers.set(NOINK); this.snow.visible = false;
      R.add(this.snow);
    }

    // ---- trees: MANY, round sphere canopies ----
    // Keep-out circles around every set piece + the road / park road / beach,
    // then camClear (6 m from every camera, 3 m from every look-ray).
    {
      const trunks: THREE.BufferGeometry[] = [], leaves: THREE.BufferGeometry[] = [];
      let seed = 17;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const keepOut = (x: number, z: number) =>
        Math.hypot(x - SHORE[0], z - SHORE[2]) < 9 ||
        Math.hypot(x - HOSPITAL[0], z - HOSPITAL[2]) < 10 ||
        Math.hypot(x - STOP[0], z - STOP[2]) < 6 ||
        Math.hypot(x - BIGLEG[0], z - BIGLEG[2]) < 6 ||
        Math.hypot(x - STAIRS[0] - 3, z - STAIRS[2]) < 8 ||
        Math.hypot(x - RIDGE[0], z - RIDGE[2]) < 10 ||
        Math.hypot(x - CHECK1_BOARD[0], z - CHECK1_BOARD[2]) < 6 ||
        Math.hypot(x - CHECK2_BOARD[0], z - CHECK2_BOARD[2]) < 6 ||
        (x < -30 && z < -20) || // the Atlantic
        x > 94 || // the Pacific
        (z > -1 && z < 5 && x > -48 && x < 80) || // the highway
        (z > 11 && z < 17 && x > 55 && x < 88) || // the park road
        (z > -21 && z < -11 && x > -70 && x < -28); // the beach
      const tryTree = (x: number, z: number, h: number, i: number) => {
        if (keepOut(x, z)) return false;
        if (!camClear(x, z, h)) return false;
        addTree(trunks, leaves, x, z, h, i * 1.7 + 1);
        return true;
      };
      let placed = 0;
      for (let i = 0; i < 40 && placed < 14; i++) { // shore ring
        const a = (i / 40) * Math.PI * 2 + rnd() * 0.3;
        const r = 14 + rnd() * 9;
        if (tryTree(SHORE[0] + Math.cos(a) * r, SHORE[2] + Math.sin(a) * r, 9 + rnd() * 5, i)) placed++;
      }
      placed = 0;
      for (let i = 0; i < 60 && placed < 26; i++) { // highway ring
        const a = (i / 60) * Math.PI * 2 + rnd() * 0.2;
        const r = 45 + rnd() * 25;
        if (tryTree(Math.cos(a) * r, Math.sin(a) * r, 10 + rnd() * 5, i + 100)) placed++;
      }
      placed = 0;
      for (let i = 0; i < 30 && placed < 12; i++) { // far tree line
        const a = (i / 30) * Math.PI * 2;
        if (tryTree(Math.cos(a) * (85 + rnd() * 15), -20 + Math.sin(a) * 90, 11 + rnd() * 4, i + 200)) placed++;
      }
      const hospitalSpots: [number, number, number][] = [[-40, -40, 9], [-16, -40, 10], [-40, -20, 9], [-16, -18, 8]];
      hospitalSpots.forEach(([x, z, h], i) => tryTree(x, z, h, i * 2.3 + 4));
      const parkSpots: [number, number, number][] = [[52, 22, 9], [60, 8, 10], [72, 22, 9], [84, 8, 8], [90, 20, 9]];
      parkSpots.forEach(([x, z, h], i) => tryTree(x, z, h, i * 3.1 + 7));
      // ridge trees stay BEHIND the callback cameras (the sunset corridor x>78,
      // z<-8 must stay clear — a tree there loomed over the golden wide in v1)
      const ridgeSpots: [number, number, number][] = [[58, -20, 9], [60, 8, 10], [64, -16, 9]];
      ridgeSpots.forEach(([x, z, h], i) => tryTree(x, z, h, i * 2.7 + 9));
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
        (x < -30 && z < -20) || // the Atlantic
        x > 94 || // the Pacific
        (z > -1 && z < 5 && x > -48 && x < 80) || // the highway
        (z > 11 && z < 17 && x > 55 && x < 88) || // the park road
        (z > -21 && z < -11 && x > -70 && x < -28) || // the beach
        (x > -36 && x < -20 && z > -28 && z < -20) || // hospital yard
        (Math.hypot(x - BIGLEG[0], z - BIGLEG[2]) < 4) || // the leg platform
        (x > 57 && x < 65 && z > -18 && z < -14) || // the staircase
        (Math.hypot(x - RIDGE[0], z - RIDGE[2]) < 10); // the ridge mound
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

    // ---- rocks: grey flattened boulders near the shore + in the forest, raised 0.06 ----
    {
      const parts: THREE.BufferGeometry[] = [];
      let seed = 41;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let i = 0; i < 12; i++) { // shore rocks
        const a = (i / 12) * Math.PI * 2 + rnd() * 0.4;
        const r = 8 + rnd() * 3;
        const x = SHORE[0] + Math.cos(a) * r, z = SHORE[2] + Math.sin(a) * r * 0.6;
        if (z < -18.5) continue; // keep them on the sand, out of the water
        const s = new THREE.SphereGeometry(0.35 + rnd() * 0.4, 10, 8);
        s.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.06, z), new THREE.Quaternion(), new THREE.Vector3(1, 0.55, 1)));
        parts.push(s);
      }
      for (let i = 0; i < 14; i++) { // forest rocks
        const x = -60 + rnd() * 140, z = -70 + rnd() * 60;
        const s = new THREE.SphereGeometry(0.3 + rnd() * 0.35, 10, 8);
        s.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.06, z), new THREE.Quaternion(), new THREE.Vector3(1, 0.55, 1)));
        parts.push(s);
      }
      const rockMat = twoTone(new THREE.MeshLambertMaterial({ color: "#9a9a96" }), 0.15);
      const rocks = new THREE.Mesh(mergeGeometries(parts)!, rockMat);
      rocks.castShadow = rocks.receiveShadow = true;
      R.add(rocks);
    }

    // ---- round bushes (flattened spheres) + flowers near the hospital and towns ----
    {
      const bushParts: THREE.BufferGeometry[] = [];
      let seed = 61;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let i = 0; i < 16; i++) {
        const x = -50 + rnd() * 100, z = -60 + rnd() * 70;
        if (Math.hypot(x - SHORE[0], z - SHORE[2]) < 10) continue;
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
    // Grey sky in the snap (S4, Terry stops) and the "Unluckily" hospital beat
    // (S5b); bright day elsewhere; golden hour in the callback (S8).
    const stormy = id === 4 || (id === 5 && f >= UNLUCKILY);
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    if (stormy) for (let i = 0; i < 5; i++) (su["c" + i].value as THREE.Color).lerp(this.stormCol, 0.4);
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color);
    if (stormy) this.fog.color.lerp(this.stormCol, 0.4);
    this.fog.near = L.fogNear; this.fog.far = L.fogFar;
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
      (m2.material as THREE.MeshBasicMaterial).color.set(stormy ? "#5a6078" : "#ffd2a8");
    }
    // ---- Doug's van: follows 7 m behind Terry on the highway (S3 only) ----
    {
      const inS3 = f >= 626 && f < 1307;
      this.van.visible = inS3;
      if (inS3) {
        const vp = vanAt(f);
        this.van.position.set(vp.x, 0, vp.z);
        this.van.rotation.y = -0.05;
      }
    }
    // ---- the check boards scale in over 12 f, never pop ----
    {
      const u1 = boardU(f, 1619, 1701), u2 = boardU(f, 2087, 2210);
      this.board1.visible = u1 > 0.001;
      if (this.board1.visible) this.board1.scale.setScalar(Math.max(0.001, u1));
      this.board2.visible = u2 > 0.001;
      if (this.board2.visible) this.board2.scale.setScalar(Math.max(0.001, u2));
    }
    // ---- rain then snow around Terry (S3c): they follow him along the highway ----
    {
      const ru = rainU(f), snu = snowU(f);
      const p = roadRunAt(f);
      this.rain.visible = ru > 0.01;
      if (this.rain.visible) {
        this.rain.position.set(p.x, 0, p.z);
        this.rainMat.opacity = ru * 0.75;
      }
      this.snow.visible = snu > 0.01;
      if (this.snow.visible) {
        this.snow.position.set(p.x, Math.sin(f * 0.05) * 0.15, p.z);
        this.snowMat.opacity = snu * 0.9;
      }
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
