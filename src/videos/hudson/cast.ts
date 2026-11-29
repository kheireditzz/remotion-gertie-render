// Our cast as lit flat sprites in the 3D world. Each frame every character asks for a drawing (a key + a draw call);
// the pool keeps one canvas per distinct drawing, so passengers in the same pose share canvases. Characters are
// yaw-only billboards shaded by cardShade() (scene tint, bright floor, side gradient toward the sun, painted
// crescent in the drawing); standing ones get a soft multiply contact blob. Effects are unlit cards.
// Cards, effects and blobs live on the NOINK layer so the world ink pass never outlines their quads.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, townsfolk, KID, fxBurst, fxPuff, fxCreak, fxShadow, fxContact,
  Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import {
  FPS, D0, SHOTS, TOUCHDOWN, FLOATS, WINGS, LUCKILY, UNLUCKILY, FERRIES, STONE, smooth, clamp01, HudsonState,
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
/** world roots that hold actors (to find the scene's sun when world.ts does not pass it) */
const ROOTS = new Set<THREE.Object3D>();

export class Actor {
  mesh: THREE.Mesh; mat: THREE.MeshLambertMaterial; dmat: THREE.MeshDepthMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D, geo: THREE.BufferGeometry = BODY) {
    this.mat = cardShade(new THREE.MeshLambertMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide }));
    this.mat.alphaToCoverage = false;
    this.dmat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(geo, this.mat);
    this.mesh.customDepthMaterial = this.dmat;
    this.mesh.onBeforeRender = (r) => { const rt = r.getRenderTarget(); CARD_K.uPx.value = (rt ? rt.height : r.domElement.height) / 1920; };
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
  scale?: number; mirror?: boolean; yaw?: number; geo?: "body" | "swing"; roll?: number; size?: [number, number, number];
};
export type FxPlace = { key: string; cw: number; ch: number; draw: (p: Pen) => void; x: number; y: number; z: number; w: number; h: number; flat?: boolean; rot?: number; soft?: boolean };
export type CamInfo = { pos: THREE.Vector3; right: THREE.Vector3; sun?: THREE.Vector3 };

const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const q = (v: number, n = 120) => Math.round(v * n) / n;
const FOLK = [0, 1, 2, 3, 4, 5].map((v) => townsfolk(v));
const seedOf = (i: number) => ((i * 5 + 3) % 7) + 1;
const tier = (d: number): [number, number, number] =>
  d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];

// ---------------- light ----------------
const SUN = new THREE.Vector3(0.5, 0.75, -0.4).normalize();
const tmp = new THREE.Vector3();
let LNAME: "day" | "golden" = "day";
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

const CONTACT: Record<"day" | "golden", [number, number, number]> = { day: [0.2, 0.21, 0.33], golden: [0.24, 0.2, 0.33] };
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

// ---------------- 2009 outfits ----------------
/** Captain Chesley "Sully" Sullenberger, 57: navy pilot uniform, cap, grey moustache, stout build */
const SULLY: Outfit = { jacket: "#1e3a6e", pants: "#232a38", boots: "#1a1a1a", hat: "cap", cap: "#1e3a6e", moustache: "#8a8a8a", build: "stout" };
/** First Officer Jeffrey Skiles, 49: navy pilot uniform, cap */
const SKILES: Outfit = { jacket: "#1e3a6e", pants: "#232a38", boots: "#1a1a1a", hat: "cap", cap: "#24344e" };
/** ferry rescue crew: orange high-visibility jacket */
const FERRY_CREW: Outfit = { jacket: "#e8641e", pants: "#2b3a4a", boots: "#1a1a1a", hat: "cap", cap: "#e8641e" };

// ---------------- crowd by shot ----------------
export type Stage = { places: Place[]; fx: FxPlace[] };

