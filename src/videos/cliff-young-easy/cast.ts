// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for Cliff Young 1983.
// Cliff in BLUE DENIM OVERALLS + straw hat (his real start-line look), grey hair and
// moustache; the pros in bright modern racing singlets; MANY Australian roadside
// crowds cheering, and runners asleep on camp mats. Cards live on the NOINK layer so
// the world ink pass never outlines their quads. Every crowd is 4-6 people, never one
// lonely figure (Kondo 1 Des 2026) — except the deliberate solitude beats: Cliff
// ALONE shuffling in the S1a hook close-up (he IS the subject, the money shot) and
// the clean feet cutaway (S6a, no people at all — like the es puter cutaway).
// KUALITAS REFERENSI — VIDEO ES PUTER: characters are BIG in frame (medium/close-up
// dominant, 60-70% of frame height) — the cameras in story.ts sit close for that; the
// cast here keeps everyone whole and readable at those distances.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, fxShadow, fxContact,
  Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import {
  FPS, D0, SHOTS, smooth, clamp01, lightAt, cliffX, cliffZ, cliffMoving, proSprintX, proLeadX,
  STOPPED, WIN, IN, MAY, PROFESSIONALS, WORKBOOTS, GUN, NIGHTFALL, SLEEP, BUT, WOKE, MORNING,
  SHUFFLED2, SLEPT, FRONT, LUCKILY, UNLUCKILY, SO, SHUFFLE, BOX, AFTER, MELBOURNE2,
  TEN, RECORD, PRIZE, WHEN2, MONEY, AWAY, SHEEP, STORM, LONG, ENDCARD_AT,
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
/** Cliff Young — BLUE DENIM OVERALLS (his real look), brown work boots, straw
 *  hat (cap in straw colour), grey hair + grey moustache, weathered skin. */
const CLIFF: Outfit = { jacket: "#3b5b9a", pants: "#3b5b9a", boots: "#5a3b2a", hat: "cap", cap: "#d8b96a", hair: "#b8b8b8", moustache: "#b8b8b8", skin: "#e8b88a" };
/** the professional runners: bright modern racing singlets, white shorts, white shoes */
const PRO_A: Outfit = { jacket: "#e2453c", pants: "#f4f1ea", boots: "#f4f1ea", hat: "hair", hair: "#1a1a1a", skin: "#e8b88a" };
const PRO_B: Outfit = { jacket: "#ffc72c", pants: "#2f3a4a", boots: "#f4f1ea", hat: "hair", hair: "#2a2a2a", skin: "#a06a42" };
const PRO_C: Outfit = { jacket: "#2f7a3a", pants: "#f4f1ea", boots: "#f4f1ea", hat: "hair", hair: "#5a3b2a", skin: "#f0c8a0" };
const PRO_D: Outfit = { jacket: "#2f5f9a", pants: "#3b3f52", boots: "#f4f1ea", hat: "hair", hair: "#1a1a1a", skin: "#8a5a3b" };
const PROS = [PRO_A, PRO_B, PRO_C, PRO_D];
/** Australian roadside crowds: warm bright colours, varied */
const CROWD_A: Outfit = { jacket: "#e2453c", pants: "#2f5f6a", boots: "#3a2a1a", hat: "cap", cap: "#ffc72c", hair: "#1a1a1a", skin: "#e8b88a" };
const CROWD_B: Outfit = { jacket: "#2f7a3a", pants: "#f4f1ea", boots: "#3a2a1a", hat: "hair", hair: "#5a3b2a", skin: "#a06a42" };
const CROWD_C: Outfit = { jacket: "#ffc72c", pants: "#3b4a6b", boots: "#3a2a1a", hat: "cap", cap: "#e2453c", hair: "#1a1a1a", skin: "#f0c8a0" };
const CROWD_D: Outfit = { jacket: "#7a4a9a", pants: "#2f5f6a", boots: "#3a2a1a", hat: "hair", hair: "#2a2a2a", skin: "#8a5a3b" };
const CROWD_E: Outfit = { jacket: "#f08a2c", pants: "#3b3f52", boots: "#3a2a1a", hat: "cap", cap: "#2f7a3a", hair: "#3a2a1a", skin: "#e8b88a" };
const KID_A: Outfit = { jacket: "#f08a2c", pants: "#3b5b9a", boots: "#f4f1ea", hat: "cap", cap: "#2f7a3a", build: "kid", hair: "#1a1a1a", skin: "#e8b88a" };
const KID_B: Outfit = { jacket: "#e2453c", pants: "#2f5f6a", boots: "#f4f1ea", hat: "cap", cap: "#ffc72c", build: "kid", hair: "#5a3b2a", skin: "#a06a42" };
const KID_C: Outfit = { jacket: "#2f7a3a", pants: "#f4f1ea", boots: "#f4f1ea", hat: "cap", cap: "#e2453c", build: "kid", hair: "#1a1a1a", skin: "#f0c8a0" };

/** Cliff ON the road (position + pose from story.ts). The shuffle is a quick
 *  low march (phase 2.0/s) that TRAVELS forward along the road — never in place.
 *  Side view while moving (mirror = travelling with the camera's right), front
 *  view while standing. */
const cliffOnRoad = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, wave?: number) => {
  const x = cliffX(f), z = cliffZ(f);
  const moving = cliffMoving(f);
  const mirror = cam.right.x < 0; // travelling +x: mirror so the side view faces +x
  out.places.push(person(cam, { i: 3000, o: CLIFF, okey: "cliff" }, x, D0, z, { side: moving, mirror },
    { mode: moving ? "march" : "stand", expr, blink: lidAt(t, 3000, [STOPPED / FPS, WOKE / FPS, LONG / FPS]), wave },
    { mode: "march", phase: (t * 2.0) % 1, expr, blink: lidAt(t, 3000) }));
  blob(out, x, D0, z);
};

