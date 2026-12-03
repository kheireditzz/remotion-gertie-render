// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for Virginia Hall.
// Virginia Hall (young woman in a blue dress, brown hair; later the old peasant woman:
// grey hair, shawl, basket), Klaus Barbie (Gestapo black uniform), German soldiers,
// Spanish police, the Foreign Service official, the doctor, the US officer, and the
// students / café visitors / couriers / Resistance fighters / ceremony guests / CIA
// visitors. Cards live on the NOINK layer so the world ink pass never outlines their quads.
// Every crowd is 4-6 people, never one lonely figure (Kondo 1 Des 2026) — except the
// deliberate solitude beats: tense Virginia alone in the hook close-up (S1a, her face
// + the wooden leg are the subject) and the deadpan in the farmhouse (S5).
// KUALITAS REFERENSI — VIDEO ES PUTER: characters are BIG in frame (medium/close-up
// dominant, 60-70% of frame height) — the cameras in story.ts sit close for that; the
// cast here keeps everyone whole and readable at those distances.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, townsfolk, fxBurst, fxStars, fxShadow, fxContact,
  Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import {
  FPS, D0, SHOTS, smooth, clamp01, NIGHT, BALTIMORE, DIPLOMAT, WOMEN, TURKEY, SHOT,
  CUTHBERT, SOE, LYON, HECKLER, DANGEROUS, BARBIE, LIMPING, MAUZAC, TWELVE, MINUTES,
  PYRENEES, FIFTY, TROUBLE, ELIMINATED, SPANISH, TWENTY, LUCKILY, UNLUCKILY,
  MAGICIAN, SIXTY, GRANDMOTHER, BASKET, DDAY, TRAIN, BRIDGES, CAPTURED, CROSS,
  DIED, CENTER, CAUGHT, WOOD,
  virginiaClimbAt, germanMarchAt, agentsEscapeAt, courierAt, oldWomanAt, studentAt,
  ciaQueueAt, COLLEGE, OFFICE, DESK_OFFICE, FIELD, FARMHOUSE, BED_POS, LEG_TABLE,
  RADIO_TABLE, PRISON, GATE_POS, SNOW, CLIMB_START, CLIMB_END,
  CHECKPOINT, RAIL, HQ_TABLE, CEREMONY, CIA, PLAQUE,
  ACTION, EXPLAIN, CALLBACK, DEADPAN, SNAP,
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
/** Virginia Hall, young: blue dress, brown hair, reporter era */
const VIRGINIA_O: Outfit = { jacket: "#3a5a8a", pants: "#3b3f52", boots: "#2a201a", hat: "hair", hair: "#4a3020", dress: "#3a5a8a", skin: "#ffe2c2" };
/** Virginia Hall as the old peasant woman: grey hair, shawl-grey dress, basket */
const VIRGINIA_OLD_O: Outfit = { jacket: "#6a5a4a", pants: "#4a4038", boots: "#2a201a", hat: "bonnet", hair: "#c8c8c8", dress: "#6a5a4a", skin: "#ecd0b6" };
/** Klaus Barbie, Gestapo chief of Lyon: black uniform + cap, stern */
const BARBIE_O: Outfit = { jacket: "#1a1a1a", pants: "#1a1a1a", boots: "#1a1a1a", hat: "cap", cap: "#1a1a1a", skin: "#ffe2c2" };
/** a German soldier: grey-green uniform + cap */
const GERMAN_O: Outfit = { jacket: "#4a5240", pants: "#4a5240", boots: "#1a1a1a", hat: "cap", cap: "#4a5240", skin: "#ffe2c2" };
/** a Spanish policeman: dark blue uniform + cap */
const SPANISH_O: Outfit = { jacket: "#1f2a44", pants: "#1f2a44", boots: "#1a1a1a", hat: "cap", cap: "#1f2a44", skin: "#ecd0b6" };
/** the Foreign Service official: dark suit, grey hair + moustache */
const OFFICIAL_O: Outfit = { jacket: "#3a3a40", pants: "#3b3f52", boots: "#2a201a", hat: "hair", hair: "#8a8a8a", moustache: "#8a8a8a", skin: "#ffe2c2" };
/** the hospital doctor: white coat, dark hair */
const DOCTOR_O: Outfit = { jacket: "#f4f1ea", pants: "#3b3f52", boots: "#2a201a", hat: "hair", hair: "#2a201a", skin: "#ecd0b6" };
/** the US officer at the ceremony: olive uniform + cap */
const OFFICER_O: Outfit = { jacket: "#5a5a3a", pants: "#5a5a3a", boots: "#2a201a", hat: "cap", cap: "#5a5a3a", skin: "#ffe2c2" };
const WALKER = (v: number) => townsfolk(v);

/** Virginia standing / limping in the snow — the money shot of the hook */
const virginiaInSnow = (cam: CamInfo, t: number, f: number, out: Stage, x: number, z: number, expr: Expr, i: number, wave?: number) => {
  out.places.push(person(cam, { i, o: VIRGINIA_O, okey: "virginia" }, x, D0, z, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, i, [NIGHT / FPS, FIFTY / FPS]), wave }, {}));
  blob(out, x, D0, z);
};

