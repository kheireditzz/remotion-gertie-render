// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for Simo Häyhä.
// Simo Häyhä ("the White Death", Winter War 1939-40): the Finnish sniper in white,
// the Soviet soldiers in brown greatcoats, his Finnish comrades in white, the
// officer who presents the honorary rifle, and old Simo on the golden trail.
// Cards live on the NOINK layer so the world ink pass never outlines their quads.
// Every crowd is 3-7 people, never one lonely figure (Kondo 1 Des 2026) — except
// the deliberate solitude beat: Simo ALONE at his snowbank (he IS alone — that is
// the story), and the clean explanation cutaway (S6a, the hunter + the deer).
// KUALITAS REFERENSI — VIDEO ES PUTER: characters are BIG in frame (medium/close-up
// dominant, 60-70% of frame height) — the cameras in story.ts sit close for that; the
// cast here keeps everyone whole and readable at those distances.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, townsfolk, KID, fxNote, fxBurst, fxStars, fxShadow, fxContact, fxPuff,
  Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import {
  FPS, D0, SHOTS, smooth, clamp01, V3,
  KILLED, ALL, SIMO, WHITE, BECAUSE, NOVEMBER, GRABBED, BURIED, WAITED, SHOT,
  CHRISTMAS, TWENTYFIVE, ARTILLERY, MARCH, DEAD, LUCKILY, UNLUCKILY, JAW, HOW,
  INVISIBLE, KILLS, WHITED, SUBSCRIBE, DAY,
  BANK, FARMHOUSE, HOSPITAL, DEER_CLEAR, SOVIET_X,
  simoAt, simoWalk, muzzleAt, burstAt,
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
let LNAME: "day" | "golden" | "night" | "silver" = "silver";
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
/** Simo Häyhä: white winter parka + white cap (hood), white trousers, brown
 *  boots, his M/28-30 rifle at the shoulder (outfit rifle flag). Reference:
 *  the Feb 1940 SA-Kuva photo — white hooded snowsuit, mittens, tall boots,
 *  rifle held vertically at his side. */
const SIMO_O: Outfit = { jacket: "#f2f2ee", pants: "#e8e8e2", boots: "#5a3b2a", hat: "cap", cap: "#f2f2ee", skin: "#f5c9a0", rifle: true };
/** old Simo (S8, golden hour): same white parka, grey hair showing under the cap */
const OLD_SIMO_O: Outfit = { jacket: "#f2f2ee", pants: "#e8e8e2", boots: "#5a3b2a", hat: "cap", cap: "#f2f2ee", hair: "#c8c8c8", skin: "#f5c9a0", rifle: true };
/** Soviet soldiers: brown/khaki greatcoat, dark shako cap, rifle at the shoulder */
const SOVIET_O: Outfit = { jacket: "#6b5a44", pants: "#5a4a38", boots: "#2a2018", hat: "shako", belt: "#d9c9a0", buttons: "#c9c9c9", rifle: true };
/** Finnish comrades: white parkas like Simo, varied caps (no rifles for the hospital scene) */
const COMRADE = (v: number): Outfit => {
  const caps = ["#f2f2ee", "#e8e8e2", "#dfe4e8"];
  return { jacket: "#f2f2ee", pants: "#e8e8e2", boots: "#5a3b2a", hat: "cap", cap: caps[v % 3], skin: "#f5c9a0", rifle: v % 2 === 0 };
};
/** the Finnish officer who presents the honorary rifle: dark green + tall shako */
const OFFICER_O: Outfit = { jacket: "#3a4a3a", pants: "#3d4440", boots: "#1a1a1a", hat: "shako_tall", belt: "#f1efe6", buttons: "#e8c45a", skin: "#f5c9a0" };
const WALKER = (v: number) => townsfolk(v);

/** the Soviet column marching down the x=10 path (S2a): 6 soldiers, advancing */
const COLUMN: [number, number][] = [[10, 28], [9, 25], [11, 22], [10, 19], [9, 16], [11, 13]];
/** the fallen Soviets: [x, z, fallFrame] — they drop (fall mode) at their frame.
 *  S1c/S3d soldiers get their own close-up cuts at (10,-2) / (9,-3). The S4a
 *  three stand along Simo's line of fire (x -3..0, z -10..-18) so they are
 *  visible small behind him in the same frame. */
const FALLEN: [number, number, number][] = [[10, -2, 60], [9, -3, 766], [3.3, -10, 830], [3.6, -14, 860], [4.0, -18, 881]];
/** the farmhouse comrades (S2b) */
const FARM_MATES: [number, number][] = [[-14, 19], [-18.5, 19], [-13, 19.5]]; // in front of the cabin's front wall (z ~17.6), never inside it (render 2)
/** the hospital comrades (S5) */
const HOSP_MATES: [number, number][] = [[-22.5, -13.5], [-17.5, -18.5]];
/** the summit comrades cheering beside Simo (S7) */
const CHEER_MATES: [number, number][] = [[-2.5, -8.5], [2.5, -8], [3.5, -4]];

const SWAPS = [KILLED / FPS, ALL / FPS, SHOT / FPS, LUCKILY / FPS, UNLUCKILY / FPS, INVISIBLE / FPS, KILLS / FPS, SUBSCRIBE / FPS];

/** one Soviet soldier, front-facing, at (x,z); falls at fallF (fall mode after) */
const soviet = (cam: CamInfo, t: number, f: number, out: Stage, k: number, x: number, z: number, fallF = -1) => {
  const i = 2400 + k;
  const fallen = fallF >= 0 && f >= fallF;
  out.places.push(person(cam, { i, o: SOVIET_O, okey: `soviet${k}` }, x, D0, z, { side: false, mirror: false },
    { mode: fallen ? "fall" : "march", phase: (t * 1.6 + k * 0.13) % 1, expr: fallen ? "dazed" : "stern", blink: lidAt(t, i, SWAPS) }, {}));
  if (!fallen) blob(out, x, D0, z);
};
/** Simo at his story position (simoAt / simoWalk), side-on when aiming.
 *  Behind the snowbank mound his lower body is hidden by the 3D mound, so a
 *  standing card reads as prone/lying in wait from the low cameras. */
const simo = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, opts: { side?: boolean; mode?: FrontOpts["mode"]; headTilt?: number; wave?: number; old?: boolean } = {}) => {
  const s = f >= 446 && f < 548 ? simoWalk(f) : simoAt(f);
  const o = opts.old ? OLD_SIMO_O : SIMO_O;
  const mode = opts.mode ?? (s.moving ? "march" : "stand");
  const mirror = cam.right.x < 0;
  if (opts.side) {
    out.places.push(person(cam, { i: 2300, o, okey: opts.old ? "oldsimo" : "simo" }, s.x, s.y, s.z, { side: true, mirror },
      { mode: "stand", expr, blink: lidAt(t, 2300, SWAPS), headTilt: opts.headTilt ?? 0 },
      { mode: "stand", expr, blink: lidAt(t, 2300, SWAPS) }));
  } else {
    out.places.push(person(cam, { i: 2300, o, okey: opts.old ? "oldsimo" : "simo" }, s.x, s.y, s.z, { side: false, mirror: false },
      { mode, phase: (t * 1.6) % 1, expr, blink: lidAt(t, 2300, SWAPS), headTilt: opts.headTilt ?? 0, wave: opts.wave }, {}));
  }
  if (mode !== "fall") blob(out, s.x, s.y, s.z);
};
/** a Finnish comrade standing at (x,z) */
const mate = (cam: CamInfo, t: number, f: number, out: Stage, k: number, x: number, z: number, expr: Expr, wave = 0) => {
  const i = 2500 + k;
  out.places.push(person(cam, { i, o: COMRADE(k), okey: `mate${k}` }, x, D0, z, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, i, SWAPS), wave }, {}));
  blob(out, x, D0, z);
};
/** muzzle flash burst at Simo's rifle when muzzleAt says so */
const muzzleFx = (f: number, out: Stage) => {
  const m = muzzleAt(f);
  if (m.alpha > 0.01) {
    const u = q(m.alpha, 30);
    out.fx.push({ key: `burst${u}`, cw: 300, ch: 300, draw: (p) => fxBurst(p, u), x: m.pos[0], y: m.pos[1], z: m.pos[2], w: 1.8, h: 1.8 });
  }
};
/** artillery snow bursts (S4b): white puffs rising at the burst spots */
const burstFx = (f: number, out: Stage) => {
  for (let i = 0; i < 3; i++) {
    const b = burstAt(f, i);
    if (b.alpha > 0.01) {
      const u = q(b.alpha, 30);
      out.fx.push({ key: `puff${i}${u}`, cw: 300, ch: 300, draw: (p) => fxPuff(p, u), x: b.pos[0], y: 0.4 + u * 1.2, z: b.pos[2], w: b.scale, h: b.scale });
    }
  }
};
/** a small burst of stars above Simo's head when the honorary rifle is presented */
const sparkFx = (f: number, out: Stage, x: number, y: number, z: number) => {
  if (f >= KILLS && f < KILLS + 18) {
    const u = q((f - KILLS) / 18, 30);
    out.fx.push({ key: `stars${u}`, cw: 300, ch: 300, draw: (p) => fxStars(p, u), x, y, z, w: 1.6, h: 1.6 });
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
      // S1a is Simo's stern eyes + rifle BIG in the snow; S1b (f>=60) he fires;
      // S1c (f>=120) the RESULT — the first Soviet lying fallen, close-up
      if (f < 120) {
        simo(cam, t, f, out, f >= 60 ? "stern" : "neutral", { side: f < 60, headTilt: -0.1 });
        muzzleFx(f, out);
      } else {
        soviet(cam, t, f, out, 0, FALLEN[0][0], FALLEN[0][1], FALLEN[0][2]);
      }
      break;
    case "setting":
      if (f < 330) {
        // the winter forest wide: Simo small at his snowbank + the Soviet
        // column marching down the path
        simo(cam, t, f, out, "neutral");
        COLUMN.forEach(([x, z], k) => {
          const zz = z - (f - 230) * 0.05;
          soviet(cam, t, f, out, 10 + k, x, zz);
        });
      } else {
        // the farmhouse: Simo grabs his rifle, comrades beside him
        simo(cam, t, f, out, f >= GRABBED - 2 ? "stern" : "neutral", { headTilt: -0.08 });
        FARM_MATES.forEach(([x, z], k) => mate(cam, t, f, out, k, x, z, "neutral"));
      }
      break;
    case "action":
      if (f < BURIED) {
        // S3a: Simo walks the ski trail to the snowbank — he ADVANCES
        simo(cam, t, f, out, "stern", { headTilt: -0.08 });
      } else if (f < WAITED) {
        // S3b: Simo packing the snowbank, snow in his mouth — side-on, both
        // hands working (push mode), stern and focused
        const sv = simoAt(f);
        const mirror = cam.right.x < 0;
        out.places.push(person(cam, { i: 2300, o: SIMO_O, okey: "simo" }, sv.x, sv.y, sv.z, { side: true, mirror },
          { mode: "stand", expr: "stern", blink: lidAt(t, 2300, SWAPS), headTilt: -0.1 },
          { mode: "push", pose: 1, hand: [580, 420], expr: "stern", blink: lidAt(t, 2300, SWAPS) }));
        blob(out, sv.x, sv.y, sv.z);
      } else if (f < 766) {
        // S3c: Simo prone aiming; he fires at SHOT
        simo(cam, t, f, out, f >= SHOT - 2 ? "stern" : "neutral", { side: true, headTilt: -0.12 });
        muzzleFx(f, out);
      } else {
        // S3d: the RESULT — the Soviet lying fallen, close-up
        soviet(cam, t, f, out, 1, FALLEN[1][0], FALLEN[1][1], FALLEN[1][2]);
      }
      break;
    case "snap":
      if (f < ARTILLERY) {
        // S4a: Simo at the snowbank; three Soviets stand along his line of
        // fire behind him and fall one by one (staggered, no pop-in: they are
        // standing in frame from f815)
        simo(cam, t, f, out, "stern", { side: true, headTilt: -0.12 });
        muzzleFx(f, out);
        FALLEN.slice(2).forEach(([x, z, ff], k) => soviet(cam, t, f, out, 20 + k, x, z, ff));
      } else if (f < MARCH) {
        // S4b: artillery — snow columns erupt around the snowbank, Simo ducks
        simo(cam, t, f, out, "dazed", { headTilt: -0.14 });
        burstFx(f, out);
      } else {
        // S4c: Simo is shot — he falls in the snow; two comrades rush in
        // (marching toward him, then standing beside him)
        const sv = simoAt(f);
        out.places.push(person(cam, { i: 2300, o: SIMO_O, okey: "simo" }, sv.x, sv.y, sv.z, { side: false, mirror: false },
          { mode: "fall", expr: "dazed", blink: lidAt(t, 2300, SWAPS) }, {}));
        const u = clamp01((f - MARCH) / 60);
        mate(cam, t, f, out, 30, -4 + 2.5 * u, -3.5 + 0.5 * u, "shock");
        mate(cam, t, f, out, 31, 4 - 2.5 * u, -3.5 + 0.5 * u, "shock");
      }
      break;
    case "deadpan":
      if (f < UNLUCKILY) {
        // S5a: "Luckily, he woke up" — Simo sitting up in the hospital bed,
        // dazed, bandaged; a comrade beside him, relieved
        const sv = simoAt(f);
        out.places.push(person(cam, { i: 2300, o: SIMO_O, okey: "simo" }, sv.x, sv.y, sv.z, { side: false, mirror: false },
          { mode: "sit", expr: "dazed", blink: lidAt(t, 2300, SWAPS) }, {}));
        blob(out, sv.x, sv.y, sv.z);
        mate(cam, t, f, out, 40, HOSP_MATES[0][0], HOSP_MATES[0][1], "relief");
      } else {
        // S5b: "Unluckily, half his jaw was gone" — closer, Simo touches his
        // bandaged jaw, comrades somber
        const sv = simoAt(f);
        out.places.push(person(cam, { i: 2300, o: SIMO_O, okey: "simo" }, sv.x, sv.y, sv.z, { side: false, mirror: false },
          { mode: "sit", expr: "nervous", blink: lidAt(t, 2300, SWAPS) }, {}));
        blob(out, sv.x, sv.y, sv.z);
        HOSP_MATES.forEach(([x, z], k) => mate(cam, t, f, out, 40 + k, x, z, "nervous"));
      }
      break;
    case "explain":
      if (f < INVISIBLE) {
        // S6a — THE CUTAWAY: the hunter (Simo) hidden behind the snowbank,
        // watching the deer graze in the clearing. Clean, readable.
        simo(cam, t, f, out, "neutral", { side: true, headTilt: -0.1 });
      } else {
        // S6b: Simo invisible — only his eyes + rifle barrel above the snowbank
        simo(cam, t, f, out, "stern", { side: true, headTilt: -0.12 });
      }
      break;
    case "consequence":
      if (f < WHITED) {
        // S7a: the honorary rifle — Simo standing at the snowbank, the officer
        // beside him, comrades cheering, stars burst at KILLS
        simo(cam, t, f, out, "relief", { headTilt: -0.08 });
        const i = 2600;
        out.places.push(person(cam, { i, o: OFFICER_O, okey: "officer" }, 2.2, D0, -7.5, { side: false, mirror: false },
          { mode: "stand", expr: "grin", blink: lidAt(t, i, SWAPS) }, {}));
        blob(out, 2.2, D0, -7.5);
        CHEER_MATES.forEach(([x, z], k) => mate(cam, t, f, out, 50 + k, x, z, "laugh", 1));
        sparkFx(f, out, BANK[0], BANK[1] + 2.4, BANK[2]);
      } else {
        // S7b: Simo looks at the camera, proud — the Russians never caught him
        simo(cam, t, f, out, "grin", { headTilt: -0.08 });
        CHEER_MATES.forEach(([x, z], k) => mate(cam, t, f, out, 50 + k, x, z, "grin", 1));
      }
      break;
    case "callback":
      // echo of the hook in golden light: OLD Simo walking the forest trail
      // with his rifle, then his smiling close-up at SUBSCRIBE
      {
        const u = clamp01((f - 1774) / 64);
        const ox = 3.5 + 2.5 * u, oz = 11 - 3 * u;
        const moving = f < 1838;
        out.places.push(person(cam, { i: 2300, o: OLD_SIMO_O, okey: "oldsimo" }, ox, D0, oz, { side: false, mirror: false },
          { mode: moving ? "march" : "stand", phase: (t * 1.6) % 1, expr: f >= SUBSCRIBE - 2 ? "grin" : "relief", blink: lidAt(t, 2300, SWAPS), headTilt: -0.08 }, {}));
        blob(out, ox, D0, oz);
      }
      break;
    default: break;
  }
  void KILLED; void ALL; void SIMO; void WHITE; void BECAUSE; void NOVEMBER; void GRABBED; void BURIED; void WAITED;
  void CHRISTMAS; void TWENTYFIVE; void ARTILLERY; void MARCH; void DEAD; void LUCKILY; void UNLUCKILY; void JAW; void HOW;
  void KILLS; void WHITED; void SUBSCRIBE; void DAY; void FARMHOUSE; void HOSPITAL; void DEER_CLEAR; void SOVIET_X;
  void viewOf; void fxNote; void fxBurst; void KID;
  return out;
};
export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
