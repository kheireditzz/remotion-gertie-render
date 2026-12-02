// Aron Ralston — EASY-RENDER version (AronRalstonEasy, 720x1280, 30 fps, 2501 frames).
// Bluejohn Canyon, Utah: a narrow slot canyon with layered sandstone walls, the
// 800-pound chockstone wedged at the pinch point, and the desert beyond the mouth
// (sand, round rocks, desert shrubs, flat-topped mesas). No DOF, no bloom,
// MSAA 0, shadow map 1024.
// The boulder drops in S1a (f 0-44) + impact kick + dust; the white flash lands
// at the snap (f 1377) and at the dissolve to freedom (f 1486); the rescue
// helicopter flies in with a spinning rotor in S8. The explanation diorama is a
// slot-canyon cross-section: two slabs, a mini boulder wedged in the gap, a red
// arrow — a fallen rock has nowhere to go.
// Anti-flicker: shrubs / rocks / paths sit 0.05-0.1 m above the ground plane, never
// coplanar; the boulder / dust / helicopter / carving animate over 6-96 f (no
// pop-in anywhere). Day shots get a blue desert sky + white clouds; the dawn
// (shot 5) and the callback (shot 8) get golden hour.
// Camera safety (Video 17 lesson): every free-standing shrub/rock stands >= 5 m
// from every camera path — enforced at build time by camClear() (every camera,
// every 3 f) and verified by ~/workspace/cartoon-shorts-10/aron-ralston/check-clearance.py.
// The canyon walls and the boulder are the set, not obstructions.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Batch, V, lam } from "./build";
import { ctex } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, SHOTS, camAt, V3, smooth, clamp01, ShotDef,
  boulderAt, dustU, heliAt,
  BOULDER, RAPPEL, DIORAMA, RESCUE, CLIMB,
  AN800, DAY1, CARVED, THEN, LUCKILY, RAPPEL_W, TODAY } from "./story";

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
/** box geometry placed by matrix (for merged single-material groups) */
function boxAt(w: number, h: number, d: number, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0) {
  const g = new THREE.BoxGeometry(w, h, d);
  const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1));
  g.applyMatrix4(m);
  return g;
}
/** cylinder (beam) between two points */
function beamBetween(a: THREE.Vector3, b: THREE.Vector3, r: number) {
  const d = new THREE.Vector3().subVectors(b, a), len = d.length();
  const g = new THREE.CylinderGeometry(r, r, len, 8);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5), q, new THREE.Vector3(1, 1, 1)));
  return g;
}

type Mats = Record<string, THREE.Material>;

/** one cartoon pine: tapered trunk + 4 ROUND sphere canopy lobes, merged into the given batches.
 *  Round canopies (never cones) — Kualitas Referensi, Video Es Puter. */
