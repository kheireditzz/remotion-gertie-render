// Jessica Watson — EASY-RENDER version (JessicaWatsonEasy, 720x1280, 30 fps, 2396 frames).
// The open sea around the world: bright blue water with white wave streaks,
// Sydney Harbour at both ends (Opera House + Harbour Bridge + city + crowded
// quays), Cape Horn cliffs mid-lane, the school cutaway, Ella's Pink Lady sailing
// the lane, the giant grey cargo ship (S2b only), the Atlantic storm with giant
// waves + four capsizes (S4 only), albatrosses. No DOF, no bloom, MSAA 0, shadow
// map 1024.
// Ella's Pink Lady sails +x along the lane (yachtAt in story.ts); her mast leans
// when the cargo ship snaps it (mastAngle); she rolls over four times in the storm
// (yachtRoll); white spray bursts at the giant wave (WAVES) and the first capsize
// (ROLLED). Anti-flicker: quays / schoolyard sit 0.05-0.1 m above the water plane,
// never coplanar; spray and the waves animate over 5-30 f (no pop-in anywhere).
// Morning blue sky (shots 1-3, 5-7); the snap (S4) turns storm grey; the
// callback (S8) turns golden hour.
// Camera safety (Video 17 lesson): every palm trunk stands >= 5 m from every camera
// path — enforced at build time by camClear() (every camera, every 3 f) and verified
// by ~/workspace/cartoon-shorts-10/jessica-watson/check-clearance.py.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Batch, V, lam, buildJessica, yachtGroup, cargoGroup } from "./build";
import { ctex, water, grassHD, rep } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, SHOTS, camAt, V3, smooth, clamp01, ShotDef,
  sprayAt, yachtAt, jessicaPose, yachtRoll, mastAngle, CARGO_POS, CARGO, ATLANTIC, LUCKILY, VOYAGE, UNLUCKILY, SO, CHEERED, REMEMBER } from "./story";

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

/** one cartoon palm: leaning trunk + 6 drooping fronds + 3 coconuts, merged
 *  into the given batches. Fronds are long thin boxes, angled down — never
 *  cones, never round blobs (a palm is not a pine). */
function addPalm(bTrunk: THREE.BufferGeometry[], bLeaf: THREE.BufferGeometry[], x: number, z: number, h: number, y0: number, seed: number) {
  const lean = 0.06 + (seed % 5) * 0.02;
  const trunk = new THREE.CylinderGeometry(0.10 * h / 6, 0.16 * h / 6, h, 8);
  trunk.applyMatrix4(new THREE.Matrix4().makeTranslation(0, h / 2, 0));
  trunk.applyMatrix4(new THREE.Matrix4().makeRotationZ(lean));
  trunk.applyMatrix4(new THREE.Matrix4().makeTranslation(x, y0, z));
  bTrunk.push(trunk);
  const topX = x - Math.sin(lean) * h, topY = y0 + Math.cos(lean) * h, topZ = z;
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2 + seed;
    const frond = new THREE.BoxGeometry(2.4, 0.05, 0.55);
    frond.translate(1.2, 0, 0); // pivot at the trunk top
    frond.applyMatrix4(new THREE.Matrix4().makeRotationZ(-0.55)); // droop down
    frond.applyMatrix4(new THREE.Matrix4().makeRotationY(-a));
    frond.applyMatrix4(new THREE.Matrix4().makeTranslation(topX, topY, topZ));
    bLeaf.push(frond);
  }
  for (let k = 0; k < 3; k++) {
    const nut = new THREE.SphereGeometry(0.14, 8, 6);
    nut.applyMatrix4(new THREE.Matrix4().makeTranslation(topX + Math.cos(k * 2.1) * 0.25, topY - 0.25, topZ + Math.sin(k * 2.1) * 0.25));
    bTrunk.push(nut);
  }
}

/** deterministic hash in [0, 1) */
const hh = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

