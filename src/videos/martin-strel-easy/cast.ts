// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for Martin Strel.
// Martin Strel, swimming the whole Amazon (1 Feb – 7 Apr 2007): the Atalaya crowd
// on the riverbank, the boat crew, the canoe paddler, the Belém dock crowd, the
// doctors with the stretcher, and Martin's son on the boat (stung by the stingray).
// Cards live on the NOINK layer so the world ink pass never outlines their quads.
// Every crowd is 3-9 people, never one lonely figure (Kondo 1 Des 2026) — except
// the deliberate solitude beat: Martin ALONE in the open river (he IS alone — that
// is the story), and the clean explanation cutaway (S6a, Martin tiny on the endless
// river — the distance is the subject).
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
  SWAM, DAYS, BECAUSE, ON, SLIPPED, ATALAYA, BELEM, HE2, SWAM2, PIRANHA, CAIMAN,
  ANACONDA, DARK, HALFWAY, THREW, BOILED, BOATW, LUCKILY, UNLUCKILY, STUNG, NUMB,
  SO, ATLANTIC, THINK, LONDON, STRAIGHT, ON2, STAGGERED, BELEM2, HOSPITAL, AMAZON,
  SO2, REMEMBER, YANGTZE, LONGEST, LIST,
  STREL_START, STREL_BELEM, BOAT_Z, CANOE_Z, BANK_TOP,
  strelAt, strelPose, boatAt, canoeAt,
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
/** Martin Strel, 52, marathon swimmer: dark one-piece swimsuit (jacket + pants
 *  the same dark navy), red swim cap, no goggles drawn. */
const MARTIN_O: Outfit = { jacket: "#1a2a4a", pants: "#1a2a4a", boots: "#1a2a4a", hat: "cap", cap: "#c8322a", hair: "#3a2a1a", skin: "#f5c9a0" };
/** the support-boat crew + the canoe paddler + the dock crowds: townsfolk in varied outfits */
const WALKER = (v: number) => townsfolk(v);
/** the boat crew: orange shirts (read against the white boat), dark shorts — the handlers who throw the buckets */
const CREW_O: Outfit = { jacket: "#e86a2a", pants: "#2f4a6a", boots: "#5a3b2a", hat: "cap", cap: "#e8c33a", hair: "#2a1a10", skin: "#ffe2c2" };
/** the canoe paddler: teal shirt + straw cap (a paddler, not a townsfolk —
 *  WALKER(20) gave him a top hat) */
const PADDLER_O: Outfit = { jacket: "#2f6a8a", pants: "#2f4a6a", boots: "#5a3b2a", hat: "cap", cap: "#e8c33a", hair: "#2a1a10", skin: "#ffe2c2" };
/** the Belém doctors: white coats, dark trousers */
const DOCTOR_O: Outfit = { jacket: "#f4f6f2", pants: "#2a2a30", boots: "#2a2a30", hat: "none", hair: "#2a1a10", skin: "#e8c9a0" };
/** Martin's son: a teenager in a yellow shirt (smaller scale 0.7) */
const SON_O: Outfit = { jacket: "#e8c33a", pants: "#2f4a6a", boots: "#5a3b2a", hat: "none", hair: "#2a1a10", skin: "#ffe2c2" };

/** the Atalaya crowd: 7 people on the riverbank behind Martin, watching the river */
const ATALAYA_CROWD: [number, number][] = [[-46, -12], [-47, -6], [-45, 0], [-47, 5], [-46, 10], [-48, -2], [-45, 8]];
/** the Belém crowd: 9 people on the dock around Martin's landing point */
const BELEM_CROWD: [number, number][] = [[46, -8], [48, -3], [50, 2], [47, 6], [52, -6], [54, 0], [49, 9], [56, -2], [44, 4]];

