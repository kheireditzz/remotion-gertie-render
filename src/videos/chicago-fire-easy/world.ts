// Chicago, October 1871: a wooden city on DeKoven Street — houses and board sidewalks of dry wood,
// the O'Leary barn, a fire that runs down the street on a south-west wind, and, after it, a city
// rebuilt in stone and steel. One three.js scene posed per frame from the story timeline (story.ts).
// update(id, f, camera) poses everything for shot `id` at frame f (pure function of id + f).
// Reuses the bridge short's sky / light / cloud machinery.
import * as THREE from "three";
import { Batch, V, lam, quad, tri } from "./build";
import { ctex, grass, rep } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage, COWGEO } from "./cast";
import { FPS, SHOTS, camAt, chicagoState, ChicagoState, ShotDef, V3, burnAt, flameU, campFlame, BARN, CAMPFIRE_POS, TOWER_POS, SKY_POS } from "./story";

// ---------------- assets (EASY: no Kenney kit, no GLTF loading) ----------------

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
const SUN_SHOT: Record<number, { az?: number; el?: number }> = { 2: { az: 160 }, 3: { az: 160 }, 5: { az: 160 }, 6: { az: 120 }, 7: { az: 120 } };

/** horizontal quad facing up at height y covering x0..x1, z0..z1 */
function quadUp(x0: number, x1: number, z0: number, z1: number, u: number, v: number, y = 0) {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([x0, y, z1, x1, y, z1, x1, y, z0, x0, y, z1, x1, y, z0, x0, y, z0], 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, u, 0, u, v, 0, 0, u, v, 0, v], 2));
  return g;
}

// house front positions along the street (must match cast.ts): rows at x = +/-12.5, yard gap at the barn
const HOUSE_Z = [-63, -54, -45, -27, -18, -9, 0, 9, 18, 27, 36, 45, 54, 63];
const WOOD_SI = [1, 3, 4, 5]; // wood-toned house styles (ochre, timber frame, straw, terracotta sand)
const HOUSE_H = [7, 8.4];

// EASY flat house: box walls + prism roof + flat windows, all merged into the batch
// (no facadeHD / roofHD canvas textures — flat colours only).
const HOUSE_COLS = ["#ecdab2", "#d8a95f", "#c47a5c", "#efdcb8", "#ddbd78", "#cc9a6c"];
const HOUSE_ROOFS = ["#d27a62", "#b8644f", "#8f97a8", "#c9775a"];
function easyHouse(b: Batch, x: number, z: number, yaw: number, w: number, d: number, h: number, si: number, y = 0) {
  const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, y, z);
  const wallM = lam("ehWall" + (si % 3), () => ({ color: HOUSE_COLS[si % 3] }));
  const roofM = lam("ehRoof" + (si % 2), () => ({ color: HOUSE_ROOFS[si % 2], side: THREE.DoubleSide }));
  const winM = lam("ehWin", () => ({ color: "#2f4a5a" }));
  const hw = w / 2, hd = d / 2, rh = d * 0.42;
  b.add(new THREE.BoxGeometry(w, h, d), wallM, m.clone().multiply(new THREE.Matrix4().makeTranslation(0, h / 2, 0)));
  b.add(quad(V(-hw - 0.3, h, hd + 0.3), V(hw + 0.3, h, hd + 0.3), V(hw + 0.3, h + rh, 0), V(-hw - 0.3, h + rh, 0)), roofM, m);
  b.add(quad(V(hw + 0.3, h, -hd - 0.3), V(-hw - 0.3, h, -hd - 0.3), V(-hw - 0.3, h + rh, 0), V(hw + 0.3, h + rh, 0)), roofM, m);
  b.add(tri(V(-hw, h, -hd), V(-hw, h, hd), V(-hw, h + rh, 0)), wallM, m);
  b.add(tri(V(hw, h, hd), V(hw, h, -hd), V(hw, h + rh, 0)), wallM, m);
  const nWin = Math.max(1, Math.floor(w / 2.2)), nFl = Math.max(1, Math.floor(h / 2.8));
  for (let fl = 0; fl < nFl; fl++) for (let i = 0; i < nWin; i++) {
    const px = -hw + ((i + 0.5) / nWin) * w;
    b.add(new THREE.PlaneGeometry(0.9, 1.2), winM,
      new THREE.Matrix4().multiplyMatrices(m, new THREE.Matrix4().makeTranslation(px, fl * 2.8 + 1.6, hd + 0.02)));
  }
  b.add(new THREE.BoxGeometry(0.8, 1.6, 0.8), wallM,
    m.clone().multiply(new THREE.Matrix4().makeTranslation(hw * 0.45, h + rh * 0.5, -hd * 0.3)));
}

