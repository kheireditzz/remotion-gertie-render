// Our cast as lit flat sprites in the 3D world. Each frame every character asks for a drawing (a key + a draw call);
// the pool keeps one canvas per distinct drawing, so townsfolk in the same pose share canvases. Characters are
// yaw-only billboards shaded by cardShade() (scene tint, bright floor, side gradient toward the sun, painted
// crescent in the drawing); standing ones get a soft multiply contact blob. Effects are unlit cards.
// Cards, effects and blobs live on the NOINK layer so the world ink pass never outlines their quads.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, townsfolk, KID, fxBurst, fxPuff, fxCreak, fxShadow, fxContact,
  Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import {
  FPS, D0, SHOTS, SNAP, RIVETS, smooth, clamp01, MolassesState,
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
/** world roots that hold actors (to find the scene's sun when world.ts does not pass it) */
const ROOTS = new Set<THREE.Object3D>();

/** lit flat character: cardShade() material, receives shadows (dims to the bright floor only), casts its silhouette
 *  when world.ts says so (golden). Drawn after the contact blobs (renderOrder 1). */
export class Actor {
  mesh: THREE.Mesh; mat: THREE.MeshLambertMaterial; dmat: THREE.MeshDepthMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D, geo: THREE.BufferGeometry = BODY) {
    this.mat = cardShade(new THREE.MeshLambertMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide }));
    this.mat.alphaToCoverage = false; // A2C + MSAA left 1 px sky-depth seams on blurred far cards (POST)
    this.dmat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(geo, this.mat);
    this.mesh.customDepthMaterial = this.dmat;
    // rim width is in output pixels: tell the card shader the render height (1920 = 1080 x 1920 frame)
    this.mesh.onBeforeRender = (r) => { const rt = r.getRenderTarget(); CARD_K.uPx.value = (rt ? rt.height : r.domElement.height) / 1920; };
    this.mesh.castShadow = false; this.mesh.receiveShadow = true; this.mesh.visible = false;
    this.mesh.rotation.order = "YXZ"; this.mesh.renderOrder = 1; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
    ROOTS.add(parent);
  }
  bind() { const t = this.r?.tex; if (t) { this.mat.map = t; this.dmat.map = t; } }
}
/** unlit effect card: hard cut-out (ink drawings), soft see-through (dust, mist) or a multiply ground blob */
export class Fx {
  mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; soft: THREE.MeshBasicMaterial; blob: THREE.MeshBasicMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D) {
    this.mat = new THREE.MeshBasicMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mat.alphaToCoverage = false; // A2C + MSAA left 1 px sky-depth seams on blurred far cards (POST)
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
      // no mipmaps: at grazing views the mip chain averages the blob with its white surround and it fades out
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
/** sun = world direction TOWARD the sun (optional: when absent the scene's shadow-casting light is used) */
export type CamInfo = { pos: THREE.Vector3; right: THREE.Vector3; sun?: THREE.Vector3 };

const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const q = (v: number, n = 120) => Math.round(v * n) / n;
const FOLK = [0, 1, 2, 3, 4, 5].map((v) => townsfolk(v));
/** head-shape seed: 7 shapes, so townsfolk in the same pose still share canvases */
const seedOf = (i: number) => ((i * 5 + 3) % 7) + 1;
/** drawing resolution by distance: [canvas w, h, scale from the 600 x 1000 design]; sized for the 1440 x 2560 final */
const tier = (d: number): [number, number, number] =>
  d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];

// ---------------- light ----------------
const SUN = new THREE.Vector3(0.5, 0.75, -0.4).normalize();
const tmp = new THREE.Vector3();
let LNAME: "day" | "golden" = "day";
const sunOf = (root: THREE.Object3D) => {
  let s: THREE.DirectionalLight | null = null;
  root.traverse((o) => { if (!s && o instanceof THREE.DirectionalLight && o.castShadow) s = o; });
  return s as THREE.DirectionalLight | null;
};
/** the sun of the world that is calling: the attached root whose sun target sits on this camera's view axis */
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
/** canvas angle the sun comes FROM on an upright card facing the camera, in 45-degree steps (small texture cache) */
const light2D = (cam: CamInfo, mirror: boolean) => {
  const sx = SUN.dot(cam.right) * (mirror ? -1 : 1), sy = -SUN.y;
  return Math.round(Math.atan2(sy, sx) / (Math.PI / 4)) * (Math.PI / 4);
};

