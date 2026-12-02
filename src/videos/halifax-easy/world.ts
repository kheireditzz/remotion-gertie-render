// Halifax Explosion 1917 — EASY-RENDER version (HalifaxEasy, 720x1280, 30 fps, 2201 frames).
// The harbour of Halifax, Nova Scotia, 6 December 1917: cold blue water with white
// flow lines + foam, a wooden quay + cranes + MANY barrels, rows of wooden Richmond
// houses, distant wartime ships, and the two real freighters — SS Mont-Blanc (French,
// explosive cargo, benzol barrels on deck) and SS Imo (Norwegian). THE CUTAWAYS
// (S3a the hold full of neat explosive barrels, S6a the fireworks warehouse) stand on
// the cutaway stage like the es puter bucket. The explosion (S4b): a fireball + a
// giant smoke column towering up + a wave running ashore. The relief train rolls
// through falling snow (S7a); the giant Christmas tree glows in golden hour on Boston
// Common (S7b/S8). No DOF, no bloom, MSAA 0, shadow map 1024.
// Anti-flicker: barrels / rocks / planks sit 0.05-0.1 m above their ground, never
// coplanar; the ship / boat / train / explosion animations run over 12-600 f (no pop-in).
// Camera safety (Video 17 lesson): every tree trunk, crane mast and pier post is
// >= 5 m from every camera path and >= 2.5 m from every look-ray. Verified by
// ~/cartoon-shorts-10/halifax/check-clearance.py.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Batch, V, lam, quad, boxGeo } from "./build";
import { ctex, facadeHD } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, D0, SHOTS, camAt, V3, smooth, clamp01, ShotDef, montX, imoX, flameU,
  boatAt, blastU, smokeU, sparkU, creepU, warehouseBoomU, waveU, trainX, TREE, CUTAWAY,
  EXPLODED, SCRAPED, LIFEBOATS, WAREHOUSE2, WAVE, BLIZZARD } from "./story";

const discTex = () => ctex("sunDisc", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 58, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});
const haloTex = () => ctex("sunHalo", 256, 256, (g) => {
  const im = g.createImageData(256, 256);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
    const u = Math.hypot(x - 127.5, y - 127.5) / 128;
    const a = (0.55 * Math.exp(-((u / 0.25) ** 2)) + 0.35 * Math.exp(-((u / 0.6) ** 2))) * (1 - Math.min(1, Math.max(0, (u - 0.8) / 0.2)));
    const i = (y * 256 + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = Math.round(255 * Math.min(1, a));
  }
  g.putImageData(im, 0, 0);
});

/** horizontal quad facing up at height y covering x0..x1, z0..z1 */
function quadUp(x0: number, x1: number, z0: number, z1: number, u: number, v: number, y = 0) {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([x0, y, z1, x1, y, z1, x1, y, z0, x0, y, z1, x1, y, z0, x0, y, z0], 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, u, 0, u, v, 0, 0, u, v, 0, v], 2));
  return g;
}
/** box geometry placed by matrix (for merged single-material groups) */
function boxAt(w: number, h: number, d: number, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0) {
  const g = new THREE.BoxGeometry(w, h, d);
  const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1));
  g.applyMatrix4(m);
  return g;
}
/** cylinder (beam) between two points */
function beamBetween(a: THREE.Vector3, b: THREE.Vector3, r: number) {
  const d = new THREE.Vector3().subVectors(b, a), len = d.length();
  const g = new THREE.CylinderGeometry(r, r, len, 8);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5), q, new THREE.Vector3(1, 1, 1)));
  return g;
}

type Mats = Record<string, THREE.Material>;

/** deterministic hash in [0, 1) */
const hh = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

/** one round-canopy tree: tapered trunk + 3-4 ROUND green canopy lobes (never cones —
 *  Kualitas Referensi, Video Es Puter), merged into the given batches. */
function addRoundTree(bTrunk: THREE.BufferGeometry[], bLeaf: THREE.BufferGeometry[], x: number, z: number, h: number, seed: number) {
  const trunk = new THREE.CylinderGeometry(0.09 * h, 0.16 * h, 0.45 * h, 8);
  trunk.applyMatrix4(new THREE.Matrix4().makeTranslation(x, 0.22 * h, z));
  bTrunk.push(trunk);
  const lobes: [number, number, number, number][] = [
    [0, 0.62 * h, 0, 0.30 * h],
    [-0.18 * h, 0.52 * h, 0.08 * h, 0.22 * h],
    [0.17 * h, 0.54 * h, -0.07 * h, 0.21 * h],
    [0.02 * h, 0.78 * h, 0.01 * h, 0.18 * h],
  ];
  for (const [lx, ly, lz, lr] of lobes) {
    const lobe = new THREE.SphereGeometry(lr, 14, 10);
    lobe.applyMatrix4(new THREE.Matrix4().makeTranslation(x + lx, ly, z + lz));
    bLeaf.push(lobe);
  }
  void seed;
}

/** a 1917 steam freighter, one rigid group (ship-local coords: origin at the
 *  waterline centre, x along the hull, y up, z across; bow +x). Hull with rounded
 *  bilge, deck, bow, stern castle, white bridge with windows, round funnel with a
 *  black top, 2 masts + yards, lifeboats on davits, portholes, anchor, flag.
 *  `cargo`: benzol barrels on deck (Mont-Blanc only). `simple`: distant ships. */
