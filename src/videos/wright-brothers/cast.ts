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
  FPS, D0, SHOTS, COIN_TOSS, CRASH14, REPAIRS_END, LIFTOFF, LIFTOFF_Z, LUCKILY, UNLUCKILY,
  TWIST, BIRDS, BICYCLE, SMITHSONIAN, MOON, flyerPoseShot, smooth, clamp01, WrightState,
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

// ---------------- 1903 outfits ----------------
const WILBUR: Outfit = { jacket: "#3a3a40", pants: "#2e2e34", boots: "#1a1a1a", hat: "cap", cap: "#3a3a40", moustache: "#2a1a10" };
const ORVILLE: Outfit = { jacket: "#4a3a30", pants: "#33302c", boots: "#1a1a1a", hat: "cap", cap: "#4a3a30", moustache: "#2a1a10" };
const WITNESS = (v = 0): Outfit => ({
  jacket: ["#5a4a3a", "#2f5f6a", "#6a5a3a", "#4a4a52", "#7a3a3a"][v % 5], pants: "#3b3f52", boots: "#2a1f1a",
  hat: v % 2 ? "cap" : "tophat", cap: "#5a4a3a", moustache: "#3a2a1a",
});
const DANIELS: Outfit = { jacket: "#2b3a4a", pants: "#2b3a4a", boots: "#1a1a1a", hat: "cap", cap: "#2b3a4a", moustache: "#4a3a2a" };

// ---------------- crowd by shot ----------------
export type Stage = { places: Place[]; fx: FxPlace[] };

const brothers = (cam: CamInfo, t: number, out: Stage, x0: number, z0: number, exprW: Expr, exprO: Expr, swaps: number[] = []) => {
  out.places.push(person(cam, { i: 500, o: WILBUR, okey: "wilbur" }, x0, D0, z0, { side: false, mirror: false },
    { mode: "stand", expr: exprW, blink: lidAt(t, 500, swaps) }, {}));
  blob(out, x0, D0, z0, 1.05);
  out.places.push(person(cam, { i: 501, o: ORVILLE, okey: "orville" }, x0 + 1.6, D0, z0 + 0.4, { side: false, mirror: false },
    { mode: "stand", expr: exprO, blink: lidAt(t, 501, swaps) }, {}));
  blob(out, x0 + 1.6, D0, z0 + 0.4, 1.05);
};

/** the five witnesses (John T. Daniels + four lifesavers) standing by the rail / hangar */
const witnesses = (cam: CamInfo, t: number, out: Stage, zBase: number, spread = 1.6) => {
  const spots: [number, number][] = [[-5.5, zBase - 2], [-3.8, zBase + 1.5], [4.2, zBase - 1], [5.6, zBase + 2], [6.8, zBase - 3.5]];
  spots.forEach(([x, z], i) => {
    const who: Who = { i: 510 + i, o: i === 0 ? DANIELS : WITNESS(i), okey: i === 0 ? "daniels" : `wit${i}` };
    out.places.push(person(cam, who, x, D0, z, { side: false, mirror: false },
      { mode: "stand", expr: "neutral", blink: lidAt(t, 510 + i) }, {}));
    blob(out, x, D0, z);
  });
};

/** shop (shot 2): the brothers out front of the Dayton bicycle shop, bicycles beside them */
const shopScene = (cam: CamInfo, t: number, out: Stage) => {
  const expr: Expr = t < 12.2 - LEAD ? "neutral" : "grin"; // "How do birds steer?" (12.2) — the question lights them up
  brothers(cam, t, out, -1.2, 36.5, expr, expr, [12.2]);
  // a customer browsing a bicycle by the shop door
  out.places.push(person(cam, { i: 520, o: WITNESS(2), okey: "wit2" }, 4.5, D0, 37.5, { side: false, mirror: false },
    { mode: "stand", expr: "neutral", blink: lidAt(t, 520) }, {}));
  blob(out, 4.5, D0, 37.5);
};

/** dunes (shot 3): brothers + witnesses at the rail; the coin toss; the Dec 14 crash + repairs */
const dunesScene = (cam: CamInfo, t: number, m: WrightState, out: Stage) => {
  const tau = m.tau;
  const crashed = tau >= CRASH14 && tau < REPAIRS_END;
  brothers(cam, t, out, -2.2, -22, crashed ? "pained" : "stern", crashed ? "nervous" : "neutral", [CRASH14]);
  witnesses(cam, t, out, -20);
  // the coin toss: a spinning gold coin between the brothers (23.88-24.5)
  if (tau >= COIN_TOSS - 0.1 && tau < COIN_TOSS + 0.7) {
    const u = (tau - COIN_TOSS + 0.1) / 0.8;
    const y = 1.6 + 1.1 * Math.sin(u * Math.PI);
    out.fx.push({ key: `coin${q(u, 30)}`, cw: 200, ch: 200, draw: (p) => { p.ell(100, 100, 46, 46, "#d9a441", 8); p.ell(100, 100, 26, 26, "#f2d080", 5); },
      x: -1.4, y, z: -21.8, w: 0.28, h: 0.28, rot: u * 6 });
  }
  // crash dust + strain ticks where the Flyer went down (25.04-27.16)
  if (crashed) {
    const u = clamp01((tau - CRASH14) / 1.5);
    out.fx.push({ key: `crashdust${q(u, 30)}`, cw: 300, ch: 300, draw: (p) => fxPuff(p, q(u, 30)), x: 0, y: 0.8 + u, z: -25.5, w: 2.2, h: 2.2, soft: true });
    creakFx(t, [[0, 1.2, -25.8], [-1, 0.8, -25.2], [1, 1.5, -26]], out, 0.8);
  }
};

