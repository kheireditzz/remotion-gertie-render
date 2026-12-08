// Drain Part 1 — cast sebagai sprite 2D ber-cahaya di dunia 3D.
// TOMMY (fedora khaki #6B6046 + jaket lapangan olive #9c8a58 + syal rust
// #9c4a2f, identitas v3, suara Weary Suitcase) + RAKA (BAJU SEKOLAH putih
// #f7f5ef + celana abu #6a6f75 + BOT KARET hitam — BUKAN jas navy, suara
// Absorbed Paintbox) + PAK HARTONO (batik cokelat #8a6f4d + sandal, suara
// Genial Barrel — TIDAK bicara di Part 1) + WARGA (figur latar di beranda).
// DUO WAJIB (Kondo 7 Des ~22:22 WIB): TOMMY + RAKA berdua di setiap video.
// RAKA = pemeran utama (lead visual, kamera mengikutinya); TOMMY = karakter
// utama channel. DEBAT 3 ronde (S3, S5, S6): Raka menyatakan fakta ->
// Tommy meragukan/menantang -> bukti memutuskan (spanduk, Part 2).
// DIALOG (lip-sync 4,2 Hz via talkAt(), mulut "O" hanya saat bicara,
// TERTUTUP bila tidak bicara): RAKA S1 f0-101, S3 f414-470 + f557-644,
// S5 f996-1100, S6 f1285-1334, S7 f1475-1535; TOMMY S3 f474-553, S5 f934-992,
// S6 f1235-1281. HARTONO tidak bicara di Part 1.
// 2.98D TETAP — LEBIH BAGUS (Kondo 8 Des ~02:40 WIB): setiap draw karakter
// dibungkus apply298 v2 (toon.ts) dan pool key membawa `|298`; rim inner-only
// (tanpa fringe pucat — pelajaran KapalShort), satu outline gelap bersih.
// SKILL KARAKTER DRIVE (Kondo 8 Des ~02:43 WIB): kartu 600x1000, sol y=975,
// tinggi ±2,25 m, billboard yaw-only, contact blob di tiap titik kontak,
// idle (napas/kedip/head bob), anticipation -> overshoot -> spring di tiap
// gerakan, kaki menapak saat jalan (planted walking feet — posisi konstan
// saat jeda tarikan S6), test sheet sebelum desain karakter baru.
// GAYA DUDUK (Kondo 6 Des 2026 ~17:54 WIB): yang duduk menghadap BELAKANG
// (punggung ke kamera) kecuali shot yang butuh wajah; S5 Raka duduk di
// tepi got MENGGAMBAR peta — wajah ke kamera (butuh wajah, peta di depan).
// TARIKAN S6/S7 (jaring serok): prop "write" (lengan kanan terulur ke
// samping, jari menutup gagang — jaring 3D diposisikan world.ts di tangan).
// Tanpa teks/label di kartu mana pun. Tanpa watermark.
import * as THREE from "three";
import {
  Pen, TOMMY_MAIN, apply298, fxShadow, fxContact,
  Outfit, Expr, FrontOpts, SideOpts, BackOpts,
} from "./toon-tommy";
import {
  bodyFront as bodyFrontRaka, bodySide as bodySideRaka, bodyBack as bodyBackRaka,
  RAKA, Pen as PenRaka,
} from "./toon-raka";
import {
  bodyFront as bodyFrontHartono, bodySide as bodySideHartono, bodyBack as bodyBackHartono,
  HARTONO_MAIN, Pen as PenHartono,
} from "./toon-hartono";
import { bodyFront, bodySide, bodyBack } from "./toon-tommy";
import {
  FPS, clamp01,
  RAKA_W1_END, RAKA_S3A_W, TOMMY_S3_W, TOMMY_S3_END,
  RAKA_S3B_W, RAKA_S3B_END, TOMMY_S5_W, RAKA_S5_W, RAKA_S5_END,
  TOMMY_S6_W, RAKA_S6_W, RAKA_S6_END, RAKA_S7_W, RAKA_S7_END,
  SUBSCRIBE, DECK_CREW,
  tommyAt, rakaAt, hartonoAt,
  tommyExpr, rakaExpr, hartonoExpr,
  talkAt, tommyTalking, rakaTalking,
  castFor, lightAt,
} from "./story";
import { NOINK } from "./ink";
import { cardShade, blobMaterial, CARD_K } from "./cardshade";

