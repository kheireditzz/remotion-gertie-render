// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for Video 87.
// ALEX (teal jacket, the volunteer) + DR. NOVA (white coat, the scientist) +
// REP EVERMORE (dark suit + top hat + moustache + red sash, the salesman) +
// lab scientists + queue of 8 signing up.
// Cards live on the NOINK layer so the world ink pass never outlines their quads.
// Every crowd is 4-12 people, never one lonely figure (Kondo 1 Des 2026).
// KUALITAS REFERENSI — VIDEO ES PUTER: characters are BIG in frame
// (medium/close-up dominant, 60-70% of frame height) — the cameras in story.ts
// sit close for that; the cast here keeps everyone whole and readable at
// those distances. Wajah besar, ekspresi JELAS (kaget/senyum/takut).
// SKILL stickman-aksi-benda: benda tidak pernah melayang tanpa tangan —
// titik kontak kelihatan; kursi upload + kursi penonton selalu kelihatan.
// The brain jar + oxygen machine + slicer + EVERMORE board are Fx cards
// (camera-facing billboards, like the coin in Video 83) so they read from
// every angle including the S3 orbit; the bench/chair/table/screen frame are
// 3D in build.ts. The body under the sheet (S9-S10) is a 3D sheet shape in
// build.ts, NOT a lying character card (rig cannot lie a character down).
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, townsfolk, fxShadow, fxContact,
  Outfit, Expr, FrontOpts, SideOpts, mix,
} from "./toon";
import {
  FPS, D0, SHOTS, smooth, clamp01, V3,
  HOOK_END, TODAY, CTA,
  DESK, CHAIR, SHOWER, TUB, NIGHT_DESK, STAGE, BRAIN, LIBRARY, SWITCH_POS, PATH_Z, PARK_WALKERS,
  alexAt, alexWalk, alexWalkX, archimedesAt, kekuleAt, librarianAt, catAt, walkerAt,
  lightbulbGlowAt, waterRiseAt, snakeMorphAt, dmnNodeAt, networkOnAt, tunnelAt, switchAt, switchGlowAt, shelveAt,
  EUREKA, RING, SUDDENLY, LUCKILY, UNLUCKILY, SWITCHES_OFF2, SUBSCRIBE, DAY_LAST,
  lightAt,
} from "./story";
import { NOINK } from "./ink";
import { cardShade, blobMaterial, CARD_K } from "./cardshade";

// ---------------- canvas pool ----------------
type Entry = { cv: HTMLCanvasElement; tex: THREE.CanvasTexture; w: number; h: number };
export type Req = { key: string; w: number; h: number; k: number; draw: (p: Pen) => void; tex?: THREE.CanvasTexture };
const makeEntry = (w: number, h: number): Entry => {
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  // v2: NO mipmaps on character/fx card textures — with alphaTest 0.5 the
  // mipmap blend of a thin limb stroke (arm/leg, ~6 px) against transparency
  // drops its alpha below 0.5 at minification, so the limb breaks into
  // DASHES (v1 f100: dashed line below NOVA's hand). LinearFilter keeps the
  // strokes continuous at distance (same fix as Fx blob textures in bind()).
  tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter;
  return { cv, tex, w, h };
};
export class Pool {
  private live = new Map<string, Entry>();
  private free: Entry[] = [];
  private reqs: Req[] = [];
  req(key: string, w: number, h: number, k: number, draw: (p: Pen) => void) {
    const r: Req = { key: `${w}x${h}|${key}`, w, h, k, draw };
    this.reqs.push(r);
    return r;
  }
  flush() {
    const want = new Map<string, Req[]>();
    for (const r of this.reqs) { const l = want.get(r.key); if (l) l.push(r); else want.set(r.key, [r]); }
    for (const [key, e] of this.live) if (!want.has(key)) { this.live.delete(key); this.free.push(e); }
    for (const [key, rs] of want) {
      let e = this.live.get(key);
      if (!e) {
        const r = rs[0], i = this.free.findIndex((x) => x.w === r.w && x.h === r.h);
        e = i >= 0 ? this.free.splice(i, 1)[0] : makeEntry(r.w, r.h);
        const g = e.cv.getContext("2d")!;
        g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, e.w, e.h); g.setTransform(r.k, 0, 0, r.k, 0, 0);
        r.draw(new Pen(g));
        e.tex.needsUpdate = true;
        this.live.set(key, e);
      }
      for (const r of rs) r.tex = e.tex;
    }
    this.reqs = [];
  }
}

// ---------------- sprite meshes ----------------
const blank = (() => { const c = document.createElement("canvas"); c.width = c.height = 2; return new THREE.CanvasTexture(c); })();
export const SU = 0.00216; // metres per design unit: 1000 units = 2.16 m
const BODY = (() => { const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })();
const CARD = new THREE.PlaneGeometry(1, 1);
const ROOTS = new Set<THREE.Object3D>();

export class Actor {
  mesh: THREE.Mesh; mat: THREE.MeshLambertMaterial; dmat: THREE.MeshDepthMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D, geo: THREE.BufferGeometry = BODY) {
    this.mat = cardShade(new THREE.MeshLambertMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide }));
    this.mat.alphaToCoverage = false;
    this.dmat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(geo, this.mat);
    this.mesh.customDepthMaterial = this.dmat;
    this.mesh.onBeforeRender = (r) => { const rt = r.getRenderTarget(); CARD_K.uPx.value = (rt ? rt.height : r.domElement.height) / 1280; };
    this.mesh.castShadow = false; this.mesh.receiveShadow = true; this.mesh.visible = false;
    this.mesh.rotation.order = "YXZ"; this.mesh.renderOrder = 1; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
    ROOTS.add(parent);
  }
  bind() { const t = this.r?.tex; if (t) { this.mat.map = t; this.dmat.map = t; } }
}
export class Fx {
  mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; soft: THREE.MeshBasicMaterial; blob: THREE.MeshBasicMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D) {
    this.mat = new THREE.MeshBasicMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mat.alphaToCoverage = false;
    this.soft = new THREE.MeshBasicMaterial({ map: blank, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    this.blob = blobMaterial(blank);
    this.mesh = new THREE.Mesh(CARD, this.mat);
    this.mesh.visible = false; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
  }
  use(soft: boolean) { this.mesh.material = soft ? this.soft : this.mat; }
  bind() {
    const t = this.r?.tex;
    if (!t) return;
    if (this.r!.key.includes("|blob|")) {
      if (t.generateMipmaps) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; }
      this.blob.map = t; this.mesh.material = this.blob; this.mesh.renderOrder = 0.5;
    }
    else { this.mat.map = t; this.soft.map = t; this.mesh.renderOrder = 0; }
  }
}

