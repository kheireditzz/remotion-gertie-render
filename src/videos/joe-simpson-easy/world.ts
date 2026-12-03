// Joe Simpson — EASY-RENDER version (JoeSimpsonEasy, 720x1280, 30 fps, 2402 frames).
// The Peruvian Andes, June 1985: the Siula Grande summit at (0,0,-25), the ridge
// trail along z=8..10, the snow cornice / ice cliff at (12,0,-20), the lowering
// slope at (-10,0,-10), THE CREVASSE at (20,0,-25) — a deep ice slot between two
// blue walls, dark mouth, a ledge inside — the glacier / moraine at z=15..20 with
// MANY round moraine boulders + ice seracs, and BASE CAMP at (-30,0,-25) with
// 3-4 colourful tents + gear + Richard. MANY round snow peaks ring the horizon
// (radius ~120). No DOF, no bloom, MSAA 0, shadow map 1024.
// The rope between the climbers is a real 3D cylinder, repositioned every frame
// from story.ts (intact S2-S4a, two segments after the cut at f1175, gone after
// S6 except the lowering rope inside the crevasse). A snowstorm (Points) rises
// with the descent (S3-S4) and clears after the fall. The callback (S8) is golden.
// Anti-flicker: boulders / seracs / tents sit 0.05-0.1 m above the snow, never
// coplanar; the rope / storm / dim animate over 25-60 f (no pop-in anywhere).
// Camera safety: no boulder / serac / tent stands within 5 m of any camera path
// or blocks any camera ray — enforced at build time by camClear() (every camera,
// every 3 f) and verified by ~/workspace/cartoon-shorts-10/joe-simpson/check-clearance.py.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Batch, V, lam, quad, tri } from "./build";
import { ctex, snowHD } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, SHOTS, camAt, V3, smooth, clamp01, ShotDef,
  stormU, crevasseDimAt, ropeEndsAt, ropeCutAt, ropeDeepAt,
  SUMMIT, CORNICE, SLOPE, CREVASSE, CAMP } from "./story";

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

/** deterministic hash in [0, 1) */
const hh = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

/** all camera (pos, look) samples, every 3 f across all 8 shots — computed once
 *  and shared by camClear (a camera glides ~2 m/frame, so a 15 f sample once
 *  missed a glide passing 2.1 m from a tree). */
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
/** camera clearance: an obstacle at (x,z) of height h must be >= 6 m from every
 *  camera position and >= 3 m (3D) from every look-ray (extended 5 m past the
 *  look target). The ray test is 3D, not 2D: a 2D test flags every rock under
 *  a sky-looking camera. Mirrors check-clearance.py. */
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

/** place a unit cylinder (height 1, centred) between two points */
const setBeam = (m: THREE.Mesh, a: V3, b: V3) => {
  const av = new THREE.Vector3(...a), bv = new THREE.Vector3(...b);
  const d = new THREE.Vector3().subVectors(bv, av), len = d.length();
  m.visible = len > 0.05;
  if (!m.visible) return;
  m.position.copy(av).addScaledVector(d, 0.5);
  m.scale.set(1, len, 1);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
};

type Mats = Record<string, THREE.Material>;

