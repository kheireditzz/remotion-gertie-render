// Roswell 1947 — EASY-RENDER version (RoswellEasy, 720x1280, 30 fps, 2285 frames).
// The Brazel ranch (wreckage field of shiny foil + rubber strips + balsa sticks, the
// 1940s pickup truck), Roswell town (sheriff's office, the Daily Record office, the
// headline board), Roswell Army Air Field (hangar, flag pole, military truck), and the
// Project Mogul spy-balloon train in the sky (a chain of round balloons + the foil
// radar target on a balsa frame). THE CUTAWAY (S6 only): the balloon train rising.
// The New Mexico desert: red-brown sand, dry sagebrush tufts (thin blades, dull
// brown-green — NEVER green cones), many round boulders, flat mesas, wide blue sky +
// many puff clouds. No DOF, no bloom, MSAA 0, shadow map 1024.
// Anti-flicker: sagebrush / rocks / paths sit 0.05-0.1 m above the ground plane, never
// coplanar; the pickup / load / handover / collect / balloon animations run over
// 16-40 f (no pop-in anywhere).
// Camera safety (Video 17 lesson): every mesquite trunk stands >= 5 m from every
// camera path. Verified by ~/cartoon-shorts-10/roswell/check-clearance.py.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Batch, V, lam, house, quad, boxGeo } from "./build";
import { ctex } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, D0, SHOTS, RANCH, RANCH_HOUSE, TRUCK_RANCH, TRUCK_TOWN, SHERIFF_OFFICE,
  NEWSPAPER_OFFICE, HEADLINE_BOARD, TOWN, RAAF, HANGAR, MCDONALD, BALLOON,
  camAt, V3, smooth, clamp01, ShotDef, pickupU, loadU, handoverU, collectAt, collectU,
  balloonU, brazelWalk, WRECKAGE, SHERIFF, SOLDIERS, LOADED } from "./story";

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

/** one cartoon mesquite tree: tapered trunk + 3-4 ROUND olive canopy lobes, merged
 *  into the given batches. Round canopies (never cones) — Kualitas Referensi, Video
 *  Es Puter. Desert mesquites are short (3-4.5 m) with a dull olive-green canopy. */
function addMesquite(bTrunk: THREE.BufferGeometry[], bLeaf: THREE.BufferGeometry[], x: number, z: number, h: number, seed: number) {
  const s = Math.sin(seed * 12.9898) * 43758.5453, r1 = s - Math.floor(s);
  const trunk = new THREE.CylinderGeometry(0.08 * h, 0.15 * h, 0.5 * h, 8);
  trunk.applyMatrix4(new THREE.Matrix4().makeTranslation(x, 0.25 * h, z));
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
  void r1;
}

/** deterministic hash in [0, 1) */
const hh = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

/** a 1940s pickup truck: body / roof / glass / headlights / 4 round wheels /
 *  mirrors / bumper complete, wheels on the ground. Faces +z (hood toward +z). */
function buildTruck(bodyCol: string, darkCol: string) {
  const g = new THREE.Group();
  const body = twoTone(new THREE.MeshLambertMaterial({ color: bodyCol }), 0.15);
  const dark = twoTone(new THREE.MeshLambertMaterial({ color: darkCol }), 0.15);
  const glass = twoTone(new THREE.MeshLambertMaterial({ color: "#b8d0ec" }), 0.15);
  const chrome = twoTone(new THREE.MeshLambertMaterial({ color: "#c9ccd2" }), 0.15);
  const tyre = twoTone(new THREE.MeshLambertMaterial({ color: "#1a1a1a" }), 0.15);
  const add = (m: THREE.Mesh, x: number, y: number, z: number) => { m.position.set(x, y, z); m.castShadow = true; g.add(m); return m; };
  add(new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.55, 1.9), body), 0, 0.95, -1.05); // bed
  add(new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.9, 1.2), body), 0, 1.25, 0.25); // cab
  add(new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.55, 1.25), body), 0, 1.0, 1.45); // hood
  add(new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.12, 1.25), body), 0, 1.76, 0.25); // roof
  const shield = add(new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.55, 0.06), glass), 0, 1.45, 0.88); // windshield
  shield.rotation.x = -0.12;
  add(new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.3, 0.08), chrome), 0, 0.95, 2.1); // grille
  for (const sx of [-1, 1]) {
    const lamp = add(new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 8), chrome), sx * 0.6, 1.15, 2.08); // headlights
    void lamp;
    add(new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.18, 0.12), dark), sx * 0.92, 1.5, 0.7); // mirrors
    add(new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.5, 0.5), dark), sx * 0.86, 0.85, -1.05); // bed side rails
  }
  add(new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.12, 0.12), chrome), 0, 0.55, 2.14); // front bumper
  add(new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.12, 0.12), chrome), 0, 0.55, -2.04); // rear bumper
  for (const [wx, wz] of [[-0.85, 1.45], [0.85, 1.45], [-0.85, -1.45], [0.85, -1.45]] as const) {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.22, 18), tyre);
    wheel.rotation.z = Math.PI / 2; wheel.position.set(wx, 0.38, wz); wheel.castShadow = true;
    g.add(wheel);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.24, 12), chrome);
    hub.rotation.z = Math.PI / 2; hub.position.set(wx, 0.38, wz);
    g.add(hub);
  }
  return g;
}

