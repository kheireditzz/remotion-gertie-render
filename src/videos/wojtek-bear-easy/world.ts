// Wojtek the Bear — EASY-RENDER version (WojtekBearEasy, 720x1280, 30 fps, 2546 frames).
// Five zones in one world: the BATTLEFIELD supply path (truck -> artillery guns,
// Monte Cassino mountain + monastery ruins behind), the CAMP (tents, flag, table),
// the IRAN MOUNTAIN PASS (rocky road), the EDINBURGH ZOO (fence, lawn, visitors),
// and the STATUE GARDEN (stone plinth, golden light). The SHELL (hook) and the
// CRATE (supply trips) are 3D props that follow Wojtek's chest. Green grass is
// thin blades (NEVER green cones), trees have ROUND canopies, rocks are round
// boulders. No DOF, no bloom, MSAA 0, shadow map 1024.
// Anti-flicker: grass / rocks / paths sit 0.02-0.06 m above the ground plane, never
// coplanar; the shell/crate prop moves smoothly with Wojtek (no pop-in).
// Camera safety (Video 17 lesson): every tree trunk stands >= 5 m from every camera
// path, every camera stays >= 2 m from every gun/truck/tent/rock. Verified by
// ~/cartoon-shorts-10/wojtek-bear/check-clearance.py.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Batch, V, lam, quad, tri } from "./build";
import { ctex } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, D0, SHOTS, MOUNTAIN, camAt, V3, smooth, clamp01, ShotDef, wojtekPath, carrying,
  STOOD, LUCKILY, UNLUCKILY, SO, AFTER } from "./story";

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

/** dry grass / dirt ground with speckles */
const groundTex = (base: string) => ctex("ground" + base, 512, 512, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  let s = 17; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 900; i++) {
    g.fillStyle = rnd() < 0.5 ? `rgba(40,40,20,${0.1 + rnd() * 0.2})` : `rgba(200,190,140,${0.08 + rnd() * 0.18})`;
    g.beginPath(); g.arc(rnd() * 512, rnd() * 512, 0.8 + rnd() * 2.2, 0, Math.PI * 2); g.fill();
  }
});

/** horizontal quad facing up at height y covering x0..x1, z0..z1 */
function quadUp(x0: number, x1: number, z0: number, z1: number, u: number, v: number, y = 0) {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([x0, y, z1, x1, y, z1, x1, y, z0, x0, y, z1, x1, y, z0, x0, y, z0], 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, u, 0, u, v, 0, 0, u, v, 0, v], 2));
  return g;
}

/** one tree: tapered trunk + 3-4 ROUND green canopy lobes, merged into the
 *  given batches. Round canopies (never cones) — Kualitas Referensi, Video Es Puter. */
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

/** a 25-pounder field gun: long barrel angled up, big spoked wheels, trail legs,
 *  gun shield. Real guns are long and low — the barrel is the recognisable part. */
