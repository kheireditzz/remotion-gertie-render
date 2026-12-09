// Town Built Around a Button — cast sebagai sprite 2D ber-cahaya di dunia 3D.
// TOMMY (fedora khaki #6B6046 + jaket lapangan olive #9c8a58 + syal rust
// #9c4a2f, identitas v3, suara Weary Suitcase) + RAKA (KAUS TEAL #2a9d8f +
// celana abu #6a6f75 — identitas channel, suara Absorbed Paintbox) +
// IBU RAKA (PARENT outfit: jaket ungu #7b5ac9 + rambut cokelat — file
// toon-hartono, TANPA kumis; ucapannya lewat narasi Miles, lip-sync aktif
// selama kutipan S9a) + PENJAGA x2 (seragam hijau RIFLEMAN + tombak 3D,
// hanya S1–S4 — saat pergantian jaga S5 mereka tidak ada) + WARGA
// (kerumunan melingkar r 5, S7/S9/S9c + 3 teman S4 — kartu stickman 2.98D).
// DUO WAJIB (Kondo 7 Des ~22:22 WIB): TOMMY + RAKA berdua di setiap video.
// RAKA = pemeran utama (lead visual, kamera mengikutinya); TOMMY = sahabat
// yang meragukan + menantang lewat taruhan $5. DEBAT 2 putaran (S3, S4):
// Raka menyatakan fakta -> Tommy meragukan/menantang -> bukti memutuskan
// (goresan 48, S8).
// DIALOG (lip-sync 4,2 Hz via talkAt(), mulut "O" hanya saat bicara,
// TERTUTUP bila tidak bicara): RAKA S3 f290-382 + f496-584, S4 f847-879;
// TOMMY S3 f387-491, S4 f883-1003; MOM S9a f1581-1706 (kutipan narasi).
// 2.98D TETAP — LEBIH BAGUS (Kondo 8 Des ~02:40 WIB): setiap draw karakter
// dibungkus apply298 v2 (toon.ts) dan pool key membawa `|298`; rim inner-only
// (tanpa fringe pucat — pelajaran KapalShort), satu outline gelap bersih.
// SKILL KARAKTER DRIVE (Kondo 8 Des ~02:43 WIB): kartu 600x1000, sol y=975,
// tinggi ±2,25 m, billboard yaw-only, contact blob di tiap titik kontak,
// idle (napas/kedip/head bob), anticipation -> overshoot -> spring di tiap
// gerakan, kaki menapak saat jalan (planted walking feet), test sheet
// sebelum desain karakter baru.
// GAYA DUDUK (Kondo 6 Des 2026 ~17:54 WIB): yang duduk menghadap BELAKANG
// (punggung ke kamera) kecuali shot yang butuh wajah; S7 Raka duduk di rumput
// BANGUN dari tidur — wajah ke kamera (butuh wajah: shock "houses were gone").
// JALAN: tidak ada lari di video ini; jalan pelan realistis (fase langkah dari
// JARAK tempuh — Kondo 8 Des ~06:11 WIB), tidak jalan mundur (balik badan dulu
// — Kondo 8 Des ~06:13 WIB).
// Tanpa teks/label di kartu mana pun. Tanpa watermark.
import * as THREE from "three";
import {
  Pen, TOMMY_MAIN, RIFLEMAN, apply298, fxShadow, fxContact,
  Outfit, Expr, FrontOpts, SideOpts, BackOpts,
} from "./toon-tommy";
import {
  bodyFront as bodyFrontRaka, bodySide as bodySideRaka, bodyBack as bodyBackRaka,
  RAKA, Pen as PenRaka,
} from "./toon-raka";
import {
  bodyFront as bodyFrontHartono, bodySide as bodySideHartono, bodyBack as bodyBackHartono,
  PARENT, Pen as PenHartono,
} from "./toon-hartono";
import { bodyFront, bodySide, bodyBack } from "./toon-tommy";
import {
  FPS, clamp01,
  RAKA_S3A_W, TOMMY_S3_W, TOMMY_S3_END,
  RAKA_S3B_W, RAKA_S3B_END, TOMMY_S4_W, RAKA_S4_W, RAKA_S4_END, TOMMY_S4_END,
  MOM_QUOTE_W, MOM_QUOTE_END,
  SUBSCRIBE, DECK_CREW, CROWD_RING, GUARD_POS,
  tommyAt, rakaAt, momAt,
  tommyExpr, rakaExpr, momExpr,
  talkAt, tommyTalking, rakaTalking, momTalking,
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
/** RAKA — kaus TEAL #2a9d8f (identitas channel) + celana abu #6a6f75 +
 *  sepatu hitam #1a1a1a, TANPA dasi, TANPA sapu tangan. Quiff #241a12
 *  tetap (identitas Raka). */
const { tie: _tie, pocketSquare: _ps, ...RAKA_BASE } = RAKA;
const RAKA_O: Outfit = {
  ...RAKA_BASE, jacket: "#2a9d8f", pants: "#6a6f75", boots: "#1a1a1a",
  buttons: "#8a8f96", shine: false,
};
/** IBU RAKA: PARENT outfit (jaket ungu #7b5ac9 + rambut cokelat #5a3b2a,
 *  hat "hair") — file toon-hartono, TANPA kumis. Kulit #f2c69c. */
const MOM_O: Outfit = PARENT;
/** PENJAGA: seragam hijau RIFLEMAN (toon-tommy) + tombak 3D (world.ts). */
const GUARD_O: Outfit = RIFLEMAN;
/** WARGA (latar, di beranda — v2, Kondo 8 Des ~06:11 WIB: SEMUA orang
 *  harus stickman 2.98D; figur 3D di buildRandom.ts DIHAPUS): varian baju
 *  warna-warni, skala 0,95, sol di trotoar (yOff 0,06). */
const WARGA_VARIANTS: Outfit[] = [
  { jacket: "#7a6a8a", pants: "#3a3630", boots: "#2a2320", skin: "#FFE0BD", hat: "hair", hair: "#241a12" },
  { jacket: "#8a6a5a", pants: "#3a3630", boots: "#2a2320", skin: "#E8B88A", hat: "hair", hair: "#3a2a22" },
  { jacket: "#5a7a6a", pants: "#3a3630", boots: "#2a2320", skin: "#FFE0BD", hat: "cap", cap: "#5a4a3a" },
  { jacket: "#a89a5a", pants: "#3a3630", boots: "#2a2320", skin: "#E8B88A", hat: "hair", hair: "#1f1a16" },
];

const SWAPS_TOMMY = [RAKA_S3A_W / FPS, TOMMY_S3_W / FPS, TOMMY_S3_END / FPS, RAKA_S3B_END / FPS, TOMMY_S4_W / FPS, RAKA_S4_END / FPS, TOMMY_S4_END / FPS, SUBSCRIBE / FPS];
const SWAPS_RAKA = [RAKA_S3A_W / FPS, TOMMY_S3_W / FPS, RAKA_S3B_W / FPS, RAKA_S3B_END / FPS, TOMMY_S4_W / FPS, RAKA_S4_W / FPS, RAKA_S4_END / FPS, TOMMY_S4_END / FPS, SUBSCRIBE / FPS];
const SWAPS_MOM = [MOM_QUOTE_W / FPS, MOM_QUOTE_END / FPS, SUBSCRIBE / FPS];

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
/** IBU RAKA — depan / punggung. Bicara HANYA lewat lip-sync selama kutipan
 *  S9a (f1581-1706, narasi Miles mengutip ucapannya: "Nobody touches this
 *  button..."). Di luar itu talk = 0. */
const mom = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, z: number, yOff = 0, back = false, action = "idle", scale = 1) => {
  const talk = momTalking(f) ? talkQ(f) : 0;
  const phase = fq(f) / 66.7 + 3.33;
  const fo: FrontOpts = {
    mode: "stand", expr, blink: lidAt(t, 2902, SWAPS_MOM), phase, talk,
    ...(action === "step" ? { prop: "write" as const } : {}),
  };
  const so: SideOpts = { mode: "stand", talk };
  const bo: BackOpts = { mode: "stand", expr, blink: lidAt(t, 2902, SWAPS_MOM), phase, talk, look: 0 };
  out.places.push(person(cam, { i: 2902, o: MOM_O, okey: "mom", toon: "hartono" }, x, yOff, z, { side: false, mirror: false, back }, fo, so, bo, scale));
  blob(out, x, yOff, z, scale);
};
/** PENJAGA — depan, seragam RIFLEMAN + tombak 3D (world.ts). Berdiri tegak
 *  di kiri-kanan kaca, hanya S1–S4 (pergantian jaga S5 = mereka tidak ada). */
