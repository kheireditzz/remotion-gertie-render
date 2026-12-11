// Video 128 world — ACES/MSAA4 (main), shadow 4096, PMREM sky, PBR props,
// kamera smooth + float nol saat rest, prop dianimasikan per shot.
import * as THREE from "three";
import { buildWorld, poseFlex, WorldSet, V } from "./build";
import { ctex } from "./paint";
import { LIGHTS, LOOK, LightPreset, WorldLook } from "./lights";
import { TONE, CHAR, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, SHOTS, camAt, ShotDef, lightAt, shakeAt, floatEnv, rakaAt, tommyAt, smooth } from "./story";

const discTex = () => ctex("sunDisc128", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 58, 64, 64, 64);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});
const haloTex = () => ctex("sunHalo128", 256, 256, (g) => {
  const im = g.createImageData(256, 256);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
    const u = Math.hypot(x - 127.5, y - 127.5) / 128;
    const a = (0.55 * Math.exp(-((u / 0.25) ** 2)) + 0.35 * Math.exp(-((u / 0.6) ** 2))) * (1 - Math.min(1, Math.max(0, (u - 0.8) / 0.2)));
    const i = (y * 256 + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = Math.round(255 * Math.min(1, a));
  }
  g.putImageData(im, 0, 0);
});

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = []; private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight;
  private fill: THREE.DirectionalLight; private rim: THREE.DirectionalLight;
  private lantern: THREE.PointLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#b8d0ec", 30, 380);
  private sunDisc: THREE.Sprite; private sunHalo: THREE.Sprite;
  private sunCache = new Map<string, THREE.Vector3>();
  private pmrem: THREE.PMREMGenerator | null = null;
  private envRT: THREE.WebGLRenderTarget | null = null; private envKey = "";
  private clouds: THREE.Mesh[] = [];
  private set: WorldSet;
  private frustum = new THREE.Frustum(); private m4 = new THREE.Matrix4();
  private v = new THREE.Vector3(); private sph = new THREE.Sphere();
  private tmpA = new THREE.Vector3();

  constructor() {
    const R = this.root;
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
    this.sunHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: new THREE.Color(1, 1, 1), fog: false, depthWrite: false, transparent: true, blending: THREE.AdditiveBlending }));
    this.sunDisc.renderOrder = -0.5; this.sunHalo.renderOrder = 5;
    for (const m of [this.sunDisc, this.sunHalo]) { m.frustumCulled = false; m.layers.set(NOINK); R.add(m); }
    this.hemi = new THREE.HemisphereLight("#9cc0e8", "#6a7a5a", 1.1);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.6);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(4096, 4096);
    this.fill = new THREE.DirectionalLight("#9fb8ff", 0.35);
    this.rim = new THREE.DirectionalLight("#ffd9a0", 0.5);
    this.lantern = new THREE.PointLight("#ffb066", 0, 14, 1.6);
    R.add(this.hemi, this.sun, this.sun.target, this.fill, this.fill.target, this.rim, this.rim.target, this.lantern);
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
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1),
        new THREE.MeshBasicMaterial({ map: cloudTex, transparent: true, opacity: 0.95, depthWrite: false, fog: false }));
      const w = 100 + (i % 4) * 20;
      m.position.set(Math.cos(a) * d, 110 + (i % 3) * 30, Math.sin(a) * d); m.scale.set(w, w / 2, 1);
      m.layers.set(NOINK); this.clouds.push(m); R.add(m);
    }
    this.set = buildWorld(R);
  }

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
    const az = THREE.MathUtils.degToRad(L.az), el = THREE.MathUtils.degToRad(L.el);
    const hx = fx * Math.cos(az) - fz * Math.sin(az), hz = fz * Math.cos(az) + fx * Math.sin(az);
    v = new THREE.Vector3(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
    this.sunCache.set(key, v);
    return v;
  }
  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  public applySkyEnvironment(renderer: THREE.WebGLRenderer, scene: THREE.Scene, lightKey: string): void {
    if (this.envKey === lightKey && this.envRT) { scene.environment = this.envRT.texture; return; }
    this.pmrem ??= new THREE.PMREMGenerator(renderer);
    const skyScene = new THREE.Scene();
    const dome = this.sky.clone(); dome.position.set(0, 0, 0); dome.layers.set(0);
    skyScene.add(dome);
    this.envRT?.dispose();
    this.envRT = this.pmrem.fromScene(skyScene, 0.04, 0.1, 2000);
    scene.environment = this.envRT.texture;
    this.envKey = lightKey;
  }

  private props(id: number, f: number, cam: THREE.PerspectiveCamera) {
    const S = this.set, rak = rakaAt(f), tom = tommyAt(f);
    const sawOsc = Math.sin(f / 36 * Math.PI * 2);
    // hero chainsaw di tangan Raka (hook, callback, CTA)
    S.heroSaw.visible = id === 1 || id === 13 || id === 14;
    if (S.heroSaw.visible) {
      const vib = id === 1 ? Math.sin(f * 2.1) * 0.005 : 0;
      S.heroSaw.position.set(rak[0] - 0.07, 0.38 + vib, rak[2] + 0.34);
      S.heroSaw.rotation.set(0, -1.05, id === 14 ? 0.10 : 0.28);
    }
    // flexible saw utama
    S.flex.group.visible = [2, 3, 5, 7, 8].includes(id);
    if (id === 2) { // diangkat Aitken di atas meja, bolak-balik pelan
      const o = Math.sin(f * 0.14) * 0.07;
      poseFlex(S.flex, V(-17.48 + o, 1.02, -1.42), V(-16.94 - o, 1.02, -1.58), 0.05, 0.03);
    } else if (id === 3) {
      poseFlex(S.flex, V(-17.15, 0.95, -1.42), V(-16.55, 0.95, -1.62), 0.05, 0.008);
    } else if (id === 5 || id === 7) { // di tangan Raka, demo dua tangan di udara
      const o = id === 5 ? sawOsc * 0.055 : 0;
      poseFlex(S.flex, V(rak[0] - 0.18 + o, 0.68, rak[2] + 0.36), V(rak[0] + 0.18 - o, 0.68, rak[2] + 0.36), 0.04, 0.04);
    } else if (id === 8) { // top-down: rantai melentur mengelilingi sudut peraga
      const o = Math.sin(f * 0.16) * 0.06;
      poseFlex(S.flex, V(-16.05 + o, 1.00, -1.28), V(-14.95 - o, 1.00, -1.28), 0.34, 0.01);
    }
    S.jeffFlex.group.visible = id >= 2 && id <= 10;
    S.book.visible = id >= 2 && id <= 10;
    // osteotome + engkol berputar
    S.osteo.group.visible = id === 9;
    if (S.osteo.group.visible) {
      S.osteo.crank.rotation.z = -(f % 45) / 45 * Math.PI * 2;
      S.osteo.chain.position.x = 0.32 + Math.sin(f * 0.55) * 0.012;
    }
    S.sandwich.visible = id === 7;
    if (S.sandwich.visible) {
      S.sandwich.position.set(tom[0], 0.70, tom[2] + 0.38);
      S.sandwich.rotation.set(-0.35, 0.55, 0.05); S.sandwich.scale.setScalar(1.25);
    }
    // penebang + chainsaw motong log + serbuk
    S.lumberSaw.visible = id === 12 || id === 13;
    if (id === 12) {
      const vib = Math.sin(f * 2.4) * 0.008;
      const cut = smooth((f - 1745) / 66);
      S.lumberSaw.position.set(2.62, 0.78 - cut * 0.16 + vib, -2.02);
      S.lumberSaw.rotation.set(0, 0.85, -0.42);
    } else if (id === 13) {
      S.lumberSaw.position.set(1.28, 0.52, -2.32);
      S.lumberSaw.rotation.set(0, -0.3, 0.15);
    }
    S.logSlice.visible = id === 12 || id === 13;
    if (S.logSlice.visible) {
      const drop = id === 12 ? smooth((f - 1795) / 22) : 1;
      S.logSlice.position.set(3.28 + drop * 0.25, 0.42 - drop * 0.24, -1.28 + drop * 0.35);
      S.logSlice.rotation.set(drop * 1.2, 0.5, Math.PI / 2 * (1 - drop) + drop * 0.3);
    }
    const dustPos = S.sawdust.geometry.attributes.position as THREE.BufferAttribute;
    S.sawdust.visible = id === 12;
    if (S.sawdust.visible) {
      for (let i = 0; i < dustPos.count; i++) {
        const u = ((f * 0.045 + i * 0.618) % 1);
        const ang = i * 2.399, sp = 0.35 + (i % 7) * 0.09;
        dustPos.setXYZ(i,
          2.78 + Math.cos(ang) * sp * u + u * 0.55,
          0.62 + Math.sin(ang * 3) * 0.18 * u - u * u * 0.55,
          -1.72 + Math.sin(ang) * sp * u + u * 0.30);
      }
      dustPos.needsUpdate = true;
    }
    S.baby.visible = id === 2 || id === 10;
    if (S.baby.visible) {
      const bob = Math.sin(f * 0.10) * 0.015;
      S.baby.position.set(-14.80, 0.72 + bob, -0.68);
      S.baby.rotation.set(0, 0.25, 0.08);
    }
    S.tommyLog.visible = id === 1;
    if (S.tommyLog.visible) {
      S.tommyLog.position.set(tom[0], 0.66, tom[2] + 0.34);
      S.tommyLog.rotation.set(0, 0.15, 0.06);
    }
    S.helmet.visible = id === 11 || id === 12 || id === 13;
    if (S.helmet.visible) {
      const hx = id === 11 ? 18.6 : id === 13 ? 1.28 : 2.7, hz = id === 11 ? -0.9 : id === 13 ? -2.7 : -2.5;
      S.helmet.position.set(hx, 1.34, hz);
      S.helmet.rotation.y = Math.atan2(cam.position.x - hx, cam.position.z - hz);
    }
  }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene, camF?: number) {
    const t = f / FPS, s = SHOTS[id - 1];
    const light = lightAt(f);
    const L: LightPreset = LIGHTS[light], K: WorldLook = LOOK[light];
    const c = camAt(camF ?? f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(0);
    cam.fov = c.fov; cam.near = 0.15; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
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
    const sunDir = this.shotSun(id, s, L);
    const indoorL = (id >= 2 && id <= 10) || id === 11;
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground);
    this.hemi.intensity = (L.hemiI + 0.25) * (indoorL ? 0.74 : id === 14 ? 1.55 : 1.36);
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI * (indoorL ? 0.78 : id === 14 ? 1.45 : 1.30);
    const Rr = THREE.MathUtils.clamp(dist * 1.15 + 7, 12, 95);
    this.sun.position.copy(focus).addScaledVector(sunDir, 220); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 480; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    this.v.subVectors(focus, cam.position).normalize();
    this.fill.position.copy(cam.position); this.fill.target.position.copy(focus); this.fill.intensity = 0.45;
    this.rim.position.copy(focus).addScaledVector(this.v, 150); this.rim.target.position.copy(focus);
    this.rim.intensity = 0.5; this.rim.color.set("#ffd9a0");
    // lampu hangat interior klinik/toko
    const indoor = (id >= 2 && id <= 10) || id === 11;
    this.lantern.intensity = indoor ? 11 : 0;
    this.lantern.position.set(focus.x, 3.4, focus.z + 1.6);
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term;
    TONE.uBounce.value.set(...K.bounce); TONE.uSat.value = K.sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color); this.fog.near = L.fogNear; this.fog.far = L.fogFar;
    scene.fog = this.fog; scene.background = null;
    const outdoor = !(id >= 2 && id <= 11);
    this.sunDisc.visible = outdoor; this.sunHalo.visible = outdoor;
    if (outdoor) {
      this.sunDisc.position.copy(cam.position).addScaledVector(sunDir, 800);
      this.sunDisc.scale.set(90, 90, 1);
      this.sunHalo.position.copy(cam.position).addScaledVector(sunDir, 790);
      this.sunHalo.scale.set(320, 320, 1);
    }
    for (const m2 of this.clouds) {
      m2.visible = outdoor;
      m2.lookAt(cam.position.x, m2.position.y, cam.position.z);
      (m2.material as THREE.MeshBasicMaterial).color.set(light === "golden" ? "#fff2d8" : "#ffffff");
    }
    this.props(id, f, cam);
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const st = stage(id, t, f, { pos: cam.position, right });
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    let ai = 0; const used: Actor[] = [];
    for (const p2 of st.places) {
      const sc2 = p2.scale ?? 1;
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p2.x, p2.y + 1.1 * sc2, p2.z), 3.5))) continue;
      const a = this.actor(ai++);
      const [w, h, k] = p2.size ?? [300, 500, 0.5];
      a.r = this.pool.req(p2.key, w, h, k, p2.draw, p2.pen);
      a.mesh.visible = true;
      a.mesh.position.set(p2.x, p2.y, p2.z);
      a.mesh.rotation.set(0, p2.yaw ?? Math.atan2(cam.position.x - p2.x, cam.position.z - p2.z), 0);
      a.mesh.scale.set(sc2, sc2, sc2);
      a.mesh.castShadow = L.actorShadow;
      used.push(a);
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = false;
    let fi = 0; const fused: Fx[] = [];
    for (const p2 of st.fx) {
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p2.x, p2.y, p2.z), Math.max(p2.w, p2.h)))) continue;
      const e2 = this.fx(fi++);
      e2.r = this.pool.req(p2.key, p2.cw, p2.ch, 1, p2.draw);
      e2.use(!!p2.soft);
      e2.mesh.visible = true;
      e2.mesh.position.set(p2.x, p2.y, p2.z);
      if (p2.flat) e2.mesh.rotation.set(-Math.PI / 2, 0, p2.rot ?? 0);
      else { e2.mesh.quaternion.copy(cam.quaternion); e2.mesh.rotateZ(p2.rot ?? 0); }
      e2.mesh.scale.set(p2.w, p2.h, 1);
      fused.push(e2);
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    for (const a of used) a.bind();
    for (const e2 of fused) e2.bind();
    void this.tmpA;
    return focus;
  }
}
