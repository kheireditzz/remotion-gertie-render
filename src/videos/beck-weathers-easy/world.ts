// Beck Weathers — EASY-RENDER version (BeckWeathersEasy, 720x1280, 30 fps, 2311 frames).
// Everest, May 1996: a white snow slope at the origin (Beck is left in the snow
// there), the climb trail up to the Balcony, Camp IV's MANY orange/yellow tents at
// (0,0,-34), the big round snow-capped peak behind, prayer-flag lines, MANY rounded
// grey boulders, 8 memorial stones, and the callback at base in golden light.
// Snow particles + white fog sell the blizzard; the storm eases to a sunrise.
// No DOF, no bloom, MSAA 0, shadow map 1024.
// Anti-flicker: snow / rocks / trail sit 0.04-0.07 m above the ground plane, never
// coplanar; the storm / sunrise / battery animate over 10-30 f (no pop-in anywhere).
// Camera safety (Video 17 lesson): every rock stands >= 6 m from every camera
// position and >= 3 m from every look-ray — enforced at build time by camClear()
// (every camera, every 3 f) and verified by
// ~/workspace/cartoon-shorts-10/beck-weathers/check-clearance.py. Tents, flag poles,
// memorial stones, the radio crate and the battery prop are fixed by design and
// verified by the same checker (all >= 5 m from every camera path).
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Batch, V, lam, quad, tri } from "./build";
import { ctex } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, SHOTS, camAt, V3, smooth, clamp01, ShotDef,
  stormU, snowU, SUN, STOOD2,
  BECK_SNOW, BALCONY, CAMP, PEAK, MEMORIAL, RADIO, BOOK_SPOT } from "./story";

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
/** snow ground paint: bright white with soft blue drift shading + sparkle dots */
const snowTex = () => ctex("snowHD", 512, 512, (g, r) => {
  g.fillStyle = "#eef4fb"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 26; i++) {
    const x = r() * 512, y = r() * 512, rad = 30 + r() * 70;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, "rgba(178,198,232,0.20)"); gr.addColorStop(1, "rgba(178,198,232,0)");
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill();
  }
  for (let i = 0; i < 300; i++) {
    g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.9)" : "rgba(190,210,240,0.55)";
    g.beginPath(); g.arc(r() * 512, r() * 512, 0.8 + r() * 1.6, 0, Math.PI * 2); g.fill();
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
/** cylinder (beam) between two points */
function beamBetween(a: THREE.Vector3, b: THREE.Vector3, r: number) {
  const d = new THREE.Vector3().subVectors(b, a), len = d.length();
  const g = new THREE.CylinderGeometry(r, r, len, 8);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5), q, new THREE.Vector3(1, 1, 1)));
  return g;
}

type Mats = Record<string, THREE.Material>;

/** deterministic hash in [0, 1) */
const hh = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

/** all camera (pos, look) samples, every 3 f across all 8 shots — computed once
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
/** camera clearance (Video 17 lesson): a boulder at (x,z) must be >= 6 m from every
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

/** Camp IV tents: x, z, yaw, colour index (fixed by design; verified by check-clearance.py) */
export const TENTS: [number, number, number, number][] = [
  [-12, -34, 0.1, 0], [-9, -34, -0.08, 1], [-6, -34, 0.05, 2], [6, -34, -0.05, 1],
  [9, -34, 0.12, 0], [12, -34, -0.1, 3], [-10, -38, 0.06, 1], [-5, -38, -0.06, 0],
  [5, -38, 0.1, 2], [10, -38, -0.12, 1],
];
export const TENT_COLS = ["#e8702a", "#e8a83a", "#c8352c", "#2f5f8a"];
/** prayer-flag poles (fixed by design; verified by check-clearance.py) */
export const FLAG_POLES: [number, number][] = [[-10, -10], [10, -10], [-10, -30], [10, -30]];
/** memorial stones: x, z, radius (fixed by design; verified by check-clearance.py) */
export const STONES: [number, number, number][] = [
  [-17, -26, 0.34], [-16.15, -25.2, 0.3], [-15.3, -26, 0.38], [-14.45, -25.2, 0.3],
  [-13.6, -26, 0.36], [-12.75, -25.2, 0.3], [-11.9, -26, 0.38], [-11.05, -25.2, 0.32],
];
/** the battery prop for the S6 cutaway (visible only in S6a) — frame-LEFT of Beck
 *  so the S6a camera (which looks from +x) sees it beside him, not behind him */
