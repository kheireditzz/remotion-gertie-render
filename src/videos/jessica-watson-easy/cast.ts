// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for Jessica Watson.
// Jessica Watson, 16, sailing solo around the world (18 Oct 2009 – 15 May 2010):
// the Sydney west-quay crowd seeing her off, the Sydney east-quay crowd welcoming
// her home, and the school kids of the explanation cutaway (a whole school year).
// Cards live on the NOINK layer so the world ink pass never outlines their quads.
// Every crowd is 8-12 people, never one lonely figure (Kondo 1 Des 2026) — except
// the deliberate solitude beat: Jessica ALONE on the open sea (she IS alone — that
// is the story).
// KUALITAS REFERENSI — VIDEO ES PUTER: characters are BIG in frame (medium/close-up
// dominant, 60-70% of frame height) — the cameras in story.ts sit close for that; the
// cast here keeps everyone whole and readable at those distances.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, townsfolk, KID, fxNote, fxBurst, fxStars, fxShadow, fxContact,
  Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import {
  FPS, D0, SHOTS, smooth, clamp01, V3,
  FLIPPED, BECAUSE, ON, SYDNEY1, CARGO, SNAPPED, FIXED, MILES1, CAPE, WAVES,
  KNOTS, ATLANTIC, ROLLED, ONCE, FOUR, RIGHTED, LUCKILY, UNLUCKILY,
  SO, SCHOOL, BOAT, MAY, SYDNEY2, CHEERED, MILES2, ONCE2, SO2,
  REMEMBER, WAIT,
  YACHT_START, YACHT_HOME, CARGO_POS, QUAY_TOP,
  yachtAt, jessicaPose, yachtRoll, mastAngle,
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
  scale?: number; mirror?: boolean; yaw?: number; roll?: number; size?: [number, number, number];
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
let LNAME: "day" | "golden" | "night" | "silver" | "storm" = "day";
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
    s += Math.round(15 + 54 * hh(i * 31 + n, 13));
  }
  return 0;
};
const fkey = (o: object) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? q(v) : v));

type Who = { i: number; o: Outfit; okey: string };
const person = (cam: CamInfo, who: Who, x: number, y: number, z: number, view: { side: boolean; mirror: boolean }, fo: FrontOpts, so: SideOpts, scale = 1): Place & { tierKey: string } => {
  const d = cam.pos.distanceTo(tmp.set(x, y + 1.2, z)) / scale;
  const [w, h, k] = tier(d);
  const mirror = view.side && view.mirror, light = light2D(cam, mirror), seed = seedOf(who.i);
  const f2: FrontOpts = { ...fo, light, seed }, s2: SideOpts = { ...so, light, seed };
  const key = view.side ? `S|${who.okey}|${fkey(s2)}` : `F|${who.okey}|${fkey(f2)}`;
  return {
    key, x, y, z, scale, mirror, tierKey: `${w}`,
    draw: (p) => (view.side ? bodySide(p, who.o, s2) : bodyFront(p, who.o, f2)),
    size: [w, h, k],
  };
};

const CONTACT: Record<"day" | "golden" | "night" | "silver" | "storm", [number, number, number]> = {
  day: [0.2, 0.21, 0.33], golden: [0.24, 0.2, 0.33], night: [0.12, 0.12, 0.2], silver: [0.16, 0.16, 0.26], storm: [0.16, 0.16, 0.22],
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
/** Jessica Watson, 16, solo sailor: PINK jacket (to match Ella's Pink Lady),
 *  dark navy pants, blonde hair, no hat — her pink jacket is her signature. */
const JESSICA_O: Outfit = { jacket: "#e86a9a", pants: "#2f4a6a", boots: "#5a3b2a", hair: "#e8c860", skin: "#f5c9a0" };
/** the Sydney crowds + the school kids: townsfolk in varied outfits */
const WALKER = (v: number) => townsfolk(v);
/** the deck of Ella's Pink Lady: Jessica's feet stand here (yacht deck top) */
const DECK_Y = 0.85;

/** the Sydney west-quay crowd: 8 people on the quay seeing her off */
const WEST_CROWD: [number, number][] = [[-46, -12], [-47, -6], [-45, 0], [-47, 5], [-46, 10], [-48, -2], [-45, 8], [-47, -10]];
/** the Sydney east-quay crowd: 12 people on the quay welcoming her home */
const EAST_CROWD: [number, number][] = [[46, -8], [48, -3], [50, 2], [47, 6], [52, -6], [54, 0], [49, 9], [56, -2], [44, 4], [58, 8], [52, 10], [60, -6]];
/** the school kids: 9 kids in the yard, walking into school (S6a cutaway).
 *  QA 4 Des: the yard moved SOUTH (z 30..38, in front of the school) — the
 *  kids move with it (were z 23..27, behind the building, invisible). */
const SCHOOL_KIDS: [number, number][] = [[6, 31], [8, 34], [10, 32], [12, 35], [14, 31], [16, 34], [18, 32], [20, 35], [22, 33]];

/** one west-quay well-wisher, front-facing, waving her off */
const westWatcher = (cam: CamInfo, t: number, f: number, out: Stage, k: number, x: number, z: number, expr: Expr, wave = 0) => {
  const i = 2501 + k;
  out.places.push(person(cam, { i, o: WALKER(k), okey: `west${k}` }, x, QUAY_TOP, z, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, i, [ON / FPS, SYDNEY1 / FPS]), headTilt: -0.08, wave }, {}));
  blob(out, x, QUAY_TOP, z);
};
/** all 8 west-quay well-wishers at once (the departure wide) */
const westCrowd = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, wave = 0) => {
  WEST_CROWD.forEach(([x, z], k) => westWatcher(cam, t, f, out, k, x, z, expr, wave));
};

