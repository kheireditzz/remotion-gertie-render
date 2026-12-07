// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for Video 102.
// RAKA (teen in a navy suit + burgundy tie, quiff hair — the story's lead
// demonstrator, voice Twenty) + TOMMY (the channel's main host: khaki fedora
// + olive field jacket + rust scarf, voice Weary Suitcase) + the STORE CLERK
// + 4 STORE CUSTOMERS + 12 TORONTO PEDESTRIANS (whole people, watching /
// walking). RAKA + TOMMY are drawn from their own self-contained files
// (toon-raka.ts / toon-tommy.ts, imported as namespaces — both files export
// the SAME names, so they must never be merged into one file).
// Fx cards: the held TICKET (S1/S15, with the gold singleton glow baked in
// via drawTicketFace), the COIN (S2 in hand + S7 lying on the counter), the
// ENVELOPE (S10, hand -> mailbox), the DRILL CORE with gold glint (S13),
// the LIGHT TRACE computer->ticket (S12), the sorting tickets (S9, flat on
// the counter). Cards live on the NOINK layer so the world ink pass never
// outlines their quads.
// DIALOG (Kondo 6 Des 2026 ~14:15 WIB): RAKA + TOMMY speak with their own
// voices (Twenty / Weary Suitcase); lip-sync 4.2 Hz via talkAt() — the mouth
// is OPEN only while the speaker talks, CLOSED otherwise (talk opt). The
// listener's mouth is always closed.
// 2.98D v2 (Kondo 6 Des 2026 ~16:30 WIB, DISETUJUI): every character draw is
// wrapped in apply298 v2 (toon-tommy.ts / toon-raka.ts / toon.ts) and the
// pool key carries `|298`. Seed 7 for Tommy + Raka (approved-still faces).
// KUALITAS REFERENSI — VIDEO ES PUTER: characters are BIG in frame
// (medium/close-up dominant, 60-70% of frame height) — the cameras in story.ts
// sit close for that; the cast here keeps everyone whole and readable at
// those distances. Wajah besar, ekspresi JELAS (grin/smile/stern/sly/shock).
// SKILL stickman-aksi-benda: benda tidak pernah melayang tanpa tangan —
// titik kontak kelihatan (Raka holds the ticket / scratches with the coin /
// holds the drill core; the envelope goes into the mailbox). Nobody sits in
// this video (all standing), so the sitting rule applies only as: the
// listener in a two-shot is seen from the BACK (full back, head not turned).
// No text on screen anywhere except DIEGETIC prop content (the ticket's own
// numbers, the PRIZE LIST board, the CRT screen — the story objects).
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, bodyBack, townsfolk, fxShadow, fxContact, apply298,
  Outfit, Expr, FrontOpts, SideOpts, BackOpts, mix,
} from "./toon";
import * as Tommy from "./toon-tommy";
import * as Raka from "./toon-raka";
import {
  FPS, D0, SHOTS, smooth, clamp01, V3,
  HOOK_END, TODAY, CTA,
  CAMP, COUNTER_POS, TICKET_POS, DESK_POS, CRT_POS, STORE_POS, OFFICE_POS, STREET_POS,
  SHOPFRONT_POS, MAILBOX_POS, CHAIR_POS, TENT_POS, CALENDAR_POS, SURFACE, TEXAS, MOUTH,
  RAKA_HOME, TOMMY_HOME, CLERK_HOME,
  rakaAt, tommyAt, clerkAt,
  rakaVisible, tommyVisible, clerkVisible,
  pedestrianAt, fireAt, neonAt, flashAt,
  talkAt, rakaTalking, tommyTalking,
  singletonGlowAt, sortU, envelopeAt, printerAt, emptySlotAt, drillGlowAt, downloadAt,
  crowdAt_pos, crowdCard, crowdSide, crowdPirate, CROWD_N,
  ONE_W, THING_W, TORONTO_W, DOLLARS_W, RAKA_W, WINNER_W, TOMMY_W, COATING_W,
  BUT_W, THIRTYNINE_W, COUNT_W, ONCE_W, CALLED_W, LATEX_W, SO_W, WINNER2_W,
  THREE_W, ONE2_W, LUCKILY_W, UNLUCKILY_W, SCRATCH_W, IT_W, HERE_W, PACK_W,
  COMPUTER_W, TICKET_W, ITS_W, GOLD_W, WITHIN_W, CUSTOMER_W, SO2_W, SUBSCRIBE, SHARE_LAST,
  lightAt, drawTicketFace, TICKET_BOARDS, SINGLETONS,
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

// ---------------- person() — three kits, one placement logic ----------------
// The three toon files share the same Pen API (structurally identical), but
// each exports its own Pen/Outfit/FrontOpts types. The pool hands us the
// template Pen; the Tommy/Raka draw calls cast it to their own Pen type
// (safe: same methods, same canvas). Seed 7 for Tommy + Raka (approved faces).
type View = { side: boolean; mirror: boolean; back?: boolean };
const place = (key: string, draw: (p: Pen) => void, x: number, y: number, z: number, scale: number, mirror: boolean, sy: number, roll: number, w: number, h: number, k: number): Place & { tierKey: string } => ({
  key, x, y, z, scale, mirror, tierKey: `${w}`, sy, ...(roll ? { roll } : {}), draw, size: [w, h, k],
});
type Who = { i: number; o: Outfit; okey: string };
const person = (cam: CamInfo, who: Who, x: number, y: number, z: number, view: View, fo: FrontOpts, so: SideOpts, bo?: BackOpts, scale = 1, roll = 0): Place & { tierKey: string } => {
  const d = cam.pos.distanceTo(tmp.set(x, y + 1.2, z)) / scale;
  const [w, h, k] = tier(d);
  const mirror = view.side && view.mirror, light = light2D(cam, mirror), seed = ((who.i * 5 + 3) % 7) + 1;
  const f2: FrontOpts = { ...fo, light, seed }, s2: SideOpts = { ...so, light, seed };
  const b2: BackOpts = { ...(bo ?? {}), light, seed };
  // 2.98D REMAKE: the pool key carries `|298` (never the old 2.8D key).
  const key = (view.back ? `B|${who.okey}|${fkey(b2)}` : view.side ? `S|${who.okey}|${fkey(s2)}` : `F|${who.okey}|${fkey(f2)}`) + "|298";
  const ph = view.back ? (bo?.phase ?? 0) : view.side ? (so.phase ?? 0) : (fo.phase ?? 0);
  const md = view.back ? bo?.mode : view.side ? so.mode : fo.mode;
  const sy = md === "march" ? 1 + 0.03 * Math.cos(4 * Math.PI * ph) : 1;
  return place(key, (p) => { if (view.back) bodyBack(p, who.o, b2); else if (view.side) bodySide(p, who.o, s2); else bodyFront(p, who.o, f2); apply298(p); },
    x, y, z, scale, mirror, sy, roll, w, h, k);
};
/** TOMMY — fedora khaki + olive field jacket + rust scarf (TOMMY_MAIN, seed 7). */
const personTommy = (cam: CamInfo, x: number, y: number, z: number, view: View, fo: Tommy.FrontOpts, so: Tommy.SideOpts, bo?: Tommy.BackOpts, scale = 1, roll = 0): Place & { tierKey: string } => {
  const d = cam.pos.distanceTo(tmp.set(x, y + 1.2, z)) / scale;
  const [w, h, k] = tier(d);
  const mirror = view.side && view.mirror, light = light2D(cam, mirror);
  const f2: Tommy.FrontOpts = { ...fo, light, seed: 7 }, s2: Tommy.SideOpts = { ...so, light, seed: 7 };
  const b2: Tommy.BackOpts = { ...(bo ?? {}), light, seed: 7 };
  const key = (view.back ? `B|tommy|${fkey(b2)}` : view.side ? `S|tommy|${fkey(s2)}` : `F|tommy|${fkey(f2)}`) + "|298";
  const ph = view.back ? (bo?.phase ?? 0) : view.side ? (so.phase ?? 0) : (fo.phase ?? 0);
  const md = view.back ? bo?.mode : view.side ? so.mode : fo.mode;
  const sy = md === "march" ? 1 + 0.03 * Math.cos(4 * Math.PI * ph) : 1;
  const o = Tommy.TOMMY_MAIN;
  return place(key, (p) => {
    const tp = p as unknown as Tommy.Pen;
    if (view.back) Tommy.bodyBack(tp, o, b2); else if (view.side) Tommy.bodySide(tp, o, s2); else Tommy.bodyFront(tp, o, f2);
    Tommy.apply298(tp);
  }, x, y, z, scale, mirror, sy, roll, w, h, k);
};
/** RAKA — navy suit + burgundy tie + quiff (RAKA, seed 7). */
const personRaka = (cam: CamInfo, x: number, y: number, z: number, view: View, fo: Raka.FrontOpts, so: Raka.SideOpts, bo?: Raka.BackOpts, scale = 1, roll = 0): Place & { tierKey: string } => {
  const d = cam.pos.distanceTo(tmp.set(x, y + 1.2, z)) / scale;
  const [w, h, k] = tier(d);
  const mirror = view.side && view.mirror, light = light2D(cam, mirror);
  const f2: Raka.FrontOpts = { ...fo, light, seed: 7 }, s2: Raka.SideOpts = { ...so, light, seed: 7 };
  const b2: Raka.BackOpts = { ...(bo ?? {}), light, seed: 7 };
  const key = (view.back ? `B|raka|${fkey(b2)}` : view.side ? `S|raka|${fkey(s2)}` : `F|raka|${fkey(f2)}`) + "|298";
  const ph = view.back ? (bo?.phase ?? 0) : view.side ? (so.phase ?? 0) : (fo.phase ?? 0);
  const md = view.back ? bo?.mode : view.side ? so.mode : fo.mode;
  const sy = md === "march" ? 1 + 0.03 * Math.cos(4 * Math.PI * ph) : 1;
  const o = Raka.RAKA;
  return place(key, (p) => {
    const rp = p as unknown as Raka.Pen;
    if (view.back) Raka.bodyBack(rp, o, b2); else if (view.side) Raka.bodySide(rp, o, s2); else Raka.bodyFront(rp, o, f2);
    Raka.apply298(rp);
  }, x, y, z, scale, mirror, sy, roll, w, h, k);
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
// ---------------- outfits (crowd only — Tommy/Raka come from their own files) ----------------
/** STORE CLERK (30s): green apron over a shirt + dark trousers (the shop's own). */
const CLERK_O: Outfit = { jacket: "#3f6f4a", pants: "#3b3f52", boots: "#4a3426", hat: "cap", cap: "#2f5f3a", hair: "#2a2018", skin: "#ecd0b6" };

const SWAPS_RAKA = [HOOK_END / FPS, TORONTO_W / FPS, RAKA_W / FPS, WINNER_W / FPS, BUT_W / FPS, COUNT_W / FPS, ONCE_W / FPS, CALLED_W / FPS, THREE_W / FPS, LUCKILY_W / FPS, HERE_W / FPS, ITS_W / FPS, SO2_W / FPS, SUBSCRIBE / FPS];
const SWAPS_TOMMY = [RAKA_W / FPS, TOMMY_W / FPS, COATING_W / FPS, SO_W / FPS, WINNER2_W / FPS, THREE_W / FPS, LUCKILY_W / FPS, SO2_W / FPS, SUBSCRIBE / FPS];
const SWAPS_CLERK = [WITHIN_W / FPS, CUSTOMER_W / FPS];

/** RAKA, front-facing unless bo is given (back view for the listener in a
 *  reverse two-shot). `prop` = "write" (pointing at numbers), ["crank", n]
 *  (scratching with the coin, S2), "chest" never (that's Tommy). `talk` =
 *  quantized lip-sync amount (0 = mouth closed). `wave` = right arm raised
 *  (S1/S13/S15: holding the ticket / drill core up). */
const raka = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, z: number, i = 2900, yOff = 0, opts: Partial<Raka.FrontOpts> = {}, bo?: Partial<Raka.BackOpts>) => {
  const talk = rakaTalking(f) ? talkQ(f) : 0;
  const fo: Raka.FrontOpts = { mode: "stand", expr, blink: lidAt(t, i, SWAPS_RAKA), phase: fq(f) / 66.7 + 1.11, talk, ...opts };
  const so: Raka.SideOpts = { mode: "stand", talk };
  const bOpts: Raka.BackOpts = { mode: "stand", expr, blink: lidAt(t, i, SWAPS_RAKA), phase: fq(f) / 66.7 + 1.11, talk: 0, ...bo };
  out.places.push(personRaka(cam, x, yOff, z, { side: false, mirror: false, back: bo !== undefined }, fo, so, bOpts));
  blob(out, x, yOff, z);
};
/** RAKA in profile (debate face-to-face: bodySide + mirror). `mirror` = faces
 *  screen-left (toward Tommy when Tommy stands screen-left of him). */
const rakaSide = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, z: number, mirror: boolean, i = 2900, yOff = 0) => {
  const talk = rakaTalking(f) ? talkQ(f) : 0;
  const fo: Raka.FrontOpts = { mode: "stand", expr, blink: lidAt(t, i, SWAPS_RAKA), phase: fq(f) / 66.7 + 1.11, talk };
  const so: Raka.SideOpts = { mode: "stand", talk, phase: fq(f) / 66.7 + 1.11 };
  out.places.push(personRaka(cam, x, yOff, z, { side: true, mirror }, fo, so));
  blob(out, x, yOff, z);
};
/** TOMMY, front-facing unless bo is given. `prop` = "write" (challenging,
 *  pointing back at the ticket), "chest" (demanding proof, S8). `talk` =
 *  quantized lip-sync amount. `wave` = right arm raised. */
