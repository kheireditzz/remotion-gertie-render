// The Leaning Tower of Pisa — EASY-RENDER version (PisaEasy, 720x1280, 30 fps, 2448 frames).
// The Piazza dei Miracoli (the tower + the cathedral + the baptistery + terracotta
// houses), the foundation CUTAWAY set piece (earth in cross-section, like the es
// puter bucket), the mattress analogy prop, Galileo's two balls, the lead weights.
// The tower is built as 8 chained floor groups, so per-floor lean rotations compose
// into the banana curve, and the lean grows visibly between shots (0.8 -> 5.5 deg,
// settling back to 3.97 deg in the cutaway). MANY cypress trees (round sphere
// canopies), real grass blades, rocks, clouds. No DOF, no bloom, MSAA 0, shadow map 1024.
// Anti-flicker: grass / rocks / paths sit 0.05-0.1 m above the ground plane, never coplanar;
// the floors / soil / balls animate over 20-150 f (no pop-in anywhere).
// Camera safety (Video 17 lesson): every tree trunk stands >= 5 m from every camera path.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Batch, V, lam, house, quad, tri, boxGeo } from "./build";
import { ctex } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, D0, SHOTS, TOWER, CATHEDRAL, BAPTISTERY, CUT, MATTRESS, BALCONY, BALL_LAND,
  camAt, V3, smooth, clamp01, ShotDef, leanAt, cutLeanAt, floorGrow, stackU, soilU,
  ballFall, ballU, carryAt } from "./story";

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

// ---------------- the tower ----------------
export const FLOOR_H = 4.6;
const FLOOR_R = [5.4, 5.25, 5.1, 4.95, 4.8, 4.65, 4.5, 4.35]; // core radius per floor (tapering)
/** build an 8-floor arcaded marble tower; returns the group and the chained floor
 *  groups (floor i is a child of floor i-1, so per-floor lean rotations compose into
 *  the banana curve). All marble parts of one floor are merged into a single mesh:
 *  core cylinder + a ring of columns + the ring slab on top. The ground floor has
 *  an arched doorway; the top floor is the belfry with 3 bells. */
function buildTower(marble: THREE.Material, dark: THREE.Material): { group: THREE.Group; floors: THREE.Group[] } {
  const group = new THREE.Group();
  const floors: THREE.Group[] = [];
  let parent: THREE.Object3D = group;
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(5.9, 6.2, 0.8, 28), marble);
  plinth.position.y = 0.4; plinth.castShadow = true; plinth.receiveShadow = true;
  group.add(plinth);
  for (let i = 0; i < 8; i++) {
    const fg = new THREE.Group();
    fg.position.y = i === 0 ? 0.8 : FLOOR_H;
    parent.add(fg);
    const r = FLOOR_R[i];
    const parts: THREE.BufferGeometry[] = [];
    const core = new THREE.CylinderGeometry(r, r, FLOOR_H, 28);
    core.translate(0, FLOOR_H / 2, 0);
    parts.push(core);
    const nCol = i === 7 ? 8 : 12; // belfry: 8 taller arches
    const colH = i === 7 ? 4.4 : 3.4;
    for (let k = 0; k < nCol; k++) {
      const a = (k / nCol) * Math.PI * 2;
      const col = new THREE.CylinderGeometry(0.22, 0.22, colH, 10);
      col.translate(Math.cos(a) * (r + 0.35), 0.6 + colH / 2, Math.sin(a) * (r + 0.35));
      parts.push(col);
    }
    const slab = new THREE.CylinderGeometry(r + 0.55, r + 0.55, 0.5, 28);
    slab.translate(0, FLOOR_H - 0.25, 0);
    parts.push(slab);
    const mesh = new THREE.Mesh(mergeGeometries(parts)!, marble);
    mesh.castShadow = true; mesh.receiveShadow = true;
    fg.add(mesh);
    if (i === 0) {
      // arched doorway on the front (+z) face
      const door = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.6), dark);
      door.position.set(0, 1.3, r + 0.06);
      fg.add(door);
    }
    if (i === 7) {
      // three bells in the belfry
      const bells: THREE.BufferGeometry[] = [];
      for (let k = -1; k <= 1; k++) {
        const bell = new THREE.SphereGeometry(0.5, 12, 8);
        bell.scale(1, 1.25, 1);
        bell.translate(k * 1.6, FLOOR_H - 1.2, 0);
        bells.push(bell);
      }
      const bm = new THREE.Mesh(mergeGeometries(bells)!, dark);
      fg.add(bm);
    }
    floors.push(fg);
    parent = fg;
  }
  return { group, floors };
}

