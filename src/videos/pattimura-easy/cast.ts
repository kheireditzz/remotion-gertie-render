// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for Pattimura.
// Pattimura (white shirt, woven sarung, RED destar headwrap, parang salawaku at
// the waist — see referensi/parang-salawaku.jpg: curved blade, wooden grip,
// black patterned sheath), Martha Christina Tiahahu (17, Maluku cloth + sanggul
// + small parang), Residen Van den Berg (dark civilian suit + service cap),
// Dutch infantry 1817 (dark BLUE jacket, grey trousers, black shako, flintlock
// — see referensi/dutch-infantry-1817.jpg), Maluku fighters + village crowds.
// Cards live on the NOINK layer so the world ink pass never outlines their quads.
// Every crowd is 6-14 people, never one lonely figure (Kondo 1 Des 2026).
// KUALITAS REFERENSI — VIDEO ES PUTER + STANDAR VISUAL REL KERETA: characters are BIG
// in frame (medium/close-up dominant, 60-70% of frame height) — the cameras in
// story.ts sit close for that; the cast here keeps everyone whole and readable at
// those distances. Wajah besar, ekspresi JELAS (kaget/senyum/takut).
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, townsfolk, KID, fxNote, fxBurst, fxStars, fxShadow, fxContact,
  Outfit, Expr, FrontOpts, SideOpts, RIFLEMAN, OFFICER, mix,
} from "./toon";
import {
  FPS, D0, SHOTS, smooth, clamp01, V3,
  HOOK_END, YEAR, MALUKU, SPICE, THOMAS,
  SANIRI_DAY, NAME, MORNING, WALL, FALL_WORD, RESIDENT, MARTHA,
  DUTCH300, EMPTY, HABIS, WIPE, LUCKILY, UNLUCKILY, IMAGINE, ONE_FORT, THAT_IS,
  ARREST, BETRAYED, AGE34, NAME_LIVES, YEARS156, TODAY, CTA,
  pattAt, pattPhase, emberAt, islandAt, lightAt,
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
  scale?: number; mirror?: boolean; yaw?: number; roll?: number; sy?: number; size?: [number, number, number];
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
    s += Math.round(70 + 54 * hh(i * 31 + n, 13)); // kit stickman 2.5D: blink every ±96 f (avg ~97 f), offset per character
  }
  return 0;
};

/** POSE-TO-POSE ~12 fps (kit stickman 2.5D): character POSE phases are quantized
 *  to 2.5 f steps (12 fps effective) — positions, camera, blinks and world
 *  effects stay smooth and unquantized. */
const fq = (f: number) => Math.floor(f / 2.5) * 2.5;
/** easeOutBack (kit stickman 2.5D, s=1.9): overshoots past 1 then settles — the
 *  springy end of a gesture (a point, a step, an entrance). */
const easeOutBack = (t: number, s = 1.9) => { const u = t - 1; return 1 + (s + 1) * u * u * u + s * u * u; };
/** the betrayer's point (S8a, word "betrayed." at BETRAYED): anticipation 6 f
 *  (hand pulled back/in, -0.15), then the point rises over 12 f with an
 *  easeOutBack overshoot past full point and settles at 1. Before the
 *  anticipation the arm hangs (undefined). Pass fq(f) so the gesture is
 *  pose-to-pose. */
const betrayWave = (f: number) => f < BETRAYED - 6 ? undefined : f < BETRAYED ? -0.15 : f < BETRAYED + 12 ? easeOutBack((f - BETRAYED) / 12) : 1;
const fkey = (o: object) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? q(v) : v));

