// Cast & 2D effects for 90s TsunamiEasy (8 shots, hill height y=8m).
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, townsfolk, KID, fxSplash, fxRing, fxContact,
  Outfit, Expr, FrontOpts, SideOpts,
} from "../alaska-quake-easy/toon";
import { NOINK } from "../alex-honnold-easy/ink";
import { cardShade, blobMaterial, CARD_K } from "../alex-honnold-easy/cardshade";
import { FPS, D0, SHOTS, clamp01, TsunamiState } from "./story";

type Entry = { cv: HTMLCanvasElement; tex: THREE.CanvasTexture; w: number; h: number };
export type Req = { key: string; w: number; h: number; k: number; draw: (p: Pen) => void; tex?: THREE.CanvasTexture };
const makeEntry = (w: number, h: number): Entry => {
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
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
    for (const r of this.reqs) {
      const l = want.get(r.key);
      if (l) l.push(r); else want.set(r.key, [r]);
    }
    for (const [key, e] of this.live) if (!want.has(key)) { this.live.delete(key); this.free.push(e); }
    for (const [key, rs] of want) {
      let e = this.live.get(key);
      if (!e) {
        const r = rs[0], i = this.free.findIndex((x) => x.w === r.w && x.h === r.h);
        e = i >= 0 ? this.free.splice(i, 1)[0] : makeEntry(r.w, r.h);
        const g = e.cv.getContext("2d")!;
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.clearRect(0, 0, e.w, e.h);
        g.setTransform(r.k, 0, 0, r.k, 0, 0);
        r.draw(new Pen(g));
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
    } else {
      this.mat.map = t; this.soft.map = t; this.mesh.renderOrder = 0;
    }
  }
}

export type Place = {
  key: string; draw: (p: Pen) => void; x: number; y: number; z: number;
  scale?: number; mirror?: boolean; size?: [number, number, number];
};
export type FxPlace = {
  key: string; cw: number; ch: number; draw: (p: Pen) => void;
  x: number; y: number; z: number; w: number; h: number; flat?: boolean; rot?: number; soft?: boolean;
};
export type CamInfo = { pos: THREE.Vector3; right: THREE.Vector3; sun?: THREE.Vector3 };
export type Stage = { places: Place[]; fx: FxPlace[] };

const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const q = (v: number, n = 120) => Math.round(v * n) / n;
const seedOf = (i: number) => ((i * 5 + 3) % 7) + 1;
const tier = (d: number): [number, number, number] =>
  d < 3.2 ? [1080, 1800, 1.8] : d < 6.5 ? [720, 1200, 1.2] : d < 16 ? [360, 600, 0.6] : [180, 300, 0.3];

const tmp = new THREE.Vector3();
const light2D = (cam: CamInfo, mirror: boolean) => {
  const sun = cam.sun ?? new THREE.Vector3(0.5, 0.75, -0.4).normalize();
  const sx = sun.dot(cam.right) * (mirror ? -1 : 1), sy = -sun.y;
  return Math.round(Math.atan2(sy, sx) / (Math.PI / 4)) * (Math.PI / 4);
};

const LID = [0.5, 1, 1, 0.5];
const lidAt = (t: number, i: number) => {
  const f = Math.round(t * FPS);
  let s = Math.round(-60 * hh(i, 9));
  for (let n = 0; s <= f && n < 400; n++) {
    const k = f - s;
    if (k >= 0 && k < 4) return LID[k];
    s += Math.round(15 + 54 * hh(i * 31 + n, 13));
  }
  return 0;
};
const fkey = (o: object) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? q(v) : v));
const FOLK = [0, 1, 2, 3, 4, 5].map((v) => townsfolk(v));

