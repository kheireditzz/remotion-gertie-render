// Mount St. Helens, Washington, 1980: a perfect snow-capped cone far north, Spirit Lake + Harry Truman's
// lodge on its south shore, evergreen forest in the valley, Johnston's ridge post, and the lateral blast
// that takes the summit off. One three.js scene posed per frame from the story timeline (story.ts).
// update(id, f, camera) poses everything for shot `id` at frame f (pure function of id + f).
// Reuses the bridge short's sky / light / cloud machinery.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { staticFile } from "remotion";
import { Batch, V, lam, house, prop, Kit, kitClone } from "./build";
import { ctex, grassHD, stoneHD, cloudHD } from "./paint";
import { Pen } from "./toon";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, D0, SHOTS, MTN, PEAK_Y, CRATER_Y, LAKE, LODGE, POST, BLAST, CORK, camAt, stHelensState, StHelensState, V3, smooth, clamp01, FOREGROUND, ShotDef } from "./story";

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
// az 160 puts the sun behind the camera so the lodge faces (and the characters in front of them) are lit, not in shade
const SUN_SHOT: Record<number, { az?: number; el?: number }> = { 3: { az: 160 }, 5: { az: 160 }, 6: { az: 160 } };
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
  private fog = new THREE.Fog("#bccbec", 120, 900);
  private sunDisc: THREE.Sprite; private sunHalo: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private cloudMaps: Record<"day" | "golden", THREE.Texture[]>;
  private fgs: { o: THREE.Object3D; a: number; b: number }[] = [];
  private clouds: THREE.Mesh[] = [];
  private steam: { m: THREE.Mesh; mat: THREE.MeshLambertMaterial; top: V3; k: number }[] = [];
  private coneGroup: THREE.Group; private craterGroup: THREE.Group;
  private bulgeMesh: THREE.Mesh; private slideMesh: THREE.Mesh; private debrisMesh: THREE.Mesh;
  private blastGroup: THREE.Group; private ashColumn: THREE.Mesh; private ashColumnMat: THREE.MeshLambertMaterial; private domeMesh: THREE.Mesh;
  private lodgeGroup: THREE.Group; private lodgeDebris: THREE.Group;
  private bottleGroup: THREE.Group; private corkMesh: THREE.Mesh;
  private ashGround: THREE.Mesh;
  private trees: { o: THREE.Object3D; d: number }[] = [];
  private fallen: THREE.Group;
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

    // ---- ground: green valley floor, Spirit Lake, ash overlay (after the blast) ----
    const b = new Batch();
    M.grass = lam("grassHD", () => ({ map: grassHD() }));
    M.lake = lam("lake", () => ({ color: "#2e7f9e" }));
    M.rockFar = lam("rockFar", () => ({ color: "#7a7568" }));
    b.add(quadUp(-520, 520, -680, 320, 104, 100), M.grass); // valley floor, runs under the whole mountain
    b.add(quadUp(-520, 520, -680, -650, 104, 3, -0.05), M.rockFar); // far ground behind the mountain
    b.add(quadUp(-48, 48, -132, -62, 9.6, 7, 0.12), M.lake); // Spirit Lake
    // loggers' houses (shot 5) + the observatory hut (shots 5, 7) are static Batch houses
    house(b, -14, 30, Math.PI, 7, 6, 5, 1);
    house(b, -22, 40, Math.PI * 0.9, 6, 6, 4.5, 3);
    house(b, -7, 40, Math.PI * 1.1, 6, 6, 4.5, 5);
    house(b, -24, 55, Math.PI / 2, 4, 4, 3, 2); // Johnston's ridge post hut
    b.build(R);
    // ash-grey ground wash over the valley once the blast flattens it
    const ashM = new THREE.MeshLambertMaterial({ color: "#8a8378", transparent: true, opacity: 0 });
    this.ashGround = new THREE.Mesh(quadUp(-160, 160, -150, 130, 32, 28, 0.06), ashM);
    this.ashGround.receiveShadow = true;
    R.add(this.ashGround);

    // ---- the mountain: intact cone + snow cap ----
    const rock = twoTone(new THREE.MeshLambertMaterial({ color: "#6e6258" }), 0.15);
    const rockDark = twoTone(new THREE.MeshLambertMaterial({ color: "#4a423c" }), 0.15);
    const snow = twoTone(new THREE.MeshLambertMaterial({ color: "#f4f7fb" }), 0.15);
    const cone = new THREE.Group();
    const coneBody = new THREE.Mesh(new THREE.ConeGeometry(190, PEAK_Y, 48), rock);
    coneBody.position.y = PEAK_Y / 2; coneBody.castShadow = true; coneBody.receiveShadow = true;
    cone.add(coneBody);
    // snow cap: the top 50 m of the cone (base radius 190 * (1 - 80/130) = 73.1)
    const cap = new THREE.Mesh(new THREE.ConeGeometry(73.1, 50, 48), snow);
    cap.position.y = 80 + 50 / 2; cap.castShadow = true;
    cone.add(cap);
    cone.position.set(MTN[0], MTN[1], MTN[2]);
    this.coneGroup = cone;
    R.add(cone);

    // ---- the crater: truncated cone + dark crater floor + lava dome ----
    const craterG = new THREE.Group();
    const stump = new THREE.Mesh(new THREE.CylinderGeometry(48, 190, CRATER_Y, 48, 1, false), rock);
    stump.position.y = CRATER_Y / 2; stump.castShadow = true; stump.receiveShadow = true;
    craterG.add(stump);
    const floor = new THREE.Mesh(new THREE.CircleGeometry(48, 48), rockDark);
    floor.rotation.x = -Math.PI / 2; floor.position.y = CRATER_Y + 0.1;
    craterG.add(floor);
    // a few pale snow patches survive on the crater rim
    // LOCAL coords inside craterG (already at MTN): patches sit on the rim ring (radius ~48)
    for (const [x, z, s] of [[-36, -28, 20], [34, -22, 16], [0, -46, 18]] as const) {
      const p = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), snow);
      p.position.set(x, CRATER_Y + 1, z); p.scale.set(s, s * 0.28, s * 0.7);
      craterG.add(p);
    }
    // lava dome: big + glowing, so it reads above the crater rim at sunset (a small dark dome was invisible
    // in the crater shadow from 500 m). Emissive orange passes through twoTone (separate shader chunk) and
    // trips the bloom pass (threshold 1.0), so the dome glows like fresh lava at golden hour.
    this.domeMesh = new THREE.Mesh(new THREE.ConeGeometry(30, 30, 24),
      twoTone(new THREE.MeshLambertMaterial({ color: "#d96a2a" }), 0.15));
    this.domeMesh.position.set(0, CRATER_Y + 12, 0); // LOCAL: craterG is already at MTN (was z=-420 -> world -840, hidden)
    this.domeMesh.castShadow = true;
    craterG.add(this.domeMesh);
    craterG.position.set(MTN[0], MTN[1], MTN[2]);
    craterG.visible = false;
    this.craterGroup = craterG;
    R.add(craterG);

    // ---- the bulge on the north face (grows 12.4 -> 29.5 s, gone with the face) ----
    this.bulgeMesh = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), twoTone(new THREE.MeshLambertMaterial({ color: "#7a6f63" }), 0.15));
    this.bulgeMesh.position.set(0, 55, -308);
    this.bulgeMesh.castShadow = true;
    this.bulgeMesh.visible = false;
    R.add(this.bulgeMesh);

    // ---- the landslide slab + the debris it leaves at the valley ----
    this.slideMesh = new THREE.Mesh(new THREE.BoxGeometry(36, 6, 26), rock);
    this.slideMesh.castShadow = true; this.slideMesh.receiveShadow = true;
    this.slideMesh.visible = false;
    R.add(this.slideMesh);
    this.debrisMesh = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12), rock);
    this.debrisMesh.position.set(0, 1.5, -150); this.debrisMesh.scale.set(36, 4.5, 22);
    this.debrisMesh.castShadow = true; this.debrisMesh.receiveShadow = true;
    this.debrisMesh.visible = false;
    R.add(this.debrisMesh);

    // ---- the lateral blast cloud + the ash column ----
    const blastMat = new THREE.MeshLambertMaterial({ color: "#8a7a6a", transparent: true, opacity: 0.92 });
    const blast = new THREE.Group();
    const cloudDefs: [number, number, number, number][] = [ // x, y, z, radius (relative to group origin)
      [0, 0, 0, 34], [-26, -6, 10, 24], [26, -4, 8, 24], [0, 14, -6, 22], [-12, 8, 16, 18], [14, 10, 14, 18],
    ];
    for (const [x, y, z, r] of cloudDefs) {
      const s = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), blastMat);
      s.position.set(x, y, z);
      blast.add(s);
    }
    blast.visible = false;
    this.blastGroup = blast;
    R.add(blast);
    this.ashColumnMat = new THREE.MeshLambertMaterial({ color: "#7a7268", transparent: true, opacity: 0.85, side: THREE.DoubleSide });
    this.ashColumn = new THREE.Mesh(new THREE.ConeGeometry(34, 220, 24, 1, true), this.ashColumnMat);
    this.ashColumn.position.set(0, CRATER_Y + 110, MTN[2]); // MTN z = -420 now
    this.ashColumn.visible = false;
    R.add(this.ashColumn);

    // ---- Harry's lodge (its own group, so it can be buried) + its debris ----
    this.lodgeGroup = new THREE.Group();
    const lodgeM = lam("lodgeWood", () => ({ color: "#8a6a4a" }));
    const lodgeRoof = lam("lodgeRoof", () => ({ color: "#5a3a2a" }));
    const lodgeBody = new THREE.Mesh(new THREE.BoxGeometry(9, 4.5, 7), lodgeM);
    lodgeBody.position.y = 2.25; lodgeBody.castShadow = true; lodgeBody.receiveShadow = true;
    this.lodgeGroup.add(lodgeBody);
    const lodgeTop = new THREE.Mesh(new THREE.ConeGeometry(6.8, 2.6, 4), lodgeRoof);
    lodgeTop.position.y = 5.8; lodgeTop.rotation.y = Math.PI / 4; lodgeTop.castShadow = true;
    this.lodgeGroup.add(lodgeTop);
    const lodgeChim = new THREE.Mesh(new THREE.BoxGeometry(0.8, 2.2, 0.8), lam("lodgeStone", () => ({ map: stoneHD("lodgeHD") })));
    lodgeChim.position.set(2.5, 6.2, -1.5);
    this.lodgeGroup.add(lodgeChim);
    this.lodgeGroup.position.set(LODGE[0], LODGE[1], LODGE[2]);
    R.add(this.lodgeGroup);
    // debris where the lodge stood (tilted planks + a roof slab, half-buried in ash)
    this.lodgeDebris = new THREE.Group();
    const debM = lam("debrisWood", () => ({ color: "#6e4b33" }));
    for (const [x, z, yaw, tilt, w, h] of [[-1, -1, 0.5, 0.4, 3, 0.3], [2, 1, 1.2, 0.7, 2.4, 0.25], [0, 2, 2.0, 0.3, 3.4, 0.3], [-2, 1.5, 0.9, 0.9, 1.8, 0.25]] as const) {
      const p = new THREE.Mesh(new THREE.BoxGeometry(w, h, 1.4), debM);
      p.position.set(x, 0.25, z); p.rotation.set(tilt, yaw, tilt * 0.5); p.castShadow = true;
      this.lodgeDebris.add(p);
    }
    this.lodgeDebris.position.set(LODGE[0], 0, LODGE[2]);
    this.lodgeDebris.visible = false;
    R.add(this.lodgeDebris);

    // ---- Johnston's radio mast at the ridge post ----
    const mast = new THREE.Group();
    const mastM = lam("mastSteel", () => ({ color: "#4a4642" }));
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 7, 8), mastM);
    pole.position.y = 3.5; pole.castShadow = true;
    mast.add(pole);
    const dish = new THREE.Mesh(new THREE.ConeGeometry(0.7, 0.5, 12, 1, true), mastM);
    dish.position.set(0.4, 6.4, 0); dish.rotation.z = -0.9;
    mast.add(dish);
    mast.position.set(POST[0] - 2, 0, POST[2] - 1);
    R.add(mast);

    // ---- the champagne bottle (shot 6 only): table + bottle + flying cork ----
    const bottle = new THREE.Group();
    const tableM = lam("tableWood", () => ({ color: "#6e4b33" }));
    const top = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.14, 1.4), tableM);
    top.position.y = 0.95; top.castShadow = true;
    bottle.add(top);
    for (const [x, z] of [[-1.15, -0.55], [1.15, -0.55], [-1.15, 0.55], [1.15, 0.55]] as const) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.95, 0.14), tableM);
      leg.position.set(x, 0.48, z);
      bottle.add(leg);
    }
    const glassM = twoTone(new THREE.MeshPhongMaterial({ color: "#1e4a22", specular: "#8a8a8a", shininess: 60 }), 0.15);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.62, 16), glassM);
    body.position.set(0, 1.35, 0); body.castShadow = true;
    bottle.add(body);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.11, 0.3, 12), glassM);
    neck.position.set(0, 1.8, 0); neck.castShadow = true;
    bottle.add(neck);
    const foil = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.12, 12), lam("foilGold", () => ({ color: "#d9a441" })));
    foil.position.set(0, 1.98, 0);
    bottle.add(foil);
    this.corkMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.06, 0.14, 10), lam("cork", () => ({ color: "#c9a06a" })));
    this.corkMesh.position.set(0, 2.08, 0);
    this.corkMesh.castShadow = true;
    bottle.add(this.corkMesh);
    bottle.position.set(0, 0, 20);
    bottle.visible = false;
    this.bottleGroup = bottle;
    R.add(bottle);

    // ---- forest: standing trees (Kenney clones, toggled per frame) + fallen trunks (after the blast) ----
    const treeNames = ["tree_oak", "tree_default", "tree_detailed", "tree_fat", "tree_cone", "tree-high-round"];
    const treeSpots: [number, number, number][] = [];
    for (let i = 0; i < 42; i++) {
      const a = (i * 2.39996) % (Math.PI * 2); // golden-angle scatter
      const rr = 30 + ((i * 37) % 150);
      const x = Math.cos(a) * rr * 1.4, z = -40 + Math.sin(a) * rr * 0.9 + rr * 0.35;
      if (Math.abs(x) < 14 && z > -70 && z < 30) continue; // keep the lodge / bottle sight-lines clear
      if (z < -140) continue;
      treeSpots.push([x, z, 6 + ((i * 13) % 7)]);
    }
    for (const [x, z, h] of treeSpots) {
      const o = kitClone(kit, treeNames[Math.floor(Math.abs(x + z)) % treeNames.length], h);
      if (!o) continue;
      o.position.set(x, 0, z); o.rotation.y = (x * 0.7 + z) % 6.28;
      this.trees.push({ o, d: Math.hypot(x, z + 300) });
      R.add(o);
    }
    // fallen trunks: lie pointing away from the mountain (+z), grey-brown, in the blast zone
    this.fallen = new THREE.Group();
    const trunkM = lam("trunk", () => ({ color: "#6a4a30" }));
    const leafM = lam("fallenLeaf", () => ({ color: "#5a6a3a" }));
    for (let i = 0; i < 26; i++) {
      const a = ((i * 2.39996) % (Math.PI * 2));
      const rr = 20 + ((i * 29) % 110);
      const x = Math.cos(a) * rr * 1.2, z = -120 + rr * 0.85;
      const t = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 7, 8), trunkM);
      trunk.rotation.x = Math.PI / 2; trunk.position.y = 0.3; trunk.castShadow = true;
      t.add(trunk);
      const crown = new THREE.Mesh(new THREE.SphereGeometry(1.4, 10, 8), leafM);
      crown.position.set(0, 0.5, -3.6); crown.scale.set(1, 0.6, 1.4);
      t.add(crown);
      t.position.set(x, 0, z); t.rotation.y = (Math.sin(i * 3.1) * 0.35);
      this.fallen.add(t);
    }
    this.fallen.visible = false;
    R.add(this.fallen);

    // ---- steam vents on the mountain (grumbling, 12.4 -> 38.34 s) ----
    const smokeT = smokeTex();
    for (const [top, n] of [[[0, 62, -306], 5], [[-8, 88, -410], 4], [[6, 84, -408], 4]] as const)
      for (let k = 0; k < n; k++) {
        const mat = new THREE.MeshLambertMaterial({ map: smokeT, transparent: true, depthWrite: false });
        const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
        m.layers.set(NOINK);
        this.steam.push({ m, mat, top: top as unknown as V3, k: k / n }); R.add(m);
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
    const t = f / FPS, s = SHOTS[id - 1], tau = s.tau(t), m = stHelensState(tau), L = LIGHTS[s.light];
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
    // the mountain stands ~400 m from the valley cameras, so the fog must reach far past the bridge short's 300 m
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(m.blast > 0 ? "#b8a894" : L.fog, this.fog.color); // ash-grey haze once the blast goes off
    this.fog.near = 120; this.fog.far = 950;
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
    // ---- the mountain: intact cone until the blast, then the crater stump + lava dome ----
    // quake shake: the whole cone shudders sideways while the quake runs (29.5-31.7 s)
    const shake = m.quake * 0.9 * Math.sin(t * 26);
    this.coneGroup.visible = !m.crater;
    this.craterGroup.visible = m.crater;
    if (!m.crater) this.coneGroup.position.x = MTN[0] + shake;
    // ---- the bulge swells on the north face ----
    this.bulgeMesh.visible = m.bulge > 0.01 && !m.crater;
    if (this.bulgeMesh.visible) {
      // flat and embedded in the face (was a floating dark lens): thin in z, sunk into the cone slope
      const u = m.bulge;
      this.bulgeMesh.scale.set(7 + 13 * u, 3.5 + 6 * u, 2.5 + 4 * u);
      this.bulgeMesh.position.set(shake, 55, -309 + 2 * u);
    }
    // ---- the landslide slab runs down the north face, then rests as debris ----
    // the slab runs down the face, then sinks into the debris mound (hidden once settled, so it never
    // looms as a black wedge in front of the lens)
    this.slideMesh.visible = m.slide > 0.01 && m.slide < 0.9;
    if (this.slideMesh.visible) {
      const u = m.slide;
      this.slideMesh.position.set(0, 58 - 54 * u, -320 + 170 * u);
      this.slideMesh.rotation.set(0.25 * u, 0.2 * u, 0.15 * u);
    }
    this.debrisMesh.visible = m.slide > 0.85;
    // ---- the blast cloud expands south over the valley, then THINS OUT 50-60 s: a giant opaque
    // cloud left hanging would sit between the valley cameras and the mountain and black out shots 5-8
    // (that is what killed the f=2360 callback still) — so it shrinks away, and the ash column fades too.
    const blastFade = 1 - smooth((tau - 50) / 10);
    this.blastGroup.visible = m.blast > 0.01 && blastFade > 0.01;
    if (this.blastGroup.visible) {
      const u = m.blast;
      const sc2 = (0.15 + 2.6 * u) * (0.25 + 0.75 * blastFade);
      this.blastGroup.scale.set(sc2, sc2 * (0.55 + 0.2 * u), sc2);
      this.blastGroup.position.set(0, 40 + 8 * u, -290 + 95 * u);
    }
    const ashFade = 1 - smooth((tau - 62) / 12);
    this.ashColumn.visible = m.ash > 0.01 && ashFade > 0.01;
    if (this.ashColumn.visible) {
      this.ashColumn.scale.set(1, Math.max(0.05, m.ash), 1);
      this.ashColumnMat.opacity = 0.85 * ashFade;
    }
    // ---- the lava dome grows back in the crater ----
    this.domeMesh.visible = m.crater;
    this.domeMesh.scale.setScalar(Math.max(0.05, m.dome));
    // ---- the lodge stands until the blast buries it; debris marks the spot after ----
    this.lodgeGroup.visible = !m.crater;
    this.lodgeDebris.visible = m.crater;
    // ---- the champagne bottle lives only in shot 6; the cork flies on "knocked the cork out" ----
    this.bottleGroup.visible = id === 6;
    if (id === 6) {
      const cu = clamp01((tau - CORK) / 0.9);
      this.corkMesh.position.set(0, 2.08 + 1.6 * cu, 0.9 * cu);
      this.corkMesh.rotation.z = 1.2 * cu;
    }
    // ---- ash wash over the valley + the flattened forest ----
    (this.ashGround.material as THREE.MeshLambertMaterial).opacity = 0.55 * m.flat;
    this.ashGround.visible = m.flat > 0.01;
    this.fallen.visible = m.flat > 0.05;
    for (const tr of this.trees) tr.o.visible = m.flat < 0.5 || tr.d > 150;
    // ---- steam vents while the mountain grumbles ----
    const steamLive = tau >= 12.4 && tau < BLAST;
    for (const sm of this.steam) {
      const u = (t * 0.11 + sm.k) % 1, sz = 3 + u * 9;
      sm.m.visible = steamLive;
      if (!steamLive) continue;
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
