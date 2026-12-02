// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for Lake Nyos 1986.
// Cameroonian villagers of Nyos (bright wax-print clothes), the scientists who arrived
// within days (white coats), and the engineers on the degassing raft (yellow hard
// hats). Cards live on the NOINK layer so the world ink pass never outlines their quads.
// Every crowd is 4-6 people, never one lonely figure (Kondo 1 Des 2026) — except the
// deliberate solitude beats: the shocked villager in the S1b close-up (the face is the
// subject) and the clean soda-bottle cutaway (S6, no people at all — like the es puter
// cutaway in the reference video).
// KUALITAS REFERENSI — VIDEO ES PUTER: characters are BIG in frame (medium/close-up
// dominant, 60-70% of frame height) — the cameras in story.ts sit close for that; the
// cast here keeps everyone whole and readable at those distances.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, townsfolk, soldier, KID, fxStars, fxShadow, fxContact,
  Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import {
  FPS, D0, SHOTS, smooth, clamp01, KILLED, SLEPT, WARNING, SEEPED, FIZZ, LANDSLIDE,
  EARTHQUAKE, EXPLODED, FOUNTAIN, BURST, ROLLED, POURING, DIED, NOSTRUGGLE, NOSOUND,
  LUCKILY, UNLUCKILY, SCIENTISTS, KILLER, STILL, HERE, POP, RUSHES, TODAY, SAFE,
  ENGINEERS, PIPES, BUBBLE, SLOWLY, SO, REMEMBER, SEE, SHAKE, ENDCARD_AT,
  villagerWalk, scientistWalk,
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

// ---------------- outfits ----------------
/** Cameroonian villagers of Nyos: bright wax-print clothes, dark skin, black hair.
 *  The toon hat set has no head-wrap — the cap reads as a head-wrap at distance. */
const VILLAGER_A: Outfit = { jacket: "#e2453c", pants: "#2f5f6a", boots: "#3a2a1a", hat: "cap", cap: "#ffc72c", hair: "#1a1a1a", skin: "#8a5a3b" };
const VILLAGER_B: Outfit = { jacket: "#2f7a3a", pants: "#f4f1ea", boots: "#3a2a1a", hat: "cap", cap: "#e2453c", hair: "#1a1a1a", skin: "#6e4526" };
const VILLAGER_C: Outfit = { jacket: "#ffc72c", pants: "#3b4a6b", boots: "#3a2a1a", hat: "cap", cap: "#2f7a3a", hair: "#1a1a1a", skin: "#a06a42" };
const VILLAGER_D: Outfit = { jacket: "#7a4a9a", pants: "#2f5f6a", boots: "#3a2a1a", hat: "cap", cap: "#ffc72c", hair: "#1a1a1a", skin: "#8a5a3b" };
const VILLAGER_KID: Outfit = { jacket: "#f08a2c", pants: "#3b5b9a", boots: "#f4f1ea", hat: "cap", cap: "#2f7a3a", build: "kid", hair: "#1a1a1a", skin: "#6e4526" };
/** the scientists who arrived within days: white coats, mixed team */
const SCIENTIST_O: Outfit = { jacket: "#f4f1ea", pants: "#3d4440", boots: "#2a201a", hat: "cap", cap: "#f4f1ea", hair: "#2a2a2a", skin: "#e8b88a" };
const SCIENTIST_B: Outfit = { jacket: "#f4f1ea", pants: "#2f3a4a", boots: "#2a201a", hat: "cap", cap: "#f4f1ea", hair: "#1a1a1a", skin: "#8a5a3b" };
/** the engineers on the degassing raft: yellow hard hats (cap reads as a hard hat) */
const ENGINEER_O: Outfit = { jacket: "#e8862c", pants: "#3d4440", boots: "#2a201a", hat: "cap", cap: "#ffc72c", hair: "#2a2a2a", skin: "#a06a42" };
const WALKER = (v: number) => townsfolk(v);

/** the shore-walking villager's home position (after his walk in S2b) */
const SHORE_HOME: [number, number] = [-2, 1.5];

/** the villager walking FORWARD along the lake shore. The lake is the subject in
 *  S2a, so he walks in S2b — walk cycle + forward travel, never in place. */
const villagerAt = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, withBlob = false) => {
  const w = villagerWalk(f);
  const walking = f >= SEEPED && f < 614 && w.moving;
  const x = f < SEEPED ? -8 : w.x, z = f < SEEPED ? 4 : w.z;
  const dx = 6, dz = -2.5, mirror = dx * cam.right.x + dz * cam.right.z < 0;
  out.places.push(person(cam, { i: 3000, o: VILLAGER_A, okey: "walker" }, x, D0, z, { side: walking, mirror },
    { mode: "stand", expr, blink: lidAt(t, 3000, [SEEPED / FPS, FIZZ / FPS]), headTilt: expr === "shock" ? -0.08 : 0 },
    { mode: "march", phase: (t * 1.6) % 1, expr, blink: lidAt(t, 3000) }));
  if (withBlob) blob(out, x, D0, z);
};

