// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for Pattimura.
// Pattimura (white shirt, woven sarung, RED destar headwrap, parang salawaku at
// the waist — see referensi/parang-salawaku.jpg: curved blade, wooden grip,
// black patterned sheath), Martha Christina Tiahahu (17, Maluku cloth + sanggul
// + small parang), Residen Van den Berg (dark civilian suit + service cap),
// Dutch infantry 1817 (dark BLUE jacket, grey trousers, black shako, flintlock
// — see referensi/dutch-infantry-1817.jpg), Maluku fighters + village crowds.
// Cards live on the NOINK layer so the world ink pass never outlines their quads.
// Every crowd is 6-14 people, never one lonely figure (Kondo 1 Des 2026).
// KUALITAS REFERENSI — VIDEO ES PUTER + STANDAR VISUAL REL KERETA: characters are BIG
// in frame (medium/close-up dominant, 60-70% of frame height) — the cameras in
// story.ts sit close for that; the cast here keeps everyone whole and readable at
// those distances. Wajah besar, ekspresi JELAS (kaget/senyum/takut).
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, townsfolk, KID, fxNote, fxStars, fxShadow, fxContact,
  Outfit, Expr, FrontOpts, SideOpts, RIFLEMAN, OFFICER, mix,
} from "./toon";
import {
  FPS, D0, SHOTS, smooth, clamp01, V3,
  TODAY, CTA,
  STACK_EATERS,
  manAt, oldAt, travelerAt, copyAt,
  GREEN, ABOVE, DEVOURED, APPLE, JACKET, HEATING, FREEZES, THROW, AWAY,
  UNLUCKILY, FLOORS, FLOOR133, SEDATIVE, MONTH, TIED, BEDW, FLOOR171,
  SURVIVE, SUBSCRIBE,
  platformY, platformHere, heatAt, hazeAt, appleAt, floorAt,
  MAN_LIE, MAN_LIE_SCALE, MAN_S2, MAN_S4, MAN_S5,
  OLD_S1, OLD_S2, OLD_S4, OLD_S5, OLD_SIT,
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
/** THE MAN (from the original: blue/teal shirt, round glasses — the hero).
 *  Teal jacket #1fa88a + dark pants + black hair + round glasses. */
const MAN_O: Outfit = { jacket: "#1fa88a", pants: "#2a2f3a", boots: "#1a1a20", hat: "hair", hair: "#1a1210", skin: "#f5c9a0", buttons: "#d9dde0", glasses: true };
/** THE OLD MAN (from the original: grey clothes, white beard + moustache, white hair). */
const OLD_O: Outfit = { jacket: "#8a8f96", pants: "#5a5e66", boots: "#3a3a40", hat: "hair", hair: "#f2f2f2", skin: "#e8c39a", buttons: "#d9dde0", moustache: "#f2f2f2", beard: "#f2f2f2" };
/** cutaway eaters on the upper floors: plain grey prisoners. */
const EATER_O = (k: number): Outfit => townsfolk(40 + k);

/** the man. `lie` draws him horizontal (roll +90 deg, head toward -x) on the bed;
 *  `sit` is unused for the man. `side` draws the profile. */
const man = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, y: number, z: number, lie = false, side = false, mirror = false) => {
  const swaps = [GREEN / FPS, ABOVE / FPS, APPLE / FPS, FREEZES / FPS, THROW / FPS, UNLUCKILY / FPS, FLOORS / FPS, SEDATIVE / FPS, TIED / FPS, SURVIVE / FPS, CTA / FPS];
  const i = 2800;
  if (lie) {
    out.places.push(person(cam, { i, o: MAN_O, okey: "manLie" }, x, y, z, { side: false, mirror: false },
      { mode: "stand", expr, blink: lidAt(t, i, swaps), phase: fq(f) / 66.7 + 1.11 }, {}, MAN_LIE_SCALE, Math.PI / 2));
    return;
  }
  if (side) {
    out.places.push(person(cam, { i, o: MAN_O, okey: "manS" }, x, 0, z, { side: true, mirror },
      {}, { mode: "stand", expr, blink: lidAt(t, i, swaps), phase: fq(f) / 66.7 + 1.11 }));
  } else {
    out.places.push(person(cam, { i, o: MAN_O, okey: "man" }, x, 0, z, { side: false, mirror: false },
      { mode: "stand", expr, blink: lidAt(t, i, swaps), phase: fq(f) / 66.7 + 1.11 }, {}));
  }
  blob(out, x, 0, z);
};
/** the old man. `sit` = seated on the floor (front "sit" mode); `point` = side
 *  view, "push" mode with the hand driven down toward the floor hole. */
