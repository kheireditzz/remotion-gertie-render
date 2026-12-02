// Mona Lisa Theft — EASY-RENDER version (MonaLisaTheftLong, 1920x1080, 30 fps, 8076 frames).
// Paris 1911-1914: the Salon Carré (red gallery walls, gold-framed paintings, parquet,
// benches, tall windows, the storeroom nook), the service stairwell (frame + glass
// abandoned on the steps), a Paris street (cobbles, houses, round trees, lamps, 1911
// Parisians), the police office (interrogation desk), Peruggia's room (bed + the wooden
// trunk with a false bottom + writing desk), the Florence gallery (examination table,
// Geri + Poggi + magnifier), the courtroom (judge's bench + gavel), and the modern
// Louvre (the painting behind bulletproof glass, a long queue, golden hour).
// The Mona Lisa is ONE story-object group that travels: wall -> hands -> under the smock
// -> trunk -> Florence table -> Florence display -> modern wall behind glass.
// MANY visitors / Parisians / crowds (cast), round trees, clouds. No DOF, no bloom,
// MSAA 0, shadow map 1024.
// Anti-flicker: floors / props sit 0.05-0.1 m above the ground plane, never coplanar;
// the painting / trunk lid / gavel animate over 12-24 f (no pop-in anywhere).
// Camera safety (Video 17 lesson): every pillar stands >= 5 m from every camera path
// and >= 2.5 m from every look-ray — pillars only at the positions listed in PILLARS.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Batch, V, lam, boxGeo } from "./build";
import { ctex } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, D0, SHOTS, MONA_WALL, STAIR, PARIS_ST, POLICE, DESK_POLICE, ROOM, TRUNK_POS,
  BED_POS, DESK_ROOM, FLORENCE, TABLE_FLORENCE, COURT, JUDGE_BENCH, MODERN, MONA_MODERN,
  camAt, V3, smooth, clamp01, ShotDef,
  liftU, offWallU, hideSmockU, trunkU, gavelU,
  EARTH, MONA, PLAN, STOREROOM, HOOKS, STAIRWELL, SMOCK, SMOCK2, PARIS, BEROUD, WALL,
  GONE, COLOSSAL, APOLLINAIRE, PICASSO, NEWSPAPERS, TRUNK, MONTHS, LUCKILY, UNLUCKILY,
  RUMOUR, GERI, LIRE, POGGI, ARRESTED2, THOUSAND, TRIAL, SENTENCED, SEVEN, QUEUE,
  MYSTERY, DISAPPEARED } from "./story";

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

/** the little portrait itself, painted on canvas: dark hair framing a pale face,
 *  a dark green dress, folded hands, a green-brown landscape behind — readable as
 *  the Mona Lisa at 0.5 m, never text. */
