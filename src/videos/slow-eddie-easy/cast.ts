// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for Slow Eddie.
// Slow Eddie (cream cowboy hat, brown coat, teal shirt, moustache, toothpick),
// the challenger (red torso, black cowboy hat, gold band), the three riders
// (Texas / Arizona / New Mexico), the townsfolk, the beer man with two mugs.
// Cards live on the NOINK layer so the world ink pass never outlines their quads.
// Every crowd is 3+ people, never one lonely figure (Kondo 1 Des 2026) — except
// the deliberate one-subject hook (S1) and close-ups (S4/S7/S10a), where the
// reference itself is one subject per shot.
// KUALITAS REFERENSI — VIDEO ES PUTER + RICKS CLIPS: characters are BIG in frame
// (medium/close-up dominant, 60-70% of frame height) — the cameras in story.ts
// sit close for that; the cast here keeps everyone whole and readable at those
// distances. Wajah besar, ekspresi JELAS (panik vs bosan/smug).
// Aksi HARUS realistis kayak orang beneran (skill render-realistis-3d bag. 7):
// cara menghunus (tangan ke sarung -> genggam -> tarik keluar), cara jatuh
// telungkup (condong ke depan -> lutut -> telungkup, debu mengepul), cara naik
// kuda (duduk + pegang kendali + bob), cara makan dengan sendok (sendok ke
// mulut, kunyah).
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, townsfolk, fxBurst, fxPuff, fxShadow, fxContact,
  Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import {
  FPS, D0, SHOTS, smooth, clamp01, V3,
  RULE_END, FIRST_END, EDDIE_NAMED, NOD, AFTER, CHALLENGER, DREW, HOLSTER,
  NOTFAST, LOSE, SALOON_W, BUT_RIDERS, RODE, WAY, FACE, HAND, WHEN, CATCH,
  BUT_GUN, DECIDE, DECIDED, WAITED, TWITCH, REACT, RULE_REPEAT, SUBSCRIBE, DAY,
  drawAt, fallAt, dustAt, spoonAt, twitchAt, phoneAt, ridersX, horseBob, nodAt, beerManX,
  eddieAt, challengerAt, RIDER_SPOT,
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
/** Slow Eddie: topi koboi krem + mantel coklat + kemeja teal (sash) + kumis
 *  gelap + tusuk gigi. Teal dibaca lewat sash (pita diagonal) + kerah.
 *  v3: rompi (kerah V kemeja krem + saku dada) + sabuk kulit + gesper — kostum
 *  koboi lengkap, profesi terbaca dalam 1 detik (Kondo 4 Des 2026). */
const EDDIE_O: Outfit = { jacket: "#8a5a34", pants: "#4a3426", boots: "#2a1a12", hat: "cowboy", cap: "#d8c49a", buttons: "#8a6a3a", sash: "#2f6a6a", moustache: "#2a2018", toothpick: true, skin: "#ffe2c2", vest: "#e8ddc0", gunbelt: "#4a3426" };
/** The challenger: torso merah + topi koboi hitam pita emas.
 *  v3: rompi (kerah V kemeja putih + saku) + sabuk kulit + gesper. */
const CHALL_O: Outfit = { jacket: "#c8352c", pants: "#3b3f52", boots: "#2a1a12", hat: "cowboy", cap: "#1a1a1a", buttons: "#e8c45a", moustache: "#2a2018", skin: "#f5c9a0", vest: "#f1efe6", gunbelt: "#4a3426" };
/** The three riders: warna beda-beda (biru / hijau / ungu), topi beda warna.
 *  v3: sabuk kulit + kerah V kemeja (kostum koboi lengkap). */
const RIDER_O = (v: number): Outfit => ([
  { jacket: "#3f6fb5", pants: "#3b3f52", boots: "#2a1a12", hat: "cowboy", cap: "#c9a86a", buttons: "#5a3b2a", skin: "#ffe2c2", vest: "#e8ddc0", gunbelt: "#4a3426" },
  { jacket: "#4f8a5a", pants: "#3b3f52", boots: "#2a1a12", hat: "cowboy", cap: "#8a8a86", buttons: "#3a3a40", skin: "#f5c9a0", vest: "#f1efe6", gunbelt: "#4a3426" },
  { jacket: "#7b5ac9", pants: "#3b3f52", boots: "#2a1a12", hat: "cowboy", cap: "#2e2a36", buttons: "#e8c45a", moustache: "#4a3426", skin: "#ecd0b6", vest: "#e8ddc0", gunbelt: "#4a3426" },
][v % 3] as Outfit);
/** Western townsfolk: men wear a cowboy hat, women wear hair + dress.
 *  (townsfolk() alternates tophat/bonnet — a black top hat on a Western
 *  townsman is wrong, same lesson as Manjhi's Bihar villagers.) */
const WESTERNER = (v: number): Outfit => {
  const t = townsfolk(v);
  return v % 2
    ? { ...t, skin: ["#ffe2c2", "#f5c9a0", "#ecd0b6", "#c99067"][v % 4], hat: "hair", hair: "#2a2018" }
    : { ...t, skin: ["#ffe2c2", "#f5c9a0", "#ecd0b6", "#c99067"][v % 4], hat: "cowboy", cap: ["#c9a86a", "#8a6a44", "#6a5a4a"][v % 3], buttons: "#5a3b2a" };
};
/** the beer man: apron + two mugs (S5b) */
const BEERMAN_O: Outfit = { jacket: "#e8e0d0", pants: "#3b3f52", boots: "#4a3426", hat: "cowboy", cap: "#8a6a44", buttons: "#5a3b2a", skin: "#c99067" };

/** townsfolk watching from the boardwalk (x, z) — HARUS BANYAK, tapi di tepi
 *  frame supaya subjek utama tetap satu dan jelas (gaya referensi).
 *  v3: [6,-8.5] -> [7.5,-8.5] — di S2a koboi biru itu TEPAT di belakang topi
 *  Eddie (terbaca BERDIRI DI ATAS TOPI); digeser ke tepi kanan frame. */
const BOARDWALK_N: [number, number][] = [[-6, -8.5], [-3, -8.5], [7.5, -8.5], [9, -8.5]];
const BOARDWALK_S: [number, number][] = [[-8, 8.5], [8, 8.5], [12, 8.5]];
/** saloon crowd: 2 at the bar's east end + the bartender behind it — SEMUA
 *  DALAM FRAME S5a (kamera menatap x=-20, frame ~x -21,5..-18,5 di dinding
 *  belakang). QA Video 68: posisi lama (x -24/-22/-16) semua di luar frame.
 *  v3: kepala BERTUMPUK (teal di belakang Eddie duduk + bartender tepat di
 *  atasnya = dua kepala satu badan). Disebar pakai geometri layar S5a
 *  (kamera (-16.8,2.6,-13.2), arah (-3.2,-1.6,-4.6)): teal ke kiri
 *  (screen-x -0,75), bartender ke belakang bar (z=-19,8, DI BELAKANG konter —
 *  posisi lama z=-19,3 malah DI DALAM kotak konter) di screen-x -0,10,
 *  crowd kedua ke kanan (screen-x +0,60, utuh di frame, bukan terpotong). */
const BAR_CROWD: [number, number][] = [[-21.5, -18.6], [-19.8, -18.6]];
const BARTENDER: [number, number] = [-21.5, -19.8];

/** Eddie, wherever he is. Standing: hands loose, bored/smug (half-lidded
 *  smile + toothpick). Sitting (saloon): eating, spoon cycle from story.ts.
 *  Nod: head dips once at NOD ("After you."). */
const eddie = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, opts: { look?: number; blink?: number | boolean; headTilt?: number } = {}) => {
  const swaps = [RULE_END / FPS, FIRST_END / FPS, NOD / FPS, AFTER / FPS, NOTFAST / FPS, RULE_REPEAT / FPS];
  const at = eddieAt(f);
  const blink = opts.blink !== undefined ? opts.blink : lidAt(t, 6800, swaps);
  out.places.push(person(cam, { i: 6800, o: EDDIE_O, okey: "eddie" }, at.x, at.y, at.z, { side: false, mirror: false },
    { mode: at.sitting ? "sit" : "stand", expr, blink, headTilt: opts.headTilt ?? (at.sitting ? 0 : nodAt(f) * 0.3), look: opts.look ?? 0,
      prop: null, phase: 0 },
    { mode: "march", phase: 0, stride: 1 }));
  blob(out, at.x, at.y, at.z);
};
/** the challenger: side profile facing Eddie (-x) while duelling; front view
 *  when nervous (S9) or in close-up (S10a). Falling: mode "fall" + lean,
 *  420-440, then the hard cut swaps to the prone flat card. */