/** front / side view and mirroring for someone at (x, z) walking along (dx, dz); fs = foreshortening of the walk */
const viewOf = (cam: CamInfo, x: number, z: number, dx: number, dz: number) => {
  const tx = cam.pos.x - x, tz = cam.pos.z - z, tl = Math.hypot(tx, tz) || 1;
  const c = (tx * dx + tz * dz) / tl;
  return { side: c < 0.57, mirror: dx * cam.right.x + dz * cam.right.z < 0, fs: Math.round(Math.sqrt(Math.max(0, 1 - c * c)) * 20) / 20 };
};

// ---------------- life: blinks and reaction timing ----------------
/** reference expression and action changes land 0-3 f before the word onset */
const LEAD = 2 / FPS;
/** eyelid 0 open .. 1 shut. Reference: gaps 0.5-2.3 s, 4-frame blink half / shut / shut / half, plus a blink across
 *  every expression swap (the shut frames hide the swap) */
const LID = [0.5, 1, 1, 0.5];
const lidAt = (t: number, i: number, swaps: number[] = []) => {
  const f = Math.round(t * FPS);
  for (const ts of swaps) { const k = f - Math.round((ts - LEAD) * FPS) + 1; if (k >= 0 && k < 4) return LID[k]; }
  let s = Math.round(-60 * hh(i, 9));
  for (let n = 0; s <= f && n < 400; n++) {
    const k = f - s;
    if (k >= 0 && k < 4) return LID[k];
    s += Math.round(15 + 54 * hh(i * 31 + n, 13)); // next blink 0.5-2.3 s later
  }
  return 0;
};
const fkey = (o: object) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? q(v) : v));

type Who = { i: number; o: Outfit; okey: string };
/** one character drawing in the 600 x 1000 design space, sized by distance, lit from the scene's sun */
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

/** ground shadow under a standing / sitting card (review rounds 2-4), multiply, blue-violet: a TIGHT contact pool right under
 *  the feet (~.5 on screen at the core) so nobody floats, plus by day (cards cast no real shadow) a lighter soft tail
 *  stretched AWAY from the sun, length ~1.6 m / tan(sun elevation), capped. Golden: world.ts casts real card shadows. */
const CONTACT: Record<"day" | "golden", [number, number, number]> = { day: [0.2, 0.21, 0.33], golden: [0.24, 0.2, 0.33] };
const TAIL: [number, number, number] = [0.42, 0.44, 0.62];
const toSrgb = (v: number) => { const c = clamp01(v); return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055; };
const hexOf = (c: [number, number, number], k: number) => "#" + c.map((v) => Math.round(255 * toSrgb(1 - (1 - v) * k)).toString(16).padStart(2, "0")).join("");
const blob = (out: Stage, x: number, y: number, z: number, sc = 1, k = 1) => {
  const hl = Math.hypot(SUN.x, SUN.z) || 1, ox = -SUN.x / hl, oz = -SUN.z / hl, rot = Math.atan2(-ox, -oz);
  if (LNAME === "day") {
    const el = Math.asin(Math.min(0.99, Math.max(0.1, SUN.y)));
    const len = Math.min(2.4, Math.max(0.5, 1.6 / Math.tan(el))) * sc, h = len + 0.55 * sc, c = 0.3 * h; // feet at v = .2 of the card
    const tc = hexOf(TAIL, k);
    out.fx.push({ key: `blob|shadow|${tc}`, cw: 128, ch: 256, draw: (p) => fxShadow(p, tc), x: x + ox * c, y: y + 0.018, z: z + oz * c,
      w: 0.72 * sc, h, flat: true, rot });
  }
  const cc = hexOf(CONTACT[LNAME], k);
  out.fx.push({ key: `blob|contact|${cc}`, cw: 128, ch: 128, draw: (p) => fxContact(p, cc), x: x + ox * 0.03 * sc, y: y + 0.022, z: z + oz * 0.03 * sc,
    w: 0.52 * sc, h: 0.4 * sc, flat: true, rot });
};

