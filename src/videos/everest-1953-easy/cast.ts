// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for Everest 1953.
// Edmund Hillary + Tenzing Norgay, climbing Everest together (29 May 1953): the
// base camp crowd of porters and Sherpas, the two climbers on the ice face, and
// the fellow climbers cheering on the summit.
// Cards live on the NOINK layer so the world ink pass never outlines their quads.
// Every crowd is 3-9 people, never one lonely figure (Kondo 1 Des 2026) — except
// the deliberate two-man beat: Hillary + Tenzing ALONE on the face (they ARE the
// story), and the clean explanation cutaway (S6a, the oxygen cylinder alone in
// the snow — the tank is the subject).
// KUALITAS REFERENSI — VIDEO ES Puter: characters are BIG in frame (medium/close-up
// dominant, 60-70% of frame height) — the cameras in story.ts sit close for that; the
// cast here keeps everyone whole and readable at those distances.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, townsfolk, KID, fxNote, fxBurst, fxStars, fxShadow, fxContact,
  Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import {
  FPS, D0, SHOTS, smooth, clamp01, V3,
  CLIMBED, STOOD, IT, EVEREST, HUNT, ON, OXYGEN, FAILED, HILLARY, TENZING, TRY,
  DAWN, BOOTS, STOVE, WALL, SQUEEZED, CRACK, INCH, LUCKILY, HELD, UNLUCKILY,
  MARATHON, SUMMIT, THIRD, STRAW, HALF, STEPPED, SUMMIT2, FLAGS, HANDS, PHOTOS,
  FIFTEEN, MINUTES, KNIGHTED, ASIA, BEATEN, BEEKEEPER, BACK,
  FACE_TOP, HIGH_TENT, hillaryAt, tenzingAt, climbAt, climbPose,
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
/** Edmund Hillary: DARK NAVY-BLUE down jacket, dark climbing trousers, dark boots,
 *  navy cap, fair skin — his silver oxygen tank rides on his back (a 3D cylinder in
 *  world.ts). REF FIX (3 Des 2026, "CARI REFERENSI DULU"): the 1953 summit photo
 *  shows Hillary in a dark blue parka — the old red jacket was "kira-kira". */
const HILLARY_O: Outfit = { jacket: "#1e3a6e", pants: "#3a3f4a", boots: "#2a2a30", hat: "cap", cap: "#1e3a6e", hair: "#4a3020", skin: "#f5c9a0" };
/** Tenzing Norgay: MUSTARD-TAN down jacket, dark climbing trousers, dark boots,
 *  tan cap, warmer skin tone — his ice axe is a 3D prop in world.ts for the photo
 *  pose. REF FIX (3 Des 2026): the 1953 summit photo shows Tenzing in a tan/yellow
 *  puffy jacket — the old blue jacket was "kira-kira". */
const TENZING_O: Outfit = { jacket: "#d9a441", pants: "#3a3f4a", boots: "#2a2a30", hat: "cap", cap: "#d9a441", hair: "#1a1a1a", skin: "#d9a06a" };
/** the base camp crowd: porters and Sherpas in varied outfits */
const WALKER = (v: number) => townsfolk(v);

/** the base camp crowd: 9 porters + Sherpas spread across the snowfield, looking up at the face */
const CAMP_CROWD: [number, number][] = [[-8, 2], [-4, 6], [3, 4], [8, 8], [0, 10], [12, 2], [-12, 10], [16, 14], [-16, 16]];
/** the summit team: 3 fellow climbers cheering beside the pair on the plateau (y = 55) */
const SUMMIT_TEAM: [number, number][] = [[-2.5, -29], [-3.5, -29.4], [4.5, -29]]; // kept within ±4.5 m of the pair: the S7a/S8a cameras are too tight to show anyone farther out (QA FIX 5: cap moved to z=-48, front edge now z=-35.6 — the team stands well in front of the pyramid, not under its slope)

/** one base camp porter/Sherpa, front-facing, head tilted up at the face */
const camper = (cam: CamInfo, t: number, f: number, out: Stage, k: number, x: number, z: number, expr: Expr) => {
  const i = 2401 + k;
  out.places.push(person(cam, { i, o: WALKER(k), okey: `camp${k}` }, x, D0, z, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, i, [CLIMBED / FPS, OXYGEN / FPS, WALL / FPS, LUCKILY / FPS, UNLUCKILY / FPS]), headTilt: -0.12 }, {}));
  blob(out, x, D0, z);
};
/** all 9 base camp people at once (wide shots) */
const campCrowd = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr) => {
  CAMP_CROWD.forEach(([x, z], k) => camper(cam, t, f, out, k, x, z, expr));
};

