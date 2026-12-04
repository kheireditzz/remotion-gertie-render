// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for
// Would You Take This Challenge? (Video 77).
// Mikey (brick-red scrub, dark hair), Kate (teal scrub, long blonde hair),
// Sarah (grey scrub, blonde hair) — the SAME outfit per character in every
// shot, so each reads in 1 second. Jimmy the beetle is a real 3D group
// (build.ts), not a card.
// Cards live on the NOINK layer so the world ink pass never outlines their quads.
// KUALITAS REFERENSI — VIDEO ES PUTER + RICKS CLIPS: characters are BIG in frame
// (medium/close-up dominant, 60-70% of frame height) — the cameras in story.ts
// sit close for that; the cast here keeps everyone whole and readable at those
// distances. Wajah besar, ekspresi JELAS (kaget vs marah vs bingung vs senyum).
// Aksi HARUS realistis kayak orang beneran: cara menunjuk kumbang (tangan ke
// bawah, jari ke arah Jimmy), cara menekan ACCEPT (ujung jari MENEMPEL tombol
// di layar), cara menggambar di dinding (krayon MENEMPEL dinding + coretan
// hijau muncul), cara berjalan keluar pintu (posisi BENAR-BENAR berpindah,
// kaki + tanah sinkron), cara menginjak (kaki MENEMPEL lantai di atas Jimmy).
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, townsfolk, fxBurst, fxPuff, fxShadow, fxContact,
  Outfit, Expr, FrontOpts, SideOpts, INK,
} from "./toon";
import {
  FPS, D0, SHOTS, smooth, clamp01,
  STRANGER_END, CHALLENGE_Q, BRUTAL, NO_INTERNET, TOGETHER, GONE, COUNTDOWN,
  CELEBRATED, DISASTER, EVERY_DAY, LIGHTS_OUT, HORRIBLE, DAY20, BUG_FLOOR,
  KATE_NO, ARGUED, JIMMY, STEPPED, FURIOUS, RULES, COST, BOUGHT, CRAYON,
  LUCKILY, UNLUCKILY, DRAWINGS, LAST_PACKAGE, SARAH, ACTRESS, GONE2, NOTE,
  EXPLODED, ANYMORE, WALKED_OUT, VANISHED, TELL_ME, SUBSCRIBE, WOULD_END,
  walkPhase, EXIT_FROM, EXIT_TO, EXIT_F0, EXIT_F1, STEP_FROM, STEP_TO,
  STEP_F0, STEP_F1, ENTER_FROM, ENTER_TO, ENTER_F0, ENTER_F1,
  BED_POS, SLEEP_F1,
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
  scale?: number; mirror?: boolean; yaw?: number; roll?: number; pitch?: number; size?: [number, number, number];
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

// ---------------- outfits (warna = identitas) ----------------
/** Mikey: scrub merah bata V-neck + rambut gelap — the SAME outfit in every
 *  shot, so he reads in 1 second. */
const MIKEY_O: Outfit = { jacket: "#b8553a", pants: "#a84a30", boots: "#f4f1ea", hat: "hair", hair: "#2a2018", collar: "#7a3a28", skin: "#e8b88a" };
/** Kate: scrub teal + rambut pirang panjang — the SAME outfit in every shot. */
const KATE_O: Outfit = { jacket: "#2f7a7a", pants: "#2a6a6a", boots: "#f4f1ea", hat: "hair", hair: "#e8c45a", collar: "#1f5a5a", skin: "#f5c9a0" };
/** Sarah: scrub abu-abu + rambut pirang — the SAME outfit in every shot. */
const SARAH_O: Outfit = { jacket: "#8a8a96", pants: "#7a7a86", boots: "#f4f1ea", hat: "hair", hair: "#e8c45a", collar: "#5a5a66", skin: "#f5c9a0" };

/** home positions (two-shot): Mikey left, Kate right, facing the camera */
const MIKEY_HOME: [number, number] = [-0.6, 0.5];
const KATE_HOME: [number, number] = [0.9, 0.3];

type WalkOpt = { mode: "march" | "stroll"; phase: number };
type PushOpt = { pose: number; hand: [number, number] };
/** a walk segment: LINEAR position (constant speed v = dist/dur) + rig phase
 *  from the repo formula walkPhase (speed = freq * PI / 2, so walkPhase / 2 PI
 *  advances exactly freq = v / stride cycles/s). Feet and ground stay in
 *  perfect sync: distance covered = stride * cycles, always. Head nod =
 *  sin(phase * 2 PI) * 0.05, applied by the caller as headTilt. */
const walk = (f: number, f0: number, f1: number, from: [number, number], to: [number, number], stride = 0.8, offset = 0) => {
  const elapsed = Math.max(0, (f - f0) / FPS), dur = Math.max(0.01, (f1 - f0) / FPS);
  const u = clamp01((f - f0) / Math.max(1, f1 - f0));
  const dx = to[0] - from[0], dz = to[1] - from[1], dist = Math.hypot(dx, dz);
  const v = dist / dur, freq = v / stride;
  const phase = walkPhase(elapsed, (freq * Math.PI) / 2, offset) / (2 * Math.PI);
  return { x: from[0] + dx * u, z: from[1] + dz * u, phase: ((phase % 1) + 1) % 1, done: f >= f1, v, freq };
};
const nod = (phase: number) => Math.sin(phase * 2 * Math.PI) * 0.05;
type CharOpts = { look?: number; blink?: number | boolean; headTilt?: number; tilt?: number; mode?: "stand" | "sit"; wave?: number; walk?: WalkOpt; push?: PushOpt };
/** Mikey, wherever he is */
const mikey = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, y: number, z: number, view: { side: boolean; mirror: boolean }, opts: CharOpts = {}) => {
  const swaps = [STRANGER_END / FPS, FURIOUS / FPS, RULES / FPS, BOUGHT / FPS, EXPLODED / FPS, VANISHED / FPS];
  out.places.push(person(cam, { i: 7700, o: MIKEY_O, okey: "mikey" }, x, y, z, view,
    { mode: opts.walk?.mode ?? opts.mode ?? "stand", expr, blink: opts.blink !== undefined ? opts.blink : lidAt(t, 7700, swaps), headTilt: opts.headTilt ?? 0,
      look: opts.look ?? 0, tilt: opts.tilt ?? 0, wave: opts.wave ?? 0, prop: null, phase: opts.walk?.phase ?? 0 },
    opts.push ? { mode: "push", pose: opts.push.pose, hand: opts.push.hand, stride: 1 }
      : opts.walk ? { mode: opts.walk.mode === "stroll" ? "march" : opts.walk.mode, phase: opts.walk.phase, stride: 1 }
      : { mode: "stand", phase: 0, stride: 1 }));
  blob(out, x, y, z);
};
/** Kate, wherever she is */
const kate = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, y: number, z: number, view: { side: boolean; mirror: boolean }, opts: CharOpts = {}) => {
  const swaps = [KATE_NO / FPS, JIMMY / FPS, EXPLODED / FPS, VANISHED / FPS];
  out.places.push(person(cam, { i: 7710, o: KATE_O, okey: "kate" }, x, y, z, view,
    { mode: opts.walk?.mode ?? opts.mode ?? "stand", expr, blink: opts.blink !== undefined ? opts.blink : lidAt(t, 7710, swaps), headTilt: opts.headTilt ?? 0,
      look: opts.look ?? 0, tilt: opts.tilt ?? 0, wave: opts.wave ?? 0, prop: null, phase: opts.walk?.phase ?? 0 },
    opts.push ? { mode: "push", pose: opts.push.pose, hand: opts.push.hand, stride: 1 }
      : opts.walk ? { mode: opts.walk.mode === "stroll" ? "march" : opts.walk.mode, phase: opts.walk.phase, stride: 1 }
      : { mode: "stand", phase: 0, stride: 1 }));
  blob(out, x, y, z);
};
/** Sarah, wherever she is (S11 + S14 only) */
const sarah = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, y: number, z: number, view: { side: boolean; mirror: boolean }, opts: CharOpts = {}) => {
  out.places.push(person(cam, { i: 7720, o: SARAH_O, okey: "sarah" }, x, y, z, view,
    { mode: opts.walk?.mode ?? opts.mode ?? "stand", expr, blink: lidAt(t, 7720, [SARAH / FPS]), headTilt: opts.headTilt ?? 0,
      look: opts.look ?? 0, tilt: opts.tilt ?? 0, wave: opts.wave ?? 0, prop: null, phase: opts.walk?.phase ?? 0 },
    opts.walk ? { mode: opts.walk.mode === "stroll" ? "march" : opts.walk.mode, phase: opts.walk.phase, stride: 1 } : { mode: "stand", phase: 0, stride: 1 }));
  blob(out, x, y, z);
};