// ---------------- 1919 outfits ----------------
const WORKER = (v = 0): Outfit => v % 2
  ? { jacket: "#5a4a3a", pants: "#3a3230", boots: "#2a1f1a", hat: "cap", cap: "#5a4a3a" }
  : { jacket: "#4a4a52", pants: "#3a3a40", boots: "#2a1f1a", hat: "cap", cap: "#3a3a40" };
const WORKERS = [WORKER(0), WORKER(1)];
const FIREMAN: Outfit = { jacket: "#2b3a4a", pants: "#2b3a4a", boots: "#1a1a1a", hat: "cap", cap: "#8c2f2f" };
const JELL: Outfit = { jacket: "#3a3a3a", pants: "#2a2a2a", boots: "#1a1a1a", hat: "tophat", moustache: "#3a2a1a", build: "stout" };
const JUDGE: Outfit = { jacket: "#1a1a1a", pants: "#1a1a1a", boots: "#1a1a1a", hat: "tophat", moustache: "#8a8a8a" };
const ENGINEER: Outfit = { jacket: "#6a5a3a", pants: "#4a3a2a", boots: "#3a2a1a", hat: "cap", cap: "#6a5a3a", moustache: "#4a3a2a" };

// ---------------- crowd by shot ----------------
export type Stage = { places: Place[]; fx: FxPlace[] };

/** townsfolk strolling along the sidewalks (shots 2, 3, 7) */
const streetWalkers = (cam: CamInfo, t: number, out: Stage) => {
  for (let i = 0; i < 8; i++) {
    const side = i % 2 ? 1 : -1;
    const z = -25 + ((t * 0.6 + i * 9.3) % 110);
    const x = side * 8.4 + (hh(i, 3) - 0.5) * 0.8;
    const kid = i % 5 === 4;
    const who: Who = { i: i + 300, o: kid ? KID : FOLK[i % 6], okey: kid ? "kid" : `f${i % 6}` };
    const phase = q(((t * 0.5 + i * 0.13) % 1), 120);
    const view = viewOf(cam, x, z, 0, side > 0 ? -1 : 1);
    const fo: FrontOpts = { mode: "stroll", phase, expr: "neutral", blink: lidAt(t, i + 300) };
    const so: SideOpts = { mode: "march", phase, expr: "neutral", stride: 0.875 * view.fs };
    out.places.push(person(cam, who, x, D0, z, view, fo, so, kid ? 0.72 : 1));
    blob(out, x, D0, z, kid ? 0.72 : 1);
  }
};

/** Arthur Jell + two workers at the tank base (shot 3) */
const jellAt = (cam: CamInfo, t: number, out: Stage) => {
  out.places.push(person(cam, { i: 400, o: JELL, okey: "jell" }, 1.5, D0, -29, { side: false, mirror: false },
    { mode: "stand", expr: "stern", blink: lidAt(t, 400) }, {}));
  blob(out, 1.5, D0, -29, 1.1);
  for (const [i, x, z] of [[401, -1.5, -29.5], [402, 3.5, -28.5]] as const) {
    out.places.push(person(cam, { i, o: WORKERS[i % 2], okey: `w${i % 2}` }, x, D0, z, { side: false, mirror: false },
      { mode: "stand", expr: "neutral", blink: lidAt(t, i) }, {}));
    blob(out, x, D0, z);
  }
};

