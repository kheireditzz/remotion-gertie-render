// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for
// "What Was In The Sand?" (Video 75, Global, True Toon Tales).
// Tambul (white turban + khaki shirt/shorts + dark skin, the Sudanese
// sergeant-major from Sahara 1943), the captain (black beret + khaki uniform),
// and 7 more khaki soldiers. Cards live on the NOINK layer so the world ink
// pass never outlines their quads.
// KUALITAS REFERENSI — VIDEO MENARA AIR: characters are BIG in frame
// (medium/close-up dominant, 60-70% of frame height); kostum = profesi dalam
// 1 detik (sorban putih = Tambul, baret hitam = kapten, seragam khaki =
// tentara); genggaman BENAR (pedang digenggam, sekop digenggam, tali dipegang,
// kaleng dipegang dua tangan, cangkir dipegang); bentuk SEMPURNA kayak asli +
// bertekstur; aksi realistis kayak orang beneran.
// Walk cycle (skill): kaki +/-15 derajat berlawanan fase, bob 2x frekuensi,
// lengan berlawanan — dan yang berjalan HARUS MAJU (translate), bukan treadmill.
// NARASI BENAR (voice History 130, 270 kata, 69.38 dtk, TOTAL 2082 f, end card
// dari f1985). Shot boundaries di story.ts adalah word-START dari words.json
// (ground truth); cast mengikuti SHOTS story.ts karena itulah yang
// men-dispatch stage(id). Semua posisi + state animasi diimpor dari ./story
// (tambulAt/captainAt/soldierAt, pokeAt/sweepAt/sinkAt/runAt/digAt/rockAt/
// rockY/climbY/dripAt/canY/pourAt/cupsFill/drinkAt, POKE_AT, DIG_POS,
// RUN_START, DRIP_AT, WELL_R, SHAFT_FLOOR).
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, soldier, fxPuff, fxShadow, fxContact,
  Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import {
  FPS, SHOTS, clamp01,
  pokeAt, sweepAt, sinkAt, runAt, digAt, rockAt, rockY, dripAt, canY, pourAt, cupsFill, drinkAt,
  tambulAt, captainAt, soldierAt,
  POKE_PT, DIG_POS, RUN_START, DRIP_AT, SHAFT_FLOOR,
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
  scale?: number; mirror?: boolean; yaw?: number; roll?: number; size?: [number, number, number];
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

// ---------------- outfits (warna = identitas, SAMA dengan film Sahara 1943) ----------------
/** TAMBUL: sorban putih + kemeja khaki + celana pendek khaki + kulit gelap +
 *  kumis — Sgt. Maj. Tambul, Sudan Defence Force (Rex Ingram). Sorban =
 *  hat "turban" (baru di toon.ts folder ini): kubah kain putih + garis
 *  lilitan + ekor kain di sisi. */
export const TAMBUL_O: Outfit = { jacket: "#9a865c", pants: "#7a6c4e", boots: "#4a3426", hat: "turban", cap: "#f2efe4", buttons: "#d9dde0", moustache: "#2a2018", skin: "#8a5a3b", gunbelt: "#4a3426" };
/** KAPTEN: baret hitam + seragam khaki + sabuk kulit — komandan (Joe Gunn /
 *  Halliday). Baret = hat "beret" (baru di toon.ts folder ini): cakram hitam
 *  miring + tangkai kecil. */
export const CAPTAIN_O: Outfit = { jacket: "#8a7a56", pants: "#5f543a", boots: "#2a2018", hat: "beret", cap: "#1a1a1a", buttons: "#d9dde0", skin: "#f5c9a0", gunbelt: "#4a3426" };
/** TENTARA: seragam khaki + topi dinas khaki, tanpa senapan (menggali).
 *  Variasi kulit/kumis dari soldier(v). */
const SOLDIER_O = (v: number): Outfit => soldier(v, {
  jacket: "#9a865c", pants: "#7a6c4e", boots: "#4a3426", hat: "cap", cap: "#9a865c",
  rifle: false, belt: "#f1efe6", buttons: "#d9dde0",
});

/** satu orang berdiri menghadap kamera (front), + bayangan kontak.
 *  Posisi SELALU dari story.ts (*At) — jangan hardcode koordinat di sini. */
const stand = (cam: CamInfo, t: number, f: number, out: Stage, i: number, o: Outfit, okey: string, x: number, z: number, expr: Expr, opts: { prop?: FrontOpts["prop"]; headTilt?: number; look?: number; y?: number } = {}) => {
  void f;
  out.places.push(person(cam, { i, o, okey }, x, opts.y ?? 0, z, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, i, []), prop: opts.prop ?? null, headTilt: opts.headTilt ?? 0, look: opts.look ?? 0, phase: 0 },
    { mode: "march", phase: 0, stride: 1 }));
  blob(out, x, 0, z);
};
const tambul = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, z: number, opts: { headTilt?: number; look?: number; y?: number } = {}) => stand(cam, t, f, out, 7500, TAMBUL_O, "tambul", x, z, expr, opts);
const captain = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, z: number, headTilt = 0) => stand(cam, t, f, out, 7510, CAPTAIN_O, "captain", x, z, expr, { headTilt });
/** satu tentara menghadap kamera; y = bob menggali (bayangan tetap di tanah). */
const soldierStand = (cam: CamInfo, t: number, f: number, out: Stage, k: number, expr: Expr, x: number, z: number, y = 0) => {
  void f;
  out.places.push(person(cam, { i: 7520 + k, o: SOLDIER_O(k), okey: `sold${k}` }, x, y, z, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, 7520 + k, []), phase: 0 }, { mode: "march", phase: 0, stride: 1 }));
  blob(out, x, 0, z);
};

