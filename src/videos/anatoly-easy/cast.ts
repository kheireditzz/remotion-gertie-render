// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for Anatoly.
// Anatoly (blue cleaner overalls + cap + thin moustache), the giant bodybuilder
// (stout, red tank), 10+ bodybuilders, teen Vladimir, the judges, the crowd.
// Cards live on the NOINK layer so the world ink pass never outlines their quads.
// Every crowd is 3+ people, never one lonely figure (Kondo 1 Des 2026) — except
// the deliberate one-subject hook (S1) and close-ups (S7/S9b), where the
// reference itself is one subject per shot.
// KUALITAS REFERENSI — VIDEO ES PUTER + REL KERETA: characters are BIG in frame
// (medium/close-up dominant, 60-70% of frame height) — the cameras in story.ts
// sit close for that; the cast here keeps everyone whole and readable at those
// distances. Wajah besar, ekspresi JELAS (kaget vs senyum smug).
// Aksi HARUS realistis kayak orang beneran: cara mengepel (dua tangan di gagang,
// dorong maju-mundur), cara deadlift (kaki selebar bahu, punggung lurus, tarik
// lurus ke atas, bar melengkung), cara kaget (mata melotot, mulut terbuka),
// cara mengangkat pel seperti trofi. Semua titik kontak kelihatan.
// kuda (duduk + pegang kendali + bob), cara makan dengan sendok (sendok ke
import {
  Pen, bodyFront, bodySide, fxBurst, fxPuff, fxShadow, fxContact,
  Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import * as THREE from "three";
import {
  FPS, SHOTS, TOTAL, smooth, clamp01,
  LAUGH_END, THEN, PICKED, NOTHING, HIS, TEENAGER, TRACTOR, BRICKS, HARNESS,
  YEARS, MOPPED, TOLD, SMILED, LIFTED, ONE_HAND, BUT, DEADLIFT_REC, KG290,
  MEDALS, SHOWED_UP, LUCKILY, UNLUCKILY, THINK, COIN_JAR, FIFTEEN, NEVER_STOPPED,
  MOP_LINE, MOP_WORD, SO, LET_CLEAN, SUBSCRIBE, DAY,
  liftAt, barbellY, bendAt, deadliftPose, judgeAt, mopAt, waveAt, mopRaiseAt,
  coinAt, crowdPartAt, shockAt, anatolyAt, teenAt, GIANT, CROWD, COMP_CROWD, JUDGES,
  type V3,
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
/** Anatoly the cleaner: OVERALL BIRU longgar (#2f6fb5, referensi
 *  seragam-cleaner-biru.jpg) + kaos abu-abu + topi biru + kumis tipis.
 *  Baju longgar = identitas prank-nya (menyamar jadi tukang bersih-bersih). */
const ANATOLY_O: Outfit = { jacket: "#2f6fb5", pants: "#2f6fb5", boots: "#2a2a30", hat: "cap", cap: "#2f6fb5", buttons: "#1e4a7a", moustache: "#2a2018", skin: "#ffe2c2",
  pocket: "#1e4a7a" }; // overall cleaner: saku dada + kancing — profesi terbaca 1 dtk
/** Vladimir the competitor (S8 only): singlet merah + sabuk kulit + tanpa topi.
 *  Hard cut menyembunyikan ganti baju (aturan kontinuitas). */
const ANATOLY_COMP_O: Outfit = { jacket: "#c8352c", pants: "#3b3f52", boots: "#1a1a1a", hat: "hair", hair: "#2a2018", sash: "#6a4a2a", buttons: "#ffffff", skin: "#ffe2c2" }; // v2: sash (HORIZONTAL di pinggang) — toon.ts menggambar `belt` DIAGONAL dari dagu (selempang), bukan sabuk angkat
/** The giant bodybuilder (S6/S7): torso BESAR (build "stout"), kaos ketat merah,
 *  kepala botak + kumis. Dua kali ukuran Anatoly — "men lifting twice his size". */
const GIANT_O: Outfit = { jacket: "#c8352c", pants: "#3b3f52", boots: "#1a1a1a", hat: "hair", hair: "#1a1210", moustache: "#1a1210", skin: "#e8b88a", build: "stout",
  tank: true }; // tank top merah ketat — lifter terbaca, lengan telanjang
/** Bodybuilders: torso besar (stout), kaos ketat warna-warni, kulit bervariasi. */
const BODYBUILDER_O = (v: number): Outfit => ({
  jacket: ["#c8352c", "#2f6fb5", "#4f8a5a", "#e8c33a", "#7b5ac9", "#e88a3a"][v % 6],
  pants: "#3b3f52", boots: "#1a1a1a", hat: v % 3 === 0 ? "cap" : "hair",
  cap: ["#c8352c", "#2f6fb5", "#e8c33a"][v % 3], hair: "#2a2018",
  skin: ["#ffe2c2", "#f5c9a0", "#ecd0b6", "#c99067"][v % 4], build: "stout",
  tank: v % 2 === 0, // separuh tank top, separuh kaos ketat — dua-duanya lifter
});
/** Teen Vladimir (S4, 15 tahun): kaos abu-abu + celana gelap, build "kid"
 *  (lebih pendek dari Anatoly dewasa) — remaja desa Ukraina. */
const TEEN_O: Outfit = { jacket: "#5a6a7a", pants: "#3b3f52", boots: "#4a3426", hat: "cap", cap: "#4a5a6a", skin: "#ffe2c2", build: "kid",
  pocket: "#3a4a5a", buttons: "#d8d8d8" }; // kemeja kerja berdetail: saku + kancing + topi kerja, bukan polos
/** Judges (S8): jaket gelap + kemeja terang (buttons putih), duduk di kursi. */
const JUDGE_O: Outfit = { jacket: "#2a2a30", pants: "#1a1a1a", boots: "#1a1a1a", hat: "hair", hair: "#5a5a5a", buttons: "#ffffff", skin: "#ecd0b6" };
/** Village kids watching the teen build (S4): kecil, kaos cerah. */
const KID_O = (v: number): Outfit => ({
  jacket: ["#4f8a5a", "#e88a3a"][v % 2], pants: "#3b3f52", boots: "#4a3426",
  hat: "hair", hair: "#2a2018", skin: ["#ffe2c2", "#f5c9a0"][v % 2], build: "kid",
});

/** Anatoly, wherever he is. Walking: mode "march" (phase from story.ts, MAJU
 *  di atas tanah — bukan treadmill; phase = jarak/0,8 m jadi kaki tidak
 *  pernah bergeser). WALK CYCLE (Kondo 4 Des ~18:19): saat BERJALAN, view
 *  dipilih viewOf() dari ARAH JALAN (facing = delta posisi) — kamera di
 *  depan = front view, kamera di samping = side profile — persis pola
 *  template slow-eddie (eddie/riders). Saat BERDIRI, front view (gaya
 *  kartu 2D: karakter menghadap kamera). Mopping: mode "stand", mop Fx di
 *  tangan (cast.ts bawah), kepala pel MENYENTUH lantai (y=0,675, h=1,35).
 *  Lifting: mode "push" (hinged, tangan ke bar). Competition: singlet + belt. */
const anatoly = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, opts: { look?: number; blink?: number | boolean; headTilt?: number; comp?: boolean; push?: number; raise?: number } = {}) => {
  const swaps = [LAUGH_END / FPS, THEN / FPS, PICKED / FPS, SMILED / FPS, LIFTED / FPS, BUT / FPS, MOP_LINE / FPS, SUBSCRIBE / FPS];
  const at = anatolyAt(f);
  const blink = opts.blink !== undefined ? opts.blink : lidAt(t, 6800, swaps);
  const comp = opts.comp ?? false;
  if (opts.push !== undefined) {
    // deadlift / one-hand lift: SIDE profile facing the bar (-z world: the bar
    // is at z=0, in front of his shins), hands to the bar (canvas target
    // 430, 860 = at the shins, bar height).
    const view = viewOf(cam, at.x, at.z, 0, -1);
    out.places.push(person(cam, { i: 6800, o: comp ? ANATOLY_COMP_O : ANATOLY_O, okey: comp ? "vladComp" : "anatoly" }, at.x, 0, at.z, view,
      { mode: "stand", expr, blink, headTilt: opts.headTilt ?? 0 },
      { mode: "push", pose: opts.push, hand: [430, 860], stride: 1 }));
  } else {
    // walking: face the direction of travel (viewOf picks front vs side from
    // the camera azimuth) — a side camera sees a real side-profile stride,
    // a front camera sees him coming. Standing: front view.
    let view: { side: boolean; mirror: boolean } = { side: false, mirror: false };
    if (at.moving) {
      const at2 = anatolyAt(Math.min(f + 3, TOTAL - 1));
      const dx = at2.x - at.x, dz = at2.z - at.z, dl = Math.hypot(dx, dz) || 1;
      view = viewOf(cam, at.x, at.z, dx / dl, dz / dl);
    }
    out.places.push(person(cam, { i: 6800, o: comp ? ANATOLY_COMP_O : ANATOLY_O, okey: comp ? "vladComp" : "anatoly" }, at.x, 0, at.z, view,
      { mode: at.moving ? "march" : "stand", expr, blink, headTilt: opts.headTilt ?? 0, look: opts.look ?? 0,
        // raise: lengan kanan naik mulus 0..1 (prop "raise" di toon.ts — tangan
        // kosong, tanpa gambar palu). Dipakai S10 saat pel diangkat jadi trofi.
        prop: opts.raise !== undefined ? ["raise", 1 - opts.raise] : null, phase: at.phase },
      { mode: "march", phase: at.phase, stride: 1 }));
  }
  blob(out, at.x, 0, at.z);
};
/** the giant bodybuilder: front view, stout, dumbbell in his left hand;
 *  waves "don't touch" with his right (wave param raises the arm). */
const giant = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, wave = 0, at: V3 = GIANT) => {
  const swaps = [TOLD / FPS, SMILED / FPS, LIFTED / FPS, ONE_HAND / FPS];
  out.places.push(person(cam, { i: 6810, o: GIANT_O, okey: "giant" }, at[0], 0, at[2], { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, 6810, swaps), wave, prop: null, phase: 0 },
    { mode: "stand", phase: 0, stride: 1 }));
  blob(out, at[0], 0, at[2]);
  // dumbbell in his LEFT hand (stays there even while the right hand waves)
  out.fx.push({ key: "giantBell", cw: 240, ch: 160, draw: drawDumbbell,
    x: at[0] - 0.45, y: 0.85, z: at[2] + 0.25, w: 0.5, h: 0.33 });
};
/** one bodybuilder, front-facing, stout */
const bodybuilder = (cam: CamInfo, t: number, f: number, out: Stage, k: number, x: number, z: number, expr: Expr, wave = 0, headTilt = 0) => {
  const i = 6820 + k;
  out.places.push(person(cam, { i, o: BODYBUILDER_O(k), okey: `bb${k}` }, x, 0, z, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, i, []), wave, headTilt }, {}));
  blob(out, x, 0, z);
};
/** teen Vladimir building his gym (S4): side profile, hinged over the wheel. */
const teen = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, pose = 0.6) => {
  const at = teenAt(f);
  const view = viewOf(cam, at.x, at.z, 1, 0);
  out.places.push(person(cam, { i: 6840, o: TEEN_O, okey: "teen" }, at.x, 0, at.z, view,
    { mode: "stand", expr, blink: lidAt(t, 6840, [TEENAGER / FPS, HARNESS / FPS]) },
    { mode: "push", pose, hand: [430, 870], stride: 1 }));
  blob(out, at.x, 0, at.z);
};
/** a judge, seated, facing the platform; wave = hand rising at the lockout. */
const judge = (cam: CamInfo, t: number, f: number, out: Stage, k: number, x: number, z: number, wave: number) => {
  const i = 6850 + k;
  out.places.push(person(cam, { i, o: JUDGE_O, okey: `judge${k}` }, x, 0, z, { side: false, mirror: false },
    { mode: "sit", expr: "stern", blink: lidAt(t, i, []), wave }, {}));
  blob(out, x, 0, z);
};

