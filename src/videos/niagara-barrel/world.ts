// Niagara Falls, 1901: the upper river running to the Horseshoe Falls crest (z = 0), a 51 m drop to the
// lower river, and the viewing promenade on the east bank where Annie Edson Taylor and the crowds stand.
// One three.js scene posed per frame from the story timeline (story.ts). update(id, f, camera) poses
// everything for shot `id` at frame f (pure function of id + f). Reuses the bridge short's sky / light /
// cloud / town machinery.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { staticFile } from "remotion";
import { Batch, V, lam, house, prop, Kit, kitClone } from "./build";
import { ctex, cobbleHD, stoneHD, cloudHD, grassHD } from "./paint";
import { Pen } from "./toon";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage, CATGEO } from "./cast";
import { FPS, D0, SHOTS, FALLS_Y, camAt, niagaraState, NiagaraState, V3, smooth, clamp01, FOREGROUND, ShotDef } from "./story";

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

// ---------------- falls curtain texture ----------------
// vertical white streaks over blue-green water: the curtain of Horseshoe Falls
const fallsTex = () => ctex("falls", 512, 512, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, "#cfe8f2"); gr.addColorStop(0.25, "#9fd0e8"); gr.addColorStop(0.7, "#5a9ec4"); gr.addColorStop(1, "#3a7a9e");
  g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 90; k++) {
    const x = r() * 512, w = 2 + r() * 10, y0 = r() * 200, drift = (r() - 0.5) * 40;
    g.strokeStyle = r() < 0.6 ? "rgba(255,255,255,0.75)" : "rgba(220,240,250,0.55)";
    g.lineWidth = w; g.lineCap = "round";
    g.beginPath(); g.moveTo(x, y0); g.lineTo(x + drift, 512); g.stroke();
  }
  // foam band where the curtain hits the lower river (bottom rows of the texture)
  for (let k = 0; k < 40; k++) {
    g.fillStyle = "rgba(255,255,255,0.65)";
    g.beginPath(); g.ellipse(r() * 512, 470 + r() * 42, 14 + r() * 30, 5 + r() * 9, 0, 0, 7); g.fill();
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
const SUN_SHOT: Record<number, { az?: number; el?: number }> = {}; // default day sun (az 75) lights the falls curtain and the promenade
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
  private fallsGroup: THREE.Group;
  private foamMesh: THREE.Mesh;
  private barrelGroup: THREE.Group;
  private boatGroup: THREE.Group; private rescueBoat: THREE.Group;
  private eggGroup: THREE.Group; private anvilGroup: THREE.Group;
  private mist: { m: THREE.Mesh; mat: THREE.MeshLambertMaterial; base: V3; k: number }[] = [];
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

    // ---- ground: upper river, falls cliff, lower river, promenade + banks ----
    const b = new Batch();
    M.cobble = lam("cobbleHD", () => ({ map: cobbleHD() }));
    M.stone = lam("stoneHD", () => ({ map: stoneHD("stoneHD") }));
    M.grass = lam("grassHD", () => ({ map: grassHD() }));
    M.dark = lam("darkGround", () => ({ color: "#5a6a4a" }));
    const waterMat = twoTone(new THREE.MeshPhongMaterial({ color: "#2e6f8e", specular: "#7a9ab0", shininess: 80, transparent: true, opacity: 0.92 }), 0.15);
    const waterLow = twoTone(new THREE.MeshPhongMaterial({ color: "#27617d", specular: "#7a9ab0", shininess: 80, transparent: true, opacity: 0.92 }), 0.15);
    // upper river (y = 0), running toward the crest at z = 0
    const up = new THREE.Mesh(quadUp(-60, 60, -120, 0, 60, 60), waterMat);
    up.receiveShadow = true; R.add(up);
    // lower river (y = -51), below the falls
    const low = new THREE.Mesh(quadUp(-60, 60, 0, 140, 60, 70, FALLS_Y), waterLow);
    low.receiveShadow = true; R.add(low);
    // east promenade (stone strip + grass bank) and west bank, both at y = 0
    b.add(quadUp(12, 18, -70, 60, 3, 65, 0.02), M.stone); // promenade walk
    b.add(quadUp(18, 34, -70, 60, 8, 65), M.grass); // east lawn
    b.add(quadUp(-34, -12, -70, 20, 11, 45), M.grass); // west bank
    b.add(quadUp(-300, 300, -120, -70, 150, 12, -0.06), M.dark); // ground past the far end
    b.add(quadUp(12, 34, 60, 140, 11, 40, -0.06), M.dark); // ground past the lower river
    // Goat Island in the upper river (where the rowboat waits)
    b.add(quadUp(-10, -2, -62, -20, 4, 21, 0.3), M.grass);
    // a few 1901 houses on the west bank, fronts facing the river
    const heights = [7, 8.4, 9.8];
    for (let k = 0; k < 3; k++) house(b, -21, -48 + k * 17, Math.PI / 2, 8, 8, heights[k % 3], (k * 3 + 2) % 8);
    // promenade dressing: lanterns along the walk, a postcard stall, trees on both banks
    for (let z = -50; z <= 40; z += 18) prop(b, kit, "lantern", 13, D0, z, 2.8);
    prop(b, kit, "stall-red", 20, D0, -26, 3.0, Math.PI / 2);
    prop(b, kit, "tree_oak", 26, D0, -40, 9, 1.2);
    prop(b, kit, "tree_default", 28, D0, 8, 8.5, 2.4);
    prop(b, kit, "tree_fat", 24, D0, 30, 8, 0.6);
    prop(b, kit, "tree_oak", -24, D0, -30, 9, 0.4);
    prop(b, kit, "tree_default", -6, D0, -42, 7, 1.8); // Goat Island tree
    b.build(R);

    // ---- Horseshoe Falls: the curtain, the crest foam lip, the rock cliff at each side ----
    const falls = new THREE.Group();
    const curtain = new THREE.Mesh(new THREE.PlaneGeometry(76, 51),
      twoTone(new THREE.MeshLambertMaterial({ map: fallsTex(), side: THREE.DoubleSide }), 0.15));
    curtain.position.set(0, FALLS_Y / 2, 0.5);
    falls.add(curtain);
    const curtain2 = new THREE.Mesh(new THREE.PlaneGeometry(70, 48),
      twoTone(new THREE.MeshLambertMaterial({ map: fallsTex(), side: THREE.DoubleSide, transparent: true, opacity: 0.85 }), 0.15));
    curtain2.position.set(0, FALLS_Y / 2 - 1, -1.5);
    falls.add(curtain2);
    const lip = new THREE.Mesh(new THREE.BoxGeometry(76, 0.9, 2.5),
      twoTone(new THREE.MeshLambertMaterial({ color: "#f2fbff" }), 0.15));
    lip.position.set(0, 0.1, 0.5);
    falls.add(lip);
    const rockM = twoTone(new THREE.MeshLambertMaterial({ color: "#6a5a48" }), 0.15);
    for (const sx of [-1, 1]) {
      const rock = new THREE.Mesh(new THREE.BoxGeometry(22, 51, 5), rockM);
      rock.position.set(sx * 49, FALLS_Y / 2, 0); rock.castShadow = true; rock.receiveShadow = true;
      falls.add(rock);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(22, 1.2, 6), lam("cliffGrass", () => ({ color: "#4c8a37" })));
      cap.position.set(sx * 49, 0.6, 0);
      falls.add(cap);
    }
    this.fallsGroup = falls;
    R.add(falls);

    // ---- foam where the falls hit the lower river ----
    const foamM = twoTone(new THREE.MeshLambertMaterial({ color: "#eef7fb", transparent: true, opacity: 0.85 }), 0.15);
    this.foamMesh = new THREE.Mesh(new THREE.BoxGeometry(70, 0.4, 18), foamM);
    this.foamMesh.position.set(0, FALLS_Y + 0.2, 10);
    R.add(this.foamMesh);

    // ---- the barrel "Queen of the Mist": oak, iron hoops, lid (posed per frame from story.ts) ----
    const barrel = new THREE.Group();
    const oakM = lam("barrelOak", () => ({ color: "#8a5a3c" }));
    const ironM = twoTone(new THREE.MeshPhongMaterial({ color: "#3a3a3a", specular: "#6a6a6a", shininess: 30 }), 0.15);
    const bblBody = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 1.4, 16), oakM);
    bblBody.position.y = 0.7; bblBody.castShadow = true; bblBody.receiveShadow = true;
    barrel.add(bblBody);
    const bblBulge = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.5, 16), oakM);
    bblBulge.position.y = 0.7; bblBulge.castShadow = true;
    barrel.add(bblBulge);
    for (const y of [0.25, 0.7, 1.15]) {
      const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.045, 8, 24), ironM);
      hoop.rotation.x = Math.PI / 2; hoop.position.y = y;
      barrel.add(hoop);
    }
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.08, 16), oakM);
    lid.position.y = 1.42;
    barrel.add(lid);
    this.barrelGroup = barrel;
    R.add(barrel);

    // ---- rowboats: the upper-river boat (shots 4-5) and the rescue boat (shot 7) ----
    const mkBoat = () => {
      const boat = new THREE.Group();
      const woodM = lam("boatWood", () => ({ color: "#6e4b33" }));
      const hull = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.5, 3.6), woodM);
      hull.position.y = 0.25; hull.castShadow = true; hull.receiveShadow = true;
      boat.add(hull);
      for (const z of [-1.1, 0, 1.1]) {
        const bench = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.08, 0.4), woodM);
        bench.position.set(0, 0.5, z);
        boat.add(bench);
      }
      for (const sx of [-1, 1]) {
        const oar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.6, 8), woodM);
        oar.position.set(sx * 0.9, 0.6, 0.4); oar.rotation.set(0.5, 0, sx * 0.9);
        boat.add(oar);
      }
      return boat;
    };
    this.boatGroup = mkBoat();
    R.add(this.boatGroup);
    this.rescueBoat = mkBoat();
    R.add(this.rescueBoat);

    // ---- explanation set pieces (shot 9 only): an egg in a padded box + the anvil ----
    const egg = new THREE.Group();
    const boxM = lam("eggBox", () => ({ color: "#a8724a" }));
    const ebox = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.35, 0.7), boxM);
    ebox.position.y = 0.18; ebox.castShadow = true;
    egg.add(ebox);
    const eggBall = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12), lam("eggShell", () => ({ color: "#f6ead0" })));
    eggBall.position.y = 0.5; eggBall.scale.set(1, 1.3, 1); eggBall.castShadow = true;
    egg.add(eggBall);
    egg.position.set(0, 0, -24);
    egg.visible = false;
    this.eggGroup = egg;
    R.add(egg);
    const anvil = new THREE.Group();
    const anvM = twoTone(new THREE.MeshPhongMaterial({ color: "#2a2a2e", specular: "#5a5a5a", shininess: 40 }), 0.15);
    const aBase = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.15, 0.3), anvM);
    aBase.position.y = 0.08;
    anvil.add(aBase);
    const aBody = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.25, 0.25), anvM);
    aBody.position.y = 0.28; aBody.castShadow = true;
    anvil.add(aBody);
    const aHorn = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.11, 0.4, 10), anvM);
    aHorn.rotation.z = Math.PI / 2; aHorn.position.set(0.35, 0.4, 0);
    anvil.add(aHorn);
    anvil.position.set(2, 0, -24);
    anvil.visible = false;
    this.anvilGroup = anvil;
    R.add(anvil);

    // ---- mist at the foot of the falls (puffs rise and fade, thicker after the drop) ----
    const mistT = smokeTex();
    for (let k = 0; k < 8; k++) {
      const mat = new THREE.MeshLambertMaterial({ map: mistT, transparent: true, depthWrite: false, color: "#eef4f8" });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
      m.layers.set(NOINK);
      this.mist.push({ m, mat, base: [-24 + k * 7, 0, 8 + (k % 3) * 4] as V3, k: k / 8 }); R.add(m);
    }

    // ---- chimney smoke ----
    const smokeT = smokeTex();
    for (const [top, n] of [[[-21, 10, -48], 6], [[-21, 10, -14], 6]] as const)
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

  private catActors: Actor[] = [];
  private actor(i: number, geo?: THREE.BufferGeometry) {
    if (geo === CATGEO) { while (this.catActors.length <= i) this.catActors.push(new Actor(this.root, geo)); return this.catActors[i]; }
    while (this.actors.length <= i) this.actors.push(new Actor(this.root, geo)); return this.actors[i];
  }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = SHOTS[id - 1], tau = s.tau(t), m = niagaraState(tau), L = LIGHTS[s.light];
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
    // ---- the barrel "Queen of the Mist": posed by story.ts barrelPose(tau) ----
    this.barrelGroup.visible = m.barrel.visible;
    this.barrelGroup.position.set(m.barrel.x, m.barrel.y, m.barrel.z);
    this.barrelGroup.rotation.set(0, 0, m.barrel.roll);
    // ---- boats ----
    this.boatGroup.visible = id === 4 || id === 5;
    this.boatGroup.position.set(-4, 0.05 * Math.sin(t * 1.5), -45);
    this.rescueBoat.visible = id === 7 || (id === 6 && tau >= 50);
    this.rescueBoat.position.set(6, FALLS_Y + 0.05 * Math.sin(t * 1.5), 18 + Math.max(0, tau - 50) * 0.5);
    // ---- explanation set pieces (shot 9 only) ----
    this.eggGroup.visible = id === 9;
    this.anvilGroup.visible = id === 9;
    // ---- mist at the foot of the falls: thicker right after the drop ----
    for (const mi of this.mist) {
      const u = (t * 0.12 + mi.k) % 1, sz = 6 + u * 16;
      mi.m.position.set(mi.base[0] + Math.sin(t * 0.4 + mi.k * 9) * 2, FALLS_Y + 2 + u * 12, mi.base[2]);
      mi.m.scale.set(sz, sz * 0.8, 1); mi.m.quaternion.copy(cam.quaternion);
      mi.mat.opacity = 0.6 * m.mist * (1 - u) ** 1.1;
    }
    // ---- foam at the foot of the falls ----
    const fp = 1 + 0.06 * Math.sin(t * 2.4);
    this.foamMesh.scale.set(fp, 1, 1);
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
      const a = this.actor(ai++, p.geo === "dog" ? CATGEO : undefined);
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
    for (const ca of this.catActors) if (!used.includes(ca)) ca.mesh.visible = false;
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
