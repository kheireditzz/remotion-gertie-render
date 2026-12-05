// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for
// Video 84 "World's Strongest Armor" (Ming dynasty China, 1977 film
// The Invincible Armour). Cheng (corrupt minister, dark robe + gold sash +
// black official hat + moustache), Chow (general, red/gold + general's helmet
// + sword), Hu Lung (dark fighter), Minister Liu (blue robe), a teenager
// (green, Iron Armor teacher), two grandchildren (brown, Iron Finger teachers),
// Ming soldiers (red jackets, dark caps, swords at the waist).
// Cards live on the NOINK layer so the world ink pass never outlines their quads.
// Every crowd is 6 people, never one lonely figure (Kondo 1 Des 2026).
// KUALITAS REFERENSI — VIDEO ES PUTER + STANDAR VISUAL REL KERETA: characters are BIG
// in frame (medium/close-up dominant, 60-70% of frame height) — the cameras in
// story.ts sit close for that; the cast here keeps everyone whole and readable at
// those distances. Wajah besar, ekspresi JELAS (sombong/kaget/tekad).
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, townsfolk, KID, fxNote, fxStars, fxShadow, fxContact,
  Outfit, Expr, FrontOpts, SideOpts, RIFLEMAN, OFFICER, mix, soldier,
} from "./toon";
import {
  FPS, D0, SHOTS, smooth, clamp01, V3,
  HOOK_END, TODAY, CTA,
  CROWD_S2, CROWD_S5, CROWD_S10, CROWD_S11, ACCUSERS,
  chengAt, chowAt, liuAt, huAt, teenAt, kidAt, marchAt, marchPhase,
  BOUNCES, BURST_FRAMES, crackAt, fallAt, dustAt, gatePulse, glintAt, staffAt,
  lungeAt, huLungeAt, gateDoorAt,
  SWORD1, ARROW, EVERY, BOUNCED, STORY, MING, FRAMED, KILLER, HU, BUT,
  MASTERED, SWORDS, SPEARS, NO_ONE, LUCKILY, TEEN, GRAND, IRON_FINGER,
  UNLUCKILY, ONLY, SPOT, SECRET, BREATH, GATE, FINAL, LAUGHED, BLOW,
  STRUCK, ONE_FINGER, ONE_SPOT, CRACKED, FELL, CLEARED, SAFE, KEYHOLE,
  WEAK, TELL, TRUST, SUBSCRIBE,
  lightAt,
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
  scale?: number; mirror?: boolean; yaw?: number; roll?: number; sy?: number; size?: [number, number, number];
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
    s += Math.round(70 + 54 * hh(i * 31 + n, 13)); // kit stickman 2.5D: blink every ±96 f (avg ~97 f), offset per character
  }
  return 0;
};

/** POSE-TO-POSE ~12 fps (kit stickman 2.5D): character POSE phases are quantized
 *  to 2.5 f steps (12 fps effective) — positions, camera, blinks and world
 *  effects stay smooth and unquantized. */
const fq = (f: number) => Math.floor(f / 2.5) * 2.5;
/** easeOutBack (kit stickman 2.5D, s=1.9): overshoots past 1 then settles — the
 *  springy end of a gesture (a point, a step, an entrance). */
const easeOutBack = (t: number, s = 1.9) => { const u = t - 1; return 1 + (s + 1) * u * u * u + s * u * u; };
const fkey = (o: object) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? q(v) : v));

