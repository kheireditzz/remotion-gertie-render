// Victor Lustig — EASY-RENDER version (LustigLong, 1920x1080, 30 fps, ~8138 frames).
// Paris 1925: the Hotel de Crillon suite (meeting table + forged letter + chandelier),
// the Eiffel Tower (45 m bronze-brown iron lattice, 4 legs + 2 platforms + spire),
// the Paris street (Haussmann buildings, newspaper stand, lampposts), the 1925
// limousine, the Rumanian Box, Capone's office, the prison cell (rope escape), the
// train to Vienna. MANY trees (round sphere canopies), real grass blades, rocks,
// clouds. No DOF, no bloom, MSAA 0, shadow map 1024.
// Anti-flicker: grass / rocks / paths sit 0.05-0.1 m above the ground plane, never coplanar;
// the letter / money / limo / train / box / rope animate over 12-100 f (no pop-in anywhere).
// Camera safety (Video 17 lesson): every tree trunk stands >= 5 m from every camera path,
// every tower leg >= 4 m from every camera path — the inspection camera looks through
// the 18 m gap between the two south legs, never at a leg.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Batch, V, lam, house, quad, boxGeo } from "./build";
import { ctex } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, D0, SHOTS, TABLE, LUSTIG_POS, POISSON_POS, TOWER, LIMO, STREET, NEWSSTAND,
  BOXTABLE, CAPONE_POS, PRISON, TRAIN, LIMOUSINE, VIENNA, DEADPAN, NINETEEN35,
  camAt, V3, smooth, clamp01, ShotDef, letterU, moneyU, limoU, trainU, boxInU, boxOutU,
  caponeGiveU, caponeReturnU, caponeRewardU, ropeU, workmanU, flashU, walkAt } from "./story";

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
/** cylinder (beam) between two points */
function beamBetween(a: THREE.Vector3, b: THREE.Vector3, r: number) {
  const d = new THREE.Vector3().subVectors(b, a), len = d.length();
  const g = new THREE.CylinderGeometry(r, r, len, 8);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5), q, new THREE.Vector3(1, 1, 1)));
  return g;
}

type Mats = Record<string, THREE.Material>;

/** one cartoon tree: tapered trunk + 4 ROUND sphere canopy lobes, merged into the given batches.
 *  Round canopies (never cones) — Kualitas Referensi, Video Es Puter. */
function addTree(bTrunk: THREE.BufferGeometry[], bLeaf: THREE.BufferGeometry[], x: number, z: number, h: number, seed: number) {
  const s = Math.sin(seed * 12.9898) * 43758.5453, r1 = s - Math.floor(s);
  const trunk = new THREE.CylinderGeometry(0.09 * h, 0.16 * h, 0.55 * h, 8);
  trunk.applyMatrix4(new THREE.Matrix4().makeTranslation(x, 0.275 * h, z));
  bTrunk.push(trunk);
  const lobes: [number, number, number, number][] = [
    [0, 0.68 * h, 0, 0.30 * h],
    [-0.16 * h, 0.58 * h, 0.08 * h, 0.22 * h],
    [0.15 * h, 0.60 * h, -0.07 * h, 0.21 * h],
    [0.02 * h, 0.86 * h, 0.01 * h, 0.20 * h],
  ];
  for (const [lx, ly, lz, lr] of lobes) {
    const lobe = new THREE.SphereGeometry(lr, 14, 10);
    lobe.applyMatrix4(new THREE.Matrix4().makeTranslation(x + lx, ly, z + lz));
    bLeaf.push(lobe);
  }
  void r1;
}

