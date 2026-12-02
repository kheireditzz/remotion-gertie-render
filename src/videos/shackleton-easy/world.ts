// Shackleton — EASY-RENDER version (ShackletonEasy, 720x1280, 30 fps, 2471 frames).
// Polar Weddell Sea: pale silver sky + dark blue sea + pack ice + the real
// Endurance (wooden three-masted barquentine, black hull, white sheer line,
// three masts with yards + furled sails, lifeboats on davits), big icebergs,
// the ice camp, the garden-shed cutaway, the James Caird at sea, the South
// Georgia mountains + whaling station, and the rescue steamer. No DOF, no bloom,
// MSAA 0, shadow map 1024.
// The ship is driven per frame from story.ts: list + sink as the ice crushes
// her, gone under the ice by 1150f. The Caird sails west in S6b-S7a.
// Anti-flicker: nothing coplanar (floes sit 0.05-0.1 m proud, water boxes grow
// by scale, never pop in; off-screen groups are hidden only where no camera
// ever looks at them outside their shot).
import * as THREE from "three";
import { Batch, V, lam, buildEndurance, EnduranceRefs } from "./build";
import { ctex, water } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, SHOTS, camAt, V3, smooth, clamp01, ShotDef,
  shipPose, iceCloseAt, cairdAt, climbAt, walkOffAt,
  SHIP_LEN, SHIP_BEAM, CAMP_X, SHED_X, CRACKED, SANK, WAVES } from "./story";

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
  private fog = new THREE.Fog("#dfe6f2", 25, 380);
  private sunDisc: THREE.Sprite; private sunHalo: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private clouds: THREE.Mesh[] = [];
  private stars: THREE.Points;
  private foam: THREE.Mesh[] = [];
  private snow: THREE.Points;
  private ship: EnduranceRefs;
  private dummy = new THREE.Object3D();
  private frustum = new THREE.Frustum();
  private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph = new THREE.Sphere();

  constructor() {
    const R = this.root, M: Mats = {};
    // ---- sky + light (polar day: pale low sun) ----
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
    // the pale polar sun: a soft disc + halo, low in the sky
    this.sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: discTex(), color: new THREE.Color(2.2, 2.2, 2.0), fog: false, depthWrite: false }));
    this.sunHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: new THREE.Color(1.0, 1.0, 0.9), fog: false, depthWrite: false, depthTest: true,
      transparent: true, blending: THREE.AdditiveBlending, opacity: 0.5 }));
    this.sunDisc.renderOrder = -0.5; this.sunHalo.renderOrder = 5;
    for (const m of [this.sunDisc, this.sunHalo]) { m.frustumCulled = false; m.layers.set(NOINK); R.add(m); }
    this.hemi = new THREE.HemisphereLight("#a8b8d8", "#5a6070", 1.3);
    this.sun = new THREE.DirectionalLight("#c8d4ff", 1.2);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(1024, 1024); // EASY: 1024 shadow map
    this.fill = new THREE.DirectionalLight("#9fb8ff", 0.35);
    R.add(this.hemi, this.sun, this.sun.target, this.fill, this.fill.target);
    // ---- stars: faint, only visible in the pale polar sky at the edges ----
    {
      const pos: number[] = [];
      for (let i = 0; i < 120; i++) {
        const a = hh(i, 1) * Math.PI * 2, e = 0.12 + hh(i, 2) * 1.35, r = 1000;
        pos.push(Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r, Math.sin(a) * Math.cos(e) * r);
      }
      const sg = new THREE.BufferGeometry();
      sg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      this.stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: "#dfe8ff", size: 2.0, sizeAttenuation: false, transparent: true, opacity: 0.4, fog: false }));
      this.stars.frustumCulled = false; this.stars.layers.set(NOINK);
      R.add(this.stars);
    }
    // ---- the sea: cold Weddell blue + drifting brash ice ----
    const b = new Batch();
    M.sea = lam("shSea", () => ({ map: water(), color: "#2a6a9e" }));
    b.add(quadUp(-400, 400, -400, 400, 60, 60, 0.02), M.sea);
    b.build(R);
    // sun glitter streak on the water
    {
      const streak = new THREE.Mesh(new THREE.PlaneGeometry(2, 24),
        new THREE.MeshBasicMaterial({ color: "#dfe8f8", transparent: true, opacity: 0.1, blending: THREE.AdditiveBlending, depthWrite: false }));
      streak.rotation.x = -Math.PI / 2;
      streak.position.set(-10, 0.05, 16);
      streak.layers.set(NOINK);
      R.add(streak);
      for (let i = 0; i < 10; i++) {
        const fm = new THREE.Mesh(new THREE.PlaneGeometry(5 + hh(i, 3) * 6, 0.28),
          new THREE.MeshBasicMaterial({ color: "#e8f2fc", transparent: true, opacity: 0.35, depthWrite: false }));
        fm.rotation.x = -Math.PI / 2;
        fm.position.set(-70 + hh(i, 4) * 140, 0.06, -30 + hh(i, 5) * 60);
        fm.layers.set(NOINK);
        this.foam.push(fm);
        R.add(fm);
      }
    }
    // light snowfall over the ice (shots 1-7): tiny white dots drifting down
    {
      const pos: number[] = [];
      for (let i = 0; i < 120; i++) pos.push(-60 + hh(i, 6) * 180, 0 + hh(i, 7) * 22, -30 + hh(i, 8) * 90);
      const sg = new THREE.BufferGeometry();
      sg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      this.snow = new THREE.Points(sg, new THREE.PointsMaterial({ color: "#ffffff", size: 1.8, sizeAttenuation: false, transparent: true, opacity: 0.8, fog: false }));
      this.snow.frustumCulled = false; this.snow.layers.set(NOINK);
      R.add(this.snow);
    }

    // ---- the Endurance, the ice, the camp, the Caird, the mountains, the rescue ----
    this.ship = buildEndurance(R);
  }

  /** camera-relative sunlight, frozen per shot */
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
    // ---- sky, fog, sun, stars, clouds ----
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color);
    this.fog.near = L.fogNear; this.fog.far = L.fogFar;
    scene.fog = this.fog; scene.background = null;
    // pale polar sun low in the sky, up-left of the ship from the side cameras
    const sunDirV = new THREE.Vector3(-0.3, 0.22, -0.93).normalize();
    this.sunDisc.position.copy(cam.position).addScaledVector(sunDirV, 900);
    this.sunDisc.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(2.2)));
    this.sunHalo.position.copy(this.sunDisc.position); this.sunHalo.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(10)));
    this.stars.position.copy(cam.position);
    for (let i = 0; i < this.clouds.length; i++) {
      const m2 = this.clouds[i];
      m2.lookAt(cam.position.x, m2.position.y, cam.position.z);
      m2.visible = true;
    }
    // ---- brash ice drifts slowly toward the stern (-x) ----
    this.foam.forEach((fm, i) => {
      const x = -70 + (((hh(i, 4) * 140 + f * 0.06) % 140) + 140) % 140;
      fm.position.x = x;
      (fm.material as THREE.MeshBasicMaterial).opacity = 0.28 + 0.08 * Math.sin(f * 0.05 + i * 2.1);
    });
    // snowfall over the ice (shots 1-7), drifting down around the camera
    this.snow.visible = id !== 8;
    if (this.snow.visible) {
      const pos = (this.snow.geometry.getAttribute("position") as THREE.BufferAttribute);
      for (let i = 0; i < pos.count; i++) {
        const y = pos.getY(i) - 0.012;
        pos.setY(i, y < 0 ? 22 : y);
      }
      pos.needsUpdate = true;
      this.snow.position.set(cam.position.x - 30, 0, cam.position.z - 15);
    }
    // ---- the Endurance: list, pitch, sink (story.ts shipPose) ----
    {
      const p = shipPose(f);
      this.ship.ship.position.set(0, p.y, 0);
      this.ship.ship.rotation.set(p.list, p.yaw, p.pitch);
      // the crack glows while the ice crushes her (hook + the crack moment)
      const glow = (f < 138 ? 0.55 + 0.25 * Math.sin(f * 0.15) : 0)
        + 0.8 * smooth((f - (CRACKED - 24)) / 24) * (1 - smooth((f - (SANK + 40)) / 40));
      (this.ship.crackGlow.material as THREE.MeshBasicMaterial).opacity = Math.min(0.9, glow);
      this.ship.crackGlow.position.set(2, 0.5 + p.y, 0);
    }
    // ---- pack ice closes in during S3 ----
    {
      const u = iceCloseAt(f);
      for (const floe of this.ship.floes) {
        const home = floe.userData.home as { x: number; z: number };
        const k = 1 - 0.28 * u;
        floe.position.set(home.x * k, 0, home.z * k);
      }
      const ridgeK = f < 138 ? 1.3 : 0.7 + 0.6 * u;
      this.ship.ridges.scale.set(ridgeK, ridgeK, ridgeK);
    }
    // ---- the James Caird at sea (S6b-S7a) + big swells ----
    {
      const cd = cairdAt(f);
      this.ship.caird.position.set(cd.x, cd.y, 0);
      this.ship.caird.rotation.set(cd.list, 0, cd.pitch);
      const cairdOn = f >= 1452 && f < 2111;
      this.ship.caird.visible = cairdOn;
      this.ship.waves.forEach((w, i) => {
        const home = w.userData.home as { x: number; y: number; z: number };
        w.position.y = home.y + Math.sin(f * 0.1 + i * 1.3) * 0.55;
        w.visible = cairdOn;
      });
    }
    // ---- shed cutaway visible only in its shot; rescue steamer only in S8 ----
    this.ship.shedCaird.visible = f >= 1400 && f < 1817;
    this.ship.rescue.visible = f >= 2111;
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
    void tau; void smooth; void clamp01; void climbAt; void walkOffAt; void CAMP_X; void SHED_X; void WAVES; void SHIP_LEN; void SHIP_BEAM;
    return focus;
  }
}
