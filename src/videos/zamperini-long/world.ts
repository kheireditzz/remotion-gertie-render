// Zamperini Long — EASY-RENDER version (ZamperiniLong, 1920x1080, 30 fps).
// Louis Zamperini 1936-1945: the Berlin 1936 Olympic stadium (red track, packed
// stands), the Funafuti airfield (B-24 Liberators — Super Man + the Green Hornet),
// the open Pacific (the raft, sharks, storm, the strafing bomber), Kwajalein beach
// (the capture), the POW camps Ofuna / Omori / Naoetsu (barracks, fences, guard
// towers, snowy mountains at Naoetsu, the beam), and the Torrance homecoming street
// (golden hour, the torch callback on the track).
// The B-24 is built from real dimensions (length 20 m, span 33 m, scaled 0.6):
// long fuselage, glass nose, high long wing, TWIN tail fins, 4 engines with
// propellers, belly + top turrets, US star insignia — it must read as a Liberator
// in 1 second, never as a generic plane. The raft is a yellow rubber raft with
// rope lines and two lashed rafts, like the real one.
// MANY people everywhere (stadium stands, airfield crew, camp prisoners, homecoming
// crowd). No DOF, no bloom, MSAA 0, shadow map 1024.
// Anti-flicker: floors / props sit 0.05-0.1 m above the ground plane, never coplanar;
// animated props move over 12-24 f (no pop-in anywhere).
// Camera safety (Video 17 lesson): every tower / floodlight pole stands >= 5 m from
// every camera path and >= 2.5 m from every look-ray — only at the positions listed
// in PILLARS. Verified by ~/workspace/cartoon-shorts-10/zamperini-long/check-clearance.py.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Batch, V, lam, boxGeo } from "./build";
import { ctex } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, D0, SHOTS, STADIUM, AIRFIELD, B24_PARKED, OCEAN, RAFT_POS, BEACH,
  OFUNA, OMORI, NAOETSU, HOME, TORCH_TRACK,
  camAt, V3, smooth, clamp01, ShotDef,
  crashU, splashU, beamU, torchU, raftBob, louieTorchAt,
  BOTH, HITLER, NAURU, LEMON, CRASH, SHARKS, STORM, STRAFE, DAY33, DAY47,
  KWAJALEIN, OFUNA_W, BIRD, BEAM, THIRTYSEVEN, LUCKILY, UNLUCKILY,
  SUNRISE, SURRENDER, GRAHAM, TORCH, UNBROKEN } from "./story";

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

/** the Pacific: deep blue + long white wave lines + foam flecks — must read as
 *  OPEN SEA at a glance, never a flat blue board. */
const seaTex = () => ctex("seaTex", 512, 512, (g) => {
  g.fillStyle = "#1a5a8a"; g.fillRect(0, 0, 512, 512);
  g.fillStyle = "#2a7ab0"; g.fillRect(0, 0, 512, 256);
  g.strokeStyle = "rgba(255,255,255,0.55)"; g.lineWidth = 4;
  for (let i = 0; i < 14; i++) {
    const y = 30 + i * 36, x0 = (i * 137) % 512;
    g.beginPath(); g.moveTo(x0, y);
    g.bezierCurveTo(x0 + 60, y - 10, x0 + 140, y + 10, x0 + 220, y);
    g.stroke();
  }
  g.fillStyle = "rgba(255,255,255,0.35)";
  for (let i = 0; i < 60; i++) {
    const x = (i * 89) % 512, y = (i * 53) % 512;
    g.beginPath(); g.ellipse(x, y, 6 + (i % 3) * 4, 2.5, 0, 0, Math.PI * 2); g.fill();
  }
});

/** stadium stands packed with people: rows of coloured dots (heads + shirts) —
 *  the stands must read as a CROWD, never as empty concrete. */
const crowdTex = () => ctex("crowdTex", 512, 256, (g) => {
  g.fillStyle = "#8a8578"; g.fillRect(0, 0, 512, 256);
  const cols = ["#c82a3a", "#2a5ac8", "#e8e0d0", "#3a8a4a", "#e8a030", "#7a4a9a", "#2a2a30"];
  for (let r = 0; r < 8; r++) for (let c = 0; c < 32; c++) {
    const x = 8 + c * 16, y = 14 + r * 30, col = cols[(r * 7 + c * 3) % 7];
    g.fillStyle = col; g.beginPath(); g.arc(x, y + 8, 6, 0, Math.PI * 2); g.fill(); // shirt
    g.fillStyle = "#e8b98a"; g.beginPath(); g.arc(x, y, 4, 0, Math.PI * 2); g.fill(); // head
  }
});

/** the US star insignia: white star in a blue circle, painted on canvas — the
 *  B-24's marking, readable at 10 m. */
const starTex = () => ctex("usStar", 128, 128, (g) => {
  g.fillStyle = "#1f3a6a"; g.beginPath(); g.arc(64, 64, 60, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#ffffff";
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 20 : 48, a = -Math.PI / 2 + (i * Math.PI) / 5;
    const x = 64 + r * Math.cos(a), y = 64 + r * Math.sin(a);
    if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
  }
  g.closePath(); g.fill();
});

/** the Japanese flag: white field, red sun disc. */
const japanFlagTex = () => ctex("japanFlag", 128, 96, (g) => {
  g.fillStyle = "#f4f1ea"; g.fillRect(0, 0, 128, 96);
  g.fillStyle = "#c82a3a"; g.beginPath(); g.arc(64, 48, 26, 0, Math.PI * 2); g.fill();
});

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

type Mats = Record<string, THREE.Material>;

/** one round-canopy tree: trunk + 3 ROUND green spheres (never cones) */
function addTree(b: Batch, M: Mats, x: number, z: number, s = 1) {
  const trunk = new THREE.CylinderGeometry(0.14 * s, 0.2 * s, 1.6 * s, 10);
  trunk.translate(x, 0.8 * s, z);
  b.add(trunk, M.woodDark);
  for (const [lx, ly, lz, lr] of [[0, 2.2, 0, 1.1], [-0.7, 1.9, 0.2, 0.75], [0.7, 1.95, -0.15, 0.7]] as const) {
    const leaf = new THREE.SphereGeometry(lr * s, 14, 10);
    leaf.translate(x + lx * s, ly * s, z + lz * s);
    b.add(leaf, M.treeGreen);
  }
}

