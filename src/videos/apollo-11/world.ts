// The Moon, 20 July 1969: a grey lunar plain with craters and a boulder field, the spidery gold Eagle
// descending onto it, Earth hanging in the black sky — plus a Houston control-room set (consoles, big
// screen, alarm lamp) at x ~48 for the Garman shots. One three.js scene posed per frame from the story
// timeline (story.ts). update(id, f, camera) poses everything for shot `id` at frame f (pure function
// of id + f). Reuses the bridge short's sky / light machinery, but the sky is black (no air on the Moon).
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { staticFile } from "remotion";
import { Batch, V, lam, Kit, kitClone } from "./build";
import { ctex } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, D0, SHOTS, EAGLE0, CRATER, HOUSTON, TOUCHDOWN, DESCENT_START, GRAB, camAt, apolloState, ApolloState, V3, FOREGROUND, ShotDef } from "./story";

// ---------------- assets ----------------
const KENNEY: string[] = [];
let kitP: Promise<Kit> | null = null;
export const loadKit = () => {
  if (!kitP) {
    const loader = new GLTFLoader();
    kitP = Promise.all(KENNEY.map((n) => loader.loadAsync(staticFile(`bridge/kenney/${n}.glb`)).then((g) => [n, g.scene] as const).catch(() => [n, null] as const)))
      .then((list) => Object.fromEntries(list.filter((e) => e[1]).map(([n, s]) => [n, s!])) as Kit);
  }
  return kitP;
};

// ---------------- lunar texture ----------------
const lunarTex = () => ctex("lunar", 512, 512, (g, r) => {
  g.fillStyle = "#8d8d92"; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 900; k++) {
    g.fillStyle = r() < 0.5 ? "rgba(60,60,66,0.35)" : "rgba(190,190,196,0.3)";
    g.beginPath(); g.arc(r() * 512, r() * 512, 1 + r() * 4, 0, 7); g.fill();
  }
  for (let k = 0; k < 26; k++) { // small crater pits
    const x = r() * 512, y = r() * 512, rad = 4 + r() * 14;
    g.fillStyle = "rgba(52,52,58,0.5)"; g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill();
    g.strokeStyle = "rgba(200,200,206,0.4)"; g.lineWidth = 2;
    g.beginPath(); g.arc(x, y, rad, 0.6, 2.4); g.stroke();
  }
});

/** sun disc (solid, soft rim) and the flat golden halo */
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
const SUN_SHOT: Record<number, { az?: number; el?: number }> = { 2: { az: 120 }, 7: { az: 120 } };

/** horizontal quad facing up at height D0 + dy covering x0..x1, z0..z1 (z0 < z1) */
function quadUp(x0: number, x1: number, z0: number, z1: number, u: number, v: number, dy = 0) {
  const y = D0 + dy, g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([x0, y, z1, x1, y, z1, x1, y, z0, x0, y, z1, x1, y, z0, x0, y, z0], 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, u, 0, u, v, 0, 0, u, v, 0, v], 2));
  return g;
}

