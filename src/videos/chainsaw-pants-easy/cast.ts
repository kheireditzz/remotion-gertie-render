// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for Chainsaw Pants.
// The logger (yellow hard hat, hi-vis orange jacket, orange chainsaw chaps, dark
// boots) and his crew (helmet colours vary). Cards live on the NOINK layer so
// the world ink pass never outlines their quads.
// Every crowd is 3+ people, never one lonely figure (Kondo 1 Des 2026) — except
// the deliberate one-subject hook (S1) and close-ups (S3/S4/S6/S8), where the
// reference itself is one subject per shot.
// KUALITAS REFERENSI — VIDEO ES PUTER + RICKS CLIPS: characters are BIG in frame
// (medium/close-up dominant, 60-70% of frame height) — the cameras in story.ts
// sit close for that; the cast here keeps everyone whole and readable at those
// distances. Wajah besar, ekspresi JELAS (serius vs senyum lega).
// Aksi HARUS realistis kayak orang beneran (skill render-realistis-3d bag. 7):
// cara memegang gergaji (dua tangan: satu di gagang belakang, satu di gagang
// atas), cara rantai berputar (link bergerak), serat tertarik ke sproket,
// cara membuang celana rusak, cara mengangkat kaki menunjukkan tidak luka.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, fxBurst, fxPuff, fxShadow, fxContact,
  Outfit, Expr, FrontOpts, SideOpts, Prop,
} from "./toon";
import {
  FPS, SHOTS, smooth, clamp01, V3,
  STOPS, LAYERS, BITES, DEAD, LEG, TRAP,
  chainPhase, chainRunning, fiberAt, fiberWrap, dustAt,
  yarnAt, wheelPhase, tossAt, loggerAt, walkAX, walkAPhase, walkBX, walkBPhase,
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

// ---------------- outfits (warna = identitas, SAMA di semua shot) ----------------
/** The logger (hero): helm kuning + jaket hi-vis oranye + sash kuning-hijau
 *  (rompi) + celana chaps oranye + boots gelap. */
const LOGGER_O: Outfit = { jacket: "#e86a2a", pants: "#c85a2a", boots: "#2a1a12", hat: "helmet", cap: "#f2c230", buttons: "#f2e6c8", sash: "#d8e83a", skin: "#ffe2c2", pocket: "#f2e6c8" };
/** Crew loggers: jaket + helm beda warna per orang (oranye / hijau / biru),
 *  kulit beda-beda. */
const CREW_O = (v: number): Outfit => ([
  { jacket: "#9ab83a", pants: "#3b3f52", boots: "#2a1a12", hat: "helmet", cap: "#f2f2ee", buttons: "#5a3b2a", skin: "#f5c9a0", pocket: "#5a3b2a" },
  { jacket: "#3f6fb5", pants: "#3b3f52", boots: "#2a1a12", hat: "helmet", cap: "#e86a2a", buttons: "#e8c45a", skin: "#ecd0b6", pocket: "#e8c45a" },
  { jacket: "#e86a2a", pants: "#4a3426", boots: "#2a1a12", hat: "helmet", cap: "#f2c230", buttons: "#f2e6c8", skin: "#c99067", pocket: "#f2e6c8" },
  { jacket: "#4f8a5a", pants: "#3b3f52", boots: "#2a1a12", hat: "helmet", cap: "#f2f2ee", buttons: "#5a3b2a", skin: "#ffe2c2", pocket: "#5a3b2a" },
  { jacket: "#c85a2a", pants: "#3b3f52", boots: "#2a1a12", hat: "helmet", cap: "#f2c230", buttons: "#e8c45a", skin: "#f5c9a0", pocket: "#e8c45a" },
][v % 5] as Outfit);

/** The logger, wherever he is. Standing: serious at the hook, smiling with
 *  relief after the leg survives. Waving at the end card. */
const logger = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, opts: { look?: number; blink?: number | boolean; headTilt?: number; wave?: number; mode?: "stand" | "march"; phase?: number; prop?: Prop } = {}) => {
  const swaps = [STOPS / FPS, LAYERS / FPS, BITES / FPS, DEAD / FPS, LEG / FPS, TRAP / FPS];
  const at = loggerAt(f);
  const blink = opts.blink !== undefined ? opts.blink : lidAt(t, 7100, swaps);
  out.places.push(person(cam, { i: 7100, o: LOGGER_O, okey: "logger" }, at.x, at.y, at.z, { side: false, mirror: false },
    { mode: opts.mode ?? "stand", expr, blink, headTilt: opts.headTilt ?? 0, look: opts.look ?? 0,
      prop: opts.prop ?? null, phase: opts.phase ?? 0, wave: opts.wave ?? 0 },
    { mode: "stand", phase: 0, stride: 1 }));
  blob(out, at.x, at.y, at.z);
};
/** one crew logger, front-facing */
const crew = (cam: CamInfo, t: number, f: number, out: Stage, k: number, x: number, z: number, expr: Expr, mode: "stand" | "march" = "stand", phase = 0) => {
  const i = 7120 + k;
  out.places.push(person(cam, { i, o: CREW_O(k), okey: `crew${k}` }, x, 0, z, { side: false, mirror: false },
    { mode, expr, blink: lidAt(t, i, []), phase }, { mode, phase, stride: 1 }));
  blob(out, x, 0, z);
};

