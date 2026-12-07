// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for Video 98.
// RAKA (Zhang Heng, protagonist — navy blazer + burgundy tie + quiff, voice
// Twenty, dialog S3 + S10) + TOMMY (sceptical minister, lead host — fedora
// khaki + field jacket olive + rust scarf, voice briggs, dialog S4 + S7 + S11)
// + EMPEROR SHUN (seated on the throne, BACK to camera — aturan 6 Des) +
// COURT HISTORIAN (writes the quake's direction, S16) + LONGXI MESSENGER
// (rides in S9, kneels with the scroll S10, rides away S13) + 12 HAN COURT
// OFFICIALS (laughing in S5, MANY, whole) + 8 LONGXI REFUGEES (fleeing, S12).
// Fx cards: the bronze ball held up (S1/S7), water ripples (S15), horse/ruin
// dust (S9/S12), handshake sparkle (S13), the scroll (S10/S11, NO TEXT),
// CLANG stars (S6). Cards live on the NOINK layer so the world ink pass never
// outlines their quads.
// DIALOG (Kondo 6 Des 2026 ~14:15 WIB): RAKA + TOMMY speak with their own
// voices (Twenty / briggs); lip-sync 4.2 Hz via talkAt() — the mouth is OPEN
// only while they talk, CLOSED otherwise (toon.ts talk opt).
// DUO WAJIB (Kondo 7 Des 2026 ~22:22/22:23/22:25 WIB): TOMMY + RAKA appear in
// EVERY video, their names are SPOKEN, they DEBATE the fact (3 exchanges).
// 2.98D v2 (Kondo 6 Des 2026 ~16:30 WIB, DISETUJUI): every character draw is
// wrapped in apply298 v2 (toon.ts) and the pool key carries `|298`.
// TOMMY v3 (fedora + field jacket, DISETUJUI Kondo 7 Des ~23:07 WIB) + RAKA v2
// (quiff + burgundy tie) vendored into toon.ts.
// KUALITAS REFERENSI — VIDEO ES PUTER: characters are BIG in frame
// (medium/close-up dominant, 60-70% of frame height) — the cameras in story.ts
// sit close for that; the cast here keeps everyone whole and readable at
// those distances. Wajah besar, ekspresi JELAS (tegas/kaget/panik/senyum).
// SKILL stickman-aksi-benda: benda tidak pernah melayang tanpa tangan —
// titik kontak kelihatan (RAKA holds the bronze ball; the messenger holds the
// scroll; the historian holds the brush). Nobody sits facing the camera in
// this video (emperor + messenger sit with their BACKS to the camera / in
// profile, aturan 6 Des 2026 ~17:54 WIB). S17 RAKA + TOMMY stand with their
// BACKS to the camera (full back, heads not turned).
// No text on screen anywhere (the scroll is blank cream — the words are VOICE).
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, bodyBack, townsfolk, fxShadow, fxContact, apply298,
  Outfit, Expr, FrontOpts, SideOpts, BackOpts, mix, TOMMY_MAIN, RAKA,
  fxBurst, fxStars,
} from "./toon";
import {
  FPS, D0, SHOTS, smooth, clamp01,
  HOOK_END, TODAY, CTA,
  CAMP, TABLE_POS, CHAIR_POS, TENT_POS, CALENDAR_POS, SURFACE, TEXAS, MOUTH,
  JAR_POS, RAKA_HOME, TOMMY_HOME, THRONE_POS, HISTORIAN_POS, MESSENGER_KNEEL,
  GATE_POS, LONGXI_POS,
  rakaAt, tommyAt, emperorAt, historianAt, messengerAt,
  rakaVisible, tommyVisible, emperorVisible, historianVisible, messengerVisible,
  messengerRiding,
  horseAt, truckAt, rippleAt, fireAt, neonAt, flashAt, lanternAt, dustAt,
  talkAt, rakaTalking, tommyTalking,
  crowdAt_pos, crowdLongxiAt_pos, crowdCard, crowdSide, crowdPirate, CROWD_N,
  CROWD_LONGXI_N,
  HE_W, RUN_W, CHINA_W, MOUTH_W, RAKA1_W, RAKA1_END, TOMMY1_W, TOMMY1_END,
  COURT_W, CHINA2_W, WEEKS_W, THING_W, TOMMY2_W, TOMMY2_END, COURT2_W,
  WATCHING_W, MESSENGER_W, LONGXI1_W, RAKA2_W, RAKA2_END, TOMMY3_W, TOMMY3_END,
  QUAKE_W, COULD_W, LUCKILY_W, HORSE_W, INSIDE_W, DROPPED_W, THINK_W,
  RIPPLES_W, AFTER_W, DETECTOR_W, NEXT_W, SUBSCRIBE, SHARE_LAST,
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
/** RAKA (Zhang Heng, protagonist) + TOMMY (sceptical minister, lead host) —
 *  the APPROVED character defs, vendored into toon.ts (TOMMY_MAIN v3 +
 *  RAKA v2). Wajah JANGAN diubah. */
const TOMMY_O = TOMMY_MAIN;
const RAKA_O = RAKA;
/** EMPEROR SHUN (Han emperor, gold-yellow robe + black winged cap, red sash).
 *  Ref: 03-emperor-costume-photo.jpg, 03-emperor-costume-studio.jpg. */
const EMPEROR_O: Outfit = { jacket: "#d9a441", pants: "#7a1f2b", boots: "#1a1a1a", hat: "cap", cap: "#1a1a1a", skin: "#ffe2c2", sash: "#c0353a", buttons: "#8a6a2a" };
/** COURT HISTORIAN (grey-green robe, writes the quake's direction, S16).
 *  Ref: 10-bamboo-slips.jpg, 10-calligraphy-brush-hand.jpg. */
const HISTORIAN_O: Outfit = { jacket: "#5a6a5a", pants: "#3b3f52", boots: "#4a3426", hat: "cap", cap: "#4a3a2a", skin: "#ecd0b6" };
/** LONGXI MESSENGER (dusty brown riding clothes, S9/S10/S13).
 *  Ref: 04-horse-pottery-han.jpg. */
const MESSENGER_O: Outfit = { jacket: "#8a6a42", pants: "#3b3f52", boots: "#4a3426", hat: "cap", cap: "#6a4a2f", skin: "#f5c9a0" };
/** HAN COURT OFFICIALS (robes in muted Han colours, black caps, sashes).
 *  Ref: 03-official-han-robe-photo.jpg, 03-official-court-attire-diagram.jpg. */
const HAN_ROBES: Outfit[] = [
  { jacket: "#8c3b4a", pants: "#3b3f52", boots: "#2a2018", hat: "cap", cap: "#1a1a1a", skin: "#ffe2c2", sash: "#d9a441" },
  { jacket: "#3f6fb5", pants: "#3b3f52", boots: "#2a2018", hat: "cap", cap: "#1a1a1a", skin: "#f5c9a0", sash: "#c0353a" },
  { jacket: "#5d7a3a", pants: "#3b3f52", boots: "#2a2018", hat: "cap", cap: "#1a1a1a", skin: "#ecd0b6", sash: "#d9a441" },
  { jacket: "#b5653f", pants: "#3b3f52", boots: "#2a2018", hat: "cap", cap: "#1a1a1a", skin: "#c99067", sash: "#3f6fb5" },
  { jacket: "#2f5f6a", pants: "#3b3f52", boots: "#2a2018", hat: "cap", cap: "#1a1a1a", skin: "#ffe2c2", sash: "#c0353a" },
  { jacket: "#7b5ac9", pants: "#3b3f52", boots: "#2a2018", hat: "cap", cap: "#1a1a1a", skin: "#f5c9a0", sash: "#d9a441" },
];
const hanOfficial = (v = 0): Outfit => HAN_ROBES[v % HAN_ROBES.length];

const SWAPS_RAKA = [HE_W / FPS, CHINA_W / FPS, RAKA1_W / FPS, RAKA1_END / FPS, COURT_W / FPS, WEEKS_W / FPS, TOMMY2_W / FPS, COURT2_W / FPS, MESSENGER_W / FPS, RAKA2_W / FPS, TOMMY3_W / FPS, LUCKILY_W / FPS, AFTER_W / FPS, NEXT_W / FPS, SUBSCRIBE / FPS];
const SWAPS_TOMMY = [CHINA_W / FPS, RAKA1_W / FPS, TOMMY1_W / FPS, TOMMY1_END / FPS, COURT_W / FPS, TOMMY2_W / FPS, TOMMY2_END / FPS, MESSENGER_W / FPS, RAKA2_W / FPS, TOMMY3_W / FPS, TOMMY3_END / FPS, LUCKILY_W / FPS, AFTER_W / FPS, NEXT_W / FPS, SUBSCRIBE / FPS];
const SWAPS_EMPEROR = [COURT_W / FPS, CHINA2_W / FPS];
const SWAPS_MESSENGER = [MESSENGER_W / FPS, RAKA2_W / FPS, LUCKILY_W / FPS];
const SWAPS_HISTORIAN = [AFTER_W / FPS, DETECTOR_W / FPS];

/** RAKA, front-facing unless bo is given (S17: BACK view — full back, head not
 *  turned, gazing at the jar + sunrise). `wave` = right arm raised (S1: holds
 *  the bronze ball up; S2/S3/S10: points). `run` = march mode, fast phase
 *  (S9: runs to the gate). `talk` = quantized lip-sync amount (RAKA talks in
 *  S3 + S10, Twenty — mouth "O" only while he talks). */
const raka = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, z: number, i = 2900, yOff = 0, wave?: number, run = false, bo?: Partial<BackOpts>) => {
  const talk = rakaTalking(f) ? talkQ(f) : 0;
  const fo: FrontOpts = { mode: run ? "march" : "stand", expr, blink: lidAt(t, i, SWAPS_RAKA), phase: run ? f / 6 : fq(f) / 66.7 + 1.11, talk, ...(wave !== undefined ? { wave } : {}) };
  const so: SideOpts = { mode: run ? "march" : "stand", talk };
  const bOpts: BackOpts = { mode: "stand", expr, blink: lidAt(t, i, SWAPS_RAKA), phase: fq(f) / 66.7 + 1.11, talk: 0, ...bo };
  out.places.push(person(cam, { i, o: RAKA_O, okey: "raka" }, x, yOff, z, { side: false, mirror: false, back: bo !== undefined }, fo, so, bOpts));
  blob(out, x, yOff, z);
};
/** TOMMY, front-facing unless bo is given (S17: BACK view beside Raka).
 *  `talk` = quantized lip-sync amount (TOMMY talks in S4 + S7 + S11, briggs). */
