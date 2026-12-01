// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for Winchester.
// Sarah Winchester (Victorian dress, grey bun), the medium (purple shawl), the carpenters
// (caps, hammers), the pale ghosts, and the museum visitors. Cards live on the NOINK layer
// so the world ink pass never outlines their quads.
// Every crowd is 4-6 people, never one lonely figure (Kondo 1 Des 2026).
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, townsfolk, fxPuff, fxStars, fxShadow, fxContact,
  Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import {
  FPS, D0, SHOTS, smooth, clamp01, DIED, MEDIUM, SPIRITS, NEVER, CARPENTERS, DOORS, THIRTEEN,
  LUCKILY, MONEY, UNLUCKILY, SHOOK, KNOCKED, SEALED, PUT, NAILS, TODAY, SPENT, GHOSTS_END,
  walkAwayAt, plankCarrierAt, ghostClimbAt, PORCH,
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
let LNAME: "day" | "golden" = "day";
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

const CONTACT: Record<"day" | "golden", [number, number, number]> = { day: [0.2, 0.21, 0.33], golden: [0.24, 0.2, 0.33] };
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
const SARAH: Outfit = { jacket: "#4a3a5a", pants: "#3b3f52", boots: "#2a2018", hat: "hair", hair: "#8a8078", dress: "#4a3a5a", skin: "#ffe2c2" };
const SEER: Outfit = { jacket: "#6a4a8a", pants: "#3b3f52", boots: "#2a2018", hat: "hair", hair: "#2a2018", dress: "#6a4a8a", skin: "#f5c9a0" };
const GHOST: Outfit = { jacket: "#e8e8ec", pants: "#d8d8dc", boots: "#c8c8cc", hat: "hair", hair: "#e8e8ec", dress: "#e8e8ec", skin: "#f2f2f2" };
const CARPENTER: Outfit = { jacket: "#7a5a3a", pants: "#3b3f52", boots: "#4a3426", hat: "cap", cap: "#7a5a3a" };
const GUIDE: Outfit = { jacket: "#2f5f6a", pants: "#2a2a30", boots: "#1a1a1a", hat: "tophat" };
const WALKER = (v: number) => townsfolk(v);

// ---------------- helpers ----------------
/** hammer strike 0 (raised) .. 1 (struck), a steady ~22 f cycle starting at `start` */
const hammerK = (f: number, start: number) => f < start ? 1 : q(Math.abs(2 * (((f - start) / 22) % 1) - 1), 6);

/** farm folk STROLLING the yard — they really walk: each one moves forward along a straight path
 *  from (x0, z0) to (x1, z1) across the shot, feet stepping while the body travels (no treadmill),
 *  then stands still once arrived. The side profile faces the walking direction. */
const yardWalkers = (cam: CamInfo, t: number, f: number, out: Stage, s: { a: number; b: number }, paths: [number, number, number, number, number][]) => {
  paths.forEach(([x0, z0, x1, z1, i], k) => {
    const u = smooth((f - s.a) / Math.max(1, s.b - s.a)); // 0 at the shot start, 1 at the shot end
    const x = x0 + (x1 - x0) * u, z = z0 + (z1 - z0) * u;
    const moving = u < 0.98;
    const dx = x1 - x0, dz = z1 - z0;
    // profile faces the walking direction: mirror when moving toward camera-left
    const mirror = dx * cam.right.x + dz * cam.right.z < 0;
    out.places.push(person(cam, { i, o: WALKER(k + 2), okey: `walk${k}` }, x, D0, z, { side: moving, mirror },
      { mode: "stand", expr: "neutral", blink: lidAt(t, i) },
      { mode: "march", phase: (t * 0.55 + k * 0.37) % 1, expr: "neutral", blink: lidAt(t, i) }));
    blob(out, x, D0, z);
  });
};

/** onlookers who STOP and look up at something impossible — the real reaction (shock when the
 *  door opens onto a drop, grin in the light-hearted callback). The first one points up. */
const lookUpCrowd = (cam: CamInfo, t: number, out: Stage, spots: [number, number, number][], expr: Expr) => {
  spots.forEach(([x, z, i], k) => {
    out.places.push(person(cam, { i, o: WALKER(k + 2), okey: `look${k}` }, x, D0, z, { side: false, mirror: false },
      { mode: "stand", expr, blink: lidAt(t, i), headTilt: -0.12, wave: k === 0 ? 1 : undefined }, {}));
    blob(out, x, D0, z);
  });
};

/** Sarah on the porch (deck top y = 0.18) */
const sarahOnPorch = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, headTilt = 0, x = 0.5) => {
  out.places.push(person(cam, { i: 900, o: SARAH, okey: "sarah" }, x, 0.18, PORCH[2], { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, 900, [MONEY / FPS, UNLUCKILY / FPS]), headTilt }, {}));
  blob(out, x, 0.18, PORCH[2]);
};

