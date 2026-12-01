// Commercial Street, Boston 1919: a cobblestone street, brick row houses, the giant steel molasses tank
// (50 ft tall, 90 ft across) at the harbour end, and the flood that follows it. One three.js scene posed
// per frame from the story timeline (story.ts). update(id, f, camera) poses everything for shot `id` at
// frame f (pure function of id + f). Reuses the bridge short's sky / light / cloud / town machinery.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { staticFile } from "remotion";
import { Batch, V, lam, house, prop, Kit, kitClone } from "./build";
import { ctex, cobbleHD, stoneHD, cloudHD } from "./paint";
import { Pen } from "./toon";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, D0, SHOTS, TANK, TANK_R, TANK_H, SNAP, camAt, molassesState, MolassesState, V3, smooth, clamp01, FOREGROUND, ShotDef } from "./story";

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

// ---------------- molasses texture ----------------
const molassesTex = () => ctex("molasses", 512, 512, (g, r) => {
  g.fillStyle = "#3d1e08"; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 60; k++) {
    const x = r() * 512, y = r() * 512, rad = 12 + r() * 46;
    g.strokeStyle = r() < 0.5 ? "rgba(122,74,34,0.35)" : "rgba(20,8,2,0.4)";
    g.lineWidth = 4 + r() * 10; g.lineCap = "round";
    g.beginPath(); g.arc(x, y, rad, r() * 6.28, r() * 6.28 + 1.5 + r() * 3); g.stroke();
  }
  for (let k = 0; k < 40; k++) {
    g.fillStyle = "rgba(190,130,60,0.25)";
    g.beginPath(); g.arc(r() * 512, r() * 512, 2 + r() * 6, 0, 7); g.fill();
  }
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
const SUN_SHOT: Record<number, { az?: number; el?: number }> = { 2: { az: 120 }, 3: { az: 160 }, 4: { az: 160 }, 5: { az: 160 }, 6: { az: 160 }, 7: { az: 160 }, 8: { az: 160 }, 11: { az: 160 } }; // az 160 puts the sun behind the camera so the tank face (and the characters in front of it) is lit, not in shade
const smokeTex = () => ctex("smoke", 256, 256, (g) => {
  const p = new Pen(g);
  for (const [x, y, r, c] of [[90, 150, 60, "#8f8d96"], [150, 120, 70, "#a3a1aa"], [170, 165, 55, "#8f8d96"], [120, 100, 50, "#b4b2ba"]] as const) p.ell(x, y, r, r * 0.85, c, 0);
});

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
  private sunDisc: THREE.Sprite; private sunHalo: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private cloudMaps: Record<"day" | "golden", THREE.Texture[]>;
  private fgs: { o: THREE.Object3D; a: number; b: number }[] = [];
  private clouds: THREE.Mesh[] = [];
  private smoke: { m: THREE.Mesh; mat: THREE.MeshLambertMaterial; top: V3; k: number }[] = [];
  private tankGroup: THREE.Group; private brokenGroup: THREE.Group;
  private floodMesh: THREE.Mesh; private waveMesh: THREE.Mesh;
  private streetcar: THREE.Group;
  private courtGroup: THREE.Group; private deskGroup: THREE.Group;
  private barrelGroup: THREE.Group; private dough: THREE.Mesh; private ladle: THREE.Group; private honeyTop: THREE.Mesh;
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
    this.hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 1.1);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.6);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(1024, 1024);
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

    // ---- ground: cobble street, stone sidewalks, dark ground beyond the houses ----
    const b = new Batch();
    M.cobble = lam("cobbleHD", () => ({ map: cobbleHD() }));
    M.stone = lam("stoneHD", () => ({ map: stoneHD("stoneHD") }));
    M.dark = lam("darkGround", () => ({ color: "#8a7a68" }));
    M.harbour = lam("harbour", () => ({ color: "#2e6f8e" }));
    b.add(quadUp(-7, 7, -31, 105, 7, 34), M.cobble); // Commercial Street
    b.add(quadUp(-10.5, -7, -31, 105, 1.75, 34), M.stone); // sidewalks
    b.add(quadUp(7, 10.5, -31, 105, 1.75, 34), M.stone);
    b.add(quadUp(-300, 300, -31, 105, 150, 34, -0.06), M.dark); // ground under the houses (peeks out at the edges)
    b.add(quadUp(-300, 300, -95, -58, 150, 9, -0.5), M.harbour); // Boston Harbor behind the tank
    b.add(quadUp(-300, 300, 105, 300, 150, 48, -0.06), M.dark); // ground past the far end
    // ---- row houses along both sides of the street (fronts face the street) ----
    const heights = [7, 8.4, 9.8];
    for (const side of [-1, 1]) {
      let z = -28, i = 0;
      while (z < 100) {
        const w = 7 + (i % 3) * 1, h = heights[i % 3];
        house(b, side * 11.5, z + w / 2, side < 0 ? Math.PI / 2 : -Math.PI / 2, w, 8, h, (i * 3 + (side < 0 ? 1 : 4)) % 8);
        z += w + 0.3; i++;
      }
    }
    // houses across the far end of the street
    for (let x = -14, k = 0; x < 16; x += 8, k++) house(b, x + 4, 104, Math.PI, 8, 8, heights[k % 3], (x + 16) % 8);
    // street dressing: lanterns on the sidewalks, a market stall and carts mid-street, trees past the far end
    for (const side of [-1, 1]) for (let z = -20; z <= 90; z += 22) prop(b, kit, "lantern", side * 8.6, D0, z, 2.8);
    prop(b, kit, "stall-red", -8.2, D0, 38, 3.0, Math.PI / 2);
    prop(b, kit, "stall-green", 8.2, D0, 52, 3.0, -Math.PI / 2);
    prop(b, kit, "cart", -6.5, D0, 60, 2.0, 0.8);
    prop(b, kit, "tree_oak", -16, D0, 96, 9, 1.2);
    prop(b, kit, "tree_default", 17, D0, 92, 8.5, 2.4);
    prop(b, kit, "tree_fat", -18, D0, 70, 8, 0.6);
    b.build(R);

    // barrels being rolled to the tank (shot 5)
    const bblMat = lam("barrelWood", () => ({ color: "#8a5a3c" }));
    for (const [x, z, yaw] of [[-4, -28, 0.3], [-5.5, -26, 1.2], [4, -27, 0.7]] as const) {
      const bbl = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 1.0, 14), bblMat);
      bbl.position.set(x, 0.5, z); bbl.rotation.z = Math.PI / 2; bbl.rotation.y = yaw;
      bbl.castShadow = true; bbl.receiveShadow = true;
      R.add(bbl);
    }

    // ---- the tank (intact) ----
    const steel = twoTone(new THREE.MeshPhongMaterial({ color: "#8a8580", specular: "#9a9a9a", shininess: 40 }), 0.15);
    const steelDark = twoTone(new THREE.MeshPhongMaterial({ color: "#4a4642", specular: "#6a6a6a", shininess: 30 }), 0.15);
    const leakMat = twoTone(new THREE.MeshLambertMaterial({ color: "#6a3a1a" }), 0.15);
    const tank = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CylinderGeometry(TANK_R, TANK_R, TANK_H, 48, 1, false), steel);
    body.position.y = TANK_H / 2; body.castShadow = true; body.receiveShadow = true;
    tank.add(body);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(TANK_R + 0.3, 3, 48), steelDark);
    roof.position.y = TANK_H + 1.5; roof.castShadow = true;
    tank.add(roof);
    for (const y of [3, 7.5, 12]) {
      const band = new THREE.Mesh(new THREE.TorusGeometry(TANK_R + 0.06, 0.09, 8, 48), steelDark);
      band.rotation.x = Math.PI / 2; band.position.y = y;
      tank.add(band);
    }
    // rivet dots along the bands, front face (the tank is riveted steel — the CU must show rivets)
    const rivetGeo = new THREE.SphereGeometry(0.12, 8, 6);
    for (const y of [3, 7.5, 12]) for (let d = -55; d <= 55; d += 7.5) {
      const a = THREE.MathUtils.degToRad(d);
      const rv = new THREE.Mesh(rivetGeo, steelDark);
      rv.position.set(TANK_R * Math.sin(a), y, TANK_R * Math.cos(a));
      tank.add(rv);
    }
    // leak streaks down the near face (the tank leaked from day one)
    for (const [x, h] of [[-3.2, 2.5], [-1.1, 3], [1.6, 2], [3.4, 2.5]] as const) {
      const st = new THREE.Mesh(new THREE.BoxGeometry(0.2, h, 0.08), leakMat);
      st.position.set(x, h / 2 + 0.5, TANK_R + 0.02);
      tank.add(st);
    }
    // manhole cover near the base (where the failure started)
    const mh = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.4, 0.25), steelDark);
    mh.position.set(-2, 1.1, TANK_R + 0.05);
    tank.add(mh);
    // ladder up the near face
    for (const s of [-0.35, 0.35]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, TANK_H - 1, 0.08), steelDark);
      rail.position.set(6 + s, (TANK_H - 1) / 2 + 0.5, TANK_R + 0.12);
      tank.add(rail);
    }
    tank.position.set(TANK[0], TANK[1], TANK[2]);
    this.tankGroup = tank;
    R.add(tank);

    // ---- the broken tank: base ring + 7 torn panels scattered by the blast ----
    const broken = new THREE.Group();
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(TANK_R, TANK_R, 1.1, 48, 1, true), steel);
    ring.position.y = 0.55;
    broken.add(ring);
    const panelDefs: [number, number, number, number, number][] = [
      // x, z, yaw, tilt, size
      [-16, -38, 0.6, 0.5, 4.5], [15, -40, -0.9, 0.7, 4], [-8, -30, 1.8, 0.3, 3.5],
      [12, -32, 2.4, 0.9, 4.2], [-19, -48, 0.2, 0.4, 3.8], [18, -52, -1.6, 0.6, 4.4], [2, -28, 0.9, 0.2, 3.2],
    ];
    for (const [x, z, yaw, tilt, s] of panelDefs) {
      const p = new THREE.Mesh(new THREE.BoxGeometry(s, s * 0.7, 0.14), steelDark);
      p.position.set(x, 0.4, z); p.rotation.set(tilt, yaw, tilt * 0.6);
      p.castShadow = true; p.receiveShadow = true;
      broken.add(p);
    }
    // the 2.5-ton piece, thrown 55 m down the street
    const big = new THREE.Mesh(new THREE.BoxGeometry(4.5, 3, 0.16), steel);
    big.position.set(6, 0.5, 24); big.rotation.set(0.25, 0.8, 0.35); big.castShadow = true;
    broken.add(big);
    broken.position.set(TANK[0], TANK[1], TANK[2]);
    broken.visible = false;
    this.brokenGroup = broken;
    R.add(broken);

    // ---- the flood: glossy molasses plane + advancing wave front ----
    const molM = twoTone(new THREE.MeshPhongMaterial({ color: "#ffffff", map: molassesTex(), specular: "#8a5a2a", shininess: 90 }), 0.15);
    const waveM = twoTone(new THREE.MeshPhongMaterial({ color: "#5a2e10", specular: "#a06a30", shininess: 110 }), 0.15);
    this.floodMesh = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), molM);
    this.floodMesh.castShadow = false; this.floodMesh.receiveShadow = true; this.floodMesh.visible = false;
    R.add(this.floodMesh);
    this.waveMesh = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 18), waveM);
    this.waveMesh.castShadow = true; this.waveMesh.visible = false;
    R.add(this.waveMesh);

    // ---- the tipped streetcar ----
    const car = new THREE.Group();
    const carBody = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.4, 7), twoTone(new THREE.MeshPhongMaterial({ color: "#7a2a22", specular: "#8a8a8a", shininess: 30 }), 0.15));
    carBody.position.y = 1.6; carBody.castShadow = true; carBody.receiveShadow = true;
    car.add(carBody);
    const carRoof = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.3, 7.2), twoTone(new THREE.MeshPhongMaterial({ color: "#3a2a22", specular: "#5a5a5a", shininess: 20 }), 0.15));
    carRoof.position.y = 2.95;
    car.add(carRoof);
    const winM = new THREE.MeshBasicMaterial({ color: "#cfe0ea" });
    for (const s of [-1, 1]) for (let k = 0; k < 4; k++) {
      const w = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.9, 1.1), winM);
      w.position.set(s * 1.32, 1.9, -2.4 + k * 1.6);
      car.add(w);
    }
    for (const [x, z] of [[-1.1, -2.6], [1.1, -2.6], [-1.1, 2.6], [1.1, 2.6]] as const) {
      const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.2, 12), steelDark);
      wh.rotation.z = Math.PI / 2; wh.position.set(x, 0.45, z);
      car.add(wh);
    }
    car.position.set(2.5, 0, 12);
    this.streetcar = car;
    R.add(car);

    // ---- courthouse facade (shots 12-13 only) ----
    const court = new THREE.Group();
    const stoneM = lam("courtStone", () => ({ map: stoneHD("courtHD", ["#c9bfa8", "#bfb49c", "#d1c6ae", "#b5a98d"], "#958776") }));
    const facade = new THREE.Mesh(new THREE.BoxGeometry(18, 10, 2), stoneM);
    facade.position.set(0, 5, 0); facade.castShadow = true; facade.receiveShadow = true;
    court.add(facade);
    const entab = new THREE.Mesh(new THREE.BoxGeometry(19, 1, 2.4), stoneM);
    entab.position.set(0, 10.5, 0);
    court.add(entab);
    for (const x of [-6, -2, 2, 6]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.55, 9, 12), stoneM);
      col.position.set(x, 4.5, 1.4); col.castShadow = true;
      court.add(col);
    }
    for (let k = 0; k < 3; k++) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(14 - k * 1.5, 0.35, 3 - k * 0.5), stoneM);
      step.position.set(0, 0.17 + k * 0.35, 2.2 - k * 0.25);
      court.add(step);
    }
    court.position.set(0, 0, 16);
    court.visible = false;
    this.courtGroup = court;
    R.add(court);

    // ---- engineer's desk (shot 13 only) ----
    const desk = new THREE.Group();
    const woodM = lam("deskWood", () => ({ color: "#6e4b33" }));
    const top = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.12, 1.2), woodM);
    top.position.y = 0.95; top.castShadow = true;
    desk.add(top);
    for (const [x, z] of [[-1.05, -0.45], [1.05, -0.45], [-1.05, 0.45], [1.05, 0.45]] as const) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.95, 0.12), woodM);
      leg.position.set(x, 0.48, z);
      desk.add(leg);
    }
    const plans = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.03, 1.0), new THREE.MeshBasicMaterial({ color: "#f2ecd8" }));
    plans.position.set(0, 1.03, 0); plans.rotation.y = 0.15;
    desk.add(plans);
    desk.position.set(0, 0, 18);
    desk.visible = false;
    this.deskGroup = desk;
    R.add(desk);

    // ---- barrel with dough bowl (shot 6) / honey ladle (shot 11) ----
    const barrel = new THREE.Group();
    const barrelM = lam("barrelWood", () => ({ color: "#8a5a3c" }));
    const bbl = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 1.0, 14), barrelM);
    bbl.position.y = 0.5; bbl.castShadow = true;
    barrel.add(bbl);
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.26, 0.28, 14), lam("bowlCream", () => ({ color: "#e8dcc0" })));
    bowl.position.y = 1.14;
    barrel.add(bowl);
    this.dough = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 12), lam("dough", () => ({ color: "#f0dcb0" })));
    this.dough.position.y = 1.32; this.dough.scale.set(1, 0.7, 1);
    barrel.add(this.dough);
    const ladle = new THREE.Group();
    const spoonM = lam("ladleWood", () => ({ color: "#a8724a" }));
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.7, 0.07), spoonM);
    handle.position.y = 0.35; handle.rotation.z = 0.5;
    ladle.add(handle);
    const cup = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), spoonM);
    cup.position.set(0.18, 0.05, 0); cup.scale.set(1, 0.5, 1);
    ladle.add(cup);
    const drip = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.07, 0.7, 8), lam("honey", () => ({ color: "#d9a441" })));
    drip.position.set(0.18, -0.35, 0);
    ladle.add(drip);
    // golden honey surface in the bowl (shot 11 only — the bowl is full of honey, not empty)
    const honeyTop = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.05, 14), lam("honeyTop", () => ({ color: "#d9a441" })));
    honeyTop.position.y = 1.26;
    barrel.add(honeyTop);
    this.honeyTop = honeyTop;
    ladle.position.set(0, 1.5, 0);
    this.ladle = ladle;
    barrel.add(ladle);
    barrel.position.set(0, 0, -25.5);
    barrel.visible = false;
    this.barrelGroup = barrel;
    R.add(barrel);

    // ---- chimney smoke ----
    const smokeT = smokeTex();
    for (const [top, n] of [[[-11, 11.5, -10], 6], [[11, 11.5, 30], 6]] as const)
      for (let k = 0; k < n; k++) {
        const mat = new THREE.MeshLambertMaterial({ map: smokeT, transparent: true, depthWrite: false });
        const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
        m.layers.set(NOINK);
        this.smoke.push({ m, mat, top: top as unknown as V3, k: k / n }); R.add(m);
      }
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
    const t = f / FPS, s = SHOTS[id - 1], tau = s.tau(t), m = molassesState(tau), L = LIGHTS[s.light];
    // ---- camera ----
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.2; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK); // sky, clouds, smoke and sun sprites live on the no-ink layer but are still rendered
    // ---- light rig (lighting.md 9.4): camera-relative sun frozen per shot, two-tone uniforms, shadow fit ----
    const K = LOOK[s.light], sunDir = this.shotSun(id, s, L);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    let Rr = THREE.MathUtils.clamp(dist * 1.15 + 7, 12, 95);
    if (s.light === "golden") Rr = Math.max(Rr, 30); // el 7: 2 m cards throw ~16 m shadows, houses much longer
    this.sun.position.copy(focus).addScaledVector(sunDir, 220); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 480; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    this.fill.intensity = 0; // not used by the two-tone shading
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...LOOK[s.light].bounce); TONE.uSat.value = LOOK[s.light].sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    // ---- sky, fog (colour = horizon colour, linear fogNear -> fogFar), sun disc + halo, clouds ----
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
      const m2 = this.clouds[i], mat = m2.material as THREE.MeshBasicMaterial;
      m2.lookAt(cam.position.x, m2.position.y, cam.position.z);
      mat.map = this.cloudMaps[s.light][i % 4];
    }
    // ---- foreground framing objects: inside their frames AND their own shot (so a crossfade layer never shows them) ----
    for (const g of this.fgs) g.o.visible = f >= g.a && f < g.b && g.a < s.b && g.b > s.a;
    // ---- tank: intact until the burst, then the broken ring + panels; groan shake while pressure climbs ----
    this.tankGroup.visible = !m.broken;
    this.brokenGroup.visible = m.broken;
    if (!m.broken) {
      const sh = m.groan * 0.03 * Math.sin(t * 28);
      this.tankGroup.position.x = TANK[0] + sh;
      this.tankGroup.rotation.z = m.groan * 0.002 * Math.sin(t * 23);
    }
    // ---- flood plane + wave front ----
    const len = Math.max(0, m.waveZ - (-31));
    this.floodMesh.visible = m.floodY > 0.01 && len > 0.1;
    if (this.floodMesh.visible) {
      this.floodMesh.scale.set(14, Math.max(0.06, m.floodY), len);
      this.floodMesh.position.set(0, m.floodY / 2, -31 + len / 2);
    }
    const waveLive = tau >= SNAP && tau < SNAP + 9;
    this.waveMesh.visible = waveLive;
    if (waveLive) {
      const u = clamp01((tau - SNAP) / 8);
      this.waveMesh.scale.set(7.5, 4.0 * (1 - 0.45 * u), 2.0);
      this.waveMesh.position.set(0, m.floodY + 1.0, m.waveZ);
    }
    // ---- streetcar: tipped once the wave reaches it (z = 12) ----
    const tip = tau < 230 ? clamp01((m.waveZ - 12) / 10) : 0; // streetcar back upright once the street is cleaned up (tau 230+, hidden by the crossfade to the court)
    this.streetcar.visible = id !== 10 && id < 12; // hidden in shot 10 (the deadpan lens stands right beside it — its sunlit roof filled the frame as a white wedge) and after the cleanup (12+)
    this.streetcar.rotation.z = 0.45 * tip;
    this.streetcar.position.x = 2.5 + 1.4 * tip;
    this.streetcar.position.y = 0.3 * tip;
    // ---- set pieces per shot ----
    this.courtGroup.visible = id === 12;
    this.deskGroup.visible = id === 13;
    this.barrelGroup.visible = id === 6 || id === 11;
    if (id === 6) { // dough rises like bread: grows through the ferment chapter
      const u = smooth((tau - 99.55) / 8);
      this.dough.visible = true; this.ladle.visible = false; this.honeyTop.visible = false;
      this.dough.scale.set(1 + 0.7 * u, 0.7 + 0.6 * u, 1 + 0.7 * u);
      this.dough.position.y = 1.32 + 0.15 * u;
    } else if (id === 11) {
      this.dough.visible = false; this.ladle.visible = true; this.honeyTop.visible = true;
    } else this.honeyTop.visible = false;
    // ---- chimney smoke ----
    for (const sm of this.smoke) {
      const u = (t * 0.11 + sm.k) % 1, sz = 3 + u * 9;
      sm.m.position.set(sm.top[0] - u * 18, sm.top[1] + u * 13 + u * u * 4, sm.top[2] + u * 3);
      sm.m.scale.set(sz, sz, 1); sm.m.quaternion.copy(cam.quaternion);
      sm.mat.opacity = 0.85 * (1 - u) ** 1.2;
    }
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