// ---------------- Fx drawings: props with more detail than the flat characters ----------------
/** a dead phone on the table (canvas 300x500): dark slab + black screen +
 *  "NO SIGNAL" + crossed-out signal bars. 100% realistis: HP mati, layar
 *  hitam, tidak ada sinyal — DAN TIDAK MELAYANG: kartu diletakkan tepat di
 *  atas meja, di posisi HP 3D-nya (build.ts tableGroup). */
const drawPhone = (p: Pen) => {
  p.poly([[30, 20], [270, 20], [270, 480], [30, 480]], "#1c1e26", 5); // body
  p.poly([[48, 48], [252, 48], [252, 452], [48, 452]], "#0a0a10", 4); // dead screen
  // signal bars crossed out
  const g = p.g;
  g.strokeStyle = "#e8e2d2"; g.lineWidth = 8; g.lineCap = "round";
  for (let i = 0; i < 4; i++) {
    const bx = 90 + i * 32, bh = 24 + i * 18;
    g.beginPath(); g.moveTo(bx, 260); g.lineTo(bx, 260 - bh); g.stroke();
  }
  g.strokeStyle = "#c8352c"; g.lineWidth = 10;
  g.beginPath(); g.moveTo(70, 130); g.lineTo(230, 280); g.stroke();
  g.fillStyle = "#e8e2d2"; g.textAlign = "center"; g.font = "900 34px 'Arial Black', sans-serif";
  g.fillText("NO SIGNAL", 150, 340);
  g.font = "700 22px Arial, sans-serif"; g.fillStyle = "#8a8a96";
  g.fillText("NO INTERNET", 150, 380);
  p.ell(150, 462, 14, 8, "#3a3a44", 3); // home button
};
/** a glass of grey nutritional drink (canvas 300x400): tumbler + grey liquid
 *  + a few bubbles. 100% realistis: gelas bening, cairan abu-abu, TIDAK
 *  MELAYANG: kartu diletakkan tepat di atas meja, di posisi gelas 3D-nya. */
