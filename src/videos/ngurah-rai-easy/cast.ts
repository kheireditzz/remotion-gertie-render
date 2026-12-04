// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for Ngurah Rai.
// I Gusti Ngurah Rai (green uniform + black peci, like his portrait), the 95
// soldiers of Batalyon Ciung Wanara (green field caps + rifles), the Dutch column
// (khaki + rifles + trucks), the villagers of Marga (white shirts + udeng-style
// headcloths via townsfolk variety), and the crowd honouring them at the monument.
// Cards live on the NOINK layer so the world ink pass never outlines their quads.
// Every crowd is 12-24 people, never one lonely figure (Kondo 1 Des 2026).
// KUALITAS REFERENSI — VIDEO ES PUTER + STANDAR VISUAL REL KERETA: characters are BIG
// in frame (medium/close-up dominant, 60-70% of frame height) — the cameras in
// story.ts sit close for that; the cast here keeps everyone whole and readable at
// those distances. Wajah besar, ekspresi JELAS (teguh/kaget/sedih/haru).
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, townsfolk, KID, fxNote, fxBurst, fxStars, fxShadow, fxContact,
  Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import {
  FPS, D0, SHOTS, smooth, clamp01, V3,
  HOOK_END, YEAR, RAI_NAMED, BATTALION, ORDER, STAYED, PUPUTAN,
  MORNING, EIGHT, TWO_THOUSAND, ENCIRCLE, FIGHT, FIRST_SHOT,
  BOMBER, BOMBS, EXPLOSION, BURNING, FIVE_PM, FALLEN, FOUR_HUNDRED,
  LUCKILY, UNLUCKILY, CANDLE, LIGHT, SINCE, AIRPORT, HERO, CALLBACK, CTA,
  raiAt, dutchAt, muzzleAt,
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
/** I Gusti Ngurah Rai, 29, lieutenant colonel: green uniform, dark trousers,
 *  black peci (like his portrait — ref-photos/ngurah-rai-portrait.jpg), rifle.
 *  The toon rig has no peci, so the black "cap" + green uniform carry him. */
const RAI_O: Outfit = { jacket: "#4a5d3a", pants: "#3d4440", boots: "#2a2018", hat: "cap", cap: "#1a1a1a", hair: "#1a1a1a", skin: "#e0aa7a", rifle: true };
/** a Ciung Wanara soldier: green uniform, green field cap, rifle */
const SOLDIER_O: Outfit = { jacket: "#3d5a37", pants: "#3d4440", boots: "#2a2018", hat: "cap", cap: "#33482c", hair: "#1a1a1a", skin: "#e0aa7a", rifle: true };
/** a Dutch/KNIL soldier 1946: khaki uniform, khaki cap, rifle */
const DUTCH_O: Outfit = { jacket: "#8a7a52", pants: "#6a5a42", boots: "#3a3028", hat: "cap", cap: "#6a5a42", hair: "#8a7a52", skin: "#f0c8a0", rifle: true };
/** the villagers of Marga: townsfolk in varied outfits (white shirts + udeng-style
 *  headcloths are approximated by the townsfolk variety — white + patterned) */
const VILLAGER = (v: number) => townsfolk(v);

/** the 95 soldiers: 20 billboards in 3 rows behind Rai (standing for the 95) */
const SOLDIER_ROWS: [number, number][] = [
  [-18, 24], [-12, 24], [-6, 24], [0, 24], [6, 24], [12, 24], [18, 24],
  [-15, 27.5], [-9, 27.5], [-3, 27.5], [3, 27.5], [9, 27.5], [15, 27.5],
  [-12, 31], [-6, 31], [0, 31], [6, 31], [12, 31],
  [-9, 34.5], [9, 34.5],
];
/** the soldiers firing from the corn (S5): 8 of them spread through the rows */
const FIRING_LINE: [number, number][] = [
  [-14, 26], [-8, 24], [-2, 27], [4, 25], [10, 28], [16, 25], [-18, 29], [20, 27],
];
/** the fallen at dusk (S6a): 3 soldiers, mode "fall", in the cornfield */
const FALLEN_POS: [number, number][] = [[-6, 30], [8, 33], [18, 28]];
/** the villagers in the square (S2): 12 people */
const VILLAGERS: [number, number][] = [
  [-6, 10], [-2, 12], [2, 11], [6, 12], [10, 10], [-8, 6],
  [8, 4], [12, 8], [-10, 12], [0, 14], [14, 12], [-4, 4],
];
/** the crowd honouring them at the monument (S7b-S8): 20 people */
const MONUMENT_CROWD: [number, number][] = [
  [24, -22], [28, -20], [32, -22], [36, -20], [40, -22], [44, -20],
  [26, -26], [30, -24], [34, -26], [38, -24], [42, -26],
  [24, -34], [28, -36], [32, -34], [36, -36], [40, -34],
  [30, -38], [34, -40], [38, -38], [44, -36],
];
/** muzzle-flash positions (S5 battle) */
const MUZZLE_POS: [number, number][] = [[2, 26], [-8, 24], [10, 28]];

/** Rai, wherever he is. In the cornfield his card stands with its feet on the
 *  ground so his head and shoulders read above the corn rows. Pointing at the
 *  puputan oath (wave=1); firing in the battle (stern + headTilt). */
const rai = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, headTilt = 0, wave = 0) => {
  const swaps = [HOOK_END / FPS, RAI_NAMED / FPS, PUPUTAN / FPS, FIGHT / FPS, FIRST_SHOT / FPS, BOMBER / FPS, LUCKILY / FPS, UNLUCKILY / FPS];
  const at = raiAt(f);
  if (at.fallen) return; // dusk: the field + the flag carry it, not his body
  out.places.push(person(cam, { i: 2600, o: RAI_O, okey: "rai" }, at.x, at.y, at.z, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, 2600, swaps), headTilt, wave }, {}));
  blob(out, at.x, at.y, at.z);
};
/** one soldier, front-facing; march mode while the column advances */
const soldier = (cam: CamInfo, t: number, f: number, out: Stage, k: number, x: number, z: number, expr: Expr, opts: Partial<FrontOpts> = {}) => {
  const i = 2610 + k;
  out.places.push(person(cam, { i, o: SOLDIER_O, okey: `sold${k}` }, x, 0, z, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, i, [FIGHT / FPS, FIRST_SHOT / FPS]), ...opts }, {}));
  blob(out, x, 0, z);
};
/** the rows of soldiers behind Rai (S3) — they step forward one step at STAYED */
const soldierRows = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr) => {
  const step = f >= STAYED ? 0.6 * smooth((f - STAYED) / 30) : 0;
  const wave = f >= PUPUTAN ? 1 : 0;
  SOLDIER_ROWS.forEach(([x, z], k) => soldier(cam, t, f, out, k, x, z - step, expr, { wave }));
};
/** the firing line in the corn (S5) */
const firingLine = (cam: CamInfo, t: number, f: number, out: Stage) => {
  FIRING_LINE.forEach(([x, z], k) => soldier(cam, t, f, out, 30 + k, x, z, f >= FIRST_SHOT ? "stern" : "nervous", { headTilt: -0.08 }));
};
/** the fallen at dusk (S6a) */
const fallen = (cam: CamInfo, t: number, f: number, out: Stage) => {
  FALLEN_POS.forEach(([x, z], k) => {
    const i = 2700 + k;
    out.places.push(person(cam, { i, o: SOLDIER_O, okey: `fall${k}` }, x, 0, z, { side: false, mirror: false },
      { mode: "fall", expr: "neutral", blink: false }, {}));
  });
};
/** one Dutch soldier, marching with the column (phase quantized to 8 steps so
 *  the walk-cycle texture is re-drawn at most 8x per second, not every frame) */
