// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for the Great Stink.
// MPs in top hats (with white handkerchiefs at their noses), Disraeli at the podium,
// Michael Faraday in his boat, John Snow with his dot map, Joseph Bazalgette with his
// plans, navvies digging and laying bricks, Soho townsfolk, brewery men with beer,
// modern London walkers. Cards live on the NOINK layer so the world ink pass never
// outlines their quads.
// Every crowd is 4-6 people, never one lonely figure (Kondo 1 Des 2026) — except the
// deliberate solitude beats: the shocked MP alone in the hook close-up (S1a, his face
// + the stink waves are the subject) and the river-soup close-up (S2c, the water is
// the subject — Faraday's boat still drifts at the frame edge).
// KUALITAS REFERENSI — VIDEO ES PUTER: characters are BIG in frame (medium/close-up
// dominant, 60-70% of frame height) — the cameras in story.ts sit close for that; the
// cast here keeps everyone whole and readable at those distances.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, townsfolk, fxBurst, fxStars, fxShadow, fxContact,
  Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import {
  FPS, D0, SHOTS, smooth, clamp01, AWAY, FARADAY, DROPPED, VANISHED, FOG, CURTAINS,
  TRAP, NOSE, DISRAELI, STYGIAN, LIME200, CHOLERA, SNOW, MAP, PUMP, DUG, SEPTEMBER,
  HANDLE, LUCKILY, UNLUCKILY, ALARM, EIGHTEEN, BAZALGETTE, TUNNELS, EIGHTYTWO,
  BRICKS, EMBANKMENT, WORKED, FEET, LATER,
  fleeAt, chamberFleeAt, snowWalkAt, modernWalkAt,
  PARL, BIGBEN, RIVER, CHAMBER, PODIUM, SOHO, PUMP_POS, MAPTABLE, BREWERY,
  SEWER, TUNNEL, CROSSNESS, MODERN, TUNNELPIT, ACTION, EXPLAIN, CALLBACK,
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

/** a white handkerchief held to the nose: a small white square billboarded at MOUTH
 *  level, offset to the side of the face (QA round 1: at eye level + centred it read
 *  as an eyepatch) */
const hanky = (out: Stage, x: number, y: number, z: number, dz: number) => {
  out.fx.push({
    key: "hanky", cw: 64, ch: 64,
    draw: (p) => p.poly([[8, 10], [56, 10], [56, 54], [8, 54]], "#f4f1ea", 4),
    x: x + 0.16, y: y + 1.32, z: z + dz, w: 0.18, h: 0.18,
  });
};

// ---------------- outfits ----------------
/** a Member of Parliament, 1858: dark suit, top hat, pale with shock */
const MP_O: Outfit = { jacket: "#1f2a44", pants: "#1f2a44", boots: "#1a1a1a", hat: "tophat", skin: "#f5c9a0" };
/** Benjamin Disraeli, Chancellor of the Exchequer: dark suit, grey hair + moustache */
const DISRAELI_O: Outfit = { jacket: "#2a2a30", pants: "#2a2a30", boots: "#1a1a1a", hat: "hair", hair: "#8a8a8a", moustache: "#8a8a8a", skin: "#ffe2c2" };
/** John Snow, the doctor: dark coat, top hat, calm and certain */
const SNOW_O: Outfit = { jacket: "#2f3a3a", pants: "#3b3f52", boots: "#2a201a", hat: "tophat", skin: "#ffe2c2" };
/** Joseph Bazalgette, chief engineer: dark suit, top hat, moustache, plans in hand */
const BAZALGETTE_O: Outfit = { jacket: "#3a3a40", pants: "#3b3f52", boots: "#2a201a", hat: "tophat", moustache: "#4a3426", skin: "#ecd0b6" };
/** Michael Faraday, the great scientist: dark suit, white hair, no hat */
const FARADAY_O: Outfit = { jacket: "#3f3a35", pants: "#3b3f52", boots: "#2a201a", hat: "hair", hair: "#e8e8e8", skin: "#f5c9a0" };
/** the Speaker of the House: dark suit, top hat, stern */
const SPEAKER_O: Outfit = { jacket: "#1f2a44", pants: "#1f2a44", boots: "#1a1a1a", hat: "tophat", skin: "#ffe2c2" };
/** a chamber servant: green jacket + flat cap, dipping the curtains in lime */
const SERVANT_O: Outfit = { jacket: "#5d7a3a", pants: "#3b3f52", boots: "#4a3426", hat: "cap", cap: "#3a3a40", skin: "#ecd0b6" };
/** a brewery man: brown jacket + flat cap, beer mug in hand (he drinks beer, not pump water) */
const BREWER_O: Outfit = { jacket: "#6e4b33", pants: "#3b3f52", boots: "#4a3426", hat: "cap", cap: "#2a2a30", skin: "#c99067" };
/** the parish man who takes the handle off: dark suit + cap */
const PARISH_O: Outfit = { jacket: "#3a3a40", pants: "#3b3f52", boots: "#2a201a", hat: "cap", cap: "#2a2a30", skin: "#ffe2c2" };
const WALKER = (v: number) => townsfolk(v);

/** an MP standing (or fleeing) — shock face + handkerchief when the stink is on */
const mpAt = (cam: CamInfo, t: number, f: number, out: Stage, x: number, z: number, expr: Expr, i: number, withHanky = false, dz = 0.25) => {
  out.places.push(person(cam, { i, o: MP_O, okey: `mp${i % 5}` }, x, D0, z, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, i, [AWAY / FPS, NOSE / FPS, LUCKILY / FPS, UNLUCKILY / FPS]), headTilt: expr === "shock" ? 0.08 : 0 }, {}));
  blob(out, x, D0, z);
  if (withHanky) hanky(out, x, D0, z, dz);
};

