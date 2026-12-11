// Video 128 cast — semua orang stickman 2.98D (Tommy+Raka duo di semua shot,
// Aitken/Jeffray wig Georgian meja terpisah, Heine engkol, perawat+bayi,
// penebang helm+hi-vis, orang latar era). Lip-sync 4,2Hz hanya saat dialog.
import * as THREE from "three";
import { Pen, TOMMY_MAIN, apply298, fxShadow, fxContact, Outfit, Expr, FrontOpts, SideOpts, BackOpts, bodyFront, bodySide, bodyBack } from "./toon-tommy";
import { bodyFront as bodyFrontRaka, bodySide as bodySideRaka, bodyBack as bodyBackRaka, RAKA, Pen as PenRaka } from "./toon-raka";
import { FPS, clamp01, rakaAt, tommyAt, rakaExpr, tommyExpr, talkAt, rakaTalking, tommyTalking, lightAt, FOREST_CREW, CLINIC_CREW, SHOP_CREW } from "./story";
import { NOINK } from "./ink";
import { cardShade, blobMaterial, CARD_K } from "./cardshade";

type Entry = { cv: HTMLCanvasElement; tex: THREE.CanvasTexture; w: number; h: number };
export type Req = { key: string; w: number; h: number; k: number; draw: (p: Pen) => void; tex?: THREE.CanvasTexture; pen?: PenCtor };
export type PenCtor = new (g: CanvasRenderingContext2D) => Pen;
const makeEntry = (w: number, h: number): Entry => {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter;
  return { cv, tex, w, h };
};
export class Pool {
  private live = new Map<string, Entry>(); private free: Entry[] = []; private reqs: Req[] = [];
  req(key: string, w: number, h: number, k: number, draw: (p: Pen) => void, pen?: PenCtor) {
    const r: Req = { key: `${w}x${h}|${key}`, w, h, k, draw, pen };
    this.reqs.push(r); return r;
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
        r.draw(new (r.pen ?? Pen)(g));
        e.tex.needsUpdate = true; this.live.set(key, e);
      }
      for (const r of rs) r.tex = e.tex;
    }
    this.reqs = [];
  }
}
const blank = (() => { const c = document.createElement("canvas"); c.width = c.height = 2; return new THREE.CanvasTexture(c); })();
export const SU = 0.00216;
const BODY = (() => { const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })();
const CARD = new THREE.PlaneGeometry(1, 1);
const ROOTS = new Set<THREE.Object3D>();
export class Actor {
  mesh: THREE.Mesh; mat: THREE.MeshLambertMaterial; dmat: THREE.MeshDepthMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D) {
    this.mat = cardShade(new THREE.MeshLambertMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide }));
    this.mat.alphaToCoverage = false;
    this.dmat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(BODY, this.mat);
    this.mesh.customDepthMaterial = this.dmat;
    this.mesh.onBeforeRender = (r) => { const rt = r.getRenderTarget(); CARD_K.uPx.value = (rt ? rt.height : r.domElement.height) / 1280; };
    this.mesh.castShadow = false; this.mesh.receiveShadow = true; this.mesh.visible = false;
    this.mesh.rotation.order = "YXZ"; this.mesh.renderOrder = 1; this.mesh.layers.set(NOINK);
    parent.add(this.mesh); ROOTS.add(parent);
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
    const t = this.r?.tex; if (!t) return;
    if (this.r!.key.includes("|blob|")) {
      if (t.generateMipmaps) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; }
      this.blob.map = t; this.mesh.material = this.blob; this.mesh.renderOrder = 0.5;
    } else { this.mat.map = t; this.soft.map = t; this.mesh.renderOrder = 0; }
  }
}
export type Place = { key: string; draw: (p: Pen) => void; x: number; y: number; z: number;
  scale?: number; mirror?: boolean; yaw?: number; sy?: number; size?: [number, number, number]; pen?: PenCtor };
export type FxPlace = { key: string; cw: number; ch: number; draw: (p: Pen) => void; x: number; y: number; z: number;
  w: number; h: number; flat?: boolean; rot?: number; soft?: boolean };
