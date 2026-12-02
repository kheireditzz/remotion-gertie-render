// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for the London Beer Flood.
// George Crick (the storehouse clerk), brewery workers, St Giles residents, the coroner,
// and the mother + child in the cellar cutaway. Cards live on the NOINK layer so the
// world ink pass never outlines their quads.
// Every crowd is 4-6 people, never one lonely figure (Kondo 1 Des 2026) — except the
// deliberate solitude beats: Crick alone with the vat in the close-ups (S1a/S3b/S4a
// start, the vat + the crack are the subject) and the clean analogy cutaways (S6,
// the soda bottle + the balloon, like the es puter cutaway in the reference video).
// KUALITAS REFERENSI — VIDEO ES PUTER: characters are BIG in frame (medium/close-up
// dominant, 60-70% of frame height) — the cameras in story.ts sit close for that; the
// cast here keeps everyone whole and readable at those distances.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, townsfolk, KID, fxBurst, fxSplash, fxStars, fxShadow, fxContact,
  Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import {
  FPS, D0, SHOTS, smooth, clamp01, LONDON, VAT22, BUS, CRICK, SLIPPED, NOTE, HOOP,
  CRASH, BURST, WAVE, LUCKILY, UNLUCKILY, HERE, PHYSICS, SODA, BALLOON_W, CORONER_W, GOD,
  BANKRUPT, BUCKETS, GUTTERS, LITERALLY,
  crickRunAt, walkAt, VAT as VAT_POS, CRICK_HOME as CRICK_POS, CRICK_FAR as CRICK_FAR_POS,
  DESK as DESK_POS, CELLAR as CELLAR_POS, CORONER as CORONER_POS,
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
let LNAME: "day" | "golden" | "night" = "day";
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

const CONTACT: Record<"day" | "golden" | "night", [number, number, number]> = {
  day: [0.2, 0.21, 0.33], golden: [0.24, 0.2, 0.33], night: [0.12, 0.12, 0.2],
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
/** George Crick, the storehouse clerk, 1814: brown work jacket + apron, flat cap */
const CRICK_O: Outfit = { jacket: "#6e4b33", pants: "#3b3f52", boots: "#4a3426", hat: "cap", cap: "#3f5a3a", hair: "#2a201a", skin: "#ffe2c2" };
/** a brewery worker: rolled sleeves, work jacket, cap */
const WORKER = (v: number): Outfit => {
  const jackets = ["#8a6a4a", "#6e4b33", "#7a5a3a"];
  return { jacket: jackets[v % 3], pants: "#3b3f52", boots: "#4a3426", hat: "cap", cap: "#2f2a26", hair: "#2a201a", skin: ["#ffe2c2", "#f5c9a0", "#ecd0b6"][v % 3] };
};
/** the coroner: old man, black robe, white hair (the wig), stern */
const CORONER_O: Outfit = { jacket: "#1a1a1a", pants: "#1a1a1a", boots: "#1a1a1a", hat: "hair", hair: "#e8e8e8", skin: "#ecd0b6" };
/** a St Giles resident mother: shawl + dress */
const MUM_O: Outfit = { jacket: "#7b5ac9", pants: "#3b3f52", boots: "#5a3b2a", hat: "bonnet", hair: "#4a3426", dress: "#c25a7a", skin: "#f5c9a0" };
const WALKER = (v: number) => townsfolk(v);

/** Crick beside the vat (his home spot): shocked in the hook, pointing at the hoop in S3a */
const relievedCluster = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, wave = false) => {
  // Crick + two workers in front of the broken vat, DEPTH-STAGGERED (9:16 is only
  // ~1.8 m wide at 4 m — four side-by-side never fit). Crick front, workers behind.
  out.places.push(person(cam, { i: 2100, o: CRICK_O, okey: "crick" }, 0.6, D0, -6.0, { side: false, mirror: false },
    { mode: "stand", expr, wave: wave ? 1 : undefined, blink: lidAt(t, 2100, [LUCKILY / FPS, BANKRUPT / FPS]) }, {}));
  blob(out, 0.6, D0, -6.0);
  const spots: [number, number, number, string][] = [
    [-0.2, -7.0, 2101, "relief1"], [1.2, -7.2, 2102, "relief2"],
  ];
  spots.forEach(([x, z, i, key], k) => {
    out.places.push(person(cam, { i, o: WALKER(k * 2 + 1), okey: key }, x, D0, z, { side: false, mirror: false },
      { mode: "stand", expr, blink: lidAt(t, i) }, {}));
    blob(out, x, D0, z);
  });
};

const crickAtVat = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, pointing = false) => {
  out.places.push(person(cam, { i: 2100, o: CRICK_O, okey: "crick" }, CRICK_POS[0], D0, CRICK_POS[2], { side: false, mirror: false },
    {
      mode: "stand", expr,
      wave: pointing ? 1 : undefined,
      blink: lidAt(t, 2100, [CRICK / FPS, SLIPPED / FPS, BURST / FPS]),
      headTilt: pointing ? -0.08 : 0,
    }, {}));
  blob(out, CRICK_POS[0], D0, CRICK_POS[2]);
};

