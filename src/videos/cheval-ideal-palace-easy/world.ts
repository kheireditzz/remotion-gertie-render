// Cheval — EASY-RENDER version (ChevalIdealPalaceEasy, 720x1280, 30 fps, 2187 frames).
// Hauterives village 1879 (stone houses + slate roofs, dirt road), Le Palais
// Ideal (light-grey stone + pebble mosaic, grows tier by tier), oil-lamp night
// building, golden reveal, tourists. Cheval walks his mail route (MAJU).
// TEMPLATE UPGRADE (5 Des 2026, standar wajib — pola terverifikasi Video 75):
// ACES tone mapping + MSAA 4 + GTAO (N8AO) + shadow map 4096 + PMREM environment
// from the sky.
// STANDAR VISUAL — VIDEO REFERENSI REL KERETA + ES PUTER: tekstur per benda
// (grass, dirt road, stone walls, slate roofs), satu sumber cahaya jelas +
// bayangan lembut, kedalaman berlapis (foreground bushes -> midground road/palace
// -> background village + haze), karakter BESAR di frame (medium/close-up).
// Anti-flicker: road/garden planes sit 0.05-0.1 m above the ground plane,
// never coplanar; fog fades over 12+ f (no pop-in anywhere).
// Golden reveal (shot 9) + golden finale (shot 11); day (shots 1-6, 8, 10);
// night (shot 7, oil lamp).
// Camera safety (Video 17 lesson): no tall prop within 5 m of any camera path —
// enforced at build time by camClear() (every camera, every 3 f) and verified by
// ~/workspace/cartoon-shorts-10/cheval-ideal-palace/check-clearance.py.
import * as THREE from "three";
import { Batch, V, buildCheval } from "./build";
import type { ChevalSet } from "./build";
import { ctex } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, SHOTS, camAt, V3, smooth, clamp01, ShotDef, lightAt,
  fogAt, rainAt, gateOpenAt, flagDropAt, palaceGrowthAt, barrowAt, lampAt, chevalAt } from "./story";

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

