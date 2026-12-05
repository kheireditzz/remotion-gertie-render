// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for Cheval.
// Ferdinand Cheval (French postman 1879, navy jacket + 8 gold buttons + navy kepi
// "POSTES" + brown leather mailbag + THICK MOUSTACHE + goatee — see
// referensi/REFERENSI.md; young version dark moustache, old version grey).
// Hauterives villagers + tourists (townsfolk). Cards live on the NOINK layer
// so the world ink pass never outlines their quads.
// Every crowd is 6-14 people, never one lonely figure (Kondo 1 Des 2026).
// KUALITAS REFERENSI — VIDEO ES PUTER + STANDAR VISUAL REL KERETA: characters
// are BIG in frame (medium/close-up dominant, 60-70% of frame height) — the
// cameras in story.ts sit close for that; the cast here keeps everyone whole
// and readable at those distances. Wajah besar, ekspresi JELAS (kaget/senyum/takut).
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, townsfolk, KID, fxNote, fxStars, fxShadow, fxContact,
  Outfit, Expr, FrontOpts, SideOpts, RIFLEMAN, OFFICER, mix,
} from "./toon";
import {
  FPS, D0, SHOTS, smooth, clamp01, V3,
  HOOK_END, TODAY, CTA,
  TOURISTS, NEIGHBOURS, ROAD_Z,
  chevalAt, chevalPhase, barrowAt,
  palaceGrowthAt, lampAt, dreamAt, stoneGlowAt,
  TRIP, STONE, CASTLE, Y1879, DREAM, DECISION, LUCKILY, UNLUCKILY, FOOL,
  POCKET, WHEELBARROW, LAMP, GREW, Y1912, BECAUSE, SUBSCRIBE,
  lightAt,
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
  scale?: number; mirror?: boolean; yaw?: number; roll?: number; sy?: number; size?: [number, number, number];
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
    s += Math.round(70 + 54 * hh(i * 31 + n, 13)); // kit stickman 2.5D: blink every ±96 f (avg ~97 f), offset per character
  }
  return 0;
};

/** POSE-TO-POSE ~12 fps (kit stickman 2.5D): character POSE phases are quantized
 *  to 2.5 f steps (12 fps effective) — positions, camera, blinks and world
 *  effects stay smooth and unquantized. */
const fq = (f: number) => Math.floor(f / 2.5) * 2.5;
/** easeOutBack (kit stickman 2.5D, s=1.9): overshoots past 1 then settles — the
 *  springy end of a gesture (a point, a step, an entrance). */
const easeOutBack = (t: number, s = 1.9) => { const u = t - 1; return 1 + (s + 1) * u * u * u + s * u * u; };
const fkey = (o: object) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? q(v) : v));

