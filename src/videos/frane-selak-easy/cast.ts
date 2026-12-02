// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for Frane Selak.
// Frane Selak, the Croatian music teacher who cheated death seven times (1962-1996)
// and won the lottery in 2003: his friends, fellow villagers, train passengers,
// riverbank onlookers, Zagreb pedestrians, and his family in the garden.
// Cards live on the NOINK layer so the world ink pass never outlines their quads.
// Every crowd is 3-4 people, never one lonely figure (Kondo 1 Des 2026) — except the
// deliberate solitude beats: Frane alone when the bus knocks him down (S4c, the
// pedestrians are metres away) and alone on the cliff with the tree (S4d), and the
// clean explanation cutaway (S6a, the big coin in the sky is the subject).
// KUALITAS REFERENSI — VIDEO ES PUTER: characters are BIG in frame (medium/close-up
// dominant, 60-70% of frame height) — the cameras in story.ts sit close for that; the
// cast here keeps everyone whole and readable at those distances.
// NOTE (3 Des 2026): the voice is being re-recorded (TTS defect in S3); the frame
// constants below come from story.ts and will be re-timed when the new words.json
// lands — this file only ever references them by NAME, never by literal frame.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, townsfolk, KID, fxBurst, fxStars, fxShadow, fxContact,
  Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import {
  FPS, D0, SHOTS, smooth, clamp01, V3,
  HE, FELL, PLANE, LANDED, HAYSTACK_W, SMILING, HIS, FRANE, SELAK, MUSIC,
  TEACHER, DEATH, KEPT, BECAUSE, LUCK, LOVED, HIM, IN1962, TRAIN_W, SARAJEVO,
  JUMPED, TRACKS, PLUNGED, ICY, RIVER_W, SEVENTEEN, DROWNED, FRANE2, SWAM,
  ASHORE, ARM, BROKEN, FREEZING, AYEAR, LATER, FLEW, DOOR, TORE, OPEN, SUCKED,
  OUT, PLANECRASH, CRASHED, KILLING, NINETEEN, WOKE, HOSPITAL, SAVED, HAYSTACK2,
  THEN1966, BUS_W, SKIDDED, RIVER2, FOUR, DROWNED2, SWAMOUT, BARELY, SCRATCHED,
  CARS, FIRE, Y1970, THEN1973, Y1973, FLAMES, VENTS, Y1995, BUS2, KNOCKED, DOWN,
  Y1996, DODGED, TRUCK_W, JUMPED_W, CAR_W, WATCHED, PLUNGE, FEET, CLINGING, TREE_W,
  LUCKILY, SURVIVED, SEVEN, DISASTERS, UNLUCKILY, FRIENDS, STOPPED, CARS2, HIM2,
  SO, LUCKIEST, ALIVE, UNLUCKIEST, HONESTLY, RECORD, PROVED, CRASH, FLIP, COIN,
  TWENTY, HEADS, IMPOSSIBLE, YET, BILLION, PEOPLE, SOMEBODYS, STREAK, HAPPEN,
  THEN2003, LUCK2, PAID, BACK, WON, LOTTERY, MILLION, DOLLARS, BOUGHT, HOUSE_W,
  BOAT_W, GAVE, AWAY, DIED, Y2016, EIGHTYSEVEN, BED, OLDAGE, DISASTER, ESCAPED,
  UNLUCKIEST2, LUCKIEST2, YOU, DECIDE,
  FRANE_HAY, FRANE_RIVER, FRANE_BUS, FRANE_CITY, FRANE_SQUARE, FRANE_COIN, FRANE_GARDEN,
  franeRunAt, franeWalkAt, franeJumpAt, franeFallAt, stepBackAt,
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
/** Frane Selak, music teacher: teal-blue jacket, grey trousers, brown shoes,
 *  flat cap, moustache — one recognisable silhouette in every shot. */
const FRANE_O: Outfit = { jacket: "#2f5f8a", pants: "#3b3f52", boots: "#4a3426", hat: "cap", cap: "#2f5f8a", moustache: "#3a2a1a", hair: "#3a2a1a", skin: "#ffe2c2" };
/** Old Frane (S8, 87 years old): the same jacket, grey hair + grey moustache, grey cap. */
const FRANE_OLD_O: Outfit = { jacket: "#2f5f8a", pants: "#3b3f52", boots: "#4a3426", hat: "cap", cap: "#5a5a5a", moustache: "#b8b8b8", hair: "#b8b8b8", skin: "#ffe2c2" };
/** his friends, three outfits so each reads as a different person */
const FRIEND1_O: Outfit = { jacket: "#8a6a3a", pants: "#3b3f52", boots: "#4a3426", hat: "cap", cap: "#8a6a3a", hair: "#2a1a10", skin: "#ecd0b6" };
const FRIEND2_O: Outfit = { jacket: "#4a6a8a", pants: "#4a3a2a", boots: "#4a3426", hat: "hair", hair: "#1a120a", skin: "#f5c9a0" };
const FRIEND3_O: Outfit = { jacket: "#5d7a3a", pants: "#3b3f52", boots: "#4a3426", hat: "cap", cap: "#5d7a3a", moustache: "#4a3426", hair: "#3a2a1a", skin: "#e8b88a" };
const WALKER = (v: number) => townsfolk(v);

/** Frane, front-facing, at a given position */
const frane = (cam: CamInfo, t: number, f: number, out: Stage, pos: V3, expr: Expr, prop: FrontOpts["prop"] = null, headTilt = 0, mode: FrontOpts["mode"] = "stand", wave?: number, old = false) => {
  const o = old ? FRANE_OLD_O : FRANE_O, key = old ? "franeOld" : "frane", i = old ? 3201 : 3200;
  out.places.push(person(cam, { i, o, okey: key }, pos[0], pos[1], pos[2], { side: false, mirror: false },
    { mode, expr, prop, wave, blink: lidAt(t, i, [PLUNGED / FPS, CRASHED / FPS, KNOCKED / FPS, PLUNGE / FPS, LUCKILY / FPS, UNLUCKILY / FPS, UNLUCKIEST2 / FPS]), headTilt }, {}));
  if (pos[1] > -0.2) blob(out, pos[0], D0, pos[2]);
};
/** one friend / villager, front-facing */
const friend = (cam: CamInfo, t: number, f: number, out: Stage, k: number, x: number, z: number, expr: Expr, y = D0) => {
  const outfits: [Outfit, string][] = [[FRIEND1_O, "friend1"], [FRIEND2_O, "friend2"], [FRIEND3_O, "friend3"]];
  const [o, key] = outfits[k % 3], i = 3202 + (k % 3);
  out.places.push(person(cam, { i, o, okey: key }, x, y, z, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, i, [PLUNGED / FPS, KNOCKED / FPS, UNLUCKILY / FPS]) }, {}));
  if (y > -0.2) blob(out, x, D0, z);
};
/** one villager (townsfolk outfit), front-facing */
const villager = (cam: CamInfo, t: number, f: number, out: Stage, v: number, x: number, z: number, expr: Expr, y = D0) => {
  const i = 3210 + v;
  out.places.push(person(cam, { i, o: WALKER(v), okey: `vil${v}` }, x, y, z, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, i) }, {}));
  if (y > -0.2) blob(out, x, D0, z);
};