/** Crick running for his life when the vat bursts (S4a): he really moves FORWARD (+x) */
const crickRunning = (cam: CamInfo, t: number, f: number, out: Stage) => {
  const p = crickRunAt(f), i = 2100;
  const mirror = cam.right.x < 0; // running +x: mirror when +x is camera-left
  out.places.push(person(cam, { i, o: CRICK_O, okey: "crick" }, p.x, D0, p.z, { side: p.moving, mirror },
    { mode: "stand", expr: "shock", blink: lidAt(t, i) },
    { mode: "march", phase: (t * 2.2) % 1, expr: "shock", blink: lidAt(t, i), stride: 1.4 }));
  blob(out, p.x, D0, p.z);
};

/** brewery workers standing by the vats (yard dressing + the relieved beat) */
const yardWorkers = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr) => {
  const spots: [number, number, number][] = [
    [-4.5, -8.5, 2101], [-6.5, -12, 2102], [6.5, -12.5, 2103], [-2, -13, 2104],
  ];
  spots.forEach(([x, z, i], k) => {
    out.places.push(person(cam, { i, o: WORKER(k), okey: `worker${k}` }, x, D0, z, { side: false, mirror: false },
      { mode: "stand", expr, blink: lidAt(t, i, [LUCKILY / FPS]) }, {}));
    blob(out, x, D0, z);
  });
};

/** residents walking FORWARD (-z) down the street with buckets (S8a) — real translation */
const bucketWalkers = (cam: CamInfo, t: number, f: number, out: Stage) => {
  for (let k = 0; k < 4; k++) {
    const p = walkAt(f, k), i = 2120 + k;
    // walking -z: mirror when -z is camera-left
    const mirror = -cam.right.z < 0;
    out.places.push(person(cam, { i, o: WALKER(k + 1), okey: `walk${k}` }, p.x, D0, p.z, { side: p.moving, mirror },
      { mode: "stand", expr: "smile", blink: lidAt(t, i) },
      { mode: "march", phase: (t * 0.9 + k * 0.31) % 1, expr: "smile", blink: lidAt(t, i) }));
    blob(out, p.x, D0, p.z);
  }
};

/** beer spraying from the crack in the hook (S1a) */
const sprayFx = (f: number, out: Stage) => {
  if (f >= 40 && f < 136) {
    const u = q((f - 40) / 96, 30);
    out.fx.push({ key: `spray${u}`, cw: 300, ch: 300, draw: (p) => fxSplash(p, u), x: 1.4, y: 2.8, z: -7.7, w: 1.6, h: 1.6 });
  }
};

/** the burst flash-burst + flying foam at the vat (S4a) */
const burstFx = (f: number, out: Stage) => {
  if (f >= BURST && f < BURST + 24) {
    const u = q((f - BURST) / 24, 30);
    out.fx.push({ key: `burst${u}`, cw: 300, ch: 300, draw: (p) => fxBurst(p, u), x: 0, y: 3.5, z: -9, w: 6, h: 6 });
  }
};

/** the balloon pop burst (S6b) */
const popFx = (f: number, out: Stage) => {
  if (f >= BALLOON_W && f < BALLOON_W + 18) {
    const u = q((f - BALLOON_W) / 18, 30);
    out.fx.push({ key: `pop${u}`, cw: 300, ch: 300, draw: (p) => fxBurst(p, u), x: 4, y: 3.5, z: -8, w: 3, h: 3 });
  }
};