const person = (
  cam: CamInfo, i: number, o: Outfit, okey: string,
  x: number, y: number, z: number,
  view: { side: boolean; mirror: boolean },
  fo: FrontOpts, so: SideOpts, scale = 1
): Place => {
  const d = cam.pos.distanceTo(tmp.set(x, y + 1.2, z)) / scale;
  const [w, h, k] = tier(d);
  const mirror = view.side && view.mirror, light = light2D(cam, mirror), seed = seedOf(i);
  const f2: FrontOpts = { ...fo, light, seed }, s2: SideOpts = { ...so, light, seed };
  const key = view.side ? `S|${okey}|${fkey(s2)}` : `F|${okey}|${fkey(f2)}`;
  return {
    key, x, y, z, scale, mirror,
    draw: (p) => (view.side ? bodySide(p, o, s2) : bodyFront(p, o, f2)),
    size: [w, h, k],
  };
};

const blob = (out: Stage, x: number, y: number, z: number, sc = 1) => {
  out.fx.push({
    key: "blob|day|1", cw: 128, ch: 64,
    draw: (p) => fxContact(p, "#343654", "#6b709e", 1),
    x, y: y + 0.04, z, w: 0.72 * sc, h: 0.36 * sc, flat: true,
  });
};

export const hillYAt = (z: number) => {
  if (z <= 16) return 0;
  if (z >= 25) return 8.0;
  const u = (z - 16) / 9;
  return 8.0 * u * u * (3 - 2 * u);
};

