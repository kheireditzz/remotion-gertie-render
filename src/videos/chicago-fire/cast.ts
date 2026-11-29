// Our cast as lit flat sprites in the 3D world — Great Chicago Fire 1871. Same pool/Actor/Fx machinery
// as the molasses short: each frame every character asks for a drawing (a key + a draw call); the pool
// keeps one canvas per distinct drawing. Cards live on the NOINK layer so the world ink pass never
// outlines their quads. Mrs. O'Leary's cow is a side-profile card (COWGEO), like Tubby in the Gertie short.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, townsfolk, KID, fxBurst, fxPuff, fxShadow, fxContact, fxRing,
  Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import {
  FPS, D0, SHOTS, clamp01, ChicagoState, ADMITTED,
  BURNED, FEASTS, HUNDRED, SPARK2, emberZ, burnAt, flameU,
  campFlame, windU, BARN, CAMPFIRE_POS,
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
/** cow card: 600 x 400 canvas, feet at design y = 375 (local y = 0 there) */
export const COWGEO = (() => { const g = new THREE.PlaneGeometry(600 * SU, 400 * SU); g.translate(0, (375 - 200) * SU, 0); return g; })();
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
  scale?: number; mirror?: boolean; yaw?: number; geo?: "body" | "cow"; roll?: number; size?: [number, number, number];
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

// ---------------- 1871 outfits ----------------
const FIREMAN: Outfit = { jacket: "#2b3a55", pants: "#232830", boots: "#1a1a1a", hat: "shako", cap: "#c8a03a", belt: "#d9c25a" };
const REPORTER: Outfit = { jacket: "#3a3230", pants: "#2a2522", boots: "#1a1a1a", hat: "tophat", moustache: "#3a2a1a" };
const MRS_OLEARY: Outfit = { jacket: "#6a4a6a", pants: "#4a3a4a", boots: "#2a2018", hat: "bonnet", dress: "#6a4a6a" };
const WORKER1871: Outfit = { jacket: "#4a4a52", pants: "#3a3a40", boots: "#2a1f1a", hat: "cap", cap: "#3a3a40" };

// ---------------- Mrs. O'Leary's cow (side profile, 600 x 400 canvas) ----------------
const cowDraw = (p: Pen) => {
  const black = "#221f1c", white = "#f2ede2", pink = "#e8c8b0", horn = "#d9c9a0";
  // tail with tuft
  p.line([[140, 210], [118, 300], [126, 340]], black, 16);
  p.dot(126, 348, 14);
  // legs
  for (const x of [200, 262, 348, 408]) p.line([[x, 295], [x, 375]], black, 18);
  // body (white) + black patches
  p.ell(300, 235, 170, 88, white, 10);
  p.ell(235, 215, 72, 46, black, 0);
  p.ell(365, 265, 62, 36, black, 0);
  // udder
  p.ell(330, 308, 36, 20, pink, 6);
  // head + muzzle + eye + horns + ear
  p.ell(468, 185, 56, 50, white, 10);
  p.ell(508, 200, 26, 18, pink, 6);
  p.dot(522, 192, 7);
  p.dot(468, 172, 7);
  p.line([[438, 148], [416, 108]], horn, 11);
  p.line([[492, 142], [508, 102]], horn, 11);
  p.ell(428, 168, 18, 12, white, 6);
};
const cow = (cam: CamInfo, x: number, y: number, z: number, expr: "calm" | "scared"): Place => {
  const d = cam.pos.distanceTo(tmp.set(x, y + 0.5, z));
  const [w, h, k] = d < 6.5 ? [1080, 720, 1.8] : [480, 320, 0.8];
  return {
    key: `cow|${expr}`, geo: "cow", x, y, z,
    draw: (p) => cowDraw(p),
    size: [w, h, k],
  };
};

// ---------------- fire effects ----------------
/** a flame tongue card: layered orange/yellow ellipses, flicker phase u */
const flameDraw = (u: number) => (p: Pen) => {
  const wob = Math.sin(u * 9.1) * 14;
  p.ell(150 + wob, 210, 95, 130, "#e85a10", 0);
  p.ell(150 - wob * 0.6, 230, 62, 95, "#f5a623", 0);
  p.ell(150 + wob * 0.4, 255, 34, 58, "#ffe066", 0);
};
/** a drifting ember: a bright orange dot with a short tail */
const emberDraw = (p: Pen) => {
  p.ell(60, 60, 16, 10, "#ff7a1a", 0);
  p.dot(60, 60, 10);
  p.ell(88, 60, 8, 5, "#ffd23a", 0);
};

// house front positions along the street (must match world.ts): rows at x = +/-12.5, z step 9, yard gap at the barn
const HOUSE_Z = [-63, -54, -45, -27, -18, -9, 0, 9, 18, 27, 36, 45, 54, 63];
const HOUSE_H = 7.5;

/** flames + smoke on every burning house, embers drifting ahead of the front */
const fireFx = (tau: number, out: Stage) => {
  const fl = flameU(tau);
  if (fl <= 0.02) return;
  for (const z of HOUSE_Z) {
    const b = burnAt(z, tau);
    if (b < 0.12) continue;
    for (const sx of [-1, 1]) {
      const x = sx * 10.2, u = q(((tau * 1.7 + z * 0.13 + sx) % 1), 30);
      const s = (0.9 + 1.6 * b) * fl;
      out.fx.push({ key: `flame${u}|${z}|${sx}`, cw: 300, ch: 400, draw: flameDraw(u), x, y: HOUSE_H + 0.4, z, w: 2.2 * s, h: 3.0 * s, soft: true });
      if (b > 0.4) {
        const pu = q(((tau * 0.35 + z * 0.07 + (sx > 0 ? 0.5 : 0)) % 1), 30);
        out.fx.push({ key: `smoke${pu}|${z}|${sx}`, cw: 300, ch: 300, draw: (p) => fxPuff(p, pu), x: x + 0.8, y: HOUSE_H + 3.5, z, w: 3.2, h: 3.2, soft: true });
      }
    }
  }
  // the barn itself burns first and hardest
  const bb = burnAt(BARN[2], tau);
  if (bb > 0.1) {
    const u = q(((tau * 1.9) % 1), 30);
    out.fx.push({ key: `barnflame${u}`, cw: 300, ch: 400, draw: flameDraw(u), x: BARN[0], y: 4.6, z: BARN[2], w: 3.4 * fl, h: 4.6 * fl, soft: true });
  }
  // embers ahead of the front, carried by the wind toward +x/+z
  const w = windU(tau);
  for (let i = 0; i < 10; i++) {
    const ph = (tau * (0.9 + w * 1.6) + i * 1.7) % 14;
    const x = -8 + ph * (0.55 + w * 0.5) + Math.sin(tau * 2 + i * 2.4) * 0.8;
    const z = emberZ(tau) - 10 + ph * 0.9;
    const y = 2.5 + (i % 4) * 1.1 + Math.sin(tau * 1.3 + i) * 0.4;
    out.fx.push({ key: `ember${i}`, cw: 120, ch: 120, draw: emberDraw, x, y, z, w: 0.35, h: 0.35, soft: true });
  }
};

/** the campfire analogy (shot 6): logs + one big flame + sparks rising, dry leaves scattered */
const campfireFx = (tau: number, out: Stage) => {
  const u = q(((tau * 1.5) % 1), 30);
  const s = campFlame(tau);
  out.fx.push({ key: `campflame${u}`, cw: 300, ch: 400, draw: flameDraw(u), x: CAMPFIRE_POS[0], y: 0.9, z: CAMPFIRE_POS[2], w: 1.6 * s, h: 2.2 * s, soft: true });
  for (let i = 0; i < 5; i++) {
    const ph = ((tau * 0.8 + i * 0.9) % 3) / 3;
    out.fx.push({ key: `cspark${i}`, cw: 120, ch: 120, draw: emberDraw, x: CAMPFIRE_POS[0] + Math.sin(i * 2.1) * 0.5, y: 1.2 + ph * 2.4, z: CAMPFIRE_POS[2] + Math.cos(i * 1.7) * 0.4, w: 0.22, h: 0.22, soft: true });
  }
};

/** the one small spark of the callback (shot 8): a bright burst at the barn door, late in the shot */
const sparkFx = (tau: number, out: Stage) => {
  if (tau < SPARK2 - 1.2) return;
  const u = q(clamp01((tau - (SPARK2 - 1.2)) / 1.2), 30);
  out.fx.push({ key: `spark${u}`, cw: 500, ch: 500, draw: (p) => fxBurst(p, u, "#ffe9a8", 8, 30, 200), x: BARN[0] + 1.5, y: 1.2, z: BARN[2] + 4.5, w: 1.6, h: 1.6 });
};

// ---------------- crowd by shot ----------------
export type Stage = { places: Place[]; fx: FxPlace[] };

/** residents fleeing down the street away from the fire (hook flash-forward + snap) */
const panicRun = (cam: CamInfo, t: number, tau: number, out: Stage, zs: number[]) => {
  for (let i = 0; i < 4; i++) {
    // zs are chosen per shot so no runner sits within ~8 m of that shot's lens
    const z = zs[i];
    const x = -3 + i * 2;
    const phase = q(((t * 3 + i * 0.17) % 1), 120);
    const view = viewOf(cam, x, z, 0, 1);
    const fo: FrontOpts = { mode: "march", phase, expr: "shock", look: -1, blink: lidAt(t, i + 600) };
    const so: SideOpts = { mode: "march", phase, expr: "shock", stride: 1.1 * view.fs };
    out.places.push(person(cam, { i: i + 600, o: FOLK[i % 6], okey: `f${i % 6}` }, x, D0, z, view, fo, so));
    blob(out, x, D0, z);
  }
};

/** wooden-sidewalk strollers in the dry city (setting) */
const streetWalkers = (cam: CamInfo, t: number, out: Stage) => {
  for (let i = 0; i < 5; i++) {
    const z = -18 + i * 9;
    const x = -7 + (i % 2) * 14;
    const phase = q(((t * 0.5 + i * 0.13) % 1), 120);
    const view = viewOf(cam, x, z, 1, 0);
    const fo: FrontOpts = { mode: "stroll", phase, expr: "neutral", blink: lidAt(t, i + 610) };
    const so: SideOpts = { mode: "march", phase, expr: "neutral", stride: 0.875 * view.fs };
    out.places.push(person(cam, { i: i + 610, o: FOLK[i % 6], okey: `f${i % 6}` }, x, D0, z, view, fo, so));
    blob(out, x, D0, z);
  }
};

/** firemen at the barn + a bucket line (escalation) */
const fireScene = (cam: CamInfo, t: number, tau: number, out: Stage) => {
  // the watchman sent them to the wrong address — the firemen arrive late, nervous, then shocked
  for (const [i, x, z, expr] of [
    [620, -3.5, -24, tau < 25.96 - LEAD ? "nervous" : "shock"],
    [621, -1.5, -22, tau < 25.96 - LEAD ? "nervous" : "shock"],
    [622, 2.5, -24, "shock"],
  ] as const) {
    out.places.push(person(cam, { i, o: FIREMAN, okey: "fire" }, x, D0, z, { side: false, mirror: false },
      { mode: "stand", expr: expr as Expr, blink: lidAt(t, i, [25.96]) }, {}));
    blob(out, x, D0, z);
  }
  // residents pass buckets toward the fire
  for (let i = 0; i < 2; i++) {
    const x = 4 + i * 2.5, z = -18 + i * 3;
    out.places.push(person(cam, { i: i + 625, o: FOLK[(i + 2) % 6], okey: `f${(i + 2) % 6}` }, x, D0, z, { side: false, mirror: false },
      { mode: "stand", expr: "nervous", blink: lidAt(t, i + 625) }, {}));
    blob(out, x, D0, z);
  }
};

/** residents fleeing as the whole city burns (snap) */
const burnScene = (cam: CamInfo, t: number, tau: number, out: Stage) => {
  panicRun(cam, t, tau, out, [18, 25, 32, 39]); // fleeing toward the snap lens (z 30-52), ahead of the fire
  for (const [i, x, z] of [[630, -4, 8], [631, 3, 14]] as const) {
    out.places.push(person(cam, { i, o: FIREMAN, okey: "fire" }, x, D0, z, { side: false, mirror: false },
      { mode: "stand", expr: "shock", blink: lidAt(t, i) }, {}));
    blob(out, x, D0, z);
  }
};

/** deadpan: the cow in the yard, Mrs. O'Leary beside her, reporter Ahern taking notes */
const deadpanScene = (cam: CamInfo, t: number, tau: number, out: Stage) => {
  // the cow first: she reads before the people do. Calm throughout — she never did anything.
  out.places.push(cow(cam, -2.5, D0, -30, "calm"));
  blob(out, -2.5, D0, -30, 1.2);
  // Mrs. O'Leary, relieved once the council clears her (73.81) — but this shot ends at 53.95, so she is worried here
  out.places.push(person(cam, { i: 640, o: MRS_OLEARY, okey: "oleary" }, 1.5, D0, -28, { side: false, mirror: false },
    { mode: "stand", expr: "nervous", blink: lidAt(t, 640) }, {}));
  blob(out, 1.5, D0, -28);
  // Ahern: stern while he writes the lie, a grin once he admits it (53.53)
  const expr: Expr = tau < ADMITTED - LEAD ? "stern" : "grin";
  out.places.push(person(cam, { i: 641, o: REPORTER, okey: "ahern" }, 4.5, D0, -26, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, 641, [ADMITTED]) }, {}));
  blob(out, 4.5, D0, -26);
};

