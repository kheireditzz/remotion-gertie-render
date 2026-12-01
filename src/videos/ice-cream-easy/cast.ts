// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for Nancy Johnson.
// Nancy Johnson (1840s dress + apron, hair bun), the rich gentleman who tastes the ice
// cream, William G. Young (the wholesaler who buys the patent), Jacob Fussell, the ice
// cutters at the frozen pond, and the parlor crowd. Cards live on the NOINK layer so the
// world ink pass never outlines their quads.
// Every crowd is 4-6 people, never one lonely figure (Kondo 1 Des 2026) — except the
// deliberate solitude beats: Nancy alone at the bucket in the close-ups (S1a/S3b/S4a,
// the crank + the bucket are the subject) and the clean bucket cutaway (S6, no people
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
  FPS, D0, SHOTS, smooth, clamp01, INVENTED, MACHINE, BUCKET_W, CRANK_W, SALT, BEFORE,
  STIRRING, NANCY_W, JOHNSON, CYLINDER, CRANK2, TURN, PADDLES, THIRTY, SMOOTH, THICK,
  LUCKILY, COLDER, UNLUCKILY, HERE, MINUS, DEGREES, CRYSTALS, SOLD, PATENT, DOLLARS200,
  Y1851, FUSSELL, FACTORY_W, LUXURY, DESSERT2, SCOOP, REMEMBER, BUCKET3, CRANK4,
  crankAngle, cranking, carryAt, NANCY as NANCY_POS,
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
/** Nancy Johnson, 1843: cream blouse + navy dress + apron, hair in a bun */
const NANCY_O: Outfit = { jacket: "#e8dcc0", pants: "#5a3b2a", boots: "#4a3426", hat: "hair", hair: "#5a3b2a", dress: "#5a6a8a", skin: "#ffe2c2" };
/** the rich gentleman: dark coat, top hat, moustache — he tastes the ice cream and grins */
const GENT: Outfit = { jacket: "#2a2a30", pants: "#2a2a30", boots: "#1a1a1a", hat: "tophat", moustache: "#4a3426", skin: "#f5c9a0" };
/** William G. Young, the wholesaler who buys the patent for $200 */
const YOUNG: Outfit = { jacket: "#3f6fb5", pants: "#3b3f52", boots: "#4a3426", hat: "tophat", skin: "#ecd0b6" };
/** Jacob Fussell, who opens the first ice cream factory in Baltimore (1851) */
const FUSSELL_O: Outfit = { jacket: "#5d7a3a", pants: "#3b3f52", boots: "#4a3426", hat: "tophat", moustache: "#2a201a", skin: "#ffe2c2" };
const WALKER = (v: number) => townsfolk(v);

/** Nancy at the table, turning the crank (or standing by it). The crank arm on her card
 *  circles with the same phase as the 3D crank arm (crankAngle), so hand + handle agree.
 *  y = ground her feet stand on. No contact blob when she is behind the table in the
 *  close-ups — the table hides the floor under her (a blob there would peek out oddly);
 *  blob() is called by the caller when she stands in the open. */
const nancyAtTable = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, withBlob = false) => {
  const phase = (crankAngle(f) / (Math.PI * 2)) % 1;
  const crankingNow = cranking(f);
  out.places.push(person(cam, { i: 2000, o: NANCY_O, okey: "nancy" }, NANCY_POS[0], D0, NANCY_POS[2], { side: false, mirror: false },
    {
      mode: "stand", expr,
      prop: crankingNow ? ["crank", phase] : null,
      blink: lidAt(t, 2000, [INVENTED / FPS, NANCY_W / FPS, SMOOTH / FPS, REMEMBER / FPS]),
      headTilt: crankingNow ? 0.06 : 0,
    }, {}));
  if (withBlob) blob(out, NANCY_POS[0], D0, NANCY_POS[2]);
};

/** ice carriers: they really walk FORWARD (+x) along the pond edge carrying blocks */
const carryCrew = (cam: CamInfo, t: number, f: number, out: Stage) => {
  for (let k = 0; k < 2; k++) {
    const p = carryAt(f, k), i = 2010 + k;
    const mirror = cam.right.x < 0; // walking +x: mirror when +x is camera-left
    out.places.push(person(cam, { i, o: WALKER(k + 2), okey: `carry${k}` }, p.x, D0, p.z, { side: p.moving, mirror },
      { mode: "stand", expr: "neutral", blink: lidAt(t, i) },
      { mode: "march", phase: (t * 1.6 + k * 0.2) % 1, expr: "neutral", blink: lidAt(t, i) }));
    blob(out, p.x, D0, p.z);
  }
};

