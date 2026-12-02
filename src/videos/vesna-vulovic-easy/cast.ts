// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for Vesna Vulović 1972.
// Vesna in her JAT uniform (navy), 1970s passengers, Bruno Honke the villager-medic,
// the rescuers in winter coats, the doctors in white coats, and the villagers of
// Srbská Kamenice in winter clothes. Cards live on the NOINK layer so the world ink
// pass never outlines their quads.
// Every crowd is 4-6 people, never one lonely figure (Kondo 1 Des 2026) — except the
// deliberate solitude beats: Vesna's shocked face in the S1a close-up (the face is
// the subject), the tumbling tail in S1b/S4a (the plane is the subject), and the
// clean snow-mattress cutaway (S6, no people at all except the rag doll — like the
// es puter cutaway in the reference video).
// KUALITAS REFERENSI — VIDEO ES PUTER: characters are BIG in frame (medium/close-up
// dominant, 60-70% of frame height) — the cameras in story.ts sit close for that; the
// cast here keeps everyone whole and readable at those distances.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, townsfolk, soldier, KID, fxStars, fxShadow, fxContact,
  Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import {
  FPS, D0, SHOTS, smooth, clamp01, FELL, LIVED, VESNA, JANUARY, BOARDED, STOCKHOLM,
  BELGRADE, MIXED, STEWARDESS, MINUTES46, EXPLOSION, THREEPCS, SUCKED, SKY, BUT, PINNED,
  FOODCART, TAIL_W, CRASHED, FOREST, MATTRESS, LUCKILY, BRUNO, SCREAMING, WRECKAGE,
  UNLUCKILY, BROKEN, RIBS, WHY, SHIELD, SECOND, SLOWED, THIRD, PASSOUT, LIMP,
  RAGDOLL, BURST, COMA, WALKED, LIMP2, GUINNESS, MEDAL, PARACHUTE, DESKJOB, LIVED66,
  REMEMBER, STRONGEST, SOMETIMES, WRONGPLACE, RIGHTANGLE, ENDCARD_AT,
  vesnaWalk, rescuerWalk, hospitalWalk,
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
/** Vesna Vulović in her JAT uniform: navy jacket + skirt, white blouse, navy cap,
 *  brown hair. The toon hat set has no scarf — the navy cap reads as her uniform hat. */
const VESNA_O: Outfit = { jacket: "#1f3a6b", pants: "#1f3a6b", boots: "#2a201a", hat: "cap", cap: "#1f3a6b", hair: "#6a4a2a", skin: "#e8b88a" };
/** 1970s passengers: mustard, brown, green, grey-blue */
const PASSENGER_A: Outfit = { jacket: "#d8a03c", pants: "#4a4a4a", boots: "#2a201a", hat: "cap", cap: "#7a4a2a", hair: "#3a2a1a", skin: "#e8b88a" };
const PASSENGER_B: Outfit = { jacket: "#7a4a2a", pants: "#2f3a4a", boots: "#2a201a", hat: "cap", cap: "#d8a03c", hair: "#1a1a1a", skin: "#d0a080" };
const PASSENGER_C: Outfit = { jacket: "#4a7a3a", pants: "#3b4a6b", boots: "#2a201a", hat: "cap", cap: "#4a7a3a", hair: "#8a6a4a", skin: "#e8b88a" };
const PASSENGER_D: Outfit = { jacket: "#5a6a7a", pants: "#3d4440", boots: "#2a201a", hat: "cap", cap: "#5a6a7a", hair: "#2a2a2a", skin: "#c89878" };
const PASSENGER_KID: Outfit = { jacket: "#c8323a", pants: "#3b5b9a", boots: "#f4f1ea", hat: "cap", cap: "#2f7a3a", build: "kid", hair: "#6a4a2a", skin: "#e8b88a" };
/** Bruno Honke: older villager, former army medic — brown winter coat, grey hair and cap */
const BRUNO_O: Outfit = { jacket: "#6a4a2a", pants: "#4a4a4a", boots: "#2a201a", hat: "cap", cap: "#8a8a8a", hair: "#b8b8b8", skin: "#e8b88a" };
/** the rescuers: dark winter coats, red caps */
const RESCUER_O: Outfit = { jacket: "#3a3a4a", pants: "#2a2a3a", boots: "#2a201a", hat: "cap", cap: "#c8323a", hair: "#2a2a2a", skin: "#e8b88a" };
/** the doctors: white coats */
const DOCTOR_O: Outfit = { jacket: "#f4f1ea", pants: "#3d4440", boots: "#2a201a", hat: "cap", cap: "#f4f1ea", hair: "#2a2a2a", skin: "#e8b88a" };
/** villagers of Srbská Kamenice in winter clothes */
const VILLAGER_A: Outfit = { jacket: "#c8323a", pants: "#3d4440", boots: "#2a201a", hat: "cap", cap: "#2f7a3a", hair: "#3a2a1a", skin: "#e8b88a" };
const VILLAGER_B: Outfit = { jacket: "#2f7a3a", pants: "#3b4a6b", boots: "#2a201a", hat: "cap", cap: "#c8323a", hair: "#8a6a4a", skin: "#d0a080" };
const VILLAGER_C: Outfit = { jacket: "#3b5b9a", pants: "#2f3a4a", boots: "#2a201a", hat: "cap", cap: "#d8a03c", hair: "#1a1a1a", skin: "#e8b88a" };
const VILLAGER_D: Outfit = { jacket: "#d8a03c", pants: "#4a4a4a", boots: "#2a201a", hat: "cap", cap: "#3b5b9a", hair: "#6a4a2a", skin: "#c89878" };
/** the rag doll in the S6 cutaway: a small bright-red figure lying limp on the mattress */
const RAGDOLL_O: Outfit = { jacket: "#c8323a", pants: "#c8323a", boots: "#f4f1ea", hat: "cap", cap: "#ffc72c", build: "kid", hair: "#6a4a2a", skin: "#f4d0a8" };
const WALKER = (v: number) => townsfolk(v);

/** Vesna walks FORWARD on the tarmac toward the DC-9 in S2b — walk cycle + forward
 *  travel, never in place. */
const vesnaAt = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr) => {
  const w = vesnaWalk(f);
  const walking = f >= 360 && f < 514 && w.moving;
  const x = f < 360 ? -18 : w.x, z = f < 360 ? -12 : w.z;
  const dx = -8, dz = -6, mirror = dx * cam.right.x + dz * cam.right.z < 0;
  out.places.push(person(cam, { i: 4000, o: VESNA_O, okey: "vesna" }, x, D0, z, { side: walking, mirror },
    { mode: "stand", expr, blink: lidAt(t, 4000, [BOARDED / FPS, STOCKHOLM / FPS]), headTilt: expr === "shock" ? -0.08 : 0 },
    { mode: "march", phase: (t * 1.6) % 1, expr, blink: lidAt(t, 4000) }));
  blob(out, x, D0, z);
};