const challenger = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, side = false) => {
  const swaps = [CHALLENGER / FPS, DREW / FPS, HOLSTER / FPS, BUT_GUN / FPS, DECIDE / FPS, TWITCH / FPS];
  const at = challengerAt(f);
  const fl = fallAt(f);
  const view = side ? viewOf(cam, at.x, at.z, -1, 0) : { side: false, mirror: false };
  out.places.push(person(cam, { i: 6810, o: CHALL_O, okey: "chall" }, at.x, at.y, at.z, view,
    { mode: fl > 0 ? "fall" : "stand", expr, blink: lidAt(t, 6810, swaps),
      tilt: fl * 0.55, headTilt: fl * 0.25, prop: null, phase: 0 },
    { mode: "stand", phase: 0, stride: 1 }));
  blob(out, at.x, at.y, at.z);
};
/** one onlooker, front-facing */
const onlooker = (cam: CamInfo, t: number, f: number, out: Stage, k: number, x: number, z: number, expr: Expr, wave = 0, headTilt = 0, o?: Outfit) => {
  const i = 6820 + k;
  out.places.push(person(cam, { i, o: o ?? WESTERNER(10 + k), okey: `town${k}` }, x, 0, z, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, i, []), wave, headTilt }, {}));
  blob(out, x, 0, z);
};

// ---------------- Fx drawings: props with more detail than the flat characters ----------------
/** Eddie's revolver, 3/4 AIMING view (v3) — the hook image.
 *  QA Video 68 v2: silinder menghadap kamera = DONAT / film reel (6 kamar
 *  melingkar di muka datar), laras cuma lingkaran kecil di atas, lengan
 *  tongkat diagonal kaku, tangan blob kecil. v3 (referensi foto Colt SAA
 *  asli — airgun-world, True Grit): LARAS PANJANG kelihatan (tabung baja
 *  mengarah ke penonton, miring 30° supaya panjangnya terbaca), SILINDER
 *  DARI SAMPING (bentuk memanjang + 3 kamar di sisi + flutes, bukan cakram
 *  muka), GRIP KAYU dipegang benar (jari MELINGKARI grip, jempol di sisi,
 *  telunjuk di pelatuk), LENGAN membidik natural (siku sedikit menekuk, dua
 *  segmen, bukan tongkat lurus). Kilau logam + outline tinta di semua tepi. */