const tommy = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, z: number, i = 2950, yOff = 0, opts: Partial<Tommy.FrontOpts> = {}, bo?: Partial<Tommy.BackOpts>) => {
  const talk = tommyTalking(f) ? talkQ(f) : 0;
  const fo: Tommy.FrontOpts = { mode: "stand", expr, blink: lidAt(t, i, SWAPS_TOMMY), phase: fq(f) / 66.7 + 2.22, talk, ...opts };
  const so: Tommy.SideOpts = { mode: "stand", talk };
  const bOpts: Tommy.BackOpts = { mode: "stand", expr, blink: lidAt(t, i, SWAPS_TOMMY), phase: fq(f) / 66.7 + 2.22, talk: 0, ...bo };
  out.places.push(personTommy(cam, x, yOff, z, { side: false, mirror: false, back: bo !== undefined }, fo, so, bOpts));
  blob(out, x, yOff, z);
};
/** TOMMY in profile (debate face-to-face). */
const tommySide = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, z: number, mirror: boolean, i = 2950, yOff = 0) => {
  const talk = tommyTalking(f) ? talkQ(f) : 0;
  const fo: Tommy.FrontOpts = { mode: "stand", expr, blink: lidAt(t, i, SWAPS_TOMMY), phase: fq(f) / 66.7 + 2.22, talk };
  const so: Tommy.SideOpts = { mode: "stand", talk, phase: fq(f) / 66.7 + 2.22 };
  out.places.push(personTommy(cam, x, yOff, z, { side: true, mirror }, fo, so));
  blob(out, x, yOff, z);
};
/** STORE CLERK, front-facing. `wave` = right arm raised (S14: reaching up
 *  to pull the game from the rack). */