export type CamInfo = { pos: THREE.Vector3; right: THREE.Vector3; sun?: THREE.Vector3 };
export type Stage = { places: Place[]; fx: FxPlace[] };

const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const q = (v: number, n = 120) => Math.round(v * n) / n;
const tier = (d: number): [number, number, number] =>
  d < 3.2 ? [1080, 1800, 1.8] : d < 6.5 ? [720, 1200, 1.2] : d < 16 ? [360, 600, 0.6] : [180, 300, 0.3];
const SUN = new THREE.Vector3(0.5, 0.75, -0.4).normalize();
const tmp = new THREE.Vector3();
let LNAME = "day";
const findSun = (cam: CamInfo, out: THREE.Vector3) => {
  let best: THREE.DirectionalLight | null = null, err = Infinity;
  for (const r of ROOTS) {
    if (!r.parent) continue;
    let s: THREE.DirectionalLight | null = null;
    r.traverse((o) => { if (!s && o instanceof THREE.DirectionalLight && o.castShadow) s = o; });
    if (!s) continue;
    const d = tmp.copy((s as THREE.DirectionalLight).target.position).sub(cam.pos);
    const e = Math.abs(d.dot(cam.right)) / (d.length() || 1);
    if (e < err) { err = e; best = s; }
  }
  return best ? out.copy(best.position).sub(best.target.position).normalize() : out;
};
const light2D = (cam: CamInfo, mirror: boolean) => {
  const sx = SUN.dot(cam.right) * (mirror ? -1 : 1), sy = -SUN.y;
  return Math.round(Math.atan2(sy, sx) / (Math.PI / 4)) * (Math.PI / 4);
};
const LID = [0.5, 1, 1, 0.5];
const lidAt = (t: number, i: number) => {
  const f = Math.round(t * FPS);
  let s = Math.round(-60 * hh(i, 9));
  for (let n = 0; s <= f && n < 400; n++) {
    const k = f - s;
    if (k >= 0 && k < 4) return LID[k];
    s += Math.round(70 + 54 * hh(i * 31 + n, 13));
  }
  return 0;
};
const fq = (f: number) => Math.floor(f / 2.5) * 2.5;
const talkQ = (f: number) => Math.round(talkAt(f) * 2) / 2;
const fkey = (o: object) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? q(v) : v));

type Who = { i: number; o: Outfit; okey: string; toon: "tommy" | "raka" };
const person = (cam: CamInfo, who: Who, x: number, y: number, z: number,
  fo: FrontOpts, scale = 1, back = false): Place => {
  const d = cam.pos.distanceTo(tmp.set(x, y + 1.2, z)) / scale;
  const [w, h, k] = tier(d);
  const light = light2D(cam, false), seed = ((who.i * 5 + 3) % 7) + 1;
  const f2: FrontOpts = { ...fo, light, seed };
  const b2: BackOpts = { mode: "stand", expr: fo.expr, blink: fo.blink, phase: fo.phase, talk: 0, look: 0, light, seed };
  const key = (back ? `B|${who.okey}|${fkey(b2)}` : `F|${who.okey}|${fkey(f2)}`) + "|298";
  return { key, x, y, z, scale, size: [w, h, k], pen: who.toon === "raka" ? PenRaka : Pen,
    draw: (p) => {
      if (who.toon === "raka") { if (back) bodyBackRaka(p, who.o, b2); else bodyFrontRaka(p, who.o, f2); }
      else { if (back) bodyBack(p, who.o, b2); else bodyFront(p, who.o, f2); }
      apply298(p);
    } };
};
const toSrgb = (v: number) => { const c = clamp01(v); return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055; };
const hexOf = (c: [number, number, number], k: number) =>
  "#" + c.map((v) => Math.round(255 * toSrgb(1 - (1 - v) * k)).toString(16).padStart(2, "0")).join("");
