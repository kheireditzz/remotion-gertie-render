// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for Video 101.
// TOMMY (channel main, 40s: KHAKI FEDORA + warm olive field jacket + rust
// scarf wrap + cream shirt + leather boots, voice Briggs) + RAKA (story
// protagonist, teen: NAVY suit + burgundy tie + quiff hair, voice Absorbed Paintbox)
// + the SEXTON (gravedigger, dark coat + cap + moustache + shovel) +
// GUTSMUTH (1822, beard + apron, sitting in his coffin eating soup) + 8
// MOURNERS in black Victorian mourning dress (whole people, heads bowed).
// Fx cards: brass bell (held up in the hook), hand bell (S12), shovel
// (digging, S10-S11), soup bowl (Gutsmuth, S6), boxing gloves (S12,
// Tommy shadow-boxes), doorbell string pull (S13).
// Cards live on the NOINK layer so the world ink pass never outlines their quads.
// DIALOG (Kondo 7 Des 2026 — DUO WAJIB + DEBAT): RAKA speaks (Absorbed Paintbox) in S2
// ("Tommy, they tied a string..."), S7 (Karnice) and S9 ("It rang, Tommy.
// But never for the living..."); TOMMY speaks (Briggs) in S3 ("Come on,
// Raka. A doorbell for the dead?") and S8 ("Fine. But did the bell ever
// actually ring — for a living man?"). Lip-sync 4.2 Hz via talkAt() — the
// mouth is OPEN only while that character talks, CLOSED otherwise (toon.ts
// talk opt). RAKA states the surprising fact, TOMMY doubts and demands
// proof, the debate drives the mechanism explanation, the evidence decides.
// 2.98D v2 (Kondo 6 Des 2026 ~16:30 WIB, DISETUJUI): every character draw is
// wrapped in apply298 v2 (toon.ts) and the pool key carries `|298`.
// TOMMY v3 (fedora khaki + olive jacket + rust scarf) + RAKA v2 (quiff +
// navy suit + burgundy tie) merged into toon.ts (refs: character-utama-tommy
// + character-baru-remaja-jas).
// KUALITAS REFERENSI — VIDEO ES PUTER: characters are BIG in frame
// (medium/close-up dominant, 60-70% of frame height) — the cameras in
// story.ts sit close for that; the cast here keeps everyone whole and
// readable at those distances. Wajah besar, ekspresi JELAS (tegas/kaget/
// ragu/senyum).
// SKILL stickman-aksi-benda: benda tidak pernah melayang tanpa tangan —
// titik kontak kelihatan (RAKA holds the brass bell / the hand bell; the
// SEXTON holds the shovel; GUTSMUTH holds the soup bowl; TOMMY's gloves
// are on his hands). Nobody sits except GUTSMUTH (in his coffin, mode
// "sit" — natural human pose, facing the camera). No text on screen
// anywhere.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, bodyBack, townsfolk, fxShadow, fxContact, apply298,
  Outfit, Expr, FrontOpts, SideOpts, BackOpts, mix,
  TOMMY_MAIN, RAKA,
} from "./toon";
import {
  FPS, D0, SHOTS, smooth, clamp01, V3,
  HOOK_END, TODAY, CTA,
  CAMP, TABLE_POS, CHAIR_POS, TENT_POS, CALENDAR_POS, SURFACE, TEXAS, MOUTH,
  TOMMY_HOME, RAKA_HOME, HERO_GRAVE, BELL_POLE, CUTAWAY_POS, GUTSMUTH_POS,
  VESTER_POS, KARNICE_POS, HUT_POS, CHURCH_POS,
  tommyAt, rakaAt, sextonAt, gutsmuthAt,
  tommyVisible, rakaVisible, sextonVisible, gutsmuthVisible,
  digAt, handBellAt, bellSwingAt, flagPopAt, climbAt,
  talkAt, rakaTalking, tommyTalking,
  crowdAt_pos, crowdCard, crowdSide, crowdPirate, CROWD_N,
  THEY_W, BELL_W, TOMMY_W, GRAVE_W, RAKA_W, THAT_W, LADDER_W, OUT_W,
  GUTSMUTH_W, WORKED_W, VESTER_W, FACE_W, KARNICE_W, FLAG_W, RANG_W,
  FINE_W, MAN_W, BELL_RANG_W, STRING_W, LUCKILY_W, UNLUCKILY_W, ALIVE_W,
  SAVED_W, ROUND_W, DOORBELL_W, GONE_W, SILENT_W, SUBSCRIBE, SHARE_LAST,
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
/** TOMMY (channel main, v3 DISETUJUI Kondo 7 Des 2026 ~23:07 WIB): KHAKI
 *  FEDORA + warm olive field jacket + rust scarf wrap + cream shirt +
 *  leather boots. Ref: character-utama-tommy/toon-tommy.ts (TOMMY_MAIN). */
const TOMMY_O: Outfit = TOMMY_MAIN;
/** RAKA (story protagonist, v2): teen in NAVY suit + burgundy tie +
 *  quiff hair. Ref: character-baru-remaja-jas/toon-raka.ts (RAKA). */
const RAKA_O: Outfit = RAKA;
/** SEXTON (gravedigger): dark coat + cap + moustache + shovel.
 *  Ref: gravedigger.webp. */
const SEXTON_O: Outfit = { jacket: "#2a2a30", pants: "#23232a", boots: "#1a1a1a", hat: "cap", cap: "#3a3a40", hair: "#3a2a1a", skin: "#e8c4a0", moustache: "#3a2a1a", buttons: "#8a8a84" };
/** GUTSMUTH (1822, German doctor): grey beard + apron over a shirt,
 *  sitting in his coffin eating soup. */
const GUTSMUTH_O: Outfit = { jacket: "#5a4a3a", pants: "#3a3a42", boots: "#2a2018", hat: "hair", hair: "#8a8a84", skin: "#f5c9a0", moustache: "#8a8a84", buttons: "#c8a24a" };
/** MOURNER (Victorian mourning dress, black): men wear a bowler, women a
 *  bonnet + long black dress. */
const mournerO = (k: number): Outfit => {
  const skin = ["#ffe2c2", "#f5c9a0", "#ecd0b6", "#c99067"][k % 4];
  return k % 2
    ? { jacket: "#14141a", pants: "#14141a", boots: "#14141a", hat: "bonnet", hair: "#1a1a1a", skin, dress: "#14141a" }
    : { jacket: "#1a1a20", pants: "#1a1a20", boots: "#14141a", hat: "bowler", hair: "#1a1a1a", skin };
};

const SWAPS_TOMMY = [TOMMY_W / FPS, RAKA_W / FPS, FINE_W / FPS, SUBSCRIBE / FPS];
const SWAPS_RAKA = [TOMMY_W / FPS, RAKA_W / FPS, KARNICE_W / FPS, BELL_RANG_W / FPS, SUBSCRIBE / FPS];
const SWAPS_SEXTON = [BELL_RANG_W / FPS, LUCKILY_W / FPS];
const SWAPS_GUTSMUTH = [GUTSMUTH_W / FPS];

/** TOMMY, front-facing unless bo is given (v2: BACK view — badan menghadap
 *  timur, kepala menoleh 3/4 bila bo.look > 0). `wave` = lengan kanan
 *  terangkat (S5: pointing at the coffin; S12: shadow-boxing glove up).
 *  `talk` = quantized lip-sync amount (Briggs S3 f383-484, S8 f1143-1235). */
const tommy = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, z: number, i = 2900, yOff = 0, wave?: number, bo?: Partial<BackOpts>) => {
  const talk = tommyTalking(f) ? talkQ(f) : 0;
  const fo: FrontOpts = { mode: "stand", expr, blink: lidAt(t, i, SWAPS_TOMMY), phase: fq(f) / 66.7 + 1.11, talk, ...(wave !== undefined ? { wave } : {}) };
  const so: SideOpts = { mode: "stand", talk };
  const bOpts: BackOpts = { mode: "stand", expr, blink: lidAt(t, i, SWAPS_TOMMY), phase: fq(f) / 66.7 + 1.11, talk: 0, ...bo };
  out.places.push(person(cam, { i, o: TOMMY_O, okey: "tommy" }, x, yOff, z, { side: false, mirror: false, back: bo !== undefined }, fo, so, bOpts));
  blob(out, x, yOff, z);
};
/** RAKA, front-facing. `wave` = lengan kanan terangkat (S1: holding the
 *  bell up; S5: pointing at the safety coffin; S12: ringing the hand bell).
 *  `talk` = quantized lip-sync amount (Absorbed Paintbox S2 f263-380, S7 f1005-1140,
 *  S9 f1238-1401). */
