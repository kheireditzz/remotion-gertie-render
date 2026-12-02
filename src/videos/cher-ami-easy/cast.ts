// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for Cher Ami 1918.
// US doughboys in olive 1918 uniforms with helmets and rifles, Major Whittlesey
// (officer), Private Richards (pigeon handler), German soldiers in grey-green at
// the tree line, gunners at the field guns, and Kockler the loft handler at Rampont.
// Cher Ami himself is a 3D model in world.ts (he flies; a flat card cannot fly).
// Cards live on the NOINK layer so the world ink pass never outlines their quads.
// Every crowd is 6-8 people, never one lonely figure (Kondo 1 Des 2026) — except
// the deliberate solitude beats: Cher Ami ALONE in the sky in the S1a hook close-up
// (he IS the subject, the money shot) and the clean pigeon cutaway (S6, no people
// at all — like the es puter cutaway in the reference video).
// KUALITAS REFERENSI — VIDEO ES PUTER: characters are BIG in frame (medium/close-up
// dominant, 60-70% of frame height) — the cameras in story.ts sit close for that; the
// cast here keeps everyone whole and readable at those distances.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, fxShadow, fxContact,
  Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import {
  FPS, D0, SHOTS, smooth, clamp01, cherAmiFlight,
  LIVED, TRAPPED, SHOT, LEG, LEAPT, FIRE, BULLET, UNLUCKILY, LANDED, STOPPED, ALIVE,
  ENDCARD_AT,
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
/** US doughboy 1918: olive drab uniform, olive helmet (cap), rifle on the shoulder */
const DOUGH_A: Outfit = { jacket: "#6b6b45", pants: "#7a6a4a", boots: "#3a2a1a", hat: "cap", cap: "#5a5a3a", hair: "#2a2a2a", skin: "#e8b88a", rifle: true };
const DOUGH_B: Outfit = { jacket: "#5a5a3a", pants: "#6b5a3a", boots: "#3a2a1a", hat: "cap", cap: "#4a4a30", hair: "#1a1a1a", skin: "#f0c8a0", rifle: true };
const DOUGH_C: Outfit = { jacket: "#6b6b45", pants: "#5a5a3a", boots: "#3a2a1a", hat: "cap", cap: "#5a5a3a", hair: "#3a2a1a", skin: "#a06a42", rifle: true };
const DOUGH_D: Outfit = { jacket: "#7a6a45", pants: "#6b5a3a", boots: "#2a201a", hat: "cap", cap: "#6b6b45", hair: "#1a1a1a", skin: "#8a5a3b", rifle: true };
/** Major Whittlesey: officer — darker olive, peaked cap, no rifle (he holds the note) */
const WHITTLESEY: Outfit = { jacket: "#4a4a30", pants: "#4a4a30", boots: "#1a1a1a", hat: "cap", cap: "#3a3a28", hair: "#2a2a2a", skin: "#e8b88a" };
/** Private Richards: doughboy, the pigeon handler — he carries the basket */
const RICHARDS: Outfit = { jacket: "#6b6b45", pants: "#7a6a4a", boots: "#3a2a1a", hat: "cap", cap: "#5a5a3a", hair: "#5a3b2a", skin: "#f0c8a0" };
/** German soldiers 1918: grey-green (feldgrau), dark caps, rifles */
const GERMAN_A: Outfit = { jacket: "#5a6a58", pants: "#4a5a48", boots: "#2a201a", hat: "cap", cap: "#3a4a3a", hair: "#1a1a1a", skin: "#e8b88a", rifle: true };
const GERMAN_B: Outfit = { jacket: "#6a7a62", pants: "#5a6a58", boots: "#2a201a", hat: "cap", cap: "#4a5a48", hair: "#2a2a2a", skin: "#f0c8a0", rifle: true };
/** US gunners at the field guns: olive, sleeves rolled (same uniform, no rifle — hands on the gun) */
const GUNNER: Outfit = { jacket: "#6b6b45", pants: "#7a6a4a", boots: "#3a2a1a", hat: "cap", cap: "#5a5a3a", hair: "#1a1a1a", skin: "#e8b88a" };
/** Kockler, the loft handler at Rampont: brown civilian jacket, flat cap */
const KOCKLER: Outfit = { jacket: "#7a5a3a", pants: "#3d4440", boots: "#2a201a", hat: "cap", cap: "#4a3a2a", hair: "#3a2a1a", skin: "#e8b88a" };
const HANDLER_B: Outfit = { jacket: "#3b4a6b", pants: "#3d4440", boots: "#2a201a", hat: "cap", cap: "#2f3a4a", hair: "#2a2a2a", skin: "#a06a42" };

/** the Lost Battalion in the ravine: MANY soldiers CROUCHED (sit mode reads as
 *  crouched behind cover), looking UP at the sky where the pigeon flies.
 *  A TIGHT wedge (x -4..4, z 9..17) — the 9:16 frame is narrow, so a spread-out
 *  crowd falls out of frame. The main person is closest, big in frame. */
const ravineCrowd = (cam: CamInfo, t: number, f: number, out: Stage, pointAt: number, expr: Expr = "shock", waveIdx = -1) => {
  const crowd: [number, number, number, Outfit, string, Expr][] = [
    [0, 9.5, 4012, DOUGH_B, "rav1", expr],
    [-1.2, 10.5, 4010, DOUGH_A, "rav2", expr],
    [1.2, 10.5, 4014, DOUGH_C, "rav3", "nervous"],
    [-2.6, 12, 4011, DOUGH_D, "rav4", "nervous"],
    [2.6, 12, 4013, DOUGH_A, "rav5", expr],
    [-4, 14, 4015, DOUGH_B, "rav6", "nervous"],
    [4, 14, 4016, DOUGH_C, "rav7", expr],
    [0, 14.5, 4017, DOUGH_D, "rav8", "nervous"], // back row with rav6/rav7 — the old (0,16) sat 3 m from the S1b/S3b cameras and filled the frame bottom as a giant head
  ];
  crowd.forEach(([x, z, i, o, key, ex], k) => {
    out.places.push(person(cam, { i, o, okey: key }, x, D0, z, { side: false, mirror: false },
      { mode: "sit", expr: ex, blink: lidAt(t, i, [pointAt / FPS]), headTilt: -0.08, wave: k === waveIdx && f >= pointAt - 2 ? 1 : undefined }, {}));
    blob(out, x, D0, z);
  });
};

/** Whittlesey + Richards at the pigeon basket (S2b, S4a). Whittlesey stands
 *  closest to camera, Richards beside the basket, both whole and big. */
const officers = (cam: CamInfo, t: number, f: number, out: Stage, tying: boolean) => {
  out.places.push(person(cam, { i: 4000, o: WHITTLESEY, okey: "whitt" }, 0.9, D0, 10.2, { side: false, mirror: false },
    { mode: "stand", expr: tying ? "stern" : "neutral", blink: lidAt(t, 4000, [LEG / FPS]), headTilt: tying ? 0.12 : -0.05, wave: tying && f >= LEG - 2 ? 1 : undefined }, {}));
  blob(out, 0.9, D0, 10.2);
  out.places.push(person(cam, { i: 4001, o: RICHARDS, okey: "rich" }, -1.1, D0, 11.2, { side: false, mirror: false },
    { mode: "stand", expr: "nervous", blink: lidAt(t, 4001) }, {}));
  blob(out, -1.1, D0, 11.2);
};

/** the gunners at the field guns (S3a): one per gun, standing at the gun,
 *  facing the gun (+z, away from camera) — side view, mirror from the facing
 *  direction like Petit's disguise crew. */
const gunners = (cam: CamInfo, t: number, f: number, out: Stage) => {
  const mirror = (0 * cam.right.x + 1 * cam.right.z) < 0; // facing +z (toward the guns)
  const guns: [number, number, number][] = [[-15, 56, 4020], [-5, 58, 4021], [5, 56, 4022], [15, 58, 4023]];
  guns.forEach(([x, z, i]) => {
    out.places.push(person(cam, { i, o: GUNNER, okey: "gunner" + i }, x, D0, z, { side: true, mirror },
      { mode: "stand", expr: "stern", blink: lidAt(t, i) },
      { mode: "march", phase: (t * 1.6 + i * 0.2) % 1, expr: "stern", blink: lidAt(t, i) }));
    blob(out, x, D0, z);
  });
};

/** German soldiers at the tree line (far background in the S1c/S2a wides):
 *  4 grey-green figures behind sandbags at z=-28, stern, rifles. */
const germans = (cam: CamInfo, t: number, f: number, out: Stage) => {
  const line: [number, number, number, Outfit, string][] = [
    [-15, -28, 4030, GERMAN_A, "ger1"],
    [-5, -29, 4031, GERMAN_B, "ger2"],
    [5, -28, 4032, GERMAN_A, "ger3"],
    [15, -29, 4033, GERMAN_B, "ger4"],
  ];
  line.forEach(([x, z, i, o, key]) => {
    out.places.push(person(cam, { i, o, okey: key }, x, D0, z, { side: false, mirror: false },
      { mode: "stand", expr: "stern", blink: lidAt(t, i) }, {}));
    blob(out, x, D0, z);
  });
};

/** the soldiers MARCH OUT of the ravine (S7b): 5 doughboys WALK FORWARD toward
 *  the camera, from z=16 to z=24 between f=2330 and f=2441. Walk cycle + forward
 *  travel, never in place. */
const marchOut = (cam: CamInfo, t: number, f: number, out: Stage) => {
  const u = smooth((f - 2330) / (2441 - 2330));
  const squad: [number, number, Outfit, string][] = [
    [-1.6, 4030, DOUGH_A, "march1"],
    [-0.8, 4031, DOUGH_B, "march2"],
    [0, 4032, DOUGH_C, "march3"],
    [0.8, 4033, DOUGH_D, "march4"],
    [1.6, 4034, DOUGH_A, "march5"],
  ];
  for (const [ox, i, o, key] of squad) {
    const x = ox, z = 16 + 8 * u;
    const mirror = (0 * cam.right.x + 1 * cam.right.z) < 0; // walking +z toward camera
    out.places.push(person(cam, { i, o, okey: key }, x, D0, z, { side: u > 0.02 && u < 0.98, mirror },
      { mode: "stand", expr: "relief", blink: lidAt(t, i, [ALIVE / FPS]) },
      { mode: "march", phase: (t * 1.6 + i * 0.2) % 1, expr: "relief", blink: lidAt(t, i) }));
    blob(out, x, D0, z);
  }
};

/** Kockler + handlers at the loft (S7a, S8): the handler reaches toward the
 *  perched pigeon to take the message; the others smile, relieved. */
const loftCrew = (cam: CamInfo, t: number, f: number, out: Stage, reach: boolean) => {
  out.places.push(person(cam, { i: 4040, o: KOCKLER, okey: "kock" }, 36.8, D0, 42, { side: false, mirror: false },
    { mode: "stand", expr: reach ? "smile" : "relief", blink: lidAt(t, 4040, [LANDED / FPS]), headTilt: -0.1, wave: reach && f >= LANDED - 2 ? 1 : undefined }, {}));
  blob(out, 36.8, D0, 42);
  out.places.push(person(cam, { i: 4041, o: HANDLER_B, okey: "handb" }, 39.5, D0, 42.5, { side: false, mirror: false },
    { mode: "stand", expr: "smile", blink: lidAt(t, 4041) }, {}));
  blob(out, 39.5, D0, 42.5);
  out.places.push(person(cam, { i: 4042, o: RICHARDS, okey: "handc" }, 35.5, D0, 41, { side: false, mirror: false },
    { mode: "stand", expr: "grin", blink: lidAt(t, 4042, [STOPPED / FPS]) }, {}));
  blob(out, 35.5, D0, 41);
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
        // S1a: the money shot — Cher Ami ALONE in the sky from frame 0, flying
        // through bullet tracers. He IS the subject (3D model in world.ts).
      } else if (f < 150) {
        // S1b: the soldiers in the ravine, shocked faces looking up, one pointing
        ravineCrowd(cam, t, f, out, LIVED, "shock", 2);
      } else {
        // S1c: the wide — the forest, the ravine, the Germans far behind
        ravineCrowd(cam, t, f, out, LIVED, "shock");
        germans(cam, t, f, out);
      }
      break;
    case "setting":
      if (f < 620) {
        // S2a: the ravine wide — MANY soldiers crouched, the forest closing in,
        // the Germans at the tree line far behind
        ravineCrowd(cam, t, f, out, TRAPPED, "nervous");
        germans(cam, t, f, out);
      } else {
        // S2b: Whittlesey + Richards at the pigeon basket, close and big
        officers(cam, t, f, out, false);
        ravineCrowd(cam, t, f, out, TRAPPED, "nervous");
      }
      break;
    case "action":
      if (f < 1000) {
        // S3a: the gunners at the field guns, firing toward the German lines
        gunners(cam, t, f, out);
      } else {
        // S3b: the ravine under shell bursts — soldiers ducking, shocked;
        // two pigeons rise and fall (3D models in world.ts)
        ravineCrowd(cam, t, f, out, SHOT, "shock");
      }
      break;
    case "snap":
      if (f < LEAPT) {
        // S4a: Whittlesey ties the note to Cher Ami's leg (the pigeon is a 3D
        // model in his hands, world.ts); Richards watches, nervous
        officers(cam, t, f, out, true);
      } else {
        // S4b/S4c: the soldiers below, looking up as he flies away, pointing
        ravineCrowd(cam, t, f, out, FIRE, "shock", 2);
      }
      break;
    case "deadpan":
      // S5: the pigeon flies on alone through the bullet storm (3D model in
      // world.ts) — deliberately NO people in frame, like Petit's S6 cutaway.
      // The deadpan lands on the bird, not on a crowd.
      break;
    case "explain":
      // S6 — THE CUTAWAY: Cher Ami + the message capsule close-up (3D model in
      // world.ts). Deliberately NO other people in frame (like the es puter
      // cutaway). The capsule is the visual of the analogy.
      break;
    case "consequence":
      if (f < 2330) {
        // S7a: the loft — Kockler reaches for the message on Cher Ami's leg
        loftCrew(cam, t, f, out, true);
      } else {
        // S7b: the soldiers MARCH OUT of the ravine toward camera — 194 men
        // walked out alive (5 shown, walk cycle + forward travel)
        marchOut(cam, t, f, out);
      }
      break;
    case "callback":
      // S8: golden light at the loft — Kockler + handlers smiling at the
      // perched pigeon. The END CARD (Subscribe / Like / Share) floats over
      // the last 5 s as an HTML overlay in CherAmiEasy.tsx.
      loftCrew(cam, t, f, out, f < ENDCARD_AT);
      break;
    default: break;
  }
  return out;
};
export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
