// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for Mona Lisa.
// Vincenzo Peruggia (white workman's smock + cap + moustache), Louis Béroud (painter),
// Guillaume Apollinaire, Pablo Picasso, policemen, Alfredo Geri, Giovanni Poggi, the
// judge, and the visitors / Parisians / Florence crowd / modern queue. Cards live on
// the NOINK layer so the world ink pass never outlines their quads.
// Every crowd is 4-6 people, never one lonely figure (Kondo 1 Des 2026) — except the
// deliberate solitude beats: tense Peruggia alone in the hook close-up (S1a, his face
// + the little painting are the subject) and the deadpan in his room (S5).
// KUALITAS REFERENSI — VIDEO ES PUTER: characters are BIG in frame (medium/close-up
// dominant, 60-70% of frame height) — the cameras in story.ts sit close for that; the
// cast here keeps everyone whole and readable at those distances.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, townsfolk, fxBurst, fxStars, fxShadow, fxContact,
  Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import {
  FPS, D0, SHOTS, smooth, clamp01, EARTH, MONA, PLAN, STOREROOM, HOOKS, STAIRWELL,
  SMOCK, SMOCK2, PARIS, BEROUD, WALL, GONE, COLOSSAL, APOLLINAIRE, PICASSO,
  NEWSPAPERS, TRUNK, MONTHS, LUCKILY, UNLUCKILY, RUMOUR, GERI, LIRE, POGGI,
  ARRESTED2, THOUSAND, TRIAL, SENTENCED, SEVEN, QUEUE, MYSTERY, DISAPPEARED,
  peruggiaWalkAt, peruggiaApproachAt, peruggiaStreetAt, travelerAt, parisWalkerAt,
  queueAt, MONA_WALL, STAIR, PARIS_ST, POLICE, DESK_POLICE, ROOM, TRUNK_POS, BED_POS,
  DESK_ROOM, FLORENCE, TABLE_FLORENCE, COURT, JUDGE_BENCH, MODERN, MONA_MODERN,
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

// ---------------- outfits ----------------
/** Vincenzo Peruggia, 1911: white workman's smock, worker's cap, dark moustache */
const PERUGGIA_O: Outfit = { jacket: "#f4f1ea", pants: "#3b3f52", boots: "#2a201a", hat: "cap", cap: "#8a7a5a", moustache: "#2a201a", skin: "#e8b98a" };
/** Louis Béroud, the painter: brown jacket, cap, moustache, brush in spirit */
const BEROUD_O: Outfit = { jacket: "#7a5a3a", pants: "#3b3f52", boots: "#2a201a", hat: "cap", cap: "#5a4a3a", moustache: "#4a3426", skin: "#ffe2c2" };
/** Guillaume Apollinaire, the poet: dark jacket, dark hair + moustache */
const APOLLINAIRE_O: Outfit = { jacket: "#2a2a30", pants: "#2a2a30", boots: "#1a1a1a", hat: "hair", hair: "#2a201a", moustache: "#2a201a", skin: "#ecd0b6" };
/** Pablo Picasso, young: navy jacket, dark hair + moustache */
const PICASSO_O: Outfit = { jacket: "#1f2a44", pants: "#1f2a44", boots: "#1a1a1a", hat: "hair", hair: "#1a1a1a", moustache: "#1a1a1a", skin: "#f5c9a0" };
/** a Paris policeman: navy uniform + cap, stern */
const POLICE_O: Outfit = { jacket: "#1f2a44", pants: "#1f2a44", boots: "#1a1a1a", hat: "cap", cap: "#1f2a44", skin: "#ffe2c2" };
/** Alfredo Geri, the Florentine art dealer: dark suit, grey hair + moustache */
const GERI_O: Outfit = { jacket: "#3a3a40", pants: "#3b3f52", boots: "#2a201a", hat: "hair", hair: "#8a8a8a", moustache: "#8a8a8a", skin: "#ffe2c2" };
/** Giovanni Poggi, director of the Uffizi: navy suit, white hair + moustache */
const POGGI_O: Outfit = { jacket: "#1f2a44", pants: "#1f2a44", boots: "#1a1a1a", hat: "hair", hair: "#e8e8e8", moustache: "#e8e8e8", skin: "#ecd0b6" };
/** the Florence judge: black robe, white hair, stern */
const JUDGE_O: Outfit = { jacket: "#1a1a1a", pants: "#1a1a1a", boots: "#1a1a1a", hat: "hair", hair: "#e8e8e8", skin: "#ffe2c2" };
const WALKER = (v: number) => townsfolk(v);

/** Peruggia standing / lifting by the wall — the money shot of the hook */
const peruggiaAtWall = (cam: CamInfo, t: number, f: number, out: Stage, x: number, z: number, expr: Expr, i: number, wave?: number) => {
  out.places.push(person(cam, { i, o: PERUGGIA_O, okey: "peruggia" }, x, D0, z, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, i, [EARTH / FPS, HOOKS / FPS]), wave }, {}));
  blob(out, x, D0, z);
};