type Who = { i: number; o: Outfit; okey: string };
const person = (cam: CamInfo, who: Who, x: number, y: number, z: number, view: { side: boolean; mirror: boolean }, fo: FrontOpts, so: SideOpts, scale = 1, roll = 0): Place & { tierKey: string } => {
  const d = cam.pos.distanceTo(tmp.set(x, y + 1.2, z)) / scale;
  const [w, h, k] = tier(d);
  const mirror = view.side && view.mirror, light = light2D(cam, mirror), seed = seedOf(who.i);
  const f2: FrontOpts = { ...fo, light, seed }, s2: SideOpts = { ...so, light, seed };
  const key = view.side ? `S|${who.okey}|${fkey(s2)}` : `F|${who.okey}|${fkey(f2)}`;
  // SQUASH & STRETCH (kit stickman 2.5D): the body stretches at the top of a
  // step and squashes on landing, ±3% on the walk phase; stand = 1 (no squash).
  // The walk phase is already pose-to-pose quantized by the caller, so the
  // squash steps at 12 fps too. Roll is a mesh transform (a falling body tips
  // over), NOT part of the draw key — the texture is shared across the tip-over.
  const ph = view.side ? (so.phase ?? 0) : (fo.phase ?? 0);
  const md = view.side ? so.mode : fo.mode;
  const sy = md === "march" ? 1 + 0.03 * Math.cos(4 * Math.PI * ph) : 1;
  return {
    key, x, y, z, scale, mirror, tierKey: `${w}`, sy, ...(roll ? { roll } : {}),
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
/** CHENG — corrupt minister, master of Iron Armor. Dark robe #2a2438 + gold
 *  sash/buttons, black official hat (tophat), moustache, sword at the waist.
 *  Build stout: broad, powerful, the villain who cannot be hurt. */
const CHENG_O: Outfit = { jacket: "#2a2438", pants: "#1e1a28", boots: "#14101c", hat: "tophat", moustache: "#1a1210", sash: "#c9a24e", buttons: "#c9a24e", sword: true, build: "stout" };
/** CHOW — General of Ming China. Red jacket #c8322a + gold sash/buttons,
 *  general's helmet (shako, dark with gold badge), sword at the waist. */
const CHOW_O: Outfit = { jacket: "#c8322a", pants: "#3b3f52", boots: "#1a1a20", hat: "shako", buttons: "#e8c45a", sash: "#e8c45a", sword: true };
/** HU LUNG — the fighter Chow trusted. Dark green-grey, cap, moustache, sword. */
const HU_O: Outfit = { jacket: "#3a4a3a", pants: "#2a2f3a", boots: "#1a1a20", hat: "cap", cap: "#2a2f3a", moustache: "#1a1210", sword: true };
/** MINISTER LIU — blue robe, black official hat, grey moustache. */
const LIU_O: Outfit = { jacket: "#3f6fb5", pants: "#2a2f3a", boots: "#1a1a20", hat: "tophat", moustache: "#8a8a8a" };
/** THE TEENAGER — teaches Chow the Iron Armor. Green, cap, kid build. */
const TEEN_O: Outfit = { jacket: "#4c9a37", pants: "#3b3f52", boots: "#4a3426", hat: "cap", cap: "#2f6a43", build: "kid" };
/** THE GRANDCHILDREN — teach Chow the Iron Finger. Brown robes, kid build. */
const KID_O = (k: number): Outfit => ({ jacket: k === 0 ? "#8a6a44" : "#7a5a3a", pants: "#3b3f52", boots: "#4a3426", hat: "cap", cap: "#5a4a3a", build: "kid" });
/** MING SOLDIER — red jacket, dark trousers, dark cap, sword at the waist
 *  (every third man). No rifle: Ming China fights with blades, not guns. */
const MING_SOLDIER = (v: number): Outfit => soldier(v, { jacket: "#a33327", pants: "#3b3f52", boots: "#1a1a20", rifle: false, sword: v % 3 === 0 });

/** Cheng, front-facing (the villain faces the camera). `roll` tips him over
 *  when he falls (S9, f1472-1490 — pivots at the feet, mesh transform). */
const cheng = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, z: number, roll = 0) => {
  const swaps = [STORY / FPS, MASTERED / FPS, STRUCK / FPS, CRACKED / FPS, FELL / FPS, CTA / FPS];
  out.places.push(person(cam, { i: 3100, o: CHENG_O, okey: "cheng" }, x, 0, z, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, 3100, swaps), phase: fq(f) / 66.7 + 1.11 }, {}, 1, roll));
  blob(out, x, 0, z);
};
/** Chow, front-facing. */
const chow = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, z: number, extra: Partial<FrontOpts> = {}) => {
  const swaps = [MING / FPS, KILLER / FPS, LUCKILY / FPS, UNLUCKILY / FPS, FINAL / FPS, STRUCK / FPS, SAFE / FPS, TELL / FPS, CTA / FPS];
  out.places.push(person(cam, { i: 3101, o: CHOW_O, okey: "chow" }, x, 0, z, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, 3101, swaps), phase: fq(f) / 66.7 + 2.22, ...extra }, {}));
  blob(out, x, 0, z);
};
/** Chow, side view (duel + training): faces screen-right by default;
 *  mirror=true faces screen-left. `push` = braced lunge, hand = finger target. */
const chowSide = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, z: number, mirror: boolean, so: SideOpts) => {
  out.places.push(person(cam, { i: 3101, o: CHOW_O, okey: "chowS" }, x, 0, z, { side: true, mirror },
    {}, { expr, blink: lidAt(t, 3101, []), phase: fq(f) / 66.7 + 2.22, ...so }));
  blob(out, x, 0, z);
};
/** Minister Liu, front-facing. `fallen` = mode "fall" (slumped after the stab). */
const liu = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, z: number, fallen = false) => {
  out.places.push(person(cam, { i: 3102, o: LIU_O, okey: "liu" }, x, 0, z, { side: false, mirror: false },
    { mode: fallen ? "fall" : "stand", expr, blink: lidAt(t, 3102, [KILLER / FPS]), phase: fq(f) / 66.7 + 3.33 }, {}));
  blob(out, x, 0, z);
};
/** Hu Lung, side view thrusting at Liu (push mode, hand = Liu's chest).
 *  He walks in f324-350 (march, phase from real distance), then lunges. */
const hu = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, z: number) => {
  const pose = huLungeAt(f);
  const walking = f < 350;
  out.places.push(person(cam, { i: 3103, o: HU_O, okey: "hu" }, x, 0, z, { side: true, mirror: false },
    {}, { mode: walking ? "march" : "push", expr, blink: lidAt(t, 3103, [KILLER / FPS]),
      phase: walking ? ((f - 324) * 2.3 / 26 / 0.8) % 1 : 0, pose, hand: [540, 580] }));
  blob(out, x, 0, z);
};
/** the teenager, side view facing Chow (screen-left = mirror). `so` overrides
 *  the side pose — S6a passes a push pose (both hands on the staff, hand at
 *  [328, 444] = the staff grip), so the staff is visibly HELD (v84 v2 fix:
 *  v1 used mode "stand", arms at his sides, staff floating). */
const teen = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, z: number, so: SideOpts = {}) => {
  out.places.push(person(cam, { i: 3104, o: TEEN_O, okey: "teen" }, x, 0, z, { side: true, mirror: true },
    {}, { mode: "stand", expr, blink: lidAt(t, 3104, [TEEN / FPS]), phase: fq(f) / 66.7 + 5.55, ...so }));
  blob(out, x, 0, z);
};
/** Hu Lung's DAGGER (S3b): a short blade in his right hand while he lunges
 *  at Minister Liu. v84 v2 fix: in v1 he stabbed with an EMPTY hand (f355,
 *  f370) — no weapon anywhere. The dagger's hilt sits exactly on Hu's
 *  push-mode hand (same pose lerp), the blade points at Liu's chest, and
 *  the tip lands on the torso f356-362, then pulls out as the lunge relaxes. */
