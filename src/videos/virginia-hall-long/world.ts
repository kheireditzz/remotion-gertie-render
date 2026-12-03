// Virginia Hall — EASY-RENDER version (VirginiaHallLong, 1920x1080, 30 fps, 6781 frames).
// Baltimore 1906-1933 (college, "No women", the Turkey accident, Cuthbert the wooden
// leg), Lyon 1941-1942 (the café, the Heckler network, Barbie's wanted posters, the
// Mauzac prison gate), the Pyrenees climb in snow (the hook + the snap), the Spanish
// arrest, the old-peasant-woman disguise past the checkpoint, the Resistance HQ, the
// derailed train + the blown bridge, the Distinguished Service Cross ceremony, and the
// modern CIA centre (golden hour).
// The wooden leg Cuthbert is ONE story-object group that travels: bedside table (S2d)
// -> leaning on a rock in the hook snow (S1) -> the old woman's limp (S6b).
// MANY students / café visitors / couriers / soldiers / Resistance fighters (cast),
// round trees, snowy pines, round snowy peaks, clouds. No DOF, no bloom, MSAA 0,
// shadow map 1024.
// Anti-flicker: floors / props sit 0.05-0.1 m above the ground plane, never coplanar;
// the shotgun / gate / train / medal animate over 12-24 f (no pop-in anywhere).
// Camera safety (Video 17 lesson): every pillar stands >= 5 m from every camera path
// and >= 2.5 m from every look-ray — pillars only at the positions listed in PILLARS.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Batch, V, lam, boxGeo } from "./build";
import { ctex, grassHD, cobbleHD, stoneHD, planks, planksHD, beam, brick, roofHD, water, bed, snowHD, plaster, mapTex, paperTex, steelTex, glassFacadeTex, blanketTex, basketTex, woodV, awningTex, cloudHD, strataTex, windowTex, doorTex, tileTex } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, D0, SHOTS, COLLEGE, OFFICE, DESK_OFFICE, FIELD, FARMHOUSE, BED_POS,
  LEG_TABLE, RADIO_TABLE, PRISON, GATE_POS, SNOW, CLIMB_START, CLIMB_END,
  CHECKPOINT, RAIL, HQ_TABLE, CEREMONY, CIA, PLAQUE,
  camAt, V3, smooth, clamp01, ShotDef,
  shotgunU, legU, gateU, blastU, trainU, medalU, virginiaClimbAt, oldWomanAt,
  NIGHT, BALTIMORE, DIPLOMAT, WOMEN, TURKEY, SHOT, CUTHBERT, SOE, LYON, HECKLER,
  DANGEROUS, BARBIE, LIMPING, MAUZAC, TWELVE, MINUTES, PYRENEES, FIFTY, TROUBLE,
  ELIMINATED, SPANISH, TWENTY, LUCKILY, UNLUCKILY, MAGICIAN, SIXTY, GRANDMOTHER,
  BASKET, DDAY, TRAIN, BRIDGES, CAPTURED, CROSS, DIED, CENTER, CAUGHT, WOOD } from "./story";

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

/** the wanted poster: a young woman's face (brown hair, blue dress) on cream
 *  paper with a thick red border — a portrait, never text (skill: no captions or
 *  labels in the video). The narration says "wanted posters"; the picture says it. */
