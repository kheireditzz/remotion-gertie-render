// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for Harrison Okene 2013.
// Harrison in his underpants (his real state in the cabin), the diver Nico van
// Heerden in scuba gear with a red cap, MANY tugboat crew on deck in coveralls,
// and the rescue-boat crew in the golden callback. Cards live on the NOINK layer
// so the world ink pass never outlines their quads. Every crowd is 4-6 people,
// never one lonely figure (Kondo 1 Des 2026) — except the deliberate solitude
// beats: Harrison alone in the S1a hook close-up (he IS the subject, the money
// shot) and the clean cabin cutaway (S6, no people at all — like the es puter
// cutaway in the reference video).
// KUALITAS REFERENSI — VIDEO ES PUTER: characters are BIG in frame (medium/close-up
// dominant, 60-70% of frame height) — the cameras in story.ts sit close for that; the
// cast here keeps everyone whole and readable at those distances.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, fxShadow, fxContact,
  Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import {
  FPS, D0, SHOTS, smooth, clamp01, harrisonAt, diverAt,
  GRABBED, LIVED, BECAUSE, FLIPPED, SWEPT, COKE, LIGHT, LUCKILY, TOUCHED,
  UNLUCKILY, SWAM, SPONGE, PRESSURE, HELMET, BELLW, DECOMP, ONLY, DIPLOMA,
  ENDCARD_AT,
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
let LNAME: "day" | "golden" | "under" | "dark" = "day";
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

const CONTACT: Record<"day" | "golden" | "under" | "dark", [number, number, number]> = {
  day: [0.2, 0.21, 0.33], golden: [0.24, 0.2, 0.33], under: [0.15, 0.18, 0.25], dark: [0.1, 0.1, 0.18],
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
/** Harrison Okene in the cabin: bare chest + white underpants (his real state —
 *  he was in the toilet in his underpants when the boat flipped). Dark skin,
 *  short black hair. The jacket is skin-coloured so the torso reads bare. */
const HARRISON: Outfit = { jacket: "#7a4a30", pants: "#f4f1ea", boots: "#7a4a30", hat: "hair", hair: "#1a1a1a", skin: "#7a4a30" };
/** Harrison as a commercial diver (S7 helmet-on + S8): dark wetsuit + brass
 *  helmet cap (the 3D brass sphere in world.ts sits over the head). */
const HARRISON_DIVER: Outfit = { jacket: "#1f2a33", pants: "#1f2a33", boots: "#111111", hat: "cap", cap: "#c8a03a", hair: "#1a1a1a", skin: "#7a4a30" };
/** Nico van Heerden, the diver who found him: dark wetsuit + red cap (so the two
 *  divers are never confused in the S8 callback). */
const DIVER_NICO: Outfit = { jacket: "#22303c", pants: "#22303c", boots: "#111111", hat: "cap", cap: "#e2453c", hair: "#2a2a2a", skin: "#e8b88a" };
/** tugboat crew in coveralls: warm bright colours, varied */
const CREW_A: Outfit = { jacket: "#e8722c", pants: "#3d4440", boots: "#2a201a", hat: "cap", cap: "#ffc72c", hair: "#1a1a1a", skin: "#7a4a30" };
const CREW_B: Outfit = { jacket: "#2f5f8a", pants: "#2f5f8a", boots: "#2a201a", hat: "cap", cap: "#2f5f8a", hair: "#1a1a1a", skin: "#8a5a3b" };
const CREW_C: Outfit = { jacket: "#e8c832", pants: "#3b4a6b", boots: "#3a2a1a", hat: "cap", cap: "#e2453c", hair: "#1a1a1a", skin: "#e8b88a" };
const CREW_D: Outfit = { jacket: "#3d7a4a", pants: "#3d4440", boots: "#3a2a1a", hat: "hair", hair: "#2a2a2a", skin: "#a06a42" };
const CREW_E: Outfit = { jacket: "#c23b2e", pants: "#2f5f6a", boots: "#3a2a1a", hat: "cap", cap: "#f4f1ea", hair: "#3a2a1a", skin: "#7a4a30" };

/** Harrison wherever story.ts puts him (position + pose + helmet from harrisonAt).
 *  Front view when still / reaching (the card faces the camera), side march when
 *  he is led to the bell (he actually travels — never marches in place). */
const harrisonCard = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, wave?: number) => {
  const h = harrisonAt(f);
  const o = h.helmet ? HARRISON_DIVER : HARRISON;
  const key = h.helmet ? "harrisondiver" : "harrison";
  const side = h.mode === "march";
  // when marching, face the direction of travel: +x toward the bell
  const mirror = side ? cam.right.x > 0 : false;
  out.places.push(person(cam, { i: 4000, o, okey: key }, h.x, h.y, h.z, { side, mirror },
    { mode: h.mode, expr, blink: lidAt(t, 4000, [GRABBED / FPS, TOUCHED / FPS, DIPLOMA / FPS]), wave },
    { mode: "march", phase: (t * 1.6) % 1, expr, blink: lidAt(t, 4000) }));
};

/** the diver Nico wherever story.ts puts him (position + motion from diverAt).
 *  Side view when swimming (he travels), front view when hovering at the door. */
const diverCard = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr) => {
  // S1 is a flash-forward to the touch: the diver IS there in the hook, even
  // though story-chronologically he only swims in at "light" (1250f).
  let d = diverAt(f);
  if (f < 299) d = { x: 1.2, y: -27.5, z: 4.8, moving: false, visible: true };
  if (!d.visible) return;
  const side = d.moving;
  // swimming direction: toward the cabin (-x,-z) when coming in, away (+x,+z)
  // when recoiling — mirror so the card faces its travel direction
  const incoming = f < LUCKILY || (f >= 1922 && f < 1990);
  const mirror = side ? (incoming ? cam.right.x < 0 : cam.right.x > 0) : false;
  out.places.push(person(cam, { i: 4001, o: DIVER_NICO, okey: "nico" }, d.x, d.y, d.z, { side, mirror },
    { mode: "stand", expr, blink: lidAt(t, 4001, [TOUCHED / FPS, UNLUCKILY / FPS]) },
    { mode: "march", phase: (t * 2.2) % 1, expr, blink: lidAt(t, 4001) }));
};

