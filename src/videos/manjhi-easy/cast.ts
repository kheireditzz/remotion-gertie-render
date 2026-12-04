// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for Manjhi.
// Dashrath Manjhi (white kurta + white headcloth, brown skin, grey hair when old),
// his wife Falguni (warm red sari), the Gehlaur villagers, the schoolchildren,
// the goat buyer, the hammer helpers, the funeral crowd.
// Cards live on the NOINK layer so the world ink pass never outlines their quads.
// Every crowd is 6-10 people, never one lonely figure (Kondo 1 Des 2026).
// KUALITAS REFERENSI — VIDEO ES PUTER + STANDAR VISUAL REL KERETA: characters are BIG
// in frame (medium/close-up dominant, 60-70% of frame height) — the cameras in
// story.ts sit close for that; the cast here keeps everyone whole and readable at
// those distances. Wajah besar, ekspresi JELAS (gigih/kaget/sedih/senang).
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, townsfolk, KID, fxNote, fxBurst, fxStars, fxShadow, fxContact,
  Outfit, Expr, FrontOpts, SideOpts, P2, RIDE_HIP,
} from "./toon";
import { BIKE } from "./build";
import {
  FPS, D0, SHOTS, smooth, clamp01, V3,
  HOOK_END, YEAR, FIFTY, DASHRATH, FALGUNI, CARRIED, SLIPPED, FELL, HURT, GONE,
  SOLD, GOATS, CROWBAR, LAUGHED, MAD, HAMMERING, CRACK, APPEARED, YEAR1982,
  BROKE, THROUGH, WALKED, LUCKILY, UNLUCKILY, TUNNEL, SPOON, SIXTY, FIFTEEN,
  VILLAGES, FUNERAL, MOVED, SUBSCRIBE, LIKE, SHARE, BREAK,
  manjhiAt, falguniAt, crackAt, hammerAt, chipAt,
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
/** Dashrath Manjhi: white kurta + cream dhoti, white headcloth (cap), brown skin.
 *  The rig has no turban/gamchha — the white cap reads as his headcloth. */
const SKIN_IN = "#c99067";
const MANJHI_O: Outfit = { jacket: "#f4f1ea", pants: "#e8e0d0", boots: "#5a3b2a", hat: "cap", cap: "#efe8d8", hair: "#2a2018", skin: SKIN_IN };
/** old Manjhi (22 years later): grey hair, slightly greyed kurta */
const MANJHI_OLD_O: Outfit = { ...MANJHI_O, jacket: "#e8e4da", hair: "#d8d8d8" };
/** Falguni: warm red sari (dress), dark hair, brown skin */
const FALGUNI_O: Outfit = { jacket: "#c8352c", pants: "#7a2a20", boots: "#5a3b2a", hat: "hair", hair: "#1a1210", dress: "#c8352c", skin: SKIN_IN };
/** Gehlaur villagers: townsfolk variety, Indian skin tones — but NO top hats
 *  and NO bonnets (townsfolk alternates tophat/bonnet; a black top hat on a
 *  Bihar villager is wrong — QA stills 4 Des caught one at the funeral).
 *  Men wear a white headcloth (cap), women wear their hair + a dress (sari). */
const VILLAGER = (v: number): Outfit => {
  const t = townsfolk(v);
  return v % 2
    ? { ...t, skin: SKIN_IN, hat: "hair", hair: "#1a1210" }
    : { ...t, skin: SKIN_IN, hat: "cap", cap: "#efe8d8" };
};
/** schoolchildren: kid build, bright shirts */
const SCHOOLKID = (v: number): Outfit => ({ ...KID, skin: SKIN_IN, jacket: ["#f08a2c", "#3b8fc2", "#5aa83c", "#c25a7a"][v % 4], cap: ["#e2453c", "#2f6a43", "#d9a441", "#3b5b9a"][v % 4] });
/** the S9a cyclist: a Gehlaur villager — cream kurta + dhoti, saffron gamchha
 *  sash over the shoulder, white headcloth (Kondo 4 Des 2026: kostum HARUS
 *  menunjukkan profesi dalam 1 detik — baju sederhana yang benar + ikat kepala
 *  yang cocok, lengkap dengan detail, warna harmonis, bentuk utuh). */
const RIDER_O: Outfit = { jacket: "#efe4c2", pants: "#e8e0d0", boots: "#5a3b2a", hat: "cap", cap: "#efe8d8", hair: "#1a1210", skin: SKIN_IN, sash: "#e07b2a" };

/** the village mourners (S4c): 8 people in a loose group, heads bowed */
const MOURNERS: [number, number][] = [
  [-70, 0], [-68, 4], [-66, -2], [-64, 3], [-62, 0], [-69, 7], [-63, 6], [-67, -5],
];
/** the laughing villagers (S5d): 2 at the cut mouth, pointing at tiny Manjhi */
const LAUGHERS: [number, number][] = [[-22, -1.5], [-20, 1.5]]; // z=+-1.5: inside the S5d 50deg frame (was +-3, off-frame — the laughers were invisible in the render)
/** the hammer helpers (S6a): 3 villagers chipping beside old Manjhi */
const HELPERS: [number, number][] = [[4, -2.5], [6.5, 2.5], [3, 3.5]];
/** the schoolchildren (S8b): 6 kids walking the new road */
const CHILDREN: [number, number][] = [[26, -1.5], [24, 1.5], [22, -2], [20, 2], [18, -1], [16, 1.5]];
/** the funeral crowd (S9b): 10 people around the flag, heads bowed.
 *  Kept inside a 9 x 8 m box around the flag (60,-10) so the S9b camera
 *  (44,3,4) holds all 10 in its 44 deg frame — the old spread (z -4..-16)
 *  put the corner members off-frame (QA stills 4 Des 2026). */
const FUNERAL_CROWD: [number, number][] = [
  [56, -6], [58, -13], [62, -6], [64, -12], [58, -14], [63, -14], [55, -10], [65, -8], [59, -6], [61, -13],
];
/** the celebrating villagers (S10): 10 behind old Manjhi on his road */
const CELEBRANTS: [number, number][] = [
  [8, -3], [10, 3], [12, -3.5], [14, 3], [18, -3], [20, 3.5], [22, -2.5], [24, 2.5], [9, 0.5], [21, -0.5],
];
/** the goat buyer (S5a): one villager with coins */
const BUYER: [number, number] = [-54, 8];

/** Manjhi, wherever he is. Hammering: hammer prop with the strike cycle from
 *  story.ts (hammerAt). Walking: stroll mode, phase advancing with distance.
 *  Old (grey hair) from the crack on.
 *  THE RUN (S4b, f 660-750): side view (profile, running west) — a front view
 *  while translating sideways reads as a moonwalk. The walk-through (S6b) keeps
 *  the front view: the camera is ahead of him, looking back at him. */
const manjhi = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, headTilt = 0, wave = 0) => {
  const swaps = [HOOK_END / FPS, DASHRATH / FPS, GONE / FPS, SOLD / FPS, LAUGHED / FPS, CRACK / FPS, BROKE / FPS, LUCKILY / FPS, MOVED / FPS];
  const at = manjhiAt(f);
  const o = at.old ? MANJHI_OLD_O : MANJHI_O;
  const okey = at.old ? "manjhiOld" : "manjhi";
  const hammering = (f < 124) || (f >= 960 && f < 1060) || (f >= 1136 && f < BROKE);
  const running = f >= 660 && f < 750;
  const phase = at.walking ? ((f - (f >= 1310 ? 1310 : 660)) * 0.09) % 1 : 0;
  const view = running ? viewOf(cam, at.x, at.z, -1, 0) : { side: false, mirror: false };
  out.places.push(person(cam, { i: 6200, o, okey }, at.x, at.y, at.z, view,
    { mode: at.walking ? "stroll" : "stand", expr, blink: lidAt(t, 6200, swaps), headTilt, wave,
      prop: hammering ? ["hammer", hammerAt(f)] : null, phase },
    { mode: "march", phase, stride: 1.5 }));
  blob(out, at.x, at.y, at.z);
  // rock chips burst at each hammer strike (the chisel point, on the plug face)
  if (chipAt(f)) {
    out.fx.push({ key: `chips${f % 20}`, cw: 200, ch: 200, draw: (p) => fxBurst(p, 0.5, "#d8c8a8", 8, 12, 70),
      x: 7.8, y: 1.0, z: 0.5, w: 0.9, h: 0.9 });
  }
};
/** Falguni on the rocky path: walks FORWARD with her tiffin (S3b), then sits hurt
 *  after the slip (S4a). The tiffin is an Fx card at her side (the rig has no
 *  tiffin prop); after the fall it lies tipped on the path beside her. */
