// Meat Shower — EASY-RENDER version (MeatShowerEasy, 720x1280, 30 fps, 2707 frames).
// A Kentucky farm in 1876: farmhouse with a wooden porch (Mrs. Crouch makes soap there),
// a red barn + silo, a wide grass field where red meat chunks fall from the sky, split-rail
// fences (meat sticks to them), a wagon, a swing set, a small museum with a newspaper
// headline board, MANY trees, grass tufts, rocks, flowers, clouds, circling vultures and
// birds. No DOF, no bloom, MSAA 0, shadow map 1024. Anti-flicker: grass / rocks / paths sit
// 0.05-0.1 m above the ground plane, never coplanar; falling chunks fade in over 6 f at the
// top of the sky and the meat blanket fades in over ~170 f (no pop-in anywhere).
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Batch, V, lam, house, quad, boxGeo } from "./build";
import { ctex } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage, SU_SWING } from "./cast";
import { FPS, D0, SHOTS, HOUSE, PORCH, BARN, SWING_POS, MUSEUM, camAt, V3, smooth, clamp01, ShotDef,
  MEAT_N, meatAt, blanketU, VULT_N, vultureAt, HOOK_N, hookMeatAt } from "./story";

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

/** one cartoon tree: tapered trunk + 3 canopy lobes, merged into the given batches */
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

const swingGeo = (() => { const g = new THREE.PlaneGeometry(700 * SU_SWING, 2300 * SU_SWING); g.translate(0, -(1150 - 20) * SU_SWING, 0); return g; })();

/** deterministic hash in [0, 1) */
const hh = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

/** REAL MEAT, not a crystal: an irregular fleshy lump — a sphere whose vertices are displaced by
 *  direction-based pseudo-noise (deterministic per seed, so coincident pole vertices stay welded).
 *  No flat facets, no geometric regularity: it reads as a chunk of raw meat in 1 second. */
const meatLumpGeo = (seed: number): THREE.BufferGeometry => {
  const g = new THREE.SphereGeometry(1, 16, 12);
  const pos = g.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const n = v.clone().normalize();
    const d = 1
      + 0.18 * Math.sin(n.x * 3.1 + seed * 1.7) * Math.sin(n.y * 2.7 + seed * 2.3)
      + 0.12 * Math.sin(n.z * 4.3 + seed * 0.9) * Math.sin(n.x * 2.1 + seed * 3.1)
      + 0.08 * Math.sin((n.x + n.y + n.z) * 5.0 + seed);
    v.copy(n).multiplyScalar(d);
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
};

/** raw-meat skin: pinkish-red flesh, darker maroon patches, white fat veins and marbling.
 *  Painted once on a canvas; the instance colours only tint it lightly so the texture stays readable. */