type Who = { i: number; o: Outfit; okey: string };
const person = (cam: CamInfo, who: Who, x: number, y: number, z: number, view: { side: boolean; mirror: boolean }, fo: FrontOpts, so: SideOpts, scale = 1, roll = 0): Place & { tierKey: string } => {
  const d = cam.pos.distanceTo(tmp.set(x, y + 1.2, z)) / scale;
  const [w, h, k] = tier(d);
  const mirror = view.side && view.mirror, light = light2D(cam, mirror), seed = seedOf(who.i);
  const f2: FrontOpts = { ...fo, light, seed }, s2: SideOpts = { ...so, light, seed };
  const key = view.side ? `S|${who.okey}|${fkey(s2)}` : `F|${who.okey}|${fkey(f2)}`;
  // SQUASH & STRETCH (kit stickman 2.5D): the body stretches at the top of a
  // step and squashes on landing, ±3% on the walk phase; stand = 1 (no squash).
  // The walk phase is already pose-to-pose quantized by the caller, so the
  // squash steps at 12 fps too. Roll is a mesh transform (a falling body tips
  // over), NOT part of the draw key — the texture is shared across the tip-over.
  const ph = view.side ? (so.phase ?? 0) : (fo.phase ?? 0);
  const md = view.side ? so.mode : fo.mode;
  const sy = md === "march" ? 1 + 0.03 * Math.cos(4 * Math.PI * ph) : 1;
  return {
    key, x, y, z, scale, mirror, tierKey: `${w}`, sy, ...(roll ? { roll } : {}),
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
/** FERDINAND CHEVAL (young, 1879, age 43) — French postman: navy jacket with
 *  GOLD buttons, navy trousers, black boots, navy kepi (cap), THICK dark
 *  moustache. Max 3 colours + gold accent, character sheet. */
const CHEVAL_O: Outfit = { jacket: "#1e2a5a", pants: "#232a3d", boots: "#1a1a20", hat: "cap", cap: "#1e2a5a", moustache: "#3a2418", goatee: true, skin: "#f5c9a0", buttons: "#e8c45a", belt: "#e8c45a" };
/** CHEVAL OLD (1912, age 75) — same uniform, GREY moustache (age shows).
 *  v1 BUG: grey #c8c0b8 was nearly invisible against skin #f5c9a0 and the
 *  kit drew NO goatee at all — darkened to #8f867c + goatee added (toon.ts). */
const CHEVAL_OLD_O: Outfit = { ...CHEVAL_O, moustache: "#8f867c" };
/** villagers / tourists: townsfolk palette (1879 French village dress). */
const VILLAGER_O = (k: number): Outfit => townsfolk(40 + k);

/** Cheval, front-facing. `side` draws the profile (S6 wheelbarrow push,
 *  S7 hammering). `old` switches to the grey-moustache outfit (S9-S11).
 *  `tilt` = forward lurch in degrees (the trip, S1). `prop` = hand prop
 *  (hammer in S7 — replaced by the animated hammer Fx, see case 7).
 *  `sideOpts` = bodySide push mode (S4 bend-to-pick, S6 push, S7 strike):
 *  mode "push" leans the body and reaches the arms to `hand` (canvas
 *  units, 600x1000 design space) at `pose` 0..1. */
const cheval = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, z: number, side = false, mirror = false, old = false, tilt = 0, prop: FrontOpts["prop"] = null, sideOpts?: { mode?: SideOpts["mode"]; pose?: number; hand?: [number, number]; prop?: ["hammer", number] }) => {
  const i = old ? 3801 : 3800;
  const o = old ? CHEVAL_OLD_O : CHEVAL_O;
  const swaps = [HOOK_END / FPS, STONE / FPS, DREAM / FPS, DECISION / FPS, LUCKILY / FPS, UNLUCKILY / FPS, FOOL / FPS, WHEELBARROW / FPS, LAMP / FPS, GREW / FPS, Y1912 / FPS, BECAUSE / FPS, CTA / FPS];
  const at = chevalAt(f);
  const walking = at.mode === "walk";
  if (side) {
    out.places.push(person(cam, { i, o, okey: old ? "chevOldS" : "chevS" }, x, 0, z, { side: true, mirror },
      { tilt }, { mode: sideOpts?.mode ?? (walking ? "march" : "stand"), expr, blink: lidAt(t, i, swaps), phase: walking ? chevalPhase(fq(f)) : fq(f) / 66.7 + 1.11, pose: sideOpts?.pose, hand: sideOpts?.hand, prop: sideOpts?.prop }));
  } else {
    out.places.push(person(cam, { i, o, okey: old ? "chevOld" : "chev" }, x, 0, z, { side: false, mirror: false },
      { mode: walking ? "march" : "stand", expr, blink: lidAt(t, i, swaps), phase: walking ? chevalPhase(fq(f)) : fq(f) / 66.7 + 1.11, tilt, prop }, {}));
  }
  blob(out, x, 0, z);
};
/** one villager / tourist, front-facing. `prop` = hand prop, e.g. "point" for
 *  the S5 neighbours mocking Cheval. */
const villager = (cam: CamInfo, t: number, f: number, out: Stage, k: number, x: number, z: number, expr: Expr, kid = false, prop: FrontOpts["prop"] = null) => {
  const i = 3870 + k;
  const o = kid ? KID : VILLAGER_O(k);
  out.places.push(person(cam, { i, o, okey: kid ? `kid${k}` : `villager${k}` }, x, 0, z, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, i, [TODAY / FPS, CTA / FPS]), phase: fq(f) / 66.7 + ((3870 + k) % 7) * 0.37, prop }, {}));
  blob(out, x, 0, z);
};