const guard = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, z: number, k: number, yOff = 0, scale = 1) => {
  const phase = fq(f) / 66.7 + 4.44 + k * 0.5;
  const fo: FrontOpts = { mode: "stand", expr, blink: lidAt(t, 2910 + k), phase, talk: 0 };
  const so: SideOpts = { mode: "stand", talk: 0 };
  const bo: BackOpts = { mode: "stand", expr, blink: lidAt(t, 2910 + k), phase, talk: 0, look: 0 };
  out.places.push(person(cam, { i: 2910 + k, o: GUARD_O, okey: `guard${k}`, toon: "tommy" }, x, yOff, z, { side: false, mirror: false, back: false }, fo, so, bo, scale));
  blob(out, x, yOff, z, scale);
};
/** RAKA berjalan (side view, march, posisi berpindah — lihat story.rakaAt).
 *  FASE DARI JARAK TEMPUH (Kondo 8 Des ~06:11 WIB "larinya cepat banget"):
 *  fase = jarak kumulatif sejak walkStart / panjang 1 siklus langkah
 *  (2 langkah x 0,7 m x skala kartu) — kecepatan kaki = kecepatan badan:
 *  kaki menapak TEPAT, tidak lari di tempat, tidak terseret.
 *  MIRROR: kartu side menghadap arah gerak (anti-moonwalk, Kondo 8 Des
 *  ~06:13 WIB) — mirror dipilih per shot (param mirrorSide). */
