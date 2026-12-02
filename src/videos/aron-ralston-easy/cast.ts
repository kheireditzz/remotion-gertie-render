// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for Aron Ralston.
// Aron Ralston, the climber trapped 127 hours in Bluejohn Canyon, Utah (2003),
// two fellow hikers in the setting wide, two rescuers by the helicopter.
// Cards live on the NOINK layer so the world ink pass never outlines their quads.
// Every crowd is 3-4 people, never one lonely figure (Kondo 1 Des 2026) — except the
// deliberate solitude beats: Aron alone when the boulder pins him (S1, S3-S5),
// and the clean explanation cutaway (S7a, no people at all — the diorama is the subject).
// KUALITAS REFERENSI — VIDEO ES PUTER: characters are BIG in frame (medium/close-up
// dominant, 60-70% of frame height) — the cameras in story.ts sit close for that; the
// cast here keeps everyone whole and readable at those distances.
// RIG: Aron's right arm is NEVER drawn in detail while pinned (hidden behind the
// boulder); after the snap (S5b+) the forearm is a white bandage wrap drawn as a
// billboarded Fx over his right forearm — no gore, no fingers.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, townsfolk, KID, fxNote, fxBurst, fxPuff, fxStars, fxShadow, fxContact,
  Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import {
  FPS, D0, SHOTS, smooth, clamp01, V3,
  HE, BOULDER_W, SLAMMED2, PINNING, ARM, ARON, CLIMBER, BLUEJOHN, UTAH, APRIL,
  Y2003, TOLD, NOBODY, ARON2, AN800, BOULDER2, CRUSHED, PUSHED, PULLED,
  CHIPPED, KNIFE, NOTHING, BOTTLE, BURRITOS, HELP, DAY1, DAY2, DAY3, WATER,
  FOOD, DAY5, DRANK, CARVED, FILMED, EXPECT, MORNING, THEN, DAWN, DAY6, IDEA,
  BREAK, TWISTED, SNAPPED, CUT, FREE, HOUR, LUCKILY, FREE2, UNLUCKILY, CLIMB_W,
  RAPPEL_W, SIXTYFIVE, HIKE, SEVENM, DESERT, HERE, SLOT, CRACKS, SHOULDERS,
  ROCK, NOWHERE, DOOR, OUTSIDE, SIX, HELICOPTER, FOUND, LOST, KEPT, TODAY,
  CUT2, FILM, H127, NEVER, UP,
  PINCH, BOULDER, MOUTH, RAPPEL, DIORAMA, RESCUE, CLIMB,
  ARON_PINNED, ARON_SIT, ARON_CARVE,
  aronWalkAt, aronOutAt, rappelAt, aronHikeAt, heliAt,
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
/** Aron Ralston, climber: rust-orange jacket, dark trousers, hiking boots,
 *  dark-blue cap, brown hair — the "Bluejohn climber". */
const ARON_O: Outfit = { jacket: "#c8542e", pants: "#3b3f52", boots: "#4a3426", hat: "cap", cap: "#2e4a6a", hair: "#3a2a1a", skin: "#ffe2c2" };
/** rescue helicopter crew: red-orange rescue jackets, dark trousers, caps */
const RESCUE1_O: Outfit = { jacket: "#d83a2a", pants: "#3b3f52", boots: "#4a3426", hat: "cap", cap: "#d83a2a", hair: "#2a1a10", skin: "#ecd0b6" };
const RESCUE2_O: Outfit = { jacket: "#e86a2a", pants: "#3b3f52", boots: "#4a3426", hat: "cap", cap: "#e86a2a", hair: "#1a120a", skin: "#f5c9a0" };
const HIKER = (v: number) => townsfolk(v);

/** Aron, front-facing, at a given position */
const aron = (cam: CamInfo, t: number, f: number, out: Stage, pos: V3, expr: Expr, prop: FrontOpts["prop"] = null, headTilt = 0, mode: FrontOpts["mode"] = "stand", wave?: number, y = D0) => {
  out.places.push(person(cam, { i: 2400, o: ARON_O, okey: "aron" }, pos[0], y, pos[2], { side: false, mirror: false },
    { mode, expr, prop, wave, blink: lidAt(t, 2400, [BOULDER_W / FPS, SNAPPED / FPS, LUCKILY / FPS, UNLUCKILY / FPS, HELICOPTER / FPS, NEVER / FPS]), headTilt }, {}));
  blob(out, pos[0], y, pos[2]);
};
/** one rescuer, front-facing */
const rescuer = (cam: CamInfo, t: number, f: number, out: Stage, k: number, x: number, z: number, expr: Expr) => {
  const outfits: [Outfit, string][] = [[RESCUE1_O, "res1"], [RESCUE2_O, "res2"]];
  const [o, key] = outfits[k % 2], i = 2401 + (k % 2);
  out.places.push(person(cam, { i, o, okey: key }, x, D0, z, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, i, [HELICOPTER / FPS, NEVER / FPS]) }, {}));
  blob(out, x, D0, z);
};
/** a fellow hiker in the callback crowd */
const hiker = (cam: CamInfo, t: number, f: number, out: Stage, k: number, x: number, z: number, expr: Expr) => {
  const i = 2410 + k;
  out.places.push(person(cam, { i, o: HIKER(k), okey: `hik${k}` }, x, D0, z, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, i, [NEVER / FPS]) }, {}));
  blob(out, x, D0, z);
};