const raka = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, z: number, i = 2950, yOff = 0, wave?: number) => {
  const talk = rakaTalking(f) ? talkQ(f) : 0;
  const fo: FrontOpts = { mode: "stand", expr, blink: lidAt(t, i, SWAPS_RAKA), phase: fq(f) / 66.7 + 2.22, talk, ...(wave !== undefined ? { wave } : {}) };
  const so: SideOpts = { mode: "stand", talk };
  out.places.push(person(cam, { i, o: RAKA_O, okey: "raka" }, x, yOff, z, { side: false, mirror: false }, fo, so));
  blob(out, x, yOff, z);
};
/** SEXTON, front-facing, holding his shovel (the shovel fx card is placed
 *  at his hand by the caller). `dig` = shovel angle from digAt(f). */
const sexton = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, z: number, i = 2960, yOff = 0, wave?: number) => {
  const fo: FrontOpts = { mode: "stand", expr, blink: lidAt(t, i, SWAPS_SEXTON), phase: fq(f) / 66.7 + 3.33, talk: 0, ...(wave !== undefined ? { wave } : {}) };
  const so: SideOpts = { mode: "stand", talk: 0 };
  out.places.push(person(cam, { i, o: SEXTON_O, okey: "sexton" }, x, yOff, z, { side: false, mirror: false }, fo, so));
  blob(out, x, yOff, z);
};
/** GUTSMUTH, SITTING in his coffin (mode "sit" — natural human pose),
 *  eating soup (the soup bowl fx card sits at his hands). */