/** students walking FORWARD +x across the college square (S2a) */
const studentCrowd = (cam: CamInfo, t: number, f: number, out: Stage, f0: number) => {
  for (let k = 0; k < 5; k++) {
    const p = studentAt(f, k, f0), i = 4200 + k;
    const mirror = cam.right.x < 0;
    out.places.push(person(cam, { i, o: WALKER(k + 1), okey: `student${k}` }, p.x, D0, p.z, { side: p.moving, mirror },
      { mode: "stand", expr: "neutral", blink: lidAt(t, i) },
      { mode: "march", phase: (t * 1.4 + k * 0.31) % 1, expr: "neutral", blink: lidAt(t, i) }));
    blob(out, p.x, D0, p.z);
  }
};

/** café visitors sitting / standing around the Lyon terrace (S3a) */
const cafeCrowd = (cam: CamInfo, t: number, f: number, out: Stage) => {
  for (const [x, z, i] of [[-6, -10, 4210], [-2.5, -11, 4211], [2.5, -11, 4212], [6, -10, 4213], [-8, -8, 4214], [8, -8, 4215]] as const) {
    out.places.push(person(cam, { i, o: WALKER(i % 4 + 1), okey: `cafe${i}` }, x, D0, z, { side: false, mirror: false },
      { mode: "stand", expr: "neutral", blink: lidAt(t, i, [LYON / FPS]) }, {}));
    blob(out, x, D0, z);
  }
};

/** Lyon couriers walking briskly FORWARD +x past the café (S3b) */
const courierCrowd = (cam: CamInfo, t: number, f: number, out: Stage, f0: number) => {
  for (let k = 0; k < 5; k++) {
    const p = courierAt(f, k, f0), i = 4220 + k;
    const mirror = cam.right.x < 0;
    out.places.push(person(cam, { i, o: WALKER(k + 2), okey: `courier${k}` }, p.x, D0, p.z, { side: p.moving, mirror },
      { mode: "stand", expr: "neutral", blink: lidAt(t, i) },
      { mode: "march", phase: (t * 1.8 + k * 0.31) % 1, expr: "neutral", blink: lidAt(t, i) }));
    blob(out, p.x, D0, p.z);
  }
};

/** the German column marching FORWARD +x on the country road (S4a) */
const germanColumn = (cam: CamInfo, t: number, f: number, out: Stage, f0: number) => {
  for (let k = 0; k < 6; k++) {
    const p = germanMarchAt(f, k, f0), i = 4230 + k;
    const mirror = cam.right.x < 0;
    out.places.push(person(cam, { i, o: GERMAN_O, okey: `german${k}` }, p.x, D0, p.z, { side: p.moving, mirror },
      { mode: "stand", expr: "stern", blink: lidAt(t, i) },
      { mode: "march", phase: (t * 1.6 + k * 0.31) % 1, expr: "stern", blink: lidAt(t, i) }));
    blob(out, p.x, D0, p.z);
  }
};

