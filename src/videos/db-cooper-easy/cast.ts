// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for D.B. Cooper.
// Dan Cooper (dark suit, black tie, dark hair — NOTE: toon.ts has no sunglasses drawing,
// so the sunglasses are not shown; see story.ts RIG CHECK), Florence Schaffner + Tina
// Mucklow (flight attendants), the pilot, FBI agents, the boy who found the money, and
// the passengers. Cards live on the NOINK layer so the world ink pass never outlines
// their quads.
// Every crowd is 4-6 people, never one lonely figure (Kondo 1 Des 2026) — except the
// deliberate solitude beats: Cooper alone in the forest (S6b/S6c, "no plan at all") and
// the empty clearing (S5b, "nobody knows if he survived").
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, townsfolk, KID, fxNote, fxBurst, fxStars, fxShadow, fxContact,
  Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import {
  FPS, D0, SHOTS, smooth, clamp01, JUMPED, MONEY200, HIJACKING, DAN, PORTLAND, SUIT, TIE_W,
  BOUGHT, TICKET, SAT, HANDED, NOTE, BOMB, OPENED, RED, DEMAND, PARACHUTES, GAVE,
  LOW, SOMEWHERE, OPENED2, JUMPED2, PARACHUTE_W, OPENED3, UNLUCKILY, SURVIVED,
  DUMMY, LOAFERS, OFFICE, JUMPED3, FOUND2, COLUMBIA, CLOSED, FBI_W, REMEMBER, JUMPED4,
  SKY, deplaneAt, terminalWalkAt, cooperJumpAt, cooperDescentAt, planeAt, CABIN, ARCHIVE,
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
const COOPER: Outfit = { jacket: "#23232e", pants: "#23232e", boots: "#1a1a1a", hat: "hair", hair: "#2a2018", skin: "#ffe2c2" };
const FLORENCE: Outfit = { jacket: "#2f5f8a", pants: "#2f5f8a", boots: "#1a1a1a", hat: "hair", hair: "#5a3b2a", dress: "#2f5f8a", skin: "#f5c9a0" };
const TINA: Outfit = { jacket: "#6a3a5a", pants: "#6a3a5a", boots: "#1a1a1a", hat: "hair", hair: "#2a2018", dress: "#6a3a5a", skin: "#ecd0b6" };
const PILOT: Outfit = { jacket: "#1f3a5a", pants: "#1f3a5a", boots: "#1a1a1a", hat: "cap", cap: "#1f3a5a" };
const FBI: Outfit = { jacket: "#2a2a30", pants: "#2a2a30", boots: "#1a1a1a", hat: "hair", hair: "#4a4a4a", skin: "#ffe2c2" };
const WALKER = (v: number) => townsfolk(v);

/** Cooper standing in the open rear doorway (hook + callback + jump).
 *  y = the airstair-top / sill height his feet stand on. No contact blob: he is
 *  3 m up in a doorway, not on the ground (a blob there would float in mid-air).
 *  pack: draw the tan parachute-harness straps on his chest (he wears the pack from
 *  the handover on; the hook is a flash-forward of the jump). Default false so the
 *  callback stays pixel-identical to verified v1. */
const cooperAtDoor = (cam: CamInfo, t: number, out: Stage, x: number, y: number, z: number, expr: Expr, pack = false) => {
  out.places.push(person(cam, { i: 1000, o: COOPER, okey: "cooper" }, x, y, z, { side: false, mirror: false },
    { mode: "stand", expr, pack, blink: lidAt(t, 1000, [JUMPED / FPS, JUMPED2 / FPS, JUMPED4 / FPS]) }, {}));
};

/** passengers deplaning: they really walk FORWARD (+z) off the plane and across the tarmac */
const deplaneCrew = (cam: CamInfo, t: number, f: number, out: Stage) => {
  for (let k = 0; k < 4; k++) {
    const p = deplaneAt(f, k), i = 1010 + k;
    const mirror = cam.right.z < 0; // walking +z: mirror when +z is camera-left
    out.places.push(person(cam, { i, o: WALKER(k + 2), okey: `dep${k}` }, p.x, D0, p.z, { side: p.moving, mirror },
      { mode: "stand", expr: "neutral", blink: lidAt(t, i) },
      { mode: "march", phase: (t * 1.6 + k * 0.2) % 1, expr: "neutral", blink: lidAt(t, i) }));
    blob(out, p.x, D0, p.z);
  }
};

/** terminal crowd STROLLING toward the gate — they really walk forward (+x) along the
 *  terminal front, feet stepping while the body travels (no treadmill) */
const terminalCrowd = (cam: CamInfo, t: number, f: number, out: Stage, s: { a: number; b: number }) => {
  const paths: [number, number, number, number, number][] = [
    [-16, -27, -2, -27, 1020], [-18, -25, -4, -25, 1021], [-14, -29, 0, -29, 1022], [-10, -26, 4, -26, 1023],
  ];
  paths.forEach(([x0, z0, x1, z1, i], k) => {
    const u = smooth((f - s.a) / Math.max(1, s.b - s.a));
    const x = x0 + (x1 - x0) * u, z = z0 + (z1 - z0) * u;
    const moving = u < 0.98;
    const dx = x1 - x0, dz = z1 - z0;
    const mirror = dx * cam.right.x + dz * cam.right.z < 0;
    out.places.push(person(cam, { i, o: WALKER(k + 3), okey: `term${k}` }, x, D0, z, { side: moving, mirror },
      { mode: "stand", expr: "neutral", blink: lidAt(t, i) },
      { mode: "march", phase: (t * 0.55 + k * 0.37) % 1, expr: "neutral", blink: lidAt(t, i) }));
    blob(out, x, D0, z);
  });
};

/** ground crew on the tarmac looking up as the plane lifts (S4b) — the first one waves */
const lookUpCrew = (cam: CamInfo, t: number, out: Stage, spots: [number, number, number][], expr: Expr) => {
  spots.forEach(([x, z, i], k) => {
    out.places.push(person(cam, { i, o: WALKER(k + 2), okey: `up${k}` }, x, D0, z, { side: false, mirror: false },
      { mode: "stand", expr, blink: lidAt(t, i), headTilt: -0.12, wave: k === 0 ? 1 : undefined }, {}));
    blob(out, x, D0, z);
  });
};

/** the money burst at "$200" (114f, hook) — green star burst at the open door */
const moneyBurstFx = (f: number, out: Stage, x: number, y: number, z: number) => {
  if (f >= MONEY200 && f < MONEY200 + 30) {
    const u = q((f - MONEY200) / 30, 30);
    out.fx.push({ key: `money${u}`, cw: 300, ch: 300, draw: (p) => fxBurst(p, u, "#9fe08a"), x, y, z, w: 2.6, h: 2.6 });
  }
};

/** sparkle burst on the river money when the boy finds it */
const riverSparkleFx = (f: number, out: Stage) => {
  if (f >= FOUND2 && f < FOUND2 + 39) {
    const u = q((f - FOUND2) / 39, 30);
    out.fx.push({ key: `river${u}`, cw: 300, ch: 300, draw: (p) => fxStars(p, u), x: 6, y: 1.2, z: 60, w: 2.4, h: 2.4 });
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
      // the money shot: Cooper WHOLE on the airstair at the open rear door from frame 0,
      // calm as anything, parachute pack on his back (harness straps on his chest), rain
      // behind him, money flying. V17 FIX: he stands at (-24.4, 2.26, -8) — on step 2 of
      // the airstair, BEHIND the tail-cone apex (-24.25). In v1 he stood at (-22.6, 3.0,
      // -8), INSIDE the tail cone, and the cone hid his whole body (only his head showed).
      // Florence + 2 crew watch from the tarmac below, shocked, looking up (real reaction,
      // scale + stakes) — moved closer to the tail so the S1b side camera sees them too.
      cooperAtDoor(cam, t, out, -24.4, 2.26, -8, "neutral", true);
      moneyBurstFx(f, out, -22.4, 4.2, -8);
      if (f >= 90) {
        out.places.push(person(cam, { i: 1001, o: FLORENCE, okey: "florence" }, -24.5, D0, -3.5, { side: false, mirror: false },
          { mode: "stand", expr: "shock", blink: lidAt(t, 1001, [JUMPED / FPS]), headTilt: -0.12 }, {}));
        blob(out, -24.5, D0, -3.5);
        lookUpCrew(cam, t, out, [[-26, -3, 1002], [-26.3, -4.2, 1003]], "shock");
      }
      break;
    case "setting":
      if (f < 420) {
        // Portland terminal wide: the crowd strolls toward the gate; Cooper among them,
        // quiet, dark suit — introduced as one passenger among many
        terminalCrowd(cam, t, f, out, { a: 295, b: 420 });
        out.places.push(person(cam, { i: 1000, o: COOPER, okey: "cooper" }, -12, D0, -27, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 1000, [DAN / FPS]) }, {}));
        blob(out, -12, D0, -27);
      } else if (f < 520) {
        // Cooper walks FORWARD (+x) along the terminal front to the gate — no treadmill
        const w = terminalWalkAt(f);
        const mirror = cam.right.x < 0;
        out.places.push(person(cam, { i: 1000, o: COOPER, okey: "cooper" }, w.x, D0, w.z, { side: w.moving, mirror },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 1000, [TICKET / FPS]) },
          { mode: "march", phase: (t * 1.6) % 1, expr: "neutral", blink: lidAt(t, 1000) }));
        blob(out, w.x, D0, w.z);
        terminalCrowd(cam, t, f, out, { a: 420, b: 520 });
      } else {
        // seated in the cabin like any other passenger — Cooper in his seat, Florence
        // smiling in the aisle, Tina + 3 passengers seated around them
        out.places.push(person(cam, { i: 1000, o: COOPER, okey: "cooper" }, 13.5, 0.05, 17, { side: false, mirror: false },
          { mode: "sit", expr: f >= SAT - 2 ? "neutral" : "neutral", blink: lidAt(t, 1000, [SAT / FPS]) }, {}));
        out.places.push(person(cam, { i: 1001, o: FLORENCE, okey: "florence" }, 15.5, D0, 17.5, { side: false, mirror: false },
          { mode: "stand", expr: "grin", blink: lidAt(t, 1001) }, {}));
        blob(out, 15.5, D0, 17.5);
        out.places.push(person(cam, { i: 1004, o: TINA, okey: "tina" }, 11.5, 0.05, 15.4, { side: false, mirror: false },
          { mode: "sit", expr: "neutral", blink: lidAt(t, 1004) }, {}));
        const seats: [number, number, number][] = [[16.5, 15.4, 1005], [11.5, 18.6, 1006], [16.5, 18.6, 1007]];
        seats.forEach(([x, z, i], k) => {
          out.places.push(person(cam, { i, o: WALKER(k + 4), okey: `pax${k}` }, x, 0.05, z, { side: false, mirror: false },
            { mode: "sit", expr: "neutral", blink: lidAt(t, i) }, {}));
        });
      }
      break;
    case "action":
      if (f < 750) {
        // the note: Cooper seated, holding it out; Florence takes it at "handed" (640f)
        // and goes shock at "note." (668f). The note itself is an fx card at the hand.
        out.places.push(person(cam, { i: 1000, o: COOPER, okey: "cooper" }, 13.5, 0.05, 17, { side: false, mirror: false },
          { mode: "sit", expr: "stern", blink: lidAt(t, 1000, [HANDED / FPS]), wave: f < HANDED - 2 ? 1 : undefined }, {}));
        out.places.push(person(cam, { i: 1001, o: FLORENCE, okey: "florence" }, 15.5, D0, 17.5, { side: false, mirror: false },
          { mode: "stand", expr: f >= NOTE - 2 ? "shock" : "neutral", blink: lidAt(t, 1001, [NOTE / FPS]) }, {}));
        blob(out, 15.5, D0, 17.5);
        const nx = f < HANDED - 2 ? 14.3 : 15.2;
        out.fx.push({ key: "note", cw: 300, ch: 300, draw: (p) => fxNote(p, 0), x: nx, y: 1.3, z: 17.2, w: 0.5, h: 0.5 });
        out.places.push(person(cam, { i: 1004, o: TINA, okey: "tina" }, 11.5, 0.05, 15.4, { side: false, mirror: false },
          { mode: "sit", expr: "neutral", blink: lidAt(t, 1004) }, {}));
      } else if (f < 860) {
        // the briefcase opens ON SCREEN (world lid at "opened" 754f): red sticks + wires
        // visible inside. Florence + Tina go shock at "bomb" / "red" / "wires".
        out.places.push(person(cam, { i: 1000, o: COOPER, okey: "cooper" }, 13.5, 0.05, 17, { side: false, mirror: false },
          { mode: "sit", expr: "stern", blink: lidAt(t, 1000, [OPENED / FPS]), headTilt: 0.1 }, {}));
        out.places.push(person(cam, { i: 1001, o: FLORENCE, okey: "florence" }, 15.5, D0, 17.5, { side: false, mirror: false },
          { mode: "stand", expr: f >= BOMB - 2 ? "shock" : "nervous", blink: lidAt(t, 1001, [BOMB / FPS, RED / FPS]), headTilt: -0.08 }, {}));
        blob(out, 15.5, D0, 17.5);
        out.places.push(person(cam, { i: 1004, o: TINA, okey: "tina" }, 11.5, 0.05, 15.4, { side: false, mirror: false },
          { mode: "sit", expr: f >= RED - 2 ? "shock" : "neutral", blink: lidAt(t, 1004, [RED / FPS]) }, {}));
        out.places.push(person(cam, { i: 1008, o: PILOT, okey: "pilot" }, 16.5, 0.05, 15.4, { side: false, mirror: false },
          { mode: "sit", expr: "stern", blink: lidAt(t, 1008) }, {}));
      } else {
        // the demand: Cooper STANDS, stern, pointing — Florence + Tina nervous, pilot stern
        out.places.push(person(cam, { i: 1000, o: COOPER, okey: "cooper" }, 13.5, D0, 17, { side: false, mirror: false },
          { mode: "stand", expr: "stern", blink: lidAt(t, 1000, [DEMAND / FPS]), wave: f >= DEMAND - 2 ? 1 : undefined }, {}));
        blob(out, 13.5, D0, 17);
        out.places.push(person(cam, { i: 1001, o: FLORENCE, okey: "florence" }, 15.5, D0, 17.5, { side: false, mirror: false },
          { mode: "stand", expr: "nervous", blink: lidAt(t, 1001, [PARACHUTES / FPS]) }, {}));
        blob(out, 15.5, D0, 17.5);
        out.places.push(person(cam, { i: 1004, o: TINA, okey: "tina" }, 11.5, D0, 15.4, { side: false, mirror: false },
          { mode: "stand", expr: "nervous", blink: lidAt(t, 1004) }, {}));
        blob(out, 11.5, D0, 15.4);
        out.places.push(person(cam, { i: 1008, o: PILOT, okey: "pilot" }, 16.5, D0, 15.4, { side: false, mirror: false },
          { mode: "stand", expr: "stern", blink: lidAt(t, 1008) }, {}));
        blob(out, 16.5, D0, 15.4);
      }
      break;
    case "snap":
      if (f < 1100) {
        // Seattle handover: Cooper + 2 FBI agents at the cart (money bags + 4 packs are
        // world props), Tina watching — and the passengers walk off FORWARD down the
        // airstair and across the tarmac (deplaneCrew, no treadmill)
        out.places.push(person(cam, { i: 1000, o: COOPER, okey: "cooper" }, 8.5, D0, 5.5, { side: false, mirror: false },
          { mode: "stand", expr: f >= GAVE - 2 ? "grin" : "stern", blink: lidAt(t, 1000, [GAVE / FPS]) }, {}));
        blob(out, 8.5, D0, 5.5);
        out.places.push(person(cam, { i: 1009, o: FBI, okey: "fbi1" }, 11.5, D0, 5.5, { side: false, mirror: false },
          { mode: "stand", expr: "stern", blink: lidAt(t, 1009) }, {}));
        blob(out, 11.5, D0, 5.5);
        out.places.push(person(cam, { i: 1010, o: FBI, okey: "fbi2" }, 10, D0, 2.5, { side: false, mirror: false },
          { mode: "stand", expr: "stern", blink: lidAt(t, 1010), wave: f >= GAVE - 2 ? 1 : undefined }, {}));
        blob(out, 10, D0, 2.5);
        out.places.push(person(cam, { i: 1004, o: TINA, okey: "tina" }, 6.5, D0, 6.5, { side: false, mirror: false },
          { mode: "stand", expr: "nervous", blink: lidAt(t, 1004) }, {}));
        blob(out, 6.5, D0, 6.5);
        deplaneCrew(cam, t, f, out);
      } else if (f < 1206) {
        // the plane lifts, low and slow — ground crew on the tarmac look up and wave
        lookUpCrew(cam, t, out, [[-4, 10, 1011], [2, 12, 1012], [6, 10, 1013], [-8, 12, 1014]], "shock");
        out.places.push(person(cam, { i: 1008, o: PILOT, okey: "pilot" }, 0, D0, 8, { side: false, mirror: false },
          { mode: "stand", expr: "stern", blink: lidAt(t, 1008, [LOW / FPS]), wave: 1 }, {}));
        blob(out, 0, D0, 8);
      } else if (f < 1300) {
        // low over the forest at dusk: the plane is the subject; nobody visible outside it
        // (Cooper + crew are inside). Deliberately empty of people — the forest + plane fill it.
      } else {
        // the back door — and jumped: Cooper falls away from the airborne plane while
        // Tina watches from the doorway, shocked
        const j = cooperJumpAt(f);
        const p = planeAt(f);
        out.places.push(person(cam, { i: 1000, o: COOPER, okey: "cooper" }, j.x, j.y, j.z, { side: false, mirror: false },
          { mode: "fall", expr: "shock", blink: lidAt(t, 1000, [JUMPED2 / FPS]) }, {}));
        out.places.push(person(cam, { i: 1004, o: TINA, okey: "tina" }, p.x - 22.6, p.y - 0.5, p.z, { side: false, mirror: false },
          { mode: "stand", expr: "shock", blink: lidAt(t, 1004, [OPENED2 / FPS]), headTilt: -0.12 }, {}));
      }
      break;
    case "deadpan":
      if (f < 1478) {
        // "Luckily, the parachute opened" — Cooper descends slowly under the open canopy
        // (world mesh above him), dazed but alive, over the night forest
        const cd = cooperDescentAt(f);
        out.places.push(person(cam, { i: 1000, o: COOPER, okey: "cooper" }, cd.x, cd.y, cd.z, { side: false, mirror: false },
          { mode: "fall", expr: f >= OPENED3 - 2 ? "relief" : "dazed", blink: lidAt(t, 1000, [PARACHUTE_W / FPS, OPENED3 / FPS]) }, {}));
      } else {
        // "Unluckily, nobody knows if he survived" — the EMPTY clearing: canopy draped in
        // a tree, money bag on the ground (world props), NO Cooper. Deliberate emptiness.
      }
      break;
    case "explain":
      if (f < 1700) {
        // the dummy parachute, sewn shut (world prop on the forest floor) — an FBI agent
        // stands over it, pointing; a second agent + Tina watch
        out.places.push(person(cam, { i: 1009, o: FBI, okey: "fbi1" }, 1.8, D0, 54, { side: false, mirror: false },
          { mode: "stand", expr: "stern", blink: lidAt(t, 1009, [DUMMY / FPS]), wave: f >= DUMMY - 2 ? 1 : undefined }, {}));
        blob(out, 1.8, D0, 54);
        out.places.push(person(cam, { i: 1010, o: FBI, okey: "fbi2" }, -2, D0, 54.5, { side: false, mirror: false },
          { mode: "stand", expr: "nervous", blink: lidAt(t, 1010) }, {}));
        blob(out, -2, D0, 54.5);
        out.places.push(person(cam, { i: 1004, o: TINA, okey: "tina" }, 3, D0, 53, { side: false, mirror: false },
          { mode: "stand", expr: "nervous", blink: lidAt(t, 1004) }, {}));
        blob(out, 3, D0, 53);
      } else if (f < 1830) {
        // "He wore loafers and a suit made for an office, not a forest" — Cooper alone
        // among the trees in his office suit, lost. Deliberate solitude: no plan at all.
        out.places.push(person(cam, { i: 1000, o: COOPER, okey: "cooper" }, 0, D0, 55, { side: false, mirror: false },
          { mode: "stand", expr: f >= LOAFERS - 2 ? "nervous" : "dazed", blink: lidAt(t, 1000, [LOAFERS / FPS, OFFICE / FPS]), headTilt: 0.08 }, {}));
        blob(out, 0, D0, 55);
      } else {
        // "he jumped into the night, over miles of trees" — the wide night forest; Cooper
        // a small figure at the clearing's edge, looking up at the sky he fell from
        out.places.push(person(cam, { i: 1000, o: COOPER, okey: "cooper" }, 0, D0, 55, { side: false, mirror: false },
          { mode: "stand", expr: "dazed", blink: lidAt(t, 1000, [JUMPED3 / FPS]), headTilt: -0.12 }, {}));
        blob(out, 0, D0, 55);
      }
      break;
    case "consequence":
      if (f < 2077) {
        // 50 years of searching found almost nothing — the archive: 2 FBI agents at the
        // desk, the black tie on display (world prop), file boxes around them
        out.places.push(person(cam, { i: 1009, o: FBI, okey: "fbi1" }, -19.5, D0, 21.5, { side: false, mirror: false },
          { mode: "stand", expr: "stern", blink: lidAt(t, 1009), wave: f >= 2014 - 2 ? 1 : undefined }, {}));
        blob(out, -19.5, D0, 21.5);
        out.places.push(person(cam, { i: 1010, o: FBI, okey: "fbi2" }, -16.5, D0, 21.5, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 1010) }, {}));
        blob(out, -16.5, D0, 21.5);
        out.places.push(person(cam, { i: 1011, o: FBI, okey: "fbi3" }, -18, D0, 18.5, { side: false, mirror: false },
          { mode: "stand", expr: "nervous", blink: lidAt(t, 1011) }, {}));
        blob(out, -18, D0, 18.5);
      } else if (f < 2200) {
        // 1980: the boy on the Columbia riverbank lifts the money out of the sand
        // ON SCREEN at "found" (2109f) — sparkles when it comes up. Parents watch behind.
        out.places.push(person(cam, { i: 1015, o: KID, okey: "boy" }, 6, D0, 60, { side: false, mirror: false },
          { mode: "stand", expr: f >= FOUND2 - 2 ? "grin" : "neutral", blink: lidAt(t, 1015, [FOUND2 / FPS]), wave: f >= FOUND2 - 2 ? 1 : undefined }, {}));
        blob(out, 6, D0, 60);
        riverSparkleFx(f, out);
        out.places.push(person(cam, { i: 1016, o: WALKER(1), okey: "dad" }, 4, D0, 62.5, { side: false, mirror: false },
          { mode: "stand", expr: "shock", blink: lidAt(t, 1016, [COLUMBIA / FPS]) }, {}));
        blob(out, 4, D0, 62.5);
        out.places.push(person(cam, { i: 1017, o: WALKER(2), okey: "mum" }, 8, D0, 62.5, { side: false, mirror: false },
          { mode: "stand", expr: "shock", blink: lidAt(t, 1017) }, {}));
        blob(out, 8, D0, 62.5);
      } else {
        // 2016: the FBI closes the case — the file box lid closes ON SCREEN at "closed"
        // (2278f, world animation); three agents stand around the desk, stern
        out.places.push(person(cam, { i: 1009, o: FBI, okey: "fbi1" }, -19.5, D0, 21.5, { side: false, mirror: false },
          { mode: "stand", expr: "stern", blink: lidAt(t, 1009, [CLOSED / FPS]) }, {}));
        blob(out, -19.5, D0, 21.5);
        out.places.push(person(cam, { i: 1010, o: FBI, okey: "fbi2" }, -16.5, D0, 21.5, { side: false, mirror: false },
          { mode: "stand", expr: "stern", blink: lidAt(t, 1010, [FBI_W / FPS]) }, {}));
        blob(out, -16.5, D0, 21.5);
        out.places.push(person(cam, { i: 1011, o: FBI, okey: "fbi3" }, -18, D0, 18.5, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 1011) }, {}));
        blob(out, -18, D0, 18.5);
      }
      break;
    case "callback":
      if (f < 2510) {
        // echo of the hook: Cooper at the open rear door of the AIRBORNE plane again,
        // calm, money flying — Tina behind him in the doorway, shocked
        const p = planeAt(f);
        cooperAtDoor(cam, t, out, p.x - 22.6, p.y - 0.5, p.z, "neutral");
        moneyBurstFx(f, out, p.x - 22.4, p.y + 0.6, p.z);
        out.places.push(person(cam, { i: 1004, o: TINA, okey: "tina" }, p.x - 22.2, p.y - 0.5, p.z - 0.5, { side: false, mirror: false },
          { mode: "stand", expr: "shock", blink: lidAt(t, 1004, [REMEMBER / FPS]), headTilt: -0.12 }, {}));
      } else {
        // the wide: Cooper descends under the open canopy once more over the night
        // forest — and the sky kept the receipt (world receipt flutters down at "sky")
        out.places.push(person(cam, { i: 1000, o: COOPER, okey: "cooper" }, 2, 11, 58, { side: false, mirror: false },
          { mode: "fall", expr: "grin", blink: lidAt(t, 1000, [JUMPED4 / FPS, SKY / FPS]) }, {}));
      }
      break;
    default: break;
  }
  void PORTLAND; void SUIT; void TIE_W; void BOUGHT; void HIJACKING; void SOMEWHERE; void LOW;
  void UNLUCKILY; void SURVIVED; void CABIN; void ARCHIVE; void viewOf;
  return out;
};
export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