const STEP_CYCLE_M = 2 * 370 * 0.875 * 0.00216; // = 1,3986 m
const walkDist = (at: (f: number) => [number, number, number], f: number, walkStart: number): number => {
  let d = 0;
  for (let k = walkStart + 1; k <= f; k++) d += Math.abs(at(k)[0] - at(k - 1)[0]) + Math.abs(at(k)[2] - at(k - 1)[2]);
  return d;
};
const walker = (cam: CamInfo, t: number, f: number, out: Stage, o: Outfit, okey: string, toon: "tommy" | "raka", i: number, expr: Expr, x: number, z: number, xPrev: number, yOff = 0, scale = 1, walkStart = 1011, mirrorSide = true) => {
  const moving = Math.abs(x - xPrev) > 0.001;
  const talk = okey === "tommy" && tommyTalking(f) ? talkQ(f) : okey === "raka" && rakaTalking(f) ? talkQ(f) : 0;
  const atFn = okey === "raka" ? rakaAt : tommyAt;
  const phase = walkDist(atFn, f, walkStart) / (STEP_CYCLE_M * scale);
  const fo: FrontOpts = { mode: moving ? "march" : "stand", expr, blink: lidAt(t, i), phase, talk };
  const so: SideOpts = { mode: moving ? "march" : "stand", expr, blink: lidAt(t, i), phase, talk, stride: 0.875 };
  out.places.push(person(cam, { i, o, okey, toon }, x, yOff, z, { side: true, mirror: mirrorSide }, fo, so, undefined, scale));
  blob(out, x, yOff, z, 1);
};
/** RAKA berjalan PULANG S6 (back view — punggung ke kamera, jalan maju):
 *  kartu punggung + mode march, fase dari jarak tempuh (sama seperti walker).
 *  Kamera di belakang Raka = kartu punggung yang benar, BUKAN jalan mundur. */
const walkerBack = (cam: CamInfo, t: number, f: number, out: Stage, o: Outfit, okey: string, toon: "tommy" | "raka", i: number, expr: Expr, x: number, z: number, xPrev: number, yOff = 0, scale = 1, walkStart = 1197) => {
  const moving = Math.abs(x - xPrev) > 0.001;
  const talk = 0;
  const atFn = okey === "raka" ? rakaAt : tommyAt;
  const phase = walkDist(atFn, f, walkStart) / (STEP_CYCLE_M * scale);
  const fo: FrontOpts = { mode: moving ? "march" : "stand", expr, blink: lidAt(t, i), phase, talk };
  const so: SideOpts = { mode: moving ? "march" : "stand", talk };
  const bo: BackOpts = { mode: moving ? "march" : "stand", expr, blink: lidAt(t, i), phase, talk, look: 0 };
  out.places.push(person(cam, { i, o, okey: `${okey}-back`, toon }, x, yOff, z, { side: false, mirror: false, back: true }, fo, so, bo, scale));
  blob(out, x, yOff, z, 1);
};
/** Raka duduk S7 (bangun di rumput): mode "sit", wajah ke kamera (butuh
 *  wajah: shock "houses were gone"), TANPA prop (tidak menggambar apa-apa). */