// ---------------- canvas pool ----------------
type Entry = { cv: HTMLCanvasElement; tex: THREE.CanvasTexture; w: number; h: number };
export type Req = { key: string; w: number; h: number; k: number; draw: (p: Pen) => void; tex?: THREE.CanvasTexture; pen?: PenCtor };
/** Konstruktor Pen — ketiga file toon punya konstruktor identik
 *  (g: CanvasRenderingContext2D), tapi method rimLight BERBEDA:
 *  tommy/hartono butuh arg ke-6 `fill`, raka punya default `col`.
 *  Karena itu tiap karakter HARUS digambar dengan Pen file-nya sendiri
 *  (bug 8 Des ~03:05 WIB: Pen Tommy + bodyFront Raka → fill undefined →
 *  mix() crash "Cannot read properties of undefined (reading 'slice')"). */
export type PenCtor = new (g: CanvasRenderingContext2D) => Pen;
const makeEntry = (w: number, h: number): Entry => {
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  // v2: NO mipmaps on character/fx card textures — with alphaTest 0.5 the
  // mipmap blend of a thin limb stroke against transparency drops its alpha
  // below 0.5 at minification, so the limb breaks into DASHES.
  tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter;
  return { cv, tex, w, h };
};
export class Pool {
  private live = new Map<string, Entry>();
  private free: Entry[] = [];
  private reqs: Req[] = [];
  req(key: string, w: number, h: number, k: number, draw: (p: Pen) => void, pen?: PenCtor) {
    const r: Req = { key: `${w}x${h}|${key}`, w, h, k, draw, pen };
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
        r.draw(new (r.pen ?? Pen)(g));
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
  pen?: PenCtor; // Pen file toon karakter ini (wajib cocok — lihat PenCtor)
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
let LNAME: "day" | "golden" | "night" | "silver" | "rain" = "rain";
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
const fkey = (o: object) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? q(v) : v));

type Who = { i: number; o: Outfit; okey: string; toon: "tommy" | "raka" | "hartono" };
const person = (cam: CamInfo, who: Who, x: number, y: number, z: number, view: { side: boolean; mirror: boolean; back?: boolean }, fo: FrontOpts, so: SideOpts, bo?: BackOpts, scale = 1, roll = 0): Place & { tierKey: string } => {
  const d = cam.pos.distanceTo(tmp.set(x, y + 1.2, z)) / scale;
  const [w, h, k] = tier(d);
  const mirror = view.side && view.mirror, light = light2D(cam, mirror), seed = seedOf(who.i);
  const f2: FrontOpts = { ...fo, light, seed }, s2: SideOpts = { ...so, light, seed };
  const b2: BackOpts = { ...(bo ?? {}), light, seed };
  // 2.98D: the pool key carries `|298`.
  const key = (view.back ? `B|${who.okey}|${fkey(b2)}` : view.side ? `S|${who.okey}|${fkey(s2)}` : `F|${who.okey}|${fkey(f2)}`) + "|298";
  const ph = view.back ? (bo?.phase ?? 0) : view.side ? (so.phase ?? 0) : (fo.phase ?? 0);
  const md = view.back ? bo?.mode : view.side ? so.mode : fo.mode;
  const sy = md === "march" ? 1 + 0.03 * Math.cos(4 * Math.PI * ph) : 1;
  return {
    key, x, y, z, scale, mirror, tierKey: `${w}`, sy, ...(roll ? { roll } : {}),
    pen: who.toon === "raka" ? PenRaka : who.toon === "hartono" ? PenHartono : Pen,
    // 2.98D: wrap the body draw in apply298 v2 (volumetric shading + rim + AO).
    // Tiap toon file punya bodyFront/Side/Back sendiri (struktur sama).
    draw: (p) => {
      if (who.toon === "raka") {
        if (view.back) bodyBackRaka(p, who.o, b2); else if (view.side) bodySideRaka(p, who.o, s2); else bodyFrontRaka(p, who.o, f2);
      } else if (who.toon === "hartono") {
        if (view.back) bodyBackHartono(p, who.o, b2); else if (view.side) bodySideHartono(p, who.o, s2); else bodyFrontHartono(p, who.o, f2);
      } else {
        if (view.back) bodyBack(p, who.o, b2); else if (view.side) bodySide(p, who.o, s2); else bodyFront(p, who.o, f2);
      }
      apply298(p);
    },
    size: [w, h, k],
  };
};

