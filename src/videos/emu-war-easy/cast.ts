// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for the Emu War.
// Major Meredith (khaki, slouch hat, moustache, stout), Australian soldiers (khaki +
// slouch hat + rifles), and the veteran wheat farmers (wide-brim hats + hammers).
// Cards live on the NOINK layer so the world ink pass never outlines their quads.
// Every crowd is 3-5 people, never one lonely figure (Kondo 1 Des 2026) — except the
// deliberate solitude beats: the single shocked soldier in the S1a hook close-up (the
// charging flock is the subject) and the hero emu alone in the S8b close-up.
// KUALITAS REFERENSI — VIDEO ES PUTER: characters are BIG in frame (medium/close-up
// dominant, 60-70% of frame height) — the cameras in story.ts sit close for that; the
// cast here keeps everyone whole and readable at those distances.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, fxShadow, fxContact,
  Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import {
  FPS, D0, SHOTS, smooth, clamp01, LOST, FENCES, MARCHED, SCATTERED, JAMMED,
  LUCKILY, UNLUCKILY, SPLITS, FENCES2, WON, MEREDITH, VICTORY, JAMMED2, HERE,
  marchAt, lineAt, leaveAt, TRUCK as TRUCK_POS,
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
/** Major Meredith: khaki, slouch hat, moustache, stout — he commands, his men carry the guns */
const MEREDITH_O: Outfit = { jacket: "#8a7a52", pants: "#6a5a3a", boots: "#4a3426", hat: "slouch", belt: "#f1efe6", buttons: "#e8c45a", moustache: "#4a3020", skin: "#f5c9a0", build: "stout" };
/** Australian soldier: khaki uniform + slouch hat + rifle slung at the shoulder */
const SOLDIER_O: Outfit = { jacket: "#8a7a52", pants: "#6a5a3a", boots: "#4a3426", hat: "slouch", belt: "#f1efe6", buttons: "#d9dde0", rifle: true };
const SKINS = ["#ffe2c2", "#f5c9a0", "#ecd0b6", "#c99067"];
const soldier = (v = 0): Outfit => ({ ...SOLDIER_O, skin: SKINS[v % 4] });
/** veteran wheat farmer: dusty shirt + slouch hat, sleeves rolled for fence work */
const FARMER_SHIRTS = ["#a8875a", "#b0a080", "#8a7a5a", "#c0a878", "#9a8a6a"];
const farmer = (v = 0): Outfit => ({
  jacket: FARMER_SHIRTS[v % FARMER_SHIRTS.length], pants: "#5a4a35", boots: "#4a3426",
  hat: "slouch", skin: SKINS[(v + 1) % 4],
});

/** soldiers marching FORWARD (never treadmill) in the action — they really advance */
const marchCrew = (cam: CamInfo, t: number, f: number, out: Stage) => {
  for (let k = 0; k < 3; k++) {
    const p = marchAt(f, k), i = 3010 + k;
    const mirror = cam.right.z > 0; // marching -z: mirror when -z is camera-left
    out.places.push(person(cam, { i, o: soldier(k), okey: `march${k}` }, p.x, D0, p.z, { side: p.moving, mirror },
      { mode: "stand", expr: f >= MARCHED - 2 ? "stern" : "neutral", blink: lidAt(t, i, [MARCHED / FPS]) },
      { mode: "march", phase: (t * 1.6 + k * 0.2) % 1, expr: f >= MARCHED - 2 ? "stern" : "neutral", blink: lidAt(t, i, [MARCHED / FPS]) }));
    blob(out, p.x, D0, p.z);
  }
};

/** the straight soldier line in the explanation (S6b): 4 men marching in a line, +x */
const lineCrew = (cam: CamInfo, t: number, f: number, out: Stage) => {
  for (let k = 0; k < 4; k++) {
    const p = lineAt(f, k), i = 3020 + k;
    const mirror = cam.right.x < 0; // marching +x: mirror when +x is camera-left
    out.places.push(person(cam, { i, o: soldier(k + 1), okey: `line${k}` }, p.x, D0, p.z, { side: p.moving, mirror },
      { mode: "stand", expr: "stern", blink: lidAt(t, i) },
      { mode: "march", phase: (t * 0.55 + k * 0.37) % 1, expr: "stern", blink: lidAt(t, i) }));
    blob(out, p.x, D0, p.z);
  }
};

/** the departing soldiers walk to the truck and away in S7a */
const leaveCrew = (cam: CamInfo, t: number, f: number, out: Stage) => {
  for (let k = 0; k < 3; k++) {
    const p = leaveAt(f, k), i = 3030 + k;
    const mirror = 14 * cam.right.x + 3 * cam.right.z < 0;
    out.places.push(person(cam, { i, o: soldier(k + 2), okey: `leave${k}` }, p.x, D0, p.z, { side: p.moving, mirror },
      { mode: "stand", expr: "neutral", blink: lidAt(t, i) },
      { mode: "march", phase: (t * 0.55 + k * 0.37) % 1, expr: "neutral", blink: lidAt(t, i) }));
    blob(out, p.x, D0, p.z);
  }
};

/** farmers hammering the fence posts back upright (S7b) — hammers swing for real */
const fenceCrew = (cam: CamInfo, t: number, f: number, out: Stage) => {
  const spots: [number, number, number][] = [[10, -0.5, 3040], [12, -0.5, 3041], [14, -0.5, 3042], [16, -0.5, 3043]];
  spots.forEach(([x, z, i], k) => {
    const phase = Math.sin(f * 0.25 + k * 1.5) * 0.5 + 0.5; // hammer strike 0 (raised) .. 1 (struck)
    out.places.push(person(cam, { i, o: farmer(k), okey: `fence${k}` }, x, D0, z, { side: false, mirror: false },
      { mode: "stand", expr: f >= FENCES2 - 2 ? "stern" : "neutral", prop: ["hammer", phase], blink: lidAt(t, i, [FENCES2 / FPS]) }, {}));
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
      // the money shot: the emu flock is ALREADY charging at the camera from frame 0;
      // one shocked soldier stands at the frame edge by the truck. S1b (f>=90) widens
      // to Meredith + two soldiers by the truck, a farmer watching from the fence.
      if (f < 90) {
        out.places.push(person(cam, { i: 3001, o: soldier(0), okey: "shock1" }, 0.9, D0, -1, { side: false, mirror: false },
          { mode: "stand", expr: "shock", blink: lidAt(t, 3001, [LOST / FPS]), headTilt: -0.1 }, {}));
        blob(out, 0.9, D0, -1);
      } else {
        out.places.push(person(cam, { i: 3000, o: MEREDITH_O, okey: "meredith" }, 4.5, D0, -4.5, { side: false, mirror: false },
          { mode: "stand", expr: f >= LOST - 2 ? "shock" : "stern", blink: lidAt(t, 3000, [LOST / FPS, MEREDITH / FPS]), wave: f >= MEREDITH - 2 ? 1 : undefined }, {}));
        blob(out, 4.5, D0, -4.5);
        out.places.push(person(cam, { i: 3001, o: soldier(0), okey: "shock1" }, 3, D0, -4, { side: false, mirror: false },
          { mode: "stand", expr: "shock", blink: lidAt(t, 3001, [LOST / FPS]) }, {}));
        blob(out, 3, D0, -4);
        out.places.push(person(cam, { i: 3002, o: soldier(1), okey: "shock2" }, 5.5, D0, -4.5, { side: false, mirror: false },
          { mode: "stand", expr: "shock", blink: lidAt(t, 3002, [LOST / FPS]) }, {}));
        blob(out, 5.5, D0, -4.5);
        out.places.push(person(cam, { i: 3003, o: farmer(0), okey: "farmwatch" }, 6.5, D0, -3.5, { side: false, mirror: false },
          { mode: "stand", expr: "shock", blink: lidAt(t, 3003, [LOST / FPS]) }, {}));
        blob(out, 6.5, D0, -3.5);
      }
      break;
    case "setting":
      if (f < 380) {
        // the wheat field wide: 5 farmers along the fence line watching the emus
        // trample their wheat — they go from worried to shocked at "fences"
        const spots: [number, number, number][] = [[-8, -0.5, 3004], [-4, -0.5, 3005], [0, -0.5, 3006], [4, -0.5, 3007], [8, -0.5, 3008]];
        spots.forEach(([x, z, i], k) => {
          out.places.push(person(cam, { i, o: farmer(k), okey: `field${k}` }, x, D0, z, { side: false, mirror: false },
            { mode: "stand", expr: f >= FENCES - 2 ? "shock" : "nervous", blink: lidAt(t, i, [FENCES / FPS]) }, {}));
          blob(out, x, D0, z);
        });
      } else {
        // the fence smashes ON SCREEN: 3 farmers at the broken centre posts, shocked,
        // a soldier pointing at the gap where the rabbits hop through
        const spots: [number, number, number][] = [[-3, -0.5, 3004], [0, -0.5, 3006], [3, -0.5, 3007]];
        spots.forEach(([x, z, i], k) => {
          out.places.push(person(cam, { i, o: farmer(k), okey: `field${k}` }, x, D0, z, { side: false, mirror: false },
            { mode: "stand", expr: "shock", blink: lidAt(t, i, [FENCES / FPS]), headTilt: -0.08 }, {}));
          blob(out, x, D0, z);
        });
        out.places.push(person(cam, { i: 3001, o: soldier(0), okey: "shock1" }, 5.5, D0, -1, { side: false, mirror: false },
          { mode: "stand", expr: "shock", blink: lidAt(t, 3001, [FENCES / FPS]), wave: 1 }, {}));
        blob(out, 5.5, D0, -1);
      }
      break;
    case "action":
      if (f < 700) {
        // the march: 3 soldiers march FORWARD across the field (they really advance),
        // Meredith points them in, a farmer watches from the fence
        marchCrew(cam, t, f, out);
        out.places.push(person(cam, { i: 3000, o: MEREDITH_O, okey: "meredith" }, 2, D0, -3, { side: false, mirror: false },
          { mode: "stand", expr: "stern", blink: lidAt(t, 3000, [MEREDITH / FPS]), wave: 1 }, {}));
        blob(out, 2, D0, -3);
        out.places.push(person(cam, { i: 3003, o: farmer(0), okey: "farmwatch" }, -5, D0, 0, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 3003, [VICTORY / FPS]) }, {}));
        blob(out, -5, D0, 0);
      } else {
        // the truck close-up: 2 soldiers manning the Lewis gun on the bed, Meredith
        // beside them, stern — expecting an easy victory
        out.places.push(person(cam, { i: 3001, o: soldier(0), okey: "gunner1" }, 3.2, D0, -4.8, { side: false, mirror: false },
          { mode: "stand", expr: "stern", blink: lidAt(t, 3001, [VICTORY / FPS]) }, {}));
        blob(out, 3.2, D0, -4.8);
        out.places.push(person(cam, { i: 3002, o: soldier(1), okey: "gunner2" }, 5.2, D0, -5.2, { side: false, mirror: false },
          { mode: "stand", expr: "stern", blink: lidAt(t, 3002, [VICTORY / FPS]) }, {}));
        blob(out, 5.2, D0, -5.2);
        out.places.push(person(cam, { i: 3000, o: MEREDITH_O, okey: "meredith" }, 2, D0, -4, { side: false, mirror: false },
          { mode: "stand", expr: "stern", blink: lidAt(t, 3000, [MARCHED / FPS]), wave: f >= VICTORY - 2 ? 1 : undefined }, {}));
        blob(out, 2, D0, -4);
      }
      break;
    case "snap":
      if (f < 1000) {
        // the scatter: the flock fans out in every direction (3D); 2 soldiers at the
        // truck stare after them, Meredith shocked — the easy victory is gone
        out.places.push(person(cam, { i: 3001, o: soldier(0), okey: "gunner1" }, 3.2, D0, -4.8, { side: false, mirror: false },
          { mode: "stand", expr: f >= SCATTERED - 2 ? "dazed" : "stern", blink: lidAt(t, 3001, [SCATTERED / FPS]) }, {}));
        blob(out, 3.2, D0, -4.8);
        out.places.push(person(cam, { i: 3002, o: soldier(1), okey: "gunner2" }, 5.2, D0, -5.2, { side: false, mirror: false },
          { mode: "stand", expr: f >= SCATTERED - 2 ? "shock" : "stern", blink: lidAt(t, 3002, [SCATTERED / FPS]) }, {}));
        blob(out, 5.2, D0, -5.2);
        out.places.push(person(cam, { i: 3000, o: MEREDITH_O, okey: "meredith" }, 2, D0, -4, { side: false, mirror: false },
          { mode: "stand", expr: "shock", blink: lidAt(t, 3000, [SCATTERED / FPS]) }, {}));
        blob(out, 2, D0, -4);
      } else {
        // the jam: one soldier swings his hammer at the jammed Lewis gun (the 3D gun
        // tilts + smokes in the world), the other stares, Meredith dazed
        const phase = Math.sin(f * 0.3) * 0.5 + 0.5;
        out.places.push(person(cam, { i: 3001, o: soldier(0), okey: "gunner1" }, 3.2, D0, -4.8, { side: false, mirror: false },
          { mode: "stand", expr: "nervous", prop: ["hammer", phase], blink: lidAt(t, 3001, [JAMMED / FPS, JAMMED2 / FPS]) }, {}));
        blob(out, 3.2, D0, -4.8);
        out.places.push(person(cam, { i: 3002, o: soldier(1), okey: "gunner2" }, 5.2, D0, -5.2, { side: false, mirror: false },
          { mode: "stand", expr: "shock", blink: lidAt(t, 3002, [JAMMED / FPS, JAMMED2 / FPS]) }, {}));
        blob(out, 5.2, D0, -5.2);
        out.places.push(person(cam, { i: 3000, o: MEREDITH_O, okey: "meredith" }, 2, D0, -4, { side: false, mirror: false },
          { mode: "stand", expr: "dazed", blink: lidAt(t, 3000, [JAMMED / FPS]) }, {}));
        blob(out, 2, D0, -4);
      }
      break;
    case "deadpan":
      if (f < UNLUCKILY) {
        // "Luckily, the emus could not shoot back" — 3 soldiers stare into the empty
        // field, dazed, rifles lowered; Meredith beside them, hands on hips (stand)
        const spots: [number, number, number][] = [[-1, -3, 3011], [1.5, -3.5, 3012], [4, -4, 3013]];
        spots.forEach(([x, z, i], k) => {
          out.places.push(person(cam, { i, o: soldier(k), okey: `stare${k}` }, x, D0, z, { side: false, mirror: false },
            { mode: "stand", expr: f >= LUCKILY - 2 ? "dazed" : "neutral", blink: lidAt(t, i, [LUCKILY / FPS]) }, {}));
          blob(out, x, D0, z);
        });
        out.places.push(person(cam, { i: 3000, o: MEREDITH_O, okey: "meredith" }, 2.5, D0, -5, { side: false, mirror: false },
          { mode: "stand", expr: "dazed", blink: lidAt(t, 3000, [LUCKILY / FPS]) }, {}));
        blob(out, 2.5, D0, -5);
      } else {
        // "Unluckily, they could run at fifty kilometres an hour" — the sprint emu
        // crosses the frame (3D); 2 soldiers whip around to watch it, shocked
        out.places.push(person(cam, { i: 3011, o: soldier(0), okey: "stare0" }, -1, D0, -3, { side: false, mirror: false },
          { mode: "stand", expr: "shock", blink: lidAt(t, 3011, [UNLUCKILY / FPS]), headTilt: 0.12 }, {}));
        blob(out, -1, D0, -3);
        out.places.push(person(cam, { i: 3012, o: soldier(1), okey: "stare1" }, 1.5, D0, -3.5, { side: false, mirror: false },
          { mode: "stand", expr: "shock", blink: lidAt(t, 3012, [UNLUCKILY / FPS]), headTilt: 0.12 }, {}));
        blob(out, 1.5, D0, -3.5);
        out.places.push(person(cam, { i: 3000, o: MEREDITH_O, okey: "meredith" }, 2.5, D0, -5, { side: false, mirror: false },
          { mode: "stand", expr: "shock", blink: lidAt(t, 3000, [UNLUCKILY / FPS]) }, {}));
        blob(out, 2.5, D0, -5);
      }
      break;
    case "explain":
      if (f < 1650) {
        // THE DIAGRAM wide: Meredith points at the fanning flock, 2 soldiers watch —
        // the birds split in every direction while the men stand in one place
        out.places.push(person(cam, { i: 3000, o: MEREDITH_O, okey: "meredith" }, 2, D0, -5, { side: false, mirror: false },
          { mode: "stand", expr: "stern", blink: lidAt(t, 3000, [HERE / FPS, SPLITS / FPS]), wave: f >= SPLITS - 2 ? 1 : undefined }, {}));
        blob(out, 2, D0, -5);
        out.places.push(person(cam, { i: 3011, o: soldier(0), okey: "stare0" }, -1, D0, -4, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 3011, [SPLITS / FPS]) }, {}));
        blob(out, -1, D0, -4);
        out.places.push(person(cam, { i: 3012, o: soldier(1), okey: "stare1" }, 4.5, D0, -4.5, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 3012, [SPLITS / FPS]) }, {}));
        blob(out, 4.5, D0, -4.5);
      } else {
        // the straight line: 4 soldiers march in a line, +x, slow and straight —
        // the contrast to the zig-zag emus; Meredith watches, pointing
        lineCrew(cam, t, f, out);
        out.places.push(person(cam, { i: 3000, o: MEREDITH_O, okey: "meredith" }, 2, D0, -5, { side: false, mirror: false },
          { mode: "stand", expr: "stern", blink: lidAt(t, 3000, [HERE / FPS]), wave: 1 }, {}));
        blob(out, 2, D0, -5);
      }
      break;
    case "consequence":
      if (f < 2100) {
        // golden hour: the truck drives away (3D), 3 soldiers walk after it, 2
        // farmers watch from the fence — the army is going home
        leaveCrew(cam, t, f, out);
        out.places.push(person(cam, { i: 3003, o: farmer(0), okey: "farmwatch" }, 8, D0, -0.5, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 3003) }, {}));
        blob(out, 8, D0, -0.5);
        out.places.push(person(cam, { i: 3004, o: farmer(1), okey: "farmwatch2" }, 11, D0, -0.5, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 3004) }, {}));
        blob(out, 11, D0, -0.5);
      } else {
        // the farmers rebuild the fence ON SCREEN: 4 men hammering the posts back
        // upright, golden light — fences, not guns, win in the end
        fenceCrew(cam, t, f, out);
        out.places.push(person(cam, { i: 3005, o: farmer(4), okey: "farmhold" }, 18, D0, -0.5, { side: false, mirror: false },
          { mode: "stand", expr: "grin", blink: lidAt(t, 3005, [FENCES2 / FPS]) }, {}));
        blob(out, 18, D0, -0.5);
      }
      break;
    case "callback":
      if (f < 2400) {
        // echo of the hook in golden light: the hero emu stands proud at the rebuilt
        // fence (3D); 2 farmers + 1 soldier look at it, dazed — the bird won
        out.places.push(person(cam, { i: 3003, o: farmer(0), okey: "farmwatch" }, 2.5, D0, -3.5, { side: false, mirror: false },
          { mode: "stand", expr: "dazed", blink: lidAt(t, 3003, [WON / FPS]) }, {}));
        blob(out, 2.5, D0, -3.5);
        out.places.push(person(cam, { i: 3004, o: farmer(1), okey: "farmwatch2" }, -2, D0, -3, { side: false, mirror: false },
          { mode: "stand", expr: "shock", blink: lidAt(t, 3004, [WON / FPS]) }, {}));
        blob(out, -2, D0, -3);
        out.places.push(person(cam, { i: 3001, o: soldier(0), okey: "shock1" }, 4.5, D0, -4, { side: false, mirror: false },
          { mode: "stand", expr: "dazed", blink: lidAt(t, 3001, [WON / FPS]) }, {}));
        blob(out, 4.5, D0, -4);
      } else {
        // the close-up: the hero emu ALONE, head high, golden light — deliberate
        // solitude beat (like the S1a hook): the bird that beat the army, no people
        // in frame, the rebuilt fence in the foreground
      }
      break;
    default: break;
  }
  void JAMMED2; void TRUCK_POS;
  return out;
};
export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
