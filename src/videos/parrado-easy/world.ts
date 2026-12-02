// Nando Parrado — EASY-RENDER version (ParradoEasy, 720x1280, 30 fps, 2498 frames).
// The Andes, 1972: a vast snow valley (y=0) with the Fairchild FH-227D wreck at
// (0,0,-18), giant snow peaks ringing the horizon, a blue glacier tongue, and a
// green valley with a river to the east (x 55..120). The FH-227D flies in (S2a),
// clips the ridge and slides down the glacier (S2b); a search plane flies over
// (S3b); an avalanche buries the wreck (S4); Parrado + Canessa climb the ridge
// and walk down to the green valley (S6-S7); Catalán throws bread across the
// river and rides off (S7b); the orange helicopter flies in and lifts off into
// golden hour (S7c-S8). No DOF, no bloom, MSAA 0, shadow map 1024.
// Parrado + Canessa walk/climb along parradoAt/canessaAt in story.ts; the
// sleeping-bag roll rides at Parrado's hip during S5b-S6.
// Anti-flicker: drifts / rocks / river banks sit 0.04-0.1 m above the ground
// plane, never coplanar; snow bursts and the avalanche animate over 5-60 f
// (no pop-in anywhere). Cold blue sky (shots 1-7); the callback (S8) turns
// golden hour.
// Camera safety (Video 17 lesson): every peak stands >= 5 m from every camera
// path — enforced at build time by camClear() and verified by
// ~/workspace/cartoon-shorts-10/parrado/check-clearance.py.
import * as THREE from "three";
import { Batch, V, lam, buildAndes, snowTex, AndesParts } from "./build";
import { ctex, water } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import {
  FPS, SHOTS, camAt, V3, smooth, clamp01, ShotDef,
  parradoAt, planeFly, fuselageAt, wingAt, searchPlaneAt, avalancheAt,
  burstAt, heliAt, breadAt, horseAt, WRECK, WRECK_YAW, RIVER_X0, RIVER_X1,
  BREAD, HELICOPTERS,
} from "./story";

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