/** one Atalaya watcher, front-facing, looking out to the river */
const atalayaWatcher = (cam: CamInfo, t: number, f: number, out: Stage, k: number, x: number, z: number, expr: Expr) => {
  const i = 2501 + k;
  out.places.push(person(cam, { i, o: WALKER(k), okey: `atalaya${k}` }, x, BANK_TOP, z, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, i, [SWAM / FPS, SLIPPED / FPS, LUCKILY / FPS]), headTilt: -0.08 }, {}));
  blob(out, x, BANK_TOP, z);
};
/** all 7 Atalaya watchers at once (the setting wide) */
const atalayaCrowd = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr) => {
  ATALAYA_CROWD.forEach(([x, z], k) => atalayaWatcher(cam, t, f, out, k, x, z, expr));
};

/** one Belém dock-goer, front-facing, cheering */
const belemGoer = (cam: CamInfo, t: number, f: number, out: Stage, k: number, x: number, z: number, expr: Expr, wave = 0) => {
  const i = 2520 + k;
  out.places.push(person(cam, { i, o: WALKER(10 + k), okey: `belem${k}` }, x, 0.06, z, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, i, [STAGGERED / FPS, HOSPITAL / FPS, REMEMBER / FPS]), wave }, {}));
  blob(out, x, 0.06, z);
};
/** all 9 Belém dock-goers at once */
const belemCrowd = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, wave = 0) => {
  BELEM_CROWD.forEach(([x, z], k) => belemGoer(cam, t, f, out, k, x, z, expr, wave));
};

/** two doctors standing by the stretcher on the Belém dock */
const doctors = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr) => {
  [[48, 5.5], [50, 8.5]].forEach(([x, z], k) => {
    const i = 2540 + k;
    out.places.push(person(cam, { i, o: DOCTOR_O, okey: `doctor${k}` }, x, 0.06, z, { side: false, mirror: false },
      { mode: "stand", expr, blink: lidAt(t, i, [HOSPITAL / FPS, AMAZON / FPS]), headTilt: 0.1 }, {}));
    blob(out, x, 0.06, z);
  });
};

/** Martin, wherever he is. Swim = side-on card rolled horizontal (head +x,
 *  toward Belém), limbs cycling as strokes; on land / treading water he is
 *  upright. No ground blob while he is IN the water (a flat blob would float
 *  on the river); on the bank and the dock he gets one. */
const martin = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, headTilt = 0, wave?: number) => {
  const d = strelAt(f), pose = strelPose(f);
  const swaps = [SWAM / FPS, SLIPPED / FPS, PIRANHA / FPS, LUCKILY / FPS, UNLUCKILY / FPS, REMEMBER / FPS, YANGTZE / FPS];
  if (pose === "swim") {
    // side-on, rolled -90° so the upright card lies horizontal, head forward
    // (+x, toward Belém); march limbs cycle as swim strokes at ~0.9 Hz.
    // The mesh origin is his feet; his head is +2.16 m in +x. Cameras look at
    // d.x + 1 (his body centre). Mirror follows the camera side so his profile
    // always faces the direction of travel.
    const mirror = cam.right.x < 0;
    const p = person(cam, { i: 2500, o: MARTIN_O, okey: "martin" }, d.x, d.y, d.z, { side: true, mirror },
      { mode: "stand", expr, blink: lidAt(t, 2500, swaps), headTilt },
      { mode: "march", phase: (t * 0.9) % 1, expr, blink: lidAt(t, 2500, swaps) });
    out.places.push({ ...p, roll: -Math.PI / 2 });
    return;
  }
  // upright: on the Atalaya bank (y 1.32), treading water at the boat (sunk to
  // chest depth so only head + shoulders show), staggering ashore / on dock.
  let y = d.y;
  if (f >= 1222 && f < 1458) y = -1.25; // treading water: chest-deep
  else if (f >= 1800 && f < 1872) y = -1.1 + (0.06 + 1.1) * smooth((f - 1800) / 72); // wading out of the river
  const mode: FrontOpts["mode"] = pose === "march" ? "march" : "stand";
  out.places.push(person(cam, { i: 2500, o: MARTIN_O, okey: "martin" }, d.x, y, d.z, { side: false, mirror: false },
    { mode, phase: (t * 0.9) % 1, expr, blink: lidAt(t, 2500, swaps), headTilt, wave }, {}));
  if (f < 397 || f >= 1872) blob(out, d.x, y, d.z); // only on solid ground, never on the river
};

