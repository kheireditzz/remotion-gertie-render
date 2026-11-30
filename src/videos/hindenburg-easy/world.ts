// Naval Air Station Lakehurst, New Jersey 1937: a flat grass airfield, the great mooring mast, the
// hangar, and LZ 129 Hindenburg — 804 feet of silver hull — coming in to land, catching fire at the
// tail, falling tail-first and folding into a burning skeleton. One three.js scene posed per frame from
// the story timeline (story.ts). update(id, f, camera) poses everything for shot `id` at frame f (pure
// function of id + f). Reuses the bridge short's sky / light / cloud machinery.
import * as THREE from "three";
import { Batch, V, lam, quad, tri } from "./build";
import { ctex, grass, rep } from "./paint";
import { Pen } from "./toon";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage, DOGGEO } from "./cast";
import { FPS, D0, SHOTS, SHIP_HALF, SHIP_R, MAST_Z, MAST_H, camAt, hindenburgState, HindenburgState, V3, smooth, clamp01, ShotDef, shipY, shipPitch, fireZ, fireY, hullR, isWreck, planeAt } from "./story";

// ---------------- assets (EASY: no Kenney kit, no GLTF loading) ----------------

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
// Hindenburg: the golden shots front-light the ship (az 165, sun behind the camera) instead of the
// bridge short's backlight (az 10) — a backlit 244 m hull reads as a flat purple silhouette, while the
// front-lit silver hull, fins and char patches stay readable against the sunset sky.
// el 30 (not the preset's grazing 7 deg): a near-horizontal sun makes the shadow map self-shadow the
// whole camera side of the hull, so the ship goes purple even when front-lit.
const SUN_SHOT: Record<number, { az?: number; el?: number }> = { 1: { az: 165, el: 30 }, 4: { az: 165, el: 30 }, 5: { az: 165, el: 30 }, 8: { az: 165, el: 30 } };

/** horizontal quad facing up at height y covering x0..x1, z0..z1 */
function quadUp(x0: number, x1: number, z0: number, z1: number, u: number, v: number, y = 0) {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([x0, y, z1, x1, y, z1, x1, y, z0, x0, y, z1, x1, y, z0, x0, y, z0], 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, u, 0, u, v, 0, 0, u, v, 0, v], 2));
  return g;
}

// EASY flat house: box walls + prism roof + flat windows, all merged into the batch
// (no facadeHD / roofHD canvas textures — flat colours only).
const HOUSE_COLS = ["#ecdab2", "#d8a95f", "#c47a5c", "#efdcb8", "#ddbd78", "#cc9a6c"];
const HOUSE_ROOFS = ["#d27a62", "#b8644f", "#8f97a8", "#c9775a"];
function easyHouse(b: Batch, x: number, z: number, yaw: number, w: number, d: number, h: number, si: number, y = 0) {
  const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, y, z);
  const wallM = lam("ehWall" + (si % 3), () => ({ color: HOUSE_COLS[si % 3] }));
  const roofM = lam("ehRoof" + (si % 2), () => ({ color: HOUSE_ROOFS[si % 2], side: THREE.DoubleSide }));
  const winM = lam("ehWin", () => ({ color: "#2f4a5a" }));
  const hw = w / 2, hd = d / 2, rh = d * 0.42;
  b.add(new THREE.BoxGeometry(w, h, d), wallM, m.clone().multiply(new THREE.Matrix4().makeTranslation(0, h / 2, 0)));
  b.add(quad(V(-hw - 0.3, h, hd + 0.3), V(hw + 0.3, h, hd + 0.3), V(hw + 0.3, h + rh, 0), V(-hw - 0.3, h + rh, 0)), roofM, m);
  b.add(quad(V(hw + 0.3, h, -hd - 0.3), V(-hw - 0.3, h, -hd - 0.3), V(-hw - 0.3, h + rh, 0), V(hw + 0.3, h + rh, 0)), roofM, m);
  b.add(tri(V(-hw, h, -hd), V(-hw, h, hd), V(-hw, h + rh, 0)), wallM, m);
  b.add(tri(V(hw, h, hd), V(hw, h, -hd), V(hw, h + rh, 0)), wallM, m);
  const nWin = Math.max(1, Math.floor(w / 2.2)), nFl = Math.max(1, Math.floor(h / 2.8));
  for (let fl = 0; fl < nFl; fl++) for (let i = 0; i < nWin; i++) {
    const px = -hw + ((i + 0.5) / nWin) * w;
    b.add(new THREE.PlaneGeometry(0.9, 1.2), winM,
      new THREE.Matrix4().multiplyMatrices(m, new THREE.Matrix4().makeTranslation(px, fl * 2.8 + 1.6, hd + 0.02)));
  }
  b.add(new THREE.BoxGeometry(0.8, 1.6, 0.8), wallM,
    m.clone().multiply(new THREE.Matrix4().makeTranslation(hw * 0.45, h + rh * 0.5, -hd * 0.3)));
}