/** Hillary + Tenzing on the face / at camp / on the summit, at their climb height.
 *  No ground blob while they are ON the face (a flat blob would float in mid-air);
 *  at base camp and on the summit plateau they each get one. */
const climbers = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, headTilt = 0, wave?: number) => {
  const h = hillaryAt(f), z2 = tenzingAt(f), pose = climbPose(f);
  const onFace = h.y > 3 && h.y < FACE_TOP;
  const swaps = [CLIMBED / FPS, OXYGEN / FPS, WALL / FPS, LUCKILY / FPS, HELD / FPS, UNLUCKILY / FPS, FLAGS / FPS, HANDS / FPS, BEATEN / FPS];
  if (pose === "kick") {
    // the Hillary Step squeeze: Hillary side-on, braced wide push up the crack
    // (both arms reaching forward-up to a hold at face height); Tenzing below
    // him, side-on too, braced against the rock, watching up.
    const mirror = cam.right.x < 0;
    out.places.push(person(cam, { i: 2400, o: HILLARY_O, okey: "hillary" }, h.x, h.y, h.z, { side: true, mirror },
      { mode: "stand", expr, blink: lidAt(t, 2400, swaps), headTilt },
      { mode: "push", pose: 1, hand: [580, 420], expr, blink: lidAt(t, 2400, swaps) }));
    out.places.push(person(cam, { i: 2410, o: TENZING_O, okey: "tenzing" }, z2.x, z2.y - 1.6, z2.z, { side: true, mirror },
      { mode: "stand", expr: "nervous", blink: lidAt(t, 2410, swaps), headTilt: -0.1 },
      { mode: "push", pose: 1, hand: [560, 480], expr: "nervous", blink: lidAt(t, 2410, swaps) }));
    return;
  }
  const mode: FrontOpts["mode"] = pose === "march" ? "march" : "stand";
  out.places.push(person(cam, { i: 2400, o: HILLARY_O, okey: "hillary" }, h.x, h.y, h.z, { side: false, mirror: false },
    { mode, phase: (t * 1.6) % 1, expr, blink: lidAt(t, 2400, swaps), headTilt, wave }, {}));
  out.places.push(person(cam, { i: 2410, o: TENZING_O, okey: "tenzing" }, z2.x, z2.y, z2.z, { side: false, mirror: false },
    { mode, phase: (t * 1.6 + 0.5) % 1, expr, blink: lidAt(t, 2410, swaps), headTilt, wave }, {}));
  if (!onFace) { blob(out, h.x, h.y, h.z); blob(out, z2.x, z2.y, z2.z); }
};

