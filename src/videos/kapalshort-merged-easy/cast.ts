// KapalShort Merged — cast sebagai sprite 2D ber-cahaya di dunia 3D.
// CAPTAIN HALE (jas navy #1A237E + topi putih + kumis putih + kancing emas,
// suara Vincent) + WELDER JOE (overall oranye #FF8F00 + topi abu + visor
// hijau #2E7D32, suara Briggs) + SAILOR crowd (biru-abu).
// DIALOG (Kondo 6 Des 2026 ~14:15 WIB): CAPTAIN bicara S2 (f293-339),
// WELDER bicara S8 (f1240-1281) — lip-sync 4,2 Hz via talkAt(), mulut "O"
// hanya saat bicara, TERTUTUP bila tidak bicara (toon.ts talk opt).
// 2.98D v2 (Kondo 6 Des 2026 ~16:30 WIB, DISETUJUI): setiap draw karakter
// dibungkus apply298 v2 (toon.ts) dan pool key membawa `|298`.
// GAYA DUDUK (Kondo 6 Des 2026 ~17:54 WIB): punggung ke kamera bila duduk /
// menghadap mesin; WELDER S8 REBAHAN (bodyFront diputar 90° di kanvas —
// badan horizontal, mata tertutup "smile_closed", di atas tumpukan batu bara).
// CharDef (pola template §1a): CAPTAIN_O / WELDER_O / SAILOR_O dipetakan dari
// CHARACTERS di story.ts — topi "captain" dipetakan ke hat "cap" putih di
// toon.ts (toon.ts tidak punya jenis topi "captain"; cap putih = topi kapten).
// Tanpa teks/label di kartu mana pun. Tanpa watermark.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, bodyBack, fxShadow, fxContact, apply298,
  Outfit, Expr, FrontOpts, SideOpts, BackOpts,
} from "./toon";
import {
  FPS, smooth, clamp01,
  BULB_W, PURPLE_W, CAPTAIN_END, WAKE_W, WELDER_END, SECRET_W, CANCEL_W,
  SUBSCRIBE, SHARE_LAST,
  captainAt, welderAt, captainVisible, welderVisible,
  captainExpr, welderExpr, talkAt, captainTalking, welderTalking,
  steamAt, shovelAt, walkXAt, chairBurnAt, chairFallAt, duckAt, gullAt,
  waveHeightAt, crestAt, troughAt, furnaceAt, coalAt,
  crowdAt_pos, deckCrewAt_pos, pierCrewAt_pos, CROWD_N, DECK_CREW_N,
  PIER_CREW_N, DUCK_N, GULL_N, castFor,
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
  // mipmap blend of a thin limb stroke against transparency drops its alpha
  // below 0.5 at minification, so the limb breaks into DASHES.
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
const fkey = (o: object) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? q(v) : v));

type Who = { i: number; o: Outfit; okey: string };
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

// ---------------- outfits (dari CharDef story.ts) ----------------
/** CAPTAIN HALE: jas navy + topi putih (cap putih di toon.ts) + kumis putih
 *  + kancing emas. Kulit #F5F5F5 = wajah pucat kapten tua. */
const CAPTAIN_O: Outfit = { jacket: "#1A237E", pants: "#111111", boots: "#111111", hat: "cap", cap: "#F5F5F5", skin: "#F5F5F5", moustache: "#FAFAFA", buttons: "#FFC107" };
/** WELDER JOE: overall oranye + topi abu + visor hijau (digambar terpisah di
 *  S2 — terangkat ke dahi; di S3 latar kaca turun saat mengelas). */
const WELDER_O: Outfit = { jacket: "#FF8F00", pants: "#FF8F00", boots: "#6D4C41", hat: "cap", cap: "#616161", skin: "#FFE0BD" };
/** SAILOR crowd: biru-abu + topi abu-biru. */
const SAILOR_O: Outfit = { jacket: "#37474F", pants: "#263238", boots: "#111111", hat: "cap", cap: "#455A64", skin: "#FFE0BD" };
const SAILOR_VARIANTS: Outfit[] = [
  SAILOR_O,
  { ...SAILOR_O, jacket: "#455A64" },
  { ...SAILOR_O, jacket: "#546E7A" },
  { ...SAILOR_O, jacket: "#37474F", cap: "#37474F" },
];

