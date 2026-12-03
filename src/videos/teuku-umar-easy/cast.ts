// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for Teuku Umar.
// Teuku Umar (dark high-collared tunic, gold buttons, red-patterned headwrap,
// rencong at the waist — see referensi/teuku-umar-portrait.jpg), Cut Nyak Dien
// (Acehnese dress + headcloth), Governor Van Teijn / Van Heutsz (Dutch officer,
// dark uniform, sash, sword), KNIL soldiers (RIFLEMAN: green jacket, shako,
// long rifle), Acehnese fighters (townsfolk) and the village crowds.
// Cards live on the NOINK layer so the world ink pass never outlines their quads.
// Every crowd is 6-9 people, never one lonely figure (Kondo 1 Des 2026).
// KUALITAS REFERENSI — VIDEO ES PUTER + STANDAR VISUAL REL KERETA: characters are BIG
// in frame (medium/close-up dominant, 60-70% of frame height) — the cameras in
// story.ts sit close for that; the cast here keeps everyone whole and readable at
// those distances. Wajah besar, ekspresi JELAS (kaget/senyum/takut).
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, townsfolk, KID, fxNote, fxBurst, fxStars, fxShadow, fxContact,
  Outfit, Expr, FrontOpts, SideOpts, RIFLEMAN, OFFICER,
} from "./toon";
import {
  FPS, D0, SHOTS, smooth, clamp01, V3,
  HOOK_END, YEAR, WAR20, CANNON, NO_GUNS,
  UMAR, SURRENDER, GOVERNOR, BELIEVE, TITLE1894,
  MOCK, FALL, SMILE_GOV, TRICK, REWARD, UMAR_SMILE, PILE,
  LUCKILY, UNLUCKILY, MARCH_OUT, TURN_GUNS, ANALOGY,
  FURY, CHEATED, VANHEUTSZ, FALL1899, NYAK, HERO1973, STREETS, SINCE,
  umarAt, umarPhase, volleyAt,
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

// ---------------- outfits ----------------
/** Teuku Umar: dark high-collared tunic with gold buttons, red-patterned
 *  headwrap (cap), dark trousers, moustache — from referensi/teuku-umar-portrait.jpg */
const UMAR_O: Outfit = { jacket: "#23283e", pants: "#2e2a26", boots: "#2a2018", hat: "cap", cap: "#7a1f1f", hair: "#2a2018", skin: "#c98a5e", buttons: "#e8c45a", moustache: "#2a2018" };
/** Umar with a rifle (the turn, S6b): same outfit, rifle in hand */
const UMAR_RIFLE_O: Outfit = { ...UMAR_O, rifle: true };
/** Cut Nyak Dien: Acehnese dress + headcloth, from referensi/cut-nyak-dien.jpg */
const NYAK_O: Outfit = { jacket: "#7a2e3a", pants: "#3b3f52", boots: "#5a3b2a", hat: "bonnet", hair: "#2a2018", skin: "#d8a878", dress: "#7a2e3a" };
/** Governor Van Teijn / Van Heutsz: Dutch officer — dark navy, gold buttons,
 *  red sash, sword, tall shako (OFFICER base, darker jacket) */
const GOVERNOR_O: Outfit = { ...OFFICER, jacket: "#1e2a4a", pants: "#2e3440", skin: "#ffe2c2" };
/** KNIL soldiers: RIFLEMAN (green jacket, shako, long rifle) */
const DUTCH_O: Outfit = RIFLEMAN;
/** Acehnese fighters + villagers: townsfolk in varied outfits */
const FIGHTER = (v: number) => townsfolk(v);

/** the Meulaboh villagers: 14 people in two rows along the village path */
const VILLAGE_CROWD: [number, number][] = [
  [-118, 8], [-110, 12], [-102, 8], [-94, 12], [-86, 8], [-78, 12], [-70, 8],
  [-114, 16], [-106, 15], [-98, 16], [-90, 15], [-82, 16], [-74, 15], [-66, 16],
];
/** the Dutch troops standing at attention in the fort courtyard: 12 in rows */
const FORT_TROOPS: [number, number][] = [
  [-6, 8], [-2, 8], [2, 8], [6, 8], [10, 8], [14, 8],
  [-4, 12], [0, 12], [4, 12], [8, 12], [12, 12], [16, 12],
];
/** the cheering Dutch by the weapon crates (S1b): 6 soldiers */
const CRATES_CROWD: [number, number][] = [[20, 7], [24, 6], [30, 6], [33, 8], [26, 12], [32, 14]]; // (22,14) stood 1.5 m from the S1a/S5a lens and filled the frame corner (QA stills v2)
/** the Acehnese fighters at the outpost palisade: 8 people */
const OUTPOST_FIGHTERS: [number, number][] = [
  [64, -6], [66, 4], [68, -2], [64, 8], [72, 6], [74, -4], [68, 10], [76, 2],
];
/** Van Heutsz's column marching into the fort (S7b): 12 soldiers */
const COLUMN: [number, number][] = [
  [-22, 4], [-18, 6], [-14, 4], [-10, 6], [-6, 4], [-2, 6],
  [-20, 10], [-16, 12], [-12, 10], [-8, 12], [-4, 10], [0, 12],
];
/** the crowd by the street sign (S8): 12 villagers waving */
const STREET_CROWD: [number, number][] = [
  [-78, 2], [-74, 0], [-70, 2], [-66, 0], [-58, 4], [-58, 0],
  [-66, 12], [-72, 12], [-68, 10], [-64, 12], [-60, 10], [-56, 12], // (-62,2) occluded Umar at (-63,2); (-76,10) stood 5.6 m from the S8a lens (QA stills v2)
];

/** Teuku Umar, wherever he is. Front-facing; march mode while he walks out
 *  (S6) or advances on the outpost (S4); fall mode in the ambush (S7c). */
const umar = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, headTilt = 0, wave = 0) => {
  const swaps = [HOOK_END / FPS, UMAR / FPS, SURRENDER / FPS, TITLE1894 / FPS, MOCK / FPS, LUCKILY / FPS, UNLUCKILY / FPS, MARCH_OUT / FPS, TURN_GUNS / FPS, FALL1899 / FPS, SINCE / FPS];
  const at = umarAt(f);
  const walking = (f >= 1472 && f < 1657) || (f >= 799 && f < 900);
  const mode = at.fallen ? "fall" : walking ? "march" : "stand";
  const o = f >= TURN_GUNS && f < ANALOGY ? UMAR_RIFLE_O : UMAR_O;
  const okey = f >= TURN_GUNS && f < ANALOGY ? "umarRifle" : "umar";
  out.places.push(person(cam, { i: 2600, o, okey }, at.x, at.y, at.z, { side: false, mirror: false },
    { mode, expr, blink: lidAt(t, 2600, swaps), headTilt, wave, phase: umarPhase(f) }, {}));
  if (!at.fallen) blob(out, at.x, at.y, at.z);
};
/** Umar aiming his rifle (side view, S6b): the turn, guns on the Dutch */
const umarAim = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr) => {
  const at = umarAt(f);
  out.places.push(person(cam, { i: 2600, o: UMAR_RIFLE_O, okey: "umarRifle" }, 8, at.y, 2, { side: true, mirror: false },
    {}, { mode: "stand", expr, blink: lidAt(t, 2600, [TURN_GUNS / FPS]) }));
  blob(out, 8, at.y, 2);
};
/** one Dutch soldier (KNIL), front-facing, rifle at hand */
const dutch = (cam: CamInfo, t: number, f: number, out: Stage, k: number, x: number, z: number, expr: Expr, march = false, phase = 0) => {
  const i = 2610 + k;
  out.places.push(person(cam, { i, o: DUTCH_O, okey: `dutch${k}` }, x, 0, z, { side: false, mirror: false },
    { mode: march ? "march" : "stand", expr, blink: lidAt(t, i, [MOCK / FPS, TURN_GUNS / FPS, FURY / FPS]), phase }, {}));
  blob(out, x, 0, z);
};
/** one Acehnese fighter, front-facing */
const fighter = (cam: CamInfo, t: number, f: number, out: Stage, k: number, x: number, z: number, expr: Expr, fall = false) => {
  const i = 2640 + k;
  out.places.push(person(cam, { i, o: FIGHTER(20 + k), okey: `fighter${k}` }, x, 0, z, { side: false, mirror: false },
    { mode: fall ? "fall" : "stand", expr, blink: lidAt(t, i, [FALL / FPS, MOCK / FPS]) }, {}));
  if (!fall) blob(out, x, 0, z);
};
/** one villager, front-facing */
const villager = (cam: CamInfo, t: number, f: number, out: Stage, k: number, x: number, z: number, expr: Expr, wave = 0) => {
  const i = 2670 + k;
  out.places.push(person(cam, { i, o: FIGHTER(40 + k), okey: `villager${k}` }, x, 0, z, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, i, [SINCE / FPS, STREETS / FPS]), wave }, {}));
  blob(out, x, 0, z);
};
/** Governor Van Teijn (S3) / Van Heutsz (S7): the Dutch officer */
const governor = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x = 13.5, z = -13, wave = 0) => {
  const swaps = [GOVERNOR / FPS, TITLE1894 / FPS, SMILE_GOV / FPS, FURY / FPS, CHEATED / FPS];
  out.places.push(person(cam, { i: 2700, o: GOVERNOR_O, okey: "governor" }, x, 0, z, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, 2700, swaps), wave }, {}));
  blob(out, x, 0, z);
};
/** Cut Nyak Dien: angry at the office door (S3), raising the rencong (S7-S8) */
const nyak = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, z: number, wave = 0) => {
  const swaps = [GOVERNOR / FPS, NYAK / FPS, HERO1973 / FPS];
  out.places.push(person(cam, { i: 2710, o: NYAK_O, okey: "nyak" }, x, 0, z, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, 2710, swaps), wave }, {}));
  blob(out, x, 0, z);
};
/** muzzle-flash puffs when the Dutch fire in the S7 ambush (3 volleys) */
const volleyFx = (f: number, out: Stage) => {
  const v = volleyAt(f);
  if (v <= 0.01) return;
  for (const [x, z] of [[78, 5], [82, -3], [74, -6]] as const) {
    out.fx.push({
      key: `volley${Math.round(v * 10)}`, cw: 300, ch: 300,
      draw: (p) => fxBurst(p, 0.5, "#fff3b0"),
      x, y: 1.6, z, w: 1.2, h: 1.2, soft: true,
    });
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
      // S1a: Umar's thin smile BIG beside the open crates; S1b: the crates +
      // the cheering Dutch column wide
      umar(cam, t, f, out, "grin", -0.05, 0);
      CRATES_CROWD.forEach(([x, z], k) => dutch(cam, t, f, out, 50 + k, x, z, "laugh"));
      break;
    case "setting": {
      // Meulaboh village + the fort: villagers, the Dutch column, the cannons.
      // Faces turn grave as the war is counted (WAR20 -> nervous, NO_GUNS -> shock)
      const expr: Expr = f < WAR20 ? "neutral" : f < NO_GUNS ? "nervous" : "shock";
      VILLAGE_CROWD.forEach(([x, z], k) => villager(cam, t, f, out, k, x, z, expr));
      FORT_TROOPS.slice(0, 6).forEach(([x, z], k) => dutch(cam, t, f, out, 20 + k, x, z, f >= CANNON ? "stern" : "neutral", f >= CANNON, (f / 30) * 0.5));
      umar(cam, t, f, out, "neutral");
      break;
    }
    case "action":
      if (f < 540) {
        // S3a: Umar bows before the Governor at the office door; Cut Nyak Dien
        // watches, angry, from the doorway
        umar(cam, t, f, out, f >= SURRENDER ? "nervous" : "stern", 0.35, 0);
        governor(cam, t, f, out, f >= BELIEVE ? "grin" : "stern");
        nyak(cam, t, f, out, "stern", 16.5, -12);
      } else {
        // S3b: the reward — the Governor pins the medal (Umar grins), the 250
        // troops stand at attention, the villagers cheer
        umar(cam, t, f, out, "grin", 0, 1);
        governor(cam, t, f, out, "grin", 4, 4, 1);
        FORT_TROOPS.forEach(([x, z], k) => dutch(cam, t, f, out, 20 + k, x, z, "neutral"));
        VILLAGE_CROWD.slice(0, 6).forEach(([x, z], k) => villager(cam, t, f, out, k, x, z, "laugh", 1));
      }
      break;
    case "mockwar": {
      // S4a: Umar advances on the outpost, fighters beside him; S4b: the
      // fighters fall on cue (the staged defeat) as the Dutch cheer; S4c: the
      // Governor smiles as more soldiers march in
      if (f < 864) {
        umar(cam, t, f, out, "stern", 0, 0);
        OUTPOST_FIGHTERS.slice(0, 4).forEach(([x, z], k) => fighter(cam, t, f, out, k, x, z, "stern"));
        dutch(cam, t, f, out, 30, 58, 10, "nervous");
        dutch(cam, t, f, out, 31, 62, -8, "nervous");
      } else if (f < 1082) {
        umar(cam, t, f, out, "grin", 0, 1);
        OUTPOST_FIGHTERS.forEach(([x, z], k) => fighter(cam, t, f, out, k, x, z, "dazed", true));
        dutch(cam, t, f, out, 30, 58, 10, "laugh");
        dutch(cam, t, f, out, 31, 62, -8, "laugh");
      } else {
        governor(cam, t, f, out, "grin", 4, 4, 1);
        umar(cam, t, f, out, "grin", 0, 0);
        FORT_TROOPS.slice(0, 8).forEach(([x, z], k) => dutch(cam, t, f, out, 20 + k, x, z, "neutral", true, (f / 30) * 0.5 + k * 0.1));
      }
      break;
    }
    case "snap":
      // S5: dawn before the arsenal — the smile is gone, Umar is serious
      umar(cam, t, f, out, "stern", 0, 0);
      CRATES_CROWD.slice(0, 3).forEach(([x, z], k) => dutch(cam, t, f, out, 50 + k, x, z, "neutral"));
      break;
    case "turn":
      if (f < TURN_GUNS) {
        // S6a: Umar marches out of the fort gate past the crates, Dutch soldiers
        // saluting as he passes
        umar(cam, t, f, out, "stern", 0, 0);
        dutch(cam, t, f, out, 40, -20, 6, "neutral");
        dutch(cam, t, f, out, 41, -14, -6, "neutral");
        dutch(cam, t, f, out, 42, 14, 10, "neutral");
      } else {
        // S6b: Umar + fighters aim their rifles at the Dutch — the turn
        umarAim(cam, t, f, out, "stern");
        fighter(cam, t, f, out, 1, 5, 6, "stern");
        fighter(cam, t, f, out, 2, 11, -2, "stern");
        dutch(cam, t, f, out, 43, 2, -6, "shock");
        dutch(cam, t, f, out, 44, -2, 8, "shock");
      }
      break;
    case "consequence":
      if (f < VANHEUTSZ) {
        // S7a: the Governor slams the table in fury — Umar is gone with the guns
        governor(cam, t, f, out, "stern", 12, -13); // "shock" read as surprise; the beat is FURY (marah besar) — stern frown fits (QA stills v2)
        dutch(cam, t, f, out, 45, 6, -6, "nervous");
        dutch(cam, t, f, out, 46, 18, -6, "nervous");
      } else if (f < FALL1899) {
        // S7b: Van Heutsz's big column marches into the fort
        governor(cam, t, f, out, "stern", 4, 4);
        COLUMN.forEach(([x, z], k) => dutch(cam, t, f, out, 60 + k, x, z, "stern", true, (f / 30) * 0.5 + k * 0.12));
      } else {
        // S7c: the jungle ambush — Umar falls as the Dutch fire; Nyak Dien
        // raises her rencong behind the fighters
        umar(cam, t, f, out, "pained", 0, 0);
        volleyFx(f, out);
        dutch(cam, t, f, out, 70, 78, 5, "stern");
        dutch(cam, t, f, out, 71, 82, -3, "stern");
        dutch(cam, t, f, out, 72, 74, -6, "stern");
        nyak(cam, t, f, out, "stern", 80, 6, 1);
        fighter(cam, t, f, out, 3, 88, 4, "shock");
        fighter(cam, t, f, out, 4, 92, -2, "shock");
      }
      break;
    case "callback":
      if (f < SINCE) {
        // S8a: the street sign + the crowd waving; Nyak Dien stands proud
        nyak(cam, t, f, out, "grin", -67, 8, 1); // moved by the sign: was 25 deg off the S8a look axis, out of frame (QA stills v2)
        STREET_CROWD.forEach(([x, z], k) => villager(cam, t, f, out, 30 + k, x, z, "laugh", 1));
      } else {
        // S8b: Umar stands proud by the sign as the crowd cheers
        umar(cam, t, f, out, "grin", 0, 1);
        STREET_CROWD.forEach(([x, z], k) => villager(cam, t, f, out, 30 + k, x, z, "laugh", 1));
      }
      break;
    default: break;
  }
  void HOOK_END; void YEAR; void WAR20; void CANNON; void NO_GUNS;
  void SURRENDER; void GOVERNOR; void BELIEVE; void MOCK; void FALL; void SMILE_GOV;
  void TRICK; void REWARD; void UMAR_SMILE; void PILE;
  void LUCKILY; void UNLUCKILY; void MARCH_OUT; void ANALOGY;
  void FURY; void CHEATED; void VANHEUTSZ; void NYAK; void HERO1973; void STREETS;
  void umarAt;
  void viewOf; void fxNote; void KID; void D0;
  return out;
};
export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
