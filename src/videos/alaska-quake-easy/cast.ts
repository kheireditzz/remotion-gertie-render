// Our cast as lit flat sprites in the 3D world. Each frame every character asks for a drawing (a key + a draw call);
// the pool keeps one canvas per distinct drawing, so townsfolk in the same pose share canvases. Characters are
// yaw-only billboards shaded by cardShade() (scene tint, bright floor, side gradient toward the sun, painted
// crescent in the drawing); standing ones get a soft multiply contact blob. Effects are unlit cards.
// Cards, effects and blobs live on the NOINK layer so the world ink pass never outlines their quads.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, townsfolk, KID, fxBurst, fxPuff, fxCreak, fxShadow, fxContact, fxSplash, fxRing,
  Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import {
  FPS, D0, SHOTS, LIQUEFY, LUCKILY, UNLUCKILY, STAMP, shakeAmp, smooth, clamp01, AlaskaState,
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
    // rim width is in output pixels: tell the card shader the render height (1280 = 720 x 1280 frame)
    this.mesh.onBeforeRender = (r) => { const rt = r.getRenderTarget(); CARD_K.uPx.value = (rt ? rt.height : r.domElement.height) / 1280; };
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
/** drawing resolution by distance: [canvas w, h, scale from the 600 x 1000 design]; sized for the 720 x 1280 final */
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

// ---------------- 1964 Anchorage outfits ----------------
const WORKER = (v = 0): Outfit => v % 2
  ? { jacket: "#5a4a3a", pants: "#3a3230", boots: "#2a1f1a", hat: "cap", cap: "#5a4a3a" }
  : { jacket: "#4a4a52", pants: "#3a3a40", boots: "#2a1f1a", hat: "cap", cap: "#3a3a40" };
const WORKERS = [WORKER(0), WORKER(1)];
const RESCUER: Outfit = { jacket: "#c96a1e", pants: "#3a3a40", boots: "#1a1a1a", hat: "cap", cap: "#e8a020" };

// ---------------- crowd by shot ----------------
export type Stage = { places: Place[]; fx: FxPlace[] };

/** townsfolk strolling along the sidewalks (shots 2, 7) */
const streetWalkers = (cam: CamInfo, t: number, out: Stage) => {
  for (let i = 0; i < 2; i++) {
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

/** people staggering on the shaking street — nobody can stand (shots 1, 3).
 *  They lean with the shake (roll flips with the jitter) and wobble in place. */
const stumbleCrowd = (cam: CamInfo, t: number, tau: number, out: Stage) => {
  const spots: [number, number][] = [[-3, -6], [-1, -2]];
  spots.forEach(([x, z], i) => {
    const lean = 0.12 * Math.sin(t * 5.1 + i * 1.7);
    const wob = 0.25 * shakeAmp(tau) * Math.sin(t * 9 + i * 2.3);
    const view = viewOf(cam, x, z, 0, 1);
    const fo: FrontOpts = { mode: "stand", expr: "shock", tilt: lean, blink: lidAt(t, i + 500) };
    const so: SideOpts = { mode: "stand", expr: "shock" };
    const p = person(cam, { i: i + 500, o: i % 3 === 0 ? WORKERS[i % 2] : FOLK[i % 6], okey: i % 3 === 0 ? `w${i % 2}` : `f${i % 6}` },
      x + wob, D0, z, view, fo, so);
    p.roll = lean * 0.6;
    out.places.push(p);
    blob(out, x + wob, D0, z);
  });
};

/** townsfolk fleeing the wave, running +z ahead of the front (shot 4) */
const panicRun = (cam: CamInfo, t: number, m: AlaskaState, out: Stage) => {
  for (let i = 0; i < 2; i++) {
    const x = -5 + i * 1.1 + (hh(i, 6) - 0.5) * 0.6;
    const z = m.waveZ + 4 + i * 2.2;
    if (z > 95) continue;
    const phase = q(((t * 3 + i * 0.17) % 1), 120);
    const view = viewOf(cam, x, z, 0, 1);
    const fo: FrontOpts = { mode: "march", phase, expr: "shock", look: -1, blink: lidAt(t, i + 520) };
    const so: SideOpts = { mode: "march", phase, expr: "shock", stride: 1.1 * view.fs };
    out.places.push(person(cam, { i: i + 520, o: FOLK[i % 6], okey: `f${i % 6}` }, x, D0, z, view, fo, so));
    blob(out, x, D0, z);
  }
};

/** the deadpan pair (shot 5): two residents standing on the cracked street.
 *  "Luckily" (45.43) / "Unluckily" (48.08) — expressions swap 2 f before each word. */
const deadpanPair = (cam: CamInfo, t: number, out: Stage) => {
  const spots: [number, number][] = [[-0.8, 4], [0.9, 4.6]];
  spots.forEach(([x, z], i) => {
    let expr: Expr;
    if (i === 0) expr = t < LUCKILY - LEAD ? "dazed" : "relief";
    else expr = t < UNLUCKILY - LEAD ? "dazed" : "pained";
    out.places.push(person(cam, { i: i + 530, o: FOLK[i % 6], okey: `f${i % 6}` }, x, D0, z, { side: false, mirror: false },
      { mode: "stand", expr, blink: lidAt(t, i + 530, [LUCKILY, UNLUCKILY]) }, {}));
    blob(out, x, D0, z);
  });
};

/** the wet-sand analogy (shot 6): a kid stamps on wet sand in a wooden box while an adult watches.
 *  The stamp lands on STAMP (70.60); after it, the sand grains float apart (rings on the sand). */
const sandScene = (cam: CamInfo, t: number, m: AlaskaState, out: Stage) => {
  // the kid, side view, stamping: stomp 0 = foot down on the sand
  const stomp = m.stamp;
  const view = viewOf(cam, -0.6, 17, 1, 0);
  const so: SideOpts = { mode: "march", phase: 0.5, expr: "grin", stride: 0.4, stomp };
  const fo: FrontOpts = { mode: "stand", expr: "grin", blink: lidAt(t, 540, [STAMP]) };
  out.places.push(person(cam, { i: 540, o: KID, okey: "kid" }, -0.6, D0, 17, view, fo, so, 0.72));
  blob(out, -0.6, D0, 17, 0.72);
  // the watching adult
  out.places.push(person(cam, { i: 541, o: FOLK[2], okey: "f2" }, 1.8, D0, 17.6, { side: false, mirror: false },
    { mode: "stand", expr: t < STAMP - LEAD ? "neutral" : "shock", blink: lidAt(t, 541, [STAMP]) }, {}));
  blob(out, 1.8, D0, 17.6);
  // after the stamp: pale rings spreading on the wet sand (the grains floated apart)
  if (t >= STAMP) {
    const u = clamp01((t - STAMP) / 2.5);
    out.fx.push({ key: `sandring${q(u, 30)}`, cw: 600, ch: 600, draw: (p) => fxRing(p, q(u, 30)), x: -0.6, y: D0 + 0.35, z: 17, w: 1.6, h: 1.6, flat: true });
  }
};

/** rescue workers + townsfolk on the rebuilt street (shot 7) */
const rebuildFolk = (cam: CamInfo, t: number, out: Stage) => {
  // moved south of the tsunami tower (z 19) so the tower/hut no longer hides them from the +z cameras:
  // the old spots (z 15 / 17.5) sat directly behind the tower on the street axis
  const spots: [number, number, boolean][] = [[-1.5, 21, true], [0.5, 22.5, true]];
  spots.forEach(([x, z, resc], i) => {
    const who: Who = resc ? { i: i + 550, o: RESCUER, okey: "resc" } : { i: i + 550, o: FOLK[i % 6], okey: `f${i % 6}` };
    out.places.push(person(cam, who, x, D0, z, { side: false, mirror: false },
      { mode: "stand", expr: resc ? "stern" : "smile", blink: lidAt(t, i + 550) }, {}));
    blob(out, x, D0, z);
  });
};

/** townsfolk watching the horizon on a golden street (shot 8) */
const callbackFolk = (cam: CamInfo, t: number, out: Stage) => {
  const spots: [number, number][] = [[-2, 2], [1.5, 6]];
  spots.forEach(([x, z], i) => {
    const expr: Expr = i % 2 ? "smile" : "neutral";
    out.places.push(person(cam, { i: i + 560, o: FOLK[i % 6], okey: `f${i % 6}` }, x, D0, z, { side: false, mirror: false },
      { mode: "stand", expr, headTilt: -0.25, blink: lidAt(t, i + 560) }, {}));
    blob(out, x, D0, z);
  });
};

// ---------------- one-off effects ----------------
/** three jittering strain ticks on a 300 x 300 canvas at the given points */
const creakFx = (t: number, pts: [number, number, number][], out: Stage, size = 0.8) =>
  pts.forEach(([x, y, z], i) => {
    const u = q((t * 1.3 + i * 0.37) % 1, 30);
    out.fx.push({ key: `creak${u}`, cw: 300, ch: 300, draw: (p) => fxCreak(p, u), x, y, z, w: size, h: size, rot: i * 0.6 - 0.6 });
  });

/** ground-crack ticks + dust puffs as the street splits (shot 3, from LIQUEFY on) */
const crackFx = (tau: number, out: Stage) => {
  if (tau < LIQUEFY) return;
  creakFx(tau, [[-2, 0.6, 4], [2, 0.6, -2], [0, 0.6, 12]], out, 0.9);
  for (const [x, z, ph] of [[-3, 6, 0], [2, -4, 0.5], [0, 14, 0.25]] as const) {
    const u = ((tau * 0.4 + ph) % 1.8) / 1.8;
    out.fx.push({ key: `dust${q(u, 30)}`, cw: 300, ch: 300, draw: (p) => fxPuff(p, q(u, 30)), x, y: 0.4 + u * 1.2, z, w: 1.2, h: 1.2, soft: true });
  }
};

/** splash crowns at the tsunami front as it comes up the street (shot 4) */
const waveSplashFx = (tau: number, m: AlaskaState, out: Stage) => {
  const u = (tau - 33.65) / 1.6; // front emerges just after the ocean floor shoves up
  if (u < 0 || u >= 1) return;
  for (const [x, s] of [[-4, 1], [0, 1.2], [4, 0.9]] as const)
    out.fx.push({ key: `wsplash${q(u, 30)}`, cw: 800, ch: 800, draw: (p) => fxSplash(p, q(u, 30)), x, y: m.waveH + 1.5 * s, z: m.waveZ, w: 7 * s, h: 7 * s });
};

/** the stamp itself (shot 6): a dust burst where the boot hits the wet sand */
const stampFx = (tau: number, out: Stage) => {
  if (tau >= STAMP && tau < STAMP + 0.5) {
    const u = (tau - STAMP) / 0.5;
    out.fx.push({ key: `stampburst${q(u, 30)}`, cw: 500, ch: 500, draw: (p) => fxBurst(p, q(u, 30), "#c9a06a", 10, 30, 180), x: -0.6, y: 0.6, z: 17.4, w: 0.9, h: 0.9 });
  }
};

/** everything with a face in shot `id` at time t */
export const stage = (id: number, t: number, m: AlaskaState, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1];
  LNAME = s.light;
  findSun(cam, SUN);
  switch (s.crowd) {
    case "street": streetWalkers(cam, t, out); break;
    case "stumble": stumbleCrowd(cam, t, s.tau(t), out); break;
    case "panic": panicRun(cam, t, m, out); break;
    case "deadpan": deadpanPair(cam, t, out); break;
    case "explain": sandScene(cam, t, m, out); break;
    case "rebuild": rebuildFolk(cam, t, out); break;
    case "callback": callbackFolk(cam, t, out); break;
    default: break;
  }
  if (id === 3) crackFx(s.tau(t), out);
  if (id === 4) waveSplashFx(s.tau(t), m, out);
  if (id === 6) stampFx(s.tau(t), out);
  return out;
};
export { FPS };