function buildGun() {
  const g = new THREE.Group();
  const olive = twoTone(new THREE.MeshLambertMaterial({ color: "#5a5a36" }), 0.15);
  const dark = twoTone(new THREE.MeshLambertMaterial({ color: "#2a2a22" }), 0.15);
  const steel = twoTone(new THREE.MeshLambertMaterial({ color: "#4a4a44" }), 0.15);
  // barrel: long cylinder pointing up-forward (-z, tilted 25 deg)
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 3.4, 12), steel);
  barrel.position.set(0, 1.25, -0.7); barrel.rotation.x = Math.PI / 2 - 0.45;
  barrel.castShadow = true;
  g.add(barrel);
  const muzzle = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.25, 12), dark);
  muzzle.position.set(0, 1.95, -2.1); muzzle.rotation.x = Math.PI / 2 - 0.45;
  g.add(muzzle);
  // breech block
  const breech = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.4, 0.5), dark);
  breech.position.set(0, 0.95, 0.15); breech.castShadow = true;
  g.add(breech);
  // gun shield: a wide plate in front of the wheels
  const shield = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.0, 0.06), olive);
  shield.position.set(0, 1.0, -0.35); shield.castShadow = true;
  g.add(shield);
  // two big spoked wheels (round, touching the ground)
  const wheelGeo = new THREE.CylinderGeometry(0.72, 0.72, 0.12, 20);
  wheelGeo.rotateZ(Math.PI / 2);
  const hubGeo = new THREE.CylinderGeometry(0.16, 0.16, 0.16, 10);
  hubGeo.rotateZ(Math.PI / 2);
  for (const wx of [-0.85, 0.85]) {
    const wheel = new THREE.Mesh(wheelGeo, dark);
    wheel.position.set(wx, 0.72, 0); wheel.castShadow = true;
    g.add(wheel);
    const hub = new THREE.Mesh(hubGeo, steel);
    hub.position.set(wx, 0.72, 0);
    g.add(hub);
    // spokes
    for (let i = 0; i < 4; i++) {
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.3, 0.05), steel);
      spoke.position.set(wx, 0.72, 0); spoke.rotation.z = (i * Math.PI) / 4;
      g.add(spoke);
    }
  }
  // trail legs back to the ground
  for (const tx of [-0.3, 0.3]) {
    const trail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 2.2), olive);
    trail.position.set(tx, 0.45, 1.3); trail.rotation.x = 0.35; trail.castShadow = true;
    g.add(trail);
  }
  // axle
  const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.8, 8), dark);
  axle.rotation.z = Math.PI / 2; axle.position.set(0, 0.72, 0);
  g.add(axle);
  return g;
}

/** a military supply truck: olive cab + canvas-covered cargo bed, 4 round wheels,
 *  wheels touching the ground, shadow underneath. */
function buildTruck() {
  const g = new THREE.Group();
  const olive = twoTone(new THREE.MeshLambertMaterial({ color: "#5a5a36" }), 0.15);
  const canvas = twoTone(new THREE.MeshLambertMaterial({ color: "#7a7a55" }), 0.15);
  const dark = twoTone(new THREE.MeshLambertMaterial({ color: "#1a1d22" }), 0.15);
  const bed = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.0, 3.2), canvas);
  bed.position.set(0, 1.15, 0.6); bed.castShadow = true;
  g.add(bed);
  const cab = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.0, 1.4), olive);
  cab.position.set(0, 1.0, -1.6); cab.castShadow = true;
  g.add(cab);
  const hood = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.7, 1.2), olive);
  hood.position.set(0, 0.85, -2.9); hood.castShadow = true;
  g.add(hood);
  const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.55, 0.06), dark);
  windshield.position.set(0, 1.25, -2.32);
  g.add(windshield);
  const wheelGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.24, 16);
  wheelGeo.rotateZ(Math.PI / 2);
  for (const [wx, wz] of [[-0.95, 1.6], [0.95, 1.6], [-0.95, -1.6], [0.95, -1.6], [-0.95, -2.9], [0.95, -2.9]] as [number, number][]) {
    const wheel = new THREE.Mesh(wheelGeo, dark);
    wheel.position.set(wx, 0.42, wz); wheel.castShadow = true;
    g.add(wheel);
  }
  const bumper = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.16, 0.14), dark);
  bumper.position.set(0, 0.45, -3.55);
  g.add(bumper);
  return g;
}

/** an army tent: triangular prism (two sloped canvas quads + triangle ends),
 *  ridge along local x, olive canvas. */
