// Desmond Doss — EASY-RENDER version (DesmondDossEasy, 720x1280, 30 fps, 2078 frames).
// The Maeda Escarpment ("Hacksaw Ridge"), Okinawa: a limestone cliff wall with a
// grassy top plateau (y=10) and a dirt base (y=0) with the medic tent + stretcher
// rows + ceremony clearing; the stone well (bucket analogy cutaway); the dirt
// gully ramp the platoon retreats down; sandbags, ruined bare trees, Okinawa
// village huts, smoke columns, distant hills.
// No DOF, no bloom, MSAA 0, shadow map 1024.
// Doss works on the top near the edge (dossAt in story.ts); the rope lowering
// point is (0.8, 2); the wounded man descends y 9.5 -> 0.6; the well bucket
// descends in the cutaways; shell bursts flash on the plateau.
// Anti-flicker: dirt patches / grass tufts sit 0.05-0.1 m above their ground,
// never coplanar; bursts and smoke animate over 5-30 f (no pop-in anywhere).
// Morning blue sky (shots 1-7); the callback (S8) turns golden hour.
// Camera safety (Video 17 lesson): every ruined-tree trunk stands >= 5 m from
// every camera path — enforced at build time by camClear() (every camera,
// every 3 f) and verified by ~/workspace/cartoon-shorts-10/desmond-doss/check-clearance.py.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Batch, V, lam, buildRidge, stretcherGroup, addRuinedTree } from "./build";
import { ctex, woodHD, ropeHD } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, SHOTS, camAt, V3, smooth, clamp01, ShotDef, TOP_Y,
  dragAt, loweredAt, bucketAt, burstAt, ROPE_X, ROPE_Z, WELL_X, WELL_Z, BUCKET, BUCKET2, LORD, NECK } from "./story";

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

type Mats = Record<string, THREE.Material>;

/** one ruined bare tree: leaning trunk + 3 bare branches, merged into the
 *  given batch. No leaves — the ridge was shelled bare. */
function addTree(bTrunk: THREE.BufferGeometry[], x: number, z: number, h: number, y0: number, seed: number) {
  addRuinedTree(bTrunk, x, z, h, y0, seed);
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
 *  look target). The ray test is 3D, not 2D. Mirrors check-clearance.py. */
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

/** ruined-tree positions (x, z, height, base y): on the plateau, away from the
 *  action; enforced by camClear at build time. */
