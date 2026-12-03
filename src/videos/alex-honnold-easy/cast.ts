// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for Alex Honnold.
// Alex Honnold, free soloing El Capitan (3 June 2017): the valley watchers with
// telescopes and cameras, the photographers, the friends cheering on the summit,
// and the pianist of the explanation cutaway.
// Cards live on the NOINK layer so the world ink pass never outlines their quads.
// Every crowd is 3-7 people, never one lonely figure (Kondo 1 Des 2026) — except
// the deliberate solitude beat: Honnold ALONE on the wall (he IS alone — that is
// the story), and the clean explanation cutaway (S6a, the pianist alone at the
// piano — the keys are the subject).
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
  CLIMBED, ALL, BECAUSE, EL, PLANNED, STARTED, CHALK, BOULDER, PENCIL, SIXTY,
  HALFWAY, COIN, LUCKILY, TOP, MINUTES, UNLUCKILY, CAMERAS, SO, PIANIST, FEAR,
  BORING, FREE, ACADEMY, SO2, REMEMBER, FEARLESS, SAY,
  HONNOLD_BASE, HONNOLD_BOULDER, HONNOLD_CRACK, HONNOLD_TOP, PIANIST_POS, WALL_TOP,
  honnoldAt, honnoldPose,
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
/** Alex Honnold, free soloist: dark climbing shirt, grey climbing trousers, red
 *  climbing shoes, dark hair, no hat — his chalk bag rides at his waist (a 3D
 *  pouch in world.ts, following him up the wall). */
const HONNOLD_O: Outfit = { jacket: "#33333d", pants: "#4a4a52", boots: "#c8352c", hat: "hair", hair: "#2a1a10", skin: "#f5c9a0" };
/** the valley watchers / photographers / summit friends: townsfolk in varied outfits */
const WALKER = (v: number) => townsfolk(v);
/** the pianist: dark suit, seated at the piano */
const PIANIST_O: Outfit = { jacket: "#2a2a33", pants: "#2a2a33", boots: "#1a1a1a", hat: "hair", hair: "#3a2a1a", skin: "#ffe2c2" };

/** the valley crowd: 7 watchers spread across the meadow, looking up at the wall */
const WATCHERS: [number, number][] = [[-8, -6], [-4, -9], [3, -7], [8, -5], [0, -11], [12, -1], [-12, -2]];
/** the photographers: 2 of the watchers stand behind tripod cameras (3D props in world.ts) */
const PHOTOGS: [number, number][] = [[-6, -8], [6, -9]];
/** the summit friends: 3 people cheering beside Honnold on the plateau (y = 55) */
const FRIENDS: [number, number][] = [[-2, -29], [0.9, -29.4], [2.2, -28.8]]; // kept within ±2.5 m of Honnold: the S7a/S7b cameras are too tight to show friends at x ±3.5 or -6 (they cropped out of the summit still)

/** one valley watcher, front-facing, head tilted up at the wall */
const watcher = (cam: CamInfo, t: number, f: number, out: Stage, k: number, x: number, z: number, expr: Expr) => {
  const i = 2301 + k;
  out.places.push(person(cam, { i, o: WALKER(k), okey: `watch${k}` }, x, D0, z, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, i, [CLIMBED / FPS, BOULDER / FPS, COIN / FPS, LUCKILY / FPS, UNLUCKILY / FPS]), headTilt: -0.12 }, {}));
  blob(out, x, D0, z);
};
/** all 7 valley watchers at once (wide shots) */
const watchCrowd = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr) => {
  WATCHERS.forEach(([x, z], k) => watcher(cam, t, f, out, k, x, z, expr));
};

/** Honnold on the wall / at the base / on the summit, at his climb height.
 *  No ground blob while he is ON the wall (a flat blob would float in mid-air);
 *  on the base boulder and the summit plateau he gets one. */
