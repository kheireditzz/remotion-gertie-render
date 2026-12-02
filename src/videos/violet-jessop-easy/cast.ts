// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for Violet Jessop.
// Violet in a NAVY stewardess uniform (S2-S5), in a WHITE nurse uniform with a
// red-cross cap (S6 Britannic), and as an OLDER woman with grey hair (S8); ship
// officers in navy, dock crowds and passengers in varied colours, nurses in white,
// and the mother who takes the baby on Carpathia. Cards live on the NOINK layer so
// the world ink pass never outlines their quads. Every crowd is 4-6 people, never
// one lonely figure (Kondo 1 Des 2026) — except the deliberate solitude beats:
// Violet ALONE in the water in the S1a hook close-up (she IS the subject, the money
// shot) and the S6c jump close-up.
// KUALITAS REFERENSI — VIDEO ES PUTER: characters are BIG in frame (medium/close-up
// dominant, 60-70% of frame height) — the cameras in story.ts sit close for that; the
// cast here keeps everyone whole and readable at those distances.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, fxShadow, fxContact,
  Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import {
  FPS, D0, SHOTS, smooth, clamp01, lifeboatPos, violetWaterY,
  LIVED, VIOLET2, OLYMPICW, COLLIDED, GASH, BABY, ICEBERGW, CARPATHIAW, UNLUCKILY, TOOTHBRUSH,
  MINE, JUMPED, KEEL, LIVES, SHE8, PEOPLE, MISS, FAILED,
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
/** Violet the stewardess — NAVY uniform, white cap, brown hair in a bun, pale skin */
const VIOLET: Outfit = { jacket: "#1f2a5a", pants: "#1f2a5a", boots: "#111111", hat: "cap", cap: "#f4f1ea", hair: "#5a3b2a", skin: "#f0c8a0" };
/** Violet the wartime nurse — WHITE uniform, white cap with a red cross */
const VIOLET_NURSE: Outfit = { jacket: "#f4f1ea", pants: "#f4f1ea", boots: "#111111", hat: "cap", cap: "#c8323a", hair: "#5a3b2a", skin: "#f0c8a0" };
/** Violet older — grey hair, teal jacket */
const VIOLET_OLD: Outfit = { jacket: "#2f5f6a", pants: "#3d4440", boots: "#111111", hat: "hair", hair: "#9a9a9a", skin: "#e8b88a" };
/** fellow stewardesses: navy with white caps, varied skin/hair */
const STEWARD_A: Outfit = { jacket: "#1f2a5a", pants: "#1f2a5a", boots: "#111111", hat: "cap", cap: "#f4f1ea", hair: "#1a1a1a", skin: "#8a5a3b" };
const STEWARD_B: Outfit = { jacket: "#2f3a6a", pants: "#2f3a6a", boots: "#111111", hat: "cap", cap: "#f4f1ea", hair: "#2a2a2a", skin: "#a06a42" };
/** ship's officer: navy + peaked cap */
const OFFICER: Outfit = { jacket: "#1f2a5a", pants: "#1f2a5a", boots: "#111111", hat: "cap", cap: "#1f2a5a", hair: "#1a1a1a", skin: "#e8b88a" };
/** nurses in white (Britannic) */
const NURSE_A: Outfit = { jacket: "#f4f1ea", pants: "#f4f1ea", boots: "#111111", hat: "cap", cap: "#f4f1ea", hair: "#3a2a1a", skin: "#a06a42" };
const NURSE_B: Outfit = { jacket: "#f4f1ea", pants: "#f4f1ea", boots: "#111111", hat: "cap", cap: "#c8323a", hair: "#1a1a1a", skin: "#f0c8a0" };
/** 1910s dock crowd / passengers: warm bright colours, varied */
const CROWD_A: Outfit = { jacket: "#e2453c", pants: "#2f5f6a", boots: "#3a2a1a", hat: "cap", cap: "#ffc72c", hair: "#1a1a1a", skin: "#e8b88a" };
const CROWD_B: Outfit = { jacket: "#2f7a3a", pants: "#f4f1ea", boots: "#3a2a1a", hat: "hair", hair: "#5a3b2a", skin: "#a06a42" };
const CROWD_C: Outfit = { jacket: "#ffc72c", pants: "#3b4a6b", boots: "#3a2a1a", hat: "cap", cap: "#e2453c", hair: "#1a1a1a", skin: "#f0c8a0" };
const CROWD_D: Outfit = { jacket: "#7a4a9a", pants: "#2f5f6a", boots: "#3a2a1a", hat: "hair", hair: "#2a2a2a", skin: "#8a5a3b" };
const CROWD_E: Outfit = { jacket: "#f08a2c", pants: "#3b3f52", boots: "#3a2a1a", hat: "cap", cap: "#2f7a3a", hair: "#3a2a1a", skin: "#e8b88a" };
const MOTHER: Outfit = { jacket: "#8c3b4a", pants: "#3b4a6b", boots: "#3a2a1a", hat: "hair", hair: "#5a3b2a", skin: "#f0c8a0" };
const KID_A: Outfit = { jacket: "#f08a2c", pants: "#3b5b9a", boots: "#f4f1ea", hat: "cap", cap: "#2f7a3a", build: "kid", hair: "#1a1a1a", skin: "#e8b88a" };
const KID_B: Outfit = { jacket: "#e2453c", pants: "#2f5f6a", boots: "#f4f1ea", hat: "cap", cap: "#ffc72c", build: "kid", hair: "#5a3b2a", skin: "#a06a42" };

/** Violet IN the water (hook S1a/S1c, jump S6c): waist-deep — the card's soles sit
 *  below the sea plane (violetWaterY), so only her head, shoulders and arms show.
 *  No blob — she is in the sea. */
const violetInWater = (cam: CamInfo, t: number, f: number, out: Stage, x: number, z: number, expr: Expr, wave?: number) => {
  out.places.push(person(cam, { i: 4000, o: VIOLET, okey: "violetwater" }, x, violetWaterY(f), z, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, 4000, [LIVED / FPS, KEEL / FPS]), wave }, {}));
};
/** Violet IN lifeboat 16 (S4c, S5a, S6b, S9): seated in the boat at lifeboatPos(f),
 *  holding the baby bundle (the bundle itself is a 3D prop in world.ts). She sits
 *  at +0.45 on the boat's near side so the crew (spread along the boat) never
 *  occludes her — QA stills f1139/f2441 had a crew member dead-centre in front of
 *  her, hiding her behind his head. */
