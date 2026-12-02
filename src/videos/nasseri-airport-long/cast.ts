// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for Nasseri.
// Mehran Karimi Nasseri (young, dark hair + moustache; old, white hair), the passport
// officer, the thief, airport staff, the doctor, the official with the papers, the
// Hollywood man with the $250,000 cheque, medics, a Red Cross worker, and the
// travellers walking the terminal. Cards live on the NOINK layer so the world ink
// pass never outlines their quads.
// Every crowd is 4-6 people, never one lonely figure (Kondo 1 Des 2026) — except the
// deliberate solitude beats: weary Nasseri alone in the hook close-up (S1a, his face
// + the departure board are the subject) and his first night on the bench (S2e).
// KUALITAS REFERENSI — VIDEO ES PUTER: characters are BIG in frame (medium/close-up
// dominant, 60-70% of frame height) — the cameras in story.ts sit close for that; the
// cast here keeps everyone whole and readable at those distances.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, townsfolk, fxBurst, fxStars, fxShadow, fxContact,
  Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import {
  FPS, D0, SHOTS, smooth, clamp01, DOOR, BRIEFCASE, STOLEN, LONDON, ARRIVED, BENCH,
  MCDONALDS, DIARY, ALFRED, LETTERS, FOSSILISED, PAPERS, BELGIUM, REFUSED, LUCKILY,
  UNLUCKILY, LETTER, HOLLYWOOD, TERMINAL, HOSPITAL, BENCH2, RETURNED, DIED, AIRPORT,
  nasseriWalkAt, thiefRunAt, travelerAt, traveler2At,
  BENCH_HOME, PASSPORT, MCD, BOARD, CONVEYOR, SHELTER, SHELTER_BED, TERMINAL2, BENCH2022,
  ACTION, EXPLAIN, CALLBACK, DEADPAN,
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

/** a white handkerchief held to the nose: a small white square billboarded at MOUTH
 *  level, offset to the side of the face (QA round 1: at eye level + centred it read
 *  as an eyepatch) */
const hanky = (out: Stage, x: number, y: number, z: number, dz: number) => {
  out.fx.push({
    key: "hanky", cw: 64, ch: 64,
    draw: (p) => p.poly([[8, 10], [56, 10], [56, 54], [8, 54]], "#f4f1ea", 4),
    x: x + 0.16, y: y + 1.32, z: z + dz, w: 0.18, h: 0.18,
  });
};

// ---------------- outfits ----------------
/** Mehran Karimi Nasseri, 1988 (age 43): dark jacket, dark hair + moustache, weary */
const NASSERI_O: Outfit = { jacket: "#3a3a40", pants: "#3b3f52", boots: "#2a201a", hat: "hair", hair: "#2a201a", moustache: "#2a201a", skin: "#e8b98a" };
/** old Nasseri, 2006 / 2022: same outfit, white hair + moustache */
const NASSERI_OLD_O: Outfit = { jacket: "#3a3a40", pants: "#3b3f52", boots: "#2a201a", hat: "hair", hair: "#e8e8e8", moustache: "#e8e8e8", skin: "#e8b98a" };
/** the passport officer: navy uniform + cap, stern */
const OFFICER_O: Outfit = { jacket: "#1f2a44", pants: "#1f2a44", boots: "#1a1a1a", hat: "cap", cap: "#1f2a44", skin: "#ffe2c2" };
/** the thief who snatches the briefcase: dark jacket + cap */
const THIEF_O: Outfit = { jacket: "#2a2a30", pants: "#2a2a30", boots: "#1a1a1a", hat: "cap", cap: "#2a2a30", skin: "#c99067" };
/** an airport staff worker: teal jacket + cap, friendly */
const STAFF_O: Outfit = { jacket: "#2a7a5a", pants: "#3b3f52", boots: "#2a201a", hat: "cap", cap: "#2a7a5a", skin: "#ffe2c2" };
/** the airport doctor: white coat, grey hair, worried */
const DOCTOR_O: Outfit = { jacket: "#f0f0f0", pants: "#3b3f52", boots: "#2a201a", hat: "hair", hair: "#8a8a8a", skin: "#ffe2c2" };
/** the official who brings the residence papers: dark suit, stern */
const OFFICIAL_O: Outfit = { jacket: "#1f2a44", pants: "#1f2a44", boots: "#1a1a1a", hat: "hair", hair: "#4a3426", skin: "#ecd0b6" };
/** the Hollywood man: black suit, the $250,000 cheque in hand */
const HOLLYWOOD_O: Outfit = { jacket: "#1a1a1a", pants: "#1a1a1a", boots: "#1a1a1a", hat: "hair", hair: "#2a201a", skin: "#f5c9a0" };
/** a medic with the stretcher: white top + cap */
const MEDIC_O: Outfit = { jacket: "#f0f0f0", pants: "#2a5a7a", boots: "#2a201a", hat: "cap", cap: "#f0f0f0", skin: "#c99067" };
/** a Red Cross worker at the shelter: white top + red cap */
const REDCROSS_O: Outfit = { jacket: "#f0f0f0", pants: "#3b3f52", boots: "#2a201a", hat: "cap", cap: "#c22a2a", skin: "#ffe2c2" };
const WALKER = (v: number) => townsfolk(v);

/** Nasseri sitting on his bench — weary ("pained"), the money shot of the hook */
const nasseriSitting = (cam: CamInfo, t: number, f: number, out: Stage, x: number, z: number, old: boolean, expr: Expr, i: number) => {
  // Seated Nasseri sits at the FRONT EDGE of the bench (z + 0.45) so his torso
  // shows in front of the seat slab — at the seat centre the low camera hides
  // his whole chest behind the slab (seen in f60 still).
  out.places.push(person(cam, { i, o: old ? NASSERI_OLD_O : NASSERI_O, okey: old ? "nasseriOld" : "nasseri" }, x, 0.05, z + 0.45, { side: false, mirror: false },
    { mode: "sit", expr, blink: lidAt(t, i, [DOOR / FPS, REFUSED / FPS, LUCKILY / FPS, UNLUCKILY / FPS, DIED / FPS]), headTilt: expr === "pained" ? 0.08 : 0 }, {}));
  blob(out, x, D0, z);
};

/** travellers walking FORWARD +x along the lounge (S1b, S3a) */
const loungeCrowd = (cam: CamInfo, t: number, f: number, out: Stage, f0: number) => {
  for (let k = 0; k < 5; k++) {
    const p = travelerAt(f, k, f0), i = 4020 + k;
    const mirror = cam.right.x < 0; // walking +x: mirror when +x is camera-left
    out.places.push(person(cam, { i, o: WALKER(k + 1), okey: `lounge${k}` }, p.x, D0, p.z, { side: p.moving, mirror },
      { mode: "stand", expr: "neutral", blink: lidAt(t, i) },
      { mode: "march", phase: (t * 1.4 + k * 0.31) % 1, expr: "neutral", blink: lidAt(t, i) }));
    blob(out, p.x, D0, p.z);
  }
};

/** travellers walking FORWARD +x in Terminal 2 (S8a) */
const terminal2Crowd = (cam: CamInfo, t: number, f: number, out: Stage) => {
  for (let k = 0; k < 5; k++) {
    const p = traveler2At(f, k), i = 4120 + k;
    const mirror = cam.right.x < 0;
    out.places.push(person(cam, { i, o: WALKER(k + 2), okey: `t2${k}` }, p.x, D0, p.z, { side: p.moving, mirror },
      { mode: "stand", expr: "smile", blink: lidAt(t, i) },
      { mode: "march", phase: (t * 1.4 + k * 0.31) % 1, expr: "smile", blink: lidAt(t, i) }));
    blob(out, p.x, D0, p.z);
  }
};

/** sparkle burst when the cheque is handed over (HOLLYWOODf) — small, 18 f */
const chequeSparkleFx = (f: number, out: Stage) => {
  if (f >= HOLLYWOOD && f < HOLLYWOOD + 18) {
    const u = q((f - HOLLYWOOD) / 18, 18);
    out.fx.push({ key: `cheque${u}`, cw: 300, ch: 300, draw: (p) => fxStars(p, u), x: 0.5, y: 1.5, z: 2, w: 0.6, h: 0.6 });
  }
};

/** a soft warm burst when old Nasseri sits down again in Terminal 2 (RETURNEDf) */
const returnBurstFx = (f: number, out: Stage) => {
  if (f >= RETURNED && f < RETURNED + 20) {
    const u = q((f - RETURNED) / 20, 20);
    out.fx.push({ key: `return${u}`, cw: 300, ch: 300, draw: (p) => fxBurst(p, u), x: 0, y: 1.2, z: -96, w: 2, h: 1.2 });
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
      if (f < 90) {
        // the money shot: weary Nasseri WHOLE from frame 0, sitting on his red
        // bench, the departure board + shops behind him. S1a is the tight close-up
        // — his face is the subject. Expression is "pained" from frame 0 — this is
        // the stop-scroll frame, no flat/nervous warm-up.
        nasseriSitting(cam, t, f, out, BENCH_HOME[0], BENCH_HOME[2], false, "pained", 4000);
      } else {
        // S1b: the lounge wide — five travellers walk FORWARD, Nasseri sits on his
        // bench with his trolleys + suitcases around him
        loungeCrowd(cam, t, f, out, 90);
        nasseriSitting(cam, t, f, out, BENCH_HOME[0], BENCH_HOME[2], false, "pained", 4000);
      }
      break;
    case "setting":
      if (f < BRIEFCASE) {
        // the terminal wide: crowds walking the lounge, young Nasseri standing by
        // his suitcase near the bench, a plane outside the glass
        loungeCrowd(cam, t, f, out, 165);
        out.places.push(person(cam, { i: 4040, o: NASSERI_O, okey: "nasseri" }, -6, D0, 4, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 4040) }, {}));
        blob(out, -6, D0, 4);
      } else if (f < STOLEN) {
        // Nasseri WALKS FORWARD through the terminal with his briefcase (no
        // treadmill — feet stepping while the body travels), travellers around him
        const p = nasseriWalkAt(f), i = 4040;
        const mirror = cam.right.x < 0;
        out.places.push(person(cam, { i, o: NASSERI_O, okey: "nasseri" }, p.x, D0, p.z, { side: p.moving, mirror },
          { mode: "stand", expr: "neutral", blink: lidAt(t, i, [BRIEFCASE / FPS]) },
          { mode: "march", phase: (t * 1.6) % 1, expr: "neutral", blink: lidAt(t, i, [BRIEFCASE / FPS]) }));
        blob(out, p.x, D0, p.z);
        loungeCrowd(cam, t, f, out, 985);
      } else if (f < ARRIVED) {
        // the theft: the thief runs away +x with the briefcase, Nasseri stands
        // shocked where his briefcase was
        const p = thiefRunAt(f), i = 4041;
        const mirror = cam.right.x < 0;
        out.places.push(person(cam, { i, o: THIEF_O, okey: "thief" }, p.x, D0, p.z, { side: p.moving, mirror },
          { mode: "stand", expr: "nervous", blink: lidAt(t, i, [STOLEN / FPS]) },
          { mode: "march", phase: (t * 2.0 + 0.2) % 1, expr: "nervous", blink: lidAt(t, i, [STOLEN / FPS]) }));
        blob(out, p.x, D0, p.z);
        out.places.push(person(cam, { i: 4040, o: NASSERI_O, okey: "nasseri" }, 2, D0, 8, { side: false, mirror: false },
          { mode: "stand", expr: "shock", blink: lidAt(t, 4040, [STOLEN / FPS, LONDON / FPS]), headTilt: 0.1 }, {}));
        blob(out, 2, D0, 8);
      } else if (f < 1300) {
        // the passport desk: the officer shakes his head + points back, Nasseri
        // bows his head — no passport, no papers, no country
        out.places.push(person(cam, { i: 4042, o: OFFICER_O, okey: "officer" }, PASSPORT[0], D0, PASSPORT[2] - 1.5, { side: false, mirror: false },
          { mode: "stand", expr: "stern", blink: lidAt(t, 4042, [ARRIVED / FPS, LONDON / FPS]),
            wave: f >= LONDON - 2 ? 1 : undefined }, {}));
        blob(out, PASSPORT[0], D0, PASSPORT[2] - 1.5);
        out.places.push(person(cam, { i: 4040, o: NASSERI_O, okey: "nasseri" }, PASSPORT[0] - 1.5, D0, PASSPORT[2] + 1.5, { side: false, mirror: false },
          { mode: "stand", expr: "pained", blink: lidAt(t, 4040, [ARRIVED / FPS]), headTilt: 0.12 }, {}));
        blob(out, PASSPORT[0] - 1.5, D0, PASSPORT[2] + 1.5);
      } else {
        // his first night: Nasseri sits on the red bench, alone, the terminal
        // quiet around him
        nasseriSitting(cam, t, f, out, BENCH_HOME[0], BENCH_HOME[2], false, "pained", 4000);
        loungeCrowd(cam, t, f, out, 1300);
      }
      break;
    case "action":
      if (f < MCDONALDS) {
        // the bench home: Nasseri sits with his trolleys + suitcases + the growing
        // stack of letters, travellers walking past
        nasseriSitting(cam, t, f, out, BENCH_HOME[0], BENCH_HOME[2], false, "pained", 4000);
        loungeCrowd(cam, t, f, out, ACTION);
      } else if (f < ALFRED) {
        // the McDonald's counter: Nasseri sits with his tray, a staff worker
        // behind the counter smiles at him
        out.places.push(person(cam, { i: 4040, o: NASSERI_O, okey: "nasseri" }, MCD[0] + 1.5, 0.05, MCD[2] + 2, { side: false, mirror: false },
          { mode: "sit", expr: "neutral", blink: lidAt(t, 4040, [MCDONALDS / FPS, DIARY / FPS]) }, {}));
        blob(out, MCD[0] + 1.5, 0.05, MCD[2] + 2);
        out.places.push(person(cam, { i: 4043, o: STAFF_O, okey: "mcdstaff" }, MCD[0], D0, MCD[2] - 1, { side: false, mirror: false },
          { mode: "stand", expr: "smile", blink: lidAt(t, 4043) }, {}));
        blob(out, MCD[0], D0, MCD[2] - 1);
      } else {
        // Sir Alfred: the staff worker + the doctor greet him at his bench, four
        // travellers stop to say hello on their layovers
        nasseriSitting(cam, t, f, out, BENCH_HOME[0], BENCH_HOME[2], false, "smile_closed", 4000);
        out.places.push(person(cam, { i: 4043, o: STAFF_O, okey: "staff" }, -2, D0, 4, { side: false, mirror: false },
          { mode: "stand", expr: "smile", blink: lidAt(t, 4043, [ALFRED / FPS]) }, {}));
        blob(out, -2, D0, 4);
        out.places.push(person(cam, { i: 4044, o: DOCTOR_O, okey: "doctor" }, 2.5, D0, 4, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 4044, [ALFRED / FPS]), headTilt: 0.06 }, {}));
        blob(out, 2.5, D0, 4);
        for (const [x, z, i] of [[-5, 7, 4045], [5, 7, 4046], [-8, 5, 4047], [8, 5, 4048]] as const) {
          out.places.push(person(cam, { i, o: WALKER(i % 4 + 1), okey: `layover${i}` }, x, D0, z, { side: false, mirror: false },
            { mode: "stand", expr: "smile", blink: lidAt(t, i, [LETTERS / FPS]) }, {}));
          blob(out, x, D0, z);
        }
      }
      break;
    case "snap":
      if (f < PAPERS) {
        // the doctor checks on him: worried, leaning over the bench — the years
        // are wearing him down. Doctor at (-1,3.5): (-2,4) sat 31° off-axis and
        // was half out of frame; (2,4) was 2.2 m from the S4a camera.
        nasseriSitting(cam, t, f, out, BENCH_HOME[0], BENCH_HOME[2], false, "pained", 4000);
        out.places.push(person(cam, { i: 4044, o: DOCTOR_O, okey: "doctor" }, -1, D0, 3.5, { side: false, mirror: false },
          { mode: "stand", expr: "nervous", blink: lidAt(t, 4044, [FOSSILISED / FPS]), headTilt: 0.1 }, {}));
        blob(out, -1, D0, 3.5);
      } else if (f < REFUSED) {
        // the papers arrive: the official stands by the bench with the documents,
        // Nasseri looks at them. Official at (2.5,4): (-2,4) sat exactly on the
        // S4b sightline and hid Nasseri behind his body.
        nasseriSitting(cam, t, f, out, BENCH_HOME[0], BENCH_HOME[2], false, "neutral", 4000);
        out.places.push(person(cam, { i: 4049, o: OFFICIAL_O, okey: "official" }, 2.5, D0, 4, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 4049, [PAPERS / FPS, BELGIUM / FPS]) }, {}));
        blob(out, 2.5, D0, 4);
      } else {
        // the refusal: Nasseri shakes his head + pushes the papers back, stern —
        // the door was open and he would not walk through it. The official stands
        // by, surprised. The close-up holds as the years pass. Official at
        // (1.3,3.5): the S4c camera pushes in frontally from (0,7), so (2.5,4)
        // sat 38° off-axis and fell out of frame entirely.
        nasseriSitting(cam, t, f, out, BENCH_HOME[0], BENCH_HOME[2], false, "stern", 4000);
        out.places.push(person(cam, { i: 4049, o: OFFICIAL_O, okey: "official" }, 1.3, D0, 3.5, { side: false, mirror: false },
          { mode: "stand", expr: "shock", blink: lidAt(t, 4049, [REFUSED / FPS]) }, {}));
        blob(out, 1.3, D0, 3.5);
      }
      break;
    case "deadpan":
      if (f < UNLUCKILY) {
        // "Luckily for Nasseri" — a small smile at last, travellers around him
        nasseriSitting(cam, t, f, out, BENCH_HOME[0], BENCH_HOME[2], false, "smile_closed", 4000);
        loungeCrowd(cam, t, f, out, DEADPAN);
      } else {
        // "Unluckily for him" — the record scratch: the same bench, his face falls
        nasseriSitting(cam, t, f, out, BENCH_HOME[0], BENCH_HOME[2], false, "pained", 4000);
        loungeCrowd(cam, t, f, out, UNLUCKILY);
      }
      break;
    case "explain":
      if (f < LETTER) {
        // high angle over the terminal: the lounge below, travellers walking,
        // Nasseri small on his bench — the sorting office
        loungeCrowd(cam, t, f, out, EXPLAIN);
        nasseriSitting(cam, t, f, out, BENCH_HOME[0], BENCH_HOME[2], false, "pained", 4000);
      } else {
        // the letter with no address: Nasseri waits on his bench behind the
        // conveyor, two travellers walk past with their suitcases
        nasseriSitting(cam, t, f, out, BENCH_HOME[0], BENCH_HOME[2], false, "pained", 4000);
        for (const [x, z, i] of [[-8, 8, 4050], [8, 8, 4051]] as const) {
          out.places.push(person(cam, { i, o: WALKER(i % 4 + 1), okey: `suit${i}` }, x, D0, z, { side: false, mirror: false },
            { mode: "stand", expr: "neutral", blink: lidAt(t, i, [LETTER / FPS]) }, {}));
          blob(out, x, D0, z);
        }
      }
      break;
    case "consequence":
      if (f < HOSPITAL) {
        // Hollywood: the suited man stands by the bench with the big cheque,
        // Nasseri sits, surprised — the money does not move him
        nasseriSitting(cam, t, f, out, BENCH_HOME[0], BENCH_HOME[2], false, "shock", 4000);
        out.places.push(person(cam, { i: 4052, o: HOLLYWOOD_O, okey: "hollywood" }, 2.5, D0, 4, { side: false, mirror: false },
          { mode: "stand", expr: "grin", blink: lidAt(t, 4052, [HOLLYWOOD / FPS, TERMINAL / FPS]) }, {}));
        blob(out, 2.5, D0, 4);
        chequeSparkleFx(f, out);
      } else if (f < 5850) {
        // the hospital: Nasseri sits up on the stretcher (bed top y=0.65), two
        // medics flank it, two workers carry the bench off. Medics at (±2.5,4.5)
        // and workers at (±1.5,1): the old spots (-2,4)/(2,4) were 3 m from the
        // S7b camera and blocked the stretcher; the workers now stand by the
        // bench they are carrying, not in the middle of nowhere.
        out.places.push(person(cam, { i: 4057, o: NASSERI_O, okey: "nasseri" }, 0, 0.6, 4, { side: false, mirror: false },
          { mode: "sit", expr: "pained", blink: lidAt(t, 4057, [HOSPITAL / FPS]) }, {}));
        blob(out, 0, 0.6, 4);
        out.places.push(person(cam, { i: 4053, o: MEDIC_O, okey: "medic1" }, -2.5, D0, 4.5, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 4053, [HOSPITAL / FPS]) }, {}));
        blob(out, -2.5, D0, 4.5);
        out.places.push(person(cam, { i: 4054, o: MEDIC_O, okey: "medic2" }, 2.5, D0, 4.5, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 4054, [HOSPITAL / FPS]) }, {}));
        blob(out, 2.5, D0, 4.5);
        out.places.push(person(cam, { i: 4055, o: STAFF_O, okey: "worker1" }, -1.5, D0, 1, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 4055, [BENCH2 / FPS]) }, {}));
        blob(out, -1.5, D0, 1);
        out.places.push(person(cam, { i: 4056, o: STAFF_O, okey: "worker2" }, 1.5, D0, 1, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 4056, [BENCH2 / FPS]) }, {}));
        blob(out, 1.5, D0, 1);
      } else {
        // the shelter: OLD Nasseri sits by the window, a Red Cross worker checks
        // on him — sixteen quiet years near the airport
        out.places.push(person(cam, { i: 4060, o: NASSERI_OLD_O, okey: "nasseriOld" }, SHELTER_BED[0] + 1.5, 0.05, SHELTER_BED[2] + 1, { side: false, mirror: false },
          { mode: "sit", expr: "pained", blink: lidAt(t, 4060) }, {}));
        blob(out, SHELTER_BED[0] + 1.5, 0.05, SHELTER_BED[2] + 1);
        out.places.push(person(cam, { i: 4061, o: REDCROSS_O, okey: "redcross" }, SHELTER_BED[0] + 3, D0, SHELTER_BED[2] + 2, { side: false, mirror: false },
          { mode: "stand", expr: "smile", blink: lidAt(t, 4061) }, {}));
        blob(out, SHELTER_BED[0] + 3, D0, SHELTER_BED[2] + 2);
      }
      break;
    case "callback":
      if (f < DIED) {
        // the old man returns: OLD Nasseri sits on his Terminal 2 bench among
        // travellers, a plane takes off behind the glass
        nasseriSitting(cam, t, f, out, BENCH2022[0], BENCH2022[2], true, "pained", 4065);
        terminal2Crowd(cam, t, f, out);
        returnBurstFx(f, out);
      } else {
        // "he died there" — OLD Nasseri sits with the flowers beside his bench,
        // travellers pass quietly, the camera glides past
        nasseriSitting(cam, t, f, out, BENCH2022[0], BENCH2022[2], true, "pained", 4065);
        terminal2Crowd(cam, t, f, out);
      }
      break;
    default: break;
  }
  void DOOR; void BRIEFCASE; void STOLEN; void LONDON; void ARRIVED; void BENCH;
  void MCDONALDS; void DIARY; void ALFRED; void LETTERS; void FOSSILISED; void PAPERS;
  void BELGIUM; void REFUSED; void LUCKILY; void UNLUCKILY; void LETTER; void HOLLYWOOD;
  void TERMINAL; void HOSPITAL; void BENCH2; void RETURNED; void DIED; void AIRPORT;
  void BENCH_HOME; void PASSPORT; void MCD; void BOARD; void CONVEYOR; void SHELTER;
  void SHELTER_BED; void TERMINAL2; void BENCH2022;
  return out;
};
export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
