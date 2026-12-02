// Tambora 1815 — EASY-RENDER version (TamboraEasy, 720x1280, 30 fps, 2442 frames).
// Mount Tambora on Sumbawa (stratovolcano cone + ash column + crater), the village at
// its foot (thatched houses, green rice fields, palms, villagers), the New England farm
// (snow falling on the June wheat field), and the Geneva villa (Mary Shelley writing at
// her desk by a rainy window, lightning, monster shadow on the wall).
// THE CUTAWAY (S6 only): the sun disc + a dark ash curtain sliding across it until the
// sun is covered, green earth band below — like the es puter bucket in the reference
// video. MANY trees (round sphere canopies + palms), real grass blades, rocks, clouds.
// No DOF, no bloom, MSAA 0, shadow map 1024.
// Anti-flicker: grass / rocks / paths sit 0.05-0.1 m above the ground plane, never coplanar;
// the peak / column / curtain / shockwave animate over 30-150 f (no pop-in anywhere).
// Camera safety (Video 17 lesson): every tree trunk stands >= 5 m from every camera path.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Batch, V, lam, house, quad, boxGeo } from "./build";
import { ctex } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, D0, SHOTS, VOLCANO, VILLAGE, FARM, VILLA, LAKE,
  camAt, V3, smooth, clamp01, ShotDef, eruptionU, hookU, peakU, craterSmokeU, ashFallU, shockU,
  curtainU, snowU, lightningU, monsterU, quillU } from "./story";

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

/** one palm: tall thin trunk + 6 long drooping fronds (thin angled boxes) — reads as a
 *  palm in 1 second, not a round tree. Fronds are separate meshes (they droop). */
function addPalm(parent: THREE.Object3D, x: number, z: number, h: number, seed: number) {
  const g = new THREE.Group();
  const trunkMat = twoTone(new THREE.MeshLambertMaterial({ color: "#8f6a45" }), 0.15);
  const frondMat = twoTone(new THREE.MeshLambertMaterial({ color: "#3f8f3c", side: THREE.DoubleSide }), 0.15);
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.02 * h, 0.03 * h, h, 8), trunkMat); // thin trunk (was 0.09/0.16*h = a 2.5 m fat cone — read as a traffic cone, not a palm)
  trunk.position.y = h / 2; trunk.castShadow = true;
  g.add(trunk);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + seed;
    const frond = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.04, 3.0), frondMat);
    frond.position.set(Math.cos(a) * 1.3, h - 0.15, Math.sin(a) * 1.3);
    frond.rotation.y = -a + Math.PI / 2;
    frond.rotation.x = 0.55; // droop down
    frond.castShadow = true;
    g.add(frond);
  }
  const nuts = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8),
    twoTone(new THREE.MeshLambertMaterial({ color: "#7a5a34" }), 0.15));
  nuts.position.y = h - 0.3;
  g.add(nuts);
  g.position.set(x, 0, z);
  parent.add(g);
}

/** Sumbawa 1815 thatched hut on short stilts — woven-bamboo walls, steep 4-sided
 *  thatch pyramid roof, dark door + small window. NOT the European house() builder
 *  (shuttered 2-storey facades are wrong for an 1815 Sumbawa village — SAMA PERSIS).
 *  Front faces local +z; yaw rotates it. */
function hut(b: Batch, x: number, z: number, yaw: number, w: number, d: number, wallH: number) {
  const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, 0, z);
  const wall = lam("hutWall", () => ({ color: "#a08050", side: THREE.DoubleSide }));
  const thatch = lam("hutThatch", () => ({ color: "#c8a85a", side: THREE.DoubleSide }));
  const dark = lam("hutDark", () => ({ color: "#3a2a1a", side: THREE.DoubleSide }));
  const hw = w / 2, hd = d / 2, legH = 0.7, roofH = 2.4;
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) { // stilts
    b.add(boxGeo(V(-0.11, 0, -0.11), V(0.11, legH, 0.11)), dark,
      m.clone().multiply(new THREE.Matrix4().makeTranslation(sx * (hw - 0.35), 0, sz * (hd - 0.35))));
  }
  b.add(quad(V(-hw, legH, hd), V(hw, legH, hd), V(hw, legH, -hd), V(-hw, legH, -hd)), wall, m); // floor
  b.add(quad(V(-hw, legH, hd), V(hw, legH, hd), V(hw, legH + wallH, hd), V(-hw, legH + wallH, hd)), wall, m); // front
  b.add(quad(V(hw, legH, -hd), V(-hw, legH, -hd), V(-hw, legH + wallH, -hd), V(hw, legH + wallH, -hd)), wall, m); // back
  b.add(quad(V(-hw, legH, -hd), V(-hw, legH, hd), V(-hw, legH + wallH, hd), V(-hw, legH + wallH, -hd)), wall, m); // left
  b.add(quad(V(hw, legH, hd), V(hw, legH, -hd), V(hw, legH + wallH, -hd), V(hw, legH + wallH, hd)), wall, m); // right
  b.add(quad(V(-0.45, legH, hd + 0.02), V(0.45, legH, hd + 0.02), V(0.45, legH + 1.7, hd + 0.02), V(-0.45, legH + 1.7, hd + 0.02)), dark, m); // door
  b.add(quad(V(1.0, legH + 1.3, hd + 0.02), V(1.7, legH + 1.3, hd + 0.02), V(1.7, legH + 2.0, hd + 0.02), V(1.0, legH + 2.0, hd + 0.02)), dark, m); // small window
  const roof = new THREE.ConeGeometry(Math.hypot(hw + 0.5, hd + 0.5), roofH, 4);
  roof.rotateY(Math.PI / 4);
  roof.translate(0, legH + wallH + roofH / 2 - 0.15, 0);
  b.add(roof, thatch, m);
}