type Mats = Record<string, THREE.Material>;

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight; private fill: THREE.DirectionalLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#000000", 80, 500);
  private sunDisc: THREE.Sprite; private sunHalo: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private fgs: { o: THREE.Object3D; a: number; b: number }[] = [];
  private eagle: THREE.Group; private engineGlow: THREE.Mesh;
  private earth: THREE.Mesh; private earthHalo: THREE.Sprite;
  private stars: THREE.Points;
  private dust: { m: THREE.Mesh; mat: THREE.MeshBasicMaterial; x: number; z: number; s: number }[] = [];
  private alarmLamp: THREE.Mesh; private alarmMat: THREE.MeshBasicMaterial;
  private screenGlow: THREE.Mesh; private screenGlowMat: THREE.MeshBasicMaterial;
  private consoleLights: THREE.MeshBasicMaterial[] = [];
  private frustum = new THREE.Frustum();
  private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph = new THREE.Sphere();

  constructor(kit: Kit) {
    const R = this.root, M: Mats = {};
    // ---- sky (black — no air on the Moon) + light ----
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
    this.hemi = new THREE.HemisphereLight("#cfe6ff", "#3a3a40", 0.5);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.6);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(4096, 4096);
    this.fill = new THREE.DirectionalLight("#9fb8ff", 0.35);
    R.add(this.hemi, this.sun, this.sun.target, this.fill, this.fill.target);

    // ---- stars (fixed points on the sky sphere) ----
    {
      const n = 260, pos = new Float32Array(n * 3);
      let seed = 11;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let i = 0; i < n; i++) {
        const th = rnd() * Math.PI * 2, ph = Math.acos(rnd() * 1.7 - 0.7); // mostly above the horizon
        pos[i * 3] = 950 * Math.sin(ph) * Math.cos(th);
        pos[i * 3 + 1] = 950 * Math.cos(ph) + 40;
        pos[i * 3 + 2] = 950 * Math.sin(ph) * Math.sin(th);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      this.stars = new THREE.Points(g, new THREE.PointsMaterial({ color: "#ffffff", size: 2.2, sizeAttenuation: false, fog: false }));
      this.stars.frustumCulled = false; this.stars.layers.set(NOINK);
      R.add(this.stars);
    }
    // ---- Earth in the black sky ----
    this.earth = new THREE.Mesh(new THREE.SphereGeometry(4.5, 32, 24),
      new THREE.MeshBasicMaterial({ color: "#3f7fd0", fog: false }));
    this.earth.position.set(-70, 62, -230); this.earth.layers.set(NOINK);
    R.add(this.earth);
    this.earthHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: new THREE.Color(0.35, 0.55, 1.0), fog: false, depthWrite: false, transparent: true, blending: THREE.AdditiveBlending, opacity: 0.5 }));
    this.earthHalo.position.copy(this.earth.position); this.earthHalo.scale.setScalar(28); this.earthHalo.layers.set(NOINK);
    R.add(this.earthHalo);
    // a pale cloud swirl on Earth (a flattened white sphere hugging the blue one)
    const cloudPatch = new THREE.Mesh(new THREE.SphereGeometry(4.55, 24, 16),
      new THREE.MeshBasicMaterial({ color: "#e8f0f8", fog: false, transparent: true, opacity: 0.55 }));
    cloudPatch.position.set(-70, 62, -230); cloudPatch.scale.set(1, 0.55, 1); cloudPatch.layers.set(NOINK);
    R.add(cloudPatch);

    // ---- ground: grey lunar plain + darker far ground + Houston floor ----
    const b = new Batch();
    M.lunar = lam("lunarHD", () => ({ map: lunarTex() }));
    M.dark = lam("lunarDark", () => ({ color: "#55555c" }));
    M.houstonFloor = lam("houstonFloor", () => ({ color: "#2e3138" }));
    b.add(quadUp(-300, 300, -300, 300, 60, 60), M.lunar);
    b.add(quadUp(-300, 300, -300, -120, 60, 18, -0.06), M.dark);
    b.add(quadUp(40, 56, 18, 40, 4, 6, 0.02), M.houstonFloor);
    b.build(R);

    // ---- craters: dark disc + raised rim ring ----
    const craterDefs: [number, number, number][] = [ // x, z, radius
      [CRATER[0], CRATER[2], 2.2], [-14, -34, 3.4], [12, -8, 1.6], [-8, 6, 1.2], [16, -30, 2.6], [-20, -12, 1.8], [9, 10, 1.4],
    ];
    const craterMat = twoTone(new THREE.MeshLambertMaterial({ color: "#4c4c54" }), 0.15);
    const rimMat = twoTone(new THREE.MeshLambertMaterial({ color: "#a9a9b0" }), 0.15);
    for (const [x, z, r] of craterDefs) {
      const disc = new THREE.Mesh(new THREE.CircleGeometry(r, 24), craterMat);
      disc.rotation.x = -Math.PI / 2; disc.position.set(x, 0.02, z); disc.receiveShadow = true;
      R.add(disc);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(r, 0.18, 8, 32), rimMat);
      rim.rotation.x = Math.PI / 2; rim.position.set(x, 0.05, z); rim.castShadow = true;
      R.add(rim);
    }

    // ---- boulder field the Eagle must fly past (x -11..-3, z -28..-13) ----
    const rockMat = twoTone(new THREE.MeshLambertMaterial({ color: "#6e6e76" }), 0.15);
    const rockMat2 = twoTone(new THREE.MeshLambertMaterial({ color: "#83838c" }), 0.15);
    const boulders: [number, number, number, number][] = [ // x, z, size, yaw
      [-6, -26, 1.6, 0.4], [-9, -22, 1.1, 1.2], [-4.5, -20, 0.9, 2.0], [-10.5, -17, 1.4, 0.7],
      [-7.5, -14.5, 0.8, 1.8], [-5, -28, 1.2, 0.2], [-11, -27, 1.0, 2.6], [-3.5, -16, 0.7, 0.9],
      [-8.5, -25, 0.6, 1.5], [-6.5, -18.5, 1.3, 0.1], [11, -24, 0.9, 0.5], [-13, -30, 1.1, 1.1],
    ];
    for (const [x, z, s, yaw] of boulders) {
      const rock = new THREE.Mesh(new THREE.IcosahedronGeometry(s, 0), s > 1.1 ? rockMat : rockMat2);
      rock.position.set(x, s * 0.45, z); rock.rotation.y = yaw; rock.rotation.z = 0.15;
      rock.scale.y = 0.75; rock.castShadow = true; rock.receiveShadow = true;
      R.add(rock);
    }

    // ---- the Eagle (LM): gold octagonal descent stage, silver ascent stage, 4 legs, dish, ladder ----
    const gold = twoTone(new THREE.MeshPhongMaterial({ color: "#c8963c", specular: "#a87828", shininess: 60 }), 0.15);
    const silver = twoTone(new THREE.MeshPhongMaterial({ color: "#b8bcc2", specular: "#8a8a8a", shininess: 40 }), 0.15);
    const darkMetal = twoTone(new THREE.MeshPhongMaterial({ color: "#3a3a40", specular: "#5a5a5a", shininess: 30 }), 0.15);
    const eagle = new THREE.Group();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, 1.1, 8), gold);
    base.position.y = 1.35; base.castShadow = true; base.receiveShadow = true;
    eagle.add(base);
    const top = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.4, 2.2), silver);
    top.position.y = 2.6; top.castShadow = true;
    eagle.add(top);
    const win = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.5, 0.2), new THREE.MeshBasicMaterial({ color: "#1a2a3a" }));
    win.position.set(0, 2.7, 1.15);
    eagle.add(win);
    const dish = new THREE.Mesh(new THREE.ConeGeometry(0.7, 0.5, 16, 1, true), silver);
    dish.position.set(1.4, 3.6, -0.4); dish.rotation.z = -0.6; dish.rotation.x = 0.4;
    eagle.add(dish);
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2 + Math.PI / 4;
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 2.6, 8), darkMetal);
      leg.position.set(Math.cos(a) * 1.9, 0.9, Math.sin(a) * 1.9);
      leg.rotation.z = Math.cos(a) * 0.5; leg.rotation.x = -Math.sin(a) * 0.5;
      leg.castShadow = true;
      eagle.add(leg);
      const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.12, 12), silver);
      pad.position.set(Math.cos(a) * 2.35, 0.06, Math.sin(a) * 2.35);
      eagle.add(pad);
    }
    const ladder = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.6, 0.08), darkMetal);
    ladder.position.set(-0.9, 1.0, 2.05);
    eagle.add(ladder);
    // engine glow cone under the Eagle (visible while descending)
    this.engineGlow = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.8, 12),
      new THREE.MeshBasicMaterial({ color: "#ffb347", transparent: true, opacity: 0.0, fog: false }));
    this.engineGlow.position.y = -0.2; this.engineGlow.rotation.x = Math.PI;
    eagle.add(this.engineGlow);
    eagle.position.set(EAGLE0[0], 0, EAGLE0[2]);
    this.eagle = eagle;
    R.add(eagle);

    // ---- dust puffs under the Eagle (appear as it gets low) ----
    for (const [x, z, s] of [[-1.5, -15, 1], [1.5, -16, 1.3], [0, -13.5, 0.9], [2.5, -18, 1.1], [-2.5, -18.5, 0.8], [0.5, -19.5, 1.2]] as const) {
      const mat = new THREE.MeshBasicMaterial({ color: "#b8b0a8", transparent: true, opacity: 0, depthWrite: false });
      const m = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 10), mat);
      m.position.set(x, 0.5, z); m.scale.set(s, s * 0.5, s); m.layers.set(NOINK);
      this.dust.push({ m, mat, x, z, s }); R.add(m);
    }

    // ---- Houston control room: back wall, big screen, 3 consoles ----
    const wallMat = lam("houstonWall", () => ({ color: "#3a3f4a" }));
    const wall = new THREE.Mesh(new THREE.BoxGeometry(18, 7, 0.6), wallMat);
    wall.position.set(48, 3.5, 38); wall.castShadow = true; wall.receiveShadow = true;
    R.add(wall);
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(7, 3.4),
      new THREE.MeshBasicMaterial({ color: "#0a2a4a", fog: false }));
    screen.position.set(48, 4.2, 37.65); screen.rotation.y = Math.PI;
    R.add(screen);
    this.screenGlowMat = new THREE.MeshBasicMaterial({ color: "#ff2a22", transparent: true, opacity: 0, fog: false });
    this.screenGlow = new THREE.Mesh(new THREE.PlaneGeometry(7, 3.4), this.screenGlowMat);
    this.screenGlow.position.set(48, 4.2, 37.62); this.screenGlow.rotation.y = Math.PI;
    R.add(this.screenGlow);
    const consoleMat = lam("console", () => ({ color: "#4a505c" }));
    const consoleTopMat = lam("consoleTop", () => ({ color: "#5c6472" }));
    for (const cx of [44.5, 48, 51.5]) {
      const desk = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.0, 0.9), consoleMat);
      desk.position.set(cx, 0.5, 32); desk.castShadow = true; desk.receiveShadow = true;
      R.add(desk);
      const top2 = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.12, 0.9), consoleTopMat);
      top2.position.set(cx, 1.05, 32); top2.rotation.x = -0.25;
      R.add(top2);
      for (let k = 0; k < 4; k++) { // blinking console lights
        const lm = new THREE.MeshBasicMaterial({ color: k % 2 ? "#39d353" : "#ffd84a", fog: false });
        const dot = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.06, 0.06), lm);
        dot.position.set(cx - 0.8 + k * 0.55, 1.12, 31.7);
        this.consoleLights.push(lm);
        R.add(dot);
      }
    }
    // red alarm lamp on Garman's console
    this.alarmMat = new THREE.MeshBasicMaterial({ color: "#ff2a22", fog: false, transparent: true, opacity: 0.15 });
    this.alarmLamp = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), this.alarmMat);
    this.alarmLamp.position.set(48, 1.45, 31.7);
    R.add(this.alarmLamp);

    // the CAM agent's near framing objects: built once, toggled per frame
    for (const fg of FOREGROUND) {
      const o = kitClone(kit, fg.kit, fg.s ?? 1);
      if (!o) continue;
      o.position.set(...fg.pos); o.rotation.y = fg.yaw ?? 0; o.visible = false;
      this.fgs.push({ o, a: fg.a, b: fg.b }); R.add(o);
    }
  }

  /** camera-relative sun, frozen per shot: the shot's mean view direction turned by az toward screen right, lifted by el */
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
    const az = THREE.MathUtils.degToRad(ss.sunAz ?? SUN_SHOT[id]?.az ?? L.az), el = THREE.MathUtils.degToRad(ss.sunEl ?? SUN_SHOT[id]?.el ?? L.el);
    const hx = fx * Math.cos(az) - fz * Math.sin(az), hz = fz * Math.cos(az) + fx * Math.sin(az); // screen right = (-fz, fx)
    v = new THREE.Vector3(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
    this.sunCache.set(id, v);
    return v;
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = SHOTS[id - 1], tau = s.tau(t), m = apolloState(tau), L = LIGHTS[s.light];
    // ---- camera ----
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.2; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK); // sky, stars, Earth and sun sprites live on the no-ink layer but are still rendered
    // ---- light rig: camera-relative sun frozen per shot, two-tone uniforms, shadow fit ----
    const sunDir = this.shotSun(id, s, L);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set("#3a3a40"); this.hemi.intensity = L.hemiI * 0.4; // thin lunar light: hard sun, weak fill
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI * 1.2;
    let Rr = THREE.MathUtils.clamp(dist * 1.15 + 7, 12, 95);
    if (s.light === "golden") Rr = Math.max(Rr, 30);
    this.sun.position.copy(focus).addScaledVector(sunDir, 220); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 480; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    this.fill.intensity = 0; // not used by the two-tone shading
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...LOOK[s.light].bounce); TONE.uSat.value = LOOK[s.light].sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    // ---- sky: BLACK (no atmosphere), fog = black, sun disc + halo, stars, Earth ----
    const su = this.skyMat.uniforms;
    const blackSky = s.light === "golden"
      ? ["#0a0508", "#08060c", "#060510", "#04040c", "#020208"]
      : ["#000000", "#010104", "#020208", "#03030a", "#04040e"];
    blackSky.forEach((h, i) => untone(h, su["c" + i].value));
    su.e.value.set(0.05, 0.14, 0.28, 0.7);
    this.sky.position.copy(cam.position);
    untone("#000000", this.fog.color); this.fog.near = 80; this.fog.far = 500;
    scene.fog = this.fog; scene.background = null;
    const showSun = s.light === "golden";
    this.sunDisc.visible = this.sunHalo.visible = showSun;
    if (showSun) {
      this.sunDisc.position.copy(cam.position).addScaledVector(sunDir, 900);
      this.sunDisc.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(1.7)));
      this.sunHalo.position.copy(this.sunDisc.position); this.sunHalo.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(24)));
      (this.sunHalo.material as THREE.SpriteMaterial).color.set(L.sunDisc).multiplyScalar(1.3);
    }
    this.stars.position.copy(cam.position);
    this.earth.position.set(-70, 62, -230);
    this.earthHalo.position.copy(this.earth.position);
    // ---- foreground framing objects ----
    for (const g of this.fgs) g.o.visible = f >= g.a && f < g.b && g.a < s.b && g.b > s.a;
    // ---- Eagle: position from the descent physics; a slight tilt while Armstrong flies it manually ----
    this.eagle.position.set(m.pos[0], m.pos[1], m.pos[2]);
    this.eagle.rotation.z = tau >= GRAB && tau < TOUCHDOWN ? 0.04 * Math.sin((tau - GRAB) * 1.5) : 0;
    this.eagle.rotation.x = tau >= GRAB && tau < TOUCHDOWN ? 0.03 * Math.sin((tau - GRAB) * 1.1 + 1) : 0;
    const glowOn = tau >= DESCENT_START && tau < TOUCHDOWN;
    (this.engineGlow.material as THREE.MeshBasicMaterial).opacity = glowOn ? 0.55 + 0.25 * Math.sin(t * 31) : 0;
    this.engineGlow.scale.setScalar(glowOn ? 1 + 0.15 * Math.sin(t * 27) : 1);
    // ---- dust under the Eagle ----
    for (const d of this.dust) {
      d.mat.opacity = 0.5 * m.dust;
      const s2 = d.s * (1 + 1.6 * m.dust);
      d.m.scale.set(s2, s2 * 0.5, s2);
      d.m.position.set(m.pos[0] + (d.x - EAGLE0[0]) * 0.8, 0.5 + 0.4 * m.dust, m.pos[2] + (d.z - EAGLE0[2]) * 0.8);
    }
    // ---- Houston alarm lamp + screen glow + console lights ----
    this.alarmMat.opacity = 0.15 + 0.85 * m.alarm;
    this.alarmLamp.scale.setScalar(1 + 0.5 * m.alarm);
    this.screenGlowMat.opacity = 0.35 * m.alarm;
    this.consoleLights.forEach((lm, i) => { lm.color.setHex(((t * 2 + i * 0.7) % 1) < 0.5 ? 0x39d353 : 0x2a9d3f); });
    // ---- cast + effects ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const st = stage(id, t, m, { pos: cam.position, right });
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    const tint = s.light === "golden" ? "#ffcf9e" : "#ffffff";
    let ai = 0;
    const used: Actor[] = [];
    for (const p of st.places) {
      const sc2 = p.scale ?? 1;
      if (p.geo !== "swing" && !this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y + 1.1 * sc2, p.z), 3.5))) continue;
      const a = this.actor(ai++);
      const [w, h, k] = p.size ?? [300, 500, 0.5];
      a.r = this.pool.req(p.key, w, h, k, p.draw);
      a.mesh.visible = true;
      a.mesh.position.set(p.x, p.y, p.z);
      a.mesh.rotation.set(0, p.yaw ?? Math.atan2(cam.position.x - p.x, cam.position.z - p.z), p.roll ?? 0);
      a.mesh.scale.set(p.mirror ? -sc2 : sc2, sc2, sc2);
      if (a.mat.emissiveMap) a.mat.emissive.set(tint);
      a.mesh.castShadow = L.actorShadow;
      used.push(a);
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = false;
    let fi = 0;
    const fused: Fx[] = [];
    for (const p of st.fx) {
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y, p.z), Math.max(p.w, p.h)))) continue;
      const e = this.fx(fi++);
      e.r = this.pool.req(p.key, p.cw, p.ch, 1, p.draw);
      e.use(!!p.soft);
      e.mesh.visible = true;
      e.mesh.position.set(p.x, p.y, p.z);
      if (p.flat) e.mesh.rotation.set(-Math.PI / 2, 0, p.rot ?? 0);
      else { e.mesh.quaternion.copy(cam.quaternion); e.mesh.rotateZ(p.rot ?? 0); }
      e.mesh.scale.set(p.w, p.h, 1);
      fused.push(e);
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    for (const a of used) a.bind();
    for (const e of fused) e.bind();
    return focus;
  }
}