const meatTex = () => ctex("meatTex", 256, 256, (g, r) => {
  g.fillStyle = "#c65a4e"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 16; i++) { // darker maroon patches
    const x = r() * 256, y = r() * 256, rad = 18 + r() * 34;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, "rgba(140, 52, 40, 0.55)"); gr.addColorStop(1, "rgba(140, 52, 40, 0)");
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill();
  }
  for (let i = 0; i < 10; i++) { // lighter pink areas
    const x = r() * 256, y = r() * 256, rad = 14 + r() * 26;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, "rgba(224, 122, 102, 0.5)"); gr.addColorStop(1, "rgba(224, 122, 102, 0)");
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill();
  }
  g.lineCap = "round";
  for (let i = 0; i < 9; i++) { // white fat veins, wavy across the lump
    const y0 = 20 + r() * 216;
    g.strokeStyle = `rgba(245, 232, 214, ${0.55 + r() * 0.35})`;
    g.lineWidth = 3 + r() * 5;
    g.beginPath(); g.moveTo(-10, y0);
    g.bezierCurveTo(70, y0 + (r() - 0.5) * 60, 170, y0 + (r() - 0.5) * 60, 266, y0 + (r() - 0.5) * 40);
    g.stroke();
  }
  for (let i = 0; i < 12; i++) { // small white fat flecks
    g.fillStyle = "rgba(245, 232, 214, 0.8)";
    g.beginPath(); g.ellipse(r() * 256, r() * 256, 3 + r() * 6, 2 + r() * 4, r() * 3, 0, Math.PI * 2); g.fill();
  }
});

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private swing: Actor;
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight; private fill: THREE.DirectionalLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#b8d0ec", 25, 600);
  private sunDisc: THREE.Sprite; private sunHalo: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private clouds: THREE.Mesh[] = [];
  private meat: THREE.InstancedMesh;
  private hookMeat: THREE.InstancedMesh;
  private blanketMat: THREE.MeshLambertMaterial;
  private vultures: { g: THREE.Group; wl: THREE.Mesh; wr: THREE.Mesh }[] = [];
  private birds: { g: THREE.Group; wl: THREE.Mesh; wr: THREE.Mesh; r: number; y: number; a0: number }[] = [];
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

    // ---- static world: ground, dirt path, porch, fences, wagon, swing frame, museum board ----
    const b = new Batch();
    M.ground = lam("msGround", () => ({ color: "#5da244" }));
    M.dirt = lam("msDirt", () => ({ color: "#a8845c" }));
    M.wood = lam("msWood", () => ({ color: "#8a6a4a" }));
    M.woodDark = lam("msWoodDark", () => ({ color: "#6e4b33" }));
    M.iron = lam("msIron", () => ({ color: "#3a3a40" }));
    M.silo = lam("msSilo", () => ({ color: "#b8b8bc" }));
    M.board = lam("msBoard", () => ({ color: "#efe8d8" }));
    b.add(quadUp(-90, 90, -90, 110, 40, 60), M.ground); // grass ground y=0
    b.add(quadUp(-1.6, 1.6, -11, 32, 1, 12, 0.05), M.dirt); // dirt path porch -> field, raised 0.05 (anti z-fight)
    b.add(quadUp(-9, 9, -14, 0, 5, 4, 0.05), M.dirt); // dirt yard in front of the house, raised 0.05
    // ---- porch: deck, steps, posts, slanted roof (in front of the farmhouse, z -12.3..-10.8) ----
    b.add(boxGeo(V(-4.5, 0, -12.3), V(4.5, 0.18, -10.8), 2), M.wood); // deck, top y 0.18
    b.add(boxGeo(V(-1.1, 0, -10.8), V(1.1, 0.09, -10.3), 2), M.woodDark); // step
    b.add(boxGeo(V(-1.1, 0, -10.3), V(1.1, 0.05, -9.9), 2), M.woodDark); // step
    for (const [px, pz] of [[-4.2, -11.1], [4.2, -11.1], [-4.2, -12.1], [4.2, -12.1]] as const) {
      const post = new THREE.CylinderGeometry(0.09, 0.11, 2.9, 8);
      post.applyMatrix4(new THREE.Matrix4().makeTranslation(px, 0.18 + 1.45, pz));
      b.add(post, M.woodDark);
    }
    b.add(boxAt(10, 0.12, 2.4, 0, 3.1, -11.7, -0.12, 0, 0), M.wood); // porch roof slab, slightly slanted
    // ---- soap kettle on the porch (Mrs. Crouch makes soap here) + firewood + bucket ----
    const pot = new THREE.CylinderGeometry(0.42, 0.32, 0.5, 14);
    pot.applyMatrix4(new THREE.Matrix4().makeTranslation(-2.6, 0.18 + 0.25, -11.4));
    b.add(pot, M.iron);
    const rim = new THREE.CylinderGeometry(0.46, 0.46, 0.08, 14);
    rim.applyMatrix4(new THREE.Matrix4().makeTranslation(-2.6, 0.18 + 0.5, -11.4));
    b.add(rim, M.iron);
    for (let i = 0; i < 3; i++) {
      const log = new THREE.CylinderGeometry(0.09, 0.09, 0.9, 8);
      log.rotateX(Math.PI / 2);
      log.applyMatrix4(new THREE.Matrix4().makeTranslation(-3.6, 0.18 + 0.1 + i * 0.17, -11.5));
      b.add(log, M.woodDark);
    }
    const bucket = new THREE.CylinderGeometry(0.22, 0.18, 0.4, 12);
    bucket.applyMatrix4(new THREE.Matrix4().makeTranslation(2.8, 0.18 + 0.2, -11.3));
    b.add(bucket, M.wood);
    // ---- split-rail fences: yard fence (gap at the gate x -2..2), side + back fences ----
    const fenceRun = (x0: number, z0: number, x1: number, z1: number) => {
      const alongX = z0 === z1, len = alongX ? x1 - x0 : z1 - z0, n = Math.max(1, Math.round(len / 2.5));
      for (let i = 0; i <= n; i++) {
        const u = i / n, px = x0 + (x1 - x0) * u, pz = z0 + (z1 - z0) * u;
        b.add(boxAt(0.14, 1.25, 0.14, px, 0.62, pz), M.woodDark);
      }
      for (const ry of [0.55, 0.95]) {
        if (alongX) b.add(boxAt(len, 0.1, 0.1, (x0 + x1) / 2, ry, z0), M.wood);
        else b.add(boxAt(0.1, 0.1, len, x0, ry, (z0 + z1) / 2), M.wood);
      }
    };
    fenceRun(-20, 6, -2, 6); fenceRun(2, 6, 20, 6); // front fence with a gate gap
    fenceRun(-20, 6, -20, 40); fenceRun(20, 6, 20, 40); // sides
    fenceRun(-20, 40, 20, 40); // back fence
    // ---- wagon by the barn (bed along x, shafts toward the field) ----
    b.add(boxAt(2.4, 0.35, 1.5, -16, 0.95, -14), M.wood); // bed
    b.add(boxAt(2.4, 0.3, 0.08, -16, 1.25, -14.75), M.woodDark); // side rail
    b.add(boxAt(2.4, 0.3, 0.08, -16, 1.25, -13.25), M.woodDark); // side rail
    for (const [wx, wz] of [[-17, -14.8], [-15, -14.8], [-17, -13.2], [-15, -13.2]] as const) {
      const wheel = new THREE.CylinderGeometry(0.5, 0.5, 0.12, 14);
      wheel.rotateX(Math.PI / 2);
      wheel.applyMatrix4(new THREE.Matrix4().makeTranslation(wx, 0.5, wz));
      b.add(wheel, M.woodDark);
    }
    for (const sx of [-0.5, 0.5]) b.add(boxAt(0.08, 0.08, 2.0, -16 + sx, 0.8, -12.2), M.woodDark); // shafts
    // ---- silo beside the barn ----
    const silo = new THREE.CylinderGeometry(1.8, 1.8, 9, 16);
    silo.applyMatrix4(new THREE.Matrix4().makeTranslation(-19, 4.5, -27));
    b.add(silo, M.silo);
    const siloRoof = new THREE.ConeGeometry(2.0, 1.6, 16);
    siloRoof.applyMatrix4(new THREE.Matrix4().makeTranslation(-19, 9 + 0.8, -27));
    b.add(siloRoof, M.iron);
    // ---- swing frame: top bar along z at x -12, A-frames at both ends (legs spread in x) ----
    b.add(beamBetween(V(SWING_POS[0], D0 + 2.9, SWING_POS[2] - 2.2), V(SWING_POS[0], D0 + 2.9, SWING_POS[2] + 2.2), 0.09), M.woodDark);
    for (const zz of [SWING_POS[2] - 2.2, SWING_POS[2] + 2.2]) for (const s of [-1, 1])
      b.add(beamBetween(V(SWING_POS[0], D0 + 2.9, zz), V(SWING_POS[0] + s * 2.2, D0, zz), 0.09), M.woodDark);
    // ---- headline board in front of the museum: wooden easel + white panel ----
    b.add(boxAt(2.7, 3.3, 0.1, 24, 1.65, 44.6), M.board); // panel
    b.add(boxAt(2.9, 0.14, 0.14, 24, 3.35, 44.6), M.woodDark); // top frame
    b.add(boxAt(2.9, 0.14, 0.14, 24, 0.05, 44.6), M.woodDark); // bottom frame
    for (const sx of [-1.35, 1.35]) b.add(boxAt(0.14, 3.3, 0.14, 24 + sx, 1.65, 44.6), M.woodDark); // side frames
    for (const sx of [-1.1, 1.1]) b.add(beamBetween(V(24 + sx, 0.1, 44.6), V(24 + sx * 1.4, 0, 45.6), 0.07), M.woodDark); // easel legs
    // ---- museum sign above the door ("MUSEUM", painted canvas) ----
    const signTex = ctex("museumSign", 512, 128, (g) => {
      g.fillStyle = "#6e4b33"; g.fillRect(0, 0, 512, 128);
      g.strokeStyle = "#efe3c8"; g.lineWidth = 6; g.strokeRect(10, 10, 492, 108);
      g.fillStyle = "#efe3c8"; g.font = "bold 64px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle";
      g.fillText("MUSEUM", 256, 68);
    });
    b.add(quad(V(22.8, 3.8, 43.18), V(25.2, 3.8, 43.18), V(25.2, 4.6, 43.18), V(22.8, 4.6, 43.18)),
      lam("museumSign", () => ({ map: signTex })));
    b.build(R);

    // ---- grass: REAL GRASS — thin blades standing from the ground, never cones/pyramids ----
    // Each tuft is a cluster of 5-9 tapered blades (one thin triangle each, DoubleSide), heights
    // 0.35-0.85 m, leaning in random directions, greens from dark to yellow-green with a darker
    // base and a lighter tip per blade. Dense tufts cover the ground. Bases at y 0.06 (anti z-fight).
    {
      const pos: number[] = [], col: number[] = [];
      let seed = 7;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const inBuilding = (x: number, z: number) =>
        (x > -6 && x < 6 && z > -21 && z < -10) || (x > -33 && x < -19 && z > -27 && z < -17) ||
        (x > 19 && x < 29 && z > 36 && z < 44) || (Math.abs(x) < 2 && z > -12 && z < 32);
      const greens = ["#2f6b28", "#3f8f3c", "#4a9a3a", "#55a243", "#6fb84e", "#8fb84a"].map((c) => new THREE.Color(c));
      const blade = (x: number, z: number) => {
        const h = 0.35 + rnd() * 0.5, w = 0.035 + rnd() * 0.03;
        const a = rnd() * Math.PI * 2, lean = 0.1 + rnd() * 0.22;
        const lx = Math.cos(a) * lean, lz = Math.sin(a) * lean;
        const px = -Math.sin(a), pz = Math.cos(a); // base runs perpendicular to the lean
        const c = greens[Math.floor(rnd() * greens.length)];
        const base = new THREE.Color(c).multiplyScalar(0.72), tip = new THREE.Color(c).multiplyScalar(1.18);
        const v = (vx: number, vy: number, vz: number, cc: THREE.Color) => { pos.push(vx, vy, vz); col.push(cc.r, cc.g, cc.b); };
        v(x - px * w / 2, 0.06, z - pz * w / 2, base);
        v(x + px * w / 2, 0.06, z + pz * w / 2, base);
        v(x + lx, 0.06 + h, z + lz, tip);
      };
      for (let i = 0; i < 260; i++) {
        const x = -60 + rnd() * 120, z = -50 + rnd() * 135;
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

    // ---- trees: MANY around the farm + one BIG oak by the house + a far tree line ----
    {
      const trunks: THREE.BufferGeometry[] = [], leaves: THREE.BufferGeometry[] = [];
      addTree(trunks, leaves, 12, -8, 11, 3); // the big oak by the house
      const spots: [number, number, number][] = [
        [-14, -30, 9], [18, -26, 8], [-20, -6, 8], [22, -2, 9], [-24, 20, 10], [26, 24, 9], [-18, 34, 8], [20, 38, 10],
        [30, -14, 9], [-30, -14, 8], [14, 44, 10], [-12, 48, 9], [34, 30, 8], [-36, 6, 10], [40, -20, 11], [-42, -20, 9],
        [44, 12, 10], [-44, 30, 9], [8, -34, 10], [-8, -38, 9], [24, -40, 10], [-28, -42, 9], [38, 44, 9], [-38, 44, 10],
        [48, -34, 11], [-48, -36, 10], [52, 6, 10], [-52, 14, 9], [-52, -8, 11], [52, -24, 9],
      ];
      spots.forEach(([x, z, h], i) => addTree(trunks, leaves, x, z, h, i * 1.7 + 1));
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        addTree(trunks, leaves, Math.cos(a) * 78, -10 + Math.sin(a) * 85, 11 + (i % 3) * 2, i * 3.3 + 5);
      }
      const trunkMat = twoTone(new THREE.MeshLambertMaterial({ color: "#8f5d3b" }), 0.15);
      const leafMat = twoTone(new THREE.MeshLambertMaterial({ color: "#4c9a37" }), 0.15);
      const tm = new THREE.Mesh(mergeGeometries(trunks)!, trunkMat);
      const lm = new THREE.Mesh(mergeGeometries(leaves)!, leafMat);
      tm.castShadow = lm.castShadow = true; tm.receiveShadow = lm.receiveShadow = true;
      R.add(tm, lm);
    }

    // ---- farmhouse, barn, neighbours' houses, museum (shared house builder) ----
    {
      const hb = new Batch();
      house(hb, HOUSE[0], HOUSE[2], 0, 10, 8, 7, 0); // farmhouse, cream, front faces the field
      house(hb, BARN[0], BARN[2], 0.3, 12, 9, 6, 2); // barn, muted brick-red plaster
      house(hb, 28, -28, -Math.PI / 2, 8, 8, 7.5, 3); // neighbour house, faces the yard
      house(hb, -34, 18, Math.PI / 2, 8, 8, 7, 4); // neighbour house
      house(hb, 36, -6, -Math.PI / 2, 9, 8, 8, 5); // neighbour house
      house(hb, -40, -34, Math.PI / 2, 8, 8, 7.5, 6); // neighbour house
      house(hb, MUSEUM[0], MUSEUM[2], 0, 8, 6, 5, 7); // the museum, brick, front faces +z
      hb.build(R);
    }

    // ---- rocks: grey flattened boulders around the field, raised 0.06 ----
    {
      const parts: THREE.BufferGeometry[] = [];
      let seed = 41;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let i = 0; i < 16; i++) {
        const x = -45 + rnd() * 90, z = -40 + rnd() * 110;
        if (Math.abs(x) < 18 && z > -2 && z < 42) continue; // keep the meat field clear
        const s = new THREE.SphereGeometry(0.35 + rnd() * 0.4, 10, 8);
        s.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.06, z), new THREE.Quaternion(), new THREE.Vector3(1, 0.55, 1)));
        parts.push(s);
      }
      const rockMat = twoTone(new THREE.MeshLambertMaterial({ color: "#9a9a96" }), 0.15);
      const rocks = new THREE.Mesh(mergeGeometries(parts)!, rockMat);
      rocks.castShadow = rocks.receiveShadow = true;
      R.add(rocks);
    }

    // ---- flowers along the fence and porch (small coloured cones on thin stems) ----
    {
      const parts: [THREE.BufferGeometry[], string][] = [[[], "#c8352c"], [[], "#e8c33a"], [[], "#7b5ac9"]];
      let seed = 91;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let i = 0; i < 24; i++) {
        const alongFence = rnd() < 0.6;
        const x = alongFence ? -18 + rnd() * 36 : -4 + rnd() * 8;
        const z = alongFence ? 6.8 + rnd() * 0.6 : -9.5 + rnd() * 1;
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

    // ---- falling meat: REAL MEAT — irregular fleshy lumps with a marbled meat skin ----
    // (v1 used a faceted icosahedron = a red crystal; that is gone). One instanced mesh, 57 chunks,
    // posed per frame from story.ts; light tints only, so the pink meat texture stays readable.
    {
      const geo = meatLumpGeo(3);
      const mat = twoTone(new THREE.MeshLambertMaterial({ color: "#ffffff", map: meatTex() }), 0.15);
      this.meat = new THREE.InstancedMesh(geo, mat, MEAT_N);
      this.meat.castShadow = true; this.meat.receiveShadow = true; this.meat.frustumCulled = false;
      const cols = ["#ffffff", "#f2d8d0", "#e8c8c0", "#ffd9cc"].map((c) => new THREE.Color(c));
      for (let i = 0; i < MEAT_N; i++) this.meat.setColorAt(i, cols[i % 4]);
      this.meat.instanceColor!.needsUpdate = true;
      this.dummy.position.set(0, -100, 0); this.dummy.scale.setScalar(0.001); this.dummy.updateMatrix();
      for (let i = 0; i < MEAT_N; i++) this.meat.setMatrixAt(i, this.dummy.matrix);
      R.add(this.meat);
    }

    // ---- hook hero meat: 4 big lumps for the S1 stop-scroll close-up (same meat look) ----
    {
      const geo = meatLumpGeo(11);
      const mat = twoTone(new THREE.MeshLambertMaterial({ color: "#ffffff", map: meatTex() }), 0.15);
      this.hookMeat = new THREE.InstancedMesh(geo, mat, HOOK_N);
      this.hookMeat.castShadow = true; this.hookMeat.receiveShadow = true; this.hookMeat.frustumCulled = false;
      const cols = ["#ffffff", "#f2d8d0", "#ffd9cc", "#e8c8c0"].map((c) => new THREE.Color(c));
      for (let i = 0; i < HOOK_N; i++) this.hookMeat.setColorAt(i, cols[i % 4]);
      this.hookMeat.instanceColor!.needsUpdate = true;
      this.dummy.position.set(0, -100, 0); this.dummy.scale.setScalar(0.001); this.dummy.updateMatrix();
      for (let i = 0; i < HOOK_N; i++) this.hookMeat.setMatrixAt(i, this.dummy.matrix);
      R.add(this.hookMeat);
    }

    // ---- the meat blanket: the yard covered in fresh flesh (fades in once the shower stops),
    // plus the wagonload pile in the wagon bed (same material, same fade). Real meat lumps now:
    // irregular displaced blobs with the marbled meat skin, not smooth red spheres. ----
    {
      this.blanketMat = twoTone(new THREE.MeshLambertMaterial({ color: "#ffffff", map: meatTex(), transparent: true, opacity: 0 }), 0.15);
      const parts: THREE.BufferGeometry[] = [];
      for (let i = 0; i < 140; i++) {
        const x = -14 + 28 * hh(i, 1), z = 2 + 32 * hh(i, 2), s = 0.12 + 0.2 * hh(i, 3);
        const lump = meatLumpGeo(i + 21);
        lump.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.1, z),
          new THREE.Quaternion().setFromEuler(new THREE.Euler(0, hh(i, 4) * 6.28, 0)), new THREE.Vector3(s * 1.4, s * 0.6, s)));
        parts.push(lump);
      }
      for (let i = 0; i < 5; i++) { // half a wagonload, piled in the wagon bed
        const lump = meatLumpGeo(200 + i);
        lump.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(-16.7 + i * 0.35, 1.15 + (i % 2) * 0.12, -14 + (i % 3 - 1) * 0.3),
          new THREE.Quaternion(), new THREE.Vector3(0.32, 0.2, 0.3)));
        parts.push(lump);
      }
      const blanket = new THREE.Mesh(mergeGeometries(parts)!, this.blanketMat);
      blanket.receiveShadow = true; blanket.frustumCulled = false;
      R.add(blanket);
    }

    // ---- chopping stump for the tasters (S4): a wooden stump with a real meat lump on top ----
    // The cutter chops this lump; it sits at the cutter's right hand, fully in the S4b close-up.
    {
      const stumpMat = twoTone(new THREE.MeshLambertMaterial({ color: "#7a5a38" }), 0.15);
      const stump = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.5, 0.8, 12), stumpMat);
      stump.position.set(3.7, 0.4, 10.9);
      stump.castShadow = stump.receiveShadow = true;
      R.add(stump);
      const lumpMat = twoTone(new THREE.MeshLambertMaterial({ color: "#ffffff", map: meatTex() }), 0.15);
      const lump = new THREE.Mesh(meatLumpGeo(77), lumpMat);
      lump.position.set(3.7, 0.92, 10.9);
      lump.scale.set(0.42, 0.26, 0.36);
      lump.rotation.y = 0.7;
      lump.castShadow = lump.receiveShadow = true;
      R.add(lump);
    }

    // ---- vultures: 6 big dark birds with wide wings, circling high (posed per frame, S6 only) ----
    {
      const bodyMat = twoTone(new THREE.MeshLambertMaterial({ color: "#2a2a30" }), 0.15);
      const headMat = twoTone(new THREE.MeshLambertMaterial({ color: "#d8d0c0" }), 0.15);
      const beakMat = twoTone(new THREE.MeshLambertMaterial({ color: "#c8a24e" }), 0.15);
      for (let i = 0; i < VULT_N; i++) {
        const g = new THREE.Group();
        const body = new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 10), bodyMat);
        body.scale.set(1, 0.7, 2); body.castShadow = true;
        g.add(body);
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), headMat);
        head.position.set(0, 0.25, 1.0);
        g.add(head);
        const beak = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.35, 8), beakMat);
        beak.rotation.x = Math.PI / 2; beak.position.set(0, 0.22, 1.3);
        g.add(beak);
        const tail = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.06, 0.7), bodyMat);
        tail.position.set(0, 0.05, -1.2);
        g.add(tail);
        const wingGeoL = new THREE.BoxGeometry(2.2, 0.06, 0.7); wingGeoL.translate(-1.1, 0, 0);
        const wingGeoR = new THREE.BoxGeometry(2.2, 0.06, 0.7); wingGeoR.translate(1.1, 0, 0);
        const wl = new THREE.Mesh(wingGeoL, bodyMat); wl.position.set(-0.15, 0.1, 0); wl.castShadow = true;
        const wr = new THREE.Mesh(wingGeoR, bodyMat); wr.position.set(0.15, 0.1, 0); wr.castShadow = true;
        g.add(wl, wr);
        g.visible = false;
        this.vultures.push({ g, wl, wr });
        R.add(g);
      }
    }

    // ---- small birds circling the farm all day (dressing, far and small) ----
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

    this.swing = new Actor(R, swingGeo);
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
    // ---- falling meat: pose every chunk from the story timeline ----
    for (let i = 0; i < MEAT_N; i++) {
      const p = meatAt(f, i);
      if (p.s <= 0.001) { this.dummy.position.set(0, -100, 0); this.dummy.scale.setScalar(0.001); }
      else {
        this.dummy.position.set(p.x, p.y, p.z);
        this.dummy.rotation.set(p.rx, p.ry, 0);
        // each chunk its own lumpy proportions (no two chunks read as the same shape)
        this.dummy.scale.set(p.s * (1.1 + 0.5 * hh(i, 11)), p.s * (0.7 + 0.4 * hh(i, 12)), p.s * (0.9 + 0.5 * hh(i, 13)));
      }
      this.dummy.updateMatrix();
      this.meat.setMatrixAt(i, this.dummy.matrix);
    }
    this.dummy.rotation.set(0, 0, 0);
    this.meat.instanceMatrix.needsUpdate = true;
    // ---- hook hero meat: big lumps tumbling past the lens during the S1 close-up only ----
    for (let i = 0; i < HOOK_N; i++) {
      const p = hookMeatAt(f, i);
      if (p.s <= 0.001) { this.dummy.position.set(0, -100, 0); this.dummy.scale.setScalar(0.001); }
      else {
        this.dummy.position.set(p.x, p.y, p.z);
        this.dummy.rotation.set(p.rx, p.ry, 0);
        this.dummy.scale.set(p.s * 1.25, p.s * 0.85, p.s * 1.05);
      }
      this.dummy.updateMatrix();
      this.hookMeat.setMatrixAt(i, this.dummy.matrix);
    }
    this.dummy.rotation.set(0, 0, 0);
    this.hookMeat.instanceMatrix.needsUpdate = true;
    // ---- the meat blanket fades in once the shower stops ----
    this.blanketMat.opacity = blanketU(f);
    // ---- vultures circle high over the farm during the explanation shot only ----
    const vultOn = id === 6;
    this.vultures.forEach((v, i) => {
      v.g.visible = vultOn;
      if (!vultOn) return;
      const p = vultureAt(f, i);
      v.g.position.set(p.x, p.y, p.z);
      v.g.rotation.set(0, p.yaw, 0);
      v.wl.rotation.z = p.flap; v.wr.rotation.z = -p.flap;
    });
    // ---- small birds circle the farm all day ----
    this.birds.forEach((bd, i) => {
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
    for (const p of st.places) {
      const sc2 = p.scale ?? 1;
      if (p.geo !== "swing" && !this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y + 1.1 * sc2, p.z), 3.5))) continue;
      const a = p.geo === "swing" ? this.swing : this.actor(ai++);
      const [w, h, k] = p.size ?? [300, 500, 0.5];
      a.r = this.pool.req(p.key, w, h, k, p.draw);
      a.mesh.visible = true;
      a.mesh.position.set(p.x, p.y, p.z);
      a.mesh.rotation.set(0, p.yaw ?? Math.atan2(cam.position.x - p.x, cam.position.z - p.z), p.roll ?? 0);
      a.mesh.scale.set(p.mirror ? -sc2 : sc2, sc2, sc2);
      if (a.mat.emissiveMap) a.mat.emissive.set(tint);
      a.mesh.castShadow = p.geo === "swing" ? true : L.actorShadow;
      used.push(a);
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = false;
    if (!used.includes(this.swing)) this.swing.mesh.visible = false;
    let fi = 0;
    const fused: Fx[] = [];
    for (const p of st.fx) {
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y, p.z), Math.max(p.w, p.h)))) continue;
      const e = this.fx(fi++);
      e.r = this.pool.req(p.key, p.cw, p.ch, 1, p.draw);
      e.use(!!p.soft);
      e.mesh.visible = true;
      e.mesh.position.set(p.x, p.y, p.z);
      if (p.flat) e.mesh.rotation.set(-Math.PI / 2, 0, p.rot ?? 0);
      else { e.mesh.quaternion.copy(cam.quaternion); e.mesh.rotateZ(p.rot ?? 0); }
      e.mesh.scale.set(p.w, p.h, 1);
      fused.push(e);
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    for (const a of used) a.bind();
    for (const e of fused) e.bind();
    void tau; void smooth; void clamp01;
    return focus;
  }
}