const daggerFx = (f: number, out: Stage) => {
  if (f < 348 || f >= 417) return;
  const huS = huAt(f);
  const pose = huLungeAt(f);
  // Hu's push-mode hand, final canvas units -> world (not mirrored)
  const hxC = 430 + (540 - 430) * pose, hyC = 608 + (580 - 608) * pose;
  const hx = huS.x + (hxC - 300) * 0.00216, hy = 2.106 - hyC * 0.00216;
  const tx = 0.95, ty = 0.68; // Minister Liu's chest
  const dx = tx - hx, dy = ty - hy, len = Math.hypot(dx, dy) || 1;
  const ux = dx / len, uy = dy / len, L = 0.46;
  const cx = hx + (L / 2) * ux, cy = hy + (L / 2) * uy;
  out.fx.push({
    key: `dagger${Math.round(f / 2)}`, cw: 300, ch: 300,
    draw: (p) => {
      p.poly([[150, 26], [164, 60], [150, 190], [136, 60]], "#c9ccd2", 4);
      p.poly([[128, 186], [172, 186], [172, 200], [128, 200]], "#c9a24e", 3);
      p.poly([[138, 200], [162, 200], [162, 252], [138, 252]], "#5a3a22", 3);
      p.dot(150, 258, 6, "#c9a24e");
    },
    x: cx, y: cy, z: huS.z - 0.6, w: 0.6, h: 0.6, rot: Math.atan2(ux, -uy), soft: false,
  });
};
/** one grandchild, front-facing, arm raised to point at the target. */
const kid = (cam: CamInfo, t: number, f: number, out: Stage, k: number, x: number, z: number) => {
  const i = 3105 + k;
  out.places.push(person(cam, { i, o: KID_O(k), okey: `kid${k}` }, x, 0, z, { side: false, mirror: false },
    { mode: "stand", expr: "grin", blink: lidAt(t, i, [GRAND / FPS]), phase: fq(f) / 66.7 + k * 0.37, wave: 1 }, {}));
  blob(out, x, 0, z, 0.92);
};
/** one Ming soldier, front-facing. `point` = arm raised (accusation / cheer). */
const soldierChar = (cam: CamInfo, t: number, f: number, out: Stage, k: number, x: number, z: number, expr: Expr, point = false, mirror = false) => {
  const i = 3200 + k;
  out.places.push(person(cam, { i, o: MING_SOLDIER(k), okey: `sold${k}` }, x, 0, z, { side: false, mirror },
    { mode: "stand", expr, blink: lidAt(t, i, [TODAY / FPS, CTA / FPS]), phase: fq(f) / 66.7 + (k % 7) * 0.37, ...(point ? { wave: 1 } : {}) }, {}));
  blob(out, x, 0, z);
};
/** one marching soldier (S4): front view, march mode, phase from real distance. */
const marcher = (cam: CamInfo, t: number, f: number, out: Stage, k: number) => {
  const at = marchAt(k, f), i = 3300 + k;
  out.places.push(person(cam, { i, o: MING_SOLDIER(k), okey: `march${k}` }, at.x, 0, at.z, { side: false, mirror: false },
    { mode: at.mode === "walk" ? "march" : "stand", expr: "stern", blink: lidAt(t, i, []), phase: marchPhase(k, fq(f)) }, {}));
  blob(out, at.x, 0, at.z);
};

// ---------------- fx cards ----------------
/** gold-white impact spark (demo v2 standard: BIG, BRIGHT, exactly at the
 *  contact point): 16 rays + hot core + glow. 300x300 card, centre 150,150. */
const drawSpark = (p: Pen, a = 1) => {
  const c = 150;
  p.g.save();
  p.g.globalAlpha = a;
  for (let i = 0; i < 16; i++) {
    const an = (i * Math.PI * 2) / 16 + 0.2;
    const r1 = 95 + (i % 2) * 35;
    p.poly([
      [c + 14 * Math.cos(an - 0.10), c + 14 * Math.sin(an - 0.10)],
      [c + r1 * Math.cos(an), c + r1 * Math.sin(an)],
      [c + 14 * Math.cos(an + 0.10), c + 14 * Math.sin(an + 0.10)],
    ], "#ffd23a", 0);
  }
  p.ell(c, c, 55, 55, "rgba(255,170,60,0.95)", 0);
  p.ell(c, c, 26, 26, "#ffffff", 0);
  p.g.restore();
};
/** contact spark bursts: one per BOUNCES hit + the finger strike (10 f).
 *  CHEST ANCHOR (v84 v2 fix): the spark sits on the CHEST (y 0.70 — the torso
 *  centre of a 1.37 m character: head 0.89-1.37, torso 0.48-0.89). In v1 it
 *  sat at y 1.25 = FACE height, and at 1.55 m wide it covered Cheng's whole
 *  face at every bounce (f14/f44/f668/f701/f1310). Now ~40% smaller (0.95 m
 *  max) and below the chin, so the face stays visible at the hook beat. */
const burstFx = (f: number, out: Stage) => {
  for (const s of BURST_FRAMES) {
    const u = (f - s) / 10;
    if (u < 0 || u >= 1) continue;
    const ev = BOUNCES.find((b) => b.hit === s);
    const ch = chengAt(f);
    const px = ch.x, pz = ch.z;
    const sc = u < 0.25 ? 0.55 + 0.45 * (u / 0.25) : 1 - (u - 0.25) / 0.75;
    out.fx.push({
      key: `spark${s}_${Math.round(u * 8)}`, cw: 300, ch: 300,
      draw: (p) => drawSpark(p),
      x: px, y: 0.7, z: pz + 0.36, w: 0.8 * sc + 0.15, h: 0.8 * sc + 0.15, soft: true,
    });
    if (u < 0.5) {
      const ga = (0.85 * (1 - u / 0.5)).toFixed(2);
      out.fx.push({
        key: `sparkglow${s}_${Math.round(u * 8)}`, cw: 300, ch: 300,
        draw: (p) => {
          p.ell(150, 150, 110, 110, `rgba(255,170,60,${ga})`, 0, 0, 360, 0);
          p.ell(150, 150, 60, 60, `rgba(255,220,120,${ga})`, 0, 0, 360, 0);
          p.ell(150, 150, 28, 28, `rgba(255,255,255,${ga})`, 0, 0, 360, 0);
        },
        x: px, y: 0.7, z: pz + 0.36, w: 0.45, h: 0.45, soft: true,
      });
    }
    void ev;
  }
};
/** a weapon flying at Cheng's chest, hitting, sparking, rebounding.
 *  Approach: launch -> hit (flies in from the foreground); rebound: hit ->
 *  end (flies back out + tumbles + drops). Chest point = Cheng + (0, 1.25, +0.36). */
