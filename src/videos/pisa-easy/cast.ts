// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for the Leaning
// Tower of Pisa (Video 28). Medieval builders (1173-1372, brown tunics + caps),
// Galileo (1589, dark academic robe, white hair + moustache, two balls), 1990
// engineers (hi-vis jackets + yellow caps), students, and MANY modern tourists.
// Cards live on the NOINK layer so the world ink pass never outlines their quads.
// Every crowd is 4-6 people, never one lonely figure (Kondo 1 Des 2026) — except the
// deliberate solitude beats: the panicked builder alone in the hook close-up (S1a,
// the leaning tower is the subject) and the clean foundation cutaway (S6/S7b, no
// people at all — like the es puter cutaway in the reference video).
// KUALITAS REFERENSI — VIDEO ES PUTER: characters are BIG in frame (medium/close-up
// dominant, 60-70% of frame height) — the cameras in story.ts sit close for that; the
// cast here keeps everyone whole and readable at those distances.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, townsfolk, KID, fxNote, fxBurst, fxStars, fxShadow, fxContact,
  Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import {
  FPS, D0, SHOTS, smooth, clamp01, IN, LEANING, DONE, RICH, CATHEDRAL_W, BUT, SINKING,
  MAKING, STRAIGHT, IT, EIGHTH, MOTION, LUCKILY, UNLUCKILY, CENTURY2, HERE, MATTRESS_W,
  BANANA, BY1990, NINETEEN_NINETY, DEGREES55, SUCKED, BACK, REOPENED, METER, TODAY,
  LEGEND, GALILEO, DROPPED, BALLS, THEIR, EARTH, ENDCARD_AT, carryAt, TOWER as TOWER_POS,
  BALCONY,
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
let LNAME: "day" | "golden" | "night" = "day";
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

const CONTACT: Record<"day" | "golden" | "night", [number, number, number]> = {
  day: [0.2, 0.21, 0.33], golden: [0.24, 0.2, 0.33], night: [0.12, 0.12, 0.2],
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
/** a medieval Pisan builder, 1173: brown tunic + belt, cap, work boots */
const BUILDER_O: Outfit = { jacket: "#8a6a4a", pants: "#5a3b2a", boots: "#4a3426", hat: "cap", cap: "#6e4b33", belt: "#4a3426", skin: "#ffe2c2" };
/** a second builder variant: grey-green tunic */
const BUILDER2_O: Outfit = { jacket: "#6a7a5a", pants: "#4a3b2a", boots: "#3a2a1a", hat: "cap", cap: "#5a4a3a", belt: "#3a2a1a", skin: "#f5c9a0" };
/** the master builder / foreman: rust-red tunic, moustache */
const FOREMAN_O: Outfit = { jacket: "#a05038", pants: "#3b3f52", boots: "#4a3426", hat: "cap", cap: "#7a362a", belt: "#3a2a1a", moustache: "#4a3426", skin: "#ecd0b6" };
/** Galileo, 1589: dark academic robe, white hair + white moustache */
const GALILEO_O: Outfit = { jacket: "#2a2a30", pants: "#2a2a30", boots: "#1a1a1a", hat: "hair", hair: "#e8e8e8", moustache: "#e8e8e8", skin: "#f5c9a0" };
/** a 1990 engineer: hi-vis yellow jacket, yellow cap (reads as a hard hat), dark trousers */
const ENGINEER_O: Outfit = { jacket: "#e8c33a", pants: "#3b3f52", boots: "#4a3426", hat: "cap", cap: "#e8c33a", skin: "#ecd0b6" };
/** a second engineer: orange hi-vis */
const ENGINEER2_O: Outfit = { jacket: "#e87a2a", pants: "#3b3f52", boots: "#4a3426", hat: "cap", cap: "#e8c33a", skin: "#ffe2c2" };
const WALKER = (v: number) => townsfolk(v);

/** the panicked builder in the hook: pointing up at the leaning tower (raised arm
 *  via wave, expr "shock" from "leaning" on), standing by the stone pile */
const hookBuilder = (cam: CamInfo, t: number, f: number, out: Stage) => {
  out.places.push(person(cam, { i: 2100, o: BUILDER_O, okey: "hookbuilder" }, 4, D0, 0, { side: false, mirror: false },
    { mode: "stand", expr: f >= LEANING - 2 ? "shock" : "nervous", blink: lidAt(t, 2100, [LEANING / FPS, DONE / FPS]),
      wave: f >= LEANING - 2 ? 1 : undefined, headTilt: -0.12 }, {}));
  blob(out, 4, D0, 0);
};

/** builders stacking stone blocks by the tower (S1b/S3a): one hammers, one points up */
const stackingCrew = (cam: CamInfo, t: number, f: number, out: Stage) => {
  out.places.push(person(cam, { i: 2101, o: BUILDER_O, okey: "stack1" }, -2, D0, 0.5, { side: false, mirror: false },
    { mode: "stand", expr: f >= SINKING - 2 ? "nervous" : "neutral", prop: ["hammer", (Math.sin(f * 0.25) * 0.5 + 0.5)],
      blink: lidAt(t, 2101, [SINKING / FPS, MAKING / FPS]) }, {}));
  blob(out, -2, D0, 0.5);
  out.places.push(person(cam, { i: 2102, o: BUILDER2_O, okey: "stack2" }, 0, D0, 0, { side: false, mirror: false },
    { mode: "stand", expr: f >= MAKING - 2 ? "grin" : "neutral", blink: lidAt(t, 2102, [MAKING / FPS]),
      wave: f >= MAKING - 2 ? 1 : undefined, headTilt: -0.1 }, {}));
  blob(out, 0, D0, 0);
  out.places.push(person(cam, { i: 2103, o: FOREMAN_O, okey: "foreman" }, 2, D0, 0.5, { side: false, mirror: false },
    { mode: "stand", expr: "stern", blink: lidAt(t, 2103, [BUT / FPS, STRAIGHT / FPS]), headTilt: 0.08 }, {}));
  blob(out, 2, D0, 0.5);
};

/** builders carrying stone blocks FORWARD (+x) along the piazza in S2b — no treadmill */
const carryCrew = (cam: CamInfo, t: number, f: number, out: Stage) => {
  for (let k = 0; k < 2; k++) {
    const p = carryAt(f, k), i = 2110 + k;
    const mirror = cam.right.x < 0; // walking +x: mirror when +x is camera-left
    out.places.push(person(cam, { i, o: k ? BUILDER2_O : BUILDER_O, okey: `carry${k}` }, p.x, D0, p.z, { side: p.moving, mirror },
      { mode: "stand", expr: "neutral", blink: lidAt(t, i) },
      { mode: "march", phase: (t * 1.6 + k * 0.2) % 1, expr: "neutral", blink: lidAt(t, i) }));
    blob(out, p.x, D0, p.z);
  }
};

/** medieval onlookers gazing up at the tower (S4/S5): shock, then admiration */
const onlookers = (cam: CamInfo, t: number, f: number, out: Stage, admire: boolean) => {
  const spots: [number, number, number, Outfit, string][] = [
    [-3, -1, 2120, BUILDER_O, "look1"], [-1.5, 0.5, 2121, BUILDER2_O, "look2"],
    [1.5, 0, 2122, WALKER(2), "look3"], [3, -1.5, 2123, WALKER(4), "look4"],
    [0.5, 2, 2124, KID, "look5"],
  ];
  spots.forEach(([x, z, i, o, key], k) => {
    out.places.push(person(cam, { i, o, okey: key }, x, D0, z, { side: false, mirror: false },
      { mode: "stand", expr: admire ? (k === 4 ? "grin" : "smile") : "shock",
        blink: lidAt(t, i, admire ? [LUCKILY / FPS] : [EIGHTH / FPS, MOTION / FPS]),
        headTilt: -0.12, wave: admire && k === 2 ? 1 : undefined }, {}));
    blob(out, x, D0, z);
  });
};

/** MANY modern tourists in the piazza today (S8a/S8d): photographing, pointing,
 *  gazing up at the tower — the crowd that makes the piazza feel alive */
const touristCrowd = (cam: CamInfo, t: number, f: number, out: Stage) => {
  const spots: [number, number, number, Outfit, string, boolean][] = [
    [-6, 24, 2130, WALKER(1), "tour1", false], [-4, 26, 2131, WALKER(3), "tour2", true],
    [-2, 23, 2132, KID, "tour3", false], [0, 25, 2133, WALKER(5), "tour4", true],
    [2.5, 24, 2134, WALKER(0), "tour5", false], [4.5, 26, 2135, WALKER(6), "tour6", true],
    [-7.5, 27, 2136, WALKER(2), "tour7", false], [6, 23, 2137, KID, "tour8", false],
    [-1, 28, 2138, WALKER(4), "tour9", true],
  ];
  spots.forEach(([x, z, i, o, key, pointing], k) => {
    out.places.push(person(cam, { i, o, okey: key }, x, D0, z, { side: false, mirror: false },
      { mode: "stand", expr: k % 3 === 0 ? "grin" : "smile",
        blink: lidAt(t, i, [TODAY / FPS, THEIR / FPS]),
        headTilt: -0.1, wave: pointing ? 1 : undefined }, {}));
    blob(out, x, D0, z);
  });
};

/** Galileo's students below the tower (S8c): pointing up at the falling balls */
const students = (cam: CamInfo, t: number, f: number, out: Stage) => {
  const spots: [number, number, number, Outfit, string][] = [
    [1, -1.5, 2140, WALKER(1), "stu1"], [2.5, -0.5, 2141, WALKER(3), "stu2"],
    [3.5, 0.5, 2142, KID, "stu3"], [1.5, 1.5, 2143, WALKER(5), "stu4"],
  ];
  spots.forEach(([x, z, i, o, key], k) => {
    out.places.push(person(cam, { i, o, okey: key }, x, D0, z, { side: false, mirror: false },
      { mode: "stand", expr: f >= BALLS - 2 ? "grin" : "shock",
        blink: lidAt(t, i, [DROPPED / FPS, BALLS / FPS]),
        headTilt: -0.14, wave: 1 }, {}));
    blob(out, x, D0, z);
  });
};

/** sparkle burst when the two balls land side by side */
const landSparkleFx = (f: number, out: Stage) => {
  if (f >= DROPPED + 28 && f < DROPPED + 58) {
    const u = q((f - (DROPPED + 28)) / 30, 30);
    out.fx.push({ key: `land${u}`, cw: 300, ch: 300, draw: (p) => fxStars(p, u), x: 1.6, y: 0.9, z: -3.2, w: 1.8, h: 1.8 });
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
      // the money shot: the tower leaning extreme overhead from frame 0, the
      // panicked builder pointing up at it. S1a is the low close-up; S1b (f>=90)
      // widens to the medium with the stacking crew + the stone pile.
      if (f < 90) {
        hookBuilder(cam, t, f, out);
      } else {
        stackingCrew(cam, t, f, out);
      }
      break;
    case "setting":
      if (f < 300) {
        // the wide piazza: cathedral + tower + baptistery, builders + onlookers
        // giving it scale — the world is the subject, people give it life
        stackingCrew(cam, t, f, out);
        out.places.push(person(cam, { i: 2125, o: WALKER(0), okey: "town1" }, -10, D0, 2, { side: false, mirror: false },
          { mode: "stand", expr: "smile", blink: lidAt(t, 2125, [RICH / FPS]) }, {}));
        blob(out, -10, D0, 2);
        out.places.push(person(cam, { i: 2126, o: WALKER(6), okey: "town2" }, 8, D0, 3, { side: false, mirror: false },
          { mode: "stand", expr: "smile", blink: lidAt(t, 2126, [CATHEDRAL_W / FPS]) }, {}));
        blob(out, 8, D0, 3);
      } else {
        // 2 builders carry stone blocks FORWARD along the piazza (+x) — no
        // treadmill, feet stepping while the body travels; the foreman watches
        carryCrew(cam, t, f, out);
        out.places.push(person(cam, { i: 2103, o: FOREMAN_O, okey: "foreman" }, 2, D0, 0.5, { side: false, mirror: false },
          { mode: "stand", expr: "stern", blink: lidAt(t, 2103) }, {}));
        blob(out, 2, D0, 0.5);
      }
      break;
    case "action":
      if (f < 600) {
        // builders stack the blocks higher on the leaning side — a block rises
        // onto the pile ON SCREEN at "making" (697f, world prop); the tower's
        // floors rise one by one behind them
        stackingCrew(cam, t, f, out);
      } else {
        // the banana-curve close-up: two builders point up at the curving tower,
        // the foreman shakes his head
        out.places.push(person(cam, { i: 2101, o: BUILDER_O, okey: "stack1" }, -2, D0, 0.5, { side: false, mirror: false },
          { mode: "stand", expr: "shock", blink: lidAt(t, 2101, [STRAIGHT / FPS]), wave: 1, headTilt: -0.12 }, {}));
        blob(out, -2, D0, 0.5);
        out.places.push(person(cam, { i: 2102, o: BUILDER2_O, okey: "stack2" }, 0, D0, 0, { side: false, mirror: false },
          { mode: "stand", expr: "shock", blink: lidAt(t, 2102, [STRAIGHT / FPS]), wave: 1, headTilt: -0.12 }, {}));
        blob(out, 0, D0, 0);
        out.places.push(person(cam, { i: 2103, o: FOREMAN_O, okey: "foreman" }, 2, D0, 0.5, { side: false, mirror: false },
          { mode: "stand", expr: "stern", blink: lidAt(t, 2103) }, {}));
        blob(out, 2, D0, 0.5);
      }
      break;
    case "snap":
      if (f < 950) {
        // the overhang wide: 5 onlookers gaze up in shock at the 8-floor tower,
        // its top hanging metres out past its base
        onlookers(cam, t, f, out, false);
      } else {
        // shock faces, medium: the foreman + two builders, the tower behind them
        out.places.push(person(cam, { i: 2103, o: FOREMAN_O, okey: "foreman" }, -1, D0, -2, { side: false, mirror: false },
          { mode: "stand", expr: "shock", blink: lidAt(t, 2103, [MOTION / FPS]), headTilt: -0.1 }, {}));
        blob(out, -1, D0, -2);
        out.places.push(person(cam, { i: 2101, o: BUILDER_O, okey: "stack1" }, -3, D0, -2.5, { side: false, mirror: false },
          { mode: "stand", expr: "shock", blink: lidAt(t, 2101, [MOTION / FPS]), headTilt: -0.1 }, {}));
        blob(out, -3, D0, -2.5);
        out.places.push(person(cam, { i: 2102, o: BUILDER2_O, okey: "stack2" }, 1, D0, -2.5, { side: false, mirror: false },
          { mode: "stand", expr: "shock", blink: lidAt(t, 2102, [MOTION / FPS]), headTilt: -0.1 }, {}));
        blob(out, 1, D0, -2.5);
      }
      break;
    case "deadpan":
      if (f < 1140) {
        // "Luckily, the lean made it famous" — the crowd admires the tower,
        // smiling and grinning up at it
        onlookers(cam, t, f, out, true);
      } else {
        // "Unluckily, it kept leaning" — the lean visibly grows inside the shot
        // (world anim 3.5 -> 4.5 deg); the foreman + a builder shake their heads
        out.places.push(person(cam, { i: 2103, o: FOREMAN_O, okey: "foreman" }, -1, D0, -2, { side: false, mirror: false },
          { mode: "stand", expr: "stern", blink: lidAt(t, 2103, [UNLUCKILY / FPS]), headTilt: 0.1 }, {}));
        blob(out, -1, D0, -2);
        out.places.push(person(cam, { i: 2101, o: BUILDER_O, okey: "stack1" }, -3, D0, -2.5, { side: false, mirror: false },
          { mode: "stand", expr: "nervous", blink: lidAt(t, 2101, [UNLUCKILY / FPS, CENTURY2 / FPS]), headTilt: 0.1 }, {}));
        blob(out, -3, D0, -2.5);
        out.places.push(person(cam, { i: 2102, o: BUILDER2_O, okey: "stack2" }, 1, D0, -2.5, { side: false, mirror: false },
          { mode: "stand", expr: "nervous", blink: lidAt(t, 2102, [UNLUCKILY / FPS]), headTilt: 0.1 }, {}));
        blob(out, 1, D0, -2.5);
      }
      break;
    case "explain":
      // THE CUTAWAY (S6) + the mattress analogy (S6b): the foundation in
      // cross-section is the subject — deliberately NO people in frame (like the
      // es puter cutaway in the reference video).
      break;
    case "consequence":
      if (f < 1900) {
        // 1990: three helmeted engineers by the lead-weight stack on the high
        // (-x) side, pointing at the 5.5-deg tower; two workers behind them
        out.places.push(person(cam, { i: 2150, o: ENGINEER_O, okey: "eng1" }, -6.5, D0, -4, { side: false, mirror: false },
          { mode: "stand", expr: f >= DEGREES55 - 2 ? "shock" : "stern", blink: lidAt(t, 2150, [NINETEEN_NINETY / FPS, DEGREES55 / FPS]),
            wave: f >= DEGREES55 - 2 ? 1 : undefined, headTilt: -0.1 }, {}));
        blob(out, -6.5, D0, -4);
        out.places.push(person(cam, { i: 2151, o: ENGINEER2_O, okey: "eng2" }, -4.5, D0, -5, { side: false, mirror: false },
          { mode: "stand", expr: "stern", blink: lidAt(t, 2151, [BY1990 / FPS]), headTilt: -0.08 }, {}));
        blob(out, -4.5, D0, -5);
        out.places.push(person(cam, { i: 2152, o: ENGINEER_O, okey: "eng3" }, -8.5, D0, -5.5, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 2152) }, {}));
        blob(out, -8.5, D0, -5.5);
        out.places.push(person(cam, { i: 2153, o: WALKER(7), okey: "worker1" }, -3, D0, -6, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 2153) }, {}));
        blob(out, -3, D0, -6);
        out.places.push(person(cam, { i: 2154, o: WALKER(1), okey: "worker2" }, -9.5, D0, -3, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 2154) }, {}));
        blob(out, -9.5, D0, -3);
      } else {
        // the cutaway again (S7b): soil sucked from under the raised side — no
        // people, the shrinking soil wedge + settling tower are the subject
        break;
      }
      break;
    case "callback":
      if (f < LEGEND) {
        // tourists today in golden light: MANY of them, photographing + pointing
        touristCrowd(cam, t, f, out);
      } else if (f < 2307) {
        // the Galileo flashback: Galileo ALONE on the belfry balcony with the two
        // balls — the legend, told as a legend (he drops them at "dropped" 2278f)
        out.places.push(person(cam, { i: 2160, o: GALILEO_O, okey: "galileo" }, BALCONY[0], BALCONY[1], BALCONY[2], { side: false, mirror: false },
          { mode: "stand", expr: f >= DROPPED - 2 ? "grin" : "smile", blink: lidAt(t, 2160, [GALILEO / FPS, DROPPED / FPS]) }, {}));
      } else if (f < THEIR) {
        // the students below, pointing up as the two balls fall and land side by
        // side — sparkles when they land together
        students(cam, t, f, out);
        landSparkleFx(f, out);
      } else {
        // back to today: tourists + the tower at 3.97 deg, golden light — the END
        // CARD (Subscribe / Like / Share) floats over the last 5 s as an HTML
        // overlay in PisaEasy.tsx
        touristCrowd(cam, t, f, out);
      }
      break;
    default: break;
  }
  void IN; void DONE; void RICH; void CATHEDRAL_W; void BUT; void SINKING; void STRAIGHT; void IT;
  void HERE; void MATTRESS_W; void BANANA; void BY1990; void SUCKED; void BACK; void REOPENED;
  void METER; void EARTH; void ENDCARD_AT; void viewOf; void fxNote; void fxBurst; void TOWER_POS;
  return out;
};
export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
