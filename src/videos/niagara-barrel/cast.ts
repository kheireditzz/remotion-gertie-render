// Our cast as lit flat sprites in the 3D world. Each frame every character asks for a drawing (a key + a draw call);
// the pool keeps one canvas per distinct drawing, so townsfolk in the same pose share canvases. Characters are
// yaw-only billboards shaded by cardShade() (scene tint, bright floor, side gradient toward the sun, painted
// crescent in the drawing); standing ones get a soft multiply contact blob. Effects are unlit cards.
// Cards, effects and blobs live on the NOINK layer so the world ink pass never outlines their quads.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, townsfolk, KID, fxBurst, fxPuff, fxCreak, fxShadow, fxContact, fxSplash,
  Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import {
  FPS, D0, SHOTS, DROP, POP, CAT_DROP, LUCKILY, UNLUCKILY, STEAL, ANVIL_WORD, FALLS_Y,
  smooth, clamp01, NiagaraState,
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
  scale?: number; mirror?: boolean; yaw?: number; geo?: "body" | "dog" | "swing"; roll?: number; size?: [number, number, number];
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

// ---------------- 1901 outfits ----------------
// Annie Edson Taylor, 63: grey hair, bonnet, long dark dress, stout build
const ANNIE: Outfit = { jacket: "#4a3a5a", pants: "#3b3f52", boots: "#2a1f1a", hat: "bonnet", hair: "#9a9a9a", dress: "#5a4a6a", build: "stout" };
// her manager: black suit, top hat, moustache — the man who stole the barrel
const MANAGER: Outfit = { jacket: "#2a2a2a", pants: "#1a1a1a", boots: "#1a1a1a", hat: "tophat", moustache: "#3a2a1a" };
const FRIEND = (v = 0): Outfit => v % 2
  ? { jacket: "#5a4a3a", pants: "#3a3230", boots: "#2a1f1a", hat: "cap", cap: "#5a4a3a" }
  : { jacket: "#4a4a52", pants: "#3a3a40", boots: "#2a1f1a", hat: "cap", cap: "#3a3a40" };
const FRIENDS = [FRIEND(0), FRIEND(1)];

// ---------------- the cat (Iagara): orange tabby, side profile on a 600 x 400 canvas ----------------
const catDraw = (p: Pen) => {
  const orange = "#d98a3a", dark = "#8a5a22";
  // tail up
  p.line([[150, 260], [120, 180], [145, 120]], orange, 20);
  // body + stripes
  p.ell(300, 280, 150, 68, orange, 10);
  for (const x of [240, 290, 340]) p.line([[x, 225], [x, 320]], dark, 8);
  // legs
  for (const x of [210, 260, 340, 390]) p.line([[x, 325], [x, 375]], orange, 18);
  // head + pointed ears
  p.ell(445, 215, 55, 50, orange, 10);
  p.poly([[410, 185], [420, 140], [445, 175]], orange, 8);
  p.poly([[460, 175], [485, 140], [490, 185]], orange, 8);
  // muzzle + nose + eye
  p.ell(488, 232, 24, 16, "#f2d8b0", 6);
  p.dot(506, 220, 8);
  p.dot(452, 200, 7);
  // white chest patch
  p.ell(395, 305, 28, 22, "#f2ede2", 0);
};
const cat = (cam: CamInfo, x: number, y: number, z: number): Place => {
  const d = cam.pos.distanceTo(tmp.set(x, y + 0.5, z));
  const [w, h, k] = d < 6.5 ? [1080, 720, 1.8] : [480, 320, 0.8];
  return {
    key: "cat", geo: "dog", x, y, z,
    draw: (p) => catDraw(p),
    size: [w, h, k],
  };
};

/** cat card: 600 x 400 canvas, feet at design y = 375 (local y = 0 there) */
export const CATGEO = (() => { const g = new THREE.PlaneGeometry(600 * SU, 400 * SU); g.translate(0, (375 - 200) * SU, 0); return g; })();

// ---------------- crowd by shot ----------------
export type Stage = { places: Place[]; fx: FxPlace[] };

/** Annie alone on the promenade, the falls behind her (shot 2): nervous, then determined */
const annieIntro = (cam: CamInfo, t: number, out: Stage) => {
  const expr: Expr = t < 12.6 - LEAD ? "nervous" : "grin";
  out.places.push(person(cam, { i: 500, o: ANNIE, okey: "annie" }, 18, D0, -22, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, 500) }, {}));
  blob(out, 18, D0, -22, 1.05);
  for (const [i, x, z] of [[501, 15.5, -19], [502, 20.5, -19.5]] as const) {
    out.places.push(person(cam, { i, o: FOLK[i % 6], okey: `f${i % 6}` }, x, D0, z, { side: false, mirror: false },
      { mode: "stand", expr: "neutral", blink: lidAt(t, i) }, {}));
    blob(out, x, D0, z);
  }
};