/** the soda foam burst when the cap pops (S6a) */
const sodaFx = (f: number, out: Stage) => {
  if (f >= SODA && f < SODA + 24) {
    const u = q((f - SODA) / 24, 30);
    out.fx.push({ key: `soda${u}`, cw: 300, ch: 300, draw: (p) => fxStars(p, u), x: -5, y: 1.6, z: -5, w: 1.8, h: 1.8 });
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
      // the money shot: Crick WHOLE beside the giant vat from frame 0, SHOCKED, beer
      // spraying from the crack behind him. S1a is the tight close-up; S1b (f>=90)
      // pulls to the low angle — the vat towers over him.
      crickAtVat(cam, t, f, out, "shock");
      sprayFx(f, out);
      if (f >= 90) {
        // two workers at the yard edge, staring up at the vat, shocked too
        out.places.push(person(cam, { i: 2101, o: WORKER(0), okey: "worker0" }, -4.5, D0, -8.5, { side: false, mirror: false },
          { mode: "stand", expr: "shock", blink: lidAt(t, 2101, [LONDON / FPS]) }, {}));
        blob(out, -4.5, D0, -8.5);
        out.places.push(person(cam, { i: 2102, o: WORKER(1), okey: "worker1" }, -6.5, D0, -12, { side: false, mirror: false },
          { mode: "stand", expr: "shock", blink: lidAt(t, 2102, [LONDON / FPS]) }, {}));
        blob(out, -6.5, D0, -12);
      }
      break;
    case "setting":
      if (f < 330) {
        // the brewery yard wide: Crick by the vat, four workers among the vats and
        // barrels — the world is the subject, people give it scale
        crickAtVat(cam, t, f, out, "neutral");
        yardWorkers(cam, t, f, out, "neutral");
      } else {
        // the low-angle vat at "22 feet": Crick small beside it, two workers hauling
        // a barrel in the background (walking forward, not in place)
        crickAtVat(cam, t, f, out, f >= BUS - 2 ? "smile" : "neutral");
        out.places.push(person(cam, { i: 2101, o: WORKER(0), okey: "worker0" }, -4.5, D0, -8.5, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 2101, [VAT22 / FPS]) }, {}));
        blob(out, -4.5, D0, -8.5);
        out.places.push(person(cam, { i: 2103, o: WORKER(2), okey: "worker2" }, 6.5, D0, -12.5, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 2103, [BUS / FPS]) }, {}));
        blob(out, 6.5, D0, -12.5);
      }
      break;
    case "action":
      if (f < 803) {
        // the hoop slips + falls ON SCREEN at "slipped" (770f): Crick points at the
        // vat base, shocked for a beat, then calm — a loose hoop is nothing new
        crickAtVat(cam, t, f, out, f >= SLIPPED - 2 && f < SLIPPED + 40 ? "shock" : "neutral", f >= SLIPPED - 2);
        out.places.push(person(cam, { i: 2101, o: WORKER(0), okey: "worker0" }, -4.5, D0, -8.5, { side: false, mirror: false },
          { mode: "stand", expr: f >= SLIPPED - 2 ? "nervous" : "neutral", blink: lidAt(t, 2101, [SLIPPED / FPS]) }, {}));
        blob(out, -4.5, D0, -8.5);
      } else if (f < 960) {
        // the note: Crick calm at the desk, writing to his boss; a worker waits by
        // the vat behind him
        out.places.push(person(cam, { i: 2100, o: CRICK_O, okey: "crick" }, DESK_POS[0], D0, DESK_POS[2] + 0.8, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 2100, [NOTE / FPS]), headTilt: 0.12 }, {}));
        blob(out, DESK_POS[0], D0, DESK_POS[2] + 0.8);
        out.places.push(person(cam, { i: 2102, o: WORKER(1), okey: "worker1" }, -6.5, D0, -12, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 2102, [HOOP / FPS]) }, {}));
        blob(out, -6.5, D0, -12);
      } else {
        // 30 ft away: Crick stands with the note in hand, back to the camera, the
        // vat ahead — he turns his head, shocked, at "crash" (1042f)
        out.places.push(person(cam, { i: 2100, o: CRICK_O, okey: "crick" }, CRICK_FAR_POS[0], D0, CRICK_FAR_POS[2], { side: false, mirror: false },
          { mode: "stand", expr: f >= CRASH - 2 ? "shock" : "neutral", blink: lidAt(t, 2100, [CRASH / FPS]), headTilt: f >= CRASH - 2 ? -0.15 : 0 }, {}));
        blob(out, CRICK_FAR_POS[0], D0, CRICK_FAR_POS[2]);
        out.places.push(person(cam, { i: 2104, o: WORKER(3), okey: "worker3" }, -2, D0, -13, { side: false, mirror: false },
          { mode: "stand", expr: f >= CRASH - 2 ? "shock" : "neutral", blink: lidAt(t, 2104, [CRASH / FPS]) }, {}));
        blob(out, -2, D0, -13);
      }
      break;
    case "snap":
      if (f < 1200) {
        // THE BURST: Crick runs for his life (+x, real translation), a worker is
        // knocked off his feet by the wave, two more flee — the wave is the subject
        crickRunning(cam, t, f, out);
        burstFx(f, out);
        out.places.push(person(cam, { i: 2101, o: WORKER(0), okey: "worker0" }, 4, D0, -2, { side: false, mirror: false },
          { mode: f >= BURST + 6 ? "fall" : "stand", expr: "shock", blink: lidAt(t, 2101, [WAVE / FPS]) }, {}));
        blob(out, 4, D0, -2);
        out.places.push(person(cam, { i: 2102, o: WORKER(1), okey: "worker1" }, -5, D0, -6, { side: false, mirror: false },
          { mode: "stand", expr: "shock", blink: lidAt(t, 2102, [BURST / FPS]) }, {}));
        blob(out, -5, D0, -6);
      } else {
        // THE CELLAR CUTAWAY: brown porter fills the pit below the house; the mother
        // + child stand ON the table (y=0.75), scared, as the beer rises — clean
        // X-ray, like the es puter bucket cutaway
        out.places.push(person(cam, { i: 2130, o: MUM_O, okey: "mum" }, CELLAR_POS[0] - 0.6, 0.75, CELLAR_POS[2] - 0.5, { side: false, mirror: false },
          { mode: "stand", expr: "shock", blink: lidAt(t, 2130, [WAVE / FPS]) }, {}));
        out.places.push(person(cam, { i: 2131, o: KID, okey: "cellarkid" }, CELLAR_POS[0] + 0.7, 0.75, CELLAR_POS[2] - 0.5, { side: false, mirror: false },
          { mode: "stand", expr: "shock", blink: lidAt(t, 2131, [WAVE / FPS]) }, {}));
        // two neighbours on the ground floor, watching the water rise, holding on
        out.places.push(person(cam, { i: 2132, o: WALKER(2), okey: "cellar1" }, CELLAR_POS[0] - 0.9, D0, CELLAR_POS[2] + 1.2, { side: false, mirror: false },
          { mode: "stand", expr: "nervous", blink: lidAt(t, 2132) }, {}));
        blob(out, CELLAR_POS[0] - 0.9, D0, CELLAR_POS[2] + 1.2);
        out.places.push(person(cam, { i: 2133, o: WALKER(4), okey: "cellar2" }, CELLAR_POS[0] + 0.9, D0, CELLAR_POS[2] + 1.2, { side: false, mirror: false },
          { mode: "stand", expr: "nervous", blink: lidAt(t, 2133) }, {}));
        blob(out, CELLAR_POS[0] + 0.9, D0, CELLAR_POS[2] + 1.2);
      }
      break;
    case "deadpan":
      if (f < 1456) {
        // "Luckily, every worker in the brewery survived" — Crick + the workers in
        // the yard, sighing with relief, one waving off the danger
        relievedCluster(cam, t, f, out, f >= LUCKILY - 2 ? "relief" : "nervous");
      } else {
        // "Unluckily, eight neighbours in the streets outside did not" — street
        // mourners around a cloth-covered stretcher, heads bowed, shown respectfully
        const mourners: [number, number, number, Outfit, string][] = [
          [-3, 12.5, 2140, WALKER(1), "mourn1"], [-0.5, 13, 2141, WALKER(3), "mourn2"],
          [-2, 14.5, 2142, MUM_O, "mourn3"], [0.5, 14, 2143, WALKER(5), "mourn4"],
        ];
        mourners.forEach(([x, z, i, o, key]) => {
          out.places.push(person(cam, { i, o, okey: key }, x, D0, z, { side: false, mirror: false },
            { mode: "stand", expr: "pained", blink: lidAt(t, i, [UNLUCKILY / FPS]), headTilt: 0.1 }, {}));
          blob(out, x, D0, z);
        });
      }
      break;
    case "explain":
      // THE ANALOGY CUTAWAYS (S6): the soda bottle + the balloon are the subjects —
      // deliberately NO people in frame (like the es puter cutaway).
      if (f >= SODA && f < SODA + 24) sodaFx(f, out);
      if (f >= BALLOON_W && f < BALLOON_W + 18) popFx(f, out);
      break;
    case "consequence":
      if (f < 2150) {
        // the coroner reads the verdict at his desk on the street: black robe, white
        // hair, stern — he lifts the paper at "coroner" (2003f) and raises his hand
        // at "God" (2050f); two residents listen, hats in hand
        out.places.push(person(cam, { i: 2150, o: CORONER_O, okey: "coroner" }, CORONER_POS[0], D0, CORONER_POS[2], { side: false, mirror: false },
          { mode: "stand", expr: "stern", wave: f >= GOD - 2 ? 1 : undefined, blink: lidAt(t, 2150, [CORONER_W / FPS, GOD / FPS]) }, {}));
        blob(out, CORONER_POS[0], D0, CORONER_POS[2]);
        out.places.push(person(cam, { i: 2151, o: WALKER(2), okey: "listen1" }, -6.8, D0, 13.2, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 2151, [GOD / FPS]) }, {}));
        blob(out, -6.8, D0, 13.2);
        out.places.push(person(cam, { i: 2152, o: WALKER(4), okey: "listen2" }, -7.4, D0, 13.0, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 2152, [GOD / FPS]) }, {}));
        blob(out, -7.4, D0, 13.0);
      } else {
        // the brewery that nearly went bankrupt but survived: Crick + workers in the
        // golden yard, relieved and grinning, the broken vat behind them
        relievedCluster(cam, t, f, out, f >= BANKRUPT - 2 ? "relief" : "nervous", f >= 2200);
      }
      break;
    case "callback":
      if (f < 2426) {
        // the golden street wide: four residents walk FORWARD with buckets toward the
        // gutters — real translation, feet stepping while the body travels
        bucketWalkers(cam, t, f, out);
      } else {
        // the scooping close-up: a mother scoops beer from the gutter puddle with her
        // bucket (the 3D bucket dips at "gutters"), a kid beside her with a jug,
        // golden light — "the beer was on the house. Literally."
        out.places.push(person(cam, { i: 2160, o: MUM_O, okey: "scoopmum" }, 0.5, D0, 13, { side: false, mirror: false },
          { mode: "stand", expr: f >= LITERALLY - 2 ? "grin" : "smile", blink: lidAt(t, 2160, [BUCKETS / FPS, GUTTERS / FPS]), headTilt: 0.12 }, {}));
        blob(out, 0.5, D0, 13);
        out.places.push(person(cam, { i: 2161, o: KID, okey: "scoopkid" }, 1.4, D0, 13.5, { side: false, mirror: false },
          { mode: "stand", expr: "grin", blink: lidAt(t, 2161, [LITERALLY / FPS]) }, {}));
        blob(out, 1.4, D0, 13.5);
        out.places.push(person(cam, { i: 2162, o: WALKER(0), okey: "scoop2" }, -0.2, D0, 12.6, { side: false, mirror: false },
          { mode: "stand", expr: "smile", blink: lidAt(t, 2162, [GUTTERS / FPS]) }, {}));
        blob(out, -0.2, D0, 12.6);
      }
      break;
    default: break;
  }
  void VAT_POS; void HERE; void PHYSICS; void fxSplash; void fxBurst;
  return out;
};
export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
