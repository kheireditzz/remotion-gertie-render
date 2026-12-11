// snake-venom-man-test — world: satu set lab di-redress (lab / ICU / darah /
// payung), kamera smootherstep tanpa wobble, cahaya terang hangat, ACES +
// MSAA4 + GTAO + shadow 4096 + PMREM (template upgrade). Animasi prop/ular
// per shot id (dissolve: tiap layer shot sendiri) + frame f.
import * as THREE from "three";
import { V } from "./build";
import { buildSnakeLab } from "./buildRandom";
import type { SnakeSet } from "./buildRandom";
import { ctex } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, SHOTS, camAt, ShotDef, lightAt, smooth, clamp01 } from "./story";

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
const pop = (f: number, at: number, dur = 14) => {
  const u = clamp01((f - at) / dur);
  return u <= 0 ? 0.001 : 0.001 + 0.999 * (1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2) * smooth(u) / Math.max(0.001, smooth(1));
};
const pulse = (f: number, at: number, dur = 26) => {
  const u = (f - at) / dur;
  return u < 0 || u > 1 ? 0 : Math.sin(u * Math.PI);
};

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight;
  private fill: THREE.DirectionalLight; private rim: THREE.DirectionalLight;
  private lantern: THREE.PointLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#8a94a4", 30, 380);
  private sunDisc: THREE.Sprite; private sunHalo: THREE.Sprite;
  private sunCache = new Map<string, THREE.Vector3>();
  private pmrem: THREE.PMREMGenerator | null = null; private envRT: THREE.WebGLRenderTarget | null = null; private envKey = "";
  private set: SnakeSet;
  private frustum = new THREE.Frustum();
  private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph = new THREE.Sphere();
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
    this.sunHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: new THREE.Color(1, 1, 1), fog: false, depthWrite: false, depthTest: true,
      transparent: true, blending: THREE.AdditiveBlending }));
    this.sunDisc.renderOrder = -0.5; this.sunHalo.renderOrder = 5;
    for (const m of [this.sunDisc, this.sunHalo]) { m.frustumCulled = false; m.layers.set(NOINK); R.add(m); }
    this.hemi = new THREE.HemisphereLight("#bcd4ea", "#6a6255", 1.15);
    this.sun = new THREE.DirectionalLight("#fff0d6", 1.6);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(4096, 4096);
    this.fill = new THREE.DirectionalLight("#cfe0ff", 0.45);
    this.rim = new THREE.DirectionalLight("#ffd9a0", 0.55);
    this.lantern = new THREE.PointLight("#fff0d6", 0.5, 22, 1.8);
    this.lantern.position.set(0, 4.6, 1.5);
    R.add(this.hemi, this.sun, this.sun.target, this.fill, this.fill.target, this.rim, this.rim.target, this.lantern);
    this.set = buildSnakeLab(R);
    // ular + prop hero hidup lintas setup: reparent ke root
    const S = this.set;
    R.add(S.mamba.group, S.cobra.group, S.king.group, S.viper.group,
      S.heroVial, S.labelVenom, S.labelMedicine, S.skull, S.redX, S.shieldY, S.cocktail, S.bloodVial);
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
  private actor(i: number) {
    while (this.actors.length <= i) this.actors.push(new Actor(this.root));
    return this.actors[i];
  }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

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

  private animateSet(id: number, f: number) {
    const S = this.set;
    const setup = SHOTS[id - 1].setup;
    S.lab.visible = setup === "lab";
    S.hospital.visible = setup === "hospital";
    S.blood.visible = setup === "blood";
    S.umbrella.visible = setup === "umbrella";
    const a = SHOTS[id - 1].a, u = clamp01((f - a) / Math.max(1, SHOTS[id - 1].b - a));
    // default: prop hero sembunyi
    for (const g of [S.heroVial, S.labelVenom, S.labelMedicine, S.skull, S.redX, S.shieldY, S.cocktail, S.bloodVial,
      S.mamba.group, S.cobra.group, S.king.group, S.viper.group]) g.visible = false;
    S.screenY.forEach((y, i) => { y.visible = id === 11; y.position.x = i === 0 ? -0.48 : 0.48; y.position.z = -2.15; });
    S.icon13.visible = id === 14; S.icon6.visible = id === 14;
    S.icon13.position.set(-0.58, 2.02, -2.30); S.icon6.position.set(0.58, 2.02, -2.30);
    S.pending.visible = id === 19; S.pending.position.set(-0.55, 1.98, -2.30);
    S.counter202.visible = id === 5; S.counter654.visible = id === 5;
    S.mapBoard.visible = id === 5; S.tankSign.visible = id === 5;
    S.vessel.visible = id === 3 || id === 13; S.vessel.position.y = 1.82;
    S.nerve.visible = id === 16;
    S.toxinDots.forEach((d) => { d.visible = id === 3; });
    S.toxinKeys.forEach((k) => { k.visible = id === 13 || id === 16; });
    S.antibodies.forEach((ab, i) => {
      ab.visible = setup === "blood";
      ab.position.y = [1.05, 1.38, 1.28][i] + 0.06 * Math.sin(f * 0.07 + i * 2.1);
      ab.rotation.z = 0.07 * Math.sin(f * 0.05 + i);
    });
    // papan angka pop saat kata angka (S5 terbang panjang)
    const c202 = id === 5 ? pop(f, a + 105) : 1;
    const c654 = id === 5 ? pop(f, a + 142) : 1;
    const cmap = id === 5 ? pop(f, a + 248) : 1;
    S.counter202.scale.setScalar(Math.max(0.001, c202));
    S.counter654.scale.setScalar(Math.max(0.001, c654));
    S.mapBoard.scale.setScalar(Math.max(0.001, cmap));
    if (id === 14) {
      S.icon13.scale.setScalar(Math.max(0.001, pop(f, a + 40)));
      S.icon6.scale.setScalar(Math.max(0.001, pop(f, a + 105)));
    }
    if (id === 11) S.screenY.forEach((y, i) => {
      y.scale.setScalar(Math.max(0.001, pop(f, a + 18 + i * 16)));
      y.position.y = 1.92 + 0.04 * Math.sin(f * 0.08 + i * 2);
    });
    // kabinet: pintu menutup + terkunci S10, terbuka di shot lab lain
    S.cabinetDoor.rotation.y = id === 10 ? -1.85 * (1 - smooth(clamp01((f - a - 12) / 48))) : -1.85;
    // tikus melompat sehat S12/S14
    S.mice.forEach((m, i) => {
      m.position.x = [0.78, 1.08, 0.92][i]; m.position.z = [-0.95, -1.10, -0.78][i];
      const baseY = 1.05;
      m.position.y = baseY + ((id === 12 || id === 14) ? Math.abs(Math.sin(f * 0.22 + i * 1.7)) * 0.10 : 0.012 * Math.sin(f * 0.09 + i));
    });
    // monitor + kalender koma
    S.mon.position.set(-1.18, 0, -1.55); S.mon.scale.setScalar(0.88); S.hSign.position.set(-1.30, 2.42, -3.20);
    S.monitorLine.position.set(-1.18 + 0.04 * Math.sin(f * 0.35), 1.63, -1.47); S.monitorLine.scale.setScalar(0.88);
    S.monitorLine.scale.y = 1 + 0.18 * pulse(f, a + 60, 30);
    S.calendar.forEach((pg, i) => {
      const s = id === 8 ? Math.max(0.001, pop(f, a + 72 + i * 13)) : 1;
      pg.scale.set(s * 0.82, s * 0.82, 1); pg.position.set(-0.28 + i * 0.46, 2.18, -3.20);
    });
    // hujan jatuh + awan bergoyang + payung
    S.rain.position.y = -((f * 0.085) % 0.85);
    S.clouds.forEach((cl, i) => { const col = i % 7, row = Math.floor(i / 7); cl.position.set(-1.85 + col * 0.62, 3.30 - row * 0.48 + 0.04 * Math.sin(f * 0.04 + i * 1.3), -2.35 - row * 0.40); cl.scale.setScalar(0.78); });
    S.canopy.position.x = id === 18 ? 0.30 : id === 17 ? 0.10 : 0; S.canopy.position.z = id === 17 || id === 18 ? -0.18 : 0; S.rain.position.z = -2.30; // hujan di belakang karakter, tidak menimpa wajah
    S.canopy.rotation.z = 0.02 * Math.sin(f * 0.06);

    const snakePose = (sn: typeof S.mamba, x: number, y: number, z: number, yaw: number, jawOpen = 0.55) => {
      sn.group.visible = true;
      sn.group.position.set(x, y, z);
      sn.group.rotation.y = yaw;
      sn.head.rotation.y = 0.10 * Math.sin(f * 0.09 + x);
      sn.head.rotation.x = 0.06 * Math.sin(f * 0.11 + z);
      sn.jaw.rotation.x = jawOpen + 0.10 * Math.sin(f * 0.13 + x * 2);
    };

    switch (id) {
      case 1: { // HOOK: vial besar foreground, mamba mulut hitam ke lengan Tim, gigitan kontak f62
        S.heroVial.visible = true;
        // vial foreground TENGAH di antara Raka-Tim, label lurus ke kamera
        // (rotY 0: rotasi lama membuat huruf label terpotong perspektif)
        S.heroVial.position.set(0, 0.62 + 0.02 * Math.sin(f * 0.08), 1.48); S.heroVial.scale.setScalar(0.47);
        S.heroVial.rotation.y = 0;
        const lunge = pulse(f, a + 50, 24);
        // mamba UTUH kanan-bawah, mulut hitam mengarah ke lengan kanan Tim
        snakePose(S.mamba, 0.38 + 0.03 * lunge, 0, 0.70 + 0.06 * lunge, 0.72, 0.75); S.mamba.group.scale.setScalar(0.46);
        break;
      }
      case 2: { // vial di meja + tengkorak pop
        S.heroVial.visible = true; S.heroVial.position.set(0, 0.62, 1.48); S.heroVial.scale.setScalar(0.47); S.heroVial.rotation.y = 0;
        S.skull.visible = true;
        const s = Math.max(0.001, pop(f, a + 34));
        S.skull.scale.setScalar(s * 0.85); S.skull.position.set(0, 1.52 + 0.04 * Math.sin(f * 0.1), 1.42);
        break;
      }
      case 3: { // titik bisa diblokir antibodi
        S.toxinDots.forEach((d, i) => {
          d.position.x = -1.15 + i * 0.30 + 0.14 * Math.sin(f * 0.06 + i * 1.4);
          d.position.y = 2.15 - (i % 3) * 0.35 + 0.08 * Math.cos(f * 0.08 + i);
        });
        break;
      }
      case 4: { // Jacob + vial darah
        S.bloodVial.visible = true; S.bloodVial.position.set(0, 0.66, 1.42); S.bloodVial.scale.setScalar(0.95); S.bloodVial.rotation.y = 0;
        break;
      }
      case 6: { // rak antivenom: hero vial di rak tengah
        S.heroVial.visible = true; S.heroVial.position.set(0, 0.62, 1.48); S.heroVial.scale.setScalar(0.47); S.heroVial.rotation.y = 0;
        break;
      }
      case 7: { // cobra di tangki belakang Tim goyah
        snakePose(S.cobra, -0.82, 0.97, -1.15, 0.55, 0.6);
        S.cobra.group.scale.setScalar(0.50);
        break;
      }
      case 8: { // dua gigitan cobra kontak lengan Tim lalu mundur; koma
        const bite = pulse(f, a + 42, 26) + 0.8 * pulse(f, a + 68, 22);
        const retreat = smooth(clamp01((f - a - 92) / 30));
        snakePose(S.cobra, 0.88 - 0.30 * Math.min(1, bite) + 1.6 * retreat, 0, 0.72, -1.05, 0.8); if (f > a + 112) S.cobra.group.visible = false;
        S.cobra.group.scale.setScalar(0.55);
        break;
      }
      case 9: { // X merah di atas vial
        S.heroVial.visible = true; S.heroVial.position.set(0, 0.62, 1.48); S.heroVial.scale.setScalar(0.47); S.heroVial.rotation.y = 0;
        S.redX.visible = true;
        const s = Math.max(0.001, pop(f, a + 30));
        S.redX.scale.setScalar(s * 0.62); S.redX.position.set(0, 1.02, 1.66);
        break;
      }
      case 10: { // vial masuk kabinet (terbang pelan ke kabinet lalu hilang saat pintu tutup)
        const k = smooth(clamp01((f - a - 8) / 44));
        S.heroVial.visible = k < 0.98;
        S.heroVial.position.set(0 + 0.74 * k, 0.62 + 0.55 * Math.sin(k * Math.PI) + 0.55 * k, 1.48 - 2.0 * k);
        S.heroVial.scale.setScalar(0.47); S.heroVial.rotation.y = 0;
        break;
      }
      case 12: { // tiga vial menyatu jadi koktail + tikus
        const k = smooth(clamp01((f - a - 14) / 40));
        S.cocktail.visible = true; S.cocktail.position.set(0, 0.60, 1.42);
        S.cocktail.scale.setScalar(0.45 + 0.45 * k); S.cocktail.rotation.y = 0;
        S.heroVial.visible = k < 0.95; S.bloodVial.visible = k < 0.95;
        S.heroVial.position.set(-0.62 + 0.62 * k, 0.62 + 0.30 * Math.sin(k * Math.PI), 1.42);
        S.heroVial.scale.setScalar(0.45); S.heroVial.rotation.y = 0;
        S.bloodVial.position.set(0.62 - 0.62 * k, 0.62 + 0.30 * Math.sin(k * Math.PI), 1.42);
        S.bloodVial.scale.setScalar(0.85); S.bloodVial.rotation.y = 0;
        break;
      }
      case 13: { // kunci bisa mental dari perisai
        S.toxinKeys.forEach((key, i) => {
          const baseX = [0.48, -0.75, 0.88][i];
          key.position.x = baseX + (i === 0 ? 0.38 * Math.abs(Math.sin(f * 0.10)) : 0.15 * Math.sin(f * 0.07 + i));
          key.position.y = [1.5, 1.7, 1.25][i] + 0.10 * Math.sin(f * 0.09 + i * 2);
          key.rotation.z = 2.4 + 0.35 * Math.sin(f * 0.10 + i);
        });
        break;
      }
      case 15: { // mamba + king cobra recoil dari perisai Y
        S.shieldY.visible = true;
        S.shieldY.position.set(0, 0.42 + 0.04 * Math.sin(f * 0.09), 1.18); S.shieldY.scale.setScalar(0.72);
        const rec = pulse(f, a + 44, 34);
        snakePose(S.mamba, -0.52 - 0.10 * rec, 0, 0.72, 0.72, 0.7); S.mamba.group.scale.setScalar(0.50);
        snakePose(S.king, 0.56 + 0.10 * rec, 0, 0.62, -0.72, 0.65); S.king.group.scale.setScalar(0.52);
        break;
      }
      case 16: { // neurotoksin lepas grip, saraf menyala
        S.toxinKeys.forEach((key, i) => {
          key.position.y = [1.5, 1.7, 1.25][i] - 0.55 * u - 0.1 * i;
          key.rotation.z = 2.4 + u * 2.2 + i;
        });
        const glow = 0.75 + 0.45 * pulse(f, a + 46, 40) + 0.12 * Math.sin(f * 0.15);
        S.nerveGlow.scale.setScalar(glow);
        break;
      }
      case 18: { // viper menyelinap di bawah tepi payung
        const k = smooth(clamp01((f - a - 16) / 46));
        snakePose(S.viper, 1.25 - 0.80 * k, 0, 1.05 - 0.20 * k, -1.15, 0.5); S.viper.group.scale.setScalar(0.52);
        break;
      }
      case 20: { // PAYOFF vial kembali, label VENOM -> MEDICINE
        S.heroVial.visible = true;
        S.heroVial.position.set(0, 0.52, 1.42); S.heroVial.scale.setScalar(0.56); S.heroVial.rotation.y = 0;
        const flip = f >= a + 52;
        S.labelVenom.visible = !flip; S.labelMedicine.visible = flip;
        const s = Math.max(0.001, pop(f, flip ? a + 52 : a + 6));
        const lab = flip ? S.labelMedicine : S.labelVenom;
        lab.scale.set(s * 0.66, s * 0.66, 1); lab.position.set(0, 0.82, 1.66);
        break;
      }
      default: break;
    }
    if (id !== 1 && id !== 2 && id !== 6 && id !== 9 && id !== 10 && id !== 12 && id !== 20) S.heroVial.scale.setScalar(1);
    
  }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene, camF?: number) {
    const t = f / FPS, s = SHOTS[id - 1];
    const light = lightAt(f);
    const L = LIGHTS[light];
    const c = camAt(camF ?? f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(0);
    cam.fov = c.fov; cam.near = 0.2; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);
    const K = LOOK[light], sunDir = this.shotSun(id, s, L);
    this.hemi.color.set("#ffe4c4"); this.hemi.groundColor.set("#8a7a68"); this.hemi.intensity = Math.max(L.hemiI, 1.2);
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    const Rr = THREE.MathUtils.clamp(dist * 1.15 + 7, 12, 95);
    this.sun.position.copy(focus).addScaledVector(sunDir, 220); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 480; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    this.v.subVectors(focus, cam.position).normalize();
    this.fill.position.copy(cam.position); this.fill.target.position.copy(focus);
    this.fill.intensity = 0.45;
    this.rim.position.copy(focus).addScaledVector(this.v, 150); this.rim.target.position.copy(focus);
    this.rim.intensity = 0.55;
    this.rim.color.set(light === "silver" ? "#b9ccff" : "#ffd9a0");
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...LOOK[light].bounce); TONE.uSat.value = LOOK[light].sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color);
    this.fog.near = Math.max(L.fogNear, 40);
    this.fog.far = L.fogFar;
    scene.fog = this.fog; scene.background = null;
    this.sunDisc.visible = s.setup === "umbrella";
    this.sunHalo.visible = s.setup === "umbrella";
    this.sunDisc.position.copy(cam.position).addScaledVector(sunDir, 800);
    this.sunDisc.scale.set(90, 90, 1);
    this.sunHalo.position.copy(cam.position).addScaledVector(sunDir, 790);
    this.sunHalo.scale.set(320, 320, 1);
    this.lantern.intensity = light === "silver" ? 0.35 : 0.95;

    this.animateSet(id, f);

    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const st = stage(id, t, f, { pos: cam.position, right });
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    let ai = 0;
    const used: Actor[] = [];
    for (const p2 of st.places) {
      const sc2 = p2.scale ?? 1;
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p2.x, p2.y + 1.1 * sc2, p2.z), 3.5))) continue;
      const a2 = this.actor(ai++);
      const [w, h, k] = p2.size ?? [300, 500, 0.5];
      a2.r = this.pool.req(p2.key, w, h, k, p2.draw, p2.pen);
      a2.mesh.visible = true;
      a2.mesh.position.set(p2.x, p2.y, p2.z);
      a2.mesh.rotation.set(0, p2.yaw ?? Math.atan2(cam.position.x - p2.x, cam.position.z - p2.z), p2.roll ?? 0);
      const sy2 = (p2.sy ?? 1) * sc2, sx2 = sc2 * (1 - ((p2.sy ?? 1) - 1) * 0.5);
      a2.mesh.scale.set(p2.mirror ? -sx2 : sx2, sy2, sc2);
      a2.mesh.castShadow = L.actorShadow;
      used.push(a2);
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = false;
    let fi = 0;
    const fused: Fx[] = [];
    for (const p2 of st.fx) {
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p2.x, p2.y, p2.z), Math.max(p2.w, p2.h)))) continue;
      const e2 = this.fx(fi++);
      e2.r = this.pool.req(p2.key, p2.cw, p2.ch, 1, p2.draw);
      e2.use(!!p2.soft);
      e2.mesh.visible = true;
      e2.mesh.position.set(p2.x, p2.y, p2.z);
      if (p2.flat) e2.mesh.rotation.set(-Math.PI / 2 + (p2.tilt ?? 0), 0, p2.rot ?? 0);
      else { e2.mesh.quaternion.copy(cam.quaternion); e2.mesh.rotateZ(p2.rot ?? 0); }
      e2.mesh.scale.set(p2.w, p2.h, 1);
      fused.push(e2);
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    for (const a2 of used) a2.bind();
    for (const e2 of fused) e2.bind();
    void this.tmpA;
    return focus;
  }
}
