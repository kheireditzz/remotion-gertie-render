// Our cast as lit flat sprites in the 3D world — EASY-RENDER version for the Vasa (1628).
// Captain Söfring Hansson, Admiral Klas Fleming, the 30 sailors who ran the stability
// test, the Stockholm harbour crowd (cheering, then gasping and pointing), the sailors
// clinging to the masts, the rescue-boat rowers, and the Vasa Museum visitors. Cards live
// on the NOINK layer so the world ink pass never outlines their quads.
// Every crowd is many people, never one lonely figure (Kondo 1 Des 2026) — except the
// deliberate solitude beat: the clean hull cutaway (S6, no people at all — like the es
// puter cutaway in the reference video).
// KUALITAS REFERENSI — VIDEO ES PUTER: characters are BIG in frame (medium/close-up
// dominant, 60-70% of frame height) — the cameras in story.ts sit close for that; the
// cast here keeps everyone whole and readable at those distances.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, townsfolk, soldier, OFFICER, KID,
  fxStars, fxShadow, fxContact,
  Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import {
  FPS, D0, SHOTS, smooth, clamp01, MIGHTIEST, SINK, FLAT, STOCKHOLM, VASA_W, CANNONS,
  THOUSANDS, CROWDED, WATCH, N30, RAN, DECK_W, ROLLED, ADMIRAL, STOPPED, SAILED, SAILS_W,
  FIRED, GLIDED, GUST1, LEANED, CAUGHT, CAME, BACK, HARDER, GUNPORTS, WATER_W, ROLLED2,
  SHORE, EVERYONE, LUCKILY, MAST_W, CLING, UNLUCKILY, N30B, HERE, TOPHEAVY, BALLAST,
  TOWER_W, TIPS, RAISED, Y1961, TODAY, STANDS, MUSEUM_W, COMPLETE, SO, MIGHTIEST2, BEATEN,
  GUST_W, QUAY_Y, SHIP_Z, MUSEUM, runAt, boatAt, mastTipAt, deckPoint,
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
/** Captain Söfring Hansson, 1628: dark navy coat, gold buttons, red sash, sword, tall hat */
const CAPTAIN_O: Outfit = { jacket: "#1e2a4a", pants: "#3b3f52", boots: "#1a1a1a", hat: "tophat", buttons: "#e8c45a", sash: "#c0353a", sword: true, moustache: "#2a201a", skin: "#f5c9a0" };
/** Admiral Klas Fleming: the officer outfit (stout, sash, sword, tall shako) */
const ADMIRAL_O: Outfit = OFFICER;
/** a Vasa sailor: green coat, no rifle (sailors carry no muskets on deck) */
const SAILOR = (v: number) => soldier(v, { rifle: false });
/** a rescue-boat rower: plain sailor, sleeves rolled (same outfit, different seed) */
const ROWER = (v: number) => soldier(v + 2, { rifle: false });
/** a museum visitor: townsfolk, or a kid */
const VISITOR = (v: number) => townsfolk(v);

/** the captain on the quarterdeck / at the rail: pointing (wave: 1 raises the arm) when
 *  he gives orders, shocked when the ship goes over. y = ground his feet stand on. */
const captainAt = (cam: CamInfo, t: number, f: number, out: Stage, x: number, y: number, z: number, expr: Expr, pointing = false) => {
  out.places.push(person(cam, { i: 3000, o: CAPTAIN_O, okey: "captain" }, x, y, z, { side: false, mirror: false },
    {
      mode: "stand", expr, blink: lidAt(t, 3000, [MIGHTIEST / FPS, SINK / FPS, GUST1 / FPS, ROLLED2 / FPS]),
      wave: pointing ? 1 : undefined, headTilt: expr === "shock" ? -0.08 : 0,
    }, {}));
  blob(out, x, y, z);
};

/** the harbour crowd on the quay: 12 people spread along the quay, cheering (grin +
 *  waving arms) in the setting, gasping and pointing (shock + raised arm) in the snap. */
const quayCrowd = (cam: CamInfo, t: number, f: number, out: Stage, mood: "cheer" | "shock") => {
  const spots: [number, number, number][] = [
    [-20, -3, 3001], [-16, 1.5, 3002], [-12, -4, 3003], [-8, 2, 3004], [-4, -2, 3005], [0, 3, 3006],
    [4, -3.5, 3007], [8, 0.5, 3008], [12, -2, 3009], [16, 2.5, 3010], [20, -4, 3011], [24, 1, 3012],
  ];
  spots.forEach(([x, z, i], k) => {
    const cheer = mood === "cheer";
    out.places.push(person(cam, { i, o: VISITOR(k + (cheer ? 1 : 4)), okey: `crowd${k}` }, x, QUAY_Y, z, { side: false, mirror: false },
      {
        mode: "stand", expr: cheer ? (k % 3 === 0 ? "grin" : "laugh") : "shock",
        blink: lidAt(t, i, cheer ? [THOUSANDS / FPS, CROWDED / FPS] : [GUNPORTS / FPS, ROLLED2 / FPS]),
        wave: k % 4 === 0 ? 1 : undefined, headTilt: cheer ? 0 : -0.06,
      }, {}));
    blob(out, x, QUAY_Y, z);
  });
};

/** the 30 sailors running the stability test across the deck — they REALLY run forward
 *  (runAt advances their z across the deck while the march cycle steps), the ship
 *  rolling under their feet via deckPoint(). After the run they stand braced at the rail. */
const runCrew = (cam: CamInfo, t: number, f: number, out: Stage) => {
  for (let k = 0; k < 30; k++) {
    const r = runAt(f, k), i = 3100 + k;
    const p = deckPoint(f, r.x, r.z);
    // running across the deck = moving along +z (then back -z): side view, mirrored so the
    // profile faces the run direction — mirror flips on the return leg (dir -1)
    const mirror = r.dir > 0 ? cam.right.z < 0 : cam.right.z > 0;
    const expr: Expr = f >= LEANED - 2 ? "nervous" : f >= ROLLED - 2 ? "shock" : "neutral";
    out.places.push(person(cam, { i, o: SAILOR(k % 4), okey: `sailor${k % 4}` }, p[0], p[1], p[2], { side: r.moving, mirror },
      { mode: "stand", expr, blink: lidAt(t, i) },
      { mode: "march", phase: r.phase, expr, blink: lidAt(t, i) }));
    blob(out, p[0], p[1], p[2], 1, 0.9);
  }
};

/** sailors standing braced on deck (departure + gusts): spread along both rails, holding
 *  on, watching the sails and the sea. */
const deckCrew = (cam: CamInfo, t: number, f: number, out: Stage) => {
  for (let k = 0; k < 14; k++) {
    const i = 3100 + k;
    const lx = -13 + k * 2.0, lz = k % 2 === 0 ? 2.2 : -2.2;
    const p = deckPoint(f, lx, lz);
    const expr: Expr = f >= HARDER - 2 ? "shock" : f >= LEANED - 2 ? "nervous" : "neutral";
    out.places.push(person(cam, { i, o: SAILOR(k % 4), okey: `sailor${k % 4}` }, p[0], p[1], p[2], { side: false, mirror: false },
      { mode: "stand", expr, blink: lidAt(t, i, [LEANED / FPS, HARDER / FPS]), headTilt: f >= LEANED - 2 ? 0.08 : 0 }, {}));
    blob(out, p[0], p[1], p[2], 1, 0.9);
  }
};

/** sailors clinging to the mast tips above the water (deadpan): 4 of them, waist-deep,
 *  holding on, nervous — plus the rowers in the rescue boats gliding in. */
const clingCrew = (cam: CamInfo, t: number, f: number, out: Stage) => {
  for (let k = 0; k < 4; k++) {
    const i = 3200 + k;
    const m = mastTipAt(k % 3);
    const x = m[0] + (k < 2 ? -0.15 : 0.15), z = m[2] + (k % 2 === 0 ? 0.2 : -0.2); // right AT the mast — FIX 7: was 0.5-0.6 m off with arms down, read as standing on water
    out.places.push(person(cam, { i, o: SAILOR(k % 4), okey: `cling${k}` }, x, -0.85, z, { side: false, mirror: false },
      { mode: "stand", expr: f >= UNLUCKILY - 2 ? "dazed" : "nervous", blink: lidAt(t, i, [MAST_W / FPS, CLING / FPS]), wave: 1, headTilt: 0.06 }, {}));
  }
  for (let k = 0; k < 2; k++) {
    const b = boatAt(f, k), i = 3210 + k;
    out.places.push(person(cam, { i, o: ROWER(k), okey: `rower${k}` }, b.x, 0.35, b.z, { side: false, mirror: false },
      { mode: "stand", expr: "stern", blink: lidAt(t, i, [UNLUCKILY / FPS]) }, {}));
  }
};

/** museum visitors gazing up at the ship (consequence + callback): 6 people, calm,
 *  one kid pointing up at the carved bow. */
const museumVisitors = (cam: CamInfo, t: number, f: number, out: Stage, close = false) => {
  const spots: [number, number, number, Outfit, string][] = close
    ? [[-58.8, -52.5, 3301, KID, "kid"], [-60.5, -50.8, 3302, VISITOR(1), "parent"]] // right by the carved bow (-56,-62), in front of it — FIX 4: the old pair (-66,-48)/(-64.5,-47) stood 17 m from the bow, out of the S8b frame; FIX 5: nudged onto the view axis — the old pair sat ~9 deg off-axis at 8 m and the parent was half-cropped at the frame's right edge; FIX 6: parent moved 1.3 m left of the kid — the old pair stood almost on one sightline and the parent's face hid behind the kid's head
    : [[-61, -47, 3301, VISITOR(0), "vis0"], [-64, -50, 3302, VISITOR(2), "vis1"], [-57, -44, 3303, KID, "kid"],
       [-68, -51, 3304, VISITOR(3), "vis2"], [-63, -49, 3305, VISITOR(5), "vis3"], [-65, -48, 3306, VISITOR(4), "vis4"]]; // all on the NEAR side, clustered along the S7b/S8a view axis — FIX 4: the old spots (-80,-48)/(-84,-52)/(-68,-62)/(-78,-62) were out of frame or hidden behind the hull
  spots.forEach(([x, z, i, o, key], k) => {
    out.places.push(person(cam, { i, o, okey: key }, x, D0, z, { side: false, mirror: false },
      {
        mode: "stand", expr: k === 2 && !close ? "grin" : "neutral",
        blink: lidAt(t, i, [MUSEUM_W / FPS, COMPLETE / FPS]),
        wave: close && k === 0 ? 1 : undefined, headTilt: 0.1,
      }, {}));
    blob(out, x, D0, z);
  });
};

/** sparkle burst when the ship is raised ("raised" 1992f) */
const raiseSparkleFx = (f: number, out: Stage) => {
  if (f >= RAISED && f < RAISED + 30) {
    const u = q((f - RAISED) / 30, 30);
    out.fx.push({ key: `raise${u}`, cw: 300, ch: 300, draw: (p) => fxStars(p, u), x: 4, y: 3, z: -11, w: 2.5, h: 2.5 });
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
    case "hook": {
      // the money shot: the ship ALREADY heeled hard from frame 0, foam at the gunports,
      // the captain BIG in frame at the rail, SHOCKED, two sailors behind him gasping.
      // S1a is the tight gunport close-up; S1b (f>=75) widens to the heeled ship + the
      // gasping quay crowd.
      const cp = deckPoint(f, 4, -2.0); // the captain at the DIPPING port rail (feet at the waterline) — FIX 4 (QA still f=30): at the high rail (4,1.6) his head was cropped off by the S1a frame; at the low rail his whole body + the foam fit
      captainAt(cam, t, f, out, cp[0], cp[1], cp[2], f >= MIGHTIEST - 2 ? "shock" : "nervous");
      for (const [lx, lz, k] of [[5, -1.8, 0], [3, -2.0, 1]] as const) { // flanking the captain at the low rail, within 1 m in x so both stay in the tight S1a frame — FIX 4: the old sailors (6,-1.2)/(7,1.8) were split across the frame, one cropped at the edge
        const p = deckPoint(f, lx, lz);
        out.places.push(person(cam, { i: 3110 + k, o: SAILOR(k), okey: `hookSailor${k}` }, p[0], p[1], p[2], { side: false, mirror: false },
          { mode: "stand", expr: f >= SINK - 2 ? "shock" : "nervous", blink: lidAt(t, 3110 + k, [SINK / FPS]) }, {}));
        blob(out, p[0], p[1], p[2], 1, 0.9);
      }
      if (f >= 75) quayCrowd(cam, t, f, out, "shock");
      break;
    }
    case "setting":
      if (f < 300) {
        // the harbour wide: the crowd cheering on the quay (12 people, waving), the
        // captain on the quarterdeck pointing at his ship — the world is the subject,
        // people give it scale
        quayCrowd(cam, t, f, out, "cheer");
        const cp = deckPoint(f, -13, 0);
        captainAt(cam, t, f, out, cp[0], cp[1], cp[2], "grin", true);
      } else {
        // the medium: the majestic ship + the cheering crowd, the captain pointing
        quayCrowd(cam, t, f, out, "cheer");
        const cp = deckPoint(f, -13, 0);
        captainAt(cam, t, f, out, cp[0], cp[1], cp[2], f >= VASA_W - 2 ? "grin" : "smile" as Expr, f >= STOCKHOLM - 2);
      }
      break;
    case "action":
      if (f < 700) {
        // THE STABILITY TEST: 30 sailors run ACROSS the deck (positions really advance,
        // the ship rolls under them) — Admiral Fleming watches from the quay and stops
        // the test with a raised arm at "stopped"; the captain watches from the quarterdeck
        runCrew(cam, t, f, out);
        const cp = deckPoint(f, -13, 0);
        captainAt(cam, t, f, out, cp[0], cp[1], cp[2], f >= ROLLED - 2 ? "nervous" : "neutral");
        out.places.push(person(cam, { i: 3001, o: ADMIRAL_O, okey: "admiral" }, 6, QUAY_Y, -4, { side: false, mirror: false },
          {
            mode: "stand", expr: f >= ADMIRAL - 2 ? "stern" : "neutral",
            blink: lidAt(t, 3001, [ADMIRAL / FPS, STOPPED / FPS]),
            wave: f >= STOPPED - 2 ? 1 : undefined,
          }, {}));
        blob(out, 6, QUAY_Y, -4);
      } else if (f < 860) {
        // the departure: sails set, the salute fires, she glides out — the crew braced
        // on deck, the captain pointing forward from the quarterdeck
        deckCrew(cam, t, f, out);
        const cp = deckPoint(f, -13, 0);
        captainAt(cam, t, f, out, cp[0], cp[1], cp[2], f >= FIRED - 2 ? "grin" : "neutral", f >= SAILS_W - 2);
      } else {
        // the gusts: she leans hard, comes back, a second gust hits her harder — the
        // crew clutch the rails, nervous then shocked; the captain braces at the rail
        deckCrew(cam, t, f, out);
        const cp = deckPoint(f, 4, 1.2);
        captainAt(cam, t, f, out, cp[0], cp[1], cp[2], f >= HARDER - 2 ? "shock" : "nervous");
      }
      break;
    case "snap":
      if (f < 1120) {
        // the gunport close-up: water pouring in — the captain and two sailors at the
        // rail, SHOCKED, as the sea reaches the lower gunports
        const cp = deckPoint(f, 12, 1.6);
        captainAt(cam, t, f, out, cp[0], cp[1], cp[2], "shock");
        for (const [lx, lz, k] of [[13, -1.2, 0], [14, 1.8, 1]] as const) {
          const p = deckPoint(f, lx, lz);
          out.places.push(person(cam, { i: 3110 + k, o: SAILOR(k), okey: `snapSailor${k}` }, p[0], p[1], p[2], { side: false, mirror: false },
            { mode: "stand", expr: "shock", blink: lidAt(t, 3110 + k, [GUNPORTS / FPS, WATER_W / FPS]) }, {}));
          blob(out, p[0], p[1], p[2], 1, 0.9);
        }
      } else {
        // the sinking wide: the quay crowd gasping and pointing as she rolls over and
        // goes down, 120 m from shore, watched by everyone
        quayCrowd(cam, t, f, out, "shock");
      }
      break;
    case "deadpan":
      // "Luckily, the masts stayed above water, so people could cling to them" — 4
      // sailors clinging to the mast tips, rescue boats gliding in with rowers.
      // "Unluckily, about thirty aboard never came back up" — the clingers go dazed.
      clingCrew(cam, t, f, out);
      break;
    case "explain":
      // THE CUTAWAY (S6): the hull cross-section + the block tower are the subject —
      // deliberately NO people in frame (like the es puter cutaway in the reference video).
      break;
    case "consequence":
      if (f < 2020) {
        // the raising: the ship rises on pontoons, the quay crowd watching, grinning
        // as she comes up — sparkles as she breaks the surface at "raised"
        quayCrowd(cam, t, f, out, "cheer");
        raiseSparkleFx(f, out);
      } else {
        // the museum (golden): visitors gazing up at the ship on her supports
        museumVisitors(cam, t, f, out);
      }
      break;
    case "callback":
      if (f < 2280) {
        // echo of the ship in golden light: the museum ship + visitors gazing
        museumVisitors(cam, t, f, out);
      } else {
        // the close-up: a kid + a parent gazing up at the carved bow, calm — the
        // mightiest warship, beaten by one gust of wind
        museumVisitors(cam, t, f, out, true);
      }
      break;
    default: break;
  }
  void MIGHTIEST; void FLAT; void CANNONS; void WATCH; void N30; void RAN; void DECK_W; void SAILED; void GLIDED;
  void CAUGHT; void CAME; void BACK; void ROLLED2; void SHORE; void EVERYONE; void LUCKILY; void N30B;
  void HERE; void TOPHEAVY; void BALLAST; void TOWER_W; void TIPS; void Y1961; void TODAY; void STANDS;
  void SO; void MIGHTIEST2; void BEATEN; void GUST_W; void MUSEUM;
  return out;
};
export type Stage = { places: Place[]; fx: FxPlace[] };
export { FPS };
