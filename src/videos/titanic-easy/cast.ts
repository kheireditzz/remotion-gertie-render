// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for Titanic.
// Bimo (stickman narrator, blue #2E6BFF) in the crow's nest, at the cutaway and
// by the tray demo; the ship's band playing on the boat deck; passengers in the
// lifeboats. Cards live on the NOINK layer so the world ink pass never outlines
// their quads. Every crowd is 3-7 people, never one lonely figure (Kondo 1 Des
// 2026) — except the deliberate solitude beat: Bimo ALONE in the crow's nest
// (a lookout IS alone up there — that is the story).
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
  SPLIT, MINUTES, UNSINKABLE, TITANIC, SETTING, SIXTEEN, MIDNIGHT, ICEBERG,
  FIVE_C, FIVE, LUCKILY, BAND, UNLUCKILY, SO, TRAY, SPILL, TWO_AM, BROKE,
  FLOOR, DEAD, WRECK, UNSINKABLE2, WORD,
  CROWS_NEST, CUT_X, TRAY_POS, SHIP_DECK, SHIP_LEN, SEABED_Y,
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
/** Bimo, the stickman narrator: blue jacket #2E6BFF, dark trousers, dark hair.
 *  He STAYS a stickman (Kondo 3 Des 2026) — only the SHIP is realistic. */
const BIMO_O: Outfit = { jacket: "#2E6BFF", pants: "#2a2a33", boots: "#1a1a1a", hat: "hair", hair: "#1a1a1a", skin: "#ffe2c2" };
/** the ship's band: dark evening suits, playing on the boat deck */
const BAND_O = (v: number): Outfit => ({ jacket: "#23232e", pants: "#1c1c24", boots: "#0e0e12", hat: "hair", hair: ["#2a2a2a", "#4a3020", "#6a6a6a", "#1a1a1a"][v % 4], skin: SKINS[v % SKINS.length] });
import { SKINS } from "./toon";
/** passengers / lifeboat people: townsfolk in varied outfits */
const WALKER = (v: number) => townsfolk(v);

/** one passenger, front-facing, standing on a deck or sitting in a boat */
const passenger = (cam: CamInfo, t: number, f: number, out: Stage, k: number, x: number, y: number, z: number, expr: Expr, sit = false) => {
  const i = 2400 + k;
  out.places.push(person(cam, { i, o: WALKER(k), okey: `pass${k}` }, x, y, z, { side: false, mirror: false },
    { mode: sit ? "sit" : "stand", expr, blink: lidAt(t, i, [ICEBERG / FPS, FIVE / FPS, LUCKILY / FPS, UNLUCKILY / FPS, BROKE / FPS]) }, {}));
  if (!sit) blob(out, x, y, z);
};

/** Bimo in the crow's nest, side-on, pointing at the iceberg (push mode: his
 *  arm reaches toward the berg, up and to the right of the frame). */
const bimoLookout = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr) => {
  const mirror = cam.right.x < 0;
  const swaps = [ICEBERG / FPS, FIVE_C / FPS];
  out.places.push(person(cam, { i: 2300, o: BIMO_O, okey: "bimo" }, CROWS_NEST[0], CROWS_NEST[1] + 0.25, CROWS_NEST[2] + 0.55, { side: true, mirror },
    { mode: "stand", expr, blink: lidAt(t, 2300, swaps) },
    { mode: "push", pose: 1, hand: [580, 380], expr, blink: lidAt(t, 2300, swaps) }));
};

/** Bimo on the pier, pointing at the cross-section cutaway. */
const bimoAtCutaway = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr) => {
  const mirror = cam.right.x < 0;
  const swaps = [FIVE / FPS];
  out.places.push(person(cam, { i: 2300, o: BIMO_O, okey: "bimo" }, CUT_X - 16, 0.15, 3.2, { side: true, mirror },
    { mode: "stand", expr, blink: lidAt(t, 2300, swaps) },
    { mode: "push", pose: 1, hand: [580, 420], expr, blink: lidAt(t, 2300, swaps) }));
  blob(out, CUT_X - 16, 0.15, 3.2);
};

/** Bimo by the tray table, front-facing, looking down at the tray. */
const bimoAtTray = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr) => {
  out.places.push(person(cam, { i: 2300, o: BIMO_O, okey: "bimo" }, TRAY_POS[0] - 3.4, 0.15, 3.0, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, 2300, [TRAY / FPS]), headTilt: 0.1 }, {}));
  blob(out, TRAY_POS[0] - 3.4, 0.15, 3.0);
};

