// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for Pattimura.
// Pattimura (white shirt, woven sarung, RED destar headwrap, parang salawaku at
// the waist — see referensi/parang-salawaku.jpg: curved blade, wooden grip,
// black patterned sheath), Martha Christina Tiahahu (17, Maluku cloth + sanggul
// + small parang), Residen Van den Berg (dark civilian suit + service cap),
// Dutch infantry 1817 (dark BLUE jacket, grey trousers, black shako, flintlock
// — see referensi/dutch-infantry-1817.jpg), Maluku fighters + village crowds.
// Cards live on the NOINK layer so the world ink pass never outlines their quads.
// Every crowd is 6-14 people, never one lonely figure (Kondo 1 Des 2026).
// KUALITAS REFERENSI — VIDEO ES PUTER + STANDAR VISUAL REL KERETA: characters are BIG
// in frame (medium/close-up dominant, 60-70% of frame height) — the cameras in
// story.ts sit close for that; the cast here keeps everyone whole and readable at
// those distances. Wajah besar, ekspresi JELAS (kaget/senyum/takut).
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, townsfolk, KID, fxNote, fxStars, fxShadow, fxContact,
  Outfit, Expr, FrontOpts, SideOpts, RIFLEMAN, OFFICER, mix,
} from "./toon";
import {
  FPS, D0, SHOTS, smooth, clamp01, V3,
  HOOK_END, TODAY, CTA,
  PLAZA_CROWD, CROWD_NEAR, TOKYO_FAMILY, TOKYO_POD, NY_POD,
  travelerAt, copyAt, walkerAt, walkerPhase,
  scanOn, scanAt, vanishAt, BURST_FRAMES,
  matU, flashU, wipeLy,
  SCANS, DESTROYS, GLITCHES, TWO, TRUTH, TAPS, STARS, TELL,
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
/** THE TRAVELER (from the original: red-shirted stick figure, coffee in hand).
 *  Red jacket #d8322a + dark pants + black hair — max 3 colours, character sheet. */
const TRAVELER_O: Outfit = { jacket: "#d8322a", pants: "#2a2f3a", boots: "#1a1a20", hat: "hair", hair: "#1a1210", skin: "#f5c9a0", buttons: "#d9dde0" };
/** Tokyo family: warm varied outfits (townsfolk). */
const FAMILY_O = (k: number): Outfit => townsfolk(50 + k);

/** the traveler, front-facing. `side` draws the profile (S7 two-shot). */
const traveler = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, z: number, side = false, mirror = false, i = 2800) => {
  const swaps = [HOOK_END / FPS, SCANS / FPS, DESTROYS / FPS, GLITCHES / FPS, TWO / FPS, TRUTH / FPS, TAPS / FPS, TELL / FPS, CTA / FPS];
  if (side) {
    out.places.push(person(cam, { i, o: TRAVELER_O, okey: "travS" }, x, 0, z, { side: true, mirror },
      {}, { mode: "stand", expr, blink: lidAt(t, i, swaps), phase: fq(f) / 66.7 + 1.11 }));
  } else {
    out.places.push(person(cam, { i, o: TRAVELER_O, okey: "trav" }, x, 0, z, { side: false, mirror: false },
      { mode: "stand", expr, blink: lidAt(t, i, swaps), phase: fq(f) / 66.7 + 1.11 }, {}));
  }
  blob(out, x, 0, z);
};
/** one plaza villager / crowd member, front-facing. */
const villager = (cam: CamInfo, t: number, f: number, out: Stage, k: number, x: number, z: number, expr: Expr) => {
  const i = 2870 + k;
  out.places.push(person(cam, { i, o: townsfolk(40 + k), okey: `villager${k}` }, x, 0, z, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, i, [TODAY / FPS, CTA / FPS]), phase: fq(f) / 66.7 + ((2870 + k) % 7) * 0.37 }, {}));
  blob(out, x, 0, z);
};
/** one walker entering a pod (S3): front view, march mode, phase from real distance. */
const walker = (cam: CamInfo, t: number, f: number, out: Stage, k: number) => {
  const at = walkerAt(k, f), i = 2900 + k;
  out.places.push(person(cam, { i, o: townsfolk(60 + k), okey: `walker${k}` }, at.x, 0, at.z, { side: false, mirror: false },
    { mode: at.mode === "walk" ? "march" : "stand", expr: "neutral", blink: lidAt(t, i, []), phase: walkerPhase(k, fq(f)) }, {}));
  blob(out, at.x, 0, at.z);
};

