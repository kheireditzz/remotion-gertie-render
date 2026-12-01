// Winchester Mystery House — EASY-RENDER version (WinchesterEasy, 720x1280, 30 fps, 2853 frames).
// A rambling Victorian mansion in San Jose (1886-1922): main block + two wings + a 4-floor
// tower base whose top 3 floors TOPPLE in the 1906 earthquake, and the oddities as set pieces
// in the front yard — the staircase that climbs into a ceiling (13 steps), the second-floor
// door that opens onto a drop, the door that opens onto a solid wall, the window in the
// floor, the corridor that doubles back, the inches-wide balcony, a 13-pane window. Scaffolding
// + lumber + nail board where the carpenters hammer day and night, the sealed door, the money
// chest and the rifle on the porch, the museum sign by the front gate. MANY trees, grass tufts,
// rocks, flowers, clouds, circling birds. No DOF, no bloom, MSAA 0, shadow map 1024.
// Anti-flicker: grass / rocks / paths sit 0.05-0.1 m above the ground plane, never coplanar;
// the doors swing open over 25 f, the tower topples over 55 f, rubble and the dropped hammer
// scale in over 14-30 f (no pop-in anywhere).
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Batch, V, lam, house, quad, boxGeo } from "./build";
import { ctex } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, D0, SHOTS, HOUSE, PORCH, WING_W, WING_E, TOWER, TOWER_TOP_Y, STAIR_ODD, DOOR_DROP,
  DOOR_WALL, WINDOW_FLOOR, CORRIDOR, SCAFFOLD, NAIL_PANEL, LUMBER, SEAL_DOOR, MUSEUM_SIGN,
  camAt, V3, smooth, clamp01, ShotDef, dropDoorU, wallDoorU, quakeU, rubbleU, dropHammerU,
  DROP_HAMMER_POS, walkAwayAt, plankCarrierAt, PUT } from "./story";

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
  private tower: THREE.Group;
  private dropDoor: THREE.Group;
  private wallDoor: THREE.Group;
  private dropHammer: THREE.Group;
  private carryHammer: THREE.Group;
  private plank: THREE.Mesh;
  private rubble: THREE.Mesh[] = [];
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

    // ---- static world: ground, paths, porch, fences, scaffolding, oddities, props ----
    const b = new Batch();
    M.ground = lam("wnGround", () => ({ color: "#5da244" }));
    M.dirt = lam("wnDirt", () => ({ color: "#a8845c" }));
    M.wood = lam("wnWood", () => ({ color: "#8a6a4a" }));
    M.woodDark = lam("wnWoodDark", () => ({ color: "#6e4b33" }));
    M.iron = lam("wnIron", () => ({ color: "#3a3a40" }));
    M.cream = lam("wnCream", () => ({ color: "#ecdab2" }));
    M.brick = lam("wnBrick", () => ({ color: "#c47a5c" }));
    M.ochre = lam("wnOchre", () => ({ color: "#d8a95f" }));
    M.sand = lam("wnSand", () => ({ color: "#e2c49a" }));
    M.glass = lam("wnGlass", () => ({ color: "#b8d0ec" }));
    M.glassDark = lam("wnGlassDark", () => ({ color: "#2f3a4a" }));
    M.white = lam("wnWhite", () => ({ color: "#efe8d8" }));
    M.gold = lam("wnGold", () => ({ color: "#e8c33a" }));
    M.roof = lam("wnRoof", () => ({ color: "#b8644f" }));
    b.add(quadUp(-90, 90, -90, 110, 40, 60), M.ground); // grass ground y=0
    b.add(quadUp(-1.6, 1.6, -11, 32, 1, 12, 0.05), M.dirt); // dirt path porch -> gate, raised 0.05 (anti z-fight)
    b.add(quadUp(-9, 9, -14, 0, 5, 4, 0.05), M.dirt); // dirt yard in front of the house, raised 0.05
    // ---- porch: deck, steps, posts, slanted roof (in front of the mansion, z -12.3..-10.8) ----
    b.add(boxGeo(V(-4.5, 0, -12.3), V(4.5, 0.18, -10.8), 2), M.wood); // deck, top y 0.18
    b.add(boxGeo(V(-1.1, 0, -10.8), V(1.1, 0.09, -10.3), 2), M.woodDark); // step
    b.add(boxGeo(V(-1.1, 0, -10.3), V(1.1, 0.05, -9.9), 2), M.woodDark); // step
    for (const [px, pz] of [[-4.2, -11.1], [4.2, -11.1], [-4.2, -12.1], [4.2, -12.1]] as const) {
      const post = new THREE.CylinderGeometry(0.09, 0.11, 2.9, 8);
      post.applyMatrix4(new THREE.Matrix4().makeTranslation(px, 0.18 + 1.45, pz));
      b.add(post, M.woodDark);
    }
    b.add(boxAt(10, 0.12, 2.4, 0, 3.1, -11.7, -0.12, 0, 0), M.wood); // porch roof slab, slightly slanted
    // ---- money chest on the porch (open, gold coins spilling) + the Winchester rifle on its stand ----
    b.add(boxAt(0.7, 0.45, 0.45, 2.2, 0.405, -11), M.woodDark); // chest
    b.add(boxAt(0.7, 0.08, 0.45, 2.2, 0.78, -11.3, -0.9, 0, 0), M.wood); // open lid, tilted back
    for (let i = 0; i < 6; i++) {
      const coin = new THREE.CylinderGeometry(0.09, 0.09, 0.04, 10);
      coin.applyMatrix4(new THREE.Matrix4().makeTranslation(2.0 + (i % 3) * 0.2, 0.65 + (i % 2) * 0.03, -11.1 + Math.floor(i / 3) * 0.2));
      b.add(coin, M.gold);
    }
    for (let i = 0; i < 3; i++) {
      const coin = new THREE.CylinderGeometry(0.09, 0.09, 0.04, 10);
      coin.applyMatrix4(new THREE.Matrix4().makeTranslation(1.7 + i * 0.22, 0.2, -10.6));
      b.add(coin, M.gold);
    }
    const barrel = new THREE.CylinderGeometry(0.03, 0.03, 1.15, 8);
    barrel.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(4.0, 0.95, -11.15),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(0.25, 0, 0.12)), new THREE.Vector3(1, 1, 1)));
    b.add(barrel, M.iron);
    b.add(boxAt(0.09, 0.55, 0.16, 4.0, 0.45, -11.2, 0.25, 0, 0.1), M.woodDark); // rifle stock
    // ---- split-rail fences: front fence at z=30 with a gate gap (x -2..2), sides + back ----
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
    fenceRun(-20, 30, -2, 30); fenceRun(2, 30, 20, 30); // front fence with a gate gap
    fenceRun(-20, -26, -20, 30); fenceRun(20, -26, 20, 30); // sides
    fenceRun(-20, -26, 20, -26); // back fence
    // ---- scaffolding by the tower (poles, two platforms, ladder) ----
    for (const [px, pz] of [[8.5, -10.5], [11.5, -10.5], [8.5, -7.5], [11.5, -7.5]] as const) {
      const pole = new THREE.CylinderGeometry(0.07, 0.07, 5, 8);
      pole.applyMatrix4(new THREE.Matrix4().makeTranslation(px, 2.5, pz));
      b.add(pole, M.woodDark);
    }
    b.add(boxAt(3.4, 0.1, 0.8, 10, 2.2, -10.5), M.wood); // platform
    b.add(boxAt(3.4, 0.1, 0.8, 10, 2.2, -7.5), M.wood); // platform
    b.add(beamBetween(V(8.5, 0.2, -10.5), V(11.5, 2.2, -10.5), 0.05), M.woodDark); // cross brace
    b.add(beamBetween(V(11.5, 0.2, -7.5), V(8.5, 2.2, -7.5), 0.05), M.woodDark); // cross brace
    b.add(beamBetween(V(12.2, 0, -9.5), V(12.2, 3.4, -8.2), 0.05), M.woodDark); // ladder rail
    b.add(beamBetween(V(12.6, 0, -9.5), V(12.6, 3.4, -8.2), 0.05), M.woodDark); // ladder rail
    for (let i = 0; i < 4; i++) {
      const y = 0.7 + i * 0.8, t = (y / 3.4);
      b.add(beamBetween(V(12.2, y, -9.5 + t * 1.3), V(12.6, y, -9.5 + t * 1.3), 0.04), M.woodDark); // rungs
    }
    // ---- the nail board (work board leaning on the scaffold, nails half-hammered) ----
    // The board hangs between the hammering carpenters and the camera, so the hammer lands
    // on the board — the nailing is SHOWN. Nails stick out toward +z at slight angles.
    b.add(boxAt(1.6, 2.0, 0.1, NAIL_PANEL[0], NAIL_PANEL[1], NAIL_PANEL[2]), M.wood);
    for (const [nx, ny, rx, rz] of [[9.5, 1.0, 1.35, 0.15], [10.5, 1.2, 1.25, -0.2], [9.6, 1.7, 1.4, 0.1], [10.4, 0.8, 1.3, -0.12]] as const) {
      const nail = new THREE.CylinderGeometry(0.02, 0.02, 0.16, 6);
      nail.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(nx, ny, -6.12),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, 0, rz)), new THREE.Vector3(1, 1, 1)));
      b.add(nail, M.iron);
    }
    // ---- lumber pile ----
    for (let i = 0; i < 5; i++) b.add(boxAt(2.2, 0.12, 0.4, LUMBER[0] + (i % 2) * 0.15, 0.1 + i * 0.13, LUMBER[2]), M.wood);
    // ---- the sealed door (west wing front): frame + door + two crossed planks ----
    b.add(boxAt(0.14, 2.5, 0.14, -16.7, 1.25, -14.8), M.woodDark);
    b.add(boxAt(0.14, 2.5, 0.14, -15.3, 1.25, -14.8), M.woodDark);
    b.add(boxAt(1.54, 0.14, 0.14, -16, 2.5, -14.8), M.woodDark);
    b.add(boxAt(1.3, 2.4, 0.08, -16, 1.2, -14.85), M.woodDark); // door panel
    b.add(boxAt(1.9, 0.18, 0.06, -16, 1.5, -14.72, 0, 0, 0.6), M.wood); // crossed plank
    b.add(boxAt(1.9, 0.18, 0.06, -16, 1.1, -14.72, 0, 0, -0.6), M.wood); // crossed plank
    // ---- museum sign by the front gate ("MUSEUM", painted canvas) ----
    const signTex = ctex("winMuseumSign", 512, 128, (g) => {
      g.fillStyle = "#6e4b33"; g.fillRect(0, 0, 512, 128);
      g.strokeStyle = "#efe3c8"; g.lineWidth = 6; g.strokeRect(10, 10, 492, 108);
      g.fillStyle = "#efe3c8"; g.font = "bold 64px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle";
      g.fillText("MUSEUM", 256, 68);
    });
    b.add(boxAt(0.14, 2.6, 0.14, 0.8, 1.3, 29), M.woodDark);
    b.add(boxAt(0.14, 2.6, 0.14, 3.2, 1.3, 29), M.woodDark);
    b.add(quad(V(0.8, 1.9, 29.1), V(3.2, 1.9, 29.1), V(3.2, 2.6, 29.1), V(0.8, 2.6, 29.1)),
      lam("winMuseumSign", () => ({ map: signTex })));
    // ================= THE ODDITIES =================
    // ---- the staircase that climbs into a ceiling: 13 steps up (+x), a ceiling slab above
    // the top step, two posts holding the slab, and a painted "13" on the slab's front face ----
    for (let i = 0; i < 13; i++) {
      b.add(boxAt(0.46, 0.35, 1.6, STAIR_ODD[0] - 3 + 0.23 + i * 0.46, 0.175 + i * 0.35, STAIR_ODD[2]), M.wood);
    }
    b.add(boxAt(3.2, 0.25, 3.2, -9.6, 4.85, -4), M.cream); // the ceiling the stairs climb into
    b.add(boxAt(0.12, 4.7, 0.12, -11, 2.35, -5.3), M.woodDark); // post holding the ceiling
    b.add(boxAt(0.12, 4.7, 0.12, -8.2, 2.35, -5.3), M.woodDark); // post holding the ceiling
    const thirteenTex = ctex("thirteen13", 128, 128, (g) => {
      g.fillStyle = "#ecdab2"; g.fillRect(0, 0, 128, 128);
      g.strokeStyle = "#2a2018"; g.lineWidth = 6; g.strokeRect(6, 6, 116, 116);
      g.fillStyle = "#2a2018"; g.font = "bold 64px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle";
      g.fillText("13", 64, 68);
    });
    b.add(quad(V(-10.1, 4.5, -2.39), V(-9.1, 4.5, -2.39), V(-9.1, 5.2, -2.39), V(-10.1, 5.2, -2.39)),
      lam("thirteen13", () => ({ map: thirteenTex })));
    // ---- the second-floor door that opens onto a drop: a wall segment with a doorway at
    // y 3.6-5.6 and NOTHING below it but the garden (the door itself is a separate group
    // that swings open at "opens"). Wall: piers + below-door panel + lintel + cap. ----
    b.add(boxAt(1.8, 7, 0.4, 9.4, 3.5, -6), M.cream); // left pier
    b.add(boxAt(1.8, 7, 0.4, 12.6, 3.5, -6), M.cream); // right pier
    b.add(boxAt(1.4, 3.6, 0.4, 11, 1.8, -6), M.cream); // wall below the door (the drop is OUTSIDE)
    b.add(boxAt(1.4, 1.4, 0.4, 11, 6.3, -6), M.cream); // lintel above the door
    b.add(boxAt(5.4, 0.3, 0.5, 11, 7.1, -6), M.woodDark); // cap
    b.add(boxAt(0.12, 2.1, 0.1, 10.28, 4.6, -5.76), M.white); // door frame trim
    b.add(boxAt(0.12, 2.1, 0.1, 11.72, 4.6, -5.76), M.white); // door frame trim
    b.add(boxAt(1.56, 0.12, 0.1, 11, 5.66, -5.76), M.white); // door frame trim
    // ---- the door that opens onto a solid wall: piers + lintel, a brick panel behind the
    // doorway (the door itself is a separate group that swings open at "doors") ----
    b.add(boxAt(1.3, 3.2, 0.35, -21.35, 1.6, -2), M.brick); // left pier
    b.add(boxAt(1.3, 3.2, 0.35, -18.65, 1.6, -2), M.brick); // right pier
    b.add(boxAt(4, 1.0, 0.35, -20, 2.7, -2), M.brick); // lintel
    b.add(boxAt(1.5, 2.3, 0.15, -20, 1.15, -2.3), M.brick); // the solid wall behind the door
    b.add(boxAt(0.12, 2.3, 0.1, -20.76, 1.15, -1.78), M.white); // door frame trim
    b.add(boxAt(0.12, 2.3, 0.1, -19.24, 1.15, -1.78), M.white); // door frame trim
    // ---- the window in the floor: a frame lying flat with exactly 13 glass panes ----
    b.add(boxAt(2.4, 0.1, 0.14, 4, 0.07, 9.32), M.woodDark);
    b.add(boxAt(2.4, 0.1, 0.14, 4, 0.07, 10.68), M.woodDark);
    b.add(boxAt(0.14, 0.1, 1.5, 2.87, 0.07, 10), M.woodDark);
    b.add(boxAt(0.14, 0.1, 1.5, 5.13, 0.07, 10), M.woodDark);
    {
      let n = 0;
      for (let row = 0; row < 3; row++) for (let col = 0; col < 5; col++) {
        if ((col === 4 && row === 2) || (col === 0 && row === 0)) continue; // exactly 13 panes
        b.add(boxAt(0.42, 0.03, 0.36, 3.1 + col * 0.44, 0.07, 9.62 + row * 0.38), M.glass);
        n++;
      }
      void n;
    }
    // ---- the corridor that doubles back: a U of walls with an inner divider ----
    b.add(boxAt(0.25, 2.2, 6, -6, 1.1, 17), M.cream);
    b.add(boxAt(0.25, 2.2, 6, -2, 1.1, 17), M.cream);
    b.add(boxAt(4.25, 2.2, 0.25, -4, 1.1, 20), M.cream);
    b.add(boxAt(0.25, 2.2, 3.5, -4, 1.1, 18.25), M.cream);
    // ---- the balcony only inches wide, on the mansion facade ----
    b.add(boxAt(3, 0.15, 0.4, 0, 3.4, -11.75), M.iron); // slab, 0.4 m deep
    b.add(boxAt(3, 0.08, 0.08, 0, 4.3, -11.6), M.iron); // top rail
    for (const bx of [-1.4, -0.7, 0, 0.7, 1.4]) b.add(boxAt(0.06, 0.9, 0.06, bx, 3.85, -11.6), M.iron); // bars
    b.add(boxAt(0.12, 0.5, 0.3, -1.2, 3.1, -11.9), M.iron); // bracket
    b.add(boxAt(0.12, 0.5, 0.3, 1.2, 3.1, -11.9), M.iron); // bracket
    // ---- the 13-pane window standing in the yard: frame + exactly 13 panes ----
    b.add(boxAt(0.12, 2.6, 0.12, 2, 1.3, -4), M.woodDark);
    b.add(boxAt(0.12, 2.6, 0.12, 4, 1.3, -4), M.woodDark);
    b.add(boxAt(2.12, 0.12, 0.12, 3, 2.54, -4), M.woodDark);
    b.add(boxAt(2.12, 0.12, 0.12, 3, 0.06, -4), M.woodDark);
    {
      let n = 0;
      for (let row = 0; row < 3; row++) for (let col = 0; col < 5; col++) {
        if ((col === 4 && row === 2) || (col === 0 && row === 0)) continue; // exactly 13 panes
        b.add(boxAt(0.34, 0.7, 0.04, 2.25 + col * 0.38, 0.55 + row * 0.8, -4), M.glass);
        n++;
      }
      void n;
    }
    // ---- the tower base (4 floors, flat top — the toppling top 3 floors sit on it) ----
    b.add(boxAt(5, TOWER_TOP_Y, 5, TOWER[0], TOWER_TOP_Y / 2, TOWER[2]), M.ochre);
    b.add(boxAt(5.3, 0.3, 5.3, TOWER[0], TOWER_TOP_Y, TOWER[2]), M.white); // cornice
    for (const wy of [1.4, 4.2, 7.0, 9.8]) for (const wx of [-1.2, 1.2]) {
      b.add(boxAt(0.7, 1.0, 0.1, TOWER[0] + wx, wy, TOWER[2] + 2.52), M.glassDark); // windows
      b.add(boxAt(0.9, 0.1, 0.12, TOWER[0] + wx, wy - 0.55, TOWER[2] + 2.52), M.white); // sills
    }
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
        (x > -22 && x < 22 && z > -26 && z < -10) || // the mansion (main + wings + tower)
        (Math.abs(x) < 2.2 && z > -12 && z < 32) || // the dirt path
        (x > -9 && x < 9 && z > -14 && z < 0) || // the dirt yard
        (x > -17 && x < -8 && z > -6 && z < -2) || // the stairs-to-ceiling
        (x > 8 && x < 14 && z > -7.5 && z < -4.5) || // the drop-door wall
        (x > -23 && x < -17 && z > -3.5 && z < -0.5) || // the wall-door
        (x > 2 && x < 6 && z > 8.5 && z < 11.5) || // the window in the floor
        (x > -7 && x < -1 && z > 13 && z < 21) || // the corridor
        (x > 7 && x < 13 && z > -11 && z < -6) || // the scaffolding
        (x > 0 && x < 4 && z > 28 && z < 30); // the museum sign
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

    // ---- trees: MANY around the grounds + one BIG oak + a far tree line ----
    {
      const trunks: THREE.BufferGeometry[] = [], leaves: THREE.BufferGeometry[] = [];
      addTree(trunks, leaves, -24, 2, 11, 3); // the big oak by the yard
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

    // ---- the mansion: main block + west wing + east wing (shared house builder) ----
    {
      const hb = new Batch();
      house(hb, HOUSE[0], HOUSE[2], 0, 16, 12, 8, 0); // main block, cream, front faces the yard
      house(hb, WING_W[0], WING_W[2], 0, 8, 10, 7, 3); // west wing, timber cream
      house(hb, WING_E[0], WING_E[2], 0, 8, 10, 7, 6); // east wing, warm sandstone
      hb.build(R);
    }

    // ---- rocks: grey flattened boulders around the grounds, raised 0.06 ----
    {
      const parts: THREE.BufferGeometry[] = [];
      let seed = 41;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let i = 0; i < 16; i++) {
        const x = -45 + rnd() * 90, z = -40 + rnd() * 110;
        if (Math.abs(x) < 18 && z > -2 && z < 42) continue; // keep the yard clear
        const s = new THREE.SphereGeometry(0.35 + rnd() * 0.4, 10, 8);
        s.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.06, z), new THREE.Quaternion(), new THREE.Vector3(1, 0.55, 1)));
        parts.push(s);
      }
      const rockMat = twoTone(new THREE.MeshLambertMaterial({ color: "#9a9a96" }), 0.15);
      const rocks = new THREE.Mesh(mergeGeometries(parts)!, rockMat);
      rocks.castShadow = rocks.receiveShadow = true;
      R.add(rocks);
    }

    // ---- flowers along the front fence and the porch (small coloured heads on the lawn) ----
    {
      const parts: [THREE.BufferGeometry[], string][] = [[[], "#c8352c"], [[], "#e8c33a"], [[], "#7b5ac9"]];
      let seed = 91;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let i = 0; i < 24; i++) {
        const alongFence = rnd() < 0.6;
        const x = alongFence ? -18 + rnd() * 36 : -4 + rnd() * 8;
        const z = alongFence ? 29.2 + rnd() * 0.6 : -9.5 + rnd() * 1;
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

    // ---- the tower top (3 floors + pyramid roof): its own group, topples backward in the quake ----
    {
      this.tower = new THREE.Group();
      const tb = new Batch();
      const t1 = lam("wnTower1", () => ({ color: "#d8a95f" }));
      const t2 = lam("wnTower2", () => ({ color: "#cc9a6c" }));
      const t3 = lam("wnTower3", () => ({ color: "#e2c49a" }));
      const tr = lam("wnTowerRoof", () => ({ color: "#b8644f" }));
      const tg = lam("wnTowerGlass", () => ({ color: "#2f3a4a" }));
      const tw = lam("wnTowerWhite", () => ({ color: "#efe8d8" }));
      tb.add(boxAt(5, 2.8, 5, 0, 1.4, 0), t1);
      tb.add(boxAt(5, 2.8, 5, 0, 4.2, 0), t2);
      tb.add(boxAt(5, 2.8, 5, 0, 7.0, 0), t3);
      const roof = new THREE.ConeGeometry(3.9, 2.2, 4);
      roof.rotateY(Math.PI / 4); roof.translate(0, 9.5, 0);
      tb.add(roof, tr);
      for (const wy of [1.4, 4.2, 7.0]) for (const wx of [-1.2, 1.2]) {
        tb.add(boxAt(0.7, 1.0, 0.1, wx, wy, 2.52), tg);
        tb.add(boxAt(0.9, 0.1, 0.12, wx, wy - 0.55, 2.52), tw);
      }
      tb.build(this.tower);
      this.tower.position.set(TOWER[0], TOWER_TOP_Y, TOWER[2]);
      R.add(this.tower);
    }

    // ---- the two swinging doors (own groups, hinges at their left edge) ----
    {
      const woodDark = lam("wnDoorWood", () => ({ color: "#6e4b33" }));
      const gold = lam("wnDoorGold", () => ({ color: "#e8c33a" }));
      this.dropDoor = new THREE.Group();
      const dp = new THREE.BoxGeometry(1.3, 1.95, 0.08);
      dp.translate(0.65, 0.975, 0);
      const dpm = new THREE.Mesh(dp, twoTone(new THREE.MeshLambertMaterial({ color: "#6e4b33" }), 0.15));
      dpm.castShadow = true;
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), gold);
      knob.position.set(1.15, 0.95, 0.08);
      this.dropDoor.add(dpm, knob);
      this.dropDoor.position.set(10.35, 3.6, -5.78);
      R.add(this.dropDoor);
      void woodDark;
      this.wallDoor = new THREE.Group();
      const wp = new THREE.BoxGeometry(1.4, 2.2, 0.08);
      wp.translate(0.7, 1.1, 0);
      const wpm = new THREE.Mesh(wp, twoTone(new THREE.MeshLambertMaterial({ color: "#6e4b33" }), 0.15));
      wpm.castShadow = true;
      const wknob = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), gold);
      wknob.position.set(1.25, 1.05, 0.08);
      this.wallDoor.add(wpm, wknob);
      this.wallDoor.position.set(-20.7, 0, -1.78);
      R.add(this.wallDoor);
    }

    // ---- the dropped hammer (scales in at "put"), the carried hammer, the carried plank, rubble ----
    const hammerGeo = () => {
      const g = new THREE.Group();
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.06, 0.06), lam("wnHammerWood", () => ({ color: "#8a6a4a" })));
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.09, 0.2), lam("wnHammerIron", () => ({ color: "#3a3a40" })));
      head.position.set(0.25, 0, 0);
      handle.castShadow = head.castShadow = true;
      g.add(handle, head);
      return g;
    };
    this.dropHammer = hammerGeo();
    this.dropHammer.position.set(DROP_HAMMER_POS[0], 0.09, DROP_HAMMER_POS[2]);
    this.dropHammer.rotation.y = 0.7;
    this.dropHammer.scale.setScalar(0.001);
    R.add(this.dropHammer);
    this.carryHammer = hammerGeo();
    this.carryHammer.rotation.z = 0.5;
    this.carryHammer.visible = false;
    R.add(this.carryHammer);
    this.plank = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.08, 0.35), lam("wnPlankWood", () => ({ color: "#8a6a4a" })));
    this.plank.castShadow = true;
    this.plank.visible = false;
    R.add(this.plank);
    {
      const roofMat = twoTone(new THREE.MeshLambertMaterial({ color: "#b8644f" }), 0.15);
      const chimMat = twoTone(new THREE.MeshLambertMaterial({ color: "#9a8778" }), 0.15);
      const r1 = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.7, 1.0), roofMat);
      r1.position.set(6, 0.35, -24); r1.rotation.y = 0.4;
      const r2 = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.5, 0.9), roofMat);
      r2.position.set(14, 0.25, -25); r2.rotation.y = 1.1;
      const r3 = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.0, 0.5), chimMat);
      r3.position.set(2, 0.3, -26); r3.rotation.set(0, 0.2, 1.4); // chimney lying on its side
      for (const r of [r1, r2, r3]) { r.castShadow = r.receiveShadow = true; r.scale.setScalar(0.001); this.rubble.push(r); R.add(r); }
    }

    // ---- small birds circling the grounds all day (dressing, far and small) ----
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
    // ---- the tower top topples backward in the 1906 quake (55 f, no pop) ----
    const qu = quakeU(f);
    this.tower.rotation.x = -qu * 1.25;
    this.tower.position.y = TOWER_TOP_Y - qu * 0.8;
    // ---- the two doors swing open on their words ----
    this.dropDoor.rotation.y = -dropDoorU(f) * 1.9;
    this.wallDoor.rotation.y = -wallDoorU(f) * 1.9;
    // ---- the dropped hammer scales in at the lead carpenter's feet ("put", 2371f) ----
    this.dropHammer.scale.setScalar(Math.max(0.001, dropHammerU(f)));
    // ---- fallen rubble scales in after "off." (2005f) ----
    const ru = Math.max(0.001, rubbleU(f));
    for (const r of this.rubble) r.scale.setScalar(ru);
    // ---- the carried plank follows its carpenter across the yard (S3c only) ----
    const plankOn = f >= 1080 && f < 1303;
    this.plank.visible = plankOn;
    if (plankOn) {
      const pc = plankCarrierAt(f);
      this.plank.position.set(pc.x + 0.4, 1.15, pc.z + 0.2);
      this.plank.rotation.y = Math.atan2(12, -6);
    }
    // ---- the lead carpenter's hammer, carried until he puts it down (S7a) ----
    const carryOn = f >= 2213 && f < PUT;
    this.carryHammer.visible = carryOn;
    if (carryOn) {
      const w = walkAwayAt(f, 0);
      this.carryHammer.position.set(w.x + 0.35, 1.0, w.z + 0.3);
    }
    // ---- small birds circle the grounds all day ----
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
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y + 1.1 * sc2, p.z), 3.5))) continue;
      const a = this.actor(ai++);
      const [w, h, k] = p.size ?? [300, 500, 0.5];
      a.r = this.pool.req(p.key, w, h, k, p.draw);
      a.mesh.visible = true;
      a.mesh.position.set(p.x, p.y, p.z);
      a.mesh.rotation.set(0, p.yaw ?? Math.atan2(cam.position.x - p.x, cam.position.z - p.z), p.roll ?? 0);
      a.mesh.scale.set(p.mirror ? -sc2 : sc2, sc2, sc2);
      if (a.mat.emissiveMap) a.mat.emissive.set(tint);
      a.mesh.castShadow = L.actorShadow;
      used.push(a);
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = false;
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