const SWAPS_CAPTAIN = [BULB_W / FPS, PURPLE_W / FPS, CAPTAIN_END / FPS, WAKE_W / FPS, SUBSCRIBE / FPS];
const SWAPS_WELDER = [PURPLE_W / FPS, WAKE_W / FPS, WELDER_END / FPS];

/** CAPTAIN — depan (front) atau punggung (back, S3 OTS foreground).
 *  talk = lip-sync 4,2 Hz hanya saat dialog S2. */
const captain = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, z: number, yOff = 0, back = false, action = "idle", scale = 1) => {
  const talk = captainTalking(f) ? talkQ(f) : 0;
  const phase = fq(f) / 66.7 + 1.11; // napas 0,45 Hz (stand breathes)
  const fo: FrontOpts = {
    mode: "stand", expr, blink: lidAt(t, 2900, SWAPS_CAPTAIN), phase, talk,
    // point = lengan kanan terulur ke depan (prop "write": reach arm);
    // wave = lengan terangkat melambai; shrug = lengan sedikit terangkat.
    ...(action === "point" ? { prop: "write" as const } : {}),
    ...(action === "wave" ? { wave: 0.4 + 0.4 * Math.sin(f * 0.35) } : {}),
    ...(action === "shrug" ? { wave: 0.12, tilt: 0.06 } : {}),
  };
  const so: SideOpts = { mode: "stand", talk };
  const bo: BackOpts = { mode: "stand", expr, blink: lidAt(t, 2900, SWAPS_CAPTAIN), phase, talk, look: 0 };
  out.places.push(person(cam, { i: 2900, o: CAPTAIN_O, okey: "captain" }, x, yOff, z, { side: false, mirror: false, back }, fo, so, bo, scale));
  blob(out, x, yOff, z, scale);
};
/** WELDER — depan / samping (shovel) / rebahan (lie, S8).
 *  talk = lip-sync 4,2 Hz hanya saat dialog S8. */
const welder = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, z: number, yOff = 0, action = "idle", scale = 1) => {
  const talk = welderTalking(f) ? talkQ(f) : 0;
  const phase = fq(f) / 66.7 + 2.22;
  if (action === "lie") {
    // REBAHAN beneran: bodyFront diputar 90° di kanvas (badan horizontal,
    // kepala di kanan, kaki di kiri), mata tertutup (smile_closed), tangan
    // di samping badan. Kartu diperlebar (scale 1,5) supaya panjang
    // rebahan ~1,9 m terbaca.
    // FIX (7 Des): v1 pakai p.rot=[PI/2,...] — bodyFront MENIMPA p.rot
    // dengan sway-nya sendiri (toon.ts: p.rot = A ? sway : null), jadi
    // rotasi hilang dan welder berdiri tegak. Sekarang rotasi lewat
    // TRANSFORM KANVAS (g.rotate, di atas setTransform(k) pool — user
    // space = design unit), scale 0,7 supaya badan 825 unit muat di
    // kanvas 600 lebar (x 10..587, y 476..644). apply298 sesudah restore.
    const fo: FrontOpts = { mode: "stand", expr: "smile_closed", blink: 0, phase, talk };
    const so: SideOpts = { mode: "stand", talk };
    const d = cam.pos.distanceTo(tmp.set(x, yOff + 1.2, z)) / 1.5;
    const [w, h, k] = tier(d);
    const key = `L|welder|lie|${q(phase)}|298`;
    out.places.push({
      key, x, y: yOff, z, scale: 1.5, sy: 1, size: [w, h, k],
      draw: (p) => {
        const g = p.g;
        g.save();
        // FIX (7 Des): pusat rotasi di y=560 lalu GESER KE BAWAH ke y=910 —
        // v3 badan rebahan di tengah kanvas (dunia y 2,05..2,6 m) = MELAYANG
        // 1 m di atas tumpukan; sekarang di dasar kanvas (dunia y 0,84..1,38 m)
        // = tidur DI ATAS tumpukan (puncak ~1,3 m), kontak terjaga.
        g.translate(300, 910);
        g.rotate(Math.PI / 2);
        g.scale(0.7, 0.7);
        g.translate(-300, -560);
        bodyFront(p, WELDER_O, { ...fo, light: -2.1, seed: 3 });
        g.restore();
        apply298(p);
      },
    });
    return;
  }
  if (action === "shovel") {
    // menyekop dari samping (profil ke arah tumpukan): mode "push", pose =
    // siklus sekop 0..1, tangan di gagang sekop.
    const pose = shovelAt(f, 348);
    const so: SideOpts = { mode: "push", expr, blink: lidAt(t, 2950, SWAPS_WELDER), talk, pose, hand: [430, 640] };
    const fo: FrontOpts = { mode: "stand", expr, blink: lidAt(t, 2950, SWAPS_WELDER), phase, talk };
    out.places.push(person(cam, { i: 2950, o: WELDER_O, okey: "welder" }, x, yOff, z, { side: true, mirror: false }, fo, so, undefined, scale));
    blob(out, x, yOff, z, scale);
    shovelFx(f, out, x, yOff, z, pose);
    return;
  }
  const fo: FrontOpts = {
    mode: "stand", expr, blink: lidAt(t, 2950, SWAPS_WELDER), phase, talk,
    ...(action === "shrug" ? { wave: 0.12, tilt: 0.06 } : {}),
    ...(action === "wave" ? { wave: 0.4 + 0.4 * Math.sin(f * 0.35 + 1) } : {}),
  };
  const so: SideOpts = { mode: "stand", talk };
  out.places.push(person(cam, { i: 2950, o: WELDER_O, okey: "welder" }, x, yOff, z, { side: false, mirror: false }, fo, so, undefined, scale));
  blob(out, x, yOff, z, scale);
  if (action === "shrug") visorUpFx(f, out, x, yOff, z, scale); // kaca las terangkat ke dahi (S2)
};
/** satu pelaut crowd: depan/samping/punggung bergantian (seeded, stabil). */
const sailorCrowd = (cam: CamInfo, f: number, out: Stage, k: number, x: number, z: number, expr: Expr, yOff = 0, scale = 0.95) => {
  const i = 3000 + k;
  const o = SAILOR_VARIANTS[k % SAILOR_VARIANTS.length];
  const side = k % 3 === 1;
  const back = k % 4 === 3;
  const mirror = side && x < 0;
  out.places.push(person(cam, { i, o, okey: `sailor${k % 4}` }, x, yOff, z, { side, mirror, back },
    { mode: "stand", expr, blink: 0, phase: 1.11 + (k % 7) * 0.37, talk: 0 }, { mode: "stand", talk: 0 },
    { mode: "stand", expr, blink: 0, phase: 1.11 + (k % 7) * 0.37, look: 0 }, scale));
  blob(out, x, yOff, z, scale);
};
/** CAPTAIN + WELDER berjalan S4 (side view, march, posisi berpindah — lihat
 *  story.walkXAt; di sini hanya pose jalan, posisi dari captainAt/welderAt). */