/** the foil radar target: a foil box-kite on a balsa frame (like the real Project
 *  Mogul ML-307 target) — a 1.6 m foil cube, balsa sticks along its edges. */
function buildRadarTarget(scale: number) {
  const g = new THREE.Group();
  const foil = twoTone(new THREE.MeshPhongMaterial({ color: "#e8e8e8", specular: "#ffffff", shininess: 90 }), 0.15);
  const balsa = twoTone(new THREE.MeshLambertMaterial({ color: "#c8a06a" }), 0.15);
  const cube = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.6, 1.6), foil);
  cube.castShadow = true;
  g.add(cube);
  // balsa frame: 12 edges
  for (const [x, y, z, rx, ry, rz] of [
    [0, 0.82, 0.82, 0, 0, Math.PI / 2], [0, 0.82, -0.82, 0, 0, Math.PI / 2],
    [0, -0.82, 0.82, 0, 0, Math.PI / 2], [0, -0.82, -0.82, 0, 0, Math.PI / 2],
    [0.82, 0, 0.82, Math.PI / 2, 0, 0], [-0.82, 0, 0.82, Math.PI / 2, 0, 0],
    [0.82, 0, -0.82, Math.PI / 2, 0, 0], [-0.82, 0, -0.82, Math.PI / 2, 0, 0],
    [0.82, 0.82, 0, 0, Math.PI / 2, 0], [-0.82, 0.82, 0, 0, Math.PI / 2, 0],
    [0.82, -0.82, 0, 0, Math.PI / 2, 0], [-0.82, -0.82, 0, 0, Math.PI / 2, 0],
  ] as const) {
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.66, 8), balsa);
    stick.position.set(x, y, z); stick.rotation.set(rx, ry, rz);
    g.add(stick);
  }
  g.scale.setScalar(scale);
  return g;
}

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
  private ranchTruck: THREE.Group;
  private militaryTruck: THREE.Group;
  private heroFoil: THREE.Mesh;
  private loadPieces: THREE.Mesh[] = [];
  private loadBase: THREE.Vector3[] = [];
  private handoverFoil: THREE.Mesh;
  private collectPieces: THREE.Mesh[] = [];
  private marcelTarget: THREE.Group;
  private balloonTrain: THREE.Group;
  private baseBalloon: THREE.Mesh;
  private museumSaucer: THREE.Group;
  private mcdonald: THREE.Group;
  private festivalBanner: THREE.Mesh;
  private headlineBoard: THREE.Group;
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

    // ---- desert sand texture: red-brown sand with darker patches + speckles ----
    const sandTex = (() => {
      const cv = document.createElement("canvas"); cv.width = 512; cv.height = 512;
      const g = cv.getContext("2d")!;
      g.fillStyle = "#b0703f"; g.fillRect(0, 0, 512, 512);
      let s = 23; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < 16; i++) { // darker / lighter sand patches
        g.fillStyle = rnd() < 0.5 ? `rgba(140,80,40,${0.1 + rnd() * 0.14})` : `rgba(210,150,95,${0.1 + rnd() * 0.14})`;
        g.beginPath(); g.ellipse(rnd() * 512, rnd() * 512, 40 + rnd() * 90, 25 + rnd() * 60, rnd() * 3, 0, Math.PI * 2); g.fill();
      }
      for (let i = 0; i < 900; i++) { // sand speckles
        g.fillStyle = rnd() < 0.5 ? `rgba(90,50,25,${0.2 + rnd() * 0.3})` : `rgba(230,180,120,${0.2 + rnd() * 0.3})`;
        g.beginPath(); g.arc(rnd() * 512, rnd() * 512, 0.8 + rnd() * 2, 0, Math.PI * 2); g.fill();
      }
      const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
    })();

    // ---- static world: desert ground, ranch yard, town street, RAAF ground ----
    const b = new Batch();
    M.sand = lam("rwSand", () => ({ map: sandTex }));
    M.dirt = lam("rwDirt", () => ({ color: "#9a7a55" }));
    M.dirtDark = lam("rwDirtDark", () => ({ color: "#8a6a4a" }));
    M.wood = lam("rwWood", () => ({ color: "#8a6a4e" }));
    M.woodDark = lam("rwWoodDark", () => ({ color: "#6e4b33" }));
    M.woodLight = lam("rwWoodLight", () => ({ color: "#c8a06a" }));
    M.iron = lam("rwIron", () => ({ color: "#3a3a40" }));
    M.white = lam("rwWhite", () => ({ color: "#efe8d8" }));
    M.brick = lam("rwBrick", () => ({ color: "#9a4a3a" }));
    M.glass = lam("rwGlass", () => ({ color: "#b8d0ec" }));
    M.mesa = lam("rwMesa", () => ({ color: "#a85f3c" }));
    M.mesaDark = lam("rwMesaDark", () => ({ color: "#8a4a30" }));
    M.foil = lam("rwFoil", () => ({ color: "#d8d8d8" }));
    b.add(quadUp(-90, 90, -90, 110, 40, 60), M.sand); // desert ground y=0
    b.add(quadUp(-11, 11, -13, 5, 5, 4, 0.05), M.dirt); // ranch yard, raised 0.05
    b.add(quadUp(30, 56, -38, -16, 6, 5, 0.05), M.dirtDark); // Roswell street, raised 0.05
    b.add(quadUp(-56, -28, -46, -22, 6, 5, 0.05), M.dirtDark); // RAAF ground, raised 0.05
    // ---- flat mesas on the horizon (flattened spheres, red-brown rock) ----
    const mesaSpots: [number, number, number, number, number][] = [
      [-70, -70, 40, 7, 18], [70, -75, 45, 9, 20], [0, -95, 60, 10, 22], [-90, 10, 35, 6, 16], [90, 0, 38, 7, 18],
    ];
    for (const [mx, mz, sx, sy, sz] of mesaSpots) {
      const m = new THREE.SphereGeometry(1, 20, 12);
      m.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(mx, -0.5, mz), new THREE.Quaternion(), new THREE.Vector3(sx, sy, sz)));
      b.add(m, M.mesa);
      const cap = new THREE.SphereGeometry(1, 20, 12);
      cap.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(mx, sy * 0.55, mz), new THREE.Quaternion(), new THREE.Vector3(sx * 0.92, sy * 0.5, sz * 0.92)));
      b.add(cap, M.mesaDark);
    }
    // ---- ranch fence along z=2 (posts + 2 rails) ----
    for (let i = 0; i <= 10; i++) {
      b.add(boxAt(0.14, 1.1, 0.14, -10 + i * 2, 0.55, 2), M.woodDark);
    }
    b.add(boxAt(20.2, 0.1, 0.08, 0, 0.95, 2), M.wood);
    b.add(boxAt(20.2, 0.1, 0.08, 0, 0.55, 2), M.wood);
    // ---- the hangar (RAAF): big box + arched roof + door ----
    b.add(boxAt(14, 6, 10, HANGAR[0], 3, HANGAR[2]), M.iron); // hangar body
    const roofGeo = new THREE.CylinderGeometry(7, 7, 10, 18, 1, false, 0, Math.PI);
    roofGeo.rotateX(Math.PI / 2); // axis along z, half-cylinder on top
    roofGeo.translate(HANGAR[0], 6, HANGAR[2]);
    b.add(roofGeo, M.brick);
    b.add(boxAt(8, 4.5, 0.2, HANGAR[0], 2.25, HANGAR[2] + 5.05), M.woodDark); // hangar door
    for (let i = 0; i < 4; i++) b.add(boxAt(0.8, 1.0, 0.1, HANGAR[0] - 5 + i * 3.2, 4.5, HANGAR[2] + 5.05), M.glass); // windows
    // ---- flag pole (RAAF) ----
    b.add(new THREE.CylinderGeometry(0.07, 0.1, 8, 10).translate(-40, 4, -30), M.iron);
    b.build(R);

    // ---- US flag on the pole (painted canvas: stripes + blue canton + stars) ----
    const flagTex = ctex("rwFlag", 256, 160, (g) => {
      for (let i = 0; i < 13; i++) { g.fillStyle = i % 2 ? "#f4f0e6" : "#b03040"; g.fillRect(0, i * 160 / 13, 256, 160 / 13 + 1); }
      g.fillStyle = "#2f3a6a"; g.fillRect(0, 0, 102, 86);
      g.fillStyle = "#f4f0e6";
      for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++) { g.beginPath(); g.arc(10 + c * 16, 10 + r * 16, 3, 0, Math.PI * 2); g.fill(); }
    });
    b.add(quad(V(-39.9, 7.9, -30), V(-38.3, 7.9, -30), V(-38.3, 6.9, -30), V(-39.9, 6.9, -30)),
      lam("rwFlag", () => ({ map: flagTex, side: THREE.DoubleSide })));
    // ---- the headline board: "RAAF CAPTURES FLYING SAUCER" (painted canvas) ----
    const headlineTex = ctex("rwHeadline", 512, 640, (g) => {
      g.fillStyle = "#f4f1ea"; g.fillRect(0, 0, 512, 640);
      g.strokeStyle = "#241726"; g.lineWidth = 6; g.strokeRect(8, 8, 496, 624);
      g.fillStyle = "#241726"; g.font = "bold 32px Georgia, serif"; g.textAlign = "center";
      g.fillText("ROSWELL DAILY RECORD", 256, 52);
      g.fillRect(30, 66, 452, 4);
      g.font = "bold 56px Georgia, serif"; // FIX: was 64px — the headline ran off the board edges
      g.fillText("RAAF CAPTURES", 256, 150);
      g.fillText("FLYING SAUCER", 256, 225);
      g.font = "italic 28px Georgia, serif";
      g.fillText("Army Announces Recovery", 256, 280);
      g.fillText("of Disc in Roswell Region", 256, 314);
      g.fillStyle = "rgba(36,23,38,0.75)";
      for (let i = 0; i < 12; i++) g.fillRect(40, 350 + i * 22, 432 - (i % 3) * 60, 8);
    });
    // ---- the headline board (1947 ONLY — it must NOT stand in the modern town):
    // a group so update() can hide it outside S1/S4 ----
    this.headlineBoard = new THREE.Group();
    const boardMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 3.0),
      lam("rwHeadline", () => ({ map: headlineTex })));
    boardMesh.position.set(0, 1.6, 0); boardMesh.castShadow = true;
    this.headlineBoard.add(boardMesh);
    for (const sx of [-1, 1]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.8, 0.12),
        twoTone(new THREE.MeshLambertMaterial({ color: "#6e4b33" }), 0.15));
      post.position.set(sx * 1.0, 0.9, -0.1); post.castShadow = true;
      this.headlineBoard.add(post);
    }
    this.headlineBoard.position.set(HEADLINE_BOARD[0], 0, HEADLINE_BOARD[2]);
    R.add(this.headlineBoard);
    // ---- the festival banner (S7): "UFO FESTIVAL" with a little saucer ----
    const bannerTex = ctex("rwFestival", 1024, 160, (g) => {
      g.fillStyle = "#2f5f6a"; g.fillRect(0, 0, 1024, 160);
      g.fillStyle = "#f7ead0"; g.font = "bold 72px Georgia, serif"; g.textAlign = "center";
      g.fillText("UFO FESTIVAL", 512, 100); // FIX: the little saucer icons read as yellow blobs — text only, cleaner
    });
    this.festivalBanner = new THREE.Mesh(new THREE.PlaneGeometry(6, 0.95),
      lam("rwFestival", () => ({ map: bannerTex, side: THREE.DoubleSide })));
    this.festivalBanner.position.set(42, 3.6, -26.5);
    R.add(this.festivalBanner);
    // ---- the UFO museum sign (S7, on the sheriff's office building) ----
    const museumTex = ctex("rwMuseum", 512, 128, (g) => {
      g.fillStyle = "#2f5f6a"; g.fillRect(0, 0, 512, 128);
      g.fillStyle = "#f7ead0"; g.font = "bold 56px Georgia, serif"; g.textAlign = "center";
      g.fillText("UFO MUSEUM", 256, 82);
    });
    b.add(quad(V(33.5, 2.2, -30.4), V(38.5, 2.2, -30.4), V(38.5, 3.2, -30.4), V(33.5, 3.2, -30.4)),
      lam("rwMuseum", () => ({ map: museumTex }))); // FIX: was y 3.4-4.4 — above the wall top, hidden behind the banner/roof
    // ---- the McDonald's "M" sign (S7) ----
    const mTex = ctex("rwM", 256, 256, (g) => {
      g.fillStyle = "#c8323a"; g.fillRect(0, 0, 256, 256);
      g.fillStyle = "#ffc72c"; g.font = "bold 190px Georgia, serif"; g.textAlign = "center";
      g.fillText("M", 128, 205);
    });
    b.add(quad(V(48.6, 2.6, -21.4), V(50.4, 2.6, -21.4), V(50.4, 4.4, -21.4), V(48.6, 4.4, -21.4)),
      lam("rwM", () => ({ map: mTex, side: THREE.DoubleSide })));
    b.build(R);

    // ---- ranch house + sheriff's office + newspaper office (shared house builder) ----
    {
      const hb = new Batch();
      house(hb, RANCH_HOUSE[0], RANCH_HOUSE[2], 0, 6, 5, 3.5, 3); // ranch house (cream timber)
      house(hb, SHERIFF_OFFICE[0], SHERIFF_OFFICE[2], 0, 6, 5, 3.5, 5); // sheriff's office (terracotta sand)
      house(hb, NEWSPAPER_OFFICE[0], NEWSPAPER_OFFICE[2], 0, 7, 5, 4, 4); // Daily Record office (straw ochre)
      hb.build(R);
    }

    // ---- the pickup truck (ranch) + the military truck (RAAF) ----
    this.ranchTruck = buildTruck("#7a4a2a", "#3a3a40");
    this.ranchTruck.position.set(TRUCK_RANCH[0], TRUCK_RANCH[1], TRUCK_RANCH[2]);
    this.ranchTruck.rotation.y = 0.3;
    R.add(this.ranchTruck);
    this.militaryTruck = buildTruck("#4a5a3a", "#2a2a22");
    this.militaryTruck.position.set(-38, 0, -28);
    this.militaryTruck.rotation.y = 0.8;
    R.add(this.militaryTruck);

    // ================= THE WRECKAGE FIELD =================
    // Shiny silver foil (FIX: was near-white Phong — it blew out to blank paper
    // sheets with black ink outlines; now a silver-grey Lambert, smaller pieces,
    // more crinkle), dark rubber strips and tan balsa sticks, scattered over a wide
    // area — exactly as Brazel described: tinfoil, rubber strips, sticks.
    {
      const foilMat = twoTone(new THREE.MeshLambertMaterial({ color: "#aab0b8" }), 0.15);
      const rubberMat = twoTone(new THREE.MeshLambertMaterial({ color: "#3f3f46" }), 0.15);
      const balsaMat = twoTone(new THREE.MeshLambertMaterial({ color: "#c8a06a" }), 0.15);
      const foilParts: THREE.BufferGeometry[] = [];
      for (let i = 0; i < 14; i++) {
        const x = RANCH[0] - 3 + hh(i, 1) * 6, z = RANCH[2] - 2.5 + hh(i, 2) * 3.5; // FIX: field z -5.5..-2 — pieces no longer crowd the close-up cameras at z=-1
        const s = new THREE.IcosahedronGeometry(0.15 + hh(i, 3) * 0.09, 1); // FIX: was 0.22-0.38, detail 0 — giant flat slabs
        s.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.08, z),
          new THREE.Quaternion().setFromEuler(new THREE.Euler(hh(i, 4) * 0.6, hh(i, 5) * 6.28, hh(i, 6) * 0.6)),
          new THREE.Vector3(1 + hh(i, 7) * 0.4, 0.35, 1 + hh(i, 8) * 0.4))); // FIX: y-scale 0.35 (was 0.1) — crumpled chunks, not flat plates
        foilParts.push(s);
      }
      const foilMesh = new THREE.Mesh(mergeGeometries(foilParts)!, foilMat);
      foilMesh.castShadow = foilMesh.receiveShadow = true;
      R.add(foilMesh);
      const rubberParts: THREE.BufferGeometry[] = [];
      for (let i = 0; i < 8; i++) {
        const x = RANCH[0] - 2.5 + hh(i, 11) * 5, z = RANCH[2] - 1.8 + hh(i, 12) * 3.6;
        rubberParts.push(boxAt(0.4 + hh(i, 13) * 0.3, 0.03, 0.06, x, 0.06, z, 0, hh(i, 14) * 3.14, 0)); // FIX: was 0.7-1.2 m long — read as black planks
      }
      const rubberMesh = new THREE.Mesh(mergeGeometries(rubberParts)!, rubberMat);
      R.add(rubberMesh);
      const stickParts: THREE.BufferGeometry[] = [];
      for (let i = 0; i < 10; i++) {
        const x = RANCH[0] - 2.8 + hh(i, 21) * 5.6, z = RANCH[2] - 1.9 + hh(i, 22) * 3.8;
        const c = new THREE.CylinderGeometry(0.025, 0.025, 0.6 + hh(i, 23) * 0.5, 6);
        c.rotateZ(Math.PI / 2);
        c.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.06, z),
          new THREE.Quaternion().setFromEuler(new THREE.Euler(0, hh(i, 24) * 3.14, 0)), new THREE.Vector3(1, 1, 1)));
        stickParts.push(c);
      }
      const stickMesh = new THREE.Mesh(mergeGeometries(stickParts)!, balsaMat);
      R.add(stickMesh);
    }

    // ---- the hero foil piece (Brazel picks it up at "wreckage" 373f) ----
    {
      const foilMat = twoTone(new THREE.MeshLambertMaterial({ color: "#b9bfc6" }), 0.15);
      this.heroFoil = new THREE.Mesh(new THREE.IcosahedronGeometry(0.18, 1), foilMat);
      this.heroFoil.scale.set(1.1, 0.3, 0.9); // FIX: was a flat disc at chin height — read as a plate at his mouth
      this.heroFoil.castShadow = true;
      R.add(this.heroFoil);
    }
    // ---- the 6 foil pieces that fly into the truck bed at "loaded" (531f) ----
    {
      const foilMat = twoTone(new THREE.MeshLambertMaterial({ color: "#aab0b8" }), 0.15);
      for (let k = 0; k < 6; k++) {
        const p = new THREE.Mesh(new THREE.IcosahedronGeometry(0.2, 1), foilMat);
        p.scale.set(1.2, 0.3, 1);
        p.castShadow = true;
        const base = new THREE.Vector3(RANCH[0] - 2 + hh(k, 31) * 4, 0.08, RANCH[2] - 2 + hh(k, 32) * 3);
        this.loadBase.push(base);
        this.loadPieces.push(p);
        R.add(p);
      }
    }
    // ---- the handover foil (Brazel -> the sheriff at "sheriff" 578f) ----
    {
      const foilMat = twoTone(new THREE.MeshLambertMaterial({ color: "#b9bfc6" }), 0.15);
      this.handoverFoil = new THREE.Mesh(new THREE.IcosahedronGeometry(0.22, 1), foilMat);
      this.handoverFoil.scale.set(1.2, 0.3, 1);
      this.handoverFoil.castShadow = true;
      R.add(this.handoverFoil);
    }
    // ---- the 4 foil pieces the soldiers pick up (647f+) ----
    {
      const foilMat = twoTone(new THREE.MeshLambertMaterial({ color: "#aab0b8" }), 0.15);
      for (let k = 0; k < 4; k++) {
        const p = new THREE.Mesh(new THREE.IcosahedronGeometry(0.18, 1), foilMat);
        p.scale.set(1.2, 0.3, 1);
        p.castShadow = true;
        this.collectPieces.push(p);
        R.add(p);
      }
    }
    // ---- Marcel's radar target (held up at "weather balloon" 962f) ----
    this.marcelTarget = buildRadarTarget(0.32);
    R.add(this.marcelTarget);
    // ---- the Mogul balloon train (S6): 5 round balloons + the radar target ----
    {
      this.balloonTrain = new THREE.Group();
      const balloonMat = twoTone(new THREE.MeshLambertMaterial({ color: "#f4f1ea" }), 0.15);
      const balloonMat2 = twoTone(new THREE.MeshLambertMaterial({ color: "#e8dcc0" }), 0.15);
      const stringMat = twoTone(new THREE.MeshLambertMaterial({ color: "#3a3a40" }), 0.15);
      const target = buildRadarTarget(1);
      target.position.y = 0;
      this.balloonTrain.add(target);
      const radii = [2.2, 2.6, 2.4, 2.0, 1.7];
      let y = 3.2;
      for (let i = 0; i < 5; i++) {
        const b = new THREE.Mesh(new THREE.SphereGeometry(radii[i], 20, 14), i % 2 ? balloonMat2 : balloonMat);
        b.position.set((i % 2 ? 0.4 : -0.4) * (i % 3), y, (i % 2 ? -0.3 : 0.3) * (i % 2));
        b.castShadow = true;
        this.balloonTrain.add(b);
        const str = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, y - (i === 0 ? 0.8 : 0), 6), stringMat);
        str.position.y = (y + (i === 0 ? 0.8 : 0)) / 2;
        this.balloonTrain.add(str);
        y += radii[i] * 1.6;
      }
      this.balloonTrain.position.set(BALLOON[0], 15, BALLOON[2]);
      this.balloonTrain.visible = false;
      R.add(this.balloonTrain);
    }
    // ---- a single balloon over the base (S4b, "weather balloon") ----
    {
      const balloonMat = twoTone(new THREE.MeshLambertMaterial({ color: "#f4f1ea" }), 0.15);
      this.baseBalloon = new THREE.Mesh(new THREE.SphereGeometry(2.2, 20, 14), balloonMat);
      this.baseBalloon.position.set(-42, 26, -36);
      this.baseBalloon.castShadow = true;
      this.baseBalloon.visible = false;
      R.add(this.baseBalloon);
    }
    // ---- the museum saucer on the roof (S7) ----
    {
      this.museumSaucer = new THREE.Group();
      const silver = twoTone(new THREE.MeshPhongMaterial({ color: "#d8d8d8", specular: "#ffffff", shininess: 80 }), 0.15);
      const dome = new THREE.Mesh(new THREE.SphereGeometry(1.2, 20, 12), silver);
      dome.scale.set(1, 0.45, 1); dome.position.y = 0.5; dome.castShadow = true;
      this.museumSaucer.add(dome);
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 0.18, 20), silver);
      disc.position.y = 0.1; disc.castShadow = true;
      this.museumSaucer.add(disc);
      this.museumSaucer.position.set(36, 4.3, -31.0); // FIX: was y 5.8 on the ridge — out of frame; now mounted on the front roof slope, visible from the street
      this.museumSaucer.visible = false;
      R.add(this.museumSaucer);
    }
    // ---- the saucer-shaped McDonald's (S7): red base disc + silver dome + arches ----
    {
      this.mcdonald = new THREE.Group();
      const red = twoTone(new THREE.MeshLambertMaterial({ color: "#c8323a" }), 0.15);
      const silver = twoTone(new THREE.MeshPhongMaterial({ color: "#d8d8d8", specular: "#ffffff", shininess: 80 }), 0.15);
      const gold = twoTone(new THREE.MeshLambertMaterial({ color: "#ffc72c" }), 0.15);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.4, 1.4, 24), red);
      base.position.y = 0.7; base.castShadow = true;
      this.mcdonald.add(base);
      const dome = new THREE.Mesh(new THREE.SphereGeometry(2.6, 24, 14), silver);
      dome.scale.set(1, 0.5, 1); dome.position.y = 1.9; dome.castShadow = true;
      this.mcdonald.add(dome);
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.4, 0.2, 24), silver);
      disc.position.y = 1.45; disc.castShadow = true;
      this.mcdonald.add(disc);
      for (const sx of [-1, 1]) { // golden arches on the front
        const arch = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.09, 8, 16, Math.PI), gold);
        arch.position.set(sx * 0.55, 1.0, 3.3);
        this.mcdonald.add(arch);
      }
      const door = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.4, 0.1), twoTone(new THREE.MeshLambertMaterial({ color: "#2f3a4a" }), 0.15));
      door.position.set(0, 0.7, 3.42);
      this.mcdonald.add(door);
      this.mcdonald.position.set(MCDONALD[0], MCDONALD[1], MCDONALD[2]);
      this.mcdonald.visible = false;
      R.add(this.mcdonald);
    }

    // ---- sagebrush: REAL DESERT SHRUBS — thin dry blades standing from the ground,
    // dull brown-green, never cones/pyramids ----
    {
      const pos: number[] = [], col: number[] = [];
      let seed = 7;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const inBuilding = (x: number, z: number) =>
        (x > -11 && x < 11 && z > -13 && z < 5) || // the ranch yard
        (x > 30 && x < 56 && z > -38 && z < -16) || // the Roswell street
        (x > -56 && x < -28 && z > -46 && z < -22) || // the RAAF ground
        (x > -8 && x < 0 && z > -13 && z < -3); // the ranch house
      const dry = ["#8a7a4a", "#7a6a3e", "#9a8a55", "#6a6a3e", "#a08a50"].map((c) => new THREE.Color(c));
      const blade = (x: number, z: number) => {
        const h = 0.3 + rnd() * 0.45, w = 0.03 + rnd() * 0.025;
        const a = rnd() * Math.PI * 2, lean = 0.1 + rnd() * 0.22;
        const lx = Math.cos(a) * lean, lz = Math.sin(a) * lean;
        const px = -Math.sin(a), pz = Math.cos(a);
        const c = dry[Math.floor(rnd() * dry.length)];
        const base = new THREE.Color(c).multiplyScalar(0.72), tip = new THREE.Color(c).multiplyScalar(1.18);
        const v = (vx: number, vy: number, vz: number, cc: THREE.Color) => { pos.push(vx, vy, vz); col.push(cc.r, cc.g, cc.b); };
        v(x - px * w / 2, 0.06, z - pz * w / 2, base);
        v(x + px * w / 2, 0.06, z + pz * w / 2, base);
        v(x + lx, 0.06 + h, z + lz, tip);
      };
      for (let i = 0; i < 320; i++) {
        const x = -70 + rnd() * 140, z = -60 + rnd() * 120;
        if (inBuilding(x, z)) continue;
        const n = 5 + Math.floor(rnd() * 5);
        for (let k = 0; k < n; k++) blade(x + (rnd() - 0.5) * 0.5, z + (rnd() - 0.5) * 0.5);
      }
      const gg = new THREE.BufferGeometry();
      gg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      gg.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
      gg.computeVertexNormals();
      const sageMat = twoTone(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), 0.15);
      const sage = new THREE.Mesh(gg, sageMat);
      sage.receiveShadow = true;
      R.add(sage);
      // dry sagebrush bushes: flattened olive spheres, scattered
      const bushParts: THREE.BufferGeometry[] = [];
      let seed2 = 55;
      const rnd2 = () => { seed2 = (seed2 * 16807) % 2147483647; return seed2 / 2147483647; };
      for (let i = 0; i < 14; i++) {
        const x = -60 + rnd2() * 120, z = -55 + rnd2() * 100;
        if (inBuilding(x, z)) continue;
        const s = new THREE.SphereGeometry(0.4 + rnd2() * 0.35, 10, 8);
        s.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.06, z), new THREE.Quaternion(), new THREE.Vector3(1, 0.5, 1)));
        bushParts.push(s);
      }
      const bushMat = twoTone(new THREE.MeshLambertMaterial({ color: "#6f7a42" }), 0.15);
      const bushes = new THREE.Mesh(mergeGeometries(bushParts)!, bushMat);
      bushes.castShadow = bushes.receiveShadow = true;
      R.add(bushes);
    }

    // ---- mesquite trees: MANY, round olive canopies — ranch, town, RAAF, far line ----
    // Camera safety (Video 17 lesson): every trunk is >= 5 m from every camera path.
    {
      const trunks: THREE.BufferGeometry[] = [], leaves: THREE.BufferGeometry[] = [];
      const spots: [number, number, number][] = [
        [-12, -10, 4.2], [12, -12, 3.8], [-14, 2, 4.0], [14, 4, 3.6], [10, -16, 4.4], [-10, -18, 3.9], [16, -6, 3.5], [-16, -6, 4.1], // ranch
        [22, -2, 4.0], [28, -18, 3.8], [56, -20, 4.2], [30, -38, 3.6], [56, -38, 4.0], // town — FIX: the (26,-8) tree stood 2 m from the new S7a camera; moved to (22,-2)
        [-30, -24, 4.0], [-54, -26, 3.8], [-30, -44, 4.2], [-56, -44, 3.9], [-42, -20, 3.6], // RAAF
      ];
      spots.forEach(([x, z, h], i) => addMesquite(trunks, leaves, x, z, h, i * 2.3 + 4));
      for (let i = 0; i < 10; i++) { // far tree line
        const a = (i / 10) * Math.PI * 2;
        addMesquite(trunks, leaves, Math.cos(a) * 78, -10 + Math.sin(a) * 85, 4.5 + (i % 3), i * 3.3 + 5);
      }
      const trunkMat = twoTone(new THREE.MeshLambertMaterial({ color: "#6e4b33" }), 0.15);
      const leafMat = twoTone(new THREE.MeshLambertMaterial({ color: "#5c5c34" }), 0.15); // FIX: was #5f7038 — rendered bright lush green, not desert mesquite
      const tm = new THREE.Mesh(mergeGeometries(trunks)!, trunkMat);
      const lm = new THREE.Mesh(mergeGeometries(leaves)!, leafMat);
      tm.castShadow = lm.castShadow = true; tm.receiveShadow = lm.receiveShadow = true;
      R.add(tm, lm);
    }

    // ---- rocks: grey-red flattened boulders across the desert, raised 0.06 ----
    {
      const parts: THREE.BufferGeometry[] = [];
      let seed = 41;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let i = 0; i < 22; i++) {
        const x = -65 + rnd() * 130, z = -55 + rnd() * 105;
        if (Math.abs(x) < 5 && z > -7 && z < 1) continue; // keep the wreckage field clear
        const s = new THREE.SphereGeometry(0.3 + rnd() * 0.45, 10, 8);
        s.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.06, z), new THREE.Quaternion(), new THREE.Vector3(1, 0.55, 1)));
        parts.push(s);
      }
      const rockMat = twoTone(new THREE.MeshLambertMaterial({ color: "#9a7a6a" }), 0.15);
      const rocks = new THREE.Mesh(mergeGeometries(parts)!, rockMat);
      rocks.castShadow = rocks.receiveShadow = true;
      R.add(rocks);
    }

    // ---- small birds circling in the day sky (hidden at night) ----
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
    // ---- the pickup truck: at the ranch, except parked at the sheriff's office
    // in S3b (the drive is staged as a cut, not shown) ----
    const atTown = id === 3 && f >= SHERIFF;
    const tp = atTown ? TRUCK_TOWN : TRUCK_RANCH;
    this.ranchTruck.position.set(tp[0], tp[1], tp[2]);
    this.ranchTruck.rotation.y = atTown ? -0.5 : 0.3;
    // ---- the hero foil: on the ground at Brazel's feet -> his hand at "wreckage"
    // (373f). It FOLLOWS his walk (FIX: it used to sit at his home spot while he
    // was still 2.5 m away, so the pickup showed an empty hand) ----
    const pu = pickupU(f);
    const inRanchShot = id === 1 || id === 2 || id === 5 || id === 8;
    this.heroFoil.visible = inRanchShot;
    if (inRanchShot) {
      const w = brazelWalk(f);
      const hand = id === 5 || id === 8 ? 1 : pu;
      const off = 0.3 + 0.4 * (1 - hand); // FIX: on the ground the foil sits 0.7 m ahead of his feet (was under his boots — read as a white puddle)
      this.heroFoil.position.set(
        w.x + off, 0.08 + hand * 0.92, w.z + off);
      this.heroFoil.rotation.y = f * 0.002;
    }
    // ---- the 6 foil pieces fly into the truck bed at "loaded" (531f) ----
    const bed = new THREE.Vector3(TRUCK_RANCH[0], 1.15, TRUCK_RANCH[2] - 1.05);
    this.loadPieces.forEach((p, k) => {
      const u = loadU(f, k);
      p.visible = id === 3 && f < SHERIFF;
      if (!p.visible) return;
      const base = this.loadBase[k];
      p.position.set(
        base.x + (bed.x - base.x) * u,
        base.y + (bed.y - base.y) * u + Math.sin(u * Math.PI) * 1.1,
        base.z + (bed.z - base.z) * u);
      p.rotation.y = f * 0.01 + k;
    });
    // ---- the handover foil: Brazel -> the sheriff at "sheriff" (578f) ----
    const hu = handoverU(f);
    this.handoverFoil.visible = id === 3 && f >= SHERIFF && f < 647;
    if (this.handoverFoil.visible) {
      this.handoverFoil.position.set(39.4 + hu * 1.2, 1.25, -25.8 - hu * 0.5);
    }
    // ---- the soldiers' collected foil pieces rise into their hands (647f+) ----
    this.collectPieces.forEach((p, k) => {
      const u = collectU(f, k);
      p.visible = id === 3 && f >= SOLDIERS && u > 0;
      if (!p.visible) return;
      const sp = collectAt(f, k);
      p.position.set(sp.x + 0.35, 0.08 + u * 1.1, sp.z + 0.3);
    });
    // ---- Marcel's radar target: in his hand at "weather balloon" (962f) ----
    this.marcelTarget.visible = id === 4 && f >= 962;
    if (this.marcelTarget.visible) this.marcelTarget.position.set(-41.6, 1.35, -29.6);
    // ---- the Mogul balloon train rises through S6; the single balloon over the base
    // shows in S4b only ----
    const bu = balloonU(f);
    this.balloonTrain.visible = id === 6;
    if (this.balloonTrain.visible) this.balloonTrain.position.y = 15 + 20 * bu;
    this.baseBalloon.visible = id === 4 && f >= 962;
    // ---- modern town props (S7 only): museum saucer, saucer McDonald's, banner ----
    const modern = id >= 7;
    this.museumSaucer.visible = modern;
    this.mcdonald.visible = modern;
    this.festivalBanner.visible = modern;
    // ---- the headline board exists in 1947 only (S1 hook + S4 snap) ----
    this.headlineBoard.visible = id === 1 || id === 4;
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
    void tau; void smooth; void clamp01; void D0; void RANCH; void RANCH_HOUSE; void SHERIFF_OFFICE;
    void NEWSPAPER_OFFICE; void HEADLINE_BOARD; void TOWN; void RAAF; void HANGAR; void MCDONALD;
    void BALLOON; void WRECKAGE; void LOADED;
    return focus;
  }
}