// ---------------- Fx drawings: props with more detail than the flat characters ----------------
/** the chainsaw, SIDE view — 100% realistis (referensi gergaji Stihl/Husqvarna):
 *  engine oranye + ventilasi + tutup bahan bakar + pull starter, gagang atas,
 *  gagang belakang, pelindung rem rantai, BAR baja + RANTAI ber-link yang
 *  BERGERAK (offset per frame via phase) + TANGAN MENGGENGGAM kedua gagang.
 *  dir=1: bar ke kanan; dir=-1: bar ke kiri (ke arah kaki logger).
 *  Canvas 700x400. */
const drawChainsawSide = (phase: number, running: boolean, dir: 1 | -1 = 1) => (p: Pen) => {
  const X = (x: number) => dir === 1 ? x : 700 - x;
  const P = (pts: [number, number][]): [number, number][] => pts.map(([x, y]) => [X(x), y] as [number, number]);
  const off = phase * 16;
  // rear handle (vertical grip) — the hand grips it below
  p.poly(P([[62, 150], [102, 150], [102, 290], [62, 290]]), "#2a2a30", 5);
  // engine body: orange-red + darker bottom
  p.poly(P([[100, 110], [330, 110], [330, 290], [100, 290]]), "#d84a2a", 5);
  p.poly(P([[100, 240], [330, 240], [330, 290], [100, 290]]), "#a83c22", 4);
  // vents (3 dark lines) + fuel cap + pull starter
  for (const vy of [150, 172, 194]) p.stroke(P([[140, vy], [300, vy]]), 5, "#7a2a18");
  p.ell(X(285), 132, 16, 16, "#2a2a30", 4);
  p.dot(X(285), 132, 5);
  p.ell(X(180), 215, 26, 26, "#8a8a96", 4);
  p.ell(X(180), 215, 12, 12, "#2a2a30", 3);
  // top handle + chain-brake guard
  p.stroke(P([[130, 92], [310, 92]]), 18, "#4a4a52");
  p.arc(X(318), 130, 30, 30, 270, 90, 8, "#2a2a30");
  // BAR: flat steel, rounded nose
  p.poly(P([[320, 178], [620, 178], [620, 218], [320, 218]]), "#9aa0a8", 4);
  p.ell(X(620), 198, 20, 20, "#9aa0a8", 4);
  p.stroke(P([[340, 188], [600, 188]]), 3, "#d8d8e2"); // bar shine
  // CHAIN: links along the top + bottom runs (offset by phase = spinning)
  const link = (lx: number, ly: number) => { p.poly(P([[lx, ly - 5], [lx + 10, ly - 5], [lx + 10, ly + 5], [lx, ly + 5]]), "#2e2a36", 2); };
  for (let lx = 330 - off; lx < 625; lx += 16) { link(lx, 176); link(lx + 8, 220); }
  // nose links (dots around the tip)
  for (let a = -80; a <= 80; a += 20) {
    const rad = (a * Math.PI) / 180;
    p.dot(X(620) + Math.cos(rad) * 20, 198 + Math.sin(rad) * 20, 5, "#2e2a36");
  }
  // HAND gripping the rear handle (100% realistis — gergaji DI TANGAN, bukan
  // melayang): palm + 3 finger lines wrapping the grip
  p.ell(X(82), 220, 30, 22, "#ffe2c2", 4);
  for (let i = 0; i < 3; i++) {
    const fy = 210 + i * 14;
    p.stroke(P([[66, fy], [98, fy]]), 5, "#d8a06a");
  }
  // HAND on the top handle
  p.ell(X(220), 92, 28, 18, "#ffe2c2", 4);
  for (let i = 0; i < 3; i++) {
    const fx = 206 + i * 14;
    p.stroke(P([[fx, 80], [fx, 104]]), 5, "#d8a06a");
  }
  if (running) {
    // motion streaks above the bar + sawdust at the nose
    p.stroke(P([[360, 150], [520, 150]]), 5, "rgba(255,255,255,0.7)");
    p.stroke(P([[400, 130], [560, 130]]), 4, "rgba(255,255,255,0.45)");
    p.stroke(P([[380, 248], [540, 248]]), 4, "rgba(255,255,255,0.45)");
    for (const [dx, dy] of [[640, 150], [660, 180], [650, 220], [630, 240]] as const) p.dot(X(dx), dy, 4, "#e8cfa4");
  }
};
/** the pants layers, peeled open (S3): orange chaps + outer shell flap pulled
 *  back + 7 fibre layers fanned out + loose strands. Canvas 500x620. */
