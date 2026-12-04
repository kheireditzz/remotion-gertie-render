// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for Cut Nyak Dien.
// Cut Nyak Dien (Acehnese dress + headcloth, rencong at the waist + raised in hand
// via the ["knife", angle] prop — see referensi/cut-nyak-dien.jpg + rencong.jpg),
// Teuku Umar (dark high-collared tunic, gold buttons, red-patterned headwrap,
// rencong at the waist), Cut Gambang (young Acehnese girl), Pang Laot (old
// Acehnese commander), Governor Van Heutsz (Dutch officer, dark uniform, sash,
// sword), KNIL soldiers (RIFLEMAN: green jacket, shako, long rifle), Acehnese
// fighters (townsfolk) and the village crowds.
// Cards live on the NOINK layer so the world ink pass never outlines their quads.
// Every crowd is 6-9 people, never one lonely figure (Kondo 1 Des 2026).
// KUALITAS REFERENSI — VIDEO ES PUTER + STANDAR VISUAL REL KERETA: characters are BIG
// in frame (medium/close-up dominant, 60-70% of frame height) — the cameras in
// story.ts sit close for that; the cast here keeps everyone whole and readable at
// those distances. Wajah besar, ekspresi JELAS (kaget/senyum/takut).
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, townsfolk, KID, fxNote, fxBurst, fxStars, fxShadow, fxContact,
  Outfit, Expr, FrontOpts, SideOpts, RIFLEMAN, OFFICER,
} from "./toon";
import {
  FPS, D0, SHOTS, smooth, clamp01, V3,
  HOOK_END, YEAR, WAR26, CANNON, FOREST,
  BORN, OATH, MARRY, LEAD20,
  UMAR_FALLS, DAUGHTER, QUOTE, COMMAND, ATTACK, VANISH,
  LUCKILY, UNLUCKILY, ANALOGY, THOUSAND,
  PANG, SIEGE, RENCONG, JANGAN, SUMEDANG, TEACH, DIED,
  HERO1964, STREETS, NEVER, CTA,
  nyakAt, nyakPhase, umarAt, volleyAt,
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
/** Teuku Umar: dark high-collared tunic with gold buttons, red-patterned
 *  headwrap (cap), dark trousers, moustache — from referensi/teuku-umar-portrait.jpg */
const UMAR_O: Outfit = { jacket: "#23283e", pants: "#2e2a26", boots: "#2a2018", hat: "cap", cap: "#7a1f1f", hair: "#2a2018", skin: "#c98a5e", buttons: "#e8c45a", moustache: "#2a2018", sword: true };
/** Cut Nyak Dien YOUNG (S2-S3, 1848-1880): Acehnese dress + headcloth,
 *  dark hair — from referensi/cut-nyak-dien.jpg */
const NYAK_O: Outfit = { jacket: "#7a2e3a", pants: "#3b3f52", boots: "#5a3b2a", hat: "bonnet", hair: "#2a2018", skin: "#d8a878", dress: "#7a2e3a", sword: true };
/** Cut Nyak Dien OLD (S1, S4-S8, 1899-1908): same dress, grey hair, paler skin —
 *  the years of war show. Rencong at the waist (sword) + raised in hand (prop). */
const NYAK_OLD_O: Outfit = { jacket: "#6e2a35", pants: "#3b3f52", boots: "#5a3b2a", hat: "bonnet", hair: "#8a8a8a", skin: "#c99a72", dress: "#6e2a35", sword: true };
/** Cut Gambang: young Acehnese girl, kerudung, simple dress */
const GAMBANG_O: Outfit = { jacket: "#3f6a5a", pants: "#3b3f52", boots: "#5a3b2a", hat: "bonnet", hair: "#2a2018", skin: "#d8a878", dress: "#3f6a5a" };
/** Pang Laot: old Acehnese commander — dark tunic, white moustache, headwrap */
const PANGLAOT_O: Outfit = { jacket: "#3a3f52", pants: "#2e2a26", boots: "#2a2018", hat: "cap", cap: "#e8e0cc", hair: "#e8e0cc", skin: "#c98a5e", moustache: "#e8e0cc", sword: true };
/** Governor Van Heutsz: Dutch officer — dark navy, gold buttons,
 *  red sash, sword, tall shako (OFFICER base, darker jacket) */
const GOVERNOR_O: Outfit = { ...OFFICER, jacket: "#1e2a4a", pants: "#2e3440", skin: "#ffe2c2" };
/** KNIL soldiers: RIFLEMAN (green jacket, shako, long rifle) */
const DUTCH_O: Outfit = RIFLEMAN;
/** Acehnese fighters + villagers: townsfolk in varied outfits */
const FIGHTER = (v: number) => townsfolk(v);

/** the Meulaboh villagers: 14 people in two rows along the village path */
const VILLAGE_CROWD: [number, number][] = [
  [-118, 8], [-110, 12], [-102, 8], [-94, 12], [-86, 8], [-78, 12], [-70, 8],
  [-114, 16], [-106, 15], [-98, 16], [-90, 15], [-82, 16], [-74, 15], [-66, 16],
];
/** the Dutch troops standing at attention in the fort courtyard: 12 in rows */
const FORT_TROOPS: [number, number][] = [
  [-6, 8], [-2, 8], [2, 8], [6, 8], [10, 8], [14, 8],
  [-4, 12], [0, 12], [4, 12], [8, 12], [12, 12], [16, 12],
];
/** the Dutch closing in on Nyak Dien in the jungle (S1 hook): 3 soldiers */
const HOOK_DUTCH: [number, number][] = [[80, 6], [82, -2], [78, 10]];
/** the Acehnese fighters at the outpost palisade / in the jungle: 8 people */
const OUTPOST_FIGHTERS: [number, number][] = [
  [64, -6], [66, 4], [68, -2], [64, 8], [72, 6], [74, -4], [68, 10], [76, 2],
];
/** the Dutch surrounding Nyak Dien at the siege (S7b): 3 soldiers, all on the far
 *  side of Nyak from the S7b camera (which dollies (88,-4)->(80,2)) — QA stills v1:
 *  the old (84,-2) soldier stood 2.3 m from the lens and his giant head filled the
 *  bottom-right corner; nothing in this list is within 8 m of the camera path. */
const SIEGE_DUTCH: [number, number][] = [[76, 6], [74, 4], [77, 7]];
/** Nyak's students in Sumedang (S7c): 4 people around her (-80,4), all inside the
 *  narrow S7c look wedge (camera (-88,12)->(-79,4)) — QA stills v1 showed her
 *  teaching to an empty field because the village crowd stood behind the camera. */
const SUMEDANG_CROWD: [number, number][] = [[-82, 8], [-75, 2.5], [-74.5, -1], [-78, -1.5]];
/** Van Heutsz's column marching into the fort (S7a): 12 soldiers */
const COLUMN: [number, number][] = [
  [-22, 4], [-18, 6], [-14, 4], [-10, 6], [-6, 4], [-2, 6],
  [-20, 10], [-16, 12], [-12, 10], [-8, 12], [-4, 10], [0, 12],
];
/** the crowd by the street sign (S8): 12 villagers waving */
const STREET_CROWD: [number, number][] = [
  [-78, 2], [-74, 0], [-70, 2], [-66, 0], [-58, 4], [-58, 0],
  [-66, 12], [-72, 12], [-68, 10], [-64, 12], [-60, 10], [-56, 12], // (-62,2) occluded Umar at (-63,2); (-76,10) stood 5.6 m from the S8a lens (QA stills v2)
];

/** Cut Nyak Dien, wherever she is — the HERO of this video. Front-facing;
 *  march mode while she walks into the jungle (S5); rencong raised in hand
 *  (["knife", -0.6] prop) in the hook (S1) and at the siege (S7b); stern point
 *  (wave) for the martyr quote (S4b) and the "Jangan kau sentuh kulitku" shout. */
const nyak = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, old = true, wave = 0, rencong = false) => {
  const swaps = [HOOK_END / FPS, BORN / FPS, OATH / FPS, QUOTE / FPS, LUCKILY / FPS, UNLUCKILY / FPS, SIEGE / FPS, JANGAN / FPS, HERO1964 / FPS];
  const at = nyakAt(f);
  const walking = f >= 1186 && f < 1357;
  const o = old ? NYAK_OLD_O : NYAK_O;
  const okey = old ? "nyakOld" : "nyak";
  // NOTE (QA stills v2): when rencong is raised, wave MUST be undefined — in
  // toon.ts bodyFront the `wave !== undefined` arm branch runs BEFORE the prop
  // branch, so passing wave=0 with the knife prop drew a hanging arm and NO
  // blade. With wave undefined the ["knife", -0.6] prop raises the hand high
  // (k=0) with the steel blade up.
  out.places.push(person(cam, { i: 2710, o, okey }, at.x, at.y, at.z, { side: false, mirror: false },
    { mode: walking ? "march" : "stand", expr, blink: lidAt(t, 2710, swaps), wave: rencong ? undefined : wave, phase: nyakPhase(f), prop: rencong ? (["knife", -0.6] as const) : null }, {}));
  blob(out, at.x, at.y, at.z);
};
/** Cut Nyak Dien marching in side view (S5 gerilya): the tracking shot reads her
 *  stride in profile — dead side-on, no moonwalk. */