// ---------------- fx cards ----------------
/** the STRANGE STONE: an odd-shaped pebble with a warm glow — on the road in
 *  S1 (where Cheval trips), then in his hand in S3 (f404-542), then lying
 *  on the roadside in S4 (where he gathers them).
 *  v1 BUG (BLOCKER): the stone read as 3 WHITE blobs with black outline
 *  inside a pale glow dome — the cream fills (#d8cbb2 etc.) were too pale
 *  and the glow too strong, and the stone vanished after f60 (glow died).
 *  FIX: dark saturated tan fills (#a87f3e base — a real stone, not white),
 *  thin 2 px outline, small dim glow (0.28/0.45 alpha). The stone is ALWAYS
 *  drawn; the glow halo only appears when stoneGlowAt(f) > 0. */
const stoneFx = (f: number, out: Stage, x: number, y: number, z: number, s = 1) => {
  const g = stoneGlowAt(f);
  const ga = (g * 0.28).toFixed(2);
  out.fx.push({
    key: `stone${Math.round(g * 10)}`, cw: 300, ch: 300,
    draw: (p) => {
      if (g > 0.01) {
        p.ell(150, 150, 95, 95, `rgba(255,205,120,${ga})`, 0);
        p.ell(150, 150, 60, 50, `rgba(255,220,150,${(g * 0.45).toFixed(2)})`, 0);
      }
      // odd-shaped stone: lumpy, not round — three merged blobs, DARK TAN
      // with thin ink, so it reads as a stone even under bloom.
      p.ell(150, 165, 52, 44, "#a87f3e", 2);
      p.ell(118, 140, 30, 26, "#8a6a30", 2);
      p.ell(182, 138, 28, 24, "#c49a5a", 2);
      p.ell(150, 120, 22, 18, "#6e5230", 2);
    },
    x, y, z, w: 0.55 * s, h: 0.55 * s, soft: true,
  });
};
/** dream shimmer: a ghostly palace silhouette glowing over the empty garden
 *  while Cheval remembers his dream (f590-700).
 *  v1 BUG: invisible in every S3 frame — it sat at the real palace spot
 *  (0, 2.2, -9), which projects off the right edge of the S3 camera, and
 *  the pale-gold fills vanished against the bright sky. FIX: moved into
 *  the S3 frame (centre -5.9, 2.6, -6.5, over the garden, verified in the
 *  projector), shrunk to 4.5x3.4 m, saturated gold (#ffc450) with ink
 *  outlines + a soft glow behind, so it reads against houses and sky. */
const dreamFx = (f: number, out: Stage) => {
  const d = dreamAt(f);
  if (d <= 0.01) return;
  const da = (d * 0.8).toFixed(2);
  out.fx.push({
    key: `dream${Math.round(d * 10)}`, cw: 600, ch: 400,
    draw: (p) => {
      p.g.save(); p.g.globalAlpha = Number(da);
      p.ell(300, 220, 260, 160, "rgba(255,200,90,0.22)", 0);
      // ghost palace: crenellated towers + arch, SATURATED gold + ink edge
      p.poly([[90, 380], [90, 150], [130, 150], [130, 110], [170, 110], [170, 150], [210, 150], [210, 380]], "rgba(255,196,80,0.95)", 3);
      p.poly([[240, 380], [240, 200], [270, 170], [300, 200], [300, 380]], "rgba(255,196,80,0.95)", 3);
      p.poly([[330, 380], [330, 130], [380, 90], [430, 130], [430, 380]], "rgba(255,196,80,0.95)", 3);
      p.poly([[460, 380], [460, 150], [500, 150], [500, 110], [540, 110], [540, 150], [580, 150], [580, 380]], "rgba(255,196,80,0.95)", 3);
      p.ell(300, 330, 40, 55, "rgba(255,220,130,0.95)", 3);
      p.g.restore();
    },
    x: -5.9, y: 2.6, z: -6.5, w: 4.5, h: 3.4, soft: true,
  });
};
/** oil-lamp glow at night (S7): warm halo + flame by the wall. */
const lampFx = (f: number, out: Stage) => {
  const a = lampAt(f);
  if (a <= 0.01) return;
  const at = chevalAt(f);
  out.fx.push({
    key: `lamp${Math.round(a * 10)}`, cw: 300, ch: 300,
    draw: (p) => {
      // v3: halo SMALL (0.7 m) and OFF his torso — it now sits over the work
      // area by the wall (x +0.45, z -0.6, on the stone pile), NOT between the
      // camera and Cheval. v2 BUG: at (x +0.7, z +0.4) the 1.0 m halo hung
      // between camera and Cheval and washed his whole torso yellow.
      p.ell(150, 150, 95, 95, `rgba(255,180,80,${(a * 0.15).toFixed(2)})`, 0);
      p.ell(150, 150, 50, 50, `rgba(255,200,110,${(a * 0.25).toFixed(2)})`, 0);
      p.ell(150, 150, 20, 26, `rgba(255,230,160,${(a * 0.8).toFixed(2)})`, 0);
      p.ell(150, 150, 9, 12, "#ffffff", 0);
    },
    x: at.x + 0.45, y: 0.8, z: at.z - 0.6, w: 0.7, h: 0.7, soft: true,
  });
};
/** the postcard that inspired him (S3, f590-700): cream card, "CARTE POSTALE"
 *  header + stamp, held up in his hand.
 *  v1 BUG: 0.55 m wide — a GIANT card clipped at the right edge ("CARTE
 *  POSTA") and floating with no hand near it. FIX: real postcard size
 *  (0.30 x 0.20 m), centred on his raised right hand (prop "paper" in
 *  case 3 lifts the arm to the card), fully in frame. */
