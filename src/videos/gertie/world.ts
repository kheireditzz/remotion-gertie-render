// Tacoma Narrows, Puget Sound 1940: a suspension bridge over the water, its deck galloping, then
// twisting, then tearing loose and falling. One three.js scene posed per frame from the story
// timeline (story.ts). update(id, f, camera) poses everything for shot `id` at frame f (pure function
// of id + f). Reuses the bridge short's sky / light / cloud machinery.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { staticFile } from "remotion";
import { Batch, V, lam, house, prop, Kit, kitClone } from "./build";
import { ctex, cloudHD } from "./paint";
import { Pen } from "./toon";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage, DOGGEO } from "./cast";
import { FPS, D0, SHOTS, TOWER_Z, WATER_Y, camAt, gertieState, GertieState, V3, smooth, clamp01, FOREGROUND, ShotDef, deckPose, collapseU, sunk, swingAngle, swingSeat, SWING_PIVOT } from "./story";

// ---------------- assets ----------------
const KENNEY = ["tree_oak", "tree_default", "tree_detailed", "tree_fat", "tree_cone", "tree-high-round", "tree", "plant_bushLarge", "plant_bushDetailed",
  "plant_bush", "hedge", "lantern"];
let kitP: Promise<Kit> | null = null;
export const loadKit = () => {
  if (!kitP) {
    const loader = new GLTFLoader();
    kitP = Promise.all(KENNEY.map((n) => loader.loadAsync(staticFile(`bridge/kenney/${n}.glb`)).then((g) => [n, g.scene] as const).catch(() => [n, null] as const)))
      .then((list) => Object.fromEntries(list.filter((e) => e[1]).map(([n, s]) => [n, s!])) as Kit);
  }
  return kitP;
};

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