// ---------------- placements ----------------
export type Place = {
  key: string; draw: (p: Pen) => void; x: number; y: number; z: number;
  scale?: number; mirror?: boolean; yaw?: number; roll?: number; sy?: number; size?: [number, number, number];
};
export type FxPlace = { key: string; cw: number; ch: number; draw: (p: Pen) => void; x: number; y: number; z: number; w: number; h: number; flat?: boolean; rot?: number; soft?: boolean };
export type CamInfo = { pos: THREE.Vector3; right: THREE.Vector3; sun?: THREE.Vector3 };

const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const q = (v: number, n = 120) => Math.round(v * n) / n;
const seedOf = (i: number) => ((i * 5 + 3) % 7) + 1;
const tier = (d: number): [number, number, number] =>
  d < 3.2 ? [1080, 1800, 1.8] : d < 6.5 ? [720, 1200, 1.2] : d < 16 ? [360, 600, 0.6] : [180, 300, 0.3];

// ---------------- light ----------------
const SUN = new THREE.Vector3(0.5, 0.75, -0.4).normalize();
const tmp = new THREE.Vector3();
let LNAME: "day" | "golden" | "night" | "silver" = "day";
const sunOf = (root: THREE.Object3D) => {
  let s: THREE.DirectionalLight | null = null;
  root.traverse((o) => { if (!s && o instanceof THREE.DirectionalLight && o.castShadow) s = o; });
  return s as THREE.DirectionalLight | null;
};
const findSun = (cam: CamInfo, out: THREE.Vector3) => {
  if (cam.sun) return out.copy(cam.sun).normalize();
  let best: THREE.DirectionalLight | null = null, err = Infinity;
  for (const r of ROOTS) {
    if (!r.parent) continue;
    const s = sunOf(r);
    if (!s) continue;
    const d = tmp.copy(s.target.position).sub(cam.pos), e = Math.abs(d.dot(cam.right)) / (d.length() || 1);
    if (e < err) { err = e; best = s; }
  }
  return best ? out.copy(best.position).sub(best.target.position).normalize() : out;
};
const light2D = (cam: CamInfo, mirror: boolean) => {
  const sx = SUN.dot(cam.right) * (mirror ? -1 : 1), sy = -SUN.y;
  return Math.round(Math.atan2(sy, sx) / (Math.PI / 4)) * (Math.PI / 4);
};

const viewOf = (cam: CamInfo, x: number, z: number, dx: number, dz: number) => {
  const tx = cam.pos.x - x, tz = cam.pos.z - z, tl = Math.hypot(tx, tz) || 1;
  const c = (tx * dx + tz * dz) / tl;
  return { side: c < 0.57, mirror: dx * cam.right.x + dz * cam.right.z < 0, fs: Math.round(Math.sqrt(Math.max(0, 1 - c * c)) * 20) / 20 };
};

// ---------------- life: blinks and reaction timing ----------------
/** reference expression and action changes land 0-3 f before the word onset */
const LEAD = 2 / FPS;
const LID = [0.5, 1, 1, 0.5];
const lidAt = (t: number, i: number, swaps: number[] = []) => {
  const f = Math.round(t * FPS);
  for (const ts of swaps) { const k = f - Math.round((ts - LEAD) * FPS) + 1; if (k >= 0 && k < 4) return LID[k]; }
  let s = Math.round(-60 * hh(i, 9));
  for (let n = 0; s <= f && n < 400; n++) {
    const k = f - s;
    if (k >= 0 && k < 4) return LID[k];
    s += Math.round(70 + 54 * hh(i * 31 + n, 13)); // kit stickman 2.5D: blink every ±96 f (avg ~97 f), offset per character
  }
  return 0;
};

/** POSE-TO-POSE ~12 fps (kit stickman 2.5D): character POSE phases are quantized
 *  to 2.5 f steps (12 fps effective) — positions, camera, blinks and world
 *  effects stay smooth and unquantized. */
const fq = (f: number) => Math.floor(f / 2.5) * 2.5;
/** easeOutBack (kit stickman 2.5D, s=1.9): overshoots past 1 then settles — the
 *  springy end of a gesture (a point, a step, an entrance). */
const easeOutBack = (t: number, s = 1.9) => { const u = t - 1; return 1 + (s + 1) * u * u * u + s * u * u; };
const fkey = (o: object) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? q(v) : v));

type Who = { i: number; o: Outfit; okey: string };
const person = (cam: CamInfo, who: Who, x: number, y: number, z: number, view: { side: boolean; mirror: boolean }, fo: FrontOpts, so: SideOpts, scale = 1, roll = 0): Place & { tierKey: string } => {
  const d = cam.pos.distanceTo(tmp.set(x, y + 1.2, z)) / scale;
  const [w, h, k] = tier(d);
  const mirror = view.side && view.mirror, light = light2D(cam, mirror), seed = seedOf(who.i);
  const f2: FrontOpts = { ...fo, light, seed }, s2: SideOpts = { ...so, light, seed };
  const key = view.side ? `S|${who.okey}|${fkey(s2)}` : `F|${who.okey}|${fkey(f2)}`;
  // SQUASH & STRETCH (kit stickman 2.5D): the body stretches at the top of a
  // step and squashes on landing, ±3% on the walk phase; stand = 1 (no squash).
  // The walk phase is already pose-to-pose quantized by the caller, so the
  // squash steps at 12 fps too. Roll is a mesh transform (a falling body tips
  // over), NOT part of the draw key — the texture is shared across the tip-over.
  const ph = view.side ? (so.phase ?? 0) : (fo.phase ?? 0);
  const md = view.side ? so.mode : fo.mode;
  const sy = md === "march" ? 1 + 0.03 * Math.cos(4 * Math.PI * ph) : 1;
  return {
    key, x, y, z, scale, mirror, tierKey: `${w}`, sy, ...(roll ? { roll } : {}),
    draw: (p) => (view.side ? bodySide(p, who.o, s2) : bodyFront(p, who.o, f2)),
    size: [w, h, k],
  };
};

