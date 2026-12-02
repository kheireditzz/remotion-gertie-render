// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for Juliane Koepcke.
// Juliane, 17 (red sweater, long dark hair, one white shoe), her mother Maria (blonde,
// green dress), the LANSA passengers, three Peruvian loggers, a hospital doctor + nurse,
// adult Juliane the biologist (teal jacket) + Werner Herzog with his film camera.
// Cards live on the NOINK layer so the world ink pass never outlines their quads.
// Every crowd is 4-6 people, never one lonely figure (Kondo 1 Des 2026) — except the
// deliberate solitude beats: Juliane FALLING alone in the hook (her face + the seat row
// are the subject) and Juliane ALONE in the wide jungle (S4b, the jungle is the subject).
// KUALITAS REFERENSI — VIDEO ES PUTER: characters are BIG in frame (medium/close-up
// dominant, 60-70% of frame height) — the cameras in story.ts sit close for that; the
// cast here keeps everyone whole and readable at those distances.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, townsfolk, fxBurst, fxStars, fxShadow, fxContact,
  Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import {
  FPS, D0, SHOTS, smooth, clamp01,
  SETTING, ACTION, SNAP, DEADPAN, EXPLAIN, CONSEQ, CALLBACK,
  LIVED, LIGHTNING, BLACK, WOKE, ALONE, STREAMF, LARVAE, LUCKILY, UNLUCKILY,
  MAPLE, NINTH, GASOLINE, POUR, WAITED, LOGGERS, CANOE, SURVIVOR, BATS, HERZOG,
  FELL, WALKED, FINAL,
  seatY, streamWalkAt, walkOutAt, canoeU,
  PLANE, TERMINAL, CABIN, SEAT, JUNGLE, STREAM, RIVER, HUT, BOAT, HOSPITAL, LAB,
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
/** Juliane Koepcke, 17: red sweater, khaki shorts, one white shoe, long dark hair */
const JULIANE_O: Outfit = { jacket: "#c8352c", pants: "#8a7a5a", boots: "#f4f1ea", hat: "hair", hair: "#4a3426", skin: "#f5c9a0" };
/** Maria Koepcke, her mother: blonde, green dress */
const MARIA_O: Outfit = { jacket: "#5d7a3a", pants: "#3b3f52", boots: "#4a3426", hat: "hair", hair: "#d9c9a0", skin: "#ffe2c2", dress: "#5d7a3a" };
/** a LANSA passenger, 1971: suit or dress, nervous in the storm */
const PASSENGER = (v: number) => townsfolk(v);
/** a Peruvian logger: brown jacket + flat cap, work boots */
const LOGGER_O: Outfit = { jacket: "#6e4b33", pants: "#3b3f52", boots: "#4a3426", hat: "cap", cap: "#2a2a30", skin: "#c99067" };
/** the hospital doctor: white coat, grey hair */
const DOCTOR_O: Outfit = { jacket: "#f4f1ea", pants: "#3b3f52", boots: "#2a201a", hat: "hair", hair: "#8a8a8a", skin: "#ffe2c2" };
/** the hospital nurse: white dress + bonnet */
const NURSE_O: Outfit = { jacket: "#f4f1ea", pants: "#3b3f52", boots: "#4a3426", hat: "bonnet", dress: "#f4f1ea", skin: "#ecd0b6" };
/** adult Juliane, the biologist: teal jacket, long dark hair, confident */
const ADULT_JULIANE_O: Outfit = { jacket: "#2f5f6a", pants: "#3b3f52", boots: "#4a3426", hat: "hair", hair: "#4a3426", skin: "#f5c9a0" };
/** Werner Herzog, the filmmaker: dark suit, grey hair + moustache, film camera */
const HERZOG_O: Outfit = { jacket: "#3a3a40", pants: "#3b3f52", boots: "#2a201a", hat: "hair", hair: "#8a8a8a", moustache: "#4a3426", skin: "#ecd0b6" };
const WALKER = (v: number) => townsfolk(v);

/** Juliane herself, front-facing, at (x, y, z) — the one face the whole video is about */
const julianeAt = (cam: CamInfo, t: number, f: number, out: Stage, x: number, y: number, z: number, expr: Expr, i: number, fo: Partial<FrontOpts> = {}) => {
  out.places.push(person(cam, { i, o: JULIANE_O, okey: `juliane${i % 5}` }, x, y, z, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, i, [LIVED / FPS, WOKE / FPS, LUCKILY / FPS, UNLUCKILY / FPS]), ...fo }, {}));
  blob(out, x, y, z);
};