/** Aron walks FORWARD along the canyon floor (S2) — feet stepping while the
 *  body travels, no treadmill. He walks alone: he told no one where he was. */
const walkSolo = (cam: CamInfo, t: number, f: number, out: Stage) => {
  const p = aronWalkAt(f, 0), i = 2400;
  // Mirror rule (fix 3 Des 2026): mirror when the +z walk direction is camera-LEFT,
  // i.e. when cam.right.z < 0. The old rule (right.x < 0) is the same for the S2
  // cameras but wrong for side cameras (it moonwalked S6b — Aron faced screen-right
  // while travelling screen-left). Same fix in walkOut / hikeOut.
  const mirror = cam.right.z < 0; // walking +z: mirror when the walk direction is camera-left
  out.places.push(person(cam, { i, o: ARON_O, okey: "aron" }, p.x, D0, p.z, { side: p.moving, mirror },
    { mode: "stand", expr: "neutral", blink: lidAt(t, i) },
    { mode: "march", phase: (t * 1.6) % 1, expr: "neutral", blink: lidAt(t, i) }));
  blob(out, p.x, D0, p.z);
};

/** Aron walks OUT of the canyon after the flash (S5b) — bandaged arm at his
 *  side, relief on his face. Side march; the bandage reads in the front shots. */
const walkOut = (cam: CamInfo, t: number, f: number, out: Stage) => {
  const p = aronOutAt(f), i = 2400;
  const mirror = cam.right.z < 0; // mirror when the +z walk is camera-left (see walkSolo)
  out.places.push(person(cam, { i, o: ARON_O, okey: "aron" }, p.x, D0, p.z, { side: p.moving, mirror },
    { mode: "stand", expr: "relief", blink: lidAt(t, i) },
    { mode: "march", phase: (t * 1.6) % 1, expr: "relief", blink: lidAt(t, i) }));
  blob(out, p.x, D0, p.z);
};

/** Aron hikes FORWARD on the desert trail (S6b) — no treadmill */
const hikeOut = (cam: CamInfo, t: number, f: number, out: Stage) => {
  const p = aronHikeAt(f), i = 2400;
  const mirror = cam.right.z < 0; // mirror when the +z walk is camera-left (see walkSolo)
  out.places.push(person(cam, { i, o: ARON_O, okey: "aron" }, p.x, D0, p.z, { side: p.moving, mirror },
    { mode: "stand", expr: "neutral", blink: lidAt(t, i) },
    { mode: "march", phase: (t * 1.6) % 1, expr: "neutral", blink: lidAt(t, i) }));
  blob(out, p.x, D0, p.z);
};

/** the white bandage wrap over Aron's right forearm (post-snap, front shots
 *  only): a billboarded white capsule placed at his right forearm, a little
 *  toward the camera so it draws over the jacket sleeve. No gore, no fingers.
 *  SMALL and tucked to the torso (fix 3 Des 2026): at 0.26 x 0.5 m it read as a
 *  white surfboard floating beside him (still f2450 v2). */
