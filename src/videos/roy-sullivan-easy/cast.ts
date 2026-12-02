// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for Roy Sullivan.
// Roy Sullivan, the Shenandoah park ranger struck by lightning 7 times (1942-1977),
// his ranger coworkers, two neighbours at his home, two anglers at the fishing pond.
// Cards live on the NOINK layer so the world ink pass never outlines their quads.
// Every crowd is 3-4 people, never one lonely figure (Kondo 1 Des 2026) — except the
// deliberate solitude beats: Roy alone when the bolt finds him at home (S3c) and
// alone at the pond (S4d), and the clean explanation cutaways (S6, no people at all —
// the bolt in the sky and the diorama are the subject).
// KUALITAS REFERENSI — VIDEO ES PUTER: characters are BIG in frame (medium/close-up
// dominant, 60-70% of frame height) — the cameras in story.ts sit close for that; the
// cast here keeps everyone whole and readable at those distances.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, townsfolk, KID, fxNote, fxBurst, fxStars, fxShadow, fxContact,
  Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import {
  FPS, D0, SHOTS, smooth, clamp01, V3,
  LIGHTNING, STRUCK, ALIVE, ROY, FIRST, BOLT, Y1942, TOWER_W, BURNED, SHOE,
  TWENTY, DRIVING, KNOCKED, EYEBROWS, YEAR, STRUCK2, HOME_W, THEN, Y1972, HAIR,
  FIRE, Y1973, AGAIN, Y1976, ANKLE, Y1977, FISHING, BOLT2, HEAD, FIRE2,
  LUCKILY, UNLUCKILY, COWORKERS, DISTANCE, STORM, HERE, LIGHTNING2, TALLEST,
  TOWER2, TREE, MAN, RIDGE, ROY2, TALLEST2, MILES, LIGHTNING3, ROD, LEGS,
  GUINNESS, RECORD, MOST, HUMAN, TWO, SCORCHED, HATS, DISPLAY, MUSEUMS,
  PEOPLE, STOPPED, STANDING, NEXT, STORM2, SO, REMEMBER, THUNDER, ROLLS,
  LIGHTNING4, NEVER, KILLED, HIM, HE2, DIED, Y1983, SEVENTYONE, ENTIRELY,
  UNLUCKIEST, ALIVE2, LUCKIEST, YOU, DECIDE,
  ROY_HOOK, ROY_STATION, ROY_TOWER, ROY_TRUCK, ROY_HOME, ROY_FISH, ROY_TRAIL, ROY_RIDGE,
  royRunAt, royWalkAt, stepBackAt,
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
/** Roy Sullivan, park ranger: forest-green ranger jacket, khaki trousers, ranger
 *  cap, moustache — the "Spark Ranger". */
const ROY_O: Outfit = { jacket: "#3f7a3a", pants: "#b5a67e", boots: "#4a3426", hat: "cap", cap: "#3f7a3a", moustache: "#3a2a1a", hair: "#3a2a1a", skin: "#ffe2c2" };
/** ranger coworkers, three outfits so each reads as a different person */
const COW1_O: Outfit = { jacket: "#4a6a8a", pants: "#3b3f52", boots: "#4a3426", hat: "cap", cap: "#4a6a8a", hair: "#2a1a10", skin: "#ecd0b6" };
const COW2_O: Outfit = { jacket: "#8a6a3a", pants: "#3b3f52", boots: "#4a3426", hat: "cap", cap: "#8a6a3a", hair: "#1a120a", skin: "#f5c9a0" };
const COW3_O: Outfit = { jacket: "#5d7a3a", pants: "#4a3a2a", boots: "#4a3426", hat: "cap", cap: "#5d7a3a", moustache: "#4a3426", hair: "#3a2a1a", skin: "#e8b88a" };
const WALKER = (v: number) => townsfolk(v);

/** Roy, front-facing, at a given position */
const roy = (cam: CamInfo, t: number, f: number, out: Stage, pos: V3, expr: Expr, prop: FrontOpts["prop"] = null, headTilt = 0, mode: FrontOpts["mode"] = "stand", wave?: number) => {
  out.places.push(person(cam, { i: 2200, o: ROY_O, okey: "roy" }, pos[0], D0, pos[2], { side: false, mirror: false },
    { mode, expr, prop, wave, blink: lidAt(t, 2200, [BOLT / FPS, KNOCKED / FPS, STRUCK2 / FPS, Y1972 / FPS, AGAIN / FPS, Y1976 / FPS, BOLT2 / FPS, LUCKILY / FPS, UNLUCKILY / FPS, UNLUCKIEST / FPS]), headTilt }, {}));
  blob(out, pos[0], D0, pos[2]);
};
/** one coworker, front-facing */
const cow = (cam: CamInfo, t: number, f: number, out: Stage, k: number, x: number, z: number, expr: Expr) => {
  const outfits: [Outfit, string][] = [[COW1_O, "cow1"], [COW2_O, "cow2"], [COW3_O, "cow3"]];
  const [o, key] = outfits[k % 3], i = 2201 + (k % 3);
  out.places.push(person(cam, { i, o, okey: key }, x, D0, z, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, i, [BOLT / FPS, KNOCKED / FPS, UNLUCKILY / FPS]) }, {}));
  blob(out, x, D0, z);
};

