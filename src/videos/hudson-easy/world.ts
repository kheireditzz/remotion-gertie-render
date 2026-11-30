// The Hudson River, New York City, 15 Jan 2009 — EASY-RENDER version: the BRIGHT BLUE river running
// south along Z with white foam, the Manhattan skyline on the east bank, New Jersey on the west,
// the George Washington Bridge, and US Airways Flight 1549 — an Airbus A320 — flying, gliding and
// finally floating on the water, with rescue ferries, geese and engine smoke.
// SIMPLIFIED from HudsonShort: NO Kenney kit, NO painted HD textures (flat colours + cheap canvas
// textures), shadow map 1024, no DOF/bloom. One three.js scene posed per frame from the story
// timeline (story.ts). update(id, f, camera) poses everything for shot `id` at frame f.
import * as THREE from "three";
import { Batch, V, lam, boxGeo } from "./build";
import { ctex, grass, rep } from "./paint";
import { Pen } from "./toon";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, D0, SHOTS, RIVER_HALF, TOUCHDOWN, FLOATS, FERRIES, GEESE, camAt, hudsonState, clamp01, ShotDef } from "./story";

// ---------------- painted textures ----------------
/** river flow texture: BRIGHT blue with white flow streaks + foam flecks (tiles along the flow) */
const riverTex = () => ctex("riverFlow", 256, 256, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 256, 0);
  gr.addColorStop(0, "#1e8ab8"); gr.addColorStop(0.5, "#2aa5cf"); gr.addColorStop(1, "#1e8ab8");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  for (let k = 0; k < 46; k++) { // flow streaks running down the tile (v axis = flow direction)
    const x = r() * 256, y = r() * 256, len = 30 + r() * 90;
    g.strokeStyle = r() < 0.7 ? "rgba(255,255,255,0.55)" : "rgba(220,245,255,0.4)";
    g.lineWidth = 1.5 + r() * 3; g.lineCap = "round";
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 6, y + len); g.stroke();
  }
  for (let k = 0; k < 26; k++) { // foam flecks
    g.fillStyle = "rgba(255,255,255,0.75)";
    g.beginPath(); g.ellipse(r() * 256, r() * 256, 3 + r() * 7, 2 + r() * 4, 0, 0, 7); g.fill();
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
const smokeTex = () => ctex("smoke", 256, 256, (g) => {
  const p = new Pen(g);
  for (const [x, y, r, c] of [[90, 150, 60, "#8f8d96"], [150, 120, 70, "#a3a1aa"], [170, 165, 55, "#8f8d96"], [120, 100, 50, "#b4b2ba"]] as const) p.ell(x, y, r, r * 0.85, c, 0);
});
const SUN_SHOT: Record<number, { az?: number; el?: number }> = {};
/** deterministic pseudo-random 0..1 from two seeds */
const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };

/** horizontal quad facing up at height D0 + dy covering x0..x1, z0..z1 (z0 < z1) */
function quadUp(x0: number, x1: number, z0: number, z1: number, u: number, v: number, dy = 0) {
  const y = D0 + dy, g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([x0, y, z1, x1, y, z1, x1, y, z0, x0, y, z1, x1, y, z0, x0, y, z0], 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, u, 0, u, v, 0, 0, u, v, 0, v], 2));
  return g;
}
/** compose a transform matrix from position + euler rotation + scale (for Batch.add) */
const M4 = (x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));