/** wing-top height: wing box centre is plane y - 0.6, half-thickness 0.225 */
const wingY = (m: HudsonState) => m.plane[1] - 0.375;
/** passengers standing on the wings (shots 1, 4, 5, 6, 8): spread along both wings, x = +/-4..15 */
const wingPassengers = (cam: CamInfo, t: number, m: HudsonState, out: Stage, expr0: Expr = "shock") => {
  const y = wingY(m);
  const spots: [number, number][] = [[-5, 1], [-9, 1], [-13, 1], [5, 1], [9, 1], [13, 1], [-7, 1], [7, 1]];
  spots.forEach(([x, dz], i) => {
    const z = m.plane[2] + dz;
    const expr: Expr = i % 3 === 0 ? expr0 : (["dazed", "relief", "nervous"] as Expr[])[i % 3];
    out.places.push(person(cam, { i: i + 500, o: FOLK[i % 6], okey: `f${i % 6}` }, x, y, z, { side: false, mirror: false },
      { mode: "stand", expr, blink: lidAt(t, i + 500) }, {}));
  });
};

/** Sully + Skiles standing by the runway at LaGuardia (shot 2, "At the controls") */
const pilotsAtAirport = (cam: CamInfo, t: number, out: Stage) => {
  out.places.push(person(cam, { i: 520, o: SULLY, okey: "sully" }, 4.5, D0, -136, { side: false, mirror: false },
    { mode: "stand", expr: "stern", blink: lidAt(t, 520) }, {}));
  blob(out, 4.5, D0, -136, 1.05);
  out.places.push(person(cam, { i: 521, o: SKILES, okey: "skiles" }, 6.8, D0, -134.5, { side: false, mirror: false },
    { mode: "stand", expr: "neutral", blink: lidAt(t, 521) }, {}));
  blob(out, 6.8, D0, -134.5);
};

/** Sully standing on the wing root, explaining (shot 6) */
const sullyOnWing = (cam: CamInfo, t: number, m: HudsonState, out: Stage) => {
  const expr: Expr = t < STONE - LEAD ? "stern" : "grin";
  out.places.push(person(cam, { i: 520, o: SULLY, okey: "sully" }, 0, wingY(m), m.plane[2] + 1, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, 520, [STONE]) }, {}));
};

/** deadpan pair on the wings (shot 5): "Luckily" (42.24) / "Unluckily" (45.8) */
const deadpanPair = (cam: CamInfo, t: number, m: HudsonState, out: Stage) => {
  const y = wingY(m);
  const spots: [number, number][] = [[-6, 1], [6, 1]];
  spots.forEach(([x, dz], i) => {
    const z = m.plane[2] + dz;
    const expr: Expr = i === 0 ? (t < LUCKILY - LEAD ? "dazed" : "relief") : (t < UNLUCKILY - LEAD ? "dazed" : "pained");
    out.places.push(person(cam, { i: i + 530, o: FOLK[i % 6], okey: `f${i % 6}` }, x, y, z, { side: false, mirror: false },
      { mode: "stand", expr, blink: lidAt(t, i + 530, [LUCKILY, UNLUCKILY]) }, {}));
  });
  // Sully in the middle, calm as ever
  out.places.push(person(cam, { i: 520, o: SULLY, okey: "sully" }, 0, y, m.plane[2] + 1, { side: false, mirror: false },
    { mode: "stand", expr: "neutral", blink: lidAt(t, 520) }, {}));
};

/** ferry crew on the rescue ferry deck (shot 7): ferry pos mirrors world.ts ferryU */
const ferryCrew = (cam: CamInfo, t: number, m: HudsonState, out: Stage) => {
  const u = m.ferry;
  const fx = 28 - 18 * u, fz = 80 - 60 * u;
  const spots: [number, number][] = [[-2, -4], [2, 2], [0, 5]];
  spots.forEach(([dx, dz], i) => {
    out.places.push(person(cam, { i: i + 540, o: FERRY_CREW, okey: "crew" }, fx + dx, 2.4, fz + dz, { side: false, mirror: false },
      { mode: "stand", expr: i === 0 ? "stern" : "relief", blink: lidAt(t, i + 540) }, {}));
  });
  // rescued passengers already aboard, at the stern
  for (let i = 0; i < 3; i++) {
    out.places.push(person(cam, { i: i + 545, o: FOLK[i % 6], okey: `f${i % 6}` }, fx - 2 + i * 2, 2.4, fz + 8, { side: false, mirror: false },
      { mode: "stand", expr: "relief", blink: lidAt(t, i + 545) }, {}));
  }
};