const falguni = (cam: CamInfo, t: number, f: number, out: Stage) => {
  const swaps = [FALGUNI / FPS, SLIPPED / FPS, FELL / FPS];
  const at = falguniAt(f);
  const expr: Expr = f >= FELL ? "dazed" : f >= SLIPPED ? "shock" : "neutral";
  const view = at.walking ? viewOf(cam, at.x, at.z, 0.6, 0.5) : { side: false, mirror: false };
  const phase = at.walking ? ((f - 460) * 2 / FPS) % 1 : 0;
  out.places.push(person(cam, { i: 6210, o: FALGUNI_O, okey: "falguni" }, at.x, at.y, at.z, view,
    { mode: at.sitting ? "sit" : at.walking ? "stroll" : "stand", expr, blink: lidAt(t, 6210, swaps),
      headTilt: at.sitting ? 0.2 : 0, phase }, { mode: "march", phase, stride: 0.9 }));
  blob(out, at.x, at.y, at.z);
  // the tiffin: stacked steel lunchbox at her side; tipped over after the fall
  const tipped = f >= FELL;
  out.fx.push({
    key: tipped ? "tiffinTipped" : "tiffin",
    cw: 120, ch: 160,
    draw: (p) => {
      // three stacked steel tiers + lid + handle
      for (let i = 0; i < 3; i++) {
        p.ell(60, 52 + i * 34, 34, 13, "#c8ccd2", 4);
        p.ell(60, 48 + i * 34, 34, 13, "#e8ecf2", 3);
      }
      p.ell(60, 46, 30, 10, "#9aa0a8", 4);
      p.stroke([[42, 40], [42, 18], [78, 18], [78, 40]], 5, "#5a5a60");
    },
    x: tipped ? at.x + 0.7 : at.x + 0.5, y: tipped ? at.y + 0.12 : at.y + 0.75, z: at.z + 0.4,
    w: 0.42, h: 0.56, rot: tipped ? 1.25 : 0,
  });
};
/** one onlooker, front-facing */
const onlooker = (cam: CamInfo, t: number, f: number, out: Stage, k: number, x: number, z: number, expr: Expr, wave = 0, headTilt = 0, o?: Outfit) => {
  const i = 6220 + k;
  out.places.push(person(cam, { i, o: o ?? VILLAGER(10 + k), okey: `vill${k}` }, x, 0, z, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, i, []), wave, headTilt }, {}));
  blob(out, x, 0, z);
};
/** the crack in the plug wall: a dark jagged card on the rock face, growing with
 *  crackAt(f). Sits just in front of the plug face (x = PLUG_X - 0.15), facing the
 *  village side (the S6a camera). DRAWN AS A CRACK, NOT A FIGURE: a many-segment
 *  zigzag main line (never a straight limb) + short thin side branches, stroke
 *  10/6 — the first version's 3 long straight strokes read as a stickman. */