/** one palm: tall curved trunk + 6 long drooping fronds (boxes, angled down) */
function addPalm(b: Batch, M: Mats, x: number, z: number, s = 1) {
  const trunk = new THREE.CylinderGeometry(0.12 * s, 0.2 * s, 5 * s, 8);
  trunk.translate(x, 2.5 * s, z);
  b.add(trunk, M.woodDark);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const fx = Math.cos(a), fz = Math.sin(a);
    b.add(boxAt(0.18 * s, 0.06 * s, 2.2 * s, x + fx * 1.0 * s, 5.0 * s, z + fz * 1.0 * s, -0.5 * fz, 0, 0.5 * fx), M.palmGreen);
  }
  const nut = new THREE.SphereGeometry(0.35 * s, 10, 8);
  nut.translate(x, 5.0 * s, z);
  b.add(nut, M.treeGreen);
}

/** one house: warm facade + gable roof (two sloped slabs) + round windows + chimney */
function addHouse(b: Batch, M: Mats, x: number, z: number, w: number, h: number, mat: THREE.Material, roofMat: THREE.Material) {
  const d = 5;
  b.add(boxAt(w, h, d, x, h / 2, z), mat); // facade
  b.add(boxAt(w + 0.3, 0.25, d + 0.3, x, h + 0.1, z), M.stone); // cornice
  b.add(boxAt(w + 0.2, 0.12, d / 2 + 0.35, x, h + 1.0, z - d / 4, 0.6, 0, 0), roofMat); // roof slab, front slope
  b.add(boxAt(w + 0.2, 0.12, d / 2 + 0.35, x, h + 1.0, z + d / 4, -0.6, 0, 0), roofMat); // roof slab, back slope
  b.add(boxAt(0.5, 1.2, 0.5, x + w / 3, h + 1.2, z), M.brickRed); // chimney
  for (const wx of [-w / 4, w / 4]) for (const wy of [h * 0.35, h * 0.7]) {
    b.add(boxAt(0.9, 1.1, 0.08, x + wx, wy, z - d / 2 - 0.02), M.glassWarm); // warm windows on the street face
  }
  b.add(boxAt(1.1, 2.0, 0.1, x, 1.0, z - d / 2 - 0.02), M.woodDark); // door
}

/** one POW barrack: long wooden hut, gable roof, small windows, door at the end */
function addBarrack(b: Batch, M: Mats, x: number, z: number, ry = 0) {
  const w = 12, h = 2.6, d = 4;
  const g = (bw: number, bh: number, bd: number, lx: number, ly: number, lz: number, rx = 0) => {
    const geo = new THREE.BoxGeometry(bw, bh, bd);
    geo.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(lx, ly, lz),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, 0)), new THREE.Vector3(1, 1, 1)));
    return geo;
  };
  b.add(g(w, h, d, x, h / 2, z), M.barrackWood);
  b.add(g(w + 0.3, 0.14, d / 2 + 0.4, x, h + 0.7, z - d / 4, 0.55), M.barrackRoof);
  b.add(g(w + 0.3, 0.14, d / 2 + 0.4, x, h + 0.7, z + d / 4, -0.55), M.barrackRoof);
  for (let i = -2; i <= 2; i++) {
    b.add(g(0.7, 0.8, 0.06, x + i * 2.2, 1.5, z - (d / 2 + 0.02)), M.glassDark);
  }
  b.add(g(1.0, 1.9, 0.08, x + (w / 2 - 0.6), 0.95, z - (d / 2 + 0.02)), M.woodDark);
}

/** one guard tower: 4 legs + cabin + pyramid roof + searchlight */
function addTower(b: Batch, M: Mats, x: number, z: number) {
  for (const [lx, lz] of [[-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]] as const) {
    b.add(boxAt(0.18, 5.5, 0.18, x + lx, 2.75, z + lz), M.woodDark);
  }
  b.add(boxAt(2.2, 0.15, 2.2, x, 2.8, z), M.woodDark); // platform
  b.add(boxAt(2.0, 1.6, 2.0, x, 3.7, z), M.barrackWood); // cabin
  b.add(boxAt(2.3, 0.12, 2.3, x, 4.6, z), M.barrackRoof); // roof slab
  const lamp = new THREE.SphereGeometry(0.18, 10, 8);
  lamp.translate(x, 4.9, z + 0.9);
  b.add(lamp, M.glassWarm);
}

/** a fence run: posts every 3 m + 3 horizontal wire rails */
function addFence(b: Batch, M: Mats, x0: number, z0: number, x1: number, z1: number) {
  const len = Math.hypot(x1 - x0, z1 - z0), n = Math.max(2, Math.round(len / 3));
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    b.add(boxAt(0.12, 2.6, 0.12, x0 + (x1 - x0) * u, 1.3, z0 + (z1 - z0) * u), M.woodDark);
  }
  const ang = Math.atan2(x1 - x0, z1 - z0);
  for (const hy of [0.7, 1.4, 2.1, 2.5]) {
    b.add(boxAt(0.05, 0.05, len, (x0 + x1) / 2, hy, (z0 + z1) / 2, 0, ang, 0), M.ironDark);
  }
}

/** THE B-24 Liberator (real dims x 0.6: length 12 m, span 20 m).
 *  Long fuselage, glass nose, HIGH long wing, TWIN tail fins, 4 engines with
 *  propellers, belly + top turrets, US star on fuselage + wings. */
