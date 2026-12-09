// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for Video 113.
// RAKA (protagonist, young Hussite wagon crew — peasant tunic + quiff face, voice
// Twenty, dialog S4 + S11) + TOMMY (sceptical senior Hussite, lead host — fedora
// khaki + field jacket olive + rust scarf, voice briggs, dialog S5 + S7 + S13)
// + ŽIŽKA (S3, dark robe, one eye, stands on the hero wagon) + KNIGHTS (2.98D
// CARDS in steel armour — the task's "knights 3D" is OVERRULED by the skill rule:
// ALL people are stickman 2.98D, no exceptions) riding the 3D horses + HUSSITE
// CROWDS (S3/S12/S14, varied peasant tunics, all 2.98D). The HORSES are 3D
// volumetric (world.ts/buildRandom.ts); the knights sit ON them (yOff 0.95,
// mode "sit" — legs hide behind the horse's near side from the south camera,
// so the knight reads as sitting IN the saddle, feet at the stirrups).
// Fx cards: flail (S1/S4/S11/S13), chain (S2/S11), crossbow (S9/S15), hoof dust
// (S6/S8/S9), marsh mud (S10), handshake sparkle (S13). Cards live on the
// NOINK layer so the world ink pass never outlines their quads.
// DIALOG: RAKA + TOMMY speak with their own voices (Twenty / briggs); lip-sync
// 4.2 Hz via talkAt() — the mouth is OPEN only while they talk, CLOSED otherwise.
// DUO WAJIB: TOMMY + RAKA appear in every video, their names are SPOKEN, they
// DEBATE the fact (3 exchanges: S4-S5, S7, S13).
// 2.98D v2: every character draw is wrapped in apply298 v2 (toon.ts) and the
// pool key carries `|298`. TOMMY v3 (fedora + field jacket) + RAKA v2 (quiff)
// vendored into toon.ts; the Hussite tunic is a costume swap on the SAME Raka
// face (skin/quiff/brows unchanged).
// KUALITAS REFERENSI — VIDEO ES PUTER: characters are BIG in frame
// (medium/close-up dominant, 60-70% of frame height). Wajah besar, ekspresi JELAS.
// SKILL stickman-aksi-benda: benda tidak pernah melayang tanpa tangan — titik
// kontak kelihatan (Raka's hands on the flail/chain; the crossbow in crew hands).
// S18 RAKA + TOMMY stand with their BACKS to the camera (full back, heads not turned).
// No text on screen anywhere (the houfnice is a 3D prop in world.ts — the words are VOICE).
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, bodyBack, fxShadow, fxContact, apply298,
  Outfit, Expr, FrontOpts, SideOpts, BackOpts, mix, TOMMY_MAIN,
  fxBurst,
} from "./toon";
import {
  FPS, D0, SHOTS, smooth, clamp01,
  HOOK_END, TODAY, CTA,
  CAMP, TABLE_POS, CHAIR_POS, TENT_POS, CALENDAR_POS, SURFACE, TEXAS, MOUTH,
  RAKA_HOME, TOMMY_HOME, FINISH_X, GATE_X, LANE_Z, RIDER_Z_OFF,
  HERO_WAGON, TRUCK_POS, MARSH_SPOTS, EXTRA_CAVALRY,
  rakaAt, tommyAt, zizkaAt, zizkaVisible, knightAt, knightVisible, knightFallen,
  rivalAt, bgJockeyAt,
  rakaVisible, tommyVisible, rivalVisible, bgJockeyVisible, jockeyCrowdVisible,
  horseAt, dustAt, houfniceAt, crashAt, fogAt, truckAt,
  talkAt, rakaTalking, tommyTalking,
  crowdAt_pos, crowdCard, crowdSide, crowdPirate, CROWD_N, CROWD_JOCKEYS,
  HUSSITE_S3, HUSSITE_S12, HUSSITE_S14,
  TWO_W, LOST_W, BECAUSE_W, BOHEMIA_W, RAKA1_W, RAKA1_END, TOMMY1_W, TOMMY1_END,
  RODE_W, SCATTER_W, TOMMY2_W, TOMMY2_END, HOSP_W, WAGON_W, SLAMMED_W, MUD_W,
  SANK_W, POND_W, RAKA2_W, RAKA2_END, SUNSET_W, TABOR_W, TOMMY3_W, TOMMY3_END,
  LUCKILY_W, COPIED_W, INSIDE_W, HOUFNICE_W, THINK_W, BEHIND_W, ZIZKA_W,
  HOWITZER_W, NEXT_W, SUBSCRIBE, SHARE_LAST,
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
  // v2: NO mipmaps on character/fx card textures — with alphaTest 0.5 the
  // mipmap blend of a thin limb stroke (arm/leg, ~6 px) against transparency
  // drops its alpha below 0.5 at minification, so the limb breaks into
  // DASHES. LinearFilter keeps the strokes continuous at distance.
  tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter;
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
    this.mesh.onBeforeRender = (r) => { const rt = r.getRenderTarget(); CARD_K.uPx.value = (rt ? rt.height : r.domElement.height) / 1920; } // UPGRADE 1080p: /1280 -> /1920 (uPx = height/1920)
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
export type FxPlace = { key: string; cw: number; ch: number; draw: (p: Pen) => void; x: number; y: number; z: number; w: number; h: number; flat?: boolean; rot?: number; soft?: boolean; tilt?: number };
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
    s += Math.round(70 + 54 * hh(i * 31 + n, 13));
  }
  return 0;
};