/** one east-quay welcomer, front-facing, cheering */
const eastWelcomer = (cam: CamInfo, t: number, f: number, out: Stage, k: number, x: number, z: number, expr: Expr, wave = 0) => {
  const i = 2520 + k;
  out.places.push(person(cam, { i, o: WALKER(10 + k), okey: `east${k}` }, x, QUAY_TOP, z, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, i, [SYDNEY2 / FPS, CHEERED / FPS, REMEMBER / FPS]), wave }, {}));
  blob(out, x, QUAY_TOP, z);
};
/** all 12 east-quay welcomers at once */
const eastCrowd = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, wave = 0) => {
  EAST_CROWD.forEach(([x, z], k) => eastWelcomer(cam, t, f, out, k, x, z, expr, wave));
};

/** one school kid marching into school (S6a cutaway) — small scale, walking
 *  forward along the yard (+x), never walking in place */
const schoolKid = (cam: CamInfo, t: number, f: number, out: Stage, k: number, x0: number, z: number) => {
  const i = 2540 + k;
  const x = x0 + ((f - SO) / (BOAT - SO)) * 8;
  out.places.push(person(cam, { i, o: WALKER(30 + k), okey: `kid${k}` }, x, 0.06, z, { side: true, mirror: false },
    { mode: "stand", expr: "neutral", blink: lidAt(t, i) },
    { mode: "march", phase: (t * 0.9 + k * 0.13) % 1, expr: "neutral", blink: lidAt(t, i) }, 0.7));
  blob(out, x, 0.06, z, 0.7);
};
/** all 9 school kids at once */
const schoolKids = (cam: CamInfo, t: number, f: number, out: Stage) => {
  SCHOOL_KIDS.forEach(([x, z], k) => schoolKid(cam, t, f, out, k, x, z));
};

/** Jessica, wherever she is. She stands at the HELM (feet at DECK_Y above the
 *  waterline, x = yacht.x - 3.0 — just forward of the wheel at -3.85, clear of
 *  the cabin and the dodger, so the stern-quarter cameras see her WHOLE).
 *  QA 4 Des: she used to stand at x +0.5 — AT the mast base, INSIDE the cabin
 *  footprint — so only her head showed above the cabin roof and the close-up
 *  cameras looked straight at the mast. Never again.
 *  During the capsizes she CLINGS and rolls WITH the yacht (roll = yachtRoll);
 *  at the harbour return she waves. No ground blob while she is ON the yacht
 *  (a flat blob would float on the sea); on the quay she would get one — she
 *  never stands on the quay in this video. */
const jessica = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, headTilt = 0, wave?: number) => {
  const d = yachtAt(f), pose = jessicaPose(f);
  const swaps = [FLIPPED / FPS, CARGO / FPS, SNAPPED / FPS, ROLLED / FPS, LUCKILY / FPS, UNLUCKILY / FPS, CHEERED / FPS, REMEMBER / FPS];
  const y = d.y + DECK_Y, x = d.x - 3.0;
  if (pose === "cling") {
    // holding on tight as the yacht rolls over — she rolls WITH the boat.
    // The deck point (x -3.0, DECK_Y) rotates about the yacht's X axis with
    // the hull, so her position rotates too (y = DECK_Y*cos, z = DECK_Y*sin)
    // — otherwise she would float at the unrotated deck spot while the boat
    // rolled away under her. At roll PI she is underwater (correct: "she
    // waited underwater until it righted itself").
    const r = yachtRoll(f);
    const p = person(cam, { i: 2500, o: JESSICA_O, okey: "jessica" }, x, d.y + DECK_Y * Math.cos(r), d.z + DECK_Y * Math.sin(r), { side: false, mirror: false },
      { mode: "stand", expr, blink: lidAt(t, 2500, swaps), headTilt: -0.15 }, {});
    out.places.push({ ...p, roll: r });
    return;
  }
  if (pose === "pickup") {
    // bending to pick up the scattered gear in the dark cabin mess
    out.places.push(person(cam, { i: 2500, o: JESSICA_O, okey: "jessica" }, x, y, d.z, { side: false, mirror: false },
      { mode: "stand", expr, blink: lidAt(t, 2500, swaps), headTilt: 0.42 }, {}));
    return;
  }
  out.places.push(person(cam, { i: 2500, o: JESSICA_O, okey: "jessica" }, x, y, d.z, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, 2500, swaps), headTilt, wave }, {}));
};

