// Niagara Falls, 1901 — EASY-RENDER version: the upper river running to the Horseshoe Falls crest (z = 0),
// a 51 m drop to the lower river, and the viewing promenade on the east bank where Annie Edson Taylor stands.
// SIMPLIFIED from NiagaraShort: NO Kenney kit, NO houses, NO painted HD textures (flat colours only),
// 3 simple flat clouds, 4 mist puffs, 1 rowboat, shadow map 1024.
// One three.js scene posed per frame from the story timeline (story.ts). update(id, f, camera) poses
// everything for shot `id` at frame f (pure function of id + f).
import * as THREE from "three";
import { Batch, V, lam, house } from "./build";
import { ctex, grass, rep, stoneHD } from "./paint";
import { Pen } from "./toon";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage, CATGEO } from "./cast";
import { FPS, D0, SHOTS, FALLS_Y, camAt, niagaraState, NiagaraState, V3, smooth, clamp01, FOREGROUND, ShotDef } from "./story";

// ---------------- falls curtain texture (one-time canvas, cheap) ----------------
// vertical white streaks over bright blue water: the curtain of Horseshoe Falls.
// v2: much brighter + higher contrast so the water READS as water (washed-out pale in v1).
const fallsTex = () => ctex("falls", 512, 512, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, "#d8f0fa"); gr.addColorStop(0.22, "#8ec8e8"); gr.addColorStop(0.55, "#3d94c6"); gr.addColorStop(0.85, "#22739f"); gr.addColorStop(1, "#175e85");
  g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 150; k++) {
    const x = r() * 512, w = 4 + r() * 14, y0 = r() * 160, drift = (r() - 0.5) * 40;
    g.strokeStyle = r() < 0.65 ? "rgba(255,255,255,0.95)" : "rgba(225,245,255,0.8)";
    g.lineWidth = w; g.lineCap = "round";
    g.beginPath(); g.moveTo(x, y0); g.lineTo(x + drift, 512); g.stroke();
  }
  // thick bright foam band where the curtain hits the lower river (bottom rows of the texture)
  for (let k = 0; k < 70; k++) {
    g.fillStyle = "rgba(255,255,255,0.9)";
    g.beginPath(); g.ellipse(r() * 512, 460 + r() * 52, 18 + r() * 38, 6 + r() * 11, 0, 0, 7); g.fill();
  }
});

/** river flow texture: bright blue with LONG sparse white flow streaks + foam patches (tiles along the flow).
 *  v3: was 46 short dense streaks that aliased into flat vertical LINES from above — now 24 long soft streaks. */