const tommy = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, z: number, i = 2950, yOff = 0, wave?: number, run = false, bo?: Partial<BackOpts>) => {
  const talk = tommyTalking(f) ? talkQ(f) : 0;
  const fo: FrontOpts = { mode: run ? "march" : "stand", expr, blink: lidAt(t, i, SWAPS_TOMMY), phase: run ? f / 6 : fq(f) / 66.7 + 2.22, talk, ...(wave !== undefined ? { wave } : {}) };
  const so: SideOpts = { mode: run ? "march" : "stand", talk };
  const bOpts: BackOpts = { mode: "stand", expr, blink: lidAt(t, i, SWAPS_TOMMY), phase: fq(f) / 66.7 + 2.22, talk: 0, ...bo };
  out.places.push(person(cam, { i, o: TOMMY_O, okey: "tommy" }, x, yOff, z, { side: false, mirror: false, back: bo !== undefined }, fo, so, bOpts));
  blob(out, x, yOff, z);
};
/** EMPEROR SHUN, seated on the throne (S5 only) — BACK to camera, mode "sit"
 *  (aturan 6 Des 2026: duduk menghadap belakang). The court faces the throne;
 *  we stand behind the court, looking at the throne. */
const emperor = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, z: number, i = 2960, yOff = 0) => {
  const fo: FrontOpts = { mode: "sit", expr, blink: lidAt(t, i, SWAPS_EMPEROR), phase: fq(f) / 66.7 + 3.33, talk: 0 };
  const so: SideOpts = { mode: "stand", talk: 0 };
  const bOpts: BackOpts = { mode: "sit", expr, blink: lidAt(t, i, SWAPS_EMPEROR), phase: fq(f) / 66.7 + 3.33, look: 0 };
  out.places.push(person(cam, { i, o: EMPEROR_O, okey: "emperor" }, x, yOff, z, { side: false, mirror: false, back: true }, fo, so, bOpts));
  blob(out, x, yOff, z);
};
/** COURT HISTORIAN (S16 only): stands at his desk, writing the quake's
 *  direction on a scroll (prop "write" = brush in hand). */
