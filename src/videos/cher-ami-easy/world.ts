// Cher Ami 1918 — EASY-RENDER version (CherAmiEasy, 720x1280, 30 fps, 2641 frames).
// The Argonne Forest battlefield: a dense forest of MANY round-canopy trees, the
// RAVINE hollow where the Lost Battalion crouches, German lines at the tree line,
// four US field guns firing from behind, a ruined French village in the distance,
// and the pigeon loft at Rampont. CHER AMI himself is a 3D pigeon (round smooth
// shapes: grey-blue body, head, orange beak, flapping wings, tail, a dangling
// wounded leg with the brass message capsule on it) — he flies a real arc from
// the ravine to the loft, dips when the bullet hits him at "bullet" (1505f), and
// perches on the loft roof in golden light. Bullet tracers cross the sky near
// him, shell bursts erupt in the ravine (S3), muzzle flashes fire at the guns.
// Green forest grass (thin blades, NEVER green cones), round-canopy trees, many
// round boulders, green hills on the horizon, a wide blue sky + many puff clouds.
// No DOF, no bloom, MSAA 0, shadow map 1024.
// Anti-flicker: grass / rocks / paths sit 0.05-0.1 m above the ground plane, never
// coplanar; the bursts / flashes / tracers animate over 6-55 f (no pop-in).
// Camera safety (Video 17 lesson): every tree trunk stands >= 5 m from every
// camera path (clearings + flight corridor in story.ts TREE_SPOTS). Verified by
// ~/cartoon-shorts-10/cher-ami/check-clearance.py.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Batch, V, lam, house } from "./build";
import { ctex } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, D0, SHOTS, GUNS, LOFT, LOFT_ROOF_Y, TREE_SPOTS, FAR_TREES,
  camAt, V3, smooth, clamp01, ShotDef, cherAmiFlight, wingFlap, doomedPigeon,
  burstU, muzzleU, tracerU, BULLET, LEAPT } from "./story";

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

/** a 1918 field gun: round barrel angled up, 2 big spoked wheels (ROUND, touching
 *  the ground), carriage + trail. Points -z (toward the German lines). */
function buildFieldGun() {
  const g = new THREE.Group();
  const olive = twoTone(new THREE.MeshLambertMaterial({ color: "#5a5a3a" }), 0.15);
  const dark = twoTone(new THREE.MeshLambertMaterial({ color: "#2a2a22" }), 0.15);
  const wood = twoTone(new THREE.MeshLambertMaterial({ color: "#6e4b33" }), 0.15);
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 3.2, 12), dark);
  barrel.rotation.x = -(Math.PI / 2 - 0.35); // angled up ~20 deg, pointing -z (toward the German lines, at the muzzle flash at gz-2.6) — the old +sign pointed the muzzle SOUTH, so the barrel stuck up in the air behind the gun
  barrel.position.set(0, 1.25, -1.2); barrel.castShadow = true;
  g.add(barrel);
  const breech = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.4, 0.5), olive);
  breech.position.set(0, 1.05, 0.3); breech.castShadow = true;
  g.add(breech);
  const shield = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.9, 0.06), olive);
  shield.position.set(0, 1.0, -0.15); shield.castShadow = true;
  g.add(shield);
  const wheelGeo = new THREE.CylinderGeometry(0.7, 0.7, 0.14, 20);
  wheelGeo.rotateZ(Math.PI / 2);
  for (const wx of [-0.85, 0.85]) {
    const wheel = new THREE.Mesh(wheelGeo, wood);
    wheel.position.set(wx, 0.7, 0.1); wheel.castShadow = true;
    g.add(wheel);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.18, 10), dark);
    hub.rotation.z = Math.PI / 2;
    hub.position.set(wx, 0.7, 0.1);
    g.add(hub);
  }
  const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1.8, 8), dark);
  axle.rotation.z = Math.PI / 2; axle.position.set(0, 0.7, 0.1);
  g.add(axle);
  const trail = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.18, 2.4), wood);
  trail.position.set(0, 0.55, 1.4); trail.rotation.x = 0.25; trail.castShadow = true;
  g.add(trail);
  return g;
}

/** CHER AMI — a real-looking homing pigeon, round smooth shapes only.
 *  Body 0.42 m long: grey-blue body, darker head with green sheen, orange beak,
 *  flapping wings, fanned tail, two thin legs; the RIGHT leg carries the brass
 *  message capsule and dangles (hanging by a thread) after the bullet hits.
 *  Scale 1 = life size (~0.35 m tall standing). */