const CONTACT: Record<"day" | "golden" | "night" | "silver" | "rain", [number, number, number]> = {
  day: [0.2, 0.21, 0.33], golden: [0.24, 0.2, 0.33], night: [0.12, 0.12, 0.2], silver: [0.16, 0.16, 0.26],
  rain: [0.16, 0.16, 0.26], // hujan mendung: blob kontak abu-abu dingin, sama seperti silver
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


// ---------------- outfits (dari CharDef story.ts + toon files) ----------------
/** TOMMY: identitas v3 (disetujui Kondo 7 Des ~23:07 WIB) — fedora khaki
 *  #6B6046 + jaket lapangan olive #9c8a58 + syal rust #9c4a2f + kemeja krem
 *  #f2e8d5 + kancing kuningan #B08D3E. Kulit #FFE0BD. */
const TOMMY_O: Outfit = TOMMY_MAIN;
/** RAKA SEKOLAH (Kondo 8 Des ~00:45 WIB — cocokkan dengan keadaan): kemeja
 *  sekolah putih #f7f5ef + celana abu #6a6f75 + BOT KARET hitam #1a1a1a
 *  (pinjaman Abah) — BUKAN jas navy, TANPA dasi, TANPA sapu tangan. Quiff
 *  #241a12 tetap (identitas Raka). */
const { tie: _tie, pocketSquare: _ps, ...RAKA_BASE } = RAKA;
const RAKA_O: Outfit = {
  ...RAKA_BASE, jacket: "#f7f5ef", pants: "#6a6f75", boots: "#1a1a1a",
  buttons: "#8a8f96", shine: false,
};
/** PAK HARTONO: batik cokelat #8a6f4d + motif krem #e8dcc0 + sandal
 *  (kaki telanjang di atas sol) + kumis tipis #3a2a22 + rambut pendek
 *  beruban #1f1a16. Kulit #f2c69c (sedikit lebih gelap dari Tommy/Raka). */
const HARTONO_O: Outfit = HARTONO_MAIN;
/** WARGA (latar, di beranda — v2, Kondo 8 Des ~06:11 WIB: SEMUA orang
 *  harus stickman 2.98D; figur 3D di buildRandom.ts DIHAPUS): varian baju
 *  warna-warni, skala 0,95, sol di trotoar (yOff 0,06). */
const WARGA_VARIANTS: Outfit[] = [
  { jacket: "#7a6a8a", pants: "#3a3630", boots: "#2a2320", skin: "#FFE0BD", hat: "hair", hair: "#241a12" },
  { jacket: "#8a6a5a", pants: "#3a3630", boots: "#2a2320", skin: "#E8B88A", hat: "hair", hair: "#3a2a22" },
  { jacket: "#5a7a6a", pants: "#3a3630", boots: "#2a2320", skin: "#FFE0BD", hat: "cap", cap: "#5a4a3a" },
  { jacket: "#a89a5a", pants: "#3a3630", boots: "#2a2320", skin: "#E8B88A", hat: "hair", hair: "#1f1a16" },
];

const SWAPS_TOMMY = [RAKA_S3A_W / FPS, TOMMY_S3_W / FPS, TOMMY_S3_END / FPS, RAKA_S3B_END / FPS, TOMMY_S5_W / FPS, RAKA_S5_END / FPS, TOMMY_S6_W / FPS, RAKA_S6_END / FPS, RAKA_S7_END / FPS, SUBSCRIBE / FPS];
const SWAPS_RAKA = [RAKA_W1_END / FPS, RAKA_S3A_W / FPS, TOMMY_S3_W / FPS, RAKA_S3B_W / FPS, RAKA_S3B_END / FPS, TOMMY_S5_W / FPS, RAKA_S5_W / FPS, RAKA_S5_END / FPS, TOMMY_S6_W / FPS, RAKA_S6_W / FPS, RAKA_S6_END / FPS, RAKA_S7_W / FPS, SUBSCRIBE / FPS];
const SWAPS_HARTONO = [RAKA_S3A_W / FPS, RAKA_S3B_END / FPS, SUBSCRIBE / FPS];

/** TOMMY — depan / punggung / samping. talk = lip-sync 4,2 Hz hanya saat
 *  dialog S3 + S5 + S6. */
const tommy = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, z: number, yOff = 0, back = false, action = "idle", scale = 1, mirrorFront = false) => {
  const talk = tommyTalking(f) ? talkQ(f) : 0;
  const phase = fq(f) / 66.7 + 1.11; // napas 0,45 Hz (stand breathes)
  const fo: FrontOpts = {
    mode: "stand", expr, blink: lidAt(t, 2900, SWAPS_TOMMY), phase, talk,
    ...(action === "point" ? { prop: "write" as const } : {}),
    ...(action === "wave" ? { wave: 0.4 + 0.4 * Math.sin(f * 0.35) } : {}),
    ...(action === "cross" ? { prop: "chest" as const } : {}),
  };
  const so: SideOpts = { mode: "stand", talk };
  const bo: BackOpts = { mode: "stand", expr, blink: lidAt(t, 2900, SWAPS_TOMMY), phase, talk, look: 0 };
  const pl = person(cam, { i: 2900, o: TOMMY_O, okey: "tommy", toon: "tommy" }, x, yOff, z, { side: false, mirror: false, back }, fo, so, bo, scale);
  out.places.push(mirrorFront ? { ...pl, mirror: true } : pl);
  blob(out, x, yOff, z, scale);
};
/** RAKA — depan / punggung / samping. talk = lip-sync 4,2 Hz saat dialog
 *  S1 + S3 + S5 + S6 + S7. */
