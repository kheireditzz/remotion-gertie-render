// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for Zamperini.
// Louis "Louie" Zamperini (USA singlet / USAAF olive uniform / old Louie with white
// hair), Phil Phillips (pilot), Mac McNamara (tail gunner), the Bird (Mutsuhiro
// Watanabe, Japanese corporal), Japanese soldiers + sailors (rifles), POWs in rags,
// the preacher, Louie's wife, Torrance kids, and the homecoming crowd. Cards live on
// the NOINK layer so the world ink pass never outlines their quads.
// Every crowd is 4-6 people, never one lonely figure (Kondo 1 Des 2026) — except the
// deliberate solitude beats: Louie alone on the raft at the beam, and the deadpan.
// KUALITAS REFERENSI — VIDEO ES PUTER: characters are BIG in frame (medium/close-up
// dominant, 60-70% of frame height) — the cameras in story.ts sit close for that; the
// cast here keeps everyone whole and readable at those distances.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, townsfolk, fxBurst, fxStars, fxShadow, fxContact,
  Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import {
  FPS, D0, SHOTS, smooth, clamp01, BOTH, HITLER, NAURU, LEMON, CRASH, SHARKS,
  STORM, STRAFE, DAY33, DAY47, KWAJALEIN, OFUNA_W, BIRD, BEAM, THIRTYSEVEN,
  LUCKILY, UNLUCKILY, SUNRISE, SURRENDER, GRAHAM, TORCH, UNBROKEN,
  RACE0, RACE1, louieRunAt, louieTorchAt, louieHomeAt,
  RAFT_POS, BEACH, OFUNA, OMORI, NAOETSU, HOME, STADIUM, AIRFIELD, B24_PARKED,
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
/** Louie the runner, Berlin 1936: white USA singlet, navy shorts, dark hair */
const LOUIE_RUN_O: Outfit = { jacket: "#f4f1ea", pants: "#1f2a44", boots: "#f4f1ea", hat: "hair", hair: "#4a3020", skin: "#e8b98a" };
/** Louie the airman: USAAF olive drab uniform + cap */
const LOUIE_AIR_O: Outfit = { jacket: "#5a6a3a", pants: "#4a4a3a", boots: "#2a201a", hat: "cap", cap: "#5a6a3a", skin: "#e8b98a" };
/** Louie the prisoner: ragged grey-brown shirt, bare-headed, thin */
const LOUIE_POW_O: Outfit = { jacket: "#8a7a6a", pants: "#6a5a4a", boots: "#3a3028", hat: "hair", hair: "#4a3020", skin: "#d8a878" };
/** Old Louie: white hair, dark jacket, warm smile */
const LOUIE_OLD_O: Outfit = { jacket: "#2a2a30", pants: "#3b3f52", boots: "#2a201a", hat: "hair", hair: "#e8e8e8", skin: "#e8b98a" };
/** Phil Phillips, the pilot: USAAF uniform, blond hair, cap */
const PHIL_O: Outfit = { jacket: "#5a6a3a", pants: "#4a4a3a", boots: "#2a201a", hat: "cap", cap: "#5a6a3a", hair: "#c8a860", skin: "#f5c9a0" };
/** Mac McNamara, the tail gunner: USAAF uniform + moustache */
const MAC_O: Outfit = { jacket: "#5a6a3a", pants: "#4a4a3a", boots: "#2a201a", hat: "cap", cap: "#5a6a3a", moustache: "#2a201a", skin: "#ecd0b6" };
/** The Bird (Mutsuhiro Watanabe): Japanese corporal, dark khaki, cap, stern */
const BIRD_O: Outfit = { jacket: "#3a4a2a", pants: "#3a4a2a", boots: "#1a1a1a", hat: "cap", cap: "#2a3a22", skin: "#e8c9a0" };
/** a Japanese soldier: khaki + cap + rifle */
const JPSOLDIER_O: Outfit = { jacket: "#4a5238", pants: "#4a5238", boots: "#2a201a", hat: "cap", cap: "#4a5238", rifle: true, skin: "#e8c9a0" };
/** a Japanese sailor: navy + white cap */
const JPSAILOR_O: Outfit = { jacket: "#1f2a44", pants: "#1f2a44", boots: "#1a1a1a", hat: "cap", cap: "#f4f1ea", skin: "#e8c9a0" };
/** a fellow POW: ragged shirt, thin */
const POW_O: Outfit = { jacket: "#7a6a58", pants: "#5a4a3a", boots: "#3a3028", hat: "hair", hair: "#2a201a", skin: "#d8a878" };
/** the preacher at the tent meeting: dark suit, no name on screen */
const PREACHER_O: Outfit = { jacket: "#1a1a1a", pants: "#1a1a1a", boots: "#1a1a1a", hat: "hair", hair: "#3a2a1a", skin: "#ffe2c2" };
/** the man in the stands who shakes Louie's hand: dark suit, grey hair */
const OFFICIAL_O: Outfit = { jacket: "#2a2a30", pants: "#2a2a30", boots: "#1a1a1a", hat: "hair", hair: "#8a8a8a", moustache: "#8a8a8a", skin: "#ffe2c2" };
/** Louie's wife: a 1940s dress */
const WIFE_O: Outfit = { jacket: "#7a4a6a", pants: "#3b3f52", boots: "#5a3b2a", hat: "hair", hair: "#4a3020", dress: "#7a4a6a", skin: "#ffe2c2" };
const WALKER = (v: number) => townsfolk(v);

/** Louie + Phil sitting on the raft (y 0.2 = the raft floor) — no blob: the sea
 *  has no ground for a contact shadow, and the raft carries its own shadow. */
const raftMen = (cam: CamInfo, t: number, f: number, out: Stage, withMac: boolean, exprL: Expr, exprP: Expr, waveMac?: number) => {
  const RY = 0.2, RZ = RAFT_POS[2];
  out.places.push(person(cam, { i: 5100, o: LOUIE_POW_O, okey: "louie" }, RAFT_POS[0] - 0.5, RY, RZ, { side: false, mirror: false },
    { mode: "sit", expr: exprL, blink: lidAt(t, 5100, [BOTH / FPS, STRAFE / FPS, DAY33 / FPS]), headTilt: 0.05 }, {}));
  out.places.push(person(cam, { i: 5101, o: PHIL_O, okey: "phil" }, RAFT_POS[0] + 0.5, RY, RZ + 0.3, { side: false, mirror: false },
    { mode: "sit", expr: exprP, blink: lidAt(t, 5101, [BOTH / FPS, STRAFE / FPS, DAY33 / FPS]), headTilt: 0.05 }, {}));
  if (withMac) {
    out.places.push(person(cam, { i: 5102, o: MAC_O, okey: "mac" }, RAFT_POS[0] + 2.1, RY, RZ + 0.6, { side: false, mirror: false },
      { mode: "sit", expr: "nervous", blink: lidAt(t, 5102, [SHARKS / FPS]), headTilt: 0.05, wave: waveMac }, {}));
  }
};

/** the Berlin race: Louie RUNS FORWARD +x down the track, rivals around him */
const raceCrowd = (cam: CamInfo, t: number, f: number, out: Stage) => {
  const p = louieRunAt(f), i = 5100;
  const mirror = cam.right.x < 0;
  out.places.push(person(cam, { i, o: LOUIE_RUN_O, okey: "louie" }, p.x, D0, p.z, { side: p.moving, mirror },
    { mode: "stand", expr: "grin", blink: lidAt(t, i, [HITLER / FPS]) },
    { mode: "march", phase: (t * 3.2) % 1, expr: "grin", blink: lidAt(t, i, [HITLER / FPS]), stride: 1.6 }));
  blob(out, p.x, D0, p.z);
  for (let k = 0; k < 4; k++) {
    const rx = p.x - 3 - k * 2.5, rz = (k % 2 ? 2.4 : -2.4);
    out.places.push(person(cam, { i: 5110 + k, o: WALKER(k + 1), okey: `rival${k}` }, rx, D0, rz, { side: true, mirror },
      { mode: "stand", expr: "neutral", blink: lidAt(t, 5110 + k) },
      { mode: "march", phase: (t * 3.0 + k * 0.27) % 1, expr: "neutral", blink: lidAt(t, 5110 + k), stride: 1.4 }));
    blob(out, rx, D0, rz);
  }
};

/** airfield crew by Super Man: Louie + Phil + Mac + 3 ground crew */
const airfieldCrew = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr) => {
  const spots: [number, number, Outfit, string, number][] = [
    [B24_PARKED[0] - 8, 4, LOUIE_AIR_O, "louie", 5100],
    [B24_PARKED[0] - 8, -4, PHIL_O, "phil", 5101],
    [B24_PARKED[0] - 5, 4, MAC_O, "mac", 5102],
    [B24_PARKED[0] - 2, -4, WALKER(1), "crew1", 5120],
    [B24_PARKED[0] + 1, 4, WALKER(2), "crew2", 5121],
    [B24_PARKED[0] + 4, -4, WALKER(3), "crew3", 5122],
  ];
  for (const [x, z, o, ok, i] of spots) {
    out.places.push(person(cam, { i, o, okey: ok }, x, D0, z, { side: false, mirror: false },
      { mode: "stand", expr, blink: lidAt(t, i, [NAURU / FPS, LEMON / FPS]) }, {}));
    blob(out, x, D0, z);
  }
};