/** kids with buckets catching drips at the tank base (shot 4) + falling syrup drips */
const drip = (p: Pen) => { p.ell(50, 60, 22, 34, "#4a2a12", 8); p.ell(50, 110, 12, 18, "#5a3416", 6); };
const leakKids = (cam: CamInfo, t: number, out: Stage) => {
  const spots: [number, number][] = [[-3.2, -30.2], [-1.1, -30.4], [1.6, -30.2], [3.4, -30.5]];
  spots.forEach(([x, z], i) => {
    const expr: Expr = i % 2 ? "grin" : "smile";
    out.places.push(person(cam, { i: i + 410, o: KID, okey: "kid" }, x, D0, z, { side: false, mirror: false },
      { mode: "stand", expr, blink: lidAt(t, i + 410) }, {}, 0.72));
    blob(out, x, D0, z, 0.72);
  });
  for (const [x, h] of [[-3.2, 5], [-1.1, 6.5], [1.6, 4.5], [3.4, 5.5]] as const) {
    const u = (t * 0.8 + x) % 1;
    out.fx.push({ key: `drip${q(u, 30)}`, cw: 100, ch: 200, draw: drip, x, y: h * (1 - u) + 0.4, z: -31.3, w: 0.12, h: 0.24 });
  }
};

/** workers rolling barrels toward the tank (shot 5) */
const rushWorkers = (cam: CamInfo, t: number, out: Stage) => {
  for (let i = 0; i < 4; i++) {
    const z = -26 + ((t * 0.9 + i * 6.5) % 14) - 4;
    const x = -4 + i * 2.4;
    const phase = q(((t * 0.7 + i * 0.21) % 1), 120);
    const view = viewOf(cam, x, z, 0, -1);
    const fo: FrontOpts = { mode: "march", phase, expr: "neutral", blink: lidAt(t, i + 460) };
    const so: SideOpts = { mode: "march", phase, expr: "neutral", stride: 0.9 * view.fs };
    out.places.push(person(cam, { i: i + 460, o: WORKERS[i % 2], okey: `w${i % 2}` }, x, D0, z, view, fo, so));
    blob(out, x, D0, z);
  }
};

/** townsfolk fleeing the wave, running +z ahead of the front (shots 1, 8) */
const panicRun = (cam: CamInfo, t: number, m: MolassesState, out: Stage) => {
  for (let i = 0; i < 10; i++) {
    const x = -5 + i * 1.1 + (hh(i, 6) - 0.5) * 0.6;
    const z = m.waveZ + 4 + i * 2.2;
    if (z > 95) continue;
    const phase = q(((t * 3 + i * 0.17) % 1), 120);
    const view = viewOf(cam, x, z, 0, 1);
    const fo: FrontOpts = { mode: "march", phase, expr: "shock", look: -1, blink: lidAt(t, i + 420) };
    const so: SideOpts = { mode: "march", phase, expr: "shock", stride: 1.1 * view.fs };
    out.places.push(person(cam, { i: i + 420, o: FOLK[i % 6], okey: `f${i % 6}` }, x, D0, z, view, fo, so));
    blob(out, x, D0, z);
  }
};

/** rings on the molasses surface: pale cream crest + brown trailing rings (flat, top-down, 600 x 600) */
const molassesRing = (p: Pen, t: number) => {
  const g = p.g;
  for (let k = 0; k < 3; k++) {
    const u = t - k * 0.22;
    if (u <= 0 || u >= 1) continue;
    g.beginPath(); g.ellipse(300, 300, 60 + 230 * u, 60 + 230 * u, 0, 0, Math.PI * 2);
    g.strokeStyle = k === 0 ? "#f6e8d0" : "#c9a06a"; g.lineWidth = 9 * (1 - u) + 3; g.stroke();
  }
};