/** Bruno + the rescuers march FORWARD through the snow toward the wreckage in S5a */
const rescuerCrew = (cam: CamInfo, t: number, f: number, out: Stage) => {
  const os = [BRUNO_O, RESCUER_O, RESCUER_O, RESCUER_O];
  for (let k = 0; k < 4; k++) {
    const p = rescuerWalk(f, k), i = 4010 + k;
    const mirror = cam.right.x < 0; // marching -x: mirror when -x is camera-left
    out.places.push(person(cam, { i, o: os[k], okey: `rescuer${k}` }, p.x, D0, p.z, { side: p.moving, mirror },
      { mode: "stand", expr: k === 0 ? "nervous" : "neutral", blink: lidAt(t, i) },
      { mode: "march", phase: (t * 1.6 + k * 0.2) % 1, expr: k === 0 ? "nervous" : "neutral", blink: lidAt(t, i) }));
    blob(out, p.x, D0, p.z);
  }
};

/** Vesna walks OUT of the hospital in S7a — slow, with a limp (a slight roll) */
const hospitalAt = (cam: CamInfo, t: number, f: number, out: Stage) => {
  const w = hospitalWalk(f);
  const walking = f >= 1760 && f < 1977 && w.moving;
  const x = f < 1760 ? -26 : w.x, z = f < 1760 ? 15.5 : w.z;
  const dx = 6, dz = 2, mirror = dx * cam.right.x + dz * cam.right.z < 0;
  out.places.push(person(cam, { i: 4020, o: VESNA_O, okey: "vesna" }, x, D0, z, { side: walking, mirror },
    { mode: "stand", expr: f >= WALKED - 2 ? "grin" : "smile", blink: lidAt(t, 4020, [WALKED / FPS, LIMP2 / FPS]) },
    { mode: "march", phase: (t * 1.1) % 1, expr: "smile", blink: lidAt(t, 4020) }));
  blob(out, x, D0, z);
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
        // S1a: the money shot — Vesna's SHOCKED face in the cabin from frame 0,
        // the food cart beside her (the seated passengers are out of this tight frame)
        out.places.push(person(cam, { i: 4000, o: VESNA_O, okey: "vesna" }, 0.8, D0, -30, { side: false, mirror: false },
          { mode: "stand", expr: f >= FELL - 2 ? "shock" : "nervous", blink: lidAt(t, 4000, [FELL / FPS, LIVED / FPS]), headTilt: -0.08 }, {}));
        blob(out, 0.8, D0, -30);
      }
      // S1b (f >= 60): the tail tumbling in the sky — no people, the plane is the subject
      break;
    case "setting":
      if (f < 360) {
        // S2a: the airport wide — MANY passengers on the tarmac near the DC-9,
        // Vesna among them, two crew by the plane door
        const crowd: [number, number, number, Outfit, string, Expr][] = [
          [-22, -13, 4003, VESNA_O, "vesna", "smile"], [-24, -14, 4004, PASSENGER_A, "pax1", "neutral"],
          [-20, -15, 4005, PASSENGER_B, "pax2", "smile"], [-26, -12, 4006, PASSENGER_C, "pax3", "neutral"],
          [-21, -11, 4007, PASSENGER_D, "pax4", "grin"], [-23, -16, 4008, PASSENGER_KID, "paxkid", "grin"],
          [-28, -17, 4009, VESNA_O, "crew1", "neutral"], [-27, -18, 4010, PASSENGER_C, "crew2", "smile"],
        ];
        crowd.forEach(([x, z, i, o, key, expr]) => {
          out.places.push(person(cam, { i, o, okey: key }, x, D0, z, { side: false, mirror: false },
            { mode: "stand", expr, blink: lidAt(t, i, [VESNA / FPS, JANUARY / FPS]) }, {}));
          blob(out, x, D0, z);
        });
      } else {
        // S2b: Vesna WALKS FORWARD on the tarmac toward the plane; two passengers
        // watch from near the terminal
        vesnaAt(cam, t, f, out, f >= BOARDED - 2 ? "smile" : "neutral");
        out.places.push(person(cam, { i: 4004, o: PASSENGER_A, okey: "pax1" }, -20, D0, -14, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 4004) }, {}));
        blob(out, -20, D0, -14);
        out.places.push(person(cam, { i: 4005, o: PASSENGER_B, okey: "pax2" }, -16, D0, -16, { side: false, mirror: false },
          { mode: "stand", expr: "smile", blink: lidAt(t, 4005, [STOCKHOLM / FPS]) }, {}));
        blob(out, -16, D0, -16);
      }
      break;
    case "action":
      if (f < EXPLOSION) {
        // S3a: the cabin calm — four passengers SEATED, Vesna standing in the aisle
        // serving with the food cart, smiling
        const seated: [number, number, number, Outfit, string][] = [
          [-0.6, -28.9, 4011, PASSENGER_A, "seat1"], [-1.2, -28.9, 4012, PASSENGER_B, "seat2"],
          [-0.6, -30.5, 4013, PASSENGER_C, "seat3"], [-1.2, -30.5, 4014, PASSENGER_D, "seat4"],
        ];
        seated.forEach(([x, z, i, o, key]) => {
          out.places.push(person(cam, { i, o, okey: key }, x, D0, z, { side: false, mirror: false },
            { mode: "sit", expr: "neutral", blink: lidAt(t, i) }, {}));
        });
        out.places.push(person(cam, { i: 4000, o: VESNA_O, okey: "vesna" }, 0.8, D0, -30, { side: false, mirror: false },
          { mode: "stand", expr: "smile", blink: lidAt(t, 4000, [MINUTES46 / FPS]), wave: 1 }, {}));
        blob(out, 0.8, D0, -30);
      } else {
        // S3b: the explosion seen from the ground — three villagers at the forest
        // edge point up at the breaking plane, shocked
        const pointing: [number, number, number, Outfit, string][] = [
          [4, 4, 4015, VILLAGER_A, "point1"], [6, 2, 4016, VILLAGER_B, "point2"],
          [2, 6, 4017, VILLAGER_C, "point3"],
        ];
        pointing.forEach(([x, z, i, o, key]) => {
          out.places.push(person(cam, { i, o, okey: key }, x, D0, z, { side: false, mirror: false },
            { mode: "stand", expr: "shock", blink: lidAt(t, i, [EXPLOSION / FPS, THREEPCS / FPS]), wave: f >= EXPLOSION - 2 ? 1 : undefined }, {}));
          blob(out, x, D0, z);
        });
      }
      break;
    case "snap":
      if (f < CRASHED) {
        // S4a: the tail falling — two villagers at the forest edge watch the sky, shocked
        out.places.push(person(cam, { i: 4015, o: VILLAGER_A, okey: "point1" }, 10, D0, 6, { side: false, mirror: false },
          { mode: "stand", expr: "shock", blink: lidAt(t, 4015, [PINNED / FPS, TAIL_W / FPS]), wave: f >= PINNED - 2 ? 1 : undefined }, {}));
        blob(out, 10, D0, 6);
        out.places.push(person(cam, { i: 4016, o: VILLAGER_B, okey: "point2" }, 12, D0, 3, { side: false, mirror: false },
          { mode: "stand", expr: "nervous", blink: lidAt(t, 4016) }, {}));
        blob(out, 12, D0, 3);
      } else {
        // S4b: the wreckage in the snow — three villagers at the forest edge look
        // toward the crash, shocked and nervous
        const watching: [number, number, number, Outfit, string, Expr][] = [
          [10, 6, 4018, VILLAGER_A, "watch1", "shock"], [13, 3, 4019, VILLAGER_B, "watch2", "nervous"],
          [8, 9, 4020, VILLAGER_C, "watch3", "shock"],
        ];
        watching.forEach(([x, z, i, o, key, expr]) => {
          out.places.push(person(cam, { i, o, okey: key }, x, D0, z, { side: false, mirror: false },
            { mode: "stand", expr, blink: lidAt(t, i, [CRASHED / FPS, FOREST / FPS]) }, {}));
          blob(out, x, D0, z);
        });
      }
      break;
    case "deadpan":
      if (f < UNLUCKILY) {
        // S5a: "Luckily, Bruno Honke…" — Bruno + the rescuers march INTO the snow
        // toward the wreckage; two villagers watch from the village edge
        rescuerCrew(cam, t, f, out);
        out.places.push(person(cam, { i: 4021, o: VILLAGER_A, okey: "watchres1" }, 16, D0, 10, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 4021, [BRUNO / FPS]) }, {}));
        blob(out, 16, D0, 10);
        out.places.push(person(cam, { i: 4022, o: VILLAGER_D, okey: "watchres2" }, 18, D0, 6, { side: false, mirror: false },
          { mode: "stand", expr: "nervous", blink: lidAt(t, 4022) }, {}));
        blob(out, 18, D0, 6);
      } else {
        // S5b: "Unluckily, almost every bone…" — the close-up: Bruno beside Vesna
        // SITTING UP on the stretcher (dazed — the "fall" pose cannot lie a card
        // flat, it only splays the limbs, so a sitting pose is used), the doctor
        // pointing at her, stern; a rescuer stands by with the food cart that pinned her
        out.places.push(person(cam, { i: 4000, o: VESNA_O, okey: "vesna" }, 1, 0.35, 1, { side: false, mirror: false },
          { mode: "sit", expr: "dazed", blink: lidAt(t, 4000, [BROKEN / FPS]) }, {}));
        out.places.push(person(cam, { i: 4010, o: BRUNO_O, okey: "bruno" }, 2.0, D0, 0.0, { side: false, mirror: false },
          { mode: "stand", expr: "nervous", blink: lidAt(t, 4010, [SCREAMING / FPS]), headTilt: -0.15 }, {}));
        blob(out, 2.0, D0, 0.0);
        out.places.push(person(cam, { i: 4023, o: DOCTOR_O, okey: "doctor" }, 0.3, D0, 2.0, { side: false, mirror: false },
          { mode: "stand", expr: f >= UNLUCKILY - 2 ? "stern" : "neutral", blink: lidAt(t, 4023, [UNLUCKILY / FPS, RIBS / FPS]), wave: f >= UNLUCKILY - 2 ? 1 : undefined }, {}));
        blob(out, -0.5, D0, 2.8);
        out.places.push(person(cam, { i: 4024, o: RESCUER_O, okey: "rescuer" }, 3.2, D0, 0.2, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 4024) }, {}));
        blob(out, 3.2, D0, 0.2);
      }
      break;
    case "explain":
      // THE CUTAWAY (S6): the giant snow mattress + the model tail + the RAG DOLL
      // lying limp on the mattress — the doll is the only "person" in frame, and
      // it is the point of the shot. The card is rolled 90° so the doll LIES FLAT
      // on the mattress (the "fall" mode alone only splays the limbs on an upright
      // card); the feet sit at the mattress centre and the body extends toward the
      // camera's left, still on the mattress.
      out.places.push({ ...person(cam, { i: 4025, o: RAGDOLL_O, okey: "ragdoll" }, -13.6, 1.0, 13.8, { side: false, mirror: false },
        { mode: "fall", expr: "dazed", blink: lidAt(t, 4025, [LIMP / FPS, RAGDOLL / FPS]) }, {}, 0.55), roll: Math.PI / 2 });
      break;
    case "consequence":
      if (f < GUINNESS) {
        // S7a: out of the hospital — Vesna walks out with a limp, three doctors
        // applaud, two villagers watch
        hospitalAt(cam, t, f, out);
        const doctors: [number, number, number, string][] = [
          [-24, 16, 4026, "doc1"], [-22, 18, 4027, "doc2"], [-26, 18, 4028, "doc3"],
        ];
        doctors.forEach(([x, z, i, key]) => {
          out.places.push(person(cam, { i, o: DOCTOR_O, okey: key }, x, D0, z, { side: false, mirror: false },
            { mode: "stand", expr: "grin", blink: lidAt(t, i, [WALKED / FPS]), wave: f >= WALKED - 2 ? 1 : undefined }, {}));
          blob(out, x, D0, z);
        });
        out.places.push(person(cam, { i: 4029, o: VILLAGER_B, okey: "hospvill" }, -22, D0, 14, { side: false, mirror: false },
          { mode: "stand", expr: "smile", blink: lidAt(t, 4029) }, {}));
        blob(out, -20, D0, 16);
      } else {
        // S7b: the MEDAL CEREMONY — Vesna on the small stage holding her medal up,
        // the crowd cheering around the stage
        out.places.push(person(cam, { i: 4000, o: VESNA_O, okey: "vesna" }, 24, 0.6, 12, { side: false, mirror: false },
          { mode: "stand", expr: f >= MEDAL - 2 ? "grin" : "smile", blink: lidAt(t, 4000, [GUINNESS / FPS, MEDAL / FPS]), wave: f >= MEDAL - 2 ? 1 : undefined }, {}));
        const crowd: [number, number, number, Outfit, string, Expr][] = [
          [21, 14, 4030, VILLAGER_A, "cheer1", "grin"], [27, 14, 4031, VILLAGER_B, "cheer2", "laugh"],
          [22, 10, 4032, VILLAGER_C, "cheer3", "grin"], [26, 10, 4033, VILLAGER_D, "cheer4", "laugh"],
          [20, 12, 4034, PASSENGER_KID, "cheerkid1", "grin"], [28, 12, 4035, PASSENGER_KID, "cheerkid2", "laugh"],
        ];
        crowd.forEach(([x, z, i, o, key, expr]) => {
          out.places.push(person(cam, { i, o, okey: key }, x, D0, z, { side: false, mirror: false },
            { mode: "stand", expr, blink: lidAt(t, i, [MEDAL / FPS]), wave: f >= MEDAL - 2 ? 1 : undefined }, {}));
          blob(out, x, D0, z);
        });
      }
      break;
    case "callback":
      if (f < ENDCARD_AT) {
        // S8a: echo of the hook in golden light — Vesna walking in the village,
        // smiling, villagers around her
        const u = smooth((f - 2077) / 150);
        const vx = 24 + 4 * u, vz = 10 - 2 * u, moving = u > 0.005 && u < 0.995;
        const mirror = cam.right.x < 0;
        out.places.push(person(cam, { i: 4000, o: VESNA_O, okey: "vesna" }, vx, D0, vz, { side: moving, mirror },
          { mode: "stand", expr: "smile", blink: lidAt(t, 4000, [REMEMBER / FPS]) },
          { mode: "march", phase: (t * 1.2) % 1, expr: "smile", blink: lidAt(t, 4000) }));
        blob(out, vx, D0, vz);
        const golden: [number, number, number, Outfit, string, Expr][] = [
          [26, 6, 4036, VILLAGER_A, "gold1", "smile"], [30, 10, 4037, VILLAGER_B, "gold2", "grin"],
          [24, 6, 4038, VILLAGER_C, "gold3", "smile"], [31, 6, 4039, VILLAGER_D, "gold4", "grin"],
          [28, 11, 4040, PASSENGER_KID, "goldkid", "grin"],
        ];
        golden.forEach(([x, z, i, o, key, expr]) => {
          out.places.push(person(cam, { i, o, okey: key }, x, D0, z, { side: false, mirror: false },
            { mode: "stand", expr, blink: lidAt(t, i, [STRONGEST / FPS]) }, {}));
          blob(out, x, D0, z);
        });
      } else {
        // S8b: the close-up — Vesna smiling, a kid beside her — the END CARD
        // (Subscribe / Like / Share) floats over the last 4.5 s as an HTML overlay
        // in VesnaVulovicEasy.tsx
        out.places.push(person(cam, { i: 4000, o: VESNA_O, okey: "vesna" }, 28, D0, 8, { side: false, mirror: false },
          { mode: "stand", expr: f >= RIGHTANGLE - 2 ? "grin" : "smile", blink: lidAt(t, 4000, [RIGHTANGLE / FPS]) }, {}));
        blob(out, 28, D0, 8);
        out.places.push(person(cam, { i: 4040, o: PASSENGER_KID, okey: "goldkid" }, 30, D0, 9.5, { side: false, mirror: false },
          { mode: "stand", expr: "grin", blink: lidAt(t, 4040) }, {}));
        blob(out, 30, D0, 9.5);
      }
      break;
    default: break;
  }
  void FELL; void LIVED; void VESNA; void JANUARY; void BOARDED; void STOCKHOLM;
  void BELGRADE; void MIXED; void STEWARDESS; void MINUTES46; void EXPLOSION; void THREEPCS;
  void SUCKED; void SKY; void BUT; void PINNED; void FOODCART; void TAIL_W; void CRASHED;
  void FOREST; void MATTRESS; void LUCKILY; void BRUNO; void SCREAMING; void WRECKAGE;
  void UNLUCKILY; void BROKEN; void RIBS; void WHY; void SHIELD; void SECOND; void SLOWED;
  void THIRD; void PASSOUT; void LIMP; void RAGDOLL; void BURST; void COMA; void WALKED;
  void LIMP2; void GUINNESS; void MEDAL; void PARACHUTE; void DESKJOB; void LIVED66;
  void REMEMBER; void STRONGEST; void SOMETIMES; void WRONGPLACE; void RIGHTANGLE;
  return out;
};
export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
