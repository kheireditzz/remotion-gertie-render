// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for Video 100.
// RAKA (protagonis, remaja berjas navy + dasi burgundy + quiff — CHARACTER.md,
// suara Twenty) + TOMMY (karakter utama channel, fedora khaki + jaket olive +
// syal rust — CHARACTER-UTAMA.md, suara Magnus) + CLERK (kasir hijau + topi,
// hanya tangan + badan di S12-S13, wajah tidak dominan) + CROWD 10 pelanggan
// toko (punggung ke kamera di rak/konter) + 8 pejalan kaki jalan Florida.
// Fx cards: scratch ticket (tangan Raka S1 + macro S10), terminal lotre
// (layar warna-warni + garis scan hijau S12), papan tulis angka (mathAt S6/S8/S9),
// kartu rubah kecil (S15), mesin self-check menyala (S16), tangan kasir
// mengantongi tiket (pocketAt S13), tumpukan uang dollar, keranjang belanja.
// Cards live on the NOINK layer so the world ink pass never outlines their quads.
// DIALOG (Kondo 6 Des 2026 ~14:15 WIB + DUO WAJIB 7 Des 2026): RAKA bicara
// (Twenty) di S1/S6/S10/S15, TOMMY bicara (Magnus) di S2/S7/S14; lip-sync
// 4.2 Hz via rakaTalkAt()/tommyTalkAt() — mulut OPEN hanya saat yang
// bersangkutan bicara. 2.98D v2 (DISETUJUI Kondo 6 Des ~16:30 WIB): every
// character draw is wrapped in apply298 v2 (toon.ts) and the pool key
// carries `|298`.
// GAYA DUDUK: tidak ada yang duduk di video ini (semua berdiri/jalan).
// TIKET DIPEgang, BUKAN MELAYANG: S1 pakai reach arm (BackOpts reach) +
// ticketHandFx di ujung tangan; S10 macro = tiket di telapak + jari.
// NUMBERS / LABELS IN FRAME ARE THE OBJECTS' OWN (story content): angka
// papan tulis, tombol terminal, tiket — NOT video captions.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, bodyBack, townsfolk, fxShadow, fxContact, apply298,
  tommy, raka, Outfit, Expr, FrontOpts, SideOpts, BackOpts, mix,
} from "./toon";
import {
  FPS, D0, SHOTS, smooth, clamp01, V3,
  HOOK_END, TODAY, CTA,
  CAMP, TABLE_POS, CHAIR_POS, TENT_POS,
  RAKA_HOME, CLERK_POS, TERMINAL_POS, COUNTER_POS, AISLE_POS,
  BOARD_POS, RAKA_BOARD, TOMMY_BOARD, STREET_RAKA,
  SELFCHECK_POS, RAKA_SELFCHECK,
  KENJI_HOME, MACHINE_POS, STOOL_POS, POLICE_HOME, KENJI_POLICE,
  COUNTER_KENJI, STAFF_POS, ALLEY_START, ALLEY_END, BOOTH_POS,
  KENJI_BOOTH, MINI_TABLE_POS, KENJI_MINI, STREET_KENJI, CORINTH_POS,
  JAKE_HOME, STOOL_HOME,
  rakaAt, tommyAt, clerkAt,
  rakaVisible, tommyVisible, clerkVisible,
  scanAt, scanOn, pocketAt, mathAt, selfcheckAt, neonAt,
  rakaTalkAt, tommyTalkAt, rakaTalking, tommyTalking, talkAt,
  crowdAt_pos, crowdCard, crowdSide, CROWD_N,
  streetAt_pos, STREET_N,
  S1_A, S2_A, S3_A, S5_A, S6_A, S7_A, S8_A, S10_A, S11_A, S12_A,
  S13_A, S14_A, S15_A, S16_A, S17_A,
  FIRST_W, LUCKILY_W, UNLUCKILY_W, SUBSCRIBE, LAST_W,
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
  for (const ts of swaps) {
    // HOOK FIX Video 100 (8 Des 2026, still f0 v1): blink pergantian
    // segmen = 4 frame [0.5,1,1,0.5] yang BERAKHIR tepat sebelum kata
    // pertama (LEAD 2f). Untuk segmen PERTAMA (S1_A = 0) jendela blink
    // mulai SEBELUM f0 — f0 menangkap ekornya (LID[3] = 0,5) sehingga
    // mata "shock" jadi "shockHalf" (setengah tertutup, terbaca lelah)
    // tepat di frame hook. Blink yang tak bisa selesai sebelum video
    // mulai tidak boleh menyala: lewati bila jendelanya mulai < f0.
    // (Terbukti hitungan node: f0 lid 0,5 dari swap, 0 tanpa swap.)
    const start = Math.round((ts - LEAD) * FPS) - 1;
    if (start < 0) continue;
    const k = f - Math.round((ts - LEAD) * FPS) + 1; if (k >= 0 && k < 4) return LID[k];
  }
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
const talkQRaka = (f: number) => Math.round(rakaTalkAt(f) * 2) / 2;
const talkQTommy = (f: number) => Math.round(tommyTalkAt(f) * 2) / 2;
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
/** RAKA (protagonis — toon-raka.ts v2, di-port ke toon.ts): jas navy +
 *  dasi burgundy + quiff side-swept + oxford mengkilap. */
const RAKA_O: Outfit = raka();
/** TOMMY (karakter utama channel — toon-tommy.ts v3): fedora khaki +
 *  jaket lapangan olive + syal rust lilitan + boots kulit. */
const TOMMY_O: Outfit = tommy();
/** CLERK (kasir toko — ref counter-clerk-cash.jpg): kemeja/apron hijau +
 *  topi hijau gelap. Hanya tangan + badan di S12-S13; wajah tidak dominan. */
const CLERK_O: Outfit = { jacket: "#2e6b34", pants: "#2a2a2e", boots: "#1a1a1a", hat: "cap", cap: "#1e4a22", hair: "#2a1a10", skin: "#f5c9a0", buttons: "#e8e8e8" };

const SWAPS_RAKA = [S1_A / FPS, S2_A / FPS, S6_A / FPS, S7_A / FPS, S10_A / FPS, S11_A / FPS, S15_A / FPS, S16_A / FPS, S17_A / FPS];
const SWAPS_TOMMY = [S2_A / FPS, S3_A / FPS, S7_A / FPS, S8_A / FPS, S14_A / FPS, S15_A / FPS];
const SWAPS_CLERK = [S5_A / FPS, S11_A / FPS, S13_A / FPS];

/** REACH HAND target (design units — pola Video 93: ray kamera -> target
 *  memotong bidang kartu): titik tangan RAKA saat lengannya terulur ke
 *  tiket di S1 (hook). */
const REACH_S1: [number, number] = [499, 499];

/** RAKA, back-facing when bo is given (BACK view — badan menghadap menjauh
 *  dari kamera, kepala menoleh 3/4 bila bo.look > 0), side profile when
 *  side=true, front otherwise. `talk` = quantized lip-sync amount (0 =
 *  mouth closed) — hanya saat RAKA bicara (Twenty). `walk` = side march cycle. */
const drawRaka = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, z: number, i = 2900, side = false, yOff = 0, mirror = false, bo?: Partial<BackOpts>, walk = false) => {
  const talk = rakaTalking(f) ? talkQRaka(f) : 0;
  const fo: FrontOpts = { mode: "stand", expr, blink: lidAt(t, i, SWAPS_RAKA), phase: fq(f) / 66.7 + 1.11, talk };
  const so: SideOpts = walk
    ? { mode: "march", phase: fq(f) / 15, stride: 1.0, talk }
    : { mode: "stand", phase: fq(f) / 33.3, stride: 0.9, talk };
  const bOpts: BackOpts = { mode: "stand", expr, blink: lidAt(t, i, SWAPS_RAKA), phase: fq(f) / 66.7 + 1.11, talk, ...bo };
  out.places.push(person(cam, { i, o: RAKA_O, okey: "raka" }, x, yOff, z, { side, mirror, back: bo !== undefined }, fo, so, bOpts));
  blob(out, x, yOff, z);
};
/** TOMMY, lead host — sama seperti RAKA tapi outfit Tommy + lip-sync
 *  Magnus (tommyTalkAt). */