// ---------------- Fx drawings: props with more detail than the flat characters ----------------
/** the mop (Anatoly's): long handle + string head, TWO HANDS gripping the
 *  handle — 100% realistis: pel DI TANGAN, bukan melayang. Kanvas 240x640:
 *  gagang y 20-480, kepala tali y 480-620, tangan di y 200 + 320. */
const drawMop = (p: Pen) => {
  // gagang panjang (aluminium + grip merah di atas)
  p.stroke([[120, 20], [120, 490]], 14, "#9a9aa2");
  p.stroke([[120, 20], [120, 110]], 18, "#c8352c");
  p.stroke([[112, 30], [112, 100]], 4, "#e8e8f2");
  // kepala pel: soket plastik + tali-tali krem menjuntai
  p.poly([[88, 470], [152, 470], [152, 510], [88, 510]], "#2f6fb5", 4);
  for (let i = 0; i < 12; i++) {
    const x = 84 + i * 6;
    p.stroke([[x, 505], [x + (i % 3 - 1) * 8, 610]], 7, "#e8dcc0");
  }
  for (let i = 0; i < 6; i++) {
    const x = 90 + i * 12;
    p.stroke([[x, 505], [x + 4, 600]], 5, "#d8cba8");
  }
  // DUA TANGAN MENGGENGGAM gagang (atas + bawah — cara mengepel beneran:
  // satu tangan di atas, satu di tengah, dorong maju-mundur)
  for (const hy of [200, 320]) {
    p.ell(120, hy, 26, 20, "#ffe2c2", 4); // kepalan
    for (let i = 0; i < 3; i++) {
      const fy = hy - 8 + i * 9;
      p.stroke([[100, fy], [140, fy]], 4, "#d8a06a"); // garis jari
    }
  }
};
/** the mop raised like a trophy (S10): kepala pel di ATAS seperti obor,
 *  gagang di bawah, satu tangan menggenggam + kilau bintang. Kanvas 240x640. */
