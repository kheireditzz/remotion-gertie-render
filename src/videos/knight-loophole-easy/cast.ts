// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for Video 96.
// SIR ALDRED (fictional knight, Westminster 1511: red-gold tabard + steel
// armour + FROGMOUTH helm) + THE CHAMPION (blue-silver tabard, frogmouth
// helm) + SQUIRE TOM (brown tunic + saw) + HERALD (blue-gold robe + scroll +
// feather cap) + 3 JUDGES (robes) + QUEEN (pavilion) + a KID (goalpost
// analogy) + a CROWD of 12 spectators in the stands (whole people, flags +
// cheers) + two HORSES (3D in buildRandom.ts — the riders sit IN the saddle,
// yOff 0.95, feet at the stirrups).
// Fx cards: lance (whole / bent / stub), splinter burst, scoreboard (3 rows
// of broken-lance objects, no digits), herald scroll, prize jewel, hand saw
// + sawdust, mini goalpost + ball, splinter close-up (saw cut + hollow
// shaft), crowd flags. Cards live on the NOINK layer so the world ink pass
// never outlines their quads.
// DIALOG (Kondo 6 Des 2026 ~14:15 WIB): ALDRED + HERALD speak with their own
// voices (Magnus / Briggs); lip-sync 4.2 Hz via talkAt() — the mouth is OPEN
// only while that character talks, CLOSED otherwise (toon.ts talk opt).
// ALDRED's visor is UP (frogmouth_up) while he speaks in S6 so the talking
// mouth reads; DOWN (frogmouth) everywhere else.
// 2.98D v2 (Kondo 6 Des 2026 ~16:30 WIB, DISETUJUI): every character draw is
// wrapped in apply298 v2 (toon.ts, copied unchanged from Video 91/92) and the
// pool key carries `|298`.
// KUALITAS REFERENSI — VIDEO ES PUTER: characters are BIG in frame
// (medium/close-up dominant, 60-70% of frame height) — the cameras in story.ts
// sit close for that; the cast here keeps everyone whole and readable at
// those distances. Wajah besar, ekspresi JELAS (tegas/kaget/panik/senyum).
// SKILL stickman-aksi-benda: benda tidak pernah melayang tanpa tangan —
// titik kontak kelihatan; kursi selalu kelihatan saat ada yang duduk (QUEEN
// sits on a VISIBLE throne in the pavilion — 3D in buildRandom.ts, the sit
// pose in bodyFront matches its seat height). GAYA DUDUK v2 (Kondo 6 Des
// 2026 ~17:54 WIB): seated characters face BACKWARD (back to camera) —
// riders face the tilt, head turns 3/4 only where a face is needed (S1/S6).
// NUMBERS / LABELS IN FRAME ARE THE OBJECTS' OWN (story content, like Video
// 91's calendar numbers): the scoreboard rows count broken lances as OBJECTS
// (1 / 2 / 3 lance fragments, no digits). No other text on screen.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, bodyBack, townsfolk, fxShadow, fxContact, apply298,
  Outfit, Expr, FrontOpts, SideOpts, BackOpts, mix,
} from "./toon";
import {
  FPS, D0, SHOTS, smooth, clamp01, V3,
  HOOK_END, THIS_W, HIT_W, WEST_W, FAVOUR_W, PROBLEM_W, POINTS_W, RULES_W,
  ALL_W, STARED_W, BE_W, SQUIRE_W, IT_W, NEXT_W, POINT_W, PASS2_W, SOFTER_W,
  THREE_W, PRIZE_W, LUCKILY_W, PIECES_W, EVERY_W, SILENT_W, TRICK_W, STICK_W,
  TAKEN_W, TRICKS_W, NEXT2_W, SUBSCRIBE, SHARE_LAST, SHATTERED_W, EXPLODED_W,
  YEAR156, NAME_LIVES, TODAY, CTA, MALUKU, SPICE, THOMAS, SANIRI_DAY, NAME,
  MORNING, WALL, FALL_WORD, RESIDENT, MARTHA, DUTCH300, HABIS, WIPE, IMAGINE,
  ONE_FORT, THAT_IS, ARREST, BETRAYED_W, AGE34, IN_W, CLOCK_END, NO_W, ITSELF,
  NAME_W, CLIMBED, FIELD_PHONE, DATE_W, COUNT_W, TWO_MIN, ONE_W, FIVE_COUNT,
  TOOK_W, PHONE_RANG, MICHEL_TIM, TEST_OVER, THATS_W, AUG20_W, LOST_W, HALF_W,
  TEN_W, TEXAS_W, ROCKS_W, LIVES_W, DAY_LAST, HE_W, STOPPED, JAKE_W, ELEVEN_W,
  PLAYING_W, IN1895_W, SEEMED_W, DECIDES_W, THEATER_W, RIGGED_W, MILLION_W,
  ALMOST_W, DIFF_W, IN2009_W, KEPT_W, ONE_MORE_W, THE_ONE_W, FOREVER_W,
  WORST_W, HIGH_W, LOSING_W, COINS_W, LENA_W, WINNING_W, KEEPS_W, PLAYING2_W,
  ALDRED_HOME, CHAMP_HOME, HERALD_HOME, SCORE_POS, QUEEN_HOME, WORKSHOP_POS,
  SQUIRE_HOME, JUDGE_POS, GOAL_POS, CASTLE_POS, TILT_X0, TILT_X1, CAMP,
  TABLE_POS, CHAIR_POS, TENT_POS, CALENDAR_POS, SURFACE, TEXAS, MOUTH,
  SIFFRE_HOME, TIM_HOME, JAKE_HOME, MACHINE_POS, STOOL_POS, FEY_HOME, BELL_POS,
  CLARK_HOME, MRI_POS, MONITOR_POS, SKINNER_HOME, SKINNER_BOX, STRIP_POS,
  SCALE_POS, VAULT_POS, LENA_POS,
  aldredAt, champAt, heraldAt, squireAt, judgeAt, queenAt, kidAt,
  aldredVisible, champVisible, heraldVisible, squireVisible, judgeVisible,
  queenVisible, kidVisible,
  jakeAt, lenaAt, feyAt, clarkAt, skinnerAt,
  jakeVisible, lenaVisible, feyVisible, clarkVisible, skinnerVisible,
  siffreAt, timAt, siffreVisible, timVisible, nelsonAt, auditorAt, leoAt,
  alexAt, travelerAt, novaAt, novaVisible, repAt, copyAt, walkerAt,
  walkerPhase, pattAt, pattPhase, hammerK, STRIKE_FRAMES, SMITH_X, SMITH_Z,
  ANVIL_X, ANVIL_Z,
  lanceBreak1At, lanceBreak2At, burstAt, horseBobAt, gallopPhase, bounceAt,
  sawAt, sawdustAt, heraldRaiseAt, victoryAt, knockAt, goalSlideAt, flagAt,
  talkAt, aldredTalking, heraldTalking, fadeAt, rainAt, fireAt, scanAt,
  scanOn, vanishAt, matU, wipeLy, neuronFadeAt, oxygenAt, memoryAt, flowAt,
  sliceAt, BURST_FRAMES, helmetAt, copyWakeAt, reelOff, chipAt, bellAt,
  leverAt, peckAt, monitorAt, needleAt, brainGlowAt, coinRainAt, neonAt,
  flashAt, flashU, fogAt, gateOpenAt, flagDropAt, emberAt, islandAt,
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
/** SIR ALDRED (fictional knight, Westminster 1511): RED-GOLD tabard over
 *  steel armour + FROGMOUTH helm (toon.ts "frogmouth" — steel bucket + eye
 *  slit + beak lip + rivets; ref frogmouth-helm.jpg). */
const ALDRED_O: Outfit = { jacket: "#a01f24", pants: "#5a5f66", boots: "#2a2018", hat: "frogmouth", hair: "#2a1a10", skin: "#f5c9a0", buttons: "#e8c45a" };
/** ALDRED with the visor UP (S6 dialog): steel dome on top only, face
 *  visible so the talking mouth reads (toon.ts "frogmouth_up"). */
const ALDRED_UP_O: Outfit = { jacket: "#a01f24", pants: "#5a5f66", boots: "#2a2018", hat: "frogmouth_up", hair: "#2a1a10", skin: "#f5c9a0", buttons: "#e8c45a" };
/** THE CHAMPION: BLUE-SILVER tabard + frogmouth helm. */
const CHAMP_O: Outfit = { jacket: "#1f3a8a", pants: "#5a5f66", boots: "#2a2018", hat: "frogmouth", hair: "#2a1a10", skin: "#ecd0b6", buttons: "#c8c8c8" };
/** SQUIRE TOM: brown work tunic + hair, no helm — he does the sawing. */
const SQUIRE_O: Outfit = { jacket: "#4a3a28", pants: "#3a2a1a", boots: "#2a2018", hat: "hair", hair: "#5a3b2a", skin: "#f5c9a0" };
/** HERALD: BLUE-GOLD robe + feather cap (toon.ts "herald") + scroll. */
const HERALD_O: Outfit = { jacket: "#1f3a8a", pants: "#1f3a8a", boots: "#2a2018", hat: "herald", hair: "#8a8a8a", skin: "#f5c9a0", buttons: "#e8c45a" };
/** JUDGE (x3): dark purple robe + grey hair. */
const JUDGE_O: Outfit = { jacket: "#3a2a4a", pants: "#2a2030", boots: "#2a2018", hat: "hair", hair: "#d8d8d8", skin: "#ecd0b6" };
/** QUEEN (pavilion): purple gown + blonde hair. */
const QUEEN_O: Outfit = { jacket: "#7b2a6e", pants: "#7b2a6e", boots: "#5a3b2a", hat: "hair", hair: "#e8c45a", skin: "#f5c9a0", buttons: "#e8c45a" };
/** KID (goalpost analogy): green tunic, small scale (0.72 in stage). */
const KID_O: Outfit = { jacket: "#2a7a4b", pants: "#3b5b9a", boots: "#2a2018", hat: "hair", hair: "#2a1a10", skin: "#f5c9a0" };

const SWAPS_ALDRED = [HOOK_END / FPS, SQUIRE_W / FPS, IT_W / FPS, NEXT_W / FPS, POINT_W / FPS, PASS2_W / FPS, SOFTER_W / FPS, PRIZE_W / FPS, LUCKILY_W / FPS, PIECES_W / FPS, EVERY_W / FPS, SILENT_W / FPS, TRICK_W / FPS, STICK_W / FPS, TAKEN_W / FPS, TRICKS_W / FPS, NEXT2_W / FPS, SUBSCRIBE / FPS];
const SWAPS_HERALD = [THREE_W / FPS, PRIZE_W / FPS];
const SWAPS_SQUIRE = [STARED_W / FPS, SQUIRE_W / FPS];
const SWAPS_CHAMP: number[] = [];
const SWAPS_JUDGE = [LUCKILY_W / FPS, EVERY_W / FPS];
const SWAPS_QUEEN: number[] = [];
const SWAPS_KID: number[] = [];

/** SIR ALDRED. Mounted (yOff 0.95, butt in the saddle) or on foot (yOff 0).
 *  `bo` given = BACK view (rider faces the tilt, head turns 3/4 where a
 *  face is needed — S1 hook look 0.85, S6 dialog is FRONT with the visor UP).
 *  `side` = profile (gallop passes S7, charge S3). `talk` = quantized
 *  lip-sync amount (0 = mouth closed). */
const aldred = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, z: number, i = 2900, side = false, yOff = 0, mirror = false, bo?: Partial<BackOpts>) => {
  const talking = aldredTalking(f);
  const talk = talking ? talkQ(f) : 0;
  const o = talking ? ALDRED_UP_O : ALDRED_O;
  const okey = talking ? "aldred_up" : "aldred";
  const fo: FrontOpts = { mode: "stand", expr, blink: lidAt(t, i, SWAPS_ALDRED), phase: fq(f) / 66.7 + 1.11, talk };
  const so: SideOpts = { mode: "stand", phase: fq(f) / 33.3, stride: 0.9, talk };
  const bOpts: BackOpts = { mode: "stand", expr, blink: lidAt(t, i, SWAPS_ALDRED), phase: fq(f) / 66.7 + 1.11, talk, ...bo };
  out.places.push(person(cam, { i, o, okey }, x, yOff, z, { side, mirror, back: bo !== undefined }, fo, so, bOpts));
  blob(out, x, yOff, z);
};
/** THE CHAMPION. Mounted, back or profile — he never speaks. */
const champ = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, z: number, i = 2910, side = false, yOff = 0, mirror = false, bo?: Partial<BackOpts>) => {
  const fo: FrontOpts = { mode: "stand", expr, blink: lidAt(t, i, SWAPS_CHAMP), phase: fq(f) / 66.7 + 2.22, talk: 0 };
  const so: SideOpts = { mode: "stand", phase: fq(f) / 33.3, stride: 0.9, talk: 0 };
  const bOpts: BackOpts = { mode: "stand", expr, blink: lidAt(t, i, SWAPS_CHAMP), phase: fq(f) / 66.7 + 2.22, talk: 0, ...bo };
  out.places.push(person(cam, { i, o: CHAMP_O, okey: "champ" }, x, yOff, z, { side, mirror, back: bo !== undefined }, fo, so, bOpts));
  blob(out, x, yOff, z);
};
/** SQUIRE TOM, front-facing, at the workshop bench. */
const squire = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, z: number, i = 2920, yOff = 0) => {
  const fo: FrontOpts = { mode: "stand", expr, blink: lidAt(t, i, SWAPS_SQUIRE), phase: fq(f) / 66.7 + 3.33, talk: 0 };
  const so: SideOpts = { mode: "stand", talk: 0 };
  out.places.push(person(cam, { i, o: SQUIRE_O, okey: "squire" }, x, yOff, z, { side: false, mirror: false }, fo, so));
  blob(out, x, yOff, z);
};
/** HERALD, front-facing at the podium. `talk` = quantized lip-sync; the
 *  scroll arm rises with heraldRaiseAt (wave). */