const drawTommy = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, z: number, i = 2950, side = false, yOff = 0, mirror = false, bo?: Partial<BackOpts>, walk = false) => {
  const talk = tommyTalking(f) ? talkQTommy(f) : 0;
  const fo: FrontOpts = { mode: "stand", expr, blink: lidAt(t, i, SWAPS_TOMMY), phase: fq(f) / 66.7 + 2.22, talk };
  const so: SideOpts = walk
    ? { mode: "march", phase: fq(f) / 15, stride: 1.0, talk }
    : { mode: "stand", phase: fq(f) / 33.3, stride: 0.9, talk };
  const bOpts: BackOpts = { mode: "stand", expr, blink: lidAt(t, i, SWAPS_TOMMY), phase: fq(f) / 66.7 + 2.22, talk, ...bo };
  out.places.push(person(cam, { i, o: TOMMY_O, okey: "tommy" }, x, yOff, z, { side, mirror, back: bo !== undefined }, fo, so, bOpts));
  blob(out, x, yOff, z);
};
/** CLERK, profile facing west (toward RAKA across the counter) — side +
 *  mirror, seperti STAF parlor Video 93. Wajah tidak dominan. */
const clerk = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, z: number, i = 2960, yOff = 0) => {
  const fo: FrontOpts = { mode: "stand", expr, blink: lidAt(t, i, SWAPS_CLERK), phase: fq(f) / 66.7 + 3.33, talk: 0 };
  const so: SideOpts = { mode: "stand", talk: 0 };
  out.places.push(person(cam, { i, o: CLERK_O, okey: "clerk" }, x, yOff, z, { side: true, mirror: true }, fo, so));
  blob(out, x, yOff, z);
};
/** one store crowd member: fixed blink 0 + fixed phase so the texture pool
 *  stays stable across frames. Shelf members face their shelves (north)
 *  so their BACKS are to the camera — bodyBack stand, look 0. Aisle members
 *  are profile. */
const crowdMember = (cam: CamInfo, f: number, out: Stage, k: number, x: number, z: number, expr: Expr) => {
  const i = 3000 + k;
  const side = crowdSide(k);
  // bodySide faces +x (east) by default; west-side players (x<0) need mirror.
  const mirror = side && x < 0;
  const back = !side;
  out.places.push(person(cam, { i, o: townsfolk(k % 12), okey: `crowd${k % 12}` }, x, 0, z, { side, mirror, back },
    { mode: "stand", expr, blink: 0, phase: 1.11 + (k % 7) * 0.37, talk: 0 }, { mode: "stand", talk: 0 },
    { mode: "stand", expr, blink: 0, phase: 1.11 + (k % 7) * 0.37, look: 0 }, 0.95 + (k % 3) * 0.03));
  blob(out, x, 0, z, 0.95);
};
/** one Florida-street pedestrian (S17): side march, slow, various directions. */
const streetWalker = (cam: CamInfo, f: number, out: Stage, k: number, x: number, z: number, expr: Expr) => {
  const i = 3100 + k;
  const mirror = k % 2 === 0;
  out.places.push(person(cam, { i, o: townsfolk((k + 4) % 12), okey: `street${k % 12}` }, x, 0, z, { side: true, mirror, back: false },
    { mode: "stand", expr, blink: 0, phase: 1.11 + (k % 7) * 0.37, talk: 0 },
    { mode: "march", phase: fq(f) / 18 + k, stride: 0.8, talk: 0 },
    undefined, 0.95 + (k % 3) * 0.03));
  blob(out, x, 0, z, 0.95);
};