/** cypress ring around the piazza (x, z, height) — every trunk >= 5 m from every
 *  camera path (verified by ~/workspace/cartoon-shorts-10/pisa/check-clearance.py) */
export const TREE_SPOTS: [number, number, number][] = [
  [-19, 14, 11], [19, 14, 10], [-26, 2, 12], [26, 2, 11],
  [-18, -28, 12], [18, -28, 11], [0, -32, 12], [-30, -20, 10],
  [34, -26, 10], [-14, 20, 9], [14, 20, 10], [34, 8, 9],
];

/** terracotta houses ringing the piazza: [x, z, yaw, w, h, style] */
export const HOUSE_SPOTS: [number, number, number, number, number, number][] = [
  [-40, 20, Math.PI / 2, 9, 8, 1], [-20, 20, Math.PI, 8, 7, 0], [20, 20, Math.PI, 9, 8, 5],
  [32, 14, -Math.PI / 2, 8, 7, 2], [-36, -6, Math.PI / 2, 9, 9, 4], [38, -10, -Math.PI / 2, 8, 8, 6],
];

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
  private towerFloors: THREE.Group[] = [];
  private cutFloors: THREE.Group[] = [];
  private cutaway: THREE.Group;
  private soilWedge: THREE.Mesh;
  private soilPipe: THREE.Mesh;
  private mattress: THREE.Group;
  private stonePile: THREE.Group;
  private risingBlock: THREE.Mesh;
  private leadWeights: THREE.Group;
  private balls: THREE.Mesh[] = [];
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

    // ---- static world: grass ground, piazza cobbles, cathedral, baptistery, houses ----
    const b = new Batch();
    M.ground = lam("pisaGround", () => ({ color: "#5da244" }));
    M.cobble = lam("pisaCobble", () => ({ color: "#b8a888" })); // warm stone paving, not grey
    M.marble = lam("pisaMarble", () => ({ color: "#f2ede2" })); // the tower's white marble
    M.marbleDark = lam("pisaMarbleDark", () => ({ color: "#d8cbb2" }));
    M.terra = lam("pisaTerra", () => ({ color: "#c9775a" })); // terracotta roofs
    M.dark = lam("pisaDark", () => ({ color: "#2a2a30" }));
    M.clay = lam("pisaClay", () => ({ color: "#8a6a4a" }));
    M.sand = lam("pisaSand", () => ({ color: "#c8a06a" }));
    M.wetClay = lam("pisaWetClay", () => ({ color: "#5a4632" }));
    M.soilDark = lam("pisaSoilDark", () => ({ color: "#a08050" }));
    M.iron = lam("pisaIron", () => ({ color: "#3a3a40" }));
    M.lead = lam("pisaLead", () => ({ color: "#6a6a70" }));
    M.stone = lam("pisaStone", () => ({ color: "#cfc8b8" }));
    M.mattressBlue = lam("pisaMattress", () => ({ color: "#7a9ac8" }));
    M.mattressDark = lam("pisaMattressD", () => ({ color: "#5a7aa8" }));
    M.wood = lam("pisaWood", () => ({ color: "#a8724a" }));
    b.add(quadUp(-90, 90, -90, 110, 40, 60), M.ground); // grass ground y=0
    b.add(quadUp(-16, 16, -24, 6, 8, 7, 0.05), M.cobble); // the piazza paving, raised 0.05
    // ---- the cathedral (left of the tower): nave + pediment + dome + arched windows + columns ----
    {
      const cx = CATHEDRAL[0], cz = CATHEDRAL[2];
      b.add(boxAt(20, 13, 28, cx, 6.5, cz), M.marble); // nave
      b.add(tri(V(cx - 10, 13, cz + 14), V(cx + 10, 13, cz + 14), V(cx, 17.5, cz + 14)), M.marbleDark); // pediment
      const dome = new THREE.SphereGeometry(5, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2);
      dome.translate(cx, 13, cz - 2);
      b.add(dome, M.terra); // dome
      b.add(boxAt(21, 0.6, 29, cx, 13.2, cz), M.terra); // roof slab
      for (let i = -1; i <= 1; i++) { // arched windows on the front (+z) face
        b.add(quad(V(cx + i * 6 - 1.2, 4, cz + 14.06), V(cx + i * 6 + 1.2, 4, cz + 14.06), V(cx + i * 6 + 1.2, 9, cz + 14.06), V(cx + i * 6 - 1.2, 9, cz + 14.06)), M.dark);
      }
      for (let i = -2; i <= 2; i++) { // front colonnade
        const col = new THREE.CylinderGeometry(0.45, 0.5, 11, 12);
        col.translate(cx + i * 4, 5.5, cz + 14.8);
        b.add(col, M.marbleDark);
      }
      b.add(boxAt(20.5, 0.8, 2, cx, 11.4, cz + 14.8), M.marbleDark); // colonnade beam
    }
    // ---- the baptistery (right-back of the tower): round drum + dome + columns ----
    {
      const bx = BAPTISTERY[0], bz = BAPTISTERY[2];
      const drum = new THREE.CylinderGeometry(6.5, 6.5, 9, 28);
      drum.translate(bx, 4.5, bz);
      b.add(drum, M.marble);
      const dome = new THREE.SphereGeometry(6.5, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2);
      dome.translate(bx, 9, bz);
      b.add(dome, M.marbleDark);
      const cap = new THREE.SphereGeometry(0.8, 12, 8);
      cap.translate(bx, 15.8, bz);
      b.add(cap, M.terra);
      for (let k = 0; k < 10; k++) { // columns around the drum
        const a = (k / 10) * Math.PI * 2;
        const col = new THREE.CylinderGeometry(0.35, 0.4, 7, 10);
        col.translate(bx + Math.cos(a) * 6.9, 3.5, bz + Math.sin(a) * 6.9);
        b.add(col, M.marbleDark);
      }
    }
    b.build(R);

    // ---- terracotta houses ringing the piazza (shared house builder) ----
    {
      const hb = new Batch();
      HOUSE_SPOTS.forEach(([x, z, yaw, w, h, si]) => house(hb, x, z, yaw, w, 8, h, si));
      hb.build(R);
    }

    // ================= THE LEANING TOWER (8 chained floors) =================
    {
      const dark = twoTone(new THREE.MeshLambertMaterial({ color: "#2a2a30" }), 0.15);
      const marble = twoTone(new THREE.MeshLambertMaterial({ color: "#f2ede2" }), 0.15);
      const built = buildTower(marble, dark);
      built.group.position.set(TOWER[0], TOWER[1], TOWER[2]);
      this.towerFloors = built.floors;
      R.add(built.group);
    }

    // ================= THE FOUNDATION CUTAWAY (S6a + S7b only) =================
    // Earth in cross-section as a RAISED display on the piazza (like the es puter
    // bucket on its table): the front face shows grass / clay / sand / wet clay,
    // the south (+x) side sunk 0.5 m (a step in the grass + clay), a mini tower
    // on the high side leaning toward the sunk side, a soil wedge on the front
    // face under the raised (-x) side that gets sucked away in S7b, and a suction
    // pipe (S7b only). Raised, not buried: the ground plane at y=0 would hide
    // anything below it (QA still 2 Des 2026 — the first cutaway was invisible).
    {
      this.cutaway = new THREE.Group();
      const g = new THREE.Group();
      const grassM = twoTone(new THREE.MeshLambertMaterial({ color: "#5da244" }), 0.15);
      const clayM = twoTone(new THREE.MeshLambertMaterial({ color: "#8a6a4a" }), 0.15);
      const sandM = twoTone(new THREE.MeshLambertMaterial({ color: "#c8a06a" }), 0.15);
      const wetM = twoTone(new THREE.MeshLambertMaterial({ color: "#5a4632" }), 0.15);
      const add = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number) => {
        const m = new THREE.Mesh(geo, mat);
        m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
        g.add(m);
        return m;
      };
      add(new THREE.BoxGeometry(6, 0.25, 1), grassM, -3, 2.375, -0.5); // grass, high side (-x), top 2.5
      add(new THREE.BoxGeometry(6, 0.25, 1), grassM, 3, 1.875, -0.5); // grass, sunk side (+x), top 2.0
      add(new THREE.BoxGeometry(6, 0.85, 1), clayM, -3, 1.825, -0.5); // clay, high side (1.4..2.25)
      add(new THREE.BoxGeometry(6, 0.6, 1), clayM, 3, 1.7, -0.5); // clay, sunk side (1.4..2.0)
      add(new THREE.BoxGeometry(12, 0.7, 1), sandM, 0, 1.05, -0.5); // sand (0.7..1.4)
      add(new THREE.BoxGeometry(12, 0.7, 1), wetM, 0, 0.35, -0.5); // wet clay (0..0.7)
      // the soil wedge under the raised (-x) side, proud of the front face: it
      // shrinks toward the tower as soilU grows (S7b)
      const wedgeGeo = new THREE.BoxGeometry(6, 0.7, 0.3);
      this.soilWedge = new THREE.Mesh(wedgeGeo, twoTone(new THREE.MeshLambertMaterial({ color: "#a08050" }), 0.15));
      this.soilWedge.position.set(-3, 1.05, 0.15); this.soilWedge.castShadow = true;
      g.add(this.soilWedge);
      // the suction pipe (S7b only): angled down into the top of the wedge
      const pipeGeo = beamBetween(V(-4.5, 4.5, 0.6), V(-2.5, 1.4, 0.15), 0.22);
      this.soilPipe = new THREE.Mesh(pipeGeo, twoTone(new THREE.MeshLambertMaterial({ color: "#3a3a40" }), 0.15));
      this.soilPipe.castShadow = true;
      g.add(this.soilPipe);
      // the mini tower on the high side of the display (scale 0.18, ~7.6 m tall),
      // leaning toward the sunk (+x) side
      const dark = twoTone(new THREE.MeshLambertMaterial({ color: "#2a2a30" }), 0.15);
      const marble = twoTone(new THREE.MeshLambertMaterial({ color: "#f2ede2" }), 0.15);
      const mini = buildTower(marble, dark);
      mini.group.scale.setScalar(0.18);
      mini.group.position.set(-1.5, 2.5, -0.5);
      this.cutFloors = mini.floors;
      g.add(mini.group);
      this.cutaway.add(g);
      this.cutaway.position.set(CUT[0], CUT[1], CUT[2]);
      this.cutaway.visible = false;
      R.add(this.cutaway);
    }

    // ================= THE MATTRESS ANALOGY (S6b only) =================
    // A small block tower on a soft mattress, one side squashed, tipping toward +x.
    {
      this.mattress = new THREE.Group();
      const blue = twoTone(new THREE.MeshLambertMaterial({ color: "#7a9ac8" }), 0.15);
      const blueD = twoTone(new THREE.MeshLambertMaterial({ color: "#5a7aa8" }), 0.15);
      const left = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.5, 1.4), blue);
      left.position.set(-0.55, 0.25, 0); left.castShadow = true;
      this.mattress.add(left);
      const right = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.28, 1.4), blueD); // squashed side
      right.position.set(0.55, 0.14, 0); right.castShadow = true;
      this.mattress.add(right);
      // the block tower, tipping toward +x (the squashed side)
      const blocks = new THREE.Group();
      const cols = ["#c9775a", "#f2ede2", "#c9775a", "#f2ede2", "#c9775a", "#f2ede2"];
      for (let i = 0; i < 6; i++) {
        const cube = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.42),
          twoTone(new THREE.MeshLambertMaterial({ color: cols[i] }), 0.15));
        cube.position.set(i * 0.07, 0.21 + i * 0.42, 0); cube.castShadow = true;
        blocks.add(cube);
      }
      blocks.position.set(0.3, 0.5, 0);
      blocks.rotation.z = -0.16; // tipping toward +x
      this.mattress.add(blocks);
      this.mattress.position.set(MATTRESS[0], MATTRESS[1], MATTRESS[2]);
      this.mattress.visible = false;
      R.add(this.mattress);
    }

    // ================= THE STONE PILE (medieval era, S1-S5) =================
    // Blocks piled by the tower + one block that rises onto the pile at "making" (697f)
    {
      this.stonePile = new THREE.Group();
      const stoneM = twoTone(new THREE.MeshLambertMaterial({ color: "#cfc8b8" }), 0.15);
      const spots: [number, number, number][] = [
        [-0.8, 0.25, 0], [0, 0.25, 0], [0.8, 0.25, 0],
        [-0.4, 0.75, 0], [0.4, 0.75, 0],
        [0, 1.25, 0],
      ];
      for (const [x, y, z] of spots) {
        const block = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.5, 0.5), stoneM);
        block.position.set(x, y, z); block.castShadow = true; block.receiveShadow = true;
        this.stonePile.add(block);
      }
      this.stonePile.position.set(-4, 0, 0.5); // south of the plinth (z=-3 was inside its radius)
      R.add(this.stonePile);
      this.risingBlock = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.5, 0.5), stoneM);
      this.risingBlock.position.set(-5.6, 0.25, -3);
      this.risingBlock.castShadow = true;
      R.add(this.risingBlock);
    }

    // ================= THE LEAD WEIGHTS (1990, S7a only) =================
    // Grey lead blocks stacked on the high (-x) side of the tower base
    {
      this.leadWeights = new THREE.Group();
      const leadM = twoTone(new THREE.MeshLambertMaterial({ color: "#6a6a70" }), 0.15);
      const spots: [number, number, number][] = [
        [-0.5, 0.25, 0], [0.5, 0.25, 0],
        [-0.4, 0.75, 0], [0.4, 0.75, 0],
        [0, 1.25, 0],
      ];
      for (const [x, y, z] of spots) {
        const w = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.5, 0.7), leadM);
        w.position.set(x, y, z); w.castShadow = true;
        this.leadWeights.add(w);
      }
      this.leadWeights.position.set(-6.5, 0, -8);
      this.leadWeights.visible = false;
      R.add(this.leadWeights);
    }

    // ================= GALILEO'S TWO BALLS (S8b/S8c only) =================
    // One iron (dark, heavy), one wood (light) — they fall together and land side by side
    {
      const ironM = twoTone(new THREE.MeshLambertMaterial({ color: "#3a3a40" }), 0.15);
      const woodM = twoTone(new THREE.MeshLambertMaterial({ color: "#a8724a" }), 0.15);
      const b1 = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 10), ironM);
      const b2 = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 10), woodM);
      b1.castShadow = b2.castShadow = true;
      this.balls = [b1, b2];
      for (const b of this.balls) { b.visible = false; R.add(b); }
    }

    // ---- grass: REAL GRASS — thin blades standing from the ground, never cones/pyramids ----
    {
      const pos: number[] = [], col: number[] = [];
      let seed = 7;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const inBuilding = (x: number, z: number) =>
        (x > -16 && x < 16 && z > -24 && z < 6) || // the piazza paving
        (Math.hypot(x - TOWER[0], z - TOWER[2]) < 7) || // the tower base
        (x > -34 && x < -14 && z > -30 && z < -2) || // the cathedral
        (Math.hypot(x - BAPTISTERY[0], z - BAPTISTERY[2]) < 8) || // the baptistery
        (x > -6 && x < 6 && z > 19 && z < 21) || // the cutaway set piece
        (x > 4 && x < 8 && z > -4 && z < 0) || // the mattress prop
        (x > -46 && x < -34 && z > 14 && z < 26) || // house 1
        (x > -26 && x < -14 && z > 14 && z < 26) || // house 2
        (x > 14 && x < 26 && z > 14 && z < 26) || // house 3
        (x > 26 && x < 38 && z > 8 && z < 20) || // house 4
        (x > -42 && x < -30 && z > -12 && z < 0) || // house 5
        (x > 32 && x < 44 && z > -16 && z < -4); // house 6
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

    // ---- trees: MANY cypress, round sphere canopies — the piazza ring + far tree line ----
    // Camera safety (Video 17 lesson): every trunk is >= 5 m from every camera path.
    {
      const trunks: THREE.BufferGeometry[] = [], leaves: THREE.BufferGeometry[] = [];
      let seed = 17;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      TREE_SPOTS.forEach(([x, z, h], i) => addTree(trunks, leaves, x, z, h, i * 2.3 + 4));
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

    // ---- rocks: grey flattened boulders around the piazza ring, raised 0.06 ----
    {
      const parts: THREE.BufferGeometry[] = [];
      let seed = 41;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      // keep rocks >= 6 m from every camera position (a rock 2 m from a lens reads
      // as a grey blob filling the frame — QA still 2 Des 2026, cutaway stills)
      const CAMS_XZ: [number, number][] = [[-10, 30], [-8, 3], [-20, 48], [-8, 2], [-10, 30], [6, 6],
        [-22, 46], [-5, 2], [-18, 42], [8, 4], [0, 48], [4, 4], [-10, 4], [0, 36], [10, 2]];
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2 + rnd() * 0.3, d = 17 + rnd() * 10;
        const x = TOWER[0] + Math.cos(a) * d, z = TOWER[2] + Math.sin(a) * d;
        if (x > -6 && x < 6 && z > 19 && z < 21) continue; // keep the cutaway clear
        if (CAMS_XZ.some(([cx, cz]) => Math.hypot(x - cx, z - cz) < 6)) continue; // keep lenses clear
        const s = new THREE.SphereGeometry(0.35 + rnd() * 0.4, 10, 8);
        s.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.06, z), new THREE.Quaternion(), new THREE.Vector3(1, 0.55, 1)));
        parts.push(s);
      }
      const rockMat = twoTone(new THREE.MeshLambertMaterial({ color: "#9a9a96" }), 0.15);
      const rocks = new THREE.Mesh(mergeGeometries(parts)!, rockMat);
      rocks.castShadow = rocks.receiveShadow = true;
      R.add(rocks);
    }

    // ---- flowers along the piazza edges ----
    {
      const parts: [THREE.BufferGeometry[], string][] = [[[], "#c8352c"], [[], "#e8c33a"], [[], "#7b5ac9"]];
      let seed = 91;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let i = 0; i < 24; i++) {
        const inGarden = rnd() < 0.5;
        const x = inGarden ? -14 + rnd() * 10 : 8 + rnd() * 8;
        const z = inGarden ? 8 + rnd() * 2 : 8 + rnd() * 2;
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
    // ---- the tower: lean grows, floors rise one by one in S3, banana curve ----
    // Per-floor lean steps sum to the total lean (weights 0.7 -> 1.3 with height),
    // so the upper floors tilt more — the tower curves like a banana.
    const leanRad = THREE.MathUtils.degToRad(leanAt(f));
    for (let i = 0; i < 8; i++) {
      this.towerFloors[i].rotation.z = -leanRad * (0.7 + 0.6 * (i / 7)) / 8;
      this.towerFloors[i].scale.y = Math.max(0.001, floorGrow(i, f));
    }
    // ---- the foundation cutaway swaps in for S6a + S7b only ----
    const inCutaway = id === 6 || (id === 7 && f >= 1900);
    this.cutaway.visible = inCutaway;
    if (inCutaway) {
      const cutRad = THREE.MathUtils.degToRad(cutLeanAt(f));
      for (let i = 0; i < 8; i++) {
        this.cutFloors[i].rotation.z = -cutRad * (0.7 + 0.6 * (i / 7)) / 8;
        this.cutFloors[i].scale.y = 1;
      }
      // the soil wedge under the raised side shrinks as it is sucked away (S7b)
      const su2 = soilU(f);
      const sw = 1 - 0.85 * su2;
      this.soilWedge.scale.x = Math.max(0.05, sw);
      this.soilWedge.position.x = -3 * sw;
      this.soilPipe.visible = id === 7 && f >= 1900;
    }
    // ---- the mattress analogy shows in S6b only ----
    this.mattress.visible = id === 6 && f >= 1450;
    // ---- the stone pile (medieval era) + the block rising onto it at "making" ----
    const medieval = id <= 5;
    this.stonePile.visible = medieval;
    this.risingBlock.visible = medieval;
    if (medieval) {
      const u = stackU(f);
      this.risingBlock.position.set(-5.6 + 1.6 * u, 0.25 + 1.0 * u, 0.5);
    }
    // ---- the lead weights show in S7a only (1990, on the high side) ----
    this.leadWeights.visible = id === 7 && f < 1900;
    // ---- Galileo's two balls: held at the balcony, dropped together at 2278f,
    //      falling with a gravity ease, landing side by side on the piazza ----
    const inBalls = f >= 2239 && f < 2360;
    this.balls.forEach((b, k) => {
      b.visible = inBalls;
      if (!inBalls) return;
      const u = ballU(f), fall = ballFall(f);
      const hx = [1.0, 2.0][k], hz = -3.3, lx = BALL_LAND[k][0], lz = BALL_LAND[k][2];
      b.position.set(hx + (lx - hx) * u, 38 - 37.08 * fall, hz + (lz - hz) * u); // land on the plinth (y=0.92)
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
    void tau; void smooth; void clamp01; void D0; void TOWER; void CATHEDRAL; void BAPTISTERY; void CUT;
    void MATTRESS; void BALCONY; void carryAt;
    return focus;
  }
}