const CONTACT: Record<"day" | "golden" | "night" | "silver", [number, number, number]> = {
  day: [0.2, 0.21, 0.33], golden: [0.24, 0.2, 0.33], night: [0.12, 0.12, 0.2], silver: [0.16, 0.16, 0.26],
};
const TAIL: [number, number, number] = [0.42, 0.44, 0.62];
const toSrgb = (v: number) => { const c = clamp01(v); return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055; };
const hexOf = (c: [number, number, number], k: number) => "#" + c.map((v) => Math.round(255 * toSrgb(1 - (1 - v) * k)).toString(16).padStart(2, "0")).join("");
const blob = (out: Stage, x: number, y: number, z: number, sc = 1, k = 1) => {
  const hl = Math.hypot(SUN.x, SUN.z) || 1, ox = -SUN.x / hl, oz = -SUN.z / hl, rot = Math.atan2(-ox, -oz);
  if (LNAME === "day") {
    const el = Math.asin(Math.min(0.99, Math.max(0.1, SUN.y)));
    const len = Math.min(2.4, Math.max(0.5, 1.6 / Math.tan(el))) * sc, h = len + 0.55 * sc, c = 0.3 * h;
    const tc = hexOf(TAIL, k);
    out.fx.push({ key: `blob|shadow|${tc}`, cw: 128, ch: 256, draw: (p) => fxShadow(p, tc), x: x + ox * c, y: y + 0.018, z: z + oz * c,
      w: 0.72 * sc, h, flat: true, rot });
  }
  const cc = hexOf(CONTACT[LNAME], k);
  out.fx.push({ key: `blob|contact|${cc}`, cw: 128, ch: 128, draw: (p) => fxContact(p, cc), x: x + ox * 0.03 * sc, y: y + 0.022, z: z + oz * 0.03 * sc,
    w: 0.52 * sc, h: 0.4 * sc, flat: true, rot });
};
// ---------------- outfits ----------------
/** ALEX (tokoh utama): teal jacket + hair, no glasses (toon.ts has no glasses
 *  support — identity carried by teal + hair, per character sheet tokoh_utama). */
const ALEX_O: Outfit = { jacket: "#1fa88a", pants: "#2e4a6b", boots: "#2f6fd0", hat: "hair", hair: "#2a2018", skin: "#f5c9a0", buttons: "#d9dde0" };
/** ARCHIMEDES: white toga + grey beard/moustache + laurel (no laurel field in
 *  toon.ts — identity carried by white toga + grey hair). */
const ARCH_O: Outfit = { jacket: "#f4f1ea", pants: "#e8ddc2", boots: "#4a3426", hat: "hair", hair: "#e8e0d0", skin: "#f5c9a0", moustache: "#e8e0d0", buttons: "#c8a45a" };
/** KEKULÉ: dark suit + dark moustache, the chemist. */
const KEKULE_O: Outfit = { jacket: "#2a2f3a", pants: "#2a2f3a", boots: "#1a1a20", hat: "hair", hair: "#2a2018", skin: "#f5c9a0", moustache: "#2a2018", buttons: "#8a94a6" };
/** LIBRARIAN (mini, S9): brown jacket + grey hair + glasses (glasses not in
 *  toon.ts — identity carried by brown jacket + grey hair + small scale). */
const LIB_O: Outfit = { jacket: "#7a5a3c", pants: "#3b3f52", boots: "#4a3426", hat: "hair", hair: "#8a8a8a", skin: "#f5c9a0", buttons: "#d9dde0" };

/** ALEX, front-facing (sits in the desk chair S2/S7, stands otherwise). */
const alex = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, z: number, i = 2900, extra: Partial<FrontOpts> = {}) => {
  const at = alexAt(f);
  const sitting = at.mode === "sit";
  const swaps = [HOOK_END / FPS, SUDDENLY / FPS, LUCKILY / FPS, UNLUCKILY / FPS, SUBSCRIBE / FPS, DAY_LAST / FPS];
  out.places.push(person(cam, { i, o: ALEX_O, okey: "alex" }, x, 0, z, { side: false, mirror: false },
    { mode: sitting ? "sit" : "stand", expr, blink: lidAt(t, i, swaps), phase: fq(f) / 66.7 + 1.11, ...extra }, {}));
  blob(out, x, 0, z);
};
/** ALEX walking, side view (S3/S11): walk cycle FORWARD — the card's position
 *  advances with f (alexWalkX), phase steps at 2 steps/s, stride 0.8 m. */
const alexWalkSide = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, mirror: boolean, i = 2901) => {
  const at = alexWalk(f);
  const phase = (f * 2 / FPS) % 1;
  out.places.push(person(cam, { i, o: ALEX_O, okey: "alex" }, at.x, 0, at.z, { side: true, mirror },
    {}, { mode: "march", expr, blink: lidAt(t, i, [SUDDENLY / FPS, SUBSCRIBE / FPS]), phase, stride: 0.8 }));
  blob(out, at.x, 0, at.z);
};
/** ARCHIMEDES, front-facing: sits in the tub until "Eureka!" then stands. */
const archimedes = (cam: CamInfo, t: number, f: number, out: Stage, i = 2910) => {
  const at = archimedesAt(f);
  const expr: Expr = f < EUREKA ? "neutral" : f < EUREKA + 40 ? "shock" : "grin";
  out.places.push(person(cam, { i, o: ARCH_O, okey: "arch" }, at.x, 0, at.z, { side: false, mirror: false },
    { mode: at.mode === "sit" ? "sit" : "stand", expr, blink: lidAt(t, i, [EUREKA / FPS]), phase: fq(f) / 66.7 + 2.22 }, {}));
  blob(out, at.x, 0, at.z);
};
/** KEKULÉ, front-facing: ASLEEP at the desk (sit + head bowed + eyes closed)
 *  until f860, then awake standing, shocked. Sleep = head on arms: sit mode
 *  + headTilt 22 + blink 1 (lids shut); the desk (3D, in front of him from
 *  the OTS camera) occludes his lap, so the bowed head reads as sleeping. */