function buildFreighter(opts: { hull: string; funnel: string; flag: "fr" | "no" | "none"; cargo?: boolean; simple?: boolean }) {
  const g = new THREE.Group();
  const b = new Batch();
  const hullM = lam("hxHull" + opts.hull, () => ({ color: opts.hull }));
  const deckM = lam("hxDeck", () => ({ color: "#b08a5e" }));
  const deckDark = lam("hxDeckDark", () => ({ color: "#7a5a3c" }));
  const white = lam("hxWhite", () => ({ color: "#efe8d8" }));
  const funnelM = lam("hxFunnel" + opts.funnel, () => ({ color: opts.funnel }));
  const black = lam("hxBlack", () => ({ color: "#1a1a1a" }));
  const iron = lam("hxIron", () => ({ color: "#3a3a40" }));
  const brass = lam("hxBrass", () => ({ color: "#d9a441" }));
  // ---- hull: rounded bilge + sides + bulwarks + deck ----
  const bilge = new THREE.CylinderGeometry(2.2, 2.2, 13, 18);
  bilge.rotateZ(Math.PI / 2); bilge.scale(1, 0.62, 1); bilge.translate(0, -0.7, 0);
  b.add(bilge, hullM);
  b.add(boxAt(13, 2.6, 0.3, 0, 1.0, 2.1), hullM); // starboard side
  b.add(boxAt(13, 2.6, 0.3, 0, 1.0, -2.1), hullM); // port side
  b.add(boxAt(13, 0.7, 0.25, 0, 2.6, 2.05), deckDark); // starboard bulwark
  b.add(boxAt(13, 0.7, 0.25, 0, 2.6, -2.05), deckDark); // port bulwark
  const bow = new THREE.ConeGeometry(2.1, 4.5, 14);
  bow.rotateZ(-Math.PI / 2); bow.scale(1, 0.85, 1.05); bow.translate(8.6, 0.2, 0);
  b.add(bow, hullM);
  b.add(boxAt(3, 3, 4.4, -7, 0.8, 0), hullM); // stern block
  b.add(boxAt(3, 1.8, 4.0, -7, 3.0, 0), deckDark); // stern castle
  b.add(boxAt(13, 0.2, 4.2, 0, 2.3, 0), deckM); // main deck
  b.add(boxAt(13, 0.25, 0.12, 0, 0.15, 2.28), brass); // waterline stripe, starboard
  b.add(boxAt(13, 0.25, 0.12, 0, 0.15, -2.28), brass); // waterline stripe, port
  // ---- portholes: 2 rows of small dark squares per side ----
  for (const sz of [1, -1]) for (let i = 0; i < 8; i++) {
    b.add(boxAt(0.3, 0.3, 0.1, -5.5 + i * 1.6, 1.5, sz * 2.28), black);
  }
  // ---- bridge: white house with dark windows, forward ----
  b.add(boxAt(3.2, 1.8, 4.0, 2.5, 3.4, 0), white);
  b.add(boxAt(3.3, 0.7, 0.12, 2.5, 3.8, 2.02), black); // bridge windows, starboard
  b.add(boxAt(3.3, 0.7, 0.12, 2.5, 3.8, -2.02), black); // bridge windows, port
  b.add(boxAt(0.12, 0.7, 4.0, 4.12, 3.8, 0), black); // bridge windows, front
  b.add(boxAt(3.4, 0.15, 4.2, 2.5, 4.35, 0), deckDark); // bridge roof
  // ---- funnel: round, high-segment, black top ----
  const funnel = new THREE.CylinderGeometry(0.7, 0.8, 3.2, 18);
  funnel.translate(-1.5, 4.6, 0);
  b.add(funnel, funnelM);
  const funnelTop = new THREE.CylinderGeometry(0.72, 0.72, 0.5, 18);
  funnelTop.translate(-1.5, 6.0, 0);
  b.add(funnelTop, black);
  // ---- masts (2) + yards ----
  const mast = (x: number, h: number) => {
    const m = new THREE.CylinderGeometry(0.09, 0.14, h, 10);
    m.translate(x, 2.5 + h / 2, 0);
    b.add(m, deckDark);
    const y = new THREE.CylinderGeometry(0.06, 0.06, 4.5, 8);
    y.rotateX(Math.PI / 2); y.translate(x, 2.5 + h * 0.72, 0);
    b.add(y, deckDark);
  };
  mast(5.5, 8); mast(-4.5, 9);
  // ---- anchor at the bow (starboard) ----
  b.add(boxAt(0.12, 0.9, 0.5, 6.8, 0.9, 2.3), iron);
  b.add(boxAt(0.5, 0.12, 0.12, 6.8, 1.25, 2.32), iron);
  // ---- lifeboats on davits (white, round hulls) ----
  if (!opts.simple) {
    for (const [bx, bz] of [[-0.5, 2.3], [-0.5, -2.3], [-5.5, 2.3], [-5.5, -2.3]] as const) {
      const boat = new THREE.CylinderGeometry(0.45, 0.45, 2.2, 12);
      boat.rotateX(Math.PI / 2); boat.scale(1, 1, 1); boat.translate(bx, 3.1, bz);
      b.add(boat, white);
      b.add(boxAt(2.2, 0.15, 0.8, bx, 3.35, bz), deckM);
    }
  }
  // ---- benzol barrels on deck (Mont-Blanc's explosive cargo) — at the BOW, by
  //  the contact point, where the fire starts (FIX: was mid-deck, hidden behind
  //  the bridge from the hook cameras) ----
  if (opts.cargo) {
    const benzol = lam("hxBenzol", () => ({ color: "#8a3a2a" }));
    const crate = lam("hxCrate", () => ({ color: "#a8724a" }));
    for (let i = 0; i < 6; i++) {
      const barrel = new THREE.CylinderGeometry(0.45, 0.45, 1.1, 18);
      barrel.translate(3.5 + (i % 3) * 1.1, 2.95, -1.2 + Math.floor(i / 3) * 1.4);
      b.add(barrel, benzol);
    }
    for (let i = 0; i < 4; i++) b.add(boxAt(0.9, 0.9, 0.9, 0.5 + i * 1.05, 2.85, -1.3), crate);
  }
  b.build(g);
  // ---- flag at the main mast top (painted canvas) ----
  if (opts.flag !== "none") {
    const flagTex = ctex("hxFlag" + opts.flag, 256, 160, (g2) => {
      if (opts.flag === "fr") { // French tricolore, vertical bands
        g2.fillStyle = "#2f4a9a"; g2.fillRect(0, 0, 86, 160);
        g2.fillStyle = "#f4f0e6"; g2.fillRect(86, 0, 84, 160);
        g2.fillStyle = "#c8323a"; g2.fillRect(170, 0, 86, 160);
      } else { // Norwegian: red field, blue cross edged white
        g2.fillStyle = "#c8323a"; g2.fillRect(0, 0, 256, 160);
        g2.fillStyle = "#f4f0e6"; g2.fillRect(0, 62, 256, 36); g2.fillRect(110, 0, 36, 160);
        g2.fillStyle = "#2f3a6a"; g2.fillRect(0, 70, 256, 20); g2.fillRect(118, 0, 20, 160);
      }
    });
    const flag = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.9),
      twoTone(new THREE.MeshLambertMaterial({ map: flagTex, side: THREE.DoubleSide }), 0.15));
    flag.position.set(-4.5, 11.2, 0.1); flag.castShadow = true;
    g.add(flag);
  }
  // ---- foam ring at the waterline (an ellipse hugging the hull — the ship floats
  //  ON the water, never hovering) ----
  const foam = new THREE.Mesh(new THREE.RingGeometry(2.3, 3.1, 24),
    twoTone(new THREE.MeshLambertMaterial({ color: "#f4fbff", transparent: true, opacity: 0.75, side: THREE.DoubleSide }), 0.15));
  foam.rotation.x = -Math.PI / 2; foam.position.y = 0.06; foam.scale.set(3.1, 1.15, 1);
  g.add(foam);
  return g;
}

/** a small rowboat (the lifeboat): hull + seats + 2 turning oars. Bow +x. */
function buildLifeboat() {
  const g = new THREE.Group();
  const wood = twoTone(new THREE.MeshLambertMaterial({ color: "#c8a06a" }), 0.15);
  const white = twoTone(new THREE.MeshLambertMaterial({ color: "#efe8d8" }), 0.15);
  const hull = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.45, 1.1), wood);
  hull.position.y = 0.25; hull.castShadow = true;
  g.add(hull);
  const bow = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.9, 8), wood);
  bow.rotation.z = -Math.PI / 2; bow.position.set(1.8, 0.25, 0); bow.castShadow = true;
  g.add(bow);
  for (const bx of [-0.7, 0.3]) {
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.08, 1.0), white);
    seat.position.set(bx, 0.5, 0);
    g.add(seat);
  }
  const oars: THREE.Mesh[] = [];
  for (const sz of [1, -1]) {
    const oar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.2, 8), wood);
    oar.position.set(-0.2, 0.6, sz * 1.2);
    oar.rotation.x = sz * 0.5;
    g.add(oar);
    oars.push(oar);
  }
  return { group: g, oars };
}