type Who = { i: number; o: Outfit; okey: string };
const person = (cam: CamInfo, who: Who, x: number, y: number, z: number, view: { side: boolean; mirror: boolean }, fo: FrontOpts, so: SideOpts, scale = 1, roll = 0): Place & { tierKey: string } => {
  const d = cam.pos.distanceTo(tmp.set(x, y + 1.2, z)) / scale;
  const [w, h, k] = tier(d);
  const mirror = view.side && view.mirror, light = light2D(cam, mirror), seed = seedOf(who.i);
  const f2: FrontOpts = { ...fo, light, seed }, s2: SideOpts = { ...so, light, seed };
  const key = view.side ? `S|${who.okey}|${fkey(s2)}` : `F|${who.okey}|${fkey(f2)}`;
  // SQUASH & STRETCH (kit stickman 2.5D): the body stretches at the top of a
  // step and squashes on landing, ±3% on the walk phase; stand = 1 (no squash).
  // The walk phase is already pose-to-pose quantized by the caller, so the
  // squash steps at 12 fps too. Roll is a mesh transform (a falling body tips
  // over), NOT part of the draw key — the texture is shared across the tip-over.
  const ph = view.side ? (so.phase ?? 0) : (fo.phase ?? 0);
  const md = view.side ? so.mode : fo.mode;
  const sy = md === "march" ? 1 + 0.03 * Math.cos(4 * Math.PI * ph) : 1;
  return {
    key, x, y, z, scale, mirror, tierKey: `${w}`, sy, ...(roll ? { roll } : {}),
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
/** Pattimura: white shirt, woven sarung (dark red-brown), RED destar headwrap
 *  (cap), parang salawaku at the waist (sword), moustache — from
 *  referensi/parang-salawaku.jpg + REFERENCES.md */
const PATT_O: Outfit = { jacket: "#f4f1ea", pants: "#6a3a2a", boots: "#5a3b2a", hat: "cap", cap: "#c8323a", hair: "#2a2018", skin: "#c98a5e", buttons: "#d9dde0", sword: true, moustache: "#2a2018" };
/** Martha Christina Tiahahu (17): Maluku cloth dress + sanggul (hair), small
 *  parang at the waist, from REFERENCES.md */
const MARTHA_O: Outfit = { jacket: "#b85a6a", pants: "#3b3f52", boots: "#5a3b2a", hat: "hair", hair: "#2a2018", skin: "#d8a878", dress: "#8a3a4a", sword: true };
/** Residen Van den Berg: dark civilian suit + service cap (NOT a combat uniform) */
const RESIDENT_O: Outfit = { jacket: "#2a2a30", pants: "#3a3a40", boots: "#2a2018", hat: "cap", cap: "#2a2a30", hair: "#8a8a86", skin: "#ffe2c2", buttons: "#d9dde0" };
/** Mayor Beetjes: Dutch officer — dark blue, gold buttons, red sash, sword */
const BEETJES_O: Outfit = { ...OFFICER, jacket: "#1e2a5a", pants: "#8a8a86", skin: "#ffe2c2" };
/** Dutch infantry 1817: dark BLUE jacket (not RIFLEMAN green), grey trousers,
 *  black shako, white cross belt, flintlock — from referensi/dutch-infantry-1817.jpg */
const DUTCH_O: Outfit = { jacket: "#1e2a5a", pants: "#8a8a86", boots: "#2a2018", hat: "shako", belt: "#f1efe6", buttons: "#d9dde0", rifle: true, skin: "#e8b88a" };
/** Maluku fighters + villagers: townsfolk in varied outfits */
const FIGHTER = (v: number) => townsfolk(v);

/** the Saparua villagers: 14 people in two rows along the village path */
const VILLAGE_CROWD: [number, number][] = [
  [-118, 8], [-110, 12], [-102, 8], [-94, 12], [-86, 8], [-78, 12], [-70, 8],
  [-114, 16], [-106, 15], [-98, 16], [-90, 15], [-82, 16], [-74, 15], [-66, 16],
];
/** the fighters behind Pattimura in the hook (S1b): 6 people, east of him */
const HOOK_CROWD: [number, number][] = [[28, 10], [30, 4], [26, 0], [32, 12], [24, 12], [34, 2]];
/** the Saniri oath ring: 14 villagers in a ring around the rock (-60,-28) */
const SANIRI_CROWD: [number, number][] = [
  [-68, -20], [-60, -19], [-52, -20], [-70, -28], [-50, -28], [-68, -36], [-60, -37],
  [-52, -36], [-66, -23], [-54, -23], [-66, -33], [-54, -33], [-71, -24], [-49, -32],
];
/** the Dutch troops in the fort courtyard: 12 in rows */
const FORT_TROOPS: [number, number][] = [
  [-6, 8], [-2, 8], [2, 8], [6, 8], [10, 8], [14, 8],
  [-4, 12], [0, 12], [4, 12], [8, 12], [12, 12], [16, 12],
];
/** Beetjes' column marching toward the fort from the west (S5a): 12 soldiers.
 *  Front pair (-28,4),(-26,6) have passed through the gate; the rest stand
 *  west of the wall (x <= -32, 2 m+ clear of the wall plane x=-30). */
const COLUMN: [number, number][] = [
  [-28, 4], [-26, 6], [-32, 4], [-36, 6], [-40, 4], [-44, 6],
  [-48, 4], [-32, 10], [-36, 12], [-40, 10], [-44, 12], [-48, 10],
];
/** the siege ring closing in on the column (S5c): 10 fighters around (-35,6) */
const SIEGE_RING: [number, number][] = [
  [-50, 16], [-44, -4], [-24, 16], [-22, -2], [-50, -2],
  [-26, 18], [-38, 20], [-30, -6], [-52, 8], [-20, 12],
];
/** the fighters hiding with Pattimura in the jungle (S5b): 6 people */
const JUNGLE_HIDERS: [number, number][] = [[66, -4], [68, 4], [72, -3], [74, 5], [66, 6], [76, -2]];
/** the Dutch at the Siri Sori capture (S8a): 3 soldiers + Beetjes */
const CAPTURE_SOLDIERS: [number, number][] = [[92, 0], [91, 2], [88, 4]]; // FIXED 5 Des: tight cluster around Pattimura (90,0) so all fit the 9:16 frame from the S8a camera
/** the Dutch at attention by the gallows (S8b): 6 soldiers */
const GALLOWS_TROOPS: [number, number][] = [[132, -6], [136, -8], [144, -6], [132, 6], [136, 8], [146, 6]];
/** the crowd by the street sign (S8 in teuku, S9 here): 12 villagers waving */
const STREET_CROWD: [number, number][] = [
  [-78, 2], [-74, 0], [-70, 2], [-66, 0], [-58, 4], [-58, 0],
  [-66, 12], [-72, 12], [-68, 10], [-64, 12], [-60, 10], [-56, 12],
];

/** Pattimura, wherever he is. Front-facing; in the hook (S1) his parang is
 *  RAISED (prop ["knife", 0] — arm up high, blade above the hand; NOTE: the
 *  wave branch and the prop branch are mutually exclusive in toon.ts, so the
 *  hook uses the prop, NOT wave); on the Saniri rock (S3) his arm is raised
 *  in oath (wave); everywhere else he stands stern. */
const pattimura = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, headTilt = 0, wave = 0, prop: FrontOpts["prop"] = null, headTint?: string) => {
  const swaps = [HOOK_END / FPS, THOMAS / FPS, SANIRI_DAY / FPS, NAME / FPS, MORNING / FPS, WALL / FPS, FALL_WORD / FPS, RESIDENT / FPS, MARTHA / FPS, DUTCH300 / FPS, EMPTY / FPS, LUCKILY / FPS, UNLUCKILY / FPS, IMAGINE / FPS, THAT_IS / FPS, ARREST / FPS, BETRAYED / FPS, AGE34 / FPS, NAME_LIVES / FPS, TODAY / FPS, CTA / FPS];
  const at = pattAt(f);
  const hook = f < 106;
  const fo: FrontOpts = hook
    ? { mode: "stand", expr, blink: lidAt(t, 2600, swaps), headTilt, prop: ["knife", 0], phase: fq(f) / 66.7 + 1.11, headTint }
    : { mode: "stand", expr, blink: lidAt(t, 2600, swaps), headTilt, wave, ...(prop ? { prop } : {}), phase: fq(f) / 66.7 + 1.11, headTint };
  out.places.push(person(cam, { i: 2600, o: PATT_O, okey: "patt" }, at.x, at.y, at.z, { side: false, mirror: false }, fo, {}));
  blob(out, at.x, at.y, at.z);
};
/** Pattimura running (side view, S4a): the charge to the gate. Phase comes
 *  from his real x (story.pattPhase) so the feet never slide; stride 1.25. */
const pattimuraRun = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr) => {
  const at = pattAt(f);
  out.places.push(person(cam, { i: 2600, o: PATT_O, okey: "patt" }, at.x, at.y, at.z, { side: true, mirror: false },
    {}, { mode: "march", expr, blink: lidAt(t, 2600, [MORNING / FPS, WALL / FPS, FALL_WORD / FPS]), phase: pattPhase(fq(f)), stride: 1.25 }));
  blob(out, at.x, at.y, at.z);
};
/** Martha Christina Tiahahu (17), front-facing, scale 0.92 (younger, smaller) */
const martha = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, z: number, wave = 0, prop: FrontOpts["prop"] = null) => {
  out.places.push(person(cam, { i: 2610, o: MARTHA_O, okey: "martha" }, x, 0, z, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, 2610, [MARTHA / FPS, RESIDENT / FPS]), wave, ...(prop ? { prop } : {}), phase: fq(f) / 66.7 + 2.22 }, {}, 0.92));
  blob(out, x, 0, z, 0.92);
};
/** Pattimura charging through the gate TOWARD the camera (front view, S4b).
 *  Front view hides foot slide; phase still comes from his real x. */
