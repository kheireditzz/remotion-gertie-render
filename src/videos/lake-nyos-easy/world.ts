// Lake Nyos 1986 — EASY-RENDER version (LakeNyosEasy, 720x1280, 30 fps, 2472 frames).
// The crater lake (blue water disc that turns RED after the burst), Nyos village
// (MANY round huts with domed thatch roofs) + a second village, the giant soda
// bottle cutaway (S6 only), and the degassing raft with 3 pipes (S7 only). THE
// CUTAWAY (S6 only): the soda bottle, cap pops at "pop" (1723f). The gas cloud is a
// pale translucent mist rolling downhill (S3b-S4). The fountain erupts at
// "exploded" (800f). Green tropical Cameroon hills: green grass (thin blades,
// NEVER green cones), round-canopy tropical trees, many round boulders, green hills
// on the horizon, a wide blue sky + many puff clouds. No DOF, no bloom, MSAA 0,
// shadow map 1024.
// Anti-flicker: grass / rocks / paths sit 0.05-0.1 m above the ground plane, never
// coplanar; the fountain / gas / cap / lake-colour animations run over 12-180 f
// (no pop-in anywhere).
// Camera safety (Video 17 lesson): every tree trunk stands >= 5 m from every
// camera path. Verified by ~/cartoon-shorts-10/lake-nyos/check-clearance.py.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Batch, V, lam } from "./build";
import { ctex } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, D0, SHOTS, LAKE, VILLAGE, VILLAGE2, SODA_HILL, RAFT,
  camAt, V3, smooth, clamp01, ShotDef, fountainU, gasU, redU, capU, fizzU,
  villagerWalk, scientistWalk, BURST, EXPLODED, POP, LUCKILY } from "./story";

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

/** one tropical tree: tapered trunk + 3-4 ROUND green canopy lobes, merged into the
 *  given batches. Round canopies (never cones) — Kualitas Referensi, Video Es Puter.
 *  Cameroon trees are tall (5-7 m) with a lush green canopy. */
function addTree(bTrunk: THREE.BufferGeometry[], bLeaf: THREE.BufferGeometry[], x: number, z: number, h: number, seed: number) {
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

/** a round Cameroonian hut: round mud-brick wall + DOMED thatch roof (a half
 *  sphere, never a cone) + a dark door. Faces +z. */
function buildHut(wallCol: string, thatchCol: string) {
  const g = new THREE.Group();
  const wall = twoTone(new THREE.MeshLambertMaterial({ color: wallCol }), 0.15);
  const thatch = twoTone(new THREE.MeshLambertMaterial({ color: thatchCol }), 0.15);
  const dark = twoTone(new THREE.MeshLambertMaterial({ color: "#2a2018" }), 0.15);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.7, 1.8, 18), wall);
  body.position.y = 0.9; body.castShadow = true;
  g.add(body);
  const roof = new THREE.Mesh(new THREE.SphereGeometry(1.85, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), thatch);
  roof.position.y = 1.8; roof.scale.y = 0.75; roof.castShadow = true;
  g.add(roof);
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.2, 0.1), dark);
  door.position.set(0, 0.6, 1.68);
  g.add(door);
  return g;
}

/** the giant soda bottle (S6 cutaway): green glass body, white label band, red cap.
 *  Round and real-looking, like the es puter bucket in the reference video. */