export const stage = (id: number, _f: number, st: TsunamiState, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1];
  const t = st.t;

  switch (s.crowd) {
    case "hook": {
      const spots: [number, number, boolean][] = [[-3.2, -5.5, false], [-0.8, -6.5, false], [1.6, -6.0, true], [3.6, -4.8, false]];
      spots.forEach(([x, z, isKid], idx) => {
        const sc = isKid ? 0.72 : 1;
        out.places.push(person(cam, 5 + idx, isKid ? KID : FOLK[idx % 6], isKid ? "kid" : `f${idx % 6}`, x, D0, z,
          { side: false, mirror: false }, { mode: "stand", expr: "shock", blink: lidAt(t, 5 + idx) }, {}, sc));
        blob(out, x, D0, z, sc);
      });
      break;
    }
    case "setting": {
      const walkers: [number, number, number, boolean][] = [
        [-4.0, 0.5, 1.5, false], [-1.0, 1.0, 0.5, false], [2.0, 0.2, 1.2, true], [4.5, 0.8, 0.0, false],
      ];
      walkers.forEach(([x0, z, dir, isKid], idx) => {
        const x = x0 + Math.sin(t * 0.4 + idx) * 2.0;
        const sc = isKid ? 0.72 : 1;
        out.places.push(person(cam, 8 + idx, isKid ? KID : FOLK[idx % 6], isKid ? "kid" : `f${idx % 6}`, x, D0, z,
          { side: false, mirror: dir < 0 }, { mode: "stand", expr: "smile", blink: lidAt(t, 8 + idx) }, {}, sc));
        blob(out, x, D0, z, sc);
      });
      break;
    }
    case "recede": {
      const spots: [number, number, boolean][] = [[-2.5, -6, false], [0.2, -7.2, false], [2.4, -6.2, true], [4.2, -5.0, false]];
      spots.forEach(([x, z, isKid], idx) => {
        const expr: Expr = t < 23.0 ? "neutral" : "shock";
        const sc = isKid ? 0.72 : 1;
        out.places.push(person(cam, 10 + idx, isKid ? KID : FOLK[idx % 6], isKid ? "kid" : `f${idx % 6}`, x, D0, z,
          { side: false, mirror: false }, { mode: "stand", expr, blink: lidAt(t, 10 + idx) }, {}, sc));
        blob(out, x, D0, z, sc);
      });
      break;
    }
    case "cutaway": {
      if (t >= 36.5 && t < 41.5) {
        const u = clamp01((t - 36.5) / 2.6);
        out.fx.push({
          key: `ring${q(u, 30)}`, cw: 600, ch: 600,
          draw: (p) => fxRing(p, q(u, 30)),
          x: 4, y: 1.8 + st.faultLift + 4.0, z: -52, w: 12 * (0.4 + u), h: 12 * (0.4 + u), flat: true,
        });
      }
      break;
    }
    case "run": {
      const runners: [number, number, number, boolean][] = [
        [-3.0, 2, 25, false], [-0.8, 4, 26.5, false], [1.4, 1, 27, true], [3.4, 3, 25.5, false], [-4.4, 5, 28, false],
      ];
      runners.forEach(([x, z0, z1, isKid], idx) => {
        const z = z0 + (z1 - z0) * st.runU;
        const y = hillYAt(z);
        const phase = (t * 2.5 + idx * 0.21) % 1;
        const outfit = isKid ? KID : FOLK[idx % 6];
        const okey = isKid ? "kid" : `f${idx % 6}`;
        const sc = isKid ? 0.72 : 1;
        out.places.push(person(cam, 20 + idx, outfit, okey, x, y, z,
          { side: true, mirror: false },
          { mode: "stand", expr: "shock", blink: lidAt(t, 20 + idx) },
          { mode: "march", phase, expr: "shock", stride: 0.9 }, sc));
        blob(out, x, y, z, sc);
      });
      if (st.waveLive) {
        const u = (t * 1.4) % 1;
        for (const [wx, s0] of [[-5, 1.1], [0, 1.3], [5, 1.0]] as const) {
          out.fx.push({
            key: `ws${q(u, 24)}`, cw: 800, ch: 800,
            draw: (p) => fxSplash(p, q(u, 24)),
            x: wx, y: st.waveH + 1.5, z: st.waveZ + 2.5, w: 7 * s0, h: 7 * s0,
          });
        }
      }
      break;
    }
    case "flood": {
      const safeSpots: [number, number, boolean][] = [
        [-2.8, 26.5, false], [-0.8, 27.2, false], [1.1, 26.8, true], [2.9, 27.5, false],
      ];
      safeSpots.forEach(([x, z, isKid], idx) => {
        const y = hillYAt(z);
        const outfit = isKid ? KID : FOLK[idx % 6];
        const okey = isKid ? "kid" : `f${idx % 6}`;
        const sc = isKid ? 0.72 : 1;
        out.places.push(person(cam, 40 + idx, outfit, okey, x, y, z,
          { side: false, mirror: false }, { mode: "stand", expr: "shock", blink: lidAt(t, 40 + idx) }, {}, sc));
        blob(out, x, y, z, sc);
      });
      const u = (t * 1.1) % 1;
      out.fx.push({ key: `flsp${q(u, 24)}`, cw: 800, ch: 800, draw: (p) => fxSplash(p, q(u, 24)), x: 0, y: st.floodY + 2.0, z: 4, w: 8, h: 8 });
      break;
    }
    case "explain": {
      const spots: [number, number, boolean][] = [
        [2.2, 27.5, false], [4.0, 28.0, true], [5.8, 27.2, false],
      ];
      spots.forEach(([x, z, isKid], idx) => {
        const y = hillYAt(z);
        const outfit = isKid ? KID : FOLK[(idx + 2) % 6];
        const okey = isKid ? "kid" : `f${(idx + 2) % 6}`;
        const sc = isKid ? 0.72 : 1;
        out.places.push(person(cam, 50 + idx, outfit, okey, x, y, z,
          { side: false, mirror: false }, { mode: "stand", expr: "stern", blink: lidAt(t, 50 + idx), wave: idx === 0 ? 1 : 0 }, {}, sc));
        blob(out, x, y, z, sc);
      });
      break;
    }
    case "callback": {
      const survivors: [number, number, boolean][] = [
        [-1.8, 27.0, false], [-0.2, 27.5, false], [1.4, 27.2, true], [2.8, 27.6, false],
      ];
      survivors.forEach(([x, z, isKid], idx) => {
        const y = hillYAt(z);
        const outfit = isKid ? KID : FOLK[idx % 6];
        const okey = isKid ? "kid" : `f${idx % 6}`;
        const sc = isKid ? 0.72 : 1;
        out.places.push(person(cam, 60 + idx, outfit, okey, x, y, z,
          { side: false, mirror: false },
          { mode: "stand", expr: idx % 2 === 0 ? "laugh" : "smile", blink: lidAt(t, 60 + idx), wave: 1 },
          {}, sc));
        blob(out, x, y, z, sc);
      });
      break;
    }
  }
  return out;
};