/** the start line-up: Cliff at the arch in overalls, 4 pros in bright singlets
 *  beside him, a crowd behind at the roadside. */
const startLineup = (cam: CamInfo, t: number, f: number, out: Stage) => {
  out.places.push(person(cam, { i: 3000, o: CLIFF, okey: "cliff" }, -70, D0, 0, { side: false, mirror: false },
    { mode: "stand", expr: f >= PROFESSIONALS - 2 ? "grin" : "neutral", blink: lidAt(t, 3000, [PROFESSIONALS / FPS]) }, {}));
  blob(out, -70, D0, 0);
  const lanes = [-2.2, -1.1, 1.1, 2.2];
  lanes.forEach((z, i) => {
    out.places.push(person(cam, { i: 3010 + i, o: PROS[i], okey: "pro" + i }, -70, D0, z, { side: false, mirror: false },
      { mode: "stand", expr: "neutral", blink: lidAt(t, 3010 + i) }, {}));
    blob(out, -70, D0, z);
  });
  roadCrowd(cam, t, f, out, -70, false);
};

/** the sprint pack: 4 pros sprinting ahead in lanes, Cliff shuffling behind them. */
const sprintPack = (cam: CamInfo, t: number, f: number, out: Stage) => {
  const lanes = [-1.5, -0.5, 0.5, 1.5];
  lanes.forEach((z, i) => {
    const x = proSprintX(f, i);
    const mirror = cam.right.x < 0;
    out.places.push(person(cam, { i: 3010 + i, o: PROS[i], okey: "pro" + i }, x, D0, z, { side: true, mirror },
      { mode: "stand", expr: "stern", blink: lidAt(t, 3010 + i) },
      { mode: "march", phase: (t * 2.6 + i * 0.2) % 1, expr: "stern", blink: lidAt(t, 3010 + i) }));
    blob(out, x, D0, z);
  });
  cliffOnRoad(cam, t, f, out, "stern");
};

/** the night camp: 4 pros LYING on mats beside the road (FALL mode), asleep.
 *  Cliff's mat is at (22, 8): in S4a he sits up there, then stands and walks
 *  to the road (cliffZ handles the move; cliffX handles the shuffle on). */
const campSleepers = (cam: CamInfo, t: number, f: number, out: Stage, withCliffMat: boolean) => {
  const mats: [number, number, number][] = [
    [20, 8.8, 3010], [24, 7.2, 3011], [26, 8.5, 3012], [18.5, 7.5, 3013],
  ];
  mats.forEach(([x, z, i]) => {
    // "fall" draws the body lying on its back — the sprite must be ROLLED 90 deg
    // (roll = PI/2, head to screen-left) or it renders upright with legs splayed.
    // Pivot shifted +1.0 m so the ~1.9 m lying body stays centred on the mat.
    out.places.push(person(cam, { i, o: PROS[i % 4], okey: "prosleeper" + i }, x + 1.0, 0.06, z, { side: false, mirror: false },
      { mode: "fall", expr: "neutral", blink: 0 }, {}, 1, Math.PI / 2));
  });
  if (withCliffMat && f < MORNING) {
    // Cliff still on his mat: sitting up from "woke" (1157f), lying before that
    const lying = f < WOKE - 2;
    out.places.push(person(cam, { i: 3000, o: CLIFF, okey: "cliff" }, lying ? 23 : 22, 0.06, 8, { side: false, mirror: false },
      { mode: lying ? "fall" : "sit", expr: lying ? "neutral" : "shock", blink: lidAt(t, 3000, [WOKE / FPS]) }, {}, 1, lying ? Math.PI / 2 : 0));
  }
};

