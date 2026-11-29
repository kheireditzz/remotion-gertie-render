// Our cast as lit flat sprites in the 3D world. Each frame every character asks for a drawing (a key + a draw call);
// the pool keeps one canvas per distinct drawing, so townsfolk in the same pose share canvases. Characters are
// yaw-only billboards shaded by cardShade() (scene tint, bright floor, side gradient toward the sun, painted
// crescent in the drawing); standing ones get a soft multiply contact blob. Effects are unlit cards.
// Cards, effects and blobs live on the NOINK layer so the world ink pass never outlines their quads.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, fxBurst, fxPuff, fxShadow, fxContact,
  Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import {
  FPS, D0, SHOTS, ALARM1, ALARM2, GRAB, DUST_START, FUEL60, FUEL30, LUCKILY, UNLUCKILY, TOUCHDOWN, HOUSTON, EAGLE0, smooth, clamp01, ApolloState,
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

// ---------------- 
// ---------------- Apollo 11 outfits ----------------
const ASTRONAUT: Outfit = { jacket: "#f0f0ee", pants: "#e8e8e4", boots: "#d8d8d4", hat: "cap", cap: "#f0f0ee" }; // white pressure suit, white helmet cap
const GARMAN: Outfit = { jacket: "#2b4a6a", pants: "#33333a", boots: "#1a1a1a", hat: "hair", hair: "#4a3020" }; // Jack Garman, 24, Houston
const CONTROLLER: Outfit = { jacket: "#3a3a42", pants: "#2a2a30", boots: "#1a1a1a", hat: "cap", cap: "#22222a" };

// ---------------- crowd by shot ----------------
export type Stage = { places: Place[]; fx: FxPlace[] };

/** Garman + a controller at the Houston consoles (shots 3, 5). Expressions switch 0-3 f before the words:
 *  shock on the alarm (18.32), relief on "It's fine" (25.24) and "Go on that alarm" (28.12). */
const houstonCrew = (cam: CamInfo, t: number, out: Stage) => {
  const garmanExpr: Expr = t < ALARM1 - LEAD ? "neutral" : t < 25.24 - LEAD ? "shock" : "grin";
  out.places.push(person(cam, { i: 500, o: GARMAN, okey: "garman" }, HOUSTON[0], D0, HOUSTON[2], { side: false, mirror: false },
    { mode: "stand", expr: garmanExpr, blink: lidAt(t, 500, [ALARM1, 25.24]) }, {}));
  blob(out, HOUSTON[0], D0, HOUSTON[2]);
  const ctrlExpr: Expr = t < ALARM1 - LEAD ? "neutral" : t < 28.12 - LEAD ? "shock" : "relief";
  out.places.push(person(cam, { i: 501, o: CONTROLLER, okey: "ctrl" }, HOUSTON[0] + 3.2, D0, HOUSTON[2] + 0.6, { side: false, mirror: false },
    { mode: "stand", expr: ctrlExpr, blink: lidAt(t, 501, [ALARM1, 28.12]) }, {}));
  blob(out, HOUSTON[0] + 3.2, D0, HOUSTON[2] + 0.6);
};

/** deadpan pair (shot 5): Garman relieved — "Luckily, the alarm was a false scare" (49.08);
 *  the controller pained — "Unluckily, the fuel gauge was real" (51.78). */
const deadpanPair = (cam: CamInfo, t: number, out: Stage) => {
  out.places.push(person(cam, { i: 500, o: GARMAN, okey: "garman" }, HOUSTON[0] - 1.2, D0, HOUSTON[2], { side: false, mirror: false },
    { mode: "stand", expr: t < LUCKILY - LEAD ? "dazed" : "relief", blink: lidAt(t, 500, [LUCKILY]) }, {}));
  blob(out, HOUSTON[0] - 1.2, D0, HOUSTON[2]);
  out.places.push(person(cam, { i: 501, o: CONTROLLER, okey: "ctrl" }, HOUSTON[0] + 1.6, D0, HOUSTON[2] + 0.4, { side: false, mirror: false },
    { mode: "stand", expr: t < UNLUCKILY - LEAD ? "dazed" : "pained", blink: lidAt(t, 501, [UNLUCKILY]) }, {}));
  blob(out, HOUSTON[0] + 1.6, D0, HOUSTON[2] + 0.4);
};

/** the juggler (shot 6): Garman tosses three balls — the soft ones get dropped (57.48) and land on the floor. */
const ballDraw = (col: string) => (p: Pen) => { p.ell(100, 100, 62, 62, col, 8); p.ell(82, 82, 18, 18, "#ffffff", 0); };
const jugglerScene = (cam: CamInfo, t: number, out: Stage) => {
  out.places.push(person(cam, { i: 500, o: GARMAN, okey: "garman" }, HOUSTON[0], D0, HOUSTON[2], { side: false, mirror: false },
    { mode: "stand", expr: "grin", blink: lidAt(t, 500) }, {}));
  blob(out, HOUSTON[0], D0, HOUSTON[2]);
  const cols = ["#d94a3a", "#3a7fd9", "#e8c832"]; // glass balls: red, blue, gold
  for (let j = 0; j < 3; j++) {
    if (t >= 57.48 - LEAD && j === 2) continue; // the soft ball is dropped
    const u = (t * 0.85 + j / 3) % 1;
    const x = HOUSTON[0] + 0.85 * Math.sin(2 * Math.PI * u);
    const y = 1.35 + 0.85 * Math.abs(Math.sin(Math.PI * u));
    out.fx.push({ key: `ball${j}`, cw: 200, ch: 200, draw: ballDraw(cols[j]), x, y, z: HOUSTON[2] - 0.5, w: 0.22, h: 0.22 });
  }
  if (t >= 57.48 - LEAD) { // the dropped soft ball, resting on the floor
    out.fx.push({ key: "balldrop", cw: 200, ch: 200, draw: ballDraw("#8a8a92"), x: HOUSTON[0] - 1.1, y: 0.14, z: HOUSTON[2] - 0.3, w: 0.22, h: 0.22 });
  }
};

/** Armstrong + Aldrin standing by the landed Eagle (shots 7-8, only after TOUCHDOWN). */
const landingAstronauts = (cam: CamInfo, t: number, m: ApolloState, out: Stage, waving: boolean) => {
  if (!m.landed) return;
  const spots: [number, number][] = [[m.pos[0] - 1.8, m.pos[2] + 3.2], [m.pos[0] + 1.6, m.pos[2] + 2.6]];
  spots.forEach(([x, z], i) => {
    const expr: Expr = waving ? "grin" : (t < 73.9 - LEAD ? "nervous" : "relief");
    out.places.push(person(cam, { i: 510 + i, o: ASTRONAUT, okey: "astro" }, x, D0, z, { side: false, mirror: false },
      { mode: "stand", expr, blink: lidAt(t, 510 + i, [73.9]), wave: waving && i === 0 ? 1 : undefined } as FrontOpts, {}));
    blob(out, x, D0, z);
  });
};

/** red alarm starburst over Garman's console while an alarm is flashing (shot 3) */
const alarmFx = (tau: number, m: ApolloState, out: Stage) => {
  if (m.alarm < 0.3) return;
  const u = q(m.alarm, 30);
  out.fx.push({ key: `alarm${u}`, cw: 500, ch: 500, draw: (p) => fxBurst(p, u, "#ff2a22", 10, 40, 220), x: HOUSTON[0], y: 2.3, z: 31.4, w: 1.4, h: 1.4 });
};

/** dust puffs billowing under the Eagle as it comes down low (shot 4) */
const dustFx = (tau: number, m: ApolloState, out: Stage) => {
  if (m.dust < 0.05) return;
  for (const [dx, dz, ph] of [[-1.5, 1.5, 0], [1.5, 1, 0.4], [0, 2.5, 0.7]] as const) {
    const u = q(((tau * 0.5 + ph) % 1.6) / 1.6, 30);
    out.fx.push({ key: `dust${ph}${u}`, cw: 300, ch: 300, draw: (p) => fxPuff(p, u), x: m.pos[0] + dx, y: 0.8 + u * 1.2, z: m.pos[2] + dz, w: 2.2, h: 2.2, soft: true });
  }
};

/** everything with a face in shot `id` at time t */
export const stage = (id: number, t: number, m: ApolloState, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1];
  LNAME = s.light;
  findSun(cam, SUN);
  switch (s.crowd) {
    case "lunar": break; // the astronauts are inside the Eagle while it descends
    case "alarm": houstonCrew(cam, t, out); alarmFx(s.tau(t), m, out); break;
    case "houston": houstonCrew(cam, t, out); break;
    case "snap": dustFx(s.tau(t), m, out); break;
    case "deadpan": deadpanPair(cam, t, out); break;
    case "juggler": jugglerScene(cam, t, out); break;
    case "landing": landingAstronauts(cam, t, m, out, false); break;
    case "callback": landingAstronauts(cam, t, m, out, true); break;
    default: break;
  }
  return out;
};
export { FPS };