const clerk = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, z: number, i = 2960, yOff = 0, wave?: number) => {
  const fo: FrontOpts = { mode: "stand", expr, blink: lidAt(t, i, SWAPS_CLERK), phase: fq(f) / 66.7 + 3.33, talk: 0, ...(wave !== undefined ? { wave } : {}) };
  const so: SideOpts = { mode: "stand", talk: 0 };
  out.places.push(person(cam, { i, o: CLERK_O, okey: "clerk" }, x, yOff, z, { side: false, mirror: false }, fo, so));
  blob(out, x, yOff, z);
};
/** one crowd member: fixed blink 0 + fixed phase so the texture pool stays
 *  stable across frames (no per-frame redraw churn). Store customers face
 *  the counter (front); pedestrians walk in profile (side view, mirror by
 *  walking direction). All whole, all doing something. */
const crowdMember = (cam: CamInfo, f: number, out: Stage, k: number, x: number, z: number, expr: Expr, side: boolean, mirror: boolean, mode: "stand" | "stroll" = "stand", phase = 0, yOff = 0) => {
  const i = 3000 + k;
  out.places.push(person(cam, { i, o: townsfolk(k % 12), okey: `crowd${k % 12}` }, x, yOff, z, { side, mirror, back: false },
    { mode, expr, blink: 0, phase: mode === "stroll" ? phase : 1.11 + (k % 7) * 0.37, talk: 0 }, { mode: "stand", talk: 0, phase },
    { mode: "stand", expr, blink: 0, phase: 1.11 + (k % 7) * 0.37, look: 0 }, 0.95 + (k % 3) * 0.03));
  if (yOff === 0) blob(out, x, 0, z, 0.95);
};

