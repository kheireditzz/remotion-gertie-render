// Great Emu War 1932 — EASY-RENDER version (EmuWarEasy, 720x1280, 30 fps, 2496 frames).
// The Campion wheat field (dense GOLDEN wheat, wire fence, 1930s military truck with a
// Lewis gun, farmhouse + windmill, small dam), gum trees with ROUND sphere canopies,
// and the EMU FLOCK — 24 birds built as real 3D props (big bodies, long necks, long
// strong legs, small heads, dull-brown feathers) that really RUN FORWARD with long
// strides, bodies leaning forward, and scatter in every direction at "scattered".
// No DOF, no bloom, MSAA 0, shadow map 1024.
// Anti-flicker: grass / wheat / rocks / paths sit 0.05-0.1 m above the ground plane,
// never coplanar; the fence / gun / truck / flock animate over 8-40 f (no pop-in).
// Camera safety (Video 17 lesson): every tree trunk stands >= 5 m from every camera
// path, and >= 2.5 m from every look-ray — verified by check-clearance.py.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Batch, V, lam, house, quad, boxGeo } from "./build";
import { ctex } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, D0, SHOTS, FIELD, FENCE_Z, TRUCK, FARM, WINDMILL, DAM, HERO_EMU, EMU_COUNT,
  camAt, V3, smooth, clamp01, ShotDef, fenceLean, truckAway, jamU, gunLowered, trampleU,
  rabbitU, windmillAngle, emuAt, sprintEmuAt } from "./story";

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

/** one gum tree: tall pale trunk + 4 ROUND sphere canopy lobes (blue-green eucalyptus),
 *  merged into the given batches. Round canopies (never cones) — Kualitas Referensi. */
