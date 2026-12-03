// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for Desmond Doss.
// Desmond Doss, Hacksaw Ridge, Okinawa 1945: the platoon advancing, retreating down
// the gully, the wounded on stretchers, the medics at the base camp, President
// Truman at the Medal of Honor ceremony, and Doss himself — alone at the edge,
// dragging, lowering, praying.
// Cards live on the NOINK layer so the world ink pass never outlines their quads.
// Every crowd is 3-9 people, never one lonely figure (Kondo 1 Des 2026) — except
// the deliberate solitude beat: Doss ALONE on the cliff top with the wounded
// (he IS alone — that is the story), and the clean well cutaways (S4b, S6a —
// the bucket is the subject).
// KUALITAS REFERENSI — VIDEO ES PUTER: characters are BIG in frame (medium/close-up
// dominant, 60-70% of frame height) — the cameras in story.ts sit close for that; the
// cast here keeps everyone whole and readable at those distances.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, KID, fxNote, fxBurst, fxStars, fxShadow, fxContact,
  Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import {
  FPS, SHOTS, smooth, clamp01, V3, TOP_Y,
  DRAGGED, FIRE, GUN, HIS, DOSS, FIFTH, RIDGE, THE, TOP, EVERYONE, EXCEPT,
  STAYED, ALONE, FIRE2, ONE, EDGE, ROPE, LOWERED, BUCKET, WELL, BELOW,
  LUCKILY, SMOKE, ENEMY, UNLUCKILY, GRENADE, LEG, SNIPER, ARM, SO,
  SEVENTYFIVE, BUCKET2, SYSTEM, DRAG, REPEAT, LORD, MORE, WHEN, COUNT,
  ALIVE, ON, TRUMAN, NECK, GUN2, SO2, REMEMBER, ARMED, LEAVE,
  dossAt, dossPose, dossPhase, STRIDE_M, dragAt, loweredAt, retreatAt,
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
/** Desmond Doss, medic: olive uniform, WHITE steel helmet with a red cross,
 *  medical bag (drawn as the jacket's belt pouch in toon.ts via `cross`). */
const DOSS_O: Outfit = { jacket: "#5a6b3f", pants: "#4a5540", boots: "#3a2a1a", hat: "helmet", cap: "#5a6b3f", cross: true, hair: "#3a2a1a", skin: "#f5c9a0" };  // REFERENSI: helm medic 1945 = OLIVE + cakram putih besar + salib merah (bukan helm putih)
/** US Army riflemen, 1945: olive drab uniform, steel helmet, rifle. */
const SOLDIER_O = (v: number): Outfit => ({
  jacket: ["#5a6b3f", "#4f6046", "#67784a", "#55663c"][v % 4], pants: "#4a5540", boots: "#3a2a1a",
  hat: "helmet", cap: "#5a6b3f", hair: "#2a1a10", skin: ["#f5c9a0", "#ffe2c2", "#e8b88a", "#d9a06a"][v % 4], rifle: true,
});
/** the medics at the base: olive uniform, olive helmet with a big white disc + red cross (like the real 1945 medic helmet). */
const MEDIC_O: Outfit = { jacket: "#6b7a4a", pants: "#4a5540", boots: "#3a2a1a", hat: "helmet", cap: "#5a6b3f", cross: true, hair: "#2a1a10", skin: "#ffe2c2" };
/** President Truman, 1945: dark suit, grey hair, no helmet. */
const TRUMAN_O: Outfit = { jacket: "#2a2a30", pants: "#2a2a30", boots: "#1a1a1a", hat: "hair", hair: "#c8c8c8", skin: "#f5c9a0" };

/** the platoon advancing across the plateau (S2): 7 riflemen, staggered. */
const PLATOON: [number, number][] = [[-30, -6], [-28, -2], [-26, 2], [-24, 6], [-22, -4], [-20, 0], [-18, 4]];
/** the edge crew helping with the rope (S4a, S5a, S6b): 3 riflemen at the edge. */
const EDGE_CREW: [number, number][] = [[-5, -3], [-4, 3.5], [-6, 5]];
/** the medics at the base (S4c, S7a): 3 medics by the stretchers. */
const BASE_MEDICS: [number, number][] = [[6, 6], [9, -4], [12, 7]];
/** wounded men lying on stretchers at the base (S4c, S7a). */
const BASE_WOUNDED: [number, number][] = [[8, 4], [11, 0], [14, 5], [17, -2]];
/** the saved men at the base camp (S7a): 5 standing, cheering. */
const SAVED_CROWD: [number, number][] = [[10, -6], [13, -2], [16, 2], [19, -5], [15, 8]];
/** the ceremony formation (S7b): 7 riflemen in two rows behind Doss + Truman. */
const CEREMONY: [number, number][] = [[17, -4], [17, -1.5], [17, 1], [17, 3.5], [20, -3], [20, 0], [20, 3]];
/** the callback crowd (S8): 7 saved men behind Doss on the cliff top. */
const CALLBACK_CROWD: [number, number][] = [[-8, -5], [-7, -2], [-6, 2], [-9, 4], [-5, -4], [-10, 0], [-4, 5]];

/** one rifleman, side-on marching (advance / retreat) or front standing. */
const soldier = (cam: CamInfo, t: number, f: number, out: Stage, k: number, x: number, y: number, z: number, expr: Expr, march: boolean, phase = 0) => {
  const i = 2500 + k;
  const mirror = cam.right.x < 0;
  if (march) {
    out.places.push(person(cam, { i, o: SOLDIER_O(k), okey: `soldier${k}` }, x, y, z, { side: true, mirror },
      { mode: "stand", expr, blink: lidAt(t, i) },
      { mode: "march", phase, expr, blink: lidAt(t, i) }));
  } else {
    out.places.push(person(cam, { i, o: SOLDIER_O(k), okey: `soldier${k}` }, x, y, z, { side: false, mirror: false },
      { mode: "stand", expr, blink: lidAt(t, i) }, {}));
  }
  blob(out, x, y, z);
};

/** a wounded man LYING on a stretcher: side card rolled horizontal, head +x,
 *  like a swimmer lying flat: the card is rolled horizontal, head +x. */
const lyingMan = (cam: CamInfo, t: number, f: number, out: Stage, x: number, y: number, z: number, expr: Expr, k: number) => {
  const i = 2600 + k;
  const mirror = cam.right.x < 0;
  const p = person(cam, { i, o: SOLDIER_O(k), okey: `wounded${k}` }, x, y + 0.35, z, { side: true, mirror },
    { mode: "stand", expr, blink: lidAt(t, i) },
    { mode: "stand", expr, blink: lidAt(t, i) });
  out.places.push({ ...p, roll: -Math.PI / 2 });
};

/** Doss, wherever he is. Marching while dragging/advancing (side-on, moving
 *  FORWARD — never marching in place); standing at the edge, praying, at the
 *  ceremony; sitting while wounded (S5b). */
const doss = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, headTilt = 0, wave?: number) => {
  const d = dossAt(f), pose = dossPose(f);
  const swaps = [DRAGGED / FPS, FIRE / FPS, DOSS / FPS, EXCEPT / FPS, ROPE / FPS, LORD / FPS, NECK / FPS, ARMED / FPS];
  if (pose === "march") {
    const mirror = cam.right.x < 0;
    const ph = dossPhase(f); // skill A: walk cycle LOCKED TO DISTANCE — feet plant, no treadmill
    out.places.push(person(cam, { i: 2400, o: DOSS_O, okey: "doss" }, d.x, d.y, d.z, { side: true, mirror },
      { mode: "stand", expr, blink: lidAt(t, 2400, swaps), headTilt },
      { mode: "march", phase: ph, expr, blink: lidAt(t, 2400, swaps) }));
    blob(out, d.x, d.y, d.z);
    return;
  }
  // upright: standing at the edge / praying / at the ceremony, or sitting wounded
  const mode: FrontOpts["mode"] = pose === "sit" ? "sit" : "stand";
  out.places.push(person(cam, { i: 2400, o: DOSS_O, okey: "doss" }, d.x, d.y, d.z, { side: false, mirror: false },
    { mode, phase: dossPhase(f), expr, blink: lidAt(t, 2400, swaps), headTilt, wave }, {}));
  blob(out, d.x, d.y, d.z);
};

