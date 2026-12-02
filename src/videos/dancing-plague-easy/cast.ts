// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for the Dancing
// Plague of 1518.
// Frau Troffea (16th-century German woman, long dress, headscarf hair), her husband
// (pleading, nervous), the dancers (townsfolk who cannot stop — dazed spiral eyes,
// arms up, fast steps, always travelling in circles around the square), the three
// musicians on the wooden stage (drum, fiddle, horn), the three councilmen (dark robes,
// top hats), the doctor (black, stern), the priest, and the golden procession to the
// church. Cards live on the NOINK layer so the world ink pass never outlines their quads.
// Every crowd is 4-6 people, never one lonely figure (Kondo 1 Des 2026) — except the
// deliberate solitude beats: Troffea alone in the close-ups (S1a/S5b/S8b, the dance is
// the subject) and the empty golden square in the callback (S8, the square is empty at
// last — the ban has worked).
// KUALITAS REFERENSI — VIDEO ES PUTER: characters are BIG in frame (medium/close-up
// dominant, 60-70% of frame height) — the cameras in story.ts sit close for that; the
// cast here keeps everyone whole and readable at those distances.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, townsfolk, KID, fxStars, fxShadow, fxContact,
  Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import {
  FPS, D0, SHOTS, smooth, clamp01, DANCING1, DANCING2, TROFFEA, BEGGED, WATCHED, DANCING3,
  FIFTY, FOURHUNDRED, COLLAPSED, HEARTS, LUCKILY, UNLUCKILY, MUSICIANS, STAGE_W,
  HYSTERIA, CHAPEL_W, REMEMBER, DROPPED, ENDCARD_AT,
  troffeaWalk, danceAt, fallU, processionAt,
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
/** Frau Troffea, 1518 Strasbourg: long brown dress, brown hair, pale skin */
const TROFFEA_O: Outfit = { jacket: "#7a4a3a", pants: "#5a3a4a", boots: "#3a2a22", dress: "#7a4a3a", hair: "#6e4b33", skin: "#f5c9a0" };
/** her husband: blue-grey work clothes, brown cap, pleading */
const HUSBAND_O: Outfit = { jacket: "#4a5a6b", pants: "#3b3a2a", boots: "#2a201a", hat: "cap", cap: "#3b3a2a", hair: "#4a3426", skin: "#ecd0b6" };
/** the councilmen: dark robes, top hats, moustaches */
const COUNCIL_O: Outfit = { jacket: "#2f2a3a", pants: "#2f2a3a", boots: "#1a1a1a", hat: "tophat", moustache: "#4a3426", skin: "#ffe2c2" };
/** the doctor: black, stern, grey hair, top hat */
const DOCTOR_O: Outfit = { jacket: "#1a1a1a", pants: "#1a1a1a", boots: "#1a1a1a", hat: "tophat", hair: "#c8c8c8", skin: "#ecd0b6" };
/** the musicians: red jackets, caps — hired to play the dancers on */
const MUSICIAN_O: Outfit = { jacket: "#8a3a2a", pants: "#3b3a4a", boots: "#2a201a", hat: "cap", cap: "#8a3a2a", skin: "#f5c9a0" };
/** the priest: black robe, black cap */
const PRIEST_O: Outfit = { jacket: "#2a2a2a", pants: "#2a2a2a", boots: "#1a1a1a", hat: "cap", cap: "#2a2a2a", skin: "#ecd0b6" };
/** the dancers and townsfolk: varied townsfolk outfits (toon townsfolk()) */
const WALKER = (v: number) => townsfolk(v);

/** Troffea's home position in the square (the hook close-up) */
const TROFFEA_HOME: [number, number] = [0, 0];

/** one dancer, front view, dancing: fast march steps (2 steps/s) + arms up (wave) +
 *  dazed spiral eyes. The dance always travels — the position comes from danceAt(),
 *  which orbits a small centre, so the feet move across the cobbles, never in place. */
const dancerAt = (cam: CamInfo, t: number, f: number, out: Stage, k: number, who: Who, x: number, z: number, expr: Expr = "dazed") => {
  const phase = (t * 2.0 + k * 0.13) % 1;
  out.places.push(person(cam, who, x, D0, z, { side: false, mirror: false },
    { mode: "march", phase, expr, blink: lidAt(t, who.i), wave: k % 2 ? 1 : 0.7, headTilt: (k % 3 - 1) * 0.06 }, {}));
  blob(out, x, D0, z);
};

/** Troffea dancing (or walking forward while dancing) in S2b. The camera tracks her
 *  (story.ts S2b), so she must really travel — troffeaWalk() moves her across the square. */
const troffeaAt = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, withBlob = false) => {
  const w = troffeaWalk(f);
  const walking = f >= 373 && f < 572 && w.moving;
  const x = f < 373 ? -3 : w.x, z = f < 373 ? -4 : w.z;
  const phase = (t * 2.0) % 1;
  out.places.push(person(cam, { i: 3000, o: TROFFEA_O, okey: "troffea" }, x, D0, z, { side: walking, mirror: false },
    { mode: "march", phase, expr, blink: lidAt(t, 3000, [DANCING1 / FPS, TROFFEA / FPS, REMEMBER / FPS]),
      wave: 1, headTilt: expr === "dazed" ? -0.08 : 0 },
    { mode: "march", phase, expr, blink: lidAt(t, 3000) }));
  if (withBlob) blob(out, x, D0, z);
};