/** all camera (pos, look) samples, every 3 f across all 8 shots — computed once
 *  and shared by the sight-ray culling in buildAndes. */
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
  private snowPuffs: THREE.Mesh[] = [];
  private parts: AndesParts;
  private dummy = new THREE.Object3D();
  private frustum = new THREE.Frustum();
  private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph = new THREE.Sphere();

  constructor() {
    const R = this.root, M: Mats = {};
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

    // ---- static world: the snowfield, the green valley's river ----
    const b = new Batch();
    M.snow = lam("prSnow", () => ({ map: snowTex() }));
    M.river = lam("prRiver", () => ({ map: water() }));
    M.sand = lam("prSand", () => ({ color: "#c8a878" }));
    b.add(quadUp(-140, 140, -140, 120, 40, 60), M.snow); // the Andes snowfield y=0
    b.add(quadUp(RIVER_X0, RIVER_X1, 18, 72, 2, 8, 0.07), M.river); // the green valley river, raised 0.07
    b.add(quadUp(RIVER_X0 - 2, RIVER_X0, 18, 72, 1, 8, 0.04), M.sand); // west river bank, raised 0.04
    b.add(quadUp(RIVER_X1, RIVER_X1 + 2, 18, 72, 1, 8, 0.04), M.sand); // east river bank, raised 0.04
    b.build(R);

    // ---- the Andes: peaks + glacier + wreck site + green valley + models ----
    // Sight rays for the peak/drift culling: from every sampled camera toward its
    // look target (core rays only — a peak framing a shot is fine).
    {
      const rays = CAM_SAMPLES.map((c) => {
        const d = new THREE.Vector3(c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]);
        const len = d.length() + 5;
        return { o: new THREE.Vector3(...c.pos), d: d.normalize(), len, core: true };
      });
      this.parts = buildAndes(R, {}, rays);
    }

    // ---- snow bursts at the ridge impact + the avalanche (positioned per frame) ----
    {
      const puffMat = new THREE.MeshLambertMaterial({ color: "#ffffff", transparent: true, opacity: 0 });
      for (let i = 0; i < 4; i++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(0.8, 10, 8), puffMat.clone());
        puff.layers.set(NOINK);
        this.snowPuffs.push(puff);
        R.add(puff);
      }
    }

    // ---- Andean condors circling high in the day sky (they fly in golden hour too) ----
    {
      const birdMat = twoTone(new THREE.MeshLambertMaterial({ color: "#2a2a30" }), 0.15);
      for (let i = 0; i < 5; i++) {
        const g = new THREE.Group();
        const body = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), birdMat);
        body.scale.set(1, 0.7, 2.4);
        g.add(body);
        const wingGeoL = new THREE.BoxGeometry(1.1, 0.04, 0.4); wingGeoL.translate(-0.55, 0, 0);
        const wingGeoR = new THREE.BoxGeometry(1.1, 0.04, 0.4); wingGeoR.translate(0.55, 0, 0);
        const wl = new THREE.Mesh(wingGeoL, birdMat); wl.position.set(-0.05, 0.05, 0);
        const wr = new THREE.Mesh(wingGeoR, birdMat); wr.position.set(0.05, 0.05, 0);
        g.add(wl, wr);
        this.birds.push({ g, wl, wr, r: 24 + i * 5, y: 30 + i * 2, a0: i * 1.26 });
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
    // Cold blue sky (shots 1-7); the callback (8) keeps the golden sky.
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
    // ---- the FH-227D in flight (S2a): whole plane, propellers spinning ----
    {
      const pl = planeFly(f), P = this.parts.plane;
      P.group.visible = pl.visible;
      if (pl.visible) {
        P.group.position.set(pl.x, pl.y, pl.z);
        P.group.rotation.set(pl.pitch, pl.yaw, pl.roll, "YXZ");
        P.propL.rotation.z = f * 0.9; P.propR.rotation.z = -f * 0.9;
      }
    }
    // ---- the broken fuselage: slides down the glacier, then rests as the wreck ----
    {
      const fu = fuselageAt(f), F = this.parts.fuselage;
      F.group.visible = fu.visible;
      if (fu.visible) {
        F.group.position.set(fu.x, fu.y, fu.z);
        F.group.rotation.set(fu.pitch, fu.yaw, fu.roll, "YXZ");
      }
    }
    // ---- the torn-off wings: tumble and fall to the snow beside the slide path ----
    for (const side of [-1, 1] as const) {
      const w = wingAt(f, side), W = side < 0 ? this.parts.wingL : this.parts.wingR;
      W.visible = w.visible;
      if (w.visible) {
        W.position.set(w.x, w.y, w.z);
        W.rotation.set(w.pitch, w.yaw, w.roll, "YXZ");
      }
    }
    // ---- the search plane flyover (S3b) ----
    {
      const sp = searchPlaneAt(f), S = this.parts.searchPlane;
      S.group.visible = sp.visible;
      if (sp.visible) {
        S.group.position.set(sp.x, sp.y, sp.z);
        S.group.rotation.set(0, Math.PI / 2, 0, "YXZ");
        S.propL.rotation.z = f * 0.9; S.propR.rotation.z = -f * 0.9;
      }
    }
    // ---- the avalanche mound over the wreck (S4) ----
    {
      const cov = avalancheAt(f), A = this.parts.avalanche;
      A.visible = cov > 0.01;
      if (A.visible) {
        A.position.set(WRECK[0], 0, WRECK[2]);
        A.rotation.y = WRECK_YAW;
        A.scale.setScalar(0.3 + 0.7 * cov);
      }
    }
    // ---- the rescue helicopter: flies in, sits, lifts off (S7c-S8) ----
    {
      const h = heliAt(f), H = this.parts.heli;
      H.group.visible = h.visible;
      if (h.visible) {
        H.group.position.set(h.x, h.y, h.z);
        H.group.rotation.set(0, h.yaw, 0, "YXZ");
        H.rotor.rotation.y = h.rotor;
        H.tailRotor.rotation.x = f * 1.7;
      }
    }
    // ---- Catalán's horse: stands by the river, then rides off east ----
    {
      const ho = horseAt(f), H = this.parts.horse;
      H.visible = true;
      H.position.set(ho.x, ho.y, ho.z);
      H.rotation.y = 0.15;
    }
    // ---- the sleeping-bag roll rides at Parrado's hip (S5b-S6) ----
    {
      const SB = this.parts.sleepBag;
      SB.visible = f >= 1255 && f < 1883;
      if (SB.visible) {
        const p = parradoAt(f);
        SB.position.set(p.x - 0.35, p.y + 0.85, p.z + 0.3);
        SB.rotation.set(0, 0.5, 0.2);
      }
    }
    // ---- the bread arcs across the river (S7b) ----
    {
      const br = breadAt(f), B = this.parts.bread;
      B.visible = br.visible;
      if (br.visible) B.position.set(br.x, br.y, br.z);
    }
    // ---- snow bursts at the ridge impact + the avalanche (fade in/out, drift down) ----
    {
      const bu = burstAt(f);
      this.snowPuffs.forEach((puff, i) => {
        puff.visible = bu.alpha > 0.01;
        if (!puff.visible) return;
        const u = ((f * 0.01 + i * 0.25) % 1);
        puff.position.set(bu.pos[0] + Math.sin(i * 2.1) * 1.2, bu.pos[1] + 1.5 - u * 2.5, bu.pos[2] + Math.cos(i * 1.7) * 1.0);
        puff.scale.setScalar(0.8 + u * 1.6);
        (puff.material as THREE.MeshLambertMaterial).opacity = bu.alpha * 0.6 * (1 - u * 0.6);
      });
    }
    // ---- condors circle high in the day sky ----
    const daySky = s.light === "day" || s.light === "golden";
    this.birds.forEach((bd, i) => {
      bd.g.visible = daySky;
      if (!daySky) return;
      const a = bd.a0 + f * 0.0012;
      bd.g.position.set(Math.cos(a) * bd.r, bd.y, 10 + Math.sin(a) * bd.r);
      bd.g.rotation.set(0, Math.atan2(-Math.sin(a), Math.cos(a)), 0);
      const flap = Math.sin(f * 0.18 + i * 1.3) * 0.35;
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