// ---------------- walk cycle (skill): kaki +/-15 derajat berlawanan fase,
// bob 2x frekuensi, lengan berlawanan — dan yang berjalan HARUS MAJU.
// Satu siklus kaki penuh = 2 langkah = 1,6 m (stride 1 = 0,8 m/langkah):
// phase = jarak tempuh / 1,6 % 1. Kecepatan maju = panjang langkah x frekuensi.
const walker = (cam: CamInfo, t: number, f: number, out: Stage, k: number, expr: Expr, x: number, z: number, dx: number, dz: number, dist: number) => {
  const view = viewOf(cam, x, z, dx, dz);
  const phase = (dist / 1.6) % 1;
  out.places.push(person(cam, { i: 7520 + k, o: SOLDIER_O(k), okey: `sold${k}` }, x, 0, z, view,
    { mode: "stand", expr, blink: lidAt(t, 7520 + k, []) },
    { mode: "march", phase, stride: 1 }));
  blob(out, x, 0, z);
};

/** progres 0..1 di dalam satu shot (dari batas SHOTS story.ts) */
const shotU = (f: number, id: number) => {
  const s = SHOTS[id - 1];
  if (!s || s.b <= s.a) return 0;
  return clamp01((f - s.a) / (s.b - s.a));
};

// ---------------- draw functions (Fx cards, Pen API) ----------------
/** drawSword: pedang Tambul — bilah baja + guard emas + grip coklat, TANGAN
 *  MENGGENGGAM grip (jari melingkari, jempol di sisi). Kanvas 240x500.
 *  Ujung pedang di bawah (y=470); kartu diputar mengikuti pokeAt. */
const drawSword = (p: Pen) => {
  // bilah: dari guard (y=180) ke ujung (y=470), sedikit meruncing
  p.poly([[104, 180], [136, 180], [128, 440], [120, 470], [112, 440]], "#c9ccd2", 4);
  p.stroke([[120, 190], [120, 450]], 5, "#e8eaee"); // kilau bilah
  p.stroke([[110, 200], [110, 430]], 3, "#8a8a96"); // bayangan bilah
  // guard emas + grip coklat
  p.poly([[84, 168], [156, 168], [156, 184], [84, 184]], "#d9a441", 4);
  p.poly([[108, 120], [132, 120], [132, 170], [108, 170]], "#5a3b22", 4);
  p.stroke([[112, 130], [112, 160]], 3, "#8a6a3a");
  p.stroke([[128, 130], [128, 160]], 3, "#8a6a3a");
  // TANGAN MENGGENGGAM grip: telapak + 3 jari melingkari + jempol
  p.ell(120, 146, 30, 26, "#8a5a3b", 4);
  for (let i = 0; i < 3; i++) {
    const fy = 128 + i * 16;
    p.stroke([[96, fy], [120, fy + 3], [144, fy]], 11, "#8a5a3b");
    p.stroke([[96, fy - 4], [120, fy - 1], [144, fy - 4]], 3, "#6a4226");
  }
  p.stroke([[148, 132], [154, 168]], 10, "#8a5a3b"); // jempol di sisi grip
  // lengan khaki masuk dari atas
  p.stroke([[120, 60], [120, 118]], 44, "#8a7a52");
  p.stroke([[120, 60], [120, 118]], 48, "#6a5f45");
};
/** drawSandSpray: semburan pasir saat sepatu menyapu (S2) — busur pasir
 *  + butir-butir. Kanvas 400x300. u 0..1 = sapuan berjalan. */