const kekule = (cam: CamInfo, t: number, f: number, out: Stage, i = 2920) => {
  const at = kekuleAt(f);
  const sleeping = at.mode === "sleep";
  out.places.push(person(cam, { i, o: KEKULE_O, okey: "kekule" }, at.x, 0, at.z, { side: false, mirror: false },
    sleeping
      ? { mode: "sit", expr: "neutral", blink: 1, headTilt: 22, phase: fq(f) / 66.7 + 3.33 }
      : { mode: "stand", expr: "shock", blink: lidAt(t, i, [RING / FPS]), phase: fq(f) / 66.7 + 3.33 }, {}));
  blob(out, at.x, 0, at.z);
};
/** LIBRARIAN (mini, S9): small scale (0.55) in front of the library card. */
const librarian = (cam: CamInfo, t: number, f: number, out: Stage, i = 2930) => {
  const at = librarianAt(f);
  out.places.push(person(cam, { i, o: LIB_O, okey: "lib" }, at.x, at.y, at.z, { side: false, mirror: false },
    { mode: "stand", expr: "smile", blink: lidAt(t, i, []), phase: fq(f) / 66.7 + 4.44 }, {}, 0.55));
  blob(out, at.x, at.y, at.z, 0.55);
};
/** one garden walker (townsfolk, side march, position advances with f). */
const walker = (cam: CamInfo, t: number, f: number, out: Stage, k: number, mirror: boolean) => {
  const at = walkerAt(k, f);
  const i = 2970 + k;
  const phase = (f * 2 / FPS + k * 0.37) % 1;
  out.places.push(person(cam, { i, o: townsfolk(40 + k), okey: `walk${k}` }, at.x, 0, at.z, { side: true, mirror },
    {}, { mode: "march", expr: "smile", blink: lidAt(t, i, [TODAY / FPS, CTA / FPS]), phase, stride: 0.8 }));
  blob(out, at.x, 0, at.z);
};

// ---------------- fx cards ----------------
/** the brain shape (ref: brain-side-stocktrek.jpg): elongated oval, centre
 *  longitudinal fissure, 11 winding gyri; glow halo when lit, grey when dim.
 *  Drawn at card coords (cx, cy) with width w and height h. */
