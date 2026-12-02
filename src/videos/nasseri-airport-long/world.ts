// Nasseri — EASY-RENDER version (NasseriAirportLong, 1920x1080, 30 fps, 7052 frames).
// Charles de Gaulle Airport: Terminal 1 departure lounge (polished floor, glass wall
// with the tarmac + planes outside, shops + departure board on the back wall, rows of
// red benches, trolleys + suitcases + letters by his bench, passport desks, check-in
// counters, sorting conveyor), the shelter room (bed, table, window, plane far away),
// Terminal 2 in 2022 (modern terminal, glass wall, a plane taking off, glass towers).
// MANY travellers (cast), round plants in pots, clouds. No DOF, no bloom, MSAA 0,
// shadow map 1024.
// Anti-flicker: floors / props sit 0.05-0.1 m above the ground plane, never coplanar;
// the briefcase / papers / bench / letters animate over 12-300 f (no pop-in anywhere).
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
import { FPS, D0, SHOTS, BENCH_HOME, PASSPORT, MCD, BOARD, CONVEYOR, SHELTER, SHELTER_BED,
  TERMINAL2, BENCH2022,
  camAt, V3, smooth, clamp01, ShotDef,
  briefcaseU, papersU, benchU, lettersU, planeU, nasseriWalkAt, thiefRunAt,
  DOOR, BRIEFCASE, STOLEN, LONDON, ARRIVED, BENCH, MCDONALDS, DIARY, ALFRED, LETTERS,
  FOSSILISED, PAPERS, BELGIUM, REFUSED, LUCKILY, UNLUCKILY, LETTER, HOLLYWOOD, TERMINAL,
  HOSPITAL, BENCH2, RETURNED, DIED, AIRPORT } from "./story";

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

/** one red airport bench: seat + backrest + 2 legs, facing +z (backrest on the -z side).
 *  Added to the given batch at (x, z); his bench is built as a separate Group instead. */
function addBench(b: Batch, M: Mats, x: number, z: number) {
  b.add(boxAt(2.4, 0.12, 0.6, x, 0.45, z), M.redBench); // seat
  b.add(boxAt(2.4, 0.55, 0.1, x, 0.75, z - 0.35), M.redBench); // backrest (behind the sitter)
  b.add(boxAt(0.12, 0.45, 0.5, x - 1, 0.22, z), M.benchMetal); // legs
  b.add(boxAt(0.12, 0.45, 0.5, x + 1, 0.22, z), M.benchMetal);
}

/** one luggage trolley: frame + basket + handle + 2 wheels, merged into the batch */
function addTrolley(b: Batch, M: Mats, x: number, z: number, ry: number) {
  const g = (w: number, h: number, d: number, lx: number, ly: number, lz: number, rx = 0, rz = 0) => {
    const geo = new THREE.BoxGeometry(w, h, d);
    const m = new THREE.Matrix4().compose(new THREE.Vector3(lx, ly, lz),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1));
    geo.applyMatrix4(m);
    return geo;
  };
  b.add(g(0.06, 0.9, 0.06, x - 0.3, 0.45, z - 0.2), M.trolley);
  b.add(g(0.06, 0.9, 0.06, x + 0.3, 0.45, z - 0.2), M.trolley);
  b.add(g(0.66, 0.06, 0.06, x, 0.9, z - 0.2), M.trolley);
  b.add(g(0.6, 0.35, 0.4, x, 0.35, z), M.trolley);
  b.add(g(0.06, 0.5, 0.06, x - 0.3, 0.6, z + 0.25), M.trolley);
  b.add(g(0.06, 0.5, 0.06, x + 0.3, 0.6, z + 0.25), M.trolley);
  b.add(g(0.66, 0.06, 0.06, x, 0.85, z + 0.25), M.trolley);
  for (const [wx, wz] of [[x - 0.28, z + 0.2], [x + 0.28, z + 0.2]] as const) {
    const wheel = new THREE.CylinderGeometry(0.09, 0.09, 0.05, 10);
    wheel.rotateX(Math.PI / 2);
    wheel.applyMatrix4(new THREE.Matrix4().makeTranslation(wx, 0.09, wz));
    b.add(wheel, M.benchMetal);
  }
}

