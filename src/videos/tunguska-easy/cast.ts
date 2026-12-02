// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for Tunguska 1908.
// Three Evenki hunters (fur coats, rifles) at the Siberian camp; Leonid Kulik + two
// expedition members in 1927 (notebook, measuring); two European men reading a
// newspaper under the bright silvery sky at midnight. Cards live on the NOINK layer
// so the world ink pass never outlines their quads.
// Every crowd is 3-4 people, never one lonely figure (Kondo 1 Des 2026) — except the
// deliberate solitude beats: the hunter alone in the flattened forest (S5, "Luckily,
// the forest was almost empty") and the clean explanation cutaways (S6, no people
// at all — the sky and the diorama are the subject).
// KUALITAS REFERENSI — VIDEO ES PUTER: characters are BIG in frame (medium/close-up
// dominant, 60-70% of frame height) — the cameras in story.ts sit close for that; the
// cast here keeps everyone whole and readable at those distances.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, townsfolk, KID, fxNote, fxBurst, fxStars, fxShadow, fxContact,
  Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import {
  FPS, D0, SHOTS, smooth, clamp01, SLAMMED, EIGHTY, TREES_W, FIREBALL, SUN_W, HOT, SHIRT,
  SPLIT, BLAST_W, KNOCKING, TENTS_W, SHOCKWAVE, FLATTENED, WINDOWS, SHATTERED, HEARD,
  LUCKILY, UNLUCKILY, NEVER, ASTEROID, BLEW, FIRECRACKER, POPS_GROUND, HOLE, POPS_AIR,
  FLATTENS, CRATER_W, KULIK, CRATER2, LYING, POINTING, NIGHTS, EUROPE_W, READ, MIDNIGHT,
  SO_W, CRATER3, SKY_W, walkAt, kulikAt,
  HUNTER1 as HUNTER1_POS, HUNTER2 as HUNTER2_POS, HUNTER3 as HUNTER3_POS,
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
/** an Evenki hunter, 1908: brown fur-trimmed coat, dark trousers, fur hat (hair), rifle */
const HUNTER_O: Outfit = { jacket: "#7a5238", pants: "#3b3f52", boots: "#3a2a1a", hat: "hair", hair: "#2a1a10", skin: "#e8b88a", rifle: true };
const HUNTER2_O: Outfit = { jacket: "#6a5a3a", pants: "#3b3f52", boots: "#3a2a1a", hat: "hair", hair: "#1a120a", skin: "#f5c9a0", rifle: true };
const HUNTER3_O: Outfit = { jacket: "#8a6a4a", pants: "#4a3a2a", boots: "#3a2a1a", hat: "hair", hair: "#3a2a1a", skin: "#ecd0b6" };
/** Leonid Kulik, 1927: expedition jacket, cap, moustache, notebook in hand */
const KULIK_O: Outfit = { jacket: "#6a5a3a", pants: "#3b3f52", boots: "#4a3426", hat: "cap", cap: "#5a4a30", moustache: "#4a3426", skin: "#ffe2c2" };
/** expedition members: townsfolk with caps */
const EXPED1_O: Outfit = { jacket: "#3f6fb5", pants: "#3b3f52", boots: "#4a3426", hat: "cap", cap: "#3f6fb5", skin: "#ecd0b6" };
const EXPED2_O: Outfit = { jacket: "#5d7a3a", pants: "#3b3f52", boots: "#4a3426", hat: "cap", cap: "#5d7a3a", skin: "#f5c9a0" };
const WALKER = (v: number) => townsfolk(v);

/** the main hunter at his camp position, front-facing */
const hunter1 = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, prop: FrontOpts["prop"] = null, headTilt = 0) => {
  out.places.push(person(cam, { i: 2100, o: HUNTER_O, okey: "hunter1" }, HUNTER1_POS[0], D0, HUNTER1_POS[2], { side: false, mirror: false },
    {
      mode: "stand", expr, prop,
      blink: lidAt(t, 2100, [SLAMMED / FPS, FIREBALL / FPS, HOT / FPS, SPLIT / FPS, LUCKILY / FPS, UNLUCKILY / FPS]),
      headTilt,
    }, {}));
  blob(out, HUNTER1_POS[0], D0, HUNTER1_POS[2]);
};
/** the other two hunters, standing at the camp edges */
const hunterPair = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr) => {
  out.places.push(person(cam, { i: 2101, o: HUNTER2_O, okey: "hunter2" }, HUNTER2_POS[0], D0, HUNTER2_POS[2], { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, 2101, [FIREBALL / FPS, SPLIT / FPS]) }, {}));
  blob(out, HUNTER2_POS[0], D0, HUNTER2_POS[2]);
  out.places.push(person(cam, { i: 2102, o: HUNTER3_O, okey: "hunter3" }, HUNTER3_POS[0], D0, HUNTER3_POS[2], { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, 2102, [FIREBALL / FPS, SPLIT / FPS]) }, {}));
  blob(out, HUNTER3_POS[0], D0, HUNTER3_POS[2]);
};