const dutchSoldier = (cam: CamInfo, t: number, f: number, out: Stage, k: number, x: number, z: number, expr: Expr, marching: boolean) => {
  const i = 2750 + k;
  const phase = marching ? Math.floor(((f * 0.05) % 1) * 8) / 8 : 0;
  out.places.push(person(cam, { i, o: DUTCH_O, okey: `dutch${k}` }, x, 0, z, { side: false, mirror: false },
    { mode: marching ? "march" : "stand", phase, expr, blink: lidAt(t, i, [TWO_THOUSAND / FPS, FIRST_SHOT / FPS]) }, {}));
  blob(out, x, 0, z);
};
/** the Dutch column: 12 soldiers in two files trailing the column head */
const dutchColumn = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, marching: boolean) => {
  const hx = dutchAt(f).x;
  for (let k = 0; k < 12; k++) {
    const x = hx + 2 + Math.floor(k / 2) * 2.4, z = k % 2 ? 2.2 : -2.2;
    dutchSoldier(cam, t, f, out, k, x, z, expr, marching);
  }
};
/** one villager, front-facing */
const villager = (cam: CamInfo, t: number, f: number, out: Stage, k: number, x: number, z: number, expr: Expr, wave = 0) => {
  const i = 2800 + k;
  out.places.push(person(cam, { i, o: VILLAGER(10 + k), okey: `vil${k}` }, x, 0, z, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, i, [YEAR / FPS, RAI_NAMED / FPS]), wave }, {}));
  blob(out, x, 0, z);
};
const villagers = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr) => {
  VILLAGERS.forEach(([x, z], k) => villager(cam, t, f, out, k, x, z, expr));
};
const monumentCrowd = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, wave = 0) => {
  MONUMENT_CROWD.forEach(([x, z], k) => villager(cam, t, f, out, 40 + k, x, z, expr, wave));
};
/** muzzle flashes: brief star bursts at the firing line (gunfire, not a bug) */
const muzzleFx = (f: number, out: Stage) => {
  const m = muzzleAt(f);
  if (m <= 0.01) return;
  MUZZLE_POS.forEach(([x, z], k) => {
    out.fx.push({
      key: `muzzle${k}_${Math.floor(f / 4)}`, cw: 200, ch: 200,
      draw: (p) => fxBurst(p, 1 - m, "#ffd23a"),
      x, y: 1.5, z, w: 0.7 * m, h: 0.7 * m,
    });
  });
};
/** the candle flame (S7a): a small orange teardrop above the candle, gently
 *  breathing — size changes at the mesh level, the texture stays cached. */