const riverTex = () => ctex("riverFlow", 256, 256, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 256, 0);
  gr.addColorStop(0, "#1e8ab8"); gr.addColorStop(0.5, "#2aa5cf"); gr.addColorStop(1, "#1e8ab8");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  for (let k = 0; k < 24; k++) { // flow streaks running down the tile (v axis = flow direction): long + soft
    const x = r() * 256, y = r() * 256, len = 60 + r() * 110;
    g.strokeStyle = r() < 0.7 ? "rgba(255,255,255,0.38)" : "rgba(220,245,255,0.3)";
    g.lineWidth = 2 + r() * 3; g.lineCap = "round";
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 8, y + len); g.stroke();
  }
  for (let k = 0; k < 18; k++) { // foam flecks
    g.fillStyle = "rgba(255,255,255,0.6)";
    g.beginPath(); g.ellipse(r() * 256, r() * 256, 3 + r() * 7, 2 + r() * 4, 0, 0, 7); g.fill();
  }
  for (let k = 0; k < 8; k++) { // bigger foam patches so the water reads as moving water, not flat paint
    g.fillStyle = "rgba(255,255,255,0.45)";
    g.beginPath(); g.ellipse(r() * 256, r() * 256, 10 + r() * 14, 4 + r() * 6, 0, 0, 7); g.fill();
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
  private clouds: THREE.Mesh[] = [];
  private fallsGroup: THREE.Group;
  private foamMesh: THREE.Mesh;
  private barrelGroup: THREE.Group;
  private boatGroup: THREE.Group;
  private eggGroup: THREE.Group; private anvilGroup: THREE.Group;
  private mist: { m: THREE.Mesh; mat: THREE.MeshLambertMaterial; base: V3; k: number }[] = [];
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
    // ---- 3 simple flat clouds: a soft puff texture (3 overlapping radial-gradient blobs) on a plane —
    // a plain white plane reads as a white BOX in the sky; the alpha-faded puff reads as a cartoon cloud ----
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
      m.position.set(Math.cos(a) * d, 130 + i * 30, Math.sin(a) * d); m.scale.set(w, w / 2, 1);
      m.layers.set(NOINK);
      this.clouds.push(m); R.add(m);
    }
    // v3: 3 closer, bigger clouds in the main view directions (the 4 far ones read as specks)
    for (const [a, cy, w] of [[-Math.PI / 2, 110, 260], [Math.PI / 2, 130, 300], [Math.PI, 100, 240]] as const) {
      const d = 320;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: cloudTex, transparent: true, opacity: 0.95, depthWrite: false, fog: false }));
      m.position.set(Math.cos(a) * d, cy, Math.sin(a) * d); m.scale.set(w, w / 2, 1);
      m.layers.set(NOINK);
      this.clouds.push(m); R.add(m);
    }

    // ---- ground: upper river, lower river, promenade + banks ----
    // v2: rivers use the bright flow texture (white streaks = moving water), lawns use the painted
    // grass texture (blades + 2-3 greens) instead of one flat colour, plus 3D grass tufts below.
    const b = new Batch();
    M.stone = lam("promStone", () => ({ map: stoneHD("promStone") })); // v3: painted stone tiles, not flat beige
    M.grass = lam("grassTex", () => ({ map: rep(grass(), 1, 1) }));
    M.grassDark = lam("grassTexDark", () => ({ map: rep(grass(), 1, 1), color: "#7fae62" }));
    M.dark = lam("darkGround", () => ({ color: "#5a6a4a" }));
    const waterMat = twoTone(new THREE.MeshPhongMaterial({ map: rep(riverTex(), 1, 1), color: "#7fd4ea", specular: "#cfeef8", shininess: 120, transparent: true, opacity: 0.95 }), 0.15);
    const waterLow = twoTone(new THREE.MeshPhongMaterial({ map: rep(riverTex(), 1, 1), color: "#6fc4de", specular: "#cfeef8", shininess: 120, transparent: true, opacity: 0.95 }), 0.15);
    // upper river (y = 0), running toward the crest at z = 0
    const up = new THREE.Mesh(quadUp(-60, 60, -120, 0, 60, 60), waterMat);
    up.receiveShadow = true; R.add(up);
    // lower river (y = -51), below the falls
    const low = new THREE.Mesh(quadUp(-60, 60, 0, 140, 60, 70, FALLS_Y), waterLow);
    low.receiveShadow = true; R.add(low);
    // east promenade (stone strip + grass bank) and west bank, both ABOVE the river (y = 0.15/0.18):
    // v2-bugfix — lawns used to sit at y = 0, exactly coplanar with the river, and overlapped it in
    // x 18..34 / -34..-12, z -70..0 -> Z-FIGHTING (grass flickered and vanished where water won).
    b.add(quadUp(12, 18, -70, 60, 3, 65, 0.18), M.stone); // promenade walk
    b.add(quadUp(18, 34, -70, 60, 8, 65, 0.15), M.grass); // east lawn
    b.add(quadUp(-34, -12, -70, 20, 11, 45, 0.15), M.grass); // west bank
    b.add(quadUp(-300, 300, -120, -70, 150, 12, -0.3), M.dark); // ground past the far end (well below the river)
    b.add(quadUp(12, 34, 60, 140, 11, 40, -0.06), M.dark); // ground past the lower river
    // Goat Island in the upper river (where the rowboat waits)
    b.add(quadUp(-10, -2, -62, -20, 4, 21, 0.3), M.grass);
    // v2: trees brighter + bushier (3 leaf balls each); grass tufts along the lawn edges so the
    // grass reads as 3D grass, not a flat green wedge (tufts merged into the batch = 2 meshes).
    const trunkM = lam("treeTrunk", () => ({ color: "#6e4b33" }));
    const leafM = twoTone(new THREE.MeshLambertMaterial({ color: "#57a844" }), 0.15);
    for (const [tx, tz, th] of [[26, -40, 9], [-16, -55, 7]] as const) {
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.35, th * 0.4, 8), trunkM);
      trunk.position.set(tx, 0.15 + th * 0.2, tz); trunk.castShadow = true;
      R.add(trunk);
      for (const [ox, oy, oz, r] of [[0, th * 0.55, 0, th * 0.28], [0.4, th * 0.42, 0.2, th * 0.18], [-0.35, th * 0.45, -0.15, th * 0.16]] as const) {
        const leaf = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), leafM);
        leaf.position.set(tx + ox, 0.15 + oy, tz + oz); leaf.castShadow = true;
        R.add(leaf);
      }
    }
    // v3: 9 more trees, merged into the batch (2 meshes for all): promenade edge (right of the flipped
    // shore shots), Goat Island (behind the explanation set), west bank
    const trunkGeo = new THREE.CylinderGeometry(0.25, 0.35, 1, 8);
    const leafGeo = new THREE.SphereGeometry(1, 12, 10);
    for (const [tx, tz, th] of [
      [24, -40, 8], [24, -8, 7], [25, 2, 9],
      [-3, -55, 7], [-14, -55, 8], [-6, -52, 6],
      [-16, -45, 9], [-20, -25, 8], [-15, -5, 7],
    ] as const) {
      b.add(trunkGeo, trunkM, new THREE.Matrix4().compose(new THREE.Vector3(tx, 0.15 + th * 0.2, tz), new THREE.Quaternion(), new THREE.Vector3(1, th * 0.4, 1)));
      for (const [ox, oy, oz, r] of [[0, th * 0.55, 0, th * 0.28], [0.4, th * 0.42, 0.2, th * 0.18], [-0.35, th * 0.45, -0.15, th * 0.16]] as const) {
        b.add(leafGeo, leafM, new THREE.Matrix4().compose(new THREE.Vector3(tx + ox, 0.15 + oy, tz + oz), new THREE.Quaternion(), new THREE.Vector3(r, r, r)));
      }
    }
    // v2-bugfix: tufts BIGGER + rounder (8 segments, not 5 = no pyramid look) + lighter greens,
    // seated ON the raised lawn (y = 0.15 + half height) so no base coplanar with the ground.
    const tuftGeo = new THREE.ConeGeometry(0.4, 0.9, 8);
    const tuftA = lam("tuftA", () => ({ color: "#7cc45e" }));
    const tuftB = lam("tuftB", () => ({ color: "#63b04a" }));
    const tuftSpots: [number, number, number][] = [ // [x, z, scale] on the lawn + Goat Island (kept off the promenade camera lines)
      [26, -55, 1.2], [28, -30, 1], [27, -5, 1.3], [30, 15, 1], [32, -45, 1.1], [33, -10, 1.2], [31, 30, 1],
      [33, 45, 1], [-13, -5, 1.1], [-20, 5, 1], [-30, -30, 1.2], [-28, 10, 1], [-8, -58, 1], [-4, -25, 1.1],
      [14, -65, 1], [16, 55, 1], [-12, -65, 1],
      [25, -48, 1.4], [26, -18, 1.2], [25, 8, 1.4], [29, 42, 1.3], [28, -58, 1.2], [-6, -45, 1.3], [-24, -18, 1.2], [32, 22, 1.3],
      [22, -62, 1.3], [29, -52, 1], [24, 25, 1.4], [31, -22, 1], [-16, -12, 1.2], [-22, 14, 1.3], [-9, -50, 1.2], [20, 52, 1.2],
      // v3: more + bigger tufts along the promenade lawn edge, Goat Island, west bank (was 33 small tufts)
      [20, -28, 1.5], [21, -16, 1.4], [20, -8, 1.5], [22, -38, 1.4], [19, 28, 1.4], [21, 48, 1.3],
      [-5, -55, 1.4], [-7, -35, 1.5], [-3, -24, 1.3], [-14, -48, 1.4], [-18, -28, 1.5], [-13, -2, 1.4],
      [24, -52, 1.5], [26, -24, 1.4], [25, 18, 1.5], [27, 38, 1.4], [19, -42, 1.4], [23, 12, 1.5],
    ];
    tuftSpots.forEach(([tx, tz, ts], i) => {
      const m4 = new THREE.Matrix4().compose(new THREE.Vector3(tx, 0.15 + 0.45 * ts, tz), new THREE.Quaternion(), new THREE.Vector3(ts, ts, ts));
      b.add(tuftGeo, i % 2 ? tuftA : tuftB, m4);
    });
    // v2-full: round bushes on the lawn + Goat Island (merged, leaf material = 1 mesh), seated on the raised lawn
    const bushGeo = new THREE.SphereGeometry(1, 12, 8);
    for (const [bx, bz, s] of [[24, -20, 1.1], [30, 10, 1.3], [20, 40, 1], [-4, -42, 1.2], [-25, -10, 1.1], [22, -24, 1.2], [20, 18, 1.3], [-9, -24, 1.2], [-18, -38, 1.3], [-14, 8, 1.1]] as const) { // v3g: bush (-6,-35) moved south so it no longer blocks Annie in shot 6
      b.add(bushGeo, leafM, new THREE.Matrix4().compose(new THREE.Vector3(bx, 0.15 + 0.55 * s, bz), new THREE.Quaternion(), new THREE.Vector3(s, s * 0.65, s)));
    }
    // v2-full: promenade railing (river side, two open gaps where Annie stands) + 2 lamp posts (1901)
    // seated on the raised promenade (y = 0.18)
    const railIronM = lam("promIron", () => ({ color: "#3a3a40" }));
    const postGeo = new THREE.BoxGeometry(0.09, 1.1, 0.09);
    const railGeo = new THREE.BoxGeometry(0.07, 0.07, 1);
    for (const [z0, z1] of [[-60, -38], [18, 50]] as const) {
      for (let z = z0; z <= z1; z += 5) {
        b.add(postGeo, railIronM, new THREE.Matrix4().makeTranslation(12.5, 0.73, z));
      }
      for (const ry of [0.78, 1.23]) {
        const m4 = new THREE.Matrix4().compose(new THREE.Vector3(12.5, ry, (z0 + z1) / 2), new THREE.Quaternion(), new THREE.Vector3(1, 1, z1 - z0));
        b.add(railGeo, railIronM, m4);
      }
    }
    for (const lz of [-45, 25]) {
      b.add(new THREE.CylinderGeometry(0.06, 0.09, 3, 8), railIronM, new THREE.Matrix4().makeTranslation(13.5, 1.68, lz));
      b.add(new THREE.SphereGeometry(0.22, 10, 8), railIronM, new THREE.Matrix4().makeTranslation(13.5, 3.28, lz));
    }
    // v2-full: birds in the sky (flat dark V shapes, merged = 1 mesh)
    const birdM = lam("birdDark", () => ({ color: "#2a2a30" }));
    const wingGeo = new THREE.BoxGeometry(0.9, 0.06, 0.18);
    for (const [bx, by, bz, yaw] of [[-25, 55, -70, 0.4], [20, 65, -30, -0.3], [-5, 50, 40, 0.9], [35, 60, 10, -0.8]] as const) {
      for (const s of [-1, 1]) {
        const m4 = new THREE.Matrix4().compose(new THREE.Vector3(bx, by, bz),
          new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw + s * 0.5),
          new THREE.Vector3(1, 1, 1));
        b.add(wingGeo, birdM, m4);
      }
    }
    // v3: houses on the west bank (visible from the Goat Island / explanation cameras) —
    // gabled, warm, chimneys; house() skips any that would block a shot
    house(b, -24, -48, Math.PI / 2, 7, 8, 5.5, 0, 0.15);
    house(b, -28, -30, Math.PI / 2, 6, 7, 5, 2, 0.15);
    house(b, -20, -58, Math.PI / 2, 7, 8, 6, 4, 0.15);
    // v3: a bench + crates on the promenade (dressing for the postcard stall, shot 7)
    const woodM = lam("benchWood", () => ({ color: "#6e4b33" }));
    b.add(new THREE.BoxGeometry(2.2, 0.12, 0.6), woodM, new THREE.Matrix4().makeTranslation(20, 0.62, -21));
    b.add(new THREE.BoxGeometry(2.2, 0.5, 0.08), woodM, new THREE.Matrix4().makeTranslation(20, 1.05, -21.3));
    for (const lx of [19.1, 20.9]) b.add(new THREE.BoxGeometry(0.1, 0.5, 0.55), woodM, new THREE.Matrix4().makeTranslation(lx, 0.4, -21));
    b.add(new THREE.BoxGeometry(0.55, 0.55, 0.55), woodM, new THREE.Matrix4().makeTranslation(18.8, 0.42, -25.8));
    b.add(new THREE.BoxGeometry(0.45, 0.45, 0.45), woodM, new THREE.Matrix4().makeTranslation(19.4, 0.38, -25.4));
    b.build(R);

    // ---- Horseshoe Falls: ONE curtain layer, the crest foam lip, the rock cliff at each side ----
    const falls = new THREE.Group();
    const curtain = new THREE.Mesh(new THREE.PlaneGeometry(76, 51),
      twoTone(new THREE.MeshLambertMaterial({ map: fallsTex(), side: THREE.DoubleSide }), 0.15));
    curtain.position.set(0, FALLS_Y / 2, 0.5);
    falls.add(curtain);
    const lip = new THREE.Mesh(new THREE.BoxGeometry(76, 0.5, 2.5),
      twoTone(new THREE.MeshLambertMaterial({ color: "#f2fbff" }), 0.15));
    lip.position.set(0, 0.1, 0.5);
    falls.add(lip);
    const rockM = twoTone(new THREE.MeshLambertMaterial({ color: "#57483a" }), 0.15);
    for (const sx of [-1, 1]) {
      const rock = new THREE.Mesh(new THREE.BoxGeometry(22, 51, 5), rockM);
      rock.position.set(sx * 49, FALLS_Y / 2, 0); rock.castShadow = true; rock.receiveShadow = true;
      falls.add(rock);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(22, 1.2, 6), lam("cliffGrass", () => ({ color: "#57a844" })));
      cap.position.set(sx * 49, 0.6, 0);
      falls.add(cap);
    }
    this.fallsGroup = falls;
    R.add(falls);

    // ---- foam where the falls hit the lower river (v2: wider, whiter, thicker) ----
    const foamM = twoTone(new THREE.MeshLambertMaterial({ color: "#f6fcff", transparent: true, opacity: 0.95 }), 0.15);
    this.foamMesh = new THREE.Mesh(new THREE.BoxGeometry(76, 0.5, 24), foamM);
    this.foamMesh.position.set(0, FALLS_Y + 0.2, 12);
    R.add(this.foamMesh);
    // v3: foam strip along the crest lip so the top of the falls reads as white water from above
    const crestFoam = new THREE.Mesh(new THREE.BoxGeometry(76, 0.25, 5), foamM);
    crestFoam.position.set(0, 0.15, -1.5);
    R.add(crestFoam);
    // foam blobs + dark boulders at the foot of the falls (one merged batch = 2 meshes)
    const fb = new Batch();
    const blobGeo = new THREE.SphereGeometry(1, 12, 8);
    for (const [bx, bz, s, sy] of [[-28, 8, 5, 1.2], [-12, 16, 6.5, 1.5], [4, 10, 5.5, 1.3], [18, 18, 6, 1.4], [30, 8, 4.5, 1.1]] as const) {
      fb.add(blobGeo, foamM, new THREE.Matrix4().compose(new THREE.Vector3(bx, FALLS_Y + 0.3, bz), new THREE.Quaternion(), new THREE.Vector3(s, sy, s * 0.7)));
    }
    const boulderM = twoTone(new THREE.MeshLambertMaterial({ color: "#453d36" }), 0.15);
    for (const [bx, bz, s] of [[-38, 20, 3.2], [38, 22, 2.6]] as const) {
      fb.add(blobGeo, boulderM, new THREE.Matrix4().compose(new THREE.Vector3(bx, FALLS_Y + 0.8, bz), new THREE.Quaternion(), new THREE.Vector3(s, s * 0.7, s)));
    }
    // v2-full: rocks on the river banks (same boulder material, no extra mesh)
    for (const [bx, bz, s] of [[12.5, -20, 1.4], [13, 30, 1.1], [-12, -15, 1.2], [-14, -44, 1]] as const) { // v3g: rock (-10.5,-40) moved south-west so it no longer blocks Annie in shot 6
      fb.add(blobGeo, boulderM, new THREE.Matrix4().compose(new THREE.Vector3(bx, 0.3, bz), new THREE.Quaternion(), new THREE.Vector3(s, s * 0.6, s)));
    }
    // v3: rocks poking out of the upper river WEST of the drift path (was x 4..6: right under the
    // tracking cameras at x 10, filling the foreground as giant dark blobs)
    for (const [bx, bz, s] of [[-8, -32, 1.6], [-10, -20, 1.9], [-12, -10, 1.3], [-12, -38, 1.5], [-8, -46, 1.2]] as const) {
      fb.add(blobGeo, boulderM, new THREE.Matrix4().compose(new THREE.Vector3(bx, 0.25, bz), new THREE.Quaternion(), new THREE.Vector3(s, s * 0.55, s)));
    }
    fb.build(R);

    // ---- the barrel "Queen of the Mist": warm oak, dark iron hoops (v2: warmer + more contrast) ----
    const barrel = new THREE.Group();
    const oakM = lam("barrelOak", () => ({ color: "#9c6537" }));
    const ironM = twoTone(new THREE.MeshPhongMaterial({ color: "#26262a", specular: "#6a6a6a", shininess: 30 }), 0.15);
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

    // ---- rowboat: the upper-river boat at Goat Island (shot 3) ----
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

    // ---- explanation set pieces (shot 6 only): an egg in a padded box + the anvil ----
    const egg = new THREE.Group();
    const boxM = lam("eggBox", () => ({ color: "#a8724a" }));
    const ebox = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.4, 0.8), boxM);
    ebox.position.y = 0.2; ebox.castShadow = true;
    egg.add(ebox);
    const eggBall = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 12), lam("eggShell", () => ({ color: "#f6ead0" })));
    eggBall.position.y = 0.62; eggBall.scale.set(1, 1.3, 1); eggBall.castShadow = true;
    egg.add(eggBall);
    egg.position.set(-6.8, 0, -28); // v3: on Goat Island (was floating on the river at x 0)
    egg.visible = false;
    this.eggGroup = egg;
    R.add(egg);
    const anvil = new THREE.Group();
    const anvM = twoTone(new THREE.MeshPhongMaterial({ color: "#2a2a2e", specular: "#5a5a5a", shininess: 40 }), 0.15);
    const aBase = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.21, 0.42), anvM);
    aBase.position.y = 0.11;
    anvil.add(aBase);
    const aBody = new THREE.Mesh(new THREE.BoxGeometry(0.49, 0.35, 0.35), anvM);
    aBody.position.y = 0.39; aBody.castShadow = true;
    anvil.add(aBody);
    const aHorn = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.15, 0.56, 10), anvM);
    aHorn.rotation.z = Math.PI / 2; aHorn.position.set(0.49, 0.56, 0);
    anvil.add(aHorn);
    anvil.position.set(-2.8, 0, -28); // v3: on Goat Island (was floating on the river at x 2)
    anvil.visible = false;
    this.anvilGroup = anvil;
    R.add(anvil);

    // ---- mist at the foot of the falls (v2: 6 puffs, whiter, thicker; v3: 8 puffs) ----
    const mistT = smokeTex();
    for (let k = 0; k < 8; k++) {
      const mat = new THREE.MeshLambertMaterial({ map: mistT, transparent: true, depthWrite: false, color: "#ffffff" });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
      m.layers.set(NOINK);
      this.mist.push({ m, mat, base: [-28 + k * 8, 0, 8 + (k % 2) * 5] as V3, k: k / 8 }); R.add(m);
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
    cam.layers.enable(NOINK); // sky, clouds and sun sprites live on the no-ink layer but are still rendered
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
      const m2 = this.clouds[i];
      m2.lookAt(cam.position.x, m2.position.y, cam.position.z);
    }
    // ---- the barrel "Queen of the Mist": posed by story.ts barrelPose(tau) ----
    this.barrelGroup.visible = m.barrel.visible;
    this.barrelGroup.position.set(m.barrel.x, m.barrel.y, m.barrel.z);
    this.barrelGroup.rotation.set(0, 0, m.barrel.roll);
    // ---- rowboat at Goat Island (shot 3 only) — floating in the river just off the island shore ----
    this.boatGroup.visible = id === 3;
    this.boatGroup.position.set(-11.5, 0.05 * Math.sin(t * 1.5), -45);
    // ---- explanation set pieces (shot 6 only) ----
    this.eggGroup.visible = id === 6;
    this.anvilGroup.visible = id === 6;
    // ---- mist at the foot of the falls: thicker right after the drop ----
    for (const mi of this.mist) {
      const u = (t * 0.12 + mi.k) % 1, sz = 6 + u * 16;
      mi.m.position.set(mi.base[0] + Math.sin(t * 0.4 + mi.k * 9) * 2, FALLS_Y + 2 + u * 12, mi.base[2]);
      mi.m.scale.set(sz, sz * 0.8, 1); mi.m.quaternion.copy(cam.quaternion);
      mi.mat.opacity = 0.75 * m.mist * (1 - u) ** 1.1;
    }
    // ---- foam at the foot of the falls ----
    const fp = 1 + 0.06 * Math.sin(t * 2.4);
    this.foamMesh.scale.set(fp, 1, 1);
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