const nyakSide = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr) => {
  const at = nyakAt(f);
  out.places.push(person(cam, { i: 2710, o: NYAK_OLD_O, okey: "nyakOld" }, at.x, at.y, at.z, { side: true, mirror: false },
    {}, { mode: "march", expr, blink: lidAt(t, 2710, [COMMAND / FPS]), phase: nyakPhase(f) }));
  blob(out, at.x, at.y, at.z);
};
/** Teuku Umar: with Nyak in the village (S3), fallen in the ambush (S4). */
const umar = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, headTilt = 0, wave = 0) => {
  const swaps = [MARRY / FPS, LEAD20 / FPS, UMAR_FALLS / FPS];
  const at = umarAt(f);
  const mode = at.fallen ? "fall" : "stand";
  out.places.push(person(cam, { i: 2600, o: UMAR_O, okey: "umar" }, at.x, at.y, at.z, { side: false, mirror: false },
    { mode, expr, blink: lidAt(t, 2600, swaps), headTilt, wave, phase: 0 }, {}));
  if (!at.fallen) blob(out, at.x, at.y, at.z);
};
/** Cut Gambang: Nyak's teenage daughter, bowing her head and weeping (S4b) */
const gambang = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, z: number) => {
  out.places.push(person(cam, { i: 2720, o: GAMBANG_O, okey: "gambang" }, x, 0, z, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, 2720, [DAUGHTER / FPS, QUOTE / FPS]), headTilt: 0.4 }, {}));
  blob(out, x, 0, z);
};
/** Pang Laot: the old commander who reported Nyak's hiding place out of pity (S7b) */
const panglaot = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x: number, z: number) => {
  out.places.push(person(cam, { i: 2730, o: PANGLAOT_O, okey: "panglaot" }, x, 0, z, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, 2730, [PANG / FPS, SIEGE / FPS]), headTilt: 0.25 }, {}));
  blob(out, x, 0, z);
};
/** one Dutch soldier (KNIL), front-facing, rifle at hand */
const dutch = (cam: CamInfo, t: number, f: number, out: Stage, k: number, x: number, z: number, expr: Expr, march = false, phase = 0) => {
  const i = 2610 + k;
  out.places.push(person(cam, { i, o: DUTCH_O, okey: `dutch${k}` }, x, 0, z, { side: false, mirror: false },
    { mode: march ? "march" : "stand", expr, blink: lidAt(t, i, [UMAR_FALLS / FPS, SIEGE / FPS, JANGAN / FPS]), phase }, {}));
  blob(out, x, 0, z);
};
/** one Acehnese fighter, front-facing */
const fighter = (cam: CamInfo, t: number, f: number, out: Stage, k: number, x: number, z: number, expr: Expr, fall = false) => {
  const i = 2640 + k;
  out.places.push(person(cam, { i, o: FIGHTER(20 + k), okey: `fighter${k}` }, x, 0, z, { side: false, mirror: false },
    { mode: fall ? "fall" : "stand", expr, blink: lidAt(t, i, [UMAR_FALLS / FPS, ATTACK / FPS]) }, {}));
  if (!fall) blob(out, x, 0, z);
};
/** one villager, front-facing */
const villager = (cam: CamInfo, t: number, f: number, out: Stage, k: number, x: number, z: number, expr: Expr, wave = 0) => {
  const i = 2670 + k;
  out.places.push(person(cam, { i, o: FIGHTER(40 + k), okey: `villager${k}` }, x, 0, z, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, i, [CTA / FPS, STREETS / FPS]), wave }, {}));
  blob(out, x, 0, z);
};
/** Governor Van Heutsz (S7): the Dutch officer */
const governor = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, x = 13.5, z = -13, wave = 0) => {
  const swaps = [PANG / FPS, SIEGE / FPS];
  out.places.push(person(cam, { i: 2700, o: GOVERNOR_O, okey: "governor" }, x, 0, z, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, 2700, swaps), wave }, {}));
  blob(out, x, 0, z);
};
/** muzzle-flash puffs when the Dutch fire in the S4 ambush (3 volleys) */
const volleyFx = (f: number, out: Stage) => {
  const v = volleyAt(f);
  if (v <= 0.01) return;
  for (const [x, z] of [[97, -3], [104, 4], [101, 1]] as const) {
    out.fx.push({
      key: `volley${Math.round(v * 10)}`, cw: 300, ch: 300,
      draw: (p) => fxBurst(p, 0.5, "#fff3b0"),
      x, y: 1.6, z, w: 1.2, h: 1.2, soft: true,
    });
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
      // S1: Nyak's face BIG, rencong raised, the Dutch closing in behind her
      nyak(cam, t, f, out, "stern", true, 0, true);
      HOOK_DUTCH.forEach(([x, z], k) => dutch(cam, t, f, out, 50 + k, x, z, "stern"));
      break;
    case "setting": {
      // Meulaboh village + the fort: villagers, the Dutch column, the cannons.
      // Faces turn grave as the war is counted (WAR26 -> nervous, FOREST -> shock)
      const expr: Expr = f < WAR26 ? "neutral" : f < FOREST ? "nervous" : "shock";
      VILLAGE_CROWD.forEach(([x, z], k) => villager(cam, t, f, out, k, x, z, expr));
      FORT_TROOPS.slice(0, 6).forEach(([x, z], k) => dutch(cam, t, f, out, 20 + k, x, z, f >= CANNON ? "stern" : "neutral", f >= CANNON, (f / 30) * 0.5));
      nyak(cam, t, f, out, "neutral", true, 0, false);
      break;
    }
    case "action":
      if (f < 540) {
        // S3a: young Nyak + Umar planning the guerrilla in the village
        nyak(cam, t, f, out, f >= OATH ? "stern" : "neutral", false, 0, false);
        umar(cam, t, f, out, f >= MARRY ? "grin" : "stern", 0, 0);
        OUTPOST_FIGHTERS.slice(0, 4).forEach(([x, z], k) => fighter(cam, t, f, out, k, x - 140, z, "stern"));
      } else {
        // S3b: the two of them with the fighters marching along the village path
        nyak(cam, t, f, out, "grin", false, 1, false);
        umar(cam, t, f, out, "grin", 0, 1);
        OUTPOST_FIGHTERS.slice(0, 6).forEach(([x, z], k) => fighter(cam, t, f, out, k, x - 140, z, "laugh"));
        VILLAGE_CROWD.slice(0, 6).forEach(([x, z], k) => villager(cam, t, f, out, k, x, z, "laugh", 1));
      }
      break;
    case "fall": {
      // S4a: the jungle ambush — Umar falls as the Dutch fire (muzzle flashes);
      // S4b: Nyak points sternly (the martyr quote) as Gambang bows her head
      if (f < 943) {
        umar(cam, t, f, out, "pained", 0, 0);
        volleyFx(f, out);
        // QA stills v1: the old Dutch (94,4)/(96,-4) stood behind the S4a camera, so the
        // ambush read as "Umar alone in an empty field". Now one fires from the left
        // foreground (97,-3, 8 deg off-axis) and one from beyond Umar (104,4, 2 deg).
        dutch(cam, t, f, out, 70, 97, -3, "stern");
        dutch(cam, t, f, out, 71, 104, 4, "stern");
        fighter(cam, t, f, out, 3, 104, 6, "shock");
        fighter(cam, t, f, out, 4, 96, 8, "shock");
      } else {
        nyak(cam, t, f, out, "stern", true, 1, false);
        gambang(cam, t, f, out, "pained", 105, 6);
        fighter(cam, t, f, out, 5, 98, 8, "pained");
        fighter(cam, t, f, out, 6, 106, 2, "pained");
      }
      break;
    }
    case "gerilya":
      // S5: Nyak marches into the jungle in dead side view; fighters beside her
      // (north side, clear of her walking line), the Dutch post behind — the
      // ambush, then the vanish
      nyakSide(cam, t, f, out, "stern");
      [[58, -5], [62, -6], [66, -4], [70, -5]].forEach(([x, z], k) => fighter(cam, t, f, out, k, x, z, "stern"));
      dutch(cam, t, f, out, 30, 58, 10, "nervous");
      dutch(cam, t, f, out, 31, 62, -8, "nervous");
      break;
    case "snap":
      // S6: dawn in the jungle clearing — Nyak ALONE, the smile gone, sight fading
      nyak(cam, t, f, out, "stern", true, 0, false);
      break;
    case "consequence":
      if (f < 1878) {
        // S7a: Van Heutsz's big column marches through the fort gate (the
        // consequence of Pang Laot's report)
        governor(cam, t, f, out, "stern", 4, 4);
        COLUMN.forEach(([x, z], k) => dutch(cam, t, f, out, 60 + k, x, z, "stern", true, (f / 30) * 0.5 + k * 0.12));
      } else if (f < 2050) {
        // S7b: the siege — Nyak surrounded, rencong raised; Pang Laot stands sad
        // with the Dutch; the officer recoils at her shout (JANGAN)
        nyak(cam, t, f, out, f >= JANGAN ? "shock" : "stern", true, f >= JANGAN ? 1 : 0, true);
        SIEGE_DUTCH.forEach(([x, z], k) => dutch(cam, t, f, out, 70 + k, x, z, f >= JANGAN ? "shock" : "stern"));
        panglaot(cam, t, f, out, "pained", 72, 7); // QA stills v1: was (76,-2), 34 deg off-axis — out of frame
        governor(cam, t, f, out, "stern", 77, 3); // QA stills v1: was (84,-4), 2.6 m from the lens — giant head in the corner
      } else {
        // S7c: Sumedang — Nyak teaching her students among the houses, at peace
        nyak(cam, t, f, out, "neutral", true, 1, false);
        SUMEDANG_CROWD.forEach(([x, z], k) => villager(cam, t, f, out, k, x, z, "neutral"));
      }
      break;
    case "callback":
      if (f < NEVER) {
        // S8a: the street sign + the crowd waving; Nyak Dien stands proud
        nyak(cam, t, f, out, "grin", true, 1, false);
        STREET_CROWD.forEach(([x, z], k) => villager(cam, t, f, out, 30 + k, x, z, "laugh", 1));
      } else {
        // S8b: Nyak stands proud by the sign as the crowd cheers
        nyak(cam, t, f, out, "grin", true, 1, false);
        STREET_CROWD.forEach(([x, z], k) => villager(cam, t, f, out, 30 + k, x, z, "laugh", 1));
      }
      break;
    default: break;
  }
  void HOOK_END; void YEAR; void WAR26; void CANNON; void FOREST;
  void BORN; void OATH; void MARRY; void LEAD20;
  void UMAR_FALLS; void DAUGHTER; void QUOTE; void COMMAND; void ATTACK; void VANISH;
  void LUCKILY; void UNLUCKILY; void ANALOGY; void THOUSAND;
  void PANG; void SIEGE; void RENCONG; void JANGAN; void SUMEDANG; void TEACH; void DIED;
  void HERO1964; void STREETS; void NEVER; void CTA;
  void nyakAt; void umarAt;
  void viewOf; void fxNote; void KID; void D0;
  return out;
};
export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
