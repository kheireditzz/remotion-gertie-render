// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for Hugh Glass.
// Glass (stickman trapper, buckskin tan) + his party + Fitzgerald & young Bridger +
// the Fort Kiowa trappers. Cards live on the NOINK layer so the world ink pass never
// outlines their quads. Every crowd is 3-7 people, never one lonely figure (Kondo 1 Des
// 2026) — except the deliberate solitude beats: Glass ALONE after being abandoned
// (S5) and ALONE on the crawl (S6) — that IS the story.
// KUALITAS REFERENSI — VIDEO ES PUTER: characters are BIG in frame (medium/close-up
// dominant, 60-70% of frame height) — the cameras in story.ts sit close for that; the
// cast here keeps everyone whole and readable at those distances.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, townsfolk, KID, fxNote, fxBurst, fxStars, fxShadow, fxContact,
  Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import {
  FPS, D0, SHOTS, smooth, clamp01, V3,
  MAULED, SAFETY, SETTING, BECAUSE, NEAR, CUBS, CHARGED, CLAWS, DIED, TWO, FITZ,
  DUG, TOOK, WALKED, LUCKILY, UNLUCKILY, HERE, WRAPPED, CRAWLED, WALKED2, CHEYENNE,
  RAFT, SIX, STAGGERED, KIOWA, ALIVE, WENT, FOUND, FORGAVE, REVENANT, LEGEND,
  ATTACK, CUB1, CUB2, GRAVE, BERRY1, BERRY2, RAFT_X, FORT_GATE, FORT_C, FORGIVE,
  glassWalkAt, glassCrawlAt, glassLimpAt, raftAt, leaveAt, glassStaggerAt,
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
/** Hugh Glass: buckskin tan jacket, dark brown trousers, fur cap, dark hair.
 *  He STAYS a stickman (Kondo 3 Des 2026) — only the BEAR is realistic. */
const GLASS_O: Outfit = { jacket: "#9a6a35", pants: "#4a3a28", boots: "#2a2018", hat: "cap", cap: "#6a4a2a", hair: "#2a2018", skin: "#ffe2c2" };
/** John Fitzgerald: older, grey-green coat, carries the rifle he takes */
const FITZ_O: Outfit = { jacket: "#4a5a48", pants: "#3a3a34", boots: "#1a1a1a", hat: "cap", cap: "#3a3a30", hair: "#6a6a6a", skin: "#f5c9a0", rifle: true };
/** young Jim Bridger, 19: blue-grey jacket, smaller (scale 0.92) */
const BRIDGER_O: Outfit = { jacket: "#3f5a7a", pants: "#3a3a40", boots: "#1a1a1a", hat: "cap", cap: "#2a3a4a", hair: "#4a3020", skin: "#ffe2c2" };
/** a third trapper of the party (Ashley expedition) */
const PARTY_O: Outfit = { jacket: "#7a4a3a", pants: "#3d4440", boots: "#1a1a1a", hat: "cap", cap: "#4a3020", hair: "#1a1a1a", skin: "#ecd0b6" };
/** Fort Kiowa trappers: townsfolk in varied outfits */
const TRAPPER = (v: number) => townsfolk(v);
import { SKINS } from "./toon";

/** one trapper, front-facing, standing */
const trapper = (cam: CamInfo, t: number, f: number, out: Stage, k: number, x: number, y: number, z: number, expr: Expr, sit = false) => {
  const i = 2400 + k;
  out.places.push(person(cam, { i, o: TRAPPER(k), okey: `trap${k}` }, x, y, z, { side: false, mirror: false },
    { mode: sit ? "sit" : "stand", expr, blink: lidAt(t, i, [CLAWS / FPS, DIED / FPS, LUCKILY / FPS, UNLUCKILY / FPS, KIOWA / FPS, FORGAVE / FPS]) }, {}));
  if (!sit) blob(out, x, y, z);
};

/** Hugh Glass, front-facing, in any pose the story needs */
const glass = (cam: CamInfo, t: number, f: number, out: Stage, x: number, y: number, z: number, expr: Expr, mode: "stand" | "sit" | "fall" = "stand", rifle = false, wave?: number, headTilt?: number) => {
  const o: Outfit = rifle ? { ...GLASS_O, rifle: true } : GLASS_O;
  out.places.push(person(cam, { i: 2300, o, okey: "glass" }, x, y, z, { side: false, mirror: false },
    { mode, expr, blink: lidAt(t, 2300, [MAULED / FPS, CLAWS / FPS, DIED / FPS, LUCKILY / FPS, UNLUCKILY / FPS, KIOWA / FPS, FORGAVE / FPS]), wave, headTilt }, {}));
  if (mode !== "fall") blob(out, x, y, z);
};

/** Glass + 2 trappers walk FORWARD along the scouting trail (S2b) — no treadmill */
const walkParty = (cam: CamInfo, t: number, f: number, out: Stage) => {
  const outfits: [Outfit, string][] = [[GLASS_O, "glass"], [PARTY_O, "party"], [FITZ_O, "fitz"]];
  outfits.forEach(([o, key], k) => {
    const p = glassWalkAt(f, k), i = 2300 + k;
    const mirror = cam.right.x < 0; // walking -x/-z: mirror when the walk direction is camera-left
    out.places.push(person(cam, { i, o, okey: key }, p.x, D0, p.z, { side: p.moving, mirror },
      { mode: "stand", expr: "neutral", blink: lidAt(t, i) },
      { mode: "march", phase: (t * 1.6 + k * 0.2) % 1, expr: "neutral", blink: lidAt(t, i) }));
    blob(out, p.x, D0, p.z);
  });
};

/** Glass CRAWLS forward along the trail (S6a) — STAGE IT AS: seated-drag, side
 *  "push" lunge, hands reaching low and forward, position translating forward.
 *  The rig cannot crawl prone; this is the honest stand-in the skill allows. */
const crawlGlass = (cam: CamInfo, t: number, f: number, out: Stage) => {
  const p = glassCrawlAt(f);
  const mirror = cam.right.x < 0;
  out.places.push(person(cam, { i: 2300, o: GLASS_O, okey: "glass" }, p.x, D0, p.z, { side: true, mirror },
    { mode: "stand", expr: "stern", blink: lidAt(t, 2300, [CRAWLED / FPS]) },
    { mode: "push", pose: 1, hand: [590, 780], expr: "stern", blink: lidAt(t, 2300, [CRAWLED / FPS]) }));
  blob(out, p.x, D0, p.z);
};

/** Glass limp-walks (S6b) and staggers into the fort (S7b): slow march, leaning. */
const limpGlass = (cam: CamInfo, t: number, f: number, out: Stage, p: { x: number; z: number; moving: boolean }, phaseRate: number) => {
  const mirror = cam.right.x < 0;
  out.places.push(person(cam, { i: 2300, o: GLASS_O, okey: "glass" }, p.x, D0, p.z, { side: p.moving, mirror },
    { mode: "stand", expr: "dazed", blink: lidAt(t, 2300) },
    { mode: "march", phase: (t * phaseRate) % 1, expr: "dazed", blink: lidAt(t, 2300) }));
  blob(out, p.x, D0, p.z);
};

/** Fitzgerald + Bridger dig the grave (S4a): braced lunge, hands low to the dirt. */
const diggers = (cam: CamInfo, t: number, f: number, out: Stage) => {
  const dig = (k: number, o: Outfit, key: string, dx: number, dz: number) => {
    const i = 2310 + k;
    const mirror = cam.right.x < 0;
    out.places.push(person(cam, { i, o, okey: key }, GRAVE[0] + dx, D0, GRAVE[2] + dz, { side: true, mirror },
      { mode: "stand", expr: "stern", blink: lidAt(t, i, [DUG / FPS]) },
      { mode: "push", pose: 0.8, hand: [560, 820], expr: "stern", blink: lidAt(t, i, [DUG / FPS]) }));
    blob(out, GRAVE[0] + dx, D0, GRAVE[2] + dz);
  };
  dig(0, FITZ_O, "fitz", -1.6, -1.2);
  dig(1, BRIDGER_O, "bridger", 1.6, 1.2);
};

/** Fitzgerald + Bridger walk away from the grave with Glass's rifle (S4b). */
const leavers = (cam: CamInfo, t: number, f: number, out: Stage) => {
  const outfits: [Outfit, string][] = [[FITZ_O, "fitz"], [BRIDGER_O, "bridger"]];
  outfits.forEach(([o, key], k) => {
    const p = leaveAt(f, k), i = 2310 + k;
    const mirror = cam.right.x < 0;
    out.places.push(person(cam, { i, o, okey: key }, p.x, D0, p.z, { side: true, mirror },
      { mode: "stand", expr: "stern", blink: lidAt(t, i) },
      { mode: "march", phase: (t * 1.6 + k * 0.2) % 1, expr: "stern", blink: lidAt(t, i) }));
    blob(out, p.x, D0, p.z);
  });
};

/** the fort crowd: trappers at the gate, welcoming the survivor (S7) */
const fortCrowd = (cam: CamInfo, t: number, f: number, out: Stage) => {
  const spots: [number, number, Expr][] = [
    [76.5, 2.5, "shock"], [76.5, 7.5, "shock"], [84, 1.5, "relief"],
    [84, 8.5, "relief"], [88, 5, "neutral"], [72, 5, "neutral"],
  ];
  // S7b1 (1791-1850) shoots from OUTSIDE the fort, right next to the three
  // crowd members waiting west of the gate (x < 80) — from that camera they
  // loom huge and cut off at the frame edge (still fort-out v2). Hide them
  // for that stretch only; they are back for the S7a wide and the S7b2
  // inside shot, where they read as small figures through the gate.
  spots.forEach(([x, z, expr], k) => {
    if (x < 80 && f >= 1791 && f < 1850) return;
    trapper(cam, t, f, out, k, x, D0, z, expr);
  });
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
      // S1: the grizzly rearing over Glass — Glass down beneath her, shocked.
      // S1b (f>=60): his face BIG, the bear's head looming over him.
      glass(cam, t, f, out, ATTACK[0] + 0.5, D0, ATTACK[2] + 1.6, f >= MAULED - 2 ? "shock" : "neutral", "fall");
      break;
    case "setting":
      if (f < 200) {
        // S2a: the party stands by the trail, Glass in front with his rifle
        glass(cam, t, f, out, -6, D0, 8, "neutral", "stand", true);
        trapper(cam, t, f, out, 1, -7.6, D0, 6.8, "neutral");
        trapper(cam, t, f, out, 2, -4.4, D0, 9.2, "neutral");
      } else {
        // S2b: the three trappers walk FORWARD along the trail — feet stepping
        walkParty(cam, t, f, out);
      }
      break;
    case "action":
      if (f < CHARGED) {
        // S3a: the charge — Glass stands shocked, rifle half-raised, as the
        // bear runs at him (the bear itself is a 3D prop in world.ts)
        glass(cam, t, f, out, ATTACK[0], D0, ATTACK[2], f >= CUBS - 2 ? "shock" : "neutral", "stand", true);
        trapper(cam, t, f, out, 1, -14, D0, 6, "shock");
        trapper(cam, t, f, out, 2, -26, D0, -4, "shock");
      } else if (f < DIED) {
        // S3b: the mauling — Glass down under the rearing bear, face twisted
        glass(cam, t, f, out, ATTACK[0] + 0.5, D0, ATTACK[2] + 1.6, "shock", "fall");
      } else {
        // S3c: the bear is dead; Glass lies dazed, two friends stand over him
        glass(cam, t, f, out, ATTACK[0] + 0.5, D0, ATTACK[2] + 1.6, "dazed", "fall");
        trapper(cam, t, f, out, 1, -16, D0, 4, "stern");
        trapper(cam, t, f, out, 2, -24, D0, -3, "stern");
      }
      break;
    case "snap":
      if (f < DUG) {
        // S4a early: the two men stand over the fallen Glass, deciding
        glass(cam, t, f, out, ATTACK[0] + 0.5, D0, ATTACK[2] + 1.6, "dazed", "fall");
        trapper(cam, t, f, out, 1, GRAVE[0] - 1.6, D0, GRAVE[2] - 1.2, "stern");
        trapper(cam, t, f, out, 2, GRAVE[0] + 1.6, D0, GRAVE[2] + 1.2, "stern");
      } else if (f < TOOK) {
        // S4a: they dig the shallow grave (the mound grows in world.ts)
        glass(cam, t, f, out, ATTACK[0] + 0.5, D0, ATTACK[2] + 1.6, "dazed", "fall");
        diggers(cam, t, f, out);
      } else {
        // S4b: Fitzgerald takes the rifle and both men walk away
        glass(cam, t, f, out, ATTACK[0] + 0.5, D0, ATTACK[2] + 1.6, "dazed", "fall");
        leavers(cam, t, f, out);
      }
      break;
    case "deadpan":
      // S5: Glass wakes ALONE — sitting up, dazed, looking around at the empty
      // prairie. The solitude IS the shot (deliberate, per the story).
      glass(cam, t, f, out, -15, D0, 2.5, f >= UNLUCKILY - 2 ? "shock" : "dazed", "sit");
      break;
    case "explain":
      if (f < 1445) {
        // S6a: the crawl — Glass drags himself forward along the trail
        crawlGlass(cam, t, f, out);
      } else if (f < 1555) {
        // S6b: his leg healed enough — he limps forward, past the berry bush
        limpGlass(cam, t, f, out, glassLimpAt(f), 1.1);
      } else {
        // S6c: on the raft — Glass seated, drifting down the Cheyenne
        const p = raftAt(f);
        out.places.push(person(cam, { i: 2300, o: GLASS_O, okey: "glass" }, p.x, 0.35, p.z, { side: false, mirror: false },
          { mode: "sit", expr: "relief", blink: lidAt(t, 2300, [RAFT / FPS]) }, {}));
      }
      break;
    case "consequence":
      if (f < 1791) {
        // S7a: the fort gate wide — trappers waiting, the flag flying
        fortCrowd(cam, t, f, out);
      } else {
        // S7b: Glass staggers in through the gate; the crowd closes around him
        limpGlass(cam, t, f, out, glassStaggerAt(f), 0.9);
        fortCrowd(cam, t, f, out);
      }
      break;
    case "callback":
      if (f < FORGAVE) {
        // S8a: Glass faces young Bridger — hand raised in forgiveness (wave),
        // Bridger's head bowed (headTilt). Two more trappers watch.
        glass(cam, t, f, out, FORGIVE[0], D0, FORGIVE[2], "neutral", "stand", false, 1);
        out.places.push(person(cam, { i: 2311, o: BRIDGER_O, okey: "bridger" }, FORGIVE[0] + 2.2, D0, FORGIVE[2] + 0.6, { side: false, mirror: false },
          { mode: "stand", expr: "nervous", blink: lidAt(t, 2311, [FORGAVE / FPS]), headTilt: 0.14 }, {}));
        blob(out, FORGIVE[0] + 2.2, D0, FORGIVE[2] + 0.6);
        trapper(cam, t, f, out, 1, FORGIVE[0] - 2.5, D0, FORGIVE[2] + 2.5, "neutral");
        trapper(cam, t, f, out, 2, FORGIVE[0] + 4.5, D0, FORGIVE[2] - 1.5, "neutral");
      } else {
        // S8b: the golden wide — Glass + the party by the fort at sunset
        glass(cam, t, f, out, FORGIVE[0], D0, FORGIVE[2], "relief", "stand");
        trapper(cam, t, f, out, 1, FORGIVE[0] - 2.5, D0, FORGIVE[2] + 2.5, "grin");
        trapper(cam, t, f, out, 2, FORGIVE[0] + 2.5, D0, FORGIVE[2] - 1.5, "grin");
        trapper(cam, t, f, out, 3, FORGIVE[0] + 4.5, D0, FORGIVE[2] + 2, "neutral");
        trapper(cam, t, f, out, 4, FORGIVE[0] - 4.5, D0, FORGIVE[2] - 2, "neutral");
      }
      break;
    default: break;
  }
  void MAULED; void SAFETY; void BECAUSE; void CUBS; void CHARGED; void DIED; void FITZ;
  void TOOK; void WALKED; void HERE; void WRAPPED; void WALKED2; void CHEYENNE;
  void SIX; void STAGGERED; void ALIVE; void WENT; void FOUND; void REVENANT; void LEGEND;
  void CUB1; void CUB2; void BERRY1; void BERRY2; void RAFT_X; void FORT_GATE; void FORT_C;
  void viewOf; void fxBurst; void KID; void fxNote; void fxStars; void D0;
  return out;
};
export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
