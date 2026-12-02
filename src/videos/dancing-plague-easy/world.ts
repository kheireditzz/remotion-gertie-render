// Dancing Plague 1518 — EASY-RENDER version (DancingPlagueEasy, 720x1280, 30 fps, 2304 frames).
// The Strasbourg market square (cobbled ground, stone fountain, half-timbered houses
// ringing the square, the parish church with tower + spire + clock), the wooden stage
// (S5-S6 only: built by the council, with the musicians' drum + fiddle + horn), and the
// mountaintop chapel on a grassy mound (S7b). THE CUTAWAY (S6 only): the stage with the
// musicians playing. Round-canopy trees at the square corners, green grass tufts at the
// square edges (thin blades, never cones), a few boulders, hills on the horizon, a wide
// blue sky + many puff clouds. No DOF, no bloom, MSAA 0, shadow map 1024.
// Anti-flicker: grass / rocks / paths sit 0.05-0.1 m above the ground plane, never
// coplanar; the stage appears at the S5 cut (never pops inside a shot); the falls run
// over 20 f in cast.ts (no pop-in anywhere).
// Camera safety (Video 17 lesson): every tree trunk stands >= 5 m from every camera
// path. Verified by ~/cartoon-shorts-10/dancing-plague/check-clearance.py.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Batch, V, lam, house, quad, boxGeo } from "./build";
import { ctex } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, D0, SHOTS, STAGE, CHURCH, CHAPEL, FOUNTAIN,
  camAt, V3, smooth, clamp01, ShotDef } from "./story";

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