export const TREE_POS: [number, number, number, number][] = [
  [-40, -20, 6, TOP_Y], [-44, 8, 7, TOP_Y], [-36, 18, 6, TOP_Y], [-48, -8, 7, TOP_Y],
  [-20, 30, 6, TOP_Y], [-52, 22, 6, TOP_Y], [30, -24, 6, 0], [40, 18, 7, 0], [52, -10, 6, 0],
];
/** smoke column bases on the plateau (x, z, height). */
export const SMOKE_POS: [number, number, number][] = [
  [-20, -14, 14], [-14, 8, 12], [-26, 2, 15], [24, -18, 12], [36, 14, 13],
];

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
  private smokePuffs: THREE.Mesh[] = [];
  private haze: THREE.Mesh[] = [];
  private burstFlash: THREE.Mesh; private burstSmoke: THREE.Mesh; private burstDust: THREE.Mesh;
  private rope: THREE.Mesh; private wellRope: THREE.Mesh;
  private bucket: THREE.Mesh;
  private dragStretcher: THREE.Group;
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

    // ---- static world: the ridge (cliff, plateau, base, well, tent, stretchers) ----
    {
      const rays = CAM_SAMPLES.map((c) => {
        const d = new THREE.Vector3(c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]);
        const len = d.length() + 5;
        return { o: new THREE.Vector3(...c.pos), d: d.normalize(), len, core: true };
      });
      buildRidge(R, {}, rays);
    }

    // ---- ruined bare trees (camClear-enforced) ----
    {
      const trunks: THREE.BufferGeometry[] = [];
      let placed = 0, skipped = 0;
      TREE_POS.forEach(([x, z, h, y0], i) => {
        if (!camClear(x, z, h)) { skipped++; return; }
        addTree(trunks, x, z, h, y0, i * 1.7 + 1);
        placed++;
      });
      void placed; void skipped;
      if (trunks.length === 0) { R.add(new THREE.Group()); }
      else {
        const trunkMat = twoTone(new THREE.MeshLambertMaterial({ color: "#5a4632" }), 0.15);
        const tm = new THREE.Mesh(mergeGeometries(trunks)!, trunkMat);
        tm.castShadow = true; tm.receiveShadow = true;
        R.add(tm);
      }
    }

    // ---- smoke columns: grey puffs rising from the plateau + base ----
    {
      const smokeMat = new THREE.MeshLambertMaterial({ color: "#8a8a86", transparent: true, opacity: 0.75 });
      for (let i = 0; i < 15; i++) {
        const [sx, sz, sh] = SMOKE_POS[i % SMOKE_POS.length];
        // SUN KINK: smoke is a language — some columns are black burning
        // smoke, some are grey dust; never one flat grey for everything
        const puff = new THREE.Mesh(new THREE.SphereGeometry(0.7, 8, 6),
          smokeMat.clone());
        (puff.material as THREE.MeshLambertMaterial).color.set(i % 3 === 0 ? "#3f3d3a" : "#8a8a86");
        puff.position.set(sx, TOP_Y + (i % 3) * 2.5, sz);
        puff.layers.set(NOINK);
        this.smokePuffs.push(puff);
        R.add(puff);
        void sh;
      }
    }
    // ---- SUN KINK: dust haze — big soft tan veils drifting over the plateau
    // and the base, for layered atmospheric depth (foreground/mid/background)
    for (let i = 0; i < 4; i++) {
      const [hx, hy, hz, hr] = [[-25, 12, 10, 9], [10, 11.5, -15, 8], [25, 2, 8, 10], [-15, 2.5, -20, 8]][i] as [number, number, number, number];
      const veil = new THREE.Mesh(new THREE.SphereGeometry(hr, 12, 8),
        new THREE.MeshBasicMaterial({ color: "#d8c8a8", transparent: true, opacity: 0.09, depthWrite: false }));
      veil.position.set(hx, hy, hz);
      veil.scale.y = 0.35;
      veil.layers.set(NOINK);
      veil.frustumCulled = false;
      this.haze.push(veil);
      R.add(veil);
    }
    // ---- shell burst: one orange flash + one smoke ball, repositioned per frame ----
    {
      this.burstFlash = new THREE.Mesh(new THREE.SphereGeometry(1.1, 10, 8),
        new THREE.MeshBasicMaterial({ color: "#ff9a3c", transparent: true, opacity: 0 }));
      this.burstFlash.layers.set(NOINK);
      R.add(this.burstFlash);
      this.burstSmoke = new THREE.Mesh(new THREE.SphereGeometry(1.4, 10, 8),
        new THREE.MeshLambertMaterial({ color: "#35322f", transparent: true, opacity: 0 }));
      this.burstSmoke.layers.set(NOINK);
      R.add(this.burstSmoke);
      // SUN KINK: a shell burst is flash + fireball + BLACK smoke + brown dust
      // + debris — never a single grey puff
      this.burstDust = new THREE.Mesh(new THREE.SphereGeometry(1.2, 10, 8),
        new THREE.MeshLambertMaterial({ color: "#8a6a4a", transparent: true, opacity: 0 }));
      this.burstDust.layers.set(NOINK);
      R.add(this.burstDust);
    }
    // ---- the lowering rope: a thick rope from the cliff edge down the face
    // (positioned + stretched every frame to the lowered man) ----
    this.rope = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 0.09),
      twoTone(new THREE.MeshLambertMaterial({ map: ropeHD() }), 0.15));  // SUN KINK: twisted rope strands
    this.rope.layers.set(NOINK);
    R.add(this.rope);
    // ---- the well rope: thin rope from the well crossbar to the bucket ----
    this.wellRope = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 0.04),
      twoTone(new THREE.MeshLambertMaterial({ map: ropeHD() }), 0.15));  // SUN KINK: twisted rope strands
    this.wellRope.layers.set(NOINK);
    R.add(this.wellRope);
    // ---- the well bucket: wooden bucket (moves down in the cutaways) ----
    this.bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.3, 10),
      twoTone(new THREE.MeshLambertMaterial({ map: woodHD() }), 0.15));  // SUN KINK: wooden bucket, grain visible in the cutaway
    this.bucket.layers.set(NOINK);
    R.add(this.bucket);
    // ---- the dragged stretcher (moves with Doss in S1/S4a) ----
    this.dragStretcher = stretcherGroup();
    this.dragStretcher.traverse((o) => o.layers.set(NOINK));
    this.dragStretcher.frustumCulled = false;
    R.add(this.dragStretcher);
    void M; void hh;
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
    // Morning blue sky (shots 1-7); the callback (8) keeps the golden sky.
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
    // ---- shell bursts on the plateau (fade in/out, never a pop) ----
    {
      const bu = burstAt(f);
      this.burstFlash.visible = bu.alpha > 0.01;
      this.burstSmoke.visible = bu.alpha > 0.01;
      this.burstDust.visible = bu.alpha > 0.01;
      if (bu.alpha > 0.01) {
        this.burstFlash.position.set(bu.pos[0], bu.pos[1] + 0.6, bu.pos[2]);
        this.burstFlash.scale.setScalar(0.6 + bu.alpha * 0.8);
        (this.burstFlash.material as THREE.MeshBasicMaterial).opacity = bu.alpha * 0.9;
        this.burstSmoke.position.set(bu.pos[0], bu.pos[1] + 1.4, bu.pos[2]);
        this.burstSmoke.scale.setScalar(0.8 + (1 - bu.alpha) * 1.6);
        (this.burstSmoke.material as THREE.MeshLambertMaterial).opacity = bu.alpha * 0.75;
        this.burstDust.position.set(bu.pos[0], bu.pos[1] + 0.4, bu.pos[2]);
        this.burstDust.scale.setScalar(1.0 + (1 - bu.alpha) * 2.2);
        (this.burstDust.material as THREE.MeshLambertMaterial).opacity = bu.alpha * 0.55;
      }
    }
    // ---- smoke columns drift up slowly, swaying gently ----
    this.smokePuffs.forEach((puff, i) => {
      const base = SMOKE_POS[i % SMOKE_POS.length];
      const u = ((f * 0.002 + i * 0.13) % 1);
      puff.position.set(base[0] + Math.sin(f * 0.01 + i) * 0.8, TOP_Y + u * 6, base[1] + Math.cos(f * 0.008 + i * 0.7) * 0.6);
      puff.scale.set(0.5 + u * 0.7, (0.5 + u * 0.7) * 1.3, 0.5 + u * 0.7);  // SUN KINK: columns, not balloons // V5: smaller puffs — v4 ridge.jpg showed one as a giant grey balloon ellipse
      (puff.material as THREE.MeshLambertMaterial).opacity = 0.45 * (1 - u * 0.5);
    });
    // ---- dust haze drifts slowly sideways, breathing with the wind ----
    this.haze.forEach((veil, i) => {
      veil.position.x += Math.sin(f * 0.0015 + i * 2.1) * 0.004;
      (veil.material as THREE.MeshBasicMaterial).opacity = 0.07 + 0.03 * Math.sin(f * 0.004 + i * 1.7);
    });
    // ---- the lowering rope: from the edge (ROPE_X, TOP_Y) down the face to
    // the lowered man; visible only while a lowering is in progress ----
    {
      const l = loweredAt(f);
      this.rope.visible = l.visible;
      if (l.visible) {
        const topY = TOP_Y, botY = l.y + 0.9;
        // skill A follow-through: the rope LEANS with the swaying man (tilt =
        // atan2 of the lateral sway over the vertical drop), pivoting at the edge
        const dz = l.z - ROPE_Z, dy = topY - botY, len = Math.hypot(dy, dz);
        this.rope.position.set(ROPE_X, (topY + botY) / 2, (ROPE_Z + l.z) / 2);
        this.rope.scale.set(0.09, Math.max(0.1, len), 1);  // BoxGeometry(1,1,0.09): scale.x must be the rope width, not 1 (was a 1 m yellow panel)
        this.rope.rotation.x = Math.atan2(dz, dy);
      }
    }
    // ---- the well bucket + its rope (cutaways only) ----
    {
      const bk = bucketAt(f);
      this.bucket.visible = bk.visible;
      this.wellRope.visible = bk.visible;
      if (bk.visible) {
        this.bucket.position.set(bk.x, bk.y, bk.z);
        const topY = TOP_Y + 2.27, botY = bk.y + 0.15;
        this.wellRope.position.set(WELL_X, (topY + botY) / 2, WELL_Z);
        this.wellRope.scale.set(0.04, Math.max(0.1, topY - botY), 1);  // BoxGeometry(1,1,0.04): scale.x must be the rope width, not 1
      }
    }
    // ---- the dragged stretcher follows Doss (S1, S4a) ----
    {
      const s = dragAt(f);
      this.dragStretcher.visible = s.visible;
      if (s.visible) {
        this.dragStretcher.position.set(s.x, s.y + 0.06, s.z);
        this.dragStretcher.rotation.y = 0;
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
    void tau; void smooth; void clamp01; void BUCKET; void BUCKET2; void LORD; void NECK;
    return focus;
  }
}