/** gallery visitors walking FORWARD +x along the Salon Carré */
const galleryCrowd = (cam: CamInfo, t: number, f: number, out: Stage, f0: number) => {
  for (let k = 0; k < 5; k++) {
    const p = travelerAt(f, k, f0), i = 4200 + k;
    const mirror = cam.right.x < 0; // walking +x: mirror when +x is camera-left
    out.places.push(person(cam, { i, o: WALKER(k + 1), okey: `gallery${k}` }, p.x, D0, p.z, { side: p.moving, mirror },
      { mode: "stand", expr: "neutral", blink: lidAt(t, i) },
      { mode: "march", phase: (t * 1.4 + k * 0.31) % 1, expr: "neutral", blink: lidAt(t, i) }));
    blob(out, p.x, D0, p.z);
  }
};

/** Parisians walking FORWARD +x on the street (S3e) */
const parisCrowd = (cam: CamInfo, t: number, f: number, out: Stage, f0: number) => {
  for (let k = 0; k < 5; k++) {
    const p = parisWalkerAt(f, k, f0), i = 4220 + k;
    const mirror = cam.right.x < 0;
    out.places.push(person(cam, { i, o: WALKER(k + 2), okey: `paris${k}` }, p.x, D0, p.z, { side: p.moving, mirror },
      { mode: "stand", expr: "neutral", blink: lidAt(t, i) },
      { mode: "march", phase: (t * 1.4 + k * 0.31) % 1, expr: "neutral", blink: lidAt(t, i) }));
    blob(out, p.x, D0, p.z);
  }
};

/** visitors standing still, staring at the empty wall, some pointing (S3g, S6a) */
const stareCrowd = (cam: CamInfo, t: number, f: number, out: Stage) => {
  for (const [x, z, i, wv] of [[-5, -10, 4240, 0], [-2.5, -11, 4241, 1], [2.5, -11, 4242, 0], [5, -10, 4243, 1], [-8, -8, 4244, 0], [8, -8, 4245, 0]] as const) {
    out.places.push(person(cam, { i, o: WALKER(i % 4 + 1), okey: `stare${i}` }, x, D0, z, { side: false, mirror: false },
      { mode: "stand", expr: "shock", blink: lidAt(t, i, [GONE / FPS]), headTilt: 0.06, wave: wv ? 1 : undefined }, {}));
    blob(out, x, D0, z);
  }
};

/** the Florence crowd behind the arrest, facing the displayed painting (S7b) —
 *  nobody within 4 m of the S7b camera (5.5,-76): the old positions put a member
 *  1 m from the lens.
 *  Bearings from the S7b camera are spread >= ~5.7 deg apart (computed from the
 *  camera at (5.5,2.2,-76), look (2.5,1.3,-80.5)): the old list had two pairs
 *  on the same sightline — (-6,-84)/(-8,-85) 1.1 deg apart and (0,-84)/(-1,-85)
 *  1.3 deg apart — so two heads stacked in the f6400 still. The new list also
 *  clears the arrest group (police (1,-80) -138 deg, Peruggia (2.5,-80) -127 deg,
 *  police (4,-80) -111 deg) by >= 4.5 deg, so no crowd head hides behind theirs. */