const violetInBoat = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, wave?: number, outfit: Outfit = VIOLET, key = "violetboat") => {
  const b = lifeboatPos(f);
  out.places.push(person(cam, { i: 4000, o: outfit, okey: key }, b.x + 0.45, b.y + 0.1, b.z + 0.25, { side: false, mirror: false },
    { mode: "sit", expr, blink: lidAt(t, 4000, [BABY / FPS, CARPATHIAW / FPS, MISS / FPS]), wave }, {}));
};
/** the lifeboat's other survivors: 3 people seated in the boat, spread ALONG the
 *  boat's length at the same depth (z +0.25) so nobody sits in front of Violet. */
const boatCrew = (cam: CamInfo, t: number, f: number, out: Stage) => {
  const b = lifeboatPos(f);
  const crew: [number, number, Outfit, string, Expr][] = [
    [-1.35, 0.25, CROWD_B, "boat1", "nervous"],
    [-0.45, 0.25, CROWD_D, "boat2", "shock"],
    [1.35, 0.25, CROWD_E, "boat3", "nervous"],
  ];
  crew.forEach(([ox, oz, o, key, expr], k) => {
    out.places.push(person(cam, { i: 4010 + k, o, okey: key }, b.x + ox, b.y + 0.1, b.z + oz, { side: false, mirror: false },
      { mode: "sit", expr, blink: lidAt(t, 4010 + k) }, {}));
  });
};
/** Violet + 2 stewardesses WALK FORWARD along the dock (S2a). Walk cycle + forward
 *  travel, never in place. From (-6,24) to (-2,8) between VIOLET2 (331f) and
 *  OLYMPICW (566f). */