type Mats = Record<string, THREE.Material>;

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private dogActors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight; private fill: THREE.DirectionalLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#bccbec", 25, 420);
  private sunDisc: THREE.Sprite; private sunHalo: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private clouds: THREE.Mesh[] = [];
  private birds: { m: THREE.Mesh; base: V3; k: number }[] = [];
  private ship: THREE.Group;
  private charPatches: { m: THREE.Mesh; mat: THREE.MeshPhongMaterial; z: number }[] = [];
  private ropes: THREE.Mesh[] = [];
  private wreck: THREE.Group;
  private plane: THREE.Group;
  private prop: THREE.Group;
  private micStand: THREE.Group;
  private tripod: THREE.Group;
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
    this.sun.shadow.mapSize.set(1024, 1024); // EASY: 1024 shadow map (was 4096)
    this.fill = new THREE.DirectionalLight("#9fb8ff", 0.35);
    R.add(this.hemi, this.sun, this.sun.target, this.fill, this.fill.target);
    // EASY: 4 simple flat clouds (one shared puff texture) + 4 distant birds — no HD cloud canvases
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
    for (let i = 0; i < 3; i++) {
      const a = (i / 4) * Math.PI * 2 + 0.5, d = 600;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: cloudTex, transparent: true, opacity: 0.95, depthWrite: false, fog: false }));
      const w = 150 + i * 40;
      m.position.set(Math.cos(a) * d, 130 + i * 35, Math.sin(a) * d); m.scale.set(w, w / 2, 1);
      m.layers.set(NOINK);
      this.clouds.push(m); R.add(m);
    }
    const birdTex = ctex("bird", 64, 32, (g) => {
      g.strokeStyle = "#2a2a33"; g.lineWidth = 5; g.lineCap = "round";
      g.beginPath(); g.moveTo(6, 22); g.quadraticCurveTo(32, 6, 58, 22); g.stroke();
    });
    const birdMat = new THREE.MeshBasicMaterial({ map: birdTex, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide });
    for (let i = 0; i < 3; i++) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.1), birdMat);
      m.layers.set(NOINK);
      this.birds.push({ m, base: [-40 + i * 28, 55 + (i % 2) * 12, -60 + (i % 3) * 40] as V3, k: i / 4 });
      R.add(m);
    }

    // ---- the airfield: grass, landing circle, roads, base buildings, trees ----
    const b = new Batch();
    M.grass = lam("grass", () => ({ color: "#6a8a4a" }));
    M.dirt = lam("dirt", () => ({ color: "#8a7a5c" }));
    M.road = lam("fieldRoad", () => ({ color: "#7a7568" }));
    b.add(quadUp(-300, 300, -300, 300, 60, 60, -0.4), M.grass); // the whole field
    const circle = new THREE.Mesh(new THREE.CircleGeometry(75, 48), M.dirt);
    circle.rotation.x = -Math.PI / 2; circle.position.set(0, -0.35, 70); circle.receiveShadow = true;
    R.add(circle); // the worn landing circle under the ship's path
    b.add(quadUp(-4, 4, 140, 260, 1, 12, -0.35), M.road); // road past the mast to the base
    b.add(quadUp(-120, -40, 60, 68, 8, 1, -0.35), M.road); // road to the hangar
    const heights = [7, 8.4, 9.8];
    for (let k = 0; k < 4; k++) easyHouse(b, -30 + k * 13, 215 + (k % 2) * 10, 0, 8, 8, heights[k % 3], (k * 3 + 1) % 8, -0.4);
    for (let k = 0; k < 3; k++) easyHouse(b, 30 + k * 12, 220 + (k % 2) * 8, 0, 8, 8, heights[(k + 1) % 3], (k * 2 + 4) % 8, -0.4);
    // EASY: simple trees (trunk + leaf balls) + lantern posts, all merged into the batch
    const trunkM = lam("treeTrunk", () => ({ color: "#6e4b33" }));
    const leafM = twoTone(new THREE.MeshLambertMaterial({ color: "#57a844" }), 0.15);
    const lampM = lam("lampWarm", () => ({ color: "#ffca7a" }));
    const postM = lam("lampPost", () => ({ color: "#3a3a40" }));
    const treeAt = (tx: number, tz: number, th: number) => {
      const q0 = new THREE.Quaternion();
      b.add(new THREE.CylinderGeometry(0.25, 0.35, th * 0.4, 8), trunkM,
        new THREE.Matrix4().compose(new THREE.Vector3(tx, th * 0.2, tz), q0, new THREE.Vector3(1, 1, 1)));
      for (const [ox, oy, oz, r] of [[0, th * 0.55, 0, th * 0.28], [0.4, th * 0.42, 0.2, th * 0.18], [-0.35, th * 0.45, -0.15, th * 0.16]] as const)
        b.add(new THREE.SphereGeometry(r, 12, 10), leafM,
          new THREE.Matrix4().compose(new THREE.Vector3(tx + ox, oy, tz + oz), q0, new THREE.Vector3(1, 1, 1)));
    };
    treeAt(-60, 180, 9); treeAt(60, 185, 8.5); treeAt(-80, 150, 8); treeAt(80, 155, 7); treeAt(-45, 120, 7.5); treeAt(50, 110, 8);
    for (const lx of [-6, 6]) {
      b.add(new THREE.BoxGeometry(0.14, 2.8, 0.14), postM,
        new THREE.Matrix4().compose(new THREE.Vector3(lx, 1.4, 132), new THREE.Quaternion(), new THREE.Vector3(1, 1, 1)));
      b.add(new THREE.BoxGeometry(0.4, 0.4, 0.4), lampM,
        new THREE.Matrix4().compose(new THREE.Vector3(lx, 2.9, 132), new THREE.Quaternion(), new THREE.Vector3(1, 1, 1)));
    }
    // EASY: grass tufts + bushes merged into the batch so the ground reads full, not empty
    M.grassDark = lam("grassDark", () => ({ color: "#5a7a3a" }));
    M.bush = lam("bushGreen", () => ({ color: "#4a8a3a" }));
    const tuftGeo = new THREE.ConeGeometry(0.32, 0.75, 5);
    const tuftSpots: [number, number, number][] = [
      [-20, 40, 1.2],
      [20, 30, 1],
      [-35, 90, 1.3],
      [30, 100, 1],
      [0, 150, 1.1],
      [-50, 120, 1],
      [55, 120, 1.2],
      [-15, 180, 1],
      [15, 200, 1],
      [40, 60, 1.1],
      [-45, 60, 1],
      [70, 90, 1],
      [-70, 100, 1.1],
    ];
    tuftSpots.forEach(([tx, tz, ts], i) => {
      const m4 = new THREE.Matrix4().compose(new THREE.Vector3(tx, 0.32 * ts, tz), new THREE.Quaternion(), new THREE.Vector3(ts, ts, ts));
      b.add(tuftGeo, i % 2 ? M.grass : M.grassDark, m4);
    });
    const bushGeo = new THREE.SphereGeometry(1, 10, 8);
    b.add(bushGeo, M.bush, new THREE.Matrix4().compose(new THREE.Vector3(-40, 0.5, 120), new THREE.Quaternion(), new THREE.Vector3(2, 1.2, 2)));
    b.add(bushGeo, M.bush, new THREE.Matrix4().compose(new THREE.Vector3(45, 0.5, 140), new THREE.Quaternion(), new THREE.Vector3(1.6, 0.96, 1.6)));
    b.add(bushGeo, M.bush, new THREE.Matrix4().compose(new THREE.Vector3(25, 0.5, 170), new THREE.Quaternion(), new THREE.Vector3(2.2, 1.32, 2.2)));
    b.add(bushGeo, M.bush, new THREE.Matrix4().compose(new THREE.Vector3(-25, 0.5, 60), new THREE.Quaternion(), new THREE.Vector3(1.8, 1.08, 1.8)));
    b.build(R);

    // ---- the great hangar (arched roof) at the west side of the field ----
    const hangarMat = twoTone(new THREE.MeshPhongMaterial({ color: "#9a8a72", specular: "#6a6a6a", shininess: 20 }), 0.15);
    const hangarDark = twoTone(new THREE.MeshPhongMaterial({ color: "#5a4a3a", specular: "#5a5a5a", shininess: 20 }), 0.15);
    const hangar = new THREE.Group();
    const hBase = new THREE.Mesh(new THREE.BoxGeometry(60, 16, 50), hangarMat);
    hBase.position.y = 8; hBase.castShadow = true; hBase.receiveShadow = true;
    hangar.add(hBase);
    const hRoof = new THREE.Mesh(new THREE.CylinderGeometry(25, 25, 60, 24, 1, false, 0, Math.PI), hangarDark);
    hRoof.rotation.z = Math.PI / 2; hRoof.rotation.y = Math.PI / 2; hRoof.position.y = 16;
    hRoof.castShadow = true;
    hangar.add(hRoof);
    // EASY: no separate hangar door mesh (the arched roof + base read as the hangar)
    hangar.position.set(-120, 0, 80);
    R.add(hangar);

    // ---- the mooring mast: lattice tower + top cab at z = +140 ----
    const mastMat = twoTone(new THREE.MeshPhongMaterial({ color: "#7a7468", specular: "#8a8a8a", shininess: 30 }), 0.15);
    const mastDark = twoTone(new THREE.MeshPhongMaterial({ color: "#4a443c", specular: "#6a6a6a", shininess: 30 }), 0.15);
    const mast = new THREE.Group();
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(1.2, MAST_H + 4, 1.2), mastMat);
      leg.position.set(sx * 5.5, (MAST_H + 4) / 2, sz * 5.5);
      leg.rotation.z = -sx * 0.12; leg.rotation.x = sz * 0.12;
      leg.castShadow = true;
      mast.add(leg);
    }
    for (const y of [22]) {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(12, 1, 12), mastDark);
      beam.position.y = y;
      mast.add(beam);
    }
    const cab = new THREE.Mesh(new THREE.BoxGeometry(8, 5, 8), mastMat);
    cab.position.y = MAST_H + 2; cab.castShadow = true;
    mast.add(cab);
    const cabTop = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 3.5, 3, 8), mastDark);
    cabTop.position.y = MAST_H + 6;
    mast.add(cabTop);
    mast.position.set(0, 0, MAST_Z);
    R.add(mast);

    // ---- the Hindenburg: silver ellipsoid hull, cruciform tail fins, gondolas ----
    const ship = new THREE.Group();
    const hullMat = twoTone(new THREE.MeshPhongMaterial({ color: "#b7bbc1", specular: "#9aa0a8", shininess: 60 }), 0.12);
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i <= 28; i++) {
      const z = -125 + (250 * i) / 28;
      pts.push(new THREE.Vector2(Math.max(0.01, hullR(z)), z));
    }
    const hullGeo = new THREE.LatheGeometry(pts, 32);
    hullGeo.rotateX(Math.PI / 2); // lathe Y axis -> Z axis (nose +Z)
    const hull = new THREE.Mesh(hullGeo, hullMat);
    hull.castShadow = true; hull.receiveShadow = true;
    ship.add(hull);
    // fins read near-black in the golden shots: their camera-facing sides sit in full shade (golden
    // shadeCol x dark albedo), so the fins are painted light silver-grey and take more golden lift (f1213 QA)
    const finMat = twoTone(new THREE.MeshPhongMaterial({ color: "#8f959c", specular: "#8a8a8a", shininess: 30 }), 0.4);
    const finGeo = new THREE.BoxGeometry(0.8, 15, 24);
    for (const [ry, px, py] of [[0, 0, 1], [Math.PI, 0, -1], [Math.PI / 2, 1, 0], [-Math.PI / 2, -1, 0]] as const) {
      const fin = new THREE.Mesh(finGeo, finMat);
      fin.position.set(px * 10, py * 17, -98);
      fin.rotation.x = ry * 0 + (py !== 0 ? 0 : 0);
      if (px !== 0) { fin.rotation.z = Math.PI / 2; fin.position.set(px * 17, 0, -98); }
      if (py === 1) fin.position.set(0, 17, -98);
      if (py === -1) fin.position.set(0, -17, -98);
      fin.castShadow = true;
      ship.add(fin);
    }
    const gondMat = twoTone(new THREE.MeshPhongMaterial({ color: "#8a8f96", specular: "#7a7a7a", shininess: 40 }), 0.15);
    const gondDark = twoTone(new THREE.MeshPhongMaterial({ color: "#4a4e54", specular: "#6a6a6a", shininess: 30 }), 0.15);
    const controlCar = new THREE.Mesh(new THREE.BoxGeometry(4, 3.5, 11), gondMat);
    controlCar.position.set(0, -hullR(95) - 1.2, 95); controlCar.castShadow = true;
    ship.add(controlCar);
    const passCar = new THREE.Mesh(new THREE.BoxGeometry(3.5, 2.5, 17), gondMat);
    passCar.position.set(0, -hullR(45) - 0.8, 45); passCar.castShadow = true;
    ship.add(passCar);
    for (const [sx, z] of [[1, 55], [-1, 55]] as const) {
      const pod = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.6, 6.5), gondDark);
      pod.position.set(sx * (hullR(z) + 0.6), -4, z); pod.castShadow = true;
      ship.add(pod);
    }
    // charred patches: appear behind the fire front as it races nose-ward
    for (const z of [-110, -50, 10, 70]) {
      const mat = new THREE.MeshPhongMaterial({ color: "#17130f", specular: "#3a2a1a", shininess: 10, emissive: "#000000" });
      const m = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), mat);
      const r = hullR(z);
      m.scale.set(r * 1.04, r * 1.04, 15);
      m.position.set(0, 0, z);
      m.visible = false;
      this.charPatches.push({ m, mat, z });
      ship.add(m);
    }
    // landing ropes: thin cylinders re-posed every frame (top at the belly, bottom at the ground)
    const ropeMat = new THREE.MeshBasicMaterial({ color: "#a07a4c" });
    const ropeGeo = new THREE.CylinderGeometry(0.09, 0.09, 1, 6);
    for (const [x, z] of [[-4, 118], [4, 118]] as const) {
      const rope = new THREE.Mesh(ropeGeo, ropeMat);
      rope.position.set(x, 0, z); rope.visible = false;
      this.ropes.push(rope);
      R.add(rope); // ropes live in world space (they hang straight down from the belly)
    }
    this.ship = ship;
    R.add(ship);

    // ---- the wreck: the burnt duralumin skeleton, collapsed on the field (shot 5 + 8) ----
    const wreck = new THREE.Group();
    const wreckMat = twoTone(new THREE.MeshPhongMaterial({ color: "#1c1a18", specular: "#3a3a3a", shininess: 15 }), 0.15);
    // EASY: the whole skeleton merged into ONE batch mesh (all parts share wreckMat)
    const wb = new Batch();
    for (const z of [-95, -55, -5, 35]) {
      wb.add(new THREE.TorusGeometry(hullR(z) * 0.92, 0.7, 8, 28), wreckMat,
        new THREE.Matrix4().compose(new THREE.Vector3(0, 7, z - 40),
          new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, (z % 3) * 0.1)), new THREE.Vector3(1, 0.45, 1)));
    }
    wb.add(new THREE.BoxGeometry(2.5, 1.6, 170), wreckMat,
      new THREE.Matrix4().compose(new THREE.Vector3(0, 2.5, -40),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0.05, 0)), new THREE.Vector3(1, 1, 1)));
    for (const [x, z, ry, rz] of [[-8, -70, 0.5, 0.7], [10, -20, -0.4, -0.5], [-6, 10, 0.9, 0.3]] as const) {
      wb.add(new THREE.BoxGeometry(0.8, 0.8, 26), wreckMat,
        new THREE.Matrix4().compose(new THREE.Vector3(x, 4, z - 40),
          new THREE.Quaternion().setFromEuler(new THREE.Euler(rz, ry, rz * 0.5)), new THREE.Vector3(1, 1, 1)));
    }
    wb.build(wreck);
    wreck.visible = false;
    this.wreck = wreck;
    R.add(wreck);

    // ---- the airplane (consequence shot 7): silver monoplane, propeller spinning ----
    const plane = new THREE.Group();
    const planeMat = twoTone(new THREE.MeshPhongMaterial({ color: "#b8bcc2", specular: "#8a8a8a", shininess: 50 }), 0.12);
    const planeRed = twoTone(new THREE.MeshPhongMaterial({ color: "#a03028", specular: "#7a7a7a", shininess: 40 }), 0.15);
    const fus = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 0.5, 9, 12), planeMat);
    fus.rotation.z = Math.PI / 2; fus.castShadow = true;
    plane.add(fus);
    // EASY: wing + tail fins merged into one batch mesh (all planeRed)
    const pb = new Batch();
    pb.add(new THREE.BoxGeometry(3, 0.28, 17), planeRed, new THREE.Matrix4().makeTranslation(0.5, 0.4, 0));
    pb.add(new THREE.BoxGeometry(1.6, 0.2, 5.5), planeRed, new THREE.Matrix4().makeTranslation(-4.2, 0.3, 0));
    pb.add(new THREE.BoxGeometry(1.6, 2.2, 0.25), planeRed, new THREE.Matrix4().makeTranslation(-4.2, 1.2, 0));
    pb.build(plane);
    const propG = new THREE.Group();
    for (const a of [0, Math.PI / 2]) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.25, 4.6, 0.5), planeDark0());
      blade.rotation.x = a;
      propG.add(blade);
    }
    function planeDark0() { return twoTone(new THREE.MeshPhongMaterial({ color: "#2e2a26", specular: "#5a5a5a", shininess: 30 }), 0.15); }
    propG.position.set(4.8, 0, 0);
    plane.add(propG);
    this.prop = propG;
    plane.visible = false;
    this.plane = plane;
    R.add(plane);

    // ---- the radio microphone (callback shot 8) + the newsreel tripod ----
    const micStand = new THREE.Group();
    const standMat = lam("micStand", () => ({ color: "#2a2a2a" }));
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.6, 8), standMat);
    pole.position.y = 0.8;
    micStand.add(pole);
    const mic = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), standMat);
    mic.position.y = 1.7;
    micStand.add(mic);
    micStand.position.set(0.9, 0, 103.2);
    micStand.visible = false;
    this.micStand = micStand;
    R.add(micStand);
    const tripod = new THREE.Group();
    const triMat = lam("tripod", () => ({ color: "#3a2a1a" }));
    for (const a of [0, 2.1, 4.2]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.7, 6), triMat);
      leg.position.set(Math.cos(a) * 0.35, 0.8, Math.sin(a) * 0.35);
      leg.rotation.z = Math.cos(a) * 0.35; leg.rotation.x = -Math.sin(a) * 0.35;
      tripod.add(leg);
    }
    const camBox = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.4, 0.7), triMat);
    camBox.position.y = 1.75;
    tripod.add(camBox);
    tripod.position.set(-6, 0, 98);
    tripod.visible = false;
    this.tripod = tripod;
    R.add(tripod);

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

  private actor(i: number, geo?: THREE.BufferGeometry) {
    if (geo === DOGGEO) { while (this.dogActors.length <= i) this.dogActors.push(new Actor(this.root, geo)); return this.dogActors[i]; }
    while (this.actors.length <= i) this.actors.push(new Actor(this.root, geo)); return this.actors[i];
  }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = SHOTS[id - 1];
    const tau = s.tau(t);
    const m = hindenburgState(tau), L = LIGHTS[s.light];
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
    }
    // ---- birds drift slowly across the sky ----
    for (const bd of this.birds) {
      const u = (t * 0.008 + bd.k) % 1;
      bd.m.position.set(bd.base[0] + u * 120 - 60, bd.base[1] + Math.sin(t * 0.5 + bd.k * 9) * 2, bd.base[2]);
      bd.m.quaternion.copy(cam.quaternion);
    }

    // ---- the airship: pose, char, ropes ----
    const wreck = m.wreck;
    this.ship.visible = !wreck && id !== 7;
    this.wreck.visible = wreck && id !== 7;
    if (this.ship.visible) {
      this.ship.position.set(0, m.y, 0);
      this.ship.rotation.x = m.pitch;
      const fz = fireZ(tau);
      for (const p of this.charPatches) {
        p.m.visible = tau >= 39.9 && p.z < fz + 4;
        const d = Math.abs(p.z - fz);
        p.mat.emissive.set(d < 18 && tau >= 39.9 ? "#ff5a00" : "#000000");
        (p.mat.emissive as THREE.Color).multiplyScalar(d < 18 ? 0.45 : 0);
      }
    }
    // ropes hang from the belly while the ship is low (landing approach + explanation rewind)
    const ropeOn = !wreck && id !== 7 && m.y < 50 && (id === 2 || id === 3 || id === 4 || id === 6);
    this.ropes.forEach((rope, i) => {
      rope.visible = ropeOn;
      if (!ropeOn) return;
      const topY = m.y - 12;
      rope.scale.y = Math.max(0.5, topY);
      rope.position.y = topY / 2;
    });
    // ---- the airplane (shot 7 only) ----
    this.plane.visible = id === 7;
    if (this.plane.visible) {
      const p = planeAt(tau);
      this.plane.position.set(p[0], p[1], p[2]);
      this.prop.rotation.x = tau * 25;
    }
    this.micStand.visible = id === 8;
    this.tripod.visible = id === 4 || id === 8;
    // ---- cast + effects ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const st = stage(id, t, m, { pos: cam.position, right });
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    const tint = s.light === "golden" ? "#ffcf9e" : "#ffffff";
    let ai = 0;
    const used: Actor[] = [];
    for (const p of st.places) {
      const sc2 = p.scale ?? 1;
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y + 1.1 * sc2, p.z), 3.5))) continue;
      const a = this.actor(ai++, p.geo === "dog" ? DOGGEO : undefined);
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
    for (let i = 0; i < this.dogActors.length; i++) if (!used.includes(this.dogActors[i])) this.dogActors[i].mesh.visible = false;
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
    return focus;
  }
}