/** the dancing crowd: n dancers circling the square (danceAt), staggered starts so the
 *  crowd visibly GROWS through the action (30 -> 50 -> 400). skipFirst: Troffea is
 *  placed separately at danceAt(f, 0) by the caller, so k=0 must not double up there */
const danceCrew = (cam: CamInfo, t: number, f: number, out: Stage, n: number, startF = 572, skipFirst = false) => {
  for (let k = skipFirst ? 1 : 0; k < n; k++) {
    if (f < startF + k * 8) continue; // staggered: the crowd grows, no pop-in of the whole crowd
    const p = danceAt(f, k), i = 3010 + k;
    const expr: Expr = k % 4 === 3 ? "shock" : "dazed";
    dancerAt(cam, t, f, out, k, { i, o: WALKER(k), okey: `dancer${k}` }, p.x, p.z, expr);
  }
};

/** the fallen dancers (S4): they collapse at "collapsed" (923f), staggered 14 f apart —
 *  the roll tilts the whole card to the cobbles over 20 f, so the fall is an animation,
 *  not a pop; the mode flips to "fall" halfway through the tilt */
const fallCrew = (cam: CamInfo, t: number, f: number, out: Stage) => {
  const spots: [number, number][] = [[-2, -1.5], [1.5, -2.5], [0, 0.5]]; // kept tight together so all three fit the narrow 9:16 horizontal FOV from the pulled-back S4a camera
  spots.forEach(([x, z], k) => {
    const fu = fallU(f, k), i = 3030 + k;
    const falling = fu > 0 && fu < 1;
    const mode = fu > 0.5 ? "fall" : "march";
    const p: Place & { tierKey: string } = person(cam, { i, o: WALKER(k + 2), okey: `fallen${k}` }, x, D0, z, { side: false, mirror: false },
      { mode, phase: (t * 2.0 + k * 0.13) % 1, expr: fu > 0.5 ? "pained" : "dazed", blink: lidAt(t, i), wave: falling ? 0.4 : 1 }, {});
    p.roll = fu * 1.35; // lying on the cobbles
    out.places.push(p);
    blob(out, x, D0, z);
  });
};

/** the golden procession walks FORWARD toward the church (S7a) — no treadmill, feet
 *  stepping while the body travels; the priest waits at the church door */
