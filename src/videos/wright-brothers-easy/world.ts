// Kitty Hawk, North Carolina 1903 + the Dayton bicycle shop — EASY-RENDER version: sand dunes with
// GREEN grass (clearly visible), the ocean, Kill Devil Hill, the 1903 Flyer on its wooden rail,
// the 1902 glider, the bicycle shop with its sign and bicycles, and a tripod camera.
// SIMPLIFIED from WrightShort: NO Kenney kit, NO painted HD textures (flat colours + cheap canvas
// textures), shadow map 1024, no DOF/bloom. One three.js scene posed per frame from the story
// timeline (story.ts). update(id, f, camera) poses everything for shot `id` at frame f.
import * as THREE from "three";
import { Batch, V, lam, house } from "./build";
import { ctex, grass, rep } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, D0, SHOTS, ROLL_START, LIFTOFF, FLIGHT_END, SMITHSONIAN, camAt, wrightState, flyerPoseShot, ShotDef } from "./story";

// ---------------- painted textures ----------------
/** pale dune sand with speckles and wind ripples */
const sandTex = () => ctex("sand", 512, 512, (g, r) => {
  g.fillStyle = "#dcc49a"; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 900; k++) {
    g.fillStyle = r() < 0.5 ? "rgba(190,160,110,0.5)" : "rgba(240,220,180,0.5)";
    g.fillRect(r() * 512, r() * 512, 1 + r() * 3, 1 + r() * 3);
  }
  for (let k = 0; k < 26; k++) { // wind ripples
    const y = r() * 512;
    g.strokeStyle = "rgba(170,140,95,0.35)"; g.lineWidth = 2 + r() * 3;
    g.beginPath(); g.moveTo(0, y);
    for (let x = 0; x <= 512; x += 32) g.lineTo(x, y + Math.sin(x / 60 + k) * 6);
    g.stroke();
  }
});
/** the shop sign: painted boards, unlit so it stays readable */
const signTex = () => ctex("wrightSign", 512, 128, (g) => {
  g.fillStyle = "#5a3a22"; g.fillRect(0, 0, 512, 128);
  g.strokeStyle = "#2a1a10"; g.lineWidth = 8; g.strokeRect(4, 4, 504, 120);
  g.fillStyle = "#f2e6c8"; g.font = "bold 44px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("WRIGHT CYCLE CO.", 256, 52);
  g.font = "bold 26px Georgia, serif";
  g.fillText("BICYCLES  •  REPAIRS", 256, 98);
});
/** sun disc (solid, soft rim) and the flat golden halo */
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
const SUN_SHOT: Record<number, { az?: number; el?: number }> = { 2: { az: 120 }, 3: { az: 160 }, 4: { az: 160 }, 6: { az: 160 } };

/** horizontal quad facing up at height D0 + dy covering x0..x1, z0..z1 (z0 < z1) */
function quadUp(x0: number, x1: number, z0: number, z1: number, u: number, v: number, dy = 0) {
  const y = D0 + dy, g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([x0, y, z1, x1, y, z1, x1, y, z0, x0, y, z1, x1, y, z0, x0, y, z0], 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, u, 0, u, v, 0, 0, u, v, 0, v], 2));
  return g;
}
/** compose a transform matrix from position + euler rotation + scale (for Batch.add) */
const M4 = (x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));

