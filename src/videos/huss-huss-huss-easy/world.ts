// Huss Huss Huss — EASY-RENDER version (HussHussHussEasy, 720x1280, 30 fps, 2041 frames).
// A small town at night: a basketball court (blue asphalt + white lines, hoop at
// the north end), a party street with neon signs + string lights + lamps, houses
// lining the street, a schoolhouse with a chalkboard, a park corner with a bench,
// MANY round-canopy trees, rocks, bushes, clouds, the moon. No DOF, no bloom,
// MSAA 4, shadow map 2048. The kid dribbles / shoots / does push-ups / films
// himself on the court; the ball is a 3D prop animated per frame (ballAt in
// story.ts); the phone + mailbag are 3D props toggled per shot.
// Anti-flicker: ground quads / rocks / bushes sit 0.03-0.1 m above the ground
// plane, never coplanar; the net sway + phone + mailbag fade in/out (no pop-in).
// Camera safety (Video 17 lesson): every tree trunk stands >= 5 m from every
// camera path — enforced at build time by camClear() (every camera, every 3 f)
// and verified by ~/workspace/cartoon-shorts-10/huss-huss-huss/check-clearance.py.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Batch, V, lam, house, setSight, quad, boxGeo } from "./build";
import { ctex } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, SHOTS, camAt, V3, smooth, clamp01, ShotDef,
  ballAt, postmanAt, HOOP, SCHOOL, PARK,
  POSTMAN, TEACHER, SHOOT } from "./story";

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
/** night town ground: dark blue-grey asphalt with speckles + faint patches
 *  (railroad rule: texture per object, never flat colour) */
const nightTex = () => ctex("nightHD", 512, 512, (g, r) => {
  g.fillStyle = "#2e3444"; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 120; k++) {
    const x = r() * 512, y = r() * 512, rx = 12 + r() * 50, ry = 8 + r() * 30;
    g.fillStyle = ["#262c3c", "#384052", "#3a4256", "#222838"][Math.floor(r() * 4)];
    g.globalAlpha = 0.3 + r() * 0.3;
    g.beginPath(); g.ellipse(x, y, rx, ry, r() * 3, 0, Math.PI * 2); g.fill();
  }
  g.globalAlpha = 1;
  for (let k = 0; k < 500; k++) {
    g.fillStyle = r() < 0.5 ? "rgba(180,190,220,0.25)" : "rgba(20,24,36,0.4)";
    g.fillRect(r() * 512, r() * 512, 1.5, 1.5);
  }
});
/** the basketball court: blue asphalt + white lines + orange keys + centre circle */
const courtTex = () => ctex("courtHD", 512, 512, (g) => {
  g.fillStyle = "#2a5fb8"; g.fillRect(0, 0, 512, 512);
  g.fillStyle = "#24519e";
  for (let i = 0; i < 8; i++) g.fillRect(0, i * 64, 512, 32); // subtle plank bands
  // orange keys at both ends (north = top of the texture, v=1)
  g.fillStyle = "#e8703a";
  g.fillRect(196, 0, 120, 130); g.fillRect(196, 382, 120, 130);
  // white lines
  g.strokeStyle = "#f4f7fc"; g.lineWidth = 8;
  g.strokeRect(14, 14, 484, 484); // border
  g.beginPath(); g.moveTo(14, 256); g.lineTo(498, 256); g.stroke(); // halfway line
  g.beginPath(); g.arc(256, 256, 58, 0, Math.PI * 2); g.stroke(); // centre circle
  g.beginPath(); g.arc(256, 14, 90, 0, Math.PI); g.stroke(); // north 3-pt arc
  g.beginPath(); g.arc(256, 498, 90, Math.PI, 0); g.stroke(); // south 3-pt arc
  g.strokeRect(196, 14, 120, 116); // north key outline
  g.strokeRect(196, 382, 120, 116); // south key outline
});
/** the party street: dark asphalt + dashed centre line */
const streetTex = () => ctex("streetHD", 512, 256, (g, r) => {
  g.fillStyle = "#232833"; g.fillRect(0, 0, 512, 256);
  for (let k = 0; k < 60; k++) {
    g.fillStyle = ["#1c212b", "#2c3342", "#262b38"][Math.floor(r() * 3)];
    g.globalAlpha = 0.3 + r() * 0.3;
    g.beginPath(); g.ellipse(r() * 512, r() * 256, 14 + r() * 40, 8 + r() * 20, r() * 3, 0, Math.PI * 2); g.fill();
  }
  g.globalAlpha = 1;
  g.fillStyle = "#d9c25a";
  for (let x = 8; x < 512; x += 64) g.fillRect(x, 122, 36, 10); // dashed centre line
});