// ---------------- fx cards ----------------
/** the HERO TICKET held up (S1/S15): the full ticket face (drawTicketFace,
 *  shared with the 3D texture, so the numbers are always identical), with
 *  the singleton gold glow baked in. Portrait card 0.55 x 0.99 m. */
const ticketHeldFx = (f: number, out: Stage, x: number, y: number, z: number, w = 0.55) => {
  const glow = singletonGlowAt(f);
  const gq: [number, number, number] = [Math.round(glow[0] * 4) / 4, Math.round(glow[1] * 4) / 4, Math.round(glow[2] * 4) / 4];
  out.fx.push({
    key: `ticketheld|${gq.join(",")}`, cw: 512, ch: 920,
    draw: (p) => { drawTicketFace(p.g, 512, 920, gq); },
    x, y, z, w, h: w * (920 / 512), soft: false,
  });
};
/** the ticket lying FLAT on the counter (S9 sorting row): one small ticket
 *  card per ticket, positions lerp from a row into win/lose piles by sortU.
 *  The WINNER ticket (i=0) carries the gold glow. Flat card, title NORTH
 *  (rot 0: the flat rotation maps canvas-top to -z, away from the south
 *  camera, so the text reads upright from the south). v1 used rot PI and
 *  the title sat at the south edge, upside-down. The cards ride at y 1.06
 *  (+4 mm per ticket so the lose pile stacks without z-fighting) — ABOVE
 *  the static 3D hero ticket plane (y 1.045), so the row never z-fights it. */
