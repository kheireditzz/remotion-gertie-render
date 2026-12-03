// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for Joan Ginther.
// Joan Ginther, Bishop, Texas (1993-2010): the Times Market crowd + reporters at
// the store porch, the townsfolk along Main Street, the whisperers, the Stanford
// students of the cutaway, and the cheering town-square crowd.
// Cards live on the NOINK layer so the world ink pass never outlines their quads.
// Every crowd is 3-9 people, never one lonely figure (Kondo 1 Des 2026) — except
// the clean explanation cutaway (S6a, Joan alone beside the ticket pile — the
// pile is the subject).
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
  WON, TEN, FOURTH, HER, STANFORD, IN1993, WIN1993, IN2006, IN2008, IN2010,
  SCRATCH_CUT, SCRATCH_END, SCRATCH_WORD,
  TWO, MARKET, EACH, MATH, LIGHTNING, TIMES_SNAP, LUCKILY, UNLUCKILY, TRICK,
  SO, THINK, ONE, EIGHTY, BEAT, BOUGHT, END, NEVER, DIED, MYSTERY, SO2,
  REMEMBER, TINY, STRUCK, TIMES_END,
  STORE_X, STORE_FRONT_Z, PILE_X, PILE_Z, CAMPUS_X, CAMPUS_Z,
  joanAt, joanPose, joanZ,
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
/** Joan Ginther, quiet maths professor from Bishop, Texas: purple cardigan,
 *  grey hair, no hat — an older woman, calm and unremarkable, which is the
 *  whole point of the story. */
const JOAN_O: Outfit = { jacket: "#6a4a8a", pants: "#3a3a4a", boots: "#5a3b2a", hat: "hair", hair: "#d8d8d8", skin: "#f5c9a0" };
/** young Joan at Stanford (S2b cutaway): cardinal red, dark graduation cap */
const YOUNG_JOAN_O: Outfit = { jacket: "#8c3b4a", pants: "#3b3f52", boots: "#5a3b2a", hat: "cap", cap: "#2a2a30", hair: "#3a2a1a", skin: "#f5c9a0" };
/** reporters: dark jackets, caps, microphones are 3D props in world.ts */
const REPORTER_O: Outfit = { jacket: "#2f4a6a", pants: "#2f2f38", boots: "#2a2a30", hat: "cap", cap: "#2f4a6a", hair: "#2a1a10", skin: "#ffe2c2" };
/** the Bishop townsfolk + Stanford students: varied outfits from townsfolk() */
const WALKER = (v: number) => townsfolk(v);

/** the store-porch crowd (hook): 6 people around Joan at the Times Market */
const STORE_CROWD: [number, number][] = [[-3.5, -3.2], [-1.5, -2.6], [2.5, -3], [4.5, -2.2], [-5, -4.2], [4, -4.4]];
/** reporters (hook + consequence): 4, front row, pointing / waving */
const REPORTERS: [number, number][] = [[-2, -1.5], [2, -1.2], [-4.5, -1], [5, -1.4]];
/** townsfolk watching from the north sidewalk as Joan walks past (S3) */
const WATCHERS: [number, number][] = [[-18, -4], [-8, -4], [6, -4], [16, -4]];
/** the whisperers (S5b): 5 people closing in around Joan at the porch */
const WHISPERERS: [number, number][] = [[4, -3], [10, -3], [6, -2], [11, -4], [3, -4.2]];
/** Stanford students (S2b cutaway): 6 on the quad */
const STUDENTS: [number, number][] = [[56, -20], [58, -27], [62, -21], [64, -27], [57, -22], [63, -19]];
/** the town-square crowd (S7 + S8): 8 cheering around Joan's walk east */
const SQUARE_CROWD: [number, number][] = [[26, 6], [28, 8], [30, 5], [24, 8], [32, 7], [22, 5], [27, 10], [31, 9]];

/** one generic townsfolk, front-facing, with a contact shadow blob */
const watcher = (cam: CamInfo, t: number, f: number, out: Stage, k: number, x: number, z: number, expr: Expr, wave = 0) => {
  const i = 2501 + k;
  out.places.push(person(cam, { i, o: WALKER(k), okey: `watch${k}` }, x, 0.06, z, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, i, [WON / FPS, LUCKILY / FPS, UNLUCKILY / FPS]), wave }, {}));
  blob(out, x, 0.06, z);
};
/** a crowd of townsfolk at the given positions */
const crowdAt = (cam: CamInfo, t: number, f: number, out: Stage, pos: [number, number][], expr: Expr, wave = 0, base = 2501) => {
  pos.forEach(([x, z], k) => watcher(cam, t, f, out, base + k, x, z, expr, wave));
};
/** reporters: front-facing, one arm raised (wave = 1 reads as pointing a mic) */
const reporters = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, wave = 0) => {
  REPORTERS.forEach(([x, z], k) => {
    const i = 2540 + k;
    out.places.push(person(cam, { i, o: REPORTER_O, okey: `rep${k}` }, x, 0.06, z, { side: false, mirror: false },
      { mode: "stand", expr, blink: lidAt(t, i, [WON / FPS, NEVER / FPS]), wave }, {}));
    blob(out, x, 0.06, z);
  });
};

