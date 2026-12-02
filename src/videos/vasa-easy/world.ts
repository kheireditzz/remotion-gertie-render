// The Vasa (1628) — EASY-RENDER version (VasaEasy, 720x1280, 30 fps, 2347 frames).
// Stockholm harbour 1628 (the Vasa alongside the quay, gabled warehouses, round-canopy
// trees, rowboats), the hull cross-section cutaway + the tipping block tower (S6 only),
// and the Vasa Museum (S7b/S8, golden light). No DOF, no bloom, MSAA 0, shadow map 1024.
// THE SHIP: one rigid group (hull + 3 masts + furled/set sails + gunports + cannons) that
// heels as a single body (rotation.x) and sinks straight down — never a full 180 deg roll.
// Anti-flicker: grass / rocks / slabs sit 0.05-0.1 m above their base planes, never coplanar;
// the sails / foam / smoke / tower animate over 26-160 f (no pop-in anywhere).
// Camera safety (Video 17 lesson): every tree trunk is >= 5 m from every camera path and
// >= 2.5 m from every look-ray; masts (the subject) >= 4 m / >= 1 m. Verified by
// ~/cartoon-shorts-10/vasa/check-clearance.py.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Batch, V, lam, house, quad, boxGeo } from "./build";
import { ctex } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, D0, SHOTS, CUT, MUSEUM, SHIP_Z, camAt, V3, smooth, clamp01, ShotDef,
  shipX, shipY, heelAt, sailU, saluteU, foamU, towerTipU, shipVisible, boatAt } from "./story";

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

/** a sail: white cloth plane, slightly billowed, top edge at local y=0 so scale.y unfurls it
 *  downward from its yard. */
function sailGeo(w: number, h: number) {
  const g = new THREE.PlaneGeometry(w, h, 8, 5);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i);
    p.setZ(i, 0.3 * Math.sin(Math.PI * (x / w + 0.5)) * Math.sin(Math.PI * (y / h + 0.5)));
  }
  g.computeVertexNormals();
  g.translate(0, -h / 2, 0);
  return g;
}
/** the Swedish flag (1628): blue field, yellow cross — painted canvas, DoubleSide. */
const swedishFlagTex = () => ctex("swedishFlag", 256, 160, (g) => {
  g.fillStyle = "#1e5aa8"; g.fillRect(0, 0, 256, 160);
  g.fillStyle = "#f7c948"; g.fillRect(0, 64, 256, 32); g.fillRect(88, 0, 32, 160);
});

/** the Vasa as one rigid group (ship-local coords: origin at the waterline centre, x along
 *  the hull, y up, z across; bow +x). Returns the group, its 4 sails (scale.y animates)
 *  and the salute smoke (scale/position animate). The foam lives OUTSIDE the ship (a
 *  world-level group at the waterline, on the dipping port side) — attached foam would
 *  rotate under water with the heel. */
