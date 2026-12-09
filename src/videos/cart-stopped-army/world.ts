// "How One Cart Stopped an Entire Army" — Video 113 (Ricks Clips).
// EASY-RENDER version (CartStoppedArmyEasy, 1080x1920, 30 fps, 2312 frames).
// ONE dam world (y=0 dam road between two ponds): 12 chained war wagons
// across the road (hero wagon = Raka's), Bohemian village + hills, blade
// grass + layered trees, blue sky + puff clouds. Golden hour S12-S18, thin
// BLUE fog at the end of S12. 12 war horses gallop (horseAt phase from
// distance, stride 3.2 m — NO treadmill); the lead horse SLAMS the wagon
// wall at f1080 (crashAt) and its knight topples into the mud; 4 more sink
// in the marsh in S10. The houfnice flashes in the S15 macro; the truck
// parks across the highway in S16 (golden, so luminance stays stable).
// TEMPLATE UPGRADE: ACES + MSAA 4 + GTAO (N8AO) + shadow map 4096 + PMREM.
// TEMPLATE UPGRADE (standar wajib — pola terverifikasi Video 98):
// ACES tone mapping + MSAA 4 + GTAO (N8AO) + shadow map 4096 + PMREM environment
// from the sky.
// Anti-flicker: floor/wall planes sit 0.05-0.1 m above the ground plane,
// never coplanar; fog fades over 12+ f (no pop-in anywhere).
// Camera safety: no tall prop within 5 m of any camera path.
import * as THREE from "three";
import { V } from "./build";
import { buildRaceTrack } from "./buildRandom";
import type { RaceSet } from "./buildRandom";
import { ctex } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, SHOTS, camAt, V3, smooth, clamp01, ShotDef, dawnBlendAt,
  fogAt, rainAt, fireAt, flashAt,
  horseAt, crashAt, houfniceAt, truckAt, dustAt,
  STANDING_SPOTS, MARSH_SPOTS, EXTRA_CAVALRY, RIDER_Z_OFF } from "./story";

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
  private set: RaceSet;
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
    // no fire in this video — the point light stays dark (kept for interface parity)
    this.fireLight = new THREE.PointLight("#ff7a1a", 0, 18, 1.8);
    this.fireLight.position.set(0, 3.0, 0);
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
    // 3 extra clouds directly NORTH (a ~270 deg = -z): the S1 hook camera
    // looks north and v1's ring left the whole upper frame empty sky.
    for (const [aDeg, d, y, w] of [[262, 450, 100, 170], [272, 500, 120, 190], [282, 430, 85, 150]] as const) {
      const a = THREE.MathUtils.degToRad(aDeg);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: cloudTex, transparent: true, opacity: 0.95, depthWrite: false, fog: false }));
      m.position.set(Math.cos(a) * d, y, Math.sin(a) * d); m.scale.set(w, w / 2, 1);
      m.layers.set(NOINK);
      this.clouds.push(m); R.add(m);
    }

    // ---- static world: the 1898 racetrack (buildRandom.ts) ----
    {
      const rays = CAM_SAMPLES.map((c) => {
        const d = new THREE.Vector3(c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]);
        const len = d.length() + 5;
        return { o: new THREE.Vector3(...c.pos), d: d.normalize(), len, core: true };
      });
      this.set = buildRaceTrack(R, {}, rays);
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
    // ---- birds circling over the track (day + golden) ----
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
      this.dustMat = new THREE.PointsMaterial({ color: "#fff2cc", size: 0.04, map: dotTex, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true, alphaTest: 0.01 }); // faint: stills v1 motes read as snow in the sky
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

  /** pose one horse: gallop (phase from distance), crash-rear (S9),
   *  marsh-sunk (S10), or standing idle. Lanes 0-3 = charging knights'
   *  horses; lanes 4-11 = extra cavalry (world.ts poses them directly). */
  private poseHorse(lane: number, f: number, id: number) {
    const rig = this.set.horses[lane];
    // S10 MARSH: all four lanes sink in the drained marsh (y -0.35)
    if (id === 10) {
      const sp = MARSH_SPOTS[lane];
      rig.group.visible = true;
      rig.group.position.set(sp[1], -0.35, sp[2]);
      rig.group.rotation.set(0.08, 0, 0); // nose-down, struggling
      for (let i = 0; i < 4; i++) { rig.legs[i].rotation.z = 0.15; rig.knees[i].rotation.z = 0.7; }
      rig.neck.rotation.z = 0.25; rig.neck.rotation.y = 0;
      rig.tail.rotation.x = Math.sin(f * 0.07 + lane * 1.7) * 0.25;
      rig.tail.rotation.z = 0.3;
      return;
    }
    const h = horseAt(f, lane);
    if (h) {
      rig.group.visible = true;
      const crash = lane === 0 ? crashAt(f) : 0;
      rig.group.position.set(h.x, 0.04 * Math.abs(Math.sin(h.phase)) + crash * 0.1, h.z);
      rig.group.rotation.set(0, 0, 0.03 * Math.sin(h.phase + 0.5) - crash * 0.35); // rear up at impact
      const offs = [0, 0.25 * Math.PI, Math.PI, 1.25 * Math.PI];
      for (let i = 0; i < 4; i++) {
        const ph = h.phase + offs[i];
        if (crash > 0 && i < 2) {
          // front legs UP against the wagon boards at the crash
          rig.legs[i].rotation.z = -0.9 * crash + Math.sin(ph) * 0.55 * (1 - crash);
          rig.knees[i].rotation.z = -0.9 * crash;
        } else {
          rig.legs[i].rotation.z = Math.sin(ph) * 0.55;
          rig.knees[i].rotation.z = -Math.max(0, Math.sin(ph + 0.6)) * 0.9;
        }
      }
      rig.neck.rotation.z = crash * 0.5 + (lane === 0 && id >= 10 && id <= 11 ? -0.08 : 0);
      rig.neck.rotation.y = 0;
      rig.tail.rotation.x = Math.sin(h.phase * 0.5) * 0.2;
      rig.tail.rotation.z = 0.3 + Math.min(0.4, h.speed * 0.02);
      rig.mane.rotation.z = 0;
      return;
    }
    // standing horse: pose from STANDING_SPOTS
    const spots = STANDING_SPOTS[id] ?? [];
    const spot = spots.find((s2) => s2[0] === lane);
    if (!spot) { rig.group.visible = false; return; }
    rig.group.visible = true;
    rig.group.position.set(spot[1], 0, spot[2]);
    rig.group.rotation.set(0, THREE.MathUtils.degToRad(spot[3]), 0);
    for (let i = 0; i < 4; i++) { rig.legs[i].rotation.z = 0; rig.knees[i].rotation.z = 0; }
    const idle = Math.sin(f * 0.05 + lane) * 0.02;
    rig.neck.rotation.z = idle;
    rig.neck.rotation.y = 0;
    rig.tail.rotation.x = Math.sin(f * 0.07 + lane * 1.7) * 0.25;
    rig.tail.rotation.z = 0.3;
  }

  /** extra cavalry (lanes 4-11): gallop behind the lead horse in S6/S8/S9
   *  so the wide charge reads as a host. Phase from their own x (distance). */
  private poseExtraCavalry(f: number, id: number) {
    const h0 = horseAt(f, 0);
    for (let k = 0; k < EXTRA_CAVALRY.length; k++) {
      const rig = this.set.horses[4 + k];
      if (!h0 || (id !== 6 && id !== 8 && id !== 9)) { rig.group.visible = false; continue; }
      const [dx, dz] = EXTRA_CAVALRY[k];
      const x = h0.x + dx;
      const phase = (x / 3.2) * Math.PI * 2;
      rig.group.visible = true;
      rig.group.position.set(x, 0.04 * Math.abs(Math.sin(phase)), dz);
      rig.group.rotation.set(0, 0, 0.03 * Math.sin(phase + 0.5));
      const offs = [0, 0.25 * Math.PI, Math.PI, 1.25 * Math.PI];
      for (let i = 0; i < 4; i++) {
        const ph = phase + offs[i];
        rig.legs[i].rotation.z = Math.sin(ph) * 0.55;
        rig.knees[i].rotation.z = -Math.max(0, Math.sin(ph + 0.6)) * 0.9;
      }
      rig.neck.rotation.z = 0; rig.neck.rotation.y = 0;
      rig.tail.rotation.x = Math.sin(phase * 0.5) * 0.2;
      rig.tail.rotation.z = 0.5;
    }
  }


  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene, gf: number) {
    const t = f / FPS, s = SHOTS[id - 1];
    const light = s.light; // cahaya per-SHOT (bukan lightAt(f): frame layer bisa beku di luar range shotnya saat dissolve; di dalam range shot, s.light == lightAt(f))
    const tau = s.tau(t);
    const L = LIGHTS[light];
    // ---- camera ----
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.2; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    // MICRO-VIBRATION (kit stickman 2.5D): ±1.8 px deterministic handheld drift
    // — NOL during the S18 true rest (f>=2250): the rest must be perfectly still.
    if (!(id === 18 && f >= 2250)) {
      const pxW = 2 * dist * Math.tan((c.fov * Math.PI / 180) / 2) / 1920; // UPGRADE 1080p: /1280 -> /1920 (tetap ±1,8 px)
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
    // no flash in this video (no explosion, no lightning)
    const fl = flashAt(f);
    this.hemi.intensity = L.hemiI + fl * 1.2;
    this.sun.intensity = L.sunI + fl * 1.5;
    // S18 FINALE: warm rim light from BEHIND (the low sun is behind the
    // characters) + a hemi boost, so Raka (yellow) and Tommy stay readable
    // instead of rendering as total black silhouettes (stills v1).
    if (id === 18) { this.hemi.intensity += 0.55; this.rim.intensity = 1.0; }
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...LOOK[light].bounce); TONE.uSat.value = LOOK[light].sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    // DAWN BLEND (day->golden dissolve f1809-1839): kedua layer memakai tone
    // yang SAMA — campuran day->golden dari frame GLOBAL gf.
    const dawn = dawnBlendAt(gf);
    if (dawn > 0) {
      const A = LIGHTS.day, B = LIGHTS.golden, KA = LOOK.day, KB = LOOK.golden;
      const l3 = (a: [number, number, number], b: [number, number, number]): [number, number, number] =>
        [a[0] + (b[0] - a[0]) * dawn, a[1] + (b[1] - a[1]) * dawn, a[2] + (b[2] - a[2]) * dawn];
      TONE.uLitCol.value.set(...l3(A.lit, B.lit)); TONE.uShadeCol.value.set(...l3(A.shade, B.shade)); TONE.uShadeLift.value.set(...l3(A.lift, B.lift));
      TONE.uLambert.value = A.lambert + (B.lambert - A.lambert) * dawn; TONE.uSideK.value = A.sideK + (B.sideK - A.sideK) * dawn; TONE.uTerm.value = A.term + (B.term - A.term) * dawn;
      TONE.uBounce.value.set(...l3(KA.bounce, KB.bounce)); TONE.uSat.value = KA.sat + (KB.sat - KA.sat) * dawn;
      CHAR.uCharTint.value.set(...l3(A.charTint, B.charTint)); CHAR.uCharShade.value = A.charShade + (B.charShade - A.charShade) * dawn;
      CHAR.uGrad.value = A.charGrad + (B.charGrad - A.charGrad) * dawn; CHAR.uBodyGrad.value = A.bodyGrad + (B.bodyGrad - A.bodyGrad) * dawn;
      CHAR.uSideTint.value.set(...l3(A.sideTint, B.sideTint));
    }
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
    if (fogAmt > 0) {
      // S12 tail: pale BLUE fog rolls in (never black night)
      this.fog.color.setRGB(0.55 + 0.1 * (1 - fogAmt), 0.62 + 0.08 * (1 - fogAmt), 0.78);
      this.fog.near = 30 - 18 * fogAmt;
      this.fog.far = 380 - 260 * fogAmt;
    } else {
      this.fog.near = id === 1 ? 20 : L.fogNear;
      this.fog.far = id === 1 ? 220 : L.fogFar;
    }
    scene.fog = this.fog; scene.background = null;
    // sun disc at golden (sunset in the east, S17-S18) — NOT in day.
    const showSun = golden || silver;
    this.sunDisc.visible = this.sunHalo.visible = showSun;
    if (showSun) {
      const discDeg = silver ? 1.2 : 1.7;
      this.sunDisc.position.copy(cam.position).addScaledVector(sunDir, 900);
      this.sunDisc.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(discDeg)));
      this.sunHalo.position.copy(this.sunDisc.position); this.sunHalo.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(24)));
      (this.sunHalo.material as THREE.SpriteMaterial).color.set(L.sunDisc).multiplyScalar(1.3);
    }
    for (let i = 0; i < this.clouds.length; i++) {
      const m2 = this.clouds[i];
      m2.lookAt(cam.position.x, m2.position.y, cam.position.z);
      m2.visible = true;
      (m2.material as THREE.MeshBasicMaterial).color.set(
        golden ? "#ffd2a8" : night ? "#7a86a8" : silver ? "#c8d4e8" : "#fbf8f1");
      (m2.material as THREE.MeshBasicMaterial).opacity = 0.95;
    }
    // ---- no fire/lanterns in this video ----
    this.set.fire.visible = false;
    this.fireLight.intensity = 0;
    void fireAt;
    // ---- war wagons: the wall stands in every shot except the S16
    // truck analogy (different road, different century — hide the wagons
    // so the highway reads clean). The hero wagon is always in the wall.
    const inTruckShot = id === 16;
    this.set.wagons.visible = !inTruckShot;
    // v2 FIX (f2000 v2: the houfnice cannon sat in the middle of the "highway" — only the wagons were hidden in S16, the cannon stayed): hide it with the wagons
    this.set.houfnice.visible = !inTruckShot;
    // ---- horses (4 lanes) + extra cavalry host ----
    for (let lane = 0; lane < 4; lane++) this.poseHorse(lane, f, id);
    this.poseExtraCavalry(f, id);
    // ---- houfnice muzzle flash (S15 macro only)
    const hz = houfniceAt(f);
    this.set.houfniceFlash.visible = id === 15 && hz > 0;
    (this.set.houfniceFlash.material as THREE.MeshBasicMaterial).opacity = 0.9 * hz;
    this.set.houfniceFlash.scale.setScalar(0.5 + hz);
    // ---- truck + queued cars (S16 only)
    const truckOn = truckAt(f) !== null;
    this.set.truck.visible = truckOn;
    this.set.truckCars.visible = truckOn;
    // ---- marsh mud splash (S10)
    this.set.mudSplash.visible = id === 10;
    if (id === 10) this.set.mudSplash.position.set(33, 0.3, 1);
    // ---- hoof dust (gate burst S8 + gallop S6/S9-S12) ----
    const dust = dustAt(f);
    this.set.gateDust.visible = id === 9 && f >= 1060; // impact dust at the wagon wall
    if (id === 9) this.set.gateDust.position.set(-4.5, 0, 3.0);
    const h0 = horseAt(f, 0);
    this.set.trackDust.visible = dust > 0 && h0 !== null;
    if (h0) {
      this.set.trackDust.position.set(h0.x - 1.5, 0, h0.z);
      this.set.trackDust.scale.setScalar(0.5 + dust * 0.3); // small puffs: stills v1 scale 1.4 hid the horses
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
    // ---- birds circle in the DAY + GOLDEN sky only (never at night) ----
    const daySky = light === "day" || golden;
    this.birds.forEach((bd, i) => {
      bd.g.visible = daySky;
      if (!daySky) return;
      const a = bd.a0 + f * 0.0016;
      const cx = 0, cz = 10;
      bd.g.position.set(cx + Math.cos(a) * bd.r, bd.y, cz + Math.sin(a) * bd.r);
      bd.g.rotation.set(0, Math.atan2(-Math.sin(a), Math.cos(a)), 0);
      const flap = Math.sin(f * 0.25 + i * 1.3) * 0.5;
      bd.wl.rotation.z = flap; bd.wr.rotation.z = -flap;
    });
    // ---- god rays + dust motes (day + golden only) ----
    const showBeam = daySky || golden;
    for (let i = 0; i < this.shafts.length; i++) {
      const cone = this.shafts[i];
      cone.visible = showBeam;
      if (!showBeam) continue;
      const perp = V(-sunDir.z, 0, sunDir.x).normalize();
      cone.position.copy(focus).addScaledVector(sunDir, 4).addScaledVector(perp, (i - 1) * 1.8);
      cone.quaternion.setFromUnitVectors(V(0, 1, 0), sunDir);
      (cone.material as THREE.MeshBasicMaterial).opacity = golden ? 0.08 : 0.04; // faint: stills v1 showed a hard diagonal stripe across the sky
    }
    this.dust.visible = showBeam;
    if (showBeam) {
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
