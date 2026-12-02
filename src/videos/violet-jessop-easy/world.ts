// Violet Jessop — EASY-RENDER version (VioletJessopEasy, 720x1280, 30 fps, 2564 frames).
// The SEA (big blue plane with white foam lines), the DOCK/quay with MANY houses,
// trees and a park lawn, and FOUR ocean liners: the Olympic (docked, upright), the
// grey warship Hawke, the Titanic (night, iceberg beside her), the Carpathia (dawn
// rescue), and the Britannic (sinking stern-up, spinning propellers). Lifeboat 16
// lowers from Titanic's side, drifts beside Carpathia, then toward Britannic's
// propellers; the BABY bundle sits in Violet's arms in the boat (S4-S5a) until the
// mother takes it. THE CUTAWAY (S7): three small ships behind calm Violet on a
// sunny promenade. Green park grass (thin blades, NEVER green cones), round-canopy
// trees, many round boulders in the park, green hills on the horizon, a wide blue
// sky + many puff clouds. No DOF, no bloom, MSAA 0, shadow map 1024.
// Anti-flicker: grass / rocks / foam sit 0.02-0.1 m above their planes, never
// coplanar; the tilt / sink / lifeboat animations run over 87-350 f (no pop-in).
// Camera safety (Video 17 lesson): every tree trunk stands >= 5 m from every camera
// path, every camera stays >= 2 m from every ship hull. Verified by
// ~/cartoon-shorts-10/violet-jessop/check-clearance.py.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Batch, V, lam } from "./build";
import { ctex } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, D0, SHOTS, OLYMPIC, HAWKE, TITANIC, ICEBERG, CARPATHIA, BRITANNIC, MINI_SHIPS,
  camAt, V3, smooth, clamp01, ShotDef, lifeboatPos, britannicTilt, britannicSink,
  titanicList, titanicSink, explosionU, propellerAngle, COLLIDED, BABY, UNLUCKILY } from "./story";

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