const raka = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, z: number, yOff = 0, back = false, action = "idle", scale = 0.97) => {
  const talk = rakaTalking(f) ? talkQ(f) : 0;
  const phase = fq(f) / 66.7 + 2.22;
  const fo: FrontOpts = {
    mode: "stand", expr, blink: lidAt(t, 2901, SWAPS_RAKA), phase, talk,
    ...(action === "point" || action === "pull" || action === "heave" ? { prop: "write" as const } : {}),
    ...(action === "wave" ? { wave: 0.4 + 0.4 * Math.sin(f * 0.35 + 1) } : {}),
  };
  const so: SideOpts = { mode: "stand", talk };
  const bo: BackOpts = { mode: "stand", expr, blink: lidAt(t, 2901, SWAPS_RAKA), phase, talk, look: 0 };
  out.places.push(person(cam, { i: 2901, o: RAKA_O, okey: "raka", toon: "raka" }, x, yOff, z, { side: false, mirror: false, back }, fo, so, bo, scale));
  blob(out, x, yOff, z, scale);
};
/** PAK HARTONO — depan / punggung. TIDAK bicara di Part 1 (talk selalu 0);
 *  diamnya adalah punchline visual S10. */
const hartono = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, z: number, yOff = 0, back = false, action = "idle", scale = 1) => {
  const phase = fq(f) / 66.7 + 3.33;
  const fo: FrontOpts = {
    mode: "stand", expr, blink: lidAt(t, 2902, SWAPS_HARTONO), phase, talk: 0,
    ...(action === "announce" ? { prop: "write" as const } : {}),
  };
  const so: SideOpts = { mode: "stand", talk: 0 };
  const bo: BackOpts = { mode: "stand", expr, blink: lidAt(t, 2902, SWAPS_HARTONO), phase, talk: 0, look: 0 };
  out.places.push(person(cam, { i: 2902, o: HARTONO_O, okey: "hartono", toon: "hartono" }, x, yOff, z, { side: false, mirror: false, back }, fo, so, bo, scale));
  blob(out, x, yOff, z, scale);
};
/** RAKA / TOMMY berjalan mengarungi banjir S6 (side view, march, posisi
 *  berpindah — lihat story.rakaAt/tommyAt; kaki menapak: posisi konstan
 *  saat jeda tarikan, jadi mode march hanya saat posisi BERPINDAH).
 *  FASE DARI JARAK TEMPUH (v2, Kondo 8 Des ~06:11 WIB "larinya cepat
 *  banget"): fase = jarak kumulatif sejak f766 / panjang 1 siklus langkah
 *  (2 langkah x 0,7 m x skala kartu) — kecepatan kaki = kecepatan badan:
 *  kaki menapak TEPAT, tidak lari di tempat (v1: fase waktu 1 siklus/30 f
 *  = 2 langkah/dtk vs tanah 0,75 m/s = kaki 87% terlalu cepat), tidak
 *  terseret (v1: segmen 1,88 m/s vs kaki 1,4 m/s). Jeda = fase beku, kaki
 *  lanjut dari pose yang sama (tidak ada lompat pose).
 *  MIRROR (v2, Kondo 8 Des ~06:13 WIB "jangan ada yg mundur"): kamera S6
 *  di sisi UTARA (trackingSide side "left" -> z target-6, menghadap
 *  selatan): kanan-layar = -x. Kartu side menghadap kanan-kanvas = -x
 *  tanpa mirror = MEMBELAKANGI arah gerak (+x) = jalan mundur (moonwalk,
 *  terbukti di frame v1 f800: jaring di kiri Raka, wajah ke kanan, gerak
 *  ke kiri). Dengan mirror, kartu menghadap +x = arah gerak. */
