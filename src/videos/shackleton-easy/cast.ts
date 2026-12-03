// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for Shackleton.
// Bimo (stickman narrator, blue #2E6BFF) on the deck, at the ice camp, in the
// James Caird, on the mountain, on the rescue shore; the 28 men of the Endurance
// as a crowd — walking off the ship, camped on the ice, in the lifeboats, waving
// at the rescue. Cards live on the NOINK layer so the world ink pass never outlines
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
  CRUSHED, ALIVE, ENDURANCE, ANTARCTICA, FIST, GROANED, CRACKED, ABANDONED,
  SANK, TWENTYEIGHT, LIFEBOATS, LUCKILY, UNLUCKILY, MILES800, SO, SHED, CAIRD,
  SAILED, WAVES, HOUSES, CROSSED, WHALING, AUGUST, ELEPHANT, ALIVE2, BROUGHT,
  HOME, WORD, walkOffAt, climbAt, cairdAt,
  CROWS_NEST, CAMP_X, SHED_X, SHIP_DECK, SHIP_LEN, MOUNTAIN_X, STATION_X,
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
    { mode: sit ? "sit" : "stand", expr, blink: lidAt(t, i, [FIST / FPS, CRACKED / FPS, LUCKILY / FPS, UNLUCKILY / FPS, SANK / FPS]) }, {}));
  if (!sit) blob(out, x, y, z);
};

/** Bimo on the fore deck, side-on, pointing at the closing pack ice (push mode:
 *  his arm reaches toward the ice, up and to the right of the frame). */
const bimoLookout = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr) => {
  const mirror = cam.right.x < 0;
  const swaps = [FIST / FPS, CRACKED / FPS];
  out.places.push(person(cam, { i: 2300, o: BIMO_O, okey: "bimo" }, 11, SHIP_DECK + 0.25, 1.6, { side: true, mirror },
    { mode: "stand", expr, blink: lidAt(t, 2300, swaps) },
    { mode: "push", pose: 1, hand: [580, 380], expr, blink: lidAt(t, 2300, swaps) }));
};

/** Bimo at the ice camp, side-on, pointing out across the sea toward help. */
const bimoAtCamp = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr) => {
  const mirror = cam.right.x < 0;
  const swaps = [MILES800 / FPS];
  out.places.push(person(cam, { i: 2300, o: BIMO_O, okey: "bimo" }, CAMP_X + 2, 0.75, 4.5, { side: true, mirror },
    { mode: "stand", expr, blink: lidAt(t, 2300, swaps) },
    { mode: "push", pose: 1, hand: [580, 420], expr, blink: lidAt(t, 2300, swaps) }));
  blob(out, CAMP_X + 2, 0.75, 4.5);
};

/** Bimo by the garden shed, front-facing, looking down at the little boat. */
const bimoAtShed = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr) => {
  out.places.push(person(cam, { i: 2300, o: BIMO_O, okey: "bimo" }, SHED_X - 6, 0.75, 4.0, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, 2300, [SHED / FPS]), headTilt: 0.1 }, {}));
  blob(out, SHED_X - 6, 0.75, 4.0);
};

/** the camp crowd: men standing around the tents and boats on the ice */
const campCrowd = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr) => {
  const spots: [number, number, number][] = [
    [CAMP_X - 6, 0.75, 2], [CAMP_X - 3, 0.75, -2], [CAMP_X + 1, 0.75, 5],
    [CAMP_X + 5, 0.75, -4], [CAMP_X + 8, 0.75, 3], [CAMP_X - 1, 0.75, 8],
  ];
  spots.forEach(([x, y, z], k) => passenger(cam, t, f, out, 10 + k, x, y, z, expr));
};

/** the men walking OFF the ship onto the floe (S3c): they ADVANCE along the
 *  gangway as they march — never walking in place (treadmill = bug). */
const walkOff = (cam: CamInfo, t: number, f: number, out: Stage) => {
  const u = walkOffAt(f);
  for (let k = 0; k < 5; k++) {
    const i = 2500 + k;
    const x = 14 + u * (6 + k * 1.6);
    out.places.push(person(cam, { i, o: WALKER(k), okey: `walk${k}` }, x, 0.75, 1.2 + (k % 2) * 1.4, { side: true, mirror: false },
      { mode: "stand", expr: "stern", blink: lidAt(t, i) },
      { mode: "march", phase: (f * 0.03 + k * 0.37) % 1, expr: "stern", blink: lidAt(t, i) }));
    blob(out, x, 0.75, 1.2 + (k % 2) * 1.4);
  }
};

/** the six men of the James Caird, seated in the little boat at sea */
const cairdCrew = (cam: CamInfo, t: number, f: number, out: Stage, cx: number, cy: number, expr: Expr) => {
  for (let k = 0; k < 4; k++) {
    passenger(cam, t, f, out, 60 + k, cx - 0.9 + k * 0.6, cy + 0.35, 0, expr, true);
  }
};

