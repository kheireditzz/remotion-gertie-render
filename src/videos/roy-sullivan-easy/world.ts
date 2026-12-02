// Roy Sullivan — EASY-RENDER version (RoySullivanEasy, 720x1280, 30 fps, 2730 frames).
// The Shenandoah Mountains, Virginia: the ranger station yard at the origin (station
// house + fire lookout tower + dirt road + Roy's truck), Roy's home at (-28,0,-16),
// the fishing pool at (34,0,-30), the ridge trail along z=8..10, the explanation
// diorama at (-42,0,-30), and the Blue Ridge mountains ringing the horizon.
// MANY round-canopy pines, real grass blades, rocks, bushes, clouds. No DOF, no bloom,
// MSAA 0, shadow map 1024.
// The lightning bolt is a jagged 3D zigzag (emissive white-yellow + glow halo + white
// flash + kick); Roy's hair catches fire (flame cones + smoke) in 1972, 1973 and 1977.
// Anti-flicker: grass / rocks / paths sit 0.05-0.1 m above the ground plane, never
// coplanar; the bolt / flames / smoke / scorch patches animate over 5-30 f (no pop-in
// anywhere). Storm shots (1-7) get a grey overcast sky + dark slate clouds; the
// callback (S8) clears to golden hour.
// Camera safety (Video 17 lesson): every tree trunk stands >= 5 m from every camera
// path — enforced at build time by camClear() (every camera, every 3 f) and verified
// by ~/workspace/cartoon-shorts-10/roy-sullivan/check-clearance.py.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Batch, V, lam, house } from "./build";
import { ctex, water, grassHD } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, SHOTS, camAt, V3, smooth, clamp01, ShotDef,
  boltAt, flameAt, towerSmokeU, truckSmokeU,
  STATION, TOWER, TRUCK, HOME, POND, DIORAMA, ROY_FISH,
  BOLT, KNOCKED, STRUCK2, BOLT2 } from "./story";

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

/** one cartoon pine: tapered trunk + 4 ROUND sphere canopy lobes, merged into the given batches.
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

/** all camera (pos, look) samples, every 3 f across all 8 shots — computed once
 *  and shared by camClear (a camera glides ~2 m/frame, so a 15 f sample once
 *  missed a glide passing 2.1 m from a tree). */
