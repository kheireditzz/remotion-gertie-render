// Would You Take This Challenge? — EASY-RENDER version (WouldYouTakeThisChallengeEasy, 720x1280, 30 fps, 2060 frames).
// ONE white minimalist room, built as a theatre set (open toward the camera,
// no south wall, no ceiling): white tile floor + LED strip, low white bed,
// small table, wall screen, white door, red button, money stack, mystery
// boxes, green scribbles, the note, Jimmy the beetle, red ceiling lamp.
// The door swings per doorOpen, the screen swaps state per screenState, the
// boxes scale in, Jimmy walks the floor, the red lamp glows while the lights
// are out. TEMPLATE UPGRADE (5 Des 2026, ported from Video 75): ACES + MSAA 4 +
// GTAO (N8AO) + shadow map 4096 + PMREM environment from the sky (see
// WouldYouTakeThisChallengeEasy.tsx + applySkyEnvironment below).
// STANDAR VISUAL — VIDEO REFERENSI REL KERETA + ES PUTER: tekstur per benda,
// satu cahaya hangat + bayangan lembut, kedalaman berlapis (foreground
// perabot -> midground karakter -> background dinding/layar), karakter BESAR
// di frame (medium/close-up).
// Anti-flicker: room floor sits 0.02-0.06 m above the ground plane, never
// coplanar; the door/boxes/scribbles/note fade in smoothly, never pop, anywhere.
// Day (bright warm white) everywhere; night = lights-out (shots 6a, f580-672).
import * as THREE from "three";
import { V, buildChallenge } from "./build";
import type { ChallengeSet } from "./build";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import {
  FPS, SHOTS, camAt, V3, smooth, clamp01, ShotDef,
  doorOpen, box1Scale, box2Scale, jimmyAt, jimmyVisible, moneyVisible,
  scribbleVisible, noteVisible, screenState, redLightOn, SLEEP_F0, SLEEP_F1,
} from "./story";

type Mats = Record<string, THREE.Material>;

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight; private fill: THREE.DirectionalLight;
  private redLight: THREE.PointLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private pmrem: THREE.PMREMGenerator | null = null; private envRT: THREE.WebGLRenderTarget | null = null; private envKey = "";
  private fog = new THREE.Fog("#efe8dc", 25, 600);
  private sunCache = new Map<number, THREE.Vector3>();
  private field: ReturnType<typeof buildChallenge>;
  private challenge: ChallengeSet;
  private dummy = new THREE.Object3D();
  private frustum = new THREE.Frustum();
  private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph = new THREE.Sphere();

  constructor() {
    const R = this.root, M: Mats = {};
    void M;
    // ---- sky + light ----
    // The sky is a pale warm-white wash (the room's interior light); it only
    // shows through the open south side / above the walls, never as a blue sky.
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
    this.hemi = new THREE.HemisphereLight("#f2ecdf", "#d8cfc0", 1.2);
    this.sun = new THREE.DirectionalLight("#fff2dd", 2.6);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(4096, 4096); // TEMPLATE UPGRADE: 4096 shadow map (was 1024)
    this.fill = new THREE.DirectionalLight("#9fb8ff", 0.35);
    // the red ceiling lamp light: only on while the lights are out (S6a)
    this.redLight = new THREE.PointLight("#ff5a3a", 0, 10, 1.5);
    this.redLight.position.set(0, 2.9, 0);
    R.add(this.hemi, this.sun, this.sun.target, this.fill, this.fill.target, this.redLight);

    // ---- static world: the one white room ----
    {
      this.field = buildChallenge(R, {}, []);
      this.challenge = this.field;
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

  /** PMREM environment from the sky dome itself (template upgrade: ACES + PMREM).
   *  Regenerates only when the light preset changes; call after update() so the sky
   *  uniforms are current. The dome clone is put on layer 0 (the PMREM cube camera
   *  does not have the NOINK layer) and centred on the origin; far 2000 covers the
   *  r=1100 dome. NOTE: twoTone materials zero their indirect term, so the env only
   *  lights non-twoTone (Standard/Lambert) materials. Ported from Video 75. */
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
    // ---- sky + fog (interior: pale warm wash by day, dark red-black when the lights are out) ----
    const night = s.light === "night";
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color);
    this.fog.near = L.fogNear;
    this.fog.far = L.fogFar;
    scene.fog = this.fog; scene.background = null;
    void night;
    // ---- the animated room pieces: visibility + transforms by frame ----
    {
      const m = this.challenge;
      // the door swings open for Kate (S2) and for Mikey's exit (S13) — smooth, never a pop
      m.door.rotation.y = -doorOpen(f) * 1.9;
      // the wall screen: off / countdown / TREAT #1 $500,000 + ACCEPT
      const ss = screenState(f);
      m.screenOff.visible = ss === "off";
      m.screenCountdown.visible = ss === "countdown";
      m.screenTreat.visible = ss === "treat";
      // the mystery boxes scale in after ACCEPT / after the crayon (no pop-in)
      const b1 = box1Scale(f);
      m.box1.visible = b1 > 0; m.box1.scale.setScalar(Math.max(b1, 0.001));
      const b2 = box2Scale(f);
      m.box2.visible = b2 > 0; m.box2.scale.setScalar(Math.max(b2, 0.001));
      // Jimmy walks the floor across S7, then waits; stepped on at f~1045
      const j = jimmyAt(f);
      m.jimmy.position.set(j.x, 0, j.z);
      m.jimmy.visible = jimmyVisible(f);
      // the money stack: S1 hook only (vanishes with Mikey in S13)
      m.money.visible = moneyVisible(f);
      // the green scribbles appear on the wall from S10b; the note in S12 only
      m.scribbles.visible = scribbleVisible(f);
      m.note.visible = noteVisible(f);
      // the red ceiling lamp + its red glow: only while the lights are out (S6a)
      m.redLamp.visible = redLightOn(f);
      this.redLight.intensity = redLightOn(f) ? 20 : 0;
      // TIDUR REBAHAN (S6a): bantal + selimut 3D disembunyikan — diganti kartu
      // top-down "sleepersTop" di cast.ts (kepala di bantal, selimut menutupi
      // badan). Di luar S6a keduanya tampil normal (S3b: kasur kosong).
      const sleeping = f >= SLEEP_F0 && f < SLEEP_F1;
      m.bedPillow.visible = !sleeping;
      m.bedBlanket.visible = !sleeping;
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
      a.mesh.rotation.set(p2.pitch ?? 0, p2.yaw ?? Math.atan2(cam.position.x - p2.x, cam.position.z - p2.z), p2.roll ?? 0);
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
    void tau; void smooth; void twoTone; void clamp01;
    return focus;
  }
}