type Mats = Record<string, THREE.Material>;

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight; private fill: THREE.DirectionalLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#bccbec", 25, 420);
  private sunDisc: THREE.Sprite; private sunHalo: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private clouds: THREE.Mesh[] = [];
  private planeGroup: THREE.Group; private slides: THREE.Group[] = []; private splashMesh: THREE.Mesh;
  private foamRing: THREE.Mesh;
  private ferryGroup: THREE.Group; private ferry2: THREE.Group;
  private geeseGroup: THREE.Group; private gooseWings: [THREE.Mesh, THREE.Mesh][] = [];
  private geeseV: THREE.Group;
  private smoke: { m: THREE.Mesh; mat: THREE.MeshLambertMaterial; k: number; side: number }[] = [];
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
    this.sun.shadow.mapSize.set(1024, 1024); // EASY: 1024 shadow map (was 4096)
    this.fill = new THREE.DirectionalLight("#9fb8ff", 0.35);
    R.add(this.hemi, this.sun, this.sun.target, this.fill, this.fill.target);
    // ---- 3 simple flat clouds: a soft puff texture (radial-gradient blobs) on a plane ----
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
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + 0.5, d = 600;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: cloudTex, transparent: true, opacity: 0.95, depthWrite: false, fog: false }));
      const w = 150 + i * 40;
      m.position.set(Math.cos(a) * d, 130 + i * 35, Math.sin(a) * d); m.scale.set(w, w / 2, 1);
      m.layers.set(NOINK);
      this.clouds.push(m); R.add(m);
    }

    // ---- the Hudson: BRIGHT BLUE water with white flow streaks (must read as a river, not grey) ----
    const waterTex = riverTex().clone(); waterTex.repeat.set(8, 40); waterTex.needsUpdate = true;
    const waterMat = twoTone(new THREE.MeshPhongMaterial({ color: "#ffffff", map: waterTex, specular: "#7fb8d8", shininess: 70 }), 0.15);
    const river = new THREE.Mesh(quadUp(-RIVER_HALF, RIVER_HALF, -200, 220, 1, 1), waterMat);
    river.receiveShadow = true;
    R.add(river);
    // ---- banks: New Jersey (west) + Manhattan (east) + LaGuardia land + runway (one batch = 4 meshes) ----
    const b = new Batch();
    M.bank = lam("bank", () => ({ color: "#7d8a6a" }));
    M.bankStone = lam("bankStone", () => ({ color: "#8a8578" }));
    M.runway = lam("runway", () => ({ color: "#5a5e63" }));
    b.add(quadUp(-300, -RIVER_HALF, -200, 220, 60, 60, -0.05), M.bank); // New Jersey (west)
    b.add(quadUp(RIVER_HALF, 300, -200, 220, 60, 60, -0.05), M.bank); // Manhattan (east)
    b.add(quadUp(-RIVER_HALF, RIVER_HALF, -200, -118, 12, 12, 0.02), M.bankStone); // LaGuardia land closes the river at the north end
    b.add(quadUp(-7, 7, -195, -125, 2, 10, 0.06), M.runway); // runway strip
    b.build(R);
    // ---- riverside green: grass strips along both banks + trees so the banks are not bare ----
    M.grass = lam("grassTex", () => ({ map: rep(grass(), 1, 1) }));
    const gb = new Batch();
    for (const side of [-1, 1]) for (const [z0, z1] of [[-100, -60], [-40, 0], [20, 60], [80, 120], [140, 180]] as const)
      gb.add(quadUp(side * 30, side * 44, z0, z1, 7, 20, 0.02), M.grass);
    gb.build(R);
    const trunkM = lam("treeTrunk", () => ({ color: "#6e4b33" }));
    const leafM = twoTone(new THREE.MeshLambertMaterial({ color: "#57a844" }), 0.15);
    const trunkB = new Batch(); const leafB = new Batch();
    const trunkGeo = new THREE.CylinderGeometry(0.3, 0.45, 3.2, 8);
    const leafGeo = new THREE.SphereGeometry(1, 12, 10);
    for (const side of [-1, 1]) for (let z = -100; z <= 180; z += 28) {
      const x = side * 34, s = 2.2 + hh(z, 5) * 1.4;
      trunkB.add(trunkGeo, trunkM, M4(x, 1.6, z, 0, 0, 0, 1, 1, 1));
      leafB.add(leafGeo, leafM, M4(x, 3.2 + s * 0.5, z, 0, 0, 0, s, s * 0.9, s));
      leafB.add(leafGeo, leafM, M4(x + 0.9, 2.6 + s * 0.4, z + 0.5, 0, 0, 0, s * 0.6, s * 0.55, s * 0.6));
    }
    trunkB.build(R); leafB.build(R);
    // ---- Manhattan skyline (east bank) + New Jersey (west): plain two-tone towers, inked by the post pass.
    // EASY: 2 tower colours only (merged batches), so the skyline stays cheap. ----
    const towerCols = ["#8a7a6a", "#6a7a8a"];
    const towerMats = towerCols.map((c, i) => lam(`tower${i}`, () => ({ color: c })));
    const roofM = lam("towerRoof", () => ({ color: "#4a4440" }));
    const tb = new Batch();
    for (const side of [-1, 1]) {
      let i = 0;
      for (let z = -110; z < 200; z += 13, i++) {
        const east = side > 0;
        const h = east ? 22 + hh(i, side * 7) * 62 : 14 + hh(i, side * 3) * 26;
        const w = 9 + hh(i, 11) * 5, d = 10 + hh(i, 13) * 4;
        const x = side * (44 + hh(i, 17) * 14 + w / 2);
        const mat = towerMats[Math.floor(hh(i, 23) * towerMats.length)];
        tb.add(boxGeo(V(x - w / 2, 0, z - d / 2), V(x + w / 2, h, z + d / 2)), mat);
        tb.add(boxGeo(V(x - w / 2 + 0.6, h, z - d / 2 + 0.6), V(x + w / 2 - 0.6, h + 1.2, z + d / 2 - 0.6)), roofM);
      }
    }
    // Empire State Building: the tall one at x 62, z -40, with its spire
    tb.add(boxGeo(V(56, 0, -48), V(68, 105, -32)), towerMats[0]);
    tb.add(boxGeo(V(60, 105, -44), V(64, 118, -36)), roofM);
    tb.build(R);
    // terminal buildings at LaGuardia (1 merged mesh)
    const termB = new Batch();
    const termM = lam("term", () => ({ color: "#9a938a" }));
    termB.add(boxGeo(V(-26, 0, -172), V(-12, 9, -150)), termM);
    termB.add(boxGeo(V(14, 0, -168), V(28, 8, -150)), termM);
    termB.build(R);
    // ---- orange buoys bobbing on the river (1 merged mesh) ----
    const buoyM = twoTone(new THREE.MeshLambertMaterial({ color: "#e8641e" }), 0.15);
    const buoyB = new Batch();
    const buoyGeo = new THREE.SphereGeometry(0.7, 12, 10);
    for (const [bx, bz] of [[-14, -40], [16, 30], [-12, 90]] as const)
      buoyB.add(buoyGeo, buoyM, M4(bx, 0.2, bz, 0, 0, 0, 1, 0.8, 1));
    buoyB.build(R);

    // ---- George Washington Bridge at z = -95: deck + two towers (merged = 1 mesh) ----
    const gwMat = twoTone(new THREE.MeshPhongMaterial({ color: "#7a7a72", specular: "#8a8a8a", shininess: 20 }), 0.15);
    const gwB = new Batch();
    gwB.add(new THREE.BoxGeometry(76, 1.6, 7), gwMat, M4(0, 24, -95));
    for (const x of [-28, 28]) {
      gwB.add(new THREE.BoxGeometry(3, 46, 5), gwMat, M4(x, 23, -95));
      gwB.add(new THREE.BoxGeometry(4, 2, 6), gwMat, M4(x, 47, -95));
    }
    gwB.build(R);

    // ---- the Airbus A320 (Flight 1549): white fuselage, blue belly stripe, wings, tail, engines ----
    const plane = new THREE.Group();
    const white = twoTone(new THREE.MeshPhongMaterial({ color: "#e8e8e2", specular: "#b0b0b0", shininess: 50 }), 0.15);
    const blue = twoTone(new THREE.MeshPhongMaterial({ color: "#1e3a6e", specular: "#5a5a5a", shininess: 40 }), 0.15);
    const dark = twoTone(new THREE.MeshPhongMaterial({ color: "#2a2a30", specular: "#6a6a6a", shininess: 30 }), 0.15);
    const fus = new THREE.Mesh(new THREE.CylinderGeometry(2, 2, 30, 20), white);
    fus.rotation.x = Math.PI / 2; fus.castShadow = true; fus.receiveShadow = true;
    plane.add(fus);
    const nose = new THREE.Mesh(new THREE.ConeGeometry(2, 5, 20), white);
    nose.rotation.x = Math.PI / 2; nose.position.z = 17.5; nose.castShadow = true;
    plane.add(nose);
    const tailCone = new THREE.Mesh(new THREE.ConeGeometry(2, 6, 20), white);
    tailCone.rotation.x = -Math.PI / 2; tailCone.position.z = -18; tailCone.castShadow = true;
    plane.add(tailCone);
    // cockpit windows + passenger window stripes (merged = 1 mesh)
    const cockpit = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.0, 2.2), dark);
    cockpit.position.set(0, 1.1, 16.2); cockpit.rotation.x = -0.25;
    plane.add(cockpit);
    const stripeB = new Batch();
    for (const s of [-1, 1]) stripeB.add(new THREE.BoxGeometry(0.08, 0.7, 24), dark, M4(s * 2.02, 0.6, 0));
    stripeB.build(plane);
    // blue belly stripe
    const belly = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.5, 29), blue);
    belly.position.set(0, -1.7, 0);
    plane.add(belly);
    // wings (span 34 m)
    const wing = new THREE.Mesh(new THREE.BoxGeometry(34, 0.45, 5.5), white);
    wing.position.set(0, -0.6, 1); wing.castShadow = true;
    plane.add(wing);
    const tipB = new Batch(); const engB = new Batch(); const intB = new Batch();
    const tipGeo = new THREE.BoxGeometry(0.3, 2.2, 1.2);
    const engGeo = new THREE.CylinderGeometry(1.05, 1.05, 4.2, 14);
    const intGeo = new THREE.CylinderGeometry(0.95, 0.95, 0.3, 14);
    for (const s of [-1, 1]) {
      tipB.add(tipGeo, blue, M4(s * 16.8, 0.3, 1));
      engB.add(engGeo, white, M4(s * 5.2, -1.9, 1.5, Math.PI / 2, 0, 0));
      intB.add(intGeo, dark, M4(s * 5.2, -1.9, 3.7, Math.PI / 2, 0, 0));
    }
    tipB.build(plane); engB.build(plane); intB.build(plane);
    // tail fin + stabilisers
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.5, 7, 5), blue);
    fin.position.set(0, 4.5, -15.5); fin.rotation.x = 0.35; fin.castShadow = true;
    plane.add(fin);
    const stab = new THREE.Mesh(new THREE.BoxGeometry(12, 0.4, 3.5), white);
    stab.position.set(0, 1.2, -16.5);
    plane.add(stab);
    // evacuation slides (yellow, inflated after the ditching) at the front + rear doors
    const slideM = twoTone(new THREE.MeshPhongMaterial({ color: "#e8c832", specular: "#8a8a8a", shininess: 20 }), 0.15);
    for (const [z, s] of [[10, 1], [-8, -1]] as const) {
      const slide = new THREE.Group();
      const ramp = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.25, 6), slideM);
      ramp.position.set(0, -1.2, 2.4); ramp.rotation.x = 0.5; ramp.castShadow = true;
      slide.add(ramp);
      slide.position.set(s * 2.1, 0, z);
      slide.visible = false;
      plane.add(slide);
      this.slides.push(slide);
    }
    this.planeGroup = plane;
    R.add(plane);

    // ---- touchdown splash crown + white foam ring around the floating jet ----
    const splashM = twoTone(new THREE.MeshPhongMaterial({ color: "#cfe8f2", specular: "#ffffff", shininess: 90, transparent: true, opacity: 0.9 }), 0.15);
    this.splashMesh = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), splashM);
    this.splashMesh.visible = false;
    R.add(this.splashMesh);
    this.foamRing = new THREE.Mesh(new THREE.TorusGeometry(4.5, 0.6, 8, 32),
      twoTone(new THREE.MeshLambertMaterial({ color: "#f6fcff", transparent: true, opacity: 0.9 }), 0.15));
    this.foamRing.rotation.x = Math.PI / 2; this.foamRing.visible = false;
    R.add(this.foamRing);

    // ---- rescue ferries: the near one detailed (hull + stripe + cabin + funnel), the far one simple ----
    const mkFerry = (detailed: boolean) => {
      const g = new THREE.Group();
      const hullM = twoTone(new THREE.MeshPhongMaterial({ color: "#e8e8e2", specular: "#b0b0b0", shininess: 40 }), 0.15);
      const hull = new THREE.Mesh(new THREE.BoxGeometry(6, 1.6, 14), hullM);
      hull.position.y = 0.8; hull.castShadow = true;
      g.add(hull);
      const cabin = new THREE.Mesh(new THREE.BoxGeometry(4.5, 2.2, 7),
        twoTone(new THREE.MeshPhongMaterial({ color: "#f0f0ea", specular: "#b0b0b0", shininess: 40 }), 0.15));
      cabin.position.set(0, 2.6, -1); cabin.castShadow = true;
      g.add(cabin);
      if (detailed) {
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(6.1, 0.5, 14),
          twoTone(new THREE.MeshPhongMaterial({ color: "#c8352a", specular: "#8a8a8a", shininess: 30 }), 0.15));
        stripe.position.y = 1.2;
        g.add(stripe);
        const funnel = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.4, 1.2),
          twoTone(new THREE.MeshPhongMaterial({ color: "#2a2a30", specular: "#6a6a6a", shininess: 30 }), 0.15));
        funnel.position.set(0, 4.4, -3.5);
        g.add(funnel);
      }
      return g;
    };
    this.ferryGroup = mkFerry(true);
    this.ferryGroup.visible = false;
    R.add(this.ferryGroup);
    this.ferry2 = mkFerry(false);
    this.ferry2.position.set(-24, 0, 40); this.ferry2.rotation.y = 0.5;
    this.ferry2.visible = false;
    R.add(this.ferry2);

    // ---- geese: the strike flock (3 birds, flapping wings) + the V flying home (1 merged mesh) ----
    this.geeseGroup = new THREE.Group();
    const gooseM = twoTone(new THREE.MeshLambertMaterial({ color: "#3a3a40" }), 0.15);
    const wingGeoL = new THREE.BoxGeometry(1.2, 0.05, 0.35); wingGeoL.translate(0.6, 0, 0);
    const wingGeoR = new THREE.BoxGeometry(1.2, 0.05, 0.35); wingGeoR.translate(-0.6, 0, 0);
    for (let i = 0; i < 3; i++) {
      const bird = new THREE.Group();
      const wl = new THREE.Mesh(wingGeoL, gooseM); const wr = new THREE.Mesh(wingGeoR, gooseM);
      bird.add(wl, wr);
      bird.position.set((i - 1) * 3, (i % 2) * 1.2, -i * 2);
      this.gooseWings.push([wl, wr]);
      this.geeseGroup.add(bird);
    }
    this.geeseGroup.visible = false;
    R.add(this.geeseGroup);
    this.geeseV = new THREE.Group();
    const vB = new Batch();
    const vGeo = new THREE.BoxGeometry(1.4, 0.04, 0.3);
    for (let i = 0; i < 5; i++) {
      const ox = (i - 2) * 3, oz = Math.abs(i - 2) * 2.4;
      vB.add(vGeo, gooseM, M4(ox - 0.65, 0, oz, 0, 0.5, 0));
      vB.add(vGeo, gooseM, M4(ox + 0.65, 0, oz, 0, -0.5, 0));
    }
    vB.build(this.geeseV);
    this.geeseV.visible = false;
    R.add(this.geeseV);

    // ---- engine smoke puffs (two engines) ----
    const smokeT = smokeTex();
    for (const side of [-1, 1]) for (let k = 0; k < 2; k++) {
      const mat = new THREE.MeshLambertMaterial({ map: smokeT, transparent: true, depthWrite: false });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
      m.layers.set(NOINK);
      this.smoke.push({ m, mat, k: k / 2, side }); R.add(m);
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
    const t = f / FPS, s = SHOTS[id - 1], tau = s.tau(t), m = hudsonState(tau), L = LIGHTS[s.light];
    // ---- camera ----
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.2; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK); // sky, clouds, smoke and sun sprites live on the no-ink layer but are still rendered
    // ---- light rig: camera-relative sun frozen per shot, two-tone uniforms, shadow fit ----
    const K = LOOK[s.light], sunDir = this.shotSun(id, s, L);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    let Rr = THREE.MathUtils.clamp(dist * 1.15 + 7, 12, 95);
    if (s.light === "golden") Rr = Math.max(Rr, 30);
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
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color); this.fog.near = L.fogNear; this.fog.far = L.fogFar;
    scene.fog = this.fog; scene.background = null;
    const showSun = s.light === "golden";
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
    }
    // ---- the plane: position + pitch + roll from the flight path ----
    this.planeGroup.position.set(m.plane[0], m.plane[1], m.plane[2]);
    this.planeGroup.rotation.set(-m.pitch, 0, m.roll);
    // evacuation slides inflate once the plane floats (doors open at FLOATS)
    for (const sl of this.slides) sl.visible = tau >= FLOATS;
    // touchdown splash crown: grows for ~1.5 s after the water contact
    const splashU = tau >= TOUCHDOWN && tau < TOUCHDOWN + 1.5 ? (tau - TOUCHDOWN) / 1.5 : -1;
    this.splashMesh.visible = splashU >= 0;
    if (splashU >= 0) {
      const r = 3 + 9 * splashU;
      this.splashMesh.scale.set(r, 1.6 * (1 - splashU * 0.6), r);
      this.splashMesh.position.set(m.plane[0], 0.4, m.plane[2] - 4);
    }
    // white foam ring around the floating jet
    this.foamRing.visible = tau >= TOUCHDOWN;
    if (tau >= TOUCHDOWN) {
      this.foamRing.position.set(m.plane[0], 0.15, m.plane[2]);
      const fs = 1 + 0.08 * Math.sin(t * 2.2);
      this.foamRing.scale.set(fs, fs, 1);
    }
    // ---- ferry: closes in on the plane after FERRIES ----
    const ferryVisible = id >= 7 || tau >= FERRIES;
    this.ferryGroup.visible = ferryVisible;
    if (ferryVisible) {
      const u = m.ferry;
      this.ferryGroup.position.set(28 - 18 * u, 0, 80 - 60 * u);
      this.ferryGroup.rotation.y = -0.35 - 0.15 * u;
    }
    this.ferry2.visible = id >= 7;
    // ---- geese: the strike flock crosses the flight path; the V flies home in the golden callback ----
    this.geeseGroup.visible = m.geese === 1;
    if (m.geese === 1) {
      const u = clamp01((tau - (GEESE - 1.5)) / 4.5); // flock sweeps across -x -> +x as the plane reaches it
      this.geeseGroup.position.set(-26 + 44 * u, 42 + 2 * Math.sin(u * 3), -92 + 34 * u);
      this.geeseGroup.rotation.y = Math.atan2(44, 34);
      for (let i = 0; i < this.gooseWings.length; i++) {
        const flap = 0.5 * Math.sin(t * 11 + i * 1.3);
        this.gooseWings[i][0].rotation.z = 0.25 + flap;
        this.gooseWings[i][1].rotation.z = -0.25 - flap;
      }
    }
    this.geeseV.visible = id === 8;
    if (id === 8) {
      const u = clamp01((t - 68.54) / 8);
      this.geeseV.position.set(0, 30 - 2 * u, 34 - 40 * u);
      this.geeseV.rotation.y = Math.PI; // flying north, away up the river
    }
    // ---- engine smoke: puffs trail behind both engines while the engines die ----
    for (const sm of this.smoke) {
      const vis = m.smoke > 0.05;
      sm.m.visible = vis;
      if (!vis) continue;
      const u = (t * 0.25 + sm.k) % 1, sz = 1.5 + u * 5;
      const ex = sm.side * 5.2, ez = m.plane[2] + 1.5 - u * 10; // trails behind (-z) and rises
      sm.m.position.set(m.plane[0] + ex, m.plane[1] - 1.5 + u * 4, ez);
      sm.m.scale.set(sz, sz, 1); sm.m.quaternion.copy(cam.quaternion);
      sm.mat.opacity = 0.7 * m.smoke * (1 - u) ** 1.1;
    }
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