const processionCrowd = (cam: CamInfo, t: number, f: number, out: Stage) => {
  for (let k = 0; k < 5; k++) {
    const p = processionAt(f, k), i = 3040 + k;
    const mirror = cam.right.x < 0;
    out.places.push(person(cam, { i, o: WALKER(k + 5), okey: `proc${k}` }, p.x, D0, p.z, { side: p.moving, mirror },
      { mode: "stand", expr: "nervous", blink: lidAt(t, i) },
      { mode: "march", phase: (t * 0.55 + k * 0.37) % 1, expr: "nervous", blink: lidAt(t, i) }));
    blob(out, p.x, D0, p.z);
  }
  out.places.push(person(cam, { i: 3050, o: PRIEST_O, okey: "priest" }, -13.5, D0, -13, { side: false, mirror: false },
    { mode: "stand", expr: "stern", blink: lidAt(t, 3050) }, {}));
  blob(out, -13.5, D0, -13);
};

/** the three musicians ON the stage (y = 1, the stage top): arms moving with the beat
 *  (wave oscillates), the drum / fiddle / horn are 3D props in the world (world.ts) */
const musicianRow = (cam: CamInfo, t: number, f: number, out: Stage) => {
  for (let k = 0; k < 3; k++) {
    const i = 3060 + k, x = -2 + k * 2;
    out.places.push(person(cam, { i, o: MUSICIAN_O, okey: `music${k}` }, x, 1, -9, { side: false, mirror: false },
      { mode: "stand", expr: "grin", blink: lidAt(t, i), wave: 0.5 + 0.5 * Math.sin(t * 5 + k * 2) }, {}));
  }
};

