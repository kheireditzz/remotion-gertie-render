// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for Terry Fox.
// Terry Fox, the 21-year-old Canadian who ran a marathon a day on one leg
// (1980), his hospital kids, the doctor, Doug (the van driver), the cheering
// towns, and the masses of September runners.
// Cards live on the NOINK layer so the world ink pass never outlines their quads.
// Crowds are MANY people, never one lonely figure (Kondo 1 Des 2026) — except the
// deliberate solitude beats: Terry alone on the empty road at first (S3b, "nobody
// noticed"), alone when his chest hurts (S4a), and the clean explanation cutaway
// (S6a, no people at all — the big leg is the subject).
// Terry's prosthetic right leg: the toon Outfit flag `prosthetic` (toon.ts) draws
// his right leg as a grey cylinder + flat foot, NO shoe — in front view the
// screen-left leg, in side view the far leg.
// KUALITAS REFERENSI — VIDEO ES PUTER: characters are BIG in frame (medium/close-up
// dominant, 60-70% of frame height) — the cameras in story.ts sit close for that; the
// cast here keeps everyone whole and readable at those distances.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, townsfolk, KID, fxNote, fxBurst, fxSplash, fxStars, fxShadow, fxContact,
  Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import {
  FPS, D0, SHOTS, smooth, clamp01, V3,
  HE, PLASTIC, CANADA, TERRY, BECAUSE, LEG2, Y1977, HOSPITAL_W, CHILDREN, PROMISE,
  APRIL, Y1980, DIPPED, WEST, MARATHON, RAIN, SNOW, VAN, NOTICED, TOWNS, MONEY,
  HANDS, DAYS143, KM5373, CHEST, BAY, LUNGS, SEPT1, OVER, LUCKILY, MILLION,
  UNLUCKILY, BACK, HERE, HARD, PLASTIC2, ANKLE, HOP, GRAVITY, STAIRS_W, MONTHS,
  GOAL, DOLLAR1, MILLION24, STOPPED, SEPTEMBER, COUNTRIES, FUNDRAISER, DIED,
  Y1981, AGED22, PACIFIC, ENDED,
  SHORE, BED, TERRY_BED, TERRY_HOSP, ROAD_Z, STOP, CHECK1, CHECK2,
  BIGLEG, STAIRS, PARK_Z, RIDGE,
  splashAt, roadRunAt, shoreRunAt, trainWalkAt, stairHopAt, parkRunAt, ridgeRunAt,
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
/** Terry Fox, 21, Canadian runner: red running shirt (Canada colours), dark
 *  shorts, one white shoe — and a GREY PROSTHETIC right leg (no shoe). */
const TERRY_O: Outfit = { jacket: "#d42a2a", pants: "#2f3a4a", boots: "#f4f1ea", hat: "hair", hair: "#5a3a22", skin: "#ffe2c2", prosthetic: true };
/** Terry in the hospital: white gown, same prosthetic leg */
const TERRY_GOWN_O: Outfit = { jacket: "#f4f1ea", pants: "#e8e8e8", boots: "#f4f1ea", hat: "hair", hair: "#5a3a22", skin: "#ffe2c2", prosthetic: true };
/** the hospital doctor: white coat, grey hair */
const DOCTOR_O: Outfit = { jacket: "#f4f1ea", pants: "#3b3f52", boots: "#4a3426", hat: "hair", hair: "#8a8a8a", skin: "#ecd0b6" };
/** Doug Alward, Terry's friend, driving the van: blue jacket + cap */
const DOUG_O: Outfit = { jacket: "#3f6fb5", pants: "#3b3f52", boots: "#4a3426", hat: "cap", cap: "#3f6fb5", hair: "#2a1a10", skin: "#ecd0b6" };
/** the two hospital kids: KID outfits in different colours */
const KID1_O: Outfit = { ...KID };
const KID2_O: Outfit = { ...KID, jacket: "#2f6fb5", cap: "#e8c33a" };
const WALKER = (v: number) => townsfolk(v);

/** Terry, front-facing, at a given position */
const terry = (cam: CamInfo, t: number, f: number, out: Stage, pos: V3, expr: Expr, prop: FrontOpts["prop"] = null, headTilt = 0, mode: FrontOpts["mode"] = "stand", wave?: number, gown = false) => {
  const o = gown ? TERRY_GOWN_O : TERRY_O, key = gown ? "terry-gown" : "terry";
  out.places.push(person(cam, { i: 2100, o, okey: key }, pos[0], pos[1] ?? D0, pos[2], { side: false, mirror: false },
    { mode, expr, prop, wave, blink: lidAt(t, 2100, [CANADA / FPS, CHEST / FPS, LUCKILY / FPS, UNLUCKILY / FPS, GOAL / FPS, ENDED / FPS]), headTilt }, {}));
  blob(out, pos[0], D0, pos[2]); // the shadow always lies on the ground, even when Terry sits on the bed
};
/** Terry in profile, running/walking FORWARD (side view, march cycle) */
const terryRun = (cam: CamInfo, t: number, f: number, out: Stage, x: number, y: number, z: number, phase: number, expr: Expr, stride = 1) => {
  const mirror = cam.right.x < 0; // running +x: mirror when the run direction is camera-left
  out.places.push(person(cam, { i: 2100, o: TERRY_O, okey: "terry" }, x, y, z, { side: true, mirror },
    { mode: "stand", expr, blink: lidAt(t, 2100) },
    { mode: "march", phase, stride, expr, blink: lidAt(t, 2100) }));
  blob(out, x, y, z);
};
/** one townsfolk, front-facing (crowds, bystanders, spectators) */
const folk = (cam: CamInfo, t: number, f: number, out: Stage, k: number, x: number, z: number, expr: Expr, wave?: number) => {
  const i = 2110 + k;
  out.places.push(person(cam, { i, o: WALKER(k), okey: `folk${k % 8}` }, x, D0, z, { side: false, mirror: false },
    { mode: "stand", expr, wave, blink: lidAt(t, i, [TOWNS / FPS, GOAL / FPS]) }, {}));
  blob(out, x, D0, z);
};
/** one runner in the September park run (side view, march cycle, staggered phase) */
const parkRunner = (cam: CamInfo, t: number, f: number, out: Stage, k: number) => {
  const p = parkRunAt(f, k + 1), i = 2120 + k;
  const mirror = cam.right.x < 0;
  out.places.push(person(cam, { i, o: WALKER(k + 2), okey: `run${k % 8}` }, p.x, D0, p.z, { side: p.moving, mirror },
    { mode: "stand", expr: "smile", blink: lidAt(t, i) },
    { mode: "march", phase: (t * 2.0 + k * 0.17) % 1, expr: "smile", blink: lidAt(t, i) }));
  blob(out, p.x, D0, p.z);
};
/** the doctor, front-facing. Callers place him at (-27.3, -24.6) — right at
 *  Terry's bedside: 9:16 is narrow, and at (-25, -27) he fell outside the
 *  frame in all three hospital beats (verified on the bed still, v1). */
const doctor = (cam: CamInfo, t: number, f: number, out: Stage, x: number, z: number, expr: Expr) => {
  out.places.push(person(cam, { i: 2101, o: DOCTOR_O, okey: "doctor" }, x, D0, z, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, 2101, [LUNGS / FPS, UNLUCKILY / FPS]) }, {}));
  blob(out, x, D0, z);
};

