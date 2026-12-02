// London Beer Flood 1814 — EASY-RENDER version (BeerFloodEasy, 720x1280, 30 fps, 2547 frames).
// The Horse Shoe Brewery yard (the giant 22-ft vat + iron hoops + smaller vats, brick
// walls, the wall the wave smashes through), St Giles street (brick row houses, cobbles,
// horse cart, trees), the cellar cutaway diorama (brown porter filling the pit, family
// on the table), the soda-bottle + balloon analogy props, the coroner desk.
// THE WAVE: an animated porter slab + cream foam that surges through the wall and a
// flood plane that spreads across the street — real flowing liquid, NOT a blob.
// MANY trees (round sphere canopies), real grass blades, rocks, clouds. No DOF, no
// bloom, MSAA 0, shadow map 1024.
// Anti-flicker: grass / rocks / paths sit 0.05-0.1 m above the ground plane, never coplanar;
// the hoop / staves / wall / wave / fill animate over 12-160 f (no pop-in anywhere).
// Camera safety (Video 17 lesson): every tree trunk stands >= 5 m from every camera path.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Batch, V, lam, house, quad, tri, boxGeo } from "./build";
import { ctex } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, D0, SHOTS, VAT, CRICK_HOME, CRICK_FAR, DESK, WALL_Z, STREET, CELLAR,
  BOTTLE, BALLOON, CORONER,
  camAt, V3, smooth, clamp01, ShotDef, crackU, burstU, waveU, floodU, wallU, hoopU,
  fillU, sodaU, balloonU, paperU, crickRunAt, walkAt, scoopU,
  SODA, BALLOON_W, BURST, SLIPPED, CORONER_W, GUTTERS } from "./story";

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

