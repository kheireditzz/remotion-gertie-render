// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for Krakatoa 1883.
// The steamship captain (navy uniform, cap, telescope on the rail), his sailors, the
// coastal villagers (many, running uphill when the sea comes), and the Batavia scientist
// at his barograph. Cards live on the NOINK layer so the world ink pass never outlines
// their quads.
// Every crowd is 4-6 people, never one lonely figure (Kondo 1 Des 2026) — except the
// deliberate solitude beats: the captain alone in the S1b/S4a close-ups (the eruption
// + the ship are the subject) and the clean pressure-cooker cutaway (S6, no people
// at all — like the es puter cutaway in the reference video).
// KUALITAS REFERENSI — VIDEO ES PUTER: characters are BIG in frame (medium/close-up
// dominant, 60-70% of frame height) — the cameras in story.ts sit close for that; the
// cast here keeps everyone whole and readable at those distances.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, townsfolk, KID, fxNote, fxBurst, fxStars, fxShadow, fxContact,
  Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import {
  FPS, D0, SHOTS, smooth, clamp01, hillY, BLAST, KRAKATOA, AUGUST, EXPLOSIONS, LOUDEST,
  BLAST2, PERTH, RODRIGUES, CANNONS, VANISHED, LUCKILY, UNLUCKILY, SEA_COMING, KILLER,
  HERE, PRESSURE, BLEW2, WAVE, PLANET, COLLAPSE, METERS, VILLAGES, DIED, DEGREE,
  SUNSETS, BLOOD, RED, REMEMBER, KRAKATOA2, ENDCARD_AT, runAt, SHIP as SHIP_POS,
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
let LNAME: "day" | "golden" | "red" = "day";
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

const CONTACT: Record<"day" | "golden" | "red", [number, number, number]> = {
  day: [0.2, 0.21, 0.33], golden: [0.24, 0.2, 0.33], red: [0.26, 0.18, 0.2],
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
/** the steamship captain, 1883: navy uniform, peaked cap, moustache */
const CAPTAIN: Outfit = { jacket: "#1f3a5f", pants: "#1f3a5f", boots: "#1a1a1a", hat: "cap", cap: "#1f3a5f", moustache: "#2a201a", skin: "#f5c9a0" };
/** a sailor: striped shirt + cap */
const SAILOR: Outfit = { jacket: "#f4f1ea", pants: "#3b3f52", boots: "#4a3426", hat: "cap", cap: "#2a2a30", skin: "#c99067" };
/** the Batavia scientist: dark suit, bowler, moustache, notebook in hand */
const SCIENTIST: Outfit = { jacket: "#3b3f52", pants: "#2a2a30", boots: "#1a1a1a", hat: "tophat", moustache: "#4a3426", skin: "#ecd0b6" };
/** his clerk: brown coat, cap */
const CLERK: Outfit = { jacket: "#7a5a3a", pants: "#3b3f52", boots: "#4a3426", hat: "cap", cap: "#5a3b2a", skin: "#ffe2c2" };
const WALKER = (v: number) => townsfolk(v);
const DECK_Y = 1.35; // the steamship deck top (captain + sailors stand here)

/** the captain on the steamship deck (y = deck top). wave:1 raises his arm to point
 *  at the horizon when he hears the "cannons" (S4a). */
const captainOnDeck = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, pointing = false) => {
  out.places.push(person(cam, { i: 3000, o: CAPTAIN, okey: "captain" }, SHIP_POS[0], DECK_Y, SHIP_POS[2], { side: false, mirror: false },
    {
      mode: "stand", expr,
      wave: pointing ? 1 : undefined,
      blink: lidAt(t, 3000, [BLAST / FPS, PERTH / FPS, CANNONS / FPS, VANISHED / FPS]),
      headTilt: pointing ? -0.06 : 0,
    }, {}));
  blob(out, SHIP_POS[0], DECK_Y, SHIP_POS[2]);
};
/** a sailor on the deck beside the captain */
const sailorOnDeck = (cam: CamInfo, t: number, f: number, out: Stage, dx: number, dz: number, i: number, expr: Expr) => {
  out.places.push(person(cam, { i, o: SAILOR, okey: `sailor${i}` }, SHIP_POS[0] + dx, DECK_Y, SHIP_POS[2] + dz, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, i, [BLAST / FPS, EXPLOSIONS / FPS]) }, {}));
  blob(out, SHIP_POS[0] + dx, DECK_Y, SHIP_POS[2] + dz);
};

