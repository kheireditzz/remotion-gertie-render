// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for Stanislav Petrov.
// Petrov, the duty officer at Serpukhov-15 (26 September 1983): the six operators
// at the consoles, the two guards at the bunker entrance, and Petrov himself —
// the man who refused to push the button.
// Cards live on the NOINK layer so the world ink pass never outlines their quads.
// Every crowd is 3-7 people, never one lonely figure (Kondo 1 Des 2026) — except
// the deliberate solitude beat: Petrov ALONE at his desk in the hook (he IS alone
// with the decision — that is the story), and the clean explanation cutaways
// (S6a toast, S6b space — the props are the subject).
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
  BUTTON, BECAUSE, PETROV2, JUST, ALARM, LAUNCH, SECOND, THIRD, FOURTH, FIFTH,
  FIVE, PROTOCOL, PHONE_W, NOTHING, LUCKILY, UNLUCKILY, SO, TOAST, FIVE2,
  TESTED, RADAR, TWENTYFIVE, SUNLIGHT, FIRE, FILED, MALFUNCTION, SO2, REMEMBER,
  BUTTON2, REFUSING, LAST,
  PETROV_DESK, PETROV_POS, PETROV_SCOPE, GUARD1, GUARD2, PETROV_DOOR,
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
/** Stanislav Petrov, lieutenant colonel: olive-green Soviet officer uniform,
 *  peaked cap with a red band, gold buttons, belt, moustache, 44 years old. */
const PETROV_O: Outfit = { jacket: "#44523e", pants: "#333a30", boots: "#1a1a1a", hat: "cap", cap: "#44523e", hair: "#4a3020", skin: "#f5c9a0", belt: "#d9c9a0", buttons: "#e8c45a", moustache: "#4a3020" };
/** the console operators: Soviet duty uniforms in olive / grey-green / dark grey */
const OPERATOR_O: Outfit[] = [
  { jacket: "#4a5240", pants: "#333a30", boots: "#1a1a1a", hat: "cap", cap: "#4a5240", hair: "#2a2018", skin: "#f5c9a0" },
  { jacket: "#3d4440", pants: "#2f3630", boots: "#1a1a1a", hat: "hair", hair: "#3a2a1a", skin: "#ecd0b6" },
  { jacket: "#55604a", pants: "#333a30", boots: "#1a1a1a", hat: "cap", cap: "#55604a", hair: "#5a3b2a", skin: "#c99067" },
];
/** the bunker guards: dark green uniform + peaked cap */
const GUARD_O: Outfit = { jacket: "#3a4a38", pants: "#2c332c", boots: "#1a1a1a", hat: "cap", cap: "#3a4a38", hair: "#2a2018", skin: "#f5c9a0", belt: "#d9c9a0" };
const WALKER = (v: number) => townsfolk(v);

/** the six console operators: row A (z=-4.1, behind the z=-5 desks), row B (z=0.9, behind the z=0 desks) */
const OPERATORS: [number, number][] = [[61, -4.1], [66, -4.1], [74, -4.1], [79, -4.1], [63, 0.9], [77, 0.9]];
/** Petrov's position (from story.ts) — behind his desk, never inside it */
const PD = PETROV_POS;

/** one operator, seated at a console (front-facing) or standing behind it */
const operator = (cam: CamInfo, t: number, f: number, out: Stage, k: number, x: number, z: number, expr: Expr, seated: boolean) => {
  const i = 2401 + k;
  out.places.push(person(cam, { i, o: OPERATOR_O[k % 3], okey: `op${k}` }, x, D0, z, { side: false, mirror: false },
    { mode: seated ? "sit" : "stand", expr, blink: lidAt(t, i, [ALARM / FPS, LAUNCH / FPS, UNLUCKILY / FPS]) }, {}));
  blob(out, x, D0, z);
};
/** all six operators at once */
const opCrowd = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, seated: boolean) => {
  OPERATORS.forEach(([x, z], k) => operator(cam, t, f, out, k, x, z, expr, seated));
};
/** two operators standing and pointing at the big screen (side push pose) */
const opPoint = (cam: CamInfo, t: number, f: number, out: Stage, k: number, x: number, z: number, expr: Expr) => {
  const i = 2401 + k;
  const mirror = cam.right.x < 0;
  out.places.push(person(cam, { i, o: OPERATOR_O[k % 3], okey: `op${k}` }, x, D0, z, { side: true, mirror },
    { mode: "stand", expr, blink: lidAt(t, i, [UNLUCKILY / FPS]) },
    { mode: "push", pose: 1, hand: [580, 400], expr, blink: lidAt(t, i, [UNLUCKILY / FPS]) }));
  blob(out, x, D0, z);
};