/** the tugboat crew on deck (S2): foredeck + aft deck, clear of the
 *  superstructure footprint (x -3.25..1.25, z -1.8..1.8) so nobody hides behind
 *  it from the S2 cameras — all six read in the narrow 9:16 frame. */
const deckCrew = (cam: CamInfo, t: number, f: number, out: Stage) => {
  const crew: [number, number, number, Outfit, string, Expr][] = [
    [-6, 1, 4010, CREW_A, "crew1", "smile"],
    [-5, -0.8, 4011, CREW_B, "crew2", "neutral"],
    [-3.5, 1.2, 4012, CREW_C, "crew3", "smile"],
    [2.5, 1, 4013, CREW_D, "crew4", "neutral"],
    [4, -0.5, 4014, CREW_E, "crew5", "smile"],
    [5.5, 1.2, 4015, CREW_B, "crew6", "neutral"],
  ];
  crew.forEach(([x, z, i, o, key, expr]) => {
    out.places.push(person(cam, { i, o, okey: key }, x, 1.1, z, { side: false, mirror: false },
      { mode: "stand", expr, blink: lidAt(t, i, [FLIPPED / FPS]) }, {}));
    blob(out, x, 1.1, z);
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
      if (f < 60) {
        // S1a: the money shot — Harrison ALONE in the dark from frame 0, his hand
        // reaching for the diver's arm, the torch beam cutting the dark. He IS the
        // subject. The diver hovers just behind him.
        harrisonCard(cam, t, f, out, f >= GRABBED - 2 ? "shock" : "nervous", 1);
        diverCard(cam, t, f, out, "shock");
      } else if (f < 150) {
        // S1b: Harrison's shocked face in the torch light, the diver beside him
        harrisonCard(cam, t, f, out, "shock", f >= LIVED - 2 ? 1 : undefined);
        diverCard(cam, t, f, out, "shock");
      } else {
        // S1c: wider — both men in the dark water, the wreck behind them
        harrisonCard(cam, t, f, out, "shock");
        diverCard(cam, t, f, out, "nervous");
      }
      break;
    case "setting":
      if (f < 520) {
        // S2a: the tugboat working off Nigeria — Harrison + MANY crew on deck,
        // tanker + Chevron platform behind
        harrisonCard(cam, t, f, out, "smile");
        deckCrew(cam, t, f, out);
      } else {
        // S2b: Harrison at the cabin (toilet) door as the huge wave builds —
        // three crew brace beside him
        harrisonCard(cam, t, f, out, f >= FLIPPED - 2 ? "shock" : "nervous");
        const brace: [number, number, number, Outfit, string][] = [
          [2.5, 1.5, 4011, CREW_B, "crew2"],
          [4, 1, 4012, CREW_C, "crew3"],
          [-4.5, 1.5, 4013, CREW_D, "crew4"],
        ];
        brace.forEach(([x, z, i, o, key]) => {
          out.places.push(person(cam, { i, o, okey: key }, x, 1.1, z, { side: false, mirror: false },
            { mode: "stand", expr: f >= FLIPPED - 2 ? "shock" : "neutral", blink: lidAt(t, i, [FLIPPED / FPS]) }, {}));
          blob(out, x, 1.1, z);
        });
      }
      break;
    case "action":
      if (f < SWEPT) {
        // S3a: Harrison in the water as the boat sinks — swept along, arms out
        harrisonCard(cam, t, f, out, "shock", 1);
      } else {
        // S3b/S3c: THE CUTAWAY — Harrison on the raft in the cabin, the Coke
        // bottle + the rope beside him (world props), nervous then relieved
        harrisonCard(cam, t, f, out, f >= COKE - 2 ? "relief" : "nervous");
      }
      break;
    case "snap":
      if (f < LIGHT) {
        // S4a: 60 hours waiting in the freezing dark — Harrison on the raft,
        // praying, the water line slowly rising (world)
        harrisonCard(cam, t, f, out, "nervous");
      } else {
        // S4b: a light pierces the water — the diver swims in with his torch,
        // Harrison looks up, hopeful
        harrisonCard(cam, t, f, out, "relief");
        diverCard(cam, t, f, out, "neutral");
      }
      break;
    case "deadpan":
      if (f < UNLUCKILY) {
        // S5a: Harrison reaches out and TOUCHES the diver's arm — the close-up
        harrisonCard(cam, t, f, out, "shock", f >= TOUCHED - 2 ? 1 : undefined);
        diverCard(cam, t, f, out, "shock");
      } else {
        // S5b: unluckily, the diver thinks he has seen a ghost and swims away —
        // Harrison watches him go, still reaching
        harrisonCard(cam, t, f, out, "shock", 1);
        diverCard(cam, t, f, out, "shock");
      }
      break;
    case "explain":
      // S6 — THE CUTAWAY: Harrison on the raft, breathing calmly. Deliberately
      // NO other people in frame (like the es puter cutaway). The sponge + the
      // shrinking bubbles are world props.
      harrisonCard(cam, t, f, out, f >= PRESSURE - 2 ? "smile" : "neutral");
      break;
    case "consequence":
      if (f < DECOMP) {
        // S7a: the diver fits the helmet and leads Harrison to the diving bell —
        // both actually TRAVEL across the sea floor (march + forward translation)
        harrisonCard(cam, t, f, out, "relief");
        diverCard(cam, t, f, out, "neutral");
      } else {
        // S7b: the decompression chamber — Harrison on the bunk, helmet off,
        // relieved; the diver waits by the bell
        harrisonCard(cam, t, f, out, "relief");
        diverCard(cam, t, f, out, "neutral");
      }
      break;
    case "callback":
      if (f < ENDCARD_AT) {
        // S8a: golden hour on the rescue-boat deck — Harrison in commercial diver
        // gear, Nico holding out the diploma
        harrisonCard(cam, t, f, out, "smile");
        diverCard(cam, t, f, out, "smile");
        blob(out, 0, 0.5, 14);
        blob(out, 1.8, 0.5, 14);
      } else {
        // S8b: the close-up — Harrison takes the diploma with both hands raised,
        // grinning, as the last words land. The END CARD (Subscribe / Like /
        // Share) floats over the last 5 s as an HTML overlay in HarrisonOkeneEasy.tsx.
        harrisonCard(cam, t, f, out, "grin", f >= DIPLOMA - 2 ? 1 : undefined);
        diverCard(cam, t, f, out, "grin");
      }
      break;
    default: break;
  }
  return out;
};
export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