/** a splash crown at Terry's prosthetic foot when he dips it in the surf.
 *  t runs 0->1 across the dip window (fxSplash peaks at t~0.38): tying t to the
 *  fade alpha instead left the splash invisible at mid-window (t=1 -> zero rise). */
const splashFx = (f: number, out: Stage) => {
  const sp = splashAt(f);
  if (sp.alpha <= 0.01) return;
  const [a, b] = f < 300 ? [20, 70] : [654, 710];
  const u = q((f - a) / (b - a), 30);
  // the fx plane is CENTRED on its y, but fxSplash draws bottom-anchored
  // (crown at the canvas bottom) — so centre it at pos[1] + h/2, else the
  // crown sits below the sand and never reads. w/h 1.3 m: at 2.2 m the crown
  // filled the whole hook frame; a foot-dip splash is ~1 m across.
  out.fx.push({ key: `splash${u}`, cw: 800, ch: 800, draw: (p) => fxSplash(p, u), x: sp.pos[0], y: sp.pos[1] + 0.65, z: sp.pos[2], w: 1.3, h: 1.3 });
};
/** a gold cash burst flying toward Terry's hands when the towns press money on him */
const cashFx = (f: number, out: Stage) => {
  if (f < MONEY || f >= HANDS + 9) return;
  const p = roadRunAt(f), u = q((f - MONEY) / 32, 30);
  out.fx.push({ key: `burst${u}`, cw: 500, ch: 500, draw: (pp) => fxBurst(pp, u, "#ffd84a"), x: p.x + 0.4, y: 1.3, z: p.z + 0.4, w: 1.8, h: 1.8 });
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
      if (f < 60) {
        // S1a: the dip — Terry stands at the water's edge, prosthetic foot in
        // the surf, splash crown rising around it
        terry(cam, t, f, out, SHORE, "neutral", null, 0);
        splashFx(f, out);
      } else if (f < 110) {
        // S1b: Terry's determined face, BIG
        terry(cam, t, f, out, SHORE, "stern", null, -0.08);
      } else {
        // S1c: he starts RUNNING forward off the beach
        const p = shoreRunAt(f);
        terryRun(cam, t, f, out, p.x, D0, p.z, (t * 2.0) % 1, "stern");
      }
      break;
    case "setting":
      if (f < 373) {
        // S2a: the hospital — Terry sits on the bed in his gown, two sad kids
        // at the foot of the bed, flanking him (9:16 is narrow — kids further
        // out than ~1 m fall outside the frame)
        terry(cam, t, f, out, TERRY_BED, "nervous", null, 0, "sit", undefined, true);
        out.places.push(person(cam, { i: 2102, o: KID1_O, okey: "kid1" }, -28.9, D0, -24.3, { side: false, mirror: false },
          { mode: "stand", expr: "nervous", blink: lidAt(t, 2102) }, {}));
        blob(out, -28.9, D0, -24.3);
        out.places.push(person(cam, { i: 2103, o: KID2_O, okey: "kid2" }, -27.1, D0, -24.3, { side: false, mirror: false },
          { mode: "stand", expr: "nervous", blink: lidAt(t, 2103) }, {}));
        blob(out, -27.1, D0, -24.3);
      } else if (f < 491) {
        // S2b: 1977 — Terry stands in his gown, pained; the doctor stands by
        terry(cam, t, f, out, TERRY_HOSP, f >= Y1977 - 2 ? "pained" : "nervous", null, -0.1, "stand", undefined, true);
        doctor(cam, t, f, out, -27.3, -24.6, "nervous");
      } else {
        // S2c: the promise + training — Terry walks FORWARD along the hospital
        // front, determined, in his running shirt; Doug walks with him
        const p = trainWalkAt(f);
        const mirror = cam.right.x < 0;
        out.places.push(person(cam, { i: 2100, o: TERRY_O, okey: "terry" }, p.x, D0, p.z, { side: p.moving, mirror },
          { mode: "stand", expr: "stern", blink: lidAt(t, 2100) },
          { mode: "march", phase: (t * 1.2) % 1, stride: 0.6, expr: "stern", blink: lidAt(t, 2100) }));
        blob(out, p.x, D0, p.z);
        const d = trainWalkAt(Math.max(491, f - 24));
        out.places.push(person(cam, { i: 2104, o: DOUG_O, okey: "doug" }, d.x - 1.2, D0, d.z + 1.2, { side: true, mirror },
          { mode: "stand", expr: "smile", blink: lidAt(t, 2104) },
          { mode: "march", phase: (t * 1.2 + 0.3) % 1, stride: 0.6, expr: "smile", blink: lidAt(t, 2104) }));
        blob(out, d.x - 1.2, D0, d.z + 1.2);
      }
      break;
    case "action":
      if (f < 700) {
        // S3a: the second dip at St. John's — echo of the hook
        terry(cam, t, f, out, SHORE, "stern", null, 0);
        splashFx(f, out);
      } else if (f < 972) {
        // S3b: Terry RUNNING forward along the empty highway — "nobody noticed"
        const p = roadRunAt(f);
        terryRun(cam, t, f, out, p.x, D0, p.z, (t * 2.0) % 1, "stern");
      } else if (f < 1108) {
        // S3c: weather — rain, then snow — Terry runs through it all; Doug's
        // van follows behind him (world prop)
        const p = roadRunAt(f);
        terryRun(cam, t, f, out, p.x, D0, p.z, (t * 2.0) % 1, f >= SNOW - 2 ? "pained" : "stern");
      } else {
        // S3d: the towns — crowds lining the FAR side of the road (z -6.5/-8),
        // cheering and waving, packed 2 m apart so 4-6 read in frame at once;
        // money flies toward Terry's hands
        const p = roadRunAt(f);
        terryRun(cam, t, f, out, p.x, D0, p.z, (t * 2.0) % 1, "smile");
        for (let k = 0; k < 17; k++) {
          const x = 16 + k * 2, z = k % 2 ? -8 : -6.5;
          folk(cam, t, f, out, k, x, z, k % 3 === 0 ? "laugh" : "grin", 1);
        }
        cashFx(f, out);
      }
      break;
    case "snap":
      if (f < 1464) {
        // S4a: outside Thunder Bay — Terry has stopped, hand to chest, pained,
        // grey sky; two bystanders watch from the roadside, worried
        terry(cam, t, f, out, STOP, f >= CHEST - 2 ? "pained" : "stern", f >= CHEST - 2 ? "chest" : null, -0.1);
        folk(cam, t, f, out, 10, 39, 6.5, "shock");
        folk(cam, t, f, out, 11, 49, 6, "nervous");
      } else {
        // S4b: the hospital — Terry sits on the bed, the doctor nearby
        terry(cam, t, f, out, TERRY_BED, "pained", null, 0, "sit", undefined, true);
        doctor(cam, t, f, out, -27.3, -24.6, "nervous");
      }
      break;
    case "deadpan":
      if (f < UNLUCKILY) {
        // S5a: "Luckily" — Terry smiles, holding the paper cheque; the big
        // "$1 MILLION+" board stands behind him; three townsfolk cheer
        terry(cam, t, f, out, CHECK1, f >= LUCKILY - 2 ? "smile_closed" : "neutral", "paper");
        folk(cam, t, f, out, 12, -4, -5, "grin", 1);
        folk(cam, t, f, out, 13, 4, -5, "laugh", 1);
        folk(cam, t, f, out, 14, 0, -7.5, "grin", 1);
      } else {
        // S5b: "Unluckily" — the hospital room again; Terry in bed, somber,
        // the doctor standing by
        terry(cam, t, f, out, TERRY_BED, "pained", null, 0, "sit", undefined, true);
        doctor(cam, t, f, out, -27.3, -24.6, "nervous");
      }
      break;
    case "explain":
      if (f < 1956) {
        // S6a: THE CUTAWAY — the big prosthetic leg, no people in frame.
        break;
      } else {
        // S6b: the stairs analogy — Terry HOPS up the long staircase
        const p = stairHopAt(f);
        terryRun(cam, t, f, out, p.x, p.y, p.z, (t * 2.2) % 1, f >= GRAVITY - 2 ? "pained" : "stern", 0.7);
      }
      break;
    case "record":
      if (f < 2210) {
        // S7a: the goal — Terry smiles with the paper cheque, the big
        // "$24 MILLION" board behind him, crowds cheering all around
        terry(cam, t, f, out, CHECK2, f >= GOAL - 2 ? "smile_closed" : "neutral", "paper");
        folk(cam, t, f, out, 15, 27, -5, "grin", 1);
        folk(cam, t, f, out, 16, 37, -5, "laugh", 1);
        folk(cam, t, f, out, 17, 32, -7.5, "grin", 1);
        folk(cam, t, f, out, 18, 25, -2.5, "grin", 1);
        folk(cam, t, f, out, 19, 39, -2.5, "laugh", 1);
      } else {
        // S7b: every September — masses of runners on the park road, Terry
        // leading, spectators cheering from the sides, maple-leaf flags
        const p = parkRunAt(f, 0);
        terryRun(cam, t, f, out, p.x, D0, p.z, (t * 2.0) % 1, "smile");
        for (let k = 0; k < 12; k++) parkRunner(cam, t, f, out, k);
        folk(cam, t, f, out, 20, 62, 10.5, "grin", 1);
        folk(cam, t, f, out, 21, 70, 10.5, "laugh", 1);
        folk(cam, t, f, out, 22, 78, 10.5, "grin", 1);
        folk(cam, t, f, out, 23, 66, 17.5, "grin", 1);
        folk(cam, t, f, out, 24, 74, 17.5, "laugh", 1);
        folk(cam, t, f, out, 25, 82, 17.5, "grin", 1);
      }
      break;
    case "callback":
      // echo of the hook in golden light: Terry runs FORWARD along the ridge
      // crest toward the sunset — and three runners follow him, his marathon never ended
      {
        const p = ridgeRunAt(f);
        terryRun(cam, t, f, out, p.x, p.y, p.z, (t * 2.0) % 1, "smile_closed");
        for (let k = 0; k < 3; k++) {
          const q2 = ridgeRunAt(Math.max(2447, f - 40 - k * 40));
          // followers trail BEHIND Terry on the FAR side of the crest (z - 1.5),
          // so they read small behind him instead of looming at the camera
          out.places.push(person(cam, { i: 2130 + k, o: WALKER(k + 4), okey: `cb${k}` }, q2.x, q2.y, q2.z - 1.5 - k * 0.8, { side: true, mirror: cam.right.x < 0 },
            { mode: "stand", expr: "smile", blink: lidAt(t, 2130 + k) },
            { mode: "march", phase: (t * 2.0 + k * 0.2) % 1, expr: "smile", blink: lidAt(t, 2130 + k) }));
          blob(out, q2.x, q2.y, q2.z - 1.5 - k * 0.8);
        }
      }
      break;
    default: break;
  }
  void HE; void PLASTIC; void TERRY; void BECAUSE; void LEG2; void HOSPITAL_W; void CHILDREN; void PROMISE;
  void APRIL; void Y1980; void DIPPED; void WEST; void MARATHON; void RAIN; void SNOW; void VAN; void NOTICED;
  void HANDS; void DAYS143; void KM5373; void BAY; void LUNGS; void SEPT1; void OVER; void MILLION;
  void BACK; void HERE; void HARD; void PLASTIC2; void ANKLE; void HOP; void STAIRS_W; void MONTHS;
  void DOLLAR1; void MILLION24; void STOPPED; void SEPTEMBER; void COUNTRIES; void FUNDRAISER; void DIED;
  void Y1981; void AGED22; void PACIFIC; void ENDED; void BIGLEG; void STAIRS; void PARK_Z; void RIDGE;
  void BED; void TERRY_HOSP; void ROAD_Z;
  void viewOf; void fxNote; void fxStars; void KID;
  return out;
};
export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
