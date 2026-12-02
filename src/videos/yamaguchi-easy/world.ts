// Tsutomu Yamaguchi — EASY-RENDER version (YamaguchiEasy, 720x1280, 30 fps, 2302 frames).
// Hiroshima street 1945 (wooden Japanese houses, docks + oil tanker, the road to the
// docks), the air-raid shelter + the train station, the Mitsubishi office interior
// (desks, boss's desk, big windows that CRACK at the second flash), the pond cutaway
// (stone + fading ripples), the ditch + concrete office, the golden epilogue garden,
// and the mushroom cloud FAR away in the sky (tasteful smoke rising, never gore).
// Round sphere tree canopies (never cones), real grass blades, rocks, clouds.
// No DOF, no bloom, MSAA 0, shadow map 1024.
// Anti-flicker: grass / rocks / paths sit 0.05-0.1 m above the ground plane, never coplanar;
// the ripples / cloud / briefcase animate over 12-120 f (no pop-in anywhere).
// Camera safety (Video 17 lesson): every tree trunk stands >= 5 m from every camera path.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Batch, V, lam, quad, tri, boxGeo } from "./build";
import { ctex } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, D0, SHOTS, OFFICE, BOSS_DESK, POND, DITCH, GARDEN, CLOUD,
  camAt, V3, smooth, clamp01, ShotDef, walkAt, rippleU, mushroomU, windowsCracked,
  POND_W, WHITE, FLASH_W } from "./story";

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

/** a Japanese wooden house: timber walls, dark tiled roof with overhanging eaves,
 *  white paper windows + a sliding wooden door on the front (local +z). */
