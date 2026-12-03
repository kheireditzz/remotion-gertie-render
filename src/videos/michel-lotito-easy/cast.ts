// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for Michel Lotito.
// Michel Lotito, "Monsieur Mangetout" (Grenoble, France, 1978-1980): the fairground
// crowd around the stage (front rows + side crowds, 23 people — HARUS BANYAK),
// Lotito himself at his table, walking to the Cessna, bowing, holding the
// Guinness plaque, and waving by the plane skeleton in golden hour.
// Cards live on the NOINK layer so the world ink pass never outlines their quads.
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
  TORE, WHOLE, BECAUSE, ELSE, IN, GRENOBLE, SIXTEEN, EAT, STARTED, BICYCLE,
  TROLLEY, CUT, TINY, OILED, WATER, THEN, CESSNA, FOR, STAGE, PIECE, GONE,
  LUCKILY, TWICE, CUT2, HIM, UNLUCKILY, BANANA, SICK, STAND, SO, DYING, THINK,
  SHREDDER, DISSOLVED, THROUGH, GUINNESS, PLAQUE, ATE2, TOO, BY, EIGHTEEN,
  BICYCLES, FIFTEEN, TROLLEYS, SEVEN, TVS, AIRPLANE, SO2, REMEMBER, LOTITO,
  HUNGRY, NOT,
  STAGE_TOP, TABLE_POS, SHREDDER_POS, PLANE_POS, PILE_POS,
  lotitoAt, lotitoPose, lotitoPhase, planeState,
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
/** Michel Lotito, the stage entertainer: red jacket, black trousers, black
 *  boots, black top hat, dark moustache — "Monsieur Mangetout" on stage. */
const LOTITO_O: Outfit = { jacket: "#c8352c", pants: "#2a2a30", boots: "#1a1a1a", hat: "tophat", moustache: "#2a1a10", hair: "#2a1a10", skin: "#f5c9a0" };
/** the fairground crowd: townsfolk in varied outfits */
const CROWD_O = (v: number) => townsfolk(v);

/** the front crowd: 15 people in two rows facing the stage (z 14 and 17.5) */
const FRONT_CROWD: [number, number][] = [
  [-14, 14], [-10, 14], [-6, 14], [-2, 14], [2, 14], [6, 14], [10, 14], [14, 14],
  [-12, 17.5], [-8, 17.5], [-4, 17.5], [0, 17.5], [4, 17.5], [8, 17.5], [12, 17.5],
];
/** the side crowds: 4 people on each side of the square, watching the stage */
const SIDE_CROWD: [number, number][] = [
  [-21, 9], [-23, 12], [-20, 14], [-24, 8],
  [21, 9], [23, 12], [20, 14], [24, 8],
];

/** one crowd member, front-facing, watching the stage */
const crowdMember = (cam: CamInfo, t: number, f: number, out: Stage, k: number, x: number, z: number, expr: Expr, wave = 0) => {
  const i = 2500 + k;
  out.places.push(person(cam, { i, o: CROWD_O(k), okey: `crowd${k}` }, x, 0.06, z, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, i, [TORE / FPS, GRENOBLE / FPS, CESSNA / FPS, GUINNESS / FPS, LOTITO / FPS]), wave }, {}));
  blob(out, x, 0.06, z);
};
/** the whole fairground crowd at once (23 people — HARUS BANYAK) */
const crowd = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, wave = 0) => {
  [...FRONT_CROWD, ...SIDE_CROWD].forEach(([x, z], k) => crowdMember(cam, t, f, out, k, x, z, expr, wave));
};

/** Lotito, wherever he is. Walking = side-on march, moving FORWARD along his
 *  path (never in place); standing = front-on at the table / centre stage /
 *  by the plane. He gets a contact blob only on solid ground (stage top /
 *  grass), never floating. */
const lotito = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, headTilt = 0, wave?: number) => {
  const d = lotitoAt(f), pose = lotitoPose(f);
  const swaps = [TORE / FPS, BECAUSE / FPS, CESSNA / FPS, LUCKILY / FPS, UNLUCKILY / FPS, GUINNESS / FPS, ATE2 / FPS, REMEMBER / FPS, LOTITO / FPS];
  if (pose === "march") {
    // side-on, walking toward -x (toward the plane); march limbs cycle at
    // ~1.4 Hz to match his brisk stride. Mirror follows the camera side so
    // his profile always faces the direction of travel.
    const mirror = cam.right.x > 0;
    const p = person(cam, { i: 2400, o: LOTITO_O, okey: "lotito" }, d.x, d.y, d.z, { side: true, mirror },
      { mode: "stand", expr, blink: lidAt(t, 2400, swaps), headTilt },
      { mode: "march", phase: lotitoPhase(f), expr, blink: lidAt(t, 2400, swaps) });
    out.places.push(p);
    blob(out, d.x, d.y, d.z);
    return;
  }
  // upright: at the table, centre stage, by the shredder, by the plane.
  // The bow (S2b, f 440-560): a deep forward lean, headTilt 0.35.
  const bow = f >= 440 && f < 560 ? 0.35 : 0;
  out.places.push(person(cam, { i: 2400, o: LOTITO_O, okey: "lotito" }, d.x, d.y, d.z, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, 2400, swaps), headTilt: headTilt + bow, wave }, {}));
  blob(out, d.x, d.y, d.z);
};

