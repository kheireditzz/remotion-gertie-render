// Titanic — EASY-RENDER version (TitanicEasy, 720x1280, 30 fps, 2303 frames).
// Night Atlantic: dark blue sea + neon waterline + moon + stars + the real
// RMS Titanic (black hull, white sheer line, white superstructure, four
// buff-orange funnels, lit windows, masts, lifeboats), the iceberg, the
// 16-compartment cross-section cutaway on its pier, the ice-cube-tray demo,
// and the seabed at -16.2 m where the two wreck pieces rest. No DOF, no bloom,
// MSAA 0, shadow map 1024.
// The ship is driven per frame from story.ts: bow-down pitch as she floods,
// the split at BROKE (1844f), both halves sinking, the wreck pose in S8.
// Anti-flicker: nothing coplanar (neon strips float 0.1 m off the water, the
// pier sits 0.1 m proud, water boxes grow by scale, never pop in).
import * as THREE from "three";
import { Batch, V, lam, buildTitanic, TitanicRefs } from "./build";
import { ctex, water } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, SHOTS, camAt, V3, smooth, clamp01, ShotDef,
  floodAt, spillAt, shipPose, boatLowerAt, depthAt, depthShown, bergAt, shipYawAt,
  SHIP_LEN, SHIP_BEAM, CUT_X, SEABED_Y, BROKE, FIVE, FLOOR, WRECK } from "./story";

const discTex = () => ctex("moonDisc", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 58, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});
const haloTex = () => ctex("moonHalo", 256, 256, (g) => {
  const im = g.createImageData(256, 256);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
    const u = Math.hypot(x - 127.5, y - 127.5) / 128;
    const a = (0.55 * Math.exp(-((u / 0.25) ** 2)) + 0.35 * Math.exp(-((u / 0.6) ** 2))) * (1 - Math.min(1, Math.max(0, (u - 0.8) / 0.2)));
    const i = (y * 256 + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = Math.round(255 * Math.min(1, a));
  }
  g.putImageData(im, 0, 0);
});

/** horizontal quad facing up at height y covering x0..x1, z0..z1 */
function quadUp(x0: number, x1: number, z0: number, z1: number, u: number, v: number, y = 0) {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([x0, y, z1, x1, y, z1, x1, y, z0, x0, y, z1, x1, y, z0, x0, y, z0], 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, u, 0, u, v, 0, 0, u, v, 0, v], 2));
  return g;
}

type Mats = Record<string, THREE.Material>;