const drawWeapon = (p: Pen, kind: "sword" | "arrow" | "spear" | "fist") => {
  if (kind === "sword") {
    // Ming dao: curved steel blade + brass guard + dark grip, diagonal
    p.poly([[150, 30], [168, 52], [150, 250], [132, 250], [128, 60]], "#c9ccd2", 4);
    p.poly([[128, 52], [172, 52], [172, 66], [128, 66]], "#c9a24e", 3);
    p.poly([[136, 250], [164, 250], [164, 282], [136, 282]], "#5a3a22", 3);
    p.dot(150, 288, 5, "#c9a24e");
  } else if (kind === "arrow") {
    p.poly([[150, 20], [164, 52], [150, 66], [136, 52]], "#8d949c", 3);
    p.line([[150, 52], [150, 250]], "#8a6a44", 6);
    p.poly([[150, 250], [132, 282], [150, 270], [168, 282]], "#e8e0d0", 3);
  } else if (kind === "spear") {
    p.poly([[150, 16], [166, 56], [150, 78], [134, 56]], "#c9ccd2", 4);
    p.line([[150, 70], [150, 268]], "#7a4a2a", 8);
    p.line([[150, 268], [150, 288]], "#5a3a22", 8);
  } else {
    // fist + motion lines: a punch, not a held weapon
    p.ell(150, 150, 52, 46, "#f5c9a0", 6);
    p.line([[60, 110], [96, 128]], "#241726", 5);
    p.line([[60, 150], [92, 150]], "#241726", 5);
    p.line([[60, 190], [96, 172]], "#241726", 5);
    p.ell(150, 132, 18, 12, "#e8b088", 3);
  }
};
const bounceFx = (f: number, out: Stage) => {
  const ch = chengAt(f);
  const chest: [number, number, number] = [ch.x, 0.7, ch.z + 0.36]; // v84 v2: chest centre (v1: 1.25 = face height)
  for (const b of BOUNCES) {
    if (f < b.launch || f >= b.end) continue;
    const cw = chowAt(f);
    // start: from the foreground, off to the side of the thrower; fists come
    // from Chow's own position (he lunges), blades from off-screen.
    const from: [number, number, number] = b.kind === "fist"
      ? [cw.x + 0.3, 0.9, cw.z + 0.6]
      : b.kind === "arrow"
        ? [ch.x + 0.2, 1.0, ch.z + 1.0] // v84 v2: near + in-frame at launch, so the f31 cut shows the arrow at once (v1: +1.6/+1.9/+2.6 = off-frame)
        : b.kind === "spear"
          ? [ch.x - 1.7, 0.95, ch.z + 2.6]
          : [ch.x - 1.6, 0.85, ch.z + 2.4];
    const back: [number, number, number] = b.kind === "fist"
      ? [cw.x + 0.3, 0.85, cw.z + 0.9]
      : b.kind === "arrow"
        ? [ch.x + 2.2, 0.8, ch.z + 3.0]
        : b.kind === "spear"
          ? [ch.x - 2.3, 0.8, ch.z + 3.0]
          : [ch.x - 2.2, 0.5, ch.z + 2.8];
    let x: number, y: number, z: number, rot: number;
    if (f < b.hit) {
      const u = smooth((f - b.launch) / Math.max(1, b.hit - b.launch));
      x = from[0] + (chest[0] - from[0]) * u;
      y = from[1] + (chest[1] - from[1]) * u;
      z = from[2] + (chest[2] - from[2]) * u;
      rot = b.kind === "fist" ? 0 : (b.kind === "arrow" ? -0.5 : 0.6);
    } else {
      const u = smooth((f - b.hit) / Math.max(1, b.end - b.hit));
      x = chest[0] + (back[0] - chest[0]) * u;
      y = chest[1] + (back[1] - chest[1]) * u - 0.25 * u * u;
      z = chest[2] + (back[2] - chest[2]) * u;
      rot = (b.kind === "fist" ? 0 : (b.kind === "arrow" ? -0.5 : 0.6)) + u * (b.kind === "sword" ? 2.2 : 1.6);
    }
    const size = b.kind === "spear" ? 0.85 : b.kind === "fist" ? 0.55 : 0.7;
    out.fx.push({
      key: `wpn${b.kind}${b.hit}_${Math.round(f / 2)}`, cw: 300, ch: 300,
      draw: (p) => drawWeapon(p, b.kind),
      x, y, z, w: size, h: size, rot, soft: false,
    });
  }
};
/** breath-gate glow: a small pulsing gold dot on the CHEST (y 0.70 — v84 v2
 *  fix: v1 put it at y 1.25 = eye height, so the dot sat in Cheng's eye).
 *  S7: the dot first appears on CHOW's chest while he raises the Iron Finger
 *  (v1: invisible in all of S7, only S8 showed it). S9: on Cheng's chest
 *  from the strike (f1353) until he falls — it fades out WITH the fall
 *  (f1472-1490) instead of floating at the old chest height over the bush
 *  (v1 artifact: gold star in the bushes, f1480-1520). */