/** a small burst of stars above Lotito's head when the crowd remembers his name */
const sparkFx = (f: number, out: Stage, x: number, y: number, z: number) => {
  if (f >= LOTITO && f < LOTITO + 18) {
    const u = q((f - LOTITO) / 18, 30);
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
      // S1a is Lotito BIG at the table, biting the metal strip, the crowd
      // gasping behind him; S1b (f>=60) is his chewing face, BIG; S1c (f>=150)
      // pulls back: Lotito at the table, the Cessna behind him, the crowd
      if (f < 60) { lotito(cam, t, f, out, "stern", -0.1); crowd(cam, t, f, out, "shock"); }
      else if (f < 150) lotito(cam, t, f, out, f >= WHOLE - 2 ? "grin" : "stern", -0.08);
      else { lotito(cam, t, f, out, "stern", -0.1); crowd(cam, t, f, out, "shock"); }
      break;
    case "setting":
      if (f < 440) {
        // the fairground wide: Lotito centre stage + the whole crowd watching
        lotito(cam, t, f, out, "neutral");
        crowd(cam, t, f, out, "neutral");
      } else {
        // he bows as "Monsieur Mangetout" — the crowd applauds
        lotito(cam, t, f, out, "smile", 0, 1);
        crowd(cam, t, f, out, "laugh", 1);
      }
      break;
    case "action":
      if (f < CUT) {
        // S3a: sawing a metal strip at the table, the crowd watching — his body
        // rocks gently with the 2 Hz saw strokes (world.ts slides the 3D saw)
        lotito(cam, t, f, out, "stern", -0.1 + 0.025 * Math.sin((f - STARTED) * 0.419));
        crowd(cam, t, f, out, "neutral");
      } else {
        // S3b: oiling the piece + drinking water, close-up at the table
        lotito(cam, t, f, out, "neutral", -0.08);
        crowd(cam, t, f, out, "neutral");
      }
      break;
    case "snap":
      if (f < CESSNA) {
        // S4a: the walk — Lotito strides toward the plane, the crowd watching
        // from the square (visible at the frame edges as he passes)
        lotito(cam, t, f, out, "stern", -0.1);
        crowd(cam, t, f, out, "neutral");
      } else {
        // S4b: the high-angle plane shot — Lotito arrives beside the Cessna
        // and points at the missing wing
        lotito(cam, t, f, out, f >= GONE - 2 ? "grin" : "stern", -0.1);
        crowd(cam, t, f, out, "shock");
      }
      break;
    case "deadpan":
      if (f < UNLUCKILY) {
        // "Luckily, his stomach lining was twice as thick" — Lotito at the
        // table, hand on his belly, grinning
        lotito(cam, t, f, out, f >= TWICE - 2 ? "grin" : "neutral", -0.08);
        crowd(cam, t, f, out, "neutral");
      } else {
        // "Unluckily, a banana and a boiled egg" — Lotito pained, holding his
        // stomach; the crowd laughs
        lotito(cam, t, f, out, f >= SICK - 2 ? "pained" : "nervous", -0.12);
        crowd(cam, t, f, out, "laugh");
      }
      break;
    case "explain":
      if (f < SHREDDER) {
        // S6a — THE CUTAWAY: the shredder alone on stage, swallowing paper.
        // No people: the machine is the subject.
      } else {
        // S6b: Lotito at the table eating metal steadily, calm
        lotito(cam, t, f, out, "neutral", -0.08);
        crowd(cam, t, f, out, "neutral");
      }
      break;
    case "consequence":
      if (f < ATE2) {
        // S7a: the gold plaque held high, the crowd cheering
        lotito(cam, t, f, out, "smile", -0.08, 1);
        crowd(cam, t, f, out, "laugh", 1);
      } else {
        // S7b: he bites the plaque — the crowd gasps, then laughs
        lotito(cam, t, f, out, f >= TOO - 2 ? "grin" : "stern", -0.08);
        crowd(cam, t, f, out, f >= TOO - 2 ? "laugh" : "shock");
      }
      break;
    case "callback":
      // echo of the hook in golden light: Lotito standing by the plane
      // skeleton, smiling and waving; the crowd cheering behind him
      lotito(cam, t, f, out, f >= LOTITO - 2 ? "smile" : "relief", -0.08, 1);
      crowd(cam, t, f, out, f >= LOTITO - 2 ? "laugh" : "grin", 1);
      {
        const d = lotitoAt(f);
        sparkFx(f, out, d.x, d.y + 2.4, d.z);
      }
      break;
    default: break;
  }
  void TORE; void WHOLE; void BECAUSE; void ELSE; void IN; void GRENOBLE; void SIXTEEN; void EAT; void STARTED; void BICYCLE;
  void TROLLEY; void TINY; void OILED; void WATER; void THEN; void FOR; void STAGE; void PIECE; void GONE;
  void CUT2; void HIM; void BANANA; void STAND; void SO; void DYING; void THINK;
  void DISSOLVED; void THROUGH; void GUINNESS; void PLAQUE; void BY; void EIGHTEEN;
  void BICYCLES; void FIFTEEN; void TROLLEYS; void SEVEN; void TVS; void AIRPLANE; void SO2; void REMEMBER; void HUNGRY; void NOT;
  void STAGE_TOP; void TABLE_POS; void SHREDDER_POS; void PLANE_POS; void PILE_POS;
  void planeState; void D0;
  void viewOf; void fxNote; void fxBurst; void KID;
  return out;
};
export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