/** Annie + two friends building the barrel on the shore (shot 3) */
const barrelBuild = (cam: CamInfo, t: number, out: Stage) => {
  out.places.push(person(cam, { i: 510, o: ANNIE, okey: "annie" }, 14.5, D0, -28, { side: false, mirror: false },
    { mode: "stand", expr: "stern", blink: lidAt(t, 510) }, {}));
  blob(out, 14.5, D0, -28, 1.05);
  out.places.push(person(cam, { i: 511, o: FRIENDS[0], okey: "fr0" }, 17.5, D0, -28.5, { side: false, mirror: false },
    { mode: "stand", expr: "neutral", prop: ["hammer", 1], blink: lidAt(t, 511) }, {}));
  blob(out, 17.5, D0, -28.5);
  out.places.push(person(cam, { i: 512, o: FRIENDS[1], okey: "fr1" }, 15.5, D0, -31.5, { side: false, mirror: false },
    { mode: "stand", expr: "smile", blink: lidAt(t, 512) }, {}));
  blob(out, 15.5, D0, -31.5);
};

/** the cat test (shot 4): the cat sits on the shore before the test, watchers gasp as the barrel goes over */
const catTest = (cam: CamInfo, t: number, out: Stage) => {
  if (t < CAT_DROP - LEAD) out.places.push(cat(cam, 15, D0, -28));
  const expr: Expr = t < CAT_DROP - LEAD ? "neutral" : "shock";
  for (const [i, x, z] of [[520, 17, -24], [521, 14, -22], [522, 20, -26]] as const) {
    out.places.push(person(cam, { i, o: FOLK[i % 6], okey: `f${i % 6}` }, x, D0, z, { side: false, mirror: false },
      { mode: "stand", expr, blink: lidAt(t, i, [CAT_DROP]) }, {}));
    blob(out, x, D0, z);
  }
};

/** the birthday (shot 5): Annie climbs into the barrel in the rowboat, friends pump air in */
const birthday = (cam: CamInfo, t: number, out: Stage) => {
  const climbing = t < 35.6 - LEAD;
  out.places.push(person(cam, { i: 530, o: ANNIE, okey: "annie" }, -4, 0.3, -45, { side: false, mirror: false },
    { mode: climbing ? "march" : "stand", phase: q(((t * 0.5) % 1), 120), expr: climbing ? "nervous" : "grin", blink: lidAt(t, 530, [35.6]) }, {}));
  for (const [i, x, z] of [[531, -6.5, -47], [532, -1.5, -47]] as const) {
    out.places.push(person(cam, { i, o: FRIENDS[i % 2], okey: `fr${i % 2}` }, x, 0.3, z, { side: false, mirror: false },
      { mode: "stand", expr: "stern", blink: lidAt(t, i) }, {}));
    blob(out, x, 0.3, z);
  }
};