/** Frane walks FORWARD through the hayfield in S1c — no treadmill */
const walkField = (cam: CamInfo, t: number, f: number, out: Stage) => {
  const p = franeWalkAt(f);
  const mirror = cam.right.x < 0; // walking +x: mirror when the walk direction is camera-left
  out.places.push(person(cam, { i: 3200, o: FRANE_O, okey: "frane" }, p.x, D0, p.z, { side: p.moving, mirror },
    { mode: "stand", expr: "smile", blink: lidAt(t, 3200) },
    { mode: "march", phase: (t * 1.6) % 1, expr: "smile", blink: lidAt(t, 3200) }));
  blob(out, p.x, D0, p.z);
};

/** Frane runs FORWARD away from a burning car (S4a/S4b) — no treadmill */
const runAway = (cam: CamInfo, t: number, f: number, out: Stage, k: number) => {
  const p = franeRunAt(f, k);
  const mirror = cam.right.x < 0;
  out.places.push(person(cam, { i: 3200, o: FRANE_O, okey: "frane" }, p.x, D0, p.z, { side: p.moving, mirror },
    { mode: "stand", expr: "shock", blink: lidAt(t, 3200) },
    { mode: "march", phase: (t * 2.2) % 1, expr: "shock", blink: lidAt(t, 3200) }));
  blob(out, p.x, D0, p.z);
};