const drawRevolverFront = (p: Pen) => {
  // sumbu revolver: laras mengarah ke kiri-atas (ke penonton), 30° di atas
  // horizontal. u = arah laras, v = tegak lurus (ke muka revolver).
  const u: [number, number] = [0.866, 0.5], v: [number, number] = [-0.5, 0.866];
  const at = (cx: number, cy: number, a: number, b: number): [number, number] =>
    [cx + a * u[0] + b * v[0], cy + a * u[1] + b * v[1]];
  // ---- LENGAN MEMBIDIK (dua segmen, siku sedikit menekuk) ----
  // bahu Eddie di kiri-bawah kartu -> siku -> pergelangan di grip.
  p.stroke([[30, 480], [170, 420]], 58, "#6a4a2a"); // lengan atas (mantel coklat)
  p.stroke([[170, 420], [390, 382]], 56, "#6a4a2a"); // lengan bawah
  p.stroke([[352, 388], [392, 380]], 60, "#5a3b22"); // manset (lebih gelap)
  // ---- TELAPAK (di belakang grip, digambar dulu) ----
  p.ell(412, 372, 36, 30, "#ffe2c2", 4);
  // ---- GRIP KAYU: miring ~23° dari vertikal, melebar ke bawah ----
  p.poly([[378, 312], [428, 326], [448, 424], [392, 436]], "#7a4b2a", 6);
  p.stroke([[392, 330], [428, 416]], 4, "#5a3420"); // serat kayu
  p.stroke([[404, 326], [436, 408]], 3, "#9a6a42"); // serat terang
  p.dot(414, 380, 6); // sekrup kuningan
  // ---- JARI MELINGKARI GRIP (3 jari melintang + jempol di sisi) ----
  for (let i = 0; i < 3; i++) {
    const fy = 344 + i * 24;
    p.stroke([[372, fy], [446, fy + 8]], 13, "#ffe2c2"); // jari membungkus grip
    p.stroke([[372, fy - 5], [446, fy + 3]], 3, "#d8a06a"); // bayangan jari
  }
  p.stroke([[446, 336], [452, 392]], 12, "#ffe2c2"); // jempol di sisi grip
  // ---- FRAME (baja, di atas grip) ----
  p.poly([[286, 296], [418, 296], [408, 326], [296, 326]], "#4a4a52", 4);
  // ---- SILINDER DARI SAMPING: memanjang sepanjang sumbu laras ----
  const cc: [number, number] = [330, 280];
  p.poly([at(cc[0], cc[1], -70, -35), at(cc[0], cc[1], 70, -35), at(cc[0], cc[1], 70, 35), at(cc[0], cc[1], -70, 35)], "#7a7a84", 5);
  // muka depan silinder (ujung laras) + 3 kamar di sisi + flutes
  const fe = at(cc[0], cc[1], -70, 0);
  p.ell(fe[0], fe[1], 16, 22, "#4a4a52", 4);
  p.ell(fe[0], fe[1], 8, 12, "#14141a", 0);
  for (let i = -1; i <= 1; i++) {
    const c = at(cc[0], cc[1], i * 38, 12);
    p.ell(c[0], c[1], 11, 11, "#14141a", 3);
    p.ell(c[0], c[1], 5, 5, "#000000", 0);
  }
  p.stroke([at(cc[0], cc[1], -60, -20), at(cc[0], cc[1], 60, -20)], 3, "#5a5a62"); // flute
  p.stroke([at(cc[0], cc[1], -60, 22), at(cc[0], cc[1], 60, 22)], 3, "#5a5a62"); // flute
  // ---- TOP STRAP: penghubung silinder ke laras ----
  p.poly([at(cc[0], cc[1], -64, -42), at(cc[0], cc[1], 40, -42), at(cc[0], cc[1], 40, -30), at(cc[0], cc[1], -64, -30)], "#4a4a52", 3);
  // ---- LARAS PANJANG: tabung baja dari silinder ke kiri-atas (ke penonton) ----
  // tepi atas + tepi bawah laras (meruncing ke muzzle), kilau di tepi atas.
  p.poly([[168, 172], [292, 232], [282, 258], [176, 200]], "#6a6a72", 5);
  p.stroke([[172, 176], [288, 234]], 4, "#d8d8e2"); // kilau laras
  p.stroke([[180, 196], [282, 254]], 3, "#3a3a42"); // bayangan bawah laras
  // muzzle: cincin baja + lubang gelap + front sight (bilah kecil di atas)
  p.ell(172, 186, 15, 15, "#2e2a36", 4);
  p.ell(172, 186, 9, 9, "#000000", 0);
  p.poly([[164, 168], [178, 168], [176, 150], [168, 150]], "#4a4a52", 3); // front sight
  // ---- HAMMER: cocked back di belakang atas ----
  p.stroke([[404, 282], [442, 236]], 9, "#4a4a52");
  p.dot(444, 232, 8);
  // ---- TRIGGER GUARD + picu + TELUNJUK di pelatuk ----
  p.arc(352, 336, 26, 20, 10, 170, 7, "#2e2a36");
  p.stroke([[362, 330], [368, 348]], 6, "#2e2a36"); // picu
  p.stroke([[396, 344], [370, 338]], 11, "#ffe2c2"); // telunjuk ke pelatuk
  // ---- kilau logam: busur di atas silinder ----
  p.stroke([at(cc[0], cc[1], -50, -32), at(cc[0], cc[1], 50, -32)], 5, "#d8d8e2");
};
/** a revolver, SIDE view (pointing right) — Eddie's drawn gun (S10b) */
const drawRevolverSide = (p: Pen) => {
  p.poly([[120, 120], [430, 120], [430, 152], [120, 152]], "#8a8a96", 5); // barrel
  p.stroke([[140, 126], [410, 126]], 4, "#d8d8e2"); // kilau memanjang
  p.ell(300, 136, 48, 48, "#6a6a72", 5); // cylinder
  for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; p.dot(300 + 26 * Math.cos(a), 136 + 26 * Math.sin(a), 4); }
  p.poly([[290, 150], [350, 150], [335, 280], [280, 280]], "#7a4b2a", 5); // grip
  p.stroke([[330, 120], [352, 88]], 8, "#4a4a52"); // hammer
  p.dot(352, 86, 6);
  p.stroke([[300, 152], [300, 172]], 6, "#2e2a36"); // trigger guard
};
/** the challenger's pistol, half-out of its holster (S3a/S9/S10a).
 *  draw01: 0 = in the holster, 1 = half-out.
 *  v3: sarung BUKAN KOTAK (v2: persegi panjang 100x180 = koper kecil di
 *  kaki penantang). Sekarang kantong kulit MERUNCING mengikuti bentuk pistol
 *  (lebar di mulut, menyempit ke ujung laras, bawah membulat) + belt loop +
 *  jahitan di tepi meruncing + tooling kulit (lengkung dekoratif) — terbaca
 *  sebagai HOLSTER dalam 1 detik. Jari MELINGKARI grip (garis melengkung,
 *  bukan garis lurus melintang). */
const drawPistolHalf = (draw01: number) => (p: Pen) => {
  const lift = draw01 * 46, rot = draw01 * 0.5;
  // holster: kantong kulit meruncing — mulut lebar (140-260), ujung laras
  // sempit membulat (170-230), jahitan mengikuti tepi meruncing.
  p.poly([[140, 120], [260, 120], [248, 220], [232, 292], [168, 292], [152, 220]], "#6a4b2a", 5);
  p.stroke([[154, 132], [164, 220], [176, 282]], 3, "#d8c49a"); // jahitan kiri
  p.stroke([[246, 132], [236, 220], [224, 282]], 3, "#d8c49a"); // jahitan kanan
  for (let y = 140; y < 280; y += 18) { p.dot(158 + (y - 140) * 0.08, y, 2.5); p.dot(242 - (y - 140) * 0.08, y, 2.5); }
  p.arc(200, 240, 34, 34, 200, 340, 3, "#8a5f36"); // tooling kulit (lengkung)
  p.poly([[140, 110], [260, 110], [260, 140], [140, 140]], "#5a3b22", 4); // belt loop
  p.stroke([[150, 125], [250, 125]], 3, "#3a2416"); // bayangan belt loop
  // pistol grip + hammer rising out of the holster as draw01 grows
  const gy = 120 - lift;
  p.poly([[180, gy], [225, gy], [225, gy + 60], [180, gy + 60]], "#7a4b2a", 4);
  p.stroke([[190, gy + 8], [215, gy + 52]], 3, "#5a3420"); // serat grip
  p.ell(202, gy - 8, 14, 10, "#4a4a52", 3);
  // TANGAN MENGGENGGAM grip (100% realistis — referensi fast-draw: tangan
  // menggenggam grip, jari MELINGKARI, ibu jari di sisi): kepalan kulit
  // membungkus pangkal grip, 3 garis jari MELENGKUNG + ibu jari di sisi.
  // Tangan ikut naik bersama grip (pakai gy) supaya kontak tangan-grip
  // TIDAK PERNAH lepas selama draw.
  p.ell(202, gy + 16, 30, 20, "#ffe2c2", 4); // kepalan
  for (let i = 0; i < 3; i++) {
    const fy = gy + 8 + i * 12;
    p.stroke([[182, fy], [202, fy + 4], [222, fy]], 5, "#d8a06a"); // jari melengkung
  }
  p.stroke([[228, gy + 10], [240, gy + 26]], 8, "#ffe2c2"); // ibu jari
  void rot;
};
/** S4 ECU: the leather holster, BIG, pistol half-out + stitching (freeze-frame).
 *  v3: bentuk lama = tas kulit lebar (trapesium 220x330, terbaca seperti
 *  celemek/tas). Sekarang kantong sarung RAMPING mengikuti bentuk pistol:
 *  mulut lebar di atas (120-280), menyempit ke ujung laras, bawah MEMBULAT
 *  (bukan datar), trigger guard mengintip di sisi, sabuk + gesper kuningan. */