const herald = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, z: number, i = 2930, yOff = 0) => {
  const talking = heraldTalking(f);
  const talk = talking ? talkQ(f) : 0;
  const fo: FrontOpts = { mode: "stand", expr, blink: lidAt(t, i, SWAPS_HERALD), phase: fq(f) / 66.7 + 4.44, talk, wave: heraldRaiseAt(f) };
  const so: SideOpts = { mode: "stand", talk };
  out.places.push(person(cam, { i, o: HERALD_O, okey: "herald" }, x, yOff, z, { side: false, mirror: false }, fo, so));
  blob(out, x, yOff, z);
  scrollFx(f, out, x, yOff, z);
};
/** One JUDGE (k = 0..2 — the three stand shoulder to shoulder). */
const judge = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, z: number, k = 0, i = 2940, yOff = 0) => {
  const fo: FrontOpts = { mode: "stand", expr, blink: lidAt(t, i + k, SWAPS_JUDGE), phase: fq(f) / 66.7 + 5.55 + k * 0.37, talk: 0 };
  const so: SideOpts = { mode: "stand", talk: 0 };
  out.places.push(person(cam, { i: i + k, o: JUDGE_O, okey: `judge${k}` }, x, yOff, z, { side: false, mirror: false }, fo, so));
  blob(out, x, yOff, z);
};
/** QUEEN, seated on the throne in the pavilion (mode "sit" — the throne is
 *  3D in buildRandom.ts; sit pose matches its seat height). */