function buildTent(b: Batch, x: number, z: number, yaw: number, w: number, d: number, h: number) {
  const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, D0, z);
  const canvas = lam("tentCanvas", () => ({ color: "#7a7a55" }));
  const hw = w / 2, hd = d / 2;
  b.add(quad(V(-hw, 0, hd), V(hw, 0, hd), V(hw, h, 0), V(-hw, h, 0)), canvas, m);
  b.add(quad(V(hw, 0, -hd), V(-hw, 0, -hd), V(-hw, h, 0), V(hw, h, 0)), canvas, m);
  b.add(tri(V(-hw, 0, -hd), V(-hw, 0, hd), V(-hw, h, 0)), canvas, m);
  b.add(tri(V(hw, 0, hd), V(hw, 0, -hd), V(hw, h, 0)), canvas, m);
  // ridge pole + pegs
  const pole = lam("tentPole", () => ({ color: "#6e4b33" }));
  b.add(new THREE.CylinderGeometry(0.04, 0.04, w + 0.4, 8).rotateZ(Math.PI / 2), pole, m.clone().multiply(new THREE.Matrix4().makeTranslation(0, h + 0.05, 0)));
}

/** a wooden ammunition crate: box + darker edge battens + stencil-ish lid line */
function crateGeo(w: number, h: number, d: number) {
  const g = new THREE.Group();
  const wood = twoTone(new THREE.MeshLambertMaterial({ color: "#a8724a" }), 0.15);
  const dark = twoTone(new THREE.MeshLambertMaterial({ color: "#7a4f33" }), 0.15);
  const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wood);
  box.castShadow = true;
  g.add(box);
  for (const [bx, by, bz, bw, bh, bd] of [
    [-w / 2 + 0.03, 0, 0, 0.06, h, d], [w / 2 - 0.03, 0, 0, 0.06, h, d],
    [0, h / 2 - 0.03, 0, w, 0.06, d],
  ] as [number, number, number, number, number, number][]) {
    const bat = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), dark);
    bat.position.set(bx, by, bz);
    g.add(bat);
  }
  return g;
}

type Mats = Record<string, THREE.Material>;

