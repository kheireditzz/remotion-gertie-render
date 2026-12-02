// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for Philippe Petit 1974.
// Petit in BLACK (his real outfit), his friends in 1970s disguises (worker hard hat,
// journalist, architect suit), NYPD police in navy, MANY New Yorkers below looking up,
// and kids in Central Park. Cards live on the NOINK layer so the world ink pass never
// outlines their quads. Every crowd is 4-6 people, never one lonely figure (Kondo 1 Des 2026)
// — except the deliberate solitude beats: Petit alone on the wire in the S1a hook close-up
// (he IS the subject, the money shot) and the clean wire cutaway (S6, no people at all —
// like the es puter cutaway in the reference video).
// KUALITAS REFERENSI — VIDEO ES PUTER: characters are BIG in frame (medium/close-up
// dominant, 60-70% of frame height) — the cameras in story.ts sit close for that; the
// cast here keeps everyone whole and readable at those distances.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, fxShadow, fxContact,
  Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import {
  FPS, D0, SHOTS, smooth, clamp01, petitWire, petitPose, LOW_WIRE_Y,
  WIRE, STEPPED, DANCE, ON, DISGUISE, HUNDRED, LUCKILY, POLICE, UNLUCKILY, ARRESTED,
  CENTRAL, HAPPILY, FAMOUS, ENDCARD_AT,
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
/** Philippe Petit — BLACK, his real outfit: black shirt, black tights, black shoes,
 *  long dark hair (no hat), pale skin. The pole is a 3D cylinder in world.ts. */
const PETIT: Outfit = { jacket: "#1a1a1a", pants: "#1a1a1a", boots: "#111111", hat: "hair", hair: "#2a1a12", skin: "#f0c8a0" };
/** the friends in disguise: construction worker (yellow hard hat), journalist
 *  (tweed jacket), architect (dark suit) */
const WORKER: Outfit = { jacket: "#2f5f6a", pants: "#3d4440", boots: "#2a201a", hat: "cap", cap: "#ffc72c", hair: "#2a2a2a", skin: "#e8b88a" };
const JOURNALIST: Outfit = { jacket: "#7a4a2c", pants: "#3d4440", boots: "#2a201a", hat: "cap", cap: "#3d4440", hair: "#1a1a1a", skin: "#f0c8a0" };
const ARCHITECT: Outfit = { jacket: "#2f3a4a", pants: "#2f3a4a", boots: "#2a201a", hat: "cap", cap: "#2f3a4a", hair: "#3a2a1a", skin: "#e8b88a" };
/** NYPD police: navy uniforms, dark caps */
const POLICE_O: Outfit = { jacket: "#1f2a5a", pants: "#1f2a5a", boots: "#111111", hat: "cap", cap: "#1f2a5a", hair: "#1a1a1a", skin: "#e8b88a" };
const POLICE_B: Outfit = { jacket: "#1f2a5a", pants: "#1f2a5a", boots: "#111111", hat: "cap", cap: "#1f2a5a", hair: "#2a2a2a", skin: "#8a5a3b" };
/** 1970s New Yorkers: warm bright colours, varied */
const CROWD_A: Outfit = { jacket: "#e2453c", pants: "#2f5f6a", boots: "#3a2a1a", hat: "cap", cap: "#ffc72c", hair: "#1a1a1a", skin: "#e8b88a" };
const CROWD_B: Outfit = { jacket: "#2f7a3a", pants: "#f4f1ea", boots: "#3a2a1a", hat: "hair", hair: "#5a3b2a", skin: "#a06a42" };
const CROWD_C: Outfit = { jacket: "#ffc72c", pants: "#3b4a6b", boots: "#3a2a1a", hat: "cap", cap: "#e2453c", hair: "#1a1a1a", skin: "#f0c8a0" };
const CROWD_D: Outfit = { jacket: "#7a4a9a", pants: "#2f5f6a", boots: "#3a2a1a", hat: "hair", hair: "#2a2a2a", skin: "#8a5a3b" };
const CROWD_E: Outfit = { jacket: "#f08a2c", pants: "#3b3f52", boots: "#3a2a1a", hat: "cap", cap: "#2f7a3a", hair: "#3a2a1a", skin: "#e8b88a" };
const KID_A: Outfit = { jacket: "#f08a2c", pants: "#3b5b9a", boots: "#f4f1ea", hat: "cap", cap: "#2f7a3a", build: "kid", hair: "#1a1a1a", skin: "#e8b88a" };
const KID_B: Outfit = { jacket: "#e2453c", pants: "#2f5f6a", boots: "#f4f1ea", hat: "cap", cap: "#ffc72c", build: "kid", hair: "#5a3b2a", skin: "#a06a42" };
const KID_C: Outfit = { jacket: "#2f7a3a", pants: "#f4f1ea", boots: "#f4f1ea", hat: "cap", cap: "#e2453c", build: "kid", hair: "#1a1a1a", skin: "#f0c8a0" };

/** Petit ON the high wire (position + pose from story.ts). No blob — he is in the air.
 *  LYING DOWN ("fall"): the front-view sprite cannot lie flat by itself, so the whole
 *  sprite is ROLLED 90 deg on screen (roll = +PI/2, head to screen-left along the wire)
 *  and the feet pivot is shifted +1.08 m so the lying body stays centred on w.x. */
const petitOnWire = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, wave?: number) => {
  const w = petitWire(f);
  const pose = petitPose(f);
  const dx = petitWire(f + 1).x - w.x;
  const mirror = dx * cam.right.x < 0;
  const lying = pose === "fall";
  out.places.push(person(cam, { i: 3000, o: PETIT, okey: "petit" }, lying ? w.x + 1.08 : w.x, lying ? w.y + 0.2 : w.y, -20, { side: pose === "march", mirror },
    { mode: pose, expr, blink: lidAt(t, 3000, [WIRE / FPS, STEPPED / FPS, DANCE / FPS]), wave },
    { mode: "march", phase: (t * 1.6) % 1, expr, blink: lidAt(t, 3000) }, 1, lying ? Math.PI / 2 : 0));
};

