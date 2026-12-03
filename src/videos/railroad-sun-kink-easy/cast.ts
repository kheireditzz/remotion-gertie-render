// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for Railroad Sun Kink.
// Eli (young engineer, teal jacket + blue cap — like the reference), the rival boss
// (gold suit + black top hat), the rail crew (6 workers with hammers), the driver,
// the station crowd, and the newsboy with the readable newspaper.
// Cards live on the NOINK layer so the world ink pass never outlines their quads.
// Every crowd is 6-9 people, never one lonely figure (Kondo 1 Des 2026).
// KUALITAS REFERENSI — VIDEO ES PUTER + STANDAR VISUAL REL KERETA: characters are BIG
// in frame (medium/close-up dominant, 60-70% of frame height) — the cameras in
// story.ts sit close for that; the cast here keeps everyone whole and readable at
// those distances. Wajah besar, ekspresi JELAS (kaget/senyum/takut).
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, townsfolk, KID, fxNote, fxBurst, fxStars, fxShadow, fxContact,
  Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import {
  FPS, D0, SHOTS, smooth, clamp01, V3,
  BUILT, GAPS, CLICKETY, GO, IN1880, CANYON, OLD, RAIL39, GAP, CLICKETY2, LONG,
  BUT, ENGINEER, IDEA, CLOSE, WELD, RIBBON, GLIDED, RIVAL, NEWS, RODE,
  THEN2, SUMMER2, MAY, BOILED, COIN, PAPER, ROOM, NOT,
  STEEL, THIRD, INCH, MILE, FEET3, GO2,
  HOTTEST, GROAN, TOUCHED, HALFWAY, BUCKLED, SNAKE, TRAIN, NOTRACK, HOLDIT,
  REBUILT, GAPS2, BECAUSE, FLAW, BREATHING,
  NEW_Z, OLD_Z, RAIL_TOP, trainAt,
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
/** Eli, the young engineer (dramatisasi — BUKAN tokoh sejarah): teal jacket like the
 *  reference engineer, blue cap, brown hair, blueprint roll under one arm. */
const ELI_O: Outfit = { jacket: "#1e7a6e", pants: "#3b3f52", boots: "#5a3b2a", hat: "cap", cap: "#2f5fa8", hair: "#5a3b2a", skin: "#ffe2c2" };
/** Eli soot-faced in the callback (after the fire): same outfit, darker skin */
const ELI_SOOT_O: Outfit = { ...ELI_O, skin: "#a87a52" };
/** the rival boss: gold/yellow suit, black top hat, grey hair — the reference boss */
const BOSS_O: Outfit = { jacket: "#d8a92c", pants: "#3b3f52", boots: "#2a2a30", hat: "tophat", hair: "#8a8a8a", skin: "#ffe2c2" };
/** the train driver: dark jacket, blue cap */
const DRIVER_O: Outfit = { jacket: "#2f3a4a", pants: "#2f3a4a", boots: "#2a2a30", hat: "cap", cap: "#2f5fa8", hair: "#2a1a10", skin: "#f5c9a0" };
/** the rail crew + the station crowd: townsfolk in varied outfits */
const WORKER = (v: number) => townsfolk(v);

/** the rail crew: 6 workers along the new line (x -45..-25), laying rail */
const CREW_POS: [number, number][] = [[-44, -2.5], [-40, 2.5], [-36, -2.5], [-32, 2.5], [-28, -2.5], [-24, 2.5]];
/** the station crowd: 7 people by the platform */
const STATION_CROWD: [number, number][] = [[-58, -3], [-54, -2], [-50, -4], [-46, -2], [-60, -5], [-52, 1], [-44, -4]];
/** the callback crowd: 8 people cheering by the rebuilt gap */
const CALLBACK_CROWD: [number, number][] = [[-38, 2], [-36, 5], [-34, 1], [-26, 5], [-24, 2], [-40, 5], [-22, 4], [-42, 1]];

/** Eli, wherever he is (front-facing unless noted) */
const eli = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, y: number, z: number, headTilt = 0, wave = 0, soot = false, side = false) => {
  const swaps = [BUILT / FPS, GAPS / FPS, CLOSE / FPS, COIN / FPS, BUCKLED / FPS, SNAKE / FPS, REBUILT / FPS, BREATHING / FPS];
  const o = soot ? ELI_SOOT_O : ELI_O;
  const okey = soot ? "eliSoot" : "eli";
  out.places.push(person(cam, { i: 2500, o, okey }, x, y, z, { side, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, 2500, swaps), headTilt, wave },
    { mode: "march", phase: (t * 0.9) % 1, expr, blink: lidAt(t, 2500, swaps) }));
  blob(out, x, y, z);
};
/** one crew worker: standing with a hammer (prop) or marching along the line.
 *  y = ground height under the feet (0 on the desert, RAIL_TOP on the bridge deck).
 *  Marching workers MUST translate (walk cycle MAJU — treadmill = BUG, skill
 *  "Animasi & Kamera" 3 Des 2026): marchFrom = first frame of the run,
 *  marchV = speed in m/s along +x. Phase rate 1.1/s matches ~2 m/s (stride 1.8 m). */
