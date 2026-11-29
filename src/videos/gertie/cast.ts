// Our cast as lit flat sprites in the 3D world — Tacoma Narrows 1940. Same pool/Actor/Fx machinery as
// the molasses short: each frame every character asks for a drawing (a key + a draw call); the pool
// keeps one canvas per distinct drawing. Cards live on the NOINK layer so the world ink pass never
// outlines their quads. Tubby the cocker spaniel is drawn as a side-profile dog card (DOGGEO).
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, townsfolk, KID, fxBurst, fxPuff, fxCreak, fxShadow, fxContact, fxRing, fxSplash,
  Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import {
  FPS, D0, SHOTS, smooth, clamp01, GertieState, LUCKILY, UNLUCKILY, TUBBY, BITE, COLLAPSE, FALL_WORD,
  TWIST_START, deckPose, swingSeat, WATER_Y,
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
    this.mesh.onBeforeRender = (r) => { const rt = r.getRenderTarget(); CARD_K.uPx.value = (rt ? rt.height : r.domElement.height) / 1920; };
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
  d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];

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

// ---------------- 1940 outfits ----------------
const DRIVER: Outfit = { jacket: "#6a4a2a", pants: "#3a3230", boots: "#2a1f1a", hat: "cap", cap: "#4a3a2a" };
const COATSWORTH: Outfit = { jacket: "#2b2b33", pants: "#232329", boots: "#1a1a1a", hat: "cap", cap: "#2b2b33", moustache: "#3a2a1a" };
const PROFESSOR: Outfit = { jacket: "#5a5a52", pants: "#3a3a32", boots: "#2a2018", hat: "cap", cap: "#5a5a52", moustache: "#8a8a8a" };
const ENGINEER: Outfit = { jacket: "#6a5a3a", pants: "#4a3a2a", boots: "#3a2a1a", hat: "cap", cap: "#6a5a3a", moustache: "#4a3a2a" };
const WORKER1940: Outfit = { jacket: "#4a4a52", pants: "#3a3a40", boots: "#2a1f1a", hat: "cap", cap: "#3a3a40" };

// ---------------- Tubby the cocker spaniel (side profile, 600 x 400 canvas) ----------------
const tubbyDraw = (p: Pen) => {
  const black = "#221f1c", brown = "#3a2a1a";
  // tail (up, wagging)
  p.line([[150, 240], [120, 170], [140, 120]], black, 22);
  // body
  p.ell(300, 270, 150, 70, black, 10);
  // legs
  for (const x of [210, 260, 340, 390]) p.line([[x, 320], [x, 375]], black, 20);
  // head + long floppy ear
  p.ell(440, 210, 58, 52, black, 10);
  p.ell(410, 240, 26, 62, brown, 8, 0, 360, 12);
  // muzzle + nose + eye
  p.ell(488, 228, 26, 18, brown, 6);
  p.dot(508, 214, 9);
  p.dot(452, 196, 7);
  // white chest patch
  p.ell(392, 300, 30, 24, "#f2ede2", 0);
};
const tubby = (cam: CamInfo, x: number, y: number, z: number, expr: "calm" | "scared"): Place => {
  const d = cam.pos.distanceTo(tmp.set(x, y + 0.5, z));
  const [w, h, k] = d < 6.5 ? [1080, 720, 1.8] : [480, 320, 0.8];
  return {
    key: `tubby|${expr}`, geo: "dog", x, y, z,
    draw: (p) => tubbyDraw(p),
    size: [w, h, k],
  };
};

