// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for Railroad Sun Kink.
// Eli (young engineer, teal jacket + blue cap — like the reference), the rival boss
// (gold suit + black top hat), the rail crew (6 workers with hammers), the driver,
// the station crowd, and the newsboy with the readable newspaper.
// Cards live on the NOINK layer so the world ink pass never outlines their quads.
// Every crowd is 6-9 people, never one lonely figure (Kondo 1 Des 2026).
// KUALITAS REFERENSI — VIDEO ES PUTER + STANDAR VISUAL REL KERETA: characters are BIG
// in frame (medium/close-up dominant, 60-70% of frame height) — the cameras in
// story.ts sit close for that; the cast here keeps everyone whole and readable at
// those distances. Wajah besar, ekspresi JELAS (kaget/senyum/takut).
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, townsfolk, KID, fxNote, fxBurst, fxStars, fxShadow, fxContact,
  Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import {
  FPS, D0, SHOTS, smooth, clamp01, V3,
  HOOK_END, YEAR, FOUR, THREE_HURT, TWO_LOST,
  CHARLES, SPIRIT, TAKEOFF, ROLL, WIRES, CROWD500,
  OCEAN, STORM, SLEEP, RADIO, PERISCOPE, WINDOW, RAIN_FACE, GHOST,
  LUCKILY, UNLUCKILY, COAST, SHORE, LIGHTS_PARIS, BOURGET, HUNDRED,
  NIGHT21, LAND, MILES, ALONE, SINCE,
  lindberghAt, planeAt, ghostAt,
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
/** Charles Lindbergh, 25, airmail pilot: brown leather jacket, dark trousers,
 *  leather aviator cap (cap + dark brown), blond hair, white scarf-era look.
 *  The toon rig has no scarf/helmet, so the cap + leather jacket carry him. */
const LINDBERGH_O: Outfit = { jacket: "#6a4a2a", pants: "#3b3f52", boots: "#2a2018", hat: "cap", cap: "#4a3220", hair: "#d8b25e", skin: "#ffe2c2" };
/** Lindbergh exhausted after 33 hours without sleep: same outfit, paler skin */
const LINDBERGH_TIRED_O: Outfit = { ...LINDBERGH_O, skin: "#f0d0b0" };
/** Raymond Orteig, the New York hotel owner: gold suit + black top hat */
const ORTEIG_O: Outfit = { jacket: "#d8a92c", pants: "#3b3f52", boots: "#2a2a30", hat: "tophat", hair: "#8a8a8a", skin: "#ffe2c2" };
/** the Roosevelt ground crew + the crowds: townsfolk in varied outfits */
const WORKER = (v: number) => townsfolk(v);

/** the Roosevelt crowd: 14 people in two rows along the runway (z 10..16) */
const ROOSEVELT_CROWD: [number, number][] = [
  [-40, 10], [-32, 12], [-24, 10], [-16, 12], [-8, 10], [0, 12], [8, 10],
  [-36, 15], [-28, 14], [-20, 15], [-12, 14], [-4, 15], [4, 14], [12, 15],
];
/** the crowd at the runway end, by the telephone wires (S4b): 6 people */
const WIRES_CROWD: [number, number][] = [[78, 9], [82, 11], [86, 9], [80, 13], [84, 14], [88, 12]];
/** the Le Bourget crowd: 24 people in rows — SANGAT BANYAK, never one lonely figure */
const BOURGET_CROWD: [number, number][] = [
  [436, -14], [440, -10], [444, -14], [448, -10], [452, -14], [456, -10], [460, -14], [464, -10],
  [438, -4], [442, 0], [446, -4], [450, 0], [454, -4], [458, 0], [462, -4], [466, 0],
  [440, 10], [444, 14], [448, 10], [452, 14], [456, 10], [460, 14], [464, 10], [468, 14],
];
/** the ground crew: 4 mechanics by the hangars / the parked plane */
const CREW_POS: [number, number][] = [[-20, -6], [-16, 4], [-4, -5], [-2, 5]];

/** Lindbergh, wherever he is. In the cockpit his card stands with its feet at
 *  the cockpit rim (lindberghAt y) so his head and shoulders read above the
 *  fuselage — like the driver in the loco cab window (railroad). Lifted on
 *  shoulders at the end: feet at shoulder height (+1.6 m), arms up. */
const lindbergh = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, headTilt = 0, wave = 0, tired = false) => {
  const swaps = [HOOK_END / FPS, SPIRIT / FPS, WIRES / FPS, STORM / FPS, SLEEP / FPS, GHOST / FPS, LUCKILY / FPS, UNLUCKILY / FPS, LAND / FPS, ALONE / FPS];
  const at = lindberghAt(f);
  const y = at.y + (at.lifted ? 1.6 : 0);
  const o = tired ? LINDBERGH_TIRED_O : LINDBERGH_O;
  const okey = tired ? "lindTired" : "lind";
  out.places.push(person(cam, { i: 2600, o, okey }, at.x, y, at.z, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, 2600, swaps), headTilt, wave }, {}));
  blob(out, at.x, y, at.z);
};
/** one onlooker, front-facing */
const onlooker = (cam: CamInfo, t: number, f: number, out: Stage, k: number, x: number, z: number, expr: Expr, wave = 0) => {
  const i = 2610 + k;
  out.places.push(person(cam, { i, o: WORKER(10 + k), okey: `crowd${k}` }, x, 0, z, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, i, [LAND / FPS, ALONE / FPS]), wave }, {}));
  blob(out, x, 0, z);
};
/** the whole Roosevelt crowd at once */
const rooseveltCrowd = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, wave = 0) => {
  ROOSEVELT_CROWD.forEach(([x, z], k) => onlooker(cam, t, f, out, k, x, z, expr, wave));
};
/** the Le Bourget crowd at once — the huge welcome */
const bourgetCrowd = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, wave = 0) => {
  BOURGET_CROWD.forEach(([x, z], k) => onlooker(cam, t, f, out, 40 + k, x, z, expr, wave));
};
/** Orteig beside the prize board, front-facing */
const orteig = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, wave = 0) => {
  const swaps = [YEAR / FPS, FOUR / FPS, CHARLES / FPS];
  out.places.push(person(cam, { i: 2650, o: ORTEIG_O, okey: "orteig" }, -17, 0, 7.5, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, 2650, swaps), wave }, {}));
  blob(out, -17, 0, 7.5);
};
/** one ground-crew mechanic, standing with a hammer prop */
const mechanic = (cam: CamInfo, t: number, f: number, out: Stage, k: number, x: number, z: number, expr: Expr) => {
  const i = 2660 + k;
  out.places.push(person(cam, { i, o: WORKER(k), okey: `mech${k}` }, x, 0, z, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, i, [TAKEOFF / FPS]), prop: ["hammer", 0] }, {}));
  blob(out, x, 0, z);
};
const crew = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr) => {
  CREW_POS.forEach(([x, z], k) => mechanic(cam, t, f, out, k, x, z, expr));
};
/** the ghost in the cockpit: a faint pale sheet-figure behind Lindbergh, brief
 *  (GHOST..LUCKILY) and never overdone — drawn pale so it reads as a hallucination. */