function buildShip(): { group: THREE.Group; sails: THREE.Mesh[]; smoke: THREE.Mesh } {
  const group = new THREE.Group();
  const b = new Batch();
  const wood = lam("vasaWood", () => ({ color: "#8a5a34" }));
  const woodDark = lam("vasaWoodDark", () => ({ color: "#5e3d24" }));
  const woodLight = lam("vasaWoodLight", () => ({ color: "#b08a5e" }));
  const gold = lam("vasaGold", () => ({ color: "#d9a441" }));
  const iron = lam("vasaIron", () => ({ color: "#3a3a40" }));
  const dark = lam("vasaDark", () => ({ color: "#241a12" }));
  const white = lam("vasaWhite", () => ({ color: "#efe8d8" }));
  // ---- hull: rounded bilge + side planks + bulwarks (all merged, one rigid body) ----
  const bilge = new THREE.CylinderGeometry(3.0, 3.0, 26, 18);
  bilge.rotateZ(Math.PI / 2); bilge.scale(1, 0.62, 1); bilge.translate(0, -0.8, 0);
  b.add(bilge, woodDark);
  b.add(boxAt(26, 4.0, 0.35, 0, 0.6, 2.95), wood); // starboard side (+z, camera side)
  b.add(boxAt(26, 4.0, 0.35, 0, 0.6, -2.95), wood); // port side
  b.add(boxAt(26, 1.0, 0.3, 0, 2.9, 2.9), woodLight); // starboard bulwark
  b.add(boxAt(26, 1.0, 0.3, 0, 2.9, -2.9), woodLight); // port bulwark
  const bow = new THREE.ConeGeometry(2.9, 6, 14);
  bow.rotateZ(-Math.PI / 2); bow.scale(1, 0.85, 1.05); bow.translate(15.5, 0.3, 0);
  b.add(bow, wood);
  b.add(boxAt(4.5, 4.6, 5.8, -14.5, 0.9, 0), wood); // stern block
  b.add(boxAt(4.5, 2.4, 5.2, -14.5, 4.3, 0), wood); // stern castle
  b.add(boxAt(4.7, 0.3, 5.4, -14.5, 5.6, 0), gold); // stern castle trim
  for (const wz of [-1.2, 0, 1.2]) b.add(boxAt(0.12, 0.7, 0.5, -16.82, 4.3, wz), gold); // stern windows
  b.add(boxAt(29, 0.25, 5.6, 0, 2.55, 0), woodLight); // main deck
  b.add(boxAt(5.5, 0.25, 5.6, -13.5, 3.95, 0), woodLight); // quarterdeck
  b.add(boxAt(0.3, 1.3, 5.4, -11, 3.3, 0), woodDark); // quarterdeck front support
  b.add(boxAt(26, 0.5, 0.12, 0, 3.25, 2.85), woodDark); // starboard rail
  b.add(boxAt(26, 0.5, 0.12, 0, 3.25, -2.85), woodDark); // port rail
  b.add(boxAt(26, 0.3, 0.12, 0, 0.15, 3.14), gold); // waterline stripe, starboard
  b.add(boxAt(26, 0.3, 0.12, 0, 0.15, -3.14), gold); // waterline stripe, port
  // ---- gunports: 2 rows x 10 per side (dark squares) + cannon barrels on the lower row ----
  for (const sz of [1, -1]) for (let i = 0; i < 10; i++) {
    const x = -12 + i * 2.67;
    b.add(boxAt(0.55, 0.55, 0.14, x, 0.7, sz * 3.14), dark);
    b.add(boxAt(0.55, 0.55, 0.14, x, 1.9, sz * 3.14), dark);
    const barrel = new THREE.CylinderGeometry(0.09, 0.11, 0.8, 10);
    barrel.rotateX(Math.PI / 2); barrel.translate(x, 0.7, sz * 3.35);
    b.add(barrel, iron);
  }
  // ---- masts (3) + yards ----
  const mast = (x: number, h: number, r0: number, r1: number) => {
    const m = new THREE.CylinderGeometry(r1, r0, h, 12);
    m.translate(x, 2.5 + h / 2, 0);
    b.add(m, woodDark);
  };
  mast(2, 19, 0.26, 0.14); // main
  mast(11, 16, 0.24, 0.13); // fore
  mast(-9, 13, 0.22, 0.12); // mizzen
  const yard = (x: number, y: number, len: number) => {
    const g = new THREE.CylinderGeometry(0.09, 0.09, len, 8);
    g.rotateX(Math.PI / 2); g.translate(x, y, 0);
    b.add(g, woodDark);
  };
  yard(2, 12.5, 9); yard(2, 16.5, 7); // main yards
  yard(11, 11, 8); yard(11, 14.5, 6); // fore yards
  yard(-9, 10, 6); // mizzen yard
  // ---- figurehead (gold) + stern lanterns ----
  const fh = new THREE.ConeGeometry(0.25, 1.2, 10);
  fh.rotateZ(-Math.PI / 2); fh.translate(19.2, 1.8, 0);
  b.add(fh, gold);
  const fhBall = new THREE.SphereGeometry(0.3, 12, 8); fhBall.translate(18.6, 2.3, 0);
  b.add(fhBall, gold);
  for (const lz of [-1.5, 1.5]) {
    const lamp = new THREE.SphereGeometry(0.22, 10, 8); lamp.translate(-16.5, 5.0, lz);
    b.add(lamp, gold);
  }
  b.build(group);
  // ---- sails (4, individual meshes — scale.y unfurls them from their yards) ----
  const sailMat = twoTone(new THREE.MeshLambertMaterial({ color: "#f4efe2", side: THREE.DoubleSide }), 0.15);
  const sails: THREE.Mesh[] = [];
  for (const [x, y, w, h] of [[2, 12.5, 8.5, 4.5], [2, 16.5, 6.5, 3.5], [11, 11, 7.5, 4], [-9, 10, 5.5, 3.5]] as const) {
    const s = new THREE.Mesh(sailGeo(w, h), sailMat);
    s.position.set(x, y, 0); s.castShadow = true; s.scale.y = 0.08; // furled until set
    sails.push(s); group.add(s);
  }
  // ---- the Swedish flag at the main mast top ----
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.2),
    twoTone(new THREE.MeshLambertMaterial({ map: swedishFlagTex(), side: THREE.DoubleSide }), 0.15));
  flag.position.set(2, 22.6, 0.1); flag.castShadow = true;
  group.add(flag);
  // ---- salute smoke: 3 puffs at the port-side gunports (one merged mesh) ----
  const smokeParts: THREE.BufferGeometry[] = [];
  for (const sx of [4, 8, 12]) {
    const p = new THREE.SphereGeometry(0.55, 10, 8);
    p.translate(sx, 1.2, -3.7);
    smokeParts.push(p);
  }
  const smoke = new THREE.Mesh(mergeGeometries(smokeParts)!,
    twoTone(new THREE.MeshLambertMaterial({ color: "#f2f2ee", transparent: true, opacity: 0.85 }), 0.15));
  smoke.visible = false;
  group.add(smoke);
  return { group, sails, smoke };
}