/** Roy + 2 coworkers walk FORWARD along the ridge trail (S2b) — no treadmill */
const walkCrew = (cam: CamInfo, t: number, f: number, out: Stage) => {
  const outfits: [Outfit, string][] = [[ROY_O, "roy"], [COW1_O, "cow1"], [COW2_O, "cow2"]];
  outfits.forEach(([o, key], k) => {
    const p = royWalkAt(f, k), i = 2200 + k;
    const mirror = cam.right.x < 0; // walking -x/-z: mirror when the walk direction is camera-left
    out.places.push(person(cam, { i, o, okey: key }, p.x, D0, p.z, { side: p.moving, mirror },
      { mode: "stand", expr: "neutral", blink: lidAt(t, i) },
      { mode: "march", phase: (t * 1.6 + k * 0.2) % 1, expr: "neutral", blink: lidAt(t, i) }));
    blob(out, p.x, D0, p.z);
  });
};

/** a small burst of stars/sparks above Roy's head when the bolt hits him */
const sparkFx = (f: number, out: Stage, x: number, y: number, z: number) => {
  const hits = [BOLT, KNOCKED, STRUCK2, Y1972, AGAIN, Y1976, BOLT2];
  for (const h of hits) {
    if (f >= h && f < h + 18) {
      const u = q((f - h) / 18, 30);
      out.fx.push({ key: `stars${u}`, cw: 300, ch: 300, draw: (p) => fxStars(p, u), x, y, z, w: 1.6, h: 1.6 });
      break;
    }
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
      // S1a is the bolt alone; S1b (f>=60) is Roy's shocked face BIG, looking
      // up, two coworkers at the frame edges, also shocked
      if (f >= 60) {
        roy(cam, t, f, out, ROY_HOOK, "shock", null, -0.12);
        cow(cam, t, f, out, 0, -2.6, 0.6, "shock");
        cow(cam, t, f, out, 1, 2.6, 0.6, "shock");
      }
      break;
    case "setting":
      if (f < 300) {
        // the ridge wide: Roy stands by the station with two coworkers, the
        // tower behind them, the forest all around
        roy(cam, t, f, out, ROY_STATION, "neutral");
        cow(cam, t, f, out, 0, 2, 0, "neutral");
        cow(cam, t, f, out, 1, 5, -3, "neutral");
      } else {
        // Roy + 2 coworkers walk FORWARD along the ridge trail — feet stepping
        // while the body travels, no treadmill
        walkCrew(cam, t, f, out);
      }
      break;
    case "action":
      if (f < 619) {
        // S3a: the tower strike. Roy hides in the tower, then RUNS OUT of it
        // toward the camera (474-530f), then stands clutching his burned leg
        const r = royRunAt(f);
        if (r.moving && f >= 474) {
          const mirror = cam.right.x < 0;
          out.places.push(person(cam, { i: 2200, o: ROY_O, okey: "roy" }, r.x, D0, r.z, { side: true, mirror },
            { mode: "stand", expr: "shock", blink: lidAt(t, 2200) },
            { mode: "march", phase: (t * 1.6) % 1, expr: "shock", blink: lidAt(t, 2200) }));
          blob(out, r.x, D0, r.z);
        } else if (f >= 530) {
          roy(cam, t, f, out, [3, 0, -2], "pained", "chest");
          cow(cam, t, f, out, 0, 6, 0, "shock");
          cow(cam, t, f, out, 1, 0, -4, "shock");
        } else {
          roy(cam, t, f, out, ROY_TOWER, f >= BOLT - 2 ? "shock" : "neutral", null, -0.12);
          cow(cam, t, f, out, 0, 4, -2, f >= BOLT - 2 ? "shock" : "neutral");
        }
        sparkFx(f, out, 10, 12, -12);
      } else if (f < 797) {
        // S3b: the truck strike, 1969. Roy drives... no — he stands by the
        // truck; the bolt knocks him OUT COLD: he dissolves to sitting on the
        // ground, dazed (rig cannot lie prone — STAGE IT AS). Two rangers walk
        // the road behind him, shocked.
        if (f < KNOCKED) {
          roy(cam, t, f, out, ROY_TRUCK, "neutral");
        } else {
          roy(cam, t, f, out, ROY_TRUCK, "dazed", null, 0, "sit");
        }
        cow(cam, t, f, out, 0, 6, 6, f >= KNOCKED - 2 ? "shock" : "neutral");
        cow(cam, t, f, out, 1, 2, 8, f >= KNOCKED - 2 ? "shock" : "neutral");
        sparkFx(f, out, 16, 2.5, 3);
      } else {
        // S3c: the home strike, 1970. Roy stands alone in his front yard; the
        // bolt finds him there. Two neighbours watch from the fence, shocked.
        roy(cam, t, f, out, ROY_HOME, f >= STRUCK2 - 2 ? "shock" : "neutral", null, -0.1);
        out.places.push(person(cam, { i: 2210, o: WALKER(0), okey: "nbr1" }, -32, D0, -8, { side: false, mirror: false },
          { mode: "stand", expr: f >= STRUCK2 - 2 ? "shock" : "neutral", blink: lidAt(t, 2210) }, {}));
        blob(out, -32, D0, -8);
        out.places.push(person(cam, { i: 2211, o: WALKER(3), okey: "nbr2" }, -30, D0, -16, { side: false, mirror: false },
          { mode: "stand", expr: f >= STRUCK2 - 2 ? "shock" : "neutral", blink: lidAt(t, 2211) }, {}));
        blob(out, -30, D0, -16);
        sparkFx(f, out, -26, 2.5, -12);
      }
      break;
    case "snap":
      if (f < 1000) {
        // S4a: 1972 — hair on fire at the station (flame is a world prop above
        // his head). Roy clutches his head, pained; a coworker points, shocked.
        roy(cam, t, f, out, ROY_STATION, f >= Y1972 - 2 ? "pained" : "shock", f >= Y1972 - 2 ? "chest" : null, -0.1);
        cow(cam, t, f, out, 0, 2, 0, "shock");
        sparkFx(f, out, -2, 2.5, -2);
      } else if (f < 1120) {
        // S4b: 1973 — hair on fire AGAIN, by the truck. Same staging, new year.
        roy(cam, t, f, out, ROY_TRUCK, f >= AGAIN - 2 ? "pained" : "shock", f >= AGAIN - 2 ? "chest" : null, -0.1);
        cow(cam, t, f, out, 1, 10, 6, "shock");
        sparkFx(f, out, 14, 2.5, 3.5);
      } else if (f < 1183) {
        // S4c: 1976 — the ankle, on the ridge trail. Roy hops on one foot
        // (STAGE IT AS: pained + chest clutch + slight head tilt), a hiker
        // coworker watches from the trail behind him.
        roy(cam, t, f, out, ROY_TRAIL, f >= Y1976 - 2 ? "pained" : "neutral", f >= Y1976 - 2 ? "chest" : null, -0.1);
        cow(cam, t, f, out, 2, 8, 12, "shock");
        sparkFx(f, out, 4, 2, 10);
      } else {
        // S4d: 1977 — fishing. Roy stands at the pond bank, the bolt strikes
        // his head, his hair catches fire (world prop). Two anglers fish
        // further along the bank, shocked.
        roy(cam, t, f, out, ROY_FISH, f >= BOLT2 - 2 ? "pained" : "neutral", f >= BOLT2 - 2 ? "chest" : null, -0.1);
        out.places.push(person(cam, { i: 2212, o: WALKER(1), okey: "ang1" }, 38, D0, -28, { side: false, mirror: false },
          { mode: "stand", expr: f >= BOLT2 - 2 ? "shock" : "neutral", blink: lidAt(t, 2212) }, {}));
        blob(out, 38, D0, -28);
        out.places.push(person(cam, { i: 2213, o: WALKER(5), okey: "ang2" }, 27, D0, -33, { side: false, mirror: false },
          { mode: "stand", expr: f >= BOLT2 - 2 ? "shock" : "neutral", blink: lidAt(t, 2213) }, {}));
        blob(out, 27, D0, -33);
        sparkFx(f, out, 31, 2.5, -25);
      }
      break;
    case "deadpan":
      if (f < UNLUCKILY) {
        // "Luckily, he survived all seven strikes" — Roy stands alone at the
        // station, relieved; his mates stand far behind him
        roy(cam, t, f, out, ROY_STATION, f >= LUCKILY - 2 ? "relief" : "neutral");
        cow(cam, t, f, out, 0, 6, -6, "neutral");
        cow(cam, t, f, out, 1, 9, -4, "neutral");
      } else {
        // "Unluckily, his own coworkers started keeping their distance" — Roy
        // looks around, puzzled; the three coworkers stand 8-10 m away,
        // backs turned, whispering
        roy(cam, t, f, out, ROY_STATION, "nervous", null, -0.1);
        cow(cam, t, f, out, 0, 6, 2, "nervous");
        cow(cam, t, f, out, 1, 9, -1, "nervous");
        cow(cam, t, f, out, 2, 4, -4, "nervous");
      }
      break;
    case "explain":
      // THE CUTAWAY (S6): the bolt hovering in the sky seeking the tallest
      // thing, then the diorama (mini tower, mini tree, mini Roy) — deliberately
      // NO people in frame.
      break;
    case "record":
      if (f < 2254) {
        // S7a: the Guinness record — Roy holds the certificate, smiling; the
        // two scorched hats sit on the display table (world prop); two
        // coworkers stand behind him, smiling
        roy(cam, t, f, out, ROY_STATION, f >= GUINNESS - 2 ? "smile" : "neutral", "paper");
        cow(cam, t, f, out, 0, 4, -4, "smile");
        cow(cam, t, f, out, 1, 7, -1, "smile");
      } else {
        // S7b: "people stopped standing next to him" — Roy waves, smiling;
        // the two coworkers STEP BACK from him (2254-2320f)
        const b0 = stepBackAt(f, 0), b1 = stepBackAt(f, 1);
        roy(cam, t, f, out, ROY_STATION, "smile", null, 0, "stand", 1);
        cow(cam, t, f, out, 0, 6 + b0, 2, "nervous");
        cow(cam, t, f, out, 1, 9 + b1, -1, "nervous");
      }
      break;
    case "callback":
      // echo of the hook in golden light: Roy stands on the ridge, smiling at
      // the sky, the storm cleared; his mates stand behind him
      roy(cam, t, f, out, ROY_RIDGE, f >= UNLUCKIEST - 2 ? "smile" : "neutral", null, -0.08);
      cow(cam, t, f, out, 0, 4, 6, "smile");
      cow(cam, t, f, out, 1, 6, 10, "smile");
      break;
    default: break;
  }
  void LIGHTNING; void STRUCK; void ALIVE; void ROY; void FIRST; void Y1942; void TOWER_W; void BURNED; void SHOE;
  void TWENTY; void DRIVING; void EYEBROWS; void YEAR; void HOME_W; void THEN; void HAIR; void FIRE; void Y1973;
  void ANKLE; void Y1977; void FISHING; void HEAD; void FIRE2; void COWORKERS; void DISTANCE; void STORM; void HERE;
  void LIGHTNING2; void TALLEST; void TOWER2; void TREE; void MAN; void RIDGE; void ROY2; void TALLEST2; void MILES;
  void LIGHTNING3; void ROD; void LEGS; void RECORD; void MOST; void HUMAN; void TWO; void SCORCHED; void HATS;
  void DISPLAY; void MUSEUMS; void PEOPLE; void STOPPED; void STANDING; void NEXT; void STORM2; void SO; void REMEMBER;
  void THUNDER; void ROLLS; void LIGHTNING4; void NEVER; void KILLED; void HIM; void HE2; void DIED; void Y1983;
  void SEVENTYONE; void ENTIRELY; void ALIVE2; void LUCKIEST; void YOU; void DECIDE;
  void viewOf; void fxNote; void fxBurst; void KID;
  return out;
};
export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
