// Our cast as lit flat sprites in the 3D world — Apollo 13, April 1970. Same pool/Actor/Fx machinery as
// the gertie short: each frame every character asks for a drawing (a key + a draw call); the pool
// keeps one canvas per distinct drawing. Cards live on the NOINK layer so the world ink pass never
// outlines their quads. Astronauts wear white flight suits; Mission Control wears shirts and ties.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, townsfolk, fxBurst, fxPuff, fxCreak, fxShadow, fxContact, fxRing, fxSplash,
  Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import {
  FPS, D0, SHOTS, smooth, clamp01, ApolloState, LUCKILY, UNLUCKILY, BANG, VENT, SWITCH, FILTER_DONE, SPLASH,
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
  scale?: number; mirror?: boolean; yaw?: number; geo?: "body"; roll?: number; size?: [number, number, number];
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

// ---------------- 1970 outfits ----------------
// White flight suits with a soft blue-grey trim; Lovell (commander) wears a moustache.
const ASTRO: Outfit = { jacket: "#e8e8e8", pants: "#d2d8de", boots: "#8a8f96", hat: "cap", cap: "#e8e8e8" };
const LOVELL: Outfit = { ...ASTRO, moustache: "#3a2a1a" };
const SWIGERT: Outfit = { ...ASTRO, jacket: "#dfe6ea" };
const HAISE: Outfit = { ...ASTRO, jacket: "#e8e2d8" };
// Mission Control: white shirts, dark ties, headsets read as dark hair + cap band.
const CONTROLLER: Outfit = { jacket: "#f2efe8", pants: "#2a3438", boots: "#1a1a1a", hat: "hair", hair: "#2a2018" };
const FLIGHT_DIR: Outfit = { jacket: "#3a4a5a", pants: "#2a3438", boots: "#1a1a1a", hat: "hair", hair: "#4a4a4a", moustache: "#8a8a8a" };

// ---------------- duct-tape roll (effect card, drawn flat: grey ring + silver tape tail) ----------------
const tapeDraw = (p: Pen) => {
  p.ell(300, 300, 110, 110, "#9aa0a8", 10);
  p.ell(300, 300, 55, 55, "#5a6068", 8);
  p.poly([[390, 260], [520, 200], [520, 260], [390, 320]], "#b8bec6", 6);
};

// ---------------- crowd by shot ----------------
export type Stage = { places: Place[]; fx: FxPlace[] };

/** the three astronauts at the cabin panel (setting + escalation) */
const cabinCrew = (cam: CamInfo, t: number, tau: number, out: Stage, squeezed = false) => {
  const shocked = tau >= BANG - LEAD;
  const xs = squeezed ? [-0.9, 0, 0.9] : [-1.0, 0, 1.0]; // narrow vertical frame: the three must fit side by side
  const zs = squeezed ? [40.6, 40.2, 40.6] : [41.5, 40.8, 41.5];
  const crew: [number, Outfit, string][] = [[600, LOVELL, "lovell"], [601, SWIGERT, "swigert"], [602, HAISE, "haise"]];
  crew.forEach(([i, o, okey], k) => {
    const expr: Expr = shocked ? "shock" : tau >= SWITCH - LEAD && k === 1 ? "nervous" : "neutral";
    out.places.push(person(cam, { i, o, okey }, xs[k], D0, zs[k], { side: false, mirror: false },
      { mode: "stand", expr, blink: lidAt(t, i, [BANG, SWITCH]) }, {}));
    blob(out, xs[k], D0, zs[k]);
  });
};

/** Mission Control: the flight director + three controllers at their consoles (deadpan) */
const controlRoom = (cam: CamInfo, t: number, tau: number, out: Stage) => {
  const relieved = tau >= LUCKILY - LEAD;
  const spots: [number, number, number, Outfit, string][] = [
    [0, 84, 610, FLIGHT_DIR, "flight"],
    [-2.4, 80, 611, CONTROLLER, "ctrl1"],
    [2.4, 80, 612, CONTROLLER, "ctrl2"],
    [-1.2, 78, 613, CONTROLLER, "ctrl3"],
  ];
  spots.forEach(([x, z, i, o, okey]) => {
    const expr: Expr = relieved ? "grin" : "stern";
    out.places.push(person(cam, { i, o, okey }, x, D0, z, { side: false, mirror: false },
      { mode: "stand", expr, blink: lidAt(t, i, [LUCKILY]) }, {}));
    blob(out, x, D0, z);
  });
  // the taped filter on the console table, held up once the plan lands
  if (tau >= UNLUCKILY - LEAD) {
    out.fx.push({ key: "tapeRoll", cw: 600, ch: 600, draw: tapeDraw, x: 0, y: 1.6, z: 82, w: 0.9, h: 0.9, rot: 0.4 });
  }
};

/** the astronauts build the filter in the cabin (deadpan, second half + explanation) */
const buildFilter = (cam: CamInfo, t: number, tau: number, out: Stage) => {
  const done = tau >= FILTER_DONE - LEAD;
  // Lovell holds the square filter box; Swigert wraps it in tape; Haise watches, then grins when it works
  out.places.push(person(cam, { i: 620, o: LOVELL, okey: "lovell" }, -1.2, D0, 40.8, { side: false, mirror: false },
    { mode: "stand", expr: done ? "relief" : "nervous", blink: lidAt(t, 620, [FILTER_DONE]) }, {}));
  blob(out, -1.2, D0, 40.8);
  out.places.push(person(cam, { i: 621, o: SWIGERT, okey: "swigert" }, 1.2, D0, 40.8, { side: false, mirror: false },
    { mode: "stand", expr: done ? "grin" : "stern", blink: lidAt(t, 621, [FILTER_DONE]) }, {}));
  blob(out, 1.2, D0, 40.8);
  out.places.push(person(cam, { i: 622, o: HAISE, okey: "haise" }, 0, D0, 42.2, { side: false, mirror: false },
    { mode: "stand", expr: done ? "grin" : "nervous", blink: lidAt(t, 622, [FILTER_DONE]) }, {}));
  blob(out, 0, D0, 42.2);
  // the tape roll between them while they build; a clean-air puff once it works
  if (!done) {
    out.fx.push({ key: "tapeRoll", cw: 600, ch: 600, draw: tapeDraw, x: 0, y: 1.3, z: 40.6, w: 0.7, h: 0.7, rot: -0.3 });
  } else {
    const u = q(clamp01((tau - FILTER_DONE) / 1.2), 30);
    out.fx.push({ key: `clear${u}`, cw: 400, ch: 400, draw: (p) => fxPuff(p, u), x: 0, y: 1.6, z: 40.6, w: 1.6, h: 1.6, soft: true });
  }
};

/** the crew safe on the recovery deck beside the capsule (callback, golden) */
const splashCrew = (cam: CamInfo, t: number, out: Stage) => {
  const spots: [number, number][] = [[-2.2, -57.5], [0, -57], [2.2, -57.5]];
  spots.forEach(([x, z], k) => {
    const o = [LOVELL, SWIGERT, HAISE][k];
    out.places.push(person(cam, { i: 630 + k, o, okey: ["lovell", "swigert", "haise"][k] }, x, -0.6, z, { side: false, mirror: false },
      { mode: "stand", expr: "grin", headTilt: -0.2, blink: lidAt(t, 630 + k) }, {}));
    blob(out, x, -0.6, z);
  });
};

// ---------------- one-off effects ----------------
/** the explosion + venting plume (hook flash-forward + escalation exterior) */
const bangFx = (tau: number, out: Stage) => {
  if (tau >= BANG && tau < BANG + 0.7) {
    const u = (tau - BANG) / 0.7;
    out.fx.push({ key: `bang${q(u, 30)}`, cw: 500, ch: 500, draw: (p) => fxBurst(p, q(u, 30), "#fff3b0", 12, 50, 240), x: 0, y: 2, z: 2, w: 9, h: 9 });
  }
  if (tau >= BANG && tau < BANG + 9) {
    const u = q(((tau - BANG) % 1.2) / 1.2, 30);
    out.fx.push({ key: `vent${u}`, cw: 400, ch: 400, draw: (p) => fxPuff(p, u), x: 1.5, y: 2, z: 3, w: 3.5, h: 3.5, soft: true });
  }
};

/** the splash crown when the capsule hits the ocean */
const splashFx = (tau: number, out: Stage) => {
  const su = (tau - SPLASH) / 1.1;
  if (su >= 0 && su < 1) {
    out.fx.push({ key: `splash${q(su, 30)}`, cw: 800, ch: 800, draw: (p) => fxSplash(p, q(su, 30)), x: 0, y: 1, z: -60, w: 12, h: 12 });
    out.fx.push({ key: `sring${q(su, 30)}`, cw: 600, ch: 600, draw: (p) => fxRing(p, q(su, 30)), x: 0, y: -0.7, z: -60, w: 16, h: 16, flat: true });
  }
};

/** CO2 haze in the cramped Aquarius: grey puffs drifting past the crew */
const co2Fx = (tau: number, out: Stage) => {
  if (tau >= 37.48 && tau < 44.92) {
    const u = q(((tau - 37.48) % 2.4) / 2.4, 30);
    out.fx.push({ key: `co2${u}`, cw: 400, ch: 400, draw: (p) => fxPuff(p, u), x: -0.8, y: 2.0, z: 40.4, w: 2.2, h: 2.2, soft: true });
  }
};

/** everything with a face in shot `id` at time t */
export const stage = (id: number, t: number, m: ApolloState, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1];
  const tau = s.tau(t);
  LNAME = s.light;
  findSun(cam, SUN);
  switch (s.crowd) {
    case "space": break; // exterior only: the ship, the Moon, the burst
    case "cabin": cabinCrew(cam, t, tau, out); break;
    case "vent": cabinCrew(cam, t, tau, out); bangFx(tau, out); break;
    case "aquarius": cabinCrew(cam, t, tau, out, true); co2Fx(tau, out); break;
    case "control": controlRoom(cam, t, tau, out); break;
    case "filter": buildFilter(cam, t, tau, out); break;
    case "moon": break; // the loop past the Moon: no faces
    case "splash": splashCrew(cam, t, out); break;
    default: break;
  }
  if (id === 1) bangFx(tau, out);
  if (id === 7 || id === 8) splashFx(tau, out);
  return out;
};
export { FPS };