/** a small rowboat, merged into the given batch (wood), at (x, z) with yaw. */
function addRowboat(b: Batch, mat: THREE.Material, x: number, z: number, yaw: number) {
  const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, 0.12, z);
  const hull = new THREE.BoxGeometry(3.0, 0.45, 1.1);
  b.add(hull, mat, m);
  const bow = new THREE.ConeGeometry(0.55, 0.9, 8);
  bow.rotateZ(-Math.PI / 2);
  b.add(bow, mat, m.clone().multiply(new THREE.Matrix4().makeTranslation(1.8, 0.05, 0)));
  for (const bx of [-0.7, 0.3]) b.add(new THREE.BoxGeometry(0.25, 0.08, 1.0), mat, m.clone().multiply(new THREE.Matrix4().makeTranslation(bx, 0.28, 0)));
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
  private ship: ReturnType<typeof buildShip>;
  private museumShip: ReturnType<typeof buildShip>;
  private foam: THREE.Mesh;
  private cutaway: THREE.Group;
  private tower: THREE.Group;
  private pontoons: THREE.Group;
  private rescueBoats: THREE.Group[] = [];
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

    // ---- harbour water texture: clear blue with white streaks + foam flecks ----
    const waterTex = (() => {
      const cv = document.createElement("canvas"); cv.width = 512; cv.height = 512;
      const g = cv.getContext("2d")!;
      const gr = g.createLinearGradient(0, 0, 512, 512);
      gr.addColorStop(0, "#2a7ab8"); gr.addColorStop(0.5, "#1f6aa8"); gr.addColorStop(1, "#1a5596");
      g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
      let s = 23; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
      g.strokeStyle = "rgba(255,255,255,0.28)"; g.lineWidth = 3; g.lineCap = "round";
      for (let i = 0; i < 26; i++) { // white wave streaks
        const x = rnd() * 512, y = rnd() * 512, len = 30 + rnd() * 70;
        g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + len / 2, y + (rnd() - 0.5) * 12, x + len, y + (rnd() - 0.5) * 8); g.stroke();
      }
      for (let i = 0; i < 90; i++) { // foam flecks
        g.fillStyle = `rgba(255,255,255,${0.25 + rnd() * 0.45})`;
        g.beginPath(); g.arc(rnd() * 512, rnd() * 512, 1 + rnd() * 3, 0, Math.PI * 2); g.fill();
      }
      const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
    })();

    // ---- static world: water, quay, houses, boats, slabs ----
    const b = new Batch();
    M.water = lam("vasaWater", () => ({ map: waterTex }));
    M.quayWood = lam("vasaQuay", () => ({ color: "#a07a4e" }));
    M.quayDark = lam("vasaQuayDark", () => ({ color: "#6e4b33" }));
    M.stone = lam("vasaStone", () => ({ color: "#b7b4ad" }));
    M.grass = lam("vasaGrass", () => ({ color: "#5da244" }));
    M.iron = lam("vasaIron2", () => ({ color: "#3a3a40" }));
    b.add(quadUp(-140, 140, -140, 60, 24, 18), M.water); // the harbour water, y=0
    b.add(quadUp(-60, 60, 6, 34, 12, 3, 0.06), M.grass); // land behind the quay (houses + trees stand on it), raised 0.06
    b.add(boxAt(96, 1.2, 12, 0, 0.6, 0), M.quayWood); // the quay platform, top y=1.2
    b.add(boxAt(96, 0.25, 0.5, 0, 1.28, -5.8), M.quayDark); // quay edge trim (water side)
    b.add(boxAt(96, 0.25, 0.5, 0, 1.28, 5.8), M.quayDark); // quay edge trim (land side)
    for (let i = 0; i < 6; i++) { // bollards along the water edge
      const bol = new THREE.CylinderGeometry(0.18, 0.22, 0.7, 10);
      bol.translate(-40 + i * 16, 1.55, -5.5);
      b.add(bol, M.iron);
    }
    for (const [cx, cz, w, h, d] of [[-30, 3, 1.4, 1.0, 1.0], [-28, 3.2, 1.0, 0.8, 1.0], [26, 2.5, 1.4, 1.0, 1.0], [28, 3, 1.0, 0.7, 0.9], [38, -3, 1.2, 0.9, 1.0]] as const) {
      b.add(boxAt(w, h, d, cx, 1.2 + h / 2, cz), M.quayDark); // crates on the quay
    }
    for (const [cx, cz] of [[-34, -3], [20, 3.5], [34, -4]] as const) {
      const barrel = new THREE.CylinderGeometry(0.45, 0.45, 1.0, 14);
      barrel.translate(cx, 1.7, cz);
      b.add(barrel, M.quayWood);
    }
    const rope = new THREE.TorusGeometry(0.5, 0.09, 8, 20);
    rope.rotateX(Math.PI / 2); rope.translate(-18, 1.28, 3.5);
    b.add(rope, M.quayDark); // coiled rope
    // ---- rowboats on the water (6, watching the departure) ----
    for (const [bx, bz, byaw] of [[20, -30, 0.4], [-25, -28, -0.5], [30, -45, 1.2], [-35, -40, 0.2], [12, -55, -1.0], [-15, -50, 0.8]] as const) {
      addRowboat(b, M.quayWood, bx, bz, byaw);
    }
    // ---- museum floor slab + cutaway platform slab ----
    b.add(boxAt(42, 0.3, 38, MUSEUM[0], 0.15, MUSEUM[2]), M.stone); // museum floor, top y=0.3
    b.add(boxAt(30, 0.3, 14, CUT[0] + 5, 0.15, CUT[2]), M.stone); // cutaway platform, top y=0.3
    b.build(R);

    // ---- gabled warehouses + houses behind the quay (fronts face the water, yaw PI) ----
    {
      const hb = new Batch();
      const row: [number, number, number, number][] = [
        [-40, 7, 7, 0], [-31, 8, 8, 1], [-22, 7, 6.5, 2], [-13, 9, 8, 3], [-4, 7, 7, 4],
        [5, 8, 9, 5], [14, 7, 7, 6], [23, 9, 8, 7], [32, 7, 6.5, 0], [41, 8, 8, 1],
      ];
      row.forEach(([x, w, h, si]) => house(hb, x, 14, Math.PI, w, 8, h, si));
      house(hb, -46, 16, Math.PI, 10, 10, 9, 3); // big warehouse at the west end
      hb.build(R);
    }

    // ---- THE VASA (main ship) + the museum ship (sails furled, on supports) ----
    this.ship = buildShip();
    this.ship.group.position.set(0, 0, SHIP_Z);
    R.add(this.ship.group);
    this.museumShip = buildShip();
    for (const s of this.museumShip.sails) s.scale.y = 0.08; // furled, on display
    this.museumShip.group.position.set(MUSEUM[0], 1.0, MUSEUM[2]);
    this.museumShip.group.rotation.y = 0.4;
    this.museumShip.group.visible = false;
    // cradle supports under the museum ship (local coords: group origin at waterline)
    {
      const cb = new Batch();
      const sup = lam("vasaSupport", () => ({ color: "#6e4b33" }));
      for (const sx of [-10, -3, 4, 11]) cb.add(boxAt(1.2, 1.0, 5.0, sx, -0.5, 0), sup);
      cb.build(this.museumShip.group);
    }
    R.add(this.museumShip.group);

    // ---- foam at the waterline (world-level, NOT a child of the ship): puffs along the
    // dipping port gunports + a ring around the hull. Sits at y 0.15 and follows shipX.
    {
      const foamParts: THREE.BufferGeometry[] = [];
      for (let i = 0; i < 7; i++) {
        const p = new THREE.SphereGeometry(0.55, 10, 8);
        p.scale(1, 0.35, 0.7); p.translate(-10 + i * 4, 0, -3.6); // port side: dips when she heels to port
        foamParts.push(p);
      }
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const p = new THREE.SphereGeometry(0.6, 10, 8);
        p.scale(1, 0.3, 1); p.translate(Math.cos(a) * 14, 0, Math.sin(a) * 4.2);
        foamParts.push(p);
      }
      this.foam = new THREE.Mesh(mergeGeometries(foamParts)!,
        twoTone(new THREE.MeshLambertMaterial({ color: "#ffffff" }), 0.15));
      this.foam.visible = false;
      R.add(this.foam);
    }

    // ---- THE CUTAWAY (S6 only): hull cross-section — heavy gun decks high, narrow hull,
    // small ballast below — standing on the platform like a diagram board, facing +z ----
    {
      this.cutaway = new THREE.Group();
      const cb = new Batch();
      const wood = lam("vasaCutWood", () => ({ color: "#8a5a34" }));
      const woodDark = lam("vasaCutDark", () => ({ color: "#5e3d24" }));
      const iron = lam("vasaCutIron", () => ({ color: "#8a8a92" })); // FIX 5: was #3a3a40 — on the dark decks the barrels were invisible; light grey reads as iron against the brown wood
      const stone = lam("vasaCutStone", () => ({ color: "#9a9a96" }));
      cb.add(boxAt(5.4, 0.5, 0.6, 0, 0.25, 0), woodDark); // keel / bottom
      cb.add(boxAt(5.4, 4.6, 0.15, 0, 2.6, -0.25), wood); // back panel, LIGHT wood — FIX 7: was woodDark, dark-on-dark read as an empty bucket — FIX 4 (QA still f=1600): without it the interior showed only sky/water through the open hull and read as empty; now the decks + cannons sit against solid wood
      cb.add(boxAt(0.5, 5.0, 0.6, -3.0, 2.4, 0, 0, 0, 0.16), wood); // port wall (leans out)
      cb.add(boxAt(0.5, 5.0, 0.6, 3.0, 2.4, 0, 0, 0, -0.16), wood); // starboard wall
      cb.add(boxAt(6.2, 0.35, 0.6, 0, 3.4, 0), woodDark); // lower gun deck (heavy, high)
      cb.add(boxAt(5.6, 0.35, 0.6, 0, 4.4, 0), woodDark); // upper gun deck (heavy, high)
      for (const [cx, cy] of [[-2.2, 3.6], [2.2, 3.6], [-2.0, 4.6], [2.0, 4.6]] as const) {
        const cannon = new THREE.CylinderGeometry(0.2, 0.22, 1.6, 10); // FIX 4: was r 0.12-0.14 x 1.0 long — read as small tabs at the beam ends; now real barrels running from the wall to mid-deck
        cannon.rotateZ(Math.PI / 2); cannon.translate(cx, cy, 0.15); // FIX 5: shifted to the deck's front edge so the barrels catch the light instead of hiding behind the deck face
        cb.add(cannon, iron);
      }
      for (let i = 0; i < 5; i++) { // the ballast — a SMALL pile of stones at the bottom
        const st = new THREE.SphereGeometry(0.4, 10, 8); // FIX 4: was 0.35, in a flat row — now bigger and staggered in z so it reads as a pile
        st.translate(-1.2 + i * 0.6, 0.75, (i % 2) * 0.3 - 0.15);
        cb.add(st, stone);
      }
      for (const [bx, by] of [[-1.6, 1.6], [0, 1.6], [1.6, 1.6], [-0.8, 2.6], [0.8, 2.6]] as const) { // cargo barrels filling the hold — FIX 7: the empty hold between keel and lower deck read as an empty bucket
        const barrel = new THREE.CylinderGeometry(0.55, 0.55, 0.5, 12);
        barrel.rotateX(Math.PI / 2); barrel.translate(bx, by, 0.1);
        cb.add(barrel, wood);
      }
      cb.build(this.cutaway);
      this.cutaway.position.set(CUT[0], 0.3, CUT[2]); // FIX 4: was y 0.8 — the keel floated 0.5 m above the platform (top y 0.3); now it stands on it
      this.cutaway.visible = false;
      R.add(this.cutaway);
    }

    // ---- the block tower (S6b): heavy blocks on top, light ones below — tips at "tips" ----
    {
      this.tower = new THREE.Group();
      const tb = new Batch();
      const wood = lam("vasaTowerWood", () => ({ color: "#b08a5e" }));
      const gold = lam("vasaTowerGold", () => ({ color: "#d9a441" }));
      const widths = [1.2, 1.6, 2.0, 2.4, 2.8]; // heaviest block on TOP
      widths.forEach((w, i) => tb.add(boxAt(w, 1.1, 1.1, 0, 0.55 + i * 1.1, 0), i === 4 ? gold : wood));
      tb.build(this.tower);
      this.tower.position.set(CUT[0] + 10, 0.8, CUT[2]);
      this.tower.visible = false;
      R.add(this.tower);
    }

    // ---- pontoons for the raising (S7a only): 2 floats + a lifting frame ----
    {
      this.pontoons = new THREE.Group();
      const pb = new Batch();
      const pont = lam("vasaPontoon", () => ({ color: "#3a3a40" }));
      const wood = lam("vasaPontoonWood", () => ({ color: "#6e4b33" }));
      pb.add(boxAt(10, 1.2, 2.2, 0, 0.6, 5.5), pont);
      pb.add(boxAt(10, 1.2, 2.2, 0, 0.6, -5.5), pont);
      pb.add(boxAt(0.4, 5, 0.4, -4, 2.5, 5.5), wood);
      pb.add(boxAt(0.4, 5, 0.4, 4, 2.5, 5.5), wood);
      pb.add(boxAt(0.4, 5, 0.4, -4, 2.5, -5.5), wood);
      pb.add(boxAt(0.4, 5, 0.4, 4, 2.5, -5.5), wood);
      pb.add(boxAt(9, 0.5, 0.5, 0, 5.0, 5.5), wood);
      pb.add(boxAt(9, 0.5, 0.5, 0, 5.0, -5.5), wood);
      pb.build(this.pontoons);
      this.pontoons.position.set(16, 0.3, SHIP_Z);
      this.pontoons.visible = false;
      R.add(this.pontoons);
    }

    // ---- rescue rowboats (deadpan only): 2 boats that glide in toward the masts ----
    for (let k = 0; k < 2; k++) {
      const rb = new THREE.Group();
      const bb = new Batch();
      addRowboat(bb, lam("vasaRescueWood", () => ({ color: "#a07a4e" })), 0, 0, 0);
      bb.build(rb);
      rb.visible = false;
      this.rescueBoats.push(rb);
      R.add(rb);
    }

    // ---- grass: REAL GRASS — thin blades standing from the ground, never cones/pyramids ----
    {
      const pos: number[] = [], col: number[] = [];
      let seed = 7;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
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
      // behind the houses + the museum lawn + the cutaway lawn
      const rects: [number, number, number, number, number][] = [
        [-58, 58, 24.5, 33, 130], [-88, -58, -70, -42, 60], [62, 96, -60, -38, 40],
      ];
      for (const [x0, x1, z0, z1, n] of rects) {
        for (let i = 0; i < n; i++) {
          const x = x0 + rnd() * (x1 - x0), z = z0 + rnd() * (z1 - z0);
          if (x > -93 && x < -51 && z > -74 && z < -36) continue; // museum slab
          if (x > 57 && x < 87 && z > -55 && z < -41) continue; // cutaway platform
          const k = 5 + Math.floor(rnd() * 5);
          for (let j = 0; j < k; j++) blade(x + (rnd() - 0.5) * 0.5, z + (rnd() - 0.5) * 0.5);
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
    }

    // ---- trees: MANY, round sphere canopies — quay row, behind houses, museum, cutaway, far ring ----
    // Camera safety (Video 17 lesson): every trunk is >= 5 m from every camera path.
    {
      const trunks: THREE.BufferGeometry[] = [], leaves: THREE.BufferGeometry[] = [];
      let seed = 17;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const spots: [number, number, number][] = [
        [-30, 8.5, 8], [-18, 8.5, 9], [-6, 8.5, 7.5], [6, 8.5, 9], [18, 8.5, 8], [30, 8.5, 9], [42, 8.5, 8], // quay row
        [-40, 27, 10], [-20, 27, 9], [0, 27, 11], [20, 27, 9], [40, 27, 10], // behind the houses
        [-84, -68, 8], [-84, -48, 9], [-58, -68, 9], // museum lawn — FIX 7: (-46,-33) stood on open water AND 3.8 m from the new S7b/S8a camera path; moved to the far side of the museum slab, behind the ship — FIX 5: (-48,-36) stood 5.7 m from the S7b camera and was half-cropped at the frame's right edge; moved behind the S7b/S8a cameras so it never enters frame
        [60, -38, 8], [88, -36, 8], // cutaway lawn
      ];
      spots.forEach(([x, z, h], i) => addTree(trunks, leaves, x, z, h, i * 2.3 + 4));
      for (let i = 0; i < 7; i++) { // far tree line — FIX 7: the 8th tree (SE, 85,-88) stood in the open sea in the deadpan cameras' view
        const a = (i / 8) * Math.PI * 2;
        addTree(trunks, leaves, Math.cos(a) * 120, -10 + Math.sin(a) * 110, 11 + (i % 3) * 2, i * 3.3 + 5);
      }
      const trunkMat = twoTone(new THREE.MeshLambertMaterial({ color: "#8f5d3b" }), 0.15);
      const leafMat = twoTone(new THREE.MeshLambertMaterial({ color: "#2f6b28" }), 0.15);
      const tm = new THREE.Mesh(mergeGeometries(trunks)!, trunkMat);
      const lm = new THREE.Mesh(mergeGeometries(leaves)!, leafMat);
      tm.castShadow = lm.castShadow = true; tm.receiveShadow = lm.receiveShadow = true;
      R.add(tm, lm);
    }

    // ---- rocks: grey flattened boulders along the quay ends + the museum lawn, raised 0.06 ----
    {
      const parts: THREE.BufferGeometry[] = [];
      let seed = 41;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let i = 0; i < 10; i++) {
        const x = -48 + rnd() * 96, z = 7 + rnd() * 2;
        const s = new THREE.SphereGeometry(0.35 + rnd() * 0.4, 10, 8);
        s.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.06, z), new THREE.Quaternion(), new THREE.Vector3(1, 0.55, 1)));
        parts.push(s);
      }
      for (let i = 0; i < 6; i++) {
        const x = -88 + rnd() * 28, z = -68 + rnd() * 24;
        const s = new THREE.SphereGeometry(0.3 + rnd() * 0.3, 10, 8);
        s.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.36, z), new THREE.Quaternion(), new THREE.Vector3(1, 0.55, 1)));
        parts.push(s);
      }
      const rockMat = twoTone(new THREE.MeshLambertMaterial({ color: "#9a9a96" }), 0.15);
      const rocks = new THREE.Mesh(mergeGeometries(parts)!, rockMat);
      rocks.castShadow = rocks.receiveShadow = true;
      R.add(rocks);
    }

    // ---- flowers behind the houses + on the museum lawn ----
    {
      const parts: [THREE.BufferGeometry[], string][] = [[[], "#c8352c"], [[], "#e8c33a"], [[], "#7b5ac9"]];
      let seed = 91;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let i = 0; i < 24; i++) {
        const inGarden = rnd() < 0.5;
        const x = inGarden ? -50 + rnd() * 100 : -86 + rnd() * 26;
        const z = inGarden ? 25 + rnd() * 6 : -68 + rnd() * 24;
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
    // ---- THE SHIP: one rigid body — heels, glides out, sinks, rises again ----
    this.ship.group.visible = shipVisible(f);
    this.ship.group.position.set(shipX(f), shipY(f), SHIP_Z);
    this.ship.group.rotation.x = heelAt(f);
    const su2 = sailU(f);
    for (const sail of this.ship.sails) sail.scale.y = 0.08 + 0.92 * su2;
    // ---- foam at the gunports / around the sinking hull (world-level, at the waterline) ----
    const fu = foamU(f);
    this.foam.visible = fu > 0.02;
    this.foam.position.set(shipX(f), 0.15, SHIP_Z);
    this.foam.scale.setScalar(0.3 + 0.7 * fu);
    // ---- the salute smoke at the gunports ----
    const sal = saluteU(f);
    this.ship.smoke.visible = sal > 0.02;
    this.ship.smoke.scale.setScalar(0.5 + sal);
    this.ship.smoke.position.y = sal * 1.8;
    // ---- THE CUTAWAY + the block tower (S6 only) ----
    const inCutaway = id === 6;
    this.cutaway.visible = inCutaway;
    this.tower.visible = inCutaway;
    if (inCutaway) this.tower.rotation.z = -towerTipU(f) * 1.2;
    // ---- the museum ship (S7b on) + the pontoons (raising, S7a) ----
    this.museumShip.group.visible = id >= 7;
    const raising = id === 7 && f < 2020;
    this.pontoons.visible = raising;
    if (raising) this.pontoons.position.set(shipX(f), 0.3, SHIP_Z);
    // ---- rescue boats glide in toward the masts (deadpan) ----
    this.rescueBoats.forEach((rb, k) => {
      rb.visible = id === 5;
      if (id !== 5) return;
      const bp = boatAt(f, k);
      rb.position.set(bp.x, 0.12, bp.z);
      rb.rotation.y = Math.atan2(16 - bp.x, -11 - bp.z);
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
    void tau; void smooth; void clamp01; void D0; void CUT; void MUSEUM;
    return focus;
  }
}
