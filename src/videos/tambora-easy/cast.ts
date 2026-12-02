// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for Tambora 1815.
// Sumbawa villagers (1815, sarong + headcloth), the New England farmer + family (1816,
// snow in June), Mary Shelley (18, writing Frankenstein at Villa Diodati) + Lord Byron.
// Cards live on the NOINK layer so the world ink pass never outlines their quads.
// Every crowd is 4-6 people, never one lonely figure (Kondo 1 Des 2026) — except the
// deliberate solitude beats: the crater high angle (S4a, the volcano is the subject)
// and the clean ash-curtain cutaway (S6, no people at all — like the es puter cutaway
// in the reference video).
// KUALITAS REFERENSI — VIDEO ES PUTER: characters are BIG in frame (medium/close-up
// dominant, 60-70% of frame height) — the cameras in story.ts sit close for that; the
// cast here keeps everyone whole and readable at those distances.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, townsfolk, KID, fxNote, fxBurst, fxStars, fxShadow, fxContact,
  Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import {
  FPS, D0, SHOTS, smooth, clamp01, EXPLODED, STOLE, WORLD, MOUNT, TAMBORA, RUMBLED,
  SMOKED, THEN, ROAR, ASH, DARK, BLEW, BLAST, SUMATRA, SHRANK, CRATER, LUCKILY,
  UNLUCKILY, HERE, CURTAIN, SUMMER_Y, SNOW, JUNE, DIED, MARY, FRANKENSTEIN,
  REMEMBER, MONSTER, fleeAt, walkAt,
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
let LNAME: "day" | "golden" | "night" | "ash" = "day";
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

const CONTACT: Record<"day" | "golden" | "night" | "ash", [number, number, number]> = {
  day: [0.2, 0.21, 0.33], golden: [0.24, 0.2, 0.33], night: [0.12, 0.12, 0.2], ash: [0.16, 0.16, 0.18],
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
/** Sumbawa villager, 1815: warm red-brown tunic, dark sarong, headcloth, brown skin */
const VILLAGER_O: Outfit = { jacket: "#c8553a", pants: "#3b3f52", boots: "#5a3b2a", hat: "hair", hair: "#2a201a", skin: "#c99067" };
/** Sumbawa village woman: ochre dress + headcloth */
const VILLAGER_W_O: Outfit = { jacket: "#d8a95f", pants: "#5a3b2a", boots: "#4a3426", hat: "hair", hair: "#2a201a", dress: "#c8553a", skin: "#c99067" };
/** New England farmer, 1816: green work jacket, cap */
const FARMER_O: Outfit = { jacket: "#5d7a3a", pants: "#3b3f52", boots: "#4a3426", hat: "cap", cap: "#5a3b2a", skin: "#f5c9a0" };
/** Farmer's wife: blue-grey dress + shawl */
const FARMER_W_O: Outfit = { jacket: "#7a8a9a", pants: "#3b3f52", boots: "#4a3426", hat: "hair", hair: "#6a4a30", dress: "#5a6a8a", skin: "#f5c9a0" };
/** Mary Shelley, 18, 1816: dark blue dress, dark hair in a bun */
const MARY_O: Outfit = { jacket: "#e8dcc0", pants: "#3b3f52", boots: "#4a3426", hat: "hair", hair: "#2a201a", dress: "#3f5a7a", skin: "#ffe2c2" };
/** Lord Byron: dark coat, pale face, dark curls */
const BYRON_O: Outfit = { jacket: "#2a2a30", pants: "#2a2a30", boots: "#1a1a1a", hat: "hair", hair: "#1a1a1a", skin: "#f0d0b0" };
const WALKER = (v: number) => townsfolk(v);

/** villagers fleeing FORWARD (+z, away from the volcano) in S1b — no treadmill: the
 *  body travels along the path while the feet march */
const fleeCrew = (cam: CamInfo, t: number, f: number, out: Stage) => {
  for (let k = 0; k < 3; k++) {
    const p = fleeAt(f, k), i = 3000 + k;
    const mirror = cam.right.x < 0; // fleeing +z: mirror when +z is camera-left
    out.places.push(person(cam, { i, o: k === 1 ? VILLAGER_W_O : VILLAGER_O, okey: `flee${k}` }, p.x, D0, p.z, { side: p.moving, mirror },
      { mode: "stand", expr: "shock", blink: lidAt(t, i) },
      { mode: "march", phase: (t * 1.6 + k * 0.2) % 1, expr: "shock", blink: lidAt(t, i) }));
    blob(out, p.x, D0, p.z);
  }
};

/** villagers walking FORWARD along the village path in S2b */
const walkCrew = (cam: CamInfo, t: number, f: number, out: Stage) => {
  for (let k = 0; k < 2; k++) {
    const p = walkAt(f, k), i = 3010 + k;
    const mirror = cam.right.x < 0;
    out.places.push(person(cam, { i, o: WALKER(k + 2), okey: `walk${k}` }, p.x, D0, p.z, { side: p.moving, mirror },
      { mode: "stand", expr: "neutral", blink: lidAt(t, i) },
      { mode: "march", phase: (t * 0.55 + k * 0.37) % 1, expr: "neutral", blink: lidAt(t, i) }));
    blob(out, p.x, D0, p.z);
  }
};

/** shockwave burst fx when the blast lands */
const blastFx = (f: number, out: Stage) => {
  if (f >= BLAST && f < BLAST + 24) {
    const u = q((f - BLAST) / 24, 30);
    out.fx.push({ key: `blast${u}`, cw: 300, ch: 300, draw: (p) => fxBurst(p, u), x: 0, y: 26, z: -88, w: 14, h: 14 });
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
      if (f < 90) {
        // the money shot: the ERUPTION fills the frame (S1a is the eruption wide);
        // three shocked villagers stand small at the bottom, staring up at the column
        out.places.push(person(cam, { i: 3000, o: VILLAGER_O, okey: "vill1" }, -2.5, D0, -8, { side: false, mirror: false },
          { mode: "stand", expr: "shock", blink: lidAt(t, 3000, [EXPLODED / FPS]), headTilt: -0.12 }, {}));
        blob(out, -2.5, D0, -8);
        out.places.push(person(cam, { i: 3001, o: VILLAGER_W_O, okey: "vill2" }, -1.5, D0, -10, { side: false, mirror: false },
          { mode: "stand", expr: "shock", blink: lidAt(t, 3001, [STOLE / FPS]), headTilt: -0.1 }, {}));
        blob(out, -1.5, D0, -10);
        out.places.push(person(cam, { i: 3002, o: VILLAGER_O, okey: "vill3" }, -0.5, D0, -12, { side: false, mirror: false },
          { mode: "stand", expr: "shock", blink: lidAt(t, 3002, [WORLD / FPS]), headTilt: -0.1 }, {}));
        blob(out, -0.5, D0, -12);
      } else {
        // the village medium: three villagers FLEE forward (+z) while two more stand
        // at the houses, pointing up at the volcano in shock
        fleeCrew(cam, t, f, out);
        out.places.push(person(cam, { i: 3003, o: VILLAGER_O, okey: "vill4" }, -8, D0, -10, { side: false, mirror: false },
          { mode: "stand", expr: "shock", blink: lidAt(t, 3003), headTilt: -0.15 }, {}));
        blob(out, -8, D0, -10);
        out.places.push(person(cam, { i: 3004, o: VILLAGER_W_O, okey: "vill5" }, 8, D0, -11, { side: false, mirror: false },
          { mode: "stand", expr: "shock", blink: lidAt(t, 3004), headTilt: -0.15 }, {}));
        blob(out, 8, D0, -11);
      }
      break;
    case "setting":
      if (f < 340) {
        // the village wide: people give the volcano scale — a family by the rice
        // field, two farmers at the path, a woman at her house door
        const spots: [number, number, number, Outfit, string, Expr][] = [
          [-6, -10, 3010, VILLAGER_O, "set1", "neutral"],
          [-4, -9, 3011, VILLAGER_W_O, "set2", "smile"],
          [5, -12, 3012, VILLAGER_O, "set3", "neutral"],
          [8, -8, 3013, VILLAGER_W_O, "set4", "smile"],
          [-9, 2, 3014, KID, "set5", "neutral"],
        ];
        spots.forEach(([x, z, i, o, key, expr]) => {
          out.places.push(person(cam, { i, o, okey: key }, x, D0, z, { side: false, mirror: false },
            { mode: "stand", expr, blink: lidAt(t, i, [TAMBORA / FPS, RUMBLED / FPS]), headTilt: f >= RUMBLED - 2 ? -0.08 : 0 }, {}));
          blob(out, x, D0, z);
        });
      } else {
        // two villagers walk FORWARD along the path toward the camera, a third
        // stands by the rice field watching the smoking volcano
        walkCrew(cam, t, f, out);
        out.places.push(person(cam, { i: 3015, o: VILLAGER_O, okey: "set6" }, -9, D0, -14, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 3015, [SMOKED / FPS]), headTilt: -0.12 }, {}));
        blob(out, -9, D0, -14);
        out.places.push(person(cam, { i: 3016, o: VILLAGER_W_O, okey: "set7" }, 9, D0, -12, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 3016) }, {}));
        blob(out, 9, D0, -12);
      }
      break;
    case "action":
      if (f < 620) {
        // explosions shake the ground, ash falls like black snow — the villagers
        // stare UP at the volcano, shielding their eyes, shocked
        const spots: [number, number, number, Outfit, string][] = [
          [-4, -6, 3020, VILLAGER_O, "act1"],
          [0, -8, 3021, VILLAGER_W_O, "act2"],
          [4, -6, 3022, VILLAGER_O, "act3"],
          [-7, -2, 3023, KID, "act4"],
        ];
        spots.forEach(([x, z, i, o, key]) => {
          out.places.push(person(cam, { i, o, okey: key }, x, D0, z, { side: false, mirror: false },
            { mode: "stand", expr: f >= ROAR - 2 ? "shock" : "nervous", blink: lidAt(t, i, [ROAR / FPS, ASH / FPS]), headTilt: -0.18 }, {}));
          blob(out, x, D0, z);
        });
      } else {
        // the peak blows off — the villagers duck and cover, one pointing at the crater
        const spots: [number, number, number, Outfit, string][] = [
          [-4, -6, 3020, VILLAGER_O, "act1"],
          [0, -8, 3021, VILLAGER_W_O, "act2"],
          [4, -6, 3022, VILLAGER_O, "act3"],
        ];
        spots.forEach(([x, z, i, o, key]) => {
          out.places.push(person(cam, { i, o, okey: key }, x, D0, z, { side: false, mirror: false },
            { mode: "stand", expr: "shock", blink: lidAt(t, i, [BLEW / FPS]), headTilt: -0.2, wave: f >= BLEW - 2 ? 1 : undefined }, {}));
          blob(out, x, D0, z);
        });
      }
      break;
    case "snap":
      if (f < 920) {
        // the crater high angle: the volcano is the subject — deliberately NO people
        // (like the clean cutaway), the wide dark crater fills the frame
        break;
      } else {
        // the shockwave races out — two distant villagers turn and stare, shocked;
        // the burst fx marks the blast (they stand ON the S4b look axis from (-30,12)
        // toward (0,-60), so they are actually in frame — check-clearance.py caught
        // the old (-8,-4)/(8,-5) spots 50+ deg off-axis, invisible)
        out.places.push(person(cam, { i: 3030, o: VILLAGER_O, okey: "snap1" }, -23, D0, -4, { side: false, mirror: false },
          { mode: "stand", expr: "shock", blink: lidAt(t, 3030, [BLAST / FPS]), headTilt: -0.1 }, {}));
        blob(out, -23, D0, -4);
        out.places.push(person(cam, { i: 3031, o: VILLAGER_W_O, okey: "snap2" }, -19, D0, -7, { side: false, mirror: false },
          { mode: "stand", expr: "shock", blink: lidAt(t, 3031, [SUMATRA / FPS]), headTilt: -0.1 }, {}));
        blob(out, -19, D0, -7);
        blastFx(f, out);
      }
      break;
    case "deadpan":
      if (f < UNLUCKILY) {
        // "Luckily, the eruption ended after three months" — the grey ash village,
        // villagers standing in the ash, catching their breath, relieved
        const spots: [number, number, number, Outfit, string][] = [
          [-4, -6, 3040, VILLAGER_O, "dead1"],
          [0, -8, 3041, VILLAGER_W_O, "dead2"],
          [4, -6, 3042, VILLAGER_O, "dead3"],
          [-7, -2, 3043, KID, "dead4"],
        ];
        spots.forEach(([x, z, i, o, key]) => {
          out.places.push(person(cam, { i, o, okey: key }, x, D0, z, { side: false, mirror: false },
            { mode: "stand", expr: "relief", blink: lidAt(t, i, [LUCKILY / FPS]) }, {}));
          blob(out, x, D0, z);
        });
      } else {
        // "Unluckily, the worst was only just beginning" — the close-up: one villager's
        // worried face, staring at the grey sky
        out.places.push(person(cam, { i: 3040, o: VILLAGER_O, okey: "dead1" }, 0.2, D0, -3.5, { side: false, mirror: false },
          { mode: "stand", expr: "nervous", blink: lidAt(t, 3040, [UNLUCKILY / FPS]), headTilt: -0.1 }, {}));
        blob(out, 0.2, D0, -3.5);
        out.places.push(person(cam, { i: 3041, o: VILLAGER_W_O, okey: "dead2" }, -3, D0, -6.5, { side: false, mirror: false },
          { mode: "stand", expr: "nervous", blink: lidAt(t, 3041) }, {}));
        blob(out, -3, D0, -6.5);
      }
      break;
    case "explain":
      // THE CUTAWAY (S6): the sun + the ash curtain is the subject — deliberately NO
      // people in frame (like the es puter cutaway in the reference video).
      break;
    case "consequence":
      if (f < 1830) {
        // the New England farm wide: snow falling on the green June wheat field — the
        // farmer stares up at the sky, hands out; his wife and two kids beside him
        out.places.push(person(cam, { i: 3050, o: FARMER_O, okey: "farm1" }, -60, D0, -40, { side: false, mirror: false },
          { mode: "stand", expr: f >= SNOW - 2 ? "shock" : "neutral", blink: lidAt(t, 3050, [SNOW / FPS, JUNE / FPS]), headTilt: -0.12, wave: f >= JUNE - 2 ? 1 : undefined }, {}));
        blob(out, -60, D0, -40);
        out.places.push(person(cam, { i: 3051, o: FARMER_W_O, okey: "farm2" }, -57, D0, -38, { side: false, mirror: false },
          { mode: "stand", expr: "shock", blink: lidAt(t, 3051, [SNOW / FPS]), headTilt: -0.1 }, {}));
        blob(out, -57, D0, -38);
        out.places.push(person(cam, { i: 3052, o: KID, okey: "farm3" }, -63, D0, -38, { side: false, mirror: false },
          { mode: "stand", expr: "shock", blink: lidAt(t, 3052) }, {}));
        blob(out, -63, D0, -38);
        out.places.push(person(cam, { i: 3053, o: KID, okey: "farm4" }, -56, D0, -42, { side: false, mirror: false },
          { mode: "stand", expr: "shock", blink: lidAt(t, 3053) }, {}));
        blob(out, -56, D0, -42);
      } else {
        // the farmer medium: he holds up the empty wheat sack — the harvest failed
        out.places.push(person(cam, { i: 3050, o: FARMER_O, okey: "farm1" }, -60, D0, -40, { side: false, mirror: false },
          { mode: "stand", expr: f >= DIED - 2 ? "nervous" : "shock", blink: lidAt(t, 3050, [DIED / FPS]) }, {}));
        blob(out, -60, D0, -40);
        out.places.push(person(cam, { i: 3051, o: FARMER_W_O, okey: "farm2" }, -57, D0, -38, { side: false, mirror: false },
          { mode: "stand", expr: "nervous", blink: lidAt(t, 3051) }, {}));
        blob(out, -57, D0, -38);
        out.places.push(person(cam, { i: 3052, o: KID, okey: "farm3" }, -63, D0, -38, { side: false, mirror: false },
          { mode: "stand", expr: "nervous", blink: lidAt(t, 3052) }, {}));
        blob(out, -63, D0, -38);
      }
      break;
    case "callback":
      if (f < 2200) {
        // the villa room medium: Mary SITS at her desk writing (the 3D quill bobs on
        // the paper), Byron stands by the rainy window watching the lightning
        out.places.push(person(cam, { i: 3060, o: MARY_O, okey: "mary" }, 60, D0, -42.3, { side: false, mirror: false },
          { mode: "sit", expr: f >= MARY - 2 ? "smile" : "neutral", blink: lidAt(t, 3060, [MARY / FPS, FRANKENSTEIN / FPS]) }, {}));
        out.places.push(person(cam, { i: 3061, o: BYRON_O, okey: "byron" }, 56.5, D0, -42.5, { side: false, mirror: false },
          { mode: "stand", expr: f >= 2100 - 2 ? "shock" : "neutral", blink: lidAt(t, 3061, [2100 / FPS]) }, {}));
        blob(out, 56.5, D0, -42.5);
      } else {
        // the close-up: Mary writing, the monster shadow growing on the wall behind
        // her as the last words land
        out.places.push(person(cam, { i: 3060, o: MARY_O, okey: "mary" }, 60, D0, -42.3, { side: false, mirror: false },
          { mode: "sit", expr: f >= MONSTER - 2 ? "grin" : "smile", blink: lidAt(t, 3060, [REMEMBER / FPS, MONSTER / FPS]) }, {}));
      }
      break;
    default: break;
  }
  void MOUNT; void THEN; void DARK; void SHRANK; void CRATER; void HERE; void CURTAIN; void SUN; void SUMMER_Y;
  return out;
};
export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