/** the three hunters walk FORWARD along the river bank (S2b) — no treadmill */
const walkCrew = (cam: CamInfo, t: number, f: number, out: Stage) => {
  const outfits: [Outfit, string][] = [[HUNTER_O, "hunter1"], [HUNTER2_O, "hunter2"], [HUNTER3_O, "hunter3"]];
  outfits.forEach(([o, key], k) => {
    const p = walkAt(f, k), i = 2100 + k;
    const mirror = cam.right.x < 0; // walking -x/-z: mirror when the walk direction is camera-left
    out.places.push(person(cam, { i, o, okey: key }, p.x, D0, p.z, { side: p.moving, mirror },
      { mode: "stand", expr: "neutral", blink: lidAt(t, i) },
      { mode: "march", phase: (t * 1.6 + k * 0.2) % 1, expr: "neutral", blink: lidAt(t, i) }));
    blob(out, p.x, D0, p.z);
  });
};

/** Kulik + two expedition members walk FORWARD among the fallen trees (S7a1) */
const kulikCrew = (cam: CamInfo, t: number, f: number, out: Stage) => {
  const outfits: [Outfit, string][] = [[KULIK_O, "kulik"], [EXPED1_O, "exped1"], [EXPED2_O, "exped2"]];
  outfits.forEach(([o, key], k) => {
    const p = kulikAt(f, k), i = 2110 + k;
    const mirror = cam.right.x < 0;
    const prop: FrontOpts["prop"] = k === 0 ? "notebook" : null;
    out.places.push(person(cam, { i, o, okey: key }, p.x, D0, p.z, { side: p.moving, mirror },
      { mode: "stand", expr: "neutral", prop, blink: lidAt(t, i) },
      { mode: "march", phase: (t * 1.6 + k * 0.25) % 1, expr: "neutral", blink: lidAt(t, i) }));
    blob(out, p.x, D0, p.z);
  });
};