const gutsmuth = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, y: number, z: number, i = 2970) => {
  const fo: FrontOpts = { mode: "sit", expr, blink: lidAt(t, i, SWAPS_GUTSMUTH), phase: fq(f) / 66.7 + 4.44, talk: 0 };
  const so: SideOpts = { mode: "stand", talk: 0 };
  out.places.push(person(cam, { i, o: GUTSMUTH_O, okey: "gutsmuth" }, x, y, z, { side: false, mirror: false }, fo, so));
};
/** one mourner: fixed blink 0 + fixed phase so the texture pool stays
 *  stable across frames (no per-frame redraw churn). All whole, all
 *  standing with heads bowed slightly (headTilt). */
const mourner = (cam: CamInfo, f: number, out: Stage, k: number, x: number, z: number, expr: Expr, yOff = 0) => {
  const i = 3000 + k;
  const side = k % 4 === 1;
  const mirror = side && x < 0;
  out.places.push(person(cam, { i, o: mournerO(k), okey: `mourner${k % 2}` }, x, yOff, z, { side, mirror, back: false },
    { mode: "stand", expr, blink: 0, phase: 1.11 + (k % 7) * 0.37, talk: 0, headTilt: 0.12 }, { mode: "stand", talk: 0 },
    { mode: "stand", expr, blink: 0, phase: 1.11 + (k % 7) * 0.37, look: 0 }, 0.95 + (k % 3) * 0.03));
  if (yOff === 0) blob(out, x, 0, z, 0.95);
};

// ---------------- fx cards ----------------
/** the brass bell RAKA holds up in the hook (S1): classic bell profile
 *  with a clapper, hanging from his raised right hand. */
const bellHeldFx = (f: number, out: Stage, x: number, y: number, z: number) => {
  void f;
  out.fx.push({
    key: "bellheld", cw: 200, ch: 240,
    draw: (p) => {
      const g = p.g;
      g.save();
      // bell body: dome + skirt (brass gradient — deep gold, not pale:
      // the v1 gradient read as a washed-out lampshade in the hook still)
      // (no handle loop — v1's loop floated detached above the bell)
      const gr = g.createLinearGradient(40, 40, 160, 200);
      gr.addColorStop(0, "#e8c45a"); gr.addColorStop(0.5, "#c89a2e"); gr.addColorStop(1, "#8a6a1a");
      g.fillStyle = gr;
      g.beginPath();
      g.moveTo(100, 44);
      g.quadraticCurveTo(140, 60, 148, 120);
      g.quadraticCurveTo(152, 160, 168, 176);
      g.lineTo(32, 176);
      g.quadraticCurveTo(48, 160, 52, 120);
      g.quadraticCurveTo(60, 60, 100, 44);
      g.closePath(); g.fill();
      g.strokeStyle = "#241726"; g.lineWidth = 4; g.stroke();
      // rim line + clapper
      g.strokeStyle = "#8a6a2a"; g.lineWidth = 5;
      g.beginPath(); g.moveTo(32, 176); g.lineTo(168, 176); g.stroke();
      g.fillStyle = "#3a2a1a";
      g.beginPath(); g.arc(100, 196, 12, 0, Math.PI * 2); g.fill();
      g.restore();
    },
    x, y, z, w: 0.4, h: 0.48, soft: false,
  });
};
/** the small hand bell RAKA rings in S12 (golden): same bell, smaller,
 *  wobbling with handBellAt. */
