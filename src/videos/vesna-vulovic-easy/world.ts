// Vesna Vulović 1972 — EASY-RENDER version (VesnaVulovicEasy, 720x1280, 30 fps, 2396 frames).
// A snowy Czechoslovak winter world: the DC-9 (built as THREE separate groups so it
// can break apart at "explosion" 602f), the tail section that falls and crashes into
// the snow (S4), Srbská Kamenice village (MANY small houses with snow-covered roofs
// + a church), the airport (runway, terminal, control tower), the cabin interior
// set (S1a, S3a), the hospital (S7a), the giant snow-mattress cutaway (S6 only) and
// the medal stage (S7b only). THE CUTAWAY (S6 only): the model tail falls onto the
// giant snow mattress and crumples softly; the rag doll lies limp on it, safe.
// Snow everywhere: white ground with blue-ish patches, snow drifts (flattened white
// spheres), MANY snow-capped pine trees (round green lobes + white snow caps, NEVER
// green cones), round boulders poking out of the snow, white hills on the horizon,
// a wide cold-blue sky + many puff clouds. No DOF, no bloom, MSAA 0, shadow map 1024.
// Anti-flicker: snow drifts / rocks / paths sit 0.05-0.1 m above the ground plane,
// never coplanar; the break / fall / burst / squash animations run over 15-135 f
// (no pop-in anywhere).
// Camera safety (Video 17 lesson): every tree trunk stands >= 5 m from every
// camera path. Verified by ~/cartoon-shorts-10/vesna-vulovic/check-clearance.py.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Batch, V, lam } from "./build";
import { ctex } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, D0, SHOTS, CRASH, VILLAGE, AIRPORT, CABIN, HOSPITAL, MATTRESS_HILL, STAGE,
  camAt, V3, smooth, clamp01, ShotDef, breakU, tailFallU, snowBurstU, modelFallU, modelSquashU,
  EXPLOSION, CRASHED } from "./story";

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

/** deterministic hash in [0, 1) */
const hh = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

/** one snow-capped pine: tapered trunk + 3 ROUND green canopy lobes + white snow
 *  caps on top of each lobe, merged into the given batches. Round canopies (never
 *  cones) — Kualitas Referensi, Video Es Puter. */
function addPine(bTrunk: THREE.BufferGeometry[], bLeaf: THREE.BufferGeometry[], bSnow: THREE.BufferGeometry[], x: number, z: number, h: number, seed: number) {
  const s = Math.sin(seed * 12.9898) * 43758.5453, r1 = s - Math.floor(s);
  const trunk = new THREE.CylinderGeometry(0.07 * h, 0.13 * h, 0.5 * h, 8);
  trunk.applyMatrix4(new THREE.Matrix4().makeTranslation(x, 0.25 * h, z));
  bTrunk.push(trunk);
  const lobes: [number, number, number, number][] = [
    [0, 0.62 * h, 0, 0.28 * h],
    [-0.16 * h, 0.52 * h, 0.07 * h, 0.20 * h],
    [0.15 * h, 0.54 * h, -0.06 * h, 0.19 * h],
    [0.02 * h, 0.78 * h, 0.01 * h, 0.16 * h],
  ];
  for (const [lx, ly, lz, lr] of lobes) {
    const lobe = new THREE.SphereGeometry(lr, 14, 10);
    lobe.applyMatrix4(new THREE.Matrix4().makeTranslation(x + lx, ly, z + lz));
    bLeaf.push(lobe);
    // a white snow cap sitting on top of the lobe (slightly smaller, offset up)
    const cap = new THREE.SphereGeometry(lr * 0.82, 12, 8);
    cap.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x + lx, ly + lr * 0.55, z + lz), new THREE.Quaternion(), new THREE.Vector3(1, 0.45, 1)));
    bSnow.push(cap);
  }
  void r1;
}

/** a small Czech village house: round wall + DOMED snow-covered roof (a half
 *  sphere, never a cone) + a dark door + windows. Faces +z. */
