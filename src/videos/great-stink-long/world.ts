// The Great Stink — EASY-RENDER version (GreatStinkLong, 1920x1080, 30 fps, 7565 frames).
// London 1858: the Thames (brown-green soup + foam + green stink waves), the Palace of
// Westminster + Big Ben, the bridge, boats, sewer pipes spilling into the river, the
// Parliament chamber interior (lime curtains, podium, benches), Soho / Broad Street
// (the pump with its removable handle, Snow's dot map, the brewery), the sewer
// construction site (brick tunnel cutaway + Crossness), modern London (clean blue river
// + glass towers + the tunnel still under the street). MANY trees (round sphere
// canopies), real grass blades, rocks, clouds. No DOF, no bloom, MSAA 0, shadow map 1024.
// Anti-flicker: grass / rocks / paths sit 0.05-0.1 m above the ground plane, never coplanar;
// the cards / curtain / handle / bricks / lime animate over 12-240 f (no pop-in anywhere).
// Camera safety (Video 17 lesson): every tree trunk stands >= 5 m from every camera path
// and >= 2.5 m from every look-ray — trees only at the zone corners listed in TREES.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Batch, V, lam, house, boxGeo } from "./build";
import { ctex } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, D0, SHOTS, PARL, BIGBEN, RIVER, CHAMBER, PODIUM, SOHO, PUMP_POS, MAPTABLE, BREWERY,
  SEWER, TUNNEL, CROSSNESS, MODERN, TUNNELPIT, BRIDGE_X,
  camAt, V3, smooth, clamp01, ShotDef,
  cardDropU, cardSinkU, curtainU, limeU, mapDots, handleU, brickU, stinkPulse,
  FARADAY, DROPPED, VANISHED, CURTAINS, LIME200, SNOW, HANDLE, TUNNELS, BRICKS } from "./story";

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

