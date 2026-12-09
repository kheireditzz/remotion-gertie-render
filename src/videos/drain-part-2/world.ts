// Drain Part 2 — EASY-RENDER world (DrainPart2Easy, 1080x1920, 30 fps, 1874 frames, v2 retensi).
// SATU gang perumahan Indonesia dalam SATU dunia statis (buildDrain):
// jalan aspal + got beton terbuka (z 3,0) + rumah 2 baris + GENANGAN SURUT
// tipis y 0,03 (Part 1: 0,12 sebetis) + gerimis ringan S1-S5 (fade ke 0 di S6,
// 0 di S7-S8) + matahari pagi S7-S8 (light "morning", sun disc terlihat) +
// lampu beranda HDR + spanduk LAMA (di tangan Raka S1-S5, disandarkan S6-S8)
// + spanduk BARU "KEEP OUR DRAIN CLEAN" (S8) + benda tarikan di posisi
// istirahat sejak f0 + 3 ember + 2 sikat + palu + tumpukan lumpur + daun
// beterbangan S4 + air got mengalir deras S7-S8.
// TIDAK ADA KILAT di Part 2 (flashAt selalu 0). TIDAK ADA wading/riak S6
// (tidak ada yang mengarungi banjir — mereka bekerja di tepi got).
// TEMPLATE UPGRADE (5 Des 2026, standar wajib): ACES + MSAA 4 + GTAO (N8AO)
// + shadow map 4096 + PMREM environment dari langit. Bloom thr 1,0.
// Anti-flicker: bidang lantai/dinding berjarak 0,05-0,1 m, tidak koplanar.
// Hujan deterministik, tanpa Math.random().
// BLOOM (pelajaran KapalShort 7 Des 2026): sumber cahaya HARUS HDR
// (warna > 1,0) supaya lolos threshold bloom 1,0 — lampu beranda
// (2.0,1.1,0.35), jendela hangat (1.6,1.0,0.45).
import * as THREE from "three";
import { V } from "./build";
import { buildDrain } from "./buildRandom";
import type { DrainSet } from "./buildRandom";
import { ctex } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, SHOTS, camAt, ShotDef, lightAt,
  flashAt, rainAt, shoeAt, ballAt, kiteAt, oldBannerAt, newBannerAt,
  mapFoldAt, grateLiftAt, flowAt, scrubAt, hammerTapAt, leavesVisibleAt,
  shakeAt, floatEnv, rakaAt, tommyAt, hartonoAt, smooth, RUSHED_F } from "./story"; // shakeAt + floatEnv: ONETAKE (Kondo 8 Des ~02:12 WIB)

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

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight; private fill: THREE.DirectionalLight; private rim: THREE.DirectionalLight;
  private fireLight: THREE.PointLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#c8ccd4", 25, 600);
  private sunDisc: THREE.Sprite; private sunHalo: THREE.Sprite;
  private sunCache = new Map<string, THREE.Vector3>();
  private pmrem: THREE.PMREMGenerator | null = null; private envRT: THREE.WebGLRenderTarget | null = null; private envKey = "";
  private clouds: THREE.Mesh[] = [];
  private set: DrainSet;
  private rain: THREE.Mesh[] = [];
  private rainMat: THREE.MeshBasicMaterial;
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
    this.sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: discTex(), color: new THREE.Color(6.0, 4.4, 2.4), fog: false, depthWrite: false }));
    this.sunHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: new THREE.Color(1, 1, 1), fog: false, depthWrite: false, depthTest: true,
      transparent: true, blending: THREE.AdditiveBlending }));
    this.sunDisc.renderOrder = -0.5; this.sunHalo.renderOrder = 5;
    for (const m of [this.sunDisc, this.sunHalo]) { m.frustumCulled = false; m.layers.set(NOINK); R.add(m); }
    this.hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 1.4);
    this.sun = new THREE.DirectionalLight("#d8dce8", 0.8);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(4096, 4096); // TEMPLATE UPGRADE: 4096 shadow map
    this.fill = new THREE.DirectionalLight("#9fb8ff", 0.35);
    this.rim = new THREE.DirectionalLight("#ffb066", 0.5);
    // warm point light — lampu beranda terdekat dari kamera (satu-satunya
    // point light hangat di scene; posisi diatur per frame di update()).
    this.fireLight = new THREE.PointLight("#ff7a1a", 0, 18, 1.8);
    this.fireLight.position.set(-6, 2.3, -5.1);
    R.add(this.hemi, this.sun, this.sun.target, this.fill, this.fill.target, this.rim, this.rim.target, this.fireLight);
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

    // ---- static world: gang Indonesia (buildDrain) ----
    this.set = buildDrain(R, {}, []);
    // ---- hujan: 120 streak jatuh di sekitar kamera (gerimis ringan Part 2:
    // streak 0,28 m, opasitas 0,32-0,48 seperti Part 1 — dikali rainAt(f),
    // jadi 0 saat hujan berhenti di S7-S8) ----
    this.rainMat = new THREE.MeshBasicMaterial({ color: "#c8d4e8", transparent: true, opacity: 0.48, depthWrite: false });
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

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = SHOTS[id - 1];
    const light = lightAt(f);
    const L = LIGHTS[light];
    // ---- camera ----
    const c = camAt(f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(0);
    cam.fov = c.fov; cam.near = 0.2; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    // MICRO-VIBRATION (kit stickman 2.5D): ±1.8 px deterministic handheld drift.
    // ONETAKE: float dua-sinus WAJIB NOL di rest (floatEnv) + shake saat
    // kilat (shakeAt, decay, amplitudo px dibagi zoom via pxW). Part 2:
    // shakeAt selalu 0 (tidak ada kilat/impact).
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
    this.rim.color.set(light === "morning" ? "#ffd9a0" : "#b9ccff"); // pagi: rim hangat
    // Part 2: tidak ada kilat — flashAt selalu 0, boost di bawah tidak berpengaruh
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
    // matahari pagi S7-S8: sun disc + halo TERLIHAT (hujan mendung S1-S6:
    // matahari tertutup awan — tidak ada sun disc).
    if (light === "morning") {
      this.sunDisc.visible = true; this.sunHalo.visible = true;
      this.sunDisc.position.copy(focus).addScaledVector(sunDir, 500);
      this.sunDisc.scale.set(90, 90, 1);
      this.sunHalo.position.copy(focus).addScaledVector(sunDir, 500);
      this.sunHalo.scale.set(220, 220, 1);
      (this.sunHalo.material as THREE.SpriteMaterial).opacity = 0.6;
    } else {
      this.sunDisc.visible = false; this.sunHalo.visible = false;
    }
    for (let i = 0; i < this.clouds.length; i++) {
      const m2 = this.clouds[i];
      m2.lookAt(cam.position.x, m2.position.y, cam.position.z);
      const cm = m2.material as THREE.MeshBasicMaterial;
      if (light === "morning") { cm.color.set("#f2e8d8"); cm.opacity = 0.85; }
      else { cm.color.set("#8a8a96"); cm.opacity = 0.9; }
    }
    // ---- lampu beranda: point light hangat di lampu terdekat dari fokus ----
    // Pagi (morning): lampu MATI (siang cerah) — hanya menyala saat hujan.
    {
      const houseXs = [-18, -12, -6, 0, 6, 12, 18];
      let best: [number, number, number] | null = null, bestD = Infinity;
      for (const hx of houseXs) for (const hz of [-5.1, 5.1]) {
        const lx = hx + 1.8, lz = hz;
        const d = (lx - focus.x) ** 2 + (lz - focus.z) ** 2;
        if (d < bestD) { bestD = d; best = [lx, 2.3, lz]; }
      }
      if (best) {
        this.fireLight.position.set(best[0], best[1], best[2]);
        // flicker 2-sinus (seperti lilin): lampu beranda hidup, hangat
        this.fireLight.intensity = light === "morning" ? 0 : 14 * (0.9 + 0.07 * Math.sin(f * 0.7) + 0.03 * Math.sin(f * 1.9));
      }
    }
    // ---- hujan: streak jatuh di sekitar kamera (gerimis ringan S1-S5,
    // fade ke 0 selama S6, 0 di S7-S8) ----
    {
      const ra = rainAt(f);
      const speed = 0.32 * Math.max(ra, 0.05);
      this.rainMat.opacity = 0.48 * ra;
      this.rain.forEach((streak, i) => {
        streak.visible = ra > 0.02;
        if (!streak.visible) return;
        const sx = hh(i, 3) * 30 - 15, sz = hh(i, 7) * 30 - 15;
        const fall = ((f * speed + hh(i, 11) * 12) % 12);
        streak.position.set(cam.position.x + sx, cam.position.y + 6 - fall, cam.position.z + sz);
      });
    }
    // ---- benda tarikan: sepatu/bola/layang di posisi istirahat sejak f0 ----
    // (kontinuitas Part 1 — bukan ditarik ulang). Layang REBAH DATAR di tanah.
    {
      const shoe = shoeAt(f);
      this.set.shoeGroup.visible = shoe.visible;
      if (shoe.visible) {
        this.set.shoeGroup.position.set(shoe.x, shoe.y, shoe.z);
        this.set.shoeGroup.rotation.y = shoe.rot;
      }
      const ball = ballAt(f);
      this.set.ballGroup.visible = ball.visible;
      if (ball.visible) {
        this.set.ballGroup.position.set(ball.x, ball.y, ball.z);
        this.set.ballGroup.rotation.y = ball.rot;
      }
      const kite = kiteAt(f);
      this.set.kiteGroup.visible = kite.visible;
      if (kite.visible) {
        // rebah datar di tanah (rotasi -1,42) — pelajaran Part 1: tegak =
        // papan menutupi kaki Raka.
        this.set.kiteGroup.position.set(kite.x, kite.y, kite.z);
        this.set.kiteGroup.rotation.set(-1.42, kite.rot, 0);
      }
    }
    // ---- spanduk LAMA: di tangan Raka S1-S5, disandarkan di beranda S6-S8 ----
    {
      const bn = oldBannerAt(f);
      this.set.bannerGroup.visible = bn.visible;
      if (bn.visible) {
        this.set.bannerGroup.position.set(bn.x, bn.y, bn.z);
        this.set.bannerGroup.rotation.set(bn.rotX, 0, bn.rotZ);
      }
    }
    // ---- spanduk BARU: tergantung di atas got, S8 saja ----
    {
      const nb = newBannerAt(f);
      this.set.newBannerGroup.visible = nb.visible;
      if (nb.visible) this.set.newBannerGroup.position.set(nb.x, nb.y, nb.z);
    }
    // ---- jaring serok: disandarkan di tiang beranda selatan (latar, S1-S8) ----
    {
      this.set.netGroup.visible = true;
      this.set.netGroup.position.set(1.66, 0.7, 4.5);
      this.set.netGroup.rotation.set(0.1, 0.2, 0.3);
    }
    // ---- peta got: di tanah S1-S2, dilipat Raka di S6 (15 frame) lalu hilang ----
    {
      const mp = mapFoldAt(f);
      this.set.mapGroup.visible = mp.visible;
      if (mp.visible) {
        const rak = rakaAt(f);
        this.set.mapGroup.scale.set(1 - mp.foldU * 0.85, 1, 1);
        this.set.mapGroup.position.set(
          0.3 + (rak[0] - 0.3) * mp.foldU,
          mp.foldU * 0.3,
          1.2 + (rak[2] - 1.2) * mp.foldU,
        );
      }
    }
    // ---- ember plastik (S6-S8): biru + hijau di tanah; merah di tangan Tommy
    // saat menyendok di S6, lalu kembali ke tanah S7-S8 ----
    {
      const show = f >= 1106;
      const tom = tommyAt(f);
      this.set.bucketGroups.forEach((b, i) => {
        b.visible = show;
        if (!show) return;
        if (i === 1 && f < 1324) {
          // ember merah di tangan Tommy: menyendok (naik-turun, miring)
          const scoop = Math.sin((f - 1106) * 0.25);
          b.position.set(tom[0] + 0.35, 0.45 + scoop * 0.12, tom[2] + 0.25);
          b.rotation.z = scoop * 0.3;
        } else {
          // S7 RONDE 2 (GATE f1550): ember HIJAU (i=2) di (3,6, 2,2) TEPAT
          // di garis pandang kamera->Tommy — menutupi kaki Tommy sampai
          // pinggang (Tommy terbaca berdiri DI DALAM ember). Ember MERAH
          // (i=1) di (2,8, 2,6) menutupi kaki Hartono. S7-S8: hijau geser ke
          // (2,2, 2,2) — foreground di antara Hartono & Raka, kaki keduanya
          // bebas; merah ke trotoar selatan (2,9, 3,8) — di belakang got,
          // tidak menutupi kaki siapa pun. S6 TIDAK berubah (posisi lama).
          const s7 = f >= 1331;
          const bx = s7 ? [-2.2, 2.9, 2.2][i] : [-2.2, 2.8, 3.6][i];
          const bz = s7 ? [2.6, 3.8, 2.2][i] : [2.6, 2.6, 2.2][i];
          b.position.set(bx, 0, bz);
          b.rotation.z = 0;
        }
      });
    }
    // ---- sikat gosok (S6-S8): sikat genggam di tangan Raka (menggosok
    // maju-mundur, sinkron kata "scrubbed" f1199) + sikat gagang panjang di
    // tangan Tommy; S7-S8 keduanya tergeletak di tepi got ----
    {
      const show = f >= 1106;
      const rak = rakaAt(f), tom = tommyAt(f);
      this.set.brushHandGroup.visible = show;
      this.set.brushLongGroup.visible = show;
      if (show) {
        if (f < 1324) {
          // S6: menggosok grate (gerakan maju-mundur ~2 Hz di atas grate x3)
          this.set.brushHandGroup.position.set(rak[0] + 0.3 + scrubAt(f), 0.32, rak[2] + 0.3);
          this.set.brushHandGroup.rotation.set(-0.6, 0, 0.2);
          this.set.brushLongGroup.position.set(tom[0] + 0.35, 0.5, tom[2] + 0.25);
          this.set.brushLongGroup.rotation.set(-0.7, 0, 0.3);
        } else {
          // S7-S8: tergeletak di tepi got (menapak tanah)
          this.set.brushHandGroup.position.set(1.0, 0.07, 3.6);
          this.set.brushHandGroup.rotation.set(0, 0.4, 0);
          this.set.brushLongGroup.position.set(2.0, 0.07, 3.6);
          this.set.brushLongGroup.rotation.set(0, -0.5, 0);
        }
      }
    }
    // ---- palu cakar (S8): di tangan Hartono, 2 ketuk sinkron "nailed" ----
    {
      const show = f >= 1588;
      const har = hartonoAt(f);
      this.set.hammerGroup.visible = show;
      if (show) {
        const tap = hammerTapAt(f);
        // memaku sudut bawah-timur spanduk baru (paku di 1,35 / 1,6 / 3,02)
        this.set.hammerGroup.position.set(har[0] - 0.1, 1.55 - tap, har[2] + 0.4);
        this.set.hammerGroup.rotation.set(0, 0, -0.5 - tap * 1.5);
      }
    }
    // ---- tumpukan lumpur (S6-S8): tumbuh selama S6, penuh di S7-S8 ----
    {
      const show = f >= 1106;
      this.set.mudPileGroup.visible = show;
      if (show) {
        const g = f >= 1324 ? 1 : 0.2 + 0.8 * smooth((f - 1106) / 218);
        this.set.mudPileGroup.scale.set(g, g, g);
      }
    }
    // ---- grate x3: diangkat Hartono di S7 (kata "lifted" f1352) ----
    {
      const gl = grateLiftAt(f);
      if (f >= 1588) {
        // S8: grate SUDAH diletakkan miring di tepi got (bersandar di bibir
        // got, y 0,35, rotX 0,9) — TIDAK melayang. (v1: lift=1,0 bertahan ke
        // S8 = grate miring melayang di y 0,71 di tengah frame S8.)
        this.set.grateLiftGroup.position.set(3.9, 0.35, 3.3);
        this.set.grateLiftGroup.rotation.set(0.9, 0, 0.3);
      } else {
        // S7 RONDE 2 (GATE f1550/f1600): v2 naik lurus + rotZ 0,6 = benda
        // gelap DIAGONAL dari pojok kiri-atas ke tangan Hartono — 4 palang
        // z (ke arah kamera) + 2 palang x terbaca TANGGA, bukan grate.
        // Akar: grate diangkat TEGAK menghadap kamera (rotX -1,15, rotZ 0)
        // — 4 palang jadi VERTIKAL + 2 palang jadi HORIZONTAL = grid
        // terbaca dari depan; posisi digeser ke x Hartono (2,6) + z 2,9
        // (di depan got, 0,5 m di depan Hartono) supaya kedua tepi di
        // tangan Hartono dan kepala TIDAK tertutup (RONDE 2b: pusat y 1,01
        // -> 0,85, tepi atas y 1,24 — JELAS di bawah dagu ~1,5; v2 tepi atas
        // y 1,40 masih menyentuh garis rambut di layar karena grate 0,5 m
        // di belakang Hartono). Interpolasi ikut lift: f<1352 tetap (3, 0,16, 3,0)
        // datar di got — S1-S6 tidak berubah.
        const lx = gl.lift;
        this.set.grateLiftGroup.position.set(3 - 0.4 * lx, 0.16 + lx * 0.69, 3.0 - 0.1 * lx);
        this.set.grateLiftGroup.rotation.set(lx * -1.15, 0, 0);
      }
    }
    // ---- air got mengalir deras (S7-S8): garis alir putih bergerak + buih;
    // opacity air got naik saat aliran mulai ----
    {
      const fl2 = flowAt(f);
      this.set.flowGroup.visible = fl2 > 0;
      this.set.foamGroup.visible = fl2 > 0;
      if (fl2 > 0) {
        this.set.flowGroup.children.forEach((streak, i) => {
          const ud = (streak as THREE.Mesh).userData;
          if (ud.fixed) {
            // streak "rush" di mulut got: tetap di tempat, goyang kecil
            streak.position.x = (ud.baseX as number) + Math.sin(f * 0.25 + i) * 0.06;
          } else {
            const x = -11 + (((f - RUSHED_F) * 0.09 + i * 2.2) % 22);
            streak.position.x = x;
          }
          ((streak as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = 0.5 + 0.4 * fl2;
        });
        this.set.foamGroup.children.forEach((foam, i) => {
          const s2 = 0.7 + 0.3 * Math.sin(f * 0.2 + i * 1.3);
          foam.scale.set(s2, s2 * 0.6, s2);
        });
      }
      this.set.drainWaterMat.opacity = 0.92 + 0.08 * fl2;
      // RONDE 2: air got ikut lebih terang/biru saat mengalir (S7-S8) —
      // permukaan cokelat lumpur saja tidak terbaca sebagai air deras.
      this.set.drainWaterMat.color.setHex(fl2 > 0 ? 0xcfe4ff : 0xffffff);
    }
    // ---- daun beterbangan (S4 cutaway angin, f548-810) ----
    {
      const show = leavesVisibleAt(f);
      this.set.leavesGroup.visible = show;
      if (show) {
        this.set.leavesGroup.children.forEach((leaf, i) => {
          const p = (((f - 548) / 140 + i / 12) % 1 + 1) % 1;
          leaf.position.set(-5 + p * 13, 1.2 + (1 - p) * 1.6 + Math.sin(p * 8 + i) * 0.4, 0.5 + Math.sin(i * 2.3) * 1.8);
          leaf.rotation.set(0.5 * Math.sin(f * 0.1 + i), 0, f * 0.05 + i);
        });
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
    return focus;
  }
}