const gateFx = (f: number, out: Stage) => {
  if (f >= 946 && f < 1092) {
    const cw = chowAt(f);
    const pulse = gatePulse(f);
    const r = 0.05 + pulse * 0.05;
    out.fx.push({
      key: `gateS7_${Math.round(pulse * 10)}`, cw: 300, ch: 300,
      draw: (p) => {
        p.ell(150, 150, 70 + pulse * 30, 70 + pulse * 30, `rgba(255,210,58,${(0.35 + pulse * 0.3).toFixed(2)})`, 0);
        p.ell(150, 150, 30, 30, "#ffd23a", 0);
        p.ell(150, 150, 13, 13, "#ffffff", 0);
      },
      x: cw.x, y: 0.7, z: cw.z + 0.37, w: 0.28 + r, h: 0.28 + r, soft: true,
    });
    return;
  }
  if (f < 1353 || f >= 1490) return;
  const ch = chengAt(f);
  const pulse = gatePulse(f);
  const r = 0.05 + pulse * 0.05;
  const fade = f >= 1472 ? 1 - smooth((f - 1472) / 18) : 1;
  if (fade <= 0.05) return;
  // follow the tipping body: the chest point swings down/east as Cheng falls
  // (v84 v2 fix #2: at f1480 the dot still sat at the OLD chest height while
  // the body had already tipped 37 deg — the floating gold star in the bush)
  const roll = -fallAt(f) * (Math.PI / 2);
  const gx = ch.x - 0.7 * Math.sin(roll), gy = 0.7 * Math.cos(roll);
  out.fx.push({
    key: `gate${Math.round(pulse * 10)}`, cw: 300, ch: 300,
    draw: (p) => {
      p.ell(150, 150, 70 + pulse * 30, 70 + pulse * 30, `rgba(255,210,58,${(0.35 + pulse * 0.3).toFixed(2)})`, 0);
      p.ell(150, 150, 30, 30, "#ffd23a", 0);
      p.ell(150, 150, 13, 13, "#ffffff", 0);
    },
    x: gx, y: gy, z: ch.z + 0.37, w: (0.28 + r) * fade, h: (0.28 + r) * fade, rot: roll, soft: true,
  });
};
/** armor crack: jagged dark lines spreading from the gate point across
 *  Cheng's chest, growing with crackAt (f1416-1461). CHEST ANCHOR (v84 v2
 *  fix): centre y 0.68, card 0.5 m, line reach capped at 0.19 m — the whole
 *  crack stays on the dark robe (torso 0.48-0.89, chin 0.89). In v1 the card
 *  sat at y 1.25 with 0.46 m reach, so the crack spread across Cheng's WHITE
 *  FACE (f1430/f1440/f1460). It also fades out WITH the fall (f1472-1490)
 *  and is gone once he is down: in v1 the card stayed floating at the old
 *  chest height and read as a spider-crack in the left bush (f1480-1520). */
const crackFx = (f: number, out: Stage) => {
  const u = crackAt(f);
  if (u <= 0) return;
  const fade = f >= 1472 ? 1 - smooth((f - 1472) / 18) : 1;
  if (fade <= 0.05 || f >= 1490) return;
  const ch = chengAt(f);
  const n = Math.max(2, Math.floor(u * 6 * fade));
  // follow the tipping body: the crack swings down/east with the chest as
  // Cheng falls (v84 v2 fix #2: at f1480 the card still sat at the OLD chest
  // height while the body had tipped 37 deg — the spider-crack in the bush)
  const roll = -fallAt(f) * (Math.PI / 2);
  const cx = ch.x - 0.68 * Math.sin(roll), cy = 0.68 * Math.cos(roll);
  out.fx.push({
    key: `crack${Math.round(u * 12)}_${Math.round(fade * 6)}`, cw: 300, ch: 300,
    draw: (p) => {
      for (let i = 0; i < n; i++) {
        const a = (i / 6) * Math.PI * 2 + 0.4;
        const len = (25 + u * 65) * (0.7 + hh(i, 5) * 0.6) * fade;
        const pts: [number, number][] = [[150, 150]];
        for (let k = 1; k <= 4; k++) {
          const rr = (len * k) / 4;
          pts.push([150 + Math.cos(a + (hh(i, k) - 0.5) * 0.5) * rr, 150 + Math.sin(a + (hh(i, k) - 0.5) * 0.5) * rr]);
        }
        p.stroke(pts, 5, "#1a1a1a");
        p.stroke(pts, 2.5, "#3a3a44");
      }
    },
    x: cx, y: cy, z: ch.z + 0.38, w: 0.5, h: 0.5, rot: roll, soft: false,
  });
};
/** armor shards breaking OFF as the crack spreads (f1416+): small steel
 *  plates tumble from Cheng's chest to the ground and stay there as debris
 *  around his feet — the crack's consequence, carried into S10's shards. */
const shardDraw = (p: Pen) => {
  p.poly([[100, 60], [150, 100], [130, 150], [70, 140], [60, 90]], "#8d949c", 4);
  p.line([[80, 90], [130, 120]], "#5a5a62", 3);
  p.dot(100, 100, 5, "#c9a24e");
};
const shardsFallFx = (f: number, out: Stage) => {
  if (f < 1416) return;
  const ch = chengAt(f);
  for (let i = 0; i < 5; i++) {
    const age = f - (1416 + i * 7);
    if (age < 0) continue;
    // drift stops at landing (age 14) — v84 v2 fix: uncapped drift slid the
    // shards off the left edge of the frame by f1460-1500
    const driftAge = Math.min(age, 14);
    const x = ch.x + (i - 2) * 0.16 + driftAge * 0.012 * (i % 2 ? 1 : -1);
    const z = ch.z + 0.45 + i * 0.08;
    if (age < 14) {
      // tumbling through the air (billboard)
      const y = Math.max(0.12, 0.68 - 0.0035 * age * age);
      out.fx.push({
        key: `fallshard${i}_${Math.round(age / 2)}`, cw: 200, ch: 200,
        draw: shardDraw, x, y, z, w: 0.3, h: 0.3, rot: age * 0.35, soft: false,
      });
    } else {
      // landed: flat on the ground (road top 0.12), stays for the rest of S9
      out.fx.push({
        key: `landshard${i}`, cw: 200, ch: 200,
        draw: shardDraw, x, y: 0.15, z, w: 0.3, h: 0.3, flat: true, rot: i * 1.1, soft: false,
      });
    }
  }
};
/** dust burst where Cheng falls (f1476-1492): brown-grey puffs, grows + fades. */
const dustFx = (f: number, out: Stage) => {
  const a = dustAt(f);
  if (a <= 0) return;
  const ch = chengAt(f);
  const u = 1 - a;
  out.fx.push({
    key: `dust${Math.round(u * 8)}`, cw: 300, ch: 300,
    draw: (p) => {
      for (let i = 0; i < 9; i++) {
        const ang = (i / 9) * Math.PI * 2 + 0.3;
        const d = 20 + u * 90 + hh(i, 3) * 30;
        const r = 18 + u * 22;
        p.ell(150 + Math.cos(ang) * d, 190 + Math.sin(ang) * d * 0.4, r, r * 0.7, `rgba(180,160,130,${(a * 0.75).toFixed(2)})`, 0);
      }
      p.ell(150, 200, 90 + u * 40, 34, `rgba(200,185,155,${(a * 0.6).toFixed(2)})`, 0);
    },
    x: ch.x - 0.4, y: 0.55, z: ch.z + 0.5, w: 1.8 + u, h: 1.1 + u * 0.6, soft: true,
  });
};
/** armor shards on the ground (S10): grey steel plates where Cheng fell.
 *  v84 v2 fix: v1 buried them at y 0.03 — BELOW the plaza slab (top 0.06)
 *  and the stone road (top 0.12) — and behind Chow (z -2..-3.9), so the
 *  floor looked clean in every S10 frame. Now they sit ON the road
 *  (y 0.15) IN FRONT of Chow (z -0.2..-1.5, toward the camera), in frame. */