const drawMopTrophy = (p: Pen) => {
  p.stroke([[120, 150], [120, 620]], 14, "#9a9aa2");
  p.stroke([[120, 530], [120, 620]], 18, "#c8352c");
  p.poly([[88, 110], [152, 110], [152, 150], [88, 150]], "#2f6fb5", 4);
  for (let i = 0; i < 12; i++) {
    const x = 84 + i * 6;
    p.stroke([[x, 110], [x + (i % 3 - 1) * 8, 20]], 7, "#e8dcc0");
  }
  for (let i = 0; i < 6; i++) {
    const x = 90 + i * 12;
    p.stroke([[x, 110], [x + 4, 30]], 5, "#d8cba8");
  }
  p.ell(120, 450, 26, 20, "#ffe2c2", 4); // tangan menggenggam
  for (let i = 0; i < 3; i++) {
    const fy = 442 + i * 9;
    p.stroke([[100, fy], [140, fy]], 4, "#d8a06a");
  }
};
/** ONE hand gripping the bar (S7a CU): telapak + jari melingkari batang baja.
 *  Kanvas 400x240: bar 3D di y~0,275 (jari sampai y~0,27 = melingkari bar
 *  3D itu). v2: batang baja + lengan biru lukis DIHAPUS dari kartu — bar
 *  lukis itu dobel dengan bar 3D (dua bar miring beda arah) dan lengan
 *  lukisnya terbaca sebagai "bentuk biru aneh" melayang di bawah tangan
 *  (f31). Yang tersisa hanya tangan; lengan Anatoly yang asli (push mode)
 *  mencapai bar yang sama. */
