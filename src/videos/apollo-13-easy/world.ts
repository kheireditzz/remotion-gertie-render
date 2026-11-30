// Apollo 13, April 1970 — EASY-RENDER version (Apollo13Easy, 720x1280, 30 fps, 2436 frames).
// Simplified from Apollo13Short: NO Kenney kit (there was none in space anyway), NO lens blur / DOF,
// NO bloom, MSAA 0, shadow map 1024. Black space with 900 stars, a big cratered Moon, a blue Earth
// with swirls, the gold-and-silver ship with its venting plume and bang flash, the glowing cabin,
// the taped-filter table, Mission Control with its big trajectory screen, and the golden splashdown
// with orange parachutes, bobbing capsule and recovery raft. ~50 world meshes.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Batch, V, lam } from "./build";
import { ctex } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, D0, SHOTS, MOON, MOON_R, EARTH, EARTH_R, camAt, apolloState, ApolloState, V3, smooth, clamp01, ShotDef, BANG, SPLASH } from "./story";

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
const SUN_SHOT: Record<number, { az?: number; el?: number }> = { 2: { az: 120 }, 3: { az: 160 }, 4: { az: 160 }, 5: { az: 160 }, 6: { az: 160 }, 7: { az: 120 } };

/** horizontal quad facing up at height y covering x0..x1, z0..z1 */
function quadUp(x0: number, x1: number, z0: number, z1: number, u: number, v: number, y = 0) {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([x0, y, z1, x1, y, z1, x1, y, z0, x0, y, z1, x1, y, z0, x0, y, z0], 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, u, 0, u, v, 0, 0, u, v, 0, v], 2));
  return g;
}
/** vertical quad facing +z (a wall) at z, covering x0..x1, y0..y1 */
function wallZ(x0: number, x1: number, y0: number, y1: number, z: number) {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([x0, y1, z, x1, y1, z, x1, y0, z, x0, y1, z, x1, y0, z, x0, y0, z], 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 1, 1, 0, 0, 0], 2));
  return g;
}
/** vertical quad facing +x (a side wall) at x, covering z0..z1, y0..y1 */
function wallX(x: number, z0: number, z1: number, y0: number, y1: number) {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([x, y1, z0, x, y1, z1, x, y0, z1, x, y1, z0, x, y0, z1, x, y0, z0], 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute([1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0], 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 1, 1, 0, 0, 0], 2));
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

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight; private fill: THREE.DirectionalLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#0a1428", 25, 600);
  private sunDisc: THREE.Sprite; private sunHalo: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private clouds: THREE.Mesh[] = [];
  private stars: THREE.Points;
  private ship: THREE.Group;
  private moon: THREE.Group;
  private earth: THREE.Group;
  private ventPlume: THREE.Mesh;
  private cabin: THREE.Group;
  private control: THREE.Group;
  private filterRig: THREE.Group;
  private ocean: THREE.Mesh;
  private capsule: THREE.Group;
  private chutes: THREE.Group;
  private raft: THREE.Group;
  private frustum = new THREE.Frustum();
  private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph = new THREE.Sphere();

  constructor() {
    const R = this.root, M: Mats = {};
    // ---- sky + light (day = black space, golden = sunset splashdown) ----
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
    // ---- 4 simple flat clouds (visible only over the ocean, shots 7-8) ----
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
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + 0.5, d = 600;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: cloudTex, transparent: true, opacity: 0.95, depthWrite: false, fog: false }));
      const w = 150 + i * 40;
      m.position.set(Math.cos(a) * d, 130 + i * 35, Math.sin(a) * d); m.scale.set(w, w / 2, 1);
      m.layers.set(NOINK); m.visible = false;
      this.clouds.push(m); R.add(m);
    }
    // ---- stars: fixed points on the sky sphere (space shots only) ----
    {
      const n = 900, pos = new Float32Array(n * 3);
      let seed = 13;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let i = 0; i < n; i++) {
        const th = rnd() * Math.PI * 2, ph = Math.acos(2 * rnd() - 1), r = 950;
        pos[i * 3] = r * Math.sin(ph) * Math.cos(th);
        pos[i * 3 + 1] = r * Math.cos(ph);
        pos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      this.stars = new THREE.Points(g, new THREE.PointsMaterial({ color: "#ffffff", size: 4.5, sizeAttenuation: false, fog: false, transparent: true, opacity: 1.0 }));
      this.stars.frustumCulled = false; this.stars.layers.set(NOINK);
      R.add(this.stars);
    }

    // ---- the Moon: big grey sphere with dark crater patches on its near face (craters merged to 1 mesh) ----
    {
      const moonMat = twoTone(new THREE.MeshPhongMaterial({ color: "#9a9a98", specular: "#5a5a5a", shininess: 8 }), 0.15);
      const moonGroup = new THREE.Group();
      const moon = new THREE.Mesh(new THREE.SphereGeometry(MOON_R, 48, 32), moonMat);
      moon.position.set(...MOON);
      moonGroup.add(moon);
      const craterMat = twoTone(new THREE.MeshPhongMaterial({ color: "#6a6a68", specular: "#4a4a4a", shininess: 5 }), 0.15);
      const craterParts: THREE.BufferGeometry[] = [];
      for (const [cx, cy, cz, cr] of [[-12, -73, -289, 6], [8, -87, -289, 5], [14, -65, -290, 4], [-4, -95, -289, 7], [18, -79, -290, 3.5]] as const) {
        const c = new THREE.SphereGeometry(cr, 16, 12);
        c.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(cx, cy, cz), new THREE.Quaternion(), new THREE.Vector3(1, 1, 0.25)));
        craterParts.push(c);
      }
      moonGroup.add(new THREE.Mesh(mergeGeometries(craterParts)!, craterMat));
      this.moon = moonGroup;
      R.add(moonGroup);
    }
    // ---- Earth: blue marble with white swirls (merged) and a green-brown land patch ----
    {
      const earthMat = twoTone(new THREE.MeshPhongMaterial({ color: "#2a6ac2", specular: "#a0c8e8", shininess: 60 }), 0.15);
      const earthGroup = new THREE.Group();
      const earth = new THREE.Mesh(new THREE.SphereGeometry(EARTH_R, 48, 32), earthMat);
      earth.position.set(...EARTH);
      earthGroup.add(earth);
      const cloudMat = new THREE.MeshBasicMaterial({ color: "#f2f6fa" });
      const cloudParts: THREE.BufferGeometry[] = [];
      for (const [cx, cy, cz, cr] of [[-60, 36, -167, 4], [-48, 26, -168, 3], [-52, 40, -166, 2.5]] as const) {
        const c = new THREE.SphereGeometry(cr, 12, 8);
        c.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(cx, cy, cz), new THREE.Quaternion(), new THREE.Vector3(1.4, 0.5, 0.4)));
        cloudParts.push(c);
      }
      earthGroup.add(new THREE.Mesh(mergeGeometries(cloudParts)!, cloudMat));
      const landMat = twoTone(new THREE.MeshPhongMaterial({ color: "#4a7a3a", specular: "#3a3a3a", shininess: 10 }), 0.15);
      const land = new THREE.Mesh(new THREE.SphereGeometry(5, 16, 12), landMat);
      land.position.set(-58, 28, -167); land.scale.set(1, 0.7, 0.3);
      earthGroup.add(land);
      this.earth = earthGroup;
      R.add(earthGroup);
    }

    // ---- the spacecraft stack (along Z, y ~2): Aquarius gold, Odyssey cone, service module silver ----
    const ship = new THREE.Group();
    const silver = twoTone(new THREE.MeshPhongMaterial({ color: "#c8ccd2", specular: "#e8e8e8", shininess: 70 }), 0.15);
    const silverDark = twoTone(new THREE.MeshPhongMaterial({ color: "#8a8f96", specular: "#b8b8b8", shininess: 50 }), 0.15);
    const gold = twoTone(new THREE.MeshPhongMaterial({ color: "#c9a227", specular: "#f0d060", shininess: 90 }), 0.15);
    const sm = new THREE.Mesh(new THREE.CylinderGeometry(2, 2, 8, 24), silver);
    sm.rotation.x = Math.PI / 2; sm.position.set(0, 2, 2); sm.castShadow = true;
    ship.add(sm);
    const bell = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 1.6, 2.2, 20), silverDark);
    bell.rotation.x = Math.PI / 2; bell.position.set(0, 2, 7);
    ship.add(bell);
    const cm = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 2, 4, 24), silver);
    cm.rotation.x = -Math.PI / 2; cm.position.set(0, 2, -4); cm.castShadow = true;
    ship.add(cm);
    const shield = new THREE.Mesh(new THREE.CylinderGeometry(2, 2, 0.3, 24), silverDark);
    shield.rotation.x = Math.PI / 2; shield.position.set(0, 2, -6.1);
    ship.add(shield);
    const lm = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.6, 4), gold);
    lm.position.set(0, 1.6, -10.5); lm.castShadow = true;
    ship.add(lm);
    const lmTop = new THREE.Mesh(new THREE.BoxGeometry(2, 1.2, 2.4), gold);
    lmTop.position.set(0, 3.5, -10.5);
    ship.add(lmTop);
    // four splayed legs merged to 1 mesh
    {
      const legParts: THREE.BufferGeometry[] = [];
      for (const [sx, sz] of [[-1.4, -1.6], [1.4, -1.6], [-1.4, 1.6], [1.4, 1.6]] as const) {
        const leg = new THREE.CylinderGeometry(0.09, 0.09, 2.6, 6);
        leg.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(sx * 1.15, 0.2, -10.5 + sz),
          new THREE.Quaternion().setFromEuler(new THREE.Euler(sz < 0 ? -0.3 : 0.3, 0, sx < 0 ? 0.35 : -0.35)), new THREE.Vector3(1, 1, 1)));
        legParts.push(leg);
      }
      ship.add(new THREE.Mesh(mergeGeometries(legParts)!, silverDark));
    }
    const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.9, 0.5, 16), silver);
    dish.position.set(1.6, 4.2, 4); dish.rotation.z = -0.6;
    ship.add(dish);
    // venting plume: white cone streaming sideways off the service module, scaled per frame
    const plumeMat = new THREE.MeshBasicMaterial({ color: "#e8f0f8", transparent: true, opacity: 0.55, depthWrite: false });
    this.ventPlume = new THREE.Mesh(new THREE.ConeGeometry(1.1, 6, 16), plumeMat);
    this.ventPlume.rotation.z = -Math.PI / 2; this.ventPlume.position.set(5, 2, 3);
    this.ventPlume.visible = false;
    ship.add(this.ventPlume);
    this.ship = ship;
    R.add(ship);

    // ---- cabin interior set (shots 2-6): floor, walls, ceiling, panel, seats, hatch, canisters ----
    const cabin = new THREE.Group();
    const cb = new Batch();
    M.cabinFloor = lam("cabinFloor", () => ({ color: "#5a6270" }));
    M.cabinWall = lam("cabinWall", () => ({ color: "#8a929e", side: THREE.DoubleSide }));
    M.cabinWallB = lam("cabinWallB", () => ({ color: "#6a7280", side: THREE.DoubleSide }));
    cb.add(quadUp(-6, 6, 34, 46, 6, 6), M.cabinFloor);
    cb.add(wallZ(-6, 6, 0, 4.5, 46), M.cabinWall); // back wall (panel wall)
    cb.add(wallZ(-6, 6, 0, 4.5, 34), M.cabinWallB); // front wall (hatch wall)
    cb.add(wallX(-6, 34, 46, 0, 4.5), M.cabinWallB);
    cb.add(wallX(6, 34, 46, 0, 4.5), M.cabinWallB);
    cb.add(quadUp(-6, 6, 34, 46, 6, 6, 4.5), M.cabinWall); // ceiling
    cb.build(cabin);
    const panelMat = twoTone(new THREE.MeshPhongMaterial({ color: "#2e343c", specular: "#5a5a5a", shininess: 30 }), 0.15);
    const panel = new THREE.Mesh(new THREE.BoxGeometry(7, 1.8, 0.3), panelMat);
    panel.position.set(0, 1.6, 34.3);
    cabin.add(panel);
    // glowing buttons merged to 1 mesh (bright green, reads as a lit panel)
    {
      const btnParts: THREE.BufferGeometry[] = [];
      for (let r = 0; r < 2; r++) for (let k = 0; k < 10; k++)
        btnParts.push(boxAt(0.28, 0.28, 0.06, -2.9 + k * 0.64, 1.95 - r * 0.55, 34.5));
      cabin.add(new THREE.Mesh(mergeGeometries(btnParts)!, new THREE.MeshBasicMaterial({ color: "#3ae06a" })));
    }
    // three seats merged to 1 mesh
    {
      const seatMat = twoTone(new THREE.MeshPhongMaterial({ color: "#4a5a6a", specular: "#5a5a5a", shininess: 20 }), 0.15);
      const seatParts: THREE.BufferGeometry[] = [];
      for (const x of [-2.2, 0, 2.2]) seatParts.push(boxAt(1.1, 0.5, 1.1, x, 0.25, 42.6));
      cabin.add(new THREE.Mesh(mergeGeometries(seatParts)!, seatMat));
    }
    // round hatch on the back wall + oxygen canisters on the side wall
    const hatch = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.15, 24), silverDark);
    hatch.rotation.x = Math.PI / 2; hatch.position.set(0, 2.2, 45.9);
    cabin.add(hatch);
    {
      const canMat = twoTone(new THREE.MeshPhongMaterial({ color: "#c8a020", specular: "#e8d060", shininess: 50 }), 0.15);
      const canParts: THREE.BufferGeometry[] = [];
      for (const [x, z] of [[-5.6, 38], [-5.6, 40.5], [5.6, 38.5]] as const) {
        const can = new THREE.CylinderGeometry(0.28, 0.28, 1.1, 12);
        can.applyMatrix4(new THREE.Matrix4().makeTranslation(x, 0.55, z));
        canParts.push(can);
      }
      cabin.add(new THREE.Mesh(mergeGeometries(canParts)!, canMat));
    }
    this.cabin = cabin;
    R.add(cabin);

    // ---- the taped filter rig: a low table with the square filter box + the round hole (shots 4-6) ----
    const rig = new THREE.Group();
    const tableMat = twoTone(new THREE.MeshPhongMaterial({ color: "#6e4b33", specular: "#5a5a5a", shininess: 15 }), 0.15);
    {
      const tableParts = [boxAt(2.4, 0.12, 1.2, 0, 0.85, 41), boxAt(2.0, 0.85, 0.9, 0, 0.42, 41)];
      rig.add(new THREE.Mesh(mergeGeometries(tableParts)!, tableMat));
    }
    const sqMat = twoTone(new THREE.MeshPhongMaterial({ color: "#9aa0a8", specular: "#c8c8c8", shininess: 40 }), 0.15);
    const sq = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.7, 0.7), sqMat);
    sq.position.set(-0.6, 1.26, 41);
    rig.add(sq);
    const holeMat = new THREE.MeshBasicMaterial({ color: "#101418" });
    const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.1, 20), holeMat);
    hole.rotation.x = Math.PI / 2; hole.position.set(0.6, 1.26, 41);
    rig.add(hole);
    const cardMat = twoTone(new THREE.MeshPhongMaterial({ color: "#b08a4a", specular: "#5a5a5a", shininess: 10 }), 0.15);
    const card = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.06, 0.6), cardMat);
    card.position.set(0, 0.95, 41.35); card.rotation.y = 0.4;
    rig.add(card);
    const bagMat = new THREE.MeshPhongMaterial({ color: "#e8eef2", transparent: true, opacity: 0.65, shininess: 60 });
    const bag = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.4, 0.5), bagMat);
    bag.position.set(0.9, 1.12, 40.7);
    rig.add(bag);
    const tapeMat = twoTone(new THREE.MeshPhongMaterial({ color: "#8a9098", specular: "#c8c8c8", shininess: 50 }), 0.15);
    const tape = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.09, 10, 20), tapeMat);
    tape.position.set(-1.0, 1.05, 40.75); tape.rotation.x = Math.PI / 2;
    rig.add(tape);
    this.filterRig = rig;
    R.add(rig);

    // ---- Mission Control set (shot 5): enclosed room, desks, big screen on the front wall ----
    const control = new THREE.Group();
    const cb2 = new Batch();
    M.ctrlFloor = lam("ctrlFloor", () => ({ color: "#4a4a52" }));
    M.ctrlWall = lam("ctrlWall", () => ({ color: "#7a8290", side: THREE.DoubleSide }));
    M.ctrlWallB = lam("ctrlWallB", () => ({ color: "#5a626e", side: THREE.DoubleSide }));
    cb2.add(quadUp(-7, 7, 74, 92, 7, 9), M.ctrlFloor);
    cb2.add(wallZ(-7, 7, 0, 5, 74), M.ctrlWall); // front wall (screen wall)
    cb2.add(wallZ(-7, 7, 0, 5, 92), M.ctrlWallB); // back wall
    cb2.add(wallX(-7, 74, 92, 0, 5), M.ctrlWallB);
    cb2.add(wallX(7, 74, 92, 0, 5), M.ctrlWallB);
    cb2.add(quadUp(-7, 7, 74, 92, 7, 9, 5), M.ctrlWall);
    cb2.build(control);
    // big screen: bright blue-white board with a simple trajectory arc (dots merged to 1 mesh)
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(9, 3.4), new THREE.MeshBasicMaterial({ color: "#cfe4f2" }));
    screen.position.set(0, 2.6, 74.1);
    control.add(screen);
    {
      const arcParts: THREE.BufferGeometry[] = [];
      for (let k = 0; k < 12; k++) {
        const a = (k / 11) * Math.PI * 0.7;
        arcParts.push(boxAt(0.22, 0.22, 0.05, -3.6 + 7.2 * (k / 11), 1.4 + 1.6 * Math.sin(a), 74.15));
      }
      control.add(new THREE.Mesh(mergeGeometries(arcParts)!, new THREE.MeshBasicMaterial({ color: "#e83a2a" })));
    }
    // console desks + glowing lamps, each row merged to 1 mesh
    {
      const deskMat = twoTone(new THREE.MeshPhongMaterial({ color: "#4a5058", specular: "#6a6a6a", shininess: 25 }), 0.15);
      const deskParts: THREE.BufferGeometry[] = [];
      const lampParts: THREE.BufferGeometry[] = [];
      for (const z of [78, 82]) for (const x of [-2.4, 0, 2.4]) {
        deskParts.push(boxAt(1.6, 0.8, 0.7, x, 0.45, z));
        lampParts.push(boxAt(0.3, 0.12, 0.3, x, 0.95, z));
      }
      control.add(new THREE.Mesh(mergeGeometries(deskParts)!, deskMat));
      control.add(new THREE.Mesh(mergeGeometries(lampParts)!, new THREE.MeshBasicMaterial({ color: "#3ae06a" })));
    }
    // (the control room stays readable with the screen, desks and lamps alone)
    this.control = control;
    R.add(control);

    // ---- splashdown ocean + capsule + parachutes + recovery raft (shots 7-8) ----
    const oceanMat = new THREE.MeshPhongMaterial({ color: "#2e6f8e", specular: "#7a9ab0", shininess: 80, transparent: true, opacity: 0.85 });
    this.ocean = new THREE.Mesh(quadUp(-160, 160, -160, 20, 60, 40, -1), oceanMat);
    this.ocean.receiveShadow = true;
    R.add(this.ocean);
    // whitecaps around the splash zone so the ocean is not a flat sheet
    {
      const capParts: THREE.BufferGeometry[] = [];
      const capGeo = new THREE.SphereGeometry(1, 10, 8);
      for (const [cx, cz, cs] of [[-12, -48, 3], [14, -70, 2.4], [-20, -72, 2.8], [22, -52, 3.2], [0, -80, 2.6], [-8, -40, 2]] as const) {
        const g = capGeo.clone();
        g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(cx, -0.8, cz), new THREE.Quaternion(), new THREE.Vector3(cs, 0.35, cs * 0.7)));
        capParts.push(g);
      }
      const caps = new THREE.Mesh(mergeGeometries(capParts)!, new THREE.MeshLambertMaterial({ color: "#f6fcff", transparent: true, opacity: 0.9 }));
      R.add(caps);
    }
    const capsule = new THREE.Group();
    const capMat = twoTone(new THREE.MeshPhongMaterial({ color: "#c8ccd2", specular: "#e8e8e8", shininess: 70 }), 0.15);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 1.9, 2.2, 20), capMat);
    cap.position.y = 1.1; cap.castShadow = true;
    capsule.add(cap);
    const capTop = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.5, 16), silverDark);
    capTop.position.y = 2.4;
    capsule.add(capTop);
    this.capsule = capsule;
    R.add(capsule);
    // 3 orange parachutes merged to 1 mesh + their lines merged to 1 mesh
    const chutes = new THREE.Group();
    const chuteMat = twoTone(new THREE.MeshPhongMaterial({ color: "#e86a2c", specular: "#f0a060", shininess: 20, side: THREE.DoubleSide }), 0.15);
    {
      const chParts: THREE.BufferGeometry[] = [];
      const lineParts: THREE.BufferGeometry[] = [];
      for (const [x, z] of [[-2.2, 0], [2.2, 0], [0, 2]] as const) {
        const ch = new THREE.ConeGeometry(2.4, 1.8, 16, 1, true);
        ch.applyMatrix4(new THREE.Matrix4().makeTranslation(x, 9, z));
        chParts.push(ch);
        const line = new THREE.CylinderGeometry(0.03, 0.03, 5.5, 4);
        line.applyMatrix4(new THREE.Matrix4().makeTranslation(x * 0.6, 4.2, z * 0.6));
        lineParts.push(line);
      }
      chutes.add(new THREE.Mesh(mergeGeometries(chParts)!, chuteMat));
      chutes.add(new THREE.Mesh(mergeGeometries(lineParts)!, silverDark));
    }
    this.chutes = chutes;
    R.add(chutes);
    const raft = new THREE.Group();
    const raftMat = twoTone(new THREE.MeshPhongMaterial({ color: "#6a6f76", specular: "#8a8a8a", shininess: 20 }), 0.15);
    // deck + mast merged to 1 mesh (same material) so the raft stays cheap
    const raftParts: THREE.BufferGeometry[] = [boxAt(8, 0.3, 3.5, 0, -0.75, 0)];
    const mastGeo = new THREE.CylinderGeometry(0.08, 0.08, 2.2, 8);
    mastGeo.applyMatrix4(new THREE.Matrix4().makeTranslation(-3, 0.4, 0));
    raftParts.push(mastGeo);
    raft.add(new THREE.Mesh(mergeGeometries(raftParts)!, raftMat));
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.14, 8, 16), new THREE.MeshBasicMaterial({ color: "#e86a2c" }));
    ring.position.set(2.5, -0.5, 0); ring.rotation.x = Math.PI / 2;
    raft.add(ring);
    raft.position.set(0, 0, -57.5);
    this.raft = raft;
    R.add(raft);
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
    const m = apolloState(tau), L = LIGHTS[s.light];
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
    // ---- sky, fog, sun disc + halo, clouds, stars ----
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
    const overOcean = id >= 7;
    this.stars.visible = !overOcean;
    for (let i = 0; i < this.clouds.length; i++) {
      const m2 = this.clouds[i];
      m2.lookAt(cam.position.x, m2.position.y, cam.position.z);
      m2.visible = overOcean;
    }
    // ---- Earth and the Moon belong to space: never over the golden ocean (shot 7-8) ----
    this.moon.visible = id <= 6;
    this.earth.visible = id <= 6;
    // ---- spacecraft: shudder while venting; the plume streams while the tanks empty ----
    this.ship.rotation.z = Math.sin(t * 37) * 0.02 * m.shake;
    this.ship.position.y = Math.sin(t * 29) * 0.05 * m.shake;
    this.ventPlume.visible = m.vent > 0.02;
    if (this.ventPlume.visible) {
      const pm = this.ventPlume.material as THREE.MeshBasicMaterial;
      pm.opacity = 0.55 * m.vent;
      this.ventPlume.scale.set(1, 0.4 + m.vent, 1);
    }
    // ---- sets by shot ----
    this.cabin.visible = id === 2 || id === 3 || id === 4 || id === 5 || id === 6;
    this.filterRig.visible = id === 4 || id === 5 || id === 6;
    this.control.visible = id === 5;
    this.ocean.visible = overOcean;
    this.raft.visible = id === 8;
    // ---- capsule + parachutes: descend under the chutes, bob after the splash ----
    const bob = tau >= SPLASH ? Math.sin((tau - SPLASH) * 1.4) * 0.25 : 0;
    this.capsule.position.set(0, -1 + m.capsuleY + bob, -60);
    this.capsule.visible = overOcean;
    this.chutes.position.set(0, -1 + m.capsuleY + bob, -60);
    this.chutes.visible = overOcean && m.chute > 0.02 && tau < SPLASH + 2; // after the splash the canopies are in the water
    if (this.chutes.visible) this.chutes.scale.setScalar(Math.max(0.05, m.chute));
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