// ---------------- fish (callback: the wreck shelters fish) ----------------
const fishDraw = (col: string) => (p: Pen) => {
  p.ell(300, 150, 110, 45, col, 8);
  p.poly([[400, 150], [480, 100], [480, 200]], col, 8);
  p.dot(230, 140, 8);
};
const fishFx = (cam: CamInfo, t: number, out: Stage) => {
  const cols = ["#e88a2c", "#7ab8d9", "#d9c25a"];
  for (let i = 0; i < 5; i++) {
    const x = -6 + i * 3 + Math.sin(t * 0.5 + i * 2) * 1.2;
    const z = -4 + i * 3.5;
    const y = WATER_Y + 1.5 + (i % 3) * 0.8;
    out.fx.push({ key: `fish${i}`, cw: 600, ch: 300, draw: fishDraw(cols[i % 3]), x, y, z, w: 1.1, h: 0.55, rot: i % 2 ? 0.3 : -0.2 });
  }
};

// ---------------- crowd by shot ----------------
export type Stage = { places: Place[]; fx: FxPlace[] };

/** drivers fleeing on the twisting deck (hook flash-forward) */
const panicRun = (cam: CamInfo, t: number, tau: number, out: Stage) => {
  for (let i = 0; i < 3; i++) {
    const z = 14 + i * 6; // kept 15+ m ahead of the hook lens (the old z = 28..40 put one driver 2.6 m from the lens, filling the frame cut off)
    const x = -2 + i * 2;
    const y = deckPose(z, tau).y;
    const phase = q(((t * 3 + i * 0.17) % 1), 120);
    const view = viewOf(cam, x, z, 0, 1);
    const fo: FrontOpts = { mode: "march", phase, expr: "shock", look: -1, blink: lidAt(t, i + 500) };
    const so: SideOpts = { mode: "march", phase, expr: "shock", stride: 1.1 * view.fs };
    out.places.push(person(cam, { i: i + 500, o: DRIVER, okey: "driver" }, x, y, z, view, fo, so));
    blob(out, x, y, z);
  }
};

/** shore walkers + a driver by his car (setting) */
const streetWalkers = (cam: CamInfo, t: number, out: Stage) => {
  for (let i = 0; i < 5; i++) {
    const z = 118 + i * 5;
    const x = -8 + i * 3.5;
    const phase = q(((t * 0.5 + i * 0.13) % 1), 120);
    const view = viewOf(cam, x, z, 1, 0);
    const fo: FrontOpts = { mode: "stroll", phase, expr: "neutral", blink: lidAt(t, i + 510) };
    const so: SideOpts = { mode: "march", phase, expr: "neutral", stride: 0.875 * view.fs };
    out.places.push(person(cam, { i: i + 510, o: FOLK[i % 6], okey: `f${i % 6}` }, x, D0 - 0.4, z, view, fo, so));
    blob(out, x, D0 - 0.4, z);
  }
};

/** engineers on the shore watching the bounce + a driver on the deck (escalation) */
const bounceWatch = (cam: CamInfo, t: number, tau: number, out: Stage) => {
  for (const [i, x] of [[520, -2], [521, 2]] as const) {
    const expr: Expr = tau < 24.02 - LEAD ? "neutral" : "nervous"; // "On November the seventh" — the wind arrives
    out.places.push(person(cam, { i, o: ENGINEER, okey: "eng" }, x, D0 - 0.4, 120, { side: false, mirror: false },
      { mode: "stand", expr, blink: lidAt(t, i, [24.02]) }, {}));
    blob(out, x, D0 - 0.4, 120);
  }
  const z = 20, y = deckPose(z, tau).y;
  out.places.push(person(cam, { i: 522, o: DRIVER, okey: "driver" }, 1.5, y, z, { side: false, mirror: false },
    { mode: "stand", expr: "shock", blink: lidAt(t, 522) }, {}));
  blob(out, 1.5, y, z);
};

