// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for Video 94.
// MARCUS (fictional office worker, 30s: TEAL tee + ROUND GLASSES — the channel's
// main character) + DR. AMARA (fictional pharmacist, 40s: white coat + brown
// bun hair) + EDWARD STONE (1763: brown coat + moustache + quill) + FELIX
// HOFFMANN (1897 Bayer lab: white lab coat) + a CROWD of grove onlookers +
// a pharmacy customer.
// Fx cards: blister pack (ref 01), glass of water (ref 10), aspirin bottle
// label (ref 03 — the bottle's OWN label), travelling capsule pill, stubbed
// toe + impact star, throbbing nerve, red prostaglandin sirens, COX gears
// (turning, jamming, breaking), ibuprofen jam pill, aspirin/ibuprofen pills
// (S9 split), glowing brain (ref 06) + question marks + orbiting paracetamol
// pill, opioid socket + key + dimming signal, golden mucus shield (thinning),
// dissolving pill + bubbles, alarm bell (rings until the record scratch),
// bandaged toe, volume knob (turns down), pill bottle.
// Cards live on the NOINK layer so the world ink pass never outlines their quads.
// DIALOG (Kondo 6 Des 2026 ~14:15 WIB): DR. AMARA speaks with her own voice
// (Aria); lip-sync 4.2 Hz via talkAt() — the mouth is OPEN only while she
// talks, CLOSED otherwise (toon.ts talk opt). MARCUS does not speak here.
// 2.98D v2 (Kondo 6 Des 2026 ~16:30 WIB, DISETUJUI): every character draw is
// wrapped in apply298 v2 (toon.ts, copied unchanged from Video 92) and the
// pool key carries `|298`.
// KUALITAS REFERENSI — VIDEO ES PUTER: characters are BIG in frame
// (medium/close-up dominant, 60-70% of frame height) — the cameras in story.ts
// sit close for that; the cast here keeps everyone whole and readable at
// those distances. Wajah besar, ekspresi JELAS (tegas/kaget/panik/senyum).
// SKILL stickman-aksi-benda: benda tidak pernah melayang tanpa tangan —
// titik kontak kelihatan; kursi selalu kelihatan saat ada yang duduk (MARCUS
// sits on a VISIBLE brown sofa, butt contact — the sofa is 3D in
// buildRandom.ts, the sit pose in bodyBack matches its seat height, same
// geometry as bodyFront). GAYA DUDUK v2 (Kondo 6 Des 2026 ~17:54 WIB): MARCUS
// duduk MENGHADAP TV (punggung ke kamera), kepala menoleh 3/4 hanya di
// shot yang butuh wajah (S1/S14) — bodyBack di toon.ts.
// NUMBERS / LABELS IN FRAME ARE THE OBJECTS' OWN (story content, like Video
// 92's reel symbols): the aspirin label (ASPIRIN 1899) belongs to the bottle
// itself — NOT a video caption. No other text on screen.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, bodyBack, townsfolk, fxShadow, fxContact, apply298,
  Outfit, Expr, FrontOpts, SideOpts, BackOpts, mix,
} from "./toon";
import {
  FPS, smooth, clamp01,
  HOOK_END, MARCUS_W, HEAD_W, IT_W, TINY_W, LUCKILY_W, UNLUCKILY_W, SO_W,
  SUBSCRIBE, AMARA_W, ONCE_W, IN1763_W, FEVERS_W, THEN1899_W, CABINET_W,
  marcusAt, amaraAt, stoneAt, hoffmannAt,
  marcusVisible, amaraVisible, stoneVisible, hoffmannVisible,
  coxAngle, sirenAt, shieldAt, brainPulseAt, orbitAt, pillZAt, signalAt,
  bellAt, knobAt, talkAt, amaraTalking,
  crowdAt_pos, crowdCard, crowdSide, CROWD_N,
  lightAt,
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
  // v2: NO mipmaps on character/fx card textures — with alphaTest 0.5 the
  // mipmap blend of a thin limb stroke (arm/leg, ~6 px) against transparency
  // drops its alpha below 0.5 at minification, so the limb breaks into
  // DASHES. LinearFilter keeps the strokes continuous at distance.
  tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter;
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
  scale?: number; mirror?: boolean; yaw?: number; roll?: number; sy?: number; size?: [number, number, number];
};
export type FxPlace = { key: string; cw: number; ch: number; draw: (p: Pen) => void; x: number; y: number; z: number; w: number; h: number; flat?: boolean; rot?: number; soft?: boolean; tilt?: number };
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
    s += Math.round(70 + 54 * hh(i * 31 + n, 13));
  }
  return 0;
};

/** POSE-TO-POSE ~12 fps: character POSE phases are quantized to 2.5 f steps
 *  (12 fps effective) — positions, camera, blinks and world effects stay
 *  smooth and unquantized. Lip-sync talk is quantized to 3 steps (0 / 0.5 /
 *  1) so the texture pool stays stable during dialog. */
const fq = (f: number) => Math.floor(f / 2.5) * 2.5;
const talkQ = (f: number) => Math.round(talkAt(f) * 2) / 2;
/** easeOutBack: overshoots past 1 then settles — the springy end of a gesture. */
const easeOutBack = (t: number, s = 1.9) => { const u = t - 1; return 1 + (s + 1) * u * u * u + s * u * u; };
const fkey = (o: object) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? q(v) : v));

type Who = { i: number; o: Outfit; okey: string };
const person = (cam: CamInfo, who: Who, x: number, y: number, z: number, view: { side: boolean; mirror: boolean; back?: boolean }, fo: FrontOpts, so: SideOpts, bo?: BackOpts, scale = 1, roll = 0): Place & { tierKey: string } => {
  const d = cam.pos.distanceTo(tmp.set(x, y + 1.2, z)) / scale;
  const [w, h, k] = tier(d);
  const mirror = view.side && view.mirror, light = light2D(cam, mirror), seed = seedOf(who.i);
  const f2: FrontOpts = { ...fo, light, seed }, s2: SideOpts = { ...so, light, seed };
  const b2: BackOpts = { ...(bo ?? {}), light, seed };
  // 2.98D REMAKE: the pool key carries `|298` (never the old 2.8D key).
  const key = (view.back ? `B|${who.okey}|${fkey(b2)}` : view.side ? `S|${who.okey}|${fkey(s2)}` : `F|${who.okey}|${fkey(f2)}`) + "|298";
  const ph = view.back ? (bo?.phase ?? 0) : view.side ? (so.phase ?? 0) : (fo.phase ?? 0);
  const md = view.back ? bo?.mode : view.side ? so.mode : fo.mode;
  const sy = md === "march" ? 1 + 0.03 * Math.cos(4 * Math.PI * ph) : 1;
  return {
    key, x, y, z, scale, mirror, tierKey: `${w}`, sy, ...(roll ? { roll } : {}),
    // 2.98D: wrap the body draw in apply298 v2 (volumetric shading + rim + AO).
    draw: (p) => { if (view.back) bodyBack(p, who.o, b2); else if (view.side) bodySide(p, who.o, s2); else bodyFront(p, who.o, f2); apply298(p); },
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
/** MARCUS (fictional office worker, 30s — the channel's main character):
 *  TEAL tee + ROUND GLASSES (character sheet tokoh_utama) + jeans. */
const MARCUS_O: Outfit = { jacket: "#2a8a8a", pants: "#3b5b9a", boots: "#2a2018", hat: "hair", hair: "#2a1a10", skin: "#f5c9a0", glasses: true };
/** DR. AMARA (fictional pharmacist, 40s): WHITE coat + brown hair in a bun
 *  (bunFx card) + dark trousers. */
const AMARA_O: Outfit = { jacket: "#f4f1ea", pants: "#3a3f4a", boots: "#2a2018", hat: "hair", hair: "#5a3b2a", skin: "#ecd0b6", buttons: "#c8c8c8" };
/** EDWARD STONE (1763): brown 18th-century coat + grey hair + moustache,
 *  quill + letter (prop "write"). */
const STONE_O: Outfit = { jacket: "#4a3a28", pants: "#3a2a1a", boots: "#2a2018", hat: "hair", hair: "#8a8a8a", skin: "#f5c9a0", moustache: "#4a3426" };
/** FELIX HOFFMANN (1897, Bayer lab): WHITE lab coat + dark trousers +
 *  moustache. */
const HOFFMANN_O: Outfit = { jacket: "#f4f1ea", pants: "#3a3f4a", boots: "#2a2018", hat: "hair", hair: "#3a2a1a", skin: "#f5c9a0", moustache: "#4a3426", buttons: "#c8c8c8" };

const SWAPS_MARCUS = [HOOK_END / FPS, MARCUS_W / FPS, HEAD_W / FPS, IT_W / FPS, TINY_W / FPS, LUCKILY_W / FPS, UNLUCKILY_W / FPS, SO_W / FPS, SUBSCRIBE / FPS];
const SWAPS_AMARA = [AMARA_W / FPS, ONCE_W / FPS];
const SWAPS_STONE = [IN1763_W / FPS, FEVERS_W / FPS];
const SWAPS_HOFFMANN = [THEN1899_W / FPS, CABINET_W / FPS];

/** MARCUS, BACK view always (v2 sitting rule: body faces the TV/counter/
 *  brain, head turns 3/4 only in face shots S1/S14). `talk` = 0 always —
 *  MARCUS does not speak in this video (visual reactions only). */
const marcus = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, z: number, i = 2900, yOff = 0, bo?: Partial<BackOpts>, scale = 1) => {
  const at = marcusAt(f);
  const sitting = at.mode === "sit";
  const bOpts: BackOpts = { mode: sitting ? "sit" : "stand", expr, blink: lidAt(t, i, SWAPS_MARCUS), phase: fq(f) / 66.7 + 1.11, talk: 0, ...bo };
  out.places.push(person(cam, { i, o: MARCUS_O, okey: "marcus" }, x, yOff, z, { side: false, mirror: false, back: true },
    { mode: sitting ? "sit" : "stand", expr, blink: lidAt(t, i, SWAPS_MARCUS), phase: fq(f) / 66.7 + 1.11, talk: 0 },
    { mode: "stand", talk: 0 }, bOpts, scale));
  blob(out, x, yOff, z, scale);
};
/** DR. AMARA, front-facing. `talk` = quantized lip-sync amount (0 = mouth closed). */
const amara = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, z: number, i = 2950, yOff = 0) => {
  const talk = amaraTalking(f) ? talkQ(f) : 0;
  const fo: FrontOpts = { mode: "stand", expr, blink: lidAt(t, i, SWAPS_AMARA), phase: fq(f) / 66.7 + 2.22, talk, wave: 0.4 };
  const so: SideOpts = { mode: "stand", talk };
  out.places.push(person(cam, { i, o: AMARA_O, okey: "amara" }, x, yOff, z, { side: false, mirror: false }, fo, so));
  blob(out, x, yOff, z);
  bunFx(f, out, x, yOff, z);
};
/** EDWARD STONE, front-facing, seated, writing his letter (prop "write"). */
const stone = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, z: number, i = 2960, yOff = 0) => {
  const fo: FrontOpts = { mode: "sit", expr, blink: lidAt(t, i, SWAPS_STONE), phase: fq(f) / 66.7 + 3.33, talk: 0, prop: "write" };
  const so: SideOpts = { mode: "stand", talk: 0 };
  out.places.push(person(cam, { i, o: STONE_O, okey: "stone" }, x, yOff, z, { side: false, mirror: false }, fo, so));
  blob(out, x, yOff, z);
};
/** FELIX HOFFMANN, front-facing, standing at the lab bench. */
const hoffmann = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, z: number, i = 2970, yOff = 0) => {
  const fo: FrontOpts = { mode: "stand", expr, blink: lidAt(t, i, SWAPS_HOFFMANN), phase: fq(f) / 66.7 + 4.44, talk: 0 };
  const so: SideOpts = { mode: "stand", talk: 0 };
  out.places.push(person(cam, { i, o: HOFFMANN_O, okey: "hoffmann" }, x, yOff, z, { side: false, mirror: false }, fo, so));
  blob(out, x, yOff, z);
};
/** one crowd member: fixed blink 0 + fixed phase so the texture pool stays
 *  stable across frames. Grove onlookers face the camera (front); the
 *  pharmacy customer faces the counter (back view, like a real queue). */
