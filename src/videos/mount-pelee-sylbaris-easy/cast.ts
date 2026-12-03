// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for Mount Pelee / Ludger Sylbaris.
// Ludger (dockworker, white shirt + straw cap — a real man, not a dramatisation), the French
// colonial police (navy + shako), the barman + patrons, the townsfolk of Saint-Pierre, the
// rescue team, the Barnum & Bailey ringmaster + the circus crowd.
// Cards live on the NOINK layer so the world ink pass never outlines their quads.
// Every crowd is 6-10 people, never one lonely figure (Kondo 1 Des 2026).
// KUALITAS REFERENSI — VIDEO ES PUTER + STANDAR VISUAL REL KERETA: characters are BIG
// in frame (medium/close-up dominant, 60-70% of frame height) — the cameras in
// story.ts sit close for that; the cast here keeps everyone whole and readable at
// those distances. Wajah besar, ekspresi JELAS (kaget/senyum/takut).
// TARGET VIRAL (Kondo, 3 Des 2026): satu tokoh melakukan hal mustahil + hook stop-scroll
// detik pertama + "nggak mungkin tapi beneran" — Ludger selamat dari gunung berapi
// yang menewaskan 30.000 orang KARENA dipenjara adalah formula itu.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, townsfolk, KID, fxNote, fxBurst, fxStars, fxShadow, fxContact,
  Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import {
  FPS, D0, SHOTS, smooth, clamp01, V3, ludgerWalkAt,
  DIA, SELAMAT, PENJARA, DELAPAN, TAHUN1902, KOTA, PELEE, LUDGER, MALAM, MABUK, PARANG,
  POLISI, ISOLASI, SEBUAH, JENDELA, HANYA, GUNUNG, PAGI, MELEDAK, AWAN, PANAS, CEPAT161,
  DUNIA, DALAM, LENYAP, TEWAS, TAPI, HIDUP, PINTU, MENGENCINGI, PANAS2, TERBAKAR, MENAHAN,
  MENUNGGU, EMPAT, TERIAK, RUNTUHAN, MEREKA, MENEMUKAN, HIDUP2, SATU, KOTA2, LUDGER2,
  DIAMPUNI, SIRKUS, BARNUM, AMERIKA, NYAWA, KADANG, TERBAIK,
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
/** Ludger Sylbaris, 27, dockworker/sailor from Saint-Pierre: white shirt, dark
 *  trousers, straw-coloured cap, brown skin (Martinican). A real man, not a
 *  dramatisation — his face, his story. */
const LUDGER_O: Outfit = { jacket: "#f2ead8", pants: "#3b3f52", boots: "#5a3b2a", hat: "cap", cap: "#c8a84a", hair: "#2a1a10", skin: "#a87a52" };
/** Ludger soot-faced after the eruption (S6-S7): same outfit, darker skin + singed shirt */
const LUDGER_SOOT_O: Outfit = { ...LUDGER_O, jacket: "#d8c8a8", skin: "#6a4a30" };
/** the French colonial police (gendarmerie): dark navy uniform + shako kepi */
const POLICE_O: Outfit = { jacket: "#2f3a5a", pants: "#2f3a5a", boots: "#2a2a30", hat: "shako", hair: "#2a1a10", skin: "#f5c9a0" };
/** the ringmaster of Barnum & Bailey: red tailcoat, black top hat, moustache */
const RINGMASTER_O: Outfit = { jacket: "#a83226", pants: "#2a2a30", boots: "#2a2a30", hat: "tophat", hair: "#2a1a10", moustache: "#2a1a10", skin: "#ffe2c2" };
/** the other man in the bar (the one Ludger stabs with the machete): white shirt,
 *  no hat — he clutches his chest after the lunge, no gore. */
const BARMAN_O: Outfit = { jacket: "#f2ead8", pants: "#3b3f52", boots: "#4a3426", hat: "hair", hair: "#2a1a10", skin: "#f5c9a0" };
/** the townsfolk of Saint-Pierre + the rescue team + the circus crowd: varied outfits */
const FOLK = (v: number) => townsfolk(v);

/** the street crowd of Saint-Pierre (S2): 10 people on the main street */
const STREET_CROWD: [number, number][] = [[-8, 10], [0, 14], [6, 9], [14, 13], [20, 10], [28, 14], [34, 9], [42, 13], [48, 10], [54, 14]];
/** the bar patrons (S3a): 3 at the tables + the barman behind the counter */
const BAR_CROWD: [number, number][] = [[-13, 27], [-12, 23.5], [-17, 27.5]];
/** the rescue team (S7a): 5 people digging at the prison rubble */
const RESCUE_TEAM: [number, number][] = [[29, -6], [31, -5], [34, -6], [36, -8], [30, -9]];
/** the circus crowd (S7b/S7c): 10 people around the stage, cheering */
const CIRCUS_CROWD: [number, number][] = [[90, -18], [94, -16], [98, -15], [102, -16], [106, -18], [92, -12], [96, -11], [100, -11], [104, -12], [98, -20]];

/** Ludger, wherever he is (front-facing unless noted). mode: "sit" in the cell,
 *  "stand" everywhere else; the side view marches when he walks. */
const ludger = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, y: number, z: number, headTilt = 0, wave = 0, soot = false, side = false, sit = false, tilt = 0) => {
  const swaps = [PENJARA / FPS, PARANG / FPS, MELEDAK / FPS, TAPI / FPS, HIDUP / FPS, MENUNGGU / FPS, EMPAT / FPS, TERBAIK / FPS];
  const o = soot ? LUDGER_SOOT_O : LUDGER_O;
  const okey = soot ? "ludgerSoot" : "ludger";
  out.places.push(person(cam, { i: 2600, o, okey }, x, y, z, { side, mirror: false },
    { mode: sit ? "sit" : "stand", expr, blink: lidAt(t, 2600, swaps), headTilt, wave, tilt },
    { mode: "march", phase: (t * 1.1) % 1, expr, blink: lidAt(t, 2600, swaps) }));
  blob(out, x, y, z);
};
/** one policeman: standing, or marching alongside Ludger (march = true advances
 *  with the walk — treadmill = BUG). marchFrom/marchV follow ludgerWalkAt. */