const blob = (out: Stage, x: number, y: number, z: number, sc = 1) => {
  const hl = Math.hypot(SUN.x, SUN.z) || 1, ox = -SUN.x / hl, oz = -SUN.z / hl, rot = Math.atan2(-ox, -oz);
  const tail: [number, number, number] = LNAME === "golden" ? [0.5, 0.42, 0.4] : [0.42, 0.44, 0.62];
  const tc = hexOf(tail, 1);
  out.fx.push({ key: `blob|shadow|${tc}`, cw: 128, ch: 256, draw: (p) => fxShadow(p, tc),
    x: x + ox * 0.55 * sc, y: y + 0.018, z: z + oz * 0.55 * sc, w: 0.72 * sc, h: 1.7 * sc, flat: true, rot });
  const cc = hexOf([0.2, 0.19, 0.24], 1);
  out.fx.push({ key: `blob|contact|${cc}`, cw: 128, ch: 128, draw: (p) => fxContact(p, cc),
    x: x + ox * 0.03, y: y + 0.022, z: z + oz * 0.03, w: 0.52 * sc, h: 0.4 * sc, flat: true, rot });
};

// Outfits
const TOMMY_O: Outfit = { ...TOMMY_MAIN, jacket: "#6f7248", pants: "#4a4238", boots: "#3B2F2F",
  hat: "fedora", cap: "#6B6046", shirt: "#f2e8d5", scarf: "#9c4a2f", buttons: "#B08D3E" };
const RAKA_O: Outfit = { ...RAKA, jacket: "#22304f", shirt: "#f7f5ef", tie: "#7a1f2b",
  pocketSquare: "#f7f5ef", pants: "#2a2a30", boots: "#1e1e22", buttons: "#f7f5ef", shine: false };
// Dokter Georgian: wig putih (hair terang) + jas gelap panjang + rompi/jabot putih
const AITKEN_O: Outfit = { jacket: "#2e2a33", pants: "#3a3540", boots: "#1e1e22", skin: "#f2c69c",
  hat: "hair", hair: "#e8e2d4", shirt: "#f7f2e8", scarf: "#f7f2e8", buttons: "#c9a45c" };
const JEFFRAY_O: Outfit = { jacket: "#5a4030", pants: "#40342a", boots: "#241a12", skin: "#e8b88a",
  hat: "hair", hair: "#ded6c4", shirt: "#f2e8d5", scarf: "#f2e8d5", buttons: "#b08d3e", moustache: "#8a8074" };
const HEINE_O: Outfit = { jacket: "#333a44", pants: "#2a2e36", boots: "#1e1e22", skin: "#f2c69c",
  hat: "hair", hair: "#3a2a1a", shirt: "#f7f5ef", tie: "#2a2a30", buttons: "#c9cdd2" };
const NURSE_O: Outfit = { jacket: "#7a8a6a", dress: "#8a9a7a", pants: "#5a6a52", boots: "#4a3426",
  skin: "#FFE0BD", hat: "bonnet", cap: "#e8e0cc", scarf: "#f2e8d5" };
const LUMBER_O: Outfit = { jacket: "#d8c832", pants: "#3a4a5a", boots: "#2a2018", skin: "#e8b88a",
  hat: "cap", cap: "#e8641e", scarf: "#e8641e", buttons: "#f2f2f2" };
const CREW: Outfit[] = [
  { jacket: "#8c3b4a", dress: "#8c3b4a", pants: "#3b3f52", boots: "#4a3426", skin: "#FFE0BD", hat: "hair", hair: "#1f1a16" },
  { jacket: "#2a2a30", pants: "#2a2a30", boots: "#1e1e22", skin: "#E8B88A", hat: "fedora", cap: "#3a2f28", scarf: "#f2e8d5" },
  { jacket: "#3f6fb5", pants: "#3b3f52", boots: "#4a3426", skin: "#FFE0BD", hat: "cap", cap: "#2e4a7a" },
  { jacket: "#5d7a3a", dress: "#5d7a3a", pants: "#3b3f52", boots: "#4a3426", skin: "#E8B88A", hat: "bonnet", cap: "#d9c9a8" },
  { jacket: "#d86a2e", pants: "#3a4a5a", boots: "#2a2018", skin: "#c99067", hat: "cap", cap: "#e8641e" },
  { jacket: "#6a4a8a", pants: "#3b3f52", boots: "#4a3426", skin: "#FFE0BD", hat: "hair", hair: "#3a2a22" },
];