/** deterministic hash in [0, 1) */
const hh = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight; private fill: THREE.DirectionalLight;
  private cellarLamp: THREE.PointLight; // warm lamp over the cellar diorama (the pit is below ground, no sky light reaches it)
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#b8d0ec", 25, 600);
  private sunDisc: THREE.Sprite; private sunHalo: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private clouds: THREE.Mesh[] = [];
  private birds: { g: THREE.Group; wl: THREE.Mesh; wr: THREE.Mesh; r: number; y: number; a0: number }[] = [];
  private vatGroup: THREE.Group;
  private vatBeer: THREE.Mesh;
  private crack: THREE.Mesh;
  private staves: THREE.Group[] = [];
  private staveAngles: number[] = [];
  private slippedHoop: THREE.Mesh;
  private waveSlab: THREE.Group;
  private waveFoam: THREE.Mesh[] = [];
  private flood: THREE.Mesh;
  private wallPanel: THREE.Group;
  private knockedBarrels: THREE.Group[] = [];
  private cellarBeer: THREE.Mesh;
  private cellarFoam: THREE.Mesh;
  private cellarFoamDots: THREE.Mesh[] = [];
  private bottle: THREE.Group;
  private bottleCap: THREE.Mesh;
  private bottleFoam: THREE.Mesh;
  private balloon: THREE.Group;
  private balloonString: THREE.Mesh;
  private verdictPaper: THREE.Mesh;
  private notePaper: THREE.Mesh;
  private walkBuckets: THREE.Group[] = [];
  private scoopBucket: THREE.Group;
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
    // warm point light over the cellar diorama (the pit is below ground level; the
    // sky light never reaches it). Only reaches ~8 m, so the street never sees it.
    this.cellarLamp = new THREE.PointLight("#ffb36b", 6, 8, 1.5);
    this.cellarLamp.position.set(CELLAR[0], 1.5, CELLAR[2] + 3);
    R.add(this.hemi, this.sun, this.sun.target, this.fill, this.fill.target, this.cellarLamp);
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

    // ---- static world: ground (with a hole cut for the cellar pit), yard dirt, street cobbles ----
    const b = new Batch();
    M.ground = lam("bfGround", () => ({ color: "#5da244" }));
    M.dirt = lam("bfDirt", () => ({ color: "#9a7a52" }));
    M.wood = lam("bfWood", () => ({ color: "#a07a4e" }));
    M.woodDark = lam("bfWoodDark", () => ({ color: "#6e4b33" }));
    M.woodLight = lam("bfWoodLight", () => ({ color: "#c8a06a" }));
    M.iron = lam("bfIron", () => ({ color: "#3a3a40" }));
    M.brick = lam("bfBrick", () => ({ color: "#9a4a3a" }));
    M.brickDark = lam("bfBrickDark", () => ({ color: "#7a362a" }));
    M.cobble = lam("bfCobble", () => ({ color: "#8a8578" }));
    M.white = lam("bfWhite", () => ({ color: "#f4f1ea" }));
    M.cloth = lam("bfCloth", () => ({ color: "#efe8d8" }));
    M.porter = lam("bfPorter", () => ({ color: "#3a1c0c" }));
    M.foam = lam("bfFoam", () => ({ color: "#e8d9b0" }));
    M.glass = lam("bfGlass", () => ({ color: "#b8d0ec" }));
    // grass ground, split into 4 quads around the cellar pit hole (x 30..38, z -34..-26)
    b.add(quadUp(-90, 30, -90, 110, 40, 60), M.ground);
    b.add(quadUp(38, 90, -90, 110, 40, 60), M.ground);
    b.add(quadUp(30, 38, -90, -34, 4, 20), M.ground);
    b.add(quadUp(30, 38, -26, 110, 4, 20), M.ground);
    b.add(quadUp(30, 38, -27, -21, 4, 3, 0.05), M.dirt); // dirt apron in front of the cellar house (FIX 2 Des, f1200-1330): the S4b camera's bottom ray landed on the green grass strip between camera and pit, flashing a green band at the frame bottom; brown dirt here reads as the house's front yard and kills the strip without moving the camera
    b.add(quadUp(-13, 13, -19, 3, 6, 5, 0.05), M.dirt); // brewery yard dirt, raised 0.05
    b.add(quadUp(-26, 26, 4, 22, 12, 4, 0.05), M.cobble); // St Giles cobbles, raised 0.05
    // ---- brewery brick walls: back (z=-18) + sides (x=+/-12), the front wall (z=+2)
    // is two static side sections + the falling centre panel (separate group below)
    b.add(boxAt(24, 6, 0.5, 0, 3, -18), M.brick); // back wall
    // back-wall dressing (the wall filled whole frames in S3c as flat brick):
    // two windows with wood frames + a door, set proud of the wall face (z=-17.7)
    const winGlass = lam("bfWinGlass", () => ({ color: "#2e3d55" }));
    const winFrame = lam("bfWinFrame", () => ({ color: "#5a3a22" }));
    for (const wx of [-6, 6]) {
      b.add(boxAt(1.6, 2.0, 0.08, wx, 3.6, -17.72), winGlass);
      b.add(boxAt(1.8, 0.12, 0.1, wx, 4.62, -17.72), winFrame);
      b.add(boxAt(1.8, 0.12, 0.1, wx, 2.58, -17.72), winFrame);
      b.add(boxAt(0.12, 2.0, 0.1, wx - 0.86, 3.6, -17.72), winFrame);
      b.add(boxAt(0.12, 2.0, 0.1, wx + 0.86, 3.6, -17.72), winFrame);
      b.add(boxAt(0.1, 2.0, 0.1, wx, 3.6, -17.72), winFrame); // mullion
    }
    b.add(boxAt(1.6, 3.0, 0.1, 9.5, 1.5, -17.72), winFrame); // door
    b.add(boxAt(1.2, 2.6, 0.12, 9.5, 1.3, -17.7), lam("bfDoor", () => ({ color: "#3a2415" })));
    // side-wall windows (the right wall x=+12 filled whole frames in S4a's yard-east half as flat brick)
    for (const wz of [-8, -2]) {
      b.add(boxAt(0.08, 2.0, 1.6, 11.72, 3.5, wz), winGlass);
      b.add(boxAt(0.1, 0.12, 1.8, 11.72, 4.52, wz), winFrame);
      b.add(boxAt(0.1, 0.12, 1.8, 11.72, 2.48, wz), winFrame);
      b.add(boxAt(0.1, 2.0, 0.12, 11.72, 3.5, wz - 0.86), winFrame);
      b.add(boxAt(0.1, 2.0, 0.12, 11.72, 3.5, wz + 0.86), winFrame);
    }
    b.add(boxAt(0.5, 5, 20, -12, 2.5, -8), M.brick); // left wall
    b.add(boxAt(0.5, 5, 20, 12, 2.5, -8), M.brick); // right wall
    b.add(boxAt(5, 5, 0.4, -5.5, 2.5, WALL_Z), M.brick); // front wall, left section (x -8..-3)
    b.add(boxAt(5, 5, 0.4, 5.5, 2.5, WALL_Z), M.brick); // front wall, right section (x 3..8)
    // ---- brewery chimney on the back wall (smoke handled in update) ----
    b.add(boxAt(1.2, 7, 1.2, -9, 3.5, -17.5), M.brick);
    b.add(boxAt(1.5, 0.4, 1.5, -9, 7.1, -17.5), M.brickDark);
    // ---- the "HORSE SHOE BREWERY" sign on the back wall ----
    const signTex = ctex("bfSign", 512, 128, (g) => {
      g.fillStyle = "#2a2018"; g.fillRect(0, 0, 512, 128);
      g.fillStyle = "#f7ead0"; g.font = "bold 44px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle";
      g.fillText("HORSE SHOE BREWERY", 256, 68);
    });
    b.add(quad(V(-5, 4.2, -17.7), V(5, 4.2, -17.7), V(5, 5.4, -17.7), V(-5, 5.4, -17.7)),
      lam("bfSign", () => ({ map: signTex })));
    // ---- smaller vats behind the giant one (static, whole the whole video) ----
    for (const [vx, vz, vr, vh] of [[-7, -15, 1.6, 4.2], [7, -15, 1.6, 4.2], [0, -16.5, 1.3, 3.4]] as const) {
      const vat = new THREE.CylinderGeometry(vr, vr * 0.92, vh, 24);
      vat.translate(vx, vh / 2, vz);
      b.add(vat, M.wood);
      for (const hy of [0.5, vh * 0.55, vh - 0.4]) {
        const hoop = new THREE.TorusGeometry(vr + 0.02, 0.05, 8, 24);
        hoop.rotateX(Math.PI / 2);
        hoop.translate(vx, hy, vz);
        b.add(hoop, M.iron);
      }
    }
    // ---- barrels: yard + street (static, merged) ----
    const barrelGeo = new THREE.CylinderGeometry(0.45, 0.4, 1.1, 16);
    for (const [bx, bz] of [[-9, -6], [-9.5, -4.5], [9, -6], [9.5, -4.5], [-10, -13], [10, -13], [-6, 0.5], [6, 0.5]] as const) {
      const bg = barrelGeo.clone();
      bg.translate(bx, 0.55, bz);
      b.add(bg, M.wood);
      const band = new THREE.TorusGeometry(0.44, 0.025, 6, 16);
      band.rotateX(Math.PI / 2);
      band.translate(bx, 0.85, bz);
      b.add(band, M.iron);
    }
    for (const [bx, bz] of [[-18, 8], [-16, 18], [18, 8], [16, 18], [-20, 16], [20, 16]] as const) {
      const bg = barrelGeo.clone();
      bg.translate(bx, 0.55, bz);
      b.add(bg, M.wood);
    }
    // ---- the storehouse desk (Crick writes the note here) + paper + pen ----
    b.add(boxAt(1.6, 0.1, 0.9, DESK[0], 0.85, DESK[2]), M.wood); // desk top
    for (const [lx, lz] of [[-0.7, -0.35], [0.7, -0.35], [-0.7, 0.35], [0.7, 0.35]] as const) {
      b.add(boxAt(0.1, 0.85, 0.1, DESK[0] + lx, 0.42, DESK[2] + lz), M.woodDark);
    }
    b.add(boxAt(0.3, 0.015, 0.4, DESK[0] + 0.1, 0.92, DESK[2]), M.white); // the note paper
    b.add(boxAt(0.02, 0.02, 0.25, DESK[0] - 0.25, 0.92, DESK[2] + 0.1), M.iron); // the pen
    // ---- the coroner desk on the street + gavel ----
    b.add(boxAt(1.8, 0.12, 1.0, CORONER[0], 0.9, CORONER[2]), M.woodDark); // desk top
    for (const [lx, lz] of [[-0.8, -0.4], [0.8, -0.4], [-0.8, 0.4], [0.8, 0.4]] as const) {
      b.add(boxAt(0.12, 0.9, 0.12, CORONER[0] + lx, 0.45, CORONER[2] + lz), M.woodDark);
    }
    // ---- the stretcher for the mourners (S5b): a cloth-covered shape, respectful, nothing graphic ----
    b.add(boxAt(1.9, 0.12, 0.7, -2.5, 0.45, 13.5), M.wood); // stretcher bed
    b.add(boxAt(1.7, 0.35, 0.6, -2.5, 0.68, 13.5), M.cloth); // the cloth over it (a still, covered form)
    for (const [lx, lz] of [[-0.8, -0.25], [0.8, -0.25], [-0.8, 0.25], [0.8, 0.25]] as const) {
      b.add(boxAt(0.08, 0.45, 0.08, -2.5 + lx, 0.22, 13.5 + lz), M.woodDark);
    }
    // ---- the cellar diorama (34,0,-30): house cross-section, front open toward the camera ----
    // pit walls below ground (front open): back + sides + bottom
    b.add(boxAt(7, 2.5, 0.2, CELLAR[0], -1.25, CELLAR[2] - 2.9), M.brickDark); // pit back wall
    b.add(boxAt(0.2, 2.5, 6, CELLAR[0] - 3.4, -1.25, CELLAR[2]), M.brickDark); // pit left wall
    b.add(boxAt(0.2, 2.5, 6, CELLAR[0] + 3.4, -1.25, CELLAR[2]), M.brickDark); // pit right wall
    b.add(boxAt(7, 0.15, 6, CELLAR[0], -2.42, CELLAR[2]), M.brickDark); // pit floor
    // house floor slab on top of the pit (y=0), back wall, side walls, table + chairs
    b.add(boxAt(7, 0.15, 6, CELLAR[0], 0.075, CELLAR[2]), M.wood); // house floor
    b.add(quad(V(CELLAR[0] - 3.5, 0, CELLAR[2] - 3), V(CELLAR[0] + 3.5, 0, CELLAR[2] - 3),
      V(CELLAR[0] + 3.5, 4, CELLAR[2] - 3), V(CELLAR[0] - 3.5, 4, CELLAR[2] - 3)),
      lam("bfCellarWall", () => ({ color: "#c8a06a" }))); // house back wall (faces +z)
    b.add(boxAt(0.2, 4, 6, CELLAR[0] - 3.4, 2, CELLAR[2]), M.wood); // house left wall
    b.add(boxAt(0.2, 4, 6, CELLAR[0] + 3.4, 2, CELLAR[2]), M.wood); // house right wall
    b.add(tri(V(CELLAR[0] - 3.5, 4, CELLAR[2] - 3), V(CELLAR[0] + 3.5, 4, CELLAR[2] - 3), V(CELLAR[0], 5.4, CELLAR[2] - 3)),
      lam("bfCellarGable", () => ({ color: "#c8a06a" }))); // gable
    b.add(quad(V(CELLAR[0] - 3.7, 3.9, CELLAR[2] - 3.2), V(CELLAR[0], 3.9, CELLAR[2] - 3.2), V(CELLAR[0], 5.5, CELLAR[2]), V(CELLAR[0] - 3.7, 5.5, CELLAR[2]), 2, 1),
      lam("bfCellarRoof", () => ({ color: "#8f97a8", side: THREE.DoubleSide }))); // roof left slope
    b.add(quad(V(CELLAR[0], 3.9, CELLAR[2] - 3.2), V(CELLAR[0] + 3.7, 3.9, CELLAR[2] - 3.2), V(CELLAR[0] + 3.7, 5.5, CELLAR[2]), V(CELLAR[0], 5.5, CELLAR[2]), 2, 1),
      lam("bfCellarRoof", () => ({ color: "#8f97a8", side: THREE.DoubleSide }))); // roof right slope
    b.add(boxAt(1.8, 0.1, 1.0, CELLAR[0], 0.7, CELLAR[2] - 0.5), M.wood); // table top (surface y=0.75)
    for (const [lx, lz] of [[-0.8, -0.4], [0.8, -0.4], [-0.8, 0.4], [0.8, 0.4]] as const) {
      b.add(boxAt(0.09, 0.65, 0.09, CELLAR[0] + lx, 0.35, CELLAR[2] - 0.5 + lz), M.woodDark);
    }
    b.add(boxAt(0.5, 0.5, 0.5, CELLAR[0] - 2.2, 0.4, CELLAR[2] + 1.2), M.wood); // chair 1
    b.add(boxAt(0.5, 0.5, 0.5, CELLAR[0] + 2.2, 0.4, CELLAR[2] + 1.2), M.wood); // chair 2
    // ---- the soda barrel (the bottle stands on it) ----
    const sb = new THREE.CylinderGeometry(0.5, 0.45, 1.0, 20);
    sb.translate(BOTTLE[0], 0.5, BOTTLE[2]);
    b.add(sb, M.wood);
    const sband = new THREE.TorusGeometry(0.5, 0.025, 6, 20);
    sband.rotateX(Math.PI / 2);
    sband.translate(BOTTLE[0], 0.75, BOTTLE[2]);
    b.add(sband, M.iron);
    b.build(R);

    // ---- St Giles row houses (shared house builder): fronts face -z (yaw PI) along z=+20 ----
    {
      const hb = new Batch();
      house(hb, -22, 20, Math.PI, 8, 10, 8, 1);
      house(hb, -14, 20, Math.PI, 7, 10, 7, 2);
      house(hb, -6, 20, Math.PI, 8, 10, 9, 3);
      house(hb, 6, 20, Math.PI, 8, 10, 7, 4);
      house(hb, 14, 20, Math.PI, 7, 10, 8.4, 5);
      house(hb, 22, 20, Math.PI, 8, 10, 9.8, 0);
      hb.build(R);
    }

    // ================= THE GIANT VAT (6.7 m tall, r 2.6 m) =================
    // Wood cylinder (32 segments, smooth) + 5 iron hoops + the beer surface inside.
    // The group scales down about its base when the vat bursts (crumples).
    // The SLIPPED hoop is a separate mesh (it falls to the floor at "slipped").
    {
      this.vatGroup = new THREE.Group();
      // vat wood: vertical stave planks with dark seams (canvas texture, so the
      // giant cylinder reads as joined staves, not one flat yellow slab)
      const vatTex = ctex("bfVatWood", 512, 512, (g) => {
        g.fillStyle = "#a07a4e"; g.fillRect(0, 0, 512, 512);
        let s = 23; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
        for (let p = 0; p < 12; p++) {
          const x0 = p * 42.7;
          g.fillStyle = `rgba(${140 + rnd() * 40 | 0},${100 + rnd() * 25 | 0},${60 + rnd() * 20 | 0},0.35)`;
          g.fillRect(x0 + 2, 0, 38, 512);
          g.fillStyle = "rgba(40,24,10,0.85)"; g.fillRect(x0, 0, 3, 512);
          g.fillStyle = "rgba(255,230,180,0.12)"; g.fillRect(x0 + 4, 0, 2, 512);
        }
        for (let i = 0; i < 40; i++) { // wood grain streaks
          g.strokeStyle = `rgba(90,60,30,${0.08 + rnd() * 0.1})`; g.lineWidth = 1 + rnd() * 2;
          const x = rnd() * 512;
          g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + (rnd() - 0.5) * 12, 170, x + (rnd() - 0.5) * 12, 340, x + (rnd() - 0.5) * 8, 512); g.stroke();
        }
      });
      const woodMat = twoTone(new THREE.MeshLambertMaterial({ map: vatTex }), 0.15);
      const ironMat = twoTone(new THREE.MeshLambertMaterial({ color: "#3a3a40" }), 0.15);
      const body = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.45, 6.7, 32), woodMat);
      body.position.y = 3.35; body.castShadow = true;
      this.vatGroup.add(body);
      for (const hy of [1.7, 2.8, 3.9, 5.0, 6.1]) {
        const hoop = new THREE.Mesh(new THREE.TorusGeometry(2.62, 0.09, 8, 32), ironMat);
        hoop.rotation.x = Math.PI / 2; hoop.position.y = hy;
        this.vatGroup.add(hoop);
      }
      // the crack: a dark seam ON the front face (+z), growing through the hook.
      // At local x=1.4 the cylinder surface is at z=sqrt(2.6^2-1.4^2)=2.19, so the
      // crack sits at 2.21 (was 2.62 — it floated 0.43 m in front of the vat).
      this.crack = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.4, 0.05),
        twoTone(new THREE.MeshLambertMaterial({ color: "#241408" }), 0.15));
      this.crack.position.set(1.4, 2.8, 2.21);
      this.vatGroup.add(this.crack);
      this.vatGroup.position.set(VAT[0], VAT[1], VAT[2]);
      R.add(this.vatGroup);
      // the beer surface inside the vat (dark porter disc, visible until the burst)
      this.vatBeer = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.5, 0.15, 32),
        twoTone(new THREE.MeshLambertMaterial({ color: "#2a1408" }), 0.15));
      this.vatBeer.position.set(VAT[0], 6.5, VAT[2]);
      R.add(this.vatBeer);
      // the slipped hoop: the 0.6 m hoop, separate — it drops + tips over at "slipped"
      this.slippedHoop = new THREE.Mesh(new THREE.TorusGeometry(2.5, 0.05, 8, 32),
        twoTone(new THREE.MeshLambertMaterial({ color: "#6b5a4a" }), 0.15)); // thin rusty-iron ring (was near-black 0.09 — it read as a black snake across the foreground in S5a)
      this.slippedHoop.rotation.x = Math.PI / 2;
      this.slippedHoop.position.set(0, 1.0, -10); // centred on the vat (was at (1.5,0.6,-7.55) — 2.9 m off-axis, so it read as a black ring lying on the ground around the vat's base)
      this.slippedHoop.castShadow = true;
      R.add(this.slippedHoop);
      // the staves: 8 curved panels around the vat that HINGE outward at the burst.
      // Each stave's group sits at its bottom-edge point (on the vat's rim circle);
      // the panel is offset back onto the vat axis, and the update rotates the group
      // about the tangent axis through that base point — so the panel falls flat
      // outward like a door, instead of sinking through the floor (the old version
      // translated y -2.6, so staves poked out of the ground at odd angles).
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
        this.staveAngles.push(a);
        const g = new THREE.Group();
        const stave = new THREE.Mesh(
          new THREE.CylinderGeometry(2.62, 2.47, 6.7, 4, 1, true, (i / 8) * Math.PI * 2, Math.PI / 4),
          twoTone(new THREE.MeshLambertMaterial({ color: "#a07a4e", side: THREE.DoubleSide }), 0.15));
        stave.position.set(VAT[0] - Math.cos(a) * 2.55, 3.35, VAT[2] - Math.sin(a) * 2.55);
        stave.castShadow = true;
        g.add(stave);
        g.position.set(VAT[0] + Math.cos(a) * 2.55, VAT[1], VAT[2] + Math.sin(a) * 2.55);
        g.visible = false;
        this.staves.push(g);
        R.add(g);
      }
    }

    // ================= THE PORTER WAVE (animated slab + foam, NOT a blob) =================
    // A wide dark-porter slab that surges from the vat through the wall toward the
    // street, its top edge crowned with cream foam blobs that bob as it moves.
    {
      this.waveSlab = new THREE.Group();
      const slab = new THREE.Mesh(new THREE.BoxGeometry(16, 4.6, 2.5),
        twoTone(new THREE.MeshLambertMaterial({ color: "#3a1c0c" }), 0.15));
      slab.castShadow = true;
      this.waveSlab.add(slab);
      const foamMat = twoTone(new THREE.MeshLambertMaterial({ color: "#e8d9b0" }), 0.15);
      for (let i = 0; i < 6; i++) {
        const foam = new THREE.Mesh(new THREE.SphereGeometry(0.68 + (i % 3) * 0.18, 12, 8), foamMat);
        foam.scale.set(1, 0.8, 1); // round blobs, not flat plates (was 0.55 — they read as white discs lying on the slab)
        foam.position.set(-6.5 + i * 2.6, 2.3, 0);
        this.waveFoam.push(foam);
        this.waveSlab.add(foam);
      }
      // a foam crest bar along the wave's front top edge — the white lip of the surge
      const crest = new THREE.Mesh(new THREE.BoxGeometry(15.5, 0.6, 0.15), foamMat);
      crest.position.set(0, 2.1, 1.28);
      this.waveSlab.add(crest);
      this.waveSlab.visible = false;
      R.add(this.waveSlab);
      // the flood plane: porter spreading across the street (grows from the wall outward)
      this.flood = new THREE.Mesh(new THREE.BoxGeometry(48, 0.12, 18),
        twoTone(new THREE.MeshLambertMaterial({ color: "#4a2410" }), 0.15)); // slightly lighter than the wave's #3a1c0c so walkers don't vanish against a pitch-dark street
      this.flood.position.set(0, 0.06, 13);
      this.flood.scale.set(1, 1, 0.001);
      this.flood.visible = false;
      R.add(this.flood);
    }

    // ================= THE FALLING WALL PANEL (centre section of the front wall) =================
    {
      this.wallPanel = new THREE.Group();
      const panel = new THREE.Mesh(new THREE.BoxGeometry(6, 5, 0.4),
        twoTone(new THREE.MeshLambertMaterial({ color: "#9a4a3a" }), 0.15));
      panel.castShadow = true;
      this.wallPanel.add(panel);
      this.wallPanel.position.set(0, 2.5, WALL_Z);
      R.add(this.wallPanel);
    }

    // ================= KNOCKED-OVER BARRELS (tip over at the burst) =================
    for (const [bx, bz] of [[-2, 0.5], [0.5, 0.8], [3, 0.5]] as const) {
      const g = new THREE.Group();
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.4, 1.1, 16),
        twoTone(new THREE.MeshLambertMaterial({ color: "#a07a4e" }), 0.15));
      barrel.position.y = 0.55; barrel.castShadow = true;
      g.add(barrel);
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.025, 6, 16),
        twoTone(new THREE.MeshLambertMaterial({ color: "#3a3a40" }), 0.15));
      band.rotation.x = Math.PI / 2; band.position.y = 0.85;
      g.add(band);
      g.position.set(bx, 0, bz);
      this.knockedBarrels.push(g);
      R.add(g);
    }

    // ================= THE CELLAR BEER (fills the pit during the cutaway) =================
    {
      this.cellarBeer = new THREE.Mesh(new THREE.BoxGeometry(6.4, 2.4, 5.4),
        twoTone(new THREE.MeshLambertMaterial({ color: "#3a1c0c" }), 0.15));
      this.cellarBeer.position.set(CELLAR[0], -2.35, CELLAR[2]);
      this.cellarBeer.scale.set(1, 0.02, 1);
      R.add(this.cellarBeer);
      // the foam is a PATCH at the back-left of the pit (was a full cover — from
      // above it hid the brown beer completely, so the pit read as a cream band)
      this.cellarFoam = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.1, 2.6),
        twoTone(new THREE.MeshLambertMaterial({ color: "#e8d9b0" }), 0.15));
      this.cellarFoam.position.set(CELLAR[0] - 1.4, -1.1, CELLAR[2] - 1.2);
      this.cellarFoam.visible = false;
      R.add(this.cellarFoam);
      // foam dots on the beer surface near the FRONT edge of the pit — small and
      // flat (were 3 big r=0.4 spheres, they read as white boulders on the beer)
      const dotMat = twoTone(new THREE.MeshLambertMaterial({ color: "#e8d9b0" }), 0.15);
      for (const [dx, dz, r] of [[-1.8, 1.5, 0.2], [-0.9, 1.8, 0.16], [0, 1.6, 0.22], [0.9, 1.9, 0.17], [1.8, 1.5, 0.2]] as const) {
        const dot = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), dotMat);
        dot.scale.y = 0.45;
        dot.position.set(CELLAR[0] + dx, -1.1, CELLAR[2] + dz);
        dot.visible = false;
        this.cellarFoamDots.push(dot);
        R.add(dot);
      }
    }

    // ================= THE SODA BOTTLE (shakes, cap pops at "soda") =================
    {
      this.bottle = new THREE.Group();
      const glassMat = twoTone(new THREE.MeshLambertMaterial({ color: "#2f6b28" }), 0.15);
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.5, 20), glassMat);
      body.position.y = 0.25; body.castShadow = true;
      this.bottle.add(body);
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.1, 0.22, 12), glassMat);
      neck.position.y = 0.6;
      this.bottle.add(neck);
      const label = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.165, 0.16, 20),
        twoTone(new THREE.MeshLambertMaterial({ color: "#f4e8c8" }), 0.15));
      label.position.y = 0.25; // cream paper label around the bottle's belly
      this.bottle.add(label);
      this.bottleCap = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.06, 12),
        twoTone(new THREE.MeshLambertMaterial({ color: "#c9a24e" }), 0.15));
      this.bottleCap.position.y = 0.74;
      this.bottle.add(this.bottleCap);
      this.bottleFoam = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.35, 12),
        twoTone(new THREE.MeshLambertMaterial({ color: "#e8d9b0" }), 0.15));
      this.bottleFoam.position.y = 0.85;
      this.bottleFoam.scale.setScalar(0.01);
      this.bottle.add(this.bottleFoam);
      this.bottle.position.set(BOTTLE[0], 1.0, BOTTLE[2]); // on top of the barrel
      R.add(this.bottle);
    }

    // ================= THE BALLOON (swells, pops at "balloon") =================
    {
      this.balloon = new THREE.Group();
      const skin = new THREE.Mesh(new THREE.SphereGeometry(0.5, 20, 14),
        twoTone(new THREE.MeshLambertMaterial({ color: "#c8323a" }), 0.15));
      skin.scale.set(1, 1.15, 1); skin.castShadow = true;
      this.balloon.add(skin);
      this.balloonString = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1.2, 6),
        twoTone(new THREE.MeshLambertMaterial({ color: "#4a3426" }), 0.15));
      this.balloonString.position.y = -1.1;
      this.balloon.add(this.balloonString);
      this.balloon.position.set(BALLOON[0], BALLOON[1], BALLOON[2]);
      R.add(this.balloon);
    }

    // ================= THE VERDICT PAPER + CRICK'S NOTE (3D paper props) =================
    {
      this.verdictPaper = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.4, 0.015),
        twoTone(new THREE.MeshLambertMaterial({ color: "#f4f1ea", side: THREE.DoubleSide }), 0.15));
      this.verdictPaper.position.set(CORONER[0] + 0.7, 0.75, CORONER[2] - 0.6); // chest height, propped over the desk (at face height it covered listener2's face)
      this.verdictPaper.rotation.set(-0.4, 0, -0.25);
      R.add(this.verdictPaper);
      this.notePaper = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.38, 0.012),
        twoTone(new THREE.MeshLambertMaterial({ color: "#f4f1ea", side: THREE.DoubleSide }), 0.15));
      this.notePaper.position.set(0.5, 0.06, -1.9); // a dropped note lying on the ground at Crick's feet (was floating at chest height in mid-air)
      this.notePaper.rotation.set(-1.35, 0.4, 0.3); // lying flat on the ground, slightly skewed
      this.notePaper.visible = false; // only in S3c (Crick holds it 30 ft away)
      R.add(this.notePaper);
    }

    // ================= BUCKETS (travel with the walkers; one scoops in S8b) =================
    for (let k = 0; k < 4; k++) {
      const g = new THREE.Group();
      const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.17, 0.3, 16),
        twoTone(new THREE.MeshLambertMaterial({ color: "#8a6a4a" }), 0.15));
      bucket.position.y = 0.15; bucket.castShadow = true;
      g.add(bucket);
      const beerTop = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.03, 16),
        twoTone(new THREE.MeshLambertMaterial({ color: "#3a1c0c" }), 0.15));
      beerTop.position.y = 0.29;
      g.add(beerTop);
      g.visible = false;
      this.walkBuckets.push(g);
      R.add(g);
    }
    {
      const g = new THREE.Group();
      const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.17, 0.3, 16),
        twoTone(new THREE.MeshLambertMaterial({ color: "#8a6a4a" }), 0.15));
      bucket.position.y = 0.15; bucket.castShadow = true;
      g.add(bucket);
      const beerTop = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.03, 16),
        twoTone(new THREE.MeshLambertMaterial({ color: "#e8d9b0" }), 0.15)); // cream foam on top, so the bucket reads as FULL of beer against the dark street
      beerTop.position.y = 0.29;
      g.add(beerTop);
      g.position.set(0.9, 0.5, 13.1); // at the mother's hand as she scoops (was 1.3x at (1.15,0.55,13.2) — as wide as her body, floating beside her)
      g.scale.setScalar(0.9);
      g.visible = false;
      this.scoopBucket = g;
      R.add(g);
      // a jug beside the kid in S8b
      const jug = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.1, 0.3, 14),
        twoTone(new THREE.MeshLambertMaterial({ color: "#c8a06a" }), 0.15));
      jug.position.set(2.2, 0.9, 13.2);
      jug.visible = false;
      jug.name = "scoopJug";
      R.add(jug);
    }

    // ---- horse cart on the street (background dressing) ----
    {
      const cart = new THREE.Group();
      const cartMat = twoTone(new THREE.MeshLambertMaterial({ color: "#8a6a4a" }), 0.15);
      const horseMat = twoTone(new THREE.MeshLambertMaterial({ color: "#7a5238" }), 0.15);
      const bed = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.25, 1.0), cartMat);
      bed.position.y = 0.75; bed.castShadow = true;
      cart.add(bed);
      for (const [wx, wz] of [[-0.6, 0.55], [0.6, 0.55], [-0.6, -0.55], [0.6, -0.55]] as const) {
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.08, 14), cartMat);
        wheel.rotation.x = Math.PI / 2; wheel.position.set(wx, 0.42, wz);
        cart.add(wheel);
      }
      const horseBody = new THREE.Mesh(new THREE.SphereGeometry(0.45, 12, 8), horseMat);
      horseBody.scale.set(1.45, 0.95, 0.8); horseBody.position.set(1.6, 0.95, 0);
      cart.add(horseBody);
      const horseHead = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.45, 0.25), horseMat);
      horseHead.position.set(2.45, 1.25, 0); horseHead.rotation.z = -0.4;
      cart.add(horseHead);
      for (const [lx, lz] of [[1.25, 0.25], [1.25, -0.25], [1.95, 0.25], [1.95, -0.25]] as const) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.7, 8), horseMat);
        leg.position.set(lx, 0.35, lz);
        cart.add(leg);
      }
      cart.position.set(-14, 0.06, 8);
      cart.rotation.y = 0.5;
      R.add(cart);
    }

    // ---- brewery chimney smoke (3 soft grey puffs rising) ----
    {
      const smokeMat = new THREE.MeshLambertMaterial({ color: "#d8d8d8", transparent: true, opacity: 0.75 });
      for (let i = 0; i < 3; i++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(0.5, 10, 8), smokeMat);
        puff.position.set(-9, 7.5 + i * 0.9, -17.5);
        puff.scale.setScalar(0.6 + i * 0.25);
        this.smoke.push(puff);
        R.add(puff);
      }
    }

    // ---- grass: REAL GRASS — thin blades standing from the ground, never cones/pyramids ----
    {
      const pos: number[] = [], col: number[] = [];
      let seed = 7;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const inBuilding = (x: number, z: number) =>
        (x > -13 && x < 13 && z > -19 && z < 3) || // the brewery yard dirt
        (x > -26 && x < 26 && z > 4 && z < 22) || // the street cobbles
        (x > 30 && x < 38 && z > -34 && z < -26); // the cellar pit hole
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

    // ---- trees: MANY, round sphere canopies — street ends, yard corners, cellar, far line ----
    // Camera safety (Video 17 lesson): every trunk is >= 5 m from every camera path.
    {
      const trunks: THREE.BufferGeometry[] = [], leaves: THREE.BufferGeometry[] = [];
      let seed = 17;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const spots: [number, number, number][] = [
        [-24, 8, 9], [24, 8, 10], [-24, 17, 9], [24, 17, 10], // street ends (20+ m from street cameras)
        [-16, -22, 10], [16, -22, 9], // yard corners, outside the brick walls
        [24, -22, 10], [44, -22, 9], [24, -38, 10], [44, -38, 9], // cellar diorama corners (8+ m from its camera)
        [-28, -8, 9], [28, -8, 10], [-20, 24, 9], [20, 24, 10], // street + yard outer corners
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

    // ---- rocks: grey flattened boulders near the street ends + yard corners, raised 0.06 ----
    {
      const parts: THREE.BufferGeometry[] = [];
      let seed = 41;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let i = 0; i < 16; i++) {
        const x = -26 + rnd() * 52, z = 4 + rnd() * 18;
        if (Math.abs(x) < 4 && z > 8 && z < 18) continue; // keep the scooping spot clear
        const s = new THREE.SphereGeometry(0.35 + rnd() * 0.4, 10, 8);
        s.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.06, z), new THREE.Quaternion(), new THREE.Vector3(1, 0.55, 1)));
        parts.push(s);
      }
      for (let i = 0; i < 6; i++) {
        const x = -12 + rnd() * 24, z = -18 + rnd() * 4;
        const s = new THREE.SphereGeometry(0.3 + rnd() * 0.3, 10, 8);
        s.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.06, z), new THREE.Quaternion(), new THREE.Vector3(1, 0.55, 1)));
        parts.push(s);
      }
      const rockMat = twoTone(new THREE.MeshLambertMaterial({ color: "#9a9a96" }), 0.15);
      const rocks = new THREE.Mesh(mergeGeometries(parts)!, rockMat);
      rocks.castShadow = rocks.receiveShadow = true;
      R.add(rocks);
    }

    // ---- flowers along the street + around the yard ----
    {
      const parts: [THREE.BufferGeometry[], string][] = [[[], "#c8352c"], [[], "#e8c33a"], [[], "#7b5ac9"]];
      let seed = 91;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let i = 0; i < 24; i++) {
        const inStreet = rnd() < 0.5;
        const x = inStreet ? -24 + rnd() * 48 : -12 + rnd() * 24;
        const z = inStreet ? 4.5 + rnd() * 1.5 : -17 + rnd() * 1.5;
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
      for (let i = 0; i < 3; i++) {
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
    // ---- the vat: crack grows, body crumples at the burst, beer leaves ----
    const bu = burstU(f), cu = crackU(f);
    this.vatGroup.scale.y = 1 - 0.65 * bu;
    this.crack.scale.set(1 + bu * 0.6, 0.2 + 0.8 * cu, 1);
    this.vatBeer.visible = bu < 0.9;
    this.vatBeer.scale.y = Math.max(0.05, 1 - bu);
    this.vatBeer.position.y = 6.5 * (1 - 0.65 * bu); // sinks with the crumpling body (was stuck at 6.5, floating above the squashed vat)
    // ---- the slipped hoop falls + tips over at "slipped" (770f) ----
    const hu = hoopU(f);
    this.slippedHoop.position.set(1.5 * hu, 1.0 - 0.54 * hu, -10 + 2.45 * hu); // drops off the vat and slides to the ground in front of it
    this.slippedHoop.rotation.z = hu * 0.5;
    // ---- the staves hinge outward at the burst (rotate about the tangent axis
    // through each panel's bottom edge, so they fall flat on the ground) ----
    const _axis = new THREE.Vector3();
    this.staves.forEach((g, i) => {
      const a = this.staveAngles[i];
      g.visible = bu > 0.01;
      g.position.set(VAT[0] + Math.cos(a) * (2.55 + bu * 1.2), 0, VAT[2] + Math.sin(a) * (2.55 + bu * 1.2));
      _axis.set(-Math.sin(a), 0, Math.cos(a));
      g.quaternion.setFromAxisAngle(_axis, bu * 1.35);
    });
    // ---- the porter wave surges through the wall; foam bobs on top ----
    // After the surge (f>1300) the wave RECEDES into a flat sheet merging with the
    // flood plane — a 4.6 m wall of beer standing in the street forever would block
    // every later street shot (it filled half the S8a frame and hid the walkers).
    const wu = waveU(f);
    const recede = 1 - smooth((f - 1300) / 200);
    this.waveSlab.visible = wu > 0.01;
    if (this.waveSlab.visible) {
      const hgt = 4.6 * (0.15 + 0.85 * wu) * (0.15 + 0.85 * recede);
      this.waveSlab.scale.y = (0.15 + 0.85 * wu) * (0.15 + 0.85 * recede);
      this.waveSlab.position.set(0, hgt / 2, -10 + 12 * wu);
      this.waveFoam.forEach((fm, i) => {
        fm.position.y = 2.3 + Math.sin(f * 0.3 + i * 1.7) * 0.12;
        fm.visible = recede > 0.2; // the foam blobs sink with the wave, they don't flatten into pancakes
      });
    }
    // ---- the flood plane spreads across the street ----
    const flu = floodU(f);
    this.flood.visible = flu > 0.01;
    if (this.flood.visible) {
      this.flood.scale.z = Math.max(0.001, flu);
      this.flood.position.z = 4 + 9 * flu;
    }
    // ---- the wall panel topples at the wave ----
    const wlu = wallU(f);
    this.wallPanel.rotation.x = -1.45 * wlu;
    this.wallPanel.position.y = 2.5 - 2.3 * wlu;
    this.wallPanel.position.z = WALL_Z + 2.0 * wlu;
    // ---- barrels near the wall tip over at the burst ----
    this.knockedBarrels.forEach((g, i) => {
      g.rotation.z = bu * 1.5 * (i % 2 ? 1 : -1);
      g.position.z = [0.5, 0.8, 0.5][i] + bu * 1.5;
      g.position.y = -bu * 0.1;
    });
    // ---- the cellar fills with porter during the cutaway ----
    const fiu = fillU(f);
    this.cellarBeer.scale.y = Math.max(0.02, fiu);
    this.cellarBeer.position.y = -2.35 + 1.2 * Math.max(0.02, fiu);
    this.cellarFoam.visible = fiu > 0.3;
    if (this.cellarFoam.visible) this.cellarFoam.position.y = -2.35 + 2.4 * fiu + 0.05;
    this.cellarFoamDots.forEach((d) => {
      d.visible = fiu > 0.3;
      if (d.visible) d.position.y = -2.35 + 2.4 * fiu + 0.1;
    });
    // ---- the soda bottle shakes, its cap pops at "soda" (1635f) ----
    const sdu = sodaU(f);
    const shaking = f >= 1523 && f < SODA;
    this.bottle.rotation.z = shaking ? Math.sin(f * 0.8) * 0.08 : 0;
    this.bottleCap.position.y = 0.74 + sdu * 1.5;
    this.bottleCap.rotation.z = sdu * 2;
    const foamU = sdu * (1 - smooth((f - (SODA + 15)) / 15));
    this.bottleFoam.scale.setScalar(Math.max(0.01, foamU));
    this.bottleFoam.visible = foamU > 0.02;
    // ---- the balloon swells, then pops at "balloon" (1910f) ----
    // (only exists in S6 — the analogy shot — never floating in the yard before that)
    const blu = balloonU(f);
    this.balloon.visible = id === 6 && f < BALLOON_W;
    if (this.balloon.visible) {
      const bs = 0.6 + 0.9 * blu;
      this.balloon.scale.setScalar(bs);
      this.balloon.position.y = BALLOON[1] + Math.sin(f * 0.05) * 0.15;
    }
    // ---- the coroner's verdict paper lifts at "coroner" (2003f) ----
    const pu = paperU(f);
    this.verdictPaper.position.y = 0.75 + pu * 0.5;
    this.verdictPaper.rotation.x = -0.4 - pu * 0.5;
    // ---- Crick's note: in his hand 30 ft away (S3c only) ----
    this.notePaper.visible = f >= 960 && f < 1053;
    // ---- buckets travel with the walkers (S8a); the scoop bucket dips (S8b) ----
    const inWalk = f >= 2302 && f < 2426;
    this.walkBuckets.forEach((g, k) => {
      const p = walkAt(f, k);
      g.visible = inWalk;
      if (!inWalk) return;
      g.position.set(p.x + 0.45, p.moving ? 0.75 + Math.sin(f * 0.4 + k) * 0.03 : 0.75, p.z + 0.1);
    });
    const inScoop = f >= 2426;
    this.scoopBucket.visible = inScoop;
    const scoop = scoopU(f);
    this.scoopBucket.position.set(0.9, 0.5 - scoop * 0.2, 13.1); // dips down as she scoops, stays at her hand
    this.scoopBucket.rotation.x = -scoop * 0.4; // tips forward into the gutter puddle
    const jug = this.root.getObjectByName("scoopJug");
    if (jug) jug.visible = inScoop;
    // ---- chimney smoke rises ----
    this.smoke.forEach((puff, i) => {
      const u = ((f * 0.008 + i * 0.25) % 1);
      puff.position.y = 7.5 + u * 4;
      puff.position.x = -9 + u * 1.2;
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
    void tau; void smooth; void clamp01; void D0; void STREET; void CRICK_HOME; void CRICK_FAR; void DESK; void BOTTLE; void GUTTERS; void SLIPPED; void CORONER_W; void crickRunAt;
    return focus;
  }
}
