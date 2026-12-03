// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for Beck Weathers.
// Beck Weathers, the Texas doctor left for dead on Everest in May 1996, his guide
// Rob Hall, his teammates, the rescuers, Yasuko Namba, and the crowd at Camp IV.
// Cards live on the NOINK layer so the world ink pass never outlines their quads.
// Every crowd is 3-4 people, never one lonely figure (Kondo 1 Des 2026) — except the
// deliberate solitude beats: Beck alone when he goes blind at the Balcony (S3a),
// alone in the snow (S4a/S5a), and the clean explanation cutaway (S6, no people
// except Beck — the frozen body and the battery are the subject).
// KUALITAS REFERENSI — VIDEO ES PUTER: characters are BIG in frame (medium/close-up
// dominant, 60-70% of frame height) — the cameras in story.ts sit close for that; the
// cast here keeps everyone whole and readable at those distances.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, townsfolk, KID, fxNote, fxBurst, fxStars, fxShadow, fxContact,
  Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import {
  FPS, D0, SHOTS, smooth, clamp01, V3,
  THE, STOOD, BLIZZARD, EVEREST, WALKED, BLIND1, BECK, BECAUSE, MAY, WORLD,
  HIGH, BLIND2, BALCONY_W, STORM, WINDS, SEVENTY, SIXTY, ELEVEN, WHITE, CAMPW,
  BY, MORNING, RESCUERS, LEFT, HOURS, YASUKO_W, DEAD,
  LUCKILY, UNLUCKILY, PEACH, WAS,
  HERE, FROZEN, PHONE, SUN as SUN_W, WOKE,
  BLIND3, STOOD2, WALKED2, CAMP4, LIVED, FROSTBITE, EIGHT, ROB, HALL,
  BECK2, HOME, LEFT2, MOUNTAIN, FINISHED, DISAGREED, SO, REMEMBER, CAMP5,
  BECK_HOOK, BECK_SNOW, BALCONY, CAMP, TRAIL_START, TRAIL_END, MEMORIAL, YASUKO, RADIO, BOOK_SPOT,
  beckRiseAt, beckClimbAt, beckWalkCampAt, dragAt, walkAwayAt,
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

// ---------------- outfits (parkas, not ranger jackets — Everest, May 1996) ----------------
/** Beck Weathers: red parka, dark trousers, red beanie (cap), moustache. */
const BECK_O: Outfit = { jacket: "#c8352c", pants: "#2a2a30", boots: "#3a2a1a", hat: "cap", cap: "#c8352c", moustache: "#3a2a1a", hair: "#3a2a1a", skin: "#ffe2c2" };
/** Rob Hall, the guide: blue parka, dark trousers, blue beanie. */
const HALL_O: Outfit = { jacket: "#2f5f8a", pants: "#2a2a30", boots: "#3a2a1a", hat: "cap", cap: "#2f5f8a", hair: "#2a1a10", skin: "#ecd0b6" };
/** teammates / rescuers / camp crowd, varied parka colours so each reads as a different person */
const TEAM_O: [Outfit, string][] = [
  [{ jacket: "#e8702a", pants: "#2a2a30", boots: "#3a2a1a", hat: "cap", cap: "#e8702a", hair: "#1a120a", skin: "#f5c9a0" }, "tm1"],
  [{ jacket: "#e8c33a", pants: "#3b3f52", boots: "#3a2a1a", hat: "cap", cap: "#e8c33a", hair: "#2a1a10", skin: "#ecd0b6" }, "tm2"],
  [{ jacket: "#3f7a3a", pants: "#2a2a30", boots: "#3a2a1a", hat: "cap", cap: "#3f7a3a", hair: "#3a2a1a", skin: "#e8b88a" }, "tm3"],
  [{ jacket: "#7b5ac9", pants: "#2a2a30", boots: "#3a2a1a", hat: "cap", cap: "#7b5ac9", hair: "#1a120a", skin: "#f5c9a0" }, "tm4"],
  [{ jacket: "#2f6a6a", pants: "#3b3f52", boots: "#3a2a1a", hat: "cap", cap: "#2f6a6a", moustache: "#4a3426", hair: "#3a2a1a", skin: "#ffe2c2" }, "tm5"],
  [{ jacket: "#8c3b4a", pants: "#2a2a30", boots: "#3a2a1a", hat: "cap", cap: "#8c3b4a", hair: "#2a1a10", skin: "#ecd0b6" }, "tm6"],
];
/** Yasuko Namba: purple parka, dark trousers. */
const YASUKO_O: Outfit = { jacket: "#7b5ac9", pants: "#2a2a30", boots: "#3a2a1a", hat: "cap", cap: "#7b5ac9", hair: "#1a120a", skin: "#f5c9a0" };
const BLINK_SWAPS = [BLIND2 / FPS, STORM / FPS, LUCKILY / FPS, UNLUCKILY / FPS, WOKE / FPS, STOOD2 / FPS, FROSTBITE / FPS, BECK2 / FPS, DISAGREED / FPS];

/** Beck, front-facing, at a given position (y for the hook rise, mode for sit/stand) */
const beck = (cam: CamInfo, t: number, f: number, out: Stage, pos: V3, expr: Expr, prop: FrontOpts["prop"] = null, headTilt = 0, mode: FrontOpts["mode"] = "stand", y = D0, wave?: number) => {
  out.places.push(person(cam, { i: 2300, o: BECK_O, okey: "beck" }, pos[0], y, pos[2], { side: false, mirror: false },
    { mode, expr, prop, wave, blink: lidAt(t, 2300, BLINK_SWAPS), headTilt }, {}));
  blob(out, pos[0], y, pos[2]);
};
/** one teammate / rescuer / crowd climber, front-facing */
const climber = (cam: CamInfo, t: number, f: number, out: Stage, k: number, x: number, z: number, expr: Expr, prop: FrontOpts["prop"] = null, mode: FrontOpts["mode"] = "stand", headTilt = 0) => {
  const [o, key] = TEAM_O[k % TEAM_O.length], i = 2301 + (k % TEAM_O.length);
  out.places.push(person(cam, { i, o, okey: key }, x, D0, z, { side: false, mirror: false },
    { mode, expr, prop, blink: lidAt(t, i, BLINK_SWAPS), headTilt }, {}));
  blob(out, x, D0, z);
};
/** Rob Hall, front-facing */
const hall = (cam: CamInfo, t: number, f: number, out: Stage, x: number, z: number, expr: Expr, prop: FrontOpts["prop"] = null, headTilt = 0) => {
  out.places.push(person(cam, { i: 2310, o: HALL_O, okey: "hall" }, x, D0, z, { side: false, mirror: false },
    { mode: "stand", expr, prop, blink: lidAt(t, 2310, BLINK_SWAPS), headTilt }, {}));
  blob(out, x, D0, z);
};

/** Beck + Hall + 1 teammate climb FORWARD along the snow trail (S2b) — no treadmill */
const climbCrew = (cam: CamInfo, t: number, f: number, out: Stage) => {
  const crew: [Outfit, string][] = [[BECK_O, "beck"], [HALL_O, "hall"], TEAM_O[0]];
  crew.forEach(([o, key], k) => {
    const p = beckClimbAt(f, k), i = 2300 + k;
    const mirror = cam.right.x < 0; // climbing -x/-z: mirror when the walk direction is camera-left
    out.places.push(person(cam, { i, o, okey: key }, p.x, D0, p.z, { side: p.moving, mirror },
      { mode: "stand", expr: "neutral", blink: lidAt(t, i, BLINK_SWAPS) },
      { mode: "march", phase: (t * 1.6 + k * 0.2) % 1, expr: "neutral", blink: lidAt(t, i, BLINK_SWAPS) }));
    blob(out, p.x, D0, p.z);
  });
};

/** Beck walks FORWARD down the slope into Camp IV (S7a) — no treadmill */
const walkCampCrew = (cam: CamInfo, t: number, f: number, out: Stage) => {
  const p = beckWalkCampAt(f);
  if (!p.moving && f < STOOD2) {
    // still sitting in the snow at the start of the shot ("Blind and frozen, Beck...")
    beck(cam, t, f, out, [0, 0, -6], "dazed", null, -0.15, "sit");
    return;
  }
  const mirror = cam.right.x < 0;
  out.places.push(person(cam, { i: 2300, o: BECK_O, okey: "beck" }, p.x, D0, p.z, { side: true, mirror },
    { mode: "stand", expr: "dazed", blink: lidAt(t, 2300, BLINK_SWAPS) },
    { mode: "march", phase: (t * 1.6) % 1, expr: "dazed", blink: lidAt(t, 2300, BLINK_SWAPS) }));
  blob(out, p.x, D0, p.z);
};

/** the second team walks AWAY from Beck + Yasuko (S4c) — no treadmill */
const walkAwayCrew = (cam: CamInfo, t: number, f: number, out: Stage) => {
  [0, 1].forEach((k) => {
    const p = walkAwayAt(f, k), i = 2301 + k;
    const [o, key] = TEAM_O[k];
    const mirror = cam.right.x < 0;
    out.places.push(person(cam, { i, o, okey: key }, p.x, D0, p.z, { side: p.moving, mirror },
      { mode: "stand", expr: "stern", blink: lidAt(t, i, BLINK_SWAPS) },
      { mode: "march", phase: (t * 1.6 + k * 0.2) % 1, expr: "stern", blink: lidAt(t, i, BLINK_SWAPS) }));
    blob(out, p.x, D0, p.z);
  });
};

/** the drag: 2 rescuers walk forward, each dragging a seated climber behind them (S4b) */
const dragCrew = (cam: CamInfo, t: number, f: number, out: Stage) => {
  [0, 1].forEach((k) => {
    const p = dragAt(f, k), i = 2301 + k;
    const [o, key] = TEAM_O[k];
    const mirror = cam.right.x < 0;
    out.places.push(person(cam, { i, o, okey: key }, p.x, D0, p.z, { side: p.moving, mirror },
      { mode: "stand", expr: "stern", blink: lidAt(t, i, BLINK_SWAPS) },
      { mode: "march", phase: (t * 1.6 + k * 0.2) % 1, expr: "stern", blink: lidAt(t, i, BLINK_SWAPS) }));
    blob(out, p.x, D0, p.z);
    // the dragged climber: seated in the snow, sliding forward behind the rescuer
    const [o2, key2] = TEAM_O[(k + 2) % TEAM_O.length], i2 = 2311 + k;
    out.places.push(person(cam, { i: i2, o: o2, okey: key2 }, p.x + 0.6, D0, p.z + 1.8, { side: false, mirror: false },
      { mode: "sit", expr: "dazed", blink: lidAt(t, i2, BLINK_SWAPS) }, {}));
    blob(out, p.x + 0.6, D0, p.z + 1.8);
  });
};

/** a small burst of stars above Beck's head when he wakes / stands (S6b/S7a) */
const sparkFx = (f: number, out: Stage, x: number, y: number, z: number) => {
  const hits = [WOKE, STOOD2];
  for (const h of hits) {
    if (f >= h && f < h + 18) {
      const u = q((f - h) / 18, 30);
      out.fx.push({ key: `stars${u}`, cw: 300, ch: 300, draw: (p) => fxStars(p, u), x, y, z, w: 1.6, h: 1.6 });
      break;
    }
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
      // S1a (f<60): Beck RISING out of the snow in the blizzard — close-up, frozen
      // face, eyes closed (dazed), buried to the chest in the drift at first.
      // S1b (f>=60): he stands in the white-out, two teammates behind him, shocked.
      if (f < 60) {
        const r = beckRiseAt(f);
        beck(cam, t, f, out, BECK_HOOK, "dazed", null, -0.15, "stand", r.y);
      } else {
        beck(cam, t, f, out, BECK_HOOK, "dazed", null, -0.1);
        climber(cam, t, f, out, 0, -1.8, -1, "shock");
        climber(cam, t, f, out, 1, 1.8, -1, "shock");
      }
      break;
    case "setting":
      if (f < 240) {
        // the slope wide: Beck + Hall + 4 teammates stand at the trail start in
        // a TIGHT cluster (x 2..5, z 5.5..9 — a spread-out group falls outside
        // the narrow 9:16 frame at this distance), the peak and the tents of
        // Camp IV far below behind them
        beck(cam, t, f, out, TRAIL_START, "neutral");
        hall(cam, t, f, out, 2.5, 6, "neutral");
        climber(cam, t, f, out, 0, 5, 9, "neutral");
        climber(cam, t, f, out, 1, 2, 7, "neutral");
        climber(cam, t, f, out, 2, 3.5, 5.5, "neutral");
        climber(cam, t, f, out, 3, 4.5, 6.5, "neutral");
      } else {
        // Beck + Hall + 1 teammate climb FORWARD along the snow trail — feet
        // stepping while the body travels, no treadmill
        climbCrew(cam, t, f, out);
      }
      break;
    case "action":
      if (f < STORM) {
        // S3a: Beck goes blind at the Balcony — hands out, groping (hand to
        // chest), eyes closed (dazed). Hall stands beside him until "Balcony",
        // then walks on up-slope with a teammate (607-673f).
        beck(cam, t, f, out, BALCONY, f >= BLIND2 - 2 ? "dazed" : "neutral", f >= BLIND2 - 2 ? "chest" : null, -0.1);
        if (f < BALCONY_W) {
          hall(cam, t, f, out, -4, -16, "stern");
          climber(cam, t, f, out, 0, -8.5, -15, "neutral");
        } else {
          const u = smooth((f - BALCONY_W) / 60);
          const mirror = cam.right.x < 0;
          out.places.push(person(cam, { i: 2310, o: HALL_O, okey: "hall" }, -4 - 2 * u, D0, -16 - 10 * u, { side: u < 0.995, mirror },
            { mode: "stand", expr: "stern", blink: lidAt(t, 2310, BLINK_SWAPS) },
            { mode: "march", phase: (t * 1.6) % 1, expr: "stern", blink: lidAt(t, 2310, BLINK_SWAPS) }));
          blob(out, -4 - 2 * u, D0, -16 - 10 * u);
          out.places.push(person(cam, { i: 2301, o: TEAM_O[0][0], okey: "tm1" }, -8.5 - 2 * u, D0, -15 - 10 * u, { side: u < 0.995, mirror },
            { mode: "stand", expr: "neutral", blink: lidAt(t, 2301, BLINK_SWAPS) },
            { mode: "march", phase: (t * 1.6 + 0.2) % 1, expr: "neutral", blink: lidAt(t, 2301, BLINK_SWAPS) }));
          blob(out, -8.5 - 2 * u, D0, -15 - 10 * u);
        }
      } else if (f < ELEVEN) {
        // S3b: the storm hits — Beck + Hall + 3 climbers huddled at the Balcony
        // in the white-out, all dazed / shocked, snow driving sideways
        beck(cam, t, f, out, BALCONY, "dazed", "chest", -0.1);
        hall(cam, t, f, out, -4, -16, "shock");
        climber(cam, t, f, out, 0, -8.5, -15, "shock");
        climber(cam, t, f, out, 1, -3, -20, "dazed");
        climber(cam, t, f, out, 2, -8, -21, "shock");
      } else {
        // S3c: 11 climbers lost in the white-out near camp — a huddled group of
        // 6 (the crowd stands in for all 11), tents barely visible behind them
        climber(cam, t, f, out, 0, 0, -28, "dazed");
        climber(cam, t, f, out, 1, 2.5, -29, "shock");
        climber(cam, t, f, out, 2, -2.5, -29.5, "dazed");
        climber(cam, t, f, out, 3, 1, -31, "shock");
        climber(cam, t, f, out, 4, 4, -31, "dazed");
        climber(cam, t, f, out, 5, -4.5, -31.5, "shock");
      }
      break;
    case "snap":
      if (f < RESCUERS) {
        // S4a: morning — Beck too weak to move, sitting in the snow, half-buried
        beck(cam, t, f, out, BECK_SNOW, "dazed", null, -0.15, "sit");
      } else if (f < YASUKO_W) {
        // S4b: rescuers drag two climbers forward to camp — Beck stays behind,
        // still sitting in the snow at the frame edge
        dragCrew(cam, t, f, out);
        beck(cam, t, f, out, BECK_SNOW, "dazed", null, -0.15, "sit");
      } else {
        // S4c: the second team finds Beck + Yasuko barely alive, then walks
        // away, leaving them both for dead
        beck(cam, t, f, out, BECK_SNOW, "dazed", null, -0.15, "sit");
        out.places.push(person(cam, { i: 2320, o: YASUKO_O, okey: "yasuko" }, YASUKO[0], D0, YASUKO[2], { side: false, mirror: false },
          { mode: "sit", expr: "dazed", blink: lidAt(t, 2320, BLINK_SWAPS), headTilt: -0.15 }, {}));
        blob(out, YASUKO[0], D0, YASUKO[2]);
        if (f < YASUKO_W + 70) {
          // the team stands over them, grave — then walks away
          climber(cam, t, f, out, 0, -2, -2, "stern");
          climber(cam, t, f, out, 1, 3.5, -2.5, "stern");
        } else {
          walkAwayCrew(cam, t, f, out);
        }
      }
      break;
    case "deadpan":
      if (f < UNLUCKILY) {
        // "Luckily, Beck was not dead yet" — Beck still breathing in the snow,
        // close-up, eyes closed, snow on his parka
        beck(cam, t, f, out, BECK_SNOW, "dazed", null, -0.15, "sit");
      } else {
        // "Unluckily, his wife Peach had already been told he was" — staged as
        // the radio at camp: a climber by the radio crate, grave; two more
        // climbers with bowed heads. No literal phone call (rig cannot do it).
        climber(cam, t, f, out, 0, RADIO[0], RADIO[2], f >= PEACH - 2 ? "stern" : "neutral", null, "stand", -0.1);
        climber(cam, t, f, out, 1, 6.8, -29.5, "nervous", null, "stand", -0.12);
        climber(cam, t, f, out, 2, 3.2, -29, "nervous", null, "stand", -0.12);
      }
      break;
    case "explain":
      // THE CUTAWAY (S6): Beck half-buried in the snow beside the battery prop
      // (world) — deliberately NO other people in frame. At "sun" he stirs:
      // head lifts, eyes open at "woke".
      if (f < SUN_W) {
        beck(cam, t, f, out, BECK_SNOW, "dazed", null, -0.15, "sit");
      } else {
        const lift = smooth((f - SUN_W) / 28);
        beck(cam, t, f, out, BECK_SNOW, f >= WOKE - 2 ? "neutral" : "dazed", null, -0.15 * (1 - lift), "sit");
        sparkFx(f, out, 0, 2.2, 0);
      }
      break;
    case "consequence":
      if (f < FROSTBITE) {
        // S7a: Beck stands up and WALKS FORWARD down the slope into Camp IV —
        // feet stepping while the body travels, no treadmill. Shocked climbers
        // at camp greet him (shock -> smile once he arrives, f>=1790).
        walkCampCrew(cam, t, f, out);
        const greet: Expr = f >= LIVED - 2 ? "smile" : "shock";
        climber(cam, t, f, out, 0, 3, -28, greet);
        climber(cam, t, f, out, 1, -3, -29, greet);
        climber(cam, t, f, out, 2, 5, -32, greet);
        sparkFx(f, out, 0, 2.2, -6);
      } else if (f < EIGHT) {
        // S7b: the frostbite close-up at camp — Beck pained, hand clutched to
        // his chest (dark staging, not graphic); two climbers behind, nervous.
        beck(cam, t, f, out, [0, 0, -30], "pained", "chest", -0.1);
        climber(cam, t, f, out, 0, -3.5, -32, "nervous");
        climber(cam, t, f, out, 1, 3.5, -32, "nervous");
      } else {
        // S7c: the memorial — 8 small stones on the slope (world prop).
        // Deliberately NO people in frame.
        break;
      }
      break;
    case "callback":
      // echo of the hook in golden light: Beck with his book "Left for Dead",
      // telling the crowd; his mates stand around him, smiling
      if (f < DISAGREED) {
        beck(cam, t, f, out, BOOK_SPOT, "smile", "paper", -0.05);
        climber(cam, t, f, out, 0, 5.5, -6, "smile");
        climber(cam, t, f, out, 1, 10.5, -6, "smile");
        climber(cam, t, f, out, 2, 6, -11, "neutral");
        climber(cam, t, f, out, 3, 10, -11, "smile");
      } else {
        beck(cam, t, f, out, BOOK_SPOT, "smile", "paper", -0.05);
        climber(cam, t, f, out, 0, 5.5, -6, "smile");
        climber(cam, t, f, out, 1, 10.5, -6, "smile");
      }
      break;
    default: break;
  }
  void THE; void STOOD; void BLIZZARD; void EVEREST; void WALKED; void BLIND1; void BECK; void BECAUSE; void MAY; void WORLD;
  void HIGH; void BALCONY_W; void WINDS; void SEVENTY; void SIXTY; void WHITE; void CAMPW; void BY; void MORNING; void LEFT;
  void HOURS; void DEAD; void WAS; void HERE; void FROZEN; void PHONE; void BLIND3; void WALKED2; void CAMP4; void ROB; void HALL;
  void HOME; void LEFT2; void MOUNTAIN; void FINISHED; void SO; void REMEMBER; void CAMP5; void CAMP; void TRAIL_END; void MEMORIAL;
  void viewOf; void fxNote; void fxBurst; void KID; void townsfolk;
  return out;
};
export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