/** waist-deep sitters in the molasses (shots 10, 11). Shot 10 is the deadpan pair: "Luckily" (195.53) / "Unluckily" (197.45) */
const floodSitters = (cam: CamInfo, t: number, m: MolassesState, out: Stage, pair: boolean) => {
  const y = m.floodY - 0.15; // waist-deep for a SITTING character: sit mode is only 2.3 head-heights tall (sole->crown 1.10 m), its waist is ~0.15 m above the sole — the old -1.05 (standing waist) sank sitters to their chins
  const spots: [number, number][] = pair ? [[-0.8, 4], [0.9, 4.6]] : [[-0.8, 4], [0.9, 4.6], [-2.5, 1.5], [2.2, 2]];
  spots.forEach(([x, z], i) => {
    const bob = 0.03 * Math.sin(t * 2.2 + i);
    let expr: Expr;
    if (pair) expr = i === 0 ? (t < 195.53 - LEAD ? "dazed" : "relief") : (t < 197.45 - LEAD ? "dazed" : "pained");
    else expr = (["relief", "dazed", "pained", "smile_closed"] as Expr[])[i % 4];
    out.places.push(person(cam, { i: i + 430, o: FOLK[i % 6], okey: `f${i % 6}` }, x, y + bob, z, { side: false, mirror: false },
      { mode: "sit", expr, blink: lidAt(t, i + 430, pair ? [195.53, 197.45] : []) }, {}));
    const u = ((t + hh(i, 7) * 2) % 2.2) / 2.2;
    out.fx.push({ key: `mring${q(u, 30)}`, cw: 600, ch: 600, draw: (p) => molassesRing(p, q(u, 30)), x, y: m.floodY + 0.03, z, w: 2.0, h: 2.0, flat: true });
  });
};

/** firemen + townsfolk wading through the flood (shot 9) */
const rescueFiremen = (cam: CamInfo, t: number, m: MolassesState, out: Stage) => {
  const y = m.floodY - 1.05;
  const spots: [number, number, boolean][] = [[-1.5, -1, true], [0.5, 0.5, true], [2.5, -2.5, true], [-3, 3, true], [-2.2, 1.8, false], [3.2, 2.2, false]];
  spots.forEach(([x, z, fire], i) => {
    const view = viewOf(cam, x, z, 0, -1);
    const who: Who = fire ? { i: i + 440, o: FIREMAN, okey: "fire" } : { i: i + 440, o: FOLK[i % 6], okey: `f${i % 6}` };
    const fo: FrontOpts = { mode: "stand", expr: fire ? "stern" : "pained", blink: lidAt(t, i + 440) };
    const so: SideOpts = { mode: "stand", expr: fire ? "stern" : "pained" };
    out.places.push(person(cam, who, x, y, z, view, fo, so));
    const u = ((t + hh(i, 7) * 2) % 2.2) / 2.2;
    out.fx.push({ key: `mring${q(u, 30)}`, cw: 600, ch: 600, draw: (p) => molassesRing(p, q(u, 30)), x, y: m.floodY + 0.03, z, w: 2.0, h: 2.0, flat: true });
  });
};

/** Jell + the judge + two lawyers on the courthouse steps (shot 12) */
const courtScene = (cam: CamInfo, t: number, out: Stage) => {
  out.places.push(person(cam, { i: 450, o: JELL, okey: "jell" }, 1.5, D0, 19.5, { side: false, mirror: false },
    { mode: "stand", expr: "nervous", blink: lidAt(t, 450) }, {}));
  blob(out, 1.5, D0, 19.5, 1.1);
  out.places.push(person(cam, { i: 451, o: JUDGE, okey: "judge" }, -0.5, 0.7, 17.2, { side: false, mirror: false },
    { mode: "stand", expr: "stern", blink: lidAt(t, 451) }, {}));
  for (const [i, x] of [[452, -2.5], [453, 3.5]] as const) {
    out.places.push(person(cam, { i, o: FOLK[i % 6], okey: `f${i % 6}` }, x, D0, 19.8, { side: false, mirror: false },
      { mode: "stand", expr: "neutral", blink: lidAt(t, i) }, {}));
    blob(out, x, D0, 19.8);
  }
};