/** deterministic hash in [0, 1) */
const hh = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight; private fill: THREE.DirectionalLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#232f4d", 40, 700);
  private moonDisc: THREE.Sprite; private moonHalo: THREE.Sprite; private deepApplied = false; private reflPlane!: THREE.Mesh;
  private sunCache = new Map<number, THREE.Vector3>();
  private clouds: THREE.Mesh[] = [];
  private stars: THREE.Points;
  private foam: THREE.Mesh[] = [];
  private snow: THREE.Points;
  private ship: TitanicRefs;
  private spillSliver: THREE.Mesh;
  private dummy = new THREE.Object3D();
  private frustum = new THREE.Frustum();
  private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph = new THREE.Sphere();

  constructor() {
    const R = this.root, M: Mats = {};
    // ---- sky + light (night: the moon is the key light) ----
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
    // the moon: a pale disc + halo, high in the sky, visible in the wide shots
    this.moonDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: discTex(), color: new THREE.Color(2.2, 2.3, 2.6), fog: false, depthWrite: false }));
    this.moonHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: new THREE.Color(0.75, 0.8, 1.0), fog: false, depthWrite: false, depthTest: true,
      transparent: true, blending: THREE.AdditiveBlending, opacity: 0.6 }));
    this.moonDisc.renderOrder = -0.5; this.moonHalo.renderOrder = 5;
    for (const m of [this.moonDisc, this.moonHalo]) { m.frustumCulled = false; m.layers.set(NOINK); R.add(m); }
    this.hemi = new THREE.HemisphereLight("#1a2a4a", "#0a0f1e", 0.55);
    this.sun = new THREE.DirectionalLight("#8fa8ff", 0.5);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(1024, 1024); // EASY: 1024 shadow map
    this.fill = new THREE.DirectionalLight("#9fb8ff", 0.35);
    R.add(this.hemi, this.sun, this.sun.target, this.fill, this.fill.target);
    // ---- stars: 260 points on the dome, following the camera ----
    {
      const pos: number[] = [];
      for (let i = 0; i < 260; i++) {
        const a = hh(i, 1) * Math.PI * 2, e = 0.12 + hh(i, 2) * 1.35, r = 1000;
        pos.push(Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r, Math.sin(a) * Math.cos(e) * r);
      }
      const sg = new THREE.BufferGeometry();
      sg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      this.stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: "#dfe8ff", size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0.85, fog: false }));
      this.stars.frustumCulled = false; this.stars.layers.set(NOINK);
      R.add(this.stars);
    }
    // ---- the sea: dark night water + moon streak + drifting foam ----
    const b = new Batch();
    M.sea = lam("tiSea", () => ({ map: water(), color: "#4a7ab0" }));
    M.seabed = lam("tiSeabed", () => ({ color: "#3a3230" }));
    b.add(quadUp(-400, 400, -400, 400, 60, 60, 0.02), M.sea);
    b.add(quadUp(-90, 90, -45, 45, 12, 6, SEABED_Y), M.seabed); // the seabed (only seen from below in S8)
    b.build(R);
    // moonlight streak on the water: a long pale additive strip under the moon
    {
      const streak = new THREE.Mesh(new THREE.PlaneGeometry(2, 24),
        new THREE.MeshBasicMaterial({ color: "#8fa8d8", transparent: true, opacity: 0.08, blending: THREE.AdditiveBlending, depthWrite: false }));
      streak.rotation.x = -Math.PI / 2;
      streak.position.set(-10, 0.05, 16);
      streak.layers.set(NOINK);
      R.add(streak);
      for (let i = 0; i < 10; i++) {
        const fm = new THREE.Mesh(new THREE.PlaneGeometry(5 + hh(i, 3) * 6, 0.28),
          new THREE.MeshBasicMaterial({ color: "#cfe0f2", transparent: true, opacity: 0.28, depthWrite: false }));
        fm.rotation.x = -Math.PI / 2;
        fm.position.set(-70 + hh(i, 4) * 140, 0.06, -30 + hh(i, 5) * 60);
        fm.layers.set(NOINK);
        this.foam.push(fm);
        R.add(fm);
      }
    }
    // ---- reflection of the ship on the water: a flat plane just above the sea
    // (y=0.06) with a canvas texture — the ship's silhouette flipped vertically,
    // funnels + lit windows, fading out toward the camera. A true 3D mirror
    // below the surface is invisible under the opaque sea, so this is the fake.
    {
      const cv = document.createElement("canvas"); cv.width = 512; cv.height = 256;
      const g = cv.getContext("2d")!;
      // sky-dark water background (transparent), silhouette in dark blue
      const sil = (x0: number, y0: number, w: number, h: number) => { g.fillStyle = "rgba(74,116,158,0.9)"; g.fillRect(x0, y0, w, h); };
      g.clearRect(0, 0, 512, 256);
      // hull reflection (flipped: top of canvas = waterline)
      sil(20, 0, 472, 26);
      // superstructure + funnels reflection
      sil(60, 26, 390, 30); sil(90, 56, 330, 22);
      // glowing windows in the reflection
      g.fillStyle = "rgba(255,217,138,0.95)";
      for (let x = 30; x < 490; x += 14) { g.fillRect(x, 8, 8, 5); g.fillRect(x, 32, 8, 5); }
      // fade toward the camera (bottom of canvas = far from the hull)
      const grad = g.createLinearGradient(0, 0, 0, 256);
      grad.addColorStop(0, "rgba(0,0,0,0)"); grad.addColorStop(0.55, "rgba(0,0,0,0)"); grad.addColorStop(1, "rgba(0,0,0,1)");
      g.globalCompositeOperation = "destination-out";
      g.fillStyle = grad; g.fillRect(0, 0, 512, 256);
      g.globalCompositeOperation = "source-over";
      const rt = new THREE.CanvasTexture(cv); rt.colorSpace = THREE.SRGBColorSpace;
      const refl = new THREE.Mesh(new THREE.PlaneGeometry(SHIP_LEN + 2, 8),
        new THREE.MeshBasicMaterial({ map: rt, transparent: true, opacity: 0.4, depthWrite: false }));
      refl.rotation.x = -Math.PI / 2;
      refl.position.set(0, 0.06, SHIP_BEAM / 2 + 0.6 + 4.0);
      refl.layers.set(NOINK);
      this.reflPlane = refl;
      R.add(refl);
    }
    // marine snow for the wreck shot (S8): tiny white dots drifting down
    {
      const pos: number[] = [];
      for (let i = 0; i < 70; i++) pos.push(-25 + hh(i, 6) * 50, -8 - hh(i, 7) * 8, -10 + hh(i, 8) * 30);
      const sg = new THREE.BufferGeometry();
      sg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      this.snow = new THREE.Points(sg, new THREE.PointsMaterial({ color: "#e8eefc", size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0.7, fog: false }));
      this.snow.frustumCulled = false; this.snow.layers.set(NOINK);
      R.add(this.snow);
    }

    // ---- the ship, the berg, the cutaway, the tray, the boats ----
    this.ship = buildTitanic(R);
    // spill-over sliver between compartments 4 and 5 of the cutaway
    this.spillSliver = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 3.4, 0.9),
      new THREE.MeshBasicMaterial({ color: "#2fa8ff", transparent: true, opacity: 0 }),
    );
    this.spillSliver.position.set(CUT_X - SHIP_LEN / 2 + 5 * (SHIP_LEN / 16), 1.0, 0);
    R.add(this.spillSliver);
  }

  /** camera-relative moonlight, frozen per shot */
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
    // ---- light rig (night preset for every shot: moonlight) ----
    const K = LOOK[s.light], sunDir = this.shotSun(id, s, L);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    // the wreck (shot 8) lies 3,800 m down: the real deep is pitch black, but the
    // viewer must still READ the two pieces — a faint submersible-like lift.
    // No sky, moon or stars down there: the background is black water.
    const deep = id === 8;
    if (deep) { this.sun.intensity = 1.3; this.hemi.intensity = 1.0; }
    this.sky.visible = !deep; this.moonDisc.visible = !deep; this.moonHalo.visible = !deep; this.stars.visible = !deep;
    // a wreck has no power: windows and the neon waterline go dark. Apply once per change.
    if (deep !== this.deepApplied) {
      this.deepApplied = deep;
      for (const g of [this.ship.bow, this.ship.stern]) g.traverse((o: THREE.Object3D) => { if ((o as THREE.Mesh).userData.wreckHide) o.visible = !deep; });
      for (const o of this.ship.surfaceProps) o.visible = !deep;
      this.reflPlane.visible = !deep;
    }
    scene.background = deep ? new THREE.Color("#010208") : null; // normally the sky dome is the background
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
    // ---- sky, fog, moon, stars, clouds ----
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color);
    this.fog.near = L.fogNear; this.fog.far = L.fogFar;
    scene.fog = this.fog; scene.background = null;
    // moon high in the sky, up-left of the ship from the side cameras
    const moonDir = new THREE.Vector3(-0.12, 0.27, -0.96).normalize();
    this.moonDisc.position.copy(cam.position).addScaledVector(moonDir, 900);
    this.moonDisc.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(1.8)));
    this.moonHalo.position.copy(this.moonDisc.position); this.moonHalo.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(9)));
    this.stars.position.copy(cam.position);
    for (let i = 0; i < this.clouds.length; i++) {
      const m2 = this.clouds[i];
      m2.lookAt(cam.position.x, m2.position.y, cam.position.z);
      m2.visible = true;
    }
    // ---- foam drifts slowly toward the stern (-x), like the ship's wake ----
    this.foam.forEach((fm, i) => {
      const x = -70 + (((hh(i, 4) * 140 + f * 0.06) % 140) + 140) % 140;
      fm.position.x = x;
      (fm.material as THREE.MeshBasicMaterial).opacity = 0.22 + 0.08 * Math.sin(f * 0.05 + i * 2.1);
    });
    // marine snow only in the wreck shot
    this.snow.visible = id === 8;
    if (this.snow.visible) {
      const pos = (this.snow.geometry.getAttribute("position") as THREE.BufferAttribute);
      for (let i = 0; i < pos.count; i++) {
        const y = pos.getY(i) - 0.008;
        pos.setY(i, y < -16 ? -8 : y);
      }
      pos.needsUpdate = true;
    }
    // ---- the ship: pitch, break, sink (story.ts shipPose) ----
    {
      const p = shipPose(f);
      const yaw = shipYawAt(f);
      const bow = this.ship.bow, stern = this.ship.stern;
      bow.position.set(p.bowX, p.bowY, 0); bow.rotation.set(0, yaw, p.bowPitch);
      stern.position.set(p.sternX, p.sternY, 0); stern.rotation.set(0, yaw, p.sternPitch);
      // the crack glows while the ship is mid-break (hook + the break moment)
      const glow = (f < 292 ? 0.55 + 0.25 * Math.sin(f * 0.15) : 0)
        + 0.8 * smooth((f - (BROKE - 24)) / 24) * (1 - smooth((f - (BROKE + 60)) / 40));
      (this.ship.crackGlow.material as THREE.MeshBasicMaterial).opacity = Math.min(0.9, glow);
      this.ship.crackGlow.position.set((p.bowX + p.sternX) / 2, 1.0, 0); // above the waterline: below it the sea hides it
    }
    // ---- the iceberg drifts toward the ship during S3 ----
    {
      const bg = bergAt(f);
      this.ship.berg.position.set(bg.x, 0, bg.z);
    }
    // ---- cutaway flood: water rises compartment by compartment ----
    {
      const fills = floodAt(f);
      this.ship.cutWaters.forEach((w, i) => { w.scale.y = Math.max(0.01, fills[i] * 5.8); });
      (this.spillSliver.material as THREE.MeshBasicMaterial).opacity = spillAt(f) * 0.9;
      this.spillSliver.scale.y = 0.2 + spillAt(f) * 0.8;
    }
    // ---- the ice-cube tray: water fills cube 1, then spills to 2, 3... (S6a) ----
    {
      this.ship.trayWaters.forEach((w, i) => {
        const u = smooth((f - (1425 + i * 16)) / 22);
        w.scale.y = Math.max(0.01, u * 1.1);
      });
    }
    // ---- lifeboats: on the davits they follow the half they sit on (tilt +
    // pitch + sink with the deck); once lowered they FLOAT on the surface
    // while the ship sinks away beneath them.
    {
      const u = boatLowerAt(f);
      for (const boat of this.ship.boats) {
        const home = boat.userData.home as { x: number; y: number; z: number };
        if (u >= 1) {
          boat.position.set(home.x, 0.15 + Math.sin(f * 0.08 + home.x) * 0.06, home.z + Math.sign(home.z) * 1.8);
          boat.rotation.z = 0;
        } else {
          const half = home.x >= 0 ? this.ship.bow : this.ship.stern;
          half.updateMatrixWorld(true);
          const v = this.v.set(home.x, home.y, home.z).applyMatrix4(half.matrixWorld);
          v.y -= u * 5.4; v.z += Math.sign(home.z) * u * 1.8;
          boat.position.copy(v);
          boat.rotation.z = half.rotation.z * (1 - u);
        }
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
    void tau; void smooth; void clamp01; void depthAt; void depthShown; void FIVE; void FLOOR; void WRECK;
    return focus;
  }
}