const worker = (cam: CamInfo, t: number, f: number, out: Stage, k: number, x: number, y: number, z: number, expr: Expr, march = false, marchFrom = 0, marchV = 0) => {
  const i = 2510 + k;
  const swaps = [WELD / FPS, GLIDED / FPS, GROAN / FPS, BUCKLED / FPS];
  if (march) {
    const mx = x + (Math.max(0, f - marchFrom) / FPS) * marchV; // actually advances
    out.places.push(person(cam, { i, o: WORKER(k), okey: `worker${k}` }, mx, y, z, { side: true, mirror: false },
      { mode: "stand", expr, blink: lidAt(t, i, swaps) },
      { mode: "march", phase: (t * 1.1 + k * 0.17) % 1, expr, blink: lidAt(t, i, swaps) }));
    blob(out, mx, y, z);
    return;
  }
  out.places.push(person(cam, { i, o: WORKER(k), okey: `worker${k}` }, x, y, z, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, i, swaps), prop: ["hammer", 0] }, {}));
  blob(out, x, y, z);
};
/** the whole crew at once */
const crew = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, march = false) => {
  CREW_POS.forEach(([x, z], k) => worker(cam, t, f, out, k, x, 0, z, expr, march));
};
/** the rival boss, front-facing */
const boss = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, z: number, wave = 0) => {
  const swaps = [RIVAL / FPS, NEWS / FPS, REBUILT / FPS];
  out.places.push(person(cam, { i: 2530, o: BOSS_O, okey: "boss" }, x, 0, z, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, 2530, swaps), wave }, {}));
  blob(out, x, 0, z);
};
/** the driver: in the loco cab window while the train runs; standing at the canyon
 *  rim after he jumps clear (f >= 1860). */
const driver = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr) => {
  const swaps = [GLIDED / FPS, TRAIN / FPS, SNAKE / FPS];
  if (f >= 1860 && f < 1890) {
    out.places.push(person(cam, { i: 2540, o: DRIVER_O, okey: "driver" }, 4, RAIL_TOP, 6, { side: false, mirror: false },
      { mode: "stand", expr: "shock", blink: lidAt(t, 2540, swaps), headTilt: -0.1 }, {}));
    blob(out, 4, RAIL_TOP, 6);
    return;
  }
  const tr = trainAt(f);
  const cx = tr.loco.x - 5.2, cy = RAIL_TOP + 1.0, cz = NEW_Z + 1.3;
  out.places.push(person(cam, { i: 2540, o: DRIVER_O, okey: "driver" }, cx, cy, cz, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, 2540, swaps) }, {}));
};
/** one station onlooker, front-facing, cheering */
const onlooker = (cam: CamInfo, t: number, f: number, out: Stage, k: number, x: number, z: number, expr: Expr, wave = 0) => {
  const i = 2550 + k;
  out.places.push(person(cam, { i, o: WORKER(10 + k), okey: `crowd${k}` }, x, 0, z, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, i, [RODE / FPS, BREATHING / FPS]), wave }, {}));
  blob(out, x, 0, z);
};
const stationCrowd = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, wave = 0) => {
  STATION_CROWD.forEach(([x, z], k) => onlooker(cam, t, f, out, k, x, z, expr, wave));
};
const callbackCrowd = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, wave = 0) => {
  CALLBACK_CROWD.forEach(([x, z], k) => onlooker(cam, t, f, out, 20 + k, x, z, expr, wave));
};
/** the newsboy (S3c): holds up the newspaper — the 3D newspaper plane in world.ts
 *  is the readable one; the boy just stands behind it, grinning. */
