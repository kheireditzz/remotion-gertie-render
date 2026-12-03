// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for Nando Parrado.
// Nando Parrado + Roberto Canessa, walking out of the Andes (Dec 1972): the
// survivors huddled at the wreck, the three men setting off west, the climb over
// the ridge, the green valley, Sergio Catalán across the river, and the rescue.
// Cards live on the NOINK layer so the world ink pass never outlines their quads.
// Every crowd is 3-7 people, never one lonely figure (Kondo 1 Des 2026) — except
// the deliberate solitude beats: Parrado + Canessa alone on the ridge (they ARE
// alone — that is the story), and Catalán alone on the far bank (the river is
// the subject).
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
  WALKED, CRASHED, PARRADO, OCTOBER, FLIGHT, RIDGE_W, WINGS, GLACIER,
  TWELVE, RADIO, CALLED, SEVENTY, AVALANCHE, EIGHT, LUCKILY, UNLUCKILY,
  SO, STEP, SEWED, DECEMBER, VIZINTIN, TEN, RIVER_W, CATALAN_W, BREAD,
  HELICOPTERS, HOPELESS, REMEMBER, RESCUED, HIM,
  WRECK, CATALAN, WALKERS_BANK, HELI_PAD,
  parradoAt, canessaAt, vizintinAt, parradoPose, horseAt,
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
// ---------------- outfits ----------------
/** Nando Parrado: red jacket, dark trousers, dark hair, no hat — the red jacket
 *  makes him findable in every white shot. */
const PARRADO_O: Outfit = { jacket: "#c8352c", pants: "#2a2a33", boots: "#3a2a1a", hat: "hair", hair: "#2a1a10", skin: "#f5c9a0" };
/** Roberto Canessa: blue jacket, so the two walkers are never confused. */
const CANESSA_O: Outfit = { jacket: "#2f5f8a", pants: "#2a2a33", boots: "#3a2a1a", hat: "hair", hair: "#1a1a1a", skin: "#ffe2c2" };
/** Antonio Vizintín: green jacket, the third man who turns back. */
const VIZINTIN_O: Outfit = { jacket: "#3f7a3a", pants: "#2a2a33", boots: "#3a2a1a", hat: "hair", hair: "#3a2a1a", skin: "#f5c9a0" };
/** Sergio Catalán: brown poncho + wide-brimmed hat, the Chilean herdsman. */
const CATALAN_O: Outfit = { jacket: "#8a6a3a", pants: "#4a3a28", boots: "#2a2018", hat: "cap", cap: "#6e4b33", hair: "#2a1a10", skin: "#e8b88a" };
/** the survivors at the wreck: townsfolk in varied (mostly dark, wintry) outfits */
const WALKER = (v: number) => townsfolk(v);

/** the survivors huddled around the wreck (x, z) — 7 people, never one lonely figure */
const HUDDLE: [number, number][] = [[-3.5, -12.5], [-1.5, -11], [2.5, -13], [4, -15.5], [-5.5, -15], [1, -21.5], [-2, -22.5]];
/** the survivors digging out after the avalanche (x, z) */
const DIGGERS: [number, number][] = [[-2.5, -14], [0.5, -13], [3, -16], [-4, -16.5], [1.5, -20]];
/** the survivors waving at the helicopter (x, z) near the wreck */
const WAVERS: [number, number][] = [[-3, -12], [2, -11], [5, -14], [-5, -14], [0, -22], [4, -20]];

/** one survivor, front-facing, at the wreck */
const survivor = (cam: CamInfo, t: number, f: number, out: Stage, k: number, x: number, z: number, expr: Expr, mode: FrontOpts["mode"] = "stand", wave?: number, headTilt = 0) => {
  const i = 2401 + k;
  out.places.push(person(cam, { i, o: WALKER(k), okey: `surv${k}` }, x, D0, z, { side: false, mirror: false },
    { mode, expr, blink: lidAt(t, i, [WALKED / FPS, TWELVE / FPS, RADIO / FPS, AVALANCHE / FPS, LUCKILY / FPS, UNLUCKILY / FPS, HELICOPTERS / FPS]), headTilt, wave }, {}));
  blob(out, x, D0, z);
};
/** all 7 survivors huddled at the wreck */
const huddle = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr) => {
  HUDDLE.forEach(([x, z], k) => survivor(cam, t, f, out, k, x, z, expr));
};

/** Parrado, at his path position. No ground blob while he is ON the ridge
 *  (a flat blob would float in mid-air); on the snowfield and the river bank
 *  he gets one. */