const drawGripHand = (p: Pen) => {
  // telapak di ATAS bar + 4 jari melingkari bar (terlihat di bawah bar)
  p.ell(215, 108, 34, 26, "#ffe2c2", 4);
  for (let i = 0; i < 4; i++) {
    const fx = 192 + i * 16;
    p.stroke([[fx, 118], [fx + 4, 152]], 11, "#ffe2c2");
    p.dot(fx + 5, 154, 3, "#ffe2c2");
  }
  p.stroke([[186, 96], [172, 122]], 12, "#ffe2c2"); // ibu jari
};
/** the leather lifting belt, held up (S4b): sabuk coklat melengkung +
 *  jahitan + gesper emas. Kanvas 400x200. */
const drawBelt = (p: Pen) => {
  p.stroke([[40, 100], [360, 100]], 46, "#6a4a2a");
  p.stroke([[40, 82], [360, 82]], 4, "#d8c49a");
  p.stroke([[40, 118], [360, 118]], 4, "#d8c49a");
  for (let x = 60; x < 340; x += 24) { p.dot(x, 100, 3); }
  p.poly([[330, 70], [370, 70], [370, 130], [330, 130]], "#d8a03a", 4); // gesper
  p.poly([[342, 84], [358, 84], [358, 116], [342, 116]], "#6a4a2a", 3);
  // tangan memegang ujung sabuk
  p.ell(52, 100, 24, 18, "#ffe2c2", 4);
};
/** a hammer in the teen's hand (S4): gagang kayu + kepala baja. Kanvas 200x200. */
const drawHammer = (p: Pen) => {
  p.stroke([[100, 60], [100, 180]], 14, "#8a6a44");
  p.poly([[60, 30], [140, 30], [140, 62], [60, 62]], "#4a4a52", 4);
  p.stroke([[70, 38], [130, 38]], 4, "#c9ccd2");
  p.ell(100, 120, 24, 18, "#ffe2c2", 4); // tangan menggenggam
};
/** the carried bucket (S1/S11): ember kuning + gagang baja + SATU TANGAN
 *  MENGGENGGAM gagang (kepalan + jari melingkari) — "walked in with a mop
 *  and a bucket" harus kelihatan dibawa, bukan cuma ada di lantai. Kanvas
 *  240x320: gagang y 40-70, tangan di y 55, badan ember y 100-300. */
const drawBucket = (p: Pen) => {
  // gagang baja melengkung di atas ember
  p.stroke([[60, 100], [60, 55], [180, 55], [180, 100]], 10, "#9a9aa2");
  p.stroke([[60, 48], [180, 48]], 5, "#e8e8f2");
  // badan ember: trapesium kuning + bibir + garis air
  p.poly([[62, 100], [178, 100], [168, 300], [72, 300]], "#f2c230", 4);
  p.stroke([[62, 100], [178, 100]], 10, "#d8a020");
  p.stroke([[70, 150], [170, 150]], 4, "#d8a020");
  p.poly([[72, 300], [168, 300], [164, 312], [76, 312]], "#c8951a", 3);
  // TANGAN MENGGENGGAM gagang (kepalan di tengah gagang + jari melingkari)
  p.ell(120, 55, 26, 20, "#ffe2c2", 4);
  for (let i = 0; i < 3; i++) {
    const fx = 104 + i * 16;
    p.stroke([[fx, 48], [fx, 66]], 4, "#d8a06a");
  }
};
/** chalk dust on the palms before the deadlift (S8 setup): awan putih kapur
 *  di sekitar tangan — kapur HARUS kelihatan sebelum tarik 290 kg.
 *  Kanvas 200x200, t = 0..1 (menyebar + memudar). */
