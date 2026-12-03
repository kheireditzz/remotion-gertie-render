// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for Joe Simpson.
// Joe Simpson (red jacket, bandaged right leg after the snap), Simon Yates (blue
// jacket), Richard (green jacket) and two background climbers at base camp.
// Cards live on the NOINK layer so the world ink pass never outlines their quads.
// Every crowd is 3-4 people, never one lonely figure (Kondo 1 Des 2026) — except the
// deliberate solitude beats: Joe alone crawling in the hook (S1) and on the long
// glacier crawl (S7a), Simon alone walking back to camp (S5b), and the clean
// explanation cutaway (S6, no people at all — the crevasse is the subject).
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
  THE, CUT_HOOK, IN, Y1985, JOE, SIMPSON, YATES, FIRST, NOW, DOWN,
  YATES2, FELL, CORNICE_W, CAUGHT, NEXT, SIMPSON2, SLIPPED, RIGHT, LEG,
  SNAPPED, SO, LOWERED, STORM_W, NEAR, YATES3, EDGE_W, SIMPSON3,
  HUNG, NOTHING, HE, YATES4, FOR, DRAGGED, EDGE2, YATES5, HE2, CUT, ROPE2,
  SIMPSON4, FELL2, LUCKILY, LEDGE, BROKE, UNLUCKILY, PARTNER, DEAD, WALKED,
  CAMP_W, HERE, LOWERED3, DEEPER, AND, STEEP, TRAPDOOR, THEN, CRAWL_W,
  FIVE, THREE2, DAYS, CRAWLING, BACK, YATES6, PACKING, SIMPSON5, REACHED,
  HE3, LIVED, WROTE, BOOK, TOUCHING, VOID, DOCTORS, NEVER, TWO, LATER,
  CLIMBED, SOME, NEVER2, DOWN_W,
  JOE_SUMMIT, SIMON_SUMMIT, JOE_ANCHOR, SIMON_CORNICE, JOE_CLIFF, SIMON_LOWER,
  JOE_HANG, SIMON_EDGE, JOE_LEDGE, RICHARD_CAMP,
  joeHookAt, ridgeWalkAt, joeLowerAt, joeHangAt, simonDragAt, joeFallAt,
  joeDeepAt, joeExitAt, joeCrawlAt, simonWalkBackAt, joeArriveAt,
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
/** Joe Simpson: red climbing jacket, dark trousers, red beanie-cap.
 *  The broken right leg is wrapped in a white bandage (bandage: true) from the
 *  hook on — the hook is a flash-forward of the crawl, after the snap. */
const JOE_O: Outfit = { jacket: "#c8352c", pants: "#3b3f52", boots: "#4a3426", hat: "cap", cap: "#c8352c", hair: "#2a1a10", skin: "#ffe2c2", bandage: true };
/** Simon Yates: blue climbing jacket, dark trousers, blue beanie-cap */
const SIMON_O: Outfit = { jacket: "#2f5f9a", pants: "#3b3f52", boots: "#4a3426", hat: "cap", cap: "#2f5f9a", hair: "#1a120a", skin: "#f5c9a0" };
/** Richard: green jacket — the third man at base camp */
const RICHARD_O: Outfit = { jacket: "#3f7a3a", pants: "#3b3f52", boots: "#4a3426", hat: "cap", cap: "#3f7a3a", hair: "#3a2a1a", skin: "#ecd0b6" };
const WALKER = (v: number) => townsfolk(v);