function buildHouse(wallCol: string) {
  const g = new THREE.Group();
  const wall = twoTone(new THREE.MeshLambertMaterial({ color: wallCol }), 0.15);
  const snow = twoTone(new THREE.MeshLambertMaterial({ color: "#f4f8ff" }), 0.15);
  const dark = twoTone(new THREE.MeshLambertMaterial({ color: "#2a2018" }), 0.15);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.7, 1.8, 18), wall);
  body.position.y = 0.9; body.castShadow = true;
  g.add(body);
  const roof = new THREE.Mesh(new THREE.SphereGeometry(1.85, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), snow);
  roof.position.y = 1.8; roof.scale.y = 0.7; roof.castShadow = true;
  g.add(roof);
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.2, 0.1), dark);
  door.position.set(0, 0.6, 1.68);
  g.add(door);
  for (const wx of [-0.9, 0.9]) {
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.08), dark);
    win.position.set(wx, 1.1, 1.62);
    g.add(win);
  }
  // chimney with a snow cap
  const chim = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.9, 0.35), wall);
  chim.position.set(0.9, 2.6, -0.4); chim.castShadow = true;
  g.add(chim);
  const chimSnow = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, 0.42), snow);
  chimSnow.position.set(0.9, 3.08, -0.4);
  g.add(chimSnow);
  return g;
}

/** the church of Srbská Kamenice: taller round body + a spire with a snow cap */
function buildChurch() {
  const g = new THREE.Group();
  const wall = twoTone(new THREE.MeshLambertMaterial({ color: "#e8e0d0" }), 0.15);
  const snow = twoTone(new THREE.MeshLambertMaterial({ color: "#f4f8ff" }), 0.15);
  const dark = twoTone(new THREE.MeshLambertMaterial({ color: "#2a2018" }), 0.15);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.4, 3.2, 18), wall);
  body.position.y = 1.6; body.castShadow = true;
  g.add(body);
  const roof = new THREE.Mesh(new THREE.SphereGeometry(2.5, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), snow);
  roof.position.y = 3.2; roof.scale.y = 0.65; roof.castShadow = true;
  g.add(roof);
  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.7, 2.6, 12), wall);
  spire.position.set(0, 5.6, 0); spire.castShadow = true;
  g.add(spire);
  const spireSnow = new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 8), snow);
  spireSnow.position.set(0, 6.9, 0); spireSnow.scale.y = 0.5;
  g.add(spireSnow);
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.6, 0.1), dark);
  door.position.set(0, 0.8, 2.38);
  g.add(door);
  return g;
}

/** one DC-9 section, built in LOCAL coordinates (plane axis along X, nose +x).
 *  The plane is 3 groups so it can break apart at "explosion" (602f). */
function buildPlaneSection(kind: "front" | "mid" | "tail") {
  const g = new THREE.Group();
  const white = twoTone(new THREE.MeshLambertMaterial({ color: "#f4f6f8" }), 0.15);
  const blue = twoTone(new THREE.MeshLambertMaterial({ color: "#1f3a6b" }), 0.15);
  const red = twoTone(new THREE.MeshLambertMaterial({ color: "#c8323a" }), 0.15);
  const dark = twoTone(new THREE.MeshLambertMaterial({ color: "#20242a" }), 0.15);
  const grey = twoTone(new THREE.MeshLambertMaterial({ color: "#8a8f96" }), 0.15);
  const cylX = (r: number, len: number, x: number, y = 0, z = 0, seg = 24) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, seg), white);
    m.rotation.z = Math.PI / 2; m.position.set(x, y, z); m.castShadow = true;
    return m;
  };
  const winRow = (x0: number, n: number, step: number) => {
    for (let i = 0; i < n; i++) for (const sz of [-1, 1]) {
      const w = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.26, 0.06), dark);
      w.position.set(x0 + i * step, 0.55, sz * 1.1);
      g.add(w);
    }
  };
  const stripe = (x: number, len: number) => {
    for (const sz of [-1, 1]) {
      const s = new THREE.Mesh(new THREE.BoxGeometry(len, 0.28, 0.06), blue);
      s.position.set(x, 0.12, sz * 1.11);
      g.add(s);
    }
  };
  if (kind === "front") {
    // nose cone + front fuselage + cockpit windows (local x -2.75..+2.75)
    const nose = new THREE.Mesh(new THREE.SphereGeometry(1.1, 24, 16), white);
    nose.position.set(2.3, 0, 0); nose.scale.set(1.25, 1, 1); nose.castShadow = true;
    g.add(nose);
    g.add(cylX(1.1, 4.6, 0.2));
    for (const sz of [-1, 1]) {
      const cw = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.4, 0.06), dark);
      cw.position.set(2.55, 0.5, sz * 0.62); cw.rotation.y = sz * 0.5;
      g.add(cw);
    }
    winRow(-0.6, 4, 0.7);
    stripe(0.2, 4.6);
  } else if (kind === "mid") {
    // middle fuselage + swept wings + engines (local x -2.75..+2.75)
    g.add(cylX(1.1, 5.5, 0));
    winRow(-2.4, 7, 0.7);
    stripe(0, 5.5);
    for (const sz of [-1, 1]) {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.12, 3.6), white);
      wing.position.set(-0.2, -0.25, sz * 2.8); wing.rotation.y = -sz * 0.22; wing.castShadow = true;
      g.add(wing);
      const eng = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 1.9, 16), grey);
      eng.rotation.z = Math.PI / 2; eng.position.set(0.2, -0.85, sz * 2.1); eng.castShadow = true;
      g.add(eng);
      const intake = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.1, 16), dark);
      intake.rotation.z = Math.PI / 2; intake.position.set(1.18, -0.85, sz * 2.1);
      g.add(intake);
    }
  } else {
    // rear fuselage + tail cone + vertical fin + horizontal stabilizers (local x -1.5..+1.5)
    g.add(cylX(1.1, 3.0, 0));
    const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 1.1, 1.6, 24), white);
    cone.rotation.z = -Math.PI / 2; cone.position.set(-2.2, 0, 0); cone.castShadow = true;
    g.add(cone);
    const fin = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.9, 0.16), blue);
    fin.position.set(-0.9, 2.0, 0); fin.rotation.z = 0.35; fin.castShadow = true;
    g.add(fin);
    const finTip = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.5, 0.18), red);
    finTip.position.set(-0.55, 3.35, 0); finTip.rotation.z = 0.35; finTip.castShadow = true;
    g.add(finTip);
    for (const sz of [-1, 1]) {
      const stab = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.1, 1.7), white);
      stab.position.set(-1.3, 0.7, sz * 1.0); stab.rotation.y = -sz * 0.2; stab.castShadow = true;
      g.add(stab);
    }
    winRow(-0.4, 3, 0.7);
    stripe(0, 3.0);
  }
  return g;
}

