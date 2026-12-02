// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for Diana Nyad.
// Diana Nyad, swimming Cuba to Florida (31 Aug – 2 Sep 2013): the Havana crowd on
// the seawall, the boat crew, the kayaker, the Key West beach crowd, the beach-path
// walker of the explanation cutaway, and the tiny marching figures of the
// yellow-brick-road hallucination.
// Cards live on the NOINK layer so the world ink pass never outlines their quads.
// Every crowd is 3-9 people, never one lonely figure (Kondo 1 Des 2026) — except
// the deliberate solitude beat: Diana ALONE in the open sea (she IS alone — that
// is the story), and the clean explanation cutaway (S6a, the walker alone on the
// path — the pace is the subject).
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
  SWAM, ALL, BECAUSE, ON, JUMPED, HAVANA, MILES, KEY, SWAM2, NIGHT, JELLYFISH,
  DARK, HALFWAY, MIND, ROAD, THEM, LUCKILY, BANANAS, AWAY, UNLUCKILY, VOMITED,
  SO, STOPPING, WALK, SHOPS, NIGHTS, SEPTEMBER, BEACH, UP, CAGE2, NEVER, SO2,
  REMEMBER, YOUNG, STOP,
  DIANA_START, DIANA_BEACH, BOAT_Z, KAYAK_Z, SEAWALL_TOP,
  dianaAt, dianaPose, boatAt, kayakAt,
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
/** Diana Nyad, 64, marathon swimmer: dark one-piece swimsuit (jacket + pants
 *  the same dark navy), blue swim cap, no goggles drawn — her jellyfish mask
 *  is a 3D prop on the boat in world.ts, never on her face in the swim shots. */
const DIANA_O: Outfit = { jacket: "#1a2a4a", pants: "#1a2a4a", boots: "#1a2a4a", hat: "cap", cap: "#1e5fd6", hair: "#3a2a1a", skin: "#f5c9a0" };
/** the escort-boat crew + the kayaker + the beach crowds: townsfolk in varied outfits */
const WALKER = (v: number) => townsfolk(v);
/** the boat crew: white shirts, dark shorts — the handlers who feed her */
const CREW_O: Outfit = { jacket: "#f4f1ea", pants: "#2f4a6a", boots: "#5a3b2a", hat: "cap", cap: "#e8c33a", hair: "#2a1a10", skin: "#ffe2c2" };

/** the Havana crowd: 7 people on the promenade behind the seawall, watching the sea */
const HAVANA_CROWD: [number, number][] = [[-46, -12], [-47, -6], [-45, 0], [-47, 5], [-46, 10], [-48, -2], [-45, 8]];
/** the Key West crowd: 9 people on the beach around Diana's landing point */
const KEYWEST_CROWD: [number, number][] = [[46, -8], [48, -3], [50, 2], [47, 6], [52, -6], [54, 0], [49, 9], [56, -2], [44, 4]];
/** the tiny marching figures of the hallucination (Seven Dwarfs on the yellow
 *  brick road): 3 small figures marching along the road, scale 0.45 */
const ROAD_FIGURES: [number, number][] = [[-5, -1.5], [-2, 1], [2, -1]];

/** one Havana watcher, front-facing, looking out to sea */
const havanaWatcher = (cam: CamInfo, t: number, f: number, out: Stage, k: number, x: number, z: number, expr: Expr) => {
  const i = 2401 + k;
  out.places.push(person(cam, { i, o: WALKER(k), okey: `havana${k}` }, x, SEAWALL_TOP, z, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, i, [SWAM / FPS, JUMPED / FPS, LUCKILY / FPS]), headTilt: -0.08 }, {}));
  blob(out, x, SEAWALL_TOP, z);
};
/** all 7 Havana watchers at once (the setting wide) */
const havanaCrowd = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr) => {
  HAVANA_CROWD.forEach(([x, z], k) => havanaWatcher(cam, t, f, out, k, x, z, expr));
};

/** one Key West beachgoer, front-facing, cheering */
const beachgoer = (cam: CamInfo, t: number, f: number, out: Stage, k: number, x: number, z: number, expr: Expr, wave = 0) => {
  const i = 2420 + k;
  out.places.push(person(cam, { i, o: WALKER(10 + k), okey: `beach${k}` }, x, 0.06, z, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, i, [BEACH / FPS, UP / FPS, NEVER / FPS]), wave }, {}));
  blob(out, x, 0.06, z);
};
/** all 9 Key West beachgoers at once */
const beachCrowd = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, wave = 0) => {
  KEYWEST_CROWD.forEach(([x, z], k) => beachgoer(cam, t, f, out, k, x, z, expr, wave));
};

/** Diana, wherever she is. Swim = side-on card rolled horizontal (head +x,
 *  toward Key West), limbs cycling as strokes; on land / treading water she is
 *  upright. No ground blob while she is IN the water (a flat blob would float
 *  on the sea); on the seawall and the sand she gets one. */