const crowdMember = (cam: CamInfo, f: number, out: Stage, k: number, x: number, z: number, expr: Expr) => {
  const i = 3000 + k;
  const side = crowdSide(k);
  const mirror = side && x < 0;
  const back = k === 2; // pharmacy customer: back to camera, facing the counter
  out.places.push(person(cam, { i, o: townsfolk(k % 12), okey: `crowd${k % 12}` }, x, 0, z, { side, mirror, back },
    { mode: "stand", expr, blink: 0, phase: 1.11 + (k % 7) * 0.37, talk: 0 }, { mode: "stand", talk: 0 },
    { mode: "stand", expr, blink: 0, phase: 1.11 + (k % 7) * 0.37, look: 0 }, 0.95 + (k % 3) * 0.03));
  blob(out, x, 0, z, 0.95);
};

// ---------------- fx cards ----------------
/** DR. AMARA's hair bun (sanggul): small brown bun on top of her head. */
const bunFx = (f: number, out: Stage, x: number, yOff: number, z: number) => {
  void f;
  out.fx.push({
    key: "bun", cw: 100, ch: 100,
    draw: (p) => {
      const g = p.g;
      g.save();
      g.fillStyle = "#5a3b2a";
      g.beginPath(); g.arc(50, 50, 26, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "#241726"; g.lineWidth = 4; g.beginPath(); g.arc(50, 50, 26, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = "#3a2418"; g.lineWidth = 3;
      g.beginPath(); g.arc(50, 50, 16, 0.3, 2.4); g.stroke();
      g.beginPath(); g.arc(50, 50, 16, 3.4, 5.6); g.stroke();
      g.restore();
    },
    x, y: yOff + 1.44, z: z + 0.02, w: 0.16, h: 0.16, soft: false,
  });
};
/** one white capsule pill, drawn into a 200x110 cell (ref 01: round white
 *  pill / capsule, plain, slightly domed). `hl` = highlight strength (0.7
 *  default; pass 0.3 for a MATTE capsule — v2 S5: the hero pill must read
 *  matte white, not glowing). */
const drawCapsule = (g: CanvasRenderingContext2D, cx: number, cy: number, w: number, h: number, c1 = "#f4f1ea", c2 = "#e0dcd2", hl = 0.7) => {
  g.save();
  g.translate(cx, cy);
  // left half + right half (two-tone capsule) — v2r2: the halves were two
  // half-ellipses centred at ±w/4, leaving a w/2-wide TRANSPARENT GAP in the
  // middle — the S5 hero pill + S12 dissolving pill read as hollow rings
  // once the end-light bloom stopped filling the gap. Now both halves are
  // cut from the SAME full ellipse (centre 0,0) so they meet at x=0.
  g.fillStyle = c1;
  g.beginPath(); g.ellipse(0, 0, w / 2, h / 2, 0, Math.PI / 2, Math.PI * 1.5); g.fill();
  g.fillStyle = c2;
  g.beginPath(); g.ellipse(0, 0, w / 2, h / 2, 0, -Math.PI / 2, Math.PI / 2); g.fill();
  g.strokeStyle = "#241726"; g.lineWidth = 3;
  g.beginPath(); g.ellipse(0, 0, w / 2, h / 2, 0, 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.moveTo(0, -h / 2); g.lineTo(0, h / 2); g.stroke();
  // highlight
  g.fillStyle = `rgba(255,255,255,${hl})`;
  g.beginPath(); g.ellipse(-w / 6, -h / 5, w / 6, h / 6, -0.4, 0, Math.PI * 2); g.fill();
  g.restore();
};
/** one round white pill (flat disc, ref 01). */
const drawRoundPill = (g: CanvasRenderingContext2D, cx: number, cy: number, r: number) => {
  g.save();
  const gr = g.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.1, cx, cy, r);
  gr.addColorStop(0, "#ffffff"); gr.addColorStop(1, "#ddd8ce");
  g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#241726"; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = "#b8b0a0"; g.lineWidth = 2;
  g.beginPath(); g.moveTo(cx - r * 0.6, cy); g.lineTo(cx + r * 0.6, cy); g.stroke();
  g.restore();
};
/** blister pack of white round pills (ref 01): silver foil with a diamond
 *  pattern + 6 white pills. In S1 it sits in MARCUS's raised hand; in S2 it
 *  leans on the coffee table. */
const blisterFx = (f: number, out: Stage, x: number, y: number, z: number, w: number) => {
  void f;
  const h = w * 0.7;
  out.fx.push({
    key: "blister", cw: 300, ch: 210,
    draw: (p) => {
      const g = p.g;
      g.save();
      // silver foil + diamond pattern
      g.fillStyle = "#c8ccd2"; g.fillRect(0, 0, 300, 210);
      g.strokeStyle = "#241726"; g.lineWidth = 4; g.strokeRect(4, 4, 292, 202);
      g.strokeStyle = "rgba(90,90,100,0.5)"; g.lineWidth = 2;
      for (let i = -6; i < 12; i++) {
        g.beginPath(); g.moveTo(i * 30, 0); g.lineTo(i * 30 + 210, 210); g.stroke();
        g.beginPath(); g.moveTo(i * 30 + 210, 0); g.lineTo(i * 30, 210); g.stroke();
      }
      // 6 white pills (2 rows x 3)
      for (let r2 = 0; r2 < 2; r2++) for (let c = 0; c < 3; c++) {
        drawRoundPill(g, 60 + c * 90, 55 + r2 * 100, 34);
      }
      g.restore();
    },
    x, y, z, w, h, soft: false,
  });
};
/** a single round white pill in MARCUS's raised hand (S1 hook): the 0.3 m
 *  blister pack cannot fit at his outstretched hand in 9:16 together with a
 *  60%+ MARCUS (QA STILLS v2), so the hook uses one pill — the blister pack
 *  still appears on the coffee table in S2. */
const handPillFx = (f: number, out: Stage, x: number, y: number, z: number) => {
  void f;
  out.fx.push({
    key: "handpill", cw: 120, ch: 120,
    draw: (p) => { drawRoundPill(p.g, 60, 60, 46); },
    x, y, z, w: 0.10, h: 0.10, soft: false,
  });
};
/** a clear glass of water (ref 10): cylinder glass, water 3/4 full. S2 —
 *  MARCUS swallows the pill with it. */
const glassFx = (f: number, out: Stage) => {
  void f;
  out.fx.push({
    key: "glass", cw: 160, ch: 220,
    draw: (p) => {
      const g = p.g;
      g.save();
      // glass (clear, thick base)
      g.fillStyle = "rgba(200,220,240,0.35)";
      g.beginPath(); g.moveTo(30, 10); g.lineTo(130, 10); g.lineTo(122, 200); g.lineTo(38, 200); g.closePath(); g.fill();
      g.strokeStyle = "#241726"; g.lineWidth = 4; g.stroke();
      // water (3/4 full)
      g.fillStyle = "rgba(140,200,240,0.75)";
      g.beginPath(); g.moveTo(34, 62); g.lineTo(126, 62); g.lineTo(122, 196); g.lineTo(38, 196); g.closePath(); g.fill();
      g.strokeStyle = "rgba(255,255,255,0.9)"; g.lineWidth = 3;
      g.beginPath(); g.moveTo(34, 62); g.lineTo(126, 62); g.stroke();
      // thick base + highlight
      g.fillStyle = "rgba(220,235,250,0.8)"; g.fillRect(38, 186, 84, 12);
      g.fillStyle = "rgba(255,255,255,0.7)"; g.fillRect(48, 20, 10, 160);
      g.restore();
    },
    x: 0.42, y: 1.05, z: 2.35, w: 0.16, h: 0.22, soft: false,
  });
};
/** the hero aspirin label (ref 03): yellowed label with big ASPIRIN +
 *  "1899" — the BOTTLE'S OWN label (like Video 92's reel symbols), not a
 *  video caption. Hangs on the front of the 3D bottle at (-19,-3.5). */
const aspirinLabelFx = (f: number, out: Stage) => {
  void f;
  out.fx.push({
    key: "aspirinlabel", cw: 300, ch: 380,
    draw: (p) => {
      const g = p.g;
      g.save();
      // yellowed paper + ornate border
      g.fillStyle = "#e8d8a8"; g.fillRect(0, 0, 300, 380);
      g.strokeStyle = "#241726"; g.lineWidth = 5; g.strokeRect(6, 6, 288, 368);
      g.strokeStyle = "#8a6a3a"; g.lineWidth = 2; g.strokeRect(16, 16, 268, 348);
      // ASPIRIN (big, black, like the 1899 bottle)
      g.fillStyle = "#1a1a22"; g.textAlign = "center"; g.textBaseline = "middle";
      g.font = "bold 64px serif";
      g.fillText("ASPIRIN", 150, 150);
      // small lines + 1899 + Bayer cross mark
      g.font = "bold 26px serif";
      g.fillText("1899", 150, 220);
      g.font = "20px serif";
      g.fillText("FARBENFABRIKEN", 150, 270);
      g.fillText("ELBERFELD", 150, 300);
      g.strokeStyle = "#1a1a22"; g.lineWidth = 3;
      g.beginPath(); g.arc(150, 90, 26, 0, Math.PI * 2); g.stroke();
      g.beginPath(); g.moveTo(150, 70); g.lineTo(150, 110); g.moveTo(130, 90); g.lineTo(170, 90); g.stroke();
      // laurel sprigs at the bottom corners
      g.strokeStyle = "#5a7a3a"; g.lineWidth = 3;
      for (const sx of [40, 260]) {
        g.beginPath(); g.arc(sx, 340, 16, 0.3, 2.6); g.stroke();
      }
      g.restore();
    },
    x: -19, y: 1.17, z: -3.32, w: 0.34, h: 0.43, soft: false,
  });
};
/** the travelling capsule pill (S5): white capsule drifting north through
 *  the bloodstream (pillZAt), hero size, facing the camera.
 *  v2 (PERBAIKAN v2): v1's card was 0.55 x 0.3 m (capsule ~0.42 m long) — a
 *  small outlined ellipse lost on top of the giant glowing end disc. Now the
 *  card is 1.3 x 0.56 m (capsule ~1.02 m long = ~34% of frame height at the
 *  pulled-back camera), drawn in MATTE whites (darker fills, faint
 *  highlight) so it reads as a solid pill, not a glowing ball. The end disc
 *  itself was shrunk in buildRandom.ts. */
const pillFx = (f: number, out: Stage) => {
  const z = pillZAt(f);
  out.fx.push({
    key: "capsule", cw: 280, ch: 120,
    draw: (p) => {
      const g = p.g;
      g.save();
      drawCapsule(g, 140, 60, 220, 72, "#e9e4d6", "#d3ccbd", 0.3);
      g.restore();
    },
    x: -20, y: 1.6, z, w: 1.3, h: 0.56, soft: false,
  });
};
/** the stubbed toe (S6a macro): a big foot + the coffee-table leg + a red
 *  impact star where they meet. The foot is MARCUS's — the Actor card is not
 *  used in the macro, the card IS the foot.
 *  v2 (PERBAIKAN v2): v1's card sat at y 0.12 (bottom y -0.13, BELOW the rug
 *  top y 0.06) and the low sofa camera swallowed it behind the rug horizon —
 *  the foot never showed. Now the card is raised (default centre y 0.32,
 *  bottom y 0.04, just above the rug) and enlarged (w 1.0), the drawn table
 *  leg is widened (canvas x 390-490 = 0.2 m, reads as a real table leg) and
 *  the foot is drawn bigger (toes pressed against the leg). */
const toeFx = (f: number, out: Stage, x = 0.15, y = 0.32, z = 0.9, w = 1.0, leg = true) => {
  void f;
  const h = w * 0.56;
  out.fx.push({
    key: "toe", cw: 500, ch: 280,
    draw: (p) => {
      const g = p.g;
      g.save();
      if (leg) {
        // table leg (brown, vertical, right side — WIDE, a real leg)
        g.fillStyle = "#4a3220"; g.fillRect(390, 0, 100, 280);
        g.strokeStyle = "#241726"; g.lineWidth = 4; g.strokeRect(390, 0, 100, 280);
        // leg wood grain
        g.strokeStyle = "#6a4a2a"; g.lineWidth = 3;
        g.beginPath(); g.moveTo(415, 0); g.lineTo(415, 280); g.stroke();
        g.beginPath(); g.moveTo(465, 0); g.lineTo(465, 280); g.stroke();
      }
      // ankle / lower leg rising from the heel — v2r2: v2's foot was a bare
      // smooth blob that read as a pill/egg. The ankle makes it read as a FOOT.
      g.fillStyle = "#f5c9a0";
      g.fillRect(30, 0, 48, 155);
      g.strokeStyle = "#241726"; g.lineWidth = 4;
      g.beginPath(); g.moveTo(30, 0); g.lineTo(30, 140); g.stroke();
      g.beginPath(); g.moveTo(78, 0); g.lineTo(78, 115); g.stroke();
      // foot (skin, from the left, toes pointing right at the leg)
      g.fillStyle = "#f5c9a0";
      g.beginPath();
      g.moveTo(10, 150);
      g.bezierCurveTo(110, 100, 250, 95, 350, 125);
      g.bezierCurveTo(395, 135, 395, 195, 350, 205);
      g.bezierCurveTo(250, 230, 110, 225, 20, 205);
      g.closePath(); g.fill();
      g.strokeStyle = "#241726"; g.lineWidth = 4; g.stroke();
      // arch crease along the sole (anatomy — keeps the blob from reading as a pill)
      g.strokeStyle = "#d8a878"; g.lineWidth = 3; g.lineCap = "round";
      g.beginPath(); g.moveTo(95, 208); g.quadraticCurveTo(200, 190, 315, 200); g.stroke();
      // 5 toes pressed against the leg
      for (let i = 0; i < 5; i++) {
        const ty = 122 + i * 17, tr = i === 0 ? 17 : 13;
        g.fillStyle = "#f5c9a0";
        g.beginPath(); g.ellipse(360, ty, 24, tr, 0, 0, Math.PI * 2); g.fill();
        g.strokeStyle = "#241726"; g.lineWidth = 3;
        g.beginPath(); g.ellipse(360, ty, 24, tr, 0, 0, Math.PI * 2); g.stroke();
        // toenail
        g.fillStyle = "#f4efe2";
        g.beginPath(); g.ellipse(378, ty, 9, tr * 0.55, 0, 0, Math.PI * 2); g.fill();
      }
      // red impact star at the contact point
      g.fillStyle = "#ff2a1a";
      g.save(); g.translate(392, 163);
      for (let i = 0; i < 8; i++) {
        g.rotate(Math.PI / 4);
        g.beginPath(); g.moveTo(0, 0); g.lineTo(10, -14); g.lineTo(22, -2); g.lineTo(10, 4); g.closePath(); g.fill();
      }
      g.restore();
      g.fillStyle = "#ff2a1a";
      g.beginPath(); g.arc(392, 163, 14, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "#8a1a10"; g.lineWidth = 3; g.beginPath(); g.arc(392, 163, 14, 0, Math.PI * 2); g.stroke();
      g.restore();
    },
    x, y, z, w, h, soft: false,
  });
};
/** a throbbing yellow nerve (S6): wavy line + nodes, pulsing with sirenAt. */
const nerveFx = (f: number, out: Stage, x: number, y: number, z: number, w: number) => {
  const pulse = sirenAt(f);
  out.fx.push({
    key: `nerve|${Math.round(pulse * 6)}`, cw: 400, ch: 120,
    draw: (p) => {
      const g = p.g;
      g.save();
      g.strokeStyle = "#e8c832"; g.lineWidth = 7; g.lineCap = "round";
      g.beginPath();
      for (let i = 0; i <= 20; i++) {
        const px = 10 + i * 19, py = 60 + Math.sin(i * 1.2) * 26;
        if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
      }
      g.stroke();
      g.strokeStyle = "#241726"; g.lineWidth = 2; g.stroke();
      // pulsing nodes (the hypersensitive nerve endings)
      for (let i = 0; i < 5; i++) {
        const px = 40 + i * 80, py = 60 + Math.sin((40 + i * 80) / 19 * 1.2) * 26;
        const gr = g.createRadialGradient(px, py, 2, px, py, 22);
        gr.addColorStop(0, `rgba(255,220,80,${0.4 + 0.6 * pulse})`);
        gr.addColorStop(1, "rgba(255,220,80,0)");
        g.fillStyle = gr; g.beginPath(); g.arc(px, py, 22, 0, Math.PI * 2); g.fill();
        g.fillStyle = "#ffd82a"; g.beginPath(); g.arc(px, py, 8, 0, Math.PI * 2); g.fill();
        g.strokeStyle = "#241726"; g.lineWidth = 2; g.beginPath(); g.arc(px, py, 8, 0, Math.PI * 2); g.stroke();
      }
      g.restore();
    },
    x, y, z, w, h: w * 0.3, soft: true,
  });
};
/** a red prostaglandin siren (S6): dome + flashing glow. The factory sirens
 *  are 3D (buildRandom.ts); these Fx sirens live where no 3D siren stands
 *  (around MARCUS's stubbed toe). */
const sirenFx = (f: number, out: Stage, x: number, y: number, z: number) => {
  const flash = sirenAt(f);
  out.fx.push({
    key: `siren|${Math.round(flash * 6)}`, cw: 120, ch: 160,
    draw: (p) => {
      const g = p.g;
      g.save();
      if (flash > 0.05) {
        const gr = g.createRadialGradient(60, 70, 4, 60, 70, 58);
        gr.addColorStop(0, `rgba(255,60,40,${0.35 + 0.55 * flash})`);
        gr.addColorStop(1, "rgba(255,60,40,0)");
        g.fillStyle = gr; g.fillRect(0, 0, 120, 160);
      }
      // pole + red dome
      g.fillStyle = "#3a3a42"; g.fillRect(56, 120, 8, 40);
      g.fillStyle = flash > 0.5 ? "#ff3a2a" : "#c0353a";
      g.beginPath(); g.arc(60, 105, 34, Math.PI, 0); g.fill();
      g.fillRect(26, 105, 68, 16);
      g.strokeStyle = "#241726"; g.lineWidth = 3;
      g.beginPath(); g.arc(60, 105, 34, Math.PI, 0); g.stroke();
      g.strokeRect(26, 105, 68, 16);
      g.restore();
    },
    x, y, z, w: 0.22, h: 0.29, soft: false,
  });
};
/** glow halo over a 3D factory siren (S7): the 3D dome is already there —
 *  this card only adds the FLASH (transparent, so it never doubles the dome). */
const sirenGlowFx = (f: number, out: Stage, x: number, y: number, z: number) => {
  const flash = sirenAt(f);
  if (flash <= 0.05) return;
  out.fx.push({
    key: `sirenglow|${Math.round(flash * 6)}`, cw: 120, ch: 120,
    draw: (p) => {
      const g = p.g;
      g.save();
      const gr = g.createRadialGradient(60, 60, 2, 60, 60, 58);
      gr.addColorStop(0, `rgba(255,60,40,${0.35 + 0.55 * flash})`);
      gr.addColorStop(1, "rgba(255,60,40,0)");
      g.fillStyle = gr; g.fillRect(0, 0, 120, 120);
      g.restore();
    },
    x, y, z, w: 0.3, h: 0.3, soft: true,
  });
};
/** one COX gear (S7/S9/S12): toothed wheel drawn on canvas, rotated by
 *  coxAngle(f, k) — the rotation IS the machine working. mode "broken"
 *  (S9 left, aspirin): 3 teeth missing + crack + wobble from coxAngle. */
const gearFx = (f: number, out: Stage, x: number, y: number, z: number, k: number, w: number) => {
  const ang = coxAngle(f, k);
  const broken = f >= 1136 && f < 1302 && k === 0;
  const q = Math.round((ang * 180) / Math.PI / 12);
  out.fx.push({
    key: `gear|${k}|${broken ? "broken" : "ok"}|${q}`, cw: 300, ch: 300,
    draw: (p) => {
      const g = p.g;
      g.save();
      g.translate(150, 150);
      g.rotate(ang);
      // teeth (12) — 3 missing when broken
      g.fillStyle = broken ? "#6a6a72" : "#8a9098";
      for (let i = 0; i < 12; i++) {
        if (broken && (i === 2 || i === 5 || i === 9)) continue; // shattered teeth
        g.save(); g.rotate((i / 12) * Math.PI * 2);
        g.fillRect(-14, -148, 28, 34);
        g.strokeStyle = "#241726"; g.lineWidth = 3; g.strokeRect(-14, -148, 28, 34);
        g.restore();
      }
      // wheel body + hub + spokes
      g.fillStyle = "#5a6a7a"; g.beginPath(); g.arc(0, 0, 122, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "#241726"; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 122, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = "#3a4a5a"; g.lineWidth = 10;
      for (let i = 0; i < 6; i++) {
        g.save(); g.rotate((i / 6) * Math.PI * 2);
        g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -105); g.stroke();
        g.restore();
      }
      g.fillStyle = "#c8a24a"; g.beginPath(); g.arc(0, 0, 34, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "#241726"; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 34, 0, Math.PI * 2); g.stroke();
      if (broken) {
        // crack across the wheel + debris
        g.strokeStyle = "#1a1a22"; g.lineWidth = 5;
        g.beginPath(); g.moveTo(-40, -90); g.lineTo(-10, -30); g.lineTo(-45, 20); g.lineTo(-5, 80); g.stroke();
        g.fillStyle = "#6a6a72";
        for (const [dx, dy, s2] of [[-120, 60, 10], [-100, 90, 7], [110, -70, 9]] as const) {
          g.save(); g.translate(dx, dy); g.rotate(0.5);
          g.fillRect(-s2 / 2, -s2 / 2, s2, s2);
          g.restore();
        }
      }
      g.restore();
    },
    x, y, z, w, h: w, soft: false,
  });
};
/** the big white ibuprofen pill jamming gear 1 (S7): slides in f900-950,
 *  then stays wedged between the gear teeth (the gear freezes — coxAngle). */
const jamPillFx = (f: number, out: Stage) => {
  if (f < 900) return;
  const k = f < 950 ? smooth((f - 900) / 50) : 1;
  // z 17.62 = just in front of the gear card (17.6) — QA STILLS v1: z 16.5
  // hid the pill behind the gear disc (only a white sliver showed).
  const x = 21.5 - 1.6 * k, y = 1.55, z = 17.62;
  out.fx.push({
    key: `jampill|${Math.round(k * 6)}`, cw: 220, ch: 120,
    draw: (p) => {
      const g = p.g;
      g.save();
      g.translate(110, 60); g.rotate(0.5); g.translate(-110, -60);
      drawCapsule(g, 110, 60, 180, 74);
      g.restore();
    },
    x, y, z, w: 0.6, h: 0.33, soft: false,
  });
};
/** S9 left: red-white aspirin capsule wedged in the BROKEN gear + debris. */
const aspirinPillFx = (f: number, out: Stage) => {
  void f;
  out.fx.push({
    key: "aspirinpill", cw: 220, ch: 120,
    draw: (p) => {
      const g = p.g;
      g.save();
      g.translate(110, 60); g.rotate(-0.4); g.translate(-110, -60);
      drawCapsule(g, 110, 60, 180, 74, "#d21f26", "#f4f1ea");
      g.restore();
    },
    x: 19.0, y: 1.5, z: 17.62, w: 0.55, h: 0.3, soft: false,
  });
};
/** S9 right: white ibuprofen capsule borrowing the off-switch — wedged until
 *  f1240, then slides off the gear and down to the belt (the gear restarts). */
const ibuPillFx = (f: number, out: Stage) => {
  const k = f < 1240 ? 0 : smooth((f - 1240) / 30);
  // z 17.62 on the gear, sliding to 18.9 (the belt) as it falls — QA STILLS v1:
  // z 16.5 hid the pill behind the gear disc; z never animated to the belt.
  const x = 22.4 + 0.7 * k, y = 1.55 - 0.9 * k, z = 17.62 + 1.28 * k;
  out.fx.push({
    key: `ibupill|${Math.round(k * 6)}`, cw: 220, ch: 120,
    draw: (p) => {
      const g = p.g;
      g.save();
      g.translate(110, 60); g.rotate(0.4 - k * 0.8); g.translate(-110, -60);
      drawCapsule(g, 110, 60, 180, 74);
      g.restore();
    },
    x, y, z, w: 0.55, h: 0.3, soft: false,
  });
};
/** the big glowing brain (S10, ref 06): pink-beige folded cerebrum +
 *  reddish cerebellum at the back-bottom + pale brainstem below; soft glow
 *  pulsing with brainPulseAt.
 *  v2 (PERBAIKAN v2): v1's card (w 2.4) sat behind a 1.7 m-away MARCUS who
 *  filled the frame — the brain never showed (only a pale crescent + a red
 *  blob). Now the card is 3.2 m wide (~70% of frame height at the S10
 *  camera), the cerebrum is a deeper PINK (v1's pale beige read as a smooth
 *  cream dome), and 8 sulci folds (was 5) make the gyri read in one still. */
const brainFx = (f: number, out: Stage) => {
  const glow = brainPulseAt(f);
  out.fx.push({
    key: `brain|${Math.round(glow * 6)}`, cw: 400, ch: 340,
    draw: (p) => {
      const g = p.g;
      g.save();
      if (glow > 0.03) {
        const gr = g.createRadialGradient(200, 160, 4, 200, 160, 190);
        gr.addColorStop(0, `rgba(255,180,160,${0.2 + 0.45 * glow})`);
        gr.addColorStop(1, "rgba(255,180,160,0)");
        g.fillStyle = gr; g.fillRect(0, 0, 400, 340);
      }
      // brainstem (pale, below) + cerebellum (reddish, back-bottom)
      g.fillStyle = "#e8d8c8";
      g.beginPath(); g.moveTo(255, 250); g.lineTo(285, 250); g.lineTo(280, 310); g.lineTo(250, 310); g.closePath(); g.fill();
      g.strokeStyle = "#241726"; g.lineWidth = 4; g.stroke();
      g.fillStyle = "#a85a4a";
      g.beginPath(); g.ellipse(150, 265, 62, 42, -0.3, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "#241726"; g.lineWidth = 4;
      g.beginPath(); g.ellipse(150, 265, 62, 42, -0.3, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = "#7a3a30"; g.lineWidth = 3;
      for (let i = 0; i < 4; i++) {
        g.beginPath(); g.moveTo(105, 250 + i * 10); g.quadraticCurveTo(150, 240 + i * 10, 195, 252 + i * 10); g.stroke();
      }
      // cerebrum (PINK, folded — gyri/sulci): deeper pink than v1's beige
      g.fillStyle = "#e89a88";
      g.beginPath();
      g.moveTo(80, 240);
      g.bezierCurveTo(50, 140, 110, 50, 200, 45);
      g.bezierCurveTo(300, 40, 350, 120, 330, 200);
      g.bezierCurveTo(318, 245, 260, 258, 210, 255);
      g.bezierCurveTo(150, 252, 95, 252, 80, 240);
      g.closePath(); g.fill();
      g.strokeStyle = "#241726"; g.lineWidth = 5; g.stroke();
      // sulci (dark folds) — 8 curves so the gyri read at a glance
      g.strokeStyle = "#8a3a2a"; g.lineWidth = 4; g.lineCap = "round";
      g.beginPath(); g.moveTo(130, 90); g.quadraticCurveTo(180, 110, 170, 160); g.stroke();
      g.beginPath(); g.moveTo(220, 70); g.quadraticCurveTo(260, 100, 240, 150); g.stroke();
      g.beginPath(); g.moveTo(110, 150); g.quadraticCurveTo(150, 180, 140, 220); g.stroke();
      g.beginPath(); g.moveTo(260, 170); g.quadraticCurveTo(290, 200, 270, 230); g.stroke();
      g.beginPath(); g.moveTo(180, 200); g.quadraticCurveTo(210, 220, 200, 245); g.stroke();
      g.beginPath(); g.moveTo(150, 60); g.quadraticCurveTo(190, 80, 185, 120); g.stroke();
      g.beginPath(); g.moveTo(280, 100); g.quadraticCurveTo(310, 130, 295, 175); g.stroke();
      g.beginPath(); g.moveTo(95, 110); g.quadraticCurveTo(120, 140, 115, 180); g.stroke();
      // soft pink highlight on the upper gyri (light from above)
      g.fillStyle = "rgba(255,200,180,0.5)";
      g.beginPath(); g.ellipse(200, 75, 70, 22, -0.15, 0, Math.PI * 2); g.fill();
      g.restore();
    },
    x: -20, y: 1.8, z: 1.0, w: 2.4, h: 2.04, soft: false, // v2r2: was w 3.2 (145% of the S10 frame) — now 82% of frame so the brain + orbit pill + "?"s all fit, and the pedestal top meets the card's bottom edge; v2r3: w 1.9 (S10 camera pulled back in to dist 4.5, see story.ts); S10-fix r2: w 2.4 — r1 (w 1.9) read but only ~40% of frame height; w 2.4 ≈ 49% height, drawn cerebrum ~76% of frame width, still inside the frame
  });
};
/** floating question marks (S10): 3 big "?" around the brain — the 70-year
 *  mystery as SYMBOLS (not captions). They bob gently.
 *  v2 (PERBAIKAN v2): v1's side "?"s sat at x -21.9/-18.1 (±1.9 m off-axis =
 *  ~23°, OUTSIDE the 9:16 frame) and at z 0.6-0.8 (BEHIND the brain card),
 *  so only the top one ever showed. Now all three sit within ±1.1 m of the
 *  axis and at z 1.3 (IN FRONT of the brain card), above the brain's top. */
const questionFx = (f: number, out: Stage) => {
  const bob = Math.sin(f * 0.08) * 0.05;
  const spots: [number, number, number][] = [
    [-20.8, 3.15 + bob, 1.3], [-19.2, 3.25 - bob, 1.3], [-20, 3.45 + bob, 1.3],
  ];
  spots.forEach(([x, y, z], i) => {
    out.fx.push({
      key: `qmark|${i}`, cw: 120, ch: 160,
      draw: (p) => {
        const g = p.g;
        g.save();
        g.fillStyle = "#ffd82a";
        g.font = "bold 120px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
        g.lineWidth = 8; g.strokeStyle = "#241726";
        g.strokeText("?", 60, 70); g.fillText("?", 60, 70);
        g.restore();
      },
      x, y, z, w: 0.4, h: 0.53, soft: false,
    });
  });
};
/** the paracetamol pill orbiting the brain (S10): one slow orbit (orbitAt).
 *  v2 (PERBAIKAN v2): v1's pill (w 0.35) hid behind the brain card for half
 *  its orbit and read as a red dot. Now w 0.7 (clearly a pill, not a dot).
 *  v2r2: v2's orbit (x radius 2.0, z radius 1.4) put the pill at x -21.97 at
 *  f1380 — outside the 9:16 frame, so it never showed. Now rx 1.2 / rz 0.85
 *  (inside the pulled-back frame) and orbitAt's phase puts the pill at the
 *  FRONT of its orbit, centred, at f1380. */
const orbitPillFx = (f: number, out: Stage) => {
  const a = orbitAt(f);
  const x = -20 + 0.9 * Math.cos(a), y = 2.1 + 0.35 * Math.sin(2 * a), z = 1.0 + 0.85 * Math.sin(a); // S10-fix r5: rx 1.2→0.9 — r3/r4 showed the pill HALF-CUT by the frame edges at the orbit's side extremes (frame half-width ≈ 1.1 m at the pill's depth); rx 0.9 keeps it fully inside at every front-side angle
  out.fx.push({
    key: "orbitpill", cw: 140, ch: 140,
    draw: (p) => {
      const g = p.g;
      g.save();
      drawRoundPill(g, 70, 70, 52);
      g.restore();
    },
    x, y, z, w: 0.45, h: 0.45, soft: false, // S10-fix r2: was w 0.7 — r1 read as a giant white BALL covering the brain's top centre; 0.45 ≈ 10% of frame height, clearly a scored tablet orbiting, not a moon
  });
};
/** the opioid socket (S11, one card): spine column + glowing endorphin
 *  socket + the dark opioid key sliding in + the yellow signal line dimming
 *  (signalAt) — the metaphor must READ, not just be said.
 *  v2 (PERBAIKAN v2): v1's spine was a FLAT WHITE PLATE (read as a radiator)
 *  and the socket a FILLED BLUE DISC with a dark pupil (read as an EYEBALL),
 *  and the 2.2 m card overflowed the 1.23 m frame so the key was a sliver at
 *  the right edge. Now: the card is 1.9 m wide (fits the pulled-back S11
 *  frame), the spine is a CURVED column of ROUND stacked vertebrae
 *  (white-blue discs, not a plate), the socket is a GLOWING RING with a
 *  KEYHOLE (no filled disc — the pink brain shows through it, so it reads as
 *  a socket ON the brain surface, not an eye), and the dark key slides in
 *  from the right, its tip reaching the keyhole. The brain (brainFx) fills the
 *  background behind this card (stage case 11).
 *  v2r2: v2's thin BLUE ring + dark key centred ON it read as an eyeball.
 *  Now the ring is thick AMBER, the keyhole bigger, and the key enters from
 *  the right with a bow at its tail — a KEY in a socket, not a pupil. */
const socketFx = (f: number, out: Stage) => {
  const sig = signalAt(f);
  const keyK = f < 1480 ? 0 : f < 1520 ? smooth((f - 1480) / 40) : 1;
  out.fx.push({
    key: `socket|${Math.round(sig * 6)}|${Math.round(keyK * 6)}`, cw: 400, ch: 340,
    draw: (p) => {
      const g = p.g;
      g.save();
      // spine column: a CURVED stack of ROUND vertebrae (white-blue discs)
      // on the left — the spinal cord runs behind them
      g.strokeStyle = "#7a8aa0"; g.lineWidth = 5; g.lineCap = "round";
      g.beginPath();
      for (let i = 0; i <= 10; i++) {
        const vy = 30 + i * 28, vx = 80 + 8 * Math.sin(i * 0.8);
        if (i === 0) g.moveTo(vx, vy); else g.lineTo(vx, vy);
      }
      g.stroke();
      for (let i = 0; i < 6; i++) {
        const vy = 40 + i * 48, vx = 80 + 8 * Math.sin(i * 0.8 + 0.4);
        g.fillStyle = i % 2 ? "#b8c8d8" : "#e8f0f8";
        g.beginPath(); g.ellipse(vx, vy, 24, 20, 0, 0, Math.PI * 2); g.fill();
        g.strokeStyle = "#241726"; g.lineWidth = 3;
        g.beginPath(); g.ellipse(vx, vy, 24, 20, 0, 0, Math.PI * 2); g.stroke();
        // vertebra centre dot (the disc's nucleus)
        g.fillStyle = "#8aa0b8";
        g.beginPath(); g.arc(vx, vy, 6, 0, Math.PI * 2); g.fill();
      }
      // signal line (yellow) from the spine to the socket — dims as the key enters
      g.strokeStyle = `rgba(255,220,80,${0.3 + 0.7 * sig})`; g.lineWidth = 9; g.lineCap = "round";
      g.beginPath(); g.moveTo(108, 170); g.lineTo(248, 170); g.stroke();
      g.strokeStyle = "#241726"; g.lineWidth = 2;
      g.beginPath(); g.moveTo(108, 170); g.lineTo(248, 170); g.stroke();
      // signal pulses travelling along the line (fade with the signal)
      for (let i = 0; i < 3; i++) {
        const px = 130 + i * 55;
        g.fillStyle = `rgba(255,220,80,${0.25 + 0.75 * sig})`;
        g.beginPath(); g.arc(px, 170, 7, 0, Math.PI * 2); g.fill();
      }
      // the endorphin socket: a GLOWING RING with a KEYHOLE — NOT a filled
      // disc, so the pink brain behind shows through and it reads as a socket
      // ON the brain surface, never as an eyeball
      const gr = g.createRadialGradient(280, 170, 4, 280, 170, 85);
      gr.addColorStop(0, `rgba(245,185,66,${0.35 + 0.6 * sig})`);
      gr.addColorStop(1, "rgba(245,185,66,0)");
      g.fillStyle = gr; g.fillRect(185, 75, 190, 190);
      g.strokeStyle = "#f5b942"; g.lineWidth = 14;
      g.beginPath(); g.arc(280, 170, 42, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = "#ffe08a"; g.lineWidth = 3;
      g.beginPath(); g.arc(280, 170, 33, 0, Math.PI * 2); g.stroke();
      // keyhole: dark round hole + slot below it
      g.fillStyle = "#0a1a30";
      g.beginPath(); g.arc(280, 160, 18, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.moveTo(270, 168); g.lineTo(290, 168); g.lineTo(280, 198); g.closePath(); g.fill();
      // the opioid key (dark capsule) sliding into the socket — its TIP
      // reaches the keyhole, its body + bow stay to the right of the ring
      const kx = 410 - 90 * keyK;
      g.save();
      g.translate(kx, 170); g.rotate(-0.3 * (1 - keyK)); g.translate(-kx, -170);
      drawCapsule(g, kx, 170, 110, 44, "#3a3a48", "#1a1a22");
      // key bow (a ring at the key's tail — reads as a KEY, not a pupil)
      g.fillStyle = "#3a3a48";
      g.beginPath(); g.arc(kx + 62, 170, 14, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "#1a1a22"; g.lineWidth = 3;
      g.beginPath(); g.arc(kx + 62, 170, 14, 0, Math.PI * 2); g.stroke();
      g.fillStyle = "#0a1a30";
      g.beginPath(); g.arc(kx + 62, 170, 5, 0, Math.PI * 2); g.fill();
      g.restore();
      // "hush" waves when the signal dims
      if (sig < 0.6) {
        g.strokeStyle = `rgba(245,185,66,${0.8 - sig})`; g.lineWidth = 4;
        for (let i = 0; i < 3; i++) {
          g.beginPath(); g.arc(280, 170, 56 + i * 14, -0.6, 0.6); g.stroke();
        }
      }
      g.restore();
    },
    x: -20, y: 1.7, z: 1.25, w: 1.9, h: 1.6, soft: false,
  });
};
/** the golden mucus shield (S12): a gold layer on the stomach wall that
 *  THINS visibly (shieldAt: 1.0 → 0.45) while the narration says so.
 *  v2 (PERBAIKAN v2): v1's band was 60+180*th px tall on a 2.6 m card — a
 *  huge plain gold DOME filling the frame (plus the 3D gold disc behind it,
 *  removed in buildRandom.ts). Now the band is thinner (30+100*th px on a
 *  2.2 m card), with WAVY top/bottom edges + mucus DRIPS so it reads as a
 *  gold LAYER on the pink wall, and it visibly thins as shieldAt falls. */
const shieldFx = (f: number, out: Stage) => {
  const th = shieldAt(f);
  out.fx.push({
    key: `shield|${Math.round(th * 10)}`, cw: 400, ch: 300,
    draw: (p) => {
      const g = p.g;
      g.save();
      // gold shield: a thin mucus layer with wavy edges + drips
      const h = 30 + 100 * th;
      const top = (y: number) => 150 - h / 2 + 8 * Math.sin((y / 400) * Math.PI * 4);
      const bot = (y: number) => 150 + h / 2 + 8 * Math.sin((y / 400) * Math.PI * 4 + 1.2);
      const gr = g.createLinearGradient(0, 150 - h / 2, 0, 150 + h / 2);
      gr.addColorStop(0, "rgba(232,196,90,0.95)");
      gr.addColorStop(0.5, "rgba(255,220,130,0.9)");
      gr.addColorStop(1, "rgba(200,154,26,0.95)");
      g.fillStyle = gr;
      g.beginPath();
      g.moveTo(20, top(20));
      for (let xx = 20; xx <= 380; xx += 20) g.lineTo(xx, top(xx));
      g.lineTo(380, bot(380));
      for (let xx = 380; xx >= 20; xx -= 20) g.lineTo(xx, bot(xx));
      g.closePath(); g.fill();
      g.strokeStyle = "#8a6a10"; g.lineWidth = 4; g.stroke();
      // shine along the top edge
      g.fillStyle = "rgba(255,255,255,0.5)";
      g.fillRect(40, 150 - h / 2 + 6, 320, 8);
      // mucus drips hanging from the bottom edge
      g.fillStyle = "rgba(232,196,90,0.95)";
      for (const [dx, dl] of [[90, 22], [200, 30], [310, 20]] as const) {
        g.beginPath();
        g.moveTo(dx - 8, bot(dx)); g.lineTo(dx + 8, bot(dx));
        g.lineTo(dx + 5, bot(dx) + dl); g.quadraticCurveTo(dx, bot(dx) + dl + 8, dx - 5, bot(dx) + dl);
        g.closePath(); g.fill();
      }
      // thin cracks when thin
      if (th < 0.7) {
        g.strokeStyle = "#7a5a10"; g.lineWidth = 3;
        g.beginPath(); g.moveTo(120, 150 - h / 2); g.lineTo(140, 150 + h / 2); g.stroke();
        g.beginPath(); g.moveTo(280, 150 - h / 2); g.lineTo(260, 150 + h / 2); g.stroke();
      }
      g.restore();
    },
    x: 20, y: 1.4, z: 0.95, w: 2.2, h: 1.65, soft: false,
  });
};
/** dissolving pill + bubbles (S12): the pill melts in the stomach, bubbles rise.
 *  v2 (PERBAIKAN v2): v1's card sat at (20.6, 0.7, 2.2) — its right half fell
 *  outside the frame, so the pill read as a small ellipse cut off at the
 *  right edge. Now the card is CENTRED (20, 0.8, 2.0) and the pill is drawn
 *  bigger (170x68), so it dissolves in the middle of the frame with bubbles
 *  rising around it.
 *  v2r2: v2's pill still read as a small FAINT oval (alpha 1-0.6k = 0.71 at
 *  f1670, only 22% of frame width, low at 58% height). Now the card is
 *  bigger (w 1.2) + centred higher (y 0.95, z 1.8), the pill drawn 200x76
 *  (36% of frame width), fading slower (alpha 1-0.35k) so it stays solid
 *  while it shrinks, and 10 bubbles instead of 7. */
const dissolveFx = (f: number, out: Stage) => {
  const k = f < 1594 ? 0 : smooth((f - 1594) / 151); // pill shrinks as it dissolves
  out.fx.push({
    key: `dissolve|${Math.round(k * 6)}`, cw: 300, ch: 240,
    draw: (p) => {
      const g = p.g;
      g.save();
      // bubbles rising
      for (let i = 0; i < 10; i++) {
        const bx = 30 + i * 27, by = 200 - ((f * 2 + i * 40) % 160);
        g.fillStyle = "rgba(255,240,220,0.65)";
        g.beginPath(); g.arc(bx, by, 7 + (i % 3) * 3, 0, Math.PI * 2); g.fill();
        g.strokeStyle = "rgba(255,255,255,0.9)"; g.lineWidth = 2;
        g.beginPath(); g.arc(bx, by, 7 + (i % 3) * 3, 0, Math.PI * 2); g.stroke();
      }
      // the pill, shrinking + fading as it dissolves
      g.globalAlpha = 1 - 0.35 * k;
      drawCapsule(g, 150, 180, 200 * (1 - 0.3 * k), 76 * (1 - 0.3 * k));
      g.restore();
    },
    x: 20, y: 0.95, z: 1.8, w: 1.2, h: 0.9, soft: true,
  });
};
/** the small alarm bell (S13): rings (wobbles) until the record scratch at
 *  f1781, then stands still — the alarm stops. On the coffee table. */
const bellFx = (f: number, out: Stage) => {
  const ring = bellAt(f);
  out.fx.push({
    key: `bell|${Math.round(ring * 6)}`, cw: 160, ch: 160,
    draw: (p) => {
      const g = p.g;
      g.save();
      g.translate(80, 80); g.rotate(ring * 0.25 * Math.sin(f * 0.9)); g.translate(-80, -80);
      g.fillStyle = "#e8c45a";
      g.beginPath();
      g.moveTo(80, 30);
      g.bezierCurveTo(120, 32, 128, 80, 132, 110);
      g.lineTo(28, 110);
      g.bezierCurveTo(32, 80, 40, 32, 80, 30);
      g.closePath(); g.fill();
      g.strokeStyle = "#241726"; g.lineWidth = 4; g.stroke();
      g.fillStyle = "#c89a1a"; g.beginPath(); g.arc(80, 118, 10, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#8a6a10"; g.fillRect(74, 18, 12, 14);
      if (ring > 0.3) {
        g.strokeStyle = `rgba(255,220,80,${ring})`; g.lineWidth = 3;
        for (const s2 of [-1, 1]) {
          g.beginPath(); g.arc(80, 80, 56, s2 > 0 ? -0.5 : Math.PI - 0.5, s2 > 0 ? 0.5 : Math.PI + 0.5); g.stroke();
        }
      }
      g.restore();
    },
    x: 0.6, y: 0.95, z: 0.5, w: 0.3, h: 0.3, soft: false,
  });
};
/** the bandaged toe (S13 foreground): MARCUS's big toe wrapped in white
 *  bandage — the injury is still there. */
const bandageToeFx = (f: number, out: Stage) => {
  void f;
  out.fx.push({
    key: "bandagetoe", cw: 360, ch: 220,
    draw: (p) => {
      const g = p.g;
      g.save();
      // foot
      g.fillStyle = "#f5c9a0";
      g.beginPath();
      g.moveTo(20, 120);
      g.bezierCurveTo(100, 80, 220, 80, 300, 100);
      g.bezierCurveTo(330, 108, 330, 150, 300, 160);
      g.bezierCurveTo(220, 180, 100, 180, 30, 160);
      g.closePath(); g.fill();
      g.strokeStyle = "#241726"; g.lineWidth = 4; g.stroke();
      // 4 plain toes + the big toe BANDAGED
      for (let i = 0; i < 4; i++) {
        const ty = 96 + i * 16;
        g.fillStyle = "#f5c9a0";
        g.beginPath(); g.ellipse(300, ty, 18, 10, 0, 0, Math.PI * 2); g.fill();
        g.strokeStyle = "#241726"; g.lineWidth = 3;
        g.beginPath(); g.ellipse(300, ty, 18, 10, 0, 0, Math.PI * 2); g.stroke();
      }
      // bandaged big toe (white wrap + cross folds)
      g.fillStyle = "#f4f1ea";
      g.beginPath(); g.ellipse(310, 88, 26, 20, -0.2, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "#241726"; g.lineWidth = 3;
      g.beginPath(); g.ellipse(310, 88, 26, 20, -0.2, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = "#b8b0a0"; g.lineWidth = 2;
      g.beginPath(); g.moveTo(288, 78); g.lineTo(332, 98); g.stroke();
      g.beginPath(); g.moveTo(288, 98); g.lineTo(332, 78); g.stroke();
      g.restore();
    },
    x: 0.5, y: 0.25, z: 3.4, w: 0.7, h: 0.43, soft: false,
  });
};
/** the big volume knob (S14): a dial on the coffee table that turns DOWN
 *  (knobAt) in sync with "turned down the volume". */
const knobFx = (f: number, out: Stage) => {
  const rot = knobAt(f);
  out.fx.push({
    key: `knob|${Math.round(rot * 10)}`, cw: 220, ch: 220,
    draw: (p) => {
      const g = p.g;
      g.save();
      // dial body + tick marks
      g.fillStyle = "#3a3f4a"; g.beginPath(); g.arc(110, 110, 96, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "#241726"; g.lineWidth = 5; g.beginPath(); g.arc(110, 110, 96, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = "#c8ccd2"; g.lineWidth = 4;
      for (let i = 0; i <= 10; i++) {
        const a = Math.PI * 0.75 + (i / 10) * Math.PI * 1.5;
        g.beginPath();
        g.moveTo(110 + Math.cos(a) * 78, 110 + Math.sin(a) * 78);
        g.lineTo(110 + Math.cos(a) * 90, 110 + Math.sin(a) * 90);
        g.stroke();
      }
      // pointer (rotates DOWN as the volume drops)
      g.save();
      g.translate(110, 110); g.rotate(-Math.PI * 0.75 + rot); g.translate(-110, -110);
      g.strokeStyle = "#ffd82a"; g.lineWidth = 10; g.lineCap = "round";
      g.beginPath(); g.moveTo(110, 110); g.lineTo(110, 34); g.stroke();
      g.restore();
      g.fillStyle = "#c8a24a"; g.beginPath(); g.arc(110, 110, 16, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "#241726"; g.lineWidth = 3; g.beginPath(); g.arc(110, 110, 16, 0, Math.PI * 2); g.stroke();
      g.restore();
    },
    x: 0.85, y: 1.05, z: 0.5, w: 0.55, h: 0.55, soft: false,
  });
};
/** the pill bottle in MARCUS's raised hand (S14): small amber bottle +
 *  white cap, at his raised-hand position (same spot as the S1 blister). */
const bottleFx = (f: number, out: Stage) => {
  void f;
  out.fx.push({
    key: "pillbottle", cw: 140, ch: 220,
    draw: (p) => {
      const g = p.g;
      g.save();
      // amber bottle + white cap + white label
      g.fillStyle = "#8a5a1a";
      g.beginPath(); g.moveTo(40, 70); g.lineTo(100, 70); g.lineTo(100, 200); g.lineTo(40, 200); g.closePath(); g.fill();
      g.beginPath(); g.ellipse(70, 200, 30, 10, 0, 0, Math.PI); g.fill();
      g.strokeStyle = "#241726"; g.lineWidth = 4; g.stroke();
      g.fillStyle = "#f4f1ea"; g.fillRect(52, 40, 36, 32);
      g.strokeStyle = "#241726"; g.lineWidth = 3; g.strokeRect(52, 40, 36, 32);
      g.fillStyle = "#f4f1ea"; g.fillRect(44, 100, 52, 70);
      g.strokeStyle = "#241726"; g.lineWidth = 3; g.strokeRect(44, 100, 52, 70);
      g.fillStyle = "#c0353a";
      g.beginPath(); g.arc(70, 118, 14, 0, Math.PI * 2); g.fill();
      g.restore();
    },
    x: 0.34, y: 1.42, z: 2.38, w: 0.22, h: 0.35, soft: false,
  });
};
/** crowd props: a coin cup for the pharmacy customer (held at the side). */
const crowdPropFx = (f: number, out: Stage, k: number, x: number, z: number, cheer: boolean) => {
  void f; void cheer;
  const kind = crowdCard(k);
  if (kind === "CUP") {
    out.fx.push({
      key: `crowd|cup|${k % 2}`, cw: 120, ch: 140,
      draw: (p) => {
        const g = p.g;
        g.save();
        g.fillStyle = "#c0353a";
        g.beginPath(); g.moveTo(25, 50); g.lineTo(95, 50); g.lineTo(88, 130); g.lineTo(32, 130); g.closePath(); g.fill();
        g.strokeStyle = "#241726"; g.lineWidth = 3; g.stroke();
        g.fillStyle = "#e8c45a";
        g.beginPath(); g.ellipse(60, 48, 22, 8, 0, 0, Math.PI * 2); g.fill();
        g.strokeStyle = "#8a6a10"; g.lineWidth = 2; g.stroke();
        g.restore();
      },
      x: x + 0.38, y: 0.95, z: z - 0.05, w: 0.24, h: 0.28, soft: false,
    });
  }
};

export const stage = (id: number, t: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  LNAME = lightAt(f);
  findSun(cam, SUN);
  const mk = marcusAt(f), am = amaraAt(f), st = stoneAt(f), hf = hoffmannAt(f);
  const marcusHere = marcusVisible(f), amaraHere = amaraVisible(f), stoneHere = stoneVisible(f);
  const hoffmannHere = hoffmannVisible(f);
  const crowd = (ks: number[], exprs: Expr[]) => {
    for (const k of ks) {
      const [x, z] = crowdAt_pos(k);
      crowdMember(cam, f, out, k, x, z, exprs[k % exprs.length]);
      crowdPropFx(f, out, k, x, z, false);
    }
  };
  switch (id) {
    case 1: { // HOOK: LOW CU — MARCUS BIG (60%+), head turned 3/4 so the face
      // still reads; his right arm is RAISED with a SINGLE white pill
      // (narasi "Your painkiller has no idea..." — the pill must read in the
      // first second). QA STILLS v2: the 0.3 m blister pack cannot fit at his
      // outstretched hand in 9:16 together with a 60%+ MARCUS, so the hook
      // uses one pill (the blister pack still appears on the coffee table, S2).
      // Camera is NE (az 135): the card billboards to face NE, so the raised
      // hand sits NW of him at (-0.20, 1.42, 2.22) — the pill is placed there.
      if (marcusHere) marcus(cam, t, f, out, f < 40 ? "neutral" : "grin", mk.x, mk.z, 2900, mk.y, { look: 0.85, raise: 1 });
      handPillFx(f, out, -0.11, 1.36, 2.34);
      break;
    }
    case 2: { // MEDIUM 3/4 — MARCUS on the sofa, BACK to camera (full back,
      // no dialog); swallowing the pill with a glass of water; blister pack
      // leaning on the coffee table; wall clock on the north wall (3D).
      if (marcusHere) marcus(cam, t, f, out, f < 170 ? "neutral" : "relief", mk.x, mk.z, 2900, mk.y, { look: 0 });
      glassFx(f, out);
      blisterFx(f, out, 0.15, 0.85, 0.35, 0.35);
      break;
    }
    case 3: { // WIDE — willow grove 1763: STONE writing his letter under the
      // big willow; pond + cottage + 6 willows + onlookers (MANY, whole).
      if (stoneHere) stone(cam, t, f, out, f < 300 ? "neutral" : "grin", st.x, st.z, 2960, st.y);
      crowd([0, 1], ["neutral", "grin", "neutral", "smile"]);
      break;
    }
    case 4: { // MEDIUM CU — hero aspirin bottle (label Fx on the 3D bottle);
      // cut at f430 to HOFFMANN at the bench, lifting the bottle.
      aspirinLabelFx(f, out);
      if (f >= 430 && hoffmannHere) hoffmann(cam, t, f, out, f < 470 ? "neutral" : "grin", hf.x, hf.z, 2970, hf.y);
      break;
    }
    case 5: { // TRACKING — white capsule drifting north through the red
      // bloodstream tunnel; red cells stream past (3D, parallax).
      pillFx(f, out);
      break;
    }
    case 6: { // MACRO CU — toe stubs the table leg (impact star), sirens
      // flash, nerves throb; cut at f760 to MARCUS seated, sirens at his foot.
      // v2 (PERBAIKAN v2): S6a — the toe card is raised (y 0.32) + 4 sirens
      // around it (MANY, flashing) + 2 nerves (above + below the foot); the
      // camera now stands off at dist 3.0 (story.ts), so the foot + leg +
      // sirens + nerves all read instead of the rug. S6b — NO toe card (the
      // Actor's own feet are the foot); 4 sirens + a wide nerve cluster on
      // the floor IN FRONT of the sofa (z 1.5-1.8), where MARCUS no longer
      // occludes them (v1's sirens at z 0.8-1.0 hid behind his body).
      if (f < 760) {
        toeFx(f, out);
        nerveFx(f, out, 0.15, 0.62, 0.85, 1.2);
        // v2r2: v2's 4 sirens sat at the frame's edges (x -0.55/0.85, outside
        // the 1.2 m frame, so only slivers showed) and the lower nerve hid
        // behind the rug horizon. Now 4 sirens in a row on the floor IN FRONT
        // of the foot (z 1.5, y 0.17 so their poles stand on the floor), and
        // only the upper nerve stays.
        // v2r3: v2r2's sirens (z 1.5) were HIDDEN BEHIND the sofa base (y 0.2-
        // 0.45, z 2.05-2.95) from the low S6a camera (y 0.95) — the sight line
        // to them crossed the base top at z 2.18. The camera is now raised
        // (story.ts S6a elev 22°) so it sees over the base to the floor.
        sirenFx(f, out, -0.2, 0.17, 1.5);
        sirenFx(f, out, 0.0, 0.17, 1.5);
        sirenFx(f, out, 0.2, 0.17, 1.5);
        sirenFx(f, out, 0.35, 0.17, 1.5);
      } else {
        if (marcusHere) marcus(cam, t, f, out, "shock", mk.x, mk.z, 2900, mk.y, { look: 0 });
        nerveFx(f, out, 0.1, 0.55, 1.6, 1.6);
        sirenFx(f, out, -0.8, 0.32, 1.6);
        sirenFx(f, out, -0.3, 0.35, 1.5);
        sirenFx(f, out, 0.3, 0.32, 1.7);
        sirenFx(f, out, 0.8, 0.35, 1.6);
      }
      break;
    }
    case 7: { // MEDIUM WIDE factory — 4 COX gears turning; the ibuprofen
      // pill slides in and JAMS gear 1 at f950 (gear freezes, sirens quiet).
      // gear cards at z 17.6 — IN FRONT of the machine front (top plate 17.55).
      // QA STILLS v1: z 16.62 put them BEHIND the gear backing discs (16.67),
      // so only the dark discs showed (south is +z toward the camera).
      gearFx(f, out, 17, 1.55, 17.6, 0, 0.95);
      gearFx(f, out, 19.5, 1.55, 17.6, 1, 0.95);
      gearFx(f, out, 22, 1.55, 17.6, 2, 0.95);
      gearFx(f, out, 24.5, 1.55, 17.6, 3, 0.95);
      jamPillFx(f, out);
      sirenGlowFx(f, out, 17.9, 0.85, 18.9);
      sirenGlowFx(f, out, 20.1, 0.85, 18.9);
      sirenGlowFx(f, out, 22.3, 0.85, 18.9);
      sirenGlowFx(f, out, 24.5, 0.85, 18.9);
      break;
    }
    case 8: { // MEDIUM pharmacy — DIALOG DR. AMARA (lip-sync 4.2 Hz),
      // behind the counter, gesturing at the shelves; MARCUS (back to
      // camera) in front of the counter; a customer waits behind him.
      // "neutral" = OPEN dot eyes — QA STILLS v1: "grin" = happy (closed) eyes,
      // so AMARA looked asleep while talking (lip-sync mouth was open).
      if (amaraHere) amara(cam, t, f, out, "neutral", am.x, am.z, 2950, am.y);
      if (marcusHere) marcus(cam, t, f, out, "neutral", mk.x, mk.z, 2900, mk.y, { look: 0 });
      crowd([2], ["neutral"]);
      break;
    }
    case 9: { // SPLIT — TWO machines: LEFT aspirin BREAKS the gear for good
      // (shattered teeth + debris, gear frozen); RIGHT ibuprofen borrows the
      // off-switch (gear stops, then turns again after f1240 as the pill
      // slides off to the belt).
      gearFx(f, out, 19.5, 1.55, 17.6, 0, 0.95);
      gearFx(f, out, 22, 1.55, 17.6, 2, 0.95);
      aspirinPillFx(f, out);
      ibuPillFx(f, out);
      break;
    }
    case 10: { // LOW ANGLE mind space — big glowing brain + 3 question
      // marks + paracetamol pill orbiting; MARCUS (back view) watching.
      // v2r2: v2's MARCUS (-19.35,1.8, scale 0.5) sat at the frame's bottom-
      // right corner, half cut off. Now (-19.6,1.5) scale 0.6 — ~30% of frame
      // height, inside the frame, still small against the brain.
      // FIX (7 Des, agen S10 lanjutan): brainFx/questionFx/orbitPillFx were
      // NEVER called here — defined but never pushed to out.fx, so world.ts
      // never rendered them in ANY frame of S10 (round-2 rewrite of this
      // case dropped the calls; round 1 had them and the brain read). All
      // three Fx vanishing at once while Actor MARCUS + 3D meshes rendered
      // is exactly this bug — NOT frustum, NOT the lab wall, NOT billboard
      // (the same brainFx renders fine in S11, case 11).
      brainFx(f, out);
      questionFx(f, out);
      orbitPillFx(f, out);
      if (marcusHere) marcus(cam, t, f, out, "neutral", -19.6, 1.5, 2900, 0, { look: 0 }, 0.55);
      break;
    }
    case 11: { // CLOSE-UP mind space — spine + glowing endorphin socket;
      // the dark opioid key slides in, the signal dims (signalAt).
      // v2 (PERBAIKAN v2): the big brain fills the background behind the
      // socket card, so the frame is no longer 70% empty dark void.
      brainFx(f, out);
      socketFx(f, out);
      break;
    }
    case 12: { // MEDIUM stomach — golden mucus shield THINNING (shieldAt),
      // small COX gears guarding the wall, pill dissolving + bubbles.
      // v2 (PERBAIKAN v2): gear cards enlarged (w 0.55) + lowered to y 1.05
      // to sit on the lowered machine discs (buildRandom.ts: bases now rest
      // on the pink floor disc at y 0.55).
      shieldFx(f, out);
      dissolveFx(f, out);
      // gear cards at z 1.47 — IN FRONT of the stomach-machine discs (front
      // face 1.45). QA STILLS v1: z 1.0 was the hidden north face (camera is
      // south, so the discs + cards must sit on the south face, z > 1.4).
      // v2r2: v2's side gears at x 18/22 sat outside the S12 frame — only the
      // middle gear showed. Now x 19.3/20.0/20.7 (all three fit), w 0.5.
      gearFx(f, out, 19.3, 1.05, 1.47, 10, 0.5);
      gearFx(f, out, 20, 1.05, 1.47, 11, 0.5);
      gearFx(f, out, 20.7, 1.05, 1.47, 12, 0.5);
      break;
    }
    case 13: { // MEDIUM 3/4 living room — LUCKILY/UNLUCKILY: MARCUS relieved
      // on the sofa, then the bandaged toe in the foreground; the little
      // alarm bell rings until the record scratch (f1781), then stands still.
      if (marcusHere) marcus(cam, t, f, out, f < 1793 ? "relief" : "nervous", mk.x, mk.z, 2900, mk.y, { look: 0, bow: 0.3 });
      bandageToeFx(f, out);
      bellFx(f, out);
      break;
    }
    case 14: { // FINALE medium CU — MARCUS head turned 3/4, smiling, pill
      // bottle in his raised hand; the big volume knob on the coffee table
      // turns DOWN in sync with "turned down the volume". CTA VOICE (no UI).
      if (marcusHere) marcus(cam, t, f, out, f < SUBSCRIBE ? "smile" : "grin", mk.x, mk.z, 2900, mk.y, { look: 0.85, raise: 1 });
      bottleFx(f, out);
      knobFx(f, out);
      break;
    }
    default: break;
  }
  return out;
};

export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