const oldMan = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, z: number, sit = false, point = false) => {
  const swaps = [DEVOURED / FPS, HEATING / FPS, FLOORS / FPS, FLOOR133 / FPS, SEDATIVE / FPS, MONTH / FPS, CTA / FPS];
  const i = 2801;
  if (sit) {
    out.places.push(person(cam, { i, o: OLD_O, okey: "oldSit" }, x, 0, z, { side: false, mirror: false },
      { mode: "sit", expr, blink: lidAt(t, i, swaps), phase: fq(f) / 66.7 + 2.03 }, {}));
    blob(out, x, 0, z);
    return;
  }
  if (point) {
    // side profile, arm pushed down-forward toward the hole below (S5 "133")
    out.places.push(person(cam, { i, o: OLD_O, okey: "oldP" }, x, 0, z, { side: true, mirror: false },
      {}, { mode: "push", pose: 1, hand: [350, 920], expr, blink: lidAt(t, i, swaps), phase: fq(f) / 66.7 + 2.03 }));
    blob(out, x, 0, z);
    return;
  }
  out.places.push(person(cam, { i, o: OLD_O, okey: "old" }, x, 0, z, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, i, swaps), phase: fq(f) / 66.7 + 2.03 }, {}));
  blob(out, x, 0, z);
};
/** one cutaway eater on an upper floor (S3 cutaway only). */
const eater = (cam: CamInfo, t: number, f: number, out: Stage, k: number, x: number, y: number, z: number) => {
  const i = 2870 + k;
  out.places.push(person(cam, { i, o: EATER_O(k), okey: `eater${k}` }, x, y, z, { side: false, mirror: false },
    { mode: "stand", expr: "lick", blink: lidAt(t, i, [TODAY / FPS, CTA / FPS]), phase: fq(f) / 66.7 + ((2870 + k) % 7) * 0.37 }, {}));
};