const drawPantsLayers = (p: Pen) => {
  // chaps leg (orange, vertical)
  p.poly([[180, 40], [320, 40], [310, 580], [190, 580]], "#c85a2a", 6);
  p.poly([[180, 40], [320, 40], [318, 120], [182, 120]], "#a84a22", 4); // knee shade
  // outer shell flap peeled back to the left
  p.poly([[200, 220], [120, 260], [80, 420], [170, 430], [205, 320]], "#8a3a1a", 5);
  for (let i = 0; i < 6; i++) p.dot(120 + i * 12, 280 + i * 22, 2.5, "#e8d8a8"); // stitching
  // 7 fibre layers fanned from the tear (Kevlar yellow / nylon white /
  // polyester grey / Dyneema blue, alternating)
  const cols = ["#e8c33a", "#f2f2ee", "#b8bcc2", "#7ab8ff", "#e8c33a", "#f2f2ee", "#8a8a96"];
  cols.forEach((c, i) => {
    const y = 240 + i * 22;
    p.poly([[225, y], [335, y + 8], [335, y + 18], [225, y + 10]], c, 3);
  });
  // loose fibre strands sticking out of the tear
  for (let i = 0; i < 8; i++) {
    const y = 250 + i * 16;
    p.stroke([[230, y], [300 + (i % 3) * 18, y + 10 - (i % 2) * 20]], 3, i % 2 ? "#f2f2ee" : "#e8c33a");
  }
  // HAND holding the flap (palm + fingers, bottom-left of the flap)
  p.ell(118, 340, 30, 22, "#ffe2c2", 4);
  for (let i = 0; i < 3; i++) {
    const fy = 330 + i * 13;
    p.stroke([[100, fy], [136, fy]], 5, "#d8a06a");
  }
};
/** the Dyneema demo (S4): ONE thin blue thread holds a big steel bar (green
 *  check) vs a THICK steel cable snapped in two, bar on the ground (red X).
 *  The contrast tells the story without words. Canvas 640x420. */