const handBellFx = (f: number, out: Stage, x: number, y: number, z: number) => {
  const rot = handBellAt(f);
  out.fx.push({
    key: `handbell|${Math.round(rot * 20)}`, cw: 160, ch: 180,
    draw: (p) => {
      const g = p.g;
      g.save();
      g.strokeStyle = "#8a6a2a"; g.lineWidth = 5;
      g.beginPath(); g.arc(80, 22, 11, Math.PI, 0); g.stroke();
      const gr = g.createLinearGradient(30, 30, 130, 150);
      gr.addColorStop(0, "#f0d47a"); gr.addColorStop(0.5, "#d8b45a"); gr.addColorStop(1, "#a8822e");
      g.fillStyle = gr;
      g.beginPath();
      g.moveTo(80, 34);
      g.quadraticCurveTo(112, 48, 118, 96);
      g.quadraticCurveTo(122, 126, 134, 138);
      g.lineTo(26, 138);
      g.quadraticCurveTo(38, 126, 42, 96);
      g.quadraticCurveTo(48, 48, 80, 34);
      g.closePath(); g.fill();
      g.strokeStyle = "#241726"; g.lineWidth = 4; g.stroke();
      g.fillStyle = "#3a2a1a";
      g.beginPath(); g.arc(80, 152, 9, 0, Math.PI * 2); g.fill();
      g.restore();
    },
    x, y, z, w: 0.3, h: 0.34, rot, soft: false,
  });
};
/** the SEXTON's shovel (S10-S11 night): wooden handle + iron blade,
 *  angled by digAt(f) as he digs. */