const violetWalk = (f: number) => {
  const u = smooth((f - VIOLET2) / (OLYMPICW - VIOLET2));
  return { x: -6 + 4 * u, z: 24 - 16 * u, moving: u > 0.02 && u < 0.98 };
};
const dockWalk = (cam: CamInfo, t: number, f: number, out: Stage) => {
  const w = violetWalk(f);
  const crew: [Outfit, string, number, number, number][] = [
    [VIOLET, "violetwalk", 4000, 0, 0],
    [STEWARD_A, "stewardawalk", 4001, -1.1, -1.66],
    [STEWARD_B, "stewardbwalk", 4002, 1.1, 1.66],
  ];
  for (const [o, key, i, ox, oz] of crew) {
    const x = w.x + ox, z = w.z + oz;
    const mirror = (0 * cam.right.x + -1 * cam.right.z) < 0; // walking -z
    out.places.push(person(cam, { i, o, okey: key }, x, D0, z, { side: w.moving, mirror },
      { mode: "stand", expr: "smile", blink: lidAt(t, i) },
      { mode: "march", phase: (t * 1.6 + i * 0.2) % 1, expr: "smile", blink: lidAt(t, i) }));
    blob(out, x, D0, z);
  }
};
/** the dock crowd pointing out to sea (S3): a TIGHT wedge (x -2..2, z 3..8.5) so the
 *  narrow 9:16 frame holds everyone. The main person is closest, big in frame. */
const dockCrowd = (cam: CamInfo, t: number, f: number, out: Stage, pointAt: number) => {
  const crowd: [number, number, number, Outfit, string, Expr][] = [
    [0, 3, 4012, CROWD_C, "dock3", "shock"],
    [-0.5, 4.8, 4010, CROWD_A, "dock1", "shock"],
    [0.5, 4.8, 4014, CROWD_E, "dock5", "nervous"],
    [-4, 6, 4011, CROWD_B, "dock2", "nervous"],
    [4, 7, 4013, CROWD_D, "dock4", "shock"],
    [-3, 10, 4015, KID_A, "dockkid", "shock"],
  ];
  crowd.forEach(([x, z, i, o, key, expr], k) => {
    out.places.push(person(cam, { i, o, okey: key }, x, D0, z, { side: false, mirror: false },
      { mode: "stand", expr, blink: lidAt(t, i, [pointAt / FPS]), headTilt: -0.08, wave: k === 2 && f >= pointAt - 2 ? 1 : undefined }, {}));
    blob(out, x, D0, z);
  });
};
/** older Violet WALKS FORWARD along the deck with crew (S8, golden). From (-4,18)
 *  to (-1,8) between SHE8 (2263f) and PEOPLE (2407f). */
