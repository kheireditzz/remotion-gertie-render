// Wesley Autrey — EASY-RENDER version (WesleyAutreyEasy, 720x1280, 30 fps, 2237 frames).
// The 137th Street subway station, Manhattan: the platform (x -45..45, z 0..7, top
// y=0), the track bed (z -4.6..0, y=-1.2), two rails with the drainage TROUGH
// between them (z -2.4..-1.6, bottom y=-1.5), the third rail, the tunnel (far wall
// z=-4.6, ceiling y=5, a dark tube to x=-80 where the train comes from), the
// stairwell (x 18..24, z 7..12, steps up to a glowing daylight opening), the
// cutaway at x=34 (rails + trough + two lying figures + an open train shell), and
// the medal ceremony seats at x=-14. No DOF, no bloom, MSAA 0, shadow map 1024.
// The 3-car subway train rolls along the track (trainXAt in story.ts), its
// headlights glowing, and brakes to a stop with its second car over the men.
// Anti-flicker: every floor/patch sits 0.02-0.1 m above the surface below it,
// never coplanar; the train / lying figures / medal / pen fade or cut in only
// on camera cuts (no pop-in mid-shot). The tunnel is dark but readable: warm
// platform lamps + point lights carry the night shots; the callback (S8) opens
// to golden daylight from the stairs.
// Camera safety (Video 17 lesson): pillars, benches and signs stand clear of
// every camera path — enforced at build time by propClear() and verified by
// ~/workspace/cartoon-shorts-10/wesley-autrey/check-clearance.py.
import * as THREE from "three";
import { Batch, V, lam } from "./build";
import { ctex } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, SHOTS, camAt, V3, smooth, clamp01, ShotDef,
  trainXAt, lieVisibleAt, LIE_SPOT, CUTAWAY } from "./story";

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

/** deterministic hash in [0, 1) */
const hh = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

/** all camera (pos, look) samples, every 3 f across all 8 shots — computed once
 *  and shared by propClear. */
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
/** camera clearance (Video 17 lesson): a prop at (x,z) with height h must be
 *  >= minPos m from every camera position and >= minRay m (3D) from every
 *  look-ray (extended 5 m past the look target). Pillars/benches are narrow
 *  (0.6 m), so 2 m / 1.2 m is enough — the 6 m / 3 m tree rule would ban the
 *  whole platform. Mirrors check-clearance.py. */
const propClear = (x: number, z: number, h: number, minPos = 2, minRay = 1.2) => {
  for (const c of CAM_SAMPLES) {
    if (Math.hypot(c.pos[0] - x, c.pos[2] - z) < minPos) return false;
    const d = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
    const L = Math.hypot(d[0], d[1], d[2]) || 1;
    const end: V3 = [c.look[0] + (d[0] / L) * 5, c.look[1] + (d[1] / L) * 5, c.look[2] + (d[2] / L) * 5];
    if (segSegDist3(c.pos, end, [x, 0, z], [x, h, z]) < minRay) return false;
  }
  return true;
};