const drawHolsterECU = (p: Pen) => {
  // belt across the top + brass buckle
  p.poly([[20, 60], [380, 60], [380, 130], [20, 130]], "#4a3426", 6);
  for (let x = 40; x < 380; x += 24) p.dot(x, 95, 3);
  p.poly([[180, 78], [220, 78], [220, 112], [180, 112]], "#d8a03a", 3); // gesper
  p.poly([[190, 88], [210, 88], [210, 102], [190, 102]], "#4a3426", 2);
  // holster body: kantong kulit ramping, mulut lebar -> ujung laras membulat
  p.poly([[120, 130], [280, 130], [268, 320], [248, 420], [200, 452], [152, 420], [132, 320]], "#6a4b2a", 7);
  p.stroke([[134, 146], [266, 146], [254, 316], [236, 406], [200, 434], [164, 406], [146, 316], [134, 146]], 3, "#e8d8a8");
  for (let i = 0; i < 14; i++) { const u = i / 13; p.dot(134 + (266 - 134) * u, 146, 2.5); }
  p.arc(200, 300, 40, 40, 200, 340, 3, "#8a5f36"); // tooling kulit
  // trigger guard mengintip di sisi kanan mulut (pistol di dalam sarung)
  p.arc(268, 170, 18, 14, 20, 160, 5, "#2e2a36");
  // pistol grip + hammer sticking out of the holster mouth
  p.poly([[170, 60], [235, 60], [245, 140], [160, 140]], "#7a4b2a", 5);
  p.stroke([[182, 70], [222, 130]], 3, "#5a3420"); // serat grip
  p.ell(202, 52, 16, 12, "#4a4a52", 3);
  p.stroke([[202, 44], [202, 22]], 7, "#4a4a52");
  // bullet loops on the belt: 3 brass cartridges
  for (let i = 0; i < 3; i++) {
    const x = 120 + i * 46;
    p.poly([[x, 150], [x + 26, 150], [x + 26, 210], [x, 210]], "#d8a03a", 3);
    p.poly([[x + 4, 132], [x + 22, 132], [x + 26, 150], [x, 150]], "#8a8a96", 3);
  }
};
/** SATU peluru BEKU di udara (S4) — brass + steel tip, garis gerak di belakang.
 *  QA Video 68: 3 peluru + sarung dalam satu kartu 1,5 m hanya menampilkan
 *  kotak kuning abstrak. Signature move ini sekarang SATU peluru besar di
 *  samping sarung, dengan garis gerak + debu, supaya dikenali dalam 1 detik. */
const drawFrozenBullet = (p: Pen) => {
  // garis gerak (speed lines) di belakang peluru
  p.stroke([[20, 100], [150, 100]], 6, "#ffffff");
  p.stroke([[50, 128], [150, 128]], 4, "rgba(255,255,255,0.65)");
  p.stroke([[70, 76], [150, 76]], 4, "rgba(255,255,255,0.65)");
  // selongsong kuningan + ujung baja, mengarah ke kanan
  const x = 170, y = 100;
  p.poly([[x, y - 26], [x + 130, y - 26], [x + 168, y], [x + 130, y + 26], [x, y + 26]], "#d8a03a", 5);
  p.poly([[x + 130, y - 26], [x + 168, y], [x + 130, y + 26]], "#c9ccd2", 4);
  p.stroke([[x + 12, y - 14], [x + 118, y - 14]], 4, "#f2d07a"); // kilau kuningan
  p.dot(x + 26, y, 7);
  // cincin dasar selongsong
  p.stroke([[x + 8, y - 26], [x + 8, y + 26]], 4, "#8a6a22");
};
/** the challenger face down in the dust (flat card, top-down view).
 *  Hat + head + red torso + splayed arms + legs + boots + pistol on the ground. */
const drawProne = (p: Pen) => {
  // dust ring under the body
  p.ell(250, 150, 210, 110, "#d8c49a", 0);
  // legs (toward the bottom of the card) + boots
  p.stroke([[220, 180], [200, 280]], 14, "#3b3f52");
  p.stroke([[280, 180], [300, 280]], 14, "#3b3f52");
  p.poly([[190, 280], [215, 280], [215, 300], [190, 300]], "#2a1a12", 3);
  p.poly([[290, 280], [315, 280], [315, 300], [290, 300]], "#2a1a12", 3);
  // torso (red) + arms splayed
  p.poly([[190, 90], [310, 90], [320, 190], [180, 190]], "#c8352c", 5);
  p.stroke([[190, 110], [120, 90]], 12, "#c8352c");
  p.stroke([[310, 110], [380, 90]], 12, "#c8352c");
  p.dot(120, 90, 8); p.dot(380, 90, 8);
  // head (tanpa topi — topi TERLEPAS, lihat di bawah) + rambut gelap
  p.ell(250, 60, 34, 30, "#f5c9a0", 4);
  p.arc(250, 58, 30, 30, 180, 360, 5, "#2a1a12"); // rambut
  // TOPI TERLEPAS: topi hitam (pita emas) tergeletak miring di tanah di
  // sebelah kiri badan (bukan di kepala) — aturan 100% realistis: orang
  // jatuh tertelungkup, topinya lepas. (v1: topi masih menempel di kepala.)
  p.rot = [0.35, 110, 150];
  p.ell(110, 150, 58, 16, "#1a1a1a", 4); // brim (miring)
  p.poly([[78, 150], [142, 150], [142, 128], [78, 128]], "#1a1a1a", 4); // crown
  p.stroke([[78, 142], [142, 142]], 5, "#e8c45a"); // pita emas
  p.rot = null;
  // pistol on the ground beside the right hand, half-out of the holster
  // v3: dulu cuma batang abu + grip coklat kecil (terbaca seperti palu).
  // Sekarang pistol utuh tergeletak miring: laras baja + silinder + grip
  // kayu + hammer, lebih besar supaya dikenali dalam 1 detik.
  p.rot = [0.12, 415, 150];
  p.poly([[372, 128], [452, 128], [452, 146], [372, 146]], "#8a8a96", 4); // laras
  p.stroke([[380, 132], [444, 132]], 3, "#d8d8e2"); // kilau laras
  p.ell(412, 137, 20, 20, "#6a6a72", 4); // silinder
  for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; p.dot(412 + 11 * Math.cos(a), 137 + 11 * Math.sin(a), 2.5); }
  p.poly([[404, 146], [428, 146], [420, 196], [398, 196]], "#7a4b2a", 4); // grip kayu
  p.stroke([[410, 152], [414, 190]], 3, "#5a3420"); // serat grip
  p.stroke([[428, 128], [440, 112]], 6, "#4a4a52"); // hammer
  p.dot(442, 110, 5);
  p.rot = null;
};
/** the phone, sliding and falling (S8): dark slab + lit screen WITH APP ICONS.
 *  QA Video 68: layar polos biru + 2 garis, berdiri tegak seperti
 *  penggaris/pembatas buku. Sekarang: sudut membulat, status bar (jam +
 *  baterai), 6 ikon aplikasi berwarna + home bar — terbaca sebagai HP dalam
 *  1 detik. Kartu dipasang MIRING (rot) saat meluncur dari tepi meja. */
