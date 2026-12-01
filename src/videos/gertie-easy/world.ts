// Tacoma Narrows, Puget Sound 1940 — EASY-RENDER version (GertieEasy, 720x1280, 30 fps, 2459 frames).
// Simplified from GertieShort: NO Kenney kit, NO lens blur / DOF, NO bloom, MSAA 0, shadow map 1024.
// Flat bright colours: the deck is one merged geometry per segment (slab + rails + centre line),
// 10 deck segments (not 24), 10 suspenders (not 22), 1 car, towers + truss merged to 1 mesh each.
// Water is BRIGHT blue with white flow streaks + foam; shores are grass with tufts, trees, houses,
// buoys and foam patches so no frame reads empty. ~52 world meshes + pooled actor/fx cards.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Batch, V, lam, house } from "./build";
import { ctex, grass, rep } from "./paint";
import { Pen } from "./toon";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage, DOGGEO } from "./cast";
import { FPS, D0, SHOTS, TOWER_Z, WATER_Y, camAt, gertieState, GertieState, V3, smooth, clamp01, FOREGROUND, ShotDef, deckPose, collapseU, sunk, swingAngle, SWING_PIVOT } from "./story";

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

/** bright blue river with white flow streaks + foam flecks (tiles along the flow) */
const riverTex = () => ctex("riverFlow", 256, 256, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 256, 0);
  gr.addColorStop(0, "#1e8ab8"); gr.addColorStop(0.5, "#2fc4e8"); gr.addColorStop(1, "#1e8ab8");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  for (let k = 0; k < 46; k++) {
    const x = r() * 256, y = r() * 256, len = 30 + r() * 90;
    g.strokeStyle = r() < 0.7 ? "rgba(255,255,255,0.55)" : "rgba(220,245,255,0.4)";
    g.lineWidth = 1.5 + r() * 3; g.lineCap = "round";
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 6, y + len); g.stroke();
  }
  for (let k = 0; k < 26; k++) {
    g.fillStyle = "rgba(255,255,255,0.75)";
    g.beginPath(); g.ellipse(r() * 256, r() * 256, 3 + r() * 7, 2 + r() * 4, 0, 0, 7); g.fill();
  }
});

/** horizontal quad facing up at height y covering x0..x1, z0..z1 */
function quadUp(x0: number, x1: number, z0: number, z1: number, u: number, v: number, y = 0) {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([x0, y, z1, x1, y, z1, x1, y, z0, x0, y, z1, x1, y, z0, x0, y, z0], 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, u, 0, u, v, 0, 0, u, v, 0, v], 2));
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

