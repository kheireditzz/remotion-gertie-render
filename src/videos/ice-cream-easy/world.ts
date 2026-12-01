// Nancy Johnson ice cream — EASY-RENDER version (IceCreamEasy, 720x1280, 30 fps, 2490 frames).
// The 1843 Philadelphia kitchen (wooden table + the freezer bucket + pewter cylinder +
// crank, shelves, window, brick fireplace), the frozen pond (ice cutters sawing blocks),
// the golden Philadelphia street (row houses, ice cream parlor, Fussell's factory).
// THE CUTAWAY (S6 only): the bucket in cross-section — blue salt brine, pewter cylinder,
// S-paddle turning, cream freezing from the wall toward the centre — like the es puter
// bucket in the reference video. MANY trees (round sphere canopies), real grass blades,
// rocks, clouds. No DOF, no bloom, MSAA 0, shadow map 1024.
// Anti-flicker: grass / rocks / paths sit 0.05-0.1 m above the ground plane, never coplanar;
// the crank / paddle / pour / scoop / handover animate over 12-20 f (no pop-in anywhere).
// Camera safety (Video 17 lesson): every tree trunk stands >= 5 m from every camera path.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Batch, V, lam, house, quad, boxGeo } from "./build";
import { ctex } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, D0, SHOTS, TABLE, BUCKET, NANCY, FIREPLACE, POND, STREET, PARLOR, FACTORY,
  camAt, V3, smooth, clamp01, ShotDef, crankAngle, paddleAngle, pourU, scoopU, freezeU,
  handoverU, sawU, carryAt } from "./story";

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

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight; private fill: THREE.DirectionalLight;
  private kitchenLamp: THREE.PointLight; // warm lamp over the kitchen table (the interior has no sky light)
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#b8d0ec", 25, 600);
  private sunDisc: THREE.Sprite; private sunHalo: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private clouds: THREE.Mesh[] = [];
  private birds: { g: THREE.Group; wl: THREE.Mesh; wr: THREE.Mesh; r: number; y: number; a0: number }[] = [];
  private crank: THREE.Group;
  private paddle: THREE.Group;
  private cutaway: THREE.Group;
  private wholeBucket: THREE.Group;
  private cutCream: THREE.Mesh;
  private cutPaddle: THREE.Group;
  private jug: THREE.Group;
  private creamStream: THREE.Mesh;
  private spoon: THREE.Group;
  private spoonCream: THREE.Mesh;
  private saw: THREE.Group;
  private paper: THREE.Mesh;
  private coins: THREE.Group;
  private fire: THREE.Group;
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
    // warm point light over the kitchen table (FIX: the kitchen read dark purple —
    // the back wall only ever sees the cool shade side of the day preset). Always on:
    // it only reaches ~10 m, so the pond (40 m away) and street never see it.
    this.kitchenLamp = new THREE.PointLight("#ffb36b", 8, 10, 1.5);
    this.kitchenLamp.position.set(-1, 2.8, -3);
    R.add(this.hemi, this.sun, this.sun.target, this.fill, this.fill.target, this.kitchenLamp);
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

    // ---- frozen pond texture: pale blue ice with white cracks + darker patches ----
    // (FIX: the flat-colour pond read as a giant pale slab in the S2a wide)
    const iceTex = (() => {
      const cv = document.createElement("canvas"); cv.width = 512; cv.height = 512;
      const g = cv.getContext("2d")!;
      g.fillStyle = "#8fc4e0"; g.fillRect(0, 0, 512, 512);
      let s = 17; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < 14; i++) { // darker blue patches
        g.fillStyle = `rgba(70,130,175,${0.12 + rnd() * 0.15})`;
        g.beginPath(); g.ellipse(rnd() * 512, rnd() * 512, 40 + rnd() * 90, 25 + rnd() * 60, rnd() * 3, 0, Math.PI * 2); g.fill();
      }
      g.strokeStyle = "rgba(255,255,255,0.75)"; g.lineWidth = 2.5; g.lineCap = "round";
      for (let i = 0; i < 22; i++) { // white ice cracks
        let x = rnd() * 512, y = rnd() * 512;
        g.beginPath(); g.moveTo(x, y);
        for (let k = 0; k < 4; k++) { x += (rnd() - 0.5) * 160; y += (rnd() - 0.5) * 160; g.lineTo(x, y); }
        g.stroke();
      }
      for (let i = 0; i < 60; i++) { // snow specks
        g.fillStyle = `rgba(255,255,255,${0.3 + rnd() * 0.5})`;
        g.beginPath(); g.arc(rnd() * 512, rnd() * 512, 1 + rnd() * 3, 0, Math.PI * 2); g.fill();
      }
      const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
    })();

    // ---- static world: ground, kitchen floor, pond ice + snow, street cobbles, kitchen, pond, street ----
    const b = new Batch();
    M.ground = lam("icGround", () => ({ color: "#5da244" }));
    M.woodFloor = lam("icWoodFloor", () => ({ color: "#b08a5e" })); // FIX: was #a9805a — warmer + lighter
    M.wood = lam("icWood", () => ({ color: "#a07a4e" })); // FIX: was #8a6a4a — the back wall read purple-grey
    M.woodDark = lam("icWoodDark", () => ({ color: "#6e4b33" }));
    M.woodLight = lam("icWoodLight", () => ({ color: "#c8a06a" }));
    M.iron = lam("icIron", () => ({ color: "#3a3a40" }));
    M.pewter = lam("icPewter", () => ({ color: "#9aa4ac" }));
    M.cream = lam("icCream", () => ({ color: "#f7ead0" }));
    M.creamPink = lam("icCreamPink", () => ({ color: "#f7c6d9" }));
    M.white = lam("icWhite", () => ({ color: "#efe8d8" }));
    M.brick = lam("icBrick", () => ({ color: "#9a4a3a" }));
    M.brickDark = lam("icBrickDark", () => ({ color: "#7a362a" }));
    M.glass = lam("icGlass", () => ({ color: "#b8d0ec" }));
    M.glassWarm = lam("icGlassWarm", () => ({ color: "#ffd98a" }));
    M.ice = lam("icIce", () => ({ map: iceTex })); // frozen pond with painted cracks (was flat #cfe8f4 — read as a pale slab)
    M.iceBlock = lam("icIceBlock", () => ({ color: "#a8d0e8" }));
    M.snow = lam("icSnow", () => ({ color: "#f2f6fa" }));
    M.cobble = lam("icCobble", () => ({ color: "#8a8578" }));
    M.brine = lam("icBrine", () => ({ color: "#3a7ab8" }));
    M.saltWhite = lam("icSaltWhite", () => ({ color: "#ffffff" }));
    M.gold = lam("icGold", () => ({ color: "#e8c33a" }));
    M.moneyGreen = lam("icMoneyGreen", () => ({ color: "#3a7a3a" }));
    M.leafGreen = lam("icLeafGreen", () => ({ color: "#2f6b28" }));
    b.add(quadUp(-90, 90, -90, 110, 40, 60), M.ground); // grass ground y=0
    b.add(quadUp(-7.5, 7.5, -6.5, 4.5, 4, 3, 0.05), M.woodFloor); // kitchen wooden floor, raised 0.05
    b.add(quadUp(-54, -30, -44, -24, 6, 4, 0.06), M.snow); // snow around the pond, raised 0.06
    b.add(quadUp(-52, -32, -42, -26, 5, 4, 0.07), M.ice); // the frozen pond ice sheet, raised 0.07
    b.add(quadUp(30, 56, -38, -16, 6, 5, 0.05), M.cobble); // Philadelphia street cobbles, raised 0.05
    // ---- kitchen back wall + window (warm light) + shelves full of jars and pots ----
    b.add(boxAt(15, 4.2, 0.2, 0, 2.1, -6.1), M.wood); // back wall
    b.add(boxAt(2.2, 2.0, 0.1, 2.5, 2.2, -5.95), M.glassWarm); // window, warm glow
    b.add(boxAt(0.15, 2.2, 0.15, 2.5, 2.2, -5.9), M.woodDark); // window mullion vertical
    b.add(boxAt(2.2, 0.15, 0.15, 2.5, 2.2, -5.9), M.woodDark); // window mullion horizontal
    b.add(boxAt(2.6, 0.12, 0.5, 2.5, 1.1, -5.8), M.woodDark); // window sill
    for (let i = 0; i < 3; i++) b.add(boxAt(3.4, 0.1, 0.4, 4.8, 1.6 + i * 0.9, -5.8), M.woodDark); // shelves
    for (let i = 0; i < 9; i++) { // jars + pots on the shelves (round, high-segment)
      const jar = new THREE.CylinderGeometry(0.14 + (i % 3) * 0.03, 0.14 + (i % 3) * 0.03, 0.34, 20);
      jar.translate(3.6 + (i % 3) * 0.55, 1.82 + Math.floor(i / 3) * 0.9, -5.8);
      b.add(jar, i % 2 ? M.cream : M.pewter);
    }
    for (let i = 0; i < 3; i++) { // hanging pots from the ceiling beam
      const pot = new THREE.CylinderGeometry(0.22, 0.16, 0.3, 20);
      pot.translate(-1.5 + i * 0.9, 3.1, -4.5);
      b.add(pot, M.iron);
    }
    b.add(boxAt(4, 0.25, 0.3, 0, 3.9, -4.5), M.woodDark); // ceiling beam
    // ---- brick fireplace (left of the back wall) with firewood stack ----
    b.add(boxAt(2.4, 3.2, 0.6, FIREPLACE[0], 1.6, FIREPLACE[2]), M.brick); // fireplace body
    b.add(boxAt(1.2, 1.0, 0.4, FIREPLACE[0], 0.55, FIREPLACE[2] + 0.25), M.brickDark); // firebox opening
    b.add(boxAt(1.0, 2.6, 0.5, FIREPLACE[0], 4.4, FIREPLACE[2]), M.brick); // chimney breast
    b.add(boxAt(2.8, 0.18, 0.9, FIREPLACE[0], 3.3, FIREPLACE[2] + 0.1), M.wood); // mantel shelf
    for (let i = 0; i < 5; i++) { // firewood stack beside the fireplace
      const log = new THREE.CylinderGeometry(0.09, 0.09, 1.1, 10);
      log.rotateZ(Math.PI / 2);
      log.translate(-3.4, 0.12 + Math.floor(i / 3) * 0.2, -4.9 + (i % 3) * 0.22);
      b.add(log, M.woodDark);
    }
    // ---- ice blocks stacked by the kitchen door (from the pond) ----
    for (let i = 0; i < 4; i++) {
      b.add(boxAt(0.55, 0.4, 0.4, -6.6, 0.26 + Math.floor(i / 2) * 0.42, -3.2 + (i % 2) * 0.5), M.iceBlock);
    }
    // ---- the parlor sign ("ICE CREAM", painted canvas) on the parlor front ----
    const signTex = ctex("icParlorSign", 512, 128, (g) => {
      g.fillStyle = "#7a362a"; g.fillRect(0, 0, 512, 128);
      g.fillStyle = "#f7ead0"; g.font = "bold 52px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle";
      g.fillText("ICE CREAM", 256, 68);
    });
    b.add(quad(V(38.5, 4.6, -24.4), V(45.5, 4.6, -24.4), V(45.5, 5.8, -24.4), V(38.5, 5.8, -24.4)),
      lam("icParlorSign", () => ({ map: signTex })));
    // ---- pond ice blocks (sawn, waiting to be carried) + the saw horse ----
    for (let i = 0; i < 5; i++) {
      b.add(boxAt(0.7, 0.35, 0.5, -46 + i * 1.1, 0.24, -30.5 + (i % 2) * 0.7), M.iceBlock);
    }
    b.add(boxAt(1.6, 0.12, 0.5, -40, 0.45, -31), M.woodDark); // saw horse top
    b.add(boxAt(0.1, 0.45, 0.1, -40.6, 0.22, -31.2), M.woodDark);
    b.add(boxAt(0.1, 0.45, 0.1, -39.4, 0.22, -31.2), M.woodDark);
    b.add(boxAt(0.1, 0.45, 0.1, -40.6, 0.22, -30.8), M.woodDark);
    b.add(boxAt(0.1, 0.45, 0.1, -39.4, 0.22, -30.8), M.woodDark);
    // ---- factory chimney (brick) at Fussell's factory ----
    b.add(boxAt(1.2, 6, 1.2, FACTORY[0] + 3, 3, FACTORY[2] - 2), M.brick);
    b.build(R);

    // ---- row houses + parlor + factory (shared house builder) ----
    {
      const hb = new Batch();
      house(hb, 36, -32, 0, 8, 10, 7, 1); // brick row house 1
      house(hb, 45, -33, 0, 8, 10, 8, 2); // brick row house 2 (the parlor building)
      house(hb, FACTORY[0], FACTORY[2], 0, 12, 12, 9, 3); // Fussell's factory
      hb.build(R);
    }

    // ---- the kitchen table (thick top + 4 legs + a lower shelf) ----
    b.add(boxAt(2.4, 0.12, 1.2, TABLE[0], 0.89, TABLE[2]), M.wood); // table top
    for (const [lx, lz] of [[-1.05, -0.45], [1.05, -0.45], [-1.05, 0.45], [1.05, 0.45]] as const) {
      b.add(boxAt(0.12, 0.85, 0.12, TABLE[0] + lx, 0.45, TABLE[2] + lz), M.woodDark);
    }
    b.add(boxAt(2.0, 0.08, 0.9, TABLE[0], 0.3, TABLE[2]), M.woodDark); // lower shelf
    // bowls + a jug + a salt bowl on the table (round, high-segment)
    for (let i = 0; i < 2; i++) {
      const bowl = new THREE.CylinderGeometry(0.16, 0.1, 0.12, 20);
      bowl.translate(0.25 + i * 0.35, 1.01, -1.6); // right side (FIX: was at (-0.85,-0.5) — under the moved spoon)
      b.add(bowl, M.cream);
    }
    const saltBowl = new THREE.CylinderGeometry(0.12, 0.08, 0.1, 20);
    saltBowl.translate(-1.15, 1.0, -1.5); // left end, by Nancy's hand — "a handful of salt" (FIX: was (0.85,-1.6))
    b.add(saltBowl, M.saltWhite);
    b.build(R);

    // ================= THE FREEZER BUCKET (whole version, on the table) =================
    // Wooden bucket (32 segments, smooth) + 2 iron bands + the pewter cylinder sticking
    // out of the top + the crank arm that turns. The whole group hides during S6 (the
    // cutaway group swaps in at the same spot).
    {
      this.wholeBucket = new THREE.Group();
      const woodMat = twoTone(new THREE.MeshLambertMaterial({ color: "#a07a4e" }), 0.15); // FIX: was #8a6a4a
      const ironMat = twoTone(new THREE.MeshLambertMaterial({ color: "#3a3a40" }), 0.15);
      const pewterMat = twoTone(new THREE.MeshLambertMaterial({ color: "#9aa4ac" }), 0.15);
      const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.36, 0.55, 32), woodMat);
      bucket.position.y = 0.275; bucket.castShadow = true;
      this.wholeBucket.add(bucket);
      for (const by of [0.12, 0.45]) {
        const band = new THREE.Mesh(new THREE.TorusGeometry(0.415, 0.02, 8, 32), ironMat);
        band.rotation.x = Math.PI / 2; band.position.y = by;
        this.wholeBucket.add(band);
      }
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.62, 32), pewterMat);
      cyl.position.y = 0.55; cyl.castShadow = true;
      this.wholeBucket.add(cyl);
      const cylTop = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.03, 32),
        twoTone(new THREE.MeshLambertMaterial({ color: "#f7ead0" }), 0.15));
      cylTop.position.y = 0.87; // the cream surface inside the cylinder
      this.wholeBucket.add(cylTop);
      // the crank: horizontal arm + vertical handle, rotating around the cylinder axis
      this.crank = new THREE.Group();
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.05, 0.08),
        twoTone(new THREE.MeshLambertMaterial({ color: "#6e4b33" }), 0.15));
      arm.position.x = 0.25; arm.castShadow = true;
      this.crank.add(arm);
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.16, 10),
        twoTone(new THREE.MeshLambertMaterial({ color: "#3a3a40" }), 0.15));
      handle.position.set(0.48, -0.06, 0);
      this.crank.add(handle);
      this.crank.position.y = 0.92;
      this.wholeBucket.add(this.crank);
      // the S-paddle inside the cylinder (visible from above in close-ups): shaft + 2
      // half-arcs that read as an "S" from the front — top arc bulges +x, bottom bulges
      // -x (FIX: both arcs were at the same y, forming a full ring that read as a wheel)
      this.paddle = new THREE.Group();
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.55, 8), ironMat);
      this.paddle.add(shaft);
      for (const s of [1, -1]) {
        const blade = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.03, 6, 12, Math.PI),
          twoTone(new THREE.MeshLambertMaterial({ color: "#7d848c" }), 0.15));
        blade.rotation.z = s > 0 ? -Math.PI / 2 : Math.PI / 2;
        blade.scale.set(1, 1, 0.4);
        blade.position.y = s * 0.09;
        this.paddle.add(blade);
      }
      this.paddle.position.y = 0.55;
      this.wholeBucket.add(this.paddle);
      this.wholeBucket.position.set(BUCKET[0], BUCKET[1], BUCKET[2]);
      R.add(this.wholeBucket);
    }

    // ================= THE CUTAWAY BUCKET (S6 only — like the es puter bucket) =================
    // Cross-section: the front quarter of the bucket is cut away (thetaLength ~4.7 rad),
    // so the camera sees INSIDE: blue salt brine, the pewter cylinder cut open, the
    // S-paddle turning, and the cream freezing from the wall toward the centre.
    {
      this.cutaway = new THREE.Group();
      const TH = 4.7; // theta length: front quarter removed (facing +z, the camera)
      const woodMat = twoTone(new THREE.MeshLambertMaterial({ color: "#a07a4e", side: THREE.DoubleSide }), 0.15); // FIX: was #8a6a4a
      const brineMat = twoTone(new THREE.MeshLambertMaterial({ color: "#3a7ab8", side: THREE.DoubleSide }), 0.15);
      const pewterMat = twoTone(new THREE.MeshLambertMaterial({ color: "#9aa4ac", side: THREE.DoubleSide }), 0.15);
      const creamMat = twoTone(new THREE.MeshLambertMaterial({ color: "#f7ead0", side: THREE.DoubleSide }), 0.15);
      const shell = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.36, 0.55, 32, 1, true, 0.8, TH), woodMat);
      shell.position.y = 0.275; shell.castShadow = true;
      this.cutaway.add(shell);
      const bottom = new THREE.Mesh(new THREE.CircleGeometry(0.36, 32, 0.8, TH),
        twoTone(new THREE.MeshLambertMaterial({ color: "#6e4b33", side: THREE.DoubleSide }), 0.15));
      bottom.rotation.x = -Math.PI / 2; bottom.position.y = 0.01;
      this.cutaway.add(bottom);
      for (const by of [0.12, 0.45]) {
        const band = new THREE.Mesh(new THREE.TorusGeometry(0.415, 0.02, 8, 32, TH), twoTone(new THREE.MeshLambertMaterial({ color: "#3a3a40" }), 0.15));
        band.rotation.x = Math.PI / 2; band.rotation.z = 0.8; band.position.y = by;
        this.cutaway.add(band);
      }
      const brine = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.34, 0.42, 32, 1, false, 0.8, TH), brineMat);
      brine.position.y = 0.26;
      this.cutaway.add(brine);
      const brineTop = new THREE.Mesh(new THREE.CircleGeometry(0.38, 32, 0.8, TH), brineMat);
      brineTop.rotation.x = -Math.PI / 2; brineTop.position.y = 0.47;
      this.cutaway.add(brineTop);
      // salt crystals: small white dots floating in the brine
      const saltGeo = new THREE.SphereGeometry(0.02, 6, 5);
      const saltMat = twoTone(new THREE.MeshLambertMaterial({ color: "#ffffff" }), 0.15);
      for (let i = 0; i < 10; i++) {
        const a = 0.9 + hh(i, 3) * 4.4, r = 0.28 + hh(i, 5) * 0.08;
        const s = new THREE.Mesh(saltGeo, saltMat);
        s.position.set(Math.cos(a) * r, 0.3 + hh(i, 7) * 0.14, Math.sin(a) * r);
        this.cutaway.add(s);
      }
      // the pewter cylinder, cut open the same way
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.62, 32, 1, true, 0.8, TH), pewterMat);
      cyl.position.y = 0.55; cyl.castShadow = true;
      this.cutaway.add(cyl);
      const cylBottom = new THREE.Mesh(new THREE.CircleGeometry(0.26, 32, 0.8, TH), pewterMat);
      cylBottom.rotation.x = -Math.PI / 2; cylBottom.position.y = 0.25;
      this.cutaway.add(cylBottom);
      // the cream freezing: a cream cylinder inside the pewter one that GROWS from the
      // wall toward the centre as freezeU goes 0 -> 1 (animated in update())
      this.cutCream = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.5, 24, 1, true, 0.8, TH), creamMat);
      this.cutCream.position.y = 0.55;
      this.cutaway.add(this.cutCream);
      const creamTop = new THREE.Mesh(new THREE.CircleGeometry(0.24, 24, 0.8, TH), creamMat);
      creamTop.rotation.x = -Math.PI / 2; creamTop.position.y = 0.8;
      creamTop.scale.setScalar(0.06); // grows with the cream (animated in update())
      creamTop.name = "creamTop";
      this.cutaway.add(creamTop);
      // the S-paddle inside the cutaway cylinder (rotates with the crank) — same S
      // fix as the whole bucket: top arc bulges +x, bottom bulges -x, at different y
      this.cutPaddle = new THREE.Group();
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.55, 8),
        twoTone(new THREE.MeshLambertMaterial({ color: "#3a3a40" }), 0.15));
      this.cutPaddle.add(shaft);
      for (const s of [1, -1]) {
        const blade = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.03, 6, 12, Math.PI),
          twoTone(new THREE.MeshLambertMaterial({ color: "#7d848c" }), 0.15));
        blade.rotation.z = s > 0 ? -Math.PI / 2 : Math.PI / 2;
        blade.scale.set(1, 1, 0.4);
        blade.position.y = s * 0.09;
        this.cutPaddle.add(blade);
      }
      this.cutPaddle.position.y = 0.55;
      this.cutaway.add(this.cutPaddle);
      this.cutaway.position.set(BUCKET[0], BUCKET[1], BUCKET[2]);
      this.cutaway.visible = false;
      R.add(this.cutaway);
    }

    // ---- the cream jug (pours at "cylinder" 720f) + the cream stream ----
    {
      this.jug = new THREE.Group();
      const jugMat = twoTone(new THREE.MeshLambertMaterial({ color: "#f7ead0" }), 0.15);
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.09, 0.28, 20), jugMat);
      body.position.y = 0.14; body.castShadow = true;
      this.jug.add(body);
      const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.14, 10), jugMat);
      spout.rotation.z = -0.9; spout.position.set(0.14, 0.26, 0);
      this.jug.add(spout);
      this.jug.position.set(-1.15, 0.95, -2.3); // at Nancy's hand, table's back-left corner (FIX: was (-0.7,-1.55) — far from her, double jug with her 2D prop)
      R.add(this.jug);
      this.creamStream = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.045, 0.3, 10),
        twoTone(new THREE.MeshLambertMaterial({ color: "#f7ead0" }), 0.15));
      this.creamStream.position.set(-0.85, 1.35, -2.25); // from the jug's spout into the cylinder
      this.creamStream.visible = false;
      R.add(this.creamStream);
    }

    // ---- the spoon (lifts the smooth ice cream at "smooth" 1080f) ----
    {
      this.spoon = new THREE.Group();
      const spoonMat = twoTone(new THREE.MeshLambertMaterial({ color: "#9aa4ac" }), 0.15);
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.3, 0.015), spoonMat);
      handle.position.y = -0.1;
      this.spoon.add(handle);
      const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), spoonMat);
      bowl.scale.set(1, 0.5, 1); bowl.position.y = 0.08;
      this.spoon.add(bowl);
      this.spoonCream = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), // FIX: was 0.075 — read as a pink lollipop
        twoTone(new THREE.MeshLambertMaterial({ color: "#f7c6d9" }), 0.15));
      this.spoonCream.scale.set(1, 0.85, 1); this.spoonCream.position.y = 0.1;
      this.spoon.add(this.spoonCream);
      this.spoon.position.set(-0.9, 1.05, -1.75); // on the table in front of Nancy (FIX: was (0.3,-1.6) — read as a floating paddle in the hook)
      this.spoon.rotation.z = -0.9; // lying flatter on the table (FIX: was -0.5, nearly upright)
      this.spoon.scale.setScalar(0.8); // FIX: the 0.3 m handle filled half the frame at 1.35 m from the S4a camera
      R.add(this.spoon);
    }

    // ---- the ice saw (strokes back and forth in S2b) ----
    {
      this.saw = new THREE.Group();
      const sawMat = twoTone(new THREE.MeshLambertMaterial({ color: "#7d848c" }), 0.15);
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.08, 0.02), sawMat);
      this.saw.add(blade);
      const grip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 0.04),
        twoTone(new THREE.MeshLambertMaterial({ color: "#6e4b33" }), 0.15));
      grip.position.x = 0.38;
      this.saw.add(grip);
      this.saw.position.set(-40, 0.75, -31);
      this.saw.rotation.y = 0.4;
      R.add(this.saw);
    }

    // ---- the patent paper + the $200 coins (change hands at "$200" 1941f) ----
    {
      this.paper = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.4, 0.01),
        twoTone(new THREE.MeshLambertMaterial({ color: "#f4f1ea", side: THREE.DoubleSide }), 0.15));
      this.paper.position.set(41, 1.3, -26.5);
      this.paper.rotation.y = 0.3;
      R.add(this.paper);
      this.coins = new THREE.Group();
      const coinMat = twoTone(new THREE.MeshLambertMaterial({ color: "#e8c33a" }), 0.15);
      for (let i = 0; i < 5; i++) {
        const c = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.015, 12), coinMat);
        c.position.set((i % 3) * 0.12 - 0.12, 0.02 + Math.floor(i / 3) * 0.02, (Math.floor(i / 3) % 2) * 0.1);
        this.coins.add(c);
      }
      this.coins.position.set(43.2, 1.0, -26.5);
      R.add(this.coins);
    }

    // ---- fireplace fire (2 flickering cones, warm basic material) ----
    {
      this.fire = new THREE.Group();
      const f1 = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.55, 10),
        new THREE.MeshBasicMaterial({ color: "#e86a2a" }));
      f1.position.y = 0.28;
      const f2 = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.35, 10),
        new THREE.MeshBasicMaterial({ color: "#ffd98a" }));
      f2.position.y = 0.18;
      this.fire.add(f1, f2);
      this.fire.position.set(FIREPLACE[0], 0.15, FIREPLACE[2] + 0.35);
      R.add(this.fire);
    }

    // ---- factory chimney smoke (4 soft grey puffs rising, S7 on) ----
    {
      const smokeMat = new THREE.MeshLambertMaterial({ color: "#d8d8d8", transparent: true, opacity: 0.75 });
      for (let i = 0; i < 4; i++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(0.5, 10, 8), smokeMat);
        puff.position.set(FACTORY[0] + 3, 6.5 + i * 0.9, FACTORY[2] - 2);
        puff.scale.setScalar(0.6 + i * 0.25);
        this.smoke.push(puff);
        R.add(puff);
      }
    }

    // ---- horse cart on the street (background dressing) ----
    {
      const cart = new THREE.Group();
      const cartMat = twoTone(new THREE.MeshLambertMaterial({ color: "#8a6a4a" }), 0.15);
      const horseMat = twoTone(new THREE.MeshLambertMaterial({ color: "#7a5238" }), 0.15); // FIX: was #5a3b2a — read as a giant black ball in golden shade
      const bed = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.25, 1.0), cartMat);
      bed.position.y = 0.75; bed.castShadow = true;
      cart.add(bed);
      for (const [wx, wz] of [[-0.6, 0.55], [0.6, 0.55], [-0.6, -0.55], [0.6, -0.55]] as const) {
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.08, 14), cartMat);
        wheel.rotation.x = Math.PI / 2; wheel.position.set(wx, 0.42, wz);
        cart.add(wheel);
      }
      const horseBody = new THREE.Mesh(new THREE.SphereGeometry(0.45, 12, 8), horseMat);
      horseBody.scale.set(1.45, 0.95, 0.8); horseBody.position.set(1.6, 0.95, 0); // FIX: was (1.6,1,0.8) — too big
      cart.add(horseBody);
      const horseHead = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.45, 0.25), horseMat);
      horseHead.position.set(2.45, 1.25, 0); horseHead.rotation.z = -0.4;
      cart.add(horseHead);
      for (const [lx, lz] of [[1.25, 0.25], [1.25, -0.25], [1.95, 0.25], [1.95, -0.25]] as const) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.7, 8), horseMat);
        leg.position.set(lx, 0.35, lz);
        cart.add(leg);
      }
      cart.position.set(36, 0.06, -22);
      cart.rotation.y = 0.5;
      R.add(cart);
    }

    // ---- grass: REAL GRASS — thin blades standing from the ground, never cones/pyramids ----
    {
      const pos: number[] = [], col: number[] = [];
      let seed = 7;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const inBuilding = (x: number, z: number) =>
        (x > -7.5 && x < 7.5 && z > -6.5 && z < 4.5) || // the kitchen floor
        (x > -54 && x < -30 && z > -44 && z < -24) || // the pond + snow
        (x > 30 && x < 56 && z > -38 && z < -16) || // the street cobbles
        (x > 32 && x < 58 && z > -40 && z < -22); // the row houses + factory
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

    // ---- trees: MANY, round sphere canopies — kitchen garden, pond, street, far tree line ----
    // Camera safety (Video 17 lesson): every trunk is >= 5 m from every camera path.
    {
      const trunks: THREE.BufferGeometry[] = [], leaves: THREE.BufferGeometry[] = [];
      let seed = 17;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let i = 0; i < 22; i++) { // pond forest ring (keeps the ice sheet open)
        const a = (i / 22) * Math.PI * 2;
        const x = POND[0] + Math.cos(a) * (15 + rnd() * 8), z = POND[2] + Math.sin(a) * (13 + rnd() * 6);
        if (Math.abs(x + 42) < 12 && Math.abs(z + 34) < 9) continue;
        // CAMERA SAFETY (Video 17 lesson, proven by /tmp/check_icecream_cams.py): the S2
        // cameras look in from the NW, so the whole NW quadrant of the ring is kept clear —
        // a ring tree at (-50.5,-22.1) stood 0.12 m from the S2a camera path (inside the
        // trunk) and another at (-53.8,-19.8) 1.85 m away. No tree may stand on the camera side.
        if (x < POND[0] && z > POND[2]) continue;
        addTree(trunks, leaves, x, z, 9 + rnd() * 5, i * 1.7 + 1);
      }
      const spots: [number, number, number][] = [
        [-11, 6.5, 9], [9, 4.5, 10], [-10, -3, 8], [10, -5, 9], // kitchen garden (8+ m from kitchen cameras)
        [-54, -42, 11], [-30, -44, 10], [-57, -26, 9], [-30, -26, 10], // pond corners
        [25, -12, 9], [54, -18, 10], [30, -38, 9], [54, -38, 10], // street corners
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

    // ---- rocks: grey flattened boulders near the pond + along the street, raised 0.06 ----
    {
      const parts: THREE.BufferGeometry[] = [];
      let seed = 41;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let i = 0; i < 16; i++) {
        const x = -55 + rnd() * 25, z = -45 + rnd() * 20;
        const s = new THREE.SphereGeometry(0.35 + rnd() * 0.4, 10, 8);
        s.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.06, z), new THREE.Quaternion(), new THREE.Vector3(1, 0.55, 1)));
        parts.push(s);
      }
      for (let i = 0; i < 6; i++) {
        const x = 30 + rnd() * 24, z = -40 + rnd() * 4;
        const s = new THREE.SphereGeometry(0.3 + rnd() * 0.3, 10, 8);
        s.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.06, z), new THREE.Quaternion(), new THREE.Vector3(1, 0.55, 1)));
        parts.push(s);
      }
      const rockMat = twoTone(new THREE.MeshLambertMaterial({ color: "#9a9a96" }), 0.15);
      const rocks = new THREE.Mesh(mergeGeometries(parts)!, rockMat);
      rocks.castShadow = rocks.receiveShadow = true;
      R.add(rocks);
    }

    // ---- flowers in the kitchen garden + along the street ----
    {
      const parts: [THREE.BufferGeometry[], string][] = [[[], "#c8352c"], [[], "#e8c33a"], [[], "#7b5ac9"]];
      let seed = 91;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let i = 0; i < 24; i++) {
        const inGarden = rnd() < 0.5;
        const x = inGarden ? -8 + rnd() * 16 : 31 + rnd() * 22;
        const z = inGarden ? 3.5 + rnd() * 1.5 : -17 + rnd() * 1.5;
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
    // ---- the crank + the S-paddle turn with crankAngle(f) ----
    this.crank.rotation.y = -crankAngle(f);
    this.paddle.rotation.y = -paddleAngle(f);
    // ---- the cutaway swaps in for S6 only; the whole bucket hides there ----
    const inCutaway = id === 6;
    this.cutaway.visible = inCutaway;
    this.wholeBucket.visible = !inCutaway;
    this.spoon.visible = !inCutaway; // FIX: the spoon's pink ball read as a lollipop stuck to the cutaway bucket
    if (inCutaway) {
      const fr = freezeU(f);
      this.cutCream.scale.set(0.06 + 0.94 * fr, 1, 0.06 + 0.94 * fr);
      const top = this.cutaway.getObjectByName("creamTop") as THREE.Mesh | undefined;
      if (top) top.scale.setScalar(Math.max(0.06, 0.06 + 0.94 * fr));
      this.cutPaddle.rotation.y = -paddleAngle(f);
    }
    // ---- the cream pour: jug tilts + stream appears at "cylinder" (720f) ----
    const pu = pourU(f);
    this.jug.rotation.z = -pu * 0.9;
    this.jug.position.y = 0.95 + pu * 0.15;
    this.creamStream.visible = pu > 0.05;
    this.creamStream.scale.y = Math.max(0.05, pu);
    // ---- the spoon lifts the smooth ice cream at "smooth" (1080f) ----
    const scu = scoopU(f);
    this.spoon.position.y = 1.05 + scu * 0.15; // FIX: was +0.35 — the raised spoon crossed Nancy's face in S4a
    this.spoon.rotation.z = -0.9 - scu * 0.3; // FIX: base -0.9 (was -0.5) — spoon lies flatter on the table
    this.spoonCream.visible = scu > 0.02;
    // ---- the ice saw strokes back and forth in S2b ----
    this.saw.position.x = -40 + sawU(f) * 0.5;
    // ---- the patent + $200 change hands at "$200" (1941f) ----
    const hu = handoverU(f);
    this.paper.position.x = 41 + hu * 2.2; // Nancy -> Young
    this.paper.rotation.y = 0.3 + hu * 0.4;
    this.coins.position.x = 43.2 - hu * 2.2; // Young -> Nancy
    // ---- fireplace fire flickers ----
    const fl = 1 + Math.sin(f * 0.5) * 0.12 + Math.sin(f * 1.3) * 0.08;
    this.fire.scale.set(fl, 1 + Math.sin(f * 0.7) * 0.15, fl);
    // ---- factory chimney smoke rises in S7 on ----
    const smoking = id >= 7;
    this.smoke.forEach((puff, i) => {
      puff.visible = smoking;
      if (!smoking) return;
      const u = ((f * 0.008 + i * 0.25) % 1);
      puff.position.y = 6.5 + u * 4;
      puff.position.x = FACTORY[0] + 3 + u * 1.2;
      puff.scale.setScalar(0.6 + u * 1.1);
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
    void tau; void smooth; void clamp01; void D0; void TABLE; void NANCY; void POND; void STREET; void PARLOR; void carryAt;
    return focus;
  }
}
