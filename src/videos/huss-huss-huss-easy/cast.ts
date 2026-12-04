// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for Huss Huss Huss.
// The kid in the blue beanie + blue hoodie (the hero), the party crowd dancing on the
// street, the postman, the teacher, grandma — all stickman 2D (Bimo-style) in the
// colourful 3D night town. Cards live on the NOINK layer so the world ink pass
// never outlines their quads.
// Every crowd is 3+ people, never one lonely figure (Kondo 1 Des 2026) — except
// the deliberate solitude beat: the kid ALONE on the court (he IS alone — that is
// the story), and the clean push-up / phone close-ups.
// KUALITAS REFERENSI — VIDEO ES PUTER: characters are BIG in frame (medium/close-up
// dominant, 60-70% of frame height) — the cameras in story.ts sit close for that; the
// cast here keeps everyone whole and readable at those distances.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, fxNote, fxBurst, fxStars, fxShadow, fxContact, fxPuff,
  Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import {
  FPS, D0, SHOTS, smooth, clamp01, V3,
  ME, NOVEMBER, MUSIC, NEON, BEANIE, PRACTICED, DRIBBLE, SHOOT, PUSHUP, HUSS1,
  CLIP, THIRTYSIX, DAYS, SEVENTY, COUNTING, WEEK, REMIXES, POSTMAN, HUSS2,
  TEACHER, HUSS3, GRANDMA, HUSS4, KID2, VIRAL, BECAUSE, SOMETIMES, PRACTICES,
  SUBSCRIBE, DAY,
  COURT, HOOP, SCHOOL, PARK, STREET_Z,
  kidAt, ballAt, postmanAt,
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
let LNAME: "day" | "golden" | "night" | "silver" = "night";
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
/** the kid: BLUE beanie (identity from the original trend) + RED basketball
 *  JERSEY with a white chest stripe + shorts (bare legs) + white basketball
 *  shoes — reads "basketball player" in 1 second (Kostum Sesuai Profesi,
 *  4 Des 2026). Buttons hidden (same colour as the jersey). */
const KID_O: Outfit = { jacket: "#e8452c", sash: "#f4f1ea", pants: "#f5c9a0", boots: "#f4f1ea", hat: "beanie", cap: "#2f6fd0", buttons: "#e8452c", skin: "#f5c9a0", build: "kid" };
/** the postman: navy uniform + navy cap, mailbag on his shoulder (the bag is a
 *  3D prop in world.ts, hung at his side while he walks). NO belt: the rig's
 *  `belt` draws military CROSS-BELTS (an X across the chest) — wrong for a
 *  postman, who wears a plain waist belt the rig cannot draw. */
const POSTMAN_O: Outfit = { jacket: "#2a4a7a", pants: "#2a3a52", boots: "#2a2018", hat: "cap", cap: "#2a4a7a", skin: "#e8b88a" };
/** the teacher: plum blazer + skirt, hair (no hat), round glasses — standing by
 *  the chalkboard, neat and professional */
const TEACHER_O: Outfit = { jacket: "#6a4a7a", pants: "#3b3f52", boots: "#4a3426", hat: "hair", hair: "#3a2a1a", skin: "#f5c9a0", dress: "#7a4a6a", glasses: true };
/** grandma: mauve dress + bonnet + grey hair showing + white apron band, stout build */
const GRANDMA_O: Outfit = { jacket: "#8c5a7a", pants: "#5a4a5a", boots: "#4a3426", hat: "bonnet", hair: "#d8d8d8", skin: "#f0c8a0", dress: "#9a6a8a", sash: "#f4f1ea", build: "stout" };
/** modern party crowd (2026, NOT tophats): varied bright jackets, caps / hair /
 *  beanies — one outfit per dancer index */
const PARTY = (v: number): Outfit => {
  const jackets = ["#e2453c", "#f08a2c", "#3f6fb5", "#5d7a3a", "#b5653f", "#7b5ac9", "#2f9e8f", "#d94a8a"];
  const pants = ["#3b3f52", "#2a2a3a", "#5a4a3a", "#1f3a4a"]; // varied party trousers, not one uniform colour
  const hats: ("cap" | "hair" | "beanie")[] = ["cap", "hair", "beanie", "hair", "cap", "beanie", "hair", "cap"];
  const caps = ["#e2453c", "#2f6fd0", "#f08a2c", "#5d7a3a"];
  const o: Outfit = { jacket: jackets[v % 8], pants: pants[v % 4], boots: "#4a3426", skin: ["#f5c9a0", "#e8b88a", "#c98d5f", "#f0d0b0"][v % 4] };
  const h = hats[v % 8];
  if (h === "cap") { o.hat = "cap"; o.cap = caps[v % 4]; }
  else if (h === "beanie") { o.hat = "beanie"; o.cap = caps[(v + 1) % 4]; }
  else { o.hat = "hair"; o.hair = ["#2a2018", "#5a3b2a", "#1a1a1a", "#8a6a3a"][v % 4]; }
  return o;
};

/** the party crowd dancing on the street (S2a wide) */
const PARTY_WIDE: [number, number][] = [[-14, 14], [-10, 16], [-6, 13], [-2, 15], [2, 14], [6, 16], [10, 13], [14, 15], [-18, 18], [-4, 20], [4, 20], [12, 18], [18, 14], [-12, 22]];
/** the crowd behind the kid in S2b (midground, behind the court edge) */
const PARTY_BEHIND: [number, number][] = [[-10, 14], [-5, 16], [0, 15], [5, 14], [10, 16], [-14, 17], [14, 17]];
/** the phone crowd (S4a/S4b): dancing with glowing phones up — a DENSE cluster
 *  (x -5..5, z 13..19) so one camera frame holds MANY of them. It used to span
 *  x -16..16 (32 m wide) — no single camera could show more than 3-4 dancers. */
const PHONE_CROWD: [number, number][] = [[-5, 14], [-2.5, 16], [0, 13], [2.5, 15], [5, 14], [-4, 18], [-1, 18], [2, 18], [4, 17], [0, 19]];
/** the crowd surrounding the kid (S4c) — sides + behind, never between the
 *  camera (z +3.6) and the kid (z -2) */
const KID_RING: [number, number][] = [[-3.5, 0], [3.5, 0], [-3, -3.5], [3, -3.5], [-2, 2.5], [2, 2.5], [-5, -1], [5, -1]];
/** the cheering crowd behind the kid (S6a) */
/** the cheer crowd (S6a): the town cheering BEHIND the kid — on the court's
 *  north half (z -8..-11), between the kid (z -4) and the hoop. They used to
 *  stand at z 10..15, SOUTH of the S6a camera (0, 6, 12) — behind it, invisible. */
const CHEER_CROWD: [number, number][] = [[-6, -8], [-3, -9], [0, -8], [3, -9], [6, -8], [-8, -11], [8, -11], [0, -11]];

const SWAPS = [ME / FPS, PRACTICED / FPS, SHOOT / FPS, THIRTYSIX / FPS, POSTMAN / FPS, TEACHER / FPS, GRANDMA / FPS, SUBSCRIBE / FPS];

/** one party dancer at (x,z): front view, waving arm up, laughing/grinning */
const dancer = (cam: CamInfo, t: number, f: number, out: Stage, k: number, x: number, z: number, phone = false) => {
  const i = 2700 + k;
  out.places.push(person(cam, { i, o: PARTY(k), okey: `party${k % 8}` }, x, D0, z, { side: false, mirror: false },
    { mode: "stand", expr: (k % 3 === 0) ? "laugh" : "grin", blink: lidAt(t, i, SWAPS), wave: (f + k * 7) % 30 < 15 ? 1 : 0 }, {}));
  blob(out, x, D0, z);
  if (phone) {
    // a glowing phone held up above the dancer's head
    const u = q(0.5 + 0.5 * Math.sin((f + k * 11) * 0.15), 20);
    out.fx.push({ key: `phone${k % 4}${u}`, cw: 120, ch: 200, draw: (p) => drawPhone(p), x: x + 0.25, y: 2.15, z: z + 0.2, w: 0.32, h: 0.55 });
  }
};
/** a glowing phone screen (fx card): dark body + bright screen */
const drawPhone = (p: Pen) => {
  p.poly([[18, 8], [102, 8], [102, 192], [18, 192]], "#1a1a22", 6);
  p.poly([[28, 26], [92, 26], [92, 168], [28, 168]], "#bfe3ff", 4);
  p.poly([[28, 26], [92, 26], [92, 70], [28, 70]], "#7fd0ff", 2);
  p.dot(60, 182, 5, "#3a3a44");
};
/** the kid at his story position (kidAt), front or side-on */
const kid = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, opts: { side?: boolean; mode?: FrontOpts["mode"]; headTilt?: number; wave?: number; pose?: number; hand?: [number, number]; lean?: number } = {}) => {
  const k = kidAt(f);
  const mode = opts.mode ?? (k.moving ? "march" : "stand");
  const mirror = cam.right.x < 0;
  if (opts.side) {
    out.places.push(person(cam, { i: 2300, o: KID_O, okey: "kid" }, k.x, k.y, k.z, { side: true, mirror },
      { mode: "stand", expr, blink: lidAt(t, 2300, SWAPS), headTilt: opts.headTilt ?? 0 },
      { mode: "push", pose: opts.pose ?? 1, hand: opts.hand, lean: opts.lean, expr, blink: lidAt(t, 2300, SWAPS) }));
  } else {
    out.places.push(person(cam, { i: 2300, o: KID_O, okey: "kid" }, k.x, k.y, k.z, { side: false, mirror: false },
      { mode, phase: (t * 1.6) % 1, expr, blink: lidAt(t, 2300, SWAPS), headTilt: opts.headTilt ?? 0, wave: opts.wave }, {}));
  }
  if (mode !== "fall") blob(out, k.x, k.y, k.z);
};
/** a breath puff at the kid's mouth during the "huss" beats (white, small, fading) */
const breathFx = (f: number, out: Stage) => {
  const wins: [number, number][] = [[HUSS1, HUSS1 + 34], [HUSS2, HUSS2 + 25], [HUSS3, HUSS3 + 25], [HUSS4, HUSS4 + 25]];
  for (const [a, b] of wins) {
    if (f >= a && f < b) {
      const k = kidAt(f);
      const u = q((f - a) / (b - a), 20);
      out.fx.push({ key: `breath${u}`, cw: 200, ch: 200, draw: (p) => fxPuff(p, 0.4 + u * 0.5), x: k.x + 0.35, y: 1.45 + k.y, z: k.z + 0.3, w: 0.5, h: 0.5, soft: true });
    }
  }
};
/** a small burst of stars above the kid's head when the clip goes viral */
const sparkFx = (f: number, out: Stage, x: number, y: number, z: number) => {
  if (f >= THIRTYSIX && f < THIRTYSIX + 18) {
    const u = q((f - THIRTYSIX) / 18, 30);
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
      // S1a is the kid's eyes + blue beanie BIG in frame; S1b (f>=60) the ball
      // bouncing low; S1c (f>=120) the kid + hoop + town lights
      if (f < 60) {
        kid(cam, t, f, out, f >= ME - 2 ? "grin" : "neutral", { headTilt: -0.08 });
      } else if (f < 120) {
        kid(cam, t, f, out, "neutral", { side: true, pose: 0.7, hand: [620, 700], headTilt: -0.08 });
      } else {
        kid(cam, t, f, out, "neutral", { headTilt: -0.08 });
      }
      break;
    case "setting":
      if (f < 400) {
        // S2a: the party street wide — MANY dancers, neon behind them
        PARTY_WIDE.forEach(([x, z], k) => dancer(cam, t, f, out, k, x, z));
      } else {
        // S2b: the kid alone at the court edge, the party dancing behind him
        kid(cam, t, f, out, f >= BEANIE - 2 ? "neutral" : "neutral", { headTilt: -0.08 });
        PARTY_BEHIND.forEach(([x, z], k) => dancer(cam, t, f, out, 20 + k, x, z));
      }
      break;
    case "action":
      if (f < SHOOT) {
        // S3a: the dribble — kid side-on, push mode, hand tracking the bounce.
        // Hand y oscillates 450-710 in phase with the ball (8 f per bounce):
        // it meets the ball at the top of the bounce (0.90 m) and presses it
        // down; pose 1 = full reach to the target. (The old formula only moved
        // the hand 704-740 — nearly frozen — while the ball bounced 0.15-0.90 m.)
        const u = Math.abs(Math.sin(((f - DRIBBLE) / 8) * Math.PI));
        kid(cam, t, f, out, "stern", { side: true, pose: 1, hand: [620, 710 - 260 * u], headTilt: -0.1 });
      } else if (f < 648) {
        // S3b: the jump shot — kid front, arm up (wave) as he releases the ball
        kid(cam, t, f, out, f >= SHOOT ? "stern" : "neutral", { wave: f < SHOOT + 24 ? 1 : 0, headTilt: -0.1 });
        sparkFx(f, out, 0, 3.6, -10.7); // stars at the rim when the ball drops in
      } else if (f < 760) {
        // S3c: the push-up — kid side-on, leaning forward as a straight plank,
        // hands on the ground, body bobbing up-down full (lean oscillates 30-42
        // deg, 12 f per push-up). The rig's default push lean is 14 deg (a lunge,
        // reads as standing) — the lean override is what makes it a push-up.
        const pose = 0.6 + 0.4 * Math.abs(Math.sin(((f - 648) / 12) * Math.PI));
        kid(cam, t, f, out, "stern", { side: true, pose, hand: [520, 910], lean: 30 + 12 * Math.abs(Math.sin(((f - 648) / 12) * Math.PI)), headTilt: -0.1 });
        breathFx(f, out);
      } else {
        // S3d: the kid filming himself — front, grinning, phone up (the 3D
        // phone prop in world.ts sits in front of him)
        kid(cam, t, f, out, "grin", { wave: 1, headTilt: -0.08 });
      }
      break;
    case "snap":
      if (f < 1014) {
        // S4a: the clip explodes — the crowd with glowing phones up
        PHONE_CROWD.forEach(([x, z], k) => dancer(cam, t, f, out, 30 + k, x, z, true));
        kid(cam, t, f, out, "shock", { headTilt: -0.08 });
        sparkFx(f, out, 0, 2.6, -2);
      } else if (f < REMIXES) {
        // S4b: remixes + dances — the crowd dancing, phones still up
        PHONE_CROWD.forEach(([x, z], k) => dancer(cam, t, f, out, 30 + k, x, z, true));
      } else {
        // S4c: everybody wants a piece of the kid — the ring closes around him
        kid(cam, t, f, out, "grin", { headTilt: -0.08 });
        KID_RING.forEach(([x, z], k) => dancer(cam, t, f, out, 50 + k, x, z, k % 2 === 0));
      }
      break;
    case "twist":
      if (f < TEACHER) {
        // S5a: the postman walks the street delivering the mail — and says HUSS.
        // WALK CYCLE (Kondo 4 Des 2026): his march phase comes from his POSITION
        // (distance walked / stride), never from time — 4 m at stride 0.75 m =
        // 2.67 walk cycles, so his feet can never treadmill or slide.
        const p = postmanAt(f);
        out.places.push(person(cam, { i: 2600, o: POSTMAN_O, okey: "postman" }, p.x, D0, p.z, { side: false, mirror: false },
          { mode: p.moving ? "march" : "stand", phase: (((p.x + 12) / 1.5) % 1 + 1) % 1, expr: f >= HUSS2 - 2 ? "grin" : "neutral", blink: lidAt(t, 2600, SWAPS), wave: f >= HUSS2 - 2 ? 1 : 0 }, {}));
        blob(out, p.x, D0, p.z);
        kid(cam, t, f, out, "grin", { headTilt: -0.08 });
      } else if (f < GRANDMA) {
        // S5b: the teacher at the schoolhouse chalkboard, taking the register.
        // She stands EAST of the schoolhouse (x -14, z 14.5), in the open
        // street — her earlier spots were INSIDE houses: (-18.8, 12.8) inside
        // the schoolhouse, then (-18.6, 19.4) inside the west-row house
        // (-20, 20), invisible behind its wall in both cases.
        out.places.push(person(cam, { i: 2610, o: TEACHER_O, okey: "teacher" }, -14, D0, 14.5, { side: false, mirror: false },
          { mode: "stand", expr: f >= HUSS3 - 2 ? "grin" : "neutral", blink: lidAt(t, 2610, SWAPS), wave: f >= HUSS3 - 2 ? 1 : 0 }, {}));
        blob(out, -14, D0, 14.5);
        kid(cam, t, f, out, "laugh", { headTilt: -0.08 });
      } else {
        // S5c: grandma does her push-ups in the park — same push-up stage
        // (lean override 30-42 deg, hands on the ground — see S3c)
        out.places.push(person(cam, { i: 2620, o: GRANDMA_O, okey: "grandma" }, PARK[0], D0, PARK[2], { side: true, mirror: cam.right.x < 0 },
          { mode: "stand", expr: "grin", blink: lidAt(t, 2620, SWAPS), headTilt: -0.08 },
          { mode: "push", pose: 0.6 + 0.4 * Math.abs(Math.sin(((f - GRANDMA) / 12) * Math.PI)), hand: [520, 910], lean: 30 + 12 * Math.abs(Math.sin(((f - GRANDMA) / 12) * Math.PI)), expr: "grin", blink: lidAt(t, 2620, SWAPS) }));
        blob(out, PARK[0], D0, PARK[2]);
        kid(cam, t, f, out, "laugh", { headTilt: -0.08 });
      }
      break;
    case "consequence":
      if (f < SOMETIMES) {
        // S6a: the kid centre court, the town cheering behind him
        kid(cam, t, f, out, "grin", { headTilt: -0.08 });
        CHEER_CROWD.forEach(([x, z], k) => dancer(cam, t, f, out, 60 + k, x, z));
      } else {
        // S6b: the smiling close-up — the kid who stays and practises
        kid(cam, t, f, out, f >= PRACTICES - 2 ? "grin" : "relief", { headTilt: -0.08 });
      }
      break;
    case "callback":
      // golden-hour echo of the hook: the kid smiling with his ball
      kid(cam, t, f, out, f >= SUBSCRIBE - 2 ? "grin" : "relief", { headTilt: -0.08 });
      break;
    default: break;
  }
  void ME; void NOVEMBER; void MUSIC; void NEON; void BEANIE; void PRACTICED; void DRIBBLE; void SHOOT; void PUSHUP; void HUSS1;
  void CLIP; void THIRTYSIX; void DAYS; void SEVENTY; void COUNTING; void WEEK; void REMIXES; void POSTMAN; void HUSS2;
  void TEACHER; void HUSS3; void GRANDMA; void HUSS4; void KID2; void VIRAL; void BECAUSE; void SOMETIMES; void PRACTICES;
  void SUBSCRIBE; void DAY; void COURT; void HOOP; void SCHOOL; void PARK; void STREET_Z; void ballAt;
  void viewOf; void fxNote; void fxBurst;
  return out;
};
export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