const drawSandSpray = (u: number) => (p: Pen) => {
  const x0 = 60 + u * 220;
  p.stroke([[40, 260], [x0, 240], [x0 + 60, 200]], 22, "#d8c49a");
  p.stroke([[40, 262], [x0, 244], [x0 + 60, 206]], 10, "#c9b183");
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI, r = 40 + (i % 4) * 22;
    p.dot(x0 + 40 + r * Math.cos(a), 230 - r * Math.sin(a) * 0.7, 4 + (i % 3), "#e0cfa8");
  }
};
/** drawSinkhole: cincin gelap + retakan pasir runtuh (S3) — kartu DATAR di
 *  tanah (flat=true). Kanvas 500x500. u 0..1 = lubang membuka. */
const drawSinkhole = (u: number) => (p: Pen) => {
  const r = 60 + u * 130;
  // retakan menjalar dari tengah
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.3;
    p.stroke([[250, 250], [250 + r * 0.8 * Math.cos(a), 250 + r * 0.8 * Math.sin(a)]], 6, "#8a7a52");
  }
  // cincin gelap (bayangan lubang) + tepi pasir runtuh
  p.ell(250, 250, r, r * 0.82, "#5a4632", 0);
  p.ell(250, 250, r * 0.82, r * 0.66, "#3a2c1e", 0);
  p.stroke([[250 - r, 250], [250 - r * 0.7, 250 - r * 0.3], [250, 250 - r * 0.45]], 8, "#c9b183");
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    p.dot(250 + r * Math.cos(a), 250 + r * 0.82 * Math.sin(a), 5, "#e0cfa8");
  }
};
/** drawShovel: sekop — gagang kayu + bilah baja, miring seperti sedang
 *  menggali. Kanvas 200x420. */
const drawShovel = (p: Pen) => {
  // gagang kayu diagonal
  p.stroke([[150, 20], [80, 300]], 16, "#a8724a");
  p.stroke([[150, 20], [80, 300]], 10, "#c08a5e");
  // pegangan T di atas
  p.stroke([[120, 20], [180, 20]], 14, "#8a5a34");
  // bilah baja di bawah
  p.poly([[80, 300], [130, 300], [142, 380], [105, 410], [68, 380]], "#8d949c", 5);
  p.stroke([[105, 310], [105, 395]], 5, "#c9ccd2"); // kilau bilah
  p.stroke([[80, 300], [130, 300]], 4, "#5a5a62"); // tepi atas bilah
};
/** drawStone: batu kecil abu-abu (tangan kapten / jatuh ke sumur).
 *  Kanvas 120x120. */
const drawStone = (p: Pen) => {
  p.poly([[30, 40], [60, 22], [92, 36], [96, 70], [70, 94], [36, 86], [22, 62]], "#8a8578", 4);
  p.poly([[30, 40], [60, 22], [92, 36], [60, 58]], "#a39c8c", 0);
  p.dot(52, 48, 5, "#6a6455");
  p.dot(74, 66, 4, "#6a6455");
};
/** drawDrip: SATU tetesan air biru jatuh. u 0..1 = posisi jatuh (0 = baru
 *  lepas dari batu, 1 = menyentuh kaleng/tangan + cipratan). Kanvas 200x400. */
const drawDrip = (u: number) => (p: Pen) => {
  const y = 30 + u * 300;
  p.poly([[100, y - 34], [116, y + 6], [84, y + 6]], "#3a8ac9", 4);
  p.ell(100, y + 6, 16, 18, "#3a8ac9", 4);
  p.ell(94, y - 2, 5, 8, "#bfe3ff", 0); // kilau
  if (u > 0.9) {
    p.ell(100, 380, 46, 10, "#3a8ac9", 3);
    for (const [sx, sy, r] of [[66, 364, 5], [134, 362, 6], [100, 352, 5]] as const) p.dot(sx, sy, r, "#7ab8e8");
  }
};
/** drawTinCan: kaleng tua — silinder baja berkarat + rim + air biru di dalam
 *  (fill 0..1). Kanvas 200x300. */