/** the man being lowered in the rope sling: seated, descending the face. */
const loweredMan = (cam: CamInfo, t: number, f: number, out: Stage) => {
  const l = loweredAt(f);
  if (!l.visible) return;
  out.places.push(person(cam, { i: 2650, o: SOLDIER_O(7), okey: "lowered" }, l.x, l.y - 0.9, l.z, { side: false, mirror: false },
    { mode: "sit", expr: "pained", blink: lidAt(t, 2650, [LOWERED / FPS, BELOW / FPS]) }, {}));
};

/** the stretcher Doss drags (S1, S4a): wounded man lying on it, 2 m behind Doss. */
const dragStretcher = (cam: CamInfo, t: number, f: number, out: Stage) => {
  const s = dragAt(f);
  if (!s.visible) return;
  lyingMan(cam, t, f, out, s.x, s.y, s.z, "pained", 1);
};

/** gold stars burst above Doss's chest when Truman hangs the medal. */
/** SUN KINK: the Medal of Honor must READ in 1 second. REFERENSI (foto asli,
 *  3 Des 2026): medali itu BINTANG 5 EMAS BESAR (bukan cakram), tergantung pada
 *  pita BIRU (royal blue, bukan biru muda) berbintang putih. Bintang digambar
 *  besar dengan medali bundar kecil di tengahnya. */