// ---------------- fx cards ----------------
/** the HERO APPLE: red, round, smooth — must read instantly (SCRIPT.md). */
const drawApple = (p: Pen) => {
  p.ell(150, 165, 62, 58, "#d81f2a", 6); // body
  p.ell(150, 150, 40, 26, "#e8454d", 0); // lit top
  p.ell(128, 138, 16, 10, "#ff9aa0", 0); // highlight
  p.stroke([[150, 108], [150, 82]], 7, "#5a3a1a"); // stem
  p.ell(168, 92, 22, 10, "#3f8a3a", 4); // leaf
};
/** a piece of food held to the old man's mouth while he devours (S2/S3). */
const drawMorsel = (p: Pen) => {
  p.ell(150, 165, 46, 34, "#c98a4a", 5); // bread chunk
  p.ell(150, 150, 30, 16, "#e8c98f", 0);
  p.dot(130, 160, 4, "#8a5a2a"); p.dot(165, 170, 4, "#8a5a2a"); p.dot(150, 175, 3, "#8a5a2a");
};
/** ropes across the tied man (S6 morning + S7): three tan bands + knots. */
const drawRopes = (p: Pen) => {
  for (const y of [330, 480, 640]) {
    p.stroke([[20, y], [580, y]], 26, "#c8a86a");
    p.stroke([[20, y], [580, y]], 20, "#e0c088");
    p.ell(300, y, 22, 18, "#a8823f", 4); // knot
  }
  p.stroke([[60, 300], [60, 680]], 10, "#c8a86a");
  p.stroke([[540, 300], [540, 680]], 10, "#c8a86a");
};
/** heat shimmer + steam over the cell (S4, heatAt > 0): wavy translucent columns. */
const heatFx = (f: number, out: Stage, x: number, z: number) => {
  const h = heatAt(f);
  if (h <= 0.01) return;
  const qf = Math.floor(f / 3);
  out.fx.push({
    key: `heat${Math.round(h * 10)}_${qf % 4}`, cw: 300, ch: 300,
    draw: (p) => {
      for (let i = 0; i < 5; i++) {
        const cx = 40 + i * 55, a = (0.10 + 0.05 * ((i + qf) % 3)) * h;
        p.ell(cx, 150, 26, 110, `rgba(255,140,50,${a.toFixed(2)})`, 0);
        p.ell(cx, 90, 18, 60, `rgba(255,200,120,${(a * 0.8).toFixed(2)})`, 0);
      }
    },
    x, y: 1.1, z, w: 2.2, h: 2.4, soft: true,
  });
};
/** sedative haze (S6 night): a big greenish translucent cloud over the cell. */
const hazeFx = (f: number, out: Stage) => {
  const h = hazeAt(f);
  if (h <= 0.01) return;
  out.fx.push({
    key: `haze${Math.round(h * 10)}`, cw: 300, ch: 300,
    draw: (p) => {
      p.ell(150, 150, 140, 120, `rgba(120,200,130,${(0.22 * h).toFixed(2)})`, 0);
      p.ell(110, 130, 70, 60, `rgba(160,230,160,${(0.18 * h).toFixed(2)})`, 0);
      p.ell(200, 180, 80, 60, `rgba(90,180,110,${(0.16 * h).toFixed(2)})`, 0);
      for (let i = 0; i < 8; i++) {
        const px = 50 + hh(i, 3) * 200, py = 50 + hh(i, 7) * 200;
        p.dot(px, py, 3 + hh(i, 11) * 3, `rgba(200,255,200,${(0.5 * h).toFixed(2)})`);
      }
    },
    x: 0, y: 1.4, z: -0.5, w: 4.5, h: 2.6, soft: true,
  });
};
/** apple fx: follows appleAt(f) — on the platform, to the chest, thrown. */
const appleFx = (f: number, out: Stage) => {
  const a = appleAt(f);
  if (!a.visible) return;
  out.fx.push({
    key: "apple", cw: 300, ch: 300, draw: drawApple,
    x: a.x, y: a.y, z: a.z, w: 0.34, h: 0.34, soft: false,
  });
};
/** morsel at the old man's mouth while he eats (S2 f351-500, S3 f500-560). */
const eatFx = (f: number, out: Stage) => {
  if (f < DEVOURED || f >= 560) return;
  const at = oldAt(f);
  // old man faces the camera (front view): mouth ~1.62 m up, slightly forward
  out.fx.push({
    key: `morsel${Math.floor(f / 6) % 3}`, cw: 300, ch: 300, draw: drawMorsel,
    x: at.x + 0.05, y: 1.58, z: at.z + 0.28, w: 0.3, h: 0.3, soft: false,
  });
};
/** ropes across the lying man (S6 morning f1652+ and S7). */
const ropesFx = (f: number, out: Stage) => {
  if (f < MONTH) return;
  // the lying body runs along x from -2.59 (head) to -0.7 (feet) at y 0.55,
  // z -2.0; the card faces the camera (+z) and spans the torso.
  out.fx.push({
    key: "ropes", cw: 600, ch: 300, draw: drawRopes,
    x: -1.65, y: 0.62, z: -1.85, w: 1.9, h: 0.95, soft: false,
  });
};