export const BATTERY: V3 = [-1.4, 0, -0.6];
/** the radio crate at camp */
export const RADIO_CRATE: V3 = [6.5, 0, -32.5];
/** 2D distance from a point to the climb-trail segment (4,8)->(-6,-18) */
const trailDist = (x: number, z: number) => {
  const ax = 4, az = 8, bx = -6, bz = -18;
  const dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz;
  const u = clamp01(((x - ax) * dx + (z - az) * dz) / L2);
  return Math.hypot(x - (ax + dx * u), z - (az + dz * u));
};

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight; private fill: THREE.DirectionalLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#b8d0ec", 25, 600);
  private sunDisc: THREE.Sprite; private sunHalo: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private clouds: THREE.Mesh[] = [];
  private snow: THREE.Points; private snowPos: Float32Array; private snowSeed: Float32Array;
  private drift: THREE.Group; private battery: THREE.Group; private batteryBody: THREE.Mesh;
  private dummy = new THREE.Object3D();
  private frustum = new THREE.Frustum();
  private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph = new THREE.Sphere();
  private stormCol = new THREE.Color("#e6ebf1"); // white-out: snow storms are WHITE, not slate
  private fogCol = new THREE.Color("#eef2f6");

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

    // ---- static world: snow ground + packed-snow trail ----
    const b = new Batch();
    M.snow = lam("bwSnow", () => ({ map: snowTex() }));
    M.trail = lam("bwTrail", () => ({ color: "#dfe9f5" }));
    b.add(quadUp(-160, 160, -160, 160, 40, 40), M.snow); // Everest snowfield y=0
    // packed-snow trail, slightly bluer, raised 0.04 (never coplanar): (4,8) -> (-6,-18).
    // Oriented quads (not axis-aligned bounding boxes — those read as wide blue slabs).
    const trailPts: [number, number][] = [[4, 8], [2, 3], [0, -2], [-2, -7], [-4, -12], [-6, -18]];
    for (let i = 0; i < trailPts.length - 1; i++) {
      const [x0, z0] = trailPts[i], [x1, z1] = trailPts[i + 1];
      const dx = x1 - x0, dz = z1 - z0, L = Math.hypot(dx, dz), nx = -dz / L * 1.25, nz = dx / L * 1.25;
      b.add(quad(V(x0 + nx, 0.04, z0 + nz), V(x1 + nx, 0.04, z1 + nz), V(x1 - nx, 0.04, z1 - nz), V(x0 - nx, 0.04, z0 - nz)), M.trail);
    }
    b.build(R);

    // ---- the big round snow-capped Everest peak + ridge hills (smooth spheres, never cones) ----
    {
      const b2 = new Batch();
      const peakMat = twoTone(new THREE.MeshLambertMaterial({ color: "#f4f8ff" }), 0.15);
      const ridgeMat = twoTone(new THREE.MeshLambertMaterial({ color: "#dfe9f7" }), 0.15);
      const hillMat = twoTone(new THREE.MeshLambertMaterial({ color: "#c9d8ee" }), 0.15);
      const peak = new THREE.SphereGeometry(1, 28, 18);
      const put = (mat: THREE.Material, x: number, y: number, z: number, sx: number, sy: number, sz: number) =>
        b2.add(peak, mat, new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion(), V(sx, sy, sz)));
      put(peakMat, PEAK[0], -6, PEAK[2], 75, 58, 45); // the summit, top at y=52
      put(peakMat, -95, -8, -125, 60, 45, 40); // west shoulder
      put(peakMat, 95, -8, -125, 65, 48, 42); // east shoulder
      put(ridgeMat, -140, -10, -90, 50, 22, 35); // far ridge west
      put(ridgeMat, 140, -10, -90, 55, 24, 35); // far ridge east
      put(hillMat, -60, -4, -70, 40, 14, 25); // near ridge behind camp
      put(hillMat, 70, -4, -75, 42, 15, 25); // near ridge behind camp east
      put(hillMat, 0, -5, -72, 48, 16, 28); // centre snow ridge directly behind Camp IV — mid-ground depth so the peak is not one flat grey mass
      b2.build(R);
    }

    // ---- Camp IV: MANY small tents (triangular prisms, warm orange/yellow/red/blue) ----
    {
      const b3 = new Batch();
      const tentMats = TENT_COLS.map((c, i) => lam("bwTent" + i, () => ({ color: c, side: THREE.DoubleSide })));
      const addTent = (x: number, z: number, yaw: number, ci: number) => {
        const mat = tentMats[ci % tentMats.length];
        const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, 0.06, z);
        const hw = 1.1, hl = 1.5, h = 1.4; // half-width, half-length, ridge height
        // two sloped sides (front +z, back -z)
        b3.add(quad(V(-hl, 0, hw), V(hl, 0, hw), V(hl, h, 0), V(-hl, h, 0)), mat, m);
        b3.add(quad(V(hl, 0, -hw), V(-hl, 0, -hw), V(-hl, h, 0), V(hl, h, 0)), mat, m);
        // two triangle ends
        b3.add(tri(V(-hl, 0, -hw), V(-hl, 0, hw), V(-hl, h, 0)), mat, m);
        b3.add(tri(V(hl, 0, hw), V(hl, 0, -hw), V(hl, h, 0)), mat, m);
      };
      for (const [x, z, yaw, ci] of TENTS) addTent(x, z, yaw, ci);
      b3.build(R);
    }

    // ---- prayer-flag lines at x=+/-10, z=-10..-30: poles + sagging line + MANY small flags ----
    {
      const b4 = new Batch();
      const poleMat = twoTone(new THREE.MeshLambertMaterial({ color: "#4a3426" }), 0.15);
      const lineMat = twoTone(new THREE.MeshLambertMaterial({ color: "#3a2a20" }), 0.15);
      const flagCols = ["#c8352c", "#2f5f8a", "#e8c33a", "#3f7a3a", "#f4f0e6"];
      const flagMats = flagCols.map((c, i) => lam("bwFlag" + i, () => ({ color: c, side: THREE.DoubleSide })));
      for (const [px, pz0] of FLAG_POLES) {
        // pole (only at the line ends: z=-10 and z=-30)
        void pz0;
        const pole = new THREE.CylinderGeometry(0.06, 0.08, 2.4, 8);
        pole.applyMatrix4(new THREE.Matrix4().makeTranslation(px, 1.2, pz0));
        b4.add(pole, poleMat);
      }
      for (const px of [-10, 10]) {
        // the line, sagging between the poles (top y 2.3)
        b4.add(beamBetween(V(px, 2.3, -10), V(px, 2.3, -30), 0.015), lineMat);
        // 17 small flags along the line, hanging below it
        for (let i = 0; i < 17; i++) {
          const u = (i + 0.5) / 17, z = -10 - 20 * u;
          const y = 2.3 - 0.22 * Math.sin(Math.PI * u) - 0.02;
          const mat = flagMats[i % flagMats.length];
          const m = new THREE.Matrix4().makeRotationY(Math.PI / 2).setPosition(px, y, z);
          b4.add(tri(V(-0.16, 0, 0), V(0.16, 0, 0), V(0, -0.42, 0)), mat, m);
        }
      }
      b4.build(R);
    }

    // ---- rocks: MANY rounded grey boulders, raised 0.06 (never coplanar) ----
    {
      const parts: THREE.BufferGeometry[] = [];
      let seed = 41;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const keepOut = (x: number, z: number) =>
        Math.hypot(x - BECK_SNOW[0], z - BECK_SNOW[2]) < 7 ||
        Math.hypot(x - BALCONY[0], z - BALCONY[2]) < 6 ||
        Math.hypot(x - CAMP[0], z - CAMP[2]) < 14 ||
        Math.hypot(x - BOOK_SPOT[0], z - BOOK_SPOT[2]) < 7 ||
        Math.hypot(x - MEMORIAL[0], z - MEMORIAL[2]) < 6 ||
        trailDist(x, z) < 4;
      const tryRock = (x: number, z: number, r: number) => {
        if (keepOut(x, z)) return false;
        if (!camClear(x, z, r * 0.6)) return false;
        const s = new THREE.SphereGeometry(r, 12, 9);
        s.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.06, z), new THREE.Quaternion(), new THREE.Vector3(1, 0.55, 1)));
        parts.push(s);
        return true;
      };
      let placed = 0;
      for (let i = 0; i < 60 && placed < 16; i++) { // near ring around the slope
        const a = (i / 60) * Math.PI * 2 + rnd() * 0.3;
        const rr = 16 + rnd() * 22;
        if (tryRock(Math.cos(a) * rr, -8 + Math.sin(a) * rr, 0.35 + rnd() * 0.45)) placed++;
      }
      placed = 0;
      for (let i = 0; i < 40 && placed < 10; i++) { // far ring
        const a = (i / 40) * Math.PI * 2;
        if (tryRock(Math.cos(a) * (55 + rnd() * 25), -20 + Math.sin(a) * 55, 0.5 + rnd() * 0.6)) placed++;
      }
      const rockMat = twoTone(new THREE.MeshLambertMaterial({ color: "#8f96a0" }), 0.15);
      const rocks = new THREE.Mesh(mergeGeometries(parts)!, rockMat);
      rocks.castShadow = rocks.receiveShadow = true;
      R.add(rocks);
    }

    // ---- snow drift around Beck (the snow that buried him): flattened white mounds ----
    {
      this.drift = new THREE.Group();
      const driftMat = twoTone(new THREE.MeshLambertMaterial({ color: "#f8fbff" }), 0.15);
      let seed = 13;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + rnd() * 0.4;
        const r = 0.45 + rnd() * 0.2;
        const mound = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 9), driftMat);
        mound.scale.set(1, 0.55, 1);
        mound.position.set(BECK_SNOW[0] + Math.cos(a) * 0.85, 0.06, BECK_SNOW[2] + Math.sin(a) * 0.85);
        mound.castShadow = true; mound.receiveShadow = true;
        this.drift.add(mound);
      }
      R.add(this.drift);
    }

    // ---- the battery prop for the S6 cutaway: a big simple phone battery, charge low ----
    // Body 0.55 x 0.95 x 0.16 standing in the snow, pale screen, one low green bar.
    {
      this.battery = new THREE.Group();
      const bodyMat = twoTone(new THREE.MeshLambertMaterial({ color: "#2a3340" }), 0.15);
      const screenMat = twoTone(new THREE.MeshLambertMaterial({ color: "#cfe0ea" }), 0.15);
      const barMat = new THREE.MeshBasicMaterial({ color: "#3f9a3a", fog: false });
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.95, 0.16), bodyMat);
      body.position.y = 0.53; body.castShadow = true;
      const screen = new THREE.Mesh(new THREE.BoxGeometry(0.43, 0.75, 0.02), screenMat);
      screen.position.set(0, 0.55, 0.09);
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.02), barMat);
      bar.position.set(-0.03, 0.3, 0.1); // low bar: the battery is nearly dead
      const tip = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.06, 0.1), bodyMat);
      tip.position.y = 1.03;
      this.batteryBody = body;
      this.battery.add(body, screen, bar, tip);
      this.battery.position.set(BATTERY[0], 0, BATTERY[2]);
      this.battery.rotation.y = -0.4; this.battery.rotation.z = 0.08; // half-sunk, leaning in the snow
      this.battery.visible = false;
      this.battery.frustumCulled = false;
      R.add(this.battery);
    }

    // ---- 8 memorial stones on the slope (one per climber who died) ----
    {
      const b5 = new Batch();
      const stoneMat = twoTone(new THREE.MeshLambertMaterial({ color: "#7d838d" }), 0.15);
      for (const [x, z, r] of STONES) {
        const s = new THREE.SphereGeometry(r, 12, 9);
        s.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.06, z), new THREE.Quaternion(), new THREE.Vector3(1, 1.25, 1)));
        b5.add(s, stoneMat);
      }
      b5.build(R);
    }

    // ---- radio crate at camp + supply crates near the tents ----
    {
      const b6 = new Batch();
      const crateMat = twoTone(new THREE.MeshLambertMaterial({ color: "#5a6a3a" }), 0.15);
      const radioMat = twoTone(new THREE.MeshLambertMaterial({ color: "#2a2a30" }), 0.15);
      const addBox = (mat: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number, ry = 0) => {
        const g = new THREE.BoxGeometry(w, h, d);
        g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z),
          new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), ry), new THREE.Vector3(1, 1, 1)));
        b6.add(g, mat);
      };
      addBox(crateMat, 0.7, 0.5, 0.5, RADIO_CRATE[0], 0.31, RADIO_CRATE[2], 0.3); // the radio crate
      addBox(radioMat, 0.32, 0.22, 0.16, RADIO_CRATE[0], 0.67, RADIO_CRATE[2], 0.3); // the radio on top
      addBox(crateMat, 0.8, 0.5, 0.6, 8, 0.31, -36, -0.2); // supply crates
      addBox(crateMat, 0.7, 0.45, 0.55, -8, 0.28, -36, 0.4);
      addBox(crateMat, 0.75, 0.5, 0.6, 11, 0.31, -33, 0.1);
      b6.build(R);
      // the radio antenna: a thin mast rising from the radio (built separately so it stays thin)
      const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.9, 6), radioMat);
      ant.position.set(RADIO_CRATE[0], 1.2, RADIO_CRATE[2]);
      R.add(ant);
    }

    // ---- snowfall: 600 points in a 36 x 18 x 36 box that follows the camera ----
    {
      const N = 600;
      this.snowSeed = new Float32Array(N * 3);
      this.snowPos = new Float32Array(N * 3);
      let seed = 23;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let i = 0; i < N * 3; i++) this.snowSeed[i] = rnd();
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(this.snowPos, 3));
      const mat = new THREE.PointsMaterial({ color: "#ffffff", size: 0.14, transparent: true, opacity: 0.9, depthWrite: false, sizeAttenuation: true });
      this.snow = new THREE.Points(g, mat);
      this.snow.frustumCulled = false;
      this.snow.layers.set(NOINK);
      R.add(this.snow);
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
    const K = LOOK[s.light];
    let sunDir = this.shotSun(id, s, L);
    // S6b sunrise: a LOW sun (el 8 deg) ahead of the camera, not the high day sun
    if (id === 6 && f >= SUN) {
      const cf = new THREE.Vector3().subVectors(focus, cam.position); cf.y = 0; cf.normalize();
      const az = THREE.MathUtils.degToRad(100), el = THREE.MathUtils.degToRad(8);
      const hx = cf.x * Math.cos(az) - cf.z * Math.sin(az), hz = cf.z * Math.cos(az) + cf.x * Math.sin(az);
      sunDir = new THREE.Vector3(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
    }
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
    // The storm whitens everything: sky colours lerp toward white-out, fog closes
    // in (near 25->7, far 600->55). Clear shots keep the blue day / golden sky.
    const st = stormU(f);
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    if (st > 0) for (let i = 0; i < 5; i++) (su["c" + i].value as THREE.Color).lerp(this.stormCol, st * 0.7);
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color);
    if (st > 0) this.fog.color.lerp(this.fogCol, st * 0.8);
    this.fog.near = 25 - 18 * st; this.fog.far = 600 - 545 * st;
    scene.fog = this.fog; scene.background = null;
    const showSun = s.light === "golden" || (id === 6 && f >= SUN);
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
      (m2.material as THREE.MeshBasicMaterial).color.set(st > 0.5 ? "#c9ced6" : s.light === "golden" ? "#ffd2a8" : "#ffffff");
    }
    // ---- snowfall (follows the camera, falls + drifts with the wind) ----
    {
      const su2 = snowU(f);
      const N = this.snowSeed.length / 3;
      const wind = 0.08 + st * 0.5; // sideways drift, stronger in the storm
      const fall = 0.10 + st * 0.12;
      const cx = cam.position.x, cz = cam.position.z;
      for (let i = 0; i < N; i++) {
        const bx = this.snowSeed[i * 3], by = this.snowSeed[i * 3 + 1], bz = this.snowSeed[i * 3 + 2];
        const x = (((bx * 36 + f * wind * (0.5 + bx)) % 36) + 36) % 36 - 18;
        const y = 18 - ((by * 18 + f * fall * (0.7 + by * 0.6)) % 18);
        const z = (((bz * 36 + f * 0.12) % 36) + 36) % 36 - 18;
        this.snowPos[i * 3] = cx + x; this.snowPos[i * 3 + 1] = y; this.snowPos[i * 3 + 2] = cz + z;
      }
      this.snow.geometry.attributes.position.needsUpdate = true;
      this.snow.geometry.setDrawRange(0, Math.floor(N * su2));
      (this.snow.material as THREE.PointsMaterial).opacity = 0.55 + 0.4 * su2;
      this.snow.visible = su2 > 0.02;
    }
    // ---- the snow drift that buried Beck: visible until the callback (he has walked away by then) ----
    this.drift.visible = id < 8;
    // ---- the battery prop: only in the S6a cutaway, fading in/out over 10 f (no pop) ----
    {
      const inCut = id === 6 && f < SUN;
      const a = inCut ? smooth((f - 1366) / 10) * (1 - smooth((f - (SUN - 10)) / 10)) : 0;
      this.battery.visible = a > 0.01;
      if (this.battery.visible) this.battery.scale.setScalar(Math.max(0.001, a));
    }
    // ---- cast + effects ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const st2 = stage(id, t, f, { pos: cam.position, right });
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    const tint = s.light === "golden" ? "#ffcf9e" : "#ffffff";
    let ai = 0;
    const used: Actor[] = [];
    for (const p2 of st2.places) {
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
    for (const p2 of st2.fx) {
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
    void tau; void smooth; void clamp01; void STOOD2;
    return focus;
  }
}