const monaTex = () => ctex("monaLisa", 256, 384, (g) => {
  g.fillStyle = "#5a6a4a"; g.fillRect(0, 0, 256, 384); // landscape behind
  g.fillStyle = "#7a8a5a"; g.fillRect(0, 0, 256, 150);
  g.fillStyle = "#8a7a5a"; g.beginPath(); g.ellipse(60, 120, 45, 30, 0.3, 0, Math.PI * 2); g.fill(); // hills
  g.beginPath(); g.ellipse(200, 110, 50, 32, -0.3, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#6a5a4a"; g.fillRect(0, 300, 256, 84); // parapet
  g.fillStyle = "#2a2018"; // dark hair, framing the face
  g.beginPath(); g.ellipse(128, 190, 78, 105, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#e8c9a0"; // the face
  g.beginPath(); g.ellipse(128, 175, 46, 62, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#2a2018"; // hair falling each side of the face
  g.beginPath(); g.ellipse(86, 200, 18, 70, 0.15, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.ellipse(170, 200, 18, 70, -0.15, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#1f1a16"; // eyes + brows + the famous small smile
  g.beginPath(); g.ellipse(112, 168, 7, 4, 0, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.ellipse(144, 168, 7, 4, 0, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#1f1a16"; g.lineWidth = 3; g.beginPath(); g.moveTo(104, 150); g.quadraticCurveTo(112, 146, 120, 150); g.stroke();
  g.beginPath(); g.moveTo(136, 150); g.quadraticCurveTo(144, 146, 152, 150); g.stroke();
  g.beginPath(); g.moveTo(118, 200); g.quadraticCurveTo(128, 205, 138, 200); g.stroke();
  g.fillStyle = "#2a4030"; // the dark green dress
  g.beginPath(); g.moveTo(60, 384); g.quadraticCurveTo(70, 280, 128, 262); g.quadraticCurveTo(186, 280, 196, 384); g.closePath(); g.fill();
  g.fillStyle = "#e8c9a0"; // folded hands
  g.beginPath(); g.ellipse(118, 330, 26, 14, -0.2, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.ellipse(140, 336, 24, 13, 0.2, 0, Math.PI * 2); g.fill();
});

/** small gallery paintings with READABLE content (never flat colour boxes):
 *  landscape / portrait / seascape / still-life, drawn on canvas like the Mona
 *  Lisa above. `v` varies the composition a little so repeats on different walls
 *  do not read as copies. All 256x192 (landscape hang). */
const paintTex = (name: string, kind: "land" | "port" | "sea" | "still", v: number) => ctex(name, 256, 192, (g) => {
  const sx = 20 + v * 60, sy = 30 + v * 22; // sun / focal point, varies per variant
  if (kind === "land") {
    g.fillStyle = "#b8d0e8"; g.fillRect(0, 0, 256, 110); // pale sky
    g.fillStyle = "#ffd98a"; g.beginPath(); g.arc(sx + 120, 34, 16, 0, Math.PI * 2); g.fill(); // sun
    g.fillStyle = "#7a9a5a"; g.beginPath(); g.ellipse(70, 130, 90, 45, 0, 0, Math.PI * 2); g.fill(); // hills
    g.fillStyle = "#5a7a4a"; g.beginPath(); g.ellipse(190, 135, 95, 50, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#4a7a3a"; g.fillRect(0, 150, 256, 42); // meadow
    g.fillStyle = "#6e4b33"; g.fillRect(196 + v * 8, 96, 7, 42); // tree trunk
    g.fillStyle = "#3a7a2a"; g.beginPath(); g.arc(200 + v * 8, 88, 26, 0, Math.PI * 2); g.fill(); // round canopy
    g.fillStyle = "#8a7a5a"; g.beginPath(); g.ellipse(60 + v * 30, 175, 70, 12, 0, 0, Math.PI * 2); g.fill(); // path
  } else if (kind === "port") {
    g.fillStyle = v ? "#6a4a3a" : "#4a5a6a"; g.fillRect(0, 0, 256, 192); // backdrop
    g.fillStyle = "#c8a878"; g.fillRect(28, 28, 200, 136); // inner panel glow
    g.fillStyle = "#2a2018"; g.beginPath(); g.ellipse(128, 105, 52, 62, 0, 0, Math.PI * 2); g.fill(); // dark hair
    g.fillStyle = "#e8c9a0"; g.beginPath(); g.ellipse(128, 96, 34, 44, 0, 0, Math.PI * 2); g.fill(); // face
    g.fillStyle = "#1f1a16"; g.beginPath(); g.ellipse(116, 92, 5, 3, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(140, 92, 5, 3, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "#1f1a16"; g.lineWidth = 2; g.beginPath(); g.moveTo(120, 116); g.quadraticCurveTo(128, 120, 136, 116); g.stroke();
    g.fillStyle = v ? "#7a2a3a" : "#2a4a7a"; // dress (red / blue per variant)
    g.beginPath(); g.moveTo(78, 192); g.quadraticCurveTo(84, 140, 128, 132); g.quadraticCurveTo(172, 140, 178, 192); g.closePath(); g.fill();
  } else if (kind === "sea") {
    g.fillStyle = "#a8c8e8"; g.fillRect(0, 0, 256, 90); // sky
    g.fillStyle = "#fff2c8"; g.beginPath(); g.arc(sx + 100, 30, 14, 0, Math.PI * 2); g.fill(); // sun
    g.fillStyle = "#2a6a9a"; g.fillRect(0, 90, 256, 102); // sea
    g.fillStyle = "#7ab8d8"; for (let i = 0; i < 5; i++) g.fillRect(10 + i * 48 + v * 6, 108 + (i % 2) * 22, 34, 4); // waves
    g.fillStyle = "#6e4b33"; g.beginPath(); g.moveTo(96 + v * 20, 150); g.lineTo(160 + v * 20, 150); g.lineTo(150 + v * 20, 164); g.lineTo(106 + v * 20, 164); g.closePath(); g.fill(); // boat hull
    g.fillStyle = "#f4f1ea"; g.beginPath(); g.moveTo(128 + v * 20, 146); g.lineTo(128 + v * 20, 96); g.lineTo(158 + v * 20, 146); g.closePath(); g.fill(); // sail
    g.strokeStyle = "#2a2a30"; g.lineWidth = 2; g.beginPath(); g.moveTo(30, 40); g.quadraticCurveTo(36, 34, 42, 40); g.stroke(); // birds
    g.beginPath(); g.moveTo(52, 34); g.quadraticCurveTo(58, 28, 64, 34); g.stroke();
  } else {
    g.fillStyle = v ? "#7a6a5a" : "#5a6a7a"; g.fillRect(0, 0, 256, 192); // wall
    g.fillStyle = "#8a5a3c"; g.fillRect(0, 138, 256, 54); // table
    g.fillStyle = "#3a6a8a"; g.beginPath(); g.ellipse(128, 108, 26, 40, 0, 0, Math.PI * 2); g.fill(); // vase
    g.fillStyle = "#4a9142"; g.beginPath(); g.ellipse(128, 62, 8, 18, 0.3, 0, Math.PI * 2); g.fill(); // stem/leaves
    g.fillStyle = "#e8703a"; g.beginPath(); g.arc(82, 128, 14, 0, Math.PI * 2); g.fill(); // oranges
    g.beginPath(); g.arc(108, 132, 12, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#c82a3a"; g.beginPath(); g.arc(176, 130, 13, 0, Math.PI * 2); g.fill(); // apples
    g.beginPath(); g.arc(198, 126, 11, 0, Math.PI * 2); g.fill();
  }
  g.strokeStyle = "rgba(40,30,40,0.55)"; g.lineWidth = 5; g.strokeRect(2, 2, 252, 188); // painted edge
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
/** cylinder (beam) between two points */
function beamBetween(a: THREE.Vector3, b: THREE.Vector3, r: number) {
  const d = new THREE.Vector3().subVectors(b, a), len = d.length();
  const g = new THREE.CylinderGeometry(r, r, len, 8);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5), q, new THREE.Vector3(1, 1, 1)));
  return g;
}

type Mats = Record<string, THREE.Material>;

/** one gallery bench: wooden seat + backrest + 2 legs, facing +z */
function addBench(b: Batch, M: Mats, x: number, z: number) {
  b.add(boxAt(2.2, 0.12, 0.55, x, 0.45, z), M.benchWood); // seat
  b.add(boxAt(2.2, 0.5, 0.1, x, 0.72, z - 0.3), M.benchWood); // backrest
  b.add(boxAt(0.12, 0.45, 0.45, x - 0.95, 0.22, z), M.woodDark); // legs
  b.add(boxAt(0.12, 0.45, 0.45, x + 0.95, 0.22, z), M.woodDark);
}

/** one framed painting on a wall: gold frame + painted canvas, facing +z (ry rotates it).
 *  The frame border is 0.12 m each side so the gold reads at a glance (was 0.08 —
 *  the old thin frame left flat canvases reading as floating colour squares). */
function addPainting(b: Batch, M: Mats, mat: THREE.Material, x: number, y: number, z: number, w: number, h: number, ry = 0) {
  const g = (bw: number, bh: number, bd: number, lx: number, ly: number, lz: number) => {
    const geo = new THREE.BoxGeometry(bw, bh, bd);
    geo.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(lx, ly, lz),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new THREE.Vector3(1, 1, 1)));
    return geo;
  };
  const fx = Math.sin(ry), fz = Math.cos(ry); // frame normal offset so the canvas sits proud of the wall
  b.add(g(w + 0.24, h + 0.24, 0.07, x, y, z), M.goldFrame);
  b.add(g(w, h, 0.04, x + fx * 0.03, y, z + fz * 0.03), mat);
}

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

/** one Paris house: warm facade + gable roof (two sloped slabs) + round windows + chimney */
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

/** one potted plant: pot + 3 ROUND green spheres (never cones) */
function addPlant(b: Batch, M: Mats, x: number, z: number) {
  const pot = new THREE.CylinderGeometry(0.35, 0.28, 0.6, 12);
  pot.translate(x, 0.3, z);
  b.add(pot, M.potBrown);
  for (const [lx, ly, lz, lr] of [[0, 1.0, 0, 0.5], [-0.3, 0.85, 0.1, 0.35], [0.28, 0.9, -0.1, 0.33]] as const) {
    const leaf = new THREE.SphereGeometry(lr, 14, 10);
    leaf.translate(x + lx, ly, z + lz);
    b.add(leaf, M.plantGreen);
  }
}

/** deterministic hash in [0, 1) */
const hh = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

/** pillar positions (x, z) — mirrored in check-clearance.py */
const PILLARS: [number, number][] = [
  [26, 12], [26, -12], [-26, 12], [-26, -12], // Salon Carré hall corners
  [-80, 6], [-40, 6], // police office, either side of the room
  [80, -32], [40, -32], // Peruggia's room, either side
  [20, -72], [-20, -72], [20, -88], [-20, -88], // Florence gallery corners
  [-80, -74], [-40, -74], // courtroom, either side
  [26, -132], [-26, -132], [26, -148], [-26, -148], // modern Louvre hall corners
];

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight; private fill: THREE.DirectionalLight;
  private galleryLamp: THREE.PointLight; // warm lamp over the Salon Carré (the interior has no sky light)
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#b8d0ec", 25, 600);
  private sunDisc: THREE.Sprite; private sunHalo: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private clouds: THREE.Mesh[] = [];
  private birds: { g: THREE.Group; wl: THREE.Mesh; wr: THREE.Mesh; r: number; y: number; a0: number }[] = [];
  private monaLisa: THREE.Group; // THE story object — travels wall -> hands -> smock -> trunk -> Florence -> modern wall
  private hooks: THREE.Group; // the 4 bare iron hooks on the empty wall
  private frameGlass: THREE.Group; // the stripped frame + glass, abandoned on the service stairs
  private glassPanel: THREE.Mesh; // the glass case panel Peruggia holds in the setting
  private trunk: THREE.Group; private trunkLid: THREE.Mesh; private falseBottom: THREE.Mesh;
  private letter: THREE.Group; // the letter to Geri (desk -> Florence table)
  private magnifier: THREE.Group; // Poggi's magnifying glass
  private gavel: THREE.Group; // the judge's gavel
  private newspapers: THREE.Group; // newspapers on a gallery bench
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
    // warm point light over the Salon Carré (the interior has no sky light).
    // Always on: it only reaches ~12 m, so the street (40 m away) never sees it.
    this.galleryLamp = new THREE.PointLight("#ffb36b", 8, 12, 1.5);
    this.galleryLamp.position.set(0, 4.5, -8);
    R.add(this.hemi, this.sun, this.sun.target, this.fill, this.fill.target, this.galleryLamp);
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

    // ---- materials ----
    const b = new Batch();
    M.apron = lam("mlApron", () => ({ color: "#9a9a98" }));
    M.parquet = lam("mlParquet", () => ({ color: "#b98a5a" }));
    M.cobble = lam("mlCobble", () => ({ color: "#8a8578" }));
    M.sidewalk = lam("mlSidewalk", () => ({ color: "#c8bfa8" }));
    M.galleryRed = lam("mlGalleryRed", () => ({ color: "#8a2a2a" }));
    M.galleryRedDark = lam("mlGalleryRedDark", () => ({ color: "#6e2020" }));
    M.wallCream = lam("mlWallCream", () => ({ color: "#e8e0d0" }));
    M.wallBlue = lam("mlWallBlue", () => ({ color: "#3a5a7a" }));
    M.wallGreen = lam("mlWallGreen", () => ({ color: "#4a6a4a" }));
    M.goldFrame = lam("mlGoldFrame", () => ({ color: "#c8a030" }));
    M.glass = lam("mlGlass", () => ({ color: "#b8d0ec", transparent: true, opacity: 0.28 }));
    M.frameDark = lam("mlFrameDark", () => ({ color: "#3a3a40" }));
    M.ironDark = lam("mlIronDark", () => ({ color: "#2a2a30" }));
    M.wood = lam("mlWood", () => ({ color: "#a07a4e" }));
    M.woodDark = lam("mlWoodDark", () => ({ color: "#6e4b33" }));
    M.benchWood = lam("mlBenchWood", () => ({ color: "#8a5a3c" }));
    M.stone = lam("mlStone", () => ({ color: "#c8b89a" }));
    M.paperWhite = lam("mlPaperWhite", () => ({ color: "#f4f1ea" }));
    M.trunkWood = lam("mlTrunkWood", () => ({ color: "#7a5230" }));
    M.bedBlue = lam("mlBedBlue", () => ({ color: "#3a5a8a" }));
    M.blanketRed = lam("mlBlanketRed", () => ({ color: "#a03030" }));
    M.brickRed = lam("mlBrickRed", () => ({ color: "#a05038" }));
    M.houseCream = lam("mlHouseCream", () => ({ color: "#e8d8b8" }));
    M.houseRose = lam("mlHouseRose", () => ({ color: "#d8a898" }));
    M.roofSlate = lam("mlRoofSlate", () => ({ color: "#5a5a68" }));
    M.roofBrown = lam("mlRoofBrown", () => ({ color: "#7a4a38" }));
    M.treeGreen = lam("mlTreeGreen", () => ({ color: "#4a9142" }));
    M.plantGreen = lam("mlPlantGreen", () => ({ color: "#4a9142" }));
    M.potBrown = lam("mlPotBrown", () => ({ color: "#8a5a3c" }));
    M.glassWarm = lam("mlGlassWarm", () => ({ color: "#ffd98a" }));
    M.modernFloor = lam("mlModernFloor", () => ({ color: "#d8d0c0" }));
    M.barrierRed = lam("mlBarrierRed", () => ({ color: "#a03030" }));
    M.judgeWood = lam("mlJudgeWood", () => ({ color: "#4a3426" }));
    M.titian = lam("mlTitian", () => ({ color: "#7a4a2a" }));
    M.correggio = lam("mlCorreggio", () => ({ color: "#3a5a7a" }));
    M.canvasWarm = lam("mlCanvasWarm", () => ({ color: "#c8a878" }));
    M.canvasCool = lam("mlCanvasCool", () => ({ color: "#7a8a9a" }));
    M.canvasGreen = lam("mlCanvasGreen", () => ({ color: "#5a7a4a" }));
    M.monaCanvas = lam("mlMonaCanvas", () => ({ map: monaTex(), color: "#ffffff" }));
    // gallery paintings with readable painted content (never flat colour boxes)
    M.paintLand1 = lam("mlPaintLand1", () => ({ map: paintTex("paintLand1", "land", 0), color: "#ffffff" }));
    M.paintLand2 = lam("mlPaintLand2", () => ({ map: paintTex("paintLand2", "land", 1), color: "#ffffff" }));
    M.paintPort1 = lam("mlPaintPort1", () => ({ map: paintTex("paintPort1", "port", 0), color: "#ffffff" }));
    M.paintPort2 = lam("mlPaintPort2", () => ({ map: paintTex("paintPort2", "port", 1), color: "#ffffff" }));
    M.paintSea = lam("mlPaintSea", () => ({ map: paintTex("paintSea", "sea", 0), color: "#ffffff" }));
    M.paintStill = lam("mlPaintStill", () => ({ map: paintTex("paintStill", "still", 1), color: "#ffffff" }));
    M.caseDark = lam("mlCaseDark", () => ({ color: "#3a342e" })); // dark pedestal under the modern glass case (was pale stone — read as a solid yellow box in golden light)

    // ---- ground: one big apron under every zone ----
    b.add(quadUp(-120, 120, -180, 80, 60, 60), M.apron);
    // ---- Zone A: Salon Carré parquet floor, raised 0.05 ----
    b.add(quadUp(-30, 30, -16, 16, 12, 6, 0.05), M.parquet);
    // ---- Zone C: Paris street — cobbles + sidewalks ----
    b.add(quadUp(-30, 30, 34, 46, 12, 3, 0.05), M.cobble);
    b.add(quadUp(-30, 30, 46, 48.5, 12, 1, 0.06), M.sidewalk);
    b.add(quadUp(-30, 30, 31.5, 34, 12, 1, 0.06), M.sidewalk);
    // ---- Zone D: police office floor ----
    b.add(quadUp(-68, -52, -8, 8, 4, 3, 0.05), M.wood);
    // ---- Zone E: Peruggia's room floor ----
    b.add(quadUp(52, 68, -48, -32, 4, 3, 0.05), M.wood);
    // ---- Zone F: Florence gallery floor ----
    b.add(quadUp(-20, 20, -92, -68, 8, 5, 0.05), M.parquet);
    // ---- Zone G: courtroom floor ----
    b.add(quadUp(-68, -52, -88, -72, 4, 3, 0.05), M.wood);
    // ---- Zone H: modern Louvre floor ----
    b.add(quadUp(-30, 30, -156, -124, 12, 6, 0.05), M.modernFloor);

    // ---- Zone A walls: red gallery walls + tall windows on the side walls ----
    b.add(boxAt(60, 9, 0.5, 0, 4.5, -16), M.galleryRed); // back wall (the Mona Lisa's wall)
    b.add(boxAt(60, 1, 0.6, 0, 0.5, -15.8), M.galleryRedDark); // wainscot
    b.add(boxAt(0.5, 9, 32, -30, 4.5, 0), M.galleryRed); // west wall
    b.add(boxAt(0.5, 9, 32, 30, 4.5, 0), M.galleryRed); // east wall
    b.add(boxAt(24, 9, 0.5, -18, 4.5, 16), M.galleryRed); // front wall, left of the door
    b.add(boxAt(24, 9, 0.5, 18, 4.5, 16), M.galleryRed); // front wall, right of the door
    b.add(boxAt(12, 3, 0.5, 0, 7.5, 16), M.galleryRed); // lintel above the door
    b.add(boxAt(4, 5, 0.4, 0, 2.5, 15.9), M.woodDark); // the side door Peruggia walks out of
    // tall windows on the side walls (glass + warm frames)
    for (const [wx, wz] of [[-29.6, -8], [-29.6, 0], [-29.6, 8], [29.6, -8], [29.6, 0], [29.6, 8]] as const) {
      b.add(boxAt(0.15, 5.5, 2.2, wx, 3.5, wz), M.glass);
      b.add(boxAt(0.2, 0.25, 2.4, wx, 6.3, wz), M.goldFrame);
      b.add(boxAt(0.2, 0.25, 2.4, wx, 0.8, wz), M.goldFrame);
    }
    // ceiling light bars (thin, warm)
    for (const [lx, lz] of [[-15, -8], [0, -8], [15, -8], [-15, 8], [0, 8], [15, 8]] as const) {
      b.add(boxAt(3, 0.08, 0.5, lx, 8.5, lz), M.glassWarm);
    }
    // ---- the paintings on the back wall: Titian + Correggio flank the Mona Lisa ----
    // (painted canvases with readable content, never flat colour boxes)
    addPainting(b, M, M.paintLand1, -4, 2.2, -15.7, 2.4, 1.8);
    addPainting(b, M, M.paintPort1, 4, 2.2, -15.7, 2.4, 1.8);
    addPainting(b, M, M.paintSea, -10, 2.2, -15.7, 2.0, 1.5);
    addPainting(b, M, M.paintStill, 10, 2.2, -15.7, 2.0, 1.5);
    addPainting(b, M, M.paintLand2, -16, 2.2, -15.7, 1.8, 1.4);
    addPainting(b, M, M.paintPort2, 16, 2.2, -15.7, 1.8, 1.4);
    // two small salon-hang paintings flanking the Mona Lisa — they fill the hook
    // close-up frame (the old wall there was bare red) and stay clear of the lift:
    // the panel slides to (1.9,1.0), below the right one's bottom edge (y 1.85)
    addPainting(b, M, M.paintLand2, -2.0, 2.3, -15.7, 1.1, 0.9);
    addPainting(b, M, M.paintPort2, 2.4, 2.3, -15.7, 1.1, 0.9);
    // paintings on the side walls (many — one portrait among hundreds)
    for (const [px, pz, ry, pm] of [[-29.6, -12, Math.PI / 2, M.paintSea], [-29.6, 4, Math.PI / 2, M.paintStill], [29.6, -12, -Math.PI / 2, M.paintLand1], [29.6, 4, -Math.PI / 2, M.paintPort1]] as const) {
      addPainting(b, M, pm, px, 2.4, pz, 2.0, 1.5, ry);
    }
    // paintings on the front wall
    addPainting(b, M, M.paintLand2, -12, 2.4, 15.7, 2.2, 1.6, Math.PI);
    addPainting(b, M, M.paintPort2, 12, 2.4, 15.7, 2.2, 1.6, Math.PI);
    // ---- the storeroom nook (14,0,-14): three walls + a dark door on the west side ----
    b.add(boxAt(4, 3, 0.3, 14, 1.5, -15.8), M.woodDark); // back of the nook
    b.add(boxAt(0.3, 3, 4, 16, 1.5, -14), M.woodDark); // east side
    b.add(boxAt(0.3, 3, 1.6, 12, 1.5, -15.2), M.woodDark); // west side, back part
    b.add(boxAt(0.3, 3, 1.6, 12, 1.5, -12.8), M.woodDark); // west side, front part
    b.add(boxAt(4.3, 0.3, 4.3, 14, 3.1, -14), M.woodDark); // low ceiling over the nook
    b.add(boxAt(0.12, 2.2, 1.2, 11.9, 1.1, -14), M.frameDark); // the storeroom door, ajar
    // ---- gallery benches (dense hall) + potted plants ----
    for (const [bx, bz] of [[-8, 0], [8, 0], [-8, -8], [8, -8], [0, -8], [-16, 0], [16, 0]] as const) addBench(b, M, bx, bz);
    for (const [px, pz] of [[-28, -14], [28, -14], [-28, 14], [28, 14]] as const) addPlant(b, M, px, pz);
    // ---- pillars (round, high-segment cylinders) ----
    for (const [px, pz] of PILLARS) {
      const pil = new THREE.CylinderGeometry(0.5, 0.55, 9, 16);
      pil.translate(px, 4.5, pz);
      b.add(pil, M.stone);
    }
    // ---- Zone B: the service stairwell (40,0,0) — steps + walls ----
    for (let i = 0; i < 6; i++) {
      b.add(boxAt(3, 0.18, 1.1, 40, 0.09 + i * 0.18, -3 + i * 1.1), M.stone); // steps rise toward +z
    }
    b.add(boxAt(0.4, 4, 8, 36.5, 2, 0), M.wallCream); // west wall of the stairwell
    b.add(boxAt(0.4, 4, 8, 43.5, 2, 0), M.wallCream); // east wall
    b.add(boxAt(7.4, 4, 0.4, 40, 2, -4), M.wallCream); // back wall
    b.add(boxAt(3.4, 0.12, 0.12, 38.3, 2.2, -2.5), M.ironDark); // handrail (beam, low)
    // ---- Zone C: Paris houses along the street (facades face -z, toward the street) ----
    for (const [hx, hm, hr] of [[-24, M.houseCream, M.roofSlate], [-16, M.houseRose, M.roofBrown], [-8, M.houseCream, M.roofSlate], [8, M.houseRose, M.roofBrown], [16, M.houseCream, M.roofSlate], [24, M.houseRose, M.roofBrown]] as const) {
      addHouse(b, M, hx, 51, 7, 6 + (hx % 3), hm, hr);
    }
    // round trees + lamp posts along the sidewalk
    for (const [tx, tz] of [[-20, 47], [-4, 47], [12, 47], [26, 47]] as const) addTree(b, M, tx, tz, 1.1);
    for (const [lx, lz] of [[-12, 46.5], [4, 46.5], [20, 46.5]] as const) {
      const pole = new THREE.CylinderGeometry(0.06, 0.08, 3.2, 8);
      pole.translate(lx, 1.6, lz);
      b.add(pole, M.ironDark);
      const lampBall = new THREE.SphereGeometry(0.22, 12, 8);
      lampBall.translate(lx, 3.3, lz);
      b.add(lampBall, M.glassWarm);
    }
    // ---- Zone D: police office walls + desk + chairs ----
    b.add(boxAt(16, 3.5, 0.3, -60, 1.75, -8), M.wallBlue); // back wall
    b.add(boxAt(0.3, 3.5, 16, -68, 1.75, 0), M.wallBlue); // west wall
    b.add(boxAt(0.3, 3.5, 16, -52, 1.75, 0), M.wallBlue); // east wall
    b.add(boxAt(16, 3.5, 0.3, -60, 1.75, 8), M.wallBlue); // front wall
    b.add(boxAt(2.4, 0.1, 1.2, -60, 0.85, -2), M.judgeWood); // the interrogation desk
    b.add(boxAt(0.12, 0.85, 0.12, -61, 0.42, -2.4), M.woodDark);
    b.add(boxAt(0.12, 0.85, 0.12, -59, 0.42, -2.4), M.woodDark);
    b.add(boxAt(0.12, 0.85, 0.12, -61, 0.42, -1.6), M.woodDark);
    b.add(boxAt(0.12, 0.85, 0.12, -59, 0.42, -1.6), M.woodDark);
    b.add(boxAt(0.5, 0.45, 0.5, -60, 0.22, -3.5), M.woodDark); // suspect's chair
    b.add(boxAt(0.5, 0.45, 0.5, -58, 0.22, 0.5), M.woodDark); // policeman's chair
    b.add(boxAt(0.5, 0.03, 0.35, -60.4, 0.92, -2), M.paperWhite); // papers on the desk
    b.add(boxAt(1.6, 1.4, 0.1, -60, 1.9, -7.8), M.glass); // window on the back wall
    addPainting(b, M, M.canvasWarm, -64, 2.0, -7.8, 1.4, 1.1); // framed pictures flanking the window (the S4a shot was bare walls)
    addPainting(b, M, M.canvasCool, -56, 2.0, -7.8, 1.4, 1.1);
    b.add(boxAt(1.0, 1.8, 0.6, -66.5, 0.9, -6.5), M.woodDark); // filing cabinet, back corner
    b.add(boxAt(0.9, 0.1, 0.5, -66.5, 1.85, -6.5), M.wood); // cabinet top
    // ---- Zone E: Peruggia's room walls + bed + desk ----
    b.add(boxAt(16, 3.2, 0.3, 60, 1.6, -48), M.wallCream); // back wall
    b.add(boxAt(0.3, 3.2, 16, 52, 1.6, -40), M.wallCream); // west wall
    b.add(boxAt(0.3, 3.2, 16, 68, 1.6, -40), M.wallCream); // east wall
    b.add(boxAt(16, 3.2, 0.3, 60, 1.6, -32), M.wallCream); // front wall
    b.add(boxAt(1.8, 0.5, 1.1, 62, 0.3, -42.5), M.bedBlue); // the bed
    b.add(boxAt(0.5, 0.15, 0.9, 61.4, 0.6, -42.5), M.paperWhite); // pillow
    b.add(boxAt(1.1, 0.1, 1.15, 62.4, 0.58, -42.5), M.blanketRed); // blanket
    b.add(boxAt(1.0, 0.75, 0.6, 57, 0.37, -39), M.wood); // the little writing desk
    b.add(boxAt(0.5, 0.45, 0.5, 57, 0.22, -37.8), M.woodDark); // desk chair
    b.add(boxAt(1.6, 1.4, 0.1, 60, 1.9, -47.8), M.glass); // window on the back wall
    // ---- Zone F: Florence gallery walls + paintings + the examination table ----
    b.add(boxAt(40, 8, 0.5, 0, 4, -92), M.galleryRed); // back wall (the display wall)
    b.add(boxAt(0.5, 8, 24, -20, 4, -80), M.galleryRed); // west wall
    b.add(boxAt(0.5, 8, 24, 20, 4, -80), M.galleryRed); // east wall
    b.add(boxAt(40, 8, 0.5, 0, 4, -68), M.galleryRed); // front wall
    // painted canvases in thick gold frames — the old flat green/orange squares
    // here read as floating colour blocks, not paintings
    addPainting(b, M, M.paintLand1, -8, 2.4, -91.7, 2.2, 1.6);
    addPainting(b, M, M.paintPort1, 8, 2.4, -91.7, 2.2, 1.6);
    addPainting(b, M, M.paintSea, -14, 2.4, -91.7, 1.8, 1.4);
    addPainting(b, M, M.paintStill, 14, 2.4, -91.7, 1.8, 1.4);
    // paintings on the side walls so the wide shots do not read as bare red
    addPainting(b, M, M.paintLand2, -19.6, 2.4, -76, 2.0, 1.5, Math.PI / 2);
    addPainting(b, M, M.paintPort2, -19.6, 2.4, -84, 2.0, 1.5, Math.PI / 2);
    addPainting(b, M, M.paintSea, 19.6, 2.4, -76, 2.0, 1.5, -Math.PI / 2);
    addPainting(b, M, M.paintStill, 19.6, 2.4, -84, 2.0, 1.5, -Math.PI / 2);
    // benches against the back wall + potted plants flanking the crowd, so the
    // big floor does not read empty (plants sit clear of the pillars at ±20)
    for (const [bx, bz] of [[-8, -90], [8, -90]] as const) addBench(b, M, bx, bz);
    for (const [px, pz] of [[-11, -85], [11, -85]] as const) addPlant(b, M, px, pz);
    // a rug under the examination table (ends at z -79 so Geri/Poggi/Peruggia keep
    // their contact blobs on the bare floor; table legs stand on it)
    b.add(quadUp(-3, 3, -82, -79, 2, 1, 0.08), M.galleryRedDark);
    b.add(quadUp(-2.4, 2.4, -81.4, -79.6, 2, 1, 0.11), M.galleryRed);
    b.add(boxAt(3, 0.12, 1.4, 0, 0.95, -80), M.wood); // the examination table top
    for (const [lx, lz] of [[-1.3, -80.6], [1.3, -80.6], [-1.3, -79.4], [1.3, -79.4]] as const) {
      b.add(boxAt(0.12, 0.95, 0.12, lx, 0.47, lz), M.woodDark);
    }
    // the display easel (0,0,-88): two slanted legs + crossbar — the painting stands
    // on it for the 30,000 crowd, 4.5 m from the S7b2 camera so the little panel READS
    b.add(boxAt(0.1, 1.9, 0.1, -0.5, 0.95, -88, 0, 0, 0.18), M.woodDark);
    b.add(boxAt(0.1, 1.9, 0.1, 0.5, 0.95, -88, 0, 0, -0.18), M.woodDark);
    b.add(boxAt(1.2, 0.1, 0.1, 0, 0.9, -88), M.woodDark);
    b.add(boxAt(1.2, 0.08, 0.1, 0, 1.05, -87.95), M.woodDark); // ledge just under the panel — was y 1.75, it crossed the Mona Lisa's face
    for (const [lx, lz] of [[-15, -88], [0, -88], [15, -88], [-15, -72], [0, -72], [15, -72]] as const) {
      b.add(boxAt(3, 0.08, 0.5, lx, 7.5, lz), M.glassWarm);
    }
    // ---- Zone G: courtroom walls + judge's bench + dock rail ----
    b.add(boxAt(16, 4, 0.3, -60, 2, -88), M.judgeWood); // back wall
    b.add(boxAt(0.3, 4, 16, -68, 2, -80), M.wallCream); // west wall
    b.add(boxAt(0.3, 4, 16, -52, 2, -80), M.wallCream); // east wall
    b.add(boxAt(16, 4, 0.3, -60, 2, -72), M.wallCream); // front wall
    b.add(boxAt(4, 1.2, 1, -60, 0.6, -86), M.judgeWood); // the judge's bench
    b.add(boxAt(4.2, 0.1, 1.2, -60, 1.25, -86), M.wood); // bench top
    b.add(boxAt(3, 0.9, 0.1, -60, 0.45, -78), M.woodDark); // the dock rail
    // ---- Zone H: modern Louvre — big hall, glass wall at the back, queue barriers ----
    b.add(boxAt(60, 9, 0.5, 0, 4.5, -156), M.wallCream); // back wall (the painting's wall)
    b.add(boxAt(0.5, 9, 32, -30, 4.5, -140), M.wallCream); // west wall
    b.add(boxAt(0.5, 9, 32, 30, 4.5, -140), M.wallCream); // east wall
    b.add(boxAt(60, 9, 0.5, 0, 4.5, -124), M.wallCream); // front wall
    b.add(boxAt(60, 7.6, 0.15, 0, 3.9, -124.2), M.glass); // glass wall behind the camera side
    for (let x = -28; x <= 28; x += 4) b.add(boxAt(0.3, 8, 0.3, x, 4, -124.2), M.frameDark);
    addPainting(b, M, M.paintLand1, -10, 2.4, -155.7, 2.2, 1.6);
    addPainting(b, M, M.paintPort1, 10, 2.4, -155.7, 2.2, 1.6);
    addPainting(b, M, M.paintSea, -18, 2.4, -155.7, 2.0, 1.5);
    addPainting(b, M, M.paintStill, 18, 2.4, -155.7, 2.0, 1.5);
    // paintings on the side walls (one each side, in the S8a frame's depth band)
    addPainting(b, M, M.paintLand2, -29.6, 2.4, -140, 2.0, 1.5, Math.PI / 2);
    addPainting(b, M, M.paintPort2, 29.6, 2.4, -140, 2.0, 1.5, -Math.PI / 2);
    // queue barriers: posts + red rails snaking toward the painting
    for (let i = 0; i < 6; i++) {
      const bx = -7 + (i % 2) * 2.4, bz = -132 - Math.floor(i / 2) * 3.2;
      const post = new THREE.CylinderGeometry(0.05, 0.07, 1.0, 8);
      post.translate(bx - 1.2, 0.5, bz);
      b.add(post, M.ironDark);
      const post2 = new THREE.CylinderGeometry(0.05, 0.07, 1.0, 8);
      post2.translate(bx + 1.2, 0.5, bz);
      b.add(post2, M.ironDark);
      b.add(boxAt(2.4, 0.08, 0.08, bx, 0.95, bz), M.barrierRed);
    }
    for (const [lx, lz] of [[-15, -132], [0, -132], [15, -132], [-15, -148], [0, -148], [15, -148]] as const) {
      b.add(boxAt(3, 0.08, 0.5, lx, 8.5, lz), M.glassWarm);
    }
    // benches + plants so the big modern hall does not read empty in the wide shot
    for (const [bx, bz] of [[-12, -136], [12, -136], [-12, -148], [12, -148]] as const) addBench(b, M, bx, bz);
    // two more benches flanking the queue, in the S8a frame (clear of the S8b
    // camera glide at z -131 and of every look-ray: the glide looks down x ~0)
    for (const [bx, bz] of [[-6, -142], [6, -142]] as const) addBench(b, M, bx, bz);
    for (const [px, pz] of [[-28, -126], [28, -126], [-28, -154], [28, -154]] as const) addPlant(b, M, px, pz);
    // a floor medallion between the queue and the glass case (no queue member
    // stands on it, so no contact blob is hidden under it)
    {
      const med = new THREE.CircleGeometry(3.2, 40); med.rotateX(-Math.PI / 2); med.translate(0, 0.08, -150);
      b.add(med, M.galleryRed);
      const ring = new THREE.RingGeometry(2.4, 3.0, 40); ring.rotateX(-Math.PI / 2); ring.translate(0, 0.11, -150);
      b.add(ring, M.goldFrame);
      const inner = new THREE.CircleGeometry(2.4, 40); inner.rotateX(-Math.PI / 2); inner.translate(0, 0.14, -150);
      b.add(inner, M.galleryRedDark);
    }
    b.build(R);

    // ---- THE Mona Lisa: one group, gold frame + painted canvas (story object) ----
    {
      const mg = new THREE.Group();
      const frame = new THREE.Mesh(new THREE.BoxGeometry(0.69, 0.93, 0.05), M.goldFrame);
      frame.castShadow = true;
      const canvas = new THREE.Mesh(new THREE.BoxGeometry(0.53, 0.77, 0.03), M.monaCanvas);
      canvas.position.z = 0.03;
      canvas.castShadow = true;
      mg.add(frame, canvas);
      this.monaLisa = mg;
      R.add(mg);
    }
    // ---- the 4 bare iron hooks on the empty wall ----
    {
      const hg = new THREE.Group();
      for (const [hx, hy] of [[-0.14, 1.98], [0.14, 1.98], [-0.14, 1.62], [0.14, 1.62]] as const) {
        const hook = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.09, 0.06), M.ironDark);
        hook.position.set(hx, hy, -15.42);
        hg.add(hook);
      }
      // the bare patch: a slightly lighter rectangle where the painting hung
      const patch = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.1, 0.02), M.galleryRedDark);
      patch.position.set(0, 1.8, -15.44);
      hg.add(patch);
      this.hooks = hg;
      R.add(hg);
    }
    // ---- the stripped frame + glass, abandoned on the service stairs ----
    {
      const fg = new THREE.Group();
      const frame = new THREE.Mesh(new THREE.BoxGeometry(0.69, 0.93, 0.05), M.goldFrame);
      frame.position.set(0, 0.5, 0); frame.rotation.x = -0.35; frame.castShadow = true;
      const glass = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.85, 0.02), M.glass);
      glass.position.set(0.5, 0.45, 0.4); glass.rotation.set(-0.3, 0.4, 0); glass.castShadow = true;
      fg.add(frame, glass);
      fg.position.set(40, 0.35, 1.8);
      this.frameGlass = fg;
      R.add(fg);
    }
    // ---- the glass case panel Peruggia holds in the setting ----
    {
      this.glassPanel = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.8, 0.02), M.glass);
      this.glassPanel.position.set(-2.6, 1.3, -12.8);
      this.glassPanel.rotation.y = 0.3;
      this.glassPanel.castShadow = true;
      R.add(this.glassPanel);
    }
    // ---- the wooden trunk with a false bottom (cutaway clean, like the ice-cream bucket) ----
    {
      const tg = new THREE.Group();
      const base = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.5, 0.6), M.trunkWood);
      base.position.y = 0.25; base.castShadow = true;
      const rim = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.06, 0.64), M.woodDark);
      rim.position.y = 0.5;
      tg.add(base, rim);
      this.falseBottom = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.05, 0.5), M.woodDark);
      this.falseBottom.position.y = 0.28;
      tg.add(this.falseBottom);
      this.trunkLid = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.08, 0.6), M.trunkWood);
      this.trunkLid.position.set(0, 0.54, -0.3); // hinged at the back edge
      this.trunkLid.castShadow = true;
      tg.add(this.trunkLid);
      tg.position.set(TRUNK_POS[0], 0.05, TRUNK_POS[2]);
      this.trunk = tg;
      R.add(tg);
    }
    // ---- the letter to Geri (desk -> Florence table) ----
    {
      const lg = new THREE.Group();
      const sheet = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.02, 0.32), M.paperWhite);
      sheet.castShadow = true;
      const env = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.015, 0.25), M.paperWhite);
      env.position.set(0.1, 0.02, 0.05); env.rotation.y = 0.2;
      lg.add(sheet, env);
      this.letter = lg;
      R.add(lg);
    }
    // ---- Poggi's magnifying glass ----
    {
      const mg = new THREE.Group();
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.02, 8, 20), M.goldFrame);
      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.13, 20), M.glass);
      lens.position.z = 0.01;
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.22, 0.02), M.woodDark);
      handle.position.set(0, -0.24, 0);
      mg.add(ring, lens, handle);
      mg.position.set(0.8, 1.15, -79.5);
      mg.rotation.x = -0.4;
      this.magnifier = mg;
      R.add(mg);
    }
    // ---- the judge's gavel ----
    {
      const gg = new THREE.Group();
      const head = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.22, 10), M.judgeWood);
      head.rotation.z = Math.PI / 2;
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 0.3, 8), M.woodDark);
      handle.position.set(0, -0.2, 0);
      const block = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.04, 0.16), M.woodDark);
      block.position.set(0, -0.38, 0);
      gg.add(head, handle, block);
      gg.position.set(-60, 1.45, -86);
      this.gavel = gg;
      R.add(gg);
    }
    // ---- newspapers on a gallery bench (the staring crowd) ----
    {
      const ng = new THREE.Group();
      for (let i = 0; i < 3; i++) {
        const paper = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.03, 0.3), M.paperWhite);
        paper.position.set((i % 2) * 0.05, 0.02 + i * 0.035, (i % 2) * 0.04);
        paper.rotation.y = (i - 1) * 0.15;
        ng.add(paper);
      }
      ng.position.set(-8, 0.53, 0);
      this.newspapers = ng;
      R.add(ng);
    }
    // ---- the bulletproof glass case around the modern Mona Lisa ----
    // The old case read as a solid yellow box: a pale-stone pedestal with an
    // invisible glass box and a 0.93 m panel 25 m from the camera. Now: a DARK
    // pedestal, a bigger case with visible dark edge bars (so it reads as GLASS),
    // 3 m closer to the camera, and the panel itself scaled 2.2x in update().
    {
      const cg = new THREE.Group();
      const pedestal = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.8, 1.3), M.caseDark);
      pedestal.position.set(0, 0.4, -152.2);
      const glassBox = new THREE.Mesh(new THREE.BoxGeometry(1.85, 2.4, 1.1), M.glass);
      glassBox.position.set(0, 2.0, -152.2);
      cg.add(pedestal, glassBox);
      for (const [ex, ez] of [[-0.9, -0.53], [0.9, -0.53], [-0.9, 0.53], [0.9, 0.53]] as const) {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.05, 2.4, 0.05), M.frameDark);
        bar.position.set(ex, 2.0, -152.2 + ez);
        cg.add(bar);
      }
      const railB = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.06, 1.15), M.frameDark);
      railB.position.set(0, 0.83, -152.2);
      const railT = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.06, 1.15), M.frameDark);
      railT.position.set(0, 3.17, -152.2);
      cg.add(railB, railT);
      R.add(cg);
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
    // ---- THE Mona Lisa: where is the story object this frame? ----
    // wall (S1 pre-lift, S2, S3 pre-hooks) -> hands (S1 lift, S3c) -> stairwell hands
    // (S3d) -> hidden under the smock (S3e on) -> trunk (S4d) -> Florence table (S7a)
    // -> Florence display (S7b) -> modern wall behind glass (S8).
    {
      const ml = this.monaLisa;
      const onWall: V3 = [MONA_WALL[0], MONA_WALL[1], MONA_WALL[2] + 0.08];
      // held BESIDE Peruggia at chest height, on his raised-arm side (screen right):
      // the old spot [0.9,0.9,-14.2] sat exactly behind his body, so his head hid
      // the panel in the lift close-up. His card spans x 0.25..1.55; the panel
      // (0.69 wide) at x 1.9 clears it, and the S1a/S3c frames still hold it.
      const inHands: V3 = [1.9, 1.0, -14.2]; // waist/chest height: 1.15 still put the panel's top edge across his eyes from the high S3c camera — his face must stay visible above the panel
      const setMona = (p: V3, rx: number, ry: number, vis: boolean) => {
        ml.visible = vis;
        ml.position.set(p[0], p[1], p[2]);
        ml.rotation.set(rx, ry, 0);
      };
      if (id === 1) {
        const u = liftU(f);
        setMona([onWall[0] + (inHands[0] - onWall[0]) * u, onWall[1] + (inHands[1] - onWall[1]) * u, onWall[2] + (inHands[2] - onWall[2]) * u], 0, 0, true);
      } else if (id === 2) {
        setMona(onWall, 0, 0, true);
      } else if (id === 3) {
        if (f < HOOKS) setMona(onWall, 0, 0, true);
        else if (f < STAIRWELL) {
          const u = offWallU(f);
          setMona([onWall[0] + (inHands[0] - onWall[0]) * u, onWall[1] + (inHands[1] - onWall[1]) * u, onWall[2] + (inHands[2] - onWall[2]) * u], 0, 0, true);
        } else if (f < SMOCK2) setMona([STAIR[0], 1.3, STAIR[2] + 0.3], 0, 0, true); // in his hands on the stairs
        else setMona([0, 0, 0], 0, 0, false); // hidden under the smock
      } else if (id === 4) {
        if (f < TRUNK) setMona([0, 0, 0], 0, 0, false);
        else { // the cutaway: the painting inside the open trunk, lifted with the false bottom
          const u = trunkU(f);
          setMona([TRUNK_POS[0], 0.75 + 0.3 * u, TRUNK_POS[2]], -0.5 - 0.3 * u, 0, true);
        }
      } else if (id === 5 || id === 6) {
        setMona([0, 0, 0], 0, 0, false); // in the trunk under the bed, unseen
      } else if (id === 7) {
        if (f < POGGI) setMona([TABLE_FLORENCE[0], 1.45, TABLE_FLORENCE[2]], -0.25, 0, true); // standing upright on the table, leaning back — on it from CONSEQ (the old f < GERI hidden branch left Geri + Poggi leaning over an empty table for 164 f; flat at −π/2 was unreadable from the camera)
        else if (f < TRIAL) setMona([0, 1.6, -88], -0.1, 0, true); // displayed on the easel in Florence (4.5 m from the S7b2 camera)
        else setMona([0, 0, 0], 0, 0, false); // the courtroom: the painting stays in Florence
      } else {
        setMona([MONA_MODERN[0], MONA_MODERN[1], MONA_MODERN[2] + 0.08], 0, 0, true); // back on the Louvre wall, behind glass
      }
      // the modern display panel is scaled 2.2x (1.52 x 2.05 m) so it READS at
      // 20+ m — at 1x it was a 0.93 m panel 25 m away, unreadable in the wide
      ml.scale.setScalar(id === 8 ? 2.2 : 1);
    }
    // ---- the 4 bare hooks + the bare patch: only once the wall is empty ----
    this.hooks.visible = (id === 3 && f >= HOOKS) || (id === 6 && f < RUMOUR);
    // ---- the stripped frame + glass on the service stairs ----
    this.frameGlass.visible = id === 3 && f >= STAIRWELL;
    // ---- the glass case panel: only while Peruggia works in the setting ----
    this.glassPanel.visible = id === 2 && f < 914;
    // ---- the trunk: lid opens + false bottom lifts in the cutaway (S4d) ----
    {
      const tu = trunkU(f), open = id === 4 && f >= TRUNK;
      this.trunkLid.rotation.x = open ? -1.9 * tu : 0;
      this.trunkLid.position.y = 0.54;
      this.falseBottom.position.y = 0.28 + (open ? 0.3 * tu : 0);
    }
    // ---- the letter: on the writing desk (S6b) -> on the Florence table (S7a) ----
    {
      const onDesk = id === 6 && f >= RUMOUR;
      const onTable = id === 7 && f >= 5736 && f < POGGI;
      this.letter.visible = onDesk || onTable;
      if (onDesk) { this.letter.position.set(DESK_ROOM[0], 0.8, DESK_ROOM[2]); this.letter.rotation.y = 0.2; }
      if (onTable) { this.letter.position.set(0.9, 1.05, -79.5); this.letter.rotation.y = -0.2; }
    }
    // ---- the magnifier: Poggi examines the panel (S7a, from GERI on) ----
    this.magnifier.visible = id === 7 && f >= GERI && f < POGGI;
    // ---- the gavel: on the judge's bench, banging at "sentenced" ----
    this.gavel.visible = id === 7 && f >= TRIAL;
    if (this.gavel.visible) this.gavel.rotation.z = -0.5 * gavelU(f);
    // ---- the newspapers: on the gallery bench once the crowd arrives ----
    this.newspapers.visible = id === 3 && f >= GONE;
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
    void tau; void smooth; void clamp01; void D0; void MONA_WALL; void STAIR; void PARIS_ST;
    void POLICE; void DESK_POLICE; void ROOM; void TRUNK_POS; void BED_POS; void DESK_ROOM;
    void FLORENCE; void TABLE_FLORENCE; void COURT; void JUDGE_BENCH; void MODERN; void MONA_MODERN;
    void liftU; void offWallU; void hideSmockU; void trunkU; void gavelU;
    void EARTH; void MONA; void PLAN; void STOREROOM; void HOOKS; void STAIRWELL; void SMOCK;
    void SMOCK2; void PARIS; void BEROUD; void WALL; void GONE; void COLOSSAL; void APOLLINAIRE;
    void PICASSO; void NEWSPAPERS; void TRUNK; void MONTHS; void LUCKILY; void UNLUCKILY;
    void RUMOUR; void GERI; void LIRE; void POGGI; void ARRESTED2; void THOUSAND; void TRIAL;
    void SENTENCED; void SEVEN; void QUEUE; void MYSTERY; void DISAPPEARED;
    return focus;
  }
}