export const stage = (id: number, t: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  LNAME = lightAt(f);
  findSun(cam, SUN);
  void smooth;
  const m = manAt(f);
  const o = oldAt(f);
  switch (id) {
    case 1: { // HOOK: man wakes on the bed (shock), old man stares close by
      // v82-audit: shock while waking, then dazed as he takes it in (f120+);
      // one expression never held >4 s. Old man: stern stare throughout.
      man(cam, t, f, out, f < 120 ? "shock" : "dazed", m.x, m.y, m.z, true);
      oldMan(cam, t, f, out, "stern", o.x, o.z);
      break;
    }
    case 2: { // WIDE: platform descends, old man devours, man disgusted
      man(cam, t, f, out, f < 351 ? "shock" : "nervous", m.x, m.y, m.z);
      oldMan(cam, t, f, out, f < DEVOURED ? "neutral" : "lick", o.x, o.z);
      eatFx(f, out);
      appleFx(f, out);
      break;
    }
    case 3: { // MACRO leftovers (f500-560) + CUTAWAY shaft "48" (f560-700) + look up (f700-745)
      if (f >= 560 && f < 700) {
        // cutaway: eaters on the floors above, seen from the shaft camera
        STACK_EATERS.forEach(([x, y, z], k) => eater(cam, t, f, out, k, x, y, z));
      } else if (f < 560) {
        man(cam, t, f, out, "nervous", m.x, m.y, m.z);
        oldMan(cam, t, f, out, "lick", o.x, o.z);
        eatFx(f, out);
      } else {
        // man looks up at the ceiling hole — he understood
        man(cam, t, f, out, "shock", m.x, m.y, m.z);
        oldMan(cam, t, f, out, "neutral", o.x, o.z);
      }
      appleFx(f, out);
      break;
    }
    case 4: { // MEDIUM: apple to the jacket, platform sinks, HEAT, apple thrown
      // nervous (heat + sweat) from f830; stern while hiding the apple (f745-785)
      man(cam, t, f, out, f < 830 ? "stern" : "nervous", m.x, m.y, m.z);
      oldMan(cam, t, f, out, f < 1012 ? "stern" : "neutral", o.x, o.z);
      appleFx(f, out);
      heatFx(f, out, 0, -0.5);
      break;
    }
    case 5: { // MEDIUM: platform returns, man refuses, old man points DOWN ("133")
      man(cam, t, f, out, f < FLOORS ? "stern" : "nervous", m.x, m.y, m.z);
      oldMan(cam, t, f, out, f < FLOORS ? "neutral" : "stern", o.x, o.z, false, f >= FLOORS);
      appleFx(f, out);
      break;
    }
    case 6: { // NIGHT: sedative haze, old man smells the air; morning: man TIED
      if (f < MONTH) {
        // night: man asleep on the bed (dazed, eyes mostly shut), old man
        // sitting on the floor, sniffing the strange air
        man(cam, t, f, out, "dazed", m.x, m.y, m.z, true);
        oldMan(cam, t, f, out, "nervous", o.x, o.z, true);
        hazeFx(f, out);
      } else {
        // morning: man wakes TIED to the bed (shock), old man sits, resigned
        man(cam, t, f, out, f < 1745 ? "shock" : "pained", m.x, m.y, m.z, true);
        oldMan(cam, t, f, out, "neutral", o.x, o.z, true);
        ropesFx(f, out);
      }
      break;
    }
    case 7: { // FINALE: CU man tied on the bed stares at the camera
      // pained (floor 171, no food) -> shock at the question -> smile at the CTA
      man(cam, t, f, out, f < SURVIVE ? "pained" : f < SUBSCRIBE ? "shock" : "smile", m.x, m.y, m.z, true);
      ropesFx(f, out);
      break;
    }
    default: break;
  }
  return out;
};

export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