const pattimuraMarch = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr) => {
  const at = pattAt(f);
  out.places.push(person(cam, { i: 2600, o: PATT_O, okey: "patt" }, at.x, at.y, at.z, { side: false, mirror: false },
    { prop: ["knife", 0] }, { mode: "march", expr, blink: lidAt(t, 2600, [MORNING / FPS, WALL / FPS, FALL_WORD / FPS]), phase: pattPhase(fq(f)), stride: 1.25 }));
  blob(out, at.x, at.y, at.z);
};
/** Martha running beside her father (side view, S4a) */
const marthaRun = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr) => {
  const at = pattAt(f), x = at.x - 2, z = 3;
  out.places.push(person(cam, { i: 2610, o: MARTHA_O, okey: "martha" }, x, 0, z, { side: true, mirror: false },
    {}, { mode: "march", expr, blink: lidAt(t, 2610, [MORNING / FPS]), phase: (pattAt(fq(f)).x - 2 + 36) / 2.0, stride: 1.25 }, 0.92));
  blob(out, x, 0, z, 0.92);
};
/** Martha charging through the gate TOWARD the camera (front view, S4b) */
const marthaMarch = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr) => {
  const at = pattAt(f), x = at.x - 2, z = 3;
  out.places.push(person(cam, { i: 2610, o: MARTHA_O, okey: "martha" }, x, 0, z, { side: false, mirror: false },
    { prop: ["knife", 0] }, { mode: "march", expr, blink: lidAt(t, 2610, [MORNING / FPS]), phase: (pattAt(fq(f)).x - 2 + 36) / 2.0, stride: 1.25 }, 0.92));
  blob(out, x, 0, z, 0.92);
};
/** one Maluku fighter running in the charge (side view, S4a) */
const fighterRun = (cam: CamInfo, t: number, f: number, out: Stage, k: number, dx: number, dz: number, expr: Expr) => {
  const at = pattAt(f), x = at.x + dx, z = 0.5 + dz;
  const i = 2640 + k;
  out.places.push(person(cam, { i, o: FIGHTER(20 + k), okey: `fighter${k}` }, x, 0, z, { side: true, mirror: false },
    {}, { mode: "march", expr, blink: lidAt(t, i, [MORNING / FPS]), phase: (pattAt(fq(f)).x + dx + 36) / 2.0, stride: 1.25 }));
  blob(out, x, 0, z);
};
/** one Maluku fighter charging through the gate TOWARD the camera (front view, S4b) */
const fighterMarch = (cam: CamInfo, t: number, f: number, out: Stage, k: number, dx: number, dz: number, expr: Expr) => {
  const at = pattAt(f), x = at.x + dx, z = 0.5 + dz;
  const i = 2640 + k;
  out.places.push(person(cam, { i, o: FIGHTER(20 + k), okey: `fighter${k}` }, x, 0, z, { side: false, mirror: false },
    { prop: ["knife", 0] }, { mode: "march", expr, blink: lidAt(t, i, [MORNING / FPS]), phase: (pattAt(fq(f)).x + dx + 36) / 2.0, stride: 1.25 }));
  blob(out, x, 0, z);
};
/** the contact shadow of a body LYING on the ground (a fallen soldier): a long
 *  soft ellipse along the body's ground direction (after the roll tip-over the
 *  crown lies ~2.16 m from the feet, sideways from the camera), centred on the
 *  body's midpoint. The flat fx's long axis (h) points along
 *  (-sin rot, -cos rot) on the ground, so rot = atan2(-hx, -hz). */