const parrado = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, headTilt = 0, wave?: number) => {
  const p = parradoAt(f), pose = parradoPose(f);
  const onRidge = p.y > 3;
  const swaps = [WALKED / FPS, CRASHED / FPS, PARRADO / FPS, LUCKILY / FPS, UNLUCKILY / FPS, STEP / FPS, REMEMBER / FPS];
  const mode: FrontOpts["mode"] = pose === "march" ? "march" : "stand";
  out.places.push(person(cam, { i: 2400, o: PARRADO_O, okey: "parrado" }, p.x, p.y, p.z, { side: false, mirror: false },
    { mode, phase: (t * 1.6) % 1, expr, blink: lidAt(t, 2400, swaps), headTilt, wave }, {}));
  if (!onRidge) blob(out, p.x, p.y, p.z);
};
/** Canessa, walking beside Parrado */
const canessa = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, headTilt = 0, wave?: number) => {
  const p = canessaAt(f);
  const onRidge = p.y > 3;
  out.places.push(person(cam, { i: 2410, o: CANESSA_O, okey: "canessa" }, p.x, p.y, p.z, { side: false, mirror: false },
    { mode: p.moving ? "march" : "stand", phase: (t * 1.6 + 0.5) % 1, expr, blink: lidAt(t, 2410), headTilt, wave }, {}));
  if (!onRidge) blob(out, p.x, p.y, p.z);
};
/** Vizintín, on Parrado's other side — only until he turns back (1810f) */
const vizintin = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr) => {
  if (f >= VIZINTIN) return;
  const p = vizintinAt(f);
  const onRidge = p.y > 3;
  out.places.push(person(cam, { i: 2420, o: VIZINTIN_O, okey: "vizintin" }, p.x, p.y, p.z, { side: false, mirror: false },
    { mode: p.moving ? "march" : "stand", phase: (t * 1.6 + 0.25) % 1, expr, blink: lidAt(t, 2420) }, {}));
  if (!onRidge) blob(out, p.x, p.y, p.z);
};
/** the three men setting off / climbing together */
const trio = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr) => {
  parrado(cam, t, f, out, expr);
  canessa(cam, t, f, out, expr);
  vizintin(cam, t, f, out, expr);
};
/** Sergio Catalán on the far bank — standing and waving, then mounted on his
 *  horse riding off for help (horseAt.mounted from 2080f). */
const catalan = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr) => {
  const ho = horseAt(f);
  if (ho.mounted) {
    // mounted: seated on the horse, waving as he rides off
    out.places.push(person(cam, { i: 2430, o: CATALAN_O, okey: "catalan" }, ho.x, 1.05, ho.z, { side: false, mirror: false },
      { mode: "sit", expr, blink: lidAt(t, 2430), wave: 1 }, {}));
    return;
  }
  out.places.push(person(cam, { i: 2430, o: CATALAN_O, okey: "catalan" }, CATALAN[0], D0, CATALAN[2], { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, 2430), wave: f >= BREAD - 2 ? 1 : undefined }, {}));
  blob(out, CATALAN[0], D0, CATALAN[2]);
};

