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
  eddieAt, challengerAt,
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
 *  gelap + tusuk gigi. Teal dibaca lewat sash (pita diagonal) + kerah. */
const EDDIE_O: Outfit = { jacket: "#8a5a34", pants: "#4a3426", boots: "#2a1a12", hat: "cowboy", cap: "#d8c49a", buttons: "#8a6a3a", sash: "#2f6a6a", moustache: "#2a2018", toothpick: true, skin: "#ffe2c2" };
/** The challenger: torso merah + topi koboi hitam pita emas */
const CHALL_O: Outfit = { jacket: "#c8352c", pants: "#3b3f52", boots: "#2a1a12", hat: "cowboy", cap: "#1a1a1a", buttons: "#e8c45a", moustache: "#2a2018", skin: "#f5c9a0" };
/** The three riders: warna beda-beda (biru / hijau / ungu), topi beda warna */
const RIDER_O = (v: number): Outfit => ([
  { jacket: "#3f6fb5", pants: "#3b3f52", boots: "#2a1a12", hat: "cowboy", cap: "#c9a86a", buttons: "#5a3b2a", skin: "#ffe2c2" },
  { jacket: "#4f8a5a", pants: "#3b3f52", boots: "#2a1a12", hat: "cowboy", cap: "#8a8a86", buttons: "#3a3a40", skin: "#f5c9a0" },
  { jacket: "#7b5ac9", pants: "#3b3f52", boots: "#2a1a12", hat: "cowboy", cap: "#2e2a36", buttons: "#e8c45a", moustache: "#4a3426", skin: "#ecd0b6" },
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
 *  frame supaya subjek utama tetap satu dan jelas (gaya referensi). */
const BOARDWALK_N: [number, number][] = [[-6, -8.5], [-3, -8.5], [6, -8.5], [9, -8.5]];
const BOARDWALK_S: [number, number][] = [[-8, 8.5], [8, 8.5], [12, 8.5]];
/** saloon crowd: 3 at the bar + the bartender (S5a background) */
const BAR_CROWD: [number, number][] = [[-24, -19.2], [-22, -19.2], [-16, -19.2]];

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
/** Eddie's revolver, FRONT view (muzzle at the viewer) — the hook image.
 *  Big cylinder + barrel ring facing camera, wooden grip below. */
const drawRevolverFront = (p: Pen) => {
  // grip behind the cylinder (drawn first)
  p.poly([[270, 300], [330, 300], [350, 470], [250, 470]], "#7a4b2a", 6);
  // cylinder: dark outer ring, steel ring, black bore
  p.ell(300, 200, 130, 130, "#2e2a36", 6);
  p.ell(300, 200, 100, 100, "#8a8a96", 4);
  p.ell(300, 200, 62, 62, "#14141a", 4);
  p.ell(300, 200, 30, 30, "#000000", 0);
  // steel highlight arc (kilau logam)
  p.arc(300, 200, 84, 84, 200, 320, 8, "#d8d8e2");
  // hammer spur on top
  p.stroke([[300, 70], [300, 40]], 10, "#4a4a52");
  p.dot(300, 36, 8);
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
 *  draw01: 0 = in the holster, 1 = half-out. */
const drawPistolHalf = (draw01: number) => (p: Pen) => {
  const lift = draw01 * 46, rot = draw01 * 0.5;
  // holster: brown leather, stitched edge, belt loop
  p.poly([[150, 120], [250, 120], [250, 300], [150, 300]], "#6a4a2a", 5);
  p.stroke([[162, 130], [162, 290]], 3, "#d8c49a");
  p.stroke([[238, 130], [238, 290]], 3, "#d8c49a");
  for (let y = 140; y < 290; y += 18) { p.dot(162, y, 2.5); p.dot(238, y, 2.5); }
  p.poly([[140, 110], [260, 110], [260, 140], [140, 140]], "#5a3b22", 4); // belt loop
  // pistol grip + hammer rising out of the holster as draw01 grows
  const gy = 120 - lift;
  p.poly([[180, gy], [225, gy], [225, gy + 60], [180, gy + 60]], "#7a4b2a", 4);
  p.ell(202, gy - 8, 14, 10, "#4a4a52", 3);
  void rot;
};
/** S4 ECU: the leather holster, BIG, pistol half-out + stitching (freeze-frame) */
const drawHolsterECU = (p: Pen) => {
  // belt across the top
  p.poly([[20, 60], [380, 60], [380, 130], [20, 130]], "#4a3426", 6);
  for (let x = 40; x < 380; x += 24) p.dot(x, 95, 3);
  // holster body: tooled leather with a stitched border
  p.poly([[90, 130], [310, 130], [330, 330], [290, 460], [110, 460], [70, 330]], "#6a4a2a", 7);
  p.stroke([[104, 146], [296, 146], [314, 326], [282, 444], [118, 444], [86, 326], [104, 146]], 3, "#e8d8a8");
  for (let i = 0; i < 14; i++) { const u = i / 13; p.dot(104 + (296 - 104) * u, 146, 2.5); }
  // pistol grip + hammer sticking out of the holster mouth
  p.poly([[170, 60], [235, 60], [245, 140], [160, 140]], "#7a4b2a", 5);
  p.ell(202, 52, 16, 12, "#4a4a52", 3);
  p.stroke([[202, 44], [202, 22]], 7, "#4a4a52");
  // bullet loops on the belt: 3 brass cartridges
  for (let i = 0; i < 3; i++) {
    const x = 120 + i * 46;
    p.poly([[x, 150], [x + 26, 150], [x + 26, 210], [x, 210]], "#d8a03a", 3);
    p.poly([[x + 4, 132], [x + 22, 132], [x + 26, 150], [x, 150]], "#8a8a96", 3);
  }
};
/** 3 bullets FROZEN mid-air (S4) — brass + steel tips, speed lines behind */
const drawFrozenBullets = (p: Pen) => {
  for (let i = 0; i < 3; i++) {
    const y = 90 + i * 110, x = 200;
    p.stroke([[40, y], [150, y]], 4, "#ffffff");
    p.stroke([[60, y + 18], [150, y + 18]], 3, "rgba(255,255,255,0.6)");
    p.poly([[x, y - 16], [x + 90, y - 16], [x + 118, y], [x + 90, y + 16], [x, y + 16]], "#d8a03a", 4);
    p.poly([[x + 90, y - 16], [x + 118, y], [x + 90, y + 16]], "#c9ccd2", 3);
    p.dot(x + 20, y, 5);
  }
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
  // head + black hat (gold band)
  p.ell(250, 60, 34, 30, "#f5c9a0", 4);
  p.ell(250, 52, 58, 16, "#1a1a1a", 4);
  p.poly([[218, 52], [282, 52], [282, 30], [218, 30]], "#1a1a1a", 4);
  p.stroke([[218, 44], [282, 44]], 5, "#e8c45a");
  // pistol on the ground beside the right hand, half-out of the holster
  p.poly([[390, 130], [440, 130], [440, 150], [390, 150]], "#8a8a96", 4);
  p.poly([[400, 150], [420, 150], [415, 185], [398, 185]], "#7a4b2a", 3);
};
/** the phone, sliding and falling (S8): dark slab + lit screen */
const drawPhone = (p: Pen) => {
  p.poly([[60, 20], [140, 20], [140, 300], [60, 300]], "#1a1a22", 5);
  p.poly([[70, 40], [130, 40], [130, 280], [70, 280]], "#7ab8ff", 3);
  p.ell(100, 60, 16, 8, "#ffffff", 2);
  p.stroke([[80, 150], [120, 150]], 4, "#ffffff");
  p.stroke([[80, 180], [120, 180]], 4, "rgba(255,255,255,0.7)");
};
/** a catching hand, palm up, fingers curled (S8b) */
const drawCatchHand = (p: Pen) => {
  p.ell(150, 200, 70, 46, "#ffe2c2", 5); // palm
  for (let i = 0; i < 4; i++) {
    const x = 95 + i * 36;
    p.stroke([[x, 170], [x - 6, 110]], 13, "#ffe2c2"); // fingers
    p.dot(x - 6, 106, 7);
  }
  p.stroke([[210, 190], [250, 150]], 14, "#ffe2c2"); // thumb
  p.dot(252, 148, 7);
};
/** two mugs of beer (S5b, carried by the beer man) */
const drawTwoMugs = (p: Pen) => {
  for (let i = 0; i < 2; i++) {
    const x = 40 + i * 130;
    p.poly([[x, 60], [x + 90, 60], [x + 90, 180], [x, 180]], "#d8a03a", 5); // amber beer
    p.ell(x + 45, 60, 46, 20, "#ffffff", 4); // foam
    p.ell(x + 45, 52, 30, 14, "#ffffff", 0);
    p.arc(x + 92, 120, 22, 22, 270, 90, 6, "#c9ccd2"); // handle
    p.stroke([[x + 10, 80], [x + 80, 80]], 4, "rgba(255,255,255,0.5)");
  }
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
      // 3 townsfolk watch from the boardwalk edges (dunia ramai, subjek tetap satu).
      eddie(cam, t, f, out, "stern");
      out.fx.push({ key: "revolverFront", cw: 600, ch: 500, draw: drawRevolverFront,
        x: 0.35, y: 1.15, z: 2.2, w: 1.5, h: 1.25 });
      BOARDWALK_N.slice(0, 3).forEach(([x, z], k) => onlooker(cam, t, f, out, k, x, z, "neutral"));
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
        out.fx.push({ key: `pistolHalf${Math.round(d * 20)}`, cw: 400, ch: 320, draw: drawPistolHalf(d),
          x: 1.8 - 0.42, y: 0.85 + d * 0.22, z: 0.35, w: 0.55, h: 0.44 });
      } else {
        // S3b: the challenger is DOWN — prone flat card + dust + his pistol
        // on the ground; Eddie stands over the scene, unhurried.
        eddie(cam, t, f, out, "smile", { blink: 0.5 });
        out.fx.push({ key: "prone3", cw: 500, ch: 320, draw: drawProne,
          x: 1.8, y: 0.06, z: 0.3, w: 2.2, h: 1.4, flat: true, rot: 0 });
        if (dustAt(f) > 0.01) {
          out.fx.push({ key: `dust3_${Math.round(dustAt(f) * 10)}`, cw: 300, ch: 300,
            draw: (p) => fxPuff(p, dustAt(f)), x: 1.8, y: 0.5, z: 0.3, w: 1.6, h: 1.6, soft: true });
        }
      }
      break;
    case "holster":
      // S4: ECU — the holster, BIG, pistol half-out + 3 bullets FROZEN mid-air.
      // No people: the prop is the star (signature freeze-frame).
      out.fx.push({ key: "holsterECU", cw: 400, ch: 500, draw: drawHolsterECU,
        x: 1.8, y: 0.9, z: 0.2, w: 1.5, h: 1.9 });
      out.fx.push({ key: "frozenBullets", cw: 400, ch: 340, draw: drawFrozenBullets,
        x: 1.8, y: 1.25, z: 0.45, w: 1.1, h: 0.95 });
      break;
    case "saloon":
      if (f < 700) {
        // S5a: Eddie sits at the table, eating beans with a spoon, SLOW.
        // Bowl on the table; the spoon cycles mouth <-> bowl every 30 f.
        eddie(cam, t, f, out, "neutral");
        out.fx.push({ key: "bowl", cw: 200, ch: 160, draw: drawBowl,
          x: -19.4, y: 0.82, z: -16.2, w: 0.45, h: 0.36 });
        const sp = spoonAt(f);
        out.fx.push({ key: `spoon${Math.round(sp * 12)}`, cw: 200, ch: 200, draw: drawSpoon,
          x: -19.4, y: 0.85 + sp * 0.5, z: -16.0, w: 0.3, h: 0.3 });
        BAR_CROWD.forEach(([x, z], k) => onlooker(cam, t, f, out, 30 + k, x, z, "neutral"));
        onlooker(cam, t, f, out, 40, -14.5, -19.2, "grin"); // the bartender
      } else {
        // S5b: reverse to the south window — the beer man hurries past outside
        // carrying two mugs, while Eddie eats slowly inside (off-frame here).
        const bx = beerManX(f);
        const view = viewOf(cam, bx, -10.5, 1, 0);
        out.places.push(person(cam, { i: 6850, o: BEERMAN_O, okey: "beerman" }, bx, 0, -10.5, view,
          { mode: "stroll", expr: "neutral", blink: lidAt(t, 6850, []), phase: ((f - 700) * 2 / FPS) % 1 },
          { mode: "march", phase: ((f - 700) * 2 / FPS) % 1, stride: 0.9 }));
        blob(out, bx, 0, -10.5);
        out.fx.push({ key: "twoMugs", cw: 300, ch: 200, draw: drawTwoMugs,
          x: bx + 0.35, y: 1.15, z: -10.2, w: 0.6, h: 0.4 });
      }
      break;
    case "riders":
      // S6: three riders ride FORWARD into town (x 45 -> 22), canter bob,
      // blankets labelled by state (the horses carry the labels, build.ts).
      // Dust kicks up behind them; townsfolk watch from the boardwalk.
      for (let k = 0; k < 3; k++) {
        const rx = ridersX(f) - k * 3.2, rz = [-1.5, 0.5, 2.5][k];
        const bob = horseBob(f) * 0.12;
        const view = viewOf(cam, rx, rz, -1, 0);
        out.places.push(person(cam, { i: 6860 + k, o: RIDER_O(k), okey: `rider${k}` }, rx, 1.45 + bob, rz, view,
          { mode: "sit", expr: "stern", blink: lidAt(t, 6860 + k, [RODE / FPS]), phase: 0 },
          { mode: "march", phase: 0, stride: 1 }));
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
      if (f < 1043) {
        // S8a: the phone slides off the table edge and starts to fall.
        const pa = phoneAt(f);
        out.fx.push({ key: `phone${Math.round(pa * 20)}`, cw: 200, ch: 320, draw: drawPhone,
          x: 8, y: 1.02 - pa * 0.3, z: -7.6, w: 0.28, h: 0.45 });
      } else {
        // S8b: the hand catches it (lands 0-3 f before "catch").
        out.fx.push({ key: "catchHand", cw: 300, ch: 300, draw: drawCatchHand,
          x: 8, y: 0.62, z: -7.5, w: 0.55, h: 0.55 });
        out.fx.push({ key: "phoneCaught", cw: 200, ch: 320, draw: drawPhone,
          x: 8, y: 0.78, z: -7.45, w: 0.28, h: 0.45, rot: -0.2 });
      }
      break;
    case "nervous":
      // S9: the challenger, medium — PANIC (gold-ringed wide eyes, blue sweat,
      // gritted teeth), hand hovering at the holster, indecision.
      challenger(cam, t, f, out, "panic", false);
      out.fx.push({ key: "hoverHand", cw: 400, ch: 320, draw: drawPistolHalf(0.15),
        x: 1.8 - 0.42, y: 0.85, z: 0.35, w: 0.55, h: 0.44 });
      BOARDWALK_N.slice(0, 2).forEach(([x, z], k) => onlooker(cam, t, f, out, 60 + k, x, z, "nervous"));
      break;
    case "twitch":
      if (f < 1380) {
        // S10a: CU the challenger's hand at the holster — ONE visible twitch.
        const tw = twitchAt(f);
        out.fx.push({ key: `twitchHand${Math.round(tw * 10)}`, cw: 400, ch: 320, draw: drawPistolHalf(0.15),
          x: 1.8 - 0.42 + tw * 0.04, y: 0.85, z: 0.35, w: 0.55, h: 0.44 });
        out.fx.push({ key: "twitchBurst", cw: 200, ch: 200, draw: (p) => fxBurst(p, 0.5, "#ffd24a", 6, 10, 50),
          x: 1.8 - 0.2 + tw * 0.04, y: 1.0, z: 0.4, w: 0.5, h: 0.5 });
      } else {
        // S10b: top-down — the challenger is DOWN again, Eddie already drawn.
        eddie(cam, t, f, out, "smile", { blink: 0.5 });
        out.fx.push({ key: "revolverDrawn", cw: 600, ch: 300, draw: drawRevolverSide,
          x: -1.2 + 0.45, y: 1.05, z: 0.35, w: 0.9, h: 0.45 });
        out.fx.push({ key: "prone10", cw: 500, ch: 320, draw: drawProne,
          x: 1.8, y: 0.06, z: 0.3, w: 2.2, h: 1.4, flat: true, rot: 0 });
        if (dustAt(f) > 0.01) {
          out.fx.push({ key: `dust10_${Math.round(dustAt(f) * 10)}`, cw: 300, ch: 300,
            draw: (p) => fxPuff(p, dustAt(f)), x: 1.8, y: 0.5, z: 0.3, w: 1.6, h: 1.6, soft: true });
        }
      }
      break;
    case "pov":
      // S11: long POV down the street — a tiny challenger waits far ahead,
      // the next duellist (red, small in the barrel opening).
      out.places.push(person(cam, { i: 6890, o: CHALL_O, okey: "challFar" }, 18, 0, 0, { side: false, mirror: false },
        { mode: "stand", expr: "stern", blink: lidAt(t, 6890, []) }, {}));
      blob(out, 18, 0, 0);
      break;
    case "callback":
      // S12: Eddie CU, smug — the rule repeated; townsfolk celebrate behind.
      eddie(cam, t, f, out, "smile", { blink: 0.5, headTilt: 0.1 });
      BOARDWALK_N.slice(0, 3).forEach(([x, z], k) => onlooker(cam, t, f, out, 70 + k, x, z, "laugh", 1));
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