/** Petrov at his desk / at the scope / outside the bunker.
 *  pose: "front" (facing the camera) or "point" (side push pose, arm reaching
 *  up-forward toward the screen / the scope). */
const petrov = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, opts: { mode?: FrontOpts["mode"]; headTilt?: number; wave?: number; prop?: FrontOpts["prop"]; point?: boolean; x?: number; y?: number; z?: number } = {}) => {
  const x = opts.x ?? PD[0], y = opts.y ?? PD[1], z = opts.z ?? PD[2];
  const swaps = [BUTTON / FPS, LAUNCH / FPS, PHONE_W / FPS, NOTHING / FPS, LUCKILY / FPS, UNLUCKILY / FPS, REMEMBER / FPS, BUTTON2 / FPS];
  if (opts.point) {
    const mirror = cam.right.x < 0;
    out.places.push(person(cam, { i: 2400, o: PETROV_O, okey: "petrov" }, x, y, z, { side: true, mirror },
      { mode: "stand", expr, blink: lidAt(t, 2400, swaps), headTilt: opts.headTilt ?? -0.1 },
      { mode: "push", pose: 1, hand: [580, 400], expr, blink: lidAt(t, 2400, swaps) }));
    blob(out, x, y, z);
    return;
  }
  out.places.push(person(cam, { i: 2400, o: PETROV_O, okey: "petrov" }, x, y, z, { side: false, mirror: false },
    { mode: opts.mode ?? "stand", expr, blink: lidAt(t, 2400, swaps), headTilt: opts.headTilt ?? 0, wave: opts.wave, prop: opts.prop }, {}));
  blob(out, x, y, z);
};

