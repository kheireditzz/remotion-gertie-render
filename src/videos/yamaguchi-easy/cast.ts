// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for Tsutomu Yamaguchi.
// Yamaguchi (29, Mitsubishi engineer, dark work suit — then bandaged, then bandages torn
// off), his boss (stout, top hat, moustache), office clerks, Hiroshima pedestrians,
// shelter colleagues, train passengers, and old Yamaguchi + family in the golden garden.
// Cards live on the NOINK layer so the world ink pass never outlines their quads.
// Every crowd is 4-6 people, never one lonely figure (Kondo 1 Des 2026) — except the
// deliberate solitude beats: Yamaguchi alone in the hook close-up (S1a, his face IS the
// subject), the fallen man alone in S3b, and the clean pond cutaway (S6a, no people at
// all — like the es puter cutaway in the reference video).
// KUALITAS REFERENSI — VIDEO ES PUTER: characters are BIG in frame (medium/close-up
// dominant, 60-70% of frame height) — the cameras in story.ts sit close for that; the
// cast here keeps everyone whole and readable at those distances.
// BANDAGE (toon has no bandage prop): the bandage is the WHITE HEAD-WRAP CAP
// (hat "cap", cap "#f4f1ea") — it reads as a white bandage wrap around the head, and it
// VANISHES on screen at the second flash (1657f) when the bandages are torn off.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, townsfolk, KID,
  fxStars, fxShadow, fxContact,
  Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import {
  FPS, D0, SHOTS, smooth, clamp01, SURVIVED, BOMB1, SECOND, YAMAGUCHI, Y1945, HIROSHIMA, MITSUBISHI,
  SIXTH, DOCKS_W, FLASH_W, GROUND, BURNED, SEE, SHELTER_W, TRAIN_W, NAGASAKI, OFFICE_W,
  BOSS_W, CITY, LUCKILY, LIVE, UNLUCKILY, BELIEVE, HERE, POND_W, SPLASH, WAVE, KM,
  DITCH_W, OFFICE2, LEFT, THEN, ELEVEN, WHITE, AGAIN, NAGASAKI2, SURVIVED2, BANDAGES,
  FEVER, ALIVE, HUNDRED60, RECOGNISED, NINETY3, NEVER, AGAIN2,
  walkAt, trainWalkAt, officeWalkAt,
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
/** Tsutomu Yamaguchi, 29, Mitsubishi marine engineer: dark work suit, black hair */
const YAMAGUCHI_O: Outfit = { jacket: "#3b3f52", pants: "#2f333f", boots: "#2a201a", hat: "hair", hair: "#1a1a1a", skin: "#f5c9a0" };
/** Yamaguchi bandaged: the same suit + a WHITE head-wrap cap (the bandage, see header) */
const YAMAGUCHI_B: Outfit = { ...YAMAGUCHI_O, hat: "cap", cap: "#f4f1ea" };
/** Yamaguchi after the second blast: bandages torn off, jacket rumpled grey, dazed */
const YAMAGUCHI_T: Outfit = { jacket: "#55555e", pants: "#3b3f52", boots: "#2a201a", hat: "hair", hair: "#1a1a1a", skin: "#f5c9a0" };
/** Old Yamaguchi, 93, at peace in his garden: grey hair, green jacket */
const YAMAGUCHI_OLD: Outfit = { jacket: "#5d7a3a", pants: "#3b3f52", boots: "#4a3426", hat: "hair", hair: "#d8d8d8", skin: "#ecd0b6" };
/** The boss at Mitsubishi Nagasaki: stout, dark suit, top hat, moustache */
const BOSS_O: Outfit = { jacket: "#2a2a30", pants: "#2a2a30", boots: "#1a1a1a", hat: "tophat", moustache: "#4a3426", skin: "#f5c9a0", build: "stout" };
/** Hisako, Yamaguchi's wife: grey hair, plum dress */
const WIFE_O: Outfit = { jacket: "#7b5ac9", pants: "#3b3f52", boots: "#5a3b2a", hat: "hair", hair: "#8a8a8a", dress: "#c25a7a", skin: "#ecd0b6" };
const WALKER = (v: number) => townsfolk(v);

/** Yamaguchi standing (front) at (x, z), outfit picked by the continuity table */
const yamaFront = (cam: CamInfo, t: number, f: number, out: Stage, x: number, z: number, expr: Expr, opts: Partial<FrontOpts> = {}) => {
  const o = f >= WHITE ? YAMAGUCHI_T : f >= GROUND ? YAMAGUCHI_B : YAMAGUCHI_O;
  const okey = f >= WHITE ? "yamaT" : f >= GROUND ? "yamaB" : "yama";
  out.places.push(person(cam, { i: 3000, o, okey }, x, D0, z, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, 3000, [SURVIVED / FPS, FLASH_W / FPS, WHITE / FPS]), ...opts }, {}));
  blob(out, x, D0, z);
};
/** Yamaguchi walking FORWARD (side march, never a treadmill) along a path */
const yamaWalk = (cam: CamInfo, t: number, f: number, out: Stage, p: { x: number; z: number; moving: boolean }, k = 0) => {
  const o = f >= GROUND ? YAMAGUCHI_B : YAMAGUCHI_O;
  const okey = f >= GROUND ? "yamaB" : "yama";
  const mirror = cam.right.x < 0; // walking +x: mirror when +x is camera-left
  out.places.push(person(cam, { i: 3000, o, okey }, p.x, D0, p.z, { side: p.moving, mirror },
    { mode: "stand", expr: f >= FLASH_W - 2 ? "shock" : "neutral", blink: lidAt(t, 3000, [FLASH_W / FPS]) },
    { mode: "march", phase: (t * 1.6 + k * 0.2) % 1, expr: f >= FLASH_W - 2 ? "shock" : "neutral", blink: lidAt(t, 3000, [FLASH_W / FPS]) }));
  blob(out, p.x, D0, p.z);
};
/** a pedestrian walking a short path (forward, never treadmill) */
const walker = (cam: CamInfo, t: number, f: number, out: Stage, i: number, x0: number, z0: number, x1: number, z1: number, f0: number, dur: number, expr: Expr = "neutral", swaps: number[] = []) => {
  const u = smooth((f - f0) / dur);
  const x = x0 + (x1 - x0) * u, z = z0 + (z1 - z0) * u, moving = u > 0.005 && u < 0.995;
  const dx = x1 - x0, dz = z1 - z0;
  const mirror = dx * cam.right.x + dz * cam.right.z < 0;
  out.places.push(person(cam, { i, o: WALKER(i % 6), okey: `walk${i}` }, x, D0, z, { side: moving, mirror },
    { mode: "stand", expr, blink: lidAt(t, i, swaps) },
    { mode: "march", phase: (t * 1.4 + i * 0.31) % 1, expr, blink: lidAt(t, i, swaps) }));
  blob(out, x, D0, z);
};
/** office clerks seated at their desks (4-5, always a crowd, never one lonely figure) */
const clerks = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr = "neutral") => {
  const desks: [number, number, number][] = [
    [40, -31, 3010], [42, -31.5, 3011], [38.5, -30, 3012], [48, -31, 3013], [36.5, -30.5, 3014],
  ];
  desks.forEach(([x, z, i]) => {
    out.places.push(person(cam, { i, o: WALKER(i % 6), okey: `clerk${i}` }, x, D0, z, { side: false, mirror: false },
      { mode: "sit", expr, blink: lidAt(t, i, [UNLUCKILY / FPS, WHITE / FPS]) }, {}));
  });
};
/** sparkle burst at the pond when the stone drops */
const stoneSplashFx = (f: number, out: Stage) => {
  if (f >= POND_W && f < POND_W + 30) {
    const u = q((f - POND_W) / 30, 30);
    out.fx.push({ key: `splash${u}`, cw: 300, ch: 300, draw: (p) => fxStars(p, u), x: -42, y: 1.2, z: 34, w: 2.2, h: 2.2 });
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
      // STOP SCROLL: Yamaguchi's face BIG from frame 0, staring up at the white light,
      // shock in his eyes — the impossible thing, first second. S1b widens to the
      // street medium with pedestrians behind him, all looking up at the sky.
      if (f < 90) {
        yamaFront(cam, t, f, out, 0, 1, f >= SURVIVED - 2 ? "shock" : "neutral", { headTilt: -0.12 });
      } else {
        yamaFront(cam, t, f, out, 0, 1, "shock", { headTilt: -0.12 });
        out.places.push(person(cam, { i: 3001, o: WALKER(1), okey: "ped1" }, -4, D0, 4, { side: false, mirror: false },
          { mode: "stand", expr: "shock", blink: lidAt(t, 3001, [BOMB1 / FPS]), headTilt: -0.1 }, {}));
        blob(out, -4, D0, 4);
        out.places.push(person(cam, { i: 3002, o: WALKER(3), okey: "ped2" }, 4, D0, 3, { side: false, mirror: false },
          { mode: "stand", expr: "shock", blink: lidAt(t, 3002, [BOMB1 / FPS]) }, {}));
        blob(out, 4, D0, 3);
        out.places.push(person(cam, { i: 3003, o: WALKER(5), okey: "ped3" }, -6, D0, -2, { side: false, mirror: false },
          { mode: "stand", expr: "shock", blink: lidAt(t, 3003, [SECOND / FPS]), headTilt: -0.08 }, {}));
        blob(out, -6, D0, -2);
      }
      break;
    case "setting":
      if (f < 300) {
        // the Hiroshima street wide: Yamaguchi standing at the walk start, 6 pedestrians
        // strolling the street, a cart man by the docks end — the world full but neat
        yamaFront(cam, t, f, out, -10, 1, "neutral");
        walker(cam, t, f, out, 3010, -6, 4, -2, 4, 153, 147);
        walker(cam, t, f, out, 3011, 6, -4, 2, -4, 153, 147);
        walker(cam, t, f, out, 3012, -14, -3, -10, -3, 153, 147);
        walker(cam, t, f, out, 3013, 12, 5, 8, 5, 153, 147);
        out.places.push(person(cam, { i: 3014, o: WALKER(2), okey: "shop1" }, -8, D0, -7, { side: false, mirror: false },
          { mode: "stand", expr: "smile", blink: lidAt(t, 3014, [HIROSHIMA / FPS]) }, {}));
        blob(out, -8, D0, -7);
        out.places.push(person(cam, { i: 3015, o: WALKER(4), okey: "shop2" }, 10, D0, 7, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 3015, [MITSUBISHI / FPS]) }, {}));
        blob(out, 10, D0, 7);
      } else {
        // the tracking shot: Yamaguchi walks FORWARD toward the docks, briefcase in hand
        // (the 3D briefcase rides with him in the world), pedestrians pass the other way
        yamaWalk(cam, t, f, out, walkAt(f));
        walker(cam, t, f, out, 3010, 4, -3, 0, -3, 300, 149);
        walker(cam, t, f, out, 3011, -2, 5, -6, 5, 300, 149);
        walker(cam, t, f, out, 3012, 14, 4, 10, 4, 300, 149);
        out.places.push(person(cam, { i: 3016, o: WALKER(0), okey: "dockman" }, 16, D0, -2, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 3016, [DOCKS_W / FPS]) }, {}));
        blob(out, 16, D0, -2);
      }
      break;
    case "action":
      if (f < FLASH_W) {
        // the walk continues; at "sky split open" the pedestrians stop and look up,
        // shocked — Yamaguchi keeps walking two more beats, then the flash hits
        yamaWalk(cam, t, f, out, walkAt(f));
        out.places.push(person(cam, { i: 3010, o: WALKER(1), okey: "ped1" }, -2, D0, 4, { side: false, mirror: false },
          { mode: "stand", expr: f >= SIXTH - 2 ? "shock" : "neutral", blink: lidAt(t, 3010, [FLASH_W / FPS]), headTilt: -0.1 }, {}));
        blob(out, -2, D0, 4);
        out.places.push(person(cam, { i: 3011, o: WALKER(3), okey: "ped2" }, 6, D0, -3, { side: false, mirror: false },
          { mode: "stand", expr: f >= SIXTH - 2 ? "shock" : "neutral", blink: lidAt(t, 3011, [FLASH_W / FPS]) }, {}));
        blob(out, 6, D0, -3);
        walker(cam, t, f, out, 3012, 12, 5, 9, 5, 449, 134, "neutral", [FLASH_W / FPS]);
      } else if (f < GROUND) {
        // THROWN: Yamaguchi SITS UP on the ground (mode "sit"), dazed, spiral eyes —
        // he has just been thrown by the blast and is waking up. The briefcase lies
        // beside him (world prop, in frame at his feet). Deliberately NO pedestrians
        // here: anyone standing near him on this narrow sight line fills the frame
        // (two tries: a giant in pink, then two giants in pink + yellow) and hides him.
        out.places.push(person(cam, { i: 3000, o: YAMAGUCHI_O, okey: "yama" }, 8, D0, 1, { side: false, mirror: false },
          { mode: "sit", expr: "dazed", blink: lidAt(t, 3000, [FLASH_W / FPS, GROUND / FPS]), headTilt: 0.1 }, {}));
        blob(out, 8, D0, 1);
      } else {
        // THE SHELTER: Yamaguchi SITS, bandaged (white head-wrap cap), eyes closed,
        // dazed — the burn is never shown. Two colleagues sit beside him, bandaged too
        // (their own white caps), one holding his shoulder.
        out.places.push(person(cam, { i: 3000, o: YAMAGUCHI_B, okey: "yamaB" }, -44, D0, -27, { side: false, mirror: false },
          { mode: "sit", expr: f >= BURNED - 2 ? "dazed" : "nervous", blink: lidAt(t, 3000, [BURNED / FPS, SEE / FPS]), headTilt: 0.08 }, {}));
        blob(out, -44, D0, -27);
        out.places.push(person(cam, { i: 3020, o: { ...WALKER(2), hat: "cap", cap: "#f4f1ea" }, okey: "mate1" }, -45.5, D0, -27.5, { side: false, mirror: false },
          { mode: "sit", expr: "nervous", blink: lidAt(t, 3020, [SHELTER_W / FPS]) }, {}));
        blob(out, -45.5, D0, -27.5);
        out.places.push(person(cam, { i: 3021, o: { ...WALKER(4), hat: "cap", cap: "#f4f1ea" }, okey: "mate2" }, -42.5, D0, -27.5, { side: false, mirror: false },
          { mode: "sit", expr: "nervous", blink: lidAt(t, 3021, [SHELTER_W / FPS]) }, {}));
        blob(out, -42.5, D0, -27.5);
      }
      break;
    case "snap":
      if (f < 850) {
        // still in the shelter at dawn: Yamaguchi sits bandaged, opening his eyes now
        // ("unable to see" is past — he blinks, dazed but alive), colleagues beside him
        out.places.push(person(cam, { i: 3000, o: YAMAGUCHI_B, okey: "yamaB" }, -44, D0, -27, { side: false, mirror: false },
          { mode: "sit", expr: "dazed", blink: lidAt(t, 3000, [SHELTER_W / FPS]), headTilt: 0.05 }, {}));
        blob(out, -44, D0, -27);
        out.places.push(person(cam, { i: 3020, o: { ...WALKER(2), hat: "cap", cap: "#f4f1ea" }, okey: "mate1" }, -45.5, D0, -27.5, { side: false, mirror: false },
          { mode: "sit", expr: "neutral", blink: lidAt(t, 3020) }, {}));
        blob(out, -45.5, D0, -27.5);
        out.places.push(person(cam, { i: 3021, o: { ...WALKER(4), hat: "cap", cap: "#f4f1ea" }, okey: "mate2" }, -42.5, D0, -27.5, { side: false, mirror: false },
          { mode: "sit", expr: "neutral", blink: lidAt(t, 3021) }, {}));
        blob(out, -42.5, D0, -27.5);
        out.places.push(person(cam, { i: 3022, o: WALKER(0), okey: "aid1" }, -43, D0, -25.5, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 3022, [TRAIN_W / FPS]) }, {}));
        blob(out, -43, D0, -25.5);
      } else if (f < 930) {
        // the train platform: Yamaguchi walks FORWARD to the train door, bandaged, no
        // briefcase (it stayed on the ground in Hiroshima); passengers walk the platform
        yamaWalk(cam, t, f, out, trainWalkAt(f), 1);
        walker(cam, t, f, out, 3030, -36, -16, -32, -16, 850, 80, "neutral", [NAGASAKI / FPS]);
        walker(cam, t, f, out, 3031, -50, -20, -46, -20, 850, 80);
        out.places.push(person(cam, { i: 3032, o: WALKER(5), okey: "conductor" }, -38, D0, -18, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 3032, [TRAIN_W / FPS]) }, {}));
        blob(out, -38, D0, -18);
        out.places.push(person(cam, { i: 3033, o: WALKER(2), okey: "pass1" }, -44, D0, -16.5, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 3033) }, {}));
        blob(out, -44, D0, -16.5);
      } else {
        // through the office door: Yamaguchi walks FORWARD into the office, bandaged,
        // toward the boss's desk; two clerks look up from their desks
        yamaWalk(cam, t, f, out, officeWalkAt(f), 2);
        out.places.push(person(cam, { i: 3010, o: WALKER(1), okey: "clerk1" }, 40, D0, -31, { side: false, mirror: false },
          { mode: "sit", expr: "shock", blink: lidAt(t, 3010, [OFFICE_W / FPS]) }, {}));
        out.places.push(person(cam, { i: 3011, o: WALKER(3), okey: "clerk2" }, 42, D0, -31.5, { side: false, mirror: false },
          { mode: "sit", expr: "shock", blink: lidAt(t, 3011, [BOSS_W / FPS]) }, {}));
        out.places.push(person(cam, { i: 3004, o: BOSS_O, okey: "boss" }, 46, D0, -30, { side: false, mirror: false },
          { mode: "stand", expr: "shock", blink: lidAt(t, 3004, [CITY / FPS]) }, {}));
        blob(out, 46, D0, -30);
      }
      break;
    case "deadpan":
      if (f < UNLUCKILY) {
        // "Luckily, he was three kilometres from the blast — far enough to live":
        // Yamaguchi stands telling the story, gesturing; the boss listens, stern;
        // the clerks sit at their desks, listening
        yamaFront(cam, t, f, out, 42.5, -27, f >= LUCKILY - 2 ? "neutral" : "nervous", { wave: f >= BOSS_W - 2 ? 1 : undefined });
        out.places.push(person(cam, { i: 3004, o: BOSS_O, okey: "boss" }, 46, D0, -30, { side: false, mirror: false },
          { mode: "stand", expr: f >= LIVE - 2 ? "stern" : "neutral", blink: lidAt(t, 3004, [LUCKILY / FPS, LIVE / FPS]) }, {}));
        blob(out, 46, D0, -30);
        clerks(cam, t, f, out);
      } else {
        // "Unluckily, his boss did not believe a word of it": the BOSS close-up — he
        // shakes his head (headTilt), stern; Yamaguchi beside him, nervous, hands open
        out.places.push(person(cam, { i: 3004, o: BOSS_O, okey: "boss" }, 46, D0, -30, { side: false, mirror: false },
          { mode: "stand", expr: "stern", blink: lidAt(t, 3004, [UNLUCKILY / FPS, BELIEVE / FPS]), headTilt: -0.1 }, {}));
        blob(out, 46, D0, -30);
        yamaFront(cam, t, f, out, 42.5, -27, "nervous", { headTilt: 0.06 });
        clerks(cam, t, f, out, "neutral");
      }
      break;
    case "explain":
      if (f < 1400) {
        // THE POND CUTAWAY (S6a): the pond fills the frame — NO people, like the es puter
        // cutaway. The stone drops at "pond" (1290f), sparkles, ripples expand + fade.
        stoneSplashFx(f, out);
      } else {
        // S6b: the ditch + the concrete office exterior — Yamaguchi stands by the ditch,
        // bandaged, gesturing at it; two workers crouch by the ditch
        yamaFront(cam, t, f, out, -37, 37, "neutral", { wave: f >= DITCH_W - 2 ? 1 : undefined });
        out.places.push(person(cam, { i: 3040, o: WALKER(2), okey: "work1" }, -35, D0, 39, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 3040, [DITCH_W / FPS]) }, {}));
        blob(out, -35, D0, 39);
        out.places.push(person(cam, { i: 3041, o: WALKER(4), okey: "work2" }, -39, D0, 36, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 3041, [OFFICE2 / FPS]) }, {}));
        blob(out, -39, D0, 36);
        out.places.push(person(cam, { i: 3042, o: WALKER(0), okey: "work3" }, -33, D0, 35.5, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 3042, [LEFT / FPS]) }, {}));
        blob(out, -33, D0, 35.5);
      }
      break;
    case "consequence":
      if (f < WHITE) {
        // back in the office, mid-story: Yamaguchi telling, the boss listening, clerks
        // at their desks — the same room as S5, nothing changed yet
        yamaFront(cam, t, f, out, 42.5, -27, "neutral", { wave: f >= THEN - 2 ? 1 : undefined });
        out.places.push(person(cam, { i: 3004, o: BOSS_O, okey: "boss" }, 46, D0, -30, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 3004, [ELEVEN / FPS]) }, {}));
        blob(out, 46, D0, -30);
        clerks(cam, t, f, out);
      } else if (f < 1850) {
        // THE SECOND FLASH (S7b): the cloud wide — NO people, the mushroom cloud far
        // away in the sky is the subject (smoke rising, tasteful). Nobody is shown hurt.
      } else {
        // S7c: back inside — Yamaguchi's bandages TORN OFF (no white cap, rumpled
        // jacket, dazed), the boss reaching to steady him; two clerks stand, shocked;
        // the windows behind them are cracked (world prop)
        yamaFront(cam, t, f, out, 42.5, -27, f >= ALIVE - 2 ? "relief" : "dazed", { headTilt: 0.08 });
        out.places.push(person(cam, { i: 3004, o: BOSS_O, okey: "boss" }, 46, D0, -30, { side: false, mirror: false },
          { mode: "stand", expr: f >= SURVIVED2 - 2 ? "nervous" : "shock", blink: lidAt(t, 3004, [BANDAGES / FPS, FEVER / FPS]), wave: 1 }, {}));
        blob(out, 46, D0, -30);
        out.places.push(person(cam, { i: 3010, o: WALKER(1), okey: "clerk1" }, 40, D0, -31, { side: false, mirror: false },
          { mode: "stand", expr: "shock", blink: lidAt(t, 3010, [NAGASAKI2 / FPS]) }, {}));
        blob(out, 40, D0, -31);
        out.places.push(person(cam, { i: 3011, o: WALKER(3), okey: "clerk2" }, 42, D0, -31.5, { side: false, mirror: false },
          { mode: "stand", expr: "shock", blink: lidAt(t, 3011, [SURVIVED2 / FPS]) }, {}));
        blob(out, 42, D0, -31.5);
      }
      break;
    case "callback":
      if (f < 2180) {
        // the golden garden: OLD Yamaguchi + his wife STANDING in front of the bench,
        // the two grandchildren just behind them, peeking between — the whole family,
        // whole and many. (FIX: sitting ON the bench put the bench back panel across
        // his torso, and the kids at the sides fell outside the narrow 9:16 frame.)
        out.places.push(person(cam, { i: 3050, o: YAMAGUCHI_OLD, okey: "yamaOld" }, 29.3, D0, 45, { side: false, mirror: false },
          { mode: "stand", expr: f >= RECOGNISED - 2 ? "grin" : "smile", blink: lidAt(t, 3050, [HUNDRED60 / FPS, RECOGNISED / FPS]) }, {}));
        blob(out, 29.3, D0, 45);
        out.places.push(person(cam, { i: 3051, o: WIFE_O, okey: "wife" }, 30.7, D0, 45, { side: false, mirror: false },
          { mode: "stand", expr: "smile", blink: lidAt(t, 3051, [NINETY3 / FPS]) }, {}));
        blob(out, 30.7, D0, 45);
        out.places.push(person(cam, { i: 3052, o: KID, okey: "kid1" }, 29, D0, 43.6, { side: false, mirror: false },
          { mode: "stand", expr: "grin", blink: lidAt(t, 3052, [HUNDRED60 / FPS]) }, {}));
        blob(out, 29, D0, 43.6);
        out.places.push(person(cam, { i: 3053, o: { ...KID, jacket: "#3f6fb5", cap: "#2f5f6a" }, okey: "kid2" }, 31, D0, 43.6, { side: false, mirror: false },
          { mode: "stand", expr: "smile", blink: lidAt(t, 3053, [RECOGNISED / FPS]) }, {}));
        blob(out, 31, D0, 43.6);
      } else {
        // the close-up: old Yamaguchi's peaceful face alone, "never again" — the narrow
        // 9:16 frame at this distance fits one face, not the family (the end card
        // overlays the last ~4 s)
        out.places.push(person(cam, { i: 3050, o: YAMAGUCHI_OLD, okey: "yamaOld" }, 30, D0, 44, { side: false, mirror: false },
          { mode: "stand", expr: f >= NEVER - 2 ? "smile" : "grin", blink: lidAt(t, 3050, [NEVER / FPS, AGAIN2 / FPS]) }, {}));
        blob(out, 30, D0, 44);
      }
      break;
    default: break;
  }
  void SECOND; void Y1945; void SPLASH; void WAVE; void KM; void OFFICE2; void LEFT; void AGAIN; void NAGASAKI2; void HUNDRED60; void fxStars;
  return out;
};
export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