type Pigeon = { g: THREE.Group; wl: THREE.Mesh; wr: THREE.Mesh; legR: THREE.Group; capsule: THREE.Mesh };
function buildPigeon(scale = 1): Pigeon {
  const g = new THREE.Group();
  const bodyMat = twoTone(new THREE.MeshLambertMaterial({ color: "#7a8a9a" }), 0.15);
  const headMat = twoTone(new THREE.MeshLambertMaterial({ color: "#5a6a7a" }), 0.15);
  const darkMat = twoTone(new THREE.MeshLambertMaterial({ color: "#2a2a30" }), 0.15);
  const beakMat = twoTone(new THREE.MeshLambertMaterial({ color: "#e8862c" }), 0.15);
  const legMat = twoTone(new THREE.MeshLambertMaterial({ color: "#c8323a" }), 0.15);
  const brassMat = twoTone(new THREE.MeshLambertMaterial({ color: "#e8c25a" }), 0.15); // bright gold: the capsule is the story object, it must read in 1 s
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.13, 18, 12), bodyMat);
  body.scale.set(1, 0.85, 1.7); body.castShadow = true;
  g.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 12), headMat);
  head.position.set(0, 0.1, 0.2); head.castShadow = true;
  g.add(head);
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.07, 10), beakMat);
  beak.rotation.x = Math.PI / 2; beak.position.set(0, 0.1, 0.29);
  g.add(beak);
  for (const sx of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), darkMat);
    eye.position.set(sx * 0.05, 0.12, 0.24);
    g.add(eye);
  }
  // wing bars: two dark bands across the wings (the real Cher Ami was a black check)
  for (const sx of [-1, 1]) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.015, 0.16), darkMat);
    bar.position.set(sx * 0.1, 0.1, -0.05);
    g.add(bar);
  }
  const wingGeoL = new THREE.SphereGeometry(0.14, 14, 8);
  wingGeoL.scale(1.6, 0.18, 0.9); wingGeoL.translate(-0.2, 0, 0);
  const wingGeoR = new THREE.SphereGeometry(0.14, 14, 8);
  wingGeoR.scale(1.6, 0.18, 0.9); wingGeoR.translate(0.2, 0, 0);
  const wl = new THREE.Mesh(wingGeoL, bodyMat); wl.position.set(-0.06, 0.06, 0);
  const wr = new THREE.Mesh(wingGeoR, bodyMat); wr.position.set(0.06, 0.06, 0);
  wl.castShadow = wr.castShadow = true;
  g.add(wl, wr);
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.02, 0.2), headMat);
  tail.position.set(0, 0.02, -0.28); tail.rotation.x = 0.25; tail.castShadow = true;
  g.add(tail);
  // legs: left leg tucked, right leg (message leg) in a group so it can dangle
  const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.09, 6), legMat);
  legL.position.set(-0.04, -0.13, 0.02);
  g.add(legL);
  const legR = new THREE.Group();
  legR.position.set(0.04, -0.1, 0.02);
  const legRc = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.09, 6), legMat);
  legRc.position.y = -0.045;
  legR.add(legRc);
  // THE STORY OBJECT: the brass message capsule on his leg — deliberately
  // oversized (r 0.035, 0.14 long vs a real ~0.05 m capsule) so it reads in
  // 1 s in the S6 cutaway (s6a_cutaway still: the life-size capsule was a
  // tiny dot under the body). Cartoon readability beats life-size here.
  const capsule = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.14, 10), brassMat);
  capsule.position.y = -0.12; capsule.castShadow = true;
  legR.add(capsule);
  g.add(legR);
  g.scale.setScalar(scale);
  return { g, wl, wr, legR, capsule };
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
  private pigeon: Pigeon;
  private doomed: Pigeon[] = [];
  private tracers: THREE.Mesh[] = [];
  private bursts: { flash: THREE.Mesh; smoke: THREE.Mesh; x: number; z: number }[] = [];
  private muzzles: THREE.Mesh[] = [];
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

    // ---- static world: forest floor, the ravine hollow, hills on the horizon ----
    const b = new Batch();
    M.floor = lam("caFloor", () => ({ color: "#55783a" }));
    M.floorDark = lam("caFloorDark", () => ({ color: "#4a6a32" }));
    M.ravineDirt = lam("caRavine", () => ({ color: "#7a5a3a" }));
    M.hill = lam("caHill", () => ({ color: "#3d7a30" }));
    M.hillDark = lam("caHillDark", () => ({ color: "#2f5f26" }));
    b.add(quadUp(-95, 95, -95, 115, 40, 60), M.floor); // forest floor y=0
    b.add(quadUp(-60, -30, -90, -40, 8, 8, 0.04), M.floorDark); // darker wood west
    b.add(quadUp(30, 65, -90, -45, 8, 8, 0.04), M.floorDark); // darker wood east
    // the ravine hollow: bare brown earth where the battalion crouches, raised 0.06
    b.add(quadUp(-7, 7, 6, 19, 4, 4, 0.06), M.ravineDirt);
    // a dirt track from the ravine toward the loft (the rescue road)
    b.add(quadUp(-1.2, 1.2, 19, 40, 1, 6, 0.05), M.ravineDirt);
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
    // ---- sandbags around the ravine rim + at the German lines (rounded, khaki) ----
    {
      const bagParts: THREE.BufferGeometry[] = [];
      const ring = (cx: number, cz: number, rx: number, rz: number, n: number) => {
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2;
          const s = new THREE.SphereGeometry(0.32, 10, 8);
          s.applyMatrix4(new THREE.Matrix4().compose(
            new THREE.Vector3(cx + Math.cos(a) * rx, 0.1, cz + Math.sin(a) * rz),
            new THREE.Quaternion(), new THREE.Vector3(1.4, 0.55, 1)));
          bagParts.push(s);
        }
      };
      ring(0, 12, 7.5, 6.5, 16); // ravine rim (leaves the front open toward camera)
      ring(-15, -28, 4, 1.5, 8); // German line west
      ring(15, -28, 4, 1.5, 8); // German line east
      const bagMat = twoTone(new THREE.MeshLambertMaterial({ color: "#8a7a55" }), 0.15);
      const bags = new THREE.Mesh(mergeGeometries(bagParts)!, bagMat);
      bags.castShadow = bags.receiveShadow = true;
      R.add(bags);
    }
    b.build(R);

    // ---- the ruined FRENCH VILLAGE in the distance (z=-55): 7 gabled houses,
    // one with a collapsed roof (a low ruin), smoke rising from two chimneys ----
    {
      const vb = new Batch();
      const village: [number, number, number, number, number, number][] = [
        [-45, -55, 0.1, 8, 7, 0], [-36, -57, -0.15, 7, 6.5, 1], [-27, -54, 0.05, 9, 8, 2],
        [-16, -56, 0.2, 7, 6, 3], [-6, -54, -0.1, 8, 7.5, 4], [4, -56, 0.15, 7, 6, 5], [14, -54, -0.05, 8, 7, 6],
      ];
      for (const [x, z, yaw, w, h, si] of village) house(vb, x, z, yaw, w, 8, h, si);
      // the ruin: a low broken house (half height, no roof) at the village edge
      const ruinMat = lam("caRuin", () => ({ color: "#9a8a7a" }));
      vb.add(boxAt(6, 2.2, 6, 24, 1.1, -56), ruinMat);
      vb.add(boxAt(6.4, 0.4, 6.4, 24, 2.4, -56), ruinMat);
      vb.build(R);
      // smoke columns over two chimneys: stacked soft grey spheres, static
      const smokeMat = new THREE.MeshBasicMaterial({ color: "#b8b8b8", transparent: true, opacity: 0.32, depthWrite: false });
      for (const [sx, sz] of [[-27, -56], [4, -58]] as [number, number][]) {
        for (let i = 0; i < 3; i++) {
          const s = new THREE.Mesh(new THREE.SphereGeometry(0.9 + i * 0.45, 10, 8), smokeMat);
          s.position.set(sx + i * 0.5, 10 + i * 1.8, sz);
          s.layers.set(NOINK);
          R.add(s);
        }
      }
    }

    // ---- the four US FIELD GUNS (z 58-60), pointing -z toward the German lines ----
    {
      for (const [gx, , gz] of GUNS) {
        const gun = buildFieldGun();
        gun.position.set(gx, 0, gz);
        R.add(gun);
        // muzzle flash: orange sphere at the barrel tip, scaled in update()
        const flash = new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 10),
          new THREE.MeshBasicMaterial({ color: "#ffaa33", transparent: true, opacity: 0.95, depthWrite: false }));
        flash.position.set(gx, 1.6, gz - 2.6);
        flash.visible = false;
        flash.layers.set(NOINK);
        this.muzzles.push(flash);
        R.add(flash);
      }
    }

    // ---- the PIGEON LOFT at Rampont (38,0,40): a small hut + a loft box on posts
    // with a gabled roof; the ridge top is y=3.4 where Cher Ami perches ----
    {
      const lb = new Batch();
      house(lb, 45, 42, -Math.PI / 2, 6, 5, 5, 3); // the hut, EAST of the loft (front faces the loft) — the old spot (38,46) put the S7a/S8b cameras INSIDE the hut footprint; the hut is visible at the right edge of the S8a golden wide
      lb.build(R);
      const wood = twoTone(new THREE.MeshLambertMaterial({ color: "#6e4b33" }), 0.15);
      const loftWood = twoTone(new THREE.MeshLambertMaterial({ color: "#8a6a4e" }), 0.15);
      const roofMat = twoTone(new THREE.MeshLambertMaterial({ color: "#b8644f" }), 0.15);
      // 4 posts
      for (const [px, pz] of [[-0.6, -0.4], [0.6, -0.4], [-0.6, 0.4], [0.6, 0.4]] as [number, number][]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.2, 0.12), wood);
        post.position.set(LOFT[0] + px, 1.1, LOFT[2] + pz); post.castShadow = true;
        R.add(post);
      }
      // the loft box (1.4 x 0.8 x 1.0), y 2.2..3.0
      const box = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.8, 1.0), loftWood);
      box.position.set(LOFT[0], 2.6, LOFT[2]); box.castShadow = box.receiveShadow = true;
      R.add(box);
      // landing board in front
      const board = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.06, 0.5), wood);
      board.position.set(LOFT[0], 2.24, LOFT[2] + 0.7); board.castShadow = true;
      R.add(board);
      // gabled roof: two sloped quads, ridge at y=3.4 along x
      const roof = new THREE.Group();
      const slope = (s: number) => {
        const q = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.75), roofMat);
        q.rotation.x = -Math.PI / 2 + s * 0.5;
        q.position.set(0, 3.2, s * 0.28);
        q.castShadow = true;
        roof.add(q);
      };
      slope(1); slope(-1);
      roof.position.set(LOFT[0], 0, LOFT[2]);
      R.add(roof);
      // a small round loft hole (dark disc) on the front face
      const hole = new THREE.Mesh(new THREE.CircleGeometry(0.14, 16),
        new THREE.MeshBasicMaterial({ color: "#1a1a1a" }));
      hole.position.set(LOFT[0], 2.7, LOFT[2] + 0.51);
      R.add(hole);
    }

    // ---- the pigeon BASKET at the ravine (wicker box, top at y=0.75) ----
    {
      const wicker = twoTone(new THREE.MeshLambertMaterial({ color: "#a8724a" }), 0.15);
      const wickerDark = twoTone(new THREE.MeshLambertMaterial({ color: "#7a4f33" }), 0.15);
      const basket = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.75, 0.45), wicker);
      basket.position.set(0, 0.375, 11); basket.castShadow = basket.receiveShadow = true;
      R.add(basket);
      // lid, slightly ajar, + a carry handle — so the box reads as a pigeon basket, not a wooden podium
      const lid = new THREE.Mesh(new THREE.BoxGeometry(0.57, 0.05, 0.47), wickerDark);
      lid.position.set(0, 0.78, 11); lid.rotation.z = 0.1; lid.castShadow = true;
      R.add(lid);
      const handle = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.025, 8, 16, Math.PI), wickerDark);
      handle.position.set(0, 0.8, 11); handle.castShadow = true;
      R.add(handle);
      const rim = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.08, 0.5), wickerDark);
      rim.position.set(0, 0.72, 11); rim.castShadow = true;
      R.add(rim);
    }

    // ---- grass: REAL GREEN GRASS — thin blades standing from the ground, varied
    // height and green, dense tufts, never cones/pyramids (forest floor) ----
    {
      const pos: number[] = [], col: number[] = [];
      let seed = 7;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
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
      for (let i = 0; i < 420; i++) {
        const x = -60 + rnd() * 120, z = -40 + rnd() * 100;
        if (Math.hypot(x, z - 12) < 8) continue; // keep the ravine floor bare earth
        if (Math.hypot(x - 38, z - 40) < 5) continue; // keep the loft yard clear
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
      // ferns: flattened green spheres, scattered in the forest
      const fernParts: THREE.BufferGeometry[] = [];
      let seed2 = 55;
      const rnd2 = () => { seed2 = (seed2 * 16807) % 2147483647; return seed2 / 2147483647; };
      for (let i = 0; i < 16; i++) {
        const x = -58 + rnd2() * 116, z = -38 + rnd2() * 96;
        if (Math.hypot(x, z - 12) < 9) continue;
        const s = new THREE.SphereGeometry(0.4 + rnd2() * 0.35, 10, 8);
        s.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.06, z), new THREE.Quaternion(), new THREE.Vector3(1, 0.5, 1)));
        fernParts.push(s);
      }
      const fernMat = twoTone(new THREE.MeshLambertMaterial({ color: "#2f6a28" }), 0.15);
      const ferns = new THREE.Mesh(mergeGeometries(fernParts)!, fernMat);
      ferns.castShadow = ferns.receiveShadow = true;
      R.add(ferns);
    }

    // ---- trees: MANY, round green canopies — from story.ts TREE_SPOTS (all >= 5 m
    // from every camera path) + the far tree line ----
    {
      const trunks: THREE.BufferGeometry[] = [], leaves: THREE.BufferGeometry[] = [];
      TREE_SPOTS.forEach(([x, z, h], i) => addTree(trunks, leaves, x, z, h, i * 2.3 + 4));
      FAR_TREES.forEach(([x, z, h], i) => addTree(trunks, leaves, x, z, h, i * 3.3 + 5));
      const trunkMat = twoTone(new THREE.MeshLambertMaterial({ color: "#6e4b33" }), 0.15);
      const leafMat = twoTone(new THREE.MeshLambertMaterial({ color: "#3d8a2f" }), 0.15);
      const tm = new THREE.Mesh(mergeGeometries(trunks)!, trunkMat);
      const lm = new THREE.Mesh(mergeGeometries(leaves)!, leafMat);
      tm.castShadow = lm.castShadow = true; tm.receiveShadow = lm.receiveShadow = true;
      R.add(tm, lm);
    }

    // ---- rocks: grey flattened boulders, raised 0.06, near the ravine + forest ----
    {
      const parts: THREE.BufferGeometry[] = [];
      const spots: [number, number, number][] = [
        [-8, 8, 0.5], [8, 9, 0.4], [-9, 16, 0.6], [9, 17, 0.45], [-6, 20, 0.5], [6, 21, 0.4],
        [-20, 30, 0.7], [22, 28, 0.6], [-30, 5, 0.8], [28, -5, 0.7], [12, 34, 0.5], [-14, 38, 0.55],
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

    // ---- CHER AMI (the hero pigeon) + the two doomed pigeons of S3 ----
    this.pigeon = buildPigeon(1);
    R.add(this.pigeon.g);
    for (let i = 0; i < 2; i++) {
      const d = buildPigeon(0.85);
      d.g.visible = false;
      this.doomed.push(d);
      R.add(d.g);
    }

    // ---- bullet tracers: 6 thin glowing streaks that sweep across near Cher Ami ----
    {
      const tracerMat = new THREE.MeshBasicMaterial({ color: "#ffee88", transparent: true, opacity: 0.9, depthWrite: false });
      for (let i = 0; i < 6; i++) {
        const geo = new THREE.CylinderGeometry(0.02, 0.02, 3.2, 6);
        const m = new THREE.Mesh(geo, tracerMat);
        m.visible = false;
        m.layers.set(NOINK);
        this.tracers.push(m);
        R.add(m);
      }
    }

    // ---- shell bursts in the ravine: orange flash + grey smoke at 4 spots ----
    {
      const burstSpots: [number, number][] = [[-2.5, 10], [2.5, 11], [0, 9], [-1.5, 12]]; // spread across the ravine, 9-12 m from the S3b camera: the first spots (x=+-3..4) fell outside the narrow 9:16 frame, and (-1,14.5) put a burst 8.5 m from the lens where it filled 40% of the frame as a flat orange disc
      for (const [bx, bz] of burstSpots) {
        const flash = new THREE.Mesh(new THREE.SphereGeometry(1.3, 14, 10),
          new THREE.MeshBasicMaterial({ color: "#ff8833", transparent: true, opacity: 0.9, depthWrite: false }));
        flash.position.set(bx, 1.2, bz);
        flash.visible = false; flash.layers.set(NOINK);
        const smoke = new THREE.Mesh(new THREE.SphereGeometry(1.6, 12, 10),
          new THREE.MeshBasicMaterial({ color: "#5a5a5a", transparent: true, opacity: 0.45, depthWrite: false }));
        smoke.position.set(bx, 1.8, bz);
        smoke.visible = false; smoke.layers.set(NOINK);
        this.bursts.push({ flash, smoke, x: bx, z: bz });
        R.add(flash, smoke);
      }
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
    // ---- CHER AMI: position + pose from the flight path ----
    {
      const p = cherAmiFlight(f);
      const pg = this.pigeon.g;
      pg.position.set(p.x, p.y, p.z);
      // face the direction of travel (perched: face the loft camera, +z)
      const pn = cherAmiFlight(Math.min(f + 1, 2640));
      const dx = pn.x - p.x, dz = pn.z - p.z;
      const moving = Math.hypot(dx, dz) > 0.001;
      pg.rotation.y = p.flying && moving ? Math.atan2(dx, dz) : (f >= 2210 ? 0 : Math.atan2(0.6, 1));
      // the hit: roll + dip (the dip is already in the path y), wings beat harder
      pg.rotation.z = p.hit * 0.35;
      const flap = wingFlap(f);
      if (p.flying) {
        // wings beat: flap 0.55 rad/s sine, plus a faster flutter right after the hit
        const a = 0.55 + p.hit * 0.5;
        this.pigeon.wl.rotation.z = a * flap;
        this.pigeon.wr.rotation.z = -a * flap;
        // the wounded right leg dangles once the bullet hits (hanging by a thread)
        this.pigeon.legR.rotation.x = p.hit > 0 || f >= BULLET ? 0.9 : 0.15;
      } else {
        // perched / in the basket: wings FOLDED DOWN against the body
        // (0.85 rad — the old 0.12 left them sticking out flat sideways, so the
        // perched pigeon read as lying flat with wings spread, s7a_loft still)
        this.pigeon.wl.rotation.z = 0.85;
        this.pigeon.wr.rotation.z = -0.85;
        this.pigeon.legR.rotation.x = 0.15;
      }
      pg.visible = true;
    }
    // ---- the two doomed pigeons of S3: rise, then tumble down shot ----
    for (let i = 0; i < 2; i++) {
      const d = doomedPigeon(f, i);
      const dg = this.doomed[i].g;
      if (!d) { dg.visible = false; continue; }
      dg.visible = true;
      dg.position.set(d.x, d.y, d.z);
      dg.rotation.y = Math.atan2(0.5, 1);
      dg.rotation.z = d.falling ? 0.9 : 0;
      const flap = Math.sin(f * 0.6 + i * 2) * 0.5;
      this.doomed[i].wl.rotation.z = flap;
      this.doomed[i].wr.rotation.z = -flap;
    }
    // ---- bullet tracers near Cher Ami (hook + flight) ----
    {
      const p = cherAmiFlight(f);
      for (let i = 0; i < 6; i++) {
        const u = tracerU(f, i);
        const tr = this.tracers[i];
        if (u < 0) { tr.visible = false; continue; }
        // each tracer sweeps diagonally across the pigeon, offset per index
        const ox = (i % 3 - 1) * 0.9, oy = 0.6 - (i % 2) * 1.1, oz = (i < 3 ? -1 : 1) * 0.8;
        const sx = p.x + ox - 2.5 + 5 * u, sy = p.y + oy + 1.2 - 2.4 * u, sz = p.z + oz;
        tr.visible = true;
        tr.position.set(sx, sy, sz);
        tr.rotation.set(0.3, 0, 1.1 + (i % 2) * 0.4);
      }
    }
    // ---- shell bursts in the ravine (S3) ----
    for (let i = 0; i < 4; i++) {
      const u = burstU(f, i);
      const b2 = this.bursts[i];
      b2.flash.visible = b2.smoke.visible = u > 0.001;
      if (u > 0.001) {
        b2.flash.scale.setScalar(0.25 + 0.55 * u); // smaller flash: the old 0.3+0.7u fireball read as a flat orange balloon when close to the lens
        (b2.flash.material as THREE.MeshBasicMaterial).opacity = 0.9 * u;
        b2.smoke.scale.setScalar(0.4 + 0.8 * u);
        (b2.smoke.material as THREE.MeshBasicMaterial).opacity = 0.45 * u;
      }
    }
    // ---- muzzle flashes at the guns (S3) ----
    for (let i = 0; i < 4; i++) {
      const u = muzzleU(f, i);
      this.muzzles[i].visible = u > 0.001;
      if (u > 0.001) {
        this.muzzles[i].scale.setScalar(0.5 + u);
        (this.muzzles[i].material as THREE.MeshBasicMaterial).opacity = 0.95 * u;
      }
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
    void tau; void smooth; void clamp01; void D0; void LEAPT;
    return focus;
  }
}
