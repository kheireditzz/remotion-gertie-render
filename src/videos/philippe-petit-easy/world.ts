// Philippe Petit 1974 — EASY-RENDER version (PhilippePetitEasy, 720x1280, 30 fps, 2435 frames).
// The Twin Towers (two identical 40 m grey towers with vertical window strips, the
// North Tower with its antenna), the WIRE strung between them at y=38, the balancing
// POLE (a 3D cylinder at Petit's hands, tilting), the plaza + street below with MANY
// New Yorkers looking up, yellow taxis, ring of NYC buildings, and Central Park at
// (-48,0,30) with a LOW wire between two trees for S7. THE CUTAWAY (S6): the wire
// close-up — Petit's feet on the sagging wire + the pole dipping. The fishing line
// grows across the gap at "arrow" (815f, S3 night) and the steel cable is hauled
// after it; the wire is strung at dawn (1042f). Green park grass (thin blades, NEVER
// green cones), round-canopy trees, many round boulders in the park, green hills on
// the horizon, a wide blue sky + many puff clouds. No DOF, no bloom, MSAA 0,
// shadow map 1024.
// Anti-flicker: grass / rocks / paths sit 0.05-0.1 m above the ground plane, never
// coplanar; the line / cable / wire / pole animations run over 20-80 f (no pop-in).
// Camera safety (Video 17 lesson): every tree trunk stands >= 5 m from every camera
// path, every camera stays >= 2 m from every tower face. Verified by
// ~/cartoon-shorts-10/philippe-petit/check-clearance.py.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Batch, V, lam } from "./build";
import { ctex } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, D0, SHOTS, NORTH, SOUTH, TOWER_H, WIRE_Y, PARK, LOW_WIRE_Y,
  camAt, V3, smooth, clamp01, ShotDef, lineU, cableU, petitWire, petitPose, poleTilt,
  DAWN, UNLUCKILY } from "./story";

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

/** the Twin Towers' facade: light grey aluminium with narrow vertical window
 *  strips (the real WTC look) + faint horizontal floor lines */
const towerTex = () => {
  const t = ctex("towerWin", 256, 512, (g) => {
    g.fillStyle = "#b8bcc0"; g.fillRect(0, 0, 256, 512);
    g.fillStyle = "#2a2f38";
    for (let x = 8; x < 256; x += 32) g.fillRect(x, 0, 14, 512); // vertical window strips
    g.fillStyle = "rgba(140,146,154,0.6)";
    for (let y = 0; y < 512; y += 32) g.fillRect(0, y, 256, 2); // floor lines
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 6);
  return t;
};
/** a generic NYC building facade: warm base + dark window grid */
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
/** grey asphalt with speckles + expansion joints */
const asphaltTex = () => ctex("asphalt", 512, 512, (g) => {
  g.fillStyle = "#3d3d40"; g.fillRect(0, 0, 512, 512);
  let s = 17; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 1200; i++) {
    g.fillStyle = rnd() < 0.5 ? `rgba(20,20,22,${0.15 + rnd() * 0.25})` : `rgba(110,110,115,${0.1 + rnd() * 0.2})`;
    g.beginPath(); g.arc(rnd() * 512, rnd() * 512, 0.8 + rnd() * 2, 0, Math.PI * 2); g.fill();
  }
  g.fillStyle = "rgba(20,20,22,0.5)";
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
/** cylinder (beam) between two points */
function beamBetween(a: THREE.Vector3, b: THREE.Vector3, r: number) {
  const d = new THREE.Vector3().subVectors(b, a), len = d.length();
  const g = new THREE.CylinderGeometry(r, r, len, 8);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5), q, new THREE.Vector3(1, 1, 1)));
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

/** a yellow NYC taxi: round-ish body (box + cabin + dark window band), 4 round
 *  wheels, roof sign. Real taxis are boxy but smooth — the wheels are ROUND and
 *  touch the ground, the body has a shadow. */