/** one suitcase: rounded box + handle */
function addSuitcase(b: Batch, M: Mats, mat: THREE.Material, x: number, z: number, w: number, h: number, ry: number) {
  const g = new THREE.BoxGeometry(w, h, 0.22);
  g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, h / 2 + 0.05, z),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new THREE.Vector3(1, 1, 1)));
  b.add(g, mat);
  const handle = new THREE.BoxGeometry(0.2, 0.05, 0.06);
  handle.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, h + 0.08, z),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new THREE.Vector3(1, 1, 1)));
  b.add(handle, M.benchMetal);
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

/** one cartoon plane: white fuselage + blue stripe + red tail, facing +x. Returns a Group. */
function makePlane(M: Mats) {
  const grp = new THREE.Group();
  const add = (geo: THREE.BufferGeometry, mat: THREE.Material) => {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = true;
    grp.add(m);
    return m;
  };
  const fus = new THREE.CylinderGeometry(1.2, 1.2, 16, 20);
  fus.rotateZ(Math.PI / 2);
  add(fus, M.planeWhite);
  const nose = new THREE.SphereGeometry(1.2, 16, 12);
  nose.scale(1.6, 1, 1);
  nose.translate(8, 0, 0);
  add(nose, M.planeWhite);
  const tailCone = new THREE.ConeGeometry(1.2, 3, 16);
  tailCone.rotateZ(Math.PI / 2);
  tailCone.translate(-9.5, 0, 0);
  add(tailCone, M.planeWhite);
  add(boxAt(3.5, 0.15, 9, 0, -0.2, 0), M.planeWhite); // wings
  add(boxAt(0.2, 3, 2.5, -8.5, 1.5, 0), M.planeTail); // tail fin
  add(boxAt(1.5, 0.12, 4, -8.5, 0.3, 0), M.planeWhite); // stabilisers
  for (const ez of [-2.2, 2.2]) {
    const eng = new THREE.CylinderGeometry(0.45, 0.45, 2.5, 12);
    eng.rotateZ(Math.PI / 2);
    eng.translate(0.5, -1.0, ez);
    add(eng, M.planeBlue);
  }
  add(boxAt(16.2, 0.3, 0.06, 0, 0.3, 1.21), M.planeBlue); // blue stripe (+z side)
  add(boxAt(16.2, 0.3, 0.06, 0, 0.3, -1.21), M.planeBlue);
  add(boxAt(15, 0.25, 0.06, 0, 0.7, 1.21), M.planeDark); // windows (+z side)
  add(boxAt(15, 0.25, 0.06, 0, 0.7, -1.21), M.planeDark);
  return grp;
}

/** deterministic hash in [0, 1) */
const hh = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