/** a roadside crowd: 6 people in a TIGHT wedge around centre x, on both sides
 *  of the road (z +-5), cheering and waving — the 9:16 frame is narrow, so a
 *  spread-out crowd falls out of frame. */
const roadCrowd = (cam: CamInfo, t: number, f: number, out: Stage, cx: number, happy = true) => {
  const crowd: [number, number, number, Outfit, string, Expr][] = [
    [cx, -5, 3020, CROWD_C, "crowd3", happy ? "grin" : "shock"],
    [cx - 1.5, 5, 3021, CROWD_A, "crowd1", happy ? "grin" : "shock"],
    [cx + 1.5, 5, 3022, CROWD_E, "crowd5", happy ? "smile" : "nervous"],
    [cx - 3, -5, 3023, CROWD_B, "crowd2", happy ? "smile" : "nervous"],
    [cx + 3, -5, 3024, CROWD_D, "crowd4", happy ? "smile" : "shock"],
    [cx + 2.5, 5, 3025, KID_A, "crowdkid", happy ? "grin" : "shock"],
  ];
  crowd.forEach(([x, z, i, o, key, expr], k) => {
    out.places.push(person(cam, { i, o, okey: key }, x, D0, z, { side: false, mirror: false },
      { mode: "stand", expr, blink: lidAt(t, i, [FRONT / FPS]), wave: k === 0 && f >= FRONT - 2 ? 1 : undefined }, {}));
    blob(out, x, D0, z);
  });
};

/** the money handover (S8a): Cliff stands at the finish handing banknotes to
 *  two runners, who smile. The cash stack is a 3D prop in world.ts. */
const moneyHandover = (cam: CamInfo, t: number, f: number, out: Stage) => {
  out.places.push(person(cam, { i: 3000, o: CLIFF, okey: "cliff" }, 72.5, D0, 0.5, { side: false, mirror: false },
    { mode: "stand", expr: "grin", blink: lidAt(t, 3000, [MONEY / FPS]), wave: f >= AWAY - 2 ? 1 : undefined }, {}));
  blob(out, 72.5, D0, 0.5);
  out.places.push(person(cam, { i: 3010, o: PRO_A, okey: "proA" }, 71, D0, 2, { side: false, mirror: false },
    { mode: "stand", expr: "grin", blink: lidAt(t, 3010) }, {}));
  blob(out, 71, D0, 2);
  out.places.push(person(cam, { i: 3011, o: PRO_B, okey: "proB" }, 74, D0, -1.2, { side: false, mirror: false },
    { mode: "stand", expr: "smile", blink: lidAt(t, 3011) }, {}));
  blob(out, 74, D0, -1.2);
};

