// Krakatoa 1883 — EASY-RENDER version (KrakatoaEasy, 720x1280, 30 fps, 2583 frames).
// The Sunda Strait 1883: Krakatoa island exploding, the steamship, fishing boats,
// the Java coastal village (MANY houses + palms), Sumatra across the strait, the
// tsunami wall, the pressure-cooker cutaway + the globe with the pressure-wave rings,
// the blood-red sunset. MANY palms (round fronds) + round-canopy trees, real grass
// blades, rocks, clouds, birds. No DOF, no bloom, MSAA 0, shadow map 1024.
// Anti-flicker: grass / rocks / paths sit 0.05-0.1 m above the ground plane, never
// coplanar; all animation is smooth over 12-70 f (no pop-in anywhere).
// Camera safety (Video 17 lesson): every palm trunk stands >= 5 m from every camera
// path and >= 2.5 m from every look-ray — palms live at z <= 12 or z >= 26, cameras
// at z 20-36 look over them. Verified by ~/cartoon-shorts-10/krakatoa/check-clearance.py.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Batch, V, lam, house, quad, boxGeo } from "./build";
import { ctex } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, D0, SHOTS, VOLCANO, SHIP, VILLAGE, HILL, DESK, COOKER_TABLE, GLOBE,
  camAt, V3, smooth, clamp01, ShotDef, hillY, ashU, hookAshU, fireU, collapseU, burstU, waveZ, waveH,
  waveVisible, shipRoll, lidU, lidRattle, steamU, ringU, needleU, sweepU, FLASH_AT } from "./story";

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

/** one cartoon tree: tapered trunk + 4 ROUND sphere canopy lobes, merged into the given batches.
 *  Round canopies (never cones) — Kualitas Referensi, Video Es Puter. */
function addTree(bTrunk: THREE.BufferGeometry[], bLeaf: THREE.BufferGeometry[], x: number, z: number, h: number, seed: number) {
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
  void seed;
}

/** one palm: tapered trunk + 6 round drooping fronds + a coconut cluster, merged into
 *  the given batches (fronds are flattened spheres — round and smooth, never cones). */
function addPalm(bTrunk: THREE.BufferGeometry[], bFrond: THREE.BufferGeometry[], bNut: THREE.BufferGeometry[], x: number, z: number, h: number, seed: number) {
  const trunk = new THREE.CylinderGeometry(0.09 * h, 0.15 * h, 0.8 * h, 8);
  trunk.applyMatrix4(new THREE.Matrix4().makeTranslation(x, 0.4 * h, z));
  bTrunk.push(trunk);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + seed;
    const frond = new THREE.SphereGeometry(0.22 * h, 10, 8);
    const m = new THREE.Matrix4().compose(
      new THREE.Vector3(x + Math.cos(a) * 0.22 * h, 0.82 * h, z + Math.sin(a) * 0.22 * h),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(0.5, -a, 0)),
      new THREE.Vector3(1.6, 0.22, 0.55));
    frond.applyMatrix4(m);
    bFrond.push(frond);
  }
  for (let i = 0; i < 3; i++) {
    const nut = new THREE.SphereGeometry(0.05 * h, 8, 6);
    nut.applyMatrix4(new THREE.Matrix4().makeTranslation(x + (i - 1) * 0.06 * h, 0.74 * h, z + 0.05 * h));
    bNut.push(nut);
  }
}

/** deterministic hash in [0, 1) */
const hh = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