/** POW roll call: 6 prisoners in rags in a line + 2 guards */
const rollCall = (cam: CamInfo, t: number, f: number, out: Stage, cx: number, cz: number, withBird: boolean) => {
  // line spacing 2.0 (10 m wide): the Naoetsu side barracks moved out to ±13 m,
  // so the full line clears them (was: outer prisoners staged INSIDE the ±8 m huts)
  for (let k = 0; k < 6; k++) {
    const x = cx - 5 + k * 2, i = 5130 + k;
    const isLouie = k === 2;
    out.places.push(person(cam, { i, o: isLouie ? LOUIE_POW_O : POW_O, okey: isLouie ? "louie" : `pow${k}` }, x, D0, cz, { side: false, mirror: false },
      { mode: "stand", expr: isLouie ? "pained" : "neutral", blink: lidAt(t, i, [BIRD / FPS, BEAM / FPS]), headTilt: isLouie ? 0.05 : 0 }, {}));
    blob(out, x, D0, cz);
  }
  // guards stand 2 m IN FRONT of the line ends (cz+2): at cz they shared x=±5
  // with the end prisoners and hid them completely (seen in the rollcall still)
  for (const [gx, i] of [[cx - 5, 5140], [cx + 5, 5141]] as const) {
    out.places.push(person(cam, { i, o: JPSOLDIER_O, okey: `guard${i}` }, gx, D0, cz + 2, { side: false, mirror: false },
      { mode: "stand", expr: "stern", blink: lidAt(t, i, [BIRD / FPS]) }, {}));
    blob(out, gx, D0, cz + 2);
  }
  if (withBird) {
    out.places.push(person(cam, { i: 5142, o: BIRD_O, okey: "bird" }, cx, D0, cz + 3, { side: false, mirror: false },
      { mode: "stand", expr: "stern", blink: lidAt(t, 5142, [BIRD / FPS, BEAM / FPS, THIRTYSEVEN / FPS]) }, {}));
    blob(out, cx, D0, cz + 3);
  }
};