/** a small burst of stars above Martin's head when he says "remember Martin Strel" */
const sparkFx = (f: number, out: Stage, x: number, y: number, z: number) => {
  if (f >= REMEMBER && f < REMEMBER + 18) {
    const u = q((f - REMEMBER) / 18, 30);
    out.fx.push({ key: `stars${u}`, cw: 300, ch: 300, draw: (p) => fxStars(p, u), x, y, z, w: 1.6, h: 1.6 });
  }
};

/** the boat crew: 2 handlers standing on the support boat's OPEN deck (ox -2.2
 *  stern / +1.8 bow — both clear of the cabin box x -1.2..0.9, which used to
 *  swallow one of them), leaning over the rail toward Martin (the boat moves
 *  with him — positions are relative to boatAt(f)). The red bucket they tip
 *  is a 3D prop in world.ts. */
const boatCrew = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr) => {
  const b = boatAt(f);
  [[-2.2, 0], [1.8, 1]].forEach(([ox, k], i) => {
    const ii = 2550 + k;
    out.places.push(person(cam, { i: ii, o: CREW_O, okey: `crew${k}` }, b[0] + ox, 0.85, b[2] + 0.4, { side: false, mirror: false },
      { mode: "stand", expr, blink: lidAt(t, ii, [THREW / FPS, UNLUCKILY / FPS]), headTilt: 0.22 }, {}));
  });
};

/** Martin's son on the boat deck, clutching his stung leg (S5b only) — on the
 *  NEAR-side stern deck, clear of the cabin (was far side: only his head
 *  showed above the cabin roof) */
const sonOnBoat = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr) => {
  const b = boatAt(f);
  out.places.push(person(cam, { i: 2560, o: SON_O, okey: "son" }, b[0] - 1.5, 0.85, b[2] + 0.4, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, 2560, [STUNG / FPS, NUMB / FPS]), headTilt: -0.18 }, {}, 0.7));
};