const posterTex = () => ctex("wantedPoster", 192, 256, (g) => {
  g.fillStyle = "#a03030"; g.fillRect(0, 0, 192, 256); // red border
  g.fillStyle = "#f4f1ea"; g.fillRect(10, 10, 172, 236); // cream paper
  g.fillStyle = "#e8e0d0"; g.fillRect(22, 22, 148, 150); // portrait panel
  g.fillStyle = "#4a3020"; // brown hair, framing the face
  g.beginPath(); g.ellipse(96, 105, 52, 62, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#ffe2c2"; // the face
  g.beginPath(); g.ellipse(96, 98, 32, 42, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#4a3020"; // hair falling each side of the face
  g.beginPath(); g.ellipse(68, 118, 12, 46, 0.15, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.ellipse(124, 118, 12, 46, -0.15, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#1f1a16"; // eyes + brows + a small smile
  g.beginPath(); g.ellipse(84, 94, 5, 3, 0, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.ellipse(108, 94, 5, 3, 0, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#1f1a16"; g.lineWidth = 2; g.beginPath(); g.moveTo(80, 80); g.quadraticCurveTo(84, 77, 88, 80); g.stroke();
  g.beginPath(); g.moveTo(104, 80); g.quadraticCurveTo(108, 77, 112, 80); g.stroke();
  g.beginPath(); g.moveTo(88, 122); g.quadraticCurveTo(96, 126, 104, 122); g.stroke();
  g.fillStyle = "#3a5a8a"; // the blue dress
  g.beginPath(); g.moveTo(58, 172); g.quadraticCurveTo(64, 138, 96, 132); g.quadraticCurveTo(128, 138, 134, 172); g.closePath(); g.fill();
  g.fillStyle = "#a03030"; // red band under the portrait (no words, just a band)
  g.fillRect(22, 186, 148, 14);
  g.fillStyle = "#a03030"; g.fillRect(22, 210, 148, 8);
});

/** small gallery paintings with READABLE content (never flat colour boxes):
 *  landscape / portrait / seascape / still-life, drawn on canvas like the portrait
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
  for (const [i, [lx, ly, lz, lr]] of [[0, 2.2, 0, 1.1], [-0.7, 1.9, 0.2, 0.75], [0.7, 1.95, -0.15, 0.7]].entries()) {
    const leaf = new THREE.SphereGeometry(lr * s, 14, 10);
    leaf.translate(x + lx * s, ly * s, z + lz * s);
    b.add(leaf, i === 1 ? M.treeGreen2 : M.treeGreen);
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
    b.add(boxAt(0.9, 1.1, 0.08, x + wx, wy, z - d / 2 - 0.02), M.windowTex); // sunlit windows on the street face
    b.add(boxAt(0.9, 1.1, 0.08, x + wx, wy, z + d / 2 + 0.02), M.windowTex); // sunlit windows on the back face
  }
  b.add(boxAt(1.1, 2.0, 0.1, x, 1.0, z - d / 2 - 0.02), M.woodDark); // door
}

/** one potted plant: pot + 3 ROUND green spheres (never cones) */
function addPlant(b: Batch, M: Mats, x: number, z: number) {
  const pot = new THREE.CylinderGeometry(0.35, 0.28, 0.6, 12);
  pot.translate(x, 0.3, z);
  b.add(pot, M.potBrown);
  for (const [i, [lx, ly, lz, lr]] of [[0, 1.0, 0, 0.5], [-0.3, 0.85, 0.1, 0.35], [0.28, 0.9, -0.1, 0.33]].entries()) {
    const leaf = new THREE.SphereGeometry(lr, 14, 10);
    leaf.translate(x + lx, ly, z + lz);
    b.add(leaf, i === 1 ? M.plantGreen2 : M.plantGreen);
  }
}

/** deterministic hash in [0, 1) */
const hh = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

/** pillar positions (x, z) — mirrored in check-clearance.py */
const PILLARS: [number, number][] = [
  [26, 12], [26, -12], [-26, 12], [-26, -12], // town square corners
  [-80, 6], [-40, 6], // office, either side of the room
  [80, -32], [40, -32], // farmhouse room, either side
  [-80, -74], [-40, -74], // ceremony hall, either side
  [26, -132], [-26, -132], [26, -148], [-26, -148], // CIA centre hall corners
];

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight; private fill: THREE.DirectionalLight;
  private galleryLamp: THREE.PointLight; // warm lamp over the square (the interiors have no sky light)
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#b8d0ec", 25, 600);
  private sunDisc: THREE.Sprite; private sunHalo: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private clouds: THREE.Mesh[] = [];
  private birds: { g: THREE.Group; wl: THREE.Mesh; wr: THREE.Mesh; r: number; y: number; a0: number }[] = [];
  private woodenLeg: THREE.Group; // THE story object — Cuthbert, the wooden leg
  private posterOffice: THREE.Group; // the wanted poster in Barbie's office
  private posterSquare: THREE.Group; // the wanted poster pasted on the square wall
  private shotgun: THREE.Group; // the hunting shotgun, fallen in the Turkey field
  private radioCafe: THREE.Group; // the radio on the Lyon café terrace table
  private radioSnow: THREE.Group; // the field radio in the Pyrenees snow
  private radioHQ: THREE.Group; // the radio on the farmhouse radio table
  private gate: THREE.Group; // the Mauzac prison gate (swings open)
  private train: THREE.Group; // the freight train (tilts off the rails)
  private smoke: THREE.Group; // black smoke column over the blown bridge
  private fireball: THREE.Group; // orange fireball flash on the blown bridge
  private medal: THREE.Group; // the Distinguished Service Cross
  private basket: THREE.Group; // the old peasant woman's basket
  private plaque: THREE.Group; // the Virginia Hall name plaque (CIA centre)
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
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.35, d = 500 + (i % 3) * 120;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: cloudHD(i + 1), transparent: true, opacity: 0.95, depthWrite: false, fog: false }));
      const w = 100 + (i % 4) * 20;
      m.position.set(Math.cos(a) * d, 110 + (i % 3) * 30, Math.sin(a) * d); m.scale.set(w, w / 2, 1);
      m.layers.set(NOINK);
      this.clouds.push(m); R.add(m);
    }

    // ---- materials ----
    const b = new Batch();
    M.apron = lam("vhApron", () => ({ map: bed(), color: "#ffffff" })); // grainy dirt, never a flat grey field
    M.parquet = lam("vhParquet", () => ({ color: "#b98a5a" }));
    M.cobble = lam("vhCobble", () => ({ map: cobbleHD(), color: "#ffffff" })); // individual granite setts
    M.sidewalk = lam("vhSidewalk", () => ({ color: "#c8bfa8" }));
    M.wallCream = lam("vhWallCream", () => ({ map: plaster("#e8e0d0"), color: "#ffffff" }));
    M.wallBlue = lam("vhWallBlue", () => ({ map: plaster("#3a5a7a"), color: "#ffffff" }));
    M.goldFrame = lam("vhGoldFrame", () => ({ color: "#c8a030" }));
    M.glass = lam("vhGlass", () => ({ color: "#b8d0ec", transparent: true, opacity: 0.28 }));
    M.modernGlass = lam("vhModernGlass", () => ({ map: glassFacadeTex(), color: "#ffffff" })); // gradient + floor lines + glints
    M.frameDark = lam("vhFrameDark", () => ({ color: "#3a3a40" }));
    M.ironDark = lam("vhIronDark", () => ({ color: "#2a2a30" }));
    M.wood = lam("vhWood", () => ({ map: planks(), color: "#ffffff" })); // wood grain on every floor / table / hut
    M.woodDark = lam("vhWoodDark", () => ({ map: beam(), color: "#ffffff" }));
    M.benchWood = lam("vhBenchWood", () => ({ map: planks(), color: "#ffffff" }));
    M.stone = lam("vhStone", () => ({ map: stoneHD(), color: "#ffffff" })); // ashlar courses, not a flat slab
    M.paperWhite = lam("vhPaperWhite", () => ({ map: paperTex(), color: "#ffffff" })); // papers with drawn text-lines
    M.bedBlue = lam("vhBedBlue", () => ({ color: "#3a5a8a" }));
    M.blanketRed = lam("vhBlanketRed", () => ({ map: blanketTex(), color: "#ffffff" })); // woven blanket
    M.brickRed = lam("vhBrickRed", () => ({ map: brick(), color: "#ffffff" }));
    M.collegeBrick = lam("vhCollegeBrick", () => ({ map: brick(), color: "#ffffff" })); // hand-laid bricks
    M.houseCream = lam("vhHouseCream", () => ({ map: plaster("#e8d8b8"), color: "#ffffff" }));
    M.houseRose = lam("vhHouseRose", () => ({ map: plaster("#d8a898"), color: "#ffffff" }));
    M.roofSlate = lam("vhRoofSlate", () => ({ map: roofHD("#5a5a68", true), color: "#ffffff" }));
    M.roofBrown = lam("vhRoofBrown", () => ({ map: roofHD("#7a4a38"), color: "#ffffff" }));
    M.treeGreen = lam("vhTreeGreen", () => ({ color: "#4a9142" }));
    M.pineGreen = lam("vhPineGreen", () => ({ color: "#2a5a3a" }));
    M.plantGreen = lam("vhPlantGreen", () => ({ color: "#4a9142" }));
    M.potBrown = lam("vhPotBrown", () => ({ color: "#8a5a3c" }));
    M.glassWarm = lam("vhGlassWarm", () => ({ color: "#ffd98a" }));
    M.modernFloor = lam("vhModernFloor", () => ({ map: stoneHD("tstoneHD"), color: "#ffffff" }));
    M.checkRed = lam("vhCheckRed", () => ({ color: "#a03030" }));
    M.judgeWood = lam("vhJudgeWood", () => ({ map: planks(), color: "#ffffff" })); // wood-panelled ceremony wall + desk
    M.canvasWarm = lam("vhCanvasWarm", () => ({ color: "#c8a878" }));
    M.canvasCool = lam("vhCanvasCool", () => ({ color: "#7a8a9a" }));
    M.canvasGreen = lam("vhCanvasGreen", () => ({ color: "#5a7a4a" }));
    // gallery paintings with readable painted content (never flat colour boxes)
    M.paintLand1 = lam("vhPaintLand1", () => ({ map: paintTex("paintLand1", "land", 0), color: "#ffffff" }));
    M.paintLand2 = lam("vhPaintLand2", () => ({ map: paintTex("paintLand2", "land", 1), color: "#ffffff" }));
    M.paintPort1 = lam("vhPaintPort1", () => ({ map: paintTex("paintPort1", "port", 0), color: "#ffffff" }));
    M.paintPort2 = lam("vhPaintPort2", () => ({ map: paintTex("paintPort2", "port", 1), color: "#ffffff" }));
    M.paintSea = lam("vhPaintSea", () => ({ map: paintTex("paintSea", "sea", 0), color: "#ffffff" }));
    M.paintStill = lam("vhPaintStill", () => ({ map: paintTex("paintStill", "still", 1), color: "#ffffff" }));
    M.poster = lam("vhPoster", () => ({ map: posterTex(), color: "#ffffff" }));
    M.snow = lam("vhSnow", () => ({ map: snowHD(), color: "#ffffff" })); // drifts + sparkle, never flat white
    M.peakWhite = lam("vhPeakWhite", () => ({ map: snowHD(), color: "#ffffff" }));
    M.grassGreen = lam("vhGrassGreen", () => ({ map: grassHD(), color: "#ffffff" })); // tufts + broad variation
    M.streamBlue = lam("vhStreamBlue", () => ({ map: water(), color: "#ffffff" })); // ripples on the river
    M.woodLeg = lam("vhWoodLeg", () => ({ map: woodV(), color: "#ffffff" })); // Cuthbert: grain runs along the leg
    M.radioBrown = lam("vhRadioBrown", () => ({ color: "#5a4030" }));
    M.radioDial = lam("vhRadioDial", () => ({ color: "#ffd98a" }));
    M.trainRed = lam("vhTrainRed", () => ({ map: steelTex("#8a2a2a"), color: "#ffffff" })); // steel + rivets + highlight band
    M.trainDark = lam("vhTrainDark", () => ({ map: steelTex("#2a2a30"), color: "#ffffff" }));
    M.bridgeWood = lam("vhBridgeWood", () => ({ map: planksHD(), color: "#ffffff" })); // HD deck boards + nails
    M.medalGold = lam("vhMedalGold", () => ({ color: "#e8c45a" }));
    M.plaqueStone = lam("vhPlaqueStone", () => ({ color: "#b8a888" }));
    M.plaqueGold = lam("vhPlaqueGold", () => ({ color: "#c8a030" }));
    M.sandbag = lam("vhSandbag", () => ({ map: bed(), color: "#ffffff" })); // grainy sacking
    M.prisonStone = lam("vhPrisonStone", () => ({ map: stoneHD("wallHD"), color: "#ffffff" })); // prison ashlar
    M.cafeAwning = lam("vhCafeAwning", () => ({ map: awningTex(), color: "#ffffff" })); // striped awning
    M.smokeGrey = lam("vhSmokeGrey", () => ({ color: "#8a8a8a" }));
    M.mapTex = lam("vhMapTex", () => ({ map: mapTex(), color: "#ffffff" })); // the Resistance map: roads + river + front line
    M.windowTex = lam("vhWindowTex", () => ({ map: windowTex(), color: "#ffffff" })); // sunlit windows (glass + mullions + glint)
    M.doorWood = lam("vhDoorWood", () => ({ map: doorTex(), color: "#ffffff" })); // the college door: boards + panels + knob
    M.roofTerra = lam("vhRoofTerra", () => ({ map: tileTex(), color: "#ffffff" })); // Lyon roofs: terracotta tiles (1944 reference)
    M.medalBronze = lam("vhMedalBronze", () => ({ color: "#c09a4a" })); // DSC: bronze cross + eagle
    M.ribbonBlue = lam("vhRibbonBlue", () => ({ color: "#2456c8" })); // DSC ribbon: blue
    M.ribbonWhite = lam("vhRibbonWhite", () => ({ color: "#f2f2f2" })); // DSC ribbon: white edge stripes
    M.strapCream = lam("vhStrapCream", () => ({ color: "#e8dcc0" })); // prosthetic canvas straps (cream)
    M.peakRock = lam("vhPeakRock", () => ({ map: strataTex(), color: "#ffffff" })); // mountain strata, not smooth white domes
    M.farPeak = lam("vhFarPeak", () => ({ color: "#8a9ab8" })); // distant ridge: blue-grey haze colour
    M.treeGreen2 = lam("vhTreeGreen2", () => ({ color: "#5a9a4a" })); // second canopy green: canopies are never one flat colour
    M.pineGreen2 = lam("vhPineGreen2", () => ({ color: "#356a44" }));
    M.plantGreen2 = lam("vhPlantGreen2", () => ({ color: "#5a9a4a" }));
    M.smokeDark = lam("vhSmokeDark", () => ({ color: "#2e2e33" })); // disaster smoke: dense and near-black
    M.railTop = lam("vhRailTop", () => ({ color: "#8a929e" })); // polished rail top (the shine that reads as steel)
    M.basketWeave = lam("vhBasketWeave", () => ({ map: basketTex(), color: "#ffffff" }));

    // ---- ground: one big apron under every zone ----
    b.add(quadUp(-120, 120, -180, 80, 60, 60), M.apron);
    // ---- Zone A: the town square — cobbles ----
    b.add(quadUp(-30, 30, -16, 16, 12, 6, 0.05), M.cobble);
    // ---- Zone C: countryside — grass + road + river ----
    b.add(quadUp(-30, 30, 34, 48, 12, 3, 0.05), M.grassGreen);
    b.add(quadUp(-30, 30, 38, 42, 12, 1, 0.08), M.cobble); // the country road
    b.add(quadUp(-1, 3, 42.5, 48, 1, 1, 0.06), M.streamBlue); // the river the railway bridge crosses
    // ---- Zone F: the Pyrenees — snow ----
    b.add(quadUp(-32, 32, -125, -40, 12, 9, 0.05), M.snow); // QA batch 3: extended south to z -40 (the climb camera saw tan apron past z -68)
    // QA round 2: the snow must reach the horizon in the climb shots — the tan apron
    // showed as a desert behind the snow field. Strips avoid the CIA centre
    // (x -30..30, z -124..-156), the ceremony hall (x -68..-52, z -72..-88) and
    // the farmhouse (x 52..68, z -32..-48).
    b.add(quadUp(-60, -30, -200, -125, 8, 6, 0.05), M.snow); // north-west
    b.add(quadUp(-30, 30, -200, -125, 8, 6, 0.05), M.snow); // north-centre (QA batch 3: the gap between NW + NE showed tan between the peaks)
    b.add(quadUp(30, 60, -200, -125, 8, 6, 0.05), M.snow); // north-east
    b.add(quadUp(-45, -32, -125, -40, 4, 10, 0.05), M.snow); // west (extended south, QA batch 3)
    b.add(quadUp(32, 45, -125, -40, 4, 10, 0.05), M.snow); // east (extended south, QA batch 3)
    // ---- Zone D: office floor ----
    b.add(quadUp(-68, -52, -8, 8, 4, 3, 0.05), M.wood);
    // ---- Zone E: farmhouse floor ----
    b.add(quadUp(52, 68, -48, -32, 4, 3, 0.05), M.wood);
    // ---- Zone G: ceremony floor ----
    b.add(quadUp(-68, -52, -88, -72, 4, 3, 0.05), M.wood);
    // ---- Zone H: CIA centre floor ----
    b.add(quadUp(-30, 30, -156, -124, 12, 6, 0.05), M.modernFloor);

    // ---- Zone A: the college building on the back wall + the café terrace ----
    b.add(boxAt(20, 8, 1, 0, 4, -16.5), M.collegeBrick); // college facade
    b.add(boxAt(22, 0.4, 1.6, 0, 8.2, -16.5), M.stone); // cornice
    b.add(boxAt(8, 0.3, 1.2, 0, 9.2, -16.5, 0, 0, 0.6), M.stone); // pediment, left slope
    b.add(boxAt(8, 0.3, 1.2, 0, 9.2, -16.5, 0, 0, -0.6), M.stone); // pediment, right slope
    for (const cx of [-6, -2, 2, 6] as const) { // round columns (high-segment)
      const col = new THREE.CylinderGeometry(0.35, 0.4, 7, 12);
      col.translate(cx, 3.5, -15.6);
      b.add(col, M.stone);
    }
    b.add(boxAt(2.2, 3.4, 0.15, 0, 1.7, -15.9), M.doorWood); // the college door (was a flat brown slab)
    for (const [wx, wy] of [[-8, 2.5], [-8, 5.5], [8, 2.5], [8, 5.5], [-4, 5.5], [4, 5.5]] as const) {
      b.add(boxAt(1.2, 1.6, 0.1, wx, wy, -15.9), M.windowTex); // warm windows (sunlit glass + mullions)
    }
    addPainting(b, M, M.paintLand1, -12, 2.4, -15.7, 2.2, 1.6);
    addPainting(b, M, M.paintPort1, 12, 2.4, -15.7, 2.2, 1.6);
    // the café terrace: red awning on poles + round tables + chairs
    b.add(boxAt(7, 0.15, 3.5, 0, 3.2, -11), M.cafeAwning);
    for (const [px, pz] of [[-3.2, -9.5], [3.2, -9.5]] as const) {
      const pole = new THREE.CylinderGeometry(0.05, 0.05, 3.2, 8);
      pole.translate(px, 1.6, pz);
      b.add(pole, M.ironDark);
    }
    for (const [tx, tz] of [[-2.5, -10], [2.5, -10], [0, -12.5]] as const) {
      const top = new THREE.CylinderGeometry(0.7, 0.7, 0.08, 16);
      top.translate(tx, 0.75, tz);
      b.add(top, M.wood);
      const leg = new THREE.CylinderGeometry(0.05, 0.07, 0.75, 8);
      leg.translate(tx, 0.37, tz);
      b.add(leg, M.ironDark);
      b.add(boxAt(0.45, 0.45, 0.45, tx, 0.22, tz + 0.9), M.woodDark); // chair
    }
    b.add(boxAt(0.45, 0.02, 0.32, -2.5, 0.8, -10), M.paperWhite); // folded newspaper on the café table (drawn text-lines, never blank)
    // houses along the front of the square (facades face -z, toward the square)
    for (const [hx, hm, hr] of [[-24, M.houseCream, M.roofTerra], [-16, M.houseRose, M.roofTerra], [-8, M.houseCream, M.roofTerra], [8, M.houseRose, M.roofTerra], [16, M.houseCream, M.roofTerra], [24, M.houseRose, M.roofTerra]] as const) { // Lyon 1944: terracotta tile roofs
      addHouse(b, M, hx, 18, 7, 6 + (hx % 3), hm, hr);
    }
    // round trees + lamp posts in the square
    for (const [tx, tz] of [[-20, 12], [-12, -12], [12, -12], [20, 12]] as const) addTree(b, M, tx, tz, 1.1);
    for (const [lx, lz] of [[-12, 14], [4, 14], [20, 14]] as const) {
      const pole = new THREE.CylinderGeometry(0.06, 0.08, 3.2, 8);
      pole.translate(lx, 1.6, lz);
      b.add(pole, M.ironDark);
      const lampBall = new THREE.SphereGeometry(0.22, 12, 8);
      lampBall.translate(lx, 3.3, lz);
      b.add(lampBall, M.glassWarm);
    }
    // benches + plants so the square does not read empty in the wide shot
    for (const [bx, bz] of [[-8, 8], [8, 8], [-8, -6], [8, -6]] as const) addBench(b, M, bx, bz);
    for (const [px, pz] of [[-28, -14], [28, -14], [-28, 14], [28, 14]] as const) addPlant(b, M, px, pz);
    // ---- pillars (round, high-segment cylinders) ----
    for (const [px, pz] of PILLARS) {
      const pil = new THREE.CylinderGeometry(0.5, 0.55, 9, 16);
      pil.translate(px, 4.5, pz);
      b.add(pil, M.stone);
    }
    // ---- Zone B: the Mauzac prison (40,0,0) — stone walls + watchtower ----
    b.add(boxAt(12, 5, 0.6, 40, 2.5, -5), M.prisonStone); // back wall
    b.add(boxAt(0.6, 5, 10, 34, 2.5, 0), M.prisonStone); // west wall
    b.add(boxAt(0.6, 5, 10, 46, 2.5, 0), M.prisonStone); // east wall
    b.add(boxAt(4.5, 5, 0.6, 36.5, 2.5, 5), M.prisonStone); // front wall, left of the gate
    b.add(boxAt(4.5, 5, 0.6, 43.5, 2.5, 5), M.prisonStone); // front wall, right of the gate
    // barbed wire on the wall tops (reference: Mauzac — 2 thin strands per wall)
    for (const [wx, wy, wz, wlen, horiz] of [[40, 5.05, -5, 12, true], [40, 5.18, -5, 12, true], [34, 5.05, 0, 10, false], [34, 5.18, 0, 10, false], [46, 5.05, 0, 10, false], [46, 5.18, 0, 10, false], [36.5, 5.05, 5, 4.5, true], [36.5, 5.18, 5, 4.5, true], [43.5, 5.05, 5, 4.5, true], [43.5, 5.18, 5, 4.5, true]] as const) {
      const wire = new THREE.CylinderGeometry(0.02, 0.02, wlen, 6);
      if (horiz) wire.rotateZ(Math.PI / 2); else wire.rotateX(Math.PI / 2);
      wire.translate(wx, wy, wz);
      b.add(wire, M.ironDark);
    }
    for (const [lx, lz] of [[43, -4], [45, -4], [43, -2], [45, -2]] as const) b.add(boxAt(0.25, 6, 0.25, lx, 3, lz), M.woodDark); // tower legs
    b.add(boxAt(3, 2.2, 3, 44, 7, -3), M.wood); // tower cabin
    const towerRoof = new THREE.ConeGeometry(2.4, 1.2, 4); // pyramidal roof (reference: Mauzac watchtower)
    towerRoof.rotateY(Math.PI / 4); towerRoof.translate(44, 8.7, -3);
    b.add(towerRoof, M.roofSlate); // tower roof
    // ---- Zone C: countryside — MANY round trees + grass tufts (round, never cones) ----
    for (const [tx, tz] of [[-24, 36], [-22, 44], [-8, 36], [12, 48], [16, 36], [24, 46], [-28, 44], [28, 36], [-20, 47], [20, 47]] as const) addTree(b, M, tx, tz, 1.1); // QA batch 4: (-16,46) blocked the new S4a camera; (8,46) sat 1.5 m from the end of the S6b tracking path (camera would end inside its canopy)
    for (let i = 0; i < 24; i++) {
      const gx = -28 + hh(i, 3) * 56, gz = 35 + hh(i, 7) * 12;
      const tuft = new THREE.SphereGeometry(0.35 + hh(i, 11) * 0.25, 8, 6);
      tuft.scale(1, 0.6, 1); tuft.translate(gx, 0.12, gz);
      b.add(tuft, M.plantGreen);
    }
    // the German checkpoint: sandbag WALL + striped barrier + guard hut
    // (reference: Paris 1940-44 — a chest-high wall of stacked sandbags)
    b.add(boxAt(0.25, 1.1, 0.25, -1.2, 0.55, 39.3), M.ironDark);
    b.add(boxAt(0.25, 1.1, 0.25, 1.2, 0.55, 39.3), M.ironDark);
    b.add(boxAt(2.6, 0.12, 0.12, 0, 1.0, 39.3), M.awning); // the barrier bar: red-white STRIPES (was flat red)
    for (const [row, ys] of [[0, 0.25], [1, 0.6], [2, 0.95]] as const) {
      const xs = row === 1 ? [-2, -1, 0, 1, 2] : [-2.5, -1.5, -0.5, 0.5, 1.5, 2.5];
      for (const sx of xs) {
        const sb = new THREE.SphereGeometry(0.45, 10, 8);
        sb.scale(1.4, 0.7, 1); sb.translate(sx, ys, 38.5);
        b.add(sb, M.sandbag);
      }
    }
    b.add(boxAt(2.5, 2.4, 2.5, -6, 1.2, 37), M.wood); // guard hut
    b.add(boxAt(2.9, 0.15, 2.9, -6, 2.5, 37), M.roofSlate);
    // the railway: two rails + sleepers along x at z=44, crossing the river at x 0
    for (const rz of [43.6, 44.4] as const) b.add(boxAt(60, 0.08, 0.12, 0, 0.1, rz), M.ironDark);
    for (const rz of [43.6, 44.4] as const) b.add(boxAt(60, 0.03, 0.05, 0, 0.15, rz), M.railTop); // polished rail tops catch the sun
    for (let x = -29; x <= 29; x += 1.2) b.add(boxAt(0.25, 0.06, 1.4, x, 0.08, 44), M.woodDark);
    // the bridge: wooden trestle deck under the rails where they cross the river
    b.add(boxAt(4.5, 0.2, 1.6, 1, 0.14, 44), M.bridgeWood);
    for (const [bx, bz] of [[-0.5, 44], [2.5, 44]] as const) b.add(boxAt(0.3, 1.0, 0.3, bx, 0.5, bz), M.bridgeWood);
    // ---- Zone D: the office walls + desk + chairs (Foreign Service / Gestapo) ----
    b.add(boxAt(16, 3.5, 0.3, -60, 1.75, -8), M.wallBlue); // back wall
    b.add(boxAt(0.3, 3.5, 16, -68, 1.75, 0), M.wallBlue); // west wall
    b.add(boxAt(0.3, 3.5, 16, -52, 1.75, 0), M.wallBlue); // east wall
    b.add(boxAt(16, 3.5, 0.3, -60, 1.75, 8), M.wallBlue); // front wall
    // office ceiling + hanging lamp (added after b.build, standalone, castShadow=false)
    b.add(boxAt(2.4, 0.1, 1.2, -60, 0.85, -2), M.judgeWood); // the desk
    b.add(boxAt(0.12, 0.85, 0.12, -61, 0.42, -2.4), M.woodDark);
    b.add(boxAt(0.12, 0.85, 0.12, -59, 0.42, -2.4), M.woodDark);
    b.add(boxAt(0.12, 0.85, 0.12, -61, 0.42, -1.6), M.woodDark);
    b.add(boxAt(0.12, 0.85, 0.12, -59, 0.42, -1.6), M.woodDark);
    b.add(boxAt(0.5, 0.45, 0.5, -60, 0.22, -3.5), M.woodDark); // visitor's chair
    b.add(boxAt(0.5, 0.45, 0.5, -58, 0.22, 0.5), M.woodDark); // official's chair
    b.add(boxAt(0.5, 0.03, 0.35, -60.4, 0.92, -2), M.paperWhite); // papers on the desk
    b.add(boxAt(1.6, 1.4, 0.1, -60, 1.9, -7.8), M.windowTex); // window on the back wall (was a flat grey rectangle)
    addPainting(b, M, M.paintLand2, -64, 2.0, -7.8, 1.4, 1.1); // framed pictures flanking the window (readable paintings, never flat boxes)
    addPainting(b, M, M.paintSea, -56, 2.0, -7.8, 1.4, 1.1);
    b.add(boxAt(1.0, 1.8, 0.6, -66.5, 0.9, -6.5), M.woodDark); // filing cabinet, back corner
    b.add(boxAt(0.9, 0.1, 0.5, -66.5, 1.85, -6.5), M.wood); // cabinet top
    // wood wainscoting along the lower walls so the room reads built, not flat paint
    b.add(boxAt(16, 1.2, 0.1, -60, 0.6, -7.8), M.wood);
    b.add(boxAt(0.1, 1.2, 16, -67.8, 0.6, 0), M.wood);
    b.add(boxAt(0.1, 1.2, 16, -52.2, 0.6, 0), M.wood);
    b.add(boxAt(0.06, 0.9, 0.7, -67.8, 2.2, -4), M.paperWhite); // wall calendar on the west wall, north end (in frame, left) — was at z=2 behind the camera, then at the back-wall east corner out of frame
    // ---- Zone E: the farmhouse room walls + bed + desk + radio/map tables ----
    b.add(boxAt(16, 3.2, 0.3, 60, 1.6, -48), M.wallCream); // back wall
    b.add(boxAt(0.3, 3.2, 16, 52, 1.6, -40), M.wallCream); // west wall
    b.add(boxAt(0.3, 3.2, 16, 68, 1.6, -40), M.wallCream); // east wall
    b.add(boxAt(16, 3.2, 0.3, 60, 1.6, -32), M.wallCream); // front wall
    // farmhouse ceiling + hanging lamp (added after b.build, standalone, castShadow=false)
    b.add(boxAt(1.8, 0.5, 1.1, 62, 0.3, -42.5), M.bedBlue); // the hospital bed
    b.add(boxAt(0.5, 0.15, 0.9, 61.4, 0.6, -42.5), M.paperWhite); // pillow
    b.add(boxAt(1.1, 0.1, 1.15, 62.4, 0.58, -42.5), M.blanketRed); // blanket
    b.add(boxAt(1.0, 0.75, 0.6, 57, 0.37, -39), M.wood); // the bedside table (Cuthbert stands on it)
    b.add(boxAt(0.5, 0.45, 0.5, 57, 0.22, -37.8), M.woodDark); // chair
    b.add(boxAt(1.6, 1.4, 0.1, 60, 1.9, -47.8), M.windowTex); // window on the back wall (was a flat grey rectangle)
    b.add(boxAt(1.2, 0.75, 0.7, 57, 0.37, -41), M.wood); // the radio table
    b.add(boxAt(2.6, 0.12, 1.6, 63.5, 0.9, -41.5), M.wood); // the Resistance map table
    for (const [lx, lz] of [[62.3, -42.2], [64.7, -42.2], [62.3, -40.8], [64.7, -40.8]] as const) {
      b.add(boxAt(0.12, 0.9, 0.12, lx, 0.45, lz), M.woodDark);
    }
    b.add(boxAt(2.2, 0.02, 1.3, 63.5, 0.97, -41.5), M.mapTex); // the map: roads + river + front line, readable in 1 s
    // wood wainscoting along the lower walls so the room reads built, not flat paint
    b.add(boxAt(16, 1.2, 0.1, 60, 0.6, -47.8), M.wood);
    b.add(boxAt(0.1, 1.2, 16, 52.2, 0.6, -40), M.wood);
    b.add(boxAt(0.1, 1.2, 16, 67.8, 0.6, -40), M.wood);
    // ---- Zone F: the Pyrenees — JAGGED grey peaks (reference photo: sharp rocky
    // ridges, grey rock + snow only on the summits — NOT smooth brown domes) ----
    for (const [px, pz, pr] of [[-16, -100, 8], [0, -104, 10], [16, -100, 8], [-26, -96, 6], [26, -96, 6]] as const) {
      const peak = new THREE.ConeGeometry(pr, pr * 1.5, 7); // faceted: the ridges catch light + shadow
      peak.translate(px, pr * 0.75, pz);
      b.add(peak, M.peakRock); // grey strata rock
      const cap = new THREE.ConeGeometry(pr * 0.5, pr * 0.6, 7); // snow only on the summit
      cap.translate(px, pr * 1.2, pz);
      b.add(cap, M.peakWhite);
      const bump = new THREE.SphereGeometry(pr * 0.45, 12, 8); // satellite shoulder: breaks the cone silhouette
      bump.scale(1, 0.6, 1); bump.translate(px + pr * 0.7, pr * 0.15, pz + pr * 0.25);
      b.add(bump, M.peakRock);
    }
    // far ridge: distant blue-grey peaks for layered depth (haze does the rest)
    for (const [px, pz, pr] of [[-30, -118, 7], [0, -122, 9], [30, -118, 7]] as const) {
      const far = new THREE.SphereGeometry(pr, 16, 12);
      far.scale(1, 0.7, 1); far.translate(px, 0, pz);
      b.add(far, M.farPeak);
    }
    // snowy pines: DARK CONICAL firs + snow (reference: Pyrenean pines are narrow
    // dark cones, snow-laden — NOT round green balls). Clear of the S4b camera path at x=5.
    for (const [tx, tz] of [[-10, -76], [10, -78], [-14, -84], [14, -84], [-8, -88], [8, -88], [-18, -80], [18, -80]] as const) {
      const trunk = new THREE.CylinderGeometry(0.14, 0.2, 1.6, 10);
      trunk.translate(tx, 0.8, tz);
      b.add(trunk, M.woodDark);
      const fir = new THREE.ConeGeometry(1.15, 2.6, 8); // dark conical canopy
      fir.translate(tx, 2.9, tz);
      b.add(fir, M.pineGreen);
      const firTop = new THREE.ConeGeometry(0.7, 1.6, 8);
      firTop.translate(tx, 4.0, tz);
      b.add(firTop, M.pineGreen2);
      const snowCone = new THREE.ConeGeometry(0.75, 1.7, 8); // snow on the upper cone
      snowCone.translate(tx, 3.95, tz);
      b.add(snowCone, M.snow);
    }
    // foreground snowdrifts at the foot of the hook camera (z -72.5..-73.5, off to the
    // sides so they frame the close-up instead of blocking it): layered depth
    for (const [dx, dz, dr] of [[-3.5, -72.5, 1.4], [3.5, -73, 1.2], [-2, -73.5, 1.0]] as const) {
      const drift = new THREE.SphereGeometry(dr, 12, 8);
      drift.scale(1, 0.35, 1); drift.translate(dx, 0.05, dz);
      b.add(drift, M.snow);
    }
    // rocks poking through the snow — IRREGULAR faceted boulders (reference: grey, cracked)
    for (const [rx, rz] of [[-6, -80], [6, -82], [-3, -86], [4, -76]] as const) {
      const rock = new THREE.IcosahedronGeometry(0.5 + hh(rx * 7, rz) * 0.4, 0);
      rock.scale(1, 0.7, 1); rock.translate(rx, 0.2, rz);
      b.add(rock, M.stone);
    }
    // ---- Zone G: the ceremony hall — stage + flag poles + chairs ----
    b.add(boxAt(16, 4, 0.3, -60, 2, -88), M.judgeWood); // back wall
    b.add(boxAt(0.3, 4, 16, -68, 2, -80), M.wallCream); // west wall
    b.add(boxAt(0.3, 4, 16, -52, 2, -80), M.wallCream); // east wall
    b.add(boxAt(16, 4, 0.3, -60, 2, -72), M.wallCream); // front wall
    // ceremony ceiling + hanging lamp (added after b.build, standalone, castShadow=false)
    b.add(boxAt(10, 0.3, 4, -60, 0.15, -80), M.wood); // the stage platform
    for (const [fx, fm] of [[-66, M.checkRed], [-54, M.wallBlue]] as const) { // flag poles + plain coloured banners (no detailed flags)
      const pole = new THREE.CylinderGeometry(0.05, 0.05, 4, 8);
      pole.translate(fx, 2, -86);
      b.add(pole, M.ironDark);
      b.add(boxAt(1.2, 0.8, 0.05, fx, 3.4, -86), fm);
    }
    for (const [cx, cz] of [[-64, -78], [-56, -78]] as const) b.add(boxAt(0.5, 0.45, 0.5, cx, 0.22, cz), M.woodDark); // guest chairs
    // wood wainscoting along the lower walls so the hall reads built, not flat paint
    b.add(boxAt(0.1, 1.2, 16, -67.8, 0.6, -80), M.wood);
    b.add(boxAt(0.1, 1.2, 16, -52.2, 0.6, -80), M.wood);
    b.add(boxAt(16, 1.2, 0.1, -60, 0.6, -72.2), M.wood);
    // ---- Zone H: the CIA centre — modern building + glass facade + plaque plinth ----
    b.add(boxAt(60, 9, 0.5, 0, 4.5, -156), M.wallCream); // back wall (the building's wall)
    b.add(boxAt(0.5, 9, 32, -30, 4.5, -140), M.wallCream); // west wall
    b.add(boxAt(0.5, 9, 32, 30, 4.5, -140), M.wallCream); // east wall
    b.add(boxAt(60, 9, 0.5, 0, 4.5, -124), M.wallCream); // front wall
    b.add(boxAt(24, 7, 0.8, 0, 3.5, -155.5), M.modernGlass); // glass facade
    for (let x = -10; x <= 10; x += 4) b.add(boxAt(0.3, 7, 0.9, x, 3.5, -155.5), M.frameDark); // mullions
    b.add(boxAt(2.2, 3.4, 0.15, 0, 1.7, -155), M.windowTex); // entrance door (sunlit glass)
    for (const [bx, bz] of [[-12, -136], [12, -136], [-12, -148], [12, -148]] as const) addBench(b, M, bx, bz);
    for (const [px, pz] of [[-28, -126], [28, -126], [-28, -154], [28, -154]] as const) addPlant(b, M, px, pz);
    for (const [tx, tz] of [[-20, -130], [20, -130]] as const) addTree(b, M, tx, tz, 1.1);
    b.build(R);

    // ---- ceilings + hanging lamps (Sun Kink rule 5: rooms are built FULL) ----
    // Standalone meshes, castShadow=false: the merged Batch mesh casts shadows, so a
    // ceiling inside it would black out the room. Lamps hang low enough to read in frame.
    const mkCeilingLamp = (cx: number, cy: number, cz: number, w2: number, d2: number, lx: number, lz: number) => {
      const ceil = new THREE.Mesh(new THREE.BoxGeometry(w2, 0.2, d2), M.wood);
      ceil.position.set(cx, cy, cz); ceil.castShadow = false; ceil.receiveShadow = true; R.add(ceil);
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.9, 6), M.ironDark);
      cord.position.set(lx, cy - 0.55, lz); cord.castShadow = false; R.add(cord);
      const globe = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 8), M.glassWarm);
      globe.position.set(lx, cy - 1.05, lz); globe.castShadow = false; R.add(globe);
    };
    mkCeilingLamp(-60, 3.6, 0, 16, 16, -60, -2); // office: lamp over the desk
    mkCeilingLamp(60, 3.3, -40, 16, 16, 61, -41); // farmhouse: lamp over the bed / map table
    mkCeilingLamp(-60, 4.1, -80, 16, 16, -60, -80); // ceremony: lamp over the stage


    // ---- THE wooden leg Cuthbert: BELOW-KNEE leg (reference: museum photo) —
    // socket + shin + SHOE foot + cream canvas strap + buckle. NO knee hinge:
    // Virginia kept her own knee (amputated below it).
    {
      const lg = new THREE.Group();
      const socket = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.11, 0.22, 12), M.woodLeg);
      socket.position.y = 0.92; socket.castShadow = true; // the stump socket (open top)
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.04, 12), M.woodDark);
      rim.position.y = 1.03;
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.7, 12), M.woodLeg);
      shaft.position.y = 0.5; shaft.castShadow = true; // the shin
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.09, 0.3), M.woodLeg);
      foot.position.set(0, 0.08, 0.08); foot.castShadow = true; // carved wooden shoe
      const toe = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.06, 0.12), M.woodLeg);
      toe.position.set(0, 0.05, 0.26); // the toe of the shoe
      const sole = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.02, 0.34), M.ironDark);
      sole.position.set(0, 0.025, 0.1); // dark sole under the shoe
      const instep = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.02, 0.06), M.ironDark);
      instep.position.set(0, 0.13, 0.1); // leather strap across the instep
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.05, 0.26), M.strapCream);
      strap.position.y = 0.98; // cream canvas strap holding the socket
      const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.02), M.ironDark);
      buckle.position.set(0.1, 0.98, 0.13); // metal buckle on the strap
      lg.add(socket, rim, shaft, foot, toe, sole, instep, strap, buckle);
      this.woodenLeg = lg;
      R.add(lg);
    }
    // ---- the wanted posters (portrait + red border, no words) ----
    {
      const mkPoster = (x: number, y: number, z: number) => {
        const pg = new THREE.Group();
        const paper = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.2, 0.04), M.poster);
        paper.castShadow = true;
        pg.add(paper);
        pg.position.set(x, y, z);
        R.add(pg);
        return pg;
      };
      this.posterOffice = mkPoster(-60, 2.0, -7.7); // on the office back wall, behind Barbie
      this.posterSquare = mkPoster(-3.5, 2.0, -15.6); // on the college wall, where the soldier pastes it
    }
    // ---- the hunting shotgun, fallen in the Turkey field ----
    {
      const sg = new THREE.Group();
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.9, 8), M.ironDark);
      barrel.rotation.z = Math.PI / 2; barrel.position.set(0.3, 0.05, -0.035); barrel.castShadow = true;
      const barrel2 = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.9, 8), M.ironDark);
      barrel2.rotation.z = Math.PI / 2; barrel2.position.set(0.3, 0.05, 0.035); barrel2.castShadow = true; // DOUBLE barrel (was one)
      const stock = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.09, 0.07), M.woodLeg); // grain along the stock
      stock.position.set(-0.35, 0.05, 0); stock.castShadow = true;
      sg.add(barrel, barrel2, stock);
      sg.position.set(0.5, 0.1, 40.5);
      this.shotgun = sg;
      R.add(sg);
    }
    // ---- the radios: café terrace, Pyrenees snow, farmhouse table ----
    {
      const mkRadio = (x: number, y: number, z: number) => {
        const rg = new THREE.Group();
        const box = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.35, 0.3), M.radioBrown);
        box.position.y = 0.18; box.castShadow = true;
        // 1940s table radio (reference): dial window on TOP, slatted speaker grille
        // in the middle, FOUR black knobs below, antenna on the side.
        const dial = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.08, 0.02), M.radioDial);
        dial.position.set(0, 0.29, 0.16); // recessed dial window, top
        for (let i = 0; i < 5; i++) { // horizontal speaker grille slats
          const slat = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.02, 0.02), M.ironDark);
          slat.position.set(0, 0.12 + i * 0.03, 0.16);
          rg.add(slat);
        }
        for (const kx of [-0.18, -0.06, 0.06, 0.18]) { // four control knobs
          const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.03, 8), M.ironDark);
          knob.rotation.x = Math.PI / 2; knob.position.set(kx, 0.06, 0.16);
          rg.add(knob);
        }
        const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.7, 6), M.ironDark);
        antenna.position.set(0.2, 0.6, -0.05); antenna.rotation.z = -0.3;
        rg.add(box, dial, antenna);
        rg.position.set(x, y, z);
        R.add(rg);
        return rg;
      };
      this.radioCafe = mkRadio(2.5, 0.79, -10); // on the café terrace table (was x 1.5: floating off the table edge)
      this.radioSnow = mkRadio(1.2, 0.05, -80); // in the snow, where Virginia radios London
      this.radioHQ = mkRadio(57, 0.75, -41); // on the farmhouse radio table
    }
    // ---- the Mauzac prison gate: iron bars, hinged at the left post (38.5,0,5) ----
    {
      const gg = new THREE.Group();
      const frame = new THREE.Mesh(new THREE.BoxGeometry(3, 0.12, 0.08), M.ironDark);
      frame.position.set(1.5, 2.9, 0);
      const frameB = new THREE.Mesh(new THREE.BoxGeometry(3, 0.12, 0.08), M.ironDark);
      frameB.position.set(1.5, 0.15, 0);
      gg.add(frame, frameB);
      for (let i = 0; i < 6; i++) {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.9, 0.06), M.ironDark);
        bar.position.set(0.3 + i * 0.5, 1.5, 0);
        gg.add(bar);
      }
      const cross = new THREE.Mesh(new THREE.BoxGeometry(3, 0.08, 0.06), M.ironDark);
      cross.position.set(1.5, 1.5, 0);
      gg.add(cross);
      gg.position.set(38.5, 0, 5);
      gg.traverse((o) => { if (o instanceof THREE.Mesh) o.castShadow = true; });
      this.gate = gg;
      R.add(gg);
    }
    // ---- the freight train on the rails (locomotive + 3 cars, z=44) ----
    {
      const tg = new THREE.Group();
      const loco = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.2, 1.3), M.trainDark); // 141R: the loco is BLACK (was red)
      body.position.y = 1.0; body.castShadow = true;
      const cab = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.6, 1.3), M.trainDark);
      cab.position.set(-0.9, 1.2, 0); cab.castShadow = true;
      const chimney = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.7, 10), M.trainDark);
      chimney.position.set(1.0, 1.9, 0);
      const roof = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 2.4, 12), M.trainDark);
      roof.rotation.z = Math.PI / 2; roof.position.set(0.2, 1.65, 0);
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), M.trainDark);
      dome.position.set(0.2, 2.25, 0); // steam dome on the boiler
      loco.add(body, cab, chimney, roof, dome);
      loco.position.set(-4, 0, 0);
      loco.rotation.y = Math.PI; // reference (141R): the CHIMNEY leads, the cars trail
      // behind the tender — the loco was facing its own cars (running backwards).
      tg.add(loco);
      const tender = new THREE.Group(); // the coal tender, between loco and cars
      const tbox = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.9, 1.3), M.trainDark);
      tbox.position.y = 0.9; tbox.castShadow = true;
      const coal = new THREE.Mesh(new THREE.SphereGeometry(0.55, 10, 8), M.ironDark);
      coal.scale.set(1.4, 0.5, 1.1); coal.position.y = 1.4; // coal load
      tender.add(tbox, coal);
      tender.position.set(-2.0, 0, 0);
      tg.add(tender);
      for (let c = 0; c < 3; c++) {
        const car = new THREE.Group();
        const box = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.1, 1.3), c % 2 ? M.woodDark : M.trainRed);
        box.position.y = 0.95; box.castShadow = true;
        const top = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 2.0, 12), M.trainDark);
        top.rotation.z = Math.PI / 2; top.position.set(0, 1.55, 0);
        car.add(box, top);
        car.position.set(-0.5 + c * 2.3, 0, 0);
        tg.add(car);
      }
      tg.position.set(0, 0.05, 44);
      this.train = tg;
      R.add(tg);
    }
    // ---- BLACK smoke column over the blown bridge (Sun Kink rule 7: disaster smoke is
    // a dense black column, not thin grey puffs) — scales up with blastU ----
    {
      const sg = new THREE.Group();
      for (const [sx, sy, sz, sr, mat] of [
        [-0.6, 2.2, 0, 0.9, M.smokeDark], [0.4, 2.8, 0.3, 1.1, M.smokeDark],
        [0, 3.4, -0.2, 0.8, M.smokeGrey], [-0.3, 4.2, 0.2, 1.2, M.smokeDark],
        [0.5, 4.8, -0.3, 1.0, M.smokeDark], [0.1, 5.5, 0.1, 1.3, M.smokeGrey],
      ] as const) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(sr, 12, 10), mat);
        puff.position.set(sx, sy, sz);
        sg.add(puff);
      }
      sg.position.set(0, 0, 44);
      sg.visible = false;
      this.smoke = sg;
      R.add(sg);
    }
    // ---- fireball flash on the bridge (visible only ~1.5 s after the blast) ----
    {
      const fg = new THREE.Group();
      const ball = new THREE.Mesh(new THREE.SphereGeometry(1.1, 16, 12),
        new THREE.MeshBasicMaterial({ color: "#ff9a2a", transparent: true, opacity: 0.95 }));
      fg.add(ball);
      fg.position.set(0, 1.4, 44);
      fg.visible = false;
      this.fireball = fg;
      R.add(fg);
    }
    // ---- the Distinguished Service Cross (reference photo): a BRONZE CROSS pattée
    // + an eagle at the centre + a BLUE ribbon (white stripes + red edges).
    // (Was a gold disc + red ribbon — wrong shape AND wrong ribbon.)
    {
      const mg = new THREE.Group();
      const barV = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.26, 0.02), M.medalBronze);
      barV.castShadow = true; // vertical arm of the cross
      const barH = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.09, 0.02), M.medalBronze);
      barH.castShadow = true; // horizontal arm of the cross
      const eagle = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.03, 12), M.medalBronze);
      eagle.rotation.x = Math.PI / 2; eagle.position.z = 0.02; // the eagle medallion at the centre
      const wingL = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.03, 0.02), M.medalBronze);
      wingL.position.set(-0.09, 0.03, 0.02); wingL.rotation.z = 0.5; // outstretched wings
      const wingR = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.03, 0.02), M.medalBronze);
      wingR.position.set(0.09, 0.03, 0.02); wingR.rotation.z = -0.5;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.008, 6, 12), M.medalBronze);
      ring.position.y = 0.16; // suspension ring
      const ribbon = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.2, 0.02), M.ribbonBlue);
      ribbon.position.y = 0.3; // BLUE ribbon
      const stripeL = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.2, 0.022), M.ribbonWhite);
      stripeL.position.set(-0.045, 0.3, 0);
      const stripeR = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.2, 0.022), M.ribbonWhite);
      stripeR.position.set(0.045, 0.3, 0);
      const edgeL = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.2, 0.022), M.checkRed);
      edgeL.position.set(-0.058, 0.3, 0); // thin red outer edges
      const edgeR = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.2, 0.022), M.checkRed);
      edgeR.position.set(0.058, 0.3, 0);
      mg.add(barV, barH, eagle, wingL, wingR, ring, ribbon, stripeL, stripeR, edgeL, edgeR);
      mg.position.set(-59.6, 1.35, -79.6);
      mg.visible = false;
      this.medal = mg;
      R.add(mg);
    }
    // ---- the old peasant woman's basket (woven brown cylinder + handle) ----
    {
      const bg = new THREE.Group();
      const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.2, 0.3, 12), M.basketWeave);
      basket.position.y = 0.15; basket.castShadow = true;
      const handle = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.025, 8, 16, Math.PI), M.woodDark);
      handle.position.y = 0.3;
      bg.add(basket, handle);
      bg.visible = false;
      this.basket = bg;
      R.add(bg);
    }
    // ---- the Virginia Hall name plaque (CIA centre): stone plinth + gold-bordered slab ----
    {
      const pg = new THREE.Group();
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.0, 0.5), M.plaqueStone);
      plinth.position.y = 0.5; plinth.castShadow = true;
      const slab = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.0, 0.08), M.plaqueGold);
      slab.position.set(0, 1.5, 0.26); slab.castShadow = true;
      const face = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.88, 0.02), M.plaqueStone);
      face.position.set(0, 1.5, 0.31);
      pg.add(plinth, slab, face);
      pg.position.set(PLAQUE[0], 0, PLAQUE[2]);
      this.plaque = pg;
      R.add(pg);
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
    // ---- THE wooden leg Cuthbert: where is the story object this frame? ----
    // bedside table (S2d, revealed at CUTHBERTf) -> leaning on a rock in the hook
    // snow (S1) -> hidden elsewhere (the limp + the table close-up carry it).
    {
      const leg = this.woodenLeg;
      if (id === 2 && f >= CUTHBERT - 30) {
        const u = legU(f);
        leg.visible = true;
        leg.position.set(LEG_TABLE[0], 0.72, LEG_TABLE[2]);
        leg.rotation.set(-1.2 * (1 - u), 0.4, 0);
        leg.scale.setScalar(0.6 + 0.4 * u);
        if (f >= 1200) {
          // QA batch 5 (surgery-world9): in the S2e close-up the leg read as
          // a wooden column — the shoe pointed straight at the camera and hid
          // behind the shaft, half-hidden by the table edge. Turn the leg to
          // full profile (shoe toward screen-right, rotation.y 0.88 = the
          // S2e camera's right vector) and slide it to the near edge of the
          // table so socket + shin + shoe + cream strap all read.
          leg.rotation.y = 0.88;
          leg.position.z = LEG_TABLE[2] + 0.2;
        }
      } else if (id === 1) {
        // leaning on a snow rock beside Virginia in the hook close-up
        leg.visible = true;
        leg.position.set(1.7, 0, -74.5);
        leg.rotation.set(0, 0.3, 0.25);
        leg.scale.setScalar(1);
      } else {
        leg.visible = false;
      }
    }
    // ---- the wanted posters: Barbie's office (S3c) + the square wall (S3d) ----
    this.posterOffice.visible = id === 3 && f >= DANGEROUS && f < LIMPING;
    this.posterSquare.visible = id === 3 && f >= LIMPING && f < MAUZAC;
    // ---- the shotgun: on the field ground in S2c, falls at SHOTf ----
    {
      const u = shotgunU(f);
      this.shotgun.visible = id === 2 && f >= TURKEY && f < CUTHBERT;
      this.shotgun.position.y = 0.9 - 0.8 * u;
      this.shotgun.rotation.z = 0.5 * (1 - u);
    }
    // ---- the radios: café terrace (S3a) / snow (S4b, from TROUBLE on) / HQ (S7a) ----
    this.radioCafe.visible = id === 3 && f < LYON;
    this.radioSnow.visible = id === 4 && f >= TROUBLE && f < SPANISH;
    this.radioHQ.visible = id === 7 && f < TRAIN;
    // ---- the Mauzac prison gate: swings open at MAUZACf ----
    {
      const u = gateU(f);
      this.gate.rotation.y = id === 3 && f >= MAUZAC ? -1.4 * u : 0;
    }
    // ---- the freight train: tilts off the rails at TRAINf; the bridge bursts at BRIDGESf ----
    {
      const tu = trainU(f), bu = blastU(f);
      const derailed = id === 7 && f >= TRAIN;
      this.train.rotation.z = derailed ? 0.35 * tu : 0;
      this.train.position.y = derailed ? 0.05 + 0.25 * tu : 0.05;
      this.smoke.visible = id === 7 && f >= BRIDGES;
      this.smoke.scale.setScalar(0.2 + 1.6 * bu);
      this.fireball.visible = id === 7 && f >= BRIDGES && f < BRIDGES + 45;
      this.fireball.scale.setScalar(0.3 + 1.4 * bu);
    }
    // ---- the medal: pinned at CROSSf ----
    {
      const u = medalU(f);
      this.medal.visible = id === 7 && f >= CROSS;
      this.medal.scale.setScalar(0.2 + 0.8 * u);
    }
    // ---- the basket: on the farmhouse map table (S6a) -> carried past the checkpoint (S6b) ----
    {
      if (id === 6 && f < SIXTY) {
        this.basket.visible = true;
        this.basket.position.set(63.5, 0.97, -41.5);
      } else if (id === 6) {
        const p = oldWomanAt(f - 6); // skill: secondary motion — the basket TRAILS her hand by 6 f (lag), not glued to it
        this.basket.visible = true;
        this.basket.position.set(p.x + 0.45, 0.55, p.z + 0.3);
      } else {
        this.basket.visible = false;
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
    void tau; void smooth; void clamp01; void D0; void COLLEGE; void OFFICE; void DESK_OFFICE;
    void FIELD; void FARMHOUSE; void BED_POS; void LEG_TABLE; void RADIO_TABLE; void PRISON;
    void GATE_POS; void SNOW; void CLIMB_START; void CLIMB_END; void CHECKPOINT; void RAIL;
    void HQ_TABLE; void CEREMONY; void CIA; void PLAQUE;
    void shotgunU; void legU; void gateU; void blastU; void trainU; void medalU;
    void virginiaClimbAt; void oldWomanAt;
    void NIGHT; void BALTIMORE; void DIPLOMAT; void WOMEN; void TURKEY; void SHOT;
    void CUTHBERT; void SOE; void LYON; void HECKLER; void DANGEROUS; void BARBIE;
    void LIMPING; void MAUZAC; void TWELVE; void MINUTES; void PYRENEES; void FIFTY;
    void TROUBLE; void ELIMINATED; void SPANISH; void TWENTY; void LUCKILY; void UNLUCKILY;
    void MAGICIAN; void SIXTY; void GRANDMOTHER; void BASKET; void DDAY; void TRAIN;
    void BRIDGES; void CAPTURED; void CROSS; void DIED; void CENTER; void CAUGHT; void WOOD;
    return focus;
  }
}