/** all camera (pos, look) samples, every 3 f across all 8 shots — computed once
 *  and shared by camClear (a camera glides ~2 m/frame, so a 15 f sample once
 *  missed a glide passing 2.1 m from a tree). */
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
/** camera clearance (Video 17 lesson): a trunk at (x,z) must be >= 6 m from every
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

/** palm positions (x, z, height, base y): Sydney west quay, Sydney east quay,
 *  the schoolyard. Enforced by camClear at build time. */
export const PALM_POS: [number, number, number, number][] = [
  [-52, -14, 6, 1.32], [-54, 2, 7, 1.32], [-50, 12, 6, 1.32], [-56, -6, 7, 1.32],
  [56, -14, 6, 1.32], [60, 6, 7, 1.32], [64, -8, 6, 1.32], [58, 14, 6, 1.32], [66, 10, 7, 1.32],
  [24, 35, 6, 0.06],  // schoolyard palm — moved south with the yard (was z=27, behind the school)
];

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
  private sprayPuffs: THREE.Mesh[] = [];
  private rainDrops: THREE.Mesh[] = []; // S4 storm rain (STANDAR VISUAL p7)
  private ripples: THREE.Mesh[] = []; // calm-sea ripple rings around the hull (p7)
  private yacht: THREE.Group; private yachtMast: THREE.Group; private yachtGear: THREE.Group;
  private cargo: THREE.Group; private waves: THREE.Group;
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

    // ---- static world: the open sea ----
    const b = new Batch();
    // STANDAR VISUAL p1: one 512 water texture stretched over 320 m = flat blue.
    // 8x8 repeat -> 40 m tiles, so the streaks + swell + foam read at 1-2 m scale.
    M.sea = lam("jwSea", () => ({ map: rep(water(), 8, 8) }));
    b.add(quadUp(-160, 160, -160, 160, 40, 40), M.sea); // the open sea y=0
    b.build(R);

    // ---- the shores: Sydney Harbour both ends + school + Cape Horn ----
    // Sight rays for the culling: from every sampled camera toward its look
    // target (core rays only — a prop framing a shot is fine).
    {
      const rays = CAM_SAMPLES.map((c) => {
        const d = new THREE.Vector3(c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]);
        const len = d.length() + 5;
        return { o: new THREE.Vector3(...c.pos), d: d.normalize(), len, core: true };
      });
      this.waves = buildJessica(R, {}, rays).waves;
    }

    // ---- spray bursts at the giant wave + the first capsize (positioned every frame from sprayAt) ----
    {
      const sprayMat = new THREE.MeshLambertMaterial({ color: "#f4fbff", transparent: true, opacity: 0 });
      for (let i = 0; i < 3; i++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), sprayMat.clone());
        puff.layers.set(NOINK);
        this.sprayPuffs.push(puff);
        R.add(puff);
      }
    }
    // ---- S4 storm rain: thin slanted streaks falling around the yacht (STANDAR
    // VISUAL p7 — the storm must be an EFFECT, not just a grey sky) ----
    {
      const rainGeo = new THREE.BoxGeometry(0.03, 0.9, 0.03);
      for (let i = 0; i < 24; i++) {
        const drop = new THREE.Mesh(rainGeo, new THREE.MeshBasicMaterial({ color: "#dfeaf5", transparent: true, opacity: 0.4 }));
        drop.layers.set(NOINK);
        drop.rotation.z = 0.18; // wind slant
        drop.visible = false;
        this.rainDrops.push(drop);
        R.add(drop);
      }
    }
    // ---- calm-sea ripple rings around the hull (STANDAR VISUAL p7 — water that
    // ripples, not a flat mirror) ----
    {
      for (let k = 0; k < 2; k++) {
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(1, 0.05, 6, 32),
          new THREE.MeshBasicMaterial({ color: "#eaf6ff", transparent: true, opacity: 0 }));
        ring.rotation.x = -Math.PI / 2;
        ring.layers.set(NOINK);
        ring.visible = false;
        this.ripples.push(ring);
        R.add(ring);
      }
    }
    // ---- Ella's Pink Lady (she sails the lane; positioned + rolled every frame) ----
    this.yacht = yachtGroup();
    this.yacht.traverse((o) => o.layers.set(NOINK));
    this.yacht.frustumCulled = false;
    this.yachtMast = (this.yacht as unknown as { userData: { mast: THREE.Group } }).userData.mast;
    this.yachtGear = (this.yacht as unknown as { userData: { gear: THREE.Group } }).userData.gear;
    R.add(this.yacht);
    // ---- the giant grey cargo ship (S2b only: the collision that snapped her mast) ----
    this.cargo = cargoGroup();
    this.cargo.traverse((o) => o.layers.set(NOINK));
    this.cargo.frustumCulled = false;
    R.add(this.cargo);

    // ---- palms: Sydney quays + the schoolyard (camClear-enforced) ----
    {
      const trunks: THREE.BufferGeometry[] = [], leaves: THREE.BufferGeometry[] = [];
      let placed = 0, skipped = 0;
      PALM_POS.forEach(([x, z, h, y0], i) => {
        if (!camClear(x, z, h)) { skipped++; return; }
        addPalm(trunks, leaves, x, z, h, y0, i * 1.7 + 1);
        placed++;
      });
      void placed; void skipped;
      const trunkMat = twoTone(new THREE.MeshLambertMaterial({ color: "#8f5d3b" }), 0.15);
      const leafMat = twoTone(new THREE.MeshLambertMaterial({ color: "#3f8f3c" }), 0.15);
      const tm = new THREE.Mesh(mergeGeometries(trunks)!, trunkMat);
      const lm = new THREE.Mesh(mergeGeometries(leaves)!, leafMat);
      tm.castShadow = lm.castShadow = true; tm.receiveShadow = lm.receiveShadow = true;
      R.add(tm, lm);
    }

    // ---- albatrosses circling in the sky (they fly in the storm too, lower) ----
    // CARI REFERENSI DULU (albatross search 3 Des): wandering albatross = WHITE
    // body/head, LONG narrow wings, black upperwing surfaces speckled white.
    // The old birds were all dark grey with short stubby wings — wrong. Wings
    // now 1.4 m each side, white, with dark tips (children of the wing meshes,
    // so they flap WITH the wings).
    {
      const white = twoTone(new THREE.MeshLambertMaterial({ color: "#f4f4f0" }), 0.15);
      const dark = twoTone(new THREE.MeshLambertMaterial({ color: "#2a2a30" }), 0.15);
      for (let i = 0; i < 5; i++) {
        const g = new THREE.Group();
        const body = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), white);
        body.scale.set(1, 0.7, 2.2);
        g.add(body);
        const wingGeoL = new THREE.BoxGeometry(1.4, 0.04, 0.18); wingGeoL.translate(-0.7, 0, 0);
        const wingGeoR = new THREE.BoxGeometry(1.4, 0.04, 0.18); wingGeoR.translate(0.7, 0, 0);
        const wl = new THREE.Mesh(wingGeoL, white); wl.position.set(-0.05, 0.05, 0);
        const wr = new THREE.Mesh(wingGeoR, white); wr.position.set(0.05, 0.05, 0);
        const tipL = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.045, 0.18), dark);
        tipL.position.set(-1.25, 0, 0); wl.add(tipL);
        const tipR = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.045, 0.18), dark);
        tipR.position.set(1.25, 0, 0); wr.add(tipR);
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
    // Morning blue sky (shots 1-3, 5-7); the snap (4) is storm grey; the
    // callback (8) keeps the golden sky.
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
      (m2.material as THREE.MeshBasicMaterial).color.set(K.cloud.lit);
    }
    // ---- the giant waves show in the big-sea shots only (S1 hook, S3 action,
    // S4 storm): hidden in the calm shots (S2 harbour, S5 deadpan calm, S6
    // school cutaway, S7/S8 harbour return), so they can never leak into the
    // calm-sea shots. The cuts at 295 / 1030 / 1259 hide the switches (the
    // same hard cuts that hide the camera moves). QA 3 Des: the hook (S1) and
    // the action (S3, "waves ten metres high") PROMISED giant waves in the
    // story comments but the world hid them — S1 showed a calm sea under a
    // hook line about a wave flipping the yacht. The storm LIGHT (grey sky +
    // dim sun) is still what makes S4 read as a storm; S1/S3 keep the blue
    // day sky with big seas.
    if (this.waves) this.waves.visible = id === 1 || id === 3 || id === 4;
    // ---- the giant grey cargo ship is S2b-only (f 511-652): the collision
    // that snapped her mast. Hidden everywhere else.
    {
      const showCargo = id === 2 && f >= CARGO && f < VOYAGE;
      this.cargo.visible = showCargo;
      if (showCargo) {
        this.cargo.position.set(CARGO_POS[0], Math.sin(f * 0.03) * 0.08, CARGO_POS[2]);
        this.cargo.rotation.set(0, 0, Math.sin(f * 0.04) * 0.01);
      }
    }
    // ---- spray bursts at the giant wave + the first capsize (fade in/out, drift down — gravity) ----
    {
      const sp = sprayAt(f);
      this.sprayPuffs.forEach((puff, i) => {
        puff.visible = sp.alpha > 0.01;
        if (!puff.visible) return;
        const u = ((f * 0.01 + i * 0.33) % 1);
        puff.position.set(sp.pos[0] + Math.sin(i * 2.1) * 0.2, sp.pos[1] + u * 0.7, sp.pos[2] + Math.cos(i * 1.7) * 0.15);
        puff.scale.setScalar(0.7 + u * 1.1);
        (puff.material as THREE.MeshLambertMaterial).opacity = sp.alpha * 0.7 * (1 - u * 0.6);
      });
    }
    // ---- Ella's Pink Lady sails the lane (gentle bob + heel on the swell,
    // four full rolls in the storm); the mast leans where the cargo ship
    // snapped it (S2b); the scattered gear shows only in S5b ----
    {
      const d = yachtAt(f);
      this.yacht.position.set(d.x, d.y, d.z);
      this.yacht.rotation.set(yachtRoll(f), 0, Math.sin(f * 0.06) * 0.03);
      this.yachtMast.rotation.x = -mastAngle(f);
      // GERAKAN SEKUNDER (skill 3 Des): the mast + sails sway on their own,
      // LAGGING the hull roll by ~0.9 rad — never glued rigid to the yacht.
      // Bigger in the storm, gentle on the swell.
      this.yachtMast.rotation.z = (f >= ATLANTIC && f < LUCKILY ? 0.09 : 0.05) * Math.sin(f * 0.06 - 0.9);
      this.yachtGear.visible = id === 5 && f >= UNLUCKILY;
    }
    // ---- S4 rain falls around the yacht; calm shots get expanding ripple rings ----
    {
      const d = yachtAt(f);
      const stormy2 = id === 4;
      this.rainDrops.forEach((drop, i) => {
        drop.visible = stormy2;
        if (!stormy2) return;
        drop.position.set(d.x + ((i * 7.31) % 18) - 9, 6.5 - ((f * 0.45 + i * 0.83) % 6.5), ((i * 5.17) % 12) - 6);
      });
      this.ripples.forEach((ring, k) => {
        ring.visible = !stormy2;
        if (stormy2) return;
        const u = ((f * 0.5 + k * 20) % 40) / 40; // one ring every 20 f, expands + fades
        ring.position.set(d.x, 0.06, d.z);
        ring.scale.setScalar(2 + u * 4);
        (ring.material as THREE.MeshBasicMaterial).opacity = 0.45 * (1 - u);
      });
    }
    // ---- albatrosses circle in the sky (lower + slower in the storm) ----
    const stormy = s.light === "storm";
    this.birds.forEach((bd, i) => {
      bd.g.visible = true;
      const a = bd.a0 + f * (stormy ? 0.001 : 0.0016);
      bd.g.position.set(Math.cos(a) * bd.r, stormy ? bd.y - 8 : bd.y, 10 + Math.sin(a) * bd.r);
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
    void tau; void smooth; void clamp01; void jessicaPose; void SO; void CHEERED; void REMEMBER;
    return focus;
  }
}