/** the campfire analogy: a kid sits by the fire, an adult points at the sparks (explanation) */
const explainScene = (cam: CamInfo, t: number, tau: number, out: Stage) => {
  out.places.push(person(cam, { i: 650, o: KID, okey: "kid" }, -1.8, D0, 12.5, { side: false, mirror: false },
    { mode: "sit", expr: "grin", blink: lidAt(t, 650) }, {}, 0.72));
  blob(out, -1.8, D0, 12.5, 0.72);
  const expr: Expr = tau < FEASTS - LEAD ? "neutral" : "nervous";
  out.places.push(person(cam, { i: 651, o: WORKER1871, okey: "w71" }, 2.6, D0, 12, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, 651, [FEASTS]) }, {}));
  blob(out, 2.6, D0, 12);
  // feedback rings over the street as each ember starts a new fire ("a hundred fires, all at once", 65.63)
  if (tau >= HUNDRED) {
    const u = q(((tau - HUNDRED) % 1.6) / 1.6, 30);
    out.fx.push({ key: `fring${u}`, cw: 600, ch: 600, draw: (p) => fxRing(p, u), x: 0, y: 3, z: 0, w: 14, h: 14, soft: true });
  }
};

/** workers rebuilding in stone and steel (consequence) */
const rebuildWorkers = (cam: CamInfo, t: number, out: Stage) => {
  for (const [i, x, z] of [[660, -2, -8], [661, 1.5, -2], [662, -1, 4]] as const) {
    const phase = q(((t * 0.5 + i * 0.13) % 1), 120);
    const view = viewOf(cam, x, z, 0, -1);
    const fo: FrontOpts = { mode: "march", phase, expr: "neutral", blink: lidAt(t, i) };
    const so: SideOpts = { mode: "march", phase, expr: "neutral", stride: 0.9 * view.fs };
    out.places.push(person(cam, { i, o: WORKER1871, okey: "w71" }, x, D0, z, view, fo, so));
    blob(out, x, D0, z);
  }
};