/** Petit + 2 friends WALK FORWARD into the plaza in disguise (S2a). Walk cycle +
 *  forward travel, never in place. From (-6,18) to (-2,4) between ON (383f) and
 *  DISGUISE (589f). */
const petitWalk = (f: number) => {
  const u = smooth((f - ON) / (DISGUISE - ON));
  return { x: -6 + 4 * u, z: 18 - 14 * u, moving: u > 0.02 && u < 0.98 };
};
const disguiseCrew = (cam: CamInfo, t: number, f: number, out: Stage) => {
  const w = petitWalk(f);
  const crew: [Outfit, string, number, number, number][] = [
    [PETIT, "petitwalk", 3000, 0, 0],
    [WORKER, "workerwalk", 3001, -1.6, 1.2],
    [ARCHITECT, "archwalk", 3002, 1.6, -1.2],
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

/** the street crowd below, staring UP at the wire. A TIGHT wedge (x -2..2, z 3..8.5)
 *  — the 9:16 frame is narrow, so a spread-out crowd falls out of frame (the f100
 *  still showed only one small person). The main person is closest, big in frame. */
const streetCrowd = (cam: CamInfo, t: number, f: number, out: Stage, pointAt: number, happy = false) => {
  const crowd: [number, number, number, Outfit, string, Expr][] = [
    [0, 3, 3012, CROWD_C, "crowd3", happy ? "grin" : "shock"],
    [-0.5, 4.8, 3010, CROWD_A, "crowd1", happy ? "grin" : "shock"],
    [0.5, 4.8, 3014, CROWD_E, "crowd5", happy ? "smile" : "nervous"],
    [-4, 6, 3011, CROWD_B, "crowd2", happy ? "smile" : "nervous"],
    [4, 7, 3013, CROWD_D, "crowd4", happy ? "smile" : "shock"],
    [-3, 10, 3015, KID_A, "crowdkid", happy ? "grin" : "shock"],
  ];
  crowd.forEach(([x, z, i, o, key, expr], k) => {
    out.places.push(person(cam, { i, o, okey: key }, x, D0, z, { side: false, mirror: false },
      { mode: "stand", expr, blink: lidAt(t, i, [pointAt / FPS]), headTilt: -0.08, wave: k === 2 && f >= pointAt - 2 ? 1 : undefined }, {}));
    blob(out, x, D0, z);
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
      if (f < 60) {
        // S1a: the money shot — Petit ALONE on the wire from frame 0, pole in hand,
        // towers on both sides, sky + city far below. He IS the subject.
        petitOnWire(cam, t, f, out, f >= WIRE - 2 ? "smile" : "neutral");
      } else if (f < 150) {
        // S1b: the crowd below, shocked faces staring up, one pointing at the wire
        streetCrowd(cam, t, f, out, WIRE);
      } else {
        // S1c: the wide — both towers + the tiny man on the wire + the street below
        petitOnWire(cam, t, f, out, "smile");
        streetCrowd(cam, t, f, out, WIRE);
      }
      break;
    case "setting":
      if (f < DISGUISE) {
        // S2a: the towers wide in the morning light — Petit + friends WALK FORWARD
        // into the plaza in disguise
        disguiseCrew(cam, t, f, out);
      } else {
        // S2b: Petit looks up at the towers, pointing — the towers rise behind him
        out.places.push(person(cam, { i: 3000, o: PETIT, okey: "petit" }, 0, D0, 4, { side: false, mirror: false },
          { mode: "stand", expr: "smile", blink: lidAt(t, 3000, [DISGUISE / FPS]), headTilt: -0.1, wave: f >= DISGUISE - 2 ? 1 : undefined }, {}));
        blob(out, 0, D0, 4);
        out.places.push(person(cam, { i: 3001, o: WORKER, okey: "worker" }, -0.6, D0, 5.2, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 3001) }, {}));
        blob(out, -0.6, D0, 5.2);
        out.places.push(person(cam, { i: 3002, o: JOURNALIST, okey: "journalist" }, 0.6, D0, 5.2, { side: false, mirror: false },
          { mode: "stand", expr: "smile", blink: lidAt(t, 3002) }, {}));
        blob(out, 0.6, D0, 5.2);
      }
      break;
    case "action":
      // S3 (night): the South Tower roof — friends haul the cable, one friend on the
      // North Tower roof receives the line. The thin LINE grows across the gap
      // (world.ts) and the cable follows. Petit watches from the roof.
      out.places.push(person(cam, { i: 3000, o: PETIT, okey: "petit" }, 4, 40, -18, { side: false, mirror: false },
        { mode: "stand", expr: "smile", blink: lidAt(t, 3000) }, {}));
      blob(out, 4, 40, -18);
      const roofCrew: [number, number, number, Outfit, string][] = [
        [6, -19, 3001, WORKER, "roofworker"],
        [7.5, -21, 3002, ARCHITECT, "roofarch"],
        [5, -21.5, 3003, JOURNALIST, "roofjourn"],
        [-6, -20, 3004, WORKER, "northworker"],
      ];
      roofCrew.forEach(([x, z, i, o, key]) => {
        out.places.push(person(cam, { i, o, okey: key }, x, 40, z, { side: false, mirror: false },
          { mode: "stand", expr: "stern", blink: lidAt(t, i) }, {}));
        blob(out, x, 40, z);
      });
      break;
    case "snap":
      if (f < 1303) {
        // S4a/S4b: Petit steps out and crosses the wire — the tracking camera follows
        petitOnWire(cam, t, f, out, f >= STEPPED - 2 ? "smile" : "neutral");
      } else if (f < 1380) {
        // S4c: the close-up — kneeling, then LYING DOWN on the wire
        petitOnWire(cam, t, f, out, "grin");
      } else {
        // S4d: the crowd below, staring up — 100,000 New Yorkers gathered
        petitOnWire(cam, t, f, out, "smile");
        streetCrowd(cam, t, f, out, HUNDRED);
      }
      break;
    case "deadpan":
      if (f < UNLUCKILY) {
        // S5a: the police wait patiently on the roof — Petit still on the wire.
        // The three police stand in a TIGHT group (x 5.5..7.5) so all three fit the
        // narrow 9:16 frame (the old spread put cop3 out of frame right).
        petitOnWire(cam, t, f, out, "neutral");
        const police: [number, number, number, Outfit, string][] = [
          [5.5, -19, 3010, POLICE_O, "cop1"],
          [6.5, -20, 3011, POLICE_B, "cop2"],
          [7.5, -19.5, 3012, POLICE_O, "cop3"],
        ];
        police.forEach(([x, z, i, o, key]) => {
          out.places.push(person(cam, { i, o, okey: key }, x, 40, z, { side: false, mirror: false },
            { mode: "stand", expr: "stern", blink: lidAt(t, i, [POLICE / FPS]) }, {}));
          blob(out, x, 40, z);
        });
      } else if (f < ARRESTED) {
        // S5b: Petit steps OFF the wire onto the roof, hands up
        petitOnWire(cam, t, f, out, "nervous", 1);
        out.places.push(person(cam, { i: 3010, o: POLICE_O, okey: "cop1" }, 5, 40, -18, { side: false, mirror: false },
          { mode: "stand", expr: "stern", blink: lidAt(t, 3010) }, {}));
        blob(out, 5, 40, -18);
        out.places.push(person(cam, { i: 3011, o: POLICE_B, okey: "cop2" }, 7.5, 40, -21, { side: false, mirror: false },
          { mode: "stand", expr: "stern", blink: lidAt(t, 3011) }, {}));
        blob(out, 7.5, 40, -21);
      } else {
        // the police lead him away across the roof toward the door
        const u = smooth((f - ARRESTED) / 60);
        const x = 6 + 3 * u, z = -19 + 3 * u;
        const mirror = cam.right.x < 0;
        out.places.push(person(cam, { i: 3000, o: PETIT, okey: "petit" }, x, 40, z, { side: true, mirror },
          { mode: "stand", expr: "nervous", blink: lidAt(t, 3000) },
          { mode: "march", phase: (t * 1.6) % 1, expr: "nervous", blink: lidAt(t, 3000) }));
        blob(out, x, 40, z);
        out.places.push(person(cam, { i: 3010, o: POLICE_O, okey: "cop1" }, x - 1.2, 40, z + 1, { side: true, mirror },
          { mode: "stand", expr: "stern", blink: lidAt(t, 3010) },
          { mode: "march", phase: (t * 1.6 + 0.2) % 1, expr: "stern", blink: lidAt(t, 3010) }));
        blob(out, x - 1.2, 40, z + 1);
        out.places.push(person(cam, { i: 3011, o: POLICE_B, okey: "cop2" }, x + 1.2, 40, z - 1, { side: true, mirror },
          { mode: "stand", expr: "stern", blink: lidAt(t, 3011) },
          { mode: "march", phase: (t * 1.6 + 0.4) % 1, expr: "stern", blink: lidAt(t, 3011) }));
        blob(out, x + 1.2, 40, z - 1);
      }
      break;
    case "explain":
      // S6 — THE CUTAWAY: Petit on the wire, close-up (S6a) then medium (S6b).
      // Deliberately NO other people in frame (like the es puter cutaway). The pole
      // is a 3D cylinder in world.ts, tilting with poleTilt(f).
      petitOnWire(cam, t, f, out, "smile");
      break;
    case "consequence":
      if (f < 2192) {
        // S7a: Central Park — Petit on the LOW wire between two trees, kids watching
        const lx = -48 + 1.5 * Math.sin(f * 0.02);
        const moving = Math.abs(Math.cos(f * 0.02)) > 0.3;
        const mirror = Math.cos(f * 0.02) * cam.right.x < 0;
        out.places.push(person(cam, { i: 3000, o: PETIT, okey: "petitpark" }, lx, LOW_WIRE_Y, 30, { side: moving, mirror },
          { mode: "stand", expr: "smile", blink: lidAt(t, 3000, [CENTRAL / FPS]) },
          { mode: "march", phase: (t * 1.6) % 1, expr: "smile", blink: lidAt(t, 3000) }));
        const kids: [number, number, number, Outfit, string, Expr][] = [
          [-46, 34, 3020, KID_A, "parkkid1", "grin"],
          [-49, 35, 3021, KID_B, "parkkid2", "laugh"],
          [-45, 36, 3022, KID_C, "parkkid3", "grin"],
          [-50, 33, 3023, KID_A, "parkkid4", "smile"],
          [-47, 37, 3024, CROWD_B, "parkadult", "smile"],
        ];
        kids.forEach(([x, z, i, o, key, expr]) => {
          out.places.push(person(cam, { i, o, okey: key }, x, D0, z, { side: false, mirror: false },
            { mode: "stand", expr, blink: lidAt(t, i, [HAPPILY / FPS]) }, {}));
          blob(out, x, D0, z);
        });
      } else {
        // S7b: the kids laughing up close — Petit bows on the low wire
        const kids: [number, number, number, Outfit, string, Expr][] = [
          [-47, 33.5, 3020, KID_A, "parkkid1", "laugh"],
          [-49, 34.5, 3021, KID_B, "parkkid2", "laugh"],
          [-46, 35, 3022, KID_C, "parkkid3", "grin"],
        ];
        kids.forEach(([x, z, i, o, key, expr]) => {
          out.places.push(person(cam, { i, o, okey: key }, x, D0, z, { side: false, mirror: false },
            { mode: "stand", expr, blink: lidAt(t, i) }, {}));
          blob(out, x, D0, z);
        });
        out.places.push(person(cam, { i: 3000, o: PETIT, okey: "petitpark" }, -48, LOW_WIRE_Y, 30, { side: false, mirror: false },
          { mode: "stand", expr: "grin", blink: lidAt(t, 3000, [FAMOUS / FPS]), headTilt: 0.15, wave: f >= HAPPILY - 2 ? 1 : undefined }, {}));
      }
      break;
    case "callback":
      if (f < ENDCARD_AT) {
        // S8a: echo of the hook in golden light — Petit on the wire, the crowd below
        // smiling up at him
        petitOnWire(cam, t, f, out, "smile");
        streetCrowd(cam, t, f, out, DANCE, true);
      } else {
        // S8b: the close-up — Petit on the wire at sunset, grinning, waving as the
        // last words land. The END CARD (Subscribe / Like / Share) floats over the
        // last 5 s as an HTML overlay in PhilippePetitEasy.tsx.
        petitOnWire(cam, t, f, out, "grin", f >= DANCE - 2 ? 1 : undefined);
      }
      break;
    default: break;
  }
  return out;
};
export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