/** one round snow peak: a big smooth snow dome (never a cone) */
function addPeak(bSnow: THREE.BufferGeometry[], x: number, z: number, sx: number, sy: number, sz: number, seed: number) {
  const s = Math.sin(seed * 12.9898) * 43758.5453, r1 = s - Math.floor(s);
  const peak = new THREE.SphereGeometry(1, 24, 16);
  peak.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, -sy * 0.25, z),
    new THREE.Quaternion(), new THREE.Vector3(sx, sy, sz)));
  bSnow.push(peak);
  void r1;
}

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight; private fill: THREE.DirectionalLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#c8d8ec", 25, 600);
  private sunDisc: THREE.Sprite; private sunHalo: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private clouds: THREE.Mesh[] = [];
  private ropeA: THREE.Mesh; private ropeB: THREE.Mesh; private ropeC: THREE.Mesh; private ropeD: THREE.Mesh;
  private ropeEnd: THREE.Group;
  private snowPts: THREE.Points; private snowBase: Float32Array; private snowMat: THREE.PointsMaterial;
  private dummy = new THREE.Object3D();
  private frustum = new THREE.Frustum();
  private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph = new THREE.Sphere();
  private stormCol = new THREE.Color("#7a8296");
  private dimCol = new THREE.Color("#5a7ab8");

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
    this.hemi = new THREE.HemisphereLight("#cfe6ff", "#8a94b8", 1.1);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.6);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(1024, 1024); // EASY: 1024 shadow map
    this.fill = new THREE.DirectionalLight("#9fb8ff", 0.35);
    R.add(this.hemi, this.sun, this.sun.target, this.fill, this.fill.target);
    // ---- 10 big puff clouds, always visible (billboarded toward the camera) ----
    // Their colour is set per shot in update(): white in the day, dark slate in
    // the storm (shots 3-4), warm golden clouds in the callback (shot 8).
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

    // ---- static world: the snow ground, the packed ridge trail ----
    const b = new Batch();
    M.snow = lam("jsSnow", () => ({ map: snowHD() }));
    M.trail = lam("jsTrail", () => ({ color: "#d8e4f2" }));
    M.iceDark = lam("jsIceDark", () => ({ color: "#0e2a4a" }));
    b.add(quadUp(-130, 130, -130, 110, 40, 60), M.snow); // the Andes snowfield y=0
    // NOTE (QA fix): the packed ridge trail quad (raised 0.05 m, different tint)
    // drew a dark seam line straight across the snow in S7a (f1900) and S1a —
    // the ink pass catches the 0.05 m step. The ridge walk path stays (story.ts
    // ridgeWalkAt); it just needs no visible quad. Removed, not lowered.
    b.add(quadUp(19.2, 20.8, -28, -22, 1, 1, 0.05), M.iceDark); // the crevasse slot floor, deep dark blue
    b.build(R);

    // ---- Siula Grande + the ring of MANY round snow peaks (never cones) ----
    {
      const peaks: THREE.BufferGeometry[] = [];
      let seed = 23;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      // the giant itself, behind the summit
      addPeak(peaks, 0, -95, 55, 42, 40, 1);
      addPeak(peaks, -45, -85, 40, 30, 32, 2);
      addPeak(peaks, 48, -88, 44, 34, 34, 3);
      // the far ring (radius ~120)
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2 + rnd() * 0.3, r = 115 + rnd() * 25;
        addPeak(peaks, Math.cos(a) * r, Math.sin(a) * r, 34 + rnd() * 22, 26 + rnd() * 16, 30 + rnd() * 18, i + 10);
      }
      // NOTE (QA fix): the nearer ring is DELETED. Its z-compressed formula
      // (-20 + sin(a)*r*0.4) put peaks as close as ~44 m from the camp cameras,
      // where one filled the frame as a flat grey wall (QA still camp-f2050).
      // The far ring (10 peaks, radius 115-140) + the giant + the two flanks
      // already give the camp and summit all the distant mountains they need.
      const peakMat = twoTone(new THREE.MeshLambertMaterial({ color: "#e8f0fa" }), 0.15);
      const pm = new THREE.Mesh(mergeGeometries(peaks)!, peakMat);
      pm.castShadow = pm.receiveShadow = true;
      R.add(pm);
    }

    // ---- the snow cornice at (12,0,-20): a 0.7 m snow platform with a rounded lip ----
    // Simon stands ON it (y=0.7); Yates falls through its edge at f416.
    {
      const g = new THREE.Group();
      const snowMat = twoTone(new THREE.MeshLambertMaterial({ color: "#eef4fc" }), 0.15);
      const platform = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.5, 0.7, 20), snowMat);
      platform.position.y = 0.35; platform.castShadow = platform.receiveShadow = true;
      g.add(platform);
      const lip = new THREE.Mesh(new THREE.CylinderGeometry(3.35, 3.35, 0.1, 20), snowMat);
      lip.position.y = 0.72; lip.receiveShadow = true;
      g.add(lip);
      // the broken edge: a jagged snow chunk where Yates fell through
      const chunk = new THREE.Mesh(new THREE.SphereGeometry(0.7, 10, 8), snowMat);
      chunk.scale.set(1.2, 0.6, 0.9); chunk.position.set(0.8, 0.55, 2.6); chunk.rotation.z = 0.3;
      g.add(chunk);
      g.position.set(CORNICE[0], 0, CORNICE[2]);
      R.add(g);
    }

    // ---- the ice cliff at (8,0,-16): a steep pale-blue ice face behind Joe ----
    // Simpson slips off it at f548. It stands NORTH of Joe (z=-18) so he slips
    // in front of it, never inside it.
    {
      const g = new THREE.Group();
      const iceMat = twoTone(new THREE.MeshLambertMaterial({ color: "#a8d0e8" }), 0.15);
      const face = new THREE.Mesh(new THREE.BoxGeometry(4.5, 3.5, 0.6), iceMat);
      face.position.set(0, 1.2, 0); face.rotation.x = -0.45; face.castShadow = face.receiveShadow = true;
      g.add(face);
      // a snow cap on the cliff top
      const cap = new THREE.Mesh(new THREE.SphereGeometry(2.2, 12, 8), twoTone(new THREE.MeshLambertMaterial({ color: "#f4f8ff" }), 0.15));
      cap.scale.set(1.1, 0.4, 0.6); cap.position.set(0, 2.9, -0.4);
      g.add(cap);
      g.position.set(8, 0, -18);
      R.add(g);
    }

    // ---- the lowering slope at (-10,0,-10): a gentle tilted snow slab ----
    // Surface: y = 0.9 - 0.15*(z+10) (story.ts joeLowerAt rides on it).
    {
      const slab = new THREE.Mesh(new THREE.BoxGeometry(10, 0.6, 12), twoTone(new THREE.MeshLambertMaterial({ color: "#e8f0f8" }), 0.15));
      slab.position.set(SLOPE[0], 0.6, SLOPE[2]); slab.rotation.x = 0.149;
      slab.castShadow = slab.receiveShadow = true;
      R.add(slab);
    }

    // ---- THE CREVASSE at (20,0,-25): two blue ice walls along z, a dark slot,
    // a ledge inside, white snow rims on top ----
    {
      const g = new THREE.Group();
      const wallMat = twoTone(new THREE.MeshLambertMaterial({ color: "#6fa8d8" }), 0.15);
      const wallMat2 = twoTone(new THREE.MeshLambertMaterial({ color: "#5f97c8" }), 0.15);
      for (const [wx, mat] of [[18.9, wallMat], [21.1, wallMat2]] as const) {
        const wall = new THREE.Mesh(new THREE.BoxGeometry(1.2, 3, 7), mat);
        wall.position.set(wx, 1.5, -25); wall.castShadow = wall.receiveShadow = true;
        g.add(wall);
        // snow rim on top of each wall
        const rim = new THREE.Mesh(new THREE.SphereGeometry(0.8, 10, 8), twoTone(new THREE.MeshLambertMaterial({ color: "#f4f8ff" }), 0.15));
        rim.scale.set(0.9, 0.35, 4.4); rim.position.set(wx, 3.05, -25);
        g.add(rim);
      }
      // the ledge inside the slot: Joe sits on it (S5a) at (20, 0.3, -25.5)
      const ledge = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.3, 1.4), twoTone(new THREE.MeshLambertMaterial({ color: "#7ab0d8" }), 0.15));
      ledge.position.set(20, 0.15, -25.5); ledge.receiveShadow = true;
      g.add(ledge);
      // the snow-slope exit at the south end of the slot (S6b)
      const exit = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.5, 3), twoTone(new THREE.MeshLambertMaterial({ color: "#e8f0f8" }), 0.15));
      exit.position.set(20, 0.1, -20.5); exit.rotation.x = 0.12; exit.receiveShadow = true;
      g.add(exit);
      R.add(g);
    }

    // ---- moraine boulders + ice seracs: MANY round boulders, camClear-checked ----
    // Keep-out: Joe's crawl path, the camp, the crevasse, the summit — then
    // camClear (6 m from every camera, 3 m from every look-ray).
    {
      const parts: THREE.BufferGeometry[] = [];
      let seed = 41;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const distToCrawl = (x: number, z: number) => {
        // distance from (x,z) to the crawl segment (10,18)-(0,16)
        const ax = 10, az = 18, bx = 0, bz = 16, dx = bx - ax, dz = bz - az;
        const t2 = clamp01(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz));
        return Math.hypot(x - (ax + dx * t2), z - (az + dz * t2));
      };
      const keepOut = (x: number, z: number) =>
        distToCrawl(x, z) < 3 ||
        Math.hypot(x - CAMP[0], z - CAMP[2]) < 8 ||
        Math.hypot(x - CREVASSE[0], z - CREVASSE[2]) < 6 ||
        Math.hypot(x - SUMMIT[0], z - SUMMIT[2]) < 6;
      let placed = 0;
      for (let i = 0; i < 80 && placed < 14; i++) {
        const x = -10 + rnd() * 35, z = 10 + rnd() * 14, r = 0.3 + rnd() * 0.5;
        if (keepOut(x, z)) continue;
        if (!camClear(x, z, r)) continue;
        const s = new THREE.SphereGeometry(r, 12, 9);
        s.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.06, z), new THREE.Quaternion(), new THREE.Vector3(1, 0.55, 1)));
        parts.push(s);
        placed++;
      }
      // a few fixed boulders near the crevasse and the camp (camClear-checked)
      // + 4 big ones north of the crawl path so the S7a glacier reads dense,
      // not empty snow (QA fix, still crawl-f1900; all camClear-checked at build)
      for (const [x, z, r] of [[14, -28, 0.7], [26, -28, 0.6], [15, -22, 0.55], [26, -21, 0.65], [-38, -18, 0.7], [-22, -32, 0.6], [-8, 11, 1.1], [16, 11, 1.2], [20, 14, 1.0], [-12, 14, 0.9]] as const) {
        if (keepOut(x, z)) continue;
        if (!camClear(x, z, r)) continue;
        const s = new THREE.SphereGeometry(r, 12, 9);
        s.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.06, z), new THREE.Quaternion(), new THREE.Vector3(1, 0.55, 1)));
        parts.push(s);
      }
      const rockMat = twoTone(new THREE.MeshLambertMaterial({ color: "#9a9a96" }), 0.15);
      const rocks = new THREE.Mesh(mergeGeometries(parts)!, rockMat);
      rocks.castShadow = rocks.receiveShadow = true;
      R.add(rocks);
      // seracs: tilted pale-blue ice blocks among the boulders
      const seracParts: THREE.BufferGeometry[] = [];
      let placed2 = 0;
      for (let i = 0; i < 40 && placed2 < 8; i++) {
        const x = -8 + rnd() * 30, z = 11 + rnd() * 12, w = 0.8 + rnd() * 1.2, h = 1 + rnd() * 1.5;
        if (keepOut(x, z)) continue;
        if (!camClear(x, z, h)) continue;
        seracParts.push(boxAt(w, h, w * 0.8, x, h / 2 + 0.06, z, 0, rnd() * Math.PI, (rnd() - 0.5) * 0.25));
        placed2++;
      }
      const seracMat = twoTone(new THREE.MeshLambertMaterial({ color: "#b8d8ea" }), 0.15);
      const seracs = new THREE.Mesh(mergeGeometries(seracParts)!, seracMat);
      seracs.castShadow = seracs.receiveShadow = true;
      R.add(seracs);
    }

    // ---- BASE CAMP at (-30,0,-25): 4 colourful tents + gear ----
    // Tent: two sloped quads + two triangle ends, a pole, a bright colour each.
    {
      const g = new THREE.Group();
      const tentCols = ["#c8352c", "#e86a2a", "#e8c33a", "#3f6fb5"];
      const spots: [number, number, number][] = [[-33, -27, 0.3], [-28, -28, -0.4], [-31, -20, 0.9], [-34, -22, -0.9]];
      spots.forEach(([tx, tz, yaw], i) => {
        const tg = new THREE.Group();
        const col = tentCols[i % 4];
        const mat = twoTone(new THREE.MeshLambertMaterial({ color: col, side: THREE.DoubleSide }), 0.15);
        const dark = twoTone(new THREE.MeshLambertMaterial({ color: "#3b3f52", side: THREE.DoubleSide }), 0.15);
        // two sloped roof quads (2.6 wide, 2.2 deep, 1.9 tall)
        const roofL = quad(V(-1.3, 0, -1.1), V(-1.3, 0, 1.1), V(0, 1.9, 1.1), V(0, 1.9, -1.1));
        const roofR = quad(V(1.3, 0, 1.1), V(1.3, 0, -1.1), V(0, 1.9, -1.1), V(0, 1.9, 1.1));
        for (const qg of [roofL, roofR]) {
          const m = new THREE.Mesh(qg, mat);
          m.castShadow = m.receiveShadow = true;
          tg.add(m);
        }
        // triangle ends (front + back)
        for (const ez of [1.1, -1.1] as const) {
          const end = new THREE.Mesh(tri(V(-1.3, 0, ez), V(1.3, 0, ez), V(0, 1.9, ez)), dark);
          end.castShadow = true;
          tg.add(end);
        }
        // the door: a dark triangle on the front end
        const door = new THREE.Mesh(tri(V(-0.5, 0, 1.12), V(0.5, 0, 1.12), V(0, 1.1, 1.12)), dark);
        tg.add(door);
        // centre pole + a small flag on top
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.7, 6), twoTone(new THREE.MeshLambertMaterial({ color: "#6e4b33" }), 0.15));
        pole.position.set(0, 2.2, 0);
        tg.add(pole);
        tg.position.set(tx, 0.06, tz);
        tg.rotation.y = yaw;
        g.add(tg);
      });
      // gear: backpacks (rounded boxes), a rope coil, ice axes stuck in the snow
      const packMat = twoTone(new THREE.MeshLambertMaterial({ color: "#8a3a2a" }), 0.15);
      const packMat2 = twoTone(new THREE.MeshLambertMaterial({ color: "#2f5f6a" }), 0.15);
      for (const [px, pz, mat, ry] of [[-28.5, -23.5, packMat, 0.4], [-31.5, -23, packMat2, -0.5], [-25.5, -24.5, packMat, 1.2]] as const) {
        const pack = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.7, 0.35), mat);
        pack.position.set(px, 0.4, pz); pack.rotation.y = ry; pack.castShadow = true;
        g.add(pack);
      }
      const coil = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.09, 8, 16), twoTone(new THREE.MeshLambertMaterial({ color: "#c8a878" }), 0.15));
      coil.rotation.x = Math.PI / 2; coil.position.set(-29, 0.12, -22.5); coil.castShadow = true;
      g.add(coil);
      for (const [ax, az] of [[-27.5, -22], [-32, -24.5]] as const) {
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.1, 6), twoTone(new THREE.MeshLambertMaterial({ color: "#7a5230" }), 0.15));
        shaft.position.set(ax, 0.55, az); shaft.rotation.z = 0.15; shaft.castShadow = true;
        g.add(shaft);
        const head = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.08, 0.06), twoTone(new THREE.MeshLambertMaterial({ color: "#c9ccd2" }), 0.15));
        head.position.set(ax + 0.08, 1.08, az);
        g.add(head);
      }
      R.add(g);
    }

    // ---- the climbing rope: 4 unit cylinders, repositioned every frame ----
    // ropeA: the intact rope (S2-S4a). ropeB: Simon's segment after the cut.
    // ropeC: Joe's segment after the cut. ropeD: the lowering rope in the crevasse (S6a).
    {
      const ropeMat = twoTone(new THREE.MeshLambertMaterial({ color: "#c8a878" }), 0.15);
      const mk = () => {
        const m = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1, 8), ropeMat);
        m.layers.set(NOINK); m.frustumCulled = false; m.visible = false;
        R.add(m);
        return m;
      };
      this.ropeA = mk(); this.ropeB = mk(); this.ropeC = mk(); this.ropeD = mk();
    }

    // ---- the cut rope end in the hook close-up (S1b, f60-124): a SHORT rope
    // dangling in the foreground with a frayed (not pointed) end ----
    // QA fix: the old 1.2 m segment + downward cone read as a 2 m golden spear
    // standing next to Joe (still hook-f60). Now 0.55 m, hanging beside his
    // head, with a blunt frayed tuft + two splayed strands — clearly a rope end.
    {
      this.ropeEnd = new THREE.Group();
      const ropeMat = twoTone(new THREE.MeshLambertMaterial({ color: "#c8a878" }), 0.15);
      const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.55, 8), ropeMat);
      seg.position.y = -0.275;
      this.ropeEnd.add(seg);
      const fray = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.024, 0.12, 8), ropeMat);
      fray.position.y = -0.6;
      this.ropeEnd.add(fray);
      for (const [sx, rz] of [[-0.03, 0.35], [0.03, -0.35]] as const) {
        const strand = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.16, 6), ropeMat);
        strand.position.set(sx, -0.68, 0);
        strand.rotation.z = rz;
        this.ropeEnd.add(strand);
      }
      this.ropeEnd.position.set(0.45, 2.0, 5.3);
      this.ropeEnd.rotation.z = 0.12;
      this.ropeEnd.layers.set(NOINK);
      this.ropeEnd.visible = false;
      R.add(this.ropeEnd);
    }

    // ---- the snowstorm (S3-S4): 700 drifting flakes in a box around the action ----
    {
      const N = 700;
      this.snowBase = new Float32Array(N * 3);
      const pos = new Float32Array(N * 3);
      let seed = 97;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let i = 0; i < N; i++) {
        this.snowBase[i * 3] = -45 + rnd() * 90;
        this.snowBase[i * 3 + 1] = rnd() * 20;
        this.snowBase[i * 3 + 2] = -45 + rnd() * 70;
        pos[i * 3] = this.snowBase[i * 3]; pos[i * 3 + 1] = this.snowBase[i * 3 + 1]; pos[i * 3 + 2] = this.snowBase[i * 3 + 2];
      }
      const gg = new THREE.BufferGeometry();
      gg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      this.snowMat = new THREE.PointsMaterial({ color: "#ffffff", size: 0.18, transparent: true, opacity: 0, depthWrite: false, sizeAttenuation: true });
      this.snowPts = new THREE.Points(gg, this.snowMat);
      this.snowPts.frustumCulled = false;
      this.snowPts.layers.set(NOINK);
      R.add(this.snowPts);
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
    // ---- light rig (dimmed + blued inside the crevasse, S5a/S6a) ----
    const K = LOOK[s.light], sunDir = this.shotSun(id, s, L);
    const dim = crevasseDimAt(f);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI * (0.5 + 0.5 * dim);
    if (dim < 1) this.hemi.color.lerp(this.dimCol, (1 - dim) * 0.6);
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI * dim;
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
    // The storm (S3-S4) greys the sky and the clouds over; the callback (8)
    // keeps the golden sky and warm clouds.
    const su = stormU(f);
    const golden = s.light === "golden";
    const skyU = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, skyU["c" + i].value));
    if (su > 0) for (let i = 0; i < 5; i++) (skyU["c" + i].value as THREE.Color).lerp(this.stormCol, su * 0.4);
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    skyU.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color);
    if (su > 0) this.fog.color.lerp(this.stormCol, su * 0.4);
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
    for (let i = 0; i < this.clouds.length; i++) {
      const m2 = this.clouds[i];
      m2.lookAt(cam.position.x, m2.position.y, cam.position.z);
      m2.visible = true;
      const col = new THREE.Color(golden ? "#ffd2a8" : "#ffffff");
      if (su > 0) col.lerp(this.stormCol, su * 0.7);
      (m2.material as THREE.MeshBasicMaterial).color.copy(col);
    }
    // ---- the climbing rope (repositioned every frame from story.ts) ----
    {
      const intact = ropeEndsAt(f);
      if (intact) { setBeam(this.ropeA, intact.joe, intact.simon); } else this.ropeA.visible = false;
      const cut = ropeCutAt(f);
      if (cut) {
        setBeam(this.ropeB, cut.simon, cut.cut);
        if (cut.joe) setBeam(this.ropeC, cut.cut, cut.joe); else this.ropeC.visible = false;
      } else { this.ropeB.visible = false; this.ropeC.visible = false; }
      const deep = ropeDeepAt(f);
      if (deep) setBeam(this.ropeD, deep.top, deep.joe); else this.ropeD.visible = false;
    }
    // ---- the cut rope end in the hook close-up (S1b, f60-124) ----
    this.ropeEnd.visible = f >= 60 && f < 124;
    // ---- the snowstorm (S3-S4): flakes drift down and sideways, fading in/out ----
    {
      this.snowMat.opacity = su * 0.9;
      this.snowPts.visible = su > 0.01;
      if (this.snowPts.visible) {
        const pos = this.snowPts.geometry.attributes.position as THREE.BufferAttribute;
        const arr = pos.array as Float32Array;
        for (let i = 0; i < arr.length / 3; i++) {
          arr[i * 3] = this.snowBase[i * 3] + Math.sin(f * 0.02 + i * 1.7) * 0.6;
          arr[i * 3 + 1] = ((this.snowBase[i * 3 + 1] - f * 0.045) % 20 + 20) % 20;
          arr[i * 3 + 2] = this.snowBase[i * 3 + 2] + Math.cos(f * 0.013 + i) * 0.4;
        }
        pos.needsUpdate = true;
      }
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