const drawBrainShape = (p: Pen, cx: number, cy: number, w: number, h: number, glow: number, dim: boolean) => {
  const g = p.g;
  const pink = dim ? "#b8b0b8" : "#ff7fa8", dark = dim ? "#8a828a" : "#c2456f", gyriC = dim ? "#9a929a" : "#d14d7e";
  if (glow > 0.02) {
    const grad = g.createRadialGradient(cx, cy, 10, cx, cy, w * 0.75);
    grad.addColorStop(0, `rgba(255,120,180,${(0.55 * glow).toFixed(2)})`);
    grad.addColorStop(1, "rgba(255,120,180,0)");
    g.save(); g.fillStyle = grad; g.fillRect(cx - w, cy - h, w * 2, h * 2); g.restore();
  }
  const bumps: [number, number, number][] = [
    [0, 0, 0.30], [-0.20, 0.08, 0.22], [0.20, 0.08, 0.22], [-0.12, -0.17, 0.20], [0.14, -0.16, 0.19],
    [-0.24, 0.22, 0.18], [0.24, 0.22, 0.18], [0, 0.19, 0.23], [0, -0.20, 0.16],
  ];
  for (const [bx, by, br] of bumps) p.ell(cx + bx * w, cy + by * h, br * w, br * w * 0.95, pink, 0);
  g.save();
  g.strokeStyle = dark; g.lineWidth = Math.max(3, w * 0.035); g.lineCap = "round";
  g.beginPath(); g.moveTo(cx, cy - 0.28 * h); g.quadraticCurveTo(cx - 0.02 * w, cy, cx, cy + 0.28 * h); g.stroke();
  g.strokeStyle = gyriC; g.lineWidth = Math.max(2, w * 0.025);
  const gyri: [number, number, number, number][] = [
    [-0.19, -0.12, 0.16, -0.07], [0.09, -0.11, 0.17, 0.05], [-0.17, 0.03, 0.18, -0.04], [0.11, 0.05, 0.16, 0.06],
    [-0.16, 0.16, 0.17, -0.05], [0.10, 0.17, 0.16, 0.04], [-0.07, -0.21, 0.14, -0.06], [0.07, -0.20, 0.13, 0.07],
    [-0.24, 0.08, 0.12, -0.08], [0.24, 0.09, 0.12, 0.08], [0, -0.05, 0.14, 0],
  ];
  for (const [sx, sy, len, dy] of gyri) {
    g.beginPath();
    g.moveTo(cx + sx * w, cy + sy * h);
    g.quadraticCurveTo(cx + (sx + len / 2) * w, cy + (sy + dy - 0.05) * h, cx + (sx + len) * w, cy + (sy + dy) * h);
    g.stroke();
  }
  g.restore();
};
/** giant brain on the stage (S6): 3.4 x 2.6 m card, glow follows the DMN nodes. */
const brainFx = (f: number, out: Stage) => {
  if (f < 891 || f >= 1032) return;
  const glow = Math.max(dmnNodeAt(0, f), dmnNodeAt(1, f), dmnNodeAt(2, f));
  out.fx.push({
    key: `brainBig${Math.round(glow * 10)}`, cw: 340, ch: 260,
    draw: (p) => {
      drawBrainShape(p, 170, 130, 300, 220, glow, false);
      // cerebellum: striped small lobe, back-bottom (ref: brain-side-stocktrek)
      const g = p.g;
      g.save();
      p.ell(262, 218, 52, 34, "#e86a96", 4);
      g.strokeStyle = "#c2456f"; g.lineWidth = 3;
      for (let i = 0; i < 3; i++) {
        g.beginPath(); g.arc(262, 218, 14 + i * 11, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
      }
      // brainstem: short stalk down from the centre-bottom
      p.poly([[160, 236], [180, 236], [176, 258], [164, 258]], "#e86a96", 3);
      g.restore();
    },
    x: BRAIN[0], y: 2.1, z: BRAIN[1], w: 3.4, h: 2.6, soft: false,
  });
};
/** DMN nodes + connecting lines over the giant brain (S6): 3 purple nodes
 *  light up one by one (mPFC front, PCC back-centre, angular gyrus side). */
const dmnFx = (f: number, out: Stage) => {
  if (f < 891 || f >= 1032) return;
  const ns = [dmnNodeAt(0, f), dmnNodeAt(1, f), dmnNodeAt(2, f)];
  out.fx.push({
    key: `dmn${ns.map((n) => Math.round(n * 8)).join("_")}`, cw: 340, ch: 260,
    draw: (p) => {
      const g = p.g;
      // node positions on the brain card (front / back-centre / side)
      const pts: [number, number][] = [[92, 130], [238, 96], [238, 168]];
      g.save();
      g.strokeStyle = "#e23b3b"; g.lineWidth = 4; g.lineCap = "round";
      const lines: [number, number][] = [[0, 1], [1, 2], [0, 2]];
      for (const [a, b] of lines) {
        const al = Math.min(ns[a], ns[b]);
        if (al <= 0.02) continue;
        g.globalAlpha = al;
        g.beginPath(); g.moveTo(pts[a][0], pts[a][1]); g.lineTo(pts[b][0], pts[b][1]); g.stroke();
      }
      g.restore();
      for (let i = 0; i < 3; i++) {
        if (ns[i] <= 0.02) continue;
        g.save(); g.globalAlpha = ns[i];
        p.ell(pts[i][0], pts[i][1], 26, 26, "rgba(122,90,201,0.5)", 0);
        p.ell(pts[i][0], pts[i][1], 13, 13, "#7a5ac9", 4);
        g.restore();
      }
    },
    x: BRAIN[0], y: 2.1, z: BRAIN[1] + 0.12, w: 3.4, h: 2.6, soft: true,
  });
};
/** mini brain on the desk (S7 dim grey, nodes out; S10 driven by the switch). */
const miniBrainFx = (f: number, out: Stage) => {
  if (f < 1032 || f >= 1690 || (f >= 1198 && f < 1549)) return;
  const isS10 = f >= 1549;
  const glow = isS10 ? Math.max(0, switchGlowAt(f)) : 0;
  const dim = !isS10;
  const q = isS10 ? Math.round(switchGlowAt(f) * 8) : Math.round(f / 30);
  out.fx.push({
    key: `miniBrain${isS10 ? "sw" : "dim"}${q}`, cw: 200, ch: 160,
    draw: (p) => {
      drawBrainShape(p, 100, 80, 170, 130, glow, dim);
      if (isS10 && glow > 0.05) {
        p.ell(62, 80, 10, 10, "#7a5ac9", 3);
        p.ell(138, 62, 10, 10, "#7a5ac9", 3);
      }
    },
    x: 0.7, y: 1.2, z: -2.0, w: 0.95, h: 0.76, soft: false,
  });
};
/** the idea lightbulb (ref: lightbulb-pexels.jpg): classic pear bulb, warm
 *  yellow glow, filament; size ~1.5x the head when it is the symbol. */
const bulbFx = (f: number, out: Stage, x: number, y: number, z: number, w: number) => {
  const glow = lightbulbGlowAt(f);
  if (glow <= 0) return;
  out.fx.push({
    key: `bulb${Math.round(glow * 10)}`, cw: 200, ch: 260,
    draw: (p) => {
      const g = p.g;
      if (glow > 0.02) {
        const grad = g.createRadialGradient(100, 100, 8, 100, 100, 98);
        grad.addColorStop(0, `rgba(255,214,80,${(0.85 * glow).toFixed(2)})`);
        grad.addColorStop(1, "rgba(255,214,80,0)");
        g.save(); g.fillStyle = grad; g.fillRect(0, 0, 200, 260); g.restore();
      }
      // pear bulb: round globe + neck + screw base
      p.ell(100, 100, 62, 66, "rgba(255,236,160,0.95)", 4);
      g.save();
      g.strokeStyle = "#c8a45a"; g.lineWidth = 5; g.lineCap = "round";
      g.beginPath(); g.moveTo(88, 150); g.lineTo(88, 172); g.moveTo(112, 150); g.lineTo(112, 172); g.stroke();
      g.strokeStyle = "#8a94a6"; g.lineWidth = 4;
      for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(82, 178 + i * 9); g.lineTo(118, 178 + i * 9); g.stroke(); }
      // filament: tungsten coil in the middle of the globe
      g.strokeStyle = "#c47a1e"; g.lineWidth = 5;
      g.beginPath(); g.moveTo(84, 138); g.lineTo(92, 104); g.lineTo(100, 136); g.lineTo(108, 104); g.lineTo(116, 138); g.stroke();
      g.restore();
      // highlight streak on the glass
      g.save();
      g.strokeStyle = "rgba(255,255,255,0.85)"; g.lineWidth = 8; g.lineCap = "round";
      g.beginPath(); g.moveTo(62, 62); g.lineTo(52, 110); g.stroke();
      g.restore();
    },
    x, y, z, w, h: w * 1.3, soft: true,
  });
};
/** falling shower droplets in front of ALEX (S1/S8): animated streaks. */
const dropsFx = (f: number, out: Stage) => {
  if ((f >= 83 && f < 1198) || f >= 1384) return;
  out.fx.push({
    key: `drops${Math.floor(f / 3)}`, cw: 300, ch: 320,
    draw: (p) => {
      const g = p.g;
      g.save();
      g.strokeStyle = "rgba(220,240,255,0.85)"; g.lineWidth = 4; g.lineCap = "round";
      for (let i = 0; i < 14; i++) {
        const dx = 20 + hh(i, 3) * 260;
        const dy = ((f * 9 + hh(i, 7) * 320) % 320);
        g.beginPath(); g.moveTo(dx, dy); g.lineTo(dx - 3, dy + 14); g.stroke();
      }
      g.restore();
    },
    x: SHOWER[0], y: 1.7, z: SHOWER[1] + 0.5, w: 2.2, h: 2.4, soft: true,
  });
};
/** the dream bubble (S5): green ouroboros (snake biting its tail) morphing
 *  into a regular benzene hexagon (6 equal sides, 120°). Morph = the ring's
 *  sample points lerping from a circle to a hexagon; the snake head rides
 *  the top of the ring and the tail tip meets its mouth. */
