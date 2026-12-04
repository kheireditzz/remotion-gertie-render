// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for the
// Burglar Who Only Moved Furniture (Video 72).
// The burglar (black hoodie + black cap at night; grey day suit for the twist),
// the dad (blue pajamas + moustache, confused -> panicked -> asleep), the mom,
// the daughter (pink pajamas), the police officer (navy uniform + cap), the cat.
// Cards live on the NOINK layer so the world ink pass never outlines their quads.
// KUALITAS REFERENSI — VIDEO ES PUTER + RICKS CLIPS: characters are BIG in frame
// (medium/close-up dominant, 60-70% of frame height) — the cameras in story.ts
// sit close for that; the cast here keeps everyone whole and readable at those
// distances. Wajah besar, ekspresi JELAS (panik vs tenang/smug).
// Aksi HARUS realistis kayak orang beneran: cara menggeser sofa (sofa 3D
// bergeser pelan dengan ayah masih di atasnya — posisi ayah mengikuti sofaAt),
// cara mengunci pintu (tangan memutar kunci 90°, lockAt), cara berkemah di
// sofa (duduk bersandar, pemukul di tangan, headlamp menyala), cara memegang
// kunci (telapak tangan terbuka, SATU kunci kuningan di tengah).
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, townsfolk, fxBurst, fxPuff, fxShadow, fxContact,
  Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import {
  FPS, D0, SHOTS, smooth, clamp01, V3,
  LEFT_END, COUCH_Q, FRIDGE, MIND, POLICE, LAUGHED, LOCKING, BED, WALL,
  THREE_AM, BAT, WOKE, MOVED, HALFWAY, SOLD, BUYER, KEY, HALF_PRICE,
  SUBSCRIBE, DAY_END,
  sofaAt, lockAt, walkPhase, PUSH_START,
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

// ---------------- outfits (warna = identitas) ----------------
/** The burglar: black hoodie (kangaroo pocket + drawstrings) + black knit
 *  beanie + mask + gloves — the SAME outfit in every shot, night and day, so
 *  the S9 twist reads in 1 second (the "buyer" IS the burglar; the family
 *  just doesn't notice). Eyes stay fully readable under the mask. */
const BURGLAR_O: Outfit = { jacket: "#1a1a22", pants: "#1a1a22", boots: "#111116", hat: "beanie", cap: "#111116", buttons: "#2a2a30", mask: true, hoodie: true, skin: "#e8b88a" };
/** The dad: blue CHECK pajamas + collar + buttons + moustache — reads "dad at
 *  home" in 1 second. Same outfit in every shot. */
const DAD_O: Outfit = { jacket: "#7a9ac9", pants: "#7a9ac9", boots: "#4a5a7a", hat: "hair", hair: "#5a3b2a", moustache: "#4a3426", pattern: "check", collar: "#efe8d2", skin: "#ffe2c2" };
/** The mom: rose housecoat/daster with waist tie + V-neck trim + brown hair. */
const MOM_O: Outfit = { jacket: "#c25a7a", pants: "#5a3b52", boots: "#4a3426", hat: "hair", hair: "#3b2a1a", dress: "#c25a7a", belt: "#8a3b52", skin: "#f5c9a0" };
/** The daughter: pink STRIPED pajamas, kid build (shorter, bigger head). */
const DAUGHTER_O: Outfit = { jacket: "#e88aa8", pants: "#e88aa8", boots: "#f4f1ea", hat: "hair", hair: "#2a2018", pattern: "stripe", skin: "#ffe2c2", build: "kid" };
/** The police officer: navy uniform + navy cap with gold badge + chest star
 *  badge + epaulettes + gold buttons + belt — reads "police" in 1 second. */
const OFFICER_O: Outfit = { jacket: "#2a3a5e", pants: "#2a3a5e", boots: "#1a1a22", hat: "cap", cap: "#1e2c4a", buttons: "#e8c45a", belt: "#1a1a22", badge: true, skin: "#c99067" };

/** the burglar, wherever he is (night outfit or day suit) */
type WalkOpt = { mode: "march" | "stroll"; phase: number };
type PushOpt = { pose: number; hand: [number, number] };
/** a walk segment: LINEAR position (constant speed v = dist/dur) + rig phase
 *  from the repo formula walkPhase (speed = freq * PI / 2, so walkPhase / 2 PI
 *  advances exactly freq = v / stride cycles/s). Feet and ground stay in
 *  perfect sync: distance covered = stride * cycles, always. Head nod =
 *  sin(phase * 2 PI) * 0.05, applied by the caller as headTilt. */
const walk = (f: number, f0: number, f1: number, from: [number, number], to: [number, number], stride = 0.8, offset = 0) => {
  const elapsed = Math.max(0, (f - f0) / FPS), dur = Math.max(0.01, (f1 - f0) / FPS);
  const u = clamp01((f - f0) / Math.max(1, f1 - f0));
  const dx = to[0] - from[0], dz = to[1] - from[1], dist = Math.hypot(dx, dz);
  const v = dist / dur, freq = v / stride;
  const phase = walkPhase(elapsed, (freq * Math.PI) / 2, offset) / (2 * Math.PI);
  return { x: from[0] + dx * u, z: from[1] + dz * u, phase: ((phase % 1) + 1) % 1, done: f >= f1, v, freq };
};
const nod = (phase: number) => Math.sin(phase * 2 * Math.PI) * 0.05;
const burglar = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, y: number, z: number, view: { side: boolean; mirror: boolean }, opts: { look?: number; blink?: number | boolean; headTilt?: number; tilt?: number; mode?: "stand" | "sit"; walk?: WalkOpt; push?: PushOpt } = {}) => {
  const swaps = [LEFT_END / FPS, BUYER / FPS, KEY / FPS];
  out.places.push(person(cam, { i: 7200, o: BURGLAR_O, okey: "burglar" }, x, y, z, view,
    { mode: opts.walk?.mode ?? opts.mode ?? "stand", expr, blink: opts.blink !== undefined ? opts.blink : lidAt(t, 7200, swaps), headTilt: opts.headTilt ?? 0,
      look: opts.look ?? 0, tilt: opts.tilt ?? 0, prop: null, phase: opts.walk?.phase ?? 0 },
    opts.push ? { mode: "push", pose: opts.push.pose, hand: opts.push.hand, stride: 1 }
      : opts.walk ? { mode: opts.walk.mode === "stroll" ? "march" : opts.walk.mode, phase: opts.walk.phase, stride: 1 }
      : { mode: "stand", phase: 0, stride: 1 }));
  blob(out, x, y, z);
};
/** the dad, wherever he is. Sitting: on the sofa (S7) — his card follows
 *  sofaAt(f), so when the sofa slides he slides WITH it (the joke). */