const policeman = (cam: CamInfo, t: number, f: number, out: Stage, k: number, x: number, y: number, z: number, expr: Expr, march = false, marchFrom = 0, marchV = 0) => {
  const i = 2610 + k;
  const swaps = [POLISI / FPS, ISOLASI / FPS, GUNUNG / FPS];
  if (march) {
    // flank Ludger: the two policemen walk the same line, offset sideways
    const w = ludgerWalkAt(f);
    const wx = w.x + (k ? 1.1 : -1.1), wz = w.z + (k ? 0.6 : -0.6);
    out.places.push(person(cam, { i, o: POLICE_O, okey: `police${k}` }, wx, y, wz, { side: true, mirror: false },
      { mode: "stand", expr, blink: lidAt(t, i, swaps) },
      { mode: "march", phase: (t * 1.1 + k * 0.17) % 1, expr, blink: lidAt(t, i, swaps) }));
    blob(out, wx, y, wz);
    return;
  }
  out.places.push(person(cam, { i, o: POLICE_O, okey: `police${k}` }, x, y, z, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, i, swaps) }, {}));
  blob(out, x, y, z);
};
/** one townsfolk: standing, or marching along the street (march = true advances
 *  +x at marchV m/s from marchFrom — the street crowd actually walks). */
const folk = (cam: CamInfo, t: number, f: number, out: Stage, k: number, x: number, y: number, z: number, expr: Expr, march = false, marchFrom = 0, marchV = 0, wave = 0) => {
  const i = 2620 + k;
  const swaps = [KOTA / FPS, LENYAP / FPS, TEWAS / FPS, SIRKUS / FPS];
  if (march) {
    const mx = x + (Math.max(0, f - marchFrom) / FPS) * marchV; // actually advances
    out.places.push(person(cam, { i, o: FOLK(k), okey: `folk${k}` }, mx, y, z, { side: true, mirror: false },
      { mode: "stand", expr, blink: lidAt(t, i, swaps), wave },
      { mode: "march", phase: (t * 1.1 + k * 0.17) % 1, expr, blink: lidAt(t, i, swaps) }));
    blob(out, mx, y, z);
    return;
  }
  out.places.push(person(cam, { i, o: FOLK(k), okey: `folk${k}` }, x, y, z, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, i, swaps), wave }, {}));
  blob(out, x, y, z);
};
const streetCrowd = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, march = false) => {
  STREET_CROWD.forEach(([x, z], k) => folk(cam, t, f, out, k, x, 0, z, expr, march, 145, 0.8));
};
const rescueTeam = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, wave = 0) => {
  RESCUE_TEAM.forEach(([x, z], k) => folk(cam, t, f, out, 40 + k, x, 0, z, expr, false, 0, 0, wave));
};
const circusCrowd = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, wave = 0) => {
  CIRCUS_CROWD.forEach(([x, z], k) => folk(cam, t, f, out, 60 + k, x, 0, z, expr, false, 0, 0, wave));
};
/** the ringmaster on the circus stage, front-facing, waving the crowd in */
const ringmaster = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, z: number, wave = 0) => {
  out.places.push(person(cam, { i: 2690, o: RINGMASTER_O, okey: "ringmaster" }, x, 1, z, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, 2690, [BARNUM / FPS, AMERIKA / FPS]), wave }, {}));
  blob(out, x, 1, z);
};
/** dust puffs where the rescue team digs (S7a) — the digging is SFX + dust, the
 *  shovels are the rescuers' own hands + the rubble. */
