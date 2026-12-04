// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for
// Self-Healing Concrete (Video 74, Global, True Toon Tales).
// The worker (yellow helmet + green overalls), the mayor (black top hat +
// blue tailcoat + red sash), the repairman/scientist (brown hat + red checked
// shirt + BIG moustache), the woman with the newspaper (big black afro +
// yellow top + blue skirt), and the orange cat. Cards live on the NOINK layer
// so the world ink pass never outlines their quads.
// KUALITAS REFERENSI — VIDEO MENARA AIR: characters are BIG in frame
// (medium/close-up dominant, 60-70% of frame height); kostum = profesi dalam
// 1 detik; genggaman BENAR (jari melingkari gagang — ember, kapur, bor);
// bentuk SEMPURNA kayak asli + bertekstur; aksi realistis kayak orang beneran
// (cara menuang ember, cara melingkari kapur, cara mengebor, cara mengetuk).
// Walk cycle (skill): kaki +/-15 derajat berlawanan fase, bob 2x frekuensi,
// lengan berlawanan — dan yang berjalan HARUS MAJU (translate), bukan treadmill.
// NARASI BENAR (voice History, 220 kata, 57,76 dtk, TOTAL 1733 f, end card
// dari f1662) — versi Jonkers: pekerja menuang bakteri -> tidur di dinding
// -> menara bocor -> kapur -> bor -> bakteri bangun -> batu kapur tumbuh ->
// menara sembuh -> ketukan kering -> CTA. Shot boundaries di story.ts adalah
// word-END dari words.json (ground truth); angka nominal SCRIPT.md (S1 0-120,
// S2 120-300, dst.) adalah pembulatan — cast mengikuti SHOTS story.ts karena
// itulah yang men-dispatch stage(id). Semua posisi + state animasi diimpor
// dari ./story (workerAt/mayorAt/repairmanAt/womanAt/catAt, pourAt/dripAt/
// chalkAt/drillAt/waterJetAt/bacteriaAt/limestoneAt/knockAt, CHALK_CIRCLES,
// DRIP_AT, MIXER, BENCH, PUMP, CAT_AT). Pengecualian: lihat catatan QA di S3,
// S6, S10, S11 di bawah.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, townsfolk, fxBurst, fxPuff, fxShadow, fxContact, fxRing, fxSplash,
  Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import {
  FPS, SHOTS, smooth, clamp01,
  pourAt, dripAt, chalkAt, drillAt, waterJetAt, bacteriaAt, limestoneAt, knockAt,
  workerAt, mayorAt, repairmanAt, womanAt, catAt,
  MIXER, CHALK_CIRCLES, DRIP_AT,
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

// ---------------- outfits (warna = identitas, SAMA dengan referensi) ----------------
/** PEKERJA: helm kuning + overall hijau + kemeja putih, senyum, ember di tangan.
 *  toon.ts tidak punya jenis topi "helmet" — helm digambar lewat hat "cap"
 *  (dome kuning + brim); rompi putih = kemeja putih di balik overall. */
const WORKER_O: Outfit = { jacket: "#3d8a44", pants: "#2f6b34", boots: "#4a3426", hat: "cap", cap: "#f2c230", buttons: "#d8d8d8", skin: "#ffe2c2", vest: "#f1efe6", gunbelt: "#4a3426" };
/** WALI KOTA: topi tinggi hitam + jas biru tailcoat + selempang merah +
 *  sarung tangan putih + kumis tipis. Tophat toon.ts selalu hitam dengan pita
 *  mengikuti warna jacket (jadi pita biru gelap); identitas merah dibawa
 *  sash. Sarung tangan putih tidak ada field-nya di Outfit — tangan tetap
 *  kulit di toon.ts (keterbatasan rig, bukan bug staging). */
const MAYOR_O: Outfit = { jacket: "#2f4a8a", pants: "#2a2f45", boots: "#1a1a1a", hat: "tophat", buttons: "#e8c45a", sash: "#c8352c", moustache: "#4a3426", skin: "#f5c9a0", vest: "#f1efe6" };
/** TUKANG REPAIR (ilmuwan): topi coklat + kemeja kotak merah + kumis BESAR,
 *  bor + kapur. Kotak-kotak tidak bisa digambar via Outfit (warna flat) —
 *  kemeja merah + kumis besar (build "stout" = kumis digambar lebih tebal)
 *  + topi coklat yang membedakan. */
const REPAIR_O: Outfit = { jacket: "#b03a2e", pants: "#3b3f52", boots: "#4a3426", hat: "cowboy", cap: "#8a5a34", buttons: "#5a3b22", moustache: "#2a2018", skin: "#ecd0b6", vest: "#e8ddc0", build: "stout" };
/** WANITA: afro hitam besar + atasan kuning + rok biru, koran di tangan
 *  (prop "paper" dari toon.ts). Afro = hat "hair" hitam; rok = dress biru. */
const WOMAN_O: Outfit = { jacket: "#f2c230", pants: "#3b3f52", boots: "#4a3426", hat: "hair", hair: "#1a1210", dress: "#3f6fb5", skin: "#c99067", buttons: "#d8a03a" };

/** satu orang berdiri menghadap kamera (front), + bayangan kontak.
 *  Posisi SELALU dari story.ts (*At) — jangan hardcode koordinat di sini. */
const stand = (cam: CamInfo, t: number, f: number, out: Stage, i: number, o: Outfit, okey: string, x: number, z: number, expr: Expr, opts: { prop?: FrontOpts["prop"]; headTilt?: number; look?: number } = {}) => {
  void f;
  out.places.push(person(cam, { i, o, okey }, x, 0, z, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, i, []), prop: opts.prop ?? null, headTilt: opts.headTilt ?? 0, look: opts.look ?? 0, phase: 0 },
    { mode: "march", phase: 0, stride: 1 }));
  blob(out, x, 0, z);
};
const worker = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, z: number, opts: { prop?: FrontOpts["prop"]; headTilt?: number; look?: number } = {}) => stand(cam, t, f, out, 7400, WORKER_O, "worker", x, z, expr, opts);
const mayor = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, z: number, headTilt = 0) => stand(cam, t, f, out, 7410, MAYOR_O, "mayor", x, z, expr, { headTilt });
const repairman = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, z: number, opts: { prop?: FrontOpts["prop"]; headTilt?: number; look?: number } = {}) => stand(cam, t, f, out, 7420, REPAIR_O, "repair", x, z, expr, opts);
const woman = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, z: number) => stand(cam, t, f, out, 7430, WOMAN_O, "woman", x, z, expr, { prop: "paper" });
/** satu penonton latar, front-facing */
const onlooker = (cam: CamInfo, t: number, f: number, out: Stage, k: number, x: number, z: number, expr: Expr, wave = 0, headTilt = 0) => {
  const i = 7440 + k;
  out.places.push(person(cam, { i, o: townsfolk(10 + k), okey: `town${k}` }, x, 0, z, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, i, []), wave, headTilt }, {}));
  blob(out, x, 0, z);
};