const sortTicketFx = (f: number, out: Stage, i: number, x0: number, z0: number, x1: number, z1: number, winner: boolean) => {
  const u = sortU(f);
  const x = x0 + (x1 - x0) * u, z = z0 + (z1 - z0) * u;
  const glow: [number, number, number] = winner ? singletonGlowAt(f) : [0, 0, 0];
  const gq: [number, number, number] = [Math.round(glow[0] * 4) / 4, Math.round(glow[1] * 4) / 4, Math.round(glow[2] * 4) / 4];
  out.fx.push({
    key: `sortticket|${i}|${Math.round(u * 8)}|${gq.join(",")}`, cw: 256, ch: 460,
    draw: (p) => { drawTicketFace(p.g, 256, 460, gq); },
    x, y: 1.06 + i * 0.004, z, w: 0.28, h: 0.5, flat: true, rot: 0, soft: false,
  });
};
/** the COIN (Canadian quarter, ref canadian-quarter-coin.webp): silver,
 *  reeded edge, "25" in the middle. Held (S2, billboarded at the hand) or
 *  lying flat on the counter (S7). */
const coinFx = (f: number, out: Stage, x: number, y: number, z: number, flat = false, rot = 0) => {
  void f;
  out.fx.push({
    key: "coin", cw: 120, ch: 120,
    draw: (p) => {
      const g = p.g;
      g.save();
      // reeded edge
      g.strokeStyle = "#8a8a92"; g.lineWidth = 3;
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2;
        g.beginPath(); g.moveTo(60 + Math.cos(a) * 52, 60 + Math.sin(a) * 52); g.lineTo(60 + Math.cos(a) * 57, 60 + Math.sin(a) * 57); g.stroke();
      }
      const gr = g.createRadialGradient(48, 48, 6, 60, 60, 54);
      gr.addColorStop(0, "#e8e8ee"); gr.addColorStop(0.7, "#b8b8c0"); gr.addColorStop(1, "#8a8a92");
      g.fillStyle = gr; g.beginPath(); g.arc(60, 60, 54, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "#5a5a62"; g.lineWidth = 3; g.beginPath(); g.arc(60, 60, 54, 0, Math.PI * 2); g.stroke();
      g.fillStyle = "#5a5a62"; g.font = "900 34px Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
      g.fillText("25", 60, 62);
      g.restore();
    },
    x, y, z, w: 0.11, h: 0.11, flat, rot, soft: false,
  });
};
/** the ENVELOPE (S10): white, red stripe, travels from Raka's hand to the
 *  mailbox slot by envelopeAt. */
const envelopeFx = (f: number, out: Stage, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) => {
  const u = envelopeAt(f);
  const x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * 0.15, z = z0 + (z1 - z0) * u;
  out.fx.push({
    key: `envelope|${Math.round(u * 10)}`, cw: 200, ch: 140,
    draw: (p) => {
      const g = p.g;
      g.save();
      g.fillStyle = "#f4f1e8"; g.fillRect(6, 10, 188, 120);
      g.strokeStyle = "#241726"; g.lineWidth = 4; g.strokeRect(6, 10, 188, 120);
      // envelope flap (V) + red stripe
      g.strokeStyle = "#8a8a92"; g.lineWidth = 3;
      g.beginPath(); g.moveTo(6, 10); g.lineTo(100, 78); g.lineTo(194, 10); g.stroke();
      g.fillStyle = "#c8352a"; g.fillRect(6, 96, 188, 12);
      g.restore();
    },
    x, y, z, w: 0.32, h: 0.22, rot: -0.1 + u * 0.2, soft: false,
  });
};
/** the DRILL CORE sample (S13): grey cylinder with gold flecks + a gold
 *  star glint (opacity = drillGlowAt). Held up in Raka's raised hand. */
const drillCoreFx = (f: number, out: Stage, x: number, y: number, z: number) => {
  const gl = drillGlowAt(f);
  out.fx.push({
    key: `drillcore|${Math.round(gl * 6)}`, cw: 160, ch: 260,
    draw: (p) => {
      const g = p.g;
      g.save();
      // the core: grey cylinder (drawn as a rounded bar, tilted)
      g.translate(80, 130); g.rotate(-0.5);
      const gr = g.createLinearGradient(-26, 0, 26, 0);
      gr.addColorStop(0, "#6a6a70"); gr.addColorStop(0.5, "#9a9aa2"); gr.addColorStop(1, "#5a5a62");
      g.fillStyle = gr;
      g.beginPath();
      if (typeof g.roundRect === "function") g.roundRect(-26, -100, 52, 200, 24); else g.rect(-26, -100, 52, 200);
      g.fill();
      g.strokeStyle = "#241726"; g.lineWidth = 4; g.stroke();
      // gold flecks in the rock
      g.fillStyle = "#ffd700";
      for (const [fx, fy] of [[-10, -60], [8, -20], [-6, 30], [10, 70]] as const) {
        g.beginPath(); g.arc(fx, fy, 6, 0, Math.PI * 2); g.fill();
      }
      g.restore();
      // gold star glint
      if (gl > 0) {
        g.save();
        g.globalAlpha = gl;
        g.fillStyle = "#ffe98a";
        g.beginPath();
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2, r1 = 34, r2 = 10;
          g.lineTo(118 + Math.cos(a) * r1, 40 + Math.sin(a) * r1);
          g.lineTo(118 + Math.cos(a + Math.PI / 8) * r2, 40 + Math.sin(a + Math.PI / 8) * r2);
        }
        g.closePath(); g.fill();
        g.restore();
      }
    },
    x, y, z, w: 0.22, h: 0.36, soft: false,
  });
};
/** the LIGHT TRACE (S12): a golden fingerprint line from the CRT screen to
 *  the ticket numbers on the desk — a curved glowing line with dots. */
