// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for Cheval.
// Ferdinand Cheval (French postman 1879, navy jacket + 8 gold buttons + navy kepi
// "POSTES" + brown leather mailbag + THICK MOUSTACHE + goatee — see
// referensi/REFERENSI.md; young version dark moustache, old version grey).
// Hauterives villagers + tourists (townsfolk). Cards live on the NOINK layer
// so the world ink pass never outlines their quads.
// Every crowd is 6-14 people, never one lonely figure (Kondo 1 Des 2026).
// KUALITAS REFERENSI — VIDEO ES PUTER + STANDAR VISUAL REL KERETA: characters
// are BIG in frame (medium/close-up dominant, 60-70% of frame height) — the
// cameras in story.ts sit close for that; the cast here keeps everyone whole
// and readable at those distances. Wajah besar, ekspresi JELAS (kaget/senyum/takut).
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, townsfolk, KID, fxNote, fxStars, fxShadow, fxContact,
  Outfit, Expr, FrontOpts, SideOpts, RIFLEMAN, OFFICER, mix,
} from "./toon";
import {
  FPS, D0, SHOTS, smooth, clamp01, V3,
  HOOK_END, TODAY, CTA,
  TOURISTS, NEIGHBOURS, PALACE, ROAD_Z,
  chevalAt, chevalPhase, barrowAt,
  palaceGrowthAt, lampAt, dreamAt, stoneGlowAt,
  TRIP, STONE, CASTLE, Y1879, DREAM, DECISION, LUCKILY, UNLUCKILY, FOOL,
  POCKET, WHEELBARROW, LAMP, GREW, Y1912, BECAUSE, SUBSCRIBE,
  lightAt,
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
  scale?: number; mirror?: boolean; yaw?: number; roll?: number; sy?: number; size?: [number, number, number];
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
    s += Math.round(70 + 54 * hh(i * 31 + n, 13)); // kit stickman 2.5D: blink every ±96 f (avg ~97 f), offset per character
  }
  return 0;
};

/** POSE-TO-POSE ~12 fps (kit stickman 2.5D): character POSE phases are quantized
 *  to 2.5 f steps (12 fps effective) — positions, camera, blinks and world
 *  effects stay smooth and unquantized. */
const fq = (f: number) => Math.floor(f / 2.5) * 2.5;
/** easeOutBack (kit stickman 2.5D, s=1.9): overshoots past 1 then settles — the
 *  springy end of a gesture (a point, a step, an entrance). */
const easeOutBack = (t: number, s = 1.9) => { const u = t - 1; return 1 + (s + 1) * u * u * u + s * u * u; };
const fkey = (o: object) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? q(v) : v));