/** golden folk on the rebuilt street, watching the wind (callback) */
const callbackFolk = (cam: CamInfo, t: number, out: Stage) => {
  const spots: [number, number][] = [[-3, 6], [1.5, 12], [5, 2]];
  spots.forEach(([x, z], i) => {
    const expr: Expr = i % 2 ? "smile" : "grin";
    out.places.push(person(cam, { i: i + 670, o: FOLK[i % 6], okey: `f${i % 6}` }, x, D0, z, { side: false, mirror: false },
      { mode: "stand", expr, headTilt: -0.2, blink: lidAt(t, i + 670) }, {}));
    blob(out, x, D0, z);
  });
};

// ---------------- one-off effects ----------------
/** the snap: house timbers crack as the front passes (shot 4) */
const snapFx = (tau: number, out: Stage) => {
  if (tau >= BURNED && tau < BURNED + 0.7) {
    const u = (tau - BURNED) / 0.7;
    out.fx.push({ key: `snapburst${q(u, 30)}`, cw: 500, ch: 500, draw: (p) => fxBurst(p, q(u, 30), "#ff9a3c", 12, 50, 240), x: 0, y: 4, z: -6, w: 9, h: 9 });
  }
};

/** everything with a face in shot `id` at time t */
export const stage = (id: number, t: number, m: ChicagoState, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1];
  const tau = s.tau(t);
  LNAME = s.light;
  findSun(cam, SUN);
  switch (s.crowd) {
    case "panic": panicRun(cam, t, tau, out, [12, 16, 21, 26]); break; // hook lens at z 42: runners stay 16+ m away
    case "street": streetWalkers(cam, t, out); break;
    case "fire": fireScene(cam, t, tau, out); break;
    case "burn": burnScene(cam, t, tau, out); break;
    case "deadpan": deadpanScene(cam, t, tau, out); break;
    case "explain": explainScene(cam, t, tau, out); break;
    case "rebuild": rebuildWorkers(cam, t, out); break;
    case "callback": callbackFolk(cam, t, out); break;
    default: break;
  }
  if (id === 1 || id === 3 || id === 4) fireFx(tau, out);
  if (id === 4) snapFx(tau, out);
  if (id === 6) campfireFx(tau, out);
  if (id === 8) sparkFx(tau, out);
  return out;
};
export { FPS };