/** a small burst of stars above Parrado's head when the helicopter arrives */
const sparkFx = (f: number, out: Stage, x: number, y: number, z: number) => {
  if (f >= HELICOPTERS && f < HELICOPTERS + 18) {
    const u = q((f - HELICOPTERS) / 18, 30);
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
      // S1a is the two tiny walkers in the vast white Andes; S1b (f>=60) is
      // Parrado's determined face BIG, walking toward the camera; S1c is the
      // two walkers side by side, medium shot
      parrado(cam, t, f, out, f >= 60 ? "stern" : "neutral", -0.1);
      canessa(cam, t, f, out, "neutral");
      break;
    case "setting":
      // S2 is the plane, not the people: no cast in the sky shots. The wreck
      // is the subject. (The survivors appear from S3 on.)
      break;
    case "action":
      if (f < 850) {
        // S3a: the wreck wide — the survivors huddled around the fuselage,
        // cold, looking up
        huddle(cam, t, f, out, "nervous");
        parrado(cam, t, f, out, "nervous");
      } else if (f < RADIO) {
        // S3b: the search plane passes overhead — the survivors wave and shout
        // up at the sky, desperate to be seen
        HUDDLE.forEach(([x, z], k) => survivor(cam, t, f, out, k, x, z, "shock", "stand", 1));
        parrado(cam, t, f, out, "shock", -0.12, 1);
      } else {
        // S3c: the radio close-up — one survivor holds the little radio to his
        // ear, the others crowd around, faces falling as the news lands
        survivor(cam, t, f, out, 0, -2.6, -12.5, f >= CALLED - 2 ? "shock" : "nervous");
        survivor(cam, t, f, out, 1, -3.8, -11.5, "nervous");
        survivor(cam, t, f, out, 2, -1.4, -11.5, "nervous");
        parrado(cam, t, f, out, f >= CALLED - 2 ? "shock" : "stern", -0.1);
      }
      break;
    case "snap":
      if (f < EIGHT) {
        // S4a: the avalanche — the survivors brace, arms up, as the snow wave
        // rolls down onto the wreck
        HUDDLE.forEach(([x, z], k) => survivor(cam, t, f, out, k, x, z, "shock", "stand", 1));
        parrado(cam, t, f, out, "shock", -0.12, 1);
      } else {
        // S4b: the dig-out — survivors digging at the buried wreck, then the
        // sad huddle, heads bowed (the cannibalism line is carried by the
        // narration, never shown)
        DIGGERS.forEach(([x, z], k) => survivor(cam, t, f, out, k, x, z, "pained", "stand"));
        parrado(cam, t, f, out, f >= LUCKILY - 60 ? "stern" : "nervous", -0.08);
      }
      break;
    case "deadpan":
      if (f < UNLUCKILY) {
        // "Luckily, Nando Parrado refused to wait for death" — Parrado stands
        // at the wreck, arm raised toward the mountain, determined; the
        // survivors watch him
        parrado(cam, t, f, out, "stern", -0.1, 1);
        survivor(cam, t, f, out, 0, -3.5, -12.5, "neutral");
        survivor(cam, t, f, out, 1, 2.5, -13, "neutral");
        survivor(cam, t, f, out, 2, 4, -15.5, "neutral");
      } else {
        // "Unluckily, the only way out was up" — the three men set off west up
        // the slope, the sleeping-bag roll at Parrado's hip
        trio(cam, t, f, out, "stern");
      }
      break;
    case "explain":
      if (f < SEWED) {
        // S6a: the climb — Parrado + Canessa (+ Vizintín) climb the snow ridge,
        // step by step, camera tracking up
        trio(cam, t, f, out, "stern");
      } else if (f < VIZINTIN) {
        // S6b: the descent toward the green valley, wide — the three men walk
        // down the far slope
        trio(cam, t, f, out, "neutral");
      } else {
        // S6c: Vizintín turns back — he waves goodbye and walks back toward
        // the wreck while the two press on
        parrado(cam, t, f, out, "neutral");
        canessa(cam, t, f, out, "neutral");
        vizintin(cam, t, f, out, "neutral");
      }
      break;
    case "consequence":
      if (f < CATALAN_W) {
        // S7a: the green valley — the two men walk along the river, exhausted
        // but moving, the green world opening around them
        parrado(cam, t, f, out, "relief");
        canessa(cam, t, f, out, "relief");
      } else if (f < HELICOPTERS) {
        // S7b: Catalán across the river — the two men wave and shout, Catalán
        // throws the bread, then mounts his horse and rides off
        parrado(cam, t, f, out, f >= BREAD - 2 ? "laugh" : "relief", -0.1, 1);
        canessa(cam, t, f, out, f >= BREAD - 2 ? "laugh" : "relief", -0.1, 1);
        catalan(cam, t, f, out, "grin");
      } else {
        // S7c: the helicopter flies in — the survivors at the wreck wave and
        // cheer as the orange helicopter comes down
        WAVERS.forEach(([x, z], k) => survivor(cam, t, f, out, k, x, z, "laugh", "stand", 1));
        parrado(cam, t, f, out, "laugh", -0.08, 1);
        sparkFx(f, out, 2, 3.2, -10);
      }
      break;
    case "callback":
      // echo of the hook in golden light: the helicopter lifts off, the
      // survivors wave; Parrado's smiling close-up at "remember"
      WAVERS.forEach(([x, z], k) => survivor(cam, t, f, out, k, x, z, "laugh", "stand", 1));
      parrado(cam, t, f, out, f >= REMEMBER - 2 ? "smile" : "laugh", -0.08);
      canessa(cam, t, f, out, "laugh");
      break;
    default: break;
  }
  void WALKED; void CRASHED; void PARRADO; void OCTOBER; void FLIGHT; void RIDGE_W; void WINGS; void GLACIER;
  void TWELVE; void RADIO; void CALLED; void SEVENTY; void AVALANCHE; void EIGHT; void LUCKILY; void UNLUCKILY;
  void SO; void STEP; void SEWED; void DECEMBER; void VIZINTIN; void TEN; void RIVER_W; void CATALAN_W; void BREAD;
  void HELICOPTERS; void HOPELESS; void REMEMBER; void RESCUED; void HIM;
  void WRECK; void CATALAN; void WALKERS_BANK; void HELI_PAD;
  void viewOf; void fxNote; void fxBurst; void KID;
  return out;
};
export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