const fxMedal = (p: Pen) => {
  // ribbon: royal-blue V with white stars, from the neck down to the star
  p.poly([[128, 20], [172, 20], [160, 150], [140, 150]], "#2f5fb3", 4);
  for (const [sx, sy] of [[150, 55], [142, 95], [158, 95], [148, 130]] as const) {
    const pts: [number, number][] = [];
    for (let k = 0; k < 10; k++) {
      const r = k % 2 ? 3 : 7, b = (k * 36 - 90) * (Math.PI / 180);
      pts.push([sx + r * Math.cos(b), sy + r * Math.sin(b)]);
    }
    p.poly(pts, "#f4f1ea", 0);
  }
  // the medal itself: a BIG five-pointed gold star + small centre medallion
  const star: [number, number][] = [];
  for (let k = 0; k < 10; k++) {
    const r = k % 2 ? 24 : 58, b = (k * 36 - 90) * (Math.PI / 180);
    star.push([150 + r * Math.cos(b), 215 + r * Math.sin(b)]);
  }
  p.poly(star, "#ffd84a", 5);
  p.ell(150, 215, 20, 20, "#f0b429", 0);
  const inner: [number, number][] = [];
  for (let k = 0; k < 10; k++) {
    const r = k % 2 ? 4 : 10, b = (k * 36 - 90) * (Math.PI / 180);
    inner.push([150 + r * Math.cos(b), 215 + r * Math.sin(b)]);
  }
  p.poly(inner, "#fff3b0", 2);
};
const medalFx = (f: number, out: Stage) => {
  const d = dossAt(f);  // the medal tracks Doss — he walks during S7b (14 -> -3)
  if (f >= NECK && f < NECK + 18) {
    const u = q((f - NECK) / 18, 30);
    out.fx.push({ key: `stars${u}`, cw: 300, ch: 300, draw: (p) => fxStars(p, u), x: d.x, y: 1.6, z: 0, w: 1.6, h: 1.6 });
  }
  if (f >= NECK) {
    out.fx.push({ key: "medal", cw: 300, ch: 300, draw: (p) => fxMedal(p), x: d.x, y: 1.32, z: 0.35, w: 0.5, h: 0.65 });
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
      // S1a is Doss dragging the stretcher BIG, smoke + bursts behind; S1b
      // (f>=60) is his determined face, BIG; S1c (f>=150) pulls back: Doss,
      // the stretcher, the cliff edge and the smoke in frame
      if (f < 60) { doss(cam, t, f, out, "stern", -0.1); dragStretcher(cam, t, f, out); }
      else if (f < 150) doss(cam, t, f, out, "stern", -0.08);
      else { doss(cam, t, f, out, f >= FIRE - 2 ? "nervous" : "stern", -0.1); dragStretcher(cam, t, f, out); }
      break;
    case "setting":
      // the platoon advances across the plateau toward the ridge; Doss marches
      // among them, unarmed (no rifle on his card)
      PLATOON.forEach(([px, pz], k) => {
        // skill A: ease in/out (was linear — speed popped at the ends) + walk
        // cycle LOCKED TO DISTANCE (was time-driven — feet slid)
        const u = smooth((f - HIS) / (RIDGE - HIS));
        const x = px + u * 10;
        soldier(cam, t, f, out, k, x, TOP_Y, pz, "neutral", true, ((u * 10) / STRIDE_M + k * 0.13) % 1);
      });
      doss(cam, t, f, out, "neutral", -0.05);
      break;
    case "action":
      if (f < EXCEPT) {
        // S3a: the counterattack — the platoon retreats down the gully ramp,
        // Doss is NOT among them
        for (let k = 0; k < 6; k++) {
          const r = retreatAt(f, k);
          // skill A: walk cycle LOCKED TO DISTANCE along the ramp (was time-driven — feet slid at 3+ m/s)
          soldier(cam, t, f, out, k, r.x, r.y, r.z, "nervous", r.moving, (r.dist / STRIDE_M + k * 0.13) % 1);
        }
      } else {
        // S3b: Doss ALONE on the plateau, standing by a wounded man
        doss(cam, t, f, out, f >= FIRE2 - 2 ? "nervous" : "stern", -0.1);
        lyingMan(cam, t, f, out, dossAt(f).x - 1.5, TOP_Y, 0.8, "pained", 2);
      }
      break;
    case "snap":
      if (f < BUCKET) {
        // S4a: Doss drags the stretcher to the edge, the edge crew helps with
        // the rope; the lowered man starts down at LOWERED
        doss(cam, t, f, out, "stern", -0.1);
        dragStretcher(cam, t, f, out);
        EDGE_CREW.forEach(([px, pz], k) => soldier(cam, t, f, out, 10 + k, dossAt(f).x + px + 2, TOP_Y, pz, "neutral", false));
        loweredMan(cam, t, f, out);
      } else if (f < BELOW) {
        // S4b: THE WELL CUTAWAY — no people, the bucket is the subject
      } else {
        // S4c: the base — the medics receive the lowered man on a stretcher
        BASE_MEDICS.forEach(([px, pz], k) => {
          out.places.push(person(cam, { i: 2700 + k, o: MEDIC_O, okey: `medic${k}` }, px, 0.06, pz, { side: false, mirror: false },
            { mode: "stand", expr: "neutral", blink: lidAt(t, 2700 + k, [BELOW / FPS]) }, {}));
          blob(out, px, 0.06, pz);
        });
        BASE_WOUNDED.slice(0, 2).forEach(([px, pz], k) => lyingMan(cam, t, f, out, px, 0.06, pz, "pained", 20 + k));
      }
      break;
    case "deadpan":
      if (f < UNLUCKILY) {
        // S5a: "Luckily, the rope held" — Doss at the edge coiling the rope,
        // the edge crew beside him, smoke drifting
        doss(cam, t, f, out, f >= SMOKE - 2 ? "smile" : "neutral", -0.08);
        EDGE_CREW.slice(0, 2).forEach(([px, pz], k) => soldier(cam, t, f, out, 10 + k, dossAt(f).x + px + 2, TOP_Y, pz, "smile", false));
      } else {
        // S5b: "Unluckily" — Doss sitting wounded, a medic bandaging his leg
        doss(cam, t, f, out, f >= ARM - 2 ? "pained" : "nervous", -0.12);
        out.places.push(person(cam, { i: 2710, o: MEDIC_O, okey: "medic-leg" }, dossAt(f).x + 1.2, TOP_Y, 1.5, { side: false, mirror: false },
          { mode: "stand", expr: "nervous", blink: lidAt(t, 2710, [GRENADE / FPS, SNIPER / FPS]), headTilt: 0.25 }, {}));
        blob(out, dossAt(f).x + 1.2, TOP_Y, 1.5);
      }
      break;
    case "explain":
      if (f < BUCKET2) {
        // S6a — THE CUTAWAY again: the well, the bucket descending slowly.
        // No people: the pace is the subject.
      } else {
        // S6b: drag, tie, lower, repeat — Doss at the edge, a second man
        // going down; at LORD he stands praying, head bowed
        if (f < LORD) {
          doss(cam, t, f, out, "neutral", -0.08);
          loweredMan(cam, t, f, out);
          EDGE_CREW.slice(0, 2).forEach(([px, pz], k) => soldier(cam, t, f, out, 10 + k, dossAt(f).x + px + 2, TOP_Y, pz, "neutral", false));
        } else {
          doss(cam, t, f, out, "neutral", 0.3);
        }
      }
      break;
    case "consequence":
      if (f < ON) {
        // S7a: the base camp — the saved men cheering, medics, stretchers, tent
        SAVED_CROWD.forEach(([px, pz], k) => soldier(cam, t, f, out, 30 + k, px, 0.06, pz, "laugh", false));
        BASE_MEDICS.forEach(([px, pz], k) => {
          out.places.push(person(cam, { i: 2700 + k, o: MEDIC_O, okey: `medic${k}` }, px, 0.06, pz, { side: false, mirror: false },
            { mode: "stand", expr: "smile", blink: lidAt(t, 2700 + k, [ALIVE / FPS]) }, {}));
          blob(out, px, 0.06, pz);
        });
        BASE_WOUNDED.forEach(([px, pz], k) => lyingMan(cam, t, f, out, px, 0.06, pz, "relief", 20 + k));
        doss(cam, t, f, out, "smile", -0.08, 1);
      } else {
        // S7b: the Medal of Honor — Doss at attention, Truman hanging the
        // medal, the formation behind them (stars burst at NECK)
        doss(cam, t, f, out, f >= NECK - 2 ? "smile" : "neutral", -0.05);
        out.places.push(person(cam, { i: 2800, o: TRUMAN_O, okey: "truman" }, 13, 0.06, 1.2, { side: false, mirror: false },
          { mode: "stand", expr: "smile", blink: lidAt(t, 2800, [TRUMAN / FPS, NECK / FPS]) }, {}));
        blob(out, 13, 0.06, 1.2);
        CEREMONY.forEach(([px, pz], k) => soldier(cam, t, f, out, 40 + k, px, 0.06, pz, "neutral", false));
        medalFx(f, out);
      }
      break;
    case "callback":
      // echo of the hook in golden light: Doss standing at the cliff edge,
      // smiling; the saved men behind him, cheering
      doss(cam, t, f, out, f >= ARMED - 2 ? "smile" : "relief", -0.08, 1);
      medalFx(f, out);  // the Medal of Honor stays on his chest in the callback
      CALLBACK_CROWD.forEach(([px, pz], k) => soldier(cam, t, f, out, 50 + k, px, TOP_Y, pz, f >= ARMED - 2 ? "laugh" : "grin", false));
      break;
    default: break;
  }
  void DRAGGED; void GUN; void HIS; void FIFTH; void RIDGE; void THE; void TOP;
  void STAYED; void ALONE; void FIRE2; void ONE; void EDGE; void ROPE; void WELL;
  void LUCKILY; void SMOKE; void ENEMY; void GRENADE; void LEG; void SNIPER;
  void SEVENTYFIVE; void SYSTEM; void DRAG; void REPEAT; void MORE; void WHEN;
  void COUNT; void GUN2; void SO2; void REMEMBER; void LEAVE;
  void viewOf; void fxNote; void fxBurst; void KID;
  return out;
};
export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