/** deterministic hash in [0, 1) */
const hh = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight; private fill: THREE.DirectionalLight;
  private suiteLamp: THREE.PointLight; // warm lamp over the Crillon table (the interior has no sky light)
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#b8d0ec", 25, 600);
  private sunDisc: THREE.Sprite; private sunHalo: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private clouds: THREE.Mesh[] = [];
  private birds: { g: THREE.Group; wl: THREE.Mesh; wr: THREE.Mesh; r: number; y: number; a0: number }[] = [];
  private limo: THREE.Group;
  private limoWheels: THREE.Group[] = [];
  private train: THREE.Group;
  private trainWheels: THREE.Group[] = [];
  private rumBox: THREE.Group;
  private boxLid: THREE.Mesh;
  private boxBillIn: THREE.Mesh;
  private boxBillsOut: THREE.Group;
  private letter: THREE.Group;
  private moneyStack: THREE.Group;
  private caponeMoney: THREE.Group;
  private caponeReward: THREE.Group;
  private newspaper: THREE.Mesh;
  private workmen: THREE.Group[] = [];
  private workmanRods: THREE.Mesh[] = [];
  private flashBulb: THREE.Mesh;
  private steam: THREE.Mesh[] = [];
  private rope: THREE.Group;
  private ropeCoil: THREE.Mesh;
  private ropeDrop: THREE.Mesh;
  private dummy = new THREE.Object3D();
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
    this.sun.shadow.mapSize.set(1024, 1024); // EASY: 1024 shadow map
    this.fill = new THREE.DirectionalLight("#9fb8ff", 0.35);
    // warm point light over the kitchen table (FIX: the kitchen read dark purple —
    // the back wall only ever sees the cool shade side of the day preset). Always on:
    // it only reaches ~10 m, so the pond (40 m away) and street never see it.
    this.suiteLamp = new THREE.PointLight("#ffb36b", 8, 10, 1.5);
    this.suiteLamp.position.set(-1, 2.8, -3);
    R.add(this.hemi, this.sun, this.sun.target, this.fill, this.fill.target, this.suiteLamp);
    // ---- 8 big puff clouds, always visible (billboarded toward the camera) ----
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
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.35, d = 500 + (i % 3) * 120;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: cloudTex, transparent: true, opacity: 0.95, depthWrite: false, fog: false }));
      const w = 100 + (i % 4) * 20;
      m.position.set(Math.cos(a) * d, 110 + (i % 3) * 30, Math.sin(a) * d); m.scale.set(w, w / 2, 1);
      m.layers.set(NOINK);
      this.clouds.push(m); R.add(m);
    }

    // ---- static world: lawn, Crillon floor, street cobbles, America floor, platform ----
    const b = new Batch();
    M.ground = lam("lgGround", () => ({ color: "#5da244" }));
    M.woodFloor = lam("lgWoodFloor", () => ({ color: "#b08a5e" }));
    M.wood = lam("lgWood", () => ({ color: "#a07a4e" }));
    M.woodDark = lam("lgWoodDark", () => ({ color: "#6e4b33" }));
    M.woodLight = lam("lgWoodLight", () => ({ color: "#c8a06a" }));
    M.iron = lam("lgIron", () => ({ color: "#8a5a3a" })); // Eiffel Tower bronze-brown iron
    M.ironDark = lam("lgIronDark", () => ({ color: "#5a3a28" }));
    M.stone = lam("lgStone", () => ({ color: "#c8b89a" })); // Haussmann limestone
    M.stoneDark = lam("lgStoneDark", () => ({ color: "#9a8a72" }));
    M.roof = lam("lgRoof", () => ({ color: "#4a4a55" })); // mansard slate
    M.glass = lam("lgGlass", () => ({ color: "#b8d0ec" }));
    M.glassWarm = lam("lgGlassWarm", () => ({ color: "#ffd98a" }));
    M.gold = lam("lgGold", () => ({ color: "#e8c33a" }));
    M.moneyGreen = lam("lgMoneyGreen", () => ({ color: "#3a7a3a" }));
    M.paperWhite = lam("lgPaperWhite", () => ({ color: "#f4f1ea" }));
    M.mahogany = lam("lgMahogany", () => ({ color: "#5a2a1a" }));
    M.brick = lam("lgBrick", () => ({ color: "#9a4a3a" }));
    M.brickDark = lam("lgBrickDark", () => ({ color: "#7a362a" }));
    M.leafGreen = lam("lgLeafGreen", () => ({ color: "#2f6b28" }));
    M.carBlue = lam("lgCarBlue", () => ({ color: "#1f2a44" }));
    M.carBlack = lam("lgCarBlack", () => ({ color: "#1a1a1a" }));
    b.add(quadUp(-90, 90, -95, 110, 40, 60), M.ground); // Champ de Mars lawn y=0
    b.add(quadUp(-7.5, 7.5, -6.5, 4.5, 4, 3, 0.05), M.woodFloor); // Crillon suite floor, raised 0.05
    b.add(quadUp(30, 64, -38, -16, 6, 5, 0.05), M.cobble); // Paris street cobbles, raised 0.05
    b.add(quadUp(-14, 14, -90, -66, 6, 5, 0.05), M.woodFloor); // America floor (box + Capone + prison), raised 0.05
    b.add(quadUp(54, 74, -54, -42, 5, 3, 0.06), M.stone); // train platform, raised 0.06
    b.add(quadUp(-64, -46, -64, -46, 4, 4, 0.07), M.stoneDark); // tower plaza paving, raised 0.07
    // ---- Crillon suite: back wall + tall windows (warm) + paintings + sideboard ----
    b.add(boxAt(15, 4.2, 0.2, 0, 2.1, -6.1), M.wood); // back wall
    b.add(boxAt(15, 1.0, 0.25, 0, 0.5, -6.05), M.woodDark); // wainscoting
    for (const wx of [-3.5, 3.5]) {
      b.add(boxAt(1.8, 2.6, 0.1, wx, 2.3, -5.95), M.glassWarm); // tall window, warm glow
      b.add(boxAt(0.12, 2.6, 0.15, wx, 2.3, -5.9), M.woodDark); // mullion vertical
      b.add(boxAt(1.8, 0.12, 0.15, wx, 2.3, -5.9), M.woodDark); // mullion horizontal
      b.add(boxAt(2.1, 0.12, 0.4, wx, 0.95, -5.8), M.woodDark); // sill
    }
    // framed paintings on the back wall (gold frames + painted canvas)
    for (const [px, col] of [[-5.5, "#5a8fc2"], [5.5, "#c25a7a"]] as const) {
      b.add(boxAt(1.4, 1.8, 0.08, px, 2.4, -5.95), M.gold);
      b.add(boxAt(1.2, 1.6, 0.09, px, 2.4, -5.94), lam("lgPaint" + px, () => ({ color: col })));
    }
    // sideboard with bottles (round, high-segment) against the right wall
    b.add(boxAt(2.0, 0.9, 0.6, 6.0, 0.45, -5.2), M.woodDark);
    for (let i = 0; i < 4; i++) {
      const bot = new THREE.CylinderGeometry(0.09, 0.09, 0.35, 16);
      bot.translate(5.4 + i * 0.4, 1.08, -5.2);
      b.add(bot, i % 2 ? M.glass : M.mahogany);
    }
    // ---- the meeting table (thick top + 4 legs + lower shelf) + 7 chairs ----
    b.add(boxAt(2.4, 0.12, 1.2, TABLE[0], 0.89, TABLE[2]), M.wood); // table top
    for (const [lx, lz] of [[-1.05, -0.45], [1.05, -0.45], [-1.05, 0.45], [1.05, 0.45]] as const) {
      b.add(boxAt(0.12, 0.85, 0.12, TABLE[0] + lx, 0.45, TABLE[2] + lz), M.woodDark);
    }
    b.add(boxAt(2.0, 0.08, 0.9, TABLE[0], 0.3, TABLE[2]), M.woodDark); // lower shelf
    const chairAt = (x: number, z: number, yaw: number) => {
      b.add(boxAt(0.45, 0.08, 0.45, x, 0.45, z), M.woodDark);
      b.add(boxAt(0.45, 0.7, 0.08, x - Math.sin(yaw) * 0.2, 0.8, z - Math.cos(yaw) * 0.2), M.woodDark);
      for (const [lx, lz] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]] as const) {
        b.add(boxAt(0.06, 0.45, 0.06, x + lx, 0.22, z + lz), M.woodDark);
      }
    };
    chairAt(-1.6, -3.3, 0); chairAt(1.6, -3.3, 0); // Lustig + Poisson (south side)
    chairAt(-2.4, -1.0, Math.PI / 2); chairAt(2.4, -1.0, -Math.PI / 2); // dealers (east/west)
    chairAt(-1.0, -0.9, Math.PI); chairAt(1.0, -0.9, Math.PI); chairAt(0, -0.85, Math.PI); // dealers (north side)
    b.build(R);

    // ---- Haussmann buildings along the Paris street (shared house builder) ----
    {
      const hb = new Batch();
      house(hb, 36, -38, 0, 8, 9, 7, 1); // building 1 (far side)
      house(hb, 46, -38, 0, 8, 9, 8, 2); // building 2 (far side, the newspaper stand's block)
      house(hb, 56, -38, 0, 8, 9, 7, 3); // building 3 (far side)
      house(hb, 34, -8, 0, 8, 9, 7, 4); // building 4 (near side, behind the S2a camera)
      house(hb, 58, -8, 0, 8, 9, 8, 5); // building 5 (near side, behind the S2a camera)
      hb.build(R);
    }
    // ---- the newspaper stand (kiosk + slanted roof + paper stack) ----
    {
      const kb = new Batch();
      kb.add(boxAt(1.6, 2.0, 1.2, NEWSSTAND[0], 1.0, NEWSSTAND[2]), M.wood);
      kb.add(boxAt(1.9, 0.12, 1.5, NEWSSTAND[0], 2.1, NEWSSTAND[2]), M.roof); // slanted roof
      kb.add(boxAt(1.4, 0.08, 1.0, NEWSSTAND[0], 2.02, NEWSSTAND[2]), M.paperWhite); // paper stack on top
      kb.build(R);
    }
    // ---- street lampposts (near side z=-24, clear of the S2b look ray) ----
    {
      const lb = new Batch();
      for (const lx of [36, 46, 56]) {
        const pole = new THREE.CylinderGeometry(0.06, 0.09, 3.2, 10);
        pole.translate(lx, 1.6, -24);
        lb.add(pole, M.ironDark);
        const lamp = new THREE.SphereGeometry(0.22, 12, 8);
        lamp.translate(lx, 3.3, -24);
        lb.add(lamp, M.glassWarm);
      }
      lb.build(R);
    }

    // ================= THE EIFFEL TOWER (45 m, bronze-brown iron lattice) =================
    // Four curved legs from an 18 m square base to the first platform (15 m), the
    // second platform (26 m), then the spire to 45 m. Horizontal rings + X-bracing on
    // each face, the famous arches at the base. The tower NEVER moves, NEVER gets sold
    // — it is whole and standing in every shot it appears in. That is the joke.
    {
      const tb = new Batch();
      const cx = TOWER[0], cz = TOWER[2];
      const leg = (sx: number, sz: number) => {
        const p0 = new THREE.Vector3(cx + sx * 9, 0, cz + sz * 9);
        const p1 = new THREE.Vector3(cx + sx * 4, 15, cz + sz * 4);
        const p2 = new THREE.Vector3(cx + sx * 2, 26, cz + sz * 2);
        const p3 = new THREE.Vector3(cx, 40, cz);
        tb.add(beamBetween(p0, p1, 0.55), M.iron);
        tb.add(beamBetween(p1, p2, 0.4), M.iron);
        tb.add(beamBetween(p2, p3, 0.3), M.iron);
      };
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) leg(sx, sz);
      // horizontal rings + X-bracing on each face at y = 5, 10, 15, 22, 26
      const ringAt = (y: number, half: number) => {
        for (const [a, b] of [
          [new THREE.Vector3(cx - half, y, cz - half), new THREE.Vector3(cx + half, y, cz - half)],
          [new THREE.Vector3(cx - half, y, cz + half), new THREE.Vector3(cx + half, y, cz + half)],
          [new THREE.Vector3(cx - half, y, cz - half), new THREE.Vector3(cx - half, y, cz + half)],
          [new THREE.Vector3(cx + half, y, cz - half), new THREE.Vector3(cx + half, y, cz + half)],
        ] as const) tb.add(beamBetween(a, b, 0.18), M.ironDark);
      };
      ringAt(5, 7.2); ringAt(10, 5.6); ringAt(15, 4); ringAt(22, 2.8); ringAt(26, 2);
      // X-bracing diagonals on the south + north faces (y 0-15)
      for (const sz of [-1, 1]) {
        tb.add(beamBetween(new THREE.Vector3(cx - 9, 1, cz + sz * 9), new THREE.Vector3(cx + 4, 14, cz + sz * 4), 0.14), M.ironDark);
        tb.add(beamBetween(new THREE.Vector3(cx + 9, 1, cz + sz * 9), new THREE.Vector3(cx - 4, 14, cz + sz * 4), 0.14), M.ironDark);
      }
      // the base arches: two diagonal beams on each face forming the famous arch shape
      for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) {
        tb.add(beamBetween(new THREE.Vector3(cx + sx * 9, 0.5, cz + sz * 9), new THREE.Vector3(cx + sx * 5.5, 8, cz + sz * 5.5), 0.22), M.iron);
      }
      // platforms (with railings) + spire + antenna
      tb.add(boxAt(10, 1, 10, cx, 15.5, cz), M.iron);
      tb.add(boxAt(6, 1, 6, cx, 26.5, cz), M.iron);
      for (const [rx, rz] of [[-5, 0], [5, 0], [0, -5], [0, 5]] as const) {
        tb.add(boxAt(0.12, 1.0, 10, cx + rx, 16.5, cz + rz), M.ironDark);
        tb.add(boxAt(10, 0.12, 0.12, cx + rx, 16.5, cz + rz), M.ironDark);
      }
      const spire = new THREE.CylinderGeometry(0.35, 0.6, 5, 12);
      spire.translate(cx, 42.5, cz);
      tb.add(spire, M.iron);
      const antenna = new THREE.CylinderGeometry(0.08, 0.08, 2.5, 8);
      antenna.translate(cx, 46, cz);
      tb.add(antenna, M.ironDark);
      tb.build(R);
    }

    // ---- the 1925 limousine (body + cabin + hood + 4 wheels + headlights) ----
    // Built as a group (animated in update: drives in LIMOUSINE to LIMOUSINE+200f, wheels spin).
    {
      this.limo = new THREE.Group();
      const bodyMat = twoTone(new THREE.MeshLambertMaterial({ color: "#1f2a44" }), 0.15);
      const blackMat = twoTone(new THREE.MeshLambertMaterial({ color: "#1a1a1a" }), 0.15);
      const chromeMat = twoTone(new THREE.MeshLambertMaterial({ color: "#c8ccd0" }), 0.15);
      const body = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.55, 1.0), bodyMat);
      body.position.y = 0.62; body.castShadow = true;
      this.limo.add(body);
      const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.6, 0.95), bodyMat);
      cabin.position.set(-0.15, 1.18, 0); cabin.castShadow = true;
      this.limo.add(cabin);
      const hood = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.45, 0.9), bodyMat);
      hood.position.set(1.35, 0.6, 0); hood.castShadow = true;
      this.limo.add(hood);
      const grille = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.5, 0.7), chromeMat);
      grille.position.set(1.72, 0.6, 0);
      this.limo.add(grille);
      for (const [hx, hz] of [[1.7, 0.35], [1.7, -0.35]] as const) {
        const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8),
          twoTone(new THREE.MeshLambertMaterial({ color: "#ffd98a" }), 0.15));
        lamp.position.set(hx, 0.85, hz);
        this.limo.add(lamp);
      }
      for (const [wx, wz] of [[-0.85, 0.5], [0.85, 0.5], [-0.85, -0.5], [0.85, -0.5]] as const) {
        const pivot = new THREE.Group(); // axle pivot: rotation.z spins the wheel
        pivot.position.set(wx, 0.35, wz);
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.12, 16), blackMat);
        wheel.rotation.x = Math.PI / 2;
        pivot.add(wheel);
        const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.14, 10), chromeMat);
        hub.rotation.x = Math.PI / 2;
        pivot.add(hub);
        this.limo.add(pivot);
        this.limoWheels.push(pivot);
      }
      this.limo.position.set(-38, 0, -34); // starts east of the tower, drives in LIMOUSINE to LIMOUSINE+200f
      this.limo.rotation.y = Math.PI / 2; // facing the tower (north)
      R.add(this.limo);
    }

    // ---- the train (locomotive + carriage) at the station ----
    {
      this.train = new THREE.Group();
      const blackMat = twoTone(new THREE.MeshLambertMaterial({ color: "#1a1a1a" }), 0.15);
      const greenMat = twoTone(new THREE.MeshLambertMaterial({ color: "#2f5f4a" }), 0.15);
      const brassMat = twoTone(new THREE.MeshLambertMaterial({ color: "#c8a03a" }), 0.15);
      // locomotive: boiler + cab + chimney + cowcatcher
      const boiler = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 2.2, 16), blackMat);
      boiler.rotation.z = Math.PI / 2; boiler.position.set(1.6, 1.0, 0); boiler.castShadow = true;
      this.train.add(boiler);
      const cab = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.6, 1.4), greenMat);
      cab.position.set(-0.2, 1.2, 0); cab.castShadow = true;
      this.train.add(cab);
      const chimney = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.9, 10), blackMat);
      chimney.position.set(2.5, 1.9, 0);
      this.train.add(chimney);
      const catcher = new THREE.Mesh(new THREE.ConeGeometry(0.5, 0.8, 4), brassMat);
      catcher.rotation.z = -Math.PI / 2; catcher.rotation.y = Math.PI / 4; catcher.position.set(2.9, 0.35, 0);
      this.train.add(catcher);
      // carriage: body + roof + windows, Lustig leans out of the front window
      const carriage = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.7, 1.5), greenMat);
      carriage.position.set(-2.8, 1.15, 0); carriage.castShadow = true;
      this.train.add(carriage);
      const roof = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 3.2, 12, 1, false, 0, Math.PI), blackMat);
      roof.rotation.z = Math.PI / 2; roof.position.set(-2.8, 2.0, 0);
      this.train.add(roof);
      for (let i = 0; i < 3; i++) {
        const win = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.06),
          twoTone(new THREE.MeshLambertMaterial({ color: "#ffd98a" }), 0.15));
        win.position.set(-1.9 - i * 0.9, 1.5, 0.76);
        this.train.add(win);
      }
      for (const [wx, wz] of [[-3.8, 0.7], [-1.8, 0.7], [0.6, 0.7], [2.2, 0.7], [-3.8, -0.7], [-1.8, -0.7], [0.6, -0.7], [2.2, -0.7]] as const) {
        const pivot = new THREE.Group();
        pivot.position.set(wx, 0.32, wz);
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.1, 12), blackMat);
        wheel.rotation.x = Math.PI / 2;
        pivot.add(wheel);
        this.train.add(pivot);
        this.trainWheels.push(pivot);
      }
      this.train.position.set(TRAIN[0], 0, TRAIN[2]);
      R.add(this.train);
      // rails along x at the station
      const rb = new Batch();
      for (const rz of [-48.75, -47.25]) rb.add(boxAt(24, 0.12, 0.12, 64, 0.06, rz), M.ironDark);
      for (let i = 0; i < 12; i++) rb.add(boxAt(0.25, 0.06, 1.8, 53 + i * 2, 0.03, -48), M.woodDark);
      rb.build(R);
    }

    // ---- the Rumanian Box (mahogany chest + hinged lid + levers) on its table ----
    {
      // box table (smaller than the Crillon table)
      const tb2 = new Batch();
      tb2.add(boxAt(1.6, 0.1, 1.0, BOXTABLE[0], 0.85, BOXTABLE[2]), M.wood);
      for (const [lx, lz] of [[-0.7, -0.4], [0.7, -0.4], [-0.7, 0.4], [0.7, 0.4]] as const) {
        tb2.add(boxAt(0.1, 0.82, 0.1, BOXTABLE[0] + lx, 0.42, BOXTABLE[2] + lz), M.woodDark);
      }
      tb2.build(R);
      this.rumBox = new THREE.Group();
      const chest = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.32, 0.4),
        twoTone(new THREE.MeshLambertMaterial({ color: "#5a2a1a" }), 0.15));
      chest.position.y = 0.16; chest.castShadow = true;
      this.rumBox.add(chest);
      const lidGeo = new THREE.BoxGeometry(0.55, 0.06, 0.4);
      lidGeo.translate(0, 0, 0.2); // hinge at the back edge (rotation.x pivots there)
      this.boxLid = new THREE.Mesh(lidGeo,
        twoTone(new THREE.MeshLambertMaterial({ color: "#7a3a22" }), 0.15));
      this.boxLid.position.set(0, 0.35, -0.2); // hinged at the back edge
      this.rumBox.add(this.boxLid);
      for (const lx of [-0.15, 0.15]) { // two slots on top
        const slot = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.02, 0.2),
          twoTone(new THREE.MeshLambertMaterial({ color: "#1a1a1a" }), 0.15));
        slot.position.set(lx, 0.33, 0);
        this.rumBox.add(slot);
      }
      for (const lx of [-0.2, 0.2]) { // dummy levers on the front (they do nothing — that is the con)
        const lever = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.14, 8),
          twoTone(new THREE.MeshLambertMaterial({ color: "#c8a03a" }), 0.15));
        lever.rotation.x = 0.5; lever.position.set(lx, 0.2, 0.21);
        this.rumBox.add(lever);
      }
      this.rumBox.position.set(BOXTABLE[0], 0.9, BOXTABLE[2]);
      R.add(this.rumBox);
      // the bills: one slides IN at "Rumanian", two slide OUT at ~BOXOUTf
      const billMat = twoTone(new THREE.MeshLambertMaterial({ color: "#3a7a3a", side: THREE.DoubleSide }), 0.15);
      this.boxBillIn = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.005, 0.09), billMat);
      this.boxBillIn.position.set(BOXTABLE[0], 1.28, BOXTABLE[2] - 0.1);
      this.boxBillIn.visible = false;
      R.add(this.boxBillIn);
      this.boxBillsOut = new THREE.Group();
      for (let i = 0; i < 2; i++) {
        const bill = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.005, 0.09), billMat);
        bill.position.set(0, 0.02 + i * 0.02, 0.15 + i * 0.12);
        bill.rotation.y = (i - 0.5) * 0.3;
        this.boxBillsOut.add(bill);
      }
      this.boxBillsOut.position.set(BOXTABLE[0], 1.28, BOXTABLE[2]);
      this.boxBillsOut.visible = false;
      R.add(this.boxBillsOut);
    }

    // ---- Capone's office: big desk + chair + safe ----
    {
      const cb = new Batch();
      cb.add(boxAt(2.2, 0.12, 1.1, CAPONE_POS[0], 0.85, CAPONE_POS[2]), M.woodDark); // desk top
      cb.add(boxAt(2.0, 0.8, 1.0, CAPONE_POS[0], 0.42, CAPONE_POS[2]), M.wood); // desk body
      cb.add(boxAt(0.9, 1.5, 0.9, CAPONE_POS[0] + 3.2, 0.75, CAPONE_POS[2] - 1.2), M.ironDark); // the safe
      cb.add(boxAt(0.2, 0.2, 0.06, CAPONE_POS[0] + 3.2, 0.9, CAPONE_POS[2] - 0.72), M.gold); // safe dial
      cb.add(boxAt(1.6, 0.1, 1.0, CAPONE_POS[0], 1.5, CAPONE_POS[2] - 1.6), M.wood); // shelf behind the desk
      cb.build(R);
      // a cigar box + a telephone on the desk (round, high-segment)
      const db = new Batch();
      const cigarBox = new THREE.CylinderGeometry(0.12, 0.12, 0.3, 12);
      cigarBox.rotateZ(Math.PI / 2);
      cigarBox.translate(CAPONE_POS[0] - 0.6, 0.97, CAPONE_POS[2] - 0.3);
      db.add(cigarBox, M.mahogany);
      const phone = new THREE.CylinderGeometry(0.09, 0.11, 0.18, 12);
      phone.translate(CAPONE_POS[0] + 0.7, 1.0, CAPONE_POS[2] + 0.25);
      db.add(phone, M.ironDark);
      db.build(R);
    }

    // ---- the prison cell: brick walls + bars + a high window + the rope coil ----
    {
      const pb = new Batch();
      pb.add(boxAt(5, 3.4, 0.3, PRISON[0], 1.7, PRISON[2] - 2.5), M.brick); // back wall
      pb.add(boxAt(0.3, 3.4, 5, PRISON[0] - 2.5, 1.7, PRISON[2]), M.brick); // left wall
      pb.add(boxAt(0.3, 3.4, 5, PRISON[0] + 2.5, 1.7, PRISON[2]), M.brick); // right wall
      pb.add(boxAt(0.7, 0.9, 0.1, PRISON[0], 2.6, PRISON[2] - 2.3), M.glass); // high window
      pb.add(boxAt(0.12, 0.9, 0.12, PRISON[0], 2.6, PRISON[2] - 2.3), M.brickDark); // window bar vertical
      pb.add(boxAt(0.7, 0.12, 0.12, PRISON[0], 2.6, PRISON[2] - 2.3), M.brickDark); // window bar horizontal
      pb.add(boxAt(1.0, 0.4, 0.7, PRISON[0] - 1.8, 0.2, PRISON[2] - 2.0), M.woodDark); // cot
      pb.build(R);
      // the cell bars (front, vertical cylinders)
      const bb = new Batch();
      for (let i = 0; i < 7; i++) {
        const bar = new THREE.CylinderGeometry(0.05, 0.05, 3.4, 8);
        bar.translate(PRISON[0] - 2.1 + i * 0.7, 1.7, PRISON[2] + 2.5);
        bb.add(bar, M.ironDark);
      }
      bb.add(boxAt(5, 0.15, 0.15, PRISON[0], 3.35, PRISON[2] + 2.5), M.ironDark); // top rail
      bb.add(boxAt(5, 0.15, 0.15, PRISON[0], 0.08, PRISON[2] + 2.5), M.ironDark); // bottom rail
      bb.build(R);
      // the escape rope: coiled on the floor, unrolls down the wall at "escaped"
      this.rope = new THREE.Group();
      const ropeMat = twoTone(new THREE.MeshLambertMaterial({ color: "#c8b89a" }), 0.15);
      this.ropeCoil = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.05, 8, 16), ropeMat);
      this.ropeCoil.rotation.x = Math.PI / 2; this.ropeCoil.position.y = 0.06;
      this.rope.add(this.ropeCoil);
      this.ropeDrop = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.4, 8), ropeMat);
      this.ropeDrop.position.set(0, 1.3, 0);
      this.ropeDrop.scale.y = 0.01; // grows with ropeU
      this.rope.add(this.ropeDrop);
      this.rope.position.set(PRISON[0] - 1.2, 0, PRISON[2] - 2.3);
      R.add(this.rope);
    }

    // ---- the forged letter (paper + red seal) — hook + meeting table ----
    {
      this.letter = new THREE.Group();
      const paper = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.4, 0.01),
        twoTone(new THREE.MeshLambertMaterial({ color: "#f4f1ea", side: THREE.DoubleSide }), 0.15));
      this.letter.add(paper);
      const seal = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.02, 12),
        twoTone(new THREE.MeshLambertMaterial({ color: "#c0353a" }), 0.15));
      seal.rotation.x = Math.PI / 2; seal.position.set(0, -0.12, 0.015);
      this.letter.add(seal);
      for (let i = 0; i < 3; i++) { // printed lines on the letter
        const line = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.015, 0.005),
          twoTone(new THREE.MeshLambertMaterial({ color: "#3a3a40" }), 0.15));
        line.position.set(0, 0.1 - i * 0.06, 0.008);
        this.letter.add(line);
      }
      R.add(this.letter);
    }

    // ---- the franc money stack (slides Poisson -> Lustig at "seventy") ----
    {
      this.moneyStack = new THREE.Group();
      const noteMat = twoTone(new THREE.MeshLambertMaterial({ color: "#3a7a3a", side: THREE.DoubleSide }), 0.15);
      const creamMat = twoTone(new THREE.MeshLambertMaterial({ color: "#f4f1ea" }), 0.15);
      for (let i = 0; i < 3; i++) {
        const note = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.008, 0.16), i % 2 ? creamMat : noteMat);
        note.position.y = i * 0.012;
        note.rotation.y = (i - 1) * 0.12;
        this.moneyStack.add(note);
      }
      const coinMat = twoTone(new THREE.MeshLambertMaterial({ color: "#e8c33a" }), 0.15);
      for (let i = 0; i < 4; i++) {
        const c = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.015, 12), coinMat);
        c.position.set(0.18 + (i % 2) * 0.1, 0.01 + Math.floor(i / 2) * 0.018, 0.05 - (i % 2) * 0.08);
        this.moneyStack.add(c);
      }
      this.moneyStack.position.set(1.2, 0.97, -2.2);
      R.add(this.moneyStack);
    }

    // ---- Capone's money: the $50,000 stack + the $5,000 reward stack ----
    {
      this.caponeMoney = new THREE.Group();
      const noteMat = twoTone(new THREE.MeshLambertMaterial({ color: "#3a7a3a", side: THREE.DoubleSide }), 0.15);
      for (let i = 0; i < 5; i++) {
        const note = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.01, 0.16), noteMat);
        note.position.set(0, i * 0.014, 0);
        note.rotation.y = (i - 2) * 0.08;
        this.caponeMoney.add(note);
      }
      this.caponeMoney.position.set(CAPONE_POS[0] + 1.2, 0.95, CAPONE_POS[2]);
      R.add(this.caponeMoney);
      this.caponeReward = new THREE.Group();
      for (let i = 0; i < 2; i++) {
        const note = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.01, 0.16), noteMat);
        note.position.set(0, i * 0.014, 0);
        this.caponeReward.add(note);
      }
      this.caponeReward.position.set(CAPONE_POS[0] - 1.2, 0.95, CAPONE_POS[2]);
      this.caponeReward.visible = false;
      R.add(this.caponeReward);
    }

    // ---- the newspaper on the stand (headline texture) ----
    {
      const newsTex = ctex("lgNews", 512, 320, (g) => {
        g.fillStyle = "#f4f1ea"; g.fillRect(0, 0, 512, 320);
        g.fillStyle = "#1a1a1a"; g.font = "bold 44px Georgia, serif"; g.textAlign = "center";
        g.fillText("EIFFEL TOWER", 256, 70);
        g.fillText("TO BE SOLD?", 256, 120);
        g.fillStyle = "#3a3a40"; g.font = "22px Georgia, serif";
        g.fillText("The city can no longer afford", 256, 170);
        g.fillText("the upkeep of the monument.", 256, 200);
        g.fillRect(40, 230, 432, 4);
        g.font = "18px Georgia, serif";
        g.fillText("PARIS, MAY 1925", 256, 270);
      });
      this.newspaper = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.56),
        new THREE.MeshLambertMaterial({ map: newsTex, side: THREE.DoubleSide }));
      this.newspaper.position.set(NEWSSTAND[0], 1.45, NEWSSTAND[2] + 0.55);
      this.newspaper.rotation.x = -0.5; this.newspaper.rotation.y = 0.25;
      R.add(this.newspaper);
    }

    // ---- workmen on the tower's first platform (measuring rods) ----
    {
      this.workmen = [];
      const suitMat = twoTone(new THREE.MeshLambertMaterial({ color: "#3f6fb5" }), 0.15);
      const skinMat = twoTone(new THREE.MeshLambertMaterial({ color: "#ffe2c2" }), 0.15);
      for (const [wx, wz] of [[TOWER[0] + 3, TOWER[2] + 2], [TOWER[0] - 3, TOWER[2] - 2]] as const) {
        const wm = new THREE.Group();
        const body = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.7, 10), suitMat);
        body.position.y = 0.35;
        wm.add(body);
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), skinMat);
        head.position.y = 0.85;
        wm.add(head);
        const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.1, 6),
          twoTone(new THREE.MeshLambertMaterial({ color: "#c8a03a" }), 0.15));
        rod.position.set(0.3, 0.7, 0);
        rod.rotation.z = -0.6;
        wm.add(rod);
        this.workmanRods.push(rod);
        wm.position.set(wx, 16.0, wz);
        this.workmen.push(wm);
        R.add(wm);
      }
    }

    // ---- reporter flash bulb (arrest, NINETEEN35f) ----
    {
      this.flashBulb = new THREE.Mesh(new THREE.SphereGeometry(0.25, 12, 8),
        new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0 }));
      this.flashBulb.position.set(PRISON[0] + 3, 2.2, PRISON[2] + 3.5);
      R.add(this.flashBulb);
    }

    // ---- locomotive steam (4 soft puffs, rising when the train pulls away) ----
    {
      const steamMat = new THREE.MeshLambertMaterial({ color: "#e8e8e8", transparent: true, opacity: 0.8 });
      for (let i = 0; i < 4; i++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(0.4, 10, 8), steamMat);
        puff.position.set(TRAIN[0] + 2.5, 2.4 + i * 0.5, TRAIN[2]);
        puff.scale.setScalar(0.5 + i * 0.2);
        puff.visible = false;
        this.steam.push(puff);
        R.add(puff);
      }
    }

    // ---- grass: REAL GRASS — thin blades standing from the ground, never cones/pyramids ----
    {
      const pos: number[] = [], col: number[] = [];
      let seed = 7;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const inBuilding = (x: number, z: number) =>
        (x > -7.5 && x < 7.5 && z > -6.5 && z < 4.5) || // the Crillon floor
        (x > 30 && x < 64 && z > -38 && z < -16) || // the street cobbles
        (x > -14 && x < 14 && z > -90 && z < -66) || // the America floor
        (x > -27 && x < -21 && z > -91 && z < -85) || // the prison cell floor (moved west of the box table)
        (x > 54 && x < 74 && z > -54 && z < -42) || // the train platform
        (x > -64 && x < -46 && z > -64 && z < -46); // the tower plaza
      const greens = ["#2f6b28", "#3f8f3c", "#4a9a3a", "#55a243", "#6fb84e", "#8fb84a"].map((c) => new THREE.Color(c));
      const blade = (x: number, z: number) => {
        const h = 0.35 + rnd() * 0.5, w = 0.035 + rnd() * 0.03;
        const a = rnd() * Math.PI * 2, lean = 0.1 + rnd() * 0.22;
        const lx = Math.cos(a) * lean, lz = Math.sin(a) * lean;
        const px = -Math.sin(a), pz = Math.cos(a);
        const c = greens[Math.floor(rnd() * greens.length)];
        const base = new THREE.Color(c).multiplyScalar(0.72), tip = new THREE.Color(c).multiplyScalar(1.18);
        const v = (vx: number, vy: number, vz: number, cc: THREE.Color) => { pos.push(vx, vy, vz); col.push(cc.r, cc.g, cc.b); };
        v(x - px * w / 2, 0.06, z - pz * w / 2, base);
        v(x + px * w / 2, 0.06, z + pz * w / 2, base);
        v(x + lx, 0.06 + h, z + lz, tip);
      };
      for (let i = 0; i < 260; i++) {
        const x = -70 + rnd() * 140, z = -90 + rnd() * 190;
        if (inBuilding(x, z)) continue;
        const n = 5 + Math.floor(rnd() * 5);
        for (let k = 0; k < n; k++) blade(x + (rnd() - 0.5) * 0.5, z + (rnd() - 0.5) * 0.5);
      }
      const gg = new THREE.BufferGeometry();
      gg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      gg.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
      gg.computeVertexNormals();
      const grassMat = twoTone(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), 0.15);
      const grass = new THREE.Mesh(gg, grassMat);
      grass.receiveShadow = true;
      R.add(grass);
    }

    // ---- trees: MANY, round sphere canopies — Champ de Mars + street far side + far tree line ----
    // Camera safety (Video 17 lesson): every trunk is >= 5 m from every camera path.
    // Street trees ONLY on the far side (z=-36); tower trees only at the plaza corners.
    {
      const trunks: THREE.BufferGeometry[] = [], leaves: THREE.BufferGeometry[] = [];
      let seed = 17;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const spots: [number, number, number][] = [
        [-70, -40, 11], [-40, -40, 10], [-70, -70, 11], [-40, -70, 10], // Champ de Mars corners
        [-72, -55, 10], [-38, -55, 11], // tower plaza edges (far from the south cameras)
        [34, -36, 9], [42, -36, 10], [50, -36, 9], [62, -36, 10], // Paris street far side (FIX: was (58,-36) — 2.83 m from the S4c camera)
        [28, -44, 9], [74, -42, 10], // street far corners (FIX: was (62,-44) — 2.1 m from the S4c look-ray, blocked Lustig + the train)
        [-20, -70, 10], [20, -80, 11], [-30, -90, 9], // America backdrop trees
      ];
      spots.forEach(([x, z, h], i) => addTree(trunks, leaves, x, z, h, i * 2.3 + 4));
      for (let i = 0; i < 10; i++) { // far tree line
        const a = (i / 10) * Math.PI * 2;
        addTree(trunks, leaves, Math.cos(a) * 85, -15 + Math.sin(a) * 90, 11 + (i % 3) * 2, i * 3.3 + 5);
      }
      const trunkMat = twoTone(new THREE.MeshLambertMaterial({ color: "#8f5d3b" }), 0.15);
      const leafMat = twoTone(new THREE.MeshLambertMaterial({ color: "#2f6b28" }), 0.15);
      const tm = new THREE.Mesh(mergeGeometries(trunks)!, trunkMat);
      const lm = new THREE.Mesh(mergeGeometries(leaves)!, leafMat);
      tm.castShadow = lm.castShadow = true; tm.receiveShadow = lm.receiveShadow = true;
      R.add(tm, lm);
    }

    // ---- rocks: grey flattened boulders near the tower + along the street, raised 0.06 ----
    {
      const parts: THREE.BufferGeometry[] = [];
      let seed = 41;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let i = 0; i < 12; i++) {
        const x = -68 + rnd() * 26, z = -68 + rnd() * 26;
        if (Math.abs(x + 55) < 11 && Math.abs(z + 55) < 11) continue; // keep the tower base clear
        const s = new THREE.SphereGeometry(0.35 + rnd() * 0.4, 10, 8);
        s.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.06, z), new THREE.Quaternion(), new THREE.Vector3(1, 0.55, 1)));
        parts.push(s);
      }
      for (let i = 0; i < 6; i++) {
        const x = 32 + rnd() * 26, z = -40 + rnd() * 4;
        const s = new THREE.SphereGeometry(0.3 + rnd() * 0.3, 10, 8);
        s.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.06, z), new THREE.Quaternion(), new THREE.Vector3(1, 0.55, 1)));
        parts.push(s);
      }
      const rockMat = twoTone(new THREE.MeshLambertMaterial({ color: "#9a9a96" }), 0.15);
      const rocks = new THREE.Mesh(mergeGeometries(parts)!, rockMat);
      rocks.castShadow = rocks.receiveShadow = true;
      R.add(rocks);
    }

    // ---- flowers along the Champ de Mars + the street (heads ON STEMS — a head
    // without a stem reads as a floating coloured ball from the hook camera) ----
    {
      const parts: [THREE.BufferGeometry[], string][] = [[[], "#c8352c"], [[], "#e8c33a"], [[], "#7b5ac9"]];
      const stems: THREE.BufferGeometry[] = [];
      let seed = 91;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let i = 0; i < 30; i++) {
        const inMars = rnd() < 0.6;
        const x = inMars ? -68 + rnd() * 26 : 31 + rnd() * 30;
        const z = inMars ? -70 + rnd() * 25 : -17 + rnd() * 1.5;
        const h = 0.35 + rnd() * 0.15;
        const head = new THREE.SphereGeometry(0.09, 8, 6);
        head.applyMatrix4(new THREE.Matrix4().makeTranslation(x, 0.06 + h, z));
        parts[Math.floor(rnd() * 3)][0].push(head);
        const stem = new THREE.BoxGeometry(0.03, h, 0.03);
        stem.applyMatrix4(new THREE.Matrix4().makeTranslation(x, 0.06 + h / 2, z));
        stems.push(stem);
      }
      parts.forEach(([list, col]) => {
        if (!list.length) return;
        const m = new THREE.Mesh(mergeGeometries(list)!, twoTone(new THREE.MeshLambertMaterial({ color: col }), 0.15));
        R.add(m);
      });
      const sm = new THREE.Mesh(mergeGeometries(stems)!, twoTone(new THREE.MeshLambertMaterial({ color: "#2f6b28" }), 0.15));
      R.add(sm);
    }

    // ---- small birds circling in the day sky (hidden at night) ----
    {
      const birdMat = twoTone(new THREE.MeshLambertMaterial({ color: "#2a2a30" }), 0.15);
      for (let i = 0; i < 5; i++) {
        const g = new THREE.Group();
        const body = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), birdMat);
        body.scale.set(1, 0.7, 2.2);
        g.add(body);
        const wingGeoL = new THREE.BoxGeometry(0.7, 0.04, 0.3); wingGeoL.translate(-0.35, 0, 0);
        const wingGeoR = new THREE.BoxGeometry(0.7, 0.04, 0.3); wingGeoR.translate(0.35, 0, 0);
        const wl = new THREE.Mesh(wingGeoL, birdMat); wl.position.set(-0.05, 0.05, 0);
        const wr = new THREE.Mesh(wingGeoR, birdMat); wr.position.set(0.05, 0.05, 0);
        g.add(wl, wr);
        this.birds.push({ g, wl, wr, r: 18 + i * 4, y: 24 + i * 1.5, a0: i * 1.26 });
        R.add(g);
      }
    }
  }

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
    const az = THREE.MathUtils.degToRad(ss.sunAz ?? L.az), el = THREE.MathUtils.degToRad(ss.sunEl ?? L.el);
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
    const L = LIGHTS[s.light];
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
    const Rr = THREE.MathUtils.clamp(dist * 1.15 + 7, 12, 95);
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
      m2.visible = true;
    }
    // ---- the forged letter: in Lustig's hand in the hook (S1a), on the meeting
    // table in S3a, folded away after the handover (hidden otherwise) ----
    if (id === 1 && f < 90) {
      const lu = letterU(f);
      this.letter.visible = true;
      this.letter.position.set(-53.3, 1.15 + lu * 0.35, -51.6);
      this.letter.rotation.set(0, 0.4, -0.15 + lu * 0.15);
    } else if (id === 3 && f < LIMOUSINE) {
      this.letter.visible = true;
      this.letter.position.set(0, 1.0, -2.0);
      this.letter.rotation.set(-Math.PI / 2 + 0.15, 0, 0.3);
    } else {
      this.letter.visible = false;
    }
    // ---- the franc money slides across the meeting table, Poisson -> Lustig, at
    // "seventy" (SEVENTYf) — visible in S4 only ----
    const mu = moneyU(f);
    this.moneyStack.visible = id === 4;
    this.moneyStack.position.set(1.2 - mu * 2.4, 0.97, -2.2);
    this.moneyStack.rotation.y = mu * 0.4;
    // ---- the limousine drives in from the east and parks facing the tower,
    // LIMOUSINE to LIMOUSINE+200f; the wheels spin while it moves (pivot groups rotate on the axle) ----
    const lu2 = limoU(f);
    this.limo.position.set(-38 - lu2 * 17, 0, -34 - lu2 * 4);
    const spin = lu2 * 17 / 0.35; // distance / wheel radius
    this.limoWheels.forEach((w) => { w.rotation.z = -spin; });
    // ---- the train pulls away toward Vienna from VIENNA-96f, over 100 f ----
    const tu = trainU(f);
    this.train.position.set(TRAIN[0] + tu * 3, 0, TRAIN[2]);
    this.trainWheels.forEach((w) => { w.rotation.z = -tu * 3 / 0.32; });
    // ---- locomotive steam rises while the train pulls away ----
    const steaming = f >= VIENNA - 96 && f < DEADPAN;
    this.steam.forEach((puff, i) => {
      puff.visible = steaming;
      if (!steaming) return;
      const u = ((f - (VIENNA - 96)) * 0.01 + i * 0.25) % 1;
      puff.position.set(TRAIN[0] + 2.5 + tu * 3, 2.4 + u * 2, TRAIN[2]);
      puff.scale.setScalar(0.5 + u * 0.9);
    });
    // ---- the Rumanian Box: bill slides IN at "Rumanian" (RUMANIANf), lid opens and
    // two bills slide OUT at ~BOXOUTf — visible in S6 only ----
    const bi = boxInU(f), bo = boxOutU(f);
    this.rumBox.visible = id === 6;
    this.boxBillIn.visible = id === 6 && bi > 0 && bo < 0.5;
    this.boxBillIn.position.set(BOXTABLE[0], 1.28 - bi * 0.12, BOXTABLE[2] + 0.25 - bi * 0.25);
    this.boxLid.rotation.x = -bo * 1.1;
    this.boxBillsOut.visible = id === 6 && bo > 0;
    this.boxBillsOut.position.y = 1.28 + bo * 0.12;
    this.boxBillsOut.scale.setScalar(Math.max(0.05, bo));
    // ---- Capone's money: $50,000 Capone -> Lustig at "fifty" (FIFTYf), BACK at
    // "returned" (RETURNEDf); the $5,000 reward appears at "five thousand" (FIVETHOUf) ----
    const cg = caponeGiveU(f), cr = caponeReturnU(f), cw = caponeRewardU(f);
    const inCapone = id === 7 && f < NINETEEN35;
    this.caponeMoney.visible = inCapone;
    this.caponeMoney.position.set(CAPONE_POS[0] + 1.2 - cg * 2.4 + cr * 2.4, 0.95, CAPONE_POS[2]);
    this.caponeReward.visible = inCapone && cw > 0;
    this.caponeReward.scale.setScalar(Math.max(0.05, cw));
    // ---- the prison escape rope unrolls down the wall at "escaped" (ESCAPEDf) ----
    const ru = ropeU(f);
    this.ropeCoil.visible = ru < 0.5;
    this.ropeDrop.scale.y = Math.max(0.01, ru);
    this.ropeDrop.position.y = 2.5 - 1.2 * this.ropeDrop.scale.y;
    // ---- workmen on the tower move their measuring rods (gentle sway) ----
    const wu = workmanU(f);
    this.workmanRods.forEach((rod, i) => { rod.rotation.z = -0.6 + (wu - 0.5) * 0.5 + i * 0.1; });
    // ---- reporter flash bulb at the arrest (NINETEEN35f) ----
    const fu = flashU(f);
    (this.flashBulb.material as THREE.MeshBasicMaterial).opacity = fu;
    this.flashBulb.scale.setScalar(1 + fu * 2);
    // ---- small birds circle in the day sky only ----
    const daySky = s.light !== "night";
    this.birds.forEach((bd, i) => {
      bd.g.visible = daySky;
      if (!daySky) return;
      const a = bd.a0 + f * 0.0016;
      bd.g.position.set(Math.cos(a) * bd.r, bd.y, 10 + Math.sin(a) * bd.r);
      bd.g.rotation.set(0, Math.atan2(-Math.sin(a), Math.cos(a)), 0);
      const flap = Math.sin(f * 0.25 + i * 1.3) * 0.5;
      bd.wl.rotation.z = flap; bd.wr.rotation.z = -flap;
    });
    // ---- cast + effects ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const st = stage(id, t, f, { pos: cam.position, right });
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    const tint = s.light === "golden" ? "#ffcf9e" : "#ffffff";
    let ai = 0;
    const used: Actor[] = [];
    for (const p2 of st.places) {
      const sc2 = p2.scale ?? 1;
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p2.x, p2.y + 1.1 * sc2, p2.z), 3.5))) continue;
      const a = this.actor(ai++);
      const [w, h, k] = p2.size ?? [300, 500, 0.5];
      a.r = this.pool.req(p2.key, w, h, k, p2.draw);
      a.mesh.visible = true;
      a.mesh.position.set(p2.x, p2.y, p2.z);
      a.mesh.rotation.set(0, p2.yaw ?? Math.atan2(cam.position.x - p2.x, cam.position.z - p2.z), p2.roll ?? 0);
      a.mesh.scale.set(p2.mirror ? -sc2 : sc2, sc2, sc2);
      if (a.mat.emissiveMap) a.mat.emissive.set(tint);
      a.mesh.castShadow = L.actorShadow;
      used.push(a);
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = false;
    let fi = 0;
    const fused: Fx[] = [];
    for (const p2 of st.fx) {
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p2.x, p2.y, p2.z), Math.max(p2.w, p2.h)))) continue;
      const e = this.fx(fi++);
      e.r = this.pool.req(p2.key, p2.cw, p2.ch, 1, p2.draw);
      e.use(!!p2.soft);
      e.mesh.visible = true;
      e.mesh.position.set(p2.x, p2.y, p2.z);
      if (p2.flat) e.mesh.rotation.set(-Math.PI / 2, 0, p2.rot ?? 0);
      else { e.mesh.quaternion.copy(cam.quaternion); e.mesh.rotateZ(p2.rot ?? 0); }
      e.mesh.scale.set(p2.w, p2.h, 1);
      fused.push(e);
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    for (const a of used) a.bind();
    for (const e of fused) e.bind();
    void tau; void smooth; void clamp01; void D0; void TABLE; void TOWER; void LIMO; void STREET;
    void NEWSSTAND; void BOXTABLE; void CAPONE_POS; void PRISON; void TRAIN; void walkAt;
    return focus;
  }
}