/** the three climbers on the snowy ridge (S7b): they ADVANCE up the slope */
const climbers = (cam: CamInfo, t: number, f: number, out: Stage) => {
  const u = climbAt(f);
  for (let k = 0; k < 3; k++) {
    const i = 2600 + k;
    const x = MOUNTAIN_X + 26 - u * (10 + k * 2.5);
    const y = 6 + u * (9 + k * 1.5);
    out.places.push(person(cam, { i, o: k === 0 ? BIMO_O : WALKER(k), okey: `climb${k}` }, x, y, -6.5 + k * 1.2, { side: true, mirror: false },
      { mode: "stand", expr: "stern", blink: lidAt(t, i) },
      { mode: "march", phase: (f * 0.025 + k * 0.33) % 1, expr: "stern", blink: lidAt(t, i) }));
  }
};

/** the rescued men waving on the shore (S8): a big crowd, arms up */
const rescueCrowd = (cam: CamInfo, t: number, f: number, out: Stage) => {
  for (let k = 0; k < 8; k++) {
    const i = 2700 + k;
    const x = CAMP_X - 4 + (k % 4) * 2.6, z = 2 + Math.floor(k / 4) * 2; // QA 3 Des: z=6/8.4 put the men INSIDE the steamer's footprint (ship z 7.7-12.3) — now in front of the hull, facing the -z cameras
    out.places.push(person(cam, { i, o: WALKER(k), okey: `rescue${k}` }, x, 0.75, z, { side: false, mirror: false },
      { mode: "stand", expr: "laugh", blink: lidAt(t, i, [ALIVE2 / FPS]), wave: 1 }, {}));
    blob(out, x, 0.75, z);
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
      // S1: the ship being crushed by the ice, no people — the ship IS the shot
      break;
    case "setting":
      // S2: the proud ship in the ice, no people in frame — the ship IS the shot
      break;
    case "action":
      if (f < 700) {
        // S3a: Bimo on the fore deck, pointing at the closing ice — the fist
        // lands at FIST (602f); his face turns to shock just before
        bimoLookout(cam, t, f, out, f >= FIST - 2 ? "shock" : "stern");
      } else if (f < 900) {
        // S3b: the ice closing in — no people (the ice IS the shot)
      } else {
        // S3c: the men walk OFF the ship onto the floe, advancing as they march
        walkOff(cam, t, f, out);
      }
      break;
    case "snap":
      if (f < 1120) {
        // S4a: the stern going under — men on the floe watching, shocked
        for (let k = 0; k < 4; k++) passenger(cam, t, f, out, 30 + k, 18 + k * 2.4, 0.75, 6 + (k % 2) * 2, "shock");
      }
      // S4b: close on the stern sliding under — no people (the ship IS the shot)
      break;
    case "deadpan":
      if (f < 1340) {
        // S5a: the camp — tents, crates, crowd, 3 lifeboats
        campCrowd(cam, t, f, out, f >= UNLUCKILY - 2 ? "nervous" : "neutral");
        for (let k = 0; k < 3; k++) passenger(cam, t, f, out, 40 + k, CAMP_X - 8 + k * 1.1, 0.9, 3, "neutral", true);
      } else {
        // S5b: Bimo pointing out across the sea toward the 800 miles of help
        bimoAtCamp(cam, t, f, out, "stern");
        campCrowd(cam, t, f, out, "nervous");
      }
      break;
    case "explain":
      if (f < 1620) {
        // S6a — THE SHED: Bimo by the garden shed, the little boat beside it
        bimoAtShed(cam, t, f, out, "neutral");
      } else {
        // S6b: the James Caird at sea — Bimo + crew seated in the little boat
        // (QA 3 Des: the crew sat at a FIXED x=-58 while the boat sails -45 -> -72,
        // so the men floated on the water metres from the empty boat — they now
        // ride the boat: cx + cy follow cairdAt(f), bob included)
        cairdCrew(cam, t, f, out, cairdAt(f).x, cairdAt(f).y + 0.35, "stern");
      }
      break;
    case "consequence":
      if (f < 1960) {
        // S7a: giant waves over the little boat — the crew holds on
        // (crew rides the boat — see S6b note)
        cairdCrew(cam, t, f, out, cairdAt(f).x, cairdAt(f).y + 0.35, "shock");
      } else {
        // S7b: the mountain climb — three men advancing up the ridge
        climbers(cam, t, f, out);
      }
      break;
    case "callback":
      // S8: the rescue — the steamer + the whole crowd waving on the shore
      rescueCrowd(cam, t, f, out);
      break;
    default: break;
  }
  void CRUSHED; void ALIVE; void ENDURANCE; void ANTARCTICA; void GROANED; void ABANDONED;
  void SANK; void TWENTYEIGHT; void LIFEBOATS; void LUCKILY; void UNLUCKILY; void MILES800;
  void SO; void SHED; void CAIRD; void SAILED; void WAVES; void HOUSES; void CROSSED;
  void WHALING; void AUGUST; void ELEPHANT; void ALIVE2; void BROUGHT; void HOME; void WORD;
  void D0; void SHIP_LEN; void MOUNTAIN_X; void STATION_X;
  void viewOf; void fxBurst; void KID;
  return out;
};
export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