/** tree trunk positions (x, z, height) — mirrored in check-clearance.py */
const TREES: [number, number, number][] = [
  [-58, 2, 9], [-48, 2, 9], [52, 2, 9], [64, 2, 9], // embankment ends (Zone A)
  [-28, -20, 10], [-18, -20, 9], [8, -20, 10], [18, -20, 9], // behind the palace
  [44, -62, 10], [78, -62, 10], [44, -40, 9], [78, -40, 10], // Soho corners (Zone B)
  [-74, -66, 10], [-50, -66, 9], [-74, -44, 10], [-50, -44, 9], // site corners (Zone C)
  [-16, -84, 9], [16, -84, 10], [-20, -96, 9], [20, -96, 10], // modern embankment (Zone D)
];

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight; private fill: THREE.DirectionalLight;
  private chamberLamp: THREE.PointLight; // warm lamp over the chamber podium (the interior has no sky light)
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#b8d0ec", 25, 600);
  private sunDisc: THREE.Sprite; private sunHalo: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private clouds: THREE.Mesh[] = [];
  private birds: { g: THREE.Group; wl: THREE.Mesh; wr: THREE.Mesh; r: number; y: number; a0: number }[] = [];
  private boats: THREE.Group[] = [];
  private stinkWaves: THREE.Mesh[] = [];
  private stinkFog: THREE.Mesh[] = [];
  private foam: THREE.Mesh[] = [];
  private cards: THREE.Mesh[] = [];
  private curtainL: THREE.Mesh; private curtainR: THREE.Mesh;
  private limePlume: THREE.Mesh;
  private pumpHandle: THREE.Group;
  private mapDotMeshes: THREE.Mesh[] = [];
  private tunnelGroup: THREE.Group;
  private towerGroup: THREE.Group; // modern glass towers — visible ONLY in the callback (shot 8); an 1858 shot must never show them
  private tunnelFlow: THREE.Mesh[] = [];
  private pitFlow: THREE.Mesh[] = [];
  private steam: THREE.Mesh[] = [];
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
    // warm point light over the chamber podium (the interior has no sky light).
    // Always on: it only reaches ~10 m, so the river (40 m away) never sees it.
    this.chamberLamp = new THREE.PointLight("#ffb36b", 8, 10, 1.5);
    this.chamberLamp.position.set(0, 3.2, -32);
    R.add(this.hemi, this.sun, this.sun.target, this.fill, this.fill.target, this.chamberLamp);
    // ---- 6 big puff clouds, always visible (billboarded toward the camera) ----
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
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.35, d = 500 + (i % 3) * 120;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: cloudTex, transparent: true, opacity: 0.95, depthWrite: false, fog: false }));
      const w = 100 + (i % 4) * 20;
      m.position.set(Math.cos(a) * d, 110 + (i % 3) * 30, Math.sin(a) * d); m.scale.set(w, w / 2, 1);
      m.layers.set(NOINK);
      this.clouds.push(m); R.add(m);
    }

    // ---- static world: lawn, river, quay, chamber floor, Soho cobbles, site dirt, modern ground ----
    const b = new Batch();
    M.ground = lam("lgGround", () => ({ color: "#5da244" }));
    M.woodFloor = lam("lgWoodFloor", () => ({ color: "#b08a5e" }));
    M.wood = lam("lgWood", () => ({ color: "#a07a4e" }));
    M.woodDark = lam("lgWoodDark", () => ({ color: "#6e4b33" }));
    M.stone = lam("lgStone", () => ({ color: "#c8b89a" })); // palace limestone + quay
    M.stoneDark = lam("lgStoneDark", () => ({ color: "#9a8a72" }));
    M.roof = lam("lgRoof", () => ({ color: "#4a4a55" })); // palace slate roof
    M.glass = lam("lgGlass", () => ({ color: "#b8d0ec" }));
    M.glassWarm = lam("lgGlassWarm", () => ({ color: "#ffd98a" }));
    M.gold = lam("lgGold", () => ({ color: "#e8c33a" }));
    M.paperWhite = lam("lgPaperWhite", () => ({ color: "#f4f1ea" }));
    M.brick = lam("lgBrick", () => ({ color: "#9a4a3a" }));
    M.brickWarm = lam("lgBrickWarm", () => ({ color: "#b25a3c" })); // brick stacks: warmer/lighter so shaded faces stay brown-red in golden light, not purple
    M.brickDark = lam("lgBrickDark", () => ({ color: "#7a362a" }));
    M.ironDark = lam("lgIronDark", () => ({ color: "#5a3a28" }));
    M.riverBrown = lam("lgRiverBrown", () => ({ color: "#7a6a3a" })); // the opaque pale-brown soup
    M.riverBlue = lam("lgRiverBlue", () => ({ color: "#3f7fb5" })); // the CLEAN modern Thames
    M.sewage = lam("lgSewage", () => ({ color: "#5a4a28" }));
    M.limeWhite = lam("lgLimeWhite", () => ({ color: "#f0ead8" }));
    M.dirt = lam("lgDirt", () => ({ color: "#8a6a4a" }));
    M.pitDark = lam("lgPitDark", () => ({ color: "#2e2015" })); // dug pit floor: dark hole, not dirt (FIX ROUND — the pit floor was M.dirt, same as the rim)
    M.modernGlass = lam("lgModernGlass", () => ({ color: "#7ab8d8" }));
    M.modernStone = lam("lgModernStone", () => ({ color: "#b8bcc0" }));
    b.add(quadUp(-95, 95, -125, 45, 60, 60), M.ground); // London lawn y=0
    b.add(quadUp(-70, 70, 10, 34, 24, 6, 0.02), M.riverBrown); // the Thames 1858, brown soup
    b.add(quadUp(-70, 70, 4, 10, 24, 2, 0.05), M.stone); // the stone quay / embankment
    b.add(quadUp(-45, 45, -95, -80, 16, 4, 0.02), M.riverBlue); // the CLEAN modern Thames
    b.add(quadUp(-45, 45, -80, -74, 16, 2, 0.05), M.modernStone); // modern embankment
    b.add(quadUp(-6, 6, -36, -26, 4, 3, 0.05), M.woodFloor); // chamber floor, raised 0.05
    b.add(quadUp(45, 78, -58, -42, 6, 4, 0.05), M.stoneDark); // Soho cobbles, raised 0.05
    b.add(quadUp(-72, -50, -66, -44, 5, 5, 0.05), M.dirt); // construction site dirt, raised 0.05
    b.build(R);

    // ---- the Palace of Westminster + Big Ben ----
    // The palace is built with the shared house() builder (painted facade with real
    // windows, door, plinth + cornice — QA round 1: the flat box + poster windows
    // read as a blank tan slab). 30 m wide, 12 m tall, front facing the river (+z).
    {
      const pb = new Batch();
      house(pb, PARL[0], PARL[2], 0, 30, 8, 12, 0);
      pb.build(R);
      // Big Ben: stone tower + clock faces + spire
      const clockTex = ctex("lgClock", 256, 256, (g) => {
        g.fillStyle = "#f7f1e1"; g.strokeStyle = "#221f2e"; g.lineWidth = 12;
        g.beginPath(); g.arc(128, 128, 112, 0, 7); g.fill(); g.stroke();
        g.lineCap = "round";
        for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; g.lineWidth = 8; g.beginPath(); g.moveTo(128 + 80 * Math.cos(a), 128 + 80 * Math.sin(a)); g.lineTo(128 + 96 * Math.cos(a), 128 + 96 * Math.sin(a)); g.stroke(); }
        g.lineWidth = 12; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 62); g.stroke();
        g.lineWidth = 9; g.beginPath(); g.moveTo(128, 128); g.lineTo(178, 150); g.stroke();
      });
      const tb = new Batch();
      tb.add(boxAt(4, 28, 4, BIGBEN[0], 14, BIGBEN[2]), M.stone);
      tb.add(boxAt(4.6, 1, 4.6, BIGBEN[0], 28.5, BIGBEN[2]), M.stoneDark); // belfry cap
      const spire = new THREE.ConeGeometry(3.0, 6, 4, 1);
      spire.rotateY(Math.PI / 4);
      spire.translate(BIGBEN[0], 32, BIGBEN[2]);
      tb.add(spire, M.roof);
      tb.add(new THREE.SphereGeometry(0.35, 10, 8).translate(BIGBEN[0], 35.2, BIGBEN[2]), M.gold);
      tb.build(R);
      const clockMat = lam("lgClockFace", () => ({ map: clockTex }));
      for (const [cx, cz, ry] of [[BIGBEN[0], BIGBEN[2] + 2.05, 0], [BIGBEN[0], BIGBEN[2] - 2.05, Math.PI]] as const) {
        const face = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.2), clockMat);
        face.position.set(cx, 24, cz); face.rotation.y = ry;
        R.add(face);
      }
    }

    // ---- the bridge across the Thames at x = 32 ----
    {
      const bb = new Batch();
      bb.add(boxAt(3, 0.5, 30, BRIDGE_X, 2.2, 20), M.stone); // deck
      bb.add(boxAt(0.25, 0.9, 30, BRIDGE_X - 1.5, 2.9, 20), M.stoneDark); // railings
      bb.add(boxAt(0.25, 0.9, 30, BRIDGE_X + 1.5, 2.9, 20), M.stoneDark);
      bb.add(boxAt(2.4, 2.2, 1.2, BRIDGE_X, 1.0, 12), M.stoneDark); // pier 1
      bb.add(boxAt(2.4, 2.2, 1.2, BRIDGE_X, 1.0, 28), M.stoneDark); // pier 2
      // lamp posts on the bridge (round, high-segment)
      for (const lz of [8, 18, 28]) {
        const pole = new THREE.CylinderGeometry(0.06, 0.09, 2.6, 10);
        pole.translate(BRIDGE_X - 1.4, 3.6, lz);
        bb.add(pole, M.ironDark);
        const lamp = new THREE.SphereGeometry(0.2, 12, 8);
        lamp.translate(BRIDGE_X - 1.4, 5.0, lz);
        bb.add(lamp, M.glassWarm);
      }
      bb.build(R);
    }

    // ---- sewer pipes spilling into the river + brown flow at their mouths ----
    // QA round 1: fat open-ended cylinders read as giant logs. Now slim, dark iron,
    // closed ends, tucked into the quay wall, with flat flow sheets at their mouths.
    {
      const pb2 = new Batch();
      for (const px of [-8, 0, 8]) {
        // the middle pipe (x=0) is SHORTER + LOWER: it stands directly behind the hook
        // MP (0,5), and at full length its top cap peeked over his top hat like a brown
        // bun (FIX ROUND 2). Shortened, its top hides behind his head/shoulders.
        const plen = px === 0 ? 1.7 : 2.4, py = px === 0 ? 0.7 : 0.9;
        const pipe = new THREE.CylinderGeometry(0.28, 0.28, plen, 14);
        pipe.rotateX(-0.55); // steep drain-pipe lean: top end embedded in the quay, mouth low toward the river (QA round 2: lying flat they read as logs)
        pipe.translate(px, py, 10.8);
        pb2.add(pipe, M.ironDark);
        pb2.add(boxAt(1.1, 0.16, 1.0, px, 0.1, 12.4), M.sewage); // brown flow sheet at the mouth
      }
      pb2.build(R);
      // lime barrels on the quay — the middle barrel was at (2,5), 2 m from the hook MP,
      // and filled the hook frame's bottom-left as a giant drum (FIX ROUND 2: moved to (7,5))
      const lb = new Batch();
      for (const [bx, bz] of [[-4, 5], [7, 5], [14, 5]] as const) {
        const barrel = new THREE.CylinderGeometry(0.35, 0.35, 0.8, 14);
        barrel.translate(bx, 0.45, bz);
        lb.add(barrel, M.wood);
        const top = new THREE.CylinderGeometry(0.36, 0.36, 0.06, 14);
        top.translate(bx, 0.86, bz);
        lb.add(top, M.limeWhite);
      }
      lb.build(R);
    }

    // ---- boats on the Thames (one merged mesh each, bobbing) ----
    {
      for (const [bx, bz, i] of [[10, 20, 0], [-30, 24, 1]] as const) {
        const grp = new THREE.Group();
        const parts: THREE.BufferGeometry[] = [];
        const hull = new THREE.BoxGeometry(2.4, 0.5, 1.0);
        hull.translate(0, 0.25, 0);
        parts.push(hull);
        for (const sx of [-0.6, 0.6]) {
          const seat = new THREE.BoxGeometry(0.25, 0.08, 0.9);
          seat.translate(sx, 0.5, 0);
          parts.push(seat);
        }
        const bow = new THREE.ConeGeometry(0.5, 0.7, 4);
        bow.rotateZ(-Math.PI / 2); bow.rotateY(Math.PI / 4);
        bow.translate(1.5, 0.25, 0);
        parts.push(bow);
        const mesh = new THREE.Mesh(mergeGeometries(parts)!,
          twoTone(new THREE.MeshLambertMaterial({ color: "#6e4b33" }), 0.15));
        mesh.castShadow = true;
        grp.add(mesh);
        grp.position.set(bx, 0.05, bz);
        grp.rotation.y = i ? 0.5 : -0.2;
        this.boats.push(grp);
        R.add(grp);
      }
    }

    // ---- the Parliament chamber interior: back wall + windows + curtains + podium + benches ----
    {
      const cb = new Batch();
      cb.add(boxAt(12, 4.5, 0.25, 0, 2.25, -36), M.wood); // back wall
      cb.add(boxAt(12, 1.0, 0.3, 0, 0.5, -35.95), M.woodDark); // wainscoting
      for (const wx of [-3.5, 3.5]) {
        cb.add(boxAt(1.8, 2.6, 0.1, wx, 2.4, -35.85), M.glassWarm); // tall window, warm glow
        cb.add(boxAt(0.12, 2.6, 0.15, wx, 2.4, -35.8), M.woodDark); // mullion vertical
        cb.add(boxAt(1.8, 0.12, 0.15, wx, 2.4, -35.8), M.woodDark); // mullion horizontal
      }
      // Disraeli's podium + the Speaker's chair behind it
      cb.add(boxAt(1.4, 1.2, 0.8, PODIUM[0], 0.6, PODIUM[2]), M.woodDark);
      cb.add(boxAt(1.6, 0.08, 1.0, PODIUM[0], 1.24, PODIUM[2]), M.wood);
      cb.add(boxAt(0.9, 1.6, 0.7, 0, 0.8, -34.5), M.woodDark); // Speaker's chair
      // benches in two rows facing the podium
      for (const bz of [-29, -28]) for (const bx of [-3, 0, 3]) {
        cb.add(boxAt(2.2, 0.45, 0.6, bx, 0.22, bz), M.wood);
        cb.add(boxAt(2.2, 0.7, 0.1, bx, 0.8, bz - 0.35), M.woodDark);
      }
      // the lime barrel the servant dips the curtain into + a small table with The Times
      cb.add(boxAt(1.0, 0.1, 0.7, -4.5, 0.85, -34.5), M.wood);
      cb.build(R);
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.9, 14),
        twoTone(new THREE.MeshLambertMaterial({ color: "#6e4b33" }), 0.15));
      barrel.position.set(-2.5, 0.45, -34.5); barrel.castShadow = true;
      R.add(barrel);
      const limeTop = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.06, 14),
        twoTone(new THREE.MeshLambertMaterial({ color: "#e8f0d8" }), 0.15));
      limeTop.position.set(-2.5, 0.9, -34.5);
      R.add(limeTop);
      const paper = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.35),
        new THREE.MeshLambertMaterial({ color: "#f4f1ea", side: THREE.DoubleSide }));
      paper.position.set(-4.5, 0.92, -34.5); paper.rotation.x = -Math.PI / 2;
      R.add(paper);
      // the lime-soaked curtains hanging at the tall windows (they dip at CURTAINSf)
      const curtainMat = twoTone(new THREE.MeshLambertMaterial({ color: "#d8e0c8", side: THREE.DoubleSide }), 0.15);
      this.curtainL = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.6), curtainMat);
      this.curtainL.position.set(-3.5, 2.4, -35.7);
      this.curtainR = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.6), curtainMat);
      this.curtainR.position.set(3.5, 2.4, -35.7);
      R.add(this.curtainL, this.curtainR);
    }

    // ---- Soho / Broad Street: brick houses, the pump, Snow's map table, the brewery ----
    {
      const hb = new Batch();
      house(hb, 50, -60, 0, 8, 9, 7, 1); // north side (fronts face the street)
      house(hb, 60, -60, 0, 8, 9, 8, 2);
      house(hb, 70, -60, 0, 8, 9, 7, 3);
      house(hb, 52, -40, Math.PI, 8, 9, 7, 4); // south side (fronts face the street)
      house(hb, 62, -40, Math.PI, 8, 9, 8, 5);
      house(hb, 72, -40, Math.PI, 8, 9, 7, 6);
      hb.build(R);
      // the brewery: brick block + arched windows + door on the street face + barrels
      const br = new Batch();
      br.add(boxAt(8, 7, 6, BREWERY[0], 3.5, BREWERY[2]), M.brick);
      br.add(boxAt(8.4, 0.4, 6.4, BREWERY[0], 7.1, BREWERY[2]), M.roof);
      for (const wx of [68, 72]) br.add(boxAt(1.0, 1.8, 0.12, wx, 3.5, -52.95), M.glassWarm);
      br.add(boxAt(1.2, 2.4, 0.12, 70, 1.2, -52.95), M.woodDark); // brewery door
      for (const [bx, bz] of [[66, -53], [67, -53], [66.5, -52]] as const) {
        const barrel = new THREE.CylinderGeometry(0.35, 0.35, 0.8, 12);
        barrel.translate(bx, 0.45, bz);
        br.add(barrel, M.woodDark);
      }
      br.build(R);
      // Snow's map table + the map (paper plane) + 12 red dots that appear one by one
      const mt = new Batch();
      mt.add(boxAt(1.6, 0.1, 1.1, MAPTABLE[0], 0.85, MAPTABLE[2]), M.wood);
      for (const [lx, lz] of [[-0.7, -0.45], [0.7, -0.45], [-0.7, 0.45], [0.7, 0.45]] as const) {
        mt.add(boxAt(0.1, 0.82, 0.1, MAPTABLE[0] + lx, 0.42, MAPTABLE[2] + lz), M.woodDark);
      }
      mt.build(R);
      const map = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.9),
        new THREE.MeshLambertMaterial({ color: "#f4f1ea", side: THREE.DoubleSide }));
      map.position.set(MAPTABLE[0], 0.92, MAPTABLE[2]); map.rotation.x = -Math.PI / 2;
      R.add(map);
      const dotMat = twoTone(new THREE.MeshLambertMaterial({ color: "#c0353a" }), 0.15);
      // 20 spots across the 1.3x0.9 map (FIX ROUND: was 12 spots of r=0.08 — at
      // f3600 only 1 dot showed; now 20 spots of r=0.12, one every 8 f, so 8 dots
      // are on the map at f3600 and the map is full by f3692)
      const dotSpots: [number, number][] = [
        [-0.4, -0.2], [-0.2, -0.25], [0, -0.15], [0.2, -0.2], [0.35, -0.05], [-0.1, 0.05],
        [0.1, 0.1], [-0.35, 0.15], [0.25, 0.25], [-0.05, -0.3], [0.45, 0.2], [-0.5, 0.05],
        [-0.5, -0.3], [0.5, -0.3], [-0.55, 0.25], [0.55, 0.3], [0, -0.32], [0.3, 0.05],
        [-0.25, 0.28], [0.45, -0.12],
      ];
      for (const [dx, dz] of dotSpots) {
        const dot = new THREE.Mesh(new THREE.CircleGeometry(0.09, 10), dotMat);
        dot.position.set(MAPTABLE[0] + dx, 0.93, MAPTABLE[2] + dz);
        dot.rotation.x = -Math.PI / 2;
        dot.visible = false;
        this.mapDotMeshes.push(dot);
        R.add(dot);
      }
      // the Broad Street pump: post + cap + spout + trough + the REMOVABLE handle
      const pp = new Batch();
      pp.add(boxAt(0.5, 1.5, 0.5, PUMP_POS[0], 0.75, PUMP_POS[2]), M.ironDark); // post
      pp.add(boxAt(0.6, 0.15, 0.6, PUMP_POS[0], 1.55, PUMP_POS[2]), M.ironDark); // cap
      pp.add(boxAt(1.2, 0.18, 0.18, PUMP_POS[0] + 0.6, 1.35, PUMP_POS[2]), M.ironDark); // spout
      pp.add(boxAt(1.0, 0.3, 0.6, PUMP_POS[0] + 0.4, 0.15, PUMP_POS[2]), M.stoneDark); // trough
      pp.build(R);
      this.pumpHandle = new THREE.Group();
      const handleBar = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.1, 8),
        twoTone(new THREE.MeshLambertMaterial({ color: "#8a6a4a" }), 0.15));
      handleBar.rotation.z = 0.45;
      this.pumpHandle.add(handleBar);
      const handleGrip = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8),
        twoTone(new THREE.MeshLambertMaterial({ color: "#5a3a28" }), 0.15));
      handleGrip.position.set(0.5, 0.28, 0);
      this.pumpHandle.add(handleGrip);
      this.pumpHandle.position.set(PUMP_POS[0] - 0.1, 1.45, PUMP_POS[2]);
      R.add(this.pumpHandle);
      // street lamps in Soho (near side, clear of the S4b/S4d look rays)
      const sl = new Batch();
      for (const lx of [50, 66]) {
        const pole = new THREE.CylinderGeometry(0.06, 0.09, 3.0, 10);
        pole.translate(lx, 1.5, -44);
        sl.add(pole, M.ironDark);
        const lamp = new THREE.SphereGeometry(0.2, 12, 8);
        lamp.translate(lx, 3.1, -44);
        sl.add(lamp, M.glassWarm);
      }
      sl.build(R);
    }

    // ---- the sewer construction site: trench, brick stacks, tunnel cutaway, Crossness ----
    {
      const sb = new Batch();
      sb.add(boxAt(6, 0.5, 3, -62, -0.2, -58), M.dirt); // the open trench (dark, low)
      // brick stacks (growing with the work) — warm brick, NOT the shared M.brick:
      // in golden light M.brick's shaded faces go purple and the stacks read as
      // purple boxes (FIX ROUND). The right-near stack was at (-54,-52), ~35 deg
      // off-axis in S7b = cut off at the right frame edge; moved in to (-55.5,-53).
      // FIX ROUND 2: the left stack (-68,-58) still read purple (its visible face is
      // the SHADED side) — removed, two stacks are enough.
      for (const [sx, sz, w, h] of [[-56, -58, 1.6, 1.2], [-55.5, -53, 1.2, 0.8]] as const) {
        sb.add(boxAt(w, h, 1.0, sx, h / 2 + 0.05, sz), M.brickWarm);
      }
      // Crossness pumping station: brick block + tall chimneys + arched windows
      sb.add(boxAt(8, 9, 6, CROSSNESS[0], 4.5, CROSSNESS[2]), M.brick);
      sb.add(boxAt(8.4, 0.5, 6.4, CROSSNESS[0], 9.2, CROSSNESS[2]), M.roof);
      for (const wx of [-80, -76]) sb.add(boxAt(1.0, 2.4, 0.12, wx, 5, -58.95), M.glassWarm);
      sb.build(R);
      const ch = new Batch();
      for (const [cx, cz, hh2] of [[-82, -64, 16], [-74, -64, 14]] as const) {
        const chim = new THREE.CylinderGeometry(0.9, 1.3, hh2, 14, 1, true);
        chim.translate(cx, hh2 / 2, cz);
        ch.add(chim, M.brick);
        ch.add(new THREE.CylinderGeometry(1.1, 1.05, 1.2, 14).translate(cx, hh2 + 0.4, cz), M.brickDark);
      }
      ch.build(R);
      // the brick tunnel cutaway: a slice of excavated earth (always visible — it IS the
      // dig site in S7a) with a brick arch ring + dark opening growing on its front face
      // in S7b (QA round 2: the dirt-mound sphere read as a giant balloon hiding the arch
      // and the men; the flat flow boxes read as planks).
      const eb = new Batch();
      eb.add(boxAt(7, 4.5, 2.4, TUNNEL[0], 2.25, TUNNEL[2] - 1), M.dirt); // earth slice, front face z=-54.8
      eb.build(R);
      this.tunnelGroup = new THREE.Group();
      const tMat = twoTone(new THREE.MeshLambertMaterial({ color: "#9a4a3a" }), 0.15);
      const tDark = twoTone(new THREE.MeshLambertMaterial({ color: "#2a2018" }), 0.15);
      const arch = new THREE.Mesh(new THREE.TorusGeometry(2.0, 0.6, 10, 16, Math.PI), tMat);
      arch.position.set(0, 2.6, 0.5);
      const inner = new THREE.Mesh(new THREE.CircleGeometry(2.2, 20), tDark);
      inner.position.set(0, 1.8, 0.4);
      this.tunnelGroup.add(arch, inner);
      const flowMat = twoTone(new THREE.MeshLambertMaterial({ color: "#3d2f1a" }), 0.15); // dark wet flow strip at the tunnel mouth (QA round 3: the pale thick boxes read as a wooden plank)
      for (let i = 0; i < 3; i++) {
        const fl = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.1, 1.2), flowMat);
        fl.position.set(-1 + i, 0.12, 0.6);
        this.tunnelFlow.push(fl);
        this.tunnelGroup.add(fl);
      }
      this.tunnelGroup.position.set(TUNNEL[0], 0, TUNNEL[2]);
      R.add(this.tunnelGroup);
      // Crossness steam (4 soft puffs, rising in S7c)
      const steamMat = new THREE.MeshLambertMaterial({ color: "#e8e8e8", transparent: true, opacity: 0.8 });
      for (let i = 0; i < 4; i++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(0.5, 10, 8), steamMat);
        puff.position.set(-82, 17 + i * 0.6, -64);
        puff.scale.setScalar(0.5 + i * 0.2);
        puff.visible = false;
        this.steam.push(puff);
        R.add(puff);
      }
    }

    // ---- modern London: glass towers with a window grid + the tunnel pit under the street ----
    // QA round 1: flat glass boxes read as abstract green/blue slabs. Now a painted
    // window grid (tiled every 3 m) so they read as towers at once.
    {
      const modernTex = ctex("lgModernWin", 128, 256, (g) => {
        g.fillStyle = "#8fc0d8"; g.fillRect(0, 0, 128, 256);
        for (let y = 0; y < 8; y++) for (let x = 0; x < 4; x++) {
          g.fillStyle = (x + y) % 3 === 0 ? "#ffd98a" : "#2a4a6a";
          g.fillRect(8 + x * 30, 8 + y * 30, 20, 18);
        }
        g.fillStyle = "rgba(255,255,255,0.25)"; g.fillRect(0, 0, 128, 10);
      });
      const mb = new Batch();
      const winMat = lam("lgModernWin", () => ({ map: modernTex }));
      // ANACHRONISM FIX: the glass towers must NEVER appear in an 1858 shot
      // (they were visible behind Parliament in f1500) — own batch + own group,
      // toggled visible only in the callback (shot 8) in update().
      const tb = new Batch();
      tb.add(boxGeo(V(-18, 0, -112), V(-10, 30, -104), 3), winMat); // glass tower 1
      tb.add(boxGeo(V(-3, 0, -116), V(7, 24, -106), 3), winMat); // glass tower 2
      tb.add(boxGeo(V(12.5, 0, -109.5), V(19.5, 20, -102.5), 3), winMat); // glass tower 3
      tb.add(boxAt(8.4, 0.6, 8.4, -14, 30.3, -108), M.modernStone);
      tb.add(boxAt(10.4, 0.6, 10.4, 2, 24.3, -112), M.modernStone);
      tb.add(boxAt(7.4, 0.6, 7.4, 16, 20.3, -106), M.modernStone);
      this.towerGroup = new THREE.Group();
      tb.build(this.towerGroup);
      R.add(this.towerGroup);
      // the dug pit: a low earth rim around a DARK floor, the brick arch + flow inside
      // FIX ROUND: the old pit read as a "red handle on a brown tray" — flat dirt floor
      // the same colour as the rim, a small arch (r=1.4) with no dark opening behind it.
      // Now: dark pit floor, a BIGGER arch (r=1.8, tube 0.5) + a dark half-disc opening
      // behind it so it reads as a brick sewer outlet, and bigger flow boxes.
      mb.add(boxAt(6.4, 0.5, 0.5, TUNNELPIT[0], 0.25, TUNNELPIT[2] - 2), M.dirt);
      mb.add(boxAt(6.4, 0.5, 0.5, TUNNELPIT[0], 0.25, TUNNELPIT[2] + 2), M.dirt);
      mb.add(boxAt(0.5, 0.5, 4, TUNNELPIT[0] - 3.2, 0.25, TUNNELPIT[2]), M.dirt);
      mb.add(boxAt(0.5, 0.5, 4, TUNNELPIT[0] + 3.2, 0.25, TUNNELPIT[2]), M.dirt);
      mb.add(boxAt(5.9, 0.08, 3.5, TUNNELPIT[0], 0.06, TUNNELPIT[2]), M.pitDark); // dark pit floor (was M.dirt — same as the rim, so the hole did not read)
      mb.build(R);
      // the old brick arch inside the pit + the dark tunnel mouth behind it + brown flow still running through it
      const pitArch = new THREE.Mesh(new THREE.TorusGeometry(1.8, 0.5, 10, 16, Math.PI),
        twoTone(new THREE.MeshLambertMaterial({ color: "#9a4a3a" }), 0.15));
      pitArch.position.set(TUNNELPIT[0], 0.6, TUNNELPIT[2]);
      R.add(pitArch);
      const pitMouth = new THREE.Mesh(new THREE.CircleGeometry(1.75, 20, 0, Math.PI),
        twoTone(new THREE.MeshLambertMaterial({ color: "#241a12" }), 0.15));
      pitMouth.position.set(TUNNELPIT[0], 0.62, TUNNELPIT[2] - 0.08);
      R.add(pitMouth);
      const flowMat = twoTone(new THREE.MeshLambertMaterial({ color: "#5a4a28" }), 0.15);
      for (let i = 0; i < 2; i++) {
        const fl = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.25, 0.6), flowMat);
        fl.position.set(TUNNELPIT[0] - 0.8 + i * 1.6, 0.3, TUNNELPIT[2]);
        this.pitFlow.push(fl);
        R.add(fl);
      }
    }

    // ---- green stink waves over the Thames (translucent, rising) ----
    // FIX ROUND: bigger + thicker + denser — the old 6x3.4 planes at opacity 0.75
    // read as a thin green haze, not stink. Now 8x4.6, closer to the quay edge
    // (z 11/15.5, right behind the hook MP at z=5), denser texture blobs.
    {
      const waveTex = ctex("lgStink", 256, 256, (g) => {
        g.clearRect(0, 0, 256, 256);
        for (const [cx, cy, r, a] of [[70, 180, 68, 0.95], [130, 140, 78, 0.92], [190, 190, 62, 0.95], [100, 90, 56, 0.9], [170, 60, 52, 0.88], [40, 100, 48, 0.85]] as const) {
          const gr = g.createRadialGradient(cx, cy, 0, cx, cy, r);
          gr.addColorStop(0, `rgba(124,194,78,${a})`); gr.addColorStop(1, "rgba(124,194,78,0)");
          g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
        }
      });
      const waveMat = new THREE.MeshBasicMaterial({ map: waveTex, transparent: true, opacity: 0.88, depthWrite: false, side: THREE.DoubleSide });
      for (let i = 0; i < 5; i++) {
        const w = new THREE.Mesh(new THREE.PlaneGeometry(8.0, 4.6), waveMat);
        w.position.set(-11 + i * 5.5, 2.0, 11 + (i % 2) * 4.5);
        this.stinkWaves.push(w);
        R.add(w);
      }
      // low green fog lying over the river in the action shot
      const fogMat = new THREE.MeshBasicMaterial({ map: waveTex, transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide });
      for (let i = 0; i < 2; i++) {
        const fg = new THREE.Mesh(new THREE.PlaneGeometry(14, 6), fogMat);
        fg.rotation.x = -Math.PI / 2;
        fg.position.set(-4 + i * 10, 1.1, 18);
        this.stinkFog.push(fg);
        R.add(fg);
      }
    }

    // ---- foam streaks drifting east on the brown river (bigger + brighter — QA round 1:
    // the first streaks were invisible against the brown water) ----
    {
      const foamMat = new THREE.MeshLambertMaterial({ color: "#e8dcc0", transparent: true, opacity: 0.85 });
      for (let i = 0; i < 6; i++) {
        const st = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 0.9), foamMat);
        st.rotation.x = -Math.PI / 2;
        st.position.set(-60 + i * 17, 0.1, 12 + (i % 4) * 5);
        this.foam.push(st);
        R.add(st);
      }
    }

    // ---- Faraday's white cards (drop at DROPPEDf, sink at VANISHEDf) ----
    {
      const cardMat = twoTone(new THREE.MeshLambertMaterial({ color: "#ffffff", side: THREE.DoubleSide }), 0.15);
      for (let i = 0; i < 3; i++) {
        const card = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.14), cardMat);
        card.position.set(10 + (i - 1) * 0.15, 1.3, 20.4);
        card.rotation.set(-0.4, 0.2 * i, 0.1 * i);
        card.visible = false;
        this.cards.push(card);
        R.add(card);
      }
    }

    // ---- the lime plume spreading on the river (LIME200f) ----
    {
      this.limePlume = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10),
        new THREE.MeshLambertMaterial({ color: "#f0ead8", transparent: true, opacity: 0.75 }));
      this.limePlume.position.set(0, 0.25, 16);
      this.limePlume.scale.set(0.05, 0.02, 0.05);
      this.limePlume.visible = false;
      R.add(this.limePlume);
    }

    // ---- grass: REAL GRASS — thin blades standing from the ground, never cones/pyramids ----
    {
      const pos: number[] = [], col: number[] = [];
      let seed = 7;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const inBuilding = (x: number, z: number) =>
        (x > -22 && x < 8 && z > -12 && z < -4) || // the palace
        (x > -6 && x < 6 && z > -36 && z < -26) || // the chamber floor
        (x > 45 && x < 78 && z > -58 && z < -42) || // Soho cobbles
        (x > -72 && x < -50 && z > -66 && z < -44) || // construction dirt
        (x > -70 && x < 70 && z > 10 && z < 34) || // the river
        (x > -45 && x < 45 && z > -95 && z < -80) || // the modern river
        (x > -70 && x < 70 && z > 4 && z < 10); // the quay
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
        const x = -85 + rnd() * 170, z = -120 + rnd() * 165;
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

    // ---- trees: MANY, round sphere canopies — zone corners + far tree line ----
    // Camera safety (Video 17 lesson): every trunk is >= 5 m from every camera path.
    {
      const trunks: THREE.BufferGeometry[] = [], leaves: THREE.BufferGeometry[] = [];
      TREES.forEach(([x, z, h], i) => addTree(trunks, leaves, x, z, h, i * 2.3 + 4));
      for (let i = 0; i < 10; i++) { // far tree line
        const a = (i / 10) * Math.PI * 2;
        addTree(trunks, leaves, Math.cos(a) * 130, -20 + Math.sin(a) * 130, 11 + (i % 3) * 2, i * 3.3 + 5);
      }
      const trunkMat = twoTone(new THREE.MeshLambertMaterial({ color: "#8f5d3b" }), 0.15);
      const leafMat = twoTone(new THREE.MeshLambertMaterial({ color: "#2f6b28" }), 0.15);
      const tm = new THREE.Mesh(mergeGeometries(trunks)!, trunkMat);
      const lm = new THREE.Mesh(mergeGeometries(leaves)!, leafMat);
      tm.castShadow = lm.castShadow = true; tm.receiveShadow = lm.receiveShadow = true;
      R.add(tm, lm);
    }

    // ---- rocks: grey flattened boulders along the quay + the site, raised 0.06 ----
    {
      const parts: THREE.BufferGeometry[] = [];
      let seed = 41;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let i = 0; i < 10; i++) {
        const x = -60 + rnd() * 40, z = -24 + rnd() * 6;
        const s = new THREE.SphereGeometry(0.35 + rnd() * 0.4, 10, 8);
        s.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.06, z), new THREE.Quaternion(), new THREE.Vector3(1, 0.55, 1)));
        parts.push(s);
      }
      for (let i = 0; i < 6; i++) {
        const x = -72 + rnd() * 20, z = -68 + rnd() * 4;
        const s = new THREE.SphereGeometry(0.3 + rnd() * 0.3, 10, 8);
        s.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.06, z), new THREE.Quaternion(), new THREE.Vector3(1, 0.55, 1)));
        parts.push(s);
      }
      const rockMat = twoTone(new THREE.MeshLambertMaterial({ color: "#9a9a96" }), 0.15);
      const rocks = new THREE.Mesh(mergeGeometries(parts)!, rockMat);
      rocks.castShadow = rocks.receiveShadow = true;
      R.add(rocks);
    }

    // ---- flowers along the quay lawn + the modern embankment (heads ON STEMS) ----
    {
      const parts: [THREE.BufferGeometry[], string][] = [[[], "#c8352c"], [[], "#e8c33a"], [[], "#7b5ac9"]];
      const stems: THREE.BufferGeometry[] = [];
      let seed = 91;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let i = 0; i < 30; i++) {
        const inMars = rnd() < 0.6;
        const x = inMars ? -40 + rnd() * 50 : -20 + rnd() * 40;
        const z = inMars ? -24 + rnd() * 6 : -76 + rnd() * 4;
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
      for (let i = 0; i < 3; i++) {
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
    // ---- green stink waves over the Thames (shots 1, 2, 3, 5, 6 — gone by the callback) ----
    const stinkOn = [1, 2, 3, 5, 6].includes(id);
    const pulse = stinkPulse(f);
    this.stinkWaves.forEach((w, i) => {
      w.visible = stinkOn;
      if (!stinkOn) return;
      (w.material as THREE.MeshBasicMaterial).opacity = 0.88 + 0.12 * pulse;
      w.position.y = 2.0 + Math.sin(f * 0.02 + i * 1.7) * 0.25;
    });
    this.stinkFog.forEach((fg, i) => {
      fg.visible = id === 3 && f < CURTAINS;
      if (!fg.visible) return;
      (fg.material as THREE.MeshBasicMaterial).opacity = 0.22 + 0.14 * pulse;
      fg.position.z = 18 + Math.sin(f * 0.008 + i * 2) * 1.5;
    });
    // ---- foam streaks drift east on the brown river (not in the modern callback) ----
    this.foam.forEach((st, i) => {
      st.visible = id !== 8;
      if (!st.visible) return;
      st.position.x = -60 + ((f * 0.05 + i * 17) % 120);
    });
    // ---- boats bob gently on the river ----
    this.boats.forEach((boat, i) => {
      boat.visible = id !== 4 && id !== 8; // boats belong to the Thames shots
      if (!boat.visible) return;
      boat.position.y = 0.05 + Math.sin(f * 0.05 + i * 2) * 0.05;
      boat.rotation.z = Math.sin(f * 0.04 + i) * 0.02;
    });
    // ---- Faraday's white cards: in hand (S2b) -> falling at DROPPEDf -> sunk at VANISHEDf ----
    const cd = cardDropU(f), cs = cardSinkU(f);
    this.cards.forEach((card, i) => {
      card.visible = id === 2 && f >= FARADAY && f < 1222;
      if (!card.visible) return;
      card.position.y = 1.3 - cd * (1.1 + i * 0.05) - cs * 0.5;
      card.position.z = 20.4 + cd * 0.3;
      (card.material as THREE.MeshLambertMaterial).opacity = 1;
      card.rotation.x = -0.4 - cd * 0.6;
    });
    // ---- the lime-soaked curtains dip into the barrel at CURTAINSf ----
    const cu = curtainU(f);
    this.curtainL.position.y = 2.4 - cu * 0.9;
    this.curtainR.position.y = 2.4 - cu * 0.9;
    this.curtainL.rotation.x = cu * 0.25;
    this.curtainR.rotation.x = cu * 0.25;
    // ---- the 200 tons of lime spread a white cloud over the river at LIME200f ----
    const lu = limeU(f);
    this.limePlume.visible = id === 3 && f >= LIME200;
    if (this.limePlume.visible) {
      this.limePlume.scale.set(0.05 + lu * 5, 0.02 + lu * 0.35, 0.05 + lu * 3);
      (this.limePlume.material as THREE.MeshLambertMaterial).opacity = 0.75 * (1 - lu * 0.4);
    }
    // ---- Snow's red dots appear on the map one by one (S4 only) ----
    const dots = mapDots(f);
    this.mapDotMeshes.forEach((dot, i) => { dot.visible = id === 4 && i < dots; });
    // ---- the pump handle comes OFF at HANDLEf: rotates off, then drops to the ground ----
    const hu = handleU(f);
    this.pumpHandle.rotation.z = -hu * 1.4;
    this.pumpHandle.position.y = 1.45 - hu * 1.35;
    this.pumpHandle.position.x = PUMP_POS[0] - 0.1 + hu * 0.5;
    // ---- the brick tunnel arch grows brick by brick from TUNNELSf (S7b) ----
    // Hidden in S7a (it would read as a squashed glitch at scale 0.05 while the
    // S7a camera looks straight at its spot) — it grows in during the S7b glide.
    const bu = brickU(f);
    this.tunnelGroup.visible = id === 7 && f >= TUNNELS - 30;
    this.tunnelGroup.scale.y = Math.max(0.05, bu);
    // ---- brown flow runs east through the tunnel (and the pit in the callback) ----
    this.tunnelFlow.forEach((fl, i) => {
      fl.visible = id === 7;
      if (!fl.visible) return;
      fl.position.x = -1.6 + ((f * 0.02 + i * 1.3) % 3.2);
    });
    this.pitFlow.forEach((fl, i) => {
      fl.visible = id === 8;
      if (!fl.visible) return;
      fl.position.x = TUNNELPIT[0] - 0.9 + ((f * 0.015 + i * 1.4) % 2.6);
    });
    // ---- modern glass towers: callback only (shot 8) — never in 1858 ----
    this.towerGroup.visible = id === 8;
    // ---- Crossness steam rises in S7c ----
    const steaming = id === 7 && f >= BRICKS;
    this.steam.forEach((puff, i) => {
      puff.visible = steaming;
      if (!steaming) return;
      const u = ((f - BRICKS) * 0.01 + i * 0.25) % 1;
      puff.position.set(-82, 17 + u * 2, -64);
      puff.scale.setScalar(0.5 + u * 0.9);
    });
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
    void tau; void smooth; void clamp01; void D0; void PARL; void BIGBEN; void RIVER; void CHAMBER;
    void SOHO; void MAPTABLE; void BREWERY; void SEWER; void CROSSNESS; void MODERN;
    void FARADAY; void DROPPED; void VANISHED; void SNOW; void HANDLE; void TUNNELS; void BRICKS;
    return focus;
  }
}