/** deterministic hash in [0, 1) */
const hh = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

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
  private shell: THREE.Group;
  private crate: THREE.Group;
  private smoke: THREE.Mesh[] = [];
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

    // ---- static world: ground zones ----
    const b = new Batch();
    M.ground = lam("wjGround", () => ({ map: groundTex("#7a8a4a") }));
    M.dirt = lam("wjDirt", () => ({ map: groundTex("#8a6a4a") }));
    M.passDirt = lam("wjPassDirt", () => ({ map: groundTex("#9a7a55") }));
    M.lawn = lam("wjLawn", () => ({ color: "#4a8a3a" }));
    b.add(quadUp(-90, 90, -90, 90, 40, 60), M.ground); // dry grass base, y=0
    b.add(quadUp(-3, 3, -4, 30, 2, 12, 0.02), M.dirt); // battlefield supply path
    b.add(quadUp(-52, -28, 2, 18, 6, 5, 0.02), M.passDirt); // Iran pass dirt road
    b.add(quadUp(28, 54, 2, 28, 6, 7, 0.02), M.dirt); // camp ground
    b.add(quadUp(-52, -28, 44, 64, 6, 6, 0.05), M.lawn); // zoo lawn, raised 0.05
    b.add(quadUp(28, 54, 44, 64, 6, 6, 0.05), M.lawn); // statue garden lawn, raised 0.05
    // ---- green hills on the horizon (flattened spheres) ----
    const hillSpots: [number, number, number, number, number][] = [
      [-70, -70, 40, 8, 18], [70, -75, 45, 10, 20], [0, -95, 60, 11, 22], [-90, 10, 35, 7, 16], [90, 0, 38, 8, 18],
      [-60, 60, 35, 7, 16], [60, 65, 40, 8, 18],
    ];
    const hillMat = lam("wjHill", () => ({ color: "#3d7a30" }));
    const hillMatD = lam("wjHillDark", () => ({ color: "#2f5f26" }));
    for (const [mx, mz, sx, sy, sz] of hillSpots) {
      const m = new THREE.SphereGeometry(1, 20, 12);
      m.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(mx, -0.5, mz), new THREE.Quaternion(), new THREE.Vector3(sx, sy, sz)));
      b.add(m, hillMat);
      const cap = new THREE.SphereGeometry(1, 20, 12);
      cap.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(mx, sy * 0.55, mz), new THREE.Quaternion(), new THREE.Vector3(sx * 0.92, sy * 0.5, sz * 0.92)));
      b.add(cap, hillMatD);
    }
    // ---- MONTE CASSINO: a big mountain at z=-60 with monastery ruins on top ----
    {
      const mtnMat = lam("wjMountain", () => ({ color: "#6a7a5a" }));
      const mtnMatD = lam("wjMountainDark", () => ({ color: "#55684a" }));
      const mtn = new THREE.ConeGeometry(30, 30, 24);
      mtn.applyMatrix4(new THREE.Matrix4().makeTranslation(MOUNTAIN[0], 15, MOUNTAIN[2]));
      b.add(mtn, mtnMat);
      const mtn2 = new THREE.ConeGeometry(20, 22, 20);
      mtn2.applyMatrix4(new THREE.Matrix4().makeTranslation(MOUNTAIN[0] - 26, 11, MOUNTAIN[2] - 8));
      b.add(mtn2, mtnMatD);
      const mtn3 = new THREE.ConeGeometry(18, 20, 20);
      mtn3.applyMatrix4(new THREE.Matrix4().makeTranslation(MOUNTAIN[0] + 28, 10, MOUNTAIN[2] - 6));
      b.add(mtn3, mtnMatD);
      // monastery ruins on the summit: broken stone walls of different heights
      const stone = lam("wjStone", () => ({ color: "#b8b0a0" }));
      const stoneD = lam("wjStoneD", () => ({ color: "#9a9284" }));
      const ruinY = 27.5;
      const walls: [number, number, number, number, number, number][] = [
        // x, z, w, h, d, yaw — broken walls around the summit (x -6..6, z -66..-54)
        [-4, -62, 6, 5, 1, 0], [3, -63, 5, 3.5, 1, 0.2], [-2, -58, 4, 2.5, 1, -0.3],
        [5, -58, 1, 4, 4, 0], [-6, -58, 1, 6, 3, 0], [0, -65, 8, 2, 1, 0],
      ];
      for (const [wx, wz, ww, wh, wd, yaw] of walls) {
        const g = new THREE.BoxGeometry(ww, wh, wd);
        g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(wx, ruinY + wh / 2, wz),
          new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw), new THREE.Vector3(1, 1, 1)));
        b.add(g, wh > 4 ? stone : stoneD);
      }
      // a ruined tower stub
      const tower = new THREE.CylinderGeometry(1.6, 2.0, 7, 10);
      tower.applyMatrix4(new THREE.Matrix4().makeTranslation(6, ruinY + 3.5, -62));
      b.add(tower, stone);
    }
    // ---- camp tents (4, around the enlistment table) ----
    buildTent(b, 32, 8, 0.2, 4, 3.5, 2.2);
    buildTent(b, 48, 8, -0.2, 4, 3.5, 2.2);
    buildTent(b, 33, 24, 0.5, 4.5, 3.5, 2.4);
    buildTent(b, 49, 24, -0.4, 4, 3.5, 2.2);
    // ---- flag pole with the Polish flag (white over red) at the camp ----
    {
      const poleMat = lam("wjFlagPole", () => ({ color: "#6e4b33" }));
      b.add(new THREE.CylinderGeometry(0.06, 0.08, 7, 8), poleMat, new THREE.Matrix4().makeTranslation(40, 3.5, 6));
      const white = lam("wjFlagW", () => ({ color: "#f4f0e6", side: THREE.DoubleSide }));
      const red = lam("wjFlagR", () => ({ color: "#c8323a", side: THREE.DoubleSide }));
      b.add(quad(V(40.06, 5.6, 6), V(42.2, 5.6, 6), V(42.2, 6.3, 6), V(40.06, 6.3, 6)), white);
      b.add(quad(V(40.06, 4.9, 6), V(42.2, 4.9, 6), V(42.2, 5.6, 6), V(40.06, 5.6, 6)), red);
    }
    // ---- enlistment table (small, beside Wojtek's spot) ----
    {
      const wood = lam("wjTable", () => ({ color: "#8a6a4e" }));
      const dark = lam("wjTableD", () => ({ color: "#5a3b2a" }));
      b.add(new THREE.BoxGeometry(1.4, 0.08, 0.8), wood, new THREE.Matrix4().makeTranslation(42.8, 0.78, 12));
      for (const [lx, lz] of [[-0.6, -0.3], [0.6, -0.3], [-0.6, 0.3], [0.6, 0.3]] as [number, number][]) {
        b.add(new THREE.BoxGeometry(0.08, 0.78, 0.08), dark, new THREE.Matrix4().makeTranslation(42.8 + lx, 0.39, 12 + lz));
      }
      // the paybook: a small white paper on the table
      const paper = lam("wjPaper", () => ({ color: "#f4f1ea" }));
      b.add(new THREE.BoxGeometry(0.3, 0.02, 0.22), paper, new THREE.Matrix4().makeTranslation(42.8, 0.83, 12));
    }
    // ---- statue plinth (low stone slab, 0.25 m — the bronze bear + soldier
    // stand on it at y=0.25 in cast.ts) ----
    {
      const plinth = lam("wjPlinth", () => ({ color: "#b7b4ad" }));
      b.add(new THREE.BoxGeometry(5, 0.25, 2.2), plinth, new THREE.Matrix4().makeTranslation(40, 0.125, 52));
    }
    b.build(R);

    // ---- THE ARTILLERY GUNS: three 25-pounders in a row, barrels toward -z ----
    {
      const gun1 = buildGun(); gun1.position.set(-7, 0, -2); gun1.rotation.y = 0.15; R.add(gun1);
      const gun2 = buildGun(); gun2.position.set(0, 0, -4); gun2.rotation.y = -0.1; R.add(gun2);
      const gun3 = buildGun(); gun3.position.set(7, 0, -2); gun3.rotation.y = -0.2; R.add(gun3);
    }

    // ---- THE SUPPLY TRUCK beside the path (x=7, so it never blocks the camera) ----
    {
      const truck = buildTruck();
      truck.position.set(7, 0, 26); truck.rotation.y = Math.PI; // facing the guns (-z)
      R.add(truck);
    }

    // ---- ammunition crates: stacks by the truck, by the guns, and along the path ----
    {
      const stacks: [number, number, number, number][] = [
        // x, z, count, yaw
        [4.5, 24, 4, 0.2], [5.5, 22.5, 3, -0.3], [-4, 2, 3, 0.4], [4, 0, 2, 0.1],
        [36, 10, 4, 0.3], [47, 18, 3, -0.2], [-46, 16, 3, 0.5],
      ];
      for (const [cx, cz, n, yaw] of stacks) {
        for (let i = 0; i < n; i++) {
          const c = crateGeo(0.55, 0.4, 0.45);
          const row = Math.floor(i / 2), col = i % 2;
          c.position.set(cx + col * 0.6 - 0.3, 0.2 + row * 0.42, cz + (col ? 0.1 : -0.1));
          c.rotation.y = yaw;
          R.add(c);
        }
      }
    }

    // ---- sandbags along the supply path (rows of rounded sacks) ----
    {
      const parts: THREE.BufferGeometry[] = [];
      for (let i = 0; i < 12; i++) {
        for (const sx of [-3.6, 3.6]) {
          const s = new THREE.SphereGeometry(0.32, 10, 8);
          s.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(sx + (hh(i, 3) - 0.5) * 0.3, 0.18, -2 + i * 2.6),
            new THREE.Quaternion(), new THREE.Vector3(1.3, 0.55, 1)));
          parts.push(s);
        }
      }
      const bagMat = twoTone(new THREE.MeshLambertMaterial({ color: "#a8906a" }), 0.15);
      const bags = new THREE.Mesh(mergeGeometries(parts)!, bagMat);
      bags.castShadow = bags.receiveShadow = true;
      R.add(bags);
    }

    // ---- THE SHELL (hook): a brass artillery shell, held upright in Wojtek's paws ----
    {
      const g = new THREE.Group();
      const brass = twoTone(new THREE.MeshLambertMaterial({ color: "#c8a24e" }), 0.15);
      const dark = twoTone(new THREE.MeshLambertMaterial({ color: "#3a3a30" }), 0.15);
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.42, 14), brass);
      body.position.y = 0; body.castShadow = true;
      g.add(body);
      const nose = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.16, 14), brass);
      nose.position.y = 0.29; nose.castShadow = true;
      g.add(nose);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.06, 14), dark);
      base.position.y = -0.24;
      g.add(base);
      this.shell = g;
      R.add(g);
    }
    // ---- THE CRATE (supply trips): a wooden ammo crate carried at the chest ----
    {
      this.crate = crateGeo(0.55, 0.42, 0.45);
      R.add(this.crate);
    }

    // ---- gun smoke puffs (visible only in the battle shot, S4) ----
    {
      const smokeMat = twoTone(new THREE.MeshLambertMaterial({ color: "#d8d8d2", transparent: true, opacity: 0.85 }), 0.15);
      for (const [sx, sz, sy] of [[-7, -4, 2.6], [0, -6, 2.8], [7, -4, 2.6], [-3, -5, 3.4], [4, -6, 3.2]] as [number, number, number][]) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(0.9, 12, 10), smokeMat);
        puff.position.set(sx, sy, sz); puff.scale.set(1, 0.75, 1);
        this.smoke.push(puff); R.add(puff);
      }
    }

    // ---- zoo fence: low posts + two rails around the enclosure ----
    {
      const b2 = new Batch();
      const postMat = lam("wjFence", () => ({ color: "#6e4b33" }));
      const railMat = lam("wjRail", () => ({ color: "#8a6a4e" }));
      const x0 = -46, x1 = -34, z0 = 47, z1 = 57;
      for (let x = x0; x <= x1; x += 2) {
        b2.add(new THREE.CylinderGeometry(0.05, 0.06, 1.1, 8), postMat, new THREE.Matrix4().makeTranslation(x, 0.55, z0));
        b2.add(new THREE.CylinderGeometry(0.05, 0.06, 1.1, 8), postMat, new THREE.Matrix4().makeTranslation(x, 0.55, z1));
      }
      for (let z = z0; z <= z1; z += 2) {
        b2.add(new THREE.CylinderGeometry(0.05, 0.06, 1.1, 8), postMat, new THREE.Matrix4().makeTranslation(x0, 0.55, z));
        b2.add(new THREE.CylinderGeometry(0.05, 0.06, 1.1, 8), postMat, new THREE.Matrix4().makeTranslation(x1, 0.55, z));
      }
      for (const [rx, rz, ry, len] of [
        [0, z0, 0, x1 - x0], [0, z1, 0, x1 - x0],
      ] as [number, number, number, number][]) {
        for (const hy of [0.5, 0.95]) {
          b2.add(new THREE.BoxGeometry(len, 0.07, 0.07), railMat, new THREE.Matrix4().makeTranslation((x0 + x1) / 2 + rx, hy, rz));
        }
      }
      for (const [rx, rz] of [[x0, 0], [x1, 0]] as [number, number][]) {
        for (const hy of [0.5, 0.95]) {
          b2.add(new THREE.BoxGeometry(0.07, 0.07, z1 - z0), railMat, new THREE.Matrix4().makeTranslation(rx, hy, (z0 + z1) / 2));
        }
      }
      b2.build(R);
    }

    // ---- grass: REAL GREEN GRASS — thin blades standing from the ground, varied
    // height and green, dense tufts, never cones/pyramids (zoo + statue garden + camp edges) ----
    {
      const pos: number[] = [], col: number[] = [];
      let seed = 7;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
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
      const lawns: [number, number, number, number][] = [
        [-52, -28, 44, 64], [28, 54, 44, 64], // zoo + statue garden
        [28, 54, 28, 34], [-52, -28, 18, 24], // camp + pass edges
      ];
      for (const [x0, x1, z0, z1] of lawns) {
        for (let i = 0; i < 90; i++) {
          const x = x0 + rnd() * (x1 - x0), z = z0 + rnd() * (z1 - z0);
          const n = 5 + Math.floor(rnd() * 5);
          for (let k = 0; k < n; k++) blade(x + (rnd() - 0.5) * 0.5, z + (rnd() - 0.5) * 0.5);
        }
      }
      const gg = new THREE.BufferGeometry();
      gg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      gg.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
      gg.computeVertexNormals();
      const grassMat = twoTone(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), 0.15);
      const grass = new THREE.Mesh(gg, grassMat);
      grass.receiveShadow = true;
      R.add(grass);
      // green bushes: flattened green spheres, scattered in the zoo + garden
      const bushParts: THREE.BufferGeometry[] = [];
      let seed2 = 55;
      const rnd2 = () => { seed2 = (seed2 * 16807) % 2147483647; return seed2 / 2147483647; };
      for (let i = 0; i < 12; i++) {
        const x = i < 6 ? -50 + rnd2() * 20 : 30 + rnd2() * 20;
        const z = i < 6 ? 46 + rnd2() * 16 : 46 + rnd2() * 16;
        const s = new THREE.SphereGeometry(0.4 + rnd2() * 0.35, 10, 8);
        s.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.06, z), new THREE.Quaternion(), new THREE.Vector3(1, 0.5, 1)));
        bushParts.push(s);
      }
      const bushMat = twoTone(new THREE.MeshLambertMaterial({ color: "#3d7a30" }), 0.15);
      const bushes = new THREE.Mesh(mergeGeometries(bushParts)!, bushMat);
      bushes.castShadow = bushes.receiveShadow = true;
      R.add(bushes);
    }

    // ---- trees: MANY, round green canopies — far from every camera path ----
    // Camera safety (Video 17 lesson): every trunk is >= 5 m from every camera path.
    {
      const trunks: THREE.BufferGeometry[] = [], leaves: THREE.BufferGeometry[] = [];
      const spots: [number, number, number][] = [
        [-14, 8, 5], [-16, 30, 5.5], [14, 12, 5], [16, 32, 5], [-12, -12, 5.5], [12, -14, 5],
        [28, 34, 5], [56, 10, 5.5], [58, 30, 5], [30, -6, 5],
        [-58, 0, 5], [-24, 28, 5.5], [-56, 30, 5], [-26, -8, 5],
        [-54, 44, 5], [-26, 46, 5.5], [-54, 62, 5], [-28, 64, 5],
        [28, 44, 5], [54, 46, 5.5], [28, 64, 5], [54, 62, 5],
        [-70, -30, 7], [70, -25, 7], [-70, 50, 6], [70, 55, 6], [0, -45, 6],
      ];
      spots.forEach(([x, z, h], i) => addTree(trunks, leaves, x, z, h, i * 2.3 + 4));
      const trunkMat = twoTone(new THREE.MeshLambertMaterial({ color: "#6e4b33" }), 0.15);
      const leafMat = twoTone(new THREE.MeshLambertMaterial({ color: "#3d8a2f" }), 0.15);
      const tm = new THREE.Mesh(mergeGeometries(trunks)!, trunkMat);
      const lm = new THREE.Mesh(mergeGeometries(leaves)!, leafMat);
      tm.castShadow = lm.castShadow = true; tm.receiveShadow = lm.receiveShadow = true;
      R.add(tm, lm);
    }

    // ---- rocks: grey round boulders in the pass (MANY) + a few on the battlefield ----
    {
      const parts: THREE.BufferGeometry[] = [];
      const spots: [number, number, number][] = [
        [-50, 4, 0.8], [-46, 20, 0.6], [-34, 2, 0.9], [-30, 14, 0.7], [-52, 12, 0.6],
        [-38, 24, 0.8], [-28, 6, 0.5], [-48, 26, 0.7], [-32, 22, 0.6], [-44, 8, 0.5],
        [-10, -8, 0.6], [10, -10, 0.5], [-14, 20, 0.5], [12, 24, 0.6],
      ];
      for (const [x, z, r] of spots) {
        const s = new THREE.SphereGeometry(r, 10, 8);
        s.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.06, z), new THREE.Quaternion(), new THREE.Vector3(1, 0.55, 1)));
        parts.push(s);
      }
      const rockMat = twoTone(new THREE.MeshLambertMaterial({ color: "#8a8a84" }), 0.15);
      const rocks = new THREE.Mesh(mergeGeometries(parts)!, rockMat);
      rocks.castShadow = rocks.receiveShadow = true;
      R.add(rocks);
    }

    // ---- benches in the zoo + statue garden ----
    {
      const bench = (x: number, z: number, yaw: number) => {
        const g = new THREE.Group();
        const wood = twoTone(new THREE.MeshLambertMaterial({ color: "#8a6a4e" }), 0.15);
        const dark = twoTone(new THREE.MeshLambertMaterial({ color: "#2a2a2e" }), 0.15);
        const seat = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.08, 0.5), wood);
        seat.position.y = 0.45; seat.castShadow = true;
        g.add(seat);
        const back = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.5, 0.06), wood);
        back.position.set(0, 0.75, -0.24); back.castShadow = true;
        g.add(back);
        for (const lx of [-0.8, 0.8]) {
          const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.45, 0.45), dark);
          leg.position.set(lx, 0.22, 0);
          g.add(leg);
        }
        g.position.set(x, 0.05, z); g.rotation.y = yaw;
        R.add(g);
      };
      bench(-48, 60, Math.PI);
      bench(-32, 60, Math.PI);
      bench(32, 60, Math.PI);
      bench(48, 60, Math.PI);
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
    // ---- THE SHELL / CRATE in Wojtek's paws (only when he is on screen carrying) ----
    const what = carrying(f);
    const showProp = what !== null && ((id === 1 && (f < 60 || f >= 150)) || (id === 4 && f >= STOOD) || (id === 5 && f >= UNLUCKILY) || id === 6);
    this.shell.visible = showProp && what === "shell";
    this.crate.visible = showProp && what === "crate";
    if (showProp) {
      const w = wojtekPath(f);
      // the prop sits at his chest, offset toward the camera so it never crosses his face
      const dx = cam.position.x - w.x, dz = cam.position.z - w.z, dl = Math.hypot(dx, dz) || 1;
      const px = w.x + (dx / dl) * 0.32, pz = w.z + (dz / dl) * 0.32;
      if (what === "shell") {
        this.shell.position.set(px, 0.85, pz);
        this.shell.rotation.set(0.15, 0, 0);
      } else {
        this.crate.position.set(px, 0.82, pz);
        this.crate.rotation.set(0, Math.atan2(dx, dz), 0);
      }
    }
    // ---- gun smoke: only in the battle shot (S4) ----
    const showSmoke = id === 4;
    this.smoke.forEach((p, i) => {
      p.visible = showSmoke;
      if (showSmoke) {
        const s2 = 1 + 0.08 * Math.sin(f * 0.03 + i * 2.1);
        p.scale.set(s2 * 1.6, s2 * 1.1, s2 * 1.6); // QA FIX 2 Des 2026: was (s2, s2*0.75, s2) — the puffs read as small white eggs floating in the sky; bigger reads as gun smoke
      }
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
      const [w2, h2, k] = p2.size ?? [300, 500, 0.5];
      a.r = this.pool.req(p2.key, w2, h2, k, p2.draw);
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
    void tau; void smooth; void clamp01; void D0; void AFTER;
    return focus;
  }
}