/** a small burst of stars/sparks above Frane's head when disaster strikes him */
const sparkFx = (f: number, out: Stage, x: number, y: number, z: number) => {
  const hits = [KNOCKED, PLUNGE];
  for (const h of hits) {
    if (f >= h && f < h + 18) {
      const u = q((f - h) / 18, 30);
      out.fx.push({ key: `stars${u}`, cw: 300, ch: 300, draw: (p) => fxStars(p, u), x, y, z, w: 1.6, h: 1.6 });
      break;
    }
  }
};

/** a golden coin burst around Frane when he wins the lottery (S7a) */
const coinBurstFx = (f: number, out: Stage, x: number, y: number, z: number) => {
  if (f >= LOTTERY && f < LOTTERY + 30) {
    const u = q((f - LOTTERY) / 30, 30);
    out.fx.push({ key: `burst${u}`, cw: 500, ch: 500, draw: (p) => fxBurst(p, u, "#ffd94a", 12, 40, 230), x, y, z, w: 3.2, h: 3.2 });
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
      if (f < 68) {
        // S1a: Frane TUMBLING in the sky from frame 0 — BIG, arms up, rolling.
        // The plane is a small world prop above him.
        const p = { x: 0, y: 11.5, z: -4 };
        const pl = person(cam, { i: 3200, o: FRANE_O, okey: "frane" }, p.x, p.y, p.z, { side: false, mirror: false },
          { mode: "fall", expr: "shock", blink: lidAt(t, 3200) }, {});
        pl.roll = f * 0.12;
        out.places.push(pl);
      } else if (f < 165) {
        // S1b: Frane sitting up in the big haystack — dazed, then smiling at "smiling."
        // (No villagers here: the close-up frustum is too narrow for anyone
        // beside Frane — villagers placed at the sides sit behind the camera.)
        frane(cam, t, f, out, [FRANE_HAY[0], 1.55, FRANE_HAY[2]], f >= SMILING - 2 ? "smile" : "dazed", null, -0.08, "sit");
      } else {
        // S1c: Frane walks FORWARD through the field, smiling — feet stepping
        // while the body travels, no treadmill; villagers watch from the edge
        walkField(cam, t, f, out);
        villager(cam, t, f, out, 1, -2, -1.5, "smile");
        villager(cam, t, f, out, 5, 2, -1.5, "smile");
      }
      break;
    case "setting":
      if (f < 395) {
        // S2a: the train on the riverside track. Frane stands at the trackside
        // with two passengers, watching the train — shocked as it jumps the track
        frane(cam, t, f, out, [-14, 0, -31], f >= JUMPED - 2 ? "shock" : "neutral", null, -0.1);
        villager(cam, t, f, out, 2, -13, -29.5, f >= JUMPED - 2 ? "shock" : "neutral");
        villager(cam, t, f, out, 6, -10.5, -30, f >= JUMPED - 2 ? "shock" : "neutral");
      } else {
        // S2b: Frane swimming ashore — waist-deep in the icy river, bobbing,
        // arm broken, freezing; two onlookers on the bank, shocked
        const bob = Math.sin(f * 0.15) * 0.08;
        out.places.push(person(cam, { i: 3200, o: FRANE_O, okey: "frane" }, FRANE_RIVER[0], -0.55 + bob, FRANE_RIVER[2], { side: false, mirror: false },
          { mode: "stand", expr: "pained", wave: 1, blink: lidAt(t, 3200) }, {}));
        villager(cam, t, f, out, 1, 2, -30, "shock");
        villager(cam, t, f, out, 4, 5, -32, "shock");
      }
      break;
    case "action":
      if (f < 700) {
        // S3a: the plane in the sky. Frane is inside it until the door tears
        // open — then he tumbles out (franeFallAt), spinning, arms up.
        const ff = franeFallAt(f);
        if (ff.alpha > 0.01) {
          const pl = person(cam, { i: 3200, o: FRANE_O, okey: "frane" }, ff.x, ff.y, ff.z, { side: false, mirror: false },
            { mode: "fall", expr: "shock", blink: lidAt(t, 3200) }, {});
          pl.roll = ff.roll;
          out.places.push(pl);
        }
      } else if (f < 818) {
        // S3b: the wake-up — Frane sits up in the same haystack, dazed, then
        // relieved, then smiling: "woke up in a hospital, saved by the haystack"
        const expr = f >= SAVED - 2 ? "smile" : f >= WOKE - 2 ? "relief" : "dazed";
        frane(cam, t, f, out, [FRANE_HAY[0], 1.55, FRANE_HAY[2]], expr, null, -0.08, "sit");
      } else if (f < 910) {
        // S3c1: the 1966 bus skids into the river. Frane stands on the road
        // watching it go — shocked as it leaves the road
        frane(cam, t, f, out, [26, 0, -28.5], f >= SKIDDED - 2 ? "shock" : "neutral", null, -0.1);
        villager(cam, t, f, out, 2, 22, -28, f >= SKIDDED - 2 ? "shock" : "neutral");
        villager(cam, t, f, out, 6, 38, -28, f >= SKIDDED - 2 ? "shock" : "neutral");
      } else {
        // S3c2: Frane swims out of the river, barely scratched — waist-deep,
        // bobbing toward the bank, relieved; onlookers cheer him on
        const bob = Math.sin(f * 0.15) * 0.08;
        out.places.push(person(cam, { i: 3200, o: FRANE_O, okey: "frane" }, FRANE_BUS[0], -0.5 + bob, FRANE_BUS[2], { side: false, mirror: false },
          { mode: "stand", expr: "relief", wave: 1, blink: lidAt(t, 3200) }, {}));
        villager(cam, t, f, out, 1, 24, -28.5, "smile");
        villager(cam, t, f, out, 5, 34, -28.5, "smile");
      }
      break;
    case "snap":
      if (f < 1100) {
        // S4a: the 1970 car burns — Frane RUNS FORWARD away from it along the
        // road, the camera tracking alongside; villagers watch from the roadside
        runAway(cam, t, f, out, 0);
        villager(cam, t, f, out, 2, -14, 7, "shock");
        villager(cam, t, f, out, 6, -6, 7, "shock");
      } else if (f < 1183) {
        // S4b: the 1973 car burns — Frane runs forward away from it again
        runAway(cam, t, f, out, 1);
        villager(cam, t, f, out, 1, 4, 7, "shock");
        villager(cam, t, f, out, 5, 7, 7, "shock");
      } else if (f < 1261) {
        // S4c: the Zagreb street — the bus approaches, Frane stands in its way,
        // then is knocked down: he dissolves to sitting on the ground, dazed
        // (rig cannot lie prone — STAGE IT AS)
        if (f < KNOCKED) {
          frane(cam, t, f, out, FRANE_CITY, f >= BUS2 - 2 ? "shock" : "neutral", null, -0.1);
        } else {
          frane(cam, t, f, out, FRANE_CITY, "dazed", null, 0, "sit");
        }
        villager(cam, t, f, out, 0, 52, 10, f >= KNOCKED - 2 ? "shock" : "neutral");
        villager(cam, t, f, out, 3, 58, 18, f >= KNOCKED - 2 ? "shock" : "neutral");
        sparkFx(f, out, 55, 2.5, 14);
      } else {
        // S4d: the mountain cliff — the truck approaches, Frane jumps from his
        // car (a hop arc to the tree), the car plunges into the gorge, Frane
        // clings to the tree, relieved
        const j = franeJumpAt(f);
        if (f < JUMPED_W) {
          frane(cam, t, f, out, [-51, 0, -54.2], f >= DODGED - 2 ? "shock" : "neutral", null, -0.1);
        } else if (j.jumping) {
          const pl = person(cam, { i: 3200, o: FRANE_O, okey: "frane" }, j.x, j.y, j.z, { side: false, mirror: false },
            { mode: "fall", expr: "shock", blink: lidAt(t, 3200) }, {});
          out.places.push(pl);
        } else {
          frane(cam, t, f, out, [j.x, 0, j.z], f >= CLINGING - 2 ? "relief" : "shock", "chest", -0.1);
        }
        sparkFx(f, out, -47, 2.5, -56);
      }
      break;
    case "deadpan":
      if (f < UNLUCKILY) {
        // "Luckily, he survived all seven disasters" — Frane stands smiling in
        // the square, his friends around him, relieved
        frane(cam, t, f, out, FRANE_SQUARE, f >= LUCKILY - 2 ? "smile" : "neutral");
        friend(cam, t, f, out, 0, 26, 28, "smile");
        friend(cam, t, f, out, 1, 34, 32, "smile");
        friend(cam, t, f, out, 2, 27, 34, "smile");
      } else {
        // "Unluckily, his friends stopped getting into cars with him" — the
        // friends STEP BACK from Frane, nervous; Frane looks around, puzzled
        frane(cam, t, f, out, FRANE_SQUARE, "nervous", null, -0.1);
        const b0 = stepBackAt(f, 0), b1 = stepBackAt(f, 1), b2 = stepBackAt(f, 2);
        friend(cam, t, f, out, 0, 26 + b0, 28, "nervous");
        friend(cam, t, f, out, 1, 34 + b1, 32, "nervous");
        friend(cam, t, f, out, 2, 27 + b2, 34, "nervous");
      }
      break;
    case "explain":
      if (f < 1878) {
        // S6a: the big coin flips in the sky above the crowd — Frane and five
        // villagers watch it, heads tilted up
        frane(cam, t, f, out, FRANE_COIN, f >= FLIP - 2 ? "grin" : "neutral", null, -0.12);
        villager(cam, t, f, out, 0, -29, 33, "neutral");
        villager(cam, t, f, out, 1, -21, 33, "neutral");
        villager(cam, t, f, out, 2, -28, 27, "neutral");
        villager(cam, t, f, out, 4, -22, 27, "neutral");
        villager(cam, t, f, out, 6, -25, 36, "neutral");
      } else {
        // S6b: the crowd — eight billion people, somebody's impossible streak
        // was bound to happen. Frane stands in the middle of a big crowd.
        frane(cam, t, f, out, FRANE_COIN, f >= BILLION - 2 ? "smile" : "neutral");
        villager(cam, t, f, out, 0, -29, 33, "smile");
        villager(cam, t, f, out, 1, -21, 33, "smile");
        villager(cam, t, f, out, 2, -28, 27, "neutral");
        villager(cam, t, f, out, 3, -22, 27, "smile");
        villager(cam, t, f, out, 4, -31, 30, "neutral");
        villager(cam, t, f, out, 5, -19, 30, "smile");
        villager(cam, t, f, out, 6, -25, 36, "smile");
        villager(cam, t, f, out, 7, -27, 24, "neutral");
      }
      break;
    case "record":
      if (f < 2135) {
        // S7a: the lottery — Frane holds the ticket up, grinning, golden coins
        // bursting around him; his family cheers
        frane(cam, t, f, out, FRANE_SQUARE, f >= WON - 2 ? "laugh" : "grin", "paper");
        coinBurstFx(f, out, 30, 2.5, 30);
        friend(cam, t, f, out, 0, 26, 28, "laugh");
        friend(cam, t, f, out, 1, 34, 32, "laugh");
        villager(cam, t, f, out, 2, 27, 34, "laugh");
        villager(cam, t, f, out, 5, 33, 27, "laugh");
      } else {
        // S7b: "he bought a house and a boat, then gave most of it away" —
        // Frane hands the ticket to his family, waving, smiling; house + boat
        // behind them (world props)
        frane(cam, t, f, out, FRANE_SQUARE, "smile", f >= GAVE - 2 ? null : "paper", 0, "stand", f >= GAVE - 2 ? 1 : undefined);
        friend(cam, t, f, out, 0, 26, 28, "smile");
        friend(cam, t, f, out, 1, 34, 32, "smile");
        villager(cam, t, f, out, 2, 27, 34, "smile");
        villager(cam, t, f, out, 5, 33, 27, "smile");
        villager(cam, t, f, out, 6, 30, 25, "smile");
      }
      break;
    case "callback":
      // echo of the hook in golden light: old Frane sits on the garden bench,
      // smiling gently, his family around him — the storm has cleared.
      // He sits on the FRONT edge of the bench (z 48.5, in front of the seat
      // box) so the seat never slices through his card.
      frane(cam, t, f, out, [FRANE_GARDEN[0], 0.5, 48.5], f >= UNLUCKIEST2 - 2 ? "smile" : "smile_closed", null, -0.06, "sit", undefined, true);
      friend(cam, t, f, out, 0, -2.5, 46, "smile");
      friend(cam, t, f, out, 1, 2.5, 46, "smile");
      villager(cam, t, f, out, 2, 3.5, 49, "smile");
      out.places.push(person(cam, { i: 3219, o: KID, okey: "kid" }, -1.5, D0, 49.5, { side: false, mirror: false },
        { mode: "stand", expr: "smile", blink: lidAt(t, 3219) }, {}));
      blob(out, -1.5, D0, 49.5);
      break;
    default: break;
  }
  void HE; void FELL; void PLANE; void LANDED; void HAYSTACK_W; void HIS; void FRANE; void SELAK; void MUSIC;
  void TEACHER; void DEATH; void KEPT; void BECAUSE; void LUCK; void LOVED; void HIM; void IN1962; void TRAIN_W; void SARAJEVO;
  void TRACKS; void PLUNGED; void ICY; void RIVER_W; void SEVENTEEN; void DROWNED; void FRANE2; void SWAM;
  void ASHORE; void ARM; void BROKEN; void FREEZING; void AYEAR; void LATER; void FLEW; void DOOR; void TORE; void OPEN;
  void OUT; void PLANECRASH; void CRASHED; void KILLING; void NINETEEN; void HOSPITAL; void HAYSTACK2;
  void THEN1966; void BUS_W; void RIVER2; void FOUR; void DROWNED2; void SWAMOUT; void BARELY; void SCRATCHED;
  void CARS; void FIRE; void THEN1973; void FLAMES; void VENTS; void Y1995; void DOWN;
  void Y1996; void TRUCK_W; void CAR_W; void WATCHED; void FEET; void TREE_W;
  void SURVIVED; void SEVEN; void DISASTERS; void FRIENDS; void STOPPED; void CARS2; void HIM2;
  void SO; void LUCKIEST; void ALIVE; void UNLUCKIEST; void HONESTLY; void RECORD; void PROVED; void CRASH; void COIN;
  void TWENTY; void HEADS; void IMPOSSIBLE; void YET; void PEOPLE; void SOMEBODYS; void STREAK; void HAPPEN;
  void THEN2003; void LUCK2; void PAID; void BACK; void MILLION; void DOLLARS; void BOUGHT; void HOUSE_W;
  void BOAT_W; void AWAY; void DIED; void Y2016; void EIGHTYSEVEN; void BED; void OLDAGE; void DISASTER; void ESCAPED;
  void LUCKIEST2; void YOU; void DECIDE;
  return out;
};
export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