/** main cable height at z: tower tops (66) at z = +/-42, sag to 10 at midspan, down to 6 at the anchorages */
export const cableY = (z: number) => {
  const a = Math.abs(z);
  if (a <= TOWER_Z) return 10 + 56 * (a / TOWER_Z) ** 2;
  return 66 - 60 * Math.min(1, (a - TOWER_Z) / 73);
};
const DECK_N = 10;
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
  private clouds: THREE.Mesh[] = [];
  private deckSegs: { g: THREE.Mesh; z: number }[] = [];
  private suspenders: { m: THREE.Mesh; x: number; z: number }[] = [];
  private car: THREE.Group;
  private swing: THREE.Group;
  private truss: THREE.Mesh;
  private wreck: THREE.Mesh;
  private water: THREE.Mesh;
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
    // ---- 3 simple flat clouds (soft puff texture on a plane) ----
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

    // ---- water + shores (bright blue water, grass banks, houses, trees, buoys, foam) ----
    const b = new Batch();
    const waterMat = new THREE.MeshPhongMaterial({ map: rep(riverTex(), 12, 12), color: "#7fd4ea", specular: "#cfeef8", shininess: 120, transparent: true, opacity: 0.95 });
    this.water = new THREE.Mesh(quadUp(-300, 300, -300, 300, 60, 60, WATER_Y), waterMat);
    this.water.receiveShadow = true;
    R.add(this.water);
    M.grass = lam("grassTex", () => ({ map: rep(grass(), 1, 1) }));
    M.grassDark = lam("grassTexDark", () => ({ map: rep(grass(), 1, 1), color: "#7fae62" }));
    M.road = lam("shoreRoad", () => ({ color: "#7a7568" }));
    M.dark = lam("darkGround", () => ({ color: "#5a6a4a" }));
    b.add(quadUp(-300, 300, 115, 300, 60, 18, -0.4), M.grass); // near shore (z > 115)
    b.add(quadUp(-300, 300, -300, -115, 60, 18, -0.4), M.grass); // far shore
    b.add(quadUp(-5, 5, 115, 200, 1, 8, -0.35), M.road); // approach roads
    b.add(quadUp(-5, 5, -200, -115, 1, 8, -0.35), M.road);
    b.add(quadUp(-300, 300, -115, 115, 60, 23, -1.5), M.dark); // dark ground under the water edges (never seen, keeps the horizon full) — at y -1.5, below the deck's lowest bounce (-0.9 at midspan): at -0.5 the sinking deck flashed green through the road (QA pop candidates 24.0/24.8/26.5 s, 1 Des 2026)
    // shore town: brick houses on the near shore (kept clear of the S3b/S6a lenses at x -6..5, z 128..132)
    const heights = [7, 8.4, 9.8];
    for (const [hx, hz, hh2, si] of [[-22, 132, 0, 1], [-9, 142, 1, 4], [14, 140, 2, 2], [24, 134, 0, 5]] as const)
      house(b, hx, hz, Math.PI, 8, 8, heights[hh2 % 3], si, -0.4);
    for (let k = 0; k < 2; k++) house(b, 16 + k * 12, 138 + (k % 2) * 8, Math.PI, 8, 8, heights[(k + 1) % 3], (k * 2 + 4) % 8, -0.4);
    house(b, -16, -128, 0, 8, 8, 8.4, 2, -0.4); // far-shore house so the background is not empty water
    house(b, 18, -132, 0, 8, 8, 7, 6, -0.4);
    // simple trees: trunk + 3 leaf balls, merged into the batch (2 meshes for all trees)
    const trunkM = lam("treeTrunk", () => ({ color: "#6e4b33" }));
    const leafM = twoTone(new THREE.MeshLambertMaterial({ color: "#57a844" }), 0.15);
    const trunkGeo = new THREE.CylinderGeometry(0.25, 0.35, 3.6, 8);
    const leafGeo = new THREE.SphereGeometry(1, 12, 10);
    for (const [tx, tz, th] of [[-14, 122, 9], [14, 126, 8], [-20, 148, 8], [20, 150, 7], [-16, -128, 9], [18, -132, 8.5], [-30, 160, 7], [30, 165, 8]] as const) {
      b.add(trunkGeo, trunkM, new THREE.Matrix4().compose(new THREE.Vector3(tx, th * 0.2, tz), new THREE.Quaternion(), new THREE.Vector3(1, 1, 1)));
      for (const [ox, oy, oz, r] of [[0, th * 0.55, 0, th * 0.28], [0.4, th * 0.42, 0.2, th * 0.18], [-0.35, th * 0.45, -0.15, th * 0.16]] as const) {
        b.add(leafGeo, leafM, new THREE.Matrix4().compose(new THREE.Vector3(tx + ox, oy, tz + oz), new THREE.Quaternion(), new THREE.Vector3(r, r, r)));
      }
    }
    // grass tufts along the shore edges so the grass reads as 3D grass
    const tuftGeo = new THREE.ConeGeometry(0.32, 0.75, 5);
    const tuftSpots: [number, number, number][] = [
      [-8, 118, 1.2], [8, 120, 1], [-12, 130, 1.3], [12, 145, 1], [-24, 125, 1.1], [26, 128, 1.2],
      [-6, -118, 1], [10, -120, 1.2], [-18, -125, 1.1], [22, -122, 1], [-30, 140, 1], [30, 155, 1.2],
    ];
    tuftSpots.forEach(([tx, tz, ts], i) => {
      const m4 = new THREE.Matrix4().compose(new THREE.Vector3(tx, 0.32 * ts, tz), new THREE.Quaternion(), new THREE.Vector3(ts, ts, ts));
      b.add(tuftGeo, i % 2 ? M.grass : M.grassDark, m4);
    });
    // buoys in the water + white foam patches at the tower bases
    const buoyM = lam("buoy", () => ({ color: "#e86a2c" }));
    const foamM = twoTone(new THREE.MeshLambertMaterial({ color: "#f6fcff", transparent: true, opacity: 0.95 }), 0.15);
    const buoyGeo = new THREE.SphereGeometry(0.7, 10, 8);
    for (const [bx, bz] of [[-14, 30], [16, -20], [-18, -60], [20, 55]] as const)
      b.add(buoyGeo, buoyM, new THREE.Matrix4().compose(new THREE.Vector3(bx, WATER_Y + 0.5, bz), new THREE.Quaternion(), new THREE.Vector3(1, 1, 1)));
    const foamGeo = new THREE.SphereGeometry(1, 10, 8);
    for (const [fx, fz, fs] of [[-5, 42, 3], [5, 42, 2.6], [-5, -42, 3], [5, -42, 2.6], [0, 0, 4], [-8, 10, 2.2], [8, -10, 2.2]] as const)
      b.add(foamGeo, foamM, new THREE.Matrix4().compose(new THREE.Vector3(fx, WATER_Y + 0.25, fz), new THREE.Quaternion(), new THREE.Vector3(fs, 0.4, fs * 0.7)));
    b.build(R);

    // ---- the bridge: merged towers, cables, 10 deck segments, 10 suspenders ----
    const steel = twoTone(new THREE.MeshPhongMaterial({ color: "#5a6a5e", specular: "#8a8a8a", shininess: 35 }), 0.15);
    const steelDark = twoTone(new THREE.MeshPhongMaterial({ color: "#3a443c", specular: "#6a6a6a", shininess: 30 }), 0.15);
    const deckMat = twoTone(new THREE.MeshPhongMaterial({ color: "#4a4a48", specular: "#5a5a5a", shininess: 20 }), 0.15);
    const railMat = twoTone(new THREE.MeshPhongMaterial({ color: "#6a7a6a", specular: "#7a7a7a", shininess: 25 }), 0.15);
    const lineMat = new THREE.MeshBasicMaterial({ color: "#d9c25a" });
    const cableMat = twoTone(new THREE.MeshPhongMaterial({ color: "#2e3430", specular: "#5a5a5a", shininess: 30 }), 0.15);
    for (const tz of [-TOWER_Z, TOWER_Z]) {
      // one merged mesh per tower: 2 legs + 3 cross beams
      const parts = [
        boxAt(1.4, 68, 1.4, -5.2, 34, tz), boxAt(1.4, 68, 1.4, 5.2, 34, tz),
        boxAt(11.8, 1.6, 1.6, 0, 22, tz), boxAt(11.8, 1.6, 1.6, 0, 45, tz), boxAt(11.8, 1.6, 1.6, 0, 66, tz),
      ];
      const tower = new THREE.Mesh(mergeGeometries(parts)!, steel);
      tower.castShadow = true; tower.receiveShadow = true;
      R.add(tower);
    }
    for (const sx of [-4.5, 4.5]) {
      const pts: THREE.Vector3[] = [];
      for (let z = -115; z <= 115; z += 7.7) pts.push(new THREE.Vector3(sx, cableY(z), z));
      const cable = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 64, 0.28, 8), cableMat);
      cable.castShadow = true;
      R.add(cable);
    }
    // deck segment: slab + 2 rails + centre line merged with groups -> 1 mesh, 4 materials
    const segGeos = [
      boxAt(8, 0.8, DECK_LEN + 0.15, 0, -0.4, 0),
      boxAt(0.18, 1.0, DECK_LEN, -3.9, 0.5, 0),
      boxAt(0.18, 1.0, DECK_LEN, 3.9, 0.5, 0),
      boxAt(0.18, 0.06, DECK_LEN, 0, 0.04, 0),
    ];
    const segGeo = mergeGeometries(segGeos, true)!;
    const segMats = [deckMat, railMat, railMat, lineMat];
    for (let i = 0; i < DECK_N; i++) {
      const z = -115 + (i + 0.5) * DECK_LEN;
      const g = new THREE.Mesh(segGeo, segMats);
      g.castShadow = true; g.receiveShadow = true;
      g.position.set(0, 0, z);
      this.deckSegs.push({ g, z });
      R.add(g);
    }
    // suspenders: thin rods from the main cable down to the deck edge, re-posed every frame
    const suspGeo = new THREE.CylinderGeometry(0.06, 0.06, 1, 6);
    for (let z = -32; z <= 32; z += 16) for (const sx of [-4.2, 4.2]) {
      const m = new THREE.Mesh(suspGeo, cableMat);
      this.suspenders.push({ m, x: sx, z });
      R.add(m);
    }
    // ---- the new bridge's open truss (shot 7 only): X-braces merged to 1 mesh so the wind passes through
    {
      const parts: THREE.BufferGeometry[] = [];
      for (let z = -100; z <= 100; z += 20) for (const sx of [-4.4, 4.4]) {
        parts.push(boxAt(0.16, 5.2, 0.16, sx, 2.6, z + 5, 0.6, 0, 0));
        parts.push(boxAt(0.16, 5.2, 0.16, sx, 2.6, z + 5, -0.6, 0, 0));
        parts.push(boxAt(0.16, 0.16, 20, sx, 5.0, z + 10));
      }
      this.truss = new THREE.Mesh(mergeGeometries(parts)!, steelDark);
      this.truss.visible = false;
      R.add(this.truss);
    }
    // ---- the wreck under the water (shot 8 only): 3 tilted deck pieces merged to 1 mesh
    {
      const parts = [
        boxAt(8, 0.8, 9, -2, WATER_Y - 1.6, -6, 0.5, 0.4, 0.25),
        boxAt(8, 0.8, 9, 3, WATER_Y - 1.6, 4, -0.4, -0.7, -0.2),
        boxAt(8, 0.8, 9, 0, WATER_Y - 1.6, 14, 0.3, 1.2, 0.15),
      ];
      this.wreck = new THREE.Mesh(mergeGeometries(parts)!, deckMat);
      this.wreck.visible = false;
      R.add(this.wreck);
    }

    // ---- Coatsworth's 1940 car (1 car, 3 meshes: body + cab + wheels) ----
    {
      const g = new THREE.Group();
      const bm = twoTone(new THREE.MeshPhongMaterial({ color: "#2b3a4a", specular: "#8a8a8a", shininess: 40 }), 0.15);
      const tm = twoTone(new THREE.MeshPhongMaterial({ color: "#1a2632", specular: "#6a6a6a", shininess: 30 }), 0.15);
      const body = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.6, 4.2), bm);
      body.position.y = 0.55; body.castShadow = true;
      g.add(body);
      const cab = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.55, 2.2), tm);
      cab.position.set(0, 1.1, -0.3); cab.castShadow = true;
      g.add(cab);
      const wheels = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.5, 3.6), steelDark);
      wheels.position.y = 0.25;
      g.add(wheels);
      this.car = g;
      R.add(g);
    }

    // ---- the shore swing (shot 6): merged A-frame + merged ropes/seat on a pivot ----
    {
      const swing = new THREE.Group();
      const woodM = lam("swingWood", () => ({ color: "#6e4b33" }));
      const frameParts: THREE.BufferGeometry[] = [];
      for (const [sx, sz] of [[-1.2, -0.8], [1.2, -0.8], [-1.2, 0.8], [1.2, 0.8]] as const) {
        const leg = new THREE.CylinderGeometry(0.07, 0.07, 3.9, 8);
        leg.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(sx, 1.7, SWING_PIVOT[2] + sz),
          new THREE.Quaternion().setFromEuler(new THREE.Euler(sz < 0 ? 0.35 : -0.35, 0, sx < 0 ? 0.3 : -0.3)), new THREE.Vector3(1, 1, 1)));
        frameParts.push(leg);
      }
      const bar = new THREE.CylinderGeometry(0.08, 0.08, 2.6, 8);
      bar.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(0, SWING_PIVOT[1], SWING_PIVOT[2]),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, Math.PI / 2)), new THREE.Vector3(1, 1, 1)));
      frameParts.push(bar);
      const frame = new THREE.Mesh(mergeGeometries(frameParts)!, woodM);
      swing.add(frame);
      const pivot = new THREE.Group();
      pivot.position.set(0, SWING_PIVOT[1], SWING_PIVOT[2]);
      pivot.name = "swingPivot";
      const ropeParts: THREE.BufferGeometry[] = [];
      for (const sx of [-0.7, 0.7]) {
        const rope = new THREE.CylinderGeometry(0.03, 0.03, 2.5, 6);
        rope.applyMatrix4(new THREE.Matrix4().makeTranslation(sx, -1.25, 0));
        ropeParts.push(rope);
      }
      ropeParts.push(boxAt(1.6, 0.12, 0.5, 0, -2.5, 0));
      const hang = new THREE.Mesh(mergeGeometries(ropeParts)!, woodM);
      pivot.add(hang);
      swing.add(pivot);
      this.swing = swing;
      R.add(swing);
    }

    // foreground framing objects: none for vertical (see story.ts)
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
      const m2 = this.clouds[i];
      m2.lookAt(cam.position.x, m2.position.y, cam.position.z);
    }
    // ---- deck: bounce + twist per segment; the midspan falls at the collapse, then sinks ----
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
    // ---- Coatsworth's car rides the deck (stops on it, falls with it) ----
    {
      const z = -8;
      const pose = deckPose(z, tau);
      this.car.position.set(1.8, pose.y, z);
      this.car.rotation.z = pose.roll;
      this.car.visible = id <= 5 && !sunk(tau);
      if (id === 5) this.car.visible = true; // Coatsworth's car, with Tubby inside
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
