// KapalShort Merged — EASY-RENDER version (KapalShortMergedEasy, 720x1280, 30 fps, 1792 frames).
// 6 zona dalam satu dunia statis (buildKapalshort): YARD (S1-S2) + BOILER
// (S3, S8) + DECK (S4-S5) + OCEAN (S6-S7) + UNDERWATER (S9) + HARBOR (S10).
// Per-shot set visibility: tiap zona hanya terlihat di shot-nya sendiri
// (pola Video 94) — kamera tidak pernah melihat zona lain.
// TEMPLATE UPGRADE (5 Des 2026, standar wajib): ACES + MSAA 4 + GTAO (N8AO)
// + shadow map 4096 + PMREM environment dari langit. Bloom thr 1,0.
// Anti-flicker: bidang lantai/dinding berjarak 0,05-0,1 m, tidak koplanar;
// fog berubah halus (tidak ada pop-in).
// Ombak laut sinus per-vertex (pola template §1d) + api tungku 2 sinus +
// sebaran batu bara seeded — semua deterministik, tanpa Math.random().
import * as THREE from "three";
import { Batch, V, lam } from "./build";
import { buildKapalshort } from "./buildRandom";
import type { KapalSet } from "./buildRandom";
import { ctex } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, SHOTS, camAt, V3, smooth, clamp01, ShotDef, lightAt,
  fogAt, rainAt, gateOpenAt, flagDropAt, fireAt, flashAt,
  furnaceAt, coalAt, smokeAt, duckAt, gullAt, waveHeightAt, crestAt, troughAt,
  waveMeetAt, oceanPhaseAt, chairFallAt, chairBurnAt, DUCK_N, GULL_N } from "./story";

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

/** deterministic hash in [0, 1) */
const hh = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

/** all camera (pos, look) samples, every 3 f across all shots — computed once. */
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
void CAM_SAMPLES;
void Batch;