const sitter = (cam: CamInfo, t: number, f: number, out: Stage, okey: "raka" | "tommy", expr: Expr, x: number, z: number, yOff = 0, withProp = false) => {
  const o = okey === "raka" ? RAKA_O : TOMMY_O;
  const toon = okey === "raka" ? "raka" as const : "tommy" as const;
  const i = okey === "raka" ? 2901 : 2900;
  const swaps = okey === "raka" ? SWAPS_RAKA : SWAPS_TOMMY;
  const talk = okey === "raka" && rakaTalking(f) ? talkQ(f) : okey === "tommy" && tommyTalking(f) ? talkQ(f) : 0;
  const phase = fq(f) / 66.7 + 1.11;
  const fo: FrontOpts = { mode: "sit", expr, blink: lidAt(t, i, swaps), phase, talk, ...(withProp ? { prop: "write" as const } : {}) };
  const so: SideOpts = { mode: "stand", talk };
  const bo: BackOpts = { mode: "sit", expr, blink: lidAt(t, i, swaps), phase, talk, look: 0 };
  out.places.push(person(cam, { i, o, okey: `${okey}-sit`, toon }, x, yOff, z, { side: false, mirror: false, back: false }, fo, so, bo, okey === "raka" ? 0.97 : 1));
  blob(out, x, yOff, z, 1);
};
/** satu warga kerumunan (kartu stickman 2.98D sama seperti Raka/Tommy —
 *  SEMUA orang harus 2.98D, Kondo 8 Des ~06:11 WIB). */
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
  const tom = tommyAt(f), rak = rakaAt(f), momP = momAt(f);
  const tomExpr = tommyExpr(f) as Expr, rakExpr = rakaExpr(f) as Expr, momExprV = momExpr(f) as Expr;
  const cast = castFor(id);
  // Penjaga di S1–S4 saja (pergantian jaga S5 = mereka tidak ada).
  const guards = () => {
    guard(cam, t, f, out, "stern", GUARD_POS[0][0], GUARD_POS[0][2], 0);
    guard(cam, t, f, out, "stern", GUARD_POS[1][0], GUARD_POS[1][2], 1);
  };
  // Kerumunan melingkar r 5 (S7/S9a/S9c) — lewati posisi yang bertabrakan
  // dengan tokoh utama (skip = indeks ring yang ditempati tokoh).
  const crowdRing = (skip: number[]) => {
    for (let k = 0; k < CROWD_RING.length; k++) {
      if (skip.includes(k)) continue;
      wargaCrowd(cam, f, out, k, CROWD_RING[k][0], CROWD_RING[k][1], id === 7 ? "shock" : "neutral", 0);
    }
  };
  switch (id) {
    case 1: { // HOOK: CU RAKA + TOMMY BESAR (60-70%) di depan tombol + kaca;
      // kamera crane naik ke aerial kota melingkar (foto 06).
      raka(cam, t, f, out, rakExpr, rak[0], rak[2], rak[1], false, "hook", 0.97);
      tommy(cam, t, f, out, tomExpr, tom[0], tom[2], tom[1], false, "idle", 1);
      // TANPA penjaga di S1 (FIX QA still f60: penjaga terpotong setengah
      // di tepi kanan saat crane glide). Penjaga muncul pertama di S2
      // (angle orbit baru — tidak ada pop-in yang terbaca).
      break;
    }
    case 2: { // ORBIT 90° mengelilingi kaca — RAKA menunjuk kaca + TOMMY;
      // 2 penjaga + tembok + glow oranye di balik tembok (world.ts).
      raka(cam, t, f, out, rakExpr, rak[0], rak[2], rak[1], false, "point", 0.97);
      tommy(cam, t, f, out, tomExpr, tom[0], tom[2], tom[1], false, "idle", 1);
      guards();
      break;
    }
    case 3: { // TWO-SHOT debat ronde 1 — RAKA menghitung goresan (lip-sync
      // f290-382 + f496-584) vs TOMMY mengejek (lip-sync f387-491);
      // patung pendiri di tepi kiri frame (world.ts).
      raka(cam, t, f, out, rakExpr, rak[0], rak[2], rak[1], false, "point", 0.97);
      tommy(cam, t, f, out, tomExpr, tom[0], tom[2], tom[1], false, "cross", 1);
      guards();
      break;
    }
    case 4: { // ORBIT lingkaran teman — taruhan $5: RAKA "Deal" (lip-sync
      // f847-879) vs TOMMY "Five bucks says you chicken out" (f883-1003);
      // 3 teman warga mengelilingi + uang $5 di tangan teman (world.ts).
      raka(cam, t, f, out, rakExpr, rak[0], rak[2], rak[1], false, "point", 0.97);
      tommy(cam, t, f, out, tomExpr, tom[0], tom[2], tom[1], false, "cross", 1);
      wargaCrowd(cam, f, out, 0, 1.8, 3.4, "neutral", 0);
      wargaCrowd(cam, f, out, 1, -2.6, 1.6, "neutral", 0);
      wargaCrowd(cam, f, out, 2, 0.8, 4.4, "neutral", 0);
      guards();
      break;
    }
    case 5: { // MALAM: RAKA menyelinap ke podium (walker side, fase dari
      // jarak tempuh — jalan pelan, BUKAN mundur); REST f1064-1099 diam;
      // kaca terangkat f1069-1099 + tekan f1101 (world.ts glassAt/pressAt).
      // mirror=false: Raka bergerak ke (-x,-z), kartu side menghadap -x.
      walker(cam, t, f, out, RAKA_O, "raka", "raka", 2901, rakExpr, rak[0], rak[2], rakaAt(Math.max(1011, f - 1))[0], rak[1], 0.97, 1011, false);
      break;
    }
    case 6: { // MALAM: RAKA berjalan pulang (walkerBack — punggung ke kamera,
      // jalan maju); kamera tilt-up ke glow yang JAUH lebih terang.
      walkerBack(cam, t, f, out, RAKA_O, "raka", "raka", 2901, rakExpr, rak[0], rak[2], rakaAt(Math.max(1197, f - 1))[0], rak[1], 0.97, 1197);
      break;
    }
    case 7: { // PAGI: RAKA duduk di rumput (bangun — "houses were gone"),
      // TOMMY shock di ring; kerumunan 2.98D melingkar; rumah + tembok +
      // pohon HILANG (world.ts townVisibleAt) — lapangan kosong.
      sitter(cam, t, f, out, "raka", rakExpr, rak[0], rak[2], rak[1], false);
      tommy(cam, t, f, out, tomExpr, tom[0], tom[2], tom[1], false, "shock", 1);
      crowdRing([2, 4]); // lewati ring dekat Raka duduk (2,5,4,3) + Tommy (-2,5,4,3)
      break;
    }
    case 8: { // ECU kaca: RAKA berdiri menghitung goresan, jari menunjuk;
      // goresan ke-48 berkilau sejak f1503 (world.ts scratch48At).
      raka(cam, t, f, out, rakExpr, rak[0], rak[2], rak[1], false, "point", 0.97);
      break;
    }
    case 9: { // S9a: IBU melangkah keluar kerumunan (jalan maju ke Raka,
      // lip-sync kutipan f1581-1706) + RAKA + TOMMY di belakang.
      raka(cam, t, f, out, rakExpr, rak[0], rak[2], rak[1], false, "idle", 0.97);
      mom(cam, t, f, out, momExprV, momP[0], momP[2], momP[1], false, "step", 1);
      tommy(cam, t, f, out, tomExpr, tom[0], tom[2], tom[1], false, "idle", 1);
      crowdRing([1]); // lewati ring dekat ibu (4,3, 2,5)
      break;
    }
    case 10: { // S9b cutaway Muscatine — TIDAK ADA karakter di frame
      // (kamera terbang ke set sungai + kerang + kancing + jalan bata).
      break;
    }
    case 11: { // S9c: kembali ke alun-alun — RAKA + TOMMY besar melambai
      // (wave) di depan tombol + kaca, kerumunan + ibu di belakang.
      raka(cam, t, f, out, rakExpr, rak[0], rak[2], rak[1], false, "wave", 0.97);
      tommy(cam, t, f, out, tomExpr, tom[0], tom[2], tom[1], false, "wave", 1);
      mom(cam, t, f, out, momExprV, momP[0], momP[2], momP[1], false, "idle", 1);
      crowdRing([]);
      break;
    }
    default: break;
  }
  void cast; // castFor() sudah divalidasi (throw bila id tidak dikenal) —
  // pemanggilan di atas memakai posisi yang sama dengan CAST story.ts.
  return out;
};

export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