const historian = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, z: number, i = 2970, yOff = 0) => {
  const fo: FrontOpts = { mode: "stand", expr, blink: lidAt(t, i, SWAPS_HISTORIAN), phase: fq(f) / 66.7 + 4.44, talk: 0, prop: "write" };
  const so: SideOpts = { mode: "stand", talk: 0 };
  out.places.push(person(cam, { i, o: HISTORIAN_O, okey: "historian" }, x, yOff, z, { side: false, mirror: false }, fo, so));
  blob(out, x, yOff, z);
};
/** LONGXI MESSENGER: S9 riding the horse (mode "sit" at yOff 1.35, on the
 *  horse's back — the 3D horse carries him, the card sits on it); S10
 *  kneeling on the ground (mode "sit", prop "paper" = the scroll); S13
 *  riding away west (mode "sit" at yOff 1.35 again). */
const messenger = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, z: number, i = 2980, yOff = 0, kneeling = false) => {
  const riding = messengerRiding(f);
  const fo: FrontOpts = { mode: "sit", expr, blink: lidAt(t, i, SWAPS_MESSENGER), phase: fq(f) / 66.7 + 5.55, talk: 0, ...(kneeling ? { prop: "paper" } : {}) };
  const so: SideOpts = { mode: "stand", talk: 0 };
  out.places.push(person(cam, { i, o: MESSENGER_O, okey: "messenger" }, x, yOff, z, { side: false, mirror: false }, fo, so));
  if (!riding) blob(out, x, 0, z); // riding: the 3D horse casts the shadow, not the card
};
/** one court official: fixed blink 0 + fixed phase so the texture pool stays
 *  stable across frames (no per-frame redraw churn). Officials face the jar /
 *  the throne (front or profile). All whole, all doing something. */
