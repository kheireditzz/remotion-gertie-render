// Kitty Hawk, North Carolina 1903 + the Dayton bicycle shop: sand dunes, the ocean, Kill Devil Hill,
// the 1903 Flyer (wood + cloth biplane) on its wooden starting rail, the 1902 glider, bicycles and a
// tripod camera. One three.js scene posed per frame from the story timeline (story.ts). update(id, f,
// camera) poses everything for shot `id` at frame f (pure function of id + f). Reuses the bridge short's
// sky / light / cloud machinery.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { staticFile } from "remotion";
import { Batch, V, lam, house, prop, Kit, kitClone } from "./build";
import { ctex, cloudHD } from "./paint";
import { Pen } from "./toon";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, D0, SHOTS, ROLL_START, LIFTOFF, FLIGHT_END, SMITHSONIAN, camAt, wrightState, flyerPoseShot, WrightState, V3, smooth, clamp01, FOREGROUND, ShotDef } from "./story";

// ---------------- assets ----------------
const KENNEY = ["tree_oak", "tree_default", "tree_detailed", "tree_fat", "tree_cone", "tree-high-round", "tree", "plant_bushLarge", "plant_bushDetailed",
  "plant_bush", "hedge", "flower_redA", "flower_yellowA", "flower_purpleA", "grass_large", "grass", "lily_large", "lantern", "cart", "stall-red",
  "stall-green", "stall-bench", "banner-red", "banner-green", "windmill", "canoe"];