const lyingBlob = (out: Stage, x: number, z: number, dir: number, cam: CamInfo) => {
  const yaw = Math.atan2(cam.pos.x - x, cam.pos.z - z);
  const hx = -dir * Math.cos(yaw), hz = dir * Math.sin(yaw);
  const cc = hexOf(CONTACT[LNAME], 1);
  const rot = Math.atan2(-hx, -hz);
  out.fx.push({ key: `blob|fallen|${cc}`, cw: 128, ch: 256, draw: (p) => fxShadow(p, cc),
    x: x + hx * 1.08, y: 0.018, z: z + hz * 1.08, w: 0.55, h: 2.2, flat: true, rot });
};
/** POSE SEPERTI MANUSIA BIASA (aturan Kondo 5 Des ~03:26 WIB): a fallen body
 *  must LIE on the ground — body horizontal, head on the ground — not stand
 *  upright flailing. The old "fall" drawing alone was an upright flail; now
 *  the card TIPS OVER (Place.roll, the mesh origin is at the feet, so a 90°
 *  roll lays the crown on the ground 2.16 m sideways) over 14 f, and the
 *  shadow switches from the feet blob to the lying shadow halfway down.
 *  `fall` is now the fall START frame (0 = never falls), not a boolean. */
const fallOf = (f: number, fall: number) => (fall > 0 ? smooth((f - fall) / 14) : 0);
const fallDir = (i: number) => (hh(i, 5) < 0.5 ? 1 : -1);
const fallShadow = (out: Stage, x: number, z: number, fp: number, dir: number, cam: CamInfo) => {
  if (fp < 0.5) blob(out, x, 0, z);
  else lyingBlob(out, x, z, dir, cam);
};
/** one Dutch soldier (KNIL), front-facing, rifle at hand */
const dutch = (cam: CamInfo, t: number, f: number, out: Stage, k: number, x: number, z: number, expr: Expr, march = false, phase = 0, fall = 0) => {
  const i = 2610 + k, fp = fallOf(f, fall), dir = fallDir(i);
  out.places.push(person(cam, { i, o: DUTCH_O, okey: `dutch${k}` }, x, 0, z, { side: false, mirror: false },
    { mode: fp > 0 ? "fall" : march ? "march" : "stand", expr, blink: lidAt(t, i, [MORNING / FPS, DUTCH300 / FPS, RESIDENT / FPS]), phase: march ? phase : fq(f) / 66.7 + ((2610 + k) % 7) * 0.37 }, {}, 1, dir * fp * Math.PI / 2));
  if (!fall) blob(out, x, 0, z);
  else fallShadow(out, x, z, fp, dir, cam);
};
/** one Acehnese fighter, front-facing */
const fighter = (cam: CamInfo, t: number, f: number, out: Stage, k: number, x: number, z: number, expr: Expr, fall = 0) => {
  const i = 2640 + k, fp = fallOf(f, fall), dir = fallDir(i);
  out.places.push(person(cam, { i, o: FIGHTER(20 + k), okey: `fighter${k}` }, x, 0, z, { side: false, mirror: false },
    { mode: fp > 0 ? "fall" : "stand", expr, blink: lidAt(t, i, [WALL / FPS, MORNING / FPS]), phase: fq(f) / 66.7 + ((2640 + k) % 7) * 0.37 }, {}, 1, dir * fp * Math.PI / 2));
  if (!fall) blob(out, x, 0, z);
  else fallShadow(out, x, z, fp, dir, cam);
};
/** one villager, front-facing */
const villager = (cam: CamInfo, t: number, f: number, out: Stage, k: number, x: number, z: number, expr: Expr, wave = 0) => {
  const i = 2670 + k;
  out.places.push(person(cam, { i, o: FIGHTER(40 + k), okey: `villager${k}` }, x, 0, z, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, i, [TODAY / FPS, CTA / FPS]), wave, phase: fq(f) / 66.7 + ((2670 + k) % 7) * 0.37 }, {}));
  blob(out, x, 0, z);
};
/** Residen Van den Berg: dark civilian suit; falls (mode fall) in the
 *  courtyard fight at RESIDENT — tasteful, no gore, he simply collapses */