/** Coatsworth crawling off the deck + the professor watching (snap) */
const twistScene = (cam: CamInfo, t: number, tau: number, out: Stage) => {
  // Coatsworth crawls toward the far tower from ~40.3 s ("Leonard Coatsworth abandoned his car")
  const cz = tau < 40.26 ? -8 : Math.max(-16, -8 - (tau - 40.26) * 1.2);
  const cy = deckPose(cz, tau).y;
  out.places.push(person(cam, { i: 530, o: COATSWORTH, okey: "coats" }, -1.5, cy, cz, { side: false, mirror: false },
    { mode: "fall", expr: "shock", blink: lidAt(t, 530) }, {}));
  blob(out, -1.5, cy, cz);
  const pz = -14, py = deckPose(pz, tau).y;
  out.places.push(person(cam, { i: 531, o: PROFESSOR, okey: "prof" }, -2.5, py, pz, { side: false, mirror: false },
    { mode: "stand", expr: tau < TWIST_START - LEAD ? "stern" : "shock", blink: lidAt(t, 531, [TWIST_START]) }, {}));
  blob(out, -2.5, py, pz);
  // strain ticks on the deck as it twists
  const pts: [number, number, number][] = [[-3, 1, -10], [3, 1, 6], [0, 1, -2]];
  pts.forEach(([x, y, z], i) => {
    const u = q((t * 1.3 + i * 0.37) % 1, 30);
    out.fx.push({ key: `creak${u}`, cw: 300, ch: 300, draw: (p) => fxCreak(p, u), x, y: y + deckPose(z, tau).y, z, w: 0.9, h: 0.9, rot: i * 0.6 - 0.6 });
  });
};

/** deadpan: Tubby trapped in Coatsworth's car, the professor reaching in, Coatsworth safe beside it.
 *  NOTE: `t` is narration time (drives the Luckily/Unluckily/bit reactions); `tau` is picture time
 *  (the flashback deck, drives the deck pose). They differ in this shot only. */
const deadpanScene = (cam: CamInfo, t: number, tau: number, out: Stage) => {
  const dy = deckPose(-8, tau).y;
  // Tubby first: leaning out of the car's side window, clear of the cabin box (x 2.9 sticks out of the car's right face)
  out.places.push(tubby(cam, 2.9, dy + 1.1, -8.0, t < UNLUCKILY - LEAD ? "calm" : "scared"));
  // the professor reaches in — and gets bitten on "Tubby bit his hand" (54.52)
  const bit = t >= BITE - LEAD;
  out.places.push(person(cam, { i: 540, o: PROFESSOR, okey: "prof" }, 0.2, dy, -6.8, { side: false, mirror: false },
    { mode: "stand", expr: bit ? "pained" : "nervous", blink: lidAt(t, 540, [BITE]) }, {}));
  blob(out, 0.2, dy, -6.8);
  if (bit) {
    const u = q(clamp01((t - BITE) / 0.4), 30);
    out.fx.push({ key: `bite${u}`, cw: 300, ch: 300, draw: (p) => fxCreak(p, u), x: 0.2, y: dy + 1.4, z: -6.8, w: 0.7, h: 0.7 });
  }
  // Coatsworth, safe on the deck beside his car: relief on "Luckily, no person died" (47.54)
  const expr: Expr = t < LUCKILY - LEAD ? "shock" : "relief";
  out.places.push(person(cam, { i: 541, o: COATSWORTH, okey: "coats" }, 3.0, dy, -10.5, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, 541, [LUCKILY]) }, {}));
  blob(out, 3.0, dy, -10.5);
};

/** the swing analogy: a kid pumps the swing while the professor watches (explanation) */
const explainScene = (cam: CamInfo, t: number, tau: number, out: Stage) => {
  const seat = swingSeat(tau);
  out.places.push(person(cam, { i: 550, o: KID, okey: "kid" }, seat[0], seat[1] - 0.35, seat[2], { side: false, mirror: false },
    { mode: "sit", expr: "grin", blink: lidAt(t, 550) }, {}, 0.72));
  out.places.push(person(cam, { i: 551, o: PROFESSOR, okey: "prof" }, 2.8, D0 - 0.4, 126.5, { side: false, mirror: false },
    { mode: "stand", expr: "neutral", blink: lidAt(t, 551) }, {}));
  blob(out, 2.8, D0 - 0.4, 126.5);
  // feedback rings over the deck as the twist feeds itself ("the new airflow pushed the twist further", 62.86)
  if (tau >= 62.86) {
    const u = q(((tau - 62.86) % 1.6) / 1.6, 30);
    out.fx.push({ key: `fring${u}`, cw: 600, ch: 600, draw: (p) => fxRing(p, u), x: 0, y: 3, z: 0, w: 14, h: 14, soft: true });
  }
};