const WALK_START = 766;
/** panjang 1 siklus langkah di dunia (m): 2 langkah x ayunan kaki
 *  (370 unit x stride 0,875) x SU 0,00216 m/unit — tanpa skala kartu. */
const STEP_CYCLE_M = 2 * 370 * 0.875 * 0.00216; // = 1,3986 m
const walkDist = (at: (f: number) => [number, number, number], f: number): number => {
  let d = 0;
  for (let k = WALK_START + 1; k <= f; k++) d += Math.abs(at(k)[0] - at(k - 1)[0]) + Math.abs(at(k)[2] - at(k - 1)[2]);
  return d;
};
const walker = (cam: CamInfo, t: number, f: number, out: Stage, o: Outfit, okey: string, toon: "tommy" | "raka", i: number, expr: Expr, x: number, z: number, xPrev: number, yOff = 0, scale = 1) => {
  const moving = Math.abs(x - xPrev) > 0.001;
  const talk = okey === "tommy" && tommyTalking(f) ? talkQ(f) : okey === "raka" && rakaTalking(f) ? talkQ(f) : 0;
  const atFn = okey === "raka" ? rakaAt : tommyAt;
  const phase = walkDist(atFn, f) / (STEP_CYCLE_M * scale);
  const fo: FrontOpts = { mode: moving ? "march" : "stand", expr, blink: lidAt(t, i), phase, talk };
  const so: SideOpts = { mode: moving ? "march" : "stand", expr, blink: lidAt(t, i), phase, talk, stride: 0.875 };
  out.places.push(person(cam, { i, o, okey, toon }, x, yOff, z, { side: true, mirror: true }, fo, so, undefined, scale));
  blob(out, x, yOff, z, 1);
};
/** Raka duduk menggambar peta S5: mode "sit" di tepi got, wajah ke kamera
 *  (butuh wajah — peta di depannya), prop "write" (tangan menggambar). */
const sitter = (cam: CamInfo, t: number, f: number, out: Stage, okey: "raka" | "tommy", expr: Expr, x: number, z: number, yOff = 0) => {
  const o = okey === "raka" ? RAKA_O : TOMMY_O;
  const toon = okey === "raka" ? "raka" as const : "tommy" as const;
  const i = okey === "raka" ? 2901 : 2900;
  const swaps = okey === "raka" ? SWAPS_RAKA : SWAPS_TOMMY;
  const talk = okey === "raka" && rakaTalking(f) ? talkQ(f) : okey === "tommy" && tommyTalking(f) ? talkQ(f) : 0;
  const phase = fq(f) / 66.7 + 1.11;
  const fo: FrontOpts = { mode: "sit", expr, blink: lidAt(t, i, swaps), phase, talk, prop: "write" as const };
  const so: SideOpts = { mode: "stand", talk };
  const bo: BackOpts = { mode: "sit", expr, blink: lidAt(t, i, swaps), phase, talk, look: 0 };
  out.places.push(person(cam, { i, o, okey: `${okey}-sit`, toon }, x, yOff, z, { side: false, mirror: false, back: false }, fo, so, bo, okey === "raka" ? 0.97 : 1));
  blob(out, x, yOff, z, 1);
};
/** satu warga di beranda (v2: SATU-SATUNYA warga — figur 3D dihapus;
 *  dipanggil stage() untuk semua shot, frustum culling menyaring yang
 *  di luar frame). Kartu stickman 2.98D sama seperti Raka/Tommy. */
const wargaCrowd = (cam: CamInfo, f: number, out: Stage, k: number, x: number, z: number, expr: Expr, yOff = 0, scale = 0.95) => {
  const i = 3000 + k;
  const o = WARGA_VARIANTS[k % WARGA_VARIANTS.length];
  const isSide = k % 3 === 1;
  out.places.push(person(cam, { i, o, okey: `warga${k % 4}`, toon: "tommy" }, x, yOff, z, { side: isSide, mirror: isSide && x < 0, back: false },
    { mode: "stand", expr, blink: 0, phase: 1.11 + (k % 7) * 0.37, talk: 0 }, { mode: "stand", talk: 0 },
    { mode: "stand", expr, blink: 0, phase: 1.11 + (k % 7) * 0.37, look: 0 }, scale));
  blob(out, x, yOff, z, scale);
};