// ---------------- fx cards ----------------
/** coffee cup in the traveler's hand (S1 hook — "holding his coffee"). */
const drawCoffee = (p: Pen) => {
  p.ell(150, 170, 42, 52, "#f7f2e8", 5); // cup
  p.ell(150, 150, 34, 14, "#6a3a1a", 4); // coffee surface
  p.arc(192, 170, 22, 26, -70, 70, 8, "#f7f2e8"); // handle
  p.ell(150, 235, 52, 10, "#d8d2c4", 4); // saucer
};
/** blue scan beam inside a pod: a translucent column + bright scan line at
 *  height y = 2.0 - scanAt * 1.8 (descends atom by atom).
 *  v3 (Kondo: teleport harus bagus FULL): line jauh lebih terang (inti putih
 *  + glow biru tebal) + PARTIKEL JEJAK — titik-titik bercahaya tertinggal di
 *  daerah yang sudah disapu garis, naik pelan lalu memudar. Garis memudar
 *  16 f setelah scan selesai (dulu pop-off mendadak). */
const scanFx = (f: number, out: Stage, px: number, pz: number) => {
  if (!scanOn(f)) return;
  const end = f < 200 ? 124 : 654;
  // v4 (verifikasi v3): tahan u=1 selama fade 16 f setelah scan selesai —
  // scanAt() kembali 0 di luar jangkauannya, jadi garis LOMPAT dari kaki ke
  // atas lalu memudar di atas (f654-670, terlihat di frame v3). Sekarang
  // garis memudar di tempatnya berakhir (kaki), tanpa lompat.
  const u = f >= end ? 1 : scanAt(f);
  const lineY = 2.0 - u * 1.8;
  const fade = f > end ? 1 - smooth((f - end) / 16) : 1;
  if (fade <= 0) return;
  out.fx.push({
    key: `scanbeam${Math.round(u * 20)}`, cw: 300, ch: 300,
    draw: (p) => {
      p.ell(150, 150, 78, 132, `rgba(80,160,255,${(0.4 * fade).toFixed(2)})`, 0);
      const ly = 150 - (lineY - 1.0) * 90;
      // trail particles: dots left behind above the line (already scanned),
      // brightest just above the line, rising slowly as the line descends.
      for (let i = 0; i < 14; i++) {
        const pxx = 60 + hh(i, 3) * 180, pyy = 30 + hh(i, 11) * 170 - u * 10;
        const a = clamp01((ly - pyy) / 50) * 0.85 * fade;
        if (a <= 0.02) continue;
        p.dot(pxx, pyy, 3 + hh(i, 5) * 3.5, `rgba(190,225,255,${a.toFixed(2)})`);
        if (i % 4 === 0) p.dot(pxx, pyy, 1.6, `rgba(255,255,255,${a.toFixed(2)})`);
      }
      p.ell(150, ly, 80, 16, `rgba(120,200,255,${(0.65 * fade).toFixed(2)})`, 0);
      p.ell(150, ly, 66, 11, `rgba(255,255,255,${(0.95 * fade).toFixed(2)})`, 0);
    },
    x: px, y: 1.1, z: pz, w: 1.5, h: 2.2, soft: true,
  });
};
/** teleport / print / glitch burst (white-blue, 3 layers like demo v3 spark):
 *  big burst + hot core + flying embers. Frames: 150 (arrive Tokyo),
 *  739 (print/destroy), 1007 (glitch).
 *  v2: custom drawBurst on the 300x300 card (center 150,150), rays with NO
 *  ink outline (ol 0). fxBurst() assumes a 500x500 canvas (center 250,250),
 *  so on our 300 cards its center sat at the bottom-right corner and its
 *  ink-outlined thin triangles read as BLACK spokes crossing the character
 *  (v1 f680/f720). */