/** the engineer stamping the plans (shot 13); stamp blows on "professional engineer's stamp" (words.json) */
export const STAMP = [276.89, 277.19, 277.85];
/** 0 = stamp up, 1 = struck. Reference action timing: 4 f wind-up, held ~7 f at the top, a 1-frame strike on the word */
const stampK = (t: number) => {
  let k = 1;
  for (const th of STAMP) {
    const n = (t - th) * FPS; // frames to contact
    if (n >= -11 && n < -7) k = Math.min(k, 1 - smooth((n + 11) / 4));
    else if (n >= -7 && n < 0) k = 0;
  }
  return k;
};
const lawEngineer = (cam: CamInfo, t: number, out: Stage) => {
  const expr: Expr = t < 277.85 - LEAD ? "stern" : "grin";
  out.places.push(person(cam, { i: 460, o: ENGINEER, okey: "eng" }, 0, D0, 17, { side: false, mirror: false },
    { mode: "stand", expr, prop: ["hammer", q(stampK(t), 30)], blink: lidAt(t, 460, STAMP) }, {}));
  blob(out, 0, D0, 17, 1.05);
  for (const th of STAMP) if (t >= th && t < th + 5 / FPS) {
    const u = (t - th) / (5 / FPS);
    out.fx.push({ key: `stampburst${q(u, 30)}`, cw: 500, ch: 500, draw: (p) => fxBurst(p, q(u, 30)), x: 0, y: 1.25, z: 17.9, w: 0.9, h: 0.9 });
  }
};