const newsboy = (cam: CamInfo, t: number, f: number, out: Stage) => {
  out.places.push(person(cam, { i: 2580, o: { ...KID, jacket: "#3b5b9a", hat: "cap", cap: "#8a8a8a" }, okey: "newsboy" },
    -48, 0, -4.6, { side: false, mirror: false },
    { mode: "stand", expr: "grin", blink: lidAt(t, 2580, [NEWS / FPS]) }, {}));
  blob(out, -48, 0, -4.6);
};
/** welding sparks above Eli's torch (S2b, while he welds the ribbon) */
const sparkFx = (f: number, out: Stage, x: number, y: number, z: number) => {
  if (f >= WELD && f < WELD + 40) {
    const u = q(((f - WELD) % 10) / 10, 30);
    out.fx.push({ key: `burst${u}`, cw: 300, ch: 300, draw: (p) => fxBurst(p, u), x, y, z, w: 1.2, h: 1.2 });
  }
};
/** stars above Eli's head when the gap test succeeds in the callback */
const starFx = (f: number, out: Stage, x: number, y: number, z: number) => {
  if (f >= GAPS2 && f < GAPS2 + 18) {
    const u = q((f - GAPS2) / 18, 30);
    out.fx.push({ key: `stars${u}`, cw: 300, ch: 300, draw: (p) => fxStars(p, u), x, y, z, w: 1.6, h: 1.6 });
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
      // S1a is the buckled rail + tilted loco (no people — the disaster is the
      // subject); S1b (f>=90) is Eli's shocked face BIG; S1c (f>=180) pulls back:
      // Eli + 2 workers on the bridge, pointing at the snake rail
      if (f < 90) break;
      else if (f < 180) eli(cam, t, f, out, "shock", 10, RAIL_TOP, 2.5, -0.12);
      else {
        eli(cam, t, f, out, "shock", 10, RAIL_TOP, 2.5, -0.12);
        worker(cam, t, f, out, 0, 6, RAIL_TOP, 4, "shock");
        worker(cam, t, f, out, 1, 14, RAIL_TOP, 4, "shock");
      }
      break;
    case "setting":
      // the camp: Eli + the whole crew laying the smooth rail, the boss watching
      // sternly, the station crowd behind them
      if (f < 470) {
        eli(cam, t, f, out, "stern", -30, 0, 3);
        crew(cam, t, f, out, "neutral");
        boss(cam, t, f, out, "stern", -24, 0, 5);
        stationCrowd(cam, t, f, out, "neutral");
      } else {
        // S2b: Eli welding the ribbon — sparks fly
        eli(cam, t, f, out, "stern", -30, 0, 3);
        sparkFx(f, out, -29, 0.6, 2);
        worker(cam, t, f, out, 0, -34, 0, -2.5, "neutral");
        worker(cam, t, f, out, 1, -26, 0, -2.5, "neutral");
        boss(cam, t, f, out, "stern", -24, 0, 5);
      }
      break;
    case "action":
      if (f < RIVAL) {
        // S3a: the smooth train glides — Eli waves it through, the driver in the
        // cab, the crew cheering
        eli(cam, t, f, out, "grin", -30, 0, 3, 0, 1);
        driver(cam, t, f, out, "grin");
        crew(cam, t, f, out, "laugh");
      } else if (f < NEWS) {
        // S3b: the rival train clacks — the boss laughs at the old line, 2 workers
        boss(cam, t, f, out, "laugh", -24, 0, 5);
        worker(cam, t, f, out, 2, -28, 0, 5, "laugh");
        worker(cam, t, f, out, 3, -20, 0, 5, "laugh");
        driver(cam, t, f, out, "nervous");
      } else {
        // S3c: the newspaper close-up — the newsboy holds it up, grinning
        newsboy(cam, t, f, out);
        boss(cam, t, f, out, "laugh", -44, 0, -2);
      }
      break;
    case "snap":
      if (f < COIN) {
        // S4a: the coin drops into the open spring gap — Eli leaning over the rail
        eli(cam, t, f, out, "neutral", -30, 0, 5.5, 0.3);
        boss(cam, t, f, out, "stern", -26, 0, 8);
      } else if (f < ROOM) {
        // S4b: the coin sits on top of the closed gap, won't go in — Eli nervous
        eli(cam, t, f, out, "nervous", -30, 0, 5.5, 0.3);
        boss(cam, t, f, out, "nervous", -26, 0, 8);
      } else {
        // S4c: the hot wide — Eli wipes sweat, the crew wilting in the heat
        eli(cam, t, f, out, "nervous", -30, 0, 5.5, 0.2);
        worker(cam, t, f, out, 0, -36, 0, 4, "nervous");
        worker(cam, t, f, out, 1, -24, 0, 4, "nervous");
        boss(cam, t, f, out, "nervous", -26, 0, 8);
      }
      break;
    case "explain":
      if (f < MILE) {
        // S5a — THE CUTAWAY: Eli beside the diagram rail, pointing at the arrows
        eli(cam, t, f, out, "neutral", -47, 0, -21, 0, 0, false, true);
      } else {
        // S5b: the old line's gaps — Eli + the boss looking at the joints
        eli(cam, t, f, out, "neutral", -14, 0, 9, 0.1);
        boss(cam, t, f, out, "neutral", -10, 0, 9);
      }
      break;
    case "consequence":
      if (f < HALFWAY) {
        // S6a: the train coming on — Eli on the bridge, starting to worry
        eli(cam, t, f, out, "nervous", 10, RAIL_TOP, 3, -0.1);
        driver(cam, t, f, out, "neutral");
      } else if (f < SNAKE) {
        // S6b: the rail groans into the S-curve — Eli shocked, pointing
        eli(cam, t, f, out, "shock", 10, RAIL_TOP, 3, -0.12);
        worker(cam, t, f, out, 0, 6, RAIL_TOP, 4, "shock");
        worker(cam, t, f, out, 1, 14, RAIL_TOP, 4, "shock");
      } else if (f < 1860) {
        // S6c: the train onto the buckle — the driver shocked in the cab
        eli(cam, t, f, out, "shock", 10, RAIL_TOP, 3, -0.12);
        driver(cam, t, f, out, "shock");
      } else {
        // S6d: after the explosion — Eli + the driver at the rim, shocked,
        // the crew running in (actually advancing +x toward Eli, 2 m/s from 1860f)
        eli(cam, t, f, out, "shock", 6, RAIL_TOP, 5, -0.12);
        driver(cam, t, f, out, "shock");
        worker(cam, t, f, out, 0, 0, RAIL_TOP, 5, "shock", true, 1860, 2);
        worker(cam, t, f, out, 1, 2, RAIL_TOP, 5, "shock", true, 1860, 2);
      }
      break;
    case "callback":
      // echo of the hook in golden light: Eli soot-faced, measuring the NEW gap,
      // the coin dropping in — the crowd cheering, the boss nodding
      eli(cam, t, f, out, f >= GAPS2 - 2 ? "grin" : "neutral", -30, 0, 5.5, 0.25, 0, true);
      starFx(f, out, -30, 2.6, 5.5);
      callbackCrowd(cam, t, f, out, "laugh", 1);
      boss(cam, t, f, out, "grin", -24, 0, 8);
      break;
    default: break;
  }
  void BUILT; void GAPS; void CLICKETY; void GO; void IN1880; void CANYON; void OLD; void RAIL39; void GAP; void CLICKETY2; void LONG;
  void BUT; void ENGINEER; void IDEA; void CLOSE; void WELD; void RIBBON; void GLIDED; void RODE;
  void THEN2; void SUMMER2; void MAY; void BOILED; void PAPER; void NOT;
  void STEEL; void THIRD; void INCH; void FEET3; void GO2;
  void HOTTEST; void GROAN; void TOUCHED; void HOLDIT; void NOTRACK; void TRAIN;
  void REBUILT; void BECAUSE; void FLAW;
  void viewOf; void fxNote; void KID; void D0;
  return out;
};
export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
