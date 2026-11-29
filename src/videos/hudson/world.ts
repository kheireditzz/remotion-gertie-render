// The Hudson River, New York City, 15 Jan 2009: the river running south along Z, the Manhattan skyline
// on the east bank, New Jersey on the west, LaGuardia's runway at the north end, the George Washington
// Bridge crossing at z = -95, and US Airways Flight 1549 — an Airbus A320 — flying, gliding and finally
// floating on the river. One three.js scene posed per frame from the story timeline (story.ts).
// update(id, f, camera) poses everything for shot `id` at frame f (pure function of id + f).
// Reuses the bridge short's sky / light / cloud machinery.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { staticFile } from "remotion";
import { Batch, V, lam, boxGeo, prop, Kit, kitClone } from "./build";
import { ctex, water, cloudHD } from "./paint";
import { Pen } from "./toon";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, D0, SHOTS, RIVER_HALF, TOUCHDOWN, FLOATS, FERRIES, GEESE, STRIKE, camAt, hudsonState, HudsonState, V3, smooth, clamp01, FOREGROUND, ShotDef } from "./story";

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
const SUN_SHOT: Record<number, { az?: number; el?: number }> = {};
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

/** deterministic pseudo-random 0..1 from an integer seed */
const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };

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
  private smoke: { m: THREE.Mesh; mat: THREE.MeshLambertMaterial; k: number; side: number }[] = [];
  private planeGroup: THREE.Group; private slides: THREE.Group[] = []; private splashMesh: THREE.Mesh;
  private ferryGroup: THREE.Group; private ferry2: THREE.Group;
  private geeseGroup: THREE.Group; private gooseWings: THREE.Mesh[][] = [];
  private geeseV: THREE.Group; private geeseVWings: THREE.Mesh[][] = [];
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

    // ---- ground: the river, the banks, LaGuardia land at the north end ----
    const b = new Batch();
    M.water = lam("hudsonWater", () => ({ map: water() }));
    // NOTE: water() is a cached 512 texture; repeat via a cloned texture on a dedicated material below.
    const waterTex = water().clone(); waterTex.repeat.set(8, 40); waterTex.needsUpdate = true;
    const waterMat = twoTone(new THREE.MeshPhongMaterial({ color: "#ffffff", map: waterTex, specular: "#7fb8d8", shininess: 70 }), 0.15);
    const river = new THREE.Mesh(quadUp(-RIVER_HALF, RIVER_HALF, -200, 220, 1, 1), waterMat);
    river.receiveShadow = true;
    R.add(river);
    M.bank = lam("bank", () => ({ color: "#7d8a6a" }));
    M.bankStone = lam("bankStone", () => ({ color: "#8a8578" }));
    b.add(quadUp(-300, -RIVER_HALF, -200, 220, 60, 60, -0.05), M.bank); // New Jersey (west)
    b.add(quadUp(RIVER_HALF, 300, -200, 220, 60, 60, -0.05), M.bank); // Manhattan (east)
    b.add(quadUp(-RIVER_HALF, RIVER_HALF, -200, -118, 12, 12, 0.02), M.bankStone); // LaGuardia land closes the river at the north end
    b.add(quadUp(-7, 7, -195, -125, 2, 10, 0.06), lam("runway", () => ({ color: "#5a5e63" }))); // runway strip
    b.add(quadUp(-0.4, 0.4, -195, -125, 1, 10, 0.08), lam("runwayLine", () => ({ color: "#e8e4d8" }))); // runway centre line
    // ---- Manhattan skyline (east bank) + New Jersey (west): plain two-tone towers, inked by the post pass ----
    const towerCols = ["#8a7a6a", "#7a6a7a", "#6a7a8a", "#9a8a72", "#5a6a7a", "#8a8a7a", "#7a7a6a"];
    const roofM = lam("towerRoof", () => ({ color: "#4a4440" }));
    for (const side of [-1, 1]) {
      let i = 0;
      for (let z = -110; z < 200; z += 13, i++) {
        const east = side > 0;
        const h = east ? 22 + hh(i, side * 7) * 62 : 14 + hh(i, side * 3) * 26;
        const w = 9 + hh(i, 11) * 5, d = 10 + hh(i, 13) * 4;
        const x = side * (44 + hh(i, 17) * 14 + w / 2);
        const col = towerCols[Math.floor(hh(i, 23) * towerCols.length)];
        const mat = lam(`tower${side}_${i}`, () => ({ color: col }));
        b.add(boxGeo(V(x - w / 2, 0, z - d / 2), V(x + w / 2, h, z + d / 2)), mat);
        b.add(boxGeo(V(x - w / 2 + 0.6, h, z - d / 2 + 0.6), V(x + w / 2 - 0.6, h + 1.2, z + d / 2 - 0.6)), roofM);
      }
    }
    // Empire State Building: the tall one at x 62, z -40, with its spire
    b.add(boxGeo(V(56, 0, -48), V(68, 105, -32)), lam("esb", () => ({ color: "#8a8578" })));
    b.add(boxGeo(V(60, 105, -44), V(64, 118, -36)), lam("esbTop", () => ({ color: "#6a655e" })));
    // terminal buildings at LaGuardia
    b.add(boxGeo(V(-26, 0, -172), V(-12, 9, -150)), lam("termA", () => ({ color: "#9a938a" })));
    b.add(boxGeo(V(14, 0, -168), V(28, 8, -150)), lam("termB", () => ({ color: "#8a8478" })));
    // riverside trees + lanterns on both banks
    for (const side of [-1, 1]) for (let z = -100; z <= 180; z += 28) prop(b, kit, "tree_oak", side * 34, D0, z, 8, hh(z, 5));
    b.build(R);

    // ---- George Washington Bridge at z = -95: deck + two towers ----
    const gw = new THREE.Group();
    const gwMat = twoTone(new THREE.MeshPhongMaterial({ color: "#7a7a72", specular: "#8a8a8a", shininess: 20 }), 0.15);
    const deck = new THREE.Mesh(new THREE.BoxGeometry(76, 1.6, 7), gwMat);
    deck.position.set(0, 24, -95); deck.castShadow = true;
    gw.add(deck);
    for (const x of [-28, 28]) {
      const tower = new THREE.Mesh(new THREE.BoxGeometry(3, 46, 5), gwMat);
      tower.position.set(x, 23, -95); tower.castShadow = true;
      gw.add(tower);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(4, 2, 6), gwMat);
      cap.position.set(x, 47, -95);
      gw.add(cap);
    }
    R.add(gw);

    // ---- the Airbus A320 (Flight 1549): white fuselage, blue belly stripe, wings, tail, engines ----
    const plane = new THREE.Group();
    const white = twoTone(new THREE.MeshPhongMaterial({ color: "#e8e8e2", specular: "#b0b0b0", shininess: 50 }), 0.15);
    const blue = twoTone(new THREE.MeshPhongMaterial({ color: "#1e3a6e", specular: "#5a5a5a", shininess: 40 }), 0.15);
    const dark = twoTone(new THREE.MeshPhongMaterial({ color: "#2a2a30", specular: "#6a6a6a", shininess: 30 }), 0.15);
    const fus = new THREE.Mesh(new THREE.CylinderGeometry(2, 2, 30, 20), white);
    fus.rotation.x = Math.PI / 2; fus.castShadow = true; fus.receiveShadow = true;
    plane.add(fus);
    const nose = new THREE.Mesh(new THREE.ConeGeometry(2, 5, 20), white);
    nose.rotation.x = Math.PI / 2; nose.position.z = 17.5; nose.castShadow = true;
    plane.add(nose);
    const tailCone = new THREE.Mesh(new THREE.ConeGeometry(2, 6, 20), white);
    tailCone.rotation.x = -Math.PI / 2; tailCone.position.z = -18; tailCone.castShadow = true;
    plane.add(tailCone);
    // cockpit windows + passenger window stripe
    const cockpit = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.0, 2.2), dark);
    cockpit.position.set(0, 1.1, 16.2); cockpit.rotation.x = -0.25;
    plane.add(cockpit);
    for (const s of [-1, 1]) {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.7, 24), dark);
      stripe.position.set(s * 2.02, 0.6, 0);
      plane.add(stripe);
    }
    // blue belly stripe
    const belly = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.5, 29), blue);
    belly.position.set(0, -1.7, 0);
    plane.add(belly);
    // wings (span 34 m) + winglets
    const wing = new THREE.Mesh(new THREE.BoxGeometry(34, 0.45, 5.5), white);
    wing.position.set(0, -0.6, 1); wing.castShadow = true;
    plane.add(wing);
    for (const s of [-1, 1]) {
      const tip = new THREE.Mesh(new THREE.BoxGeometry(0.3, 2.2, 1.2), blue);
      tip.position.set(s * 16.8, 0.3, 1);
      plane.add(tip);
      // engine under each wing
      const eng = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 4.2, 14), white);
      eng.rotation.x = Math.PI / 2; eng.position.set(s * 5.2, -1.9, 1.5); eng.castShadow = true;
      plane.add(eng);
      const intake = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.3, 14), dark);
      intake.rotation.x = Math.PI / 2; intake.position.set(s * 5.2, -1.9, 3.7);
      plane.add(intake);
    }
    // tail fin + stabilisers
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.5, 7, 5), blue);
    fin.position.set(0, 4.5, -15.5); fin.rotation.x = 0.35; fin.castShadow = true;
    plane.add(fin);
    const stab = new THREE.Mesh(new THREE.BoxGeometry(12, 0.4, 3.5), white);
    stab.position.set(0, 1.2, -16.5);
    plane.add(stab);
    // evacuation slides (yellow, inflated after the ditching) at the front + rear doors
    const slideM = twoTone(new THREE.MeshPhongMaterial({ color: "#e8c832", specular: "#8a8a8a", shininess: 20 }), 0.15);
    for (const [z, s] of [[10, 1], [-8, -1]] as const) {
      const slide = new THREE.Group();
      const ramp = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.25, 6), slideM);
      ramp.position.set(0, -1.2, 2.4); ramp.rotation.x = 0.5; ramp.castShadow = true;
      slide.add(ramp);
      slide.position.set(s * 2.1, 0, z);
      slide.visible = false;
      plane.add(slide);
      this.slides.push(slide);
    }
    this.planeGroup = plane;
    R.add(plane);

    // ---- touchdown splash crown ----
    const splashM = twoTone(new THREE.MeshPhongMaterial({ color: "#cfe8f2", specular: "#ffffff", shininess: 90, transparent: true, opacity: 0.9 }), 0.15);
    this.splashMesh = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), splashM);
    this.splashMesh.visible = false;
    R.add(this.splashMesh);

    // ---- rescue ferry (white hull, red stripe, cabin) ----
    const mkFerry = (scale: number) => {
      const g = new THREE.Group();
      const hullM = twoTone(new THREE.MeshPhongMaterial({ color: "#e8e4da", specular: "#8a8a8a", shininess: 30 }), 0.15);
      const redM = twoTone(new THREE.MeshPhongMaterial({ color: "#a83226", specular: "#6a6a6a", shininess: 30 }), 0.15);
      const hull = new THREE.Mesh(new THREE.BoxGeometry(9 * scale, 2.4 * scale, 22 * scale), hullM);
      hull.position.y = 1.2 * scale; hull.castShadow = true;
      g.add(hull);
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(9.2 * scale, 0.7 * scale, 22.2 * scale), redM);
      stripe.position.y = 2.2 * scale;
      g.add(stripe);
      const cabin = new THREE.Mesh(new THREE.BoxGeometry(7 * scale, 3 * scale, 12 * scale), hullM);
      cabin.position.set(0, 3.9 * scale, -1 * scale); cabin.castShadow = true;
      g.add(cabin);
      const winM = new THREE.MeshBasicMaterial({ color: "#cfe0ea" });
      for (const s of [-1, 1]) for (let k = 0; k < 4; k++) {
        const w = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.9 * scale, 1.6 * scale), winM);
        w.position.set(s * 3.55 * scale, 4.2 * scale, -5.5 * scale + k * 3 * scale);
        g.add(w);
      }
      const funnel = new THREE.Mesh(new THREE.CylinderGeometry(0.7 * scale, 0.9 * scale, 2.6 * scale, 10), redM);
      funnel.position.set(0, 6.5 * scale, -5 * scale);
      g.add(funnel);
      return g;
    };
    this.ferryGroup = mkFerry(1);
    this.ferryGroup.visible = false;
    R.add(this.ferryGroup);
    this.ferry2 = mkFerry(0.8);
    this.ferry2.position.set(-20, 0, 60); this.ferry2.rotation.y = 0.5; this.ferry2.visible = false;
    R.add(this.ferry2);

    // ---- Canada geese: dark bodies, long necks, flapping wings ----
    const mkGoose = () => {
      const g = new THREE.Group();
      const bodyM = twoTone(new THREE.MeshPhongMaterial({ color: "#3a2e26", specular: "#5a5a5a", shininess: 20 }), 0.15);
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 10), bodyM);
      body.scale.set(1, 0.7, 1.8); body.castShadow = true;
      g.add(body);
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.9, 8), bodyM);
      neck.position.set(0, 0.45, 0.85); neck.rotation.x = 0.5;
      g.add(neck);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 8), bodyM);
      head.position.set(0, 0.85, 1.2);
      g.add(head);
      const wingM = twoTone(new THREE.MeshPhongMaterial({ color: "#4a3e32", specular: "#5a5a5a", shininess: 20, side: THREE.DoubleSide }), 0.15);
      const wings: THREE.Mesh[] = [];
      for (const s of [-1, 1]) {
        const w = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.7), wingM);
        w.position.set(s * 0.9, 0.15, 0);
        g.add(w);
        wings.push(w);
      }
      return { g, wings };
    };
    this.geeseGroup = new THREE.Group();
    for (let i = 0; i < 7; i++) {
      const { g, wings } = mkGoose();
      g.position.set((i % 3 - 1) * 3, (i % 2) * 1.2, -i * 1.5);
      this.geeseGroup.add(g);
      this.gooseWings.push(wings);
    }
    this.geeseGroup.visible = false;
    R.add(this.geeseGroup);
    // callback V formation (shot 8, golden)
    this.geeseV = new THREE.Group();
    for (let i = 0; i < 5; i++) {
      const { g, wings } = mkGoose();
      const k = i - 2;
      g.position.set(k * 3, -Math.abs(k) * 0.8, -Math.abs(k) * 3);
      this.geeseV.add(g);
      this.geeseVWings.push(wings);
    }
    this.geeseV.visible = false;
    R.add(this.geeseV);

    // ---- engine smoke puffs (two engines) ----
    const smokeT = smokeTex();
    for (const side of [-1, 1]) for (let k = 0; k < 5; k++) {
      const mat = new THREE.MeshLambertMaterial({ map: smokeT, transparent: true, depthWrite: false });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
      m.layers.set(NOINK);
      this.smoke.push({ m, mat, k: k / 5, side }); R.add(m);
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
    const t = f / FPS, s = SHOTS[id - 1], tau = s.tau(t), m = hudsonState(tau), L = LIGHTS[s.light];
    // ---- camera ----
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.2; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK); // sky, clouds, smoke and sun sprites live on the no-ink layer but are still rendered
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
      const m2 = this.clouds[i], mat = m2.material as THREE.MeshBasicMaterial;
      m2.lookAt(cam.position.x, m2.position.y, cam.position.z);
      mat.map = this.cloudMaps[s.light][i % 4];
    }
    // ---- foreground framing objects ----
    for (const g of this.fgs) g.o.visible = f >= g.a && f < g.b && g.a < s.b && g.b > s.a;
    // ---- the plane: position + pitch + roll from the flight path ----
    this.planeGroup.position.set(m.plane[0], m.plane[1], m.plane[2]);
    this.planeGroup.rotation.set(-m.pitch, 0, m.roll);
    // evacuation slides inflate once the plane floats (doors open at FLOATS)
    for (const sl of this.slides) sl.visible = tau >= FLOATS;
    // touchdown splash crown: grows for ~1.5 s after the water contact
    const splashU = tau >= TOUCHDOWN && tau < TOUCHDOWN + 1.5 ? (tau - TOUCHDOWN) / 1.5 : -1;
    this.splashMesh.visible = splashU >= 0;
    if (splashU >= 0) {
      const r = 3 + 9 * splashU;
      this.splashMesh.scale.set(r, 1.6 * (1 - splashU * 0.6), r);
      this.splashMesh.position.set(m.plane[0], 0.4, m.plane[2] - 4);
    }
    // ---- ferry: closes in on the plane after FERRIES ----
    const ferryVisible = id >= 7 || tau >= FERRIES;
    this.ferryGroup.visible = ferryVisible;
    if (ferryVisible) {
      const u = m.ferry;
      this.ferryGroup.position.set(28 - 18 * u, 0, 80 - 60 * u);
      this.ferryGroup.rotation.y = -0.35 - 0.15 * u;
    }
    this.ferry2.visible = id >= 7;
    // ---- geese: the strike flock crosses the flight path; the V flies home in the golden callback ----
    this.geeseGroup.visible = m.geese === 1;
    if (m.geese === 1) {
      const u = clamp01((tau - (GEESE - 1.5)) / 4.5); // flock sweeps across -x -> +x as the plane reaches it
      this.geeseGroup.position.set(-26 + 44 * u, 42 + 2 * Math.sin(u * 3), -92 + 34 * u);
      this.geeseGroup.rotation.y = Math.atan2(44, 34);
      for (let i = 0; i < this.gooseWings.length; i++) {
        const flap = 0.5 * Math.sin(t * 11 + i * 1.3);
        this.gooseWings[i][0].rotation.z = 0.25 + flap;
        this.gooseWings[i][1].rotation.z = -0.25 - flap;
      }
    }
    this.geeseV.visible = id === 8;
    if (id === 8) {
      const u = clamp01((t - 68.54) / 8);
      this.geeseV.position.set(0, 30 - 2 * u, 34 - 40 * u);
      this.geeseV.rotation.y = Math.PI; // flying north, away up the river
      for (let i = 0; i < this.geeseVWings.length; i++) {
        const flap = 0.4 * Math.sin(t * 9 + i * 1.1);
        this.geeseVWings[i][0].rotation.z = 0.2 + flap;
        this.geeseVWings[i][1].rotation.z = -0.2 - flap;
      }
    }
    // ---- engine smoke: puffs trail behind both engines while the engines die ----
    for (const sm of this.smoke) {
      const vis = m.smoke > 0.05;
      sm.m.visible = vis;
      if (!vis) continue;
      const u = (t * 0.25 + sm.k) % 1, sz = 1.5 + u * 5;
      const ex = sm.side * 5.2, ez = m.plane[2] + 1.5 - u * 10; // trails behind (-z) and rises
      sm.m.position.set(m.plane[0] + ex, m.plane[1] - 1.5 + u * 4, ez);
      sm.m.scale.set(sz, sz, 1); sm.m.quaternion.copy(cam.quaternion);
      sm.mat.opacity = 0.7 * m.smoke * (1 - u) ** 1.1;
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
