// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for Video 97.
// CAPTAIN ROOK (fictional pirate captain, 40s: black TRICORN + red coat +
// white shirt + belt + sword) + MOLLY (first mate, 30s: red bandana + striped
// shirt + brown vest) + BLACK BARTY (black coat + tricorn, S12 only) + a
// PIRATE CREW of 6 + a MERCHANT CREW of 6 (whole people, loading cannons,
// ducking, raising hands in surrender).
// Fx cards: chain shot (spinning, two balls + chain), round shot (flying
// ball), bar shot (spinning), grape burst (fan of small balls), langrage
// scatter (nails + scrap), muzzle flash + smoke, hull hole + splinters,
// torn sail, white flag of surrender, Jolly Roger on the captured merchant,
// spyglass, the five shot types held up (S13), splash (fallen mast, S9).
// Cards live on the NOINK layer so the world ink pass never outlines their quads.
// DIALOG (Kondo 6 Des 2026 ~14:15 WIB): MOLLY speaks with her own voice
// (Aria); lip-sync 4.2 Hz via talkAt() — the mouth is OPEN only while she
// talks, CLOSED otherwise (toon.ts talk opt). ROOK has no dialog.
// 2.98D v2 (Kondo 6 Des 2026 ~16:30 WIB, DISETUJUI): every character draw is
// wrapped in apply298 v2 (toon.ts) and the pool key carries `|298`.
// TRICORN hat added to toon.ts for this video (ref tricorn-hat.jpg).
// KUALITAS REFERENSI — VIDEO ES PUTER: characters are BIG in frame
// (medium/close-up dominant, 60-70% of frame height) — the cameras in story.ts
// sit close for that; the cast here keeps everyone whole and readable at
// those distances. Wajah besar, ekspresi JELAS (tegas/kaget/panik/senyum).
// SKILL stickman-aksi-benda: benda tidak pernah melayang tanpa tangan —
// titik kontak kelihatan (ROOK holds the chain shot / the two shots in S13;
// the crew loads the cannons). Nobody sits in this video (all standing),
// so the sitting rule (Kondo 6 Des 2026 ~17:54 WIB) applies only as:
// S14 ROOK stands with his BACK to the camera (full back, head not turned).
// No text on screen anywhere (the Union Jack / Jolly Roger are flags, not
// captions).
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, bodyBack, townsfolk, fxShadow, fxContact, apply298,
  Outfit, Expr, FrontOpts, SideOpts, BackOpts, mix,
} from "./toon";
import {
  FPS, D0, SHOTS, smooth, clamp01, V3,
  HOOK_END, TODAY, CTA,
  CAMP, TABLE_POS, CHAIR_POS, TENT_POS, CALENDAR_POS, SURFACE, TEXAS, MOUTH,
  ROOK_HOME, MOLLY_HOME, BARTY_HOME, PIRATE_POS, MERCHANT_POS, MERCHANT_MAST,
  WARSHIP_POS, CANNON_EAST, CANNON_WEST, PYRAMID_POS, LANGRAGE_POS,
  rookAt, mollyAt, bartyAt,
  rookVisible, mollyVisible, bartyVisible, bartyFallen,
  chainShotAt, roundShotAt, barShotAt, grapeBurstAt, langrageAt, warshipBurstAt,
  whiteFlagAt, capturedAt, fireAt, neonAt, flashAt, mastFallAt, mastTiltAt, sailTornAt,
  talkAt, mollyTalking,
  crowdAt_pos, crowdCard, crowdSide, crowdPirate, CROWD_N,
  ONE_W, WOOD_W, MEET_W, NOTHING_W, LEVEL1_W, HULLS_W, LEVEL2_W, SCISSORS_W,
  LEVEL3_W, UP_W, LEVEL4_W, CLEAR_W, LEVEL5_W, DEADLY_W, MOLLY_W, BACK_W,
  FIRES_W, WATER_W, LUCKILY_W, NOW_W, THINK_W, JOB_W, WORKED_W, WARSHIP_W,
  DEADLIEST_W, HAND_W, NEXT_W, SUBSCRIBE, SHARE_LAST,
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
/** CAPTAIN ROOK (fictional pirate captain, 40s): BLACK TRICORN + RED coat +
 *  white shirt + brown belt + sword (toon.ts "sword" draws the cutlass at
 *  his hip). Ref: tricorn-hat.jpg (MET DP834134, 18th-c. engraving). */
const ROOK_O: Outfit = { jacket: "#a01828", pants: "#3a2a1a", boots: "#2a2018", hat: "tricorn", hair: "#2a1a10", skin: "#f5c9a0", belt: "#5a3a1a", buttons: "#e8c45a", sword: true, moustache: "#2a1a10" };
/** MOLLY (first mate, 30s): RED bandana (drawn as a red "cap" — the closest
 *  toon hat to a tied bandana) + striped shirt + brown vest + dark trousers. */
const MOLLY_O: Outfit = { jacket: "#5a3a22", pants: "#2a2a30", boots: "#5a3b2a", hat: "cap", cap: "#c0353a", hair: "#3a2418", skin: "#ecd0b6" };
/** BLACK BARTY (1722, fictionalised): BLACK coat + black tricorn + black
 *  boots — the most feared pirate of his day, in black from head to toe. */
const BARTY_O: Outfit = { jacket: "#1a1a20", pants: "#1a1a20", boots: "#14141a", hat: "tricorn", hair: "#14141a", skin: "#e8c4a0", belt: "#3a2a1a", sword: true };

const SWAPS_ROOK = [HOOK_END / FPS, MEET_W / FPS, LEVEL1_W / FPS, LEVEL2_W / FPS, LEVEL3_W / FPS, LEVEL4_W / FPS, LEVEL5_W / FPS, MOLLY_W / FPS, FIRES_W / FPS, LUCKILY_W / FPS, THINK_W / FPS, WORKED_W / FPS, DEADLIEST_W / FPS, NEXT_W / FPS, SUBSCRIBE / FPS];
const SWAPS_MOLLY = [MOLLY_W / FPS, BACK_W / FPS];
const SWAPS_BARTY = [WORKED_W / FPS, WARSHIP_W / FPS];

/** ROOK, front-facing unless bo is given (v2: BACK view — badan menghadap
 *  timur (ke kapal dagang), kepala menoleh 3/4 bila bo.look > 0). `wave` =
 *  lengan kanan terangkat (S1: mengangkat chain shot; S13: memegang dua
 *  peluru). `talk` = quantized lip-sync amount (ROOK never talks: always 0). */
const rook = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, z: number, i = 2900, yOff = 0, wave?: number, bo?: Partial<BackOpts>) => {
  const fo: FrontOpts = { mode: "stand", expr, blink: lidAt(t, i, SWAPS_ROOK), phase: fq(f) / 66.7 + 1.11, talk: 0, ...(wave !== undefined ? { wave } : {}) };
  const so: SideOpts = { mode: "stand", talk: 0 };
  const bOpts: BackOpts = { mode: "stand", expr, blink: lidAt(t, i, SWAPS_ROOK), phase: fq(f) / 66.7 + 1.11, talk: 0, ...bo };
  out.places.push(person(cam, { i, o: ROOK_O, okey: "rook" }, x, yOff, z, { side: false, mirror: false, back: bo !== undefined }, fo, so, bOpts));
  blob(out, x, yOff, z);
};
/** MOLLY, front-facing. `talk` = quantized lip-sync amount (0 = mouth closed). */
const molly = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, z: number, i = 2950, yOff = 0, wave?: number) => {
  const talk = mollyTalking(f) ? talkQ(f) : 0;
  const fo: FrontOpts = { mode: "stand", expr, blink: lidAt(t, i, SWAPS_MOLLY), phase: fq(f) / 66.7 + 2.22, talk, ...(wave !== undefined ? { wave } : {}) };
  const so: SideOpts = { mode: "stand", talk };
  out.places.push(person(cam, { i, o: MOLLY_O, okey: "molly" }, x, yOff, z, { side: false, mirror: false }, fo, so));
  blob(out, x, yOff, z);
};
/** BLACK BARTY, front-facing, defiant (S12b only). When the grapeshot hits
 *  (f1692) he TOPPLES sideways: the card rolls 1.35 rad over 12 f (the mesh
 *  rotates about its soles, so the head lands on the deck to the west) and
 *  his expression turns "pained". v2 lesson: mode "fall" alone reads as
 *  CHEERING (torso stays upright, arms up, grin) — the roll is what makes
 *  the fall read. He stays visible lying on the deck until the shot ends
 *  (v1: he vanished at f1700 and left 2 s of empty deck). */