// ---------------- walk cycle (skill): kaki +/-15 derajat berlawanan fase,
// bob 2x frekuensi, lengan berlawanan — dan yang berjalan HARUS MAJU.
// Perpindahan karakter di video ini terjadi LEWAT HARD CUT (posisi *At
// story.ts melompat di batas shot) — tidak ada jalan di dalam shot, jadi
// tidak ada walker di sini. Bila story.ts kelak memberi jalan di dalam shot,
// phase = (jarak tempuh / 1,5 m) % 1 (satu siklus kaki penuh = 2 langkah).

/** progres 0..1 di dalam satu shot (dari batas SHOTS story.ts) */
const shotU = (f: number, id: number) => {
  const s = SHOTS[id - 1];
  if (!s || s.b <= s.a) return 0;
  return clamp01((f - s.a) / (s.b - s.a));
};

// ---------------- Fx drawings: props with more detail than the flat characters ----------------
/** teks kecil di atas kanvas Pen (Pen tidak punya method teks — pakai g mentah).
 *  Koordinat dalam unit desain kanvas, ikut skala Pool. */
const label = (p: Pen, x: number, y: number, txt: string, px: number, col: string) => {
  const g = p.g;
  g.save();
  g.font = `bold ${px}px Arial, sans-serif`;
  g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = col;
  g.fillText(txt, x, y);
  g.restore();
};

/** drawBucketGreen: ember logam + bakteri hijau (gumpalan hijau) di dalamnya.
 *  Kanvas 400x400: badan ember trapesium logam + rim + rusuk vertikal +
 *  gagang melengkung + permukaan hijau bergelembung di mulut ember. */
const drawBucketGreen = (p: Pen) => {
  // gagang (di belakang badan ember)
  p.arc(200, 130, 120, 120, 180, 360, 8, "#5a5a62");
  // badan ember: trapesium logam, lebar di mulut, menyempit ke bawah
  p.poly([[80, 110], [320, 110], [292, 360], [108, 360]], "#9aa0a8", 6);
  p.shadedFill([[80, 110], [320, 110], [292, 360], [108, 360]], "#9aa0a8", "#6a6e76", -0.6, 120);
  // rusuk vertikal + kilau logam
  for (const x of [140, 200, 260]) p.stroke([[x, 120], [x - 8, 350]], 4, "#7a7e86");
  p.stroke([[100, 130], [96, 340]], 8, "#d8dce2");
  // rim mulut ember (cincin logam tebal)
  p.ell(200, 110, 124, 22, "#7a7e86", 5);
  p.ell(200, 110, 112, 16, "#3d8a44", 4);
  // bakteri hijau: gumpalan + gelembung di permukaan cairan
  for (const [bx, by, r] of [[150, 108, 22], [200, 104, 26], [250, 110, 20], [175, 112, 14], [225, 114, 12]] as const) {
    p.ell(bx, by, r, r * 0.7, "#57c465", 3);
    p.dot(bx - 5, by - 3, 4, "#b8f2c0");
  }
  // tetes hijau di sisi ember (baru dituang)
  p.dot(96, 200, 6, "#57c465"); p.dot(92, 240, 4, "#57c465");
};
/** drawPour: aliran hijau dari ember ke beton. amt 0..1 = panjang aliran
 *  (0 = baru mulai menetes, 1 = aliran penuh sampai ke beton + cipratan).
 *  Kanvas 240x420. */
const drawPour = (amt: number) => (p: Pen) => {
  const len = 30 + amt * 330;
  // aliran: pita hijau bergelombang dari mulut ember (atas) ke bawah
  const pts: [number, number][] = [];
  for (let i = 0; i <= 12; i++) {
    const y = 10 + (len * i) / 12;
    pts.push([120 + 8 * Math.sin(i * 1.1), y]);
  }
  p.stroke(pts, 26, "#57c465");
  p.stroke(pts, 14, "#7ad885");
  if (amt > 0.15) p.dot(120, 12, 8, "#57c465"); // pangkal aliran
  if (amt > 0.85) {
    // cipratan di beton basah (bawah)
    p.ell(120, 400, 70, 16, "#57c465", 4);
    for (const [sx, sy, r] of [[70, 384, 7], [170, 382, 8], [120, 372, 6], [95, 392, 5]] as const) p.dot(sx, sy, r, "#7ad885");
  }
};
/** drawDrip: SATU tetesan air biru jatuh dari retakan. u 0..1 = posisi jatuh
 *  (0 = baru lepas dari retakan, 1 = menyentuh tanah + cipratan).
 *  Kanvas 200x400. */
const drawDrip = (u: number) => (p: Pen) => {
  const y = 30 + u * 300;
  // tetes: bulat + ujung runcing ke atas
  p.poly([[100, y - 34], [116, y + 6], [84, y + 6]], "#3a8ac9", 4);
  p.ell(100, y + 6, 16, 18, "#3a8ac9", 4);
  p.ell(94, y - 2, 5, 8, "#bfe3ff", 0); // kilau
  if (u > 0.9) {
    // cipratan di tanah
    p.ell(100, 380, 46, 10, "#3a8ac9", 3);
    for (const [sx, sy, r] of [[66, 364, 5], [134, 362, 6], [100, 352, 5]] as const) p.dot(sx, sy, r, "#7ab8e8");
  }
};
/** drawChalkCircle: lingkaran kapur putih + retakan di dalam + TANGAN + kapur
 *  yang menggambar. u 0..1 = lingkaran tergambar (0 = titik awal, 1 = penuh).
 *  Kanvas 500x500. */