/** crowds on the promenade watching the river (shots 1, 6): gasping, pointing at the falls */
const fallsWatchers = (cam: CamInfo, t: number, out: Stage, tau: number) => {
  const shock = tau >= DROP - LEAD || tau >= CAT_DROP - LEAD;
  for (let i = 0; i < 5; i++) {
    const x = 15 + i * 1.6, z = -8 + i * 5;
    out.places.push(person(cam, { i: i + 540, o: FOLK[i % 6], okey: `f${i % 6}` }, x, D0, z, { side: false, mirror: false },
      { mode: "stand", expr: shock ? "shock" : "neutral", blink: lidAt(t, i + 540, shock ? [DROP] : []) }, {}));
    blob(out, x, D0, z);
  }
};

/** the rescue (shot 7): two men in the rescue boat haul the barrel in; Annie emerges, dazed then relieved */
const rescueCrew = (cam: CamInfo, t: number, out: Stage) => {
  const alive = t >= 51.48 - LEAD;
  out.places.push(person(cam, { i: 550, o: ANNIE, okey: "annie" }, 6, FALLS_Y + 0.9, 18, { side: false, mirror: false },
    { mode: "stand", expr: alive ? "relief" : "dazed", blink: lidAt(t, 550, [51.48]) }, {}, 0.9));
  for (const [i, x, z] of [[551, 4.8, 16.5], [552, 7.2, 19.5]] as const) {
    out.places.push(person(cam, { i, o: FRIENDS[i % 2], okey: `fr${i % 2}` }, x, FALLS_Y + 0.6, z, { side: false, mirror: false },
      { mode: "stand", expr: "stern", blink: lidAt(t, i) }, {}));
  }
};

/** the deadpan (shot 8): Annie seated on the shore — relieved on "Luckily", pained on "Unluckily" — while
 *  the manager drags the barrel away behind her */
const deadpan = (cam: CamInfo, t: number, out: Stage) => {
  const expr: Expr = t < LUCKILY - LEAD ? "dazed" : t < UNLUCKILY - LEAD ? "relief" : "pained";
  out.places.push(person(cam, { i: 560, o: ANNIE, okey: "annie" }, 18, D0, -16, { side: false, mirror: false },
    { mode: "sit", expr, blink: lidAt(t, 560, [LUCKILY, UNLUCKILY]) }, {}));
  blob(out, 18, D0, -16, 1.05);
  if (t >= STEAL - LEAD) {
    const u = clamp01((t - STEAL) / 0.8);
    const x = 19.5 + 10 * u, z = -17.5 - 12 * u;
    const phase = q(((t * 0.7) % 1), 120);
    const view = viewOf(cam, x, z, 1, -1);
    const fo: FrontOpts = { mode: "march", phase, expr: "grin", blink: lidAt(t, 561) };
    const so: SideOpts = { mode: "march", phase, expr: "grin", stride: 0.9 * view.fs };
    out.places.push(person(cam, { i: 561, o: MANAGER, okey: "mgr" }, x, D0, z, view, fo, so));
    blob(out, x, D0, z);
  }
};

/** the explanation (shot 9): Annie beside the egg in its padded box, then the barrel + anvil */
const explanation = (cam: CamInfo, t: number, out: Stage) => {
  const expr: Expr = t < ANVIL_WORD - LEAD ? "neutral" : "grin";
  out.places.push(person(cam, { i: 570, o: ANNIE, okey: "annie" }, -1.5, D0, -24, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, 570, [ANVIL_WORD]) }, {}));
  blob(out, -1.5, D0, -24, 1.05);
  out.places.push(person(cam, { i: 571, o: FOLK[2], okey: "f2" }, 3.5, D0, -26, { side: false, mirror: false },
    { mode: "stand", expr: "smile", blink: lidAt(t, 571) }, {}));
  blob(out, 3.5, D0, -26);
};