const drawDrinkGlass = (p: Pen) => {
  p.poly([[70, 30], [230, 30], [215, 370], [85, 370]], "rgba(220,225,230,0.35)", 5); // glass
  p.poly([[82, 110], [218, 110], [208, 360], [92, 360]], "#8a8a8e", 4); // grey drink
  p.stroke([[90, 140], [210, 140]], 4, "#a8a8ac"); // liquid surface line
  p.ell(130, 200, 10, 10, "#b8b8bc", 0); // bubbles
  p.ell(170, 260, 8, 8, "#b8b8bc", 0);
  p.ell(145, 300, 6, 6, "#b8b8bc", 0);
  p.stroke([[150, 30], [150, 110]], 10, "#c8352c"); // straw
  p.poly([[60, 30], [240, 30], [240, 44], [60, 44]], "#d8d8dc", 3); // rim
};
/** a fingertip pressing the green ACCEPT button (canvas 300x300): the finger
 *  enters from the top-right, fingertip ON the button — contact visible,
 *  never a floating finger. The button itself is on the 3D screen texture
 *  (screenTreatTex); this card is the fingertip detail at the same spot. */
const drawFingerPress = (p: Pen) => {
  // forearm (brick-red scrub sleeve) entering from the top-right
  p.stroke([[290, 10], [210, 110]], 40, "#b8553a");
  p.stroke([[290, 10], [210, 110]], 32, "#a84a30");
  p.poly([[196, 96], [224, 84], [236, 108], [210, 122]], "#e8b88a", 3); // wrist
  // fingertip pressing down (nail + pad, flattened against the button)
  p.ell(150, 170, 42, 52, "#e8b88a", 5);
  p.ell(150, 150, 28, 26, "#f5d0a8", 3); // nail
  p.stroke([[120, 200], [180, 200]], 5, "#d8a06a"); // knuckle line
  // green button glow under the fingertip
  p.ell(150, 230, 60, 18, "rgba(47,174,95,0.5)", 0);
};
/** ONE green crayon in an open palm (canvas 500x300) — the S10a close-up.
 *  Palm facing the camera, fingers up, thumb out; the crayon lies across
 *  the palm, tip right. Must read as ONE crayon in 1 second. The palm is
 *  NOT floating: a brick-red scrub sleeve + cuff + wrist enter from the
 *  bottom of the card (Mikey's arm). */
const drawCrayonPalm = (p: Pen) => {
  // forearm (brick-red scrub sleeve) + cuff, entering from the bottom
  p.poly([[205, 300], [295, 300], [288, 228], [212, 228]], "#b8553a", 4); // sleeve
  p.poly([[210, 248], [290, 248], [288, 230], [212, 230]], "#7a3a28", 3); // cuff
  p.poly([[218, 232], [282, 232], [280, 210], [220, 210]], "#e8b88a", 3); // wrist
  // open palm
  p.ell(250, 185, 112, 82, "#e8b88a", 5);
  for (let i = 0; i < 4; i++) {
    const x = 178 + i * 48;
    p.stroke([[x, 120], [x - 4, 62]], 17, "#e8b88a"); // fingers
    p.dot(x - 4, 58, 4, "#e8b88a");
  }
  p.stroke([[352, 170], [398, 128]], 17, "#e8b88a"); // thumb
  p.dot(400, 126, 4, "#e8b88a");
  // the ONE green crayon across the palm: body + tip + wrapper band
  p.poly([[140, 168], [330, 168], [330, 192], [140, 192]], "#3f9a3a", 5); // body
  p.poly([[330, 168], [356, 180], [330, 192]], "#2a6a2a", 4); // tip
  p.stroke([[160, 174], [320, 174]], 4, "#7ddf7a"); // crayon shine
  p.poly([[180, 168], [196, 168], [196, 192], [180, 192]], "#e8c45a", 0); // wrapper band
};
/** a hand gripping a green crayon, drawing on the wall (canvas 400x300):
 *  forearm (brick-red scrub) enters from the right, fist grips the crayon
 *  diagonally, tip ON the wall at the bottom-left, a green squiggle line
 *  under the tip — the line is the drawing in progress (the 3D scribble
 *  plane appears on the wall from f=1310). */