const drawChalkCircle = (u: number) => (p: Pen) => {
  // retakan gelap di tengah (zig-zag)
  p.stroke([[210, 180], [240, 230], [220, 280], [260, 330], [240, 380]], 7, "#3a3a42");
  p.stroke([[260, 210], [290, 260], [270, 320]], 5, "#3a3a42");
  // lingkaran kapur: busur putih tebal, ujung membulat, sedikit bergerigi
  const a0 = -90, a1 = -90 + 360 * Math.max(0.02, u);
  p.arc(250, 280, 150, 150, a0, a1, 14, "#ffffff");
  p.arc(250, 280, 150, 150, a0, a1, 6, "#f1efe6");
  // debu kapur di sepanjang busur yang sudah tergambar
  for (let i = 0; i < 8; i++) {
    const a = ((-90 + 360 * u * (i / 8)) * Math.PI) / 180;
    p.dot(250 + 150 * Math.cos(a) + (i % 2 ? 8 : -8), 280 + 150 * Math.sin(a) + 6, 3, "rgba(255,255,255,0.85)");
  }
  // (DULU: tangan + lengan merah di ujung busur saat u<1 — DIHAPUS QA ronde 3:
  // lengan merah 40px itu ter-render sebagai tabung merah raksasa MELAYANG,
  // lepas dari badan tukang repair (still S5 f770). Busur yang tumbuh progresif
  // + tukang repair berdiri di dinding sudah cukup sebagai isyarat "menggambar".)
};
/** drawDrill: bor oranye + laras biru + chuck abu-abu, DIPEGGANG tangan —
 *  jari melingkari grip, telunjuk di pelatuk, lengan bawah masuk dari bawah.
 *  Kanvas 520x420. */
const drawDrill = (p: Pen) => {
  // lengan bawah (kemeja kotak merah) dari bawah-kanan ke grip
  p.stroke([[400, 420], [330, 330]], 46, "#b03a2e");
  p.stroke([[392, 412], [330, 330]], 50, "#8a2a22");
  // badan bor oranye (horizontal, mata bor ke kiri)
  p.poly([[110, 110], [360, 110], [380, 150], [360, 210], [120, 210], [100, 160]], "#e8702c", 6);
  p.stroke([[130, 126], [340, 126]], 6, "#f2a06a"); // kilau badan
  p.stroke([[130, 190], [340, 190]], 4, "#a04a1a"); // bayangan bawah
  // ventilasi badan bor (3 celah)
  for (let i = 0; i < 3; i++) p.stroke([[300 + i * 18, 130], [300 + i * 18, 190]], 5, "#5a2a12");
  // laras biru (depan) + chuck abu-abu + mata bor baja
  p.poly([[60, 128], [112, 128], [112, 192], [60, 192]], "#3a6ab5", 5);
  p.poly([[34, 136], [62, 136], [62, 184], [34, 184]], "#7a7e86", 4);
  p.stroke([[34, 118], [8, 118]], 7, "#c9ccd2"); // mata bor
  p.stroke([[8, 118], [8, 202]], 5, "#8a8a96");
  // grip hitam di bawah badan + pelatuk
  p.poly([[300, 210], [350, 210], [340, 330], [292, 330]], "#2e2a36", 5);
  p.stroke([[310, 220], [306, 320]], 4, "#5a5468"); // rusuk grip
  p.stroke([[318, 220], [314, 320]], 4, "#5a5468");
  p.arc(296, 226, 14, 12, 300, 60, 5, "#1a1a22"); // pelatuk
  // TANGAN MENGGENGGAM grip: telapak di belakang grip + 3 jari melingkari
  p.ell(318, 272, 30, 26, "#ecd0b6", 4);
  for (let i = 0; i < 3; i++) {
    const fy = 246 + i * 22;
    p.stroke([[292, fy], [318, fy + 4], [344, fy]], 12, "#ecd0b6"); // jari melingkari grip
    p.stroke([[292, fy - 5], [318, fy - 1], [344, fy - 5]], 3, "#c9a06a"); // bayangan jari
  }
  p.stroke([[348, 250], [356, 296]], 11, "#ecd0b6"); // jempol di sisi grip
  p.stroke([[306, 236], [296, 224]], 10, "#ecd0b6"); // telunjuk ke pelatuk
  // kabel bor melengkung ke bawah
  p.stroke([[316, 330], [330, 380], [300, 410]], 6, "#1a1a22");
};
/** drawMixer: mixer beton — drum miring + rangka + roda + gagang engkol.
 *  phase 0..1 = putaran engkol (satu putaran penuh); hands = gambar DUA
 *  TANGAN pekerja menggenggam gagang (ikut berputar bersama engkol).
 *  Kanvas 500x420. Drum di kanan, engkol + tangan di kiri (sisi pekerja). */
const drawMixer = (phase: number, hands: boolean) => (p: Pen) => {
  // rangka + kaki + roda
  p.stroke([[120, 300], [120, 400]], 14, "#5a5a62");
  p.stroke([[380, 300], [380, 400]], 14, "#5a5a62");
  p.stroke([[120, 340], [380, 340]], 12, "#5a5a62");
  p.ell(150, 392, 26, 26, "#2e2a36", 4); p.dot(150, 392, 8, "#8a8a96");
  p.ell(350, 392, 26, 26, "#2e2a36", 4); p.dot(350, 392, 8, "#8a8a96");
  // drum miring: badan silinder oranye + mulut terbuka (beton basah + bakteri)
  p.rot = [0.5, 300, 220];
  p.poly([[200, 120], [400, 120], [400, 300], [200, 300]], "#e8702c", 6);
  p.stroke([[220, 140], [380, 140]], 6, "#f2a06a");
  p.stroke([[220, 280], [380, 280]], 5, "#a04a1a");
  p.ell(300, 120, 102, 26, "#7a7e86", 5); // rim mulut drum
  p.ell(300, 120, 88, 18, "#8f8a80", 3); // beton basah di mulut drum
  for (const [bx, by, r] of [[270, 118, 7], [300, 122, 9], [330, 116, 6], [288, 112, 5]] as const) p.dot(bx, by, r, "#57c465");
  p.rot = null;
  // engkol: poros + lengan berputar + gagang (posisi mengikuti phase)
  const a = phase * Math.PI * 2, cx = 120, cy = 220;
  p.dot(cx, cy, 12, "#3a3a42");
  const hx = cx + 62 * Math.cos(a), hy = cy + 62 * Math.sin(a);
  p.stroke([[cx, cy], [hx, hy]], 10, "#3a3a42");
  p.stroke([[hx, hy], [hx + 26, hy]], 14, "#8a5a34"); // gagang kayu
  p.dot(hx + 26, hy, 6, "#5a3b22");
  if (hands) {
    // DUA TANGAN menggenggam gagang engkol (lengan kemeja hijau masuk dari kiri)
    p.stroke([[10, hy - 26], [hx + 8, hy - 8]], 34, "#3d8a44");
    p.stroke([[10, hy + 34], [hx + 8, hy + 12]], 34, "#2f6b34");
    p.ell(hx + 12, hy - 4, 22, 18, "#ffe2c2", 4); // tangan atas
    p.ell(hx + 12, hy + 16, 22, 18, "#ffe2c2", 4); // tangan bawah
    for (let i = 0; i < 2; i++) {
      p.stroke([[hx - 6, hy - 10 + i * 10], [hx + 28, hy - 8 + i * 10]], 6, "#ffe2c2");
      p.stroke([[hx - 6, hy + 10 + i * 10], [hx + 28, hy + 12 + i * 10]], 6, "#ffe2c2");
    }
  }
};
/** drawDrillTwoHands: bor yang sama dengan drawDrill, tapi DUA TANGAN —
 *  tangan kedua menopang laras biru dari atas (S7 angkat bor, S8 bor dinding).
 *  Kanvas 520x420, geometri bor sama persis dengan drawDrill. */