const dad = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, y: number, z: number, view: { side: boolean; mirror: boolean }, opts: { look?: number; blink?: number | boolean; headTilt?: number; tilt?: number; mode?: "stand" | "sit"; wave?: number; walk?: WalkOpt } = {}) => {
  const swaps = [COUCH_Q / FPS, MIND / FPS, LAUGHED / FPS, WOKE / FPS, MOVED / FPS];
  out.places.push(person(cam, { i: 7210, o: DAD_O, okey: "dad" }, x, y, z, view,
    { mode: opts.walk?.mode ?? opts.mode ?? "stand", expr, blink: opts.blink !== undefined ? opts.blink : lidAt(t, 7210, swaps),
      headTilt: opts.headTilt ?? 0, look: opts.look ?? 0, tilt: opts.tilt ?? 0, wave: opts.wave ?? 0, prop: null, phase: opts.walk?.phase ?? 0 },
    opts.walk ? { mode: opts.walk.mode === "stroll" ? "march" : opts.walk.mode, phase: opts.walk.phase, stride: 1 } : { mode: "stand", phase: 0, stride: 1 }));
  blob(out, x, y, z);
};
/** the mom, front-facing */
const mom = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, z: number, opts: { headTilt?: number; wave?: number; walk?: WalkOpt } = {}) => {
  out.places.push(person(cam, { i: 7220, o: MOM_O, okey: "mom" }, x, 0, z, { side: false, mirror: false },
    { mode: opts.walk?.mode ?? "stand", expr, blink: lidAt(t, 7220, []), headTilt: opts.headTilt ?? 0, wave: opts.wave ?? 0, phase: opts.walk?.phase ?? 0 }, {}));
  blob(out, x, 0, z);
};
/** the daughter */
const daughter = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, y: number, z: number, opts: { headTilt?: number; mode?: "stand" | "sit"; walk?: WalkOpt } = {}) => {
  out.places.push(person(cam, { i: 7230, o: DAUGHTER_O, okey: "daughter" }, x, y, z, { side: false, mirror: false },
    { mode: opts.walk?.mode ?? opts.mode ?? "stand", expr, blink: lidAt(t, 7230, [THREE_AM / FPS]), headTilt: opts.headTilt ?? 0, phase: opts.walk?.phase ?? 0 }, {}));
  blob(out, x, y, z);
};
/** the police officer */
const officer = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, z: number, view: { side: boolean; mirror: boolean }, opts: { walk?: WalkOpt } = {}) => {
  out.places.push(person(cam, { i: 7240, o: OFFICER_O, okey: "officer" }, x, 0, z, view,
    { mode: opts.walk?.mode ?? "stand", expr, blink: lidAt(t, 7240, [LAUGHED / FPS]), phase: opts.walk?.phase ?? 0 },
    opts.walk ? { mode: opts.walk.mode === "stroll" ? "march" : opts.walk.mode, phase: opts.walk.phase, stride: 1 } : { mode: "stand", phase: 0, stride: 1 }));
  blob(out, x, 0, z);
};

// ---------------- Fx drawings: props with more detail than the flat characters ----------------
/** a wooden baseball bat, upright (canvas 200x400): barrel + handle + knob +
 *  grain lines. 100% realistis: kayu coklat muda, barrel tebal di atas,
 *  gagang tipis di bawah, knob bundar — DAN DIGENGGAM tangan berlengan
 *  (piyama biru): tangan membungkus gagang + lengan masuk dari bawah kartu,
 *  supaya bat TIDAK PERNAH melayang (pelajaran Slow Eddie v2 f32). */