/** the homecoming crowd: 6 Torrance neighbours cheering on the street */
const homeCrowd = (cam: CamInfo, t: number, f: number, out: Stage) => {
  for (const [x, z, i, wv] of [[-14, -158, 5150, 1], [-10, -164, 5151, 0], [-6, -158, 5152, 1], [2, -164, 5153, 0], [6, -158, 5154, 1], [10, -164, 5155, 0]] as const) {
    out.places.push(person(cam, { i, o: WALKER(i % 4 + 1), okey: `home${i}` }, x, D0, z, { side: false, mirror: false },
      { mode: "stand", expr: "smile", blink: lidAt(t, i, [SURRENDER / FPS]), headTilt: 0.05, wave: wv ? 1 : undefined }, {}));
    blob(out, x, D0, z);
  }
};

/** the tent meeting: the preacher on a low stage + 6 seated listeners */
const tentCrowd = (cam: CamInfo, t: number, f: number, out: Stage) => {
  out.places.push(person(cam, { i: 5160, o: PREACHER_O, okey: "preacher" }, 24, 0.1, -160, { side: false, mirror: false },
    { mode: "stand", expr: "neutral", blink: lidAt(t, 5160, [GRAHAM / FPS]), wave: 1 }, {}));
  blob(out, 24, 0.1, -160);
  for (let k = 0; k < 6; k++) {
    const x = 18 + (k % 3) * 2.5, z = -152 - Math.floor(k / 3) * 2.5, i = 5161 + k;
    out.places.push(person(cam, { i, o: k === 0 ? LOUIE_POW_O : WALKER(k % 4 + 1), okey: k === 0 ? "louie" : `tent${k}` }, x, D0, z, { side: false, mirror: false },
      { mode: "sit", expr: k === 0 ? "relief" : "neutral", blink: lidAt(t, i, [GRAHAM / FPS]) }, {}));
    blob(out, x, D0, z);
  }
};