function addTree(bTrunk: THREE.BufferGeometry[], bLeaf: THREE.BufferGeometry[], x: number, z: number, h: number, seed: number) {
  const s = Math.sin(seed * 12.9898) * 43758.5453, r1 = s - Math.floor(s);
  const trunk = new THREE.CylinderGeometry(0.08 * h, 0.14 * h, 0.6 * h, 8);
  trunk.applyMatrix4(new THREE.Matrix4().makeTranslation(x, 0.3 * h, z));
  bTrunk.push(trunk);
  const lobes: [number, number, number, number][] = [
    [0, 0.72 * h, 0, 0.28 * h],
    [-0.15 * h, 0.62 * h, 0.07 * h, 0.20 * h],
    [0.14 * h, 0.64 * h, -0.06 * h, 0.19 * h],
    [0.02 * h, 0.88 * h, 0.01 * h, 0.18 * h],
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

/** one emu: big shaggy body, long S-curved neck, small head, two long strong legs.
 *  Forward = local +z. Legs pivot at the hips; the body leans forward when running.
 *  The body is a TALL oval from the front (never a ball), the neck is two segments
 *  forming an S-curve, the head is small with a visible flat beak. */
type EmuRig = { g: THREE.Group; body: THREE.Group; neck: THREE.Group; legL: THREE.Mesh; legR: THREE.Mesh };
function makeEmu(mats: Record<string, THREE.Material>): EmuRig {
  const g = new THREE.Group();
  const body = new THREE.Group();
  g.add(body);
  // big oval body, dull brown — TALLER than wide from the front, long from the side,
  // plus a chest bulge so the silhouette is a teardrop, never a ball
  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.5, 18, 14), mats.emuBody);
  torso.scale.set(0.78, 0.95, 1.3); torso.position.y = 1.02; torso.castShadow = true;
  body.add(torso);
  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.34, 14, 10), mats.emuBody);
  chest.scale.set(0.85, 1.15, 1.0); chest.position.set(0, 0.78, 0.3); chest.castShadow = true;
  body.add(chest);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.4, 8), mats.emuDark);
  tail.rotation.x = -1.9; tail.position.set(0, 1.15, -0.62);
  body.add(tail);
  // long S-curved neck: lower segment leans forward, upper segment rises near-vertical,
  // overlapping so the joint never reads as a kink
  const neck = new THREE.Group();
  neck.position.set(0, 1.42, 0.42);
  const neckLow = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.085, 0.5, 10), mats.emuBody);
  neckLow.position.y = 0.18; neckLow.rotation.x = 0.3; neckLow.castShadow = true;
  neck.add(neckLow);
  const neckHigh = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.5, 10), mats.emuBody);
  neckHigh.position.set(0, 0.45, 0.12); neckHigh.rotation.x = -0.05; neckHigh.castShadow = true;
  neck.add(neckHigh);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), mats.emuDark);
  head.position.set(0, 0.78, 0.22); head.castShadow = true;
  neck.add(head);
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.22, 8), mats.emuBeak);
  beak.rotation.x = Math.PI / 2 + 0.2; beak.position.set(0, 0.77, 0.4);
  neck.add(beak);
  // EYES: two white dots with dark pupils on the head's front-sides — without them the
  // head reads as a featureless ball (still-review fix, 2 Des 2026)
  for (const ex of [-0.09, 0.09]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 6), mats.emuEyeWhite);
    eye.position.set(ex, 0.8, 0.3);
    neck.add(eye);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 6), mats.emuEyeDark);
    pupil.position.set(ex * 1.15, 0.8, 0.32);
    neck.add(pupil);
  }
  neck.rotation.x = 0.18; // base lean (animated in poseEmu)
  body.add(neck);
  // two long strong legs, pivoting at the hips (y 0.9), with visible feet
  const mkLeg = (x: number) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.04, 0.92, 8), mats.emuLeg);
    leg.position.y = -0.46; leg.castShadow = true;
    const hip = new THREE.Group();
    hip.position.set(x, 0.92, 0);
    hip.add(leg);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.04, 0.3), mats.emuLeg);
    foot.position.set(0, -0.9, 0.08);
    hip.add(foot);
    g.add(hip);
    return hip as unknown as THREE.Mesh;
  };
  const legL = mkLeg(-0.16), legR = mkLeg(0.16);
  return { g, body, neck, legL, legR };
}
/** pose one emu rig from story state */
function poseEmu(rig: EmuRig, x: number, z: number, yaw: number, run: number, phase: number, hero = false) {
  rig.g.position.set(x, 0, z);
  rig.g.rotation.y = yaw;
  const s = Math.sin(phase), c = Math.sin(phase + Math.PI);
  rig.legL.rotation.x = s * 0.55 * run;
  rig.legR.rotation.x = c * 0.55 * run;
  rig.body.rotation.x = run * 0.22; // body leans forward when sprinting
  rig.body.position.y = Math.abs(Math.sin(phase)) * 0.05 * run; // running bob
  rig.neck.rotation.x = (hero ? 0.0 : 0.18) - run * 0.15 + Math.sin(phase * 2) * 0.05 * run;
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
  private emus: EmuRig[] = [];
  private sprintEmu: EmuRig;
  private heroEmu: EmuRig;
  private truck: THREE.Group;
  private wheels: THREE.Group[] = [];
  private gun: THREE.Group;
  private gunSmoke: THREE.Mesh[] = [];
  private dust: THREE.Mesh[] = [];
  private windmillBlades: THREE.Group;
  private fencePosts: THREE.Group[] = [];
  private fenceRails: THREE.Mesh[] = [];
  private trample: THREE.Mesh;
  private trampleWheat: THREE.Mesh; // the charge corridor wheat — flattens as the flock tramples it
  private rabbits: THREE.Group[] = [];
  private dummy = new THREE.Object3D();
  private frustum = new THREE.Frustum();
  private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph = new THREE.Sphere();

  constructor() {
    const R = this.root, M: Record<string, THREE.Material> = {};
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
    this.hemi = new THREE.HemisphereLight("#cfe6ff", "#8a7a4a", 1.1);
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

    // ---- static world: dry grassland, golden wheat field, dirt track, dam water ----
    const b = new Batch();
    M.ground = lam("emuGround", () => ({ color: "#96854e" })); // dry Wheatbelt grassland (warm gold-brown, so bare ground reads as dry field, never a grey band)
    M.wheatField = lam("emuWheatField", () => ({ color: "#c9a13a" })); // golden wheat field
    M.dirt = lam("emuDirt", () => ({ color: "#a8875a" })); // dirt track
    M.mud = lam("emuMud", () => ({ color: "#7a6248" })); // muddy dam bank
    M.water = lam("emuWater", () => ({ color: "#4a7ab8" })); // the small dam
    M.wood = lam("emuWood", () => ({ color: "#a07a4e" }));
    M.woodDark = lam("emuWoodDark", () => ({ color: "#6e4b33" }));
    M.fenceWire = lam("emuFenceWire", () => ({ color: "#8a8a8a" }));
    M.truckGreen = lam("emuTruckGreen", () => ({ color: "#5a6a42" })); // 1930s army green
    M.truckDark = lam("emuTruckDark", () => ({ color: "#3a4430" }));
    M.iron = lam("emuIron", () => ({ color: "#3a3a40" }));
    M.steel = lam("emuSteel", () => ({ color: "#6a7078" }));
    M.tyre = lam("emuTyre", () => ({ color: "#2a2a26" }));
    M.brass = lam("emuBrass", () => ({ color: "#c9a13a" }));
    M.cream = lam("emuCream", () => ({ color: "#f7ead0" }));
    M.roofRed = lam("emuRoofRed", () => ({ color: "#a04a38" }));
    M.wallCream = lam("emuWallCream", () => ({ color: "#e8dcc0" }));
    M.leafGum = lam("emuLeafGum", () => ({ color: "#5a7a5a" })); // blue-green eucalyptus
    M.trunkPale = lam("emuTrunkPale", () => ({ color: "#9a8a7a" }));
    M.rockGrey = lam("emuRockGrey", () => ({ color: "#9a9a96" }));
    M.rabbit = lam("emuRabbit", () => ({ color: "#8a7a6a" }));
    b.add(quadUp(-110, 110, -110, 110, 40, 60), M.ground); // dry grassland y=0
    b.add(quadUp(-26, 26, -100, 10, 10, 22, 0.05), M.wheatField); // golden wheat field, raised 0.05 (extends to -100 so no bare ground band shows behind the flock)
    b.add(quadUp(4, 6.5, -24, 10, 1, 7, 0.06), M.dirt); // dirt track from the truck to the farmhouse, raised 0.06
    b.add(quadUp(-32, -20, -32, -20, 3, 3, 0.05), M.mud); // muddy bank around the dam, raised 0.05
    b.add(quadUp(-30, -22, -30, -22, 2, 2, 0.06), M.water); // the small dam water, raised 0.06
    // ---- farmhouse + shed (shared house builder) + water tank ----
    {
      const hb = new Batch();
      house(hb, FARM[0], FARM[2], 0, 8, 8, 6, 1); // the farmer's house
      house(hb, FARM[0] + 6, FARM[2] + 4, 0.4, 4, 5, 3, 2); // the shed
      hb.build(R);
      const tank = new THREE.CylinderGeometry(1.1, 1.1, 1.8, 20);
      tank.translate(FARM[0] - 5, 0.95, FARM[2] - 2);
      b.add(tank, M.steel);
      const tankTop = new THREE.ConeGeometry(1.15, 0.5, 20);
      tankTop.translate(FARM[0] - 5, 2.1, FARM[2] - 2);
      b.add(tankTop, M.roofRed);
    }
    b.build(R);

    // ---- the wire fence (posts + 2 rails, x -20..20 at z=-2) ----
    // Posts are individual groups so the centre ones can lean over when the emus smash
    // through (fenceLean) and stand back up when the farmers rebuild it.
    {
      const postMat = twoTone(new THREE.MeshLambertMaterial({ color: "#6e4b33" }), 0.15);
      const railMat = twoTone(new THREE.MeshLambertMaterial({ color: "#8a8a8a" }), 0.15);
      for (let i = 0; i <= 32; i++) {
        const x = -20 + i * 1.25;
        const post = new THREE.Group();
        const mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 1.15, 8), postMat);
        mesh.position.y = 0.575; mesh.castShadow = true;
        post.add(mesh);
        post.position.set(x, 0.06, FENCE_Z); // raised 0.06 — no z-fighting with the ground
        this.fencePosts.push(post);
        R.add(post);
      }
      // 4 rail segments (thin boxes, 2 heights); the middle two sag when broken
      const railSegs: [number, number][] = [[-20, -8], [-8, 0], [0, 8], [8, 20]];
      for (const [x0, x1] of railSegs) {
        for (const y of [0.55, 0.95]) {
          const rail = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, 0.04, 0.04), railMat);
          rail.position.set((x0 + x1) / 2, y, FENCE_Z);
          this.fenceRails.push(rail);
          R.add(rail);
        }
      }
    }

    // ---- the trample patch: flattened wheat where the flock charged (grows 404-500f) ----
    {
      this.trample = new THREE.Mesh(new THREE.CircleGeometry(6, 24),
        twoTone(new THREE.MeshLambertMaterial({ color: "#a8873a" }), 0.15));
      this.trample.rotation.x = -Math.PI / 2;
      this.trample.position.set(0, 0.08, -4);
      this.trample.scale.setScalar(0.2);
      this.trample.visible = false;
      R.add(this.trample);
    }

    // ---- the 1930s military truck (khaki green, 4 wheels, Lewis gun on the bed) ----
    {
      this.truck = new THREE.Group();
      const green = twoTone(new THREE.MeshLambertMaterial({ color: "#5a6a42" }), 0.15);
      const dark = twoTone(new THREE.MeshLambertMaterial({ color: "#3a4430" }), 0.15);
      const steel = twoTone(new THREE.MeshLambertMaterial({ color: "#6a7078" }), 0.15);
      const tyre = twoTone(new THREE.MeshLambertMaterial({ color: "#2a2a26" }), 0.15);
      const chassis = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.35, 1.3), dark);
      chassis.position.y = 0.75; chassis.castShadow = true;
      this.truck.add(chassis);
      const cab = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.95, 1.25), green);
      cab.position.set(1.0, 1.35, 0); cab.castShadow = true;
      this.truck.add(cab);
      const hood = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.55, 1.1), green);
      hood.position.set(1.85, 1.05, 0); hood.castShadow = true;
      this.truck.add(hood);
      const windshield = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.4, 1.0),
        twoTone(new THREE.MeshLambertMaterial({ color: "#b8d0ec" }), 0.15));
      windshield.position.set(1.48, 1.55, 0);
      this.truck.add(windshield);
      const bed = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.5, 1.25), green);
      bed.position.set(-0.65, 1.15, 0); bed.castShadow = true;
      this.truck.add(bed);
      for (const bz of [-0.6, 0.6]) { // bed side boards
        const board = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.35, 0.06), dark);
        board.position.set(-0.65, 1.55, bz);
        this.truck.add(board);
      }
      const lampMat = twoTone(new THREE.MeshLambertMaterial({ color: "#ffd98a" }), 0.15);
      for (const lz of [-0.45, 0.45]) {
        const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), lampMat);
        lamp.position.set(2.22, 1.05, lz);
        this.truck.add(lamp);
      }
      // 4 wheels (round, on the ground, spinning when the truck drives away)
      for (const [wx, wz] of [[1.15, 0.68], [1.15, -0.68], [-0.9, 0.68], [-0.9, -0.68]] as const) {
        const wg = new THREE.Group();
        wg.position.set(wx, 0.42, wz);
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.18, 18), tyre);
        wheel.rotation.x = Math.PI / 2; wheel.castShadow = true;
        wg.add(wheel);
        const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.2, 12), steel);
        hub.rotation.x = Math.PI / 2;
        wg.add(hub);
        this.wheels.push(wg);
        this.truck.add(wg);
      }
      // the Lewis gun on the bed: drum magazine + long barrel pointing -z (at the emus)
      this.gun = new THREE.Group();
      const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.09, 18), steel);
      drum.position.y = 0.18;
      this.gun.add(drum);
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.0, 10), dark);
      barrel.rotation.x = Math.PI / 2; barrel.position.set(0, 0.12, -0.5);
      this.gun.add(barrel);
      const stock = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.12, 0.45), dark);
      stock.position.set(0, 0.1, 0.3);
      this.gun.add(stock);
      const bipod = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.35, 8), steel);
      bipod.rotation.x = 0.5; bipod.position.set(0, -0.05, -0.35);
      this.gun.add(bipod);
      this.gun.position.set(-0.65, 1.55, 0);
      this.truck.add(this.gun);
      this.truck.position.set(TRUCK[0], 0.06, TRUCK[2]);
      R.add(this.truck);
      // grey smoke puffs from the jammed gun (visible while jamU > 0)
      const smokeMat = new THREE.MeshLambertMaterial({ color: "#c8c8c8", transparent: true, opacity: 0.7 });
      for (let i = 0; i < 3; i++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), smokeMat);
        puff.visible = false;
        this.gunSmoke.push(puff);
        R.add(puff);
      }
    }

    // ---- the windmill (4 legs + turning blades) at (22,0,-26) ----
    {
      const wm = new THREE.Group();
      const iron = twoTone(new THREE.MeshLambertMaterial({ color: "#5a5a60" }), 0.15);
      for (const [lx, lz] of [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]] as const) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 6, 8), iron);
        leg.position.set(lx * 0.7, 3, lz * 0.7);
        leg.rotation.z = -lx * 0.12; leg.rotation.x = lz * 0.12;
        wm.add(leg);
      }
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 10), iron);
      head.position.y = 6.1;
      wm.add(head);
      this.windmillBlades = new THREE.Group();
      this.windmillBlades.position.set(0, 6.1, 0.35);
      for (let i = 0; i < 4; i++) {
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.35, 2.2, 0.04), iron);
        blade.position.y = 1.1;
        const holder = new THREE.Group();
        holder.rotation.z = (i / 4) * Math.PI * 2;
        holder.add(blade);
        this.windmillBlades.add(holder);
      }
      wm.add(this.windmillBlades);
      wm.position.set(WINDMILL[0], 0.06, WINDMILL[2]);
      R.add(wm);
    }

    // ---- golden wheat: REAL WHEAT — tall thin gold blades in dense clumps, never cones ----
    // (same blade construction as the grass in the ice-cream short, gold palette, taller)
    // The charge corridor (x -8..8, z -10..2) is a SEPARATE mesh: it flattens as the
    // flock tramples it (trampleU), so the charging emus' legs stay visible instead of
    // vanishing into tall wheat (still-review fix, 2 Des 2026).
    {
      const mkBlades = () => {
        const pos: number[] = [], col: number[] = [];
        let seed = 7;
        const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
        const golds = ["#c9a13a", "#d4af45", "#b8932f", "#e0bd55", "#a8873a"].map((c) => new THREE.Color(c));
        const blade = (x: number, z: number) => {
          const h = 0.75 + rnd() * 0.45, w = 0.08 + rnd() * 0.05; // WIDE blades — thin ones aliased to black sticks in the stills
          const a = rnd() * Math.PI * 2, lean = 0.08 + rnd() * 0.2;
          const lx = Math.cos(a) * lean, lz = Math.sin(a) * lean;
          const px = -Math.sin(a), pz = Math.cos(a);
          const c = golds[Math.floor(rnd() * golds.length)];
          const base = new THREE.Color(c).multiplyScalar(0.95), tip = new THREE.Color(c).multiplyScalar(1.35);
          const v = (vx: number, vy: number, vz: number, cc: THREE.Color) => { pos.push(vx, vy, vz); col.push(cc.r, cc.g, cc.b); };
          v(x - px * w / 2, 0.06, z - pz * w / 2, base);
          v(x + px * w / 2, 0.06, z + pz * w / 2, base);
          v(x + lx, 0.06 + h, z + lz, tip);
        };
        return { pos, col, rnd, blade };
      };
      const inBuilding = (x: number, z: number) =>
        (x > 4 && x < 6.5 && z > -24 && z < 10) || // the dirt track
        (x > -32 && x < -20 && z > -32 && z < -20) || // the dam + mud
        (x > 11 && x < 21 && z > -27 && z < -17) || // the farmhouse + shed
        (x > 20 && x < 24 && z > -28 && z < -24); // the windmill
      const inCorridor = (x: number, z: number) => x > -8 && x < 8 && z > -10 && z < 2;
      const wheatMat = twoTone(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), 0.15);
      { // the main field (everything except the charge corridor)
        const { pos, col, rnd, blade } = mkBlades();
        for (let i = 0; i < 1400; i++) {
          const x = -26 + rnd() * 52, z = -100 + rnd() * 110;
          if (inBuilding(x, z) || inCorridor(x, z)) continue;
          const n = 6 + Math.floor(rnd() * 5);
          for (let k = 0; k < n; k++) blade(x + (rnd() - 0.5) * 0.6, z + (rnd() - 0.5) * 0.6);
        }
        const gg = new THREE.BufferGeometry();
        gg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
        gg.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
        gg.computeVertexNormals();
        const wheat = new THREE.Mesh(gg, wheatMat);
        wheat.receiveShadow = true;
        R.add(wheat);
      }
      { // the charge corridor — flattens under the flock (animated in update())
        const { pos, col, rnd, blade } = mkBlades();
        for (let i = 0; i < 160; i++) {
          const x = -8 + rnd() * 16, z = -10 + rnd() * 12;
          if (inBuilding(x, z)) continue;
          const n = 6 + Math.floor(rnd() * 5);
          for (let k = 0; k < n; k++) blade(x + (rnd() - 0.5) * 0.6, z + (rnd() - 0.5) * 0.6);
        }
        const gg = new THREE.BufferGeometry();
        gg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
        gg.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
        gg.computeVertexNormals();
        this.trampleWheat = new THREE.Mesh(gg, wheatMat);
        this.trampleWheat.receiveShadow = true;
        R.add(this.trampleWheat);
      }
    }

    // ---- dry green grass tufts around the field edges (real blades, 3 greens) ----
    {
      const pos: number[] = [], col: number[] = [];
      let seed = 23;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const inField = (x: number, z: number) => x > -26 && x < 26 && z > -100 && z < 10;
      const greens = ["#6a7a3a", "#7a8a45", "#5a6a35"].map((c) => new THREE.Color(c));
      const blade = (x: number, z: number) => {
        const h = 0.3 + rnd() * 0.4, w = 0.035 + rnd() * 0.03;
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
      for (let i = 0; i < 200; i++) {
        const x = -50 + rnd() * 100, z = -50 + rnd() * 100;
        if (inField(x, z)) continue;
        if (x > -32 && x < -20 && z > -32 && z < -20) continue; // the dam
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

    // ---- gum trees: MANY, round sphere canopies — field edges + far tree line ----
    // Camera safety (Video 17 lesson): every trunk is >= 5 m from every camera path.
    {
      const trunks: THREE.BufferGeometry[] = [], leaves: THREE.BufferGeometry[] = [];
      const spots: [number, number, number][] = [
        [-24, -24, 11], [24, -24, 10], [-28, -6, 9], [28, -8, 10],
        [-26, 4, 9], [28, 4, 9], [-20, -32, 10], [20, -32, 11],
        [-32, -18, 9], [32, -18, 10], [-20, 12, 9], [20, 12, 10],
        [-15, -40, 10], [15, -40, 10], // far edge of the field — breaks the horizon line
      ];
      spots.forEach(([x, z, h], i) => addTree(trunks, leaves, x, z, h, i * 2.3 + 4));
      for (let i = 0; i < 10; i++) { // far tree line
        const a = (i / 10) * Math.PI * 2;
        addTree(trunks, leaves, Math.cos(a) * 80, -10 + Math.sin(a) * 85, 11 + (i % 3) * 2, i * 3.3 + 5);
      }
      const trunkMat = twoTone(new THREE.MeshLambertMaterial({ color: "#9a8a7a" }), 0.15);
      const leafMat = twoTone(new THREE.MeshLambertMaterial({ color: "#5a7a5a" }), 0.15);
      const tm = new THREE.Mesh(mergeGeometries(trunks)!, trunkMat);
      const lm = new THREE.Mesh(mergeGeometries(leaves)!, leafMat);
      tm.castShadow = lm.castShadow = true; tm.receiveShadow = lm.receiveShadow = true;
      R.add(tm, lm);
    }

    // ---- rocks: grey flattened boulders near the dam + along the field edges, raised 0.06 ----
    {
      const parts: THREE.BufferGeometry[] = [];
      let seed = 41;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let i = 0; i < 14; i++) {
        const x = -34 + rnd() * 16, z = -34 + rnd() * 14;
        const s = new THREE.SphereGeometry(0.35 + rnd() * 0.4, 10, 8);
        s.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.06, z), new THREE.Quaternion(), new THREE.Vector3(1, 0.55, 1)));
        parts.push(s);
      }
      for (let i = 0; i < 8; i++) {
        const x = -28 + rnd() * 56, z = -34 + rnd() * 4;
        const s = new THREE.SphereGeometry(0.3 + rnd() * 0.3, 10, 8);
        s.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.06, z), new THREE.Quaternion(), new THREE.Vector3(1, 0.55, 1)));
        parts.push(s);
      }
      const rockMat = twoTone(new THREE.MeshLambertMaterial({ color: "#9a9a96" }), 0.15);
      const rocks = new THREE.Mesh(mergeGeometries(parts)!, rockMat);
      rocks.castShadow = rocks.receiveShadow = true;
      R.add(rocks);
    }

    // (wildflowers removed: stemless coloured spheres read as floating marbles in the
    // stills — a flower without a stem is a bug, not dressing)

    // ---- the emu flock (24 birds) + the sprint emu + the hero emu ----
    {
      const emuMats: Record<string, THREE.Material> = {
        emuBody: twoTone(new THREE.MeshLambertMaterial({ color: "#6b4a2f" }), 0.15),
        emuDark: twoTone(new THREE.MeshLambertMaterial({ color: "#4a3320" }), 0.15),
        emuLeg: twoTone(new THREE.MeshLambertMaterial({ color: "#7a6a4a" }), 0.15),
        emuBeak: twoTone(new THREE.MeshLambertMaterial({ color: "#8a7a6a" }), 0.15), // pale beak — visible against the dark head
        emuEyeWhite: twoTone(new THREE.MeshLambertMaterial({ color: "#f7ead0" }), 0.15),
        emuEyeDark: twoTone(new THREE.MeshLambertMaterial({ color: "#1a1a1a" }), 0.15),
      };
      for (let k = 0; k < EMU_COUNT; k++) {
        const rig = makeEmu(emuMats);
        const sc = 0.92 + hh(k, 2) * 0.16; // birds vary a little in size
        rig.g.scale.setScalar(sc);
        this.emus.push(rig);
        R.add(rig.g);
      }
      this.sprintEmu = makeEmu(emuMats);
      this.sprintEmu.g.scale.setScalar(1.05);
      this.sprintEmu.g.visible = false;
      R.add(this.sprintEmu.g);
      this.heroEmu = makeEmu(emuMats);
      this.heroEmu.g.scale.setScalar(1.1); // the hero is the biggest bird (was 1.18 — it filled the frame and the end card covered its feet)
      this.heroEmu.g.visible = false;
      R.add(this.heroEmu.g);
    }

    // ---- rabbits hopping through the fence gap (S2b only) ----
    {
      const rabbitMat = twoTone(new THREE.MeshLambertMaterial({ color: "#8a7a6a" }), 0.15);
      for (let k = 0; k < 3; k++) {
        const g = new THREE.Group();
        const body = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), rabbitMat);
        body.scale.set(1, 0.85, 1.3); body.position.y = 0.14; body.castShadow = true;
        g.add(body);
        for (const ex of [-0.05, 0.05]) {
          const ear = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.18, 6), rabbitMat);
          ear.position.set(ex, 0.32, -0.02); ear.rotation.x = -0.2;
          g.add(ear);
        }
        g.visible = false;
        this.rabbits.push(g);
        R.add(g);
      }
    }

    // ---- dust puffs at the flock's feet while they charge / scatter ----
    {
      const dustMat = new THREE.MeshLambertMaterial({ color: "#c9b183", transparent: true, opacity: 0.45 });
      for (let i = 0; i < 6; i++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(0.3, 8, 6), dustMat);
        puff.visible = false;
        this.dust.push(puff);
        R.add(puff);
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
    void quad; void boxGeo; void FIELD;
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
    // ---- the wire fence smashes at "smashing fences" and is rebuilt in S7b ----
    const lean = fenceLean(f);
    this.fencePosts.forEach((post, i) => {
      const x = -20 + i * 1.25;
      const fall = Math.abs(x) < 4 ? 1 : Math.abs(x) < 8 ? 0.5 : 0;
      post.rotation.x = lean * fall * 1.15; // tips over toward the camera (+z)
    });
    this.fenceRails.forEach((rail, i) => {
      const mid = i >= 2 && i < 6; // the two middle segments sag when broken
      rail.position.y = (i % 2 === 0 ? 0.55 : 0.95) - (mid ? lean * 0.3 : 0);
      rail.rotation.z = mid ? lean * 0.22 * (i < 4 ? 1 : -1) : 0;
    });
    // ---- the trample patch grows where the flock charged + the corridor wheat flattens ----
    const tru = trampleU(f);
    this.trample.visible = tru > 0.02;
    this.trample.scale.setScalar(0.2 + 0.8 * tru);
    this.trampleWheat.scale.y = 1 - tru * 0.85; // corridor wheat flattens under the flock
    // ---- the truck drives away in S7a; its wheels turn with the distance ----
    const away = truckAway(f);
    this.truck.position.set(TRUCK[0] + 26 * away, 0.06, TRUCK[2]);
    const spin = away * 26 / 0.42; // wheel rotation = distance / radius
    this.wheels.forEach((w) => { w.rotation.z = -spin; });
    // ---- the Lewis gun jams (tilts + smokes) and is stowed flat as the army leaves ----
    const ju = jamU(f), lowered = gunLowered(f);
    this.gun.rotation.x = ju * 0.35 + lowered * 0.9;
    this.gun.position.y = 1.55 - lowered * 0.25;
    this.gunSmoke.forEach((puff, i) => {
      puff.visible = ju > 0.02;
      if (ju <= 0.02) return;
      const u = ((f * 0.012 + i * 0.33) % 1);
      puff.position.set(this.truck.position.x - 0.65, 1.9 + u * 1.4, TRUCK[2] - 0.4);
      puff.scale.setScalar((0.5 + u * 1.2) * ju);
    });
    // ---- the windmill blades turn slowly all video ----
    this.windmillBlades.rotation.z = -windmillAngle(f);
    // ---- the emu flock: every bird posed from story state ----
    for (let k = 0; k < EMU_COUNT; k++) {
      const st = emuAt(f, k);
      poseEmu(this.emus[k], st.x, st.z, st.yaw, st.run, st.phase);
    }
    // ---- the "Unluckily" sprint-past emu (S5b only) ----
    const sprinting = id === 5 && f >= 1274 && f < 1420;
    this.sprintEmu.g.visible = sprinting;
    if (sprinting) {
      const st = sprintEmuAt(f);
      poseEmu(this.sprintEmu, st.x, st.z, st.yaw, st.run, st.phase);
    }
    // ---- the hero emu stands proud at the rebuilt fence (S8 only, crossfade hides the swap) ----
    this.heroEmu.g.visible = id === 8;
    if (id === 8) poseEmu(this.heroEmu, HERO_EMU[0], HERO_EMU[2], 0, 0, f * 0.05, true);
    // ---- rabbits hop through the fence gap (S2b only) ----
    const ru = rabbitU(f);
    this.rabbits.forEach((r, k) => {
      r.visible = ru > 0.02;
      if (ru <= 0.02) return;
      const u = clamp01((f - 380 - k * 12) / 110);
      r.position.set(-1.5 + k * 1.5, Math.abs(Math.sin(f * 0.35 + k * 2)) * 0.22, -5 + 7 * u);
      r.scale.setScalar(0.3 + 0.7 * ru);
    });
    // ---- dust at the flock's feet while they charge / scatter ----
    const dusty = (id === 1 && f < 194) || id === 4;
    this.dust.forEach((puff, i) => {
      puff.visible = dusty;
      if (!dusty) return;
      const st = emuAt(f, i * 4);
      const u = (f * 0.02 + i * 0.17) % 1;
      puff.position.set(st.x, 0.15 + u * 0.8, st.z - 0.6);
      puff.scale.setScalar(0.4 + u * 1.1);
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
    void tau; void smooth; void clamp01; void D0; void DAM; void FARM; void WINDMILL;
    return focus;
  }
}