/** a carpenter hammering at the nail board (S3b/S3c): front view, the board hangs between him
 *  and the camera, so the hammer lands on the board — the nailing is SHOWN, not narrated. */
const hammerer = (cam: CamInfo, t: number, f: number, out: Stage, i: number, x: number, z: number, start: number) => {
  const k = hammerK(f, start);
  out.places.push(person(cam, { i, o: CARPENTER, okey: `ham${i}` }, x, D0, z, { side: false, mirror: false },
    { mode: "stand", expr: "stern", blink: lidAt(t, i), prop: ["hammer", k] },
    { mode: "stand", expr: "stern", blink: lidAt(t, i) }));
  blob(out, x, D0, z);
};

/** the four carpenters walking away across the yard (S7a) — forward +x, side view, the lead
 *  one's hammer is a world mesh until "put" (2371f), when it lands on the ground at his feet */
const walkAwayCrew = (cam: CamInfo, t: number, f: number, out: Stage) => {
  for (let k = 0; k < 4; k++) {
    const p = walkAwayAt(f, k), i = 920 + k;
    const mirror = cam.right.x < 0; // walking +x: mirror when +x is camera-left
    out.places.push(person(cam, { i, o: k === 0 ? CARPENTER : WALKER(k), okey: `away${k}` }, p.x, D0, p.z, { side: p.moving, mirror },
      { mode: "stand", expr: "neutral", blink: lidAt(t, i) },
      { mode: "march", phase: (t * 1.6 + k * 0.2) % 1, expr: "neutral", blink: lidAt(t, i) }));
    blob(out, p.x, D0, p.z);
  }
};

/** the 1906 earthquake dust: big soft puffs over the tower as it topples */
const quakeDustFx = (f: number, out: Stage) => {
  if (f >= KNOCKED + 2 && f < KNOCKED + 82) {
    const u = q((f - KNOCKED - 2) / 80, 30);
    out.fx.push({ key: `quakedust${u}`, cw: 400, ch: 400, draw: (p) => fxPuff(p, u), x: 10.5, y: 12, z: -20, w: 10, h: 8, soft: true });
    out.fx.push({ key: `quakedust2${u}`, cw: 400, ch: 400, draw: (p) => fxPuff(p, u), x: 0, y: 9, z: -18, w: 8, h: 6, soft: true });
  }
};