const drawBurst = (p: Pen, a = 1) => {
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
    ], "#dff0ff", 0);
  }
  p.ell(c, c, 55, 55, "rgba(220,240,255,0.95)", 0);
  p.ell(c, c, 26, 26, "#ffffff", 0);
  p.g.restore();
};
const burstFx = (f: number, out: Stage) => {
  for (const s of BURST_FRAMES) {
    const u = (f - s) / 10;
    if (u < 0 || u >= 1) continue;
    // v3: 150 + 792 = Tokyo pod, 739 + 1007 = NY pod.
    const px = s === 150 || s === 792 ? TOKYO_POD[0] : NY_POD[0];
    const pz = s === 150 || s === 792 ? TOKYO_POD[1] : NY_POD[1];
    const sc = u < 0.25 ? 0.55 + 0.45 * (u / 0.25) : 1 - (u - 0.25) / 0.75;
    out.fx.push({
      key: `burst${s}_${Math.round(u * 8)}`, cw: 300, ch: 300,
      draw: (p) => drawBurst(p),
      x: px, y: 1.2, z: pz, w: 1.6 * sc + 0.3, h: 1.6 * sc + 0.3, soft: true,
    });
    if (u < 0.5) {
      const ga = (0.85 * (1 - u / 0.5)).toFixed(2);
      out.fx.push({
        key: `burstglow${s}_${Math.round(u * 8)}`, cw: 300, ch: 300,
        draw: (p) => {
          p.ell(150, 150, 110, 110, `rgba(120,180,255,${ga})`, 0, 0, 360, 0);
          p.ell(150, 150, 60, 60, `rgba(220,240,255,${ga})`, 0, 0, 360, 0);
          p.ell(150, 150, 28, 28, `rgba(255,255,255,${ga})`, 0, 0, 360, 0);
        },
        x: px, y: 1.2, z: pz, w: 0.9, h: 0.9, soft: true,
      });
    }
  }
};
/** vanish burst (S4, "destroys"): the traveler dissolves in white-blue light
 *  as vanishAt goes 0 -> 1 (f663-714). */
const vanishFx = (f: number, out: Stage) => {
  const v = vanishAt(f);
  if (v <= 0.01 || f >= 792) return;
  const at = travelerAt(f);
  out.fx.push({
    key: `vanish${Math.round(v * 10)}`, cw: 300, ch: 300,
    draw: (p) => drawBurst(p),
    x: at.x, y: 1.2, z: at.z, w: 1.2 + v * 1.2, h: 1.2 + v * 1.2, soft: true,
  });
};
/** dissolve particles (v3, S4 f605-714): glowing dots spawn exactly where the
 *  scan/wipe line just passed the body and rise + fade — the body turns into
 *  light, top to bottom, instead of popping out. Canvas 300x300 on the
 *  1.5x2.2 card: canvas line y = 5 + wipeLy*0.295. */
const dissolveFx = (f: number, out: Stage) => {
  if (f < 605 || f >= 714) return;
  const ly = 5 + wipeLy(f) * 0.295;
  out.fx.push({
    key: `diss${Math.round(f / 2)}`, cw: 300, ch: 300,
    draw: (p) => {
      for (let i = 0; i < 20; i++) {
        const pxx = 55 + hh(i, 3) * 190;
        const py0 = 25 + hh(i, 11) * 250;
        const past = ly - py0;
        if (past <= 0) continue;
        const a = clamp01(past / 40) * (1 - clamp01((past - 60) / 140)) * 0.95;
        if (a <= 0.02) continue;
        const rise = Math.min(26, past * 0.35);
        const r = 3 + hh(i, 5) * 3.5;
        p.dot(pxx, py0 - rise, r, `rgba(190,225,255,${a.toFixed(2)})`);
        if (i % 4 === 0) p.dot(pxx, py0 - rise, r * 0.45, `rgba(255,255,255,${a.toFixed(2)})`);
      }
    },
    x: NY_POD[0], y: 1.1, z: NY_POD[1], w: 1.5, h: 2.2, soft: true,
  });
};
/** vanish flash (v3, f694-720, peak f704): hot white core + orange glow +
 *  white-blue rays, exactly at the vanish point (demo v3 spark standard:
 *  big, bright, exactly at the contact point). Masks the moment the body
 *  is fully gone — no pop, no cut. */