const drawDrillTwoHands = (p: Pen) => {
  drawDrill(p);
  // lengan kedua (kemeja kotak merah) masuk dari atas-kiri ke laras
  p.stroke([[30, 10], [78, 96]], 40, "#b03a2e");
  p.stroke([[36, 16], [78, 96]], 44, "#8a2a22");
  // telapak kedua DI ATAS laras biru + jari melingkari laras
  p.ell(88, 138, 26, 20, "#ecd0b6", 4);
  for (let i = 0; i < 3; i++) {
    const fy = 128 + i * 12;
    p.stroke([[66, fy], [92, fy + 4], [112, fy]], 11, "#ecd0b6"); // jari melingkari laras
    p.stroke([[66, fy - 4], [92, fy], [112, fy - 4]], 3, "#c9a06a");
  }
  p.stroke([[112, 130], [120, 162]], 10, "#ecd0b6"); // jempol di sisi laras
};
/** drawWaterJet: semburan air biru dari lubang bor. u 0..1 = kekuatan semburan.
 *  Kanvas 400x400: lubang gelap di kiri, kipas air ke kanan. */
const drawWaterJet = (u: number) => (p: Pen) => {
  // lubang di dinding (gelap + retak kecil)
  p.ell(60, 200, 26, 26, "#14141a", 5);
  p.stroke([[34, 178], [20, 160]], 4, "#3a3a42");
  p.stroke([[86, 178], [100, 158]], 4, "#3a3a42");
  if (u <= 0.02) return;
  const reach = 60 + u * 280;
  // kipas semburan: 5 aliran biru menyebar
  for (let i = -2; i <= 2; i++) {
    const a = i * 0.22, x2 = 60 + reach * Math.cos(a), y2 = 200 + reach * Math.sin(a) + 30 * u;
    p.stroke([[60, 200], [(60 + x2) / 2, (200 + y2) / 2 - 14], [x2, y2]], 16 - Math.abs(i) * 3, "#3a8ac9");
    p.stroke([[60, 200], [(60 + x2) / 2, (200 + y2) / 2 - 14], [x2, y2]], 7, "#7ab8e8");
  }
  // busa putih + tetesan di ujung semburan
  p.ell(60 + reach * 0.8, 200 + 30 * u, 40, 18, "rgba(255,255,255,0.85)", 0);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    p.dot(60 + reach * (0.55 + 0.45 * Math.cos(a) * 0.5), 200 + 30 * u + reach * 0.28 * Math.sin(a), 5, "#7ab8e8");
  }
};
/** drawBacteriaMacro: potongan beton — honeycomb hitam + bakteri hijau menyala
 *  + air biru + kristal batu kapur putih yang TUMBUH menutup retakan.
 *  g 0..1 = kristal tumbuh (0 = retakan terbuka penuh, 1 = tertutup rapat).
 *  Kanvas 600x420. */
const drawBacteriaMacro = (g: number) => (p: Pen) => {
  // potongan beton abu-abu + agregat (bintik batu) — kanvas PORTRAIT 420x600
  // (QA still S10: versi landscape 600x420 + kartu di tengah plaza = macro
  // kosong; kini portrait supaya mengisi frame 9:16, kartu di dinding).
  p.poly([[20, 20], [400, 20], [400, 580], [20, 580]], "#8f8a80", 6);
  for (const [ax, ay, r, c] of [[70, 70, 13, "#6a655c"], [160, 50, 9, "#a89f92"], [300, 80, 14, "#6a655c"], [360, 60, 10, "#a89f92"], [350, 140, 12, "#6a655c"], [90, 480, 11, "#a89f92"], [330, 500, 14, "#6a655c"], [360, 430, 9, "#a89f92"], [180, 540, 9, "#6a655c"]] as const) p.dot(ax, ay, r, c);
  // honeycomb: sel heksagonal hitam (kapsul bakteri) di kiri + kanan retakan
  const hex = (cx: number, cy: number, r: number) => {
    const pts: [number, number][] = [];
    for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3 + Math.PI / 6; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
    p.poly(pts, "#1d1b22", 3);
  };
  for (const [hx, hy] of [[70, 160], [120, 120], [120, 210], [80, 280], [330, 150], [370, 210], [340, 300], [380, 360]] as const) hex(hx, hy, 24);
  // retakan VERTIKAL (celah gelap dari atas ke bawah, sedikit diagonal)
  const gap = 30 * (1 - g); // celah menyempit saat kristal tumbuh
  p.poly([[190, 20], [190 + gap, 20], [230 + gap, 580], [230, 580]], "#14141a", 0);
  // air biru mengalir di dalam retakan (menyempit bersama celah)
  if (gap > 4) {
    p.poly([[192, 20], [192 + gap * 0.8, 20], [232 + gap * 0.8, 580], [232, 580]], "#3a8ac9", 0);
    p.stroke([[200, 60], [220, 540]], 5, "#bfe3ff");
  }
  // bakteri hijau MENYALA di sepanjang retakan (halo + inti terang)
  for (const [bx, by] of [[205, 120], [215, 220], [225, 320], [235, 420], [210, 500]] as const) {
    p.ell(bx, by, 15, 15, "rgba(87,196,101,0.45)", 0);
    p.ell(bx, by, 8, 8, "#57c465", 2);
    p.dot(bx - 2, by - 2, 3, "#d8ffd8");
  }
  // kristal batu kapur putih TUMBUH dari kedua dinding retakan (segitiga runcing)
  const ch = 8 + g * 56; // tinggi kristal
  for (let i = 0; i < 9; i++) {
    const y = 60 + i * 58, lx = 190 + (y / 600) * 40, rx = lx + gap;
    p.poly([[lx, y - 8], [lx + ch * 0.7, y + 10], [lx, y + 22]], "#ffffff", 3); // kristal kiri
    p.poly([[rx, y - 8], [rx - ch * 0.7, y + 10], [rx, y + 22]], "#f1efe6", 3); // kristal kanan
  }
  if (g > 0.9) {
    // retakan TERTUTUP: jahitan batu kapur putih di tengah
    p.stroke([[200, 30], [240, 570]], 10, "#ffffff");
    p.stroke([[200, 30], [240, 570]], 4, "#e8e4d8");
  }
};
/** drawColaBottle: botol kaca oranye, label merah "COLA" terbaca.
 *  Kanvas 200x420. */