const drawBaseballBat = (p: Pen) => {
  // forearm (pajama sleeve) entering from the bottom of the card
  p.stroke([[52, 400], [88, 318]], 34, "#7a9ac9");
  p.stroke([[52, 400], [88, 318]], 26, "#6a8ab9");
  p.poly([[72, 330], [104, 330], [100, 306], [76, 306]], "#efe8d2", 2); // cuff
  p.poly([[78, 18], [122, 18], [112, 210], [88, 210]], "#c9a06a", 5); // barrel
  p.stroke([[88, 40], [88, 200]], 3, "#a8825a");
  p.stroke([[112, 40], [112, 200]], 3, "#a8825a");
  p.ell(100, 22, 22, 12, "#d8b078", 4); // barrel end
  p.poly([[88, 210], [112, 210], [108, 320], [92, 320]], "#b08a5e", 5); // handle
  p.poly([[90, 280], [110, 280], [110, 320], [90, 320]], "#3a2a1c", 3); // grip tape
  p.ell(100, 332, 20, 12, "#8a6a44", 4); // knob
  // gripping hand wrapped around the handle (fingers across, thumb on the side)
  p.ell(100, 296, 26, 20, "#ffe2c2", 4); // fist
  for (let i = 0; i < 3; i++) {
    const fy = 288 + i * 10;
    p.stroke([[82, fy], [118, fy]], 4, "#d8a06a"); // finger lines
  }
  p.stroke([[122, 292], [134, 308]], 8, "#ffe2c2"); // thumb
};
/** a headlamp: dark strap + lamp body + glowing lens (on) / dull lens (off).
 *  The glow is the warm light in the dark S7a shot. */
const drawHeadlamp = (on: boolean) => (p: Pen) => {
  p.poly([[10, 40], [290, 40], [290, 80], [10, 80]], "#2a2a30", 4); // strap
  p.poly([[118, 28], [182, 28], [182, 92], [118, 92]], "#3a3a44", 4); // lamp body
  if (on) {
    p.ell(150, 60, 36, 36, "rgba(255,210,74,0.35)", 0); // glow halo
    p.ell(150, 60, 24, 24, "#ffd24a", 4); // lens
    p.ell(150, 60, 12, 12, "#fff8d8", 0); // hot centre
  } else {
    p.ell(150, 60, 22, 22, "#8a8a86", 4); // dull lens
  }
};
/** a hand gripping a key at the front-door lock (canvas 400x300): lock plate
 *  with keyhole + the hand below the bow. The KEY itself is a separate small
 *  card (drawKeyTurn) so it can rotate 90 deg on lockAt without the hand moving. */
const drawLockHand = (p: Pen) => {
  // lock plate (brass) + keyhole
  p.poly([[270, 70], [380, 70], [380, 230], [270, 230]], "#c9a24e", 5);
  p.ell(325, 150, 16, 16, "#2a2a30", 3);
  p.poly([[318, 150], [332, 150], [336, 190], [314, 190]], "#2a2a30", 0);
  // forearm (pajama sleeve) entering from the bottom-left of the card, so
  // the hand is visibly attached to an arm (no floating hand)
  p.stroke([[150, 260], [70, 300]], 34, "#7a9ac9");
  p.stroke([[150, 260], [70, 300]], 26, "#6a8ab9");
  p.poly([[128, 268], [160, 244], [176, 262], [146, 284]], "#efe8d2", 2); // cuff
  // hand: palm + 3 fingers curled around the key bow (below the bow)
  p.ell(150, 210, 52, 40, "#ffe2c2", 5); // palm
  for (let i = 0; i < 3; i++) {
    const fy = 186 + i * 18;
    p.stroke([[118, fy], [182, fy]], 10, "#e8b88a"); // finger lines
  }
  p.stroke([[196, 200], [216, 176]], 10, "#ffe2c2"); // thumb
};
/** the key alone (canvas 200x200), drawn with the keyhole at the canvas CENTRE
 *  so the Fx rot spins it around the lock axis: bow above centre, short stem
 *  to the centre. Rotates -90 deg as lockAt goes 0 -> 1. */
const drawKeyTurn = (p: Pen) => {
  p.ell(100, 62, 38, 38, "#d8a03a", 5); // bow
  p.ell(100, 62, 16, 16, "#8a6a22", 3); // bow hole
  p.poly([[88, 96], [112, 96], [112, 104], [88, 104]], "#d8a03a", 3); // stem
  p.stroke([[92, 100], [108, 100]], 3, "#f2d07a");
};
/** ONE brass key in an open palm (canvas 500x300) — the S9b twist close-up.
 *  Palm facing the camera, fingers up, thumb out; the key lies across the
 *  palm, bow left, teeth down. Must read as ONE key in 1 second. The palm is
 *  NOT floating: a grey suit sleeve + cuff + wrist enter from the bottom of
 *  the card (the burglar's arm — pelajaran Slow Eddie v2 f32). */