/** the 12 Mauzac agents running FORWARD +x out of the prison gate (S3e) */
const escapeCrowd = (cam: CamInfo, t: number, f: number, out: Stage) => {
  for (let k = 0; k < 12; k++) {
    const p = agentsEscapeAt(f, k), i = 4240 + k;
    const mirror = cam.right.x < 0;
    out.places.push(person(cam, { i, o: WALKER(k % 4 + 1), okey: `escape${k}` }, p.x, D0, p.z, { side: p.moving, mirror },
      { mode: "stand", expr: "shock", blink: lidAt(t, i, [TWELVE / FPS]) },
      { mode: "march", phase: (t * 2.2 + k * 0.31) % 1, expr: "shock", blink: lidAt(t, i, [TWELVE / FPS]) }));
    blob(out, p.x, D0, p.z);
  }
};

/** Resistance fighters around the HQ map table (S7a) */
const resistanceCrowd = (cam: CamInfo, t: number, f: number, out: Stage) => {
  for (const [x, z, i] of [[60.5, -41.5, 4250], [66.5, -41.5, 4251], [60.5, -43, 4252], [66.5, -43, 4253], [62, -44.5, 4254], [65, -44.5, 4255]] as const) { // QA round 2: nobody on the NEAR (north) side — the near-side fighters hid the map
    out.places.push(person(cam, { i, o: WALKER(i % 4 + 1), okey: `resist${i}` }, x, D0, z, { side: false, mirror: false },
      { mode: "stand", expr: "stern", blink: lidAt(t, i, [DDAY / FPS]), headTilt: 0.05 }, {}));
    blob(out, x, D0, z);
  }
};

/** German soldiers surrendering, hands up (S7c) */
const surrenderCrowd = (cam: CamInfo, t: number, f: number, out: Stage) => {
  for (const [x, z, i] of [[-2, 42, 4260], [2, 42, 4261], [-5, 43, 4262], [5, 43, 4263], [0, 44, 4264]] as const) {
    out.places.push(person(cam, { i, o: GERMAN_O, okey: `surr${i}` }, x, D0, z, { side: false, mirror: false },
      { mode: "stand", expr: "pained", blink: lidAt(t, i, [CAPTURED / FPS]), wave: 1 }, {}));
    blob(out, x, D0, z);
  }
};

/** the CIA centre visitors: two lines facing the plaque (S8) */
const ciaCrowd = (cam: CamInfo, t: number, f: number, out: Stage) => {
  for (let k = 0; k < 8; k++) {
    const p = ciaQueueAt(k), i = 4270 + k;
    out.places.push(person(cam, { i, o: WALKER(k % 4 + 1), okey: `cia${k}` }, p.x, D0, p.z, { side: false, mirror: false },
      { mode: "stand", expr: "neutral", blink: lidAt(t, i, [CENTER / FPS]) }, {}));
    blob(out, p.x, D0, p.z);
  }
};

/** a burst when the bridge explodes (BRIDGESf) — big, 18 f */
const blastFx = (f: number, out: Stage) => {
  if (f >= BRIDGES && f < BRIDGES + 18) {
    const u = q((f - BRIDGES) / 18, 18);
    out.fx.push({ key: `blast${u}`, cw: 300, ch: 300, draw: (p) => fxBurst(p, u), x: 0, y: 1.5, z: 44, w: 3, h: 2 });
  }
};

