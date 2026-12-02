// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for Halifax 1917.
// The Mont-Blanc crew (navy uniforms, caps), Captain Le Médec, the Richmond townsfolk
// who gather on the quay to watch, the survivors in the rubble, and the Boston
// volunteers who lift the giant Christmas tree. Cards live on the NOINK layer so the
// world ink pass never outlines their quads.
// Every crowd is 4-6 people, never one lonely figure (Kondo 1 Des 2026) — except the
// deliberate solitude beats: the captain alone in the deadpan close-up (S5b, the smoke
// column is the subject) and the clean cutaways (S3a the hold, S6a the warehouse —
// no people at all, like the es puter cutaway in the reference video).
// KUALITAS REFERENSI — VIDEO ES PUTER: characters are BIG in frame (medium/close-up
// dominant, 60-70% of frame height) — the cameras in story.ts sit close for that; the
// cast here keeps everyone whole and readable at those distances.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, townsfolk, KID, fxStars, fxShadow, fxContact,
  Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import {
  FPS, SHOTS, smooth, clamp01, BOMB, HALIFAX, MONTBLANC, EXPLOSIVES, IMO,
  SCRAPED, FLAME, LIFEBOATS, WATCH, EXPLODED, LUCKILY, UNLUCKILY, TNT2, WAREHOUSE,
  SPARK, WAREHOUSE2, FLATTENED, WAVE, BOSTON, BLIZZARD, CHRISTMAS, TREE_W,
  REMEMBER, BUMPED, ENDCARD_AT, boatAt, montX,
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
/** Mont-Blanc crewman, 1917: navy jacket, navy trousers, navy cap */
const CREW_O: Outfit = { jacket: "#2f3a5a", pants: "#2f3a4a", boots: "#1a1a1a", hat: "cap", cap: "#2f3a5a", hair: "#3a2a1a", skin: "#f5c9a0" };
/** Captain Aimé Le Médec of the Mont-Blanc: dark navy uniform, gold buttons, cap */
const CAPTAIN_O: Outfit = { jacket: "#1f2a44", pants: "#1f2a44", boots: "#1a1a1a", hat: "cap", cap: "#1f2a44", buttons: "#e8c45a", moustache: "#4a3426", skin: "#ecd0b6" };
/** a Boston volunteer, 1918/1971: warm red coat, cap (reads as a helper, not a sailor) */
const VOLUNTEER_O: Outfit = { jacket: "#a03a2a", pants: "#3b4a6b", boots: "#5a3b2a", hat: "cap", cap: "#a03a2a", skin: "#ffe2c2" };
const WALKER = (v: number) => townsfolk(v);

/** the captain's spot on the quay (after the lifeboat lands) */
const CAPTAIN_HOME: [number, number] = [-4, 13];

/** the three crewmen in the lifeboat: two seated rowers + one standing at the stern,
 *  looking back at the burning ship, shocked. The boat really travels (story.boatAt),
 *  so the crew travel with it — never a treadmill. */
const boatCrew = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr) => {
  const bt = boatAt(f);
  const seats: [number, number][] = [[bt.x, bt.z - 0.7], [bt.x, bt.z + 0.3]];
  seats.forEach(([x, z], k) => {
    const i = 3000 + k;
    out.places.push(person(cam, { i, o: CREW_O, okey: `rower${k}` }, x, 0.25, z, { side: false, mirror: false },
      { mode: "sit", expr, blink: lidAt(t, i, [LIFEBOATS / FPS, WATCH / FPS]) }, {}));
  });
  out.places.push(person(cam, { i: 3002, o: CREW_O, okey: "lookout" }, bt.x, 0.25, bt.z - 1.2, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, 3002, [FLAME / FPS, WATCH / FPS]), wave: f >= WATCH - 2 ? 1 : undefined }, {}));
};

/** the quay crowd watching the burning ship — MANY townsfolk, pointing (raised arm)
 *  and shocked, all whole */
const quayCrowd = (cam: CamInfo, t: number, f: number, out: Stage, pointing: boolean) => {
  const spots: [number, number, number, Outfit, string][] = [
    [-10, 13.5, 3010, WALKER(0), "watch1"], [-6, 14, 3011, WALKER(2), "watch2"],
    [-2, 13.5, 3012, WALKER(4), "watch3"], [2, 14, 3013, WALKER(1), "watch4"],
    [6, 13.5, 3014, WALKER(5), "watch5"], [10, 14, 3015, KID, "watchkid"],
  ];
  spots.forEach(([x, z, i, o, key], k) => {
    out.places.push(person(cam, { i, o, okey: key }, x, 0.05, z, { side: false, mirror: false },
      { mode: "stand", expr: k === 5 ? "shock" : "shock", blink: lidAt(t, i, [WATCH / FPS, EXPLODED / FPS]),
        wave: pointing && k % 2 === 0 ? 1 : undefined, headTilt: -0.06 }, {}));
    blob(out, x, 0.05, z);
  });
};