/** expanding rings on the river surface: pale crest + blue trailing rings (flat, top-down, 600 x 600) */
const waterRing = (p: Pen, t: number) => {
  const g = p.g;
  for (let k = 0; k < 3; k++) {
    const u = t - k * 0.22;
    if (u <= 0 || u >= 1) continue;
    g.beginPath(); g.ellipse(300, 300, 60 + 230 * u, 60 + 230 * u, 0, 0, Math.PI * 2);
    g.strokeStyle = k === 0 ? "#e8f4f8" : "#7fb8d8"; g.lineWidth = 9 * (1 - u) + 3; g.stroke();
  }
};
/** rings around the floating jet + the stone-skipping rings (shots 4-6) */
const riverRings = (tau: number, m: HudsonState, out: Stage) => {
  if (tau >= TOUCHDOWN) {
    const u = ((tau + 0.7) % 2.2) / 2.2;
    out.fx.push({ key: `wring${q(u, 30)}`, cw: 600, ch: 600, draw: (p) => waterRing(p, q(u, 30)), x: 0, y: 0.04, z: m.plane[2], w: 12, h: 12, flat: true });
  }
  if (tau >= STONE && tau < STONE + 3) {
    for (let k = 0; k < 3; k++) {
      const tt = (tau - STONE - k * 0.9) / 0.9;
      if (tt < 0 || tt >= 1) continue;
      out.fx.push({ key: `skip${k}${q(tt, 30)}`, cw: 600, ch: 600, draw: (p) => waterRing(p, q(tt, 30)), x: -2 + k * 3, y: 0.04, z: 22 + k * 2, w: 2.5, h: 2.5, flat: true });
    }
  }
};

/** the touchdown splash (shot 4): white burst at the tail as the jet meets the water */
const splashFx = (tau: number, m: HudsonState, out: Stage) => {
  if (tau >= TOUCHDOWN && tau < TOUCHDOWN + 0.7) {
    const u = (tau - TOUCHDOWN) / 0.7;
    out.fx.push({ key: `splash${q(u, 30)}`, cw: 500, ch: 500, draw: (p) => fxBurst(p, q(u, 30), "#e8f4f8", 12, 50, 240), x: 0, y: 1, z: m.plane[2] - 6, w: 8, h: 8 });
  }
};

/** engine smoke puffs as drawn cards near the engines (shot 3, backup to the world.ts smoke sprites) */
const enginePuffs = (tau: number, m: HudsonState, out: Stage) => {
  if (m.smoke <= 0.05) return;
  for (const s of [-1, 1]) {
    const u = ((tau * 0.4 + (s > 0 ? 0.5 : 0)) % 1.8) / 1.8;
    out.fx.push({ key: `engpuff${s}${q(u, 30)}`, cw: 300, ch: 300, draw: (p) => fxPuff(p, q(u, 30)), x: s * 5.2, y: m.plane[1] - 1 + u * 3, z: m.plane[2] - u * 6, w: 3, h: 3, soft: true });
  }
};

/** everything with a face in shot `id` at time t */
export const stage = (id: number, t: number, m: HudsonState, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1];
  LNAME = s.light;
  findSun(cam, SUN);
  const tau = s.tau(t);
  switch (s.crowd) {
    case "wings": wingPassengers(cam, t, m, out); break;
    case "airport": if (tau >= 12.6) pilotsAtAirport(cam, t, out); break;
    case "geese": break;
    case "glide": if (tau >= WINGS) wingPassengers(cam, t, m, out, "relief"); break;
    case "deadpan": deadpanPair(cam, t, m, out); break;
    case "explain": sullyOnWing(cam, t, m, out); wingPassengers(cam, t, m, out, "relief"); break;
    case "ferry": ferryCrew(cam, t, m, out); wingPassengers(cam, t, m, out, "relief"); break;
    case "callback": wingPassengers(cam, t, m, out, "relief"); sullyOnWing(cam, t, m, out); break;
    default: break;
  }
  if (id === 3) enginePuffs(tau, m, out);
  if (id === 4) splashFx(tau, m, out);
  if (id >= 4 && id <= 6) riverRings(tau, m, out);
  return out;
};
export { FPS };