/** sparkle burst when the crowd doubles at "50" (719f) — the dance is spreading */
const spreadSparkleFx = (f: number, out: Stage) => {
  if (f >= FIFTY && f < FIFTY + 30) {
    const u = q((f - FIFTY) / 30, 30);
    out.fx.push({ key: `spread${u}`, cw: 300, ch: 300, draw: (p) => fxStars(p, u), x: 0, y: 2.2, z: -2, w: 1.4, h: 1.4 });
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
      // the money shot: Troffea dancing wildly from frame 0 (S1a is her close-up),
      // the square wide with three dancers (S1b), then Troffea medium (S1c) — dazed,
      // arms up, she cannot stop
      if (f < 60) {
        out.places.push(person(cam, { i: 3000, o: TROFFEA_O, okey: "troffea" }, TROFFEA_HOME[0], D0, TROFFEA_HOME[1], { side: false, mirror: false },
          { mode: "march", phase: (t * 2.2) % 1, expr: "dazed", blink: lidAt(t, 3000, [DANCING1 / FPS]), wave: 1, headTilt: -0.08 }, {}));
      } else if (f < 120) {
        dancerAt(cam, t, f, out, 0, { i: 3000, o: TROFFEA_O, okey: "troffea" }, -1.5, -1);
        dancerAt(cam, t, f, out, 1, { i: 3011, o: WALKER(1), okey: "dancer1" }, 2, -2);
        dancerAt(cam, t, f, out, 2, { i: 3012, o: WALKER(2), okey: "dancer2" }, 0.5, 2.5);
      } else {
        out.places.push(person(cam, { i: 3000, o: TROFFEA_O, okey: "troffea" }, TROFFEA_HOME[0], D0, TROFFEA_HOME[1], { side: false, mirror: false },
          { mode: "march", phase: (t * 2.0) % 1, expr: "dazed", blink: lidAt(t, 3000, [DANCING2 / FPS]), wave: 1, headTilt: -0.08 }, {}));
        blob(out, TROFFEA_HOME[0], D0, TROFFEA_HOME[1]);
        dancerAt(cam, t, f, out, 1, { i: 3011, o: WALKER(1), okey: "dancer1" }, 2.5, -2.5);
      }
      break;
    case "setting":
      if (f < 373) {
        // the square wide: Troffea dancing at the north edge, her husband pleading
        // beside her (arms up, nervous), two neighbours watching — the world is the
        // subject, people give it scale
        troffeaAt(cam, t, f, out, "dazed", true);
        out.places.push(person(cam, { i: 3001, o: HUSBAND_O, okey: "husband" }, -1.2, D0, -2.2, { side: false, mirror: false },
          { mode: "stand", expr: f >= BEGGED - 2 ? "nervous" : "neutral", blink: lidAt(t, 3001, [BEGGED / FPS]), wave: f >= BEGGED - 2 ? 1 : undefined, headTilt: 0.12 }, {}));
        blob(out, -1.2, D0, -2.2);
        out.places.push(person(cam, { i: 3002, o: WALKER(3), okey: "watch1" }, 3.5, D0, -1, { side: false, mirror: false },
          { mode: "stand", expr: "shock", blink: lidAt(t, 3002, [TROFFEA / FPS]) }, {}));
        blob(out, 3.5, D0, -1);
        out.places.push(person(cam, { i: 3003, o: WALKER(4), okey: "watch2" }, -4.5, D0, 1.5, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 3003) }, {}));
        blob(out, -4.5, D0, 1.5);
      } else {
        // Troffea DANCES FORWARD across the square (tracked by the camera) and the
        // neighbours join at "dancing" (572f) — the husband keeps pleading from the
        // square's edge, watching her go
        troffeaAt(cam, t, f, out, "dazed", true);
        out.places.push(person(cam, { i: 3001, o: HUSBAND_O, okey: "husband" }, -1.2, D0, -2.2, { side: false, mirror: false },
          { mode: "stand", expr: "nervous", blink: lidAt(t, 3001), wave: 1, headTilt: 0.12 }, {}));
        blob(out, -1.2, D0, -2.2);
        if (f >= WATCHED) danceCrew(cam, t, f, out, 4, WATCHED);
      }
      break;
    case "action":
      if (f < FOURHUNDRED) {
        // the dance spreads: the crowd circles the square, the count climbing —
        // Troffea among them, dazed; sparkles as the crowd doubles at "50" (719f)
        dancerAt(cam, t, f, out, 0, { i: 3000, o: TROFFEA_O, okey: "troffea" }, danceAt(f, 0).x, danceAt(f, 0).z);
        danceCrew(cam, t, f, out, 5, 572, true);
        spreadSparkleFx(f, out);
      } else {
        // the high angle: the WHOLE square spinning — 12 dancers circling, Troffea
        // among them, the houses and the church around them
        dancerAt(cam, t, f, out, 0, { i: 3000, o: TROFFEA_O, okey: "troffea" }, danceAt(f, 0).x, danceAt(f, 0).z);
        danceCrew(cam, t, f, out, 11, 572, true);
      }
      break;
    case "snap":
      if (f < HEARTS) {
        // dancers collapse on the cobbles ON SCREEN at "collapsed" (923f), staggered
        // — two keep dancing, dazed, behind them; Troffea dances on at the edge
        fallCrew(cam, t, f, out);
        // two keep dancing, dazed, behind the fallen — placed explicitly in front of
        // the S4a camera axis (danceAt centres 5/6 sit ~30 deg off-axis, out of frame)
        dancerAt(cam, t, f, out, 5, { i: 3015, o: WALKER(5), okey: "dancer5" }, -2, -3.5);
        dancerAt(cam, t, f, out, 6, { i: 3016, o: WALKER(6), okey: "dancer6" }, 2.5, -3);
        dancerAt(cam, t, f, out, 0, { i: 3000, o: TROFFEA_O, okey: "troffea" }, -2.5, 2.5);
      } else {
        // the close-up: a dancer clutches his heart (shock, hand at chest) and falls
        // at "hearts" (1037f) — Troffea behind him, still dancing, dazed
        const fu = smooth((f - HEARTS) / 20);
        const p: Place & { tierKey: string } = person(cam, { i: 3033, o: WALKER(7), okey: "heart" }, 0, D0, -2, { side: false, mirror: false },
          { mode: fu > 0.5 ? "fall" : "stand", phase: 0, expr: fu > 0.5 ? "pained" : "shock", blink: lidAt(t, 3033, [HEARTS / FPS]), wave: fu > 0.5 ? undefined : 1, headTilt: -0.1 }, {});
        p.roll = fu * 1.35;
        out.places.push(p);
        blob(out, 0, D0, -2);
        dancerAt(cam, t, f, out, 0, { i: 3000, o: TROFFEA_O, okey: "troffea" }, -3.5, -3.5);
      }
      break;
    case "deadpan":
      if (f < UNLUCKILY) {
        // "Luckily, the city council had a plan" — the three councilmen at the stage,
        // the middle one gesturing grandly; Troffea + one dancer still dancing behind
        // them, dazed, in front of the stage
        for (let k = 0; k < 3; k++) {
          out.places.push(person(cam, { i: 3070 + k, o: COUNCIL_O, okey: `council${k}` }, -1.5 + k * 1.5, D0, -6.5, { side: false, mirror: false },
            { mode: "stand", expr: f >= LUCKILY - 2 ? "smile" : "stern", blink: lidAt(t, 3070 + k, [LUCKILY / FPS]), wave: k === 1 && f >= LUCKILY - 2 ? 1 : undefined }, {}));
          blob(out, -1.5 + k * 1.5, D0, -6.5);
        }
        dancerAt(cam, t, f, out, 0, { i: 3000, o: TROFFEA_O, okey: "troffea" }, -2.5, -6.8);
        dancerAt(cam, t, f, out, 1, { i: 3011, o: WALKER(1), okey: "dancer1" }, 3, -6.8);
      } else {
        // "Unluckily, the plan was to hire more musicians" — the close-up: the middle
        // councilman stares, deadpan, the musicians behind him on the stage
        out.places.push(person(cam, { i: 3071, o: COUNCIL_O, okey: "council1" }, 0, D0, -6.5, { side: false, mirror: false },
          { mode: "stand", expr: f >= UNLUCKILY - 2 ? "stern" : "smile", blink: lidAt(t, 3071, [UNLUCKILY / FPS, MUSICIANS / FPS]), headTilt: -0.06 }, {}));
        blob(out, 0, D0, -6.5);
        musicianRow(cam, t, f, out);
      }
      break;
    case "explain":
      if (f < STAGE_W) {
        // THE CUTAWAY (S6a): the wooden stage, the three musicians playing, the
        // dancers moving in front of it — clean, like the es puter bucket cutaway.
        // Dancers stand EXPLICITLY in front of the stage (danceAt centres sit behind
        // the S6a camera or ~30 deg off-axis, so they never appeared in the frame)
        musicianRow(cam, t, f, out);
        dancerAt(cam, t, f, out, 0, { i: 3000, o: TROFFEA_O, okey: "troffea" }, -3, -5.5);
        dancerAt(cam, t, f, out, 1, { i: 3011, o: WALKER(1), okey: "dancer1" }, -1, -6);
        dancerAt(cam, t, f, out, 2, { i: 3012, o: WALKER(2), okey: "dancer2" }, 1, -5.5);
        dancerAt(cam, t, f, out, 3, { i: 3013, o: WALKER(3), okey: "dancer3" }, 3, -6);
      } else {
        // the doctor points at a dancer, stern — "the real cause was mass hysteria"
        // — Troffea is the dancer he points at, one more dancer beside her
        out.places.push(person(cam, { i: 3080, o: DOCTOR_O, okey: "doctor" }, 1, D0, -5, { side: false, mirror: false },
          { mode: "stand", expr: f >= HYSTERIA - 2 ? "stern" : "neutral", blink: lidAt(t, 3080, [HYSTERIA / FPS]), wave: f >= HYSTERIA - 2 ? 1 : undefined }, {}));
        blob(out, 1, D0, -5);
        dancerAt(cam, t, f, out, 0, { i: 3000, o: TROFFEA_O, okey: "troffea" }, -1, -6.5);
        dancerAt(cam, t, f, out, 1, { i: 3011, o: WALKER(1), okey: "dancer1" }, 0.5, -7);
      }
      break;
    case "consequence":
      if (f < CHAPEL_W) {
        // the golden procession walks toward the church — the survivors, the priest
        // waiting at the door; the square behind them is empty at last
        processionCrowd(cam, t, f, out);
        out.places.push(person(cam, { i: 3000, o: TROFFEA_O, okey: "troffea" }, -2, D0, -2, { side: false, mirror: false },
          { mode: "stand", expr: "nervous", blink: lidAt(t, 3000) }, {}));
        blob(out, -2, D0, -2);
      } else {
        // the chapel on the hill: two survivors standing, heads bowed, praying — the
        // priest beside them; golden light, the dance is over. They stand IN FRONT of
        // the chapel door (z=-53.5, on the mound slope, y ~3.15-3.23) — the chapel nave
        // spans z -60.5..-55.5, so at z=-56.5 they were INSIDE the building and invisible
        out.places.push(person(cam, { i: 3040, o: WALKER(8), okey: "surv1" }, 40.3, 3.15, -53.5, { side: false, mirror: false },
          { mode: "stand", expr: "relief", blink: lidAt(t, 3040, [CHAPEL_W / FPS]), headTilt: 0.25 }, {}));
        blob(out, 40.3, 3.15, -53.5);
        out.places.push(person(cam, { i: 3041, o: WALKER(9), okey: "surv2" }, 43.7, 3.15, -53.5, { side: false, mirror: false },
          { mode: "stand", expr: "relief", blink: lidAt(t, 3041), headTilt: 0.25 }, {}));
        blob(out, 43.7, 3.15, -53.5);
        out.places.push(person(cam, { i: 3050, o: PRIEST_O, okey: "priest" }, 42, 3.23, -53.8, { side: false, mirror: false },
          { mode: "stand", expr: "stern", blink: lidAt(t, 3050) }, {}));
        blob(out, 42, 3.23, -53.8);
      }
      break;
    case "callback":
      if (f < ENDCARD_AT) {
        // echo of the hook in golden light: Troffea ALONE in the empty square,
        // standing still at last — the ban has worked; a neighbour watches from the
        // square's edge, relieved
        out.places.push(person(cam, { i: 3000, o: TROFFEA_O, okey: "troffea" }, TROFFEA_HOME[0], D0, TROFFEA_HOME[1], { side: false, mirror: false },
          { mode: "stand", expr: f >= REMEMBER - 2 ? "smile" : "dazed", blink: lidAt(t, 3000, [REMEMBER / FPS, DROPPED / FPS]) }, {}));
        blob(out, TROFFEA_HOME[0], D0, TROFFEA_HOME[1]);
        out.places.push(person(cam, { i: 3001, o: HUSBAND_O, okey: "husband" }, -4.5, D0, 2.5, { side: false, mirror: false },
          { mode: "stand", expr: "relief", blink: lidAt(t, 3001) }, {}));
        blob(out, -4.5, D0, 2.5);
      } else {
        // the close-up: Troffea + the golden light — the END CARD (Subscribe / Like /
        // Share) floats over the last 5 s as an HTML overlay in DancingPlagueEasy.tsx
        out.places.push(person(cam, { i: 3000, o: TROFFEA_O, okey: "troffea" }, TROFFEA_HOME[0], D0, TROFFEA_HOME[1], { side: false, mirror: false },
          { mode: "stand", expr: f >= DROPPED - 2 ? "smile" : "dazed", blink: lidAt(t, 3000, [DROPPED / FPS]) }, {}));
      }
      break;
    default: break;
  }
  void DANCING3; void FIFTY; void KID;
  return out;
};
export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