/** villagers RUNNING UPHILL in S5a: positions translate forward (+z) with the walk
 *  cycle — never treadmill. Feet stay on the hill via hillY(z). */
const runners = (cam: CamInfo, t: number, f: number, out: Stage) => {
  for (let k = 0; k < 5; k++) {
    const p = runAt(f, k), i = 3010 + k;
    const view = viewOf(cam, p.x, p.z, 0, 1); // running +z (uphill, toward the camera side)
    out.places.push(person(cam, { i, o: k === 4 ? KID : WALKER(k + 1), okey: `run${k}` }, p.x, hillY(p.z), p.z, { side: p.moving, mirror: view.mirror },
      { mode: "stand", expr: p.moving ? "shock" : "relief", blink: lidAt(t, i) },
      { mode: "march", phase: (t * 2.2 + k * 0.2) % 1, expr: "shock", blink: lidAt(t, i) }));
    blob(out, p.x, hillY(p.z), p.z);
  }
};

/** villagers strolling the village street in S2b (walking FORWARD +x, not in place) */
const villageStroll = (cam: CamInfo, t: number, f: number, out: Stage) => {
  const paths: [number, number, number, number, number][] = [
    [-20, 22, -8, 22, 3020], [-18, 23, -6, 23, 3021],
  ];
  paths.forEach(([x0, z0, x1, z1, i], k) => {
    const u = smooth((f - 380) / 150);
    const x = x0 + (x1 - x0) * u, z = z0 + (z1 - z0) * u;
    const moving = u > 0.005 && u < 0.995;
    const view = viewOf(cam, x, z, 1, 0);
    out.places.push(person(cam, { i, o: WALKER(k + 3), okey: `stroll${k}` }, x, hillY(z), z, { side: moving, mirror: view.mirror },
      { mode: "stand", expr: "neutral", blink: lidAt(t, i) },
      { mode: "march", phase: (t * 0.55 + k * 0.37) % 1, expr: "neutral", blink: lidAt(t, i) }));
    blob(out, x, hillY(z), z);
  });
};

/** sparkle burst when the island collapses into the sea (the white water burst) */
const collapseBurstFx = (f: number, out: Stage) => {
  if (f >= VANISHED && f < VANISHED + 30) {
    const u = q((f - VANISHED) / 30, 30);
    out.fx.push({ key: `burst${u}`, cw: 300, ch: 300, draw: (p) => fxStars(p, u), x: 0, y: 4, z: -45, w: 14, h: 8 });
  }
};