const drawChalk = (p: Pen, t: number) => {
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.5, d = 12 + 42 * t + (i % 2) * 14;
    const r = (16 + 10 * (i % 3)) * (1 - 0.4 * t);
    p.ell(100 + d * Math.cos(a), 100 + d * 0.7 * Math.sin(a), r, r * 0.75, `rgba(255,255,255,${(0.9 - 0.5 * t).toFixed(3)})`, 0);
  }
  p.ell(100, 100, 22, 16, "rgba(255,255,255,0.95)", 0);
};
/** a dumbbell: two rubber balls + chrome handle. Kanvas 240x160. */
const drawDumbbell = (p: Pen) => {
  p.ell(52, 80, 34, 34, "#1b1b1f", 4);
  p.ell(188, 80, 34, 34, "#1b1b1f", 4);
  p.stroke([[52, 80], [188, 80]], 14, "#9a9aa2");
  p.stroke([[52, 74], [188, 74]], 3, "#e8e8f2");
  p.ell(52, 80, 12, 12, "#2e2a36", 0);
  p.ell(188, 80, 12, 12, "#2e2a36", 0);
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
      // S1: Anatoly walks in through the door, mop in hand, bucket beside the
      // door (3D, world.ts) — bodybuilders LAUGH in the background. Low angle
      // hook: Anatoly BIG in the middle, laughing crowd behind him.
      const at = anatolyAt(f);
      anatoly(cam, t, f, out, "neutral");
      // carried at his LEFT hand (x+0.30 = jarak jangkau lengan, dulu +0.5 —
      // gagang lewat 0,5 m dari badan jadi tangan lukis di kartu terbaca milik
      // orang lain), di bidang badannya (z+0.1, dulu +0.35 = di belakang,
      // tertutup kerumunan depan), tangan lukis di y 0,9-1,06 = tinggi tangan
      // menggantungnya (~0,95). rot -0.3: kepala pel terangkat dari lantai.
      out.fx.push({ key: "mopHook", cw: 240, ch: 640, draw: drawMop,
        x: at.x + 0.3, y: 0.9, z: at.z + 0.1, w: 0.42, h: 1.12, rot: -0.3 });
      // the bucket in his OTHER hand (gagang digenggam — kontak kelihatan).
      out.fx.push({ key: "bucketHook", cw: 240, ch: 320, draw: drawBucket,
        x: at.x - 0.4, y: 0.75, z: at.z + 0.1, w: 0.4, h: 0.55 });
      // 6 bodybuilders laughing FLANKING the door path (stills QA: the old spots
      // z=-2..-7 were BEHIND the S1 camera, which looks south at the door — the
      // hook showed an empty gym. These sit on the sightline, x -1.2..2.2, z 5.6..7.8).
      // v2: k5 (0.8,7.8) digeser ke (1.8,7.8) — dia berdiri TEPAT di garis pel
      // (x+0.5) dan pel terbaca di tangannya (f2/g1.5).
      [[-0.8, 7.0], [1.5, 7.2], [-0.2, 5.6], [2.2, 6.2], [-1.2, 6.0], [1.8, 7.8]].forEach(([x, z], k) =>
        bodybuilder(cam, t, f, out, k, x, z, "laugh"));
      break;
    }
    case "walklift": {
      // S2: Anatoly walks to the barbell (tracking side), then lifts it with
      // ONE hand like it was nothing — mop stays in his OTHER hand (the real
      // prank: he never puts the mop down). Bar rises 188-218 (liftAt).
      const at = anatolyAt(f);
      const lifting = f >= 188 && f < 226;
      if (lifting) anatoly(cam, t, f, out, "smile", { push: 0.6 - 0.6 * liftAt(f) });
      else anatoly(cam, t, f, out, f >= 205 ? "smile" : "neutral");
      out.fx.push({ key: "mopWalk", cw: 240, ch: 640, draw: drawMop,
        // v2: menempel di sisi badan (x+0.15, z-0.25 ke arah barbel) — dulu
        // +0.5/+0.35: pel melayang 0,5 m dari badan dengan tangan lukis tanpa
        // lengan (g6.5/g7.5). y 0.9: tangan lukis di 0,9-1,11 = tangan aslinya.
        x: at.x + 0.15, y: 0.9, z: at.z - 0.25, w: 0.42, h: 1.12, rot: -0.15 });
      // ember DITARUH ke lantai sebelum lift (f 180-192, pas sebelum "picked"
      // 188) — bukan hilang mendadak: y 0,75 (dibawa) -> 0,30 (di lantai).
      const bkY = f < 180 ? 0.75 : f < 192 ? 0.75 - 0.45 * smooth((f - 180) / 12) : 0.30;
      out.fx.push({ key: "bucketWalk", cw: 240, ch: 320, draw: drawBucket,
        x: at.x - 0.4, y: bkY, z: at.z - 0.25, w: 0.4, h: 0.55 });
      // gym crowd BEHIND the platform only (z<3): v2 S2 camera moved south to
      // z=6.2, so the old z 5..7 spots would stand ON the lens. North crowd
      // stays visible in the background beyond the platform.
      CROWD.filter(([, z]) => z < 3).forEach(([x, z], k) => bodybuilder(cam, t, f, out, k, x, z, f >= 188 ? "shock" : "laugh"));
      break;
    }
    case "name": {
      // S3: medium 3/4 orbit — Anatoly stands by the barbell, smug; the crowd
      // laughs around him. Barbell back on the floor (liftAt = 0 here).
      anatoly(cam, t, f, out, "smile", { headTilt: 0.1 });
      // standing with the mop planted: head ON the floor (y=0.675, h=1.35 ->
      // strings end at y~0.07), handle up, hands on the grip. (stills QA: the
      // mop stood 0.5 m away from him, alone — now at his hand, leaning in.)
      // v2: pel menempel di tangan (x 0.20, z 0.30 — dulu 0.32/-0.1, berdiri
      // sendiri 0,5 m dari badan dengan tangan lukis melayang, f12).
      out.fx.push({ key: "mopName", cw: 240, ch: 640, draw: drawMop,
        x: 0.2, y: 0.675, z: 0.3, w: 0.42, h: 1.35, rot: 0.12 });
      // crowd ON the S3 camera axis (stills QA: the wide CROWD spots fell
      // outside the narrow 9:16 horizontal fov — only 1 far bodybuilder showed.
      // These 5 stand behind the platform, on the sightline, laughing.)
      [[-1.5, -0.9], [-2.5, -2.4], [-0.8, -2.8], [-3.5, -3.2], [-2.0, -4.0]].forEach(([x, z], k) =>
        bodybuilder(cam, t, f, out, k, x, z, "laugh"));
      break;
    }
    case "flashback": {
      // S4: golden-hour village — teen Vladimir builds his gym: tractor parts,
      // car wheels, bricks (all 3D, build.ts). S4a: hinged over the wheel with
      // a hammer. S4b (f>=480): holds the horse-harness belt up, grinning.
      if (f < 480) {
        teen(cam, t, f, out, "stern", 0.6);
        out.fx.push({ key: "hammer", cw: 200, ch: 200, draw: drawHammer,
          x: -43.4, y: 1.0, z: 30.4, w: 0.35, h: 0.35 });
      } else {
        // v2: sabuk di DADA (y=0.85, dulu 1.0 = setinggi dagu/mulut remaja,
        // f18) + lebih sempit (w 0.6) supaya tidak menutup wajah.
        teen(cam, t, f, out, "grin", 0.5);
        out.fx.push({ key: "belt", cw: 400, ch: 200, draw: drawBelt,
          x: -43.4, y: 0.85, z: 30.5, w: 0.6, h: 0.3 });
      }
      // 2 village kids watch, laughing
      [[-43.3, 31.8], [-46, 33]].forEach(([x, z], k) => {
        out.places.push(person(cam, { i: 6860 + k, o: KID_O(k), okey: `kid${k}` }, x, 0, z, { side: false, mirror: false },
          { mode: "stand", expr: "laugh", blink: lidAt(t, 6860 + k, []) }, {}));
        blob(out, x, 0, z);
      });
      break;
    }
    case "years": {
      // S5: "Years later" — Anatoly in the cleaner outfit walks in and mops.
      // Crane down: he enters (f<660), then mops (mop sway 40 f, two hands on
      // the handle, bucket beside him — 3D, world.ts).
      const at = anatolyAt(f);
      anatoly(cam, t, f, out, "neutral");
      const sw = mopAt(f);
      // CONTACT FIX (4 Des): kartu Fx berpusat di y — y=0.9/h=1.12 lama membuat
      // kepala pel MELAYANG 0,39 m di atas lantai. Sekarang y=0.675/h=1.35:
      // tali pel berakhir di y~0,07 (menyentuh lantai), tangan di 0,93/0,68 m.
      out.fx.push({ key: `mopYears${Math.round(sw * 12)}`, cw: 240, ch: 640, draw: drawMop,
        x: at.x + 0.3 + sw * 0.28, y: 0.675, z: at.z - 0.35, w: 0.42, h: 1.35, rot: (sw - 0.5) * 0.18 });
      // 6 bodybuilders training around him (one with dumbbells) — on the S5
      // camera axis (stills QA: the old wide spots were out of frame, only 1 showed)
      [[-5, 2], [-4, 0], [-5.5, 1], [-3.5, -1], [7, -2], [5, -5]].forEach(([x, z], k) => {
        bodybuilder(cam, t, f, out, k, x, z, "neutral");
        if (k === 2) out.fx.push({ key: `bbBell${k}`, cw: 240, ch: 160, draw: drawDumbbell,
          x: x - 0.45, y: 0.85, z: z + 0.25, w: 0.5, h: 0.33 });
      });
      break;
    }
    case "mop": {
      // S6: two-shot truck — Anatoly mops in the foreground-left, the GIANT
      // lifts dumbbells midground-right and waves "don't touch" (waveAt).
      const at = anatolyAt(f);
      anatoly(cam, t, f, out, "neutral");
      const sw = mopAt(f);
      // CONTACT FIX (4 Des): sama seperti S5 — kepala pel di lantai (y=0.675).
      out.fx.push({ key: `mopS6_${Math.round(sw * 12)}`, cw: 240, ch: 640, draw: drawMop,
        x: at.x + 0.3 + sw * 0.28, y: 0.675, z: at.z - 0.35, w: 0.42, h: 1.35, rot: (sw - 0.5) * 0.18 });
      // S6 two-shot: the giant stands NEXT to the mopping spot (stills QA: at
      // GIANT (1.8,2.8) he was a tiny background figure; the first fix (-1.2,3.2)
      // put him 0.42 m from Anatoly (-1.5,3.5) — hidden behind him. At (0.5,2.8)
      // he is 2.1 m away, 1.2 m lateral to the camera axis: a real two-shot.)
      giant(cam, t, f, out, f >= TOLD ? "stern" : "neutral", waveAt(f), [0.5, 0, 2.8]);
      [[-6, -4], [5, -5], [-8, 2], [7, -2]].forEach(([x, z], k) =>
        bodybuilder(cam, t, f, out, 10 + k, x, z, f >= TOLD ? "shock" : "laugh"));
      break;
    }
    case "onehand": {
      // S7a (f<960): CU top-down 3/4 — ONE hand grips the bar (grip Fx card),
      // the bar rises + bends (3D, world.ts); Anatoly hinged behind it.
      // S7b (f>=960): CUT to the giant's shocked face (eyes wide, mouth open).
      if (f < 960) {
        anatoly(cam, t, f, out, "stern", { push: 0.6 - 0.6 * liftAt(f) });
        const by = barbellY(f);
        out.fx.push({ key: `grip${Math.round(by * 20)}`, cw: 400, ch: 240, draw: drawGripHand,
          x: 0, y: 0.32 + by, z: 0.12, w: 0.6, h: 0.36 });
      } else {
        // tangan ke kepala saat kaget (wave = lengan kanan naik ke sisi kepala,
        // naik bersamaan dengan shockAt — kontak + ekspresi satu paket).
        giant(cam, t, f, out, "shock", shockAt(f));
        // shock burst at his head (the jaw-drop moment)
        if (shockAt(f) > 0.3) {
          out.fx.push({ key: "shockBurst", cw: 200, ch: 200, draw: (p) => fxBurst(p, shockAt(f), "#ffd24a", 8, 12, 60),
            x: GIANT[0] + 0.5, y: 1.9, z: GIANT[2] + 0.3, w: 0.5, h: 0.5 });
        }
      }
      break;
    }
    case "comp": {
      // S8: competition — Vladimir in singlet + belt, FULL deadlift form:
      // setup hinged (push pose 1, flat back, arms vertical) -> pull
      // (pose 1->0, bar rises STRAIGHT) -> lockout upright. Judges rise their
      // hands at the lockout; the crowd cheers; medals on the table (3D).
      anatoly(cam, t, f, out, f >= 1150 ? "grin" : "stern", { comp: true, push: deadliftPose(f) });
      // kapur di telapak tangan sebelum tarik (setup 1000-1075): awan putih di
      // sekitar tangan/bar — cutaway kecil yang menjual "deadlift 290 kg".
      if (f >= 1000 && f < 1080) {
        const ct = ((f - 1000) % 18) / 18;
        out.fx.push({ key: `chalk${Math.round(ct * 6)}`, cw: 200, ch: 200, draw: (p) => drawChalk(p, ct),
          x: 0, y: 0.55, z: 0.35, w: 0.5, h: 0.5 });
      }
      JUDGES.forEach(([x, z], k) => judge(cam, t, f, out, k, x, z, judgeAt(f)));
      COMP_CROWD.forEach(([x, z], k) =>
        bodybuilder(cam, t, f, out, 20 + k, x, z, f >= 1150 ? "laugh" : "shock", f >= 1150 ? 1 : 0));
      break;
    }
    case "deadpan": {
      // S9a (f<1440): deadpan — bodybuilders smile politely but slumped
      // (smile_closed + headTilt), Anatoly smug beside them.
      // S9b (f>=1440): CUTAWAY to the glass jar — coins drop one by one
      // (3D coins, world.ts). No people in the cutaway (clean, like the
      // es-puter bucket cutaway).
      if (f < 1440) {
        anatoly(cam, t, f, out, "smile", { headTilt: 0.1 });
        [[-2.5, -1], [-0.5, 0.5], [2.5, -1]].forEach(([x, z], k) =>
          bodybuilder(cam, t, f, out, 30 + k, x, z, f >= UNLUCKILY ? "smile_closed" : "smile", 0, 0.15));
      }
      break;
    }
    case "trophy": {
      // S10: arc + rise — Anatoly raises the mop like a trophy
      // ("I train only with mop!"), crowd cheers, sparkles at the mop head.
      // v2: lengan kanan NAIK BERSAMA pel (raise=mr — dulu lengan turun,
      // pel melayang di tangan orang lain, g58.5). Gagang pel di tangan yang
      // terangkat: x 0.35, z 0.5 (di bidang badannya, menghadap kamera);
      // grip lukis di y = my-0.23 -> 0,92..1,42 m mengikuti tangan naik.
      // v2.1: sudut DIAM vertikal (rot 0) + digeser ke kanan (x 0.45) — v2
      // rot 0.5 memiringkan kepala pel ke kiri menutupi mata kanan + topi
      // (f52). Kepala pel kini tegak di sisi badan, jauh dari wajah; gagang
      // tetap di tangan kanan (tangan raise=0 di x 0.39, offset 0.06 sama
      // seperti ujung raise di g59.5). Saat raise, x kembali ke 0.35 dan
      // my naik — ujung raise (mr=1) IDENTIK dengan v2.
      const mr = mopRaiseAt(f);
      anatoly(cam, t, f, out, "grin", { headTilt: 0.1, raise: mr });
      const my = 1.15 + mr * 0.5;
      const mx = 0.45 - mr * 0.1;
      out.fx.push({ key: `mopTrophy${Math.round(mr * 12)}`, cw: 240, ch: 640, draw: drawMopTrophy,
        x: mx, y: my, z: 0.5, w: 0.42, h: 1.12, rot: 0 });
      if (mr > 0.8) {
        out.fx.push({ key: "trophyBurst", cw: 240, ch: 240, draw: (p) => fxBurst(p, mr, "#ffd24a", 10, 14, 70),
          x: 0.35, y: my + 1.0, z: 0.5, w: 0.6, h: 0.6 });
      }
      CROWD.slice(0, 10).forEach(([x, z], k) => bodybuilder(cam, t, f, out, 40 + k, x, z, "laugh", 1));
      break;
    }
    case "callback": {
      // S11a (f<1880): steadicam follow — Anatoly walks in again, the crowd
      // PARTS to let him pass (crowdPartAt shifts them sideways).
      // S11b (f>=1880): CU smiling face + end card overlay (AnatolyEasy.tsx).
      if (f < 1880) {
        const at = anatolyAt(f);
        anatoly(cam, t, f, out, "smile");
        out.fx.push({ key: "mopBack", cw: 240, ch: 640, draw: drawMop,
          x: at.x + 0.5, y: 1.0, z: at.z + 0.35, w: 0.42, h: 1.12, rot: -0.3 });
        out.fx.push({ key: "bucketBack", cw: 240, ch: 320, draw: drawBucket,
          x: at.x - 0.55, y: 0.75, z: at.z + 0.35, w: 0.4, h: 0.55 });
        const part = crowdPartAt(f);
        CROWD.forEach(([x, z], k) => {
          const px = x + (x >= 0 ? 1.6 * part : -1.6 * part);
          bodybuilder(cam, t, f, out, 50 + k, px, z, "smile");
        });
      } else {
        anatoly(cam, t, f, out, "grin", { headTilt: 0.1 });
        [[-2.0, -2], [2.0, -2]].forEach(([x, z], k) =>
          bodybuilder(cam, t, f, out, 60 + k, x, z, "laugh", 1));
      }
      break;
    }
    default: break;
  }
  void LAUGH_END; void THEN; void PICKED; void NOTHING; void HIS; void TEENAGER;
  void TRACTOR; void BRICKS; void HARNESS; void YEARS; void MOPPED; void TOLD;
  void SMILED; void LIFTED; void ONE_HAND; void BUT; void DEADLIFT_REC; void KG290;
  void MEDALS; void SHOWED_UP; void LUCKILY; void UNLUCKILY; void THINK; void COIN_JAR;
  void FIFTEEN; void NEVER_STOPPED; void MOP_LINE; void MOP_WORD; void SO; void LET_CLEAN;
  void SUBSCRIBE; void DAY; void liftAt; void barbellY; void bendAt; void deadliftPose;
  void judgeAt; void mopAt; void waveAt; void mopRaiseAt; void coinAt; void crowdPartAt;
  void shockAt; void teenAt; void GIANT; void CROWD; void COMP_CROWD; void JUDGES;
  void anatolyAt;
  return out;
};
export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