/** main cable height at z: tower tops (66) at z = +/-42, sag to 10 at midspan, down to 6 at the anchorages */
export const cableY = (z: number) => {
  const a = Math.abs(z);
  if (a <= TOWER_Z) return 10 + 56 * (a / TOWER_Z) ** 2;
  return 66 - 60 * Math.min(1, (a - TOWER_Z) / 73);
};
const DECK_N = 24;
const DECK_LEN = 230 / DECK_N;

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
  private cloudMaps: Record<"day" | "golden", THREE.Texture[]>;
  private fgs: { o: THREE.Object3D; a: number; b: number }[] = [];
  private clouds: THREE.Mesh[] = [];
  private deckSegs: { g: THREE.Group; z: number }[] = [];
  private suspenders: { m: THREE.Mesh; x: number; z: number }[] = [];
  private cars: { g: THREE.Group; baseZ: number; x: number; kind: number }[] = [];
  private swing: THREE.Group;
  private truss: THREE.Group;
  private wreck: THREE.Group;
  private water: THREE.Mesh;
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

    // ---- water + shores ----
    const b = new Batch();
    const waterMat = new THREE.MeshPhongMaterial({ color: "#2e6f8e", specular: "#7a9ab0", shininess: 80, transparent: true, opacity: 0.72 });
    this.water = new THREE.Mesh(quadUp(-300, 300, -300, 300, 60, 60, WATER_Y), waterMat);
    this.water.receiveShadow = true;
    R.add(this.water);
    M.grass = lam("grass", () => ({ color: "#6a8a4a" }));
    M.road = lam("shoreRoad", () => ({ color: "#7a7568" }));
    b.add(quadUp(-300, 300, 115, 300, 60, 18, -0.4), M.grass); // near shore (z > 115)
    b.add(quadUp(-300, 300, -300, -115, 60, 18, -0.4), M.grass); // far shore
    b.add(quadUp(-5, 5, 115, 200, 1, 8, -0.35), M.road); // approach roads
    b.add(quadUp(-5, 5, -200, -115, 1, 8, -0.35), M.road);
    // shore town: brick houses + trees on the near shore (kept clear of the S3b/S6a lenses at x -6..5, z 128..132)
    const heights = [7, 8.4, 9.8];
    for (const [hx, hz, hh2, si] of [[-22, 132, 0, 1], [-9, 142, 1, 4], [14, 140, 2, 2], [24, 134, 0, 5]] as const)
      house(b, hx, hz, Math.PI, 8, 8, heights[hh2 % 3], si, -0.4);
    for (let k = 0; k < 3; k++) house(b, 16 + k * 12, 138 + (k % 2) * 8, Math.PI, 8, 8, heights[(k + 1) % 3], (k * 2 + 4) % 8, -0.4);
    prop(b, kit, "tree_oak", -14, -0.4, 122, 9, 1.2);
    prop(b, kit, "tree_default", 14, -0.4, 126, 8.5, 2.4);
    prop(b, kit, "tree_fat", -20, -0.4, 148, 8, 0.6);
    prop(b, kit, "tree_cone", 20, -0.4, 150, 7, 0.9);
    prop(b, kit, "tree_oak", -16, -0.4, -128, 9, 0.4);
    prop(b, kit, "tree_default", 18, -0.4, -132, 8.5, 1.8);
    prop(b, kit, "lantern", -6.5, -0.4, 118, 2.8);
    prop(b, kit, "lantern", 6.5, -0.4, 118, 2.8);
    b.build(R);

    // ---- the bridge: towers, cables, segmented deck, suspenders ----
    const steel = twoTone(new THREE.MeshPhongMaterial({ color: "#5a6a5e", specular: "#8a8a8a", shininess: 35 }), 0.15);
    const steelDark = twoTone(new THREE.MeshPhongMaterial({ color: "#3a443c", specular: "#6a6a6a", shininess: 30 }), 0.15);
    const deckMat = twoTone(new THREE.MeshPhongMaterial({ color: "#4a4a48", specular: "#5a5a5a", shininess: 20 }), 0.15);
    const railMat = twoTone(new THREE.MeshPhongMaterial({ color: "#6a7a6a", specular: "#7a7a7a", shininess: 25 }), 0.15);
    const cableMat = twoTone(new THREE.MeshPhongMaterial({ color: "#2e3430", specular: "#5a5a5a", shininess: 30 }), 0.15);
    for (const tz of [-TOWER_Z, TOWER_Z]) {
      for (const sx of [-5.2, 5.2]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(1.4, 68, 1.4), steel);
        leg.position.set(sx, 34, tz); leg.castShadow = true; leg.receiveShadow = true;
        R.add(leg);
      }
      for (const y of [22, 45, 66]) {
        const beam = new THREE.Mesh(new THREE.BoxGeometry(11.8, 1.6, 1.6), steel);
        beam.position.set(0, y, tz); beam.castShadow = true;
        R.add(beam);
      }
    }
    for (const sx of [-4.5, 4.5]) {
      const pts: THREE.Vector3[] = [];
      for (let z = -115; z <= 115; z += 7.7) pts.push(new THREE.Vector3(sx, cableY(z), z));
      const cable = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 64, 0.28, 8), cableMat);
      cable.castShadow = true;
      R.add(cable);
    }
    // deck segments: each a group (road slab + rails + centre line) so it can bounce, twist and fall as one
    for (let i = 0; i < DECK_N; i++) {
      const z = -115 + (i + 0.5) * DECK_LEN;
      const g = new THREE.Group();
      const slab = new THREE.Mesh(new THREE.BoxGeometry(8, 0.8, DECK_LEN + 0.15), deckMat);
      slab.position.y = -0.4; slab.castShadow = true; slab.receiveShadow = true;
      g.add(slab);
      const line = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.06, DECK_LEN), new THREE.MeshBasicMaterial({ color: "#d9c25a" }));
      line.position.y = 0.04;
      g.add(line);
      for (const sx of [-3.9, 3.9]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.0, DECK_LEN), railMat);
        rail.position.set(sx, 0.5, 0);
        g.add(rail);
      }
      g.position.set(0, 0, z);
      this.deckSegs.push({ g, z });
      R.add(g);
    }
    // suspenders: thin rods from the main cable down to the deck edge, re-posed every frame
    const suspGeo = new THREE.CylinderGeometry(0.06, 0.06, 1, 6);
    for (let z = -40; z <= 40; z += 8) for (const sx of [-4.2, 4.2]) {
      const m = new THREE.Mesh(suspGeo, cableMat);
      this.suspenders.push({ m, x: sx, z });
      R.add(m);
    }
    // ---- the new bridge's open truss (shot 7 only): X-braces above the deck so the wind passes through
    const truss = new THREE.Group();
    for (let z = -110; z < 110; z += 10) for (const sx of [-4.4, 4.4]) {
      const d1 = new THREE.Mesh(new THREE.BoxGeometry(0.16, 5.2, 0.16), steelDark);
      d1.position.set(sx, 2.6, z + 5); d1.rotation.x = 0.6;
      const d2 = new THREE.Mesh(new THREE.BoxGeometry(0.16, 5.2, 0.16), steelDark);
      d2.position.set(sx, 2.6, z + 5); d2.rotation.x = -0.6;
      truss.add(d1, d2);
      const top = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 10), steelDark);
      top.position.set(sx, 5.0, z + 5);
      truss.add(top);
    }
    truss.visible = false;
    this.truss = truss;
    R.add(truss);

    // ---- the wreck under the water (shot 8 only): tilted deck pieces sheltering fish
    const wreck = new THREE.Group();
    for (const [x, z, yaw, tilt] of [[-2, -6, 0.4, 0.5], [3, 4, -0.7, -0.4], [0, 14, 1.2, 0.3]] as const) {
      const p = new THREE.Mesh(new THREE.BoxGeometry(8, 0.8, 9), deckMat);
      p.position.set(x, WATER_Y - 1.6, z); p.rotation.set(tilt, yaw, tilt * 0.5);
      wreck.add(p);
    }
    wreck.visible = false;
    this.wreck = wreck;
    R.add(wreck);

    // ---- 1940 cars (built here, posed per frame from the deck) ----
    const mkCar = (bodyCol: string, topCol: string) => {
      const g = new THREE.Group();
      const bm = twoTone(new THREE.MeshPhongMaterial({ color: bodyCol, specular: "#8a8a8a", shininess: 40 }), 0.15);
      const tm = twoTone(new THREE.MeshPhongMaterial({ color: topCol, specular: "#6a6a6a", shininess: 30 }), 0.15);
      const body = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.6, 4.2), bm);
      body.position.y = 0.55; body.castShadow = true;
      g.add(body);
      const cab = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.55, 2.2), tm);
      cab.position.set(0, 1.1, -0.3); cab.castShadow = true;
      g.add(cab);
      const winM = new THREE.MeshBasicMaterial({ color: "#cfe0ea" });
      for (const s of [-1, 1]) {
        const w = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.4, 1.8), winM);
        w.position.set(s * 0.82, 1.12, -0.3);
        g.add(w);
      }
      const whM = steelDark;
      for (const [x, z] of [[-0.85, -1.4], [0.85, -1.4], [-0.85, 1.4], [0.85, 1.4]] as const) {
        const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.2, 12), whM);
        wh.rotation.z = Math.PI / 2; wh.position.set(x, 0.35, z);
        g.add(wh);
      }
      return g;
    };
    const carDefs: [string, string, number, number, number][] = [
      ["#2b3a4a", "#1a2632", -8, 1.8, 0],   // Coatsworth's car (kind 0): stops on the deck, falls with it
      ["#7a2a22", "#4a1a14", 34, -1.8, 1],  // kind 1: drives toward -z
      ["#3a5a3a", "#24382a", -60, 1.8, 2],  // kind 2: drives toward +z
    ];
    for (const [bc, tc, z, x, kind] of carDefs) {
      const g = mkCar(bc, tc);
      this.cars.push({ g, baseZ: z, x, kind });
      R.add(g);
    }

    // ---- the shore swing (shot 6): A-frame + ropes + seat, swung per frame ----
    const swing = new THREE.Group();
    const woodM = lam("swingWood", () => ({ color: "#6e4b33" }));
    for (const [sx, sz] of [[-1.2, -0.8], [1.2, -0.8], [-1.2, 0.8], [1.2, 0.8]] as const) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 3.9, 8), woodM);
      leg.position.set(sx, 1.7, SWING_PIVOT[2] + sz); leg.rotation.x = sz < 0 ? 0.35 : -0.35; leg.rotation.z = sx < 0 ? 0.3 : -0.3;
      swing.add(leg);
    }
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.6, 8), woodM);
    bar.rotation.z = Math.PI / 2; bar.position.set(0, SWING_PIVOT[1], SWING_PIVOT[2]);
    swing.add(bar);
    // ropes + seat hang from a pivot group so the whole swing rotates about the bar
    const pivot = new THREE.Group();
    pivot.position.set(0, SWING_PIVOT[1], SWING_PIVOT[2]);
    pivot.name = "swingPivot";
    for (const sx of [-0.7, 0.7]) {
      const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.5, 6), lam("rope", () => ({ color: "#a07a4c" })));
      rope.position.set(sx, -1.25, 0);
      pivot.add(rope);
    }
    const seat = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.12, 0.5), woodM);
    seat.position.set(0, -2.5, 0);
    pivot.add(seat);
    swing.add(pivot);
    this.swing = swing;
    R.add(swing);

    // foreground framing objects (none for vertical — see story.ts)
    for (const fg of FOREGROUND) {
      const o = kitClone(kit, fg.kit, fg.s ?? 1);
      if (!o) continue;
      o.position.set(...fg.pos); o.rotation.y = fg.yaw ?? 0; o.visible = false;
      this.fgs.push({ o, a: fg.a, b: fg.b }); R.add(o);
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
    // shot 7 (new bridge) is calm and intact; shot 8 (callback) is post-collapse — pose the deck accordingly
    const tau = id === 7 ? 10 : s.tau(t);
    const m = gertieState(tau), L = LIGHTS[s.light];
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
      const m2 = this.clouds[i], mat = m2.material as THREE.MeshBasicMaterial;
      m2.lookAt(cam.position.x, m2.position.y, cam.position.z);
      mat.map = this.cloudMaps[s.light][i % 4];
    }
    for (const g of this.fgs) g.o.visible = f >= g.a && f < g.b && g.a < s.b && g.b > s.a;
    // ---- deck: bounce + twist per segment; the midspan falls at the collapse, then sinks ----
    const u = collapseU(tau);
    for (const seg of this.deckSegs) {
      const pose = deckPose(seg.z, tau);
      seg.g.position.y = pose.y;
      seg.g.rotation.z = pose.roll;
      seg.g.visible = !(Math.abs(seg.z) < 21 && sunk(tau));
    }
    // ---- suspenders follow the cable top and the deck edge ----
    for (const sp of this.suspenders) {
      const pose = deckPose(sp.z, tau);
      const top = cableY(sp.z), bot = pose.y + Math.sin(pose.roll) * 4.2;
      const len = Math.max(0.5, top - bot);
      sp.m.position.set(sp.x, (top + bot) / 2, sp.z);
      sp.m.scale.y = len;
      sp.m.rotation.z = pose.roll;
      sp.m.visible = !(Math.abs(sp.z) < 21 && sunk(tau));
    }
    // ---- cars ride the deck ----
    for (const car of this.cars) {
      let z = car.baseZ;
      if (car.kind === 1) z = car.baseZ - tau * 0.35;
      if (car.kind === 2) z = car.baseZ + tau * 0.3;
      const pose = deckPose(z, tau);
      car.g.position.set(car.x, pose.y, z);
      car.g.rotation.z = pose.roll;
      car.g.rotation.y = car.kind === 0 ? 0 : Math.PI; // the other two drive the opposite way
      const onDeck = z > -115 && z < 115;
      car.g.visible = onDeck && id <= 5 && !(car.kind === 0 && sunk(tau)) && !(car.kind !== 0 && id >= 4);
      if (car.kind === 0 && id === 5) car.g.visible = true; // Coatsworth's car, with Tubby inside
    }
    // ---- swing (shot 6): the pivot swings, the kid pumps it ----
    const pivot = this.swing.getObjectByName("swingPivot");
    if (pivot) pivot.rotation.x = swingAngle(tau);
    this.swing.visible = id === 6;
    // ---- new-bridge truss + wreck ----
    this.truss.visible = id === 7;
    this.wreck.visible = id === 8;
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