type Mats = Record<string, THREE.Material>;

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight; private fill: THREE.DirectionalLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#bccbec", 25, 420);
  private sunDisc: THREE.Sprite; private sunHalo: THREE.Sprite; private moon: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private clouds: THREE.Mesh[] = [];
  private flyer: THREE.Group; private propL: THREE.Mesh; private propR: THREE.Mesh;
  private glider: THREE.Group; private shopGroup: THREE.Group; private museumWall: THREE.Group;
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
    // the Moon for the callback (shot 8): a pale disc high over the dunes, visible only in the golden shot
    this.moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: discTex(), color: new THREE.Color(0.95, 0.95, 0.9), fog: false, depthWrite: false, transparent: true, opacity: 0.95 }));
    this.moon.position.set(-30, 62, -160); this.moon.scale.setScalar(26);
    this.moon.renderOrder = -0.5; this.moon.frustumCulled = false; this.moon.layers.set(NOINK); this.moon.visible = false;
    R.add(this.moon);
    this.hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 1.1);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.6);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(1024, 1024); // EASY: 1024 shadow map (was 4096)
    this.fill = new THREE.DirectionalLight("#9fb8ff", 0.35);
    R.add(this.hemi, this.sun, this.sun.target, this.fill, this.fill.target);
    // ---- 3 simple flat clouds: a soft puff texture (radial-gradient blobs) on a plane ----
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
      const a = (i / 3) * Math.PI * 2 + 0.5, d = 600;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: cloudTex, transparent: true, opacity: 0.95, depthWrite: false, fog: false }));
      const w = 150 + i * 40;
      m.position.set(Math.cos(a) * d, 130 + i * 35, Math.sin(a) * d); m.scale.set(w, w / 2, 1);
      m.layers.set(NOINK);
      this.clouds.push(m); R.add(m);
    }

    // ---- ground: sand everywhere, the ocean at the far -z end (one batch = 3 meshes) ----
    const b = new Batch();
    M.sand = lam("sand", () => ({ map: sandTex() }));
    M.ocean = lam("ocean", () => ({ color: "#2e6f8e" }));
    M.oceanDeep = lam("oceanDeep", () => ({ color: "#1e5570" }));
    b.add(quadUp(-300, 300, -70, 300, 150, 92), M.sand); // the dune field
    b.add(quadUp(-300, 300, -95, -70, 150, 6, -0.4), M.ocean); // the Atlantic behind the dunes
    b.add(quadUp(-300, 300, -300, -95, 150, 50, -0.5), M.oceanDeep);
    b.build(R);
    // ---- dunes: flattened sand mounds (two-tone, so they shade like the town) ----
    const duneM = twoTone(new THREE.MeshLambertMaterial({ color: "#d9bd8a" }), 0.15);
    const duneDefs: [number, number, number, number, number][] = [
      // x, z, radius-x, height, radius-z — Kill Devil Hill is the big one at (22, -30)
      [22, -30, 20, 8, 15], [-24, -48, 16, 6, 12], [-30, 8, 14, 5, 11], [30, 18, 15, 5.5, 12],
      [14, 62, 17, 6, 13], [-16, 58, 13, 4.5, 10],
    ];
    for (const [x, z, rx, h, rz] of duneDefs) {
      const d = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), duneM);
      d.scale.set(rx, h, rz); d.position.set(x, -0.4, z);
      d.castShadow = true; d.receiveShadow = true;
      R.add(d);
    }
    // ---- GREEN grass: bright grass patches on the dune slopes + around the shop, 3D tufts, bushes, trees.
    // Kitty Hawk beach grass must READ as green grass, not bare sand (Kondo: jangan terlalu kosong). ----
    M.grass = lam("grassTex", () => ({ map: rep(grass(), 1, 1) }));
    M.grassDark = lam("grassTexDark", () => ({ map: rep(grass(), 1, 1), color: "#7fae62" }));
    const gb = new Batch();
    for (const [x0, x1, z0, z1] of [
      [8, 20, -20, -8], [-28, -14, -44, -32], [18, 30, 6, 18], [-12, 0, 44, 56], [24, 36, -36, -24], [-16, 16, 38, 54],
    ] as const) gb.add(quadUp(x0, x1, z0, z1, 6, 6, 0.05), M.grass);
    gb.build(R);
    const tuftGeo = new THREE.ConeGeometry(0.32, 0.75, 5);
    const tuftSpots: [number, number, number][] = [ // [x, z, scale] along dune edges, the rail sides and the shop front
      [12, -22, 1.2], [28, -38, 1], [-18, -40, 1.1], [24, 12, 1], [-24, 16, 1.2], [8, 54, 1], [-10, 50, 1.1],
      [4, -28, 1], [-4, -18, 1.2], [6, 8, 1], [-6, 26, 1], [14, 44, 1.2], [-14, 42, 1], [2, -8, 1],
    ];
    const tb = new Batch();
    tuftSpots.forEach(([tx, tz, ts], i) => {
      tb.add(tuftGeo, i % 2 ? M.grass : M.grassDark, M4(tx, 0.32 * ts, tz, 0, 0, 0, ts, ts, ts));
    });
    tb.build(R);
    // bushes: bright green flattened spheres on the dune slopes (1 merged mesh)
    const bushM = twoTone(new THREE.MeshLambertMaterial({ color: "#4e9a3d" }), 0.15);
    const bushB = new Batch();
    const bushGeo = new THREE.SphereGeometry(1, 12, 10);
    for (const [bx, bz, s] of [[10, -26, 1.6], [26, -34, 1.2], [-20, -36, 1.4], [16, 52, 1.3]] as const)
      bushB.add(bushGeo, bushM, M4(bx, s * 0.5, bz, 0, 0, 0, s, s * 0.7, s));
    bushB.build(R);
    // two trees: trunk + leaf balls so the dunes are not bare
    const trunkM = lam("treeTrunk", () => ({ color: "#6e4b33" }));
    const leafM = twoTone(new THREE.MeshLambertMaterial({ color: "#57a844" }), 0.15);
    for (const [tx, tz, th] of [[26, -40, 9], [-16, -55, 7]] as const) {
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.35, th * 0.4, 8), trunkM);
      trunk.position.set(tx, th * 0.2, tz); trunk.castShadow = true;
      R.add(trunk);
      for (const [ox, oy, oz, r] of [[0, th * 0.55, 0, th * 0.28], [0.4, th * 0.42, 0.2, th * 0.18], [-0.35, th * 0.45, -0.15, th * 0.16]] as const) {
        const leaf = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), leafM);
        leaf.position.set(tx + ox, oy, tz + oz); leaf.castShadow = true;
        R.add(leaf);
      }
    }

    // ---- the Dayton bicycle shop (shots 2 + 6c): a brick row house + painted sign + bicycles ----
    const shop = new THREE.Group();
    const shopB = new Batch();
    house(shopB, 0, 30, 0, 10, 8, 7, 2); // yaw 0: the front (+z, door + sign) faces the street/camera at z 44
    shopB.build(shop);
    const sign = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.3, 0.12), new THREE.MeshBasicMaterial({ map: signTex() }));
    sign.position.set(0, 4.6, 34.3); // above the door on the front face (+z), toward the street/camera
    shop.add(sign);
    // bicycles leaning by the shop door (two wheels + frame, merged into 1 mesh)
    const bikeM = twoTone(new THREE.MeshPhongMaterial({ color: "#2a2a30", specular: "#6a6a6a", shininess: 40 }), 0.15);
    const bikeB = new Batch();
    const wheelGeo = new THREE.TorusGeometry(0.34, 0.03, 8, 20);
    for (const bx of [-3.4, 3.2]) {
      const bz = bx < 0 ? 35.6 : 35.9;
      for (const dz of [-0.55, 0.55]) bikeB.add(wheelGeo, bikeM, M4(bx, 0.34, bz + dz, 0, Math.PI / 2, 0));
      bikeB.add(new THREE.BoxGeometry(0.05, 0.05, 1.0), bikeM, M4(bx, 0.55, bz, 0.5, 0, 0));
      bikeB.add(new THREE.BoxGeometry(0.5, 0.04, 0.04), bikeM, M4(bx, 0.95, bz + 0.5));
      bikeB.add(new THREE.BoxGeometry(0.08, 0.04, 0.28), bikeM, M4(bx, 0.9, bz - 0.45));
    }
    bikeB.build(shop);
    this.shopGroup = shop;
    R.add(shop);

    // ---- the starting rail (two wooden rails + cross ties, z -30..6, merged = 1 mesh) ----
    const railM = lam("railWood", () => ({ color: "#8a6a44" }));
    const railB = new Batch();
    for (const x of [-0.9, 0.9]) railB.add(new THREE.BoxGeometry(0.16, 0.12, 36), railM, M4(x, 0.06, -12));
    for (let z = -29; z <= 5; z += 2.2) railB.add(new THREE.BoxGeometry(2.2, 0.06, 0.3), railM, M4(0, 0.03, z));
    railB.build(R);

    // ---- the 1903 Flyer: wood + cloth biplane (wingspan 12.3 m, two wings, front elevator, rear rudder, two pusher props) ----
    const cloth = twoTone(new THREE.MeshPhongMaterial({ color: "#e8ddc0", specular: "#8a8a8a", shininess: 15 }), 0.15);
    const wood = twoTone(new THREE.MeshPhongMaterial({ color: "#7a5a38", specular: "#6a6a6a", shininess: 25 }), 0.15);
    const flyer = new THREE.Group();
    const lowerWing = new THREE.Mesh(new THREE.BoxGeometry(12.3, 0.08, 2.0), cloth);
    lowerWing.position.y = 0.9; lowerWing.castShadow = true; lowerWing.receiveShadow = true;
    flyer.add(lowerWing);
    const upperWing = new THREE.Mesh(new THREE.BoxGeometry(12.3, 0.08, 2.0), cloth);
    upperWing.position.y = 2.7; upperWing.castShadow = true;
    flyer.add(upperWing);
    // woodwork merged: 12 wing struts + 2 elevator supports + 2 skids (1 mesh)
    const woodB = new Batch();
    const strutGeo = new THREE.BoxGeometry(0.08, 1.8, 0.08);
    for (const x of [-5.5, -3.5, -1.5, 1.5, 3.5, 5.5]) for (const z of [-0.8, 0.8])
      woodB.add(strutGeo, wood, M4(x, 1.8, z));
    for (const x of [-1.2, 1.2]) {
      woodB.add(new THREE.BoxGeometry(0.07, 0.8, 0.07), wood, M4(x, 1.5, 3.4));
      woodB.add(new THREE.BoxGeometry(0.12, 0.12, 4.6), wood, M4(x, 0.12, 0));
    }
    woodB.build(flyer);
    // front elevator (double wing at the nose, +z is the direction of flight)
    const elB = new Batch();
    for (const y of [1.1, 1.9]) elB.add(new THREE.BoxGeometry(3.6, 0.06, 0.8), cloth, M4(0, y, 3.4));
    elB.build(flyer);
    // rear rudder: vertical double vane + small horizontal stabiliser
    const rudder = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.3, 0.06), cloth);
    rudder.position.set(0, 2.1, -3.4); rudder.castShadow = true;
    flyer.add(rudder);
    const stab = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.06, 0.7), cloth);
    stab.position.set(0, 1.5, -3.4);
    flyer.add(stab);
    // homemade engine block beside the pilot
    const engine = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.6, 1.0), twoTone(new THREE.MeshPhongMaterial({ color: "#4a4a4a", specular: "#8a8a8a", shininess: 50 }), 0.15));
    engine.position.set(0.9, 1.25, -0.4); engine.castShadow = true;
    flyer.add(engine);
    // two pusher propellers at the rear (spin around their z axis while the engine runs)
    const propGeo = new THREE.BoxGeometry(0.14, 2.6, 0.08);
    this.propL = new THREE.Mesh(propGeo, wood);
    this.propL.position.set(-2.2, 1.8, -2.9);
    this.propR = new THREE.Mesh(propGeo, wood);
    this.propR.position.set(2.2, 1.8, -2.9);
    flyer.add(this.propL, this.propR);
    this.flyer = flyer;
    R.add(flyer);

    // ---- the 1902 glider, leaning on a dune (shot 3 background) ----
    const glider = new THREE.Group();
    const gWing = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.07, 1.8), cloth);
    gWing.castShadow = true;
    glider.add(gWing);
    const gFrame = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 2.2), wood);
    gFrame.position.set(0, -0.4, 0);
    glider.add(gFrame);
    glider.position.set(-9, 1.1, 14); glider.rotation.set(0.2, 0.6, 0.45);
    this.glider = glider;
    R.add(glider);

    // ---- Daniels' tripod camera by the rail (shot 4, merged = 1 mesh) ----
    const legM = twoTone(new THREE.MeshPhongMaterial({ color: "#3a2a1a", specular: "#5a5a5a", shininess: 20 }), 0.15);
    const camB = new Batch();
    const tlegGeo = new THREE.CylinderGeometry(0.04, 0.04, 1.6, 6);
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI * 2;
      camB.add(tlegGeo, legM, M4(5.9 + Math.cos(a) * 0.3, 0.8, 1.5 + Math.sin(a) * 0.3, -Math.sin(a) * 0.35, 0, Math.cos(a) * 0.35));
    }
    camB.add(new THREE.BoxGeometry(0.5, 0.4, 0.35), legM, M4(5.9, 1.75, 1.5));
    camB.build(R);

    // ---- the Smithsonian hall (shot 7, second half only): a dark wall behind the hanging Flyer ----
    const wall = new THREE.Group();
    const wallM = lam("hallWall", () => ({ color: "#3a4250" }));
    const panel = new THREE.Mesh(new THREE.BoxGeometry(34, 15, 1), wallM);
    panel.position.set(0, 7.5, 0); panel.receiveShadow = true;
    wall.add(panel);
    const floorM = lam("hallFloor", () => ({ color: "#6a6258" }));
    const floor = new THREE.Mesh(new THREE.BoxGeometry(34, 0.2, 20), floorM);
    floor.position.set(0, 0.1, 10); floor.receiveShadow = true;
    wall.add(floor);
    wall.position.set(0, 0, -14);
    wall.visible = false;
    this.museumWall = wall;
    R.add(wall);
  }

  /** camera-relative sun, frozen per shot: the shot's mean view direction turned by az toward screen right, lifted by el */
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
    const hx = fx * Math.cos(az) - fz * Math.sin(az), hz = fz * Math.cos(az) + fx * Math.sin(az); // screen right = (-fz, fx)
    v = new THREE.Vector3(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
    this.sunCache.set(id, v);
    return v;
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = SHOTS[id - 1], tau = s.tau(t), m = wrightState(tau), L = LIGHTS[s.light];
    // ---- camera ----
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.2; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK); // sky, clouds and sun sprites live on the no-ink layer but are still rendered
    // ---- light rig: camera-relative sun frozen per shot, two-tone uniforms, shadow fit ----
    const K = LOOK[s.light], sunDir = this.shotSun(id, s, L);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    let Rr = THREE.MathUtils.clamp(dist * 1.15 + 7, 12, 95);
    if (s.light === "golden") Rr = Math.max(Rr, 30);
    this.sun.position.copy(focus).addScaledVector(sunDir, 220); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 480; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    this.fill.intensity = 0; // not used by the two-tone shading
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...LOOK[s.light].bounce); TONE.uSat.value = LOOK[s.light].sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    // ---- sky, fog (colour = horizon colour, linear fogNear -> fogFar), sun disc + halo, clouds, Moon ----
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
    this.moon.visible = id === 8;
    for (let i = 0; i < this.clouds.length; i++) {
      const m2 = this.clouds[i];
      m2.lookAt(cam.position.x, m2.position.y, cam.position.z);
    }
    // ---- the Flyer: shot-aware pose; hidden in Dayton (shot 2); propellers spin while the engine runs ----
    const fl = flyerPoseShot(id, tau);
    this.flyer.visible = id !== 2;
    this.flyer.position.set(fl.x, fl.y, fl.z);
    this.flyer.rotation.set(-fl.pitch, 0, fl.roll);
    const engineOn = (tau >= ROLL_START && tau < FLIGHT_END) || id === 1 || (id === 7 && tau < SMITHSONIAN);
    const spin = engineOn ? t * 22 : 0;
    this.propL.rotation.z = spin; this.propR.rotation.z = -spin;
    // ---- the shop: Dayton only (shots 2 and 6c); the glider: Kitty Hawk only (not in the shop shots) ----
    this.shopGroup.visible = id === 2 || id === 6;
    this.glider.visible = id === 3;
    // ---- the museum hall: only once the Flyer hangs (shot 7, second half) ----
    this.museumWall.visible = id === 7 && tau >= SMITHSONIAN;
    // ---- cast + effects ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const st = stage(id, t, m, { pos: cam.position, right });
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    const tint = s.light === "golden" ? "#ffcf9e" : "#ffffff";
    let ai = 0;
    const used: Actor[] = [];
    for (const p of st.places) {
      const sc2 = p.scale ?? 1;
      if (p.geo !== "swing" && !this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y + 1.1 * sc2, p.z), 3.5))) continue;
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
    return focus;
  }
}
