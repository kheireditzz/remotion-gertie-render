// Our cast as lit flat sprites in the 3D world — Lakehurst 1937. Same pool/Actor/Fx machinery as the
// molasses short: each frame every character asks for a drawing (a key + a draw call); the pool keeps
// one canvas per distinct drawing. Cards live on the NOINK layer so the world ink pass never outlines
// their quads. Fire, smoke and the static spark are unlit effect cards.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, townsfolk, KID, fxBurst, fxPuff, fxCreak, fxShadow, fxContact, fxRing, fxSplash,
  Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import {
  FPS, D0, SHOTS, smooth, clamp01, HindenburgState, LUCKILY, UNLUCKILY, SPARK, ROPE_TOUCH, FIRE_START,
  FALL_WORD, GROUND_WORD, CALLBACK, HUMANITY, fireZ, fireY, shipY, shipPitch, isWreck, hullR,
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
/** dog card: 600 x 400 canvas, feet at design y = 375 (local y = 0 there) */
export const DOGGEO = (() => { const g = new THREE.PlaneGeometry(600 * SU, 400 * SU); g.translate(0, (375 - 200) * SU, 0); return g; })();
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
  scale?: number; mirror?: boolean; yaw?: number; geo?: "body" | "dog"; roll?: number; size?: [number, number, number];
};
export type FxPlace = { key: string; cw: number; ch: number; draw: (p: Pen) => void; x: number; y: number; z: number; w: number; h: number; flat?: boolean; rot?: number; soft?: boolean };
export type CamInfo = { pos: THREE.Vector3; right: THREE.Vector3; sun?: THREE.Vector3 };

const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const q = (v: number, n = 120) => Math.round(v * n) / n;
const FOLK = [0, 1, 2, 3, 4, 5].map((v) => townsfolk(v));
const seedOf = (i: number) => ((i * 5 + 3) % 7) + 1;
const tier = (d: number): [number, number, number] =>
  d < 3.2 ? [1080, 1800, 1.8] : d < 6.5 ? [720, 1200, 1.2] : d < 16 ? [360, 600, 0.6] : [180, 300, 0.3];

// ---------------- light ----------------
const SUN = new THREE.Vector3(0.5, 0.75, -0.4).normalize();
const tmp = new THREE.Vector3();
let LNAME: "day" | "golden" = "day";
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

const CONTACT: Record<"day" | "golden", [number, number, number]> = { day: [0.2, 0.21, 0.33], golden: [0.24, 0.2, 0.33] };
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

// ---------------- 1937 outfits ----------------
const CREW: Outfit = { jacket: "#2e3a52", pants: "#232c40", boots: "#1a1a1a", hat: "cap", cap: "#1e2a3a" };
const OFFICER: Outfit = { jacket: "#1f2733", pants: "#1f2733", boots: "#1a1a1a", hat: "cap", cap: "#e8e4da" };
const PASS_M: Outfit = { jacket: "#3a2f28", pants: "#2a211c", boots: "#1a1a1a", hat: "tophat" };
const MORRISON_OUTFIT: Outfit = { jacket: "#2b2b33", pants: "#232329", boots: "#1a1a1a", hat: "tophat", moustache: "#3a2a1a" };
const CAMERAMAN: Outfit = { jacket: "#4a4a52", pants: "#3a3a40", boots: "#2a1f1a", hat: "cap", cap: "#3a3a40" };

// ---------------- crowd by shot ----------------
export type Stage = { places: Place[]; fx: FxPlace[] };

/** ground crew running on the field, looking up at the burning ship (hook flash-forward + snap) */
const panicRun = (cam: CamInfo, t: number, tau: number, out: Stage) => {
  for (let i = 0; i < 2; i++) {
    const z = 48 + i * 9;
    const x = -6 + i * 6;
    const phase = q(((t * 3 + i * 0.17) % 1), 120);
    const view = viewOf(cam, x, z, 0, -1);
    const fo: FrontOpts = { mode: "march", phase, expr: "shock", look: -1, blink: lidAt(t, i + 600) };
    const so: SideOpts = { mode: "march", phase, expr: "shock", stride: 1.1 * view.fs };
    out.places.push(person(cam, { i: i + 600, o: CREW, okey: "crew" }, x, D0, z, view, fo, so));
    blob(out, x, D0, z);
  }
};