/** snap (shot 4): Wilbur runs alongside the wing as the Flyer rolls; Daniels photographs the liftoff */
const snapScene = (cam: CamInfo, t: number, m: WrightState, out: Stage) => {
  const tau = m.tau, fl = m.flyer;
  // Wilbur runs with his hand on the wing until liftoff, then stops and watches, arms up
  if (tau < LIFTOFF + 0.5) {
    const z = Math.min(fl.z + 1, LIFTOFF_Z + 1);
    const phase = q(((t * 1.4) % 1), 120);
    const view = viewOf(cam, 2.6, z, 0, 1);
    out.places.push(person(cam, { i: 500, o: WILBUR, okey: "wilbur" }, 2.6, D0, z, view,
      { mode: "march", phase, expr: "stern", blink: lidAt(t, 500) }, { mode: "march", phase, expr: "stern", stride: 1.0 * view.fs }));
    blob(out, 2.6, D0, z);
  } else {
    out.places.push(person(cam, { i: 500, o: WILBUR, okey: "wilbur" }, 2.6, D0, 2, { side: false, mirror: false },
      { mode: "stand", expr: "shock", look: 1, blink: lidAt(t, 500, [LIFTOFF]) }, {}));
    blob(out, 2.6, D0, 2);
  }
  // Daniels at his tripod camera, by the rail
  out.places.push(person(cam, { i: 510, o: DANIELS, okey: "daniels" }, 5.5, D0, 1.5, { side: false, mirror: false },
    { mode: "stand", expr: "stern", blink: lidAt(t, 510, [LIFTOFF]) }, {}));
  blob(out, 5.5, D0, 1.5);
  witnesses(cam, t, out, 6);
  // the famous photograph: a white flash as the Flyer lifts off (36.18)
  if (tau >= LIFTOFF && tau < LIFTOFF + 0.35) {
    const u = (tau - LIFTOFF) / 0.35;
    out.fx.push({ key: `photoflash${q(u, 30)}`, cw: 300, ch: 300, draw: (p) => fxBurst(p, q(u, 30), "#ffffff", 8, 30, 160), x: 5.5, y: 1.8, z: 1.2, w: 1.4, h: 1.4 });
  }
};

/** deadpan (shot 5): the brothers beside the flipped Flyer — "Luckily" (45.5) / "Unluckily" (47.0) */
const deadpanScene = (cam: CamInfo, t: number, m: WrightState, out: Stage) => {
  const tau = m.tau;
  const exprW: Expr = tau < LUCKILY - LEAD ? "dazed" : tau < UNLUCKILY - LEAD ? "relief" : "pained";
  const exprO: Expr = tau < LUCKILY - LEAD ? "dazed" : tau < UNLUCKILY - LEAD ? "grin" : "pained";
  brothers(cam, t, out, -1.6, 35, exprW, exprO, [LUCKILY, UNLUCKILY]);
  witnesses(cam, t, out, 33);
};

/** a bird in flight: two strokes for wings on a 300 x 200 canvas */
const birdDraw = (p: Pen) => {
  const g = p.g;
  g.strokeStyle = "#241726"; g.lineWidth = 9; g.lineCap = "round";
  g.beginPath(); g.moveTo(40, 110); g.quadraticCurveTo(110, 60, 150, 105); g.quadraticCurveTo(190, 60, 260, 110); g.stroke();
};
/** explanation (shot 6): birds overhead, then the brothers by the twisting wing, then the bicycle */
const explainScene = (cam: CamInfo, t: number, m: WrightState, out: Stage) => {
  const tau = m.tau;
  if (tau < TWIST) {
    // three birds cross the sky, wings beating
    for (let i = 0; i < 3; i++) {
      const u = ((t * 0.06 + i * 0.33) % 1);
      const x = -14 + u * 28, y = 9 + Math.sin(u * 9 + i) * 1.5, z = -14 - i * 6;
      out.fx.push({ key: `bird${i}${q(u, 30)}`, cw: 300, ch: 200, draw: birdDraw, x, y, z, w: 1.1, h: 0.75 });
    }
    brothers(cam, t, out, -1.2, 36.5, "neutral", "grin", [BIRDS]);
  } else if (tau < BICYCLE) {
    brothers(cam, t, out, -2.2, -22, "stern", "grin", [TWIST]);
  } else {
    // the bicycle analogy: one brother leans on the bicycle, the other points at it
    brothers(cam, t, out, -1.2, 36.5, "grin", "neutral", [BICYCLE]);
  }
};

