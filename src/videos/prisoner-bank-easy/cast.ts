// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for
// Prisoner Bank (Video 73). The prisoner (black-white striped uniform), the
// cellmate (grey stripes, moustache, staring eyes), the guards (navy uniform
// + cap + badge), the other inmates. Cards live on the NOINK layer so the
// world ink pass never outlines their quads.
// Every crowd is 3+ people, never one lonely figure (Kondo 1 Des 2026) — except
// the deliberate one-subject hook (S1) and close-ups (S9a/S10a), where the
// reference itself is one subject per shot.
// KUALITAS REFERENSI — VIDEO ES PUTER + RICKS CLIPS: characters are BIG in frame
// (medium/close-up dominant, 60-70% of frame height) — the cameras in story.ts
// sit close for that; the cast here keeps everyone whole and readable at those
// distances. Wajah besar, ekspresi JELAS (tekun vs kaget vs smug).
// Aksi HARUS realistis kayak orang beneran (skill render-realistis-3d bag. 7):
// cara menggali dengan sekop (sekop masuk tanah -> angkat -> tanah beterbangan),
// cara merangkak di lorong sempit (badan horizontal, kaki menendang bergantian),
// cara membalik kasur, cara membawa kotak makan siang.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, townsfolk, fxBurst, fxPuff, fxShadow, fxContact,
  Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import {
  FPS, D0, SHOTS, smooth, clamp01,
  FREEDOM_END, STREET_END, THAT_END, CELL2_END, PRISON_END, BILL_END,
  CARRY_END, BACK_END, HIM_END, IN_END, MATTRESS_END, MORE_END, SEARCH_END,
  HIS_END, IT_END, ON_END, OUT_END, SHOVEL_END, COUNT_END, THEM_END,
  LUNCH_END, HALF_END, OUT2_END, SUBSCRIBE, DAY,
  digAt, dirtAt, crawlAt, crawlKick, sackAt, mattressAt, flipAt, guardsX,
  shovelAt, lunchX, stackAt, prisonerAt, cellmateAt, guardAt,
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

// ---------------- outfits (warna = identitas, SAMA dengan referensi) ----------------
/** The prisoner: light-grey uniform + dark pants. The black-white STRIPES are
 *  painted over the torso AFTER bodyFront (drawStripes below) — toon.ts has
 *  no stripe pattern support, and the stripes are what reads "prisoner" in
 *  1 detik. Skin + short dark hair, no hat. */
const PRISONER_O: Outfit = { jacket: "#d8d8d8", pants: "#3b3f52", boots: "#2a1a12", hat: "hair", hair: "#2a2018", buttons: "#2a2a30", skin: "#ffe2c2" };
/** The cellmate: grey uniform + moustache, staring eyes (expr "shock"). */
const CELLMATE_O: Outfit = { jacket: "#b8b8b8", pants: "#3b3f52", boots: "#2a1a12", hat: "hair", hair: "#4a3426", moustache: "#2a2018", buttons: "#2a2a30", skin: "#f5c9a0" };
/** Other inmates in the block: same stripes, varied skin/hair. */
const INMATE_O = (v: number): Outfit => ({
  jacket: "#c8c8c8", pants: "#3b3f52", boots: "#2a1a12", hat: "hair",
  hair: ["#2a2018", "#4a3426", "#6a5a4a"][v % 3], buttons: "#2a2a30",
  skin: ["#ffe2c2", "#f5c9a0", "#ecd0b6", "#c99067"][v % 4],
  ...(v % 3 === 0 ? { moustache: "#2a2018" } : {}),
});
/** The guards: navy uniform + navy cap + gold buttons (prison-guard blue). */
const GUARD_O: Outfit = { jacket: "#2f3a5c", pants: "#232c44", boots: "#14141a", hat: "cap", cap: "#1f2a44", buttons: "#e8c45a", belt: "#14141a", skin: "#ffe2c2" };

/** prison stripes painted over the torso AFTER bodyFront (canvas 600x1000).
 *  Torso blob (adult build, stand): roughly y 460-740, half-width 45-70.
 *  Sit mode: the torso sits lower (y 630-930). Stripes follow the blob:
 *  shorter at top/bottom, longest in the middle. Arms hang OUTSIDE the
 *  stripe span, so the lines stay on the shirt. */
const drawStripes = (p: Pen, mode: "stand" | "sit") => {
  const rows: [number, number][] = mode === "sit"
    ? [[650, 40], [690, 55], [730, 65], [770, 68], [810, 65], [850, 58], [890, 45]]
    : [[480, 45], [520, 60], [560, 68], [600, 70], [640, 68], [680, 60], [720, 45]];
  for (const [y, hw] of rows) p.stroke([[300 - hw, y], [300 + hw, y]], 7, "#2a2a30");
};

/** person() with optional prison stripes (front view only — side view keeps
 *  the plain uniform; the stripes read in front view, which is where the
 *  prisoner is staged). The pool key changes so striped cards cache apart. */
const stripedPerson = (cam: CamInfo, who: Who, x: number, y: number, z: number, view: { side: boolean; mirror: boolean }, fo: FrontOpts, so: SideOpts, scale = 1, stripes = true): Place & { tierKey: string } => {
  const pl = person(cam, who, x, y, z, view, fo, so, scale);
  if (!stripes || view.side) return pl;
  const base = pl.draw;
  const mode = (fo.mode === "sit" ? "sit" : "stand") as "stand" | "sit";
  pl.draw = (p) => { base(p); drawStripes(p, mode); };
  pl.key = "STR|" + pl.key;
  return pl;
};

/** the prisoner, wherever he is (never placed while in the tunnel — the
 *  tunnel uses the crawl Fx card instead). Digging = "sit" (kneeling at the
 *  floor hatch, closest the rig gets to kneeling). */
const prisoner = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, opts: { look?: number; blink?: number | boolean; headTilt?: number } = {}) => {
  const swaps = [FREEDOM_END / FPS, BILL_END / FPS, IN_END / FPS, ON_END / FPS, OUT2_END / FPS];
  const at = prisonerAt(f);
  const blink = opts.blink !== undefined ? opts.blink : lidAt(t, 6900, swaps);
  out.places.push(stripedPerson(cam, { i: 6900, o: PRISONER_O, okey: "prisoner" }, at.x, at.y, at.z, { side: false, mirror: false },
    { mode: at.digging ? "sit" : "stand", expr, blink, headTilt: opts.headTilt ?? 0, look: opts.look ?? 0,
      prop: null, phase: 0 },
    { mode: "march", phase: 0, stride: 1 }));
  blob(out, at.x, at.y, at.z);
};
/** the cellmate: always in the cell, staring (S6) or watching the search (S8b) */
const cellmate = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr) => {
  const at = cellmateAt(f);
  out.places.push(stripedPerson(cam, { i: 6910, o: CELLMATE_O, okey: "cellmate" }, at.x, at.y, at.z, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, 6910, [IN_END / FPS]), prop: null, phase: 0 },
    { mode: "march", phase: 0, stride: 1 }));
  blob(out, at.x, at.y, at.z);
};
/** one guard: front view standing (search/flip/reveal) or side view marching */
const guard = (cam: CamInfo, t: number, f: number, out: Stage, which: "A" | "B" | "C", expr: Expr, marching = false, dx = 1, phase = 0) => {
  const at = guardAt(which, f);
  const i = 6920 + (which === "A" ? 0 : which === "B" ? 1 : 2);
  const view = marching ? viewOf(cam, at.x, at.z, dx, 0) : { side: false, mirror: false };
  out.places.push(person(cam, { i, o: GUARD_O, okey: `guard${which}` }, at.x, at.y, at.z, view,
    { mode: marching ? "march" : "stand", expr, blink: lidAt(t, i, [SEARCH_END / FPS, IT_END / FPS]),
      prop: null, phase: marching ? phase : 0 },
    { mode: "march", phase: marching ? phase : 0, stride: 1 }));
  blob(out, at.x, at.y, at.z);
};
/** one onlooker inmate, front-facing */
const onlooker = (cam: CamInfo, t: number, f: number, out: Stage, k: number, x: number, z: number, expr: Expr, wave = 0, headTilt = 0) => {
  const i = 6930 + k;
  out.places.push(stripedPerson(cam, { i, o: INMATE_O(k), okey: `inmate${k}` }, x, 0, z, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, i, []), wave, headTilt }, {}));
  blob(out, x, 0, z);
};