const queen = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, z: number, i = 2950, yOff = 0) => {
  const fo: FrontOpts = { mode: "sit", expr, blink: lidAt(t, i, SWAPS_QUEEN), phase: fq(f) / 66.7 + 6.66, talk: 0 };
  const so: SideOpts = { mode: "stand", talk: 0 };
  out.places.push(person(cam, { i, o: QUEEN_O, okey: "queen" }, x, yOff, z, { side: false, mirror: false }, fo, so));
  blob(out, x, yOff, z);
};
/** KID (goalpost analogy), small scale 0.72. */
const kid = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, z: number, i = 2960, yOff = 0) => {
  const fo: FrontOpts = { mode: "stand", expr, blink: lidAt(t, i, SWAPS_KID), phase: fq(f) / 66.7 + 7.77, talk: 0 };
  const so: SideOpts = { mode: "stand", talk: 0 };
  out.places.push(person(cam, { i, o: KID_O, okey: "kid" }, x, yOff, z, { side: false, mirror: false }, fo, so, undefined, 0.72));
  blob(out, x, yOff, z, 0.72);
};
/** one crowd member in the stands: north-stand members (k<8, z=-10) face
 *  SOUTH toward the tilt = FRONT to the south cameras; south-stand members
 *  (k>=8, z=9) face NORTH = BACK to the camera. Fixed blink 0 + fixed
 *  phase so the texture pool stays stable across frames. */
const crowdMember = (cam: CamInfo, f: number, out: Stage, k: number, x: number, z: number, expr: Expr) => {
  const i = 3000 + k;
  const back = crowdSide(k);
  out.places.push(person(cam, { i, o: townsfolk(k % 12), okey: `crowd${k % 12}` }, x, 0, z, { side: false, mirror: false, back },
    { mode: "stand", expr, blink: 0, phase: 1.11 + (k % 7) * 0.37, talk: 0 }, { mode: "stand", talk: 0 },
    { mode: "stand", expr, blink: 0, phase: 1.11 + (k % 7) * 0.37, look: 0 }, 0.95 + (k % 3) * 0.03));
  blob(out, x, 0, z, 0.95);
};

// ---------------- fx cards ----------------
/** A JOUSTING LANCE (ref lance.jpg): ash shaft + coronel (crown tip) +
 *  vamplate (hand guard cone). `broken` 0 = whole (couched, pointing
 *  forward), 1 = bent back from the bounce (S3, rot by bounceAt), 2 = stub
 *  (shattered — the front half is gone, jagged end; the splinters are a
 *  separate splinterFx burst). Drawn as a long horizontal card in front of
 *  the rider's hands. */
