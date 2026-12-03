// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for Burt Munro.
// Burt (68, white helmet + goggles pushed up, black shirt — like the reference
// photos), the shed helpers, the Bonneville pits crowd, the timing officials,
// and the finish-line crowd. Cards live on the NOINK layer so the world ink pass
// never outlines their quads. Every crowd is 6-9+ people, never one lonely figure
// (Kondo 1 Des 2026). Characters are BIG in frame (medium/close-up dominant,
// 60-70% of frame height) — the cameras in story.ts sit close for that; the cast
// here keeps everyone whole and readable at those distances. Wajah besar, ekspresi
// JELAS (gigih/senyum/kaget/tegang).
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, townsfolk, KID, fxNote, fxBurst, fxStars, fxShadow, fxContact,
  Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import {
  FPS, D0, SHOTS, smooth, clamp01, V3,
  HOOK_END, BECAUSE, JUNK, IN1967, BADHEART, SCOUT1920, FIFTYFIVE,
  SHED2, PISTONS, RODS, ENGINE950, TORPEDO, BY1962, BONNEVILLE,
  AUGUST26, THROTTLE, RECORD, LUCKILY, UNLUCKILY, WOBBLE, NINETY,
  HOW, BICYCLE, GLOVE, RACETRACK, WOBBLE2, HELD, FINISHED, TIMED,
  RECORD184, WORLDREC, STANDS, GRANDPA, SUBSCRIBE,
  burtAt, bikeAt,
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
/** Burt Munro, 68: white helmet (cap, white) + goggles pushed up, black shirt,
 *  black trousers, grey hair — like the reference photos (real B&W + film still).
 *  The toon rig has no goggles, so the white cap + determined face carry him. */
const BURT_O: Outfit = { jacket: "#1e1e24", pants: "#2a2a30", boots: "#1e1e24", hat: "cap", cap: "#f2f2ee", hair: "#b8b8b8", skin: "#ffe2c2" };
/** Burt at the finish, grinning: same outfit, warmer skin */
const BURT_PROUD_O: Outfit = { ...BURT_O, skin: "#ffe2c2" };
/** the timing officials at the finish: white shirts + dark trousers + caps */
const OFFICIAL_O: Outfit = { jacket: "#f2f2ee", pants: "#2a2a30", boots: "#2a2a30", hat: "cap", cap: "#2a2a30", hair: "#8a8a8a", skin: "#ffe2c2" };
/** the shed helpers + the Bonneville crowds: townsfolk in varied outfits */
const WORKER = (v: number) => townsfolk(v);

/** the shed helpers: 3 mechanics in the yard */
const YARD_HELPERS: [number, number][] = [[-24, -4], [-20, 2], [-12, -2]];
/** the Bonneville pits crowd: 14 people by the tents + the start line */
const PITS_CROWD: [number, number][] = [
  [66, -12], [70, -16], [74, -11], [78, -15], [84, -12], [88, -16], [92, -11],
  [68, 14], [72, 18], [76, 13], [80, 17], [86, 14], [90, 18], [94, 13],
];
/** the finish-line crowd: 16 people cheering by the record board — TIGHT cluster
 *  (x 442..449, z -4.5..-2.5) right behind the bike, so all 16 fit one 9:16
 *  finish/end-card frame from a +z camera (QA stills 3 Dec: the old spread
 *  x 432..454, z +/-8..19 left the crowd off-frame in every direction). */
const FINISH_CROWD: [number, number][] = [
  [442, -2.5], [444, -2.5], [446, -2.5], [448, -2.5],
  [443, -3.5], [445, -3.5], [447, -3.5], [449, -3.5],
  [442.5, -4.5], [444.5, -4.5], [446.5, -4.5], [448.5, -4.5],
  [443, -2.5], [445, -2.5], [447, -2.5], [449, -2.5],
];
/** the timing officials: 4 behind the officials table at the finish (table now
 *  at x 434..438, z -9..-7, beside the record board — QA stills 3 Dec) */
const OFFICIALS_POS: [number, number][] = [[436, -10], [438, -10.5], [440, -10], [437, -11]];

/** Burt, wherever he is. Riding: he SITS in the open cockpit (seat y +0.55,
 *  z 0 — centred IN the torpedo, whose shell hides the legs + torso) with the
 *  torso leaning toward the nose (tilt 12) and the head tilted forward
 *  (headTilt 0.5), so his full head + a shoulder sliver show above the shell.
 *  The seat height is load-bearing: the sitting Burt is only 1.10 m tall
 *  (crown = seat+1.10), the shell top is y 1.12 — seat +0.15 left only 13 cm
 *  of cap above the shell and Burt was invisible (QA stills rounds 2-3).
 *  Standing: feet on the ground, whole and readable. */
const burt = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, headTilt = 0, wave = 0, hammer = false) => {
  const swaps = [HOOK_END / FPS, BADHEART / FPS, SCOUT1920 / FPS, PISTONS / FPS, TORPEDO / FPS, THROTTLE / FPS, LUCKILY / FPS, UNLUCKILY / FPS, WOBBLE / FPS, HELD / FPS, TIMED / FPS, RECORD184 / FPS, STANDS / FPS, SUBSCRIBE / FPS];
  const at = burtAt(f);
  const o = BURT_PROUD_O;
  const okey = "burt";
  if (at.riding) {
    out.places.push(person(cam, { i: 2600, o, okey }, at.x, at.y, at.z, { side: false, mirror: false },
      { mode: "sit", expr, blink: lidAt(t, 2600, swaps), headTilt: 0.5, tilt: 12 }, {}));
  } else {
    out.places.push(person(cam, { i: 2600, o, okey }, at.x, at.y, at.z, { side: false, mirror: false },
      { mode: "stand", expr, blink: lidAt(t, 2600, swaps), headTilt, wave, prop: hammer ? ["hammer", 0] : null }, {}));
  }
  blob(out, at.x, at.y, at.z);
};
/** one onlooker, front-facing */
const onlooker = (cam: CamInfo, t: number, f: number, out: Stage, k: number, x: number, z: number, expr: Expr, wave = 0) => {
  const i = 2610 + k;
  out.places.push(person(cam, { i, o: WORKER(10 + k), okey: `crowd${k}` }, x, 0, z, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, i, [TIMED / FPS, STANDS / FPS]), wave }, {}));
  blob(out, x, 0, z);
};
/** one shed helper with a hammer prop */
const helper = (cam: CamInfo, t: number, f: number, out: Stage, k: number, x: number, z: number, expr: Expr) => {
  const i = 2660 + k;
  out.places.push(person(cam, { i, o: WORKER(k), okey: `helper${k}` }, x, 0, z, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, i, [PISTONS / FPS]), prop: ["hammer", 0] }, {}));
  blob(out, x, 0, z);
};
/** one timing official with a notebook (the timing clipboard) */
const official = (cam: CamInfo, t: number, f: number, out: Stage, k: number, x: number, z: number, expr: Expr) => {
  const i = 2680 + k;
  out.places.push(person(cam, { i, o: OFFICIAL_O, okey: `official${k}` }, x, 0, z, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, i, [TIMED / FPS]), prop: "notebook" }, {}));
  blob(out, x, 0, z);
};
const yardHelpers = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr) => {
  YARD_HELPERS.forEach(([x, z], k) => helper(cam, t, f, out, k, x, z, expr));
};
const pitsCrowd = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, wave = 0) => {
  PITS_CROWD.forEach(([x, z], k) => onlooker(cam, t, f, out, k, x, z, expr, wave));
};
const finishCrowd = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, wave = 0) => {
  FINISH_CROWD.forEach(([x, z], k) => onlooker(cam, t, f, out, 40 + k, x, z, expr, wave));
};
const officials = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr) => {
  OFFICIALS_POS.forEach(([x, z], k) => official(cam, t, f, out, k, x, z, expr));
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
      // S1a: Burt's determined face BIG in the cockpit, salt streaks rushing;
      // S1b: the red torpedo small in the endless salt — he stays in the cockpit
      burt(cam, t, f, out, "stern", 0.35, 0);
      break;
    case "setting": {
      // the shed yard: Burt by the stock Scout, pointing at it, then proud;
      // the helpers watch from the yard
      burt(cam, t, f, out, f < SCOUT1920 ? "neutral" : "grin", 0, f >= FIFTYFIVE ? 1 : 0);
      yardHelpers(cam, t, f, out, "neutral");
      break;
    }
    case "shed":
      if (f < 800) {
        // S3a-S3b: Burt at the workbench — hammering the shell, then the piston
        // in his hand; the helpers hammer beside him
        burt(cam, t, f, out, f >= TORPEDO ? "grin" : "stern", 0.1, 0, f < TORPEDO);
        yardHelpers(cam, t, f, out, "neutral");
      } else {
        // S3c: Burt steps back from the finished torpedo shell, proud
        burt(cam, t, f, out, "grin", 0, 1);
        yardHelpers(cam, t, f, out, "laugh");
      }
      break;
    case "start": {
      // S4: Burt beside the Special at the start line, then climbing in;
      // the pits crowd watches, cheering as he launches
      burt(cam, t, f, out, f >= THROTTLE ? "stern" : "grin", f >= THROTTLE ? 0.35 : 0, f >= AUGUST26 && f < THROTTLE ? 1 : 0);
      pitsCrowd(cam, t, f, out, f >= THROTTLE ? "shock" : "laugh", f >= THROTTLE ? 1 : 0);
      break;
    }
    case "run": {
      // S5: Burt in the cockpit at speed — grin turning to grit at the wobble;
      // no crowd: the salt is empty at 190 mph
      let expr: Expr = "grin";
      if (f >= UNLUCKILY) expr = "nervous";
      if (f >= WOBBLE) expr = "shock";
      burt(cam, t, f, out, expr, 0.35, 0);
      break;
    }
    case "wobble": {
      // S6: the explanation — Burt holds on, steady, then grins as the bike
      // settles; close-up of the shell he built with his own hands
      burt(cam, t, f, out, f >= GLOVE ? "grin" : "stern", 0.35, 0);
      break;
    }
    case "finish":
      if (f < 1750) {
        // S7a: Burt still in the cockpit, holding on to the finish line
        burt(cam, t, f, out, f >= HELD ? "relief" : "stern", 0.35, 0);
        officials(cam, t, f, out, "stern");
        finishCrowd(cam, t, f, out, "nervous");
      } else {
        // S7b: the record board + Burt standing proud, waving; the crowd cheers
        burt(cam, t, f, out, "laugh", 0, 1);
        officials(cam, t, f, out, "laugh");
        finishCrowd(cam, t, f, out, "laugh", 1);
      }
      break;
    case "endcard":
      // S8: golden hour — Burt + the torpedo + the cheering crowd, end card above
      burt(cam, t, f, out, "laugh", 0, 1);
      officials(cam, t, f, out, "laugh");
      finishCrowd(cam, t, f, out, "laugh", 1);
      break;
    default: break;
  }
  void HOOK_END; void BECAUSE; void JUNK; void IN1967; void BADHEART;
  void SHED2; void RODS; void ENGINE950; void BY1962; void BONNEVILLE;
  void RECORD; void NINETY; void HOW; void BICYCLE; void RACETRACK;
  void WOBBLE2; void FINISHED; void WORLDREC; void GRANDPA;
  void bikeAt;
  void viewOf; void fxNote; void KID; void D0;
  return out;
};
export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