/** a small burst of stars above Petrov's head when the decision lands (NOTHING) */
const sparkFx = (f: number, out: Stage, x: number, y: number, z: number) => {
  if (f >= NOTHING && f < NOTHING + 18) {
    const u = q((f - NOTHING) / 18, 30);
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
      if (f < 60) {
        // S1a: Petrov ALONE at his desk, shocked, lit red by the alarm — BIG
        petrov(cam, t, f, out, f >= BUTTON - 2 ? "shock" : "nervous", { headTilt: -0.1 });
      }
      // S1b: the screen only (no people — the LAUNCH screen IS the shot)
      break;
    case "setting":
      if (f < 505) {
        // S2a: the bunker outside at night — two guards at the entrance
        for (const [gx, gz] of [GUARD1, GUARD2]) {
          const i = 2420 + Math.round(gx);
          out.places.push(person(cam, { i, o: GUARD_O, okey: "guard" }, gx, D0, gz, { side: false, mirror: false },
            { mode: "stand", expr: "neutral", blink: lidAt(t, i) }, {}));
          blob(out, gx, D0, gz);
        }
      } else {
        // S2b: the command room — Petrov seated at his desk + all six operators
        petrov(cam, t, f, out, "neutral", { mode: "sit", headTilt: -0.06 });
        opCrowd(cam, t, f, out, "neutral", true);
      }
      break;
    case "action":
      if (f < SECOND) {
        // S3a: Petrov standing at his desk, pointing at the screen (side push),
        // operators rising from their consoles, shocked
        petrov(cam, t, f, out, f >= LAUNCH - 2 ? "shock" : "stern", { point: true });
        opCrowd(cam, t, f, out, f >= ALARM - 2 ? "shock" : "neutral", f < ALARM);
      } else {
        // S3b: the screen only (no people — the blips appearing IS the shot)
      }
      break;
    case "snap":
      if (f < 1175) {
        // S4a: Petrov close-up leaning over the red telephone, then straightening
        petrov(cam, t, f, out, f >= NOTHING - 2 ? "stern" : "shock", { headTilt: f >= NOTHING - 2 ? 0.02 : 0.14 });
        sparkFx(f, out, PD[0], PD[1] + 2.4, PD[2]);
      } else {
        // S4b: the wide room — Petrov standing still, hands down; everyone
        // staring at him, tense silence
        petrov(cam, t, f, out, "stern");
        opCrowd(cam, t, f, out, "nervous", false);
      }
      break;
    case "deadpan":
      if (f < UNLUCKILY) {
        // S5a: "Luckily" — Petrov seated, relieved, calm; operators seated, calm
        petrov(cam, t, f, out, "relief", { mode: "sit", headTilt: 0.02 });
        opCrowd(cam, t, f, out, "relief", true);
      } else {
        // S5b: "Unluckily" — the operators standing and shouting at the screen,
        // Petrov seated, stern, unmoved
        petrov(cam, t, f, out, "stern", { mode: "sit" });
        opPoint(cam, t, f, out, 1, 66, -4.1, "shock");
        opPoint(cam, t, f, out, 3, 79, -4.1, "shock");
        operator(cam, t, f, out, 0, 61, -4.1, "shock", false);
        operator(cam, t, f, out, 2, 74, -4.1, "shock", false);
        operator(cam, t, f, out, 4, 63, 0.9, "nervous", false);
        operator(cam, t, f, out, 5, 77, 0.9, "nervous", false);
      }
      break;
    case "explain":
      if (f < 1587) {
        // S6a: the toast cutaway — no people (the toaster + smoke alarm are the subject)
      } else if (f < RADAR) {
        // S6b: the space cutaway — no people (the satellite + Earth are the subject)
      } else {
        // S6c: the ground-radar scope, EMPTY — Petrov pointing at it, one
        // operator seated at the console beside him
        petrov(cam, t, f, out, "stern", { point: true, x: PETROV_SCOPE[0], y: PETROV_SCOPE[1], z: PETROV_SCOPE[2] });
        operator(cam, t, f, out, 0, 61, -4.1, "neutral", true);
      }
      break;
    case "consequence":
      if (f < FILED) {
        // S7a: dawn outside — the two guards at the entrance, calm
        for (const [gx, gz] of [GUARD1, GUARD2]) {
          const i = 2420 + Math.round(gx);
          out.places.push(person(cam, { i, o: GUARD_O, okey: "guard" }, gx, D0, gz, { side: false, mirror: false },
            { mode: "stand", expr: "neutral", blink: lidAt(t, i) }, {}));
          blob(out, gx, D0, gz);
        }
      } else {
        // S7b: Petrov seated at his desk, writing the report on paper
        petrov(cam, t, f, out, "neutral", { mode: "sit", prop: "paper", headTilt: 0.08 });
        operator(cam, t, f, out, 0, 61, -4.1, "neutral", true);
        operator(cam, t, f, out, 2, 74, -4.1, "neutral", true);
      }
      break;
    case "callback":
      if (f < REMEMBER) {
        // S8a: golden hour outside — Petrov at the entrance with the two guards
        petrov(cam, t, f, out, "relief", { x: PETROV_DOOR[0], y: 0, z: PETROV_DOOR[2] });
        for (const [gx, gz] of [GUARD1, GUARD2]) {
          const i = 2420 + Math.round(gx);
          out.places.push(person(cam, { i, o: GUARD_O, okey: "guard" }, gx, D0, gz, { side: false, mirror: false },
            { mode: "stand", expr: "grin", blink: lidAt(t, i) }, {}));
          blob(out, gx, D0, gz);
        }
      } else {
        // S8b: Petrov's smiling close-up outside the bunker, waving
        petrov(cam, t, f, out, f >= BUTTON2 - 2 ? "smile" : "relief", { x: PETROV_DOOR[0], y: 0, z: PETROV_DOOR[2], wave: 1 });
      }
      break;
    default: break;
  }
  void BUTTON; void BECAUSE; void PETROV2; void JUST; void ALARM; void SECOND; void THIRD; void FOURTH; void FIFTH;
  void FIVE; void PROTOCOL; void PHONE_W; void SO; void TOAST; void FIVE2; void TESTED; void SUNLIGHT; void FIRE;
  void MALFUNCTION; void SO2; void BUTTON2; void REFUSING; void LAST; void PETROV_DESK;
  void viewOf; void fxNote; void fxBurst; void KID;
  return out;
};
export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
