// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for Meat Shower.
// Mrs. Rebecca Crouch (bonnet + long dress, making soap on the porch), her grandson Allen,
// the neighbours who rush over, the two brave tasters, the scientist with his samples,
// the kid on the swing (the vulture analogy), and the newspaper headline board.
// Cards live on the NOINK layer so the world ink pass never outlines their quads.
// Every crowd is 4-6 people, never one lonely figure (Kondo 1 Des 2026).
import * as THREE from "three";
import {
  Pen, P2, bodyFront, bodySide, swingKid, townsfolk, KID, fxBurst, fxPuff, fxStars, fxShadow, fxContact,
  Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import {
  FPS, D0, SHOTS, smooth, clamp01, THEN, CHUNKS, HIT, FENCES, FENCE_Z, TASTED, MUTTON, LUCKILY, UNLUCKILY,
  SCIENTISTS, VULTURES, SWING, SWING_T, SWING_START, swingAngle, swingAmp, PORCH, SWING_POS,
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
export const SU_SWING = 2.3 / 1830; // swing canvas: rope of 1830 units = 2.3 m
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
  scale?: number; mirror?: boolean; yaw?: number; geo?: "body" | "swing"; roll?: number; size?: [number, number, number];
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
let LNAME: "day" | "golden" = "day";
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

const CONTACT: Record<"day" | "golden", [number, number, number]> = { day: [0.2, 0.21, 0.33], golden: [0.24, 0.2, 0.33] };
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
const MRS_CROUCH: Outfit = { jacket: "#6a5a8a", pants: "#3b3f52", boots: "#4a3426", hat: "bonnet", dress: "#8a4a6a", skin: "#ffe2c2" };
const ALLEN: Outfit = { ...KID };
const SCIENTIST: Outfit = { jacket: "#2f2f38", pants: "#2a2a30", boots: "#1a1a1a", hat: "tophat" };
const HUNTER: Outfit = { jacket: "#5d6a3a", pants: "#3b3f52", boots: "#4a3426", hat: "cap", cap: "#5d6a3a", moustache: "#4a3020" };
const WALKER = (v: number) => townsfolk(v);

// ---------------- Mrs. Crouch + Allen on the porch ----------------
/** the two of them by the soap kettle on the porch deck (deck top y = 0.18).
 *  forceShock: the hook close-up — meat is already raining on them, so they are shocked from f=0,
 *  not calmly making soap while meat falls past the lens (real behaviour). */
const crouchOnPorch = (cam: CamInfo, t: number, f: number, out: Stage, lookUp = false, forceShock = false) => {
  const shocked = forceShock || f >= THEN - 2;
  const mExpr: Expr = f >= UNLUCKILY - 2 ? "nervous" : shocked ? "shock" : lookUp ? "grin" : "neutral";
  const aExpr: Expr = f >= UNLUCKILY - 2 ? "nervous" : shocked ? "shock" : lookUp ? "grin" : "neutral";
  out.places.push(person(cam, { i: 800, o: MRS_CROUCH, okey: "mrs" }, -1.2, 0.18, PORCH[2] - 0.4, { side: false, mirror: false },
    { mode: "stand", expr: mExpr, blink: lidAt(t, 800, [THEN / FPS, UNLUCKILY / FPS]), headTilt: lookUp ? -0.12 : 0 }, {}));
  blob(out, -1.2, 0.18, PORCH[2] - 0.4);
  out.places.push(person(cam, { i: 801, o: ALLEN, okey: "allen" }, 1.1, 0.18, PORCH[2] - 0.2, { side: false, mirror: false },
    { mode: "stand", expr: aExpr, blink: lidAt(t, 801, [THEN / FPS, UNLUCKILY / FPS]), headTilt: lookUp ? -0.12 : 0 }, {}));
  blob(out, 1.1, 0.18, PORCH[2] - 0.2);
};

/** farm folk STROLLING the yard — they really walk: each one moves forward along a straight path
 *  from (x0, z0) to (x1, z1) across the shot, feet stepping while the body travels (no treadmill),
 *  then stands still once arrived. The side profile faces the walking direction. */
const yardWalkers = (cam: CamInfo, t: number, f: number, out: Stage, s: { a: number; b: number }, paths: [number, number, number, number, number][]) => {
  paths.forEach(([x0, z0, x1, z1, i], k) => {
    const u = smooth((f - s.a) / Math.max(1, s.b - s.a)); // 0 at the shot start, 1 at the shot end
    const x = x0 + (x1 - x0) * u, z = z0 + (z1 - z0) * u;
    const moving = u < 0.98;
    const dx = x1 - x0, dz = z1 - z0;
    // profile faces the walking direction: mirror when moving toward camera-left
    const mirror = dx * cam.right.x + dz * cam.right.z < 0;
    out.places.push(person(cam, { i, o: WALKER(k + 2), okey: `walk${k}` }, x, D0, z, { side: moving, mirror },
      { mode: "stand", expr: "neutral", blink: lidAt(t, i) },
      { mode: "march", phase: (t * 0.55 + k * 0.37) % 1, expr: "neutral", blink: lidAt(t, i) }));
    blob(out, x, D0, z);
  });
};

/** onlookers who STOP and look up at the falling meat — the real reaction to meat raining from the
 *  sky (shock in the hook/action, grin in the light-hearted callback). The first one points up. */
const lookUpCrowd = (cam: CamInfo, t: number, out: Stage, spots: [number, number, number][], expr: Expr) => {
  spots.forEach(([x, z, i], k) => {
    out.places.push(person(cam, { i, o: WALKER(k + 2), okey: `look${k}` }, x, D0, z, { side: false, mirror: false },
      { mode: "stand", expr, blink: lidAt(t, i), headTilt: -0.12, wave: k === 0 ? 1 : undefined }, {}));
    blob(out, x, D0, z);
  });
};

/** the neighbours rush over from the edges of the field to the fallen meat (S4) */
const neighborsRush = (cam: CamInfo, t: number, f: number, out: Stage) => {
  const u = smooth((f - 1066) / 55); // arrive over ~1.8 s
  const spots: [number, number, number, number, Expr][] = [
    [-12, 30, 1.5, 12.5, "shock"], [14, 28, 6.5, 13.5, "nervous"], [-9, 26, 2.8, 14.5, "shock"],
    [11, 32, 5.2, 11.5, "neutral"], [-13, 24, 0.5, 15.5, "nervous"], [9, 25, 7.5, 14, "shock"],
  ];
  spots.forEach(([x0, z0, x1, z1, expr], k) => {
    const i = 810 + k, x = x0 + (x1 - x0) * u, z = z0 + (z1 - z0) * u;
    const moving = u < 1;
    out.places.push(person(cam, { i, o: WALKER(k), okey: `neigh${k}` }, x, D0, z, { side: moving, mirror: false },
      { mode: "stand", expr, blink: lidAt(t, i) },
      { mode: "march", phase: (t * 1.6 + k * 0.2) % 1, expr, blink: lidAt(t, i) }));
    blob(out, x, D0, z);
  });
};

/** a small piece of raw meat held in the hand / at the mouth: irregular pink blob, white fat veins
 *  (design units on the 600x1000 body canvas; s = scale, 0 hides it) */
const drawMeatPiece = (p: Pen, mx: number, my: number, s: number) => {
  if (s <= 0.01) return;
  const g = p.g;
  g.save();
  g.translate(mx, my); g.scale(s, s);
  const pts: P2[] = [[-26, -8], [-14, -22], [6, -24], [24, -12], [28, 6], [14, 20], [-8, 22], [-24, 10]];
  p.poly(pts, "#c65a4e", 5);
  g.fillStyle = "#d4695e";
  g.beginPath(); g.ellipse(-6, -8, 12, 8, -0.3, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#f5e8d6"; g.lineWidth = 4; g.lineCap = "round";
  g.beginPath(); g.moveTo(-20, -2); g.quadraticCurveTo(0, -10, 20, 2); g.stroke();
  g.beginPath(); g.moveTo(-14, 12); g.quadraticCurveTo(2, 6, 16, 12); g.stroke();
  g.restore();
};

/** a front-facing taster with a custom draw (bodyFront + an optional meat piece), tiered like person() */
const tasterPlace = (cam: CamInfo, i: number, o: Outfit, okey: string, x: number, z: number,
  fo: FrontOpts, keyExtra: string, meat?: (p: Pen) => void): Place => {
  const d = cam.pos.distanceTo(tmp.set(x, D0 + 1.2, z));
  const [w, h, k] = tier(d);
  const light = light2D(cam, false), seed = seedOf(i);
  const f2: FrontOpts = { ...fo, light, seed };
  return {
    key: `F|${okey}|${fkey(f2)}|${keyExtra}`,
    x, y: D0, z, size: [w, h, k],
    draw: (p) => { bodyFront(p, o, f2); if (meat) meat(p); },
  };
};

/** the two brave men who taste the meat (S4 close-up) — the action is SHOWN, not just narrated:
 *  the hunter chops a lump on the stump with a knife (steady chopping strokes), then both men
 *  put a piece in their mouth and chew it. Cutter at the stump, eater beside him. */
const tasters = (cam: CamInfo, t: number, f: number, out: Stage) => {
  // --- cutter (hunter): chopping strokes 1133-1230, then knife rests down at his side ---
  const chop = f < 1133 ? 1 : f < 1230 ? Math.abs(2 * (((f - 1133) / 19.4) % 1) - 1) : 1;
  const cutK = q(chop, 6);
  const cutExpr: Expr = f >= 1272 ? "grin" : f >= 1230 ? "lick" : "stern";
  const cutBob = f >= 1230 && f < 1272 ? q(0.05 * Math.sin((f - 1230) * 0.5), 40) : 0;
  const cutMeatS = f < 1230 ? 0 : f < 1236 ? (f - 1230) / 6 : f < 1272 ? 1 : f < 1278 ? 1 - (f - 1272) / 6 : 0;
  out.places.push(tasterPlace(cam, 820, HUNTER, "taste1", 3.0, 11.5,
    { mode: "stand", expr: cutExpr, blink: lidAt(t, 820, [TASTED / FPS, MUTTON / FPS]), prop: ["knife", cutK], headTilt: cutBob },
    `cut|${cutK}|${cutExpr}|${cutBob}|${q(cutMeatS, 20)}`,
    (p) => drawMeatPiece(p, 315, 350, cutMeatS)));
  blob(out, 3.0, D0, 11.5);
  // --- eater: holds a piece up, brings it to his mouth to taste, chews, swallows ---
  const eu = f < 1190 ? 0 : f < 1210 ? smooth((f - 1190) / 20) : 1;
  const eatMx = 471 + (315 - 471) * eu, eatMy = 318 + (350 - 318) * eu;
  const eatS = f < 1252 ? 1 : f < 1260 ? 1 - (f - 1252) / 8 : 0;
  const eatExpr: Expr = f >= 1255 ? "grin" : f >= 1190 ? "lick" : "nervous";
  const eatBob = f >= 1210 && f < 1252 ? q(0.05 * Math.sin((f - 1210) * 0.5), 40) : 0;
  out.places.push(tasterPlace(cam, 821, WALKER(3), "taste2", 4.8, 11.8,
    { mode: "stand", expr: eatExpr, blink: lidAt(t, 821, [TASTED / FPS, MUTTON / FPS]), wave: 1, headTilt: eatBob },
    `eat|${q(eatMx)}|${q(eatMy)}|${q(eatS, 20)}|${eatExpr}|${eatBob}`,
    (p) => drawMeatPiece(p, eatMx, eatMy, eatS)));
  blob(out, 4.8, D0, 11.8);
};

/** the scientist examining a sample in the field (S6a), with two onlookers */
const scientistScene = (cam: CamInfo, t: number, f: number, out: Stage) => {
  out.places.push(person(cam, { i: 830, o: SCIENTIST, okey: "sci" }, 0, D0, 8, { side: false, mirror: false },
    { mode: "stand", expr: "stern", blink: lidAt(t, 830, [SCIENTISTS / FPS]) }, {}));
  blob(out, 0, D0, 8);
  const spots: [number, number][] = [[2.2, 9.2], [-2.4, 9.6]];
  spots.forEach(([x, z], k) => {
    const i = 831 + k;
    out.places.push(person(cam, { i, o: WALKER(k + 5), okey: `sciw${k}` }, x, D0, z, { side: false, mirror: false },
      { mode: "stand", expr: "nervous", blink: lidAt(t, i) }, {}));
    blob(out, x, D0, z);
  });
};

/** the kid on the swing (S6c): the vulture analogy — "like a kid who ate too much on a swing" */
const swingScene = (cam: CamInfo, t: number, out: Stage) => {
  const th = swingAngle(t), vel = Math.sin((2 * Math.PI * (t - SWING / FPS)) / SWING_T);
  const A = swingAmp(t) * (Math.PI / 180), kick = q(0.35 + 0.55 * vel, 40);
  const expr: Expr = A < 0.45 ? "grin" : "laugh";
  const light = light2D(cam, true), lid = lidAt(t, 78);
  out.places.push({ key: `swing|${kick}|${expr}|${q(light)}|${lid}`, geo: "swing", x: SWING_POS[0], y: SWING_POS[1] + 2.88, z: SWING_POS[2], yaw: Math.PI, roll: th,
    draw: (p) => swingKid(p, KID, kick, expr, light, lid), size: [490, 1610, 0.7] });
};

/** onlookers at the museum (S7) — standing at the SIDES of the headline board, never in front of
 *  it: the board (x 22.65-25.35) stays fully readable, the crowd frames it */
const museumCrowd = (cam: CamInfo, t: number, out: Stage) => {
  const spots: [number, number, Expr][] = [
    [20.5, 45.5, "neutral"], [27.5, 45.5, "grin"], [21.0, 47.0, "neutral"], [27.0, 47.0, "nervous"],
  ];
  spots.forEach(([x, z, expr], k) => {
    const i = 840 + k;
    out.places.push(person(cam, { i, o: WALKER(k + 1), okey: `mus${k}` }, x, D0, z, { side: false, mirror: false },
      { mode: "stand", expr, blink: lidAt(t, i) }, {}));
    blob(out, x, D0, z);
  });
};

// ---------------- one-off effects ----------------
/** a fresh red meat lump, drawn flat on the ground (deadpan) — an irregular fleshy blob with fat
 *  veins, never a perfect ellipse (that read as a red cushion, not meat) */
const drawMeat = (p: Pen) => {
  const g = p.g;
  g.save();
  const pts: P2[] = [[40, 150], [70, 90], [150, 70], [230, 95], [265, 160], [230, 225], [140, 240], [60, 215]];
  p.poly(pts, "#c65a4e", 7);
  g.fillStyle = "#d4695e";
  g.beginPath(); g.ellipse(130, 130, 55, 32, -0.3, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#a83a30";
  g.beginPath(); g.ellipse(190, 200, 45, 26, 0.2, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#f5e8d6"; g.lineWidth = 9; g.lineCap = "round";
  g.beginPath(); g.moveTo(70, 140); g.quadraticCurveTo(140, 115, 220, 140); g.stroke();
  g.beginPath(); g.moveTo(100, 205); g.quadraticCurveTo(160, 185, 215, 200); g.stroke();
  g.restore();
};

/** red splat bursts where the first chunks hit the ground / fence */
const meatHitFx = (f: number, out: Stage) => {
  if (f >= HIT && f < HIT + 21) {
    const u = q((f - HIT) / 21, 30);
    out.fx.push({ key: `meatburst${u}`, cw: 500, ch: 500, draw: (p) => fxBurst(p, u, "#c8352c", 10, 40, 220), x: 0, y: 0.5, z: 12, w: 3.2, h: 3.2 });
  }
  if (f >= FENCES && f < FENCES + 21) {
    const u = q((f - FENCES) / 21, 30);
    out.fx.push({ key: `fenceburst${u}`, cw: 500, ch: 500, draw: (p) => fxBurst(p, u, "#c8352c", 8, 30, 180), x: -6, y: 1.3, z: FENCE_Z, w: 2.2, h: 2.2 });
  }
  if (f >= HIT + 21 && f < HIT + 90) {
    const k = q((f - HIT) / 90, 30);
    out.fx.push({ key: `meatdust${k}`, cw: 400, ch: 400, draw: (p) => fxPuff(p, k), x: 0, y: 0.8, z: 12, w: 2.5, h: 2.5, soft: true });
  }
};

/** the newspaper front page on the headline board in front of the museum (S7) */
const drawPaper = (p: Pen) => {
  const g = p.g;
  g.save();
  g.fillStyle = "#f4efe2"; g.fillRect(0, 0, 500, 620);
  g.strokeStyle = "#2a2018"; g.lineWidth = 8; g.strokeRect(8, 8, 484, 604);
  g.fillStyle = "#2a2018"; g.textAlign = "center";
  g.font = "bold 34px Georgia, serif"; g.fillText("THE LEXINGTON GAZETTE", 250, 58);
  g.fillRect(30, 74, 440, 4);
  g.font = "bold 64px Georgia, serif";
  g.fillText("IT RAINED", 250, 150);
  g.fillText("MEAT!", 250, 222);
  g.fillStyle = "#b03028"; g.fillRect(60, 240, 380, 6);
  g.font = "28px Georgia, serif"; g.fillStyle = "#2a2018"; g.textAlign = "left";
  const lines = [
    "Bath County, March 3, 1876 —",
    "Chunks of fresh meat fell from",
    "a clear sky over Mrs. Crouch's",
    "farm yesterday. A hundred yards",
    "of field were covered in flesh.",
    "Half a wagonload. Nobody knows",
    "where it came from.",
  ];
  lines.forEach((ln, i) => g.fillText(ln, 40, 292 + i * 36));
  g.fillStyle = "#8a8070"; g.fillRect(40, 560, 420, 3);
  g.font = "italic 24px Georgia, serif"; g.textAlign = "center";
  g.fillText("Scientific American & The New York Times report", 250, 596);
  g.restore();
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
      // the money shot: Mrs. Crouch + Allen shocked, looking up as meat tumbles past the lens;
      // the yard folk behind them stop and stare up too (real reaction, nobody strolls on)
      crouchOnPorch(cam, t, f, out, true, true);
      lookUpCrowd(cam, t, out, [[-8, 22, 850], [9, 30, 851], [-14, 12, 852]], "shock");
      break;
    case "setting":
      crouchOnPorch(cam, t, f, out);
      yardWalkers(cam, t, f, out, s, [[-6, 18, -1, 16, 853], [8, 26, 12, 22, 854]]);
      break;
    case "action":
      crouchOnPorch(cam, t, f, out);
      lookUpCrowd(cam, t, out, [[-8, 20, 855], [10, 24, 856]], "shock");
      meatHitFx(f, out);
      break;
    case "snap":
      neighborsRush(cam, t, f, out);
      if (f >= TASTED - 30) tasters(cam, t, f, out);
      crouchOnPorch(cam, t, f, out);
      break;
    case "deadpan":
      crouchOnPorch(cam, t, f, out);
      out.fx.push({ key: "meatlump2", cw: 300, ch: 300, draw: (p) => drawMeat(p), x: -0.3, y: 0.45, z: -10.6, w: 0.9, h: 0.7 });
      break;
    case "explain":
      if (f < VULTURES) scientistScene(cam, t, f, out);
      if (f >= SWING_START) swingScene(cam, t, out);
      break;
    case "consequence":
      museumCrowd(cam, t, out);
      out.fx.push({ key: "paper", cw: 500, ch: 620, draw: (p) => drawPaper(p), x: 24, y: 1.9, z: 44.6, w: 2.4, h: 3.0 });
      break;
    case "callback":
      crouchOnPorch(cam, t, f, out, true);
      lookUpCrowd(cam, t, out, [[-6, 16, 857], [7, 20, 858], [-10, 26, 859]], "grin");
      break;
    default: break;
  }
  void LUCKILY; void UNLUCKILY; void CHUNKS; void FENCES; void HIT;
  return out;
};
export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