const florenceCrowd = (cam: CamInfo, t: number, f: number, out: Stage) => {
  for (const [x, z, i] of [[-8.6, -82, 4250], [-6.6, -83, 4251], [-5.1, -84, 4252], [-2.3, -84.5, 4253], [0.85, -84.5, 4254], [3.5, -84, 4255], [4.4, -84, 4256], [5.2, -84, 4257]] as const) {
    out.places.push(person(cam, { i, o: WALKER(i % 4 + 1), okey: `flor${i}` }, x, D0, z, { side: false, mirror: false },
      { mode: "stand", expr: "shock", blink: lidAt(t, i, [THOUSAND / FPS]), headTilt: 0.05 }, {}));
    blob(out, x, D0, z);
  }
};

/** the modern queue: two lines facing the painting behind glass (S8) */
const queueCrowd = (cam: CamInfo, t: number, f: number, out: Stage) => {
  for (let k = 0; k < 8; k++) {
    const p = queueAt(k), i = 4260 + k;
    out.places.push(person(cam, { i, o: WALKER(k % 4 + 1), okey: `queue${k}` }, p.x, D0, p.z, { side: false, mirror: false },
      { mode: "stand", expr: "neutral", blink: lidAt(t, i, [QUEUE / FPS]) }, {}));
    blob(out, p.x, D0, p.z);
  }
};

/** a suspect sitting at the interrogation desk (Apollinaire / Picasso / Peruggia) */
const suspectAtDesk = (cam: CamInfo, t: number, f: number, out: Stage, o: Outfit, okey: string, expr: Expr, i: number, swaps: number[]) => {
  out.places.push(person(cam, { i, o, okey }, DESK_POLICE[0], D0, DESK_POLICE[2] - 1.5, { side: false, mirror: false },
    { mode: "sit", expr, blink: lidAt(t, i, swaps), headTilt: expr === "nervous" ? 0.08 : 0 }, {}));
  blob(out, DESK_POLICE[0], D0, DESK_POLICE[2] - 1.5);
  // policeman standing guard BEHIND the suspect's chair — visible in the S4a
  // high shot, ~6 m from the camera, never on its push-in path (the old spots
  // (+2 by the desk, then −2) both sat on or off the camera's path)
  out.places.push(person(cam, { i: 4290, o: POLICE_O, okey: "policeman" }, DESK_POLICE[0], D0, DESK_POLICE[2] - 3, { side: false, mirror: false },
    { mode: "stand", expr: "stern", blink: lidAt(t, 4290, swaps) }, {}));
  blob(out, DESK_POLICE[0], D0, DESK_POLICE[2] - 3); // far side of the desk: the old spot (+2) sat on the S4a camera's push-in path — 1.7 m away mid-shot
};

/** sparkle burst when Geri + Poggi recognise the panel (POGGIf) — small, 18 f */
const recogniseFx = (f: number, out: Stage) => {
  if (f >= POGGI && f < POGGI + 18) {
    const u = q((f - POGGI) / 18, 18);
    out.fx.push({ key: `recog${u}`, cw: 300, ch: 300, draw: (p) => fxStars(p, u), x: 0, y: 1.5, z: -80, w: 0.6, h: 0.6 });
  }
};