const CAM_SAMPLES: { pos: V3; look: V3 }[] = (() => {
  const out: { pos: V3; look: V3 }[] = [];
  for (let id = 1; id <= SHOTS.length; id++) {
    const s = SHOTS[id - 1];
    for (let f = s.a; f < s.b; f += 3) {
      const c = camAt(id, f);
      out.push({ pos: c.pos, look: c.look });
    }
  }
  return out;
})();
/** 3D distance between two segments (Ericson, Real-Time Collision Detection) */
const segSegDist3 = (p1: V3, q1: V3, p2: V3, q2: V3) => {
  const d1 = [q1[0] - p1[0], q1[1] - p1[1], q1[2] - p1[2]];
  const d2 = [q2[0] - p2[0], q2[1] - p2[1], q2[2] - p2[2]];
  const r = [p1[0] - p2[0], p1[1] - p2[1], p1[2] - p2[2]];
  const dot = (a: number[], b: number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const a = dot(d1, d1), e = dot(d2, d2), f = dot(d2, r);
  let s: number, t: number;
  if (a <= 1e-12 && e <= 1e-12) return Math.hypot(r[0], r[1], r[2]);
  if (a <= 1e-12) { s = 0; t = clamp01(f / e); }
  else {
    const c = dot(d1, r);
    if (e <= 1e-12) { t = 0; s = clamp01(-c / a); }
    else {
      const b = dot(d1, d2), denom = a * e - b * b;
      s = denom > 1e-12 ? clamp01((b * f - c * e) / denom) : 0;
      t = (b * s + f) / e;
      if (t < 0) { t = 0; s = clamp01(-c / a); }
      else if (t > 1) { t = 1; s = clamp01((b - c) / a); }
    }
  }
  const c1 = [p1[0] + d1[0] * s, p1[1] + d1[1] * s, p1[2] + d1[2] * s];
  const c2 = [p2[0] + d2[0] * t, p2[1] + d2[1] * t, p2[2] + d2[2] * t];
  return Math.hypot(c1[0] - c2[0], c1[1] - c2[1], c1[2] - c2[2]);
};
/** camera clearance (Video 17 lesson): a trunk at (x,z) must be >= 6 m from every
 *  camera position and >= 3 m (3D) from every look-ray (extended 5 m past the
 *  look target). The ray test is 3D, not 2D: a 2D test flags every tree under
 *  a sky-looking camera (S6a tracks the bolt — its ray is 20-50 m above the
 *  trees). Mirrors check-clearance.py. */
const camClear = (x: number, z: number, h: number) => {
  for (const c of CAM_SAMPLES) {
    if (Math.hypot(c.pos[0] - x, c.pos[2] - z) < 6) return false;
    const d = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
    const L = Math.hypot(d[0], d[1], d[2]) || 1;
    const end: V3 = [c.look[0] + (d[0] / L) * 5, c.look[1] + (d[1] / L) * 5, c.look[2] + (d[2] / L) * 5];
    if (segSegDist3(c.pos, end, [x, 0, z], [x, h, z]) < 3) return false;
  }
  return true;
};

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
  private bolt: THREE.Group; private boltSegs: THREE.Mesh[] = []; private boltHalo: THREE.Sprite;
  private hairFire: THREE.Group; private fireCones: THREE.Mesh[] = []; private fireSmoke: THREE.Mesh[] = [];
  private fishRod: THREE.Group;
  private towerSmoke: THREE.Mesh[] = [];
  private truckSmoke: THREE.Mesh[] = [];
  private scorchTower: THREE.Mesh; private scorchTruck: THREE.Mesh; private scorchHome: THREE.Mesh; private scorchPond: THREE.Mesh;
  private dummy = new THREE.Object3D();
  private frustum = new THREE.Frustum();
  private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph = new THREE.Sphere();
  private stormCol = new THREE.Color("#7a8296");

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
    // ---- 10 big puff clouds, always visible (billboarded toward the camera) ----
    // Their colour is set per shot in update(): dark slate storm clouds (shots 1-7),
    // warm golden clouds in the callback (shot 8).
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
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + 0.35, d = 500 + (i % 3) * 120;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: cloudTex, transparent: true, opacity: 0.95, depthWrite: false, fog: false }));
      const w = 100 + (i % 4) * 20;
      m.position.set(Math.cos(a) * d, 110 + (i % 3) * 30, Math.sin(a) * d); m.scale.set(w, w / 2, 1);
      m.layers.set(NOINK);
      this.clouds.push(m); R.add(m);
    }

    // ---- static world: ground, dirt road, station yard, home yard, ridge trail, pond, diorama patch ----
    const b = new Batch();
    M.ground = lam("rsGround", () => ({ map: grassHD() }));
    M.dirt = lam("rsDirt", () => ({ color: "#8a6a4a" }));
    M.sand = lam("rsSand", () => ({ color: "#c8a878" }));
    M.river = lam("rsRiver", () => ({ map: water() }));
    M.scorch = lam("rsScorch", () => ({ color: "#3a2a20" }));
    b.add(quadUp(-130, 130, -130, 110, 40, 60), M.ground); // Shenandoah grass ground y=0
    b.add(quadUp(-20, 30, 2, 5, 8, 1, 0.05), M.dirt); // dirt road along z=2..5, raised 0.05
    b.add(quadUp(-14, 6, -14, 4, 3, 3, 0.05), M.dirt); // station yard dirt, raised 0.05
    b.add(quadUp(-34, -20, -20, -8, 2, 2, 0.05), M.dirt); // home yard dirt, raised 0.05
    b.add(quadUp(-10, 16, 8, 10, 4, 1, 0.05), M.dirt); // ridge trail dirt, raised 0.05
    b.add(quadUp(28, 40, -36, -24, 2, 2, 0.07), M.river); // the fishing pool, raised 0.07
    b.add(quadUp(26, 42, -38, -22, 3, 3, 0.04), M.sand); // pond sand bank, raised 0.04
    b.build(R);
    // diorama patch: bare dirt circle at (-42,0,-30), raised 0.04
    {
      const disc = new THREE.Mesh(new THREE.CircleGeometry(3.6, 24), M.dirt);
      disc.rotation.x = -Math.PI / 2; disc.position.set(DIORAMA[0], 0.04, DIORAMA[2]); disc.receiveShadow = true;
      R.add(disc);
    }
    // scorched ground patches (appear after each strike, animated in update())
    const mkScorch = (x: number, z: number, r: number) => {
      const sc = new THREE.Mesh(new THREE.CircleGeometry(r, 24), M.scorch);
      sc.rotation.x = -Math.PI / 2; sc.position.set(x, 0.03, z); sc.scale.setScalar(0.001);
      sc.receiveShadow = true;
      R.add(sc);
      return sc;
    };
    this.scorchTower = mkScorch(TOWER[0], TOWER[2], 2.0); // strike 1, the tower
    this.scorchTruck = mkScorch(TRUCK[0], TRUCK[2], 2.2); // strike 2, the truck
    this.scorchHome = mkScorch(-26, -12, 1.8); // strike 3, the front yard
    this.scorchPond = mkScorch(31, -25, 1.8); // strike 7, the pond bank

    // ---- the ranger station house + Roy's home (shared house builder) ----
    {
      const hb = new Batch();
      house(hb, STATION[0], STATION[2], 0.3, 7, 6, 5, 1); // station house
      house(hb, HOME[0], HOME[2], -0.2, 6, 5, 4.5, 2); // Roy's home
      hb.build(R);
    }

    // ---- the fire lookout tower at (10,0,-12): 4 legs, cross braces, cab, pyramid roof, lightning rod ----
    {
      const g = new THREE.Group();
      const woodMat = twoTone(new THREE.MeshLambertMaterial({ color: "#6e4b33" }), 0.15);
      const cabMat = twoTone(new THREE.MeshLambertMaterial({ color: "#b98a5a" }), 0.15);
      const winMat = twoTone(new THREE.MeshLambertMaterial({ color: "#b8d0ec" }), 0.15);
      const roofMat = twoTone(new THREE.MeshLambertMaterial({ color: "#5a3a2a" }), 0.15);
      // 4 legs, slightly splayed (top 0.9 m apart, base 1.6 m apart)
      for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 11.2, 6), woodMat);
        leg.position.set(sx * 1.25, 5.6, sz * 1.25);
        leg.rotation.z = -sx * 0.06; leg.rotation.x = sz * 0.06;
        leg.castShadow = true;
        g.add(leg);
      }
      // cross braces (two levels)
      for (const y of [3.5, 7]) {
        for (const ry of [0, Math.PI / 2]) {
          const br = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.12, 0.12), woodMat);
          br.position.y = y; br.rotation.y = ry;
          g.add(br);
        }
      }
      // cab: wooden box 2.6 x 2.2 x 2.6 at y 11..13.2, windows on all four faces
      const cab = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.2, 2.6), cabMat);
      cab.position.y = 12.1; cab.castShadow = true;
      g.add(cab);
      for (const [wx, wz, ry] of [[0, 1.32, 0], [0, -1.32, Math.PI], [1.32, 0, Math.PI / 2], [-1.32, 0, -Math.PI / 2]] as const) {
        const win = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.0, 0.06), winMat);
        win.position.set(wx, 12.3, wz); win.rotation.y = ry;
        g.add(win);
      }
      // pyramid roof + lightning rod on top (the bolt's target is y=12, the cab)
      const roof = new THREE.Mesh(new THREE.ConeGeometry(2.1, 1.4, 4), roofMat);
      roof.position.y = 13.9; roof.rotation.y = Math.PI / 4; roof.castShadow = true;
      g.add(roof);
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.2, 6), twoTone(new THREE.MeshLambertMaterial({ color: "#8a8a96" }), 0.15));
      rod.position.y = 15.0;
      g.add(rod);
      g.position.set(TOWER[0], 0, TOWER[2]);
      R.add(g);
    }

    // ---- Roy's ranger truck at (16,0,3), facing +x: cab + hood + bed + 4 wheels on the ground ----
    // Real-life check: a truck has FOUR round wheels touching the ground, a cab with
    // a windshield, a hood, and a bed — never a floating box.
    {
      const g = new THREE.Group();
      const bodyMat = twoTone(new THREE.MeshLambertMaterial({ color: "#3f7a3a" }), 0.15);
      const bedMat = twoTone(new THREE.MeshLambertMaterial({ color: "#2f5a2a" }), 0.15);
      const winMat = twoTone(new THREE.MeshLambertMaterial({ color: "#b8d0ec" }), 0.15);
      const tireMat = twoTone(new THREE.MeshLambertMaterial({ color: "#2a2a2a" }), 0.15);
      const hubMat = twoTone(new THREE.MeshLambertMaterial({ color: "#c8c8c8" }), 0.15);
      // chassis
      const ch = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.4, 1.6), bedMat);
      ch.position.y = 0.62; ch.castShadow = true;
      g.add(ch);
      // cab (front, +x) with windshield
      const cab = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.25, 1.7), bodyMat);
      cab.position.set(0.9, 1.45, 0); cab.castShadow = true;
      g.add(cab);
      const shield = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.7, 1.5), winMat);
      shield.position.set(1.66, 1.6, 0); g.add(shield);
      // side windows (both flanks) so the cab reads as a truck from the side,
      // not a plain green box; mirror on the driver's side (+z)
      const lampMat = twoTone(new THREE.MeshLambertMaterial({ color: "#ffe9a8" }), 0.15);
      for (const sz of [0.86, -0.86] as const) {
        const side = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.55, 0.06), winMat);
        side.position.set(0.9, 1.65, sz);
        g.add(side);
      }
      const mirrorArm = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.25), tireMat);
      mirrorArm.position.set(1.55, 1.85, 0.95); g.add(mirrorArm);
      const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, 0.14), tireMat);
      mirror.position.set(1.55, 1.8, 1.08); g.add(mirror);
      // headlights + grille + bumper on the front (+x)
      for (const hz of [0.5, -0.5] as const) {
        const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.06, 10), lampMat);
        lamp.rotation.z = Math.PI / 2; lamp.position.set(2.46, 1.05, hz); g.add(lamp);
      }
      const grille = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.4, 0.8), tireMat);
      grille.position.set(2.46, 0.95, 0); g.add(grille);
      const bumper = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 1.7), tireMat);
      bumper.position.set(2.5, 0.5, 0); g.add(bumper);
      // hood (in front of the cab)
      const hood = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.65, 1.6), bodyMat);
      hood.position.set(1.9, 1.15, 0); hood.castShadow = true;
      g.add(hood);
      // bed (behind the cab)
      const bed = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.55, 1.7), bedMat);
      bed.position.set(-0.85, 1.1, 0); bed.castShadow = true;
      g.add(bed);
      // 4 wheels, round, touching the ground (r 0.42, centre y 0.42)
      for (const [wx, wz] of [[1.35, 0.85], [1.35, -0.85], [-1.15, 0.85], [-1.15, -0.85]] as const) {
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.3, 14), tireMat);
        wheel.rotation.x = Math.PI / 2; wheel.position.set(wx, 0.42, wz); wheel.castShadow = true;
        g.add(wheel);
        const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.32, 10), hubMat);
        hub.rotation.x = Math.PI / 2; hub.position.set(wx, 0.42, wz);
        g.add(hub);
      }
      g.position.set(TRUCK[0], 0, TRUCK[2]);
      g.rotation.y = -0.15;
      R.add(g);
    }

    // ---- display table at the station yard (3,0,-4): two scorched ranger hats on it (S7a) ----
    {
      const g = new THREE.Group();
      const tableMat = twoTone(new THREE.MeshLambertMaterial({ color: "#6e4b33" }), 0.15);
      const top = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.08, 1.0), tableMat);
      top.position.y = 0.95; top.castShadow = true;
      g.add(top);
      for (const [lx, lz] of [[-1, -0.4], [1, -0.4], [-1, 0.4], [1, 0.4]] as const) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.95, 0.08), tableMat);
        leg.position.set(lx, 0.48, lz);
        g.add(leg);
      }
      // two scorched ranger hats: flat brim disc + domed crown, charred dark brown/black
      const hatMat = twoTone(new THREE.MeshLambertMaterial({ color: "#2a1a12" }), 0.15);
      for (const [hx, rz] of [[-0.55, 0.2], [0.55, -0.15]] as const) {
        const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.05, 14), hatMat);
        brim.position.set(hx, 1.02, 0); brim.castShadow = true;
        g.add(brim);
        const crown = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 8), hatMat);
        crown.scale.set(1, 0.6, 1); crown.position.set(hx, 1.06, 0); crown.rotation.z = rz; crown.castShadow = true;
        g.add(crown);
      }
      g.position.set(3, 0, -4);
      R.add(g);
    }

    // ---- the explanation diorama at (-42,0,-30): a hill patch with a mini tower,
    // a mini tree and a mini Roy — Roy stands on a small mound so HE is the tallest
    // thing (the bolt strikes the tallest, f=1924). ----
    {
      const g = new THREE.Group();
      // hill bump
      const hill = new THREE.Mesh(new THREE.SphereGeometry(2.2, 16, 10),
        twoTone(new THREE.MeshLambertMaterial({ color: "#5a8a3a" }), 0.15));
      hill.scale.set(1, 0.45, 1); hill.position.y = 0.02; hill.receiveShadow = true;
      g.add(hill);
      // mini tower (1.2 m tall — SHORTER than mini Roy on his mound)
      const woodMat = twoTone(new THREE.MeshLambertMaterial({ color: "#6e4b33" }), 0.15);
      for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.03, 0.9, 6), woodMat);
        leg.position.set(-1.4 + sx * 0.14, 0.45, -1.2 + sz * 0.14);
        g.add(leg);
      }
      const miniCab = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.3, 0.35), woodMat);
      miniCab.position.set(-1.4, 1.05, -1.2);
      g.add(miniCab);
      // mini tree (1.0 m tall)
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.4, 6), woodMat);
      trunk.position.set(1.2, 0.2, 1.0);
      g.add(trunk);
      const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 8),
        twoTone(new THREE.MeshLambertMaterial({ color: "#2f6b28" }), 0.15));
      canopy.position.set(1.2, 0.65, 1.0);
      g.add(canopy);
      // mini Roy on a small mound (mound 0.5 m + figure 0.9 m = 1.4 m — the tallest)
      const mound = new THREE.Mesh(new THREE.SphereGeometry(0.6, 12, 8),
        twoTone(new THREE.MeshLambertMaterial({ color: "#5a8a3a" }), 0.15));
      mound.scale.set(1, 0.5, 1); mound.position.set(0, 0.55, 0.4);
      g.add(mound);
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 0.55, 8),
        twoTone(new THREE.MeshLambertMaterial({ color: "#3f7a3a" }), 0.15));
      body.position.set(0, 1.1, 0.4);
      g.add(body);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8),
        twoTone(new THREE.MeshLambertMaterial({ color: "#ffe2c2" }), 0.15));
      head.position.set(0, 1.5, 0.4);
      g.add(head);
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 6),
        twoTone(new THREE.MeshLambertMaterial({ color: "#3f7a3a" }), 0.15));
      cap.scale.set(1, 0.5, 1); cap.position.set(0, 1.6, 0.4);
      g.add(cap);
      g.position.set(DIORAMA[0], 0, DIORAMA[2]);
      R.add(g);
    }

    // ---- the lightning bolt: a jagged zigzag from the sky (y 55) to the strike
    // point, white-yellow emissive + glow halo at the impact. The group is
    // repositioned every frame from boltAt(f) — it never pops in (alpha fades). ----
    {
      this.bolt = new THREE.Group();
      let seed = 3;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 8; i++) {
        const y = 55 - i * (55 / 8);
        // WIDE zigzag (±3.5 m) in BOTH x and z so the bolt reads as jagged
        // lightning from any camera angle — never a straight white column.
        if (i === 0 || i === 8) pts.push(new THREE.Vector3(0, y, 0));
        else pts.push(new THREE.Vector3((rnd() - 0.5) * 7, y, (rnd() - 0.5) * 7));
      }
      const boltMat = new THREE.MeshBasicMaterial({ color: "#fffbe0", transparent: true, opacity: 0, fog: false });
      for (let i = 0; i < pts.length - 1; i++) {
        const seg = new THREE.Mesh(beamBetween(pts[i], pts[i + 1], 0.12), boltMat);
        seg.layers.set(NOINK);
        this.boltSegs.push(seg);
        this.bolt.add(seg);
      }
      this.boltHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: new THREE.Color(1, 0.95, 0.75),
        transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, opacity: 0 }));
      this.boltHalo.scale.setScalar(2.5); // was 6 — the big halo drowned the jagged core into a fat white column
      this.boltHalo.position.y = 1;
      this.boltHalo.layers.set(NOINK);
      this.bolt.add(this.boltHalo);
      this.bolt.visible = false;
      this.bolt.frustumCulled = false;
      R.add(this.bolt);
    }

    // ---- Roy's hair on fire: LAYERED flame cones + grey smoke puffs ----
    // Positioned every frame from flameAt(f) (1972 station, 1973 truck, 1977 pond).
    // Layered on purpose: the yellow CORE is TALLER than the orange mid so it
    // pokes out the top — a single cone reads as a flat orange triangle.
    {
      this.hairFire = new THREE.Group();
      const f1 = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.55, 10),
        new THREE.MeshBasicMaterial({ color: "#c22e12", transparent: true, opacity: 0, fog: false }));
      f1.position.y = 0.28; f1.rotation.z = 0.08;
      const f2 = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.7, 10),
        new THREE.MeshBasicMaterial({ color: "#e86a2a", transparent: true, opacity: 0, fog: false }));
      f2.position.y = 0.35; f2.rotation.z = -0.06;
      const f3 = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.85, 10),
        new THREE.MeshBasicMaterial({ color: "#ffd98a", transparent: true, opacity: 0, fog: false }));
      f3.position.y = 0.5; f3.rotation.z = 0.1;
      f1.layers.set(NOINK); f2.layers.set(NOINK); f3.layers.set(NOINK);
      this.fireCones.push(f1, f2, f3);
      this.hairFire.add(f1, f2, f3);
      const smokeMat = new THREE.MeshLambertMaterial({ color: "#8a8a8a", transparent: true, opacity: 0 });
      for (let i = 0; i < 2; i++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), smokeMat.clone());
        puff.position.y = 0.8 + i * 0.25;
        puff.layers.set(NOINK);
        this.fireSmoke.push(puff);
        this.hairFire.add(puff);
      }
      this.hairFire.visible = false;
      this.hairFire.frustumCulled = false;
      R.add(this.hairFire);
    }

    // ---- Roy's fishing rod at the pond (S4d only): from his right hand,
    // angled up over the water, line + red bobber where it lands. Without it
    // Roy "fishing" reads as a man standing at a pond. ----
    {
      this.fishRod = new THREE.Group();
      const rodMat = twoTone(new THREE.MeshLambertMaterial({ color: "#7a5230" }), 0.15);
      const hand = new THREE.Vector3(ROY_FISH[0] + 0.45, 1.05, ROY_FISH[2] + 0.15);
      const tip = new THREE.Vector3(ROY_FISH[0] + 1.6, 2.3, ROY_FISH[2] - 2.6);
      const dir = tip.clone().sub(hand); const len = dir.length(); dir.normalize();
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.03, len, 6), rodMat);
      rod.position.copy(hand).addScaledVector(dir, len / 2);
      rod.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      rod.layers.set(NOINK);
      this.fishRod.add(rod);
      const lineLen = tip.y - 0.05;
      const line = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, lineLen, 4),
        new THREE.MeshBasicMaterial({ color: "#e8e8e8", transparent: true, opacity: 0.7, fog: false }));
      line.position.set(tip.x, 0.05 + lineLen / 2, tip.z);
      line.layers.set(NOINK);
      this.fishRod.add(line);
      const bob = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6),
        new THREE.MeshLambertMaterial({ color: "#c8352c" }));
      bob.position.set(tip.x, 0.08, tip.z);
      this.fishRod.add(bob);
      this.fishRod.visible = false;
      this.fishRod.frustumCulled = false;
      R.add(this.fishRod);
    }

    // ---- smoke after the strikes: the tower smokes (from 540f) and the truck smokes (from 700f / 1041f) ----
    {
      const smokeMat = new THREE.MeshLambertMaterial({ color: "#b8b8b8", transparent: true, opacity: 0 });
      for (let i = 0; i < 4; i++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(0.9, 10, 8), smokeMat.clone());
        puff.position.set(TOWER[0], 13.5 + i * 2, TOWER[2]);
        puff.layers.set(NOINK);
        this.towerSmoke.push(puff);
        R.add(puff);
      }
      for (let i = 0; i < 3; i++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(0.7, 10, 8), smokeMat.clone());
        puff.position.set(TRUCK[0], 2.2 + i * 1.5, TRUCK[2]);
        puff.layers.set(NOINK);
        this.truckSmoke.push(puff);
        R.add(puff);
      }
    }

    // ---- trees: MANY, round sphere canopies ----
    // Keep-out circles around every set piece + the road/trail/pond, then
    // camClear (6 m from every camera, 3 m from every look-ray).
    {
      const trunks: THREE.BufferGeometry[] = [], leaves: THREE.BufferGeometry[] = [];
      let seed = 17;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const keepOut = (x: number, z: number) =>
        Math.hypot(x - STATION[0], z - STATION[2]) < 9 ||
        Math.hypot(x - TOWER[0], z - TOWER[2]) < 5 ||
        Math.hypot(x - TRUCK[0], z - TRUCK[2]) < 5 ||
        Math.hypot(x - HOME[0], z - HOME[2]) < 8 ||
        Math.hypot(x - POND[0], z - POND[2]) < 10 ||
        Math.hypot(x - DIORAMA[0], z - DIORAMA[2]) < 6 ||
        (z > 0 && z < 7 && x > -22 && x < 32) || // the dirt road
        (z > 6 && z < 12 && x > -12 && x < 18); // the ridge trail
      const tryTree = (x: number, z: number, h: number, i: number) => {
        if (keepOut(x, z)) return false;
        if (!camClear(x, z, h)) return false;
        addTree(trunks, leaves, x, z, h, i * 1.7 + 1);
        return true;
      };
      let placed = 0;
      for (let i = 0; i < 40 && placed < 14; i++) { // station ring
        const a = (i / 40) * Math.PI * 2 + rnd() * 0.3;
        const r = 13 + rnd() * 9;
        if (tryTree(Math.cos(a) * r, Math.sin(a) * r, 9 + rnd() * 5, i)) placed++;
      }
      placed = 0;
      for (let i = 0; i < 60 && placed < 26; i++) { // ridge ring
        const a = (i / 60) * Math.PI * 2 + rnd() * 0.2;
        const r = 45 + rnd() * 25;
        if (tryTree(Math.cos(a) * r, Math.sin(a) * r, 10 + rnd() * 5, i + 100)) placed++;
      }
      placed = 0;
      for (let i = 0; i < 30 && placed < 12; i++) { // far tree line
        const a = (i / 30) * Math.PI * 2;
        if (tryTree(Math.cos(a) * (85 + rnd() * 15), -20 + Math.sin(a) * 90, 11 + rnd() * 4, i + 200)) placed++;
      }
      const pondSpots: [number, number, number][] = [[26, -38, 9], [42, -38, 10], [44, -22, 9], [24, -22, 8]];
      pondSpots.forEach(([x, z, h], i) => tryTree(x, z, h, i * 2.3 + 4));
      const dioSpots: [number, number, number][] = [[-52, -22, 8], [-34, -38, 9], [-50, -38, 8], [-30, -22, 9]];
      dioSpots.forEach(([x, z, h], i) => tryTree(x, z, h, i * 3.1 + 7));
      const trunkMat = twoTone(new THREE.MeshLambertMaterial({ color: "#8f5d3b" }), 0.15);
      const leafMat = twoTone(new THREE.MeshLambertMaterial({ color: "#2f6b28" }), 0.15);
      const tm = new THREE.Mesh(mergeGeometries(trunks)!, trunkMat);
      const lm = new THREE.Mesh(mergeGeometries(leaves)!, leafMat);
      tm.castShadow = lm.castShadow = true; tm.receiveShadow = lm.receiveShadow = true;
      R.add(tm, lm);
    }

    // ---- grass: REAL GRASS — thin blades standing from the ground, never cones/pyramids ----
    {
      const pos: number[] = [], col: number[] = [];
      let seed = 7;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const inNoGrass = (x: number, z: number) =>
        (Math.hypot(x - POND[0], z - POND[2]) < 8) || // the pond
        (z > 1 && z < 6 && x > -20 && x < 30) || // the dirt road
        (x > -14 && x < 6 && z > -14 && z < 4) || // station yard
        (x > -34 && x < -20 && z > -20 && z < -8) || // home yard
        (z > 7.5 && z < 10.5 && x > -10 && x < 16) || // ridge trail
        (Math.hypot(x - DIORAMA[0], z - DIORAMA[2]) < 5); // diorama patch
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
      for (let i = 0; i < 300; i++) {
        const x = -90 + rnd() * 180, z = -80 + rnd() * 150;
        if (inNoGrass(x, z)) continue;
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

    // ---- rocks: grey flattened boulders near the pond + in the forest, raised 0.06 ----
    {
      const parts: THREE.BufferGeometry[] = [];
      let seed = 41;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let i = 0; i < 12; i++) { // pond bank rocks
        const a = (i / 12) * Math.PI * 2 + rnd() * 0.4;
        const r = 8.5 + rnd() * 3;
        const x = POND[0] + Math.cos(a) * r, z = POND[2] + Math.sin(a) * r;
        const s = new THREE.SphereGeometry(0.35 + rnd() * 0.4, 10, 8);
        s.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.06, z), new THREE.Quaternion(), new THREE.Vector3(1, 0.55, 1)));
        parts.push(s);
      }
      for (let i = 0; i < 14; i++) { // forest rocks
        const x = -60 + rnd() * 120, z = -70 + rnd() * 50;
        const s = new THREE.SphereGeometry(0.3 + rnd() * 0.35, 10, 8);
        s.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.06, z), new THREE.Quaternion(), new THREE.Vector3(1, 0.55, 1)));
        parts.push(s);
      }
      const rockMat = twoTone(new THREE.MeshLambertMaterial({ color: "#9a9a96" }), 0.15);
      const rocks = new THREE.Mesh(mergeGeometries(parts)!, rockMat);
      rocks.castShadow = rocks.receiveShadow = true;
      R.add(rocks);
    }

    // ---- round bushes (flattened spheres) + flowers near the station and pond ----
    {
      const bushParts: THREE.BufferGeometry[] = [];
      let seed = 61;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let i = 0; i < 16; i++) {
        const x = -50 + rnd() * 100, z = -60 + rnd() * 70;
        if (Math.hypot(x - POND[0], z - POND[2]) < 10) continue;
        if (Math.hypot(x, z) < 11) continue;
        const s = new THREE.SphereGeometry(0.5 + rnd() * 0.5, 10, 8);
        s.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.06, z), new THREE.Quaternion(), new THREE.Vector3(1, 0.6, 1)));
        bushParts.push(s);
      }
      const bushMat = twoTone(new THREE.MeshLambertMaterial({ color: "#3f8f3c" }), 0.15);
      const bushes = new THREE.Mesh(mergeGeometries(bushParts)!, bushMat);
      bushes.castShadow = bushes.receiveShadow = true;
      R.add(bushes);
      const parts: [THREE.BufferGeometry[], string][] = [[[], "#c8352c"], [[], "#e8c33a"], [[], "#7b5ac9"]];
      const stemParts: THREE.BufferGeometry[] = [];
      for (let i = 0; i < 24; i++) {
        const x = -12 + rnd() * 24, z = rnd() < 0.5 ? 4 + rnd() * 4 : -10 + rnd() * 3;
        const h = 0.35 + rnd() * 0.15;
        // stem first: a floating head with no stem reads as a marble
        const stem = new THREE.CylinderGeometry(0.015, 0.015, h, 5);
        stem.applyMatrix4(new THREE.Matrix4().makeTranslation(x, 0.06 + h / 2, z));
        stemParts.push(stem);
        const head = new THREE.SphereGeometry(0.15, 8, 6);
        head.applyMatrix4(new THREE.Matrix4().makeTranslation(x, 0.06 + h, z));
        parts[Math.floor(rnd() * 3)][0].push(head);
      }
      if (stemParts.length) {
        const stems = new THREE.Mesh(mergeGeometries(stemParts)!, twoTone(new THREE.MeshLambertMaterial({ color: "#2f6b28" }), 0.15));
        R.add(stems);
      }
      parts.forEach(([list, col]) => {
        if (!list.length) return;
        const m = new THREE.Mesh(mergeGeometries(list)!, twoTone(new THREE.MeshLambertMaterial({ color: col }), 0.15));
        R.add(m);
      });
    }

    // ---- small birds circling in the day sky (hidden in golden hour? no — they fly in both) ----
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
    // Storm shots (1-7): the sky greys over (lerp toward slate) and the clouds
    // turn dark slate; the callback (8) keeps the golden sky and warm clouds.
    const stormy = id < 8;
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    if (stormy) for (let i = 0; i < 5; i++) (su["c" + i].value as THREE.Color).lerp(this.stormCol, 0.4);
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color);
    if (stormy) this.fog.color.lerp(this.stormCol, 0.4);
    this.fog.near = L.fogNear; this.fog.far = L.fogFar;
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
      (m2.material as THREE.MeshBasicMaterial).color.set(stormy ? "#5a6078" : "#ffd2a8");
    }
    // ---- the lightning bolt (repositioned + faded every frame from boltAt) ----
    {
      const b = boltAt(f);
      this.bolt.visible = b.alpha > 0.01;
      if (this.bolt.visible) {
        this.bolt.position.set(b.target[0], b.target[1], b.target[2]);
        for (const seg of this.boltSegs) (seg.material as THREE.MeshBasicMaterial).opacity = b.alpha;
        (this.boltHalo.material as THREE.SpriteMaterial).opacity = b.alpha * 0.55;
      }
    }
    // ---- Roy's hair on fire (flame cones + smoke, flickering) ----
    {
      const fl = flameAt(f);
      this.hairFire.visible = fl.alpha > 0.01;
      if (this.hairFire.visible) {
        this.hairFire.position.set(fl.pos[0], fl.pos[1], fl.pos[2]);
        const flick = 1 + Math.sin(f * 0.9) * 0.1 + Math.sin(f * 1.7) * 0.06;
        this.hairFire.scale.set(flick, 1 + Math.sin(f * 1.3) * 0.15, flick);
        for (const cone of this.fireCones) (cone.material as THREE.MeshBasicMaterial).opacity = fl.alpha;
        this.fireSmoke.forEach((puff, i) => {
          const u = ((f * 0.01 + i * 0.5) % 1);
          puff.position.set(Math.sin(f * 0.3 + i) * 0.08, 0.8 + u * 1.0, 0);
          puff.scale.setScalar(0.7 + u * 0.9);
          (puff.material as THREE.MeshLambertMaterial).opacity = fl.alpha * 0.5 * (1 - u * 0.5);
        });
      }
    }
    // ---- fishing rod: only in S4d (1183-1402), Roy fishes at the pond ----
    this.fishRod.visible = f >= 1183 && f < 1402;

    // ---- smoke above the tower (after strike 1) and the truck (after strikes 2 and 5) ----
    {
      const tu = towerSmokeU(f);
      this.towerSmoke.forEach((puff, i) => {
        const u = ((f * 0.004 + i * 0.25) % 1);
        puff.visible = tu > 0.01;
        if (!puff.visible) return;
        puff.position.set(TOWER[0] + u * 3, 13.5 + u * 8, TOWER[2] - u * 1);
        puff.scale.setScalar(0.8 + u * 1.6);
        (puff.material as THREE.MeshLambertMaterial).opacity = 0.55 * (1 - u * 0.5) * tu;
      });
      const ku = truckSmokeU(f);
      this.truckSmoke.forEach((puff, i) => {
        const u = ((f * 0.005 + i * 0.33) % 1);
        puff.visible = ku > 0.01;
        if (!puff.visible) return;
        puff.position.set(TRUCK[0] + u * 2, 2.2 + u * 4, TRUCK[2] - u * 0.5);
        puff.scale.setScalar(0.6 + u * 1.2);
        (puff.material as THREE.MeshLambertMaterial).opacity = 0.55 * (1 - u * 0.5) * ku;
      });
    }
    // ---- scorched ground patches appear after each strike (30 f fade-in, no pop) ----
    this.scorchTower.scale.setScalar(Math.max(0.001, smooth((f - (BOLT + 124)) / 30)));
    this.scorchTruck.scale.setScalar(Math.max(0.001, smooth((f - (KNOCKED - 18)) / 30)));
    this.scorchHome.scale.setScalar(Math.max(0.001, smooth((f - STRUCK2) / 30)));
    this.scorchPond.scale.setScalar(Math.max(0.001, smooth((f - BOLT2) / 30)));
    // ---- small birds circle in the day sky ----
    const daySky = s.light === "day" || s.light === "golden";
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