/** kids running behind old Louie on the track (callback) */
const torchKids = (cam: CamInfo, t: number, f: number, out: Stage) => {
  const p = louieTorchAt(f);
  for (let k = 0; k < 4; k++) {
    const rx = p.x - 4 - k * 2, rz = (k % 2 ? 2.4 : -2.4), i = 5170 + k;
    const mirror = cam.right.x < 0;
    out.places.push(person(cam, { i, o: WALKER(k + 1), okey: `kid${k}` }, rx, D0, rz, { side: true, mirror },
      { mode: "stand", expr: "smile", blink: lidAt(t, i, [UNBROKEN / FPS]) },
      { mode: "march", phase: (t * 2.2 + k * 0.3) % 1, expr: "smile", blink: lidAt(t, i, [UNBROKEN / FPS]), stride: 1.2 }));
    blob(out, rx, D0, rz);
  }
};

/** the crash splash burst (CRASHf, 24 f) */
const splashFx = (f: number, out: Stage) => {
  if (f >= CRASH && f < CRASH + 24) {
    const u = q((f - CRASH) / 24, 24);
    out.fx.push({ key: `splash${u}`, cw: 300, ch: 300, draw: (p) => fxBurst(p, u), x: RAFT_POS[0] + 18, y: 2.5, z: RAFT_POS[2] + 6, w: 5, h: 4 });
  }
};