const drawKeyPalm = (p: Pen) => {
  // forearm (black hoodie sleeve) + cuff, entering from the bottom — drawn
  // FIRST so the palm overlaps the wrist
  p.poly([[205, 300], [295, 300], [288, 228], [212, 228]], "#1a1a22", 4); // sleeve
  p.poly([[210, 248], [290, 248], [288, 230], [212, 230]], "#2a2a30", 3); // cuff
  p.poly([[218, 232], [282, 232], [280, 210], [220, 210]], "#e8b88a", 3); // wrist
  // open palm
  p.ell(250, 185, 112, 82, "#ffe2c2", 5);
  for (let i = 0; i < 4; i++) {
    const x = 178 + i * 48;
    p.stroke([[x, 120], [x - 4, 62]], 17, "#ffe2c2"); // fingers (tebal, kulit)
    p.dot(x - 4, 58, 4, "#ffe2c2");
  }
  p.stroke([[352, 170], [398, 128]], 17, "#ffe2c2"); // thumb
  p.dot(400, 126, 4, "#ffe2c2");
  // the ONE key across the palm: blade + teeth + bow
  p.poly([[150, 168], [330, 168], [330, 192], [150, 192]], "#d8a03a", 5); // blade
  p.stroke([[160, 174], [320, 174]], 4, "#f2d07a"); // brass shine
  p.poly([[296, 192], [306, 192], [306, 210], [296, 210]], "#d8a03a", 3); // tooth 1
  p.poly([[316, 192], [324, 192], [324, 204], [316, 204]], "#d8a03a", 3); // tooth 2
  p.ell(128, 180, 36, 36, "#d8a03a", 5); // bow
  p.ell(128, 180, 14, 14, "#ffe2c2", 3); // bow hole (palm shows through)
  p.dot(128, 180, 5, "#8a6a22");
};
/** the family cat, sitting (canvas 300x400): orange tabby, ears, stripes,
 *  curled tail. Sits on the sofa arm next to the burglar in S10. */
const drawCat = (p: Pen) => {
  // tail curled around the base
  p.stroke([[210, 330], [260, 330], [272, 290], [250, 262]], 16, "#d87a2a");
  // body (sitting) + chest
  p.ell(150, 250, 82, 112, "#e88a3a", 5);
  p.ell(150, 270, 52, 78, "#f2b078", 0);
  // stripes on the body
  for (const sy of [200, 240, 280] as const) p.stroke([[86, sy], [214, sy]], 5, "#c96a22");
  // head + ears
  p.poly([[96, 108], [118, 52], [142, 100]], "#e88a3a", 4);
  p.poly([[158, 100], [182, 52], [204, 108]], "#e88a3a", 4);
  p.poly([[106, 96], [118, 66], [132, 94]], "#f2b078", 0);
  p.poly([[168, 94], [182, 66], [194, 96]], "#f2b078", 0);
  p.ell(150, 128, 64, 56, "#e88a3a", 5);
  // stripes on the forehead
  for (const sx of [128, 150, 172] as const) p.stroke([[sx, 78], [sx, 98]], 4, "#c96a22");
  // eyes (green, half-lidded = smug cat) + nose + mouth + whiskers
  p.ell(126, 122, 10, 6, "#3a6a2a", 0);
  p.ell(174, 122, 10, 6, "#3a6a2a", 0);
  p.dot(126, 122, 3); p.dot(174, 122, 3);
  p.poly([[142, 142], [158, 142], [150, 152]], "#d85a6a", 3); // nose
  p.stroke([[150, 152], [150, 164]], 3, "#8a5a3c");
  p.stroke([[150, 164], [138, 172]], 3, "#8a5a3c");
  p.stroke([[150, 164], [162, 172]], 3, "#8a5a3c");
  for (const s of [-1, 1] as const) {
    p.stroke([[90, 140], [50, 132 + s * 8]], 2, "#efe2c2");
    p.stroke([[210, 140], [250, 132 + s * 8]], 2, "#efe2c2");
  }
  // front paws
  p.ell(120, 352, 20, 14, "#e88a3a", 4);
  p.ell(180, 352, 20, 14, "#e88a3a", 4);
};
/** a cardboard packing box (canvas 400x300): brown box + tape cross + flaps.
 *  100% realistis: kotak kardus coklat, selotip di tengah, tutup terlipat —
 *  DIANGKAT DENGAN DUA TANGAN: tangan berkulit di kedua sisi kotak + lengan
 *  (sleeve warna pembawa) masuk dari bawah kartu, supaya kardus TIDAK
 *  melayang (pelajaran Slow Eddie v2 f32). */
