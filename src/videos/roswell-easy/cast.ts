// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for Roswell 1947.
// Mac Brazel (rancher, wide-brim hat, checked shirt), Sheriff George Wilcox (dark suit
// + star badge drawn as a top hat + moustache), Major Jesse Marcel (olive Army uniform),
// the soldiers who collect the wreckage, the Roswell townsfolk + reporters, and the
// modern UFO festival crowd. Cards live on the NOINK layer so the world ink pass never
// outlines their quads.
// Every crowd is 4-6 people, never one lonely figure (Kondo 1 Des 2026) — except the
// deliberate solitude beats: Brazel alone with the foil in the close-ups (S1a/S5b/S8b,
// the foil is the subject) and the clean balloon cutaway (S6, no people at all — like
// the es puter cutaway in the reference video).
// KUALITAS REFERENSI — VIDEO ES PUTER: characters are BIG in frame (medium/close-up
// dominant, 60-70% of frame height) — the cameras in story.ts sit close for that; the
// cast here keeps everyone whole and readable at those distances.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, townsfolk, soldier, KID, fxStars, fxShadow, fxContact,
  Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import {
  FPS, D0, SHOTS, smooth, clamp01, SAUCER, BACK, FOUND, WRECKAGE, SHINY, LOADED, SHERIFF,
  SOLDIERS, COLLECTED, SAUCER2, HEADLINE, BALLOON_W, LUCKILY, UNLUCKILY, BELIEVED, SPY,
  SOVIET, MUSEUM, FESTIVAL, MCDONALD_W, REMEMBER, ROSWELL2, FORTYSEVEN, ENDCARD_AT,
  brazelWalk, collectAt,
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
/** Mac Brazel, 1947 rancher: checked red shirt, jeans, boots, brown work cap
 *  (the toon hat set has no cowboy hat — the tophat read as a magician's hat) */
const BRAZEL_O: Outfit = { jacket: "#b5653f", pants: "#3b4a6b", boots: "#5a3b2a", hat: "cap", cap: "#6e4b33", hair: "#5a3b2a", skin: "#f5c9a0" };
/** Sheriff George Wilcox: dark suit, moustache, wide-brim hat */
const SHERIFF_O: Outfit = { jacket: "#2f3a4a", pants: "#2f3a4a", boots: "#1a1a1a", hat: "tophat", moustache: "#4a3426", skin: "#ecd0b6" };
/** Major Jesse Marcel, U.S. Army 1947: olive uniform, olive service cap */
const MARCEL_O: Outfit = { jacket: "#4a5a3a", pants: "#3d4440", boots: "#2a201a", hat: "cap", cap: "#4a5a3a", skin: "#ffe2c2" };
/** the soldiers: olive-green uniforms (toon soldier(), shako reads as a service cap
 *  at distance, moustache on some) */
const SOLDIER = (v: number) => soldier(v);
const WALKER = (v: number) => townsfolk(v);

/** Brazel's home position in the wreckage field (after his walk in S2b) */
const BRAZEL_HOME: [number, number] = [-0.3, -3.6];

/** Brazel standing (or walking) in the wreckage field. The hero foil piece is a 3D
 *  prop in the world (world.ts) — it rises into his hand at "wreckage" (373f), so the
 *  card itself needs no prop. No contact blob in the close-ups — the foil field
 *  hides the ground under him (a blob there would peek out oddly); blob() is called
 *  by the caller when he stands in the open. */
const brazelAt = (cam: CamInfo, t: number, f: number, out: Stage, expr: Expr, withBlob = false) => {
  const w = brazelWalk(f);
  const walking = f >= WRECKAGE && f < 550 && w.moving;
  const x = f < WRECKAGE ? -2.5 : w.x, z = f < WRECKAGE ? -5.5 : w.z;
  const dx = 2.2, dz = 1.9, mirror = dx * cam.right.x + dz * cam.right.z < 0;
  out.places.push(person(cam, { i: 2000, o: BRAZEL_O, okey: "brazel" }, x, D0, z, { side: walking, mirror },
    { mode: "stand", expr, blink: lidAt(t, 2000, [SAUCER / FPS, FOUND / FPS, WRECKAGE / FPS, REMEMBER / FPS]),
      headTilt: expr === "shock" ? -0.08 : 0 },
    { mode: "march", phase: (t * 1.6) % 1, expr, blink: lidAt(t, 2000) }));
  if (withBlob) blob(out, x, D0, z);
};

/** the soldiers march FORWARD (+x) across the wreckage field collecting pieces —
 *  no treadmill, feet stepping while the body travels */
const collectCrew = (cam: CamInfo, t: number, f: number, out: Stage) => {
  for (let k = 0; k < 4; k++) {
    const p = collectAt(f, k), i = 2010 + k;
    const mirror = cam.right.x < 0; // marching +x: mirror when +x is camera-left
    out.places.push(person(cam, { i, o: SOLDIER(k), okey: `soldier${k}` }, p.x, D0, p.z, { side: p.moving, mirror },
      { mode: "stand", expr: "neutral", blink: lidAt(t, i) },
      { mode: "march", phase: (t * 1.6 + k * 0.2) % 1, expr: "neutral", blink: lidAt(t, i) }));
    blob(out, p.x, D0, p.z);
  }
};

/** the festival crowd strolling the golden street toward the museum (S7a) */
const festivalCrowd = (cam: CamInfo, t: number, f: number, out: Stage) => {
  const paths: [number, number, number, number, number][] = [
    [36, -22, 40, -25, 2020], [38, -20, 42, -24, 2021], [34, -24, 38, -26, 2022], [44, -20, 46, -23, 2023],
    [40, -28, 43, -25, 2024], [47, -22, 45, -26, 2025],
  ];
  paths.forEach(([x0, z0, x1, z1, i], k) => {
    const u = smooth((f - 1648) / 180);
    const x = x0 + (x1 - x0) * u, z = z0 + (z1 - z0) * u;
    const moving = u < 0.98;
    const dx = x1 - x0, dz = z1 - z0;
    const mirror = dx * cam.right.x + dz * cam.right.z < 0;
    out.places.push(person(cam, { i, o: WALKER(k + 3), okey: `fest${k}` }, x, D0, z, { side: moving, mirror },
      { mode: "stand", expr: "smile", blink: lidAt(t, i) },
      { mode: "march", phase: (t * 0.55 + k * 0.37) % 1, expr: "smile", blink: lidAt(t, i) }));
    blob(out, x, D0, z);
  });
};

/** sparkle burst when Brazel lifts the foil at "wreckage" (373f) — the stars follow
 *  his hand (FIX: they used to float at his home position while he walked elsewhere) */
const foilSparkleFx = (f: number, out: Stage) => {
  if (f >= WRECKAGE && f < WRECKAGE + 30) {
    const u = q((f - WRECKAGE) / 30, 30);
    const w = brazelWalk(f);
    out.fx.push({ key: `foil${u}`, cw: 300, ch: 300, draw: (p) => fxStars(p, u), x: w.x, y: 1.7, z: w.z, w: 0.9, h: 0.9 }); // FIX: was 1.2 m — the stars filled half the frame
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
      // the money shot: the foil glittering from frame 0 (S1a is the foil close-up,
      // no people), the headline board (S1b, no people), then Brazel medium (S1c):
      // Brazel WHOLE in the field, SHOCKED at the strange wreckage, the foil in hand
      if (f >= 120) {
        out.places.push(person(cam, { i: 2000, o: BRAZEL_O, okey: "brazel" }, BRAZEL_HOME[0], D0, BRAZEL_HOME[1], { side: false, mirror: false },
          { mode: "stand", expr: f >= FOUND - 2 ? "smile" : "shock", blink: lidAt(t, 2000, [SAUCER / FPS, FOUND / FPS]), headTilt: -0.08 }, {}));
        blob(out, BRAZEL_HOME[0], D0, BRAZEL_HOME[1]);
      }
      break;
    case "setting":
      if (f < 373) {
        // the ranch wide: Brazel at the field edge with his son Vernon, looking out
        // over the wreckage — the world is the subject, people give it scale
        out.places.push(person(cam, { i: 2000, o: BRAZEL_O, okey: "brazel" }, -2.5, D0, -5.5, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 2000) }, {}));
        blob(out, -2.5, D0, -5.5);
        out.places.push(person(cam, { i: 2001, o: KID, okey: "vernon" }, -3.8, D0, -5.0, { side: false, mirror: false },
          { mode: "stand", expr: "shock", blink: lidAt(t, 2001, [FOUND / FPS]), headTilt: -0.1 }, {}));
        blob(out, -3.8, D0, -5.0);
      } else {
        // Brazel WALKS FORWARD across the field and picks up the foil ON SCREEN at
        // "wreckage" (373f) — sparkles as it comes up; Vernon watches, shocked
        brazelAt(cam, t, f, out, f >= SHINY - 2 ? "grin" : "shock", true);
        foilSparkleFx(f, out);
        out.places.push(person(cam, { i: 2001, o: KID, okey: "vernon" }, -3.8, D0, -5.0, { side: false, mirror: false },
          { mode: "stand", expr: "shock", blink: lidAt(t, 2001, [WRECKAGE / FPS]) }, {}));
        blob(out, -3.8, D0, -5.0);
      }
      break;
    case "action":
      if (f < 578) {
        // Brazel loads the wreckage into the truck bed ON SCREEN (the foil pieces fly
        // into the bed in the world at "loaded" 531f) — he stands by the truck, grinning
        out.places.push(person(cam, { i: 2000, o: BRAZEL_O, okey: "brazel" }, 3.5, D0, -1.0, { side: false, mirror: false },
          { mode: "stand", expr: f >= LOADED - 2 ? "grin" : "smile", blink: lidAt(t, 2000, [LOADED / FPS]) }, {}));
        blob(out, 3.5, D0, -1.0);
      } else if (f < 647) {
        // the sheriff's office: Brazel hands the foil to Sheriff Wilcox ON SCREEN at
        // "sheriff" (578f) — the foil passes between them in the world; the sheriff
        // takes it and stares, the deputy watches from the door
        out.places.push(person(cam, { i: 2000, o: BRAZEL_O, okey: "brazel" }, 39, D0, -26, { side: false, mirror: false },
          { mode: "stand", expr: f >= SHERIFF - 2 ? "neutral" : "smile", blink: lidAt(t, 2000, [SHERIFF / FPS]) }, {}));
        blob(out, 39, D0, -26);
        out.places.push(person(cam, { i: 2002, o: SHERIFF_O, okey: "sheriff" }, 41, D0, -26.5, { side: false, mirror: false },
          { mode: "stand", expr: f >= SHERIFF - 2 ? "shock" : "stern", blink: lidAt(t, 2002, [SHERIFF / FPS]) }, {}));
        blob(out, 41, D0, -26.5);
        out.places.push(person(cam, { i: 2003, o: WALKER(1), okey: "deputy" }, 44, D0, -25, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 2003) }, {}));
        blob(out, 44, D0, -25);
      } else {
        // the soldiers march FORWARD across the wreckage field collecting every piece
        // — no treadmill, feet stepping while the body travels; Brazel watches from
        // the field edge, pointing at the scattered pieces
        collectCrew(cam, t, f, out);
        out.places.push(person(cam, { i: 2000, o: BRAZEL_O, okey: "brazel" }, -5.5, D0, -5.5, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 2000, [SOLDIERS / FPS, COLLECTED / FPS]) }, {}));
        blob(out, -5.5, D0, -5.5);
      }
      break;
    case "snap":
      if (f < 967) {
        // the headline board fills the frame, a crowd of townsfolk + reporters reading
        // around it — the news running around the world
        const readers: [number, number, number, Outfit, string][] = [
          [38.5, -23.5, 2004, WALKER(2), "read1"], [45.5, -23.5, 2005, WALKER(4), "read2"],
          [39.5, -27.5, 2006, WALKER(0), "read3"], [44.5, -27.5, 2007, WALKER(5), "read4"],
          [42, -22.5, 2008, KID, "readkid"],
        ];
        readers.forEach(([x, z, i, o, key], k) => {
          out.places.push(person(cam, { i, o, okey: key }, x, D0, z, { side: false, mirror: false },
            { mode: "stand", expr: k === 4 ? "shock" : "neutral", blink: lidAt(t, i, [HEADLINE / FPS]) }, {}));
          blob(out, x, D0, z);
        });
      } else {
        // the RAAF base: Major Marcel holds up the foil radar target at "weather
        // balloon" (962f) — the target is a 3D foil box-kite in his hand; two soldiers
        // stand behind him, a third holds a balloon string
        out.places.push(person(cam, { i: 2009, o: MARCEL_O, okey: "marcel" }, -42, D0, -30, { side: false, mirror: false },
          { mode: "stand", expr: f >= BALLOON_W - 2 ? "stern" : "neutral", blink: lidAt(t, 2009, [BALLOON_W / FPS]) }, {}));
        blob(out, -42, D0, -30);
        out.places.push(person(cam, { i: 2010, o: SOLDIER(0), okey: "soldierA" }, -44.5, D0, -31.5, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 2010) }, {}));
        blob(out, -44.5, D0, -31.5);
        out.places.push(person(cam, { i: 2011, o: SOLDIER(1), okey: "soldierB" }, -39.5, D0, -31.5, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 2011, [BALLOON_W / FPS]) }, {}));
        blob(out, -39.5, D0, -31.5);
      }
      break;
    case "deadpan":
      if (f < 1136) {
        // "Luckily, the balloon story worked" — Brazel at the ranch, shrugging, a
        // half-smile; Vernon beside him, unconvinced
        out.places.push(person(cam, { i: 2000, o: BRAZEL_O, okey: "brazel" }, BRAZEL_HOME[0], D0, BRAZEL_HOME[1], { side: false, mirror: false },
          { mode: "stand", expr: f >= LUCKILY - 2 ? "smile" : "neutral", blink: lidAt(t, 2000, [LUCKILY / FPS]), headTilt: 0.1 }, {}));
        blob(out, BRAZEL_HOME[0], D0, BRAZEL_HOME[1]);
        out.places.push(person(cam, { i: 2001, o: KID, okey: "vernon" }, -3.8, D0, -5.0, { side: false, mirror: false },
          { mode: "stand", expr: "nervous", blink: lidAt(t, 2001) }, {}));
        blob(out, -3.8, D0, -5.0);
      } else {
        // "Unluckily, nobody believed it" — the close-up: Brazel stares, disbelieving,
        // the foil in his hand (the 3D prop); nobody else in frame
        out.places.push(person(cam, { i: 2000, o: BRAZEL_O, okey: "brazel" }, BRAZEL_HOME[0], D0, BRAZEL_HOME[1], { side: false, mirror: false },
          { mode: "stand", expr: f >= UNLUCKILY - 2 ? "shock" : "neutral", blink: lidAt(t, 2000, [UNLUCKILY / FPS, BELIEVED / FPS]), headTilt: -0.06 }, {}));
      }
      break;
    case "explain":
      // THE CUTAWAY (S6): the Mogul balloon train in the sky is the subject — a chain
      // of round balloons + the foil radar target, rising slowly. Deliberately NO
      // people in frame (like the es puter cutaway in the reference video).
      break;
    case "consequence":
      if (f < 1848) {
        // the golden modern town wide: the UFO museum (saucer on the roof), the
        // festival crowd strolling toward it, the saucer-shaped McDonald's — the
        // crowd gives the wide its scale
        festivalCrowd(cam, t, f, out);
        out.places.push(person(cam, { i: 2012, o: WALKER(6), okey: "guide" }, 36.5, D0, -30, { side: false, mirror: false },
          { mode: "stand", expr: "grin", blink: lidAt(t, 2012, [MUSEUM / FPS]), wave: f >= MUSEUM - 2 ? 1 : undefined }, {}));
        blob(out, 36.5, D0, -30);
      } else {
        // the festival medium: the crowd around the banner, a kid pointing up at the
        // saucer McDonald's, a reporter taking notes — MANY people, all whole
        festivalCrowd(cam, t, f, out);
        out.places.push(person(cam, { i: 2013, o: KID, okey: "festkid" }, 45.5, D0, -28.5, { side: false, mirror: false },
          { mode: "stand", expr: "grin", blink: lidAt(t, 2013, [FESTIVAL / FPS, MCDONALD_W / FPS]) }, {}));
        blob(out, 45.5, D0, -28.5);
        out.places.push(person(cam, { i: 2014, o: WALKER(7), okey: "reporter" }, 39.5, D0, -24.5, { side: false, mirror: false },
          { mode: "stand", expr: "smile", blink: lidAt(t, 2014) }, {}));
        blob(out, 39.5, D0, -24.5);
      }
      break;
    case "callback":
      if (f < ENDCARD_AT) {
        // echo of the hook in golden light: Brazel at the ranch, the foil in his hand,
        // grinning — plus Vernon at the field edge with a toy saucer, watching him
        out.places.push(person(cam, { i: 2000, o: BRAZEL_O, okey: "brazel" }, BRAZEL_HOME[0], D0, BRAZEL_HOME[1], { side: false, mirror: false },
          { mode: "stand", expr: "grin", blink: lidAt(t, 2000, [REMEMBER / FPS, ROSWELL2 / FPS]) }, {}));
        blob(out, BRAZEL_HOME[0], D0, BRAZEL_HOME[1]);
        out.places.push(person(cam, { i: 2001, o: KID, okey: "vernon" }, -3.8, D0, -5.0, { side: false, mirror: false },
          { mode: "stand", expr: "grin", blink: lidAt(t, 2001) }, {}));
        blob(out, -3.8, D0, -5.0);
      } else {
        // the close-up: Brazel + the foil, golden light — the END CARD (Subscribe /
        // Like / Share) floats over the last 5 s as an HTML overlay in RoswellEasy.tsx
        out.places.push(person(cam, { i: 2000, o: BRAZEL_O, okey: "brazel" }, BRAZEL_HOME[0], D0, BRAZEL_HOME[1], { side: false, mirror: false },
          { mode: "stand", expr: f >= FORTYSEVEN - 2 ? "grin" : "smile", blink: lidAt(t, 2000, [FORTYSEVEN / FPS]) }, {}));
      }
      break;
    default: break;
  }
  void BACK; void SHINY; void COLLECTED; void SAUCER2; void SPY; void SOVIET;
  return out;
};
export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