const drawTinCan = (fill: number) => (p: Pen) => {
  // badan kaleng
  p.poly([[50, 60], [150, 60], [150, 260], [50, 260]], "#9aa0a8", 5);
  p.stroke([[60, 80], [140, 80]], 5, "#c9ccd2"); // kilau
  p.stroke([[60, 240], [140, 240]], 4, "#6a6e76"); // bayangan bawah
  // karat: bercak coklat
  for (const [bx, by, r] of [[70, 120, 12], [120, 170, 15], [90, 210, 10], [135, 110, 8]] as const) p.dot(bx, by, r, "#8a5a34");
  // rim atas + air biru di dalam
  p.ell(100, 60, 52, 14, "#7a7e86", 4);
  if (fill > 0.02) {
    p.ell(100, 62, 44, 10, "#3a8ac9", 0);
    p.ell(100, 62, 44, 10, "#7ab8e8", 0);
  }
  // label sobek (sisa kertas krem) + stensil "WATER" — resep Ricks: teks di
  // hero object HARUS terbaca; kaleng dapat close-up khusus di S13.
  p.poly([[56, 130], [144, 130], [144, 190], [56, 190]], "#e8ddc0", 3);
  p.g.save();
  p.g.font = "bold 20px sans-serif";
  p.g.fillStyle = "#3a2e22";
  p.g.textAlign = "center";
  p.g.textBaseline = "middle";
  p.g.fillText("WATER", 100, 162);
  p.g.restore();
};
/** drawCup: cangkir logam dengan air (fill 0..1). Kanvas 160x200. */
const drawCup = (fill: number) => (p: Pen) => {
  p.poly([[40, 60], [120, 60], [112, 170], [48, 170]], "#a8adb5", 4);
  p.stroke([[50, 70], [110, 70]], 4, "#d5d8dd");
  p.ell(80, 60, 42, 12, "#8a8e96", 4);
  if (fill > 0.02) p.ell(80, 62, 34, 8, "#3a8ac9", 0);
  // gagang cangkir
  p.arc(122, 115, 22, 26, 270, 90, 8, "#8a8e96");
};
/** drawPourStream: aliran air biru kaleng-ke-kaleng (S12b). Kanvas 200x400.
 *  QA still S12: aliran lama terlalu tipis/pendek (stroke 20, len 190 di
 *  tengah pulse) — tidak kelihatan di high angle. Ditebalkan + dipanjangkan
 *  + cipratan lebih awal supaya terbaca dari 7 m. */
const drawPourStream = (amt: number) => (p: Pen) => {
  const len = 60 + amt * 340;
  const pts: [number, number][] = [];
  for (let i = 0; i <= 12; i++) {
    const y = 10 + (len * i) / 12;
    pts.push([100 + 6 * Math.sin(i * 1.1), y]);
  }
  p.stroke(pts, 36, "#3a8ac9");
  p.stroke(pts, 18, "#7ab8e8");
  if (amt > 0.55) {
    p.ell(100, 385, 56, 12, "#3a8ac9", 3);
    for (const [sx, sy, r] of [[66, 372, 5], [134, 370, 6], [100, 362, 5]] as const) p.dot(sx, sy, r, "#7ab8e8");
  }
};
/** drawWetPatch: bercak basah di dinding sumur — blob gelap tak beraturan +
 *  kilau biru + streak air mengalir ke bawah. Kanvas 300x400. Satu kartu
 *  (bukan mesh 3D) supaya warnanya persis seperti digambar. */
const drawWetPatch = (p: Pen) => {
  // blob gelap (area basah) — dua lapis supaya tepinya tidak rata
  p.poly([[70, 40], [230, 30], [272, 120], [258, 220], [278, 300], [200, 372], [95, 360], [32, 280], [48, 150]], "#241a12", 0);
  p.poly([[95, 90], [205, 80], [238, 180], [218, 280], [120, 300], [72, 200]], "#160f08", 0);
  // kilau biru (air) di tengah-atas + titik putih
  p.ell(150, 130, 34, 52, "#bfe3ff", 0);
  p.ell(138, 112, 10, 18, "#ffffff", 0);
  // streak air mengalir ke bawah dari kilau
  p.stroke([[150, 180], [150, 382]], 12, "#3a8ac9");
  p.stroke([[150, 180], [150, 382]], 5, "#7ab8e8");
};
/** drawLightBeam: seberkas cahaya dari atas sumur (S8b-S11, soft) — gradien
 *  putih terang di atas memudar ke bawah. Kanvas 200x600. */
const drawLightBeam = (p: Pen) => {
  for (let i = 0; i < 12; i++) {
    const y0 = (i / 12) * 600, a = 0.55 * (1 - i / 12);
    p.poly([[70, y0], [130, y0], [130, y0 + 52], [70, y0 + 52]], `rgba(255,244,214,${a.toFixed(2)})`, 0);
  }
  for (let i = 0; i < 8; i++) p.dot(100 + (i % 2 ? 14 : -14), 60 + i * 60, 3, "rgba(255,255,255,0.8)");
};
/** drawHandCatch: tangan menadah — telapak terbuka + jari, dari bawah.
 *  Kanvas 300x200 (macro S10). */
const drawHandCatch = (p: Pen) => {
  // telapak (elips) + 4 jari melengkung ke atas
  p.ell(150, 130, 78, 52, "#8a5a3b", 5);
  for (let i = 0; i < 4; i++) {
    const x = 96 + i * 36;
    p.stroke([[x, 110], [x - 4, 62], [x + 4, 30]], 16, "#8a5a3b");
    p.stroke([[x, 108], [x - 4, 64]], 4, "#6a4226");
  }
  // jempol di sisi
  p.stroke([[76, 120], [44, 84]], 18, "#8a5a3b");
  // pergelangan + lengan khaki dari bawah
  p.stroke([[150, 176], [150, 200]], 52, "#8a7a52");
};