// ---------------- Fx drawings: props with more detail than the flat characters ----------------
/** the shovel, digging (S1/S7b/S10c) — 100% realistis: sekop HARUS DI TANGAN,
 *  bukan melayang. Canvas 300x300: gagang kayu + sekop baja runcing + dua
 *  tangan menggenggam. dig01: 0 = sekop di tanah, 1 = terangkat (tanah di
 *  sekop saat dig01 rendah). Seluruh gambar diputar di titik genggam. */
const drawShovelDig = (dig01: number) => (p: Pen) => {
  // REDRAWN (Kondo 4 Des ~18:44, cara memegang + 100% kayak asli): the OLD
  // drawing had the blade UP and the handle DOWN (vertically inverted — the
  // blade floated 0.67 m above the floor). Now the blade is DOWN at the hole,
  // the handle UP in the hands, and two ARMS run from the shoulders (top of
  // the card) to the grips. Canvas 300x300, card 1.1x1.1 m at the hatch.
  const rot = 0.45 - dig01 * 0.8, ca = Math.cos(rot), sa = Math.sin(rot);
  const rotPt = (x: number, y: number): [number, number] =>
    [190 + (x - 190) * ca - (y - 140) * sa, 140 + (x - 190) * sa + (y - 140) * ca];
  const h1 = rotPt(200, 120), h2 = rotPt(170, 170);
  // LENGAN dari bahu (150,20 — atas kartu, bahu tahanan yang berlutut) ke
  // genggaman: tangan MENGGENGGAM gagang, lengan MENGIKUTI gerak sekop.
  p.stroke([[150, 20], [(150 + h1[0]) / 2 + 10, (20 + h1[1]) / 2], h1], 13, "#d8d8d8");
  p.stroke([[150, 20], [(150 + h2[0]) / 2 - 8, (20 + h2[1]) / 2], h2], 13, "#c8c8c8");
  p.rot = [rot, 190, 140];
  // gagang kayu (kanan-atas) ke sekop baja (kiri-bawah, di lubang)
  p.stroke([[260, 30], [140, 210]], 12, "#8a6a44");
  p.stroke([[260, 30], [140, 210]], 5, "#a8825a");
  // sekop baja runcing, di lubang
  p.poly([[140, 210], [105, 250], [125, 280], [155, 245]], "#8a8a96", 4);
  p.poly([[105, 250], [125, 280], [140, 262], [120, 238]], "#c9ccd2", 3);
  // tanah menempel di sekop (saat sekop di tanah)
  if (dig01 < 0.5) {
    p.ell(128, 255, 26, 16, "#6a4a2a", 0);
    p.dot(118, 250, 4); p.dot(138, 260, 4); p.dot(128, 265, 3);
  }
  p.rot = null;
  // DUA TANGAN MENGGENGGAM gagang (di posisi terputar — tetap di gagang)
  p.ell(h1[0], h1[1], 26, 20, "#ffe2c2", 4); // tangan atas
  p.ell(h2[0], h2[1], 24, 18, "#ffe2c2", 4); // tangan bawah
  // jari melingkari gagang (tegak lurus gagang, ikut berputar dengannya)
  const dx = -0.56 * ca - 0.83 * sa, dy = -0.56 * sa + 0.83 * ca;
  const px = -dy, py = dx;
  for (const h of [h1, h2]) for (let i = -1; i <= 1; i++) {
    p.stroke([[h[0] + dx * i * 9 - px * 13, h[1] + dy * i * 9 - py * 13],
      [h[0] + dx * i * 9 + px * 13, h[1] + dy * i * 9 + py * 13]], 4, "#d8a06a");
  }
};
/** the prisoner CRAWLING through the tunnel (S2/S5) — canvas 600x300, side
 *  view, badan HORIZONTAL: kepala di kiri (arah merangkak = -x, kembali ke
 *  sel), lengan meraih ke depan, kaki menendang bergantian (kick01), karung
 *  uang terseret di belakang (kanan). RIG CHECK: karakter flat 2D tidak bisa
 *  merangkak — ini staging-nya: badan horizontal di dalam tabung. */