const walker = (cam: CamInfo, t: number, f: number, out: Stage, who: "captain" | "welder", expr: Expr, x: number, z: number, yOff = 0) => {
  const i = who === "captain" ? 2900 : 2950;
  const o = who === "captain" ? CAPTAIN_O : WELDER_O;
  const talk = who === "captain" && captainTalking(f) ? talkQ(f) : 0;
  const phase = ((f - 510) / 30) * 1.0; // 2 langkah/detik @1,2 m/dtk
  const fo: FrontOpts = { mode: "march", expr, blink: lidAt(t, i), phase, talk };
  const so: SideOpts = { mode: "march", expr, blink: lidAt(t, i), phase, talk, stride: 1 };
  out.places.push(person(cam, { i, o, okey: who }, x, yOff, z, { side: true, mirror: false }, fo, so, undefined, who === "captain" ? 1 : 0.92));
  blob(out, x, yOff, z, 1);
};

// ---------------- fx cards ----------------
/** Uap keluar dari kepala CAPTAIN saat kesal (S1, f15+): 3 puff putih naik,
 *  membesar + memudar. */
const steamFx = (f: number, out: Stage, x: number, yOff: number, z: number) => {
  const a = steamAt(f);
  if (a <= 0) return;
  for (let k = 0; k < 3; k++) {
    const ph = ((f - 15) * 0.02 + k * 0.33) % 1;
    out.fx.push({
      key: `steam|${k}|${Math.floor(ph * 4)}`, cw: 120, ch: 120,
      draw: (p) => {
        const g = p.g;
        g.fillStyle = "rgba(255,255,255,0.85)";
        g.beginPath(); g.arc(60, 60, 34, 0, Math.PI * 2); g.fill();
        g.fillStyle = "rgba(255,255,255,0.6)";
        g.beginPath(); g.arc(38, 74, 22, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.arc(84, 72, 20, 0, Math.PI * 2); g.fill();
      },
      x: x + (k - 1) * 0.12, y: yOff + 1.9 + ph * 0.7, z, w: 0.35 + ph * 0.3, h: 0.35 + ph * 0.3, soft: true,
    });
  }
};
/** Kaca las hijau WELDER terangkat ke dahi (S2, saat shrug/dialog). */
// FIX (7 Des): v1 y = yOff+1,62 (untuk skala 1,0) — di S2 Welder skala 0,92
// (topi ~1,47 m), visor melayang 0,15 m di atas topi. v2 1,62*scale MASIH
// melayang (ukur still v5: visor 0,45 m di atas tengah wajah). Sekarang
// 1,40*scale (dahi: tengah wajah +0,25 m) — visor duduk di dahi/topi.
const visorUpFx = (f: number, out: Stage, x: number, yOff: number, z: number, scale = 1) => {
  void f;
  out.fx.push({
    key: "visorUp", cw: 200, ch: 80,
    draw: (p) => {
      const g = p.g;
      g.fillStyle = "#2E7D32";
      g.beginPath(); g.roundRect(20, 18, 160, 34, 14); g.fill();
      g.strokeStyle = "#241726"; g.lineWidth = 5;
      g.beginPath(); g.roundRect(20, 18, 160, 34, 14); g.stroke();
      g.fillStyle = "rgba(255,255,255,0.35)";
      g.beginPath(); g.roundRect(30, 24, 140, 10, 5); g.fill();
    },
    x, y: yOff + 1.40 * scale, z: z + 0.12, w: 0.34 * scale, h: 0.14 * scale,
  });
};
/** Sekop di tangan saat menyekop (S3/S8): gagang kayu + bilah besi, posisi
 *  mengikuti siklus sekop (masuk tumpukan -> angkat -> tuang). */
const shovelFx = (f: number, out: Stage, x: number, yOff: number, z: number, pose: number) => {
  void f;
  const lift = pose < 0.5 ? pose * 2 : 2 - pose * 2; // 0 -> 1 -> 0
  out.fx.push({
    key: `shovel|${Math.floor(pose * 6)}`, cw: 160, ch: 240,
    draw: (p) => {
      const g = p.g;
      g.strokeStyle = "#8D6E63"; g.lineWidth = 10; g.lineCap = "round";
      g.beginPath(); g.moveTo(80, 20); g.lineTo(80, 170); g.stroke();
      g.fillStyle = "#78909C";
      g.beginPath(); g.moveTo(58, 170); g.lineTo(102, 170); g.lineTo(92, 220); g.lineTo(68, 220); g.closePath(); g.fill();
      g.strokeStyle = "#241726"; g.lineWidth = 4;
      g.beginPath(); g.moveTo(58, 170); g.lineTo(102, 170); g.lineTo(92, 220); g.lineTo(68, 220); g.closePath(); g.stroke();
    },
    x: x + 0.35, y: yOff + 0.55 + lift * 0.35, z: z + 0.25, w: 0.28, h: 0.42, rot: -0.3 + lift * 0.5,
  });
};
/** Percikan las BESAR + TERANG di titik kontak (standar demo pandai besi v2):
 *  dipakai pekerja galangan S1/S2 + tiap sekop masuk tungku S3/S8. */
const sparkFx = (f: number, out: Stage, x: number, y: number, z: number, seed: number) => {
  const ph = (f * 0.11 + seed) % 1;
  const n = 8;
  out.fx.push({
    key: `spark|${seed}|${Math.floor(ph * 6)}`, cw: 200, ch: 200,
    draw: (p) => {
      const g = p.g;
      g.save();
      g.translate(100, 100);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + seed;
        const r1 = 18 + ph * 70, r0 = 8;
        g.strokeStyle = i % 2 ? "#FFD54F" : "#FF6F00";
        g.lineWidth = 5;
        g.beginPath();
        g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
        g.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
        g.stroke();
      }
      g.fillStyle = "#FFF8E1";
      g.beginPath(); g.arc(0, 0, 16, 0, Math.PI * 2); g.fill();
      g.restore();
    },
    x, y, z, w: 0.5, h: 0.5, soft: true,
  });
};
/** Kaleng cat merah + kuas jatuh (S2, bukti "ordered red") di lantai depan. */
const paintCanFx = (f: number, out: Stage, x: number, y: number, z: number) => {
  void f;
  out.fx.push({
    key: "paintCan", cw: 200, ch: 200,
    draw: (p) => {
      const g = p.g;
      g.fillStyle = "#D32F2F";
      g.beginPath(); g.roundRect(60, 70, 80, 100, 8); g.fill();
      g.strokeStyle = "#241726"; g.lineWidth = 5;
      g.beginPath(); g.roundRect(60, 70, 80, 100, 8); g.stroke();
      g.fillStyle = "#BDBDBD";
      g.beginPath(); g.roundRect(55, 58, 90, 18, 6); g.fill();
      g.strokeStyle = "#241726"; g.lineWidth = 4;
      g.beginPath(); g.roundRect(55, 58, 90, 18, 6); g.stroke();
      // cat merah tumpah
      g.fillStyle = "#D32F2F";
      g.beginPath(); g.ellipse(100, 182, 42, 10, 0, 0, Math.PI * 2); g.fill();
      // kuas jatuh
      g.strokeStyle = "#8D6E63"; g.lineWidth = 8; g.lineCap = "round";
      g.beginPath(); g.moveTo(30, 150); g.lineTo(70, 185); g.stroke();
      g.fillStyle = "#D32F2F";
      g.beginPath(); g.roundRect(62, 178, 26, 14, 4); g.fill();
    },
    x, y, z, w: 0.5, h: 0.5,
  });
};
/** Gelembung udara naik (S9 bawah air). */
const bubbleFx = (f: number, out: Stage, x: number, y: number, z: number, k: number) => {
  const ph = ((f - 1290) * 0.02 + k * 0.37) % 1;
  out.fx.push({
    key: `bubble|${k}|${Math.floor(ph * 4)}`, cw: 100, ch: 100,
    draw: (p) => {
      const g = p.g;
      g.strokeStyle = "rgba(255,255,255,0.9)"; g.lineWidth = 4;
      g.beginPath(); g.arc(50, 50, 26, 0, Math.PI * 2); g.stroke();
      g.fillStyle = "rgba(255,255,255,0.35)";
      g.beginPath(); g.arc(42, 42, 8, 0, Math.PI * 2); g.fill();
    },
    x: x + Math.sin(f * 0.05 + k) * 0.3, y: y + ph * 3.5, z, w: 0.22, h: 0.22, soft: true,
  });
};
/** Ikan kecil (S9 bawah air, berenang pelan melintas). */
const fishFx = (f: number, out: Stage, x: number, y: number, z: number, k: number) => {
  const px = x + Math.sin((f - 1290) * 0.008 + k * 2) * 2.5;
  out.fx.push({
    key: `fish|${k}`, cw: 160, ch: 80,
    draw: (p) => {
      const g = p.g;
      g.fillStyle = "#FFB74D";
      g.beginPath(); g.ellipse(80, 40, 42, 18, 0, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.moveTo(118, 40); g.lineTo(148, 22); g.lineTo(148, 58); g.closePath(); g.fill();
      g.strokeStyle = "#241726"; g.lineWidth = 3;
      g.beginPath(); g.ellipse(80, 40, 42, 18, 0, 0, Math.PI * 2); g.stroke();
      g.fillStyle = "#241726";
      g.beginPath(); g.arc(58, 34, 4, 0, Math.PI * 2); g.fill();
    },
    x: px, y, z, w: 0.5, h: 0.25,
  });
};
/** Buih putih tebal di puncak ombak S7 (Fx di puncak gelombang 3D). */
const foamFx = (f: number, out: Stage, x: number, y: number, z: number) => {
  const ph = Math.sin(f * 0.15) * 0.5 + 0.5;
  out.fx.push({
    key: `foam|${Math.floor(ph * 4)}`, cw: 300, ch: 120,
    draw: (p) => {
      const g = p.g;
      g.fillStyle = "rgba(255,255,255,0.95)";
      for (let i = 0; i < 7; i++) {
        g.beginPath();
        g.arc(30 + i * 40, 70 + Math.sin(i * 1.7) * 12, 22 + (i % 3) * 6, 0, Math.PI * 2);
        g.fill();
      }
    },
    x, y, z, w: 2.4, h: 0.9, soft: true,
  });
};

// ---------------- stage ----------------
export const stage = (id: number, t: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  LNAME = lightAt(f);
  findSun(cam, SUN);
  const cap = captainAt(f), wel = welderAt(f);
  const capHere = captainVisible(f), welHere = welderVisible(f);
  const capExpr = captainExpr(f) as Expr, welExpr = welderExpr(f) as Expr;
  const cast = castFor(id);
  void t; void cap; void wel;
  switch (id) {
    case 1: { // HOOK: LOW CU — CAPTAIN BESAR (60-70%) menunjuk BULB MERAH
      // raksasa; uap keluar dari kepala mulai f15. 3 pekerja di latar jauh.
      if (capHere) captain(cam, t, f, out, capExpr, cap.x, cap.z, cap.y, false, "point", 1);
      steamFx(f, out, 0, 0, 0.5);
      // percikan las pekerja latar (f0-157, 2 titik)
      sparkFx(f, out, -6, 1.6, -4, 1);
      sparkFx(f, out, 5, 2.2, -5, 2);
      for (let k = 0; k < 3; k++) {
        const [x, z] = crowdAt_pos(k);
        sailorCrowd(cam, f, out, k, x, z, "neutral", 0, 0.8);
      }
      break;
    }
    case 2: { // MEDIUM two-shot — bulb UNGU + CAPTAIN marah + WELDER shrug
      // (kaca las terangkat ke dahi); dialog CAPTAIN lip-sync f293-339.
      // FIX (7 Des): kapten -0,7/welder +0,8 (1,5 m) terlalu lebar — keduanya
      // terpotong tepi frame (v3); sekarang -0,45/+0,45 (0,9 m, tengah frame).
      // + z 0/0,2 -> 0,45/0,6: v4 permukaan bulb (z~0,1 di pinggang) DI DEPAN
      // kartu Kapten (z=0) — kaki/torso bawah tertutup ungu; sekarang bulb
      // 0,35 m DI BELAKANG karakter.
      if (capHere) captain(cam, t, f, out, capExpr, -0.45, 0.45, 0, false, "point", 1);
      if (welHere) welder(cam, t, f, out, welExpr, 0.45, 0.6, 0, "shrug", 0.92);
      paintCanFx(f, out, -0.4, 0.05, 1.6);
      for (let k = 0; k < 4; k++) {
        const [x, z] = crowdAt_pos(k + 3);
        sailorCrowd(cam, f, out, k + 3, x, z, k % 2 ? "grin" : "neutral", 0, 0.8);
      }
      break;
    }
    case 3: { // OTS boiler — bahu CAPTAIN (punggung) di foreground, WELDER
      // menyekop ke tungku api 2-sinus; batu bara 90+ bongkah (3D).
      if (capHere) captain(cam, t, f, out, "stern", -31.5, 1.5, 0, true, "idle", 1);
      // FIX (7 Des): welder (-29,-0,5) -> (-29,5,-2,5) — v1 tertutup tumpukan
      // batu bara; sekarang di antara tumpukan dan tungku, menyekop kelihatan.
      if (welHere) welder(cam, t, f, out, "neutral", -29.5, -2.5, 0, "shovel", 0.92);
      // spark tiap sekop masuk tungku (di titik kontak pintu tungku)
      if (shovelAt(f, 348) > 0.85) sparkFx(f, out, -30, 1.0, -5.8, 3);
      break;
    }
    case 4: { // SIDE TRACKING dek fajar — CAPTAIN + WELDER BERJALAN MAJU
      // (+x, 1,2 m/dtk, walk cycle + posisi berpindah); 9 pelaut ramai.
      const cx = walkXAt(f);
      walker(cam, t, f, out, "captain", "stern", cx, 0, 0);
      walker(cam, t, f, out, "welder", "dazed", cx + 1.5, 0.2, 0);
      for (let k = 0; k < DECK_CREW_N; k++) {
        const [x, z] = deckCrewAt_pos(k);
        sailorCrowd(cam, f, out, k, x, z, k % 3 === 0 ? "grin" : "neutral", 0, 0.95);
      }
      break;
    }
    case 5: { // HIGH ANGLE — kursi + meja UTUH masuk api, api membesar;
      // CAPTAIN menunjuk (putus asa), WELDER mengangkat kursi.
      if (capHere) captain(cam, t, f, out, "nervous", 23.3, 0.5, 0, false, "point", 1);
      if (welHere) welder(cam, t, f, out, "neutral", 24.8, 0.3, 0, "idle", 0.92);
      for (let k = 0; k < 6; k++) {
        const [x, z] = deckCrewAt_pos(k);
        sailorCrowd(cam, f, out, k, x + 2, z, "neutral", 0, 0.95);
      }
      break;
    }
    case 6: { // SIDE TRACKING laut — 7 BEBEK mallard berbaris MENYALIP
      // kapal merangkak (3D, posisi dari duckAt); CAPTAIN kecil di dek.
      // FIX (7 Des): yOff 2,2 -> 5,1 (di ATAS dek, v1 di dalam lambung).
      if (capHere) captain(cam, t, f, out, "angry", -2, 30, 5.1, false, "idle", 0.7);
      break;
    }
    case 7: { // LOW ANGLE ombak raksasa — 2 camar DUDUK di puncak (3D,
      // kontak kaki-puncak), 4 camar terbang; CAPTAIN kecil di dek.
      // FIX (7 Des): yOff 2,2 -> 5,1 (di ATAS dek, v1 di dalam lambung).
      if (capHere) captain(cam, t, f, out, "shock", -2, 30, 5.1, false, "point", 0.7);
      foamFx(f, out, 2, waveHeightAt(f) + 0.1, 32);
      break;
    }
    case 8: { // MEDIUM 3/4 boiler — CAPTAIN berkeringat menyekop (side
      // push + shovel Fx), WELDER REBAHAN di tumpukan batu bara (tidur,
      // mata tertutup); dialog WELDER lip-sync f1240-1281.
      if (capHere) {
        // FIX (7 Des): kapten (-31,0,0,5) -> (-30,5,0,1,5) + welder
        // (-27,5,0,5) -> (-29,1,0): v1 kapten terpotong kiri + welder di luar
        // frame kanan + tertutup gundukan; sekarang keduanya muat di frame.
        const pose = shovelAt(f, 1113);
        const so: SideOpts = { mode: "push", expr: capExpr, blink: lidAt(t, 2900, SWAPS_CAPTAIN), talk: 0, pose, hand: [430, 640] };
        const fo: FrontOpts = { mode: "stand", expr: capExpr, blink: lidAt(t, 2900, SWAPS_CAPTAIN), phase: fq(f) / 66.7 + 1.11, talk: 0 };
        out.places.push(person(cam, { i: 2900, o: CAPTAIN_O, okey: "captain" }, -30.5, 0, 1.5, { side: true, mirror: false }, fo, so, undefined, 1));
        blob(out, -30.5, 0, 1.5, 1);
        shovelFx(f, out, -30.5, 0, 1.5, pose);
        if (pose > 0.85) sparkFx(f, out, -30, 1.0, -5.8, 4);
      }
      if (welHere) welder(cam, t, f, out, "smile_closed", -29, 1.0, 0.9, "lie", 1);
      break;
    }
    case 9: { // ORBIT cutaway bawah air — TANPA karakter (disengaja):
      // crest + trough bertemu -> datar; gelembung + ikan kecil.
      for (let k = 0; k < 4; k++) bubbleFx(f, out, 23 + k * 0.8, -3.5, 33 + (k % 2), k);
      for (let k = 0; k < 3; k++) fishFx(f, out, 24, -2.5 + k * 0.9, 34 - k, k);
      break;
    }
    case 10: { // CRANE UP pelabuhan — CAPTAIN + WELDER melambai, 5 pelaut
      // dermaga melambai juga; 8-12 kapal berlabuh (3D).
      // FIX (7 Des): yOff 0 -> 0,7 (berdiri DI ATAS dermaga, atas y=0,7) +
      // z 27 -> 25,5 (ujung utara dermaga) — v3 hanya kepala kelihatan,
      // badan tertutup dinding dermaga.
      if (capHere) captain(cam, t, f, out, "grin", -31, 25.5, 0.7, false, "wave", 1);
      // FIX (7 Des): welder -29,2 -> -29,7 (rapat ke kapten) — v6 f1750
      // welder TERPOTONG tepi kiri saat push-in (1,8 m di kanan kapten =
      // 15,5° > setengah-fov 14,6° di dist 6,5 m); + push-in akhir 6,5 -> 7,5.
      if (welHere) welder(cam, t, f, out, "smile", -29.7, 25.5, 0.7, "wave", 0.92);
      for (let k = 0; k < PIER_CREW_N; k++) {
        const [x, z] = pierCrewAt_pos(k);
        sailorCrowd(cam, f, out, k + 10, x, z, "grin", 0.7, 0.95);
      }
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