type Who = { i: number; o: Outfit; okey: string };
const person = (cam: CamInfo, who: Who, x: number, y: number, z: number, view: { side: boolean; mirror: boolean }, fo: FrontOpts, so: SideOpts, scale = 1, roll = 0): Place & { tierKey: string } => {
  const d = cam.pos.distanceTo(tmp.set(x, y + 1.2, z)) / scale;
  const [w, h, k] = tier(d);
  const mirror = view.side && view.mirror, light = light2D(cam, mirror), seed = seedOf(who.i);
  const f2: FrontOpts = { ...fo, light, seed }, s2: SideOpts = { ...so, light, seed };
  const key = view.side ? `S|${who.okey}|${fkey(s2)}` : `F|${who.okey}|${fkey(f2)}`;
  // SQUASH & STRETCH (kit stickman 2.5D): the body stretches at the top of a
  // step and squashes on landing, ±3% on the walk phase; stand = 1 (no squash).
  // The walk phase is already pose-to-pose quantized by the caller, so the
  // squash steps at 12 fps too. Roll is a mesh transform (a falling body tips
  // over), NOT part of the draw key — the texture is shared across the tip-over.
  const ph = view.side ? (so.phase ?? 0) : (fo.phase ?? 0);
  const md = view.side ? so.mode : fo.mode;
  const sy = md === "march" ? 1 + 0.03 * Math.cos(4 * Math.PI * ph) : 1;
  return {
    key, x, y, z, scale, mirror, tierKey: `${w}`, sy, ...(roll ? { roll } : {}),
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
/** FERDINAND CHEVAL (young, 1879, age 43) — French postman: navy jacket with
 *  GOLD buttons, navy trousers, black boots, navy kepi (cap), THICK dark
 *  moustache. Max 3 colours + gold accent, character sheet. */
const CHEVAL_O: Outfit = { jacket: "#1e2a5a", pants: "#232a3d", boots: "#1a1a20", hat: "cap", cap: "#1e2a5a", moustache: "#3a2418", skin: "#f5c9a0", buttons: "#e8c45a", belt: "#e8c45a" };
/** CHEVAL OLD (1912, age 75) — same uniform, GREY moustache (age shows). */
const CHEVAL_OLD_O: Outfit = { ...CHEVAL_O, moustache: "#c8c0b8" };
/** villagers / tourists: townsfolk palette (1879 French village dress). */
const VILLAGER_O = (k: number): Outfit => townsfolk(40 + k);

/** Cheval, front-facing. `side` draws the profile (S6 wheelbarrow push).
 *  `old` switches to the grey-moustache outfit (S9-S11). `tilt` = forward
 *  lurch in degrees (the trip, S1). `prop` = hand prop (hammer in S7). */
const cheval = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, z: number, side = false, mirror = false, old = false, tilt = 0, prop: FrontOpts["prop"] = null) => {
  const i = old ? 3801 : 3800;
  const o = old ? CHEVAL_OLD_O : CHEVAL_O;
  const swaps = [HOOK_END / FPS, STONE / FPS, DREAM / FPS, DECISION / FPS, LUCKILY / FPS, UNLUCKILY / FPS, FOOL / FPS, WHEELBARROW / FPS, LAMP / FPS, GREW / FPS, Y1912 / FPS, BECAUSE / FPS, CTA / FPS];
  const at = chevalAt(f);
  const walking = at.mode === "walk";
  if (side) {
    out.places.push(person(cam, { i, o, okey: old ? "chevOldS" : "chevS" }, x, 0, z, { side: true, mirror },
      { tilt }, { mode: walking ? "march" : "stand", expr, blink: lidAt(t, i, swaps), phase: walking ? chevalPhase(fq(f)) : fq(f) / 66.7 + 1.11 }));
  } else {
    out.places.push(person(cam, { i, o, okey: old ? "chevOld" : "chev" }, x, 0, z, { side: false, mirror: false },
      { mode: walking ? "march" : "stand", expr, blink: lidAt(t, i, swaps), phase: walking ? chevalPhase(fq(f)) : fq(f) / 66.7 + 1.11, tilt, prop }, {}));
  }
  blob(out, x, 0, z);
};
/** one villager / tourist, front-facing. */
const villager = (cam: CamInfo, t: number, f: number, out: Stage, k: number, x: number, z: number, expr: Expr, kid = false) => {
  const i = 3870 + k;
  const o = kid ? KID : VILLAGER_O(k);
  out.places.push(person(cam, { i, o, okey: kid ? `kid${k}` : `villager${k}` }, x, 0, z, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, i, [TODAY / FPS, CTA / FPS]), phase: fq(f) / 66.7 + ((3870 + k) % 7) * 0.37 }, {}));
  blob(out, x, 0, z);
};

// ---------------- fx cards ----------------
/** the STRANGE STONE: an odd-shaped pebble with a warm glow — on the road in
 *  S1 (where Cheval trips), then in his hand in S3 (f404-542). */