/** one cartoon tree: tapered trunk + 3-4 ROUND green canopy lobes, merged into the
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
  private stageGroup: THREE.Group;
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

    // ---- cobbled square texture: grey cobblestones with varied tones + speckles ----
    const cobbleTex = (() => {
      const cv = document.createElement("canvas"); cv.width = 512; cv.height = 512;
      const g = cv.getContext("2d")!;
      g.fillStyle = "#8a8378"; g.fillRect(0, 0, 512, 512);
      let s = 23; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
      for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { // rounded cobble stones
        const tone = 110 + rnd() * 60;
        g.fillStyle = `rgb(${tone | 0},${(tone * 0.96) | 0},${(tone * 0.88) | 0})`;
        g.beginPath(); g.ellipse(x * 64 + 32, y * 64 + 32, 28, 26, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = "rgba(255,255,255,0.10)";
        g.beginPath(); g.ellipse(x * 64 + 26, y * 64 + 24, 12, 8, 0, 0, Math.PI * 2); g.fill();
      }
      for (let i = 0; i < 500; i++) { // speckles
        g.fillStyle = rnd() < 0.5 ? `rgba(60,55,45,${0.15 + rnd() * 0.25})` : `rgba(220,210,195,${0.15 + rnd() * 0.25})`;
        g.beginPath(); g.arc(rnd() * 512, rnd() * 512, 0.8 + rnd() * 1.8, 0, Math.PI * 2); g.fill();
      }
      const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
    })();

    // ---- static world: cobbled square, dirt paths, grass beyond the square ----
    const b = new Batch();
    M.cobble = lam("dpCobble", () => ({ map: cobbleTex }));
    M.grass = lam("dpGrass", () => ({ color: "#6aa24e" }));
    M.dirt = lam("dpDirt", () => ({ color: "#9a7a55" }));
    M.wood = lam("dpWood", () => ({ color: "#8a6a4e" }));
    M.woodDark = lam("dpWoodDark", () => ({ color: "#6e4b33" }));
    M.woodLight = lam("dpWoodLight", () => ({ color: "#c8a06a" }));
    M.stone = lam("dpStone", () => ({ color: "#b7b4ad" }));
    M.stoneDark = lam("dpStoneDark", () => ({ color: "#8a8578" }));
    M.plaster = lam("dpPlaster", () => ({ color: "#e9e0cc" }));
    M.roofSlate = lam("dpRoofSlate", () => ({ color: "#5a5f6e" }));
    M.hill = lam("dpHill", () => ({ color: "#78b257" }));
    M.hillB = lam("dpHillB", () => ({ color: "#6aa24e" }));
    b.add(quadUp(-90, 90, -90, 110, 40, 60), M.grass); // grass ground y=0 (beyond the square)
    b.add(quadUp(-14, 14, -14, 14, 7, 7, 0.05), M.cobble); // the cobbled market square, raised 0.05
    b.add(quadUp(-14, -11, -14, 6, 1, 5, 0.06), M.dirt); // dirt path: square -> church door, raised 0.06
    b.add(quadUp(14, 42, -58, -50, 7, 2, 0.06), M.dirt); // dirt path: square -> chapel hill, raised 0.06
    // ---- green hills on the horizon (flattened spheres) ----
    const hillSpots: [number, number, number, number, number][] = [
      [-70, -70, 40, 7, 18], [70, -75, 45, 9, 20], [0, -95, 60, 10, 22], [-90, 10, 35, 6, 16], [90, 0, 38, 7, 18],
    ];
    for (const [hx, hz, sx, sy, sz] of hillSpots) {
      const m = new THREE.SphereGeometry(1, 20, 12);
      m.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(hx, -0.5, hz), new THREE.Quaternion(), new THREE.Vector3(sx, sy, sz)));
      b.add(m, M.hill);
    }
    // ---- the chapel mound (S7b): a grassy hill the chapel stands on ----
    {
      const mound = new THREE.SphereGeometry(1, 24, 14);
      mound.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(CHAPEL[0], -1.5, CHAPEL[2]), new THREE.Quaternion(), new THREE.Vector3(13, 5, 13)));
      b.add(mound, M.hillB);
    }
    b.build(R);

    // ---- the parish church: nave + tower + spire + clock (painted canvas faces) ----
    {
      const cb = new Batch();
      const naveTex = ctex("dpNave", 512, 512, (g) => {
        g.fillStyle = "#e9e0cc"; g.fillRect(0, 0, 512, 512);
        g.fillStyle = "rgba(0,0,0,.06)"; for (let y = 0; y < 512; y += 32) g.fillRect(0, y, 512, 2);
        for (const cx of [128, 384]) {
          g.fillStyle = "#33406b"; g.strokeStyle = "rgba(40,30,40,.85)"; g.lineWidth = 6;
          g.beginPath(); g.moveTo(cx - 40, 430); g.lineTo(cx - 40, 190); g.arc(cx, 190, 40, Math.PI, 0); g.lineTo(cx + 40, 430); g.closePath(); g.fill(); g.stroke();
          g.fillStyle = "rgba(160,200,255,.35)"; g.fillRect(cx - 30, 200, 16, 220);
          g.strokeStyle = "#d9c9a0"; g.lineWidth = 4; g.beginPath(); g.moveTo(cx, 160); g.lineTo(cx, 430); g.moveTo(cx - 40, 300); g.lineTo(cx + 40, 300); g.stroke();
        }
      });
      const clockTex = ctex("dpClock", 256, 256, (g) => {
        g.fillStyle = "#f7f1e1"; g.strokeStyle = "#221f2e"; g.lineWidth = 12;
        g.beginPath(); g.arc(128, 128, 112, 0, 7); g.fill(); g.stroke();
        g.lineCap = "round";
        for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; g.lineWidth = 8; g.beginPath(); g.moveTo(128 + 80 * Math.cos(a), 128 + 80 * Math.sin(a)); g.lineTo(128 + 96 * Math.cos(a), 128 + 96 * Math.sin(a)); g.stroke(); }
        g.lineWidth = 12; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 62); g.stroke();
        g.lineWidth = 9; g.beginPath(); g.moveTo(128, 128); g.lineTo(178, 150); g.stroke();
      });
      const nave = lam("dpNave", () => ({ map: naveTex }));
      const tower = lam("dpTower", () => ({ color: "#d8cbb0" }));
      // nave: x -21..-15, z -24..-12, 9 m high, gable roof along z
      cb.add(boxGeo(V(-21, D0, -24), V(-15, D0 + 9, -12), 6), nave);
      cb.add(quad(V(-21.4, D0 + 8.8, -24), V(-21.4, D0 + 8.8, -12), V(-18, D0 + 13, -12), V(-18, D0 + 13, -24), 6, 2), M.roofSlate);
      cb.add(quad(V(-14.6, D0 + 8.8, -12), V(-14.6, D0 + 8.8, -24), V(-18, D0 + 13, -24), V(-18, D0 + 13, -12), 6, 2), M.roofSlate);
      cb.add(boxGeo(V(-19.5, D0, -12.4), V(-16.5, D0 + 4.5, -11.6), 2), nave); // porch + door
      // tower: x -18..-14, z -13..-9, 19 m high, spire on top
      cb.add(boxGeo(V(-18, D0, -13), V(-14, D0 + 19, -9), 4), tower);
      cb.add(boxGeo(V(-18.3, D0 + 18.6, -13.3), V(-13.7, D0 + 19.4, -8.7), 4), tower);
      const spire = new THREE.ConeGeometry(3.4, 11, 4, 1);
      spire.rotateY(Math.PI / 4);
      cb.add(spire, M.roofSlate, new THREE.Matrix4().makeTranslation(-16, D0 + 19.4 + 5.5, -11));
      cb.add(quad(V(-17.5, D0 + 12.4, -8.95), V(-14.5, D0 + 12.4, -8.95), V(-14.5, D0 + 14.6, -8.95), V(-17.5, D0 + 14.6, -8.95)),
        lam("dpClock", () => ({ map: clockTex, alphaTest: 0.5 })));
      cb.build(R);
    }

    // ---- the mountaintop chapel (S7b): small white chapel on the mound ----
    {
      const cb = new Batch();
      const cy = 3.4; // the mound top at (42,-58) is ~3.4 m above the plain
      cb.add(boxGeo(V(CHAPEL[0] - 2, cy, CHAPEL[2] - 2.5), V(CHAPEL[0] + 2, cy + 3, CHAPEL[2] + 2.5), 2), M.plaster);
      cb.add(quad(V(CHAPEL[0] - 2.3, cy + 2.8, CHAPEL[2] - 2.5), V(CHAPEL[0] + 2.3, cy + 2.8, CHAPEL[2] - 2.5), V(CHAPEL[0] + 2.3, cy + 5, CHAPEL[2]), V(CHAPEL[0] - 2.3, cy + 5, CHAPEL[2]), 2, 1), M.roofSlate);
      cb.add(quad(V(CHAPEL[0] + 2.3, cy + 2.8, CHAPEL[2] + 2.5), V(CHAPEL[0] - 2.3, cy + 2.8, CHAPEL[2] + 2.5), V(CHAPEL[0] - 2.3, cy + 5, CHAPEL[2]), V(CHAPEL[0] + 2.3, cy + 5, CHAPEL[2]), 2, 1), M.roofSlate);
      const spire = new THREE.ConeGeometry(0.9, 3, 4, 1);
      spire.rotateY(Math.PI / 4);
      cb.add(spire, M.roofSlate, new THREE.Matrix4().makeTranslation(CHAPEL[0], cy + 5 + 1.5, CHAPEL[2] - 1.5));
      cb.add(boxGeo(V(CHAPEL[0] - 0.5, cy, CHAPEL[2] + 2.5), V(CHAPEL[0] + 0.5, cy + 2, CHAPEL[2] + 2.7), 1), M.woodDark); // door
      cb.build(R);
    }

    // ---- the stone fountain at (9,0,5): round basin + centre column + top bowl ----
    {
      const fb = new Batch();
      fb.add(new THREE.CylinderGeometry(1.6, 1.8, 0.7, 20), M.stone, new THREE.Matrix4().makeTranslation(FOUNTAIN[0], 0.35, FOUNTAIN[2]));
      fb.add(new THREE.CylinderGeometry(1.35, 1.35, 0.15, 20), lam("dpWater", () => ({ color: "#7ab8d8" })), new THREE.Matrix4().makeTranslation(FOUNTAIN[0], 0.62, FOUNTAIN[2]));
      fb.add(new THREE.CylinderGeometry(0.22, 0.3, 1.4, 12), M.stoneDark, new THREE.Matrix4().makeTranslation(FOUNTAIN[0], 1.3, FOUNTAIN[2]));
      fb.add(new THREE.CylinderGeometry(0.7, 0.5, 0.3, 16), M.stone, new THREE.Matrix4().makeTranslation(FOUNTAIN[0], 2.1, FOUNTAIN[2]));
      fb.add(new THREE.SphereGeometry(0.18, 12, 8), M.stoneDark, new THREE.Matrix4().makeTranslation(FOUNTAIN[0], 2.4, FOUNTAIN[2]));
      fb.build(R);
    }

    // ---- half-timbered houses ringing the square (shared house builder; style 3 is
    // the cream timber frame — the Strasbourg look) ----
    {
      const hb = new Batch();
      // north row (z=-16, fronts face +z toward the square)
      house(hb, -12, -16, 0, 7, 5, 7, 3);
      house(hb, -4, -16, 0, 7, 5, 8.4, 0);
      house(hb, 4, -16, 0, 9, 5, 7, 4);
      house(hb, 12, -16, 0, 7, 5, 9.8, 1);
      // west row (x=-16, fronts face +x)
      house(hb, -16, -8, Math.PI / 2, 7, 5, 7, 5);
      house(hb, -16, 0, Math.PI / 2, 9, 5, 8.4, 2);
      house(hb, -16, 8, Math.PI / 2, 7, 5, 7, 6);
      // east row (x=16, fronts face -x)
      house(hb, 16, -8, -Math.PI / 2, 7, 5, 8.4, 3);
      house(hb, 16, 0, -Math.PI / 2, 7, 5, 7, 7);
      house(hb, 16, 8, -Math.PI / 2, 9, 5, 8.4, 0);
      // south row (z=14, fronts face -z)
      house(hb, -10, 14, Math.PI, 7, 5, 7, 1);
      house(hb, 0, 14, Math.PI, 9, 5, 8.4, 4);
      house(hb, 10, 14, Math.PI, 7, 5, 7, 5);
      hb.build(R);
    }

    // ---- the wooden stage (S5-S6 ONLY — a group so update() can hide it before the
    // council builds it): plank platform + posts + steps + the musicians' instruments ----
    {
      this.stageGroup = new THREE.Group();
      const sg = this.stageGroup;
      const wood = twoTone(new THREE.MeshLambertMaterial({ color: "#8a6a4e" }), 0.15);
      const woodD = twoTone(new THREE.MeshLambertMaterial({ color: "#6e4b33" }), 0.15);
      const woodL = twoTone(new THREE.MeshLambertMaterial({ color: "#c8a06a" }), 0.15);
      const add = (m: THREE.Mesh, x: number, y: number, z: number) => { m.position.set(x, y, z); m.castShadow = true; sg.add(m); return m; };
      add(new THREE.Mesh(new THREE.BoxGeometry(6, 0.25, 4), wood), STAGE[0], 0.88, STAGE[2]); // platform top
      add(new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.75, 3.6), woodD), STAGE[0], 0.4, STAGE[2]); // platform base
      for (const [px, pz] of [[-2.8, -10.8], [2.8, -10.8], [-2.8, -7.2], [2.8, -7.2]] as const) // posts
        add(new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 1, 8), woodD), px, 0.5, pz);
      for (let i = 0; i < 3; i++) // steps at the front (south side)
        add(new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.18, 0.4), woodL), STAGE[0], 0.09 + i * 0.18, STAGE[2] + 2.1 + i * 0.35);
      // the instruments, in front of the three musicians (who stand at x=-2,0,2, y=1, z=-9)
      const drum = add(new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.5, 18), twoTone(new THREE.MeshLambertMaterial({ color: "#b8644f" }), 0.15)), -2, 1.25, -8.5);
      drum.rotation.x = Math.PI / 2; // drum lying face-forward
      add(new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.06, 18), twoTone(new THREE.MeshLambertMaterial({ color: "#efe2c2" }), 0.15)), -2, 1.25, -8.22);
      // fiddle: small body + neck, leaning on a stand in front of the middle musician
      add(new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.4, 0.08), twoTone(new THREE.MeshLambertMaterial({ color: "#7a4a2a" }), 0.15)), 0, 1.35, -8.5);
      const neck = add(new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.5, 0.06), woodD), 0, 1.7, -8.5);
      neck.rotation.x = -0.4;
      // horn: a brass cone in front of the third musician
      const horn = add(new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.7, 14), twoTone(new THREE.MeshLambertMaterial({ color: "#c9a24e" }), 0.15)), 2, 1.35, -8.5);
      horn.rotation.z = Math.PI / 2;
      this.stageGroup.visible = false;
      R.add(this.stageGroup);
    }

    // ---- green grass: REAL GRASS — thin blades standing from the ground at the square
    // edges and around the chapel mound, never cones/pyramids ----
    {
      const pos: number[] = [], col: number[] = [];
      let seed = 7;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const inSquare = (x: number, z: number) => Math.abs(x) < 14.5 && Math.abs(z) < 14.5;
      const green = ["#5aa83c", "#4c9a37", "#69b545", "#55a243", "#3f8f3c"].map((c) => new THREE.Color(c));
      const blade = (x: number, z: number) => {
        const h = 0.3 + rnd() * 0.45, w = 0.03 + rnd() * 0.025;
        const a = rnd() * Math.PI * 2, lean = 0.1 + rnd() * 0.22;
        const lx = Math.cos(a) * lean, lz = Math.sin(a) * lean;
        const px = -Math.sin(a), pz = Math.cos(a);
        const c = green[Math.floor(rnd() * green.length)];
        const base = new THREE.Color(c).multiplyScalar(0.72), tip = new THREE.Color(c).multiplyScalar(1.18);
        const v = (vx: number, vy: number, vz: number, cc: THREE.Color) => { pos.push(vx, vy, vz); col.push(cc.r, cc.g, cc.b); };
        v(x - px * w / 2, 0.06, z - pz * w / 2, base);
        v(x + px * w / 2, 0.06, z + pz * w / 2, base);
        v(x + lx, 0.06 + h, z + lz, tip);
      };
      for (let i = 0; i < 320; i++) {
        const x = -70 + rnd() * 140, z = -60 + rnd() * 120;
        if (inSquare(x, z)) continue;
        if (Math.hypot(x - CHAPEL[0], z - CHAPEL[2]) < 12) continue; // the mound is clean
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

    // ---- round-canopy trees: MANY, at the square corners + a far tree line ----
    // Camera safety (Video 17 lesson): every trunk is >= 5 m from every camera path.
    {
      const trunks: THREE.BufferGeometry[] = [], leaves: THREE.BufferGeometry[] = [];
      const spots: [number, number, number][] = [
        [-13, 13, 4.2], [13, 13, 3.8], [13, -13, 4.0], [-13, -13, 3.6], // square corners
        [-20, 4, 4.4], [20, -4, 3.9], [-20, -8, 3.5], [20, 8, 4.1], // just outside the square
      ];
      spots.forEach(([x, z, h], i) => addTree(trunks, leaves, x, z, h, i * 2.3 + 4));
      for (let i = 0; i < 10; i++) { // far tree line
        const a = (i / 10) * Math.PI * 2;
        addTree(trunks, leaves, Math.cos(a) * 78, -10 + Math.sin(a) * 85, 4.5 + (i % 3), i * 3.3 + 5);
      }
      const trunkMat = twoTone(new THREE.MeshLambertMaterial({ color: "#6e4b33" }), 0.15);
      const leafMat = twoTone(new THREE.MeshLambertMaterial({ color: "#4c9a37" }), 0.15);
      const tm = new THREE.Mesh(mergeGeometries(trunks)!, trunkMat);
      const lm = new THREE.Mesh(mergeGeometries(leaves)!, leafMat);
      tm.castShadow = lm.castShadow = true; tm.receiveShadow = lm.receiveShadow = true;
      R.add(tm, lm);
    }

    // ---- rocks: grey flattened boulders around the chapel mound + square edges, raised 0.06 ----
    {
      const parts: THREE.BufferGeometry[] = [];
      let seed = 41;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let i = 0; i < 22; i++) {
        const x = -65 + rnd() * 130, z = -55 + rnd() * 105;
        if (Math.abs(x) < 15 && Math.abs(z) < 15) continue; // keep the square clear
        const s = new THREE.SphereGeometry(0.3 + rnd() * 0.45, 10, 8);
        s.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.06, z), new THREE.Quaternion(), new THREE.Vector3(1, 0.55, 1)));
        parts.push(s);
      }
      const rockMat = twoTone(new THREE.MeshLambertMaterial({ color: "#9a958a" }), 0.15);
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
    // ---- the wooden stage exists ONLY from S5 on (the council builds it; it appears
    // at the S5 cut, never pops inside a shot) ----
    this.stageGroup.visible = id === 5 || id === 6;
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
    void tau; void smooth; void clamp01; void D0; void STAGE; void CHURCH; void CHAPEL; void FOUNTAIN;
    return focus;
  }
}