const vanishFlashFx = (f: number, out: Stage) => {
  const a = flashU(f);
  if (a <= 0) return;
  out.fx.push({
    key: `vflash${Math.round(a * 20)}`, cw: 300, ch: 300,
    draw: (p) => {
      p.ell(150, 150, 120, 120, `rgba(255,170,60,${(a * 0.7).toFixed(2)})`, 0);
      p.ell(150, 150, 70, 70, `rgba(255,230,160,${(a * 0.85).toFixed(2)})`, 0);
      drawBurst(p, a);
      p.ell(150, 150, 30, 30, `rgba(255,255,255,${a.toFixed(2)})`, 0);
    },
    x: NY_POD[0], y: 1.2, z: NY_POD[1], w: 1.1 + a * 1.5, h: 1.1 + a * 1.5, soft: true,
  });
};
/** materialize veil (v3): the copy solidifies under a fading glow veil while
 *  a bright scan line ascends (bottom -> top), particles converge onto the
 *  body, and thin white slices shimmer (glitch) as it firms up. */
const matFx = (f: number, out: Stage, x: number, z: number) => {
  const u = matU(f);
  if (u < 0) return;
  const veil = 1 - u;
  const qf = Math.floor(f / 3);
  out.fx.push({
    key: `mat${Math.round(u * 20)}`, cw: 300, ch: 300,
    draw: (p) => {
      p.ell(150, 150, 140, 140, `rgba(190,225,255,${(veil * 0.5).toFixed(2)})`, 0);
      p.ell(150, 150, 70, 70, `rgba(255,255,255,${(veil * 0.3).toFixed(2)})`, 0);
      const ly = 280 - u * 260;
      p.ell(150, ly, 80, 16, "rgba(120,200,255,0.6)", 0);
      p.ell(150, ly, 66, 9, "rgba(255,255,255,0.95)", 0);
      for (let i = 0; i < 12; i++) {
        const sx = 150 + (hh(i, 17) - 0.5) * 230, sy = 150 + (hh(i, 23) - 0.5) * 230;
        p.dot(150 + (sx - 150) * veil, 150 + (sy - 150) * veil, 3 + hh(i, 29) * 3,
          `rgba(190,225,255,${(veil * 0.9).toFixed(2)})`);
      }
      for (let k = 0; k < 3; k++) {
        if (hh(k, 31 + qf) > 0.5) {
          const sy = 40 + hh(k, 21) * 220;
          p.poly([[20, sy], [280, sy], [280, sy + 6], [20, sy + 6]],
            `rgba(255,255,255,${(veil * 0.35).toFixed(2)})`, 0);
        }
      }
    },
    x, y: 1.1, z, w: 1.5, h: 2.2, soft: true,
  });
};
/** phone + five stars (S9, "taps five stars on his phone"): the phone is a
 *  dark card in the copy's hand; stars appear one by one from f1537. */