const bandageFx = (cam: CamInfo, out: Stage, x: number, y: number, z: number) => {
  const dx = cam.pos.x - x, dz = cam.pos.z - z, dl = Math.hypot(dx, dz) || 1;
  const bx = x - cam.right.x * 0.24 + (dx / dl) * 0.1;
  const bz = z - cam.right.z * 0.24 + (dz / dl) * 0.1;
  out.fx.push({
    key: "bandage", cw: 200, ch: 300,
    draw: (p) => {
      p.ell(100, 150, 48, 118, "#f5f2ea");
      p.stroke([[62, 100], [138, 100]], 7, "#c8c2b4");
      p.stroke([[62, 150], [138, 150]], 7, "#c8c2b4");
      p.stroke([[62, 200], [138, 200]], 7, "#c8c2b4");
      p.dot(100, 262, 14, "#d8d2c4");
    },
    x: bx, y: y + 0.95, z: bz, w: 0.18, h: 0.36,
  });
};

/** dust + stars at the impact (f 44-90): the boulder slams down */
const impactFx = (f: number, out: Stage) => {
  if (f >= BOULDER_W && f < BOULDER_W + 46) {
    const u = q((f - BOULDER_W) / 46, 30);
    out.fx.push({ key: `dust${u}`, cw: 300, ch: 300, draw: (p) => fxPuff(p, u), x: -0.8, y: 0.5, z: -6, w: 2.0, h: 1.2 });
  }
  if (f >= BOULDER_W && f < BOULDER_W + 18) {
    const u = q((f - BOULDER_W) / 18, 30);
    out.fx.push({ key: `stars${u}`, cw: 300, ch: 300, draw: (p) => fxStars(p, u), x: 0, y: 2.6, z: -6, w: 1.2, h: 1.2 });
  }
};
/** rock chips flying as Aron chips the wall with his knife (f 613-660) */
const chipFx = (f: number, out: Stage) => {
  if (f >= CHIPPED && f < CHIPPED + 48) {
    const u = q((f - CHIPPED) / 48, 30);
    out.fx.push({ key: `chips${u}`, cw: 300, ch: 300, draw: (p) => fxBurst(p, u), x: -1.1, y: 1.1, z: -6, w: 1.2, h: 1.2 });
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
      // S1a is the falling boulder + Aron recoiling; S1b (f>=60) is Aron's
      // shocked face BIG, the boulder wedged at his side, his right arm
      // hidden behind it. He is alone in the canyon — no one else is here.
      if (f < 60) {
        aron(cam, t, f, out, ARON_PINNED, f >= BOULDER_W - 2 ? "shock" : "neutral", null, f >= BOULDER_W - 2 ? -0.12 : 0);
      } else {
        aron(cam, t, f, out, ARON_PINNED, "shock", null, -0.12);
      }
      impactFx(f, out);
      break;
    case "setting":
      // Aron walks FORWARD along the canyon floor, alone, the sandstone walls
      // towering both sides; then the wide canyon under a strip of blue sky.
      walkSolo(cam, t, f, out);
      break;
    case "action":
      if (f < CHIPPED) {
        // S3a: Aron leans on the boulder and PUSHES with all his weight —
        // side push pose, hands on the rock; the boulder does not move.
        // He stands on the boulder's east side and pushes toward the west
        // (the boulder is on his right), so he faces screen-left from the
        // S3a camera: mirror = true. (Fix 3 Des 2026: boulder moved to his
        // right side, so the push side flips with it.)
        const mirror = true;
        out.places.push(person(cam, { i: 2400, o: ARON_O, okey: "aron" }, 0.6, D0, -6, { side: true, mirror },
          { mode: "stand", expr: "stern", blink: lidAt(t, 2400) },
          { mode: "push", phase: (t * 0.8) % 1, pose: 0.75, hand: [540, 600], expr: "stern", blink: lidAt(t, 2400) }));
        blob(out, 0.6, D0, -6);
      } else if (f < BOTTLE) {
        // S3b: close-up — Aron chips at the rock with his little knife.
        aron(cam, t, f, out, ARON_PINNED, "stern", ["knife", 0.6], -0.08);
        chipFx(f, out);
      } else {
        // S3c: the water is gone — Aron shakes the empty bottle, staring at it.
        aron(cam, t, f, out, ARON_PINNED, "nervous", null, 0.12);
      }
      break;
    case "escalation":
      if (f < CARVED) {
        // S4a: day one, two, three — Aron sits slumped, leaning on the west
        // wall, exhausted, the light hard and high.
        aron(cam, t, f, out, ARON_SIT, "dazed", null, 0.1, "sit");
      } else {
        // S4b: on day five he carves his name into the wall and films a
        // goodbye — the camcorder is a world prop in his hand.
        aron(cam, t, f, out, ARON_CARVE, "neutral", null, -0.1);
      }
      break;
    case "snap":
      if (f < FREE) {
        // S5a: golden dawn — Aron's strained face, the dull two-inch blade,
        // the boulder. The WHITE FLASH lands at "snapped." (story.ts FLASHES).
        aron(cam, t, f, out, ARON_PINNED, f >= TWISTED - 2 ? "pained" : "stern", ["knife", 0.8], -0.1);
      } else {
        // S5b: he is FREE — Aron walks OUT of the canyon, relief on his face.
        walkOut(cam, t, f, out);
      }
      break;
    case "deadpan":
      if (f < RAPPEL_W) {
        // S6a: "Luckily, he was free" — Aron rappels DOWN the 65-foot cliff
        // on the rope (world prop), one hand on the rope, bandage on his arm.
        const r = rappelAt(f);
        aron(cam, t, f, out, RAPPEL, "relief", null, 0, "stand", undefined, r.y);
        bandageFx(cam, out, RAPPEL[0], r.y, RAPPEL[2]);
      } else {
        // S6b: "Unluckily, he still had to hike seven miles" — Aron hikes
        // FORWARD on the desert trail under the hard sun.
        hikeOut(cam, t, f, out);
      }
      break;
    case "explain":
      // THE CUTAWAY (S7): the slot-canyon cross-section diorama — deliberately
      // NO people in S7a. In S7b Aron stands beside it, looking at the model.
      if (f >= ROCK) {
        aron(cam, t, f, out, [-13, 0, 48], "neutral", null, -0.08);
      }
      break;
    case "callback":
      if (f < TODAY) {
        // S8a: "Six hours later, a helicopter found him" — Aron waves at the
        // helicopter (world prop, rotor spinning), two rescuers behind him.
        aron(cam, t, f, out, RESCUE, f >= FOUND - 2 ? "smile" : "relief", null, -0.08, "stand", 1);
        bandageFx(cam, out, RESCUE[0], D0, RESCUE[2]);
        // Rescuers tucked in (fix 3 Des 2026): at ±2.5 the right one was half-cut
        // at the frame edge in S8a; at ±1.8 both fit with margin.
        rescuer(cam, t, f, out, 0, 1.8, 43, "smile");
        rescuer(cam, t, f, out, 1, -1.8, 43, "smile");
      } else {
        // S8b: "he kept climbing, and he climbs today" — Aron climbs the rocky
        // slope, smiling, the two rescuers behind him. Symmetric S8b camera now,
        // so both rescuers fit (fix 3 Des 2026: the old x 2.2 camera cut the left
        // rescuer in half at f2450 v2). No hikers here: five people cannot fit the
        // narrow 9:16 wedge at this depth without someone being cut.
        aron(cam, t, f, out, CLIMB, "smile", null, -0.08);
        bandageFx(cam, out, CLIMB[0], D0, CLIMB[2]);
        rescuer(cam, t, f, out, 0, 1.1, 64.5, "smile");
        rescuer(cam, t, f, out, 1, -1.1, 64.5, "smile");
      }
      break;
    default: break;
  }
  void HE; void SLAMMED2; void PINNING; void ARM; void ARON; void CLIMBER; void BLUEJOHN; void UTAH; void APRIL;
  void Y2003; void TOLD; void NOBODY; void ARON2; void AN800; void BOULDER2; void CRUSHED; void PUSHED; void PULLED;
  void KNIFE; void NOTHING; void BURRITOS; void HELP; void DAY1; void DAY2; void DAY3; void WATER;
  void FOOD; void DAY5; void DRANK; void FILMED; void EXPECT; void MORNING; void THEN; void DAWN; void DAY6; void IDEA;
  void BREAK; void CUT; void HOUR; void FREE2; void SIXTYFIVE; void HIKE; void SEVENM; void DESERT; void HERE; void SLOT; void CRACKS; void SHOULDERS;
  void NOWHERE; void DOOR; void OUTSIDE; void SIX; void LOST; void KEPT; void CUT2; void FILM; void H127; void UP;
  void PINCH; void BOULDER; void MOUTH; void RAPPEL; void DIORAMA; void RESCUE; void CLIMB;
  void ARON_PINNED; void ARON_SIT; void ARON_CARVE;
  void aronWalkAt; void aronOutAt; void aronHikeAt; void heliAt;
  void viewOf; void fxNote; void fxBurst; void KID;
  return out;
};
export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