/** POSE-TO-POSE ~12 fps: character POSE phases are quantized to 2.5 f steps
 *  (12 fps effective) — positions, camera, blinks and world effects stay
 *  smooth and unquantized. Lip-sync talk is quantized to 3 steps (0 / 0.5 /
 *  1) so the texture pool stays stable during dialog. */
const fq = (f: number) => Math.floor(f / 2.5) * 2.5;
const talkQ = (f: number) => Math.round(talkAt(f) * 2) / 2;
/** easeOutBack: overshoots past 1 then settles — the springy end of a gesture. */
const easeOutBack = (t: number, s = 1.9) => { const u = t - 1; return 1 + (s + 1) * u * u * u + s * u * u; };
const fkey = (o: object) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? q(v) : v));

type Who = { i: number; o: Outfit; okey: string };
const person = (cam: CamInfo, who: Who, x: number, y: number, z: number, view: { side: boolean; mirror: boolean; back?: boolean }, fo: FrontOpts, so: SideOpts, bo?: BackOpts, scale = 1, roll = 0): Place & { tierKey: string } => {
  const d = cam.pos.distanceTo(tmp.set(x, y + 1.2, z)) / scale;
  const [w, h, k] = tier(d);
  const mirror = view.side && view.mirror, light = light2D(cam, mirror), seed = seedOf(who.i);
  const f2: FrontOpts = { ...fo, light, seed }, s2: SideOpts = { ...so, light, seed };
  const b2: BackOpts = { ...(bo ?? {}), light, seed };
  // 2.98D REMAKE: the pool key carries `|298` (never the old 2.8D key).
  const key = (view.back ? `B|${who.okey}|${fkey(b2)}` : view.side ? `S|${who.okey}|${fkey(s2)}` : `F|${who.okey}|${fkey(f2)}`) + "|298";
  const ph = view.back ? (bo?.phase ?? 0) : view.side ? (so.phase ?? 0) : (fo.phase ?? 0);
  const md = view.back ? bo?.mode : view.side ? so.mode : fo.mode;
  const sy = md === "march" ? 1 + 0.03 * Math.cos(4 * Math.PI * ph) : 1;
  return {
    key, x, y, z, scale, mirror, tierKey: `${w}`, sy, ...(roll ? { roll } : {}),
    // 2.98D: wrap the body draw in apply298 v2 (volumetric shading + rim + AO).
    draw: (p) => { if (view.back) bodyBack(p, who.o, b2); else if (view.side) bodySide(p, who.o, s2); else bodyFront(p, who.o, f2); apply298(p); },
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
const TOMMY_O = TOMMY_MAIN;
/** RAKA HUSSITE (young wagon crew, protagonist): brown peasant tunic +
 *  cream shirt + dark breeches, quiff face UNCHANGED (same Raka face as the
 *  jockey silks — costume swap only). */
const RAKA_HUSSITE_O: Outfit = {
  jacket: "#7a5a34", pants: "#4a3a28", boots: "#2a2018",
  hat: "quiff", hair: "#241a12", skin: "#ffe2c2",
  shirt: "#e8dcc0", buttons: "#c0353a", shine: true,
};
const RAKA_O = RAKA_HUSSITE_O;
/** KNIGHT (steel armour, 2.98D card — NOT a 3D mesh): steel-grey jacket
 *  (breastplate) + steel cap (helm) + dark breeches. Lance in hand via Fx. */
const KNIGHT_O: Outfit = {
  jacket: "#9aa0a8", pants: "#5a5f66", boots: "#2a2a30",
  hat: "cap", cap: "#6a7078", skin: "#f5c9a0",
  shirt: "#c8ccd2", buttons: "#3a3a42", shine: true,
};
/** KNIGHT variants (caparison-matched tunics under the steel). */
const KNIGHT_VARIANTS_O: Outfit[] = [
  KNIGHT_O,
  { ...KNIGHT_O, jacket: "#8a8f98", cap: "#4a4a52" },
  { ...KNIGHT_O, jacket: "#a8a8a0", cap: "#7a7a72" },
  { ...KNIGHT_O, jacket: "#7a7f88", cap: "#3a3a42" },
];
/** ŽIŽKA (S3, dark robe + black cap, one eye — the eye cover is implied by
 *  the dark cap pulled low; no 3D figure, same 2.98D card system). */
const ZIZKA_O: Outfit = {
  jacket: "#26262e", pants: "#1e1e24", boots: "#14100f",
  hat: "cap", cap: "#14141a", skin: "#ecd0b6",
  shirt: "#3a3a44", buttons: "#c0353a", sash: "#c0353a", shine: true,
};
/** HUSSITE CROWD tunics (peasant, varied earth tones + straw caps/bonnets). */
const HUSSITE_O: Outfit[] = [
  { jacket: "#7a5a34", pants: "#4a3a28", boots: "#2a2018", hat: "straw", cap: "#d9c89a", skin: "#ffe2c2", shirt: "#e8dcc0" },
  { jacket: "#5a6a3a", pants: "#3b3f52", boots: "#2a2018", hat: "cap", cap: "#6a4a2f", skin: "#f5c9a0", shirt: "#e8dcc0" },
  { jacket: "#8c3b4a", pants: "#3b3f52", boots: "#2a2018", hat: "bonnet", cap: "#6a4a2f", skin: "#ecd0b6", sash: "#d9a441", dress: "#8c3b4a" },
  { jacket: "#3f6fb5", pants: "#3b3f52", boots: "#2a2018", hat: "straw", cap: "#d9c89a", skin: "#c99067", shirt: "#f7f5ef" },
  { jacket: "#b5653f", pants: "#4a3a28", boots: "#2a2018", hat: "cap", cap: "#3a2a1a", skin: "#ffe2c2", shirt: "#e8dcc0" },
  { jacket: "#6a5a8a", pants: "#3b3f52", boots: "#2a2018", hat: "bonnet", cap: "#6a4a2f", skin: "#f5c9a0", sash: "#3f6fb5", dress: "#6a5a8a" },
];
const hussiteOutfit = (v = 0): Outfit => HUSSITE_O[v % HUSSITE_O.length];

const SWAPS_RAKA = [TWO_W / FPS, LOST_W / FPS, BOHEMIA_W / FPS, RAKA1_W / FPS, RAKA1_END / FPS, RAKA2_W / FPS, RAKA2_END / FPS, SUNSET_W / FPS, LUCKILY_W / FPS, INSIDE_W / FPS, THINK_W / FPS, NEXT_W / FPS, SUBSCRIBE / FPS];
const SWAPS_TOMMY = [RODE_W / FPS, SCATTER_W / FPS, TOMMY1_W / FPS, TOMMY1_END / FPS, TOMMY2_W / FPS, TOMMY2_END / FPS, TOMMY3_W / FPS, TOMMY3_END / FPS, LUCKILY_W / FPS, NEXT_W / FPS, SUBSCRIBE / FPS];
const SWAPS_RIVAL = [HOSP_W / FPS, WAGON_W / FPS, SLAMMED_W / FPS, MUD_W / FPS, SANK_W / FPS, POND_W / FPS];
const SWAPS_CROWD = [HOSP_W / FPS, SLAMMED_W / FPS, SUNSET_W / FPS, LUCKILY_W / FPS, COPIED_W / FPS];

const raka = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, z: number, i = 2900, yOff = 0, wave?: number, run = false, bo?: Partial<BackOpts>) => {
  const talk = rakaTalking(f) ? talkQ(f) : 0;
  const fo: FrontOpts = { mode: run ? "march" : "stand", expr, blink: lidAt(t, i, SWAPS_RAKA), phase: run ? f / 6 : fq(f) / 66.7 + 1.11, talk, ...(wave !== undefined ? { wave } : {}) };
  const so: SideOpts = { mode: run ? "march" : "stand", talk };
  const bOpts: BackOpts = { mode: "stand", expr, blink: lidAt(t, i, SWAPS_RAKA), phase: fq(f) / 66.7 + 1.11, talk: 0, ...bo };
  out.places.push(person(cam, { i, o: RAKA_O, okey: "raka" }, x, yOff, z, { side: false, mirror: false, back: bo !== undefined }, fo, so, bOpts));
  blob(out, x, yOff, z);
};
const tommy = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, z: number, i = 2950, yOff = 0, wave?: number, run = false, bo?: Partial<BackOpts>) => {
  const talk = tommyTalking(f) ? talkQ(f) : 0;
  const fo: FrontOpts = { mode: run ? "march" : "stand", expr, blink: lidAt(t, i, SWAPS_TOMMY), phase: run ? f / 6 : fq(f) / 66.7 + 2.22, talk, ...(wave !== undefined ? { wave } : {}) };
  const so: SideOpts = { mode: run ? "march" : "stand", talk };
  const bOpts: BackOpts = { mode: "stand", expr, blink: lidAt(t, i, SWAPS_TOMMY), phase: fq(f) / 66.7 + 2.22, talk: 0, ...bo };
  out.places.push(person(cam, { i, o: TOMMY_O, okey: "tommy" }, x, yOff, z, { side: false, mirror: false, back: bo !== undefined }, fo, so, bOpts));
  blob(out, x, yOff, z);
};
/** ŽIŽKA on the hero wagon (S3): dark robe, stands ON the wagon bed (yOff 1.3). */
const zizka = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, z: number, i = 2970) => {
  const fo: FrontOpts = { mode: "stand", expr, blink: lidAt(t, i, SWAPS_RAKA), phase: fq(f) / 66.7 + 1.11, talk: 0, wave: 1 };
  const so: SideOpts = { mode: "stand", talk: 0 };
  out.places.push(person(cam, { i, o: ZIZKA_O, okey: "zizka" }, x, 1.3, z, { side: false, mirror: false }, fo, so));
};
/** KNIGHT RIDING (2.98D card, mode "sit", yOff 0.95): sits ON the 3D horse —
 *  legs hide behind the horse's near side from the south camera, so he reads
 *  as sitting IN the saddle, feet at the stirrups, lance in hand (Fx card).
 *  No blob — the 3D horse casts the shadow. */