/** sparkle burst on the 13-pane window when "13" lands */
const thirteenFx = (f: number, out: Stage) => {
  if (f >= THIRTEEN && f < THIRTEEN + 39) {
    const u = q((f - THIRTEEN) / 39, 30);
    out.fx.push({ key: `thirteen${u}`, cw: 300, ch: 300, draw: (p) => fxStars(p, u), x: 3, y: 2.2, z: -4, w: 2.4, h: 2.4 });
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
      // the money shot: Sarah below the drop door, shocked, looking up at the OPEN door and
      // the drop (v2: the door is open from frame 0); two onlookers beside her stop and stare
      // up too (real reaction, nobody strolls on)
      out.places.push(person(cam, { i: 900, o: SARAH, okey: "sarah" }, 10.5, D0, 0.5, { side: false, mirror: false },
        { mode: "stand", expr: "shock", blink: lidAt(t, 900, [DOORS / FPS]), headTilt: -0.12 }, {}));
      blob(out, 10.5, D0, 0.5);
      lookUpCrowd(cam, t, out, [[8.8, 1.2, 901], [12.0, 1.2, 902]], "shock"); // close to Sarah, inside S1b's narrow 9:16 frame
      break;
    case "setting":
      // Sarah by the porch, the rifle on its stand beside her; her face falls at "died" (488f)
      out.places.push(person(cam, { i: 900, o: SARAH, okey: "sarah" }, 1, D0, -8, { side: false, mirror: false },
        { mode: "stand", expr: f >= DIED - 2 ? "nervous" : "neutral", blink: lidAt(t, 900, [DIED / FPS]), headTilt: f >= DIED - 2 ? 0.08 : 0 }, {}));
      blob(out, 1, D0, -8);
      yardWalkers(cam, t, f, out, s, [[-6, 18, -1, 16, 903], [8, 26, 12, 22, 904]]);
      break;
    case "action":
      if (f < 900) {
        // the medium tells Sarah: she points, Sarah goes shock at "spirits", and a pale
        // ghost stands behind her the whole time (foreshadowing, never moves)
        out.places.push(person(cam, { i: 905, o: SEER, okey: "medium" }, -2, D0, 1, { side: false, mirror: false },
          { mode: "stand", expr: "stern", blink: lidAt(t, 905, [MEDIUM / FPS]), wave: f >= MEDIUM - 2 ? 1 : undefined }, {}));
        blob(out, -2, D0, 1);
        out.places.push(person(cam, { i: 900, o: SARAH, okey: "sarah" }, -4, D0, 2, { side: false, mirror: false },
          { mode: "stand", expr: f >= NEVER - 2 ? "nervous" : f >= SPIRITS - 2 ? "shock" : "neutral",
            blink: lidAt(t, 900, [SPIRITS / FPS, NEVER / FPS]), headTilt: f >= SPIRITS - 2 ? -0.08 : 0 }, {}));
        blob(out, -4, D0, 2);
        out.places.push(person(cam, { i: 906, o: GHOST, okey: "ghost" }, -6.5, D0, -1, { side: false, mirror: false },
          { mode: "stand", expr: "dazed", blink: 0 }, {}));
        blob(out, -6.5, D0, -1);
      } else {
        // carpenters hammering day and night: two at the nail board, one up on the scaffold,
        // two at the lumber pile, one carrying a plank across the yard (S3c), Sarah pointing
        // at the house she keeps building
        hammerer(cam, t, f, out, 910, 9.3, -6.9, 900);
        hammerer(cam, t, f, out, 911, 10.7, -6.9, 912);
        const sk = hammerK(f, 924);
        out.places.push(person(cam, { i: 912, o: CARPENTER, okey: "scaf" }, 10.5, 2.2, -9, { side: false, mirror: false },
          { mode: "stand", expr: "stern", blink: lidAt(t, 912), prop: ["hammer", sk] },
          { mode: "stand", expr: "stern", blink: lidAt(t, 912) }));
        blob(out, 10.5, 2.2, -9);
        hammerer(cam, t, f, out, 913, 5.2, -5.2, 936);
        hammerer(cam, t, f, out, 914, 6.8, -5.2, 948);
        if (f >= 1080) {
          const pc = plankCarrierAt(f);
          const mirror = (12 * cam.right.x - 6 * cam.right.z) < 0;
          out.places.push(person(cam, { i: 915, o: CARPENTER, okey: "plank" }, pc.x, D0, pc.z, { side: pc.moving, mirror },
            { mode: "stand", expr: "neutral", blink: lidAt(t, 915) },
            { mode: "march", phase: (t * 1.6) % 1, expr: "neutral", blink: lidAt(t, 915) }));
          blob(out, pc.x, D0, pc.z);
          out.places.push(person(cam, { i: 900, o: SARAH, okey: "sarah" }, 0, D0, -8, { side: false, mirror: false },
            { mode: "stand", expr: "stern", blink: lidAt(t, 900), wave: 1 }, {}));
          blob(out, 0, D0, -8);
        }
      }
      break;
    case "snap":
      if (f < 1390) {
        // the stairs that climb into the ceiling — Sarah + visitors look up, shocked
        out.places.push(person(cam, { i: 900, o: SARAH, okey: "sarah" }, -13, D0, 0.5, { side: false, mirror: false },
          { mode: "stand", expr: "shock", blink: lidAt(t, 900), headTilt: -0.12 }, {}));
        blob(out, -13, D0, 0.5);
        lookUpCrowd(cam, t, out, [[-10, 1.5, 916], [-16, 1.5, 917]], "shock");
      } else if (f < 1471) {
        // the door that opens onto a solid wall — it swings open ON SCREEN, visitors point
        lookUpCrowd(cam, t, out, [[-21, 1, 918], [-18.5, 1.5, 919]], "shock");
      } else if (f < 1560) {
        // the window in the floor + the corridor that doubles back
        const spots: [number, number, number][] = [[2.5, 12.5, 920], [5.5, 12, 921], [4, 13.5, 922]];
        spots.forEach(([x, z, i], k) => {
          out.places.push(person(cam, { i, o: WALKER(k + 1), okey: `win${k}` }, x, D0, z, { side: false, mirror: false },
            { mode: "stand", expr: "nervous", blink: lidAt(t, i), wave: k === 0 ? 1 : undefined }, {}));
          blob(out, x, D0, z);
        });
      } else {
        // the balcony only inches wide + thirteen everywhere — Sarah points up at "13"
        out.places.push(person(cam, { i: 900, o: SARAH, okey: "sarah" }, 0.5, D0, -7, { side: false, mirror: false },
          { mode: "stand", expr: "shock", blink: lidAt(t, 900, [THIRTEEN / FPS]), headTilt: -0.12, wave: f >= THIRTEEN - 2 ? 1 : undefined }, {}));
        blob(out, 0.5, D0, -7);
        lookUpCrowd(cam, t, out, [[-3, -6, 923], [3, -6, 924]], "shock");
        thirteenFx(f, out);
      }
      break;
    case "deadpan":
      // "Luckily, Sarah had the money" — grin at the chest; "Unluckily, the house made no
      // sense at all" — nervous, staring at the stairs behind her
      sarahOnPorch(cam, t, f, out, f >= UNLUCKILY - 2 ? "nervous" : f >= MONEY - 2 ? "grin" : "neutral",
        f >= UNLUCKILY - 2 ? -0.08 : 0);
      out.places.push(person(cam, { i: 925, o: CARPENTER, okey: "rest" }, -2, 0.18, PORCH[2], { side: false, mirror: false },
        { mode: "stand", expr: "neutral", blink: lidAt(t, 925), prop: ["hammer", 1] }, {}));
      blob(out, -2, 0.18, PORCH[2]);
      break;
    case "explain":
      if (f < 2010) {
        // the quake: Sarah + carpenters in the yard look up as the tower topples
        out.places.push(person(cam, { i: 900, o: SARAH, okey: "sarah" }, -2, D0, 2, { side: false, mirror: false },
          { mode: "stand", expr: f >= SHOOK - 2 ? "shock" : "neutral", blink: lidAt(t, 900, [SHOOK / FPS]), headTilt: -0.12 }, {}));
        blob(out, -2, D0, 2);
        const spots: [number, number, number][] = [[-6, 4, 926], [2, 5, 927], [6, 3, 928]];
        spots.forEach(([x, z, i], k) => {
          out.places.push(person(cam, { i, o: k === 0 ? CARPENTER : WALKER(k + 3), okey: `quake${k}` }, x, D0, z, { side: false, mirror: false },
            { mode: "stand", expr: f >= SHOOK - 2 ? "shock" : "neutral", blink: lidAt(t, i, [SHOOK / FPS]), headTilt: -0.12 }, {}));
          blob(out, x, D0, z);
        });
        quakeDustFx(f, out);
      } else if (f < 2140) {
        // "She sealed the broken rooms shut" — the carpenter hammers planks over the side
        // door ON SCREEN, Sarah watches, another carpenter carries a plank away
        const k = hammerK(f, 2010);
        out.places.push(person(cam, { i: 929, o: CARPENTER, okey: "seal" }, -15, D0, -14, { side: false, mirror: false },
          { mode: "stand", expr: "stern", blink: lidAt(t, 929, [SEALED / FPS]), prop: ["hammer", k] },
          { mode: "stand", expr: "stern", blink: lidAt(t, 929) }));
        blob(out, -15, D0, -14);
        out.places.push(person(cam, { i: 900, o: SARAH, okey: "sarah" }, -13.2, D0, -12.3, { side: false, mirror: false },
          { mode: "stand", expr: "stern", blink: lidAt(t, 900, [SEALED / FPS]) }, {}));
        blob(out, -13.2, D0, -12.3);
        yardWalkers(cam, t, f, out, { a: 2010, b: 2140 }, [[-10, -12, -4, -12, 930]]);
      } else {
        // seven stories became four — Sarah + carpenters look at the shorter house
        out.places.push(person(cam, { i: 900, o: SARAH, okey: "sarah" }, 0, D0, -8, { side: false, mirror: false },
          { mode: "stand", expr: "grin", blink: lidAt(t, 900) }, {}));
        blob(out, 0, D0, -8);
        const spots: [number, number, number][] = [[-3, -6, 931], [3, -6, 932]];
        spots.forEach(([x, z, i], k) => {
          out.places.push(person(cam, { i, o: CARPENTER, okey: `four${k}` }, x, D0, z, { side: false, mirror: false },
            { mode: "stand", expr: "neutral", blink: lidAt(t, i) }, {}));
          blob(out, x, D0, z);
        });
      }
      break;
    case "consequence":
      if (f < 2380) {
        // the moment she died, the carpenters put down their tools and walked away
        walkAwayCrew(cam, t, f, out);
      } else if (f < 2470) {
        // nails half-hammered into the walls — visitors stop and point at the board
        const spots: [number, number, number][] = [[8.6, -5.2, 933], [12.4, -5.2, 934]];
        spots.forEach(([x, z, i], k) => {
          out.places.push(person(cam, { i, o: WALKER(k + 4), okey: `nail${k}` }, x, D0, z, { side: false, mirror: false },
            { mode: "stand", expr: "nervous", blink: lidAt(t, i, [NAILS / FPS]), wave: k === 0 ? 1 : undefined }, {}));
          blob(out, x, D0, z);
        });
      } else {
        // today, the house is a museum — visitors + a guide at the sign by the gate
        out.places.push(person(cam, { i: 935, o: GUIDE, okey: "guide" }, 2, D0, 27, { side: false, mirror: false },
          { mode: "stand", expr: "grin", blink: lidAt(t, 935, [TODAY / FPS]), wave: 1 }, {}));
        blob(out, 2, D0, 27);
        const spots: [number, number, Expr][] = [
          [-1, 28.5, "neutral"], [6, 28.5, "grin"], [-0.5, 26, "neutral"], [5.5, 26, "grin"],
        ];
        spots.forEach(([x, z, expr], k) => {
          const i = 936 + k;
          out.places.push(person(cam, { i, o: WALKER(k + 6), okey: `mus${k}` }, x, D0, z, { side: false, mirror: false },
            { mode: "stand", expr, blink: lidAt(t, i) }, {}));
          blob(out, x, D0, z);
        });
      }
      break;
    case "callback":
      if (f < 2720) {
        // the ghost climbs the thirteen stairs into the ceiling, calm as anything;
        // Sarah watches from below, grinning — the ghosts never complained about the stairs
        const g = ghostClimbAt(f);
        out.places.push(person(cam, { i: 940, o: GHOST, okey: "ghostclimb" }, g.x, g.y, g.z, { side: g.moving, mirror: false },
          { mode: "stand", expr: "grin", blink: 0 },
          { mode: "march", phase: (t * 1.2) % 1, expr: "grin", blink: 0 }));
        blob(out, g.x, g.y, g.z);
        out.places.push(person(cam, { i: 900, o: SARAH, okey: "sarah" }, -13, D0, 0.5, { side: false, mirror: false },
          { mode: "stand", expr: "grin", blink: lidAt(t, 900, [GHOSTS_END / FPS]), headTilt: -0.12 }, {}));
        blob(out, -13, D0, 0.5);
      } else {
        // the wide callback: Sarah, two ghosts, two visitors — echo of the hook
        out.places.push(person(cam, { i: 900, o: SARAH, okey: "sarah" }, -11, D0, 0, { side: false, mirror: false },
          { mode: "stand", expr: "grin", blink: lidAt(t, 900, [SPENT / FPS]) }, {}));
        blob(out, -11, D0, 0);
        out.places.push(person(cam, { i: 941, o: GHOST, okey: "ghost1" }, -14, D0, 1, { side: false, mirror: false },
          { mode: "stand", expr: "grin", blink: 0, wave: 1 }, {}));
        blob(out, -14, D0, 1);
        out.places.push(person(cam, { i: 942, o: GHOST, okey: "ghost2" }, -9, D0, 2, { side: false, mirror: false },
          { mode: "stand", expr: "grin", blink: 0 }, {}));
        blob(out, -9, D0, 2);
        const spots: [number, number, number][] = [[-6, 3, 943], [-16, 4, 944]];
        spots.forEach(([x, z, i], k) => {
          out.places.push(person(cam, { i, o: WALKER(k + 2), okey: `cb${k}` }, x, D0, z, { side: false, mirror: false },
            { mode: "stand", expr: "grin", blink: lidAt(t, i) }, {}));
          blob(out, x, D0, z);
        });
      }
      break;
    default: break;
  }
  void CARPENTERS; void LUCKILY; void viewOf;
  return out;
};
export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