/** the "137th Street" hanging sign texture: dark blue, white text, red "1" */
const signTex = () => ctex("sign137", 512, 128, (g) => {
  g.fillStyle = "#1a2a5e"; g.fillRect(0, 0, 512, 128);
  g.fillStyle = "#c8352c"; g.beginPath(); g.arc(64, 64, 44, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#ffffff"; g.font = "900 64px Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("1", 64, 68);
  g.font = "900 52px Arial"; g.textAlign = "left";
  g.fillText("137th STREET", 128, 68);
});

/** one lying man: capsule body + sphere head + cap, lying along +x, head at x=-0.9.
 *  Used for the two men in the trough (world props — the flat-2D rig cannot lie
 *  prone) and again in the cutaway. */
function lyingFigure(mat: THREE.Material, headMat: THREE.Material, capMat: THREE.Material | null, x: number, y: number, z: number) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 1.3, 4, 10), mat);
  body.rotation.z = Math.PI / 2; body.position.set(0, 0, 0); body.castShadow = true;
  g.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10), headMat);
  head.position.set(-0.95, 0.02, 0); head.castShadow = true;
  g.add(head);
  if (capMat) {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 8), capMat);
    cap.scale.set(1, 0.55, 1); cap.position.set(-0.95, 0.1, 0);
    g.add(cap);
  }
  // arms: two thin capsules along the body sides
  for (const sz of [0.24, -0.24] as const) {
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.9, 4, 8), mat);
    arm.rotation.z = Math.PI / 2; arm.position.set(0.1, -0.05, sz);
    g.add(arm);
  }
  // legs: two thin capsules toward the feet
  for (const sz of [0.12, -0.12] as const) {
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.9, 4, 8), mat);
    leg.rotation.z = Math.PI / 2; leg.position.set(1.15, 0, sz);
    g.add(leg);
  }
  g.position.set(x, y, z);
  return g;
}

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight; private fill: THREE.DirectionalLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#232f4d", 10, 100);
  private sunDisc: THREE.Sprite; private sunHalo: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private lamps: THREE.Mesh[] = [];
  private lampLights: THREE.PointLight[] = [];
  private stairLight: THREE.PointLight;
  private train: THREE.Group;
  private trainHead: THREE.SpotLight;
  private trainHeadTarget: THREE.Object3D;
  private headGlowL: THREE.Sprite; private headGlowR: THREE.Sprite;
  private wheels: THREE.Group[] = [];
  private lieGroup: THREE.Group;
  private medal: THREE.Group;
  private pen: THREE.Group;
  private chairs: THREE.Group;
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
    // ---- warm platform point lights (the tunnel is dark; lamps carry the night shots) ----
    for (const lx of [-15, 5, 25]) {
      const pl = new THREE.PointLight("#ffd9a0", 50, 30, 1.6);
      pl.position.set(lx, 4.2, 3.5);
      this.lampLights.push(pl);
      R.add(pl);
    }
    // golden light pouring down the stairwell (S8)
    this.stairLight = new THREE.PointLight("#ffcf9e", 0, 16, 1.4);
    this.stairLight.position.set(21, 4.2, 9.5);
    R.add(this.stairLight);

    // ---- static world: platform, track bed + trough, tunnel walls/ceiling, back wall, stairwell ----
    const b = new Batch();
    M.plat = lam("waPlat", () => ({ color: "#8a8578" }));
    M.platEdge = lam("waPlatEdge", () => ({ color: "#6e6a60" }));
    M.bed = lam("waBed", () => ({ color: "#333338" }));
    M.trough = lam("waTrough", () => ({ color: "#1e1e22" }));
    M.wall = lam("waWall", () => ({ color: "#5a5648" }));
    M.wallTile = lam("waWallTile", () => ({ color: "#7a8a6a" }));
    M.ceil = lam("waCeil", () => ({ color: "#4a4640" }));
    M.tube = lam("waTube", () => ({ color: "#1c1c22" }));
    M.yellow = lam("waYellow", () => ({ color: "#e8c33a" }));
    M.rail = lam("waRail", () => ({ color: "#8a8a96" }));
    M.thirdRail = lam("waThirdRail", () => ({ color: "#e8c33a" }));
    // platform: a solid box y -1.2..0 (its front face IS the platform edge wall)
    b.add(boxAt(90, 1.2, 7, 0, -0.6, 3.5), M.plat);
    // yellow safety line on the platform edge, raised 0.02 (never coplanar)
    b.add(boxAt(90, 0.02, 0.35, 0, 0.02, 0.45), M.yellow);
    // track bed in three strips around the trough (trough floor is lower, y=-1.5)
    b.add(quadUp(-80, 48, -4.6, -2.9, 40, 1, -1.2), M.bed);
    b.add(quadUp(-80, 48, -2.7, -1.3, 40, 1, -1.2), M.bed);
    b.add(quadUp(-80, 48, -1.1, 0, 40, 1, -1.2), M.bed);
    b.add(quadUp(-80, 48, -2.4, -1.6, 40, 1, -1.5), M.trough); // trough floor
    // trough walls (vertical, between the bed and the trough floor)
    b.add(boxAt(128, 0.3, 0.06, -16, -1.35, -2.4), M.trough);
    b.add(boxAt(128, 0.3, 0.06, -16, -1.35, -1.6), M.trough);
    // tunnel far wall (z=-4.6) + the dark tube continuing to x=-80
    b.add(boxAt(90, 6.5, 0.3, 0, 1.75, -4.75), M.wall);
    b.add(boxAt(35, 6.5, 0.3, -62.5, 1.75, -4.75), M.tube); // tube far wall
    b.add(boxAt(35, 6.5, 0.3, -62.5, 1.75, 0.15), M.tube); // tube near wall (z=0 side)
    b.add(boxAt(35, 0.3, 4.9, -62.5, 5.1, -2.3), M.tube); // tube ceiling
    b.add(quadUp(-80, -45, -4.6, 0, 12, 1, -1.2), M.tube); // tube floor (track bed continues)
    // tunnel ceiling over the station (y=5)
    b.add(boxAt(90, 0.3, 11.9, 0, 5.1, 1.15), M.ceil);
    // back wall (z=7) in segments around the stair doorway (x 18..24, y 0..3)
    b.add(boxAt(63, 5, 0.3, -13.5, 2.5, 7.15), M.wallTile); // x -45..18
    b.add(boxAt(21, 5, 0.3, 34.5, 2.5, 7.15), M.wallTile); // x 24..45
    b.add(boxAt(6, 2, 0.3, 21, 4, 7.15), M.wallTile); // lintel above the doorway
    // platform end walls (x=+-45, z 0..7)
    b.add(boxAt(0.3, 5, 7, -45.15, 2.5, 3.5), M.wall);
    b.add(boxAt(0.3, 5, 7, 45.15, 2.5, 3.5), M.wall);
    // dark tube past the +x end (the track disappears into black; the train never goes there)
    b.add(boxAt(0.3, 6.5, 4.9, 48, 1.75, -2.3), M.tube);
    // stairwell room (x 17..25, z 7..12): side walls + back wall + ceiling around the daylight opening
    b.add(boxAt(0.3, 5, 5, 16.85, 2.5, 9.5), M.wallTile);
    b.add(boxAt(0.3, 5, 5, 25.15, 2.5, 9.5), M.wallTile);
    b.add(boxAt(8.6, 5, 0.3, 21, 2.5, 12.15), M.wallTile);
    b.add(boxAt(8.6, 0.3, 1.2, 21, 5.1, 7.6), M.ceil); // ceiling strip over the doorway
    b.add(boxAt(2, 0.3, 4, 20, 5.1, 10), M.ceil); // ceiling strip left of the opening
    b.add(boxAt(2, 0.3, 4, 22, 5.1, 10), M.ceil); // ceiling strip right of the opening
    // the two rails (steel, top y=-1.05) + the yellow third-rail cover
    b.add(boxAt(128, 0.15, 0.08, -16, -1.125, -1.2), M.rail);
    b.add(boxAt(128, 0.15, 0.08, -16, -1.125, -2.8), M.rail);
    b.add(boxAt(128, 0.12, 0.3, -16, -0.99, -3.9), M.thirdRail);
    b.build(R);

    // ---- the stairs: 10 steps from the platform (y=0, z=7.8) up to y=4.5 (z=11.2) ----
    {
      const stepMat = twoTone(new THREE.MeshLambertMaterial({ color: "#8a8578" }), 0.15);
      // build merged via Batch for correct normals
      const sb = new Batch();
      for (let i = 0; i < 10; i++) sb.add(boxAt(3, 0.45, 0.4, 21, 0.225 + i * 0.45, 8.0 + i * 0.36), stepMat);
      sb.build(R);
      // glowing daylight opening above the stairs (emissive plane at the ceiling hole)
      const glow = new THREE.Mesh(new THREE.PlaneGeometry(4, 3),
        new THREE.MeshBasicMaterial({ color: "#ffe9c0", fog: false }));
      glow.rotation.x = Math.PI / 2; glow.position.set(21, 4.98, 10);
      glow.layers.set(NOINK);
      R.add(glow);
      // handrails along the stairs (both sides)
      const railMat = twoTone(new THREE.MeshLambertMaterial({ color: "#3a3a42" }), 0.15);
      for (const sx of [19.6, 22.4] as const) {
        const hr = new THREE.Mesh(beamBetween(new THREE.Vector3(sx, 1.0, 7.9), new THREE.Vector3(sx, 5.4, 11.3), 0.04), railMat);
        R.add(hr);
      }
    }

    // ---- pillars (z=6.7, clear of every camera — see propClear) ----
    {
      const green = twoTone(new THREE.MeshLambertMaterial({ color: "#2f6b5a" }), 0.15);
      const cream = twoTone(new THREE.MeshLambertMaterial({ color: "#c8b898" }), 0.15);
      const xs = [-36, -28, -20, 12, 28];
      const ok: number[] = [];
      for (const x of xs) if (propClear(x, 6.7, 5, 2, 1.2)) ok.push(x);
      // (all five pass; the check is the guard — if a camera moves, the pillar drops out instead of blocking the frame)
      const pb = new Batch();
      for (const x of ok) pb.add(boxAt(0.6, 5, 0.6, x, 2.5, 6.7), cream);
      for (const x of ok) pb.add(boxAt(0.7, 0.5, 0.7, x, 0.25, 6.7), green);
      pb.build(R);
    }

    // ---- benches (z=6.5, clear of cameras) ----
    {
      const bb = new Batch();
      const wood = twoTone(new THREE.MeshLambertMaterial({ color: "#6e4b33" }), 0.15);
      const iron = twoTone(new THREE.MeshLambertMaterial({ color: "#2a2a30" }), 0.15);
      for (const x of [-24, 24, 32]) {
        if (!propClear(x, 6.5, 1.2, 2, 1.2)) continue;
        bb.add(boxAt(2.4, 0.08, 0.6, x, 0.5, 6.5), wood); // seat
        bb.add(boxAt(2.4, 0.5, 0.08, x, 0.85, 6.75), wood); // back
        bb.add(boxAt(0.08, 0.5, 0.5, x - 1.1, 0.25, 6.5), iron);
        bb.add(boxAt(0.08, 0.5, 0.5, x + 1.1, 0.25, 6.5), iron);
      }
      bb.build(R);
    }

    // ---- hanging "137th Street" signs (y=4.3, z=3) ----
    {
      const tex = signTex();
      const mat = new THREE.MeshLambertMaterial({ map: tex });
      for (const x of [-8, 8]) {
        const sign = new THREE.Mesh(new THREE.BoxGeometry(4.5, 1, 0.08), mat);
        sign.position.set(x, 4.3, 3); sign.castShadow = true;
        R.add(sign);
        // two thin hanger rods to the ceiling
        const rodMat = twoTone(new THREE.MeshLambertMaterial({ color: "#2a2a30" }), 0.15);
        for (const rx of [x - 1.8, x + 1.8]) {
          const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.4, 6), rodMat);
          rod.position.set(rx, 4.95, 3);
          R.add(rod);
        }
      }
    }

    // ---- platform ceiling lamps (warm emissive boxes) ----
    {
      const lampMat = new THREE.MeshBasicMaterial({ color: "#ffe2b0", fog: false });
      for (let x = -42; x <= 42; x += 6) {
        for (const z of [1.5, 5.5]) {
          const lamp = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.08, 0.5), lampMat);
          lamp.position.set(x, 4.88, z);
          lamp.layers.set(NOINK);
          this.lamps.push(lamp);
          R.add(lamp);
        }
      }
    }

    // ---- posters on the back wall (colourful, readable rectangles) ----
    {
      const cols = ["#c8352c", "#2f7de1", "#e8a33a", "#2fae5f"];
      const pb = new Batch();
      const xs = [-30, -12, 6, 30];
      xs.forEach((x, i) => {
        const c = twoTone(new THREE.MeshLambertMaterial({ color: cols[i % 4] }), 0.15);
        pb.add(boxAt(2.6, 1.6, 0.06, x, 2.4, 6.95), c);
        const inner = twoTone(new THREE.MeshLambertMaterial({ color: "#f4efe2" }), 0.15);
        pb.add(boxAt(2.2, 1.2, 0.07, x, 2.4, 6.95), inner);
      });
      pb.build(R);
    }

    // ---- the 3-car subway train (built once, positioned every frame from trainXAt) ----
    this.train = new THREE.Group();
    {
      const bodyMat = twoTone(new THREE.MeshLambertMaterial({ color: "#b8bcc4" }), 0.15);
      const roofMat = twoTone(new THREE.MeshLambertMaterial({ color: "#8a8e96" }), 0.15);
      const stripeMat = twoTone(new THREE.MeshLambertMaterial({ color: "#2f5a9a" }), 0.15);
      const winMat = twoTone(new THREE.MeshLambertMaterial({ color: "#1a2a3a" }), 0.15);
      const winLitMat = new THREE.MeshBasicMaterial({ color: "#ffd98a", fog: false });
      const doorMat = twoTone(new THREE.MeshLambertMaterial({ color: "#9aa0a8" }), 0.15);
      const bogieMat = twoTone(new THREE.MeshLambertMaterial({ color: "#2a2a30" }), 0.15);
      const tireMat = twoTone(new THREE.MeshLambertMaterial({ color: "#1a1a1a" }), 0.15);
      const hubMat = twoTone(new THREE.MeshLambertMaterial({ color: "#8a8a96" }), 0.15);
      const mkCar = (cx: number, front: boolean, rear: boolean) => {
        const g = new THREE.Group();
        // body + roof + blue stripe (the R62A look: silver body, blue stripe)
        const body = new THREE.Mesh(new THREE.BoxGeometry(12, 2.9, 2.8), bodyMat);
        body.position.set(0, 0.6, 0); body.castShadow = true;
        g.add(body);
        const roof = new THREE.Mesh(new THREE.BoxGeometry(12, 0.15, 2.6), roofMat);
        roof.position.set(0, 2.1, 0);
        g.add(roof);
        for (const sz of [1.41, -1.41] as const) {
          const stripe = new THREE.Mesh(new THREE.BoxGeometry(12, 0.35, 0.03), stripeMat);
          stripe.position.set(0, 0.9, sz);
          g.add(stripe);
        }
        // windows (5 per side) + doors (2 per side); a couple of windows lit warm
        for (const sz of [1.42, -1.42] as const) {
          for (let i = 0; i < 5; i++) {
            const wx = -4.8 + i * 2.4;
            const lit = (i === 1 && sz > 0) || (i === 3 && sz < 0);
            const win = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.9, 0.04), lit ? winLitMat : winMat);
            win.position.set(wx, 1.15, sz);
            g.add(win);
          }
          for (const dx of [-2.4, 2.4]) {
            const door = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.2, 0.04), doorMat);
            door.position.set(dx, 0.55, sz);
            g.add(door);
          }
        }
        // bogies + 4 wheels per bogie-side, round, ON the rails (r 0.4, centre y -0.65, rail top -1.05)
        for (const bx of [-4, 4]) {
          const bogie = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.5, 2.2), bogieMat);
          bogie.position.set(bx, -0.8, 0);
          g.add(bogie);
          for (const wz of [-1.2, -2.8]) {
            for (const wx of [bx - 0.7, bx + 0.7]) {
              const wg = new THREE.Group();
              wg.position.set(wx, -0.65, wz);
              const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.18, 14), tireMat);
              wheel.rotation.x = Math.PI / 2;
              wg.add(wheel);
              const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.2, 10), hubMat);
              hub.rotation.x = Math.PI / 2;
              wg.add(hub);
              this.wheels.push(wg);
              g.add(wg);
            }
          }
        }
        if (front) {
          // headlights: two bright discs + glow sprites on the front face (+x)
          const lampMat = new THREE.MeshBasicMaterial({ color: "#fff6d8", fog: false });
          for (const hz of [-1.1, -2.9]) {
            const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.06, 12), lampMat);
            lamp.rotation.z = Math.PI / 2; lamp.position.set(6.02, 0.6, hz);
            lamp.layers.set(NOINK);
            g.add(lamp);
          }
        }
        if (rear) {
          const tailMat = new THREE.MeshBasicMaterial({ color: "#e8352c", fog: false });
          for (const hz of [-1.1, -2.9]) {
            const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.06, 10), tailMat);
            tail.rotation.z = Math.PI / 2; tail.position.set(-6.02, 0.6, hz);
            tail.layers.set(NOINK);
            g.add(tail);
          }
        }
        g.position.set(cx, 0, -2);
        return g;
      };
      this.train.add(mkCar(-6, true, false));    // car 1 (front): spans trainX-12..trainX
      this.train.add(mkCar(-18.6, false, false)); // car 2: spans trainX-24.6..trainX-12.6
      this.train.add(mkCar(-31.2, false, true));  // car 3 (rear)
      // headlight glow sprites + the headlight beam (SpotLight, target 40 m ahead)
      const glowMat = () => new THREE.SpriteMaterial({ map: haloTex(), color: new THREE.Color(1, 0.9, 0.65),
        transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, opacity: 0.9 });
      this.headGlowL = new THREE.Sprite(glowMat());
      this.headGlowL.scale.setScalar(3); this.headGlowL.position.set(0.3, 0.6, -1.1); this.headGlowL.layers.set(NOINK);
      this.headGlowR = new THREE.Sprite(glowMat());
      this.headGlowR.scale.setScalar(3); this.headGlowR.position.set(0.3, 0.6, -2.9); this.headGlowR.layers.set(NOINK);
      this.train.add(this.headGlowL, this.headGlowR);
      this.trainHead = new THREE.SpotLight("#ffe8c0", 400, 70, 0.42, 0.6, 1.4);
      this.trainHead.position.set(0, 0.8, -2);
      this.trainHeadTarget = new THREE.Object3D();
      this.trainHeadTarget.position.set(40, 0.2, -2);
      this.train.add(this.trainHeadTarget);
      this.trainHead.target = this.trainHeadTarget;
      this.train.add(this.trainHead);
      this.train.frustumCulled = false;
      R.add(this.train);
    }

    // ---- the two lying figures in the trough (visible 971-1228f) + the cutaway pair (always) ----
    {
      const camMat = twoTone(new THREE.MeshLambertMaterial({ color: "#3a7a8a" }), 0.15);
      const wesMat = twoTone(new THREE.MeshLambertMaterial({ color: "#e86a1e" }), 0.15);
      const skinMat = twoTone(new THREE.MeshLambertMaterial({ color: "#ffe2c2" }), 0.15);
      const skin2Mat = twoTone(new THREE.MeshLambertMaterial({ color: "#9a6a45" }), 0.15);
      const capMat = twoTone(new THREE.MeshLambertMaterial({ color: "#2f5a8a" }), 0.15);
      const pantsMat = twoTone(new THREE.MeshLambertMaterial({ color: "#3b5b9a" }), 0.15);
      const pants2Mat = twoTone(new THREE.MeshLambertMaterial({ color: "#3b3f52" }), 0.15);
      this.lieGroup = new THREE.Group();
      // Cameron lies flat in the trough; Wesley lies ON TOP of him (y +0.42)
      const camFig = lyingFigure(camMat, skinMat, null, 0, -1.28, -2);
      const wesFig = lyingFigure(wesMat, skin2Mat, capMat, 0.15, -0.86, -2);
      // Wesley's legs use his work trousers: recolour the leg capsules via a second figure is overkill;
      // the orange body + blue cap read clearly at this distance.
      void pantsMat; void pants2Mat;
      this.lieGroup.add(camFig, wesFig);
      // contact shadow under the figures (a dark flat quad in the trough)
      const sh = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.9),
        new THREE.MeshBasicMaterial({ color: "#000000", transparent: true, opacity: 0.35, depthWrite: false }));
      sh.rotation.x = -Math.PI / 2; sh.position.set(0, -1.48, -2);
      this.lieGroup.add(sh);
      this.lieGroup.visible = false;
      this.lieGroup.frustumCulled = false;
      R.add(this.lieGroup);
      // ---- the cutaway at x=34: the same two figures + an OPEN train shell above them ----
      const cut = new THREE.Group();
      // QA 3 Des: Cameron is offset +0.9 m in x from Wesley (head at 33.95, feet
      // at 36.5) so his pale head and teal legs peek out from under Wesley in the
      // diagram — with both men exactly aligned, Cameron was invisible in shadow
      // under the orange capsule and the "two men lying flat" beat read as one man.
      // (A +0.3 m z-offset toward the viewer was tried and reverted: it changed
      // zero pixels — the trough interior is unlit, so the fix is the x-stagger,
      // not depth. The lieGroup pair in S4b/S4c stays aligned — it reads there.)
      cut.add(lyingFigure(camMat, skinMat, null, 34.9, -1.28, -2));
      cut.add(lyingFigure(wesMat, skin2Mat, capMat, 34.15, -0.86, -2));
      const shellMat = twoTone(new THREE.MeshLambertMaterial({ color: "#b8bcc4" }), 0.15);
      const shellWin = twoTone(new THREE.MeshLambertMaterial({ color: "#1a2a3a" }), 0.15);
      // roof + far side + end walls + undercarriage; the NEAR side (z=-0.6) is OPEN
      const roof = new THREE.Mesh(new THREE.BoxGeometry(12, 0.15, 2.8), shellMat);
      roof.position.set(34, 2.1, -2); roof.castShadow = true;
      cut.add(roof);
      const farSide = new THREE.Mesh(new THREE.BoxGeometry(12, 2.9, 0.08), shellMat);
      farSide.position.set(34, 0.6, -3.42); farSide.castShadow = true;
      cut.add(farSide);
      for (const wx of [30.5, 33.5, 36.5]) {
        const win = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.9, 0.04), shellWin);
        win.position.set(wx, 1.15, -3.38);
        cut.add(win);
      }
      for (const ex of [28, 40]) {
        const end = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.9, 2.8), shellMat);
        end.position.set(ex, 0.6, -2);
        cut.add(end);
      }
      const under = new THREE.Mesh(new THREE.BoxGeometry(12, 0.25, 2.4), twoTone(new THREE.MeshLambertMaterial({ color: "#2a2a30" }), 0.15));
      under.position.set(34, -0.9, -2);
      cut.add(under);
      cut.frustumCulled = false;
      R.add(cut);
    }

    // ---- the pen (S3a only): a tiny white cylinder at seated Cameron's mouth ----
    {
      this.pen = new THREE.Group();
      const pen = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.16, 6),
        twoTone(new THREE.MeshLambertMaterial({ color: "#f4f1ea" }), 0.15));
      pen.rotation.z = Math.PI / 2;
      this.pen.add(pen);
      this.pen.position.set(6, 1.12, 2.85);
      this.pen.visible = false;
      R.add(this.pen);
    }

    // ---- the medal (S7a only): gold disc + red ribbon at Wesley's raised hand ----
    {
      this.medal = new THREE.Group();
      const gold = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.03, 16),
        new THREE.MeshBasicMaterial({ color: "#e8c33a", fog: false }));
      gold.rotation.x = Math.PI / 2;
      this.medal.add(gold);
      const ribbon = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.3, 0.02),
        twoTone(new THREE.MeshLambertMaterial({ color: "#c8352c" }), 0.15));
      ribbon.position.y = 0.2;
      this.medal.add(ribbon);
      this.medal.position.set(-13.55, 1.55, 3.35);
      this.medal.visible = false;
      R.add(this.medal);
    }

    // ---- the State of the Union chairs (S7b only): 3 simple chairs ----
    {
      this.chairs = new THREE.Group();
      const wood = twoTone(new THREE.MeshLambertMaterial({ color: "#6e4b33" }), 0.15);
      for (const x of [-15.6, -14, -12.4]) {
        const seat = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.08, 0.5), wood);
        seat.position.set(x, 0.45, 3); seat.castShadow = true;
        this.chairs.add(seat);
        const back = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.6, 0.06), wood);
        back.position.set(x, 0.8, 2.72);
        this.chairs.add(back);
        for (const [lx, lz] of [[-0.22, -0.2], [0.22, -0.2], [-0.22, 0.2], [0.22, 0.2]] as const) {
          const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.45, 0.06), wood);
          leg.position.set(x + lx, 0.22, 3 + lz);
          this.chairs.add(leg);
        }
      }
      this.chairs.visible = false;
      R.add(this.chairs);
    }
    void hh;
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
    // ---- sky, fog, sun disc + halo ----
    // The sky is only visible through the stairwell opening; night shots keep
    // the dark tunnel fog short (10-100 m) so the tube fades to black.
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color);
    if (s.light === "night") { this.fog.near = 10; this.fog.far = 100; }
    else { this.fog.near = L.fogNear; this.fog.far = L.fogFar; }
    scene.fog = this.fog; scene.background = null;
    const showSun = s.light === "golden";
    this.sunDisc.visible = this.sunHalo.visible = showSun;
    if (showSun) {
      this.sunDisc.position.copy(cam.position).addScaledVector(sunDir, 900);
      this.sunDisc.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(1.7)));
      this.sunHalo.position.copy(this.sunDisc.position); this.sunHalo.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(24)));
      (this.sunHalo.material as THREE.SpriteMaterial).color.set(L.sunDisc).multiplyScalar(1.3);
    }
    // ---- platform lamps: on in the night shots, warmer in the golden callback ----
    const lampOn = s.light === "night" || s.light === "golden";
    for (const pl of this.lampLights) pl.intensity = lampOn ? 50 : 0;
    this.stairLight.intensity = s.light === "golden" ? 120 : 0;
    // ---- the train (positioned + wheeled every frame from trainXAt) ----
    {
      const tx = trainXAt(f);
      this.train.position.x = tx;
      // wheels spin with the distance travelled (r 0.4 m)
      for (const w of this.wheels) w.rotation.z = -tx / 0.4;
      // headlight glow pulses slightly as the train approaches (never a pop)
      const glow = 0.75 + 0.25 * Math.sin(f * 0.35);
      (this.headGlowL.material as THREE.SpriteMaterial).opacity = 0.9 * glow;
      (this.headGlowR.material as THREE.SpriteMaterial).opacity = 0.9 * glow;
      // the beam is strongest while the train is moving, dimmer once stopped
      this.trainHead.intensity = f < 1228 ? 400 : 150;
    }
    // ---- the two lying figures in the trough (S4b-S4c only) ----
    this.lieGroup.visible = lieVisibleAt(f);
    // ---- the pen (S3a only) / the medal (S7a only) / the chairs (S7b only) ----
    this.pen.visible = f >= 478 && f < 689;
    this.medal.visible = f >= 1732 && f < 1853;
    this.chairs.visible = f >= 1853 && f < 2006;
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