function buildB24(M: Mats, starMat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const olive = M.b24Olive, glass = M.b24Glass, dark = M.ironDark;
  const add = (geo: THREE.BufferGeometry, mat: THREE.Material) => {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = true; g.add(m);
  };
  // fuselage: long cylinder along x (nose at +x), radius 1.1
  const fus = new THREE.CylinderGeometry(1.05, 0.85, 11, 16);
  fus.rotateZ(Math.PI / 2);
  add(fus, olive);
  // glass nose: half-sphere at the front
  const nose = new THREE.SphereGeometry(1.0, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2);
  nose.rotateZ(-Math.PI / 2); nose.translate(5.5, 0, 0);
  add(nose, glass);
  // tail cone
  const tail = new THREE.CylinderGeometry(0.85, 0.25, 2.5, 12);
  tail.rotateZ(Math.PI / 2); tail.translate(-6.5, 0, 0);
  add(tail, olive);
  // HIGH wing: long thin box across z, at y +0.9
  add(boxAt(2.6, 0.28, 20, 0.5, 0.95, 0), olive);
  // wing tips rounded: half-cylinders at each tip
  for (const tz of [-10, 10]) {
    const tip = new THREE.CylinderGeometry(1.3, 1.3, 0.28, 12, 1, false, 0, Math.PI);
    tip.rotateX(Math.PI / 2); tip.rotateY(Math.PI / 2); tip.translate(0.5, 0.95, tz);
    add(tip, olive);
  }
  // TWIN tail fins (the Liberator's signature): two vertical fins at the rear
  for (const tz of [-1.6, 1.6]) {
    add(boxAt(1.8, 2.6, 0.22, -6.2, 1.5, tz), olive);
  }
  // horizontal stabiliser between the fins
  add(boxAt(1.6, 0.2, 5.2, -6.4, 0.4, 0), olive);
  // 4 engines: nacelles under the wing + prop discs + spinner cones
  for (const [ex, ez] of [[0.5, -7.2], [0.5, -3.4], [0.5, 3.4], [0.5, 7.2]] as const) {
    const nac = new THREE.CylinderGeometry(0.55, 0.5, 2.2, 12);
    nac.rotateZ(Math.PI / 2); nac.translate(ex, 0.55, ez);
    add(nac, olive);
    const disc = new THREE.CylinderGeometry(1.15, 1.15, 0.06, 20);
    disc.rotateZ(Math.PI / 2); disc.translate(ex + 1.3, 0.55, ez);
    add(disc, M.propDisc);
    const spin = new THREE.ConeGeometry(0.28, 0.6, 10);
    spin.rotateZ(-Math.PI / 2); spin.translate(ex + 1.35, 0.55, ez);
    add(spin, dark);
  }
  // top turret + belly turret (small glass domes)
  const top = new THREE.SphereGeometry(0.5, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2);
  top.translate(2.2, 1.0, 0); add(top, glass);
  const belly = new THREE.SphereGeometry(0.45, 12, 8);
  belly.translate(1.0, -1.05, 0); add(belly, glass);
  // US star insignia: on both fuselage sides + left wing top
  for (const sz of [-1.06, 1.06]) {
    const star = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.6), starMat);
    star.position.set(-1.5, 0, sz); star.rotation.y = sz > 0 ? 0 : Math.PI;
    g.add(star);
  }
  const starW = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.2), starMat);
  starW.rotation.x = -Math.PI / 2; starW.position.set(0.5, 1.1, -6);
  g.add(starW);
  return g;
}

/** a Japanese twin-engine bomber (the strafing plane): dark green, long nose,
 *  twin engines, single tail — smaller and darker than the B-24, seen from afar. */
function buildBetty(M: Mats): THREE.Group {
  const g = new THREE.Group();
  const add = (geo: THREE.BufferGeometry, mat: THREE.Material) => {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = true; g.add(m);
  };
  const fus = new THREE.CylinderGeometry(0.7, 0.5, 8, 12);
  fus.rotateZ(Math.PI / 2); add(fus, M.bettyGreen);
  const nose = new THREE.SphereGeometry(0.68, 12, 8);
  nose.scale(1.4, 1, 1); nose.translate(4, 0, 0); add(nose, M.bettyGlass);
  add(boxAt(2.0, 0.2, 12, 0, 0.6, 0), M.bettyGreen); // wing
  add(boxAt(1.2, 1.8, 0.18, -4.2, 1.0, 0), M.bettyGreen); // single tail fin
  add(boxAt(1.2, 0.16, 3.4, -4.4, 0.3, 0), M.bettyGreen); // stabiliser
  for (const ez of [-2.6, 2.6]) {
    const nac = new THREE.CylinderGeometry(0.42, 0.38, 1.6, 10);
    nac.rotateZ(Math.PI / 2); nac.translate(0, 0.35, ez); add(nac, M.bettyGreen);
    const disc = new THREE.CylinderGeometry(0.85, 0.85, 0.05, 16);
    disc.rotateZ(Math.PI / 2); disc.translate(0.95, 0.35, ez); add(disc, M.propDisc);
  }
  return g;
}

/** a Japanese Zero fighter: small, light grey-green, single engine, low wing. */
function buildZero(M: Mats): THREE.Group {
  const g = new THREE.Group();
  const add = (geo: THREE.BufferGeometry, mat: THREE.Material) => {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = true; g.add(m);
  };
  const fus = new THREE.CylinderGeometry(0.45, 0.3, 5, 10);
  fus.rotateZ(Math.PI / 2); add(fus, M.zeroGrey);
  const nose = new THREE.SphereGeometry(0.45, 10, 8);
  nose.scale(1.3, 1, 1); nose.translate(2.5, 0, 0); add(nose, M.zeroGrey);
  add(boxAt(1.4, 0.14, 7, 0, -0.1, 0), M.zeroGrey); // low wing
  add(boxAt(0.9, 1.1, 0.14, -2.6, 0.6, 0), M.zeroGrey); // tail fin
  const disc = new THREE.CylinderGeometry(0.7, 0.7, 0.05, 14);
  disc.rotateZ(Math.PI / 2); disc.translate(3.1, 0, 0); add(disc, M.propDisc);
  return g;
}

/** deterministic hash in [0, 1) */
const hh = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

