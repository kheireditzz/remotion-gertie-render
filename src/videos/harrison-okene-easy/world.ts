// Harrison Okene 2013 — EASY-RENDER version (HarrisonOkeneEasy, 720x1280, 30 fps, 2476 frames).
// The tugboat Jascon-4 on the surface off Nigeria (S2) — she flips in a huge wave
// and sinks 30 m to the sea floor (S3), where she rests upside-down. THE CUTAWAY
// (S3/S6): the officer's cabin, open-fronted — the glowing air pocket at the
// ceiling, Harrison on a panel raft, a small red Coke bottle, a rope line to the
// door. The diver's torch (cone + point light) cuts the pitch dark (S1/S4/S5).
// The diving bell (round capsule, S7) and the decompression chamber (round room,
// warm light, S7b). The golden rescue-boat deck (S8) with the diploma. MANY
// bubbles (Points), MANY fish, MANY waves/foam crests, MANY crew on deck, MANY
// clouds, seaweed + rocks on the sea floor. No DOF, no bloom, MSAA 0,
// shadow map 1024, total mesh ~56.
// Anti-flicker: grass/seaweed/rocks sit 0.05-0.1 m above the ground plane, never
// coplanar; the wave / boat / bubble animations are deterministic functions of f
// (no pop-in). Camera safety (Video 17 lesson): every camera stays >= 2 m from
// every box it approaches; cutaway cameras stay in open water (z >= 4.6).
// Verified by ~/cartoon-shorts-10/harrison-okene/check-clearance.py.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Batch, V, lam } from "./build";
import { ctex } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, D0, SHOTS, SEABED, CABIN, RAFT, BELL, CHAMBER, DECK,
  camAt, V3, smooth, clamp01, ShotDef, boatPose, harrisonAt, diverAt,
  waterLineY, waveU, ON, WATER, FOR, SO, LIGHT, LUCKILY, UNLUCKILY,
  THEDIVERS, BELLW, DECOMP, SWORE } from "./story";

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
/** the sea surface: deep blue with white wave lines + foam flecks */
const seaTex = () => {
  const t = ctex("hoSea", 512, 512, (g) => {
    g.fillStyle = "#167fb2"; g.fillRect(0, 0, 512, 512);
    g.fillStyle = "#1a8fc4"; g.fillRect(0, 0, 512, 256);
    let s = 31; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    g.strokeStyle = "rgba(255,255,255,0.55)"; g.lineWidth = 3;
    for (let i = 0; i < 26; i++) {
      const x = rnd() * 512, y = rnd() * 512, w = 30 + rnd() * 70;
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w / 2, y - 6 - rnd() * 8, x + w, y); g.stroke();
    }
    g.fillStyle = "rgba(255,255,255,0.5)";
    for (let i = 0; i < 260; i++) { g.beginPath(); g.arc(rnd() * 512, rnd() * 512, 1 + rnd() * 2.2, 0, Math.PI * 2); g.fill(); }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(10, 10);
  return t;
};
/** the sea floor: warm sand with speckles */
const sandTex = () => ctex("hoSand", 512, 512, (g) => {
  g.fillStyle = "#8a7a5a"; g.fillRect(0, 0, 512, 512);
  let s = 43; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 1400; i++) {
    g.fillStyle = rnd() < 0.5 ? `rgba(60,48,30,${0.12 + rnd() * 0.25})` : `rgba(200,180,140,${0.1 + rnd() * 0.2})`;
    g.beginPath(); g.arc(rnd() * 512, rnd() * 512, 0.8 + rnd() * 2.4, 0, Math.PI * 2); g.fill();
  }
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
/** deterministic hash in [0, 1) */
const hh = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

type Mats = Record<string, THREE.Material>;

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight; private fill: THREE.DirectionalLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#14486a", 4, 200);
  private sunDisc: THREE.Sprite; private sunHalo: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private clouds: THREE.Mesh[] = [];
  private boat: THREE.Group;
  private waveWall: THREE.Group;
  private airPocket: THREE.Mesh; private cabinWater: THREE.Mesh; private raft: THREE.Mesh;
  private cokeBottle: THREE.Group; private rope: THREE.Mesh; private sponge: THREE.Mesh;
  private bubbles: THREE.Points; private bubbleBase: Float32Array; private bubblePos: Float32Array;
  private fishes: THREE.Mesh[] = [];
  private torchCone: THREE.Mesh; private torchLight: THREE.PointLight; private cabinLight: THREE.PointLight;
  private helmet: THREE.Group; private helmetWin: THREE.Mesh;
  private bell: THREE.Group; private chamber: THREE.Group; private chamberLight: THREE.PointLight;
  private deck: THREE.Group; private diploma: THREE.Mesh;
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
    // the diver's torch: a warm point light that follows the diver (the only
    // light in the pitch dark) + the chamber's warm light + a warm light inside
    // the cabin cutaway so Harrison + the raft read (the ceiling blocks the sun)
    this.torchLight = new THREE.PointLight("#ffd9a0", 0, 20, 1.5);
    this.chamberLight = new THREE.PointLight("#ffb36b", 0, 9, 1.5);
    this.chamberLight.position.set(CHAMBER[0], -28.2, CHAMBER[2]);
    this.cabinLight = new THREE.PointLight("#ffd9a0", 0, 7, 1.5);
    this.cabinLight.position.set(8, -28.3, 1.5);
    R.add(this.torchLight, this.chamberLight, this.cabinLight);
    // ---- 6 big puff clouds, low + close so they read in the narrow 9:16
    // surface frames (billboarded toward the camera) ----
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
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.35, d = 180 + (i % 3) * 60;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: cloudTex, transparent: true, opacity: 0.95, depthWrite: false, fog: false }));
      const w = 90 + (i % 4) * 15;
      m.position.set(Math.cos(a) * d, 45 + (i % 3) * 12, Math.sin(a) * d); m.scale.set(w, w / 2, 1);
      m.layers.set(NOINK);
      this.clouds.push(m); R.add(m);
    }

    // ---- the sea surface (y=0) ----
    {
      const b = new Batch();
      M.sea = lam("hoSea", () => ({ map: seaTex() }));
      b.add(quadUp(-110, 110, -110, 110, 10, 10), M.sea);
      b.build(R);
      // (no foam discs: the painted wave lines + flecks in the sea texture are
      // enough — the white ellipses read as lily pads on the water)
    }

    // ---- THE BIG WAVE (S2b only): a tall blue wall with a white crest that grows
    // behind the tugboat at "wave" and breaks as she flips ----
    {
      this.waveWall = new THREE.Group();
      const waveMat = twoTone(new THREE.MeshLambertMaterial({ color: "#2a7ab0" }), 0.15);
      const crestMat = twoTone(new THREE.MeshLambertMaterial({ color: "#e8f4f8" }), 0.15);
      const wall = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), waveMat);
      wall.scale.set(9, 3.2, 3); wall.position.set(0, 0.5, -9);
      const crest = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), crestMat);
      crest.scale.set(9, 0.8, 3.2); crest.position.set(0, 3.4, -9);
      this.waveWall.add(wall, crest);
      this.waveWall.visible = false;
      R.add(this.waveWall);
    }

    // ---- THE TUGBOAT JASCON-4 (built once, posed per frame by boatPose):
    // navy hull + red waterline + white superstructure + orange funnel + mast.
    // Local origin = boat centre; hull y -1.2..1.0, deck y=1.0, superstructure to 3.2. ----
    {
      this.boat = new THREE.Group();
      const b = new Batch();
      const navy = lam("hoNavy", () => ({ color: "#1e3a5a" }));
      const red = lam("hoRed", () => ({ color: "#c23b2e" }));
      const grey = lam("hoGrey", () => ({ color: "#6a6e74" }));
      const white = lam("hoWhite", () => ({ color: "#f4f1ea" }));
      const darkBlue = lam("hoDarkBlue", () => ({ color: "#1a2a44" }));
      const orange = lam("hoOrange", () => ({ color: "#e8722c" }));
      const black = lam("hoBlack", () => ({ color: "#1a1d22" }));
      b.add(boxAt(14, 2.2, 4.5, 0, -0.1, 0), navy); // hull
      b.add(boxAt(2.4, 2.2, 4.3, 7.1, -0.1, 0, 0, 0, -0.45), navy); // raked bow
      b.add(boxAt(14.1, 0.3, 4.55, 0, -0.9, 0), red); // red waterline stripe
      b.add(boxAt(13.5, 0.15, 4.2, 0, 1.05, 0), grey); // deck
      b.add(boxAt(4.5, 2.2, 3.6, -1, 2.1, 0), white); // superstructure
      // three windows on the front face (a full dark band read as a black belt)
      b.add(boxAt(0.8, 0.5, 0.1, -2.2, 2.6, 1.82), darkBlue);
      b.add(boxAt(0.8, 0.5, 0.1, -1, 2.6, 1.82), darkBlue);
      b.add(boxAt(0.8, 0.5, 0.1, 0.2, 2.6, 1.82), darkBlue);
      b.add(boxAt(1.2, 1.4, 2.2, -1, 3.6, 0), white); // bridge top
      const funnel = new THREE.CylinderGeometry(0.5, 0.55, 1.6, 14);
      funnel.applyMatrix4(new THREE.Matrix4().makeTranslation(3.5, 3.8, 0));
      b.add(funnel, orange);
      const funnelTop = new THREE.CylinderGeometry(0.52, 0.52, 0.3, 14);
      funnelTop.applyMatrix4(new THREE.Matrix4().makeTranslation(3.5, 4.6, 0));
      b.add(funnelTop, black);
      const mast = new THREE.CylinderGeometry(0.08, 0.1, 3, 8);
      mast.applyMatrix4(new THREE.Matrix4().makeTranslation(-5.5, 2.5, 0));
      b.add(mast, black);
      b.add(boxAt(0.08, 0.08, 1.6, -5.5, 3.8, 0), black); // mast crossbar
      b.add(boxAt(2, 0.6, 1, 2, 1.5, -1.5), orange); // orange lifeboat on deck
      b.add(boxAt(0.5, 0.5, 0.5, -6.5, 1.4, 1.5), white); // deck crate
      b.build(this.boat);
      R.add(this.boat);
    }

    // ---- the oil tanker (background, S2) ----
    {
      const b = new Batch();
      const dark = lam("hoTankerDark", () => ({ color: "#2a2a30" }));
      const tRed = lam("hoTankerRed", () => ({ color: "#8a2a22" }));
      const tWhite = lam("hoTankerWhite", () => ({ color: "#e8e4da" }));
      b.add(boxAt(30, 4, 8, 22, 0, -20, 0, 0.25, 0), dark); // hull
      b.add(boxAt(30.1, 0.8, 8.1, 22, -1.6, -20, 0, 0.25, 0), tRed); // red bottom
      b.add(boxAt(6, 5, 6, 12, 4.5, -17.5, 0, 0.25, 0), tWhite); // accommodation block
      b.add(boxAt(2, 3, 2, 9, 8, -16.5, 0, 0.25, 0), tRed); // funnel
      b.build(R);
    }

    // ---- the Chevron platform (background, S2) ----
    {
      const b = new Batch();
      const steel = lam("hoSteel", () => ({ color: "#8a7a5a" }));
      const platWhite = lam("hoPlatWhite", () => ({ color: "#d8d4c8" }));
      const platOrange = lam("hoPlatOrange", () => ({ color: "#d8722c" }));
      for (const [lx, lz] of [[-26, -31], [-14, -31], [-26, -19], [-14, -19]] as [number, number][]) {
        const leg = new THREE.CylinderGeometry(0.7, 0.7, 11, 10);
        leg.applyMatrix4(new THREE.Matrix4().makeTranslation(lx, 3, lz));
        b.add(leg, steel);
      }
      b.add(boxAt(16, 1.5, 16, -20, 8.75, -25), platWhite); // deck
      b.add(boxAt(3, 16, 3, -22, 17, -27), platOrange); // derrick tower
      b.add(boxAt(10, 0.6, 0.6, -16, 15, -23, 0, 0, 0.5), platOrange); // crane arm
      b.add(boxAt(4, 2.5, 5, -16, 10.75, -21), platWhite); // deck house
      b.build(R);
    }

    // ---- the sea floor (y=-30): sand + rocks + seaweed ----
    {
      const b = new Batch();
      M.sand = lam("hoSand", () => ({ map: sandTex() }));
      b.add(quadUp(-110, 110, -110, 110, 12, 12, SEABED), M.sand);
      b.build(R);
      const rockParts: THREE.BufferGeometry[] = [];
      const rockSpots: [number, number, number][] = [
        [-8, -8, 0.9], [12, -6, 0.7], [-14, 4, 1.1], [16, 2, 0.8], [-4, 12, 0.6], [20, -10, 1.0],
        [-18, -12, 0.8], [6, -14, 0.7], [-12, 14, 0.9], [14, 12, 0.6],
      ];
      for (const [x, z, r] of rockSpots) {
        const s = new THREE.SphereGeometry(r, 12, 8);
        s.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, SEABED + 0.06, z), new THREE.Quaternion(), new THREE.Vector3(1, 0.55, 1)));
        rockParts.push(s);
      }
      const rockMat = twoTone(new THREE.MeshLambertMaterial({ color: "#7a7468" }), 0.15);
      const rocks = new THREE.Mesh(mergeGeometries(rockParts)!, rockMat);
      rocks.castShadow = rocks.receiveShadow = true;
      R.add(rocks);
      // seaweed: MANY thin blades standing from the sand, varied height + green,
      // dense tufts — NEVER cones (same rule as grass, skill 1 Des 2026)
      const pos: number[] = [], col: number[] = [];
      let seed = 11;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const greens = ["#2a7a4a", "#3a9a5a", "#1f6a3e", "#4aaa68"].map((c) => new THREE.Color(c));
      const blade = (x: number, z: number) => {
        const h = 0.8 + rnd() * 1.2, w = 0.05 + rnd() * 0.04;
        const a = rnd() * Math.PI * 2, lean = 0.15 + rnd() * 0.3;
        const lx = Math.cos(a) * lean, lz = Math.sin(a) * lean;
        const px = -Math.sin(a), pz = Math.cos(a);
        const c = greens[Math.floor(rnd() * greens.length)];
        const base = new THREE.Color(c).multiplyScalar(0.7), tip = new THREE.Color(c).multiplyScalar(1.2);
        const v = (vx: number, vy: number, vz: number, cc: THREE.Color) => { pos.push(vx, vy, vz); col.push(cc.r, cc.g, cc.b); };
        v(x - px * w / 2, SEABED + 0.06, z - pz * w / 2, base);
        v(x + px * w / 2, SEABED + 0.06, z + pz * w / 2, base);
        v(x + lx, SEABED + 0.06 + h, z + lz, tip);
      };
      for (let i = 0; i < 130; i++) {
        const x = -22 + rnd() * 44, z = -16 + rnd() * 34;
        if (Math.hypot(x - 8, z - 1.5) < 5.5) continue; // keep the cabin mouth clear
        if (Math.hypot(x + 14, z - 0) < 6) continue; // keep the chamber mouth clear (no weed poking through the S7b shot — incl. the foreground between camera and chamber)
        if (Math.hypot(x + 8, z - 6) < 3.5) continue; // keep the diving bell clear
        const n = 5 + Math.floor(rnd() * 5);
        for (let k = 0; k < n; k++) blade(x + (rnd() - 0.5) * 0.7, z + (rnd() - 0.5) * 0.7);
      }
      const gg = new THREE.BufferGeometry();
      gg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      gg.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
      gg.computeVertexNormals();
      const weedMat = twoTone(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), 0.15);
      const weed = new THREE.Mesh(gg, weedMat);
      weed.receiveShadow = true;
      R.add(weed);
    }

    // ---- THE OFFICER'S CABIN CUTAWAY (x 6..10, z 0..3, y -30..-27.4, open front):
    // warm walls, wood floor, bunk + table + shelf, a lamp, a life ring on the wall.
    // The air pocket glows at the ceiling; the water plane + raft float on the
    // rising water line; the Coke bottle + rope are separate meshes (hidden after S6). ----
    {
      const b = new Batch();
      const wall = lam("hoCabinWall", () => ({ color: "#d8c8a8" }));
      const wood = lam("hoCabinWood", () => ({ color: "#8a6a4e" }));
      const dark = lam("hoCabinDark", () => ({ color: "#3a3230" }));
      const canOrange = lam("hoCanOrange", () => ({ color: "#e8722c" }));
      const canSilver = lam("hoCanSilver", () => ({ color: "#c8c8c8" }));
      b.add(boxAt(4, 0.15, 3, 8, -29.95, 1.5), wood); // floor
      b.add(boxAt(4, 2.6, 0.15, 8, -28.7, 0.07), wall); // back wall
      b.add(boxAt(0.15, 2.6, 3, 6.07, -28.7, 1.5), wall); // left wall
      b.add(boxAt(0.15, 2.6, 3, 9.93, -28.7, 1.5), wall); // right wall
      b.add(boxAt(4, 0.15, 3, 8, -27.45, 1.5), wood); // ceiling
      b.add(boxAt(1.8, 0.35, 0.9, 6.9, -29.6, 0.6), wood); // bunk
      b.add(boxAt(1.8, 0.12, 0.9, 6.9, -29.35, 0.6), wall); // bunk mattress
      b.add(boxAt(0.9, 0.7, 0.6, 9.3, -29.6, 0.6), wood); // small table
      b.add(boxAt(1.6, 0.06, 0.4, 8, -28.3, 0.25), wood); // shelf
      b.add(boxAt(0.24, 0.24, 0.24, 7.4, -28.15, 0.25), canOrange); // shelf can (orange)
      b.add(boxAt(0.24, 0.24, 0.24, 8.6, -28.15, 0.25), canSilver); // shelf can (silver)
      b.add(boxAt(0.12, 2.4, 0.12, 9.9, -28.8, 2.9), dark); // door frame post
      b.add(boxAt(0.12, 0.12, 1.2, 9.9, -27.7, 2.4), dark); // door frame lintel
      b.build(R);
      // the lamp (warm, unlit material so it stays bright in the dark)
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8),
        new THREE.MeshBasicMaterial({ color: "#ffd98a" }));
      lamp.position.set(8, -27.7, 0.4);
      R.add(lamp);
      // the life ring on the back wall
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.09, 10, 20),
        twoTone(new THREE.MeshLambertMaterial({ color: "#e8722c" }), 0.15));
      ring.position.set(8, -28.4, 0.18);
      R.add(ring);
      // THE AIR POCKET: a glowing pale-blue layer hugging the cabin ceiling,
      // BEHIND Harrison (z=0.7, flattened in z) — the first version sat at z=1.5
      // and washed his whole face white. Harrison sits in front of it now, so
      // his face stays crisp and the glow reads around/above him.
      this.airPocket = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14),
        new THREE.MeshBasicMaterial({ color: "#bfe8ff", transparent: true, opacity: 0.3, depthWrite: false }));
      this.airPocket.position.set(8, -27.7, 0.7);
      this.airPocket.scale.set(1.9, 0.35, 0.8);
      R.add(this.airPocket);
      // the water inside the cabin (thin blue plane at the water line)
      this.cabinWater = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.06, 2.8),
        new THREE.MeshLambertMaterial({ color: "#1a6a94", transparent: true, opacity: 0.75 }));
      this.cabinWater.position.set(8, -28.9, 1.5);
      R.add(this.cabinWater);
      // the raft: a flat wood panel Harrison sits on
      this.raft = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.08, 1.0),
        twoTone(new THREE.MeshLambertMaterial({ color: "#a8724a" }), 0.15));
      this.raft.position.set(RAFT[0], RAFT[1] - 0.05, RAFT[2]);
      this.raft.castShadow = true;
      R.add(this.raft);
      // the Coke bottle (small red cylinder + dark cap) on the raft
      this.cokeBottle = new THREE.Group();
      const bottle = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.28, 12),
        twoTone(new THREE.MeshLambertMaterial({ color: "#c02020" }), 0.15));
      bottle.position.y = 0.14;
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.07, 8),
        twoTone(new THREE.MeshLambertMaterial({ color: "#f4f1ea" }), 0.15));
      cap.position.y = 0.31;
      this.cokeBottle.add(bottle, cap);
      this.cokeBottle.position.set(8.5, RAFT[1], 1.9);
      R.add(this.cokeBottle);
      // the rope: a thin DARK line from the raft to the cabin door, run low
      this.rope = new THREE.Mesh(beamBetween(V(8.2, -28.85, 1.8), V(9.9, -29.1, 2.7), 0.012),
        twoTone(new THREE.MeshLambertMaterial({ color: "#5a4a3a" }), 0.15));
      R.add(this.rope);
      // the sponge (S6 only): a small yellow BLOCK with pores (not a ball — the
      // sphere read as a yellow balloon) that soaks the CO2 like a sponge
      // soaking smoke — small bubbles drift into it and vanish
      const spongeTex = ctex("hoSponge", 128, 128, (g) => {
        g.fillStyle = "#e8c832"; g.fillRect(0, 0, 128, 128);
        g.fillStyle = "#b89a1e";
        let s = 23; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
        for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(rnd() * 128, rnd() * 128, 2 + rnd() * 4, 0, Math.PI * 2); g.fill(); }
      });
      this.sponge = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.32, 0.4),
        twoTone(new THREE.MeshLambertMaterial({ map: spongeTex }), 0.15));
      this.sponge.position.set(7.2, -28.75, 0.9);
      R.add(this.sponge);
    }

    // ---- bubbles: MANY small round bubbles rising through the water (one Points
    // cloud, deterministic motion — no pop-in, no flicker) ----
    {
      const N = 90;
      this.bubbleBase = new Float32Array(N * 3);
      this.bubblePos = new Float32Array(N * 3);
      for (let i = 0; i < N; i++) {
        this.bubbleBase[i * 3] = -6 + hh(i, 1) * 22;
        this.bubbleBase[i * 3 + 1] = -29 + hh(i, 2) * 24;
        this.bubbleBase[i * 3 + 2] = -6 + hh(i, 3) * 18;
      }
      const bg = new THREE.BufferGeometry();
      bg.setAttribute("position", new THREE.BufferAttribute(this.bubblePos, 3));
      const mat = new THREE.PointsMaterial({ color: "#cfe8ff", size: 0.32, sizeAttenuation: true,
        map: discTex(), transparent: true, opacity: 0.75, depthWrite: false });
      this.bubbles = new THREE.Points(bg, mat);
      this.bubbles.frustumCulled = false;
      this.bubbles.layers.set(NOINK);
      R.add(this.bubbles);
    }

    // ---- fish: 4 small round fish swimming in circles near the wreck ----
    {
      const fishCols = ["#e8722c", "#3a7ab0", "#e8a832", "#4a9a68"];
      for (let i = 0; i < 4; i++) {
        const body = new THREE.SphereGeometry(0.5, 12, 8);
        body.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(0, 0, 0), new THREE.Quaternion(), new THREE.Vector3(1, 0.36, 0.24)));
        const tail = new THREE.ConeGeometry(0.18, 0.4, 8);
        tail.rotateZ(Math.PI / 2);
        tail.applyMatrix4(new THREE.Matrix4().makeTranslation(-0.62, 0, 0));
        const geo = mergeGeometries([body, tail])!;
        const fish = new THREE.Mesh(geo, twoTone(new THREE.MeshLambertMaterial({ color: fishCols[i] }), 0.15));
        fish.castShadow = false;
        this.fishes.push(fish);
        R.add(fish);
      }
    }

    // ---- the diver's torch: a warm cone of light + the point light ----
    {
      const coneGeo = new THREE.ConeGeometry(0.4, 2.5, 16, 1, true);
      this.torchCone = new THREE.Mesh(coneGeo, new THREE.MeshBasicMaterial({ color: "#ffe8a8",
        transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
      this.torchCone.layers.set(NOINK);
      R.add(this.torchCone);
    }

    // ---- the diving helmet: a brass sphere + a dark window disc (billboarded)
    // at Harrison's head whenever he wears it (S7a + S8) ----
    {
      this.helmet = new THREE.Group();
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.34, 16, 12),
        twoTone(new THREE.MeshLambertMaterial({ color: "#c8a03a" }), 0.15));
      this.helmet.add(dome);
      this.helmetWin = new THREE.Mesh(new THREE.CircleGeometry(0.16, 16),
        new THREE.MeshBasicMaterial({ color: "#1a2a33" }));
      this.helmetWin.position.z = 0.3;
      this.helmet.add(this.helmetWin);
      R.add(this.helmet);
    }

    // ---- the diving bell (S7): a round orange capsule with a window ----
    {
      this.bell = new THREE.Group();
      const bellMat = twoTone(new THREE.MeshLambertMaterial({ color: "#c8722c" }), 0.15);
      const dark = twoTone(new THREE.MeshLambertMaterial({ color: "#2a2a30" }), 0.15);
      const sphere = new THREE.Mesh(new THREE.SphereGeometry(1.6, 20, 14), bellMat);
      sphere.scale.set(1, 1.15, 1);
      const win = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.09, 10, 20), dark);
      win.position.set(0, 0.2, 1.55);
      const win2 = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.09, 10, 20), dark);
      win2.position.set(1.55, 0.2, 0); win2.rotation.y = Math.PI / 2; // window on the +x face (faces the tracking camera + Harrison's approach)
      const top = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.4, 0.5, 10), dark);
      top.position.set(0, 1.95, 0);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.4, 0.3, 16), dark);
      base.position.set(0, -1.8, 0);
      this.bell.add(sphere, win, win2, top, base);
      this.bell.position.set(BELL[0], BELL[1], BELL[2]);
      this.bell.visible = false;
      R.add(this.bell);
    }

    // ---- the decompression chamber (S7b): a round room, open front, warm light ----
    {
      this.chamber = new THREE.Group();
      const wallMat = twoTone(new THREE.MeshLambertMaterial({ color: "#c8b898", side: THREE.DoubleSide }), 0.15);
      const room = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 3, 24, 1, true, 0.6, Math.PI * 2 - 1.2), wallMat);
      room.position.y = 1.5;
      const floor = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 0.15, 24), twoTone(new THREE.MeshLambertMaterial({ color: "#8a6a4e" }), 0.15));
      floor.position.y = 0.07;
      const bunk = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.4, 0.9), twoTone(new THREE.MeshLambertMaterial({ color: "#f4f1ea" }), 0.15));
      bunk.position.set(-0.6, 0.5, -1.2);
      const gauges = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.8, 0.15), twoTone(new THREE.MeshLambertMaterial({ color: "#3a3a44" }), 0.15));
      gauges.position.set(1.2, 2, -1.9);
      this.chamber.add(room, floor, bunk, gauges);
      this.chamber.position.set(CHAMBER[0], SEABED, CHAMBER[2]);
      this.chamber.visible = false;
      R.add(this.chamber);
    }

    // ---- the S8 golden deck: a rescue-boat deck with railing, flag + crate ----
    {
      this.deck = new THREE.Group();
      const b = new Batch();
      const wood = lam("hoDeckWood", () => ({ color: "#a8724a" }));
      const white = lam("hoDeckWhite", () => ({ color: "#f4f1ea" }));
      const red = lam("hoDeckRed", () => ({ color: "#c23b2e" }));
      b.add(boxAt(10, 0.5, 6, 0, 0.25, 14), wood); // deck
      b.add(boxAt(9, 1.2, 5, 0, -0.6, 14), white); // hull below
      b.add(boxAt(10, 0.08, 0.08, 0, 1.2, 11.1), white); // railing top
      for (let x = -4.5; x <= 4.5; x += 1.5) b.add(boxAt(0.08, 0.8, 0.08, x, 0.8, 11.1), white); // railing posts
      const pole = new THREE.CylinderGeometry(0.06, 0.06, 2.4, 8);
      pole.applyMatrix4(new THREE.Matrix4().makeTranslation(-4.5, 1.7, 11.3));
      b.add(pole, white);
      b.add(boxAt(0.7, 0.45, 0.02, -4.1, 2.5, 11.3), red); // flag
      b.add(boxAt(0.9, 0.9, 0.9, -3.5, 0.95, 16.5), wood); // crate
      const ring = new THREE.TorusGeometry(0.35, 0.09, 10, 20);
      ring.applyMatrix4(new THREE.Matrix4().makeTranslation(4.2, 1.1, 11.2));
      b.add(ring, red); // life ring on the railing
      b.build(this.deck);
      this.deck.visible = false;
      R.add(this.deck);
    }

    // ---- the diploma (S8): a thin white sheet Nico holds out ----
    this.diploma = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.02, 0.75),
      twoTone(new THREE.MeshLambertMaterial({ color: "#f8f4e8" }), 0.15));
    this.diploma.position.set(0.9, 1.8, 14.3);
    this.diploma.rotation.set(0.2, 0.4, 0.25);
    this.diploma.visible = false;
    R.add(this.diploma);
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
      // clouds live in the SKY — never visible from underwater (the first hook
      // still showed a cloud floating in the dark water)
      m2.visible = cam.position.y > -1;
    }
    // ---- THE TUGBOAT: upright on the surface, flips + sinks, rests upside-down ----
    const bp = boatPose(f);
    this.boat.position.set(bp.x, bp.y, 0);
    this.boat.rotation.set(bp.roll, 0, 0);
    // ---- THE BIG WAVE (S2b only): grows at "wave", breaks at "flipped" ----
    const showWave = id === 2 && f >= 520;
    this.waveWall.visible = showWave;
    if (showWave) {
      const u = waveU(f);
      this.waveWall.scale.set(1, 0.15 + 1.5 * u, 1);
      this.waveWall.position.y = -0.4 * (1 - u);
    }
    // ---- THE AIR POCKET + cabin water + raft: the water line rises slowly ----
    const wl = waterLineY(f);
    this.airPocket.visible = id <= 6;
    this.cabinWater.visible = id <= 6;
    this.cabinWater.position.y = wl;
    this.raft.visible = id <= 6;
    // the raft floats on the water — except in S6, where Harrison sits low
    // (chest-deep, head below the ceiling slab): the raft sinks with him, just
    // under the surface, so it never slices across his torso
    this.raft.position.y = id === 6 ? harrisonAt(f).y + 0.05 : wl + 0.05;
    // the warm light inside the cabin (S3-S6 only)
    this.cabinLight.intensity = id <= 6 ? 14 : 0;
    // the Coke bottle (small red cylinder + dark cap) on the raft — S3-S4 only
    // (drunk/finished off-screen in the time jump); the rope stays tied S3-S6
    const showBottle = id === 3 || id === 4;
    this.cokeBottle.visible = showBottle;
    this.cokeBottle.position.y = wl + 0.1;
    this.rope.visible = id === 3 || id === 4 || id === 5 || id === 6;
    // the sponge (S6 only): the CO2-soaking visual
    this.sponge.visible = id === 6;
    // ---- bubbles rise, deterministically (no pop-in) ----
    {
      const N = this.bubbleBase.length / 3;
      for (let i = 0; i < N; i++) {
        const speed = 0.5 + hh(i, 7) * 0.7;
        const rise = ((this.bubbleBase[i * 3 + 1] + 29 + f * 0.03 * speed) % 24);
        this.bubblePos[i * 3] = this.bubbleBase[i * 3] + 0.3 * Math.sin(f * 0.05 + i);
        this.bubblePos[i * 3 + 1] = -29 + rise;
        this.bubblePos[i * 3 + 2] = this.bubbleBase[i * 3 + 2];
      }
      (this.bubbles.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
      this.bubbles.visible = id !== 2 && id !== 8; // no bubbles on the surface
    }
    // ---- fish swim in circles near the wreck ----
    this.fishes.forEach((fish, i) => {
      fish.visible = id !== 2 && id !== 8;
      if (!fish.visible) return;
      const r = 6 + i * 1.5, a = i * 1.7 + f * 0.006 * (i % 2 ? 1 : -1);
      const x = 1 + Math.cos(a) * r, z = 2 + Math.sin(a) * r;
      fish.position.set(x, -25 + Math.sin(f * 0.02 + i * 2) * 1.5, z);
      fish.rotation.set(0, Math.atan2(-Math.sin(a) * (i % 2 ? 1 : -1), Math.cos(a) * (i % 2 ? 1 : -1)) + (i % 2 ? 0 : Math.PI), 0);
    });
    // ---- the diver's torch: cone + point light follow the diver ----
    // S1 is a flash-forward to the touch: the diver IS there in the hook, even
    // though story-chronologically he only swims in at "light" (same override
    // as cast.ts diverCard).
    const dvRaw = diverAt(f);
    const dv = f < 299 ? { x: 1.2, y: -27.5, z: 4.8, moving: false, visible: true } : dvRaw;
    const h = harrisonAt(f);
    const torchOn = dv.visible && (s.light === "dark" || s.light === "under");
    this.torchCone.visible = torchOn;
    this.torchLight.intensity = torchOn ? (s.light === "dark" ? 60 : 30) : 0;
    if (dv.visible) {
      const hand = new THREE.Vector3(dv.x, dv.y + 1.2, dv.z + 0.4);
      this.torchLight.position.copy(hand);
      if (torchOn) {
        const target = new THREE.Vector3(h.x, h.y + 1.2, h.z);
        const dir = new THREE.Vector3().subVectors(target, hand).normalize();
        // short cone (2.5 m): centre 1.25 m from the hand, apex at the hand,
        // widening toward Harrison — the 4 m version engulfed the diver
        this.torchCone.position.copy(hand).addScaledVector(dir, 1.25);
        this.torchCone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().negate());
      }
    }
    // ---- the diving helmet at Harrison's head (S7a + S8) ----
    this.helmet.visible = h.helmet;
    if (h.helmet) {
      const headY = h.y + (h.mode === "sit" ? 1.25 : 1.85);
      this.helmet.position.set(h.x, headY, h.z);
      this.helmet.quaternion.copy(cam.quaternion);
    }
    // ---- the diving bell (S7), the chamber (S7b), the golden deck + diploma (S8) ----
    this.bell.visible = id === 7;
    this.chamber.visible = id === 7 && f >= DECOMP;
    this.chamberLight.intensity = id === 7 && f >= DECOMP ? 25 : 0;
    this.deck.visible = id === 8;
    this.diploma.visible = id === 8;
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
    void tau; void smooth; void clamp01; void D0; void ON; void WATER; void FOR; void SO; void LIGHT; void LUCKILY; void UNLUCKILY; void THEDIVERS; void BELLW; void DECOMP; void SWORE;
    return focus;
  }
}
