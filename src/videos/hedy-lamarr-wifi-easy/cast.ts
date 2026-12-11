// scilly-335-year-war — cast sprite 2.98D di dunia 3D dermaga Scilly.
// RAKA kapten/pencerita (jas navy kancing emas + kacamata bulat, menyatakan
// fakta), TOMMY skeptis (TOMMY_MAIN), ADMIRAL TROMP abad-17 (topi lebar
// berbulu putih, selempang oranye, kumis, pedang), ROY DUNCAN/ambassador 1986
// (jas modern), kerumunan pulau 10 orang 2.98D di harbour/signing.
// Lip-sync gated per pembicara (rakaTalking/tommyTalking); Miles talk=0.
import * as THREE from "three";
import {
  Pen, TOMMY_MAIN, apply298, fxShadow, fxContact,
  Outfit, Expr, FrontOpts, SideOpts, BackOpts,
} from "./toon-tommy";
import {
  bodyFront as bodyFrontRaka, bodySide as bodySideRaka, bodyBack as bodyBackRaka,
  RAKA, Pen as PenRaka,
} from "./toon-raka";
import { bodyFront, bodySide, bodyBack } from "./toon-tommy";
import {
  FPS, clamp01, SHOTS, castFor, lightAt, exprAt,
  tommyTalking, rakaTalking, rhubarbTalkAt,
} from "./story";
import { NOINK } from "./ink";
import { cardShade, blobMaterial, CARD_K } from "./cardshade";

type Entry = { cv: HTMLCanvasElement; tex: THREE.CanvasTexture; w: number; h: number };
export type Req = { key: string; w: number; h: number; k: number; draw: (p: Pen) => void; tex?: THREE.CanvasTexture; pen?: PenCtor };
export type PenCtor = new (g: CanvasRenderingContext2D) => Pen;
const makeEntry = (w: number, h: number): Entry => {
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter;
  return { cv, tex, w, h };
};
export class Pool {
  private live = new Map<string, Entry>();
  private free: Entry[] = [];
  private reqs: Req[] = [];
  req(key: string, w: number, h: number, k: number, draw: (p: Pen) => void, pen?: PenCtor) {
    const r: Req = { key: `${w}x${h}|${key}`, w, h, k, draw, pen };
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
        r.draw(new (r.pen ?? Pen)(g));
        e.tex.needsUpdate = true;
        this.live.set(key, e);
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
    } else { this.mat.map = t; this.soft.map = t; this.mesh.renderOrder = 0; }
  }
}

export type Place = {
  key: string; draw: (p: Pen) => void; x: number; y: number; z: number;
  scale?: number; mirror?: boolean; yaw?: number; roll?: number; sy?: number; size?: [number, number, number];
  pen?: PenCtor;
};
export type FxPlace = { key: string; cw: number; ch: number; draw: (p: Pen) => void; x: number; y: number; z: number; w: number; h: number; flat?: boolean; rot?: number; soft?: boolean; tilt?: number };
export type CamInfo = { pos: THREE.Vector3; right: THREE.Vector3; sun?: THREE.Vector3 };

const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const q = (v: number, n = 120) => Math.round(v * n) / n;
const seedOf = (i: number) => ((i * 5 + 3) % 7) + 1;
const tier = (d: number): [number, number, number] =>
  d < 3.2 ? [1080, 1800, 1.8] : d < 6.5 ? [720, 1200, 1.2] : d < 16 ? [360, 600, 0.6] : [180, 300, 0.3];

const SUN = new THREE.Vector3(0.5, 0.75, -0.4).normalize();
const tmp = new THREE.Vector3();
let LNAME: "day" | "calm" | "silver" | "golden" = "day";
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
const talkQ = (f: number) => rhubarbTalkAt(f);
const fkey = (o: object) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? q(v) : v));