/** passengers strolling by the mast + crew standing at its base (setting) */
const streetWalkers = (cam: CamInfo, t: number, out: Stage) => {
  for (let i = 0; i < 1; i++) {
    const z = 152 + i * 6;
    const x = -10 + i * 5;
    const phase = q(((t * 0.5 + i * 0.13) % 1), 120);
    const view = viewOf(cam, x, z, 1, 0);
    const fo: FrontOpts = { mode: "stroll", phase, expr: "neutral", blink: lidAt(t, i + 610) };
    const so: SideOpts = { mode: "march", phase, expr: "neutral", stride: 0.875 * view.fs };
    out.places.push(person(cam, { i: i + 610, o: i % 2 ? FOLK[i % 6] : PASS_M, okey: i % 2 ? `f${i % 6}` : "passm" }, x, D0, z, view, fo, so));
    blob(out, x, D0, z);
  }
  for (const [i, x] of [[620, -4]] as const) {
    out.places.push(person(cam, { i, o: CREW, okey: "crew" }, x, D0, 134, { side: false, mirror: false },
      { mode: "stand", expr: "neutral", blink: lidAt(t, i) }, {}));
    blob(out, x, D0, 134);
  }
};

/** the ground crew at the ropes + the officer pointing up (escalation) */
const crewScene = (cam: CamInfo, t: number, tau: number, out: Stage) => {
  // the officer's face turns nervous on "But America owned almost all the world's helium" (24.12)
  const expr: Expr = tau < 24.12 - LEAD ? "neutral" : "nervous";
  out.places.push(person(cam, { i: 630, o: OFFICER, okey: "officer" }, 0, D0, 146, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, 630, [24.12]) }, {}));
  blob(out, 0, D0, 146);
  for (const [i, x, z] of [[631, -4, 122]] as const) {
    out.places.push(person(cam, { i, o: CREW, okey: "crew" }, x, D0, z, { side: false, mirror: false },
      { mode: "stand", expr: "neutral", blink: lidAt(t, i) }, {}));
    blob(out, x, D0, z);
  }
};

/** deadpan: survivors walking away from the wreck; one jumps from the wreck edge on "jumping" (56.50) */
const deadpanScene = (cam: CamInfo, t: number, tau: number, out: Stage) => {
  for (const [i, x, z] of [[640, -4, -52]] as const) {
    const phase = q(((t * 0.6 + i * 0.13) % 1), 120);
    const view = viewOf(cam, x, z, 0, 1);
    const expr: Expr = tau < LUCKILY - LEAD ? "shock" : tau < UNLUCKILY - LEAD ? "relief" : "dazed";
    const fo: FrontOpts = { mode: "march", phase, expr, blink: lidAt(t, i, [LUCKILY, UNLUCKILY]) };
    const so: SideOpts = { mode: "march", phase, expr, stride: 0.9 * view.fs };
    out.places.push(person(cam, { i, o: i % 2 ? PASS_M : FOLK[i % 6], okey: i % 2 ? "passm" : `f${i % 6}` }, x, D0, z, view, fo, so));
    blob(out, x, D0, z);
  }
  // the jumper: drops from the wreck's edge (y ~5) to the ground over "jumping from the burning wreck"
  const ju = clamp01((tau - 56.5) / 0.9);
  const jy = 5 * (1 - ju * ju);
  out.places.push(person(cam, { i: 643, o: CREW, okey: "crew" }, -8, jy, -62, { side: false, mirror: false },
    { mode: ju < 1 ? "fall" : "stand", expr: "shock", blink: lidAt(t, 643) }, {}));
  blob(out, -8, D0, -62);
};