const drawCrawlBody = (kick01: number) => (p: Pen) => {
  const kick = (kick01 - 0.5) * 2; // -1..1
  // karung uang terseret di belakang (kanan)
  p.ell(545, 215, 42, 34, "#a8825a", 5); // karung goni
  p.stroke([[510, 195], [480, 180]], 6, "#8a6a44"); // tali seret
  p.ell(545, 195, 26, 14, "#2f8a4a", 3); // uang menyembul dari karung
  // kaki: menendang bergantian (satu lurus, satu tertekuk)
  p.stroke([[430, 130], [500, 110 + kick * 22]], 16, "#3b3f52"); // kaki atas
  p.stroke([[430, 155], [505, 185 - kick * 22]], 16, "#3b3f52"); // kaki bawah
  p.poly([[495, 100 + kick * 22], [520, 108 + kick * 22], [518, 128 + kick * 22], [492, 122 + kick * 22]], "#2a1a12", 3); // sepatu
  p.poly([[500, 175 - kick * 22], [525, 183 - kick * 22], [522, 203 - kick * 22], [497, 197 - kick * 22]], "#2a1a12", 3); // sepatu
  // badan horizontal: seragam garis (torso)
  p.poly([[150, 85], [430, 85], [445, 145], [430, 185], [150, 185], [135, 135]], "#d8d8d8", 6);
  for (const y of [105, 125, 145, 165]) p.stroke([[150, y], [435, y]], 5, "#2a2a30"); // garis seragam
  // lengan meraih ke depan (kiri) — BERGANTIAN dengan tendangan kaki
  // (kick>0: tangan depan meraih jauh, tangan belakang menarik)
  p.stroke([[160, 120], [80 - kick * 18, 140]], 13, "#d8d8d8");
  p.stroke([[165, 160], [90 + kick * 18, 185]], 13, "#d8d8d8");
  p.ell(76 - kick * 18, 142, 16, 12, "#ffe2c2", 4); // tangan depan
  p.ell(86 + kick * 18, 188, 16, 12, "#ffe2c2", 4); // tangan belakang
  // kepala (kiri): bulat besar + rambut + mata tekun
  p.ell(110, 110, 46, 44, "#ffe2c2", 5);
  p.arc(110, 106, 44, 44, 180, 360, 5, "#2a2018"); // rambut
  p.dot(92, 108, 5); // mata (tekun, menatap ke depan/kiri)
  p.stroke([[118, 128], [132, 130]], 4, "#2a2a30"); // mulut (garis datar, tekun)
};
/** a stack of cash bundles in the vault (S3) — canvas 300x300: 3 gepokan
 *  hijau bertumpuk + pita putih + "$" di pita (teks prop, seperti poster). */
const drawCashStack = (p: Pen) => {
  for (let i = 0; i < 3; i++) {
    const y = 210 - i * 58, x = 45 + (i % 2) * 14;
    p.poly([[x, y], [x + 200, y], [x + 200, y + 44], [x, y + 44]], "#2f8a4a", 4);
    p.poly([[x + 88, y], [x + 112, y], [x + 112, y + 44], [x + 88, y + 44]], "#efe8d2", 2);
    p.g.fillStyle = "#2f8a4a"; p.g.font = "900 26px Georgia, serif"; p.g.textAlign = "center";
    p.g.fillText("$", x + 100, y + 33);
    p.stroke([[x + 12, y + 10], [x + 76, y + 10]], 3, "rgba(255,255,255,0.35)");
  }
};
/** the money sack (S3/S4a/S6) — canvas 200x260: karung goni, mengembang
 *  sesuai fill01 (0 = kempes, 1 = penuh, uang menyembul dari atas). */