const shardsFx = (f: number, out: Stage) => {
  if (f < 1531) return;
  const spots: [number, number, number, number][] = [
    [-0.8, -0.9, 0.5, 0.5], [0.6, -0.5, 0.55, 1.9], [-0.2, -0.2, 0.45, 2.6],
    [0.9, -1.3, 0.5, 1.1], [0.1, -1.5, 0.6, 3.8], [-0.9, -0.6, 0.45, 0.2],
  ];
  for (let i = 0; i < spots.length; i++) {
    const [x, z, s, rot] = spots[i];
    out.fx.push({
      key: `shard${i}`, cw: 200, ch: 200,
      draw: shardDraw,
      x, y: 0.15, z, w: s, h: s, flat: true, rot, soft: false,
    });
  }
};
/** the teenager's wooden training staff (S6a), PARENTED TO HIS HANDS.
 *  v84 v2 fix: in v1 the staff sat at a fixed spot mid-air (-0.55, 1.15),
 *  held by nobody (both arms at the teen's sides) and never touching Chow.
 *  Now the teen stands close (x -0.7) in a braced push pose, both hands on
 *  the staff at H(f), and the staff ROTATES ABOUT THE HAND: planted vertical
 *  (tip on the ground, f762-780) -> wound up high (f780-800) -> swung down
 *  so the tip lands on Chow's chest front (-1.40, 0.70) at f800-812 (with a
 *  contact spark) -> resting on Chow's shoulder (f812-854). Staff length
 *  1.3 m (the drawn line spans 260/300 of the 1.5 m card); the hand grips
 *  60% of the length from the tip; local +y maps to the tip->butt direction
 *  d via rot = phi - 90 deg. */
const STAFF_TIP: [number, number] = [-1.4, 0.7]; // Chow's chest front (strike target)
const STAFF_LEN = 1.3;
const STAFF_GRIP = 0.6;
const staffPose = (f: number): { hx: number; hy: number; phi: number } => {
  const hs: [number, number] = [-0.97, 0.75]; // rest grip (staff planted)
  const hg: [number, number] = [-0.761, 1.148]; // strike grip (arm raised)
  if (f < 780) return { hx: hs[0], hy: hs[1], phi: (80 * Math.PI) / 180 };
  if (f < 800) {
    const u = smooth((f - 780) / 20);
    return {
      hx: hs[0] + (hg[0] - hs[0]) * u, hy: hs[1] + (hg[1] - hs[1]) * u,
      // 80 deg -> 315 deg (INCREASING: the tip sweeps right, up, then over
      // to up-left — never through Chow's chest, which the decreasing path did)
      phi: ((80 + 235 * u) * Math.PI) / 180,
    };
  }
  if (f < 812) {
    const u = smooth((f - 800) / 12);
    return { hx: hg[0], hy: hg[1], phi: ((315 + 80 * u) * Math.PI) / 180 }; // 315 deg -> 395 deg (= 35 deg, strike)
  }
  const u = smooth((f - 812) / 28);
  return { hx: hg[0], hy: hg[1], phi: ((395 - 10 * u) * Math.PI) / 180 }; // 395 deg -> 385 deg (= 25 deg, rest on Chow)
};
const staffFx = (f: number, out: Stage) => {
  if (f < 762 || f >= 854) return;
  const { hx, hy, phi } = staffPose(f);
  const dx = Math.cos(phi), dy = Math.sin(phi);
  // staff centre = hand + (0.5 - grip) * L * d (grip sits past the middle)
  const cx = hx + (0.5 - STAFF_GRIP) * STAFF_LEN * dx;
  const cy = hy + (0.5 - STAFF_GRIP) * STAFF_LEN * dy;
  out.fx.push({
    key: `staff${Math.round(f / 2)}`, cw: 300, ch: 300,
    draw: (p) => {
      // thick enough to read at 6 m (v1: 7 mm line, nearly invisible)
      p.line([[150, 20], [150, 280]], "#8a5a34", 30);
      p.line([[150, 20], [150, 280]], "#a8744a", 16);
      p.ell(150, 20, 14, 14, "#6a4526", 3);
      p.ell(150, 280, 14, 14, "#6a4526", 3);
    },
    x: cx, y: cy, z: -2.65, w: 0.35, h: 1.5, rot: phi - Math.PI / 2, soft: false,
  });
  // contact spark where the staff meets Chow's chest (f800-812)
  if (f >= 800 && f < 812) {
    const u = (f - 800) / 12;
    const sc = u < 0.3 ? 0.6 + 0.4 * (u / 0.3) : 1 - (u - 0.3) / 0.7;
    out.fx.push({
      key: `staffhit${Math.round(u * 6)}`, cw: 300, ch: 300,
      draw: (p) => drawSpark(p, 0.9),
      x: STAFF_TIP[0], y: STAFF_TIP[1], z: -2.65, w: 0.5 * sc + 0.1, h: 0.5 * sc + 0.1, soft: true,
    });
  }
};
/** the small target the grandchildren point at (S6b): concentric gold rings. */
const targetFx = (f: number, out: Stage) => {
  if (f < 854 || f >= 946) return;
  out.fx.push({
    key: "target", cw: 200, ch: 200,
    draw: (p) => {
      p.ell(100, 100, 62, 62, "#f7f2e8", 5);
      p.ell(100, 100, 44, 44, "#c8322a", 4);
      p.ell(100, 100, 24, 24, "#f7f2e8", 4);
      p.ell(100, 100, 10, 10, "#ffd23a", 3);
    },
    x: 1.15, y: 1.45, z: -3.3, w: 0.35, h: 0.35, soft: false, // v84 v2: was (1.35, 1.55, -3.1) — half cut off at the right edge (f900); now fully in frame, clear of Chow's shako
  });
};
/** armor glint: a small white star shimmer on Cheng's chest (S2/S5 idle). */
const glintFx = (f: number, out: Stage) => {
  const g = glintAt(f);
  if (g <= 0) return;
  const ch = chengAt(f);
  out.fx.push({
    key: `glint${Math.round(g * 8)}`, cw: 200, ch: 200,
    draw: (p) => {
      const s = 26 + g * 22;
      p.poly([[100, 100 - s], [108, 92], [100 + s, 100], [108, 108], [100, 100 + s], [92, 108], [100 - s, 100], [92, 92]], `rgba(255,255,255,${g.toFixed(2)})`, 0);
    },
    x: ch.x + 0.1, y: 0.7, z: ch.z + 0.37, w: 0.35, h: 0.35, soft: true, // v84 v2: chest (v1: 1.3 = face height)
  });
};
/** S8 MACRO cutaway: an armored torso (steel plates + rivets + gold trim) with
 *  ONE tiny gold point — the breath gate — pulsing at its centre. Clean,
 *  one object, one action, readable in 1 s. */