/** a 1917 relief-train locomotive + 3 cars, one group (local: +x forward). */
function buildTrain() {
  const g = new THREE.Group();
  const black = twoTone(new THREE.MeshLambertMaterial({ color: "#2a2a30" }), 0.15);
  const red = twoTone(new THREE.MeshLambertMaterial({ color: "#8a2a2a" }), 0.15);
  const brown = twoTone(new THREE.MeshLambertMaterial({ color: "#6e4b33" }), 0.15);
  const brass = twoTone(new THREE.MeshLambertMaterial({ color: "#d9a441" }), 0.15);
  const add = (m: THREE.Mesh, x: number, y: number, z: number) => { m.position.set(x, y, z); m.castShadow = true; g.add(m); return m; };
  add(new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.4, 1.8), black), 0, 1.3, 0); // boiler
  add(new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.9, 1.9), black), -2.2, 1.55, 0); // cab
  add(new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.15, 2.0), red), -2.2, 2.6, 0); // cab roof
  const stack = add(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 1.0, 12), black), 1.3, 2.4, 0);
  void stack;
  add(new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 8), brass), 1.55, 2.1, 0); // headlamp
  add(new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.5, 1.6), red), 1.9, 0.7, 0); // cowcatcher
  for (let i = 0; i < 3; i++) { // 3 freight cars
    const cx = -5.2 - i * 3.4;
    add(new THREE.Mesh(new THREE.BoxGeometry(3.0, 1.5, 1.8), i === 1 ? red : brown), cx, 1.35, 0);
    add(new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.15, 1.9), black), cx, 2.2, 0);
  }
  for (const [wx, wz] of [[1.2, 0.85], [1.2, -0.85], [-1.2, 0.85], [-1.2, -0.85], [-2.2, 0.85], [-2.2, -0.85],
    [-5.2, 0.85], [-5.2, -0.85], [-8.6, 0.85], [-8.6, -0.85], [-12, 0.85], [-12, -0.85]] as const) {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.15, 14), black);
    wheel.rotation.x = Math.PI / 2; wheel.position.set(wx, 0.32, wz);
    g.add(wheel);
  }
  return g;
}

/** the giant Christmas tree: stacked ROUND fir tiers (never cones alone — the tiers
 *  are squashed spheres), trunk, ornaments + a star. ~9 m tall. */
function buildChristmasTree() {
  const g = new THREE.Group();
  const green = twoTone(new THREE.MeshLambertMaterial({ color: "#2f6a3a" }), 0.15);
  const green2 = twoTone(new THREE.MeshLambertMaterial({ color: "#3a7a44" }), 0.15);
  const trunkM = twoTone(new THREE.MeshLambertMaterial({ color: "#6e4b33" }), 0.15);
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.35, 1.2, 10), trunkM);
  trunk.position.y = 0.6; trunk.castShadow = true;
  g.add(trunk);
  const tiers: [number, number, number][] = [[3.2, 2.2, 1.0], [2.6, 3.9, 1.0], [1.9, 5.4, 1.0], [1.2, 6.7, 1.0], [0.6, 7.7, 1.0]];
  tiers.forEach(([r, y, s], i) => {
    const t = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12), i % 2 ? green2 : green);
    t.scale.set(1, 0.62 * s, 1); t.position.y = y; t.castShadow = true;
    g.add(t);
  });
  const ornCols = ["#c8323a", "#d9a441", "#f4f0e6", "#2f6fb5"];
  for (let i = 0; i < 18; i++) {
    // FIX (2 Des): ornaments sit ON a tier surface — the old formula placed them
    // by height alone, so high ornaments floated in the air above the tiers.
    const [tr, ty] = tiers[i % 5];
    const th = tr * 0.62; // vertical half-axis of this tier
    const oy = ty + (hh(i, 3) - 0.5) * th * 1.2;
    const dy = (oy - ty) / th;
    const rr = tr * Math.sqrt(Math.max(0.05, 1 - dy * dy));
    const a = hh(i, 1) * Math.PI * 2;
    const o = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8),
      twoTone(new THREE.MeshLambertMaterial({ color: ornCols[i % 4] }), 0.15));
    o.position.set(Math.cos(a) * rr * 0.98, oy, Math.sin(a) * rr * 0.98);
    g.add(o);
  }
  const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.4),
    twoTone(new THREE.MeshLambertMaterial({ color: "#ffd94a" }), 0.15));
  star.position.y = 8.35; // sits on the top tier (top tier top = 7.7 + 0.6*0.62 = 8.07; star bottom 7.95 overlaps)
  g.add(star);
  return g;
}