/** the explanation: crew at the wet rope's foot, watching the spark jump (screen time t, not rewound tau) */
const explainScene = (cam: CamInfo, t: number, tau: number, out: Stage) => {
  const spark = t >= SPARK - LEAD; // "a spark jumped" (74.02)
  for (const [i, x, z] of [[650, -3, 136]] as const) {
    out.places.push(person(cam, { i, o: CREW, okey: "crew" }, x, D0, z, { side: false, mirror: false },
      { mode: "stand", expr: spark ? "shock" : "neutral", blink: lidAt(t, i, [SPARK]) }, {}));
    blob(out, x, D0, z);
  }
  // the officer points at the rope as it touches the ground ("When the wet ropes touched the ground", 72.38)
  out.places.push(person(cam, { i: 652, o: OFFICER, okey: "officer" }, 8, D0, 132, { side: false, mirror: false },
    { mode: "stand", expr: t >= ROPE_TOUCH - LEAD ? "nervous" : "neutral", blink: lidAt(t, 652, [ROPE_TOUCH]) }, {}));
  blob(out, 8, D0, 132);
};

/** callback: Herbert Morrison at the microphone, golden, the wreck smoking behind him */
const callbackScene = (cam: CamInfo, t: number, tau: number, out: Stage) => {
  // Morrison's face breaks on "Oh, the humanity!" (83.56)
  const expr: Expr = t < HUMANITY - LEAD ? "stern" : "shock";
  out.places.push(person(cam, { i: 660, o: MORRISON_OUTFIT, okey: "morrison" }, 0, D0, 104, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, 660, [HUMANITY, CALLBACK]) }, {}));
  blob(out, 0, D0, 104);
  // the newsreel cameraman at his tripod
  out.places.push(person(cam, { i: 661, o: CAMERAMAN, okey: "cameraman" }, -6, D0, 96.5, { side: false, mirror: false },
    { mode: "stand", expr: "neutral", blink: lidAt(t, 661) }, {}));
  blob(out, -6, D0, 96.5);
  // EASY: callback is Morrison + cameraman only (no extra onlookers)
};

// ---------------- one-off effects ----------------
/** the fire: a fireball riding the front along the hull + smoke puffs above the burning skin.
 *  The billboards sit OUTSIDE the hull surface on the camera side (axis point + 2.0 hull radii toward the
 *  camera): the ray from the hull axis to the camera exits the elongated hull at ~1.7 cross-section radii
 *  (the hull is 244 m long, so a mostly-along-z view ray travels much further than the local radius) —
 *  at 1.15 AND 1.35 radii the card centre was still inside the hull and only its rim poked out as thin
 *  black lines at f60. At 2.0 radii the card centre clears the hull on every shot. */
const fireFx = (t: number, tau: number, out: Stage, cam: CamInfo, id?: number) => {
  if (tau < FIRE_START || isWreck(tau)) return;
  const fz = fireZ(tau), fy = fireY(fz, tau);
  const surf = (z: number, y: number): [number, number, number] => {
    const r = hullR(z) * 2.0;
    const dx = cam.pos.x, dy = cam.pos.y - y, dz = cam.pos.z - z;
    const n = Math.hypot(dx, dy, dz) || 1;
    return [(dx / n) * r, y + (dy / n) * r, z + (dz / n) * r];
  };
  // shot 4 is a tail close-up: the billboard fireball must be smaller or it fills the whole frame
  const bw = id === 4 ? 15 : 40, bw2 = id === 4 ? 11 : 30;
  const u = q(((t * 1.5) % 1), 30);
  const [fx, fy1, fz1] = surf(fz, fy);
  out.fx.push({ key: `fire${u}`, cw: 500, ch: 500, draw: (p) => fxBurst(p, u, "#ff7a1a", 12, 40, 230), x: fx, y: fy1, z: fz1, w: bw, h: bw });
  const u2 = q(((t * 1.5 + 0.5) % 1), 30);
  const [fx2, fy2, fz2] = surf(fz - 18, fireY(fz - 18, tau));
  out.fx.push({ key: `fire2${u2}`, cw: 500, ch: 500, draw: (p) => fxBurst(p, u2, "#ffb03a", 10, 30, 200), x: fx2, y: fy2, z: fz2, w: bw2, h: bw2 });
  for (let i = 0; i < 2; i++) {
    const sz = fz - 12 - i * 16;
    const su = q(((t * 0.4 + i * 0.33) % 1), 30);
    out.fx.push({ key: `smoke${i}${su}`, cw: 300, ch: 300, draw: (p) => fxPuff(p, su), x: (i - 1) * 3, y: fireY(sz, tau) + 8 + su * 10, z: sz, w: 12, h: 12, soft: true });
  }
};