const barty = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, z: number, i = 2960, yOff = 0) => {
  const fallen = bartyFallen(f);
  const roll = fallen ? -smooth((f - 1692) / 12) * 1.35 : 0; // NEGATIVE: the head lands EAST (centre-frame); +1.35 put it at the west edge, cut off (stills v6)
  const fo: FrontOpts = { mode: "stand", expr: fallen ? "pained" : expr, blink: lidAt(t, i, SWAPS_BARTY), phase: fq(f) / 66.7 + 3.33, talk: 0 };
  const so: SideOpts = { mode: "stand", talk: 0 };
  out.places.push(person(cam, { i, o: BARTY_O, okey: "barty" }, x, yOff, z, { side: false, mirror: false }, fo, so, undefined, 1, roll));
  blob(out, x, yOff, z);
};
/** one crew member: fixed blink 0 + fixed phase so the texture pool stays
 *  stable across frames (no per-frame redraw churn). Pirate crew face their
 *  cannons / the sea (front or profile); merchant crew face west toward the
 *  pirate ship (front view reads). All whole, all doing something. */
const crewMember = (cam: CamInfo, f: number, out: Stage, k: number, x: number, z: number, expr: Expr, wave?: number, yOff = 0) => {
  const i = 3000 + k;
  const pirate = crowdPirate(k);
  const side = k % 4 === 1;
  const mirror = side && x < 0;
  out.places.push(person(cam, { i, o: townsfolk(k % 12), okey: `crew${k % 12}` }, x, yOff, z, { side, mirror, back: false },
    { mode: "stand", expr, blink: 0, phase: 1.11 + (k % 7) * 0.37, talk: 0, ...(wave !== undefined ? { wave } : {}) }, { mode: "stand", talk: 0 },
    { mode: "stand", expr, blink: 0, phase: 1.11 + (k % 7) * 0.37, look: 0 }, 0.95 + (k % 3) * 0.03));
  if (yOff === 0) blob(out, x, 0, z, 0.95); // ducking crew hide behind the rail — no contact blob under the deck
};

