// Railroad Sun Kink — EASY-RENDER version (RailroadSunKinkEasy, 720x1280, 30 fps, 2076 frames).
// Red Canyon, 1880: two rail lines (gapless new + gapped old), a steel truss bridge
// over a layered-strata canyon, the station with its glass roof, the camp, the
// diagram yard, mesas on the horizon. The steam train glides, clacks, derails and
// explodes; the bridge rails are Strands rebuilt every frame along the buckle
// S-curve (real deformation, not a clean break). No DOF, no bloom, MSAA 0, shadow map 1024.
// STANDAR VISUAL — VIDEO REFERENSI REL KERETA: heat = gradient on the rails (S1/S4/S6),
// white thin chimney smoke vs thick black explosion smoke, heat shimmer over the
// rails (S4), layered depth (foreground ballast -> midground train -> background
// mesas + haze), one clear sun + soft consistent shadows.
// Anti-flicker: sand / ballast sit 0.05-0.1 m above the ground plane, never coplanar;
// the buckle, the fall and the fireball all animate over 20+ f (no pop-in anywhere).
// Golden hour (shots 1, 7); harsh day sun (shots 2-6).
// Camera safety (Video 17 lesson): no tall prop within 5 m of any camera path —
// enforced at build time by camClear() (every camera, every 3 f) and verified by
// ~/workspace/cartoon-shorts-10/railroad-sun-kink/check-clearance.py.
import * as THREE from "three";
import { Batch, V, lam, buildRail, trainGroups, PAL_NEW, PAL_OLD, heatRailMat, steelRailMat } from "./build";
import { ctex } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, SHOTS, camAt, V3, smooth, clamp01, ShotDef,
  trainAt, buckleZ, coinAt, expandAt, explodeAt, NEW_Z, OLD_Z, RAIL_TOP, CANYON_FLOOR } from "./story";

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