const drawPhone = (p: Pen) => {
  // bodi: persegi panjang bersudut membulat (200 x 320)
  p.poly([[60, 20], [140, 20], [150, 30], [150, 290], [140, 300], [60, 300], [50, 290], [50, 30]], "#1a1a22", 5);
  // layar
  p.poly([[62, 44], [138, 44], [138, 276], [62, 276]], "#7ab8ff", 3);
  // status bar: jam + baterai
  p.stroke([[70, 56], [96, 56]], 5, "#ffffff");
  p.poly([[122, 50], [134, 50], [134, 60], [122, 60]], "#ffffff", 2);
  p.dot(136, 55, 2);
  // 6 ikon aplikasi (2 baris x 3)
  const icons: [number, number, string][] = [
    [72, 84, "#e84a4a"], [100, 84, "#4a9a4a"], [128, 84, "#e8c33a"],
    [72, 126, "#7a5ac9"], [100, 126, "#e88a3a"], [128, 126, "#3a8ac9"],
  ];
  for (const [ix, iy, col] of icons) p.poly([[ix - 11, iy - 11], [ix + 11, iy - 11], [ix + 11, iy + 11], [ix - 11, iy + 11]], col, 2);
  // baris teks (nama aplikasi) + home bar
  p.stroke([[70, 168], [130, 168]], 4, "rgba(255,255,255,0.8)");
  p.stroke([[78, 184], [122, 184]], 4, "rgba(255,255,255,0.6)");
  p.stroke([[86, 262], [114, 262]], 5, "#ffffff");
  // tombol samping
  p.stroke([[50, 90], [50, 130]], 4, "#4a4a52");
};
/** LENGAN + BAHU si pemilik HP (S8) — v3: tangan v2 = mitten putih MELAYANG
 *  (telapak + jari, tanpa lengan/badan). Sekarang SATU gambar utuh: bahu +
 *  dada (kemeja koboi biru) di sudut kanan-atas kartu -> lengan baju -> lengan
 *  bawah (kulit) -> pergelangan -> TANGAN. Dipakai bersama oleh drawWaitArm
 *  (telapak terbuka menunggu) dan drawGripArm (tangan menggenggam HP) supaya
 *  pergantian di momen tangkap mulus (lengan sama, hanya tangan berubah). */
const armBase = (p: Pen) => {
  // bahu + dada (kemeja koboi biru) di sudut kanan-BAWAH — y dunia ~0.3,
  // di bawah tepi meja, jadi tidak menutupi meja/HP di still S8 (v3.1: bahu
  // lama di kanan-atas jadi kotak biru di atas meja). Bentuk bahu membulat.
  p.ell(525, 500, 95, 115, "#3f6fb5", 5);
  p.poly([[480, 400], [570, 400], [545, 460], [505, 460]], "#e8ddc0", 3); // kerah V krem
  p.stroke([[470, 440], [520, 500]], 3, "#2f5a8a"); // lipatan bahu
  // lengan baju (biru) bahu -> manset (siku menekuk di (410,210))
  p.stroke([[520, 450], [410, 210]], 70, "#3f6fb5");
  p.stroke([[480, 400], [430, 240]], 74, "#2f5a8a"); // bayangan lengan
  p.stroke([[418, 196], [398, 224]], 6, "#2f5a8a"); // manset
  // lengan bawah (kulit) manset -> pergelangan
  p.stroke([[405, 215], [312, 308]], 48, "#ffe2c2");
  p.stroke([[405, 228], [312, 318]], 8, "#d8a06a"); // bayangan lengan bawah
};
/** tangan MENUNGGU di bawah tepi meja (S8a): telapak menghadap ke atas,
 *  jari siap menggenggam — HP jatuh dari atas ke telapak ini. */
const drawWaitArm = (p: Pen) => {
  armBase(p);
  // telapak terbuka (menghadap ke atas) + 4 jari melengkung ke atas + jempol
  p.ell(300, 322, 52, 42, "#ffe2c2", 5);
  for (let i = 0; i < 4; i++) {
    const x = 262 + i * 26;
    p.stroke([[x, 300], [x - 4, 252], [x - 10, 226]], 16, "#ffe2c2"); // jari ke atas
    p.dot(x - 10, 222, 4, "#ffe2c2");
  }
  p.stroke([[340, 330], [378, 282]], 16, "#ffe2c2"); // jempol
  p.dot(380, 278, 4, "#ffe2c2");
};
/** tangan MENGGENGGAM HP (S8a akhir + S8b): HP DI DALAM tangan — jari
 *  melingkari sisi HP, jempol menekan muka HP, pangkal HP di telapak.
 *  HP miring 15° (baru ditangkap), layar + ikon aplikasi kelihatan. */
const drawGripArm = (p: Pen) => {
  armBase(p);
  // telapak di belakang HP (pangkal HP bertumpu di telapak)
  p.ell(300, 372, 54, 40, "#ffe2c2", 5);
  // HP: bodi gelap + layar biru + 6 ikon, miring 15° (rotasi di sekitar tengah)
  p.rot = [-0.26, 300, 300];
  p.poly([[252, 200], [348, 200], [348, 404], [252, 404]], "#1a1a22", 5);
  p.poly([[260, 218], [340, 218], [340, 386], [260, 386]], "#7ab8ff", 3);
  p.stroke([[268, 232], [292, 232]], 4, "#ffffff"); // status bar
  p.poly([[322, 226], [332, 226], [332, 236], [322, 236]], "#ffffff", 2);
  const icons: [number, number, string][] = [
    [272, 262, "#e84a4a"], [300, 262, "#4a9a4a"], [328, 262, "#e8c33a"],
    [272, 296, "#7a5ac9"], [300, 296, "#e88a3a"], [328, 296, "#3a8ac9"],
  ];
  for (const [ix, iy, col] of icons) p.poly([[ix - 10, iy - 10], [ix + 10, iy - 10], [ix + 10, iy + 10], [ix - 10, iy + 10]], col, 2);
  p.stroke([[268, 336], [332, 336]], 4, "rgba(255,255,255,0.8)");
  p.stroke([[282, 372], [318, 372]], 4, "#ffffff"); // home bar
  p.rot = null;
  // JARI MELINGKARI sisi HP (ujung jari kelihatan di muka HP) + jempol menekan
  for (let i = 0; i < 3; i++) {
    const fy = 282 + i * 30;
    p.stroke([[248, fy], [276, fy + 4], [300, fy]], 13, "#ffe2c2"); // jari kiri melingkari
    p.stroke([[352, fy + 6], [326, fy + 2]], 13, "#ffe2c2"); // jari kanan melingkari
  }
  p.stroke([[268, 396], [330, 388]], 14, "#ffe2c2"); // jempol menekan muka HP
};
/** two mugs of beer on a tray (S5b, carried by the beer man) — 100%
 *  realistis: mug DI ATAS NAMPAN, tangan memegang nampan (bukan mug
 *  melayang di samping badan). Kanvas 300x200: mug y 60-180, nampan y 180-195,
 *  tangan di kedua ujung nampan. */
