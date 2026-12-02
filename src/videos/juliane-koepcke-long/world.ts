// Juliane Koepcke — EASY-RENDER version (JulianeKoepckeLong, 1920x1080, 30 fps, 7048 frames).
// Peru 1971: LANSA Flight 508, struck by lightning on Christmas Eve, breaks apart at
// ~3,000 m over the Amazon; Juliane Koepcke, 17, falls strapped to a row of three seats
// and SURVIVES — the sole survivor of 92 — then walks 11 days through the jungle
// following a stream to a river until loggers find her. Lima airport (tarmac + terminal
// + Christmas tree + the Lockheed Electra), the cabin interior, the storm sky (dark cloud
// bank + rain + lightning bolt), the seat row (falling / resting / spinning like a maple
// seed), the DENSE Amazon jungle floor (round-canopy trees, real grass blades, stream +
// river, butterflies), the loggers' hut + dugout canoe + gasoline can, the hospital room,
// and the Panguana station / lab (bats + Herzog's film camera). MANY trees (round sphere
// canopies), real grass blades, rocks, flowers, clouds. No DOF, no bloom, MSAA 0, shadow
// map 1024. Anti-flicker: grass / rocks / paths sit 0.05-0.1 m above the ground plane,
// never coplanar. Camera safety (Video 17 lesson): every tree trunk stands >= 5 m from
// every camera path and >= 2.5 m from every look-ray — trees only at the zone corners
// listed in TREES (verified by check-clearance.py).
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Batch, V, lam, house, boxGeo, quad } from "./build";
import { ctex } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, D0, SHOTS, PLANE, TERMINAL, CABIN, JUNGLE, STREAM, RIVER, HUT, BOAT, HOSPITAL, LAB,
  camAt, V3, smooth, clamp01, ShotDef,
  lightningU, fallU, seatY, blackU, spinU, pourU, canoeU,
  LIGHTNING, BLACK, POUR, NINTH, CANOE, SURVIVOR, FELL, MAPLE, SETTING, CONSEQ } from "./story";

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

/** one cartoon tree: tapered trunk + 4 ROUND sphere canopy lobes, merged into the given batches.
 *  Round canopies (never cones) — Kualitas Referensi, Video Es Puter. */
function addTree(bTrunk: THREE.BufferGeometry[], bLeaf: THREE.BufferGeometry[], x: number, z: number, h: number, seed: number) {
  const s = Math.sin(seed * 12.9898) * 43758.5453, r1 = s - Math.floor(s);
  const trunk = new THREE.CylinderGeometry(0.09 * h, 0.16 * h, 0.55 * h, 8);
  trunk.applyMatrix4(new THREE.Matrix4().makeTranslation(x, 0.275 * h, z));
  bTrunk.push(trunk);
  const lobes: [number, number, number, number][] = [
    [0, 0.68 * h, 0, 0.30 * h],
    [-0.16 * h, 0.58 * h, 0.08 * h, 0.22 * h],
    [0.15 * h, 0.60 * h, -0.07 * h, 0.21 * h],
    [0.02 * h, 0.86 * h, 0.01 * h, 0.20 * h],
  ];
  for (const [lx, ly, lz, lr] of lobes) {
    const lobe = new THREE.SphereGeometry(lr, 14, 10);
    lobe.applyMatrix4(new THREE.Matrix4().makeTranslation(x + lx, ly, z + lz));
    bLeaf.push(lobe);
  }
  void r1;
}

/** deterministic hash in [0, 1) */
const hh = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

/** tree trunk positions (x, z, height) — mirrored in check-clearance.py.
 *  Ring around the jungle clearing (0,24) at radius >= 9 m, river/hut banks,
 *  airport corners, hospital + lab corners. Every trunk is >= 5 m from every
 *  camera path and >= 2.5 m from every look-ray (verified 23/23 cameras). */