const resident = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x = 6, z = -6, fall = 0) => {
  const fp = fallOf(f, fall), dir = fallDir(2700);
  out.places.push(person(cam, { i: 2700, o: RESIDENT_O, okey: "resident" }, x, 0, z, { side: false, mirror: false },
    { mode: fp > 0 ? "fall" : "stand", expr, blink: lidAt(t, 2700, [RESIDENT / FPS, WALL / FPS]), phase: fq(f) / 66.7 + 1.85 }, {}, 1, dir * fp * Math.PI / 2));
  if (!fall) blob(out, x, 0, z);
  else fallShadow(out, x, z, fp, dir, cam);
};
/** Mayor Beetjes: the Dutch officer sent from Ambon with 300 soldiers */
const beetjes = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x = -20, z = 6) => {
  out.places.push(person(cam, { i: 2710, o: BEETJES_O, okey: "beetjes" }, x, 0, z, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, 2710, [DUTCH300 / FPS, EMPTY / FPS]), phase: fq(f) / 66.7 + 0.37 }, {}));
  blob(out, x, 0, z);
};
/** grey smoke puffs over the fort in the hook (S1): the fort is under attack */
const smokeFx = (f: number, out: Stage) => {
  if (f >= 106) return;
  const drift = f * 0.008;
  for (const [x, y, z, s] of [[32, 6.5, 4, 1.0], [28, 8, 2, 1.3], [24, 5.5, 8, 0.9]] as const) {
    const yy = y + f * 0.004; // smoke rises as it drifts
    out.fx.push({
      key: `smoke${Math.round(s * 10)}`, cw: 300, ch: 300,
      draw: (p) => {
        // BUGFIX 5 Des 2026 ~19:00 WIB (verifikasi frame render run 47514515291):
        // asap lama (#b8bcc2, 3.2 m) tidak terbaca di langit biru — "smoking fort"
        // tidak kelihatan di f1/f53. Lebih gelap + lebih besar.
        p.ell(150, 170, 62, 46, "#98a0a8", 4, 0, 360, -20);
        p.ell(105, 215, 46, 34, "#888f97", 4, 0, 360, -10);
        p.ell(200, 220, 50, 36, "#a8b0b8", 4, 0, 360, 10);
      },
      x: x + drift, y: yy, z, w: 4.4 * s, h: 4.4 * s, soft: true,
    });
  }
};
/** the ember FALLS into the dry straw, then the glow + flame grow (S7a).
 *  The ember drops from 1.6 m to the straw (y 0.45) over the first 24 f of
 *  S18 ("Imagine a single ember falling into dry straw"), then emberAt(f)
 *  grows the glow; the flame catches at e > 0.7. */
const emberFx = (f: number, out: Stage) => {
  const e = emberAt(f);
  if (e <= 0.01) return;
  const fallU = clamp01((f - IMAGINE) / 24);
  if (fallU < 1) {
    out.fx.push({
      key: `emberfall${Math.round(fallU * 10)}`, cw: 300, ch: 300,
      draw: (p) => fxBurst(p, 0.5, "#ff8a2a"),
      x: 26, y: 1.6 - 1.15 * fallU, z: 16, w: 0.32, h: 0.32, soft: true,
    });
  }
  out.fx.push({
    key: `ember${Math.round(e * 10)}`, cw: 300, ch: 300,
    draw: (p) => fxBurst(p, 0.5, "#ff7a2a"),
    x: 26, y: 0.45, z: 16, w: 0.9 * e + 0.3, h: 0.9 * e + 0.3, soft: true,
  });
  if (e > 0.7) {
    out.fx.push({
      key: "flame", cw: 300, ch: 300,
      draw: (p) => fxBurst(p, 0.5, "#ffd23a"),
      x: 26, y: 0.7, z: 16, w: 0.7, h: 0.9, soft: true,
    });
  }
};
/** DUST PUFF at the gate (S4b, "fell." FALL_WORD — kit efek visual): the doors
 *  hit the ground and kick up a grey-brown cloud at the gate base. Rises +
 *  expands over 20 f, fades over the last 10 f. One big effect for S4b. */
const dustFx = (f: number, out: Stage) => {
  const u = (f - FALL_WORD) / 30;
  if (u < 0 || u >= 1) return;
  const a = u < 0.66 ? 0.55 : 0.55 * (1 - (u - 0.66) / 0.34);
  const w = 1.5 + 3.0 * u, y = 0.6 + 0.9 * u, al = a.toFixed(2);
  out.fx.push({
    key: `dust${Math.round(u * 10)}`, cw: 300, ch: 300,
    draw: (p) => {
      p.ell(150, 170, 62, 46, `rgba(168,154,134,${al})`, 4, 0, 360, -20);
      p.ell(105, 215, 46, 34, `rgba(152,138,118,${al})`, 4, 0, 360, -10);
      p.ell(200, 220, 50, 36, `rgba(184,168,148,${al})`, 4, 0, 360, 10);
    },
    x: -29, y, z: 0, w, h: w * 0.7, soft: true,
  });
};
/** IMPACT STARS over the Resident's head (S4c, RESIDENT f684 — kit "bintang
 *  impact"): four yellow stars circle his head as he is struck and falls.
 *  Pop in over 2 f, orbit, shrink away over the last 4 f; the stars follow
 *  the head's height down as the body tips over. One big effect for S4c. */