const starPts = (cx: number, cy: number, r: number): [number, number][] => {
  const pts: [number, number][] = [];
  for (let k = 0; k < 10; k++) {
    const a = -Math.PI / 2 + (k * Math.PI) / 5;
    const rr = k % 2 === 0 ? r : r * 0.45;
    pts.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a)]);
  }
  return pts;
};
const phoneFx = (f: number, out: Stage) => {
  if (f < 1492) return;
  const at = copyAt(f);
  const n = f < TAPS ? 0 : f < STARS + 12 ? 1 : f < STARS + 24 ? 3 : 5;
  // v4 (verifikasi v3, crop f1570): HP MASIH melayang ~170 px di atas tangan —
  // perbaikan v3 pakai "tangan di 0.88" (koordinat desain, bukan meter dunia).
  // Diukur dari frame: HP turun 0.40 m (y 0.90 -> 0.50) supaya tangan
  // menyentuh HP. Bintang tetap di atas kepala (UI rating, bukan prop).
  out.fx.push({
    key: `phone${n}`, cw: 300, ch: 300,
    draw: (p) => {
      p.poly([[110, 90], [190, 90], [190, 230], [110, 230]], "#1a1a22", 5);
      p.poly([[120, 100], [180, 100], [180, 160], [120, 160]], "#3a6ab5", 0);
    },
    x: at.x + 0.45, y: 0.50, z: at.z + 0.3, w: 0.55, h: 0.55, soft: false,
  });
  if (n > 0) {
    out.fx.push({
      key: `stars${n}`, cw: 420, ch: 140,
      draw: (p) => {
        for (let k = 0; k < n; k++) p.poly(starPts(60 + k * 70, 70, 26), "#ffd23a", 4);
      },
      x: at.x + 0.45, y: 1.55, z: at.z + 0.3, w: 1.1, h: 0.37, soft: false,
    });
  }
};