const drawDyneemaDemo = (p: Pen) => {
  // LEFT: one thin Dyneema thread holding a steel bar + weights
  p.stroke([[160, 30], [160, 280]], 4, "#7ab8ff"); // the thread (thin!)
  p.poly([[90, 280], [230, 280], [230, 320], [90, 320]], "#8a8a96", 4); // steel bar
  p.ell(130, 340, 26, 12, "#4a4a52", 3); // weight discs
  p.ell(190, 340, 26, 12, "#4a4a52", 3);
  p.ell(160, 132, 38, 38, "#2fae5f", 4); // green check badge
  p.stroke([[142, 132], [154, 146], [180, 116]], 8, "#ffffff");
  // RIGHT: a THICK steel cable, snapped — frayed ends, bar on the ground
  p.stroke([[470, 30], [470, 170]], 14, "#8a8a96"); // cable, upper half
  p.stroke([[470, 190], [470, 210]], 14, "#8a8a96"); // cable, lower stub
  for (const [fx, fy] of [[462, 178], [478, 182], [466, 196], [480, 200]] as const) p.stroke([[fx, fy], [fx + 8, fy + 10]], 3, "#c9ccd2"); // frayed ends
  p.rot = [0.12, 480, 370];
  p.poly([[420, 350], [540, 350], [540, 386], [420, 386]], "#8a8a96", 4); // fallen bar
  p.rot = null;
  p.ell(480, 84, 34, 34, "#c8352c", 4); // red X badge
  p.stroke([[464, 68], [496, 100]], 8, "#ffffff");
  p.stroke([[496, 68], [464, 100]], 8, "#ffffff");
};
/** fibres streaming from the pants into the sprocket (S5): 0..1 = how many
 *  strands have been yanked in. Canvas 400x300. */
const drawFibers = (fiber01: number) => (p: Pen) => {
  const n = Math.round(fiber01 * 12);
  for (let i = 0; i < n; i++) {
    const y0 = 30 + i * 22;
    p.stroke([[20, y0], [150, y0 + 8], [300, y0 - 6], [390, y0 + 4]], 3, i % 2 ? "#f2f2ee" : "#e8c33a");
  }
};
/** the sprocket ECU (S6, signature freeze-frame): toothed sprocket + chain
 *  links + the fibre mass WRAPPED around it, growing with wrap (0..1).
 *  A hand grips the saw body at the bottom edge. Canvas 520x520. */
const drawSprocketECU = (wrap: number) => (p: Pen) => {
  const cx = 260, cy = 250;
  // teeth: 12 triangles around the gear
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6, a2 = a + Math.PI / 12;
    p.poly([
      [cx + Math.cos(a - 0.1) * 140, cy + Math.sin(a - 0.1) * 140],
      [cx + Math.cos(a) * 168, cy + Math.sin(a) * 168],
      [cx + Math.cos(a + 0.1) * 140, cy + Math.sin(a + 0.1) * 140],
    ], "#6a6a72", 3);
    void a2;
  }
  // gear body + hub
  p.ell(cx, cy, 140, 140, "#8a8a96", 5);
  p.ell(cx, cy, 55, 55, "#4a4a52", 4);
  p.dot(cx, cy, 8);
  p.arc(cx, cy, 118, 118, 185, 315, 8, "#d8d8e2"); // steel shine
  // chain links around the rim
  for (let i = 0; i < 24; i++) {
    const a = (i * Math.PI) / 12;
    p.dot(cx + Math.cos(a) * 152, cy + Math.sin(a) * 152, 5, "#2e2a36");
  }
  // the WRAPPED fibre mass: tangled strokes growing with wrap (deterministic)
  const n = Math.round(wrap * 36);
  for (let i = 0; i < n; i++) {
    const a = hh(i, 3) * Math.PI * 2, r0 = 110 + hh(i, 7) * 60;
    const x0 = cx + Math.cos(a) * r0, y0 = cy + Math.sin(a) * r0;
    const x1 = cx + Math.cos(a + 0.5) * (r0 + 14), y1 = cy + Math.sin(a + 0.5) * (r0 + 14);
    p.stroke([[x0, y0], [(x0 + x1) / 2 + (hh(i, 11) - 0.5) * 30, (y0 + y1) / 2 + (hh(i, 13) - 0.5) * 30], [x1, y1]], 4, i % 2 ? "#f2f2ee" : "#e8c33a");
  }
  // saw body edge at the bottom + a hand gripping it
  p.poly([[40, 470], [480, 470], [480, 520], [40, 520]], "#d84a2a", 4);
  p.ell(260, 482, 30, 20, "#ffe2c2", 4);
  for (let i = 0; i < 3; i++) {
    const fx = 244 + i * 16;
    p.stroke([[fx, 470], [fx, 494]], 5, "#d8a06a");
  }
};
/** the torn pants on the logger's leg (S7): jagged tear + white fibre ends +
 *  hanging shell flap + green check (the leg underneath is FINE).
 *  Canvas 420x520. */
