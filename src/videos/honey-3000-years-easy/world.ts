// The Honey That Never Goes Bad — EASY-RENDER world (Honey3000YearsEasy, 1080x1920, 30 fps, 2102 frames).
// SATU gurun Mesir (Lembah Para Raja, golden hour) dalam SATU dunia statis (buildBush):
// clearing utama + piramida + makam Tutankhamun + sarang lebah + lebah 3D +
// guci madu + hujan S6.
// TEMPLATE UPGRADE (5 Des 2026, standar wajib): ACES + MSAA 4 + GTAO (N8AO)
// + shadow map 4096 + PMREM environment dari langit. Bloom thr 1,0.
// Anti-flicker: bidang tanah/batu berjarak 0,05-0,1 m, tidak koplanar.
// BLOOM: sumber cahaya HARUS HDR (warna > 1,0) — matahari golden hour +
// cakram matahari + api obor.
// Outdoor: matahari directional camera-relative (frozen per shot), shadow
// 4096, hemi + fill + rim. Golden hour hangat tapi TIDAK tercuci putih
// (kecerahan rata: mean luminance <~170, tidak ada lonjakan >40 antar detik).
// Lampu obor: point light hangat DI DALAM ruang makam, NYALA saat shot makam
// (S2/S7) dengan flicker candleAt, mati di luar makam.
import * as THREE from "three";
import { V } from "./build";
import { buildBush } from "./buildRandom";
import type { BushSet } from "./buildRandom";
import { ctex } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, SHOTS, camAt, ShotDef, lightAt,
  flashAt, shakeAt, floatEnv, rakaAt, tommyAt, schaussAt, smooth,
  beeAt, beeYawAt, jarInHandAt, hiveModelAt, combFrameAt, jarDropAt,
  rainJarAt, rainAt, candleAt, notebookAt } from "./story";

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

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
/** hash deterministik 0..1 (sama dengan hh di buildRandom.ts) — dipakai
 *  untuk animasi hujan jatuh per frame. */