const crackFx = (f: number, out: Stage) => {
  const c = crackAt(f);
  if (c <= 0.01 || f >= BREAK) return;
  const s = Math.round(c * 24);
  out.fx.push({
    key: `crack${s}`, cw: 300, ch: 500,
    draw: (p) => {
      // main zigzag: 10 short segments, alternating x — a crack, never a limb
      p.stroke([[150, 20], [132, 70], [162, 115], [138, 165], [168, 210], [142, 260],
                [166, 305], [140, 355], [160, 405], [146, 455], [154, 485]], 10, "#2a1a12");
      // short thin side branches (2-3 segments each, never limb-long)
      p.stroke([[138, 165], [100, 195], [78, 230]], 6, "#2a1a12");
      p.stroke([[168, 210], [208, 240], [232, 275]], 6, "#2a1a12");
      p.stroke([[142, 260], [104, 290], [88, 320]], 6, "#2a1a12");
      p.stroke([[166, 305], [204, 335], [222, 365]], 6, "#2a1a12");
      p.stroke([[140, 355], [108, 385], [96, 415]], 6, "#2a1a12");
    },
    x: 7.8, y: 6, z: 0, w: 1.2 + 2.2 * c, h: 2 + 5 * c,
  });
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
      // S1: Manjhi hammering at the rock face — grit, then a grin of defiance
      manjhi(cam, t, f, out, f >= HOOK_END ? "grin" : "stern");
      break;
    case "setting":
      // S2: the village going about its day — women at the huts, children, a
      // farmer in the field. No Manjhi: this is the world he lives in.
      MOURNERS.slice(0, 6).forEach(([x, z], k) => onlooker(cam, t, f, out, k, x, z, "neutral"));
      [[-52, 14], [-48, 18], [-56, 20]].forEach(([x, z], k) => onlooker(cam, t, f, out, 20 + k, x, z, "neutral", 0, 0, SCHOOLKID(k)));
      break;
    case "action1":
      if (f < 460) {
        // S3a: Manjhi hoeing in the field, steady work
        manjhi(cam, t, f, out, "neutral");
      } else {
        // S3b: Falguni walking the rocky path with the tiffin
        falguni(cam, t, f, out);
      }
      break;
    case "action2":
      if (f < 660) {
        // S4a: Falguni on the path — she slips (shock), then sits hurt (dazed)
        falguni(cam, t, f, out);
      } else if (f < 750) {
        // S4b: Manjhi RUNS along the mountain base, desperate
        manjhi(cam, t, f, out, "shock");
      } else {
        // S4c: the village mourns — heads bowed, Falguni is gone
        MOURNERS.forEach(([x, z], k) => onlooker(cam, t, f, out, k, x, z, "stern", 0, 0.25));
        manjhi(cam, t, f, out, "stern", 0.25);
      }
      break;
    case "action3":
      if (f < 900) {
        // S5a: the goat sale — Manjhi + the buyer; coins flash at SOLD
        manjhi(cam, t, f, out, "neutral");
        onlooker(cam, t, f, out, 50, BUYER[0], BUYER[1], "grin");
        if (f >= SOLD && f < SOLD + 24) {
          out.fx.push({ key: "coins", cw: 200, ch: 200, draw: (p) => fxBurst(p, 0.5, "#ffd24a", 10, 14, 80),
            x: -55, y: 1.2, z: 7, w: 1.0, h: 1.0 });
        }
      } else if (f < 960) {
        // S5b: the tools close-up — no people, the tools speak
      } else if (f < 1060) {
        // S5c: Manjhi hammering at the wall — Day after day. Year after year.
        manjhi(cam, t, f, out, "stern");
      } else {
        // S5d: the villagers laugh at tiny Manjhi — he keeps hammering anyway
        manjhi(cam, t, f, out, "stern");
        LAUGHERS.forEach(([x, z], k) => onlooker(cam, t, f, out, 60 + k, x, z, "laugh", 1));
      }
      break;
    case "action4":
      if (f < BROKE) {
        // S6a: the crack grows; old Manjhi + 3 helpers chipping at the last wall
        manjhi(cam, t, f, out, "stern");
        HELPERS.forEach(([x, z], k) => {
          const i = 6300 + k;
          out.places.push(person(cam, { i, o: VILLAGER(20 + k), okey: `help${k}` }, x, 0, z, { side: false, mirror: false },
            { mode: "stand", expr: "stern", blink: lidAt(t, i, [CRACK / FPS]), prop: ["hammer", hammerAt(f)] }, {}));
          blob(out, x, 0, z);
        });
        crackFx(f, out);
      } else {
        // S6b: the wall is broken — old Manjhi walks out through the open road
        manjhi(cam, t, f, out, "relief");
      }
      break;
    case "deadpan":
      // S7: Manjhi stands in the middle of his road — relief, then grief:
      // the mountain lost, but Falguni never walked this road
      manjhi(cam, t, f, out, f >= UNLUCKILY ? "stern" : "relief");
      break;
    case "explain":
      if (f < 1620) {
        // S8a: the cutaway wide — no people, the road itself is the star
      } else if (f < 1700) {
        // S8b: schoolchildren walking the new road to school
        CHILDREN.forEach(([x, z], k) => {
          const i = 6400 + k;
          const xx = x - (f - 1620) * 0.045; // they walk FORWARD down the road (-x)
          const view = viewOf(cam, xx, z, -1, 0);
          out.places.push(person(cam, { i, o: SCHOOLKID(k), okey: `kid${k}` }, xx, 0, z, view,
            { mode: "stroll", expr: "grin", blink: lidAt(t, i, []), phase: ((f - 1620) * 2 / FPS + k * 0.17) % 1 },
            { mode: "march", phase: ((f - 1620) * 2 / FPS + k * 0.17) % 1, stride: 0.8 }));
          blob(out, xx, 0, z);
        });
      } else {
        // S8c: the 55->15 km board — no people, the numbers speak
      }
      break;
    case "consequence":
      if (f < 1880) {
        // S9a: the road in use — a villager RIDES his bicycle down the new
        // road, children walk behind him (v2 fix 4 Des 2026: the v1 "push"
        // staging put a walking man 0.7 m behind the bike, so from the old
        // head-on camera he read as STANDING over it while it slid sideways
        // — Kondo: "naik sepeda bukannya dinaikin tapi malah didorong".
        // Now he SITS on the saddle, feet on the pedals, hands on the grips;
        // the crank turns with the distance travelled (walk-cycle discipline:
        // phase advances with distance, feet opposite, hip bobs at 2x).
        const bx = 8 + 22 * smooth((f - 1770) / 110); // the bicycle moves +x with him
        const i = 6500;
        const d = bx - 8; // distance travelled (m)
        const phase = (d / (2 * Math.PI * BIKE.wheel.r * BIKE.gear)) % 1; // ~1 crank rev/s at 6 m/s
        const alpha = 2 * Math.PI * phase;
        // pedal + grip positions in design units — the card is placed at the
        // saddle, so the hip (design 300, RIDE_HIP) sits exactly on it
        const CR = BIKE.crank.r / SU;
        const ccx = 300 + (BIKE.crank.x - BIKE.saddle.x) / SU;
        const ccy = RIDE_HIP + (BIKE.saddle.y - BIKE.crank.y) / SU;
        const pedN: P2 = [ccx + CR * Math.cos(alpha), ccy - CR * Math.sin(alpha)];
        const pedF: P2 = [ccx - CR * Math.cos(alpha), ccy + CR * Math.sin(alpha)];
        const grip: P2 = [300 + (BIKE.grip.x - BIKE.saddle.x) / SU, RIDE_HIP - (BIKE.grip.y - BIKE.saddle.y) / SU];
        // forced side view (the camera tracks from the front-side, so the
        // whole ride reads in 1 s) + yaw 0 (the card stays parallel to the
        // bike's plane, so rider and bike never drift apart on screen)
        const rider = person(cam, { i, o: RIDER_O, okey: "bikeRide" }, bx + BIKE.saddle.x, 0, 0.36, { side: true, mirror: false },
          { mode: "stroll", expr: "grin", blink: lidAt(t, i, []) },
          { mode: "ride", phase, pedals: [pedN, pedF], hand: grip, expr: "grin", blink: lidAt(t, i, []) });
        rider.yaw = 0;
        out.places.push(rider);
        blob(out, bx + BIKE.saddle.x, 0, 0.36);
        CHILDREN.slice(0, 3).forEach(([x, z], k) => {
          const j = 6510 + k;
          const xx = x + 6 - (f - 1770) * 0.03;
          out.places.push(person(cam, { i: j, o: SCHOOLKID(k), okey: `rkid${k}` }, xx, 0, z, { side: false, mirror: false },
            { mode: "stroll", expr: "grin", blink: lidAt(t, j, []), phase: ((f - 1770) * 2 / FPS + k * 0.2) % 1 }, {}));
          blob(out, xx, 0, z);
        });
      } else {
        // S9b: the hero's funeral — the flag, the bowed crowd, no Manjhi
        FUNERAL_CROWD.forEach(([x, z], k) => onlooker(cam, t, f, out, 70 + k, x, z, "stern", 0, 0.25));
      }
      break;
    case "callback":
      // S10: old Manjhi smiles on his road; the village celebrates behind him
      manjhi(cam, t, f, out, "grin");
      CELEBRANTS.forEach(([x, z], k) => onlooker(cam, t, f, out, 80 + k, x, z, "laugh", 1));
      break;
    default: break;
  }
  void HOOK_END; void YEAR; void FIFTY; void DASHRATH; void FALGUNI; void CARRIED;
  void SLIPPED; void HURT; void GONE; void GOATS; void CROWBAR;
  void LAUGHED; void MAD; void HAMMERING; void APPEARED; void YEAR1982;
  void BROKE; void THROUGH; void WALKED; void LUCKILY; void UNLUCKILY;
  void TUNNEL; void SPOON; void SIXTY; void FIFTEEN; void VILLAGES;
  void FUNERAL; void MOVED; void SUBSCRIBE; void LIKE; void SHARE;
  void manjhiAt; void falguniAt;
  void fxNote; void fxStars; void D0;
  return out;
};
export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