const drawSack = (fill01: number) => (p: Pen) => {
  const top = 230 - 130 * fill01, bulge = 18 + 22 * fill01;
  p.poly([[60, 235], [140, 235], [150 + bulge, 150], [130, top + 20], [70, top + 20], [50 - bulge, 150]], "#a8825a", 5);
  p.stroke([[70, top + 20], [130, top + 20]], 6, "#8a6a44"); // tali ikat
  p.stroke([[70, top + 20], [58, top - 6]], 4, "#8a6a44");
  p.stroke([[130, top + 20], [142, top - 6]], 4, "#8a6a44");
  // TANGAN menggenggam leher karung + lengan dari arah tahanan (kiri):
  // karung DIBAWA/di pegang — bukan melayang (Kondo 4 Des ~18:44).
  p.stroke([[0, top + 8], [100, top + 8]], 13, "#d8d8d8");
  p.ell(100, top + 8, 20, 14, "#ffe2c2", 4);
  for (let i = -1; i <= 1; i++) p.stroke([[88, top + i * 8], [112, top + i * 8]], 3, "#d8a06a");
  if (fill01 > 0.6) { // uang menyembul dari karung penuh
    p.poly([[78, top + 8], [122, top + 8], [122, top - 22], [78, top - 22]], "#2f8a4a", 3);
    p.poly([[94, top + 8], [106, top + 8], [106, top - 22], [94, top - 22]], "#efe8d2", 2);
  }
};
/** one cash bundle (S7a, diselipkan di bawah kasur) — canvas 200x120 */
const drawCashBundle = (p: Pen) => {
  p.poly([[20, 30], [180, 30], [180, 90], [20, 90]], "#2f8a4a", 4);
  p.poly([[88, 30], [112, 30], [112, 90], [88, 90]], "#efe8d2", 2);
  p.g.fillStyle = "#2f8a4a"; p.g.font = "900 30px Georgia, serif"; p.g.textAlign = "center";
  p.g.fillText("$", 100, 72);
};
/** the mattress (S7a lift / S9a flip) — canvas 400x200, side view: kasur
 *  biru-abu + garis ticking + bantal di kiri. lift01: ujung kanan terangkat;
 *  flip01: berputar terbalik (menunjukkan bawahnya KOSONG). */
const drawMattress = (lift01: number, flip01: number, hands01 = 0) => (p: Pen) => {
  // PERBAIKAN 4 Des ~21:15 WIB (QA still S7a f860/880 GAGAL): kasur terangkat
  // melayang tanpa penyentuh karena tahanan di luar frame — kini ada TANGAN
  // menggenggam tepi kasur + lengan ke arah tahanan (pola drawLunchBox).
  // CATATAN PENTING (koreksi 4 Des ~21:35 WIB): JANGAN ubah tanda sudut lift!
  // ang = -(lift*0.45) SUDAH menaikkan ujung TIMUR (ke arah tahanan di x -3);
  // still lama yang tampak "ujung barat naik" itu efek cermin — kartu kasur
  // menghadap utara, kamera selatan melihat sisi belakangnya. Sekali dibalik
  // jadi +0.45, ujung timur malah turun ke balik ranjang (w7: kasur hilang).
  // hands01 = 1 HANYA untuk S7a tuck — kasur "tossed" S4b/S8b tidak pakai
  // tangan (tidak ada yang memegang kasur yang dilempar).
  const ang = -(lift01 * 0.45 + flip01 * 2.7);
  p.rot = [ang, 50, 130];
  p.poly([[30, 80], [370, 80], [370, 130], [30, 130]], "#7a8aa0", 5); // kasur
  p.poly([[30, 80], [370, 80], [370, 96], [30, 96]], "#8fa0b8", 3); // sisi atas
  for (const x of [90, 150, 210, 270, 330]) p.stroke([[x, 82], [x, 128]], 3, "rgba(255,255,255,0.35)"); // ticking
  p.ell(70, 68, 42, 16, "#efe8d2", 4); // bantal
  if (hands01 > 0.5 && lift01 > 0.3) {
    // tangan menggenggam tepi timur kasur yang terangkat + lengan ke tahanan
    p.stroke([[345, 78], [385, 30]], 12, "#f5f5f5"); // lengan (baju garis)
    p.stroke([[330, 82], [365, 38]], 12, "#f5f5f5"); // lengan kedua
    p.ell(342, 82, 20, 13, "#ffe2c2", 4); // tangan 1 menggenggam tepi
    p.ell(360, 76, 20, 13, "#ffe2c2", 4); // tangan 2 menggenggam tepi
    for (let i = -1; i <= 1; i++) p.stroke([[334, 78 + i * 7], [350, 78 + i * 7]], 3, "#d8a06a"); // jari 1
    for (let i = -1; i <= 1; i++) p.stroke([[352, 72 + i * 7], [368, 72 + i * 7]], 3, "#d8a06a"); // jari 2
  }
  p.rot = null;
};
/** the lunch box (S11a) — canvas 300x200: kotak makan siang logam + latch;
 *  open01 = 1: tutup terbuka + gepokan uang kelihatan di dalam. */