const lanceFx = (f: number, out: Stage, x: number, yOff: number, z: number, broken = 0, rot = 0, xOff = 0.9) => {
  const len = broken === 2 ? 150 : 340;
  out.fx.push({
    key: `lance${broken}`, cw: 400, ch: 120,
    draw: (p) => {
      const g = p.g;
      g.save();
      g.lineCap = "round";
      // ash shaft (warm wood, darker edge)
      g.strokeStyle = "#8a6a3a"; g.lineWidth = 16;
      g.beginPath(); g.moveTo(30, 78); g.lineTo(30 + len, 52); g.stroke();
      g.strokeStyle = "#c9a86a"; g.lineWidth = 8;
      g.beginPath(); g.moveTo(30, 76); g.lineTo(30 + len, 50); g.stroke();
      if (broken === 2) {
        // jagged shattered end
        g.fillStyle = "#6a4a26";
        g.beginPath();
        g.moveTo(30 + len, 44); g.lineTo(30 + len + 26, 52); g.lineTo(30 + len + 10, 60);
        g.lineTo(30 + len + 22, 66); g.lineTo(30 + len, 62); g.closePath(); g.fill();
      } else {
        // coronel: blunt crown tip (three small prongs)
        g.fillStyle = "#9aa4ae";
        const tx = 30 + len, ty = 52;
        g.beginPath();
        g.moveTo(tx, ty - 14); g.lineTo(tx + 22, ty - 18); g.lineTo(tx + 18, ty - 6);
        g.lineTo(tx + 26, ty); g.lineTo(tx + 18, ty + 6); g.lineTo(tx + 22, ty + 18);
        g.lineTo(tx, ty + 14); g.closePath(); g.fill();
        g.strokeStyle = "#241726"; g.lineWidth = 3; g.stroke();
      }
      // vamplate: SMALL steel hand-guard cone at the grip (0.12 m — QA v4:
      // the 0.33 m bright-white trapezoid read as a giant flag and landed
      // on faces). Darker steel so it never outshines the shaft.
      g.fillStyle = "#7a828c";
      g.beginPath(); g.moveTo(42, 62); g.lineTo(62, 52); g.lineTo(62, 90); g.lineTo(42, 86); g.closePath(); g.fill();
      g.strokeStyle = "#241726"; g.lineWidth = 3; g.stroke();
      // butt cap
      g.fillStyle = "#5a4a3a"; g.fillRect(22, 68, 12, 20);
      g.restore();
    },
    x: x + xOff, y: yOff + 1.28, z: z + 0.35, w: 2.6, h: 0.78, soft: false, rot,
  });
};
/** SPLINTER BURST: the lance shattering — radiating wood splinters + dust.
 *  Opacity follows burstAt (peaks at the break frames f985 / f1095). */
const splinterFx = (f: number, out: Stage, x: number, y: number, z: number, big = false) => {
  const k = burstAt(f);
  if (k <= 0) return;
  const s = big ? 2.0 : 1;
  out.fx.push({
    key: `splinter${big ? "big" : ""}`, cw: 300, ch: 300,
    draw: (p) => {
      const g = p.g;
      g.save();
      g.globalAlpha = k;
      g.lineCap = "round";
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2 + 0.3, r0 = 30 + (i % 3) * 14, r1 = r0 + 46 + (i % 4) * 18;
        const x0 = 150 + Math.cos(a) * r0, y0 = 150 + Math.sin(a) * r0;
        const x1 = 150 + Math.cos(a) * r1, y1 = 150 + Math.sin(a) * r1;
        g.strokeStyle = i % 2 ? "#8a6a3a" : "#c9a86a"; g.lineWidth = i % 3 === 0 ? 9 : 5;
        g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
      }
      // wood dust dots
      g.fillStyle = "rgba(220,200,160,0.85)";
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * Math.PI * 2 + 0.11, r = 60 + (i % 5) * 16;
        g.beginPath(); g.arc(150 + Math.cos(a) * r, 150 + Math.sin(a) * r, 4 + (i % 3) * 2, 0, Math.PI * 2); g.fill();
      }
      g.restore();
    },
    x, y, z, w: 1.3 * s, h: 1.3 * s, soft: true,
  });
};
/** SCOREBOARD (S4): the 1466 rules as OBJECTS — 3 rows, each row shows the
 *  broken-lance count as fragments (1 / 2 / 3 lance stubs, no digits — the
 *  numbers are the objects themselves, like Video 91's calendar). A wooden
 *  board at the HERALD's LEFT on the podium table — QA stills v1: centred
 *  at 1.1 m wide it hid the herald completely; now 0.85 m at x=-1.2. */