/** Joan, wherever she is. March = side-on card, moving FORWARD along +x with
 *  the camera tracking her (never walking in place). Stand = front-facing,
 *  holding a paper ticket (prop "paper") when the script puts a ticket in her
 *  hands (hook, ticket close-ups, the one small ticket at the pile). */
const joan = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, headTilt = 0, wave?: number, ticket = false) => {
  const d = joanAt(f), pose = joanPose(f);
  const swaps = [WON / FPS, FOURTH / FPS, LUCKILY / FPS, UNLUCKILY / FPS, NEVER / FPS, REMEMBER / FPS];
  if (pose === "march") {
    const mirror = cam.right.x < 0;
    const p = person(cam, { i: 2500, o: JOAN_O, okey: "joan" }, d.x, d.y, d.z, { side: true, mirror },
      { mode: "stand", expr, blink: lidAt(t, 2500, swaps), headTilt },
      { mode: "march", phase: (t * 0.9) % 1, expr, blink: lidAt(t, 2500, swaps) });
    out.places.push(p);
    blob(out, d.x, d.y, d.z);
    return;
  }
  out.places.push(person(cam, { i: 2500, o: JOAN_O, okey: "joan" }, d.x, d.y, d.z, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, 2500, swaps), headTilt, wave, prop: ticket ? "paper" : null }, {}));
  blob(out, d.x, d.y, d.z);
};

/** young Joan at Stanford (S2b only): standing on the quad with the students */
const youngJoan = (cam: CamInfo, t: number, f: number, out: Stage) => {
  out.places.push(person(cam, { i: 2590, o: YOUNG_JOAN_O, okey: "youngjoan" }, CAMPUS_X, 0.06, CAMPUS_Z, { side: false, mirror: false },
    { mode: "stand", expr: "smile", blink: lidAt(t, 2590, [STANFORD / FPS]), wave: 1 }, {}));
  blob(out, CAMPUS_X, 0.06, CAMPUS_Z);
};

/** a small burst of gold stars above Joan's head at each win word */
const sparkFx = (f: number, out: Stage, x: number, y: number, z: number) => {
  for (const w of [WIN1993, IN2006, IN2008, IN2010]) {
    if (f >= w && f < w + 18) {
      const u = q((f - w) / 18, 30);
      out.fx.push({ key: `stars${w}${u}`, cw: 300, ch: 300, draw: (p) => fxStars(p, u), x, y, z, w: 1.6, h: 1.6 });
    }
  }
};