const stoneFx = (f: number, out: Stage, x: number, y: number, z: number, s = 1) => {
  const g = stoneGlowAt(f);
  if (g <= 0.01) return;
  const ga = (g * 0.55).toFixed(2);
  out.fx.push({
    key: `stone${Math.round(g * 10)}`, cw: 300, ch: 300,
    draw: (p) => {
      p.ell(150, 150, 120, 120, `rgba(255,214,140,${ga})`, 0);
      p.ell(150, 150, 70, 60, `rgba(255,230,170,${(g * 0.8).toFixed(2)})`, 0);
      // odd-shaped stone: lumpy, not round — three merged blobs, cream/grey
      p.ell(150, 165, 52, 44, "#d8cbb2", 6);
      p.ell(118, 140, 30, 26, "#c9bda6", 5);
      p.ell(182, 138, 28, 24, "#e2d6bd", 5);
      p.ell(150, 120, 22, 18, "#b3a88f", 4);
    },
    x, y, z, w: 0.55 * s, h: 0.55 * s, soft: true,
  });
};
/** dream shimmer: a ghostly palace silhouette glowing over the empty garden
 *  while Cheval remembers his dream (f590-700). */
const dreamFx = (f: number, out: Stage) => {
  const d = dreamAt(f);
  if (d <= 0.01) return;
  const da = (d * 0.8).toFixed(2);
  out.fx.push({
    key: `dream${Math.round(d * 10)}`, cw: 600, ch: 400,
    draw: (p) => {
      p.g.save(); p.g.globalAlpha = Number(da);
      // ghost palace: crenellated towers + arch, pale gold, no ink
      p.poly([[90, 380], [90, 150], [130, 150], [130, 110], [170, 110], [170, 150], [210, 150], [210, 380]], "rgba(255,226,160,0.9)", 0);
      p.poly([[240, 380], [240, 200], [270, 170], [300, 200], [300, 380]], "rgba(255,226,160,0.9)", 0);
      p.poly([[330, 380], [330, 130], [380, 90], [430, 130], [430, 380]], "rgba(255,226,160,0.9)", 0);
      p.poly([[460, 380], [460, 150], [500, 150], [500, 110], [540, 110], [540, 150], [580, 150], [580, 380]], "rgba(255,226,160,0.9)", 0);
      p.ell(300, 330, 40, 55, "rgba(255,240,200,0.95)", 0);
      p.g.restore();
    },
    x: PALACE[0], y: 2.2, z: PALACE[1], w: 7, h: 4.6, soft: true,
  });
};
/** oil-lamp glow at night (S7): warm halo + flame by the wall. */
const lampFx = (f: number, out: Stage) => {
  const a = lampAt(f);
  if (a <= 0.01) return;
  const at = chevalAt(f);
  out.fx.push({
    key: `lamp${Math.round(a * 10)}`, cw: 300, ch: 300,
    draw: (p) => {
      // halo kept SMALL (w/h 1.0 m): the old 1.6 m glow washed out half the
      // night frame and hid Cheval (stills gate). Warm core + soft edge only.
      p.ell(150, 150, 130, 130, `rgba(255,180,80,${(a * 0.22).toFixed(2)})`, 0);
      p.ell(150, 150, 70, 70, `rgba(255,200,110,${(a * 0.35).toFixed(2)})`, 0);
      p.ell(150, 150, 26, 34, `rgba(255,230,160,${(a * 0.95).toFixed(2)})`, 0);
      p.ell(150, 150, 12, 16, "#ffffff", 0);
    },
    x: at.x + 0.7, y: 0.9, z: at.z + 0.4, w: 1.0, h: 1.0, soft: true,
  });
};
/** the postcard that inspired him (S3, f590-700): cream card, "CARTE POSTALE"
 *  header + stamp, held up in his hand. */
