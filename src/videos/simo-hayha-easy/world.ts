// Simo Häyhä — EASY-RENDER version (SimoHayhaEasy, 720x1280, 30 fps, 1924 frames).
// Winter War, Finland 1939-40: a snow field in the Kollaa forest (round-canopy
// pines with white snow caps, Finnish log cabins with snow roofs, the frozen
// Kollaa river strip, the field hospital tent, the deer clearing, Simo's
// snowbank) and rounded white hills ringing the horizon. MANY snowy pines,
// snow drifts, rocks with snow caps, clouds. No DOF, no bloom, MSAA 0, shadow
// map 1024. Simo walks the ski trail (simoWalk in story.ts); muzzle flashes +
// artillery snow bursts are world fx. Morning pale winter light (silver, shots
// 1-7); the callback (S8) turns golden hour.
// Anti-flicker: drifts / rocks / tracks sit 0.04-0.1 m above the ground plane,
// never coplanar; flashes and bursts fade in/out (no pop-in anywhere).
// Camera safety (Video 17 lesson): every tree trunk stands >= 5 m from every
// camera path — enforced at build time by camClear() (every camera, every 3 f)
// and verified by ~/workspace/cartoon-shorts-10/simo-hayha/check-clearance.py.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Batch, V, lam, house, setSight, quad, boxGeo } from "./build";
import { ctex } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, SHOTS, camAt, V3, smooth, clamp01, ShotDef,
  muzzleAt, burstAt, simoAt, RIVER_X0, RIVER_X1, FARMHOUSE, HOSPITAL, DEER_CLEAR, BANK,
  HOW, INVISIBLE, MARCH, KILLS } from "./story";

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
/** snow texture: white with pale blue drifts + tiny sparkles (railroad rule: texture per object, never flat colour) */
const snowTex = () => ctex("snowHD", 512, 512, (g, r) => {
  g.fillStyle = "#eef2f8"; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 90; k++) {
    const x = r() * 512, y = r() * 512, rx = 20 + r() * 70, ry = 12 + r() * 40;
    g.fillStyle = ["#d3deef", "#ccd9ec", "#f4f7fc", "#c4d2e6"][Math.floor(r() * 4)];
    g.globalAlpha = 0.4 + r() * 0.35;
    g.beginPath(); g.ellipse(x, y, rx, ry, r() * 3, 0, Math.PI * 2); g.fill();
  }
  g.globalAlpha = 1;
  for (let k = 0; k < 400; k++) {
    g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.9)" : "rgba(190,205,230,0.5)";
    g.fillRect(r() * 512, r() * 512, 1.5, 1.5);
  }
});
/** frozen river ice: pale blue with white cracks + glints */
const iceTex = () => ctex("iceHD", 512, 512, (g, r) => {
  g.fillStyle = "#bcd8e8"; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 60; k++) {
    g.fillStyle = ["#a8c8de", "#c8deee", "#9dbfd8"][Math.floor(r() * 3)];
    g.globalAlpha = 0.3 + r() * 0.3;
    const x = r() * 512, y = r() * 512;
    g.beginPath(); g.ellipse(x, y, 20 + r() * 60, 10 + r() * 30, r() * 3, 0, Math.PI * 2); g.fill();
  }
  g.globalAlpha = 1; g.strokeStyle = "rgba(255,255,255,0.75)"; g.lineWidth = 2;
  for (let k = 0; k < 14; k++) {
    g.beginPath(); let x = r() * 512, y = r() * 512; g.moveTo(x, y);
    for (let s = 0; s < 4; s++) { x += (r() - 0.5) * 120; y += (r() - 0.5) * 120; g.lineTo(x, y); }
    g.stroke();
  }
});
/** ski track: two parallel ski lines + footprints down the middle */
const trackTex = () => ctex("trackHD", 128, 512, (g) => {
  g.fillStyle = "#dfe8f4"; g.fillRect(0, 0, 128, 512);
  g.fillStyle = "#b9c9de";
  g.fillRect(30, 0, 7, 512); g.fillRect(91, 0, 7, 512);
  g.fillStyle = "rgba(140,160,190,0.55)";
  for (let y = 12; y < 512; y += 34) { g.beginPath(); g.ellipse(64, y, 9, 6, 0, 0, Math.PI * 2); g.fill(); }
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

/** one cartoon pine: tapered trunk + 4 ROUND sphere canopy lobes + white snow
 *  caps on every lobe, merged into the given batches. Round canopies (never
 *  cones) — Kualitas Referensi, Video Es Puter. */
function addTree(bTrunk: THREE.BufferGeometry[], bLeaf: THREE.BufferGeometry[], bSnow: THREE.BufferGeometry[], x: number, z: number, h: number, seed: number) {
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
    const cap = new THREE.SphereGeometry(lr * 0.82, 12, 8);
    cap.applyMatrix4(new THREE.Matrix4().compose(
      new THREE.Vector3(x + lx, ly + lr * 0.42, z + lz), new THREE.Quaternion(), new THREE.Vector3(1, 0.55, 1)));
    bSnow.push(cap);
  }
  void r1;
}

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
  private fog = new THREE.Fog("#dfe6f2", 25, 600);
  private sunDisc: THREE.Sprite; private sunHalo: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private clouds: THREE.Mesh[] = [];
  private birds: { g: THREE.Group; wl: THREE.Mesh; wr: THREE.Mesh; r: number; y: number; a0: number }[] = [];
  private flashMesh: THREE.Mesh;
  private burstMeshes: THREE.Mesh[] = [];
  private tent: THREE.Group; private bed: THREE.Group; private stretcher: THREE.Group;
  private deer: THREE.Group; private deerHead: THREE.Group;
  private dummy = new THREE.Object3D();
  private frustum = new THREE.Frustum();
  private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph = new THREE.Sphere();

  constructor() {
    const R = this.root, M: Mats = {};
    // ---- sight rays for house/prop culling (build.ts inTheWay) ----
    // Simo passes NO sight rays (setSight([])): the three cabins are hand-placed
    // and the S2a/S2b cameras look AT / THROUGH the hero cabin, so inTheWay would
    // cull it — render 1 proved it (the cabin vanished; only its separately added
    // roof snow caps rendered, floating in mid-air as the grey slab in S2a and the
    // black diagonal line in S2b). Trees use camClear (separate, below), not this.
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
    this.hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 1.3);
    this.sun = new THREE.DirectionalLight("#c8d4ff", 1.2);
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

    // ---- static world: snow ground, ski track, frozen river ----
    const b = new Batch();
    M.ground = lam("shGround", () => ({ map: snowTex() }));
    M.ice = lam("shIce", () => ({ map: iceTex() }));
    M.track = lam("shTrack", () => ({ map: trackTex() }));
    M.snowbank = lam("shBank", () => ({ color: "#f4f7fc" }));
    b.add(quadUp(-140, 140, -140, 120, 40, 60), M.ground); // the snow field y=0
    b.add(quadUp(RIVER_X0, RIVER_X1, -26, 40, 2, 8, 0.07), M.ice); // frozen Kollaa river, raised 0.07
    b.add(quadUp(RIVER_X0 - 2, RIVER_X0, -26, 40, 1, 8, 0.04), M.snowbank); // west river bank, raised 0.04
    b.add(quadUp(RIVER_X1, RIVER_X1 + 2, -26, 40, 1, 8, 0.04), M.snowbank); // east river bank, raised 0.04
    // the ski track: farmhouse front -> snowbank, a rotated plane with ski lines, raised 0.04
    {
      const track = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 30), M.track);
      track.rotation.set(-Math.PI / 2, 0, Math.atan2(16, -25));
      track.position.set(-8, 0.04, 6.5);
      track.receiveShadow = true;
      R.add(track);
    }
    // Simo's snowbank mound (he hides behind it; the low cameras see only his
    // head + rifle above it) + the deer-clearing mound + scattered drifts
    {
      const parts: THREE.BufferGeometry[] = [];
      const mound = (x: number, z: number, r: number, sy: number) => {
        const s = new THREE.SphereGeometry(r, 16, 12);
        s.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.02, z), new THREE.Quaternion(), new THREE.Vector3(1, sy, 1)));
        parts.push(s);
      };
      mound(BANK[0], -5.0, 1.7, 0.55); // Simo's bank, in front of him (camera side)
      mound(DEER_CLEAR[0], -19, 1.5, 0.5); // the hunter's bank in the cutaway
      let seed = 23;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let i = 0; i < 10; i++) { // scattered drifts
        const x = -50 + rnd() * 100, z = -30 + rnd() * 60;
        if (Math.hypot(x, z + 6) < 6 || Math.hypot(x + 16, z - 14) < 8) continue;
        mound(x, z, 1 + rnd() * 1.6, 0.4 + rnd() * 0.2);
      }
      const mounds = new THREE.Mesh(mergeGeometries(parts)!, twoTone(new THREE.MeshLambertMaterial({ color: "#f4f7fc" }), 0.15));
      mounds.castShadow = mounds.receiveShadow = true;
      R.add(mounds);
    }
    b.build(R);

    // ---- the village: 3 Finnish log cabins (house() from build.ts) ----
    {
      const hb = new Batch();
      house(hb, FARMHOUSE[0], FARMHOUSE[2], -0.4, 7, 6, 3.2, 1); // hero cabin, ochre timber
      house(hb, -26, 22, 0.3, 6, 5, 3.0, 4); // straw ochre
      house(hb, -6, 24, -0.9, 6, 5, 3.0, 3); // cream timber frame
      hb.build(R);
      // snow caps on the hero cabin roof: white quads just above the roof planes
      const sb = new Batch();
      const snowM = lam("shRoofSnow", () => ({ color: "#f6f9fd" }));
      const hw = 3.5, hd = 3, hgt = 3.2, rh = 6 * 0.42, o = 0.35;
      const m = new THREE.Matrix4().makeRotationY(-0.4).setPosition(FARMHOUSE[0], 0, FARMHOUSE[2]);
      sb.add(quad(V(-hw - o, hgt - 0.17, hd + o), V(hw + o, hgt - 0.17, hd + o), V(hw + o, hgt + rh + 0.08, 0), V(-hw - o, hgt + rh + 0.08, 0)), snowM, m);
      sb.add(quad(V(hw + o, hgt - 0.17, -hd - o), V(-hw - o, hgt - 0.17, -hd - o), V(-hw - o, hgt + rh + 0.08, 0), V(hw + o, hgt + rh + 0.08, 0)), snowM, m);
      sb.build(R);
    }

    // ---- trees: MANY snowy pines, round sphere canopies + white snow caps ----
    {
      const trunks: THREE.BufferGeometry[] = [], leaves: THREE.BufferGeometry[] = [], snow: THREE.BufferGeometry[] = [];
      let seed = 17;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const keepOut = (x: number, z: number) =>
        (x > RIVER_X0 - 4 && x < RIVER_X1 + 4) || // the frozen river + banks
        (x > -2 && x < 2 && z > -8 && z < 16) || // the ski track
        (x > -30 && x < -2 && z > 10 && z < 28) || // the village clearing
        Math.hypot(x + 14, z + 20) < 6 || // the deer clearing
        Math.hypot(x + 20, z + 16) < 6 || // the hospital tent
        (x > -4 && x < 14 && z > -20 && z < 4) || // Simo's snowbank + the Soviet line of fire
        (x > -18 && x < -11 && z > -32 && z < -23) || // S6a's right edge: a north tree at (-17.5,-30.8) filled the corner (render 1)
        Math.hypot(x - 6, z - 8) < 6; // the golden-trail clearing (S8)
      const tryTree = (x: number, z: number, h: number, i: number) => {
        if (keepOut(x, z)) return false;
        if (!camClear(x, z, h)) return false;
        addTree(trunks, leaves, snow, x, z, h, i * 1.7 + 1);
        return true;
      };
      let placed = 0;
      for (let i = 0; i < 60 && placed < 24; i++) { // west forest
        const x = -70 + rnd() * 45, z = -20 + rnd() * 55;
        if (tryTree(x, z, 10 + rnd() * 5, i)) placed++;
      }
      placed = 0;
      for (let i = 0; i < 60 && placed < 20; i++) { // east forest (between the trail and the river)
        const x = 20 + rnd() * 12, z = -18 + rnd() * 55;
        if (tryTree(x, z, 10 + rnd() * 5, i + 100)) placed++;
      }
      placed = 0;
      for (let i = 0; i < 50 && placed < 16; i++) { // south edge
        const x = -60 + rnd() * 120, z = 28 + rnd() * 20;
        if (tryTree(x, z, 9 + rnd() * 4, i + 200)) placed++;
      }
      placed = 0;
      for (let i = 0; i < 40 && placed < 12; i++) { // far tree line
        const a = (i / 40) * Math.PI * 2;
        if (tryTree(Math.cos(a) * (85 + rnd() * 15), -20 + Math.sin(a) * 90, 11 + rnd() * 4, i + 300)) placed++;
      }
      placed = 0;
      for (let i = 0; i < 30 && placed < 10; i++) { // north tree line behind the snowbank:
        // the S1/S3/S4 close-ups look north into a white void without it (QA stills)
        const x = -18 + rnd() * 36, z = -32 + rnd() * 8;
        if (tryTree(x, z, 10 + rnd() * 4, i + 400)) placed++;
      }
      const trunkMat = twoTone(new THREE.MeshLambertMaterial({ color: "#6a4a34" }), 0.15);
      const leafMat = twoTone(new THREE.MeshLambertMaterial({ color: "#2a5a2a" }), 0.15);
      const snowMat = twoTone(new THREE.MeshLambertMaterial({ color: "#f2f6fb" }), 0.15);
      const tm = new THREE.Mesh(mergeGeometries(trunks)!, trunkMat);
      const lm = new THREE.Mesh(mergeGeometries(leaves)!, leafMat);
      const sm = new THREE.Mesh(mergeGeometries(snow)!, snowMat);
      tm.castShadow = lm.castShadow = sm.castShadow = true;
      tm.receiveShadow = lm.receiveShadow = sm.receiveShadow = true;
      R.add(tm, lm, sm);
    }

    // ---- rocks: grey flattened boulders with snow caps, raised 0.06 ----
    {
      const parts: THREE.BufferGeometry[] = [], caps: THREE.BufferGeometry[] = [];
      let seed = 41;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const rock = (x: number, z: number) => {
        const r = 0.3 + rnd() * 0.4;
        const s = new THREE.SphereGeometry(r, 10, 8);
        s.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.06, z), new THREE.Quaternion(), new THREE.Vector3(1, 0.55, 1)));
        parts.push(s);
        const c = new THREE.SphereGeometry(r * 0.8, 10, 8);
        c.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.06 + r * 0.32, z), new THREE.Quaternion(), new THREE.Vector3(1, 0.45, 1)));
        caps.push(c);
      };
      for (let i = 0; i < 12; i++) rock(-60 + rnd() * 120, -20 + rnd() * 50); // forest rocks
      for (let i = 0; i < 8; i++) rock((rnd() < 0.5 ? RIVER_X0 - 3 : RIVER_X1 + 3) + (rnd() - 0.5) * 2, -20 + rnd() * 55); // river-bank rocks
      for (let i = 0; i < 6; i++) rock(-30 + rnd() * 50, 26 + rnd() * 18); // south rocks
      const rockMat = twoTone(new THREE.MeshLambertMaterial({ color: "#8a8a86" }), 0.15);
      const capMat = twoTone(new THREE.MeshLambertMaterial({ color: "#f2f6fb" }), 0.15);
      const rocks = new THREE.Mesh(mergeGeometries(parts)!, rockMat);
      const snowcaps = new THREE.Mesh(mergeGeometries(caps)!, capMat);
      rocks.castShadow = rocks.receiveShadow = true; snowcaps.receiveShadow = true;
      R.add(rocks, snowcaps);
    }

    // ---- snow-covered bushes (dark green spheres + white caps) ----
    {
      const bushParts: THREE.BufferGeometry[] = [], capParts: THREE.BufferGeometry[] = [];
      let seed = 61;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let i = 0; i < 16; i++) {
        const x = -50 + rnd() * 100, z = -20 + rnd() * 50;
        if (x > RIVER_X0 - 4 && x < RIVER_X1 + 4) continue;
        if (Math.hypot(x, z + 6) < 6) continue;
        const r = 0.5 + rnd() * 0.5;
        const s = new THREE.SphereGeometry(r, 10, 8);
        s.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.06, z), new THREE.Quaternion(), new THREE.Vector3(1, 0.6, 1)));
        bushParts.push(s);
        const c = new THREE.SphereGeometry(r * 0.8, 10, 8);
        c.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.06 + r * 0.35, z), new THREE.Quaternion(), new THREE.Vector3(1, 0.45, 1)));
        capParts.push(c);
      }
      const bushMat = twoTone(new THREE.MeshLambertMaterial({ color: "#2f5a2e" }), 0.15);
      const capMat = twoTone(new THREE.MeshLambertMaterial({ color: "#f2f6fb" }), 0.15);
      const bushes = new THREE.Mesh(mergeGeometries(bushParts)!, bushMat);
      const caps = new THREE.Mesh(mergeGeometries(capParts)!, capMat);
      bushes.castShadow = bushes.receiveShadow = true;
      R.add(bushes, caps);
    }

    // ---- distant rounded white hills ringing the horizon ----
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
      const hillMat = twoTone(new THREE.MeshLambertMaterial({ color: "#dfe8f4" }), 0.15);
      const hills = new THREE.Mesh(mergeGeometries(parts)!, hillMat);
      R.add(hills);
    }

    // ---- small birds circling in the day sky ----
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

    // ---- the field hospital tent (open toward the S5 cameras) + the bed ----
    {
      const tent = new THREE.Group();
      const canvasM = twoTone(new THREE.MeshLambertMaterial({ color: "#f0ede4" }), 0.15);
      const poleM = twoTone(new THREE.MeshLambertMaterial({ color: "#6a4a34" }), 0.15);
      // back wall (west), ONE side wall (south); NO front wall (open to +x, where
      // the S5 cameras sit) and NO north side wall (the S5 cameras look from the
      // northeast — a north wall filled the whole frame in the first QA stills)
      const back = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 2.2), canvasM);
      back.position.set(-2.2, 1.1, 0); back.rotation.y = Math.PI / 2;
      const side1 = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 2.2), canvasM);
      side1.position.set(0, 1.1, -2.2);
      const roof = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 3.2), canvasM);
      roof.rotation.set(Math.PI / 2 - 0.5, 0, 0); roof.position.set(0, 2.6, 0);
      const roof2 = roof.clone(); roof2.rotation.set(Math.PI / 2 + 0.5, 0, 0); roof2.position.set(0, 2.6, 0);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.5, 6), poleM);
      // in the tent's back corner, NOT the centre: render 1 had the centre pole
      // running vertically through Simo's face in S5a
      pole.position.set(-2.0, 1.25, -2.0);
      // a red cross on the roof, readable in 1 second
      const crossM = new THREE.MeshBasicMaterial({ color: "#c8323a", fog: false });
      const ch1 = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.02, 0.2), crossM); ch1.position.set(0, 3.05, 0);
      const ch2 = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.02, 0.7), crossM); ch2.position.set(0, 3.05, 0);
      tent.add(back, side1, roof, roof2, pole, ch1, ch2);
      tent.position.set(HOSPITAL[0], 0, HOSPITAL[2]);
      tent.traverse((o) => o.layers.set(NOINK));
      this.tent = tent; R.add(tent);
      // the bed: frame + white blanket + pillow, inside the tent near the opening
      const bed = new THREE.Group();
      const woodM = twoTone(new THREE.MeshLambertMaterial({ color: "#6a4a34" }), 0.15);
      const sheetM = twoTone(new THREE.MeshLambertMaterial({ color: "#f7f4ec" }), 0.15);
      const frame = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.35, 0.9), woodM); frame.position.y = 0.3;
      const sheet = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.18, 0.85), sheetM); sheet.position.y = 0.55;
      const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.16, 0.7), sheetM); pillow.position.set(-0.75, 0.68, 0);
      bed.add(frame, sheet, pillow);
      bed.position.set(HOSPITAL[0] + 0.2, 0, HOSPITAL[2]);
      bed.traverse((o) => o.layers.set(NOINK));
      this.bed = bed; R.add(bed);
    }

    // ---- the stretcher (S4c only): two poles + canvas, lying in the snow ----
    {
      const st = new THREE.Group();
      const poleM = twoTone(new THREE.MeshLambertMaterial({ color: "#6a4a34" }), 0.15);
      const canvasM = twoTone(new THREE.MeshLambertMaterial({ color: "#d9c9a0" }), 0.15);
      for (const dz of [-0.45, 0.45]) {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.2, 6), poleM);
        pole.rotation.z = Math.PI / 2; pole.position.set(0, 0.15, dz);
        st.add(pole);
      }
      const canvas = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.06, 0.9), canvasM);
      canvas.position.y = 0.15; st.add(canvas);
      st.position.set(1.6, 0, -4.2);
      st.traverse((o) => o.layers.set(NOINK));
      this.stretcher = st; R.add(st);
    }

    // ---- the deer (S6a cutaway only): brown body + neck + head + legs + antlers ----
    {
      const deer = new THREE.Group();
      const coatM = twoTone(new THREE.MeshLambertMaterial({ color: "#7a5a3c" }), 0.15);
      const darkM = twoTone(new THREE.MeshLambertMaterial({ color: "#4a3524" }), 0.15);
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.55, 14, 10), coatM);
      body.scale.set(1.6, 0.9, 0.8); body.position.y = 1.05;
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 0.7, 8), coatM);
      neck.position.set(0.75, 1.45, 0); neck.rotation.z = -0.5;
      const head = new THREE.Group();
      const skull = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), coatM);
      skull.scale.set(1.4, 0.9, 0.8);
      const snout = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.16, 0.2), darkM);
      snout.position.set(0.28, -0.05, 0);
      const ant1 = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.5, 6), darkM);
      ant1.position.set(-0.05, 0.3, 0.12); ant1.rotation.z = 0.4;
      const ant2 = ant1.clone(); ant2.position.z = -0.12;
      // a forward tine on each antler so they read as branching antlers, not antennae
      const tine1 = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.3, 6), darkM);
      tine1.position.set(0.08, 0.38, 0.12); tine1.rotation.z = -0.9;
      const tine2 = tine1.clone(); tine2.position.z = -0.12;
      head.add(skull, snout, ant1, ant2, tine1, tine2);
      head.position.set(1.05, 1.75, 0);
      for (const [lx, lz] of [[0.6, 0.25], [0.6, -0.25], [-0.6, 0.25], [-0.6, -0.25]]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.9, 6), darkM);
        leg.position.set(lx, 0.45, lz); deer.add(leg);
      }
      deer.add(body, neck, head);
      // the deer stands LEFT of the hunter, side-on to the S6a camera — never
      // directly behind him (round-1 still) and never half out of frame (render 1:
      // at (-19.5,-23) it was cut off at the left edge; (-17.5,-22.5) keeps it whole).
      // Yaw 0.57 = profile facing EAST, toward the hunter: render 2's -2.36 faced
      // it WEST, so the head fell out of frame to the left and only the rear showed.
      deer.position.set(-17.5, 0, -22.5);
      deer.rotation.y = 0.57;
      deer.traverse((o) => o.layers.set(NOINK));
      this.deer = deer; this.deerHead = head; R.add(deer);
    }

    // ---- muzzle flash: a bright sphere at the rifle muzzle (positioned per frame) ----
    {
      const flashMat = new THREE.MeshBasicMaterial({ color: "#fff3b0", transparent: true, opacity: 0, fog: false });
      this.flashMesh = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), flashMat);
      this.flashMesh.layers.set(NOINK);
      this.flashMesh.visible = false;
      R.add(this.flashMesh);
    }
    // ---- artillery snow bursts: low white clouds hugging the ground ----
    // MeshBasicMaterial (unlit) white: render 2's Lambert spheres shaded into
    // solid grey-blue EGGS floating in the air. Flat (y 0.7x), low, soft opacity.
    {
      const burstMat = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0, depthWrite: false });
      for (let i = 0; i < 3; i++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(0.5, 10, 8), burstMat.clone());
        puff.layers.set(NOINK);
        puff.visible = false;
        this.burstMeshes.push(puff);
        R.add(puff);
      }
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
    // ---- sky, fog, sun disc + halo, clouds ----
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
    for (let i = 0; i < this.clouds.length; i++) {
      const m2 = this.clouds[i];
      m2.lookAt(cam.position.x, m2.position.y, cam.position.z);
      m2.visible = true;
      (m2.material as THREE.MeshBasicMaterial).color.set(golden ? "#ffd2a8" : "#fbf8f1");
    }
    // ---- shot-only props: stretcher (S4c), deer (S6a) ----
    this.stretcher.visible = id === 4 && f >= MARCH;
    this.deer.visible = id === 6 && f >= HOW && f < INVISIBLE;
    if (this.deer.visible) {
      // the deer grazes: head bobs down to the snow and back up, slowly
      const u = (Math.sin(f * 0.06) + 1) / 2;
      this.deerHead.rotation.z = -0.35 * u;
      this.deerHead.position.y = 1.75 - 0.35 * u;
    }
    // ---- muzzle flash at Simo's rifle (fade in/out, never a pop) ----
    {
      const mz = muzzleAt(f);
      this.flashMesh.visible = mz.alpha > 0.01;
      if (this.flashMesh.visible) {
        this.flashMesh.position.set(mz.pos[0], mz.pos[1], mz.pos[2]);
        this.flashMesh.scale.setScalar(0.7 + mz.alpha * 0.9);
        (this.flashMesh.material as THREE.MeshBasicMaterial).opacity = mz.alpha * 0.95;
      }
    }
    // ---- artillery snow bursts (S4b): low white clouds hugging the ground ----
    for (let i = 0; i < 3; i++) {
      const b = burstAt(f, i);
      const puff = this.burstMeshes[i];
      puff.visible = b.alpha > 0.01;
      if (puff.visible) {
        puff.position.set(b.pos[0], 0.2 + b.scale * 0.35, b.pos[2]);
        puff.scale.set(b.scale, b.scale * 0.7, b.scale);
        (puff.material as THREE.MeshBasicMaterial).opacity = b.alpha * 0.6;
      }
    }
    // ---- small birds circle in the day sky ----
    const daySky = s.light === "day" || s.light === "golden" || s.light === "silver";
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
    void tau; void smooth; void clamp01; void simoAt;
    return focus;
  }
}