// ---------------- wooden Richmond houses (local builder, no sight-line culling —
// clearances are verified by check-clearance.py; houses are placed away from cameras) ----------------
type HStyle = { wall: string; shutter: string; roof: string };
const HSTYLES: HStyle[] = [
  { wall: "#ecdab2", shutter: "#3f6fb5", roof: "#d27a62" },
  { wall: "#d8a95f", shutter: "#2f6a43", roof: "#b8644f" },
  { wall: "#c47a5c", shutter: "#2f5f6a", roof: "#8f97a8" },
  { wall: "#efdcb8", shutter: "#2f5f6a", roof: "#c9775a" },
  { wall: "#ddbd78", shutter: "#5a3b2a", roof: "#d27a62" },
  { wall: "#e2c49a", shutter: "#8c3b4a", roof: "#c9775a" },
];
const roofMatH = (col: string) => lam("hxRoof" + col, () => ({ color: col }));
const triH = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3) => {
  const g = new THREE.BufferGeometry();
  const n = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(c, a)).normalize();
  g.setAttribute("position", new THREE.Float32BufferAttribute([a, b, c].flatMap((v) => [v.x, v.y, v.z]), 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute([0, 1, 2].flatMap(() => [n.x, n.y, n.z]), 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 1, 0, 0.5, 1], 2));
  return g;
};
/** gabled wooden house: front facade (local +z) at width w, depth d, wall height h */
const addHouse = (b: Batch, x: number, z: number, yaw: number, w: number, d: number, h: number, si: number, y = 0.05) => {
  const st = HSTYLES[si % HSTYLES.length];
  const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, y, z);
  const front = lam(`hxF${si}_${w}_${h}`, () => ({ map: facadeHD(`hxF${si}_${w}_${h}`, w, h, { ...st, door: true }) }));
  const side = lam(`hxS${si}_${h}`, () => ({ map: facadeHD(`hxS${si}_${h}`, 8, h, st) }));
  const wall = lam("hxWall" + st.wall, () => ({ color: st.wall }));
  const hw = w / 2, hd = d / 2, rh = d * 0.42, o = 0.35;
  b.add(quad(V(-hw, 0, hd), V(hw, 0, hd), V(hw, h, hd), V(-hw, h, hd)), front, m);
  b.add(quad(V(hw, 0, -hd), V(-hw, 0, -hd), V(-hw, h, -hd), V(hw, h, -hd)), side, m);
  b.add(quad(V(-hw, 0, -hd), V(-hw, 0, hd), V(-hw, h, hd), V(-hw, h, -hd)), side, m);
  b.add(quad(V(hw, 0, hd), V(hw, 0, -hd), V(hw, h, -hd), V(hw, h, hd)), side, m);
  b.add(triH(V(-hw, h, -hd), V(-hw, h, hd), V(-hw, h + rh, 0)), wall, m);
  b.add(triH(V(hw, h, hd), V(hw, h, -hd), V(hw, h + rh, 0)), wall, m);
  const ru = (w + 2 * o) / 4, rv = Math.hypot(hd + o, rh) / 4, rm = roofMatH(st.roof);
  b.add(quad(V(-hw - o, h - 0.25, hd + o), V(hw + o, h - 0.25, hd + o), V(hw + o, h + rh, 0), V(-hw - o, h + rh, 0), ru, rv), rm, m);
  b.add(quad(V(hw + o, h - 0.25, -hd - o), V(-hw - o, h - 0.25, -hd - o), V(-hw - o, h + rh, 0), V(hw + o, h + rh, 0), ru, rv), rm, m);
  const cx = hw * 0.45 * (si % 2 ? 1 : -1);
  b.add(boxGeo(V(cx - 0.4, h + rh * 0.3, -hd * 0.35 - 0.4), V(cx + 0.4, h + rh + 1.1, -hd * 0.35 + 0.4), 2), lam("hxChim", () => ({ color: "#9a4a3a" })), m);
};

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight; private fill: THREE.DirectionalLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#b8d0ec", 25, 600);
  private sunDisc: THREE.Sprite; private sunHalo: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private clouds: THREE.Mesh[] = [];
  private birds: { g: THREE.Group; wl: THREE.Mesh; wr: THREE.Mesh; r: number; y: number; a0: number }[] = [];
  private montBlanc: THREE.Group;
  private imo: THREE.Group;
  private distantShips: THREE.Group[] = [];
  private lifeboat: THREE.Group; private oars: THREE.Mesh[];
  private flameCones: THREE.Mesh[] = [];
  private deckSmoke: THREE.Mesh[] = [];
  private fireball: THREE.Mesh;
  private smokeColumn: THREE.Group;
  private imoSmoke: THREE.Mesh;
  private holdCutaway: THREE.Group;
  private warehouseCutaway: THREE.Group;
  private warehouseBoxes: THREE.Mesh[] = [];
  private warehouseBurst: THREE.Mesh;
  private warehouseFlames: THREE.Mesh[] = [];
  private train: THREE.Group;
  private snow: THREE.Points;
  private snowBase: Float32Array;
  private tree: THREE.Group;
  private waveMesh: THREE.Mesh;
  private dummy = new THREE.Object3D();
  private frustum = new THREE.Frustum();
  private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph = new THREE.Sphere();

  constructor() {
    const R = this.root, M: Mats = {};
    // ---- sky + light ----
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() },
        c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; varying vec3 vP;
        void main(){ float el = asin(clamp(normalize(vP).y, -1.0, 1.0));
          vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el));
          c = mix(c, c2, smoothstep(e.x, e.y, el));
          c = mix(c, c3, smoothstep(e.y, e.z, el));
          c = mix(c, c4, smoothstep(e.z, e.w, el));
          gl_FragColor = vec4(c, 1.0); }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1100, 48, 24), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK);
    R.add(this.sky);
    this.sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: discTex(), color: new THREE.Color(6.0, 4.4, 2.4), fog: false, depthWrite: false }));
    this.sunHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: new THREE.Color(1, 1, 1), fog: false, depthWrite: false, depthTest: true,
      transparent: true, blending: THREE.AdditiveBlending }));
    this.sunDisc.renderOrder = -0.5; this.sunHalo.renderOrder = 5;
    for (const m of [this.sunDisc, this.sunHalo]) { m.frustumCulled = false; m.layers.set(NOINK); R.add(m); }
    this.hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 1.1);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.6);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(1024, 1024); // EASY: 1024 shadow map
    this.fill = new THREE.DirectionalLight("#9fb8ff", 0.35);
    R.add(this.hemi, this.sun, this.sun.target, this.fill, this.fill.target);
    // ---- 8 big puff clouds, always visible (billboarded toward the camera) ----
    const cloudTex = (() => {
      const cv = document.createElement("canvas"); cv.width = 256; cv.height = 128;
      const g = cv.getContext("2d")!;
      const blob = (x: number, y: number, r: number) => {
        const gr = g.createRadialGradient(x, y, 0, x, y, r);
        gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.7, "rgba(255,255,255,0.9)"); gr.addColorStop(1, "rgba(255,255,255,0)");
        g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
      };
      blob(128, 78, 55); blob(78, 88, 42); blob(180, 88, 42); blob(128, 55, 38);
      const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
    })();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.35, d = 500 + (i % 3) * 120;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: cloudTex, transparent: true, opacity: 0.95, depthWrite: false, fog: false }));
      const w = 100 + (i % 4) * 20;
      m.position.set(Math.cos(a) * d, 110 + (i % 3) * 30, Math.sin(a) * d); m.scale.set(w, w / 2, 1);
      m.layers.set(NOINK);
      this.clouds.push(m); R.add(m);
    }

    // ---- static world: water, quay, land, snow ground, Boston Common ----
    const b = new Batch();
    M.water = lam("hxWater", () => ({ color: "#2f6fb5" }));
    M.waterDeep = lam("hxWaterDeep", () => ({ color: "#245a94" }));
    M.foam = lam("hxFoam", () => ({ color: "#f4fbff" }));
    M.quay = lam("hxQuay", () => ({ color: "#a8724a" }));
    M.quayDark = lam("hxQuayDark", () => ({ color: "#7a4f33" }));
    M.land = lam("hxLand", () => ({ color: "#8a7a55" }));
    M.grass = lam("hxGrass", () => ({ color: "#5aa83c" }));
    M.snow = lam("hxSnow", () => ({ color: "#f2f5fa" }));
    M.rubble = lam("hxRubble", () => ({ color: "#8a7a6a" }));
    M.rubbleDark = lam("hxRubbleDark", () => ({ color: "#5e5148" }));
    M.iron = lam("hxCraneIron", () => ({ color: "#3a3a40" }));
    M.woodDark = lam("hxWoodDark", () => ({ color: "#6e4b33" }));
    M.barrel = lam("hxQuayBarrel", () => ({ color: "#7a4a2a" }));
    b.add(quadUp(-80, 80, -60, 10, 40, 20, -0.08), M.water); // the harbour water, cold blue
    b.add(quadUp(-80, 80, -60, -52, 40, 2, -0.06), M.waterDeep); // deeper water far out
    b.add(quadUp(-40, 45, 10, 16, 20, 2, 0.06), M.quay); // the wooden quay, raised 0.06
    b.add(quadUp(-40, 45, 16, 45, 20, 8, 0.05), M.land); // Richmond land, raised 0.05
    b.add(quadUp(46, 75, 12, 40, 8, 8, 0.05), M.grass); // Boston Common grass, raised 0.05
    b.add(quadUp(-70, -42, 18, 34, 8, 4, 0.06), M.snow); // the snowy train ground, raised 0.06
    b.add(quadUp(-80, 80, -52, -40, 40, 3, 0.05), M.land); // the far north shore, raised 0.05
    // ---- white flow lines on the water (the harbour is CLEARLY water) ----
    for (let i = 0; i < 12; i++) {
      const x = -60 + hh(i, 1) * 110, z = -50 + hh(i, 2) * 55, len = 6 + hh(i, 3) * 10;
      b.add(quadUp(x, x + len, z, z + 0.35, 4, 1, 0.02), M.foam);
    }
    // ---- quay plank seams (dark thin strips, raised 0.07 — no z-fighting) ----
    for (let x = -38; x <= 44; x += 4) b.add(boxAt(0.18, 0.02, 6, x, 0.07, 13), M.quayDark);
    // ---- pier posts (z=12: the gap in the middle is where the lifeboat lands;
    //  z=15.5: the back row) — clearance-checked, see check-clearance.py ----
    for (const px of [-28, 12, 20, 28]) {
      b.add(new THREE.CylinderGeometry(0.18, 0.22, 1.2, 10).translate(px, 0.65, 12), M.woodDark);
    }
    for (const px of [-16, 12, 18, 24, 30]) { // back row (no posts at x=-28/-22: the S2a wide ray sweeps there)
      b.add(new THREE.CylinderGeometry(0.18, 0.22, 1.2, 10).translate(px, 0.65, 15.5), M.woodDark);
    }
    // ---- cranes on the quay (mast + jib + cable + hook block) ----
    for (const cx of [-30, -10, 10]) {
      b.add(new THREE.CylinderGeometry(0.25, 0.32, 11, 10).translate(cx, 5.5, 14), M.iron);
      b.add(beamBetween(V(cx, 10.8, 14), V(cx + 5.5, 8.2, 14), 0.16), M.iron);
      b.add(beamBetween(V(cx, 10.8, 14), V(cx - 3, 9.6, 14), 0.14), M.iron);
      b.add(new THREE.CylinderGeometry(0.04, 0.04, 3.5, 6).translate(cx + 4.6, 6.4, 14), M.iron);
      b.add(boxAt(0.7, 0.7, 0.7, cx + 4.6, 4.5, 14), M.woodDark);
    }
    // ---- MANY barrels + crates on the quay ----
    const barrelSpots: [number, number][] = [
      [-20, 13], [-19, 14], [-21, 14.5], [-18.5, 13.2], [-32, 13.5], [-31, 14.5], [-33, 14],
      [5, 14], [6, 13.2], [4, 14.5], [25, 13], [26, 14], [24, 14.2], [36, 13.5], [37, 14.2],
    ];
    for (const [bx, bz] of barrelSpots) {
      b.add(new THREE.CylinderGeometry(0.45, 0.45, 1.0, 18).translate(bx, 0.56, bz), M.barrel);
    }
    for (const [cx2, cz2] of [[-24, 14], [14, 13.5], [30, 14], [-14, 13.5]] as const) {
      b.add(boxAt(1.2, 1.2, 1.2, cx2, 0.66, cz2), M.woodDark);
      b.add(boxAt(1.0, 1.0, 1.0, cx2 + 0.4, 1.7, cz2), M.quayDark);
    }
    // ---- the flattened mile (S6b): rubble piles where Richmond stood ----
    for (let i = 0; i < 16; i++) {
      const x = -2 + hh(i, 41) * 16, z = 20 + hh(i, 42) * 8;
      b.add(boxAt(1.5 + hh(i, 43) * 1.5, 0.5 + hh(i, 44) * 0.9, 1.0 + hh(i, 45) * 1.0, x, 0.3 + hh(i, 46) * 0.4, z, 0, hh(i, 47) * 1.2, (hh(i, 48) - 0.5) * 0.5), i % 2 ? M.rubble : M.rubbleDark);
    }
    for (let i = 0; i < 8; i++) {
      const x = 0 + hh(i, 51) * 12, z = 21 + hh(i, 52) * 6;
      b.add(beamBetween(V(x, 0.1, z), V(x + 1.5, 1.0 + hh(i, 53), z + 0.5), 0.09), M.woodDark);
    }
    // ---- the railway: two rails + sleepers along the snowy track (z=26) ----
    for (const rz of [25.4, 26.6]) b.add(boxAt(28, 0.12, 0.14, -56, 0.12, rz), M.iron);
    for (let x = -69; x <= -43; x += 1.2) b.add(boxAt(0.5, 0.08, 2.2, x, 0.09, 26), M.woodDark);
    b.build(R);

    // ---- Richmond's wooden houses (MANY, fronts facing the harbour, -z) ----
    {
      const hb = new Batch();
      addHouse(hb, -24, 20, Math.PI, 7, 6, 3.5, 0);
      addHouse(hb, -16, 20, Math.PI, 9, 6, 4, 1);
      addHouse(hb, -24, 30, Math.PI, 8, 6, 3.5, 2);
      addHouse(hb, -14, 30, Math.PI, 7, 6, 4, 3);
      addHouse(hb, 26, 20, Math.PI, 8, 6, 3.5, 4);
      addHouse(hb, 34, 28, Math.PI, 7, 6, 4, 5);
      addHouse(hb, -30, -44, 0, 8, 6, 3.5, 1); // far north shore
      addHouse(hb, 10, -46, 0, 9, 6, 4, 3);
      addHouse(hb, 30, -42, 0, 7, 6, 3.5, 0);
      hb.build(R);
    }

    // ---- round trees: Richmond, Boston Common, the train ground, the north shore ----
    {
      const trunks: THREE.BufferGeometry[] = [], leaves: THREE.BufferGeometry[] = [];
      const spots: [number, number, number][] = [
        [-14, 22, 5.5], [-6, 26, 5.0], [-22, 28, 6.0], [30, 26, 5.5], // Richmond
        [48, 16, 5.0], [70, 32, 5.5], // Boston Common (the giant tree itself is separate)
        [-56, 20, 5.0], [-44, 20, 4.5], // the train ground
        [-30, -42, 5.0], [20, -44, 5.5], // the north shore
      ];
      spots.forEach(([x, z, h], i) => addRoundTree(trunks, leaves, x, z, h, i * 2.3 + 4));
      for (let i = 0; i < 8; i++) { // far tree line
        const a = (i / 8) * Math.PI * 2;
        addRoundTree(trunks, leaves, Math.cos(a) * 78, -10 + Math.sin(a) * 85, 5 + (i % 3), i * 3.3 + 5);
      }
      const trunkMat = twoTone(new THREE.MeshLambertMaterial({ color: "#6e4b33" }), 0.15);
      const leafMat = twoTone(new THREE.MeshLambertMaterial({ color: "#4c9a37" }), 0.15);
      const tm = new THREE.Mesh(mergeGeometries(trunks)!, trunkMat);
      const lm = new THREE.Mesh(mergeGeometries(leaves)!, leafMat);
      tm.castShadow = lm.castShadow = true; tm.receiveShadow = lm.receiveShadow = true;
      R.add(tm, lm);
    }

    // ---- rocks: grey rounded boulders on the shore, raised 0.06 ----
    {
      const parts: THREE.BufferGeometry[] = [];
      for (let i = 0; i < 14; i++) {
        const x = -38 + hh(i, 61) * 76, z = 16.5 + hh(i, 62) * 2.5;
        const s = new THREE.SphereGeometry(0.3 + hh(i, 63) * 0.4, 10, 8);
        s.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.06, z), new THREE.Quaternion(), new THREE.Vector3(1, 0.55, 1)));
        parts.push(s);
      }
      const rockMat = twoTone(new THREE.MeshLambertMaterial({ color: "#9a8a7a" }), 0.15);
      const rocks = new THREE.Mesh(mergeGeometries(parts)!, rockMat);
      rocks.castShadow = rocks.receiveShadow = true;
      R.add(rocks);
    }

    // ---- THE TWO SHIPS ----
    this.montBlanc = buildFreighter({ hull: "#2a2a30", funnel: "#b03030", flag: "fr", cargo: true });
    R.add(this.montBlanc);
    this.imo = buildFreighter({ hull: "#3a3a40", funnel: "#d9a441", flag: "no" });
    R.add(this.imo);
    // ---- distant wartime ships in the harbour (MANY) ----
    for (const [dx, dz, s, ry] of [[-45, -30, 0.8, 0.2], [-25, -38, 0.7, -0.15], [15, -42, 0.85, 0.1], [35, -30, 0.7, 0.3], [-55, -20, 0.75, -0.2]] as const) {
      const ds = buildFreighter({ hull: "#4a4a52", funnel: "#5a5a62", flag: "none", simple: true });
      ds.scale.setScalar(s); ds.position.set(dx, 0, dz); ds.rotation.y = ry;
      this.distantShips.push(ds);
      R.add(ds);
    }

    // ---- the lifeboat (rowed to the quay) ----
    const lb = buildLifeboat();
    this.lifeboat = lb.group; this.oars = lb.oars;
    this.lifeboat.rotation.y = -Math.PI / 2; // bow toward the quay (+z)
    R.add(this.lifeboat);

    // ---- flame cones + deck smoke on Mont-Blanc (scale with flameU) ----
    {
      const flameM = twoTone(new THREE.MeshLambertMaterial({ color: "#ff7a1a" }), 0.15);
      const flameM2 = twoTone(new THREE.MeshLambertMaterial({ color: "#ffd94a" }), 0.15);
      for (let i = 0; i < 3; i++) {
        const c = new THREE.Mesh(new THREE.ConeGeometry(0.55 - i * 0.1, 1.8 - i * 0.3, 12), i === 1 ? flameM2 : flameM);
        c.position.set(5.5 + i * 0.8, 3.2, -7 + (i % 2 ? 0.6 : -0.6)); // at the BOW, by the contact point (FIX: was mid-deck, inside the bridge box)
        c.castShadow = false;
        this.flameCones.push(c);
        R.add(c);
      }
      const smokeM = twoTone(new THREE.MeshLambertMaterial({ color: "#5a5a62", transparent: true, opacity: 0.7 }), 0.15);
      for (let i = 0; i < 3; i++) {
        const s = new THREE.Mesh(new THREE.SphereGeometry(0.8, 10, 8), smokeM);
        s.position.set(5.5 + i * 0.9, 5.5 + i * 0.8, -7);
        this.deckSmoke.push(s);
        R.add(s);
      }
    }
    // ---- the explosion: fireball + the giant smoke column ----
    this.fireball = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14),
      twoTone(new THREE.MeshLambertMaterial({ color: "#ff8a1a" }), 0.15));
    this.fireball.position.set(0, 3, -8);
    R.add(this.fireball);
    this.smokeColumn = new THREE.Group();
    {
      // FIX (2 Des): the column was OPAQUE dark-grey spheres — it read as a stack
      // of solid bowling balls, not smoke. Now translucent, lighter, squashed puffs.
      const smokeM = twoTone(new THREE.MeshLambertMaterial({ color: "#7d7d85", transparent: true, opacity: 0.62 }), 0.15);
      const smokeM2 = twoTone(new THREE.MeshLambertMaterial({ color: "#97979f", transparent: true, opacity: 0.62 }), 0.15);
      for (let i = 0; i < 10; i++) {
        const s = new THREE.Mesh(new THREE.SphereGeometry(1.6 + i * 0.35, 12, 10), i % 2 ? smokeM2 : smokeM);
        s.scale.set(1, 0.85, 1);
        s.position.set((hh(i, 71) - 0.5) * 2, 3 + i * 3.2, -8 + (hh(i, 72) - 0.5) * 2);
        this.smokeColumn.add(s);
      }
    }
    R.add(this.smokeColumn);
    this.imoSmoke = new THREE.Mesh(new THREE.SphereGeometry(0.9, 10, 8),
      twoTone(new THREE.MeshLambertMaterial({ color: "#5a5a62", transparent: true, opacity: 0.7 }), 0.15));
    R.add(this.imoSmoke);

    // ---- THE CUTAWAY (S3a): the hold, cross-sectioned — neat rows of TNT crates,
    //  picric-acid barrels and benzol barrels, like the es puter bucket ----
    {
      this.holdCutaway = new THREE.Group();
      const wood = twoTone(new THREE.MeshLambertMaterial({ color: "#b08a5e" }), 0.15);
      const woodLight = twoTone(new THREE.MeshLambertMaterial({ color: "#d8b88a" }), 0.15);
      const tnt = twoTone(new THREE.MeshLambertMaterial({ color: "#a8724a" }), 0.15);
      const picric = twoTone(new THREE.MeshLambertMaterial({ color: "#d9c25a" }), 0.15);
      const benzol = twoTone(new THREE.MeshLambertMaterial({ color: "#8a3a2a" }), 0.15);
      const add = (m: THREE.Mesh, x: number, y: number, z: number) => { m.position.set(x, y, z); m.castShadow = true; this.holdCutaway.add(m); return m; };
      add(new THREE.Mesh(new THREE.BoxGeometry(7, 0.3, 3.4), wood), 0, -0.15, 0); // floor
      add(new THREE.Mesh(new THREE.BoxGeometry(7, 3.4, 0.25), woodLight), 0, 1.7, -1.7); // back panel (light, so the cargo reads)
      add(new THREE.Mesh(new THREE.BoxGeometry(0.25, 3.4, 3.4), wood), -3.5, 1.7, 0); // left wall
      add(new THREE.Mesh(new THREE.BoxGeometry(0.25, 3.4, 3.4), wood), 3.5, 1.7, 0); // right wall
      add(new THREE.Mesh(new THREE.BoxGeometry(7, 0.25, 3.4), wood), 0, 3.5, 0); // top rim
      for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) { // TNT crates, bottom row
        add(new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.9, 1.3), tnt), -2.6 + c * 1.75, 0.6 + r * 0.95, -0.6);
      }
      for (let c = 0; c < 4; c++) { // picric-acid barrels, middle
        const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 1.0, 18), picric);
        add(barrel, -2.6 + c * 1.75, 2.6, -0.6);
      }
      for (let c = 0; c < 3; c++) { // benzol barrels on top, red
        const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.9, 18), benzol);
        add(barrel, -1.75 + c * 1.75, 3.0, -0.6);
      }
      this.holdCutaway.position.set(CUTAWAY[0], CUTAWAY[1], CUTAWAY[2]);
      this.holdCutaway.visible = false;
      R.add(this.holdCutaway);
    }

    // ---- THE CUTAWAY (S6a): the giant fireworks warehouse — shelves of firework
    //  boxes; one spark lights the first box, the fire creeps along, then the whole
    //  warehouse goes off ----
    {
      this.warehouseCutaway = new THREE.Group();
      const wood = twoTone(new THREE.MeshLambertMaterial({ color: "#b08a5e" }), 0.15);
      const woodLight = twoTone(new THREE.MeshLambertMaterial({ color: "#d8b88a" }), 0.15);
      const red = twoTone(new THREE.MeshLambertMaterial({ color: "#c8323a" }), 0.15);
      const blue = twoTone(new THREE.MeshLambertMaterial({ color: "#2f6fb5" }), 0.15);
      const add = (m: THREE.Mesh, x: number, y: number, z: number) => { m.position.set(x, y, z); m.castShadow = true; this.warehouseCutaway.add(m); return m; };
      add(new THREE.Mesh(new THREE.BoxGeometry(7, 0.3, 3.4), wood), 0, -0.15, 0); // floor
      add(new THREE.Mesh(new THREE.BoxGeometry(7, 3.6, 0.25), woodLight), 0, 1.8, -1.7); // back panel (light)
      add(new THREE.Mesh(new THREE.BoxGeometry(0.25, 3.6, 3.4), wood), -3.5, 1.8, 0);
      add(new THREE.Mesh(new THREE.BoxGeometry(0.25, 3.6, 3.4), wood), 3.5, 1.8, 0);
      add(new THREE.Mesh(new THREE.BoxGeometry(7, 0.25, 3.4), wood), 0, 3.7, 0); // roof
      for (let s = 0; s < 2; s++) add(new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.15, 2.6), wood), 0, 1.2 + s * 1.3, -0.2); // shelves
      for (let s = 0; s < 3; s++) for (let c = 0; c < 4; c++) { // firework boxes, neat rows
        const box = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.8, 1.2), (s + c) % 2 ? blue : red);
        add(box, -2.5 + c * 1.7, 0.55 + s * 1.3, -0.5);
        this.warehouseBoxes.push(box);
      }
      const flameM = twoTone(new THREE.MeshLambertMaterial({ color: "#ff7a1a" }), 0.15);
      for (let i = 0; i < 4; i++) { // creeping flames, one per box column
        const fl = new THREE.Mesh(new THREE.ConeGeometry(0.4, 1.2, 10), flameM);
        fl.position.set(-2.5 + i * 1.7, 1.2, -0.5);
        fl.scale.setScalar(0.01);
        this.warehouseFlames.push(fl);
        this.warehouseCutaway.add(fl);
      }
      this.warehouseBurst = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12),
        twoTone(new THREE.MeshLambertMaterial({ color: "#ff8a1a" }), 0.15));
      this.warehouseBurst.position.set(0, 1.8, -0.3);
      this.warehouseBurst.scale.setScalar(0.01);
      this.warehouseCutaway.add(this.warehouseBurst);
      this.warehouseCutaway.position.set(CUTAWAY[0], CUTAWAY[1], CUTAWAY[2]);
      this.warehouseCutaway.visible = false;
      R.add(this.warehouseCutaway);
    }

    // ---- the relief train (S7a) + a small fir on the flatcar (the tree, on its way) ----
    this.train = buildTrain();
    this.train.position.set(-62, 0.06, 26);
    this.train.visible = false;
    R.add(this.train);
    {
      const smallTree = buildChristmasTree();
      smallTree.scale.setScalar(0.35);
      smallTree.position.set(-12, 2.2, 0);
      smallTree.rotation.z = Math.PI / 2.3; // lying on the flatcar
      this.train.add(smallTree);
    }
    // ---- falling snow (S7a): 150 deterministic flakes over the train ground ----
    {
      const N = 150;
      this.snowBase = new Float32Array(N * 3);
      let seed = 7;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let i = 0; i < N; i++) {
        this.snowBase[i * 3] = -70 + rnd() * 28;
        this.snowBase[i * 3 + 1] = rnd() * 12;
        this.snowBase[i * 3 + 2] = 18 + rnd() * 16;
      }
      const sg = new THREE.BufferGeometry();
      sg.setAttribute("position", new THREE.BufferAttribute(new Float32Array(this.snowBase), 3));
      this.snow = new THREE.Points(sg, new THREE.PointsMaterial({ color: "#ffffff", size: 0.22, transparent: true, opacity: 0.95 }));
      this.snow.frustumCulled = false;
      this.snow.visible = false;
      R.add(this.snow);
    }

    // ---- the giant Christmas tree on Boston Common (S7b/S8, golden) ----
    this.tree = buildChristmasTree();
    this.tree.position.set(TREE[0], 0.05, TREE[2]);
    this.tree.visible = false;
    R.add(this.tree);

    // ---- the wave running ashore (S6b) ----
    this.waveMesh = new THREE.Mesh(new THREE.BoxGeometry(26, 0.9, 1.6),
      twoTone(new THREE.MeshLambertMaterial({ color: "#f4fbff" }), 0.15));
    this.waveMesh.position.set(0, 0.15, 6);
    this.waveMesh.visible = false;
    R.add(this.waveMesh);

    // ---- small birds circling in the day sky (hidden at golden hour) ----
    {
      const birdMat = twoTone(new THREE.MeshLambertMaterial({ color: "#2a2a30" }), 0.15);
      for (let i = 0; i < 5; i++) {
        const g = new THREE.Group();
        const body = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), birdMat);
        body.scale.set(1, 0.7, 2.2);
        g.add(body);
        const wingGeoL = new THREE.BoxGeometry(0.7, 0.04, 0.3); wingGeoL.translate(-0.35, 0, 0);
        const wingGeoR = new THREE.BoxGeometry(0.7, 0.04, 0.3); wingGeoR.translate(0.35, 0, 0);
        const wl = new THREE.Mesh(wingGeoL, birdMat); wl.position.set(-0.05, 0.05, 0);
        const wr = new THREE.Mesh(wingGeoR, birdMat); wr.position.set(0.05, 0.05, 0);
        g.add(wl, wr);
        this.birds.push({ g, wl, wr, r: 18 + i * 4, y: 24 + i * 1.5, a0: i * 1.26 });
        R.add(g);
      }
    }
  }

  /** camera-relative sun, frozen per shot */
  private shotSun(id: number, s: ShotDef, L: LightPreset) {
    let v = this.sunCache.get(id);
    if (v) return v;
    let fx = 0, fz = 0;
    for (let f = s.a; f < s.b; f += 3) {
      const c = camAt(id, f), x = c.look[0] - c.pos[0], z = c.look[2] - c.pos[2], n = Math.hypot(x, z) || 1;
      fx += x / n; fz += z / n;
    }
    const n = Math.hypot(fx, fz) || 1; fx /= n; fz /= n;
    const ss = s as ShotDef & { sunAz?: number; sunEl?: number };
    const az = THREE.MathUtils.degToRad(ss.sunAz ?? L.az), el = THREE.MathUtils.degToRad(ss.sunEl ?? L.el);
    const hx = fx * Math.cos(az) - fz * Math.sin(az), hz = fz * Math.cos(az) + fx * Math.sin(az);
    v = new THREE.Vector3(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
    this.sunCache.set(id, v);
    return v;
  }

  private actor(i: number) {
    while (this.actors.length <= i) this.actors.push(new Actor(this.root));
    return this.actors[i];
  }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = SHOTS[id - 1];
    const tau = s.tau(t);
    const L = LIGHTS[s.light];
    // ---- camera ----
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.2; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);
    // ---- light rig ----
    const K = LOOK[s.light], sunDir = this.shotSun(id, s, L);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    const Rr = THREE.MathUtils.clamp(dist * 1.15 + 7, 12, 95);
    this.sun.position.copy(focus).addScaledVector(sunDir, 220); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 480; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    this.fill.intensity = 0;
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...LOOK[s.light].bounce); TONE.uSat.value = LOOK[s.light].sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    // ---- sky, fog, sun disc + halo, clouds ----
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color); this.fog.near = L.fogNear; this.fog.far = L.fogFar;
    scene.fog = this.fog; scene.background = null;
    const showSun = s.light === "golden";
    this.sunDisc.visible = this.sunHalo.visible = showSun;
    if (showSun) {
      this.sunDisc.position.copy(cam.position).addScaledVector(sunDir, 900);
      this.sunDisc.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(1.7)));
      this.sunHalo.position.copy(this.sunDisc.position); this.sunHalo.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(24)));
      (this.sunHalo.material as THREE.SpriteMaterial).color.set(L.sunDisc).multiplyScalar(1.3);
    }
    for (let i = 0; i < this.clouds.length; i++) {
      const m2 = this.clouds[i];
      m2.lookAt(cam.position.x, m2.position.y, cam.position.z);
      m2.visible = true;
    }
    // ---- THE TWO SHIPS: in the hook (S1) they are already touching (a flash-forward);
    //  from S2 they sail in along the channel and meet at "scraped" (773f) ----
    const hookPose = id === 1;
    const mx = hookPose ? -4.5 : montX(f), ix = hookPose ? 9.0 : imoX(f);
    this.montBlanc.position.set(mx, 0, -8);
    this.imo.position.set(ix, 0, -6);
    this.imo.rotation.y = Math.PI; // Imo faces the other way (bow -x)
    this.montBlanc.visible = id <= 4 && f < EXPLODED;
    this.imo.visible = id <= 6 && !(id === 4 && f >= EXPLODED && f > 1250);
    // gentle bob: the ships ride the harbour swell (tiny, smooth — no shake)
    this.montBlanc.position.y = 0.06 * Math.sin(f * 0.03);
    this.imo.position.y = 0.06 * Math.sin(f * 0.03 + 1.2);
    this.montBlanc.rotation.z = 0.004 * Math.sin(f * 0.025);
    this.imo.rotation.z = 0.004 * Math.sin(f * 0.025 + 0.8);
    for (const ds of this.distantShips) ds.visible = id >= 2 && id <= 6;
    // ---- the lifeboat rows to the quay (S3c/S4a); in the hook it is already out ----
    const bt = boatAt(f);
    this.lifeboat.visible = id <= 4;
    this.lifeboat.position.set(bt.x, 0.02, bt.z);
    const rowPhase = bt.moving ? f * 0.22 : 0;
    this.oars.forEach((oar, i) => { oar.rotation.y = Math.sin(rowPhase + i * Math.PI) * 0.35; });
    // ---- flame + smoke on Mont-Blanc's deck (full in the hook, then from "Benzol") ----
    const fl = hookPose ? 1 : flameU(f);
    this.flameCones.forEach((cone, i) => {
      cone.visible = fl > 0.01 && id <= 4;
      if (!cone.visible) return;
      const flick = 1 + 0.08 * Math.sin(f * 0.3 + i * 2.1); // slow flicker, smooth — no strobe
      cone.position.set(mx + 5.5 + i * 0.8, 3.2, -7 + (i % 2 ? 0.6 : -0.6)); // at the bow, by the contact point
      cone.scale.set(fl * flick, fl * flick, fl * flick);
    });
    this.deckSmoke.forEach((sm, i) => {
      sm.visible = fl > 0.01 && id <= 4;
      if (!sm.visible) return;
      sm.position.set(mx + 5.5 + i * 0.9, 5.5 + i * 0.8 + fl * 1.5, -7);
      const ss = 0.6 + fl * 0.8;
      sm.scale.set(ss, ss * 1.4, ss);
    });
    // ---- Imo's damage smoke after the scrape ----
    const dmg = smooth((f - SCRAPED) / 60);
    this.imoSmoke.visible = id <= 6 && f >= SCRAPED && f < 1400;
    if (this.imoSmoke.visible) {
      this.imoSmoke.position.set(ix - 3, 5.5 + dmg, -6);
      const ss = 0.5 + dmg * 0.7;
      this.imoSmoke.scale.set(ss, ss * 1.3, ss);
    }
    // ---- THE EXPLOSION: fireball (f 1087-1180) + the towering smoke column ----
    const bu = blastU(f);
    this.fireball.visible = f >= EXPLODED && f < 1180;
    if (this.fireball.visible) {
      const s2 = (1 + 7 * bu) * (f > 1130 ? 1 - (f - 1130) / 50 : 1);
      this.fireball.scale.setScalar(Math.max(0.01, s2));
      this.fireball.position.set(0, 3 + bu * 4, -8);
    }
    const smU = smokeU(f);
    this.smokeColumn.visible = f >= EXPLODED && id >= 4 && id <= 6;
    if (this.smokeColumn.visible) {
      this.smokeColumn.children.forEach((ch, i) => {
        const u = smooth((f - EXPLODED - i * 18) / 120);
        ch.scale.setScalar(Math.max(0.01, (0.6 + smU * 0.9) * (0.4 + 0.6 * u))); // FIX: was (1.0+smU*2.0)*(0.5+u) — the base sphere grew to 5 m and filled the S5b frame
        ch.position.y = 3 + i * 3.2 * (0.4 + smU);
      });
    }
    // ---- THE CUTAWAYS (clean, like the es puter bucket) ----
    this.holdCutaway.visible = id === 3 && f < 634;
    this.warehouseCutaway.visible = id === 6 && f < WAREHOUSE2 + 30;
    if (this.warehouseCutaway.visible) {
      const sp = sparkU(f), cr = creepU(f), boom = warehouseBoomU(f);
      this.warehouseBoxes.forEach((box, i) => {
        const col = i % 4, lit = smooth((f - (1427 + col * 20)) / 25);
        box.visible = boom < 0.5;
        void lit; void sp;
      });
      this.warehouseFlames.forEach((fl2, i) => {
        const lit = smooth((f - (1427 + i * 20)) / 25);
        fl2.visible = lit > 0.01 && boom < 0.5;
        fl2.scale.setScalar(Math.max(0.01, lit * (0.7 + 0.3 * Math.sin(f * 0.3 + i))));
        fl2.position.y = 1.2 + cr * 0.4;
      });
      this.warehouseBurst.visible = boom > 0.01;
      this.warehouseBurst.scale.setScalar(Math.max(0.01, boom * 4.5));
    }
    // ---- the relief train rolls through the blizzard (S7a) ----
    const onTrain = id === 7 && f < BLIZZARD;
    this.train.visible = onTrain;
    if (onTrain) this.train.position.x = trainX(f);
    this.snow.visible = onTrain;
    if (onTrain) {
      const pos = this.snow.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < pos.count; i++) {
        const bx = this.snowBase[i * 3], by = this.snowBase[i * 3 + 1], bz = this.snowBase[i * 3 + 2];
        const fall = (f * 0.045 + by) % 12;
        pos.setXYZ(i, bx + Math.sin(f * 0.02 + i) * 0.5, 12 - fall, bz);
      }
      pos.needsUpdate = true;
    }
    // ---- the giant Christmas tree (golden, S7b/S8) ----
    this.tree.visible = (id === 7 && f >= BLIZZARD) || id === 8;
    // ---- the wave runs ashore (S6b) ----
    const wu = waveU(f);
    this.waveMesh.visible = id === 6 && f >= WAVE;
    if (this.waveMesh.visible) {
      this.waveMesh.position.z = 6 + wu * 3;
      this.waveMesh.scale.set(1, 0.5 + wu * 0.8, 1);
    }
    // ---- small birds circle in the day sky only ----
    const daySky = s.light === "day";
    this.birds.forEach((bd, i) => {
      bd.g.visible = daySky;
      if (!daySky) return;
      const a = bd.a0 + f * 0.0016;
      bd.g.position.set(Math.cos(a) * bd.r, bd.y, 10 + Math.sin(a) * bd.r);
      bd.g.rotation.set(0, Math.atan2(-Math.sin(a), Math.cos(a)), 0);
      const flap = Math.sin(f * 0.25 + i * 1.3) * 0.5;
      bd.wl.rotation.z = flap; bd.wr.rotation.z = -flap;
    });
    // ---- cast + effects ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const st = stage(id, t, f, { pos: cam.position, right });
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    const tint = s.light === "golden" ? "#ffcf9e" : "#ffffff";
    let ai = 0;
    const used: Actor[] = [];
    for (const p2 of st.places) {
      const sc2 = p2.scale ?? 1;
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p2.x, p2.y + 1.1 * sc2, p2.z), 3.5))) continue;
      const a = this.actor(ai++);
      const [w, h, k] = p2.size ?? [300, 500, 0.5];
      a.r = this.pool.req(p2.key, w, h, k, p2.draw);
      a.mesh.visible = true;
      a.mesh.position.set(p2.x, p2.y, p2.z);
      a.mesh.rotation.set(0, p2.yaw ?? Math.atan2(cam.position.x - p2.x, cam.position.z - p2.z), p2.roll ?? 0);
      a.mesh.scale.set(p2.mirror ? -sc2 : sc2, sc2, sc2);
      if (a.mat.emissiveMap) a.mat.emissive.set(tint);
      a.mesh.castShadow = L.actorShadow;
      used.push(a);
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = false;
    let fi = 0;
    const fused: Fx[] = [];
    for (const p2 of st.fx) {
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p2.x, p2.y, p2.z), Math.max(p2.w, p2.h)))) continue;
      const e = this.fx(fi++);
      e.r = this.pool.req(p2.key, p2.cw, p2.ch, 1, p2.draw);
      e.use(!!p2.soft);
      e.mesh.visible = true;
      e.mesh.position.set(p2.x, p2.y, p2.z);
      if (p2.flat) e.mesh.rotation.set(-Math.PI / 2, 0, p2.rot ?? 0);
      else { e.mesh.quaternion.copy(cam.quaternion); e.mesh.rotateZ(p2.rot ?? 0); }
      e.mesh.scale.set(p2.w, p2.h, 1);
      fused.push(e);
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    for (const a of used) a.bind();
    for (const e of fused) e.bind();
    void tau; void smooth; void clamp01; void D0; void TREE; void CUTAWAY; void LIFEBOATS;
    return focus;
  }
}