const drawTornPants = (p: Pen) => {
  // chaps leg
  p.poly([[130, 30], [290, 30], [280, 490], [140, 490]], "#c85a2a", 6);
  // the tear: dark jagged hole showing the spent fibres inside
  p.poly([[170, 220], [250, 220], [240, 340], [180, 340]], "#2a1a12", 4);
  for (let i = 0; i < 10; i++) {
    const x = 185 + (i % 5) * 14, y = 240 + Math.floor(i / 5) * 50;
    p.stroke([[x, y], [x + 8, y + 22]], 3, i % 2 ? "#f2f2ee" : "#e8c33a");
  }
  // shell flap hanging below the tear
  p.poly([[180, 340], [240, 340], [258, 430], [168, 430]], "#a84a22", 5);
  for (let i = 0; i < 4; i++) p.dot(190 + i * 18, 360 + i * 16, 2.5, "#e8d8a8");
  // green check badge: LEG OK
  p.ell(340, 90, 38, 38, "#2fae5f", 4);
  p.stroke([[322, 90], [336, 106], [362, 74]], 8, "#ffffff");
};
/** the yarn + bicycle wheel cutaway (S8): spinning wheel (spokes rotate by
 *  phase) + the yarn ball flying in (yarn 0..1) and jamming the spokes.
 *  A throwing hand waits at the bottom-left. Canvas 640x520. */
const drawYarnWheel = (phase: number, yarn: number) => (p: Pen) => {
  const cx = 320, cy = 250;
  // tire + rim + hub
  p.arc(cx, cy, 180, 180, 0, 360, 16, "#2a2a30");
  p.arc(cx, cy, 160, 160, 0, 360, 6, "#8a8a96");
  // spokes (rotate with phase — the wheel SPINS until the yarn jams it)
  for (let i = 0; i < 12; i++) {
    const a = phase * Math.PI * 2 + (i * Math.PI) / 6;
    p.stroke([[cx + Math.cos(a) * 30, cy + Math.sin(a) * 30], [cx + Math.cos(a) * 155, cy + Math.sin(a) * 155]], 4, "#c9ccd2");
  }
  p.ell(cx, cy, 26, 26, "#4a4a52", 4);
  p.dot(cx, cy, 6);
  // the yarn ball: flies from bottom-left into the wheel, then jams the spokes
  const bx = 110 + (cx - 110) * yarn, by = 460 - (460 - cy) * yarn;
  p.ell(bx, by, 45, 45, "#c8352c", 4);
  p.arc(bx, by, 34, 34, 20, 160, 4, "#8a2020");
  p.arc(bx, by, 26, 26, 200, 340, 4, "#e85a5a");
  if (yarn > 0.85) {
    // jammed: red strands tangled between the spokes near the hub
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 + 0.4;
      p.stroke([[cx + Math.cos(a) * 30, cy + Math.sin(a) * 30], [cx + Math.cos(a + 0.4) * 120, cy + Math.sin(a + 0.4) * 120]], 5, "#c8352c");
    }
  }
  // throwing hand, palm up, bottom-left — with a wrist going off-frame
  // bottom-left, so it reads as a thrower's arm, not a floating hand
  p.stroke([[95, 495], [30, 520]], 26, "#ffe2c2");
  p.ell(95, 470, 46, 30, "#ffe2c2", 5);
  for (let i = 0; i < 4; i++) {
    const x = 62 + i * 24;
    p.stroke([[x, 452], [x - 4, 412]], 14, "#ffe2c2");
    p.dot(x - 4, 408, 3, "#ffe2c2");
  }
};
/** the ruined pants, tossed aside (S10): folded orange chaps + torn flap +
 *  spent fibre ends. Canvas 400x320. */