/** consequence (shot 7): brothers + witnesses watch the long flight, then the hall */
const consequenceScene = (cam: CamInfo, t: number, m: WrightState, out: Stage) => {
  if (m.tau < SMITHSONIAN) {
    brothers(cam, t, out, -1.6, 8, "grin", "grin");
    witnesses(cam, t, out, 10);
  } else {
    // two visitors look up at the hanging Flyer
    out.places.push(person(cam, { i: 530, o: WITNESS(1), okey: "wit1" }, -2, D0, 4, { side: false, mirror: false },
      { mode: "stand", expr: "grin", headTilt: -0.3, blink: lidAt(t, 530) }, {}));
    blob(out, -2, D0, 4);
    out.places.push(person(cam, { i: 531, o: townsfolk(3), okey: "f3" }, 2, D0, 4.5, { side: false, mirror: false },
      { mode: "stand", expr: "smile", headTilt: -0.3, blink: lidAt(t, 531) }, {}));
    blob(out, 2, D0, 4.5);
  }
};

/** callback (shot 8): the brothers look up at the Moon over the golden dunes */
const callbackScene = (cam: CamInfo, t: number, out: Stage) => {
  brothers(cam, t, out, -1.2, 8, "grin", "grin", [MOON]);
  witnesses(cam, t, out, 10);
};

// ---------------- one-off effects ----------------
/** three jittering strain ticks on a 300 x 300 canvas at the given points */
const creakFx = (t: number, pts: [number, number, number][], out: Stage, size = 0.8) =>
  pts.forEach(([x, y, z], i) => {
    const u = q((t * 1.3 + i * 0.37) % 1, 30);
    out.fx.push({ key: `creak${u}`, cw: 300, ch: 300, draw: (p) => fxCreak(p, u), x, y, z, w: size, h: size, rot: i * 0.6 - 0.6 });
  });

/** Orville lying flat on the lower wing: a prone figure drawn on a flat card that rides the Flyer.
 *  Drawn along the card's vertical axis (head at the top); the card lies flat on the wing with its
 *  head toward the nose (-z is the tail here, so rot = PI puts the head forward). */
const pronePilot = (p: Pen) => {
  const g = p.g;
  // body: long jacket shape, head circle at the top, boots at the bottom
  p.poly([[270, 60], [330, 60], [340, 420], [260, 420]], "#4a3a30", 8);
  p.ell(300, 130, 52, 58, "#ffe2c2", 8); // head
  p.ell(300, 96, 56, 20, "#4a3a30", 6); // cap
  // arms reaching forward to the hip cradle
  p.stroke([[285, 180], [250, 300]], 16, "#4a3a30");
  p.stroke([[315, 180], [350, 300]], 16, "#4a3a30");
  // legs stretched back
  p.stroke([[280, 420], [260, 560]], 18, "#33302c");
  p.stroke([[320, 420], [340, 560]], 18, "#33302c");
  g.fillStyle = "#1a1a1a";
  g.beginPath(); g.ellipse(258, 575, 16, 10, 0, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.ellipse(342, 575, 16, 10, 0, 0, Math.PI * 2); g.fill();
};

/** everything with a face in shot `id` at time t */
export const stage = (id: number, t: number, m: WrightState, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1];
  LNAME = s.light;
  findSun(cam, SUN);
  switch (s.crowd) {
    case "fly": break; // hook: the Flyer alone in the air (the pilot rides it, below)
    case "shop": shopScene(cam, t, out); break;
    case "dunes": dunesScene(cam, t, m, out); break;
    case "snap": snapScene(cam, t, m, out); break;
    case "deadpan": deadpanScene(cam, t, m, out); break;
    case "explain": explainScene(cam, t, m, out); break;
    case "consequence": consequenceScene(cam, t, m, out); break;
    case "callback": callbackScene(cam, t, out); break;
    default: break;
  }
  // Orville rides the Flyer whenever it is on the rail or in the air (shots 1, 3, 4, 6, 7) — never
  // in the shop, the deadpan wreck, the museum hall or the callback. Pose is the shot-aware one.
  const fl = flyerPoseShot(id, m.tau);
  if (!fl.wrecked && !fl.hanging && (id === 1 || id === 3 || id === 4 || (id === 6 && m.tau >= TWIST && m.tau < BICYCLE) || id === 7)) {
    out.fx.push({ key: "pilot", cw: 600, ch: 600, draw: pronePilot, x: fl.x, y: fl.y + 1.0, z: fl.z + 0.3, w: 2.2, h: 2.2, flat: true, rot: Math.PI });
  }
  return out;
};
export { FPS };