type Who = { i: number; o: Outfit; okey: string; toon: "tommy" | "raka"; feather?: boolean; gown?: boolean };
const person = (cam: CamInfo, who: Who, x: number, y: number, z: number,
  view: { side: boolean; mirror: boolean; back?: boolean },
  fo: FrontOpts, so: SideOpts, bo?: BackOpts, scale = 1, roll = 0): Place & { tierKey: string } => {
  const d = cam.pos.distanceTo(tmp.set(x, y + 1.2, z)) / scale;
  const [w, h, k] = tier(d);
  const mirror = view.mirror, light = light2D(cam, mirror), seed = seedOf(who.i);
  const f2: FrontOpts = { ...fo, light, seed }, s2: SideOpts = { ...so, light, seed };
  const b2: BackOpts = { ...(bo ?? {}), light, seed };
  const key = (view.back ? `B|${who.okey}|${fkey(b2)}` : view.side ? `S|${who.okey}|${fkey(s2)}` : `F|${who.okey}|${fkey(f2)}`) + "|298";
  const ph = view.back ? (bo?.phase ?? 0) : view.side ? (so.phase ?? 0) : (fo.phase ?? 0);
  const md = view.back ? bo?.mode : view.side ? so.mode : fo.mode;
  const sy = md === "march" ? 1 + 0.03 * Math.cos(4 * Math.PI * ph) : 1;
  return {
    key, x, y, z, scale, mirror, tierKey: `${w}`, sy, ...(roll ? { roll } : {}),
    pen: who.toon === "raka" ? PenRaka : Pen,
    draw: (p) => {
      if (who.toon === "raka") {
        if (view.back) bodyBackRaka(p, who.o, b2); else if (view.side) bodySideRaka(p, who.o, s2); else bodyFrontRaka(p, who.o, f2);
      } else {
        if (view.back) bodyBack(p, who.o, b2); else if (view.side) bodySide(p, who.o, s2); else bodyFront(p, who.o, f2);
      }
      if (who.gown && !view.side && !view.back) {
        // Raka-as-Hedy: rambut gelombang Hollywood + gaun glam merah + kalung
        const g = p.g; g.fillStyle = "#241a12"; g.strokeStyle = "#100a06"; g.lineWidth = 5;
        for (const sx of [196, 404]) { g.beginPath(); g.ellipse(sx, 205, 42, 105, sx < 300 ? 0.18 : -0.18, 0, Math.PI * 2); g.fill(); g.stroke(); }
        g.beginPath(); g.ellipse(300, 92, 118, 58, 0, Math.PI, Math.PI * 2); g.fill(); g.stroke();
        g.strokeStyle = "#5a4632"; g.lineWidth = 6;
        for (const sx of [205, 395]) for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(sx, 150 + i * 62, 26, 0.4, 2.6); g.stroke(); }
        g.fillStyle = "#b02040"; g.strokeStyle = "#5e0f22"; g.lineWidth = 6;
        g.beginPath(); g.moveTo(238, 430); g.lineTo(362, 430); g.lineTo(452, 905); g.lineTo(148, 905); g.closePath(); g.fill(); g.stroke();
        g.fillStyle = "#d93a5e"; g.beginPath(); g.moveTo(262, 430); g.lineTo(330, 430); g.lineTo(392, 905); g.lineTo(300, 905); g.closePath(); g.fill();
        g.fillStyle = "#ffd95a"; for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(258 + i * 14, 392 + Math.sin(i / 6 * Math.PI) * 20, 7, 0, Math.PI * 2); g.fill(); }
      }
      if (who.feather && !view.side && !view.back) {
        // bulu putih besar di topi lebar Admiral Tromp
        const g = p.g; g.fillStyle = "#f7f2df"; g.strokeStyle = "#1a1410"; g.lineWidth = 5;
        g.beginPath(); g.ellipse(356, 102, 19, 66, 0.5, 0, Math.PI * 2); g.fill(); g.stroke();
        g.strokeStyle = "#c9b98a"; g.lineWidth = 4;
        g.beginPath(); g.moveTo(326, 160); g.quadraticCurveTo(356, 102, 384, 44); g.stroke();
      }
      apply298(p);
    },
    size: [w, h, k],
  };
};