/** pillar positions (x, z) — mirrored in check-clearance.py */
const PILLARS: [number, number][] = [
  [20, 8], [20, -8], [-20, 8], [-20, -8], // Terminal 1 hall corners
  [20, -92], [20, -108], [-20, -92], [-20, -108], // Terminal 2 hall corners
];

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight; private fill: THREE.DirectionalLight;
  private terminalLamp: THREE.PointLight; // warm lamp over his bench (the interior has no sky light)
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#b8d0ec", 25, 600);
  private sunDisc: THREE.Sprite; private sunHalo: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private clouds: THREE.Mesh[] = [];
  private birds: { g: THREE.Group; wl: THREE.Mesh; wr: THREE.Mesh; r: number; y: number; a0: number }[] = [];
  private planes: THREE.Group[] = [];
  private planeTakeoff: THREE.Group;
  private towerGroup: THREE.Group; // modern glass towers — visible ONLY in the callback (shot 8)
  private benchHome: THREE.Group; // HIS red bench — dismantled + carried away at BENCH2f
  private briefcase: THREE.Group;
  private papers: THREE.Mesh;
  private cheque: THREE.Group;
  private letters: THREE.Group;
  private magazine: THREE.Mesh; private diary: THREE.Mesh;
  private tray: THREE.Group;
  private envelopes: THREE.Mesh[] = [];
  private flowers: THREE.Group;
  private stretcher: THREE.Group;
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
    // warm point light over his bench (the interior has no sky light).
    // Always on: it only reaches ~10 m, so the tarmac (40 m away) never sees it.
    this.terminalLamp = new THREE.PointLight("#ffb36b", 8, 10, 1.5);
    this.terminalLamp.position.set(0, 3.2, 2);
    R.add(this.hemi, this.sun, this.sun.target, this.fill, this.fill.target, this.terminalLamp);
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

    // ---- static world: apron, terminal floors, tarmac, walls, glass, shops ----
    const b = new Batch();
    M.apron = lam("naApron", () => ({ color: "#9a9a98" }));
    M.floorTile = lam("naFloorTile", () => ({ color: "#cfc8bc" }));
    M.tarmac = lam("naTarmac", () => ({ color: "#4a4a50" }));
    M.wallCream = lam("naWallCream", () => ({ color: "#e8e0d0" }));
    M.wallGlass = lam("naWallGlass", () => ({ color: "#b8d0ec", transparent: true, opacity: 0.28 }));
    M.frameDark = lam("naFrameDark", () => ({ color: "#3a3a40" }));
    M.redBench = lam("naRedBench", () => ({ color: "#c22a2a" }));
    M.benchMetal = lam("naBenchMetal", () => ({ color: "#5a5a60" }));
    M.mcdRed = lam("naMcdRed", () => ({ color: "#d81e05" }));
    M.mcdYellow = lam("naMcdYellow", () => ({ color: "#ffc72c" }));
    M.boardDark = lam("naBoardDark", () => ({ color: "#1a2332" }));
    M.boardRowY = lam("naBoardRowY", () => ({ color: "#e8c33a" }));
    M.boardRowB = lam("naBoardRowB", () => ({ color: "#7ab8d8" }));
    M.boardRowW = lam("naBoardRowW", () => ({ color: "#f4f1ea" }));
    M.boardRowG = lam("naBoardRowG", () => ({ color: "#5da244" }));
    M.planeWhite = lam("naPlaneWhite", () => ({ color: "#f0f0f0" }));
    M.planeBlue = lam("naPlaneBlue", () => ({ color: "#2a5a9a" }));
    M.planeTail = lam("naPlaneTail", () => ({ color: "#c22a2a" }));
    M.planeDark = lam("naPlaneDark", () => ({ color: "#2a2a30" }));
    M.suitBrown = lam("naSuitBrown", () => ({ color: "#6e4b33" }));
    M.suitNavy = lam("naSuitNavy", () => ({ color: "#2a3a5a" }));
    M.suitRed = lam("naSuitRed", () => ({ color: "#a03030" }));
    M.trolley = lam("naTrolley", () => ({ color: "#8a8a92" }));
    M.plantGreen = lam("naPlantGreen", () => ({ color: "#4a9142" }));
    M.potBrown = lam("naPotBrown", () => ({ color: "#8a5a3c" }));
    M.wood = lam("naWood", () => ({ color: "#a07a4e" }));
    M.woodDark = lam("naWoodDark", () => ({ color: "#6e4b33" }));
    M.stone = lam("naStone", () => ({ color: "#c8b89a" }));
    M.paperWhite = lam("naPaperWhite", () => ({ color: "#f4f1ea" }));
    M.gold = lam("naGold", () => ({ color: "#e8c33a" }));
    M.modernGlass = lam("naModernGlass", () => ({ color: "#7ab8d8" }));
    M.modernStone = lam("naModernStone", () => ({ color: "#b8bcc0" }));
    M.bedBlue = lam("naBedBlue", () => ({ color: "#3a5a8a" }));
    M.blanketRed = lam("naBlanketRed", () => ({ color: "#a03030" }));
    M.beltDark = lam("naBeltDark", () => ({ color: "#6b7c8c" })); // steel blue-grey — was #2a2a30, read as a black table and made a huge black wedge in S3a
    M.glassWarm = lam("naGlassWarm", () => ({ color: "#ffd98a" }));
    b.add(quadUp(-95, 95, -140, 60, 60, 60), M.apron); // airport apron y=0
    b.add(quadUp(-30, 30, -16, 16, 12, 6, 0.05), M.floorTile); // Terminal 1 floor, raised 0.05
    b.add(quadUp(-30, 30, 16, 55, 12, 8, 0.02), M.tarmac); // tarmac outside the Terminal 1 glass
    b.add(quadUp(-30, 30, -116, -84, 12, 6, 0.05), M.floorTile); // Terminal 2 floor, raised 0.05
    b.add(quadUp(-30, 30, -140, -116, 12, 5, 0.02), M.tarmac); // tarmac outside the Terminal 2 glass
    b.add(quadUp(-68, -52, -62, -48, 4, 3, 0.05), M.wood); // shelter floor, raised 0.05
    // ---- Terminal 1 walls: back wall (shops) + side walls + glass wall (frames + transparent panels) ----
    b.add(boxAt(60, 10, 0.5, 0, 5, -16), M.wallCream); // back wall
    b.add(boxAt(0.5, 10, 32, -30, 5, 0), M.wallCream); // west wall
    b.add(boxAt(0.5, 10, 32, 30, 5, 0), M.wallCream); // east wall
    b.add(boxAt(60, 7.6, 0.15, 0, 3.9, 16), M.wallGlass); // glass wall (transparent: planes show through)
    b.add(boxAt(60, 2, 0.5, 0, 9, 16), M.wallCream); // band above the glass
    for (let x = -28; x <= 28; x += 4) b.add(boxAt(0.3, 8, 0.3, x, 4, 16), M.frameDark); // mullions
    b.add(boxAt(60, 0.4, 0.4, 0, 8, 16), M.frameDark); // top rail
    // ---- Terminal 2 walls: glass wall at z=-116 + back wall at z=-84 ----
    b.add(boxAt(60, 7.6, 0.15, 0, 3.9, -116), M.wallGlass);
    b.add(boxAt(60, 2, 0.5, 0, 9, -116), M.wallCream);
    for (let x = -28; x <= 28; x += 4) b.add(boxAt(0.3, 8, 0.3, x, 4, -116), M.frameDark);
    b.add(boxAt(60, 0.4, 0.4, 0, 8, -116), M.frameDark);
    b.add(boxAt(60, 10, 0.5, 0, 5, -84), M.wallCream); // Terminal 2 back wall
    b.add(boxAt(0.5, 10, 32, -30, 5, -100), M.wallCream); // Terminal 2 west wall
    b.add(boxAt(0.5, 10, 32, 30, 5, -100), M.wallCream); // Terminal 2 east wall
    // ---- pillars (round, high-segment cylinders) at the hall corners ----
    for (const [px, pz] of PILLARS) {
      const pil = new THREE.CylinderGeometry(0.5, 0.55, 10, 16);
      pil.translate(px, 5, pz);
      b.add(pil, M.stone);
    }
    // ---- hanging ceiling light bars (thin, warm) ----
    for (const [lx, lz] of [[-20, -8], [-12, 4], [-4, -8], [4, 4], [12, -8], [20, 4], [-20, -92], [0, -108], [20, -92]] as const) {
      b.add(boxAt(3, 0.08, 0.5, lx, 9, lz), M.glassWarm);
    }
    b.build(R);

    // ---- departure boards (dark board + coloured flight rows, no readable text) ----
    {
      const db = new Batch();
      const board = (bx: number, bz: number) => {
        db.add(boxAt(8, 3, 0.2, bx, 6.5, bz), M.boardDark);
        const rows = [M.boardRowY, M.boardRowB, M.boardRowW, M.boardRowG, M.boardRowW];
        rows.forEach((rm, i) => db.add(boxAt(7.5, 0.35, 0.06, bx, 7.5 - i * 0.5, bz + 0.12), rm));
      };
      board(0, -15.5); // Terminal 1 board on the back wall
      board(0, -84.5); // Terminal 2 board on the back wall
      db.build(R);
    }

    // ---- shops on the Terminal 1 back wall: McDonald's + bookshop ----
    {
      const sh = new Batch();
      // McDonald's counter (red) + yellow top + menu board + yellow sign band on the wall
      sh.add(boxAt(6, 1.1, 1.2, MCD[0], 0.55, MCD[2]), M.mcdRed);
      sh.add(boxAt(6.2, 0.1, 1.4, MCD[0], 1.15, MCD[2]), M.mcdYellow);
      sh.add(boxAt(5, 1.5, 0.15, MCD[0], 3.2, -15.7), M.boardDark); // menu board
      sh.add(boxAt(6, 0.8, 0.15, MCD[0], 4.6, -15.7), M.mcdYellow); // sign band
      // bookshop: shelves + coloured book rows
      sh.add(boxAt(6, 2.4, 0.8, 12, 1.2, -14.5), M.wood);
      for (let r = 0; r < 3; r++) {
        sh.add(boxAt(5.6, 0.4, 0.1, 12, 0.6 + r * 0.8, -14.0), r === 0 ? M.suitRed : r === 1 ? M.planeBlue : M.boardRowG);
      }
      // check-in counters (long stone counter on the west side)
      sh.add(boxAt(8, 1.1, 1, -24, 0.55, -12), M.stone);
      sh.add(boxAt(8.2, 0.08, 1.2, -24, 1.15, -12), M.wallCream);
      // passport desks (3 desks + barrier rails)
      for (const dx of [22, 24, 26]) {
        sh.add(boxAt(1.2, 1.1, 0.6, dx, 0.55, PASSPORT[2]), M.woodDark);
        sh.add(boxAt(1.3, 0.08, 0.7, dx, 1.15, PASSPORT[2]), M.stone);
      }
      sh.add(boxAt(0.08, 1, 4, 21, 0.5, -10), M.benchMetal);
      sh.add(boxAt(0.08, 1, 4, 27, 0.5, -10), M.benchMetal);
      // sorting conveyor (explanation): dark belt + legs
      sh.add(boxAt(6, 0.3, 1.2, CONVEYOR[0], 0.75, CONVEYOR[2]), M.beltDark);
      for (const [lx, lz] of [[-2.8, 5.5], [2.8, 5.5], [-2.8, 6.5], [2.8, 6.5]] as const) {
        sh.add(boxAt(0.12, 0.75, 0.12, lx, 0.37, lz), M.benchMetal);
      }
      sh.build(R);
    }

    // ---- benches (rows, red) + trolleys + suitcases + plants ----
    {
      const bb = new Batch();
      for (const [bx, bz] of [[-8, 4], [8, 4], [-8, -6], [8, -6], [0, -8], [-16, 0], [16, 0], [-16, -10], [16, -10], [-16, 10], [16, 10], [-24, 4], [24, 4]] as const) addBench(bb, M, bx, bz); // dense hall — was only 7 benches, S6a high angle looked empty
      for (const [bx, bz] of [[-8, -94], [8, -94], [0, -104], [-16, -100], [16, -100]] as const) addBench(bb, M, bx, bz); // Terminal 2 benches
      addBench(bb, M, BENCH2022[0], BENCH2022[2]); // his 2022 bench (static; he sits on it in S8)
      addTrolley(bb, M, -1.5, 1, 0.3);
      addTrolley(bb, M, 1.8, 0.5, -0.4);
      addTrolley(bb, M, -2.5, 3, 0.2);
      addTrolley(bb, M, -12, 6, 0.1);
      addTrolley(bb, M, 12, -4, -0.3);
      addTrolley(bb, M, -4, -98, 0.2);
      addTrolley(bb, M, 6, -100, -0.2);
      addSuitcase(bb, M, M.suitBrown, 1.5, 3.5, 0.6, 0.45, 0.2);
      addSuitcase(bb, M, M.suitNavy, -1, 4, 0.6, 0.45, -0.3);
      addSuitcase(bb, M, M.suitRed, 2.2, 3.2, 0.55, 0.4, 0.5);
      addSuitcase(bb, M, M.suitBrown, -2, 2.5, 0.5, 0.7, 0.1); // standing suitcase
      addSuitcase(bb, M, M.suitNavy, -14, 8, 0.55, 0.4, 0.4);
      addSuitcase(bb, M, M.suitRed, 14, -8, 0.55, 0.4, -0.2);
      for (const [px, pz] of [[-26, -14], [26, -14], [-26, 14], [26, 14], [-26, -86], [26, -86], [-26, -114], [26, -114]] as const) addPlant(bb, M, px, pz);
      bb.build(R);
    }

    // ---- HIS red bench (separate Group: dismantled + carried away at BENCH2f) ----
    {
      const bg = new THREE.Group();
      const seat = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.12, 0.6), M.redBench);
      seat.position.set(0, 0.45, 0); seat.castShadow = true;
      const back = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.55, 0.1), M.redBench);
      back.position.set(0, 0.75, -0.35); back.castShadow = true;
      const legL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.45, 0.5), M.benchMetal);
      legL.position.set(-1, 0.22, 0);
      const legR = legL.clone(); legR.position.x = 1;
      bg.add(seat, back, legL, legR);
      bg.position.set(BENCH_HOME[0], 0, BENCH_HOME[2]);
      this.benchHome = bg;
      R.add(bg);
    }

    // ---- shelter room (Zone C): walls + bed + table + chair + window + lamp ----
    {
      const sb = new Batch();
      sb.add(boxAt(16, 3, 0.3, SHELTER[0], 1.5, -62), M.wallCream); // back wall
      sb.add(boxAt(0.3, 3, 14, -68, 1.5, -55), M.wallCream); // west wall
      sb.add(boxAt(0.3, 3, 14, -52, 1.5, -55), M.wallCream); // east wall
      sb.add(boxAt(6, 3, 0.3, -65, 1.5, -48), M.wallCream); // front wall, left of the door
      sb.add(boxAt(6, 3, 0.3, -55, 1.5, -48), M.wallCream); // front wall, right of the door
      sb.add(boxAt(2, 1.2, 0.1, -60, 1.8, -61.8), M.wallGlass); // window on the back wall
      sb.add(boxAt(2.4, 0.15, 0.15, -60, 2.5, -61.8), M.frameDark); // window frame top
      sb.add(boxAt(2.4, 0.15, 0.15, -60, 1.1, -61.8), M.frameDark); // window frame bottom
      sb.add(boxAt(2, 0.4, 1, SHELTER_BED[0], 0.35, SHELTER_BED[2]), M.bedBlue); // bed
      sb.add(boxAt(0.6, 0.15, 0.8, SHELTER_BED[0] - 0.7, 0.6, SHELTER_BED[2]), M.paperWhite); // pillow
      sb.add(boxAt(1.2, 0.1, 1.05, SHELTER_BED[0] + 0.4, 0.6, SHELTER_BED[2]), M.blanketRed); // blanket
      sb.add(boxAt(1, 0.7, 0.6, -58, 0.35, -60), M.wood); // table
      sb.add(boxAt(0.5, 0.45, 0.5, -58, 0.22, -58.5), M.woodDark); // chair
      const lampPole = new THREE.CylinderGeometry(0.05, 0.07, 1.2, 8);
      lampPole.translate(-58, 1.3, -60);
      sb.add(lampPole, M.benchMetal);
      const lampBall = new THREE.SphereGeometry(0.18, 12, 8);
      lampBall.translate(-58, 2.0, -60);
      sb.add(lampBall, M.glassWarm);
      sb.build(R);
    }

    // ---- modern glass towers far behind Terminal 2 (callback only) ----
    {
      this.towerGroup = new THREE.Group();
      for (const [tx, tz, th] of [[-18, -135, 30], [0, -138, 38], [18, -135, 26]] as const) {
        const tower = new THREE.Mesh(new THREE.BoxGeometry(8, th, 8), M.modernGlass);
        tower.position.set(tx, th / 2, tz);
        tower.castShadow = true;
        this.towerGroup.add(tower);
        const cap = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.6, 8.4), M.modernStone);
        cap.position.set(tx, th + 0.3, tz);
        this.towerGroup.add(cap);
      }
      R.add(this.towerGroup);
    }

    // ---- planes outside the glass ----
    {
      const p1 = makePlane(M); p1.position.set(10, 1.5, 30); this.planes.push(p1); R.add(p1);
      const p2 = makePlane(M); p2.position.set(-16, 1.5, 38); p2.rotation.y = Math.PI; this.planes.push(p2); R.add(p2);
      const p3 = makePlane(M); p3.position.set(-8, 2, -128); this.planes.push(p3); R.add(p3);
      this.planeTakeoff = makePlane(M);
      this.planeTakeoff.position.set(-25, 2, -128);
      R.add(this.planeTakeoff);
    }

    // ---- animated props: briefcase, papers, cheque, letters, magazine, diary, tray, envelopes, flowers, stretcher ----
    {
      // briefcase (brown box + handle)
      const bg = new THREE.Group();
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.4, 0.14), M.suitBrown);
      box.castShadow = true;
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.06, 0.05), M.benchMetal);
      handle.position.set(0, 0.23, 0);
      bg.add(box, handle);
      this.briefcase = bg;
      R.add(bg);
      // residence papers (white sheet)
      this.papers = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.02, 0.32), M.paperWhite);
      this.papers.castShadow = true;
      R.add(this.papers);
      // big cheque (white + gold stripe)
      const cg = new THREE.Group();
      const ch = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.02, 0.7), M.paperWhite);
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.025, 0.12), M.gold);
      stripe.position.set(0, 0.005, 0.2);
      cg.add(ch, stripe);
      this.cheque = cg;
      R.add(cg);
      // stack of letters beside the bench (grows with lettersU)
      const lg = new THREE.Group();
      for (let i = 0; i < 6; i++) {
        const letter = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.03, 0.28), M.paperWhite);
        letter.position.set((i % 2) * 0.06 - 0.03, 0.02 + i * 0.035, (i % 3) * 0.04 - 0.04);
        letter.rotation.y = (i % 3 - 1) * 0.15;
        lg.add(letter);
      }
      lg.position.set(1.2, 0.05, 3.2);
      this.letters = lg;
      R.add(lg);
      // magazine + diary on the bench
      this.magazine = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.03, 0.25), M.suitRed);
      this.magazine.position.set(-0.8, 0.53, 2);
      R.add(this.magazine);
      this.diary = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.04, 0.35), M.woodDark);
      this.diary.position.set(0.9, 0.53, 2);
      R.add(this.diary);
      // McDonald's tray + burger
      const tg = new THREE.Group();
      const tray = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.03, 0.35), M.mcdRed);
      const burger = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 8), M.mcdYellow);
      burger.position.set(0.05, 0.08, 0);
      burger.scale.y = 0.7;
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.14, 10), M.paperWhite);
      cup.position.set(-0.15, 0.08, 0.05);
      tg.add(tray, burger, cup);
      tg.position.set(MCD[0] + 1.85, 0.85, MCD[2] + 2.35); // in front of his chest, held in his hands — NOT on his head (was y=1.22 at his exact x/z)
      this.tray = tg;
      R.add(tg);
      // envelopes on the conveyor (the big blank one is the letter with no address)
      for (let i = 0; i < 4; i++) {
        const env = new THREE.Mesh(new THREE.BoxGeometry(i === 0 ? 1.2 : 0.5, 0.06, i === 0 ? 0.9 : 0.35), M.paperWhite);
        env.castShadow = true;
        this.envelopes.push(env);
        R.add(env);
      }
      // flowers beside the 2022 bench
      const fg = new THREE.Group();
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.2, 0.35, 12), M.potBrown);
      pot.position.y = 0.17;
      fg.add(pot);
      const cols = ["#c22a2a", "#e8c33a", "#f4f1ea", "#c22a2a", "#e8c33a"];
      cols.forEach((c, i) => {
        const fl = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), twoTone(new THREE.MeshLambertMaterial({ color: c }), 0.15));
        fl.position.set(Math.cos(i * 1.26) * 0.16, 0.5 + (i % 2) * 0.06, Math.sin(i * 1.26) * 0.16);
        fg.add(fl);
      });
      fg.position.set(1.5, 0.05, -95);
      this.flowers = fg;
      R.add(fg);
      // stretcher (hospital)
      const sg = new THREE.Group();
      const bed = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.15, 0.6), M.bedBlue);
      bed.position.y = 0.6;
      sg.add(bed);
      for (const [lx, lz] of [[-0.8, -0.25], [0.8, -0.25], [-0.8, 0.25], [0.8, 0.25]] as const) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.6, 0.06), M.benchMetal);
        leg.position.set(lx, 0.3, lz);
        sg.add(leg);
      }
      sg.position.set(0, 0.05, 4);
      this.stretcher = sg;
      R.add(sg);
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
    // ---- planes: Terminal 1 planes in shots 1-7, Terminal 2 planes in shot 8 ----
    this.planes[0].visible = this.planes[1].visible = id !== 8;
    this.planes[2].visible = id === 8;
    this.planes.forEach((pl, i) => {
      if (!pl.visible) return;
      pl.position.y = (i === 2 ? 2 : 1.5) + Math.sin(f * 0.02 + i * 2) * 0.05;
    });
    // ---- the takeoff plane climbs behind the Terminal 2 glass from RETURNED+100f ----
    const pu = planeU(f);
    this.planeTakeoff.visible = id === 8;
    if (this.planeTakeoff.visible) {
      this.planeTakeoff.position.set(-25 + pu * 50, 2 + pu * 8, -128);
      this.planeTakeoff.rotation.z = -pu * 0.15;
    }
    // ---- modern glass towers: callback only (shot 8) — never in 1988 ----
    this.towerGroup.visible = id === 8;
    // ---- the briefcase: in Nasseri's hand (S2b) -> flies to the thief at STOLENf -> gone ----
    const bu = briefcaseU(f);
    this.briefcase.visible = id === 2 && f >= BRIEFCASE - 10 && f < STOLEN + 12;
    if (this.briefcase.visible) {
      const np = nasseriWalkAt(f), tp = thiefRunAt(f);
      const x = np.x + (tp.x - np.x) * bu + 0.3, z = np.z + (tp.z - np.z) * bu + 0.3;
      this.briefcase.position.set(x, 0.9 + bu * 0.3, z);
      this.briefcase.rotation.z = bu * 0.6;
    }
    // ---- the residence papers: in the official's hand (S4b) -> slide back unsigned at REFUSEDf ----
    const pau = papersU(f);
    this.papers.visible = id === 4 && f >= PAPERS - 30 && f < REFUSED + 60;
    if (this.papers.visible) {
      this.papers.position.set(1.8 - pau * 0.8, 1.1, 3.2); // starts by the official (2.5,4), slides toward Nasseri as he pushes them back
      this.papers.rotation.y = pau * 0.4;
    }
    // ---- HIS red bench: home (shots 1-7a) -> carried away at BENCH2f ----
    const bnu = benchU(f);
    this.benchHome.visible = id <= 7 && bnu < 0.85;
    if (this.benchHome.visible) {
      // carried away, not falling over: gentle tip (was 0.25), slight sink (was 0.6), slides further +x
      this.benchHome.position.set(BENCH_HOME[0] + bnu * 6, -bnu * 0.3, BENCH_HOME[2]);
      this.benchHome.rotation.z = bnu * 0.12;
    }
    // ---- the stack of letters beside the bench grows from LETTERSf (moves with the bench) ----
    const lu = lettersU(f);
    this.letters.visible = id >= 3 && id <= 7;
    if (this.letters.visible) {
      this.letters.scale.y = 0.2 + 0.8 * lu;
      this.letters.position.set(1.2 + bnu * 6, 0.05 - bnu * 0.3, 3.2);
    }
    // ---- magazine + diary on the bench (move with the bench when it is dismantled) ----
    const magVis = id >= 1 && id <= 7;
    this.magazine.visible = magVis;
    this.diary.visible = magVis;
    if (magVis) {
      this.magazine.position.set(-0.8 + bnu * 6, 0.53 - bnu * 0.3, 2);
      this.diary.position.set(0.9 + bnu * 6, 0.53 - bnu * 0.3, 2);
    }
    // ---- the big cheque: grows in at HOLLYWOODf, gone by the hospital ----
    const chU = smooth((f - HOLLYWOOD) / 12);
    this.cheque.visible = id === 7 && f >= HOLLYWOOD - 5 && f < HOSPITAL;
    if (this.cheque.visible) {
      this.cheque.scale.setScalar(Math.max(0.05, chU));
      this.cheque.position.set(1.2, 1.1, 3);
      this.cheque.rotation.y = 0.3;
    }
    // ---- the McDonald's tray: only while he eats (S3b) ----
    this.tray.visible = id === 3 && f >= MCDONALDS && f < ALFRED;
    // ---- envelopes on the conveyor drift +x (explanation only) ----
    this.envelopes.forEach((env, i) => {
      env.visible = id === 6;
      if (!env.visible) return;
      const x = -2.5 + ((f * 0.02 + i * 1.5) % 5);
      env.position.set(x, 0.95, CONVEYOR[2] + (i === 0 ? 0 : (i % 2) * 0.3 - 0.15));
      env.rotation.y = i === 0 ? 0 : 0.2;
    });
    // ---- flowers beside the 2022 bench: callback only ----
    this.flowers.visible = id === 8;
    // ---- the stretcher: hospital only (S7b) ----
    this.stretcher.visible = id === 7 && f >= HOSPITAL && f < 5850;
    // ---- small birds circle in the day sky only ----
    const daySky = s.light !== "night";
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
    void tau; void smooth; void clamp01; void D0; void BENCH_HOME; void PASSPORT; void MCD; void BOARD;
    void CONVEYOR; void SHELTER; void SHELTER_BED; void TERMINAL2; void BENCH2022;
    void DOOR; void BRIEFCASE; void STOLEN; void LONDON; void ARRIVED; void BENCH; void MCDONALDS;
    void DIARY; void ALFRED; void LETTERS; void FOSSILISED; void PAPERS; void BELGIUM; void REFUSED;
    void LUCKILY; void UNLUCKILY; void LETTER; void HOLLYWOOD; void TERMINAL; void HOSPITAL;
    void BENCH2; void RETURNED; void DIED; void AIRPORT;
    return focus;
  }
}