const courtMember = (cam: CamInfo, f: number, out: Stage, k: number, x: number, z: number, expr: Expr, wave?: number, yOff = 0) => {
  const i = 3000 + k;
  const side = k % 4 === 1;
  const mirror = side && x < 0;
  out.places.push(person(cam, { i, o: hanOfficial(k % 6), okey: `han${k % 6}` }, x, yOff, z, { side, mirror, back: false },
    { mode: "stand", expr, blink: 0, phase: 1.11 + (k % 7) * 0.37, talk: 0, ...(wave !== undefined ? { wave } : {}) }, { mode: "stand", talk: 0 },
    { mode: "stand", expr, blink: 0, phase: 1.11 + (k % 7) * 0.37, look: 0 }, 0.95 + (k % 3) * 0.03));
  if (yOff === 0) blob(out, x, 0, z, 0.95);
};
/** one Longxi refugee (S12): running east away from the ruins (march mode,
 *  fast phase), dusty robe, shocked. */
const longxiMember = (cam: CamInfo, f: number, out: Stage, k: number, x: number, z: number, expr: Expr) => {
  const i = 3100 + k;
  out.places.push(person(cam, { i, o: hanOfficial((k + 2) % 6), okey: `han${(k + 2) % 6}` }, x, 0, z, { side: k % 2 === 0, mirror: false, back: false },
    { mode: "march", expr, blink: 0, phase: f / 6 + (k % 5) * 0.4, talk: 0 }, { mode: "march", talk: 0 },
    { mode: "stand", expr, blink: 0, phase: f / 6 + (k % 5) * 0.4, look: 0 }, 0.95));
  blob(out, x, 0, z, 0.95);
};