/** horizontal quad facing up at height y covering x0..x1, z0..z1 */
function quadUp(x0: number, x1: number, z0: number, z1: number, u: number, v: number, y = 0) {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([x0, y, z1, x1, y, z1, x1, y, z0, x0, y, z1, x1, y, z0, x0, y, z0], 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, u, 0, u, v, 0, 0, u, v, 0, v], 2));
  return g;
}

type Mats = Record<string, THREE.Material>;

/** one cartoon tree: tapered trunk + 4 ROUND sphere canopy lobes (never cones)
 *  — Kualitas Referensi, Video Es Puter. No snow caps (this is a night town). */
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

/** all camera (pos, look) samples, every 3 f across all 7 shots — computed once
 *  and shared by camClear. */
const CAM_SAMPLES: { pos: V3; look: V3 }[] = (() => {
  const out: { pos: V3; look: V3 }[] = [];
  for (let id = 1; id <= SHOTS.length; id++) {
    const s = SHOTS[id - 1];
    for (let f = s.a; f < s.b; f += 3) {
      const c = camAt(id, f);
      out.push({ pos: c.pos, look: c.look });
    }
  }
  return out;
})();
/** 3D distance between two segments (Ericson, Real-Time Collision Detection) */
const segSegDist3 = (p1: V3, q1: V3, p2: V3, q2: V3) => {
  const d1 = [q1[0] - p1[0], q1[1] - p1[1], q1[2] - p1[2]];
  const d2 = [q2[0] - p2[0], q2[1] - p2[1], q2[2] - p2[2]];
  const r = [p1[0] - p2[0], p1[1] - p2[1], p1[2] - p2[2]];
  const dot = (a: number[], b: number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const a = dot(d1, d1), e = dot(d2, d2), f = dot(d2, r);
  let s: number, t: number;
  if (a <= 1e-12 && e <= 1e-12) return Math.hypot(r[0], r[1], r[2]);
  if (a <= 1e-12) { s = 0; t = clamp01(f / e); }
  else {
    const c = dot(d1, r);
    if (e <= 1e-12) { t = 0; s = clamp01(-c / a); }
    else {
      const b = dot(d1, d2), denom = a * e - b * b;
      s = denom > 1e-12 ? clamp01((b * f - c * e) / denom) : 0;
      t = (b * s + f) / e;
      if (t < 0) { t = 0; s = clamp01(-c / a); }
      else if (t > 1) { t = 1; s = clamp01((b - c) / a); }
    }
  }
  const c1 = [p1[0] + d1[0] * s, p1[1] + d1[1] * s, p1[2] + d1[2] * s];
  const c2 = [p2[0] + d2[0] * t, p2[1] + d2[1] * t, p2[2] + d2[2] * t];
  return Math.hypot(c1[0] - c2[0], c1[1] - c2[1], c1[2] - c2[2]);
};
/** camera clearance (Video 17 lesson): a trunk at (x,z) must be >= 6 m from every
 *  camera position and >= 3 m (3D) from every look-ray (extended 5 m past the
 *  look target). Mirrors check-clearance.py. */
const camClear = (x: number, z: number, h: number) => {
  for (const c of CAM_SAMPLES) {
    if (Math.hypot(c.pos[0] - x, c.pos[2] - z) < 6) return false;
    const d = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
    const L = Math.hypot(d[0], d[1], d[2]) || 1;
    const end: V3 = [c.look[0] + (d[0] / L) * 5, c.look[1] + (d[1] / L) * 5, c.look[2] + (d[2] / L) * 5];
    if (segSegDist3(c.pos, end, [x, 0, z], [x, h, z]) < 3) return false;
  }
  return true;
};

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight; private fill: THREE.DirectionalLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#232f4d", 25, 600);
  private sunDisc: THREE.Sprite; private sunHalo: THREE.Sprite;
  private moon: THREE.Sprite; private moonHalo: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private clouds: THREE.Mesh[] = [];
  private ball: THREE.Group; private hoopNet: THREE.Mesh; private phone: THREE.Group; private mailbag: THREE.Group;
  private dummy = new THREE.Object3D();
  private frustum = new THREE.Frustum();
  private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph = new THREE.Sphere();

  constructor() {
    const R = this.root, M: Mats = {};
    // ---- sight rays for house/prop culling (build.ts inTheWay) ----
    // Huss passes NO sight rays (setSight([])): the houses are hand-placed and
    // the S2a/S4a cameras look AT / THROUGH the hero houses, so inTheWay would
    // cull them — the same failure as Simo render 1 (the cabin vanished).
    // Trees use camClear (separate, below), not this.
    setSight([]);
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
    // the moon: a pale disc + halo, visible on night shots (S1-S6)
    this.moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: discTex(), color: new THREE.Color(0.9, 0.95, 1.1), fog: false, depthWrite: false }));
    this.moonHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: new THREE.Color(0.55, 0.62, 0.9), fog: false, depthWrite: false, depthTest: true,
      transparent: true, blending: THREE.AdditiveBlending }));
    this.moon.renderOrder = -0.5; this.moonHalo.renderOrder = 5;
    for (const m of [this.moon, this.moonHalo]) { m.frustumCulled = false; m.layers.set(NOINK); R.add(m); }
    this.hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 1.3);
    this.sun = new THREE.DirectionalLight("#c8d4ff", 1.2);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048); // EASY: 2048 shadow map (was 1024; 4096 risks the 180 s/chunk timeout on swiftshader — see report)
    this.fill = new THREE.DirectionalLight("#9fb8ff", 0.35);
    R.add(this.hemi, this.sun, this.sun.target, this.fill, this.fill.target);
    // ---- 10 big puff clouds, always visible (billboarded toward the camera) ----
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
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + 0.35, d = 500 + (i % 3) * 120;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: cloudTex, transparent: true, opacity: 0.95, depthWrite: false, fog: false }));
      const w = 100 + (i % 4) * 20;
      m.position.set(Math.cos(a) * d, 110 + (i % 3) * 30, Math.sin(a) * d); m.scale.set(w, w / 2, 1);
      m.layers.set(NOINK);
      this.clouds.push(m); R.add(m);
    }

    // ---- static world: night ground, basketball court, party street ----
    const b = new Batch();
    M.ground = lam("shGround", () => ({ map: nightTex() }));
    M.court = lam("shCourt", () => ({ map: courtTex() }));
    M.street = lam("shStreet", () => ({ map: streetTex() }));
    b.add(quadUp(-140, 140, -140, 120, 40, 60), M.ground); // the town ground y=0
    b.add(quadUp(-8, 8, -12, 4, 1, 1, 0.04), M.court); // the basketball court, raised 0.04
    b.add(quadUp(-30, 30, 8, 28, 6, 2, 0.03), M.street); // the party street, raised 0.03
    b.build(R);

    // ---- the hoop: pole + backboard + rim + net (north end of the court) ----
    {
      const hb = new Batch();
      const poleM = lam("hoopPole", () => ({ color: "#3a4256" }));
      const boardM = lam("hoopBoard", () => ({ color: "#f4f1ea" }));
      const rimM = lam("hoopRim", () => ({ color: "#e8703a" }));
      // pole: vertical post behind the backboard (z=-11.8), 3.9 m tall
      hb.add(new THREE.CylinderGeometry(0.09, 0.11, 3.9, 10).translate(0, 1.95, 0), poleM,
        new THREE.Matrix4().makeTranslation(0, 0, -11.8));
      // backboard: 1.8 x 1.05 m white board, centre y 3.9, facing south (+z)
      hb.add(boxGeo(V(-0.9, 3.38, -11.23), V(0.9, 4.43, -11.17), 1), boardM);
      // orange square on the board above the rim
      const sqM = lam("hoopSq", () => ({ color: "#e8703a" }));
      hb.add(boxGeo(V(-0.3, 3.5, -11.16), V(0.3, 3.85, -11.14), 1), sqM);
      hb.build(R);
      // rim: orange torus, horizontal, centre (0, 3.05, -10.7)
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.02, 8, 24), rimM as THREE.Material);
      rim.rotation.x = Math.PI / 2; rim.position.set(HOOP[0], HOOP[1], HOOP[2]);
      rim.castShadow = true;
      R.add(rim);
      // net: white woven lattice cone under the rim (12 x 4 segments — a weave,
      //  not a plain cone; Benda 100% Kayak Asli, 4 Des 2026)
      const netMat = new THREE.MeshBasicMaterial({ color: "#f4f7fc", transparent: true, opacity: 0.75, side: THREE.DoubleSide, wireframe: true });
      const net = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.13, 0.42, 12, 4, true), netMat);
      net.position.set(HOOP[0], HOOP[1] - 0.21, HOOP[2]);
      net.layers.set(NOINK);
      this.hoopNet = net;
      R.add(net);
    }

    // ---- the basketball: orange sphere + black seam rings (100% a basketball:
    //  round, orange, black seams — checked against real photos; r 0.15 m so it
    //  FITS through the 0.46 m rim — the old r 0.28 was BIGGER than the rim, a
    //  physical impossibility) + orange-peel speckle texture (Benda 100% Kayak
    //  Asli, 4 Des 2026 — not flat colour) ----
    {
      const ball = new THREE.Group();
      const ballTex = ctex("ballPeel", 256, 128, (g, r) => {
        g.fillStyle = "#e8703a"; g.fillRect(0, 0, 256, 128);
        for (let k = 0; k < 900; k++) {
          g.fillStyle = r() < 0.5 ? "rgba(200,90,40,0.35)" : "rgba(255,160,90,0.3)";
          g.fillRect(r() * 256, r() * 128, 1.6, 1.6);
        }
      });
      const skin = new THREE.Mesh(new THREE.SphereGeometry(0.15, 20, 14),
        twoTone(new THREE.MeshLambertMaterial({ color: "#e8703a", map: ballTex }), 0.15));
      skin.castShadow = true;
      ball.add(skin);
      const seamM = new THREE.MeshBasicMaterial({ color: "#1a1a1a" });
      const eq = new THREE.Mesh(new THREE.TorusGeometry(0.152, 0.008, 6, 32), seamM);
      eq.rotation.x = Math.PI / 2; ball.add(eq);
      const v1 = new THREE.Mesh(new THREE.TorusGeometry(0.152, 0.008, 6, 32), seamM);
      ball.add(v1);
      const v2 = new THREE.Mesh(new THREE.TorusGeometry(0.152, 0.008, 6, 32), seamM);
      v2.rotation.y = Math.PI / 2; ball.add(v2);
      ball.traverse((o) => o.layers.set(NOINK));
      this.ball = ball;
      R.add(ball);
    }

    // ---- the town: houses lining the party street + north row behind the court ----
    {
      const hb = new Batch();
      // west row (fronts face east, toward the street): yaw +90 deg
      house(hb, -20, 10, Math.PI / 2, 7, 6, 3.4, 1);
      house(hb, -20, 20, Math.PI / 2, 6, 5, 3.0, 4);
      house(hb, -20, 28, Math.PI / 2, 6, 5, 3.2, 2);
      // east row (fronts face west): yaw -90 deg
      house(hb, 20, 12, -Math.PI / 2, 7, 6, 3.4, 3);
      house(hb, 20, 22, -Math.PI / 2, 6, 5, 3.0, 0);
      house(hb, 20, 28, -Math.PI / 2, 6, 5, 3.2, 5);
      // north row behind the court (fronts face south, toward the court)
      house(hb, -12, -18, 0, 7, 6, 3.4, 2);
      house(hb, 12, -18, 0, 7, 6, 3.2, 4);
      // the schoolhouse (front faces the street, +z)
      house(hb, SCHOOL[0], SCHOOL[2], 0, 8, 6, 3.6, 1);
      hb.build(R);
    }

    // ---- neon signs on the house fronts (emissive, fog:false — they glow at
    //  night). READABLE TEXT on a dark panel (Benda 100% Kayak Asli, 4 Des 2026)
    //  — not plain glowing bars. ----
    {
      const neon = (x: number, y: number, z: number, yaw: number, w: number, h: number, col: string, text: string) => {
        const tex = ctex(`neon_${text}`, 512, 128, (g) => {
          g.fillStyle = "#0a0a14"; g.fillRect(0, 0, 512, 128);
          g.font = "900 76px Arial, sans-serif";
          g.textAlign = "center"; g.textBaseline = "middle";
          g.shadowColor = col; g.shadowBlur = 26;
          g.fillStyle = col;
          g.fillText(text, 256, 68);
          g.shadowBlur = 0;
          g.fillStyle = "#ffffff"; g.globalAlpha = 0.55;
          g.fillText(text, 256, 68);
          g.globalAlpha = 1;
        });
        const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
          new THREE.MeshBasicMaterial({ map: tex, fog: false }));
        m.position.set(x, y, z); m.rotation.y = yaw;
        m.layers.set(NOINK);
        R.add(m);
      };
      neon(-16.6, 3.4, 14, Math.PI / 2, 3.2, 0.8, "#ff4da6", "PARTY"); // pink, west row
      neon(-16.6, 3.4, 24, Math.PI / 2, 2.6, 0.7, "#37e0ff", "DANCE"); // cyan, west row
      neon(16.6, 3.4, 18, -Math.PI / 2, 3.2, 0.8, "#ffd23c", "PIZZA"); // yellow, east row
      neon(16.6, 3.4, 26, -Math.PI / 2, 2.6, 0.7, "#ff4da6", "BAR"); // pink, east row
      neon(-20, 4.6, 17.2, 0, 3.6, 0.7, "#37e0ff", "SCHOOL"); // cyan above the schoolhouse door
      // string lights across the street (z=14, y=4.6): 9 glowing bulbs
      const bulbCols = ["#ffd23c", "#ff4da6", "#37e0ff", "#7dff5a"];
      for (let i = 0; i < 9; i++) {
        const x = -14 + i * 3.5;
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6),
          new THREE.MeshBasicMaterial({ color: bulbCols[i % 4], fog: false }));
        bulb.position.set(x, 4.6 - 0.25 * Math.sin((i / 8) * Math.PI), 14);
        bulb.layers.set(NOINK);
        R.add(bulb);
      }
      // the wire the bulbs hang from
      const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 28, 4),
        new THREE.MeshBasicMaterial({ color: "#1a1a1a" }));
      wire.rotation.z = Math.PI / 2; wire.position.set(0, 4.6, 14);
      R.add(wire);
    }

    // ---- the party table (S2a/S4a, at (-2, 0, 20.5) — foreground of S4a,
    //  clear of the postman route (x -12..-8), the KID_RING (z <= 2.5) and
    //  every dancer (nearest PARTY_WIDE (-4, 20) is 2.1 m away; the dense
    //  PHONE_CROWD cluster (z 13..19) is 1.5 m north of it)): wood top +
    //  labelled COLA bottles + glasses with orange juice inside
    //  (Benda 100% Kayak Asli, 4 Des 2026) ----
    {
      const table = new THREE.Group();
      const woodTex = ctex("woodTable", 256, 128, (g, r) => {
        g.fillStyle = "#7a5230"; g.fillRect(0, 0, 256, 128);
        for (let k = 0; k < 12; k++) {
          g.fillStyle = k % 2 ? "rgba(90,55,25,0.5)" : "rgba(140,95,55,0.4)";
          g.fillRect(0, k * 11, 256, 5);
        }
        for (let k = 0; k < 40; k++) { g.fillStyle = "rgba(60,35,15,0.3)"; g.fillRect(r() * 256, r() * 128, 20 + r() * 40, 1.5); }
      });
      const top = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.06, 0.8),
        twoTone(new THREE.MeshLambertMaterial({ map: woodTex }), 0.15));
      top.position.y = 0.76; top.castShadow = true;
      table.add(top);
      const legM = twoTone(new THREE.MeshLambertMaterial({ color: "#5a3a20" }), 0.15);
      for (const [lx, lz] of [[-0.6, -0.3], [0.6, -0.3], [-0.6, 0.3], [0.6, 0.3]] as const) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.76, 6), legM);
        leg.position.set(lx, 0.38, lz);
        table.add(leg);
      }
      // bottles with a readable COLA label
      const labelTex = ctex("colaLabel", 128, 64, (g) => {
        g.fillStyle = "#c22a2a"; g.fillRect(0, 0, 128, 64);
        g.fillStyle = "#f4f1ea"; g.fillRect(0, 8, 128, 6); g.fillRect(0, 50, 128, 6);
        g.font = "900 30px Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
        g.fillStyle = "#ffffff"; g.fillText("COLA", 64, 32);
      });
      const bottleM = twoTone(new THREE.MeshLambertMaterial({ color: "#1f5a2a" }), 0.15);
      const labelM = new THREE.MeshBasicMaterial({ map: labelTex });
      for (const [bx, bz, tilt] of [[-0.45, -0.1, 0], [-0.15, 0.12, 0.06], [0.2, -0.12, -0.05]] as const) {
        const b = new THREE.Group();
        const body = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.24, 10), bottleM);
        body.position.y = 0.12;
        const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.04, 0.08, 8), bottleM);
        neck.position.y = 0.28;
        const label = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.11, 10, 1, true), labelM);
        label.position.y = 0.12;
        b.add(body, neck, label);
        b.position.set(bx, 0.79, bz); b.rotation.z = tilt;
        table.add(b);
      }
      // glasses with orange juice inside
      const glassM = new THREE.MeshLambertMaterial({ color: "#cfe0ea", transparent: true, opacity: 0.45 });
      const juiceM = twoTone(new THREE.MeshLambertMaterial({ color: "#f08a2c" }), 0.15);
      for (const [gx, gz] of [[0.45, 0.1], [0.5, -0.15]] as const) {
        const gl = new THREE.Group();
        const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.12, 10, 1, true), glassM);
        cup.position.y = 0.06;
        const juice = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.036, 0.07, 10), juiceM);
        juice.position.y = 0.045;
        gl.add(cup, juice);
        gl.position.set(gx, 0.79, gz);
        table.add(gl);
      }
      table.position.set(-2, 0, 20.5);
      table.traverse((o) => o.layers.set(NOINK));
      R.add(table);
    }

    // ---- street lamps: pole + glowing bulb (they carry the night scene) ----
    {
      const lampM = twoTone(new THREE.MeshLambertMaterial({ color: "#2a2f3e" }), 0.15);
      for (const [x, z] of [[-12, 9.5], [12, 9.5], [-4, 14.5], [4, 14.5]] as const) {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 4.2, 8), lampM);
        pole.position.set(x, 2.1, z); pole.castShadow = true;
        R.add(pole);
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8),
          new THREE.MeshBasicMaterial({ color: "#ffe9a8", fog: false }));
        bulb.position.set(x, 4.3, z);
        bulb.layers.set(NOINK);
        R.add(bulb);
        const cap = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.22, 8), lampM);
        cap.position.set(x, 4.5, z);
        R.add(cap);
      }
    }

    // ---- the schoolhouse chalkboard (teacher's prop, S5b) ----
    {
      const board = new THREE.Group();
      const frameM = twoTone(new THREE.MeshLambertMaterial({ color: "#6a4a34" }), 0.15);
      const faceM = twoTone(new THREE.MeshLambertMaterial({ color: "#2a4a3a" }), 0.15);
      const face = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.1, 1.7), faceM);
      face.position.y = 1.25;
      const top = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 1.8), frameM);
      top.position.y = 1.84;
      const bot = top.clone(); bot.position.y = 0.66;
      const legL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.7, 0.08), frameM);
      legL.position.set(0, 0.35, -0.7);
      const legR = legL.clone(); legR.position.z = 0.7;
      board.add(face, top, bot, legL, legR);
      // EAST of the schoolhouse (x -15.5, clear of its east wall at x -16),
      // facing the street (+x) toward the teacher and the camera — it used to
      // sit INSIDE houses: (-21.5, 12.5) in the schoolhouse, then (-20.5, 18.6)
      // inside the west-row house (-20, 20).
      board.rotation.y = 0;
      board.position.set(-15.5, 0, 12.8);
      board.traverse((o) => o.layers.set(NOINK));
      R.add(board);
      // the park bench (grandma's corner, S5c)
      const bench = new THREE.Group();
      const woodM = twoTone(new THREE.MeshLambertMaterial({ color: "#7a5a3c" }), 0.15);
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.08, 1.8), woodM);
      seat.position.y = 0.45;
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.6, 1.8), woodM);
      back.position.set(-0.28, 0.8, 0);
      const bleg1 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.45, 0.08), woodM);
      bleg1.position.set(0, 0.22, -0.75);
      const bleg2 = bleg1.clone(); bleg2.position.z = 0.75;
      bench.add(seat, back, bleg1, bleg2);
      // MOVED 4 Des 2026 (Video 69 finisher): was (18.5, 4.5), almost exactly
      // on the S5c sight line (cam 13.5,11.5 -> grandma 16,6) — in grandma.jpg
      // (f1560) it read as a grey bar across her midsection. Now 3 m east,
      // still in the park corner, clear of the S5c frame. Verify from render.
      bench.position.set(21.5, 0, 4.5);
      bench.rotation.y = -Math.PI / 2;
      bench.traverse((o) => o.layers.set(NOINK));
      R.add(bench);
    }

    // ---- trees: MANY round-canopy trees ringing the town (no snow caps) ----
    {
      const trunks: THREE.BufferGeometry[] = [], leaves: THREE.BufferGeometry[] = [];
      let seed = 17;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const keepOut = (x: number, z: number) =>
        (x > -10 && x < 10 && z > -14 && z < 6) || // the court + the kid's line of fire
        (x > -32 && x < 32 && z > 6 && z < 30) || // the party street
        Math.hypot(x + 20, z - 14) < 8 || // the schoolhouse clearing
        Math.hypot(x - 16, z - 6) < 7 || // the park clearing
        Math.hypot(x, z + 4) < 6; // the court centre
      const tryTree = (x: number, z: number, h: number, i: number) => {
        if (keepOut(x, z)) return false;
        if (!camClear(x, z, h)) return false;
        addTree(trunks, leaves, x, z, h, i * 1.7 + 1);
        return true;
      };
      let placed = 0;
      for (let i = 0; i < 60 && placed < 22; i++) { // west forest
        const x = -70 + rnd() * 40, z = -20 + rnd() * 55;
        if (tryTree(x, z, 9 + rnd() * 4, i)) placed++;
      }
      placed = 0;
      for (let i = 0; i < 60 && placed < 22; i++) { // east forest
        const x = 30 + rnd() * 40, z = -18 + rnd() * 55;
        if (tryTree(x, z, 9 + rnd() * 4, i + 100)) placed++;
      }
      placed = 0;
      for (let i = 0; i < 50 && placed < 14; i++) { // south edge
        const x = -60 + rnd() * 120, z = 32 + rnd() * 16;
        if (tryTree(x, z, 8 + rnd() * 4, i + 200)) placed++;
      }
      placed = 0;
      for (let i = 0; i < 40 && placed < 12; i++) { // far tree line
        const a = (i / 40) * Math.PI * 2;
        if (tryTree(Math.cos(a) * (85 + rnd() * 15), -20 + Math.sin(a) * 90, 10 + rnd() * 4, i + 300)) placed++;
      }
      placed = 0;
      for (let i = 0; i < 30 && placed < 10; i++) { // north tree line behind the hoop:
        // the S1/S3 close-ups look north into a void without it (QA stills, Simo)
        const x = -18 + rnd() * 36, z = -32 + rnd() * 8;
        if (tryTree(x, z, 9 + rnd() * 4, i + 400)) placed++;
      }
      const trunkMat = twoTone(new THREE.MeshLambertMaterial({ color: "#4a3524" }), 0.15);
      const leafMat = twoTone(new THREE.MeshLambertMaterial({ color: "#2a5a2e" }), 0.15);
      const tm = new THREE.Mesh(mergeGeometries(trunks)!, trunkMat);
      const lm = new THREE.Mesh(mergeGeometries(leaves)!, leafMat);
      tm.castShadow = lm.castShadow = true;
      tm.receiveShadow = lm.receiveShadow = true;
      R.add(tm, lm);
    }

    // ---- rocks: grey flattened boulders, raised 0.06 ----
    {
      const parts: THREE.BufferGeometry[] = [];
      let seed = 41;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const rock = (x: number, z: number) => {
        const r = 0.3 + rnd() * 0.4;
        const s = new THREE.SphereGeometry(r, 10, 8);
        s.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.06, z), new THREE.Quaternion(), new THREE.Vector3(1, 0.55, 1)));
        parts.push(s);
      };
      for (let i = 0; i < 12; i++) rock(-60 + rnd() * 120, -20 + rnd() * 50); // forest rocks
      for (let i = 0; i < 8; i++) rock(-30 + rnd() * 60, 30 + rnd() * 14); // south rocks
      for (let i = 0; i < 6; i++) rock(-28 + rnd() * 12, -16 + rnd() * 30); // west rocks
      const rockMat = twoTone(new THREE.MeshLambertMaterial({ color: "#5a5e66" }), 0.15);
      const rocks = new THREE.Mesh(mergeGeometries(parts)!, rockMat);
      rocks.castShadow = rocks.receiveShadow = true;
      R.add(rocks);
    }

    // ---- bushes (dark green spheres), raised 0.06 ----
    {
      const bushParts: THREE.BufferGeometry[] = [];
      let seed = 61;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let i = 0; i < 16; i++) {
        const x = -50 + rnd() * 100, z = -20 + rnd() * 50;
        if (x > -10 && x < 10 && z > -14 && z < 6) continue;
        if (x > -32 && x < 32 && z > 6 && z < 30) continue;
        const r = 0.5 + rnd() * 0.5;
        const s = new THREE.SphereGeometry(r, 10, 8);
        s.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.06, z), new THREE.Quaternion(), new THREE.Vector3(1, 0.6, 1)));
        bushParts.push(s);
      }
      const bushMat = twoTone(new THREE.MeshLambertMaterial({ color: "#24482a" }), 0.15);
      const bushes = new THREE.Mesh(mergeGeometries(bushParts)!, bushMat);
      bushes.castShadow = bushes.receiveShadow = true;
      R.add(bushes);
    }

    // ---- distant rounded dark hills ringing the horizon ----
    {
      const parts: THREE.BufferGeometry[] = [];
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + 0.4;
        const d = 190 + (i % 3) * 30, r = 45 + (i % 3) * 15;
        const s = new THREE.SphereGeometry(r, 20, 14);
        s.applyMatrix4(new THREE.Matrix4().compose(
          new THREE.Vector3(Math.cos(a) * d, -r * 0.72, Math.sin(a) * d - 10), new THREE.Quaternion(), new THREE.Vector3(1, 0.42, 1)));
        parts.push(s);
      }
      const hillMat = twoTone(new THREE.MeshLambertMaterial({ color: "#1e2740" }), 0.15);
      const hills = new THREE.Mesh(mergeGeometries(parts)!, hillMat);
      R.add(hills);
    }

    // ---- the phone (S3d only): the kid films himself — a small glowing phone
    //  on a short tripod, right of the kid, tilted toward his face. It used to
    //  sit centre-frame on a tall tripod and read as a black monolith (we saw
    //  its dark back, huge, blocking the kid); then it sat too far at the frame
    //  edge (1.5, -1.5) — then at (1.2, -1.2), which projects to NDC x=+1.9 at
    //  f800 (S3d cam), i.e. OFF-FRAME right: phone3.jpg shows no phone at all.
    //  Now at (0.35, -1.2): NDC (0.14, -0.32) at f800 — in frame, right of the
    //  kid, clear of his face. Lens dot on its back so it reads as a phone.
    //  V2 (4 Des 2026, finisher, setelah render 1): (0.35,-1.2) TERNYATA
    //  menutupi SEPARUH KANAN wajah kid di frame render f800 — proyeksi NDC
    //  benar tapi kid lebih rendah dari perkiraan (kepala di NDC y~-0.20).
    //  Dipindah ke (0.6, -1.2) -> NDC (0.61, -0.35): tepi kiri telepon
    //  (~0.43) jelas di kanan tepi wajah (~0.22), masih dalam frame. ----
    {
      const phone = new THREE.Group();
      const bodyM = new THREE.MeshBasicMaterial({ color: "#2a3550" });
      const screenM = new THREE.MeshBasicMaterial({ color: "#bfe3ff", fog: false });
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.34, 0.02), bodyM);
      body.position.y = 1.15;
      const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.27), screenM);
      screen.position.set(0, 1.15, -0.012);
      screen.rotation.y = Math.PI; // face the kid (north)
      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.025, 12),
        new THREE.MeshBasicMaterial({ color: "#7d94b8", fog: false }));
      lens.position.set(0, 1.26, 0.011); // the back faces the camera — a lens dot so it reads as a phone
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.02, 1.0, 6),
        twoTone(new THREE.MeshLambertMaterial({ color: "#2a2f3e" }), 0.15));
      stick.position.y = 0.5;
      phone.add(body, screen, lens, stick);
      phone.position.set(0.6, 0, -1.2);
      phone.traverse((o) => o.layers.set(NOINK));
      this.phone = phone;
      R.add(phone);
    }

    // ---- the postman's mailbag (S5a only): brown satchel at his side ----
    {
      const bag = new THREE.Group();
      const bagM = twoTone(new THREE.MeshLambertMaterial({ color: "#7a5a3c" }), 0.15);
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.4, 0.3), bagM);
      body.position.y = 0.85;
      const flap = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.32),
        twoTone(new THREE.MeshLambertMaterial({ color: "#5a4028" }), 0.15));
      flap.position.y = 1.05;
      // shoulder strap: rises from the bag top toward the postman's right
      // shoulder (the bag hangs at his camera side) — the bag is CARRIED, not
      // a loose box on the ground (Cara Memegang, 4 Des 2026).
      // V2 (finisher, setelah render 1): strap lama (0.55 panjang, y 1.28)
      // menyilang WAJAH tukang pos di frame render f1400 — garis hitam
      // diagonal menutupi mata. Sekarang lebih pendek + rendah (y 0.85-1.23,
      // di bawah dagu ~1.35) supaya tetap di torso, tidak sampai ke wajah.
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.38, 0.02),
        twoTone(new THREE.MeshLambertMaterial({ color: "#5a4028" }), 0.15));
      strap.position.set(0.12, 1.04, 0.0); strap.rotation.z = -0.35;
      bag.add(body, flap, strap);
      bag.traverse((o) => o.layers.set(NOINK));
      this.mailbag = bag;
      R.add(bag);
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
    // ---- sky, fog, sun disc + halo, moon, clouds ----
    const golden = s.light === "golden";
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color);
    this.fog.near = L.fogNear; this.fog.far = L.fogFar;
    scene.fog = this.fog; scene.background = null;
    const showSun = golden;
    this.sunDisc.visible = this.sunHalo.visible = showSun;
    if (showSun) {
      this.sunDisc.position.copy(cam.position).addScaledVector(sunDir, 900);
      this.sunDisc.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(1.7)));
      this.sunHalo.position.copy(this.sunDisc.position); this.sunHalo.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(24)));
      (this.sunHalo.material as THREE.SpriteMaterial).color.set(L.sunDisc).multiplyScalar(1.3);
    }
    // the moon rides high in the north-west sky on night shots
    const showMoon = s.light === "night";
    this.moon.visible = this.moonHalo.visible = showMoon;
    if (showMoon) {
      const md = new THREE.Vector3(-0.35, 0.55, -0.75).normalize();
      this.moon.position.copy(cam.position).addScaledVector(md, 900);
      this.moon.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(2.2)));
      this.moonHalo.position.copy(this.moon.position); this.moonHalo.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(14)));
    }
    for (let i = 0; i < this.clouds.length; i++) {
      const m2 = this.clouds[i];
      m2.lookAt(cam.position.x, m2.position.y, cam.position.z);
      m2.visible = true;
      (m2.material as THREE.MeshBasicMaterial).color.set(golden ? "#ffd2a8" : "#6a74a0");
    }
    // ---- the basketball (animated per frame) + the net sway on the swish ----
    {
      const b = ballAt(f);
      this.ball.visible = b.visible;
      if (b.visible) this.ball.position.set(b.pos[0], b.pos[1], b.pos[2]);
      if (f >= SHOOT + 40 && f < SHOOT + 62) {
        const u = (f - (SHOOT + 40)) / 22;
        const sw = 1 + 0.12 * Math.sin(u * Math.PI);
        this.hoopNet.scale.set(sw, 1 + 0.2 * Math.sin(u * Math.PI), sw);
      } else {
        this.hoopNet.scale.set(1, 1, 1);
      }
    }
    // ---- shot-only props: the phone (S3d), the mailbag (S5a) ----
    this.phone.visible = id === 3 && f >= 760 && f < 866;
    {
      const p = postmanAt(f);
      this.mailbag.visible = id === 5 && f < TEACHER;
      if (this.mailbag.visible) this.mailbag.position.set(p.x - 0.25, 0, p.z + 0.15);
    }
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
    void tau; void smooth; void clamp01;
    return focus;
  }
}