type Mats = Record<string, THREE.Material>;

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
  private cloudMats: THREE.MeshBasicMaterial[] = [];
  private ashClouds: THREE.Mesh[] = [];
  private birds: { g: THREE.Group; wl: THREE.Mesh; wr: THREE.Mesh; r: number; y: number; a0: number }[] = [];
  private cone: THREE.Mesh;
  private crater: THREE.Mesh;
  private ashGroup: THREE.Group;
  private ashPuffs: THREE.Mesh[] = [];
  private fire: THREE.Group;
  private flash: THREE.Mesh;
  private flashMat: THREE.MeshBasicMaterial;
  private burst: THREE.Mesh;
  private ship: THREE.Group;
  private shipSmoke: THREE.Mesh[] = [];
  private wave: THREE.Group;
  private waveWall: THREE.Mesh;
  private waveFoam: THREE.Mesh;
  private swept: THREE.Group[] = [];
  private cookerLid: THREE.Group;
  private cookerSteam: THREE.Mesh[] = [];
  private rings: THREE.Mesh[] = [];
  private ringMats: THREE.MeshBasicMaterial[] = [];
  private needle: THREE.Mesh;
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
    this.sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: discTex(), color: new THREE.Color(6.0, 2.4, 1.2), fog: false, depthWrite: false }));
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
      const mat = new THREE.MeshBasicMaterial({ map: cloudTex, transparent: true, opacity: 0.95, depthWrite: false, fog: false });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
      const w = 100 + (i % 4) * 20;
      m.position.set(Math.cos(a) * d, 110 + (i % 3) * 30, Math.sin(a) * d); m.scale.set(w, w / 2, 1);
      m.layers.set(NOINK);
      this.clouds.push(m); this.cloudMats.push(mat); R.add(m);
    }
    // ---- 6 dark ash clouds overhead (S7 on: the ash-darkened sky) ----
    for (let i = 0; i < 6; i++) {
      const mat = new THREE.MeshBasicMaterial({ map: cloudTex, transparent: true, opacity: 0.85, depthWrite: false, fog: false, color: "#5a5a60" });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
      const w = 120 + (i % 3) * 40;
      m.position.set(-120 + i * 48, 70 + (i % 3) * 18, -30 + (i % 2) * 50); m.scale.set(w, w / 2.4, 1);
      m.layers.set(NOINK); m.visible = false;
      this.ashClouds.push(m); R.add(m);
    }

    // ---- painted sea: deep blue with white wave streaks + foam specks ----
    const seaTex = (() => {
      const cv = document.createElement("canvas"); cv.width = 512; cv.height = 512;
      const g = cv.getContext("2d")!;
      g.fillStyle = "#1a6fa8"; g.fillRect(0, 0, 512, 512);
      let s = 23; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < 16; i++) { // darker blue patches
        g.fillStyle = `rgba(10,70,130,${0.12 + rnd() * 0.15})`;
        g.beginPath(); g.ellipse(rnd() * 512, rnd() * 512, 40 + rnd() * 90, 25 + rnd() * 60, rnd() * 3, 0, Math.PI * 2); g.fill();
      }
      g.strokeStyle = "rgba(255,255,255,0.55)"; g.lineWidth = 3; g.lineCap = "round";
      for (let i = 0; i < 26; i++) { // white wave streaks
        const x = rnd() * 512, y = rnd() * 512, len = 30 + rnd() * 70;
        g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + len / 2, y + (rnd() - 0.5) * 14, x + len, y + (rnd() - 0.5) * 10); g.stroke();
      }
      for (let i = 0; i < 50; i++) { // foam specks
        g.fillStyle = `rgba(255,255,255,${0.3 + rnd() * 0.5})`;
        g.beginPath(); g.arc(rnd() * 512, rnd() * 512, 1 + rnd() * 3, 0, Math.PI * 2); g.fill();
      }
      const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
      t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
    })();

    // ---- static world: sea, beach, Java land + hill ramp, Sumatra land ----
    const b = new Batch();
    M.sea = lam("krSea", () => ({ map: seaTex }));
    M.sand = lam("krSand", () => ({ color: "#e8d5a0" }));
    M.grass = lam("krGrass", () => ({ color: "#5da244" }));
    M.wood = lam("krWood", () => ({ color: "#a07a4e" }));
    M.woodDark = lam("krWoodDark", () => ({ color: "#6e4b33" }));
    M.woodLight = lam("krWoodLight", () => ({ color: "#c8a06a" }));
    M.iron = lam("krIron", () => ({ color: "#3a3a40" }));
    M.steel = lam("krSteel", () => ({ color: "#9aa4ac" }));
    M.white = lam("krWhite", () => ({ color: "#efe8d8" }));
    M.brick = lam("krBrick", () => ({ color: "#9a4a3a" }));
    M.rock = lam("krRock", () => ({ color: "#6a5a52" }));
    M.rockDark = lam("krRockDark", () => ({ color: "#4a3a34" }));
    M.ashGrey = lam("krAshGrey", () => ({ color: "#8a8a86" }));
    M.foamWhite = lam("krFoam", () => ({ color: "#f2f6fa" }));
    M.waveBlue = lam("krWaveBlue", () => ({ color: "#167fb2" }));
    M.sailCream = lam("krSail", () => ({ color: "#f7ead0" }));
    M.hullBlack = lam("krHull", () => ({ color: "#2a2a30" }));
    M.funnelYellow = lam("krFunnel", () => ({ color: "#e8c33a" }));
    M.globeBlue = lam("krGlobeBlue", () => ({ color: "#2a6fb8" }));
    M.globeGreen = lam("krGlobeGreen", () => ({ color: "#3f8f3c" }));
    b.add(quadUp(-200, 200, -200, 200, 8, 8), M.sea); // the Sunda Strait, y=0
    b.add(quadUp(-70, 70, 3, 7, 12, 1, 0.05), M.sand); // Java beach, raised 0.05 (z 3..7, in front of the house row)
    b.add(quadUp(-70, 70, 7, 60, 16, 6, 0.06), M.grass); // Java land, raised 0.06 (houses sit on grass)
    b.add(quadUp(-70, 70, -82, -64, 16, 2, 0.06), M.grass); // Sumatra coast, raised 0.06
    b.add(quadUp(-70, 70, -64, -60, 16, 1, 0.05), M.sand); // Sumatra beach, raised 0.05
    b.build(R);
    // ---- the hill ramp (z 20 -> 40, rising to y 2.8) — geometry matches hillY(z) exactly ----
    {
      const geo = new THREE.PlaneGeometry(70, 22, 1, 8);
      geo.rotateX(-Math.PI / 2);
      const pos = geo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < pos.count; i++) {
        const z = pos.getZ(i) + 30; // plane centred at z=30 after translate below
        pos.setY(i, hillY(z));
        pos.setZ(i, z);
      }
      geo.computeVertexNormals();
      const hill = new THREE.Mesh(geo, twoTone(new THREE.MeshLambertMaterial({ color: "#5da244" }), 0.15));
      hill.position.set(0, 0, 0); hill.receiveShadow = true;
      R.add(hill);
    }

    // ---- Krakatoa island: dark rock base + the cone + crater ----
    {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(17, 19, 1.6, 24),
        twoTone(new THREE.MeshLambertMaterial({ color: "#6a5a52" }), 0.15));
      base.position.set(VOLCANO[0], 0.8, VOLCANO[2]); base.castShadow = base.receiveShadow = true;
      R.add(base);
      this.cone = new THREE.Mesh(new THREE.ConeGeometry(15, 20, 24),
        twoTone(new THREE.MeshLambertMaterial({ color: "#5a4a42" }), 0.15));
      this.cone.position.set(VOLCANO[0], 11.5, VOLCANO[2]); this.cone.castShadow = true;
      R.add(this.cone);
      // lava FLOWS: three vertical streaks of overlapping blobs running down the
      // slope (same azimuth per streak), bright yellow-orange at the crater fading
      // to dark red at the bottom — never isolated flat patches. Basic material,
      // vertex colours, so the lava stays glowing from any angle.
      {
      const lavaParts: THREE.BufferGeometry[] = [];
      const lavaStreaks: [number, number[], number][] = [ // azimuth, localY chain, base radius
        [0.5, [7, 3, -1], 1.5],
        [2.4, [6, 2, -3], 1.7],
        [4.3, [5, 1, -4], 1.5],
      ];
      for (const [a, ys, lr] of lavaStreaks) {
        ys.forEach((ly, k) => {
          const coneR = 15 * (10 - ly) / 20; // cone radius at this height
          const s = new THREE.SphereGeometry(lr * (1 - k * 0.08), 12, 8);
          const col = new THREE.Color(ly >= 5 ? "#ffb84a" : ly >= 0 ? "#e86a2a" : "#c23a1a");
          const n = s.attributes.position.count, arr = new Float32Array(n * 3);
          for (let i = 0; i < n; i++) { arr[i * 3] = col.r; arr[i * 3 + 1] = col.g; arr[i * 3 + 2] = col.b; }
          s.setAttribute("color", new THREE.BufferAttribute(arr, 3));
          s.applyMatrix4(new THREE.Matrix4().compose(
            new THREE.Vector3(Math.cos(a) * (coneR - lr * 0.3), ly, Math.sin(a) * (coneR - lr * 0.3)),
            new THREE.Quaternion(), new THREE.Vector3(1, 1.5, 1)));
          lavaParts.push(s);
        });
      }
      const lava = new THREE.Mesh(mergeGeometries(lavaParts)!,
        new THREE.MeshBasicMaterial({ vertexColors: true }));
      this.cone.add(lava);
        const rim = new THREE.Mesh(new THREE.TorusGeometry(2.0, 0.5, 10, 24),
          twoTone(new THREE.MeshLambertMaterial({ color: "#3a2a22" }), 0.15));
        rim.rotation.x = Math.PI / 2;
        rim.position.y = 7.3; // cone-local: where the cone is 2 m in radius, so the ring sits ON the slope
        this.cone.add(rim);
      }
      const crater = new THREE.Mesh(new THREE.CircleGeometry(1.2, 24),
        twoTone(new THREE.MeshLambertMaterial({ color: "#2a1a14" }), 0.15));
      crater.rotation.x = -Math.PI / 2; crater.position.set(VOLCANO[0], 21.4, VOLCANO[2]);
      this.crater = crater;
      R.add(crater);
      // white foam ring where the island meets the sea
      const foamParts: THREE.BufferGeometry[] = [];
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        const s = new THREE.SphereGeometry(1.4 + hh(i, 2) * 0.8, 10, 8);
        s.applyMatrix4(new THREE.Matrix4().compose(
          new THREE.Vector3(VOLCANO[0] + Math.cos(a) * 18.5, 0.08, VOLCANO[2] + Math.sin(a) * 18.5),
          new THREE.Quaternion(), new THREE.Vector3(1, 0.25, 1)));
        foamParts.push(s);
      }
      const foam = new THREE.Mesh(mergeGeometries(foamParts)!, twoTone(new THREE.MeshLambertMaterial({ color: "#f2f6fa" }), 0.15));
      R.add(foam);
    }

    // ---- the ash column: stacked smoke spheres above the crater (merged, 1 mesh) ----
    // BIG and billowing: large overlapping dark grey-brown spheres, NARROW at the
    // base (r 3.0, so the fireball at the crater stays visible flanking the column)
    // and WIDER at the top (r 8.2, so the column fills the upper frame in the hook)
    // — an eruption column, never a bead-stack.
    {
      this.ashGroup = new THREE.Group();
      const parts: THREE.BufferGeometry[] = [];
      const puffs: [number, number, number, number][] = [
        [0, 2.5, 0, 3.0], [2.4, 6, 1.1, 4.4], [-2.3, 9.5, -0.9, 5.4], [1.8, 13.5, 0.9, 6.4],
        [-1.8, 17.5, -1.1, 7.4], [1.4, 21.5, 0.8, 8.2], [-1.2, 25.5, -0.5, 7.8], [0.4, 29, 0.3, 6.8],
      ];
      for (const [px, py, pz, pr] of puffs) {
        const s = new THREE.SphereGeometry(pr, 14, 10);
        s.applyMatrix4(new THREE.Matrix4().makeTranslation(px, py, pz));
        parts.push(s);
      }
      const col = new THREE.Mesh(mergeGeometries(parts)!, twoTone(new THREE.MeshLambertMaterial({ color: "#7a7268" }), 0.15));
      this.ashGroup.add(col);
      this.ashGroup.position.set(VOLCANO[0], 20, VOLCANO[2]);
      R.add(this.ashGroup);
      // drifting smoke puffs above the column (rise slowly, loop)
      const smokeMat = new THREE.MeshLambertMaterial({ color: "#a8a8a2", transparent: true, opacity: 0.8 });
      for (let i = 0; i < 3; i++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(2.2, 10, 8), smokeMat);
        puff.position.set(VOLCANO[0], 44 + i * 4, VOLCANO[2]);
        this.ashPuffs.push(puff);
        R.add(puff);
      }
    }

    // ---- explosion fire at the crater: a fireball cluster of overlapping
    // red/orange/yellow spheres (merged, 1 mesh, vertex colours) — NEVER a single
    // solid cone: a lone orange cone reads as a traffic cone / party hat. The
    // yellow core + red base sit at the foot of the ash column, so the fireball
    // lights the ash from below; the additive flash sphere is the explosion glow.
    {
      this.fire = new THREE.Group();
      const ball = (x: number, y: number, z: number, r: number, c: string) => {
        const s = new THREE.SphereGeometry(r, 14, 10);
        const col = new THREE.Color(c);
        const n = s.attributes.position.count, arr = new Float32Array(n * 3);
        for (let i = 0; i < n; i++) { arr[i * 3] = col.r; arr[i * 3 + 1] = col.g; arr[i * 3 + 2] = col.b; }
        s.setAttribute("color", new THREE.BufferAttribute(arr, 3));
        s.applyMatrix4(new THREE.Matrix4().makeTranslation(x, y, z));
        return s;
      };
      const parts = [
        ball(0, 2.2, 0, 3.4, "#c23a1a"),
        ball(-1.6, 3.4, 0.6, 2.6, "#e86a2a"),
        ball(1.7, 3.2, -0.5, 2.5, "#e86a2a"),
        ball(0, 4.6, 0, 2.2, "#ffd98a"),
        ball(0, 1.2, 0, 2.8, "#ff8a3a"),
      ];
      this.fire.add(new THREE.Mesh(mergeGeometries(parts)!,
        new THREE.MeshBasicMaterial({ vertexColors: true })));
      // the fireball bursts from the crater's FRONT lip (2 m toward the camera), so
      // it sits in front of the ash column's base instead of being swallowed by it
      this.fire.position.set(VOLCANO[0], 20, VOLCANO[2] + 2);
      R.add(this.fire);
      // the explosion flash: a big additive glow sphere around the crater, bright
      // at frame 0 and at each blast, fading fast — the lava glow in the first frames
      this.flashMat = new THREE.MeshBasicMaterial({ color: "#ffb84a", transparent: true, opacity: 0,
        blending: THREE.AdditiveBlending, depthWrite: false });
      this.flash = new THREE.Mesh(new THREE.SphereGeometry(9, 16, 12), this.flashMat);
      this.flash.position.set(VOLCANO[0], 22, VOLCANO[2]);
      this.flash.layers.set(NOINK);
      R.add(this.flash);
    }

    // ---- the water burst when the island collapses (white spheres, merged, 1 mesh) ----
    {
      const parts: THREE.BufferGeometry[] = [];
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const s = new THREE.SphereGeometry(2.0, 10, 8);
        s.applyMatrix4(new THREE.Matrix4().compose(
          new THREE.Vector3(VOLCANO[0] + Math.cos(a) * 16, 1.5, VOLCANO[2] + Math.sin(a) * 16),
          new THREE.Quaternion(), new THREE.Vector3(1, 1.4, 1)));
        parts.push(s);
      }
      this.burst = new THREE.Mesh(mergeGeometries(parts)!, twoTone(new THREE.MeshLambertMaterial({ color: "#f2f6fa" }), 0.15));
      this.burst.scale.setScalar(0.001);
      R.add(this.burst);
    }

    // ---- the steamship (1883: black hull, yellow-banded funnel, mast, cannon) ----
    {
      this.ship = new THREE.Group();
      const hullMat = twoTone(new THREE.MeshLambertMaterial({ color: "#2a2a30" }), 0.15);
      const deckMat = twoTone(new THREE.MeshLambertMaterial({ color: "#a07a4e" }), 0.15);
      const funnelMat = twoTone(new THREE.MeshLambertMaterial({ color: "#2a2a30" }), 0.15);
      const bandMat = twoTone(new THREE.MeshLambertMaterial({ color: "#e8c33a" }), 0.15);
      const hull = new THREE.Mesh(new THREE.BoxGeometry(8, 1.2, 2.4), hullMat);
      hull.position.y = 0.6; hull.castShadow = true;
      this.ship.add(hull);
      const bow = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.0, 2.0), hullMat);
      bow.position.set(4.4, 0.55, 0); bow.rotation.z = -0.35;
      this.ship.add(bow);
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(8.1, 0.18, 2.5),
        twoTone(new THREE.MeshLambertMaterial({ color: "#9a4a3a" }), 0.15));
      stripe.position.y = 0.35;
      this.ship.add(stripe);
      const deck = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.15, 2.2), deckMat);
      deck.position.y = 1.28; deck.castShadow = true;
      this.ship.add(deck);
      const funnel = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.55, 2.6, 16), funnelMat);
      funnel.position.set(-1.5, 2.6, 0); funnel.castShadow = true;
      this.ship.add(funnel);
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.53, 0.53, 0.4, 16), bandMat);
      band.position.set(-1.5, 3.6, 0);
      this.ship.add(band);
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 4.5, 8), deckMat);
      mast.position.set(2.5, 3.4, 0);
      this.ship.add(mast);
      const yard = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.4, 8), deckMat);
      yard.rotation.z = Math.PI / 2; yard.position.set(2.5, 4.8, 0);
      this.ship.add(yard);
      // the ship's cannon on the bow deck, pointing at the volcano (-z)
      const cannon = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 1.1, 12),
        twoTone(new THREE.MeshLambertMaterial({ color: "#3a3a40" }), 0.15));
      cannon.rotation.x = Math.PI / 2 - 0.15; cannon.position.set(3.2, 1.6, 0);
      this.ship.add(cannon);
      // the captain's telescope on the rail beside him (brass tube, ship-local coords)
      const scope = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.7, 12),
        twoTone(new THREE.MeshLambertMaterial({ color: "#c8a06a" }), 0.15));
      scope.rotation.x = Math.PI / 2 - 0.4; scope.position.set(1.5, 2.1, 0.9);
      this.ship.add(scope);
      this.ship.position.set(SHIP[0], SHIP[1], SHIP[2]);
      this.ship.rotation.y = 0.35; // angled across the strait, bow toward the volcano
      R.add(this.ship);
      // funnel smoke: 3 soft grey puffs rising, looping
      const smokeMat = new THREE.MeshLambertMaterial({ color: "#d8d8d8", transparent: true, opacity: 0.75 });
      for (let i = 0; i < 3; i++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 8), smokeMat);
        puff.position.set(SHIP[0] - 1.5, 4.2 + i * 0.8, SHIP[2]);
        puff.scale.setScalar(0.6 + i * 0.25);
        this.shipSmoke.push(puff);
        R.add(puff);
      }
    }

    // ---- fishing boats (4, merged hulls + merged sails — 2 meshes total) ----
    {
      const hulls: THREE.BufferGeometry[] = [], sails: THREE.BufferGeometry[] = [];
      const spots: [number, number, number][] = [[-30, -30, 0.4], [18, -16, 1.2], [28, -32, 0.9], [-32, -10, 2.0]];
      for (const [bx, bz, yaw] of spots) {
        const hull = new THREE.BoxGeometry(2.6, 0.55, 1.1);
        hull.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(bx, 0.28, bz),
          new THREE.Quaternion().setFromEuler(new THREE.Euler(0, yaw, 0)), new THREE.Vector3(1, 1, 1)));
        hulls.push(hull);
        const sail = new THREE.BufferGeometry();
        const c = Math.cos(yaw), s = Math.sin(yaw);
        const rot = (x: number, z: number): [number, number] => [x * c - z * s, x * s + z * c];
        const [ax, az] = rot(-0.9, 0), [bx2, bz2] = rot(0.9, 0), [cx, cz] = rot(0, 0);
        sail.setAttribute("position", new THREE.Float32BufferAttribute([
          bx + ax, 0.55, bz + az, bx + bx2, 0.55, bz + bz2, bx + cx, 2.2, bz + cz], 3));
        sail.computeVertexNormals();
        sails.push(sail);
        const mast = new THREE.CylinderGeometry(0.05, 0.05, 1.8, 6);
        mast.applyMatrix4(new THREE.Matrix4().makeTranslation(bx, 1.4, bz));
        hulls.push(mast);
      }
      const hullMesh = new THREE.Mesh(mergeGeometries(hulls)!, twoTone(new THREE.MeshLambertMaterial({ color: "#6e4b33" }), 0.15));
      const sailMesh = new THREE.Mesh(mergeGeometries(sails)!, twoTone(new THREE.MeshLambertMaterial({ color: "#f7ead0", side: THREE.DoubleSide }), 0.15));
      hullMesh.castShadow = true;
      R.add(hullMesh, sailMesh);
    }

    // ---- the Java village: MANY houses (merged batch) + 3 swept houses (separate, animated) ----
    {
      const hb = new Batch();
      const javaSpots: [number, number, number, number, number, number][] = [
        [-38, 11, 0, 7, 8, 6], [-30, 11, 0.2, 8, 9, 7], [-22, 11, -0.2, 7, 8, 6],
        [-14, 11, 0, 8, 9, 7], [-6, 11, 0.3, 7, 8, 6], [6, 11, 0, 8, 9, 7],
        [14, 11, -0.3, 7, 8, 6], [22, 11, 0.2, 8, 9, 7], [30, 11, 0, 7, 8, 6],
        [38, 11, -0.2, 8, 9, 7],
      ];
      javaSpots.forEach(([x, z, yaw, w, d, h], i) => house(hb, x, z, yaw, w, d, h, i % 4));
      const sumatraSpots: [number, number, number, number, number, number][] = [
        [-36, -70, 0, 8, 9, 7], [-24, -68, 0.2, 7, 8, 6], [-12, -71, -0.2, 8, 9, 7],
        [0, -69, 0, 7, 8, 6], [12, -70, 0.3, 8, 9, 7], [24, -68, -0.2, 7, 8, 6],
        [36, -71, 0, 8, 9, 7], [-44, -69, 0.1, 7, 8, 6],
      ];
      sumatraSpots.forEach(([x, z, yaw, w, d, h], i) => house(hb, x, z, yaw, w, d, h, (i + 2) % 4));
      hb.build(R);
      // 3 beach houses the wave sweeps away in S7 (separate groups, animated in update())
      // — in the plaza at z=17, clear of the house row (z 7..15) and of the runners' path
      const sweptSpots: [number, number, number][] = [[-10, 17, 0.1], [0, 17, -0.1], [10, 17, 0.2]];
      sweptSpots.forEach(([x, z, yaw], i) => {
        const g = new THREE.Group();
        const sb = new Batch();
        house(sb, 0, 0, 0, 7, 8, 6, i % 4);
        sb.build(g);
        g.position.set(x, 0.06, z); g.rotation.y = yaw;
        this.swept.push(g);
        R.add(g);
      });
    }

    // ---- the scientist's desk + barograph (village east end) ----
    {
      const db = new Batch();
      db.add(boxAt(1.6, 0.1, 0.9, DESK[0], 0.85, DESK[2]), M.wood); // desk top
      for (const [lx, lz] of [[-0.7, -0.35], [0.7, -0.35], [-0.7, 0.35], [0.7, 0.35]] as const) {
        db.add(boxAt(0.09, 0.82, 0.09, DESK[0] + lx, 0.42, DESK[2] + lz), M.woodDark);
      }
      db.add(boxAt(0.7, 0.45, 0.35, DESK[0] - 0.3, 1.13, DESK[2] - 0.1), M.woodDark); // barograph case
      db.add(boxAt(0.3, 0.02, 0.25, DESK[0] + 0.4, 0.92, DESK[2] + 0.15), M.white); // paper sheets
      db.add(boxAt(0.25, 0.02, 0.2, DESK[0] + 0.4, 0.94, DESK[2] + 0.15), M.white);
      db.build(R);
      // the paper drum (white cylinder) on the barograph case
      const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.3, 16),
        twoTone(new THREE.MeshLambertMaterial({ color: "#f4f1ea" }), 0.15));
      drum.rotation.z = Math.PI / 2; drum.position.set(DESK[0] - 0.3, 1.42, DESK[2] - 0.1);
      R.add(drum);
      // the needle: thin arm pivoting at the drum, jumps when the wave arrives
      this.needle = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.02, 0.02),
        twoTone(new THREE.MeshLambertMaterial({ color: "#2a2a30" }), 0.15));
      this.needle.position.set(DESK[0] - 0.3, 1.5, DESK[2] + 0.08);
      R.add(this.needle);
    }

    // ---- THE PRESSURE-COOKER CUTAWAY (S6, like the es puter bucket) ----
    // A big cooker on the table in cross-section: steel pot cut open at the front,
    // blue water inside, the lid rattling then blowing off, steam bursting.
    {
      const tb = new Batch();
      tb.add(boxAt(3.6, 0.12, 1.4, COOKER_TABLE[0], 0.9, COOKER_TABLE[2]), M.wood); // table top
      for (const [lx, lz] of [[-1.65, -0.55], [1.65, -0.55], [-1.65, 0.55], [1.65, 0.55]] as const) {
        tb.add(boxAt(0.12, 0.85, 0.12, COOKER_TABLE[0] + lx, 0.45, COOKER_TABLE[2] + lz), M.woodDark);
      }
      tb.build(R);
      const TH = 4.7; // theta length: front quarter removed (facing +z, the camera)
      const steelMat = twoTone(new THREE.MeshLambertMaterial({ color: "#9aa4ac", side: THREE.DoubleSide }), 0.15);
      const waterMat = twoTone(new THREE.MeshLambertMaterial({ color: "#3a7ab8", side: THREE.DoubleSide }), 0.15);
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.48, 0.7, 32, 1, true, 0.8, TH), steelMat);
      pot.position.set(COOKER_TABLE[0], 1.31, COOKER_TABLE[2]); pot.castShadow = true;
      R.add(pot);
      const potBottom = new THREE.Mesh(new THREE.CircleGeometry(0.48, 32, 0.8, TH),
        twoTone(new THREE.MeshLambertMaterial({ color: "#6e4b33", side: THREE.DoubleSide }), 0.15));
      potBottom.rotation.x = -Math.PI / 2; potBottom.position.set(COOKER_TABLE[0], 0.97, COOKER_TABLE[2]);
      R.add(potBottom);
      const water = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.44, 0.45, 32, 1, false, 0.8, TH), waterMat);
      water.position.set(COOKER_TABLE[0], 1.2, COOKER_TABLE[2]);
      R.add(water);
      const waterTop = new THREE.Mesh(new THREE.CircleGeometry(0.5, 32, 0.8, TH), waterMat);
      waterTop.rotation.x = -Math.PI / 2; waterTop.position.set(COOKER_TABLE[0], 1.43, COOKER_TABLE[2]);
      R.add(waterTop);
      // the lid: separate group, rattles then flies off at "blew" (1723)
      this.cookerLid = new THREE.Group();
      const lidDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 0.08, 32), steelMat);
      lidDisc.castShadow = true;
      this.cookerLid.add(lidDisc);
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 8),
        twoTone(new THREE.MeshLambertMaterial({ color: "#3a3a40" }), 0.15));
      knob.position.y = 0.09;
      this.cookerLid.add(knob);
      const valve = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.14, 10), steelMat);
      valve.position.set(0.3, 0.09, 0);
      this.cookerLid.add(valve);
      this.cookerLid.position.set(COOKER_TABLE[0], 1.7, COOKER_TABLE[2]);
      R.add(this.cookerLid);
      // steam burst: 4 white puffs above the pot
      const steamMat = new THREE.MeshLambertMaterial({ color: "#ffffff", transparent: true, opacity: 0.9 });
      for (let i = 0; i < 4; i++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), steamMat);
        puff.position.set(COOKER_TABLE[0] + (i - 1.5) * 0.25, 1.9 + (i % 2) * 0.25, COOKER_TABLE[2]);
        puff.scale.setScalar(0.001);
        this.cookerSteam.push(puff);
        R.add(puff);
      }
    }

    // ---- THE GLOBE with the pressure-wave rings (S6b) ----
    {
      const globeTex = ctex("krGlobe", 512, 256, (g) => {
        g.fillStyle = "#2a6fb8"; g.fillRect(0, 0, 512, 256);
        g.fillStyle = "#3f8f3c";
        const blob2 = (x: number, y: number, rx: number, ry: number) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0.4, 0, Math.PI * 2); g.fill(); };
        blob2(90, 90, 55, 40); blob2(200, 150, 45, 55); blob2(330, 80, 60, 35); blob2(420, 170, 40, 45); blob2(150, 60, 30, 22);
        g.strokeStyle = "rgba(255,255,255,0.35)"; g.lineWidth = 2;
        g.beginPath(); g.ellipse(256, 128, 120, 40, 0, 0, Math.PI * 2); g.stroke();
      });
      const standMat = twoTone(new THREE.MeshLambertMaterial({ color: "#6e4b33" }), 0.15);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.6, 0.12, 20), standMat);
      base.position.set(GLOBE[0], 1.02, GLOBE[2]);
      R.add(base);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.5, 10), standMat);
      pole.position.set(GLOBE[0], 1.3, GLOBE[2]);
      R.add(pole);
      const globe = new THREE.Mesh(new THREE.SphereGeometry(1.0, 32, 24),
        twoTone(new THREE.MeshLambertMaterial({ map: globeTex }), 0.15));
      globe.position.set(GLOBE[0], 2.4, GLOBE[2]); globe.castShadow = true;
      R.add(globe);
      // 3 pressure-wave rings around the globe, expanding + fading from "wave" (1770)
      const tilts: [number, number, number][] = [[0.4, 0, 0], [-0.3, 0.6, 0], [0.2, -0.5, 0.5]];
      tilts.forEach(([rx, ry, rz], i) => {
        const mat = new THREE.MeshBasicMaterial({ color: "#ffd98a", transparent: true, opacity: 0, side: THREE.DoubleSide });
        const ring = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.05, 8, 48), mat);
        ring.position.set(GLOBE[0], 2.4, GLOBE[2]);
        ring.rotation.set(rx, ry, rz);
        ring.scale.setScalar(0.001);
        ring.layers.set(NOINK); // NO INK OUTLINE: a transparent ring with opacity 0 still writes depth, and the ink pass drew a black ellipse around the invisible torus (S7b still showed phantom black rings long after the rings had faded)
        this.rings.push(ring); this.ringMats.push(mat);
        void i;
        R.add(ring);
      });
    }

    // ---- THE TSUNAMI WALL: a big blue wall + white foam crest, advancing on the coast ----
    {
      this.wave = new THREE.Group();
      this.waveWall = new THREE.Mesh(new THREE.BoxGeometry(64, 1, 2.5),
        twoTone(new THREE.MeshLambertMaterial({ color: "#167fb2" }), 0.15));
      this.waveWall.castShadow = true;
      this.wave.add(this.waveWall);
      this.waveFoam = new THREE.Mesh(new THREE.BoxGeometry(64, 1, 3.0),
        new THREE.MeshBasicMaterial({ color: "#ffffff" })); // BASIC white: Lambert twoTone shaded it grey — foam must read bright white
      this.wave.add(this.waveFoam);
      this.wave.rotation.x = -0.15; // the wall leans toward the coast, crest overhanging like a breaking wave
      this.wave.visible = false;
      R.add(this.wave);
    }

    // ---- grass: REAL GRASS — thin blades standing from the ground, never cones/pyramids ----
    {
      const pos: number[] = [], col: number[] = [];
      let seed = 7;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const inBuilding = (x: number, z: number) =>
        (z > 3 && z < 7) || // the beach
        (x > -42 && x < 42 && z > 7 && z < 15) || // the village house row
        (x > -14 && x < 14 && z > 13 && z < 21) || // the swept houses
        (x > 28 && x < 32 && z > 20 && z < 24) || // the scientist's desk
        (x > -30 && x < -26 && z > 14 && z < 18) || // the cooker table
        (x > -22 && x < -18 && z > 14 && z < 18); // the globe stand
      const greens = ["#2f6b28", "#3f8f3c", "#4a9a3a", "#55a243", "#6fb84e", "#8fb84a"].map((c) => new THREE.Color(c));
      const blade = (x: number, z: number) => {
        const h = 0.35 + rnd() * 0.5, w = 0.035 + rnd() * 0.03;
        const a = rnd() * Math.PI * 2, lean = 0.1 + rnd() * 0.22;
        const lx = Math.cos(a) * lean, lz = Math.sin(a) * lean;
        const px = -Math.sin(a), pz = Math.cos(a);
        const c = greens[Math.floor(rnd() * greens.length)];
        const base = new THREE.Color(c).multiplyScalar(0.72), tip = new THREE.Color(c).multiplyScalar(1.18);
        const v = (vx: number, vy: number, vz: number, cc: THREE.Color) => { pos.push(vx, vy, vz); col.push(cc.r, cc.g, cc.b); };
        const gy = hillY(z);
        v(x - px * w / 2, gy, z - pz * w / 2, base);
        v(x + px * w / 2, gy, z + pz * w / 2, base);
        v(x + lx, gy + h, z + lz, tip);
      };
      for (let i = 0; i < 260; i++) {
        const x = -60 + rnd() * 120, z = 10 + rnd() * 30;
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

    // ---- palms + round-canopy trees: MANY — village, hill, Sumatra ----
    // Camera safety (Video 17 lesson): palms at z <= 12 or z >= 26, never on a camera path.
    {
      const trunks: THREE.BufferGeometry[] = [], leaves: THREE.BufferGeometry[] = [];
      const pTrunks: THREE.BufferGeometry[] = [], pFronds: THREE.BufferGeometry[] = [], pNuts: THREE.BufferGeometry[] = [];
      const palmSpots: [number, number, number][] = [
        [-38, 10, 6], [-34, 11, 5.5], [-22, 9, 6.5], [-14, 12, 5], [12, 10, 6],
        [14, 9, 6], [22, 12, 5.5], [30, 10, 6], [38, 11, 5], [-40, 12, 5.5], [40, 9, 6],
        [-22, 29, 6], [-8, 34, 5.5], [8, 34, 6], [20, 29, 5.5], [-34, 28, 6], [34, 28, 5.5], // hill palms (z >= 28, clear of camera paths — S2b/S5a/S8a pass at z 21-30)
        [-30, -68, 6], [-10, -67, 5.5], [10, -68, 6], [30, -67, 5.5], // Sumatra palms
      ];
      palmSpots.forEach(([x, z, h], i) => addPalm(pTrunks, pFronds, pNuts, x, z, h, i * 1.3 + 0.7));
      const treeSpots: [number, number, number][] = [
        [-44, 14, 8], [44, 14, 9], [20, 24, 9], [18, 22, 8], [-26, 26, 10], [34, 24, 9],
        [-44, -66, 9], [44, -66, 10], [0, -66, 8], [-18, -72, 9],
      ];
      treeSpots.forEach(([x, z, h], i) => addTree(trunks, leaves, x, z, h, i * 2.3 + 4));
      const trunkMat = twoTone(new THREE.MeshLambertMaterial({ color: "#8f5d3b" }), 0.15);
      const leafMat = twoTone(new THREE.MeshLambertMaterial({ color: "#2f6b28" }), 0.15);
      const frondMat = twoTone(new THREE.MeshLambertMaterial({ color: "#3f8f3c" }), 0.15);
      const nutMat = twoTone(new THREE.MeshLambertMaterial({ color: "#6e4b33" }), 0.15);
      const tm = new THREE.Mesh(mergeGeometries([...trunks, ...pTrunks])!, trunkMat);
      const lm = new THREE.Mesh(mergeGeometries(leaves)!, leafMat);
      const fm = new THREE.Mesh(mergeGeometries(pFronds)!, frondMat);
      const nm = new THREE.Mesh(mergeGeometries(pNuts)!, nutMat);
      tm.castShadow = lm.castShadow = fm.castShadow = true;
      tm.receiveShadow = lm.receiveShadow = fm.receiveShadow = true;
      R.add(tm, lm, fm, nm);
    }

    // ---- rocks: grey flattened boulders on the beach + around the island, raised 0.06 ----
    {
      const parts: THREE.BufferGeometry[] = [];
      let seed = 41;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let i = 0; i < 14; i++) {
        const x = -50 + rnd() * 100, z = 6.5 + rnd() * 3;
        const s = new THREE.SphereGeometry(0.35 + rnd() * 0.4, 10, 8);
        s.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.06, z), new THREE.Quaternion(), new THREE.Vector3(1, 0.55, 1)));
        parts.push(s);
      }
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + 0.5;
        const s = new THREE.SphereGeometry(0.5 + rnd() * 0.5, 10, 8);
        s.applyMatrix4(new THREE.Matrix4().compose(
          new THREE.Vector3(VOLCANO[0] + Math.cos(a) * 20, 0.06, VOLCANO[2] + Math.sin(a) * 20),
          new THREE.Quaternion(), new THREE.Vector3(1, 0.6, 1)));
        parts.push(s);
      }
      const rockMat = twoTone(new THREE.MeshLambertMaterial({ color: "#9a9a96" }), 0.15);
      const rocks = new THREE.Mesh(mergeGeometries(parts)!, rockMat);
      rocks.castShadow = rocks.receiveShadow = true;
      R.add(rocks);
    }

    // ---- small birds circling in the day sky (hidden in the red sunset) ----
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
    void V; void quad; void boxGeo; void HILL; void VILLAGE;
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
    const showSun = s.light === "red";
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
      this.cloudMats[i].color.set(s.light === "red" ? "#ff9a80" : "#ffffff");
    }
    // ---- ash clouds overhead from S7 on (the ash-darkened sky) ----
    const ashing = id >= 7;
    for (let i = 0; i < this.ashClouds.length; i++) {
      const m2 = this.ashClouds[i];
      m2.lookAt(cam.position.x, m2.position.y, cam.position.z);
      m2.visible = ashing;
    }
    // ---- the volcano: ash column grows, fire flashes, cone collapses (stays grounded) ----
    // HOOK: in shot 1 the column is already huge (hookAshU 0.8-1.0), not the 0.3 wisp
    const au = id === 1 ? Math.max(ashU(f), hookAshU(f)) : ashU(f), cu = collapseU(f);
    const cs = 1 - 0.65 * cu; // cone vertical scale (1 -> 0.35)
    const craterTop = 1.6 + 20 * cs; // the crater rim height (cone base sits on the island at y 1.6)
    this.ashGroup.scale.setScalar(Math.max(0.05, au));
    this.ashGroup.position.y = craterTop - 1;
    this.ashPuffs.forEach((puff, i) => {
      const u = ((f * 0.006 + i * 0.33) % 1);
      puff.position.y = 42 + u * 12;
      puff.position.x = VOLCANO[0] + u * 3 + Math.sin(f * 0.02 + i) * 1.5;
      puff.scale.setScalar((0.7 + u * 0.9) * Math.max(0.3, au));
    });
    this.fire.scale.setScalar(Math.max(0.65, fireU(f)) * (f < FLASH_AT ? 1.4 : 1)); // base 0.65, 1.4x in the hook — the fireball's lobes poke out around the (narrow) column base without swallowing the column (FIX 3: was 1.8x — the fireball hid the grey ash)
    this.fire.position.y = craterTop - 2; // the fireball sits low on the crater lip, so the ash column rises visibly above it
    // the explosion flash: full brightness at frame 0, decaying over the first 45 f,
    // plus a faint glow at each blast (fireU) — the lava glow lighting the ash
    this.flashMat.opacity = (f < 45 ? 0.6 * (1 - f / 45) : 0) + 0.15 * fireU(f);
    this.flash.position.y = craterTop + 1;
    this.cone.scale.y = cs;
    this.cone.position.y = 1.6 + 10 * cs;
    this.crater.position.y = craterTop - 0.1;
    this.burst.scale.setScalar(Math.max(0.001, burstU(f)));
    // ---- the steamship rolls in the swell from S5 on; funnel smoke rises ----
    this.ship.rotation.z = shipRoll(f);
    this.shipSmoke.forEach((puff, i) => {
      const u = ((f * 0.008 + i * 0.25) % 1);
      puff.position.y = 4.2 + u * 3.5;
      puff.position.x = SHIP[0] - 1.5 + u * 1.0;
      puff.scale.setScalar(0.6 + u * 1.0);
    });
    // ---- the tsunami wall advances on the coast ----
    const wv = waveVisible(f);
    this.wave.visible = wv;
    if (wv) {
      const wh = waveH(f);
      this.wave.position.set(0, wh / 2, waveZ(f));
      this.waveWall.scale.set(1, wh, 1);
      this.waveFoam.scale.set(1, 2.2, 1); // a TALL crashing crest (was 1 m — read as a thin grey strip, not foam)
      this.waveFoam.position.y = wh / 2 + 0.8;
    }
    // ---- houses swept away when the wave hits the coast ("30" 1904) ----
    const sw = sweepU(f);
    this.swept.forEach((g, i) => {
      g.position.z = 17 + sw * 2; // slide only 2 m south (FIX: was +5..7 — the tall wrecks at z 22-24 blocked every village camera and swallowed the S8 faces)
      g.position.y = 0.06 - sw * 1.2; // sink 1.2 m into the ground
      g.rotation.x = sw * (0.8 + i * 0.1); // pitch 46-57 deg: a LOW collapsed wreck (~3 m tall), not a standing house
      g.rotation.z = sw * (0.2 - i * 0.15);
    });
    // ---- the cooker lid rattles then blows off; steam bursts ----
    const lu = lidU(f);
    this.cookerLid.position.set(COOKER_TABLE[0] + lu * 0.9, 1.7 + lidRattle(f) + lu * 1.4, COOKER_TABLE[2] + lu * 0.3);
    this.cookerLid.rotation.z = lu * 0.9;
    this.cookerLid.rotation.x = lu * 0.5;
    const stu = steamU(f);
    this.cookerSteam.forEach((puff, i) => {
      puff.scale.setScalar(Math.max(0.001, 0.2 + stu * (0.8 + i * 0.2)));
      puff.position.y = 1.9 + (i % 2) * 0.25 + stu * 0.8;
    });
    // ---- the pressure-wave rings around the globe ----
    this.rings.forEach((ring, k) => {
      const u = ringU(f, k);
      ring.visible = u > 0 && u < 1; // hidden before they start and after they fade — no phantom depth for the ink pass
      ring.scale.setScalar(Math.max(0.001, u * 1.6));
      this.ringMats[k].opacity = u > 0 ? Math.max(0, 0.9 * (1 - u)) : 0;
    });
    // ---- the barograph needle jumps at "pressure wave" (1770) ----
    this.needle.rotation.z = -0.15 - needleU(f) * 0.85;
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
    const tint = s.light === "red" ? "#ffcf9e" : "#ffffff";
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
    void tau; void smooth; void clamp01; void D0; void SHIP; void COOKER_TABLE; void GLOBE;
    return focus;
  }
}