const armorTorsoFx = (f: number, out: Stage) => {
  if (f < 1092 || f >= 1257) return;
  const pulse = gatePulse(f);
  out.fx.push({
    key: `torso${Math.round(pulse * 8)}`, cw: 400, ch: 400,
    draw: (p) => {
      // steel plates: overlapping rounded slabs, dark seams, rivets
      p.poly([[90, 60], [310, 60], [310, 150], [90, 150]], "#9aa0a8", 5);
      p.poly([[80, 150], [320, 150], [320, 245], [80, 245]], "#8d949c", 5);
      p.poly([[90, 245], [310, 245], [310, 340], [90, 340]], "#7d848c", 5);
      p.line([[90, 150], [310, 150]], "#3a3a44", 4);
      p.line([[80, 245], [320, 245]], "#3a3a44", 4);
      for (const [x, y] of [[120, 105], [200, 105], [280, 105], [115, 195], [200, 195], [285, 195], [120, 292], [200, 292], [280, 292]] as const) {
        p.dot(x, y, 6, "#3a3a44"); p.dot(x, y, 3.5, "#c9ccd2");
      }
      // gold trim top + bottom
      p.line([[90, 60], [310, 60]], "#c9a24e", 8);
      p.line([[90, 340], [310, 340]], "#c9a24e", 8);
      // the breath gate: ONE tiny gold point, pulsing
      p.ell(200, 200, 34 + pulse * 16, 34 + pulse * 16, `rgba(255,210,58,${(0.3 + pulse * 0.35).toFixed(2)})`, 0);
      p.ell(200, 200, 14, 14, "#ffd23a", 0);
      p.ell(200, 200, 6, 6, "#ffffff", 0);
    },
    x: 0, y: 1.25, z: -1, w: 1.5, h: 1.9, soft: false,
  });
};