/** Joe, front-facing, at a given position (y = ground under his soles; use y>0 to hang him in the air) */
const joe = (cam: CamInfo, t: number, f: number, out: Stage, pos: V3, expr: Expr, prop: FrontOpts["prop"] = null, headTilt = 0, mode: FrontOpts["mode"] = "stand", tilt = 0) => {
  const y = pos[1];
  out.places.push(person(cam, { i: 3100, o: JOE_O, okey: "joe" }, pos[0], y, pos[2], { side: false, mirror: false },
    { mode, expr, prop, tilt, blink: lidAt(t, 3100, [CUT_HOOK / FPS, FELL / FPS, SIMPSON2 / FPS, CUT / FPS, FELL2 / FPS, LUCKILY / FPS, UNLUCKILY / FPS, SIMPSON5 / FPS]), headTilt }, {}));
  if (y <= 0.01) blob(out, pos[0], D0, pos[2]);
};
/** Simon Yates, front-facing */
const simon = (cam: CamInfo, t: number, f: number, out: Stage, pos: V3, expr: Expr, prop: FrontOpts["prop"] = null, headTilt = 0, mode: FrontOpts["mode"] = "stand", tilt = 0) => {
  out.places.push(person(cam, { i: 3101, o: SIMON_O, okey: "simon" }, pos[0], pos[1], pos[2], { side: false, mirror: false },
    { mode, expr, prop, tilt, blink: lidAt(t, 3101, [FELL / FPS, CUT / FPS, UNLUCKILY / FPS, SIMPSON5 / FPS]), headTilt }, {}));
  blob(out, pos[0], D0, pos[2]);
};
/** Richard, front-facing, at base camp */
const richard = (cam: CamInfo, t: number, f: number, out: Stage, pos: V3, expr: Expr) => {
  out.places.push(person(cam, { i: 3102, o: RICHARD_O, okey: "richard" }, pos[0], D0, pos[2], { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, 3102, [SIMPSON5 / FPS]) }, {}));
  blob(out, pos[0], D0, pos[2]);
};
/** one background climber at base camp */
const bgClimber = (cam: CamInfo, t: number, f: number, out: Stage, k: number, x: number, z: number, expr: Expr) => {
  const i = 3110 + k;
  out.places.push(person(cam, { i, o: WALKER(k * 2 + 1), okey: `bg${k}` }, x, D0, z, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, i, [SIMPSON5 / FPS]) }, {}));
  blob(out, x, D0, z);
};

/** Joe + Simon walk FORWARD down the ridge trail (S2b) — no treadmill */
const ridgeCrew = (cam: CamInfo, t: number, f: number, out: Stage) => {
  const outfits: [Outfit, string][] = [[JOE_O, "joe"], [SIMON_O, "simon"]];
  outfits.forEach(([o, key], k) => {
    const p = ridgeWalkAt(f, k), i = 3100 + k;
    const mirror = cam.right.x < 0; // walking -x/-z: mirror when the walk direction is camera-left
    out.places.push(person(cam, { i, o, okey: key }, p.x, D0, p.z, { side: p.moving, mirror },
      { mode: "stand", expr: "neutral", blink: lidAt(t, i) },
      { mode: "march", phase: (t * 1.6 + k * 0.2) % 1, expr: "neutral", blink: lidAt(t, i) }));
    blob(out, p.x, D0, p.z);
  });
};

/** Yates walks back to camp alone (S5b) — no treadmill */
const simonWalkBack = (cam: CamInfo, t: number, f: number, out: Stage) => {
  const p = simonWalkBackAt(f), i = 3101;
  const mirror = cam.right.x < 0;
  out.places.push(person(cam, { i, o: SIMON_O, okey: "simon" }, p.x, D0, p.z, { side: p.moving, mirror },
    { mode: "stand", expr: "nervous", blink: lidAt(t, i) },
    { mode: "march", phase: (t * 1.6) % 1, expr: "nervous", blink: lidAt(t, i) }));
  blob(out, p.x, D0, p.z);
};

/** a snow burst where Yates falls through the cornice (f416) and where Simpson slips (f548) */
const snowBurst = (f: number, out: Stage, x: number, y: number, z: number) => {
  const hits = [FELL, SIMPSON2];
  for (const h of hits) {
    if (f >= h && f < h + 18) {
      const u = q((f - h) / 18, 30);
      out.fx.push({ key: `burst${u}`, cw: 500, ch: 500, draw: (p) => fxBurst(p, u, "#ffffff"), x, y, z, w: 2.2, h: 2.2 });
      break;
    }
  }
};

/** the seated-drag haul: a slow lean oscillation so the drag reads as hauling, not sliding */
const dragTilt = (f: number) => 0.08 + 0.05 * Math.sin(f * 0.25);