const ghostFx = (f: number, out: Stage, x: number, y: number, z: number) => {
  const g = ghostAt(f);
  if (g <= 0.01) return;
  out.fx.push({
    key: `ghost${Math.round(g * 20)}`, cw: 300, ch: 400,
    draw: (p) => {
      p.ell(150, 150, 70, 95, "#eef1f8", 4);
      p.poly([[80, 200], [110, 260], [140, 210], [170, 265], [200, 205], [220, 240], [220, 190]], "#eef1f8", 4);
      p.ell(128, 140, 12, 16, "#2a2a30", 0);
      p.ell(172, 140, 12, 16, "#2a2a30", 0);
    },
    x, y, z, w: 1.1, h: 1.5, soft: true,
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
      // S1a: Lindbergh's tired face BIG in the dark cockpit; S1b: the plane small
      // over the black ocean — he stays in the cockpit, small in frame
      lindbergh(cam, t, f, out, "dazed", -0.08, 0, true);
      break;
    case "setting": {
      // Roosevelt Field: Orteig by the $25,000 board, the mechanics by the plane,
      // the crowd — faces turn grave as the dead are counted (FOUR -> nervous,
      // TWO_LOST -> shock)
      const expr: Expr = f < FOUR ? "neutral" : f < TWO_LOST ? "nervous" : "shock";
      orteig(cam, t, f, out, f < FOUR ? "grin" : "stern");
      crew(cam, t, f, out, "neutral");
      rooseveltCrowd(cam, t, f, out, expr);
      break;
    }
    case "action":
      if (f < 540) {
        // S3a: Lindbergh beside the plane, pointing at the map — the crazy plan
        lindbergh(cam, t, f, out, f >= SPIRIT ? "grin" : "stern", 0, 1);
        crew(cam, t, f, out, "neutral");
        rooseveltCrowd(cam, t, f, out, "neutral");
      } else {
        // S3b: he climbs into the cockpit and waves goodbye; the crowd cheers
        lindbergh(cam, t, f, out, "grin", 0, 1);
        crew(cam, t, f, out, "laugh");
        rooseveltCrowd(cam, t, f, out, "laugh", 1);
      }
      break;
    case "takeoff": {
      // S4a: tracking the roll — Lindbergh in the cockpit, grin turning to grit;
      // S4b: the runway-end crowd gasps as the plane passes under the wires
      lindbergh(cam, t, f, out, f >= WIRES ? "shock" : "grin");
      const expr: Expr = f >= WIRES ? "shock" : f >= ROLL ? "nervous" : "neutral";
      WIRES_CROWD.forEach(([x, z], k) => onlooker(cam, t, f, out, 30 + k, x, z, expr));
      rooseveltCrowd(cam, t, f, out, f >= CROWD500 ? "shock" : "neutral");
      break;
    }
    case "ocean": {
      // S5: Lindbergh alone in the dark cockpit — fog, storm, sleep, periscope,
      // rain on his face, then the ghost. No crowd: the ocean is empty.
      let expr: Expr = "neutral";
      if (f >= STORM) expr = "nervous";
      if (f >= SLEEP) expr = "dazed";
      if (f >= RADIO) expr = "stern"; // checking the periscope, all business
      if (f >= WINDOW) expr = "dazed"; // rain slapping his face to stay awake
      if (f >= GHOST) expr = "shock";
      lindbergh(cam, t, f, out, expr, f >= PERISCOPE && f < WINDOW ? 0.25 : f >= WINDOW ? -0.15 : 0, 0, true);
      const at = lindberghAt(f);
      ghostFx(f, out, at.x + 0.4, at.y + 1.2, at.z - 0.8);
      break;
    }
    case "dawn":
      // S6: relief at the breaking fog — then worry: the fuel is almost gone
      lindbergh(cam, t, f, out, f >= UNLUCKILY ? "nervous" : "relief", 0, 0, true);
      break;
    case "paris":
      // S7: Lindbergh waves at the crowd below; Le Bourget is PACKED and cheering
      lindbergh(cam, t, f, out, "grin", 0, f >= BOURGET ? 1 : 0);
      bourgetCrowd(cam, t, f, out, "laugh", 1);
      break;
    case "landing":
      if (f < SINCE) {
        // S8a: touchdown + roll — the crowd surges and cheers
        lindbergh(cam, t, f, out, f >= LAND ? "grin" : "stern");
        bourgetCrowd(cam, t, f, out, "laugh", 1);
      } else {
        // S8b: the crowd lifts Lindbergh on their shoulders — arms up, laughing
        lindbergh(cam, t, f, out, "laugh", 0, 1);
        bourgetCrowd(cam, t, f, out, "laugh", 1);
      }
      break;
    default: break;
  }
  void HOOK_END; void YEAR; void THREE_HURT;
  void CHARLES; void TAKEOFF; void CROWD500;
  void OCEAN; void RAIN_FACE;
  void LUCKILY; void COAST; void SHORE; void LIGHTS_PARIS; void HUNDRED;
  void NIGHT21; void MILES; void SINCE;
  void planeAt;
  void viewOf; void fxNote; void KID; void D0;
  return out;
};
export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