export const stage = (id: number, t: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  LNAME = lightAt(f);
  findSun(cam, SUN);
  void smooth;
  const at = travelerAt(f);
  const cp = copyAt(f);
  switch (id) {
    case 1: { // HOOK: traveler + coffee at the NY pod, then stepping out in Tokyo
      // v3-audit (±4 dtk, kit §3.3): ekspresi ganti di cut teleport — smile (NY)
      // -> relief (tiba di Tokyo, kagum). Satu ekspresi tidak ditahan >4 dtk.
      traveler(cam, t, f, out, f < 96 ? "smile" : "relief", at.x, at.z);
      // v4 (verifikasi v3, crop f50): cangkir MASIH melayang ~140 px di atas
      // tangan — perbaikan v3 pakai "tangan di 0.88" (koordinat desain, bukan
      // meter dunia; tangan sebenarnya ~0.43 m). Diukur dari frame: cangkir
      // turun 0.30 m (y 0.85 -> 0.55) + geser kiri 0.11 m (x +0.42 -> +0.31)
      // supaya cangkir tepat di tangan.
      if (f < 195) {
        out.fx.push({ key: "coffee", cw: 300, ch: 300, draw: drawCoffee,
          x: at.x + 0.31, y: 0.55, z: at.z + 0.25, w: 0.4, h: 0.4, soft: false });
      }
      // v3: scan beam only BEFORE the jump cut (f<96); after the cut the
      // Tokyo arrival materializes (veil + ascending line), no second scan.
      if (f < 96) scanFx(f, out, at.x, at.z);
      else matFx(f, out, at.x, at.z);
      burstFx(f, out);
      // a few onlookers behind the pod so the hook is not empty
      villager(cam, t, f, out, 0, -6, 2, "neutral");
      villager(cam, t, f, out, 1, 6.5, 2.5, "grin");
      break;
    }
    case 2: { // WIDE plaza: traveler at Tokyo door + full crowd
      traveler(cam, t, f, out, "smile", at.x, at.z);
      // v2: CROWD_NEAR (was PLAZA_CROWD — x -9..9 fell outside the 9:16
      // frustum, v1 wide showed only 3 people, two half-cut).
      CROWD_NEAR.forEach(([x, z], k) => villager(cam, t, f, out, k, x, z, k % 3 === 0 ? "grin" : "neutral"));
      break;
    }
    case 3: { // MEDIUM: crowds use the pods — 4 walkers walk IN (MAJU)
      traveler(cam, t, f, out, "neutral", at.x, at.z);
      for (let k = 0; k < 4; k++) walker(cam, t, f, out, k);
      CROWD_NEAR.slice(0, 8).forEach(([x, z], k) => villager(cam, t, f, out, 20 + k, x, z, "neutral"));
      break;
    }
    case 4: { // MACRO scan: traveler inside NY pod, scan descends, then VANISHES
      // v3 DISSOLVE: the body is wiped away top->bottom following the scan
      // line (clip in 600x1000 design space; wipeLy == scan line exactly),
      // finishing f654-680 — the traveler is drawn only while any of him is
      // left (f<680), so there is NO pop at the old vanishAt 0.5 gate.
      if (f < 680) {
        traveler(cam, t, f, out, "nervous", at.x, at.z);
        if (f >= 605) {
          const pl = out.places[out.places.length - 1];
          const orig = pl.draw;
          const ly = wipeLy(f);
          pl.draw = (p) => p.clip([[0, ly], [600, ly], [600, 1000], [0, 1000]], () => orig(p));
        }
      }
      scanFx(f, out, NY_POD[0], NY_POD[1]);
      dissolveFx(f, out);
      vanishFlashFx(f, out);
      vanishFx(f, out);
      burstFx(f, out);
      break;
    }
    case 5: { // MEDIUM Tokyo: the copy steps out, grinning; family welcomes
      // v3-audit (±4 dtk): grin -> sly di f880 ("feels the trip was perfect").
      traveler(cam, t, f, out, f < 880 ? "grin" : "sly", at.x, at.z);
      // v3 MATERIALIZE: copy firms up under the veil f792-830 (was: appeared
      // instantly at the f792 cut with no materialize shown at all).
      matFx(f, out, at.x, at.z);
      TOKYO_FAMILY.forEach(([x, z], k) => {
        const i = 2950 + k;
        out.places.push(person(cam, { i, o: FAMILY_O(k), okey: `fam${k}` }, x, 0, z, { side: false, mirror: false },
          { mode: "stand", expr: "grin", blink: lidAt(t, i, []), phase: fq(f) / 66.7 + k * 0.37 }, {}));
        blob(out, x, 0, z);
      });
      burstFx(f, out);
      break;
    }
    case 6: { // WIDE rainy night — GLITCH: copy in Tokyo + original still at NY
      // v3-audit (±4 dtk): NY traveler shock -> nervous di f1100 (mulai sadar);
      // salinan Tokyo tetap shock (dia belum tahu).
      traveler(cam, t, f, out, f < 1100 ? "shock" : "nervous", at.x, at.z);
      traveler(cam, t, f, out, "shock", cp.x, cp.z, false, false, 2801);
      burstFx(f, out);
      PLAZA_CROWD.slice(0, 6).forEach(([x, z], k) => villager(cam, t, f, out, 30 + k, x, z, "shock"));
      break;
    }
    case 7: { // TWO-SHOT: two identical travelers face each other, both shocked
      // v3-audit (±4 dtk): NY traveler shock -> nervous di f1228 ("same scar").
      traveler(cam, t, f, out, f < 1228 ? "shock" : "nervous", at.x, at.z, true, false, 2800);
      traveler(cam, t, f, out, "shock", cp.x, cp.z, true, true, 2801);
      break;
    }
    case 8: { // CU: the NY man alone in the rain understands the truth
      // v3-audit (±4 dtk): nervous -> pained di f1350 (TRUTH — "he never left").
      traveler(cam, t, f, out, f < 1350 ? "nervous" : "pained", at.x, at.z);
      break;
    }
    case 9: { // MEDIUM Tokyo: the copy grins, taps his phone, five stars
      // v3-audit (±4 dtk): grin -> sly di f1588 (PERFECT2 — bangga memberi 5 bintang).
      traveler(cam, t, f, out, f < 1588 ? "grin" : "sly", at.x, at.z);
      phoneFx(f, out);
      TOKYO_FAMILY.slice(0, 2).forEach(([x, z], k) => villager(cam, t, f, out, 40 + k, x, z, "grin"));
      break;
    }
    case 10: { // FINALE golden: traveler faces the camera, asks the question
      traveler(cam, t, f, out, f < 1662 ? "neutral" : "smile", at.x, at.z);
      // v2: CROWD_NEAR (was PLAZA_CROWD slice — all four stood outside the
      // narrow frustum, v1 finale showed no crowd at all).
      CROWD_NEAR.slice(0, 4).forEach(([x, z], k) => villager(cam, t, f, out, 50 + k, x, z, "neutral"));
      break;
    }
    default: break;
  }
  return out;
};

export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