const diana = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, headTilt = 0, wave?: number) => {
  const d = dianaAt(f), pose = dianaPose(f);
  const swaps = [SWAM / FPS, JUMPED / FPS, JELLYFISH / FPS, LUCKILY / FPS, UNLUCKILY / FPS, NEVER / FPS, YOUNG / FPS];
  if (pose === "swim") {
    // side-on, rolled -90° so the upright card lies horizontal, head forward
    // (+x, toward Key West); march limbs cycle as swim strokes at ~0.9 Hz.
    // The mesh origin is her feet; her head is +2.16 m in +x. Cameras look at
    // d.x + 1 (her body centre). Mirror follows the camera side so her profile
    // always faces the direction of travel.
    const mirror = cam.right.x < 0;
    const p = person(cam, { i: 2400, o: DIANA_O, okey: "diana" }, d.x, d.y, d.z, { side: true, mirror },
      { mode: "stand", expr, blink: lidAt(t, 2400, swaps), headTilt },
      { mode: "march", phase: (t * 0.9) % 1, expr, blink: lidAt(t, 2400, swaps) });
    out.places.push({ ...p, roll: -Math.PI / 2 });
    return;
  }
  // upright: on the seawall (y 1.32), treading water at the boat (sunk to
  // chest depth so only head + shoulders show), staggering ashore / on sand.
  let y = d.y;
  if (f >= 1143 && f < 1460) y = -1.25; // treading water: chest-deep
  else if (f >= 1856 && f < 1928) y = -1.1 + (0.06 + 1.1) * smooth((f - 1856) / 72); // wading out of the sea
  const mode: FrontOpts["mode"] = pose === "march" ? "march" : "stand";
  out.places.push(person(cam, { i: 2400, o: DIANA_O, okey: "diana" }, d.x, y, d.z, { side: false, mirror: false },
    { mode, phase: (t * 0.9) % 1, expr, blink: lidAt(t, 2400, swaps), headTilt, wave }, {}));
  if (f < 408 || f >= 1928) blob(out, d.x, y, d.z); // only on solid ground, never on the sea
};

/** a small burst of stars above Diana's head when she says "never, ever give up" */
const sparkFx = (f: number, out: Stage, x: number, y: number, z: number) => {
  if (f >= NEVER && f < NEVER + 18) {
    const u = q((f - NEVER) / 18, 30);
    out.fx.push({ key: `stars${u}`, cw: 300, ch: 300, draw: (p) => fxStars(p, u), x, y, z, w: 1.6, h: 1.6 });
  }
};

/** the boat crew: 2 handlers standing on the escort boat's deck, leaning over
 *  the rail toward Diana (the boat moves with her — positions are relative to
 *  boatAt(f)). The banana they hold out is a 3D prop in world.ts. */
const boatCrew = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr) => {
  const b = boatAt(f);
  [[-1, 0], [1.5, 1]].forEach(([ox, k], i) => {
    const ii = 2450 + k;
    out.places.push(person(cam, { i: ii, o: CREW_O, okey: `crew${k}` }, b[0] + ox, 0.85, b[2] + 0.4, { side: false, mirror: false },
      { mode: "stand", expr, blink: lidAt(t, ii, [BANANAS / FPS, UNLUCKILY / FPS]), headTilt: 0.22 }, {}));
  });
};

/** the kayaker: seated in the kayak, paddling beside Diana */
const kayaker = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr) => {
  const k = kayakAt(f);
  out.places.push(person(cam, { i: 2460, o: WALKER(20), okey: "kayaker" }, k[0], 0.25, k[2], { side: false, mirror: false },
    { mode: "sit", expr, blink: lidAt(t, 2460, [JELLYFISH / FPS, LUCKILY / FPS]) }, {}));
};

/** the beach-path walker of the explanation cutaway: strolling slowly along
 *  the path at the same pace Diana swims — the "slow walk" analogy. */
const walker = (cam: CamInfo, t: number, f: number, out: Stage) => {
  const x = 4 + ((f - SO) / (WALK - SO)) * 10;
  out.places.push(person(cam, { i: 2470, o: WALKER(30), okey: "walker" }, x, 0.06, 25, { side: true, mirror: false },
    { mode: "stand", expr: "neutral", blink: lidAt(t, 2470) },
    { mode: "march", phase: (t * 0.55) % 1, expr: "neutral", blink: lidAt(t, 2470) }));
  blob(out, x, 0.06, 25);
};