const drawHandCrayon = (p: Pen) => {
  // green squiggle already drawn on the wall (bottom-left)
  const g = p.g;
  g.strokeStyle = "#3f9a3a"; g.lineWidth = 9; g.lineCap = "round";
  g.beginPath();
  for (let i = 0; i <= 40; i++) {
    const u = i / 40, x = 20 + u * 150, y = 260 + Math.sin(u * Math.PI * 4) * 18;
    if (i) g.lineTo(x, y); else g.moveTo(x, y);
  }
  g.stroke();
  // forearm (brick-red scrub sleeve) entering from the right
  p.stroke([[400, 90], [290, 160]], 44, "#b8553a");
  p.stroke([[400, 90], [290, 160]], 36, "#a84a30");
  p.poly([[296, 140], [322, 128], [334, 152], [308, 166]], "#7a3a28", 3); // cuff
  // fist gripping the crayon (diagonal, tip down-left to the wall)
  p.ell(270, 190, 40, 34, "#e8b88a", 5);
  for (let i = 0; i < 3; i++) {
    const fy = 178 + i * 12;
    p.stroke([[240, fy], [296, fy]], 5, "#d8a06a"); // finger lines
  }
  // the crayon: green body + tip touching the wall at (210, 240)
  p.poly([[210, 240], [252, 208], [266, 224], [224, 256]], "#3f9a3a", 4); // body
  p.poly([[210, 240], [198, 246], [212, 254]], "#2a6a2a", 3); // tip on the wall
  p.stroke([[252, 208], [266, 224]], 3, "#7ddf7a"); // shine
};

/** TIDUR REBAHAN — top-down sleepers (Kondo 5 Des 2026 ~03:26 WIB, foto
 *  referensi BENAR 17726_4_lgs0.jpg): dua tokoh REBAHAN horizontal di kasur,
 *  kepala di bantal, selimut menutupi badan, mata TERTUTUP. BUKAN duduk tegak.
 *  Digambar di kanvas 600x1000 yang dibaringkan (pitch -90°) di atas kasur:
 *  kanvas ATAS = utara (kepala kasur / headboard), kanvas BAWAH = kaki kasur.
 *  Warna digambar TERANG seperti siang — material Lambert + preset night yang
 *  menggelapkannya otomatis, sama seperti bantal/selimut 3D yang digantikannya
 *  (world.ts menyembunyikan bantal + selimut 3D selama S6a).
 *  Pemetaan kanvas -> dunia (scale 0.93, posisi kaki kasur z=-0.55):
 *  kepala (y~135) -> z~-2.24 di atas bantal; selimut (y 250..965) ->
 *  z -2.01..-0.57; Mikey x~159 -> dunia -3.48, Kate x~441 -> dunia -2.92. */