/** MPs fleeing FORWARD along the quay (S1b), shock faces, handkerchiefs to noses */
const fleeingMPs = (cam: CamInfo, t: number, f: number, out: Stage) => {
  for (let k = 0; k < 4; k++) {
    const p = fleeAt(f, k), i = 4000 + k;
    const mirror = cam.right.x < 0; // walking +x: mirror when +x is camera-left
    out.places.push(person(cam, { i, o: MP_O, okey: `flee${k}` }, p.x, D0, p.z, { side: p.moving, mirror },
      { mode: "stand", expr: "shock", blink: lidAt(t, i, [AWAY / FPS]) },
      { mode: "march", phase: (t * 1.6 + k * 0.2) % 1, expr: "shock", blink: lidAt(t, i, [AWAY / FPS]) }));
    blob(out, p.x, D0, p.z);
    hanky(out, p.x, D0, p.z, 0.25);
  }
};

/** MPs fleeing FORWARD out of the chamber toward the door (S3b) */
const chamberFleeingMPs = (cam: CamInfo, t: number, f: number, out: Stage) => {
  for (let k = 0; k < 4; k++) {
    const p = chamberFleeAt(f, k), i = 4010 + k;
    const mirror = cam.right.x < 0;
    out.places.push(person(cam, { i, o: MP_O, okey: `cflee${k}` }, p.x, D0, p.z, { side: p.moving, mirror },
      { mode: "stand", expr: "shock", blink: lidAt(t, i, [TRAP / FPS, NOSE / FPS]) },
      { mode: "march", phase: (t * 1.6 + k * 0.2) % 1, expr: "shock", blink: lidAt(t, i, [TRAP / FPS, NOSE / FPS]) }));
    blob(out, p.x, D0, p.z);
    hanky(out, p.x, D0, p.z, 0.25);
  }
};

/** quay strollers for the wide shots: townsfolk walking +x along the embankment */
const quayCrowd = (cam: CamInfo, t: number, f: number, out: Stage, f0: number) => {
  for (let k = 0; k < 5; k++) {
    const u = smooth((f - (f0 + k * 24)) / 420);
    const x = -22 + k * 4 + 26 * u, z = 6 + (k % 2) * 1.4, i = 4020 + k;
    const mirror = cam.right.x < 0;
    out.places.push(person(cam, { i, o: WALKER(k + 1), okey: `quay${k}` }, x, D0, z, { side: u < 0.98, mirror },
      { mode: "stand", expr: "neutral", blink: lidAt(t, i) },
      { mode: "march", phase: (t * 1.4 + k * 0.31) % 1, expr: "neutral", blink: lidAt(t, i) }));
    blob(out, x, D0, z);
  }
};