/** the Boston volunteers around the giant tree — MANY, grinning, two of them lifting
 *  (raised arms) */
const treeCrew = (cam: CamInfo, t: number, f: number, out: Stage) => {
  const spots: [number, number, number, Outfit, string, boolean][] = [
    [56, 27, 3020, VOLUNTEER_O, "vol1", true], [58, 20, 3021, WALKER(3), "vol2", false],
    [63, 28, 3022, VOLUNTEER_O, "vol3", true], [64, 21, 3023, WALKER(6), "vol4", false],
    [57, 22, 3024, VOLUNTEER_O, "vol5", false], [62, 26, 3025, KID, "volkid", false],
  ];
  spots.forEach(([x, z, i, o, key, lift]) => {
    out.places.push(person(cam, { i, o, okey: key }, x, 0.05, z, { side: false, mirror: false },
      { mode: "stand", expr: "grin", blink: lidAt(t, i, [CHRISTMAS / FPS, TREE_W / FPS]),
        wave: lift || (f >= TREE_W - 2 && i === 3025) ? 1 : undefined }, {}));
    blob(out, x, 0.05, z);
  });
};

/** sparkle burst when the ships scrape at "scraped" (773f) — the stars sit at the
 *  contact point between the bows */
const scrapeSparkleFx = (f: number, out: Stage) => {
  if (f >= SCRAPED && f < SCRAPED + 30) {
    const u = q((f - SCRAPED) / 30, 30);
    out.fx.push({ key: `scrape${u}`, cw: 300, ch: 300, draw: (p) => fxStars(p, u), x: 1, y: 2.2, z: -7, w: 0.9, h: 0.9 });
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
      // the money shot: the bows touching + flame (S1a/S1b, no people — the ships are
      // the subject), then the lifeboat medium (S1c): the shocked crew rowing away,
      // the burning ship behind them
      if (f >= 120) boatCrew(cam, t, f, out, "shock");
      break;
    case "setting":
      // the packed harbour: the quay crowd watching the ships come in, two townsfolk
      // at the house fronts — the world is the subject, people give it scale
      quayCrowd(cam, t, f, out, false);
      out.places.push(person(cam, { i: 3016, o: WALKER(7), okey: "house1" }, -16, 0.05, 16.5, { side: false, mirror: false },
        { mode: "stand", expr: "neutral", blink: lidAt(t, 3016, [HALIFAX / FPS]) }, {}));
      blob(out, -16, 0.05, 16.5);
      out.places.push(person(cam, { i: 3017, o: WALKER(3), okey: "house2" }, -8, 0.05, 16.5, { side: false, mirror: false },
        { mode: "stand", expr: "neutral", blink: lidAt(t, 3017, [MONTBLANC / FPS]) }, {}));
      blob(out, -8, 0.05, 16.5);
      break;
    case "action":
      if (f < 634) {
        // THE HOLD CUTAWAY (S3a): deliberately NO people — the cargo is the subject,
        // like the es puter cutaway in the reference video
      } else if (f < 773) {
        // the two ships closing in: two crewmen stand on Mont-Blanc's deck, watching
        // Imo come the wrong way — shocked, one pointing
        const mx = montX(f);
        out.places.push(person(cam, { i: 3003, o: CREW_O, okey: "deck1" }, mx + 2, 2.55, -7, { side: false, mirror: false },
          { mode: "stand", expr: f >= IMO - 2 ? "shock" : "neutral", blink: lidAt(t, 3003, [IMO / FPS]), wave: f >= IMO - 2 ? 1 : undefined }, {}));
        out.places.push(person(cam, { i: 3004, o: CAPTAIN_O, okey: "deckcap" }, mx - 2, 2.55, -7.5, { side: false, mirror: false },
          { mode: "stand", expr: "stern", blink: lidAt(t, 3004, [IMO / FPS]) }, {}));
      } else {
        // the scrape + flame: the crew are already in the lifeboat, rowing away ON
        // SCREEN — the boat travels, the rowers sit and row
        boatCrew(cam, t, f, out, f >= FLAME - 2 ? "shock" : "nervous");
        scrapeSparkleFx(f, out);
      }
      break;
    case "snap":
      if (f < 1020) {
        // the lifeboat rows to the quay (TRACKING shot) — the crew row, the quay crowd
        // gathers and points at the burning ship
        boatCrew(cam, t, f, out, "shock");
        quayCrowd(cam, t, f, out, true);
      } else {
        // the crowd watches the burning ship — then THE EXPLOSION at f1087
        quayCrowd(cam, t, f, out, true);
        boatCrew(cam, t, f, out, "shock");
      }
      break;
    case "deadpan":
      if (f < UNLUCKILY) {
        // "Luckily, the blast was over in a second" — the captain on the quay,
        // shrugging it off with a half-smile; two crewmen beside him, unconvinced
        out.places.push(person(cam, { i: 3005, o: CAPTAIN_O, okey: "captain" }, CAPTAIN_HOME[0], 0.05, CAPTAIN_HOME[1], { side: false, mirror: false },
          { mode: "stand", expr: f >= LUCKILY - 2 ? "smile" : "neutral", blink: lidAt(t, 3005, [LUCKILY / FPS]), headTilt: 0.1 }, {}));
        blob(out, CAPTAIN_HOME[0], 0.05, CAPTAIN_HOME[1]);
        out.places.push(person(cam, { i: 3006, o: CREW_O, okey: "crewA" }, -6, 0.05, 13.5, { side: false, mirror: false },
          { mode: "stand", expr: "nervous", blink: lidAt(t, 3006) }, {}));
        blob(out, -6, 0.05, 13.5);
        out.places.push(person(cam, { i: 3007, o: CREW_O, okey: "crewB" }, -2, 0.05, 13.5, { side: false, mirror: false },
          { mode: "stand", expr: "nervous", blink: lidAt(t, 3007) }, {}));
        blob(out, -2, 0.05, 13.5);
      } else {
        // "Unluckily, it was the biggest man-made explosion ever" — the close-up: the
        // captain stares, disbelieving, at the towering smoke column; nobody else in frame
        out.places.push(person(cam, { i: 3005, o: CAPTAIN_O, okey: "captain" }, -2, 0.05, 13, { side: false, mirror: false },
          { mode: "stand", expr: f >= UNLUCKILY - 2 ? "shock" : "neutral", blink: lidAt(t, 3005, [UNLUCKILY / FPS, TNT2 / FPS]), headTilt: -0.06 }, {}));
      }
      break;
    case "explain":
      if (f < WAREHOUSE2) {
        // THE FIREWORKS WAREHOUSE CUTAWAY (S6a): deliberately NO people — the
        // warehouse is the subject, like the es puter cutaway
      } else {
        // the flattened mile: two survivors stand in the rubble, dazed
        out.places.push(person(cam, { i: 3018, o: WALKER(2), okey: "surv1" }, 4, 0.05, 24, { side: false, mirror: false },
          { mode: "stand", expr: f >= FLATTENED - 2 ? "dazed" : "nervous", blink: lidAt(t, 3018, [FLATTENED / FPS]) }, {}));
        blob(out, 4, 0.05, 24);
        out.places.push(person(cam, { i: 3019, o: WALKER(5), okey: "surv2" }, 8, 0.05, 22, { side: false, mirror: false },
          { mode: "stand", expr: "dazed", blink: lidAt(t, 3019, [WAVE / FPS]) }, {}));
        blob(out, 8, 0.05, 22);
      }
      break;
    case "consequence":
      if (f < BLIZZARD) {
        // the relief train in the blizzard (S7a): no people in frame — the train and
        // the snow are the subject
      } else {
        // the giant tree on Boston Common in golden hour (S7b): the volunteers lift it
        treeCrew(cam, t, f, out);
      }
      break;
    case "callback":
      if (f < ENDCARD_AT) {
        // echo of the hook in golden light: the volunteers + a kid around the lit tree
        treeCrew(cam, t, f, out);
      } else {
        // the close-up: two volunteers + the kid by the glowing tree — the END CARD
        // (Subscribe / Like / Share) floats over the last 5 s as an HTML overlay
        out.places.push(person(cam, { i: 3024, o: VOLUNTEER_O, okey: "vol5" }, 57, 0.05, 22, { side: false, mirror: false },
          { mode: "stand", expr: f >= REMEMBER - 2 ? "grin" : "smile", blink: lidAt(t, 3024, [REMEMBER / FPS, BUMPED / FPS]) }, {}));
        blob(out, 57, 0.05, 22);
        out.places.push(person(cam, { i: 3025, o: KID, okey: "volkid" }, 62, 0.05, 26, { side: false, mirror: false },
          { mode: "stand", expr: "grin", blink: lidAt(t, 3025, [BUMPED / FPS]) }, {}));
        blob(out, 62, 0.05, 26);
      }
      break;
    default: break;
  }
  void BOMB; void EXPLOSIVES; void LIFEBOATS;
  void WATCH; void EXPLODED; void SPARK; void WAREHOUSE; void BOSTON; void CHRISTMAS;
  return out;
};
export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