const drawLunchBox = (open01: number) => (p: Pen) => {
  // badan kotak
  p.poly([[40, 100], [260, 100], [260, 180], [40, 180]], "#8a8a96", 5);
  p.poly([[40, 100], [260, 100], [260, 118], [40, 118]], "#a8a8b2", 3);
  p.poly([[140, 100], [160, 100], [160, 128], [140, 128]], "#4a4a52", 3); // latch
  if (open01 > 0.5) {
    // tutup terbuka (miring ke belakang)
    p.rot = [-0.9, 260, 100];
    p.poly([[40, 100], [260, 100], [260, 118], [40, 118]], "#a8a8b2", 4);
    p.rot = null;
    // uang di dalam kotak
    p.poly([[80, 78], [220, 78], [220, 100], [80, 100]], "#2f8a4a", 4);
    p.poly([[140, 78], [160, 78], [160, 100], [140, 100]], "#efe8d2", 2);
  } else {
    // tutup tertutup (kubah)
    p.arc(150, 100, 110, 20, 180, 360, 5, "#8a8a96");
    p.stroke([[60, 88], [240, 88]], 4, "#c9ccd2"); // pegangan
  }
  // TANGAN menggenggam gagang + lengan dari atas (bahu penjaga): kotak makan
  // siang BERGANTUNG di tangan — bukan melayang di samping badan.
  p.stroke([[150, 0], [150, 88]], 13, "#2f3a5c");
  p.ell(150, 88, 24, 16, "#ffe2c2", 4);
  for (let i = -1; i <= 1; i++) p.stroke([[132, 80 + i * 9], [168, 80 + i * 9]], 3, "#d8a06a");
};
/** the clipboard (S10b, apel pagi) — canvas 200x280: papan coklat + kertas
 *  + garis daftar + 2 centang (ranjang yang dilewati TIDAK dicentang — itulah
 *  leluconnya: satu baris kosong). */
const drawClipboard = (p: Pen) => {
  p.poly([[40, 20], [160, 20], [160, 260], [40, 260]], "#6a4a2a", 5); // papan
  p.poly([[55, 50], [145, 50], [145, 240], [55, 240]], "#f4f1ea", 3); // kertas
  p.ell(100, 32, 22, 10, "#4a4a52", 3); // klip
  // TANGAN menggenggam tepi kiri papan + lengan dari atas (bahu penjaga):
  // clipboard DIPE GANG — bukan melayang. Lengan menutupi margin kiri saja,
  // kertas + centang tetap terbaca.
  p.stroke([[47, 0], [47, 150]], 13, "#2f3a5c");
  p.ell(47, 150, 20, 14, "#ffe2c2", 4);
  for (let i = -1; i <= 1; i++) p.stroke([[38, 142 + i * 9], [56, 142 + i * 9]], 3, "#d8a06a");
  for (let i = 0; i < 5; i++) {
    const y = 80 + i * 30;
    p.stroke([[65, y], [125, y]], 3, "#3a3a3a");
    if (i < 4) { // 4 baris dicentang, 1 baris KOSONG (ranjang yang dilewati)
      p.stroke([[130, y - 6], [136, y + 2], [144, y - 10]], 4, "#2f8a4a");
    }
  }
};
/** a tall money stack with a label strip (S11b) — canvas 300x300: 5 gepokan
 *  + label prop ("GUARD" / "HIS") di alas, seperti label blanket Slow Eddie. */
const drawMoneyStack = (label: string) => (p: Pen) => {
  // TANGAN menggenggam tepi kiri papan + lengan dari atas (bahu penjaga):
  // clipboard DIPE GANG — bukan melayang. Lengan menutupi margin kiri saja,
  // kertas + centang tetap terbaca.
  p.stroke([[47, 0], [47, 150]], 13, "#2f3a5c");
  p.ell(47, 150, 20, 14, "#ffe2c2", 4);
  for (let i = -1; i <= 1; i++) p.stroke([[38, 142 + i * 9], [56, 142 + i * 9]], 3, "#d8a06a");
  for (let i = 0; i < 5; i++) {
    const y = 225 - i * 40, x = 55 + (i % 2) * 10;
    p.poly([[x, y], [x + 190, y], [x + 190, y + 30], [x, y + 30]], "#2f8a4a", 4);
    p.poly([[x + 85, y], [x + 105, y], [x + 105, y + 30], [x + 85, y + 30]], "#efe8d2", 2);
  }
  // label strip (teks prop)
  p.poly([[70, 258], [230, 258], [230, 292], [70, 292]], "#efe8d2", 3);
  p.g.fillStyle = "#2a2a30"; p.g.font = "900 24px Georgia, serif"; p.g.textAlign = "center";
  p.g.fillText(label, 150, 282);
};
/** the wall calendar (S11b) — canvas 200x260: kalender dinding + satu tanggal
 *  dilingkari merah + "RELEASE DAY" kecil di bawah (teks prop). */
