// Christmas Truce 1914 — EASY-RENDER version (ChristmasTruce1914Easy, 1080x1920, 30 fps, 2019 frames).
// SATU garis depan dalam satu dunia statis (buildChristmas): PARIT INGGRIS
// (S1-S2) + PARIT JERMAN + pohon Natal (S2-S3) + TANAH TAK BERTUAN
// (S4-S6, S8-S10) + MARKAS HQ (S7, zona terpisah).
// Per-shot set visibility: tiap zona hanya terlihat di shot-nya sendiri
// (pola Video 94) — kamera tidak pernah melihat zona lain.
// TEMPLATE UPGRADE (5 Des 2026, standar wajib): ACES + MSAA 4 + GTAO (N8AO)
// + shadow map 4096 + PMREM environment dari langit. Bloom thr 1,0.
// Anti-flicker: bidang lantai/dinding berjarak 0,05-0,1 m, tidak koplanar;
// fog berubah halus (tidak ada pop-in).
// Lilin pohon 2 sinus + salju jatuh pelan + kilatan artileri S9 — semua
// deterministik, tanpa Math.random().
// BLOOM (pelajaran KapalShort 7 Des 2026): sumber cahaya HARUS HDR
// (warna > 1,0) supaya lolos threshold bloom 1,0 — lilin (2.6,0.85,0.03),
// lentera (2.0,1.1,0.35), kilatan (3.2,2.4,1.2), sun disc (6.0,4.4,2.4).
import * as THREE from "three";
import { V } from "./build";
import { buildChristmas } from "./buildRandom";
import type { ChristmasSet } from "./buildRandom";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, SHOTS, camAt, V3, smooth, clamp01, ShotDef, lightAt,
  fogAt, flashAt, candleAt, smokeAt, snowAt, ballAt, artyAt, BALL_HOME,
  shakeAt, floatEnv, BOOM1, BOOM2, BOOM3 } from "./story"; // shakeAt + floatEnv: ONETAKE (Kondo 8 Des ~02:12 WIB)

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

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight; private fill: THREE.DirectionalLight; private rim: THREE.DirectionalLight;
  private fireLight: THREE.PointLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#b8d0ec", 25, 600);
  private sunDisc: THREE.Mesh; private sunGlow1: THREE.Mesh; private sunGlow2: THREE.Mesh;
  private sunCache = new Map<string, THREE.Vector3>();
  private pmrem: THREE.PMREMGenerator | null = null; private envRT: THREE.WebGLRenderTarget | null = null; private envKey = "";
  private clouds: THREE.Group[] = [];
  private cloudMat: THREE.MeshLambertMaterial; private cloudMat2: THREE.MeshLambertMaterial;
  private set: ChristmasSet;
  private shafts: THREE.Mesh[] = []; // god-ray cones (day + golden only, follow the camera look point)
  private dust: THREE.Points; private dustMat: THREE.PointsMaterial;
  private dustSeed: { x: number; y: number; z: number; ph: number; sp: number }[] = [];
  private snow: THREE.Mesh[] = [];
  private snowMat: THREE.MeshBasicMaterial;
  private dummy = new THREE.Object3D();
  private frustum = new THREE.Frustum();
  private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph = new THREE.Sphere();

  constructor() {
    const R = this.root;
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
    // v3: MATAHARI 3D ASLI — bola HDR + 2 cangkang glow aditif (bukan sprite
    // oval putih polos). Bola r=1, diskalakan ke radius sudut per shot.
    this.sunDisc = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(3.0, 1.7, 0.6), fog: false })); // MATAHARI EMAS (dulu (6,4.4,2.4) = bola putih — bukti still)
    this.sunGlow1 = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 1, 1), fog: false, transparent: true, opacity: 0.28, blending: THREE.AdditiveBlending, depthWrite: false }));
    this.sunGlow2 = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 1, 1), fog: false, transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false }));
    for (const m of [this.sunDisc, this.sunGlow1, this.sunGlow2]) {
      m.frustumCulled = false; m.layers.set(NOINK); R.add(m);
    }
    this.sunDisc.renderOrder = -0.5; this.sunGlow1.renderOrder = 5; this.sunGlow2.renderOrder = 5;
    this.hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 1.1);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.6);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(4096, 4096); // TEMPLATE UPGRADE: 4096 shadow map
    this.fill = new THREE.DirectionalLight("#9fb8ff", 0.35);
    this.rim = new THREE.DirectionalLight("#ffb066", 0.5);
    // warm point light — lilin pohon (S2/S3/S8), lentera markas (S7), atau
    // kilatan artileri (S9); posisi + intensitas diatur per shot di update().
    this.fireLight = new THREE.PointLight("#ff7a1a", 0, 18, 1.8);
    this.fireLight.position.set(1, 1.6, 5.5);
    R.add(this.hemi, this.sun, this.sun.target, this.fill, this.fill.target, this.rim, this.rim.target, this.fireLight);
    // ---- v3: 10 awan 3D ASLI — tiap awan = gugus 6 bola pipih (bukan
    // 10 bidang billboard bertekstur blob kartun). Bola disinari matahari
    // (Lambert, fog:false) sehingga ber-volume + parallax alami.
    this.cloudMat = new THREE.MeshLambertMaterial({ color: "#ffffff", fog: false, transparent: true });
    this.cloudMat2 = new THREE.MeshLambertMaterial({ color: "#dfe6ee", fog: false, transparent: true });
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + 0.35, d = 500 + (i % 3) * 120;
      const grp = new THREE.Group();
      grp.position.set(Math.cos(a) * d, 110 + (i % 3) * 30, Math.sin(a) * d);
      const w = 100 + (i % 4) * 20;
      for (let k = 0; k < 6; k++) {
        const off = (hh(i * 7 + k, 3) - 0.5) * w * 0.9;
        const offY = (hh(i * 7 + k, 5) - 0.5) * w * 0.14;
        const offZ = (hh(i * 7 + k, 11) - 0.5) * w * 0.3;
        const pr = w * (0.16 + hh(i * 7 + k, 13) * 0.14);
        const puff = new THREE.Mesh(new THREE.SphereGeometry(pr, 16, 12), k < 2 ? this.cloudMat2 : this.cloudMat);
        puff.position.set(off, offY, offZ);
        puff.scale.y = 0.45;
        puff.layers.set(NOINK);
        grp.add(puff);
      }
      grp.layers.set(NOINK);
      this.clouds.push(grp); R.add(grp);
    }

    // ---- static world: garis depan 1914 (buildChristmas) ----
    {
      const rays = CAM_SAMPLES.map((c) => {
        const d = new THREE.Vector3(c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]);
        const len = d.length() + 5;
        return { o: new THREE.Vector3(...c.pos), d: d.normalize(), len, core: true };
      });
      this.set = buildChristmas(R, {}, rays);
    }
    // ---- snow: 80 butir salju jatuh pelan (v3: BOLA kecil, bukan kotak) ----
    this.snowMat = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0, depthWrite: false });
    for (let i = 0; i < 80; i++) {
      const flake = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 5), this.snowMat);
      flake.layers.set(NOINK);
      this.snow.push(flake);
      R.add(flake);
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
    // ONETAKE: float dua-sinus WAJIB NOL di rest (floatEnv) + shake saat
    // benturan (shakeAt, decay + seed, amplitudo px dibagi zoom via pxW).
    {
      const pxW = 2 * dist * Math.tan((c.fov * Math.PI / 180) / 2) / 1280;
      const amp = 1.8 * pxW * floatEnv(f);
      const nx = Math.sin(f * 0.11) * 0.6 + Math.sin(f * 0.023 + 1.7) * 0.4;
      const ny = Math.sin(f * 0.09 + 2.1) * 0.6 + Math.sin(f * 0.031 + 0.4) * 0.4;
      const sh = shakeAt(f);
      const rgt = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
      const upv = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 1);
      cam.position.addScaledVector(rgt, nx * amp + sh.x * pxW).addScaledVector(upv, ny * amp + sh.y * pxW);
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
    untone(L.fog, this.fog.color);
    const fogAmt = fogAt(f);
    void fogAmt;
    this.fog.near = id === 1 ? 20 : L.fogNear;
    this.fog.far = id === 1 ? 220 : L.fogFar;
    scene.fog = this.fog; scene.background = null;
    // sun disc: fajar emas S10 + bulan perak S8/S9 — TIDAK di day/night.
    // v3: BOLA 3D + glow (bukan sprite). Warna inti dari preset (emas #ffcf9e
    // / perak #e8ecff) dinaikkan ke HDR supaya bloom.
    const showSun = golden || silver;
    this.sunDisc.visible = this.sunGlow1.visible = this.sunGlow2.visible = showSun;
    if (showSun) {
      const discDeg = silver ? 1.2 : 1.7;
      const r = 900 * Math.tan(THREE.MathUtils.degToRad(discDeg));
      this.sunDisc.position.copy(cam.position).addScaledVector(sunDir, 900);
      this.sunDisc.scale.setScalar(r);
      this.sunGlow1.position.copy(this.sunDisc.position); this.sunGlow1.scale.setScalar(r * 4.5);
      this.sunGlow2.position.copy(this.sunDisc.position); this.sunGlow2.scale.setScalar(r * 9.5);
      (this.sunDisc.material as THREE.MeshBasicMaterial).color.set(L.sunDisc).multiplyScalar(2.5);
      (this.sunGlow1.material as THREE.MeshBasicMaterial).color.set(L.sunDisc).multiplyScalar(1.3);
      (this.sunGlow2.material as THREE.MeshBasicMaterial).color.set(L.sunDisc).multiplyScalar(1.1);
    }
    // v3: awan 3D — warna + opasitas via 2 material bersama (bukan per-bidang).
    const cloudTint = golden ? "#ffd2a8" : night ? "#7a86a8" : silver ? "#c8d4e8" : "#fbf8f1";
    this.cloudMat.color.set(cloudTint);
    this.cloudMat2.color.set(cloudTint).multiplyScalar(0.82);
    this.cloudMat.opacity = this.cloudMat2.opacity = silver ? 0.85 : 1;
    for (let i = 0; i < this.clouds.length; i++) {
      const grp = this.clouds[i];
      grp.visible = id !== 7; // tidak ada langit di dalam tenda markas
    }
    // ---- per-shot sets: tiap zona hanya terlihat di shot-nya sendiri ----
    // Parit (Inggris + Jerman): semua shot luar ruangan; markas S7 zona lain.
    this.set.trenchBritGroup.visible = id !== 7;
    this.set.trenchGerGroup.visible = id !== 7;
    // NML: tidak di hook CU (S1) dan tidak di markas (S7).
    this.set.nmlGroup.visible = id !== 1 && id !== 7;
    this.set.hqGroup.visible = id === 7;
    this.set.groundGroup.visible = true;
    // ---- pohon Natal + lilin: pohon ada di S2-S6, S8, S10; DISEMBUNYIKAN
    // di S9 (Natal 1915 — parit sepi perayaan) dan S7 (zona markas).
    // Lilin MENYALA hanya di shot malam (S2/S3/S8).
    this.set.treesGroup.visible = id !== 7 && id !== 9;
    const ca = candleAt(f);
    const flamesOn = id === 2 || id === 3 || id === 8;
    this.set.candleFlames.forEach((flm, i) => {
      flm.visible = flamesOn;
      if (!flamesOn) return;
      const flick = 0.85 + 0.3 * Math.sin(f * 0.7 + i * 2.1) + 0.12 * Math.sin(f * 1.9 + i);
      flm.scale.set(1, Math.max(0.4, flick) * (0.5 + 0.5 * ca), 1);
    });
    // ---- fireLight: lilin pohon (S2/S3/S8) / lentera markas (S7) /
    // kilatan artileri (S9) — satu-satunya point light hangat di scene.
    if (id === 2 || id === 3 || id === 8) {
      this.fireLight.position.set(1, 1.6, 5.5);
      this.fireLight.intensity = (id === 3 ? 22 : 12) * ca * (0.85 + 0.15 * Math.sin(f * 0.9));
    } else if (id === 7) {
      this.fireLight.position.set(-29.2, 1.5, -14.4);
      this.fireLight.intensity = 18 * (0.9 + 0.1 * Math.sin(f * 0.7));
    } else if (id === 9) {
      let fi = -1, fa = 0;
      for (let i = 0; i < 3; i++) { const a = artyAt(f, i); if (a > fa) { fa = a; fi = i; } }
      if (fi >= 0 && fa > 0.02) {
        this.fireLight.position.set([-4, 0, 4][fi], 1.4, -14.6); // v3: di muzzle meriam (bukan z -16)
        this.fireLight.intensity = 70 * fa;
      } else this.fireLight.intensity = 0;
    } else {
      this.fireLight.intensity = 0;
    }
    // ---- harmonika S3: hanya di shot penyanyi Jerman ----
    this.set.harmonica.visible = id === 3;
    // ---- kertas perintah 3D S7: beterbangan dari meja saat bantingan ----
    // v3: kertas BERVOLUME (bukan kartu 2D di dagu jenderal) — mulai dari
    // meja (y 0,86), terbang ke arah kamera (+z) + ±x, jatuh ke lantai.
    // TIDAK PERNAH naik ke wajah jenderal.
    for (let p = 0; p < this.set.papers.length; p++) {
      const sheet = this.set.papers[p];
      const on = id === 7 && f >= 1233;
      sheet.visible = on;
      if (!on) continue;
      const ph = Math.min(1, (f - 1233) / 45); // 1,5 dtk jatuh
      const dir = p % 2 ? 1 : -1;
      const spread = 0.5 + p * 0.35;
      sheet.position.set(
        -30 + dir * spread * ph + Math.sin(f * 0.3 + p * 2.1) * 0.12 * ph,
        0.86 + Math.sin(ph * Math.PI) * 0.55 - ph * 0.85, // mendarat di lantai y 0,01 (dulu 0,26 = melayang)
        -14 + (0.6 + p * 0.25) * ph);
      sheet.rotation.set(Math.sin(ph * Math.PI) * (1.2 + p * 0.4), p * 0.8 + ph * 2.2, dir * Math.sin(ph * Math.PI) * 0.9); // mendarat DATAR (sin kembali 0)
    }
    // ---- rokok 3D S8: di tangan Fritz + asap naik dari bara ----
    this.set.cigGroup.visible = id === 8;
    for (let i = 0; i < this.set.cigSmoke.length; i++) {
      const puff = this.set.cigSmoke[i];
      puff.visible = id === 8;
      if (!puff.visible) continue;
      const ph = ((f * 0.012 + i * 0.17) % 1);
      puff.position.set(0.3 + Math.sin(f * 0.05 + i * 1.7) * 0.06 + ph * 0.12, 0.82 + ph * 0.85, -1.38 - ph * 0.08);
      puff.scale.setScalar(0.5 + ph * 1.6);
      puff.quaternion.copy(cam.quaternion);
    }
    // ---- bola kulit: bergerak di S6 (ballAt), statis di S10 (callback) ----
    const b = ballAt(f);
    this.set.ball.visible = id === 6 || id === 10;
    if (id === 6) this.set.ball.position.set(b.x, 0, b.z);
    else if (id === 10) this.set.ball.position.set(BALL_HOME[0], 0, BALL_HOME[2]);
    // ---- kilatan artileri S9 v3: api 3D (kerucut + inti + percikan + cincin kejut) ----
    for (let i = 0; i < 3; i++) {
      const a = artyAt(f, i);
      const grp = this.set.artyFlashes[i];
      grp.visible = id === 9 && a > 0.02;
      if (!grp.visible) continue;
      const ud = grp.userData as { outer: THREE.Mesh; core: THREE.Mesh; ring: THREE.Mesh; ringMat: THREE.MeshBasicMaterial; sparks: THREE.Mesh[] };
      const s2 = 0.5 + a * 0.9;
      ud.outer.scale.set(s2, s2, s2);
      ud.core.scale.set(s2, s2, s2);
      // percikan terbang keluar saat api padam (a 1 -> 0)
      const mx = [-4, 0, 4][i];
      ud.sparks.forEach((sp, k) => {
        const ang = (k / 8) * Math.PI * 2 + i * 1.3;
        const rad = 0.3 + (1 - a) * (1.2 + (k % 3) * 0.7);
        sp.position.set(mx + Math.cos(ang) * rad, 1.4 + Math.sin(ang * 2) * rad * 0.6 + (1 - a) * 0.8, -14.6 + Math.sin(ang) * rad * 0.7);
        sp.scale.setScalar(Math.max(0.15, a));
        sp.visible = a > 0.05;
      });
      // cincin gelombang kejut: membesar + memudar saat api padam
      ud.ring.visible = a > 0.02;
      const rs = 0.5 + (1 - a) * 3;
      ud.ring.scale.set(rs, rs, 1);
      ud.ringMat.opacity = a * 0.7;
    }
    // ---- asap artileri S9 v3: kolom asap 3D dari tiap ledakan ----
    // Tiap meriam: 4 kepul naik dari muzzle, umur = detik sejak BOOM-nya;
    // kepul membesar + naik + hanyut saat menua, hilang setelah ~4 dtk.
    const smoke = smokeAt(f);
    const BOOMS = [BOOM1, BOOM2, BOOM3];
    this.set.smokePuffs.forEach((puff, i) => {
      const gi = i % 3, k = Math.floor(i / 3);
      const age = (f - BOOMS[gi]) / FPS;
      puff.visible = id === 9 && smoke > 0.02 && age >= 0 && age < 4;
      if (!puff.visible) return;
      puff.position.set([-4, 0, 4][gi] + Math.sin(f * 0.02 + i) * 0.4 + age * 0.5, 1.8 + age * (1.1 + k * 0.45), -14.6 - age * 0.7);
      puff.scale.setScalar(0.6 + age * 0.45);
      puff.quaternion.copy(cam.quaternion);
    });
    this.set.smokeMat.opacity = 0.28 * smoke;
    // ---- snow: butir salju jatuh pelan di semua shot luar ruangan ----
    {
      const amt = snowAt(f);
      this.snowMat.opacity = 0.9 * amt;
      const on = amt > 0.01;
      this.snow.forEach((flake, i) => {
        flake.visible = on;
        if (!on) return;
        const sx = hh(i, 3) * 36 - 18, sz = hh(i, 7) * 36 - 18;
        const fall = ((f * 0.12 + hh(i, 11) * 14) % 14);
        flake.position.set(cam.position.x + sx, cam.position.y + 7 - fall, cam.position.z + sz);
      });
    }
    // ---- god rays + dust motes (day + golden, bukan di markas) ----
    const showBeam = (light === "day" || golden) && id !== 7;
    for (let i = 0; i < this.shafts.length; i++) {
      const cone = this.shafts[i];
      cone.visible = showBeam;
      if (!cone.visible) continue;
      const perp = V(-sunDir.z, 0, sunDir.x).normalize();
      cone.position.copy(focus).addScaledVector(sunDir, 4).addScaledVector(perp, (i - 1) * 1.8);
      cone.quaternion.setFromUnitVectors(V(0, 1, 0), sunDir);
      (cone.material as THREE.MeshBasicMaterial).opacity = golden ? 0.11 : 0.07;
    }
    this.dust.visible = showBeam;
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
    void tau; void smooth; void clamp01;
    return focus;
  }
}