export const stage = (id: number, t: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  LNAME = lightAt(f);
  findSun(cam, SUN);
  const rak = rakaAt(f), tom = tommyAt(f);
  const sawPhase = (f % 36) / 36;
  const rakaProp: FrontOpts["prop"] =
    id === 1 || id === 13 || id === 14 ? ["grip", 0] :
    id === 5 ? ["saw", sawPhase] :
    id === 7 ? ["grip", 0] :
    id === 2 || id === 3 || id === 6 || id === 8 || id === 11 ? "write" : null;
  const tommyProp: FrontOpts["prop"] =
    id === 1 || id === 7 ? ["grip", 0] :
    id === 4 || id === 5 ? "chest" :
    id === 11 || id === 12 ? "write" : null;
  const walking = id === 14 && f < 2060;
  out.places.push(person(cam, { i: 2901, o: RAKA_O, okey: "raka", toon: "raka" }, rak[0], 0, rak[2],
    { mode: walking ? "stroll" : "stand", expr: rakaExpr(f) as Expr, blink: lidAt(t, 2901),
      phase: walking ? f / 22 : fq(f) / 66.7 + 2.22, talk: rakaTalking(f) ? talkQ(f) : 0, prop: rakaProp }, 0.97, id === 14));
  blob(out, rak[0], 0, rak[2], 0.97);
  out.places.push(person(cam, { i: 2900, o: TOMMY_O, okey: "tommy", toon: "tommy" }, tom[0], 0, tom[2],
    { mode: walking ? "stroll" : "stand", expr: tommyExpr(f) as Expr, blink: lidAt(t, 2900),
      phase: walking ? f / 22 + 0.5 : fq(f) / 66.7 + 1.11, talk: tommyTalking(f) ? talkQ(f) : 0, prop: tommyProp }, 1, id === 14));
  blob(out, tom[0], 0, tom[2], 1);

  const extra = (i: number, o: Outfit, okey: string, x: number, z: number, prop: FrontOpts["prop"] = null,
    expr: Expr = "neutral", scale = 1) => {
    out.places.push(person(cam, { i, o, okey, toon: "tommy" }, x, 0, z,
      { mode: "stand", expr, blink: lidAt(t, i), phase: fq(f) / 66.7 + i * 0.37, talk: 0, prop }, scale));
    blob(out, x, 0, z, scale);
  };
  const clinic = id >= 2 && id <= 10;
  if (clinic) {
    extra(2910, AITKEN_O, "aitken", -18.35, -2.35, id === 2 || id === 3 ? ["grip", 0] : "write");
    extra(2911, JEFFRAY_O, "jeffray", -13.15, -2.35, id === 6 ? ["grip", 0] : null);
    if (id === 9) extra(2912, HEINE_O, "heine", -15.5, -2.35, ["crank", (f % 45) / 45], "stern");
    if (id === 2 || id === 10) extra(2913, NURSE_O, "nurse", -14.80, -1.05, ["grip", 0], "grin", 0.95);
    CLINIC_CREW.forEach(([x, z], k) => extra(3100 + k, CREW[k % CREW.length], `crew${k % 4}`, x, z, null, "neutral", 0.95));
  }
  if (id === 1 || id === 12 || id === 13 || id === 14) {
    if (id >= 12) extra(2920, LUMBER_O, "lumber", id === 13 ? 1.28 : 2.7, id === 13 ? -2.7 : -2.5, id === 12 ? ["grip", 0] : null, id === 13 ? "shock" : "stern");
    FOREST_CREW.forEach(([x, z], k) => extra(3200 + k, CREW[(k + 2) % CREW.length], `crew${(k + 2) % 4}`, x, z, null, "neutral", 0.95));
  }
  if (id === 11) {
    extra(2921, LUMBER_O, "lumber", 18.6, -0.9, null, "neutral");
    SHOP_CREW.forEach(([x, z], k) => extra(3300 + k, CREW[(k + 1) % CREW.length], `crew${(k + 1) % 4}`, x, z, null, "neutral", 0.95));
  }
  void bodySide; void bodySideRaka;
  return out;
};
export { FPS };