const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight; private fill: THREE.DirectionalLight; private rim: THREE.DirectionalLight;
  private lantern: THREE.PointLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#8a94a4", 30, 380);
  private sunDisc: THREE.Sprite; private sunHalo: THREE.Sprite;
  private sunCache = new Map<string, THREE.Vector3>();
  private pmrem: THREE.PMREMGenerator | null = null; private envRT: THREE.WebGLRenderTarget | null = null; private envKey = "";
  private clouds: THREE.Mesh[] = [];
  private set: BushSet;
  private dummy = new THREE.Object3D();
  private frustum = new THREE.Frustum();
  private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph = new THREE.Sphere();
  private upV = new THREE.Vector3(0, 1, 0);
  private tmpA = new THREE.Vector3(); private tmpB = new THREE.Vector3();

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
    this.sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: discTex(), color: new THREE.Color(6.0, 4.4, 2.4), fog: false, depthWrite: false }));
    this.sunHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: new THREE.Color(1, 1, 1), fog: false, depthWrite: false, depthTest: true,
      transparent: true, blending: THREE.AdditiveBlending }));
    this.sunDisc.renderOrder = -0.5; this.sunHalo.renderOrder = 5;
    for (const m of [this.sunDisc, this.sunHalo]) { m.frustumCulled = false; m.layers.set(NOINK); R.add(m); }
    this.hemi = new THREE.HemisphereLight("#7a8698", "#4a4a44", 1.05);
    this.sun = new THREE.DirectionalLight("#f2d8a8", 1.1);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(4096, 4096); // TEMPLATE UPGRADE: 4096 shadow map
    this.fill = new THREE.DirectionalLight("#9fb8ff", 0.35);
    this.rim = new THREE.DirectionalLight("#ffb066", 0.5);
    // lampu obor: point light hangat DI DALAM ruang makam (x -9,2, y 1,8),
    // NYALA saat shot makam (S2/S7) dengan flicker candleAt — lihat update().
    this.lantern = new THREE.PointLight("#ffb066", 0, 12, 1.8);
    this.lantern.position.set(-9.2, 1.8, 0.3);
    R.add(this.hemi, this.sun, this.sun.target, this.fill, this.fill.target, this.rim, this.rim.target, this.lantern);
    // ---- 10 awan, selalu terlihat (billboard ke arah kamera) ----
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

    // ---- static world: gurun Mesir golden hour (buildBush) ----
    this.set = buildBush(R, {}, []);
  }

  /** camera-relative sun, frozen per shot */
  private shotSun(id: number, s: ShotDef, L: LightPreset) {
    const key = id + ":" + L.az + ":" + L.el;
    let v = this.sunCache.get(key);
    if (v) return v;
    let fx = 0, fz = 0;
    for (let f = s.a; f < s.b; f += 3) {
      const c = camAt(f), x = c.look[0] - c.pos[0], z = c.look[2] - c.pos[2], n = Math.hypot(x, z) || 1;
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

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene, camF?: number) {
    const t = f / FPS, s = SHOTS[id - 1];
    const light = lightAt(f);
    const L = LIGHTS[light];
    // ---- camera ---- (camF: frame kamera — saat dissolve, shot yang
    // memudar memakai kamera BEKU di key akhirnya (camF = b shot lama),
    // sementara dunia tetap beranimasi di f.)
    const c = camAt(camF ?? f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(0);
    cam.fov = c.fov; cam.near = 0.2; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    // MICRO-VIBRATION: ±1.8 px deterministic handheld drift.
    // ONETAKE: float dua-sinus WAJIB NOL di rest (floatEnv) + shake saat
    // "Unluckily" (shakeAt, decay, amplitudo px dibagi zoom via pxW).
    {
      const pxW = 2 * dist * Math.tan((c.fov * Math.PI / 180) / 2) / 1280;
      const amp = 1.8 * pxW * floatEnv(f);
      const nx = Math.sin(f * 0.11) * 0.6 + Math.sin(f * 0.023 + 1.7) * 0.4;
      const ny = Math.sin(f * 0.09 + 2.1) * 0.6 + Math.sin(f * 0.031 + 0.4) * 0.4;
      const sh = shakeAt(f);
      const rgt = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
      const upv = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 1);
      cam.position.addScaledVector(rgt, nx * amp + sh * pxW * 0.5).addScaledVector(upv, ny * amp + sh * pxW * 0.5);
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
    this.rim.color.set(light === "silver" ? "#b9ccff" : "#ffd9a0"); // S8 dingin: rim dingin; golden/day: rim hangat
    const fl = flashAt(f);
    this.hemi.intensity = L.hemiI + fl * 1.2;
    this.sun.intensity = L.sunI + fl * 1.5;
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...LOOK[light].bounce); TONE.uSat.value = LOOK[light].sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    // ---- sky, fog, sun disc + halo, clouds ----
    // Outdoor golden hour: matahari TERLIHAT rendah di langit (cakram +
    // halo mengikuti arah matahari per shot).
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color);
    this.fog.near = L.fogNear;
    this.fog.far = L.fogFar;
    scene.fog = this.fog; scene.background = null;
    {
      const sd = this.tmpA.copy(sunDir);
      this.sunDisc.visible = true;
      this.sunDisc.position.copy(cam.position).addScaledVector(sd, 800);
      this.sunDisc.scale.set(90, 90, 1);
      this.sunHalo.visible = true;
      this.sunHalo.position.copy(cam.position).addScaledVector(sd, 790);
      this.sunHalo.scale.set(320, 320, 1);
    }
    for (let i = 0; i < this.clouds.length; i++) {
      const m2 = this.clouds[i];
      m2.lookAt(cam.position.x, m2.position.y, cam.position.z);
      (m2.material as THREE.MeshBasicMaterial).color.set(light === "silver" ? "#c8ccd4" : "#fff2d8");
      (m2.material as THREE.MeshBasicMaterial).opacity = 0.9;
    }
    // ---- lampu obor: NYALA di shot makam (S2/S7) dengan flicker candleAt,
    // mati di luar makam (golden hour outdoor tidak butuh lampu). ----
    {
      const inTomb = (f >= 155 && f < 350) || (f >= 1416 && f < 1693);
      this.lantern.intensity = inTomb ? 2.5 * candleAt(f) : 0;
    }
    // ---- LEBAH 3D: posisi + arah + hover bob + kepak sayap ----
    {
      const b = beeAt(f);
      const bg = this.set.beeGroup;
      const bob = 0.05 * Math.sin(f * 0.35);
      const wanderX = 0.03 * Math.sin(f * 0.21), wanderZ = 0.03 * Math.cos(f * 0.17);
      bg.position.set(b[0] + wanderX, b[1] + bob, b[2] + wanderZ);
      bg.rotation.y = beeYawAt(f);
      // S4 makro: lebah 0,6x — di jarak kamera 1,3 m, lebah 0,5 m memenuhi
      // frame dan menutupi skep (cacat still S4 ronde 5); 0,3 m tetap
      // terbaca mengipasi di pintu sarang, skep tetap hero.
      const beeScale = (f >= 609 && f < 853) ? 0.6 : 1;
      bg.scale.setScalar(beeScale);
      // kepala: bob kecil; sayap: kepak ~12 Hz (sin per frame) — pangkal
      // sayap baru ±0,6 (bentuk tetes menyapu ke belakang)
      this.set.beeHead.rotation.x = 0.05 * Math.sin(f * 0.3);
      for (let wi = 0; wi < this.set.beeWings.length; wi++) {
        const wing = this.set.beeWings[wi];
        const base = wi === 0 ? -0.6 : 0.6;
        wing.rotation.z = base + Math.sin(f * 2.6 + (wi === 0 ? 0 : Math.PI)) * 0.45;
      }
      // kaki: menggantung + goyang pelan
      for (let li = 0; li < this.set.beeLegs.length; li++) {
        this.set.beeLegs[li].rotation.x = 0.1 * Math.sin(f * 0.5 + li * 0.9);
      }
    }
    // ---- guci madu di tangan Raka (S1/S3/S5/S9): di telapak tangan terulur,
    // di SAMPING wajah (offset kanan 0,32 + maju 0,15 ke kamera) — guci
    // TIDAK BOLEH menutupi mulut (cacat still S1/S2/S9: guci di depan mulut).
    {
      const jar = jarInHandAt(f);
      const jg = this.set.jarInHandGroup;
      jg.visible = jar.visible;
      if (jar.visible) {
        const rak = rakaAt(f);
        const right = this.tmpA.setFromMatrixColumn(cam.matrixWorld, 0);
        const fwd = this.tmpB.set(cam.position.x - rak[0], 0, cam.position.z - rak[2]).normalize();
        // tangan terulur Raka: 0,32 m ke kanan layar, 0,58 m di atas sol, 0,15 m ke kamera
        jg.position.set(rak[0] + right.x * 0.32 + fwd.x * 0.15, rak[1] + 0.58, rak[2] + right.z * 0.32 + fwd.z * 0.15);
        jg.rotation.set(0, Math.atan2(cam.position.x - rak[0], cam.position.z - rak[2]), 0.3);
      }
    }
    // ---- model sarang di atas dudukan (S4/S5) + bingkai sarang meluncur keluar (S4) ----
    {
      const hive = hiveModelAt(f);
      this.set.hiveModelGroup.visible = hive.visible;
      if (hive.visible) {
        const u = combFrameAt(f);
        // bingkai meluncur keluar dari skep (+z lokal) lalu berhenti di depan sarang
        this.set.combFrame.position.set(0, 0, 0.005 + u * 0.45);
      }
    }
    // ---- guci terbuka di tangan Raka saat hujan (S6): tangan KIRI, tanpa tutup,
    // di samping wajah (offset kiri 0,32 + maju 0,15 ke kamera) — sama seperti guci madu.
    {
      const rj = rainJarAt(f);
      const rg = this.set.rainJarGroup;
      rg.visible = rj.visible;
      if (rj.visible) {
        const rak = rakaAt(f);
        const right = this.tmpA.setFromMatrixColumn(cam.matrixWorld, 0);
        const fwd = this.tmpB.set(cam.position.x - rak[0], 0, cam.position.z - rak[2]).normalize();
        // tangan kiri Raka: 0,32 m ke KIRI layar, 0,58 m di atas sol, 0,15 m ke kamera
        rg.position.set(rak[0] - right.x * 0.32 + fwd.x * 0.15, rak[1] + 0.58, rak[2] - right.z * 0.32 + fwd.z * 0.15);
        rg.rotation.set(0, Math.atan2(cam.position.x - rak[0], cam.position.z - rak[2]), 0);
      }
    }
    // ---- buku catatan lapangan di tangan Raka (S2/S7, di makam) ----
    {
      const nb = notebookAt(f);
      const ng = this.set.notebookGroup;
      ng.visible = nb.visible;
      if (nb.visible) {
        const rak = rakaAt(f);
        const right = this.tmpA.setFromMatrixColumn(cam.matrixWorld, 0);
        ng.position.set(rak[0] - right.x * 0.32, rak[1] + 0.8, rak[2] - right.z * 0.32);
        ng.rotation.set(0.3, Math.atan2(cam.position.x - rak[0], cam.position.z - rak[2]), -0.2);
      }
    }
    // ---- guci tersegel jatuh ke atas BANGKU MAKAM (S7): turun f1450-1480, lalu menapak
    // di bangku (y 0,84) — terlihat kamera S7 yang menatap bangku. ----
    {
      const dg = this.set.jarDropGroup;
      dg.visible = f >= 1416 && f < 1693;
      if (dg.visible) {
        const drop = jarDropAt(f);
        const y = 1.6 - drop * (1.6 - 0.84);
        dg.position.set(-9.3, y, 0.3);
        dg.rotation.y = f * 0.02;
      }
    }
    // ---- HUJAN S6: garis hujan jatuh (per-frame, 240 streak, kecepatan 2 m/dtk) ----
    {
      const rain = rainAt(f);
      const rg = this.set.rainGroup;
      rg.visible = rain > 0.02;
      if (rg.visible) {
        const inst = rg.children[0] as THREE.InstancedMesh;
        (inst.material as THREE.MeshBasicMaterial).opacity = 0.45 * rain;
        const tt = t * 2.0; // jatuh 2 m/detik
        for (let i = 0; i < 240; i++) {
          const x = 0.6 + (hh(i, 71) - 0.5) * 6;
          const z = 0.2 + (hh(i, 72) - 0.5) * 4;
          let y = (hh(i, 73) * 3 - tt) % 3;
          if (y < 0) y += 3;
          this.m4.makeTranslation(x, y, z);
          inst.setMatrixAt(i, this.m4);
        }
        inst.instanceMatrix.needsUpdate = true;
      }
    }
    // ---- cast + effects ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const st = stage(id, t, f, { pos: cam.position, right });
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    const tint = "#ffffff";
    let ai = 0;
    const used: Actor[] = [];
    for (const p2 of st.places) {
      const sc2 = p2.scale ?? 1;
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p2.x, p2.y + 1.1 * sc2, p2.z), 3.5))) continue;
      const a = this.actor(ai++);
      const [w, h, k] = p2.size ?? [300, 500, 0.5];
      a.r = this.pool.req(p2.key, w, h, k, p2.draw, p2.pen);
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
      if (p2.flat) e.mesh.rotation.set(-Math.PI / 2 + (p2.tilt ?? 0), 0, p2.rot ?? 0);
      else { e.mesh.quaternion.copy(cam.quaternion); e.mesh.rotateZ(p2.rot ?? 0); }
      e.mesh.scale.set(p2.w, p2.h, 1);
      fused.push(e);
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    for (const a of used) a.bind();
    for (const e of fused) e.bind();
    void this.dummy; void tommyAt; void clamp01;
    return focus;
  }
}