// ---------------- fx cards ----------------
/** Riak air di sekitar kaki saat mengarungi banjir (S6): cincin putih
 *  membesar + memudar di permukaan air, mengikuti kaki Raka/Tommy. */
const rippleFx = (f: number, out: Stage, x: number, y: number, z: number, seed: number) => {
  for (let k = 0; k < 2; k++) {
    const ph = ((f * 0.03 + seed + k * 0.5) % 1);
    out.fx.push({
      key: `ripple|${seed}|${k}|${Math.floor(ph * 4)}`, cw: 160, ch: 160,
      draw: (p) => {
        const g = p.g;
        g.strokeStyle = `rgba(232,224,200,${0.7 * (1 - ph)})`;
        g.lineWidth = 6;
        g.beginPath(); g.ellipse(80, 80, 20 + ph * 50, 10 + ph * 26, 0, 0, Math.PI * 2); g.stroke();
        g.strokeStyle = `rgba(232,224,200,${0.4 * (1 - ph)})`;
        g.lineWidth = 4;
        g.beginPath(); g.ellipse(80, 80, 10 + ph * 34, 5 + ph * 18, 0, 0, Math.PI * 2); g.stroke();
      },
      x, y: y + 0.13, z, w: 0.5 + ph * 0.4, h: 0.5 + ph * 0.4, flat: true, soft: true,
    });
  }
};

