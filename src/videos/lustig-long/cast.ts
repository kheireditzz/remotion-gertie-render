// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for Victor Lustig.
// Victor Lustig (1925 Paris: sharp dark-navy suit, slicked hair, the "Count"), André
// Poisson (nervous, round, brown suit), his suspicious wife, five scrap dealers, the
// Texas sheriff, Al Capone (big, dark suit, fedora), reporters, prison guards, the
// Paris street crowd. Cards live on the NOINK layer so the world ink pass never
// outlines their quads.
// Every crowd is 4-6 people, never one lonely figure (Kondo 1 Des 2026) — except the
// deliberate solitude beats: Lustig alone in the hook close-up (S1a, his grin + the
// letter are the subject) and the Rumanian Box close-up (S6b, the two bills are the
// subject).
// KUALITAS REFERENSI — VIDEO ES PUTER: characters are BIG in frame (medium/close-up
// dominant, 60-70% of frame height) — the cameras in story.ts sit close for that; the
// cast here keeps everyone whole and readable at those distances.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, townsfolk, KID, fxNote, fxBurst, fxStars, fxShadow, fxContact,
  Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import {
  FPS, D0, SHOTS, smooth, clamp01, SOLD_W, AGAIN, VICTOR, SMOOTHEST, NEWSPAPER, RUSTING,
  FORGER, CRILLON, DEPUTY, LIMOUSINE, WORKMEN, POISSON, WIFE, CONFESSED, BRIBE, SEVENTY,
  VIENNA, LUCKILY, UNLUCKILY, SECRET2, RUMANIAN, SHERIFF, CAPONE, FIFTY, FIVETHOU,
  NINETEEN35, FIFTYONE, ESCAPED, DIED, PATIENT, STANDING, BOXOUT,
  walkAt, trainU, ropeU, LUSTIG_POS, POISSON_POS, TOWER, BOXTABLE, CAPONE_POS, PRISON, TRAIN,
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
/** Victor Lustig, "the Count": sharp dark-navy suit, slicked dark hair, thin moustache.
 *  His scar on the left cheek is noted in the script but the 2D card cannot draw it —
 *  the grin + the letter carry the character instead. */
const LUSTIG_O: Outfit = { jacket: "#1f2a44", pants: "#1f2a44", boots: "#1a1a1a", hat: "hair", hair: "#14141a", moustache: "#14141a", skin: "#ffe2c2" };
/** André Poisson: nervous, round, brown suit, bowler (tophat), eager to be somebody */
const POISSON_O: Outfit = { jacket: "#6e4b33", pants: "#3b3f52", boots: "#4a3426", hat: "tophat", skin: "#f5c9a0", build: "stout" };
/** Mrs. Poisson: 1920s dress + bonnet, suspicious of the whole deal */
const MRS_POISSON_O: Outfit = { jacket: "#5a8fc2", pants: "#3b3f52", boots: "#4a3426", hat: "bonnet", dress: "#c25a7a", skin: "#ecd0b6" };
/** Al Capone: big, dark suit, fedora (tophat), moustache — the most dangerous man in America */
const CAPONE_O: Outfit = { jacket: "#2a2a30", pants: "#2a2a30", boots: "#1a1a1a", hat: "tophat", moustache: "#2a201a", skin: "#c99067", build: "stout" };
/** the Texas sheriff: dark suit + hat, stern, holding the useless box */
const SHERIFF_O: Outfit = { jacket: "#3a3a40", pants: "#3b3f52", boots: "#2a201a", hat: "tophat", moustache: "#4a3426", skin: "#ffe2c2" };
/** a prison guard: dark navy uniform + cap */
const GUARD_O: Outfit = { jacket: "#2f3a5a", pants: "#2f3a5a", boots: "#1a1a1a", hat: "cap", cap: "#1f2a44", skin: "#f5c9a0" };
/** a 1920s reporter: suit + flat cap, camera flash in hand */
const REPORTER_O: Outfit = { jacket: "#5d7a3a", pants: "#3b3f52", boots: "#4a3426", hat: "cap", cap: "#3a3a40", skin: "#ecd0b6" };
/** the newspaper boy: kid with a cap, holding the morning paper */
const NEWSBOY_O: Outfit = { jacket: "#3f6fb5", pants: "#3b5f6a", boots: "#4a3426", hat: "cap", cap: "#2a2a30", build: "kid", skin: "#ffe2c2" };
const WALKER = (v: number) => townsfolk(v);

/** Lustig at the meeting table (or at the tower base in the hook): grinning, the
 *  forged letter in the world beside him. y = ground his feet stand on. */
const lustigAt = (cam: CamInfo, t: number, f: number, out: Stage, x: number, z: number, expr: Expr, withBlob = true) => {
  out.places.push(person(cam, { i: 3000, o: LUSTIG_O, okey: "lustig" }, x, D0, z, { side: false, mirror: false },
    {
      mode: "stand", expr,
      blink: lidAt(t, 3000, [SOLD_W / FPS, VICTOR / FPS, CONFESSED / FPS, PATIENT / FPS]),
      headTilt: expr === "grin" ? 0.06 : 0,
    }, {}));
  if (withBlob) blob(out, x, D0, z);
};

/** Poisson at the meeting table, nervous — his wife beside him, stern */
const poissonAt = (cam: CamInfo, t: number, f: number, out: Stage, x: number, z: number, expr: Expr) => {
  out.places.push(person(cam, { i: 3001, o: POISSON_O, okey: "poisson" }, x, D0, z, { side: false, mirror: false },
    { mode: "stand", expr, blink: lidAt(t, 3001, [POISSON / FPS, BRIBE / FPS, LUCKILY / FPS]), headTilt: expr === "nervous" ? 0.08 : 0 }, {}));
  blob(out, x, D0, z);
};

/** the five scrap dealers around the Crillon table */
const dealersAtTable = (cam: CamInfo, t: number, f: number, out: Stage) => {
  const spots: [number, number, number][] = [
    // NO dealer on the near-left: whoever stands there blocks Lustig from the S3a
    // camera and is cut by the frame edge (QA round 2). All five dealers sit on the
    // far side + near-right, Lustig stays fully visible at the left of the table.
    [2.4, -1.0, 3011], [-1.8, -3.8, 3010], [-1.0, -3.6, 3012], [1.0, -3.6, 3013], [0, -3.9, 3014],
  ];
  spots.forEach(([x, z, i], k) => {
    out.places.push(person(cam, { i, o: WALKER(k + 1), okey: `dealer${k}` }, x, D0, z, { side: false, mirror: false },
      { mode: "stand", expr: f >= DEPUTY - 2 ? "smile" : "neutral", blink: lidAt(t, i, [CRILLON / FPS]) }, {}));
    blob(out, x, D0, z);
  });
};

/** the Paris street crowd strolling toward the newspaper stand (S2a) */
const streetCrowd = (cam: CamInfo, t: number, f: number, out: Stage) => {
  const paths: [number, number, number, number, number][] = [
    [40, -22, 44, -25, 3020], [52, -20, 48, -24, 3021], [38, -26, 42, -28, 3022], [54, -24, 50, -27, 3023],
  ];
  paths.forEach(([x0, z0, x1, z1, i], k) => {
    const u = smooth((f - 212) / 240);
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

/** Lustig + friends walk FORWARD along the Champ de Mars in the callback (S8b) */
const walkCrew = (cam: CamInfo, t: number, f: number, out: Stage) => {
  for (let k = 0; k < 3; k++) {
    const p = walkAt(f, k), i = 3030 + k;
    const mirror = cam.right.x < 0; // walking +x: mirror when +x is camera-left
    out.places.push(person(cam, { i, o: k === 0 ? LUSTIG_O : WALKER(k + 4), okey: `walk${k}` }, p.x, D0, p.z, { side: p.moving, mirror },
      { mode: "stand", expr: k === 0 ? "grin" : "smile", blink: lidAt(t, i) },
      { mode: "march", phase: (t * 1.6 + k * 0.2) % 1, expr: k === 0 ? "grin" : "smile", blink: lidAt(t, i) }));
    blob(out, p.x, D0, p.z);
  }
};

/** sparkle burst when the Rumanian Box opens and two bills slide out */
const boxSparkleFx = (f: number, out: Stage) => {
  if (f >= BOXOUT && f < BOXOUT + 30) {
    const u = q((f - BOXOUT) / 30, 30);
    out.fx.push({ key: `box${u}`, cw: 300, ch: 300, draw: (p) => fxStars(p, u), x: -8.2, y: 1.45, z: -72, w: 1.2, h: 1.2 });
  }
};

/** reporter camera flash at the arrest (NINETEEN35f) */
const arrestFlashFx = (f: number, out: Stage) => {
  if (f >= NINETEEN35 && f < NINETEEN35 + 10) {
    const u = q((f - NINETEEN35) / 10, 10);
    out.fx.push({ key: `flash${u}`, cw: 300, ch: 300, draw: (p) => fxBurst(p, u), x: -24, y: 2.2, z: -86, w: 3, h: 3 });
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
      if (f < 90) {
        // the money shot: Lustig WHOLE from frame 0, GRINNING at the camera, the
        // forged letter rising into frame beside him (world prop), the tower rising
        // behind him. S1a is the tight close-up — his face is the subject.
        lustigAt(cam, t, f, out, TOWER[0] + 0.8, TOWER[2] + 2.5, f >= SOLD_W - 2 ? "grin" : "smile", false);
      } else {
        // S1b: the tower wide — Lustig small at its base, four onlookers looking up
        lustigAt(cam, t, f, out, TOWER[0], TOWER[2] + 9, "grin");
        const lookers: [number, number, number][] = [
          [-58, -46, 3040], [-52, -46, 3041], [-59, -44, 3042], [-51, -44, 3043],
        ];
        lookers.forEach(([x, z, i], k) => {
          out.places.push(person(cam, { i, o: WALKER(k + 2), okey: `look${k}` }, x, D0, z, { side: false, mirror: false },
            { mode: "stand", expr: "shock", blink: lidAt(t, i, [AGAIN / FPS]) }, {}));
          blob(out, x, D0, z);
        });
      }
      break;
    case "setting":
      if (f < NEWSPAPER) {
        // the Paris street wide: crowds strolling, the newsboy at the stand with the
        // morning paper, the tower far in the background
        streetCrowd(cam, t, f, out);
        out.places.push(person(cam, { i: 3045, o: NEWSBOY_O, okey: "newsboy" }, 43.2, D0, -29.2, { side: false, mirror: false },
          { mode: "stand", expr: "smile", blink: lidAt(t, 3045, [NEWSPAPER / FPS]) }, {}));
        blob(out, 43.2, D0, -29.2);
      } else if (f < RUSTING) {
        // the newspaper close-up: Lustig reading the paper at the stand, his eyes
        // lighting up at "rusting" — the paper is a world prop on the stand
        out.places.push(person(cam, { i: 3000, o: LUSTIG_O, okey: "lustig" }, 44.6, D0, -30.8, { side: false, mirror: false },
          { mode: "stand", expr: f >= RUSTING - 2 ? "grin" : "neutral", blink: lidAt(t, 3000, [RUSTING / FPS]), headTilt: 0.08 }, {}));
        blob(out, 44.6, D0, -30.8);
        out.places.push(person(cam, { i: 3045, o: NEWSBOY_O, okey: "newsboy" }, 42.6, D0, -29.4, { side: false, mirror: false },
          { mode: "stand", expr: "smile", blink: lidAt(t, 3045) }, {}));
        blob(out, 42.6, D0, -29.4);
      } else {
        // the rusting tower: Lustig at its base looking up, two workmen on the iron
        // (world props, animated) — the world is the subject, people give it scale
        lustigAt(cam, t, f, out, TOWER[0] - 2, TOWER[2] + 12, "neutral");
        out.places.push(person(cam, { i: 3046, o: WALKER(5), okey: "passer" }, TOWER[0] + 4, D0, TOWER[2] + 12, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 3046) }, {}));
        blob(out, TOWER[0] + 4, D0, TOWER[2] + 12);
      }
      break;
    case "action":
      if (f < LIMOUSINE) {
        // the Crillon meeting: Lustig + Poisson + five dealers around the table, the
        // forged letter centre-table (world prop), chandelier above
        lustigAt(cam, t, f, out, LUSTIG_POS[0], LUSTIG_POS[2], f >= DEPUTY - 2 ? "grin" : "smile", false);
        poissonAt(cam, t, f, out, POISSON_POS[0], POISSON_POS[2], f >= CRILLON - 2 ? "nervous" : "neutral");
        dealersAtTable(cam, t, f, out);
      } else {
        // the inspection: the limousine has driven in and parked facing the tower
        // (world prop); Lustig + Poisson + three dealers step out and look up
        lustigAt(cam, t, f, out, TOWER[0] - 1.5, TOWER[2] + 16, "grin");
        poissonAt(cam, t, f, out, TOWER[0] + 1.5, TOWER[2] + 16, "nervous");
        const lookers: [number, number, number][] = [
          [-58, -39, 3050], [-52, -39, 3051], [-55, -37, 3052],
        ];
        lookers.forEach(([x, z, i], k) => {
          out.places.push(person(cam, { i, o: WALKER(k + 1), okey: `insp${k}` }, x, D0, z, { side: false, mirror: false },
            { mode: "stand", expr: "shock", blink: lidAt(t, i, [WORKMEN / FPS]) }, {}));
          blob(out, x, D0, z);
        });
      }
      break;
    case "snap":
      if (f < SEVENTY) {
        // the private talk: Lustig leans in and "confesses" he is underpaid — Poisson
        // goes from nervous to convinced; Mrs. Poisson watches, stern, from the side
        lustigAt(cam, t, f, out, LUSTIG_POS[0], LUSTIG_POS[2], f >= CONFESSED - 2 ? "grin" : "smile", false);
        poissonAt(cam, t, f, out, POISSON_POS[0], POISSON_POS[2], f >= CONFESSED - 2 ? "relief" : "nervous");
        out.places.push(person(cam, { i: 3002, o: MRS_POISSON_O, okey: "mrspoisson" }, 3.2, D0, -2.2, { side: false, mirror: false },
          { mode: "stand", expr: f >= WIFE - 2 ? "stern" : "neutral", blink: lidAt(t, 3002, [WIFE / FPS]) }, {}));
        blob(out, 3.2, D0, -2.2);
      } else if (f < VIENNA) {
        // the money close-up: the franc stack slides across the table at "seventy"
        // (world prop) — both men lean over it, Lustig grinning, Poisson relieved
        lustigAt(cam, t, f, out, LUSTIG_POS[0], LUSTIG_POS[2], "grin", false);
        poissonAt(cam, t, f, out, POISSON_POS[0], POISSON_POS[2], "relief");
      } else {
        // the train to Vienna: Lustig leans out of the carriage window and waves as
        // the train pulls away (world prop) — the card tracks the train (trainU * 3 m)
        out.places.push(person(cam, { i: 3000, o: LUSTIG_O, okey: "lustig" }, TRAIN[0] - 1.5 + trainU(f) * 3, 1.2, TRAIN[2] + 0.8, { side: false, mirror: false },
          { mode: "stand", expr: "grin", blink: lidAt(t, 3000, [VIENNA / FPS]), wave: 1 }, {}));
        out.places.push(person(cam, { i: 3055, o: GUARD_O, okey: "conductor" }, TRAIN[0] - 4, D0, TRAIN[2] + 3, { side: false, mirror: false },
          { mode: "stand", expr: "smile", blink: lidAt(t, 3055), wave: 1 }, {}));
        blob(out, TRAIN[0] - 4, D0, TRAIN[2] + 3);
        out.places.push(person(cam, { i: 3056, o: WALKER(2), okey: "pass1" }, TRAIN[0] + 2, D0, TRAIN[2] + 3, { side: false, mirror: false },
          { mode: "stand", expr: "smile", blink: lidAt(t, 3056) }, {}));
        blob(out, TRAIN[0] + 2, D0, TRAIN[2] + 3);
      }
      break;
    case "deadpan":
      if (f < UNLUCKILY) {
        // Poisson at home, embarrassed — head in hands (pained), his wife stern beside
        // him; the tower he "bought" is nowhere in sight
        poissonAt(cam, t, f, out, POISSON_POS[0], POISSON_POS[2], f >= LUCKILY - 2 ? "pained" : "nervous");
        out.places.push(person(cam, { i: 3002, o: MRS_POISSON_O, okey: "mrspoisson" }, 3.2, D0, -2.2, { side: false, mirror: false },
          { mode: "stand", expr: "stern", blink: lidAt(t, 3002, [LUCKILY / FPS]) }, {}));
        blob(out, 3.2, D0, -2.2);
      } else {
        // Lustig is back in Paris, grinning, the tower behind him — he liked the trick
        // so much he came back and tried to sell it again
        lustigAt(cam, t, f, out, TOWER[0] + 1, TOWER[2] + 3, "grin", false);
        const dealers: [number, number, number][] = [
          [-53, -50, 3060], [-57, -50, 3061],
        ];
        dealers.forEach(([x, z, i], k) => {
          out.places.push(person(cam, { i, o: WALKER(k + 5), okey: `back${k}` }, x, D0, z, { side: false, mirror: false },
            { mode: "stand", expr: "nervous", blink: lidAt(t, i, [UNLUCKILY / FPS]) }, {}));
          blob(out, x, D0, z);
        });
      }
      break;
    case "explain":
      if (f < SHERIFF) {
        // the Rumanian Box demo: Lustig + a rich businessman at the box table — the
        // bill slides IN at "Rumanian" (world prop), the lid opens and TWO bills
        // slide OUT at ~BOXOUTf (world props + sparkles)
        lustigAt(cam, t, f, out, BOXTABLE[0] - 1.6, BOXTABLE[2] - 0.6, f >= BOXOUT ? "grin" : "smile", false);
        out.places.push(person(cam, { i: 3065, o: WALKER(0), okey: "mark" }, BOXTABLE[0] + 1.6, D0, BOXTABLE[2] - 0.6, { side: false, mirror: false },
          { mode: "stand", expr: f >= BOXOUT ? "shock" : "nervous", blink: lidAt(t, 3065, [RUMANIAN / FPS, SECRET2 / FPS]) }, {}));
        blob(out, BOXTABLE[0] + 1.6, D0, BOXTABLE[2] - 0.6);
        boxSparkleFx(f, out);
      } else {
        // the Texas sheriff with the box: stern, holding the useless machine, Lustig
        // explaining (grinning) that he is simply working it wrong
        lustigAt(cam, t, f, out, BOXTABLE[0] - 1.6, BOXTABLE[2] - 0.6, "grin", false);
        out.places.push(person(cam, { i: 3066, o: SHERIFF_O, okey: "sheriff" }, BOXTABLE[0] + 1.6, D0, BOXTABLE[2] - 0.6, { side: false, mirror: false },
          { mode: "stand", expr: "stern", blink: lidAt(t, 3066, [SHERIFF / FPS]) }, {}));
        blob(out, BOXTABLE[0] + 1.6, D0, BOXTABLE[2] - 0.6);
      }
      break;
    case "consequence":
      if (f < NINETEEN35) {
        // Capone's office: the big man behind the desk, Lustig opposite, a bodyguard
        // at the door — the $50,000 goes over at "fifty", comes back at "returned",
        // the $5,000 reward at "five thousand" (world props)
        out.places.push(person(cam, { i: 3070, o: CAPONE_O, okey: "capone" }, CAPONE_POS[0] + 1.6, D0, CAPONE_POS[2] - 0.8, { side: false, mirror: false },
          { mode: "stand", expr: f >= FIFTY - 2 ? "stern" : "neutral", blink: lidAt(t, 3070, [CAPONE / FPS, FIFTY / FPS]) }, {}));
        blob(out, CAPONE_POS[0] + 1.6, D0, CAPONE_POS[2] - 0.8);
        lustigAt(cam, t, f, out, CAPONE_POS[0] - 1.6, CAPONE_POS[2] - 0.6, f >= FIVETHOU - 2 ? "grin" : "smile", false);
        out.places.push(person(cam, { i: 3071, o: GUARD_O, okey: "bodyguard" }, CAPONE_POS[0] + 4.5, D0, CAPONE_POS[2] + 1.5, { side: false, mirror: false },
          { mode: "stand", expr: "stern", blink: lidAt(t, 3071) }, {}));
        blob(out, CAPONE_POS[0] + 4.5, D0, CAPONE_POS[2] + 1.5);
      } else {
        // the prison: Lustig in the cell (climbing down the rope at "escaped" — the
        // card descends from the window as the rope unrolls, world prop), a guard at
        // the bars, two reporters outside — camera flash at the arrest (NINETEEN35f)
        const esc = f >= ESCAPED ? ropeU(f) : -1; // -1 = on the floor, 0..1 = descending
        out.places.push(person(cam, { i: 3000, o: LUSTIG_O, okey: "lustig" }, PRISON[0], esc < 0 ? D0 : 1.5 * (1 - esc), PRISON[2] + 1.5, { side: false, mirror: false },
          { mode: esc >= 0 && esc < 1 ? "stroll" : "stand", expr: esc >= 0 ? "nervous" : "neutral", blink: lidAt(t, 3000, [NINETEEN35 / FPS, ESCAPED / FPS]) }, {}));
        if (esc < 0 || esc >= 1) blob(out, PRISON[0], D0, PRISON[2] + 1.5);
        out.places.push(person(cam, { i: 3072, o: GUARD_O, okey: "guard" }, PRISON[0] - 3, D0, PRISON[2] + 2.5, { side: false, mirror: false },
          { mode: "stand", expr: "stern", blink: lidAt(t, 3072) }, {}));
        blob(out, PRISON[0] - 3, D0, PRISON[2] + 2.5);
        out.places.push(person(cam, { i: 3073, o: REPORTER_O, okey: "rep1" }, PRISON[0] + 3, D0, PRISON[2] + 3.5, { side: false, mirror: false },
          { mode: "stand", expr: "shock", blink: lidAt(t, 3073, [FIFTYONE / FPS]) }, {}));
        blob(out, PRISON[0] + 3, D0, PRISON[2] + 3.5);
        out.places.push(person(cam, { i: 3074, o: REPORTER_O, okey: "rep2" }, PRISON[0] + 4.5, D0, PRISON[2] + 3, { side: false, mirror: false },
          { mode: "stand", expr: "neutral", blink: lidAt(t, 3074) }, {}));
        blob(out, PRISON[0] + 4.5, D0, PRISON[2] + 3);
        arrestFlashFx(f, out);
      }
      break;
    case "callback":
      if (f < STANDING) {
        // echo of the hook in golden light: the tower wide, Lustig small at its base
        // with four onlookers looking up — the tower is still standing
        lustigAt(cam, t, f, out, TOWER[0], TOWER[2] + 9, "grin");
        const lookers: [number, number, number][] = [
          [-58, -46, 3080], [-52, -46, 3081], [-59, -44, 3082], [-51, -44, 3083],
        ];
        lookers.forEach(([x, z, i], k) => {
          out.places.push(person(cam, { i, o: WALKER(k + 2), okey: `cb${k}` }, x, D0, z, { side: false, mirror: false },
            { mode: "stand", expr: "smile", blink: lidAt(t, i, [STANDING / FPS]) }, {}));
          blob(out, x, D0, z);
        });
      } else {
        // Lustig walks FORWARD along the Champ de Mars (no treadmill — feet stepping
        // while the body travels), the tower standing behind him in golden light
        walkCrew(cam, t, f, out);
      }
      break;
    default: break;
  }
  void AGAIN; void VICTOR; void SMOOTHEST; void FORGER; void LIMOUSINE; void WORKMEN; void WIFE;
  void VIENNA; void DIED; void PATIENT; void viewOf; void fxNote;
  return out;
};
export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