const dreamFx = (f: number, out: Stage) => {
  if (f < 636 || f >= 891) return;
  const u = snakeMorphAt(f);
  const crawl = f * 0.02;
  out.fx.push({
    key: `dream${Math.round(u * 12)}_${Math.floor(f / 6)}`, cw: 360, ch: 280,
    draw: (p) => {
      const g = p.g;
      // dream bubble outline + trailing mini-bubbles down toward Kekulé
      g.save();
      g.strokeStyle = "rgba(255,255,255,0.9)"; g.lineWidth = 5;
      g.beginPath(); g.ellipse(180, 140, 165, 120, 0, 0, Math.PI * 2); g.stroke();
      g.fillStyle = "rgba(120,160,255,0.10)";
      g.beginPath(); g.ellipse(180, 140, 165, 120, 0, 0, Math.PI * 2); g.fill();
      g.restore();
      for (const [bx, by, br] of [[120, 258, 12], [96, 272, 8]] as const) {
        g.save();
        g.strokeStyle = "rgba(255,255,255,0.8)"; g.lineWidth = 3;
        g.beginPath(); g.arc(bx, by, br, 0, Math.PI * 2); g.stroke();
        g.restore();
      }
      // the ring: 24 sample points, circle -> hexagon
      const cx = 180, cy = 140, R = 82;
      const pts: [number, number][] = [];
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2 + crawl * 0.15;
        const circ: [number, number] = [cx + R * Math.cos(a), cy + R * Math.sin(a) * 0.92];
        // hexagon: nearest vertex angle snap (6 sides, flat top)
        const seg = Math.round(a / (Math.PI / 3));
        const va = seg * (Math.PI / 3) + Math.PI / 6;
        const hexR = R / Math.cos(((a - va + Math.PI / 3) % (Math.PI / 3)) - Math.PI / 6);
        const hex: [number, number] = [cx + hexR * Math.cos(a), cy + hexR * Math.sin(a) * 0.92];
        pts.push([circ[0] + (hex[0] - circ[0]) * u, circ[1] + (hex[1] - circ[1]) * u]);
      }
      g.save();
      g.strokeStyle = u > 0.85 ? "#2f8a4a" : "#39b54a"; g.lineWidth = 11; g.lineCap = "round"; g.lineJoin = "round";
      g.beginPath();
      g.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
      g.closePath(); g.stroke();
      // scales: small dashes along the ring
      g.strokeStyle = "rgba(20,90,40,0.7)"; g.lineWidth = 3;
      for (let i = 0; i < 24; i += 2) {
        g.beginPath(); g.moveTo(pts[i][0], pts[i][1]);
        g.lineTo(cx + (pts[i][0] - cx) * 0.82, cy + (pts[i][1] - cy) * 0.82); g.stroke();
      }
      // snake head at the top of the ring, mouth open on the tail tip
      const ha = -Math.PI / 2 + crawl * 0.15;
      const hx = cx + R * Math.cos(ha) * (1 - u * 0.15), hy = cy + R * Math.sin(ha) * 0.92;
      p.ell(hx, hy, 20, 15, "#39b54a", 4);
      p.dot(hx + 8, hy - 4, 4, "#1a1a20");
      g.strokeStyle = "#c0353a"; g.lineWidth = 4;
      g.beginPath(); g.moveTo(hx + 16, hy + 6); g.lineTo(hx + 26, hy + 12); g.stroke();
      g.restore();
    },
    x: -10, y: 2.4, z: -9.3, w: 2.6, h: 2.0, soft: false,
  });
};
/** S8 network above ALEX's head: purple nodes + red links + memory icons
 *  (cake, family, bike — the script's words) floating up. */
const networkFx = (f: number, out: Stage) => {
  if (f < 1198 || f >= 1384) return;
  const n = networkOnAt(f);
  if (n <= 0) return;
  out.fx.push({
    key: `net${Math.round(n * 10)}_${Math.floor(f / 6)}`, cw: 360, ch: 260,
    draw: (p) => {
      const g = p.g;
      g.save(); g.globalAlpha = n;
      const pts: [number, number][] = [[90, 90], [180, 60], [270, 95], [140, 150], [225, 155]];
      g.strokeStyle = "#e23b3b"; g.lineWidth = 4; g.lineCap = "round";
      for (const [a, b] of [[0, 1], [1, 2], [0, 3], [1, 4], [2, 4], [3, 4]] as const) {
        g.beginPath(); g.moveTo(pts[a][0], pts[a][1]); g.lineTo(pts[b][0], pts[b][1]); g.stroke();
      }
      for (const [nx, ny] of pts) {
        p.ell(nx, ny, 22, 22, "rgba(122,90,201,0.5)", 0);
        p.ell(nx, ny, 11, 11, "#7a5ac9", 3);
      }
      // memory icons rise slowly with n
      const rise = n * 12;
      // birthday cake
      p.poly([[52, 200 - rise], [102, 200 - rise], [102, 232 - rise], [52, 232 - rise]], "#f2a0c0", 4);
      for (let i = 0; i < 3; i++) p.dot(64 + i * 18, 194 - rise, 4, "#ff9f1c");
      // family: three small stick figures
      for (let i = 0; i < 3; i++) {
        const fx0 = 160 + i * 30, fy = 205 - rise + (i === 1 ? 8 : 0);
        p.ell(fx0, fy, 9, 9, "#f5c9a0", 3);
        g.strokeStyle = "#1a1a20"; g.lineWidth = 4; g.lineCap = "round";
        g.beginPath(); g.moveTo(fx0, fy + 9); g.lineTo(fx0, fy + 28); g.stroke();
      }
      // bike: two wheels + frame
      g.strokeStyle = "#2f6fd0"; g.lineWidth = 5;
      g.beginPath(); g.arc(272, 222 - rise, 16, 0, Math.PI * 2); g.stroke();
      g.beginPath(); g.arc(312, 222 - rise, 16, 0, Math.PI * 2); g.stroke();
      g.beginPath(); g.moveTo(272, 222 - rise); g.lineTo(288, 198 - rise); g.lineTo(312, 222 - rise); g.stroke();
      g.restore();
    },
    x: SHOWER[0], y: 2.9, z: SHOWER[1], w: 2.4, h: 1.75, soft: true,
  });
};
/** S9 library interior (cutaway inside the brain): shelves + glowing books.
 *  The librarian shelves books with shelveAt: 3 books travel from the pile
 *  (left) to their shelf slots. Gyri arcs frame the edges (inside-brain). */