/** everything with a face in shot `id` at time t (frame f) */
export const stage = (id: number, t: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1];
  LNAME = lightAt(id, f);
  findSun(cam, SUN);
  void smooth;
  switch (s.crowd) {
    case "hook":
      if (f < 60) {
        // S1a: the money shot — Cliff ALONE shuffling past a pro in the rain at
        // night, the pro just ahead of him staring back in disbelief. He IS the subject.
        cliffOnRoad(cam, t, f, out, f >= STOPPED - 2 ? "grin" : "stern");
        const px = cliffX(f) + 1.2;
        out.places.push(person(cam, { i: 3010, o: PRO_A, okey: "proA" }, px, D0, 0.8, { side: false, mirror: false },
          { mode: "stand", expr: "shock", blink: lidAt(t, 3010, [STOPPED / FPS]) }, {}));
        blob(out, px, D0, 0.8);
      } else if (f < 150) {
        // S1b: the pros' shocked faces up close
        out.places.push(person(cam, { i: 3010, o: PRO_A, okey: "proA" }, -6.5, D0, 0.8, { side: false, mirror: false },
          { mode: "stand", expr: "shock", blink: lidAt(t, 3010, [STOPPED / FPS]) }, {}));
        blob(out, -6.5, D0, 0.8);
        out.places.push(person(cam, { i: 3011, o: PRO_B, okey: "proB" }, -5.5, D0, -0.6, { side: false, mirror: false },
          { mode: "stand", expr: "shock", blink: lidAt(t, 3011) }, {}));
        blob(out, -5.5, D0, -0.6);
      } else {
        // S1c: the wide — the night road, Cliff ahead, crowds at the edges
        cliffOnRoad(cam, t, f, out, "grin");
        roadCrowd(cam, t, f, out, 4);
      }
      break;
    case "setting":
      if (f < 589) {
        // S2a: the start line wide — Cliff in overalls, pros in bright gear, crowd
        startLineup(cam, t, f, out);
      } else {
        // S2b: Cliff at the line, grinning (no teeth) — the pros beside him
        out.places.push(person(cam, { i: 3000, o: CLIFF, okey: "cliff" }, -70, D0, 0, { side: false, mirror: false },
          { mode: "stand", expr: "grin", blink: lidAt(t, 3000, [WORKBOOTS / FPS]) }, {}));
        blob(out, -70, D0, 0);
        out.places.push(person(cam, { i: 3010, o: PRO_A, okey: "proA" }, -70, D0, -1.6, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 3010) }, {}));
        blob(out, -70, D0, -1.6);
        out.places.push(person(cam, { i: 3011, o: PRO_B, okey: "proB" }, -70, D0, 1.6, { side: false, mirror: false },
          { mode: "stand", expr: "smile", blink: lidAt(t, 3011) }, {}));
        blob(out, -70, D0, 1.6);
      }
      break;
    case "action":
      if (f < NIGHTFALL) {
        // S3a: the gun — the pros sprint ahead in lanes, Cliff shuffles behind
        sprintPack(cam, t, f, out);
      } else {
        // S3b: nightfall — the camp: runners asleep on mats, Cliff shuffling
        // slowly past in the background on the road
        campSleepers(cam, t, f, out, false);
        cliffOnRoad(cam, t, f, out, "stern");
      }
      break;
    case "snap":
      if (f < 1255) {
        // S4a1: 2 a.m. — Cliff sits up on his mat, then stands; sleepers stay down
        campSleepers(cam, t, f, out, true);
        if (f >= MORNING) cliffOnRoad(cam, t, f, out, "shock");
      } else if (f < SLEPT) {
        // S4a2: Cliff shuffles past the sleepers on the road (camera tracks him)
        // FIX (koordinator batch malam, 3 Des 2026): sleepers HARUS tetap ada
        // selama glide kamera 30 frame ini — sebelumnya mereka hilang pop di
        // f1255 karena cabang ini tidak memanggil campSleepers, padahal kamera
        // masih membingkai perkemahan di awal glide (terlihat di render v1:
        // f1250 ada sleepers, f1260 matras kosong). Mereka keluar frame secara
        // alami saat kamera bergeser ke jalan, bukan menghilang tiba-tiba.
        campSleepers(cam, t, f, out, false);
        cliffOnRoad(cam, t, f, out, "grin");
      } else if (f < 1461) {
        // S4b: day — Cliff leading the road, crowds cheering
        cliffOnRoad(cam, t, f, out, "smile");
        roadCrowd(cam, t, f, out, 40);
      } else {
        // S4c: the close-up — Cliff grinning as he shuffles
        cliffOnRoad(cam, t, f, out, "grin");
      }
      break;
    case "deadpan":
      if (f < UNLUCKILY) {
        // S5a: Cliff shuffles on along the dawn road
        cliffOnRoad(cam, t, f, out, "neutral");
      } else {
        // S5b: the FEET close-up — same placement, the low camera does the work
        cliffOnRoad(cam, t, f, out, "neutral");
      }
      break;
    case "explain":
      // S6 — THE CUTAWAY: Cliff shuffling, feet low (S6a) then medium (S6b).
      // Deliberately NO other people in frame (like the es puter cutaway). The
      // sliding box is a 3D prop in world.ts.
      cliffOnRoad(cam, t, f, out, "smile");
      break;
    case "consequence":
      if (f < 2191) {
        // S7a: the finish line wide — Cliff shuffles toward the arch, crowd cheering,
        // two exhausted pros trailing far behind
        cliffOnRoad(cam, t, f, out, "grin");
        roadCrowd(cam, t, f, out, 70);
        const tired: [number, Outfit, string][] = [[66, PRO_C, "proC"], [65, PRO_D, "proD"]];
        tired.forEach(([x, o, key], i) => {
          out.places.push(person(cam, { i: 3040 + i, o, okey: key }, x, D0, i ? -1.5 : 1.5, { side: true, mirror: cam.right.x < 0 },
            { mode: "stand", expr: "dazed", blink: lidAt(t, 3040 + i) },
            { mode: "march", phase: (t * 1.2 + i * 0.3) % 1, expr: "dazed", blink: lidAt(t, 3040 + i) }));
          blob(out, x, D0, i ? -1.5 : 1.5);
        });
      } else {
        // S7b: Cliff crosses the line up close, crowd cheering
        cliffOnRoad(cam, t, f, out, "grin", f >= RECORD - 2 ? 1 : undefined);
        roadCrowd(cam, t, f, out, 72);
      }
      break;
    case "callback":
      if (f < 2387) {
        // S8a: the money handover at the finish in golden light
        moneyHandover(cam, t, f, out);
      } else {
        // S8b: the farm — Cliff shuffling across his fields, sheep ahead (3D props
        // in world.ts). The END CARD floats over the last 5 s as an HTML overlay.
        cliffOnRoad(cam, t, f, out, "grin", f >= LONG - 2 ? 1 : undefined);
      }
      break;
    default: break;
  }
  return out;
};
export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