/** the scientists march FORWARD into the village — no treadmill, feet stepping
 *  while the body travels */
const scientistCrew = (cam: CamInfo, t: number, f: number, out: Stage) => {
  const os = [SCIENTIST_O, SCIENTIST_B, SCIENTIST_O, SCIENTIST_B];
  for (let k = 0; k < 4; k++) {
    const p = scientistWalk(f, k), i = 3010 + k;
    const mirror = cam.right.x < 0; // marching +x: mirror when +x is camera-left
    out.places.push(person(cam, { i, o: os[k], okey: `scientist${k}` }, p.x, D0, p.z, { side: p.moving, mirror },
      { mode: "stand", expr: "neutral", blink: lidAt(t, i) },
      { mode: "march", phase: (t * 1.6 + k * 0.2) % 1, expr: "neutral", blink: lidAt(t, i) }));
    blob(out, p.x, D0, p.z);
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
      // the money shot: the lake BUBBLING from frame 0 (S1a is the water close-up,
      // no people), then the shocked villager (S1b), then the night wide (S1c):
      // villagers on the shore watching the gas creep down the hill
      if (f >= 60 && f < 150) {
        out.places.push(person(cam, { i: 3001, o: VILLAGER_B, okey: "shocked" }, 26, D0, 6, { side: false, mirror: false },
          { mode: "stand", expr: f >= KILLED - 2 ? "shock" : "nervous", blink: lidAt(t, 3001, [KILLED / FPS, SLEPT / FPS]), headTilt: -0.08 }, {}));
        blob(out, 26, D0, 6);
        out.places.push(person(cam, { i: 3002, o: VILLAGER_C, okey: "behind1" }, 24, D0, 4.5, { side: false, mirror: false },
          { mode: "stand", expr: "nervous", blink: lidAt(t, 3002) }, {}));
        blob(out, 24, D0, 4.5);
        out.places.push(person(cam, { i: 3003, o: VILLAGER_D, okey: "behind2" }, 28.5, D0, 4.5, { side: false, mirror: false },
          { mode: "stand", expr: "shock", blink: lidAt(t, 3003) }, {}));
        blob(out, 28.5, D0, 4.5);
      } else if (f >= 150) {
        const watchers: [number, number, number, Outfit, string, Expr][] = [
          [2, 3, 3004, VILLAGER_A, "watch1", "shock"], [-4, 4, 3005, VILLAGER_B, "watch2", "nervous"],
          [6, 1, 3006, VILLAGER_C, "watch3", "shock"], [-8, 6, 3007, VILLAGER_KID, "watchkid", "shock"],
        ];
        watchers.forEach(([x, z, i, o, key, expr]) => {
          out.places.push(person(cam, { i, o, okey: key }, x, D0, z, { side: false, mirror: false },
            { mode: "stand", expr, blink: lidAt(t, i, [WARNING / FPS]) }, {}));
          blob(out, x, D0, z);
        });
      }
      break;
    case "setting":
      if (f < SEEPED) {
        // the crater lake wide in daylight: villagers on the shore — the world is
        // the subject, people give it scale
        const shore: [number, number, number, Outfit, string, Expr][] = [
          [-4, 3, 3008, VILLAGER_A, "shore1", "neutral"], [0, 4, 3009, VILLAGER_B, "shore2", "smile"],
          [4, 2, 3010, VILLAGER_C, "shore3", "neutral"], [-7, 5, 3011, VILLAGER_D, "shore4", "smile"],
          [2, 5.5, 3012, VILLAGER_KID, "shorekid", "grin"],
        ];
        shore.forEach(([x, z, i, o, key, expr]) => {
          out.places.push(person(cam, { i, o, okey: key }, x, D0, z, { side: false, mirror: false },
            { mode: "stand", expr, blink: lidAt(t, i) }, {}));
          blob(out, x, D0, z);
        });
      } else {
        // the villager WALKS FORWARD along the shore and the gas seeps in — the
        // other villagers watch from the shore
        villagerAt(cam, t, f, out, f >= FIZZ - 2 ? "grin" : "neutral", true);
        out.places.push(person(cam, { i: 3009, o: VILLAGER_B, okey: "shore2" }, 0, D0, 4, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 3009) }, {}));
        blob(out, 0, D0, 4);
        out.places.push(person(cam, { i: 3012, o: VILLAGER_KID, okey: "shorekid" }, 2, D0, 5.5, { side: false, mirror: false },
          { mode: "stand", expr: "grin", blink: lidAt(t, 3012, [FIZZ / FPS]) }, {}));
        blob(out, 2, D0, 5.5);
      }
      break;
    case "action":
      if (f < 790) {
        // the village at night: villagers waking, confused, looking toward the lake
        const waking: [number, number, number, Outfit, string, Expr][] = [
          [26, 6, 3013, VILLAGER_A, "wake1", "nervous"], [29, 9, 3014, VILLAGER_B, "wake2", "shock"],
          [25, 10, 3015, VILLAGER_C, "wake3", "nervous"], [31, 5, 3016, VILLAGER_D, "wake4", "shock"],
          [27.5, 11, 3017, VILLAGER_KID, "wakekid", "shock"],
        ];
        waking.forEach(([x, z, i, o, key, expr]) => {
          out.places.push(person(cam, { i, o, okey: key }, x, D0, z, { side: false, mirror: false },
            { mode: "stand", expr, blink: lidAt(t, i, [LANDSLIDE / FPS, EARTHQUAKE / FPS]) }, {}));
          blob(out, x, D0, z);
        });
      } else {
        // the lake EXPLODES: villagers on the shore point at the fountain, shocked
        const pointing: [number, number, number, Outfit, string][] = [
          [-6, 4, 3018, VILLAGER_A, "point1"], [-2, 5, 3019, VILLAGER_B, "point2"],
          [2, 4, 3020, VILLAGER_C, "point3"], [6, 2, 3021, VILLAGER_D, "point4"],
        ];
        pointing.forEach(([x, z, i, o, key]) => {
          out.places.push(person(cam, { i, o, okey: key }, x, D0, z, { side: false, mirror: false },
            { mode: "stand", expr: "shock", blink: lidAt(t, i, [EXPLODED / FPS, FOUNTAIN / FPS]), wave: f >= EXPLODED - 2 ? 1 : undefined }, {}));
          blob(out, x, D0, z);
        });
      }
      break;
    case "snap":
      if (f < 1100) {
        // the high angle: the pale mist flowing DOWNHILL — villagers staggering in
        // the mist, dazed, half-seen through it
        const staggering: [number, number, number, Outfit, string][] = [
          [12, 2, 3022, VILLAGER_A, "stag1"], [16, 5, 3023, VILLAGER_B, "stag2"],
          [10, 7, 3024, VILLAGER_C, "stag3"], [18, 8, 3025, VILLAGER_D, "stag4"],
        ];
        staggering.forEach(([x, z, i, o, key]) => {
          out.places.push(person(cam, { i, o, okey: key }, x, D0, z, { side: false, mirror: false },
            { mode: "stand", expr: "dazed", blink: lidAt(t, i, [ROLLED / FPS]), headTilt: -0.1 }, {}));
          blob(out, x, D0, z);
        });
      } else {
        // the village street in the mist: villagers LYING where they fell — "People
        // died where they lay. No struggle. No sound." — one survivor stands, shocked
        const fallen: [number, number, number, Outfit, string][] = [
          [26, 6.5, 3026, VILLAGER_A, "fall1"], [29, 8, 3027, VILLAGER_B, "fall2"],
          [25, 9.5, 3028, VILLAGER_C, "fall3"], [30.5, 5.5, 3029, VILLAGER_D, "fall4"],
        ];
        fallen.forEach(([x, z, i, o, key]) => {
          out.places.push(person(cam, { i, o, okey: key }, x, D0, z, { side: false, mirror: false },
            { mode: "fall", expr: "dazed", blink: lidAt(t, i) }, {}));
        });
        out.places.push(person(cam, { i: 3030, o: VILLAGER_KID, okey: "sitkid" }, 28, D0, 7.5, { side: false, mirror: false },
          { mode: "sit", expr: "nervous", blink: lidAt(t, 3030, [DIED / FPS]) }, {}));
        blob(out, 28, D0, 7.5);
        out.places.push(person(cam, { i: 3031, o: VILLAGER_B, okey: "survivor" }, 27, D0, 10.5, { side: false, mirror: false },
          { mode: "stand", expr: "shock", blink: lidAt(t, 3031, [NOSTRUGGLE / FPS, NOSOUND / FPS]), headTilt: -0.08 }, {}));
        blob(out, 27, D0, 10.5);
      }
      break;
    case "deadpan":
      if (f < UNLUCKILY) {
        // "Luckily, scientists arrived within days" — the scientists march INTO the
        // village; two villagers watch from the street
        scientistCrew(cam, t, f, out);
        out.places.push(person(cam, { i: 3032, o: VILLAGER_A, okey: "watchsci1" }, 30, D0, 6, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 3032, [SCIENTISTS / FPS]) }, {}));
        blob(out, 30, D0, 6);
        out.places.push(person(cam, { i: 3033, o: VILLAGER_C, okey: "watchsci2" }, 24, D0, 10, { side: false, mirror: false },
          { mode: "stand", expr: "nervous", blink: lidAt(t, 3033) }, {}));
        blob(out, 24, D0, 10);
      } else {
        // "Unluckily, the lake was still full of gas" — the close-up: the lead
        // scientist in profile, pointing at the RED lake, stern; two colleagues
        // behind him, a villager beside them
        out.places.push(person(cam, { i: 3010, o: SCIENTIST_O, okey: "lead" }, 4, D0, -1, { side: false, mirror: false },
          { mode: "stand", expr: f >= UNLUCKILY - 2 ? "stern" : "neutral", blink: lidAt(t, 3010, [UNLUCKILY / FPS, STILL / FPS]), wave: f >= UNLUCKILY - 2 ? 1 : undefined }, {}));
        blob(out, 4, D0, -1);
        out.places.push(person(cam, { i: 3011, o: SCIENTIST_B, okey: "sci2" }, 2, D0, 1, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 3011) }, {}));
        blob(out, 2, D0, 1);
        out.places.push(person(cam, { i: 3012, o: SCIENTIST_O, okey: "sci3" }, 6, D0, 1, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 3012) }, {}));
        blob(out, 6, D0, 1);
        out.places.push(person(cam, { i: 3034, o: VILLAGER_D, okey: "villwithsci" }, 8, D0, 2, { side: false, mirror: false },
          { mode: "stand", expr: "nervous", blink: lidAt(t, 3034) }, {}));
        blob(out, 8, D0, 2);
      }
      break;
    case "explain":
      // THE CUTAWAY (S6): the giant soda bottle on the hill is the subject.
      // Deliberately NO people in frame (like the es puter cutaway).
      break;
    case "consequence":
      if (f < 2045) {
        // the degassing raft wide: two engineers ON the raft, villagers watching
        // from the shore, the lake blue again
        out.places.push(person(cam, { i: 3035, o: ENGINEER_O, okey: "eng1" }, -1.5, 0.3, -8, { side: false, mirror: false },
          { mode: "stand", expr: "smile", blink: lidAt(t, 3035, [ENGINEERS / FPS, PIPES / FPS]) }, {}));
        out.places.push(person(cam, { i: 3036, o: ENGINEER_O, okey: "eng2" }, 1.5, 0.3, -8, { side: false, mirror: false },
          { mode: "stand", expr: "grin", blink: lidAt(t, 3036) }, {}));
        const shore: [number, number, number, Outfit, string, Expr][] = [
          [-6, 3, 3037, VILLAGER_A, "fix1", "smile"], [-2, 4, 3038, VILLAGER_B, "fix2", "grin"],
          [2, 3, 3039, VILLAGER_C, "fix3", "smile"], [6, 1, 3040, VILLAGER_D, "fix4", "grin"],
          [0, 5, 3041, VILLAGER_KID, "fixkid", "grin"],
        ];
        shore.forEach(([x, z, i, o, key, expr]) => {
          out.places.push(person(cam, { i, o, okey: key }, x, D0, z, { side: false, mirror: false },
            { mode: "stand", expr, blink: lidAt(t, i, [TODAY / FPS, SAFE / FPS]) }, {}));
          blob(out, x, D0, z);
        });
      } else {
        // the bubbles close-up: the engineers on the raft, gas bubbling out slowly,
        // a scientist on the shore pointing at the bubbles
        out.places.push(person(cam, { i: 3035, o: ENGINEER_O, okey: "eng1" }, -1.5, 0.3, -8, { side: false, mirror: false },
          { mode: "stand", expr: "smile", blink: lidAt(t, 3035, [BUBBLE / FPS]) }, {}));
        out.places.push(person(cam, { i: 3036, o: ENGINEER_O, okey: "eng2" }, 1.5, 0.3, -8, { side: false, mirror: false },
          { mode: "stand", expr: "grin", blink: lidAt(t, 3036, [SLOWLY / FPS]) }, {}));
        out.places.push(person(cam, { i: 3042, o: SCIENTIST_O, okey: "scipoint" }, -6, D0, 2, { side: false, mirror: false },
          { mode: "stand", expr: "smile", blink: lidAt(t, 3042), wave: f >= BUBBLE - 2 ? 1 : undefined }, {}));
        blob(out, -6, D0, 2);
      }
      break;
    case "callback":
      if (f < ENDCARD_AT) {
        // echo of the hook in golden light: villagers on the shore, smiling — the
        // lake calm and blue behind them, plus two kids
        const golden: [number, number, number, Outfit, string, Expr][] = [
          [-4, 3, 3043, VILLAGER_A, "gold1", "smile"], [0, 4, 3044, VILLAGER_B, "gold2", "grin"],
          [4, 2, 3045, VILLAGER_C, "gold3", "smile"], [-7, 5, 3046, VILLAGER_D, "gold4", "grin"],
          [2, 5.5, 3047, VILLAGER_KID, "goldkid1", "grin"], [-2, 6, 3048, VILLAGER_KID, "goldkid2", "smile"],
        ];
        golden.forEach(([x, z, i, o, key, expr]) => {
          out.places.push(person(cam, { i, o, okey: key }, x, D0, z, { side: false, mirror: false },
            { mode: "stand", expr, blink: lidAt(t, i, [REMEMBER / FPS, SEE / FPS]) }, {}));
          blob(out, x, D0, z);
        });
      } else {
        // the close-up: a villager woman + a kid by the calm water, golden light —
        // the END CARD (Subscribe / Like / Share) floats over the last 5 s as an
        // HTML overlay in LakeNyosEasy.tsx
        out.places.push(person(cam, { i: 3043, o: VILLAGER_A, okey: "gold1" }, 0, D0, 3, { side: false, mirror: false },
          { mode: "stand", expr: f >= SHAKE - 2 ? "grin" : "smile", blink: lidAt(t, 3043, [SHAKE / FPS]) }, {}));
        blob(out, 0, D0, 3);
        out.places.push(person(cam, { i: 3047, o: VILLAGER_KID, okey: "goldkid1" }, 2, D0, 4.5, { side: false, mirror: false },
          { mode: "stand", expr: "grin", blink: lidAt(t, 3047) }, {}));
        blob(out, 2, D0, 4.5);
      }
      break;
    default: break;
  }
  void KILLED; void SLEPT; void WARNING; void SEEPED; void FIZZ; void LANDSLIDE; void EARTHQUAKE;
  void EXPLODED; void BURST; void ROLLED; void POURING; void DIED; void LUCKILY; void UNLUCKILY;
  void SCIENTISTS; void KILLER; void STILL; void HERE; void POP; void RUSHES; void TODAY;
  void ENGINEERS; void PIPES; void BUBBLE; void SO; void REMEMBER; void SEE; void SHAKE;
  return out;
};
export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