const postcardFx = (f: number, out: Stage) => {
  if (f < 590 || f >= 700) return;
  const at = chevalAt(f);
  out.fx.push({
    key: "postcard", cw: 300, ch: 200,
    draw: (p) => {
      p.poly([[30, 20], [270, 20], [270, 180], [30, 180]], "#f2e6c4", 5);
      p.g.save(); p.g.fillStyle = "#2a2418"; p.g.font = "bold 26px Georgia, serif"; p.g.textAlign = "center";
      p.g.fillText("CARTE POSTALE", 150, 62); p.g.restore();
      p.poly([[225, 32], [262, 32], [262, 68], [225, 68]], "#b8452f", 3);
      p.ell(243, 50, 10, 12, "#e8dcc0", 0);
      p.g.save(); p.g.strokeStyle = "#2a2418"; p.g.lineWidth = 3;
      p.g.beginPath(); p.g.moveTo(50, 110); p.g.lineTo(210, 110); p.g.moveTo(50, 140); p.g.lineTo(180, 140); p.g.stroke(); p.g.restore();
    },
    x: at.x + 0.42, y: 1.0, z: at.z + 0.3, w: 0.55, h: 0.37, soft: false,
  });
};
/** mailbag (S2/S4/S6): brown leather satchel with brass clasp, at his hip. */
const mailbagFx = (f: number, out: Stage) => {
  if (f >= 700 && f < 980) return; // S4: hands free to pick stones
  if (f >= 1300) return;
  const at = chevalAt(f);
  out.fx.push({
    key: "mailbag", cw: 200, ch: 200,
    draw: (p) => {
      p.poly([[60, 60], [140, 60], [150, 150], [50, 150]], "#7a4a28", 5);
      p.poly([[55, 60], [145, 60], [145, 95], [55, 95]], "#8a5a34", 4);
      p.ell(100, 78, 12, 12, "#e8c45a", 3);
      p.line([[100, 20], [100, 60]], "#5a3a20", 8);
    },
    x: at.x - 0.38, y: 0.95, z: at.z + 0.15, w: 0.42, h: 0.42, soft: false,
  });
};
/** stone pile growing at the palace wall (S7 night): stones Cheval has laid. */
const pileFx = (f: number, out: Stage) => {
  if (f < 1300 || f >= 1440) return;
  const u = smooth((f - 1300) / 140);
  out.fx.push({
    key: `pile${Math.round(u * 8)}`, cw: 300, ch: 200,
    draw: (p) => {
      const n = 4 + Math.round(u * 8);
      for (let i = 0; i < n; i++) {
        const px = 40 + hh(i, 3) * 220, py = 150 - hh(i, 7) * 90 * u;
        p.ell(px, py, 18 + hh(i, 5) * 12, 14 + hh(i, 11) * 8, ["#d8cbb2", "#c9bda6", "#b3a88f"][i % 3], 4);
      }
    },
    x: -1.2, y: 0.35, z: -4.6, w: 1.4, h: 0.9, soft: false,
  });
};