/** deterministic hash in [0, 1) */
const hh = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight; private fill: THREE.DirectionalLight;
  private villaLamp: THREE.PointLight; // warm candle lamp inside the villa room (S8)
  private windowFlash: THREE.PointLight; // lightning flash outside Mary's window (S8)
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#b8d0ec", 25, 600);
  private sunDisc: THREE.Sprite; private sunHalo: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private clouds: THREE.Mesh[] = [];
  private birds: { g: THREE.Group; wl: THREE.Mesh; wr: THREE.Mesh; r: number; y: number; a0: number }[] = [];
  private volcanoPeak: THREE.Mesh;
  private lavaGlow: THREE.Mesh;
  private ashColumn: THREE.Group;
  private ashCap: THREE.Mesh;
  private craterSmoke: THREE.Mesh[] = [];
  private flyRocks: THREE.Mesh[] = [];
  private shockRing: THREE.Mesh;
  private ashGround: THREE.Mesh;
  private ashFall: THREE.Group;
  private snowFall: THREE.Group;
  private rainStreaks: THREE.Group;
  private cutaway: THREE.Group;
  private cutSun: THREE.Mesh;
  private cutCurtain: THREE.Group; // pleated: 9 vertical fold strips + a rod, slides as one
  private quill: THREE.Group;
  private candleFlame: THREE.Mesh;
  private monsterShadow: THREE.Mesh;
  private snowPatches: THREE.Group;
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
    // warm point light inside the villa room (the interior has no sky light) + lightning flash
    this.villaLamp = new THREE.PointLight("#ffb36b", 10, 12, 1.5);
    this.villaLamp.position.set(60, 2.6, -39);
    this.windowFlash = new THREE.PointLight("#cfe0ff", 0, 30, 1.2);
    this.windowFlash.position.set(60, 3, -46);
    R.add(this.hemi, this.sun, this.sun.target, this.fill, this.fill.target, this.villaLamp, this.windowFlash);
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

    // ---- static world: ground, rice fields, lake, farm wheat, villa room ----
    const b = new Batch();
    M.ground = lam("tbGround", () => ({ color: "#5da244" }));
    M.riceGreen = lam("tbRiceGreen", () => ({ color: "#4a9a3a" }));
    M.riceWater = lam("tbRiceWater", () => ({ color: "#7fb8c8" }));
    M.dirt = lam("tbDirt", () => ({ color: "#a08055" }));
    M.wood = lam("tbWood", () => ({ color: "#a07a4e" }));
    M.woodDark = lam("tbWoodDark", () => ({ color: "#6e4b33" }));
    M.thatch = lam("tbThatch", () => ({ color: "#d8b96a" }));
    M.volcanoRock = lam("tbVolcanoRock", () => ({ color: "#5a4a44" }));
    M.volcanoDark = lam("tbVolcanoDark", () => ({ color: "#3a3230" }));
    M.ashGrey = lam("tbAshGrey", () => ({ color: "#8a8580" }));
    M.wheat = lam("tbWheat", () => ({ color: "#d8b45a" }));
    M.snow = lam("tbSnow", () => ({ color: "#f2f6fa" }));
    M.lakeBlue = lam("tbLakeBlue", () => ({ color: "#3a7ab8" }));
    M.wallCream = lam("tbWallCream", () => ({ color: "#efe3c8" }));
    M.wallWhite = lam("tbWallWhite", () => ({ color: "#f4f1ea" }));
    M.glassWarm = lam("tbGlassWarm", () => ({ color: "#ffd98a" }));
    M.glassRain = lam("tbGlassRain", () => ({ color: "#7a90a8" }));
    M.paperWhite = lam("tbPaperWhite", () => ({ color: "#f4f1ea" }));
    M.candleWax = lam("tbCandleWax", () => ({ color: "#f7ead0" }));
    M.sackTan = lam("tbSackTan", () => ({ color: "#c8a06a" }));
    M.brick = lam("tbBrick", () => ({ color: "#9a4a3a" }));
    b.add(quadUp(-110, 110, -130, 130, 60, 60), M.ground); // grass ground y=0
    // rice fields around the village (green paddies with water sheen)
    b.add(quadUp(-24, -8, -20, -8, 4, 3, 0.05), M.riceGreen);
    b.add(quadUp(8, 24, -20, -8, 4, 3, 0.05), M.riceGreen);
    b.add(quadUp(-20, -10, -18, -10, 3, 2, 0.06), M.riceWater);
    b.add(quadUp(12, 20, -18, -10, 2, 2, 0.06), M.riceWater);
    b.add(quadUp(-6, 6, 2, 12, 3, 2, 0.05), M.riceGreen); // paddy in front of the village
    // dirt path through the village (villagers flee along it, +z)
    b.add(quadUp(-2.5, 2.5, -14, 12, 1, 6, 0.06), M.dirt);
    // Lake Geneva behind the villa
    b.add(quadUp(40, 84, -78, -48, 10, 7, 0.05), M.lakeBlue);
    // wheat field at the farm (golden, June)
    b.add(quadUp(-78, -44, -56, -26, 8, 7, 0.05), M.wheat);
    // ---- Mount Tambora: big stratovolcano cone + crater rim + dark crater floor ----
    // (merged into the batch as static geometry; the peak tip is a SEPARATE mesh that
    // shrinks when the top blows off at "blew" 754f)
    {
      const cone = new THREE.ConeGeometry(60, 52, 32);
      cone.translate(VOLCANO[0], 26, VOLCANO[2]);
      b.add(cone, M.volcanoRock);
      const rim = new THREE.TorusGeometry(7.5, 1.6, 10, 24);
      rim.rotateX(Math.PI / 2);
      rim.translate(VOLCANO[0], 51.5, VOLCANO[2]);
      b.add(rim, M.volcanoDark);
      const craterFloor = new THREE.CylinderGeometry(7.5, 7.5, 1, 24);
      craterFloor.translate(VOLCANO[0], 51, VOLCANO[2]);
      b.add(craterFloor, M.volcanoDark);
      // dark lava rock + ash slope streaks down the cone — each streak HUGS the slope:
      // the cone narrows 60/52 m per metre of height, so a straight streak must lean
      // atan2(60,52) = 49 deg toward the axis and sit at the surface radius of its
      // centre height (the old 30 m streaks at fixed r=32, tilted only 28 deg, stuck
      // 10 m out of the slope at the top and read as dark pillars in the sky — QA)
      const tilt = Math.atan2(60, 52);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + 0.4;
        const streak = new THREE.BoxGeometry(2.5, 14, 0.6);
        const r = 60 * (1 - 18 / 52); // cone surface radius at the streak centre height (y=18)
        streak.applyMatrix4(new THREE.Matrix4().compose(
          new THREE.Vector3(VOLCANO[0] + Math.cos(a) * r, 18, VOLCANO[2] + Math.sin(a) * r),
          new THREE.Quaternion().setFromEuler(new THREE.Euler(tilt * Math.sin(a), a, tilt * Math.cos(a))),
          new THREE.Vector3(1, 1, 1)));
        b.add(streak, M.volcanoDark);
      }
    }
    // ---- Sumbawa thatched huts (hut builder) + New England farmhouse (house builder) ----
    {
      const hb = new Batch();
      hut(hb, -11, -13, 0.3, 5, 4.5, 2.6); // Sumbawa hut 1
      hut(hb, 10, -14, -0.3, 5, 4.5, 2.6); // Sumbawa hut 2
      hut(hb, -15, 3, 1.2, 5, 4.5, 2.6);   // Sumbawa hut 3
      hut(hb, 13, 5, -1.2, 5, 4.5, 2.6);   // Sumbawa hut 4
      house(hb, -62, -46, 0.2, 8, 8, 7, 3); // New England farmhouse (European builder is correct here)
      // NOTE: no exterior villa house() here — S8 is INSIDE the villa room (open-front
      // interior built below); a house front at z=-39.5 would block the cameras.
      hb.build(R);
    }
    // ---- farm barn (red, gabled box) + empty wheat sacks by the farmer ----
    b.add(boxAt(6, 4.5, 5, -72, 2.25, -50), M.brick); // barn body
    b.add(boxAt(6.6, 0.3, 5.6, -72, 4.6, -50), M.thatch); // barn roof slab
    for (let i = 0; i < 3; i++) b.add(boxAt(0.9, 0.6, 0.6, -57 + i * 1.1, 0.36, -36.5), M.sackTan); // empty sacks
    // ---- villa interior room (open-front, camera looks in from +z): floor, back wall,
    // side walls, window with rain glass, desk + paper + candle ----
    b.add(quadUp(54, 66, -44, -34, 3, 2, 0.05), M.wood); // villa room wooden floor
    b.add(boxAt(12, 5.5, 0.2, 60, 2.75, -44.1), M.wallCream); // back wall (5.5 m tall so the outdoor trees never peek over it into the room shot)
    b.add(boxAt(0.2, 4.2, 10, 54.1, 2.1, -39), M.wallCream); // left wall
    b.add(boxAt(0.2, 4.2, 10, 65.9, 2.1, -39), M.wallCream); // right wall
    b.add(boxAt(2.4, 2.2, 0.1, 57, 2.4, -43.95), M.glassRain); // rainy window (left of desk)
    b.add(boxAt(0.15, 2.4, 0.15, 57, 2.4, -43.9), M.woodDark); // window mullion vertical
    b.add(boxAt(2.4, 0.15, 0.15, 57, 2.4, -43.9), M.woodDark); // window mullion horizontal
    b.add(boxAt(2.8, 0.12, 0.5, 57, 1.2, -43.8), M.woodDark); // window sill
    b.add(boxAt(1.8, 0.1, 0.9, 60, 0.85, -41.5), M.woodDark); // writing desk top
    for (const [lx, lz] of [[-0.75, -0.35], [0.75, -0.35], [-0.75, 0.35], [0.75, 0.35]] as const) {
      b.add(boxAt(0.1, 0.8, 0.1, 60 + lx, 0.45, -41.5 + lz), M.woodDark); // desk legs
    }
    b.add(quad(V(59.4, 0.92, -41.9), V(60.6, 0.92, -41.9), V(60.6, 0.92, -41.1), V(59.4, 0.92, -41.1)), M.paperWhite); // paper on the desk
    b.add(boxAt(0.12, 0.25, 0.12, 61.2, 1.03, -41.3), M.candleWax); // candle on the desk
    // bookshelf with books on the back wall (dressing, so the room is not empty)
    b.add(boxAt(3.0, 0.1, 0.4, 63.5, 1.8, -43.8), M.woodDark);
    for (let i = 0; i < 7; i++) b.add(boxAt(0.28, 0.5, 0.3, 62.4 + i * 0.36, 2.1, -43.8), i % 2 ? M.brick : M.wood);
    b.build(R);

    // ================= THE VOLCANO PEAK (shrinks at "blew") + LAVA GLOW =================
    {
      this.volcanoPeak = new THREE.Mesh(new THREE.ConeGeometry(9, 10, 24),
        twoTone(new THREE.MeshLambertMaterial({ color: "#5a4a44" }), 0.15));
      this.volcanoPeak.position.set(VOLCANO[0], 54, VOLCANO[2]);
      this.volcanoPeak.castShadow = true;
      R.add(this.volcanoPeak);
      this.lavaGlow = new THREE.Mesh(new THREE.ConeGeometry(6.5, 7, 20),
        new THREE.MeshBasicMaterial({ color: "#ff7a2a" }));
      this.lavaGlow.position.set(VOLCANO[0], 51.5, VOLCANO[2]);
      this.lavaGlow.visible = false;
      R.add(this.lavaGlow);
    }

    // ================= THE ASH COLUMN (grows with eruptionU) =================
    {
      this.ashColumn = new THREE.Group();
      const colMat = twoTone(new THREE.MeshLambertMaterial({ color: "#4a4a48" }), 0.15);
      const col = new THREE.Mesh(new THREE.CylinderGeometry(15, 7, 62, 20), colMat);
      col.position.y = 31;
      this.ashColumn.add(col);
      this.ashCap = new THREE.Mesh(new THREE.SphereGeometry(16, 20, 12), colMat);
      this.ashCap.scale.set(1, 0.45, 1);
      this.ashCap.position.y = 62;
      this.ashColumn.add(this.ashCap);
      this.ashColumn.position.set(VOLCANO[0], 52, VOLCANO[2]);
      this.ashColumn.scale.set(0.15, 0.15, 0.15);
      this.ashColumn.visible = false;
      R.add(this.ashColumn);
    }

    // ================= CRATER SMOKE (grey puffs rising, S1 on) =================
    {
      const smokeMat = new THREE.MeshLambertMaterial({ color: "#b8b8b8", transparent: true, opacity: 0.8 });
      for (let i = 0; i < 5; i++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(2.2, 10, 8), smokeMat);
        puff.position.set(VOLCANO[0], 54 + i * 2.5, VOLCANO[2]);
        puff.scale.setScalar(0.7 + i * 0.3);
        this.craterSmoke.push(puff);
        R.add(puff);
      }
    }

    // ================= FLYING ROCKS (flung out when the peak blows off) =================
    {
      const rockMat = twoTone(new THREE.MeshLambertMaterial({ color: "#3a3230" }), 0.15);
      for (let i = 0; i < 6; i++) {
        const rock = new THREE.Mesh(new THREE.SphereGeometry(0.9 + hh(i, 2) * 0.8, 8, 6), rockMat);
        rock.visible = false;
        this.flyRocks.push(rock);
        R.add(rock);
      }
    }

    // ================= SHOCKWAVE RING (races out at "blast") =================
    {
      this.shockRing = new THREE.Mesh(new THREE.TorusGeometry(1, 0.5, 8, 48),
        new THREE.MeshBasicMaterial({ color: "#e8e0c8", transparent: true, opacity: 0 }));
      this.shockRing.rotation.x = -Math.PI / 2;
      this.shockRing.position.set(VOLCANO[0], 0.25, -30);
      this.shockRing.visible = false;
      R.add(this.shockRing);
    }

    // ================= ASH-COVERED GROUND (village greys over as ash falls) =================
    {
      this.ashGround = new THREE.Mesh(quadUp(-26, 26, -22, 14, 6, 4, 0.08),
        new THREE.MeshLambertMaterial({ color: "#8a8580", transparent: true, opacity: 0 }));
      this.ashGround.visible = false;
      R.add(this.ashGround);
    }

    // ================= ASH FALL (dark dots over the village) + SNOW FALL (farm) =================
    {
      this.ashFall = new THREE.Group();
      const ashMat = new THREE.MeshBasicMaterial({ color: "#2a2624" });
      const dot = new THREE.SphereGeometry(0.09, 6, 5);
      for (let i = 0; i < 80; i++) {
        const m = new THREE.Mesh(dot, ashMat);
        m.position.set(-20 + hh(i, 1) * 40, hh(i, 2) * 12, -20 + hh(i, 3) * 30);
        this.ashFall.add(m);
      }
      this.ashFall.visible = false;
      R.add(this.ashFall);
      this.snowFall = new THREE.Group();
      const snowMat = new THREE.MeshBasicMaterial({ color: "#ffffff" });
      for (let i = 0; i < 80; i++) {
        const m = new THREE.Mesh(dot, snowMat);
        m.position.set(-78 + hh(i, 4) * 34, hh(i, 5) * 12, -56 + hh(i, 6) * 30);
        this.snowFall.add(m);
      }
      this.snowFall.visible = false;
      R.add(this.snowFall);
    }

    // ================= SNOW PATCHES on the wheat field (June snow, S7) =================
    {
      this.snowPatches = new THREE.Group();
      const snowMat = twoTone(new THREE.MeshLambertMaterial({ color: "#f2f6fa" }), 0.15);
      for (let i = 0; i < 6; i++) {
        const p = new THREE.Mesh(quadUp(-76 + hh(i, 7) * 28, -70 + hh(i, 7) * 28, -54 + hh(i, 8) * 22, -48 + hh(i, 8) * 22, 2, 2, 0.07), snowMat);
        this.snowPatches.add(p);
      }
      this.snowPatches.visible = false;
      R.add(this.snowPatches);
    }

    // ================= RAIN STREAKS outside Mary's window (S8) =================
    {
      this.rainStreaks = new THREE.Group();
      const rainMat = new THREE.MeshBasicMaterial({ color: "#b8d0e8", transparent: true, opacity: 0.7 });
      for (let i = 0; i < 20; i++) {
        const s = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.7, 0.03), rainMat);
        s.position.set(55.6 + hh(i, 9) * 2.8, 1.5 + hh(i, 10) * 2.5, -44.4);
        this.rainStreaks.add(s);
      }
      this.rainStreaks.visible = false;
      R.add(this.rainStreaks);
    }

    // ================= THE CUTAWAY (S6 only): sun + ash curtain + earth band =================
    {
      this.cutaway = new THREE.Group();
      this.cutSun = new THREE.Mesh(new THREE.CircleGeometry(2.4, 32),
        new THREE.MeshBasicMaterial({ color: "#ffd94a" }));
      this.cutSun.position.set(0, 6.5, -14);
      this.cutaway.add(this.cutSun);
      const sunRing = new THREE.Mesh(new THREE.TorusGeometry(2.4, 0.18, 8, 32),
        new THREE.MeshBasicMaterial({ color: "#e8a83a" }));
      sunRing.position.copy(this.cutSun.position);
      this.cutaway.add(sunRing);
      // pleated ash curtain: 9 vertical fold strips (alternating shades + depths so it
      // reads as cloth, not a black censor bar) + a wooden rod on top; slides as one group
      this.cutCurtain = new THREE.Group();
      for (let i = 0; i < 9; i++) {
        const fold = new THREE.Mesh(new THREE.BoxGeometry(2.0, 10, 0.18),
          new THREE.MeshLambertMaterial({ color: i % 2 ? "#2f2f36" : "#3a3a40", side: THREE.DoubleSide }));
        fold.position.set(-8 + i * 2, 0, i % 2 ? -0.12 : 0.12);
        this.cutCurtain.add(fold);
      }
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 18.5, 10),
        twoTone(new THREE.MeshLambertMaterial({ color: "#5a3b2a" }), 0.15));
      rod.rotation.z = Math.PI / 2;
      rod.position.set(0, 5.15, 0);
      this.cutCurtain.add(rod);
      this.cutCurtain.position.set(-16, 6.5, -13);
      this.cutaway.add(this.cutCurtain);
      const earth = new THREE.Mesh(new THREE.BoxGeometry(24, 1.2, 3),
        twoTone(new THREE.MeshLambertMaterial({ color: "#4a9a3a" }), 0.15));
      earth.position.set(0, 0.6, -13);
      this.cutaway.add(earth);
      const earthTop = new THREE.Mesh(new THREE.BoxGeometry(24, 0.2, 3),
        twoTone(new THREE.MeshLambertMaterial({ color: "#6fbf5a" }), 0.15));
      earthTop.position.set(0, 1.25, -13);
      this.cutaway.add(earthTop);
      // little houses + trees + people on the earth band so the scale reads (HARUS BANYAK:
      // the band must feel lived-in, not two lonely huts) + clouds + a clean pale backdrop
      // behind the whole set so it reads against sky, not the dark ash void
      const backdrop = new THREE.Mesh(new THREE.PlaneGeometry(46, 36),
        new THREE.MeshBasicMaterial({ color: "#cfe0e8", fog: false, side: THREE.DoubleSide }));
      backdrop.position.set(0, 6, -30);
      this.cutaway.add(backdrop);
      for (let i = 0; i < 6; i++) {
        const h = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.0, 1.2),
          twoTone(new THREE.MeshLambertMaterial({ color: "#d8a95f" }), 0.15));
        h.position.set(-10.5 + i * 4, 1.85, -13);
        this.cutaway.add(h);
        const roof = new THREE.Mesh(new THREE.ConeGeometry(1.0, 0.8, 4),
          twoTone(new THREE.MeshLambertMaterial({ color: "#b8644f" }), 0.15));
        roof.position.set(-10.5 + i * 4, 2.75, -13);
        roof.rotation.y = Math.PI / 4;
        this.cutaway.add(roof);
      }
      for (let i = 0; i < 5; i++) { // round-canopy trees behind the houses
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.7, 8),
          twoTone(new THREE.MeshLambertMaterial({ color: "#8f5d3b" }), 0.15));
        trunk.position.set(-8.5 + i * 4, 1.7, -14.2);
        this.cutaway.add(trunk);
        const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 10),
          twoTone(new THREE.MeshLambertMaterial({ color: "#2f6b28" }), 0.15));
        canopy.position.set(-8.5 + i * 4, 2.35, -14.2);
        this.cutaway.add(canopy);
      }
      const ppl: [number, string][] = [[-5, "#c8553a"], [0.5, "#5d7a3a"], [7, "#3f5a7a"]];
      for (const [x, c] of ppl) { // tiny people on the earth band, looking up at the sun
        const body = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.16, 0.6, 8),
          twoTone(new THREE.MeshLambertMaterial({ color: c }), 0.15));
        body.position.set(x, 1.65, -12.3);
        this.cutaway.add(body);
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8),
          twoTone(new THREE.MeshLambertMaterial({ color: "#c99067" }), 0.15));
        head.position.set(x, 2.1, -12.3);
        this.cutaway.add(head);
      }
      for (const [x, y] of [[-9, 10], [8, 11]] as const) { // soft clouds above the sun
        const cl = new THREE.Group();
        for (const [ox, oy, r] of [[-0.9, 0, 0.7], [0, 0.25, 0.9], [0.9, 0, 0.65]] as const) {
          const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8),
            new THREE.MeshBasicMaterial({ color: "#f4f8fa", fog: false }));
          puff.position.set(ox, oy, 0);
          cl.add(puff);
        }
        cl.position.set(x, y, -16);
        this.cutaway.add(cl);
      }
      this.cutaway.visible = false;
      // float the staged set high in the sky (sun + curtain + earth band) so the
      // background behind it is clean sky, not the village houses — the set sits at
      // y=39, well above the volcano slope (the old y=19 put the set INSIDE the cone's
      // footprint, so the brown slope filled the background instead of sky)
      this.cutaway.position.set(0, 39, -41);
      R.add(this.cutaway);
    }

    // ================= MARY'S QUILL + CANDLE FLAME + MONSTER SHADOW (S8) =================
    {
      this.quill = new THREE.Group();
      const quillMat = twoTone(new THREE.MeshLambertMaterial({ color: "#f4f1ea" }), 0.15);
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.03, 0.35, 8), quillMat);
      shaft.rotation.z = 0.7;
      this.quill.add(shaft);
      this.quill.position.set(60.2, 1.05, -41.5);
      R.add(this.quill);
      this.candleFlame = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.22, 8),
        new THREE.MeshBasicMaterial({ color: "#ffd98a" }));
      this.candleFlame.position.set(61.2, 1.28, -41.3);
      R.add(this.candleFlame);
      // the monster's shadow on the villa back wall: big hunched silhouette (flat card)
      this.monsterShadow = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 3.2),
        new THREE.MeshBasicMaterial({ color: "#1a2a1a", transparent: true, opacity: 0 }));
      this.monsterShadow.position.set(62.5, 2.2, -43.95);
      this.monsterShadow.visible = false;
      R.add(this.monsterShadow);
    }

    // ---- grass: REAL GRASS — thin blades standing from the ground, never cones/pyramids ----
    {
      const pos: number[] = [], col: number[] = [];
      let seed = 7;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const inBuilding = (x: number, z: number) =>
        (x > -26 && x < 26 && z > -22 && z < 14) || // village + rice fields (quads there)
        (x > 40 && x < 84 && z > -78 && z < -48) || // lake
        (x > -78 && x < -44 && z > -56 && z < -26) || // wheat field
        (x > 54 && x < 66 && z > -44 && z < -34) || // villa room
        (x > -60 && x < 60 && z > -150 && z < -30 && Math.hypot(x, z + 90) < 62); // volcano cone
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
        const x = -95 + rnd() * 190, z = -100 + rnd() * 200;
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

    // ---- wheat stalks in the farm field (golden blades, like grass but wheat-coloured) ----
    {
      const pos: number[] = [], col: number[] = [];
      let seed = 23;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const gold = new THREE.Color("#d8b45a"), goldTip = new THREE.Color("#f0d080");
      for (let i = 0; i < 200; i++) {
        const x = -76 + rnd() * 30, z = -54 + rnd() * 26;
        const h = 0.7 + rnd() * 0.4, w = 0.03;
        const a = rnd() * Math.PI * 2, lean = 0.08 + rnd() * 0.15;
        const lx = Math.cos(a) * lean, lz = Math.sin(a) * lean;
        pos.push(x - w / 2, 0.06, z, x + w / 2, 0.06, z, x + lx, 0.06 + h, z + lz);
        col.push(gold.r, gold.g, gold.b, gold.r, gold.g, gold.b, goldTip.r, goldTip.g, goldTip.b);
      }
      const gg = new THREE.BufferGeometry();
      gg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      gg.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
      gg.computeVertexNormals();
      const wheatMat = twoTone(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), 0.15);
      const wheat = new THREE.Mesh(gg, wheatMat);
      R.add(wheat);
    }

    // ---- trees: MANY, round sphere canopies — village, farm, villa, far tree line ----
    // Camera safety (Video 17 lesson): every trunk is >= 5 m from every camera path.
    {
      const trunks: THREE.BufferGeometry[] = [], leaves: THREE.BufferGeometry[] = [];
      let seed = 17;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const spots: [number, number, number][] = [
        [-26, -28, 9], [18, -18, 10], [-34, 18, 9], [20, 10, 9], // village corners (8+ m from village cameras; (-26,-28) and (-34,18) moved out of the S2a/S3a/S4b sightlines — check-clearance.py)
        [-78, -58, 10], [-46, -58, 9], [-80, -26, 10], [-44, -26, 9], // farm corners (7+ m from farm cameras)
        [44, -58, 10], [76, -58, 9], [44, -28, 10], [76, -28, 9], // villa + lake corners (7+ m from villa cameras)
        [-30, -30, 11], [30, -30, 11], [-40, 20, 10], [40, 20, 10], // mid-ground fillers
      ];
      spots.forEach(([x, z, h], i) => addTree(trunks, leaves, x, z, h, i * 2.3 + 4));
      for (let i = 0; i < 10; i++) { // far tree line
        const a = (i / 10) * Math.PI * 2;
        addTree(trunks, leaves, Math.cos(a) * 78, -10 + Math.sin(a) * 85, 11 + (i % 3) * 2, i * 3.3 + 5);
      }
      const trunkMat = twoTone(new THREE.MeshLambertMaterial({ color: "#8f5d3b" }), 0.15);
      const leafMat = twoTone(new THREE.MeshLambertMaterial({ color: "#2f6b28" }), 0.15);
      const tm = new THREE.Mesh(mergeGeometries(trunks)!, trunkMat);
      const lm = new THREE.Mesh(mergeGeometries(leaves)!, leafMat);
      tm.castShadow = lm.castShadow = true; tm.receiveShadow = lm.receiveShadow = true;
      R.add(tm, lm);
    }

    // ---- palms around the village (8+ m from every village camera) ----
    {
      const palmSpots: [number, number, number][] = [
        [-13, -8, 8], [13, -9, 9], [-14, 6, 8], [14, 7, 9], [-20, -24, 8], [12, -17, 8],
      ];
      palmSpots.forEach(([x, z, h], i) => addPalm(R, x, z, h, i * 1.3 + 0.5));
    }

    // ---- rocks: dark volcanic boulders at the volcano foot + grey rocks at the farm ----
    {
      const parts: THREE.BufferGeometry[] = [];
      let seed = 41;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let i = 0; i < 14; i++) {
        const a = rnd() * Math.PI * 2, r = 62 + rnd() * 10;
        const s = new THREE.SphereGeometry(0.5 + rnd() * 0.7, 10, 8);
        s.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(Math.cos(a) * r, 0.06, -90 + Math.sin(a) * r), new THREE.Quaternion(), new THREE.Vector3(1, 0.55, 1)));
        parts.push(s);
      }
      for (let i = 0; i < 6; i++) {
        const x = -78 + rnd() * 30, z = -56 + rnd() * 6;
        const s = new THREE.SphereGeometry(0.3 + rnd() * 0.3, 10, 8);
        s.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.06, z), new THREE.Quaternion(), new THREE.Vector3(1, 0.55, 1)));
        parts.push(s);
      }
      const rockMat = twoTone(new THREE.MeshLambertMaterial({ color: "#6a625e" }), 0.15);
      const rocks = new THREE.Mesh(mergeGeometries(parts)!, rockMat);
      rocks.castShadow = rocks.receiveShadow = true;
      R.add(rocks);
    }

    // ---- flowers in the village + along the farm path ----
    {
      const parts: [THREE.BufferGeometry[], string][] = [[[], "#c8352c"], [[], "#e8c33a"], [[], "#7b5ac9"]];
      let seed = 91;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let i = 0; i < 24; i++) {
        const inVillage = rnd() < 0.5;
        const x = inVillage ? -10 + rnd() * 20 : -76 + rnd() * 30;
        const z = inVillage ? 4 + rnd() * 6 : -28 + rnd() * 2;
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
    // ---- the volcano: peak shrinks at "blew", lava glows after the blow-off ----
    const pk = peakU(f);
    this.volcanoPeak.scale.set(Math.max(0.05, pk), Math.max(0.05, pk), Math.max(0.05, pk));
    this.volcanoPeak.visible = pk > 0.05;
    this.lavaGlow.visible = f >= 754 || f < 194; // glows after the blow-off — and in the hook flash-forward, so the crater reads as erupting from frame 0
    if (this.lavaGlow.visible) {
      const pulse = 1 + Math.sin(f * 0.3) * 0.1;
      this.lavaGlow.scale.set(pulse, pulse, pulse);
    }
    // ---- the ash column grows with the eruption (and is full in the hook flash-forward) ----
    const eu = Math.max(eruptionU(f), hookU(f));
    this.ashColumn.visible = eu > 0.02;
    this.ashColumn.scale.set(0.15 + 0.85 * eu, 0.15 + 0.85 * eu, 0.15 + 0.85 * eu);
    this.ashCap.scale.set(1 + eu * 0.4, 0.45 + eu * 0.25, 1 + eu * 0.4);
    // ---- crater smoke rises (thin before, thick after the blow-off) ----
    const smokeU = craterSmokeU(f);
    this.craterSmoke.forEach((puff, i) => {
      const u = ((f * 0.006 + i * 0.2) % 1);
      puff.position.y = 54 + u * 14;
      puff.position.x = VOLCANO[0] + Math.sin(i * 2.1) * u * 3;
      puff.scale.setScalar((0.7 + i * 0.3) * (0.5 + smokeU * 0.8) * (0.6 + u * 0.9));
      (puff.material as THREE.MeshLambertMaterial).opacity = 0.35 + smokeU * 0.45;
    });
    // ---- flying rocks arc out when the peak blows off (754-830f) ----
    const rockU = smooth((f - 754) / 76);
    this.flyRocks.forEach((rock, i) => {
      const active = f >= 754 && f < 900;
      rock.visible = active;
      if (!active) return;
      const a = (i / 6) * Math.PI * 2 + 0.5, r0 = 8 + i * 2;
      const r = r0 + rockU * 55, y = 52 + rockU * 30 * (1 - rockU) * 2.2 - rockU * rockU * 18;
      rock.position.set(VOLCANO[0] + Math.cos(a) * r, Math.max(0.5, y), VOLCANO[2] + Math.sin(a) * r * 0.7);
    });
    // ---- the shockwave ring races out at "blast" ----
    const sh = shockU(f);
    this.shockRing.visible = sh > 0.01 && sh < 1;
    if (this.shockRing.visible) {
      this.shockRing.scale.setScalar(2 + sh * 55);
      (this.shockRing.material as THREE.MeshBasicMaterial).opacity = 0.85 * (1 - sh);
    }
    // ---- ash covers the village ground as ash falls ----
    const ashCover = smooth((f - 610) / 300);
    this.ashGround.visible = ashCover > 0.02 && id <= 5;
    (this.ashGround.material as THREE.MeshLambertMaterial).opacity = ashCover * 0.85;
    // ---- ash fall over the village ----
    const af = ashFallU(f);
    this.ashFall.visible = af > 0.02;
    if (this.ashFall.visible) {
      this.ashFall.children.forEach((m, i) => {
        const y = 12 - (((f * 0.12 + i * 0.37) % 12));
        m.position.y = Math.max(0.1, y);
      });
    }
    // ---- snow fall over the farm ----
    const sn = snowU(f);
    this.snowFall.visible = sn > 0.02;
    if (this.snowFall.visible) {
      this.snowFall.children.forEach((m, i) => {
        const y = 12 - (((f * 0.08 + i * 0.53) % 12));
        m.position.y = Math.max(0.1, y);
        m.position.x += Math.sin(f * 0.05 + i) * 0.002;
      });
    }
    this.snowPatches.visible = id === 7;
    // ---- rain outside Mary's window + lightning flash ----
    const inVilla = id === 8;
    this.rainStreaks.visible = inVilla;
    if (inVilla) {
      this.rainStreaks.children.forEach((m, i) => {
        const y = 4 - (((f * 0.25 + i * 0.31) % 3.5));
        m.position.y = Math.max(0.6, y);
      });
    }
    const flash = lightningU(f);
    this.windowFlash.intensity = flash * 60;
    this.villaLamp.intensity = 10 + flash * 4;
    // ---- the cutaway swaps in for S6 only ----
    const inCutaway = id === 6;
    this.cutaway.visible = inCutaway;
    if (inCutaway) {
      const cu = curtainU(f);
      this.cutCurtain.position.x = -16 + cu * 16; // slides across the sun, covering it
      (this.cutSun.material as THREE.MeshBasicMaterial).color.setHex(cu > 0.9 ? 0x8a7a3a : 0xffd94a); // sun dims as covered
    }
    // ---- Mary's quill bobs while she writes; candle flickers; monster shadow grows ----
    this.quill.rotation.z = -0.15 - quillU(f) * 0.12;
    this.quill.position.y = 1.05 + quillU(f) * 0.03;
    const fl = 1 + Math.sin(f * 0.6) * 0.12 + Math.sin(f * 1.4) * 0.08;
    this.candleFlame.scale.set(fl, 1 + Math.sin(f * 0.8) * 0.18, fl);
    const mu = monsterU(f);
    this.monsterShadow.visible = mu > 0.02;
    (this.monsterShadow.material as THREE.MeshBasicMaterial).opacity = mu * 0.75;
    this.monsterShadow.scale.set(0.6 + mu * 0.4, 0.6 + mu * 0.4, 1);
    // ---- small birds circle in the day sky only ----
    const daySky = s.light !== "night";
    this.birds.forEach((bd, i) => {
      bd.g.visible = daySky && id !== 6 && id !== 8;
      if (!bd.g.visible) return;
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
    void tau; void smooth; void clamp01; void D0; void VILLAGE; void FARM; void VILLA; void LAKE;
    return focus;
  }
}