function buildSodaBottle() {
  const g = new THREE.Group();
  const glass = twoTone(new THREE.MeshPhongMaterial({ color: "#2f7a3a", specular: "#cfe8d0", shininess: 60, transparent: true, opacity: 0.92 }), 0.15);
  const label = twoTone(new THREE.MeshLambertMaterial({ color: "#f4f1ea" }), 0.15);
  const red = twoTone(new THREE.MeshLambertMaterial({ color: "#c8323a" }), 0.15);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 4.2, 24), glass);
  body.position.y = 2.1; body.castShadow = true;
  g.add(body);
  const shoulder = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 1.6, 0.9, 24), glass);
  shoulder.position.y = 4.65; shoulder.castShadow = true;
  g.add(shoulder);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.7, 18), glass);
  neck.position.y = 5.45; neck.castShadow = true;
  g.add(neck);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(1.62, 1.62, 1.1, 24, 1, true), label);
  band.position.y = 2.4;
  g.add(band);
  const stripe = new THREE.Mesh(new THREE.CylinderGeometry(1.63, 1.63, 0.25, 24, 1, true), red);
  stripe.position.y = 3.1;
  g.add(stripe);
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
  private waterMat: THREE.MeshLambertMaterial;
  private waterBlue = new THREE.Color("#2f7ab8");
  private waterRed = new THREE.Color("#a83a2a");
  private bubbles: THREE.Mesh[] = [];
  private fountain: THREE.Group;
  private fountainJet: THREE.Mesh;
  private fountainSpray: THREE.Mesh[] = [];
  private gasCloud: THREE.Group;
  private gasBalls: THREE.Mesh[] = [];
  private gasBase: THREE.Vector3[] = [];
  private gasEnd: THREE.Vector3[] = [];
  private sodaBottle: THREE.Group;
  private sodaCap: THREE.Mesh;
  private fizzBalls: THREE.Mesh[] = [];
  private raft: THREE.Group;
  private raftBubbles: THREE.Mesh[] = [];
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

    // ---- green grass texture: lush green with darker / lighter patches + speckles ----
    const grassTex = (() => {
      const cv = document.createElement("canvas"); cv.width = 512; cv.height = 512;
      const g = cv.getContext("2d")!;
      g.fillStyle = "#4a8a3a"; g.fillRect(0, 0, 512, 512);
      let s = 23; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < 16; i++) { // darker / lighter grass patches
        g.fillStyle = rnd() < 0.5 ? `rgba(30,90,30,${0.1 + rnd() * 0.14})` : `rgba(120,180,70,${0.1 + rnd() * 0.14})`;
        g.beginPath(); g.ellipse(rnd() * 512, rnd() * 512, 40 + rnd() * 90, 25 + rnd() * 60, rnd() * 3, 0, Math.PI * 2); g.fill();
      }
      for (let i = 0; i < 900; i++) { // grass speckles
        g.fillStyle = rnd() < 0.5 ? `rgba(20,70,20,${0.2 + rnd() * 0.3})` : `rgba(140,200,90,${0.2 + rnd() * 0.3})`;
        g.beginPath(); g.arc(rnd() * 512, rnd() * 512, 0.8 + rnd() * 2, 0, Math.PI * 2); g.fill();
      }
      const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
    })();

    // ---- static world: green ground, village greens, the crater lake ----
    const b = new Batch();
    M.grass = lam("nyGrass", () => ({ map: grassTex }));
    M.dirt = lam("nyDirt", () => ({ color: "#9a7a55" }));
    M.dirtDark = lam("nyDirtDark", () => ({ color: "#8a6a4a" }));
    M.hill = lam("nyHill", () => ({ color: "#3d7a30" }));
    M.hillDark = lam("nyHillDark", () => ({ color: "#2f5f26" }));
    M.rim = lam("nyRim", () => ({ color: "#4a7a38" }));
    b.add(quadUp(-90, 90, -90, 110, 40, 60), M.grass); // green ground y=0
    b.add(quadUp(20, 38, 0, 16, 4, 4, 0.05), M.dirt); // Nyos village green, raised 0.05
    b.add(quadUp(-38, -22, -2, 10, 4, 3, 0.05), M.dirt); // second village green, raised 0.05
    // ---- the crater rim: a ring of green hills around the lake ----
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + 0.2;
      const rx = LAKE[0] + Math.cos(a) * 21, rz = LAKE[2] + Math.sin(a) * 21;
      const m = new THREE.SphereGeometry(1, 20, 12);
      m.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(rx, -0.5, rz), new THREE.Quaternion(), new THREE.Vector3(5, 2.5, 5)));
      b.add(m, M.rim);
    }
    // ---- green hills on the horizon (flattened spheres) ----
    const hillSpots: [number, number, number, number, number][] = [
      [-70, -70, 40, 8, 18], [70, -75, 45, 10, 20], [0, -95, 60, 11, 22], [-90, 10, 35, 7, 16], [90, 0, 38, 8, 18],
      [-60, 60, 35, 7, 16], [60, 65, 40, 8, 18],
    ];
    for (const [mx, mz, sx, sy, sz] of hillSpots) {
      const m = new THREE.SphereGeometry(1, 20, 12);
      m.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(mx, -0.5, mz), new THREE.Quaternion(), new THREE.Vector3(sx, sy, sz)));
      b.add(m, M.hill);
      const cap = new THREE.SphereGeometry(1, 20, 12);
      cap.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(mx, sy * 0.55, mz), new THREE.Quaternion(), new THREE.Vector3(sx * 0.92, sy * 0.5, sz * 0.92)));
      b.add(cap, M.hillDark);
    }
    b.build(R);

    // ---- THE LAKE: a blue water disc (radius 14 m) that turns RED after the burst ----
    this.waterMat = twoTone(new THREE.MeshLambertMaterial({ color: "#2f7ab8" }), 0.15);
    const water = new THREE.Mesh(new THREE.CircleGeometry(14, 40), this.waterMat);
    water.rotation.x = -Math.PI / 2;
    water.position.set(LAKE[0], 0.08, LAKE[2]);
    water.receiveShadow = true;
    R.add(water);
    // a sandy shore ring around the lake, raised 0.05
    {
      const shoreMat = twoTone(new THREE.MeshLambertMaterial({ color: "#c8b088" }), 0.15);
      const ring = new THREE.Mesh(new THREE.RingGeometry(13.6, 16.5, 40), shoreMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(LAKE[0], 0.06, LAKE[2]);
      ring.receiveShadow = true;
      R.add(ring);
    }

    // ---- Nyos village: MANY round huts with domed thatch roofs ----
    {
      const walls = ["#d8c8a8", "#c8b088", "#e0d0b0", "#c8a888"];
      const huts: [number, number, number][] = [
        [23, 4, 1.0], [37, 6, 1.1], [33, 8, 0.95], [20, 6, 1.05], [31, 12, 1.0],
        [27, 2, 0.9], [35, 11, 1.0], [22, 8, 1.1], [34, 5, 0.9],
      ];
      huts.forEach(([x, z, s], i) => {
        const hut = buildHut(walls[i % walls.length], "#c8a06a");
        hut.position.set(x, 0, z);
        hut.rotation.y = hh(i, 3) * Math.PI * 2;
        hut.scale.setScalar(s);
        R.add(hut);
      });
      // second village (Cha): 4 huts
      const huts2: [number, number, number][] = [[-26, 2, 1.0], [-32, 6, 1.05], [-28, 8, 0.95], [-34, 3, 1.0]];
      huts2.forEach(([x, z, s], i) => {
        const hut = buildHut(walls[(i + 1) % walls.length], "#b8905a");
        hut.position.set(x, 0, z);
        hut.rotation.y = hh(i, 7) * Math.PI * 2;
        hut.scale.setScalar(s);
        R.add(hut);
      });
    }

    // ---- the giant soda bottle (S6 cutaway only) ----
    {
      this.sodaBottle = buildSodaBottle();
      this.sodaBottle.position.set(SODA_HILL[0], 0, SODA_HILL[2]);
      this.sodaBottle.visible = false;
      R.add(this.sodaBottle);
      const capMat = twoTone(new THREE.MeshLambertMaterial({ color: "#c8323a" }), 0.15);
      this.sodaCap = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.5, 18), capMat);
      this.sodaCap.position.set(SODA_HILL[0], 5.95, SODA_HILL[2]);
      this.sodaCap.castShadow = true;
      this.sodaCap.visible = false;
      R.add(this.sodaCap);
      // white fizz foam that bursts out when the cap pops
      const fizzMat = twoTone(new THREE.MeshLambertMaterial({ color: "#f4f8ff" }), 0.15);
      for (let i = 0; i < 8; i++) {
        const fz = new THREE.Mesh(new THREE.SphereGeometry(0.2 + hh(i, 41) * 0.12, 10, 8), fizzMat);
        fz.castShadow = true;
        this.fizzBalls.push(fz);
        R.add(fz);
      }
    }
    // ---- the degassing raft (S7 only): wooden platform + 3 vertical pipes ----
    {
      this.raft = new THREE.Group();
      const wood = twoTone(new THREE.MeshLambertMaterial({ color: "#8a6a4e" }), 0.15);
      const pipeMat = twoTone(new THREE.MeshLambertMaterial({ color: "#4a5a6a" }), 0.15);
      const deck = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.25, 3.2), wood);
      deck.position.y = 0.15; deck.castShadow = true;
      this.raft.add(deck);
      for (let k = 0; k < 3; k++) {
        const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 3.2, 12), pipeMat);
        pipe.position.set(-1.5 + k * 1.5, 1.7, 0);
        pipe.castShadow = true;
        this.raft.add(pipe);
        const float = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.4, 12), wood);
        float.position.set(-1.5 + k * 1.5, -0.05, 1.2);
        this.raft.add(float);
      }
      this.raft.position.set(RAFT[0], 0.05, RAFT[2]);
      this.raft.visible = false;
      R.add(this.raft);
      // bubbles rising slowly from the pipes
      const bubMat = twoTone(new THREE.MeshLambertMaterial({ color: "#eef6ff" }), 0.15);
      for (let i = 0; i < 12; i++) {
        const bb = new THREE.Mesh(new THREE.SphereGeometry(0.09 + hh(i, 51) * 0.07, 8, 6), bubMat);
        this.raftBubbles.push(bb);
        R.add(bb);
      }
    }
    // ---- the fountain: a jet of water that erupts at "exploded" (800f) ----
    {
      this.fountain = new THREE.Group();
      const jetMat = twoTone(new THREE.MeshLambertMaterial({ color: "#dceefb", transparent: true, opacity: 0.55 }), 0.15);
      this.fountainJet = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 2.2, 1, 16, 1, true), jetMat);
      this.fountainJet.position.y = 0.5;
      this.fountain.add(this.fountainJet);
      const sprayMat = twoTone(new THREE.MeshLambertMaterial({ color: "#ffffff" }), 0.15);
      for (let i = 0; i < 10; i++) {
        const sp = new THREE.Mesh(new THREE.SphereGeometry(0.15 + hh(i, 61) * 0.1, 10, 8), sprayMat);
        this.fountainSpray.push(sp);
        this.fountain.add(sp);
      }
      this.fountain.position.set(LAKE[0], 0.1, LAKE[2]);
      this.fountain.visible = false;
      R.add(this.fountain);
    }
    // ---- the gas cloud: pale translucent mist that rolls downhill (S3b-S4) ----
    {
      this.gasCloud = new THREE.Group();
      const gasMat = new THREE.MeshLambertMaterial({ color: "#dfe8ee", transparent: true, opacity: 0.34, depthWrite: false });
      for (let i = 0; i < 12; i++) {
        const gb = new THREE.Mesh(new THREE.SphereGeometry(2.2 + hh(i, 71) * 1.6, 12, 8), gasMat);
        gb.scale.set(1, 0.32, 1);
        this.gasBalls.push(gb);
        this.gasCloud.add(gb);
        // start at the lake, end spread down toward the village + valley
        const a = (i / 12) * Math.PI * 2;
        this.gasBase.push(new THREE.Vector3(LAKE[0] + Math.cos(a) * (3 + hh(i, 72) * 6), 0.5, LAKE[2] + Math.sin(a) * (3 + hh(i, 73) * 5)));
        this.gasEnd.push(new THREE.Vector3(8 + Math.cos(a) * (10 + hh(i, 74) * 14), 0.5, 0 + Math.sin(a) * (6 + hh(i, 75) * 8)));
      }
      this.gasCloud.visible = false;
      R.add(this.gasCloud);
    }
    // ---- bubbles on the lake surface (the lake is already bubbling in the hook) ----
    {
      const bubMat = twoTone(new THREE.MeshLambertMaterial({ color: "#eef6ff" }), 0.15);
      for (let i = 0; i < 16; i++) {
        const bb = new THREE.Mesh(new THREE.SphereGeometry(0.16 + hh(i, 81) * 0.14, 8, 6), bubMat);
        const a = (i / 16) * Math.PI * 2;
        // FIX: bubbles never in the south wedge (z > -4.7) — one sat 1 m from the
        // S1a camera and read as a giant white egg
        const sn = Math.min(Math.sin(a), 0.3);
        bb.position.set(LAKE[0] + Math.cos(a) * (4 + hh(i, 82) * 7), 0.12, LAKE[2] + sn * (4 + hh(i, 83) * 7));
        this.bubbles.push(bb);
        R.add(bb);
      }
    }

    // ---- grass: REAL GREEN GRASS — thin blades standing from the ground, varied
    // height and green, dense tufts, never cones/pyramids ----
    {
      const pos: number[] = [], col: number[] = [];
      let seed = 7;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const inBuilding = (x: number, z: number) =>
        (x > 20 && x < 38 && z > 0 && z < 16) || // Nyos village green
        (x > -38 && x < -22 && z > -2 && z < 10) || // second village green
        (Math.hypot(x - LAKE[0], z - LAKE[2]) < 16.5) || // the lake + shore
        (x > -18 && x < -10 && z > 10 && z < 18); // the soda bottle hill
      const greens = ["#3d8a2f", "#4a9a35", "#2f7a28", "#57a83e", "#6ab84a"].map((c) => new THREE.Color(c));
      const blade = (x: number, z: number) => {
        const h = 0.3 + rnd() * 0.45, w = 0.03 + rnd() * 0.025;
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
      const grassMat = twoTone(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), 0.15);
      const grass = new THREE.Mesh(gg, grassMat);
      grass.receiveShadow = true;
      R.add(grass);
      // green bushes: flattened green spheres, scattered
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
      const bushMat = twoTone(new THREE.MeshLambertMaterial({ color: "#3d7a30" }), 0.15);
      const bushes = new THREE.Mesh(mergeGeometries(bushParts)!, bushMat);
      bushes.castShadow = bushes.receiveShadow = true;
      R.add(bushes);
    }

    // ---- tropical trees: MANY, round green canopies — far from every camera path ----
    // Camera safety (Video 17 lesson): every trunk is >= 5 m from every camera path.
    {
      const trunks: THREE.BufferGeometry[] = [], leaves: THREE.BufferGeometry[] = [];
      const spots: [number, number, number][] = [
        [-24, -16, 6.2], [16, -18, 5.8], [-26, 12, 6.0], [22, 18, 5.6], [36, -4, 6.4],
        [-36, -12, 5.8], [38, 18, 6.0], [-10, -22, 6.2], [14, -22, 5.6], [42, 10, 6.0],
        [-40, 14, 5.8], [34, -16, 6.2], [-30, 24, 6.0], [18, 22, 5.8],
      ];
      spots.forEach(([x, z, h], i) => addTree(trunks, leaves, x, z, h, i * 2.3 + 4));
      for (let i = 0; i < 10; i++) { // far tree line
        const a = (i / 10) * Math.PI * 2;
        addTree(trunks, leaves, Math.cos(a) * 78, -10 + Math.sin(a) * 85, 5.5 + (i % 3), i * 3.3 + 5);
      }
      const trunkMat = twoTone(new THREE.MeshLambertMaterial({ color: "#6e4b33" }), 0.15);
      const leafMat = twoTone(new THREE.MeshLambertMaterial({ color: "#3d8a2f" }), 0.15);
      const tm = new THREE.Mesh(mergeGeometries(trunks)!, trunkMat);
      const lm = new THREE.Mesh(mergeGeometries(leaves)!, leafMat);
      tm.castShadow = lm.castShadow = true; tm.receiveShadow = lm.receiveShadow = true;
      R.add(tm, lm);
    }

    // ---- rocks: grey flattened boulders across the hills, raised 0.06 ----
    {
      const parts: THREE.BufferGeometry[] = [];
      let seed = 41;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let i = 0; i < 22; i++) {
        const x = -65 + rnd() * 130, z = -55 + rnd() * 105;
        if (Math.hypot(x - LAKE[0], z - LAKE[2]) < 17) continue; // keep the lake clear
        if (x > 20 && x < 38 && z > 0 && z < 16) continue; // keep the village green clear
        const s = new THREE.SphereGeometry(0.3 + rnd() * 0.45, 10, 8);
        s.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.06, z), new THREE.Quaternion(), new THREE.Vector3(1, 0.55, 1)));
        parts.push(s);
      }
      const rockMat = twoTone(new THREE.MeshLambertMaterial({ color: "#8a8a84" }), 0.15);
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
    // ---- the lake water: BLUE -> RED after the burst -> BLUE again in S7 ----
    const ru = redU(f);
    this.waterMat.color.copy(this.waterBlue).lerp(this.waterRed, ru);
    // ---- bubbles on the lake surface (S1 hook, S2 setting, S8 callback) ----
    const showBubbles = id === 1 || id === 2 || id === 8;
    this.bubbles.forEach((bb, i) => {
      bb.visible = showBubbles;
      if (!showBubbles) return;
      bb.position.y = 0.12 + Math.abs(Math.sin(f * 0.08 + i * 1.7)) * 0.25;
      const s2 = 1 + Math.sin(f * 0.08 + i * 1.7) * 0.25;
      bb.scale.setScalar(Math.max(0.6, s2));
    });
    // ---- the fountain erupts at "exploded" (800f) ----
    const fu = fountainU(f);
    this.fountain.visible = fu > 0.001;
    if (this.fountain.visible) {
      const h = 2 + 12 * fu; // FIX: was 22 m max — the jet top was cut by the frame top; 14 m fits with headroom
      this.fountainJet.scale.set(1 + fu * 0.6, h, 1 + fu * 0.6);
      this.fountainJet.position.y = h / 2;
      this.fountainSpray.forEach((sp, i) => {
        const a = (i / 10) * Math.PI * 2 + f * 0.01;
        const r = 0.6 + fu * 0.8 + hh(i, 61) * 0.6; // FIX: spray hugs the jet top (bursting crown), not scattered grey planets
        sp.position.set(Math.cos(a) * r, h * (0.7 + hh(i, 62) * 0.3), Math.sin(a) * r);
        sp.scale.setScalar(0.35 + fu * 0.3);
      });
    }
    // ---- the gas cloud: creeping in the S1c night wide, bursting out at "burst"
    // (926f), rolling downhill into the village in S4 ----
    const gu = gasU(f);
    const creep = id === 1 && f >= 180 ? 0.25 : 0;
    const showGas = creep > 0 || (gu > 0.001 && (id === 3 || id === 4));
    this.gasCloud.visible = showGas;
    if (showGas) {
      const u = creep > 0 ? creep : gu;
      this.gasBalls.forEach((gb, i) => {
        const base = this.gasBase[i], end = this.gasEnd[i];
        gb.position.set(
          base.x + (end.x - base.x) * u,
          0.5 + Math.sin(f * 0.03 + i * 1.3) * 0.15,
          base.z + (end.z - base.z) * u);
      });
    }
    // ---- the giant soda bottle (S6 cutaway only): the cap pops at "pop" (1723f) ----
    this.sodaBottle.visible = id === 6;
    this.sodaCap.visible = id === 6;
    if (id === 6) {
      const cu = capU(f);
      this.sodaCap.position.set(SODA_HILL[0] + cu * 1.5, 5.95 + cu * 3.5, SODA_HILL[2] + cu * 0.8);
      this.sodaCap.rotation.z = cu * 1.2;
      const fz = fizzU(f);
      this.fizzBalls.forEach((fb, i) => {
        const a = (i / 8) * Math.PI * 2;
        fb.visible = fz > 0.001;
        if (!fb.visible) return;
        fb.position.set(
          SODA_HILL[0] + Math.cos(a) * (0.3 + fz * 1.2),
          5.8 + fz * (1.5 + hh(i, 42) * 1.8),
          SODA_HILL[2] + Math.sin(a) * (0.3 + fz * 1.2));
        fb.scale.setScalar(0.5 + fz * 0.7);
      });
    } else {
      this.fizzBalls.forEach((fb) => { fb.visible = false; });
    }
    // ---- the degassing raft (S7 only): bubbles rising slowly from the pipes ----
    this.raft.visible = id === 7;
    this.raftBubbles.forEach((bb, i) => {
      bb.visible = id === 7;
      if (!bb.visible) return;
      const pipe = (i % 3) - 1;
      const cyc = ((f * 0.35 + i * 17) % 60) / 60;
      bb.position.set(RAFT[0] + pipe * 1.5 + Math.sin(i * 2.1) * 0.15, 0.15 + cyc * 1.6, RAFT[2] + Math.cos(i * 1.7) * 0.15);
      bb.scale.setScalar(0.6 + cyc * 0.8);
    });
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
    void tau; void smooth; void clamp01; void D0; void LAKE; void VILLAGE; void VILLAGE2;
    void SODA_HILL; void RAFT; void BURST; void EXPLODED; void POP; void LUCKILY;
    void villagerWalk; void scientistWalk;
    return focus;
  }
}