const drawColaBottle = (p: Pen) => {
  // badan botol: leher sempit -> bahu -> badan lebar -> dasar
  p.poly([[84, 20], [116, 20], [116, 90], [150, 140], [158, 200], [158, 380], [42, 380], [42, 200], [50, 140], [84, 90]], "#e8702c", 6);
  p.shadedFill([[84, 20], [116, 20], [116, 90], [150, 140], [158, 200], [158, 380], [42, 380], [42, 200], [50, 140], [84, 90]], "#e8702c", "#a04a1a", -0.6, 60);
  // kilau kaca vertikal
  p.stroke([[66, 150], [62, 360]], 8, "rgba(255,255,255,0.55)");
  // tutup botol merah
  p.poly([[80, 6], [120, 6], [120, 22], [80, 22]], "#c8352c", 4);
  // label merah + teks COLA putih (terbaca)
  p.poly([[46, 220], [154, 220], [154, 310], [46, 310]], "#c8352c", 4);
  p.poly([[52, 228], [148, 228], [148, 302], [52, 302]], "#d8402f", 0);
  label(p, 100, 265, "COLA", 44, "#ffffff");
};
/** drawNewspaper: koran terlipat dengan headline + gambar.
 *  Kanvas 300x380. */
const drawNewspaper = (p: Pen) => {
  p.poly([[30, 20], [270, 20], [270, 360], [30, 360]], "#f1efe6", 5);
  p.poly([[30, 20], [270, 20], [270, 360], [30, 360]], "#f1efe6", 5);
  // headline (terbaca) + garis sub-judul
  label(p, 150, 62, "TOWER LEAKS!", 34, "#1f2a44");
  p.stroke([[50, 92], [250, 92]], 3, "#1f2a44");
  // foto: menara air di kotak berita
  p.poly([[50, 110], [250, 110], [250, 220], [50, 220]], "#7ab8e8", 3);
  p.poly([[130, 130], [170, 130], [170, 210], [130, 210]], "#e8e0d0", 3); // menara
  p.ell(150, 122, 26, 10, "#d8c49a", 2); // tangki
  p.stroke([[150, 210], [150, 220]], 4, "#5a5a62");
  p.dot(176, 200, 5, "#3a8ac9"); // tetes bocor
  // kolom teks (garis abu-abu)
  for (let r = 0; r < 5; r++) {
    const y = 246 + r * 20;
    p.stroke([[50, y], [250, y]], 5, "#9a9a96");
    p.stroke([[50, y + 8], [200, y + 8]], 4, "#c9c9c4");
  }
  // lipatan koran (garis vertikal tengah)
  p.stroke([[150, 20], [150, 360]], 3, "#c9c9c4");
};
/** drawToolbox: kotak alat kayu + perkakas (palu, kunci, obeng).
 *  Kanvas 420x300. */
const drawToolbox = (p: Pen) => {
  // perkakas mencuat dari kotak (digambar dulu, di belakang tepi kotak)
  p.stroke([[120, 60], [120, 150]], 14, "#8a5a34"); // gagang palu
  p.poly([[90, 40], [150, 40], [150, 70], [90, 70]], "#7a7e86", 4); // kepala palu
  p.stroke([[200, 50], [210, 150]], 10, "#c9ccd2"); // kunci inggris
  p.ell(205, 48, 16, 12, "#c9ccd2", 3);
  p.stroke([[280, 60], [280, 150]], 12, "#c8352c"); // obeng gagang merah
  p.stroke([[280, 30], [280, 60]], 7, "#8a8a96");
  // kotak kayu: papan + sambungan + gagang angkat
  p.poly([[40, 140], [380, 140], [360, 280], [60, 280]], "#8a5a34", 6);
  p.stroke([[40, 140], [380, 140]], 4, "#5a3b22");
  for (const y of [180, 220, 260]) p.stroke([[48, y], [372, y]], 3, "#6a4526"); // nat papan
  p.arc(210, 140, 60, 40, 180, 360, 8, "#5a3b22"); // gagang angkat
  p.dot(80, 210, 6, "#3a2416"); p.dot(340, 210, 6, "#3a2416"); // paku keling
};
/** drawCat: kucing oranye duduk, ekor tegak di samping badan.
 *  Kanvas 360x400. */
const drawCat = (p: Pen) => {
  // ekor tegak (di belakang badan, melengkung ke atas)
  p.stroke([[300, 360], [320, 260], [300, 170], [312, 120]], 26, "#e8702c");
  p.stroke([[300, 360], [320, 260], [300, 170], [312, 120]], 26 - 8, "#e8702c");
  p.stroke([[306, 200], [310, 150]], 6, "#a04a1a"); // belang ekor
  // badan duduk (dada tegak + perut bulat)
  p.ell(180, 300, 90, 80, "#e8702c", 5);
  p.ell(180, 320, 56, 56, "#f2a06a", 0); // dada terang
  // kaki depan lurus + cakar
  p.stroke([[150, 340], [150, 385]], 20, "#e8702c");
  p.stroke([[210, 340], [210, 385]], 20, "#e8702c");
  p.dot(150, 388, 6, "#f2c9a0"); p.dot(210, 388, 6, "#f2c9a0");
  // kepala bulat + telinga segitiga + belang
  p.ell(180, 170, 74, 66, "#e8702c", 5);
  p.poly([[120, 130], [140, 70], [168, 118]], "#e8702c", 4);
  p.poly([[192, 118], [220, 70], [240, 130]], "#e8702c", 4);
  p.poly([[132, 122], [142, 84], [158, 114]], "#f2a06a", 0);
  p.poly([[202, 114], [218, 84], [228, 122]], "#f2a06a", 0);
  p.stroke([[150, 130], [210, 130]], 5, "#a04a1a"); // belang dahi
  // mata hijau + hidung merah muda + kumis
  p.ell(152, 168, 10, 12, "#3d8a44", 2); p.dot(152, 168, 4);
  p.ell(208, 168, 10, 12, "#3d8a44", 2); p.dot(208, 168, 4);
  p.poly([[172, 196], [188, 196], [180, 206]], "#d8708a", 2);
  p.stroke([[120, 200], [160, 204]], 3, "#5a3b22");
  p.stroke([[200, 204], [240, 200]], 3, "#5a3b22");
};
/** drawSleepDots: titik-titik hijau kecil meredup (bakteri tidur di beton).
 *  s 0..1 = makin tidur (0 = menyala terang, 1 = redup nyaris tak terlihat).
 *  Kanvas 500x300: dinding beton + 12 titik bakteri. */
