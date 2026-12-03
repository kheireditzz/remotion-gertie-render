// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for Wesley Autrey.
// Wesley Autrey, the New York construction worker who jumped onto the 1 train tracks
// (2 Jan 2007) and saved Cameron Hollopeter; his two little daughters, the commuters
// on the platform, the crowd at the medal ceremony / State of the Union.
// Cards live on the NOINK layer so the world ink pass never outlines their quads.
// Every crowd is 3-4 people, never one lonely figure (Kondo 1 Des 2026) — except the
// deliberate solitude beats: Wesley alone on the tracks with Cameron (S4a), and the
// clean explanation cutaways (S6, no people at all — the train and the cutaway are
// the subject).
// KUALITAS REFERENSI — VIDEO ES PUTER: characters are BIG in frame (medium/close-up
// dominant, 60-70% of frame height) — the cameras in story.ts sit close for that; the
// cast here keeps everyone whole and readable at those distances.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, townsfolk, KID, fxNote, fxBurst, fxStars, fxShadow, fxContact,
  Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import {
  FPS, D0, SHOTS, smooth, clamp01, V3, TRACK_Y,
  JUMPED, STRANGER, BECAUSE, DAUGHTERS, NEARBY, COLLAPSED, PEN, STUMBLED, FELL,
  BEND, JUMPED2, LIFT, PUSHED, THREW, ROLLED, GREASE, LUCKILY, UNLUCKILY,
  DAUGHTERS2, HERE, BRIDGE, LYING, MATH, CITY, MEDALLION, CARNEGIE, UNION,
  SO, HESITATE, JUMPED3, WOULD,
  WESLEY_HOME, DAUGHTER1, DAUGHTER2, CAMERON_SPOT, CAMERON_EDGE, CAMERON_TRACK,
  WESLEY_TRACK, MEDAL_SPOT, SEATS_SPOT,
  platWalkAt, jumpDownAt, stairsWalkAt,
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
let LNAME: "day" | "golden" | "night" | "silver" = "night";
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
/** Wesley Autrey, 50, New York construction worker: orange hi-vis jacket, dark
 *  work trousers, BLUE knit cap (the one the train's grease smeared), moustache. */
const WESLEY_O: Outfit = { jacket: "#e86a1e", pants: "#3b3f52", boots: "#4a3426", hat: "cap", cap: "#2f5a8a", moustache: "#1a120a", hair: "#1a120a", skin: "#9a6a45" };
/** same, after the train passed over him: the cap is dark with grease */
const WESLEY_GREASE_O: Outfit = { ...WESLEY_O, cap: "#3a3230" };
/** Cameron Hollopeter, 20, film student: teal jacket, jeans */
const CAMERON_O: Outfit = { jacket: "#3a7a8a", pants: "#3b5b9a", boots: "#2a2a2a", hat: "hair", hair: "#2a1a10", skin: "#ffe2c2" };
/** Wesley's two little daughters, aged 4 and 6 (kid build) */
const DAUGHTER_A_O: Outfit = { ...KID, jacket: "#e86a8a", pants: "#7b5ac9", boots: "#f4f1ea", hat: "cap", cap: "#e86a8a", hair: "#2a1a10", skin: "#9a6a45" };
const DAUGHTER_B_O: Outfit = { ...KID, jacket: "#f0a02c", pants: "#3b5b9a", boots: "#f4f1ea", hat: "cap", cap: "#f0a02c", hair: "#1a120a", skin: "#9a6a45" };
/** two women on the platform who help with the seizure (and hold the daughters back) */
const WOMAN1_O: Outfit = { jacket: "#7b5ac9", pants: "#3b3f52", boots: "#5a3b2a", hat: "hair", hair: "#5a3b2a", skin: "#ecd0b6" };
const WOMAN2_O: Outfit = { jacket: "#4a6a8a", pants: "#3b3f52", boots: "#5a3b2a", hat: "hair", hair: "#1a120a", skin: "#f5c9a0" };
const WALKER = (v: number) => townsfolk(v);

/** Wesley, front-facing, at a given position (y = ground under his feet) */
const wesley = (cam: CamInfo, t: number, f: number, out: Stage, pos: V3, expr: Expr, grease = false, prop: FrontOpts["prop"] = null, headTilt = 0, mode: FrontOpts["mode"] = "stand", wave?: number) => {
  const o = grease ? WESLEY_GREASE_O : WESLEY_O;
  out.places.push(person(cam, { i: 4600, o, okey: grease ? "wesley-g" : "wesley" }, pos[0], pos[1], pos[2], { side: false, mirror: false },
    { mode, expr, prop, wave, blink: lidAt(t, 4600, [JUMPED / FPS, JUMPED2 / FPS, ROLLED / FPS, LUCKILY / FPS, UNLUCKILY / FPS, JUMPED3 / FPS]), headTilt }, {}));
  blob(out, pos[0], pos[1], pos[2]);
};
/** Cameron, front-facing */
const cameron = (cam: CamInfo, t: number, f: number, out: Stage, pos: V3, expr: Expr, mode: FrontOpts["mode"] = "stand", headTilt = 0) => {
  out.places.push(person(cam, { i: 4601, o: CAMERON_O, okey: "cameron" }, pos[0], pos[1], pos[2], { side: false, mirror: false },
    { mode, expr, blink: lidAt(t, 4601, [COLLAPSED / FPS, FELL / FPS, LUCKILY / FPS]), headTilt }, {}));
  blob(out, pos[0], pos[1], pos[2]);
};
/** one daughter, front-facing (kid build, smaller shadow) */
const daughter = (cam: CamInfo, t: number, f: number, out: Stage, k: number, x: number, y: number, z: number, expr: Expr, mode: FrontOpts["mode"] = "stand") => {
  const outfits: [Outfit, string][] = [[DAUGHTER_A_O, "dau-a"], [DAUGHTER_B_O, "dau-b"]];
  const [o, key] = outfits[k % 2], i = 4602 + (k % 2);
  out.places.push(person(cam, { i, o, okey: key }, x, y, z, { side: false, mirror: false },
    { mode, expr, blink: lidAt(t, i, [JUMPED / FPS, UNLUCKILY / FPS]) }, {}, 0.62));
  blob(out, x, y, z, 0.62);
};
/** one commuter / crowd member, front-facing */
const commuter = (cam: CamInfo, t: number, f: number, out: Stage, k: number, x: number, y: number, z: number, expr: Expr, wave?: number) => {
  const i = 4610 + (k % 8);
  out.places.push(person(cam, { i, o: WALKER(k % 8), okey: `com${k % 8}` }, x, y, z, { side: false, mirror: false },
    { mode: "stand", expr, wave, blink: lidAt(t, i, [JUMPED / FPS, ROLLED / FPS, UNLUCKILY / FPS]) }, {}));
  blob(out, x, y, z);
};

/** Wesley + 2 daughters walk FORWARD along the platform (S2b) — no treadmill */
const walkCrew = (cam: CamInfo, t: number, f: number, out: Stage) => {
  const crew: [Outfit, string, number][] = [[WESLEY_O, "wesley", 0], [DAUGHTER_A_O, "dau-a", 1], [DAUGHTER_B_O, "dau-b", 2]];
  crew.forEach(([o, key, k]) => {
    const p = platWalkAt(f, k), i = 4600 + k;
    const mirror = cam.right.x > 0; // walking +x: mirror when the walk direction is camera-right
    const sc = k === 0 ? 1 : 0.62;
    out.places.push(person(cam, { i, o, okey: key }, p.x, D0, p.z, { side: p.moving, mirror },
      { mode: "stand", expr: "neutral", blink: lidAt(t, i) },
      { mode: "march", phase: (t * 1.6 + k * 0.2) % 1, expr: "neutral", blink: lidAt(t, i) }, sc));
    blob(out, p.x, D0, p.z, sc);
  });
};

/** Wesley + 2 daughters walk UP the stairs toward the daylight (S8a) — no treadmill */
const stairsCrew = (cam: CamInfo, t: number, f: number, out: Stage) => {
  const crew: [Outfit, string, number][] = [[WESLEY_GREASE_O, "wesley-g", 0], [DAUGHTER_A_O, "dau-a", 1], [DAUGHTER_B_O, "dau-b", 2]];
  crew.forEach(([o, key, k]) => {
    const p = stairsWalkAt(f, k), i = 4600 + k;
    const sc = k === 0 ? 1 : 0.62;
    out.places.push(person(cam, { i, o, okey: key }, p.x, p.y, p.z, { side: false, mirror: false },
      { mode: p.moving ? "march" : "stand", phase: (t * 1.6 + k * 0.2) % 1, expr: k === 0 ? "smile" : "smile", blink: lidAt(t, i) }, {}, sc));
    blob(out, p.x, p.y, p.z, sc);
  });
};

/** a small burst of stars/sparks above a head when the train passes / the jump lands */
const sparkFx = (f: number, out: Stage, x: number, y: number, z: number) => {
  const hits = [JUMPED2, ROLLED];
  for (const h of hits) {
    if (f >= h && f < h + 18) {
      const u = q((f - h) / 18, 30);
      out.fx.push({ key: `stars${u}`, cw: 300, ch: 300, draw: (p) => fxStars(p, u), x, y, z, w: 1.6, h: 1.6 });
      break;
    }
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
      // S1a is the headlights alone; S1b (f>=60) is Wesley's shocked face BIG,
      // looking toward the tunnel, two commuters at the frame edges, also shocked
      if (f >= 60) {
        wesley(cam, t, f, out, WESLEY_HOME, "shock", false, null, -0.12);
        commuter(cam, t, f, out, 0, -2.6, 0, 4.1, "shock");
        commuter(cam, t, f, out, 1, 2.6, 0, 4.1, "shock");
      }
      break;
    case "setting":
      if (f < 300) {
        // the platform wide: Wesley stands with his two daughters, commuters
        // waiting behind them, the stairs and signs in the distance
        wesley(cam, t, f, out, WESLEY_HOME, "neutral");
        daughter(cam, t, f, out, 0, DAUGHTER1[0], D0, DAUGHTER1[2], "neutral");
        daughter(cam, t, f, out, 1, DAUGHTER2[0], D0, DAUGHTER2[2], "neutral");
        commuter(cam, t, f, out, 2, -4, 0, 2, "neutral");
        commuter(cam, t, f, out, 3, 4, 0, 5, "neutral");
        commuter(cam, t, f, out, 4, 8, 0, 1.5, "neutral");
      } else {
        // Wesley + daughters walk FORWARD along the platform — feet stepping
        // while the body travels, no treadmill
        walkCrew(cam, t, f, out);
      }
      break;
    case "action":
      if (f < 689) {
        // S3a: the seizure. Cameron SITS on the platform, dazed; Wesley leans
        // over him with the pen (the pen is a 3D world prop at his mouth);
        // two women lean over them, worried. The daughters wait further back.
        cameron(cam, t, f, out, CAMERON_SPOT, f >= COLLAPSED - 2 ? "dazed" : "neutral", "sit", -0.1);
        wesley(cam, t, f, out, [4.6, 0, 3.4], f >= COLLAPSED - 2 ? "shock" : "neutral", false, null, -0.18);
        out.places.push(person(cam, { i: 4620, o: WOMAN1_O, okey: "woman1" }, 7.6, D0, 3.4, { side: false, mirror: false },
          { mode: "stand", expr: f >= COLLAPSED - 2 ? "shock" : "neutral", blink: lidAt(t, 4620) }, {}));
        blob(out, 7.6, D0, 3.4);
        out.places.push(person(cam, { i: 4621, o: WOMAN2_O, okey: "woman2" }, 4.4, D0, 1.2, { side: false, mirror: false },
          { mode: "stand", expr: f >= COLLAPSED - 2 ? "shock" : "neutral", blink: lidAt(t, 4621) }, {}));
        blob(out, 4.4, D0, 1.2);
        daughter(cam, t, f, out, 0, 2, D0, 5, "nervous");
        daughter(cam, t, f, out, 1, 3.2, D0, 5.2, "nervous");
      } else if (f < 728) {
        // S3b1: Cameron stumbles to the edge and leans OUT over the tracks,
        // arms up, shocked; Wesley reaches for him; one woman holds the
        // daughters back from the edge.
        cameron(cam, t, f, out, CAMERON_EDGE, "shock", "stand", -0.28);
        wesley(cam, t, f, out, [3.6, 0, 1.6], "shock", false, null, -0.15);
        out.places.push(person(cam, { i: 4620, o: WOMAN1_O, okey: "woman1" }, 1.2, D0, 4.6, { side: false, mirror: false },
          { mode: "stand", expr: "shock", blink: lidAt(t, 4620) }, {}));
        blob(out, 1.2, D0, 4.6);
        daughter(cam, t, f, out, 0, 0.2, D0, 5.2, "shock");
        daughter(cam, t, f, out, 1, 1.4, D0, 5.4, "shock");
      } else {
        // S3b2: the fall happened in the cut — Cameron now SITS on the track
        // bed below, dazed; Wesley leans over the platform edge above him.
        cameron(cam, t, f, out, CAMERON_TRACK, "dazed", "sit", -0.1);
        wesley(cam, t, f, out, [5, 0, 0.9], "shock", false, null, -0.22);
        commuter(cam, t, f, out, 5, 8, 0, 3, "shock");
        commuter(cam, t, f, out, 6, 2, 0, 4.5, "shock");
      }
      break;
    case "snap":
      if (f < 971) {
        // S4a: Wesley jumps DOWN to the tracks and tries to lift Cameron.
        // The jump itself is a forward + down translate (847-897f), then he
        // stands on the track bed leaning over seated Cameron.
        const j = jumpDownAt(f);
        if (j.moving) {
          const mirror = cam.right.x > 0;
          out.places.push(person(cam, { i: 4600, o: WESLEY_O, okey: "wesley" }, j.x, j.y, j.z, { side: true, mirror },
            { mode: "stand", expr: "shock", blink: lidAt(t, 4600) },
            { mode: "march", phase: (t * 1.6) % 1, expr: "shock", blink: lidAt(t, 4600) }));
          blob(out, j.x, j.y, j.z);
        } else {
          wesley(cam, t, f, out, [WESLEY_TRACK[0], TRACK_Y, WESLEY_TRACK[2]], f >= LIFT - 2 ? "pained" : "shock", false, "chest", -0.18);
        }
        cameron(cam, t, f, out, CAMERON_TRACK, "dazed", "sit", -0.1);
        sparkFx(f, out, 3.6, -0.5, -1.6); // stars over the landing spot (beside Cameron)
      } else {
        // S4b-S4c: the men are DOWN in the trough — two lying 3D figures
        // (world props), the train rolls over them. No cards in these shots.
      }
      break;
    case "deadpan":
      if (f < UNLUCKILY) {
        // "Luckily, both men came out alive" — Wesley (grease-smudged cap) and
        // Cameron stand on the platform, relieved; commuters behind, smiling.
        // QA 3 Des: Cameron stands 1.1 m from Wesley so both fit the frame.
        wesley(cam, t, f, out, WESLEY_HOME, f >= LUCKILY - 2 ? "relief" : "neutral", true);
        cameron(cam, t, f, out, [1.1, 0, 3.3], f >= LUCKILY - 2 ? "relief" : "dazed");
        commuter(cam, t, f, out, 2, -3.4, 0, 2, "smile");
        commuter(cam, t, f, out, 3, 4.4, 0, 4.6, "smile");
      } else {
        // "Unluckily, his daughters had watched it all" — Wesley comforts the
        // two daughters at the platform edge; they look worried
        wesley(cam, t, f, out, [-0.6, 0, 3.6], "nervous", true, null, -0.1);
        daughter(cam, t, f, out, 0, DAUGHTER1[0], D0, DAUGHTER1[2], "nervous");
        daughter(cam, t, f, out, 1, DAUGHTER2[0], D0, DAUGHTER2[2], "nervous");
        commuter(cam, t, f, out, 4, 3.6, 0, 5, "nervous");
      }
      break;
    case "explain":
      // THE CUTAWAY (S6): the train riding high on its rails, then the
      // cross-section (rails + trough + two lying figures + the open train
      // shell) — deliberately NO people in frame.
      break;
    case "record":
      if (f < CARNEGIE) {
        // S7a: the medal — Wesley holds it up (the medal is a 3D world prop at
        // his raised hand), smiling; the crowd cheers behind him
        wesley(cam, t, f, out, MEDAL_SPOT, f >= MEDALLION - 2 ? "smile" : "neutral", true, null, 0, "stand", 1);
        commuter(cam, t, f, out, 0, -17, 0, 1.5, "laugh", 1);
        commuter(cam, t, f, out, 1, -11, 0, 1.2, "smile", 1);
        commuter(cam, t, f, out, 2, -16.5, 0, 4.8, "smile");
        // QA 3 Des: the 4th commuter stood at (-11.5, 0, 5), 2.7 m from the S7a
        // camera — his giant face filled the frame and hid Wesley + the medal.
        // Moved behind Wesley with the rest of the crowd.
        commuter(cam, t, f, out, 3, -17.5, 0, 5.2, "laugh");
      } else {
        // S7b: the State of the Union — Wesley + daughters SEATED in chairs,
        // the crowd STANDING behind them, applauding
        out.places.push(person(cam, { i: 4600, o: WESLEY_GREASE_O, okey: "wesley-g" }, -14, D0, 3, { side: false, mirror: false },
          { mode: "sit", expr: "smile", blink: lidAt(t, 4600) }, {}));
        blob(out, -14, D0, 3);
        daughter(cam, t, f, out, 0, -15.6, D0, 3, "smile", "sit");
        daughter(cam, t, f, out, 1, -12.4, D0, 3, "smile", "sit");
        commuter(cam, t, f, out, 0, -17, 0, 1.2, "laugh", 1);
        commuter(cam, t, f, out, 1, -11, 0, 1.2, "smile", 1);
        commuter(cam, t, f, out, 2, -14, 0, 0.8, "laugh", 1);
        commuter(cam, t, f, out, 3, -16, 0, 5, "smile");
      }
      break;
    case "callback":
      // echo of the hook in golden light: Wesley + daughters climb the stairs
      // toward the daylight, then his smiling close-up at the top
      if (f < JUMPED3) {
        stairsCrew(cam, t, f, out);
      } else {
        const p = stairsWalkAt(f, 0);
        wesley(cam, t, f, out, [p.x, p.y, p.z], "smile_closed", true, null, -0.08);
      }
      break;
    default: break;
  }
  void JUMPED; void STRANGER; void BECAUSE; void DAUGHTERS; void NEARBY; void PEN; void STUMBLED;
  void BEND; void JUMPED2; void PUSHED; void THREW; void ROLLED; void GREASE; void DAUGHTERS2;
  void HERE; void BRIDGE; void LYING; void MATH; void CITY; void UNION;
  void SO; void HESITATE; void WOULD;
  void viewOf; void fxNote; void fxBurst; void KID; void SEATS_SPOT;
  return out;
};
export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