const scoreFx = (f: number, out: Stage) => {
  void f;
  out.fx.push({
    key: "score", cw: 300, ch: 340,
    draw: (p) => {
      const g = p.g;
      g.save();
      // wooden board
      g.fillStyle = "#6a4a26"; g.fillRect(10, 10, 280, 320);
      g.strokeStyle = "#241726"; g.lineWidth = 5; g.strokeRect(10, 10, 280, 320);
      g.fillStyle = "#8a6a3a"; g.fillRect(22, 22, 256, 296);
      // 3 rows: 1, 2, 3 broken lance stubs
      for (let row = 0; row < 3; row++) {
        const y = 70 + row * 92;
        g.fillStyle = "#3a2a1a";
        g.fillRect(30, y - 8, 240, 4);
        for (let n = 0; n <= row; n++) {
          const x = 60 + n * 70;
          g.strokeStyle = "#c9a86a"; g.lineWidth = 10; g.lineCap = "round";
          g.beginPath(); g.moveTo(x, y + 26); g.lineTo(x + 34, y + 12); g.stroke();
          g.fillStyle = "#6a4a26";
          g.beginPath(); g.moveTo(x + 34, y + 8); g.lineTo(x + 44, y + 14); g.lineTo(x + 34, y + 18); g.closePath(); g.fill();
        }
      }
      g.restore();
    },
    x: -0.9, y: 1.05, z: -5.7, w: 0.85, h: 0.97, soft: false,
  });
};
/** HERALD'S SCROLL (S4/S9): rolled parchment in his raised hand. */
const scrollFx = (f: number, out: Stage, x: number, yOff: number, z: number) => {
  const raise = heraldRaiseAt(f);
  out.fx.push({
    key: "scroll", cw: 160, ch: 200,
    draw: (p) => {
      const g = p.g;
      g.save();
      g.fillStyle = "#f4ecd2";
      g.beginPath();
      g.moveTo(30, 30); g.lineTo(130, 30); g.lineTo(130, 170); g.lineTo(30, 170); g.closePath();
      g.fill();
      g.strokeStyle = "#241726"; g.lineWidth = 4; g.stroke();
      // rolled top + bottom
      g.fillStyle = "#e0d0a8";
      g.fillRect(22, 22, 116, 18); g.fillRect(22, 160, 116, 18);
      g.strokeStyle = "#241726"; g.lineWidth = 3;
      g.strokeRect(22, 22, 116, 18); g.strokeRect(22, 160, 116, 18);
      // seal ribbon
      g.fillStyle = "#a01f24"; g.beginPath(); g.arc(80, 100, 16, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "#e8c45a"; g.lineWidth = 3; g.beginPath(); g.arc(80, 100, 16, 0, Math.PI * 2); g.stroke();
      g.restore();
    },
    x: x + 0.28, y: yOff + 0.75 + raise * 0.55, z: z + 0.2, w: 0.42, h: 0.52, soft: false, rot: raise * -0.15,
  });
};
/** PRIZE JEWEL (S13): a red gem in a gold setting — the prize taken from
 *  ALDRED's hand. */
const jewelFx = (f: number, out: Stage, x: number, y: number, z: number) => {
  void f;
  out.fx.push({
    key: "jewel", cw: 160, ch: 160,
    draw: (p) => {
      const g = p.g;
      g.save();
      // gold setting
      g.fillStyle = "#e8c45a";
      g.beginPath(); g.arc(80, 80, 52, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "#241726"; g.lineWidth = 4; g.beginPath(); g.arc(80, 80, 52, 0, Math.PI * 2); g.stroke();
      // red gem facets
      g.fillStyle = "#c41f2e";
      g.beginPath(); g.moveTo(80, 38); g.lineTo(118, 80); g.lineTo(80, 122); g.lineTo(42, 80); g.closePath(); g.fill();
      g.fillStyle = "#e2453c";
      g.beginPath(); g.moveTo(80, 38); g.lineTo(118, 80); g.lineTo(80, 80); g.closePath(); g.fill();
      g.fillStyle = "#ffffff";
      g.beginPath(); g.arc(66, 62, 7, 0, Math.PI * 2); g.fill();
      g.restore();
    },
    x, y, z, w: 0.34, h: 0.34, soft: false,
  });
};
/** HAND SAW (S5/S6): the squire's saw — blade + wooden handle, sliding
 *  back and forth with sawAt while he saws the lance. SMALL (0.6 m — QA
 *  stills v1: the 1.0 m card read as a giant white plank across both faces)
 *  and held low at the bench, in the squire's hands. */
const sawFx = (f: number, out: Stage, x: number, yOff: number, z: number) => {
  const slide = sawAt(f) * 0.14;
  out.fx.push({
    key: "saw", cw: 320, ch: 120,
    draw: (p) => {
      const g = p.g;
      g.save();
      // steel blade with BIG teeth (reads as a saw, not a plank)
      g.fillStyle = "#8a8f96";
      g.beginPath(); g.moveTo(20, 36); g.lineTo(250, 36); g.lineTo(250, 76); g.lineTo(20, 76); g.closePath(); g.fill();
      g.strokeStyle = "#241726"; g.lineWidth = 4; g.stroke();
      g.fillStyle = "#5a6068";
      for (let i = 0; i < 9; i++) {
        const tx = 30 + i * 24;
        g.beginPath(); g.moveTo(tx, 76); g.lineTo(tx + 12, 92); g.lineTo(tx + 24, 76); g.closePath(); g.fill();
      }
      // wooden handle
      g.fillStyle = "#5a3b2a";
      g.beginPath(); g.moveTo(250, 26); g.lineTo(300, 26); g.lineTo(300, 92); g.lineTo(250, 92); g.closePath(); g.fill();
      g.strokeStyle = "#241726"; g.lineWidth = 4; g.stroke();
      g.fillStyle = "#3a2418"; g.beginPath(); g.arc(275, 59, 11, 0, Math.PI * 2); g.fill();
      g.restore();
    },
    x: x - 0.3 + slide, y: yOff + 1.0, z: z + 0.15, w: 0.6, h: 0.23, soft: false,
  });
};
/** SAWDUST (S6): fine wood dust falling from the cut, opacity by sawdustAt. */
const sawdustFx = (f: number, out: Stage, x: number, yOff: number, z: number) => {
  const k = sawdustAt(f);
  if (k <= 0) return;
  out.fx.push({
    key: "sawdust", cw: 160, ch: 200,
    draw: (p) => {
      const g = p.g;
      g.save();
      g.globalAlpha = k;
      g.fillStyle = "#d9c08a";
      for (let i = 0; i < 16; i++) {
        const px = 30 + ((i * 37) % 100), py = 20 + ((i * 53) % 160);
        g.beginPath(); g.arc(px, py, 2 + (i % 3), 0, Math.PI * 2); g.fill();
      }
      g.restore();
    },
    x: x + 0.1, y: yOff + 0.85, z: z + 0.3, w: 0.4, h: 0.5, soft: true,
  });
};
/** MINI GOALPOST (S12): white posts + crossbar + net — the analogy shot.
 *  The whole goal SLIDES closer to the kicker with goalSlideAt (moving the
 *  goalposts, as an object). */
const goalFx = (f: number, out: Stage) => {
  const slide = goalSlideAt(f) * 2.2;
  out.fx.push({
    key: "goal", cw: 400, ch: 240,
    draw: (p) => {
      const g = p.g;
      g.save();
      g.strokeStyle = "#f4f4f4"; g.lineWidth = 12; g.lineCap = "round";
      // posts + crossbar
      g.beginPath(); g.moveTo(60, 220); g.lineTo(60, 30); g.stroke();
      g.beginPath(); g.moveTo(340, 220); g.lineTo(340, 30); g.stroke();
      g.beginPath(); g.moveTo(54, 30); g.lineTo(346, 30); g.stroke();
      g.strokeStyle = "#241726"; g.lineWidth = 3;
      g.beginPath(); g.moveTo(60, 220); g.lineTo(60, 30); g.stroke();
      g.beginPath(); g.moveTo(340, 220); g.lineTo(340, 30); g.stroke();
      g.beginPath(); g.moveTo(54, 30); g.lineTo(346, 30); g.stroke();
      // net
      g.strokeStyle = "rgba(240,240,240,0.7)"; g.lineWidth = 2;
      for (let i = 0; i <= 7; i++) {
        const x = 60 + (i / 7) * 280;
        g.beginPath(); g.moveTo(x, 30); g.lineTo(x, 220); g.stroke();
      }
      for (let i = 0; i <= 5; i++) {
        const y = 30 + (i / 5) * 190;
        g.beginPath(); g.moveTo(60, y); g.lineTo(340, y); g.stroke();
      }
      g.restore();
    },
    x: -16 + slide, y: 0, z: 15.5, w: 3.2, h: 1.9, soft: false,
  });
};
/** FOOTBALL (S12): a small black-and-white ball by the kid's foot. */
const ballFx = (f: number, out: Stage, x: number, y: number, z: number) => {
  void f;
  out.fx.push({
    key: "ball", cw: 120, ch: 120,
    draw: (p) => {
      const g = p.g;
      g.save();
      g.fillStyle = "#f4f4f4";
      g.beginPath(); g.arc(60, 60, 44, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "#241726"; g.lineWidth = 4; g.beginPath(); g.arc(60, 60, 44, 0, Math.PI * 2); g.stroke();
      g.fillStyle = "#241726";
      g.beginPath(); g.arc(60, 60, 14, 0, Math.PI * 2); g.fill();
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        g.beginPath(); g.arc(60 + Math.cos(a) * 30, 60 + Math.sin(a) * 30, 8, 0, Math.PI * 2); g.fill();
      }
      g.restore();
    },
    x, y, z, w: 0.3, h: 0.3, soft: false,
  });
};
/** SPLINTER CLOSE-UP (S11): a judge's hand holds up the lance fragment —
 *  the SAW CUT halfway through the shaft + the HOLLOW inside. The hand
 *  (fingers + thumb gripping the shaft, bottom edge) makes the hold visible.
 *  SMALL (1.2 m — QA stills v1: 2.4 m at dist 1.7 overflowed the frame 3x). */
const splinterCloseFx = (f: number, out: Stage) => {
  void f;
  out.fx.push({
    key: "splinterClose", cw: 400, ch: 260,
    draw: (p) => {
      const g = p.g;
      g.save();
      // the shaft fragment (diagonal)
      g.strokeStyle = "#8a6a3a"; g.lineWidth = 44; g.lineCap = "round";
      g.beginPath(); g.moveTo(60, 200); g.lineTo(300, 80); g.stroke();
      g.strokeStyle = "#c9a86a"; g.lineWidth = 26;
      g.beginPath(); g.moveTo(60, 196); g.lineTo(300, 76); g.stroke();
      // the SAW CUT: a clean straight slice halfway through, at the break
      g.strokeStyle = "#3a2418"; g.lineWidth = 6;
      g.beginPath(); g.moveTo(196, 128); g.lineTo(236, 152); g.stroke();
      g.strokeStyle = "#241726"; g.lineWidth = 3;
      g.beginPath(); g.moveTo(196, 128); g.lineTo(216, 118); g.stroke();
      // the HOLLOW inside: dark ring at the broken end
      g.fillStyle = "#241726";
      g.beginPath(); g.ellipse(310, 74, 22, 16, -0.5, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#6a4a26";
      g.beginPath(); g.ellipse(310, 74, 12, 8, -0.5, 0, Math.PI * 2); g.fill();
      // jagged fibres at the break
      g.strokeStyle = "#6a4a26"; g.lineWidth = 4;
      for (let i = 0; i < 5; i++) {
        const bx = 296 + i * 6, by = 66 + (i % 2) * 14;
        g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + 14, by + 6); g.stroke();
      }
      // the judge's HAND gripping the shaft: four fingertips curling OVER the
      // shaft's lower edge (circles straddling the edge) + palm below + thumb
      // diagonal across the shaft — the hold must be visible, not implied.
      // (QA v2: a flat trapezoid palm read as a white bar of soap.)
      g.fillStyle = "#f5c9a0";
      g.beginPath(); // palm below the shaft
      g.moveTo(130, 260); g.lineTo(130, 224); g.quadraticCurveTo(180, 208, 230, 222);
      g.lineTo(230, 260); g.closePath(); g.fill();
      g.strokeStyle = "#241726"; g.lineWidth = 3; g.stroke();
      for (let i = 0; i < 4; i++) { // fingertips wrapping over the shaft edge
        const fx = 138 + i * 28, fy = 210 - i * 6;
        g.fillStyle = "#f5c9a0";
        g.beginPath(); g.arc(fx, fy, 13, 0, Math.PI * 2); g.fill();
        g.strokeStyle = "#241726"; g.lineWidth = 2.5;
        g.beginPath(); g.arc(fx, fy, 13, 0, Math.PI * 2); g.stroke();
      }
      g.fillStyle = "#f5c9a0"; // thumb diagonal across the shaft
      g.beginPath(); g.ellipse(168, 186, 36, 11, -0.45, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "#241726"; g.lineWidth = 3;
      g.beginPath(); g.ellipse(168, 186, 36, 11, -0.45, 0, Math.PI * 2); g.stroke();
      g.restore();
    },
    x: 2, y: 0.9, z: 3.2, w: 1.2, h: 0.78, soft: false,
  });
};
/** CROWD FLAG (S2/S7/S8): a small pennant waved by a spectator. */
const flagFx = (f: number, out: Stage, k: number, x: number, z: number, cheer: boolean) => {
  const wave = cheer ? Math.sin(f * 0.35 + k * 1.7) * 0.25 : Math.sin(f * 0.08 + k) * 0.06;
  const cols = ["#a01f24", "#1f3a8a", "#e8c45a", "#2a7a4b"];
  const col = cols[k % cols.length];
  out.fx.push({
    key: `flag${k % 4}`, cw: 120, ch: 160,
    draw: (p) => {
      const g = p.g;
      g.save();
      g.strokeStyle = "#5a3b2a"; g.lineWidth = 6;
      g.beginPath(); g.moveTo(30, 150); g.lineTo(30, 20); g.stroke();
      g.fillStyle = col;
      g.beginPath(); g.moveTo(30, 22); g.lineTo(104, 44); g.lineTo(30, 66); g.closePath(); g.fill();
      g.strokeStyle = "#241726"; g.lineWidth = 3; g.stroke();
      g.restore();
    },
    x: x + 0.3, y: 1.05, z: z + 0.1, w: 0.34, h: 0.45, soft: false, rot: wave,
  });
};

export const stage = (id: number, t: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  LNAME = lightAt(f);
  findSun(cam, SUN);
  void smooth; void mix; void D0; void SHOTS; void easeOutBack;
  void THIS_W; void HIT_W; void WEST_W; void FAVOUR_W; void PROBLEM_W;
  void POINTS_W; void RULES_W; void ALL_W; void STARED_W; void BE_W;
  void SQUIRE_W; void IT_W; void NEXT_W; void POINT_W; void PASS2_W;
  void SOFTER_W; void THREE_W; void PRIZE_W; void LUCKILY_W; void PIECES_W;
  void EVERY_W; void SILENT_W; void TRICK_W; void STICK_W; void TAKEN_W;
  void TRICKS_W; void NEXT2_W; void SUBSCRIBE; void SHARE_LAST;
  void SHATTERED_W; void EXPLODED_W;
  void ALDRED_HOME; void CHAMP_HOME; void HERALD_HOME; void SCORE_POS;
  void QUEEN_HOME; void WORKSHOP_POS; void SQUIRE_HOME; void JUDGE_POS;
  void GOAL_POS; void CASTLE_POS; void TILT_X0; void TILT_X1;
  void CAMP; void TABLE_POS; void CHAIR_POS; void TENT_POS; void CALENDAR_POS;
  void SURFACE; void TEXAS; void MOUTH; void SIFFRE_HOME; void TIM_HOME;
  void JAKE_HOME; void MACHINE_POS; void STOOL_POS; void FEY_HOME; void BELL_POS;
  void CLARK_HOME; void MRI_POS; void MONITOR_POS; void SKINNER_HOME;
  void SKINNER_BOX; void STRIP_POS; void SCALE_POS; void VAULT_POS; void LENA_POS;
  void lanceBreak1At; void lanceBreak2At; void horseBobAt; void gallopPhase;
  void knockAt; void flagAt; void fadeAt; void rainAt; void fireAt; void scanAt;
  void scanOn; void vanishAt; void matU; void wipeLy; void neuronFadeAt;
  void oxygenAt; void memoryAt; void flowAt; void sliceAt; void BURST_FRAMES;
  void helmetAt; void copyWakeAt; void reelOff; void chipAt; void bellAt;
  void leverAt; void peckAt; void monitorAt; void needleAt; void brainGlowAt;
  void coinRainAt; void neonAt; void flashAt; void flashU; void fogAt;
  void gateOpenAt; void flagDropAt; void emberAt; void islandAt;
  void YEAR156; void NAME_LIVES; void TODAY; void CTA; void MALUKU; void SPICE;
  void THOMAS; void SANIRI_DAY; void NAME; void MORNING; void WALL; void FALL_WORD;
  void RESIDENT; void MARTHA; void DUTCH300; void HABIS; void WIPE; void IMAGINE;
  void ONE_FORT; void THAT_IS; void ARREST; void BETRAYED_W; void AGE34; void IN_W;
  void CLOCK_END; void NO_W; void ITSELF; void NAME_W; void CLIMBED;
  void FIELD_PHONE; void DATE_W; void COUNT_W; void TWO_MIN; void ONE_W;
  void FIVE_COUNT; void TOOK_W; void PHONE_RANG; void MICHEL_TIM; void TEST_OVER;
  void THATS_W; void AUG20_W; void LOST_W; void HALF_W; void TEN_W; void TEXAS_W;
  void ROCKS_W; void LIVES_W; void DAY_LAST; void HE_W; void STOPPED; void JAKE_W;
  void ELEVEN_W; void PLAYING_W; void IN1895_W; void SEEMED_W; void DECIDES_W;
  void THEATER_W; void RIGGED_W; void MILLION_W; void ALMOST_W; void DIFF_W;
  void IN2009_W; void KEPT_W; void ONE_MORE_W; void THE_ONE_W; void FOREVER_W;
  void WORST_W; void HIGH_W; void LOSING_W; void COINS_W; void LENA_W;
  void WINNING_W; void KEEPS_W; void PLAYING2_W;
  const al = aldredAt(f), ch = champAt(f), he = heraldAt(f), sq = squireAt(f);
  const qu = queenAt(f), kd = kidAt(f);
  const aldredHere = aldredVisible(f), champHere = champVisible(f);
  const heraldHere = heraldVisible(f), squireHere = squireVisible(f);
  const judgeHere = judgeVisible(f), queenHere = queenVisible(f), kidHere = kidVisible(f);
  const crowd = (n: number, cheer: boolean, exprs: Expr[]) => {
    for (let k = 0; k < n; k++) {
      const [x, z] = crowdAt_pos(k);
      crowdMember(cam, f, out, k, x, z, exprs[k % exprs.length]);
      if (cheer || k % 3 === 0) flagFx(f, out, k, x, z, cheer);
    }
  };
  switch (id) {
    case 1: { // HOOK: LOW CU — ALDRED BIG (60-70%+) on his brown horse, BACK
      // to camera, head turned 3/4 (look 0.85) so the frogmouth helm + eye
      // slit read; lance couched toward the camera.
      if (aldredHere) aldred(cam, t, f, out, f < 40 ? "neutral" : "grin", al.x, al.z, 2900, false, al.y, false, { look: 0.85 });
      break;
    }
    case 2: { // WIDE — Westminster tiltyard: ALDRED vs CHAMPION at the two
      // ends of the tilt; stands FULL (12 spectators, whole); queen in the
      // pavilion; flags waving.
      if (aldredHere) aldred(cam, t, f, out, "neutral", al.x, al.z, 2900, false, al.y, false, { look: 0 });
      if (champHere) champ(cam, t, f, out, "neutral", ch.x, ch.z, 2910, false, ch.y, false, { look: 0 });
      if (queenHere) queen(cam, t, f, out, "smile", qu.x, qu.z, 2950, qu.y);
      crowd(12, false, ["neutral", "grin", "neutral", "smile"]);
      break;
    }
    case 3: { // MEDIUM 3/4 — ALDRED charges (profile); his lance BOUNCES off
      // the CHAMPION's shield (whole lance, bent back by bounceAt); ALDRED
      // bows his head; SQUIRE watches from the field edge.
      if (aldredHere) aldred(cam, t, f, out, f < 350 ? "neutral" : "nervous", al.x, al.z, 2900, true, al.y, false);
      lanceFx(f, out, al.x, al.y, al.z, 1, bounceAt(f) * -0.35);
      if (squireHere) squire(cam, t, f, out, "nervous", sq.x, sq.z, 2920, sq.y);
      break;
    }
    case 4: { // MEDIUM — HERALD at the podium with the scroll + the 3-line
      // scoreboard (broken-lance objects, at his LEFT so he stays visible).
      // The 3 table lance examples were REMOVED (QA stills v1: they floated
      // at chest height across the frame; the scoreboard rows already show
      // the 1/2/3 broken lances as objects).
      if (heraldHere) herald(cam, t, f, out, "neutral", he.x, he.z, 2930, he.y);
      scoreFx(f, out);
      break;
    }
    case 5: { // CLOSE-UP — ALDRED stares at his lance (eye slit); the ash
      // shaft in his hand; SQUIRE beside him with the saw; workshop bench.
      // The lance is angled DOWN toward the bench (rot -0.3, waist height —
      // QA stills v1: horizontal at chest height it read as a plank across
      // both faces).
      if (aldredHere) aldred(cam, t, f, out, "neutral", al.x, al.z, 2900, false, al.y, false, { look: 0.85 });
      lanceFx(f, out, al.x, al.y - 0.15, al.z, 0, -0.4);
      if (squireHere) squire(cam, t, f, out, "neutral", sq.x, sq.z, 2920, sq.y);
      sawFx(f, out, sq.x, sq.y, sq.z);
      break;
    }
    case 6: { // MEDIUM TWO-SHOT — ALDRED dialog (lip-sync, visor UP so the
      // talking mouth reads): "Squire. Saw it thinner…" — SQUIRE saws the
      // lance (saw slides with sawAt, sawdust falls).
      if (aldredHere) aldred(cam, t, f, out, "grin", al.x, al.z, 2900, false, al.y, false);
      if (squireHere) squire(cam, t, f, out, "neutral", sq.x, sq.z, 2920, sq.y);
      sawFx(f, out, sq.x, sq.y, sq.z);
      sawdustFx(f, out, al.x, al.y, al.z);
      lanceFx(f, out, al.x, al.y - 0.15, al.z, 0, -0.4);
      break;
    }
    case 7: { // WIDE TRACKING — pass one: both horses gallop (profile);
      // ALDRED's lance barely touches the CHAMPION's shield — SHATTERS at
      // f985 (burst + wood dust); HERALD gapes at the podium.
      if (aldredHere) aldred(cam, t, f, out, "grin", al.x, al.z, 2900, true, al.y, false);
      if (champHere) champ(cam, t, f, out, "shock", ch.x, ch.z, 2910, true, ch.y, true);
      lanceFx(f, out, al.x, al.y, al.z, f < SHATTERED_W ? 0 : 2);
      splinterFx(f, out, 0, 1.4, 0);
      if (heraldHere) herald(cam, t, f, out, "shock", he.x, he.z, 2930, he.y);
      break;
    }
    case 8: { // MEDIUM — pass two: ALDRED's lance taps the CHAMPION's helm
      // — EXPLODES at f1095 (big burst + spark); the crowd roars; ALDRED
      // raises the broken shaft.
      if (aldredHere) aldred(cam, t, f, out, "grin", al.x, al.z, 2900, false, al.y, false, { look: 0, raise: victoryAt(f) });
      if (champHere) champ(cam, t, f, out, "shock", ch.x, ch.z, 2910, false, ch.y, false, { look: 0 });
      lanceFx(f, out, al.x, al.y, al.z, f < EXPLODED_W ? 0 : 2);
      splinterFx(f, out, 0.3, 2.0, -1, true);
      crowd(8, true, ["grin", "laugh", "grin", "smile"]);
      break;
    }
    case 9: { // CLOSE-UP — HERALD dialog (lip-sync): "Three lances broken!…"
      // — scroll in his raised hand; ALDRED behind raises his arm.
      if (heraldHere) herald(cam, t, f, out, "grin", he.x, he.z, 2930, he.y);
      if (aldredHere) aldred(cam, t, f, out, "grin", al.x, al.z, 2900, false, al.y, false, { look: 0, raise: heraldRaiseAt(f) });
      break;
    }
    case 10: { // MEDIUM — 3 JUDGES pick up the lance splinters from the
      // ground; ALDRED bows his head; HERALD looks suspicious; the crowd
      // hushes.
      for (let k = 0; k < 3; k++) {
        const j = judgeAt(f, k);
        judge(cam, t, f, out, k === 1 ? "stern" : "neutral", j.x, j.z, k, 2940, j.y);
      }
      if (aldredHere) aldred(cam, t, f, out, "pained", al.x, al.z, 2900, false, al.y, false, { look: 0, bow: 1 });
      if (heraldHere) herald(cam, t, f, out, "stern", he.x, he.z, 2930, he.y);
      splinterFx(f, out, 2, 0.3, 3);
      crowd(6, false, ["neutral", "neutral", "nervous", "neutral"]);
      break;
    }
    case 11: { // CLOSE-UP — a judge's hand holds up a splinter: the SAW CUT
      // halfway through + the HOLLOW inside the shaft. Pure close-up: the
      // card fills the frame, so ALDRED is NOT staged here (QA stills v1: he
      // stood behind the 2.4 m card, invisible; the bow is covered in S10/S13).
      splinterCloseFx(f, out);
      break;
    }
    case 12: { // MEDIUM — goalpost analogy: a mini football pitch — the goal
      // SLIDES closer to the kicker (goalSlideAt); the kid kicks the ball in;
      // ALDRED small beside the goal.
      goalFx(f, out);
      ballFx(f, out, -15, 0.15, 14);
      if (kidHere) kid(cam, t, f, out, "grin", kd.x, kd.z, 2960, kd.y);
      if (aldredHere) aldred(cam, t, f, out, "neutral", al.x, al.z, 2900, false, al.y, false, { look: 0 });
      break;
    }
    case 13: { // MEDIUM — the jewel (prize) is taken from ALDRED's hand; the
      // inspection table — judges knock each lance (knockAt); ALDRED walks
      // away, head bowed.
      for (let k = 0; k < 3; k++) {
        const j = judgeAt(f, k);
        judge(cam, t, f, out, "stern", j.x, j.z, k, 2940, j.y);
      }
      jewelFx(f, out, 0.4, 0.95, -5.5);
      lanceFx(f, out, 0.2, -0.45, -5.9, 0, knockAt(f) * 0.1, 0);
      if (aldredHere) aldred(cam, t, f, out, "pained", al.x, al.z, 2900, false, al.y, false, { look: 0, bow: 1 });
      break;
    }
    case 14: { // FINALE golden CU — ALDRED from BEHIND (full back, head not
      // turned), golden tiltyard behind; CTA VOICE over this scene (no UI).
      if (aldredHere) aldred(cam, t, f, out, f < SUBSCRIBE ? "neutral" : "smile", al.x, al.z, 2900, false, al.y, false, { look: 0 });
      break;
    }
    default: break;
  }
  return out;
};

export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