const TREES: [number, number, number][] = [
  [-11, 24, 10], [-9.5, 18.5, 9], [-5.5, 14.5, 10], [14, 20, 10], [11, 24, 9], // jungle ring, north + east
  [10, 36, 10], [10, 40, 9], [-8, 40, 10], [-12, 38, 9], [14, 34, 10], // jungle ring, south
  [-14, 30, 9], [-16, 20, 10], [16, 30, 9], [18, 40, 10], [-18, 44, 9], // jungle ring, west + stream banks
  [0, 62, 10], [-10, 62, 9], [10, 62, 10], // river south bank
  [-24, 50, 10], [24, 44, 10], [26, 54, 9], [22, 60, 10], // hut surroundings
  [-28, -14, 9], [18, -22, 10], [-30, 8, 9], [24, -8, 9], [-28, -26, 10], // Lima airport corners
  [-70, -55, 9], [-52, -70, 10], [-70, -68, 9], [-48, -52, 9], // hospital corners
  [30, -58, 10], [50, -58, 9], [52, -42, 10], [28, -40, 9], // Panguana lab corners
];

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight; private fill: THREE.DirectionalLight;
  private cabinLamp: THREE.PointLight; // warm lamp inside the cabin (interior has no sky light)
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#b8d0ec", 25, 600);
  private sunDisc: THREE.Sprite; private sunHalo: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private clouds: THREE.Mesh[] = [];
  private stormClouds: THREE.Mesh[] = [];
  private birds: { g: THREE.Group; wl: THREE.Mesh; wr: THREE.Mesh; r: number; y: number; a0: number }[] = [];
  private butterflies: THREE.Group[] = [];
  private rain: THREE.Mesh[] = [];
  private rainBase: [number, number][] = [];
  private bolt: THREE.Group;
  private boltMat: THREE.MeshBasicMaterial;
  private planeGroup: THREE.Group;
  private airportGroup: THREE.Group; // terminal + Christmas tree + stairs + tarmac — S2a only
  private planeChunks: THREE.Group[] = [];
  private cabinGroup: THREE.Group;
  private seatRow: THREE.Group;
  private hutGroup: THREE.Group;
  private hutCanoe: THREE.Group;
  private journeyCanoe: THREE.Group;
  private gasCan: THREE.Group;
  private pourStream: THREE.Mesh;
  private pourMat: THREE.MeshBasicMaterial;
  private hospitalGroup: THREE.Group;
  private labGroup: THREE.Group;
  private bats: THREE.Group[] = [];
  private streamFoam: THREE.Mesh[] = [];
  private riverFoam: THREE.Mesh[] = [];
  private tmpBlack = new THREE.Color(0, 0, 0);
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
    // warm point light inside the cabin (only reaches ~10 m, so the tarmac never sees it)
    this.cabinLamp = new THREE.PointLight("#ffb36b", 8, 10, 1.5);
    this.cabinLamp.position.set(0, 2.4, -30);
    R.add(this.hemi, this.sun, this.sun.target, this.fill, this.fill.target, this.cabinLamp);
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
    // ---- dark storm cloud bank over the flight path (shots 2c/3 only) ----
    for (let i = 0; i < 5; i++) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: cloudTex, color: new THREE.Color("#2a3048"), transparent: true, opacity: 0.96, depthWrite: false, fog: false }));
      const w = 55 + (i % 3) * 15;
      m.position.set(-70 + i * 13, 40 + (i % 3) * 4, -15 + (i % 2) * 25); m.scale.set(w, w / 2.2, 1);
      m.layers.set(NOINK); m.visible = false;
      this.stormClouds.push(m); R.add(m);
    }

    // ---- static world: jungle lawn, tarmac + runway, stream, river, hut clearing ----
    const b = new Batch();
    M.ground = lam("jkGround", () => ({ color: "#4a8f3c" })); // Amazon jungle floor green
    M.tarmac = lam("jkTarmac", () => ({ color: "#8a8a8e" }));
    M.asphalt = lam("jkAsphalt", () => ({ color: "#5a5a60" }));
    M.woodFloor = lam("jkWoodFloor", () => ({ color: "#b08a5e" }));
    M.wood = lam("jkWood", () => ({ color: "#a07a4e" }));
    M.woodDark = lam("jkWoodDark", () => ({ color: "#6e4b33" }));
    M.stone = lam("jkStone", () => ({ color: "#c8b89a" }));
    M.stoneDark = lam("jkStoneDark", () => ({ color: "#9a8a72" }));
    M.roof = lam("jkRoof", () => ({ color: "#4a4a55" }));
    M.palmRoof = lam("jkPalmRoof", () => ({ color: "#4a7a3a" })); // palm-leaf hut roof
    M.glass = lam("jkGlass", () => ({ color: "#b8d0ec" }));
    M.glassWarm = lam("jkGlassWarm", () => ({ color: "#ffd98a" }));
    M.gold = lam("jkGold", () => ({ color: "#e8c33a" }));
    M.paperWhite = lam("jkPaperWhite", () => ({ color: "#f4f1ea" }));
    M.planeWhite = lam("jkPlaneWhite", () => ({ color: "#f4f1ea" })); // LANSA Electra livery white
    M.planeRed = lam("jkPlaneRed", () => ({ color: "#c8352c" })); // livery red stripe
    M.planeBlue = lam("jkPlaneBlue", () => ({ color: "#2f5f8a" })); // livery blue stripe
    M.planeDark = lam("jkPlaneDark", () => ({ color: "#2a2a30" })); // windows + tyres
    M.planeGrey = lam("jkPlaneGrey", () => ({ color: "#8a8a92" })); // engines
    M.seatBlue = lam("jkSeatBlue", () => ({ color: "#2f5f8a" }));
    M.seatDark = lam("jkSeatDark", () => ({ color: "#3a3a40" }));
    M.waterBlue = lam("jkWaterBlue", () => ({ color: "#3f8fbf" })); // the stream
    M.riverBrown = lam("jkRiverBrown", () => ({ color: "#6a6a3a" })); // the wide brown-green river
    M.dirt = lam("jkDirt", () => ({ color: "#8a6a4a" }));
    M.leafGreen = lam("jkLeafGreen", () => ({ color: "#2f7a2e" }));
    M.xmasGreen = lam("jkXmasGreen", () => ({ color: "#2f6b28" }));
    M.xmasRed = lam("jkXmasRed", () => ({ color: "#c8352c" }));
    M.ironDark = lam("jkIronDark", () => ({ color: "#5a3a28" }));
    b.add(quadUp(-95, 95, -125, 75, 60, 60), M.ground); // jungle lawn y=0
    b.add(quadUp(-1, 1, 26, 44, 1, 6, 0.06), M.waterBlue); // the stream she follows, raised 0.06
    b.add(quadUp(-30, 30, 44, 56, 12, 4, 0.06), M.riverBrown); // the wide river, raised 0.06
    b.add(quadUp(8, 20, 44, 56, 3, 3, 0.05), M.dirt); // hut clearing dirt, raised 0.05
    b.add(quadUp(34, 46, -56, -44, 3, 3, 0.05), M.dirt); // lab clearing dirt, raised 0.05
    b.build(R);

    // ---- Lima terminal (house builder) + Christmas tree + boarding stairs ----
    // GATED to S2a only (id 2, f < 520): the terminal is 40 m north of the jungle
    // clearing, and its orange roof + the grey tarmac leaked into the S4a wake-up
    // shot (f2400 still) — Juliane woke in the Amazon, not in front of an airport.
    {
      this.airportGroup = new THREE.Group();
      const tarmacMesh = new THREE.Mesh(quadUp(-22, 22, -12, 12, 8, 8, 0.05), M.tarmac);
      const runwayMesh = new THREE.Mesh(quadUp(-30, 30, -2, 2, 12, 1, 0.08), M.asphalt);
      tarmacMesh.receiveShadow = runwayMesh.receiveShadow = true;
      this.airportGroup.add(tarmacMesh, runwayMesh);
      const pb = new Batch();
      house(pb, TERMINAL[0], TERMINAL[2], 0, 14, 8, 6, 0);
      pb.build(this.airportGroup);
      // boarding stairs at the Electra door (x 2, z 3): 5 steps up to the door sill
      const sb = new Batch();
      for (let i = 0; i < 5; i++) sb.add(boxAt(1.0, 0.14, 0.45, 2, 0.12 + i * 0.24, 3.4 - i * 0.45), M.woodDark);
      sb.add(boxAt(0.08, 0.9, 2.2, 1.45, 0.75, 2.5), M.ironDark); // handrail
      sb.build(this.airportGroup);
      // Christmas tree in front of the terminal (it is Christmas Eve): 3 green tiers
      // + red/gold baubles + a gold star on top + warm lights on the terminal front
      const xb = new Batch();
      const tiers: [number, number, number][] = [[1.15, 1.1, 0.55], [0.9, 1.1, 1.35], [0.6, 1.0, 2.05]];
      for (const [r, h, y] of tiers) {
        const cone = new THREE.ConeGeometry(r, h, 14);
        cone.translate(-6, y + h / 2, -11);
        xb.add(cone, M.xmasGreen);
      }
      const trunk = new THREE.CylinderGeometry(0.09, 0.12, 0.5, 8);
      trunk.translate(-6, 0.25, -11);
      xb.add(trunk, M.woodDark);
      const star = new THREE.SphereGeometry(0.16, 10, 8);
      star.translate(-6, 3.15, -11);
      xb.add(star, M.gold);
      xb.build(this.airportGroup);
      const ob = new Batch();
      const baubles: [number, number, number, THREE.Material][] = [
        [-6.7, 0.9, -10.6, M.xmasRed], [-5.4, 1.0, -10.7, M.gold], [-6.5, 1.7, -10.5, M.gold],
        [-5.5, 1.8, -10.6, M.xmasRed], [-6.3, 2.4, -10.7, M.xmasRed], [-5.7, 2.5, -10.5, M.gold],
      ];
      for (const [bx, by, bz, mat] of baubles) {
        const s = new THREE.SphereGeometry(0.11, 10, 8);
        s.translate(bx, by, bz);
        ob.add(s, mat);
      }
      // warm fairy lights along the terminal front
      for (let i = 0; i < 7; i++) {
        const s = new THREE.SphereGeometry(0.09, 8, 6);
        s.translate(-6 + i * 2, 3.4, -11.9);
        ob.add(s, M.glassWarm);
      }
      ob.build(this.airportGroup);
      this.airportGroup.visible = false;
      R.add(this.airportGroup);
    }

    // ---- the LANSA Lockheed Electra (built at tarmac height; the group lifts it to y 35 in flight) ----
    {
      this.planeGroup = new THREE.Group();
      const pb = new Batch();
      const fus = new THREE.CylinderGeometry(1.1, 1.1, 9, 20);
      fus.rotateZ(Math.PI / 2); fus.translate(0, 1.2, 0);
      pb.add(fus, M.planeWhite);
      const nose = new THREE.ConeGeometry(1.1, 2.2, 20);
      nose.rotateZ(-Math.PI / 2); nose.translate(5.6, 1.2, 0);
      pb.add(nose, M.planeWhite);
      const tail = new THREE.ConeGeometry(1.1, 2.0, 20);
      tail.rotateZ(Math.PI / 2); tail.translate(-5.5, 1.2, 0);
      pb.add(tail, M.planeWhite);
      pb.add(boxAt(1.8, 0.25, 7.5, 0.5, 1.15, 0), M.planeWhite); // main wing
      pb.add(boxAt(1.2, 0.2, 3.2, -4.6, 1.5, 0), M.planeWhite); // tailplane
      pb.add(boxAt(0.25, 2.0, 1.4, -4.8, 2.4, 0), M.planeRed); // vertical tail fin (red)
      for (const ez of [-2.2, 2.2]) { // two engines under the wings
        const eng = new THREE.CylinderGeometry(0.42, 0.42, 2.0, 14);
        eng.rotateZ(Math.PI / 2); eng.translate(0.5, 0.55, ez);
        pb.add(eng, M.planeGrey);
        const prop = new THREE.CylinderGeometry(0.05, 0.05, 0.12, 8);
        prop.rotateZ(Math.PI / 2); prop.translate(1.55, 0.55, ez);
        pb.add(prop, M.planeDark);
      }
      // livery stripes along both fuselage sides + a row of dark windows
      for (const sz of [1.12, -1.12]) {
        pb.add(boxAt(8.6, 0.18, 0.04, 0, 1.55, sz), M.planeRed);
        pb.add(boxAt(8.6, 0.18, 0.04, 0, 1.25, sz), M.planeBlue);
        for (let i = 0; i < 9; i++) pb.add(boxAt(0.28, 0.3, 0.05, -3.6 + i * 0.9, 1.95, sz), M.planeDark);
      }
      // landing gear: 3 legs + round wheels on the tarmac
      for (const [gx, gz] of [[2.5, 0], [-1.5, -0.9], [-1.5, 0.9]] as const) {
        const leg = new THREE.CylinderGeometry(0.06, 0.06, 0.5, 8);
        leg.translate(gx, 0.35, gz);
        pb.add(leg, M.planeDark);
        const wheel = new THREE.SphereGeometry(0.18, 10, 8);
        wheel.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(gx, 0.18, gz), new THREE.Quaternion(), new THREE.Vector3(1, 1, 0.6)));
        pb.add(wheel, M.planeDark);
      }
      pb.build(this.planeGroup);
      R.add(this.planeGroup);
      // ---- the break-up: 3 fuselage chunks that separate + tumble after LIGHTNINGf ----
      const chunkDefs: { len: number; x: number; wing: boolean; tail: boolean; nose: boolean }[] = [
        { len: 3, x: 3, wing: false, tail: false, nose: true },
        { len: 3, x: 0, wing: true, tail: false, nose: false },
        { len: 3, x: -3, wing: false, tail: true, nose: false },
      ];
      for (const cd of chunkDefs) {
        const grp = new THREE.Group();
        const cb = new Batch();
        const seg = new THREE.CylinderGeometry(1.1, 1.1, cd.len, 20);
        seg.rotateZ(Math.PI / 2);
        cb.add(seg, M.planeWhite);
        if (cd.nose) {
          const nc = new THREE.ConeGeometry(1.1, 2.2, 20);
          nc.rotateZ(-Math.PI / 2); nc.translate(cd.len / 2 + 1.1, 0, 0);
          cb.add(nc, M.planeWhite);
        }
        if (cd.tail) {
          const tc = new THREE.ConeGeometry(1.1, 2.0, 20);
          tc.rotateZ(Math.PI / 2); tc.translate(-cd.len / 2 - 1.0, 0, 0);
          cb.add(tc, M.planeWhite);
          cb.add(boxAt(0.25, 2.0, 1.4, -2.2, 1.2, 0), M.planeRed);
        }
        if (cd.wing) cb.add(boxAt(1.8, 0.25, 7.5, 0, 0, 0), M.planeWhite);
        cb.add(boxAt(cd.len - 0.2, 0.18, 0.04, 0, 0.35, 1.12), M.planeRed);
        cb.add(boxAt(cd.len - 0.2, 0.18, 0.04, 0, 0.05, 1.12), M.planeBlue);
        cb.build(grp);
        grp.visible = false;
        this.planeChunks.push(grp);
        R.add(grp);
      }
    }

    // ---- the cabin interior at (0,0,-30): fuselage section, seat rows, warm windows, bins ----
    {
      this.cabinGroup = new THREE.Group();
      const cb = new Batch();
      cb.add(boxAt(6.4, 0.12, 12, 0, 0.06, -30), M.woodFloor); // floor, raised 0.06
      cb.add(boxAt(6.4, 0.1, 12, 0, 2.7, -30), M.wood); // ceiling
      cb.add(boxAt(0.15, 2.7, 12, -3.2, 1.35, -30), M.wood); // port wall
      cb.add(boxAt(0.15, 2.7, 12, 3.2, 1.35, -30), M.wood); // starboard wall
      cb.add(boxAt(6.4, 2.7, 0.15, 0, 1.35, -36), M.woodDark); // back wall
      for (const wz of [-34, -32, -30, -28, -26]) { // warm windows on both walls
        cb.add(boxAt(0.06, 0.7, 0.9, -3.1, 1.8, wz), M.glassWarm);
        cb.add(boxAt(0.06, 0.7, 0.9, 3.1, 1.8, wz), M.glassWarm);
      }
      cb.add(boxAt(0.5, 0.4, 10, -2.7, 2.3, -30), M.woodDark); // overhead bin, port
      cb.add(boxAt(0.5, 0.4, 10, 2.7, 2.3, -30), M.woodDark); // overhead bin, starboard
      // seat rows at z -28.5 / -30 / -31.5, seats at x -2.5 / -0.5 / 0.8 / 2.5 (cast sits there)
      for (const rz of [-28.5, -30, -31.5]) for (const sx of [-2.5, -0.5, 0.8, 2.5]) {
        cb.add(boxAt(0.55, 0.12, 0.5, sx, 0.45, rz), M.seatBlue); // cushion
        cb.add(boxAt(0.55, 0.75, 0.12, sx, 0.85, rz - 0.28), M.seatBlue); // backrest
        cb.add(boxAt(0.3, 0.18, 0.1, sx, 1.3, rz - 0.28), M.seatDark); // headrest
      }
      cb.build(this.cabinGroup);
      this.cabinGroup.visible = false;
      R.add(this.cabinGroup);
    }

    // ---- the seat row (3 seats) Juliane is strapped to — one group, posed per frame ----
    {
      this.seatRow = new THREE.Group();
      const sb = new Batch();
      for (const sx of [-0.65, 0, 0.65]) {
        sb.add(boxAt(0.55, 0.12, 0.5, sx, 0.45, 0), M.seatBlue); // cushion
        sb.add(boxAt(0.55, 0.7, 0.12, sx, 0.85, -0.28), M.seatBlue); // backrest
        sb.add(boxAt(0.3, 0.18, 0.1, sx, 1.28, -0.28), M.seatDark); // headrest
        sb.add(boxAt(0.06, 0.18, 0.4, sx - 0.3, 0.6, 0), M.seatDark); // armrest L
        sb.add(boxAt(0.06, 0.18, 0.4, sx + 0.3, 0.6, 0), M.seatDark); // armrest R
        sb.add(boxAt(0.08, 0.4, 0.08, sx - 0.2, 0.2, 0.18), M.seatDark); // leg
        sb.add(boxAt(0.08, 0.4, 0.08, sx + 0.2, 0.2, 0.18), M.seatDark);
      }
      sb.add(boxAt(2.0, 0.08, 0.1, 0, 0.08, 0.2), M.seatDark); // base bar
      sb.build(this.seatRow);
      this.seatRow.visible = false;
      R.add(this.seatRow);
    }

    // ---- rain streaks (shots 2c/3 only): thin vertical streaks falling around the plane ----
    {
      const rainMat = new THREE.MeshBasicMaterial({ color: "#b8d0ec", transparent: true, opacity: 0.5 });
      const streakGeo = new THREE.BoxGeometry(0.03, 1.4, 0.03);
      let seed = 17;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let i = 0; i < 48; i++) {
        const st = new THREE.Mesh(streakGeo, rainMat);
        const bx = -18 + rnd() * 36, bz = -12 + rnd() * 24;
        this.rainBase.push([bx, bz]);
        st.position.set(bx, 30 + rnd() * 12, bz);
        st.visible = false;
        this.rain.push(st);
        R.add(st);
      }
    }
    // ---- the lightning bolt: a zigzag of beams from the cloud to the wing (-6,36,0) ----
    {
      this.boltMat = new THREE.MeshBasicMaterial({ color: "#fff8c0", transparent: true, opacity: 0 });
      const pts = [V(-6, 44, 0), V(-7.5, 41, 0), V(-5.5, 38.5, 0), V(-6.8, 36, 0), V(-6, 35, 0)];
      const parts: THREE.BufferGeometry[] = [];
      for (let i = 0; i < pts.length - 1; i++) parts.push(beamBetween(pts[i], pts[i + 1], 0.09));
      this.bolt = new THREE.Group();
      const boltMesh = new THREE.Mesh(mergeGeometries(parts)!, this.boltMat);
      boltMesh.layers.set(NOINK);
      this.bolt.add(boltMesh);
      this.bolt.visible = false;
      R.add(this.bolt);
    }

    // ---- the loggers' hut at (14,0,50): wooden walls, palm-leaf pitched roof, door, window ----
    {
      this.hutGroup = new THREE.Group();
      const hb = new Batch();
      hb.add(boxAt(4, 2.4, 3.5, HUT[0], 1.2, HUT[2]), M.wood); // walls
      hb.add(boxAt(1.0, 1.9, 0.08, 14, 0.95, 51.78), M.woodDark); // door, front face
      hb.add(boxAt(0.8, 0.8, 0.06, 11.98, 1.5, 50), M.glassWarm); // window, west wall
      hb.add(boxAt(0.8, 0.8, 0.06, 16.02, 1.5, 50), M.glassWarm); // window, east wall
      for (const [px, pz] of [[12.1, 48.3], [15.9, 48.3], [12.1, 51.7], [15.9, 51.7]] as const) {
        const post = new THREE.CylinderGeometry(0.09, 0.11, 2.6, 8);
        post.translate(px, 1.3, pz);
        hb.add(post, M.woodDark);
      }
      // pitched palm-leaf roof: two quads meeting at a ridge along x at y 3.8
      hb.add(quad(V(11.5, 2.4, 52.4), V(16.5, 2.4, 52.4), V(16.5, 3.8, 50), V(11.5, 3.8, 50)), M.palmRoof);
      hb.add(quad(V(16.5, 2.4, 47.6), V(11.5, 2.4, 47.6), V(11.5, 3.8, 50), V(16.5, 3.8, 50)), M.palmRoof);
      hb.build(this.hutGroup);
      this.hutGroup.visible = false;
      R.add(this.hutGroup);
      // ---- the dugout canoe beside the hut (BOAT) ----
      this.hutCanoe = new THREE.Group();
      const cb2 = new Batch();
      cb2.add(boxAt(2.6, 0.4, 0.8, 0, 0.2, 0), M.woodDark); // hull
      const bow = new THREE.ConeGeometry(0.4, 0.7, 4);
      bow.rotateZ(-Math.PI / 2); bow.rotateY(Math.PI / 4); bow.translate(1.6, 0.2, 0);
      cb2.add(bow, M.woodDark);
      cb2.add(boxAt(0.2, 0.08, 0.7, -0.6, 0.42, 0), M.wood); // seat
      cb2.add(boxAt(0.2, 0.08, 0.7, 0.6, 0.42, 0), M.wood);
      cb2.build(this.hutCanoe);
      this.hutCanoe.position.set(BOAT[0], 0.08, BOAT[2]);
      this.hutCanoe.rotation.y = 0.3;
      this.hutCanoe.visible = false;
      R.add(this.hutCanoe);
      // ---- the journey canoe (same dugout, gliding down the river in S7b) ----
      this.journeyCanoe = new THREE.Group();
      const cb3 = new Batch();
      cb3.add(boxAt(2.6, 0.4, 0.8, 0, 0.2, 0), M.woodDark);
      const bow2 = new THREE.ConeGeometry(0.4, 0.7, 4);
      bow2.rotateZ(-Math.PI / 2); bow2.rotateY(Math.PI / 4); bow2.translate(1.6, 0.2, 0);
      cb3.add(bow2, M.woodDark);
      cb3.add(boxAt(0.2, 0.08, 0.7, -0.6, 0.42, 0), M.wood);
      cb3.add(boxAt(0.2, 0.08, 0.7, 0.6, 0.42, 0), M.wood);
      cb3.build(this.journeyCanoe);
      this.journeyCanoe.position.set(-14, 0.1, 50);
      this.journeyCanoe.visible = false;
      R.add(this.journeyCanoe);
      // ---- the red gasoline can beside the hut + the pour stream onto her arm ----
      this.gasCan = new THREE.Group();
      const gb = new Batch();
      gb.add(boxAt(0.25, 0.35, 0.15, 0, 0.18, 0), M.planeRed);
      const spout = new THREE.CylinderGeometry(0.03, 0.03, 0.25, 8);
      spout.rotateZ(0.7); spout.translate(0.16, 0.38, 0);
      gb.add(spout, M.ironDark);
      gb.build(this.gasCan);
      this.gasCan.position.set(14.8, 0, 50.5);
      this.gasCan.visible = false;
      R.add(this.gasCan);
      this.pourMat = new THREE.MeshBasicMaterial({ color: "#e8c33a", transparent: true, opacity: 0 });
      this.pourStream = new THREE.Mesh(beamBetween(V(14.6, 1.15, 50.3), V(14.1, 0.85, 50.1), 0.02), this.pourMat);
      this.pourStream.visible = false;
      R.add(this.pourStream);
    }

    // ---- the hospital room at (-60,0,-60): white room, bed, window, small table ----
    {
      this.hospitalGroup = new THREE.Group();
      const hb = new Batch();
      hb.add(boxAt(12, 0.1, 12, HOSPITAL[0], 0.06, HOSPITAL[2]), M.paperWhite); // white floor, raised 0.06
      hb.add(boxAt(12, 3, 0.2, HOSPITAL[0], 1.5, -66), M.paperWhite); // back wall
      hb.add(boxAt(0.2, 3, 12, -66, 1.5, HOSPITAL[2]), M.paperWhite); // west wall
      hb.add(boxAt(1.5, 1.2, 0.06, -58, 1.8, -65.9), M.glassWarm); // bright window
      hb.add(boxAt(1.0, 0.4, 2.2, -60, 0.35, -60), M.woodDark); // bed frame
      hb.add(boxAt(0.95, 0.15, 2.1, -60, 0.6, -60), M.paperWhite); // mattress
      hb.add(boxAt(0.8, 0.12, 0.4, -60, 0.7, -60.9), M.paperWhite); // pillow
      hb.add(boxAt(0.95, 0.08, 1.2, -60, 0.68, -59.6), M.planeBlue); // blanket
      hb.add(boxAt(0.6, 0.7, 0.5, -58, 0.35, -62), M.wood); // small bedside table
      const vase = new THREE.CylinderGeometry(0.08, 0.1, 0.25, 10);
      vase.translate(-58, 0.85, -62);
      hb.add(vase, M.glassWarm);
      hb.build(this.hospitalGroup);
      const lamp = new THREE.PointLight("#fff0d6", 6, 9, 1.5);
      lamp.position.set(-60, 2.6, -60);
      this.hospitalGroup.add(lamp);
      this.hospitalGroup.visible = false;
      R.add(this.hospitalGroup);
    }

    // ---- Panguana station / lab at (40,0,-50): wooden building + veranda, lab table, bats, film camera ----
    {
      this.labGroup = new THREE.Group();
      const lb = new Batch();
      house(lb, LAB[0], LAB[2], 0, 10, 8, 5, 2);
      lb.build(this.labGroup);
      const tb = new Batch();
      tb.add(quadUp(35, 45, -47, -42, 3, 2, 0.06), M.woodFloor); // veranda floor, raised 0.06
      tb.add(boxAt(1.6, 0.1, 1.0, 38, 0.85, -46), M.wood); // lab table top
      for (const [lx, lz] of [[-0.7, -0.4], [0.7, -0.4], [-0.7, 0.4], [0.7, 0.4]] as const)
        tb.add(boxAt(0.1, 0.82, 0.1, 38 + lx, 0.42, -46 + lz), M.woodDark);
      tb.add(boxAt(0.35, 0.06, 0.25, 37.6, 0.95, -46.2), M.planeRed); // book 1
      tb.add(boxAt(0.3, 0.06, 0.22, 37.6, 1.01, -46.1), M.planeBlue); // book 2
      const scope = new THREE.CylinderGeometry(0.05, 0.05, 0.3, 8);
      scope.rotateX(0.6); scope.translate(38.5, 1.05, -46);
      tb.add(scope, M.ironDark); // microscope tube
      tb.add(boxAt(0.25, 0.08, 0.2, 38.5, 0.92, -46), M.ironDark); // microscope base
      tb.build(this.labGroup);
      // Herzog's film camera on a tripod (box + lens + 3 legs), near (41.5,0,-48.8)
      const tripod = new THREE.Group();
      const tm = new THREE.MeshLambertMaterial({ color: "#3a3a40" });
      const camBox = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.3, 0.35), twoTone(new THREE.MeshLambertMaterial({ color: "#3a3a40" }), 0.15));
      camBox.position.set(0, 1.35, 0);
      tripod.add(camBox);
      const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.25, 12), twoTone(new THREE.MeshLambertMaterial({ color: "#2a2a30" }), 0.15));
      lens.rotation.x = Math.PI / 2; lens.rotation.y = 0.6;
      lens.position.set(-0.12, 1.35, -0.22);
      tripod.add(lens);
      for (const [lx, lz] of [[0.35, 0.3], [-0.35, 0.3], [0, -0.4]] as const) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.4, 6), tm);
        leg.position.set(lx / 2, 0.65, lz / 2);
        leg.rotation.set(lz * 0.4, 0, -lx * 0.4);
        tripod.add(leg);
      }
      tripod.position.set(42.4, 0, -45.4); // v2: on the veranda beside Herzog (v1 z -48.8 was inside the house, invisible)
      this.labGroup.add(tripod);
      // bats hanging under the eaves: dark flattened bodies + folded wings
      const batMat = twoTone(new THREE.MeshLambertMaterial({ color: "#2a2a30" }), 0.15);
      for (let i = 0; i < 4; i++) {
        const bat = new THREE.Group();
        const body = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), batMat);
        body.scale.set(1, 1.4, 0.6);
        bat.add(body);
        for (const s of [-1, 1]) {
          const wing = new THREE.Mesh(new THREE.PlaneGeometry(0.35, 0.22), new THREE.MeshLambertMaterial({ color: "#2a2a30", side: THREE.DoubleSide }));
          wing.position.set(s * 0.2, -0.05, 0);
          wing.rotation.z = s * 0.5;
          bat.add(wing);
        }
        bat.position.set(37 + i * 1.0, 2.3, -45.9); // v2: row shifted right + tightened (was 38 + i*1.2) — the door hood (x 40.4-42.1, sticks out to z -45.66) hid the right-hand bats, and the leftmost bat sat on the frame edge
        bat.scale.setScalar(1.3); // v2: bigger so the bats still read at the pulled-back camera (~6.5 m)
        this.bats.push(bat);
        this.labGroup.add(bat);
      }
      const labLamp = new THREE.PointLight("#ffb36b", 6, 10, 1.5);
      labLamp.position.set(40, 3, -48);
      this.labGroup.add(labLamp);
      this.labGroup.visible = false;
      R.add(this.labGroup);
    }

    // ---- stream + river foam (small white streaks drifting downstream) ----
    {
      const foamMat = new THREE.MeshLambertMaterial({ color: "#e8f0e8", transparent: true, opacity: 0.85 });
      for (let i = 0; i < 5; i++) {
        const st = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.18), foamMat);
        st.rotation.x = -Math.PI / 2;
        st.position.set(-0.4 + (i % 2) * 0.8, 0.09, 27 + i * 3);
        this.streamFoam.push(st);
        R.add(st);
      }
      for (let i = 0; i < 6; i++) {
        const st = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.35), foamMat);
        st.rotation.x = -Math.PI / 2;
        st.position.set(-25 + i * 10, 0.09, 47 + (i % 3) * 3);
        this.riverFoam.push(st);
        R.add(st);
      }
    }

    // ---- grass: REAL GRASS — thin blades standing from the ground, never cones/pyramids ----
    {
      const pos: number[] = [], col: number[] = [];
      let seed = 7;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const inBuilding = (x: number, z: number) =>
        (x > -9 && x < 9 && z > -23 && z < -9) || // the terminal
        (x > -4 && x < 4 && z > -37 && z < -23) || // the cabin
        (x > -23 && x < 23 && z > -13 && z < 13) || // the tarmac
        (x > -31 && x < 31 && z > 43 && z < 57) || // the river
        (x > -2.5 && x < 2.5 && z > 25 && z < 45) || // the stream
        (x > 7 && x < 21 && z > 43 && z < 57) || // the hut clearing
        (x > -67 && x < -53 && z > -67 && z < -53) || // the hospital
        (x > 33 && x < 47 && z > -57 && z < -43); // the lab clearing
      const greens = ["#2f6b28", "#3f8f3c", "#4a9a3a", "#55a243", "#6fb84e", "#8fb84a"].map((c) => new THREE.Color(c));
      const blade = (x: number, z: number) => {
        const h = 0.35 + rnd() * 0.5, w = 0.035 + rnd() * 0.03;
        const a = rnd() * Math.PI * 2, lean = 0.1 + rnd() * 0.22;
        const lx = Math.cos(a) * lean, lz = Math.sin(a) * lean;
        const px = -Math.sin(a), pz = Math.cos(a);
        const c = greens[Math.floor(rnd() * greens.length)];
        const base = new THREE.Color(c).multiplyScalar(0.72), tip = new THREE.Color(c).multiplyScalar(1.18);
        const v = (vx: number, vy: number, vz: number, cc: THREE.Color) => { pos.push(vx, vy, vz); col.push(cc.r, cc.g, cc.b); };
        v(x - px * w / 2, 0.06, z - pz * w / 2, base);
        v(x + px * w / 2, 0.06, z + pz * w / 2, base);
        v(x + lx, 0.06 + h, z + lz, tip);
      };
      for (let i = 0; i < 300; i++) {
        const x = -90 + rnd() * 180, z = -110 + rnd() * 180;
        if (inBuilding(x, z)) continue;
        const n = 5 + Math.floor(rnd() * 5);
        for (let k = 0; k < n; k++) blade(x + (rnd() - 0.5) * 0.5, z + (rnd() - 0.5) * 0.5);
      }
      // extra dense tufts in a ring around the jungle clearing (the jungle must look DENSE)
      for (let i = 0; i < 120; i++) {
        const a = rnd() * Math.PI * 2, r = 9.5 + rnd() * 5;
        const x = Math.cos(a) * r, z = 24 + Math.sin(a) * r;
        if (inBuilding(x, z)) continue;
        const n = 5 + Math.floor(rnd() * 5);
        for (let k = 0; k < n; k++) blade(x + (rnd() - 0.5) * 0.5, z + (rnd() - 0.5) * 0.5);
      }
      const gg = new THREE.BufferGeometry();
      gg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      gg.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
      gg.computeVertexNormals();
      const grassMat = twoTone(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), 0.15);
      const grass = new THREE.Mesh(gg, grassMat);
      grass.receiveShadow = true;
      R.add(grass);
    }

    // ---- trees: MANY, round sphere canopies — zone corners + far tree line ----
    // Camera safety (Video 17 lesson): every trunk is >= 5 m from every camera path.
    {
      const trunks: THREE.BufferGeometry[] = [], leaves: THREE.BufferGeometry[] = [];
      TREES.forEach(([x, z, h], i) => addTree(trunks, leaves, x, z, h, i * 2.3 + 4));
      for (let i = 0; i < 10; i++) { // far tree line
        const a = (i / 10) * Math.PI * 2;
        addTree(trunks, leaves, Math.cos(a) * 130, -20 + Math.sin(a) * 130, 11 + (i % 3) * 2, i * 3.3 + 5);
      }
      const trunkMat = twoTone(new THREE.MeshLambertMaterial({ color: "#8f5d3b" }), 0.15);
      const leafMat = twoTone(new THREE.MeshLambertMaterial({ color: "#2f6b28" }), 0.15);
      const tm = new THREE.Mesh(mergeGeometries(trunks)!, trunkMat);
      const lm = new THREE.Mesh(mergeGeometries(leaves)!, leafMat);
      tm.castShadow = lm.castShadow = true; tm.receiveShadow = lm.receiveShadow = true;
      R.add(tm, lm);
    }

    // ---- rocks: grey flattened boulders in the jungle ring + along the stream/river, raised 0.06 ----
    {
      const parts: THREE.BufferGeometry[] = [];
      let seed = 41;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let i = 0; i < 14; i++) {
        const a = rnd() * Math.PI * 2, r = 9.5 + rnd() * 4;
        const x = Math.cos(a) * r, z = 24 + Math.sin(a) * r;
        const s = new THREE.SphereGeometry(0.35 + rnd() * 0.4, 10, 8);
        s.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.06, z), new THREE.Quaternion(), new THREE.Vector3(1, 0.55, 1)));
        parts.push(s);
      }
      for (let i = 0; i < 8; i++) {
        const x = -28 + rnd() * 56, z = 43 + rnd() * 14;
        if (Math.abs(x) < 3 && z < 46) continue; // keep the canoe path clear
        const s = new THREE.SphereGeometry(0.3 + rnd() * 0.3, 10, 8);
        s.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.06, z), new THREE.Quaternion(), new THREE.Vector3(1, 0.55, 1)));
        parts.push(s);
      }
      const rockMat = twoTone(new THREE.MeshLambertMaterial({ color: "#9a9a96" }), 0.15);
      const rocks = new THREE.Mesh(mergeGeometries(parts)!, rockMat);
      rocks.castShadow = rocks.receiveShadow = true;
      R.add(rocks);
    }

    // ---- flowers in the jungle clearing (heads ON STEMS) ----
    {
      const parts: [THREE.BufferGeometry[], string][] = [[[], "#c8352c"], [[], "#e8c33a"], [[], "#7b5ac9"]];
      const stems: THREE.BufferGeometry[] = [];
      let seed = 91;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let i = 0; i < 36; i++) {
        const a = rnd() * Math.PI * 2, r = 9.5 + rnd() * 5;
        const x = Math.cos(a) * r, z = 24 + Math.sin(a) * r;
        const h = 0.35 + rnd() * 0.15;
        const head = new THREE.SphereGeometry(0.09, 8, 6);
        head.applyMatrix4(new THREE.Matrix4().makeTranslation(x, 0.06 + h, z));
        parts[Math.floor(rnd() * 3)][0].push(head);
        const stem = new THREE.BoxGeometry(0.03, h, 0.03);
        stem.applyMatrix4(new THREE.Matrix4().makeTranslation(x, 0.06 + h / 2, z));
        stems.push(stem);
      }
      parts.forEach(([list, col]) => {
        if (!list.length) return;
        const m = new THREE.Mesh(mergeGeometries(list)!, twoTone(new THREE.MeshLambertMaterial({ color: col }), 0.15));
        R.add(m);
      });
      const sm = new THREE.Mesh(mergeGeometries(stems)!, twoTone(new THREE.MeshLambertMaterial({ color: "#2f6b28" }), 0.15));
      R.add(sm);
    }

    // ---- butterflies: 3 small colourful wings fluttering over the jungle floor (day shots) ----
    {
      const cols = ["#e8a33a", "#7b5ac9", "#c8352c"];
      for (let i = 0; i < 3; i++) {
        const g = new THREE.Group();
        const mat = new THREE.MeshBasicMaterial({ color: cols[i], side: THREE.DoubleSide });
        for (const s of [-1, 1]) {
          const wing = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.09), mat);
          wing.position.set(s * 0.06, 0, 0);
          wing.rotation.z = s * 0.4;
          g.add(wing);
        }
        g.position.set(i - 1, 1.5, 28 + i * 2);
        this.butterflies.push(g);
        R.add(g);
      }
    }

    // ---- small birds circling over the jungle in the day sky (hidden at night / in the storm) ----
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
        this.birds.push({ g, wl, wr, r: 16 + i * 4, y: 10 + i * 1.5, a0: i * 1.26 });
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
    const cloudDim = s.light === "night" ? 0.35 : 0.95;
    for (let i = 0; i < this.clouds.length; i++) {
      const m2 = this.clouds[i];
      m2.lookAt(cam.position.x, m2.position.y, cam.position.z);
      m2.visible = true;
      (m2.material as THREE.MeshBasicMaterial).opacity = cloudDim;
    }
    // ---- "Then everything went black" (S3c, f 2297 -> BLACKf=2322): the frame must go
    // TRULY black — lights dim AND the sky uniforms lerp to black, so no dark-blue
    // sky survives at BLACKf. ----
    const bu = id === 3 ? blackU(f) : 0;
    if (bu > 0) {
      for (let i = 0; i < 5; i++) (su["c" + i].value as THREE.Color).lerp(this.tmpBlack, bu);
      this.fog.color.lerp(this.tmpBlack, bu);
      this.hemi.intensity *= (1 - bu * 0.97);
      this.sun.intensity *= (1 - bu);
      // QA fix (Long 3, f2322 — v2): the twoTone shader (shade.ts) does NOT
      // use light intensity at all — it colours from the TONE uniforms
      // (uLitCol/uShadeCol/uShadeLift/uBounce) and sets indirectDiffuse to
      // zero, so dimming hemi/sun left the jungle floor visibly green.
      // The blackout must scale the TONE uniforms (and the character tint)
      // to black. All of them are re-set from LIGHTS/LOOK every frame
      // above, so this multiply does not accumulate across frames.
      // (v1 only scaled uShadeLift — the lift values are tiny, so the frame
      // came back unchanged; the shade colour is the real light source.)
      const k = 1 - bu;
      TONE.uLitCol.value.multiplyScalar(k);
      TONE.uShadeCol.value.multiplyScalar(k);
      TONE.uShadeLift.value.multiplyScalar(k);
      TONE.uBounce.value.multiplyScalar(k);
      CHAR.uCharTint.value.multiplyScalar(k);
      for (const m2 of this.clouds) (m2.material as THREE.MeshBasicMaterial).opacity *= (1 - bu);
      for (const m2 of this.stormClouds) (m2.material as THREE.MeshBasicMaterial).opacity = 0.96 * (1 - bu);
    }
    // ---- lightning: flash the lights + show the bolt at the wing ----
    const lu = lightningU(f);
    if (lu > 0) {
      this.hemi.intensity += 3 * lu;
      this.sun.intensity += 6 * lu;
    }
    this.bolt.visible = lu > 0.05;
    if (this.bolt.visible) this.boltMat.opacity = lu;
    // ---- dark storm cloud bank: only while flying into / inside the storm ----
    const stormOn = (id === 2 && f >= 1080) || id === 3;
    for (const m2 of this.stormClouds) {
      m2.visible = stormOn && bu < 1;
      if (!m2.visible) continue;
      m2.lookAt(cam.position.x, m2.position.y, cam.position.z);
    }
    // ---- rain: only in the storm flight (S2c) and the break-up (S3a/S3b, before the black) ----
    const rainOn = (id === 2 && f >= 1080) || (id === 3 && f < 2297);
    this.rain.forEach((st, i) => {
      st.visible = rainOn;
      if (!rainOn) return;
      const [bx, bz] = this.rainBase[i];
      st.position.set(bx, 30 + ((i * 1.37 + f * 0.35) % 12), bz);
    });
    // ---- the Electra: on the tarmac (S2a) -> flying at y 35 (S2c/S3a, before the strike) ----
    // the airport set (terminal + tarmac) is visible in S2a only — never in the jungle
    this.airportGroup.visible = id === 2 && f < 520;
    const flying = (id === 2 && f >= 1080) || (id === 3 && f < LIGHTNING);
    const onTarmac = id === 2 && f < 520;
    this.planeGroup.visible = onTarmac || flying;
    if (this.planeGroup.visible) {
      if (onTarmac) {
        this.planeGroup.position.set(PLANE[0], 0, PLANE[2]);
        this.planeGroup.rotation.set(0, 0, 0);
      } else {
        this.planeGroup.position.set(PLANE[0], 33.8, PLANE[2]); // centre y 1.2 -> 35
        // turbulence in the storm: a gentle rock (S3a), calm before it (S2c)
        this.planeGroup.rotation.set(id === 3 ? Math.sin(f * 0.12) * 0.05 : 0, 0, id === 3 ? Math.sin(f * 0.15) * 0.08 : 0.04);
      }
    }
    // ---- the break-up: 3 fuselage chunks separate + tumble after LIGHTNINGf ----
    const fu = fallU(f);
    const breaking = id === 3 && f >= LIGHTNING && f < 2297;
    this.planeChunks.forEach((grp, i) => {
      grp.visible = breaking;
      if (!breaking) return;
      const baseX = [3, 0, -3][i];
      grp.position.set(baseX + (i - 1) * 6 * fu, 35 - 30 * fu - i * 2 * fu, (i - 1) * 3 * fu);
      grp.rotation.set(i * 0.8 * fu, (i - 1) * 0.4 * fu, (i - 1) * 1.5 * fu);
    });
    // ---- the cabin interior: S2b only (the exterior cameras must never see it) ----
    this.cabinGroup.visible = id === 2 && f >= 520 && f < 1080;
    this.cabinLamp.visible = this.cabinGroup.visible;
    // ---- the seat row: hook fall (S1) -> storm fall (S3b) -> resting on the forest
    // floor beside her (S4/S5) -> spinning like a maple seed above the canopy (S6a) ----
    const seatOn = id === 1 || (id === 3 && f >= LIGHTNING && f < 2297) || id === 4 || id === 5 || (id === 6 && f < 4600);
    this.seatRow.visible = seatOn;
    if (seatOn) {
      if (id === 1) {
        this.seatRow.position.set(0, seatY(f), 0);
        this.seatRow.rotation.set(0, 0, 0.06);
      } else if (id === 3) {
        this.seatRow.position.set(0, seatY(f), 0);
        this.seatRow.rotation.set(fu * 0.3, 0, fu * 0.5); // tumbles as it falls
      } else if (id === 6) {
        this.seatRow.position.set(0, 26, 12); // the maple-seed replay, above the canopy
        this.seatRow.rotation.set(0.15, spinU(f), 0.15);
      } else {
        this.seatRow.position.set(1.5, 0, 24); // resting on the forest floor beside her
        this.seatRow.rotation.set(0, 0.4, 0);
      }
    }
    // ---- the loggers' hut + dugout + gasoline can: from the ninth day (S6c) on ----
    const hutOn = (id === 6 && f >= NINTH) || (id === 7 && f < SURVIVOR);
    this.hutGroup.visible = hutOn;
    this.hutCanoe.visible = hutOn;
    this.gasCan.visible = id === 6 && f >= NINTH && f < CONSEQ;
    // ---- the gasoline pour: a thin stream from the can onto her arm at POURf ----
    const pu = pourU(f);
    const pouring = id === 6 && f >= POUR && f < POUR + 90;
    this.pourStream.visible = pouring;
    if (pouring) this.pourMat.opacity = pu * (1 - smooth((f - POUR - 60) / 30));
    // ---- the canoe journey: the dugout glides down the river in S7b ----
    const canoeOn = id === 7 && f >= CANOE && f < SURVIVOR;
    this.journeyCanoe.visible = canoeOn;
    if (canoeOn) {
      const cx = -14 + 28 * canoeU(f);
      this.journeyCanoe.position.set(cx, 0.1, 50);
      this.journeyCanoe.rotation.y = 0;
    }
    // ---- the hospital room: S7c only ("the only survivor of the ninety-two") ----
    this.hospitalGroup.visible = id === 7 && f >= SURVIVOR;
    // ---- the Panguana lab: S8a/S8b only (the walk-out S8c is back in the jungle) ----
    this.labGroup.visible = id === 8 && f < FELL;
    // ---- stream + river foam drift downstream (jungle + river shots only) ----
    const jungleDay = id >= 4 && id <= 7;
    this.streamFoam.forEach((st, i) => {
      st.visible = jungleDay;
      if (!st.visible) return;
      st.position.z = 26 + ((f * 0.02 + i * 3) % 18);
    });
    this.riverFoam.forEach((st, i) => {
      st.visible = id === 6 || id === 7;
      if (!st.visible) return;
      st.position.x = -30 + ((f * 0.05 + i * 10) % 60);
    });
    // ---- butterflies flutter over the jungle floor (day jungle shots) ----
    const bfOn = id === 4 || id === 5 || id === 6;
    this.butterflies.forEach((bf, i) => {
      bf.visible = bfOn;
      if (!bfOn) return;
      const a = f * 0.01 + i * 2.1;
      bf.position.set(Math.cos(a) * 2.5, 1.4 + Math.sin(f * 0.05 + i) * 0.3, 29 + i * 2 + Math.sin(a * 0.7) * 1.5);
      bf.rotation.y = a;
    });
    // ---- small birds circle over the jungle in the day sky only ----
    const daySky = s.light !== "night" && id >= 4 && id <= 6;
    this.birds.forEach((bd, i) => {
      bd.g.visible = daySky;
      if (!daySky) return;
      const a = bd.a0 + f * 0.0016;
      bd.g.position.set(Math.cos(a) * bd.r, bd.y, 24 + Math.sin(a) * bd.r);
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
    void tau; void smooth; void clamp01; void D0; void PLANE; void TERMINAL; void CABIN;
    void JUNGLE; void STREAM; void RIVER; void HUT; void BOAT; void HOSPITAL; void LAB;
    void MAPLE; void SETTING; void BLACK;
    return focus;
  }
}