const drawSleepersTop = (p: Pen) => {
  // ---- selimut: menutupi badan dari bahu sampai kaki, bergaris halus ----
  p.poly([[24, 250], [576, 250], [576, 965], [24, 965]], "#d8d8de", 10);
  for (let y = 340; y <= 940; y += 56) p.stroke([[38, y], [562, y]], 5, "#c4c4cc");
  // lipatan atas selimut (tepi yang dilipat di dada)
  p.poly([[24, 250], [576, 250], [576, 292], [24, 292]], "#c9c9d2", 8);
  p.stroke([[32, 292], [568, 292]], 4, "#a9a9b4");
  // ---- bantal: dua bantal putih di ujung utara ----
  for (const cx of [159, 441]) {
    p.poly([[cx - 132, 42], [cx + 132, 42], [cx + 132, 228], [cx - 132, 228]], "#ffffff", 10);
    p.stroke([[cx - 118, 216], [cx + 118, 216]], 6, "#dcdce2"); // bayangan lembut di bawah bantal
  }
  // ---- lengan: bertumpu di atas selimut, tangan dekat dada ----
  // lengan kiri/kanan tiap orang: lengan baju (scrub) dari bahu ke siku,
  // lalu lengan bawah (kulit) menekuk ke dalam, tangan di atas selimut.
  const arm = (sx: number, jacket: string, skin: string, dir: number) => {
    const sh: [number, number] = [sx, 258], el: [number, number] = [sx + dir * 16, 338], hd: [number, number] = [sx - dir * 22, 402];
    p.line([sh, [sx + dir * 8, 300], el], jacket, 30);
    p.line([el, [sx - dir * 4, 372], hd], skin, 22);
    p.ell(hd[0], hd[1], 15, 14, skin, 6);
  };
  arm(100, MIKEY_O.jacket, MIKEY_O.skin!, -1);
  arm(218, MIKEY_O.jacket, MIKEY_O.skin!, 1);
  arm(382, KATE_O.jacket, KATE_O.skin!, -1);
  arm(500, KATE_O.jacket, KATE_O.skin!, 1);
  // ---- kepala: wajah bulat besar di bantal, mata TERTUTUP ----
  // Urutan gambar PENTING: rambut yang di belakang wajah dulu, wajah,
  // lalu cap rambut di ATAS wajah (kalau cap digambar sebelum wajah,
  // wajah menutupinya).
  const head = (cx: number, skin: string, hair: string, bun: boolean) => {
    if (bun) {
      // Kate: rambut pirang terurai di bantal (di belakang wajah) + sanggul
      p.ell(cx, 150, 98, 92, hair, 8);
      p.ell(cx, 42, 26, 24, hair, 8);
    }
    p.ell(cx, 135, 80, 80, skin, 10); // wajah
    // cap rambut di atas wajah (setengah atas kepala, garis rambut lurus
    // + outline tinta di busur dan garis rambutnya)
    p.ell(cx, 118, 82, 62, hair, 6, 180, 360);
    if (!bun) {
      // Mikey: dua jambul kecil di atas cap rambut gelap
      p.poly([[cx - 22, 64], [cx - 12, 30], [cx, 62]], hair, 6);
      p.poly([[cx + 8, 60], [cx + 22, 28], [cx + 32, 64]], hair, 6);
    }
    // alis rileks (tidur): dua busur kecil di atas mata
    p.stroke([[cx - 46, 110], [cx - 29, 105], [cx - 14, 110]], 5, INK);
    p.stroke([[cx + 14, 110], [cx + 29, 105], [cx + 46, 110]], 5, INK);
    // mata TERTUTUP: dua garis datar melengkung ke bawah (bukan mata terbuka)
    p.stroke([[cx - 46, 140], [cx - 30, 145], [cx - 14, 140]], 6, INK);
    p.stroke([[cx + 14, 140], [cx + 30, 145], [cx + 46, 140]], 6, INK);
    // mulut: garis kecil tenang
    p.stroke([[cx - 11, 176], [cx + 11, 176]], 6, INK);
  };
  head(159, MIKEY_O.skin!, MIKEY_O.hair!, false);
  head(441, KATE_O.skin!, KATE_O.hair!, true);
};

