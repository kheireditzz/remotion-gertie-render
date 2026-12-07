// Drain Part 1 — EASY-RENDER world (DrainPart1Easy, 1080x1920, 30 fps, 1767 frames).
// SATU gang perumahan Indonesia dalam SATU dunia statis (buildDrain):
// jalan aspal basah + got beton terbuka (z 3,0) + rumah 2 baris + air banjir
// keruh y 0,12 + hujan streaks + 1 kilat S8 (f1117) + lampu beranda HDR +
// spanduk kuning (naik dari got S9) + benda tarikan (sepatu/bola/layang).
// TEMPLATE UPGRADE (5 Des 2026, standar wajib): ACES + MSAA 4 + GTAO (N8AO)
// + shadow map 4096 + PMREM environment dari langit. Bloom thr 1,0.
// Anti-flicker: bidang lantai/dinding berjarak 0,05-0,1 m, tidak koplanar.
// Hujan deterministik, tanpa Math.random(). Kilat = boost sun + hemi +
// overlay putih di Easy (flashAt).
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
  flashAt, rainAt, shoeAt, ballAt, kiteAt, bannerAt,
  shakeAt, floatEnv, rakaAt, tommyAt, KITE_F, smooth } from "./story"; // shakeAt + floatEnv: ONETAKE (Kondo 8 Des ~02:12 WIB)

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
  private ripples: THREE.Mesh[] = [];
  private rippleMat: THREE.MeshBasicMaterial;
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
    // ---- 10 awan hujan gelap, selalu terlihat (billboard ke arah kamera) ----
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
    // ---- hujan: 120 streak jatuh di sekitar kamera (repurpose pola salju) ----
    this.rainMat = new THREE.MeshBasicMaterial({ color: "#c8d4e8", transparent: true, opacity: 0.55, depthWrite: false });
    for (let i = 0; i < 120; i++) {
      const streak = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.28, 0.012), this.rainMat);
      streak.layers.set(NOINK);
      streak.rotation.z = 0.12; // hujan miring sedikit (angin)
      this.rain.push(streak);
      R.add(streak);
    }
    // ---- riak air: 6 cincin di sekitar kaki Raka saat mengarungi (S6) ----
    this.rippleMat = new THREE.MeshBasicMaterial({ color: "#e8e0c8", transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide });
    for (let i = 0; i < 6; i++) {
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.3, 0.38, 24), this.rippleMat);
      ring.rotation.x = -Math.PI / 2; ring.layers.set(NOINK);
      ring.visible = false;
      this.ripples.push(ring);
      R.add(ring);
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
    this.rim.color.set("#b9ccff"); // hujan mendung: rim dingin
    // kilat S8 (f1117, kata "heavier"): boost sun + hemi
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
    // hujan mendung: matahari TERTUTUP awan — tidak ada sun disc.
    this.sunDisc.visible = false; this.sunHalo.visible = false;
    for (let i = 0; i < this.clouds.length; i++) {
      const m2 = this.clouds[i];
      m2.lookAt(cam.position.x, m2.position.y, cam.position.z);
      (m2.material as THREE.MeshBasicMaterial).color.set("#8a8a96");
      (m2.material as THREE.MeshBasicMaterial).opacity = 0.9;
    }
    // ---- lampu beranda: point light hangat di lampu terdekat dari fokus ----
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
        this.fireLight.intensity = 14 * (0.9 + 0.07 * Math.sin(f * 0.7) + 0.03 * Math.sin(f * 1.9));
      }
    }
    // ---- hujan: streak jatuh di sekitar kamera (deras di S8) ----
    {
      const speed = 0.32 * rainAt(f);
      this.rainMat.opacity = 0.32 + 0.16 * rainAt(f) / 1.6;
      this.rain.forEach((streak, i) => {
        const sx = hh(i, 3) * 30 - 15, sz = hh(i, 7) * 30 - 15;
        const fall = ((f * speed + hh(i, 11) * 12) % 12);
        streak.position.set(cam.position.x + sx, cam.position.y + 6 - fall, cam.position.z + sz);
      });
    }
    // ---- riak air di kaki Raka/Tommy saat mengarungi (S6) ----
    {
      const wading = f >= 766 && f < 857;
      const rak = rakaAt(f), tom = tommyAt(f);
      this.ripples.forEach((ring, i) => {
        ring.visible = wading;
        if (!wading) return;
        const feet = i < 3 ? rak : tom;
        const ph = ((f * 0.05 + i * 0.33) % 1);
        ring.position.set(feet[0] + Math.sin(i * 2.1) * 0.2, 0.13, feet[2] + Math.cos(i * 1.7) * 0.2);
        const s2 = 0.4 + ph * 0.9;
        ring.scale.set(s2, s2, 1);
        (ring.material as THREE.MeshBasicMaterial).opacity = 0.5 * (1 - ph);
      });
    }
    // ---- benda tarikan: sepatu f820 / bola f853 / layang f888 ----
    {
      const shoe = shoeAt(f);
      this.set.shoeGroup.visible = shoe.visible;
      if (shoe.visible) {
        this.set.shoeGroup.position.set(shoe.x, Math.max(0.02, shoe.y), shoe.z);
        this.set.shoeGroup.rotation.y = shoe.rot;
      }
      const ball = ballAt(f);
      this.set.ballGroup.visible = ball.visible;
      if (ball.visible) {
        this.set.ballGroup.position.set(ball.x, Math.max(0.02, ball.y), ball.z);
        this.set.ballGroup.rotation.y = ball.rot;
      }
      const kite = kiteAt(f);
      this.set.kiteGroup.visible = kite.visible;
      if (kite.visible) {
        // settle 0->1: tegak saat naik, rebah datar di tanah saat sudah diletakkan.
        const kSettle = smooth(Math.max(0, f - KITE_F - 12) / 20);
        this.set.kiteGroup.position.set(kite.x, Math.max(0.02, kite.y) + 0.3 * (1 - kSettle), kite.z);
        this.set.kiteGroup.rotation.set(-0.4 - 1.02 * kSettle, kite.rot, 0.3 * (1 - kSettle));
      }
    }
    // ---- spanduk: naik dari got S9 (f1341-1478), lalu bergoyang ----
    {
      const bn = bannerAt(f);
      this.set.bannerGroup.visible = bn.visible;
      if (bn.visible) {
        this.set.bannerGroup.position.set(0.5, bn.y, 2.7);
        this.set.bannerGroup.rotation.z = bn.sway;
      }
    }
    // ---- jaring serok: di tangan Raka saat mengarungi + menarik (S6-S7) ----
    {
      const inHand = f >= 766 && f < 1100;
      this.set.netGroup.visible = inHand;
      if (inHand) {
        const rak = rakaAt(f);
        const pulling = (f >= 816 && f < 840) || (f >= 849 && f < 872) || (f >= 884 && f < 907);
        this.set.netGroup.position.set(rak[0] + 0.35, pulling ? 0.35 : 0.85, rak[2] + 0.2);
        this.set.netGroup.rotation.set(pulling ? -0.9 : -0.2, 0, 0.4);
      }
    }
    // ---- peta got: muncul saat Raka menggambar (S5, f>=652) ----
    this.set.mapGroup.visible = f >= 652;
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