const CONTACT: Record<string, [number, number, number]> = {
  day: [0.18, 0.18, 0.2], calm: [0.2, 0.19, 0.28], silver: [0.16, 0.16, 0.2], golden: [0.22, 0.18, 0.14],
};
const toSrgb = (v: number) => { const c = clamp01(v); return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055; };
const hexOf = (c: [number, number, number], k: number) => "#" + c.map((v) => Math.round(255 * toSrgb(1 - (1 - v) * k)).toString(16).padStart(2, "0")).join("");
const blob = (out: Stage, x: number, y: number, z: number, sc = 1, k = 1) => {
  const hl = Math.hypot(SUN.x, SUN.z) || 1, ox = -SUN.x / hl, oz = -SUN.z / hl, rot = Math.atan2(-ox, -oz);
  const cc = hexOf(CONTACT[LNAME], k);
  out.fx.push({ key: `blob|contact|${cc}`, cw: 128, ch: 128, draw: (p) => fxContact(p, cc), x: x + ox * 0.03 * sc, y: y + 0.022, z: z + oz * 0.03 * sc,
    w: 0.52 * sc, h: 0.4 * sc, flat: true, rot });
  void fxShadow;
};

// ---- kostum ----
const TOMMY_O: Outfit = { ...TOMMY_MAIN };
const { pocketSquare: _ps, tie: _tie, ...RAKA_BASE } = RAKA;
const RAKA_O: Outfit = { ...RAKA_BASE, jacket: "#b02040", shirt: "#b02040", dress: "#b02040", pants: "#7a1430", boots: "#14100f", buttons: "#ffd95a", glasses: true, shine: true, hat: "hair", hair: "#241a12" };
// Admiral Tromp abad-17: jas gelap, selempang oranye Belanda, topi lebar berbulu, kumis
const ANTHEIL_O: Outfit = { jacket: "#2c2118", shirt: "#f2e7cf", scarf: "#7a1f2b", pants: "#3a2c1c", boots: "#1c1410", hat: "hair", hair: "#4a3426", skin: "#f5c9a0", moustache: "#4a3426", buttons: "#d9b45a", glasses: true };
// Roy Duncan / ambassador 1986: jas modern biru tua + dasi
const OFFICER_O: Outfit = { jacket: "#1c2a4a", shirt: "#ffffff", scarf: "#1c2a4a", pants: "#22304f", boots: "#14100f", hat: "cap", cap: "#f2f2f2", skin: "#FFE0BD", buttons: "#d9b45a" };
const JAMMER_O: Outfit = { jacket: "#3a3a3a", shirt: "#8c1f30", scarf: "#8c1f30", pants: "#2a2a2a", boots: "#14100f", hat: "cap", cap: "#8c1f30", skin: "#E8B88A", moustache: "#241a12", buttons: "#9aa4ae" };
// kerumunan pulau Scilly (nelayan/warga) — semua 2.98D
const CREW: Outfit[] = [
  { jacket: "#2a6a9a", shirt: "#f2e7cf", pants: "#3a4250", boots: "#2e3440", skin: "#FFE0BD", hat: "cap", cap: "#c92430", scarf: "#f2e7cf" },
  { jacket: "#b03a2e", shirt: "#ffffff", pants: "#22304f", boots: "#2e3440", skin: "#E8B88A", hat: "hair", hair: "#241a12", scarf: "#ffffff" },
  { jacket: "#2a8a5a", shirt: "#f2d060", pants: "#3a3a3a", boots: "#2e3440", skin: "#c99067", hat: "cap", cap: "#2a7fd4", scarf: "#f2d060" },
  { jacket: "#e8a820", shirt: "#2a4a7a", pants: "#22304f", boots: "#2e3440", skin: "#FFE0BD", hat: "hair", hair: "#6a4a2a", scarf: "#2a4a7a" },
  { jacket: "#7a4a8a", shirt: "#ffffff", pants: "#3a2c3c", boots: "#2e3440", skin: "#f5c9a0", hat: "hair", hair: "#14100c", scarf: "#ffffff" },
];
const CREW_POS: [number, number][] = [[-4.2, -2.9], [-3.2, -3.3], [3.4, -3.2], [4.4, -2.8], [-4.8, -1.4], [4.9, -1.2], [-2.3, -3.6], [2.4, -3.6], [-5.2, 0.4], [5.3, 0.6]];