export const stage = (id: number, t: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  LNAME = lightAt(f);
  findSun(cam, SUN);
  void smooth;
  const ch = chengAt(f);
  const cw = chowAt(f);
  switch (id) {
    case 1: { // HOOK: CU Cheng, sword bounces then arrow bounces; sly grin
      // (v84 framing fix: the two onlookers at ±1.9, z 0.4 sat 2 m from the
      // lens — 127-192% tall and out of frame. The hook is a clean CU now.)
      cheng(cam, t, f, out, f < 67 ? "stern" : "sly", ch.x, ch.z);
      bounceFx(f, out);
      burstFx(f, out);
      break;
    }
    case 2: { // MEDIUM: Cheng stands proud, armor glints, soldiers amazed
      cheng(cam, t, f, out, f < 180 ? "sly" : "grin", ch.x, ch.z);
      glintFx(f, out);
      CROWD_S2.forEach(([x, z], k) => soldierChar(cam, t, f, out, k, x, z, k % 3 === 0 ? "shock" : "neutral"));
      break;
    }
    case 3: { // MEDIUM hall steps: Chow + Liu; cut f324: Hu Lung stabs Liu,
      // soldiers point at Chow (framed)
      if (f < 324) {
        chow(cam, t, f, out, f < 283 ? "neutral" : "nervous", cw.x, cw.z);
        liu(cam, t, f, out, "neutral", 1.0, -7.5);
      } else {
        chow(cam, t, f, out, "shock", cw.x, cw.z);
        // Liu is stabbed f350-362, then slumps (mode "fall") f362+
        liu(cam, t, f, out, f < 362 ? "shock" : "pained", 1.0, -7.5, f >= 362);
        hu(cam, t, f, out, f < 350 ? "stern" : "sly", huAt(f).x, huAt(f).z);
        daggerFx(f, out); // v84 v2: belati di tangan kanan Hu saat lunge (v1: tangan kosong)
        ACCUSERS.forEach(([x, z], k) => soldierChar(cam, t, f, out, 10 + k, x, z, "angry", true, k === 1));
      }
      break;
    }
    case 4: { // WIDE: soldiers march south out the gate; Cheng watches by the gate
      cheng(cam, t, f, out, "sly", ch.x, ch.z);
      for (let k = 0; k < 8; k++) marcher(cam, t, f, out, k);
      break;
    }
    case 5: { // MEDIUM demo: sword + spear bounce off Cheng, crowd amazed
      cheng(cam, t, f, out, f < 727 ? "sly" : "grin", ch.x, ch.z);
      bounceFx(f, out);
      burstFx(f, out);
      glintFx(f, out);
      CROWD_S5.forEach(([x, z], k) => soldierChar(cam, t, f, out, k, x, z, f >= 727 ? "shock" : "neutral"));
      break;
    }
    case 6: { // MEDIUM training
      if (f < 854) {
        // S6a: teenager strikes Chow with a wooden staff; Chow holds (Iron Armor)
        chowSide(cam, t, f, out, "neutral", -1.6, -3, false, { mode: "stand", phase: fq(f) / 66.7 + 2.22 });
        // v84 v2: teen stands CLOSE (x -0.7, was 0.2 — too far to reach) in a
        // braced push pose, both hands on the staff; the arm rises f780-800
        // as the staff winds up (same smooth lerp as staffPose)
        const raiseU = f < 780 ? 0 : f < 800 ? smooth((f - 780) / 20) : 1;
        teen(cam, t, f, out, "grin", -0.7, -3, { mode: "push", pose: raiseU, hand: [328, 444] });
        staffFx(f, out);
        // Chow's body glints as the staff hits (f800-812): Iron Armor holds
        if (f >= 800 && f < 830) {
          out.fx.push({
            key: `holdglint${Math.round((f - 800) / 4)}`, cw: 200, ch: 200,
            draw: (p) => {
              p.ell(100, 100, 60, 60, "rgba(255,255,255,0.5)", 0);
              p.ell(100, 100, 30, 30, "rgba(255,255,255,0.8)", 0);
            },
            x: -1.4, y: 0.7, z: -2.65, w: 0.5, h: 0.5, soft: true, // v84 v2: Chow's chest (v1: 1.2 = face height)
          });
        }
      } else {
        // S6b: grandchildren teach the Iron Finger — Chow points one finger
        chow(cam, t, f, out, "neutral", 0.65, -3, { wave: 1 }); // v84 v2: was 0.8 — target now clears his shako
        kid(cam, t, f, out, 0, -0.5, -3.3);
        kid(cam, t, f, out, 1, -1.0, -2.8); // v84: was (-1.4,-2.5), out of frame left
        targetFx(f, out);
      }
      break;
    }
    case 7: { // MEDIUM: Chow determined, Iron Finger raised ("Unluckily...")
      chow(cam, t, f, out, "stern", cw.x, cw.z, { wave: 1 });
      gateFx(f, out); // v84 v2: dot emas breath-gate berdenyut di dada Chow selama S7 (v1: tidak ada)
      break;
    }
    case 8: { // MACRO cutaway: armored torso + breath gate pulsing
      armorTorsoFx(f, out);
      break;
    }
    case 9: { // WIDE duel: Cheng laughs, blows bounce; Chow strikes ONE spot
      // (finger, f1353-1406); armor CRACKS f1416-1461; Cheng FALLS f1472-1490.
      const fall = fallAt(f);
      // NEGATIVE roll: Cheng topples EAST, toward Chow (v84 framing fix — the
      // old +roll tipped him west and his head swung out of frame at f1480).
      const roll = -fall * (Math.PI / 2); // tips over sideways, pivoting at the feet
      cheng(cam, t, f, out,
        f < 1366 ? "laugh" : f < 1416 ? "shock" : f < 1472 ? "pained" : "dazed",
        ch.x, ch.z, roll);
      // Chow lunges in side view, braced push, finger on the gate point
      const lunge = lungeAt(f);
      chowSide(cam, t, f, out, f < 1353 ? "stern" : "angry", cw.x, cw.z, true,
        { mode: lunge > 0.05 ? "push" : "stand", pose: lunge, hand: [540, 580], phase: fq(f) / 66.7 + 2.22 });
      bounceFx(f, out);
      burstFx(f, out);
      gateFx(f, out);
      crackFx(f, out);
      shardsFallFx(f, out); // v84 v2: pecahan armor jatuh dari dada saat retak menyebar
      dustFx(f, out);
      break;
    }
    case 10: { // MEDIUM: Chow stands tall, armor shards on the ground, crowd cheers
      chow(cam, t, f, out, f < 1601 ? "grin" : "smile", cw.x, cw.z);
      shardsFx(f, out);
      CROWD_S10.forEach(([x, z], k) => soldierChar(cam, t, f, out, k, x, z, "grin", true));
      break;
    }
    case 11: { // FINALE golden: Chow faces the camera, asks the question
      chow(cam, t, f, out, f < 1805 ? "smile" : "grin", cw.x, cw.z);
      CROWD_S11.forEach(([x, z], k) => soldierChar(cam, t, f, out, k, x, z, "grin", true));
      break;
    }
    default: break;
  }
  return out;
};

export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
void fxNote; void fxStars; void RIFLEMAN; void OFFICER; void mix; void townsfolk; void KID; void viewOf; void easeOutBack; void D0; void SHOTS;
void SWORD1; void ARROW; void EVERY; void BOUNCED; void STORY; void MING; void FRAMED; void KILLER; void HU; void BUT;
void MASTERED; void SWORDS; void SPEARS; void NO_ONE; void LUCKILY; void TEEN; void GRAND; void IRON_FINGER;
void UNLUCKILY; void ONLY; void SPOT; void SECRET; void BREATH; void GATE; void FINAL; void LAUGHED; void BLOW;
void STRUCK; void ONE_FINGER; void ONE_SPOT; void CRACKED; void FELL; void CLEARED; void SAFE; void KEYHOLE;
void WEAK; void TELL; void TRUST; void SUBSCRIBE; void gateDoorAt; void staffAt;