/** the wreck keeps smoking (shots 5 + 8), and still burns low through the deadpan */
const wreckFx = (t: number, tau: number, out: Stage) => {
  for (let i = 0; i < 2; i++) {
    const su = q(((t * 0.3 + i * 0.33) % 1), 30);
    out.fx.push({ key: `wsmoke${i}${su}`, cw: 300, ch: 300, draw: (p) => fxPuff(p, su), x: -8 + i * 9, y: 8 + su * 12, z: -40 - (i % 2) * 25, w: 11, h: 11, soft: true });
  }
  if (tau < UNLUCKILY) {
    // QA fix (api berkedip 53,33-56,67 dtk): u dulu sawtooth (t*1.2)%1 — burst membesar
    // lalu reset tiap 25 frame, cakram oranye <-> sinar bintang bergantian. Sekarang loop
    // kosinus mulus (periode 1,67 dtk, tanpa reset mendadak): api bernapas halus.
    const u = q(0.5 - 0.5 * Math.cos(2 * Math.PI * t * 0.6), 30);
    out.fx.push({ key: `wfire${u}`, cw: 400, ch: 400, draw: (p) => fxBurst(p, u, "#ff7a1a", 10, 30, 180), x: 0, y: 5, z: -60, w: 20, h: 20 });
  }
};

/** the static spark at the wet rope's foot (explanation shot, screen time t) */
const sparkFx = (t: number, out: Stage) => {
  const su = (t - SPARK) / 0.9;
  if (su < 0 || su >= 1) return;
  const u = q(su, 30);
  out.fx.push({ key: `spark${u}`, cw: 300, ch: 300, draw: (p) => fxBurst(p, u, "#fff3b0", 8, 20, 140), x: 2, y: 0.8, z: 138, w: 2.5, h: 2.5 });
  out.fx.push({ key: `sring${u}`, cw: 300, ch: 300, draw: (p) => fxRing(p, u), x: 2, y: 0.8, z: 138, w: 4, h: 4, soft: true });
};

/** everything with a face in shot `id` at time t */
export const stage = (id: number, t: number, m: HindenburgState, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1];
  const tau = s.tau(t);
  LNAME = s.light;
  findSun(cam, SUN);
  switch (s.crowd) {
    case "panic": panicRun(cam, t, tau, out); break;
    case "street": streetWalkers(cam, t, out); break;
    case "crew": crewScene(cam, t, tau, out); break;
    case "deadpan": deadpanScene(cam, t, tau, out); break;
    case "explain": explainScene(cam, t, tau, out); break;
    case "plane": break;
    case "callback": callbackScene(cam, t, tau, out); break;
    default: break;
  }
  if (id === 1 || id === 4) fireFx(t, tau, out, cam, id);
  if (id === 6) { fireFx(t, tau, out, cam, id); sparkFx(t, out); }
  if ((id === 4 || id === 5 || id === 8) && isWreck(tau)) wreckFx(t, tau, out);
  return out;
};
export { FPS };