const drawCalendar = (p: Pen) => {
  p.poly([[20, 20], [180, 20], [180, 200], [20, 200]], "#f4f1ea", 4); // kertas
  p.poly([[20, 20], [180, 20], [180, 52], [20, 52]], "#c8352c", 3); // header merah
  p.g.fillStyle = "#ffffff"; p.g.font = "900 18px Georgia, serif"; p.g.textAlign = "center";
  p.g.fillText("RELEASE DAY", 100, 44);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) {
    const x = 38 + c * 20, y = 78 + r * 30;
    if (r === 2 && c === 3) {
      p.arc(x + 6, y - 4, 12, 12, 0, 360, 4, "#c8352c"); // tanggal bebas dilingkari
    } else {
      p.dot(x + 6, y - 4, 2, "#3a3a3a");
    }
  }
  p.poly([[20, 200], [180, 200], [180, 240], [20, 240]], "#efe8d2", 3);
  p.g.fillStyle = "#2a2a30"; p.g.font = "900 16px Georgia, serif";
  p.g.fillText("DAY HE GETS OUT", 100, 228);
};

/** everything with a face in shot `id` at time t (frame f) */
export const stage = (id: number, t: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1];
  LNAME = s.light;
  findSun(cam, SUN);
  void smooth;
  switch (s.crowd) {
    case "dig":
      // S1 HOOK: the prisoner kneels at the floor hatch, digging — shovel
      // DI TANGAN (bukan melayang), dirt puffs fly. One subject, centre frame.
      prisoner(cam, t, f, out, "stern");
      {
        const d = digAt(f);
        out.fx.push({ key: `shovelDig${Math.round(d * 12)}`, cw: 300, ch: 300, draw: drawShovelDig(d),
          x: -3, y: 0.55, z: -10.6, w: 1.1, h: 1.1 });
        if (dirtAt(f) > 0.01) {
          out.fx.push({ key: `digDirt${Math.round(dirtAt(f) * 10)}`, cw: 200, ch: 200,
            draw: (p) => fxPuff(p, dirtAt(f)), x: -3, y: 0.7, z: -10.6, w: 0.9, h: 0.9, soft: true });
        }
      }
      // a guard passes in the corridor behind (background depth, small) —
      // he WALKS (8 -> 2.4, 1.60 m/s), never in place (walk-cycle rule).
      const bgx = 8 - 1.6 * (f / FPS);
      out.places.push(person(cam, { i: 6940, o: GUARD_O, okey: "guardBg" }, bgx, 0, -7, viewOf(cam, bgx, -7, -1, 0),
        { mode: "march", expr: "neutral", blink: lidAt(t, 6940, []), phase: (f * 2 / FPS) % 1 },
        { mode: "march", phase: (f * 2 / FPS) % 1, stride: 1 }));
      break;
    case "cutaway":
      // S2: the tunnel CROSS-SECTION — the prisoner mid-tunnel in the tube
      // (crawlAt 0.45), the whole diorama readable in 1 s.
      {
        const c = crawlAt(f);
        const tx = 55 - c * 5; // vault end (55) -> cell end (50): 5 m, 0.95 m/s
        out.fx.push({ key: `crawl2_${Math.round(c * 20)}`, cw: 600, ch: 300, draw: drawCrawlBody(0.5),
          x: tx, y: 2.0, z: -21.3, w: 2.2, h: 1.1 });
      }
      break;
    case "vault":
      // S3: the prisoner among cash stacks, stuffing bundles into the sack
      // (sackAt grows 0->1). Vault door + shelves are 3D (build.ts).
      prisoner(cam, t, f, out, "neutral");
      out.fx.push({ key: "cashStackL", cw: 300, ch: 300, draw: drawCashStack,
        x: 28.6, y: 0.9, z: 10.2, w: 0.8, h: 0.8 });
      out.fx.push({ key: "cashStackR", cw: 300, ch: 300, draw: drawCashStack,
        x: 31.8, y: 0.9, z: 8.2, w: 0.8, h: 0.8 });
      {
        const sk = sackAt(f);
        out.fx.push({ key: `sack${Math.round(sk * 12)}`, cw: 200, ch: 260, draw: drawSack(sk),
          x: 30.6, y: 0.7, z: 9.4, w: 0.5, h: 0.65 });
      }
      break;
    case "search":
      if (f < 513) {
        // S4a: the prisoner in the vault with the FULL sack, smug.
        prisoner(cam, t, f, out, "smile");
        out.fx.push({ key: "sackFull", cw: 200, ch: 260, draw: drawSack(1),
          x: 30.6, y: 0.7, z: 9.4, w: 0.5, h: 0.65 });
      } else {
        // S4b: guards search the cell — Guard A rummages at the bunk while
        // the prisoner stands aside, nervous. The mattress is tossed (tilted).
        guard(cam, t, f, out, "A", "stern");
        prisoner(cam, t, f, out, "nervous", { headTilt: 0.1 });
        out.fx.push({ key: "tossedMattress", cw: 400, ch: 200, draw: drawMattress(0.35, 0),
          x: -4.5, y: 0.6, z: -11, w: 1.6, h: 0.8 });
      }
      break;
    case "crawl":
      // S5: the prisoner crawls BACK through the tunnel (vault -> cell),
      // legs kicking, sack dragged behind. Tube staging (RIG CHECK).
      {
        const c = crawlAt(f), k = crawlKick(f);
        const tx = 55 - c * 5; // 5 m in 5.27 s = 0.95 m/s (kick 2 Hz x 0.475 m)
        out.fx.push({ key: `crawl5_${Math.round(c * 20)}`, cw: 600, ch: 300, draw: drawCrawlBody(k),
          x: tx, y: 2.0, z: -21.3, w: 2.2, h: 1.1 });
      }
      break;
    case "stare":
      // S6: two-shot — the prisoner climbs out of the floor hatch with the
      // sack; the cellmate STARES (shock: wide eyes, open mouth).
      prisoner(cam, t, f, out, "smile");
      cellmate(cam, t, f, out, "shock");
      out.fx.push({ key: "sackStare", cw: 200, ch: 260, draw: drawSack(1),
        x: -2.75, y: 0.7, z: -10.7, w: 0.5, h: 0.65 });
      break;
    case "tuck":
      if (f < 914) {
        // S7a: the prisoner tucks the cash under the mattress — the mattress
        // lifts (mattressAt), the bundle slides under.
        prisoner(cam, t, f, out, "neutral");
        {
          const m = mattressAt(f);
          out.fx.push({ key: `mattressLift${Math.round(m * 12)}`, cw: 400, ch: 200, draw: drawMattress(m, 0, 1),
            x: -4.5, y: 0.6, z: -11, w: 1.6, h: 0.8 });
          if (m > 0.3) {
            out.fx.push({ key: "bundleUnder", cw: 200, ch: 120, draw: drawCashBundle,
              x: -4.5 + m * 0.2, y: 0.5, z: -10.9, w: 0.5, h: 0.3 });
          }
        }
      } else {
        // S7b NIGHT: the prisoner digs again by lamplight (night light).
        prisoner(cam, t, f, out, "stern");
        {
          const d = digAt(f);
          out.fx.push({ key: `shovelNight${Math.round(d * 12)}`, cw: 300, ch: 300, draw: drawShovelDig(d),
            x: -3, y: 0.55, z: -10.6, w: 1.1, h: 1.1 });
          if (dirtAt(f) > 0.01) {
            out.fx.push({ key: `digDirtN${Math.round(dirtAt(f) * 10)}`, cw: 200, ch: 200,
              draw: (p) => fxPuff(p, dirtAt(f)), x: -3, y: 0.7, z: -10.6, w: 0.9, h: 0.9, soft: true });
          }
        }
      }
      break;
    case "storm":
      if (f < 1070) {
        // S8a: THREE guards storm down the corridor, marching WEST (they
        // translate FORWARD — never in place), staggered phases.
        for (let k = 0; k < 3; k++) {
          const gx = guardsX(f) + k * 1.5;
          const which = (["A", "B", "C"] as const)[k];
          const at = guardAt(which, f);
          const ph = ((f - 981) * 2 / FPS + k * 0.33) % 1;
          out.places.push(person(cam, { i: 6920 + k, o: GUARD_O, okey: `guard${which}` }, gx, at.y, -7,
            viewOf(cam, gx, -7, -1, 0),
            { mode: "march", expr: "stern", blink: lidAt(t, 6920 + k, []), phase: ph },
            { mode: "march", phase: ph, stride: 1 }));
          blob(out, gx, 0, -7);
        }
        // inmates watch from the cell doors (background, 3+ people)
        [[3, -8.2], [6, -8.2]].forEach(([x, z], k) => onlooker(cam, t, f, out, 10 + k, x, z, "nervous"));
      } else {
        // S8b: the guards tear the bunks apart — Guard A + Guard B in the
        // cell, the cellmate watches, nervous.
        guard(cam, t, f, out, "A", "stern");
        guard(cam, t, f, out, "B", "stern");
        cellmate(cam, t, f, out, "nervous");
        out.fx.push({ key: "tossedMattress2", cw: 400, ch: 200, draw: drawMattress(0.5, 0),
          x: -4.5, y: 0.6, z: -11, w: 1.6, h: 0.8 });
      }
      break;
    case "flip":
      if (f < 1271) {
        // S9a: the mattress FLIPS — Guard A flips it (flipAt 0->1), the
        // bunk underneath is EMPTY (the cash is gone).
        guard(cam, t, f, out, "A", "stern");
        {
          const fl = flipAt(f);
          out.fx.push({ key: `mattressFlip${Math.round(fl * 12)}`, cw: 400, ch: 200, draw: drawMattress(0, fl),
            x: -4.5, y: 0.6, z: -11, w: 1.6, h: 0.8 });
        }
      } else {
        // S9b: "Clean," says the guard — he walks on; the prisoner is relieved.
        guard(cam, t, f, out, "A", "neutral", true, 1, ((f - 1271) * 2 / FPS) % 1);
        prisoner(cam, t, f, out, "relief");
      }
      break;
    case "reveal":
      if (f < 1442) {
        // S10a: the SHOVEL handoff — Guard B passes the shovel to the
        // prisoner (shovelAt 0->1: from the guard's hand to the prisoner's).
        guard(cam, t, f, out, "B", "neutral");
        prisoner(cam, t, f, out, "neutral");
        {
          const sh = shovelAt(f);
          out.fx.push({ key: `shovelPass${Math.round(sh * 12)}`, cw: 300, ch: 300, draw: drawShovelDig(0.3),
            x: -2.6 - sh * 0.4, y: 0.8, z: -10.3, w: 0.8, h: 0.8 });
        }
      } else if (f < 1526) {
        // S10b: head count — Guard C walks the corridor with the clipboard,
        // looking AWAY as he passes the prisoner's bunk (one row unchecked).
        {
          const at = guardAt("C", f);
          const ph = ((f - 1442) * 2 / FPS) % 1;
          out.places.push(person(cam, { i: 6922, o: GUARD_O, okey: "guardC" }, at.x, at.y, at.z,
            viewOf(cam, at.x, at.z, -1, 0),
            { mode: "march", expr: "neutral", blink: lidAt(t, 6922, []), phase: ph, look: 0.6 },
            { mode: "march", phase: ph, stride: 1 }));
          blob(out, at.x, 0, at.z);
          out.fx.push({ key: "clipboard", cw: 200, ch: 280, draw: drawClipboard,
            x: at.x, y: 0.95, z: -6.75, w: 0.4, h: 0.56 });
        }
        // the prisoner peeks from the cell door (background)
        prisoner(cam, t, f, out, "smile");
      } else {
        // S10c: the prisoner digs FOR THEM — same dig, new meaning.
        prisoner(cam, t, f, out, "stern");
        {
          const d = digAt(f);
          out.fx.push({ key: `shovelThem${Math.round(d * 12)}`, cw: 300, ch: 300, draw: drawShovelDig(d),
            x: -3, y: 0.55, z: -10.6, w: 1.1, h: 1.1 });
          if (dirtAt(f) > 0.01) {
            out.fx.push({ key: `digDirtT${Math.round(dirtAt(f) * 10)}`, cw: 200, ch: 200,
              draw: (p) => fxPuff(p, dirtAt(f)), x: -3, y: 0.7, z: -10.6, w: 0.9, h: 0.9, soft: true });
          }
        }
      }
      break;
    case "gate":
      if (f < 1706) {
        // S11a GOLDEN MORNING: two guards walk out the front gate carrying
        // lunch boxes — one OPEN, cash visible inside. They translate FORWARD.
        for (let k = 0; k < 2; k++) {
          const which = (["A", "B"] as const)[k];
          const at = guardAt(which, f);
          const ph = ((f - 1580) * 2 / FPS + k * 0.4) % 1;
          // FIXED front view (they march toward the camera): viewOf would flip
          // front->side mid-shot as they approach (c crosses 0.57) = a pop.
          out.places.push(person(cam, { i: 6920 + k, o: GUARD_O, okey: `guard${which}` }, at.x, at.y, at.z,
            { side: false, mirror: false },
            { mode: "march", expr: "neutral", blink: lidAt(t, 6920 + k, []), phase: ph },
            { mode: "march", phase: ph, stride: 1 }));
          blob(out, at.x, 0, at.z);
          // the lunch box HANGS from the hand by its handle (drawLunchBox draws
          // the gripping hand + forearm); it swings gently with the march.
          const sw = 0.04 * Math.sin(2 * Math.PI * ph);
          out.fx.push({ key: `lunchBox${k}`, cw: 300, ch: 200, draw: drawLunchBox(k === 0 ? 1 : 0),
            x: at.x + 0.3 + sw, y: 0.9, z: at.z + 0.3, w: 0.55, h: 0.37 });
        }
      } else {
        // S11b: TWO STACKS on the bunk — GUARD and HIS (stackAt grows them),
        // the calendar on the wall: "RELEASE DAY".
        prisoner(cam, t, f, out, "smile");
        {
          const st = stackAt(f);
          out.fx.push({ key: `stackGuard${Math.round(st * 10)}`, cw: 300, ch: 300, draw: drawMoneyStack("GUARD"),
            x: -3.8, y: 0.9, z: -11, w: 0.7, h: 0.7 });
          out.fx.push({ key: `stackHis${Math.round(st * 10)}`, cw: 300, ch: 300, draw: drawMoneyStack("HIS"),
            x: -2.2, y: 0.9, z: -11, w: 0.7, h: 0.7 });
        }
        out.fx.push({ key: "calendar", cw: 200, ch: 260, draw: drawCalendar,
          x: -1.2, y: 1.9, z: -12.8, w: 0.5, h: 0.65 });
      }
      break;
    case "callback":
      // S12: the prisoner CU, smug — the rule repeated in his smile; two
      // inmates celebrate behind him (wave + laugh).
      prisoner(cam, t, f, out, "smile", { blink: 0.5, headTilt: 0.1 });
      [[-4.6, -11.5], [-1.4, -11.5]].forEach(([x, z], k) => onlooker(cam, t, f, out, 20 + k, x, z, "laugh", 1));
      break;
    default: break;
  }
  void FREEDOM_END; void STREET_END; void THAT_END; void CELL2_END; void PRISON_END;
  void CARRY_END; void BACK_END; void HIM_END; void MATTRESS_END; void MORE_END;
  void HIS_END; void ON_END; void OUT_END; void SHOVEL_END; void COUNT_END;
  void THEM_END; void LUNCH_END; void HALF_END; void OUT2_END; void SUBSCRIBE; void DAY;
  void D0; void townsfolk; void fxBurst;
  return out;
};
export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