function jHouse(b: Batch, M: Mats, x: number, z: number, yaw: number, w: number, d: number, h: number) {
  const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, 0, z);
  const hw = w / 2, hd = d / 2, rh = 1.1 + d * 0.12, o = 0.45;
  // walls: stone base + timber walls
  b.add(boxGeo(V(-hw, 0, -hd), V(hw, 0.35, hd), 2), M.stone, m);
  b.add(boxGeo(V(-hw, 0.35, -hd), V(hw, h, hd), 2), M.jWood, m);
  // timber frame: corner posts + top beam on the front
  for (const sx of [-1, 1]) {
    b.add(boxGeo(V(sx * hw - 0.09, 0.35, hd - 0.02), V(sx * hw + 0.09, h, hd + 0.06), 1), M.jWoodDark, m);
  }
  b.add(boxGeo(V(-hw, h - 0.18, hd - 0.02), V(hw, h, hd + 0.06), 1), M.jWoodDark, m);
  // gable triangles + sloped tiled roof (two quads, overhanging eaves)
  b.add(tri(V(-hw, h, -hd), V(-hw, h, hd), V(-hw, h + rh, 0)), M.jWood, m);
  b.add(tri(V(hw, h, hd), V(hw, h, -hd), V(hw, h + rh, 0)), M.jWood, m);
  b.add(quad(V(-hw - o, h - 0.15, hd + o), V(hw + o, h - 0.15, hd + o), V(hw + o, h + rh, 0), V(-hw - o, h + rh, 0), 3, 2), M.jRoof, m);
  b.add(quad(V(hw + o, h - 0.15, -hd - o), V(-hw - o, h - 0.15, -hd - o), V(-hw - o, h + rh, 0), V(hw + o, h + rh, 0), 3, 2), M.jRoof, m);
  b.add(boxGeo(V(-hw - o, h + rh - 0.08, -0.12), V(hw + o, h + rh + 0.08, 0.12), 2), M.jRoof, m); // ridge beam
  // paper windows (white, framed) + sliding door on the front
  const win = (cx: number, wy0: number, wy1: number) => {
    b.add(quad(V(cx - 0.55, wy0, hd + 0.03), V(cx + 0.55, wy0, hd + 0.03), V(cx + 0.55, wy1, hd + 0.03), V(cx - 0.55, wy1, hd + 0.03)), M.paper, m);
    b.add(boxGeo(V(cx - 0.62, wy0 - 0.07, hd + 0.01), V(cx + 0.62, wy0, hd + 0.06), 1), M.jWoodDark, m);
    b.add(boxGeo(V(cx - 0.62, wy1, hd + 0.01), V(cx + 0.62, wy1 + 0.07, hd + 0.06), 1), M.jWoodDark, m);
  };
  win(-hw * 0.5, 1.0, 2.0);
  win(hw * 0.5, 1.0, 2.0);
  b.add(quad(V(-0.55, 0.35, hd + 0.03), V(0.55, 0.35, hd + 0.03), V(0.55, 2.3, hd + 0.03), V(-0.55, 2.3, hd + 0.03)), M.jWoodDark, m); // sliding door
  b.add(boxGeo(V(-0.62, 2.3, hd + 0.01), V(0.62, 2.42, hd + 0.06), 1), M.jWoodDark, m);
}

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight; private fill: THREE.DirectionalLight;
  private officeLamp: THREE.PointLight; // warm lamp over the office desks (the interior has no sky light)
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#b8d0ec", 25, 600);
  private sunDisc: THREE.Sprite; private sunHalo: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private clouds: THREE.Mesh[] = [];
  private birds: { g: THREE.Group; wl: THREE.Mesh; wr: THREE.Mesh; r: number; y: number; a0: number }[] = [];
  private briefcase: THREE.Group;
  private stone: THREE.Mesh;
  private ripples: THREE.Mesh[] = [];
  private mushroom: THREE.Group;
  private winIntact: THREE.Group;
  private winCracked: THREE.Group;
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
    // warm point light over the office desks (FIX pattern from the kitchen lamp: the
    // interior read dark purple without it — it only reaches ~10 m, so the street
    // (40 m away) never sees it)
    this.officeLamp = new THREE.PointLight("#ffb36b", 8, 10, 1.5);
    this.officeLamp.position.set(42, 3.2, -28);
    R.add(this.hemi, this.sun, this.sun.target, this.fill, this.fill.target, this.officeLamp);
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

    // ---- static world materials ----
    const b = new Batch();
    M.ground = lam("ymGround", () => ({ color: "#5da244" }));
    M.road = lam("ymRoad", () => ({ color: "#a08a68" })); // packed-earth street, raised 0.05
    M.woodFloor = lam("ymWoodFloor", () => ({ color: "#b08a5e" }));
    M.jWood = lam("ymJWood", () => ({ color: "#c8a06a" })); // Japanese house timber walls
    M.jWoodDark = lam("ymJWoodDark", () => ({ color: "#6e4b33" }));
    M.jRoof = lam("ymJRoof", () => ({ color: "#3b3f52" })); // dark tiled roofs
    M.paper = lam("ymPaper", () => ({ color: "#f4f1ea" })); // paper windows / sliding doors
    M.stone = lam("ymStone", () => ({ color: "#9a9a96" }));
    M.concrete = lam("ymConcrete", () => ({ color: "#b7b4ad" }));
    M.concreteDark = lam("ymConcreteDark", () => ({ color: "#8a8578" }));
    M.water = lam("ymWater", () => ({ color: "#3a7ab8" })); // the sea at the docks + the pond
    M.pondWater = lam("ymPondWater", () => ({ color: "#4a90c2" }));
    M.iron = lam("ymIron", () => ({ color: "#3a3a40" }));
    M.trainGreen = lam("ymTrainGreen", () => ({ color: "#2f5f4a" }));
    M.trainRoof = lam("ymTrainRoof", () => ({ color: "#5a5a52" }));
    M.glass = lam("ymGlass", () => ({ color: "#b8d0ec" }));
    M.glassWarm = lam("ymGlassWarm", () => ({ color: "#ffd98a" }));
    M.white = lam("ymWhite", () => ({ color: "#f4f1ea" }));
    M.deskWood = lam("ymDeskWood", () => ({ color: "#8a6a4a" }));
    M.leather = lam("ymLeather", () => ({ color: "#6e4b33" }));
    M.shipHull = lam("ymShipHull", () => ({ color: "#4a3a30" }));
    M.shipDeck = lam("ymShipDeck", () => ({ color: "#8a6a4a" }));
    M.funnel = lam("ymFunnel", () => ({ color: "#b8643a" }));
    M.dirt = lam("ymDirt", () => ({ color: "#7a5c40" }));
    M.cloudGrey = lam("ymCloudGrey", () => ({ color: "#d8d8d8" }));
    M.cloudShadow = lam("ymCloudShadow", () => ({ color: "#b0b0b8" }));

    b.add(quadUp(-90, 90, -90, 110, 40, 60), M.ground); // grass ground y=0
    b.add(quadUp(-24, 34, -6, 6, 14, 3, 0.05), M.road); // Hiroshima street, packed earth
    b.add(quadUp(34, 50, -34, -22, 4, 3, 0.05), M.woodFloor); // office wooden floor, raised 0.05
    b.add(quadUp(-54, -30, -19, -15, 6, 1, 0.08), M.concrete); // station platform, raised 0.08
    b.add(quadUp(34, 70, -20, 20, 8, 8, 0.04), M.concrete); // the quay at the docks, raised 0.04
    b.add(quadUp(36, 90, -20, 20, 10, 8, 0.02), M.water); // the sea beyond the quay
    b.add(quadUp(POND[0] - 6, POND[0] + 6, POND[2] - 6, POND[2] + 6, 3, 3, 0.07), M.pondWater); // the pond, raised 0.07
    b.add(quadUp(24, 36, 40, 48, 3, 2, 0.05), M.road); // garden path, raised 0.05

    // ---- Hiroshima street: two rows of wooden Japanese houses (fronts on the road) ----
    const hb = new Batch();
    for (const [x, z, yaw] of [
      [-20, 10, Math.PI], [-11, 10, Math.PI], [-2, 10, Math.PI], [7, 10, Math.PI], [16, 10, Math.PI], [25, 10, Math.PI],
      [-18, -10, 0], [-9, -10, 0], [0, -10, 0], [9, -10, 0], [18, -10, 0], [27, -10, 0],
    ] as const) jHouse(hb, M, x, z, yaw, 7 + ((x * 7) % 3), 6, 3.2 + (Math.abs(x) % 2) * 0.4);
    // the garden house (old Yamaguchi's home, golden hour) — set back 9 m behind the
    // bench (FIX: at 5 m it filled the whole S8a frame as a giant orange wall)
    jHouse(hb, M, GARDEN[0], GARDEN[2] - 9, 0, 8, 6, 3.4);
    hb.build(R);

    // ---- the docks: a moored oil tanker (hull + deck + funnel + masts + bridge) ----
    b.add(boxAt(10, 1.6, 3.2, 42, 0.8, 4), M.shipHull); // hull
    b.add(boxAt(10.4, 0.3, 3.5, 42, 1.7, 4), M.shipDeck); // deck
    b.add(boxAt(1.6, 1.4, 2.4, 45.5, 2.5, 4), M.white); // bridge house
    b.add(boxAt(0.9, 2.2, 0.9, 40, 2.8, 4), M.funnel); // funnel
    for (const mx of [38, 44]) b.add(boxAt(0.12, 4.5, 0.12, mx, 4, 4), M.iron); // masts
    b.add(boxAt(2.2, 0.5, 2.2, 38, 1.95, 4), M.iron); // deck cargo (oil drums)
    // crates + barrels on the quay
    for (let i = 0; i < 4; i++) b.add(boxAt(0.7, 0.7, 0.7, 35 + i * 0.9, 0.4, -4 + (i % 2) * 1.2), M.deskWood);
    for (let i = 0; i < 3; i++) {
      const barrel = new THREE.CylinderGeometry(0.35, 0.35, 0.9, 16);
      barrel.translate(36 + i * 0.9, 0.5, 6);
      b.add(barrel, M.iron);
    }
    // ---- the air-raid shelter: concrete walls + roof slab + benches (open front, +z) ----
    b.add(boxAt(5, 2.6, 0.3, -48, 1.3, -30.5), M.concrete); // back wall
    b.add(boxAt(0.3, 2.6, 4, -50.5, 1.3, -28.5), M.concrete); // left wall
    b.add(boxAt(0.3, 2.6, 4, -45.5, 1.3, -28.5), M.concrete); // right wall
    b.add(boxAt(5.6, 0.3, 4.6, -48, 2.75, -28.5), M.concreteDark); // roof slab
    b.add(boxAt(4.2, 0.12, 0.6, -48, 0.55, -29.8), M.deskWood); // bench
    b.add(boxAt(4.2, 0.12, 0.6, -48, 0.55, -27.2), M.deskWood); // bench
    // ---- the train: green passenger carriage + roof + windows + wheels + door ----
    b.add(boxAt(20, 2.6, 2.6, -42, 1.7, -21), M.trainGreen); // carriage body
    b.add(boxAt(20.4, 0.3, 2.9, -42, 3.15, -21), M.trainRoof); // roof
    for (let i = 0; i < 6; i++) b.add(quad(V(-50.5 + i * 3.2, 1.9, -19.68), V(-49.2 + i * 3.2, 1.9, -19.68), V(-49.2 + i * 3.2, 2.7, -19.68), V(-50.5 + i * 3.2, 2.7, -19.68)), M.glassWarm); // lit windows
    b.add(boxAt(1.0, 2.2, 0.15, -40, 1.5, -19.68), M.iron); // the door Yamaguchi boards through
    for (const wx of [-50, -46, -42, -38, -34]) {
      const wheel = new THREE.CylinderGeometry(0.45, 0.45, 0.2, 14);
      wheel.rotateX(Math.PI / 2);
      wheel.translate(wx, 0.45, -19.8);
      b.add(wheel, M.iron);
    }
    b.add(boxAt(22, 0.15, 0.4, -42, 0.1, -21), M.iron); // rails
    // platform lamp posts
    for (const lx of [-52, -36]) {
      b.add(boxAt(0.12, 3.2, 0.12, lx, 1.6, -16), M.iron);
      b.add(boxAt(0.5, 0.3, 0.5, lx, 3.3, -16), M.glassWarm);
    }
    // ---- the Mitsubishi office interior: walls + windows + desks + papers + clock + sign ----
    b.add(boxAt(16, 4.2, 0.2, OFFICE[0], 2.1, -34.1), M.jWood); // back wall (plastered timber)
    b.add(boxAt(0.2, 4.2, 12, 34, 2.1, -28), M.jWood); // left wall
    b.add(boxAt(0.2, 4.2, 12, 50, 2.1, -28), M.jWood); // right wall
    b.add(boxAt(16, 4.2, 0.2, OFFICE[0], 2.1, -21.9), M.jWood); // front wall (behind the camera)
    // desks: 4 clerk desks + the boss's bigger desk + chairs + papers
    const desk = (x: number, z: number, w: number, d: number) => {
      b.add(boxAt(w, 0.1, d, x, 0.8, z), M.deskWood);
      for (const [lx, lz] of [[-w / 2 + 0.08, -d / 2 + 0.08], [w / 2 - 0.08, -d / 2 + 0.08], [-w / 2 + 0.08, d / 2 - 0.08], [w / 2 - 0.08, d / 2 - 0.08]] as const)
        b.add(boxAt(0.09, 0.8, 0.09, x + lx, 0.4, z + lz), M.jWoodDark);
      b.add(boxAt(0.4, 0.02, 0.55, x - w / 4, 0.87, z), M.white); // papers
      b.add(boxAt(0.3, 0.02, 0.4, x + w / 4, 0.87, z + 0.1), M.white);
      b.add(boxAt(0.45, 0.45, 0.1, x, 0.55, z + d / 2 + 0.3), M.leather); // chair back
      b.add(boxAt(0.45, 0.08, 0.45, x, 0.45, z + d / 2 + 0.1), M.leather); // chair seat
    };
    desk(40, -31, 1.6, 0.9); desk(42, -31.5, 1.6, 0.9); desk(38.5, -30, 1.6, 0.9); desk(48, -31, 1.6, 0.9); desk(36.5, -30.5, 1.6, 0.9);
    desk(BOSS_DESK[0], BOSS_DESK[2], 2.2, 1.1); // the boss's desk (bigger)
    b.add(boxAt(0.5, 0.02, 0.7, BOSS_DESK[0], 0.87, BOSS_DESK[2]), M.white); // the boss's papers
    // wall clock on the back wall (round, high-segment)
    const clock = new THREE.CylinderGeometry(0.35, 0.35, 0.06, 24);
    clock.rotateX(Math.PI / 2);
    clock.translate(42, 3.4, -33.95);
    b.add(clock, M.white);
    // "MITSUBISHI" sign on the office's SOUTH face (the street side, facing +z).
    // FIX (still review): it was on the back wall (z=-34, y 3.9-4.6) and peeked OVER
    // the 4.2 m front wall in the S7b exterior wide, floating as a black bar in the sky.
    const signTex = ctex("ymSign", 512, 96, (g) => {
      g.fillStyle = "#2a2a30"; g.fillRect(0, 0, 512, 96);
      g.fillStyle = "#f4f1ea"; g.font = "bold 44px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle";
      g.fillText("MITSUBISHI", 256, 50);
    });
    // FIX (still cloud-1700): was 7 m wide (x 34.6-41.6) — at ~9 m from the S7b camera
    // and nearly edge-on, only "M…" fit in frame. Now 2 m wide (aspect matches the
    // 512x96 texture), fully visible in S7b without moving the camera or the cloud.
    b.add(quad(V(34.6, 3.0, -21.75), V(36.6, 3.0, -21.75), V(36.6, 3.375, -21.75), V(34.6, 3.375, -21.75)),
      lam("ymSign", () => ({ map: signTex })));
    // windows on the office south face (so the S7b exterior is not a blank tan box)
    for (const wx of [37, 47.5]) {
      b.add(quad(V(wx - 0.8, 1.8, -21.75), V(wx + 0.8, 1.8, -21.75), V(wx + 0.8, 3.0, -21.75), V(wx - 0.8, 3.0, -21.75)), M.glass);
      b.add(boxAt(1.8, 0.1, 0.06, wx, 1.75, -21.75), M.jWoodDark);
    }
    // filing cabinet + a stack of ledgers by the wall
    b.add(boxAt(1.0, 1.8, 0.6, 35, 0.9, -33.4), M.iron);
    for (let i = 0; i < 3; i++) b.add(boxAt(0.5, 0.12, 0.35, 48.5, 0.1 + i * 0.13, -33.2), M.leather);
    // ---- the ditch beside the pond (dark trench + earth banks) ----
    b.add(boxAt(3.5, 0.3, 1.2, DITCH[0], 0.02, DITCH[2]), M.dirt); // the trench floor (dark, low)
    b.add(boxAt(3.7, 0.25, 0.5, DITCH[0], 0.14, DITCH[2] - 0.85), M.ground); // bank
    b.add(boxAt(3.7, 0.25, 0.5, DITCH[0], 0.14, DITCH[2] + 0.85), M.ground); // bank
    // ---- the concrete office block (S6b, exterior): grey 2-storey block + window rows ----
    b.add(boxAt(8, 6, 5, -30, 3, 30), M.concrete);
    b.add(boxAt(8.4, 0.3, 5.4, -30, 6.1, 30), M.concreteDark); // roof slab
    for (let fl = 0; fl < 2; fl++) for (let i = 0; i < 4; i++)
      b.add(quad(V(-32.6 + i * 1.8, 1.4 + fl * 2.4, 27.47), V(-31.6 + i * 1.8, 1.4 + fl * 2.4, 27.47), V(-31.6 + i * 1.8, 2.4 + fl * 2.4, 27.47), V(-32.6 + i * 1.8, 2.4 + fl * 2.4, 27.47)), M.glass);
    // ---- the garden bench (old Yamaguchi sits here) + a stone lantern ----
    b.add(boxAt(1.8, 0.1, 0.5, GARDEN[0], 0.55, GARDEN[2]), M.deskWood); // bench seat
    b.add(boxAt(1.8, 0.5, 0.08, GARDEN[0], 0.85, GARDEN[2] - 0.28), M.deskWood); // bench back
    for (const lx of [-0.8, 0.8]) b.add(boxAt(0.08, 0.55, 0.45, GARDEN[0] + lx, 0.28, GARDEN[2]), M.jWoodDark);
    b.add(boxAt(0.4, 0.9, 0.4, GARDEN[0] + 3.5, 0.45, GARDEN[2] + 1.5), M.stone); // lantern base
    b.add(boxAt(0.55, 0.3, 0.55, GARDEN[0] + 3.5, 1.05, GARDEN[2] + 1.5), M.stone); // lantern top
    b.add(boxAt(0.3, 0.25, 0.3, GARDEN[0] + 3.5, 1.3, GARDEN[2] + 1.5), M.glassWarm); // lantern light
    b.build(R);

    // ---- office windows: intact glass vs CRACKED glass (swapped at the second flash) ----
    const crackTex = () => ctex("ymCrack", 256, 256, (g) => {
      g.fillStyle = "#a8c0d8"; g.fillRect(0, 0, 256, 256);
      g.strokeStyle = "rgba(255,255,255,0.9)"; g.lineWidth = 3; g.lineCap = "round";
      const crack = (x0: number, y0: number) => {
        let x = x0, y = y0;
        g.beginPath(); g.moveTo(x, y);
        for (let k = 0; k < 6; k++) { x += (Math.sin(k * 7.3 + x0) * 40); y += 30; g.lineTo(x, y); }
        g.stroke();
      };
      crack(128, 10); crack(60, 30); crack(190, 20); crack(100, 60);
      g.strokeStyle = "rgba(255,255,255,0.6)"; g.lineWidth = 1.5;
      for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(128, 120); g.lineTo(20 + i * 28, 240); g.stroke(); }
    });
    this.winIntact = new THREE.Group();
    this.winCracked = new THREE.Group();
    for (const wx of [38, 42, 46]) {
      const pane = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.6),
        twoTone(new THREE.MeshLambertMaterial({ color: "#b8d0ec" }), 0.15));
      pane.position.set(wx, 2.4, -33.98);
      this.winIntact.add(pane);
      const cracked = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.6),
        twoTone(new THREE.MeshLambertMaterial({ map: crackTex() }), 0.15));
      cracked.position.set(wx, 2.4, -33.98);
      this.winCracked.add(cracked);
      // window frames (shared, always visible)
      const frame = new THREE.Group();
      const fm = twoTone(new THREE.MeshLambertMaterial({ color: "#6e4b33" }), 0.15);
      const top = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.1, 0.06), fm); top.position.set(wx, 3.25, -33.95);
      const bot = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.1, 0.06), fm); bot.position.set(wx, 1.55, -33.95);
      const mid = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.6, 0.06), fm); mid.position.set(wx, 2.4, -33.95);
      frame.add(top, bot, mid);
      R.add(frame);
    }
    R.add(this.winIntact, this.winCracked);

    // ---- the briefcase (tas kerja): rides with Yamaguchi, then lies where he fell ----
    {
      this.briefcase = new THREE.Group();
      const caseMat = twoTone(new THREE.MeshLambertMaterial({ color: "#6e4b33" }), 0.15);
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.32, 0.12), caseMat);
      body.castShadow = true;
      this.briefcase.add(body);
      const handle = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.02, 6, 12, Math.PI), caseMat);
      handle.position.y = 0.18;
      this.briefcase.add(handle);
      R.add(this.briefcase);
    }

    // ---- the pond stone (drops at "pond" 1290f) + 3 ripple rings ----
    {
      this.stone = new THREE.Mesh(new THREE.SphereGeometry(0.25, 12, 8),
        twoTone(new THREE.MeshLambertMaterial({ color: "#8a8578" }), 0.15));
      this.stone.position.set(POND[0], 3, POND[2]);
      this.stone.visible = false;
      R.add(this.stone);
      for (let i = 0; i < 3; i++) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.05, 8, 48),
          new THREE.MeshBasicMaterial({ color: "#e8f4ff", transparent: true, opacity: 0 }));
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(POND[0], 0.1, POND[2]);
        this.ripples.push(ring);
        R.add(ring);
      }
    }

    // ---- the mushroom cloud FAR away (tasteful: light grey smoke rising, never gore) ----
    {
      this.mushroom = new THREE.Group();
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(3, 6, 18, 12), M.cloudShadow);
      stem.position.y = 9;
      this.mushroom.add(stem);
      const capParts: [number, number, number, number][] = [
        [0, 20, 0, 7], [-5, 18, 1, 5], [5, 18, -1, 5], [0, 23, 0, 5.5], [-3, 21, -3, 4], [3, 21, 3, 4],
      ];
      for (const [cx, cy, cz, cr] of capParts) {
        const s = new THREE.Mesh(new THREE.SphereGeometry(cr, 14, 10), M.cloudGrey);
        s.position.set(cx, cy, cz);
        this.mushroom.add(s);
      }
      this.mushroom.position.set(CLOUD[0], CLOUD[1] - 30, CLOUD[2]);
      this.mushroom.visible = false;
      R.add(this.mushroom);
    }

    // ---- grass: REAL GRASS — thin blades standing from the ground, never cones/pyramids ----
    {
      const pos: number[] = [], col: number[] = [];
      let seed = 7;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const inBuilding = (x: number, z: number) =>
        (x > -24 && x < 34 && z > -6 && z < 6) || // the Hiroshima street
        (x > 34 && x < 50 && z > -34 && z < -22) || // the office floor
        (x > -54 && x < -30 && z > -19 && z < -15) || // the station platform
        (x > -48 && x < -36 && z > 28 && z < 40) || // the pond
        (x > 34 && z > -20 && z < 20) || // the docks + the sea
        (x > -52 && x < -44 && z > -31 && z < -25) || // the shelter
        (x > 24 && x < 36 && z > 40 && z < 48); // the garden path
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
      for (let i = 0; i < 260; i++) {
        const x = -60 + rnd() * 120, z = -50 + rnd() * 110;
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

    // ---- trees: MANY, round sphere canopies — street, pond ring, station, office, garden ----
    // Camera safety (Video 17 lesson): every trunk is >= 5 m from every camera path.
    {
      const trunks: THREE.BufferGeometry[] = [], leaves: THREE.BufferGeometry[] = [];
      let seed = 17;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const spots: [number, number, number][] = [
        [-18, 15, 9], [18, 15, 10], [-18, -15, 9], [18, -15, 10], // street corners
        [-26, 13, 9], [26, -14, 9], [24, -16, 10], [-24, 16, 9], // street ends
        [-54, 34, 10], [-54, 26, 9], [-50, 24, 10], [-34, 24, 9], // pond ring (never on the camera/south side)
        [-30, 34, 10], [-28, 44, 9], [-52, 42, 10],
        [-56, -30, 9], [-56, -14, 10], [-28, -34, 9], [-28, -8, 10], [-58, -20, 9], // shelter + station
        [22, -38, 10], [55, -38, 9], [24, -20, 9], // office (FIX still cloud-1700: (32,-38) canopy crossed the S7b left edge as a cut green blob; (52,-38) slivered the right edge at the shot start — both moved fully out of the S7b frame)
        [20, 44, 9], [40, 44, 10], [22, 54, 9], [38, 52, 10], [18, 50, 9], // garden
      ];
      spots.forEach(([x, z, h], i) => addTree(trunks, leaves, x, z, h, i * 2.3 + 4));
      for (let i = 0; i < 10; i++) { // far tree line
        const a = (i / 10) * Math.PI * 2;
        addTree(trunks, leaves, Math.cos(a) * 78, 10 + Math.sin(a) * 85, 11 + (i % 3) * 2, i * 3.3 + 5);
      }
      const trunkMat = twoTone(new THREE.MeshLambertMaterial({ color: "#8f5d3b" }), 0.15);
      const leafMat = twoTone(new THREE.MeshLambertMaterial({ color: "#2f6b28" }), 0.15);
      const tm = new THREE.Mesh(mergeGeometries(trunks)!, trunkMat);
      const lm = new THREE.Mesh(mergeGeometries(leaves)!, leafMat);
      tm.castShadow = lm.castShadow = true; tm.receiveShadow = lm.receiveShadow = true;
      R.add(tm, lm);
    }

    // ---- rocks: grey flattened boulders near the pond + along the street, raised 0.06 ----
    {
      const parts: THREE.BufferGeometry[] = [];
      let seed = 41;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let i = 0; i < 12; i++) {
        const x = -50 + rnd() * 16, z = 26 + rnd() * 16;
        const s = new THREE.SphereGeometry(0.35 + rnd() * 0.4, 10, 8);
        s.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.06, z), new THREE.Quaternion(), new THREE.Vector3(1, 0.55, 1)));
        parts.push(s);
      }
      for (let i = 0; i < 6; i++) {
        const x = -22 + rnd() * 44, z = (rnd() < 0.5 ? -1 : 1) * (7 + rnd() * 2);
        const s = new THREE.SphereGeometry(0.3 + rnd() * 0.3, 10, 8);
        s.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.06, z), new THREE.Quaternion(), new THREE.Vector3(1, 0.55, 1)));
        parts.push(s);
      }
      const rockMat = twoTone(new THREE.MeshLambertMaterial({ color: "#9a9a96" }), 0.15);
      const rocks = new THREE.Mesh(mergeGeometries(parts)!, rockMat);
      rocks.castShadow = rocks.receiveShadow = true;
      R.add(rocks);
    }

    // ---- flowers in the garden + along the street ----
    {
      const parts: [THREE.BufferGeometry[], string][] = [[[], "#c8352c"], [[], "#e8c33a"], [[], "#7b5ac9"]];
      let seed = 91;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let i = 0; i < 24; i++) {
        const inGarden = rnd() < 0.5;
        const x = inGarden ? 24 + rnd() * 12 : -20 + rnd() * 40;
        const z = inGarden ? 40 + rnd() * 6 : (rnd() < 0.5 ? -1 : 1) * (6.5 + rnd() * 1.5);
        const h = 0.35 + rnd() * 0.15;
        const head = new THREE.SphereGeometry(0.09, 8, 6);
        head.applyMatrix4(new THREE.Matrix4().makeTranslation(x, 0.06 + h, z));
        parts[Math.floor(rnd() * 3)][0].push(head);
      }
      parts.forEach(([list, col]) => {
        if (!list.length) return;
        const m = new THREE.Mesh(mergeGeometries(list)!, twoTone(new THREE.MeshLambertMaterial({ color: col }), 0.15));
        R.add(m);
      });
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
    // ---- the briefcase: carried while walking, lying on the ground after the throw, gone after ----
    // FIX (still review): hidden in the hook close-up (f < 90) — at (0.35,0.75,1.25) it stood
    // 2 m from the S1a camera and filled a third of the frame as a giant brown box.
    if (f < 90) {
      this.briefcase.visible = false;
    } else if (f < FLASH_W) {
      this.briefcase.visible = true;
      this.briefcase.rotation.set(0, 0, 0);
      if (f < 153) this.briefcase.position.set(0.35, 0.75, 1.25); // at his side in the hook
      else if (f < 300) this.briefcase.position.set(-9.65, 0.75, 1.25); // at the walk start
      else { const w = walkAt(f); this.briefcase.position.set(w.x + 0.35, 0.75, w.z + 0.25); }
    } else if (f < 637) {
      this.briefcase.visible = true; // S3b: it lies where he fell (he never picks it up again)
      this.briefcase.position.set(7.5, 0.18, 2.6); // FIX: was (9.5,0.18,2) — 26° off the S3b camera axis, out of the narrow 9:16 frame
      this.briefcase.rotation.set(0, 0.5, Math.PI / 2);
    } else {
      this.briefcase.visible = false;
    }
    // ---- the stone drops in the pond at "pond" (1290f) ----
    const dropping = f >= POND_W && f < POND_W + 15;
    this.stone.visible = id === 6 && f >= POND_W;
    if (this.stone.visible) {
      this.stone.position.y = dropping ? 3 - ((f - POND_W) / 15) * 2.9 : 0.1;
    }
    // ---- the ripple rings expand + fade with distance (the blast fading, made visible) ----
    const ru = rippleU(f);
    this.ripples.forEach((ring, i) => {
      const u = clamp01((ru - i * 0.22) / 0.78);
      ring.visible = id === 6 && u > 0.005;
      ring.scale.setScalar(0.3 + u * 5.5);
      (ring.material as THREE.MeshBasicMaterial).opacity = 0.85 * (1 - u);
    });
    // ---- the mushroom cloud grows far away after the second flash ----
    // FIX (still review): at (90,40,-140) scale 0.3+0.7u it read as a tiny grey puff.
    const mu = mushroomU(f);
    this.mushroom.visible = f >= WHITE;
    this.mushroom.scale.setScalar(0.8 + 1.2 * mu);
    // ---- the office windows crack at the second flash and stay cracked ----
    const cracked = windowsCracked(f);
    this.winIntact.visible = !cracked;
    this.winCracked.visible = cracked;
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
    void tau; void smooth; void clamp01; void D0;
    return focus;
  }
}