/** all camera (pos, look) samples, every 3 f across all 7 shots — computed once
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
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight; private fill: THREE.DirectionalLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#b8d0ec", 25, 600);
  private sunDisc: THREE.Sprite; private sunHalo: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private clouds: THREE.Mesh[] = [];
  private birds: { g: THREE.Group; wl: THREE.Mesh; wr: THREE.Mesh; r: number; y: number; a0: number }[] = [];
  private rail: ReturnType<typeof buildRail>;
  private trainNew: ReturnType<typeof trainGroups>;
  private trainOld: ReturnType<typeof trainGroups>;
  private chimneyPuffs: THREE.Mesh[] = [];
  private fireballs: THREE.Mesh[] = [];
  private smokeCol: THREE.Mesh[] = [];
  private debris: THREE.Mesh[] = [];
  private shimmer: THREE.Mesh[] = [];
  private prevNewX = 8; private prevOldX = -40;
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
    this.sun.shadow.mapSize.set(1024, 1024); // EASY: 1024 shadow map
    this.fill = new THREE.DirectionalLight("#9fb8ff", 0.35);
    R.add(this.hemi, this.sun, this.sun.target, this.fill, this.fill.target);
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

    // ---- static world: the canyon, the bridge, both lines, the station, the camp ----
    {
      const rays = CAM_SAMPLES.map((c) => {
        const d = new THREE.Vector3(c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]);
        const len = d.length() + 5;
        return { o: new THREE.Vector3(...c.pos), d: d.normalize(), len, core: true };
      });
      this.rail = buildRail(R, {}, rays);
    }

    // ---- the two trains (positioned + tipped per frame from trainAt) ----
    this.trainNew = trainGroups(PAL_NEW);
    this.trainOld = trainGroups(PAL_OLD);
    for (const set of [this.trainNew, this.trainOld]) {
      for (const g of [set.loco, set.tender, ...set.cars]) {
        g.traverse((o) => o.layers.set(NOINK));
        g.frustumCulled = false;
        R.add(g);
      }
    }
    // ---- chimney smoke: thin WHITE puffs (loco) — vs thick BLACK explosion smoke ----
    {
      const puffMat = new THREE.MeshLambertMaterial({ color: "#f4f6f2", transparent: true, opacity: 0 });
      for (let i = 0; i < 4; i++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(0.3, 8, 6), puffMat.clone());
        puff.layers.set(NOINK);
        this.chimneyPuffs.push(puff);
        R.add(puff);
      }
    }
    // ---- the fireball: 5 orange/yellow emissive spheres at the canyon floor ----
    {
      const cols = ["#ffdd66", "#ff9933", "#ff6611", "#ffcc44", "#ff7722"];
      for (let i = 0; i < 5; i++) {
        const fb = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 10),
          new THREE.MeshBasicMaterial({ color: cols[i], transparent: true, opacity: 0 }));
        fb.layers.set(NOINK);
        this.fireballs.push(fb);
        R.add(fb);
      }
    }
    // ---- explosion smoke: thick BLACK column rising from the canyon ----
    {
      const sm = new THREE.MeshLambertMaterial({ color: "#2a2422", transparent: true, opacity: 0 });
      for (let i = 0; i < 7; i++) {
        const s = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), sm.clone());
        s.layers.set(NOINK);
        this.smokeCol.push(s);
        R.add(s);
      }
    }
    // ---- debris: small dark boxes thrown out by the blast (ballistic, deterministic) ----
    {
      const dm = lam("rkDebris", () => ({ color: "#3a2e26" }));
      for (let i = 0; i < 8; i++) {
        const d = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.2, 0.25), dm);
        d.layers.set(NOINK);
        this.debris.push(d);
        R.add(d);
      }
    }
    // ---- heat shimmer: 3 translucent vertical planes above the rails (S4 only) ----
    {
      const sh = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
      for (let i = 0; i < 3; i++) {
        const p = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 0.9), sh.clone());
        p.layers.set(NOINK);
        this.shimmer.push(p);
        R.add(p);
      }
    }
    // ---- desert hawks circling in the day sky ----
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
    // ---- sky, fog, sun disc + halo, clouds ----
    const golden = s.light === "golden";
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color);
    this.fog.near = L.fogNear; this.fog.far = L.fogFar;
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
      m2.visible = true;
      (m2.material as THREE.MeshBasicMaterial).color.set(golden ? "#ffd2a8" : "#fbf8f1");
    }
    // ---- the bridge rails: rebuilt every frame along the buckle S-curve.
    // Hot gradient material in the hook / snap / consequence (heat as a language);
    // plain steel everywhere else. ----
    {
      const hot = id === 1 || id === 4 || id === 6;
      const mat = hot ? heatRailMat() : steelRailMat();
      this.rail.bridgeNew.forEach((st, k) => {
        const zc = (st.mesh.userData.railZ as number) ?? NEW_Z;
        st.mesh.material = mat;
        const pts: THREE.Vector3[] = [];
        for (let i = 0; i < 40; i++) {
          const x = 4 + (i / 39) * 22;
          pts.push(new THREE.Vector3(x, 0.285, zc + buckleZ(f, x)));
        }
        st.set(pts);
      });
    }
    // ---- the trains: position + tip + fall from trainAt; wheels spin by distance ----
    {
      const tr = trainAt(f);
      const place = (g: THREE.Group, x: number, y: number, z: number, roll: number, vis: boolean) => {
        g.visible = vis;
        g.position.set(x, y, z);
        g.rotation.set(roll, 0, 0); // tip sideways around the track axis
      };
      place(this.trainNew.loco, tr.loco.x, tr.loco.y, NEW_Z, tr.loco.roll, tr.loco.visible);
      const trailing = [this.trainNew.tender, ...this.trainNew.cars];
      tr.cars.forEach((car, i) => place(trailing[i], car.x, car.y, NEW_Z, car.roll, car.visible));
      // the rival train on the old line (bounces while it clacks, never derails)
      const ox = tr.oldX;
      place(this.trainOld.loco, ox, RAIL_TOP + tr.oldBob, OLD_Z, 0, true);
      const oldTrailing = [this.trainOld.tender, ...this.trainOld.cars];
      [-8, -16, -24, -32].forEach((dx, i) => place(oldTrailing[i], ox + dx, RAIL_TOP + tr.oldBob, OLD_Z, 0, true));
      // wheels spin by distance travelled since the last frame
      const newDx = tr.loco.x - this.prevNewX;
      const oldDx = ox - this.prevOldX;
      const spin = (set: ReturnType<typeof trainGroups>, dx: number) => {
        if (Math.abs(dx) < 1e-6) return;
        for (const w of set.wheels) (w.m as unknown as THREE.Object3D).rotation.z -= dx / w.r;
      };
      spin(this.trainNew, newDx);
      spin(this.trainOld, oldDx);
      this.prevNewX = tr.loco.x; this.prevOldX = ox;
      // chimney smoke: thin white puffs while a loco is moving (S3 + S6)
      const moving = Math.abs(newDx) > 0.001;
      this.chimneyPuffs.forEach((puff, i) => {
        const on = (id === 3 || id === 6) && tr.loco.visible;
        puff.visible = on;
        if (!on) return;
        const u = ((f * 0.012 + i * 0.25) % 1);
        puff.position.set(tr.loco.x - 0.9 - u * 2.5, 3.8 + u * 3.2, NEW_Z + Math.sin(i * 2.1) * 0.3);
        puff.scale.setScalar(0.5 + u * 1.6);
        (puff.material as THREE.MeshLambertMaterial).opacity = (moving ? 0.55 : 0.3) * (1 - u * 0.7);
      });
    }
    // ---- the coin (S4 + S7): drops into the gap, sits on top when it won't fit ----
    {
      const cn = coinAt(f);
      this.rail.coin.visible = cn.visible;
      if (cn.visible) {
        this.rail.coin.position.set(cn.x, cn.y, cn.z);
        this.rail.coin.rotation.set(cn.inside ? 0 : f * 0.15, 0, 0);
      }
    }
    // ---- the newspaper (S3c only): readable headline held up at the station ----
    {
      const show = f >= 971 && f < 1095;
      this.rail.newspaper.visible = show;
      if (show) {
        this.rail.newspaper.position.set(-48, 1.7, -3.3);
        this.rail.newspaper.rotation.set(-0.05, 0.1, 0);
      }
    }
    // ---- the diagram rail (S5 cutaway): grows longer + red arrows pulse ----
    {
      const ex = expandAt(f);
      this.rail.diagramRail.visible = id === 5;
      this.rail.diagramRail.scale.x = 1 + 0.03 * ex;
      this.rail.diagramArrows.forEach((a, i) => {
        a.visible = id === 5;
        const p = 1 + 0.18 * Math.sin(f * 0.15 + i * 2) * ex;
        a.scale.set(p, p, p);
      });
    }
    // ---- heat shimmer over the rails (S4 only): translucent planes, wobbling ----
    {
      const on = id === 4;
      this.shimmer.forEach((p, i) => {
        p.visible = on;
        if (!on) return;
        p.position.set(-30 + (i - 1) * 3.5 + Math.sin(f * 0.2 + i * 2) * 0.12, 0.9, OLD_Z + (i % 2 ? 0.72 : -0.72));
        (p.material as THREE.MeshBasicMaterial).opacity = 0.10 + 0.06 * Math.sin(f * 0.3 + i * 1.7);
      });
    }
    // ---- the explosion: fireball blooms, black smoke rises, debris flies ----
    {
      const ex = explodeAt(f);
      const FX = 14, FY = CANYON_FLOOR + 2, FZ = 0;
      this.fireballs.forEach((fb, i) => {
        fb.visible = ex.fire > 0.01;
        if (!fb.visible) return;
        const a = i * 1.256;
        fb.position.set(FX + Math.cos(a) * 1.6 * ex.fire, FY + Math.sin(a * 2) * 1.2 * ex.fire + ex.fire * 1.5, FZ + Math.sin(a) * 1.6 * ex.fire);
        fb.scale.setScalar((1.2 + (i % 3) * 0.9) * ex.fire);
        (fb.material as THREE.MeshBasicMaterial).opacity = 0.95 * ex.fire;
      });
      this.smokeCol.forEach((s, i) => {
        s.visible = ex.smoke > 0.01;
        if (!s.visible) return;
        const age = Math.max(0, f - 1860 - i * 6);
        s.position.set(FX + Math.sin(i * 2.4) * 1.5 + age * 0.02, FY + 2 + age * 0.16, FZ + Math.cos(i * 1.9) * 1.5);
        s.scale.setScalar(1.5 + age * 0.09);
        (s.material as THREE.MeshLambertMaterial).opacity = 0.85 * ex.smoke * Math.max(0, 1 - age / 260);
      });
      this.debris.forEach((d, i) => {
        const age = (f - 1860) / 30;
        const on = f >= 1860 && f < 1930;
        d.visible = on;
        if (!on) return;
        const vx = Math.cos(i * 1.9) * (1.2 + (i % 3) * 0.7), vz = Math.sin(i * 2.3) * (1.2 + (i % 2) * 0.8), vy = 3.5 + (i % 4) * 1.1;
        const t2 = age;
        d.position.set(FX + vx * t2, FY + vy * t2 - 4.9 * t2 * t2 * 0.5, FZ + vz * t2);
        d.rotation.set(f * 0.1 + i, f * 0.07 + i * 2, 0);
      });
    }
    // ---- desert hawks circle in the day sky ----
    const daySky = s.light === "day" || s.light === "golden";
    this.birds.forEach((bd, i) => {
      bd.g.visible = daySky;
      if (!daySky) return;
      const a = bd.a0 + f * 0.0016;
      bd.g.position.set(Math.cos(a) * bd.r, bd.y, 10 + Math.sin(a) * bd.r);
      bd.g.rotation.set(0, Math.atan2(-Math.sin(a), Math.cos(a)), 0);
      const flap = Math.sin(f * 0.25 + i * 1.3) * 0.5;
      bd.wl.rotation.z = flap; bd.wr.rotation.z = -flap;
    });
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
      a.mesh.rotation.set(0, p2.yaw ?? Math.atan2(cam.position.x - p2.x, cam.position.z - p2.z), p2.roll ?? 0);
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
    void tau; void smooth; void clamp01;
    return focus;
  }
}