/** workers on the new open-truss bridge (consequence) */
const newBridgeWorkers = (cam: CamInfo, t: number, out: Stage) => {
  for (const [i, x, z] of [[560, -2, 10], [561, 1.5, 16], [562, -1, 24]] as const) {
    const phase = q(((t * 0.5 + i * 0.13) % 1), 120);
    const view = viewOf(cam, x, z, 0, -1);
    const fo: FrontOpts = { mode: "march", phase, expr: "neutral", blink: lidAt(t, i) };
    const so: SideOpts = { mode: "march", phase, expr: "neutral", stride: 0.9 * view.fs };
    out.places.push(person(cam, { i, o: WORKER1940, okey: "w40" }, x, D0, z, view, fo, so));
    blob(out, x, D0, z);
  }
};

/** golden shore folk watching the water where Gertie rests (callback) */
const callbackFolk = (cam: CamInfo, t: number, out: Stage) => {
  const spots: [number, number][] = [[-3, 104], [1.5, 110], [5, 100]];
  spots.forEach(([x, z], i) => {
    const expr: Expr = i % 2 ? "smile" : "grin";
    out.places.push(person(cam, { i: i + 570, o: FOLK[i % 6], okey: `f${i % 6}` }, x, D0 - 0.4, z, { side: false, mirror: false },
      { mode: "stand", expr, headTilt: -0.2, blink: lidAt(t, i + 570) }, {}));
    blob(out, x, D0 - 0.4, z);
  });
  fishFx(cam, t, out);
};

// ---------------- one-off effects ----------------
/** the collapse: burst + splash crown over the water (shot 4) */
const collapseFx = (tau: number, out: Stage) => {
  if (tau >= COLLAPSE && tau < COLLAPSE + 0.7) {
    const u = (tau - COLLAPSE) / 0.7;
    out.fx.push({ key: `c burst${q(u, 30)}`, cw: 500, ch: 500, draw: (p) => fxBurst(p, q(u, 30), "#8a8a7a", 12, 50, 240), x: 0, y: 2, z: 0, w: 8, h: 8 });
  }
  const su = (tau - FALL_WORD) / 1.1;
  if (su >= 0 && su < 1) {
    out.fx.push({ key: `splash${q(su, 30)}`, cw: 800, ch: 800, draw: (p) => fxSplash(p, q(su, 30)), x: 0, y: WATER_Y + 3, z: 0, w: 12, h: 12 });
    out.fx.push({ key: `sring${q(su, 30)}`, cw: 600, ch: 600, draw: (p) => fxRing(p, q(su, 30)), x: 0, y: WATER_Y + 0.3, z: 0, w: 16, h: 16, flat: true });
  }
};

/** everything with a face in shot `id` at time t */
export const stage = (id: number, t: number, m: GertieState, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1];
  const tau = s.tau(t);
  LNAME = s.light;
  findSun(cam, SUN);
  switch (s.crowd) {
    case "panic": panicRun(cam, t, tau, out); break;
    case "street": streetWalkers(cam, t, out); break;
    case "bounce": bounceWatch(cam, t, tau, out); break;
    case "twist": twistScene(cam, t, tau, out); break;
    case "deadpan": deadpanScene(cam, t, tau, out); break;
    case "explain": explainScene(cam, t, tau, out); break;
    case "newbridge": newBridgeWorkers(cam, t, out); break;
    case "callback": callbackFolk(cam, t, out); break;
    default: break;
  }
  if (id === 4) collapseFx(tau, out);
  return out;
};
export { FPS };