function addTree(bTrunk: THREE.BufferGeometry[], bLeaf: THREE.BufferGeometry[], x: number, z: number, h: number, seed: number) {
  const s = Math.sin(seed * 12.9898) * 43758.5453, r1 = s - Math.floor(s);
  const trunk = new THREE.CylinderGeometry(0.09 * h, 0.16 * h, 0.55 * h, 8);
  trunk.applyMatrix4(new THREE.Matrix4().makeTranslation(x, 0.275 * h, z));
  bTrunk.push(trunk);
  const lobes: [number, number, number, number][] = [
    [0, 0.68 * h, 0, 0.30 * h],
    [-0.16 * h, 0.58 * h, 0.08 * h, 0.22 * h],
    [0.15 * h, 0.60 * h, -0.07 * h, 0.21 * h],
    [0.02 * h, 0.86 * h, 0.01 * h, 0.20 * h],
  ];
  for (const [lx, ly, lz, lr] of lobes) {
    const lobe = new THREE.SphereGeometry(lr, 14, 10);
    lobe.applyMatrix4(new THREE.Matrix4().makeTranslation(x + lx, ly, z + lz));
    bLeaf.push(lobe);
  }
  void r1;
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
 *  look target). The ray test is 3D, not 2D: a 2D test flags every tree under
 *  a sky-looking camera (S6a tracks the bolt — its ray is 20-50 m above the
 *  trees). Mirrors check-clearance.py. */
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
  private boulder: THREE.Mesh;
  private dust: THREE.Mesh[] = [];
  private heli: THREE.Group; private heliRotor: THREE.Group; private heliMats: THREE.Material[] = [];
  private rope: THREE.Group;
  private bottle: THREE.Group; private burrito: THREE.Mesh; private camcorder: THREE.Group;
  private carving: THREE.Mesh;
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
    // Their colour is set per shot in update(): white in the day shots, warm
    // golden in the dawn/callback shots (5 and 8).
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

    // ---- static world: desert sand, canyon floor, desert trail, diorama patch ----
    const b = new Batch();
    M.sand = lam("arSand", () => ({ color: "#d8a878" }));
    M.canyonFloor = lam("arCanyonFloor", () => ({ color: "#c98a5a" }));
    M.trail = lam("arTrail", () => ({ color: "#b98a5a" }));
    b.add(quadUp(-140, 140, -140, 140, 40, 60), M.sand); // desert sand y=0
    b.add(quadUp(-3.5, 3.5, -70, 30, 2, 20, 0.05), M.canyonFloor); // canyon floor, raised 0.05
    b.add(quadUp(-2, 2, 30, 75, 1, 8, 0.05), M.trail); // desert hiking trail, raised 0.05
    b.build(R);
    // diorama patch: bare dirt circle at (-16,0,48), raised 0.04
    {
      const disc = new THREE.Mesh(new THREE.CircleGeometry(4.2, 24), M.trail);
      disc.rotation.x = -Math.PI / 2; disc.position.set(DIORAMA[0], 0.04, DIORAMA[2]); disc.receiveShadow = true;
      R.add(disc);
    }

    // ---- the canyon walls: layered sandstone, stacked boxes with slight
    // offsets so the strata read as real rock bands, never flat slabs. West
    // wall inner face ~x=-4.2, east wall inner face ~x=+4.2, z -70..30. ----
    {
      const cols = ["#c96a3a", "#b85a30", "#d98a4a", "#a84a28", "#e08a4a", "#c05a30"];
      const wallParts: [THREE.BufferGeometry[], string][] = cols.map((c) => [[], c]);
      let seed = 11;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      // More, shorter wall segments (fix 3 Des 2026): at 6.6 m deep, one box filled
      // the whole tracking frame as a single flat brown panel (still f200). At
      // 3.3 m the strata colours cycle twice as fast, so the walls read as
      // layered rock, not cardboard.
      for (const side of [-1, 1] as const) {
        for (let zi = 0; zi < 34; zi++) {
          const z0 = -70 + zi * 3;
          for (let li = 0; li < 3; li++) {
            const h = 4 + rnd() * 2.5, y = li * 4.6 + h / 2;
            const x = side * (5.1 + rnd() * 0.5);
            const g = boxAt(2.2 + rnd() * 0.8, h, 3.3, x, y, z0 + 1.5, 0, 0, (rnd() - 0.5) * 0.03);
            wallParts[(zi + li * 2 + (side > 0 ? 1 : 0)) % cols.length][0].push(g);
          }
        }
      }
      wallParts.forEach(([list, col]) => {
        if (!list.length) return;
        const m = new THREE.Mesh(mergeGeometries(list)!, twoTone(new THREE.MeshLambertMaterial({ color: col }), 0.15));
        m.castShadow = m.receiveShadow = true;
        R.add(m);
      });
      // rounded cap boulders along both rims so the wall tops are not a flat line
      const capParts: THREE.BufferGeometry[] = [];
      for (let i = 0; i < 24; i++) {
        const side = i % 2 === 0 ? -1 : 1, z = -68 + i * 4.2 + rnd() * 2;
        const s = new THREE.SphereGeometry(0.9 + rnd() * 0.9, 10, 8);
        s.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(side * (5.0 + rnd() * 0.6), 13.5 + rnd() * 1.5, z), new THREE.Quaternion(), new THREE.Vector3(1, 0.6, 1)));
        capParts.push(s);
      }
      const caps = new THREE.Mesh(mergeGeometries(capParts)!, twoTone(new THREE.MeshLambertMaterial({ color: "#b85a30" }), 0.15));
      caps.castShadow = caps.receiveShadow = true;
      R.add(caps);
      // pinch slabs at z=-6: two rocks jutting from the walls narrow the slot
      // to ~3.7 m so the chockstone is visibly WEDGED (west slab face -2.7,
      // east slab face +2.7, boulder spans -1.95..-0.05, wedged on the west side)
      for (const [sx, col] of [[-3.3, "#b85a30"], [3.3, "#a84a28"]] as const) {
        const slab = new THREE.Mesh(new THREE.BoxGeometry(1.2, 6, 2.4),
          twoTone(new THREE.MeshLambertMaterial({ color: col }), 0.15));
        slab.position.set(sx, 3, -6);
        slab.castShadow = slab.receiveShadow = true;
        R.add(slab);
        const slabTop = new THREE.Mesh(new THREE.SphereGeometry(0.7, 10, 8),
          twoTone(new THREE.MeshLambertMaterial({ color: "#d98a4a" }), 0.15));
        slabTop.scale.set(0.9, 0.5, 1.4); slabTop.position.set(sx, 6.1, -6);
        R.add(slabTop);
      }
    }

    // ---- the 800-pound chockstone: a big ROUND boulder, squashed slightly,
    // wedged against the east wall at the pinch point. Its y is set every
    // frame from boulderAt(f) (it drops in S1a, then never moves). ----
    {
      const mat = twoTone(new THREE.MeshLambertMaterial({ color: "#c05a30" }), 0.15);
      this.boulder = new THREE.Mesh(new THREE.SphereGeometry(0.95, 20, 14), mat);
      this.boulder.scale.set(1, 0.92, 1);
      this.boulder.position.set(BOULDER[0], 8.5, BOULDER[2]);
      this.boulder.castShadow = this.boulder.receiveShadow = true;
      R.add(this.boulder);
      // surface patches on the boulder so it reads as a round ROCK with
      // facets of light, not a flat red disc (the shade side was featureless)
      const patchCols = ["#d98a4a", "#8a3a20", "#e0a05a"];
      const patchSpots: [number, number, number, number][] = [
        [0.45, 0.45, 0.55, 0.34], [-0.5, 0.35, 0.45, 0.3], [0.1, 0.72, -0.4, 0.28],
      ];
      patchSpots.forEach(([px, py, pz, pr], i) => {
        const patch = new THREE.Mesh(new THREE.SphereGeometry(pr, 10, 8),
          twoTone(new THREE.MeshLambertMaterial({ color: patchCols[i % 3] }), 0.15));
        patch.position.set(BOULDER[0] + px, 0.95 + py, BOULDER[2] + pz);
        patch.scale.set(1, 0.6, 1);
        R.add(patch);
        // the patches must follow the boulder while it drops — parent them to it
        this.boulder.add(patch);
        patch.position.set(px, py, pz);
      });
      // (Fix 3 Des 2026: the old darker contact patch at x 2.25 floated in mid-air
      // once the boulder moved to x 0.95 — removed; the surface patches above do
      // the "rock, not flat disc" job.)
    }

    // ---- impact dust: SMALL tan puffs hugging the boulder base, animated in
    // update() — small on purpose (fix 3 Des 2026): at r 0.7 they read as one big
    // white puddle-ball in the hook still (f60 v2). ----
    {
      const dustMat = new THREE.MeshLambertMaterial({ color: "#d8b890", transparent: true, opacity: 0 });
      for (let i = 0; i < 5; i++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 8), dustMat.clone());
        puff.position.set(-0.8, 0.6, -6);
        puff.layers.set(NOINK);
        this.dust.push(puff);
        R.add(puff);
      }
    }

    // ---- water bottle + burrito on a flat rock by the pinch point (S3 only) ----
    {
      this.bottle = new THREE.Group();
      const bottleMat = twoTone(new THREE.MeshLambertMaterial({ color: "#3a7ac8" }), 0.15);
      const capMat = twoTone(new THREE.MeshLambertMaterial({ color: "#e8e8e8" }), 0.15);
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.34, 10), bottleMat);
      body.position.y = 0.17; body.castShadow = true;
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.06, 8), capMat);
      cap.position.y = 0.37;
      this.bottle.add(body, cap);
      this.bottle.position.set(0.8, 0.06, -5.0);
      R.add(this.bottle);
      this.burrito = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.22, 6, 10),
        twoTone(new THREE.MeshLambertMaterial({ color: "#d8b078" }), 0.15));
      this.burrito.rotation.z = Math.PI / 2; this.burrito.rotation.y = 0.4;
      this.burrito.position.set(0.35, 0.12, -4.9); this.burrito.castShadow = true;
      R.add(this.burrito);
      // the flat rock they sit on
      const rock = new THREE.Mesh(new THREE.SphereGeometry(0.55, 10, 8),
        twoTone(new THREE.MeshLambertMaterial({ color: "#b98a5a" }), 0.15));
      rock.scale.set(1.4, 0.25, 1); rock.position.set(0.55, 0.06, -4.95);
      rock.castShadow = rock.receiveShadow = true;
      R.add(rock);
    }

    // ---- the carving on the west wall: scratched name + dates, a canvas
    // texture on a plane facing into the slot. Scales in over 20 f from f=1038. ----
    {
      const tex = ctex("arCarve", 256, 128, (g) => {
        g.clearRect(0, 0, 256, 128);
        g.strokeStyle = "#3a2418"; g.fillStyle = "#3a2418"; g.lineWidth = 5; g.lineCap = "round";
        g.font = "bold 44px sans-serif"; g.textAlign = "center";
        g.fillText("ARON", 128, 52);
        g.font = "bold 28px sans-serif";
        g.fillText("1975 - 2003", 128, 96);
        g.beginPath(); g.moveTo(20, 112); g.lineTo(236, 112); g.stroke();
      });
      const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false });
      this.carving = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.65), mat);
      this.carving.rotation.y = Math.PI / 2; // faces +x, into the slot
      this.carving.position.set(-4.1, 1.6, -7.5);
      this.carving.scale.setScalar(0.001);
      this.carving.layers.set(NOINK);
      R.add(this.carving);
    }

    // ---- the camcorder in Aron's hand while he films his goodbye (S4b only) ----
    {
      this.camcorder = new THREE.Group();
      const bodyMat = twoTone(new THREE.MeshLambertMaterial({ color: "#2a2a30" }), 0.15);
      const lensMat = twoTone(new THREE.MeshLambertMaterial({ color: "#4a6a8a" }), 0.15);
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.3), bodyMat);
      body.castShadow = true;
      const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.1, 10), lensMat);
      lens.rotation.x = Math.PI / 2; lens.position.set(0, 0.01, 0.18);
      const screen = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.1, 0.12),
        twoTone(new THREE.MeshLambertMaterial({ color: "#8ab8d8" }), 0.15));
      screen.position.set(-0.12, 0.03, 0);
      this.camcorder.add(body, lens, screen);
      this.camcorder.position.set(-2.0, 1.15, -7.2);
      this.camcorder.rotation.y = -0.5;
      this.camcorder.visible = false;
      R.add(this.camcorder);
    }

    // ---- the rappel rope at the mouth cliff: from the rim (y 13) to the floor ----
    {
      this.rope = new THREE.Group();
      const ropeMat = twoTone(new THREE.MeshLambertMaterial({ color: "#e8d8a8" }), 0.15);
      const line = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 12, 6), ropeMat);
      line.position.set(RAPPEL[0], 6.5, RAPPEL[2]);
      line.layers.set(NOINK);
      this.rope.add(line);
      // anchor boulder at the rim
      const anchor = new THREE.Mesh(new THREE.SphereGeometry(0.7, 10, 8),
        twoTone(new THREE.MeshLambertMaterial({ color: "#a84a28" }), 0.15));
      anchor.scale.set(1, 0.6, 1); anchor.position.set(RAPPEL[0], 12.6, RAPPEL[2] - 0.4);
      anchor.castShadow = true;
      this.rope.add(anchor);
      this.rope.visible = false;
      R.add(this.rope);
    }

    // ---- the rescue helicopter: round body, tail boom, skids, spinning rotor ----
    // Real-life check: a helicopter has a rounded body with windows, a tail boom
    // with a tail rotor, landing skids touching nothing (it flies), and a main
    // rotor that spins — never a floating box.
    {
      this.heli = new THREE.Group();
      const bodyMat = new THREE.MeshLambertMaterial({ color: "#d83a2a", transparent: true });
      const darkMat = new THREE.MeshLambertMaterial({ color: "#2a2a30", transparent: true });
      const winMat = new THREE.MeshLambertMaterial({ color: "#b8d0ec", transparent: true });
      const rotorMat = new THREE.MeshBasicMaterial({ color: "#2a2a30", transparent: true });
      this.heliMats.push(bodyMat, darkMat, winMat, rotorMat);
      const body = new THREE.Mesh(new THREE.SphereGeometry(1.1, 16, 12), bodyMat);
      body.scale.set(1.4, 1, 1); body.castShadow = true;
      this.heli.add(body);
      const win = new THREE.Mesh(new THREE.SphereGeometry(0.9, 12, 8), winMat);
      win.scale.set(0.9, 0.55, 0.9); win.position.set(0.7, 0.25, 0);
      this.heli.add(win);
      const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.3, 3.2, 8), bodyMat);
      boom.rotation.z = Math.PI / 2; boom.position.set(-2.4, 0.25, 0);
      this.heli.add(boom);
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.9, 0.5), bodyMat);
      fin.position.set(-3.9, 0.6, 0);
      this.heli.add(fin);
      const tailRotor = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.1, 0.08), darkMat);
      tailRotor.position.set(-3.9, 0.6, 0.3);
      this.heli.add(tailRotor);
      // skids
      for (const sz of [0.7, -0.7] as const) {
        const skid = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.6, 6), darkMat);
        skid.rotation.x = Math.PI / 2; skid.position.set(0.1, -1.25, sz);
        this.heli.add(skid);
      }
      // main rotor (spins in update)
      this.heliRotor = new THREE.Group();
      for (const ry of [0, Math.PI / 2] as const) {
        const blade = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.05, 0.28), rotorMat);
        blade.rotation.y = ry;
        this.heliRotor.add(blade);
      }
      this.heliRotor.position.y = 1.25;
      this.heli.add(this.heliRotor);
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.4, 6), darkMat);
      mast.position.y = 1.05;
      this.heli.add(mast);
      this.heli.visible = false;
      this.heli.frustumCulled = false;
      R.add(this.heli);
    }

    // ---- the explanation diorama at (-16,0,48): a slot-canyon cross-section —
    // two sandstone slabs with a narrow gap, a mini boulder wedged in the gap,
    // and a red arrow pointing down at it: "nowhere to go". ----
    {
      const g = new THREE.Group();
      const slabMat = twoTone(new THREE.MeshLambertMaterial({ color: "#c96a3a" }), 0.15);
      const slabMat2 = twoTone(new THREE.MeshLambertMaterial({ color: "#a84a28" }), 0.15);
      for (const [sx, mat] of [[-1.4, slabMat], [1.4, slabMat2]] as const) {
        const slab = new THREE.Mesh(new THREE.BoxGeometry(1.6, 3.2, 3.6), mat);
        slab.position.set(sx, 1.6, 0); slab.castShadow = slab.receiveShadow = true;
        g.add(slab);
        // strata stripes on the slab faces
        for (let li = 0; li < 3; li++) {
          const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.18, 3.62),
            twoTone(new THREE.MeshLambertMaterial({ color: li % 2 ? "#d98a4a" : "#8a3a20" }), 0.15));
          stripe.position.set(sx, 0.8 + li * 1.0, 0);
          g.add(stripe);
        }
      }
      // the mini boulder wedged in the gap, touching both slabs
      const mini = new THREE.Mesh(new THREE.SphereGeometry(0.55, 14, 10),
        twoTone(new THREE.MeshLambertMaterial({ color: "#8a3a20" }), 0.15));
      mini.position.set(0, 1.35, 0); mini.castShadow = true;
      g.add(mini);
      // red arrow pointing down at the wedged boulder
      const arrowMat = twoTone(new THREE.MeshLambertMaterial({ color: "#d83a2a" }), 0.15);
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.9, 8), arrowMat);
      shaft.position.set(0, 4.1, 0);
      g.add(shaft);
      const head = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.6, 10), arrowMat);
      head.rotation.x = Math.PI; head.position.set(0, 3.35, 0);
      g.add(head);
      // a tiny figure standing beside the gap for scale
      const figBody = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 0.55, 8),
        twoTone(new THREE.MeshLambertMaterial({ color: "#c8542e" }), 0.15));
      figBody.position.set(2.8, 0.85, 1.2);
      g.add(figBody);
      const figHead = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8),
        twoTone(new THREE.MeshLambertMaterial({ color: "#ffe2c2" }), 0.15));
      figHead.position.set(2.8, 1.25, 1.2);
      g.add(figHead);
      g.position.set(DIORAMA[0], 0, DIORAMA[2]);
      R.add(g);
    }

    // ---- mesas: flat-topped sandstone hills ringing the horizon ----
    {
      const mesaParts: [THREE.BufferGeometry[], string][] = [[[], "#c96a3a"], [[], "#a84a28"], [[], "#d98a4a"]];
      let seed = 23;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2 + 0.4 + rnd() * 0.3;
        const d = 115 + rnd() * 25, x = Math.cos(a) * d, z = Math.sin(a) * d;
        const w = 22 + rnd() * 18, h = 12 + rnd() * 10;
        const m = new THREE.CylinderGeometry(w * 0.42, w * 0.55, h, 12);
        m.applyMatrix4(new THREE.Matrix4().makeTranslation(x, h / 2 - 1, z));
        mesaParts[i % 3][0].push(m);
        const cap = new THREE.SphereGeometry(w * 0.42, 12, 6);
        cap.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, h - 1, z), new THREE.Quaternion(), new THREE.Vector3(1, 0.25, 1)));
        mesaParts[i % 3][0].push(cap);
      }
      mesaParts.forEach(([list, col]) => {
        if (!list.length) return;
        const m = new THREE.Mesh(mergeGeometries(list)!, twoTone(new THREE.MeshLambertMaterial({ color: col }), 0.15));
        R.add(m);
      });
    }

    // ---- rocks: MANY round sandstone boulders in the desert (never in the
    // slot interior — the slot floor stays clear for the cameras and Aron).
    // Keep-out circles around every set piece + the trail, then camClear. ----
    {
      const parts: THREE.BufferGeometry[] = [];
      let seed = 41;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const keepOut = (x: number, z: number) =>
        (z > -70 && z < 32 && Math.abs(x) < 8) || // the slot + its walls
        (z > 28 && z < 78 && Math.abs(x) < 6) || // the desert trail
        Math.hypot(x - DIORAMA[0], z - DIORAMA[2]) < 8 ||
        Math.hypot(x - RESCUE[0], z - RESCUE[2]) < 6 ||
        Math.hypot(x - CLIMB[0], z - CLIMB[2]) < 6 ||
        Math.hypot(x - RAPPEL[0], z - RAPPEL[2]) < 6;
      let placed = 0;
      for (let i = 0; i < 120 && placed < 42; i++) {
        const x = -110 + rnd() * 220, z = -90 + rnd() * 200;
        if (keepOut(x, z)) continue;
        if (!camClear(x, z, 1)) continue;
        const s = new THREE.SphereGeometry(0.4 + rnd() * 0.9, 10, 8);
        s.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.06, z), new THREE.Quaternion(), new THREE.Vector3(1, 0.55, 1)));
        parts.push(s);
        placed++;
      }
      const rockMat = twoTone(new THREE.MeshLambertMaterial({ color: "#b98a5a" }), 0.15);
      const rocks = new THREE.Mesh(mergeGeometries(parts)!, rockMat);
      rocks.castShadow = rocks.receiveShadow = true;
      R.add(rocks);
    }

    // ---- desert shrubs: REAL SHRUBS — tufts of thin dry blades standing from
    // the ground, never cones/pyramids. Dry green + tan, dense but neat. ----
    {
      const pos: number[] = [], col: number[] = [];
      let seed = 7;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const inNoShrub = (x: number, z: number) =>
        (z > -70 && z < 32 && Math.abs(x) < 5) || // the slot floor
        (z > 28 && z < 78 && Math.abs(x) < 4) || // the desert trail
        (Math.hypot(x - DIORAMA[0], z - DIORAMA[2]) < 6) ||
        (Math.hypot(x - RESCUE[0], z - RESCUE[2]) < 5) ||
        (Math.hypot(x - CLIMB[0], z - CLIMB[2]) < 5);
      const greens = ["#7a8a4a", "#8a9a4a", "#a8a05a", "#6a7a3a", "#b8a05a", "#9a8a4a"].map((c) => new THREE.Color(c));
      const blade = (x: number, z: number) => {
        const h = 0.3 + rnd() * 0.45, w = 0.03 + rnd() * 0.03;
        const a = rnd() * Math.PI * 2, lean = 0.1 + rnd() * 0.25;
        const lx = Math.cos(a) * lean, lz = Math.sin(a) * lean;
        const px = -Math.sin(a), pz = Math.cos(a);
        const c = greens[Math.floor(rnd() * greens.length)];
        const base = new THREE.Color(c).multiplyScalar(0.72), tip = new THREE.Color(c).multiplyScalar(1.18);
        const v = (vx: number, vy: number, vz: number, cc: THREE.Color) => { pos.push(vx, vy, vz); col.push(cc.r, cc.g, cc.b); };
        v(x - px * w / 2, 0.06, z - pz * w / 2, base);
        v(x + px * w / 2, 0.06, z + pz * w / 2, base);
        v(x + lx, 0.06 + h, z + lz, tip);
      };
      for (let i = 0; i < 260; i++) {
        const x = -100 + rnd() * 200, z = -80 + rnd() * 190;
        if (inNoShrub(x, z)) continue;
        if (!camClear(x, z, 0.8)) continue;
        const n = 5 + Math.floor(rnd() * 5);
        for (let k = 0; k < n; k++) blade(x + (rnd() - 0.5) * 0.5, z + (rnd() - 0.5) * 0.5);
      }
      const gg = new THREE.BufferGeometry();
      gg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      gg.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
      gg.computeVertexNormals();
      const shrubMat = twoTone(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), 0.15);
      const shrubs = new THREE.Mesh(gg, shrubMat);
      shrubs.receiveShadow = true;
      R.add(shrubs);
      // round sage bushes (flattened spheres) scattered through the desert
      const bushParts: THREE.BufferGeometry[] = [];
      for (let i = 0; i < 60; i++) {
        const x = -100 + rnd() * 200, z = -80 + rnd() * 190;
        if (inNoShrub(x, z)) continue;
        if (!camClear(x, z, 1)) continue;
        const s = new THREE.SphereGeometry(0.5 + rnd() * 0.5, 10, 8);
        s.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.06, z), new THREE.Quaternion(), new THREE.Vector3(1, 0.55, 1)));
        bushParts.push(s);
      }
      const bushMat = twoTone(new THREE.MeshLambertMaterial({ color: "#7a8a5a" }), 0.15);
      const bushes = new THREE.Mesh(mergeGeometries(bushParts)!, bushMat);
      bushes.castShadow = bushes.receiveShadow = true;
      R.add(bushes);
    }

    // ---- small birds circling in the day sky (they fly in golden hour too) ----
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
    // Day shots (1-4, 6-7): blue desert sky, white clouds. Golden shots
    // (5 dawn, 8 callback): the sun disc shows and the clouds turn warm.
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
      (m2.material as THREE.MeshBasicMaterial).color.set(golden ? "#ffd2a8" : "#ffffff");
    }
    // ---- the boulder drops (S1a) and wedges at the pinch point ----
    {
      const b = boulderAt(f);
      this.boulder.position.y = b.y;
      this.boulder.visible = b.alpha > 0.01;
    }
    // ---- impact dust: rises at the boulder base, fades over f 44-140 ----
    {
      const du = dustU(f);
      this.dust.forEach((puff, i) => {
        const u = ((f * 0.012 + i * 0.2) % 1);
        puff.visible = du > 0.01;
        if (!puff.visible) return;
        puff.position.set(-0.8 + Math.sin(i * 2.1) * (0.4 + u * 1.2), 0.3 + u * 1.0, -6 + Math.cos(i * 1.7) * (0.4 + u * 1.0));
        puff.scale.setScalar(0.4 + u * 0.6); puff.scale.y *= 0.7;
        (puff.material as THREE.MeshLambertMaterial).opacity = 0.35 * (1 - u * 0.6) * du;
      });
    }
    // ---- props by beat: bottle + burrito in S3, camcorder in S4b, rope in S6a ----
    this.bottle.visible = f >= AN800 && f < DAY1;
    this.burrito.visible = f >= AN800 && f < DAY1;
    this.camcorder.visible = f >= CARVED && f < THEN;
    this.rope.visible = f >= LUCKILY && f < RAPPEL_W;
    // ---- the carving appears as Aron scratches it (1038-1058f, no pop) ----
    this.carving.scale.setScalar(Math.max(0.001, smooth((f - CARVED) / 20)));
    // ---- the rescue helicopter: flies in from the sky, rotor spinning.
    // Hidden from TODAY (f 2234, the S8b callback): the rescue is over by then,
    // and its tail fin peeked into the end-card frame as a stray red arrow
    // (fix 3 Des 2026, still f2450 v2). ----
    {
      const h = heliAt(f);
      this.heli.visible = h.alpha > 0.01 && f < TODAY;
      if (this.heli.visible) {
        this.heli.position.set(h.pos[0], h.pos[1], h.pos[2]);
        // the helicopter noses toward Aron while it flies in
        this.heli.rotation.y = Math.atan2(RESCUE[0] - h.pos[0], RESCUE[2] - h.pos[2]) - Math.PI / 2;
        this.heliRotor.rotation.y = f * 0.9;
        for (const m of this.heliMats) (m as THREE.MeshLambertMaterial).opacity = h.alpha;
      }
    }
    // ---- small birds circle in the day sky ----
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