/** tall obstacles (x, z) — mirrored in check-clearance.py */
const PILLARS: [number, number][] = [
  [-28, -14], [28, -14], [-28, 14], [28, 14], // stadium floodlight poles
  [72, -8], [88, -8], // airfield light poles
  [-78, -66], [-42, -66], // Ofuna guard towers
  [52, -66], [68, -66], // Omori guard towers
  [-8, -128], [8, -128], // Naoetsu guard towers
  [-20, -168], [20, -168], // homecoming street lamp poles
];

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
  private stormClouds: THREE.Mesh[] = [];
  private birds: { g: THREE.Group; wl: THREE.Mesh; wr: THREE.Mesh; r: number; y: number; a0: number }[] = [];
  private b24SuperMan: THREE.Group; // parked at the airfield (S2), then flying over Nauru (S2b)
  private b24Hornet: THREE.Group; // the Green Hornet: flying (S3a) -> diving (S3b) -> sunk
  private zero: THREE.Group; // Japanese Zero attacking Super Man over Nauru (S2b)
  private betty: THREE.Group; // the Japanese bomber strafing the raft (S1 hook + S3)
  private raft: THREE.Group; // THE story object — two lashed rubber rafts
  private raft2: THREE.Group; // the second small raft (lashed beside the first)
  private foam: THREE.Mesh; // white foam ring around the raft
  private sharks: THREE.Group[] = [];
  private albatross: THREE.Group; // the white bird that lands on the raft (S3)
  private beam: THREE.Group; // the heavy wooden beam Louie holds at Naoetsu (S4)
  private torch: THREE.Group; // the Olympic torch (S7c + S8)
  private splash: THREE.Group; // the crash splash (S3b)
  private rain: THREE.Mesh[] = [];
  private flagJP: THREE.Mesh; // Japanese flag at Kwajalein (S3/S4)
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
    // ---- 6 big puff clouds, always visible (billboarded toward the camera) ----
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
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.35, d = 500 + (i % 3) * 120;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: cloudTex, transparent: true, opacity: 0.95, depthWrite: false, fog: false }));
      const w = 100 + (i % 4) * 20;
      m.position.set(Math.cos(a) * d, 110 + (i % 3) * 30, Math.sin(a) * d); m.scale.set(w, w / 2, 1);
      m.layers.set(NOINK);
      this.clouds.push(m); R.add(m);
    }
    // ---- 3 dark storm clouds over the ocean (only visible in the storm beat) ----
    const stormTex = (() => {
      const cv = document.createElement("canvas"); cv.width = 256; cv.height = 128;
      const g = cv.getContext("2d")!;
      const blob = (x: number, y: number, r: number) => {
        const gr = g.createRadialGradient(x, y, 0, x, y, r);
        gr.addColorStop(0, "rgba(70,70,85,1)"); gr.addColorStop(0.7, "rgba(70,70,85,0.9)"); gr.addColorStop(1, "rgba(70,70,85,0)");
        g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
      };
      blob(128, 78, 55); blob(78, 88, 42); blob(180, 88, 42); blob(128, 55, 38);
      const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
    })();
    for (let i = 0; i < 3; i++) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: stormTex, transparent: true, opacity: 0.95, depthWrite: false, fog: false }));
      m.position.set(RAFT_POS[0] - 30 + i * 30, 55 + (i % 2) * 10, RAFT_POS[2] - 40 + i * 15);
      m.scale.set(90, 45, 1);
      m.layers.set(NOINK); m.visible = false;
      this.stormClouds.push(m); R.add(m);
    }

    // ---- materials ----
    const b = new Batch();
    M.apron = lam("zApron", () => ({ color: "#9a9a98" }));
    M.grass = lam("zGrass", () => ({ color: "#5a9a4a" }));
    M.trackRed = lam("zTrackRed", () => ({ color: "#a05038" }));
    M.trackLine = lam("zTrackLine", () => ({ color: "#f4f1ea" }));
    M.infield = lam("zInfield", () => ({ color: "#4a9142" }));
    M.standBase = lam("zStandBase", () => ({ color: "#8a8578" }));
    M.crowdStand = lam("zCrowdStand", () => ({ map: crowdTex(), color: "#ffffff" }));
    M.runway = lam("zRunway", () => ({ color: "#6a6a6a" }));
    M.runwayLine = lam("zRunwayLine", () => ({ color: "#e8e0c8" }));
    M.sea = lam("zSea", () => ({ map: seaTex(), color: "#ffffff" }));
    M.seaDark = lam("zSeaDark", () => ({ color: "#123a5a" }));
    M.sand = lam("zSand", () => ({ color: "#d8c090" }));
    M.b24Olive = lam("zB24Olive", () => ({ color: "#5a6a3a" }));
    M.b24Glass = lam("zB24Glass", () => ({ color: "#9ac8e8", transparent: true, opacity: 0.75 }));
    M.propDisc = lam("zPropDisc", () => ({ color: "#c8c8c8", transparent: true, opacity: 0.35 }));
    M.bettyGreen = lam("zBettyGreen", () => ({ color: "#2a4a2a" }));
    M.bettyGlass = lam("zBettyGlass", () => ({ color: "#7aa8c8", transparent: true, opacity: 0.7 }));
    M.zeroGrey = lam("zZeroGrey", () => ({ color: "#7a8a7a" }));
    M.starMat = lam("zStarMat", () => ({ map: starTex(), color: "#ffffff" }));
    M.japanFlag = lam("zJapanFlag", () => ({ map: japanFlagTex(), color: "#ffffff" }));
    M.raftYellow = lam("zRaftYellow", () => ({ color: "#e8a020" }));
    M.raftOrange = lam("zRaftOrange", () => ({ color: "#d87020" }));
    M.rope = lam("zRope", () => ({ color: "#c8b890" }));
    M.sharkGrey = lam("zSharkGrey", () => ({ color: "#5a6a7a" }));
    M.foamWhite = lam("zFoamWhite", () => ({ color: "#f4f8f8", transparent: true, opacity: 0.85 }));
    M.wood = lam("zWood", () => ({ color: "#a07a4e" }));
    M.woodDark = lam("zWoodDark", () => ({ color: "#6e4b33" }));
    M.barrackWood = lam("zBarrackWood", () => ({ color: "#8a6a42" }));
    M.barrackRoof = lam("zBarrackRoof", () => ({ color: "#4a4038" }));
    M.glassDark = lam("zGlassDark", () => ({ color: "#2a3540" }));
    M.glassWarm = lam("zGlassWarm", () => ({ color: "#ffd98a" }));
    M.ironDark = lam("zIronDark", () => ({ color: "#2a2a30" }));
    M.stone = lam("zStone", () => ({ color: "#c8b89a" }));
    M.brickRed = lam("zBrickRed", () => ({ color: "#a05038" }));
    M.houseCream = lam("zHouseCream", () => ({ color: "#e8d8b8" }));
    M.houseRose = lam("zHouseRose", () => ({ color: "#d8a898" }));
    M.roofSlate = lam("zRoofSlate", () => ({ color: "#5a5a68" }));
    M.roofBrown = lam("zRoofBrown", () => ({ color: "#7a4a38" }));
    M.treeGreen = lam("zTreeGreen", () => ({ color: "#4a9142" }));
    M.palmGreen = lam("zPalmGreen", () => ({ color: "#3a7a3a" }));
    M.cobble = lam("zCobble", () => ({ color: "#8a8578" }));
    M.sidewalk = lam("zSidewalk", () => ({ color: "#c8bfa8" }));
    M.mountainGrey = lam("zMountainGrey", () => ({ color: "#6a6a72" }));
    M.snowWhite = lam("zSnowWhite", () => ({ color: "#f4f6f8" }));
    M.coalBlack = lam("zCoalBlack", () => ({ color: "#1a1a1e" }));
    M.tentCanvas = lam("zTentCanvas", () => ({ color: "#e8dcc0" }));
    M.tentStripe = lam("zTentStripe", () => ({ color: "#a03030" }));
    M.beamWood = lam("zBeamWood", () => ({ color: "#7a5230" }));
    M.torchFlame = lam("zTorchFlame", () => ({ color: "#ff8a20" }));
    M.paperWhite = lam("zPaperWhite", () => ({ color: "#f4f1ea" }));
    M.bannerRed = lam("zBannerRed", () => ({ color: "#a03030" }));

    // ---- ground: one big apron under every zone ----
    b.add(quadUp(-140, 140, -200, 200, 60, 60), M.apron);
    // ---- Zone A: Berlin Olympic stadium — grass, red track, stands ----
    b.add(quadUp(-30, 30, -16, 16, 12, 6, 0.05), M.grass);
    b.add(quadUp(-28, 28, -6, 6, 12, 2, 0.08), M.trackRed); // the red running track
    for (let l = -2; l <= 2; l++) {
      b.add(quadUp(-28, 28, l * 2.4 - 0.06, l * 2.4 + 0.06, 12, 0.05, 0.11), M.trackLine); // lane lines
    }
    b.add(quadUp(-0.3, 0.3, -6, 6, 0.2, 2, 0.12), M.trackLine); // the finish line (white, across the track)
    b.add(quadUp(-28, 28, -14, -6, 12, 2, 0.06), M.infield); // infield, north side
    b.add(quadUp(-28, 28, 6, 14, 12, 2, 0.06), M.infield); // infield, south side
    // stands: 3 tiers each side, crowd texture on the front faces
    for (const sz of [-1, 1]) {
      for (let tier = 0; tier < 3; tier++) {
        const z0 = sz > 0 ? 16 + tier * 4 : -16 - (tier + 1) * 4;
        const z1 = sz > 0 ? 20 + tier * 4 : -12 - tier * 4;
        b.add(boxAt(60, 2.2 + tier * 1.6, 4, 0, 1.1 + tier * 1.6, (z0 + z1) / 2), M.standBase);
        const crowd = new THREE.PlaneGeometry(58, 2.0 + tier * 1.2);
        crowd.translate(0, 1.6 + tier * 1.6, sz > 0 ? z0 + 0.05 : z1 - 0.05);
        if (sz < 0) crowd.rotateY(Math.PI);
        b.add(crowd, M.crowdStand);
      }
    }
    // floodlight poles at the stadium corners (in PILLARS)
    for (const [px, pz] of [[-28, -14], [28, -14], [-28, 14], [28, 14]] as const) {
      const pole = new THREE.CylinderGeometry(0.12, 0.16, 14, 8);
      pole.translate(px, 7, pz);
      b.add(pole, M.ironDark);
      const head = new THREE.BoxGeometry(1.6, 0.8, 0.4);
      head.translate(px, 14.2, pz);
      b.add(head, M.glassWarm);
    }
    // flags on the stadium rim (many — a big international meet)
    for (let i = 0; i < 8; i++) {
      const fx = -28 + i * 8;
      const pole = new THREE.CylinderGeometry(0.05, 0.05, 3.5, 6);
      pole.translate(fx, 1.75, -17.5);
      b.add(pole, M.ironDark);
      b.add(boxAt(1.1, 0.7, 0.04, fx + 0.55, 3.1, -17.5), i % 2 ? M.bannerRed : M.paperWhite);
    }
    // ---- Zone B: Funafuti airfield — runway, tents, palms, drums ----
    b.add(quadUp(60, 110, -10, 10, 10, 4, 0.05), M.runway);
    b.add(quadUp(60, 110, -0.15, 0.15, 10, 0.1, 0.08), M.runwayLine); // centre line
    for (let i = 0; i < 6; i++) {
      b.add(quadUp(62 + i * 8, 66 + i * 8, -0.5, 0.5, 1, 0.2, 0.09), M.runwayLine); // dashes
    }
    b.add(quadUp(60, 110, -16, -10, 10, 1, 0.06), M.grass);
    b.add(quadUp(60, 110, 10, 16, 10, 1, 0.06), M.grass);
    // tents (crew quarters) along the north edge
    for (const [tx, tz] of [[66, -13], [78, -13], [90, -13]] as const) {
      b.add(boxAt(4, 2.2, 3, tx, 1.1, tz), M.tentCanvas);
      b.add(boxAt(4.2, 0.12, 1.8, tx, 2.4, tz - 0.75, 0.55, 0, 0), M.tentStripe);
      b.add(boxAt(4.2, 0.12, 1.8, tx, 2.4, tz + 0.75, -0.55, 0, 0), M.tentStripe);
    }
    // fuel drums (many — a busy airfield)
    for (let i = 0; i < 8; i++) {
      const drum = new THREE.CylinderGeometry(0.35, 0.35, 0.9, 10);
      drum.translate(64 + (i % 4) * 1.0, 0.45, 12 + Math.floor(i / 4) * 1.0);
      b.add(drum, i % 2 ? M.ironDark : M.brickRed);
    }
    for (const [px, pz] of [[62, 14], [72, 14], [104, 14], [108, -14]] as const) addPalm(b, M, px, pz, 1.2);
    for (const [px, pz] of [[72, -8], [88, -8]] as const) {
      const pole = new THREE.CylinderGeometry(0.1, 0.14, 9, 8);
      pole.translate(px, 4.5, pz);
      b.add(pole, M.ironDark);
    }
    // ---- Zone C: the Pacific Ocean — a huge sea plane around the raft ----
    b.add(quadUp(-120, 120, 20, 180, 40, 26, 0.02), M.sea);
    // a darker deep-water patch far out (depth cue)
    b.add(quadUp(-120, 120, 140, 180, 40, 6, 0.03), M.seaDark);
    // ---- Zone D: Kwajalein beach — sand, palms, huts, the sea's edge ----
    b.add(quadUp(-100, -60, 30, 60, 8, 6, 0.05), M.sand);
    b.add(quadUp(-100, -60, 20, 30, 8, 2, 0.04), M.sea);
    for (const [px, pz] of [[-96, 50], [-88, 54], [-70, 52], [-64, 44]] as const) addPalm(b, M, px, pz, 1.3);
    for (const [hx, hz] of [[-94, 36], [-66, 36]] as const) {
      b.add(boxAt(3.5, 2.2, 3, hx, 1.1, hz), M.barrackWood);
      b.add(boxAt(3.7, 0.12, 1.9, hx, 2.4, hz - 0.75, 0.55, 0, 0), M.barrackRoof);
      b.add(boxAt(3.7, 0.12, 1.9, hx, 2.4, hz + 0.75, -0.55, 0, 0), M.barrackRoof);
    }
    // ---- Zone E: Ofuna camp — barracks + fence + towers ----
    b.add(quadUp(-72, -48, -72, -48, 6, 6, 0.05), M.cobble);
    addBarrack(b, M, -66, -66);
    addBarrack(b, M, -54, -66);
    addBarrack(b, M, -66, -54);
    addFence(b, M, -72, -72, -48, -72);
    addFence(b, M, -72, -48, -48, -48);
    addFence(b, M, -72, -72, -72, -48);
    addFence(b, M, -48, -72, -48, -48);
    addTower(b, M, -78, -66); addTower(b, M, -42, -66);
    // ---- Zone F: Omori camp — barracks + fence + towers + bay water ----
    b.add(quadUp(48, 72, -72, -48, 6, 6, 0.05), M.cobble);
    b.add(quadUp(48, 72, -48, -40, 6, 2, 0.04), M.sea); // Tokyo Bay at the camp's edge
    addBarrack(b, M, 66, -66);
    addBarrack(b, M, 54, -66);
    addBarrack(b, M, 66, -54);
    addFence(b, M, 48, -72, 72, -72);
    addFence(b, M, 48, -48, 72, -48);
    addFence(b, M, 48, -72, 48, -48);
    addFence(b, M, 72, -72, 72, -48);
    addTower(b, M, 52, -66); addTower(b, M, 68, -66);
    // ---- Zone G: Naoetsu camp — barracks + fence + towers + snowy mountains ----
    b.add(quadUp(-16, 16, -136, -104, 6, 6, 0.05), M.cobble);
    addBarrack(b, M, -13, -120);
    addBarrack(b, M, 13, -120);
    addBarrack(b, M, 0, -110);
    addFence(b, M, -16, -136, 16, -136);
    addFence(b, M, -16, -104, 16, -104);
    addFence(b, M, -16, -136, -16, -104);
    addFence(b, M, 16, -136, 16, -104);
    addTower(b, M, -8, -128); addTower(b, M, 8, -128);
    // the coal pile Louie worked at (dark mound)
    {
      const coal = new THREE.SphereGeometry(2.2, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2);
      coal.scale(1, 0.7, 1); coal.translate(12, 0.05, -112);
      b.add(coal, M.coalBlack);
    }
    // snowy mountains behind the camp (big round peaks, never cones)
    for (const [mx, mz, ms] of [[-30, -150, 14], [0, -158, 18], [30, -150, 14], [-55, -145, 11], [55, -145, 11]] as const) {
      const peak = new THREE.SphereGeometry(ms, 20, 14);
      peak.scale(1, 0.75, 1); peak.translate(mx, 0, mz);
      b.add(peak, M.mountainGrey);
      const cap = new THREE.SphereGeometry(ms * 0.45, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2);
      cap.translate(mx, ms * 0.62, mz);
      b.add(cap, M.snowWhite);
    }
    // ---- Zone H: Torrance homecoming street — houses, trees, lamps, banners ----
    b.add(quadUp(-30, 30, -176, -144, 12, 6, 0.05), M.cobble);
    b.add(quadUp(-30, 30, -144, -141.5, 12, 1, 0.06), M.sidewalk);
    b.add(quadUp(-30, 30, -178.5, -176, 12, 1, 0.06), M.sidewalk);
    for (const [hx, hm, hr] of [[-24, M.houseCream, M.roofSlate], [-16, M.houseRose, M.roofBrown], [-8, M.houseCream, M.roofSlate], [8, M.houseRose, M.roofBrown], [16, M.houseCream, M.roofSlate], [24, M.houseRose, M.roofBrown]] as const) {
      addHouse(b, M, hx, -181, 7, 6 + (hx % 3), hm, hr);
    }
    for (const [hx, hm, hr] of [[-20, M.houseRose, M.roofBrown], [12, M.houseCream, M.roofSlate], [26, M.houseRose, M.roofBrown]] as const) {
      addHouse(b, M, hx, -139, 7, 6, hm, hr);
    }
    for (const [tx, tz] of [[-20, -142.5], [-4, -142.5], [12, -142.5], [26, -142.5], [-12, -177.5], [4, -177.5], [20, -177.5]] as const) addTree(b, M, tx, tz, 1.1);
    for (const [lx, lz] of [[-20, -168], [20, -168]] as const) {
      const pole = new THREE.CylinderGeometry(0.06, 0.08, 3.2, 8);
      pole.translate(lx, 1.6, lz);
      b.add(pole, M.ironDark);
      const lampBall = new THREE.SphereGeometry(0.22, 12, 8);
      lampBall.translate(lx, 3.3, lz);
      b.add(lampBall, M.glassWarm);
    }
    // the revival tent at the far end of the street (the 1949 meeting)
    {
      const tx = 24, tz = -160;
      b.add(boxAt(7, 3, 5, tx, 1.5, tz), M.tentCanvas);
      b.add(boxAt(7.2, 0.14, 2.8, tx, 3.2, tz - 1.25, 0.55, 0, 0), M.tentStripe);
      b.add(boxAt(7.2, 0.14, 2.8, tx, 3.2, tz + 1.25, -0.55, 0, 0), M.tentStripe);
      const pole = new THREE.CylinderGeometry(0.07, 0.07, 5.5, 6);
      pole.translate(tx, 2.75, tz);
      b.add(pole, M.woodDark);
    }
    b.build(R);

    // ---- THE B-24s: Super Man parked at the airfield, the Green Hornet (flown in update) ----
    {
      const sm = buildB24(M, M.starMat);
      sm.position.set(B24_PARKED[0], 1.35, B24_PARKED[2]);
      sm.rotation.y = 0; // nose +x, down the runway (runway runs along x)
      this.b24SuperMan = sm;
      R.add(sm);
    }
    {
      const gh = buildB24(M, M.starMat);
      this.b24Hornet = gh;
      R.add(gh);
    }
    // ---- the Zero over Nauru + the Betty strafing the raft ----
    {
      this.zero = buildZero(M);
      R.add(this.zero);
    }
    {
      this.betty = buildBetty(M);
      R.add(this.betty);
    }
    // ---- THE raft: two lashed yellow rubber rafts + rope + foam ring ----
    {
      const rg = new THREE.Group();
      const tube = new THREE.TorusGeometry(1.15, 0.28, 10, 24);
      tube.rotateX(Math.PI / 2);
      const t1 = new THREE.Mesh(tube, M.raftYellow);
      t1.position.y = 0.28; t1.castShadow = true;
      const floor = new THREE.CylinderGeometry(1.1, 1.1, 0.08, 20);
      floor.translate(0, 0.12, 0);
      const f1 = new THREE.Mesh(floor, M.raftOrange);
      f1.castShadow = true;
      rg.add(t1, f1);
      // rope lines around the tube
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const knot = new THREE.SphereGeometry(0.07, 6, 6);
        knot.translate(Math.cos(a) * 1.15, 0.42, Math.sin(a) * 1.15);
        rg.add(new THREE.Mesh(knot, M.rope));
      }
      rg.position.set(RAFT_POS[0], 0.05, RAFT_POS[2]);
      this.raft = rg;
      R.add(rg);
    }
    {
      const rg2 = new THREE.Group();
      const tube = new THREE.TorusGeometry(0.85, 0.24, 10, 20);
      tube.rotateX(Math.PI / 2);
      const t1 = new THREE.Mesh(tube, M.raftYellow);
      t1.position.y = 0.26; t1.castShadow = true;
      const floor = new THREE.CylinderGeometry(0.8, 0.8, 0.08, 16);
      floor.translate(0, 0.1, 0);
      rg2.add(t1, new THREE.Mesh(floor, M.raftOrange));
      rg2.position.set(RAFT_POS[0] - 2.1, 0.05, RAFT_POS[2] + 0.6);
      this.raft2 = rg2;
      R.add(rg2);
    }
    // white foam ring around the raft (reads as water breaking on the raft)
    {
      const foamGeo = new THREE.RingGeometry(1.55, 2.15, 32);
      foamGeo.rotateX(-Math.PI / 2);
      this.foam = new THREE.Mesh(foamGeo, M.foamWhite);
      this.foam.position.set(RAFT_POS[0], 0.06, RAFT_POS[2]);
      R.add(this.foam);
    }
    // ---- sharks: 3 grey dorsal fins circling the raft ----
    for (let i = 0; i < 3; i++) {
      const sg = new THREE.Group();
      const fin = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.8, 4), M.sharkGrey);
      fin.rotation.y = Math.PI / 4; fin.scale.set(1, 1, 0.4);
      fin.position.y = 0.3;
      const back = new THREE.Mesh(new THREE.SphereGeometry(0.5, 10, 6), M.sharkGrey);
      back.scale.set(1.6, 0.35, 0.5); back.position.y = 0.05;
      sg.add(fin, back);
      this.sharks.push(sg);
      R.add(sg);
    }
    // ---- the albatross: a big white bird that lands on the raft ----
    {
      const ag = new THREE.Group();
      const bodyMat = twoTone(new THREE.MeshLambertMaterial({ color: "#f4f1ea" }), 0.15);
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), bodyMat);
      body.scale.set(1, 0.8, 1.8);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), bodyMat);
      head.position.set(0, 0.2, 0.45);
      const beak = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.3, 8), M.raftOrange);
      beak.rotation.x = Math.PI / 2; beak.position.set(0, 0.2, 0.7);
      const wingL = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.04, 0.35), bodyMat);
      wingL.position.set(-0.5, 0.1, 0);
      const wingR = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.04, 0.35), bodyMat);
      wingR.position.set(0.5, 0.1, 0);
      ag.add(body, head, beak, wingL, wingR);
      ag.position.set(RAFT_POS[0] - 0.6, 0.55, RAFT_POS[2] - 0.4);
      this.albatross = ag;
      R.add(ag);
    }
    // ---- the heavy wooden beam at Naoetsu ----
    {
      const bg = new THREE.Group();
      const beam = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.25, 2.6), M.beamWood);
      beam.castShadow = true;
      bg.add(beam);
      this.beam = bg;
      R.add(bg);
    }
    // ---- the Olympic torch ----
    {
      const tg = new THREE.Group();
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.07, 0.35, 10), M.woodDark);
      cup.position.y = 0.55;
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.5, 8), M.woodDark);
      handle.position.y = 0.2;
      const flame = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.45, 10), M.torchFlame);
      flame.position.y = 0.95;
      tg.add(cup, handle, flame);
      this.torch = tg;
      R.add(tg);
    }
    // ---- the crash splash: white foam cone + spray (grows at CRASH) ----
    {
      const sg = new THREE.Group();
      const cone = new THREE.Mesh(new THREE.ConeGeometry(2.2, 4.5, 16, 1, true), M.foamWhite);
      cone.position.y = 2.0;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.35, 8, 24), M.foamWhite);
      ring.rotation.x = Math.PI / 2; ring.position.y = 0.3;
      sg.add(cone, ring);
      sg.position.set(RAFT_POS[0] + 18, 0.05, RAFT_POS[2] + 6);
      this.splash = sg;
      R.add(sg);
    }
    // ---- rain over the raft (storm beat): 36 thin streaks, falling smoothly ----
    {
      const rainMat = new THREE.MeshBasicMaterial({ color: "#cfe0f0", transparent: true, opacity: 0.5 });
      for (let i = 0; i < 36; i++) {
        const streak = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.9, 0.03), rainMat);
        const a = hh(i, 1) * Math.PI * 2, r = 2 + hh(i, 2) * 8;
        streak.position.set(RAFT_POS[0] + Math.cos(a) * r, 1 + hh(i, 3) * 5, RAFT_POS[2] + Math.sin(a) * r);
        streak.rotation.z = 0.12;
        this.rain.push(streak);
        R.add(streak);
      }
    }
    // ---- the Japanese flag at Kwajalein beach ----
    {
      const pole = new THREE.CylinderGeometry(0.06, 0.08, 5, 8);
      pole.translate(-80, 2.5, 34);
      b.add(pole, M.ironDark);
      this.flagJP = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.2), M.japanFlag);
      this.flagJP.position.set(-79.2, 4.4, 34);
      this.flagJP.rotation.y = 0.3;
      R.add(this.flagJP);
      b.build(R);
    }

    // ---- small birds circling in the day sky (hidden at night) ----
    {
      const birdMat = twoTone(new THREE.MeshLambertMaterial({ color: "#2a2a30" }), 0.15);
      for (let i = 0; i < 3; i++) {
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
    // storm clouds only during the storm beat (S3, STORM..STRAFE)
    const stormOn = id === 3 && f >= STORM && f < STRAFE;
    for (const m2 of this.stormClouds) {
      m2.visible = stormOn;
      if (stormOn) m2.lookAt(cam.position.x, m2.position.y, cam.position.z);
    }
    // ---- THE Green Hornet: flying level (S3a) -> diving (S3b, crashU) -> sunk ----
    // Flight path dives diagonally toward the splash point (RAFT+18, +6) so the
    // plane's last seen position IS where the splash erupts — no teleport.
    {
      const gh = this.b24Hornet;
      if (id === 3 && f < CRASH + 14) {
        // visible 14 f PAST the crash so the impact reads: nose-down at the splash
        // point while the foam erupts, then it sinks (was: hidden exactly at CRASH,
        // when the splash was still scale 0 — the crash frame showed empty ocean)
        const u = crashU(f);
        gh.visible = true;
        gh.position.set(-30 + 48 * u, 26 - 25 * u, RAFT_POS[2] - 30 + 36 * u);
        gh.rotation.set(0, 0, -0.45 * u); // nose +x, pitching down as the engines fail
      } else {
        gh.visible = false; // parked Super Man is the airfield plane; the Hornet is sunk after the crash
      }
    }
    // ---- Super Man: parked at the airfield (S2) — the Nauru attack is staged
    //  with the Zero flying past it in the sky (S2b); the plane itself stays parked
    //  (its damage is told by the narration + smoke fx from cast.ts)
    this.b24SuperMan.visible = id === 2;
    // ---- the Zero: dives past Super Man during the Nauru beat (S2b) ----
    {
      const z = this.zero;
      const on = id === 2 && f >= NAURU && f < LEMON;
      z.visible = on;
      if (on) {
        const u = clamp01((f - NAURU) / (LEMON - NAURU));
        z.position.set(60 + 60 * u, 14 - 4 * u, -6 + 12 * u);
        z.rotation.set(0, -0.2, -0.25); // nose +x, slightly toward +z, banking
      }
    }
    // ---- the Betty: strafing passes over the raft (hook S1 + S3 STRAFE) ----
    {
      const bt = this.betty;
      const hookPass = id === 1 && f >= BOTH - 30;
      const strafePass = id === 3 && f >= STRAFE && f < STRAFE + 150;
      bt.visible = hookPass || strafePass;
      if (bt.visible) {
        const u = hookPass ? clamp01((f - (BOTH - 30)) / 120) : clamp01((f - STRAFE) / 150);
        bt.position.set(RAFT_POS[0] - 40 + 80 * u, 22 - 6 * u, RAFT_POS[2] - 25);
        bt.rotation.set(0, 0, -0.12); // nose +x, slight bank
      }
    }
    // ---- THE raft: gentle bob on the sea (never a jump — smooth sine) ----
    {
      const bobY = raftBob(f);
      const raftOn = id === 1 || id === 3 || (id === 6 && f < SUNRISE);
      this.raft.visible = raftOn;
      this.raft2.visible = raftOn;
      this.foam.visible = raftOn;
      if (raftOn) {
        this.raft.position.y = 0.05 + bobY;
        this.raft.rotation.z = 0.02 * Math.sin(f * 0.02);
        this.raft2.position.y = 0.05 + bobY * 0.8;
        this.raft2.rotation.z = -0.02 * Math.sin(f * 0.02 + 1);
        this.foam.position.y = 0.06;
        const fs = 1 + 0.03 * Math.sin(f * 0.03);
        this.foam.scale.set(fs, 1, fs);
      }
    }
    // ---- sharks circle the raft (S1 + S3, slow smooth orbit) ----
    {
      const sharkOn = id === 1 || (id === 3 && f >= SHARKS);
      this.sharks.forEach((sg, i) => {
        sg.visible = sharkOn;
        if (!sharkOn) return;
        const a = i * 2.1 + f * 0.004;
        sg.position.set(RAFT_POS[0] + Math.cos(a) * (5 + i), 0.02, RAFT_POS[2] + Math.sin(a) * (5 + i));
        sg.rotation.y = -a + Math.PI / 2;
      });
    }
    // ---- the albatross lands on the raft (S3, from the fish beat) ----
    {
      const on = id === 3 && f >= SHARKS && f < DAY33;
      this.albatross.visible = on;
      if (on) {
        const landU = smooth((f - SHARKS) / 60);
        this.albatross.position.set(RAFT_POS[0] - 0.6, 0.55 + 6 * (1 - landU), RAFT_POS[2] - 0.4);
      }
    }
    // ---- the crash splash: grows at CRASH, fades after 60 f ----
    {
      const u = splashU(f);
      this.splash.visible = id === 3 && u > 0;
      if (this.splash.visible) {
        this.splash.scale.set(0.4 + 0.6 * u, u, 0.4 + 0.6 * u);
        (this.splash.children[0] as THREE.Mesh).visible = u < 0.9;
      }
    }
    // ---- rain falls over the raft during the storm (smooth modulo fall) ----
    for (let i = 0; i < this.rain.length; i++) {
      const st = this.rain[i];
      st.visible = stormOn;
      if (stormOn) st.position.y = 6 - ((f * 0.35 + i * 0.37) % 6);
    }
    // ---- the beam: Louie holds it overhead at Naoetsu (S4, BEAM..THIRTYSEVEN+) ----
    {
      const u = beamU(f);
      this.beam.visible = id === 4 && u > 0;
      if (this.beam.visible) {
        // just above Louie's upturned hands (his head top is ~1.6 m; was 2.05+0.35u,
        // which floated visibly above him) — the beam rests ON his hands, not in the air
        this.beam.position.set(0, 1.78 + 0.18 * u, -120);
        this.beam.rotation.y = Math.PI / 2;
        this.beam.rotation.z = 0.03 * Math.sin(f * 0.05); // a slow strain tremble, never a flicker
      }
    }
    // ---- the Olympic torch: in old Louie's hand (S7c + S8, TRACK) ----
    {
      const u = torchU(f);
      this.torch.visible = (id === 7 && f >= TORCH) || id === 8;
      if (this.torch.visible) {
        const pos = louieTorchAt(f);
        this.torch.position.set(pos.x + 0.55, 1.15 + 0.35 * u, pos.z);
        const fl = this.torch.children[2] as THREE.Mesh;
        const fs = 1 + 0.12 * Math.sin(f * 0.3);
        fl.scale.set(fs, 1 + 0.15 * Math.sin(f * 0.23), fs);
      }
    }
    // ---- small birds circle in the day sky only ----
    const daySky = s.light !== "night";
    this.birds.forEach((bd, i) => {
      bd.g.visible = daySky;
      if (!daySky) return;
      const a = bd.a0 + f * 0.0016;
      bd.g.position.set(Math.cos(a) * bd.r, bd.y, 40 + Math.sin(a) * bd.r);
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
    void tau; void smooth; void clamp01; void D0; void STADIUM; void AIRFIELD; void B24_PARKED;
    void OCEAN; void RAFT_POS; void BEACH; void OFUNA; void OMORI; void NAOETSU; void HOME;
    void crashU; void splashU; void beamU; void torchU; void raftBob;
    void BOTH; void HITLER; void NAURU; void LEMON; void CRASH; void SHARKS; void STORM;
    void STRAFE; void DAY33; void DAY47; void KWAJALEIN; void OFUNA_W; void BIRD; void BEAM;
    void THIRTYSEVEN; void LUCKILY; void UNLUCKILY; void SUNRISE; void SURRENDER; void GRAHAM;
    void TORCH; void UNBROKEN;
    return focus;
  }
}
