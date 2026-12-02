// Frane Selak — EASY-RENDER version (FraneSelakEasy, 720x1280, 30 fps, 2501 frames).
// Croatia / Yugoslavia 1962-2016: the hayfield at the origin (big haystack +
// farmhouse), the icy river along z=-48..-36 with the railway track at z=-33 and
// the 1966 bus road at z=-30, the sky where the plane flies (y=26, z=-60), the
// car-fire road along z=10, the Zagreb street at x=55, the mountain cliff road
// along z=-55 with the gorge (z=-75..-62, floor y=-28) and the tree Frane clings
// to, the coin field at (-25,0,30), the lottery square at (30,0,30), and the
// golden garden at (0,0,48). Mountains ring the horizon.
// MANY round-canopy trees, real grass blades, rocks, bushes, clouds. No DOF, no
// bloom, MSAA 0, shadow map 1024.
// The train tilts into the river, the plane door tears off, the bus skids into
// the river, two cars burn (flame cones + smoke), the Zagreb bus knocks Frane
// down, the 1996 car plunges into the gorge, the big coin flips in the sky.
// Anti-flicker: grass / rocks / paths sit 0.05-0.1 m above the ground plane, never
// coplanar; flames / smoke / splashes / the coin animate over 5-30 f (no pop-in
// anywhere). Shots 1-7 are day; the callback (S8) is golden hour.
// Camera safety (Video 17 lesson): every tree trunk stands >= 5 m from every camera
// path — enforced at build time by camClear() (every camera, every 3 f) and verified
// by ~/workspace/cartoon-shorts-10/frane-selak/check-clearance.py.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Batch, V, lam, house, quad, tri, boxGeo } from "./build";
import { ctex, water, grassHD } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, SHOTS, camAt, V3, smooth, clamp01, ShotDef,
  trainTiltAt, trainSplashAt, planeAt, doorAt, busSkidAt, busSplashAt,
  flameAt, burningCarAt, busCityAt, truckAt, carPlungeAt, coinAt,
  trainSmokeU, busSmokeU, planeSmokeU, gorgeSmokeU,
  DOOR, Y1970, Y1973,
  TRAIN, BUS_RIVER, CAR1, CAR2, BUS_CITY, TRUCK, CAR3, TREE_CLIFF,
  COIN_FIELD, LOTTERY_HOUSE, BOAT, GARDEN, BENCH, HAYSTACK, FARMHOUSE } from "./story";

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
    const lobe = new THREE.SphereGeometry(lr, 20, 14);
    lobe.applyMatrix4(new THREE.Matrix4().makeTranslation(x + lx, ly, z + lz));
    bLeaf.push(lobe);
  }
  void r1;
}

/** deterministic hash in [0, 1) */
const hh = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
void hh;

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
 *  a sky-looking camera (S3a tracks the plane — its ray is 20-50 m above the
 *  trees). The ray must ALSO stay >= 3 m clear of every canopy lobe surface:
 *  a lobe sticks up to 0.46h out from the trunk axis, so a ray 3 m from the
 *  trunk can still pass straight through a canopy (caught by
 *  check-clearance.py on S3a, f551, before this fix). Mirrors check-clearance.py. */