/** Soho street crowd: townsfolk walking both ways + two women at their doors */
const sohoCrowd = (cam: CamInfo, t: number, f: number, out: Stage) => {
  const paths: [number, number, number, number, number][] = [
    [50, -50, 58, -50, 4030], [72, -54, 64, -54, 4031], [54, -46, 62, -46, 4032], [70, -48, 62, -48, 4033],
  ];
  paths.forEach(([x0, z0, x1, z1, i], k) => {
    const u = smooth((f - 2797) / 380);
    const x = x0 + (x1 - x0) * u, z = z0 + (z1 - z0) * u;
    const moving = u < 0.98;
    const dx = x1 - x0, dz = z1 - z0;
    const mirror = dx * cam.right.x + dz * cam.right.z < 0;
    out.places.push(person(cam, { i, o: WALKER(k + 2), okey: `soho${k}` }, x, D0, z, { side: moving, mirror },
      { mode: "stand", expr: "neutral", blink: lidAt(t, i) },
      { mode: "march", phase: (t * 1.4 + k * 0.37) % 1, expr: "neutral", blink: lidAt(t, i) }));
    blob(out, x, D0, z);
  });
  for (const [x, z, i] of [[48, -46, 4034], [74, -58, 4035]] as const) {
    out.places.push(person(cam, { i, o: WALKER(6), okey: `door${i}` }, x, D0, z, { side: false, mirror: false },
      { mode: "stand", expr: "nervous", blink: lidAt(t, i, [CHOLERA / FPS]) }, {}));
    blob(out, x, D0, z);
  }
};

/** navvies at the construction site: digging, carrying bricks, laying the arch */
const navvies = (cam: CamInfo, t: number, f: number, out: Stage, spots: [number, number, number][]) => {
  spots.forEach(([x, z, i], k) => {
    out.places.push(person(cam, { i, o: WALKER(k + 1), okey: `navvy${k}` }, x, D0, z, { side: false, mirror: false },
      { mode: "stand", expr: "neutral", blink: lidAt(t, i, [BAZALGETTE / FPS, TUNNELS / FPS]), headTilt: 0.06 }, {}));
    blob(out, x, D0, z);
  });
};

/** sparkle burst when the pump handle comes off (HANDLEf) — small, 18 f */
const handleSparkleFx = (f: number, out: Stage) => {
  if (f >= HANDLE && f < HANDLE + 18) {
    const u = q((f - HANDLE) / 18, 18);
    out.fx.push({ key: `handle${u}`, cw: 300, ch: 300, draw: (p) => fxStars(p, u), x: PUMP_POS[0], y: 1.5, z: PUMP_POS[2], w: 0.6, h: 0.6 });
  }
};