const postcardFx = (f: number, out: Stage) => {
  if (f < 590 || f >= 700) return;
  const at = chevalAt(f);
  out.fx.push({
    key: "postcard", cw: 300, ch: 200,
    draw: (p) => {
      p.poly([[30, 20], [270, 20], [270, 180], [30, 180]], "#f2e6c4", 5);
      p.g.save(); p.g.fillStyle = "#2a2418"; p.g.font = "bold 26px Georgia, serif"; p.g.textAlign = "center";
      p.g.fillText("CARTE POSTALE", 150, 62); p.g.restore();
      // v3: stamp in the BOTTOM-RIGHT corner — v2 put it top-right, on top of
      // the "CARTE POSTALE" header ("CARTE POSTA"). The ruled lines end at
      // x 210/180, so the bottom-right is clear.
      p.poly([[228, 138], [264, 138], [264, 174], [228, 174]], "#b8452f", 3);
      p.ell(246, 156, 10, 12, "#e8dcc0", 0);
      p.g.save(); p.g.strokeStyle = "#2a2418"; p.g.lineWidth = 3;
      p.g.beginPath(); p.g.moveTo(50, 110); p.g.lineTo(210, 110); p.g.moveTo(50, 140); p.g.lineTo(180, 140); p.g.stroke(); p.g.restore();
    },
    x: at.x + 0.08, y: 0.78, z: at.z + 0.45, w: 0.30, h: 0.20, soft: false,
  });
};
/** mailbag (S2/S5/S6): brown leather satchel with brass clasp, at his hip.
 *  v1 BUG (recurring): the bag FLOATED with a visible gap — no strap, and
 *  offset x -0.38 put it clear of the body. FIX: shoulder strap drawn from
 *  the bag's top corner up toward his shoulder + bag pulled tight to the
 *  hip (x -0.26, y 0.82) so it overlaps the body. */
const mailbagFx = (f: number, out: Stage) => {
  if (f >= 700 && f < 980) return; // S4: hands free to pick stones
  if (f >= 1300) return;
  const at = chevalAt(f);
  out.fx.push({
    key: "mailbag", cw: 200, ch: 200,
    draw: (p) => {
      // shoulder strap: SHORT and steep, hugging the body — v2 BUG: the strap
      // ran to the canvas corner (178, 8) and stuck out of his back like a
      // lever in side view (S6). Now it ends just above the bag.
      p.line([[110, 58], [146, 20]], "#5a3a20", 6);
      p.poly([[60, 60], [140, 60], [150, 150], [50, 150]], "#7a4a28", 5);
      p.poly([[55, 60], [145, 60], [145, 95], [55, 95]], "#8a5a34", 4);
      p.ell(100, 78, 12, 12, "#e8c45a", 3);
      p.line([[100, 34], [100, 60]], "#5a3a20", 6);
    },
    x: at.x - 0.26, y: 0.82, z: at.z + 0.18, w: 0.42, h: 0.42, soft: false,
  });
};
/** stone pile growing at the palace wall (S7 night): stones Cheval has laid.
 *  v1: sat at (-1.2, -4.6), 2 m from where he stood — now at the wall base
 *  right where his hammer lands (0.45, -7.15), so the strike + dust read. */