/** a generic harbour building facade: warm base + dark window grid */
const buildingTex = (key: string, base: string) => {
  const t = ctex(key, 256, 256, (g) => {
    g.fillStyle = base; g.fillRect(0, 0, 256, 256);
    g.fillStyle = "#2a2f38";
    for (let y = 16; y < 256; y += 48) for (let x = 16; x < 256; x += 64) g.fillRect(x, y, 32, 28);
    g.fillStyle = "rgba(0,0,0,0.12)";
    for (let y = 0; y < 256; y += 48) g.fillRect(0, y + 44, 256, 2);
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 4);
  return t;
};
/** grey dock stone with speckles + expansion joints */
const dockTex = () => ctex("dockStone", 512, 512, (g) => {
  g.fillStyle = "#8a8a86"; g.fillRect(0, 0, 512, 512);
  let s = 17; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 1200; i++) {
    g.fillStyle = rnd() < 0.5 ? `rgba(40,40,42,${0.15 + rnd() * 0.25})` : `rgba(170,170,165,${0.1 + rnd() * 0.2})`;
    g.beginPath(); g.arc(rnd() * 512, rnd() * 512, 0.8 + rnd() * 2, 0, Math.PI * 2); g.fill();
  }
  g.fillStyle = "rgba(40,40,42,0.5)";
  for (let i = 0; i <= 512; i += 128) { g.fillRect(i, 0, 2, 512); g.fillRect(0, i, 512, 2); }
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

/** deterministic hash in [0, 1) */
const hh = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

/** an ocean liner: black hull + red waterline stripe, white superstructure,
 *  FOUR buff-yellow funnels with black tops (the real Olympic-class look), two
 *  masts. Length along x, beam along z. Reads as a liner in 1 s. */
function buildLiner(len: number, beam: number, funnels: number) {
  const g = new THREE.Group();
  const black = twoTone(new THREE.MeshLambertMaterial({ color: "#1a1d22" }), 0.15);
  const red = twoTone(new THREE.MeshLambertMaterial({ color: "#8c2f2a" }), 0.15);
  const white = twoTone(new THREE.MeshLambertMaterial({ color: "#f4f1ea" }), 0.15);
  const buff = twoTone(new THREE.MeshLambertMaterial({ color: "#d8a95f" }), 0.15);
  const wood = twoTone(new THREE.MeshLambertMaterial({ color: "#a8724a" }), 0.15);
  // hull: black box + red boot-top stripe at the waterline + wooden deck
  const hull = new THREE.Mesh(new THREE.BoxGeometry(len, 3.5, beam), black);
  hull.position.y = 1.75; hull.castShadow = hull.receiveShadow = true;
  g.add(hull);
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(len + 0.05, 0.5, beam + 0.05), red);
  stripe.position.y = 0.6;
  g.add(stripe);
  const deck = new THREE.Mesh(new THREE.BoxGeometry(len * 0.98, 0.15, beam * 0.96), wood);
  deck.position.y = 3.55;
  g.add(deck);
  // bow: a tapered wedge at the -x end (a squashed cone, 4 segments, rotated)
  const bowGeo = new THREE.ConeGeometry(beam / 2, len * 0.18, 4, 1);
  bowGeo.rotateZ(Math.PI / 2); bowGeo.rotateY(Math.PI / 4); bowGeo.scale(1, 1, 1);
  const bow = new THREE.Mesh(bowGeo, black);
  bow.position.set(-len / 2 - len * 0.09, 1.75, 0); bow.scale.set(1, 3.5 / (beam / 2), 1); bow.castShadow = true;
  g.add(bow);
  // white superstructure: two stacked decks
  const sup1 = new THREE.Mesh(new THREE.BoxGeometry(len * 0.72, 1.3, beam * 0.82), white);
  sup1.position.set(-len * 0.02, 4.3, 0); sup1.castShadow = true;
  g.add(sup1);
  const sup2 = new THREE.Mesh(new THREE.BoxGeometry(len * 0.5, 1.1, beam * 0.7), white);
  sup2.position.set(-len * 0.02, 5.5, 0); sup2.castShadow = true;
  g.add(sup2);
  // funnels: buff yellow with black tops, evenly spaced along the deck
  for (let i = 0; i < funnels; i++) {
    const fx = -len * 0.24 + (i * len * 0.48) / Math.max(1, funnels - 1);
    const fun = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 3.0, 14), buff);
    fun.position.set(fx, 7.4, 0); fun.castShadow = true;
    g.add(fun);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.5, 14), black);
    top.position.set(fx, 8.8, 0);
    g.add(top);
  }
  // masts fore + aft with a small lookout platform
  for (const mx of [-len * 0.42, len * 0.42]) {
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 6, 8), wood);
    mast.position.set(mx, 6.5, 0); mast.castShadow = true;
    g.add(mast);
  }
  return g;
}

/** a grey warship (HMS Hawke): smaller, grey hull, one funnel, one mast, a gun turret */
function buildWarship(len: number, beam: number) {
  const g = new THREE.Group();
  const grey = twoTone(new THREE.MeshLambertMaterial({ color: "#7a8288" }), 0.15);
  const dark = twoTone(new THREE.MeshLambertMaterial({ color: "#2a2f38" }), 0.15);
  const hull = new THREE.Mesh(new THREE.BoxGeometry(len, 2.6, beam), grey);
  hull.position.y = 1.3; hull.castShadow = hull.receiveShadow = true;
  g.add(hull);
  const bowGeo = new THREE.ConeGeometry(beam / 2, len * 0.2, 4, 1);
  bowGeo.rotateZ(Math.PI / 2); bowGeo.rotateY(Math.PI / 4);
  const bow = new THREE.Mesh(bowGeo, grey);
  bow.position.set(-len / 2 - len * 0.1, 1.3, 0); bow.scale.set(1, 2.6 / (beam / 2), 1); bow.castShadow = true;
  g.add(bow);
  const deck = new THREE.Mesh(new THREE.BoxGeometry(len * 0.7, 0.9, beam * 0.8), grey);
  deck.position.set(0, 3.0, 0); deck.castShadow = true;
  g.add(deck);
  const fun = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 2.4, 12), dark);
  fun.position.set(0, 4.6, 0); fun.castShadow = true;
  g.add(fun);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 5, 8), dark);
  mast.position.set(-len * 0.32, 5.5, 0);
  g.add(mast);
  const turret = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.8, 0.8, 12), dark);
  turret.position.set(len * 0.32, 3.6, 0);
  g.add(turret);
  return g;
}

