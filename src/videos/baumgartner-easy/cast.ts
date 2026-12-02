// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for Felix Baumgartner 2012.
// Felix in the WHITE PRESSURE SUIT (his real outfit) with a white helmet, his mentor
// Joe Kittinger (navy jacket, grey hair) at mission control, the Red Bull Stratos crew,
// and MANY spectators at the Roswell launch site + at the landing. Cards live on the
// NOINK layer so the world ink pass never outlines their quads. Every crowd is 4-6
// people, never one lonely figure (Kondo 1 Des 2026) — except the deliberate solitude
// beats: Felix alone on the capsule step in the S1a hook close-up (he IS the subject,
// the money shot) and the clean jars cutaway (S6a, no people at all — like the es
// puter cutaway in the reference video).
// KUALITAS REFERENSI — VIDEO ES PUTER: characters are BIG in frame (medium/close-up
// dominant, 60-70% of frame height) — the cameras in story.ts sit close for that; the
// cast here keeps everyone whole and readable at those distances.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, fxShadow, fxContact, fxPuff,
  Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import {
  FPS, D0, SHOTS, smooth, clamp01, felixPos, felixPose, spinRoll,
  BULLET, THAT, BALLOON, CAPSULEW, INSIDE, CHECKLIST, NOTHING, SALUTED, JUMPED, FELL, MACH, SOUND2,
  SPUN, LUCKILY, VISOR, SPEED, SO, HONEY, AIRW, BACK, AFTER, PARACHUTE, FEET,
  RECORDS, FORGOT, ENDCARD_AT, HOME,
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
const person = (cam: CamInfo, who: Who, x: number, y: number, z: number, view: { side: boolean; mirror: boolean }, fo: FrontOpts, so: SideOpts, scale = 1, roll = 0): Place & { tierKey: string } => {
  const d = cam.pos.distanceTo(tmp.set(x, y + 1.2, z)) / scale;
  const [w, h, k] = tier(d);
  const mirror = view.side && view.mirror, light = light2D(cam, mirror), seed = seedOf(who.i);
  const f2: FrontOpts = { ...fo, light, seed }, s2: SideOpts = { ...so, light, seed };
  const key = view.side ? `S|${who.okey}|${fkey(s2)}` : `F|${who.okey}|${fkey(f2)}`;
  return {
    key, x, y, z, scale, mirror, roll, tierKey: `${w}`,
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
/** Felix Baumgartner — WHITE PRESSURE SUIT, his real outfit: white suit, white
 *  helmet (white cap), pale skin. The helmet is the cap; the suit is all white. */
const FELIX: Outfit = { jacket: "#f4f1ea", pants: "#f4f1ea", boots: "#e8e4da", hat: "cap", cap: "#f4f1ea", hair: "#2a1a12", skin: "#f0c8a0" };
/** Joe Kittinger — the mentor: navy jacket, grey hair, older face */
const KITTINGER: Outfit = { jacket: "#1f2a5a", pants: "#3b3f52", boots: "#2a201a", hat: "hair", hair: "#b8b8b8", skin: "#e8b88a" };
/** the Stratos crew: mission-control shirts, varied */
const CREW_A: Outfit = { jacket: "#2f5f6a", pants: "#3d4440", boots: "#2a201a", hat: "cap", cap: "#c8323a", hair: "#2a2a2a", skin: "#e8b88a" };
const CREW_B: Outfit = { jacket: "#e8e4da", pants: "#3d4440", boots: "#2a201a", hat: "cap", cap: "#2f5f6a", hair: "#1a1a1a", skin: "#f0c8a0" };
const CREW_C: Outfit = { jacket: "#3b5b9a", pants: "#3b3f52", boots: "#2a201a", hat: "hair", hair: "#5a3b2a", skin: "#a06a42" };
/** Roswell spectators: warm bright colours, varied */
const CROWD_A: Outfit = { jacket: "#e2453c", pants: "#2f5f6a", boots: "#3a2a1a", hat: "cap", cap: "#ffc72c", hair: "#1a1a1a", skin: "#e8b88a" };
const CROWD_B: Outfit = { jacket: "#2f7a3a", pants: "#f4f1ea", boots: "#3a2a1a", hat: "hair", hair: "#5a3b2a", skin: "#a06a42" };
const CROWD_C: Outfit = { jacket: "#ffc72c", pants: "#3b4a6b", boots: "#3a2a1a", hat: "cap", cap: "#e2453c", hair: "#1a1a1a", skin: "#f0c8a0" };
const CROWD_D: Outfit = { jacket: "#7a4a9a", pants: "#2f5f6a", boots: "#3a2a1a", hat: "hair", hair: "#2a2a2a", skin: "#8a5a3b" };
const CROWD_E: Outfit = { jacket: "#f08a2c", pants: "#3b3f52", boots: "#3a2a1a", hat: "cap", cap: "#2f7a3a", hair: "#3a2a1a", skin: "#e8b88a" };
const KID_A: Outfit = { jacket: "#f08a2c", pants: "#3b5b9a", boots: "#f4f1ea", hat: "cap", cap: "#2f7a3a", build: "kid", hair: "#1a1a1a", skin: "#e8b88a" };

/** Felix in the sky (position + pose + roll from story.ts). No blob — he is in the air.
 *  During the spin window he uses mode "fall" + the card roll (a full tumble);
 *  otherwise mode "stand". The salute on the step is wave=1. */
const felixSky = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, wave?: number) => {
  const w = felixPos(f);
  const pose = felixPose(f);
  const spinning = f >= SPUN && f < SPUN + 90;
  const mode = spinning ? "fall" : pose === "fall" ? "stand" : pose;
  out.places.push(person(cam, { i: 3000, o: FELIX, okey: "felix" }, w.x, w.y, w.z, { side: false, mirror: false },
    { mode, expr, blink: lidAt(t, 3000, [BULLET / FPS, JUMPED / FPS, HOME / FPS]), wave, headTilt: f >= FORGOT ? -0.1 : 0 },
    { mode: "march", phase: (t * 1.6) % 1, expr, blink: lidAt(t, 3000) }, 1, w.roll));
};

/** Felix + Kittinger WALK FORWARD toward the capsule on the launch pad (S2a/S2b).
 *  Walk cycle + forward travel, never in place. From (-6,18) to (-2,2) between
 *  THAT (434f) and CAPSULEW (567f). */
const felixWalk = (f: number) => {
  const u = smooth((f - THAT) / (CAPSULEW - THAT));
  return { x: -6 + 4 * u, z: 18 - 16 * u, moving: u > 0.02 && u < 0.98 };
};
const walkCrew = (cam: CamInfo, t: number, f: number, out: Stage) => {
  const w = felixWalk(f);
  const crew: [Outfit, string, number, number, number][] = [
    [FELIX, "felixwalk", 3000, 0, 0],
    [KITTINGER, "kittwalk", 3001, -1.6, 1.2],
    [CREW_A, "crewwalk", 3002, 1.6, -1.2],
  ];
  for (const [o, key, i, ox, oz] of crew) {
    const x = w.x + ox, z = w.z + oz;
    const mirror = (0 * cam.right.x + -1 * cam.right.z) < 0; // walking -z
    out.places.push(person(cam, { i, o, okey: key }, x, D0, z, { side: w.moving, mirror },
      { mode: "stand", expr: "neutral", blink: lidAt(t, i) },
      { mode: "march", phase: (t * 1.6 + i * 0.2) % 1, expr: "neutral", blink: lidAt(t, i) }));
    blob(out, x, D0, z);
  }
};

/** mission control: Kittinger + 4 crew at the consoles (z=6), facing the camera.
 *  A TIGHT group (x -3.5..3.5, z 7.5..8.5) so everyone fits the narrow 9:16 frame. */
const missionControl = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, pointAt: number) => {
  const crew: [number, number, number, Outfit, string, Expr][] = [
    [0, 7.5, 3010, KITTINGER, "kittinger", expr],
    [-1.8, 8.2, 3011, CREW_A, "crew1", expr === "shock" ? "shock" : "neutral"],
    [1.8, 8.2, 3012, CREW_B, "crew2", expr === "shock" ? "nervous" : "smile"],
    [-3.4, 8.6, 3013, CREW_C, "crew3", expr === "shock" ? "shock" : "neutral"],
    [3.4, 8.6, 3014, CREW_A, "crew4", expr === "shock" ? "nervous" : "smile"],
  ];
  crew.forEach(([x, z, i, o, key, e], k) => {
    out.places.push(person(cam, { i, o, okey: key }, x, D0, z, { side: false, mirror: false },
      { mode: "stand", expr: e, blink: lidAt(t, i, [pointAt / FPS]), headTilt: -0.06, wave: k === 2 && f >= pointAt - 2 ? 1 : undefined }, {}));
    blob(out, x, D0, z);
  });
};

/** the launch-site spectators, staring UP at the balloon. A TIGHT wedge
 *  (x -4..4, z 14..20) — the 9:16 frame is narrow, so a spread-out crowd falls
 *  out of frame. The main person is closest, big in frame. */
const launchCrowd = (cam: CamInfo, t: number, f: number, out: Stage, pointAt: number) => {
  const crowd: [number, number, number, Outfit, string, Expr][] = [
    [0, 14, 3022, CROWD_C, "spec3", "shock"],
    [-1.5, 16, 3020, CROWD_A, "spec1", "shock"],
    [1.5, 16, 3024, CROWD_E, "spec5", "nervous"],
    [-3.5, 18, 3021, CROWD_B, "spec2", "nervous"],
    [3.5, 18, 3023, CROWD_D, "spec4", "shock"],
    [-2.5, 20, 3025, KID_A, "speckid", "shock"],
  ];
  crowd.forEach(([x, z, i, o, key, expr], k) => {
    out.places.push(person(cam, { i, o, okey: key }, x, D0, z, { side: false, mirror: false },
      { mode: "stand", expr, blink: lidAt(t, i, [pointAt / FPS]), headTilt: -0.1, wave: k === 2 && f >= pointAt - 2 ? 1 : undefined }, {}));
    blob(out, x, D0, z);
  });
};

/** the landing crowd RUNS toward Felix: from z=-2 to z=-10 between AFTER and
 *  FEET (march + forward travel, never in place), then cheers around him. */
const landingCrowd = (cam: CamInfo, t: number, f: number, out: Stage) => {
  const u = smooth((f - AFTER) / (FEET - AFTER));
  const moving = u > 0.02 && u < 0.98;
  const crowd: [number, number, number, Outfit, string][] = [
    [-2.5, 3020, 0, CROWD_A, "land1"],
    [2.5, 3021, 0, CROWD_B, "land2"],
    [-4.5, 3022, 0, CROWD_C, "land3"],
    [4.5, 3023, 0, CROWD_D, "land4"],
    [0, 3024, 0, KITTINGER, "landkitt"],
    [-1.5, 3025, 0, KID_A, "landkid"],
  ];
  crowd.forEach(([x, i, _z, o, key]) => {
    const z = -2 - 8 * u;
    const mirror = cam.right.x < 0;
    out.places.push(person(cam, { i, o, okey: key }, x, D0, z, { side: moving, mirror },
      { mode: "stand", expr: moving ? "neutral" : "grin", blink: lidAt(t, i, [FEET / FPS]), wave: !moving && f >= FEET - 2 ? 1 : undefined },
      { mode: "march", phase: (t * 1.6 + i * 0.2) % 1, expr: "neutral", blink: lidAt(t, i) }));
    blob(out, x, D0, z);
  });
  void 0;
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
      if (f < 60) {
        // S1a: the money shot — Felix ALONE on the capsule step from frame 0,
        // white suit, black sky, blue Earth curve below. He IS the subject.
        felixSky(cam, t, f, out, f >= BULLET - 2 ? "smile" : "neutral");
      } else if (f < 150) {
        // S1b: mission control, shocked faces watching the screens
        missionControl(cam, t, f, out, "shock", BULLET);
      } else {
        // S1c: the wide — balloon + capsule + Earth curve, Felix on the step
        felixSky(cam, t, f, out, "smile");
        launchCrowd(cam, t, f, out, BULLET);
      }
      break;
    case "setting":
      if (f < CAPSULEW) {
        // S2a: the launch site wide — Felix + Kittinger + crew WALK FORWARD
        // toward the capsule, spectators staring up at the balloon
        walkCrew(cam, t, f, out);
        launchCrowd(cam, t, f, out, BALLOON);
      } else {
        // S2b: Felix looks up at the balloon, pointing — the balloon rises behind him
        out.places.push(person(cam, { i: 3000, o: FELIX, okey: "felix" }, 0, D0, 4, { side: false, mirror: false },
          { mode: "stand", expr: "smile", blink: lidAt(t, 3000, [CAPSULEW / FPS]), headTilt: -0.1, wave: f >= CAPSULEW - 2 ? 1 : undefined }, {}));
        blob(out, 0, D0, 4);
        out.places.push(person(cam, { i: 3001, o: KITTINGER, okey: "kittinger" }, -0.6, D0, 5.2, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 3001) }, {}));
        blob(out, -0.6, D0, 5.2);
        out.places.push(person(cam, { i: 3002, o: CREW_A, okey: "crew" }, 0.6, D0, 5.2, { side: false, mirror: false },
          { mode: "stand", expr: "smile", blink: lidAt(t, 3002) }, {}));
        blob(out, 0.6, D0, 5.2);
      }
      break;
    case "action":
      if (f < CHECKLIST) {
        // S3a: the ascent — the capsule rises (world.ts); on the ground the
        // spectators watch it go, pointing up
        launchCrowd(cam, t, f, out, INSIDE);
      } else if (f < NOTHING) {
        // S3b: mission control — Kittinger talks Felix through the checklist
        missionControl(cam, t, f, out, "neutral", CHECKLIST);
      } else {
        // S3c: Felix on the step at altitude — he salutes, then jumps
        felixSky(cam, t, f, out, "smile", f >= SALUTED - 2 ? 1 : undefined);
      }
      break;
    case "snap":
      if (f < 1373) {
        // S4a: Felix falls — the tracking camera follows him down
        felixSky(cam, t, f, out, f >= FELL - 2 ? "shock" : "neutral");
      } else if (f < 1456) {
        // S4b: supersonic — Felix falling fast, grinning through it
        felixSky(cam, t, f, out, "grin");
      } else {
        // S4c: the spin — Felix tumbles head over heels over the Earth
        felixSky(cam, t, f, out, "dazed");
      }
      break;
    case "deadpan":
      if (f < SPEED) {
        // S5a: steady again — Felix falling, relieved; the fogged visor is a
        // soft white puff over his face from VISOR onward. The S5a/S5b split
        // is at SPEED (1733), NOT at UNLUCKILY (1631): VISOR (1654) is AFTER
        // UNLUCKILY, so splitting at UNLUCKILY made the fog unreachable dead
        // code (QA, Video 36) — the fog never appeared on screen. The puff
        // canvas is 300x300 like every other fxPuff caller (QA, Video 36):
        // fxPuff draws around (150,180), so the old 128x128 canvas was
        // entirely off-canvas and the fog drew NOTHING.
        felixSky(cam, t, f, out, "relief");
        if (f >= VISOR - 2) {
          const w = felixPos(f);
          // Puff centre sits ~0.07 m ABOVE the quad centre (the fx texture is
          // vertically flipped), so y = w.y + 1.46 puts the cloud ON the face
          // (face centre ~w.y + 1.54); t = 0.35 makes it a dense haze, not
          // separate bubbles. The old y (+1.85) floated the fog above his helmet.
          out.fx.push({ key: "fog|visor", cw: 300, ch: 300, draw: (p) => fxPuff(p, 0.35), x: w.x, y: w.y + 1.46, z: w.z + 0.3,
            w: 0.8, h: 0.8, soft: true });
        }
      } else {
        // S5b: mission control, relieved — the visor fogged but he is steady
        missionControl(cam, t, f, out, "relief", SPEED);
      }
      break;
    case "explain":
      if (f < BACK) {
        // S6a: THE CUTAWAY — the two jars on the table (world.ts). Deliberately
        // NO people in frame (like the es puter cutaway). The split is at BACK
        // (2090), NOT at AIRW (2001): the honey stone sinks over f1973-2093
        // and the air stone drops over f2001-2019, so cutting at 2001 hid
        // the air stone's drop and 87% of the honey stone's sink off-camera
        // (QA, Video 36) — the cutaway never showed its point.
      } else {
        // S6b: Felix descending slowly in blue sky — thick air holding him back
        felixSky(cam, t, f, out, "smile");
      }
      break;
    case "consequence":
      if (f < FEET) {
        // S7a: the landing — Felix under the canopy, the crowd RUNS toward him
        felixSky(cam, t, f, out, "smile");
        landingCrowd(cam, t, f, out);
      } else {
        // S7b: Felix kneeling on the desert, the crowd cheering around him
        felixSky(cam, t, f, out, "grin", f >= RECORDS - 2 ? 1 : undefined);
        const crowd: [number, number, number, Outfit, string][] = [
          [-2.5, -10, 3020, CROWD_A, "land1"],
          [2.5, -10, 3021, CROWD_B, "land2"],
          [-4.5, -9, 3022, CROWD_C, "land3"],
          [4.5, -9, 3023, CROWD_D, "land4"],
          [0, -8.5, 3024, KITTINGER, "landkitt"],
        ];
        crowd.forEach(([x, z, i, o, key]) => {
          out.places.push(person(cam, { i, o, okey: key }, x, D0, z, { side: false, mirror: false },
            { mode: "stand", expr: "grin", blink: lidAt(t, i, [FEET / FPS]), wave: f >= RECORDS - 2 ? 1 : undefined }, {}));
          blob(out, x, D0, z);
        });
      }
      break;
    case "callback":
      if (f < ENDCARD_AT) {
        // S8a: golden hour — Felix standing on the desert, looking up at the
        // sky where he came from; the crowd watches with him
        felixSky(cam, t, f, out, "smile");
        const crowd: [number, number, number, Outfit, string][] = [
          [-3, -8, 3020, CROWD_A, "cb1"],
          [3, -8, 3021, CROWD_B, "cb2"],
          [-5, -6, 3022, CROWD_C, "cb3"],
          [5, -6, 3023, CROWD_D, "cb4"],
        ];
        crowd.forEach(([x, z, i, o, key]) => {
          out.places.push(person(cam, { i, o, okey: key }, x, D0, z, { side: false, mirror: false },
            { mode: "stand", expr: "smile", blink: lidAt(t, i, [FORGOT / FPS]), headTilt: -0.08 }, {}));
          blob(out, x, D0, z);
        });
      } else {
        // S8b: the close-up — Felix on the desert at sunset, grinning, waving
        // as the last words land. The END CARD (Subscribe / Like / Share) floats
        // over the last 5 s as an HTML overlay in BaumgartnerEasy.tsx.
        felixSky(cam, t, f, out, "grin", f >= HOME - 2 ? 1 : undefined);
      }
      break;
    default: break;
  }
  return out;
};
export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