const drawTossPants = (p: Pen) => {
  p.poly([[80, 90], [300, 70], [320, 180], [100, 200]], "#c85a2a", 5);
  p.poly([[110, 180], [310, 160], [320, 250], [120, 270]], "#a84a22", 5);
  p.poly([[280, 90], [330, 130], [300, 190], [255, 150]], "#8a3a1a", 4); // torn flap
  for (let i = 0; i < 7; i++) {
    p.stroke([[290 + (i % 3) * 10, 150 + i * 8], [320 + (i % 2) * 14, 160 + i * 8]], 3, i % 2 ? "#f2f2ee" : "#e8c33a");
  }
  p.stroke([[120, 120], [280, 105]], 4, "#8a3a1a"); // fold line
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
      // S1: logger alone, centre frame — the running saw, bar to his own leg.
      // CARA MEMEGANG (Kondo 4 Des 2026): BOTH hands ON the saw (prop
      // "chainsaw": right hand rear handle, left hand top handle) — the saw
      // card sits in front of him, nose angled down to the leg (rot 0.3).
      logger(cam, t, f, out, "stern", { prop: ["chainsaw", chainPhase(f)] });
      out.fx.push({ key: `sawHook${Math.round(chainPhase(f) * 8)}`, cw: 700, ch: 400,
        draw: drawChainsawSide(chainPhase(f), chainRunning(f), -1),
        x: -0.1, y: 0.8, z: 0.5, w: 1.1, h: 0.63, rot: 0.3 });
      if (dustAt(f) > 0.01) {
        out.fx.push({ key: `dust1_${Math.round(dustAt(f) * 10)}`, cw: 300, ch: 300,
          draw: (p) => fxPuff(p, dustAt(f)), x: -0.35, y: 0.65, z: 0.5, w: 1.2, h: 1.2, soft: true });
      }
      crew(cam, t, f, out, 0, -2.5, -6, "neutral");
      crew(cam, t, f, out, 1, 2.5, -6, "neutral");
      break;
    case "forest":
      // S2: wide forest — the crew works. WALK CYCLE (Kondo 4 Des 2026):
      // kaki bergerak TAPI badan tidak maju = BUG — jadi yang "march" HARUS
      // benar-benar BERJALAN (x berubah, kecepatan = langkah x frekuensi).
      // Walker A (-4 -> +1) dan Walker B (+6 -> +2) berjalan melintasi clearing
      // selama S2; 3 lainnya BERDIRI bekerja di tempat (mode "stand", bukan
      // march) — satu di antaranya mengoperasikan gergaji (saw Fx running).
      // (Camera is high/wide, so everyone is small — the FOREST is the star.)
      logger(cam, t, f, out, "neutral");
      crew(cam, t, f, out, 0, -6, -4, "neutral");
      crew(cam, t, f, out, 1, -3, -8, "neutral");
      crew(cam, t, f, out, 2, 5, -6, "neutral");
      crew(cam, t, f, out, 3, walkAX(f), -2, "neutral", "march", walkAPhase(f));
      crew(cam, t, f, out, 4, walkBX(f), 2, "neutral", "march", walkBPhase(f));
      out.fx.push({ key: `sawCrew${Math.round(chainPhase(f) * 8)}`, cw: 700, ch: 400,
        draw: drawChainsawSide(chainPhase(f), chainRunning(f), 1),
        x: 5.45, y: 0.85, z: -5.6, w: 1.1, h: 0.63 });
      break;
    case "layers":
      // S3: CU — the pants layers, peeled open (hands only, drawn in the card).
      out.fx.push({ key: "layersCU", cw: 500, ch: 620, draw: drawPantsLayers,
        x: 0, y: 1.05, z: 0.3, w: 0.9, h: 1.1 });
      break;
    case "dyneema":
      // S4: CU — the Dyneema demo on the workbench (no actor, the bench is 3D).
      out.fx.push({ key: "dyneemaDemo", cw: 640, ch: 420, draw: drawDyneemaDemo,
        x: 8, y: 1.15, z: -6.8, w: 1.5, h: 1.0 });
      break;
    case "contact":
      // S5: medium — the chain touches the pants, fibres fly into the sprocket.
      // Same grip as S1: both hands on the saw, nose angled down to the leg.
      logger(cam, t, f, out, "stern", { prop: ["chainsaw", chainPhase(f)] });
      out.fx.push({ key: `sawContact${Math.round(chainPhase(f) * 8)}`, cw: 700, ch: 400,
        draw: drawChainsawSide(chainPhase(f), chainRunning(f), -1),
        x: -0.1, y: 0.8, z: 0.5, w: 1.1, h: 0.63, rot: 0.3 });
      const fb = fiberAt(f);
      if (fb > 0.01) {
        out.fx.push({ key: `fibers${Math.round(fb * 12)}`, cw: 400, ch: 300, draw: drawFibers(fb),
          x: 0.15, y: 0.95, z: 0.55, w: 0.7, h: 0.5 });
      }
      if (dustAt(f) > 0.01) {
        out.fx.push({ key: `dust5_${Math.round(dustAt(f) * 10)}`, cw: 300, ch: 300,
          draw: (p) => fxPuff(p, dustAt(f)), x: -0.35, y: 0.7, z: 0.55, w: 1.4, h: 1.4, soft: true });
      }
      break;
    case "sprocket":
      // S6: ECU — the sprocket jammed with fibres (signature freeze-frame).
      // The chain is FROZEN here (chainPhase stops advancing at DEAD).
      out.fx.push({ key: `sprocket${Math.round(fiberWrap(f) * 12)}`, cw: 520, ch: 520,
        draw: drawSprocketECU(fiberWrap(f)),
        x: 0.3, y: 0.95, z: 0.3, w: 1.1, h: 1.1 });
      if (fiberWrap(f) > 0.5) {
        out.fx.push({ key: "jamBurst", cw: 200, ch: 200, draw: (p) => fxBurst(p, 0.5, "#ffd24a", 6, 10, 50),
          x: 0.3, y: 1.3, z: 0.35, w: 0.5, h: 0.5 });
      }
      break;
    case "aftermath":
      // S7: the torn pants on the logger's leg + a green check — the leg is fine.
      logger(cam, t, f, out, "smile", { blink: 0.5 });
      out.fx.push({ key: "tornPants", cw: 420, ch: 520, draw: drawTornPants,
        x: -0.18, y: 0.7, z: 0.35, w: 0.55, h: 0.68 });
      break;
    case "yarn":
      // S8: cutaway — the yarn ball flies into the spinning bicycle wheel and
      // jams it. The wheel is drawn in the card (spokes rotate by wheelPhase).
      // Card kept SMALL (1.2 m) so the wheel + throwing hand + flying ball all
      // stay inside the frame (at 1.7 m the card was wider than the frame and
      // the hand + ball were cut by the frame edge — S8 still, 4 Des 2026).
      out.fx.push({ key: `yarn${Math.round(wheelPhase(f) * 12)}_${Math.round(yarnAt(f) * 10)}`, cw: 640, ch: 520,
        draw: drawYarnWheel(wheelPhase(f), yarnAt(f)),
        x: 8, y: 1.25, z: -6.9, w: 1.2, h: 0.98 });
      break;
    case "board":
      // S9: the class board (3D group, build.ts) + the logger beside it.
      logger(cam, t, f, out, "smile", { blink: 0.5 });
      crew(cam, t, f, out, 2, -5.2, -5, "neutral");
      break;
    case "toss":
      // S10: the logger tosses the ruined pants — they fly to the log pile.
      logger(cam, t, f, out, "smile", { blink: 0.5 });
      const ta = tossAt(f);
      out.fx.push({ key: `toss${Math.round(ta * 12)}`, cw: 400, ch: 320, draw: drawTossPants,
        x: 0.3 + (-3.2 - 0.3) * ta, y: 0.9 + (0.35 - 0.9) * ta, z: 0.4 + (-3.2 - 0.4) * ta,
        w: 0.7, h: 0.56, rot: ta * 1.5 });
      break;
    case "trap":
      // S11: CU logger — serious, then a small smile: "They are a trap."
      logger(cam, t, f, out, "stern", { blink: 0.5, headTilt: 0.1 });
      break;
    case "endcard":
      // S12: logger waves, crew cheers behind him, end card overlays.
      logger(cam, t, f, out, "smile", { blink: 0.5, wave: 1 });
      crew(cam, t, f, out, 3, -1.8, -3.5, "laugh");
      crew(cam, t, f, out, 4, 1.8, -3.5, "grin");
      break;
    default: break;
  }
  return out;
};
export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