const drawSleepDots = (s: number) => (p: Pen) => {
  p.poly([[10, 10], [490, 10], [490, 290], [10, 290]], "#8f8a80", 5);
  for (const [ax, ay, r] of [[80, 80, 12, "#6a655c"], [200, 60, 10, "#a89f92"], [340, 90, 14, "#6a655c"], [430, 70, 10, "#a89f92"], [120, 230, 12, "#a89f92"], [420, 230, 14, "#6a655c"]] as const) p.dot(ax, ay, r, "#6a655c");
  const alpha = 1 - s * 0.8;
  const dots: [number, number][] = [[90, 150], [150, 120], [150, 200], [210, 160], [260, 130], [310, 190], [360, 140], [410, 180], [180, 240], [280, 240], [350, 230], [120, 170]];
  for (const [dx, dy] of dots) {
    p.ell(dx, dy, 12, 12, `rgba(87,196,101,${(alpha * 0.4).toFixed(2)})`, 0);
    p.dot(dx, dy, 6, `rgba(87,196,101,${alpha.toFixed(2)})`);
    if (alpha > 0.5) p.dot(dx - 2, dy - 2, 2, `rgba(216,255,216,${alpha.toFixed(2)})`);
  }
};

/** everything with a face in shot `id` at time t (frame f).
 *  Switch per ID (bukan s.crowd — crowd hanya label). Semua posisi + state
 *  dari story.ts (word-timed, words.json). Ekspresi memakai Expr toon.ts:
 *  senang = "smile"/"grin", khawatir = "nervous", fokus = "stern",
 *  takjub = "shock", bangga = "grin". */