// ---------------- stage ----------------
export const stage = (id: number, t: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1];
  if (!s) return out;
  LNAME = s.light;
  findSun(cam, SUN);
  switch (id) {
    case 1: {
      // S1 HOOK (0-135): Tambul BESAR menusuk pasir dengan pedang, low angle.
      // Pedang Fx di tangan kanan (ujung menusuk pasir, pokeAt); semburan
      // pasir kecil tiap tusukan.
      const w = tambulAt(f);
      const poke = pokeAt(f);
      tambul(cam, t, f, out, "neutral", w.x, w.z);
      // pedang DI TANGAN KANAN (QA still S1: pedang kecil + melayang di kiri —
      // kartu dibesarkan + ditempel ke tangan, rotasi dikurangi).
      out.fx.push({ key: "sword1", cw: 240, ch: 500, draw: drawSword,
        x: w.x - 0.28, y: 0.85, z: w.z - 0.28, w: 0.3, h: 0.62, rot: -0.15 - poke * 0.1 });
      if (poke > 0.4) {
        out.fx.push({ key: `pokeDust${Math.round(poke * 10)}`, cw: 200, ch: 200, draw: (p) => fxPuff(p, poke),
          x: POKE_PT[0], y: 0.25, z: POKE_PT[1], w: 0.5, h: 0.5, soft: true });
      }
      break;
    }
    case 2: {
      // S2 SWEEP (135-216): side tracking — pedang rendah + sepatu menyapu
      // pasir; semburan pasir mengikuti sapuan (sweepAt).
      const w = tambulAt(f);
      const sw = sweepAt(f);
      tambul(cam, t, f, out, "neutral", w.x, w.z);
      out.fx.push({ key: "sword2", cw: 240, ch: 500, draw: drawSword,
        x: w.x - 0.28, y: 0.7, z: w.z - 0.28, w: 0.3, h: 0.62, rot: -0.6 });
      out.fx.push({ key: `sweep${Math.round(sw * 20)}`, cw: 400, ch: 300, draw: drawSandSpray(sw),
        x: POKE_PT[0] - 0.2 + sw * 0.5, y: 0.3, z: POKE_PT[1], w: 1.0, h: 0.75 });
      break;
    }
    case 3: {
      // S3 SINK (216-320): top-down — Tambul mundur kaget di tepi lubang;
      // cincin gelap + retakan membesar (sinkAt) + debu runtuh.
      const w = tambulAt(f);
      const sk = sinkAt(f);
      tambul(cam, t, f, out, "shock", 2.9, 4.2);
      void w;
      if (sk > 0.02) {
        const R = 0.6 + sk * 1.6;
        out.fx.push({ key: `sink${Math.round(sk * 20)}`, cw: 500, ch: 500, draw: drawSinkhole(sk),
          x: POKE_PT[0], y: 0.03, z: POKE_PT[1], w: R * 2, h: R * 2, flat: true });
        out.fx.push({ key: `sinkDust${Math.round(sk * 12)}`, cw: 300, ch: 300, draw: (p) => fxPuff(p, sk),
          x: POKE_PT[0], y: 0.4, z: POKE_PT[1], w: 1.4, h: 1.4, soft: true });
      }
      break;
    }
    case 4: {
      // S4 SHOUT (320-402): OTS — Tambul berteriak (depan), kapten di belakang
      // bahunya (FG manusia); 8 tentara LARI masuk dari r=10 m (walker, maju
      // beneran: phase = jarak/1,6).
      const w = tambulAt(f), c = captainAt(f);
      tambul(cam, t, f, out, "shock", w.x, w.z, { headTilt: -0.12 });
      captain(cam, t, f, out, "shock", c.x, c.z);
      for (let k = 0; k < 8; k++) {
        const st = soldierAt(k, f);
        // arah lari = dari posisi start ke posisi gali (konstan per tentara)
        const dx = DIG_POS[k][0] - RUN_START[k][0], dz = DIG_POS[k][1] - RUN_START[k][1];
        const dl = Math.hypot(dx, dz) || 1;
        const dist = runAt(f) * dl; // jarak tempuh sejauh ini (phase = dist/1,6)
        walker(cam, t, f, out, k, "stern", st.x, st.z, dx / dl, dz / dl, dist);
      }
      break;
    }
    case 5: {
      // S5 DIG (402-507): orbit — 9 tentara menggali; Tambul mengawasi di
      // bibir sumur; tiap penggali bob + sekop Fx + semburan pasir.
      const w = tambulAt(f);
      tambul(cam, t, f, out, "stern", 2.2, 2.4);
      void w;
      for (let k = 0; k < 8; k++) {
        const st = soldierAt(k, f);
        const ph = digAt(f);
        const bob = Math.abs(Math.sin(ph * Math.PI)) * 0.05;
        soldierStand(cam, t, f, out, k, "stern", st.x, st.z, bob);
        // sekop di depan penggali, ikut bob; pasir beterbangan tiap pukulan
        out.fx.push({ key: `shovel${k}`, cw: 200, ch: 420, draw: drawShovel,
          x: st.x + 0.25, y: 0.55 - bob * 0.5, z: st.z + 0.25, w: 0.24, h: 0.5, rot: 0.25 + Math.sin(ph * Math.PI) * 0.2 });
        if (ph > 0.6) {
          out.fx.push({ key: `digPuff${k}`, cw: 200, ch: 200, draw: (p) => fxPuff(p, ph),
            x: st.x + 0.4, y: 0.3, z: st.z + 0.4, w: 0.5, h: 0.5, soft: true });
        }
      }
      break;
    }
    case 6: {
      // S6 EMPTY (507-576): high angle — Tambul + kapten + 2 tentara menatap
      // ke dalam sumur kosong dari bibirnya.
      const w = tambulAt(f), c = captainAt(f);
      tambul(cam, t, f, out, "nervous", 1.6, 1.8);
      captain(cam, t, f, out, "nervous", c.x, c.z);
      void w;
      for (let k = 0; k < 2; k++) {
        const st = soldierAt(k, f);
        soldierStand(cam, t, f, out, k, "nervous", st.x * 0.9, st.z * 0.9);
      }
      break;
    }
    case 7: {
      // S7 STONE (576-741): kapten ambil batu (576-644) -> lempar (645-677,
      // batu jatuh bebas) -> thud + debu di dasar (678) -> wajah kapten (678+).
      const c = captainAt(f);
      const mode = f < 645 ? "pickup" : f < 678 ? "throw" : "look";
      void mode;
      captain(cam, t, f, out, f < 678 ? "stern" : "nervous", c.x, c.z);
      tambul(cam, t, f, out, "nervous", 2.2, -0.6);
      if (f < 645) {
        // batu di tangan kapten yang terangkat
        out.fx.push({ key: "stoneHand", cw: 120, ch: 120, draw: drawStone,
          x: c.x + 0.3, y: 1.25, z: c.z + 0.2, w: 0.14, h: 0.14 });
      } else if (rockAt(f) === 1) {
        // batu jatuh bebas di dalam sumur (rockY)
        out.fx.push({ key: `stoneFall${f}`, cw: 120, ch: 120, draw: drawStone,
          x: 0.15, y: rockY(f), z: 0.1, w: 0.14, h: 0.14 });
      } else {
        // debu thud di dasar sumur (terlihat dari atas) + batu diam
        out.fx.push({ key: "stoneRest", cw: 120, ch: 120, draw: drawStone,
          x: 0.15, y: SHAFT_FLOOR + 0.15, z: 0.1, w: 0.14, h: 0.14 });
        const dt = Math.min(1, (f - 678) / 24);
        if (dt < 1) {
          out.fx.push({ key: `thudDust${Math.round(dt * 10)}`, cw: 240, ch: 240, draw: (p) => fxPuff(p, 1 - dt),
            x: 0.15, y: SHAFT_FLOOR + 0.4, z: 0.1, w: 0.8, h: 0.8, soft: true });
        }
      }
      for (let k = 0; k < 2; k++) {
        const st = soldierAt(k, f);
        soldierStand(cam, t, f, out, k, "nervous", st.x * 0.9, st.z * 0.9);
      }
      break;
    }
    case 8: {
      // S8 CLIMB (741-938): S8a wide — kapten memerintah, Tambul di bibir
      // sumur bersiap; S8b crane down — Tambul menuruni tali (climbY), tali
      // Fx di depan dadanya (genggaman), seberkas cahaya dari atas.
      const c = captainAt(f);
      if (f < 851) {
        captain(cam, t, f, out, "stern", c.x, c.z);
        tambul(cam, t, f, out, "stern", 0, 0.2);
        for (let k = 0; k < 3; k++) {
          const st = soldierAt(k, f);
          soldierStand(cam, t, f, out, k, "stern", st.x * 0.9, st.z * 0.9);
        }
      } else {
        const w = tambulAt(f);
        // Tambul di dalam sumur, menuruni tali — front view + tali di depan
        // dada (kartu vertikal, genggaman terbaca) + cahaya dari atas.
        tambul(cam, t, f, out, "stern", -0.3, 0.2, { y: w.y });
        out.fx.push({ key: "ropeClimb", cw: 60, ch: 600, draw: (p) => p.stroke([[30, 0], [30, 600]], 10, "#8a6a3a"),
          x: 0, y: w.y + 1.6, z: 0.05, w: 0.07, h: 2.4 });
        out.fx.push({ key: "beam8", cw: 200, ch: 600, draw: drawLightBeam,
          x: 0, y: -2.5, z: 0, w: 0.9, h: 6.0, soft: true });
      }
      break;
    }
    case 9: {
      // S9 BOTTOM (938-1116): dasar sumur — Tambul menatap dinding (S9a),
      // lalu menunjuk bercak basah di dinding timur (S9b, f1011+).
      const w = tambulAt(f);
      tambul(cam, t, f, out, f < 1011 ? "nervous" : "shock", 0, 0.2, { y: w.y, headTilt: f >= 1011 ? 0.1 : 0 });
      out.fx.push({ key: "beam9", cw: 200, ch: 600, draw: drawLightBeam,
        x: 0, y: -2.5, z: 0, w: 0.9, h: 6.0, soft: true });
      if (f >= 1011) {
        // Bercak basah = SATU kartu Fx (blob gelap + kilau + streak), BUKAN
        // mesh 3D: shader twoTone mengangkat semua area berbayang (uShadeLift)
        // sehingga mesh gelap #1e150c tetap jadi coklat medium — tidak kontras.
        // Kartu basic menampilkan warna persis seperti digambar. (Mesh patch
        // di build.ts sudah dihapus.)
        out.fx.push({ key: "wetPatch", cw: 300, ch: 400, draw: drawWetPatch,
          x: DRIP_AT[0] - 0.06, y: DRIP_AT[1], z: DRIP_AT[2], w: 0.55, h: 0.7 });
      }
      break;
    }
    case 10: {
      // S10 DRIP (1116-1187): MACRO — tetesan jatuh dari batu + tangan
      // Tambul menadah di bawahnya. Tanpa badan (macro).
      const dr = dripAt(f);
      // QA still S10: kartu tetesan 0,45 m terlalu tinggi (tetesan di tepi
      // atas frame, tidak kelihatan) — pusat kartu di -5,5 m (tetesan jatuh
      // -5,3 -> -5,65) + tangan dibesarkan + digeser ke tengah.
      out.fx.push({ key: `drip${Math.round(dr * 24)}`, cw: 200, ch: 400, draw: drawDrip(dr),
        x: DRIP_AT[0] - 0.12, y: DRIP_AT[1] - 0.2, z: DRIP_AT[2], w: 0.3, h: 0.6 });
      out.fx.push({ key: "handCatch", cw: 300, ch: 200, draw: drawHandCatch,
        x: 0.85, y: SHAFT_FLOOR + 0.6, z: 0.05, w: 0.5, h: 0.34 });
      break;
    }
    case 11: {
      // S11 CAN (1187-1335): worms-eye — kaleng tua di tali di bawah tetesan
      // (canY), Tambul menadah kaleng; tetesan jatuh ke kaleng; cahaya atas.
      const w = tambulAt(f);
      tambul(cam, t, f, out, "relief", 0, 0.2, { y: w.y });
      const dr = dripAt(f);
      out.fx.push({ key: `can11`, cw: 200, ch: 300, draw: drawTinCan(0.15),
        x: 0, y: canY(f), z: 0, w: 0.24, h: 0.36 });
      out.fx.push({ key: `drip11_${Math.round(dr * 24)}`, cw: 200, ch: 400, draw: drawDrip(dr),
        x: DRIP_AT[0] - 0.12, y: DRIP_AT[1] + 0.25, z: DRIP_AT[2], w: 0.3, h: 0.6 });
      out.fx.push({ key: "beam11", cw: 200, ch: 600, draw: drawLightBeam,
        x: 0, y: -2.5, z: 0, w: 0.9, h: 6.0, soft: true });
      break;
    }
    case 12: {
      // S12 CANS (1335-1547): high angle — S12a: tim mengoper kaleng di bibir
      // sumur; S12b (f1421+): tuang kaleng ke kaleng + cangkir terisi.
      const c = captainAt(f);
      captain(cam, t, f, out, "neutral", c.x, c.z);
      tambul(cam, t, f, out, "neutral", 1.8, 1.6);
      for (let k = 0; k < 4; k++) {
        const st = soldierAt(k, f);
        soldierStand(cam, t, f, out, k, "neutral", st.x * 0.9, st.z * 0.9);
      }
      // kaleng-kaleng di bibir sumur (isi bertambah) + aliran tuang S12b.
      // Kaleng penuang miring (rot -0,3) saat menuang — gestur tuang terbaca.
      out.fx.push({ key: `cans12a`, cw: 200, ch: 300, draw: drawTinCan(cupsFill(f)),
        x: -0.9, y: 0.75, z: 1.2, w: 0.24, h: 0.36, rot: f >= 1421 ? -0.3 : 0 });
      out.fx.push({ key: `cans12b`, cw: 200, ch: 300, draw: drawTinCan(Math.max(0, cupsFill(f) - 0.3)),
        x: -1.3, y: 0.75, z: 0.6, w: 0.24, h: 0.36 });
      if (f >= 1421) {
        const pr = pourAt(f);
        out.fx.push({ key: `pour12_${Math.round(pr * 16)}`, cw: 200, ch: 400, draw: drawPourStream(pr),
          x: -1.1, y: 0.95, z: 0.9, w: 0.36, h: 0.75 });
      }
      break;
    }
    case 13: {
      // S13 RAISE (1547-1723): SIGNATURE crane up — kaleng naik (canY) dari
      // gelap ke terang; Tambul + kapten + 2 tentara menatap hati-hati dari
      // bibir sumur; tali tegang.
      const c = captainAt(f);
      captain(cam, t, f, out, "nervous", c.x, c.z);
      tambul(cam, t, f, out, "nervous", 1.8, 1.6);
      for (let k = 0; k < 2; k++) {
        const st = soldierAt(k, f);
        soldierStand(cam, t, f, out, k, "nervous", st.x * 0.9, st.z * 0.9);
      }
      out.fx.push({ key: `can13`, cw: 200, ch: 300, draw: drawTinCan(cupsFill(f)),
        x: 0, y: canY(f), z: 0, w: 0.24, h: 0.36 });
      break;
    }
    case 14: {
      // S14 ORDER (1723-1831): S14a OTS — kapten memerintah, tim mendengar;
      // S14b (f1776+) close-up dua cangkir terisi di tangan kapten.
      const c = captainAt(f);
      if (f < 1776) {
        captain(cam, t, f, out, "stern", c.x, c.z);
        tambul(cam, t, f, out, "stern", 1.8, 1.6);
        for (let k = 0; k < 4; k++) {
          const st = soldierAt(k, f);
          soldierStand(cam, t, f, out, k, "stern", st.x * 0.9, st.z * 0.9);
        }
      } else {
        // QA still S14b: kamera 1,15 m = close-up ekstrem (wajah memenuhi
        // frame, cangkir menempel di dada) — kamera ditarik ke 2,0 m +
        // lookY 1,1 (kepala + tangan + cangkir muat); cangkir PINDAH ke
        // tangan kapten (±0,3 m, y 0,95), bukan di tengah dada.
        captain(cam, t, f, out, "stern", c.x, c.z);
        out.fx.push({ key: "cups14a", cw: 160, ch: 200, draw: drawCup(1),
          x: c.x - 0.3, y: 0.95, z: c.z + 0.3, w: 0.2, h: 0.25 });
        out.fx.push({ key: "cups14b", cw: 160, ch: 200, draw: drawCup(1),
          x: c.x + 0.3, y: 0.95, z: c.z + 0.3, w: 0.2, h: 0.25 });
      }
      break;
    }
    case 15: {
      // S15 DRINK (1831-2082): slow push-in — Tambul minum, mata terpejam,
      // lega (drinkAt: cangkir ke mulut); 3 tentara + kapten minum di BG.
      const w = tambulAt(f);
      const dr = drinkAt(f);
      tambul(cam, t, f, out, dr > 0.6 ? "relief" : "neutral", w.x, w.z, { headTilt: dr > 0.6 ? -0.08 : 0 });
      if (dr > 0.05) {
        out.fx.push({ key: `cup15_${Math.round(dr * 16)}`, cw: 160, ch: 200, draw: drawCup(0.9),
          x: w.x + 0.12, y: 1.15 + dr * 0.25, z: w.z + 0.35, w: 0.2, h: 0.25 });
      }
      const c = captainAt(f);
      captain(cam, t, f, out, "relief", c.x, c.z);
      for (let k = 0; k < 3; k++) {
        const st = soldierAt(k, f);
        soldierStand(cam, t, f, out, k, "relief", st.x * 0.9 + 0.5, st.z * 0.9 - 0.8);
        if (dr > 0.05) {
          out.fx.push({ key: `cup15b${k}`, cw: 160, ch: 200, draw: drawCup(0.9),
            x: st.x * 0.9 + 0.62, y: 1.15 + dr * 0.25, z: st.z * 0.9 - 0.45, w: 0.18, h: 0.22 });
        }
      }
      break;
    }
    default:
      break;
  }
  return out;
};

export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