// ---------------- fx cards ----------------
/** chain shot, spinning in flight (S4): two iron balls + chain links, drawn
 *  rotating with the card's `rot`. */
const chainShotFx = (f: number, out: Stage, x: number, y: number, z: number, rot: number) => {
  out.fx.push({
    key: `chainshot|${Math.round(rot * 4)}`, cw: 300, ch: 120,
    draw: (p) => {
      const g = p.g;
      g.save();
      // chain links (iron rings)
      g.strokeStyle = "#3a3a42"; g.lineWidth = 9;
      for (let i = 0; i < 5; i++) {
        g.beginPath(); g.ellipse(80 + i * 30, 60, 16, 10, 0, 0, Math.PI * 2); g.stroke();
      }
      // two iron balls
      for (const bx of [48, 252]) {
        const gr = g.createRadialGradient(bx - 12, 48, 4, bx, 60, 34);
        gr.addColorStop(0, "#6a6a72"); gr.addColorStop(1, "#2a2a30");
        g.fillStyle = gr; g.beginPath(); g.arc(bx, 60, 32, 0, Math.PI * 2); g.fill();
        g.strokeStyle = "#14141a"; g.lineWidth = 4; g.beginPath(); g.arc(bx, 60, 32, 0, Math.PI * 2); g.stroke();
      }
      g.restore();
    },
    x, y, z, w: 1.5, h: 0.6, rot, soft: false,
  });
};
/** the chain shot ROOK holds up in the hook (S1): same drawing, bigger,
 *  held at his raised right hand. */