export const stage = (id: number, t: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  LNAME = lightAt(f);
  findSun(cam, SUN);
  void smooth;
  const at = chevalAt(f);
  switch (id) {
    case 1: { // HOOK: Cheval TRIPS on the strange stone — shock, forward lurch
      const lurch = f < 20 ? 14 : f < 45 ? 8 : 0;
      cheval(cam, t, f, out, f < 45 ? "shock" : "nervous", at.x, at.z, false, false, false, lurch);
      stoneFx(f, out, 0.35, 0.12, 5.45, 1.4);
      break;
    }
    case 2: { // WIDE village: Cheval walks his mail route, bag at his hip
      cheval(cam, t, f, out, "neutral", at.x, at.z, true, false);
      mailbagFx(f, out);
      // villagers going about their day along the road (HARUS BANYAK)
      villager(cam, t, f, out, 0, -6.5, 6.5, "neutral");
      villager(cam, t, f, out, 1, 6.8, 6.2, "neutral");
      villager(cam, t, f, out, 2, -2.0, 7.0, "grin");
      villager(cam, t, f, out, 3, 3.5, 6.8, "neutral", true);
      break;
    }
    case 3: { // MEDIUM: examines the strange stone, pockets it, dream shimmer
      cheval(cam, t, f, out, f < DREAM ? "nervous" : "smile", at.x, at.z);
      stoneFx(f, out, at.x + 0.35, 1.0, at.z + 0.3, 0.8);
      postcardFx(f, out);
      dreamFx(f, out);
      villager(cam, t, f, out, 4, -5.5, 6.5, "neutral");
      villager(cam, t, f, out, 5, 5.5, 6.8, "neutral");
      break;
    }
    case 4: { // MEDIUM: returns, finds more stones, decides — "Luckily"
      cheval(cam, t, f, out, f < DECISION ? "neutral" : "smile", at.x, at.z, true, false);
      // stones appear along the road where he walks (he gathers them)
      stoneFx(f, out, at.x + 0.6, 0.1, at.z + 0.6, 0.9);
      villager(cam, t, f, out, 6, -6.0, 6.5, "neutral");
      villager(cam, t, f, out, 7, 6.5, 6.0, "grin");
      villager(cam, t, f, out, 8, -3.0, 7.2, "neutral");
      break;
    }
    case 5: { // DOUBT: neighbours laugh at Cheval + his wheelbarrow
      cheval(cam, t, f, out, "nervous", at.x, at.z);
      mailbagFx(f, out);
      NEIGHBOURS.forEach(([x, z], k) => villager(cam, t, f, out, 10 + k, x, z, k === 1 ? "laugh" : "grin"));
      villager(cam, t, f, out, 13, -4.5, 6.8, "laugh");
      villager(cam, t, f, out, 14, 4.2, 6.6, "grin");
      break;
    }
    case 6: { // ESCALATION: pushes the wheelbarrow along the road (MAJU)
      cheval(cam, t, f, out, "neutral", at.x, at.z, true, false);
      mailbagFx(f, out);
      villager(cam, t, f, out, 15, -6.5, 6.5, "neutral");
      villager(cam, t, f, out, 16, 6.8, 6.2, "neutral");
      break;
    }
    case 7: { // NIGHT: builds the first wall by oil-lamp light, hammer in hand
      cheval(cam, t, f, out, "neutral", at.x, at.z, false, false, false, 0, ["hammer", 0.6]);
      lampFx(f, out);
      pileFx(f, out);
      break;
    }
    case 8: { // PALACE GROWS: Cheval places stones at the base, towers rise
      cheval(cam, t, f, out, f < GREW ? "neutral" : "smile", at.x, at.z, false, false, false, 0, ["hammer", 0.4]);
      villager(cam, t, f, out, 17, -5.0, 2.5, "neutral");
      villager(cam, t, f, out, 18, 5.0, 2.8, "grin");
      break;
    }
    case 9: { // GOLDEN REVEAL: old Cheval stands proud before the finished palace
      cheval(cam, t, f, out, "smile", at.x, at.z, false, false, true);
      TOURISTS.slice(0, 4).forEach(([x, z], k) => villager(cam, t, f, out, 20 + k, x, z, "grin"));
      break;
    }
    case 10: { // TOURISTS: crowd in front of the palace, old Cheval among them
      cheval(cam, t, f, out, "smile", at.x, at.z, false, false, true);
      TOURISTS.forEach(([x, z], k) => villager(cam, t, f, out, 30 + k, x, z, k % 3 === 0 ? "grin" : "neutral", k === 5));
      break;
    }
    case 11: { // FINALE golden: old Cheval faces the camera, asks nothing — CTA
      cheval(cam, t, f, out, f < BECAUSE ? "smile" : "grin", at.x, at.z, false, false, true);
      TOURISTS.slice(0, 2).forEach(([x, z], k) => villager(cam, t, f, out, 40 + k, x, z, "neutral"));
      break;
    }
    default: break;
  }
  return out;
};

export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
void D0; void ROAD_Z; void fxNote; void fxStars; void RIFLEMAN; void OFFICER; void mix; void easeOutBack; void viewOf;