const knightRide = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, z: number, lane: number, i = 2980) => {
  const o = KNIGHT_VARIANTS_O[lane % KNIGHT_VARIANTS_O.length];
  const fo: FrontOpts = { mode: "sit", expr, blink: lidAt(t, i + lane, SWAPS_RIVAL), phase: fq(f) / 66.7 + 3.33, talk: 0 };
  const so: SideOpts = { mode: "stand", talk: 0 };
  out.places.push(person(cam, { i: i + lane, o, okey: `knight${lane}` }, x, 0.95, z, { side: false, mirror: false }, fo, so));
};
/** KNIGHT ON FOOT (fallen / dismounted, in the mud by the wagon). */
const knightFoot = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, z: number, lane: number, i = 2980) => {
  const o = KNIGHT_VARIANTS_O[lane % KNIGHT_VARIANTS_O.length];
  const fo: FrontOpts = { mode: "stand", expr, blink: lidAt(t, i + lane, SWAPS_RIVAL), phase: fq(f) / 66.7 + 3.33, talk: 0 };
  const so: SideOpts = { mode: "stand", talk: 0 };
  out.places.push(person(cam, { i: i + lane, o, okey: `knight${lane}` }, x, 0, z, { side: false, mirror: false }, fo, so));
  blob(out, x, 0, z);
};
/** one Hussite crowd member (varied peasant tunic, all 2.98D). */
const hussiteMember = (cam: CamInfo, f: number, out: Stage, k: number, x: number, z: number, expr: Expr, run = false) => {
  const i = 3100 + k;
  const o = hussiteOutfit(k);
  out.places.push(person(cam, { i, o, okey: `hussite${k % HUSSITE_O.length}` }, x, 0, z, { side: k % 2 === 0, mirror: false, back: false },
    { mode: run ? "march" : "stand", expr, blink: 0, phase: 1.11 + (k % 5) * 0.4, talk: 0 }, { mode: run ? "march" : "stand", talk: 0 },
    { mode: "stand", expr, blink: 0, phase: 1.11 + (k % 5) * 0.4, look: 0 }, 0.95));
  blob(out, x, 0, z, 0.95);
};