const lightTraceFx = (f: number, out: Stage, x: number, y: number, z: number) => {
  void f;
  out.fx.push({
    key: "lighttrace", cw: 360, ch: 120,
    draw: (p) => {
      const g = p.g;
      g.save();
      // glowing curve (screen -> ticket)
      g.strokeStyle = "rgba(255,215,0,0.9)"; g.lineWidth = 6; g.lineCap = "round";
      g.shadowColor = "#ffd700"; g.shadowBlur = 12;
      g.beginPath(); g.moveTo(20, 90); g.quadraticCurveTo(180, 20, 340, 80); g.stroke();
      // fingerprint dots along the curve
      g.fillStyle = "#ffe98a";
      for (const [dx, dy] of [[70, 66], [130, 48], [190, 40], [250, 48], [300, 64]] as const) {
        g.beginPath(); g.arc(dx, dy, 7, 0, Math.PI * 2); g.fill();
      }
      g.restore();
    },
    x, y, z, w: 1.1, h: 0.37, soft: true,
  });
};
/** the gold starburst glint over a held ticket (S1/S15, small — the glow
 *  itself is baked into the ticket face; this is the sparkle on top). */
const goldGlintFx = (f: number, out: Stage, x: number, y: number, z: number) => {
  const glow = singletonGlowAt(f);
  const m = Math.max(glow[0], glow[1], glow[2]);
  if (m <= 0) return;
  out.fx.push({
    key: `glint|${Math.round(m * 4)}`, cw: 120, ch: 120,
    draw: (p) => {
      const g = p.g;
      g.save();
      g.fillStyle = "rgba(255,233,138,0.95)";
      g.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2, r1 = 52, r2 = 14;
        g.lineTo(60 + Math.cos(a) * r1, 60 + Math.sin(a) * r1);
        g.lineTo(60 + Math.cos(a + Math.PI / 8) * r2, 60 + Math.sin(a + Math.PI / 8) * r2);
      }
      g.closePath(); g.fill();
      g.restore();
    },
    x, y, z, w: 0.16, h: 0.16, soft: true,
  });
};

