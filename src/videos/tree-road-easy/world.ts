// Tree Road — EASY-RENDER version (TreeRoadEasy, 720x1280, 30 fps, 1954 frames).
// One long straight road along Z with grass on both sides, MANY trees (one BIG main tree
// at (4.6, 0, 0) — the joke depends on it), distant houses, utility poles, road signs,
// rocks, clouds, an open-top cartoon car (driver visible inside), a police car with a
// slow steady light bar, a cyclist's bicycle, and a pothole. ~55 world meshes, no DOF,
// no bloom, MSAA 0, shadow map 1024. Anti-flicker: road markings / grass / rocks sit
// 0.05-0.1 m above the ground plane, never coplanar.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Batch, V, lam, house } from "./build";
import { ctex } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, D0, SHOTS, TREE, POTHOLE, POLICE, camAt, carAt, crashU, policePhase, V3, smooth, clamp01, ShotDef } from "./story";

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
const SUN_SHOT: Record<number, { az?: number; el?: number }> = { 6: { az: 6, el: 7 } };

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
  private car: THREE.Group; private carHood: THREE.Mesh; private carHoodCrumpled: THREE.Mesh;
  private policeCar: THREE.Group; private policeRed: THREE.MeshBasicMaterial; private policeBlue: THREE.MeshBasicMaterial;
  private bike: THREE.Group;
  private otherCars: THREE.Group[] = [];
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

    // ---- static world: ground, road, markings, grass, trees, houses, rocks, poles, signs ----
    const b = new Batch();
    M.ground = lam("trGround", () => ({ color: "#5da244" }));
    M.road = lam("trRoad", () => ({ color: "#4a4a52" }));
    M.dash = lam("trDash", () => ({ color: "#e8c33a" }));
    M.edge = lam("trEdge", () => ({ color: "#f2f2ee" }));
    M.pothole = lam("trPothole", () => ({ color: "#22222a" }));
    b.add(quadUp(-90, 90, -220, 140, 40, 60), M.ground); // grass ground y=0
    b.add(quadUp(-3.5, 3.5, -220, 140, 4, 90, 0.05), M.road); // asphalt, raised 0.05 (anti z-fight)
    // centre dashes + edge lines, raised 0.09
    {
      const dashParts: THREE.BufferGeometry[] = [];
      for (let z = -215; z < 135; z += 6) dashParts.push(boxAt(0.25, 0.02, 2.2, 0, 0.09, z));
      b.add(mergeGeometries(dashParts)!, M.dash);
      const edgeParts: THREE.BufferGeometry[] = [
        boxAt(0.18, 0.02, 360, -3.2, 0.09, -40), boxAt(0.18, 0.02, 360, 3.2, 0.09, -40),
      ];
      b.add(mergeGeometries(edgeParts)!, M.edge);
    }
    // pothole: dark disc on the road at (-1, -30), raised 0.09
    {
      const hole = new THREE.CylinderGeometry(0.95, 0.95, 0.04, 20);
      hole.applyMatrix4(new THREE.Matrix4().makeTranslation(POTHOLE[0], 0.09, POTHOLE[2]));
      b.add(hole, M.pothole);
    }
    b.build(R);

    // ---- grass tufts: MANY, two greens, bases raised 0.06 above ground (anti z-fight) ----
    {
      const tuftA: THREE.BufferGeometry[] = [], tuftB: THREE.BufferGeometry[] = [];
      let seed = 7;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let i = 0; i < 220; i++) {
        const side = rnd() < 0.5 ? -1 : 1;
        const x = side * (4.2 + rnd() * 42), z = -210 + rnd() * 340;
        if (Math.abs(x) < 5 && Math.abs(z) < 6) continue; // keep the main tree clearing clean
        const h = 0.5 + rnd() * 0.5, w = 0.35 + rnd() * 0.25;
        const cone = new THREE.ConeGeometry(w, h, 6);
        cone.applyMatrix4(new THREE.Matrix4().makeTranslation(x, 0.06 + h / 2, z));
        (rnd() < 0.5 ? tuftA : tuftB).push(cone);
        // second blade beside it so tufts read as clumps, not spikes
        const cone2 = new THREE.ConeGeometry(w * 0.8, h * 0.8, 6);
        cone2.applyMatrix4(new THREE.Matrix4().makeTranslation(x + 0.22, 0.06 + h * 0.4, z + 0.15));
        (rnd() < 0.5 ? tuftA : tuftB).push(cone2);
      }
      const matA = twoTone(new THREE.MeshLambertMaterial({ color: "#3f8f3c" }), 0.15);
      const matB = twoTone(new THREE.MeshLambertMaterial({ color: "#55a243" }), 0.15);
      const mA = new THREE.Mesh(mergeGeometries(tuftA)!, matA);
      const mB = new THREE.Mesh(mergeGeometries(tuftB)!, matB);
      mA.receiveShadow = mB.receiveShadow = true;
      R.add(mA, mB);
    }

    // ---- trees: MANY along both sides + the ONE BIG MAIN TREE (trunk + canopy, merged per material) ----
    {
      const trunks: THREE.BufferGeometry[] = [], leaves: THREE.BufferGeometry[] = [];
      let seed = 21;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      // main tree: 10 m tall, canopy lobes up to r 3 m — unmissable from shot 1
      addTree(trunks, leaves, TREE[0], TREE[2], 10, 3);
      // side trees: 26 trees, 5-8 m, both sides, spread along the whole road
      for (let i = 0; i < 26; i++) {
        const side = i % 2 ? -1 : 1;
        const x = side * (8 + rnd() * 26), z = -200 + i * 13 + rnd() * 6;
        if (Math.hypot(x - TREE[0], z - TREE[2]) < 9) continue;
        addTree(trunks, leaves, x, z, 5 + rnd() * 3, i * 1.7 + 1);
      }
      // far tree line on the horizon (bigger, fewer)
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        addTree(trunks, leaves, Math.cos(a) * 75, -60 + Math.sin(a) * 90, 11 + (i % 3) * 2, i * 3.3 + 5);
      }
      const trunkMat = twoTone(new THREE.MeshLambertMaterial({ color: "#8f5d3b" }), 0.15);
      const leafMat = twoTone(new THREE.MeshLambertMaterial({ color: "#4c9a37" }), 0.15);
      const tm = new THREE.Mesh(mergeGeometries(trunks)!, trunkMat);
      const lm = new THREE.Mesh(mergeGeometries(leaves)!, leafMat);
      tm.castShadow = lm.castShadow = true; tm.receiveShadow = lm.receiveShadow = true;
      R.add(tm, lm);
    }

    // ---- houses in the distance (both sides, several, using the shared house builder) ----
    {
      const hb = new Batch();
      const spots: [number, number, number, number][] = [
        [-26, -70, Math.PI / 2, 0], [28, -55, -Math.PI / 2, 1], [-30, -10, Math.PI / 2, 2],
        [30, 25, -Math.PI / 2, 3], [-27, 60, Math.PI / 2, 4], [26, 85, -Math.PI / 2, 5],
        [-32, -120, Math.PI / 2, 6], [32, -140, -Math.PI / 2, 7],
      ];
      for (const [x, z, yaw, si] of spots) house(hb, x, z, yaw, 8, 8, 7.5 + (si % 3), si);
      hb.build(R);
    }

    // ---- rocks: grey flattened boulders near the road edges, raised 0.06 ----
    {
      const parts: THREE.BufferGeometry[] = [];
      let seed = 41;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let i = 0; i < 14; i++) {
        const side = i % 2 ? -1 : 1;
        const x = side * (4.5 + rnd() * 6), z = -180 + rnd() * 300;
        const s = new THREE.SphereGeometry(0.35 + rnd() * 0.4, 10, 8);
        s.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.06, z), new THREE.Quaternion(), new THREE.Vector3(1, 0.55, 1)));
        parts.push(s);
      }
      const rockMat = twoTone(new THREE.MeshLambertMaterial({ color: "#9a9a96" }), 0.15);
      const rocks = new THREE.Mesh(mergeGeometries(parts)!, rockMat);
      rocks.castShadow = rocks.receiveShadow = true;
      R.add(rocks);
    }

    // ---- utility poles + road signs (merged) ----
    {
      const poleParts: THREE.BufferGeometry[] = [], signParts: THREE.BufferGeometry[] = [];
      for (let z = -180; z <= 120; z += 30) {
        const pole = new THREE.CylinderGeometry(0.09, 0.12, 7, 8);
        pole.applyMatrix4(new THREE.Matrix4().makeTranslation(-5.5, 3.5, z));
        poleParts.push(pole);
        const arm = boxAt(2.2, 0.12, 0.12, -5.5, 6.2, z);
        poleParts.push(arm);
      }
      const poleMat = twoTone(new THREE.MeshLambertMaterial({ color: "#6e4b33" }), 0.15);
      const poles = new THREE.Mesh(mergeGeometries(poleParts)!, poleMat);
      poles.castShadow = true;
      R.add(poles);
      // warning sign near the tree + speed sign further down
      for (const [x, z, col] of [[5.2, 18, "#e8c33a"], [-5.2, -60, "#f2f2ee"], [5.2, -90, "#e8c33a"]] as const) {
        const post = new THREE.CylinderGeometry(0.06, 0.06, 2.4, 6);
        post.applyMatrix4(new THREE.Matrix4().makeTranslation(x, 1.2, z));
        signParts.push(post);
        const board = boxAt(0.9, 0.9, 0.08, x, 2.7, z, 0, 0, Math.PI / 4);
        signParts.push(board);
        void col;
      }
      const signMat = twoTone(new THREE.MeshLambertMaterial({ color: "#e8c33a" }), 0.15);
      R.add(new THREE.Mesh(mergeGeometries(signParts)!, signMat));
    }

    // ---- the main car (open-top so the driver billboard is visible inside) ----
    const car = new THREE.Group();
    const redMat = twoTone(new THREE.MeshPhongMaterial({ color: "#c8352c", specular: "#e89080", shininess: 60 }), 0.15);
    const darkMat = twoTone(new THREE.MeshPhongMaterial({ color: "#2a2e33", specular: "#5a5a5a", shininess: 30 }), 0.15);
    const glassMat = new THREE.MeshPhongMaterial({ color: "#bfe0f0", specular: "#ffffff", shininess: 90, transparent: true, opacity: 0.75 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.55, 3.6), redMat);
    body.position.y = 0.62; body.castShadow = true;
    car.add(body);
    this.carHood = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.3, 1.0), redMat);
    this.carHood.position.set(0, 0.95, -1.25); this.carHood.castShadow = true;
    car.add(this.carHood);
    // crumpled hood (swapped in when crashed): bent up + tilted
    this.carHoodCrumpled = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.45, 0.9), darkMat);
    this.carHoodCrumpled.position.set(0.1, 1.05, -1.2); this.carHoodCrumpled.rotation.set(-0.5, 0.2, 0.15);
    this.carHoodCrumpled.visible = false;
    car.add(this.carHoodCrumpled);
    const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.55, 0.08), glassMat);
    windshield.position.set(0, 1.15, -0.55); windshield.rotation.x = -0.35;
    car.add(windshield);
    // seats: low base + thin backrest so they read as seats, not crates
    const seatMat = twoTone(new THREE.MeshPhongMaterial({ color: "#4a3a30", specular: "#5a5a5a", shininess: 10 }), 0.15);
    for (const x of [-0.45, 0.45]) {
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.25, 0.5), seatMat);
      base.position.set(x, 0.95, 0.45);
      car.add(base);
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.5, 0.1), seatMat);
      back.position.set(x, 1.15, 0.68);
      car.add(back);
    }
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.05, 8, 16), darkMat);
    wheel.position.set(-0.45, 1.15, -0.15); wheel.rotation.x = -0.5;
    car.add(wheel);
    // 4 wheels + headlights + bumpers
    const wheelGeo = new THREE.CylinderGeometry(0.34, 0.34, 0.24, 14);
    wheelGeo.rotateZ(Math.PI / 2);
    for (const [x, z] of [[-0.85, -1.2], [0.85, -1.2], [-0.85, 1.2], [0.85, 1.2]] as const) {
      const w = new THREE.Mesh(wheelGeo, darkMat);
      w.position.set(x, 0.34, z); w.castShadow = true;
      car.add(w);
    }
    const lightMat = new THREE.MeshBasicMaterial({ color: "#fff8d0" });
    for (const x of [-0.6, 0.6]) {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.16, 0.06), lightMat);
      hl.position.set(x, 0.72, -1.82);
      car.add(hl);
    }
    const bumper = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.14, 0.12), darkMat);
    bumper.position.set(0, 0.42, -1.84);
    car.add(bumper);
    this.car = car;
    R.add(car);

    // ---- police car (parked at the roadside, z -45) with a slow light bar ----
    const pc = new THREE.Group();
    const whiteMat = twoTone(new THREE.MeshPhongMaterial({ color: "#e8e8e8", specular: "#ffffff", shininess: 50 }), 0.15);
    const blueMat = twoTone(new THREE.MeshPhongMaterial({ color: "#2a4a8a", specular: "#6a8ac0", shininess: 50 }), 0.15);
    const pcBody = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.6, 3.6), whiteMat);
    pcBody.position.y = 0.65; pcBody.castShadow = true;
    pc.add(pcBody);
    const pcCab = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.55, 1.8), blueMat);
    pcCab.position.set(0, 1.2, 0.3); pcCab.castShadow = true;
    pc.add(pcCab);
    for (const [x, z] of [[-0.85, -1.2], [0.85, -1.2], [-0.85, 1.2], [0.85, 1.2]] as const) {
      const w = new THREE.Mesh(wheelGeo, darkMat);
      w.position.set(x, 0.34, z);
      pc.add(w);
    }
    this.policeRed = new THREE.MeshBasicMaterial({ color: "#ff2a2a" });
    this.policeBlue = new THREE.MeshBasicMaterial({ color: "#2a5aff" });
    const barBase = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.12, 0.3), darkMat);
    barBase.position.set(0, 1.55, 0.3);
    pc.add(barBase);
    const red = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 0.28), this.policeRed);
    red.position.set(-0.26, 1.66, 0.3);
    pc.add(red);
    const blue = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 0.28), this.policeBlue);
    blue.position.set(0.26, 1.66, 0.3);
    pc.add(blue);
    pc.position.set(POLICE[0], 0, POLICE[2]);
    pc.rotation.y = 0.35;
    this.policeCar = pc;
    R.add(pc);

    // ---- two other cars far away (traffic dressing, static) ----
    const mkOther = (col: string, x: number, z: number, yaw: number) => {
      const g = new THREE.Group();
      const m = twoTone(new THREE.MeshPhongMaterial({ color: col, specular: "#c8c8c8", shininess: 50 }), 0.15);
      const bdy = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.6, 3.4), m);
      bdy.position.y = 0.65; bdy.castShadow = true;
      g.add(bdy);
      const cab = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.5, 1.7), glassMat);
      cab.position.set(0, 1.15, 0.2);
      g.add(cab);
      for (const [wx, wz] of [[-0.85, -1.1], [0.85, -1.1], [-0.85, 1.1], [0.85, 1.1]] as const) {
        const w = new THREE.Mesh(wheelGeo, darkMat);
        w.position.set(wx, 0.34, wz);
        g.add(w);
      }
      g.position.set(x, 0, z); g.rotation.y = yaw;
      R.add(g);
      this.otherCars.push(g);
    };
    mkOther("#2a6ac2", -1.2, -85, 0);
    mkOther("#3a8a4a", -1.4, -120, 0); // far down the road, clear of the hero car

    // ---- the cyclist's bicycle (positioned per frame in update) ----
    const bike = new THREE.Group();
    const frameMat = twoTone(new THREE.MeshPhongMaterial({ color: "#c8352c", specular: "#e89080", shininess: 40 }), 0.15);
    const tyreGeo = new THREE.TorusGeometry(0.34, 0.05, 8, 20);
    for (const z of [-0.55, 0.55]) {
      const tyre = new THREE.Mesh(tyreGeo, darkMat);
      tyre.position.set(0, 0.34, z); tyre.rotation.y = Math.PI / 2;
      bike.add(tyre);
    }
    const barParts: THREE.BufferGeometry[] = [
      boxAt(0.06, 0.06, 1.1, 0, 0.62, 0),
      boxAt(0.06, 0.5, 0.06, 0, 0.55, -0.5),
      boxAt(0.06, 0.45, 0.06, 0, 0.6, 0.45),
    ];
    bike.add(new THREE.Mesh(mergeGeometries(barParts)!, frameMat));
    const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.06, 0.3), darkMat);
    saddle.position.set(0, 0.82, 0.45);
    bike.add(saddle);
    this.bike = bike;
    R.add(bike);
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
    const az = THREE.MathUtils.degToRad(ss.sunAz ?? SUN_SHOT[id]?.az ?? L.az), el = THREE.MathUtils.degToRad(ss.sunEl ?? SUN_SHOT[id]?.el ?? L.el);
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
    let Rr = THREE.MathUtils.clamp(dist * 1.15 + 7, 12, 95);
    if (s.light === "golden") Rr = Math.max(Rr, 30);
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
    // ---- the car follows its story path; crumpled hood swaps in after the crash ----
    const pose = carAt(f);
    this.car.position.set(pose.x, 0, pose.z);
    this.car.rotation.set(0, pose.yaw, pose.tilt);
    this.carHood.visible = !pose.crashed;
    this.carHoodCrumpled.visible = pose.crashed;
    this.car.visible = true;
    // ---- police car: only in the explanation shot; light bar alternates slowly and steadily ----
    this.policeCar.visible = id === 6;
    if (id === 6) {
      const ph = policePhase(f);
      this.policeRed.color.set(ph === 0 ? "#ff2a2a" : "#5a1010");
      this.policeBlue.color.set(ph === 1 ? "#2a5aff" : "#101a5a");
    }
    // ---- the bicycle rides toward the pothole, then sits in it, tilted ----
    const bikeOn = id === 6 && f >= 1155 && f < 1470;
    this.bike.visible = bikeOn;
    if (bikeOn) {
      const u = smooth((f - 1155) / 40);
      const bz = -18 - u * 12; // rides into the pothole at (-1, -30)
      this.bike.position.set(-1, 0, bz);
      this.bike.rotation.set(0, 0, f >= 1195 ? 0.35 : 0); // tips over in the pothole
    }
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