/** the canoe paddler: seated in the canoe, paddling beside Martin */
const canoePaddler = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr) => {
  const k = canoeAt(f);
  out.places.push(person(cam, { i: 2570, o: PADDLER_O, okey: "paddler" }, k[0], 0.25, k[2], { side: false, mirror: false },
    { mode: "sit", expr, blink: lidAt(t, 2570, [PIRANHA / FPS, LUCKILY / FPS]) }, {}));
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
      // S1a is Martin swimming BIG, piranhas around him, the caiman behind;
      // S1b (f>=60) is his determined face above the brown water, BIG; S1c
      // (f>=150) pulls back: Martin swimming, the caiman and piranhas in frame
      if (f < 60) martin(cam, t, f, out, "stern", -0.1);
      else if (f < 150) {
        // face close-up: upright, chest-deep, head + SHOULDERS above water
        // (y -0.85, not -1.25 — at -1.25 only the head showed, a floating head)
        const d = strelAt(f);
        out.places.push(person(cam, { i: 2500, o: MARTIN_O, okey: "martin" }, d.x, -0.85, d.z, { side: false, mirror: false },
          { mode: "stand", expr: "stern", blink: lidAt(t, 2500, [SWAM / FPS, DAYS / FPS]), headTilt: -0.08 }, {}));
      } else {
        martin(cam, t, f, out, f >= DARK - 2 ? "nervous" : "stern", -0.1);
        // S1c wide: the boat crew on deck + the canoe paddler beside him —
        // the hook must show the whole escort, not an empty boat
        boatCrew(cam, t, f, out, "stern");
        canoePaddler(cam, t, f, out, "neutral");
      }
      break;
    case "setting":
      if (f < SLIPPED) {
        // the Atalaya wide: Martin standing on the bank + the whole crowd
        // behind him, watching the river
        martin(cam, t, f, out, "neutral");
        atalayaCrowd(cam, t, f, out, "neutral");
      } else {
        // he has slipped in: Martin swimming away from the bank, the crowd
        // still watching from the riverbank
        martin(cam, t, f, out, "stern", -0.1);
        atalayaCrowd(cam, t, f, out, "neutral");
      }
      break;
    case "action":
      if (f < PIRANHA) {
        // S3a: the open river — Martin swims forward, camera tracking. NO paddler:
        // the canoe would loom at the lens and occlude Martin (s3a still v2:
        // paddler filled half the frame, Martin hidden behind him) — same fix as
        // S6b (canoe hidden in world.ts); the hard cut at 755 hides the switch.
        martin(cam, t, f, out, "stern", -0.1);
      } else {
        // S3b: the piranhas snap around his feet, the caiman drifts past —
        // he is nervous now
        martin(cam, t, f, out, "nervous", -0.1);
        canoePaddler(cam, t, f, out, "nervous");
      }
      break;
    case "snap":
      if (f < THREW) {
        // S4a: the piranha frenzy — Martin pained as the fish churn the water
        martin(cam, t, f, out, f >= HALFWAY - 2 ? "pained" : "nervous", -0.12);
      } else {
        // S4b: the blood buckets — Martin swims on while the crew tips the
        // buckets over the rail and the water boils red
        martin(cam, t, f, out, "nervous", -0.1);
        boatCrew(cam, t, f, out, "stern");
      }
      break;
    case "deadpan":
      if (f < UNLUCKILY) {
        // "Luckily, the blood trick worked" — Martin stopped at the boat,
        // treading water, the crew leaning over the rail, smiling
        martin(cam, t, f, out, f >= BOILED - 2 ? "smile" : "neutral", -0.08);
        boatCrew(cam, t, f, out, "smile");
      } else {
        // "Unluckily, a stingray stung his son" — Martin pained, head down;
        // his son clutching his leg on the boat deck, the crew concerned
        martin(cam, t, f, out, f >= STUNG - 2 ? "pained" : "nervous", -0.12);
        sonOnBoat(cam, t, f, out, "pained");
        boatCrew(cam, t, f, out, "nervous");
      }
      break;
    case "explain":
      if (f < THINK) {
        // S6a — THE CUTAWAY: the endless brown river, Martin tiny, swimming
        // on. No crowd: the distance is the subject.
        martin(cam, t, f, out, "stern", -0.1);
      } else {
        // S6b: Martin swimming steadily, calm — he never stops. No paddler:
        // the canoe is hidden in S6b (world.ts) so the river owns the frame.
        martin(cam, t, f, out, f >= STRAIGHT - 2 ? "nervous" : "neutral", -0.1);
      }
      break;
    case "consequence":
      if (f < STAGGERED) {
        // S7a: ashore — Martin staggers out of the water onto the dock, the
        // Belém crowd cheering him in, hands up, doctors waiting
        martin(cam, t, f, out, "relief", -0.08);
        belemCrowd(cam, t, f, out, "laugh", 1);
        doctors(cam, t, f, out, "neutral");
      } else {
        // S7b: exhausted close-up — Martin smiling weakly, the crowd cheering
        // behind him, the doctors stepping in with the stretcher
        martin(cam, t, f, out, f >= AMAZON - 2 ? "smile" : "relief", -0.08, 1);
        belemCrowd(cam, t, f, out, "laugh", 1);
        doctors(cam, t, f, out, "nervous");
      }
      break;
    case "callback":
      // echo of the hook in golden light: Martin standing on the dock,
      // smiling; his friends beside him, cheering (stars burst at REMEMBER)
      martin(cam, t, f, out, f >= YANGTZE - 2 ? "smile" : "relief", -0.08, 1);
      belemCrowd(cam, t, f, out, f >= YANGTZE - 2 ? "laugh" : "grin", 1);
      doctors(cam, t, f, out, "smile");
      { const d = strelAt(f); sparkFx(f, out, d.x, d.y + 2.4, d.z); }
      break;
    default: break;
  }
  void SWAM; void DAYS; void BECAUSE; void ON; void ATALAYA; void BELEM; void HE2; void SWAM2;
  void CAIMAN; void ANACONDA; void DARK; void BOATW; void LUCKILY; void NUMB; void SO;
  void ATLANTIC; void LONDON; void ON2; void BELEM2; void HOSPITAL; void SO2; void LONGEST; void LIST;
  void STREL_START; void STREL_BELEM; void BOAT_Z; void CANOE_Z;
  void viewOf; void fxNote; void fxBurst; void KID;
  return out;
};
export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