const flameFx = (f: number, out: Stage) => {
  const s = 1 + 0.06 * Math.sin(f * 0.4);
  out.fx.push({
    key: "flame", cw: 100, ch: 160,
    draw: (p) => {
      p.ell(50, 70, 22, 42, "#ff9a2a", 3);
      p.ell(50, 85, 12, 24, "#ffe98a", 0);
    },
    x: 34, y: 1.28, z: -26.5, w: 0.3 * s, h: 0.55 * s,
  });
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
      // S1a: Rai's resolute face BIG in the cornfield; S1b: the wide field —
      // he stands, the Dutch are far on the eastern horizon (world, not cast)
      rai(cam, t, f, out, "stern", -0.04);
      break;
    case "setting": {
      // Desa Marga: Rai in the square, villagers around — faces turn grave as
      // the Dutch return is told (RAI_NAMED -> nervous)
      const expr: Expr = f < RAI_NAMED ? "neutral" : "nervous";
      rai(cam, t, f, out, f < RAI_NAMED ? "grin" : "stern");
      villagers(cam, t, f, out, expr);
      break;
    }
    case "action":
      if (f < 600) {
        // S3a: Rai before his soldiers — the order to disband, then the stay
        rai(cam, t, f, out, f >= STAYED ? "stern" : "neutral");
        soldierRows(cam, t, f, out, f >= STAYED ? "stern" : "neutral");
      } else {
        // S3b: the puputan oath — Rai points forward, the soldiers raise rifles
        rai(cam, t, f, out, "stern", 0, 1);
        soldierRows(cam, t, f, out, "stern");
      }
      break;
    case "encircle": {
      // S4: the Dutch column marches in (marching walk cycle + forward
      // translate — never in place); Rai waits in the corn, watching
      const expr: Expr = f >= TWO_THOUSAND ? "shock" : "nervous";
      dutchColumn(cam, t, f, out, "stern", true);
      rai(cam, t, f, out, "stern");
      break;
    }
    case "battle": {
      // S5: the firing line in the corn + muzzle flashes; Rai fires with them;
      // the Dutch fall back at FIRST_SHOT, then the bomber comes over
      rai(cam, t, f, out, f >= BOMBER ? "shock" : "stern", f >= BOMBER ? 0.1 : -0.08);
      firingLine(cam, t, f, out);
      muzzleFx(f, out);
      const marching = f < FIRST_SHOT;
      dutchColumn(cam, t, f, out, f >= FIRST_SHOT ? "shock" : "stern", marching);
      break;
    }
    case "dusk":
      // S6: the quiet field — a few fallen soldiers, the flag still standing
      // (world), smoke lingering; no living cast in frame except the fallen
      fallen(cam, t, f, out);
      break;
    case "explain":
      if (f < AIRPORT) {
        // S7a: the candle — no people, only the flame
        flameFx(f, out);
      } else {
        // S7b: the monument crowd + the airliner overhead (world)
        monumentCrowd(cam, t, f, out, "smile", 1);
      }
      break;
    case "monument":
      // S8: the crowd honours them at the monument — standing, waving flags
      monumentCrowd(cam, t, f, out, "laugh", 1);
      break;
    default: break;
  }
  void HOOK_END; void YEAR; void BATTALION; void ORDER;
  void MORNING; void EIGHT; void ENCIRCLE;
  void BOMBS; void EXPLOSION; void BURNING; void FIVE_PM; void FALLEN; void FOUR_HUNDRED;
  void LUCKILY; void UNLUCKILY; void CANDLE; void LIGHT; void SINCE; void HERO; void CALLBACK; void CTA;
  void dutchAt;
  void viewOf; void fxNote; void fxStars; void KID; void D0;
  return out;
};
export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