/** a wooden lifeboat: brown hull, white interior, bench slats */
function buildLifeboat() {
  const g = new THREE.Group();
  const brown = twoTone(new THREE.MeshLambertMaterial({ color: "#8a5a3c" }), 0.15);
  const white = twoTone(new THREE.MeshLambertMaterial({ color: "#f4f1ea" }), 0.15);
  const hull = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.7, 1.3), brown);
  hull.position.y = 0.35; hull.castShadow = hull.receiveShadow = true;
  g.add(hull);
  const inner = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.15, 1.1), white);
  inner.position.y = 0.62;
  g.add(inner);
  for (const bx of [-1, 0, 1]) {
    const bench = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.08, 1.1), white);
    bench.position.set(bx, 0.68, 0);
    g.add(bench);
  }
  // bow + stern points (small wedges)
  for (const s of [-1, 1]) {
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.65, 0.6, 4, 1), brown);
    tip.rotation.z = s * Math.PI / 2; tip.rotation.y = Math.PI / 4;
    tip.position.set(s * 1.85, 0.35, 0); tip.scale.set(1, 1, 0.7);
    g.add(tip);
  }
  return g;
}

/** a park bench: wooden seat + back + dark legs */
function buildBench() {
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
  return g;
}

/** a small harbour lighthouse: white tower with red bands + lamp room */
function buildLighthouse() {
  const g = new THREE.Group();
  const white = twoTone(new THREE.MeshLambertMaterial({ color: "#f4f1ea" }), 0.15);
  const red = twoTone(new THREE.MeshLambertMaterial({ color: "#c8323a" }), 0.15);
  const dark = twoTone(new THREE.MeshLambertMaterial({ color: "#2a2f38" }), 0.15);
  const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.3, 9, 14), white);
  tower.position.y = 4.5; tower.castShadow = true;
  g.add(tower);
  for (const by of [2.5, 6.5]) {
    const band = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 1.12, 1.2, 14), red);
    band.position.y = by;
    g.add(band);
  }
  const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 1.2, 12), dark);
  lamp.position.y = 9.6;
  g.add(lamp);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.9, 1.0, 12), red);
  cap.position.y = 10.7;
  g.add(cap);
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
  private olympic: THREE.Group;
  private hawke: THREE.Group;
  private titanic: THREE.Group;
  private carpathia: THREE.Group;
  private britannic: THREE.Group;
  private propeller: THREE.Group;
  private explosion: THREE.Mesh;
  private gash: THREE.Mesh;
  private iceberg: THREE.Group;
  private miniShips: THREE.Group;
  private lifeboat: THREE.Group;
  private bundle: THREE.Group;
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
    // ---- a second, NEARER ring of 8 clouds (220-340 m, y 55-85) — QA stills
    // showed the sky nearly empty: the far ring (500 m) puts at most 1 cloud in
    // a 9:16 frame's ~30 deg horizontal FOV. The near ring fills the sky. ----
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.9, d = 220 + (i % 3) * 60;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: cloudTex, transparent: true, opacity: 0.95, depthWrite: false, fog: false }));
      const w = 60 + (i % 3) * 20;
      m.position.set(Math.cos(a) * d, 55 + (i % 3) * 15, Math.sin(a) * d); m.scale.set(w, w / 2, 1);
      m.layers.set(NOINK);
      this.clouds.push(m); R.add(m);
    }

    // ---- static world: the SEA, the DOCK, the park lawn ----
    const b = new Batch();
    M.sea = lam("vjSea", () => ({ color: "#2a6fb5" }));
    M.seaDeep = lam("vjSeaDeep", () => ({ color: "#1d4f86" }));
    M.dock = lam("vjDock", () => ({ map: dockTex() }));
    M.parkGrass = lam("vjParkGrass", () => ({ color: "#4a8a3a" }));
    M.hill = lam("vjHill", () => ({ color: "#3d7a30" }));
    M.hillDark = lam("vjHillDark", () => ({ color: "#2f5f26" }));
    b.add(quadUp(-160, 160, -160, -5, 60, 30), M.sea); // the sea y=0
    b.add(quadUp(-160, 160, -160, -90, 60, 14, -0.08), M.seaDeep); // deeper blue far out, 0.08 below
    b.add(quadUp(-90, 90, -5, 45, 40, 12, 0.05), M.dock); // the quay, raised 0.05
    b.add(quadUp(-60, -35, 15, 45, 6, 7, 0.06), M.parkGrass); // park lawn, raised 0.06
    // white foam lines on the sea (thin quads, 0.02 above the water — never coplanar)
    const foamMat = lam("vjFoam", () => ({ color: "#eef6ff" }));
    const foamSpots: [number, number, number, number][] = [
      [-40, -12, 30, 0.5], [20, -18, 26, 0.5], [-10, -60, 40, 0.6], [35, -45, 30, 0.5],
      [-60, -35, 34, 0.5], [55, -25, 28, 0.5], [0, -80, 44, 0.6], [-25, -100, 36, 0.6],
    ];
    for (const [fx, fz, fl, fw] of foamSpots) b.add(quadUp(fx - fl / 2, fx + fl / 2, fz - fw / 2, fz + fw / 2, 8, 1, 0.02), foamMat);
    // green hills on the horizon (flattened spheres)
    const hillSpots: [number, number, number, number, number][] = [
      [-70, -110, 40, 8, 18], [70, -115, 45, 10, 20], [0, -130, 60, 11, 22], [-110, 20, 35, 7, 16], [110, 10, 38, 8, 18],
      [-90, 60, 35, 7, 16], [90, 60, 40, 8, 18],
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

    // ---- THE SHIPS ----
    // Olympic: 42 m liner at the dock, upright
    this.olympic = buildLiner(42, 6, 4);
    this.olympic.position.set(OLYMPIC[0], OLYMPIC[1], OLYMPIC[2]);
    R.add(this.olympic);
    // Hawke: 16 m grey warship, angled toward Olympic (bow pointing at her side)
    this.hawke = buildWarship(16, 4);
    this.hawke.position.set(HAWKE[0], HAWKE[1], HAWKE[2]);
    this.hawke.rotation.y = -0.5;
    R.add(this.hawke);
    // the GASH in Olympic's side: a dark torn quad on the hull near Hawke's bow
    this.gash = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 2.2),
      new THREE.MeshBasicMaterial({ color: "#0d0d10", side: THREE.DoubleSide }));
    this.gash.position.set(10.5, 1.8, -26.9);
    this.gash.rotation.y = 0;
    R.add(this.gash);
    // Titanic: 42 m liner at night
    this.titanic = buildLiner(42, 6, 4);
    this.titanic.position.set(TITANIC[0], TITANIC[1], TITANIC[2]);
    R.add(this.titanic);
    // Carpathia: 26 m liner, dawn rescue
    this.carpathia = buildLiner(26, 5, 2);
    this.carpathia.position.set(CARPATHIA[0], CARPATHIA[1], CARPATHIA[2]);
    this.carpathia.rotation.y = 0.35;
    R.add(this.carpathia);
    // Britannic: 42 m liner, sinking stern-up (tilt + sink animated in update())
    this.britannic = buildLiner(42, 6, 4);
    this.britannic.position.set(BRITANNIC[0], BRITANNIC[1], BRITANNIC[2]);
    R.add(this.britannic);
    // Britannic's PROPELLERS: 3 blades at the stern (local +x end), spinning
    {
      const prop = new THREE.Group();
      const steel = twoTone(new THREE.MeshLambertMaterial({ color: "#8a7a4a" }), 0.15);
      for (let i = 0; i < 3; i++) {
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.3, 0.45), steel);
        blade.position.y = 0.65;
        const holder = new THREE.Group();
        holder.rotation.x = (i / 3) * Math.PI * 2;
        holder.add(blade);
        prop.add(holder);
      }
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.5, 10), steel);
      hub.rotation.z = Math.PI / 2;
      prop.add(hub);
      prop.position.set(20.5, 0.8, 0);
      this.propeller = prop;
      this.britannic.add(prop);
    }
    // the mine EXPLOSION flash: a bright orange sphere at Britannic's midship
    this.explosion = new THREE.Mesh(new THREE.SphereGeometry(3, 16, 12),
      new THREE.MeshBasicMaterial({ color: "#ffb347", transparent: true, opacity: 0.9 }));
    this.explosion.position.set(0, 4, 0);
    this.explosion.visible = false;
    this.britannic.add(this.explosion);
    // the ICEBERG: three merged white rounded mounds
    {
      const ice = new THREE.Group();
      const iceMat = twoTone(new THREE.MeshLambertMaterial({ color: "#eef6ff" }), 0.15);
      const mounds: [number, number, number, number][] = [[0, 2.2, 0, 3.2], [-2.5, 1.4, 0.8, 2.2], [2.4, 1.6, -0.6, 2.4]];
      for (const [ix, iy, iz, ir] of mounds) {
        const m = new THREE.Mesh(new THREE.SphereGeometry(ir, 14, 10), iceMat);
        m.position.set(ix, iy, iz); m.scale.y = 0.85; m.castShadow = true;
        ice.add(m);
      }
      ice.position.set(ICEBERG[0], ICEBERG[1], ICEBERG[2]);
      this.iceberg = ice;
      R.add(ice);
    }
    // THREE MINI SHIPS (S7 cutaway): small liners in a row on the sea
    {
      const minis = new THREE.Group();
      MINI_SHIPS.forEach(([mx, _my, mz], i) => {
        const mini = buildLiner(12, 2.2, 2);
        mini.position.set(mx, 0, mz);
        mini.rotation.y = (i - 1) * 0.12;
        minis.add(mini);
      });
      this.miniShips = minis;
      R.add(minis);
    }
    // LIFEBOAT 16 (animated in update())
    this.lifeboat = buildLifeboat();
    R.add(this.lifeboat);
    // THE BABY bundle: a white swaddled bundle + a tiny head, at Violet's arms
    {
      const bundle = new THREE.Group();
      const cloth = twoTone(new THREE.MeshLambertMaterial({ color: "#f4f1ea" }), 0.15);
      const skin = twoTone(new THREE.MeshLambertMaterial({ color: "#f0c8a0" }), 0.15);
      const wrap = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), cloth);
      wrap.scale.set(1.4, 0.8, 1);
      bundle.add(wrap);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), skin);
      head.position.set(0.18, 0.12, 0.08);
      bundle.add(head);
      this.bundle = bundle;
      R.add(bundle);
    }

    // ---- the ring of harbour buildings around the dock (heights 8-14 m) ----
    {
      const cream = lam("vjBldCream", () => ({ map: buildingTex("bldCream", "#d8c8a8") }));
      const brick = lam("vjBldBrick", () => ({ map: buildingTex("bldBrick", "#a85f45") }));
      const grey = lam("vjBldGrey", () => ({ map: buildingTex("bldGrey", "#9a9a92") }));
      const mats = [cream, brick, grey];
      const buildings: [number, number, number, number, number][] = [
        // x, z, w, d, h — all >= 5 m from every camera path
        [-32, 12, 10, 9, 12], [32, 12, 11, 10, 14], [-45, 8, 10, 8, 10], [45, 8, 10, 10, 12],
        [-32, 30, 9, 9, 9], [35, 28, 11, 10, 11], [-55, 30, 10, 10, 13], [55, 28, 10, 9, 10],
        [-60, 5, 12, 10, 14], [62, 5, 10, 10, 12], [-70, 20, 10, 9, 11], [70, 20, 10, 10, 13],
      ];
      buildings.forEach(([x, z, w, d, h], i) => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats[i % 3]);
        m.position.set(x, h / 2, z);
        m.castShadow = m.receiveShadow = true;
        R.add(m);
      });
      // red tile roofs on the harbour buildings (flat pyramids, round look)
      const roofMat = twoTone(new THREE.MeshLambertMaterial({ color: "#b8644f" }), 0.15);
      buildings.forEach(([x, z, w, d, h]) => {
        const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.72, 2.2, 4), roofMat);
        roof.position.set(x, h + 1.1, z); roof.rotation.y = Math.PI / 4; roof.castShadow = true;
        R.add(roof);
      });
    }

    // ---- the lighthouse at the harbour mouth ----
    {
      const light = buildLighthouse();
      light.position.set(58, 0.05, -2);
      R.add(light);
    }

    // ---- dock benches ----
    {
      const bench1 = buildBench();
      bench1.position.set(-30, 0.05, 20); bench1.rotation.y = Math.PI;
      R.add(bench1);
      const bench2 = buildBench();
      bench2.position.set(30, 0.05, 20); bench2.rotation.y = Math.PI;
      R.add(bench2);
    }

    // ---- grass: REAL GREEN GRASS — thin blades standing from the ground, varied
    // height and green, dense tufts, never cones/pyramids (park lawn only) ----
    {
      const pos: number[] = [], col: number[] = [];
      let seed = 7;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const inPark = (x: number, z: number) => x > -60 && x < -35 && z > 15 && z < 45;
      const greens = ["#3d8a2f", "#4a9a35", "#2f7a28", "#57a83e", "#6ab84a"].map((c) => new THREE.Color(c));
      const blade = (x: number, z: number) => {
        const h = 0.3 + rnd() * 0.45, w = 0.03 + rnd() * 0.025;
        const a = rnd() * Math.PI * 2, lean = 0.1 + rnd() * 0.22;
        const lx = Math.cos(a) * lean, lz = Math.sin(a) * lean;
        const px = -Math.sin(a), pz = Math.cos(a);
        const c = greens[Math.floor(rnd() * greens.length)];
        const base = new THREE.Color(c).multiplyScalar(0.72), tip = new THREE.Color(c).multiplyScalar(1.18);
        const v = (vx: number, vy: number, vz: number, cc: THREE.Color) => { pos.push(vx, vy, vz); col.push(cc.r, cc.g, cc.b); };
        v(x - px * w / 2, 0.07, z - pz * w / 2, base);
        v(x + px * w / 2, 0.07, z + pz * w / 2, base);
        v(x + lx, 0.07 + h, z + lz, tip);
      };
      for (let i = 0; i < 260; i++) {
        const x = -60 + rnd() * 25, z = 15 + rnd() * 30;
        if (!inPark(x, z)) continue;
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
      // green bushes: flattened green spheres, scattered in the park
      const bushParts: THREE.BufferGeometry[] = [];
      let seed2 = 55;
      const rnd2 = () => { seed2 = (seed2 * 16807) % 2147483647; return seed2 / 2147483647; };
      for (let i = 0; i < 10; i++) {
        const x = -58 + rnd2() * 21, z = 17 + rnd2() * 26;
        const s = new THREE.SphereGeometry(0.4 + rnd2() * 0.35, 10, 8);
        s.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.07, z), new THREE.Quaternion(), new THREE.Vector3(1, 0.5, 1)));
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
        // park trees
        [-52, 30, 5.5], [-44, 30, 5.5],
        [-56, 18, 5.0], [-40, 20, 5.2], [-58, 38, 5.0], [-38, 42, 5.4], [-56, 40, 5.0], [-48, 42, 5.2],
        // dock edge trees (along the quay, |x| >= 22, well clear of the cameras)
        [-24, 16, 4.2], [24, 16, 4.2], [-26, 34, 4.0], [26, 34, 4.0], [-28, 42, 4.4], [28, 42, 4.4],
      ];
      spots.forEach(([x, z, h], i) => addTree(trunks, leaves, x, z, h, i * 2.3 + 4));
      // far tree line — ON LAND only: the dock ends at z=45 and the sea starts at
      // z=-5, so far trees sit at the harbour's far corners, never in the sea or the void
      const farSpots: [number, number, number][] = [
        [-70, 10, 6.0], [70, 10, 5.5], [-75, 25, 6.5], [75, 25, 6.0], [-70, 40, 5.5], [70, 40, 6.0],
      ];
      farSpots.forEach(([x, z, h], i) => addTree(trunks, leaves, x, z, h, i * 3.3 + 5));
      const trunkMat = twoTone(new THREE.MeshLambertMaterial({ color: "#6e4b33" }), 0.15);
      const leafMat = twoTone(new THREE.MeshLambertMaterial({ color: "#3d8a2f" }), 0.15);
      const tm = new THREE.Mesh(mergeGeometries(trunks)!, trunkMat);
      const lm = new THREE.Mesh(mergeGeometries(leaves)!, leafMat);
      tm.castShadow = lm.castShadow = true; tm.receiveShadow = lm.receiveShadow = true;
      R.add(tm, lm);
    }

    // ---- rocks: grey flattened boulders in the park + on the quay edge, raised 0.06 ----
    {
      const parts: THREE.BufferGeometry[] = [];
      const spots: [number, number, number][] = [
        [-55, 22, 0.5], [-42, 24, 0.4], [-57, 35, 0.6], [-40, 38, 0.45], [-50, 44, 0.5], [-46, 18, 0.4],
        [-20, 2, 0.5], [20, 2, 0.45], [-14, 44, 0.5], [14, 44, 0.4],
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
      // dim the clouds at night so a bright puff does not read as a second moon
      (m2.material as THREE.MeshBasicMaterial).opacity = s.light === "night" ? 0.35 : 0.95;
    }
    // ---- THE SHIPS: each appears only in its own beat (no teleporting) ----
    this.olympic.visible = id === 2 || id === 3;
    this.hawke.visible = id === 3;
    this.gash.visible = id === 3 && f >= COLLIDED;
    this.titanic.visible = id === 4;
    this.titanic.rotation.x = titanicList(f);
    this.titanic.position.y = titanicSink(f);
    this.carpathia.visible = id === 5;
    // Britannic: in the hook (S1) she is ALREADY sinking stern-up (a flash-forward);
    // in S6 the tilt + sink animate from the mine.
    this.britannic.visible = id === 1 || id === 6;
    this.britannic.rotation.z = id === 1 ? 0.32 : britannicTilt(f);
    this.britannic.position.y = id === 1 ? -1.5 : britannicSink(f);
    // the propellers spin (fast once the lifeboat drifts toward them); the mine flash
    this.propeller.rotation.x = propellerAngle(f);
    const eu = explosionU(f);
    this.explosion.visible = id === 6 && eu > 0;
    this.explosion.scale.setScalar(0.5 + 2.5 * eu);
    (this.explosion.material as THREE.MeshBasicMaterial).opacity = 0.9 * eu;
    // the iceberg (S4 night only) and the three mini ships (S7 cutaway only)
    this.iceberg.visible = id === 4;
    this.miniShips.visible = id === 7;
    // ---- LIFEBOAT 16: lowers from Titanic's side, beside Carpathia, toward the
    // propellers, golden echo — with a gentle bob, never a pop ----
    const showBoat = id === 4 || id === 5 || id === 6 || id === 9;
    this.lifeboat.visible = showBoat;
    if (showBoat) {
      const b = lifeboatPos(f);
      this.lifeboat.position.set(b.x, b.y + 0.05 * Math.sin(f * 0.06), b.z);
      this.lifeboat.rotation.z = 0.03 * Math.sin(f * 0.05);
      this.lifeboat.rotation.x = 0.02 * Math.sin(f * 0.04 + 1);
    }
    // ---- THE BABY bundle: in Violet's arms in the lifeboat (S4 from "baby", S5a
    // until the mother takes it at f1412), then gone ----
    const showBundle = (id === 4 && f >= BABY) || (id === 5 && f < 1412);
    this.bundle.visible = showBundle;
    if (showBundle) {
      const b = lifeboatPos(f);
      // in front of Violet's card (z +0.75) and low at her lap/chest (y +1.05) so
      // the white bundle reads clearly against her torso — QA still f1139 could
      // not make it out at (y +1.15, z +0.55), half-hidden behind her card's head.
      // x follows Violet's seat in the boat (b.x +0.45).
      this.bundle.position.set(b.x + 0.3, b.y + 1.05, b.z + 0.75);
      this.bundle.rotation.z = 0.05 * Math.sin(f * 0.06);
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
    void tau; void smooth; void clamp01; void D0;
    return focus;
  }
}
