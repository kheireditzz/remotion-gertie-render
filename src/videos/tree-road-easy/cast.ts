// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for Tree Road.
// The driver (bean-head, in the open-top car), the cyclist, the police officer and
// roadside crowds. Cards live on the NOINK layer so the world ink pass never outlines
// their quads. Every crowd is 4-6 people, never one lonely figure (Kondo 1 Des 2026).
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, townsfolk, fxBurst, fxPuff, fxStars, fxShadow, fxContact,
  Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import {
  FPS, D0, SHOTS, smooth, clamp01, IMPACT, POTHOLE_F, LUCKILY, UNLUCKILY, MOTH, carAt, crashU, TREE, POTHOLE, POLICE,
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
  scale?: number; mirror?: boolean; yaw?: number; geo?: "body"; roll?: number; size?: [number, number, number];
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

// ---------------- outfits ----------------
const DRIVER: Outfit = { jacket: "#3b6fb5", pants: "#2a3438", boots: "#2a2018", hat: "cap", cap: "#c8352c", moustache: "#4a3020" };
const CYCLIST: Outfit = { jacket: "#e8a020", pants: "#2a3438", boots: "#1a1a1a", hat: "cap", cap: "#2a6ac2" };
const POLICE_OFF: Outfit = { jacket: "#2a4a8a", pants: "#1a2438", boots: "#1a1a1a", hat: "cap", cap: "#1a2438" };
const WALKER = (v: number) => townsfolk(v);

// ---------------- the driver in the car ----------------
/** driver seated in the open-top car; stares at the tree, then shock at the impact */
const driverInCar = (cam: CamInfo, t: number, f: number, out: Stage, fixed = false) => {
  const pose = carAt(f);
  const shocked = f >= IMPACT - 2;
  const nervous = f >= 540 && !shocked; // "Do not hit the tree" repeats from f 541
  const expr: Expr = shocked ? "shock" : nervous ? "nervous" : fixed ? "grin" : "neutral";
  // driver sits on the left seat, raised so head/shoulders clear the windshield and the seat back;
  // billboard plane just in front of the seat back so the seat never occludes the torso
  const dx = -0.45 * Math.cos(pose.yaw), dz = 0.45 * Math.sin(pose.yaw);
  out.places.push(person(cam, { i: 700, o: DRIVER, okey: "driver" }, pose.x + dx, 0.7, pose.z + 0.1 + dz,
    { side: false, mirror: false },
    { mode: "sit", expr, blink: lidAt(t, 700, [IMPACT / FPS]), headTilt: nervous ? 0.15 : 0 }, {}));
};

// ---------------- roadside crowds ----------------
/** 5 onlookers just beyond the tree along the road (on the S5 cameras' axis, clear of the lens) */
const crashCrowd = (cam: CamInfo, t: number, out: Stage) => {
  const spots: [number, number, Expr][] = [
    [6.5, -4, "shock"], [5.8, -5.5, "nervous"], [7, -6.5, "shock"], [6, -3, "neutral"], [7.2, -4.5, "nervous"],
  ];
  spots.forEach(([x, z, expr], k) => {
    const i = 710 + k;
    out.places.push(person(cam, { i, o: WALKER(k), okey: `folk${k}` }, x, D0, z, { side: false, mirror: false },
      { mode: "stand", expr, blink: lidAt(t, i) }, {}));
    blob(out, x, D0, z);
  });
};

/** pedestrians strolling the grass verge (dressing for wide shots) */
const vergeWalkers = (cam: CamInfo, t: number, out: Stage, spots: [number, number, number][]) => {
  spots.forEach(([x, z, i], k) => {
    const ph = (t * 0.9 + k * 0.37) % 1;
    out.places.push(person(cam, { i, o: WALKER(k + 2), okey: `walk${k}` }, x, D0, z, { side: true, mirror: false },
      {}, { mode: "march", phase: ph, expr: "neutral", blink: lidAt(t, i) }));
    blob(out, x, D0, z);
  });
};

/** the cyclist: rides along, stares at the pothole, tips into it */
const cyclist = (cam: CamInfo, t: number, f: number, out: Stage) => {
  const u = smooth((f - 1155) / 40);
  const z = -18 - u * 12; // into the pothole at (-1, -30)
  const inHole = f >= POTHOLE_F;
  const ph = (t * 1.6) % 1;
  out.places.push(person(cam, { i: 730, o: CYCLIST, okey: "cyclist" }, -1, 0, z, { side: true, mirror: false },
    {}, { mode: "march", phase: inHole ? 0.5 : ph, expr: inHole ? "shock" : "nervous", blink: lidAt(t, 730, [POTHOLE_F / FPS]) }));
  blob(out, -1, 0, z);
  if (inHole && f < POTHOLE_F + 40) {
    const su = q((f - POTHOLE_F) / 40, 30);
    out.fx.push({ key: `stars${su}`, cw: 400, ch: 400, draw: (p) => fxStars(p, su), x: -1, y: 2.2, z, w: 1.4, h: 1.4 });
  }
};

/** the police officer beside the police car + 2 onlookers at dusk */
const policeScene = (cam: CamInfo, t: number, f: number, out: Stage) => {
  const lit = f >= MOTH - 2; // "moth effect" — officer points at the flashing lights
  out.places.push(person(cam, { i: 740, o: POLICE_OFF, okey: "police" }, POLICE[0] + 1.6, D0, POLICE[2] + 1.5, { side: false, mirror: false },
    { mode: "stand", expr: lit ? "stern" : "neutral", blink: lidAt(t, 740, [MOTH / FPS]) }, {}));
  blob(out, POLICE[0] + 1.6, D0, POLICE[2] + 1.5);
  const spots: [number, number][] = [[-3.2, -42], [-2.4, -47.5]];
  spots.forEach(([x, z], k) => {
    const i = 741 + k;
    out.places.push(person(cam, { i, o: WALKER(k + 4), okey: `polk${k}` }, x, D0, z, { side: false, mirror: false },
      { mode: "stand", expr: "nervous", blink: lidAt(t, i) }, {}));
    blob(out, x, D0, z);
  });
};

// ---------------- one-off effects ----------------
/** dust burst + settling dust cloud at the tree impact */
const crashFx = (f: number, out: Stage) => {
  const u = crashU(f);
  if (u <= 0) return;
  const k = q(u, 30);
  if (f < IMPACT + 21) {
    out.fx.push({ key: `burst${q((f - IMPACT) / 21, 30)}`, cw: 500, ch: 500, draw: (p) => fxBurst(p, q((f - IMPACT) / 21, 30), "#fff3b0", 12, 50, 240), x: TREE[0] - 0.5, y: 1.2, z: -1, w: 6, h: 6 });
  }
  out.fx.push({ key: `dust${k}`, cw: 400, ch: 400, draw: (p) => fxPuff(p, k), x: TREE[0] - 0.8, y: 1.0, z: -1.5, w: 3.5 * (1 + (1 - u)), h: 3.5 * (1 + (1 - u)), soft: true });
};

/** everything with a face in shot `id` at time t (frame f) */
export const stage = (id: number, t: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1];
  LNAME = s.light;
  findSun(cam, SUN);
  void smooth;
  switch (s.crowd) {
    case "road":
      if (id === 1) vergeWalkers(cam, t, out, [[6.5, 34, 750], [7.2, 44, 751], [-6.8, 26, 752]]);
      else vergeWalkers(cam, t, out, [[-6.5, -18, 753], [6.8, -30, 754]]);
      break;
    case "driver":
      driverInCar(cam, t, f, out);
      vergeWalkers(cam, t, out, [[7.0, -6, 755], [-7.2, 2, 756]]);
      break;
    case "snap":
      driverInCar(cam, t, f, out);
      crashFx(f, out);
      break;
    case "deadpan":
      driverInCar(cam, t, f, out);
      crashCrowd(cam, t, out);
      crashFx(f, out);
      break;
    case "explain":
      cyclist(cam, t, f, out);
      policeScene(cam, t, f, out);
      break;
    case "fix":
      driverInCar(cam, t, f, out, true);
      vergeWalkers(cam, t, out, [[6.5, -12, 757], [7.0, -22, 758]]);
      break;
    case "callback":
      vergeWalkers(cam, t, out, [[6.5, 6, 759], [7, 3, 760], [5.8, -2, 761]]);
      break;
    default: break;
  }
  void LUCKILY; void UNLUCKILY; void POTHOLE;
  return out;
};
export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