const honnold = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, headTilt = 0, wave?: number) => {
  const h = honnoldAt(f), pose = honnoldPose(f);
  const onWall = h.y > 3 && h.y < WALL_TOP;
  const swaps = [CLIMBED / FPS, BOULDER / FPS, COIN / FPS, LUCKILY / FPS, TOP / FPS, UNLUCKILY / FPS, ACADEMY / FPS, FEARLESS / FPS];
  if (pose === "kick") {
    // the Boulder Problem karate kick: side-on, braced wide lunge (push mode:
    // legs split wide, both feet planted, torso leaning into the wall) with
    // BOTH arms reaching forward-up to a hold at face height. The march pose
    // read as standing (feet dangling, arms hanging invisible against the dark
    // torso). The hand target is forward, not straight up: in this flat rig
    // the head sits directly above-forward of the shoulder, so a steeper
    // target would put the hand ON the face (the head is drawn after the
    // arms and would swallow it); (580,420) is the steepest reach whose arm
    // stays fully visible against the wall, clear of the chin.
    const mirror = cam.right.x < 0;
    out.places.push(person(cam, { i: 2300, o: HONNOLD_O, okey: "honnold" }, h.x, h.y, h.z, { side: true, mirror },
      { mode: "stand", expr, blink: lidAt(t, 2300, swaps), headTilt },
      { mode: "push", pose: 1, hand: [580, 420], expr, blink: lidAt(t, 2300, swaps) }));
    return;
  }
  const mode: FrontOpts["mode"] = pose === "march" ? "march" : "stand";
  out.places.push(person(cam, { i: 2300, o: HONNOLD_O, okey: "honnold" }, h.x, h.y, h.z, { side: false, mirror: false },
    { mode, phase: (t * 1.6) % 1, expr, blink: lidAt(t, 2300, swaps), headTilt, wave }, {}));
  if (!onWall) blob(out, h.x, h.y, h.z);
};