let kitP: Promise<Kit> | null = null;
export const loadKit = () => {
  if (!kitP) {
    const loader = new GLTFLoader();
    kitP = Promise.all(KENNEY.map((n) => loader.loadAsync(staticFile(`bridge/kenney/${n}.glb`)).then((g) => [n, g.scene] as const).catch(() => [n, null] as const)))
      .then((list) => Object.fromEntries(list.filter((e) => e[1]).map(([n, s]) => [n, s!])) as Kit);
  }
  return kitP;
};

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
/** the shop sign: painted boards, unlit so it stays readable (see skill: signs lit by a side sun go grey-blue) */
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
  private cloudMaps: Record<"day" | "golden", THREE.Texture[]>;
  private fgs: { o: THREE.Object3D; a: number; b: number }[] = [];
  private clouds: THREE.Mesh[] = [];
  private flyer: THREE.Group; private propL: THREE.Mesh; private propR: THREE.Mesh;
  private glider: THREE.Group; private shopGroup: THREE.Group; private museumWall: THREE.Group;
  private frustum = new THREE.Frustum();
  private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph = new THREE.Sphere();

  constructor(kit: Kit) {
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
    this.sun.shadow.mapSize.set(4096, 4096);
    this.fill = new THREE.DirectionalLight("#9fb8ff", 0.35);
    R.add(this.hemi, this.sun, this.sun.target, this.fill, this.fill.target);
    this.cloudMaps = { day: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.day.cloud)), golden: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.golden.cloud)) };
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + 0.3, d = 620 + (i % 3) * 60;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.cloudMaps.day[i % 4], color: new THREE.Color(1.1, 1.1, 1.1), transparent: true, depthWrite: false, fog: false }));
      const w = 130 + (i % 4) * 30;
      m.position.set(Math.cos(a) * d, 120 + (i % 4) * 38, Math.sin(a) * d); m.scale.set(w, w / 2, 1);
      m.layers.set(NOINK);
      this.clouds.push(m); R.add(m);
    }

    // ---- ground: sand everywhere, the ocean at the far -z end ----
    const b = new Batch();
    const sandM = lam("sand", () => ({ map: sandTex() }));
    M.sand = sandM;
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
      [14, 62, 17, 6, 13], [-16, 58, 13, 4.5, 10], [38, -52, 12, 4, 10], [-42, -20, 13, 4.5, 10],
    ];
    for (const [x, z, rx, h, rz] of duneDefs) {
      const d = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), duneM);
      d.scale.set(rx, h, rz); d.position.set(x, -0.4, z);
      d.castShadow = true; d.receiveShadow = true;
      R.add(d);
    }
    // beach grass tufts on the dune slopes (Kenney kit, recoloured by build.ts)
    for (const [x, z] of [[12, -22], [28, -38], [-18, -40], [24, 12], [-24, 16], [8, 54], [-10, 50]] as const)
      prop(b, kit, "grass_large", x, D0, z, 1.6, x * 0.7);
    b.build(R);

    // ---- the Dayton bicycle shop (shot 2 + 6c): a brick row house + painted sign + bicycles ----
    const shop = new THREE.Group();
    const shopB = new Batch();
    house(shopB, 0, 30, 0, 10, 8, 7, 2); // yaw 0: the front (+z, door + sign) faces the street/camera at z 44
    shopB.build(shop);
    const sign = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.3, 0.12), new THREE.MeshBasicMaterial({ map: signTex() }));
    sign.position.set(0, 4.6, 34.3); // above the door on the front face (+z), toward the street/camera
    shop.add(sign);
    // bicycles leaning by the shop door (two wheels + frame, built from primitives)
    const bikeM = twoTone(new THREE.MeshPhongMaterial({ color: "#2a2a30", specular: "#6a6a6a", shininess: 40 }), 0.15);
    const mkBike = (x: number, z: number, yaw: number) => {
      const bike = new THREE.Group();
      const wheel = new THREE.TorusGeometry(0.34, 0.03, 8, 20);
      for (const dz of [-0.55, 0.55]) {
        const w = new THREE.Mesh(wheel, bikeM);
        w.position.set(0, 0.34, dz); w.rotation.y = Math.PI / 2;
        bike.add(w);
      }
      const frame = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 1.0), bikeM);
      frame.position.set(0, 0.55, 0); frame.rotation.x = 0.5;
      bike.add(frame);
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.04, 0.04), bikeM);
      bar.position.set(0, 0.95, 0.5);
      bike.add(bar);
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.04, 0.28), bikeM);
      seat.position.set(0, 0.9, -0.45);
      bike.add(seat);
      bike.position.set(x, 0, z); bike.rotation.y = yaw;
      bike.traverse((o) => { if (o instanceof THREE.Mesh) { o.castShadow = true; } });
      return bike;
    };
    shop.add(mkBike(-3.4, 35.6, 0.4), mkBike(3.2, 35.9, -0.5)); // leaning by the door, in front of the shop
    this.shopGroup = shop;
    R.add(shop);

    // ---- the starting rail (two wooden rails + cross ties, z -30..6) ----
    const railM = lam("railWood", () => ({ color: "#8a6a44" }));
    for (const x of [-0.9, 0.9]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 36), railM);
      rail.position.set(x, 0.06, -12); rail.castShadow = true; rail.receiveShadow = true;
      R.add(rail);
    }
    for (let z = -29; z <= 5; z += 2.2) {
      const tie = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.06, 0.3), railM);
      tie.position.set(0, 0.03, z);
      R.add(tie);
    }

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
    for (const x of [-5.5, -3.5, -1.5, 1.5, 3.5, 5.5]) for (const z of [-0.8, 0.8]) {
      const strut = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.8, 0.08), wood);
      strut.position.set(x, 1.8, z);
      flyer.add(strut);
    }
    // front elevator (double wing at the nose, +z is the direction of flight)
    for (const y of [1.1, 1.9]) {
      const el = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.06, 0.8), cloth);
      el.position.set(0, y, 3.4); el.castShadow = true;
      flyer.add(el);
    }
    for (const x of [-1.2, 1.2]) {
      const s2 = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.8, 0.07), wood);
      s2.position.set(x, 1.5, 3.4);
      flyer.add(s2);
    }
    // rear rudder: vertical double vane + small horizontal stabiliser
    const rudder = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.3, 0.06), cloth);
    rudder.position.set(0, 2.1, -3.4); rudder.castShadow = true;
    flyer.add(rudder);
    const stab = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.06, 0.7), cloth);
    stab.position.set(0, 1.5, -3.4);
    flyer.add(stab);
    // skids
    for (const x of [-1.2, 1.2]) {
      const skid = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 4.6), wood);
      skid.position.set(x, 0.12, 0); skid.castShadow = true;
      flyer.add(skid);
    }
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

    // ---- Daniels' tripod camera by the rail (shot 4) ----
    const cam3 = new THREE.Group();
    const legM = twoTone(new THREE.MeshPhongMaterial({ color: "#3a2a1a", specular: "#5a5a5a", shininess: 20 }), 0.15);
    for (let k = 0; k < 3; k++) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.6, 6), legM);
      const a = (k / 3) * Math.PI * 2;
      leg.position.set(Math.cos(a) * 0.3, 0.8, Math.sin(a) * 0.3);
      leg.rotation.z = Math.cos(a) * 0.35; leg.rotation.x = -Math.sin(a) * 0.35;
      cam3.add(leg);
    }
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.4, 0.35), legM);
    box.position.set(0, 1.75, 0); box.castShadow = true;
    cam3.add(box);
    cam3.position.set(5.9, 0, 1.5);
    R.add(cam3);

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

    // the CAM agent's near framing objects: built once, never passed through the sight-line filter, toggled per frame
    for (const fg of FOREGROUND) {
      const o = kitClone(kit, fg.kit, fg.s ?? 1);
      if (!o) continue;
      o.position.set(...fg.pos); o.rotation.y = fg.yaw ?? 0; o.visible = false;
      this.fgs.push({ o, a: fg.a, b: fg.b }); R.add(o);
    }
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
    // ---- light rig (lighting.md 9.4): camera-relative sun frozen per shot, two-tone uniforms, shadow fit ----
    const K = LOOK[s.light], sunDir = this.shotSun(id, s, L);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    let Rr = THREE.MathUtils.clamp(dist * 1.15 + 7, 12, 95);
    if (s.light === "golden") Rr = Math.max(Rr, 30); // el 7: 2 m cards throw ~16 m shadows, dunes much longer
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
      const m2 = this.clouds[i], mat = m2.material as THREE.MeshBasicMaterial;
      m2.lookAt(cam.position.x, m2.position.y, cam.position.z);
      mat.map = this.cloudMaps[s.light][i % 4];
    }
    // ---- foreground framing objects: inside their frames AND their own shot (so a crossfade layer never shows them) ----
    for (const g of this.fgs) g.o.visible = f >= g.a && f < g.b && g.a < s.b && g.b > s.a;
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
      if (a.mat.emissiveMap) a.mat.emissive.set(tint); // legacy emissive card until the CHAR agent's cardShade lands
      a.mesh.castShadow = L.actorShadow; // day: soft contact blobs instead (CHAR agent)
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