// ---------------- fx cards ----------------
// ---------------- fx cards ----------------
/** RAKA'S FLAIL (ref 05: wooden handle + short chain + spiked iron head),
 *  held at his raised hand — the grip closes on the handle. */
const flailFx = (f: number, out: Stage, x: number, y: number, z: number) => {
  void f;
  out.fx.push({
    key: "flail", cw: 200, ch: 200,
    draw: (p) => {
      const g = p.g;
      g.save();
      g.translate(100, 100); g.rotate(-0.5);
      g.strokeStyle = "#5a4026"; g.lineWidth = 9; g.lineCap = "round";
      g.beginPath(); g.moveTo(-70, 0); g.lineTo(10, 0); g.stroke(); // wooden handle
      g.strokeStyle = "#2a2a30"; g.lineWidth = 4; // short chain
      for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(18 + i * 12, 0, 6, 0, Math.PI * 2); g.stroke(); }
      g.fillStyle = "#3a3a42"; // spiked iron head
      g.beginPath(); g.arc(62, 0, 13, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "#3a3a42"; g.lineWidth = 3;
      for (let a = 0; a < 6; a++) {
        const an = (a / 6) * Math.PI * 2;
        g.beginPath(); g.moveTo(62 + Math.cos(an) * 12, Math.sin(an) * 12);
        g.lineTo(62 + Math.cos(an) * 20, Math.sin(an) * 20); g.stroke();
      }
      g.restore();
    },
    x, y, z, w: 0.55, h: 0.55, rot: 0.3, soft: false,
  });
};
/** IRON CHAIN Raka holds (S2/S11): taut links between his hands and the wagon. */
const chainFx = (f: number, out: Stage, x: number, y: number, z: number) => {
  void f;
  out.fx.push({
    key: "chain", cw: 300, ch: 120,
    draw: (p) => {
      const g = p.g;
      g.save();
      g.strokeStyle = "#2a2a30"; g.lineWidth = 6;
      for (let i = 0; i < 7; i++) { g.beginPath(); g.ellipse(30 + i * 38, 60, 20, 12, 0, 0, Math.PI * 2); g.stroke(); }
      g.restore();
    },
    x, y, z, w: 0.8, h: 0.35, soft: false,
  });
};
/** CROSSBOW (ref 04: transverse bow + wooden tiller) fired from a loophole. */
const crossbowFx = (f: number, out: Stage, x: number, y: number, z: number) => {
  void f;
  out.fx.push({
    key: "crossbow", cw: 240, ch: 160,
    draw: (p) => {
      const g = p.g;
      g.save();
      g.translate(120, 80);
      g.strokeStyle = "#5a4026"; g.lineWidth = 10; g.lineCap = "round";
      g.beginPath(); g.moveTo(-70, 0); g.lineTo(70, 0); g.stroke(); // tiller
      g.strokeStyle = "#2a2a30"; g.lineWidth = 7; // bow arc
      g.beginPath(); g.moveTo(-75, -45); g.quadraticCurveTo(0, 25, 75, -45); g.stroke();
      g.strokeStyle = "#c8c8c8"; g.lineWidth = 3; // string
      g.beginPath(); g.moveTo(-75, -45); g.lineTo(0, 18); g.lineTo(75, -45); g.stroke();
      g.strokeStyle = "#8a8f96"; g.lineWidth = 5; // bolt
      g.beginPath(); g.moveTo(0, 18); g.lineTo(0, -30); g.stroke();
      g.restore();
    },
    x, y, z, w: 0.7, h: 0.45, soft: false,
  });
};
/** LANCE (knight's, held upright while riding / dropped in the mud). */
const lanceFx = (f: number, out: Stage, x: number, y: number, z: number) => {
  void f;
  out.fx.push({
    key: "lance", cw: 120, ch: 300,
    draw: (p) => {
      const g = p.g;
      g.save();
      g.translate(60, 150); g.rotate(0.15);
      g.strokeStyle = "#7a5a34"; g.lineWidth = 8; g.lineCap = "round";
      g.beginPath(); g.moveTo(0, 130); g.lineTo(0, -110); g.stroke();
      g.fillStyle = "#c8ccd2";
      g.beginPath(); g.moveTo(0, -150); g.lineTo(-12, -108); g.lineTo(12, -108); g.closePath(); g.fill();
      g.fillStyle = "#c0353a"; // pennon
      g.beginPath(); g.moveTo(0, -100); g.lineTo(34, -88); g.lineTo(0, -74); g.closePath(); g.fill();
      g.restore();
    },
    x, y, z, w: 0.35, h: 0.9, soft: false,
  });
};
/** horse-hoof dust + marsh mud (S9/S10): soft tan/brown puffs, billboarded. */
const dustFx = (f: number, out: Stage, x: number, y: number, z: number, big = false) => {
  out.fx.push({
    key: `dust|${Math.round(f / 6)}|${big ? "big" : "small"}`, cw: 300, ch: 200,
    draw: (p) => {
      const g = p.g;
      g.save();
      for (let i = 0; i < 6; i++) {
        const t = hh(i, 5), bx = 60 + t * 180, by = 120 + (hh(i, 9) - 0.5) * 60;
        const gr = g.createRadialGradient(bx, by, 2, bx, by, 34 + t * 20);
        gr.addColorStop(0, "rgba(200,184,152,0.55)"); gr.addColorStop(1, "rgba(200,184,152,0)");
        g.fillStyle = gr; g.beginPath(); g.arc(bx, by, 34 + t * 20, 0, Math.PI * 2); g.fill();
      }
      g.restore();
    },
    x, y, z, w: big ? 6 : 1.6, h: big ? 4 : 1.0, soft: true,
  });
};
/** handshake sparkle (S13): golden star burst between the two reaching hands. */
const sparkleFx = (f: number, out: Stage, x: number, y: number, z: number) => {
  out.fx.push({
    key: `sparkle|${f % 6}`, cw: 240, ch: 240,
    draw: (p) => fxBurst(p, (f % 30) / 30, "#ffe14d", 8, 30, 110),
    x, y, z, w: 0.5, h: 0.5, soft: false,
  });
};