export const stage = (id: number, t: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1];
  if (!s) return out;
  LNAME = s.light;
  findSun(cam, SUN);
  const u = shotU(f, id);
  switch (id) {
    case 1: {
      // S1 HOOK (0-111): close-up pekerja BESAR menuang ember bakteri hijau
      // ke beton basah, senyum, low angle. Satu subjek, tengah frame.
      const w = workerAt(f);
      const pour = pourAt(f);
      // ember DIGENGGAM tangan kanan via prop ["bucket", pour] (toon.ts) — bukan Fx
      // melayang: tangan naik + ember miring mengikuti pourAt (QA still S1: ember
      // melayang + tangan di sisi = cacat genggaman). Aliran hijau tetap Fx di bawah mulut ember.
      worker(cam, t, f, out, "smile", w.x, w.z, { prop: ["bucket", pour] });
      out.fx.push({ key: `pour${Math.round(pour * 20)}`, cw: 240, ch: 420, draw: drawPour(pour),
        x: 2.38, y: 0.6, z: 2.35, w: 0.3, h: 1.1 });
      break;
    }
    case 2: {
      // S2 WIDE plaza (111-301): wali kota + wanita koran di pompa air;
      // pekerja idle santai di dekat mixer. Semua idle santai. HARUS BANYAK.
      const m = mayorAt(f), wo = womanAt(f), w = workerAt(f);
      mayor(cam, t, f, out, "smile", m.x, m.z);
      woman(cam, t, f, out, "smile", wo.x, wo.z);
      worker(cam, t, f, out, "neutral", w.x, w.z);
      out.fx.push({ key: "mixerIdle", cw: 500, ch: 420, draw: drawMixer(0, false),
        x: MIXER[0], y: 0.9, z: MIXER[1], w: 1.1, h: 0.92 });
      out.fx.push({ key: "colaBottle2", cw: 200, ch: 420, draw: drawColaBottle,
        x: 5.7, y: 0.85, z: 4.5, w: 0.18, h: 0.38 });
      [[2.5, 6.5], [10.5, 2.5], [6.5, 8]].forEach(([x, z], k) => onlooker(cam, t, f, out, k, x, z, "neutral"));
      break;
    }
    case 3: {
      // S3 MIXER (301-450): pekerja mengaduk mixer (dua tangan di gagang,
      // engkol berputar) + bakteri hijau di beton basah, lalu cut ke dinding
      // menara: titik-titik hijau meredup (tidur, bacteriaAt = 0 = redup).
      // QA: workerAt(f) S3 = (2,2), MIXER = (4,0) — 2,8 m, tangan tak sampai.
      // Cast men-stage pekerja DI mixer (3.3,0,0.7) supaya adukan terbaca;
      // story.ts sebaiknya pindah WORKER_X S3 ke mixer (lihat laporan).
      if (u < 0.55) {
        // pekerja MEMUTAR engkol mixer: prop ["crank", stirPh] (tangan berputar
        // di depan bahu, satu putaran per fase). Kartu Fx drawMixer DIHAPUS:
        // posisinya sama dengan drum 3D sehingga tertelan/tak terlihat (QA still S3).
        const stirPh = ((f - s.a) * 0.5 / FPS) % 1;
        worker(cam, t, f, out, "smile", 3.3, 0.7, { prop: ["crank", stirPh] });
        out.fx.push({ key: "wetDots", cw: 500, ch: 300, draw: drawSleepDots(0),
          x: 4, y: 0.35, z: 0.9, w: 1.2, h: 0.72 });
      } else {
        const sleep = smooth(clamp01((u - 0.55) / 0.45));
        out.fx.push({ key: `sleepDots${Math.round(sleep * 12)}`, cw: 500, ch: 300, draw: drawSleepDots(sleep),
          x: -7.88, y: 1.4, z: -13.0, w: 2.4, h: 1.44 });
      }
      break;
    }
    case 4: {
      // S4 BOCOR (450-633): pekerja + wali kota melihat tetesan air dari
      // retakan di dinding menara — khawatir. Drip berulang 24 f (dripAt).
      const w = workerAt(f), m = mayorAt(f);
      worker(cam, t, f, out, "nervous", w.x, w.z);
      mayor(cam, t, f, out, "nervous", m.x, m.z);
      if (f < 593) {
        // S4a: bakteri TIDUR di dinding — titik hijau meredup (QA still S4a:
        // dinding kosong, titik tidak di-stage di case ini; kamera S4a hanya
        // melihat dinding, pekerja/wali kota di plaza di luar frame).
        out.fx.push({ key: "sleepDotsS4", cw: 500, ch: 300, draw: drawSleepDots(0.9),
          x: -7.88, y: 1.4, z: -13.0, w: 2.4, h: 1.44 });
      }
      const drip = dripAt(f);
      if (drip > 0.02) {
        out.fx.push({ key: `drip${Math.round(drip * 20)}`, cw: 200, ch: 400, draw: drawDrip(drip),
          x: DRIP_AT[0], y: DRIP_AT[1], z: DRIP_AT[2], w: 0.3, h: 0.6 });
      }
      [[-2, -5], [-8, -5]].forEach(([x, z], k) => onlooker(cam, t, f, out, 10 + k, x, z, "shock"));
      break;
    }
    case 5: {
      // S5 KAPUR (633-786): close-up tangan tukang repair melingkari retakan
      // dengan kapur putih — tangan BESAR di frame, kapur digenggam benar.
      // chalkAt 0..1 = 6 lingkaran, satu per ~10 f; lingkaran aktif digambar
      // progresif (tangan + kapur di ujung busur), yang selesai penuh.
      const r = repairmanAt(f);
      // QA ronde 3: tukang repair digeser ke (-7.6,-13.2) (tengah celah, dekat
      // lingkaran) supaya wajahnya utuh di frame — sebelumnya di tepi kanan
      // terpotong. Void r: posisi story dipertahankan untuk shot lain.
      void r;
      repairman(cam, t, f, out, "stern", -7.6, -13.2);
      const n = chalkAt(f) * 6, done = Math.floor(n), frac = n - done;
      CHALK_CIRCLES.forEach(([cx, cy, cz], k) => {
        if (k < done) {
          out.fx.push({ key: `chalkDone${k}`, cw: 500, ch: 500, draw: drawChalkCircle(1),
            x: cx, y: cy, z: cz, w: 0.9, h: 0.9 });
        } else if (k === done && n < 6) {
          out.fx.push({ key: `chalkLive${Math.round(frac * 20)}`, cw: 500, ch: 500, draw: drawChalkCircle(frac),
            x: cx, y: cy, z: cz, w: 1.1, h: 1.1 });
        }
      });
      break;
    }
    case 6: {
      // S6 TWO-SHOT + BOR (786-902): tukang repair + wali kota, dinding penuh
      // 6 lingkaran kapur; tukang repair mengangkat bor, lalu bor MENGGIGIT
      // dinding (drillAt 849-863) dan air MENYEMBUR masuk (waterJetAt 850-880
      // + kick f850 di story.ts). Narasi "drilled... water rushed in" jatuh
      // di shot ini (word-timed) — bukan di S8.
      const r = repairmanAt(f), m = mayorAt(f);
      repairman(cam, t, f, out, "stern", r.x, r.z);
      mayor(cam, t, f, out, "nervous", m.x, m.z);
      CHALK_CIRCLES.forEach(([cx, cy, cz], k) => out.fx.push({ key: `chalkWall${k}`, cw: 500, ch: 500, draw: drawChalkCircle(1),
        x: cx, y: cy, z: cz, w: 0.6, h: 0.6 }));
      const dr = drillAt(f);
      if (dr <= 0) {
        // bor masih diangkat di tangan (belum menggigit)
        out.fx.push({ key: "drillLift6", cw: 520, ch: 420, draw: drawDrillTwoHands,
          x: -7.1, y: 1.1, z: -13.1, w: 0.62, h: 0.5, rot: -0.25 });
      } else {
        // bor menggigit dinding + semburan air
        out.fx.push({ key: `drillBite${Math.round(dr * 10)}`, cw: 520, ch: 420, draw: drawDrillTwoHands,
          x: -7.8, y: 1.4, z: -13.5, w: 0.7, h: 0.56 });
        const jet = waterJetAt(f);
        if (jet > 0.02) {
          out.fx.push({ key: `waterJet${Math.round(jet * 12)}`, cw: 400, ch: 400, draw: drawWaterJet(jet),
            x: -7.9, y: 1.4, z: -13.4, w: 0.8, h: 0.8 });
        }
      }
      const drip = dripAt(f);
      if (drip > 0) {
        out.fx.push({ key: `drip6_${Math.round(drip * 20)}`, cw: 200, ch: 400, draw: drawDrip(drip),
          x: DRIP_AT[0], y: DRIP_AT[1], z: DRIP_AT[2], w: 0.3, h: 0.6 });
      }
      break;
    }
    case 7: {
      // S7 MEJA KERJA (902-1052): tukang repair di meja kerja dengan kotak
      // alat + bor; kucing oranye duduk di samping pompa; dia mengangkat bor
      // dengan DUA TANGAN.
      const r = repairmanAt(f), c = catAt(f);
      repairman(cam, t, f, out, "smile", r.x, r.z);
      out.fx.push({ key: "drillLift7", cw: 520, ch: 420, draw: drawDrillTwoHands,
        x: 10.4, y: 1.05, z: -1.6, w: 0.62, h: 0.5 });
      out.fx.push({ key: "toolbox", cw: 420, ch: 300, draw: drawToolbox,
        x: 9.3, y: 0.9, z: -2.6, w: 0.7, h: 0.5 });
      out.fx.push({ key: "colaBottle7", cw: 200, ch: 420, draw: drawColaBottle,
        x: 11.2, y: 0.9, z: -2.8, w: 0.16, h: 0.34 });
      out.fx.push({ key: "cat", cw: 360, ch: 400, draw: drawCat,
        x: c.x, y: 0.33, z: c.z, w: 0.6, h: 0.67 }); // QA mp4 ronde 4: kartu berpusat y=0 -> setengah kucing di bawah tanah (hanya telinga) — naikkan ke y=0.33 (setengah tinggi) supaya utuh di atas tanah
      blob(out, c.x, 0, c.z, 0.6);
      break;
    }
    case 8: {
      // S8 CLOSE-UP BOR (1052-1205): bor menembus dinding menara, DUA TANGAN
      // di bor, mata bor menyentuh dinding; rembesan air (waterJetAt 0,35)
      // + debu. Bakteri mulai bangun di ujung shot (bacteriaAt naik 850-910
      // sudah lewat — di sini mereka sudah menyala, lihat S10).
      const r = repairmanAt(f);
      // Bor via kartu Fx drawDrillTwoHands (TERBUKTI di S6b) + kamera S8 = kamera
      // S6b. Prop ["drill"] DICOBA lalu DIBATALKAN (QA ronde 2): mata bor
      // ter-render sebagai garis putih tapi badan/lengan tidak terlihat.
      repairman(cam, t, f, out, "stern", r.x, r.z);
      out.fx.push({ key: "drillWall", cw: 520, ch: 420, draw: drawDrillTwoHands,
        x: -7.7, y: 1.35, z: -13.1, w: 0.8, h: 0.64 }); // QA mp4 ronde 4: bor tersembunyi di balik badan (kartu tepat di belakang repairman) — pindah ke celah utara (z=-13.1) + sedikit ke kamera, lebih besar, supaya bor kelihatan di sisi repairman
      const jet = waterJetAt(f);
      if (jet > 0.02) {
        out.fx.push({ key: `waterSeep${Math.round(jet * 12)}`, cw: 400, ch: 400, draw: drawWaterJet(jet),
          x: -7.88, y: 1.3, z: -13.1, w: 0.8, h: 0.8 });
        out.fx.push({ key: `drillDust_${Math.round(jet * 8)}`, cw: 300, ch: 300,
          draw: (p) => fxPuff(p, 0.5), x: -7.88, y: 1.15, z: -13.1, w: 0.9, h: 0.9, soft: true });
      }
      break;
    }
    case 9: {
      // S9 CUTAWAY BERSIH (1205-1351): TANPA karakter — dinding menara + 6
      // lingkaran kapur di retakan. Tetesan memudar (dripAt fade (S9)):
      // kebocoran melambat — "The leak slowed...".
      CHALK_CIRCLES.forEach(([cx, cy, cz], k) => out.fx.push({ key: `chalkCut${k}`, cw: 500, ch: 500, draw: drawChalkCircle(1),
        x: cx, y: cy, z: cz, w: 0.6, h: 0.6 }));
      const drip = dripAt(f);
      if (drip > 0.02) {
        out.fx.push({ key: `dripFade${Math.round(drip * 20)}`, cw: 200, ch: 400, draw: drawDrip(drip),
          x: DRIP_AT[0], y: DRIP_AT[1], z: DRIP_AT[2], w: 0.3, h: 0.6 });
      }
      break;
    }
    case 10: {
      // S10 MACRO CUTAWAY (1351-1531): TANPA karakter — potongan beton:
      // honeycomb + bakteri hijau MENYALA (bacteriaAt = 1) + air biru
      // mengalir; kristal batu kapur putih TUMBUH menutup retakan.
      // QA: limestoneAt story sudah 1 di awal S10 (tumbuh 1000-1200) — macro
      // di sini MEMUTAR ULANG pertumbuhan sepanjang shot (g = progres shot)
      // supaya mekanisme kelihatan; kalau tidak, kartunya statis tertutup.
      void bacteriaAt; void limestoneAt;
      const g = smooth(u);
      // QA still S10: kartu macro lama di (0,1.6,-1) tengah plaza + kanvas
      // landscape — kini DI DINDING (x=-7.88, 12 cm off wall) + kanvas PORTRAIT
      // 420x600 supaya mengisi frame 9:16.
      out.fx.push({ key: `bacteriaMacro${Math.round(g * 20)}`, cw: 420, ch: 600, draw: drawBacteriaMacro(g),
        x: -7.88, y: 1.4, z: -13.0, w: 1.0, h: 1.43 });
      if (u > 0.05 && u < 0.25) {
        out.fx.push({ key: "wakeBurst", cw: 200, ch: 200, draw: (p) => fxBurst(p, 0.6, "#57c465", 8, 10, 60),
          x: -7.8, y: 1.4, z: -12.9, w: 0.5, h: 0.5 });
      }
      break;
    }
    case 11: {
      // S11 KETUKAN (1531-1711): tukang repair tersenyum, bor di sisi; wali
      // kota mengetuk dinding dengan buku jari — TIGA ketukan (knockAt:
      // f1264, 1276, 1288; ketukan ke-3 tepat di kata "Dry.") lalu tersenyum
      // — kering. (Brief awal menulis 2 ketukan; story.ts word-timed = 3.)
      const r = repairmanAt(f), m = mayorAt(f);
      repairman(cam, t, f, out, "grin", r.x, r.z);
      mayor(cam, t, f, out, f >= 1288 ? "grin" : "neutral", m.x, m.z);
      out.fx.push({ key: "drillSide", cw: 520, ch: 420, draw: drawDrillTwoHands,
        x: -6.55, y: 0.85, z: -12.6, w: 0.5, h: 0.4 });
      const knock = knockAt(f);
      if (knock > 0) {
        out.fx.push({ key: `knockRing${Math.round(knock * 8)}`, cw: 200, ch: 200, draw: (p) => fxRing(p, knock),
          x: -7.88, y: 1.3, z: -12.8, w: 0.4, h: 0.4 });
      }
      CHALK_CIRCLES.forEach(([cx, cy, cz], k) => out.fx.push({ key: `chalkKnock${k}`, cw: 500, ch: 500, draw: drawChalkCircle(1),
        x: cx, y: cy, z: cz, w: 0.55, h: 0.55 }));
      [[-5, -10.5], [-10, -11], [-4, -12]].forEach(([x, z], k) => onlooker(cam, t, f, out, 30 + k, x, z, "laugh"));
      break;
    }
    case 12: {
      // S12 FINALE (1711-1733): close-up pekerja tersenyum + menara golden
      // hour di belakang; warga merayakan di belakang (end card overlay
      // dari f1662 — ditangani .tsx, bukan cast).
      const w = workerAt(f);
      worker(cam, t, f, out, "grin", w.x, w.z);
      [[0, 4], [4, 4.5], [-0.5, 1]].forEach(([x, z], k) => onlooker(cam, t, f, out, 40 + k, x, z, "laugh", 1, 0.1));
      break;
    }
    default: break;
  }
  return out;
};
export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