const shovelFx = (f: number, out: Stage, x: number, y: number, z: number) => {
  const rot = digAt(f);
  out.fx.push({
    key: `shovel|${Math.round(rot * 10)}`, cw: 120, ch: 300,
    draw: (p) => {
      const g = p.g;
      g.save();
      // handle
      g.strokeStyle = "#7a5230"; g.lineWidth = 10; g.lineCap = "round";
      g.beginPath(); g.moveTo(60, 10); g.lineTo(60, 200); g.stroke();
      g.strokeStyle = "#3a2414"; g.lineWidth = 12;
      g.beginPath(); g.moveTo(60, 10); g.lineTo(60, 26); g.stroke();
      // blade
      const gr = g.createLinearGradient(30, 200, 90, 290);
      gr.addColorStop(0, "#5a5a62"); gr.addColorStop(1, "#2a2a30");
      g.fillStyle = gr;
      g.beginPath();
      g.moveTo(36, 200); g.lineTo(84, 200); g.lineTo(78, 272);
      g.quadraticCurveTo(60, 292, 42, 272);
      g.closePath(); g.fill();
      g.strokeStyle = "#14141a"; g.lineWidth = 3; g.stroke();
      g.restore();
    },
    x, y, z, w: 0.24, h: 0.6, rot, soft: false,
  });
};
/** GUTSMUTH's soup bowl (S6): white bowl + golden soup, at his hands. */
const soupBowlFx = (f: number, out: Stage, x: number, y: number, z: number) => {
  void f;
  out.fx.push({
    key: "soupbowl", cw: 160, ch: 120,
    draw: (p) => {
      const g = p.g;
      g.save();
      // bowl
      g.fillStyle = "#f4f1ea";
      g.beginPath(); g.ellipse(80, 70, 62, 34, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "#241726"; g.lineWidth = 4; g.stroke();
      // soup surface
      g.fillStyle = "#c8a24a";
      g.beginPath(); g.ellipse(80, 62, 52, 22, 0, 0, Math.PI * 2); g.fill();
      // steam curls
      g.strokeStyle = "rgba(244,241,234,0.85)"; g.lineWidth = 4; g.lineCap = "round";
      g.beginPath(); g.moveTo(60, 44); g.quadraticCurveTo(52, 28, 60, 12); g.stroke();
      g.beginPath(); g.moveTo(96, 44); g.quadraticCurveTo(104, 28, 96, 12); g.stroke();
      g.restore();
    },
    x, y, z, w: 0.32, h: 0.24, soft: false,
  });
};
/** TOMMY's boxing gloves (S12 golden): two red gloves up at his hands
 *  as he shadow-boxes. */
const boxingGlovesFx = (f: number, out: Stage, x: number, y: number, z: number) => {
  const bob = Math.sin(f * 0.4) * 0.05;
  out.fx.push({
    key: `gloves|${Math.round(bob * 20)}`, cw: 240, ch: 160,
    draw: (p) => {
      const g = p.g;
      g.save();
      for (const [gx, gy] of [[60, 80], [180, 70]] as const) {
        const gr = g.createRadialGradient(gx - 14, gy - 14, 4, gx, gy, 44);
        gr.addColorStop(0, "#e05858"); gr.addColorStop(1, "#a01828");
        g.fillStyle = gr;
        g.beginPath(); g.arc(gx, gy, 42, 0, Math.PI * 2); g.fill();
        g.strokeStyle = "#241726"; g.lineWidth = 4; g.stroke();
        // thumb + cuff
        g.fillStyle = "#c0353a";
        g.beginPath(); g.arc(gx - 26, gy + 18, 14, 0, Math.PI * 2); g.fill();
        g.fillStyle = "#f4f1ea";
        g.fillRect(gx - 30, gy + 34, 60, 14);
        g.strokeStyle = "#241726"; g.lineWidth = 3; g.strokeRect(gx - 30, gy + 34, 60, 14);
      }
      g.restore();
    },
    x, y: y + bob, z, w: 0.6, h: 0.4, soft: false,
  });
};
/** the doorbell string RAKA pulls (S13): a rope from his hand to the bell
 *  above the hut door. */
const doorStringFx = (f: number, out: Stage, x: number, y: number, z: number) => {
  void f;
  out.fx.push({
    key: "doorstring", cw: 200, ch: 160,
    draw: (p) => {
      const g = p.g;
      g.save();
      g.strokeStyle = "#a8885a"; g.lineWidth = 7; g.lineCap = "round";
      g.beginPath(); g.moveTo(20, 140); g.quadraticCurveTo(100, 90, 180, 20); g.stroke();
      // small bell at the top end
      const gr = g.createLinearGradient(160, 0, 200, 40);
      gr.addColorStop(0, "#f0d47a"); gr.addColorStop(1, "#a8822e");
      g.fillStyle = gr;
      g.beginPath();
      g.moveTo(180, 8); g.quadraticCurveTo(198, 16, 200, 34); g.lineTo(160, 34);
      g.quadraticCurveTo(162, 16, 180, 8);
      g.closePath(); g.fill();
      g.strokeStyle = "#241726"; g.lineWidth = 3; g.stroke();
      g.restore();
    },
    x, y, z, w: 0.5, h: 0.4, soft: false,
  });
};

export const stage = (id: number, t: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  LNAME = lightAt(f);
  findSun(cam, SUN);
  void smooth; void mix; void D0; void SHOTS; void easeOutBack;
  void HOOK_END; void TODAY; void CTA;
  void CAMP; void TABLE_POS; void CHAIR_POS; void TENT_POS; void CALENDAR_POS;
  void SURFACE; void TEXAS; void MOUTH; void TOMMY_HOME; void RAKA_HOME;
  void HERO_GRAVE; void BELL_POLE; void CUTAWAY_POS; void GUTSMUTH_POS;
  void VESTER_POS; void KARNICE_POS; void HUT_POS; void CHURCH_POS;
  void THEY_W; void BELL_W; void TOMMY_W; void GRAVE_W; void RAKA_W;
  void THAT_W; void LADDER_W; void OUT_W; void GUTSMUTH_W; void WORKED_W;
  void VESTER_W; void FACE_W; void KARNICE_W; void FLAG_W; void RANG_W;
  void FINE_W; void MAN_W; void BELL_RANG_W; void STRING_W; void LUCKILY_W;
  void UNLUCKILY_W; void ALIVE_W; void SAVED_W; void ROUND_W; void DOORBELL_W;
  void GONE_W; void SILENT_W; void SUBSCRIBE; void SHARE_LAST;
  void bellSwingAt; void flagPopAt; void climbAt; void handBellAt;
  const tk = tommyAt(f), rk = rakaAt(f), sx = sextonAt(f), gm = gutsmuthAt(f);
  const tommyHere = tommyVisible(f), rakaHere = rakaVisible(f);
  const sextonHere = sextonVisible(f), gutsmuthHere = gutsmuthVisible(f);
  const mourners = (n: number, exprs: Expr[]) => {
    for (let k = 0; k < n; k++) {
      const [x, z] = crowdAt_pos(k);
      mourner(cam, f, out, k, x, z, exprs[k % exprs.length]);
    }
  };
  switch (id) {
    case 1: { // HOOK: LOW CU — RAKA BIG, holding the BRASS BELL up high
      // (wave=1 raises his right arm; the bell card hangs from that hand).
      if (rakaHere) raka(cam, t, f, out, f < 47 ? "grin" : "neutral", rk.x, rk.z, 2950, rk.y, 1);
      bellHeldFx(f, out, rk.x + 0.37, 1.02, rk.z + 0.3);
      mourners(3, ["neutral", "neutral", "neutral"]);
      break;
    }
    case 2: { // MEDIUM 3/4 — TOMMY + RAKA on the cemetery path, mourners
      // in black behind, church + tower in the background.
      if (tommyHere) tommy(cam, t, f, out, "neutral", tk.x, tk.z, 2900, tk.y);
      if (rakaHere) raka(cam, t, f, out, "neutral", rk.x, rk.z, 2950, rk.y);
      mourners(8, ["neutral", "neutral", "neutral", "neutral"]);
      break;
    }
    case 3: { // MEDIUM TWO-SHOT debate — RAKA states the fact (lip-sync,
      // says "Tommy"), TOMMY listens skeptical.
      if (rakaHere) raka(cam, t, f, out, "grin", rk.x, rk.z, 2950, rk.y, 0.7);
      if (tommyHere) tommy(cam, t, f, out, "nervous", tk.x, tk.z, 2900, tk.y);
      break;
    }
    case 4: { // MEDIUM TWO-SHOT debate — TOMMY doubts (lip-sync, says
      // "Raka"), RAKA listens.
      if (tommyHere) tommy(cam, t, f, out, "nervous", tk.x, tk.z, 2900, tk.y, 0.6);
      if (rakaHere) raka(cam, t, f, out, "smile", rk.x, rk.z, 2950, rk.y);
      break;
    }
    case 5: { // CUTAWAY — the safety coffin OPEN (3D: bell + pipe +
      // ladder inside); RAKA points at it, TOMMY beside him.
      if (rakaHere) raka(cam, t, f, out, "neutral", rk.x, rk.z, 2950, rk.y, 0.7);
      if (tommyHere) tommy(cam, t, f, out, "neutral", tk.x, tk.z, 2900, tk.y);
      break;
    }
    case 6: { // CROSS-SECTION — GUTSMUTH sitting in his coffin eating
      // soup (bowl card at his hands); TOMMY + RAKA look at the cutaway.
      if (gutsmuthHere) gutsmuth(cam, t, f, out, "smile", gm.x, gm.y, gm.z, 2970);
      soupBowlFx(f, out, gm.x + 0.1, gm.y + 0.75, gm.z + 0.3);
      if (tommyHere) tommy(cam, t, f, out, "grin", tk.x, tk.z, 2900, tk.y);
      if (rakaHere) raka(cam, t, f, out, "grin", rk.x, rk.z, 2950, rk.y);
      break;
    }
    case 7: { // VESTER ladder — RAKA CLIMBS out of the coffin (y -0.6 ->
      // 0.9 over the shot); TOMMY watches, impressed.
      if (rakaHere) raka(cam, t, f, out, "grin", rk.x, rk.z, 2950, rk.y);
      if (tommyHere) tommy(cam, t, f, out, "smile", tk.x, tk.z, 2900, tk.y);
      break;
    }
    case 8: { // KARNICE set — glass ball + FLAG POPS UP (3D, f1106) +
      // bell rings; RAKA excited (lip-sync), TOMMY skeptical.
      if (rakaHere) raka(cam, t, f, out, "grin", rk.x, rk.z, 2950, rk.y, 0.7);
      if (tommyHere) tommy(cam, t, f, out, "nervous", tk.x, tk.z, 2900, tk.y);
      break;
    }
    case 9: { // MEDIUM TWO-SHOT — TOMMY challenges (lip-sync): did the
      // bell ever ring for a living man? RAKA answers (lip-sync).
      if (tommyHere) tommy(cam, t, f, out, "stern", tk.x, tk.z, 2900, tk.y);
      if (rakaHere) raka(cam, t, f, out, f < 1238 ? "neutral" : "grin", rk.x, rk.z, 2950, rk.y);
      break;
    }
    case 10: { // NIGHT WIDE — the bell RINGS (3D swing), the SEXTON digs
      // at the hero grave by lantern; TOMMY + RAKA watch.
      if (sextonHere) sexton(cam, t, f, out, "stern", sx.x, sx.z, 2960, sx.y);
      shovelFx(f, out, sx.x + 0.3, 0.55, sx.z + 0.3);
      if (tommyHere) tommy(cam, t, f, out, "shock", tk.x, tk.z, 2900, tk.y);
      if (rakaHere) raka(cam, t, f, out, "shock", rk.x, rk.z, 2950, rk.y);
      mourners(3, ["shock", "shock", "shock"]);
      break;
    }
    case 11: { // NIGHT CLOSE — SEXTON opens the coffin, shakes his head:
      // nobody alive. (Luckily... Unluckily.)
      if (sextonHere) sexton(cam, t, f, out, f < 1456 ? "neutral" : "nervous", sx.x, sx.z, 2960, sx.y);
      shovelFx(f, out, sx.x + 0.3, 0.55, sx.z + 0.3);
      if (tommyHere) tommy(cam, t, f, out, "nervous", tk.x, tk.z, 2900, tk.y);
      if (rakaHere) raka(cam, t, f, out, f < 1456 ? "smile" : "nervous", rk.x, rk.z, 2950, rk.y);
      break;
    }
    case 12: { // GOLDEN CU — RAKA rings a hand bell, TOMMY SHADOW-BOXES
      // (boxing analogy: saved by the bell = boxing).
      if (rakaHere) raka(cam, t, f, out, "grin", rk.x, rk.z, 2950, rk.y, 0.8);
      handBellFx(f, out, rk.x + 0.37, 1.02, rk.z + 0.3);
      if (tommyHere) tommy(cam, t, f, out, "grin", tk.x, tk.z, 2900, tk.y, 0.8);
      boxingGlovesFx(f, out, tk.x + 0.1, 1.05, tk.z + 0.3);
      break;
    }
    case 13: { // GOLDEN HUT DOOR — doorbell analogy: RAKA pulls the
      // string, TOMMY at the door, SEXTON answers from inside.
      if (rakaHere) raka(cam, t, f, out, "smile", rk.x, rk.z, 2950, rk.y, 0.7);
      doorStringFx(f, out, rk.x + 0.2, 1.0, rk.z + 0.3);
      if (tommyHere) tommy(cam, t, f, out, "neutral", tk.x, tk.z, 2900, tk.y);
      if (sextonHere) sexton(cam, t, f, out, "neutral", sx.x, sx.z, 2960, sx.y);
      break;
    }
    case 14: { // FINALE golden CU — RAKA + TOMMY at the hero grave, the
      // bell SILENT on its pole behind them; CTA VOICE (no UI).
      if (rakaHere) raka(cam, t, f, out, f < SUBSCRIBE ? "smile" : "grin", rk.x, rk.z, 2950, rk.y);
      if (tommyHere) tommy(cam, t, f, out, f < SUBSCRIBE ? "neutral" : "smile", tk.x, tk.z, 2900, tk.y);
      mourners(4, ["neutral", "neutral", "neutral", "neutral"]);
      break;
    }
    default: break;
  }
  return out;
};

export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