const drawTwoMugs = (p: Pen) => {
  for (let i = 0; i < 2; i++) {
    const x = 40 + i * 130;
    p.poly([[x, 60], [x + 90, 60], [x + 90, 180], [x, 180]], "#d8a03a", 5); // amber beer
    p.ell(x + 45, 60, 46, 20, "#ffffff", 4); // foam
    p.ell(x + 45, 52, 30, 14, "#ffffff", 0);
    p.arc(x + 92, 120, 22, 22, 270, 90, 6, "#c9ccd2"); // handle
    p.stroke([[x + 10, 80], [x + 80, 80]], 4, "rgba(255,255,255,0.5)");
  }
  p.poly([[16, 180], [284, 180], [284, 196], [16, 196]], "#8a6a44", 4); // nampan kayu
  p.ell(30, 188, 18, 12, "#c99067", 4); // tangan kiri di ujung nampan
  p.ell(270, 188, 18, 12, "#c99067", 4); // tangan kanan di ujung nampan
};
/** bowl of beans + spoon (S5a, on the saloon table) */
const drawBowl = (p: Pen) => {
  p.ell(100, 90, 70, 34, "#3a6ab5", 5); // blue bowl
  p.ell(100, 82, 58, 22, "#8a5a34", 3); // beans
  for (const [bx, by] of [[80, 78], [100, 84], [120, 78], [90, 88], [112, 88]] as const) p.dot(bx, by, 5);
};
const drawSpoon = (p: Pen) => {
  p.stroke([[100, 20], [100, 130]], 10, "#c9ccd2"); // handle
  p.ell(100, 150, 22, 30, "#c9ccd2", 4); // spoon bowl
  p.ell(100, 150, 12, 18, "#e8ecf2", 0);
  // TANGAN MENGGENGGAM gagang sendok (100% realistis — sendok DI TANGAN,
  // bukan melayang): kepalan kulit di gagang + 3 garis jari.
  p.ell(100, 78, 26, 20, "#ffe2c2", 4); // kepalan
  for (let i = 0; i < 3; i++) {
    const fy = 70 + i * 10;
    p.stroke([[82, fy], [118, fy]], 4, "#d8a06a"); // garis jari
  }
};