const digFx = (f: number, out: Stage, x: number, y: number, z: number) => {
  if (f >= EMPAT && f < EMPAT + 90) {
    const u = q(((f - EMPAT) % 12) / 12, 30);
    out.fx.push({ key: `burst${u}`, cw: 300, ch: 300, draw: (p) => fxBurst(p, u), x, y, z, w: 1.4, h: 1.4 });
  }
};
/** stars above Ludger's head when he is found alive (S7a, "Hidup,") */
const starFx = (f: number, out: Stage, x: number, y: number, z: number) => {
  if (f >= HIDUP2 && f < HIDUP2 + 18) {
    const u = q((f - HIDUP2) / 18, 30);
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
      // S1: STOP SCROLL — Ludger alone in the dark cell, sitting against the east
      // wall, his shocked face BIG (60-70% of frame height). The orange slit glows
      // behind him (world.ts). At "penjara." he turns toward the door.
      ludger(cam, t, f, out, "shock", 33.2, 0, -12.2, f >= PENJARA ? -0.15 : -0.08, 0, false, false, true);
      break;
    case "setting":
      // S2: the prettiest town in the Caribbean — the street crowd actually walks
      // (march, +x, 0.8 m/s); Ludger walks toward the bar in S2c (f>=432)
      streetCrowd(cam, t, f, out, "neutral", true);
      if (f >= 432) {
        // Ludger walks west along the street toward the bar door (-12, 22):
        // from (12, 14), 1.2 m/s — he actually ADVANCES (treadmill = bug)
        const u = (f - 432) / FPS * 1.2, dx = -24, dz = 8, len = Math.hypot(dx, dz);
        ludger(cam, t, f, out, "neutral", 12 + (dx / len) * u, 0, 14 + (dz / len) * u, 0, 0, false, true);
      }
      break;
    case "action":
      if (f < POLISI) {
        // S3a: the bar — Ludger at his table, the other man opposite him, the
        // barman behind the counter, 3 patrons. The fight: Ludger lunges with the
        // machete (knife prop, strike 0->1 from MABUK to PARANG); the other man
        // clutches his chest ("pained") after PARANG. No gore — the lunge + the
        // clutch tell the story.
        const strike = f < MABUK ? 0 : f < PARANG ? (f - MABUK) / (PARANG - MABUK) : 1;
        out.places.push(person(cam, { i: 2600, o: LUDGER_O, okey: "ludger" }, -16, 0, 24, { side: false, mirror: false },
          { mode: "stand", expr: f >= PARANG ? "stern" : "nervous", blink: lidAt(t, 2600, [MABUK / FPS, PARANG / FPS]), prop: ["knife", strike] }, {}));
        blob(out, -16, 0, 24);
        out.places.push(person(cam, { i: 2610, o: BARMAN_O, okey: "barman" }, -14.5, 0, 23.5, { side: false, mirror: false },
          { mode: "stand", expr: f >= PARANG ? "pained" : "nervous", blink: lidAt(t, 2610, [PARANG / FPS]), prop: f >= PARANG ? "chest" : null, headTilt: f >= PARANG ? -0.2 : 0 }, {}));
        blob(out, -14.5, 0, 23.5);
        BAR_CROWD.forEach(([x, z], k) => folk(cam, t, f, out, 20 + k, x, 0, z, f >= PARANG ? "shock" : "neutral"));
        folk(cam, t, f, out, 24, -18, 0, 26, "shock"); // the barman behind the counter
      } else if (f < HANYA) {
        // S3b: the walk to prison — Ludger marches (actually advancing, via
        // ludgerWalkAt) flanked by the two policemen; the camera tracks them
        const w = ludgerWalkAt(f);
        out.places.push(person(cam, { i: 2600, o: LUDGER_O, okey: "ludger" }, w.x, 0, w.z, { side: true, mirror: false },
          { mode: "stand", expr: "nervous", blink: lidAt(t, 2600, [POLISI / FPS, ISOLASI / FPS]) },
          { mode: "march", phase: (t * 1.1) % 1, expr: "nervous", blink: lidAt(t, 2600, [POLISI / FPS, ISOLASI / FPS]) }));
        blob(out, w.x, 0, w.z);
        policeman(cam, t, f, out, 0, 0, 0, 0, "stern", true);
        policeman(cam, t, f, out, 1, 0, 0, 0, "stern", true);
      } else {
        // S3c: at the prison door — Ludger pushed inside, the police beside him;
        // after the door SLAMS (f>=950) the police march away toward the street
        if (f < 950) {
          ludger(cam, t, f, out, "nervous", 32, 0, -9.5, 0.1);
          policeman(cam, t, f, out, 0, 30.5, 0, -8, "stern");
          policeman(cam, t, f, out, 1, 33.5, 0, -8, "stern");
        } else {
          policeman(cam, t, f, out, 0, 30.5 + ((f - 950) / FPS) * 1.5, 0, -8 + ((f - 950) / FPS) * 1.2, "stern", false);
          policeman(cam, t, f, out, 1, 33.5 + ((f - 950) / FPS) * 1.5, 0, -8 + ((f - 950) / FPS) * 1.2, "stern", false);
        }
      }
      break;
    case "snap":
      if (f < MELEDAK) {
        // S4a: a peaceful morning — a few townsfolk on the street, calm; Ludger is
        // in the cell (not visible from this wide)
        streetCrowd(cam, t, f, out, "neutral", true);
      }
      // S4b (f>=1051): the crater close-up — no people, the explosion is the subject
      break;
    case "consequence":
      if (f < DUNIA) {
        // S5a: the cloud rolls down — four townsfolk RUN toward the sea (+z),
        // actually fleeing (march, 3 m/s from f=1073)
        for (let k = 0; k < 4; k++) {
          const x0 = [-2, 8, 18, 28][k], z0 = [6, 10, 4, 12][k];
          folk(cam, t, f, out, 30 + k, x0, 0, z0 + ((f - 1073) / FPS) * 3, "shock", false);
        }
      }
      // S5b (f>=1234): the cloud engulfs the houses — no people left in frame
      break;
    case "explain":
      // S6: inside the cell — Ludger by the door slit. He stuffs his shirt into
      // the slit (lean + nervous), the heat burns him ("pained" at TERBAKAR), then
      // he waits, holding his breath ("dazed" at MENUNGGU). The urination itself
      // is NEVER shown — the narration says it, the picture shows the shirt +
      // his desperate face.
      if (f < MENGENCINGI) {
        ludger(cam, t, f, out, "nervous", 32.4, 0, -10.6, 0, 0, true, false, false, 0.2);
      } else if (f < TERBAKAR) {
        ludger(cam, t, f, out, "nervous", 32.4, 0, -10.6, -0.1, 0, true, false, false, 0.3);
      } else if (f < MENUNGGU) {
        ludger(cam, t, f, out, "pained", 32.4, 0, -10.6, -0.15, 0, true, false, false, 0.25);
      } else {
        ludger(cam, t, f, out, "dazed", 33.0, 0, -12.0, -0.05, 0, true, false, true);
      }
      break;
    case "callback":
      if (f < KOTA2) {
        // S7a: the rescue — the team digs at the prison rubble, dust flying;
        // Ludger sits half-buried in the cell doorway, soot-faced, waving when
        // they find him ("Mereka menemukannya."), stars above his head at "Hidup,"
        // FIX S7a (4 Des 2026, run 4 Des): Ludger WAS at (32, 0.3, -9.8) — INSIDE
        // the solid prison box (x 28..36, z -15..-9), 0.8 m behind the south wall,
        // with the door SHUT (doorAt=0 since f958) — the outside S7a camera could
        // never see him (depth occlusion; sit mode itself is fine — S1/S6b prove
        // it). He now sits at (32, 0, -8.6): 0.4 m IN FRONT of the wall, on the
        // ground at the doorway threshold, door open (doorAt, f>=1758). digFx +
        // starFx moved out with him — they were behind the wall too.
        // FIX S7a percobaan 2 (4 Des 2026): Ludger 32 -> 31.8 (geser 0,2 m ke barat,
        // masih dalam rentang pintu 31.4..32.6) supaya utuh di frame setelah look
        // S7a digeser ke ambang pintu; debu + bintang ikut.
        // PILIHAN A (4 Des 2026, run 4 Des): 31.8 -> 32 lagi — sinar ke pusat Ludger
        // di x=31.8 memotong panel pintu (s=0,886), di x=32 lolos tipis (s=1,097);
        // look S7a tetap (32, 1, -9.8), posisi ~63% lebar frame, utuh.
        rescueTeam(cam, t, f, out, "stern", f >= MENEMUKAN ? 1 : 0);
        digFx(f, out, 32, 0.6, -8.6);
        ludger(cam, t, f, out, f >= HIDUP2 ? "relief" : "dazed", 32, 0, -8.6, 0, f >= MENEMUKAN ? 1 : 0, true, false, true);
        starFx(f, out, 32, 2.6, -8.6);
      } else if (f < AMERIKA) {
        // S7b: the circus wide — Ludger on the stage, the ringmaster beside him,
        // the crowd cheering around the stage
        ludger(cam, t, f, out, "grin", 98, 1, -25, 0, f >= BARNUM ? 1 : 0, true);
        ringmaster(cam, t, f, out, "grin", 95.5, -25, 1);
        circusCrowd(cam, t, f, out, "laugh", 1);
      } else {
        // S7c: the stage medium — Ludger BIG on the stage, grinning and waving;
        // the ringmaster + 4 of the crowd in front of the stage
        ludger(cam, t, f, out, "grin", 98, 1, -25, 0, 1, true);
        ringmaster(cam, t, f, out, "grin", 95.5, -25, 1);
        for (let k = 0; k < 4; k++) {
          const [x, z] = CIRCUS_CROWD[k];
          folk(cam, t, f, out, 60 + k, x, 0, z, "laugh", false, 0, 0, 1);
        }
      }
      break;
    default: break;
  }
  void DIA; void SELAMAT; void DELAPAN; void TAHUN1902; void PELEE; void LUDGER; void MALAM;
  void SEBUAH; void JENDELA; void GUNUNG; void PAGI; void AWAN; void PANAS; void CEPAT161;
  void DALAM; void TAPI; void HIDUP; void PINTU; void PANAS2; void MENAHAN;
  void TERIAK; void RUNTUHAN; void MEREKA; void SATU; void LUDGER2; void DIAMPUNI; void SIRKUS;
  void NYAWA; void KADANG; void TERBAIK;
  void viewOf; void fxNote; void KID; void D0;
  return out;
};
export type Stage = { places: Place[]; fx: FxPlace[] };