/** the band: 4 musicians in a row on the boat deck + floating music notes */
const band = (cam: CamInfo, t: number, f: number, out: Stage) => {
  const xs = [-2.4, -0.8, 0.8, 2.4];
  xs.forEach((x, k) => {
    const i = 2320 + k;
    out.places.push(person(cam, { i, o: BAND_O(k), okey: `band${k}` }, x, SHIP_DECK + 2.55, 1.0, { side: false, mirror: false },
      { mode: "stand", expr: "neutral", blink: lidAt(t, i), wave: 0 }, {}));
    blob(out, x, SHIP_DECK + 2.55, 1.0);
  });
  // music notes floating above the band (they play on — that is the story)
  for (let k = 0; k < 3; k++) {
    const u = ((f * 0.01 + k * 0.33) % 1);
    out.fx.push({ key: `note${k}${Math.floor(u * 8)}`, cw: 200, ch: 200, draw: (p) => fxNote(p, k % 3), x: -1.5 + k * 1.5, y: SHIP_DECK + 4.6 + u * 1.2, z: 1.2, w: 0.7, h: 0.7 });
  }
};

/** a lifeboat full of people at the water (boat lowered from davit x=4, z=2.7) */
const boatPeople = (cam: CamInfo, t: number, f: number, out: Stage, bx: number, bz: number, expr: Expr) => {
  for (let k = 0; k < 4; k++) {
    passenger(cam, t, f, out, 50 + k, bx - 0.9 + k * 0.6, 0.55, bz, expr, true);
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
      // S1: the breaking ship, no people — the ship IS the shot
      break;
    case "setting":
      // S2: the proud ship, no people in frame — the ship IS the shot
      break;
    case "action":
      if (f < 700) {
        // S3a: Bimo ALONE in the crow's nest, pointing at the berg — the
        // shout lands at ICEBERG (640f); his face turns to shock just before
        bimoLookout(cam, t, f, out, f >= ICEBERG - 2 ? "shock" : "stern");
      }
      // S3b: the iceberg close-up — no people (the berg IS the shot)
      break;
    case "snap":
      if (f < 1050) {
        // S4a: Bimo on the pier, pointing at the cutaway as the water climbs
        bimoAtCutaway(cam, t, f, out, f >= FIVE_C - 2 ? "shock" : "stern");
      }
      // S4b: close on the flooding compartments — no people (the water IS the shot)
      break;
    case "deadpan":
      if (f < 1300) {
        // S5a: the band plays on the boat deck + passengers on the fore deck
        band(cam, t, f, out);
        passenger(cam, t, f, out, 1, 15, SHIP_DECK + 0.05, 1.4, "nervous");
        passenger(cam, t, f, out, 2, 17.5, SHIP_DECK + 0.05, -1.2, "nervous");
        passenger(cam, t, f, out, 3, 13, SHIP_DECK + 0.05, -1.4, "shock");
        passenger(cam, t, f, out, 4, 19, SHIP_DECK + 0.05, 1.2, "nervous");
      } else {
        // S5b: a lifeboat at the water, full of people, looking back at the ship
        boatPeople(cam, t, f, out, 6, 4.6, "shock");
      }
      break;
    case "explain":
      if (f < 1560) {
        // S6a — THE TRAY: Bimo by the table, watching the water spill cube to cube
        bimoAtTray(cam, t, f, out, "neutral");
      }
      // S6b: close on the spill-over — no people (the water IS the shot)
      break;
    case "consequence":
      if (f < 1930) {
        // S7a: the break — two lifeboats full of people at the water, watching
        boatPeople(cam, t, f, out, 8, 5.2, "shock");
        boatPeople(cam, t, f, out, -6, -5.0, "shock");
      }
      // S7b: the plunge — no people (the sinking ship IS the shot)
      break;
    case "callback":
      // S8: the wreck on the seabed — no people (the wreck IS the shot)
      break;
    default: break;
  }
  void SPLIT; void MINUTES; void UNSINKABLE; void TITANIC; void SETTING; void SIXTEEN; void MIDNIGHT;
  void FIVE; void LUCKILY; void BAND; void UNLUCKILY; void SO; void SPILL; void TWO_AM;
  void FLOOR; void DEAD; void WRECK; void UNSINKABLE2; void WORD; void D0; void SHIP_LEN; void SEABED_Y;
  void viewOf; void fxBurst; void KID;
  return out;
};
export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