const drawCardboardBox = (sleeve: string) => (p: Pen) => {
  // forearms (sleeves) entering from the bottom corners — drawn FIRST
  p.stroke([[66, 190], [30, 300]], 28, sleeve);
  p.stroke([[334, 190], [370, 300]], 28, sleeve);
  p.poly([[52, 200], [82, 200], [78, 178], [56, 178]], "#efe8d2", 2); // left cuff
  p.poly([[318, 200], [348, 200], [344, 178], [322, 178]], "#efe8d2", 2); // right cuff
  p.poly([[60, 90], [340, 90], [340, 260], [60, 260]], "#c9a06a", 5); // front
  p.poly([[60, 90], [110, 50], [360, 50], [340, 90]], "#d8b078", 4); // top flap
  p.poly([[185, 50], [215, 50], [215, 260], [185, 260]], "rgba(220,200,160,0.9)", 0); // tape
  p.stroke([[60, 90], [340, 90]], 3, "#8a6a44");
  p.stroke([[110, 50], [110, 90]], 3, "#8a6a44");
  p.stroke([[80, 120], [320, 120]], 3, "rgba(138,106,68,0.5)");
  // two hands gripping the box sides (fingers curled over the front face)
  for (const hx of [66, 334] as const) {
    p.ell(hx, 178, 24, 18, "#ffe2c2", 4); // hand
    for (let i = 0; i < 3; i++) {
      const fy = 170 + i * 10;
      p.stroke([[hx - 16, fy], [hx + 16, fy]], 4, "#d8a06a"); // finger lines
    }
  }
};
/** a signed paper (canvas 400x300): white sheet + text lines + signature
 *  squiggle + red wax seal. On the coffee table in S9a. */
const drawPaper = (p: Pen) => {
  p.poly([[40, 30], [360, 30], [360, 270], [40, 270]], "#f7f1e1", 4); // sheet
  p.poly([[40, 30], [360, 30], [340, 10], [60, 10]], "#efe8d2", 3); // top edge
  for (let i = 0; i < 5; i++) p.stroke([[60, 80 + i * 28], [340 - (i % 2) * 40, 80 + i * 28]], 4, "#8a8a86"); // text lines
  p.stroke([[220, 220], [250, 205], [270, 228], [300, 208], [330, 222]], 4, "#2a2a30"); // signature
  p.ell(80, 225, 18, 18, "#c8352c", 3); // wax seal
};

/** a black-gloved hand gripping a horizontal sill edge (canvas 200x200) —
 *  the burglar's hands on the window sill while he climbs in (S1): palm
 *  above the sill line, four fingers curled over and down the edge, thumb on
 *  the side. Contact visible, never a floating hand. */
const drawGlovedHand = (p: Pen) => {
  p.poly([[58, 30], [142, 30], [148, 100], [52, 100]], "#1c1c22", 4); // palm
  p.poly([[58, 30], [142, 30], [140, 8], [60, 8]], "#24242c", 3); // cuff
  for (let i = 0; i < 4; i++) {
    const fx = 66 + i * 22;
    p.stroke([[fx, 98], [fx, 138]], 15, "#24242c"); // finger over the edge
    p.stroke([[fx, 98], [fx, 138]], 11, "#1c1c22");
  }
  p.stroke([[52, 70], [30, 95]], 14, "#1c1c22"); // thumb
  p.stroke([[52, 70], [30, 95]], 10, "#24242c");
};
/** a gloved hand gripping a pen, signing (canvas 200x200) — S9a: the
 *  burglar's other hand holds the pen while he signs the papers. Forearm
 *  (black hoodie) enters from the top-left, fist grips the pen, tip points
 *  down to the paper. */
const drawPen = (p: Pen) => {
  p.stroke([[12, 12], [88, 102]], 30, "#1a1a22"); // forearm (hoodie)
  p.stroke([[12, 12], [88, 102]], 22, "#24242c");
  p.poly([[72, 96], [100, 84], [108, 104], [82, 116]], "#2a2a30", 2); // cuff
  p.band([[78, 148], [122, 72]], "#2a3a5e", 7, 1.5, "round"); // pen barrel
  p.poly([[78, 148], [70, 162], [86, 158]], "#c9ccd2", 2); // pen tip
  p.stroke([[116, 78], [126, 96]], 3, "#e8c45a"); // clip
  p.ell(98, 112, 24, 19, "#1c1c22", 4); // gloved fist around the pen
  for (let i = 0; i < 3; i++) {
    const fy = 104 + i * 9;
    p.stroke([[82, fy], [114, fy]], 4, "#2a2a30"); // finger lines
  }
};