function buildTaxi() {
  const g = new THREE.Group();
  const yellow = twoTone(new THREE.MeshLambertMaterial({ color: "#ffc72c" }), 0.15);
  const dark = twoTone(new THREE.MeshLambertMaterial({ color: "#1a1d22" }), 0.15);
  const white = twoTone(new THREE.MeshLambertMaterial({ color: "#f4f1ea" }), 0.15);
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.55, 4.0), yellow);
  body.position.y = 0.6; body.castShadow = true;
  g.add(body);
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.5, 2.0), yellow);
  cabin.position.set(0, 1.1, -0.2); cabin.castShadow = true;
  g.add(cabin);
  const windows = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.38, 2.02), dark);
  windows.position.set(0, 1.12, -0.2);
  g.add(windows);
  const sign = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.14, 0.3), white);
  sign.position.set(0, 1.42, -0.2);
  g.add(sign);
  const wheelGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.2, 16);
  wheelGeo.rotateZ(Math.PI / 2);
  for (const [wx, wz] of [[-0.85, 1.3], [0.85, 1.3], [-0.85, -1.3], [0.85, -1.3]] as [number, number][]) {
    const wheel = new THREE.Mesh(wheelGeo, dark);
    wheel.position.set(wx, 0.32, wz); wheel.castShadow = true;
    g.add(wheel);
  }
  const bumperF = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.18, 0.15), dark);
  bumperF.position.set(0, 0.42, 2.05);
  g.add(bumperF);
  const bumperB = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.18, 0.15), dark);
  bumperB.position.set(0, 0.42, -2.05);
  g.add(bumperB);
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
  private wire: THREE.Mesh;
  private line: THREE.Mesh;
  private pole: THREE.Mesh;
  private lowWire: THREE.Mesh;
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

    // ---- static world: asphalt ground, the plaza, the park lawn ----
    const b = new Batch();
    M.asphalt = lam("ppAsphalt", () => ({ map: asphaltTex() }));
    M.plaza = lam("ppPlaza", () => ({ color: "#9a9a98" }));
    M.parkGrass = lam("ppParkGrass", () => ({ color: "#4a8a3a" }));
    M.hill = lam("ppHill", () => ({ color: "#3d7a30" }));
    M.hillDark = lam("ppHillDark", () => ({ color: "#2f5f26" }));
    b.add(quadUp(-90, 90, -90, 110, 40, 60), M.asphalt); // asphalt ground y=0
    b.add(quadUp(-22, 22, -28, 14, 10, 10, 0.05), M.plaza); // the WTC plaza, raised 0.05
    b.add(quadUp(-60, -35, 15, 45, 6, 7, 0.05), M.parkGrass); // Central Park lawn, raised 0.05
    // yellow centre line on the street in front of the plaza
    const lineMat = lam("ppLine", () => ({ color: "#ffc72c" }));
    b.add(quadUp(-30, 30, 19.8, 20.2, 12, 1, 0.02), lineMat);
    // ---- green hills on the horizon (flattened spheres) ----
    const hillSpots: [number, number, number, number, number][] = [
      [-70, -70, 40, 8, 18], [70, -75, 45, 10, 20], [0, -95, 60, 11, 22], [-90, 10, 35, 7, 16], [90, 0, 38, 8, 18],
      [-60, 60, 35, 7, 16], [60, 65, 40, 8, 18],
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

    // ---- THE TWIN TOWERS: two identical 10x10x40 m grey towers with vertical
    // window strips (the real WTC look). North Tower (-9) has the antenna. ----
    {
      const towerMat = lam("ppTower", () => ({ map: towerTex() }));
      const roofMat = twoTone(new THREE.MeshLambertMaterial({ color: "#6a6e74" }), 0.15);
      const darkMat = twoTone(new THREE.MeshLambertMaterial({ color: "#2a2f38" }), 0.15);
      const redMat = twoTone(new THREE.MeshLambertMaterial({ color: "#c8323a" }), 0.15);
      for (const [tx, tz] of [[NORTH[0], NORTH[2]], [SOUTH[0], SOUTH[2]]] as [number, number][]) {
        const tower = new THREE.Mesh(new THREE.BoxGeometry(10, TOWER_H, 10), towerMat);
        tower.position.set(tx, TOWER_H / 2, tz);
        tower.castShadow = tower.receiveShadow = true;
        R.add(tower);
        // flat roof cap + parapet rim
        const cap = new THREE.Mesh(new THREE.BoxGeometry(10.2, 0.3, 10.2), roofMat);
        cap.position.set(tx, TOWER_H + 0.15, tz); cap.castShadow = true;
        R.add(cap);
        for (const [px, pz, pw, pd] of [[0, -5, 10.2, 0.25], [0, 5, 10.2, 0.25], [-5, 0, 0.25, 10.2], [5, 0, 0.25, 10.2]] as [number, number, number, number][]) {
          const rim = new THREE.Mesh(new THREE.BoxGeometry(pw, 0.5, pd), roofMat);
          rim.position.set(tx + px, TOWER_H + 0.5, tz + pz); rim.castShadow = true;
          R.add(rim);
        }
        // roof structures: elevator housing + vents
        const housing = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.6, 2.2), darkMat);
        housing.position.set(tx - 2, TOWER_H + 1.1, tz - 2); housing.castShadow = true;
        R.add(housing);
        const vent = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), darkMat);
        vent.position.set(tx + 2.5, TOWER_H + 0.8, tz + 2.5); vent.castShadow = true;
        R.add(vent);
        // cable anchor block where the wire is tied on the roof edge
        const anchor = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.4, 0.6), darkMat);
        anchor.position.set(tx + (tx < 0 ? 4.6 : -4.6), TOWER_H + 0.5, tz);
        R.add(anchor);
      }
      // the North Tower antenna (the real North Tower had one)
      const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 6, 10), darkMat);
      antenna.position.set(NORTH[0], TOWER_H + 3.3, NORTH[2]); antenna.castShadow = true;
      R.add(antenna);
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), redMat);
      tip.position.set(NORTH[0], TOWER_H + 6.4, NORTH[2]);
      R.add(tip);
    }

    // ---- the ring of NYC buildings around the plaza (heights 8-22 m) ----
    {
      const cream = lam("ppBldCream", () => ({ map: buildingTex("bldCream", "#d8c8a8") }));
      const brick = lam("ppBldBrick", () => ({ map: buildingTex("bldBrick", "#a85f45") }));
      const grey = lam("ppBldGrey", () => ({ map: buildingTex("bldGrey", "#9a9a92") }));
      const mats = [cream, brick, grey];
      const buildings: [number, number, number, number, number][] = [
        // x, z, w, d, h — all >= 5 m from every camera path
        [-30, -35, 10, 10, 12], [30, -35, 12, 10, 15], [-45, -10, 10, 8, 10], [45, -5, 10, 10, 18],
        [-32, 12, 9, 9, 9], [35, 25, 11, 10, 12], [-20, 40, 10, 10, 14], [25, 45, 10, 9, 10],
        [-55, -30, 12, 10, 20], [55, -25, 10, 10, 16], [0, -55, 14, 10, 22], [-60, 5, 10, 9, 14], [60, 15, 10, 10, 12],
      ];
      buildings.forEach(([x, z, w, d, h], i) => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats[i % 3]);
        m.position.set(x, h / 2, z);
        m.castShadow = m.receiveShadow = true;
        R.add(m);
      });
    }

    // ---- yellow taxis parked at the street edges ----
    {
      const taxi1 = buildTaxi();
      taxi1.position.set(-20, 0, 12); taxi1.rotation.y = Math.PI;
      R.add(taxi1);
      const taxi2 = buildTaxi();
      taxi2.position.set(20, 0, 16); taxi2.rotation.y = Math.PI;
      R.add(taxi2);
    }

    // ---- park benches ----
    {
      const bench1 = buildBench();
      bench1.position.set(-50, 0.05, 38); bench1.rotation.y = Math.PI;
      R.add(bench1);
      const bench2 = buildBench();
      bench2.position.set(-42, 0.05, 22); bench2.rotation.y = Math.PI * 0.5;
      R.add(bench2);
    }

    // ---- THE HIGH WIRE (steel cable, r=0.035) between the towers at y=38 ----
    {
      const steel = twoTone(new THREE.MeshLambertMaterial({ color: "#9aa0a8" }), 0.15);
      const wireGeo = new THREE.CylinderGeometry(0.035, 0.035, 8, 8);
      wireGeo.rotateZ(Math.PI / 2);
      this.wire = new THREE.Mesh(wireGeo, steel);
      this.wire.position.set(0, WIRE_Y, -20);
      R.add(this.wire);
      // the thin fishing line that grows across the gap at night (S3 only) —
      // radius 0.03 so it reads on screen at 8 m (the 0.012 line was invisible)
      const lineGeo = new THREE.CylinderGeometry(0.05, 0.05, 8, 6);
      lineGeo.rotateZ(Math.PI / 2);
      this.line = new THREE.Mesh(lineGeo, twoTone(new THREE.MeshLambertMaterial({ color: "#e8e8e8" }), 0.15));
      this.line.position.set(0, WIRE_Y + 0.2, -20);
      R.add(this.line);
      // THE BALANCING POLE: 6 m long, dark wood, at Petit's hands (positioned in update())
      const poleGeo = new THREE.CylinderGeometry(0.04, 0.04, 6, 10);
      this.pole = new THREE.Mesh(poleGeo, twoTone(new THREE.MeshLambertMaterial({ color: "#6e4b33" }), 0.15));
      this.pole.castShadow = true;
      R.add(this.pole);
      // the LOW wire in Central Park between two trees (S7 only)
      const lowGeo = new THREE.CylinderGeometry(0.02, 0.02, 8, 8);
      lowGeo.rotateZ(Math.PI / 2);
      this.lowWire = new THREE.Mesh(lowGeo, steel);
      this.lowWire.position.set(PARK[0], LOW_WIRE_Y, PARK[2]);
      R.add(this.lowWire);
    }

    // ---- grass: REAL GREEN GRASS — thin blades standing from the ground, varied
    // height and green, dense tufts, never cones/pyramids (Central Park only) ----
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
        v(x - px * w / 2, 0.06, z - pz * w / 2, base);
        v(x + px * w / 2, 0.06, z + pz * w / 2, base);
        v(x + lx, 0.06 + h, z + lz, tip);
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
        // park trees — the first two hold the LOW wire for S7
        [-52, 30, 5.5], [-44, 30, 5.5],
        [-56, 18, 5.0], [-40, 20, 5.2], [-58, 38, 5.0], [-38, 42, 5.4], [-56, 40, 5.0], [-48, 42, 5.2],
        // street trees in planters along the plaza edge
        [-18, 16, 4.2], [18, 16, 4.2], [-24, 8, 4.0], [24, 8, 4.0], [-28, 30, 4.4], [28, 30, 4.4],
      ];
      spots.forEach(([x, z, h], i) => addTree(trunks, leaves, x, z, h, i * 2.3 + 4));
      for (let i = 0; i < 10; i++) { // far tree line
        const a = (i / 10) * Math.PI * 2;
        addTree(trunks, leaves, Math.cos(a) * 78, -10 + Math.sin(a) * 85, 5.5 + (i % 3), i * 3.3 + 5);
      }
      const trunkMat = twoTone(new THREE.MeshLambertMaterial({ color: "#6e4b33" }), 0.15);
      const leafMat = twoTone(new THREE.MeshLambertMaterial({ color: "#3d8a2f" }), 0.15);
      const tm = new THREE.Mesh(mergeGeometries(trunks)!, trunkMat);
      const lm = new THREE.Mesh(mergeGeometries(leaves)!, leafMat);
      tm.castShadow = lm.castShadow = true; tm.receiveShadow = lm.receiveShadow = true;
      R.add(tm, lm);
    }

    // ---- rocks: grey flattened boulders in the park, raised 0.06 ----
    {
      const parts: THREE.BufferGeometry[] = [];
      const spots: [number, number, number][] = [
        [-55, 22, 0.5], [-42, 24, 0.4], [-57, 35, 0.6], [-40, 38, 0.45], [-50, 44, 0.5], [-46, 18, 0.4],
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
    }
    // ---- THE WIRE: strung in S3 (the cable grows across the gap), fully there
    // whenever Petit is on it (S1, S4, S5, S6, S8), gone on the ground (S2, S7) ----
    const showWire = id === 1 || id === 4 || id === 5 || id === 6 || id === 8;
    this.wire.visible = showWire || id === 3;
    this.wire.scale.x = id === 3 ? cableU(f) : (showWire ? 1 : 0);
    // ---- the fishing line grows across the gap at "arrow" (815f, S3 night only) ----
    const lu = lineU(f);
    this.line.visible = id === 3 && lu > 0.001;
    if (this.line.visible) this.line.scale.x = lu;
    // ---- THE BALANCING POLE at Petit's hands whenever he is on the high wire ----
    const w = petitWire(f);
    const onWire = id === 1 || id === 4 || id === 6 || id === 8 || (id === 5 && f < UNLUCKILY);
    this.pole.visible = onWire;
    if (onWire) {
      if (petitPose(f) === "fall") {
        // lying down: the pole lies along the wire beside him — offset 0.3 m toward
        // the camera so it does not cross his (rolled) body
        this.pole.rotation.set(0, 0, Math.PI / 2);
        this.pole.position.set(w.x, w.y + 0.15, -19.7);
      } else if (petitPose(f) === "sit") {
        // kneeling: the pole at the kneeling figure's chest (+0.7 m), not at face height
        this.pole.rotation.set(Math.PI / 2 + poleTilt(f), 0, 0);
        this.pole.position.set(w.x, w.y + 0.7, -20);
      } else {
        // standing / walking: the pole is across his hands (along z), tilting —
        // at chest/waist height (+1.15 m), NEVER at face height (the pole crossed
        // his eyes in the f30 still when it was at +1.5 m)
        this.pole.rotation.set(Math.PI / 2 + poleTilt(f), 0, 0);
        this.pole.position.set(w.x, w.y + 1.15, -20);
      }
    }
    // ---- the LOW wire in Central Park (S7 only) ----
    this.lowWire.visible = id === 7;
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
    void tau; void smooth; void clamp01; void D0; void DAWN;
    return focus;
  }
}