const pileFx = (f: number, out: Stage) => {
  if (f < 1300 || f >= 1440) return;
  const u = smooth((f - 1300) / 140);
  out.fx.push({
    key: `pile${Math.round(u * 8)}`, cw: 300, ch: 200,
    draw: (p) => {
      const n = 4 + Math.round(u * 8);
      for (let i = 0; i < n; i++) {
        const px = 40 + hh(i, 3) * 220, py = 150 - hh(i, 7) * 90 * u;
        p.ell(px, py, 18 + hh(i, 5) * 12, 14 + hh(i, 11) * 8, ["#a87f3e", "#8a6a30", "#c49a5a"][i % 3], 3);
      }
    },
    x: 0.45, y: 0.3, z: -7.15, w: 1.4, h: 0.9, soft: false,
  });
};
/** wicker basket (S4): Cheval gathers stones into it — it fills up as the
 *  shot runs (0 stones at f700, 6 by f980). v1 BUG: no basket was ever
 *  visible in S4. v2 BUG: it sat at y 0.3 on the ground behind his heels, so
 *  it read as DRAGGED. v3: carried at his hip (y 0.55, bottom 0.32 m up),
 *  tucked to his side — clearly held, never touching the ground. */
const basketFx = (f: number, out: Stage) => {
  if (f < 700 || f >= 980) return;
  const at = chevalAt(f);
  const n = Math.round(smooth((f - 700) / 280) * 6);
  out.fx.push({
    key: `basket${n}`, cw: 200, ch: 180,
    draw: (p) => {
      for (let i = 0; i < n; i++) {
        const px = 55 + hh(i, 3) * 90, py = 62 - hh(i, 7) * 26;
        p.ell(px, py, 16 + hh(i, 5) * 8, 12 + hh(i, 11) * 6, ["#a87f3e", "#8a6a30", "#c49a5a"][i % 3], 2);
      }
      p.poly([[45, 70], [155, 70], [140, 160], [60, 160]], "#a8763e", 4);
      p.line([[48, 95], [152, 95]], "#7a5228", 4);
      p.line([[46, 125], [154, 125]], "#7a5228", 4);
      p.g.save(); p.g.strokeStyle = "#7a5228"; p.g.lineWidth = 5;
      p.g.beginPath(); p.g.arc(100, 72, 42, Math.PI, 0); p.g.stroke(); p.g.restore();
    },
    x: at.x - 0.38, y: 0.55, z: at.z + 0.05, w: 0.5, h: 0.45, soft: false,
  });
};
/** hammer (S7 night): REMOVED in v3 — the billboarded hammer sat ~2 cm BEHIND
 *  Cheval's body plane, exactly on his torso silhouette, so its head never
 *  read in any S7 frame. The hammer is now drawn INSIDE his texture
 *  (prop ["hammer", strike] in bodySide, toon.ts), at his near hand. */
/** dust puff at the hammer's contact point (S7): bursts right after each
 *  strike (cycle u in [0.3, 0.7]) then fades — the impact must READ. */
const strikeDustFx = (f: number, out: Stage, u: number) => {
  if (f < 1300 || f >= 1440) return;
  if (u < 0.3 || u >= 0.75) return;
  const k = (u - 0.3) / 0.45, a = (0.7 * (1 - k)).toFixed(2), s = 0.22 + 0.3 * k;
  out.fx.push({
    key: `dust${Math.round(k * 8)}`, cw: 120, ch: 120,
    draw: (p) => {
      p.ell(60, 70, 34, 22, `rgba(214,196,160,${a})`, 0);
      p.ell(38, 78, 20, 13, `rgba(214,196,160,${a})`, 0);
      p.ell(84, 76, 22, 14, `rgba(214,196,160,${a})`, 0);
      p.ell(60, 56, 16, 10, `rgba(255,220,140,${a})`, 0);
    },
    x: 0.3, y: 0.45, z: -7.1, w: s, h: s * 0.8, soft: true,
  });
};