/** everything with a face in shot `id` at time t (frame f) */
export const stage = (id: number, t: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1];
  LNAME = s.light;
  findSun(cam, SUN);
  void smooth;
  switch (s.crowd) {
    case "hook":
      // S1: Eddie alone, centre frame — revolver BIG, pointed at the viewer.
      // v2 (CAM29 low angle, kamera y=0,45, z=3,4): kartu revolver LEBIH KECIL
      // (0,55 m) + lebih dekat ke Eddie (x=0,35, z=1,6) — pada kamera rendah,
      // kartu 1,0 m di z=2,4 memenuhi SETENGAH frame dan grip keluar tepi.
      // Revolver tetap TERBACA (silinder + 6 kamar + laras + hammer + grip).
      eddie(cam, t, f, out, "stern");
      out.fx.push({ key: "revolverFront", cw: 600, ch: 500, draw: drawRevolverFront,
        x: 0.35, y: 1.15, z: 1.6, w: 0.55, h: 0.47 });
      // 2 townsfolk at the boardwalk edges — DALAM frame (frame S1 ~x -2,9..2,9
      // di z=-8,5; posisi lama x=-3 terpotong tepi kiri).
      [[-2.2, -8.5], [2.2, -8.5]].forEach(([x, z], k) => onlooker(cam, t, f, out, k, x, z, "neutral"));
      break;
    case "stand":
      // S2: Eddie stands, hands loose, bored/smug — nods once at NOD ("After you").
      eddie(cam, t, f, out, f >= NOD ? "smile" : "neutral", { blink: f >= NOD ? 0.5 : undefined });
      BOARDWALK_N.forEach(([x, z], k) => onlooker(cam, t, f, out, k, x, z, "neutral"));
      break;
    case "duel":
      if (f < 440) {
        // S3a: two-shot — Eddie (front, bored) vs challenger (side, drawing).
        // The pistol follows drawAt: hand -> holster -> grip -> half-out.
        eddie(cam, t, f, out, "smile", { blink: 0.5 });
        challenger(cam, t, f, out, "stern", true);
        const d = drawAt(f);
        // v3: sarung DI PINGGUL penantang (x=1.55, 0.25 m di kiri badan, y=0.95
        // = pinggang) — v2 di (1.38,0.85,0.35) melayang di kaki, terbaca koper.
        out.fx.push({ key: `pistolHalf${Math.round(d * 20)}`, cw: 400, ch: 320, draw: drawPistolHalf(d),
          x: 1.55, y: 0.95 + d * 0.22, z: 0.2, w: 0.55, h: 0.44 });
      } else {
        // S3b: the challenger is DOWN — prone flat card + dust + his pistol
        // on the ground; Eddie stands over the scene, unhurried.
        // QA Video 68: kartu y=0,06 = permukaan jalan (z-fighting) — naik ke 0,12.
        eddie(cam, t, f, out, "smile", { blink: 0.5 });
        out.fx.push({ key: "prone3", cw: 500, ch: 320, draw: drawProne,
          x: 1.8, y: 0.12, z: 0.3, w: 2.2, h: 1.4, flat: true, rot: 0 });
        if (dustAt(f) > 0.01) {
          out.fx.push({ key: `dust3_${Math.round(dustAt(f) * 10)}`, cw: 300, ch: 300,
            draw: (p) => fxPuff(p, dustAt(f)), x: 1.8, y: 0.5, z: 0.3, w: 1.6, h: 1.6, soft: true });
        }
      }
      break;
    case "holster":
      // S4: ECU — the holster, BIG, pistol half-out + SATU peluru BEKU di udara.
      // QA Video 68: kartu 1,5 m pada jarak 1,5 m hanya menampilkan kotak kuning
      // abstrak (close-up sabuk peluru). Sekarang: sarung di pinggul kiri frame,
      // SATU peluru beku di kanan dengan garis gerak, debu di bawah — semua
      // terbaca dalam 1 detik (kamera S4a dimundurkan ke 3,4 m, story.ts).
      out.fx.push({ key: "holsterECU", cw: 400, ch: 500, draw: drawHolsterECU,
        x: 1.55, y: 0.95, z: 0.2, w: 0.75, h: 0.95 });
      out.fx.push({ key: "frozenBullet", cw: 400, ch: 200, draw: drawFrozenBullet,
        x: 2.3, y: 1.2, z: 0.35, w: 0.5, h: 0.26 });
      out.fx.push({ key: "holsterDust", cw: 200, ch: 200,
        draw: (p) => fxPuff(p, 0.4), x: 2.3, y: 0.55, z: 0.3, w: 0.7, h: 0.7, soft: true });
      break;
    case "saloon":
      if (f < 700) {
        // S5a: Eddie sits at the table, eating beans with a spoon, SLOW.
        // Bowl on the table (di dekat Eddie, bukan di tepi kanan frame —
        // mangkuk lama x=-19,4 keluar tepi kanan); sendok DI TANGAN, jalurnya
        // DIAGONAL dari mangkuk ke mulut Eddie (bukan naik vertikal di tepi
        // meja — referensi makan sup: sendok di tangan masuk ke mulut, siku
        // di meja). sp=0 di mangkuk, sp=1 di mulut.
        eddie(cam, t, f, out, "neutral");
        out.fx.push({ key: "bowl", cw: 200, ch: 160, draw: drawBowl,
          x: -19.7, y: 0.82, z: -16.2, w: 0.45, h: 0.36 });
        const sp = spoonAt(f);
        // v2b: ujung jalur lama (-20,1,1,35,-17,6) 0,2 m di SELATAN mulut Eddie
        // — dari kamera tenggara, sendok jatuh 0,2 m ke KIRI wajah (kelihatan
        // dipegang patron bar). v2c: mulut Eddie DUDUK di y≈0,95 (bukan 1,35
        // — dia duduk di kursi, kepala di y≈1,0) — ujung jalur lama 0,4 m DI
        // ATAS mulut. Sekarang ujung di (-20,0,0,95,-17,7) = tepat di mulut
        // duduk (0,1 m di depan wajah, supaya kartu sendok tidak tertutup
        // kartu Eddie). Render still S5a di f=662 (sp=1, sendok di mulut).
        out.fx.push({ key: `spoon${Math.round(sp * 12)}`, cw: 200, ch: 200, draw: drawSpoon,
          x: -19.7 - sp * 0.3, y: 0.85 + sp * 0.1, z: -16.2 - sp * 1.5, w: 0.3, h: 0.3 });
        BAR_CROWD.forEach(([x, z], k) => onlooker(cam, t, f, out, 30 + k, x, z, "neutral"));
        onlooker(cam, t, f, out, 40, BARTENDER[0], BARTENDER[1], "grin"); // the bartender
      } else {
        // S5b: reverse to the south window — the beer man hurries past outside
        // carrying two mugs, while Eddie eats slowly inside (off-frame here).
        const bx = beerManX(f);
        const view = viewOf(cam, bx, -10.5, 1, 0);
        out.places.push(person(cam, { i: 6850, o: BEERMAN_O, okey: "beerman" }, bx, 0, -10.5, view,
          { mode: "stroll", expr: "neutral", blink: lidAt(t, 6850, []), phase: ((f - 700) * 2 / FPS) % 1 },
          { mode: "march", phase: ((f - 700) * 2 / FPS) % 1, stride: 0.9 }));
        blob(out, bx, 0, -10.5);
        // v2b: mug lama di (bx,1,02,-10,15) — z=-10,15 di UTARA penunggang
        // (kamera di selatan) = di BELAKANG badan, mug kedua tertutup torso +
        // urutan render transparan menaruh penunggang di atas mug. Sekarang
        // nampan di DEPAN dada (barat, arah jalan) + sedikit ke selatan
        // (ke arah kamera): (bx-0,35, 1,02, -10,6) — kedua mug di depan torso.
        out.fx.push({ key: "twoMugs", cw: 300, ch: 200, draw: drawTwoMugs,
          x: bx - 0.35, y: 1.02, z: -10.6, w: 0.6, h: 0.4 });
      }
      break;
    case "riders":
      // S6: three riders ride FORWARD into town (x 45 -> 22), canter bob,
      // blankets labelled by state (the horses carry the labels, build.ts).
      // Dust kicks up behind them; townsfolk watch from the boardwalk.
      // QA Video 68: (1) offset kuda (world.ts) vs penunggang (di sini) TIDAK
      // SAMA — penunggang ke-3 tanpa kuda, kuda ke-3 tanpa penunggang; sekarang
      // keduanya pakai RIDER_SPOT (story.ts). (2) mode "march" membuat mereka
      // tampak berdiri/melayang — sekarang mode "ride" (toon.ts): duduk di
      // pelana, kaki menggantung ke sanggurdi, tangan pegang kendali. Kartu
      // digeser +0,5 m ke arah kamera (sisi selatan) supaya kaki terlihat di
      // depan badan kuda, bukan tersembunyi di baliknya; kaki di sanggurdi
      // (y=0,95, bukan 1,45) supaya proporsi penunggang vs kuda benar.
      for (let k = 0; k < 3; k++) {
        const [dx, dz] = RIDER_SPOT[k];
        const rx = ridersX(f) + dx, rz = dz;
        const bob = horseBob(f) * 0.12;
        const view = viewOf(cam, rx, rz, -1, 0);
        out.places.push(person(cam, { i: 6860 + k, o: RIDER_O(k), okey: `rider${k}` }, rx, 0.95 + bob, rz + 0.38, view,
          { mode: "sit", expr: "stern", blink: lidAt(t, 6860 + k, [RODE / FPS]), phase: 0 },
          { mode: "ride", phase: 0, stride: 1 }));
        blob(out, rx, 0, rz);
        if (f > 790) {
          out.fx.push({ key: `riderDust${k}_${Math.round(f / 15)}`, cw: 200, ch: 200,
            draw: (p) => fxPuff(p, 0.5), x: rx + 2.5, y: 0.4, z: rz, w: 1.4, h: 1.4, soft: true });
        }
      }
      BOARDWALK_S.forEach(([x, z], k) => onlooker(cam, t, f, out, 50 + k, x, z, "shock"));
      break;
    case "poster":
      // S7: CU Eddie — smug, half-lidded, eyes glancing DOWN at the hand
      // (look=-0.6); the WANTED poster is a 3D group beside him (build.ts).
      eddie(cam, t, f, out, "smile", { look: -0.6, blink: 0.5 });
      break;
    case "phone":
      // v3: HP TERGELETAK DATAR di meja (v2: balok berdiri tegak melayang di
      // depan meja), meluncur ke tepi selatan lalu terjungkal jatuh; tangan
      // + LENGAN + BAHU (v2: mitten putih melayang) menunggu di bawah tepi,
      // lalu MENGGENGGAM HP (jari melingkari, HP di dalam tangan).
      // Tangkap di f=993 — tepat sebelum kata "catch" (f=995). phoneAt (story.ts)
      // sudah di-retime: pa=1 di f=993.
      if (f < 1043) {
        const pa = phoneAt(f);
        if (pa < 1) {
          // HP datar di meja (layar ke atas), meluncur ke tepi (pa 0->0.5),
          // lalu terjungkal jatuh (pa 0.5->1): turun + ke selatan + berputar.
          const slide = Math.min(pa / 0.5, 1);
          const fall = Math.max(0, (pa - 0.5) / 0.5);
          out.fx.push({ key: `phoneFlat${Math.round(pa * 20)}`, cw: 200, ch: 320, draw: drawPhone,
            x: 8, y: 0.84 - fall * 0.24, z: -8.15 + slide * 0.53 + fall * 0.2, w: 0.18, h: 0.36,
            flat: true, rot: 0.3 + fall * 0.8 });
          out.fx.push({ key: `waitArm${Math.round(pa * 12)}`, cw: 600, ch: 600, draw: drawWaitArm,
            x: 8, y: 0.62, z: -7.45, w: 1.0, h: 1.0 });
        } else {
          // sudah ditangkap (f>=993): lengan + tangan menggenggam HP
          out.fx.push({ key: "gripArmA", cw: 600, ch: 600, draw: drawGripArm,
            x: 8, y: 0.62, z: -7.45, w: 1.0, h: 1.0 });
        }
      } else {
        // S8b: close-up tangan menggenggam HP yang tertangkap
        out.fx.push({ key: "gripArmB", cw: 600, ch: 600, draw: drawGripArm,
          x: 8, y: 0.62, z: -7.45, w: 1.0, h: 1.0 });
      }
      break;
    case "nervous":
      // S9: the challenger, medium — PANIC (gold-ringed wide eyes, blue sweat,
      // gritted teeth), hand hovering at the holster, indecision.
      challenger(cam, t, f, out, "panic", false);
      // v3: sarung DI PINGGUL (1.55,0.95,0.2) — v2 melayang di kaki (koper).
      out.fx.push({ key: "hoverHand", cw: 400, ch: 320, draw: drawPistolHalf(0.15),
        x: 1.55, y: 0.95, z: 0.2, w: 0.55, h: 0.44 });
      BOARDWALK_N.slice(0, 2).forEach(([x, z], k) => onlooker(cam, t, f, out, 60 + k, x, z, "nervous"));
      break;
    case "twitch":
      if (f < 1395) {
        // S10a: CU the challenger's hand at the holster — ONE visible twitch.
        // v2b: shot lama HANYA men-stage kartu sarung — penantang TIDAK ADA
        // di frame (sarung melayang di jalan kosong). Sekarang penantang
        // BERDIRI di samping sarung (ekspresi nervous, tangan di holster):
        // sarung (tengah-kiri) + badan penantang (kanan) SAMA-SAMA di frame.
        challenger(cam, t, f, out, "nervous", false);
        const tw = twitchAt(f);
        // v3: sarung DI PINGGUL (1.55,0.95,0.2) — v2 melayang di kaki (koper).
        out.fx.push({ key: `twitchHand${Math.round(tw * 10)}`, cw: 400, ch: 320, draw: drawPistolHalf(0.15),
          x: 1.55 + tw * 0.04, y: 0.95, z: 0.2, w: 0.55, h: 0.44 });
        out.fx.push({ key: "twitchBurst", cw: 200, ch: 200, draw: (p) => fxBurst(p, 0.5, "#ffd24a", 6, 10, 50),
          x: 1.8 - 0.2 + tw * 0.04, y: 1.0, z: 0.4, w: 0.5, h: 0.5 });
      } else {
        // S10b: top-down — the challenger is DOWN again.
        // QA Video 68: (1) kartu prone y=0,06 = permukaan jalan -> garis-garis
        // z-fighting; naik ke y=0,12. (2) figur KECIL dari 10 m — kamera turun
        // ke 8 m (story.ts) + kartu diperbesar (2,6 x 1,65) supaya figur
        // telungkup + pistol di sampingnya terbaca. (3) kartu Eddie TEGAK tidak
        // terbaca dari top-down (billboard tegak = edge-on dari atas) dan
        // revolver melayang tanpa tangan — keduanya DIHAPUS dari shot ini;
        // "Eddie sudah menghunus" tersirat dari penantang yang telungkup.
        out.fx.push({ key: "prone10", cw: 500, ch: 320, draw: drawProne,
          x: 1.8, y: 0.12, z: 0.3, w: 2.6, h: 1.65, flat: true, rot: 0 });
        if (dustAt(f) > 0.01) {
          out.fx.push({ key: `dust10_${Math.round(dustAt(f) * 10)}`, cw: 300, ch: 300,
            draw: (p) => fxPuff(p, dustAt(f)), x: 1.8, y: 0.5, z: 0.3, w: 1.6, h: 1.6, soft: true });
        }
      }
      break;
    case "pov":
      // S11: long POV down the street — a tiny challenger waits far ahead,
      // the next duellist (red, small in the barrel opening).
      // QA Video 68 v1: penantang di x=18 (24 m) KECIL tak terbaca di dalam
      // lingkaran — didekatkan ke x=12 (~15 m) supaya terbaca sebagai orang.
      // v2 stills: di x=12 masih KECIL (~12% tinggi frame) — didekatkan lagi
      // ke x=10 (~13 m dari kamera tengah shot, ~15% tinggi frame).
      out.places.push(person(cam, { i: 6890, o: CHALL_O, okey: "challFar" }, 10, 0, 0, { side: false, mirror: false },
        { mode: "stand", expr: "stern", blink: lidAt(t, 6890, []) }, {}));
      blob(out, 10, 0, 0);
      break;
    case "callback":
      // S12: Eddie CU, smug — the rule repeated; townsfolk celebrate behind.
      // QA Video 68 v1: onlooker di (-2,6,-8,5) terpotong aneh di tepi kiri
      // frame (karakter kuning misterius) — sekarang 2 onlooker di posisi yang
      // PENUH di dalam frame S12 (frame ~x -3,6..1,2 di z=-8,5).
      eddie(cam, t, f, out, "smile", { blink: 0.5, headTilt: 0.1 });
      [[-2.0, -8.5], [-0.2, -8.5]].forEach(([x, z], k) => onlooker(cam, t, f, out, 70 + k, x, z, "laugh", 1));
      break;
    default: break;
  }
  void RULE_END; void FIRST_END; void EDDIE_NAMED; void AFTER; void CHALLENGER;
  void DREW; void HOLSTER; void NOTFAST; void LOSE; void SALOON_W; void BUT_RIDERS;
  void RODE; void WAY; void FACE; void HAND; void WHEN; void CATCH;
  void BUT_GUN; void DECIDE; void DECIDED; void WAITED; void TWITCH; void REACT;
  void RULE_REPEAT; void SUBSCRIBE; void DAY; void NOD;
  void eddieAt; void challengerAt; void D0;
  return out;
};
export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