/** a small burst of stars above Jessica's head when she says "remember Jessica Watson" */
const sparkFx = (f: number, out: Stage, x: number, y: number, z: number) => {
  if (f >= REMEMBER && f < REMEMBER + 18) {
    const u = q((f - REMEMBER) / 18, 30);
    out.fx.push({ key: `stars${u}`, cw: 300, ch: 300, draw: (p) => fxStars(p, u), x, y, z, w: 1.6, h: 1.6 });
  }
};

/** everything with a face in shot `id` at time t (frame f) */
export const stage = (id: number, t: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1];
  LNAME = s.light;
  findSun(cam, SUN);
  void smooth;
  switch (s.crowd) {
    case "hook":
      // S1a is Jessica at the helm BIG on the giant wave; S1b (f>=60) is her
      // determined face, BIG; S1c (f>=150) pulls back: the yacht rolling on
      // the huge wave, spray flying
      if (f < 60) jessica(cam, t, f, out, "stern", -0.1);
      else if (f < 150) jessica(cam, t, f, out, "stern", -0.08);
      else jessica(cam, t, f, out, f >= ROLLED - 2 ? "nervous" : "stern", -0.1);
      break;
    case "setting":
      if (f < CARGO) {
        // the Sydney departure wide: Jessica at the helm at the west quay +
        // the whole crowd behind her on the quay, waving her off
        jessica(cam, t, f, out, "neutral");
        westCrowd(cam, t, f, out, "grin", 1);
      } else {
        // the collision: the giant cargo ship beside her tiny pink yacht,
        // the mast snapped — Jessica shocked at the helm, the crowd gasping
        jessica(cam, t, f, out, f >= SNAPPED - 2 ? "pained" : "nervous", -0.12);
        westCrowd(cam, t, f, out, "nervous");
      }
      break;
    case "action":
      if (f < WAVES) {
        // S3a: the open sea — Jessica sails forward, camera tracking
        jessica(cam, t, f, out, "stern", -0.1);
      } else {
        // S3b: the giant wave towers over her — she is nervous now
        jessica(cam, t, f, out, "nervous", -0.1);
      }
      break;
    case "snap":
      if (f < ROLLED) {
        // S4a: the Atlantic storm — Jessica at the helm, waves towering
        jessica(cam, t, f, out, "nervous", -0.1);
      } else {
        // S4b: the four capsizes — Jessica clinging as the yacht rolls over
        // and rights itself, four times
        jessica(cam, t, f, out, f >= RIGHTED - 2 ? "relief" : "pained", -0.12);
      }
      break;
    case "deadpan":
      if (f < UNLUCKILY) {
        // "Luckily, her yacht rolled back upright every time" — Jessica
        // smiling at the helm, calm sea again
        jessica(cam, t, f, out, f >= LUCKILY - 2 ? "smile" : "relief", -0.08);
      } else {
        // "Unluckily, each roll threw everything across the room" — Jessica
        // on deck at dusk, picking up the scattered gear, pained
        jessica(cam, t, f, out, "pained", 0.42);
      }
      break;
    case "explain":
      if (f < BOAT) {
        // S6a — THE CUTAWAY: the school kids marching into school — a whole
        // school year. No crowd on the sea: the school year is the subject.
        schoolKids(cam, t, f, out);
      } else {
        // S6b: Jessica alone on the calm sea, sailing steadily — she never stops
        jessica(cam, t, f, out, "neutral", -0.1);
      }
      break;
    case "consequence":
      if (f < CHEERED) {
        // S7a: back in Sydney Harbour — Jessica sailing in, the huge crowd
        // cheering on the east quay, hands up
        jessica(cam, t, f, out, "relief", -0.08, 1);
        eastCrowd(cam, t, f, out, "laugh", 1);
      } else {
        // S7b: "thousands cheered her home" — Jessica waving, smiling; the
        // crowd cheering behind her
        jessica(cam, t, f, out, f >= CHEERED - 2 ? "smile" : "relief", -0.08, 1);
        eastCrowd(cam, t, f, out, "laugh", 1);
      }
      break;
    case "callback":
      // echo of the hook in golden light: Jessica waving on the yacht, smiling;
      // her welcomers beside her on the quay, cheering (stars burst at REMEMBER)
      jessica(cam, t, f, out, f >= REMEMBER - 2 ? "smile" : "relief", -0.08, 1);
      eastCrowd(cam, t, f, out, f >= REMEMBER - 2 ? "laugh" : "grin", 1);
      {
        const d = yachtAt(f);
        sparkFx(f, out, d.x, d.y + DECK_Y + 2.4, d.z);
      }
      break;
    default: break;
  }
  void FLIPPED; void BECAUSE; void SYDNEY1; void FIXED; void MILES1; void CAPE;
  void KNOTS; void ATLANTIC; void ONCE; void FOUR; void SCHOOL; void MAY;
  void SYDNEY2; void MILES2; void ONCE2; void SO2; void WAIT;
  void YACHT_START; void YACHT_HOME; void CARGO_POS;
  void viewOf; void fxNote; void fxBurst; void KID; void mastAngle;
  return out;
};
export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