// ---------------- fx cards ----------------
/** one Florida scratch-off ticket, drawn into its card (ref
 *  scratch-ticket-florida.jpg: vertical red-yellow ticket, big "$500
 *  MADNESS" title, "YOUR NUMBERS" grid with $ symbols + numbers, small
 *  barcode at the bottom, "WIN UP TO $500!"). The ticket is drawn BIGGER
 *  than the hand holding it — it must read as a ticket, not a stamp. */
const drawTicket = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) => {
  g.save();
  // ticket body: red top, yellow middle, red bottom
  g.fillStyle = "#d21f26";
  g.fillRect(x, y, w, h);
  g.strokeStyle = "#241726"; g.lineWidth = 4; g.strokeRect(x, y, w, h);
  g.fillStyle = "#f2c230";
  g.fillRect(x + 6, y + h * 0.30, w - 12, h * 0.42);
  // title
  g.fillStyle = "#ffffff";
  g.font = `bold ${Math.round(w * 0.16)}px sans-serif`; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("$500", x + w / 2, y + h * 0.11);
  g.font = `bold ${Math.round(w * 0.13)}px sans-serif`;
  g.fillText("MADNESS", x + w / 2, y + h * 0.22);
  // YOUR NUMBERS grid: $ symbols + numbers
  g.fillStyle = "#241726";
  g.font = `bold ${Math.round(w * 0.07)}px sans-serif`;
  g.fillText("YOUR NUMBERS", x + w / 2, y + h * 0.36);
  const nums = ["$5", "7", "$20", "12", "$", "3", "$10", "9"];
  for (let i = 0; i < 8; i++) {
    const cx = x + w * (0.18 + (i % 4) * 0.22), cy = y + h * (0.44 + Math.floor(i / 4) * 0.12);
    g.fillStyle = i % 2 === 0 ? "#ffffff" : "#ffe14d";
    g.beginPath(); g.arc(cx, cy, w * 0.085, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "#241726"; g.lineWidth = 2; g.stroke();
    g.fillStyle = "#241726";
    g.font = `bold ${Math.round(w * 0.07)}px sans-serif`;
    g.fillText(nums[i], cx, cy);
  }
  // "WIN UP TO $500!" + barcode
  g.fillStyle = "#ffffff";
  g.font = `bold ${Math.round(w * 0.08)}px sans-serif`;
  g.fillText("WIN UP TO $500!", x + w / 2, y + h * 0.78);
  g.fillStyle = "#241726";
  for (let i = 0; i < 18; i++) {
    const bw = i % 3 === 0 ? 4 : 2;
    g.fillRect(x + w * 0.2 + i * (w * 0.6 / 18), y + h * 0.84, bw, h * 0.1);
  }
  g.restore();
};
/** the scratch ticket in RAKA's raised right hand (S1 hook): the ticket
 *  is held at the torso's edge (reach arm) — big, red-yellow, readable
 *  in 1 second. RAKA at (0,5), camera north: ticket west of his torso. */
const ticketHandFx = (f: number, out: Stage) => {
  void f;
  out.fx.push({
    key: "ticket|hand", cw: 300, ch: 380,
    draw: (p) => {
      const g = p.g;
      g.save();
      drawTicket(g, 30, 10, 240, 300);
      // fingers curled over the ticket's bottom edge — the grip that
      // proves the ticket is HELD, not floating (bottom edge of card).
      g.fillStyle = "#ffe2c2";
      for (let i = 0; i < 4; i++) {
        g.beginPath(); g.ellipse(80 + i * 42, 318, 17, 24, 0, 0, Math.PI * 2); g.fill();
        g.strokeStyle = "#241726"; g.lineWidth = 3; g.stroke();
      }
      // thumb on the ticket's left edge
      g.fillStyle = "#ffe2c2";
      g.beginPath(); g.ellipse(28, 240, 15, 22, 0.5, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "#241726"; g.lineWidth = 3; g.stroke();
      g.restore();
    },
    x: -0.42, y: 1.02, z: 5.05, w: 0.42, h: 0.53, soft: false,
  });
};
/** macro ticket in RAKA's open palm (S10): palm below, ticket above it,
 *  fingers curling over the bottom edge (stills v2 lesson: without
 *  fingers the palm reads as a featureless blob). */
const ticketMacroFx = (f: number, out: Stage) => {
  void f;
  out.fx.push({
    key: "ticket|macro", cw: 400, ch: 340,
    draw: (p) => {
      const g = p.g;
      g.save();
      // open palm below the ticket
      g.fillStyle = "#ffe2c2";
      g.beginPath();
      g.moveTo(60, 250); g.quadraticCurveTo(200, 210, 340, 250);
      g.quadraticCurveTo(350, 300, 280, 325); g.quadraticCurveTo(140, 335, 70, 300);
      g.closePath(); g.fill();
      g.strokeStyle = "#241726"; g.lineWidth = 4; g.stroke();
      drawTicket(g, 90, 20, 220, 220);
      // fingers curling over the ticket's bottom edge
      for (let i = 0; i < 4; i++) {
        g.fillStyle = "#ffe2c2";
        g.beginPath(); g.ellipse(125 + i * 48, 246, 17, 24, 0, 0, Math.PI * 2); g.fill();
        g.strokeStyle = "#241726"; g.lineWidth = 3; g.stroke();
      }
      g.fillStyle = "#ffe2c2";
      g.beginPath(); g.ellipse(62, 272, 15, 22, 0.5, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "#241726"; g.lineWidth = 3; g.stroke();
      g.restore();
    },
    x: 7.7, y: 1.05, z: 3.2, w: 0.42, h: 0.36, soft: false,
  });
};
/** the lottery terminal screen (S12 macro): tilted touchscreen with
 *  colourful game buttons (ref counter-terminal-scan.jpg) + the green
 *  scan line sweeping down (scanAt) + scanner glow at the bottom. */
const terminalFx = (f: number, out: Stage) => {
  const sc = scanAt(f);
  const q = Math.round(sc * 8);
  out.fx.push({
    key: `terminal|${q}`, cw: 360, ch: 300,
    draw: (p) => {
      const g = p.g;
      g.save();
      // screen frame (dark) + face (light)
      g.fillStyle = "#1a2a4a"; g.fillRect(0, 0, 360, 300);
      g.strokeStyle = "#c8ccd2"; g.lineWidth = 5; g.strokeRect(4, 4, 352, 292);
      g.fillStyle = "#fdf8ec"; g.fillRect(12, 12, 336, 276);
      // colourful game buttons (3x3 grid, no words — coloured tiles with
      // $ / numbers, like the real terminal's game picker)
      const cols = ["#d21f26", "#f2c230", "#2a8a4a", "#3a8aff", "#ff5aa8", "#8a5ac9", "#e86e2a", "#2ac8d8", "#5aa82a"];
      const syms = ["$", "4", "$", "3", "$", "7", "$", "2", "$"];
      for (let i = 0; i < 9; i++) {
        const bx = 24 + (i % 3) * 108, by = 24 + Math.floor(i / 3) * 78;
        g.fillStyle = cols[i];
        g.fillRect(bx, by, 96, 66);
        g.strokeStyle = "#241726"; g.lineWidth = 3; g.strokeRect(bx, by, 96, 66);
        g.fillStyle = "#ffffff";
        g.font = "bold 34px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
        g.fillText(syms[i], bx + 48, by + 34);
      }
      // green scan line sweeping down the screen (scanAt 0..1)
      if (sc > 0) {
        const sy = 12 + sc * 276;
        const gr = g.createLinearGradient(0, sy - 18, 0, sy + 6);
        gr.addColorStop(0, "rgba(80,255,120,0)");
        gr.addColorStop(1, "rgba(80,255,120,0.85)");
        g.fillStyle = gr; g.fillRect(12, sy - 18, 336, 24);
        g.fillStyle = "#5aff7a"; g.fillRect(12, sy, 336, 4);
      }
      // scanner window at the bottom (black bar + green light)
      g.fillStyle = "#1a1a22"; g.fillRect(12, 258, 336, 30);
      g.fillStyle = "#5aff7a"; g.fillRect(140, 264, 80, 18);
      g.restore();
    },
    x: 8.45, y: 1.35, z: 3.2, w: 0.55, h: 0.46, soft: false,
  });
};
/** RAKA's hand holding the ticket out to the scanner (S12): green-sleeved?
 *  no — Raka's navy sleeve + hand + ticket, reaching west toward the
 *  terminal. The hand is drawn in the card (macro framing). */
const rakaHandFx = (f: number, out: Stage) => {
  void f;
  out.fx.push({
    key: "rakahand", cw: 300, ch: 240,
    draw: (p) => {
      const g = p.g;
      g.save();
      // navy sleeve from the east (right) side
      g.fillStyle = "#1f3a5f";
      g.beginPath(); g.moveTo(300, 60); g.lineTo(300, 180); g.lineTo(210, 180); g.lineTo(210, 60); g.closePath(); g.fill();
      g.strokeStyle = "#241726"; g.lineWidth = 3; g.stroke();
      // hand, palm up, holding the ticket flat
      g.fillStyle = "#ffe2c2";
      g.beginPath(); g.ellipse(160, 130, 55, 28, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "#241726"; g.lineWidth = 3; g.stroke();
      drawTicket(g, 30, 20, 170, 150);
      // fingers over the ticket's near edge
      for (let i = 0; i < 3; i++) {
        g.fillStyle = "#ffe2c2";
        g.beginPath(); g.ellipse(75 + i * 42, 178, 14, 20, 0, 0, Math.PI * 2); g.fill();
        g.strokeStyle = "#241726"; g.lineWidth = 3; g.stroke();
      }
      g.restore();
    },
    x: 8.15, y: 1.15, z: 3.35, w: 0.3, h: 0.24, soft: false,
  });
};
/** the CLERK's hand (S13): green-shirt sleeve + hand taking the ticket
 *  down into the apron pocket (pocketAt 0..1 slides the ticket down and
 *  the hand follows it). Only the hand + sleeve show — the clerk's face
 *  never dominates this shot. v2-r2: the card sits ON the counter top,
 *  south-west of the terminal (8.3,1.35,4.15) — v2-r1 put it at
 *  (8.7,1.05,3.2), which is INSIDE the terminal cabinet + counter body,
 *  so it was never visible. */
const clerkHandFx = (f: number, out: Stage) => {
  const k = pocketAt(f);
  const q = Math.round(k * 6);
  out.fx.push({
    key: `clerkhand|${q}`, cw: 320, ch: 260,
    draw: (p) => {
      const g = p.g;
      g.save();
      // green shirt sleeve coming down from inside (top of card)
      g.fillStyle = "#2e6b34";
      g.beginPath(); g.moveTo(120, 0); g.lineTo(200, 0); g.lineTo(195, 90); g.lineTo(125, 90); g.closePath(); g.fill();
      g.strokeStyle = "#241726"; g.lineWidth = 3; g.stroke();
      // the ticket, sliding down into the pocket as k goes 0 -> 1
      const drop = k * 90;
      g.save();
      g.translate(0, drop);
      drawTicket(g, 90, 60, 140, 130);
      g.restore();
      // the hand, palm down over the ticket
      g.fillStyle = "#f5c9a0";
      g.beginPath(); g.ellipse(160, 100 + drop * 0.5, 45, 24, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "#241726"; g.lineWidth = 3; g.stroke();
      // apron pocket (dark green) at the bottom — the ticket disappears into it
      g.fillStyle = "#1e4a22";
      g.fillRect(70, 210, 180, 50);
      g.strokeStyle = "#241726"; g.lineWidth = 3; g.strokeRect(70, 210, 180, 50);
      g.restore();
    },
    x: 8.3, y: 1.35, z: 4.15, w: 0.42, h: 0.34, soft: false,
  });
};
/** a stack of dollar bills (S13: the clerk cashes the ticket; S17: Raka
 *  walks away holding the cash). Green bills, "$" + "100", fanned. */
const moneyFx = (f: number, out: Stage, x: number, y: number, z: number, w = 0.3) => {
  void f;
  out.fx.push({
    key: "money", cw: 220, ch: 140,
    draw: (p) => {
      const g = p.g;
      g.save();
      for (let i = 0; i < 3; i++) {
        g.save();
        g.translate(110, 80); g.rotate(-0.25 + i * 0.25); g.translate(-110, -80);
        g.fillStyle = i === 1 ? "#7ab86a" : "#5a9a4a";
        g.fillRect(20, 35, 180, 90);
        g.strokeStyle = "#241726"; g.lineWidth = 3; g.strokeRect(20, 35, 180, 90);
        g.fillStyle = "#2a5a22";
        g.font = "bold 30px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
        g.fillText("$100", 110, 80);
        g.strokeStyle = "#2a5a22"; g.lineWidth = 2;
        g.beginPath(); g.arc(110, 80, 34, 0, Math.PI * 2); g.stroke();
        g.restore();
      }
      g.restore();
    },
    x, y, z, w, h: w * 0.64, soft: false,
  });
};
/** the chalkboard numbers (S6/S7/S8/S9/S14/S15): an Fx card on the board
 *  face — the board itself is 3D (buildRandom), the NUMBERS are this card
 *  so mathAt can stage them in: 1 = "252 WINS", 2 = + "$719,000",
 *  3 = + "1 in 20 TRILLION". Chalk white on dark green. */
const boardFx = (f: number, out: Stage) => {
  const m = mathAt(f);
  if (m <= 0) return;
  out.fx.push({
    key: `board|${m}`, cw: 460, ch: 270,
    draw: (p) => {
      const g = p.g;
      g.save();
      g.fillStyle = "#fdf8ec";
      g.textAlign = "center"; g.textBaseline = "middle";
      g.font = "bold 64px sans-serif";
      g.fillText("252 WINS", 230, 55);
      if (m >= 2) {
        g.font = "bold 56px sans-serif";
        g.fillStyle = "#ffe14d";
        g.fillText("$719,000", 230, 135);
      }
      if (m >= 3) {
        g.font = "bold 44px sans-serif";
        g.fillStyle = "#fdf8ec";
        g.fillText("1 in 20 TRILLION", 230, 215);
      }
      g.restore();
    },
    x: 20, y: 1.55, z: -2.8, w: 2.3, h: 1.35, soft: false,
  });
};
/** the little FOX (S15): "like asking the fox to count your chickens" —
 *  a small fox-face card pinned to the board's lower-right corner, NOT a
 *  3D fox (the fox is an analogy, not a character). */
const foxFx = (f: number, out: Stage) => {
  void f;
  out.fx.push({
    key: "fox", cw: 160, ch: 160,
    draw: (p) => {
      const g = p.g;
      g.save();
      // ears (orange triangles with dark tips)
      g.fillStyle = "#e86e2a";
      g.beginPath(); g.moveTo(30, 60); g.lineTo(45, 10); g.lineTo(70, 55); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(90, 55); g.lineTo(115, 10); g.lineTo(130, 60); g.closePath(); g.fill();
      g.strokeStyle = "#241726"; g.lineWidth = 3; g.stroke();
      g.fillStyle = "#241726";
      g.beginPath(); g.moveTo(40, 30); g.lineTo(45, 12); g.lineTo(55, 28); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(105, 28); g.lineTo(115, 12); g.lineTo(120, 30); g.closePath(); g.fill();
      // face (orange) + white muzzle + nose + eyes
      g.fillStyle = "#e86e2a";
      g.beginPath(); g.arc(80, 90, 52, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "#241726"; g.lineWidth = 4; g.stroke();
      g.fillStyle = "#fdf8ec";
      g.beginPath(); g.ellipse(80, 115, 30, 20, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#241726";
      g.beginPath(); g.ellipse(80, 105, 9, 7, 0, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(60, 80, 6, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(100, 80, 6, 0, Math.PI * 2); g.fill();
      g.restore();
    },
    x: 20.85, y: 0.85, z: -2.8, w: 0.4, h: 0.4, soft: false,
  });
};
/** the self-check screen (S16): blue screen + big white down-arrow +
 *  ticket slot; green glow washes over it when selfcheckAt > 0 (the
 *  player scans their OWN ticket now). Machine is red 3D (buildRandom). */
const selfcheckFx = (f: number, out: Stage) => {
  const sc = selfcheckAt(f);
  const q = Math.round(sc * 4);
  out.fx.push({
    key: `selfcheck|${q}`, cw: 200, ch: 260,
    draw: (p) => {
      const g = p.g;
      g.save();
      // screen (blue) + white down-arrow
      g.fillStyle = "#1a3a8a"; g.fillRect(10, 10, 180, 130);
      g.strokeStyle = "#fdf8ec"; g.lineWidth = 4; g.strokeRect(10, 10, 180, 130);
      g.fillStyle = "#ffffff";
      g.beginPath(); g.moveTo(100, 40); g.lineTo(140, 90); g.lineTo(115, 90); g.lineTo(115, 125); g.lineTo(85, 125); g.lineTo(85, 90); g.lineTo(60, 90); g.closePath(); g.fill();
      // ticket slot below the screen
      g.fillStyle = "#1a1a22"; g.fillRect(40, 160, 120, 18);
      g.fillStyle = "#c8ccd2"; g.fillRect(40, 158, 120, 4);
      // green WIN glow when the machine lights up
      if (sc > 0.02) {
        const gr = g.createRadialGradient(100, 75, 4, 100, 75, 120);
        gr.addColorStop(0, `rgba(80,255,120,${0.35 + 0.4 * sc})`);
        gr.addColorStop(1, "rgba(80,255,120,0)");
        g.fillStyle = gr; g.fillRect(0, 0, 200, 260);
        g.fillStyle = `rgba(90,255,122,${sc})`;
        g.font = "bold 26px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
        g.fillText("WINNER?", 100, 210);
      }
      g.restore();
    },
    x: -8.18, y: 1.35, z: 9.0, w: 0.42, h: 0.55, soft: false,
  });
};
/** a shopping basket at a crowd member's feet (S3/S4): red basket with
 *  groceries peeking out — the crowd is shopping, not standing around. */
const basketFx = (f: number, out: Stage, k: number, x: number, z: number) => {
  void f;
  out.fx.push({
    key: `basket|${k % 3}`, cw: 120, ch: 100,
    draw: (p) => {
      const g = p.g;
      g.save();
      // groceries peeking out (green + orange blobs)
      g.fillStyle = "#5aa82a";
      g.beginPath(); g.arc(40, 28, 16, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#e86e2a";
      g.beginPath(); g.arc(80, 26, 14, 0, Math.PI * 2); g.fill();
      // basket (red, trapezoid + handle)
      g.fillStyle = "#c0353a";
      g.beginPath(); g.moveTo(15, 45); g.lineTo(105, 45); g.lineTo(95, 90); g.lineTo(25, 90); g.closePath(); g.fill();
      g.strokeStyle = "#241726"; g.lineWidth = 3; g.stroke();
      g.strokeStyle = "#8a1a20"; g.lineWidth = 3;
      g.beginPath(); g.moveTo(30, 45); g.lineTo(90, 45); g.stroke();
      g.restore();
    },
    x: x + 0.35, y: 0.35, z: z + 0.2, w: 0.3, h: 0.25, soft: false,
  });
};
/** a pointing arm (S4/S7/S8): navy or olive sleeve + hand with index
 *  finger, rotated by rot — the debater pointing at the crowd / board. */
const pointArmFx = (f: number, out: Stage, x: number, y: number, z: number, rot: number, navy = true) => {
  void f;
  out.fx.push({
    key: `point|${navy ? "n" : "o"}`, cw: 240, ch: 120,
    draw: (p) => {
      const g = p.g;
      g.save();
      g.translate(120, 60); g.rotate(rot); g.translate(-120, -60);
      // sleeve (navy Raka / olive Tommy)
      g.fillStyle = navy ? "#1f3a5f" : "#9c8a58";
      g.fillRect(10, 40, 130, 44);
      g.strokeStyle = "#241726"; g.lineWidth = 3; g.strokeRect(10, 40, 130, 44);
      // hand + pointing index finger
      g.fillStyle = "#ffe2c2";
      g.beginPath(); g.ellipse(165, 62, 28, 22, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "#241726"; g.lineWidth = 3; g.stroke();
      g.fillStyle = "#ffe2c2";
      g.beginPath(); g.ellipse(205, 62, 24, 9, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "#241726"; g.lineWidth = 3; g.stroke();
      // curled fingers
      for (let i = 0; i < 3; i++) {
        g.fillStyle = "#ffe2c2";
        g.beginPath(); g.ellipse(160 + i * 12, 82, 9, 12, 0, 0, Math.PI * 2); g.fill();
        g.strokeStyle = "#241726"; g.lineWidth = 2; g.stroke();
      }
      g.restore();
    },
    x, y, z, w: 0.5, h: 0.25, soft: false,
  });
};

export const stage = (id: number, t: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  LNAME = lightAt(f);
  findSun(cam, SUN);
  void smooth; void mix; void D0; void SHOTS; void easeOutBack;
  void HOOK_END; void TODAY; void CTA;
  void CAMP; void TABLE_POS; void CHAIR_POS; void TENT_POS;
  void RAKA_HOME; void CLERK_POS; void TERMINAL_POS; void BOARD_POS;
  void RAKA_BOARD; void TOMMY_BOARD; void STREET_RAKA; void SELFCHECK_POS;
  void RAKA_SELFCHECK; void COUNTER_POS; void AISLE_POS;
  void FIRST_W; void LUCKILY_W; void UNLUCKILY_W; void SUBSCRIBE;
  void S1_A; void S2_A; void S3_A; void S5_A; void S6_A; void S7_A; void S8_A;
  void S10_A; void S11_A; void S12_A; void S13_A; void S14_A; void S15_A;
  void S16_A; void S17_A; void scanOn; void selfcheckAt;
  const rk = rakaAt(f), tm = tommyAt(f), ck = clerkAt(f);
  const rakaHere = rakaVisible(f), tommyHere = tommyVisible(f), clerkHere = clerkVisible(f);
  const crowd = (n: number, exprs: Expr[]) => {
    for (let k = 0; k < n; k++) {
      const [x, z] = crowdAt_pos(k);
      crowdMember(cam, f, out, k, x, z, exprs[k % exprs.length]);
      if (k % 2 === 0) basketFx(f, out, k, x, z);
    }
  };
  const street = (n: number, exprs: Expr[]) => {
    for (let k = 0; k < n; k++) {
      const [x, z] = streetAt_pos(k);
      streetWalker(cam, f, out, k, x, z, exprs[k % exprs.length]);
    }
  };
  switch (id) {
    case 1: { // HOOK: LOW CU — RAKA BIG (60-70%+), BACK 3/4, head turned 3/4
      // (shocked face reads), right arm REACHES to the scratch ticket at
      // his torso's edge. First word "A" at f0.
      if (rakaHere) drawRaka(cam, t, f, out, "shock", rk.x, rk.z, 2900, false, rk.y, false, { look: 0.85, reach: 1, reachHand: REACH_S1 });
      ticketHandFx(f, out);
      // HOOK FIX Video 100 (8 Des 2026, still f0 v1): latar dinding krem
      // KOSONG — melanggar HARUS BANYAK. 3 pelanggan kecil di latar,
      // punggung ke kamera, di celah frustum yang terlihat di belakang
      // Raka (dihitung dari kamera S1 az 195: celah kanan-layar x≈−0,5..0,1
      // dan celah kiri-layar x≈1,4..3,9 pada z 7,5..11; tak satu pun
      // menyentuh sinar kamera->wajah Raka). Rak scratch-off + poster
      // WINNING + konter display ada di dunia (buildRandom.ts, dinding
      // selatan x 3,3..4,4).
      crowdMember(cam, f, out, 10, -0.25, 9.5, "neutral");
      crowdMember(cam, f, out, 11, 3.3, 10.8, "grin");
      crowdMember(cam, f, out, 12, 1.7, 7.5, "neutral");
      break;
    }
    case 2: { // MEDIUM 3/4 — TOMMY doubts ("Nobody is that lucky, Raka",
      // lip-sync Magnus), RAKA beside him holding the ticket; store aisle.
      if (tommyHere) drawTommy(cam, t, f, out, "stern", tm.x, tm.z, 2950, false, tm.y, false, { look: 0.85 });
      if (rakaHere) drawRaka(cam, t, f, out, "grin", rk.x, rk.z, 2900, false, rk.y, false, { look: 0.85 });
      ticketHandFx(f, out);
      break;
    }
    case 3: { // WIDE store — 10 customers at the shelves/counter, RAKA +
      // TOMMY small at the counter east; "In 2014, one Florida newspaper..."
      if (rakaHere) drawRaka(cam, t, f, out, "neutral", rk.x, rk.z, 2900, false, rk.y, false, { look: 0 });
      if (tommyHere) drawTommy(cam, t, f, out, "neutral", tm.x, tm.z, 2950, false, tm.y, false, { look: 0 });
      crowd(10, ["neutral", "grin", "neutral", "smile"]);
      break;
    }
    case 4: { // MEDIUM north shelves — customers' backs at the shelves,
      // RAKA pointing at them ("About 200 people...").
      if (rakaHere) drawRaka(cam, t, f, out, "neutral", rk.x, rk.z, 2900, false, rk.y, false, { look: 0 });
      pointArmFx(f, out, -1.2, 1.05, -4.2, 0, true);
      crowd(8, ["neutral", "grin", "neutral", "smile"]);
      break;
    }
    case 5: { // MEDIUM 3/4 two-shot at the counter — RAKA (profile east) +
      // CLERK behind the counter + terminal + scratch rack. "Six of the
      // ten biggest winners were clerks and owners..."
      if (rakaHere) drawRaka(cam, t, f, out, "neutral", rk.x, rk.z, 2900, true, rk.y, false);
      if (clerkHere) clerk(cam, t, f, out, "neutral", ck.x, ck.z, 2960, ck.y);
      if (tommyHere) drawTommy(cam, t, f, out, "neutral", tm.x, tm.z, 2950, true, tm.y, true);
      terminalFx(f, out);
      break;
    }
    case 6: { // LOW MEDIUM board — RAKA at the chalkboard, "252 WINS"
      // appears (mathAt 1); TOMMY right, listening. RAKA dialog (Twenty).
      if (rakaHere) drawRaka(cam, t, f, out, "grin", rk.x, rk.z, 2900, false, rk.y, false, { look: 0.85 });
      if (tommyHere) drawTommy(cam, t, f, out, "neutral", tm.x, tm.z, 2950, false, tm.y, false, { look: 0 });
      boardFx(f, out);
      break;
    }
    case 7: { // MEDIUM 3/4 board — TOMMY skeptical ("Maybe he just plays
      // a lot", lip-sync Magnus), RAKA pointing at the board.
      if (tommyHere) drawTommy(cam, t, f, out, "stern", tm.x, tm.z, 2950, false, tm.y, false, { look: 0.85 });
      if (rakaHere) drawRaka(cam, t, f, out, "neutral", rk.x, rk.z, 2900, false, rk.y, false, { look: 0 });
      pointArmFx(f, out, 19.4, 1.05, -1.6, 0, true);
      boardFx(f, out);
      break;
    }
    case 8: { // HIGH ANGLE MEDIUM board — numbers from above, "$719,000"
      // (mathAt 2), RAKA small pointing at the board.
      if (rakaHere) drawRaka(cam, t, f, out, "neutral", rk.x, rk.z, 2900, false, rk.y, false, { look: 0 });
      if (tommyHere) drawTommy(cam, t, f, out, "neutral", tm.x, tm.z, 2950, false, tm.y, false, { look: 0 });
      pointArmFx(f, out, 19.4, 1.05, -1.6, 0, true);
      boardFx(f, out);
      break;
    }
    case 9: { // PUSH-IN MEDIUM board — full numbers "1 in 20 TRILLION"
      // (mathAt 3), RAKA small below the board.
      if (rakaHere) drawRaka(cam, t, f, out, "shock", rk.x, rk.z, 2900, false, rk.y, false, { look: 0 });
      if (tommyHere) drawTommy(cam, t, f, out, "shock", tm.x, tm.z, 2950, false, tm.y, false, { look: 0 });
      boardFx(f, out);
      break;
    }
    case 10: { // MACRO ticket in RAKA's palm (Thakker 226 prizes, RAKA
      // dialog Twenty). RAKA's body stays out of the macro frame.
      ticketMacroFx(f, out);
      break;
    }
    case 11: { // MEDIUM counter — RAKA + smiling CLERK; expression changes
      // at "Unluckily" (f1221: grin -> nervous). Money stack on the counter.
      if (rakaHere) drawRaka(cam, t, f, out, f < UNLUCKILY_W ? "grin" : "nervous", rk.x, rk.z, 2900, true, rk.y, false);
      if (clerkHere) clerk(cam, t, f, out, f < UNLUCKILY_W ? "grin" : "sly", ck.x, ck.z, 2960, ck.y);
      if (tommyHere) drawTommy(cam, t, f, out, "neutral", tm.x, tm.z, 2950, true, tm.y, true);
      moneyFx(f, out, 8.35, 1.12, 3.55, 0.3);
      break;
    }
    case 12: { // MACRO terminal — colourful buttons + green scan line
      // (scanAt), RAKA's hand + ticket at the scanner.
      if (clerkHere) clerk(cam, t, f, out, "neutral", ck.x, ck.z, 2960, ck.y);
      terminalFx(f, out);
      rakaHandFx(f, out);
      break;
    }
    case 13: { // CU clerk's hand pocketing the ticket (pocketAt): the
      // ticket slides into the apron pocket; money appears on the counter.
      clerkHandFx(f, out);
      moneyFx(f, out, 8.25, 1.25, 3.7, 0.3);
      break;
    }
    case 14: { // TRACKING SIDE — RAKA WALKS into the board zone (walk
      // cycle, profile march), TOMMY waits at the board; TOMMY dialog
      // (Magnus, lip-sync): "Wait — the only witness is the machine...?"
      if (rakaHere) drawRaka(cam, t, f, out, "neutral", rk.x, rk.z, 2900, true, rk.y, false, undefined, true);
      if (tommyHere) drawTommy(cam, t, f, out, "stern", tm.x, tm.z, 2950, false, tm.y, false, { look: 0.85 });
      boardFx(f, out);
      break;
    }
    case 15: { // LOW MEDIUM board — RAKA + the little FOX card on the
      // board ("Like asking the fox to count your chickens", RAKA dialog
      // Twenty), TOMMY right.
      if (rakaHere) drawRaka(cam, t, f, out, "grin", rk.x, rk.z, 2900, false, rk.y, false, { look: 0.85 });
      if (tommyHere) drawTommy(cam, t, f, out, "neutral", tm.x, tm.z, 2950, false, tm.y, false, { look: 0 });
      boardFx(f, out);
      foxFx(f, out);
      break;
    }
    case 16: { // MEDIUM 3/4 self-check — RAKA at the red machine, screen
      // glowing green (selfcheckAt): players scan their OWN tickets now.
      if (rakaHere) drawRaka(cam, t, f, out, "grin", rk.x, rk.z, 2900, true, rk.y, true);
      selfcheckFx(f, out);
      break;
    }
    case 17: { // FINALE — golden Florida street from above, then hard cut
      // to slow push-in CU to RAKA from BEHIND, walking away with the
      // cash; CTA VOICE over this scene, no UI.
      if (rakaHere) drawRaka(cam, t, f, out, f < SUBSCRIBE ? "neutral" : "smile", rk.x, rk.z, 2900, false, rk.y, false, { look: 0 });
      if (tommyHere) drawTommy(cam, t, f, out, "smile", tm.x, tm.z, 2950, false, tm.y, false, { look: 0 });
      moneyFx(f, out, -19.7, 0.95, 3.4, 0.3);
      street(8, ["neutral", "grin", "neutral", "smile"]);
      break;
    }
    default: break;
  }
  return out;
};

export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