export const stage = (id: number, t: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  LNAME = lightAt(f);
  findSun(cam, SUN);
  void smooth; void mix; void D0; void SHOTS; void easeOutBack;
  void HOOK_END; void TODAY; void CTA;
  void CAMP; void COUNTER_POS; void TICKET_POS; void DESK_POS; void CRT_POS;
  void STORE_POS; void OFFICE_POS; void STREET_POS; void SHOPFRONT_POS;
  void MAILBOX_POS; void CHAIR_POS; void TENT_POS; void CALENDAR_POS;
  void SURFACE; void TEXAS; void MOUTH; void RAKA_HOME; void TOMMY_HOME;
  void CLERK_HOME;
  void ONE_W; void THING_W; void TORONTO_W; void DOLLARS_W; void RAKA_W;
  void WINNER_W; void TOMMY_W; void COATING_W; void BUT_W; void THIRTYNINE_W;
  void COUNT_W; void ONCE_W; void CALLED_W; void LATEX_W; void SO_W;
  void WINNER2_W; void THREE_W; void ONE2_W; void LUCKILY_W; void UNLUCKILY_W;
  void SCRATCH_W; void IT_W; void HERE_W; void PACK_W; void COMPUTER_W;
  void TICKET_W; void ITS_W; void GOLD_W; void WITHIN_W; void CUSTOMER_W;
  void SO2_W; void SUBSCRIBE; void SHARE_LAST;
  void neonAt; void printerAt; void emptySlotAt; void downloadAt;
  void crowdCard; void crowdSide; void crowdPirate; void CROWD_N;
  void TICKET_BOARDS; void SINGLETONS; void flashAt;
  const rk = rakaAt(f), tm = tommyAt(f), ck = clerkAt(f);
  const rakaHere = rakaVisible(f), tommyHere = tommyVisible(f), clerkHere = clerkVisible(f);
  const customers = (exprs: Expr[]) => {
    for (let k = 0; k < 4; k++) {
      const [x, z] = crowdAt_pos(k);
      crowdMember(cam, f, out, k, x, z, exprs[k % exprs.length], false, false);
    }
  };
  const pedestrians = () => {
    for (let k = 0; k < 12; k++) {
      const p = pedestrianAt(k, f);
      const dirEast = k % 2 === 0; // eastbound walks face screen-right
      crowdMember(cam, f, out, 4 + k, p.x, p.z, "neutral", true, !dirEast, "stroll", fq(f) / 30 + k * 0.37);
    }
  };
  switch (id) {
    case 1: { // HOOK: LOW CU — RAKA BIG, holding the UNSCRATCHED ticket up
      // at chest height (prop "paper": his right hand is at chest height
      // and grips the ticket from behind, so the card hangs from the hand
      // and its top edge stays BELOW his chin — his whole face stays clear;
      // singletons glowing gold); TOMMY sceptical behind his shoulder.
      // v1 (wave=1 + ticket at face height, x +0.37) covered half of Raka's
      // face and ran off the right edge — the still gate failed it.
      if (rakaHere) raka(cam, t, f, out, f < 50 ? "grin" : "smile", rk.x, rk.z, 2900, rk.y, { prop: "paper" });
      ticketHeldFx(f, out, rk.x + 0.05, 0.62, rk.z + 0.25, 0.5);
      goldGlintFx(f, out, rk.x + 0.05, 0.9, rk.z + 0.27);
      if (tommyHere) tommy(cam, t, f, out, "stern", tm.x, tm.z, 2950, tm.y, {}, { look: 0.6 });
      if (clerkHere) clerk(cam, t, f, out, "neutral", ck.x, ck.z, 2960, ck.y);
      break;
    }
    case 2: { // MEDIUM 3/4 OFFICE — RAKA at the desk, scratching a ticket
      // with the coin (prop "crank" = circular scratching hand); the coin
      // card sits at his hand; three dollar bills are on the desk (3D).
      if (rakaHere) raka(cam, t, f, out, f < 200 ? "neutral" : "shock", rk.x, rk.z, 2900, rk.y, { prop: ["crank", fq(f) / 30] });
      coinFx(f, out, rk.x + 0.32, 0.95, rk.z + 0.55);
      break;
    }
    case 3: { // PROFILE TWO-SHOT (east camera) — RAKA dialog (lip-sync),
      // face-to-face debate: Raka (0.5,-2.7) faces south/screen-left
      // (mirror=true), Tommy (0.5,-1.9) faces north/screen-right. v1 used a
      // south camera + Tommy's back and Raka was fully hidden behind him.
      if (rakaHere) rakaSide(cam, t, f, out, "grin", rk.x, rk.z, true, 2900, rk.y);
      if (tommyHere) tommySide(cam, t, f, out, "stern", tm.x, tm.z, false, 2950, tm.y);
      customers(["neutral", "neutral", "smile", "neutral"]);
      break;
    }
    case 4: { // PROFILE TWO-SHOT REVERSE (west camera) — TOMMY dialog
      // (lip-sync): mirrors swap — Tommy faces north/screen-left
      // (mirror=true), Raka faces south/screen-right (mirror=false).
      if (tommyHere) tommySide(cam, t, f, out, "stern", tm.x, tm.z, true, 2950, tm.y);
      if (rakaHere) rakaSide(cam, t, f, out, "smile", rk.x, rk.z, false, 2900, rk.y);
      customers(["neutral", "neutral", "neutral", "neutral"]);
      break;
    }
    case 5: { // MACRO — the ticket on the counter (3D + gold glow plane in
      // build.ts/world.ts); no characters in frame. A coin lies flat at the
      // ticket's right edge (context: this is a scratch ticket).
      coinFx(f, out, 0.35, 1.045, -0.75, true); // v2: was (0.55,-0.7) — outside the S5 macro frame (byte-identical still proved it); (0.35,-0.75) sits just right of the ticket's edge, inside the frame
      break;
    }
    case 6: { // MEDIUM 3/4 — RAKA counts on the ticket, pointing one by one
      // (prop "write"); singletons light up gold (3D glow plane); TOMMY
      // leans in from the east side in profile.
      if (rakaHere) raka(cam, t, f, out, "grin", rk.x, rk.z, 2900, rk.y, { prop: "write" });
      if (tommyHere) tommySide(cam, t, f, out, "nervous", tm.x, tm.z, true, 2950, tm.y);
      customers(["neutral", "smile", "neutral", "neutral"]);
      break;
    }
    case 7: { // MACRO singleton — singletons glow gold one by one (3D glow
      // plane); the coin lies flat beside the ticket on the counter.
      coinFx(f, out, 0.48, 1.045, -0.72, true);
      break;
    }
    case 8: { // MEDIUM TWO-SHOT — TOMMY dialog (lip-sync), demanding proof
      // (prop "chest", hand on chest); RAKA grins.
      if (tommyHere) tommy(cam, t, f, out, "sly", tm.x, tm.z, 2950, tm.y, { prop: "chest" });
      if (rakaHere) raka(cam, t, f, out, "grin", rk.x, rk.z, 2900, rk.y);
      customers(["neutral", "neutral", "neutral", "smile"]);
      break;
    }
    case 9: { // STEEP TABLE — RAKA sorts tickets on the counter into win/lose
      // piles (flat Fx cards, positions lerp by sortU); the winning ticket
      // glows gold; TOMMY's eyes go wide (shock).
      if (rakaHere) raka(cam, t, f, out, "grin", rk.x, rk.z, 2900, rk.y, { prop: "write" });
      // 6 tickets in TWO STAGGERED ROWS of 3 (a single row of 6 does not fit
      // the free counter top between the candy jar x -0.9 and the mailbox
      // x 0.75 — v1's row x -1.0..1.0 ran under both props and the tickets
      // vanished). Start: row A (i 0-2) z -1.15, row B (i 3-5) z -0.85.
      // End: the WINNER (ticket 0, gold) stays alone left; the other five
      // stack into a lose pile right (x 0.30..0.58, clear of the mailbox).
      const starts: [number, number][] = [[-0.45, -1.15], [-0.05, -1.15], [0.35, -1.15], [-0.45, -0.85], [-0.05, -0.85], [0.35, -0.85]];
      const piles: [number, number][] = [[-0.45, -1.15], [0.30, -0.98], [0.38, -0.88], [0.46, -0.98], [0.54, -0.88], [0.58, -0.98]];
      for (let i = 0; i < 6; i++) {
        const [x0, z0] = starts[i], [x1, z1] = piles[i];
        sortTicketFx(f, out, i, x0, z0, x1, z1, i === 0);
      }
      if (tommyHere) tommy(cam, t, f, out, f < 1130 ? "nervous" : "shock", tm.x, tm.z, 2950, tm.y);
      customers(["shock", "neutral", "shock", "neutral"]);
      break;
    }
    case 10: { // MEDIUM TWO-SHOT — LUCKILY/UNLUCKILY: RAKA puts the envelope
      // into the mailbox on the counter (envelope Fx travels by envelopeAt);
      // TOMMY nods in agreement.
      if (rakaHere) raka(cam, t, f, out, "smile", rk.x, rk.z, 2900, rk.y, { prop: "write" });
      envelopeFx(f, out, rk.x + 0.3, 1.1, rk.z + 0.4, 1.0, 1.28, -1.05);
      if (tommyHere) tommy(cam, t, f, out, "smile", tm.x, tm.z, 2950, tm.y);
      customers(["smile", "neutral", "smile", "neutral"]);
      break;
    }
    case 11: { // MEDIUM OFFICE — RAKA at the desk, stacks of printed
      // tickets + PRIZE LIST board (3D); the mini printer prints a ticket
      // out (strip animates in world.ts via printerAt).
      if (rakaHere) raka(cam, t, f, out, "neutral", rk.x, rk.z, 2900, rk.y, { prop: "write" });
      break;
    }
    case 12: { // MACRO — CRT screen + ticket side by side (3D); the light
      // trace (fingerprint) runs from the computer to the ticket numbers.
      lightTraceFx(f, out, 29.85, 1.15, -1.35);
      break;
    }
    case 13: { // MEDIUM office — RAKA holds the drill-core sample up
      // (wave=1), gold glint; mining map + paper stacks behind him (3D).
      if (rakaHere) raka(cam, t, f, out, "grin", rk.x, rk.z, 2900, rk.y, { wave: 1 });
      drillCoreFx(f, out, rk.x + 0.37, 1.1, rk.z + 0.3);
      break;
    }
    case 14: { // WIDE HIGH street — the CLERK inside the storefront nook
      // reaches up (wave=1) to pull the tic-tac-toe game from the rack
      // (that slot is EMPTY from f1777 — world.ts hides the ticket mesh);
      // customers watch inside; pedestrians walk the sidewalks.
      if (clerkHere) clerk(cam, t, f, out, "neutral", ck.x, ck.z, 2960, ck.y, 1);
      crowdMember(cam, f, out, 0, 58.6, -7.8, "neutral", false, false);
      crowdMember(cam, f, out, 1, 61.4, -7.8, "shock", false, false);
      pedestrians();
      break;
    }
    case 15: { // FINALE slow push-in CU — RAKA + TOMMY together behind the
      // counter, holding the ticket up together; golden hour through the
      // window; CTA VOICE (no UI).
      if (rakaHere) raka(cam, t, f, out, "smile", rk.x, rk.z, 2900, rk.y, { wave: 1 });
      if (tommyHere) tommy(cam, t, f, out, "smile", tm.x, tm.z, 2950, tm.y, { wave: 1 });
      ticketHeldFx(f, out, 0.5, 1.15, -2.0, 0.5);
      goldGlintFx(f, out, 0.5, 1.45, -1.98);
      break;
    }
    default: break;
  }
  return out;
};

export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