/** Juliane walking FORWARD (side view, march cycle) — never in place */
const julianeWalking = (cam: CamInfo, t: number, f: number, out: Stage, x: number, y: number, z: number, expr: Expr, i: number, mirror: boolean, fo: Partial<FrontOpts> = {}) => {
  out.places.push(person(cam, { i, o: JULIANE_O, okey: `juliane${i % 5}` }, x, y, z, { side: true, mirror },
    { mode: "stand", expr, blink: lidAt(t, i, [LUCKILY / FPS, UNLUCKILY / FPS]), ...fo },
    { mode: "march", phase: (t * 1.6 + i * 0.2) % 1, expr, blink: lidAt(t, i, [LUCKILY / FPS, UNLUCKILY / FPS]) }));
  blob(out, x, y, z);
};

/** passengers boarding the plane on the tarmac (S2a): walking FORWARD toward the stairs */
const boardingCrowd = (cam: CamInfo, t: number, f: number, out: Stage) => {
  for (let k = 0; k < 5; k++) {
    const u = smooth((f - (135 + k * 24)) / 420);
    const x = -10 + k * 3 + 12 * u, z = 6 + (k % 2) * 1.2, i = 5000 + k;
    const mirror = cam.right.x < 0;
    out.places.push(person(cam, { i, o: PASSENGER(k + 1), okey: `board${k}` }, x, D0, z, { side: u < 0.98, mirror },
      { mode: "stand", expr: "neutral", blink: lidAt(t, i) },
      { mode: "march", phase: (t * 1.4 + k * 0.31) % 1, expr: "neutral", blink: lidAt(t, i) }));
    blob(out, x, D0, z);
  }
};

/** three flies circling the wound on her arm (S4d) — small dark dots, 6-frame steps */
const fliesFx = (f: number, out: Stage, x: number, y: number, z: number) => {
  const step = Math.floor(f / 6);
  for (let k = 0; k < 3; k++) {
    const a = step * 0.9 + k * 2.1, r = 0.12 + (k % 2) * 0.05;
    out.fx.push({
      key: `fly${k}${step}`, cw: 64, ch: 64,
      draw: (p) => p.ell(32, 32, 10, 8, "#1a1a1a", 0),
      x: x + Math.cos(a) * r, y: y + 0.1 + Math.sin(a * 1.7) * 0.06, z: z + Math.sin(a) * r, w: 0.05, h: 0.05,
    });
  }
};

/** white-yellow flash burst when the lightning strikes the wing (LIGHTNINGf) */
const lightningBurstFx = (f: number, out: Stage) => {
  if (f >= LIGHTNING && f < LIGHTNING + 20) {
    const u = q((f - LIGHTNING) / 20, 20);
    out.fx.push({ key: `bolt${u}`, cw: 300, ch: 300, draw: (p) => fxBurst(p, u), x: -6, y: 36, z: 0, w: 6, h: 4 });
  }
};