/** everything with a face in shot `id` at time t (frame f) */
export const stage = (id: number, t: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1];
  LNAME = s.light === "red" ? "red" : s.light === "golden" ? "golden" : "day";
  findSun(cam, SUN);
  void smooth;
  switch (s.crowd) {
    case "hook":
      // the money shot: the volcano exploding from frame 0 (S1a, the eruption fills
      // the frame). S1b (f>=90): the captain WHOLE on the deck, SHOCKED, the eruption
      // towering behind him, a sailor beside him. The captain POINTS (arm raised,
      // wave:1) at the volcano from frame 0 — the hook is a man reacting to the blast.
      captainOnDeck(cam, t, f, out, "shock", true);
      sailorOnDeck(cam, t, f, out, 2.2, 0.6, 3001, "shock");
      break;
    case "setting":
      if (f < 380) {
        // the strait wide: villagers on the beach (z=5, on the sand in front of the
        // house row) + in the plaza (z=22, clear of the swept houses) — the world is
        // the subject, people give it scale; the captain + a sailor on the ship
        const beach: [number, number, number, Outfit, string][] = [
          [-10, 5, 3030, WALKER(1), "beach1"], [-4, 5, 3031, WALKER(4), "beach2"],
          [-16, 5, 3032, KID, "beachKid"], [8, 22, 3033, WALKER(2), "vil1"], [16, 22, 3034, WALKER(5), "vil2"],
        ];
        beach.forEach(([x, z, i, o, key]) => {
          out.places.push(person(cam, { i, o, okey: key }, x, hillY(z), z, { side: false, mirror: false },
            { mode: "stand", expr: "neutral", blink: lidAt(t, i) }, {}));
          blob(out, x, hillY(z), z);
        });
        captainOnDeck(cam, t, f, out, "neutral");
        sailorOnDeck(cam, t, f, out, 2.2, 0.6, 3001, "neutral");
      } else {
        // the village medium: two villagers stroll FORWARD along the plaza, three
        // more stand talking by the houses, a kid watches the smoking volcano
        villageStroll(cam, t, f, out);
        const standing: [number, number, number, Outfit, string, Expr][] = [
          [2, 22, 3035, WALKER(0), "talk1", "smile"], [5, 23, 3036, WALKER(3), "talk2", "smile"],
          [8, 23, 3037, KID, "kidWatch", "shock"],
        ];
        standing.forEach(([x, z, i, o, key, expr]) => {
          out.places.push(person(cam, { i, o, okey: key }, x, hillY(z), z, { side: false, mirror: false },
            { mode: "stand", expr, blink: lidAt(t, i, [KRAKATOA / FPS]), headTilt: key === "kidWatch" ? -0.12 : 0 }, {}));
          blob(out, x, hillY(z), z);
        });
      }
      break;
    case "action":
      // four explosions: the captain + two sailors on deck watch the mountain blow
      // apart, shocked — the ash column grows in the world behind them
      captainOnDeck(cam, t, f, out, "shock");
      sailorOnDeck(cam, t, f, out, 2.2, 0.6, 3001, "shock");
      sailorOnDeck(cam, t, f, out, -2.2, -0.6, 3002, "shock");
      break;
    case "snap":
      if (f < 1100) {
        // the captain POINTS at the horizon (the "cannons" he hears) — his arm raised
        // (wave:1); a sailor beside him shields his eyes, shocked
        captainOnDeck(cam, t, f, out, f >= CANNONS - 2 ? "shock" : "stern", f >= PERTH - 2);
        sailorOnDeck(cam, t, f, out, 2.2, 0.6, 3001, "shock");
      } else {
        // the island collapses into the sea: the captain + sailors watch it vanish,
        // shocked — the white water burst sparkles in the world at "vanished"
        captainOnDeck(cam, t, f, out, "shock");
        sailorOnDeck(cam, t, f, out, 2.2, 0.6, 3001, "shock");
        sailorOnDeck(cam, t, f, out, -2.2, -0.6, 3002, "shock");
        collapseBurstFx(f, out);
      }
      break;
    case "deadpan":
      if (f < 1380) {
        // "Unluckily, the sea was coming" — FIVE villagers RUN UPHILL (positions move
        // forward +z, walk cycle + forward motion, never treadmill); two more already
        // safe on the hill watch the wall coming, shocked
        runners(cam, t, f, out);
        const safe: [number, number, number, Outfit, string][] = [
          [-4, 27, 3040, WALKER(2), "safe1"], [6, 28, 3041, WALKER(5), "safe2"],
        ];
        safe.forEach(([x, z, i, o, key]) => {
          out.places.push(person(cam, { i, o, okey: key }, x, hillY(z), z, { side: false, mirror: false },
            { mode: "stand", expr: "shock", blink: lidAt(t, i, [UNLUCKILY / FPS]) }, {}));
          blob(out, x, hillY(z), z);
        });
      } else {
        // the scientist at the barograph in Batavia, watching the needle — his clerk
        // beside him, taking notes (desk at (30,22), open plaza east end)
        out.places.push(person(cam, { i: 3050, o: SCIENTIST, okey: "scientist" }, 31.5, hillY(22), 22, { side: false, mirror: false },
          { mode: "stand", expr: f >= WAVE - 2 ? "shock" : "neutral", blink: lidAt(t, 3050, [HERE / FPS, WAVE / FPS]), headTilt: 0.1 }, {}));
        blob(out, 31.5, hillY(22), 22);
        out.places.push(person(cam, { i: 3051, o: CLERK, okey: "clerk" }, 28.5, hillY(23), 23, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 3051) }, {}));
        blob(out, 28.5, hillY(23), 23);
      }
      break;
    case "explain":
      // THE CUTAWAY (S6): the pressure cooker in cross-section + the globe with the
      // pressure-wave rings are the subject — deliberately NO people in frame (like
      // the es puter cutaway in the reference video).
      break;
    case "consequence":
      if (f < 2060) {
        // the wave hits the coast: villagers safe on the hill watch the sea, shocked
        // and nervous — the swept houses tilt + slide in the world below them
        const hill: [number, number, number, Outfit, string, Expr][] = [
          [-20, 26, 3060, WALKER(1), "hill1", "shock"], [-18, 27, 3061, WALKER(4), "hill2", "nervous"],
          [-16, 26, 3062, WALKER(0), "hill3", "shock"], [-14, 28, 3063, KID, "hillKid", "shock"],
          [-22, 28, 3064, WALKER(3), "hill4", "nervous"],
        ];
        hill.forEach(([x, z, i, o, key, expr]) => {
          out.places.push(person(cam, { i, o, okey: key }, x, hillY(z), z, { side: false, mirror: false },
            { mode: "stand", expr, blink: lidAt(t, i, [VILLAGES / FPS, DIED / FPS]) }, {}));
          blob(out, x, hillY(z), z);
        });
      } else {
        // the hill medium: the same villagers, closer — a mother holds her kid, all
        // watching the ash-darkened sea
        const hill: [number, number, number, Outfit, string, Expr][] = [
          [-20, 26, 3060, WALKER(1), "hill1", "shock"], [-18, 27, 3061, WALKER(4), "hill2", "nervous"],
          [-16, 26, 3062, WALKER(0), "hill3", "pained"], [-14, 27, 3063, KID, "hillKid", "shock"],
        ];
        hill.forEach(([x, z, i, o, key, expr]) => {
          out.places.push(person(cam, { i, o, okey: key }, x, hillY(z), z, { side: false, mirror: false },
            { mode: "stand", expr, blink: lidAt(t, i, [DEGREE / FPS]) }, {}));
          blob(out, x, hillY(z), z);
        });
      }
      break;
    case "callback":
      if (f < 2420) {
        // blood-red sunset wide: a clean landscape (red sky, ash column, village,
        // sea) — no people here; the 9:16 frame is too narrow to fit villagers
        // standing in the gaps between the wrecked houses, and every spot near
        // the centre line sits inside a wreck footprint. People are in S8b.
      } else {
        // the close-up: three upturned faces in the red light as the last words land
        // (the end card fades in over the last 5 s — keep faces in the upper half)
        // two upturned faces, shoulder to shoulder in the gap between the wrecked
        // houses (x -6.5..-3.5) — the camera looks north straight through the gap
        const faces: [number, number, number, Outfit, string, Expr][] = [
          [-5.5, 18, 3070, WALKER(2), "sky1", "smile"], [-4, 18, 3071, WALKER(5), "sky2", "grin"],
        ];
        faces.forEach(([x, z, i, o, key, expr]) => {
          out.places.push(person(cam, { i, o, okey: key }, x, hillY(z), z, { side: false, mirror: false },
            { mode: "stand", expr, blink: lidAt(t, i, [REMEMBER / FPS, KRAKATOA2 / FPS]), headTilt: -0.18 }, {}));
          blob(out, x, hillY(z), z);
        });
      }
      break;
    default: break;
  }
  void AUGUST; void BLAST2; void RODRIGUES; void LUCKILY; void KILLER; void PRESSURE; void BLEW2;
  void PLANET; void COLLAPSE; void METERS; void RED; void ENDCARD_AT; void viewOf; void fxNote; void fxBurst;
  void SUNSETS; void BLOOD; // S8a is a people-free landscape wide now (see above)
  return out;
};
export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