/** all camera (pos, look) samples, every 3 f across all 8 shots — computed once
 *  and shared by camClear. */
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
/** 3D distance between two segments (Ericson, Real-Time Collision Detection) */
const segSegDist3 = (p1: V3, q1: V3, p2: V3, q2: V3) => {
  const d1 = [q1[0] - p1[0], q1[1] - p1[1], q1[2] - p1[2]];
  const d2 = [q2[0] - p2[0], q2[1] - p2[1], q2[2] - p2[2]];
  const r = [p1[0] - p2[0], p1[1] - p2[1], p1[2] - p2[2]];
  const dot = (a: number[], b: number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const a = dot(d1, d1), e = dot(d2, d2), f = dot(d2, r);
  let s: number, t: number;
  if (a <= 1e-12 && e <= 1e-12) return Math.hypot(r[0], r[1], r[2]);
  if (a <= 1e-12) { s = 0; t = clamp01(f / e); }
  else {
    const c = dot(d1, r);
    if (e <= 1e-12) { t = 0; s = clamp01(-c / a); }
    else {
      const b = dot(d1, d2), denom = a * e - b * b;
      s = denom > 1e-12 ? clamp01((b * f - c * e) / denom) : 0;
      t = (b * s + f) / e;
      if (t < 0) { t = 0; s = clamp01(-c / a); }
      else if (t > 1) { t = 1; s = clamp01((b - c) / a); }
    }
  }
  const c1 = [p1[0] + d1[0] * s, p1[1] + d1[1] * s, p1[2] + d1[2] * s];
  const c2 = [p2[0] + d2[0] * t, p2[1] + d2[1] * t, p2[2] + d2[2] * t];
  return Math.hypot(c1[0] - c2[0], c1[1] - c2[1], c1[2] - c2[2]);
};
/** camera clearance (Video 17 lesson): a prop at (x,z) must be >= 6 m from every
 *  camera position and >= 3 m (3D) from every look-ray (extended 5 m past the
 *  look target). The ray test is 3D, not 2D. Mirrors check-clearance.py. */
const camClear = (x: number, z: number, h: number) => {
  for (const c of CAM_SAMPLES) {
    if (Math.hypot(c.pos[0] - x, c.pos[2] - z) < 6) return false;
    const d = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
    const L = Math.hypot(d[0], d[1], d[2]) || 1;
    const end: V3 = [c.look[0] + (d[0] / L) * 5, c.look[1] + (d[1] / L) * 5, c.look[2] + (d[2] / L) * 5];
    if (segSegDist3(c.pos, end, [x, 0, z], [x, h, z]) < 3) return false;
  }
  return true;
};
void camClear;
void Batch;

type Mats = Record<string, THREE.Material>;

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight; private fill: THREE.DirectionalLight; private rim: THREE.DirectionalLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#b8d0ec", 25, 600);
  private sunDisc: THREE.Sprite; private sunHalo: THREE.Sprite;
  private sunCache = new Map<string, THREE.Vector3>();
  private pmrem: THREE.PMREMGenerator | null = null; private envRT: THREE.WebGLRenderTarget | null = null; private envKey = "";
  private clouds: THREE.Mesh[] = [];
  private birds: { g: THREE.Group; wl: THREE.Mesh; wr: THREE.Mesh; r: number; y: number; a0: number }[] = [];
  private field: ReturnType<typeof buildCheval>;
  private palaceT1: THREE.Group; private palaceT2: THREE.Group; private palaceT3: THREE.Group;
  private wheelbarrow: THREE.Group; private lampProp: THREE.Group;
  private flag: THREE.Group;
  private flagMesh: THREE.Mesh;
  private flagBase: Float32Array | null = null; // base flag vertices (for the wave)
  private streetSign: THREE.Group;
  private banknote: THREE.Group;
  private mapEasel: THREE.Group;
  private torches: THREE.Group; // S5b night torches (build.ts) — visible only at night
  private shafts: THREE.Mesh[] = []; // god-ray cones (day + golden only, follow the camera look point)
  private dust: THREE.Points; private dustMat: THREE.PointsMaterial;
  private dustSeed: { x: number; y: number; z: number; ph: number; sp: number }[] = [];
  private gateLeft: THREE.Group;
  private gateRight: THREE.Group;
  private grassMats: THREE.MeshLambertMaterial[] = []; // real-grass wind sway (uTime)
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
    this.sun.shadow.mapSize.set(4096, 4096); // TEMPLATE UPGRADE: 4096 shadow map (was 1024)
    this.fill = new THREE.DirectionalLight("#9fb8ff", 0.35);
    // FILM LIGHT (Kondo 5 Des 2026): rim light from behind the subject,
    // opposite the camera — a warm edge on the shadow side (warm key + cool
    // fill + WARM rim, Kondo 5 Des 2026 ~03:57 WIB "LEBIH TERANG DAN BAGUS";
    // silver keeps a cool moon rim, set per-frame in update()). The
    // constructor default is the warm rim; update() re-sets it per light.
    this.rim = new THREE.DirectionalLight("#ffb066", 0.5);
    R.add(this.hemi, this.sun, this.sun.target, this.fill, this.fill.target, this.rim, this.rim.target);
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

    // ---- static world: Hauterives village, dirt road, Le Palais Ideal ----
    {
      const rays = CAM_SAMPLES.map((c) => {
        const d = new THREE.Vector3(c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]);
        const len = d.length() + 5;
        return { o: new THREE.Vector3(...c.pos), d: d.normalize(), len, core: true };
      });
      this.field = buildCheval(R, {}, rays);
      this.flag = this.field.flag;
      this.flagMesh = this.field.flagMesh;
      this.flagBase = (this.flagMesh.geometry.attributes.position.array as Float32Array).slice();
      this.streetSign = this.field.streetSign;
      this.banknote = this.field.banknote;
      this.mapEasel = this.field.mapEasel;
      this.torches = this.field.torches;
      this.gateLeft = this.field.gateLeft;
      this.gateRight = this.field.gateRight;
      this.grassMats = this.field.grassMats;
      this.palaceT1 = this.field.palaceT1;
      this.palaceT2 = this.field.palaceT2;
      this.palaceT3 = this.field.palaceT3;
      this.wheelbarrow = this.field.wheelbarrow;
      this.lampProp = this.field.lamp;
    }
    // ---- rain: 40 thin streaks in a box that follows the camera (S1 + S5) ----
    this.rainMat = new THREE.MeshBasicMaterial({ color: "#cfd8e8", transparent: true, opacity: 0, depthWrite: false });
    for (let i = 0; i < 40; i++) {
      const streak = new THREE.Mesh(new THREE.BoxGeometry(0.02, 1.4, 0.02), this.rainMat);
      streak.layers.set(NOINK);
      streak.rotation.z = 0.12; // slant: wind-blown rain
      this.rain.push(streak);
      R.add(streak);
    }
    // ---- gulls circling over the field and the ocean (day + dawn) ----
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
    // ---- god rays + dust motes (Kondo 5 Des 2026 ~03:57 WIB "LEBIH TERANG
    // DAN BAGUS"): volumetric light-shaft cones + fine dust drifting in the
    // beam, day + golden only, following the camera look point (like the rain
    // streaks — a 2.5D cheat, always near the subject). Cones are rotationally
    // symmetric so no billboarding is needed; the axis aligns with the sun
    // direction in update(). Additive, low opacity — a glow, never a wash.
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
      this.dustMat = new THREE.PointsMaterial({ color: "#fff2cc", size: 0.06, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true });
      this.dust = new THREE.Points(geo, this.dustMat);
      this.dust.layers.set(NOINK); this.dust.frustumCulled = false;
      R.add(this.dust);
    }
  }

  /** camera-relative sun, frozen per shot */
  private shotSun(id: number, s: ShotDef, L: LightPreset) {
    // keyed by sun angles too: the same shot id can be day AND night now
    // (lightAt), and night/silver have a lower sun than day.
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

  /** PMREM environment from the sky dome itself (template upgrade: ACES + PMREM).
   *  Regenerates only when the light preset changes; call after update() so the sky
   *  uniforms are current. The dome clone is put on layer 0 (the PMREM cube camera
   *  does not have the NOINK layer) and centred on the origin; far 2000 covers the
   *  r=1100 dome. NOTE: twoTone materials zero their indirect term, so the env only
   *  lights non-twoTone (Standard/Lambert) materials. */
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
    // GAYA 2.5D (5 Des 2026): light is per-FRAME, not per-shot — S5b is night,
    // S8b/S8c are silver; the change only ever lands on a cut (lightAt).
    const light = lightAt(f);
    const tau = s.tau(t);
    const L = LIGHTS[light];
    // ---- camera ----
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.2; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    // MICRO-VIBRATION (kit stickman 2.5D, 5 Des 2026): ±1.8 px deterministic
    // handheld drift on EVERY shot — a slow sin combo (no high-frequency buzz,
    // so it never reads as "getar"). Applied in screen space (right + up),
    // so the framing shifts at most 1.8 px; clearance margins (≥1.2 m) are
    // unaffected and the mirror needs no change.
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
    // FILM LIGHT: cool fill ON (was 0 — the shadow side of the world was lit
    // by hemisphere only). Fill sits at the camera (soft frontal bounce, 0.3);
    // rim sits behind the subject, shining toward the camera (warm edge, 0.5 —
    // silver keeps a cool moon rim, set just below).
    this.v.subVectors(focus, cam.position).normalize();
    this.fill.position.copy(cam.position); this.fill.target.position.copy(focus);
    this.fill.intensity = 0.3;
    this.rim.position.copy(focus).addScaledVector(this.v, 150); this.rim.target.position.copy(focus);
    this.rim.intensity = 0.5;
    // WARM RIM (Kondo 5 Des 2026 ~03:57 WIB): warm amber edge in day/golden/
    // night (lamp-warm at night), cool moon rim only in silver (the sombre
    // gallows — not a heroic moment). Mandatory in close-ups + heroic moments.
    this.rim.color.set(light === "silver" ? "#b9ccff" : "#ffb066");
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...LOOK[light].bounce); TONE.uSat.value = LOOK[light].sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    // ---- sky, fog, sun disc + halo, clouds ----
    const golden = light === "golden";
    const night = light === "night";
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color);
    // ---- fog: dawn mist in S6 (near 10 / far 90 at fogAt=1), everything else
    // uses the light preset. The hook is hazy (far 220). ----
    const fogAmt = id === 6 ? fogAt(f) : 0;
    this.fog.near = id === 6 ? 25 - 15 * fogAmt : id === 1 ? 20 : L.fogNear;
    this.fog.far = id === 6 ? 380 - 290 * fogAmt : id === 1 ? 220 : L.fogFar;
    scene.fog = this.fog; scene.background = null;
    const showSun = golden;
    this.sunDisc.visible = this.sunHalo.visible = showSun;
    if (showSun) {
      this.sunDisc.position.copy(cam.position).addScaledVector(sunDir, 900);
      this.sunDisc.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(1.7)));
      this.sunHalo.position.copy(this.sunDisc.position); this.sunHalo.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(24)));
      (this.sunHalo.material as THREE.SpriteMaterial).color.set(L.sunDisc).multiplyScalar(1.3);
    }
    for (let i = 0; i < this.clouds.length; i++) {
      const m2 = this.clouds[i];
      m2.lookAt(cam.position.x, m2.position.y, cam.position.z);
      // dawn clouds go peach in S5-S6/S8; day clouds stay white
      m2.visible = true;
      (m2.material as THREE.MeshBasicMaterial).color.set(
        golden ? "#ffd2a8" : night ? "#5a6488" : "#fbf8f1");
      (m2.material as THREE.MeshBasicMaterial).opacity = 0.95;
    }
    // ---- the Dutch flag slides down the pole during S6 (f1070-1182) and
    // stays low; the gate doors fall flat at "fell." (f661) ----
    this.flagMesh.position.y = 8.1 - 3.5 * flagDropAt(f);
    // ---- the flag WAVES: gentle sine ripple, amplitude growing toward the
    // fly end (pole edge pinned), so the flag is alive in the hook, not a
    // static board. Base vertices stored at construction (flagBase). ----
    if (this.flagBase) {
      const pos = this.flagMesh.geometry.attributes.position as THREE.BufferAttribute;
      const arr = pos.array as Float32Array, base = this.flagBase;
      for (let i = 0; i < pos.count; i++) {
        const bx = base[i * 3], by = base[i * 3 + 1];
        const amp = 0.07 * ((bx + 1.2) / 2.4);
        arr[i * 3 + 2] = amp * Math.sin(bx * 4 - t * 6) + 0.03 * Math.sin(by * 5 + t * 4);
      }
      pos.needsUpdate = true;
      this.flagMesh.geometry.computeVertexNormals();
    }
    // ---- real-grass wind sway (uTime, seconds; shader guards before first compile) ----
    for (const gm of this.grassMats) {
      const sh = (gm.userData as Record<string, unknown>).shader as
        { uniforms: { uTime: { value: number } } } | undefined;
      if (sh) sh.uniforms.uTime.value = t;
    }
    const gateOpen = gateOpenAt(f);
    this.gateLeft.rotation.y = 1.2 + gateOpen * 0.45;
    this.gateLeft.position.y = -gateOpen * 0.5;
    this.gateRight.rotation.y = -1.2 - gateOpen * 0.45;
    this.gateRight.position.y = -gateOpen * 0.5;
    // ---- the street sign + banknote (S9 only) and the map easel (S7 only) ----
    this.streetSign.visible = id === 9;
    this.banknote.visible = id === 9;
    this.mapEasel.visible = id === 7;
    // S5b night torches: visible ONLY at night (the Dutch column's lanterns
    // carry the night scene — "malam gelap tapi lampu membawa scene").
    this.torches.visible = night;
    // ---- the Ideal Palace GROWS (time-lapse): tier1 walls rise in the night
    // shot, tier2 towers in S8, tier3 spire + statues late S8. Scale.y from
    // the ground (bases at y=0) so each tier rises out of the one below.
    // Before f1300 the palace does not exist yet (empty garden plot).
    {
      const g = palaceGrowthAt(f);
      this.palaceT1.scale.y = Math.max(0.001, g.t1);
      this.palaceT1.visible = g.t1 > 0.001;
      this.palaceT2.scale.y = Math.max(0.001, g.t2);
      this.palaceT2.visible = g.t2 > 0.001;
      this.palaceT3.scale.y = Math.max(0.001, g.t3);
      this.palaceT3.visible = g.t3 > 0.001;
    }
    // ---- wheelbarrow: parked by the road in S5, pushed ahead of Cheval in S6
    // (rotation -90° about Y: handles (+z) point back, wheel (-z) forward +x).
    {
      const bw = barrowAt(f);
      this.wheelbarrow.visible = bw.vis;
      this.wheelbarrow.position.set(bw.x, 0, bw.z);
      this.wheelbarrow.rotation.y = -Math.PI / 2;
      // wheel spins while pushed (S6): one turn per ~2 m of travel (r 0.32 m).
      // children: 0 box, 1-2 handles, 3 wheel GROUP (axle = local X, so the
      // spin is rotation.x, negative = forward roll toward +x).
      const wh = this.wheelbarrow.children[3] as THREE.Group | undefined;
      if (wh) wh.rotation.x = -(bw.x * 3.1) % (Math.PI * 2);
      // the two short legs only touch ground when PARKED (S5); while pushed
      // (S6) they are lifted — v1 showed them as table legs under the box.
      const legL = this.wheelbarrow.children[9] as THREE.Object3D | undefined;
      const legR = this.wheelbarrow.children[10] as THREE.Object3D | undefined;
      if (legL) legL.visible = f < 1180;
      if (legR) legR.visible = f < 1180;
    }
    // ---- oil lamp: in Cheval's hand at night (S7 only), by the wall.
    // v3: the 3D lamp prop is HIDDEN — lampFx (cast.ts) already draws the
    // glowing lamp, and the prop's thin rod + dull (non-emissive) flame ball
    // stuck out below the halo and read as a strange pole+ball rising from
    // the bottom edge (S7 f1350-1400, also the S9 f1740 look-alike is the
    // ostrich statue, fixed in build.ts). Nothing else uses lampProp
    // (lampAt > 0 only in S7), so hiding it loses nothing.
    {
      const la = lampAt(f);
      const at = chevalAt(f);
      this.lampProp.visible = false;
      void la; void at;
    }
    // ---- rain (none in this video — rainAt is always 0, streaks stay hidden) ----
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
    // ---- gulls circle in the day + dawn sky (not in the storm night) ----
    const daySky = light === "day" || light === "golden";
    this.birds.forEach((bd, i) => {
      bd.g.visible = daySky;
      if (!daySky) return;
      const a = bd.a0 + f * 0.0016;
      // circle over the sea in S2, over the fort in S6-S7, over the village otherwise
      const cx = id === 2 ? -60 : id >= 6 && id <= 7 ? 10 : -70, cz = id === 2 ? 90 : 10;
      bd.g.position.set(cx + Math.cos(a) * bd.r, bd.y, cz + Math.sin(a) * bd.r);
      bd.g.rotation.set(0, Math.atan2(-Math.sin(a), Math.cos(a)), 0);
      const flap = Math.sin(f * 0.25 + i * 1.3) * 0.5;
      bd.wl.rotation.z = flap; bd.wr.rotation.z = -flap;
    });
    // ---- god rays + dust motes (day + golden only): the shaft cones follow
    // the camera look point, axis aligned with the sun direction (apex toward
    // the sun, base at the ground); the dust drifts slowly in the beam. Both
    // are additive and low-opacity — a warm glow, never a wash. Hidden at
    // night/silver (no sun beam there; the torches carry the night instead).
    const showBeam = daySky;
    for (let i = 0; i < this.shafts.length; i++) {
      const cone = this.shafts[i];
      cone.visible = showBeam;
      if (!showBeam) continue;
      const perp = V(-sunDir.z, 0, sunDir.x).normalize();
      cone.position.copy(focus).addScaledVector(sunDir, 4).addScaledVector(perp, (i - 1) * 1.8);
      cone.quaternion.setFromUnitVectors(V(0, 1, 0), sunDir);
      (cone.material as THREE.MeshBasicMaterial).opacity = light === "golden" ? 0.11 : 0.07;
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
      // SQUASH & STRETCH (5 Des 2026): p2.sy (from person(), walk phase) —
      // stretched when the body is up, squashed on landing; x compensates
      // so the volume reads constant. Stand = sy 1 (no squash).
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
      if (p2.flat) e.mesh.rotation.set(-Math.PI / 2, 0, p2.rot ?? 0);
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