// ---------------- stage ----------------
export const stage = (id: number, t: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  LNAME = lightAt(f);
  findSun(cam, SUN);
  const tom = tommyAt(f), rak = rakaAt(f), har = hartonoAt(f);
  const tomExpr = tommyExpr(f) as Expr, rakExpr = rakaExpr(f) as Expr, harExpr = hartonoExpr(f) as Expr;
  const cast = castFor(id);
  switch (id) {
    case 1: { // HOOK: LOW CU — RAKA BESAR (60-70%) di tengah banjir
      // ("Every time it rains..." f0); kamera fly-down dari drone ke CU.
      raka(cam, t, f, out, rakExpr, rak[0], rak[2], rak[1], false, "hook", 0.97);
      break;
    }
    case 2: { // MEDIUM WIDE sepanjang gang — RAKA menunjuk got + TOMMY
      // menonton dari samping; jalan banjir 2/3 frame.
      raka(cam, t, f, out, rakExpr, rak[0], rak[2], rak[1], false, "point", 0.97);
      tommy(cam, t, f, out, tomExpr, tom[0], tom[2], tom[1], false, "idle", 1);
      break;
    }
    case 3: { // MEDIUM beranda — HARTONO mengumumkan hadiah (wajah ke
      // kamera, prop "write" = tangan menunjuk ke arah got) + RAKA/TOMMY
      // mendengarkan di bawah beranda; warga di beranda latar (world.ts).
      hartono(cam, t, f, out, harExpr, har[0], har[2], har[1], false, "announce", 1);
      raka(cam, t, f, out, rakExpr, rak[0], rak[2], rak[1], false, "listen", 0.97);
      tommy(cam, t, f, out, tomExpr, tom[0], tom[2], tom[1], false, "listen", 1);
      break;
    }
    case 4: { // ORBIT debat ronde 1 — RAKA menunjuk (lip-sync f414-470 +
      // f557-644) vs TOMMY menyilang tangan (lip-sync f474-553); HARTONO
      // tetap di latar beranda (tidak dirender di sini — di luar frame
      // orbit, world.ts).
      raka(cam, t, f, out, rakExpr, rak[0], rak[2], rak[1], false, "point", 0.97);
      tommy(cam, t, f, out, tomExpr, tom[0], tom[2], tom[1], false, "cross", 1);
      break;
    }
    case 5: { // HIGH ANGLE peta — RAKA DUDUK di tepi got menggambar peta
      // (mode sit, wajah ke kamera, prop "write"); TOMMY di belakang
      // (lip-sync f934-992 "See? The drain is clean.").
      sitter(cam, t, f, out, "raka", rakExpr, rak[0], rak[2], rak[1]);
      tommy(cam, t, f, out, tomExpr, tom[0], tom[2], tom[1], false, "idle", 1);
      break;
    }
    case 6: { // SIDE TRACKING mengarungi banjir — RAKA berjalan (+x) dengan
      // jeda tiap tarikan (planted feet: diam saat menarik), TOMMY mengikuti
      // dari trotoar; riak air di kaki keduanya.
      walker(cam, t, f, out, RAKA_O, "raka", "raka", 2901, rakExpr, rak[0], rak[2], rakaAt(Math.max(766, f - 1))[0], rak[1], 0.97);
      // Tommy di trotoar selatan (permukaan y 0,06): yOff +0,06 supaya sol
      // menapak trotoar, bukan tenggelam 6 cm (v1: yOff 0).
      walker(cam, t, f, out, TOMMY_O, "tommy", "tommy", 2900, tomExpr, tom[0], tom[2], tommyAt(Math.max(766, f - 1))[0], tom[1] + 0.06, 1);
      rippleFx(f, out, rak[0], rak[1], rak[2], 1);
      rippleFx(f, out, tom[0], tom[1], tom[2], 2);
      break;
    }
    case 7: { // MEDIUM tarikan — RAKA menarik jaring (prop "write", lengan
      // terulur, jari menutup gagang; jaring 3D di world.ts) + TOMMY ragu
      // (lip-sync f934-992 sudah lewat; di sini Tommy "doubt" diam).
      // Sepatu f820 / bola f853 / layang f888 muncul dari air (world.ts).
      raka(cam, t, f, out, rakExpr, rak[0], rak[2], rak[1], false, "pull", 0.97);
      tommy(cam, t, f, out, tomExpr, tom[0], tom[2], tom[1], false, "doubt", 1);
      break;
    }
    case 8: { // LOW pull-back hujan deras — RAKA berdiri di tengah hujan
      // (kamera mundur, kilat f1117 di world.ts); TOMMY di beranda utara
      // mengejek (lip-sync f1235-1281 "Told you. Give up, Raka.").
      raka(cam, t, f, out, rakExpr, rak[0], rak[2], rak[1], false, "stand", 0.97);
      tommy(cam, t, f, out, tomExpr, tom[0], tom[2], tom[1], false, "taunt", 1);
      break;
    }
    case 9: { // LOW CU spanduk — RAKA menarik spanduk dari got (prop
      // "write", heave); spanduk 3D naik di world.ts (f1341-1478); TOMMY
      // menonton (lip-sync f1475-1535 Raka: "A banner? ...").
      raka(cam, t, f, out, rakExpr, rak[0], rak[2], rak[1], false, "heave", 0.97);
      tommy(cam, t, f, out, tomExpr, tom[0], tom[2], tom[1], false, "watch", 1);
      break;
    }
    case 10: { // CRANE UP penutup — RAKA menatap HARTONO (diam, gugup);
      // spanduk di antara mereka (world.ts); kamera naik + DIAM f1690-1767.
      raka(cam, t, f, out, rakExpr, rak[0], rak[2], rak[1], false, "stare", 0.97);
      hartono(cam, t, f, out, harExpr, har[0], har[2], har[1], false, "nervous", 1);
      tommy(cam, t, f, out, tomExpr, tom[0], tom[2], tom[1], false, "watch", 1);
      break;
    }
    default: break;
  }
  // WARGA 2.98D (v2, Kondo 8 Des ~06:11 WIB "kok orang lain bukan 2,98d
  // stickman"): SEMUA orang harus stickman 2.98D — figur 3D silinder/bola
  // di buildRandom.ts DIHAPUS (mereka juga MELAYANG 9 cm di atas trotoar:
  // grup y 0,15, kaki di y lokal 0). Warga kartu di SEMUA shot (10 posisi
  // DECK_CREW); frustum culling di world.ts menyembunyikan yang di luar
  // frame — komposisi tiap shot sama seperti v1, hanya gayanya stickman.
  for (let k = 0; k < DECK_CREW.length; k++) {
    wargaCrowd(cam, f, out, k, DECK_CREW[k][0], DECK_CREW[k][1], "neutral", 0.06);
  }
  void cast; // castFor() sudah divalidasi (throw bila id tidak dikenal) —
  // pemanggilan di atas memakai posisi yang sama dengan CAST story.ts.
  return out;
};

export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