export const stage = (id: number, t: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  LNAME = lightAt(f);
  findSun(cam, SUN);
  void smooth; void mix; void D0; void SHOTS;
  void HOOK_END; void TODAY; void CTA;
  void CAMP; void TABLE_POS; void CHAIR_POS; void TENT_POS; void CALENDAR_POS;
  void SURFACE; void TEXAS; void MOUTH; void RAKA_HOME; void TOMMY_HOME;
  void FINISH_X; void GATE_X; void LANE_Z;
  void TWO_W; void LOST_W; void BECAUSE_W; void BOHEMIA_W; void RAKA1_W;
  void RAKA1_END; void TOMMY1_W; void TOMMY1_END; void RODE_W; void SCATTER_W;
  void TOMMY2_W; void TOMMY2_END; void HOSP_W; void WAGON_W; void SLAMMED_W;
  void MUD_W; void SANK_W; void POND_W; void RAKA2_W; void RAKA2_END;
  void SUNSET_W; void TABOR_W; void TOMMY3_W; void TOMMY3_END; void LUCKILY_W;
  void COPIED_W; void INSIDE_W; void HOUFNICE_W; void THINK_W; void BEHIND_W;
  void ZIZKA_W; void HOWITZER_W; void NEXT_W; void SUBSCRIBE; void SHARE_LAST;
  void houfniceAt; void truckAt; void dustAt; void fogAt;
  void crowdPirate; void crowdCard; void crowdSide; void CROWD_N;
  void HERO_WAGON; void TRUCK_POS; void MARSH_SPOTS;
  const rk = rakaAt(f), tm = tommyAt(f), zz = zizkaAt(f);
  const rakaHere = rakaVisible(f), tommyHere = tommyVisible(f);
  const knightHere = knightVisible(f), crowdHere = jockeyCrowdVisible(f);
  /** Hussite crowd at fixed spots (all 2.98D, varied tunics). */
  const hussites = (spots: [number, number][], exprs: Expr[], run = false) => {
    for (let k = 0; k < spots.length; k++) {
      const [x, z] = spots[k];
      hussiteMember(cam, f, out, k, x, z, exprs[k % exprs.length], run);
    }
  };
  /** the four charging knights (lanes 0-3): mounted while galloping, on foot
   *  in the mud after the crash (f>=1080). Mounted knights sit RIDER_Z_OFF
   *  toward the camera (south) of the horse centre so their legs hang beside
   *  the near flank, boots at the stirrups. */
  const knights = (expr: Expr) => {
    for (let lane = 0; lane < 4; lane++) {
      const k = knightAt(f, lane);
      if (!knightHere) continue;
      if (k.mode === "sit") {
        knightRide(cam, t, f, out, expr, k.x, k.z + RIDER_Z_OFF, lane);
        lanceFx(f, out, k.x + 0.3, 2.0, k.z + RIDER_Z_OFF + 0.2);
      } else if (knightFallen(f)) {
        knightFoot(cam, t, f, out, "shock", k.x, k.z, lane);
      }
    }
  };
  /** extra cavalry knights (lanes 4-11) riding the extra horses in S6/S8/S9. */
  const extraKnights = () => {
    const h0 = horseAt(f, 0);
    if (!h0 || (id !== 6 && id !== 8 && id !== 9)) return;
    for (let k = 0; k < EXTRA_CAVALRY.length; k++) {
      const [dx, dz] = EXTRA_CAVALRY[k];
      knightRide(cam, t, f, out, "stern", h0.x + dx, dz + RIDER_Z_OFF, 4 + (k % 4));
    }
  };
  const hoofDust = () => {
    const h = horseAt(f, 0);
    if (h) dustFx(f, out, h.x - 1.2, 0.35, h.z, false);
  };
  switch (id) {
    case 1: { // HOOK: LOW CU — RAKA BIG (60-70%), flail raised, hero wagon
      // behind his shoulder, knight horses + dust in the distance.
      if (rakaHere) raka(cam, t, f, out, f < 45 ? "shock" : "stern", rk.x, rk.z, 2900, rk.y, 1);
      flailFx(f, out, rk.x + 0.36, 1.18, rk.z + 0.22);
      knights("stern");
      break;
    }
    case 2: { // MEDIUM — THE CHAIN: Raka holds the taut chain to the next
      // wagon (chainFx at his hands); Tommy behind, hands on hips.
      if (rakaHere) raka(cam, t, f, out, "neutral", rk.x, rk.z, 2900, rk.y, 1);
      chainFx(f, out, rk.x + 0.30, 0.90, rk.z + 0.2); // v2: through Raka's LEFT hand (f150 v2: chain at +0.55 floated detached at chest height, left end in mid-air) — left rings tuck behind his torso so it reads HELD
      if (tommyHere) tommy(cam, t, f, out, "neutral", tm.x, tm.z, 2950, tm.y);
      break;
    }
    case 3: { // WIDE ESTABLISHING — dam + 12 wagons + two ponds + village;
      // Žižka stands ON the hero wagon, pointing; Hussite crowd around.
      if (zizkaVisible(f)) zizka(cam, t, f, out, "stern", zz.x, zz.z);
      if (rakaHere) raka(cam, t, f, out, "neutral", rk.x, rk.z, 2900, rk.y);
      if (tommyHere) tommy(cam, t, f, out, "neutral", tm.x, tm.z, 2950, tm.y);
      hussites(HUSSITE_S3, ["neutral", "smile", "neutral", "grin"]);
      break;
    }
    case 4: { // MEDIUM TWO-SHOT — DEBATE 1: RAKA dialog (lip-sync, Twenty)
      // slaps the wagon board (wave=1), points along the wagon line;
      // TOMMY arms crossed, sceptical. Flail in Raka's hand.
      if (rakaHere) raka(cam, t, f, out, "grin", rk.x, rk.z, 2900, rk.y, 1);
      flailFx(f, out, rk.x + 0.36, 1.18, rk.z + 0.22);
      if (tommyHere) tommy(cam, t, f, out, "stern", tm.x, tm.z, 2950, tm.y);
      break;
    }
    case 5: { // MEDIUM — TOMMY dialog (lip-sync, briggs): points at the
      // approaching cavalry dust, shakes his head; Raka bows briefly.
      if (tommyHere) tommy(cam, t, f, out, "stern", tm.x, tm.z, 2950, tm.y, 1);
      if (rakaHere) raka(cam, t, f, out, "nervous", rk.x, rk.z, 2900, rk.y);
      knights("stern");
      break;
    }
    case 6: { // TRACKING — THE CAVALRY ARRIVES: 12 knights gallop toward
      // the dam (4 lanes + 8 extra), steel shining, lances down, big dust.
      knights("stern");
      extraKnights();
      hoofDust();
      if (rakaHere) raka(cam, t, f, out, "stern", rk.x, rk.z, 2900, rk.y);
      if (tommyHere) tommy(cam, t, f, out, "neutral", tm.x, tm.z, 2950, tm.y);
      break;
    }
    case 7: { // MEDIUM — TOMMY dialog (lip-sync, briggs): laughs +
      // dismissive wave toward the cavalry; pond behind.
      if (tommyHere) tommy(cam, t, f, out, "grin", tm.x, tm.z, 2950, tm.y, 1);
      if (rakaHere) raka(cam, t, f, out, "nervous", rk.x, rk.z, 2900, rk.y);
      knights("stern");
      break;
    }
    case 8: { // TRACKING — CHARGE 1: Hospitallers thunder along the dam
      // straight for Raka's wagon; pond water left + right; dust.
      knights("stern");
      extraKnights();
      hoofDust();
      if (rakaHere) raka(cam, t, f, out, "stern", rk.x, rk.z, 2900, rk.y);
      crossbowFx(f, out, -0.5, 1.3, 3.2); // crew crossbow at a loophole
      break;
    }
    case 9: { // LOW SNAP — THE CRASH: lead horse slams the wagon boards,
      // wood HOLDS, the lead knight topples into the mud (knightFoot,
      // shock); crossbows fire from the loopholes; dust at the wall.
      knights("shock");
      extraKnights();
      dustFx(f, out, -4.5, 0.6, 3.5, true);
      crossbowFx(f, out, -0.5, 1.3, 3.2);
      if (rakaHere) raka(cam, t, f, out, "shock", rk.x, rk.z, 2900, rk.y);
      break;
    }
    case 10: { // HIGH ANGLE — THE MARSH: 400 cavalry sunk to their knees
      // (world.ts marsh horses + mud splash); fallen knights stand in the
      // mud by the wagon; Raka watches from the wagon.
      knights("shock");
      dustFx(f, out, 33, 0.5, 1, true);
      if (rakaHere) raka(cam, t, f, out, "stern", rk.x, rk.z, 2900, rk.y);
      break;
    }
    case 11: { // CLOSE-UP — RAKA SHOUTS (lip-sync, Twenty): "Hold the
      // chain!" — flail/chain raised; Hussites hold the wagon behind.
      if (rakaHere) raka(cam, t, f, out, "shock", rk.x, rk.z, 2900, rk.y, 1);
      flailFx(f, out, rk.x + 0.36, 1.2, rk.z + 0.22);
      chainFx(f, out, rk.x + 0.55, 0.95, rk.z + 0.2); // at his SIDE, below the face (f150: chain crossed his eyes)
      hussites([[-1.5, 8.4], [2.5, 8.6]], ["stern", "stern"]);
      break;
    }
    case 12: { // WIDE GOLDEN — SUNSET + FOG: Hussites march away toward
      // Tábor (march mode); orange sun over the pond; blue fog rises.
      hussites(HUSSITE_S12, ["neutral", "smile", "neutral", "grin"], true);
      if (rakaHere) raka(cam, t, f, out, "neutral", rk.x, rk.z, 2900, rk.y, undefined, true);
      if (tommyHere) tommy(cam, t, f, out, "neutral", tm.x, tm.z, 2950, tm.y, undefined, true);
      break;
    }
    case 13: { // MEDIUM TWO-SHOT GOLDEN — DEBATE 3: TOMMY dialog (lip-sync,
      // briggs) doubt turns to wonder, slaps the wagon board; Raka smiles
      // holding his flail; fallen knight + marsh horse behind.
      if (tommyHere) tommy(cam, t, f, out, "grin", tm.x, tm.z, 2950, tm.y, 0.6);
      if (rakaHere) raka(cam, t, f, out, "grin", rk.x, rk.z, 2900, rk.y, 0.6);
      flailFx(f, out, rk.x + 0.36, 1.18, rk.z + 0.22);
      sparkleFx(f, out, (tm.x + rk.x) / 2, 1.1, (tm.z + rk.z) / 2);
      knights("shock");
      break;
    }
    case 14: { // MEDIUM GOLDEN — THE CROWD: 8+ Hussites (2.98D) crowd
      // Raka's wagon, pointing at the dam + pond; Tommy shrugs beside him.
      if (rakaHere) raka(cam, t, f, out, "grin", rk.x, rk.z, 2900, rk.y, 1);
      hussites(HUSSITE_S14, ["smile", "shock", "smile", "shock"]);
      if (tommyHere) tommy(cam, t, f, out, "smile", tm.x, tm.z, 2950, tm.y);
      knights("shock");
      break;
    }
    case 15: { // MACRO — MECHANISM: hero wagon BIG (world.ts orbit);
      // crew crossbow + flail at the loophole; houfnice flashes (world.ts).
      crossbowFx(f, out, -0.5, 1.3, 3.2);
      flailFx(f, out, 0.8, 1.3, 5.7);
      break;
    }
    case 16: { // ANALOGY — TRUCK (world.ts): no characters.
      break;
    }
    case 17: { // WIDE GOLDEN — AFTERMATH: wagon train + village (world.ts).
      // No characters in frame — the wagons carry the shot.
      break;
    }
    case 18: { // FINALE golden — RAKA from BEHIND (full back, head not
      // turned) gazing at the dam + sunset; TOMMY beside him, also behind;
      // CTA VOICE (no UI).
      if (rakaHere) raka(cam, t, f, out, f < SUBSCRIBE ? "neutral" : "smile", rk.x, rk.z, 2900, rk.y, undefined, false, { look: 0 });
      if (tommyHere) tommy(cam, t, f, out, f < SUBSCRIBE ? "neutral" : "smile", tm.x, tm.z, 2950, tm.y, undefined, false, { look: 0 });
      break;
    }
    default: break;
  }
  return out;
};

export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