/** a soft warm burst when the medal is pinned (CROSSf) — small, 18 f */
const medalFx = (f: number, out: Stage) => {
  if (f >= CROSS && f < CROSS + 18) {
    const u = q((f - CROSS) / 18, 18);
    out.fx.push({ key: `medal${u}`, cw: 300, ch: 300, draw: (p) => fxStars(p, u), x: -60, y: 1.6, z: -80, w: 0.8, h: 0.8 });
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
      // the money shot: Virginia WHOLE from frame 0, limping through the snow on
      // her wooden leg — her face is the subject. Expression is "nervous" from
      // frame 0, "determined" from "night" (117f) as she climbs on.
      virginiaInSnow(cam, t, f, out, 0.45, -74.1, f < NIGHT ? "nervous" : "shock", 4100);
      break;
    case "setting":
      if (f < DIPLOMAT) {
        // the college wide: Virginia young with her books, students walking,
        // the college building behind her
        studentCrowd(cam, t, f, out, 165);
        out.places.push(person(cam, { i: 4101, o: VIRGINIA_O, okey: "virginia" }, -3, D0, -13, { side: false, mirror: false },
          { mode: "stand", expr: "grin", blink: lidAt(t, 4101, [BALTIMORE / FPS]) }, {}));
        blob(out, -3, D0, -13);
        for (const [x, z, i] of [[-6, -12, 4102], [6, -12, 4103]] as const) {
          out.places.push(person(cam, { i, o: WALKER(i % 4 + 1), okey: `admire${i}` }, x, D0, z, { side: false, mirror: false },
            { mode: "stand", expr: "neutral", blink: lidAt(t, i, [BALTIMORE / FPS]) }, {}));
          blob(out, x, D0, z);
        }
      } else if (f < TURKEY) {
        // the Foreign Service office: Virginia at the desk, the official shakes
        // his head — "No women"
        out.places.push(person(cam, { i: 4101, o: VIRGINIA_O, okey: "virginia" }, DESK_OFFICE[0], D0, DESK_OFFICE[2] - 1.5, { side: false, mirror: false },
          { mode: "sit", expr: "pained", blink: lidAt(t, 4101, [WOMEN / FPS]), headTilt: 0.06 }, {}));
        blob(out, DESK_OFFICE[0], D0, DESK_OFFICE[2] - 1.5);
        out.places.push(person(cam, { i: 4104, o: OFFICIAL_O, okey: "official" }, DESK_OFFICE[0], D0, DESK_OFFICE[2] + 1.5, { side: false, mirror: false },
          { mode: "stand", expr: "stern", blink: lidAt(t, 4104, [WOMEN / FPS]) }, {}));
        blob(out, DESK_OFFICE[0], D0, DESK_OFFICE[2] + 1.5);
      } else if (f < CUTHBERT) {
        // the Turkey field: Virginia sits clutching her leg, the shotgun fallen
        // on the ground beside her — NO blood, NO wound drawn
        out.places.push(person(cam, { i: 4101, o: VIRGINIA_O, okey: "virginia" }, 0, D0, 40, { side: false, mirror: false },
          { mode: "sit", expr: "shock", blink: lidAt(t, 4101, [SHOT / FPS]), headTilt: 0.1 }, {}));
        blob(out, 0, D0, 40);
        for (const [x, z, i] of [[-4, 42, 4105], [4, 42, 4106]] as const) {
          out.places.push(person(cam, { i, o: WALKER(i % 4 + 1), okey: `hunter${i}` }, x, D0, z, { side: false, mirror: false },
            { mode: "stand", expr: "shock", blink: lidAt(t, i, [SHOT / FPS]) }, {}));
          blob(out, x, D0, z);
        }
      } else {
        // the hospital: Virginia in bed, the doctor beside her — and the wooden
        // leg on the bedside table (the world shows it at CUTHBERTf)
        out.places.push(person(cam, { i: 4101, o: VIRGINIA_O, okey: "virginia" }, BED_POS[0], 0.35, BED_POS[2], { side: false, mirror: false },
          { mode: "sit", expr: "relief", blink: lidAt(t, 4101, [CUTHBERT / FPS]) }, {}));
        blob(out, BED_POS[0], 0.35, BED_POS[2]);
        out.places.push(person(cam, { i: 4107, o: DOCTOR_O, okey: "doctor" }, BED_POS[0] - 2, D0, BED_POS[2] + 1, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 4107, [CUTHBERT / FPS]) }, {}));
        blob(out, BED_POS[0] - 2, D0, BED_POS[2] + 1);
      }
      break;
    case "action":
      if (f < LYON) {
        // the Lyon café: Virginia as a reporter at the café terrace table, notebook in
        // hand, café visitors around her
        out.places.push(person(cam, { i: 4101, o: VIRGINIA_O, okey: "virginia" }, 0, D0, -10, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 4101, [SOE / FPS]), headTilt: 0.05 }, {}));
        blob(out, 0, D0, -10);
        cafeCrowd(cam, t, f, out);
      } else if (f < DANGEROUS) {
        // the Heckler network: couriers walk briskly past the café square,
        // Virginia watches from the terrace
        courierCrowd(cam, t, f, out, LYON);
        out.places.push(person(cam, { i: 4101, o: VIRGINIA_O, okey: "virginia" }, 0, D0, 2, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 4101, [HECKLER / FPS]) }, {}));
        blob(out, 0, D0, 2);
      } else if (f < LIMPING) {
        // Barbie's office: the Butcher of Lyon points at the wanted poster
        out.places.push(person(cam, { i: 4110, o: BARBIE_O, okey: "barbie" }, DESK_OFFICE[0], D0, DESK_OFFICE[2] - 1.5, { side: false, mirror: false },
          { mode: "stand", expr: "stern", blink: lidAt(t, 4110, [BARBIE / FPS, DANGEROUS / FPS]), wave: 1 }, {}));
        blob(out, DESK_OFFICE[0], D0, DESK_OFFICE[2] - 1.5);
        out.places.push(person(cam, { i: 4111, o: GERMAN_O, okey: "gestapo" }, DESK_OFFICE[0] + 3, D0, DESK_OFFICE[2] - 1.5, { side: false, mirror: false },
          { mode: "stand", expr: "stern", blink: lidAt(t, 4111, [BARBIE / FPS]) }, {}));
        blob(out, DESK_OFFICE[0] + 3, D0, DESK_OFFICE[2] - 1.5);
      } else if (f < MAUZAC) {
        // the square: a German soldier pastes the wanted poster on the wall,
        // Virginia walks past behind him — the most dangerous spy, unrecognised
        out.places.push(person(cam, { i: 4112, o: GERMAN_O, okey: "poster-soldier" }, -2, D0, -14, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 4112, [LIMPING / FPS]), wave: 1 }, {}));
        blob(out, -2, D0, -14);
        out.places.push(person(cam, { i: 4101, o: VIRGINIA_O, okey: "virginia" }, 3, D0, -12, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 4101, [LIMPING / FPS]) }, {}));
        blob(out, 3, D0, -12);
        for (const [x, z, i] of [[-6, -12, 4113], [6, -12, 4114]] as const) {
          out.places.push(person(cam, { i, o: WALKER(i % 4 + 1), okey: `square${i}` }, x, D0, z, { side: false, mirror: false },
            { mode: "stand", expr: "neutral", blink: lidAt(t, i, [LIMPING / FPS]) }, {}));
          blob(out, x, D0, z);
        }
      } else {
        // the Mauzac gate: twelve agents run out in twelve minutes, Virginia
        // points from a distance
        escapeCrowd(cam, t, f, out);
        out.places.push(person(cam, { i: 4101, o: VIRGINIA_O, okey: "virginia" }, 34, D0, 4, { side: false, mirror: false },
          { mode: "stand", expr: "grin", blink: lidAt(t, 4101, [TWELVE / FPS, MINUTES / FPS]), wave: 1 }, {}));
        blob(out, 34, D0, 4);
      }
      break;
    case "snap":
      if (f < PYRENEES) {
        // the net closes: a German column marches forward on the country road
        germanColumn(cam, t, f, out, SNAP);
      } else if (f < SPANISH) {
        // the climb: Virginia LIMPS FORWARD up the snowy slope (side tracking —
        // the camera glides -z with her, same 12 m over 562 f)
        const p = virginiaClimbAt(f), i = 4101;
        out.places.push(person(cam, { i, o: VIRGINIA_O, okey: "virginia" }, p.x, D0, p.z, { side: p.moving, mirror: false },
          { mode: "stand", expr: "nervous", blink: lidAt(t, i, [FIFTY / FPS, TROUBLE / FPS]) },
          { mode: "march", phase: (t * 1.1) % 1, expr: "nervous", blink: lidAt(t, i, [FIFTY / FPS, TROUBLE / FPS]) }));
        blob(out, p.x, D0, p.z);
      } else {
        // the Spanish side: two Spanish police take Virginia at the edge of the snow
        out.places.push(person(cam, { i: 4101, o: VIRGINIA_O, okey: "virginia" }, 0, D0, -86, { side: false, mirror: false },
          { mode: "stand", expr: "pained", blink: lidAt(t, 4101, [SPANISH / FPS, TWENTY / FPS]) }, {}));
        blob(out, 0, D0, -86);
        for (const [x, i] of [[-2, 4120], [2, 4121]] as const) {
          out.places.push(person(cam, { i, o: SPANISH_O, okey: `spanish${i}` }, x, D0, -86, { side: false, mirror: false },
            { mode: "stand", expr: "stern", blink: lidAt(t, i, [SPANISH / FPS]) }, {}));
          blob(out, x, D0, -86);
        }
      }
      break;
    case "deadpan":
      if (f < UNLUCKILY) {
        // "Luckily for Virginia, the Spanish let her go" — a small smile at last
        out.places.push(person(cam, { i: 4101, o: VIRGINIA_O, okey: "virginia" }, FARMHOUSE[0], D0, FARMHOUSE[2], { side: false, mirror: false },
          { mode: "stand", expr: "smile_closed", blink: lidAt(t, 4101, [LUCKILY / FPS]) }, {}));
        blob(out, FARMHOUSE[0], D0, FARMHOUSE[2]);
      } else {
        // "Unluckily for the Nazis, she came back" — the record scratch: the same
        // room, her face hardens (QA batch 3: the code said "grin" — a big smile —
        // while the comment said "hardens"; "stern" is the hardened face)
        out.places.push(person(cam, { i: 4101, o: VIRGINIA_O, okey: "virginia" }, FARMHOUSE[0], D0, FARMHOUSE[2], { side: false, mirror: false },
          { mode: "stand", expr: "stern", blink: lidAt(t, 4101, [UNLUCKILY / FPS]) }, {}));
        blob(out, FARMHOUSE[0], D0, FARMHOUSE[2]);
      }
      break;
    case "explain":
      if (f < SIXTY) {
        // the magician's trick: Virginia in the farmhouse, already half in
        // disguise — the grey shawl over her shoulders
        out.places.push(person(cam, { i: 4101, o: VIRGINIA_OLD_O, okey: "virginia-old" }, FARMHOUSE[0], D0, FARMHOUSE[2], { side: false, mirror: false },
          { mode: "stand", expr: "grin", blink: lidAt(t, 4101, [MAGICIAN / FPS]) }, {}));
        blob(out, FARMHOUSE[0], D0, FARMHOUSE[2]);
      } else {
        // the checkpoint: old Virginia HOBBLES FORWARD past the German soldiers,
        // basket on her arm — they ignore her
        const p = oldWomanAt(f), i = 4101;
        const mirror = cam.right.x < 0;
        out.places.push(person(cam, { i, o: VIRGINIA_OLD_O, okey: "virginia-old" }, p.x, D0, p.z, { side: p.moving, mirror },
          { mode: "stand", expr: "neutral", blink: lidAt(t, i, [GRANDMOTHER / FPS, BASKET / FPS]) },
          { mode: "march", phase: (t * 0.9) % 1, expr: "neutral", blink: lidAt(t, i, [GRANDMOTHER / FPS, BASKET / FPS]) }));
        blob(out, p.x, D0, p.z);
        for (const [x, z, gi] of [[-4, 38, 4130], [4, 42, 4131]] as const) {
          out.places.push(person(cam, { i: gi, o: GERMAN_O, okey: `check${gi}` }, x, D0, z, { side: false, mirror: false },
            { mode: "stand", expr: "neutral", blink: lidAt(t, gi, [BASKET / FPS]) }, {}));
          blob(out, x, D0, z);
        }
      }
      break;
    case "consequence":
      if (f < TRAIN) {
        // the HQ: Virginia commands her Resistance fighters around the map table
        out.places.push(person(cam, { i: 4101, o: VIRGINIA_O, okey: "virginia" }, HQ_TABLE[0], D0, HQ_TABLE[2] - 2.5, { side: false, mirror: false },
          { mode: "stand", expr: "stern", blink: lidAt(t, 4101, [DDAY / FPS]), wave: 1 }, {}));
        blob(out, HQ_TABLE[0], D0, HQ_TABLE[2] - 2.5);
        resistanceCrowd(cam, t, f, out);
      } else if (f < CAPTURED) {
        // the railway: the freight train tilts off the rails, the bridge explodes
        // (the world tilts the train + bursts at TRAINf/BRIDGESf)
        for (const [x, z, i] of [[-4, 46, 4140], [4, 46, 4141], [-7, 44, 4142], [7, 44, 4143]] as const) {
          out.places.push(person(cam, { i, o: WALKER(i % 4 + 1), okey: `wreck${i}` }, x, D0, z, { side: false, mirror: false },
            { mode: "stand", expr: "shock", blink: lidAt(t, i, [TRAIN / FPS, BRIDGES / FPS]) }, {}));
          blob(out, x, D0, z);
        }
        blastFx(f, out);
      } else if (f < CROSS) {
        // the field: German soldiers surrender, hands up, Resistance fighters
        // around them
        surrenderCrowd(cam, t, f, out);
        for (const [x, z, i] of [[-7, 40, 4150], [7, 40, 4151]] as const) {
          out.places.push(person(cam, { i, o: WALKER(i % 4 + 1), okey: `guard${i}` }, x, D0, z, { side: false, mirror: false },
            { mode: "stand", expr: "stern", blink: lidAt(t, i, [CAPTURED / FPS]) }, {}));
          blob(out, x, D0, z);
        }
      } else {
        // the ceremony: the US officer pins the Distinguished Service Cross on
        // Virginia's chest
        out.places.push(person(cam, { i: 4101, o: VIRGINIA_O, okey: "virginia" }, CEREMONY[0], D0, CEREMONY[2], { side: false, mirror: false },
          { mode: "stand", expr: "grin", blink: lidAt(t, 4101, [CROSS / FPS]) }, {}));
        blob(out, CEREMONY[0], D0, CEREMONY[2]);
        out.places.push(person(cam, { i: 4160, o: OFFICER_O, okey: "officer" }, CEREMONY[0] + 2, D0, CEREMONY[2], { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 4160, [CROSS / FPS]) }, {}));
        blob(out, CEREMONY[0] + 2, D0, CEREMONY[2]);
        for (const [x, z, i] of [[-64, -78, 4161], [-56, -78, 4162]] as const) {
          out.places.push(person(cam, { i, o: WALKER(i % 4 + 1), okey: `guest${i}` }, x, D0, z, { side: false, mirror: false },
            { mode: "stand", expr: "smile", blink: lidAt(t, i, [CROSS / FPS]) }, {}));
          blob(out, x, D0, z);
        }
        medalFx(f, out);
      }
      break;
    case "callback":
      // the CIA centre: the visitors before the building + the plaque, golden
      // hour — the Nazis never caught her
      ciaCrowd(cam, t, f, out);
      for (const [x, z, i] of [[-8, -146, 4278], [8, -146, 4279]] as const) {
        out.places.push(person(cam, { i, o: WALKER(i % 4 + 1), okey: `cia${i}` }, x, D0, z, { side: false, mirror: false },
          { mode: "stand", expr: "smile", blink: lidAt(t, i, [CENTER / FPS, CAUGHT / FPS]) }, {}));
        blob(out, x, D0, z);
      }
      break;
    default: break;
  }
  void NIGHT; void BALTIMORE; void DIPLOMAT; void WOMEN; void TURKEY; void SHOT;
  void CUTHBERT; void SOE; void LYON; void HECKLER; void DANGEROUS; void BARBIE;
  void LIMPING; void MAUZAC; void TWELVE; void MINUTES; void PYRENEES; void FIFTY;
  void TROUBLE; void ELIMINATED; void SPANISH; void TWENTY; void LUCKILY; void UNLUCKILY;
  void MAGICIAN; void SIXTY; void GRANDMOTHER; void BASKET; void DDAY; void TRAIN;
  void BRIDGES; void CAPTURED; void CROSS; void DIED; void CENTER; void CAUGHT; void WOOD;
  void COLLEGE; void OFFICE; void DESK_OFFICE; void FIELD; void FARMHOUSE; void BED_POS;
  void LEG_TABLE; void RADIO_TABLE; void PRISON; void GATE_POS; void SNOW; void CLIMB_START;
  void CLIMB_END; void CHECKPOINT; void RAIL; void HQ_TABLE; void CEREMONY; void CIA; void PLAQUE;
  void ACTION; void EXPLAIN; void CALLBACK; void DEADPAN;
  return out;
};
export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