/** a soft warm burst when the painting returns to the Louvre wall (CALLBACK + 100f) */
const returnBurstFx = (f: number, out: Stage) => {
  if (f >= CALLBACK + 100 && f < CALLBACK + 120) {
    const u = q((f - (CALLBACK + 100)) / 20, 20);
    out.fx.push({ key: `return${u}`, cw: 300, ch: 300, draw: (p) => fxBurst(p, u), x: 0, y: 1.8, z: -152, w: 2, h: 1.2 });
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
      // the money shot: tense Peruggia WHOLE from frame 0, lifting the little
      // painting off the wall — his face is the subject. Expression is "nervous"
      // from frame 0, arm raised from "Earth" (117f) as the painting comes off.
      peruggiaAtWall(cam, t, f, out, 0.9, -14.2, f < EARTH ? "nervous" : "shock", 4100, f >= EARTH - 2 ? 1 : undefined);
      break;
    case "setting":
      if (f < 914) {
        // the gallery wide: the painting one among hundreds, visitors walking,
        // Peruggia by the wall with his glass panel
        galleryCrowd(cam, t, f, out, 165);
        out.places.push(person(cam, { i: 4101, o: PERUGGIA_O, okey: "peruggia" }, -3, D0, -13, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 4101, [MONA / FPS]) }, {}));
        blob(out, -3, D0, -13);
        for (const [x, z, i] of [[-6, -12, 4102], [6, -12, 4103]] as const) {
          out.places.push(person(cam, { i, o: WALKER(i % 4 + 1), okey: `admire${i}` }, x, D0, z, { side: false, mirror: false },
            { mode: "stand", expr: "neutral", blink: lidAt(t, i, [MONA / FPS]) }, {}));
          blob(out, x, D0, z);
        }
      } else if (f < PLAN) {
        // Peruggia WALKS FORWARD through the gallery in his smock (no treadmill
        // — feet stepping while the body travels), visitors around him
        const p = peruggiaWalkAt(f), i = 4101;
        const mirror = cam.right.x < 0;
        out.places.push(person(cam, { i, o: PERUGGIA_O, okey: "peruggia" }, p.x, D0, p.z, { side: p.moving, mirror },
          { mode: "stand", expr: "neutral", blink: lidAt(t, i, [PARIS / FPS]) },
          { mode: "march", phase: (t * 1.6) % 1, expr: "neutral", blink: lidAt(t, i, [PARIS / FPS]) }));
        blob(out, p.x, D0, p.z);
        galleryCrowd(cam, t, f, out, 914);
      } else {
        // "And he had a plan" — Peruggia close-up, a thin grin
        peruggiaAtWall(cam, t, f, out, 0, -14.2, "grin", 4101);
      }
      break;
    case "action":
      if (f < STOREROOM) {
        // the storeroom: Peruggia sits hidden in the little nook as the museum closes
        out.places.push(person(cam, { i: 4101, o: PERUGGIA_O, okey: "peruggia" }, 14, D0, -14.5, { side: false, mirror: false },
          { mode: "sit", expr: "nervous", blink: lidAt(t, 4101, [STOREROOM / FPS]) }, {}));
        blob(out, 14, D0, -14.5);
      } else if (f < HOOKS) {
        // Monday morning: Peruggia WALKS FORWARD -z toward the wall (side tracking
        // shot — the camera glides -z with him, same 7.5 m over 300 f)
        const p = peruggiaApproachAt(f), i = 4101;
        out.places.push(person(cam, { i, o: PERUGGIA_O, okey: "peruggia" }, p.x, D0, p.z, { side: p.moving, mirror: false },
          { mode: "stand", expr: "nervous", blink: lidAt(t, i, [HOOKS / FPS]) },
          { mode: "march", phase: (t * 1.6) % 1, expr: "nervous", blink: lidAt(t, i, [HOOKS / FPS]) }));
        blob(out, p.x, D0, p.z);
      } else if (f < STAIRWELL) {
        // the lift: Peruggia takes the little painting off its four hooks
        peruggiaAtWall(cam, t, f, out, 0.9, -14.2, "shock", 4101, 1);
      } else if (f < SMOCK2) {
        // the service stairwell: Peruggia strips the frame + glass (left on the
        // steps in the world), the panel in his hands
        out.places.push(person(cam, { i: 4101, o: PERUGGIA_O, okey: "peruggia" }, STAIR[0], D0, STAIR[2], { side: false, mirror: false },
          { mode: "stand", expr: "nervous", blink: lidAt(t, 4101, [STAIRWELL / FPS]), wave: 1 }, {}));
        blob(out, STAIR[0], D0, STAIR[2]);
      } else if (f < PARIS) {
        // out through the side entrance: Peruggia WALKS FORWARD +x on the Paris
        // street, the painting hidden under his smock, Parisians around him
        const p = peruggiaStreetAt(f), i = 4101;
        const mirror = cam.right.x < 0;
        out.places.push(person(cam, { i, o: PERUGGIA_O, okey: "peruggia" }, p.x, D0, p.z, { side: p.moving, mirror },
          { mode: "stand", expr: "neutral", blink: lidAt(t, i, [PARIS / FPS]) },
          { mode: "march", phase: (t * 1.8) % 1, expr: "neutral", blink: lidAt(t, i, [PARIS / FPS]) }));
        blob(out, p.x, D0, p.z);
        parisCrowd(cam, t, f, out, SMOCK2);
      } else if (f < GONE) {
        // Béroud arrives to work and finds four iron hooks and a bare patch of wall
        out.places.push(person(cam, { i: 4104, o: BEROUD_O, okey: "beroud" }, -1.5, D0, -13.5, { side: false, mirror: false },
          { mode: "stand", expr: "shock", blink: lidAt(t, 4104, [BEROUD / FPS, WALL / FPS]), headTilt: 0.1, wave: 1 }, {}));
        blob(out, -1.5, D0, -13.5);
        for (const [x, z, i] of [[-4, -12, 4105], [3, -12, 4106]] as const) {
          out.places.push(person(cam, { i, o: WALKER(i % 4 + 1), okey: `witness${i}` }, x, D0, z, { side: false, mirror: false },
            { mode: "stand", expr: "shock", blink: lidAt(t, i, [WALL / FPS]) }, {}));
          blob(out, x, D0, z);
        }
      } else {
        // the doors open again: crowds come to stare at the empty space, Béroud
        // still pointing at the four hooks
        stareCrowd(cam, t, f, out);
        out.places.push(person(cam, { i: 4104, o: BEROUD_O, okey: "beroud" }, -1.5, D0, -13.5, { side: false, mirror: false },
          { mode: "stand", expr: "shock", blink: lidAt(t, 4104, [COLOSSAL / FPS]), headTilt: 0.1, wave: 1 }, {}));
        blob(out, -1.5, D0, -13.5);
      }
      break;
    case "snap":
      if (f < APOLLINAIRE) {
        // the police had no idea: Apollinaire sits at the interrogation desk
        suspectAtDesk(cam, t, f, out, APOLLINAIRE_O, "apollinaire", "nervous", 4110, [APOLLINAIRE / FPS]);
      } else if (f < 3600) {
        // then they turned on Picasso too — same desk, same policeman
        suspectAtDesk(cam, t, f, out, PICASSO_O, "picasso", "stern", 4111, [PICASSO / FPS]);
      } else if (f < TRUNK) {
        // the real thief, right under their noses: Peruggia smiles and says he
        // only learned of the theft from the newspapers
        suspectAtDesk(cam, t, f, out, PERUGGIA_O, "peruggia", "smile_closed", 4101, [NEWSPAPERS / FPS]);
      } else {
        // the cutaway: the trunk with its false bottom, under the bed — Peruggia
        // stands by, watching
        out.places.push(person(cam, { i: 4101, o: PERUGGIA_O, okey: "peruggia" }, 57.5, D0, -40.5, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 4101, [TRUNK / FPS, MONTHS / FPS]), headTilt: 0.06 }, {}));
        blob(out, 57.5, D0, -40.5); // beside the trunk, 4.1 m from the camera at the end of the S4d push (was 2.5 m — cut off)
      }
      break;
    case "deadpan":
      if (f < UNLUCKILY) {
        // "Luckily for Peruggia, nobody ever came knocking" — a small smile at last
        out.places.push(person(cam, { i: 4101, o: PERUGGIA_O, okey: "peruggia" }, ROOM[0], D0, ROOM[2], { side: false, mirror: false },
          { mode: "stand", expr: "smile_closed", blink: lidAt(t, 4101, [LUCKILY / FPS]) }, {}));
        blob(out, ROOM[0], D0, ROOM[2]);
      } else {
        // "Unluckily for him" — the record scratch: the same room, his face falls
        out.places.push(person(cam, { i: 4101, o: PERUGGIA_O, okey: "peruggia" }, ROOM[0], D0, ROOM[2], { side: false, mirror: false },
          { mode: "stand", expr: "pained", blink: lidAt(t, 4101, [UNLUCKILY / FPS]) }, {}));
        blob(out, ROOM[0], D0, ROOM[2]);
      }
      break;
    case "explain":
      if (f < RUMOUR) {
        // high angle: the empty wall did what four hundred years of art could not
        // do — people came to look at nothing
        stareCrowd(cam, t, f, out);
        out.places.push(person(cam, { i: 4104, o: BEROUD_O, okey: "beroud" }, -1.5, D0, -13.5, { side: false, mirror: false },
          { mode: "stand", expr: "shock", blink: lidAt(t, 4104, [RUMOUR / FPS]), headTilt: 0.1, wave: 1 }, {}));
        blob(out, -1.5, D0, -13.5);
      } else {
        // the letter: Peruggia writes to Alfredo Geri at his little desk — he sits
        // IN FRONT of the desk (z -38.2), not inside it
        out.places.push(person(cam, { i: 4101, o: PERUGGIA_O, okey: "peruggia" }, DESK_ROOM[0], 0.05, DESK_ROOM[2] + 0.8, { side: false, mirror: false },
          { mode: "sit", expr: "neutral", blink: lidAt(t, 4101, [RUMOUR / FPS]), headTilt: 0.05 }, {}));
        blob(out, DESK_ROOM[0], 0.05, DESK_ROOM[2] + 0.8);
      }
      break;
    case "consequence":
      if (f < POGGI) {
        // Florence: Geri + Poggi lean over the little panel on the table, Peruggia
        // stands by — they know at once. It is her.
        out.places.push(person(cam, { i: 4120, o: GERI_O, okey: "geri" }, -1.5, D0, -78.5, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 4120, [GERI / FPS, LIRE / FPS]), headTilt: 0.08 }, {}));
        blob(out, -1.5, D0, -78.5);
        out.places.push(person(cam, { i: 4121, o: POGGI_O, okey: "poggi" }, 1.5, D0, -78.5, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 4121, [POGGI / FPS]), headTilt: 0.08 }, {}));
        blob(out, 1.5, D0, -78.5);
        out.places.push(person(cam, { i: 4101, o: PERUGGIA_O, okey: "peruggia" }, 4.5, D0, -77.5, { side: false, mirror: false },
          { mode: "stand", expr: "nervous", blink: lidAt(t, 4101, [GERI / FPS]) }, {}));
        blob(out, 4.5, D0, -77.5); // 5.9 m from the new S7a camera (was 2.1 m — giant cut-off head)
        recogniseFx(f, out);
      } else if (f < THOUSAND) {
        // the arrest: two policemen take Peruggia at (2.5,-80) as the crowd gathers
        // behind them to see the painting
        out.places.push(person(cam, { i: 4101, o: PERUGGIA_O, okey: "peruggia" }, 2.5, D0, -80, { side: false, mirror: false },
          { mode: "stand", expr: "nervous", blink: lidAt(t, 4101, [ARRESTED2 / FPS, THOUSAND / FPS]) }, {}));
        blob(out, 2.5, D0, -80);
        for (const [x, i] of [[1, 4122], [4, 4123]] as const) {
          out.places.push(person(cam, { i, o: POLICE_O, okey: `florpolice${i}` }, x, D0, -80, { side: false, mirror: false },
            { mode: "stand", expr: "stern", blink: lidAt(t, i, [ARRESTED2 / FPS]) }, {}));
          blob(out, x, D0, -80);
        }
        florenceCrowd(cam, t, f, out);
      } else if (f < TRIAL) {
        // the painting on its easel: thirty thousand people sweep past to see her —
        // the crowd flanks the easel, nobody between the camera and the panel
        for (const [x, z, i] of [[-2.5, -87.5, 4250], [2.5, -87.5, 4251], [-5, -86.5, 4252], [5, -86.5, 4253], [-7, -86, 4254], [7, -86, 4255]] as const) {
          out.places.push(person(cam, { i, o: WALKER(i % 4 + 1), okey: `easel${i}` }, x, D0, z, { side: false, mirror: false },
            { mode: "stand", expr: "shock", blink: lidAt(t, i, [THOUSAND / FPS]), headTilt: 0.05 }, {}));
          blob(out, x, D0, z);
        }
      } else {
        // the trial: the judge bangs the gavel, Peruggia stands — seven months
        out.places.push(person(cam, { i: 4125, o: JUDGE_O, okey: "judge" }, JUDGE_BENCH[0], 0.55, JUDGE_BENCH[2] - 1.5, { side: false, mirror: false },
          { mode: "sit", expr: "stern", blink: lidAt(t, 4125, [SENTENCED / FPS, SEVEN / FPS]) }, {}));
        blob(out, JUDGE_BENCH[0], 0.55, JUDGE_BENCH[2] - 1.5);
        out.places.push(person(cam, { i: 4101, o: PERUGGIA_O, okey: "peruggia" }, COURT[0], D0, COURT[2], { side: false, mirror: false },
          { mode: "stand", expr: "pained", blink: lidAt(t, 4101, [TRIAL / FPS, SENTENCED / FPS]) }, {}));
        blob(out, COURT[0], D0, COURT[2]);
        out.places.push(person(cam, { i: 4126, o: POLICE_O, okey: "courtguard" }, COURT[0] + 3, D0, COURT[2], { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 4126, [TRIAL / FPS]) }, {}));
        blob(out, COURT[0] + 3, D0, COURT[2]);
      }
      break;
    case "callback":
      // the modern Louvre: the long queue before the painting behind bulletproof
      // glass, golden hour — she never left Paris again
      queueCrowd(cam, t, f, out);
      // two more visitors by the painting — kept near the glass case, far from the
      // S8a/S8b camera paths (the old spots (8,-140) put one 6 m from the lens, cut at the knees)
      for (const [x, z, i] of [[-8, -146, 4270], [8, -146, 4271]] as const) {
        out.places.push(person(cam, { i, o: WALKER(i % 4 + 1), okey: `modern${i}` }, x, D0, z, { side: false, mirror: false },
          { mode: "stand", expr: "smile", blink: lidAt(t, i, [QUEUE / FPS, MYSTERY / FPS]) }, {}));
        blob(out, x, D0, z);
      }
      returnBurstFx(f, out);
      break;
    default: break;
  }
  void EARTH; void MONA; void PLAN; void STOREROOM; void HOOKS; void STAIRWELL;
  void SMOCK; void SMOCK2; void PARIS; void BEROUD; void WALL; void GONE;
  void COLOSSAL; void APOLLINAIRE; void PICASSO; void NEWSPAPERS; void TRUNK;
  void MONTHS; void LUCKILY; void UNLUCKILY; void RUMOUR; void GERI; void LIRE;
  void POGGI; void ARRESTED2; void THOUSAND; void TRIAL; void SENTENCED; void SEVEN;
  void QUEUE; void MYSTERY; void DISAPPEARED;
  void MONA_WALL; void STAIR; void PARIS_ST; void POLICE; void DESK_POLICE; void ROOM;
  void TRUNK_POS; void BED_POS; void DESK_ROOM; void FLORENCE; void TABLE_FLORENCE;
  void COURT; void JUDGE_BENCH; void MODERN; void MONA_MODERN;
  void ACTION; void EXPLAIN; void CALLBACK; void DEADPAN;
  return out;
};
export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