/** a small burst of stars above the pair's heads when they clear the Step */
const sparkFx = (f: number, out: Stage, x: number, y: number, z: number) => {
  if (f >= HELD && f < HELD + 18) {
    const u = q((f - HELD) / 18, 30);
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
      // S1a is the pair tiny on the giant face; S1b (f>=60) is their determined
      // faces BIG on the summit, flags behind them
      climbers(cam, t, f, out, f >= 60 ? "stern" : "neutral", -0.12);
      break;
    case "setting":
      if (f < HUNT) {
        // the base camp wide: the pair at camp + the whole crowd looking up
        climbers(cam, t, f, out, "neutral");
        campCrowd(cam, t, f, out, "neutral");
      } else {
        // the pair at camp with their packs, ready to go; two porters at the edges
        climbers(cam, t, f, out, f >= ON - 2 ? "stern" : "neutral", -0.1);
        camper(cam, t, f, out, 0, -8, 2, "neutral");
        camper(cam, t, f, out, 1, 8, 8, "neutral");
      }
      break;
    case "action":
      if (f < OXYGEN) {
        // S3a: the lower face — the pair climbs UP, limbs moving, camera tracking
        climbers(cam, t, f, out, "stern", -0.1);
      } else {
        // S3b: the oxygen failure — the pair close-up, one holding the gauge,
        // worried faces, turning back down
        climbers(cam, t, f, out, f >= FAILED - 2 ? "nervous" : "stern", -0.1);
      }
      break;
    case "snap":
      if (f < WALL) {
        // S4a: dawn at the high tent — Hillary thawing a boot over the tiny stove
        // (the stove flame + boot are 3D props in world.ts), Tenzing beside the tent.
        // QA FIX 3 (3 Des 2026): Hillary stands LEFT of the tent at the stove
        // (h.x-0.6, h.z+0.6) — on the climb line he was directly behind the tent
        // and only his hat showed over the ridge.
        const h = hillaryAt(f), z2 = tenzingAt(f);
        const mirror = cam.right.x < 0;
        out.places.push(person(cam, { i: 2400, o: HILLARY_O, okey: "hillary" }, h.x - 0.6, h.y, h.z + 0.6, { side: true, mirror },
          { mode: "stand", expr: f >= BOOTS - 2 ? "nervous" : "neutral", blink: lidAt(t, 2400), headTilt: 0.1 },
          { mode: "push", pose: 1, hand: [520, 700], expr: f >= BOOTS - 2 ? "nervous" : "neutral", blink: lidAt(t, 2400) }));
        out.places.push(person(cam, { i: 2410, o: TENZING_O, okey: "tenzing" }, z2.x + 1.2, z2.y, z2.z + 0.6, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 2410) }, {}));
        blob(out, h.x - 0.6, h.y, h.z + 0.6);
        blob(out, z2.x + 1.2, z2.y, z2.z + 0.6);
      } else {
        // S4b: the Hillary Step — the squeeze up the crack, side-on, braced wide
        climbers(cam, t, f, out, f >= CRACK - 2 ? "pained" : "stern", -0.08);
      }
      break;
    case "deadpan":
      if (f < UNLUCKILY) {
        // "Luckily, the crack held" — the pair above the Step, relieved, hands
        // on the ridge (stars burst at HELD)
        climbers(cam, t, f, out, f >= HELD - 2 ? "relief" : "stern", -0.1);
        sparkFx(f, out, 0, 50.4, -27.2);
      } else {
        // "Unluckily, the air was so thin" — the pair bent over gasping on the
        // ridge, slow trudging steps
        climbers(cam, t, f, out, f >= MARATHON - 2 ? "pained" : "nervous", -0.08);
      }
      break;
    case "explain":
      if (f < THIRD) {
        // S6a — THE CUTAWAY: the oxygen cylinder + mask alone in the snow (3D
        // props in world.ts). No people: the tank is the subject.
      } else {
        // S6b: the pair trudging the final ridge, slow and steady
        climbers(cam, t, f, out, f >= STRAW - 2 ? "nervous" : "neutral", -0.1);
      }
      break;
    case "consequence":
      if (f < PHOTOS) {
        // S7a: the summit — the pair standing on top, relieved; the four flags
        // planted behind them; the handshake at HANDS (hands up + sparkle)
        climbers(cam, t, f, out, "relief", -0.08, f >= HANDS - 2 ? 1 : undefined);
        if (f >= HANDS - 2 && f < HANDS + 30) {
          const u = q((f - HANDS) / 30, 30);
          out.fx.push({ key: `handshake${u}`, cw: 300, ch: 300, draw: (p) => fxStars(p, u), x: 0, y: 57.2, z: -28.5, w: 1.2, h: 1.2 });
        }
        SUMMIT_TEAM.forEach(([x, z], k) => {
          const i = 2420 + k;
          out.places.push(person(cam, { i, o: WALKER(6 + k), okey: `team${k}` }, x, D0 + 55, z, { side: false, mirror: false },
            { mode: "stand", expr: "laugh", blink: lidAt(t, i), wave: 1 }, {}));
          blob(out, x, D0 + 55, z);
        });
      } else {
        // S7b: the photograph — Tenzing posing with his ice axe (3D prop in
        // world.ts), Hillary smiling beside him. Pair only: the team stood
        // half-cut at the frame edges here (QA FIX 3).
        climbers(cam, t, f, out, "smile", -0.08, 1);
      }
      break;
    case "callback":
      // echo of the hook in golden light: the pair standing on the summit,
      // smiling; their team beside them, cheering
      climbers(cam, t, f, out, f >= BEATEN - 2 ? "smile" : "relief", -0.08, f >= BEATEN - 2 ? 1 : undefined);
      SUMMIT_TEAM.forEach(([x, z], k) => {
        const i = 2420 + k;
        out.places.push(person(cam, { i, o: WALKER(6 + k), okey: `team${k}` }, x, D0 + 55, z, { side: false, mirror: false },
          { mode: "stand", expr: f >= BEATEN - 2 ? "laugh" : "grin", blink: lidAt(t, i), wave: 1 }, {}));
        blob(out, x, D0 + 55, z);
      });
      break;
    default: break;
  }
  void CLIMBED; void STOOD; void IT; void EVEREST; void HUNT; void ON; void OXYGEN; void FAILED;
  void HILLARY; void TENZING; void TRY; void DAWN; void BOOTS; void STOVE; void WALL; void SQUEEZED;
  void CRACK; void INCH; void LUCKILY; void HELD; void UNLUCKILY; void MARATHON; void SUMMIT;
  void THIRD; void STRAW; void HALF; void STEPPED; void SUMMIT2; void FLAGS; void HANDS; void PHOTOS;
  void FIFTEEN; void MINUTES; void KNIGHTED; void ASIA; void BEATEN; void BEEKEEPER; void BACK;
  void FACE_TOP; void HIGH_TENT; void climbAt;
  void viewOf; void fxNote; void fxBurst; void KID;
  return out;
};
export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