const violetOldWalk = (f: number) => {
  const u = smooth((f - SHE8) / (PEOPLE - SHE8));
  return { x: -4 + 3 * u, z: 18 - 10 * u, moving: u > 0.02 && u < 0.98 };
};
const oldWalk = (cam: CamInfo, t: number, f: number, out: Stage) => {
  const w = violetOldWalk(f);
  const crew: [Outfit, string, number, number, number][] = [
    [VIOLET_OLD, "violetoldwalk", 4000, 0, 0],
    [OFFICER, "officerwalk", 4003, -1.6, 1.2],
    [STEWARD_A, "stewardoldwalk", 4001, 1.6, -1.2],
  ];
  for (const [o, key, i, ox, oz] of crew) {
    const x = w.x + ox, z = w.z + oz;
    const mirror = (0 * cam.right.x + -1 * cam.right.z) < 0;
    out.places.push(person(cam, { i, o, okey: key }, x, D0, z, { side: w.moving, mirror },
      { mode: "stand", expr: "smile", blink: lidAt(t, i) },
      { mode: "march", phase: (t * 1.6 + i * 0.2) % 1, expr: "smile", blink: lidAt(t, i) }));
    blob(out, x, D0, z);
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
      if (f < 60) {
        // S1a: the money shot — Violet ALONE in the water from frame 0, the sinking
        // Britannic behind her. She IS the subject.
        violetInWater(cam, t, f, out, 0, -8, f >= LIVED - 2 ? "smile" : "shock");
      } else if (f < 150) {
        // S1b: the wide — Violet in the water + two lifeboats full of survivors
        violetInWater(cam, t, f, out, 0, -8, "shock");
        // lifeboat A (port side) and B (starboard) with survivors — positions are
        // fixed here, the animated boat in world.ts is the S4/S5/S6 one
        const boats: [number, number, number][] = [[-6, -14, 4020], [6, -16, 4030]];
        boats.forEach(([bx, bz, base]) => {
          for (let k = 0; k < 4; k++) {
            const ox = (k % 2 ? 0.9 : -0.9), oz = k < 2 ? 0.7 : 1.5;
            const o = [CROWD_A, CROWD_B, CROWD_C, CROWD_D][k];
            out.places.push(person(cam, { i: base + k, o, okey: `wideboat${base + k}` }, bx + ox, 0.5, bz + oz, { side: false, mirror: false },
              { mode: "sit", expr: k % 2 ? "shock" : "nervous", blink: lidAt(t, base + k) }, {}));
          }
        });
      } else {
        // S1c: medium — Violet in the water + one lifeboat behind her
        violetInWater(cam, t, f, out, 0, -8, "smile");
        const b = lifeboatPos(0);
        void b;
        for (let k = 0; k < 3; k++) {
          const o = [CROWD_B, CROWD_D, CROWD_E][k];
          out.places.push(person(cam, { i: 4020 + k, o, okey: `hookboat${k}` }, -6 + (k % 2 ? 0.9 : -0.9), 0.5, -14 + (k < 2 ? 0.7 : 1.5), { side: false, mirror: false },
            { mode: "sit", expr: "nervous", blink: lidAt(t, 4020 + k) }, {}));
        }
      }
      break;
    case "setting":
      if (f < OLYMPICW) {
        // S2a: the dock wide — Violet + stewardesses WALK FORWARD along the dock
        dockWalk(cam, t, f, out);
      } else {
        // S2b: Violet looks up at the Olympic, pointing — the liner rises behind her
        out.places.push(person(cam, { i: 4000, o: VIOLET, okey: "violet" }, 0, D0, 6, { side: false, mirror: false },
          { mode: "stand", expr: "smile", blink: lidAt(t, 4000, [OLYMPICW / FPS]), headTilt: -0.1, wave: f >= OLYMPICW - 2 ? 1 : undefined }, {}));
        blob(out, 0, D0, 6);
        out.places.push(person(cam, { i: 4001, o: STEWARD_A, okey: "stewarda" }, -0.6, D0, 7.2, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 4001) }, {}));
        blob(out, -0.6, D0, 7.2);
        out.places.push(person(cam, { i: 4002, o: STEWARD_B, okey: "stewardb" }, 0.6, D0, 7.2, { side: false, mirror: false },
          { mode: "stand", expr: "smile", blink: lidAt(t, 4002) }, {}));
        blob(out, 0.6, D0, 7.2);
      }
      break;
    case "action":
      // S3: the dock crowd pointing at the collision — Violet at the front, pointing
      dockCrowd(cam, t, f, out, COLLIDED);
      out.places.push(person(cam, { i: 4000, o: VIOLET, okey: "violet" }, 0, D0, 2.2, { side: false, mirror: false },
        { mode: "stand", expr: "shock", blink: lidAt(t, 4000, [COLLIDED / FPS]), headTilt: -0.08, wave: f >= GASH - 2 ? 1 : undefined }, {}));
      blob(out, 0, D0, 2.2);
      break;
    case "snap":
      if (f < ICEBERGW) {
        // S4a: the Titanic's deck at night — Violet, the officer, passengers waiting
        // by the lifeboat davits (deck level y=4, near side z=-44)
        out.places.push(person(cam, { i: 4000, o: VIOLET, okey: "violet" }, -1, 4, -44, { side: false, mirror: false },
          { mode: "stand", expr: "nervous", blink: lidAt(t, 4000) }, {}));
        out.places.push(person(cam, { i: 4003, o: OFFICER, okey: "officer" }, 1, 4, -44.5, { side: false, mirror: false },
          { mode: "stand", expr: "stern", blink: lidAt(t, 4003) }, {}));
        const deck: [number, number, Outfit, string][] = [
          [-3, -43, CROWD_A, "deck1"], [3, -43.5, CROWD_B, "deck2"],
          [-4.5, -45, CROWD_C, "deck3"], [4.5, -45, CROWD_D, "deck4"],
        ];
        deck.forEach(([x, z, o, key], k) => {
          out.places.push(person(cam, { i: 4040 + k, o, okey: key }, x, 4, z, { side: false, mirror: false },
            { mode: "stand", expr: "nervous", blink: lidAt(t, 4040 + k) }, {}));
        });
      } else if (f < BABY) {
        // S4b: the iceberg — Violet and the officer on deck, staring at it
        out.places.push(person(cam, { i: 4000, o: VIOLET, okey: "violet" }, -1, 4, -44, { side: false, mirror: false },
          { mode: "stand", expr: "shock", blink: lidAt(t, 4000, [ICEBERGW / FPS]) }, {}));
        out.places.push(person(cam, { i: 4003, o: OFFICER, okey: "officer" }, 1, 4, -44.5, { side: false, mirror: false },
          { mode: "stand", expr: "stern", blink: lidAt(t, 4003) }, {}));
      } else {
        // S4c: the lifeboat close-up — Violet seated in lifeboat 16, holding the
        // baby bundle (the bundle is a 3D prop in world.ts) + 3 survivors
        violetInBoat(cam, t, f, out, "nervous");
        boatCrew(cam, t, f, out);
      }
      break;
    case "deadpan":
      if (f < UNLUCKILY) {
        // S5a: dawn — Violet in the lifeboat beside Carpathia, waving, survivors with her
        violetInBoat(cam, t, f, out, "smile", f >= CARPATHIAW - 2 ? 1 : undefined);
        boatCrew(cam, t, f, out);
      } else if (f < TOOTHBRUSH) {
        // S5b: Violet on Carpathia's deck (y=4), patting her empty pocket — the
        // mother steps in and takes the baby bundle (bundle hidden in world.ts
        // after f1420, when the mother reaches her)
        out.places.push(person(cam, { i: 4000, o: VIOLET, okey: "violet" }, 13, 4, -34, { side: false, mirror: false },
          { mode: "stand", expr: "nervous", blink: lidAt(t, 4000, [UNLUCKILY / FPS]), headTilt: 0.1, wave: f >= UNLUCKILY - 2 ? 1 : undefined }, {}));
        const mu = smooth((f - UNLUCKILY) / 50);
        out.places.push(person(cam, { i: 4050, o: MOTHER, okey: "mother" }, 13 + 2.5 - 2.5 * mu, 4, -34 + 1.5 - 1.5 * mu, { side: mu > 0.02 && mu < 0.98, mirror: false },
          { mode: "stand", expr: "smile", blink: lidAt(t, 4050) },
          { mode: "march", phase: (t * 1.6) % 1, expr: "smile", blink: lidAt(t, 4050) }));
        out.places.push(person(cam, { i: 4051, o: CROWD_B, okey: "carpathia1" }, 11, 4, -32.5, { side: false, mirror: false },
          { mode: "stand", expr: "smile", blink: lidAt(t, 4051) }, {}));
        out.places.push(person(cam, { i: 4052, o: CROWD_D, okey: "carpathia2" }, 15, 4, -32.5, { side: false, mirror: false },
          { mode: "stand", expr: "smile", blink: lidAt(t, 4052) }, {}));
      } else {
        // the mother has the baby and walks away; Violet watches, then shrugs
        out.places.push(person(cam, { i: 4000, o: VIOLET, okey: "violet" }, 13, 4, -34, { side: false, mirror: false },
          { mode: "stand", expr: "smile", blink: lidAt(t, 4000, [TOOTHBRUSH / FPS]), headTilt: 0.15 }, {}));
        const mu = smooth((f - TOOTHBRUSH) / 30);
        out.places.push(person(cam, { i: 4050, o: MOTHER, okey: "mother" }, 13 + 2 * mu, 4, -34 + 2 * mu, { side: true, mirror: false },
          { mode: "stand", expr: "smile", blink: lidAt(t, 4050) },
          { mode: "march", phase: (t * 1.6) % 1, expr: "smile", blink: lidAt(t, 4050) }));
      }
      break;
    case "britannic":
      if (f < MINE) {
        // S6a: the Britannic's deck — Violet the nurse + nurses and crew, calm before
        // the mine (deck level y=4, near side z=-48)
        out.places.push(person(cam, { i: 4000, o: VIOLET_NURSE, okey: "violetnurse" }, 2, 4, -48, { side: false, mirror: false },
          { mode: "stand", expr: "smile", blink: lidAt(t, 4000) }, {}));
        const deck: [number, number, Outfit, string][] = [
          [0, -47, NURSE_A, "nurse1"], [4, -47, NURSE_B, "nurse2"],
          [-2, -49, CROWD_A, "britcrew1"], [6, -49, CROWD_B, "britcrew2"],
        ];
        deck.forEach(([x, z, o, key], k) => {
          out.places.push(person(cam, { i: 4060 + k, o, okey: key }, x, 4, z, { side: false, mirror: false },
            { mode: "stand", expr: "neutral", blink: lidAt(t, 4060 + k) }, {}));
        });
      } else if (f < JUMPED) {
        // S6b: the lifeboat drifting toward the propellers — Violet the nurse in the
        // boat + 3 survivors, all staring at the spinning blades
        violetInBoat(cam, t, f, out, "shock", undefined, VIOLET_NURSE, "violetnurseboat");
        boatCrew(cam, t, f, out);
      } else {
        // S6c: Violet IN the water after the jump, shocked, the keel passing behind.
        // She jumps CLEAR of the lifeboat (9,-42) — QA still f1843 had her at the
        // boat's spot (13,-44), hidden behind it with her legs showing under the hull.
        violetInWater(cam, t, f, out, 9, -42, "shock");
      }
      break;
    case "explain":
      // S7 — THE CUTAWAY: Violet calm on a sunny promenade, three small ships behind
      // her on the sea; passers-by stroll the promenade (dense but neat)
      out.places.push(person(cam, { i: 4000, o: VIOLET, okey: "violet" }, 0, D0, 8, { side: false, mirror: false },
        { mode: "stand", expr: "smile", blink: lidAt(t, 4000, [LIVES / FPS]) }, {}));
      blob(out, 0, D0, 8);
      const prom: [number, number, Outfit, string, Expr][] = [
        [-2.5, 10, CROWD_A, "prom1", "smile"],
        [2.5, 10, CROWD_B, "prom2", "smile"],
        [-4, 12, CROWD_C, "prom3", "neutral"],
        [4, 12, CROWD_D, "prom4", "smile"],
        [-1.5, 13, KID_A, "promkid1", "grin"],
        [1.5, 13, KID_B, "promkid2", "grin"],
      ];
      prom.forEach(([x, z, o, key, expr], k) => {
        out.places.push(person(cam, { i: 4070 + k, o, okey: key }, x, D0, z, { side: false, mirror: false },
          { mode: "stand", expr, blink: lidAt(t, 4070 + k) }, {}));
        blob(out, x, D0, z);
      });
      break;
    case "consequence":
      // S8: older Violet WALKS FORWARD along the deck with crew, golden light
      oldWalk(cam, t, f, out);
      break;
    case "callback":
      // Switch to the Violet-only close-up at the S9b CAMERA cut (FAILED, 2534f),
      // NOT at ENDCARD_AT (2414f) — QA still f2441 caught the crew popping out
      // mid-wide-shot 7 frames after S9a started, leaving Violet alone in the boat.
      if (f < FAILED) {
        // S9a: echo of the hook in golden light — Violet in the lifeboat, waving,
        // survivors smiling with her
        violetInBoat(cam, t, f, out, "smile", f >= MISS - 2 ? 1 : undefined);
        boatCrew(cam, t, f, out);
      } else {
        // S9b: the close-up — Violet in the lifeboat at sunset, grinning, waving as
        // the last words land. The END CARD (Subscribe / Like / Share) floats over
        // the last 5 s as an HTML overlay in VioletJessopEasy.tsx.
        violetInBoat(cam, t, f, out, "grin", f >= FAILED - 2 ? 1 : undefined);
      }
      break;
    default: break;
  }
  return out;
};
export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