/** a small burst of stars above Honnold's head when his hands slap the summit lip */
const sparkFx = (f: number, out: Stage, x: number, y: number, z: number) => {
  if (f >= TOP && f < TOP + 18) {
    const u = q((f - TOP) / 18, 30);
    out.fx.push({ key: `stars${u}`, cw: 300, ch: 300, draw: (p) => fxStars(p, u), x, y, z, w: 1.6, h: 1.6 });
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
      // S1a is Honnold tiny on the giant wall; S1b (f>=60) is his determined
      // face BIG, clinging to the rock, chalked hands
      honnold(cam, t, f, out, f >= 60 ? "stern" : "neutral", -0.12);
      break;
    case "setting":
      if (f < PLANNED) {
        // the valley wide: Honnold at the base + the whole crowd watching up
        honnold(cam, t, f, out, "neutral");
        watchCrowd(cam, t, f, out, "neutral");
      } else {
        // Honnold at the base, chalking his hands; two watchers at the edges
        honnold(cam, t, f, out, f >= CHALK - 2 ? "stern" : "neutral", -0.1);
        watcher(cam, t, f, out, 0, -8, -6, "neutral");
        watcher(cam, t, f, out, 1, 8, -5, "neutral");
      }
      break;
    case "action":
      if (f < BOULDER) {
        // S3a: the lower wall — Honnold climbs UP, limbs moving, camera tracking
        honnold(cam, t, f, out, "stern", -0.1);
      } else {
        // S3b: the Boulder Problem — the karate kick, side-on, stretched wide
        honnold(cam, t, f, out, "pained", -0.08);
      }
      break;
    case "snap":
      if (f < 1120) {
        // S4a: the coin-wide crack — Honnold close-up, shocked, looking down
        // at the drop below
        honnold(cam, t, f, out, f >= COIN - 2 ? "shock" : "stern", -0.14);
      } else {
        // S4b: the dizzying drop — Honnold small on the wall, the valley floor
        // far below; no crowd in frame (the scale IS the shot)
        honnold(cam, t, f, out, "shock", -0.12);
      }
      break;
    case "deadpan":
      if (f < UNLUCKILY) {
        // "Luckily, every move felt like muscle memory" — Honnold at the top,
        // relieved, hands on the summit lip (stars burst at TOP)
        honnold(cam, t, f, out, f >= TOP - 2 ? "relief" : "stern", -0.1);
        sparkFx(f, out, HONNOLD_TOP[0], HONNOLD_TOP[1] + 2.4, HONNOLD_TOP[2]);
      } else {
        // "Unluckily, the cameras were shaking" — the valley floor: the
        // photographers behind their tripod cameras + the watchers, all
        // terrified, staring up
        PHOTOGS.forEach(([x, z], k) => watcher(cam, t, f, out, 10 + k, x, z, "shock"));
        watchCrowd(cam, t, f, out, f >= CAMERAS - 2 ? "shock" : "nervous");
      }
      break;
    case "explain":
      if (f < PIANIST) {
        // S6a — THE CUTAWAY: the pianist alone at the piano in the meadow,
        // seated, focused. No crowd: the keys are the subject.
        out.places.push(person(cam, { i: 2310, o: PIANIST_O, okey: "pianist" }, PIANIST_POS[0], D0, PIANIST_POS[2], { side: false, mirror: false },
          { mode: "sit", expr: "neutral", blink: lidAt(t, 2310) }, {}));
        blob(out, PIANIST_POS[0], D0, PIANIST_POS[2]);
      } else {
        // S6b: Honnold's hands finding holds by memory (flashback, mid-wall) —
        // calm, focused, climbing steadily
        honnold(cam, t, f, out, f >= FEAR - 2 ? "nervous" : "neutral", -0.1);
      }
      break;
    case "consequence":
      if (f < ACADEMY) {
        // S7a: the summit — Honnold standing on top, relieved; three friends
        // cheering beside him, hands up
        honnold(cam, t, f, out, "relief", -0.08, 1);
        FRIENDS.forEach(([x, z], k) => {
          const i = 2320 + k;
          out.places.push(person(cam, { i, o: WALKER(6 + k), okey: `friend${k}` }, x, D0 + 55, z, { side: false, mirror: false },
            { mode: "stand", expr: "laugh", blink: lidAt(t, i), wave: 1 }, {}));
          blob(out, x, D0 + 55, z);
        });
      } else {
        // S7b: the Oscar — Honnold smiling behind the statuette, friends
        // cheering beside him
        honnold(cam, t, f, out, "smile", -0.08);
        FRIENDS.forEach(([x, z], k) => {
          const i = 2320 + k;
          out.places.push(person(cam, { i, o: WALKER(6 + k), okey: `friend${k}` }, x, D0 + 55, z, { side: false, mirror: false },
            { mode: "stand", expr: "grin", blink: lidAt(t, i), wave: 1 }, {}));
          blob(out, x, D0 + 55, z);
        });
      }
      break;
    case "callback":
      // echo of the hook in golden light: Honnold standing on the summit,
      // smiling; his friends beside him, cheering
      honnold(cam, t, f, out, f >= FEARLESS - 2 ? "smile" : "relief", -0.08);
      FRIENDS.forEach(([x, z], k) => {
        const i = 2320 + k;
        out.places.push(person(cam, { i, o: WALKER(6 + k), okey: `friend${k}` }, x, D0 + 55, z, { side: false, mirror: false },
          { mode: "stand", expr: f >= FEARLESS - 2 ? "laugh" : "grin", blink: lidAt(t, i), wave: 1 }, {}));
        blob(out, x, D0 + 55, z);
      });
      break;
    default: break;
  }
  void CLIMBED; void ALL; void BECAUSE; void EL; void PLANNED; void STARTED; void CHALK; void PENCIL; void SIXTY;
  void HALFWAY; void MINUTES; void CAMERAS; void SO; void PIANIST; void BORING; void FREE; void SO2; void REMEMBER;
  void SAY; void HONNOLD_BASE; void HONNOLD_BOULDER; void HONNOLD_CRACK;
  void viewOf; void fxNote; void fxBurst; void KID;
  return out;
};
export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
