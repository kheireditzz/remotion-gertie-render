// Sailors Storm Oil — EASY-RENDER world (SailorsStormOilEasy, 1080x1920, 30 fps, 2157 frames).
// SATU kapal layar kayu 3 tiang 1757 di Atlantik dalam SATU dunia statis (buildShip):
// dek papan + lambung gelap + 3 tiang + layar kain krem + rigging + barel/peti/tali +
// roda kemudi di buritan + laut ombak 3D (vertex sinus, y -2,2) + buih + alur halus
// cermin di belakang kapal + kolam Inggris S4 + sekoci + papan "STORM OIL" S7.
// TEMPLATE UPGRADE (5 Des 2026, standar wajib): ACES + MSAA 4 + GTAO (N8AO)
// + shadow map 4096 + PMREM environment dari langit. Bloom thr 1,0.
// Anti-flicker: bidang lantai/dinding berjarak 0,05-0,1 m, tidak koplanar.
// Hujan deterministik, tanpa Math.random(). Kilat 1x S5 (f975) = boost sun + hemi +
// overlay putih di Easy (flashAt).
// BLOOM (pelajaran KapalShort 7 Des 2026): sumber cahaya HARUS HDR
// (warna > 1,0) supaya lolos threshold bloom 1,0 — matahari tenang
// (6.0,4.4,2.4) + lampu lentera buritan hangat.
// KAPAL STATIS (sengaja): kapal tidak oleng/naik-turun supaya karakter 2.98D
// tetap menapak dek tanpa bug kontak — ombak bergerak di sekitarnya.
import * as THREE from "three";
import { V } from "./build";
import { buildShip } from "./buildRandom";
import type { ShipSet } from "./buildRandom";
import { ctex } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, SHOTS, camAt, ShotDef, lightAt,
  flashAt, rainAt, shakeAt, floatEnv, rakaAt, tommyAt, franklinAt, smooth,
  oilCanAt, spoonAt, pondSheenAt, pourSheenAt, macroSheenAt, calmSheenAt,
  waveHeightAt, oceanPhaseAt } from "./story";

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
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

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
  private set: ShipSet;
  private rain: THREE.Mesh[] = [];
  private rainMat: THREE.MeshBasicMaterial;
  private dummy = new THREE.Object3D();
  private frustum = new THREE.Frustum();
  private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph = new THREE.Sphere();
  private oceanPos: THREE.BufferAttribute;
  private upV = new THREE.Vector3(0, 1, 0);
  private tmpA = new THREE.Vector3(); private tmpB = new THREE.Vector3(); private tmpC = new THREE.Vector3();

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
    // lentera buritan: satu-satunya point light hangat di scene (lampu kapal
    // di atas roda kemudi, posisi diatur per frame di update()).
    this.lantern = new THREE.PointLight("#ffb066", 10, 12, 1.8);
    this.lantern.position.set(-9.5, 2.2, 0);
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

    // ---- static world: kapal layar 1757 + laut + kolam + sekoci (buildShip) ----
    this.set = buildShip(R, {}, []);
    this.oceanPos = this.set.oceanMesh.geometry.attributes.position as THREE.BufferAttribute;
    // ---- hujan: 120 streak jatuh di sekitar kamera (deras di S5) ----
    this.rainMat = new THREE.MeshBasicMaterial({ color: "#c8d4e8", transparent: true, opacity: 0.55, depthWrite: false });
    for (let i = 0; i < 120; i++) {
      const streak = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.28, 0.012), this.rainMat);
      streak.layers.set(NOINK);
      streak.rotation.z = 0.12; // hujan miring sedikit (angin)
      this.rain.push(streak);
      R.add(streak);
    }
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

  /** Tinggi ombak di (x,z) pada frame f: 3 sinus + redaman di alur halus
   *  (strip air tenang di belakang kapal — cerita "pour oil on troubled
   *  waters") + redaman di area sheen makro (minyak meratakan riak). */
  private waveY(x: number, z: number, f: number, amp: number, phase: number): number {
    // C1 (Video 108 ronde 2): zona tenang = PERSEGI BEROTASI mengikuti
    // alur halus baru (pusat (-24,14), sumbu panjang 45° searah sumbu
    // pandang S2, half-length 10, half-width 6 — 1 m lebih lebar dari
    // bidang wake 18x10 supaya ombak tak menembus tepi wake).
    // Sumbu panjang u=(0,707,-0,707) [arah (x,z)], sumbu pendek
    // v=(0,707,0,707). v3: persegi sejajar sumbu (x -26..-11, z -3,5..3,5).
    const dx = x + 24, dz = z - 14;
    const a = 0.7071 * (dx - dz), b = 0.7071 * (dx + dz);
    const da = Math.max(0, Math.abs(a) - 10), db = Math.max(0, Math.abs(b) - 6);
    const dWake = Math.hypot(da, db);
    const wakeDamp = 0.1 + 0.9 * smooth(dWake / 4);
    const dSheen = Math.hypot(x - 3, z - 5.8);
    // ZONA DATAR MINYAK (v2b, cacat 2): air di sekitar patch makro +
    // titik tuang HARUS DATAR SELAMA S5/S6 — v2a: redaman hanya mengikuti
    // macroSheenAt (0 di f1221, naik ke 1 di f1440) -> di f1221-1400 ombak
    // badai ±0,8 m MENENGGELAMKAN patch riak + sheen secara intermiten
    // (terbukti s6-f1350 = void biru, padahal s6-f1290 + s6-f1440
    // menampilkan patchnya — fase ombak kebetulan lembah/puncak).
    // Sekarang: zona datar penuh (0,98) di sekitar makro (r 3) selama S6
    // + di sekitar titik tuang (r 4,5) selama S5 tuang — minyak
    // meratakan riak, itu inti ceritanya.
    // ZONA DATAR MINYAK (v2b, cacat 2) + v2c: radius pelebaran 3 -> 8 m
    // (tuang 4,5 -> 8 m) — AKAR void S6 (terbukti s6-f1350 byte-identik
    // dgn v1): mesh laut PlaneGeometry(500,500,72,72) -> spasi vertex
    // 6,94 m, jadi zona r 3 m TIDAK mengandung SATU PUN vertex -> waveY
    // di titik patch adalah INTERPOLASI vertex jauh yg tidak teredam
    // (±0,8 m) -> permukaan laut menutupi disc makro (y -1,98) di
    // sebagian fase ombak (f1290/f1440 kebetulan lembah). Zona r 8 m
    // meredam ke-4 vertex sekitar patch (±0,07-0,11 m) dan patch
    // DINAIKKAN ke -1,55 (0,55 m di atas puncak sisa) — aman.
    const dPour = Math.hypot(x - 2.5, z - 4.5);
    const oilFlat = Math.max(
      f >= 1221 ? 1 - smooth(dSheen / 8) : 0,
      f >= 1090 && f < 1221 ? 1 - smooth(dPour / 8) : 0,
    );
    const sheenDamp = (1 - 0.95 * macroSheenAt(f) * (1 - smooth(dSheen / 6))) * (1 - 0.98 * oilFlat);
    return amp * wakeDamp * sheenDamp * (
      Math.sin(x * 0.11 + phase) * 0.6 +
      Math.sin(z * 0.13 + phase * 1.3) * 0.35 +
      Math.sin((x + z) * 0.07 + phase * 0.7) * 0.5
    );
  }

  /** posisikan silinder satuan (tinggi 1, sumbu Y) antara dua titik */
  private setStrut(mesh: THREE.Mesh, a: THREE.Vector3, b: THREE.Vector3) {
    const len = a.distanceTo(b);
    mesh.position.copy(a).add(b).multiplyScalar(0.5);
    mesh.scale.set(1, len, 1);
    mesh.quaternion.setFromUnitVectors(this.upV, this.tmpC.copy(b).sub(a).normalize());
  }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene, camF?: number) {
    const t = f / FPS, s = SHOTS[id - 1];
    const light = lightAt(f);
    const L = LIGHTS[light];
    // ---- camera ---- (camF: frame kamera — saat dissolve, shot yang
    // memudar memakai kamera BEKU di key akhirnya (camF = b shot lama),
    // sementara dunia (ombak, hujan, karakter) tetap beranimasi di f.)
    const c = camAt(camF ?? f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(0);
    cam.fov = c.fov; cam.near = 0.2; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    // MICRO-VIBRATION (kit stickman 2.5D): ±1.8 px deterministic handheld drift.
    // ONETAKE: float dua-sinus WAJIB NOL di rest (floatEnv) + shake saat
    // kilat (shakeAt, decay, amplitudo px dibagi zoom via pxW).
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
    this.rim.color.set(light === "storm" ? "#b9ccff" : "#ffd9a0"); // badai: rim dingin; tenang: rim hangat
    // kilat S5 (f975, kata "harder"): boost sun + hemi
    const fl = flashAt(f);
    this.hemi.intensity = L.hemiI + fl * 1.2;
    this.sun.intensity = L.sunI + fl * 1.5;
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...LOOK[light].bounce); TONE.uSat.value = LOOK[light].sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    // ---- sky, fog, sun disc + halo, clouds ----
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color);
    this.fog.near = L.fogNear;
    this.fog.far = L.fogFar;
    scene.fog = this.fog; scene.background = null;
    // badai: matahari TERTUTUP awan — tidak ada sun disc. Tenang: matahari
    // emas rendah (HDR, lolos bloom threshold 1,0).
    // v2 (cacat 4): posisi cakram BISA di-override per shot via
    // sunDiscAz/sunDiscEl (S7d: az 25, el 7 — matahari DI DALAM frame,
    // di depan haluan) — arah CAHAYA tetap ikut preset (az 135) supaya
    // dek tidak backlit gelap; hanya cakramnya yang dipindah.
    const isCalm = light === "calm";
    this.sunDisc.visible = isCalm; this.sunHalo.visible = isCalm;
    if (isCalm) {
      const ss2 = s as ShotDef & { sunDiscAz?: number; sunDiscEl?: number };
      const discDir = ss2.sunDiscAz != null
        ? this.shotSun(id, s, { ...L, az: ss2.sunDiscAz, el: ss2.sunDiscEl ?? L.el })
        : sunDir;
      // v2e: skala cakram per shot — S7d (sunDiscAz diset) pakai 100 m
      // (7°) + bokehScale 0,4 di shot 10 (Easy.tsx): v2d skala 60 m +
      // bokeh 1,5 -> cakram di 800 m ter-blur DOF jadi hilang (terbukti
      // s7d-f2100 v2d). Skala default 140 m tetap untuk shot tenang lain.
      const discScale = ss2.sunDiscAz != null ? 100 : 140;
      this.sunDisc.position.copy(cam.position).addScaledVector(discDir, 800);
      this.sunDisc.scale.set(discScale, discScale, 1);
      this.sunHalo.position.copy(this.sunDisc.position);
      this.sunHalo.scale.set(discScale * 3, discScale * 3, 1);
    }
    for (let i = 0; i < this.clouds.length; i++) {
      const m2 = this.clouds[i];
      m2.lookAt(cam.position.x, m2.position.y, cam.position.z);
      (m2.material as THREE.MeshBasicMaterial).color.set(isCalm ? "#fff2d8" : "#5a5a66");
      (m2.material as THREE.MeshBasicMaterial).opacity = isCalm ? 0.9 : 0.95;
    }
    // ---- lentera buritan: lampu kapal hangat, flicker 2-sinus ----
    this.lantern.intensity = (isCalm ? 3 : 10) * (0.9 + 0.07 * Math.sin(f * 0.7) + 0.03 * Math.sin(f * 1.9));
    // ---- hujan: streak jatuh di sekitar kamera (deras di S5) ----
    {
      const speed = 0.32 * rainAt(f);
      this.rainMat.opacity = 0.32 + 0.16 * rainAt(f) / 1.6;
      this.rain.forEach((streak, i) => {
        const sx = hh(i, 3) * 30 - 15, sz = hh(i, 7) * 30 - 15;
        const fall = ((f * speed + hh(i, 11) * 12) % 12);
        streak.position.set(cam.position.x + sx, cam.position.y + 6 - fall, cam.position.z + sz);
        streak.visible = rainAt(f) > 0;
      });
    }
    // ---- laut 3D: vertex sinus per frame (amplitudo waveHeightAt) ----
    const amp = waveHeightAt(f), phase = oceanPhaseAt(f);
    {
      const base = this.set.oceanBase, pos = this.oceanPos;
      for (let i = 0; i < pos.count; i++) {
        const x = base[i * 3], z = base[i * 3 + 2];
        pos.setY(i, this.waveY(x, z, f, amp, phase));
      }
      pos.needsUpdate = true;
      this.set.oceanMesh.geometry.computeVertexNormals();
    }
    // ---- buih mengambang mengikuti ombak di sekitar lambung ----
    this.set.foamPatches.forEach((foam, i) => {
      const x = foam.position.x, z = foam.position.z;
      foam.position.y = -2.2 + this.waveY(x, z, f, amp, phase) + 0.06;
      (foam.material as THREE.MeshBasicMaterial).opacity = 0.6 + 0.15 * Math.sin(f * 0.1 + i);
    });
    // ---- semprotan laut di haluan (badai saja) ----
    this.set.spray.forEach((s2, i) => {
      const prog = ((f * 0.08 + i * 0.37) % 1.5) / 1.5;
      s2.visible = f < 1578;
      s2.position.y = -1.4 + prog * 1.5;
      (s2.material as THREE.MeshBasicMaterial).opacity = 0.7 * (1 - prog);
    });
    // ---- sekoci + kapal jauh mengambang mengikuti ombak ----
    // (grup DALAM sekoci — pivot di pusat sekoci, bukan di 0,0,0;
    // v1 menggerakkan lifeboatGroup (0,0,0) -> sekoci tenggelam + mengayun)
    {
      const lb = this.set.lifeboat;
      lb.position.y = -2.1 + this.waveY(6, 9, f, amp, phase) * 0.4;
      lb.rotation.z = 0.05 * Math.sin(f * 0.05);
      lb.rotation.x = 0.03 * Math.sin(f * 0.07 + 1);
      const fs = this.set.farShipGroup;
      fs.position.y = -2.2 + this.waveY(-20, 6.5, f, amp, phase) * 0.3; // C1: posisi kapal jauh baru (-20, 6,5)
      fs.rotation.z = 0.04 * Math.sin(f * 0.06 + 2);
    }
    // ---- kaleng minyak di tangan Raka (S1 hook + S5 jalan/tuang) ----
    {
      const can = oilCanAt(f);
      const canG = this.set.oilCanGroup;
      canG.visible = can.visible;
      if (can.visible) {
        const rak = rakaAt(f);
        const right = this.tmpA.setFromMatrixColumn(cam.matrixWorld, 0);
        // Kaleng di tangan yang MENGGANTUNG (lengan turun, bukan terulur):
        // tangan menggantung tergambar di design (416, 795) = 0,24 m ke
        // kanan, 0,38 m di atas sol (skala kartu 0,97) — kaleng di PINGGUL,
        // ujung moncong 0,56 m di atas sol, jelas di bawah dagu (1,04)
        // dari sudut mana pun (v1: tangan terulur "write" (0,30/0,85) ->
        // kaleng setinggi wajah, menutupi wajah Raka, terbukti S1 f15 +
        // S5 f1100-1102).
        // Saat BERJALAN (side view, f948-1070): kaleng dibawa di depan
        // badan (0,14 kanan, 0,35 atas) — dekat tangan yang mengayun
        // (~0,07/0,38), moncong 0,61 m di atas sol, jelas di bawah dagu
        // (v2: (0,12/0,65) -> moncong 0,83 m di atas sol, tepat setinggi
        // dagu dan condong ke wajah, terbukti S5 f1050; v2b (0,14/0,42)
        // -> moncong 0,68 m, ujung moncong masih menyentuh rahang Raka di
        // still f1050 karena moncong 0,26 m DI ATAS gagang).
        // Pegangan cincin kaleng (offset lokal +0,10) HARUS tepat di tangan:
        // posisi kaleng = tangan - right*0,10.
        const walking = f >= 948 && f < 1070;
        const hand = this.tmpB.set(
          rak[0] + right.x * (walking ? 0.14 : 0.24),
          rak[1] + 0.18 + (walking ? 0.35 : 0.38),
          rak[2] + right.z * (walking ? 0.14 : 0.24),
        );
        canG.position.set(hand.x - right.x * 0.10, hand.y, hand.z - right.z * 0.10);
        // tuang: kaleng miring 1,2 rad ke arah laut (+z, melewati pagar)
        canG.rotation.set(can.pouring ? 1.2 : 0, 0, 0);
        canG.rotation.y = Math.atan2(cam.position.x - rak[0], cam.position.z - rak[2]);
        if (can.pouring) {
          // moncong kaleng (offset lokal -0,09 / +0,36) setelah rotasi,
          // dari posisi kaleng (bukan dari tangan — kaleng digeser -right*0,10)
          const spout = this.tmpC.set(-0.09, 0.36, 0).applyQuaternion(canG.quaternion).add(canG.position);
          // v2c: ujung aliran di permukaan minyak yang dinaikkan (y -1,90).
  const waterEnd = new THREE.Vector3(spout.x, -1.90, 3.4); // melewati pagar ke laut
          this.setStrut(this.set.pourStream, spout, waterEnd);
          this.set.pourStream.visible = true;
          this.set.pourSplash.visible = true;
          // v2c: splash naik -2,04 -> -1,90 (di atas puncak sisa zona datar).
    this.set.pourSplash.position.set(waterEnd.x, -1.90, waterEnd.z);
          const sp = 0.8 + 0.2 * Math.sin(f * 0.5);
          this.set.pourSplash.scale.set(sp, sp, 1);
        } else {
          this.set.pourStream.visible = false;
          this.set.pourSplash.visible = false;
        }
      } else {
        this.set.pourStream.visible = false;
        this.set.pourSplash.visible = false;
      }
    }
    // ---- sendok teh di tangan Franklin (S4, kolam) ----
    {
      const sp = spoonAt(f);
      const spG = this.set.spoonGroup;
      spG.visible = sp.visible;
      if (sp.visible) {
        const fra = franklinAt(f);
        const right = this.tmpA.setFromMatrixColumn(cam.matrixWorld, 0);
        // tangan kanan terulur (prop "write"): 0,30 m ke kanan layar,
        // 0,85 m di atas sol (sama seperti kaleng Raka).
        const hand = this.tmpB.set(fra[0] + right.x * 0.30, fra[1] + 0.85, fra[2] + right.z * 0.30);
        // v2b (cacat 9): sendok DIGENGGAM + DI ATAS KOLAM — mangkuk 0,30 m
        // ke kanan-layar (-x, BARAT, ke arah kolam) dari tangan, gagang
        // menunjuk KEMBALI ke tangan (yaw -90° + tilt urutan YXZ: gagang
        // ke timur, mangkuk menukik ke barat/atas kolam saat menuang).
        // Franklin di (65,40), kolam r 4,5 berpusat (60,40): mangkuk di
        // x 64,4 = 0,1 m di atas air sisi timur kolam. v2a: Franklin di
        // barat kolam + yaw +90° -> sendok menjauh dari kolam (terbukti
        // s4-f850). v1: gagang menunjuk ke bawah -> sendok menggantung
        // seperti bandul (terbukti v2-s-800).
        spG.position.set(hand.x - 0.30, hand.y - 0.05, hand.z);
        spG.rotation.order = "YXZ";
        // miring ke kolam; saat menuang, mangkuk menukik lebih dalam
        spG.rotation.set(sp.pouring ? 0.5 : 0.15, -Math.PI / 2, 0);
      }
    }
    // ---- sheen minyak (lapisan berkilau): skala + opasitas per fungsi story ----
    // v2: opasitas PER DISC — makro filmnya harus TERBACA (0,22+0,38v,
    // tekstur marmer vivid), tenang SANGAT redup (0,08+0,15v, emas pucat —
    // v1: 0,12+0,28v pelangi jenuh = blob ungu di air tenang, terbukti
    // s7d-f2100). Kolam/tuang tetap tipis (0,12+0,28v).
    const setSheen = (mesh: THREE.Mesh, v: number, gate: boolean, base = 0.12, gain = 0.28) => {
      mesh.visible = gate && v > 0.02;
      if (!mesh.visible) return;
      const s = 0.15 + 0.85 * v;
      mesh.scale.set(s, s, 1);
      (mesh.material as THREE.MeshBasicMaterial).opacity = base + gain * v;
    };
    setSheen(this.set.sheenPond, pondSheenAt(f), f >= 694 && f < 941);
    // C3 (Video 108 ronde 2): pour sheen DIGATE f < 1221 — v5 pour (r 4,
    // di (1,5,4,5), opasitas 0,40) TETAP TAMPIL selama S6 makro dan
    // menutupi SELURUH frame makro (8 m vs frame ~2,3 m) di bawah macro
    // sheen -> sup pelangi ganda, air tak terlihat. Kini S6 hanya macro
    // sheen (r 2, film tipis) di atas air biru; pour->macro serah-terima
    // di cut shot S5->S6 (f1221).
    setSheen(this.set.sheenPour, pourSheenAt(f), f >= 1090 && f < 1221);
    setSheen(this.set.sheenMacro, macroSheenAt(f), f >= 1221 && f < 1578, 0.12, 0.22); // v2d: opasitas 0,22+0,38v -> 0,12+0,22v (film tipis, bukan cat neon)
    setSheen(this.set.sheenCalm, calmSheenAt(f), f >= 1578, 0.08, 0.15);
    // ---- garis angin S6 (meluncur di atas air makro, memudar f1400-1569) ----
    {
      const inMacro = f >= 1221 && f < 1578;
      const fade = 1 - smooth((f - 1400) / 169);
      this.set.windStreaks.forEach((w, i) => {
        w.visible = inMacro;
        if (!inMacro) return;
        w.position.x = 1 + ((f * 0.02 + i * 0.7) % 4);
        (w.material as THREE.MeshBasicMaterial).opacity = 0.30 * fade; // v2: 0,11 -> 0,30 (garis angin TERBACA di atas patch riak + sheen marmer)
      });
    }
    // ---- ombak pecah di pagar S5 (v2, cacat 8): buih putih berdenyut di
    // tepi pagar dekat titik tuang, hanya selama S5 (f948-1214). ----
    {
      const inStorm = f >= 948 && f < 1214;
      this.set.crashSpray.forEach((c, i) => {
        c.visible = inStorm;
        if (!inStorm) return;
        const pulse = 0.6 + 0.4 * Math.sin(f * 0.35 + i * 1.7);
        (c.material as THREE.MeshBasicMaterial).opacity = 0.4 * pulse;
        const sc = 0.8 + 0.35 * Math.sin(f * 0.3 + i * 2.1);
        c.scale.set(sc, sc, 1);
        c.position.y = -0.8 + (i % 3) * 0.4 + 0.12 * Math.sin(f * 0.4 + i);
      });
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