const starsFx = (f: number, out: Stage) => {
  const u = (f - RESIDENT) / 12;
  if (u < 0 || u >= 1) return;
  const s = u < 0.17 ? u / 0.17 : u > 0.66 ? (1 - u) / 0.34 : 1;
  const fp = smooth((f - RESIDENT) / 14);
  const y = 0.35 + 1.45 * Math.cos(fp * Math.PI / 2);
  out.fx.push({
    key: `stars${Math.round(u * 8)}`, cw: 420, ch: 220,
    draw: (p) => fxStars(p, u),
    x: -2, y, z: -1, w: 1.6 * s, h: 0.9 * s, soft: true,
  });
};
/** STEAM FROM THE EARS (S3a oath climax f440-477 — 3-video "warna = emosi"):
 *  RETIRED 5 Des 2026 ~19:00 WIB: ungu + uap terbaca komedi di verifikasi frame
 *  render (run 47514515291) — diganti wajah MERAH tanpa uap. Fungsi disimpan
 *  (tidak dipanggil) supaya mudah dikembalikan bila Kondo minta.
 *  Pattimura's anger peaks as the oath is sworn: 3 white puffs (left ear,
 *  crown, right ear) rise + expand + fade, staggered 4 f apart, cycling every
 *  12 f; intensity follows the same anger ramp as the purple headTint.
 *  One big effect for S3a (the purple face is the other half of it). */
const steamFx = (f: number, out: Stage) => {
  if (f < 440 || f >= 477) return;
  const at = pattAt(f);
  const anger = f < 448 ? (f - 440) / 8 : f < 470 ? 1 : 1 - (f - 470) / 7;
  out.fx.push({
    key: `steam${Math.floor(f / 2.5)}`, cw: 300, ch: 300,
    draw: (p) => {
      for (let k = 0; k < 3; k++) {
        const cyc = ((f - 440 + k * 4) % 12) / 12; // 0..1, staggered 4 f
        const a = anger * 0.75 * (1 - cyc);
        const y = 185 - cyc * 115; // rises from the ears up past the crown
        const r = 22 + cyc * 30; // expands as it rises
        const x = 150 + (k - 1) * 85; // left ear, crown, right ear
        p.ell(x, y, r, r * 0.75, `rgba(255,255,255,${a.toFixed(2)})`, 4, 0, 360, 0);
      }
    },
    x: at.x, y: at.y + 1.78, z: at.z, w: 1.3, h: 1.3, soft: true,
  });
};
/** the Maluku islands on the map board light up one by one (S7b/S7c).
 *  Board centre (30, 1.15, 12), 1.5 m wide along z (u 0..1 -> z 11.25..12.75),
 *  1.1 m tall (v 0..1 -> y 0.6..1.7); glows sit 0.3 m west of the board. */
const MAP_ISLANDS: [number, number][] = [
  [1.21, 12.22], // Haruku
  [1.04, 12.45], // Nusalaut
  [1.26, 11.93], // Ambon
  [0.99, 11.55], // Seram
];
const islandFx = (f: number, out: Stage) => {
  if (f < ONE_FORT) return;
  MAP_ISLANDS.forEach(([y, z], i) => {
    const g = islandAt(i, f);
    if (g <= 0.01) return;
    out.fx.push({
      key: `island${i}${Math.round(g * 10)}`, cw: 300, ch: 300,
      draw: (p) => fxBurst(p, 0.5, "#ffd23a"),
      x: 29.7, y, z, w: 0.55, h: 0.55, soft: true,
    });
  });
};