type Mats = Record<string, THREE.Material>;

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private cowActors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight; private fill: THREE.DirectionalLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#bccbec", 25, 420);
  private sunDisc: THREE.Sprite; private sunHalo: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private clouds: THREE.Mesh[] = [];
  private birds: { m: THREE.Mesh; base: V3; k: number }[] = [];
  private oldTown = new THREE.Group();
  private newCity = new THREE.Group();
  private barn = new THREE.Group();
  private rubble = new THREE.Group();
  private campfire = new THREE.Group();
  private leaves = new THREE.Group();
  private glows: { m: THREE.Mesh; mat: THREE.MeshBasicMaterial; z: number; barn?: boolean; band?: boolean }[] = [];
  private fireLight: THREE.PointLight;
  private campLight: THREE.PointLight;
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
    // EASY: 4 simple flat clouds (one shared puff texture) + 4 distant birds — no HD cloud canvases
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
      const a = (i / 4) * Math.PI * 2 + 0.5, d = 600;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: cloudTex, transparent: true, opacity: 0.95, depthWrite: false, fog: false }));
      const w = 150 + i * 40;
      m.position.set(Math.cos(a) * d, 130 + i * 35, Math.sin(a) * d); m.scale.set(w, w / 2, 1);
      m.layers.set(NOINK);
      this.clouds.push(m); R.add(m);
    }
    const birdTex = ctex("bird", 64, 32, (g) => {
      g.strokeStyle = "#2a2a33"; g.lineWidth = 5; g.lineCap = "round";
      g.beginPath(); g.moveTo(6, 22); g.quadraticCurveTo(32, 6, 58, 22); g.stroke();
    });
    const birdMat = new THREE.MeshBasicMaterial({ map: birdTex, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide });
    for (let i = 0; i < 3; i++) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.1), birdMat);
      m.layers.set(NOINK);
      this.birds.push({ m, base: [-40 + i * 28, 55 + (i % 2) * 12, -60 + (i % 3) * 40] as V3, k: i / 4 });
      R.add(m);
    }

    // ---- fire lights (warm flicker on the burning street; campfire light for shot 6) ----
    this.fireLight = new THREE.PointLight("#ff7a20", 0, 55, 1.8);
    this.campLight = new THREE.PointLight("#ff9a30", 0, 14, 1.8);
    R.add(this.fireLight, this.campLight);

    // ---- ground: dirt street + wooden board sidewalks + grass beyond the houses ----
    const b = new Batch();
    M.dirt = lam("dirt", () => ({ color: "#9a7a58" }));
    M.grass = lam("grass", () => ({ color: "#6a8a4a" }));
    M.planks = lam("walkPlanks", () => ({ color: "#8a6a44" }));
    b.add(quadUp(-60, 60, -90, 90, 24, 36, -0.05), M.dirt);
    b.add(quadUp(-60, -17, -90, 90, 12, 36, -0.04), M.grass);
    b.add(quadUp(17, 60, -90, 90, 12, 36, -0.04), M.grass);
    b.add(quadUp(-9, -6, -80, 80, 1, 32, 0.02), M.planks); // west boardwalk
    b.add(quadUp(6, 9, -80, 80, 1, 32, 0.02), M.planks); // east boardwalk
    // wooden houses on both sides of DeKoven Street, fronts facing the street
    let k = 0;
    for (const sx of [-1, 1]) {
      for (const z of HOUSE_Z) {
        easyHouse(b, sx * 12.5, z, sx > 0 ? -Math.PI / 2 : Math.PI / 2, 8, 8, HOUSE_H[k % 2], WOOD_SI[k % 4]);
        k++;
      }
    }
    // EASY: simple trees (trunk + leaf balls) + lantern posts, all merged into the batch
    const trunkM = lam("treeTrunk", () => ({ color: "#6e4b33" }));
    const treeLeafM = twoTone(new THREE.MeshLambertMaterial({ color: "#57a844" }), 0.15);
    const lampM = lam("lampWarm", () => ({ color: "#ffca7a" }));
    const postM = lam("lampPost", () => ({ color: "#3a3a40" }));
    const q0 = new THREE.Quaternion();
    const at = (x: number, y: number, z: number) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), q0, new THREE.Vector3(1, 1, 1));
    const treeAt = (tx: number, tz: number, th: number) => {
      b.add(new THREE.CylinderGeometry(0.25, 0.35, th * 0.4, 8), trunkM, at(tx, th * 0.2, tz));
      for (const [ox, oy, oz, r] of [[0, th * 0.55, 0, th * 0.28], [0.4, th * 0.42, 0.2, th * 0.18], [-0.35, th * 0.45, -0.15, th * 0.16]] as const)
        b.add(new THREE.SphereGeometry(r, 12, 10), treeLeafM, at(tx + ox, oy, tz + oz));
    };
    treeAt(-17, -48, 9); treeAt(17, -52, 8.5); treeAt(-17, 22, 8); treeAt(17, 32, 7); treeAt(-17, 58, 9); treeAt(18, 62, 7.5);
    for (const [lx, lz, lh] of [[1.4, -27, 1.2], [-2.5, 20, 2.8]] as const) { // the kicked lantern, small, beside the cow
      b.add(new THREE.BoxGeometry(0.14, lh, 0.14), postM, at(lx, lh / 2, lz));
      b.add(new THREE.BoxGeometry(0.35, 0.35, 0.35), lampM, at(lx, lh + 0.1, lz));
    }
    // EASY: grass tufts + bushes merged into the batch so the ground reads full, not empty
    M.grassDark = lam("grassDark", () => ({ color: "#5a7a3a" }));
    M.bush = lam("bushGreen", () => ({ color: "#4a8a3a" }));
    const tuftGeo = new THREE.ConeGeometry(0.32, 0.75, 5);
    const tuftSpots: [number, number, number][] = [
      [-14, -40, 1],
      [14, -20, 1.2],
      [-14, 10, 1],
      [14, 30, 1.1],
      [-14, 50, 1],
      [14, 60, 1.2],
    ];
    tuftSpots.forEach(([tx, tz, ts], i) => {
      const m4 = new THREE.Matrix4().compose(new THREE.Vector3(tx, 0.32 * ts, tz), new THREE.Quaternion(), new THREE.Vector3(ts, ts, ts));
      b.add(tuftGeo, i % 2 ? M.grass : M.grassDark, m4);
    });
    const bushGeo = new THREE.SphereGeometry(1, 10, 8);
    b.add(bushGeo, M.bush, new THREE.Matrix4().compose(new THREE.Vector3(-16, 0.5, 40), new THREE.Quaternion(), new THREE.Vector3(1.8, 1.08, 1.8)));
    b.add(bushGeo, M.bush, new THREE.Matrix4().compose(new THREE.Vector3(16, 0.5, -44), new THREE.Quaternion(), new THREE.Vector3(2, 1.2, 2)));
    b.add(bushGeo, M.bush, new THREE.Matrix4().compose(new THREE.Vector3(-17, 0.5, 70), new THREE.Quaternion(), new THREE.Vector3(1.6, 0.96, 1.6)));
    b.build(this.oldTown);
    R.add(this.oldTown);

    // ---- the O'Leary barn (freestanding in the yard gap, front toward +z) ----
    const bb = new Batch();
    const barnWood = lam("barnWood", () => ({ color: "#7a5a3c" }));
    const barnRoof = lam("barnRoof", () => ({ color: "#7a3a2a", side: THREE.DoubleSide }));
    const barnDark = lam("barnDark", () => ({ color: "#3a2a20" }));
    // walls: front/back/left/right quads (7 wide, 8 deep, 5 high)
    bb.add(quad(V(-3.5, 0, 4), V(3.5, 0, 4), V(3.5, 5, 4), V(-3.5, 5, 4)), barnWood);
    bb.add(quad(V(3.5, 0, -4), V(-3.5, 0, -4), V(-3.5, 5, -4), V(3.5, 5, -4)), barnWood);
    bb.add(quad(V(-3.5, 0, -4), V(-3.5, 0, 4), V(-3.5, 5, 4), V(-3.5, 5, -4)), barnWood);
    bb.add(quad(V(3.5, 0, 4), V(3.5, 0, -4), V(3.5, 5, -4), V(3.5, 5, 4)), barnWood);
    // gable triangles, front (+z) and back (-z): VERTICAL triangles at the wall plane — the old quads
    // ran their top edge back to the ridge (z=0), so they read as a sloped grey-blue band under the roof
    bb.add(quad(V(-3.5, 5, 4.3), V(3.5, 5, 4.3), V(0, 7.2, 4.3), V(0, 7.2, 4.3)), barnWood);
    bb.add(quad(V(-3.5, 5, -4.3), V(3.5, 5, -4.3), V(0, 7.2, -4.3), V(0, 7.2, -4.3)), barnWood);
    const roofM = new THREE.Matrix4();
    bb.add(quad(V(-3.9, 5, -4.4), V(3.9, 5, -4.4), V(3.9, 7.4, 0), V(-3.9, 7.4, 0), 2, 1), barnRoof, roofM);
    bb.add(quad(V(3.9, 5, 4.4), V(-3.9, 5, 4.4), V(-3.9, 7.4, 0), V(3.9, 7.4, 0), 2, 1), barnRoof, roofM);
    // big barn door + hayloft door
    bb.add(quad(V(-1.4, 0, 4.05), V(1.4, 0, 4.05), V(1.4, 3.6, 4.05), V(-1.4, 3.6, 4.05)), barnDark);
    bb.add(quad(V(-0.8, 5.2, 4.35), V(0.8, 5.2, 4.35), V(0.8, 6.4, 4.35), V(-0.8, 6.4, 4.35)), barnDark); // in front of the gable plane (z 4.3), else occluded
    bb.build(this.barn);
    this.barn.position.set(BARN[0], BARN[1], BARN[2]);
    R.add(this.barn);

    // ---- the burnt barn's rubble (shot 5 only): charred beams + fallen planks ----
    const rb = new Batch();
    const charred = lam("charred", () => ({ color: "#241d18" }));
    const rbGeo = new THREE.BoxGeometry(1, 1, 1);
    const rubblePieces: [number, number, number, number, number, number, number][] = [
      // x, y, z, sx, sy, sz, yaw
      [0, 0.5, 0, 5.5, 1, 6.5, 0.1], [-1, 1.3, 0.8, 4.5, 0.9, 3.5, -0.2], [1.2, 2.1, -0.6, 3.5, 0.8, 2.5, 0.35],
      [-2, 0.4, 2.5, 1.8, 0.8, 0.7, 0.5], [2.2, 0.35, -2.4, 0.7, 0.7, 2.2, -0.4], [0.5, 2.8, 0.3, 2.2, 0.7, 1.8, 0.9],
    ];
    for (const [x, y, z, sx, sy, sz, yaw] of rubblePieces) {
      const m = new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, yaw, 0)), V(sx, sy, sz));
      rb.add(rbGeo, charred, m);
    }
    rb.build(this.rubble);
    this.rubble.position.set(BARN[0], BARN[1], BARN[2]);
    this.rubble.visible = false;
    R.add(this.rubble);

    // ---- fire glow quads on the burning house fronts (emissive orange, bloom catches them) ----
    // EASY: two wide glow bands that follow the fire front (one per side) instead of 28 per-house quads
    const glowGeo = new THREE.PlaneGeometry(9, 10);
    for (const sx of [-1, 1]) {
      const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.0, 1.0, 0.25), transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
      const m = new THREE.Mesh(glowGeo, mat);
      m.position.set(sx * 10.2, 5, BARN[2]);
      m.rotation.y = sx > 0 ? -Math.PI / 2 : Math.PI / 2;
      m.scale.set(3.2, 1.2, 1);
      m.layers.set(NOINK);
      m.renderOrder = 2;
      this.glows.push({ m, mat, z: BARN[2], band: true });
      R.add(m);
    }
    const barnMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 1.1, 0.3), transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
    const barnGlow = new THREE.Mesh(new THREE.PlaneGeometry(7, 3.5), barnMat);
    barnGlow.position.set(BARN[0], 1.8, BARN[2] + 4.3); // low strip at the barn base only: a full-height sheet hid the whole front behind orange glow
    barnGlow.layers.set(NOINK);
    barnGlow.renderOrder = 2;
    this.glows.push({ m: barnGlow, mat: barnMat, z: BARN[2], barn: true });
    R.add(barnGlow);

    // ---- the campfire analogy (shot 6): crossed logs, stones, glow ----
    const cb = new Batch();
    const logM = lam("campLog", () => ({ color: "#6e4b33" }));
    const stoneM = lam("campStone", () => ({ color: "#9a8a72" }));
    for (const a of [0.5, 2.1, 3.8]) {
      const log = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1.6, 8), logM);
      log.position.set(Math.cos(a) * 0.35, 0.18, Math.sin(a) * 0.35);
      log.rotation.set(Math.PI / 2 - 0.5, 0, a);
      log.castShadow = true;
      this.campfire.add(log);
    }
    for (let i = 0; i < 4; i++) {
      const a = (i / 7) * Math.PI * 2;
      const st = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.2, 0.22), stoneM);
      st.position.set(Math.cos(a) * 0.85, 0.1, Math.sin(a) * 0.85);
      st.rotation.y = a;
      this.campfire.add(st);
    }
    const campGlowMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.0, 1.2, 0.35), transparent: true, opacity: 0.85, depthWrite: false, side: THREE.DoubleSide });
    const campGlow = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.0), campGlowMat);
    campGlow.position.set(0, 1.1, 0);
    campGlow.layers.set(NOINK);
    this.campfire.add(campGlow);
    this.campfire.position.set(CAMPFIRE_POS[0], CAMPFIRE_POS[1], CAMPFIRE_POS[2]);
    this.campfire.visible = false;
    this.campfire.userData.glowMat = campGlowMat;
    R.add(this.campfire);

    // ---- dry leaves scattered on the street (shots 6 + 8): the embers' landing pads ----
    const leafM = lam("leaf", () => ({ color: "#a8763a" }));
    const leafGeo = new THREE.PlaneGeometry(0.42, 0.26);
    for (let i = 0; i < 6; i++) {
      const l = new THREE.Mesh(leafGeo, leafM);
      const x = -7 + ((i * 37) % 15), z = -50 + ((i * 53) % 110);
      l.position.set(x, 0.06, z);
      l.rotation.set(-Math.PI / 2, 0, (i * 1.7) % Math.PI);
      l.receiveShadow = true;
      this.leaves.add(l);
    }
    this.leaves.visible = false;
    R.add(this.leaves);

    // ---- the rebuilt city (shot 7 only): Water Tower + first skyscraper + stone houses ----
    const nb = new Batch();
    // Water Tower: limestone shaft + wider crenellated crown + corner pinnacles
    const towerStone = lam("towerStone", () => ({ color: "#c9bfa8" }));
    const towerDark = lam("towerDark", () => ({ color: "#3a3230" }));
    const tp = TOWER_POS;
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(6, 26, 6), towerStone);
    shaft.position.set(tp[0], 13, tp[2]); shaft.castShadow = true; shaft.receiveShadow = true;
    this.newCity.add(shaft);
    const crown = new THREE.Mesh(new THREE.BoxGeometry(7, 2.4, 7), towerStone);
    crown.position.set(tp[0], 27.2, tp[2]); crown.castShadow = true;
    this.newCity.add(crown);
    for (const [dx, dz] of [[-3.2, -3.2], [3.2, 3.2]] as const) {
      const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.45, 3.2, 8), towerStone);
      pin.position.set(tp[0] + dx, 29.6, tp[2] + dz); pin.castShadow = true;
      this.newCity.add(pin);
    }
    for (const y of [6, 12, 18, 23]) {
      const win = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 2.2), towerDark);
      win.position.set(tp[0], y, tp[2] + 3.05);
      this.newCity.add(win);
    }
    // first skyscraper: steel frame shaft with a painted window facade
    const sp = SKY_POS;
    const skyMat = twoTone(new THREE.MeshPhongMaterial({ color: "#5a5148", specular: "#6a6a6a", shininess: 25 }), 0.15);
    const skyBox = new THREE.Mesh(new THREE.BoxGeometry(12, 38, 12), skyMat);
    skyBox.position.set(sp[0], 19, sp[2]); skyBox.castShadow = true; skyBox.receiveShadow = true;
    this.newCity.add(skyBox);
    const skyFace = lam("skyFace", () => ({ color: "#8a7a6a" }));
    const face = new THREE.Mesh(new THREE.PlaneGeometry(12, 38), skyFace);
    face.position.set(sp[0], 19, sp[2] + 6.05);
    this.newCity.add(face);
    for (const wy of [10, 24]) { // window strips so the tower reads as a building, not a blank slab
      const win = new THREE.Mesh(new THREE.PlaneGeometry(10, 1.6), towerDark);
      win.position.set(sp[0], wy, sp[2] + 6.06);
      this.newCity.add(win);
    }
    const skyRoof = new THREE.Mesh(new THREE.BoxGeometry(12.6, 1, 12.6), towerDark);
    skyRoof.position.set(sp[0], 38.5, sp[2]);
    this.newCity.add(skyRoof);
    // stone neighbours, rebuilt in brick
    easyHouse(nb, -12.5, -6, Math.PI / 2, 8, 8, 8.4, 7);
    easyHouse(nb, 12.5, 2, -Math.PI / 2, 8, 8, 7, 7);
    nb.build(this.newCity);
    this.newCity.visible = false;
    R.add(this.newCity);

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
    if (geo === COWGEO) { while (this.cowActors.length <= i) this.cowActors.push(new Actor(this.root, geo)); return this.cowActors[i]; }
    while (this.actors.length <= i) this.actors.push(new Actor(this.root, geo)); return this.actors[i];
  }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = SHOTS[id - 1];
    const tau = s.tau(t);
    const m = chicagoState(tau), L = LIGHTS[s.light];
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
    // ---- birds drift slowly across the sky ----
    for (const bd of this.birds) {
      const u = (t * 0.008 + bd.k) % 1;
      bd.m.position.set(bd.base[0] + u * 120 - 60, bd.base[1] + Math.sin(t * 0.5 + bd.k * 9) * 2, bd.base[2]);
      bd.m.quaternion.copy(cam.quaternion);
    }

    // ---- which city: wooden Chicago everywhere except shot 7 (rebuilt in stone + steel) ----
    const oldVisible = id !== 7;
    this.oldTown.visible = oldVisible;
    this.newCity.visible = id === 7;
    this.barn.visible = oldVisible && id !== 5; // shot 5 shows only the burnt rubble
    this.rubble.visible = id === 5;
    this.campfire.visible = id === 6;
    this.leaves.visible = id === 6 || id === 8;
    // ---- fire glow on the house fronts + the barn, following the front ----
    const fl = flameU(tau);
    for (const g of this.glows) {
      if (g.band) { // the wide bands ride the fire front down the street
        g.m.position.z = m.fireZ;
        g.mat.opacity = fl * 0.55;
        g.m.visible = oldVisible && fl > 0.02;
        continue;
      }
      const o = burnAt(g.z, tau) * fl * (g.barn ? 0.35 : 0.55);
      g.mat.opacity = o;
      g.m.visible = oldVisible && o > 0.01;
    }
    // ---- fire light follows the front, flickering; campfire light flickers in shot 6 ----
    this.fireLight.position.set(2, 5, m.fireZ);
    this.fireLight.intensity = fl * 90 * (0.9 + 0.1 * Math.sin(t * 7.3) * Math.sin(t * 3.1));
    this.fireLight.visible = oldVisible && fl > 0.02;
    this.campLight.position.set(CAMPFIRE_POS[0], 1.2, CAMPFIRE_POS[2]);
    this.campLight.intensity = id === 6 ? 14 * campFlame(tau) : 0;
    this.campLight.visible = id === 6;
    const campGlowMat = this.campfire.userData.glowMat as THREE.MeshBasicMaterial | undefined;
    if (campGlowMat) campGlowMat.opacity = id === 6 ? 0.6 + 0.3 * campFlame(tau) : 0;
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
      const a = this.actor(ai++, p.geo === "cow" ? COWGEO : undefined);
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
    for (let i = 0; i < this.cowActors.length; i++) if (!used.includes(this.cowActors[i])) this.cowActors[i].mesh.visible = false;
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