const libraryFx = (f: number, out: Stage) => {
  if (f < 1384 || f >= 1549) return;
  const s = shelveAt(f);
  out.fx.push({
    key: `lib${Math.round(s * 10)}`, cw: 420, ch: 300,
    draw: (p) => {
      const g = p.g;
      // interior wall: warm plaster + gyri arcs at the edges
      p.poly([[0, 0], [420, 0], [420, 300], [0, 300]], "#e8d8b8", 0);
      g.save();
      g.strokeStyle = "#d14d7e"; g.lineWidth = 8; g.lineCap = "round";
      g.beginPath(); g.arc(20, 40, 34, 0.4, Math.PI * 1.4); g.stroke();
      g.beginPath(); g.arc(400, 260, 34, Math.PI * 1.1, Math.PI * 2.1); g.stroke();
      g.restore();
      // 3 shelves with books
      for (let r = 0; r < 3; r++) {
        const sy = 60 + r * 78;
        p.poly([[30, sy], [390, sy], [390, sy + 10], [30, sy + 10]], "#8a6a44", 3);
        for (let i = 0; i < 7; i++) {
          if (r === 1 && i >= 4) continue; // shelf 2 has 3 empty slots for the shelved books
          const bx = 44 + i * 46;
          const bm = ["#c0353a", "#2f6a43", "#3f6fb5", "#e8c45a", "#7a5ac9", "#c86a3f", "#2f5f6a"][i % 7];
          p.poly([[bx, sy - 52], [bx + 34, sy - 52], [bx + 34, sy], [bx, sy]], bm, 3);
        }
      }
      // the 3 books being shelved: pile (left, floor) -> slots (shelf 2)
      for (let i = 0; i < 3; i++) {
        const slotX = 44 + (4 + i) * 46, slotY = 138 - 52;
        const pileX = 60 + i * 40, pileY = 262;
        const u = s; // all three travel together (simple, readable)
        const bx = pileX + (slotX - pileX) * u, by = pileY + (slotY - pileY) * u;
        const bm = ["#ffd23e", "#ff7f3f", "#e86a8a"][i];
        g.save();
        g.globalAlpha = 0.85 + 0.15 * u;
        p.poly([[bx, by], [bx + 34, by], [bx + 34, by + 52], [bx, by + 52]], bm, 3);
        // glow when the book lands
        if (u > 0.9) { g.globalAlpha = (u - 0.9) * 5 * 0.4; p.ell(bx + 17, by + 26, 30, 30, "rgba(255,214,80,0.6)", 0); }
        g.restore();
      }
      // empty thought bubbles drifting out (the visitors have left)
      g.save();
      g.globalAlpha = 0.7 * (1 - s * 0.5);
      g.strokeStyle = "rgba(255,255,255,0.95)"; g.lineWidth = 4;
      for (let i = 0; i < 2; i++) {
        const bx = 330 + i * 36 - s * 20, by = 34 + i * 26 - f * 0.02 % 8;
        g.beginPath(); g.ellipse(bx, by, 26 - i * 6, 20 - i * 4, 0, 0, Math.PI * 2); g.stroke();
      }
      g.restore();
    },
    x: LIBRARY[0], y: 1.8, z: LIBRARY[1], w: 3.2, h: 2.3, soft: false,
  });
};
/** S10 big switch (Fx card so the grip reads): base + lever + green/red lamp
 *  + ALEX's hand gripping the lever (drawn in the same card, so the grip is
 *  exact). Lever angle from switchAt (-1 OFF .. +1 ON). NO text on the card
 *  (OCR rule) — the lamp colour IS the label. */
const switchFx = (f: number, out: Stage) => {
  if (f < 1549 || f >= 1690) return;
  const lv = switchAt(f), gl = switchGlowAt(f);
  out.fx.push({
    key: `switch${Math.round(lv * 8)}_${Math.round(gl * 8)}`, cw: 340, ch: 280,
    draw: (p) => {
      const g = p.g;
      // base box (industrial switch housing)
      p.poly([[60, 170], [280, 170], [280, 260], [60, 260]], "#5a6672", 5);
      p.poly([[60, 170], [280, 170], [280, 196], [60, 196]], "#8a94a6", 0);
      // lamps: green (left) / red (right) — only the active one glows
      const lamp = (lx: number, on: boolean, col: string) => {
        p.ell(lx, 130, 20, 20, on ? col : "#3a4148", 4);
        if (on) {
          g.save(); g.globalAlpha = 0.55;
          p.ell(lx, 130, 34, 34, col === "#39e75f" ? "rgba(57,231,95,0.5)" : "rgba(224,59,59,0.5)", 0);
          g.restore();
        }
      };
      lamp(110, gl > 0.5, "#39e75f");
      lamp(230, gl < -0.5, "#e23b3b");
      // lever: pivot at (170, 200), angle -35° (OFF, down-left) .. +35° (ON, up-right)
      const ang = -0.6 + (lv + 1) * 0.6; // lv -1 -> -0.6 rad, +1 -> +0.6 rad
      const hx = 170 + Math.sin(ang) * 78, hy = 200 - Math.cos(ang) * 78;
      g.save();
      g.strokeStyle = "#2a2f3a"; g.lineWidth = 16; g.lineCap = "round";
      g.beginPath(); g.moveTo(170, 200); g.lineTo(hx, hy); g.stroke();
      g.restore();
      p.ell(hx, hy, 16, 16, "#c0353a", 4);
      // the gripping hand: forearm from bottom-left + fist closed around the handle
      g.save();
      g.strokeStyle = "#f5c9a0"; g.lineWidth = 20; g.lineCap = "round";
      g.beginPath(); g.moveTo(20, 270); g.lineTo(hx - 14, hy + 10); g.stroke();
      g.strokeStyle = "#1fa88a"; g.lineWidth = 26;
      g.beginPath(); g.moveTo(28, 262); g.lineTo(hx - 26, hy + 16); g.stroke();
      p.ell(hx, hy, 20, 18, "#f5c9a0", 4);
      g.strokeStyle = "#1a1a20"; g.lineWidth = 3;
      for (let i = 0; i < 3; i++) {
        g.beginPath(); g.moveTo(hx - 12 + i * 10, hy - 12); g.lineTo(hx - 12 + i * 10, hy + 4); g.stroke();
      }
      g.restore();
    },
    x: SWITCH_POS[0], y: 1.35, z: SWITCH_POS[1], w: 1.7, h: 1.4, soft: false,
  });
};
/** S4 splash at "Eureka!" (f569-600): droplets burst out of the tub. */
const splashFx = (f: number, out: Stage) => {
  if (f < 569 || f >= 600) return;
  const u = (f - 569) / 31;
  out.fx.push({
    key: `splash${Math.round(u * 10)}`, cw: 300, ch: 160,
    draw: (p) => {
      const g = p.g;
      g.save(); g.globalAlpha = 1 - u;
      g.strokeStyle = "rgba(180,220,255,0.9)"; g.lineWidth = 4; g.lineCap = "round";
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 + 0.3;
        const d0 = 30 + u * 110, d1 = d0 + 14;
        g.beginPath();
        g.moveTo(150 + Math.cos(a) * d0, 120 - Math.sin(a) * d0 * 0.6);
        g.lineTo(150 + Math.cos(a) * d1, 120 - Math.sin(a) * d1 * 0.6);
        g.stroke();
      }
      g.restore();
    },
    x: TUB[0], y: 1.1, z: TUB[1], w: 2.6, h: 1.4, soft: true,
  });
};
/** orange cat, side view (S3/S11): walks beside ALEX, tail up, legs stepping. */
const catFx = (f: number, out: Stage, dir: 1 | -1) => {
  if ((f < 237 || f >= 424) && f < 1690) return;
  const at = catAt(f);
  const ph = (f * 2 / FPS) % 1;
  const bob = Math.abs(Math.sin(ph * Math.PI)) * 0.02;
  out.fx.push({
    key: `cat${Math.floor(f / 4)}_${dir}`, cw: 200, ch: 120,
    draw: (p) => {
      const g = p.g;
      const m = (x: number) => 100 + dir * (x - 100); // mirror around centre for dir -1
      // tail (curved up)
      g.save();
      g.strokeStyle = "#e8862a"; g.lineWidth = 9; g.lineCap = "round";
      g.beginPath(); g.moveTo(m(28), 62); g.quadraticCurveTo(m(8), 46, m(18), 22); g.stroke();
      // body + head + ears
      p.ell(100, 68, 62, 30, "#f08a2c", 4);
      p.ell(m(158), 52, 26, 24, "#f08a2c", 4);
      g.fillStyle = "#f08a2c";
      g.beginPath(); g.moveTo(m(142), 36); g.lineTo(m(148), 14); g.lineTo(m(160), 32); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(m(162), 34); g.lineTo(m(170), 14); g.lineTo(m(178), 34); g.closePath(); g.fill();
      // face: eye + nose + whiskers
      p.dot(m(166), 48, 4, "#1a1a20");
      p.dot(m(180), 58, 4, "#c0353a");
      g.strokeStyle = "#1a1a20"; g.lineWidth = 2;
      for (const wy of [52, 58, 64] as const) {
        g.beginPath(); g.moveTo(m(182), wy); g.lineTo(m(196), wy - 4); g.stroke();
      }
      // legs: two pairs, stepping with the walk phase
      g.strokeStyle = "#e8862a"; g.lineWidth = 8; g.lineCap = "round";
      const step = Math.sin(ph * Math.PI * 2) * 8;
      for (const [lx, sw] of [[66, step], [86, -step], [118, -step], [138, step]] as const) {
        g.beginPath(); g.moveTo(m(lx), 88); g.lineTo(m(lx + sw), 112); g.stroke();
      }
      // stripes on the back
      g.strokeStyle = "rgba(160,80,20,0.6)"; g.lineWidth = 4;
      for (const sx of [70, 92, 114] as const) {
        g.beginPath(); g.moveTo(m(sx), 44); g.lineTo(m(sx), 58); g.stroke();
      }
      g.restore();
    },
    x: at.x, y: 0.38 + bob, z: at.z, w: 0.95, h: 0.57, soft: false,
  });
};