/** everything with a face in shot `id` at time t (frame f) */
export const stage = (id: number, t: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1];
  LNAME = s.light;
  findSun(cam, SUN);
  void smooth;
  switch (s.crowd) {
    case "hook":
      // S1a: Joe seated-drag crawling FORWARD over the snow toward the camera,
      // BIG, bandaged leg, ice axe in hand. S1b (f>=60): his face looking up at
      // the cliff, shocked; the cut rope end dangles in the foreground (world prop).
      if (f < 60) {
        const p = joeHookAt(f);
        joe(cam, t, f, out, [p.x, 0, p.z], "pained", "axe", 0, "sit", dragTilt(f));
      } else {
        joe(cam, t, f, out, [0, 0, 5], "shock", null, -0.12);
      }
      break;
    case "setting":
      if (f < 300) {
        // the summit wide: Joe + Simon stand on Siula Grande, the rope between
        // them, many snow peaks behind
        joe(cam, t, f, out, JOE_SUMMIT, "neutral");
        simon(cam, t, f, out, SIMON_SUMMIT, "neutral");
      } else {
        // Joe + Simon walk FORWARD down the ridge trail — feet stepping while
        // the body travels, no treadmill
        ridgeCrew(cam, t, f, out);
      }
      break;
    case "action":
      if (f < 548) {
        // S3a: the cornice. Joe anchors at the top; Simon stands at the lip,
        // then FALLS through it at f416 (fall pose, legs kicked up) and the
        // rope catches him. Snow burst at the lip.
        joe(cam, t, f, out, JOE_ANCHOR, f >= FELL - 2 ? "shock" : "neutral", null, 0, "stand", f >= FELL - 2 ? -0.15 : 0);
        if (f < FELL) {
          simon(cam, t, f, out, SIMON_CORNICE, "neutral");
        } else {
          simon(cam, t, f, out, SIMON_CORNICE, "shock", null, 0, "fall");
        }
        snowBurst(f, out, 12, 1.5, -20);
      } else if (f < 638) {
        // S3b: the ice cliff. Simpson slips at f548 (fall pose), then sits
        // with the bandaged leg from the snap (f611), pained. Simon watches
        // from above, shocked, holding the rope.
        if (f < SNAPPED) {
          joe(cam, t, f, out, JOE_CLIFF, "shock", null, 0, "fall");
        } else {
          joe(cam, t, f, out, JOE_CLIFF, "pained", null, 0, "sit");
        }
        simon(cam, t, f, out, [10, 0, -13], f >= SIMPSON2 - 2 ? "shock" : "neutral");
        snowBurst(f, out, 8, 1.2, -16);
      } else {
        // S3c: the lowering. Joe sits, sliding down the snow slope on the
        // rope; Simon above leans back into the rope, the storm rising.
        const p = joeLowerAt(f);
        joe(cam, t, f, out, [p.x, p.y, p.z], "pained", null, 0, "sit", dragTilt(f) * 0.5);
        simon(cam, t, f, out, SIMON_LOWER, "stern", null, 0, "stand", -0.2);
      }
      break;
    case "snap":
      if (f < 1096) {
        // S4a: Simpson hangs in mid-air over the dark crevasse mouth, swaying
        // gently, legs folded; Simon at the edge leans into the rope.
        const h = joeHangAt(f);
        joe(cam, t, f, out, [h.x, h.y, h.z], f >= HUNG - 2 ? "pained" : "nervous");
        simon(cam, t, f, out, SIMON_EDGE, "nervous", null, 0, "stand", -0.18);
      } else if (f < 1214) {
        // S4b: Yates is dragged to the edge — leaning back, feet sliding
        // forward — then CUTS the rope at f1175 (knife arm raised).
        const d = simonDragAt(f);
        const knife: FrontOpts["prop"] = f >= CUT - 2 ? ["knife", smooth((f - (CUT - 2)) / 6)] : null;
        simon(cam, t, f, out, [d.x, 0, d.z], f >= CUT - 2 ? "pained" : "nervous", knife, 0, "stand", d.lean);
        const h = joeHangAt(f);
        joe(cam, t, f, out, [h.x, h.y, h.z], f >= CUT - 2 ? "shock" : "pained");
      } else {
        // S4c: Simpson falls into the crevasse — sinks onto the ledge, then
        // sits there dazed. The ledge sit starts the moment the fall ends
        // (f1239) so the crevasse is NEVER empty on screen (QA fix, f1250).
        const fall = joeFallAt(f);
        if (fall.visible) joe(cam, t, f, out, [fall.x, fall.y, fall.z], "shock", null, 0, "fall");
        else joe(cam, t, f, out, JOE_LEDGE, "dazed", null, 0, "sit");
        simon(cam, t, f, out, [17, 0, -23], "shock", null, 0, "stand", -0.3);
      }
      break;
    case "deadpan":
      if (f < UNLUCKILY) {
        // "Luckily, a ledge inside the crevasse broke his fall" — Joe sits on
        // the ledge in the dim blue crevasse, dazed, then relieved.
        joe(cam, t, f, out, JOE_LEDGE, f >= LUCKILY + 2 ? "relief" : "dazed", null, 0, "sit");
      } else {
        // "Unluckily, his partner thought he was dead and walked back to camp
        // alone" — Simon walks alone, no Joe in frame.
        simonWalkBack(cam, t, f, out);
      }
      break;
    case "explain":
      if (f < 1658) {
        // S6a: the cutaway — Joe lowers himself deeper into the dark crevasse
        // on the rope, seated, then slides toward the exit.
        const d = joeDeepAt(f);
        joe(cam, t, f, out, [d.x, d.y, d.z], "stern", null, 0, "sit");
      } else {
        // S6b: the snow-slope exit — Joe emerges onto the glacier, seated-drag
        // with the ice axe.
        const p = joeExitAt(f);
        joe(cam, t, f, out, [p.x, 0, p.z], "pained", "axe", 0, "sit", dragTilt(f));
      }
      break;
    case "consequence":
      if (f < 2003) {
        // S7a: the long crawl — Joe seated-drag across the glacier and moraine,
        // ice axe in hand, bandaged leg dragging.
        const p = joeCrawlAt(f);
        joe(cam, t, f, out, [p.x, 0, p.z], "pained", "axe", 0, "sit", dragTilt(f));
      } else {
        // S7b: base camp — Yates packing to leave, Richard and two climbers
        // by the tents.
        simon(cam, t, f, out, [-27, 0, -23], "neutral");
        richard(cam, t, f, out, RICHARD_CAMP, "neutral");
        bgClimber(cam, t, f, out, 0, -33, -22, "neutral");
        bgClimber(cam, t, f, out, 1, -27, -28, "neutral");
      }
      break;
    case "callback":
      if (f < 2252) {
        // S8a: Joe reaches camp — seated-drag into camp, then sitting; Yates
        // turns, shocked, then smiling; Richard and the climbers smile too.
        const p = joeArriveAt(f);
        joe(cam, t, f, out, [p.x, 0, p.z], f >= REACHED + 22 ? "smile" : "pained", "axe", 0, "sit", f >= REACHED + 22 ? 0 : dragTilt(f));
        simon(cam, t, f, out, [-27, 0, -23], f >= REACHED + 22 ? "smile" : "shock");
        richard(cam, t, f, out, RICHARD_CAMP, f >= REACHED + 22 ? "smile" : "shock");
        bgClimber(cam, t, f, out, 0, -33, -22, f >= REACHED + 22 ? "smile" : "shock");
        bgClimber(cam, t, f, out, 1, -27, -28, f >= REACHED + 22 ? "smile" : "shock");
      } else {
        // S8b: Joe's smiling close-up, holding the book "Touching the Void"
        // (the paper prop); Simon and Richard smile behind him.
        joe(cam, t, f, out, [-26.5, 0, -22.5], "smile", "paper");
        simon(cam, t, f, out, [-28, 0, -24], "smile");
        richard(cam, t, f, out, [-24, 0, -24], "smile");
      }
      break;
    default: break;
  }
  void THE; void CUT_HOOK; void IN; void Y1985; void JOE; void SIMPSON; void YATES; void FIRST; void NOW; void DOWN;
  void YATES2; void CORNICE_W; void CAUGHT; void NEXT; void SLIPPED; void RIGHT; void LEG;
  void SO; void LOWERED; void STORM_W; void NEAR; void YATES3; void EDGE_W; void SIMPSON3;
  void NOTHING; void HE; void YATES4; void FOR; void DRAGGED; void EDGE2; void YATES5; void HE2; void ROPE2;
  void SIMPSON4; void FELL2; void LUCKILY; void LEDGE; void BROKE; void PARTNER; void DEAD; void WALKED;
  void CAMP_W; void HERE; void LOWERED3; void DEEPER; void AND; void STEEP; void TRAPDOOR; void THEN; void CRAWL_W;
  void FIVE; void THREE2; void DAYS; void CRAWLING; void BACK; void YATES6; void PACKING; void SIMPSON5;
  void HE3; void LIVED; void WROTE; void BOOK; void TOUCHING; void VOID; void DOCTORS; void NEVER; void TWO; void LATER;
  void CLIMBED; void SOME; void NEVER2; void DOWN_W;
  void viewOf; void fxNote; void fxStars; void KID;
  return out;
};
export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