const chainShotHeldFx = (f: number, out: Stage, x: number, y: number, z: number) => {
  void f;
  out.fx.push({
    key: "chainheld", cw: 300, ch: 160,
    draw: (p) => {
      const g = p.g;
      g.save();
      // chain hangs down in a loop from the raised hand
      g.strokeStyle = "#3a3a42"; g.lineWidth = 10;
      g.beginPath(); g.moveTo(150, 10); g.quadraticCurveTo(120, 70, 110, 96); g.stroke();
      g.beginPath(); g.moveTo(150, 10); g.quadraticCurveTo(180, 70, 190, 96); g.stroke();
      for (const [bx, by] of [[110, 118], [190, 118]] as const) {
        const gr = g.createRadialGradient(bx - 10, by - 12, 4, bx, by, 36);
        gr.addColorStop(0, "#6a6a72"); gr.addColorStop(1, "#2a2a30");
        g.fillStyle = gr; g.beginPath(); g.arc(bx, by, 34, 0, Math.PI * 2); g.fill();
        g.strokeStyle = "#14141a"; g.lineWidth = 4; g.beginPath(); g.arc(bx, by, 34, 0, Math.PI * 2); g.stroke();
      }
      g.restore();
    },
    x, y, z, w: 0.42, h: 0.28, soft: false,
  });
};
/** the spyglass (S2): brass tube in ROOK's raised hand, pointing east. */
const spyglassFx = (f: number, out: Stage, x: number, y: number, z: number) => {
  void f;
  out.fx.push({
    key: "spyglass", cw: 240, ch: 80,
    draw: (p) => {
      const g = p.g;
      g.save();
      g.fillStyle = "#c8a24a";
      g.beginPath(); g.moveTo(20, 28); g.lineTo(210, 18); g.lineTo(210, 52); g.lineTo(20, 62); g.closePath(); g.fill();
      g.strokeStyle = "#241726"; g.lineWidth = 4; g.stroke();
      g.fillStyle = "#8a6a2a"; g.fillRect(120, 22, 8, 34);
      g.fillStyle = "#2a4a6a"; g.beginPath(); g.arc(212, 35, 12, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "#241726"; g.lineWidth = 3; g.beginPath(); g.arc(212, 35, 12, 0, Math.PI * 2); g.stroke();
      g.restore();
    },
    x, y, z, w: 0.55, h: 0.18, rot: -0.25, soft: false,
  });
};
/** the flying round shot (S3): one solid iron ball, motion-blurred. */
const roundShotFx = (f: number, out: Stage, x: number, y: number, z: number) => {
  void f;
  out.fx.push({
    key: "roundshot", cw: 120, ch: 120,
    draw: (p) => {
      const g = p.g;
      g.save();
      g.strokeStyle = "rgba(58,58,66,0.5)"; g.lineWidth = 8;
      g.beginPath(); g.moveTo(8, 60); g.lineTo(52, 60); g.stroke();
      const gr = g.createRadialGradient(72, 48, 4, 84, 60, 36);
      gr.addColorStop(0, "#6a6a72"); gr.addColorStop(1, "#2a2a30");
      g.fillStyle = gr; g.beginPath(); g.arc(84, 60, 32, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "#14141a"; g.lineWidth = 4; g.beginPath(); g.arc(84, 60, 32, 0, Math.PI * 2); g.stroke();
      g.restore();
    },
    x, y, z, w: 0.5, h: 0.5, soft: false,
  });
};
/** the bar shot, spinning in flight (S5): two balls + solid iron bar. */
const barShotFx = (f: number, out: Stage, x: number, y: number, z: number, rot: number) => {
  out.fx.push({
    key: `barshot|${Math.round(rot * 4)}`, cw: 300, ch: 120,
    draw: (p) => {
      const g = p.g;
      g.save();
      g.fillStyle = "#3a3a42"; g.fillRect(80, 52, 140, 16);
      g.strokeStyle = "#14141a"; g.lineWidth = 3; g.strokeRect(80, 52, 140, 16);
      for (const bx of [48, 252]) {
        const gr = g.createRadialGradient(bx - 12, 48, 4, bx, 60, 34);
        gr.addColorStop(0, "#6a6a72"); gr.addColorStop(1, "#2a2a30");
        g.fillStyle = gr; g.beginPath(); g.arc(bx, 60, 32, 0, Math.PI * 2); g.fill();
        g.strokeStyle = "#14141a"; g.lineWidth = 4; g.beginPath(); g.arc(bx, 60, 32, 0, Math.PI * 2); g.stroke();
      }
      g.restore();
    },
    x, y, z, w: 1.6, h: 0.64, rot, soft: false,
  });
};
/** the grape burst (S6): a fan of small iron balls spraying from the muzzle. */
const grapeBurstFx = (f: number, out: Stage, x: number, y: number, z: number, u: number) => {
  void f;
  const spread = 0.5 + 3.5 * u;
  out.fx.push({
    key: `grape|${Math.round(u * 8)}`, cw: 400, ch: 300,
    draw: (p) => {
      const g = p.g;
      g.save();
      // muzzle smoke cone (soft, behind the balls)
      g.fillStyle = "rgba(220,220,215,0.35)";
      g.beginPath(); g.moveTo(10, 150); g.lineTo(390, 40); g.lineTo(390, 260); g.closePath(); g.fill();
      // the balls: a RANDOMIZED fan, denser near the muzzle (bigger + more,
      // so the "giant shotgun" reads at 10 m — stills v1 had 18 small dots,
      // stills v2 had a neat 8x3 grid that read as bubble-wrap)
      for (let i = 0; i < 24; i++) {
        const t = hh(i, 3), a = hh(i, 7) * 2 - 1;
        const bx = 60 + t * 300, by = 150 + a * 90 * (0.3 + 0.7 * t);
        const gr = g.createRadialGradient(bx - 6, by - 6, 1, bx, by, 20);
        gr.addColorStop(0, "#6a6a72"); gr.addColorStop(1, "#2a2a30");
        g.fillStyle = gr; g.beginPath(); g.arc(bx, by, 18, 0, Math.PI * 2); g.fill();
        g.strokeStyle = "#14141a"; g.lineWidth = 3; g.beginPath(); g.arc(bx, by, 18, 0, Math.PI * 2); g.stroke();
      }
      g.restore();
    },
    x, y, z, w: spread, h: spread * 0.75, soft: false,
  });
};
/** langrage scatter (S7): nails + scrap iron flying from the muzzle. */
const langrageFx = (f: number, out: Stage, x: number, y: number, z: number, u: number) => {
  void f;
  out.fx.push({
    key: `langrage|${Math.round(u * 6)}`, cw: 360, ch: 240,
    draw: (p) => {
      const g = p.g;
      g.save();
      for (let i = 0; i < 14; i++) {
        const t = (i % 7) / 6, a = ((i / 7) | 0) - 0.5;
        const bx = 40 + t * 300, by = 120 + a * 90 * t + (i % 3) * 12;
        g.strokeStyle = "#3a3a42"; g.lineWidth = 5; g.lineCap = "round";
        g.beginPath(); g.moveTo(bx - 10, by); g.lineTo(bx + 10, by + 4); g.stroke();
        g.fillStyle = "#2a2a30";
        g.beginPath(); g.arc(bx + 16, by + 10, 7, 0, Math.PI * 2); g.fill();
      }
      g.restore();
    },
    x, y, z, w: 2.2, h: 1.4, soft: false,
  });
};
/** muzzle flash (S3/S4/S5/S6/S7/S12): yellow-white star burst at the muzzle,
 *  3 frames only (flashAt). */
const muzzleFlashFx = (f: number, out: Stage, x: number, y: number, z: number) => {
  if (flashAt(f) <= 0) return;
  out.fx.push({
    key: `flash|${f}`, cw: 200, ch: 200,
    draw: (p) => {
      const g = p.g;
      g.save();
      const gr = g.createRadialGradient(100, 100, 4, 100, 100, 95);
      gr.addColorStop(0, "rgba(255,255,220,1)"); gr.addColorStop(0.4, "rgba(255,200,80,0.9)"); gr.addColorStop(1, "rgba(255,120,20,0)");
      g.fillStyle = gr;
      g.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2, r1 = 92, r2 = 30;
        g.lineTo(100 + Math.cos(a) * r1, 100 + Math.sin(a) * r1);
        g.lineTo(100 + Math.cos(a + Math.PI / 8) * r2, 100 + Math.sin(a + Math.PI / 8) * r2);
      }
      g.closePath(); g.fill();
      g.restore();
    },
    x, y, z, w: 1.1, h: 1.1, soft: false,
  });
};
/** cannon smoke (soft, lingers a few frames after each flash). */
const smokeFx = (f: number, out: Stage, x: number, y: number, z: number, t0: number) => {
  if (f < t0 || f >= t0 + 45) return;
  const u = (f - t0) / 45;
  out.fx.push({
    key: `smoke|${Math.round(u * 6)}`, cw: 200, ch: 160,
    draw: (p) => {
      const g = p.g;
      g.save();
      g.fillStyle = "rgba(225,225,220,0.55)";
      for (const [sx, sy, sr] of [[60, 90, 34], [100, 70, 42], [140, 96, 30], [80, 120, 26]] as const) {
        g.beginPath(); g.arc(sx, sy, sr, 0, Math.PI * 2); g.fill();
      }
      g.restore();
    },
    x: x + u * 0.8, y: y + u * 0.4, z, w: 1.0 + u * 0.8, h: 0.8 + u * 0.6, soft: true,
  });
};
/** the hole the round shot punches in the merchant hull (S3b onward) +
 *  wood splinters flying. */
const hullHoleFx = (f: number, out: Stage, x: number, y: number, z: number) => {
  void f;
  out.fx.push({
    key: "hullhole", cw: 240, ch: 180,
    draw: (p) => {
      const g = p.g;
      g.save();
      // jagged hole (dark) + splintered planks around it
      g.fillStyle = "#14100a";
      g.beginPath();
      g.moveTo(120, 30); g.lineTo(150, 60); g.lineTo(140, 100); g.lineTo(160, 130);
      g.lineTo(120, 160); g.lineTo(80, 140); g.lineTo(90, 100); g.lineTo(70, 60);
      g.closePath(); g.fill();
      g.strokeStyle = "#7a5230"; g.lineWidth = 6;
      for (const [sx, sy, ex, ey] of [[120, 30, 110, 8], [150, 60, 180, 40], [160, 130, 190, 150], [80, 140, 60, 168], [70, 60, 40, 50]] as const) {
        g.beginPath(); g.moveTo(sx, sy); g.lineTo(ex, ey); g.stroke();
      }
      // splinters in the air
      g.fillStyle = "#8a6a42";
      for (const [sx, sy] of [[40, 90], [200, 80], [60, 150], [190, 140]] as const) {
        g.save(); g.translate(sx, sy); g.rotate(0.6); g.fillRect(-14, -3, 28, 6); g.restore();
      }
      g.restore();
    },
    x, y, z, w: 1.2, h: 0.9, soft: false,
  });
};
/** the white flag of surrender (S10 onward) on the merchant fore mast. */
const whiteFlagFx = (f: number, out: Stage, x: number, y: number, z: number) => {
  void f;
  const wave = Math.sin(f * 0.2) * 0.08;
  out.fx.push({
    key: `whiteflag|${Math.round(wave * 20)}`, cw: 200, ch: 140,
    draw: (p) => {
      const g = p.g;
      g.save();
      g.fillStyle = "#f4f1ea";
      g.beginPath();
      g.moveTo(10, 10); g.quadraticCurveTo(100, 20, 190, 12);
      g.quadraticCurveTo(180, 70, 190, 128);
      g.quadraticCurveTo(100, 118, 10, 130);
      g.closePath(); g.fill();
      g.strokeStyle = "#241726"; g.lineWidth = 4; g.stroke();
      g.restore();
    },
    x, y, z, w: 1.3, h: 0.9, rot: wave, soft: false,
  });
};
/** the Jolly Roger on the CAPTURED merchant (S14): black flag + skull. */
const jollyRogerFx = (f: number, out: Stage, x: number, y: number, z: number) => {
  void f;
  out.fx.push({
    key: "jollycaptured", cw: 200, ch: 140,
    draw: (p) => {
      const g = p.g;
      g.save();
      g.fillStyle = "#1a1a1e";
      g.beginPath();
      g.moveTo(10, 10); g.quadraticCurveTo(100, 20, 190, 12);
      g.quadraticCurveTo(180, 70, 190, 128);
      g.quadraticCurveTo(100, 118, 10, 130);
      g.closePath(); g.fill();
      g.strokeStyle = "#241726"; g.lineWidth = 4; g.stroke();
      // skull + crossbones (white)
      g.fillStyle = "#f4f1ea";
      g.beginPath(); g.arc(100, 62, 26, 0, Math.PI * 2); g.fill();
      g.fillRect(88, 80, 24, 14);
      g.fillStyle = "#1a1a1e";
      g.beginPath(); g.arc(90, 60, 5, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(110, 60, 5, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "#f4f1ea"; g.lineWidth = 6;
      g.beginPath(); g.moveTo(60, 100); g.lineTo(140, 118); g.stroke();
      g.beginPath(); g.moveTo(140, 100); g.lineTo(60, 118); g.stroke();
      g.restore();
    },
    x, y, z, w: 1.4, h: 1.0, soft: false,
  });
};
/** the splash where the merchant mast falls (S9): white water bursting up. */
const splashFx = (f: number, out: Stage, x: number, y: number, z: number) => {
  if (f < 1230 || f >= 1290) return;
  const u = (f - 1230) / 60;
  out.fx.push({
    key: `splash|${Math.round(u * 6)}`, cw: 300, ch: 240,
    draw: (p) => {
      const g = p.g;
      g.save();
      g.fillStyle = "rgba(244,251,255,0.95)";
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI - Math.PI / 2;
        const dx = Math.cos(a) * 100, dy = Math.sin(a) * 120 * (0.6 + 0.4 * Math.sin(i * 2.3));
        g.beginPath(); g.ellipse(150 + dx, 200 + dy, 26, 40, a * 0.2, 0, Math.PI * 2); g.fill();
      }
      g.fillStyle = "rgba(244,251,255,0.8)";
      g.beginPath(); g.ellipse(150, 210, 140, 30, 0, 0, Math.PI * 2); g.fill();
      g.restore();
    },
    x, y, z, w: 4.5 + u, h: 3.6 + u * 0.8, soft: true,
  });
};
/** the two shots ROOK holds up in the callback (S13): round shot in the
 *  LEFT hanging hand (y 0.45) + chain shot up in the raised RIGHT hand
 *  (apex at (x+0.37, 1.16) — same geometry as the hook chain card). */
const shotsHeldFx = (f: number, out: Stage, x: number, y: number, z: number) => {
  void f; void y;
  // round shot (left hand, hanging at ~0.45 m)
  out.fx.push({
    key: "heldround", cw: 120, ch: 120,
    draw: (p) => {
      const g = p.g;
      g.save();
      const gr = g.createRadialGradient(48, 48, 4, 60, 60, 36);
      gr.addColorStop(0, "#6a6a72"); gr.addColorStop(1, "#2a2a30");
      g.fillStyle = gr; g.beginPath(); g.arc(60, 60, 34, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "#14141a"; g.lineWidth = 4; g.beginPath(); g.arc(60, 60, 34, 0, Math.PI * 2); g.stroke();
      g.restore();
    },
    x: x - 0.25, y: 0.45, z, w: 0.34, h: 0.34, soft: false,
  });
  // chain shot (right hand, raised — hanging V, same draw as the hook card)
  out.fx.push({
    key: "heldchain", cw: 300, ch: 160,
    draw: (p) => {
      const g = p.g;
      g.save();
      g.strokeStyle = "#3a3a42"; g.lineWidth = 10;
      g.beginPath(); g.moveTo(150, 10); g.quadraticCurveTo(120, 70, 110, 96); g.stroke();
      g.beginPath(); g.moveTo(150, 10); g.quadraticCurveTo(180, 70, 190, 96); g.stroke();
      for (const [bx, by] of [[110, 118], [190, 118]] as const) {
        const gr = g.createRadialGradient(bx - 10, by - 12, 4, bx, by, 36);
        gr.addColorStop(0, "#6a6a72"); gr.addColorStop(1, "#2a2a30");
        g.fillStyle = gr; g.beginPath(); g.arc(bx, by, 34, 0, Math.PI * 2); g.fill();
        g.strokeStyle = "#14141a"; g.lineWidth = 4; g.beginPath(); g.arc(bx, by, 34, 0, Math.PI * 2); g.stroke();
      }
      g.restore();
    },
    x: x + 0.37, y: 1.02, z, w: 0.42, h: 0.28, soft: false,
  });
};
/** warship grapeshot fan (S12): small balls spraying from the warship toward
 *  the pirate deck. */
const warshipBurstFx = (f: number, out: Stage, x: number, y: number, z: number, u: number) => {
  void f;
  out.fx.push({
    key: `warburst|${Math.round(u * 6)}`, cw: 400, ch: 300,
    draw: (p) => {
      const g = p.g;
      g.save();
      g.fillStyle = "rgba(220,220,215,0.35)";
      g.beginPath(); g.moveTo(10, 150); g.lineTo(390, 40); g.lineTo(390, 260); g.closePath(); g.fill();
      for (let i = 0; i < 16; i++) {
        const t = (i % 6) / 5, a = ((i / 6) | 0) / 3 - 1;
        const bx = 60 + t * 300, by = 150 + a * 90 * t;
        const gr = g.createRadialGradient(bx - 4, by - 4, 1, bx, by, 14);
        gr.addColorStop(0, "#6a6a72"); gr.addColorStop(1, "#2a2a30");
        g.fillStyle = gr; g.beginPath(); g.arc(bx, by, 12, 0, Math.PI * 2); g.fill();
        g.strokeStyle = "#14141a"; g.lineWidth = 2; g.beginPath(); g.arc(bx, by, 12, 0, Math.PI * 2); g.stroke();
      }
      g.restore();
    },
    x, y, z, w: 0.5 + 2.0 * u, h: (0.5 + 2.0 * u) * 0.75, soft: false,
  });
};

export const stage = (id: number, t: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  LNAME = lightAt(f);
  findSun(cam, SUN);
  void smooth; void mix; void D0; void SHOTS; void easeOutBack;
  void HOOK_END; void TODAY; void CTA;
  void CAMP; void TABLE_POS; void CHAIR_POS; void TENT_POS; void CALENDAR_POS;
  void SURFACE; void TEXAS; void MOUTH; void ROOK_HOME; void MOLLY_HOME;
  void BARTY_HOME; void PIRATE_POS; void MERCHANT_POS; void MERCHANT_MAST;
  void WARSHIP_POS; void CANNON_EAST; void CANNON_WEST; void PYRAMID_POS;
  void LANGRAGE_POS;
  void ONE_W; void WOOD_W; void MEET_W; void NOTHING_W; void LEVEL1_W;
  void HULLS_W; void LEVEL2_W; void SCISSORS_W; void LEVEL3_W; void UP_W;
  void LEVEL4_W; void CLEAR_W; void LEVEL5_W; void DEADLY_W; void MOLLY_W;
  void BACK_W; void FIRES_W; void WATER_W; void LUCKILY_W; void NOW_W;
  void THINK_W; void JOB_W; void WORKED_W; void WARSHIP_W; void DEADLIEST_W;
  void HAND_W; void NEXT_W; void SUBSCRIBE; void SHARE_LAST;
  void neonAt; void mastTiltAt; void sailTornAt;
  const rk = rookAt(f), ml = mollyAt(f), bt = bartyAt(f);
  const rookHere = rookVisible(f), mollyHere = mollyVisible(f), bartyHere = bartyVisible(f);
  const pirateCrew = (n: number, exprs: Expr[], waveK = -1) => {
    for (let k = 0; k < n; k++) {
      const [x, z] = crowdAt_pos(k);
      crewMember(cam, f, out, k, x, z, exprs[k % exprs.length], k === waveK ? 0.8 : undefined);
    }
  };
  const merchantCrew = (n: number, exprs: Expr[], waveK = -1, yOff = 0) => {
    for (let k = 0; k < n; k++) {
      const [x, z] = crowdAt_pos(6 + k);
      crewMember(cam, f, out, 6 + k, x, z, exprs[k % exprs.length], k === waveK ? 1 : undefined, yOff);
    }
  };
  switch (id) {
    case 1: { // HOOK: LOW CU — ROOK BIG, holding the CHAIN SHOT up high
      // (wave=1 raises his right arm; the chain card hangs from that hand).
      if (rookHere) rook(cam, t, f, out, f < 70 ? "sly" : "neutral", rk.x, rk.z, 2900, rk.y, 1);
      chainShotHeldFx(f, out, rk.x + 0.37, 1.02, rk.z + 0.3);
      break;
    }
    case 2: { // MEDIUM 3/4 — ROOK + MOLLY at the east rail, spyglass up;
      // pirate crew loads the cannons behind (MANY, whole).
      if (rookHere) rook(cam, t, f, out, "neutral", rk.x, rk.z, 2900, rk.y, 0.8);
      spyglassFx(f, out, rk.x + 0.45, 1.16, rk.z + 0.3); // at the raised hand (1.16 m — same as the hook chain apex)
      if (mollyHere) molly(cam, t, f, out, "neutral", ml.x, ml.z, 2950, ml.y, 0.7);
      pirateCrew(6, ["neutral", "grin", "neutral", "smile"]);
      break;
    }
    case 3: { // MACRO round-shot pyramid -> cannon fires -> hull punched
      if (f < 330) {
        muzzleFlashFx(f, out, 4.5, 0.95, -1);
        smokeFx(f, out, 4.5, 0.95, -1, 300);
        const rs = roundShotAt(f);
        if (rs) roundShotFx(f, out, rs[0], rs[1], rs[2]);
      } else {
        hullHoleFx(f, out, 20.9, 0.2, -6);
        smokeFx(f, out, 21.5, 0.6, -6, 330);
      }
      break;
    }
    case 4: { // MEDIUM TRACKING — chain shot spins between the ships ->
      // torn merchant sail (3D torn sail is visible from f421 on)
      if (f < 500) {
        const cs = chainShotAt(f);
        if (cs) chainShotFx(f, out, cs[0], cs[1], cs[2], f * 0.2);
        muzzleFlashFx(f, out, 4.5, 0.95, 2);
        smokeFx(f, out, 4.5, 0.95, 2, 430);
      }
      break;
    }
    case 5: { // MEDIUM 3/4 — bar shot spins wider, merchant mast cracks
      const bs = barShotAt(f);
      if (bs) barShotFx(f, out, bs[0], bs[1], bs[2], f * 0.25);
      muzzleFlashFx(f, out, 4.5, 0.95, 2);
      smokeFx(f, out, 4.5, 0.95, 2, 590);
      break;
    }
    case 6: { // WIDE merchant deck — grape burst sweeps the deck, crew ducks
      const gb = grapeBurstAt(f);
      if (gb) grapeBurstFx(f, out, gb.x, gb.y, gb.z, gb.u);
      muzzleFlashFx(f, out, 4.5, 0.95, -2);
      merchantCrew(6, ["shock", "nervous", "shock", "nervous"], -1, -0.35); // ducking behind the rail/crates
      break;
    }
    case 7: { // MACRO langrage bag — nails + scrap poured, fired point-blank
      const lg = langrageAt(f);
      if (lg > 0) langrageFx(f, out, 5.2, 1.0, -4, lg);
      muzzleFlashFx(f, out, 4.5, 0.95, -4);
      smokeFx(f, out, 4.5, 0.95, -4, 950);
      break;
    }
    case 8: { // MEDIUM TWO-SHOT — MOLLY dialog (lip-sync), pointing at the
      // crippled merchant; ROOK nods, grim smile.
      if (mollyHere) molly(cam, t, f, out, "grin", ml.x, ml.z, 2950, ml.y, 0.7);
      if (rookHere) rook(cam, t, f, out, "grin", rk.x, rk.z, 2900, rk.y);
      break;
    }
    case 9: { // HIGH WIDE — merchant main mast falls into the sea (3D mast
      // rotates via mastFallAt); splash at the mast-TOP landing point
      // (24-15*sin(1.35) ≈ 10, -2.4, -6) + pirate bow in the foreground.
      splashFx(f, out, 10, -2.4, -6);
      merchantCrew(6, ["shock", "nervous", "shock", "nervous"]);
      pirateCrew(3, ["shock", "grin", "shock"]);
      break;
    }
    case 10: { // MEDIUM TWO-SHOT (f1290-1360) — ROOK + MOLLY; then HARD CUT
      // to the white-flag cutaway (f1360-1421): the flag on the merchant fore
      // mast + her crew raising their hands in surrender.
      if (f < 1360) {
        if (rookHere) rook(cam, t, f, out, "grin", rk.x, rk.z, 2900, rk.y);
        if (mollyHere) molly(cam, t, f, out, "smile", ml.x, ml.z, 2950, ml.y);
      } else {
        whiteFlagFx(f, out, 24, 11, -11);
        merchantCrew(6, ["neutral", "neutral", "neutral", "neutral"], 0);
      }
      break;
    }
    case 11: { // MEDIUM TABLE — five shot types in a row (3D, buildRandom);
      // ROOK points at each in turn, MOLLY nods beside him.
      if (rookHere) rook(cam, t, f, out, "neutral", rk.x, rk.z, 2900, rk.y, 0.6);
      if (mollyHere) molly(cam, t, f, out, "smile", ml.x, ml.z, 2950, ml.y);
      pirateCrew(3, ["neutral", "grin", "neutral"]);
      break;
    }
    case 12: { // MEDIUM WARSHIP (golden) — warship fires grapeshot; HARD CUT
      // at f1680 to BARTY defiant; the burst sweeps the deck and he is gone
      // after f1700 (no blood).
      if (f < 1680) {
        muzzleFlashFx(f, out, -19.5, 0.95, 3);
        const wb = warshipBurstAt(f);
        if (wb > 0) warshipBurstFx(f, out, -16, 2, 4.5, wb);
      } else {
        if (bartyHere) barty(cam, t, f, out, "grin", bt.x, bt.z, 2960, bt.y);
        const wb = warshipBurstAt(f);
        if (wb > 0) warshipBurstFx(f, out, -8, 1.5, 5.5, wb);
      }
      break;
    }
    case 13: { // CLOSE-UP — ROOK holds a ROUND SHOT in his left (hanging)
      // hand and a CHAIN SHOT up in his raised right hand, looking at the
      // camera. Hand positions computed from toon.ts (wave hand (1.57,1.16),
      // left hanging hand (rk.x-0.25, 0.40)).
      if (rookHere) rook(cam, t, f, out, f < 1820 ? "neutral" : "grin", rk.x, rk.z, 2900, rk.y, 1);
      shotsHeldFx(f, out, rk.x, 0, rk.z + 0.35);
      break;
    }
    case 14: { // FINALE golden CU — ROOK from BEHIND (full back, head not
      // turned) at the east rail; the captured merchant (Jolly Roger on her
      // fore mast) beyond him; CTA VOICE (no UI).
      if (rookHere) rook(cam, t, f, out, f < SUBSCRIBE ? "neutral" : "smile", rk.x, rk.z, 2900, rk.y, undefined, { look: 0 });
      jollyRogerFx(f, out, 24, 11, -11);
      break;
    }
    default: break;
  }
  return out;
};

export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