/** the tiny marching figures on the yellow brick road (hallucination, S4b) */
const roadFigures = (cam: CamInfo, t: number, f: number, out: Stage) => {
  ROAD_FIGURES.forEach(([x, z], k) => {
    const i = 2480 + k;
    const p = person(cam, { i, o: townsfolk(40 + k), okey: `dwarf${k}` },
      x + ((f - ROAD) * 0.004), 0.05, z, { side: true, mirror: false },
      { mode: "stand", expr: "neutral", blink: 0 },
      { mode: "march", phase: (t * 1.2 + k * 0.33) % 1, expr: "neutral", blink: 0 }, 0.45);
    out.places.push(p);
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
      // S1a is Diana swimming BIG, jellyfish around her, the shark fin behind;
      // S1b (f>=60) is her determined face above the water, BIG; S1c (f>=150)
      // pulls back: Diana swimming, the shark fin and jellyfish in frame
      if (f < 60) diana(cam, t, f, out, "stern", -0.1);
      else if (f < 150) {
        // face close-up: upright, chest-deep, only head + shoulders above water
        const d = dianaAt(f);
        out.places.push(person(cam, { i: 2400, o: DIANA_O, okey: "diana" }, d.x, -1.25, d.z, { side: false, mirror: false },
          { mode: "stand", expr: "stern", blink: lidAt(t, 2400, [SWAM / FPS, ALL / FPS]), headTilt: -0.08 }, {}));
      } else diana(cam, t, f, out, f >= DARK - 2 ? "nervous" : "stern", -0.1);
      break;
    case "setting":
      if (f < JUMPED) {
        // the Havana wide: Diana standing on the seawall + the whole crowd
        // behind her on the promenade, watching the sea
        diana(cam, t, f, out, "neutral");
        havanaCrowd(cam, t, f, out, "neutral");
      } else {
        // she has dived in: Diana swimming away from the seawall, the crowd
        // still watching from the promenade
        diana(cam, t, f, out, "stern", -0.1);
        havanaCrowd(cam, t, f, out, "neutral");
      }
      break;
    case "action":
      if (f < JELLYFISH) {
        // S3a: the open sea — Diana swims forward, camera tracking; the
        // kayaker paddles beside her
        diana(cam, t, f, out, "stern", -0.1);
        kayaker(cam, t, f, out, "neutral");
      } else {
        // S3b: the glowing jellyfish drift around her — she is nervous now
        diana(cam, t, f, out, "nervous", -0.1);
        kayaker(cam, t, f, out, "nervous");
      }
      break;
    case "snap":
      if (f < ROAD) {
        // S4a: the box jellyfish close-up — Diana pained behind it
        diana(cam, t, f, out, f >= MIND - 2 ? "pained" : "nervous", -0.12);
      } else {
        // S4b: the hallucination — Diana swims over the yellow brick road
        // while the tiny figures march below her, under the water
        diana(cam, t, f, out, "nervous", -0.1);
        roadFigures(cam, t, f, out);
      }
      break;
    case "deadpan":
      if (f < UNLUCKILY) {
        // "Luckily, her team fed her bananas" — Diana stopped at the boat,
        // treading water, the crew leaning over the rail with the banana
        diana(cam, t, f, out, f >= BANANAS - 2 ? "smile" : "neutral", -0.08);
        boatCrew(cam, t, f, out, "smile");
      } else {
        // "Unluckily, the mask" — Diana pained, head down, the sick splash;
        // the crew concerned on the boat
        diana(cam, t, f, out, f >= VOMITED - 2 ? "pained" : "nervous", -0.12);
        boatCrew(cam, t, f, out, "nervous");
      }
      break;
    case "explain":
      if (f < WALK) {
        // S6a — THE CUTAWAY: the walker alone on the beach path, strolling at
        // the same slow pace Diana swims. No crowd: the pace is the subject.
        walker(cam, t, f, out);
      } else {
        // S6b: Diana swimming steadily, calm — she never stops
        diana(cam, t, f, out, f >= NIGHTS - 2 ? "nervous" : "neutral", -0.1);
        kayaker(cam, t, f, out, "neutral");
      }
      break;
    case "consequence":
      if (f < UP) {
        // S7a: ashore — Diana staggers out of the water onto the sand, the
        // beach crowd cheering her in, hands up
        diana(cam, t, f, out, "relief", -0.08);
        beachCrowd(cam, t, f, out, "laugh", 1);
      } else {
        // S7b: "never, ever give up" — Diana smiling, exhausted, one hand
        // raised; the crowd cheering behind her (stars burst at NEVER)
        diana(cam, t, f, out, f >= NEVER - 2 ? "smile" : "relief", -0.08, 1);
        beachCrowd(cam, t, f, out, "laugh", 1);
        const d = dianaAt(f);
        sparkFx(f, out, d.x, d.y + 2.4, d.z);
      }
      break;
    case "callback":
      // echo of the hook in golden light: Diana standing on the beach,
      // smiling; her friends beside her, cheering
      diana(cam, t, f, out, f >= YOUNG - 2 ? "smile" : "relief", -0.08, 1);
      beachCrowd(cam, t, f, out, f >= YOUNG - 2 ? "laugh" : "grin", 1);
      break;
    default: break;
  }
  void SWAM; void ALL; void BECAUSE; void ON; void HAVANA; void MILES; void KEY; void SWAM2; void NIGHT;
  void DARK; void HALFWAY; void MIND; void THEM; void AWAY; void VOMITED; void SO; void STOPPING;
  void SHOPS; void SEPTEMBER; void BEACH; void CAGE2; void SO2; void REMEMBER; void STOP;
  void DIANA_START; void DIANA_BEACH; void BOAT_Z; void KAYAK_Z;
  void viewOf; void fxNote; void fxBurst; void KID;
  return out;
};
export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
