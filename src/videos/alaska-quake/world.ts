// Fourth Avenue, Anchorage 1964: a downtown street, wood-frame houses, the J.C. Penney building,
// Cook Inlet at the far end, and the quake that turns the ground to liquid. One three.js scene posed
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
import { FPS, D0, SHOTS, PENNEY, OCEAN_Z, WAVE, BIGWAVE, LIQUEFY, camAt, alaskaState, AlaskaState, shakeX, shakeY, liqU, slideU, dropU, penneyTilt, penneySink, sandFloat, V3, smooth, clamp01, FOREGROUND, ShotDef } from "./story";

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

// ---------------- liquefied-ground texture (wet sand turned to jelly) ----------------
const jellyTex = () => ctex("jelly", 512, 512, (g, r) => {
  g.fillStyle = "#6a5a44"; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 60; k++) {
    const x = r() * 512, y = r() * 512, rad = 12 + r() * 46;
    g.strokeStyle = r() < 0.5 ? "rgba(140,120,90,0.35)" : "rgba(40,32,22,0.4)";
    g.lineWidth = 4 + r() * 10; g.lineCap = "round";
    g.beginPath(); g.arc(x, y, rad, r() * 6.28, r() * 6.28 + 1.5 + r() * 3); g.stroke();
  }
  for (let k = 0; k < 40; k++) {
    g.fillStyle = "rgba(200,180,140,0.25)";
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
const SUN_SHOT: Record<number, { az?: number; el?: number }> = { 2: { az: 120 }, 3: { az: 160 }, 4: { az: 160 }, 6: { az: 160 } }; // az 160 puts the sun behind the camera so the Penney face (and the characters in front of it) is lit, not in shade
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
  private penneyGroup: THREE.Group; private slideGroup: THREE.Group;
  private liqMesh: THREE.Mesh; private waveMesh: THREE.Mesh;
  private crackMats: THREE.MeshBasicMaterial[] = [];
  private car: THREE.Group;
  private towerGroup: THREE.Group; private beacon: THREE.Mesh;
  private sandGroup: THREE.Group; private sandMesh: THREE.Mesh; private bootMesh: THREE.Group;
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

    // ---- ground: cobble street, stone sidewalks, dark ground beyond the houses ----
    const b = new Batch();
    M.cobble = lam("cobbleHD", () => ({ map: cobbleHD() }));
    M.stone = lam("stoneHD", () => ({ map: stoneHD("stoneHD") }));
    M.dark = lam("darkGround", () => ({ color: "#8a7a68" }));
    M.ocean = lam("ocean", () => ({ color: "#2e6f8e" }));
    b.add(quadUp(-7, 7, -31, 105, 7, 34), M.cobble); // Fourth Avenue
    b.add(quadUp(-10.5, -7, -31, 105, 1.75, 34), M.stone); // sidewalks
    b.add(quadUp(7, 10.5, -31, 105, 1.75, 34), M.stone);
    b.add(quadUp(-300, 300, -31, 105, 150, 34, -0.06), M.dark); // ground under the houses (peeks out at the edges)
    b.add(quadUp(-300, 300, -95, -58, 150, 9, -0.5), M.ocean); // Cook Inlet beyond the shoreline
    b.add(quadUp(-300, 300, 105, 300, 150, 48, -0.06), M.dark); // ground past the far end
    // ---- wood-frame houses along both sides of the street (fronts face the street) ----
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

    // ground cracks across Fourth Avenue (shots 3-5): dark zig-zag strips, opacity driven by liqU
    for (const [x, z, yaw, len] of [[-2, 4, 0.5, 7], [2, -2, -0.4, 6], [0, 12, 0.9, 8], [-3.5, -12, 0.2, 5]] as const) {
      const cm = new THREE.MeshBasicMaterial({ color: "#1a140e", transparent: true, opacity: 0 });
      const cr = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.02, len), cm);
      cr.position.set(x, 0.03, z); cr.rotation.y = yaw;
      this.crackMats.push(cm);
      R.add(cr);
    }

    // ---- the J.C. Penney building (5 storeys, tilts + sinks as the ground liquefies) ----
    const penney = new THREE.Group();
    const penM = twoTone(new THREE.MeshPhongMaterial({ color: "#b8a888", specular: "#8a8a8a", shininess: 20 }), 0.15);
    const penDark = twoTone(new THREE.MeshPhongMaterial({ color: "#5a4a3a", specular: "#6a6a6a", shininess: 20 }), 0.15);
    const penBody = new THREE.Mesh(new THREE.BoxGeometry(10, 15, 8), penM);
    penBody.position.y = 7.5; penBody.castShadow = true; penBody.receiveShadow = true;
    penney.add(penBody);
    const penRoof = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.6, 8.6), penDark);
    penRoof.position.y = 15.3;
    penney.add(penRoof);
    const penWinM = new THREE.MeshBasicMaterial({ color: "#cfe0ea" });
    for (let row = 0; row < 4; row++) for (let k = 0; k < 5; k++) {
      const w = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.4, 0.06), penWinM);
      w.position.set(-3.6 + k * 1.8, 3 + row * 3.2, 4.03);
      penney.add(w);
    }
    // fallen facade panel at the base (the front wall sheared off in the quake)
    const panel = new THREE.Mesh(new THREE.BoxGeometry(4, 3, 0.2), penDark);
    panel.position.set(-2, 0.3, 6.5); panel.rotation.set(0.5, 0.4, 0.2); panel.castShadow = true;
    penney.add(panel);
    penney.position.set(PENNEY[0], PENNEY[1], PENNEY[2]);
    this.penneyGroup = penney;
    R.add(penney);

    // ---- Turnagain Heights landslide: a tilted ground slab + 3 houses sliding down it ----
    const slide = new THREE.Group();
    const slideM = twoTone(new THREE.MeshPhongMaterial({ color: "#7a6a52", specular: "#5a5a5a", shininess: 10 }), 0.15);
    const slab = new THREE.Mesh(new THREE.BoxGeometry(14, 1.2, 34), slideM);
    slab.position.y = -0.4; slab.castShadow = true; slab.receiveShadow = true;
    slide.add(slab);
    const slideHouseM = twoTone(new THREE.MeshPhongMaterial({ color: "#a8876a", specular: "#7a7a7a", shininess: 15 }), 0.15);
    for (const [x, z, yaw, tilt] of [[-2, -10, 0.2, 0.25], [2, 2, -0.3, 0.4], [-1, 12, 0.5, 0.15]] as const) {
      const h = new THREE.Mesh(new THREE.BoxGeometry(5, 4.5, 5), slideHouseM);
      h.position.set(x, 2.2, z); h.rotation.set(tilt, yaw, tilt * 0.5); h.castShadow = true;
      slide.add(h);
      const roof = new THREE.Mesh(new THREE.ConeGeometry(3.8, 1.8, 4), penDark);
      roof.position.set(x, 5.3, z); roof.rotation.set(tilt, yaw + Math.PI / 4, tilt * 0.5);
      slide.add(roof);
    }
    slide.position.set(-20, 0, 42);
    slide.rotation.z = 0.12;
    this.slideGroup = slide;
    R.add(slide);

    // ---- liquefied ground: a glossy wet-sand jelly plane over the street ----
    const jellyM = twoTone(new THREE.MeshPhongMaterial({ color: "#ffffff", map: jellyTex(), specular: "#a08a6a", shininess: 90 }), 0.15);
    const waveM = twoTone(new THREE.MeshPhongMaterial({ color: "#2a6a9a", specular: "#bfe8ff", shininess: 110 }), 0.15);
    this.liqMesh = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), jellyM);
    this.liqMesh.castShadow = false; this.liqMesh.receiveShadow = true; this.liqMesh.visible = false;
    R.add(this.liqMesh);
    this.waveMesh = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 18), waveM);
    this.waveMesh.castShadow = true; this.waveMesh.visible = false;
    R.add(this.waveMesh);

    // ---- the tipped 1964 car on Fourth Avenue ----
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
      const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.2, 12), penDark);
      wh.rotation.z = Math.PI / 2; wh.position.set(x, 0.45, z);
      car.add(wh);
    }
    car.position.set(2.5, 0, 12);
    this.car = car;
    R.add(car);

    // ---- tsunami warning tower (shot 7 only): pole + siren + rotating beacon ----
    const tower = new THREE.Group();
    const towerM = lam("towerSteel", () => ({ color: "#8a8a92" }));
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.35, 12, 10), towerM);
    pole.position.y = 6; pole.castShadow = true;
    tower.add(pole);
    const hut = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.2, 2.4), lam("towerHut", () => ({ color: "#c9bfa8" })));
    hut.position.y = 1.1; hut.castShadow = true;
    tower.add(hut);
    const siren = new THREE.Mesh(new THREE.ConeGeometry(0.7, 1.2, 12), towerM);
    siren.position.y = 12.4; siren.rotation.x = Math.PI / 2;
    tower.add(siren);
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.45, 12, 10), new THREE.MeshBasicMaterial({ color: "#ff5040" }));
    beacon.position.y = 13.2;
    tower.add(beacon);
    this.beacon = beacon;
    tower.position.set(0, 0, 19);
    tower.visible = false;
    this.towerGroup = tower;
    R.add(tower);

    // ---- wet-sand box (shot 6): a wooden box of water-soaked sand + a stamping boot ----
    const sandBox = new THREE.Group();
    const sandWoodM = lam("sandWood", () => ({ color: "#8a5a3c" }));
    const sandBase = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.35, 1.4), sandWoodM);
    sandBase.position.y = 0.18; sandBase.castShadow = true;
    sandBox.add(sandBase);
    const sand = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.3, 1.2), lam("wetSand", () => ({ color: "#c9b088" })));
    sand.position.y = 0.4;
    sandBox.add(sand);
    this.sandMesh = sand;
    const boot = new THREE.Group();
    const bootM = lam("bootBrown", () => ({ color: "#4a3020" }));
    const bootBody = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.22, 0.28), bootM);
    bootBody.position.y = 0.11;
    boot.add(bootBody);
    const bootToe = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.28), bootM);
    bootToe.position.set(0.32, 0.08, 0);
    boot.add(bootToe);
    boot.position.set(-0.6, 1.1, 17);
    this.bootMesh = boot;
    sandBox.add(boot);
    sandBox.position.set(0, 0, 17);
    sandBox.visible = false;
    this.sandGroup = sandBox;
    R.add(sandBox);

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
    const t = f / FPS, s = SHOTS[id - 1], tau = s.tau(t), m = alaskaState(tau), L = LIGHTS[s.light];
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
    // ---- J.C. Penney: leans + sinks as the ground liquefies, jittering with the shake ----
    this.penneyGroup.rotation.z = penneyTilt(tau);
    this.penneyGroup.position.y = PENNEY[1] - penneySink(tau);
    this.penneyGroup.position.x = PENNEY[0] + shakeX(tau) * 0.5;
    // ---- Turnagain landslide: the slab + houses slide down and sink from SLIDE on ----
    this.slideGroup.position.y = -5.5 * slideU(tau);
    this.slideGroup.position.x = -20 + 6 * slideU(tau);
    this.slideGroup.rotation.z = 0.12 + 0.18 * slideU(tau);
    // ---- ground cracks: fade in with the liquefaction ----
    for (const cm of this.crackMats) cm.opacity = 0.85 * liqU(tau);
    // ---- liquefied ground: glossy jelly plane over the street, wobbling with the shake ----
    this.liqMesh.visible = m.liq > 0.02;
    if (this.liqMesh.visible) {
      const wob = 1 + 0.06 * Math.sin(tau * 9) * m.shake;
      this.liqMesh.scale.set(14 * wob, Math.max(0.06, 0.35 * m.liq), 130);
      this.liqMesh.position.set(0, 0.35 * m.liq / 2, 35);
    }
    // ---- tsunami: a blue dome advancing up the street from the ocean ----
    this.waveMesh.visible = m.waveLive;
    if (m.waveLive) {
      const u = clamp01((tau - WAVE) / 9);
      this.waveMesh.scale.set(13, Math.max(0.5, m.waveH) * (1 - 0.3 * u), 3.0);
      this.waveMesh.position.set(0, Math.max(0.5, m.waveH) * 0.55, m.waveZ);
    }
    // ---- the car: tipped by the shake, stays leaning on the cracked street ----
    const tip = m.shake * 0.8 + 0.2 * m.liq;
    this.car.visible = id <= 5; // gone from the sand-analogy CU on (shot 6+): the rebuilt street has no wreck
    this.car.rotation.z = 0.45 * tip;
    this.car.position.x = 2.5 + 1.4 * tip;
    this.car.position.y = 0.3 * tip;
    // ---- set pieces per shot ----
    this.towerGroup.visible = id === 7;
    if (id === 7) this.beacon.rotation.y = t * 2.2; // the beacon sweeps while the tower is on screen
    this.sandGroup.visible = id === 6;
    if (id === 6) {
      // the boot hovers over the sand, drops on the stamp word, lifts again (stampK: 1 raised .. 0 down)
      this.bootMesh.position.y = 0.55 + 0.55 * m.stamp;
      this.bootMesh.rotation.x = -0.25 * m.stamp;
      // after the stamp the sand surface sinks a little where the boot pressed
      this.sandMesh.scale.y = 1 - 0.25 * sandFloat(tau);
    }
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
    // TEMP-BISECT-B4: show Penney + landslide + jelly + cracks, hide car only (wave/tower/sandbox off as before)
    // to isolate the blank-frame cause — REVERT after the run
    this.waveMesh.visible = false; this.car.visible = false; this.towerGroup.visible = false; this.sandGroup.visible = false;
    return focus;
  }
}