// ---------------- fx cards ----------------
/** the bronze ball RAKA holds up (S1 hook) or in his hand (S7): gold-bronze
 *  sphere with a painted highlight, held at the raised/hanging hand. */
const ballHeldFx = (f: number, out: Stage, x: number, y: number, z: number, w = 0.22) => {
  void f;
  out.fx.push({
    key: "ballheld", cw: 120, ch: 120,
    draw: (p) => {
      const g = p.g;
      g.save();
      const gr = g.createRadialGradient(44, 44, 4, 60, 60, 36);
      gr.addColorStop(0, "#f2d98a"); gr.addColorStop(0.5, "#c8a24a"); gr.addColorStop(1, "#8a6a2a");
      g.fillStyle = gr; g.beginPath(); g.arc(60, 60, 34, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "#241726"; g.lineWidth = 4; g.beginPath(); g.arc(60, 60, 34, 0, Math.PI * 2); g.stroke();
      g.fillStyle = "rgba(255,255,255,0.75)"; g.beginPath(); g.ellipse(48, 46, 10, 6, -0.6, 0, Math.PI * 2); g.fill();
      g.restore();
    },
    x, y, z, w, h: w, soft: false,
  });
};
/** water ripples in the glass (S15): expanding concentric rings, flat on the
 *  table (the 3D rings in world.ts are the same effect in 3D; this card is
 *  the readable 2D read of the rings from the macro camera). */
const rippleFx = (f: number, out: Stage, x: number, y: number, z: number) => {
  const u = rippleAt(f);
  out.fx.push({
    key: `ripple|${Math.round(u * 8)}`, cw: 240, ch: 240,
    draw: (p) => {
      const g = p.g;
      g.save();
      g.strokeStyle = "rgba(122,184,216,0.9)"; g.lineWidth = 5;
      for (let i = 0; i < 3; i++) {
        const rr = 30 + i * 30 + u * 22;
        g.beginPath(); g.ellipse(120, 120, rr, rr * 0.45, 0, 0, Math.PI * 2); g.stroke();
      }
      g.restore();
    },
    x, y, z, w: 0.5, h: 0.5, flat: true, soft: false,
  });
};
/** horse-hoof dust (S9) + ruin dust (S12): soft tan puffs, billboarded. */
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
/** handshake sparkle (S13): golden star burst between the two reaching hands
 *  (symbolic handshake — no contact-handshake rig). */
const sparkleFx = (f: number, out: Stage, x: number, y: number, z: number) => {
  out.fx.push({
    key: `sparkle|${f % 6}`, cw: 240, ch: 240,
    draw: (p) => fxBurst(p, (f % 30) / 30, "#ffe14d", 8, 30, 110),
    x, y, z, w: 0.5, h: 0.5, soft: false,
  });
};
/** the scroll TOMMY reads (S10/S11): a rolled bamboo scroll, no text on it
 *  (skill: no text on screen — the scroll is blank cream, the words are VOICE). */
const scrollFx = (f: number, out: Stage, x: number, y: number, z: number) => {
  void f;
  out.fx.push({
    key: "scroll", cw: 200, ch: 120,
    draw: (p) => {
      const g = p.g;
      g.save();
      g.fillStyle = "#f2e8d5";
      g.beginPath(); g.roundRect(20, 30, 160, 60, 8); g.fill();
      g.strokeStyle = "#241726"; g.lineWidth = 4; g.stroke();
      g.fillStyle = "#8a6a42";
      g.beginPath(); g.ellipse(20, 60, 10, 30, 0, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(180, 60, 10, 30, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "rgba(90,60,30,0.5)"; g.lineWidth = 3;
      for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(50, 45 + i * 14); g.lineTo(150, 45 + i * 14); g.stroke(); }
      g.restore();
    },
    x, y, z, w: 0.45, h: 0.27, rot: -0.2, soft: false,
  });
};
/** CLANG stars (S6): the impact flash when the ball lands in the toad's mouth. */
const clangFx = (f: number, out: Stage, x: number, y: number, z: number) => {
  const u = clamp01((f - 712) / 18);
  out.fx.push({
    key: `clang|${Math.round(u * 6)}`, cw: 200, ch: 200,
    draw: (p) => fxStars(p, u),
    x, y, z, w: 0.5, h: 0.5, soft: false,
  });
};

export const stage = (id: number, t: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  LNAME = lightAt(f);
  findSun(cam, SUN);
  void smooth; void mix; void D0; void SHOTS; void easeOutBack;
  void HOOK_END; void TODAY; void CTA;
  void CAMP; void TABLE_POS; void CHAIR_POS; void TENT_POS; void CALENDAR_POS;
  void SURFACE; void TEXAS; void MOUTH; void JAR_POS; void RAKA_HOME; void TOMMY_HOME;
  void THRONE_POS; void HISTORIAN_POS; void MESSENGER_KNEEL; void GATE_POS; void LONGXI_POS;
  void HE_W; void RUN_W; void CHINA_W; void MOUTH_W; void RAKA1_W;
  void RAKA1_END; void TOMMY1_W; void TOMMY1_END; void COURT_W; void CHINA2_W;
  void WEEKS_W; void THING_W; void TOMMY2_W; void TOMMY2_END; void COURT2_W;
  void WATCHING_W; void MESSENGER_W; void LONGXI1_W; void RAKA2_W; void RAKA2_END;
  void TOMMY3_W; void TOMMY3_END; void QUAKE_W; void COULD_W; void LUCKILY_W;
  void HORSE_W; void INSIDE_W; void DROPPED_W; void THINK_W; void RIPPLES_W;
  void AFTER_W; void DETECTOR_W; void NEXT_W; void SUBSCRIBE; void SHARE_LAST;
  void neonAt; void flashAt; void lanternAt; void dustAt; void rippleAt;
  void truckAt; void fireAt;
  void crowdPirate; void crowdCard; void crowdSide; void CROWD_N; void CROWD_LONGXI_N;
  const rk = rakaAt(f), tm = tommyAt(f), em = emperorAt(f), hi = historianAt(f), ms = messengerAt(f);
  const rakaHere = rakaVisible(f), tommyHere = tommyVisible(f), emperorHere = emperorVisible(f);
  const historianHere = historianVisible(f), messengerHere = messengerVisible(f);
  const court = (n: number, exprs: Expr[], waveK = -1) => {
    for (let k = 0; k < n; k++) {
      const [x, z] = crowdAt_pos(k);
      courtMember(cam, f, out, k, x, z, exprs[k % exprs.length], k === waveK ? 1 : undefined);
    }
  };
  switch (id) {
    case 1: { // HOOK: LOW CU — RAKA BIG, holding the BRONZE BALL up high to
      // the west dragon's mouth (wave=1 raises his right arm; the ball card
      // hangs from that hand).
      if (rakaHere) raka(cam, t, f, out, f < 70 ? "grin" : "neutral", rk.x, rk.z, 2900, rk.y, 1);
      ballHeldFx(f, out, rk.x + 0.35, 1.15, rk.z + 0.35);
      break;
    }
    case 2: { // MEDIUM 3/4 — the WHOLE JAR; RAKA points at it (wave=1),
      // TOMMY + court officials behind (MANY, whole).
      if (rakaHere) raka(cam, t, f, out, "neutral", rk.x, rk.z, 2900, rk.y, 1);
      if (tommyHere) tommy(cam, t, f, out, "neutral", tm.x, tm.z, 2950, tm.y);
      court(6, ["neutral", "grin", "neutral", "smile"]);
      break;
    }
    case 3: { // MEDIUM TWO-SHOT — DEBATE 1: RAKA dialog (lip-sync) points
      // west (wave=1), confident; TOMMY arms crossed, sceptical.
      if (rakaHere) raka(cam, t, f, out, "grin", rk.x, rk.z, 2900, rk.y, 1);
      if (tommyHere) tommy(cam, t, f, out, "stern", tm.x, tm.z, 2950, tm.y);
      break;
    }
    case 4: { // MEDIUM — TOMMY dialog (lip-sync): points at the jar (wave=1),
      // shakes his head; RAKA bows his head briefly (nervous).
      if (tommyHere) tommy(cam, t, f, out, "stern", tm.x, tm.z, 2950, tm.y, 1);
      if (rakaHere) raka(cam, t, f, out, "nervous", rk.x, rk.z, 2900, rk.y);
      break;
    }
    case 5: { // WIDE HALL — the WHOLE COURT LAUGHS (12 officials, whole,
      // pointing at the jar); emperor smiles on the throne (BACK to camera,
      // seated); RAKA small in the middle, holding the jar.
      if (emperorHere) emperor(cam, t, f, out, "neutral", em.x, em.z, 2960, em.y);
      court(12, ["laugh", "grin", "laugh", "grin"], 0);
      if (rakaHere) raka(cam, t, f, out, "nervous", rk.x, rk.z, 2900, rk.y);
      break;
    }
    case 6: { // MACRO — THE BALL DROPS: the 3D west dragon's jaw opens and
      // the bronze ball falls (world.ts animates it); CLANG stars when it
      // lands in the toad's mouth (f712-730).
      if (f >= 712 && f < 730) clangFx(f, out, -1.4, 0.5, 0.3);
      break;
    }
    case 7: { // MEDIUM — TOMMY dialog (lip-sync): waves his hand, dismissing
      // (wave=1); RAKA holds the fallen ball, stares at it.
      if (tommyHere) tommy(cam, t, f, out, "grin", tm.x, tm.z, 2950, tm.y, 1);
      if (rakaHere) raka(cam, t, f, out, "nervous", rk.x, rk.z, 2900, rk.y);
      ballHeldFx(f, out, rk.x - 0.25, 0.45, rk.z + 0.3, 0.16);
      break;
    }
    case 8: { // MEDIUM NIGHT — RAKA ALONE keeps watch beside the jar;
      // lanterns burn (world.ts); the jar is still.
      if (rakaHere) raka(cam, t, f, out, "neutral", rk.x, rk.z, 2900, rk.y);
      break;
    }
    case 9: { // WIDE TRACKING — the MESSENGER GALLOPS in from the west (the
      // 3D horse carries him, legs moving, dust at the hooves); RAKA +
      // TOMMY run to meet him at the gate (run=true, march mode).
      const h = horseAt(f);
      if (h) dustFx(f, out, h.x - 1, 0.3, h.z, false);
      if (messengerHere) messenger(cam, t, f, out, "neutral", ms.x, ms.z, 2980, ms.y);
      if (rakaHere) raka(cam, t, f, out, "neutral", rk.x, rk.z, 2900, rk.y, undefined, true);
      if (tommyHere) tommy(cam, t, f, out, "neutral", tm.x, tm.z, 2950, tm.y, undefined, true);
      break;
    }
    case 10: { // MEDIUM TWO-SHOT — DEBATE 3a: RAKA dialog (lip-sync) points
      // west (wave=1); the messenger KNEELS, hands over the scroll (prop
      // "paper"); TOMMY reads it (scroll card at his hand).
      if (rakaHere) raka(cam, t, f, out, "grin", rk.x, rk.z, 2900, rk.y, 1);
      if (messengerHere) messenger(cam, t, f, out, "neutral", ms.x, ms.z, 2980, ms.y, true);
      if (tommyHere) tommy(cam, t, f, out, "neutral", tm.x, tm.z, 2950, tm.y);
      scrollFx(f, out, tm.x + 0.3, 1.0, tm.z + 0.3);
      break;
    }
    case 11: { // CLOSE-UP TOMMY — TOMMY dialog (lip-sync): his face changes
      // from doubt (nervous) to wonder (grin); the scroll in his hand;
      // RAKA smiles behind him.
      if (tommyHere) tommy(cam, t, f, out, f < 1290 ? "nervous" : "grin", tm.x, tm.z, 2950, tm.y);
      scrollFx(f, out, tm.x + 0.3, 1.0, tm.z + 0.3);
      if (rakaHere) raka(cam, t, f, out, "smile", rk.x, rk.z, 2900, rk.y);
      break;
    }
    case 12: { // HIGH WIDE — PAYOFF: ruined Longxi for the WHOLE shot:
      // 8 refugees flee east (march mode), dust hangs over the ruins.
      // v2: S12b cutaway DELETED — refugees + dust run f1354-1472.
      for (let k = 0; k < 8; k++) {
        const [x, z] = crowdLongxiAt_pos(k);
        longxiMember(cam, f, out, k, x, z, k % 2 ? "shock" : "nervous");
      }
      dustFx(f, out, -70, 2, -25, true);
      break;
    }
    case 13: { // MEDIUM TWO-SHOT — LUCKILY/UNLUCKY: TOMMY + RAKA reach out
      // (wave 0.6 = half-raised reaching arms, sparkle between their hands
      // — symbolic handshake, no contact rig); the messenger rides away
      // west in the background (3D horse + card).
      if (tommyHere) tommy(cam, t, f, out, "grin", tm.x, tm.z, 2950, tm.y, 0.6);
      if (rakaHere) raka(cam, t, f, out, "grin", rk.x, rk.z, 2900, rk.y, 0.6);
      sparkleFx(f, out, 0, 1.0, 1.9);
      if (messengerHere) messenger(cam, t, f, out, "neutral", ms.x, ms.z, 2980, ms.y);
      break;
    }
    case 14: { // CUTAWAY X-RAY — MECHANISM: the sectioned jar (world.ts
      // animates pendulum -> rod -> jaw -> ball). No characters.
      break;
    }
    case 15: { // MACRO — ANALOGY: the glass of water on the table for the
      // WHOLE shot (f1748-1858): the water ripples (rings). v2: S15b cutaway
      // DELETED — rippleFx runs the whole shot, not just to f1810.
      rippleFx(f, out, 4.2, 0.95, 3.5);
      break;
    }
    case 16: { // MEDIUM — AFTERMATH: the historian writes the quake's
      // direction on a scroll (prop "write"); the jar stands proud; RAKA +
      // TOMMY stand beside it, proud.
      if (historianHere) historian(cam, t, f, out, "neutral", hi.x, hi.z, 2970, hi.y);
      if (rakaHere) raka(cam, t, f, out, "grin", rk.x, rk.z, 2900, rk.y);
      if (tommyHere) tommy(cam, t, f, out, "grin", tm.x, tm.z, 2950, tm.y);
      break;
    }
    case 17: { // FINALE golden CU — RAKA from BEHIND (full back, head not
      // turned) gazing at the jar + sunrise; TOMMY beside him, also from
      // behind; CTA VOICE (no UI).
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
