// D.B. Cooper — EASY-RENDER version (DBCooperEasy, 720x1280, 30 fps, 2600 frames).
// Portland airport 1971 (terminal, control tower, hangar, a Boeing 727 on the tarmac) and
// the Washington forest + Columbia River beyond it. The 727 is its own group so it can
// TAKE OFF in S4 (parked -> low over the forest, gear DOWN — the real flight flew low
// with the gear down). Rear door OPEN from frame 0. Cabin set, Seattle handover cart
// (money bags + 4 parachute packs), FBI archive desk, river bank where the boy finds the
// money. Rain (animated line streaks) in the night shots. MANY trees, real grass blades,
// rocks, flowers, clouds. No DOF, no bloom, MSAA 0, shadow map 1024.
// Anti-flicker: grass / rocks / paths sit 0.05-0.1 m above the ground plane, never coplanar;
// the door swings open over 13 f, the briefcase lid / canopy / file box animate over
// 16-20 f (no pop-in anywhere).
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Batch, V, lam, house, quad, boxGeo } from "./build";
import { ctex } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, D0, SHOTS, PLANE, REAR_DOOR, TERMINAL, TOWER, HANGAR, CABIN, HANDOVER, CLEARING,
  RIVER_BANK, ARCHIVE, camAt, V3, smooth, clamp01, ShotDef, rearDoorU, caseU, canopyU, fileU,
  planeAt, cooperDescentAt, riverMoneyU } from "./story";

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
  private plane: THREE.Group;
  private rearDoor: THREE.Group;
  private caseLid: THREE.Group;
  private fileLid: THREE.Group;
  private canopy: THREE.Group;
  private drapedCanopy: THREE.Mesh;
  private dummyPack: THREE.Group;
  private moneyBag: THREE.Group;
  private riverBills: THREE.Group;
  private rain: THREE.LineSegments;
  private rainBase: Float32Array;
  private bills: THREE.Mesh[] = [];
  private receipt: THREE.Mesh;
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

    // ---- static world: ground, tarmac, runway, terminal, tower, hangar, cabin, handover, archive, river ----
    const b = new Batch();
    M.ground = lam("dbGround", () => ({ color: "#5da244" }));
    M.tarmac = lam("dbTarmac", () => ({ color: "#6a6a70" }));
    M.tarmacLine = lam("dbTarmacLine", () => ({ color: "#e8c33a" }));
    M.white = lam("dbWhite", () => ({ color: "#efe8d8" }));
    M.wood = lam("dbWood", () => ({ color: "#8a6a4a" }));
    M.woodDark = lam("dbWoodDark", () => ({ color: "#6e4b33" }));
    M.iron = lam("dbIron", () => ({ color: "#3a3a40" }));
    M.cream = lam("dbCream", () => ({ color: "#ecdab2" }));
    M.glass = lam("dbGlass", () => ({ color: "#b8d0ec" }));
    M.glassDark = lam("dbGlassDark", () => ({ color: "#2f3a4a" }));
    M.seatBlue = lam("dbSeatBlue", () => ({ color: "#3a6a9a" }));
    M.seatRed = lam("dbSeatRed", () => ({ color: "#9a4a3a" }));
    M.sand = lam("dbSand", () => ({ color: "#e2c49a" }));
    M.water = lam("dbWater", () => ({ color: "#2a7ab8" }));
    M.foam = lam("dbFoam", () => ({ color: "#e8f4f8" }));
    M.moneyGreen = lam("dbMoneyGreen", () => ({ color: "#3a7a3a" }));
    M.bagBrown = lam("dbBagBrown", () => ({ color: "#7a5a3a" }));
    M.packTan = lam("dbPackTan", () => ({ color: "#a8906a" }));
    b.add(quadUp(-90, 90, -90, 110, 40, 60), M.ground); // grass ground y=0
    b.add(quadUp(-60, 60, -40, 30, 20, 12, 0.05), M.tarmac); // airport tarmac, raised 0.05 (anti z-fight)
    b.add(quadUp(-60, 60, -40, -36, 20, 1, 0.06), M.iron); // runway strip
    for (let i = 0; i < 12; i++) b.add(boxAt(3, 0.02, 0.4, -55 + i * 10, 0.07, -38), M.white); // runway dashes
    b.add(boxAt(0.3, 0.02, 60, 0, 0.07, -5), M.tarmacLine); // taxiway centre line (yellow)
    // ---- the Columbia River (z 62..74) + sandy bank (z 56..62) + flow lines ----
    b.add(quadUp(-90, 90, 62, 74, 30, 2, 0.06), M.water); // river, raised 0.06
    for (let i = 0; i < 10; i++) b.add(boxAt(6 + (i % 3) * 2, 0.02, 0.25, -70 + i * 15, 0.08, 64 + (i % 4) * 2.5), M.foam); // flow lines
    b.add(quadUp(-90, 90, 56, 62, 30, 1, 0.06), M.sand); // sandy bank, raised 0.06
    // ---- terminal sign ("PORTLAND", painted canvas) on the terminal front ----
    const portTex = ctex("dbPortlandSign", 512, 128, (g) => {
      g.fillStyle = "#2f3a4a"; g.fillRect(0, 0, 512, 128);
      g.fillStyle = "#efe3c8"; g.font = "bold 56px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle";
      g.fillText("PORTLAND", 256, 68);
    });
    b.add(quad(V(-6, 6.5, -26.9), V(6, 6.5, -26.9), V(6, 8.0, -26.9), V(-6, 8.0, -26.9)),
      lam("dbPortlandSign", () => ({ map: portTex })));
    // ---- control tower: shaft + glass cab + roof ----
    b.add(boxAt(3, 18, 3, TOWER[0], 9, TOWER[2]), M.cream);
    b.add(boxAt(5, 2.2, 5, TOWER[0], 19, TOWER[2]), M.glassDark);
    b.add(boxAt(5.4, 0.3, 5.4, TOWER[0], 20.2, TOWER[2]), M.iron);
    // ---- fuel truck + luggage carts on the tarmac (dressing, near the plane) ----
    b.add(boxAt(2.2, 1.6, 1.4, -8, 0.85, 2, 0, 0.4, 0), M.white); // truck cab
    b.add(boxAt(3.4, 1.8, 1.6, -11.5, 0.95, 1.2, 0, 0.4, 0), M.iron); // tanker
    for (const [wx, wz] of [[-7, 3.2], [-9, 3.2], [-12.5, 2.4], [-10.5, 2.4]] as const) {
      const wheel = new THREE.CylinderGeometry(0.35, 0.35, 0.2, 10);
      wheel.rotateX(Math.PI / 2);
      wheel.translate(wx, 0.35, wz);
      b.add(wheel, M.iron);
    }
    for (let i = 0; i < 3; i++) {
      b.add(boxAt(1.4, 0.9, 0.9, 14 + i * 2.2, 0.55, -2), M.seatBlue); // luggage carts
      const wheel = new THREE.CylinderGeometry(0.22, 0.22, 0.15, 8);
      wheel.rotateX(Math.PI / 2); wheel.translate(14 + i * 2.2, 0.22, -1.4);
      b.add(wheel, M.iron);
    }
    // ---- cabin set: floor, window wall, overhead bins, 3 rows x 2 seats ----
    b.add(boxAt(8, 0.12, 5, CABIN[0], 0.06, CABIN[2]), M.wood); // cabin floor, raised 0.06
    b.add(boxAt(8, 2.6, 0.15, CABIN[0], 1.3, 13.4), M.cream); // window wall behind the seats
    for (let i = 0; i < 4; i++) b.add(boxAt(1.2, 0.9, 0.1, 11 + i * 2, 1.6, 13.5), M.glassDark); // windows
    b.add(boxAt(8, 0.5, 0.8, CABIN[0], 2.7, 13.8), M.woodDark); // overhead bins
    for (let row = 0; row < 3; row++) for (const sx of [11.5, 16.5]) {
      const z = 15 + row * 1.6;
      b.add(boxAt(2.2, 0.45, 0.9, sx, 0.35, z), row === 1 ? M.seatRed : M.seatBlue); // seat base
      b.add(boxAt(2.2, 0.9, 0.18, sx, 0.85, z - 0.45), row === 1 ? M.seatRed : M.seatBlue); // seat back
    }
    // ---- Seattle handover cart: platform + 4 parachute packs + 3 money bags ----
    b.add(boxAt(3.2, 0.15, 1.6, HANDOVER[0], 0.12, HANDOVER[2]), M.woodDark); // cart platform
    for (let i = 0; i < 4; i++) b.add(boxAt(0.6, 0.7, 0.45, HANDOVER[0] - 1.2 + i * 0.8, 0.55, HANDOVER[2]), M.packTan); // 4 packs
    for (let i = 0; i < 3; i++) b.add(boxAt(0.55, 0.45, 0.4, HANDOVER[0] - 0.8 + i * 0.8, 0.42, HANDOVER[2] + 0.9), M.moneyGreen); // money bags
    for (const [wx, wz] of [[8.6, 3.2], [11.4, 3.2], [8.6, 4.8], [11.4, 4.8]] as const) {
      const wheel = new THREE.CylinderGeometry(0.25, 0.25, 0.15, 8);
      wheel.rotateX(Math.PI / 2); wheel.translate(wx, 0.25, wz);
      b.add(wheel, M.iron);
    }
    // ---- FBI archive desk + file boxes (the black tie is a separate small mesh on the desk) ----
    b.add(boxAt(3.4, 0.12, 1.6, ARCHIVE[0], 0.95, ARCHIVE[2]), M.wood); // desk top
    b.add(boxAt(0.15, 0.9, 1.5, ARCHIVE[0] - 1.5, 0.45, ARCHIVE[2]), M.woodDark); // desk leg
    b.add(boxAt(0.15, 0.9, 1.5, ARCHIVE[0] + 1.5, 0.45, ARCHIVE[2]), M.woodDark); // desk leg
    for (let i = 0; i < 4; i++) b.add(boxAt(0.7, 0.5, 0.5, ARCHIVE[0] - 1.2 + (i % 2) * 0.9, 1.25, ARCHIVE[2] - 0.4 + Math.floor(i / 2) * 0.8), M.packTan); // file boxes
    b.add(boxAt(0.12, 1.1, 0.02, ARCHIVE[0] + 0.9, 1.6, ARCHIVE[2] - 0.2, 0, 0, 0.5), M.iron); // the black tie, hanging flat on the desk
    b.build(R);

    // ---- terminal + hangar (shared house builder) ----
    {
      const hb = new Batch();
      house(hb, TERMINAL[0], TERMINAL[2], 0, 30, 14, 9, 0); // Portland terminal, cream
      house(hb, HANGAR[0], HANGAR[2], 0, 14, 12, 8, 3); // hangar, timber cream
      hb.build(R);
    }

    // ---- grass: REAL GRASS — thin blades standing from the ground, never cones/pyramids ----
    {
      const pos: number[] = [], col: number[] = [];
      let seed = 7;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const inBuilding = (x: number, z: number) =>
        (x > -60 && x < 60 && z > -40 && z < 30) || // the tarmac
        (x > -16 && x < 16 && z > -42 && z < -26) || // the terminal
        (x > 24 && x < 40 && z > -39 && z < -25) || // the hangar
        (x > -33 && x < -27 && z > -35 && z < -29) || // the control tower
        (x > 9 && x < 19 && z > 13 && z < 19) || // the cabin set
        (x > -20 && x < -16 && z > 18 && z < 22) || // the archive desk
        (z > 62 && z < 74); // the river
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

    // ---- trees: MANY in the Washington forest (z 45..85) + a far tree line + airport trees ----
    {
      const trunks: THREE.BufferGeometry[] = [], leaves: THREE.BufferGeometry[] = [];
      let seed = 17;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let i = 0; i < 34; i++) {
        const x = -55 + rnd() * 110, z = 46 + rnd() * 38;
        if (Math.abs(x) < 6 && z > 52 && z < 58) continue; // keep the clearing open
        if (z > 60 && z < 64) continue; // keep the riverbank clear
        addTree(trunks, leaves, x, z, 9 + rnd() * 5, i * 1.7 + 1);
      }
      const spots: [number, number, number][] = [
        // V17 FIX ROUND 3 (1 Des 2026): the first spot was (-24, 2, 11) — its trunk
        // (radius ~1.4 m at camera height) stood only 1.3 m from the S1b camera, so the
        // 0.43 m pull-out swept its dark-brown trunk across the frame (0% at f=90 to a
        // 98% dark-red void by f=210). Moved to (-33, 4, 11): 7.9 m from the S1b camera
        // and BEHIND it (and behind the S1a camera), so S1b/S1a framing is unchanged.
        [-33, 4, 11], [22, -2, 9], [-20, 34, 8], [20, 38, 10], [-18, 44, 8], [24, 44, 9],
      ];
      spots.forEach(([x, z, h], i) => addTree(trunks, leaves, x, z, h, i * 2.3 + 4));
      for (let i = 0; i < 10; i++) {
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

    // ---- rocks: grey flattened boulders in the forest + along the riverbank, raised 0.06 ----
    {
      const parts: THREE.BufferGeometry[] = [];
      let seed = 41;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let i = 0; i < 16; i++) {
        const x = -45 + rnd() * 90, z = 46 + rnd() * 30;
        if (Math.abs(x) < 6 && z > 52 && z < 58) continue; // keep the clearing open
        const s = new THREE.SphereGeometry(0.35 + rnd() * 0.4, 10, 8);
        s.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.06, z), new THREE.Quaternion(), new THREE.Vector3(1, 0.55, 1)));
        parts.push(s);
      }
      const rockMat = twoTone(new THREE.MeshLambertMaterial({ color: "#9a9a96" }), 0.15);
      const rocks = new THREE.Mesh(mergeGeometries(parts)!, rockMat);
      rocks.castShadow = rocks.receiveShadow = true;
      R.add(rocks);
    }

    // ---- flowers along the riverbank + terminal front ----
    {
      const parts: [THREE.BufferGeometry[], string][] = [[[], "#c8352c"], [[], "#e8c33a"], [[], "#7b5ac9"]];
      let seed = 91;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let i = 0; i < 24; i++) {
        const alongRiver = rnd() < 0.6;
        const x = alongRiver ? -40 + rnd() * 80 : -14 + rnd() * 28;
        const z = alongRiver ? 58 + rnd() * 3 : -25.5 + rnd() * 1;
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

    // ================= THE BOEING 727 (own group: it takes off in S4) =================
    // Fuselage along x (nose +x), centre at local (0,0,0) == world PLANE (0,3.6,-8) when parked.
    // Real 727 details: 3 engines (2 under-wing + 1 in the tail), T-tail, rear airstair,
    // gear DOWN the whole flight (the real Cooper flight flew low with the gear down).
    {
      this.plane = new THREE.Group();
      const bodyParts: THREE.BufferGeometry[] = [];
      const stripeParts: THREE.BufferGeometry[] = [];
      const glassParts: THREE.BufferGeometry[] = [];
      const gearParts: THREE.BufferGeometry[] = [];
      const fus = new THREE.CylinderGeometry(1.9, 1.9, 40, 20);
      fus.rotateZ(Math.PI / 2);
      bodyParts.push(fus);
      const nose = new THREE.SphereGeometry(1.9, 16, 12);
      nose.scale(1.25, 1, 1); nose.translate(20, 0, 0);
      bodyParts.push(nose);
      const tailCone = new THREE.ConeGeometry(1.9, 4.5, 16);
      tailCone.rotateZ(Math.PI / 2); tailCone.translate(-22, 0, 0); // apex points -x
      bodyParts.push(tailCone);
      bodyParts.push(boxAt(3.5, 4.5, 0.3, -19.5, 3.6, 0)); // vertical stabiliser (fin)
      bodyParts.push(boxAt(2.5, 0.25, 7.5, -19.5, 5.9, 0)); // T-tail horizontal stabiliser
      bodyParts.push(boxAt(4.5, 0.25, 9, 2, -0.5, 6, 0, -0.35, 0)); // right wing (swept)
      bodyParts.push(boxAt(4.5, 0.25, 9, 2, -0.5, -6, 0, 0.35, 0)); // left wing (swept)
      for (const sz of [4.5, -4.5]) {
        const nac = new THREE.CylinderGeometry(0.55, 0.55, 3.5, 12);
        nac.rotateZ(Math.PI / 2); nac.translate(2, -1.6, sz);
        bodyParts.push(nac);
      }
      const tailEng = new THREE.CylinderGeometry(0.7, 0.7, 3, 12);
      tailEng.rotateZ(Math.PI / 2); tailEng.translate(-20, 0.9, 0);
      bodyParts.push(tailEng);
      for (const sz of [1.93, -1.93]) stripeParts.push(boxAt(38, 0.35, 0.06, 0, 0.2, sz)); // red cheatline
      stripeParts.push(boxAt(0.06, 3.5, 3.4, -19.5, 3.6, 0)); // red tail stripe
      for (let i = 0; i < 24; i++) {
        const x = -16 + i * 1.4;
        glassParts.push(boxAt(0.5, 0.4, 0.06, x, 0.7, 1.93)); // passenger windows (+z side)
        glassParts.push(boxAt(0.5, 0.4, 0.06, x, 0.7, -1.93)); // passenger windows (-z side)
      }
      glassParts.push(boxAt(0.7, 0.5, 0.06, 21.2, 0.9, 0.9)); // cockpit windows
      glassParts.push(boxAt(0.7, 0.5, 0.06, 21.2, 0.9, -0.9));
      glassParts.push(boxAt(0.06, 0.5, 1.2, 21.6, 0.9, 0));
      const intake = new THREE.CylinderGeometry(0.55, 0.55, 0.1, 12);
      intake.rotateZ(Math.PI / 2); intake.translate(-21.4, 0.9, 0);
      glassParts.push(intake); // tail engine intake (dark)
      for (const [gx, gz] of [[16, 0], [0, 1.4], [0, -1.4]] as const) {
        gearParts.push(boxAt(0.18, 1.3, 0.18, gx, -2.5, gz)); // gear legs
        const wheel = new THREE.CylinderGeometry(0.55, 0.55, 0.3, 12);
        wheel.rotateX(Math.PI / 2); wheel.translate(gx, -3.05, gz); // wheels touch y=0 when parked
        gearParts.push(wheel);
      }
      // airstair: 8 steps down from the rear door to the tarmac (+ side rails)
      for (let i = 0; i < 8; i++) {
        gearParts.push(boxAt(0.55, 0.12, 1.2, -23.2 - i * 0.6, -0.5 - i * 0.45, 0));
      }
      gearParts.push(beamBetween(V(-23.2, 0.1, 0.65), V(-27.4, -3.2, 0.65), 0.05));
      gearParts.push(beamBetween(V(-23.2, 0.1, -0.65), V(-27.4, -3.2, -0.65), 0.05));
      const bodyMat = twoTone(new THREE.MeshLambertMaterial({ color: "#dfe3e8" }), 0.15);
      const stripeMat = twoTone(new THREE.MeshLambertMaterial({ color: "#c0353a" }), 0.15);
      const glassMat = twoTone(new THREE.MeshLambertMaterial({ color: "#2f3a4a" }), 0.15);
      const gearMat = twoTone(new THREE.MeshLambertMaterial({ color: "#3a3a40" }), 0.15);
      const bodyMesh = new THREE.Mesh(mergeGeometries(bodyParts)!, bodyMat);
      const stripeMesh = new THREE.Mesh(mergeGeometries(stripeParts)!, stripeMat);
      const glassMesh = new THREE.Mesh(mergeGeometries(glassParts)!, glassMat);
      const gearMesh = new THREE.Mesh(mergeGeometries(gearParts)!, gearMat);
      for (const m of [bodyMesh, stripeMesh, glassMesh, gearMesh]) { m.castShadow = true; m.receiveShadow = true; this.plane.add(m); }
      // ---- the rear door (own group, hinge at its z=-0.75 edge, OPEN from frame 0) ----
      this.rearDoor = new THREE.Group();
      const dp = new THREE.BoxGeometry(0.08, 1.9, 1.5);
      dp.translate(0, 0.95, 0.75);
      const dpm = new THREE.Mesh(dp, twoTone(new THREE.MeshLambertMaterial({ color: "#c0353a" }), 0.15));
      dpm.castShadow = true;
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), lam("dbDoorGold", () => ({ color: "#e8c33a" })));
      knob.position.set(-0.08, 0.95, 1.3);
      this.rearDoor.add(dpm, knob);
      this.rearDoor.position.set(-22.45, -0.2, -0.75);
      this.plane.add(this.rearDoor);
      this.plane.position.set(PLANE[0], PLANE[1], PLANE[2]);
      R.add(this.plane);
      void REAR_DOOR;
    }

    // ---- the briefcase (base + hinged lid; red sticks + wires inside, shown at "opened") ----
    {
      const base = new THREE.Group();
      const baseMat = twoTone(new THREE.MeshLambertMaterial({ color: "#6e4b33" }), 0.15);
      const redMat = twoTone(new THREE.MeshLambertMaterial({ color: "#c8352c" }), 0.15);
      const wireMat = twoTone(new THREE.MeshLambertMaterial({ color: "#1a1a1a" }), 0.15);
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.25, 0.45), baseMat);
      box.position.y = 0.125; box.castShadow = true;
      base.add(box);
      for (let i = 0; i < 3; i++) {
        const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.4, 8), redMat);
        stick.rotation.z = Math.PI / 2; stick.position.set(-0.15 + i * 0.15, 0.28, 0);
        base.add(stick);
        const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.35, 6), wireMat);
        wire.rotation.x = Math.PI / 2; wire.position.set(-0.1 + i * 0.12, 0.3, 0.12);
        base.add(wire);
      }
      this.caseLid = new THREE.Group();
      const lid = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.08, 0.45), baseMat);
      lid.position.set(0, 0.04, -0.225); lid.castShadow = true;
      this.caseLid.add(lid);
      this.caseLid.position.set(0, 0.25, 0.225);
      base.add(this.caseLid);
      base.position.set(15.2, 0.65, 16.2); // on Cooper's seat in the cabin set
      R.add(base);
    }

    // ---- the parachute canopy (opens above Cooper in S5) + lines ----
    {
      this.canopy = new THREE.Group();
      const canopyMat = twoTone(new THREE.MeshLambertMaterial({ color: "#e86a2a", side: THREE.DoubleSide }), 0.15);
      const dome = new THREE.Mesh(new THREE.SphereGeometry(2.2, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), canopyMat);
      dome.scale.y = 0.6; dome.castShadow = true;
      this.canopy.add(dome);
      const lineMat = twoTone(new THREE.MeshLambertMaterial({ color: "#efe8d8" }), 0.15);
      for (const [lx, lz] of [[1.8, 0], [-1.8, 0], [0, 1.8], [0, -1.8]] as const) {
        const line = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 3.1, 6), lineMat);
        line.position.set(lx / 2, -1.5, lz / 2);
        line.rotation.z = lx !== 0 ? (lx > 0 ? 0.5 : -0.5) : 0;
        line.rotation.x = lz !== 0 ? (lz > 0 ? -0.5 : 0.5) : 0;
        this.canopy.add(line);
      }
      this.canopy.scale.setScalar(0.001);
      R.add(this.canopy);
      // canopy draped over a tree in the clearing (S5b on: Cooper is GONE — the mystery)
      this.drapedCanopy = new THREE.Mesh(new THREE.SphereGeometry(1.8, 12, 8), canopyMat);
      this.drapedCanopy.scale.set(1, 0.45, 1);
      this.drapedCanopy.position.set(4, 6.2, 58);
      this.drapedCanopy.visible = false;
      R.add(this.drapedCanopy);
    }

    // ---- the dummy parachute pack (stitched shut) + the money bag on the forest floor ----
    {
      this.dummyPack = new THREE.Group();
      const packMat = twoTone(new THREE.MeshLambertMaterial({ color: "#a8906a" }), 0.15);
      const stitchMat = twoTone(new THREE.MeshLambertMaterial({ color: "#1a1a1a" }), 0.15);
      const pack = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.6, 0.28), packMat);
      pack.position.y = 0.3; pack.castShadow = true;
      this.dummyPack.add(pack);
      const s1 = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.03, 0.03), stitchMat);
      s1.position.set(0, 0.62, 0); s1.rotation.z = 0.6;
      const s2 = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.03, 0.03), stitchMat);
      s2.position.set(0, 0.62, 0); s2.rotation.z = -0.6;
      this.dummyPack.add(s1, s2);
      this.dummyPack.position.set(CLEARING[0], 0.06, CLEARING[2]);
      this.dummyPack.visible = false;
      R.add(this.dummyPack);
      this.moneyBag = new THREE.Group();
      const bagMat = twoTone(new THREE.MeshLambertMaterial({ color: "#7a5a3a" }), 0.15);
      const bag = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.45, 0.4), bagMat);
      bag.position.y = 0.22; bag.castShadow = true;
      const knot = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), bagMat);
      knot.position.y = 0.5;
      this.moneyBag.add(bag, knot);
      this.moneyBag.position.set(2, 0.06, 56);
      this.moneyBag.visible = false;
      R.add(this.moneyBag);
    }

    // ---- the file box on the archive desk (lid closes at "closed") + river bills ----
    {
      this.fileLid = new THREE.Group();
      const boxMat = twoTone(new THREE.MeshLambertMaterial({ color: "#a8906a" }), 0.15);
      const lid = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.08, 0.5), boxMat);
      lid.position.set(0, 0.04, -0.25);
      this.fileLid.add(lid);
      this.fileLid.position.set(ARCHIVE[0] - 0.6, 1.28, ARCHIVE[2] + 0.25);
      R.add(this.fileLid);
      const fbox = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.3, 0.5), boxMat);
      fbox.position.set(ARCHIVE[0] - 0.6, 1.16, ARCHIVE[2]);
      fbox.castShadow = true;
      R.add(fbox);
      this.riverBills = new THREE.Group();
      const billMat = twoTone(new THREE.MeshLambertMaterial({ color: "#3a7a3a" }), 0.15);
      for (let i = 0; i < 5; i++) {
        const bill = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.03, 0.2), billMat);
        bill.position.set((i % 3) * 0.25 - 0.25, 0.1 + (i % 2) * 0.03, Math.floor(i / 3) * 0.25);
        bill.rotation.y = (i % 3) * 0.4;
        this.riverBills.add(bill);
      }
      this.riverBills.position.set(RIVER_BANK[0], 0.08, RIVER_BANK[2]);
      R.add(this.riverBills);
    }

    // ---- rain: 120 animated line streaks around the camera focus (night shots) ----
    {
      const N = 120;
      this.rainBase = new Float32Array(N * 3);
      const posArr = new Float32Array(N * 6);
      let seed = 5;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let i = 0; i < N; i++) {
        this.rainBase[i * 3] = -25 + rnd() * 50;
        this.rainBase[i * 3 + 1] = rnd() * 18;
        this.rainBase[i * 3 + 2] = -25 + rnd() * 50;
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(posArr, 3));
      this.rain = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: "#b8c8e8", transparent: true, opacity: 0.45 }));
      this.rain.frustumCulled = false; this.rain.layers.set(NOINK);
      R.add(this.rain);
    }

    // ---- flying money bills around the open rear door (hook + callback) ----
    {
      const billGeo = new THREE.BoxGeometry(0.35, 0.02, 0.2);
      const billMat = twoTone(new THREE.MeshLambertMaterial({ color: "#3a7a3a" }), 0.15);
      for (let i = 0; i < 12; i++) {
        const m = new THREE.Mesh(billGeo, billMat);
        m.castShadow = false;
        this.bills.push(m); R.add(m);
      }
      // the receipt that the sky kept (callback): a white card fluttering down
      this.receipt = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.4, 0.02),
        twoTone(new THREE.MeshLambertMaterial({ color: "#f4f1ea", side: THREE.DoubleSide }), 0.15));
      this.receipt.visible = false;
      R.add(this.receipt);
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
    // ---- the 727: parked until "low" (1139f), then lifts low over the forest ----
    const p = planeAt(f);
    this.plane.position.set(p.x, p.y, p.z);
    this.plane.rotation.z = -p.pitch; // nose up while airborne (pitch is -0.06u)
    // ---- the rear door: OPEN from frame 0 ----
    this.rearDoor.rotation.y = -rearDoorU(f) * 1.9;
    // ---- the briefcase lid opens at "opened" (754f) ----
    this.caseLid.rotation.x = -caseU(f) * 1.8;
    // ---- the parachute canopy over the clearing in S5, and again in the callback wide (S8b) ----
    const inCallback = f >= 2510;
    const cd = cooperDescentAt(f);
    const cu = inCallback ? 1 : canopyU(f);
    this.canopy.position.set(inCallback ? 2 : cd.x, inCallback ? 13.8 : cd.y + 2.8, inCallback ? 58 : cd.z);
    this.canopy.scale.setScalar(Math.max(0.001, cu));
    this.canopy.visible = (f >= 1369 && f < 1594) || inCallback;
    this.drapedCanopy.visible = f >= 1478; // the empty clearing: canopy in a tree, Cooper gone
    this.moneyBag.visible = f >= 1478; // the money bag on the forest floor
    this.dummyPack.visible = f >= 1594; // the dummy pack, sewn shut (S6 on)
    // ---- the file box closes at "closed" (2278f) ----
    this.fileLid.rotation.x = -(1 - fileU(f)) * 1.5;
    // ---- the river money: buried, then lifted out by the boy at "found" (2109f) ----
    const rmu = riverMoneyU(f);
    this.riverBills.position.y = 0.08 + rmu * 0.5;
    this.riverBills.rotation.y = rmu * 0.4;
    // ---- rain streaks fall around the camera focus (night + dusk-jump shots) ----
    const raining = id === 1 || id === 4 || id === 5 || id === 6 || id === 8;
    this.rain.visible = raining;
    if (raining) {
      const arr = (this.rain.geometry.getAttribute("position") as THREE.BufferAttribute).array as Float32Array;
      const N = this.rainBase.length / 3;
      for (let i = 0; i < N; i++) {
        const bx = this.rainBase[i * 3], bz = this.rainBase[i * 3 + 2];
        const y = ((this.rainBase[i * 3 + 1] - f * 0.45) % 18 + 18) % 18;
        arr[i * 6] = bx; arr[i * 6 + 1] = y + 0.9; arr[i * 6 + 2] = bz;
        arr[i * 6 + 3] = bx; arr[i * 6 + 4] = y; arr[i * 6 + 5] = bz;
      }
      (this.rain.geometry.getAttribute("position") as THREE.BufferAttribute).needsUpdate = true;
      this.rain.position.set(focus.x, 0, focus.z);
    }
    // ---- flying money around the open rear door (hook + callback) ----
    const doorW = { x: p.x - 22.4, y: p.y - 0.2, z: p.z };
    const showBills = id === 1 || id === 8;
    this.bills.forEach((m, i) => {
      m.visible = showBills;
      if (!showBills) return;
      const a = i * 0.9 + f * 0.02;
      const fall = ((f * 0.12 + i * 2.3) % 3);
      m.position.set(doorW.x + Math.cos(a) * 1.4, doorW.y + 1.2 - fall, doorW.z + Math.sin(a) * 1.4);
      m.rotation.set(f * 0.03 + i, a, f * 0.02);
    });
    // ---- the receipt flutters down in the callback (from "sky" 2561f) ----
    const showReceipt = id === 8 && f >= 2561;
    this.receipt.visible = showReceipt;
    if (showReceipt) {
      const u = (f - 2561) * 0.06;
      this.receipt.position.set(doorW.x + Math.sin(f * 0.08) * 0.8, doorW.y + 1 - (u % 6), doorW.z + 1.5);
      this.receipt.rotation.set(f * 0.02, f * 0.03, 0.4);
    }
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
    void tau; void smooth; void clamp01;
    return focus;
  }
}