/** the consequence (shot 10): Annie selling postcards at her stall, two customers */
const postcards = (cam: CamInfo, t: number, out: Stage) => {
  out.places.push(person(cam, { i: 580, o: ANNIE, okey: "annie" }, 19, D0, -24, { side: false, mirror: false },
    { mode: "stand", expr: "smile", blink: lidAt(t, 580) }, {}));
  blob(out, 19, D0, -24, 1.05);
  for (const [i, x, z] of [[581, 21.5, -22], [582, 17, -22.5]] as const) {
    out.places.push(person(cam, { i, o: FOLK[i % 6], okey: `f${i % 6}` }, x, D0, z, { side: false, mirror: false },
      { mode: "stand", expr: "neutral", blink: lidAt(t, i) }, {}));
    blob(out, x, D0, z);
  }
};

/** the callback (shot 11): golden hour, Annie waves on the promenade */
const callback = (cam: CamInfo, t: number, out: Stage) => {
  out.places.push(person(cam, { i: 590, o: ANNIE, okey: "annie" }, 18, D0, -22, { side: false, mirror: false },
    { mode: "stand", expr: "grin", wave: 1, blink: lidAt(t, 590) }, {}));
  blob(out, 18, D0, -22, 1.05);
  for (const [i, x, z] of [[591, 15, -18], [592, 21, -26]] as const) {
    out.places.push(person(cam, { i, o: FOLK[i % 6], okey: `f${i % 6}` }, x, D0, z, { side: false, mirror: false },
      { mode: "stand", expr: "smile", blink: lidAt(t, i) }, {}));
    blob(out, x, D0, z);
  }
};

// ---------------- one-off effects ----------------
/** spray crowns at the foot of the falls (shots 1, 6): white water bursting up as the barrel lands */
const sprayFx = (tau: number, out: Stage) => {
  const u = tau >= DROP ? (tau - DROP) / 1.6 : tau >= CAT_DROP ? (tau - CAT_DROP) / 1.6 : -1;
  if (u < 0 || u >= 1) return;
  for (const [x, s] of [[-6, 1], [0, 1.3], [6, 0.9]] as const)
    out.fx.push({ key: `spray${q(u, 30)}`, cw: 800, ch: 800, draw: (p) => fxSplash(p, q(u, 30)), x, y: FALLS_Y + 3 * s, z: 8, w: 12 * s, h: 12 * s });
};
/** the lid sawn off (shot 7, "They sawed the lid off" 50.44): a small wood-chip burst over the boat */
const sawFx = (tau: number, out: Stage) => {
  if (tau >= 50.44 && tau < 50.44 + 0.5) {
    const u = (tau - 50.44) / 0.5;
    out.fx.push({ key: `saw${q(u, 30)}`, cw: 500, ch: 500, draw: (p) => fxBurst(p, q(u, 30), "#c9a06a", 8, 30, 180), x: 6, y: FALLS_Y + 1.5, z: 18, w: 2, h: 2 });
  }
};

/** everything with a face in shot `id` at time t */
export const stage = (id: number, t: number, m: NiagaraState, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1];
  LNAME = s.light;
  findSun(cam, SUN);
  const tau = s.tau(t);
  switch (id) {
    case 1: fallsWatchers(cam, t, out, tau); sprayFx(tau, out); break;
    case 2: annieIntro(cam, t, out); break;
    case 3: barrelBuild(cam, t, out); break;
    case 4: catTest(cam, t, out); break;
    case 5: birthday(cam, t, out); break;
    case 6: fallsWatchers(cam, t, out, tau); sprayFx(tau, out); break;
    case 7: rescueCrew(cam, t, out); sawFx(tau, out); break;
    case 8: deadpan(cam, t, out); break;
    case 9: explanation(cam, t, out); break;
    case 10: postcards(cam, t, out); break;
    case 11: callback(cam, t, out); break;
    default: break;
  }
  return out;
};
export { FPS };