/** sparkle when Louie holds the beam for 37 minutes (THIRTYSEVENf, 18 f) */
const beamFx = (f: number, out: Stage) => {
  if (f >= THIRTYSEVEN && f < THIRTYSEVEN + 18) {
    const u = q((f - THIRTYSEVEN) / 18, 18);
    out.fx.push({ key: `beam${u}`, cw: 300, ch: 300, draw: (p) => fxStars(p, u), x: 0, y: 2.6, z: -120, w: 0.8, h: 0.8 });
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
      // the money shot: Louie + Phil on the little raft in the huge Pacific, the
      // Japanese bomber strafing overhead, sharks circling — tense from frame 0.
      raftMen(cam, t, f, out, false, f < BOTH ? "nervous" : "shock", f < BOTH ? "nervous" : "dazed");
      break;
    case "setting":
      if (f < HITLER) {
        // Berlin 1936: Louie RUNS FORWARD down the track (no treadmill — feet
        // stepping while the body travels), rivals behind him
        raceCrowd(cam, t, f, out);
      } else if (f < NAURU) {
        // the handshake in the stands: Louie + the official, crowd behind
        out.places.push(person(cam, { i: 5100, o: LOUIE_RUN_O, okey: "louie" }, 0, D0, -12, { side: false, mirror: false },
          { mode: "stand", expr: "grin", blink: lidAt(t, 5100, [HITLER / FPS]), wave: 1 }, {}));
        blob(out, 0, D0, -12);
        out.places.push(person(cam, { i: 5180, o: OFFICIAL_O, okey: "official" }, 2, D0, -12.5, { side: false, mirror: false },
          { mode: "stand", expr: "stern", blink: lidAt(t, 5180, [HITLER / FPS]), wave: 1 }, {}));
        blob(out, 2, D0, -12.5);
      } else if (f < LEMON) {
        // Funafuti: Super Man + its crew on the airfield; the Zero dives past
        airfieldCrew(cam, t, f, out, "neutral");
      } else {
        // "a lemon": Louie + Phil by the parked bomber, worried
        airfieldCrew(cam, t, f, out, "nervous");
      }
      break;
    case "action":
      if (f < CRASH + 60) {
        // the Green Hornet dives into the sea — no people in the frame, the
        // plane + the splash ARE the shot (splash fx from world.ts + fx here)
        splashFx(f, out);
      } else if (f < SHARKS) {
        // the raft, three men: Louie + Phil + Mac, exhausted, drifting
        raftMen(cam, t, f, out, true, "dazed", "dazed");
      } else if (f < STORM) {
        // sharks: Mac beats them off with his oar (arm raised, waving the oar)
        raftMen(cam, t, f, out, true, "nervous", "nervous", 1);
      } else if (f < STRAFE) {
        // the storm: the raft heels over, the men hold on
        raftMen(cam, t, f, out, true, "shock", "shock", 1);
      } else if (f < DAY33) {
        // strafed: the men duck low on the raft as the bomber passes
        raftMen(cam, t, f, out, true, "shock", "dazed");
      } else if (f < DAY47) {
        // day 33: Mac is gone — Louie + Phil bow their heads in prayer
        raftMen(cam, t, f, out, false, "pained", "pained");
      } else {
        // day 47: landfall at Kwajalein — Louie + Phil on the beach, Japanese
        // sailors waiting, rifles ready
        out.places.push(person(cam, { i: 5100, o: LOUIE_POW_O, okey: "louie" }, -82, D0, 40, { side: false, mirror: false },
          { mode: "stand", expr: "dazed", blink: lidAt(t, 5100, [DAY47 / FPS, KWAJALEIN / FPS]) }, {}));
        blob(out, -82, D0, 40);
        out.places.push(person(cam, { i: 5101, o: PHIL_O, okey: "phil" }, -80, D0, 41, { side: false, mirror: false },
          { mode: "stand", expr: "dazed", blink: lidAt(t, 5101, [DAY47 / FPS]) }, {}));
        blob(out, -80, D0, 41);
        for (const [x, z, i] of [[-76, 38, 5190], [-74, 41, 5191], [-76, 44, 5192]] as const) {
          out.places.push(person(cam, { i, o: JPSAILOR_O, okey: `sailor${i}` }, x, D0, z, { side: false, mirror: false },
            { mode: "stand", expr: "stern", blink: lidAt(t, i, [KWAJALEIN / FPS]) }, {}));
          blob(out, x, D0, z);
        }
      }
      break;
    case "snap":
      if (f < OFUNA_W) {
        // Kwajalein solitary: Louie sits alone against the barrack wall, thin
        // FIX 4 Des 2026: he sat AT the wall face (z=-56, coplanar with the
        // barrack's north face) — his billboard sliced through the wall plane
        // so the west half of his body vanished inside it (still s4a-fix2).
        // Moved 0.6 m out from the wall (z=-56.6) so the whole sprite is in
        // front of the face; he still reads as sitting against the wall.
        out.places.push(person(cam, { i: 5100, o: LOUIE_POW_O, okey: "louie" }, OFUNA[0] - 2, D0, OFUNA[2] + 3.4, { side: false, mirror: false },
          { mode: "sit", expr: "pained", blink: lidAt(t, 5100, [KWAJALEIN / FPS, OFUNA_W / FPS]), headTilt: 0.08 }, {}));
        blob(out, OFUNA[0] - 2, D0, OFUNA[2] + 3.4);
        for (const [x, i] of [[OFUNA[0] + 2, 5193], [OFUNA[0] + 5, 5194]] as const) {
          out.places.push(person(cam, { i, o: JPSOLDIER_O, okey: `guard${i}` }, x, D0, OFUNA[2] + 4, { side: false, mirror: false },
            { mode: "stand", expr: "stern", blink: lidAt(t, i, [OFUNA_W / FPS]) }, {}));
          blob(out, x, D0, OFUNA[2] + 4);
        }
      } else if (f < BIRD) {
        // Ofuna + Omori roll call: the prisoners line up, guards watching
        rollCall(cam, t, f, out, OFUNA[0], OFUNA[2], false);
      } else if (f < BEAM) {
        // Naoetsu: the Bird arrives — roll call with the Bird in front
        rollCall(cam, t, f, out, NAOETSU[0], NAOETSU[2], true);
      } else {
        // the beam: Louie holds it overhead, BOTH arms up on the beam (prop "beam"),
        // the Bird right in his face, two POWs watching — all inside the S4d frame
        out.places.push(person(cam, { i: 5100, o: LOUIE_POW_O, okey: "louie" }, 0, D0, -120, { side: false, mirror: false },
          { mode: "stand", expr: f < THIRTYSEVEN ? "pained" : "relief", blink: lidAt(t, 5100, [BEAM / FPS, THIRTYSEVEN / FPS]), prop: "beam" }, {}));
        blob(out, 0, D0, -120);
        out.places.push(person(cam, { i: 5142, o: BIRD_O, okey: "bird" }, 1.6, D0, -118.5, { side: false, mirror: false },
          { mode: "stand", expr: "stern", blink: lidAt(t, 5142, [BEAM / FPS, THIRTYSEVEN / FPS]), wave: 1 }, {}));
        blob(out, 1.6, D0, -118.5);
        for (const [x, i] of [[2.8, 5130], [-2.2, 5131], [-3.0, 5132]] as const) {
          out.places.push(person(cam, { i, o: POW_O, okey: `pow${i}` }, x, D0, -118, { side: false, mirror: false },
            { mode: "stand", expr: "shock", blink: lidAt(t, i, [BEAM / FPS]) }, {}));
          blob(out, x, D0, -118);
        }
        beamFx(f, out);
      }
      break;
    case "deadpan":
      if (f < UNLUCKILY) {
        // "Luckily for Louie, the war was almost over" — a small smile at last
        out.places.push(person(cam, { i: 5100, o: LOUIE_POW_O, okey: "louie" }, 0, D0, -116, { side: false, mirror: false },
          { mode: "stand", expr: "smile_closed", blink: lidAt(t, 5100, [LUCKILY / FPS]) }, {}));
        blob(out, 0, D0, -116);
      } else {
        // "Unluckily for him" — the record scratch: the same yard, his face falls
        out.places.push(person(cam, { i: 5100, o: LOUIE_POW_O, okey: "louie" }, 0, D0, -116, { side: false, mirror: false },
          { mode: "stand", expr: "pained", blink: lidAt(t, 5100, [UNLUCKILY / FPS]) }, {}));
        blob(out, 0, D0, -116);
        out.places.push(person(cam, { i: 5142, o: BIRD_O, okey: "bird" }, 4, D0, -114, { side: false, mirror: false },
          { mode: "stand", expr: "stern", blink: lidAt(t, 5142, [UNLUCKILY / FPS]) }, {}));
        blob(out, 4, D0, -114);
      }
      break;
    case "explain":
      if (f < SUNRISE) {
        // one more sunrise: Louie + Phil on the raft at dawn, looking east
        raftMen(cam, t, f, out, false, "relief", "relief");
      } else {
        // one more morning: the Naoetsu roll call, Louie among the prisoners
        rollCall(cam, t, f, out, NAOETSU[0], NAOETSU[2], true);
      }
      break;
    case "consequence":
      if (f < GRAHAM) {
        // homecoming: Louie WALKS FORWARD down the Torrance street, the crowd
        // cheering, his wife running to meet him
        const p = louieHomeAt(f), i = 5100;
        const mirror = cam.right.x < 0;
        out.places.push(person(cam, { i, o: LOUIE_AIR_O, okey: "louie" }, p.x, D0, p.z, { side: p.moving, mirror },
          { mode: "stand", expr: "smile", blink: lidAt(t, i, [SURRENDER / FPS]) },
          { mode: "march", phase: (t * 1.6) % 1, expr: "smile", blink: lidAt(t, i, [SURRENDER / FPS]) }));
        blob(out, p.x, D0, p.z);
        homeCrowd(cam, t, f, out);
        out.places.push(person(cam, { i: 5195, o: WIFE_O, okey: "wife" }, 12, D0, -160, { side: false, mirror: false },
          { mode: "stand", expr: "smile", blink: lidAt(t, 5195, [SURRENDER / FPS]), wave: 1 }, {}));
        blob(out, 12, D0, -160);
      } else if (f < TORCH) {
        // the tent meeting: the preacher speaks, Louie listens in the front row
        tentCrowd(cam, t, f, out);
      } else {
        // the torch: old Louie WALKS FORWARD on the track with the flame, kids
        // running behind him
        const p = louieTorchAt(f), i = 5100;
        const mirror = cam.right.x < 0;
        out.places.push(person(cam, { i, o: LOUIE_OLD_O, okey: "louie" }, p.x, D0, p.z, { side: p.moving, mirror },
          { mode: "stand", expr: "smile", blink: lidAt(t, i, [TORCH / FPS]) },
          { mode: "march", phase: (t * 1.4) % 1, expr: "smile", blink: lidAt(t, i, [TORCH / FPS]) }));
        blob(out, p.x, D0, p.z);
        torchKids(cam, t, f, out);
      }
      break;
    case "callback":
      // golden hour on the track: old Louie smiles, kids run behind him — the
      // boy with the fast finish ran the longest race of his life
      {
        const p = louieTorchAt(f), i = 5100;
        out.places.push(person(cam, { i, o: LOUIE_OLD_O, okey: "louie" }, p.x, D0, p.z, { side: false, mirror: false },
          { mode: "stand", expr: "smile_closed", blink: lidAt(t, i, [UNBROKEN / FPS]) }, {}));
        blob(out, p.x, D0, p.z);
        torchKids(cam, t, f, out);
      }
      break;
    default: break;
  }
  void BOTH; void HITLER; void NAURU; void LEMON; void CRASH; void SHARKS;
  void STORM; void STRAFE; void DAY33; void DAY47; void KWAJALEIN; void OFUNA_W;
  void BIRD; void BEAM; void THIRTYSEVEN; void LUCKILY; void UNLUCKILY;
  void SUNRISE; void SURRENDER; void GRAHAM; void TORCH; void UNBROKEN;
  void RACE0; void RACE1;
  void RAFT_POS; void BEACH; void OFUNA; void OMORI; void NAOETSU; void HOME;
  void STADIUM; void AIRFIELD; void B24_PARKED;
  void ACTION; void EXPLAIN; void CALLBACK; void DEADPAN;
  return out;
};
export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