/** everything with a face in shot `id` at time t (frame f) */
export const stage = (id: number, t: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1];
  LNAME = s.light;
  findSun(cam, SUN);
  void smooth;
  switch (s.crowd) {
    case "hook": {
      // S1: Mikey FRONT view, SHOCK (wide eyes, open mouth), the money stack
      // (3D group) in front of him, the locked door behind him. S1b (f>=60)
      // is the close-up — same pose, the camera does the work.
      mikey(cam, t, f, out, "shock", 0, 0, 0.5, { side: false, mirror: false }, { headTilt: 0.1 });
      break;
    }
    case "room": {
      // S2: Kate WALKS IN from the door (march, 1.5 m/s, stride 0.8 m, feet +
      // ground in sync via walk()), then stands and looks around; Mikey
      // watches her from the left. The door swings open behind her (story.ts
      // doorOpen) and closes at f=203-230.
      if (f < ENTER_F1) {
        const w = walk(f, ENTER_F0, ENTER_F1, ENTER_FROM, ENTER_TO, 0.8);
        kate(cam, t, f, out, "neutral", w.x, 0, w.z, viewOf(cam, w.x, w.z, -0.5, 0.86),
          { headTilt: nod(w.phase), walk: { mode: "march", phase: w.phase } });
      } else {
        kate(cam, t, f, out, "neutral", ENTER_TO[0], 0, ENTER_TO[1], viewOf(cam, ENTER_TO[0], ENTER_TO[1], -0.9, 0.4), {});
      }
      mikey(cam, t, f, out, "neutral", MIKEY_HOME[0], 0, MIKEY_HOME[1], viewOf(cam, MIKEY_HOME[0], MIKEY_HOME[1], 0.9, -0.4), { headTilt: 0.1 });
      break;
    }
    case "rules": {
      // S3: cutaways of the RULES objects — no characters. S3a (f<244): the
      // dead phone on the table (Fx card at the 3D phone's spot). S3b
      // (244-264): the white bed, empty. S3c (f>=264): the grey drink glass
      // on the table (Fx card at the 3D glass's spot).
      if (f < 244) {
        out.fx.push({ key: "phoneDead", cw: 300, ch: 500, draw: drawPhone,
          x: 2.22, y: 0.92, z: 0.72, w: 0.32, h: 0.53 });
      } else if (f >= 264) {
        out.fx.push({ key: "drinkGlass", cw: 300, ch: 400, draw: drawDrinkGlass,
          x: 2.58, y: 0.9, z: 0.9, w: 0.3, h: 0.4 });
      }
      break;
    }
    case "deal": {
      // S4: two-shot — Mikey + Kate agree (smile + nod), the wall screen
      // behind them shows the countdown (world.ts screenState).
      // QA fix: posisi lama (Mikey -0.6 / Kate 0.9) membuat Kate terpotong
      // tepi kanan & kepala Mikey menutupi ujung teks countdown — kini
      // keduanya di kanan layar (x -0.15/0.85), di luar jangkauan x layar.
      mikey(cam, t, f, out, "smile", -0.15, 0, 0.5, { side: false, mirror: false }, { headTilt: 0.15 });
      kate(cam, t, f, out, "smile", 0.85, 0, 0.3, { side: false, mirror: false }, { headTilt: 0.15 });
      break;
    }
    case "celebrate": {
      // S5a (f<504): they celebrate — both wave + grin. S5b (f>=504): the
      // worry lands ("the company's last experiment had ended in disaster"):
      // both NERVOUS, heads tilted, no more waving.
      // QA fix: posisi lama (Mikey -0.6 / Kate 0.9) + kamera lama memotong
      // wajah Mikey di tepi kiri (S5b) & Kate di kanan (S5a) — kini merapat
      // (Mikey -0.15 / Kate 0.85) supaya medium shot story.ts memuat keduanya
      // UTUH kepala-kaki, tangan terangkat terbaca, layar tak tertutup kepala.
      if (f < 504) {
        mikey(cam, t, f, out, "grin", -0.15, 0, 0.5, { side: false, mirror: false }, { wave: 1 });
        kate(cam, t, f, out, "grin", 0.85, 0, 0.3, { side: false, mirror: false }, { wave: 1 });
      } else {
        mikey(cam, t, f, out, "nervous", -0.15, 0, 0.5, { side: false, mirror: false }, { headTilt: 0.15 });
        kate(cam, t, f, out, "nervous", 0.85, 0, 0.3, { side: false, mirror: false }, { headTilt: 0.15 });
      }
      break;
    }
    case "dark": {
      // S6a (f<SLEEP_F1): LIGHTS OUT — TIDUR REBAHAN (Kondo 5 Des 2026
      // ~03:26 WIB, referensi 17726_4_lgs0.jpg): dua tokoh REBAHAN horizontal
      // di kasur — kepala di bantal, selimut menutupi badan, mata tertutup.
      // BUKAN duduk tegak (versi lama: mode "sit" — DITOLAK Kondo).
      // Satu kartu Actor dibaringkan (pitch -90°) di atas kasur, digambar
      // top-down (drawSleepersTop): bantal + selimut 3D disembunyikan
      // world.ts selama S6a. S6b (f>=SLEEP_F1): lights on — Mikey stands
      // drinking the grey drink (Fx glass at his hand) and grimaces
      // ("pained"), Kate watches, neutral.
      if (f < SLEEP_F1) {
        out.places.push({
          key: "sleepersTop", draw: drawSleepersTop,
          x: BED_POS[0], y: 0.54, z: -0.55, scale: 0.93, yaw: 0, pitch: -Math.PI / 2,
          size: [1080, 1800, 1.8],
        });
      } else {
        mikey(cam, t, f, out, "pained", 0, 0, 0.5, { side: false, mirror: false }, { headTilt: 0.1 });
        out.fx.push({ key: "drinkHand", cw: 300, ch: 400, draw: drawDrinkGlass,
          x: 0.35, y: 1.05, z: 0.75, w: 0.22, h: 0.3 });
        kate(cam, t, f, out, "neutral", KATE_HOME[0], 0, KATE_HOME[1], { side: false, mirror: false }, {});
      }
      break;
    }
    case "bug": {
      // S7a (f<856): low floor shot — Jimmy walks the floor (3D group,
      // jimmyAt); Mikey + Kate stand behind him, looking down. S7b
      // (f>=856): Mikey POINTS down at the bug (bodySide "push" rig, hand
      // target low toward the bug), Kate shakes her head ("stern", tilted)
      // — they argue.
      if (f < 856) {
        mikey(cam, t, f, out, "neutral", 0, 0, 0.5, { side: false, mirror: false }, { headTilt: 0.3 });
        kate(cam, t, f, out, "neutral", KATE_HOME[0], 0, KATE_HOME[1], { side: false, mirror: false }, { headTilt: 0.3 });
      } else {
        // QA fix: arah menunjuk mengikuti jalur Jimmy yang baru (bug di
        // (0.45, 1.5) dari Mikey) — dulu (0.45, 0.6), arah ke jalur lama.
        mikey(cam, t, f, out, "stern", 0, 0, 0.5, viewOf(cam, 0, 0.5, 0.41, 0.91),
          { push: { pose: 0.8, hand: [480, 720] } });
        kate(cam, t, f, out, "stern", KATE_HOME[0], 0, KATE_HOME[1], { side: false, mirror: false }, { headTilt: 0.2, tilt: -0.08 });
      }
      break;
    }
    case "step": {
      // S8a (f<998): "he named the bug Jimmy" — Mikey looks down at Jimmy,
      // Kate stands behind him facing away. S8b (998-1045): Kate TURNS and
      // WALKS (march, 0.73 m/s, stride 0.8 m) to the bug and steps ON him —
      // her foot lands on Jimmy at f=1045 (Jimmy hides, world.ts); Mikey
      // watches, shocked. S8c (f>=1052): crash-zoom CU — Mikey SHOCK, hands
      // to head (headTilt + shock face).
      if (f < STEP_F0) {
        mikey(cam, t, f, out, "smile", 0, 0, 0.5, { side: false, mirror: false }, { headTilt: 0.3 });
        kate(cam, t, f, out, "neutral", 0.5, 0, 2.2, viewOf(cam, 0.5, 2.2, 0, -1), {});
      } else if (f < 1052) {
        const w = walk(f, STEP_F0, STEP_F1, STEP_FROM, STEP_TO, 0.8);
        kate(cam, t, f, out, "neutral", w.x, 0, w.z, viewOf(cam, w.x, w.z, 0, -1),
          { headTilt: nod(w.phase), walk: { mode: "march", phase: w.phase } });
        mikey(cam, t, f, out, "shock", -0.9, 0, 1.2, { side: false, mirror: false }, { headTilt: 0.1 });
      } else {
        mikey(cam, t, f, out, "shock", -0.9, 0, 1.2, { side: false, mirror: false }, { headTilt: 0.25 });
        kate(cam, t, f, out, "neutral", STEP_TO[0], 0, STEP_TO[1], viewOf(cam, STEP_TO[0], STEP_TO[1], 0, -1), {});
      }
      break;
    }
    case "screen": {
      // S9a (f<1139): CU — Mikey FURIOUS ("stern", brows down, frown), Kate
      // beside him, not looking. S9b (f>=1139): the wall screen shows TREAT
      // #1 $500,000 + ACCEPT — Mikey stands before it (back 3/4 to camera)
      // and PRESSES ACCEPT: bodySide "push" rig (hand at the button) + the
      // Fx fingertip ON the button (contact visible).
      if (f < 1139) {
        mikey(cam, t, f, out, "stern", 0, 0, 0.5, { side: false, mirror: false }, { headTilt: 0.1 });
        kate(cam, t, f, out, "neutral", KATE_HOME[0], 0, KATE_HOME[1], { side: false, mirror: false }, {});
      } else {
        // QA fix: Mikey berdiri di KIRI layar (x -2.1), bukan di tengah
        // depan layar — kepalanya dulu menutupi teks "$500,000"/ACCEPT.
        // Jari Fx menekan sudut bawah-kanan tombol ACCEPT (di bawah teks),
        // kartu diperkecil (0.22 m) + sedikit miring supaya lengan tidak
        // menutupi huruf.
        mikey(cam, t, f, out, "stern", -2.1, 0, -1.9, viewOf(cam, -2.1, -1.9, 0, -1),
          { push: { pose: 1, hand: [460, 320] } });
        out.fx.push({ key: "fingerPress", cw: 300, ch: 300, draw: drawFingerPress,
          x: -0.95, y: 1.37, z: -2.86, w: 0.22, h: 0.22, rot: 0.5 });
      }
      break;
    }
    case "crayon": {
      // S10a (f<1310): CU — ONE green crayon in Mikey's open palm (Fx card
      // at his hand). S10b (f>=1310): Mikey draws green scribbles on the
      // north wall (push rig, hand at the wall + Fx hand-crayon with the tip
      // ON the wall; the 3D scribble plane appears from f=1310), Kate
      // stands hands-on-hips annoyed ("stern", tilted).
      if (f < 1310) {
        mikey(cam, t, f, out, "smile", 0, 0, 0.6, { side: false, mirror: false }, {});
        out.fx.push({ key: "crayonPalm", cw: 500, ch: 300, draw: drawCrayonPalm,
          x: 0.28, y: 1.02, z: 0.85, w: 0.62, h: 0.38 });
        kate(cam, t, f, out, "neutral", KATE_HOME[0], 0, KATE_HOME[1], { side: false, mirror: false }, {});
      } else {
        mikey(cam, t, f, out, "smile", -2.6, 0, -2.2, viewOf(cam, -2.6, -2.2, 0, -1),
          { push: { pose: 0.9, hand: [470, 280] } });
        out.fx.push({ key: "handCrayon", cw: 400, ch: 300, draw: drawHandCrayon,
          x: -2.3, y: 1.6, z: -2.85, w: 0.5, h: 0.38 });
        kate(cam, t, f, out, "stern", 0.5, 0, 0.5, { side: false, mirror: false }, { tilt: -0.06 });
      }
      break;
    }
    case "sarah": {
      // S11a (f<1478): box 2 opens (scale ramp, world.ts) — Mikey + Kate
      // stare at it. S11b (1478-1550): Sarah stands in the light, confused
      // ("confused"); Mikey + Kate stare, shocked. S11c (f>=1550): CU — Sarah's
      // confused face.
      // QA fix: posisi lama (Mikey -0.2 / Kate 1.2) + kamera dekat membuat
      // Mikey keluar frame & Kate terpotong di S11a — kini Mikey merapat
      // (x 0.0) supaya ketiganya muat di medium shot yang baru.
      if (f < 1478) {
        mikey(cam, t, f, out, "shock", 0.0, 0, 0.9, { side: false, mirror: false }, { headTilt: 0.2 });
        kate(cam, t, f, out, "shock", 1.2, 0, 0.3, { side: false, mirror: false }, { headTilt: 0.2 });
      } else if (f < 1550) {
        // QA fix: ekspresi "dazed" (mata spiral + mulut wave) terbaca MARAH/
        // pusing — kini "confused" (mata normal, alis naik, mulut kecil
        // terbuka); Mikey + Kate merapat supaya ketiganya utuh di frame.
        sarah(cam, t, f, out, "confused", 0.9, 0, 1.3, { side: false, mirror: false }, { headTilt: 0.2 });
        mikey(cam, t, f, out, "shock", -0.3, 0, 0.7, { side: false, mirror: false }, {});
        kate(cam, t, f, out, "shock", 1.5, 0, 0.5, { side: false, mirror: false }, {});
      } else {
        sarah(cam, t, f, out, "confused", 0.9, 0, 1.3, { side: false, mirror: false }, { headTilt: 0.15 });
      }
      break;
    }
    case "note": {
      // S12a (f<1738): the note on the wall, readable (3D plane) — no
      // characters in frame (the camera is on the note). S12b (f>=1738):
      // CU — Kate ANGRY ("stern", brows down, head forward), Mikey nervous
      // beside her.
      if (f >= 1738) {
        kate(cam, t, f, out, "stern", 0.6, 0, 0.6, { side: false, mirror: false }, { headTilt: -0.1, tilt: 0.08 });
        mikey(cam, t, f, out, "nervous", -0.6, 0, 0.5, { side: false, mirror: false }, { headTilt: 0.15 });
      }
      break;
    }
    case "exit": {
      // S13a (f<1918): Mikey WALKS OUT (march, stride 0.8 m — posisi
      // BENAR-BENAR berpindah dari (-1.5, 1.0) ke pintu (2.5, -2.4), kamera
      // side-tracking mengikuti); Kate menunjuk ke arah pintu (push rig).
      // S13b (f>=1918): ruangan tetap KOSONG — uang menghilang bersamanya
      // (lihat story.ts EXIT_F1 — QA fix: dulu cut di f1900 sehingga dia
      // hilang tepat saat sampai pintu).
      if (f < 1918) {
        const w = walk(f, EXIT_F0, EXIT_F1, EXIT_FROM, EXIT_TO, 0.8);
        mikey(cam, t, f, out, "stern", w.x, 0, w.z, viewOf(cam, w.x, w.z, 0.76, -0.65),
          { headTilt: nod(w.phase), walk: { mode: "march", phase: w.phase } });
        kate(cam, t, f, out, "stern", 0.6, 0, 0.6, viewOf(cam, 0.6, 0.6, 0.8, -0.6),
          { push: { pose: 0.7, hand: [500, 400] } });
      }
      break;
    }
    case "endcard":
      // S14: Mikey + Kate + Sarah smile at the camera. End card overlay
      // (Subscribe/Like/Share) runs over this from ENDCARD_START.
      // QA fix Video 77 (5 Des 2026): trio dirapatkan (-0,65 / 0,3 / 1,05)
      // supaya ketiganya muat di frame end card (sebelumnya -0,9 / 0,3 / 1,5
      // — Mikey terpotong, Sarah di luar frame; lihat juga S14a di story.ts).
      mikey(cam, t, f, out, "smile", -0.65, 0, 0.5, { side: false, mirror: false }, {});
      kate(cam, t, f, out, "smile", 0.3, 0, 0.4, { side: false, mirror: false }, {});
      sarah(cam, t, f, out, "smile", 1.05, 0, 0.5, { side: false, mirror: false }, {});
      break;
    default: break;
  }
  void D0; void townsfolk; void fxBurst; void fxPuff; void smooth;
  void STRANGER_END; void CHALLENGE_Q; void BRUTAL; void NO_INTERNET; void TOGETHER; void GONE;
  void COUNTDOWN; void CELEBRATED; void DISASTER; void EVERY_DAY; void LIGHTS_OUT; void HORRIBLE;
  void DAY20; void BUG_FLOOR; void ARGUED; void STEPPED; void COST; void LUCKILY; void UNLUCKILY;
  void DRAWINGS; void LAST_PACKAGE; void ACTRESS; void GONE2; void NOTE; void ANYMORE;
  void WALKED_OUT; void TELL_ME; void SUBSCRIBE; void WOULD_END;
  return out;
};
export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
