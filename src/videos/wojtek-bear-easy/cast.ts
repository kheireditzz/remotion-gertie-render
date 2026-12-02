// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for Wojtek the Bear.
// Wojtek (a big Syrian brown bear, custom 2D card drawn with the Pen API — he is an
// animal, not a human, so bodyFront/bodySide cannot draw him), Polish soldiers in
// 1940s uniforms, a shepherd boy, MANY zoo visitors, and the bronze statue.
// Cards live on the NOINK layer so the world ink pass never outlines their quads.
// Every crowd is 4-6 people, never one lonely figure (Kondo 1 Des 2026) — except the
// deliberate solitude beats: Wojtek alone on the supply path in the S1a hook close-up
// (he IS the subject, the money shot) and the clean crate cutaway (S6, no people at
// all — like the es puter cutaway in the reference video).
// KUALITAS REFERENSI — VIDEO ES PUTER: characters are BIG in frame (medium/close-up
// dominant, 60-70% of frame height) — the cameras in story.ts sit close for that; the
// cast here keeps everyone whole and readable at those distances.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, fxShadow, fxContact,
  Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import {
  FPS, D0, SHOTS, smooth, clamp01, wojtekPath, wojtekPose, STOOD, LUCKILY, SO, AFTER, HE2,
  SHELL, STARED, BOY, WARRIOR, ENLISTED, COMPANY, WATCHED, COPIED, CRATE, CARRIED, ONE,
  CORPORAL, UNLUCKILY, WORKING, BAGS, CRATE2, MAN, MUSCLE, ZOO, YEARS, DIED, STATUEW,
  SOLDIER, CORPORAL2, ENDCARD_AT,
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
const person = (cam: CamInfo, who: Who, x: number, y: number, z: number, view: { side: boolean; mirror: boolean }, fo: FrontOpts, so: SideOpts, scale = 1, roll = 0): Place & { tierKey: string } => {
  const d = cam.pos.distanceTo(tmp.set(x, y + 1.2, z)) / scale;
  const [w, h, k] = tier(d);
  const mirror = view.side && view.mirror, light = light2D(cam, mirror), seed = seedOf(who.i);
  const f2: FrontOpts = { ...fo, light, seed }, s2: SideOpts = { ...so, light, seed };
  const key = view.side ? `S|${who.okey}|${fkey(s2)}` : `F|${who.okey}|${fkey(f2)}`;
  return {
    key, x, y, z, scale, mirror, roll, tierKey: `${w}`,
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
/** Polish soldiers, 1940s: khaki-olive uniforms, olive caps, brown boots. */
const SOLDIER_O: Outfit = { jacket: "#7a7a48", pants: "#6a6a40", boots: "#2a201a", hat: "cap", cap: "#5a5a36", hair: "#2a2a2a", skin: "#e8b88a" };
const SOLDIER_B: Outfit = { jacket: "#8a8a55", pants: "#6a6a40", boots: "#2a201a", hat: "cap", cap: "#5a5a36", hair: "#1a1a1a", skin: "#a06a42" };
const SOLDIER_C: Outfit = { jacket: "#6a6a42", pants: "#5a5a38", boots: "#2a201a", hat: "cap", cap: "#4a4a30", hair: "#5a3b2a", skin: "#f0c8a0" };
/** the officer: darker olive, peaked cap, red sash */
const OFFICER_O: Outfit = { jacket: "#4a4a30", pants: "#4a4a30", boots: "#111111", hat: "cap", cap: "#3a3a26", hair: "#3a2a1a", skin: "#e8b88a", sash: "#c0353a", moustache: "#4a3020" };
/** the bronze soldier of the Edinburgh statue (S8): the whole figure is bronze like the bear (QA FIX 2 Des 2026: was OFFICER_O green/red, but the real statue is all bronze) */
const BRONZE_SOLDIER_O: Outfit = { jacket: "#8a6a3f", pants: "#6e5230", boots: "#3a2c1c", hat: "cap", cap: "#6e5230", hair: "#6e5230", skin: "#a8875a" };
/** the shepherd boy: rust jacket, yellow cap, kid build */
const BOY_O: Outfit = { jacket: "#b85a3a", pants: "#3b3f52", boots: "#5a3b2a", hat: "cap", cap: "#d9b44a", build: "kid", hair: "#2a2a2a", skin: "#c99067" };
/** 1940s civilians / zoo visitors: warm bright colours, varied */
const CROWD_A: Outfit = { jacket: "#e2453c", pants: "#2f5f6a", boots: "#3a2a1a", hat: "cap", cap: "#ffc72c", hair: "#1a1a1a", skin: "#e8b88a" };
const CROWD_B: Outfit = { jacket: "#2f7a3a", pants: "#f4f1ea", boots: "#3a2a1a", hat: "hair", hair: "#5a3b2a", skin: "#a06a42" };
const CROWD_C: Outfit = { jacket: "#ffc72c", pants: "#3b4a6b", boots: "#3a2a1a", hat: "cap", cap: "#e2453c", hair: "#1a1a1a", skin: "#f0c8a0" };
const CROWD_D: Outfit = { jacket: "#7a4a9a", pants: "#2f5f6a", boots: "#3a2a1a", hat: "hair", hair: "#2a2a2a", skin: "#8a5a3b" };
const CROWD_E: Outfit = { jacket: "#f08a2c", pants: "#3b3f52", boots: "#3a2a1a", hat: "cap", cap: "#2f7a3a", hair: "#3a2a1a", skin: "#e8b88a" };
const KID_A: Outfit = { jacket: "#f08a2c", pants: "#3b5b9a", boots: "#f4f1ea", hat: "cap", cap: "#2f7a3a", build: "kid", hair: "#1a1a1a", skin: "#e8b88a" };
const KID_B: Outfit = { jacket: "#e2453c", pants: "#2f5f6a", boots: "#f4f1ea", hat: "cap", cap: "#ffc72c", build: "kid", hair: "#5a3b2a", skin: "#a06a42" };
const KID_C: Outfit = { jacket: "#2f7a3a", pants: "#f4f1ea", boots: "#f4f1ea", hat: "cap", cap: "#e2453c", build: "kid", hair: "#1a1a1a", skin: "#f0c8a0" };

// ---------------- the bear ----------------
// Wojtek drawn with the Pen API on the 600x1000 design canvas (soles at y=975).
// A real Syrian brown bear: big brown body, round ears, lighter tan snout and belly,
// small round paws. Three draw modes: "stand" (front view, on hind legs — the
// soldier bear), "quad" (side view, on all fours — the cub and the watching bear),
// "sit" (front view, sitting — the old zoo bear). Bronze mode recolours him for
// the statue (S8). The 3D shell/crate prop sits at his chest in world.ts.
export type BearOpts = {
  mode: "stand" | "march" | "quad" | "sit";
  phase?: number;      // walk-cycle phase 0..1 (march + quad walk)
  expr?: "neutral" | "smile" | "grin" | "shock";
  cap?: boolean;       // little olive army cap (S3 enlistment, S5 promotion)
  stripes?: boolean;   // corporal chevrons on the shoulder (S5 onward)
  bronze?: boolean;    // statue bronze (S8)
  wave?: boolean;      // salute / wave with the right paw (S5, S7)
  carry?: boolean;     // paws together at the chest, holding the shell/crate
};
const BEAR = { fur: "#7a5230", furDark: "#5f3d22", belly: "#a97c4e", snout: "#d9b48a", inner: "#c89a6a", nose: "#241726" };
const BRONZE = { fur: "#8a6a3f", furDark: "#6e5230", belly: "#a8875a", snout: "#b89a68", inner: "#a8875a", nose: "#3a2c1c" };

const bearFace = (p: Pen, c: typeof BEAR, hx: number, hy: number, r: number, expr: BearOpts["expr"], blink: number, cap: boolean) => {
  // round ears
  p.ell(hx - r * 0.82, hy - r * 0.78, r * 0.36, r * 0.36, c.fur);
  p.ell(hx + r * 0.82, hy - r * 0.78, r * 0.36, r * 0.36, c.fur);
  p.ell(hx - r * 0.82, hy - r * 0.78, r * 0.18, r * 0.18, c.inner);
  p.ell(hx + r * 0.82, hy - r * 0.78, r * 0.18, r * 0.18, c.inner);
  // head
  p.ell(hx, hy, r, r * 0.94, c.fur);
  // snout
  p.ell(hx, hy + r * 0.32, r * 0.5, r * 0.36, c.snout);
  p.ell(hx, hy + r * 0.18, r * 0.2, r * 0.13, c.nose);
  // eyes
  const er = expr === "shock" ? r * 0.13 : r * 0.09;
  const lid = blink > 0 ? 1 - blink : 1;
  if (lid > 0.05) {
    p.ell(hx - r * 0.38, hy - r * 0.12, er, er * lid, "#241726", 0);
    p.ell(hx + r * 0.38, hy - r * 0.12, er, er * lid, "#241726", 0);
  } else {
    p.line([[hx - r * 0.5, hy - r * 0.12], [hx - r * 0.26, hy - r * 0.12]], "#241726", 6);
    p.line([[hx + r * 0.26, hy - r * 0.12], [hx + r * 0.5, hy - r * 0.12]], "#241726", 6);
  }
  // mouth
  if (expr === "grin") p.arc(hx, hy + r * 0.42, r * 0.3, r * 0.22, 15, 165, 8);
  else if (expr === "smile") p.arc(hx, hy + r * 0.4, r * 0.22, r * 0.16, 15, 165, 7);
  else if (expr === "shock") p.ell(hx, hy + r * 0.52, r * 0.12, r * 0.16, "#5a2a22", 6);
  else p.arc(hx, hy + r * 0.4, r * 0.14, r * 0.1, 15, 165, 6);
  // little olive army cap
  if (cap) {
    p.ell(hx, hy - r * 0.72, r * 0.78, r * 0.34, "#5a6b3a", 0, 180, 360);
    p.ell(hx, hy - r * 0.62, r * 0.95, r * 0.1, "#4a5a2c", 6);
  }
};

const bearStand = (p: Pen, o: BearOpts, blink: number) => {
  const c = o.bronze ? BRONZE : BEAR;
  const ph = (o.phase ?? 0) * Math.PI * 2;
  const swing = o.mode === "march" ? Math.sin(ph) : 0;
  const bob = o.mode === "march" ? Math.abs(Math.sin(ph)) * 14 : 0;
  const dy = -bob;
  // hind legs (thick, with round feet)
  const lx = 245 + swing * 38, rx = 355 - swing * 38;
  p.line([[252, 760 + dy], [lx, 950 + dy]], c.fur, 46);
  p.line([[348, 760 + dy], [rx, 950 + dy]], c.fur, 46);
  p.ell(lx, 962 + dy, 48, 18, c.furDark);
  p.ell(rx, 962 + dy, 48, 18, c.furDark);
  // big round body + lighter belly
  p.ell(300, 600 + dy, 158, 225, c.fur);
  p.ell(300, 660 + dy, 112, 155, c.belly);
  // arms
  if (o.carry) {
    // paws together at the chest, gripping the shell/crate (the 3D prop sits there)
    p.line([[168, 470 + dy], [262, 640 + dy]], c.fur, 40);
    p.line([[432, 470 + dy], [338, 640 + dy]], c.fur, 40);
    p.ell(258, 648 + dy, 30, 26, c.furDark);
    p.ell(342, 648 + dy, 30, 26, c.furDark);
  } else if (o.wave) {
    // right paw raised in a salute / wave
    p.line([[168, 470 + dy], [148, 700 + dy]], c.fur, 40);
    p.ell(148, 712 + dy, 30, 26, c.furDark);
    p.line([[432, 470 + dy], [478, 300 + dy]], c.fur, 40);
    p.ell(482, 292 + dy, 30, 26, c.furDark);
  } else {
    p.line([[168, 470 + dy], [150, 720 + dy]], c.fur, 40);
    p.line([[432, 470 + dy], [450, 720 + dy]], c.fur, 40);
    p.ell(150, 732 + dy, 30, 26, c.furDark);
    p.ell(450, 732 + dy, 30, 26, c.furDark);
  }
  // corporal chevrons on the left shoulder
  if (o.stripes) {
    p.line([[196, 520 + dy], [222, 540 + dy], [248, 520 + dy]], "#d9b44a", 10);
    p.line([[196, 548 + dy], [222, 568 + dy], [248, 548 + dy]], "#d9b44a", 10);
  }
  bearFace(p, c, 300, 280 + dy, 118, o.expr ?? "neutral", blink, !!o.cap);
};

const bearQuad = (p: Pen, o: BearOpts, blink: number) => {
  const c = o.bronze ? BRONZE : BEAR;
  const ph = (o.phase ?? 0) * Math.PI * 2;
  const s1 = Math.sin(ph) * 26, s2 = Math.sin(ph + Math.PI) * 26;
  // four legs (front pair swings opposite to the back pair)
  p.line([[180, 700], [180 + s1, 950]], c.fur, 40);
  p.line([[270, 712], [270 + s2, 950]], c.fur, 40);
  p.line([[380, 712], [380 + s1, 950]], c.fur, 40);
  p.line([[450, 700], [450 + s2, 950]], c.fur, 40);
  for (const fx of [180 + s1, 270 + s2, 380 + s1, 450 + s2]) p.ell(fx, 962, 42, 16, c.furDark);
  // horizontal body + belly
  p.ell(310, 610, 215, 135, c.fur);
  p.ell(310, 660, 160, 90, c.belly);
  // tail
  p.ell(92, 580, 26, 24, c.furDark);
  bearFace(p, c, 490, 500, 88, o.expr ?? "neutral", blink, !!o.cap);
};

const bearSit = (p: Pen, o: BearOpts, blink: number) => {
  const c = o.bronze ? BRONZE : BEAR;
  // sitting: wide low body, folded hind legs at the sides
  p.ell(185, 905, 62, 42, c.furDark);
  p.ell(415, 905, 62, 42, c.furDark);
  p.ell(300, 700, 175, 200, c.fur);
  p.ell(300, 750, 120, 140, c.belly);
  // arms resting on the belly
  p.line([[168, 560], [210, 800]], c.fur, 40);
  p.line([[432, 560], [390, 800]], c.fur, 40);
  p.ell(212, 812, 30, 26, c.furDark);
  p.ell(388, 812, 30, 26, c.furDark);
  if (o.wave) { // waving a paw at his old friends
    p.line([[432, 560], [480, 380]], c.fur, 40);
    p.ell(484, 372, 30, 26, c.furDark);
  }
  bearFace(p, c, 300, 400, 115, o.expr ?? "smile", blink, false);
};

export const bearDraw = (p: Pen, o: BearOpts, blink = 0) => {
  if (o.mode === "quad") bearQuad(p, o, blink);
  else if (o.mode === "sit") bearSit(p, o, blink);
  else bearStand(p, o, blink);
};

/** a bear placement: scale ~1.05 for the adult (1.8 m tall, 500 lb), 0.55 for the cub */
const bearPlace = (cam: CamInfo, x: number, y: number, z: number, o: BearOpts, scale: number, t: number, key: string): Place => {
  const d = cam.pos.distanceTo(tmp.set(x, y + 1.2, z)) / scale;
  const [w, h, k] = tier(d);
  const phase = (t * 1.6) % 1;
  const opts: BearOpts = { ...o, phase };
  const kk = `BEAR|${key}|${o.mode}|${o.expr ?? "n"}|${o.cap ? "c" : ""}${o.stripes ? "s" : ""}${o.bronze ? "b" : ""}${o.wave ? "w" : ""}${o.carry ? "h" : ""}|${q(phase, 24)}`;
  return {
    key: kk, x, y, z, scale,
    draw: (p) => bearDraw(p, opts, lidAt(t, 4000)),
    size: [w, h, k],
  };
};

/** Wojtek on the supply path (hook / snap / deadpan / explanation). Position + pose
 *  from story.ts; the 3D shell/crate prop follows his chest in world.ts. */
const wojtekOnPath = (cam: CamInfo, t: number, f: number, out: Stage, expr: BearOpts["expr"], extra: Partial<BearOpts> = {}) => {
  const w = wojtekPath(f);
  const pose = wojtekPose(f);
  const carry = f < 326 || (f >= STOOD && f < LUCKILY) || (f >= UNLUCKILY && f < SO) || (f >= SO && f < AFTER);
  out.places.push(bearPlace(cam, w.x, D0, w.z, { mode: pose === "quad" ? "quad" : pose === "march" ? "march" : "stand", expr, carry, ...extra }, 1.05, t, "path"));
  blob(out, w.x, D0, w.z, 1.3);
};

/** soldiers marching FORWARD along a path (walk cycle + forward travel, never in place) */
const marchCrew = (cam: CamInfo, t: number, f: number, out: Stage, x0: number, z0: number, x1: number, z1: number, f0: number, f1: number, withCrates: boolean) => {
  const u = smooth((f - f0) / (f1 - f0));
  const crew: [Outfit, string, number, number, number][] = [
    [SOLDIER_O, "march1", 4010, -1.4, 1.0],
    [SOLDIER_B, "march2", 4011, 1.4, -1.0],
    [SOLDIER_C, "march3", 4012, 0, 2.2],
  ];
  for (const [o, key, i, ox, oz] of crew) {
    const x = x0 + (x1 - x0) * u + ox, z = z0 + (z1 - z0) * u + oz;
    const moving = u > 0.02 && u < 0.98;
    const dx = x1 - x0, dz = z1 - z0;
    const mirror = (dx * cam.right.x + dz * cam.right.z) < 0;
    out.places.push(person(cam, { i, o, okey: key }, x, D0, z, { side: moving, mirror },
      { mode: "stand", expr: withCrates ? "stern" : "neutral", blink: lidAt(t, i) },
      { mode: "march", phase: (t * 1.6 + i * 0.2) % 1, expr: withCrates ? "stern" : "neutral", blink: lidAt(t, i) }));
    blob(out, x, D0, z);
  }
};

/** a tight group of soldiers staring up / pointing (the 9:16 frame is narrow, so
 *  the group stays in a tight wedge — the petit f100 lesson). */
const soldierGroup = (cam: CamInfo, t: number, f: number, out: Stage, cx: number, cz: number, expr: Expr, pointAt: number) => {
  const group: [number, number, number, Outfit, string][] = [
    [cx, cz, 4020, SOLDIER_O, "grp1"],
    [cx - 0.7, cz + 1.6, 4021, SOLDIER_B, "grp2"],
    [cx + 0.7, cz + 1.6, 4022, SOLDIER_C, "grp3"],
    [cx - 0.4, cz + 3.2, 4023, SOLDIER_B, "grp4"],
    [cx + 0.5, cz + 3.4, 4024, SOLDIER_O, "grp5"],
  ];
  group.forEach(([x, z, i, o, key], k) => {
    out.places.push(person(cam, { i, o, okey: key }, x, D0, z, { side: false, mirror: false },
      { mode: "stand", expr, blink: lidAt(t, i, [pointAt / FPS]), headTilt: -0.08, wave: k === 2 && f >= pointAt - 2 ? 1 : undefined }, {}));
    blob(out, x, D0, z);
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
      if (f < 60) {
        // S1a: the money shot — Wojtek ALONE on the path from frame 0, shell in his
        // paws, guns behind him. He IS the subject.
        wojtekOnPath(cam, t, f, out, f >= SHELL - 2 ? "grin" : "neutral");
      } else if (f < 150) {
        // S1b: the soldiers, shocked faces staring at the bear, one pointing
        soldierGroup(cam, t, f, out, 0, 6, "shock", SHELL);
      } else {
        // S1c: the wide — the mountain + monastery, the guns, the truck, Wojtek mid-path
        wojtekOnPath(cam, t, f, out, "grin");
        soldierGroup(cam, t, f, out, 0, 8, "shock", SHELL);
      }
      break;
    case "setting":
      if (f < BOY) {
        // S2a: the Iran mountain pass — soldiers MARCH FORWARD along the dirt road
        // with the little cub trotting beside them
        marchCrew(cam, t, f, out, -50, 22, -36, 6, 326, 560, false);
        out.places.push(bearPlace(cam, -43 + 7 * smooth((f - 326) / (560 - 326)), D0, 12, { mode: "quad", expr: "smile", phase: (t * 1.8) % 1 }, 0.55, t, "cub"));
        blob(out, -43, D0, 12, 0.6);
      } else {
        // S2b: the soldier kneels (SIT mode), hands coins to the shepherd boy; the
        // cub sits beside them
        out.places.push(person(cam, { i: 4010, o: SOLDIER_O, okey: "kneel" }, -41, D0, 9, { side: false, mirror: false },
          { mode: "sit", expr: "smile", blink: lidAt(t, 4010, [BOY / FPS]) }, {}));
        blob(out, -41, D0, 9);
        out.places.push(person(cam, { i: 4030, o: BOY_O, okey: "boy" }, -39.6, D0, 9.4, { side: false, mirror: false },
          { mode: "stand", expr: "grin", blink: lidAt(t, 4030, [BOY / FPS]) }, {}));
        blob(out, -39.6, D0, 9.4);
        out.places.push(bearPlace(cam, -40.2, D0, 10.6, { mode: "sit", expr: "smile" }, 0.55, t, "cub2"));
        blob(out, -40.2, D0, 10.6, 0.6);
        out.places.push(person(cam, { i: 4011, o: SOLDIER_B, okey: "watch1" }, -42.4, D0, 10.8, { side: false, mirror: false },
          { mode: "stand", expr: "smile", blink: lidAt(t, 4011) }, {}));
        blob(out, -42.4, D0, 10.8);
      }
      break;
    case "action":
      if (f < 820) {
        // S3a: the camp — tents, flag, the enlistment table; soldiers march in
        marchCrew(cam, t, f, out, 34, 26, 40, 14, 640, 820, false);
        out.places.push(bearPlace(cam, 41.5, D0, 15.5, { mode: "stand", expr: "smile" }, 1.05, t, "camp"));
        blob(out, 41.5, D0, 15.5, 1.3);
      } else {
        // S3b: the officer hands Wojtek the paybook and puts the cap on his head;
        // soldiers cheer around them
        out.places.push(bearPlace(cam, 41, D0, 13, { mode: "stand", expr: "grin", cap: true }, 1.05, t, "enlist"));
        blob(out, 41, D0, 13, 1.3);
        out.places.push(person(cam, { i: 4040, o: OFFICER_O, okey: "officer" }, 39.6, D0, 13.4, { side: false, mirror: false },
          { mode: "stand", expr: "smile", blink: lidAt(t, 4040, [ENLISTED / FPS]), wave: f >= ENLISTED - 2 ? 1 : undefined }, {}));
        blob(out, 39.6, D0, 13.4);
        out.places.push(person(cam, { i: 4010, o: SOLDIER_O, okey: "cheer1" }, 42.6, D0, 14.6, { side: false, mirror: false },
          { mode: "stand", expr: "grin", blink: lidAt(t, 4010, [COMPANY / FPS]), wave: f >= COMPANY - 2 ? 1 : undefined }, {}));
        blob(out, 42.6, D0, 14.6);
        out.places.push(person(cam, { i: 4011, o: SOLDIER_B, okey: "cheer2" }, 39.4, D0, 15.2, { side: false, mirror: false },
          { mode: "stand", expr: "grin", blink: lidAt(t, 4011) }, {}));
        blob(out, 39.4, D0, 15.2);
      }
      break;
    case "snap":
      if (f < STOOD) {
        // S4a: soldiers haul crates along the supply path (marching FORWARD);
        // Wojtek watches on all fours at the path side.
        // QA FIX (2 Des 2026, still f1100): the old crew path (2,24)->(-1,4) started
        // BEHIND the S4a camera (z=22), so the soldiers were out of frame until
        // ~f1150 and Wojtek at (-6,8) was NEVER in frame (26-35 deg off-axis) —
        // the shot showed an empty path for 5 s while the narration described the
        // hauling. The crew now starts at (0,14), in frame from f993, and Wojtek
        // watches from (-2,12), just off the path, in frame for the whole shot.
        marchCrew(cam, t, f, out, 0, 14, -1, 4, 993, 1264, true);
        out.places.push(bearPlace(cam, -2, D0, 12, { mode: "quad", expr: "neutral" }, 1.05, t, "watch"));
        blob(out, -2, D0, 12, 1.3);
      } else if (f < 1380) {
        // S4b: the hard cut at "stood" — Wojtek stands and carries a crate,
        // the tracking camera follows him to the guns
        wojtekOnPath(cam, t, f, out, f >= COPIED - 2 ? "grin" : "neutral");
      } else {
        // S4c: the battle wide — Wojtek mid-path with the crate, soldiers hauling,
        // guns firing ahead
        wojtekOnPath(cam, t, f, out, "grin");
        marchCrew(cam, t, f, out, 3, 24, 1, 6, 1380, 1454, true);
      }
      break;
    case "deadpan":
      if (f < UNLUCKILY) {
        // S5a: the promotion — the officer pins stripes on Wojtek's shoulder;
        // Wojtek salutes (paw up)
        out.places.push(bearPlace(cam, 41, D0, 13, { mode: "stand", expr: "grin", cap: true, stripes: true, wave: f >= CORPORAL - 2 }, 1.05, t, "promo"));
        blob(out, 41, D0, 13, 1.3);
        out.places.push(person(cam, { i: 4040, o: OFFICER_O, okey: "officer" }, 39.6, D0, 13.4, { side: false, mirror: false },
          { mode: "stand", expr: "smile", blink: lidAt(t, 4040, [CORPORAL / FPS]) }, {}));
        blob(out, 39.6, D0, 13.4);
        out.places.push(person(cam, { i: 4010, o: SOLDIER_O, okey: "appl1" }, 42.6, D0, 14.6, { side: false, mirror: false },
          { mode: "stand", expr: "grin", blink: lidAt(t, 4010), wave: f >= CORPORAL - 2 ? 1 : undefined }, {}));
        blob(out, 42.6, D0, 14.6);
      } else {
        // S5b: unluckily, a corporal still carries shells — Wojtek marches with a
        // crate again, soldiers laughing beside him
        wojtekOnPath(cam, t, f, out, "smile", { cap: true, stripes: true });
        marchCrew(cam, t, f, out, 3, 20, 1, 8, UNLUCKILY, SO, true);
      }
      break;
    case "explain":
      if (f < CRATE2) {
        // S6a — THE CUTAWAY: Wojtek's paws gripping the crate, close-up.
        // Deliberately NO other people in frame (like the es puter cutaway).
        out.places.push(bearPlace(cam, 0, D0, 12, { mode: "stand", expr: "neutral", carry: true }, 1.05, t, "cutaway"));
        blob(out, 0, D0, 12, 1.3);
      } else {
        // S6b: Wojtek carries the crate; a soldier strains under a crate beside him
        wojtekOnPath(cam, t, f, out, "smile", { cap: true, stripes: true });
        // QA FIX (2 Des 2026, still f1950): the soldier used to walk at (2.2, 16-8u),
        // 4 m BEHIND Wojtek — right beside the tracking camera, 33 deg off-axis,
        // NEVER in frame. He now walks 2 m AHEAD-left of Wojtek (-2.2, w.z-2),
        // in frame for the whole shot, hauling toward the guns.
        const w = wojtekPath(f);
        const sx = -2.2, sz = w.z - 2;
        out.places.push(person(cam, { i: 4012, o: SOLDIER_C, okey: "strain" }, sx, D0, sz, { side: w.moving, mirror: cam.right.x < 0 },
          { mode: "stand", expr: "stern", blink: lidAt(t, 4012, [MAN / FPS]) },
          { mode: "march", phase: (t * 1.6 + 0.3) % 1, expr: "stern", blink: lidAt(t, 4012) }));
        blob(out, sx, D0, sz);
      }
      break;
    case "consequence":
      if (f < DIED) {
        // S7a: Edinburgh Zoo — Wojtek sits behind the low fence, MANY visitors
        // (kids + families) waving at him
        out.places.push(bearPlace(cam, -40, D0, 52, { mode: "sit", expr: "smile" }, 1.05, t, "zoo"));
        blob(out, -40, D0, 52, 1.3);
        const visitors: [number, number, number, Outfit, string, Expr][] = [
          [-42.5, 57, 4050, KID_A, "zoo1", "grin"],
          [-39, 57.5, 4051, KID_B, "zoo2", "laugh"],
          [-41, 58.5, 4052, CROWD_A, "zoo3", "smile"],
          [-38, 59, 4053, CROWD_C, "zoo4", "grin"],
          [-43.5, 59.5, 4054, KID_C, "zoo5", "smile"],
          [-40, 60, 4055, CROWD_E, "zoo6", "smile"],
        ];
        visitors.forEach(([x, z, i, o, key, expr], k) => {
          out.places.push(person(cam, { i, o, okey: key }, x, D0, z, { side: false, mirror: false },
            { mode: "stand", expr, blink: lidAt(t, i, [ZOO / FPS]), wave: k < 3 && f >= ZOO - 2 ? 1 : undefined }, {}));
          blob(out, x, D0, z);
        });
      } else {
        // S7b: old soldiers visit — Wojtek waves a paw back at his friends
        out.places.push(bearPlace(cam, -40, D0, 52, { mode: "sit", expr: "grin", wave: f >= STATUEW - 2 }, 1.05, t, "zoo2"));
        blob(out, -40, D0, 52, 1.3);
        const old: [number, number, number, Outfit, string][] = [
          [-42, 57, 4010, SOLDIER_O, "old1"],
          [-39.5, 57.5, 4011, SOLDIER_B, "old2"],
          [-38, 58.5, 4012, SOLDIER_C, "old3"],
        ];
        old.forEach(([x, z, i, o, key]) => {
          out.places.push(person(cam, { i, o, okey: key }, x, D0, z, { side: false, mirror: false },
            { mode: "stand", expr: "smile", blink: lidAt(t, i, [YEARS / FPS]), wave: f >= YEARS - 2 ? 1 : undefined }, {}));
          blob(out, x, D0, z);
        });
      }
      break;
    case "callback":
      if (f < ENDCARD_AT) {
        // S8a: echo of the hook in golden light — the bronze statue garden wide:
        // the bronze bear + bronze soldier walking together ON THE PLINTH (y=0.25)
        out.places.push(bearPlace(cam, 39, 0.25, 52, { mode: "stand", expr: "smile", bronze: true }, 1.05, t, "statue"));
        blob(out, 39, 0.25, 52, 1.3);
        out.places.push(person(cam, { i: 4040, o: BRONZE_SOLDIER_O, okey: "statue-soldier-bronze" }, 41.5, 0.25, 52, { side: false, mirror: false },
          { mode: "stand", expr: "smile", blink: lidAt(t, 4040) }, {}));
        blob(out, 41.5, 0.25, 52);
      } else {
        // S8b: the close-up — the bronze bear at sunset, grinning, as the last
        // words land. The END CARD (Subscribe / Like / Share) floats over the
        // last 5 s as an HTML overlay in WojtekBearEasy.tsx.
        out.places.push(bearPlace(cam, 40, 0.25, 52, { mode: "stand", expr: "grin", bronze: true }, 1.05, t, "statue2"));
        blob(out, 40, 0.25, 52, 1.3);
      }
      break;
    default: break;
  }
  return out;
};
export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