export const stage = (id: number, t: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  LNAME = lightAt(f);
  findSun(cam, SUN);
  void smooth; void mix; void D0; void SHOTS; void viewOf; void easeOutBack;
  void TODAY; void CTA; void DESK; void CHAIR; void TUB; void NIGHT_DESK;
  void STAGE; void LIBRARY; void SWITCH_POS; void PARK_WALKERS;
  void waterRiseAt; void tunnelAt; void clamp01;
  const al = alexAt(f);
  switch (id) {
    case 1: { // HOOK: ALEX shocked under the shower + idea bulb glowing + drops
      alex(cam, t, f, out, "shock", al.x, al.z);
      bulbFx(f, out, -10.6, 2.9, 2.8, 0.85);
      dropsFx(f, out);
      break;
    }
    case 2: { // MASALAH: ALEX sits at the desk, blank paper, frustrated
      alex(cam, t, f, out, f < 150 ? "nervous" : "pained", al.x, al.z);
      break;
    }
    case 3: { // LEPAS: ALEX walks the garden path (side tracking), cat beside him
      alexWalkSide(cam, t, f, out, f < SUDDENLY ? "smile" : "grin", true);
      catFx(f, out, -1);
      for (let k = 0; k < 4; k++) walker(cam, t, f, out, k, true);
      break;
    }
    case 4: { // ARCHIMEDES: in the tub, water rises, Eureka! -> stands
      archimedes(cam, t, f, out);
      splashFx(f, out);
      break;
    }
    case 5: { // KEKULÉ: asleep at the night desk, dream bubble morphs snake -> ring
      kekule(cam, t, f, out);
      dreamFx(f, out);
      break;
    }
    case 6: { // NAMA ZONA: giant brain + DMN nodes light up (brain-only orbit;
      // ALEX removed — see story.ts S6 comment: the orbit sweeps any
      // off-centre character out of frame)
      brainFx(f, out);
      dmnFx(f, out);
      break;
    }
    case 7: { // FOKUS MEMATIKAN: ALEX frowns close-up, mini brain dims
      alex(cam, t, f, out, "angry", al.x, al.z);
      miniBrainFx(f, out);
      break;
    }
    case 8: { // SANTAI MENYALAKAN: ALEX relaxed in the shower, network lights up
      alex(cam, t, f, out, "relief", al.x, al.z);
      bulbFx(f, out, -10.4, 2.9, 2.8, 1.0);
      networkFx(f, out);
      dropsFx(f, out);
      break;
    }
    case 9: { // ANALOGI: librarian shelves glowing books inside the brain
      librarian(cam, t, f, out);
      libraryFx(f, out);
      break;
    }
    case 10: { // LUCKILY / UNLUCKILY: big switch ON green / OFF red
      alex(cam, t, f, out, f < UNLUCKILY ? "smile" : f < SWITCHES_OFF2 ? "grin" : "pained", al.x, al.z);
      switchFx(f, out);
      miniBrainFx(f, out);
      break;
    }
    case 11: { // PENUTUP golden hour: ALEX walks smiling, then waves at the CTA
      if (f >= SUBSCRIBE) {
        const w = alexWalk(f);
        alex(cam, t, f, out, "grin", w.x, w.z, 2900, { mode: "stand", wave: 0.7 + 0.3 * Math.sin(f * 0.3) });
      } else {
        alexWalkSide(cam, t, f, out, "smile", false);
      }
      bulbFx(f, out, alexWalkX(f) + 0.3, 2.9, PATH_Z, 0.55);
      catFx(f, out, 1);
      for (let k = 0; k < 4; k++) walker(cam, t, f, out, k, false);
      break;
    }
    default: break;
  }
  return out;
};

export type Stage = { places: Place[]; fx: FxPlace[] };