/** parlor crowd strolling the golden street toward the parlor (S7a) */
const streetCrowd = (cam: CamInfo, t: number, f: number, out: Stage) => {
  const paths: [number, number, number, number, number][] = [
    [36, -22, 40, -25, 2020], [38, -20, 42, -24, 2021], [34, -24, 38, -26, 2022], [44, -20, 46, -23, 2023],
  ];
  paths.forEach(([x0, z0, x1, z1, i], k) => {
    const u = smooth((f - 1877) / 180);
    const x = x0 + (x1 - x0) * u, z = z0 + (z1 - z0) * u;
    const moving = u < 0.98;
    const dx = x1 - x0, dz = z1 - z0;
    const mirror = dx * cam.right.x + dz * cam.right.z < 0;
    out.places.push(person(cam, { i, o: WALKER(k + 3), okey: `street${k}` }, x, D0, z, { side: moving, mirror },
      { mode: "stand", expr: "neutral", blink: lidAt(t, i) },
      { mode: "march", phase: (t * 0.55 + k * 0.37) % 1, expr: "neutral", blink: lidAt(t, i) }));
    blob(out, x, D0, z);
  });
};

/** sparkle burst when the scoop lifts the smooth ice cream */
const scoopSparkleFx = (f: number, out: Stage) => {
  if (f >= SMOOTH && f < SMOOTH + 30) {
    const u = q((f - SMOOTH) / 30, 30);
    out.fx.push({ key: `scoop${u}`, cw: 300, ch: 300, draw: (p) => fxStars(p, u), x: 0.3, y: 1.6, z: -1.6, w: 1.8, h: 1.8 });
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
      // the money shot: Nancy WHOLE at the table from frame 0, GRINNING, her hand
      // circling the crank (the 3D crank arm turns with the same phase), the wooden
      // bucket + pewter cylinder in front of her. S1a is the tight crank close-up;
      // S1b (f>=90) widens to the kitchen medium with two onlookers at the door.
      nancyAtTable(cam, t, f, out, f >= INVENTED - 2 ? "grin" : "smile");
      if (f >= 90) {
        out.places.push(person(cam, { i: 2001, o: KID, okey: "kid1" }, -4.5, D0, 1.5, { side: false, mirror: false },
          { mode: "stand", expr: "shock", blink: lidAt(t, 2001, [BUCKET_W / FPS]), headTilt: -0.1 }, {}));
        blob(out, -4.5, D0, 1.5);
        out.places.push(person(cam, { i: 2002, o: WALKER(1), okey: "mum1" }, 4.5, D0, 1.0, { side: false, mirror: false },
          { mode: "stand", expr: "smile", blink: lidAt(t, 2002, [CRANK_W / FPS]) }, {}));
        blob(out, 4.5, D0, 1.0);
      }
      break;
    case "setting":
      if (f < 460) {
        // the frozen pond wide: 2 cutters standing on the ice by the saw horse, a third
        // walking in with a block — the world is the subject, people give it scale
        out.places.push(person(cam, { i: 2010, o: WALKER(2), okey: "cutter1" }, -40.5, D0, -32, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 2010) }, {}));
        blob(out, -40.5, D0, -32);
        out.places.push(person(cam, { i: 2011, o: WALKER(3), okey: "cutter2" }, -38.5, D0, -33, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 2011) }, {}));
        blob(out, -38.5, D0, -33);
        out.places.push(person(cam, { i: 2012, o: WALKER(4), okey: "cutter3" }, -44, D0, -30, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 2012, [STIRRING / FPS]) }, {}));
        blob(out, -44, D0, -30);
      } else {
        // the saw strokes (world prop) + 2 carriers walk FORWARD along the pond edge
        // with blocks — no treadmill, feet stepping while the body travels
        out.places.push(person(cam, { i: 2010, o: WALKER(2), okey: "cutter1" }, -40.5, D0, -32, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 2010), headTilt: 0.08 }, {}));
        blob(out, -40.5, D0, -32);
        carryCrew(cam, t, f, out);
      }
      break;
    case "action":
      if (f < 790) {
        // Nancy pours the cream in ON SCREEN (the jug tilts + the stream falls in the
        // world at "cylinder" 720f) — she leans over the jug, watching it; a helper
        // woman watches from the fireplace side, smiling
        out.places.push(person(cam, { i: 2000, o: NANCY_O, okey: "nancy" }, NANCY_POS[0], D0, NANCY_POS[2], { side: false, mirror: false },
          { mode: "stand", expr: f >= CYLINDER - 2 ? "smile" : "neutral", blink: lidAt(t, 2000, [CYLINDER / FPS]), headTilt: 0.1 }, {}));
        out.places.push(person(cam, { i: 2003, o: WALKER(5), okey: "helper" }, -3.5, D0, -4.5, { side: false, mirror: false },
          { mode: "stand", expr: "smile", blink: lidAt(t, 2003, [JOHNSON / FPS]) }, {}));
        blob(out, -3.5, D0, -4.5);
      } else {
        // she turns the crank — the crank arm + the S-paddle turn in the world, her
        // hand circles with them on the card; the helper watches, grinning
        nancyAtTable(cam, t, f, out, f >= TURN - 2 ? "grin" : "smile");
        out.places.push(person(cam, { i: 2003, o: WALKER(5), okey: "helper" }, -3.5, D0, -4.5, { side: false, mirror: false },
          { mode: "stand", expr: f >= PADDLES - 2 ? "grin" : "smile", blink: lidAt(t, 2003, [CRANK2 / FPS]) }, {}));
        blob(out, -3.5, D0, -4.5);
      }
      break;
    case "snap":
      if (f < 1120) {
        // the scoop: Nancy lifts a spoonful of smooth thick ice cream ON SCREEN (the
        // 3D spoon rises with a pink cream ball at "smooth" 1080f) — sparkles as it
        // comes up; she grins at it
        nancyAtTable(cam, t, f, out, f >= SMOOTH - 2 ? "grin" : "smile");
        scoopSparkleFx(f, out);
      } else {
        // Nancy tastes it: the ice cream cone to her mouth, "lick" expression — the
        // proof it worked, smooth and thick, no lumps
        out.places.push(person(cam, { i: 2000, o: NANCY_O, okey: "nancy" }, NANCY_POS[0], D0, NANCY_POS[2], { side: false, mirror: false },
          { mode: "stand", expr: f >= THICK - 2 ? "lick" : "smile", prop: "icecream", blink: lidAt(t, 2000, [THICK / FPS]) }, {}));
      }
      break;
    case "deadpan":
      if (f < 1340) {
        // "Luckily, the salt made the ice colder than ice itself" — the rich gentleman
        // tastes a spoonful and GRINS at "Luckily"; Nancy watches, proud
        out.places.push(person(cam, { i: 2004, o: GENT, okey: "gent" }, 0.9, D0, -1.0, { side: false, mirror: false },
          { mode: "stand", expr: f >= LUCKILY - 2 ? "grin" : "neutral", prop: "icecream", blink: lidAt(t, 2004, [LUCKILY / FPS, COLDER / FPS]) }, {}));
        blob(out, 0.9, D0, -1.0);
        nancyAtTable(cam, t, f, out, "smile");
      } else {
        // "Unluckily, someone still had to turn the crank" — Nancy is back at the
        // crank, turning it (record scratch in the mix, music stops); the gentleman
        // keeps grinning with his spoon, oblivious
        nancyAtTable(cam, t, f, out, "neutral");
        out.places.push(person(cam, { i: 2004, o: GENT, okey: "gent" }, 0.9, D0, -1.0, { side: false, mirror: false },
          { mode: "stand", expr: "grin", prop: "icecream", blink: lidAt(t, 2004, [UNLUCKILY / FPS]) }, {}));
        blob(out, 0.9, D0, -1.0);
      }
      break;
    case "explain":
      // THE CUTAWAY (S6): the bucket in cross-section is the subject — blue brine,
      // pewter cylinder, S-paddle turning, cream freezing wall-to-centre. Deliberately
      // NO people in frame (like the es puter cutaway in the reference video).
      break;
    case "consequence":
      if (f < 2060) {
        // the golden street wide: Nancy + Young at the handover (the paper + the $200
        // coins change hands ON SCREEN at "$200" 1941f), Fussell at the factory door,
        // the crowd strolling toward the parlor
        out.places.push(person(cam, { i: 2000, o: NANCY_O, okey: "nancy" }, 41, D0, -26.5, { side: false, mirror: false },
          { mode: "stand", expr: f >= DOLLARS200 - 2 ? "grin" : "smile", blink: lidAt(t, 2000, [SOLD / FPS, PATENT / FPS]) }, {}));
        blob(out, 41, D0, -26.5);
        out.places.push(person(cam, { i: 2005, o: YOUNG, okey: "young" }, 43.2, D0, -26.5, { side: false, mirror: false },
          { mode: "stand", expr: f >= DOLLARS200 - 2 ? "grin" : "neutral", blink: lidAt(t, 2005, [DOLLARS200 / FPS]), wave: f >= DOLLARS200 - 2 ? 1 : undefined }, {}));
        blob(out, 43.2, D0, -26.5);
        out.places.push(person(cam, { i: 2006, o: FUSSELL_O, okey: "fussell" }, 50, D0, -30, { side: false, mirror: false },
          { mode: "stand", expr: "grin", blink: lidAt(t, 2006, [FUSSELL / FPS]), wave: f >= FACTORY_W - 2 ? 1 : undefined }, {}));
        blob(out, 50, D0, -30);
        streetCrowd(cam, t, f, out);
      } else {
        // the parlor medium: Young waves the patent at the crowd, Nancy grins beside
        // him, three customers eat ice cream (cones in hand), a kid licks his
        out.places.push(person(cam, { i: 2005, o: YOUNG, okey: "young" }, 43.2, D0, -26.5, { side: false, mirror: false },
          { mode: "stand", expr: "grin", blink: lidAt(t, 2005, [Y1851 / FPS]), wave: 1 }, {}));
        blob(out, 43.2, D0, -26.5);
        out.places.push(person(cam, { i: 2000, o: NANCY_O, okey: "nancy" }, 41, D0, -26.5, { side: false, mirror: false },
          { mode: "stand", expr: "grin", blink: lidAt(t, 2000, [LUXURY / FPS]) }, {}));
        blob(out, 41, D0, -26.5);
        const eaters: [number, number, number, Outfit, string][] = [
          [39.5, -24.5, 2007, WALKER(2), "eat1"], [44.5, -24.5, 2008, WALKER(4), "eat2"], [40.5, -28.5, 2009, WALKER(0), "eat3"],
        ];
        eaters.forEach(([x, z, i, o, key], k) => {
          out.places.push(person(cam, { i, o, okey: key }, x, D0, z, { side: false, mirror: false },
            { mode: "stand", expr: "lick", prop: "icecream", blink: lidAt(t, i) }, {}));
          blob(out, x, D0, z);
        });
        out.places.push(person(cam, { i: 2013, o: KID, okey: "kid2" }, 45.5, D0, -28.5, { side: false, mirror: false },
          { mode: "stand", expr: "lick", prop: "icecream", blink: lidAt(t, 2013, [DESSERT2 / FPS]) }, {}));
        blob(out, 45.5, D0, -28.5);
      }
      break;
    case "callback":
      if (f < 2380) {
        // echo of the hook in golden light: Nancy at the table, cranking, grinning —
        // plus two kids at the door with ice cream cones, watching her
        nancyAtTable(cam, t, f, out, "grin");
        out.places.push(person(cam, { i: 2001, o: KID, okey: "kid1" }, -4.5, D0, 1.5, { side: false, mirror: false },
          { mode: "stand", expr: "grin", prop: "icecream", blink: lidAt(t, 2001, [SCOOP / FPS]) }, {}));
        blob(out, -4.5, D0, 1.5);
        out.places.push(person(cam, { i: 2014, o: KID, okey: "kid3" }, 4.5, D0, 1.0, { side: false, mirror: false },
          { mode: "stand", expr: "lick", prop: "icecream", blink: lidAt(t, 2014, [REMEMBER / FPS]) }, {}));
        blob(out, 4.5, D0, 1.0);
      } else {
        // the close-up: Nancy + the bucket + a scoop of ice cream, golden light — the
        // crank still turning as the last words land
        nancyAtTable(cam, t, f, out, f >= BUCKET3 - 2 ? "grin" : "smile");
      }
      break;
    default: break;
  }
  void MACHINE; void SALT; void BEFORE; void JOHNSON; void CRANK_W; void HERE; void MINUS; void DEGREES; void CRYSTALS; void CRANK4; void viewOf; void fxNote; void fxBurst;
  return out;
};
export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