/** a food cart: silver box on wheels with a handle */
function buildFoodCart() {
  const g = new THREE.Group();
  const silver = twoTone(new THREE.MeshLambertMaterial({ color: "#c8ccd2" }), 0.15);
  const dark = twoTone(new THREE.MeshLambertMaterial({ color: "#2a2a2a" }), 0.15);
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.95, 0.4), silver);
  body.position.y = 0.62; body.castShadow = true;
  g.add(body);
  const top = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.06, 0.35), dark);
  top.position.y = 1.12;
  g.add(top);
  for (const [wx, wz] of [[-0.2, -0.14], [0.2, -0.14], [-0.2, 0.14], [0.2, 0.14]] as const) {
    const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.05, 10), dark);
    wh.rotation.x = Math.PI / 2; wh.position.set(wx, 0.07, wz);
    g.add(wh);
  }
  const handle = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.35), dark);
  handle.position.set(-0.32, 0.95, 0);
  g.add(handle);
  return g;
}

/** a stretcher: two poles + canvas + small legs */
function buildStretcher() {
  const g = new THREE.Group();
  const wood = twoTone(new THREE.MeshLambertMaterial({ color: "#8a6a4e" }), 0.15);
  const canvas = twoTone(new THREE.MeshLambertMaterial({ color: "#5a7a4a" }), 0.15);
  for (const sz of [-1, 1]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.1, 8), wood);
    pole.rotation.z = Math.PI / 2; pole.position.set(0, 0.35, sz * 0.36); pole.castShadow = true;
    g.add(pole);
  }
  const bed = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.06, 0.68), canvas);
  bed.position.y = 0.35; bed.castShadow = true;
  g.add(bed);
  for (const [lx, lz] of [[-0.85, -0.3], [0.85, -0.3], [-0.85, 0.3], [0.85, 0.3]] as const) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.35, 8), wood);
    leg.position.set(lx, 0.17, lz);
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
  private planeFront: THREE.Group; private planeMid: THREE.Group; private planeTail: THREE.Group;
  private planeGear: THREE.Group;
  private modelTail: THREE.Group;
  private snowBurst: THREE.Mesh[] = [];
  private debris: THREE.Mesh[] = [];
  private debrisDir: THREE.Vector3[] = [];
  private cabinCart: THREE.Group; private crashCart: THREE.Group;
  private stretcher: THREE.Group;
  private mattress: THREE.Group;
  private medalStage: THREE.Group;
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

    // ---- snow texture: white with light-blue patches + speckles ----
    const snowTex = (() => {
      const cv = document.createElement("canvas"); cv.width = 512; cv.height = 512;
      const g = cv.getContext("2d")!;
      g.fillStyle = "#f4f8ff"; g.fillRect(0, 0, 512, 512);
      let s = 23; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < 16; i++) { // light-blue / bright-white snow patches
        g.fillStyle = rnd() < 0.5 ? `rgba(180,205,240,${0.12 + rnd() * 0.16})` : `rgba(255,255,255,${0.12 + rnd() * 0.16})`;
        g.beginPath(); g.ellipse(rnd() * 512, rnd() * 512, 40 + rnd() * 90, 25 + rnd() * 60, rnd() * 3, 0, Math.PI * 2); g.fill();
      }
      for (let i = 0; i < 900; i++) { // snow speckles
        g.fillStyle = rnd() < 0.5 ? `rgba(170,195,235,${0.2 + rnd() * 0.3})` : `rgba(255,255,255,${0.25 + rnd() * 0.3})`;
        g.beginPath(); g.arc(rnd() * 512, rnd() * 512, 0.8 + rnd() * 2, 0, Math.PI * 2); g.fill();
      }
      const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
    })();

    // ---- static world: white snow ground, village green, runway ----
    const b = new Batch();
    M.snow = lam("vvSnow", () => ({ map: snowTex }));
    M.tarmac = lam("vvTarmac", () => ({ color: "#5a5f66" }));
    M.tarmacLine = lam("vvTarmacLine", () => ({ color: "#e8ecf2" }));
    M.hill = lam("vvHill", () => ({ color: "#e8f0fa" }));
    M.hillDark = lam("vvHillDark", () => ({ color: "#d0deef" }));
    b.add(quadUp(-90, 90, -90, 110, 40, 60), M.snow); // snow ground y=0
    b.add(quadUp(20, 38, 0, 16, 4, 4, 0.05), M.snow); // village green, raised 0.05 (snow, same texture)
    b.add(quadUp(-45, -15, -23, -17, 8, 2, 0.02), M.tarmac); // runway, raised 0.02
    b.add(quadUp(-45, -15, -20.4, -19.6, 8, 0.2, 0.03), M.tarmacLine); // runway centre line
    // ---- white hills on the horizon (flattened spheres) ----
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

    // ---- Srbská Kamenice village: MANY small houses with snow-covered roofs + church ----
    {
      const walls = ["#e8d8b8", "#d8c8a8", "#e0d0b0", "#c8b8a0"];
      const houses: [number, number, number][] = [
        [23, 4, 1.0], [37, 6, 1.1], [33, 8, 0.95], [20, 6, 1.05], [31, 12, 1.0],
        [27, 2, 0.9], [35, 11, 1.0], [22, 8, 1.1], [34, 5, 0.9],
      ];
      houses.forEach(([x, z, s], i) => {
        const house = buildHouse(walls[i % walls.length]);
        house.position.set(x, 0, z);
        house.rotation.y = hh(i, 3) * Math.PI * 2;
        house.scale.setScalar(s);
        R.add(house);
      });
      const church = buildChurch();
      church.position.set(32, 0, 14);
      R.add(church);
    }

    // ---- the airport: terminal + control tower + runway lights ----
    {
      const white = twoTone(new THREE.MeshLambertMaterial({ color: "#eef1f4" }), 0.15);
      const dark = twoTone(new THREE.MeshLambertMaterial({ color: "#20242a" }), 0.15);
      const glass = twoTone(new THREE.MeshPhongMaterial({ color: "#9fc4e8", specular: "#d8ecff", shininess: 80 }), 0.15);
      const terminal = new THREE.Mesh(new THREE.BoxGeometry(10, 4, 6), white);
      terminal.position.set(-30, 2, -28); terminal.castShadow = true;
      R.add(terminal);
      const termRoof = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.4, 6.6), twoTone(new THREE.MeshLambertMaterial({ color: "#f4f8ff" }), 0.15));
      termRoof.position.set(-30, 4.2, -28); termRoof.castShadow = true;
      R.add(termRoof);
      for (let i = 0; i < 5; i++) {
        const win = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.4, 0.08), glass);
        win.position.set(-34 + i * 2, 2.2, -24.95);
        R.add(win);
      }
      const tower = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.4, 10, 14), white);
      tower.position.set(-38, 5, -26); tower.castShadow = true;
      R.add(tower);
      const cab = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2, 3.2), glass);
      cab.position.set(-38, 10.8, -26); cab.castShadow = true;
      R.add(cab);
      const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.4, 6), dark);
      antenna.position.set(-38, 12.8, -26);
      R.add(antenna);
      // runway edge lights: small white spheres
      const lightMat = twoTone(new THREE.MeshLambertMaterial({ color: "#fff8e0" }), 0.15);
      for (let i = 0; i < 8; i++) {
        const lx = -44 + i * 4;
        for (const lz of [-23.2, -16.8]) {
          const lt = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), lightMat);
          lt.position.set(lx, 0.14, lz);
          R.add(lt);
        }
      }
    }

    // ---- the hospital: white building + red cross + door + windows ----
    {
      const white = twoTone(new THREE.MeshLambertMaterial({ color: "#f0f2f4" }), 0.15);
      const red = twoTone(new THREE.MeshLambertMaterial({ color: "#c8323a" }), 0.15);
      const dark = twoTone(new THREE.MeshLambertMaterial({ color: "#20242a" }), 0.15);
      const hosp = new THREE.Mesh(new THREE.BoxGeometry(8, 5, 6), white);
      hosp.position.set(-28, 2.5, 12); hosp.castShadow = true;
      R.add(hosp);
      const roof = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.4, 6.6), twoTone(new THREE.MeshLambertMaterial({ color: "#f4f8ff" }), 0.15));
      roof.position.set(-28, 5.2, 12); roof.castShadow = true;
      R.add(roof);
      const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.7, 2.0, 0.1), red);
      crossV.position.set(-28, 3.6, 15.05);
      R.add(crossV);
      const crossH = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.7, 0.1), red);
      crossH.position.set(-28, 3.6, 15.05);
      R.add(crossH);
      const door = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.2, 0.1), dark);
      door.position.set(-26, 1.1, 15.05);
      R.add(door);
      for (const wx of [-31, -29.5, -25, -24]) {
        const win = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.0, 0.08), dark);
        win.position.set(wx, 3.2, 15.05);
        R.add(win);
      }
    }

    // ---- the cabin set (S1a, S3a): white wall with windows + 2 rows of seats ----
    {
      const white = twoTone(new THREE.MeshLambertMaterial({ color: "#eef1f4" }), 0.15);
      const dark = twoTone(new THREE.MeshLambertMaterial({ color: "#20242a" }), 0.15);
      const seatMat = twoTone(new THREE.MeshLambertMaterial({ color: "#1f3a6b" }), 0.15);
      const wall = new THREE.Mesh(new THREE.BoxGeometry(7, 2.8, 0.2), white);
      wall.position.set(0, 1.4, -32); wall.castShadow = true;
      R.add(wall);
      for (let i = 0; i < 4; i++) {
        const win = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.6, 0.06), dark);
        win.position.set(-2.4 + i * 1.6, 1.7, -31.88);
        R.add(win);
      }
      // seat rows: backrest panels behind the seated figures + thin cushion strips
      for (const rz of [-29.2, -30.8]) {
        for (const sx of [-0.6, -1.2]) {
          const back = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.95, 0.1), seatMat);
          back.position.set(sx, 0.48, rz - 0.35); back.castShadow = true;
          R.add(back);
          const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.1, 0.45), seatMat);
          cushion.position.set(sx, 0.1, rz - 0.12);
          R.add(cushion);
        }
      }
      // overhead bins above the seats
      const bin = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.5, 0.7), white);
      bin.position.set(-0.9, 2.4, -30); bin.castShadow = true;
      R.add(bin);
    }

    // ---- THE DC-9: three separate groups (front / mid / tail) ----
    {
      this.planeFront = buildPlaneSection("front");
      this.planeMid = buildPlaneSection("mid");
      this.planeTail = buildPlaneSection("tail");
      // landing gear (visible only on the runway, S2): 2 struts + 4 wheels
      this.planeGear = new THREE.Group();
      const dark = twoTone(new THREE.MeshLambertMaterial({ color: "#2a2a2a" }), 0.15);
      const grey = twoTone(new THREE.MeshLambertMaterial({ color: "#8a8f96" }), 0.15);
      for (const [gx, gz] of [[1.5, 0], [-1.5, 0], [0, 2.1], [0, -2.1]] as const) {
        const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.8, 8), grey);
        strut.position.set(gx, -1.5, gz);
        this.planeGear.add(strut);
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.18, 12), dark);
        wheel.rotation.x = Math.PI / 2; wheel.position.set(gx, -1.9, gz + (gz === 0 ? 0.15 : 0));
        this.planeGear.add(wheel);
      }
      R.add(this.planeFront, this.planeMid, this.planeTail, this.planeGear);
      // the MODEL tail for the S6 cutaway: a scaled copy of the tail section
      this.modelTail = buildPlaneSection("tail");
      this.modelTail.scale.setScalar(0.55);
      this.modelTail.visible = false;
      R.add(this.modelTail);
    }

    // ---- food carts: one in the cabin set, one at the crash site ----
    {
      this.cabinCart = buildFoodCart();
      this.cabinCart.position.set(1.5, 0, -29.2);
      this.cabinCart.rotation.y = -0.3;
      R.add(this.cabinCart);
      this.crashCart = buildFoodCart();
      this.crashCart.position.set(2.5, 0, 0.5);
      this.crashCart.rotation.y = 0.8;
      this.crashCart.visible = false;
      R.add(this.crashCart);
    }

    // ---- the stretcher (S5b only) ----
    {
      this.stretcher = buildStretcher();
      this.stretcher.position.set(1, 0, 1);
      this.stretcher.rotation.y = 0.15;
      this.stretcher.visible = false;
      R.add(this.stretcher);
    }

    // ---- the GIANT SNOW MATTRESS (S6 cutaway only) ----
    {
      this.mattress = new THREE.Group();
      const snowMat = twoTone(new THREE.MeshLambertMaterial({ color: "#f8fbff" }), 0.15);
      const hillMat = twoTone(new THREE.MeshLambertMaterial({ color: "#e8f0fa" }), 0.15);
      const hill = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12), hillMat);
      hill.scale.set(6, 0.8, 5); hill.position.y = -0.2; hill.receiveShadow = true;
      this.mattress.add(hill);
      const bed = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), snowMat);
      bed.scale.set(3.4, 0.9, 1.9); bed.position.y = 0.7; bed.castShadow = true; bed.receiveShadow = true;
      this.mattress.add(bed);
      // a soft blue shadow line under the mattress
      const shade = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12), twoTone(new THREE.MeshLambertMaterial({ color: "#c8d8ee" }), 0.15));
      shade.scale.set(3.5, 0.3, 2.0); shade.position.y = 0.12;
      this.mattress.add(shade);
      this.mattress.position.set(MATTRESS_HILL[0], 0, MATTRESS_HILL[2]);
      this.mattress.visible = false;
      R.add(this.mattress);
    }

    // ---- the medal stage (S7b only): platform + flag poles ----
    {
      this.medalStage = new THREE.Group();
      const wood = twoTone(new THREE.MeshLambertMaterial({ color: "#8a6a4e" }), 0.15);
      const red = twoTone(new THREE.MeshLambertMaterial({ color: "#c8323a" }), 0.15);
      const blue = twoTone(new THREE.MeshLambertMaterial({ color: "#1f3a6b" }), 0.15);
      const platform = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.6, 2.2), wood);
      platform.position.y = 0.3; platform.castShadow = true; platform.receiveShadow = true;
      this.medalStage.add(platform);
      for (const [fx, col] of [[-1.5, red], [1.5, blue]] as const) {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.2, 8), wood);
        pole.position.set(fx, 1.7, -0.9);
        this.medalStage.add(pole);
        const flag = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.45, 0.04), col);
        flag.position.set(fx + 0.35, 2.5, -0.9);
        this.medalStage.add(flag);
      }
      this.medalStage.position.set(STAGE[0], 0, STAGE[2]);
      this.medalStage.visible = false;
      R.add(this.medalStage);
    }

    // ---- the snow burst at "crashed" (939f): white spheres exploding out of the snow ----
    {
      const burstMat = twoTone(new THREE.MeshLambertMaterial({ color: "#ffffff" }), 0.15);
      for (let i = 0; i < 10; i++) {
        const sp = new THREE.Mesh(new THREE.SphereGeometry(0.3 + hh(i, 91) * 0.25, 10, 8), burstMat);
        sp.castShadow = true;
        this.snowBurst.push(sp);
        R.add(sp);
      }
    }

    // ---- debris scattering when the plane breaks apart (S3b) ----
    {
      const debrisMat = twoTone(new THREE.MeshLambertMaterial({ color: "#6a6f76" }), 0.15);
      for (let i = 0; i < 8; i++) {
        const db = new THREE.Mesh(new THREE.SphereGeometry(0.18 + hh(i, 93) * 0.15, 8, 6), debrisMat);
        db.castShadow = true;
        this.debris.push(db);
        const a = (i / 8) * Math.PI * 2;
        this.debrisDir.push(new THREE.Vector3(Math.cos(a), (hh(i, 94) - 0.3) * 0.8, Math.sin(a)));
        R.add(db);
      }
    }

    // ---- snow drifts: flattened white spheres, raised 0.06 ----
    {
      const parts: THREE.BufferGeometry[] = [];
      let seed = 17;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const inBuilding = (x: number, z: number) =>
        (x > 20 && x < 38 && z > 0 && z < 16) || // village green
        (x > -45 && x < -15 && z > -23 && z < -17) || // runway
        (x > -32 && x < -24 && z > 9 && z < 15) || // hospital
        (x > -18 && x < -10 && z > 10 && z < 18) || // the mattress hill
        (x > -3 && x < 3 && z > -33 && z < -27); // cabin set
      for (let i = 0; i < 12; i++) {
        const x = -60 + rnd() * 120, z = -55 + rnd() * 100;
        if (inBuilding(x, z)) continue;
        const s = new THREE.SphereGeometry(0.8 + rnd() * 1.2, 12, 8);
        s.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.06, z), new THREE.Quaternion(), new THREE.Vector3(1, 0.22, 1)));
        parts.push(s);
      }
      const driftMat = twoTone(new THREE.MeshLambertMaterial({ color: "#f8fbff" }), 0.15);
      const drifts = new THREE.Mesh(mergeGeometries(parts)!, driftMat);
      drifts.castShadow = drifts.receiveShadow = true;
      R.add(drifts);
    }

    // ---- snow-capped pine trees: MANY, round green canopies + white snow caps —
    // far from every camera path (Video 17 lesson) ----
    {
      const trunks: THREE.BufferGeometry[] = [], leaves: THREE.BufferGeometry[] = [], snowCaps: THREE.BufferGeometry[] = [];
      const spots: [number, number, number][] = [
        [-8, -16, 6.2], [-20, 2, 5.8], [-12, -16, 6.0], [14, -14, 5.6], [18, -6, 6.4],
        [-34, 20, 5.8], [2, 22, 6.0], [14, 16, 6.2], [8, -18, 5.8], [-4, -20, 6.0],
        [22, -10, 5.6], [36, 16, 6.0], [38, 4, 5.8], [-40, -8, 6.2],
        [-44, -28, 5.8], [-36, 18, 6.0], [-34, 6, 5.6], [34, -2, 6.2],
      ];
      spots.forEach(([x, z, h], i) => addPine(trunks, leaves, snowCaps, x, z, h, i * 2.3 + 4));
      for (let i = 0; i < 10; i++) { // far tree line
        const a = (i / 10) * Math.PI * 2;
        addPine(trunks, leaves, snowCaps, Math.cos(a) * 78, -10 + Math.sin(a) * 85, 5.5 + (i % 3), i * 3.3 + 5);
      }
      const trunkMat = twoTone(new THREE.MeshLambertMaterial({ color: "#5a3d2a" }), 0.15);
      const leafMat = twoTone(new THREE.MeshLambertMaterial({ color: "#2f6a2a" }), 0.15);
      const snowMat = twoTone(new THREE.MeshLambertMaterial({ color: "#f4f8ff" }), 0.15);
      const tm = new THREE.Mesh(mergeGeometries(trunks)!, trunkMat);
      const lm = new THREE.Mesh(mergeGeometries(leaves)!, leafMat);
      const sm = new THREE.Mesh(mergeGeometries(snowCaps)!, snowMat);
      tm.castShadow = lm.castShadow = sm.castShadow = true; tm.receiveShadow = lm.receiveShadow = sm.receiveShadow = true;
      R.add(tm, lm, sm);
    }

    // ---- rocks: grey flattened boulders poking out of the snow, raised 0.06 ----
    {
      const parts: THREE.BufferGeometry[] = [];
      let seed = 41;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let i = 0; i < 18; i++) {
        const x = -65 + rnd() * 130, z = -55 + rnd() * 105;
        if (x > 20 && x < 38 && z > 0 && z < 16) continue; // keep the village green clear
        if (x > -45 && x < -15 && z > -23 && z < -17) continue; // keep the runway clear
        const s = new THREE.SphereGeometry(0.3 + rnd() * 0.45, 10, 8);
        s.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.06, z), new THREE.Quaternion(), new THREE.Vector3(1, 0.55, 1)));
        parts.push(s);
      }
      const rockMat = twoTone(new THREE.MeshLambertMaterial({ color: "#8a8f96" }), 0.15);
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
    // ---- THE DC-9: positioned per shot (assembled on the runway in S2, breaking
    // apart in the sky in S3b, the tail alone falling in S4 and wrecked in S5) ----
    const bu = breakU(f);
    const inSky = id === 3 && f >= EXPLOSION; // S3b: the plane in the sky, breaking apart
    const onRunway = id === 2; // S2: the whole plane on the runway
    const tailTumble = id === 1 && f >= 60; // S1b: the tail tumbling in the sky
    const tailFalling = id === 4 && f < CRASHED; // S4a: the tail falling
    const tailWreck = (id === 4 && f >= CRASHED) || id === 5; // S4b + S5: the wreckage in the snow
    this.planeFront.visible = onRunway || inSky;
    this.planeMid.visible = onRunway || inSky;
    this.planeTail.visible = onRunway || inSky || tailTumble || tailFalling || tailWreck;
    this.planeGear.visible = onRunway;
    if (onRunway) {
      // assembled on the runway at the airport, nose +x
      this.planeFront.position.set(AIRPORT[0] + 4.25, 1.15, AIRPORT[2]);
      this.planeMid.position.set(AIRPORT[0] - 1.25, 1.15, AIRPORT[2]);
      this.planeTail.position.set(AIRPORT[0] - 5.5, 1.15, AIRPORT[2]);
      this.planeFront.rotation.set(0, 0, 0); this.planeMid.rotation.set(0, 0, 0); this.planeTail.rotation.set(0, 0, 0);
      this.planeGear.position.set(AIRPORT[0] - 1.25, 1.15, AIRPORT[2]);
    } else if (inSky) {
      // the plane in the sky at (0,30,-10), breaking into three pieces at "explosion"
      this.planeFront.position.set(4.25 + bu * 4, 30 - bu * 6, -10);
      this.planeMid.position.set(-1.25 - bu * 3, 30 - bu * 8, -10);
      this.planeTail.position.set(-5.5 - bu * 1, 30 - bu * 4, -10);
      this.planeFront.rotation.set(0, 0, -bu * 0.3);
      this.planeMid.rotation.set(0, 0, bu * 0.2);
      this.planeTail.rotation.set(0, 0, bu * 0.5);
    } else if (tailTumble) {
      // S1b: the tail tumbling in the winter sky over the snowy forest
      this.planeTail.position.set(0, 14 - (f - 60) * 0.02, -4);
      this.planeTail.rotation.set(0.2, 0, 0.3 + (f - 60) * 0.002);
    } else if (tailFalling) {
      // S4a: the tail falling from 35 m down to the snow
      const u = tailFallU(f);
      this.planeTail.position.set(0, 35 - 33 * u, -2);
      this.planeTail.rotation.set(u * 0.5, 0, 0.3 + u * 1.0);
    } else if (tailWreck) {
      // S4b + S5: the tail wreckage lying tilted in the snow at the crash site
      this.planeTail.position.set(0, 1.0, 0);
      this.planeTail.rotation.set(0.1, 0.4, 0.35);
    }
    // ---- debris scattering when the plane breaks apart (S3b only) ----
    this.debris.forEach((db, i) => {
      db.visible = inSky && bu > 0.001;
      if (!db.visible) return;
      const d = this.debrisDir[i];
      db.position.set(d.x * bu * 6, 30 + d.y * bu * 4 - bu * 10, -10 + d.z * bu * 6);
    });
    // ---- the snow burst at "crashed" (939f) ----
    const sb = snowBurstU(f);
    this.snowBurst.forEach((sp, i) => {
      sp.visible = id === 4 && f >= CRASHED && sb > 0.001;
      if (!sp.visible) return;
      const a = (i / 10) * Math.PI * 2;
      const r = 0.5 + sb * (2.5 + hh(i, 92) * 2.0);
      sp.position.set(Math.cos(a) * r, 0.5 + sb * (1.2 + hh(i, 95) * 1.6), Math.sin(a) * r);
      sp.scale.setScalar(0.4 + sb * 0.9);
    });
    // ---- the food carts: cabin cart in S1a/S3a, crash cart at the wreckage in S4b/S5 ----
    this.cabinCart.visible = (id === 1 && f < 60) || (id === 3 && f < EXPLOSION);
    this.crashCart.visible = tailWreck;
    // ---- the stretcher (S5b only) ----
    this.stretcher.visible = id === 5 && f >= 1204;
    // ---- the GIANT SNOW MATTRESS (S6 cutaway only): the model tail falls onto it
    // and crumples softly ----
    this.mattress.visible = id === 6;
    this.modelTail.visible = id === 6;
    if (id === 6) {
      const mu = modelFallU(f), sq = modelSquashU(f);
      this.modelTail.position.set(MATTRESS_HILL[0], 5.5 - 3.9 * mu, MATTRESS_HILL[2]);
      this.modelTail.rotation.set(0, 0.5, 0.25 + mu * 0.3);
      this.modelTail.scale.set(0.55, 0.55 * (1 - 0.35 * sq), 0.55);
    }
    // ---- the medal stage (S7b only) ----
    this.medalStage.visible = id === 7 && f >= 1977;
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
    void tau; void smooth; void clamp01; void D0; void CRASH; void VILLAGE; void AIRPORT;
    void CABIN; void HOSPITAL; void MATTRESS_HILL; void STAGE; void EXPLOSION; void CRASHED;
    return focus;
  }
}