/** sparkle burst when the fireball bursts at "split" */
const burstFx = (f: number, out: Stage) => {
  if (f >= SPLIT && f < SPLIT + 24) {
    const u = q((f - SPLIT) / 24, 30);
    out.fx.push({ key: `burst${u}`, cw: 500, ch: 500, draw: (p) => fxBurst(p, u), x: 25, y: 30, z: -78, w: 30, h: 30 });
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
      // S1a is the fireball alone; S1b (f>=60) is the hunter's shocked face BIG,
      // looking up, the other two hunters at the frame edges, also shocked
      if (f >= 60) {
        hunter1(cam, t, f, out, f >= SLAMMED - 2 ? "shock" : "shock", null, -0.12);
        hunterPair(cam, t, f, out, "shock");
      }
      break;
    case "setting":
      if (f < 330) {
        // the taiga wide: the three hunters stand by the campfire at the camp,
        // the river cold and clear behind them, the forest all around
        hunter1(cam, t, f, out, "neutral");
        hunterPair(cam, t, f, out, "neutral");
      } else {
        // the hunters walk FORWARD along the river bank — feet stepping while the
        // body travels, no treadmill
        walkCrew(cam, t, f, out);
      }
      break;
    case "action":
      if (f < 700) {
        // the fireball tears across the sky: all three hunters look up, shocked
        hunter1(cam, t, f, out, f >= FIREBALL - 2 ? "shock" : "neutral", null, -0.12);
        hunterPair(cam, t, f, out, f >= FIREBALL - 2 ? "shock" : "neutral");
      } else {
        // the air grows hot: the hunter clutches his shirt, nervous, sweat drop;
        // at "split" the sky bursts — shock, arms up (the burst FX is in the world)
        const hot = f >= HOT - 2 && f < SPLIT;
        hunter1(cam, t, f, out, hot ? "nervous" : f >= SPLIT - 2 ? "shock" : "neutral",
          hot ? "chest" : null, hot ? 0 : -0.12);
        hunterPair(cam, t, f, out, f >= SPLIT - 2 ? "shock" : hot ? "nervous" : "neutral");
        burstFx(f, out);
      }
      break;
    case "snap":
      if (f < 1080) {
        // the wide: the forest is the subject — no people in frame
      } else {
        // thrown off his feet: the hunter sits on the ground, dazed/shocked, his
        // mate sits beside him, the third stands over them, shocked
        out.places.push(person(cam, { i: 2100, o: HUNTER_O, okey: "hunter1" }, HUNTER1_POS[0], D0, HUNTER1_POS[2], { side: false, mirror: false },
          { mode: "sit", expr: f >= SHATTERED - 2 ? "dazed" : "shock", blink: lidAt(t, 2100, [SHOCKWAVE / FPS, WINDOWS / FPS]) }, {}));
        blob(out, HUNTER1_POS[0], D0, HUNTER1_POS[2]);
        out.places.push(person(cam, { i: 2101, o: HUNTER2_O, okey: "hunter2" }, HUNTER2_POS[0], D0, HUNTER2_POS[2], { side: false, mirror: false },
          { mode: "sit", expr: "dazed", blink: lidAt(t, 2101) }, {}));
        blob(out, HUNTER2_POS[0], D0, HUNTER2_POS[2]);
        out.places.push(person(cam, { i: 2102, o: HUNTER3_O, okey: "hunter3" }, HUNTER3_POS[0], D0, HUNTER3_POS[2], { side: false, mirror: false },
          { mode: "stand", expr: "shock", blink: lidAt(t, 2102, [HEARD / FPS]) }, {}));
        blob(out, HUNTER3_POS[0], D0, HUNTER3_POS[2]);
      }
      break;
    case "deadpan":
      if (f < UNLUCKILY) {
        // "Luckily, the forest was almost empty" — the hunter stands alone in the
        // flattened forest, relieved; his mates stand far behind him
        hunter1(cam, t, f, out, f >= LUCKILY - 2 ? "relief" : "neutral");
        hunterPair(cam, t, f, out, "neutral");
      } else {
        // "Unluckily, nobody knew what happened" — he looks up at the empty sky,
        // puzzled; the others look around, lost
        hunter1(cam, t, f, out, "nervous", null, -0.1);
        hunterPair(cam, t, f, out, "nervous");
      }
      break;
    case "explain":
      // THE CUTAWAY (S6): the asteroid bursting in the sky + the firecracker
      // diorama are the subject — deliberately NO people in frame.
      break;
    case "kulik":
      if (f < 1980) {
        // Kulik walks FORWARD among the fallen trees, notebook in hand, two
        // expedition members behind him carrying gear
        kulikCrew(cam, t, f, out);
      } else {
        // at the centre: the bare poles stand like telegraph posts — Kulik points
        // up at them, notebook in hand; his men measure behind him
        const k = kulikAt(f, 0);
        out.places.push(person(cam, { i: 2110, o: KULIK_O, okey: "kulik" }, k.x, D0, k.z, { side: false, mirror: false },
          { mode: "stand", expr: f >= POINTING - 2 ? "neutral" : "shock", prop: "notebook",
            wave: f >= POINTING - 2 ? 1 : undefined, blink: lidAt(t, 2110, [CRATER2 / FPS, LYING / FPS]) }, {}));
        blob(out, k.x, D0, k.z);
        const e1 = kulikAt(f, 1), e2 = kulikAt(f, 2);
        out.places.push(person(cam, { i: 2111, o: EXPED1_O, okey: "exped1" }, e1.x, D0, e1.z, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", prop: "notebook", blink: lidAt(t, 2111) }, {}));
        blob(out, e1.x, D0, e1.z);
        out.places.push(person(cam, { i: 2112, o: EXPED2_O, okey: "exped2" }, e2.x, D0, e2.z, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 2112, [LYING / FPS]) }, {}));
        blob(out, e2.x, D0, e2.z);
      }
      break;
    case "europe":
      if (f < 2176) {
        // the bright-night square wide: two men with newspapers, two townsfolk
        // strolling under the silvery sky
        out.places.push(person(cam, { i: 2120, o: WALKER(0), okey: "reader1" }, 57.8, D0, -31.3, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", prop: "paper", blink: lidAt(t, 2120, [NIGHTS / FPS]) }, {}));
        blob(out, 57.8, D0, -31.3);
        out.places.push(person(cam, { i: 2121, o: WALKER(1), okey: "reader2" }, 59.3, D0, -30.9, { side: false, mirror: false },
          { mode: "stand", expr: "smile", prop: "paper", blink: lidAt(t, 2121, [EUROPE_W / FPS]) }, {}));
        blob(out, 59.3, D0, -30.9);
        out.places.push(person(cam, { i: 2122, o: WALKER(3), okey: "euro1" }, 54, D0, -34, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 2122) }, {}));
        blob(out, 54, D0, -34);
        out.places.push(person(cam, { i: 2123, o: WALKER(5), okey: "euro2" }, 62.5, D0, -33, { side: false, mirror: false },
          { mode: "stand", expr: "smile", blink: lidAt(t, 2123) }, {}));
        blob(out, 62.5, D0, -33);
      } else {
        // the close-up: two men reading the newspaper by the bright sky at
        // midnight — the paper is the proof. Shoulder to shoulder (1.5 m apart,
        // centred on the S8b look) so BOTH fit the 25 deg horizontal fov.
        out.places.push(person(cam, { i: 2120, o: WALKER(0), okey: "reader1" }, 57.8, D0, -31.3, { side: false, mirror: false },
          { mode: "stand", expr: f >= READ - 2 ? "smile" : "neutral", prop: "paper", blink: lidAt(t, 2120, [READ / FPS, MIDNIGHT / FPS]) }, {}));
        blob(out, 57.8, D0, -31.3);
        out.places.push(person(cam, { i: 2121, o: WALKER(1), okey: "reader2" }, 59.3, D0, -30.9, { side: false, mirror: false },
          { mode: "stand", expr: "smile", prop: "paper", blink: lidAt(t, 2121, [READ / FPS]) }, {}));
        blob(out, 59.3, D0, -30.9);
      }
      break;
    case "callback":
      // echo of the hook in golden light: the hunter stands among the saplings
      // regrowing in the fallen forest, smiling at the sky; his mates behind him
      hunter1(cam, t, f, out, f >= CRATER3 - 2 ? "smile" : "neutral", null, -0.08);
      hunterPair(cam, t, f, out, "smile");
      break;
    default: break;
  }
  void EIGHTY; void TREES_W; void SUN_W; void SHIRT; void BLAST_W; void KNOCKING; void TENTS_W; void FLATTENED; void HEARD;
  void NEVER; void ASTEROID; void BLEW; void FIRECRACKER; void POPS_GROUND; void HOLE; void POPS_AIR; void FLATTENS;
  void CRATER_W; void KULIK; void SO_W; void SKY_W; void viewOf; void fxNote; void fxStars; void KID;
  return out;
};
export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