/** everything with a face in shot `id` at time t (frame f) */
export const stage = (id: number, t: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1];
  LNAME = s.light;
  findSun(cam, SUN);
  void smooth;
  const sofa = sofaAt(f);
  switch (s.crowd) {
    case "hook": {
      // S1: the burglar SNEAK-WALKS in from the right (walk cycle: slow
      // "stroll", hunched tilt 0.18, stride 0.45 m, ~1.6 steps/s — feet and
      // ground in perfect sync via walk()), reaches the window at f=90,
      // then stands FRONT view staring at the camera (stop-scroll hook) with
      // gloved hands on the sill. Camera cuts to the window CU at f=90 (S1b)
      // so he fills 60%+ of the frame — the wide alone left him too small.
      // Rain is the 3D group in build.ts (visible in S1 only).
      if (f < 90) {
        const w = walk(f, 0, 90, [3.6, -7.2], [1.25, -9.0], 0.45);
        burglar(cam, t, f, out, "stern", w.x, 0, w.z, viewOf(cam, w.x, w.z, -0.79, -0.61),
          { tilt: 0.18, headTilt: nod(w.phase), walk: { mode: "stroll", phase: w.phase } });
      } else {
        burglar(cam, t, f, out, "stern", 1.25, 0, -9.0, { side: false, mirror: false }, { tilt: 0.15 });
        // gloved hands gripping the window sill (climbing in — contact visible)
        out.fx.push({ key: "sillHandL", cw: 200, ch: 200, draw: drawGlovedHand,
          x: 0.95, y: 1.02, z: -9.32, w: 0.18, h: 0.18 });
        out.fx.push({ key: "sillHandR", cw: 200, ch: 200, draw: drawGlovedHand,
          x: 1.55, y: 1.02, z: -9.32, w: 0.18, h: 0.18 });
      }
      break;
    }
    case "living": {
      // S2: dad WALKS to the sofa (march, 1.37 m/s, stride 0.8 m), then stops
      // and stares at it, confused; mom shrugs beside him. Sofa is the 3D
      // group behind them (build.ts).
      if (f < 240) {
        const w = walk(f, 147, 240, [2.5, 12.5], [-0.8, 9.8], 0.8);
        dad(cam, t, f, out, "nervous", w.x, 0, w.z, viewOf(cam, w.x, w.z, -0.77, -0.63),
          { headTilt: nod(w.phase), walk: { mode: "march", phase: w.phase } });
      } else {
        dad(cam, t, f, out, "nervous", -0.8, 0, 9.8, viewOf(cam, -0.8, 9.8, 0, -1), { headTilt: 0.15 });
      }
      mom(cam, t, f, out, "neutral", 1.8, 10.2, { wave: 1 });
      break;
    }
    case "kitchen": {
      // S3: dad WALKS to the fridge (march, 0.99 m/s), then stands facing it
      // (east), scratching his head — "losing his mind".
      if (f < 350) {
        const w = walk(f, 281, 350, [10.2, 12.5], [11.3, 10.5], 0.8);
        dad(cam, t, f, out, "dazed", w.x, 0, w.z, viewOf(cam, w.x, w.z, 0.48, -0.88),
          { headTilt: nod(w.phase), walk: { mode: "march", phase: w.phase } });
      } else {
        dad(cam, t, f, out, "dazed", 11.3, 0, 10.5, viewOf(cam, 11.3, 10.5, 1, 0), { headTilt: 0.2 });
      }
      break;
    }
    case "police": {
      // S4: OTS-style 3/4 — officer big at the right foreground (laughs from
      // LAUGHED), dad embarrassed by the sofa, mom nervous beside him. At
      // f=640 the officer WALKS back to the front door (slow stroll, still
      // laughing — "laughed all the way back to his car"), exiting at the
      // east wall. No car is built: he walks out the door, the car is off-
      // screen (the narration carries it).
      const laugh = f >= LAUGHED - 2;
      if (f < 640) {
        officer(cam, t, f, out, laugh ? "laugh" : "stern", 4.0, 11.5, viewOf(cam, 4.0, 11.5, -1, 0));
      } else {
        const w = walk(f, 640, 724, [4.0, 11.5], [5.2, 10.9], 0.8);
        officer(cam, t, f, out, "laugh", w.x, w.z, viewOf(cam, w.x, w.z, 0.89, -0.45),
          { walk: { mode: "stroll", phase: w.phase } });
      }
      dad(cam, t, f, out, "nervous", -0.6, 0, 9.6, viewOf(cam, -0.6, 9.6, 1, 0), { headTilt: 0.1 });
      mom(cam, t, f, out, "nervous", 1.6, 10.6, {});
      break;
    }
    case "lock": {
      // S5a: dad at the front door (east wall), hand turning the key in the
      // lock — the key rotates 90 deg right on "locking" (lockAt). Hand + key
      // are separate Fx cards so the key spins around the lock axis while the
      // hand stays put: 100% realistis, semua titik kontak kelihatan.
      dad(cam, t, f, out, "stern", 4.3, 0, 11.0, viewOf(cam, 4.3, 11.0, 1, 0), {});
      out.fx.push({ key: "lockHand", cw: 400, ch: 300, draw: drawLockHand,
        x: 4.78, y: 1.25, z: 11.02, w: 0.5, h: 0.38 });
      out.fx.push({ key: `keyTurn${Math.round(lockAt(f) * 10)}`, cw: 200, ch: 200, draw: drawKeyTurn,
        x: 4.9, y: 1.3, z: 11.06, w: 0.22, h: 0.22, rot: -lockAt(f) * 1.57 });
      break;
    }
    case "bedroom": {
      // S5b: morning — dad WALKS in from the bedroom door (march, 1.25 m/s),
      // then stands by the bed, which is pressed against the north wall
      // (built that way in build.ts). High angle shows the gap on the far
      // side of the bed. Mom stands shocked by the bed.
      if (f < 900) {
        const w = walk(f, 790, 900, [-8.6, 13.8], [-10.2, 9.5], 0.8);
        dad(cam, t, f, out, "dazed", w.x, 0, w.z, viewOf(cam, w.x, w.z, -0.35, -0.94),
          { headTilt: nod(w.phase), walk: { mode: "march", phase: w.phase } });
      } else {
        dad(cam, t, f, out, "dazed", -10.2, 0, 9.5, viewOf(cam, -10.2, 9.5, 0, -1), { headTilt: 0.2 });
      }
      mom(cam, t, f, out, "shock", -12.2, 10.0, {});
      break;
    }
    case "daughter":
      // S6: 3 a.m. — the daughter sits up in bed listening (head tilted,
      // "shock"), the wall clock behind her reads 3:00 (build.ts texture),
      // warm night lamp glowing.
      daughter(cam, t, f, out, "shock", 9.8, 0.5, 18.9, { headTilt: 0.2, mode: "sit" });
      break;
    case "camp": {
      // S7a: dad WALKS to the sofa to camp (march, bat in his right hand at
      // his side, headlamp ON), SITS (f=1130), then FALLS ASLEEP (f>=1145:
      // eyes closed, head tilted). At f=1145 the camera cuts to S7a2 and the
      // BURGLAR pushes the sofa from the east side — bodySide "push" rig
      // (braced lunge, lean 14 deg, both hands locked on the sofa arm, body
      // shuffling west WITH the sofa as sofaAt slides). Dad is asleep, so he
      // never catches him: the mystery stays, the push is fully visible.
      // Bat + headlamp are Fx cards ON the dad: the bat is GRIPPED by a hand
      // with a forearm (drawBaseballBat), the headlamp strap wraps his head
      // (w 0.42, wider than the head) — no floating props.
      if (f < 1130) {
        const w = walk(f, 1072, 1130, [1.5, 11.0], [sofa.x, sofa.z + 0.15], 0.8);
        dad(cam, t, f, out, "stern", w.x, 0, w.z, viewOf(cam, w.x, w.z, -0.48, -0.88),
          { headTilt: nod(w.phase), walk: { mode: "march", phase: w.phase } });
        out.fx.push({ key: "bat", cw: 200, ch: 400, draw: drawBaseballBat,
          x: w.x - 0.36, y: 0.88, z: w.z + 0.25, w: 0.3, h: 0.6, rot: 0.15 });
        out.fx.push({ key: "headlampOn", cw: 300, ch: 120, draw: drawHeadlamp(true),
          x: w.x, y: 1.26, z: w.z + 0.25, w: 0.42, h: 0.17 });
      } else if (f < PUSH_START) {
        // sitting awake, bat on his lap, headlamp on
        dad(cam, t, f, out, "stern", sofa.x, 0, sofa.z + 0.15, { side: false, mirror: false },
          { mode: "sit", blink: 0.5 });
        out.fx.push({ key: "bat", cw: 200, ch: 400, draw: drawBaseballBat,
          x: sofa.x - 0.38, y: 0.72, z: sofa.z + 0.32, w: 0.3, h: 0.6, rot: 0.45 });
        out.fx.push({ key: "headlampOn", cw: 300, ch: 120, draw: drawHeadlamp(true),
          x: sofa.x, y: 1.26, z: sofa.z + 0.32, w: 0.42, h: 0.17 });
      } else {
        // asleep on the sofa (eyes closed, head tilted) while the burglar
        // pushes it from the east side — hands on the sofa arm, leaning in
        const pose = smooth((f - PUSH_START) / 40);
        dad(cam, t, f, out, "neutral", sofa.x, 0, sofa.z + 0.15, { side: false, mirror: false },
          { mode: "sit", blink: 1, headTilt: 0.3 });
        out.fx.push({ key: "bat", cw: 200, ch: 400, draw: drawBaseballBat,
          x: sofa.x - 0.38, y: 0.72, z: sofa.z + 0.32, w: 0.3, h: 0.6, rot: 0.45 });
        out.fx.push({ key: "headlampOn", cw: 300, ch: 120, draw: drawHeadlamp(true),
          x: sofa.x, y: 1.26, z: sofa.z + 0.32, w: 0.42, h: 0.17 });
        burglar(cam, t, f, out, "stern", sofa.x + 1.3, 0, 8.2, viewOf(cam, sofa.x + 1.3, 8.2, -1, 0),
          { push: { pose, hand: [440, 640] } });
      }
      break;
    }
    case "wake": {
      // S7b: morning — dad wakes up DAZED on the sofa that has slid -0.35 m
      // (sofaAt moves him with it). Bat lies beside him, headlamp OFF.
      // A soft dust puff at the sofa feet marks where it slid.
      dad(cam, t, f, out, "dazed", sofa.x, 0, sofa.z + 0.15, { side: false, mirror: false },
        { mode: "sit", blink: 0.5, headTilt: 0.2 });
      out.fx.push({ key: "batLying", cw: 200, ch: 400, draw: drawBaseballBat,
        x: sofa.x + 0.48, y: 0.55, z: sofa.z + 0.32, w: 0.3, h: 0.6, rot: 1.25 });
      out.fx.push({ key: "headlampOff", cw: 300, ch: 120, draw: drawHeadlamp(false),
        x: sofa.x, y: 1.26, z: sofa.z + 0.32, w: 0.42, h: 0.17 });
      if (f >= 1208 && f < 1275) {
        out.fx.push({ key: `slideDust_${Math.round(f / 10)}`, cw: 200, ch: 200,
          draw: (p) => fxPuff(p, 0.5), x: sofa.x + 0.6, y: 0.25, z: sofa.z + 0.4, w: 0.8, h: 0.8, soft: true });
      }
      break;
    }
    case "moving": {
      // S8a (f < 1420): the sofa is halfway across the room (sofaAt -2.6 m),
      // the family WALKS while carrying cardboard boxes (slow stroll, boxes
      // gripped with two visible hands + forearms — drawCardboardBox). The
      // boxes ride at chest height, tracking each carrier.
      // S8b (f >= 1420): exterior — dad + mom in the yard by the FOR SALE
      // sign, carrying a box.
      if (f < 1420) {
        const wd = walk(f, 1351, 1420, [-1.8, 12.2], [-1.0, 11.0], 0.8);
        dad(cam, t, f, out, "neutral", wd.x, 0, wd.z, viewOf(cam, wd.x, wd.z, 0.55, -0.83),
          { headTilt: nod(wd.phase), walk: { mode: "stroll", phase: wd.phase } });
        out.fx.push({ key: "boxDad", cw: 400, ch: 300, draw: drawCardboardBox("#7a9ac9"),
          x: wd.x, y: 1.05, z: wd.z + 0.25, w: 0.55, h: 0.42 });
        const wm = walk(f, 1351, 1420, [2.2, 12.8], [1.5, 11.5], 0.8);
        mom(cam, t, f, out, "neutral", wm.x, wm.z, { walk: { mode: "stroll", phase: wm.phase } });
        out.fx.push({ key: "boxMom", cw: 400, ch: 300, draw: drawCardboardBox("#d98a8a"),
          x: wm.x, y: 1.05, z: wm.z + 0.25, w: 0.5, h: 0.38 });
        const wk = walk(f, 1351, 1420, [3.4, 11.8], [2.8, 10.5], 0.8);
        daughter(cam, t, f, out, "neutral", wk.x, 0, wk.z, { walk: { mode: "stroll", phase: wk.phase } });
        out.fx.push({ key: "boxKid", cw: 400, ch: 300, draw: drawCardboardBox("#f2a0c0"),
          x: wk.x, y: 0.95, z: wk.z + 0.25, w: 0.4, h: 0.3 });
        if (f >= 1351 && f < 1420) {
          out.fx.push({ key: `slideDust2_${Math.round(f / 10)}`, cw: 200, ch: 200,
            draw: (p) => fxPuff(p, 0.5), x: sofa.x + 0.6, y: 0.25, z: sofa.z + 0.4, w: 0.8, h: 0.8, soft: true });
        }
      } else {
        dad(cam, t, f, out, "neutral", 3.0, 0, -3.5, viewOf(cam, 3.0, -3.5, 0, -1), {});
        out.fx.push({ key: "boxYard", cw: 400, ch: 300, draw: drawCardboardBox("#7a9ac9"),
          x: 3.0, y: 1.05, z: -3.25, w: 0.55, h: 0.42 });
        mom(cam, t, f, out, "neutral", 5.8, -4.0, {});
      }
      break;
    }
    case "twist": {
      // S9a (f < 1592): the buyer signs the papers at the coffee table — the
      // burglar in a DAY SUIT (same face, no cap). Dad + mom watch, shocked.
      // S9b (f >= 1592): CU — ONE brass key in his open palm.
      if (f < 1592) {
        burglar(cam, t, f, out, "smile", 0, 0, 9.6, { side: false, mirror: false }, { tilt: 0.22 });
        out.fx.push({ key: "paper", cw: 400, ch: 300, draw: drawPaper,
          x: 0, y: 0.84, z: 10.8, w: 0.45, h: 0.34, flat: true, rot: 0 });
        // his other hand holds the pen, signing the papers
        out.fx.push({ key: "pen", cw: 200, ch: 200, draw: drawPen,
          x: -0.12, y: 0.9, z: 10.35, w: 0.3, h: 0.3, rot: -0.3 });
        dad(cam, t, f, out, "shock", -1.8, 0, 11.5, { side: false, mirror: false }, {});
        mom(cam, t, f, out, "shock", 1.8, 11.5, {});
      } else {
        burglar(cam, t, f, out, "smile", 0, 0, 10.0, { side: false, mirror: false }, {});
        out.fx.push({ key: "keyPalm", cw: 500, ch: 300, draw: drawKeyPalm,
          x: 0.28, y: 1.02, z: 10.35, w: 0.62, h: 0.38 });
      }
      break;
    }
    case "endcard":
      // S10: the burglar lounges on the sofa (mode "sit", "grin"), smug —
      // with the family cat sitting on the sofa arm beside him. End card
      // overlay (Subscribe/Like/Share) runs over this from ENDCARD_START.
      burglar(cam, t, f, out, "grin", sofa.x, 0, sofa.z + 0.15, { side: false, mirror: false },
        { mode: "sit", headTilt: 0.15 });
      out.fx.push({ key: "cat", cw: 300, ch: 400, draw: drawCat,
        x: sofa.x + 1.25, y: 0.72, z: sofa.z + 0.1, w: 0.42, h: 0.56 });
      break;
    default: break;
  }
  void LEFT_END; void FRIDGE; void MIND; void POLICE; void BED; void WALL;
  void BAT; void MOVED; void HALFWAY; void SOLD; void BUYER; void KEY;
  void HALF_PRICE; void SUBSCRIBE; void DAY_END; void D0; void townsfolk;
  return out;
};
export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