const camClear = (x: number, z: number, h: number) => {
  for (const c of CAM_SAMPLES) {
    if (Math.hypot(c.pos[0] - x, c.pos[2] - z) < 6) return false;
    const d = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
    const L = Math.hypot(d[0], d[1], d[2]) || 1;
    const end: V3 = [c.look[0] + (d[0] / L) * 5, c.look[1] + (d[1] / L) * 5, c.look[2] + (d[2] / L) * 5];
    if (segSegDist3(c.pos, end, [x, 0, z], [x, h, z]) < 3) return false;
    // canopy lobes — same geometry as addTree (offsets/radii as fractions of h)
    const lobes: [number, number, number, number][] = [
      [0, 0.68 * h, 0, 0.30 * h],
      [-0.16 * h, 0.58 * h, 0.08 * h, 0.22 * h],
      [0.15 * h, 0.60 * h, -0.07 * h, 0.21 * h],
      [0.02 * h, 0.86 * h, 0.01 * h, 0.20 * h],
    ];
    for (const [lx, ly, lz, lr] of lobes) {
      const p: V3 = [x + lx, ly, z + lz];
      if (segSegDist3(c.pos, end, p, p) - lr < 3) return false;
    }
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
  private train: THREE.Group; private plane: THREE.Group; private door: THREE.Mesh;
  private busRiver: THREE.Group; private busCity: THREE.Group;
  private car1: THREE.Group; private car2: THREE.Group; private car3: THREE.Group;
  private truck: THREE.Group; private coin: THREE.Group;
  private carFire: THREE.Group; private fireCones: THREE.Mesh[] = []; private fireSmoke: THREE.Mesh[] = [];
  private trainSplash: THREE.Mesh[] = []; private busSplash: THREE.Mesh[] = [];
  private trainSmoke: THREE.Mesh[] = []; private busSmoke: THREE.Mesh[] = [];
  private planeSmoke: THREE.Mesh[] = []; private gorgeSmoke: THREE.Mesh[] = []; private carSmoke: THREE.Mesh[] = [];
  private scorchCar1: THREE.Mesh; private scorchCar2: THREE.Mesh;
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
    // ---- 10 big puff clouds, always visible (billboarded toward the camera) ----
    // Warm golden clouds in the callback (shot 8), white in the day shots.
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

    // ---- static world: ground (with a real pit for the gorge), river, roads, square ----
    const b = new Batch();
    M.ground = lam("fsGround", () => ({ map: grassHD() }));
    M.dirt = lam("fsDirt", () => ({ color: "#8a6a4a" }));
    M.sand = lam("fsSand", () => ({ color: "#c8a878" }));
    M.river = lam("fsRiver", () => ({ map: water() }));
    M.rock = lam("fsRock", () => ({ color: "#7a6a5c" }));
    M.rockDark = lam("fsRockDark", () => ({ color: "#4a3f38" }));
    M.scorch = lam("fsScorch", () => ({ color: "#3a2a20" }));
    // ground: south of the gorge + two north strips, leaving the gorge pit open (x -60..-40, z -75..-62)
    b.add(quadUp(-130, 130, -62, 110, 40, 60), M.ground);
    b.add(quadUp(-130, -60, -130, -62, 12, 12), M.ground);
    b.add(quadUp(-40, 130, -130, -62, 20, 12), M.ground);
    // the gorge: floor 28 m down + back wall + side walls (dark rock)
    b.add(quadUp(-60, -40, -75, -62, 4, 3, -28), M.rockDark);
    b.add(quad(V(-60, -28, -75), V(-40, -28, -75), V(-40, 0, -75), V(-60, 0, -75)), M.rock);
    b.add(quad(V(-60, -28, -75), V(-60, -28, -62), V(-60, 0, -62), V(-60, 0, -75)), M.rock);
    b.add(quad(V(-40, -28, -62), V(-40, -28, -75), V(-40, 0, -75), V(-40, 0, -62)), M.rock);
    // the icy river (bright blue + white flow lines from the water texture)
    b.add(quadUp(-60, 70, -48, -36, 20, 2, 0.07), M.river);
    b.add(quadUp(-60, 70, -36, -33, 20, 1, 0.04), M.sand); // south river bank
    b.add(quadUp(-60, 70, -51, -48, 20, 1, 0.04), M.sand); // north river bank
    // the railway track bed + two steel rails
    b.add(quadUp(-30, 15, -34.5, -31.5, 8, 1, 0.06), M.dirt);
    b.add(boxGeo(V(-30, 0.08, -32.75), V(15, 0.14, -32.6), 1), lam("fsRail", () => ({ color: "#8a8a96" })));
    b.add(boxGeo(V(-30, 0.08, -33.4), V(15, 0.14, -33.25), 1), lam("fsRail", () => ({ color: "#8a8a96" })));
    b.add(quadUp(10, 55, -31, -28, 8, 1, 0.05), M.dirt); // riverside road (1966 bus)
    b.add(quadUp(-35, 35, 8.5, 11.5, 12, 1, 0.05), M.dirt); // car-fire road
    b.add(quadUp(52, 58, 0, 25, 1, 4, 0.05), M.dirt); // Zagreb street
    b.add(quadUp(-75, -40, -57, -53, 6, 1, 0.05), M.dirt); // mountain cliff road
    b.add(quadUp(22, 38, 22, 38, 3, 3, 0.05), M.dirt); // lottery square
    b.add(quadUp(-6, 6, 42, 54, 2, 2, 0.05), M.dirt); // garden path
    b.build(R);
    // scorched ground patches under the two burned cars (appear after each fire)
    const mkScorch = (x: number, z: number, r: number) => {
      const sc = new THREE.Mesh(new THREE.CircleGeometry(r, 24), M.scorch);
      sc.rotation.x = -Math.PI / 2; sc.position.set(x, 0.03, z); sc.scale.setScalar(0.001);
      sc.receiveShadow = true;
      R.add(sc);
      return sc;
    };
    this.scorchCar1 = mkScorch(CAR1[0], CAR1[2], 2.2);
    this.scorchCar2 = mkScorch(CAR2[0], CAR2[2], 2.2);

    // ---- houses: farmhouse, village houses, Zagreb houses, lottery house, garden house ----
    {
      const hb = new Batch();
      house(hb, FARMHOUSE[0], FARMHOUSE[2], 0.3, 7, 6, 5, 1); // farmhouse by the hayfield
      house(hb, -24, 6, 0.5, 6, 5, 4.5, 2); // village house
      house(hb, 14, -14, -0.3, 7, 6, 5, 3); // village house
      house(hb, -38, 20, 0.8, 6, 5, 4.5, 4); // coin-field house
      house(hb, 44, 4, Math.PI / 2, 7, 6, 5.5, 5); // Zagreb house (faces the street)
      house(hb, 66, 18, -Math.PI / 2, 7, 6, 5, 6); // Zagreb house (faces the street)
      house(hb, LOTTERY_HOUSE[0], LOTTERY_HOUSE[2], -0.4, 8, 7, 6, 0); // Frane's new house
      house(hb, -14, 44, 0.6, 6, 5, 4.5, 7); // garden house
      hb.build(R);
    }

    // ---- the big haystack at (0,0,-6): a wide rounded dome (never a cone) + straw tufts ----
    // Round and smooth — Kualitas Referensi, Video Es Puter. Frane sits up on the
    // front slope (story.ts FRANE_HAY at y 1.55, z -3.2).
    {
      const g = new THREE.Group();
      const hayMat = twoTone(new THREE.MeshLambertMaterial({ color: "#d8a95f" }), 0.15);
      const hayDark = twoTone(new THREE.MeshLambertMaterial({ color: "#b88a45" }), 0.15);
      const dome = new THREE.Mesh(new THREE.SphereGeometry(4.2, 20, 14), hayMat);
      dome.scale.set(1, 0.58, 1); dome.position.y = 0.02; dome.castShadow = true; dome.receiveShadow = true;
      g.add(dome);
      const peak = new THREE.Mesh(new THREE.SphereGeometry(2.2, 16, 10), hayDark);
      peak.scale.set(1, 0.5, 1); peak.position.y = 1.9; peak.castShadow = true;
      g.add(peak);
      // straw tufts sticking out of the top: thin tilted cylinders, golden
      const strawMat = twoTone(new THREE.MeshLambertMaterial({ color: "#e8c33a" }), 0.15);
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2 + 0.4;
        const st = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 1.1, 5), strawMat);
        st.position.set(Math.cos(a) * 0.9, 2.9, Math.sin(a) * 0.9);
        st.rotation.set(Math.sin(a) * 0.5, 0, Math.cos(a) * 0.5);
        g.add(st);
      }
      // straw on the front (camera-side) slope, so the mound reads as straw
      // and not a bare yellow hill in the S1b/S3b close-ups — kept to the
      // SIDES of the dome: a stick in the middle would grow out of Frane's
      // face (he sits at the dome's south edge, x 0, z -3.2)
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI;
        if (Math.abs(Math.cos(a)) < 0.45) continue;
        const d = 3.2 + (i % 2) * 0.4;
        const st = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.045, 0.6, 5), strawMat);
        const y = 0.02 + 0.58 * Math.sqrt(Math.max(0, 4.2 * 4.2 - d * d));
        st.position.set(Math.cos(a) * d, y + 0.1, Math.sin(a) * d);
        st.rotation.set(Math.sin(a) * 0.7, 0, -Math.cos(a) * 0.7);
        g.add(st);
      }
      g.position.set(HAYSTACK[0], 0, HAYSTACK[2]);
      R.add(g);
    }

    // ---- the 1962 train at (-8,0,-33): locomotive + tender + 2 carriages, on the track ----
    // Real-life check: a train has a locomotive with a chimney, carriages with
    // windows, and round wheels on the rails — never a floating box. The group
    // tilts (rotation.x) and sinks into the river after "jumped" (365f).
    {
      const g = new THREE.Group();
      const bodyMat = twoTone(new THREE.MeshLambertMaterial({ color: "#3a3f52" }), 0.15);
      const carMat = twoTone(new THREE.MeshLambertMaterial({ color: "#5a3f3a" }), 0.15);
      const winMat = twoTone(new THREE.MeshLambertMaterial({ color: "#b8d0ec" }), 0.15);
      const tireMat = twoTone(new THREE.MeshLambertMaterial({ color: "#2a2a2a" }), 0.15);
      const roofMat = twoTone(new THREE.MeshLambertMaterial({ color: "#2f333f" }), 0.15);
      // locomotive: boiler + cab + chimney
      const boiler = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 3.4, 12), bodyMat);
      boiler.rotation.z = Math.PI / 2; boiler.position.set(-4.5, 1.3, 0); boiler.castShadow = true;
      g.add(boiler);
      const cab = new THREE.Mesh(new THREE.BoxGeometry(1.8, 2.2, 2.0), bodyMat);
      cab.position.set(-2.2, 1.5, 0); cab.castShadow = true;
      g.add(cab);
      const chim = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.3, 1.0, 8), tireMat);
      chim.position.set(-6.0, 2.6, 0);
      g.add(chim);
      // tender (coal car) behind the locomotive
      const tender = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.4, 1.9), carMat);
      tender.position.set(0.2, 1.1, 0); tender.castShadow = true;
      g.add(tender);
      // two passenger carriages with window strips
      for (const cx of [3.6, 8.0]) {
        const car = new THREE.Mesh(new THREE.BoxGeometry(4.0, 2.0, 2.0), carMat);
        car.position.set(cx, 1.4, 0); car.castShadow = true;
        g.add(car);
        const roof = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.25, 2.1), roofMat);
        roof.position.set(cx, 2.5, 0);
        g.add(roof);
        for (const sz of [1.02, -1.02]) {
          const win = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.7, 0.06), winMat);
          win.position.set(cx, 1.6, sz);
          g.add(win);
        }
      }
      // wheels: 8 round wheels touching the rails (r 0.42, centre y 0.42)
      for (const wx of [-5.5, -3.5, -1.5, 0.8, 2.6, 4.6, 7.0, 9.0]) {
        for (const wz of [0.85, -0.85]) {
          const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.2, 12), tireMat);
          wheel.rotation.x = Math.PI / 2; wheel.position.set(wx, 0.42, wz);
          g.add(wheel);
        }
      }
      g.position.set(TRAIN[0], 0, TRAIN[2]);
      R.add(g);
      this.train = g;
    }

    // ---- the plane at y=26, z=-60: fuselage + nose + wings + tail + windows ----
    // The door is a SEPARATE mesh (it tears off at "door", 630f).
    {
      const g = new THREE.Group();
      const bodyMat = twoTone(new THREE.MeshLambertMaterial({ color: "#e8e4da" }), 0.15);
      const wingMat = twoTone(new THREE.MeshLambertMaterial({ color: "#3f6fb5" }), 0.15);
      const winMat = twoTone(new THREE.MeshLambertMaterial({ color: "#b8d0ec" }), 0.15);
      const fus = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 9, 14), bodyMat);
      fus.rotation.z = Math.PI / 2; fus.castShadow = true;
      g.add(fus);
      const nose = new THREE.Mesh(new THREE.SphereGeometry(1.1, 14, 10), bodyMat);
      nose.scale.set(1.4, 1, 1); nose.position.x = 4.5;
      g.add(nose);
      const wing = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.18, 9), wingMat);
      wing.position.set(0.5, -0.2, 0); wing.castShadow = true;
      g.add(wing);
      const tail = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.2, 0.18), wingMat);
      tail.position.set(-4.2, 1.0, 0);
      g.add(tail);
      const stab = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.16, 3.4), wingMat);
      stab.position.set(-4.2, 0.2, 0);
      g.add(stab);
      for (const sz of [1.12, -1.12]) {
        const win = new THREE.Mesh(new THREE.BoxGeometry(6.5, 0.5, 0.06), winMat);
        win.position.set(0.3, 0.3, sz);
        g.add(win);
      }
      g.position.set(-45, 26, -60);
      R.add(g);
      this.plane = g;
      // the door panel: sits on the fuselage side until it tears off
      this.door = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.3, 0.1),
        twoTone(new THREE.MeshLambertMaterial({ color: "#c8323a", transparent: true }), 0.15));
      this.door.castShadow = true;
      R.add(this.door);
    }

    // ---- a bus builder: body + window strip + roof + 4 round wheels ----
    const makeBus = (color: string) => {
      const g = new THREE.Group();
      const bodyMat = twoTone(new THREE.MeshLambertMaterial({ color }), 0.15);
      const winMat = twoTone(new THREE.MeshLambertMaterial({ color: "#b8d0ec" }), 0.15);
      const tireMat = twoTone(new THREE.MeshLambertMaterial({ color: "#2a2a2a" }), 0.15);
      const hubMat = twoTone(new THREE.MeshLambertMaterial({ color: "#c8c8c8" }), 0.15);
      const body = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.2, 7.5), bodyMat);
      body.position.y = 1.5; body.castShadow = true;
      g.add(body);
      const roof = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.25, 7.6), twoTone(new THREE.MeshLambertMaterial({ color: "#e8e4da" }), 0.15));
      roof.position.y = 2.7;
      g.add(roof);
      for (const sx of [1.12, -1.12]) {
        const win = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.8, 6.4), winMat);
        win.position.set(sx, 1.9, 0);
        g.add(win);
      }
      const shield = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.8, 0.06), winMat);
      shield.position.set(0, 1.9, 3.78);
      g.add(shield);
      for (const [wx, wz] of [[-1.05, 2.4], [1.05, 2.4], [-1.05, -2.4], [1.05, -2.4]] as const) {
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.3, 14), tireMat);
        wheel.rotation.z = Math.PI / 2; wheel.position.set(wx, 0.45, wz); wheel.castShadow = true;
        g.add(wheel);
        const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.32, 10), hubMat);
        hub.rotation.z = Math.PI / 2; hub.position.set(wx, 0.45, wz);
        g.add(hub);
      }
      return g;
    };
    // ---- the 1966 bus: skids off the riverside road into the river (907-952f) ----
    // The bus faces the river (-z): it skids FORWARD into the water, front dipping down.
    this.busRiver = makeBus("#c8352c");
    this.busRiver.rotation.y = Math.PI;
    this.busRiver.position.set(BUS_RIVER[0], 0, BUS_RIVER[2]);
    R.add(this.busRiver);
    // the 1995 Zagreb bus: drives toward Frane on the street (1290-1344f)
    this.busCity = makeBus("#2f6fb5");
    this.busCity.position.set(BUS_CITY[0], 0, 2);
    R.add(this.busCity);

    // ---- a car builder: body + cabin + windows + 4 round wheels + headlights ----
    // Real-life check: a car has FOUR round wheels touching the ground, a cabin
    // with windows, headlights, a bumper — never a floating box.
    const makeCar = (color: string) => {
      const g = new THREE.Group();
      const bodyMat = twoTone(new THREE.MeshLambertMaterial({ color }), 0.15);
      const winMat = twoTone(new THREE.MeshLambertMaterial({ color: "#b8d0ec" }), 0.15);
      const tireMat = twoTone(new THREE.MeshLambertMaterial({ color: "#2a2a2a" }), 0.15);
      const hubMat = twoTone(new THREE.MeshLambertMaterial({ color: "#c8c8c8" }), 0.15);
      const lampMat = twoTone(new THREE.MeshLambertMaterial({ color: "#ffe9a8" }), 0.15);
      const body = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.7, 1.7), bodyMat);
      body.position.y = 0.75; body.castShadow = true;
      g.add(body);
      const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.65, 1.55), bodyMat);
      cabin.position.set(-0.2, 1.4, 0); cabin.castShadow = true;
      g.add(cabin);
      for (const sz of [0.8, -0.8]) {
        const win = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.45, 0.06), winMat);
        win.position.set(-0.2, 1.45, sz);
        g.add(win);
      }
      const shield = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.45, 1.4), winMat);
      shield.position.set(0.78, 1.45, 0);
      g.add(shield);
      for (const hz of [0.5, -0.5]) {
        const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.06, 10), lampMat);
        lamp.rotation.z = Math.PI / 2; lamp.position.set(1.83, 0.8, hz);
        g.add(lamp);
      }
      const bumper = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.2, 1.7), tireMat);
      bumper.position.set(1.85, 0.45, 0);
      g.add(bumper);
      for (const [wx, wz] of [[1.15, 0.85], [1.15, -0.85], [-1.15, 0.85], [-1.15, -0.85]] as const) {
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.28, 14), tireMat);
        wheel.rotation.x = Math.PI / 2; wheel.position.set(wx, 0.38, wz); wheel.castShadow = true;
        g.add(wheel);
        const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.3, 10), hubMat);
        hub.rotation.x = Math.PI / 2; hub.position.set(wx, 0.38, wz);
        g.add(hub);
      }
      return g;
    };
    this.car1 = makeCar("#8a3a2a"); // the 1970 car (burns)
    this.car1.position.set(CAR1[0], 0, CAR1[2]);
    R.add(this.car1);
    this.car2 = makeCar("#3a5a8a"); // the 1973 car (burns)
    this.car2.position.set(CAR2[0], 0, CAR2[2]);
    R.add(this.car2);
    this.car3 = makeCar("#5a7a3a"); // the 1996 car (plunges into the gorge)
    this.car3.position.set(CAR3[0], 0, CAR3[2]);
    R.add(this.car3);

    // ---- the UN truck on the mountain road: cab + canvas-covered bed + 4 wheels ----
    {
      const g = new THREE.Group();
      const bodyMat = twoTone(new THREE.MeshLambertMaterial({ color: "#e8e4da" }), 0.15);
      const bedMat = twoTone(new THREE.MeshLambertMaterial({ color: "#7a8a6a" }), 0.15);
      const winMat = twoTone(new THREE.MeshLambertMaterial({ color: "#b8d0ec" }), 0.15);
      const tireMat = twoTone(new THREE.MeshLambertMaterial({ color: "#2a2a2a" }), 0.15);
      const hubMat = twoTone(new THREE.MeshLambertMaterial({ color: "#c8c8c8" }), 0.15);
      const cab = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.5, 1.9), bodyMat);
      cab.position.set(1.6, 1.3, 0); cab.castShadow = true;
      g.add(cab);
      const shield = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.7, 1.6), winMat);
      shield.position.set(2.36, 1.5, 0);
      g.add(shield);
      const bed = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.6, 2.0), bedMat);
      bed.position.set(-1.2, 1.3, 0); bed.castShadow = true;
      g.add(bed);
      const ch = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.4, 1.8), tireMat);
      ch.position.y = 0.6;
      g.add(ch);
      for (const [wx, wz] of [[2.0, 0.95], [2.0, -0.95], [-1.8, 0.95], [-1.8, -0.95]] as const) {
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.3, 14), tireMat);
        wheel.rotation.x = Math.PI / 2; wheel.position.set(wx, 0.45, wz); wheel.castShadow = true;
        g.add(wheel);
        const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.32, 10), hubMat);
        hub.rotation.x = Math.PI / 2; hub.position.set(wx, 0.45, wz);
        g.add(hub);
      }
      g.position.set(TRUCK[0], 0, TRUCK[2]);
      R.add(g);
      this.truck = g;
    }

    // ---- the cliff tree at (-47,0,-57): the big tree Frane clings to ----
    // A hero tree, built by hand (not from the ring): thick trunk + 5 round lobes.
    {
      const g = new THREE.Group();
      const trunkMat = twoTone(new THREE.MeshLambertMaterial({ color: "#8f5d3b" }), 0.15);
      const leafMat = twoTone(new THREE.MeshLambertMaterial({ color: "#2f6b28" }), 0.15);
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.55, 4.5, 10), trunkMat);
      trunk.position.y = 2.25; trunk.castShadow = true;
      g.add(trunk);
      const lobes: [number, number, number, number][] = [
        [0, 5.6, 0, 2.4], [-1.4, 4.8, 0.6, 1.7], [1.3, 5.0, -0.5, 1.6], [0.3, 6.8, 0.2, 1.5], [-0.6, 6.2, -0.9, 1.3],
      ];
      for (const [lx, ly, lz, lr] of lobes) {
        const lobe = new THREE.Mesh(new THREE.SphereGeometry(lr, 24, 18), leafMat);
        lobe.position.set(lx, ly, lz); lobe.castShadow = true;
        g.add(lobe);
      }
      g.position.set(TREE_CLIFF[0], 0, TREE_CLIFF[2]);
      R.add(g);
    }

    // ---- the big coin in S6a: a gold disc that flips in the sky above the crowd ----
    {
      const g = new THREE.Group();
      const goldMat = twoTone(new THREE.MeshLambertMaterial({ color: "#e8c33a" }), 0.15);
      const goldDark = twoTone(new THREE.MeshLambertMaterial({ color: "#c8a020" }), 0.15);
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 0.12, 24), goldMat);
      disc.rotation.x = Math.PI / 2; disc.castShadow = true;
      g.add(disc);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.12, 8, 24), goldDark);
      g.add(rim);
      const star = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.14, 5), goldDark);
      star.rotation.x = Math.PI / 2;
      g.add(star);
      g.position.set(COIN_FIELD[0], 6.5, COIN_FIELD[2]);
      g.scale.setScalar(0.001);
      R.add(g);
      this.coin = g;
    }

    // ---- the boat Frane bought: hull + mast + triangular sail, on the square grass ----
    {
      const g = new THREE.Group();
      const hullMat = twoTone(new THREE.MeshLambertMaterial({ color: "#8a3a2a" }), 0.15);
      const sailMat = twoTone(new THREE.MeshLambertMaterial({ color: "#f4f0e6" }), 0.15);
      const hull = new THREE.Mesh(new THREE.SphereGeometry(1.6, 14, 8), hullMat);
      hull.scale.set(1.4, 0.35, 0.6); hull.position.y = 0.5; hull.castShadow = true;
      g.add(hull);
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.6, 8), twoTone(new THREE.MeshLambertMaterial({ color: "#6e4b33" }), 0.15));
      mast.position.y = 1.8;
      g.add(mast);
      const sail = new THREE.Mesh(tri(V(0, 1.0, 0), V(0, 3.0, 0), V(1.3, 1.0, 0)), sailMat);
      sail.castShadow = true;
      g.add(sail);
      g.position.set(BOAT[0], 0, BOAT[2]);
      g.rotation.y = -0.5;
      R.add(g);
    }

    // ---- the garden bench at (0,0,48): seat + back + legs, facing +z (the camera) ----
    {
      const g = new THREE.Group();
      const woodMat = twoTone(new THREE.MeshLambertMaterial({ color: "#6e4b33" }), 0.15);
      const seat = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.12, 0.7), woodMat);
      seat.position.y = 0.55; seat.castShadow = true;
      g.add(seat);
      const back = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.7, 0.1), woodMat);
      back.position.set(0, 1.0, -0.32); back.rotation.x = -0.12; back.castShadow = true;
      g.add(back);
      for (const [lx, lz] of [[-0.95, -0.25], [0.95, -0.25], [-0.95, 0.25], [0.95, 0.25]] as const) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.55, 0.1), woodMat);
        leg.position.set(lx, 0.28, lz);
        g.add(leg);
      }
      g.position.set(BENCH[0], 0, BENCH[2]);
      R.add(g);
    }

    // ---- the burning car: LAYERED flame cones + grey smoke puffs ----
    // Positioned every frame from flameAt(f) (1970 car, then 1973 car).
    // Layered on purpose: the yellow CORE is TALLER than the orange mid so it
    // pokes out the top — a single cone reads as a flat orange triangle.
    {
      this.carFire = new THREE.Group();
      const f1 = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.2, 10),
        new THREE.MeshBasicMaterial({ color: "#c22e12", transparent: true, opacity: 0, fog: false }));
      f1.position.y = 0.6; f1.rotation.z = 0.08;
      const f2 = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.5, 10),
        new THREE.MeshBasicMaterial({ color: "#e86a2a", transparent: true, opacity: 0, fog: false }));
      f2.position.y = 0.75; f2.rotation.z = -0.06;
      const f3 = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.8, 10),
        new THREE.MeshBasicMaterial({ color: "#ffd98a", transparent: true, opacity: 0, fog: false }));
      f3.position.y = 1.0; f3.rotation.z = 0.1;
      f1.layers.set(NOINK); f2.layers.set(NOINK); f3.layers.set(NOINK);
      this.fireCones.push(f1, f2, f3);
      this.carFire.add(f1, f2, f3);
      const smokeMat = new THREE.MeshLambertMaterial({ color: "#8a8a8a", transparent: true, opacity: 0 });
      for (let i = 0; i < 2; i++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(0.5, 8, 6), smokeMat.clone());
        puff.position.y = 2.0 + i * 0.6;
        puff.layers.set(NOINK);
        this.fireSmoke.push(puff);
        this.carFire.add(puff);
      }
      this.carFire.visible = false;
      this.carFire.frustumCulled = false;
      R.add(this.carFire);
    }

    // ---- splash foam: white flattened puffs at the water surface where the
    // train (365f) and the bus (872f) hit the river ----
    {
      const foamMat = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0, fog: false });
      for (let i = 0; i < 5; i++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(0.7, 10, 8), foamMat.clone());
        puff.scale.set(1, 0.45, 1);
        puff.position.set(-8 + (i - 2) * 1.4, 0.15, -38.5 + (i % 2) * 1.2);
        puff.layers.set(NOINK);
        this.trainSplash.push(puff);
        R.add(puff);
      }
      for (let i = 0; i < 5; i++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(0.7, 10, 8), foamMat.clone());
        puff.scale.set(1, 0.45, 1);
        puff.position.set(32 + (i - 2) * 1.4, 0.15, -36.5 + (i % 2) * 1.2);
        puff.layers.set(NOINK);
        this.busSplash.push(puff);
        R.add(puff);
      }
    }

    // ---- smoke columns: train (after the plunge), bus (after the skid),
    // plane crash site (after 676f), gorge (after the car plunges), burning car ----
    {
      const smokeMat = new THREE.MeshLambertMaterial({ color: "#b8b8b8", transparent: true, opacity: 0 });
      const mk = (x: number, y: number, z: number, n: number, r: number) => {
        const out: THREE.Mesh[] = [];
        for (let i = 0; i < n; i++) {
          const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), smokeMat.clone());
          puff.position.set(x, y + i * 1.5, z);
          puff.layers.set(NOINK);
          out.push(puff);
          R.add(puff);
        }
        return out;
      };
      this.trainSmoke = mk(-8, 2.5, -34, 4, 0.9);
      this.busSmoke = mk(32, 2.2, -34, 3, 0.7);
      this.planeSmoke = mk(45, 2, -60, 4, 1.1);
      this.gorgeSmoke = mk(-52, -24, -69, 3, 1.4);
      this.carSmoke = mk(0, 2.5, 10, 3, 0.7);
    }

    // ---- mountains ringing the horizon: big rounded hills ----
    {
      const b2 = new Batch();
      const hill = new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2);
      const hm = [lam("fsHillA", () => ({ color: "#78b257" })), lam("fsHillB", () => ({ color: "#6aa24e" })), lam("fsHillC", () => ({ color: "#8bbf63" }))];
      ([[-360, 250, 190, 52, 120], [140, 380, 240, 64, 140], [430, 150, 170, 48, 130], [-440, -130, 190, 44, 150], [-90, -390, 250, 58, 140],
        [320, -330, 210, 54, 130], [520, -60, 160, 40, 120], [-560, 60, 200, 46, 140]] as const).forEach(([x, z, sx, sy, sz], i) =>
        b2.add(hill, hm[i % 3], new THREE.Matrix4().compose(V(x, -2, z), new THREE.Quaternion(), V(sx, sy, sz))));
      b2.build(R);
    }

    // ---- trees: MANY, round sphere canopies ----
    // Keep-out circles around every set piece + the roads/river/street, then
    // camClear (6 m from every camera, 3 m from every look-ray).
    {
      const trunks: THREE.BufferGeometry[] = [], leaves: THREE.BufferGeometry[] = [];
      let seed = 17;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const keepOut = (x: number, z: number) =>
        Math.hypot(x - HAYSTACK[0], z - HAYSTACK[2]) < 7 ||
        Math.hypot(x - FARMHOUSE[0], z - FARMHOUSE[2]) < 9 ||
        Math.hypot(x - TRAIN[0], z - TRAIN[2]) < 9 ||
        Math.hypot(x - BUS_RIVER[0], z - BUS_RIVER[2]) < 7 ||
        Math.hypot(x - CAR1[0], z - CAR1[2]) < 5 ||
        Math.hypot(x - CAR2[0], z - CAR2[2]) < 5 ||
        Math.hypot(x - 55, z - 12) < 9 || // Zagreb street
        Math.hypot(x - TREE_CLIFF[0], z - TREE_CLIFF[2]) < 5 ||
        Math.hypot(x - COIN_FIELD[0], z - COIN_FIELD[2]) < 8 ||
        Math.hypot(x - 30, z - 30) < 9 || // lottery square
        Math.hypot(x - GARDEN[0], z - GARDEN[2]) < 8 ||
        Math.hypot(x - LOTTERY_HOUSE[0], z - LOTTERY_HOUSE[2]) < 8 ||
        Math.hypot(x + 24, z - 6) < 7 || Math.hypot(x - 14, z + 14) < 7 || // village houses
        Math.hypot(x + 38, z - 20) < 7 || Math.hypot(x + 14, z - 44) < 7 ||
        Math.hypot(x - 44, z - 4) < 7 || Math.hypot(x - 66, z - 18) < 7 || // Zagreb houses
        (z > -50 && z < -34 && x > -62 && x < 72) || // the river
        (z > 7 && z < 13 && x > -37 && x < 37) || // car-fire road
        (z > -32 && z < -27 && x > 8 && x < 57) || // riverside road
        (x > 51 && x < 59 && z > -2 && z < 27) || // Zagreb street strip
        (z > -58 && z < -52 && x > -77 && x < -38) || // cliff road
        (x > -62 && x < -38 && z > -77 && z < -60); // the gorge
      const tryTree = (x: number, z: number, h: number, i: number) => {
        if (keepOut(x, z)) return false;
        if (!camClear(x, z, h)) return false;
        addTree(trunks, leaves, x, z, h, i * 1.7 + 1);
        return true;
      };
      let placed = 0;
      for (let i = 0; i < 40 && placed < 14; i++) { // hayfield ring
        const a = (i / 40) * Math.PI * 2 + rnd() * 0.3;
        const r = 13 + rnd() * 9;
        if (tryTree(Math.cos(a) * r, Math.sin(a) * r, 9 + rnd() * 5, i)) placed++;
      }
      placed = 0;
      for (let i = 0; i < 60 && placed < 24; i++) { // far ring
        const a = (i / 60) * Math.PI * 2 + rnd() * 0.2;
        const r = 45 + rnd() * 25;
        if (tryTree(Math.cos(a) * r, Math.sin(a) * r, 10 + rnd() * 5, i + 100)) placed++;
      }
      placed = 0;
      for (let i = 0; i < 30 && placed < 10; i++) { // far tree line
        const a = (i / 30) * Math.PI * 2;
        if (tryTree(Math.cos(a) * (85 + rnd() * 15), -20 + Math.sin(a) * 90, 11 + rnd() * 4, i + 200)) placed++;
      }
      const riverSpots: [number, number, number][] = [[-40, -52, 9], [50, -52, 10], [60, -30, 9], [-50, -30, 8]];
      riverSpots.forEach(([x, z, h], i) => tryTree(x, z, h, i * 2.3 + 4));
      const fieldSpots: [number, number, number][] = [[-35, 38, 8], [-12, 40, 9], [42, 40, 8], [18, 42, 9], [-45, -18, 8], [60, 30, 9]];
      fieldSpots.forEach(([x, z, h], i) => tryTree(x, z, h, i * 3.1 + 7));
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
        (z > -50 && z < -34 && x > -62 && x < 72) || // the river
        (z > 7.5 && z < 11.5 && x > -37 && x < 37) || // car-fire road
        (z > -32 && z < -27 && x > 8 && x < 57) || // riverside road
        (x > 51 && x < 59 && z > -2 && z < 27) || // Zagreb street
        (z > -58 && z < -52 && x > -77 && x < -38) || // cliff road
        (x > 22 && x < 38 && z > 22 && z < 38) || // lottery square
        (z > -34.5 && z < -31.5 && x > -30 && x < 15) || // railway track
        (x > -62 && x < -38 && z > -77 && z < -60); // the gorge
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

    // ---- rocks: grey flattened boulders near the river + the cliff, raised 0.06 ----
    {
      const parts: THREE.BufferGeometry[] = [];
      let seed = 41;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let i = 0; i < 12; i++) { // river bank rocks
        const a = (i / 12) * Math.PI * 2 + rnd() * 0.4;
        const r = 8.5 + rnd() * 3;
        const x = -8 + Math.cos(a) * r, z = -42 + Math.sin(a) * r;
        if (z > -36 || z < -48) continue;
        const s = new THREE.SphereGeometry(0.35 + rnd() * 0.4, 10, 8);
        s.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.06, z), new THREE.Quaternion(), new THREE.Vector3(1, 0.55, 1)));
        parts.push(s);
      }
      for (let i = 0; i < 10; i++) { // cliff rocks
        const x = -62 + rnd() * 20, z = -58 + rnd() * 8;
        const s = new THREE.SphereGeometry(0.3 + rnd() * 0.4, 10, 8);
        s.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.06, z), new THREE.Quaternion(), new THREE.Vector3(1, 0.55, 1)));
        parts.push(s);
      }
      for (let i = 0; i < 10; i++) { // field rocks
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

    // ---- round bushes (flattened spheres) + flowers near the hayfield, square and garden ----
    {
      const bushParts: THREE.BufferGeometry[] = [];
      let seed = 61;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let i = 0; i < 16; i++) {
        const x = -50 + rnd() * 100, z = -60 + rnd() * 110;
        if (z > -50 && z < -34) continue;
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

    // ---- small birds circling in the day sky (they fly in both day and golden) ----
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
    untone(L.fog, this.fog.color);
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
      (m2.material as THREE.MeshBasicMaterial).color.set(s.light === "golden" ? "#ffd2a8" : "#ffffff");
    }
    // ---- the train: tilts into the river after "jumped" (365f) ----
    {
      const tt = trainTiltAt(f);
      this.train.rotation.x = -tt.tilt;
      this.train.position.set(TRAIN[0], tt.y, tt.z);
    }
    // ---- the plane: flies across the sky, dives after "crashed" (716f) ----
    {
      const p = planeAt(f);
      this.plane.position.set(p.x, p.y, -60);
      this.plane.rotation.z = -p.pitch * 0.6;
      this.plane.rotation.x = 0;
      // the door: visible attached on the fuselage side until 630f, then it
      // tears off and tumbles down (transparent so it can fade out, no pop)
      const d = doorAt(f);
      this.door.visible = f >= 551 && (f < DOOR || d.alpha > 0.01);
      if (this.door.visible) {
        this.door.position.set(d.x, d.y, d.z);
        this.door.rotation.set(d.rot, d.rot * 0.7, d.rot * 0.4);
        (this.door.material as THREE.MeshLambertMaterial).opacity = f < DOOR ? 1 : d.alpha;
      }
    }
    // ---- the 1966 bus: skids into the river after "skidded" (915f) ----
    {
      const bs = busSkidAt(f);
      this.busRiver.rotation.x = -bs.tilt;
      this.busRiver.position.set(BUS_RIVER[0], bs.y, bs.z);
    }
    // ---- the 1995 Zagreb bus: drives toward Frane (1290-1344f) ----
    this.busCity.position.set(BUS_CITY[0], 0, busCityAt(f).z);
    // ---- the UN truck: approaches on the mountain road (1261-1321f) ----
    this.truck.position.set(truckAt(f).x, 0, TRUCK[2]);
    // ---- the 1996 car: plunges into the gorge after "plunge" (1356f) ----
    {
      const cp = carPlungeAt(f);
      this.car3.visible = cp.alpha > 0.01;
      if (this.car3.visible) {
        this.car3.position.set(cp.x, cp.y, cp.z);
        this.car3.rotation.x = -cp.pitch;
      }
    }
    // ---- the big coin: flips in the sky above the crowd (S6) ----
    {
      const cn = coinAt(f);
      this.coin.visible = cn.scale > 0.01;
      if (this.coin.visible) {
        this.coin.position.set(COIN_FIELD[0], cn.y, COIN_FIELD[2]);
        this.coin.rotation.x = cn.rot;
        this.coin.rotation.y = 0.3;
        this.coin.scale.setScalar(Math.max(0.001, cn.scale));
      }
    }
    // ---- the burning car: layered flame cones + smoke (1970, then 1973) ----
    {
      const fl = flameAt(f);
      this.carFire.visible = fl.alpha > 0.01;
      if (this.carFire.visible) {
        this.carFire.position.set(fl.pos[0], fl.pos[1], fl.pos[2]);
        const flick = 1 + Math.sin(f * 0.9) * 0.1 + Math.sin(f * 1.7) * 0.06;
        this.carFire.scale.set(flick, 1 + Math.sin(f * 1.3) * 0.15, flick);
        for (const cone of this.fireCones) (cone.material as THREE.MeshBasicMaterial).opacity = fl.alpha;
        this.fireSmoke.forEach((puff, i) => {
          const u = ((f * 0.01 + i * 0.5) % 1);
          puff.position.set(Math.sin(f * 0.3 + i) * 0.15, 2.0 + u * 2.0, 0);
          puff.scale.setScalar(0.7 + u * 0.9);
          (puff.material as THREE.MeshLambertMaterial).opacity = fl.alpha * 0.5 * (1 - u * 0.5);
        });
      }
    }
    // ---- splash foam where the train and the bus hit the river ----
    {
      const tu = trainSplashAt(f);
      this.trainSplash.forEach((puff, i) => {
        puff.visible = tu > 0.01;
        if (!puff.visible) return;
        const u = ((f * 0.008 + i * 0.2) % 1);
        puff.scale.set(0.6 + u * 1.2, 0.45 * (0.6 + u), 0.6 + u * 1.2);
        (puff.material as THREE.MeshBasicMaterial).opacity = tu * 0.9 * (1 - u * 0.6);
      });
      const bu = busSplashAt(f);
      this.busSplash.forEach((puff, i) => {
        puff.visible = bu > 0.01;
        if (!puff.visible) return;
        const u = ((f * 0.008 + i * 0.2) % 1);
        puff.scale.set(0.6 + u * 1.2, 0.45 * (0.6 + u), 0.6 + u * 1.2);
        (puff.material as THREE.MeshBasicMaterial).opacity = bu * 0.9 * (1 - u * 0.6);
      });
    }
    // ---- smoke columns: train / bus / plane crash / gorge / burning car ----
    const smokeCol = (puffs: THREE.Mesh[], u0: number, bx: number, by: number, bz: number, spread: number, rise: number) => {
      puffs.forEach((puff, i) => {
        const u = ((f * 0.004 + i * 0.25) % 1);
        puff.visible = u0 > 0.01;
        if (!puff.visible) return;
        puff.position.set(bx + u * spread, by + u * rise, bz - u * 1);
        // SMALL + faint + flattened: big opaque spheres read as soap bubbles
        puff.scale.setScalar(0.5 + u * 0.7); puff.scale.y *= 0.7;
        (puff.material as THREE.MeshLambertMaterial).opacity = 0.32 * (1 - u * 0.5) * u0;
      });
    };
    smokeCol(this.trainSmoke, trainSmokeU(f), -8, 2.5, trainTiltAt(f).z - 1, 3, 8);
    smokeCol(this.busSmoke, busSmokeU(f), 32, 2.2, -34, 2, 4);
    smokeCol(this.planeSmoke, planeSmokeU(f), 45, 2, -60, 3, 8);
    smokeCol(this.gorgeSmoke, gorgeSmokeU(f), -52, -26, -69, 2, 30);
    {
      const bc = burningCarAt(f);
      const bx = bc === 1 ? CAR1[0] : bc === 2 ? CAR2[0] : 0;
      this.carSmoke.forEach((puff, i) => {
        const u = ((f * 0.005 + i * 0.33) % 1);
        puff.visible = bc > 0;
        if (!puff.visible) return;
        puff.position.set(bx + u * 2, 2.5 + u * 4, 10 - u * 0.5);
        puff.scale.setScalar(0.4 + u * 0.6); puff.scale.y *= 0.7;
        (puff.material as THREE.MeshLambertMaterial).opacity = 0.32 * (1 - u * 0.5);
      });
    }
    // ---- scorched ground patches appear after each car fire (30 f fade-in, no pop) ----
    this.scorchCar1.scale.setScalar(Math.max(0.001, smooth((f - (Y1970 + 20)) / 30)));
    this.scorchCar2.scale.setScalar(Math.max(0.001, smooth((f - (Y1973 + 20)) / 30)));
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