export const stage = (id: number, t: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  LNAME = lightAt(f);
  findSun(cam, SUN);
  void smooth;
  const at = chevalAt(f);
  switch (id) {
    case 1: { // HOOK: Cheval TRIPS on the strange stone — shock, forward lurch
      const lurch = f < 20 ? 14 : f < 45 ? 8 : 0;
      cheval(cam, t, f, out, f < 45 ? "shock" : "nervous", at.x, at.z, false, false, false, lurch);
      // v1 BUG: stone at y 0.12, s 1.4 — half cut off at the bottom edge and
      // gone by f60. Now y 0.38, s 0.85, z 5.25 (in front of his feet, fully
      // in frame f28-124) + glow persists to f124 (story.ts stoneGlowAt).
      stoneFx(f, out, 0.35, 0.38, 5.25, 0.85);
      break;
    }
    case 2: { // WIDE village: Cheval walks his mail route, bag at his hip
      cheval(cam, t, f, out, "neutral", at.x, at.z, true, false);
      mailbagFx(f, out);
      // villagers going about their day along the road (HARUS BANYAK).
      // v3: the f280 half-cut neighbour at (-2.0, 7.0) moves in to (-1.2, 7.0);
      // the far-left one moves (-6.5 -> -5.5, 6.5) so its head stays in frame
      // while Cheval walks past it (passing figures, not defects).
      villager(cam, t, f, out, 0, -5.5, 6.5, "neutral");
      villager(cam, t, f, out, 1, 6.8, 6.2, "neutral");
      villager(cam, t, f, out, 2, -1.2, 7.0, "grin");
      villager(cam, t, f, out, 3, 3.5, 6.8, "neutral", true);
      break;
    }
    case 3: { // MEDIUM: examines the strange stone, pockets it, dream shimmer
      // v1: arms hung at his sides while the postcard floated. From f590 the
      // "paper" prop raises his right hand to the card (postcardFx sits on it).
      cheval(cam, t, f, out, f < DREAM ? "nervous" : "smile", at.x, at.z, false, false, false, 0, f >= 590 ? "paper" : null);
      stoneFx(f, out, at.x + 0.35, 1.0, at.z + 0.3, 0.8);
      postcardFx(f, out);
      dreamFx(f, out);
      villager(cam, t, f, out, 4, -5.5, 6.5, "neutral");
      villager(cam, t, f, out, 5, 5.5, 6.8, "neutral");
      break;
    }
    case 4: { // MEDIUM: returns, finds more stones, decides — "Luckily"
      // v3: a REAL bend now. (a) He STOPS to pick (story.ts CHEV_X holds
      // x -1.74 f780-860 — v2 he walked straight through the bend, so the
      // reach never landed). (b) The hand target is [520, 925]: down to the
      // ground at the stone (v2 [430, 780] stopped at knee height). (c) The
      // stone he picks is FIXED on the road at (-1.2, 0.18, 5.3) — v2 drew it
      // at at.x+0.55, so it slid along the ground WITH him. It vanishes after
      // f860 (it is in the basket now). (d) The woman at (-1.3, 4.6) stood
      // exactly where he stops (x -1.74) — her head merged with his
      // ("kepala ganda" f~790). Villagers moved so his stopped head is
      // >= 320 px from every villager head (projector v3).
      const bendU = f < 780 || f >= 860 ? 0 : f < 800 ? smooth((f - 780) / 20) : f < 840 ? 1 : 1 - smooth((f - 840) / 20);
      if (bendU > 0) {
        cheval(cam, t, f, out, "neutral", at.x, at.z, true, false, false, 0, null,
          { mode: "push", pose: 0.55 + 0.45 * bendU, hand: [520, 925] });
      } else {
        cheval(cam, t, f, out, f < DECISION ? "neutral" : "smile", at.x, at.z, true, false);
      }
      if (f < 860) stoneFx(f, out, -1.2, 0.18, 5.3, 0.7);
      for (const sx of [-2.5, 0.2, 1.5, 2.6, 3.6]) stoneFx(f, out, sx, 0.18, 5.7, 0.7);
      basketFx(f, out);
      villager(cam, t, f, out, 6, -2.9, 4.2, "neutral");
      villager(cam, t, f, out, 7, -0.55, 4.2, "grin");
      villager(cam, t, f, out, 8, 1.5, 4.3, "neutral");
      villager(cam, t, f, out, 9, 3.6, 4.2, "grin");
      break;
    }
    case 5: { // DOUBT: neighbours laugh at Cheval + his wheelbarrow
      cheval(cam, t, f, out, "nervous", at.x, at.z);
      mailbagFx(f, out);
      // v3: Cheval steps WEST to x -0.35 (story.ts) so the cluster is clear of
      // him, and the neighbours spread to x 0.35 / 0.85 / 1.25 — all three
      // whole in frame (v2: two were fragments behind him / the barrow, and
      // nobody pointed). Two of them POINT at him now (prop "point").
      NEIGHBOURS.forEach(([x, z], k) => villager(cam, t, f, out, 10 + k, x, z, k === 1 ? "laugh" : "grin", false, k === 1 ? null : "point"));
      break;
    }
    case 6: { // ESCALATION: pushes the wheelbarrow along the road (MAJU)
      // v1 BUG: march arms hung in the air while the handles crossed his
      // chest — no grip. Push pose: arms reach forward to the handles
      // (hand [325, 665] = handle height 0.67 m at his chest front).
      cheval(cam, t, f, out, "neutral", at.x, at.z, true, false, false, 0, null,
        { mode: "push", pose: 0.95, hand: [325, 665] });
      mailbagFx(f, out);
      villager(cam, t, f, out, 15, -6.5, 6.5, "neutral");
      villager(cam, t, f, out, 16, 6.8, 6.2, "neutral");
      break;
    }
    case 7: { // NIGHT: builds the first wall by oil-lamp light, hammer in hand
      // v3: the hammer is the in-texture prop (toon.ts bodySide) at his near
      // hand — it swings with the 20 f strike cycle and can never hide behind
      // his torso. The lamp halo moved to the work area (lampFx) and the 3D
      // lamp prop is hidden (world.ts), so neither washes nor pokes through
      // his body any more. His side profile faces the wall (camera east).
      const u7 = ((f - 1300) % 20) / 20;
      const strike = u7 < 0.3 ? (u7 / 0.3) * (u7 / 0.3) : 1 - (u7 - 0.3) / 0.7;
      cheval(cam, t, f, out, "neutral", at.x, at.z, true, false, false, 0, null,
        { mode: "push", pose: 0.55 + 0.45 * strike, hand: [420, 620], prop: ["hammer", strike] });
      strikeDustFx(f, out, u7);
      lampFx(f, out);
      pileFx(f, out);
      break;
    }
    case 8: { // PALACE GROWS: Cheval places stones at the base, towers rise
      cheval(cam, t, f, out, f < GREW ? "neutral" : "smile", at.x, at.z, false, false, false, 0, ["hammer", 0.4]);
      // v3: the left villager moves (-5.0 -> -3.8, 2.2) — at (-5.0, 2.5) only a
      // sliver showed at the left edge. The right one moves (5.0 -> 1.0, 2.6)
      // — at (5.0, 2.8) it was entirely out of frame right, and even the
      // first v3 value (2.8) still projected to px 867/788/732 (projector:
      // the S8 crane camera looks from the west, so east figures need x <=
      // ~1.2 to stay in frame). At x 1.0 both flankers read whole f1440-1640.
      villager(cam, t, f, out, 17, -3.8, 2.2, "neutral");
      villager(cam, t, f, out, 18, 1.0, 2.6, "grin");
      break;
    }
    case 9: { // GOLDEN REVEAL: old Cheval stands proud before the finished palace
      // v1 BUG: TOURISTS.slice(0,4) put 5 tourists here, one shot too early
      // (shot-spec: Cheval alone). Removed — tourists first appear in S10.
      cheval(cam, t, f, out, "smile", at.x, at.z, false, false, true);
      break;
    }
    case 10: { // TOURISTS: crowd in front of the palace, old Cheval among them
      // v3: old Cheval steps 1.2 m FORWARD (z 1.5 -> 2.7), in FRONT of the
      // crowd — v2 he stood at the tourists' depth and the centre-front woman
      // hid ~70% of him. All 8 tourists are now behind him (story.ts
      // TOURISTS z <= 2.0), so depth puts him in front wherever they overlap.
      cheval(cam, t, f, out, "smile", at.x, at.z + 1.2, false, false, true);
      TOURISTS.forEach(([x, z], k) => villager(cam, t, f, out, 30 + k, x, z, k % 3 === 0 ? "grin" : "neutral", k === 5));
      break;
    }
    case 11: { // FINALE golden: old Cheval faces the camera, asks nothing — CTA
      // v3: Cheval SOLO — v2 drew TOURISTS.slice(0, 2) here and the two
      // neighbours (at Cheval's own depth, 1.5 m away) read as giants
      // cropping the left/right/top edges. S11 = old Cheval + palace + card.
      cheval(cam, t, f, out, f < BECAUSE ? "smile" : "grin", at.x, at.z, false, false, true);
      break;
    }
    default: break;
  }
  return out;
};

export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
void D0; void ROAD_Z; void fxNote; void fxStars; void RIFLEMAN; void OFFICER; void mix; void easeOutBack; void viewOf;