/** wavy smell curl on a 200 x 300 canvas */
const smellCurl = (p: Pen) => {
  const g = p.g;
  for (const dx of [-30, 10, 45]) {
    g.beginPath();
    for (let y = 0; y <= 300; y += 12) {
      const x = 100 + dx + Math.sin(y / 55 + dx) * 22;
      if (y === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.strokeStyle = "#d9c9a8"; g.lineWidth = 7; g.lineCap = "round"; g.stroke();
  }
};
/** townsfolk sniffing the air on a golden street (shot 14) */
const smellFolk = (cam: CamInfo, t: number, out: Stage) => {
  const spots: [number, number][] = [[-2, 2], [1.5, 6], [4, -1], [-4.5, 8], [0, -4]];
  spots.forEach(([x, z], i) => {
    const expr: Expr = i % 2 ? "smile" : "grin";
    out.places.push(person(cam, { i: i + 470, o: FOLK[i % 6], okey: `f${i % 6}` }, x, D0, z, { side: false, mirror: false },
      { mode: "stand", expr, headTilt: -0.25, blink: lidAt(t, i + 470) }, {}));
    blob(out, x, D0, z);
    const u = ((t * 0.5 + i * 0.37) % 1.6) / 1.6;
    out.fx.push({ key: `smell${i}${q(u, 30)}`, cw: 200, ch: 300, draw: smellCurl, x: x + 0.3, y: 0.6 + u * 1.2, z: z - 0.4, w: 0.35, h: 0.5, soft: true });
  });
};

// ---------------- one-off effects ----------------
/** three jittering strain ticks on a 300 x 300 canvas at the given points */
const creakFx = (t: number, pts: [number, number, number][], out: Stage, size = 0.8) =>
  pts.forEach(([x, y, z], i) => {
    const u = q((t * 1.3 + i * 0.37) % 1, 30);
    out.fx.push({ key: `creak${u}`, cw: 300, ch: 300, draw: (p) => fxCreak(p, u), x, y, z, w: size, h: size, rot: i * 0.6 - 0.6 });
  });

/** gas puffs at the tank roof vents + strain ticks as fermentation builds (shot 6) */
const gasFx = (tau: number, out: Stage) => {
  for (const [x, z, ph] of [[0, -45, 0], [3, -44, 0.5], [-3, -44, 0.25]] as const) {
    const u = ((tau * 0.4 + ph) % 1.8) / 1.8;
    out.fx.push({ key: `gas${q(u, 30)}`, cw: 300, ch: 300, draw: (p) => fxPuff(p, q(u, 30)), x, y: 16.5 + u * 2, z, w: 1.6, h: 1.6, soft: true });
  }
  creakFx(tau, [[-2, 4, -31.4], [2, 8, -31.4], [0, 12, -31.4]], out, 0.9);
};

/** rivets pop like machine-gun fire from ~120.9 s (shot 7) */
const rivetFx = (tau: number, out: Stage) => {
  const spots: [number, number, number][] = [[-3, 2, -31.4], [-1, 3, -31.4], [0, 1.5, -31.4], [-4, 3.5, -31.4]]; // all inside the S7b close-up frame (x -5..1, y 0.5..4)
  const k = Math.floor((tau - RIVETS) / 0.35);
  if (k < 0) return;
  const [x, y, z] = spots[k % spots.length];
  const u = ((tau - RIVETS) % 0.35) / 0.35;
  out.fx.push({ key: `rivet${q(u, 30)}`, cw: 500, ch: 500, draw: (p) => fxBurst(p, q(u, 30), "#ffd84a", 8, 30, 180), x, y, z, w: 1.6, h: 1.6 });
  creakFx(tau, spots, out, 0.9);
};

/** the burst itself (shot 8) */
const burstFx = (tau: number, out: Stage) => {
  if (tau >= SNAP && tau < SNAP + 0.7) {
    const u = (tau - SNAP) / 0.7;
    out.fx.push({ key: `bigburst${q(u, 30)}`, cw: 500, ch: 500, draw: (p) => fxBurst(p, q(u, 30), "#8a5a2a", 12, 50, 240), x: -1, y: 3, z: -31.4, w: 6, h: 6 });
  }
};

/** molasses splash crown on an 800 x 800 canvas (fxSplash shape, syrup colours) */
const molassesSplash = (p: Pen, t: number) => {
  const c = 400, size = 800, rise = Math.sin(Math.min(1, t * 1.3) * Math.PI);
  const brown = "#6a3a14", deep = "#3d1e08";
  if (rise > 0.02) {
    const pts: [number, number][] = [];
    for (let i = 0; i < 19; i++) {
      const h = (i % 2 ? 260 : 130) * rise * (0.7 + 0.3 * Math.sin(i * 1.7));
      pts.push([c - 330 + (660 * i) / 18, size - 120 - h]);
    }
    p.poly([...pts, [c + 330, size - 90], [c - 330, size - 90]], brown, 10);
    p.ell(c, size - 100, 360, 46, deep, 10);
  }
  for (let i = 0; i < 8; i++) {
    const a = (200 + i * 18) * Math.PI / 180, d = 120 + 380 * t, y = size - 160 + d * Math.sin(a) + 520 * t * t, r = 26 * (1 - t) + 6;
    if (t > 0.08 && y < size - 40) p.ell(c + d * Math.cos(a), y, r, r * 1.25, brown, 7);
  }
};
/** splash crowns at the wave front as it comes out of the tank (shot 8) */
const waveSplashFx = (tau: number, m: MolassesState, out: Stage) => {
  const u = (tau - (SNAP + 0.7)) / 1.1; // wave front emerges 0.7s after the burst
  if (u < 0 || u >= 1) return;
  for (const [x, s] of [[-4, 1], [0, 1.2], [4, 0.9]] as const)
    out.fx.push({ key: `wsplash${q(u, 30)}`, cw: 800, ch: 800, draw: (p) => molassesSplash(p, q(u, 30)), x, y: m.floodY + 2.6 * s, z: m.waveZ, w: 7 * s, h: 7 * s });
};

/** everything with a face in shot `id` at time t */
export const stage = (id: number, t: number, m: MolassesState, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1];
  LNAME = s.light;
  findSun(cam, SUN);
  switch (s.crowd) {
    case "street": streetWalkers(cam, t, out); break;
    case "leak": leakKids(cam, t, out); break;
    case "rush": rushWorkers(cam, t, out); break;
    case "panic": panicRun(cam, t, m, out); break;
    case "flood": floodSitters(cam, t, m, out, id === 10); break;
    case "rescue": rescueFiremen(cam, t, m, out); break;
    case "court": courtScene(cam, t, out); break;
    case "law": lawEngineer(cam, t, out); break;
    case "smell": smellFolk(cam, t, out); break;
    default: break;
  }
  if (id === 3) jellAt(cam, t, out);
  if (id === 6) gasFx(s.tau(t), out);
  if (id === 7) rivetFx(s.tau(t), out);
  if (id === 8) { burstFx(s.tau(t), out); waveSplashFx(s.tau(t), m, out); }
  return out;
};
export { FPS };