const actorFor = (cam: CamInfo, t: number, f: number, out: Stage, who: string,
  action: string, x: number, y: number, z: number) => {
  const expr = exprAt(who, f) as Expr;
  const talk = who === "raka" && rakaTalking(f) ? talkQ(f) : who === "tommy" && tommyTalking(f) ? talkQ(f) : 0;
  const seedI = who === "tommy" ? 2900 : who === "raka" ? 2901 : who === "antheil" ? 2902 : 2903;
  const phase = fq(f) / 66.7 + seedI * 0.001;
  const lie = false;
  const fo: FrontOpts = {
    mode: "stand", expr, blink: lie ? 1 : lidAt(t, seedI), phase, talk,
    ...(action === "point" || action === "armout" || action === "sign" ? { prop: "write" as const } : {}),
    ...(action === "wave" ? { wave: 0.4 + 0.4 * Math.sin(f * 0.35) } : {}),
    ...(action === "cross" ? { prop: "chest" as const } : {}),
    ...(action === "shock" ? { prop: "write" as const } : {}),
  };
  const so: SideOpts = { mode: "stand", talk };
  const bo: BackOpts = { mode: "stand", expr, blink: lidAt(t, seedI), phase, talk, look: 0 };
  const defs: Record<string, Who> = {
    tommy: { i: 2900, o: TOMMY_O, okey: "tommy-main", toon: "tommy" },
    raka: { i: 2901, o: RAKA_O, okey: "raka-hedy-gown", toon: "raka", gown: true },
    antheil: { i: 2902, o: ANTHEIL_O, okey: "antheil", toon: "tommy" },
    officer: { i: 2903, o: OFFICER_O, okey: "officer", toon: "tommy" },
    jammer: { i: 2904, o: JAMMER_O, okey: "jammer", toon: "tommy" },
  };
  const scale = who === "raka" ? 0.97 : who === "antheil" ? 0.99 : 1;
  void lie;
  const roll = 0;
  const xx = x;
  out.places.push(person(cam, defs[who], xx, y, z, { side: false, mirror: false }, fo, so, bo, scale, roll));
  blob(out, xx, y, z, scale);
};

export const stage = (id: number, t: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  LNAME = lightAt(f);
  findSun(cam, SUN);
  for (const m of castFor(id)) actorFor(cam, t, f, out, m.who, m.action, m.pos[0], m.pos[1], m.pos[2]);
  if (id === 15 || id === 25) {
    const zx = id === 25 ? 42 : 0;
    for (let k = 0; k < CREW_POS.length; k++) {
      const i = 3100 + k;
      out.places.push(person(cam, { i, o: CREW[k % CREW.length], okey: `crew${k % 5}`, toon: "tommy" },
        zx + CREW_POS[k][0] * 0.72, 0, CREW_POS[k][1] * 0.62, { side: false, mirror: false },
        { mode: "stand", expr: "neutral", blink: lidAt(t, i), phase: 1.11 + (k % 7) * 0.37, talk: 0 },
        { mode: "stand", talk: 0 }, { mode: "stand", expr: "neutral", blink: 0, phase: 1.11, look: 0 }, 0.95));
      blob(out, zx + CREW_POS[k][0] * 0.72, 0, CREW_POS[k][1] * 0.62, 0.95);
    }
  }
  return out;
};

export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