/** sparkle burst when the gasoline hits the wound (POURf) — small, 18 f */
const pourSparkleFx = (f: number, out: Stage) => {
  if (f >= POUR && f < POUR + 18) {
    const u = q((f - POUR) / 18, 18);
    out.fx.push({ key: `pour${u}`, cw: 300, ch: 300, draw: (p) => fxStars(p, u), x: HUT[0], y: 1.1, z: HUT[2], w: 0.6, h: 0.6 });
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
      // the money shot: Juliane strapped to her seat row, FALLING through the clouds,
      // her face BIG from frame 0, shock — no calm establishing shot first.
      // The seat row is a world prop at (0, seatY(f), 0); she rides it (mode "fall").
      out.places.push(person(cam, { i: 6000, o: JULIANE_O, okey: "juliane" }, 0, seatY(f), 0, { side: false, mirror: false },
        { mode: "fall", expr: "shock", blink: lidAt(t, 6000, [LIVED / FPS, SEAT / FPS]) }, {}));
      break;
    case "setting":
      if (f < 520) {
        // Lima airport: Juliane + her mother walk toward the plane, passengers
        // boarding behind them, the Electra + terminal + Christmas tree in frame
        julianeWalking(cam, t, f, out, -6, D0, 6, "smile", 6001, cam.right.x < 0);
        out.places.push(person(cam, { i: 6002, o: MARIA_O, okey: "maria" }, -7.5, D0, 6.8, { side: false, mirror: false },
          { mode: "stand", expr: "smile", blink: lidAt(t, 6002) }, {}));
        blob(out, -7.5, D0, 6.8);
        boardingCrowd(cam, t, f, out);
      } else if (f < 1080) {
        // the cabin: Juliane + her mother seated in their row, passengers around
        // them; nervous as the turbulence starts (~f 1000)
        const nervous = f >= 1000;
        out.places.push(person(cam, { i: 6001, o: JULIANE_O, okey: "juliane" }, -0.5, D0, -30, { side: false, mirror: false },
          { mode: "sit", expr: nervous ? "nervous" : "neutral", blink: lidAt(t, 6001) }, {}));
        blob(out, -0.5, D0, -30);
        out.places.push(person(cam, { i: 6002, o: MARIA_O, okey: "maria" }, 0.8, D0, -30, { side: false, mirror: false },
          { mode: "sit", expr: nervous ? "nervous" : "neutral", blink: lidAt(t, 6002) }, {}));
        blob(out, 0.8, D0, -30);
        for (const [x, z, i] of [[-2.5, -31.5, 6003], [2.5, -31.5, 6004], [-2.5, -28.5, 6005], [2.5, -28.5, 6006]] as const) {
          out.places.push(person(cam, { i, o: PASSENGER(i % 6 + 1), okey: `pax${i}` }, x, D0, z, { side: false, mirror: false },
            { mode: "sit", expr: nervous ? "nervous" : "neutral", blink: lidAt(t, i) }, {}));
          blob(out, x, D0, z);
        }
      } else {
        // the plane flies into the storm wall: exterior shot, the plane is the
        // subject — no faces visible from outside
      }
      break;
    case "action":
      if (f < LIGHTNING) {
        // the storm buffets the plane: exterior shot, no faces visible
      } else if (f < 2297) {
        // the plane breaks apart: Juliane strapped to the seat row, FALLING again —
        // the seat row is a world prop at (0, seatY(f), 0); she rides it down
        out.places.push(person(cam, { i: 6000, o: JULIANE_O, okey: "juliane" }, 0, seatY(f), 0, { side: false, mirror: false },
          { mode: "fall", expr: "shock", blink: lidAt(t, 6000, [LIGHTNING / FPS]) }, {}));
        lightningBurstFx(f, out);
      } else {
        // black: "Then everything went black" — no faces, the world dims (world.ts)
      }
      break;
    case "snap":
      if (f < ALONE) {
        // she wakes on the forest floor: sitting up, dazed, then looking around —
        // the seat row rests beside her (world prop at (1.5,0,24))
        const expr: Expr = f < WOKE + 90 ? "dazed" : "nervous";
        out.places.push(person(cam, { i: 6001, o: JULIANE_O, okey: "juliane" }, 0, D0, 24, { side: false, mirror: false },
          { mode: "sit", expr, blink: lidAt(t, 6001, [WOKE / FPS]), headTilt: 0.1 }, {}));
        blob(out, 0, D0, 24);
      } else if (f < STREAMF) {
        // "She was alone" — the deliberate solitude beat: Juliane standing alone in
        // the wide jungle, no other person in frame, MANY trees around her
        julianeAt(cam, t, f, out, 0, D0, 24, "nervous", 6001);
      } else if (f < LARVAE) {
        // she WALKS FORWARD along the stream, camera tracking with her (never in place)
        const p = streamWalkAt(f);
        julianeWalking(cam, t, f, out, p.x, D0, p.z, "neutral", 6001, cam.right.x < 0);
      } else {
        // the larvae: close-up — Juliane holds out her arm, pained; flies circle it
        // (she stands where the stream walk ended, z 40 — no jump back)
        julianeAt(cam, t, f, out, 0, D0, 40, "pained", 6001);
        fliesFx(f, out, 0.25, 1.0, 40.3);
      }
      break;
    case "deadpan":
      if (f < UNLUCKILY) {
        // "Luckily for Juliane" — she walks FORWARD confidently, pointing downstream
        // (her father taught her: follow the stream, it leads to a river, to people).
        // The walk CONTINUES from where the stream walk ended (z 40 -> 46) — never
        // in place, never a jump back.
        const z5 = 40 + 6 * smooth((f - LUCKILY) / 116);
        julianeWalking(cam, t, f, out, 0, D0, z5, "smile", 6001, cam.right.x < 0, { wave: 1 });
      } else {
        // "Unluckily for her" — record scratch: the same walk, her face worried, the
        // infected arm held out (she stands where the walk stopped, z 46)
        julianeAt(cam, t, f, out, 0, D0, 46, "nervous", 6001);
      }
      break;
    case "explain":
      if (f < 4600) {
        // the maple seed: the seat row SPINS slowly in the sky above the canopy, and
        // Juliane rides it — the seat is a world prop spinning at spinU(f); she sits
        // in it (mode "fall", yaw follows the spin)
        out.places.push(person(cam, { i: 6000, o: JULIANE_O, okey: "juliane" }, 0, 26, 12, { side: false, mirror: false },
          { mode: "fall", expr: "dazed", blink: lidAt(t, 6000, [MAPLE / FPS]) }, {}));
      } else if (f < NINTH) {
        // the canopy: branches bending under the fall — no faces, the trees are the
        // subject
      } else if (f < POUR) {
        // "On the ninth day, she found a small hut" — Juliane at the hut, relieved
        // at last to see a building, a boat, a gasoline can
        julianeAt(cam, t, f, out, 12, D0, 50, f >= NINTH + 30 ? "relief" : "nervous", 6001);
      } else {
        // the gasoline pour: Juliane at the hut, pained, then relieved as the
        // gasoline drives the maggots out (world prop: the pour stream at POURf)
        julianeAt(cam, t, f, out, 14, D0, 50, f >= POUR + 60 ? "relief" : "pained", 6001);
        pourSparkleFx(f, out);
      }
      break;
    case "consequence":
      if (f < CANOE) {
        // the loggers return: three loggers at the hut, one cleaning her wound, one
        // with cassava; Juliane relieved, her arm bandaged
        for (const [x, z, i] of [[12.5, 48.5, 6010], [15.5, 48.5, 6011], [14, 52, 6012]] as const) {
          out.places.push(person(cam, { i, o: LOGGER_O, okey: `logger${i}` }, x, D0, z, { side: false, mirror: false },
            { mode: "stand", expr: "neutral", blink: lidAt(t, i, [LOGGERS / FPS]) }, {}));
          blob(out, x, D0, z);
        }
        julianeAt(cam, t, f, out, 14, D0, 50, "relief", 6001);
      } else if (f < SURVIVOR) {
        // the canoe journey: Juliane seated in the dugout, two loggers paddling,
        // the canoe gliding down the river (world prop at canoeU(f))
        const cx = -14 + 28 * canoeU(f);
        out.places.push(person(cam, { i: 6001, o: JULIANE_O, okey: "juliane" }, cx, 0.4, 50, { side: false, mirror: false },
          { mode: "sit", expr: "relief", blink: lidAt(t, 6001, [CANOE / FPS]) }, {}));
        blob(out, cx, 0.4, 50);
        for (const [dx, i] of [[-0.9, 6010], [0.9, 6011]] as const) {
          out.places.push(person(cam, { i, o: LOGGER_O, okey: `logger${i}` }, cx + dx, 0.4, 50, { side: false, mirror: false },
            { mode: "stand", expr: "neutral", blink: lidAt(t, i) }, {}));
          blob(out, cx + dx, 0.4, 50);
        }
      } else {
        // the hospital: Juliane in bed, the doctor beside her, a nurse at the door —
        // "the only survivor of the ninety-two"
        out.places.push(person(cam, { i: 6001, o: JULIANE_O, okey: "juliane" }, -60, 0.6, -60, { side: false, mirror: false },
          { mode: "sit", expr: "relief", blink: lidAt(t, 6001, [SURVIVOR / FPS]) }, {}));
        blob(out, -60, 0.6, -60);
        out.places.push(person(cam, { i: 6013, o: DOCTOR_O, okey: "doctor" }, -58.5, D0, -60, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 6013, [SURVIVOR / FPS]) }, {}));
        blob(out, -58.5, D0, -60);
        out.places.push(person(cam, { i: 6014, o: NURSE_O, okey: "nurse" }, -61.5, D0, -58.5, { side: false, mirror: false },
          { mode: "stand", expr: "smile", blink: lidAt(t, 6014) }, {}));
        blob(out, -61.5, D0, -58.5);
      }
      break;
    case "callback":
      if (f < HERZOG) {
        // adult Juliane the biologist at her lab table, bats hanging under the eaves
        // (world props), a lab assistant beside her — v2: subjects stand ON the
        // veranda (z -45), not inside the house (v1 z -50 hid them behind the wall)
        out.places.push(person(cam, { i: 6020, o: ADULT_JULIANE_O, okey: "adult" }, 38.8, D0, -45, { side: false, mirror: false },
          { mode: "stand", expr: "smile", blink: lidAt(t, 6020, [BATS / FPS]) }, {}));
        blob(out, 38.8, D0, -45);
        out.places.push(person(cam, { i: 6021, o: WALKER(3), okey: "assistant" }, 43.8, D0, -45.2, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 6021) }, {}));
        blob(out, 43.8, D0, -45.2); // v2: clear of Herzog's tripod (42.4, -45.4) — v2 stills had her standing inside it
      } else if (f < FELL) {
        // Werner Herzog took her back: Herzog with his film camera on a tripod
        // (world prop), adult Juliane beside him — v2: both on the veranda (z -45)
        out.places.push(person(cam, { i: 6022, o: HERZOG_O, okey: "herzog" }, 41.2, D0, -45, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 6022, [HERZOG / FPS]) }, {}));
        blob(out, 41.2, D0, -45);
        out.places.push(person(cam, { i: 6020, o: ADULT_JULIANE_O, okey: "adult" }, 39, D0, -45, { side: false, mirror: false },
          { mode: "stand", expr: "smile", blink: lidAt(t, 6020, [HERZOG / FPS]) }, {}));
        blob(out, 39, D0, -45);
      } else {
        // the echo: 17-year-old Juliane WALKS FORWARD out of the jungle toward the
        // camera, golden light — the hook image answered
        const p = walkOutAt(f);
        julianeWalking(cam, t, f, out, p.x, D0, p.z, "smile", 6001, cam.right.x < 0);
      }
      break;
    default: break;
  }
  void SEAT; void JUNGLE; void STREAM; void RIVER; void BOAT; void HOSPITAL; void LAB;
  void PLANE; void TERMINAL; void CABIN; void BLACK; void WAITED; void WALKED; void FINAL;
  void GASOLINE; void SETTING; void ACTION; void SNAP; void DEADPAN; void EXPLAIN; void CONSEQ; void CALLBACK;
  return out;
};
export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