/** everything with a face in shot `id` at time t (frame f) */
export const stage = (id: number, t: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1];
  LNAME = lightAt(f); // GAYA 2.5D: light is per-FRAME (S5b night, S8 silver), not per-shot
  findSun(cam, SUN);
  void smooth;
  switch (s.crowd) {
    case "hook":
      // S1a: Pattimura's face BIG, parang raised; S1b: the fighters behind him
      // + the smoking fort wide. Smoke drifts over the fort.
      pattimura(cam, t, f, out, "stern");
      HOOK_CROWD.forEach(([x, z], k) => fighter(cam, t, f, out, k, x, z, "stern"));
      smokeFx(f, out);
      break;
    case "setting": {
      // Saparua village + the fort: villagers grave as the oppression is
      // counted (MALUKU -> nervous, SPICE -> shock); the Dutch column marches
      // by the gate (S2b) with cannons.
      const expr: Expr = f < MALUKU ? "neutral" : f < SPICE ? "nervous" : "shock";
      VILLAGE_CROWD.forEach(([x, z], k) => villager(cam, t, f, out, k, x, z, expr));
      // TREADMILL FIX (skill: MAJU = LANGKAH x FREKUENSI — kaki bergerak tapi
      // badan tidak maju = BUG): the column ADVANCES east at the stride-matched
      // speed 0.5 m/s (0.5 m/step x 1 step/s = 0.0167 m/f), from the SPICE beat.
      if (f >= SPICE) {
        FORT_TROOPS.slice(0, 6).forEach(([x, z], k) => dutch(cam, t, f, out, 20 + k, x + (f - SPICE) * 0.0167, z, "stern", true, (fq(f) / 30) * 0.5 + k * 0.1));
      }
      // kit stickman 2.5D: never hold one expression >4 s — Pattimura hears the
      // oppression counted and his face turns with it (neutral -> nervous -> stern).
      pattimura(cam, t, f, out, f < MALUKU ? "neutral" : f < SPICE ? "nervous" : "stern");
      break;
    }
    case "saniri":
      if (f < NAME) {
        // S3a: Pattimura stands on the rock, the ring of villagers around him.
        // The oath weighs on him mid-shot (stern -> nervous -> ANGRY at the
        // climax, never one expression >4 s) before the name is spoken and he
        // grins (S3b). 3-VIDEO colour-change: at the climax (f440-477) his head
        // turns RED with anger (headTint ramps in 8 f, holds, ramps out 7 f).
        // BUGFIX 5 Des 2026 ~19:00 WIB (verifikasi frame render run 47514515291):
        // ungu #8b5cf6 + uap dari telinga terbaca KOMEDI di frame kecil, bukan
        // marah — sesuai instruksi tugas, diturunkan ke MERAH dan uap DIHAPUS.
        const s3expr: Expr = f < 380 ? "stern" : f < 440 ? "nervous" : "angry";
        const anger = f < 440 ? 0 : f < 448 ? (f - 440) / 8 : f < 470 ? 1 : 1 - (f - 470) / 7;
        const headTint = anger > 0 ? mix(PATT_O.skin ?? "#ffe2c2", "#c0392b", anger) : undefined;
        pattimura(cam, t, f, out, s3expr, 0, 1, null, headTint);
        SANIRI_CROWD.forEach(([x, z], k) => villager(cam, t, f, out, k, x, z, "neutral"));
      } else {
        // S3b: his name is spoken — he raises his parang, the crowd cheers
        pattimura(cam, t, f, out, "grin", 0, 1);
        SANIRI_CROWD.forEach(([x, z], k) => villager(cam, t, f, out, k, x, z, "laugh", 1));
      }
      break;
    case "assault": {
      // S4a: the side-view charge — Pattimura + Martha + 8 fighters run to the
      // gate, feet matched to the ground (ends f573, he is at x=-31, still
      // west of the wall). S4b: the charge THROUGH the gate toward the camera
      // (front march) — the doors fall at "fell." f661 in frame. S4c: the
      // courtyard fight — the Resident falls on cue as his word is spoken
      // (the S4c cut IS at RESIDENT f684), Dutch soldiers fall on cue.
      // S4d: Pattimura + Martha side by side as her line is spoken.
      if (f < 573) {
        pattimuraRun(cam, t, f, out, "stern");
        marthaRun(cam, t, f, out, "stern");
        const RUN_OFFS: [number, number][] = [[-3, 2], [-5, -1], [-7, 2.5], [-4, -2], [-9, 1], [-6, 3], [-10, -1.5], [-2, 3.5]];
        RUN_OFFS.forEach(([dx, dz], k) => fighterRun(cam, t, f, out, k, dx, dz, "stern"));
      } else if (f < 684) {
        pattimuraMarch(cam, t, f, out, "stern");
        marthaMarch(cam, t, f, out, "stern");
        const RUN_OFFS: [number, number][] = [[-3, 2], [-5, -1], [-7, 2.5], [-4, -2], [-9, 1], [-6, 3], [-10, -1.5], [-2, 3.5]];
        RUN_OFFS.forEach(([dx, dz], k) => fighterMarch(cam, t, f, out, k, dx, dz, "stern"));
        dustFx(f, out); // dust puff at the gate when the doors fall ("fell." f661)
      } else if (f < 755) {
        // S4c FIXED 5 Des: re-staged tight around Pattimura's path (z 0.5) so
        // the tracking camera keeps everyone in frame — Martha beside him,
        // the fallen Resident ahead, 2 dazed Dutch (first falls at f704),
        // 2 shock Dutch north of the fight.
        pattimura(cam, t, f, out, "stern", 0, 0, ["knife", 0]);
        martha(cam, t, f, out, "stern", -3, 2, 0, ["knife", 0]);
        // POSE MANUSIA BIASA: the Resident tips over on his word (RESIDENT,
        // the S4c cut) and lies on the ground; the 2 Dutch tip over at f704.
        resident(cam, t, f, out, "pained", -2, -1, RESIDENT);
        const S4C_DUTCH: [number, number][] = [[-7, 3], [-5.5, 3.5]];
        S4C_DUTCH.forEach(([x, z], k) => dutch(cam, t, f, out, 30 + k, x, z, "dazed", false, 0, k < 2 ? 704 : 0));
        dutch(cam, t, f, out, 40, -7, -2, "shock");
        dutch(cam, t, f, out, 41, -3, -2, "shock");
        starsFx(f, out); // impact stars over the Resident's head (f684)
      } else {
        // S4d FIXED 5 Des: Martha + fighters walk WEST with Pattimura (he goes
        // 0 -> -8 during the shot) so the tracking camera keeps them in frame.
        const at = pattAt(f);
        pattimura(cam, t, f, out, "stern", 0, 0, ["knife", 0]);
        martha(cam, t, f, out, "stern", at.x + 2.2, 2.5, 0, ["knife", 0]);
        const S4D_FIGHTERS: [number, number][] = [[at.x - 1, -1], [at.x + 3.5, -0.5], [at.x + 4.5, 0.5]];
        S4D_FIGHTERS.forEach(([x, z], k) => fighter(cam, t, f, out, 70 + k, x, z, "grin"));
      }
      break;
    }
    case "beetjes":
      if (f < EMPTY) {
        // S5a: Beetjes' column marches toward the empty fort from the west.
        // TREADMILL FIX (same as S2b): the column ADVANCES east (into the fort)
        // at the stride-matched 0.5 m/s from the DUTCH300 beat.
        beetjes(cam, t, f, out, "stern", -20, 6);
        COLUMN.forEach(([x, z], k) => dutch(cam, t, f, out, 60 + k, x + (f - DUTCH300) * 0.0167, z, "stern", true, (fq(f) / 30) * 0.5 + k * 0.12));
      } else if (f < HABIS) {
        // S5b: Pattimura hides with his fighters in the jungle — tense, waiting
        // (nervous, not stern: the ambush is not yet sprung).
        pattimura(cam, t, f, out, "nervous");
        JUNGLE_HIDERS.forEach(([x, z], k) => fighter(cam, t, f, out, k, x, z, "stern"));
      } else {
        // S5c: high crane-up — the column surrounded from all sides. Half the
        // column tips over ON the word "wiped" (WIPE f1052, the flash + the
        // wipeout crash land here too); the other half stands in shock.
        beetjes(cam, t, f, out, "shock", -20, 6);
        COLUMN.forEach(([x, z], k) => dutch(cam, t, f, out, 60 + k, x, z, "shock", false, 0, k % 2 === 1 ? WIPE : 0));
        SIEGE_RING.forEach(([x, z], k) => fighter(cam, t, f, out, 10 + k, x, z, "stern"));
      }
      break;
    case "snap":
      if (f < UNLUCKILY) {
        // S6a: dawn before the fort — Pattimura RELIEVED, the fire spread and
        // the flag is coming down: this is their victory, good news.
        pattimura(cam, t, f, out, "relief");
        dutch(cam, t, f, out, 40, -28, 6, "neutral");
        dutch(cam, t, f, out, 41, -40, -4, "neutral");
      } else {
        // S6b: the flag slides down the pole; the bigger force arrives
        beetjes(cam, t, f, out, "stern", 24, 14);
        dutch(cam, t, f, out, 42, 20, 16, "stern");
        dutch(cam, t, f, out, 43, 26, 6, "stern");
        dutch(cam, t, f, out, 44, 34, 14, "stern");
      }
      break;
    case "analogy":
      if (f < ONE_FORT) {
        // S7a: macro — one ember in the dry straw
        emberFx(f, out);
      } else if (f < THAT_IS) {
        // S7b: the Maluku map — islands light up one by one
        islandFx(f, out);
      } else {
        // S7c: Pattimura beside the map, pointing at the lit islands
        pattimura(cam, t, f, out, "grin", 0, 1);
        islandFx(f, out);
      }
      break;
    case "consequence":
      if (f < BETRAYED) {
        // S8a: the capture in the Siri Sori jungle — tasteful, no violence.
        // The betrayer stands apart at the clearing edge, arm raised, pointing
        // the soldiers to Pattimura (narration: "betrayed by his own people").
        // S8a FIXED 5 Des: cluster tightened (betrayer + Beetjes moved in) so
        // the new south-west camera keeps all six figures in frame.
        // S8a: captured — worried, then shock at the word "betrayed.", then
        // defiant. The betrayer hesitates (nervous), then points with the sly
        // face (kit: sly = licik) — anticipation + easeOutBack overshoot.
        const pexpr: Expr = f < BETRAYED ? "nervous" : f < BETRAYED + 16 ? "shock" : "stern";
        pattimura(cam, t, f, out, pexpr);
        // BUGFIX 5 Des 2026 ~19:00 WIB (verifikasi frame render run 47514515291):
        // betrayer di (86,-3) terpotong SETENGAH di tepi kiri frame S8a — gesture
        // tunjuk (betrayWave) tidak terbaca. Pindah ke (87.5,-2): utuh di frame,
        // tetap terpisah dari cluster, menunjuk ke arah Pattimura. Kamera S8a
        // TIDAK diubah (clearance tetap).
        villager(cam, t, f, out, 90, 87.5, -2, f < BETRAYED ? "nervous" : "sly", betrayWave(fq(f)));
        beetjes(cam, t, f, out, "stern", 85, 3);
        CAPTURE_SOLDIERS.forEach(([x, z], k) => dutch(cam, t, f, out, 70 + k, x, z, "stern"));
      } else {
        // S8b/S8c: the gallows before Fort Victoria — FAR, respectful;
        // Pattimura stands before it, small in frame
        pattimura(cam, t, f, out, "stern");
        GALLOWS_TROOPS.forEach(([x, z], k) => dutch(cam, t, f, out, 80 + k, x, z, "neutral"));
      }
      break;
    case "callback":
      if (f < TODAY) {
        // S9a: the street sign + the crowd waving
        pattimura(cam, t, f, out, "grin", 0, 1);
        STREET_CROWD.forEach(([x, z], k) => villager(cam, t, f, out, 30 + k, x, z, "laugh", 1));
      } else {
        // S9b: the Rp 1.000 banknote close-up — Pattimura stands proud by it
        // (grin), then a warm inviting smile for the subscribe ask (never hold
        // one expression >4 s; the CTA is the emotion point).
        pattimura(cam, t, f, out, f < CTA ? "grin" : "smile", 0, 1);
        STREET_CROWD.forEach(([x, z], k) => villager(cam, t, f, out, 30 + k, x, z, "laugh", 1));
      }
      break;
    default: break;
  }
  void HOOK_END; void YEAR; void MALUKU; void SPICE; void THOMAS;
  void SANIRI_DAY; void NAME; void MORNING; void WALL; void FALL_WORD;
  void RESIDENT; void MARTHA; void DUTCH300; void EMPTY; void HABIS; void WIPE;
  void LUCKILY; void UNLUCKILY; void IMAGINE; void ONE_FORT; void THAT_IS;
  void ARREST; void BETRAYED; void AGE34; void NAME_LIVES; void YEARS156; void TODAY; void CTA;
  void pattAt;
  void viewOf; void fxNote; void KID; void D0;
  return out;
};
export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