type Mats = Record<string, THREE.Material>;

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight; private fill: THREE.DirectionalLight; private rim: THREE.DirectionalLight;
  private fireLight: THREE.PointLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#b8d0ec", 25, 600);
  private sunDisc: THREE.Sprite; private sunHalo: THREE.Sprite;
  private sunCache = new Map<string, THREE.Vector3>();
  private pmrem: THREE.PMREMGenerator | null = null; private envRT: THREE.WebGLRenderTarget | null = null; private envKey = "";
  private clouds: THREE.Mesh[] = [];
  private birds: { g: THREE.Group; wl: THREE.Mesh; wr: THREE.Mesh; r: number; y: number; a0: number }[] = [];
  private set: KapalSet;
  private shafts: THREE.Mesh[] = []; // god-ray cones (day + golden only, follow the camera look point)
  private dust: THREE.Points; private dustMat: THREE.PointsMaterial;
  private dustSeed: { x: number; y: number; z: number; ph: number; sp: number }[] = [];
  private rain: THREE.Mesh[] = [];
  private rainMat: THREE.MeshBasicMaterial;
  private dummy = new THREE.Object3D();
  private frustum = new THREE.Frustum();
  private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph = new THREE.Sphere();

  constructor() {
    const R = this.root, M: Mats = {};
    void M;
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
    this.sun.shadow.mapSize.set(4096, 4096); // TEMPLATE UPGRADE: 4096 shadow map
    this.fill = new THREE.DirectionalLight("#9fb8ff", 0.35);
    this.rim = new THREE.DirectionalLight("#ffb066", 0.5);
    // warm point light — api tungku (S3/S8) atau api furnitur (S5); posisi
    // diatur per shot di update().
    this.fireLight = new THREE.PointLight("#ff7a1a", 0, 18, 1.8);
    this.fireLight.position.set(-30, 2.4, -4);
    R.add(this.hemi, this.sun, this.sun.target, this.fill, this.fill.target, this.rim, this.rim.target, this.fireLight);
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

    // ---- static world: 6 zona kapal (buildKapalshort) ----
    {
      const rays = CAM_SAMPLES.map((c) => {
        const d = new THREE.Vector3(c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]);
        const len = d.length() + 5;
        return { o: new THREE.Vector3(...c.pos), d: d.normalize(), len, core: true };
      });
      this.set = buildKapalshort(R, {}, rays);
    }
    // ---- rain: 60 thin streaks (unused in this video — rainAt is always 0) ----
    this.rainMat = new THREE.MeshBasicMaterial({ color: "#cfd8e8", transparent: true, opacity: 0, depthWrite: false });
    for (let i = 0; i < 60; i++) {
      const streak = new THREE.Mesh(new THREE.BoxGeometry(0.02, 1.4, 0.02), this.rainMat);
      streak.layers.set(NOINK);
      streak.rotation.z = 0.12; // slant: wind-blown rain
      this.rain.push(streak);
      R.add(streak);
    }
    // ---- gulls circling over the ocean + harbor (day + golden) ----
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
    // ---- god rays + dust motes (day + golden only) ----
    {
      const shaftTex = (() => {
        const cv = document.createElement("canvas"); cv.width = 64; cv.height = 256;
        const g = cv.getContext("2d")!;
        const gr = g.createRadialGradient(32, 60, 0, 32, 128, 150);
        gr.addColorStop(0, "rgba(255,240,200,0.9)"); gr.addColorStop(0.5, "rgba(255,240,200,0.35)"); gr.addColorStop(1, "rgba(255,240,200,0)");
        g.fillStyle = gr; g.fillRect(0, 0, 64, 256);
        const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
      })();
      for (let i = 0; i < 3; i++) {
        const cone = new THREE.Mesh(new THREE.ConeGeometry(1.1, 9, 12, 1, true),
          new THREE.MeshBasicMaterial({ map: shaftTex, transparent: true, opacity: 0.08, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
        cone.layers.set(NOINK); cone.frustumCulled = false;
        this.shafts.push(cone); R.add(cone);
      }
    }
    // ---- dust motes: 40 fine specks in a box around the look point ----
    {
      const n = 40, pos = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) {
        this.dustSeed.push({ x: hh(i, 3) * 4 - 2, y: 0.3 + hh(i, 5) * 2.2, z: hh(i, 7) * 4 - 2, ph: hh(i, 11) * Math.PI * 2, sp: 0.5 + hh(i, 13) });
        pos[i * 3] = this.dustSeed[i].x; pos[i * 3 + 1] = this.dustSeed[i].y; pos[i * 3 + 2] = this.dustSeed[i].z;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      const dotTex = (() => {
        const cv = document.createElement("canvas"); cv.width = cv.height = 64;
        const g = cv.getContext("2d")!;
        const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        gr.addColorStop(0, "rgba(255,242,204,1)"); gr.addColorStop(0.4, "rgba(255,242,204,0.5)"); gr.addColorStop(1, "rgba(255,242,204,0)");
        g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
        const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
      })();
      this.dustMat = new THREE.PointsMaterial({ color: "#fff2cc", size: 0.05, map: dotTex, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true, alphaTest: 0.01 });
      this.dust = new THREE.Points(geo, this.dustMat);
      this.dust.layers.set(NOINK); this.dust.frustumCulled = false;
      R.add(this.dust);
    }
  }

  /** camera-relative sun, frozen per shot */
  private shotSun(id: number, s: ShotDef, L: LightPreset) {
    const key = id + ":" + L.az + ":" + L.el;
    let v = this.sunCache.get(key);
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
    this.sunCache.set(key, v);
    return v;
  }

  private actor(i: number) {
    while (this.actors.length <= i) this.actors.push(new Actor(this.root));
    return this.actors[i];
  }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  /** PMREM environment from the sky dome itself (template upgrade: ACES + PMREM). */
  public applySkyEnvironment(renderer: THREE.WebGLRenderer, scene: THREE.Scene, lightKey: string): void {
    if (this.envKey === lightKey && this.envRT) { scene.environment = this.envRT.texture; return; }
    this.pmrem ??= new THREE.PMREMGenerator(renderer);
    const skyScene = new THREE.Scene();
    const dome = this.sky.clone();
    dome.position.set(0, 0, 0);
    dome.layers.set(0);
    skyScene.add(dome);
    this.envRT?.dispose();
    this.envRT = this.pmrem.fromScene(skyScene, 0.04, 0.1, 2000);
    scene.environment = this.envRT.texture;
    this.envKey = lightKey;
  }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = SHOTS[id - 1];
    const light = lightAt(f);
    const tau = s.tau(t);
    const L = LIGHTS[light];
    // ---- camera ----
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.2; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    // MICRO-VIBRATION (kit stickman 2.5D): ±1.8 px deterministic handheld drift
    // — padanan handheld mikro ±0,004 gaya kamera template (dua sinus beda
    // frekuensi, sangat halus, kamera terasa hidup tapi tidak goyang).
    {
      const pxW = 2 * dist * Math.tan((c.fov * Math.PI / 180) / 2) / 1280;
      const amp = 1.8 * pxW;
      const nx = Math.sin(f * 0.11) * 0.6 + Math.sin(f * 0.023 + 1.7) * 0.4;
      const ny = Math.sin(f * 0.09 + 2.1) * 0.6 + Math.sin(f * 0.031 + 0.4) * 0.4;
      const rgt = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
      const upv = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 1);
      cam.position.addScaledVector(rgt, nx * amp).addScaledVector(upv, ny * amp);
      cam.updateMatrixWorld();
    }
    cam.layers.enable(NOINK);
    // ---- light rig ----
    const K = LOOK[light], sunDir = this.shotSun(id, s, L);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    const Rr = THREE.MathUtils.clamp(dist * 1.15 + 7, 12, 95);
    this.sun.position.copy(focus).addScaledVector(sunDir, 220); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 480; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    this.v.subVectors(focus, cam.position).normalize();
    this.fill.position.copy(cam.position); this.fill.target.position.copy(focus);
    this.fill.intensity = 0.3;
    this.rim.position.copy(focus).addScaledVector(this.v, 150); this.rim.target.position.copy(focus);
    this.rim.intensity = 0.5;
    this.rim.color.set(light === "silver" ? "#b9ccff" : "#ffb066");
    // lightning flash (tidak ada di video ini — flashAt selalu 0)
    const fl = flashAt(f);
    this.hemi.intensity = L.hemiI + fl * 1.2;
    this.sun.intensity = L.sunI + fl * 1.5;
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...LOOK[light].bounce); TONE.uSat.value = LOOK[light].sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    // ---- sky, fog, sun disc + halo, clouds ----
    const golden = light === "golden";
    const night = light === "night";
    const silver = light === "silver";
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    // S9 bawah air: fog teal dekat (bukan fog langit) — dunia bawah air.
    if (id === 9) {
      this.fog.color.set("#0E4A6B");
      this.fog.near = 8; this.fog.far = 60;
    } else {
      untone(L.fog, this.fog.color);
      const fogAmt = fogAt(f);
      void fogAmt;
      this.fog.near = id === 1 ? 20 : L.fogNear;
      this.fog.far = id === 1 ? 220 : L.fogFar;
    }
    scene.fog = this.fog; scene.background = null;
    // sun disc at golden (sunset) + silver (moon) — NOT in day or night.
    const showSun = golden || silver;
    this.sunDisc.visible = this.sunHalo.visible = showSun && id !== 9;
    if (showSun && id !== 9) {
      const discDeg = silver ? 1.2 : 1.7;
      this.sunDisc.position.copy(cam.position).addScaledVector(sunDir, 900);
      this.sunDisc.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(discDeg)));
      this.sunHalo.position.copy(this.sunDisc.position); this.sunHalo.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(24)));
      (this.sunHalo.material as THREE.SpriteMaterial).color.set(L.sunDisc).multiplyScalar(1.3);
    }
    for (let i = 0; i < this.clouds.length; i++) {
      const m2 = this.clouds[i];
      m2.lookAt(cam.position.x, m2.position.y, cam.position.z);
      m2.visible = id !== 3 && id !== 8 && id !== 9; // tidak ada langit di boiler / bawah air
      (m2.material as THREE.MeshBasicMaterial).color.set(
        golden ? "#ffd2a8" : night ? "#7a86a8" : silver ? "#c8d4e8" : "#fbf8f1");
      (m2.material as THREE.MeshBasicMaterial).opacity = 0.95;
    }
    // ---- per-shot sets: tiap zona hanya terlihat di shot-nya sendiri ----
    this.set.yardGroup.visible = id === 1 || id === 2;
    this.set.boilerGroup.visible = id === 3 || id === 8;
    this.set.deckGroup.visible = id === 4 || id === 5;
    this.set.oceanGroup.visible = id === 6 || id === 7;
    this.set.uwGroup.visible = id === 9;
    this.set.harborGroup.visible = id === 10;
    // ---- bulb: MERAH di S1, UNGU hanya di S2 (tag purpleBulb) ----
    this.set.redBulb.visible = id === 1;
    this.set.purpleBulb.visible = id === 2;
    // ---- api tungku: berkedip 2 sinus + point light oranye (S3/S8) ----
    const fa = fireAt(f);
    const boilerShot = id === 3 || id === 8;
    this.set.fire.visible = boilerShot;
    this.set.furnaceFlames.forEach((flm, i) => {
      flm.visible = boilerShot;
      const flick = 0.85 + 0.3 * Math.sin(f * 0.7 + i * 2.1) + 0.12 * Math.sin(f * 1.9 + i);
      flm.scale.set(1, Math.max(0.4, flick) * (0.5 + 0.5 * fa), 1);
    });
    this.set.furnaceFire.forEach((ff, i) => {
      // FIX BLOOM (7 Des 2026): setHex(0xff6f00) lum linear 0,33 — di
      // bawah threshold Bloom 1,0. HDR (2.6, 0.85, 0.03) lum ~1,16
      // (iterasi 3). Nilai HARUS sama dengan buildRandom.ts (ini menimpa
      // tiap frame).
      (ff.material as THREE.MeshBasicMaterial).color.setRGB(2.6, 0.85, 0.03);
      void i;
    });
    // FIX BLOOM (7 Des 2026): bara panas HDR (2.6, 0.85, 0.03) lum ~1,16
    // (iterasi 3); bara redup (fa <= 0,3, api mengecil) tetap LDR gelap
    // 0x883311.
    {
      const em = this.set.embers.material as THREE.MeshBasicMaterial;
      if (fa > 0.3) em.color.setRGB(2.6, 0.85, 0.03); else em.color.setHex(0x883311);
    }
    if (boilerShot) {
      this.fireLight.position.set(-30, 2.4, -4);
      this.fireLight.intensity = 28 * fa * (0.85 + 0.15 * Math.sin(f * 0.9));
    } else if (id === 5) {
      // api furnitur S5: membesar tiap furnitur masuk (chairBurnAt)
      this.fireLight.position.set(24, 1.6, -1);
      this.fireLight.intensity = 14 * (0.35 + 0.65 * chairBurnAt(f));
    } else {
      this.fireLight.intensity = 0;
    }
    // ---- api furnitur S5 (deck fire): nyala + bara ikut chairBurnAt ----
    const burn = chairBurnAt(f);
    this.set.deckFlames.forEach((flm, i) => {
      flm.visible = id === 5;
      const flick = 0.85 + 0.3 * Math.sin(f * 0.7 + i * 2.1) + 0.12 * Math.sin(f * 1.9 + i);
      flm.scale.set(0.5 + 0.5 * burn, Math.max(0.3, flick) * (0.4 + 0.6 * burn), 0.5 + 0.5 * burn);
    });
    // FIX BLOOM (7 Des 2026): bara panas HDR (2.6, 0.85, 0.03) lum ~1,16
    // (iterasi 3); bara redup (burn <= 0,3) tetap LDR gelap 0x883311.
    {
      const dem = this.set.deckEmbers.material as THREE.MeshBasicMaterial;
      if (burn > 0.3) dem.color.setRGB(2.6, 0.85, 0.03); else dem.color.setHex(0x883311);
    }
    // ---- furnitur S5: kursi/meja jatuh masuk api (lintasan + gravitasi) ----
    this.set.furniture.forEach((fu, k) => {
      const fall = chairFallAt(f, k);
      if (id === 5) {
        fu.g.position.set(
          fu.home.x + (24 - fu.home.x) * fall,
          fu.home.y - 0.45 * fall,
          fu.home.z + (-1 - fu.home.z) * fall,
        );
        fu.g.rotation.x = fall * 0.9;
        fu.g.rotation.z = fall * 0.3 * (k % 2 ? 1 : -1);
      } else {
        fu.g.position.copy(fu.home);
        fu.g.rotation.set(0, 0, 0);
      }
    });
    // ---- asap cerobong GELAP (batu bara): S4 penuh, S5 menipis ----
    const smoke = smokeAt(f);
    this.set.smokePuffs.forEach((puff, i) => {
      puff.visible = smoke > 0.02;
      if (smoke <= 0.02) return;
      const ph = ((f * 0.008 + i * 0.17) % 1);
      puff.position.set(20 + Math.sin(f * 0.02 + i) * 0.4, 5.8 + ph * 5, -7 - ph * 1.5);
      puff.scale.setScalar(0.8 + ph * 1.6);
    });
    this.set.smokeMat.opacity = 0.85 * smoke;
    // ---- tumpukan batu bara MENYUSUT S3 -> S8 (skala terhadap pusat pile) ----
    {
      const cs = coalAt(f);
      this.set.coalGroup.scale.set(cs, cs, cs);
      this.set.coalGroup.position.set(-27 * (1 - cs), 0, 0.5 * (1 - cs));
    }
    // ---- ombak laut sinus per-vertex (pola template §1d) — S6/S7 ----
    if (id === 6 || id === 7) {
      const pos = this.set.oceanMesh.geometry.attributes.position as THREE.BufferAttribute;
      const tt = oceanPhaseAt(f);
      const base = this.set.oceanBase;
      for (let i = 0; i < pos.count; i++) {
        const bx = base[i * 3], bz = base[i * 3 + 2];
        pos.setY(i, Math.sin(bx * 0.35 + tt * 1.6) * 0.22 + Math.cos(bz * 0.3 + tt * 1.2) * 0.15);
      }
      pos.needsUpdate = true;
      this.set.oceanMesh.geometry.computeVertexNormals();
    }
    // ---- bebek S6: berbaris rapi, berenang MAJU melewati kapal ----
    this.set.ducks.forEach((d, i) => {
      d.visible = id === 6;
      if (id !== 6) return;
      const p = duckAt(i, f);
      d.position.set(p.x, p.bob, p.z);
      d.rotation.y = 0; // menghadap +x (arah renang)
    });
    // ---- ombak raksasa + camar S7 ----
    {
      const wh = waveHeightAt(f);
      this.set.bigWave.visible = id === 7;
      if (id === 7) this.set.bigWave.scale.set(1, wh / 3.2, 1);
      // FIX (7 Des): busa puncak mengikuti ombak naik-turun (y = puncak +
      // 0,02, skala y ikut wh) — v1 statis melayang di atas puncak.
      this.set.crestFoam.visible = id === 7;
      if (id === 7) {
        this.set.crestFoam.position.set(2, 0.75 * wh + 0.02, 32);
        this.set.crestFoam.scale.set(0.9, 0.15 * (wh / 3.2), 0.5);
      }
      this.set.gulls.forEach((gd, i) => {
        gd.g.visible = id === 7;
        if (id !== 7) return;
        if (i < GULL_N - 4) {
          // 2 camar DUDUK di lereng selatan ombak — mengikuti ombak naik-turun.
          // FIX (7 Des): v4 x 0,8/3,2 TERPOTONG tepi frame — sekarang rapat
          // ke tengah (x 1,2/2,8, z 33,5) menghadap kamera.
          gd.g.position.set(i === 0 ? 1.2 : 2.8, 1.694 * (wh / 3.2) + 0.05, 33.5);
          gd.g.rotation.set(0, i === 0 ? 0.3 : -0.3, 0);
          gd.wl.rotation.z = 0.1; gd.wr.rotation.z = -0.1; // sayap terlipat, santai
        } else {
          const a = (f - 924) * 0.02 + i * 2.1;
          gd.g.position.set(2 + Math.cos(a) * 3.2, 4.5 + Math.sin(a * 0.7) * 1.2, 30 + Math.sin(a) * 2);
          gd.g.rotation.set(0, Math.atan2(-Math.sin(a), Math.cos(a)), 0);
          const flap = Math.sin(f * 0.25 + i * 1.3) * 0.5;
          gd.wl.rotation.z = flap; gd.wr.rotation.z = -flap;
        }
      });
    }
    // ---- mekanisme S9: crest + trough bertemu -> meniadakan -> datar ----
    if (id === 9) {
      const cr = crestAt(f), tr = troughAt(f);
      const u = waveMeetAt(f);
      this.set.crest.position.set(cr.x, 0.6 * (1 - 0.5 * u), 33);
      this.set.crest.scale.set(1.4, 0.7 * (cr.h / 1.1), 1.1);
      this.set.trough.position.set(tr.x, -0.4 * (1 - 0.5 * u), 33);
      this.set.trough.scale.set(1.4, 0.5 * (tr.d / 0.9), 1.1);
      this.set.crest.visible = cr.h > 0.15;
      this.set.trough.visible = tr.d > 0.15;
      this.set.flatWater.visible = u > 0.55;
      this.set.flatWater.material = (this.set.flatWater.material as THREE.MeshBasicMaterial);
      (this.set.flatWater.material as THREE.MeshBasicMaterial).opacity = 0.55 * smooth((u - 0.55) / 0.2);
    }
    // ---- rain (unused — rainAt is always 0 in this video) ----
    {
      const amt = rainAt(f);
      this.rainMat.opacity = 0.55 * amt;
      const on = amt > 0.01;
      this.rain.forEach((streak, i) => {
        streak.visible = on;
        if (!on) return;
        const sx = hh(i, 3) * 36 - 18, sz = hh(i, 7) * 36 - 18;
        const fall = ((f * 0.55 + hh(i, 11) * 14) % 14);
        streak.position.set(cam.position.x + sx, cam.position.y + 7 - fall, cam.position.z + sz);
      });
    }
    // ---- gulls circle in the DAY sky only (S6/S7 laut + S1/S2 galangan) ----
    const daySky = light === "day";
    this.birds.forEach((bd, i) => {
      bd.g.visible = daySky && (id === 1 || id === 2 || id === 6 || id === 7 || id === 10);
      if (!bd.g.visible) return;
      const a = bd.a0 + f * 0.0016;
      const cx = id === 6 || id === 7 ? 0 : -30, cz = id === 6 || id === 7 ? 32 : 0;
      bd.g.position.set(cx + Math.cos(a) * bd.r, bd.y, cz + Math.sin(a) * bd.r);
      bd.g.rotation.set(0, Math.atan2(-Math.sin(a), Math.cos(a)), 0);
      const flap = Math.sin(f * 0.25 + i * 1.3) * 0.5;
      bd.wl.rotation.z = flap; bd.wr.rotation.z = -flap;
    });
    // ---- god rays + dust motes (day + golden only) ----
    const showBeam = daySky;
    for (let i = 0; i < this.shafts.length; i++) {
      const cone = this.shafts[i];
      cone.visible = showBeam && id !== 9;
      if (!cone.visible) continue;
      const perp = V(-sunDir.z, 0, sunDir.x).normalize();
      cone.position.copy(focus).addScaledVector(sunDir, 4).addScaledVector(perp, (i - 1) * 1.8);
      cone.quaternion.setFromUnitVectors(V(0, 1, 0), sunDir);
      (cone.material as THREE.MeshBasicMaterial).opacity = golden ? 0.11 : 0.07;
    }
    this.dust.visible = showBeam && id !== 9;
    if (this.dust.visible) {
      const dp = this.dust.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < this.dustSeed.length; i++) {
        const sd = this.dustSeed[i], tt = t * sd.sp + sd.ph;
        dp.setXYZ(i, focus.x + sd.x + Math.sin(tt * 0.5) * 0.3, focus.y + sd.y + Math.sin(tt * 0.3) * 0.2, focus.z + sd.z + Math.cos(tt * 0.4) * 0.3);
      }
      dp.needsUpdate = true;
    }
    // ---- cast + effects ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const st = stage(id, t, f, { pos: cam.position, right });
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    const tint = light === "golden" ? "#ffcf9e" : "#ffffff";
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
      const sy2 = (p2.sy ?? 1) * sc2, sx2 = sc2 * (1 - ((p2.sy ?? 1) - 1) * 0.5);
      a.mesh.scale.set(p2.mirror ? -sx2 : sx2, sy2, sc2);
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
      if (p2.flat) e.mesh.rotation.set(-Math.PI / 2 + (p2.tilt ?? 0), 0, p2.rot ?? 0); // tilt>0 raises the card's north (top) edge toward the camera — a sloped clipboard, not a flat sliver
      else { e.mesh.quaternion.copy(cam.quaternion); e.mesh.rotateZ(p2.rot ?? 0); }
      e.mesh.scale.set(p2.w, p2.h, 1);
      fused.push(e);
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    for (const a of used) a.bind();
    for (const e of fused) e.bind();
    void tau; void smooth; void clamp01; void gateOpenAt; void flagDropAt;
    void DUCK_N;
    return focus;
  }
}