/** everything with a face in shot `id` at time t (frame f) */
export const stage = (id: number, t: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1];
  LNAME = s.light;
  findSun(cam, SUN);
  void smooth;
  const d = joanAt(f);
  switch (s.crowd) {
    case "hook":
      // S1a: Joan BIG at the porch holding the giant ticket, reporters + crowd
      // around her. S1b (f>=60): her shocked-smiling face, BIG. S1c (f>=150):
      // pulled back — Joan, the store sign, the whole crowd.
      if (f < 60) {
        joan(cam, t, f, out, "shock", -0.08, 1, true);
        reporters(cam, t, f, out, "shock", 1);
        crowdAt(cam, t, f, out, STORE_CROWD, "shock", 1);
      } else if (f < 150) {
        joan(cam, t, f, out, f >= TEN - 2 ? "shock" : "stern", -0.08, 0, true);
      } else {
        joan(cam, t, f, out, "grin", -0.08, 1, true);
        reporters(cam, t, f, out, "laugh", 1);
        crowdAt(cam, t, f, out, STORE_CROWD, "laugh", 1);
      }
      break;
    case "setting":
      if (f < HER + 100) {
        // the Bishop wide: Joan walking east along Main Street, watchers on
        // the north sidewalk, houses + cars behind
        joan(cam, t, f, out, "neutral");
        crowdAt(cam, t, f, out, WATCHERS, "neutral", 0, 2600);
      } else {
        // the Stanford cutaway: young Joan on the quad, students around her
        youngJoan(cam, t, f, out);
        crowdAt(cam, t, f, out, STUDENTS, "smile", 0, 2610);
      }
      break;
    case "action":
      if (f >= SCRATCH_CUT && f < SCRATCH_END) {
        // S3s: the scratch close-up — Joan stops and scratches the $2M ticket
        // with a coin (the 3D ticket + coin in world.ts); she watches it,
        // smiling, grinning as the prize appears at "million" (SCRATCH_WORD+20). The
        // paper prop in her hands sits behind the 3D ticket, so her arm reads
        // as holding it.
        joan(cam, t, f, out, f >= SCRATCH_WORD + 20 ? "grin" : "smile", -0.08, 0, true);
        crowdAt(cam, t, f, out, WATCHERS, "neutral", 0, 2600);
        sparkFx(f, out, d.x, d.y + 2.4, d.z);
      } else if (f < IN2008) {
        // S3a: tracking Joan as she walks east; watchers on the north sidewalk
        joan(cam, t, f, out, f >= WIN1993 - 2 ? "grin" : "stern", -0.1);
        crowdAt(cam, t, f, out, WATCHERS, "neutral", 0, 2600);
        sparkFx(f, out, d.x, d.y + 2.4, d.z);
      } else if (f < TWO) {
        // S3b: the ticket close-ups — Joan holding a ticket up, store behind
        joan(cam, t, f, out, f >= IN2010 - 2 ? "grin" : "smile", -0.08, 0, true);
        crowdAt(cam, t, f, out, STORE_CROWD, "grin", 1);
        sparkFx(f, out, d.x, d.y + 2.4, d.z);
      } else {
        // S3c: the TIMES MARKET sign — Joan below it, crowd cheering
        joan(cam, t, f, out, "smile", -0.08, 1, true);
        reporters(cam, t, f, out, "grin", 1);
        crowdAt(cam, t, f, out, STORE_CROWD, "laugh", 1);
      }
      break;
    case "snap":
      // S4a: lightning over the store — Joan calm, the crowd gasping.
      // S4b (f>=LIGHTNING): close-up on Joan, calm under the storm.
      joan(cam, t, f, out, f >= LIGHTNING - 2 ? "neutral" : "nervous", -0.1);
      crowdAt(cam, t, f, out, STORE_CROWD, "shock", 0);
      break;
    case "deadpan":
      if (f < UNLUCKILY) {
        // "Luckily, Joan knew the odds" — Joan at the chalkboard, pointing at
        // the numbers; a couple of townsfolk listening
        joan(cam, t, f, out, f >= LUCKILY - 2 ? "smile" : "neutral", -0.08, 1);
        crowdAt(cam, t, f, out, [[4, -3], [10, -3]], "neutral", 0, 2620);
      } else {
        // "Unluckily, the whispers" — the crowd closes in, pointing at her
        joan(cam, t, f, out, f >= TRICK - 2 ? "nervous" : "stern", -0.12);
        crowdAt(cam, t, f, out, WHISPERERS, "nervous", 1, 2630);
      }
      break;
    case "explain":
      if (f < EIGHTY) {
        // S6a — THE CUTAWAY: the giant ticket pile across the street, Joan
        // walking toward it
        joan(cam, t, f, out, "neutral", -0.1);
      } else {
        // S6b: Joan beside the pile, holding ONE small ticket up — "she
        // bought them"
        joan(cam, t, f, out, f >= BOUGHT - 2 ? "grin" : "smile", -0.08, 0, true);
      }
      break;
    case "consequence":
      if (f < DIED) {
        // S7a: the town square — Joan with the cheering crowd, hands up
        joan(cam, t, f, out, "relief", -0.08, 1);
        crowdAt(cam, t, f, out, SQUARE_CROWD, "laugh", 1, 2640);
      } else {
        // S7b: "never gave an interview" — Joan turns from the reporters and
        // walks off down the street
        joan(cam, t, f, out, f >= MYSTERY - 2 ? "neutral" : "relief", -0.08);
        reporters(cam, t, f, out, "nervous", 0);
      }
      break;
    case "callback":
      // echo of the hook in golden light: Joan walking away east, smiling;
      // the town waving her off
      joan(cam, t, f, out, f >= REMEMBER - 2 ? "smile" : "relief", -0.08, f >= REMEMBER - 2 ? 1 : 0);
      crowdAt(cam, t, f, out, SQUARE_CROWD, f >= REMEMBER - 2 ? "laugh" : "grin", 1, 2640);
      break;
    default: break;
  }
  void WON; void TEN; void HER; void IN1993; void IN2006; void TWO; void MARKET; void EACH;
  void MATH; void TIMES_SNAP; void SO; void THINK; void ONE; void BEAT; void END;
  void DIED; void SO2; void TINY; void STRUCK; void TIMES_END;
  void STORE_X; void STORE_FRONT_Z; void PILE_X; void PILE_Z; void CAMPUS_X; void CAMPUS_Z;
  void joanZ; void joanPose; void viewOf; void fxNote; void fxBurst; void KID;
  return out;
};
export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