/** white flash burst when the lime hits the river (LIME200f) */
const limeBurstFx = (f: number, out: Stage) => {
  if (f >= LIME200 && f < LIME200 + 20) {
    const u = q((f - LIME200) / 20, 20);
    out.fx.push({ key: `lime${u}`, cw: 300, ch: 300, draw: (p) => fxBurst(p, u), x: 0, y: 0.6, z: 16, w: 4, h: 2 });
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
      if (f < 90) {
        // the money shot: a shocked MP WHOLE from frame 0, handkerchief to his nose,
        // the green stink waves rising from the Thames behind him. S1a is the tight
        // close-up — his face is the subject. He stands at the QUAY EDGE (z=5, right
        // by the river) so the Thames + a boat + the stink waves fill the frame behind
        // him (FIX ROUND: at z=2 the river was a thin brown band that read as a field).
        // Expression is "shock" from frame 0 — this is the stop-scroll frame, no
        // flat/nervous warm-up (FIX ROUND: at f60 he was still "nervous" = flat).
        // (The S1a camera stands NORTH of him, so the hanky goes on the camera side: dz = -0.25.)
        mpAt(cam, t, f, out, 0, 5, "shock", 4000, true, -0.25);
      } else {
        // S1b: the quay wide — four MPs flee FORWARD along the embankment, the palace
        // + stink fog behind them
        fleeingMPs(cam, t, f, out);
      }
      break;
    case "setting":
      if (f < FARADAY) {
        // the Thames wide: crowds strolling the quay, a man at the sewer pipes, boats
        // on the brown water, the palace + Big Ben behind
        quayCrowd(cam, t, f, out, 188);
        out.places.push(person(cam, { i: 4040, o: WALKER(4), okey: "pipewatcher" }, -8, D0, 5, { side: false, mirror: false },
          { mode: "stand", expr: "nervous", blink: lidAt(t, 4040) }, {}));
        blob(out, -8, D0, 5);
      } else if (f < VANISHED) {
        // Faraday in his boat: the great scientist drops the white cards into the
        // brown water — the cards are world props, falling at DROPPEDf
        out.places.push(person(cam, { i: 4041, o: FARADAY_O, okey: "faraday" }, 10, 0.35, 20, { side: false, mirror: false },
          { mode: "stand", expr: f >= DROPPED - 2 ? "nervous" : "neutral", blink: lidAt(t, 4041, [FARADAY / FPS, DROPPED / FPS]), headTilt: 0.08 }, {}));
        blob(out, 10, 0.35, 20);
        out.places.push(person(cam, { i: 4042, o: WALKER(3), okey: "rower" }, 11, 0.35, 21, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 4042) }, {}));
        blob(out, 11, 0.35, 21);
      } else {
        // the pale-brown soup: Faraday's boat still drifts at the frame edge, the
        // water itself is the subject
        out.places.push(person(cam, { i: 4041, o: FARADAY_O, okey: "faraday" }, 10, 0.35, 20, { side: false, mirror: false },
          { mode: "stand", expr: "shock", blink: lidAt(t, 4041, [VANISHED / FPS]) }, {}));
        blob(out, 10, 0.35, 20);
        out.places.push(person(cam, { i: 4042, o: WALKER(3), okey: "rower" }, 11, 0.35, 21, { side: false, mirror: false },
          { mode: "stand", expr: "shock", blink: lidAt(t, 4042) }, {}));
        blob(out, 11, 0.35, 21);
      }
      break;
    case "action":
      if (f < CURTAINS) {
        // the stink fog rolls off the Thames: MPs on the quay cover their noses and
        // hurry away, the palace looming behind the green fog
        quayCrowd(cam, t, f, out, ACTION);
        mpAt(cam, t, f, out, -2, 5.5, "shock", 4043, true);
        mpAt(cam, t, f, out, 3, 6.5, "shock", 4044, true);
      } else if (f < DISRAELI) {
        // the chamber: a servant dips a curtain into the lime barrel (world prop),
        // four MPs flee FORWARD toward the door, the Speaker watches, stern
        out.places.push(person(cam, { i: 4045, o: SERVANT_O, okey: "servant" }, -2.5, D0, -34, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 4045, [CURTAINS / FPS]), headTilt: 0.1 }, {}));
        blob(out, -2.5, D0, -34);
        chamberFleeingMPs(cam, t, f, out);
        out.places.push(person(cam, { i: 4046, o: SPEAKER_O, okey: "speaker" }, 3, D0, -33, { side: false, mirror: false },
          { mode: "stand", expr: "stern", blink: lidAt(t, 4046, [TRAP / FPS]) }, {}));
        blob(out, 3, D0, -33);
      } else if (f < LIME200) {
        // Disraeli at the podium, pointing toward the river at "Stygian"; six MPs
        // seated on the benches, handkerchiefs to their noses
        out.places.push(person(cam, { i: 4047, o: DISRAELI_O, okey: "disraeli" }, PODIUM[0], D0, PODIUM[2] + 0.5, { side: false, mirror: false },
          { mode: "stand", expr: f >= STYGIAN - 2 ? "stern" : "neutral", blink: lidAt(t, 4047, [DISRAELI / FPS, STYGIAN / FPS]),
            wave: f >= STYGIAN - 2 ? 1 : undefined }, {}));
        blob(out, PODIUM[0], D0, PODIUM[2] + 0.5);
        const bench: [number, number, number][] = [
          [-3, -29, 4050], [-1, -29, 4051], [1, -29, 4052], [3, -29, 4053], [-2, -28, 4054], [2, -28, 4055],
        ];
        bench.forEach(([x, z, i], k) => {
          out.places.push(person(cam, { i, o: MP_O, okey: `bench${k}` }, x, D0, z, { side: false, mirror: false },
            { mode: "stand", expr: "shock", blink: lidAt(t, i, [STYGIAN / FPS]) }, {}));
          blob(out, x, D0, z);
          hanky(out, x, D0, z, 0.25);
        });
      } else {
        // the lime goes into the river: two workmen on a barge tip the barrels over
        // (world props + white burst at LIME200f)
        for (const [x, z, i] of [[-1, 16, 4060], [1.5, 16.5, 4061]] as const) {
          out.places.push(person(cam, { i, o: WALKER(i % 3 + 1), okey: `lime${i}` }, x, 0.4, z, { side: false, mirror: false },
            { mode: "stand", expr: "neutral", blink: lidAt(t, i, [LIME200 / FPS]) }, {}));
          blob(out, x, 0.4, z);
        }
        limeBurstFx(f, out);
      }
      break;
    case "snap":
      if (f < SNOW) {
        // Soho street wide: cholera in the air, townsfolk hurrying, women nervous at
        // their doors — the street is the subject, people give it scale
        sohoCrowd(cam, t, f, out);
      } else if (f < DUG) {
        // Snow at the map table: the doctor marks every death on the map — the red
        // dots are world props appearing one by one from SNOWf. (S4b camera shoots
        // from the EAST, so Snow + assistant stand on the FAR side of the table.)
        out.places.push(person(cam, { i: 4065, o: SNOW_O, okey: "snow" }, MAPTABLE[0] - 1.7, D0, MAPTABLE[2] + 0.8, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 4065, [SNOW / FPS, MAP / FPS]), headTilt: 0.08 }, {}));
        blob(out, MAPTABLE[0] - 1.7, D0, MAPTABLE[2] + 0.8);
        out.places.push(person(cam, { i: 4066, o: WALKER(5), okey: "assistant" }, MAPTABLE[0] - 0.5, D0, MAPTABLE[2] - 1.2, { side: false, mirror: false },
          { mode: "stand", expr: "nervous", blink: lidAt(t, 4066, [MAP / FPS]) }, {}));
        blob(out, MAPTABLE[0] - 0.5, D0, MAPTABLE[2] - 1.2);
        out.places.push(person(cam, { i: 4067, o: WALKER(2), okey: "onlooker" }, MAPTABLE[0] + 1.0, D0, MAPTABLE[2] - 1.2, { side: false, mirror: false },
          { mode: "stand", expr: "nervous", blink: lidAt(t, 4067) }, {}));
        blob(out, MAPTABLE[0] + 1.0, D0, MAPTABLE[2] - 1.2);
      } else if (f < HANDLE) {
        // Snow WALKS FORWARD from house to house (no treadmill — feet stepping while
        // the body travels), a brewery man with a beer mug watches from the brewery
        const p = snowWalkAt(f), i = 4065;
        const mirror = cam.right.x < 0;
        out.places.push(person(cam, { i, o: SNOW_O, okey: "snow" }, p.x, D0, p.z, { side: p.moving, mirror },
          { mode: "stand", expr: "neutral", blink: lidAt(t, i, [PUMP / FPS]) },
          { mode: "march", phase: (t * 1.6) % 1, expr: "neutral", blink: lidAt(t, i, [PUMP / FPS]) }));
        blob(out, p.x, D0, p.z);
        out.places.push(person(cam, { i: 4068, o: BREWER_O, okey: "brewer" }, 66, D0, -54, { side: false, mirror: false },
          { mode: "stand", expr: "smile", blink: lidAt(t, 4068) }, {}));
        blob(out, 66, D0, -54);
        out.places.push(person(cam, { i: 4069, o: WALKER(1), okey: "sohowalk" }, 58, D0, -48, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 4069) }, {}));
        blob(out, 58, D0, -48);
      } else {
        // the pump close-up: the parish man takes the handle OFF at "handle"
        // (world prop), Snow watches, two townsfolk watch — all SERIOUS/concerned,
        // this is a cholera scene, nobody smiles (FIX ROUND: "relief" = happy eyes +
        // smileWide, so at f4100 Snow + the townsfolk were grinning broadly).
        // (S4d camera shoots from the EAST: Snow + parish man stand at the frame
        // edges, the pump is the subject — QA round 1 had Snow looming in front.)
        // FIX ROUND: the parish man was at (62.5,-51.5), ~35 deg off-axis = cut off
        // at the right frame edge; moved in to (61.8,-52.8) — but there he hid behind
        // the pink woman. FIX ROUND 2: moved to (62.6,-53.0), clear of her, whole in
        // frame (S4d fov is 44 now). The third townsfolk was at (63.5,-48.5), ~74 deg
        // off-axis = invisible/out of frame; removed.
        out.places.push(person(cam, { i: 4065, o: SNOW_O, okey: "snow" }, PUMP_POS[0] - 1.2, D0, PUMP_POS[2], { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 4065, [HANDLE / FPS]) }, {}));
        blob(out, PUMP_POS[0] - 1.2, D0, PUMP_POS[2]);
        out.places.push(person(cam, { i: 4070, o: PARISH_O, okey: "parish" }, PUMP_POS[0] + 2.6, D0, PUMP_POS[2] - 3.0, { side: false, mirror: false },
          { mode: "stand", expr: "stern", blink: lidAt(t, 4070, [SEPTEMBER / FPS, HANDLE / FPS]) }, {}));
        blob(out, PUMP_POS[0] + 2.6, D0, PUMP_POS[2] - 3.0);
        for (const [x, z, i] of [[58, -52.5, 4071], [62, -52.5, 4072]] as const) {
          out.places.push(person(cam, { i, o: WALKER(i % 4 + 1), okey: `pump${i}` }, x, D0, z, { side: false, mirror: false },
            { mode: "stand", expr: "nervous", blink: lidAt(t, i, [HANDLE / FPS]) }, {}));
          blob(out, x, D0, z);
        }
        handleSparkleFx(f, out);
      }
      break;
    case "deadpan":
      if (f < UNLUCKILY) {
        // "Luckily for London" — four MPs at the quay, relieved, smiling at last
        for (const [x, z, i] of [[-3, 6, 4080], [-1, 6.5, 4081], [1, 6, 4082], [3, 6.5, 4083]] as const) {
          mpAt(cam, t, f, out, x, z, "relief", i);
        }
      } else {
        // "Unluckily for the smell" — the record scratch: the same four MPs, the stink
        // wave hits them again, handkerchiefs back up
        for (const [x, z, i] of [[-3, 6, 4080], [-1, 6.5, 4081], [1, 6, 4082], [3, 6.5, 4083]] as const) {
          mpAt(cam, t, f, out, x, z, "shock", i, true);
        }
      }
      break;
    case "explain":
      if (f < ALARM) {
        // high angle over the Thames + the city: the river is the city's blood —
        // crowds on the quay, boats on the brown water, the palace behind
        quayCrowd(cam, t, f, out, EXPLAIN);
        out.places.push(person(cam, { i: 4041, o: FARADAY_O, okey: "faraday" }, 10, 0.35, 20, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 4041) }, {}));
        blob(out, 10, 0.35, 20);
      } else {
        // the stink was the alarm: MPs at the palace windows, handkerchiefs to noses
        for (const [x, z, i] of [[-6, -2, 4090], [-2, -2, 4091], [2, -2, 4092], [6, -2, 4093], [10, -2, 4094]] as const) {
          mpAt(cam, t, f, out, x, z, "shock", i, true, 0.25);
        }
      }
      break;
    case "consequence":
      if (f < TUNNELS) {
        // Bazalgette with his plans at the site, four navvies digging around him
        out.places.push(person(cam, { i: 4100, o: BAZALGETTE_O, okey: "bazalgette" }, -64, D0, -52, { side: false, mirror: false },
          { mode: "stand", expr: "stern", blink: lidAt(t, 4100, [BAZALGETTE / FPS]), headTilt: 0.06 }, {}));
        blob(out, -64, D0, -52);
        navvies(cam, t, f, out, [[-58, -53, 4101], [-66, -54, 4102], [-60, -57, 4103], [-56, -56, 4104]]);
      } else if (f < BRICKS) {
        // the tunnel cutaway: navvies laying bricks at the arch mouth stand at the
        // SIDES (the arch is the subject — QA round 1 had them blocking it),
        // Bazalgette watching — the arch grows brick by brick (world prop, brickU)
        navvies(cam, t, f, out, [[-63.5, -52.5, 4105], [-56.5, -52.5, 4106], [-64, -56, 4107]]);
        out.places.push(person(cam, { i: 4100, o: BAZALGETTE_O, okey: "bazalgette" }, -56, D0, -52, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 4100, [TUNNELS / FPS, EIGHTYTWO / FPS]) }, {}));
        blob(out, -56, D0, -52);
      } else {
        // Crossness pumping station: four workers + the engineer, steam rising
        // (world prop) — the biggest steam engines in the world
        navvies(cam, t, f, out, [[-76, -60, 4110], [-80, -60, 4111], [-74, -63, 4112], [-79, -63, 4113]]);
        out.places.push(person(cam, { i: 4100, o: BAZALGETTE_O, okey: "bazalgette" }, -77, D0, -59, { side: false, mirror: false },
          { mode: "stand", expr: "grin", blink: lidAt(t, 4100, [BRICKS / FPS, EMBANKMENT / FPS]) }, {}));
        blob(out, -77, D0, -59);
      }
      break;
    case "callback":
      if (f < WORKED) {
        // modern London in golden light: walkers on the embankment above the tunnel,
        // the clean blue river behind them
        for (let k = 0; k < 5; k++) {
          const u = smooth((f - (CALLBACK + k * 24)) / 420);
          const x = -14 + k * 4 + 20 * u, z = -74 + (k % 2) * 1.4, i = 4120 + k;
          const mirror = cam.right.x < 0;
          out.places.push(person(cam, { i, o: WALKER(k + 2), okey: `modern${k}` }, x, D0, z, { side: u < 0.98, mirror },
            { mode: "stand", expr: "smile", blink: lidAt(t, i) },
            { mode: "march", phase: (t * 1.4 + k * 0.31) % 1, expr: "smile", blink: lidAt(t, i) }));
          blob(out, x, D0, z);
        }
      } else {
        // "the sewers ... are still under your feet" — three modern walkers stroll
        // FORWARD along the embankment above the tunnel, the camera tracking with them
        for (let k = 0; k < 3; k++) {
          const p = modernWalkAt(f, k), i = 4125 + k;
          const mirror = cam.right.x < 0;
          out.places.push(person(cam, { i, o: WALKER(k + 3), okey: `walk${k}` }, p.x, D0, p.z, { side: p.moving, mirror },
            { mode: "stand", expr: "smile", blink: lidAt(t, i, [FEET / FPS, LATER / FPS]) },
            { mode: "march", phase: (t * 1.6 + k * 0.2) % 1, expr: "smile", blink: lidAt(t, i, [FEET / FPS, LATER / FPS]) }));
          blob(out, p.x, D0, p.z);
        }
      }
      break;
    default: break;
  }
  void FOG; void TRAP; void MAP; void CHOLERA; void SEPTEMBER; void EIGHTEEN; void EIGHTYTWO;
  void EMBANKMENT; void WORKED; void FEET; void LATER; void PARL; void BIGBEN; void RIVER;
  void CHAMBER; void SOHO; void MAPTABLE; void BREWERY; void SEWER; void TUNNEL;
  void CROSSNESS; void MODERN; void TUNNELPIT;
  return out;
};
export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
