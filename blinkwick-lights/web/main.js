// Video 251 — dunia 3D inked 13 sub-lokasi, bean-head kartu, shader/bayangan upgrade penuh
// (shadow 4096 texel-snap, contact blob ganda, SSAO-lite AO, PBR+IBL prop hero, GI bounce+rim,
//  ACES, bloom threshold sumber cahaya, MSAA8, DOF per shot). Basis: engine-upgrade Soldier.
import * as THREE from './lib/three.module.js';
import * as T from './toon.js';
import * as P from './paint.js';
import { rick } from './rick.js';
import { SHOTS, TOTAL, SETX, shotAt, camAt, transAt, flightCam, dofFor, lightFor, actorsFor, worldFor, fxFor, heldFor, blinkDim } from './story.js';
const TT = { ...T, rick };
const W = 1080, H = 1920;
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;
const GRADE = { exposure: 1.04, acesMix: 0.72, warm: [1.045, 1.0, 0.94], bloom: 0.32, bloomThresh: 0.72, ao: 0.55 };
const scene = new THREE.Scene();
{ const gnd = new THREE.Mesh(new THREE.PlaneGeometry(1100, 90), new THREE.MeshStandardMaterial({ color: '#7fae56', roughness: 1 }));
  gnd.rotation.x = -Math.PI / 2; gnd.position.set(390, -0.03, 0); gnd.receiveShadow = true; scene.add(gnd); }
// Strip kota penghubung antar-set: jalan + trotoar + pohon/lampu sepanjang sumbu x.
// Terlihat saat kamera TERBANG antar-lokasi (frame tak pernah kosong hijau);
// di shot biasa strip ini di belakang kamera (z>8) jadi tak mengganggu framing.
{ const roadMat = new THREE.MeshStandardMaterial({ color: '#5c5148', roughness: 1 });
  const road = new THREE.Mesh(new THREE.PlaneGeometry(1100, 6.4), roadMat);
  road.rotation.x = -Math.PI / 2; road.position.set(390, -0.015, 9.6); road.receiveShadow = true; scene.add(road);
  const walkMat = new THREE.MeshStandardMaterial({ color: '#cbbfa8', roughness: 1 });
  const walk = new THREE.Mesh(new THREE.PlaneGeometry(1100, 2.2), walkMat);
  walk.rotation.x = -Math.PI / 2; walk.position.set(390, -0.01, 5.6); walk.receiveShadow = true; scene.add(walk);
  const dashMat = new THREE.MeshBasicMaterial({ color: '#f2e8c8' });
  const trunkMat = new THREE.MeshStandardMaterial({ color: '#6a4a32', roughness: 1 });
  const leafMat = new THREE.MeshStandardMaterial({ color: '#3f7a3a', roughness: 1 });
  const leaf2Mat = new THREE.MeshStandardMaterial({ color: '#5c9a42', roughness: 1 });
  const lampMat = new THREE.MeshStandardMaterial({ color: '#2e3238', roughness: 0.6, metalness: 0.6 });
  const bulbMat = new THREE.MeshBasicMaterial({ color: '#fff2c4' }); (window.__stripBulb = bulbMat);
  for (let x = -40; x <= 820; x += 8) {
    const dash = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.28), dashMat);
    dash.rotation.x = -Math.PI / 2; dash.position.set(x, 0.0, 9.6); scene.add(dash);
  }
  for (let x = -36; x <= 816; x += 12) {
    const h = 2.6 + ((x * 37) % 10) / 10;
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 1.4, 7), trunkMat);
    trunk.position.set(x, 0.7, 13.4); trunk.castShadow = true; scene.add(trunk);
    const crown = new THREE.Mesh(new THREE.ConeGeometry(1.25, h, 9), (x / 12) % 2 ? leafMat : leaf2Mat);
    crown.position.set(x, 1.4 + h / 2, 13.4); crown.castShadow = true; scene.add(crown);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 3.4, 7), lampMat);
    pole.position.set(x + 6, 1.7, 6.9); pole.castShadow = true; scene.add(pole);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), bulbMat);
    bulb.position.set(x + 6, 3.5, 6.9); scene.add(bulb);
  } }
const camera = new THREE.PerspectiveCamera(42, W / H, 0.08, 900);
const rx = (a) => a * Math.PI / 180;
const grad = (() => { const d = new Uint8Array([90, 90, 90, 255, 255, 255, 255, 255]); const t = new THREE.DataTexture(d, 2, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const toon = (opts) => new THREE.MeshToonMaterial({ gradientMap: grad, ...opts });
const texM = (c, a = 1, b = 1, color = '#ffffff') => toon({ map: P.tex(c, a, b), color });
const pbr = (opts) => new THREE.MeshStandardMaterial({ roughness: 0.42, metalness: 0.0, envMapIntensity: 0.9, ...opts });
const M = {
  grass: texM(P.grass(6), 26, 26), dirt: texM(P.dirt(7), 10, 10), plank: texM(P.planks(1), 8, 8),
  beam: texM(P.beam(2), 1, 2), stone: texM(P.stone(4), 2, 2), plaster: texM(P.plaster(8), 2, 2),
  plaster2: texM(P.plaster(18, 28), 2, 2), roof: texM(P.roof(9), 3, 3), marble: texM(P.marble(10), 1, 1),
  trunk: toon({ color: '#6a4a32' }), pine: toon({ color: '#3f7a3a' }), pineD: toon({ color: '#2e5c34' }),
  leaf: toon({ color: '#5c9a42' }), leaf2: toon({ color: '#7ab54e' }), bush: toon({ color: '#4e8a3c' }),
  hill: toon({ color: '#7aa64c' }), mount: toon({ color: '#8fa7b8' }), snow: toon({ color: '#f4f8fc' }),
  snowG: texM(P.plaster(21, 210), 20, 20, '#eef4fa'), asphalt: texM(P.dirt(17), 12, 12, '#8a8f96'),
  iron: pbr({ color: '#6a6864', roughness: 0.38, metalness: 0.88 }), steel: pbr({ color: '#c8ccd2', roughness: 0.25, metalness: 0.92 }),
  brass: pbr({ color: '#c49a58', roughness: 0.28, metalness: 0.92 }), gold: pbr({ color: '#e8bc4e', roughness: 0.24, metalness: 0.95, envMapIntensity: 1.3 }),
  chrome: pbr({ color: '#e8ecf2', roughness: 0.12, metalness: 0.95, envMapIntensity: 1.4 }),
  redMetal: pbr({ color: '#d92b2b', roughness: 0.3, metalness: 0.45, envMapIntensity: 1.1 }),
  window: pbr({ color: '#33404e', roughness: 0.12, metalness: 0.35, envMapIntensity: 1.4 }),
  glass: pbr({ color: '#cfe8f8', roughness: 0.06, metalness: 0.1, transparent: true, opacity: 0.32, envMapIntensity: 1.6 }),
  white: toon({ color: '#f6f2ea' }), cream: toon({ color: '#f2e2c4' }), black: toon({ color: '#24222a' }),
  red: toon({ color: '#c22e2e' }), darkRed: toon({ color: '#8e2222' }), teal: toon({ color: '#159a8c' }),
  wood: toon({ color: '#8a6238' }), woodD: toon({ color: '#5a3d22' }), paper: toon({ color: '#fdfaf2' }),
};
const emissive = (c, i = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i) });
const ndMat = new THREE.ShaderMaterial({
  vertexShader: `varying vec3 vN; varying float vD; void main(){ vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.); vD = -mv.z; gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `varying vec3 vN; varying float vD; void main(){ vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n; gl_FragColor = vec4(n*.5+.5, vD); }`,
  side: THREE.DoubleSide });
const cardNd = (map) => new THREE.ShaderMaterial({ uniforms: { map: { value: map } },
  vertexShader: `varying vec2 vUv; varying float vD; void main(){ vUv=uv; vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `uniform sampler2D map; varying vec2 vUv; varying float vD; void main(){ if(texture2D(map,vUv).a<.5) discard; gl_FragColor=vec4(0.,0.,0.,vD); }`,
  side: THREE.DoubleSide });
const add = (geo, mat, x = 0, y = 0, z = 0, parent = scene, opts = {}) => {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z);
  m.castShadow = opts.cast ?? true; m.receiveShadow = opts.recv ?? true; parent.add(m); return m; };
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const cyl = (r0, r1, h, s = 14) => new THREE.CylinderGeometry(r0, r1, h, s);
const sph = (r, a = 18, b = 14) => new THREE.SphereGeometry(r, a, b);
const tbox = (w, h, d, t = 2) => { const g = box(w, h, d), uv = g.attributes.uv;
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * dims[f][0] / t, uv.getY(i) * dims[f][1] / t); }
  return g; };
const grp = (parent, x = 0, y = 0, z = 0, ry = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g); return g; };
const ANIM = []; const anim = (fn) => ANIM.push(fn);
function textTex(lines, { w = 512, h = 256, bg = '#fdfaf2', fg = '#24222a', border = '#24222a' } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  if (border) { g.strokeStyle = border; g.lineWidth = 14; g.strokeRect(8, 8, w - 16, h - 16); }
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  const ls = Array.isArray(lines) ? lines : [lines];
  ls.forEach((ln, i) => { let fs = (h * 0.82) / ls.length; g.font = `900 ${fs}px Arial, sans-serif`;
    while (g.measureText(ln).width > w * 0.9 && fs > 10) { fs -= 4; g.font = `900 ${fs}px Arial, sans-serif`; }
    g.fillText(ln, w / 2, h * (i + 0.5) / ls.length + 2); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
const sign = (parent, lines, w, h, x, y, z, opts = {}) => {
  const m = add(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: textTex(lines, opts), side: THREE.DoubleSide }),
    x, y, z, parent, { cast: false }); if (opts.ry) m.rotation.y = opts.ry; return m; };
const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3() }, sunCol: { value: new THREE.Color() }, sunSize: { value: 0 } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(700, 32, 16), new THREE.ShaderMaterial({
  uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform vec3 top, hor, sunDir, sunCol; uniform float sunSize; varying vec3 vP;
    void main(){ float h = clamp(vP.y,0.,1.); vec3 c = mix(hor, top, pow(h, .55)); if(vP.y<0.) c = hor;
      float s = dot(normalize(vP), normalize(sunDir)); c += sunCol * (smoothstep(1.-sunSize, 1.-sunSize*.6, s) + .35*pow(max(s,0.), 24.)*step(.001,sunSize));
      gl_FragColor = vec4(c,1.); }` }));
sky.userData.sky = true; scene.add(sky);
const hemi = new THREE.HemisphereLight('#ffffff', '#ffffff', 1); scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffffff', 2); sun.castShadow = true;
sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -0.00018; sun.shadow.normalBias = 0.02; sun.shadow.radius = 3;
scene.add(sun); scene.add(sun.target);
const bounce = new THREE.DirectionalLight('#ffd9b0', 0.55); scene.add(bounce); scene.add(bounce.target);
const rim = new THREE.DirectionalLight('#cfe4ff', 1.15); scene.add(rim); scene.add(rim.target);
{ const es = new THREE.Scene();
  const dome = new THREE.Mesh(new THREE.SphereGeometry(10, 16, 12), new THREE.ShaderMaterial({ side: THREE.BackSide,
    vertexShader: 'varying vec3 vP; void main(){ vP=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'varying vec3 vP; void main(){ vec3 c = mix(vec3(.45,.32,.2), vec3(.35,.55,.85), smoothstep(-.4,.7,vP.y)); c += vec3(1.,.82,.55)*pow(max(dot(vP,normalize(vec3(.6,.55,.4))),0.),18.)*2.2; gl_FragColor=vec4(c,1.); }' }));
  es.add(dome);
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(es, 0.04).texture; pm.dispose(); }
scene.fog = new THREE.Fog('#ffffff', 40, 400);
const clouds = [];
{ const r = P.rng(90);
  for (let i = 0; i < 16; i++) {
    const c = document.createElement('canvas'); c.width = 600; c.height = 400; const pen = new T.Pen(c.getContext('2d')); pen.ol = 0;
    pen.g.translate(300, 200); pen.g.scale(1.4, 1.2); pen.g.translate(-300, -200); T.fxCloud(pen, i + 1);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.667), new THREE.MeshBasicMaterial({ map: P.tex(c), transparent: true, fog: false, depthWrite: false }));
    const a = r() * Math.PI * 2, d = 380 + r() * 160; m.position.set(390 + Math.cos(a) * d, 90 + r() * 90, Math.sin(a) * d); m.scale.setScalar(110 + r() * 90);
    m.userData.ndSkip = true; m.renderOrder = -1; scene.add(m); clouds.push(m); } }

// ---------- pembangun set umum ----------
const SETS = {};
function setGroup(name) { const g = grp(scene, SETX[name], 0, 0); SETS[name] = g; return g; }
function ground(g, mat, w = 46, d = 34, y = -0.02) {
  const m = add(new THREE.PlaneGeometry(w, d), mat, 0, y, -4, g, { cast: false }); m.rotation.x = -Math.PI / 2; return m; }
function tree(g, x, z, s = 1, pine = false, seed = 1) {
  const t = grp(g, x, 0, z); const r = P.rng(seed * 31 + 7);
  add(cyl(0.13 * s, 0.2 * s, 1.6 * s, 8), M.trunk, 0, 0.8 * s, 0, t);
  if (pine) { for (let i = 0; i < 3; i++) add(new THREE.ConeGeometry((1.25 - i * 0.3) * s, 1.7 * s, 10), i % 2 ? M.pine : M.pineD, 0, (1.9 + i * 0.95) * s, 0, t); }
  else { for (let i = 0; i < 4; i++) { const b = add(sph((0.95 - i * 0.13) * s, 14, 10), i % 2 ? M.leaf : M.leaf2,
      (r() - 0.5) * 0.9 * s, (2.3 + i * 0.55) * s, (r() - 0.5) * 0.9 * s, t); b.scale.y = 0.85; } }
  anim((W2, f) => { t.rotation.z = Math.sin(f * 0.02 + seed * 2.3) * 0.012; });
  return t; }
function bush(g, x, z, s = 1) { const b = add(sph(0.55 * s, 14, 10), M.bush, x, 0.34 * s, z, g); b.scale.set(1.25, 0.75, 1);
  const b2 = add(sph(0.4 * s, 12, 9), M.leaf2, x + 0.45 * s, 0.28 * s, z + 0.15, g); b2.scale.y = 0.75; }
function rock(g, x, z, s = 1) { const r = add(new THREE.DodecahedronGeometry(0.42 * s, 0), M.stone, x, 0.2 * s, z, g);
  r.scale.y = 0.65; r.rotation.set(s, s * 2, 0); }
function grassTufts(g, n, seed, area = 9, zc = 0, snow = false) {
  const r = P.rng(seed); const geo = new THREE.ConeGeometry(0.09, 0.42, 5);
  const mat = snow ? M.snow : M.leaf2;
  for (let i = 0; i < n; i++) { const x = (r() - 0.5) * area * 2, z = zc + (r() - 0.5) * 9;
    if (Math.abs(x) < 2.2 && Math.abs(z) < 1.6) continue;
    if (Math.abs(x) < 1.85 && z > -0.5 && z < 5.6) continue;
    const t = add(geo, mat, x, 0.18, z, g, { cast: false }); t.rotation.z = (r() - 0.5) * 0.35; t.scale.setScalar(0.7 + r() * 0.9); } }
function fence(g, x0, x1, z, col = M.white) {
  for (let x = x0; x <= x1; x += 0.42) { add(box(0.11, 0.95, 0.05), col, x, 0.48, z, g);
    const tip = add(new THREE.ConeGeometry(0.085, 0.16, 4), col, x, 1.02, z, g); tip.rotation.y = Math.PI / 4; }
  add(box(x1 - x0 + 0.3, 0.09, 0.04), col, (x0 + x1) / 2, 0.72, z - 0.04, g);
  add(box(x1 - x0 + 0.3, 0.09, 0.04), col, (x0 + x1) / 2, 0.32, z - 0.04, g); }
function lampPost(g, x, z, lit = false) {
  add(cyl(0.05, 0.07, 3.4, 8), M.iron, x, 1.7, z, g);
  add(sph(0.17, 14, 10), lit ? emissive('#ffe2a8', 1.5) : M.glass, x, 3.55, z, g, { cast: false });
  add(new THREE.ConeGeometry(0.3, 0.25, 10), M.black, x, 3.8, z, g); }
function bgBuilding(g, x, z, w, h, d, mat, winCol = '#ffe2a8', litRatio = 0.4, seed = 1) {
  const b = grp(g, x, 0, z); add(tbox(w, h, d, 2.4), mat, 0, h / 2, 0, b);
  add(box(w + 0.3, 0.3, d + 0.3), M.woodD, 0, h + 0.12, 0, b);
  const r = P.rng(seed * 17 + 3);
  const cols = Math.max(2, Math.floor(w / 1.1)), rows = Math.max(2, Math.floor(h / 1.5));
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    const lit = r() < litRatio;
    add(box(0.62, 0.85, 0.06), lit ? emissive(winCol, 1.05) : M.window,
      -w / 2 + (i + 0.5) * w / cols, 1 + j * (h - 1.4) / Math.max(1, rows - 1), d / 2 + 0.03, b, { cast: false }); }
  return b; }
function mountains(g, seed = 1, snowCap = true, zBase = -26) {
  const r = P.rng(seed);
  for (let i = 0; i < 7; i++) { const x = -30 + i * 10 + (r() - 0.5) * 5, h = 9 + r() * 9, rad = 7 + r() * 6;
    add(new THREE.ConeGeometry(rad, h, 7), M.mount, x, h / 2 - 0.5, zBase - r() * 10, g, { cast: false });
    if (snowCap) add(new THREE.ConeGeometry(rad * 0.36, h * 0.36, 7), M.snow, x, h * 0.82 - 0.5, zBase - r() * 10, g, { cast: false }); } }
function interior(g, wallMat, floorMat, w = 17, hgt = 6.4) {
  const fl = add(new THREE.PlaneGeometry(w, 15), floorMat, 0, -0.01, -1, g, { cast: false }); fl.rotation.x = -Math.PI / 2;
  add(tbox(w, hgt, 0.3, 2.4), wallMat, 0, hgt / 2, -4.6, g, { cast: false });
  add(tbox(0.3, hgt, 12, 2.4), wallMat, -w / 2, hgt / 2, 0.5, g, { cast: false });
  add(tbox(0.3, hgt, 12, 2.4), wallMat, w / 2, hgt / 2, 0.5, g, { cast: false });
  add(box(w, 0.25, 0.35), M.woodD, 0, hgt - 0.1, -4.55, g, { cast: false });
  // jendela bercahaya di dinding belakang
  for (const wx of [-4.6, 4.6]) { add(box(1.9, 2.5, 0.1), M.woodD, wx, 3.5, -4.42, g, { cast: false });
    add(box(1.65, 2.25, 0.06), emissive('#ffe9c0', 0.95), wx, 3.5, -4.38, g, { cast: false });
    add(box(0.07, 2.25, 0.08), M.woodD, wx, 3.5, -4.35, g, { cast: false });
    add(box(1.65, 0.07, 0.08), M.woodD, wx, 3.5, -4.35, g, { cast: false }); }
  const rug = add(cyl(1.95, 1.95, 0.03, 28), toon({ color: '#b8564e' }), 0, 0.015, 0.6, g, { cast: false }); rug.scale.z = 0.72;
  add(cyl(1.6, 1.6, 0.035, 28), toon({ color: '#e0c090' }), 0, 0.02, 0.6, g, { cast: false }).scale.z = 0.72; }
function table(g, x, z, w = 2.2, d = 1.0, h = 0.82, mat = M.wood) {
  const t = grp(g, x, 0, z); add(tbox(w, 0.09, d, 1.2), mat, 0, h, 0, t);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(box(0.09, h, 0.09), M.woodD, sx * (w / 2 - 0.12), h / 2, sz * (d / 2 - 0.12), t);
  return t; }
function chair(g, x, z, ry = 0, mat = M.wood) {
  const c = grp(g, x, 0, z, ry); add(box(0.55, 0.07, 0.52), mat, 0, 0.52, 0, c);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(box(0.06, 0.52, 0.06), M.woodD, sx * 0.23, 0.26, sz * 0.21, c);
  add(box(0.55, 0.62, 0.06), mat, 0, 0.92, -0.24, c); return c; }

// ---------- prop besar realistis ----------
// ---------- prop realistis (ref-photos: streetlamp/glasses/main-street/car) ----------
const lampBulbs = [], lampGlows = [], starMats = [];
function streetLamp(g, x, z, s = 1) { // tiang besi hitam, lantern kaca pane, cap kerucut (ref streetlamp.jpg)
  const t = grp(g, x, 0, z); t.scale.setScalar(s);
  add(cyl(0.16, 0.22, 0.35, 12), M.iron, 0, 0.17, 0, t);
  add(cyl(0.045, 0.07, 3.1, 10), M.iron, 0, 1.85, 0, t);
  add(new THREE.TorusGeometry(0.09, 0.025, 8, 16), M.iron, 0, 2.5, 0, t).rotation.x = Math.PI / 2;
  const bulbMat = emissive('#ffd98a', 1.55);
  const bulb = add(sph(0.19, 18, 14), bulbMat, 0, 3.62, 0, t, { cast: false }); bulb.scale.y = 1.18;
  lampBulbs.push(bulbMat);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4;
    add(box(0.035, 0.52, 0.035), M.iron, Math.cos(a) * 0.21, 3.62, Math.sin(a) * 0.21, t); }
  add(cyl(0.24, 0.24, 0.05, 12), M.iron, 0, 3.34, 0, t);
  add(new THREE.ConeGeometry(0.36, 0.3, 12), M.black, 0, 4.02, 0, t);
  add(sph(0.055, 10, 8), M.brass, 0, 4.22, 0, t);
  const glowMat = new THREE.MeshBasicMaterial({ map: P.tex(P.radial('255,205,120', 0.55)), transparent: true, depthWrite: false, fog: true });
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.7), glowMat);
  glow.position.set(0, 3.62, 0.06); glow.userData.ndSkip = true; glow.renderOrder = 3; t.add(glow);
  lampGlows.push(glowMat);
  anim((W2, f) => { glow.quaternion.copy(camera.quaternion); });
  return t;
}
function glassesProp(scale = 1, flap = false) { // kacamata bulat hitam + mata lukis terbuka (ref glasses.jpg)
  const g = new THREE.Group();
  for (const s of [-1, 1]) {
    const rim = add(new THREE.TorusGeometry(0.17, 0.028, 10, 28), M.black, s * 0.19, 0, 0, g);
    const lens = add(new THREE.CircleGeometry(0.155, 28), emissive('#ffffff', 0.92), s * 0.19, 0, -0.012, g, { cast: false });
    add(sph(0.055, 14, 10), M.black, s * 0.19, 0.01, 0.012, g, { cast: false }).scale.z = 0.35;
    add(sph(0.018, 8, 6), M.white, s * 0.19 - 0.02, 0.045, 0.03, g, { cast: false });
    const temple = add(box(0.03, 0.03, 0.42), M.black, s * 0.37, 0.05, -0.2, g); temple.rotation.y = s * 0.12;
    if (flap) { const lid = add(new THREE.CircleGeometry(0.155, 28, 0, Math.PI), toon({ color: '#f2c14e' }), s * 0.19, 0.02, 0.02, g, { cast: false });
      anim((W2, f) => { lid.scale.y = 0.25 + 0.75 * Math.abs(Math.sin(f * 0.045)); }); }
  }
  add(box(0.09, 0.035, 0.035), M.black, 0, 0.06, 0, g);
  g.scale.setScalar(scale); return g;
}
function breadProp() {
  const g = new THREE.Group();
  const b = add(sph(0.3, 22, 16), pbr({ color: '#c98d4e', roughness: 0.65 }), 0, 0, 0, g); b.scale.set(1.35, 0.72, 0.8);
  for (let i = -1; i <= 1; i++) { const cut = add(box(0.05, 0.03, 0.3), toon({ color: '#f2e2c4' }), i * 0.17, 0.19, 0, g, { cast: false }); cut.rotation.z = 0.5; }
  return g;
}
function coinProp() {
  const g = new THREE.Group();
  const c = add(cyl(0.24, 0.24, 0.05, 28), M.gold, 0, 0, 0, g); c.rotation.x = Math.PI / 2;
  const inner = add(new THREE.TorusGeometry(0.16, 0.02, 8, 28), M.brass, 0, 0, 0.03, g, { cast: false });
  sign(g, ['★'], 0.22, 0.22, 0, 0, 0.035, { bg: '#e8bc4e', fg: '#8a5a10', border: null });
  return g;
}
function brushProp() {
  const g = new THREE.Group();
  add(cyl(0.025, 0.032, 0.5, 10), M.wood, 0, -0.1, 0, g);
  add(cyl(0.04, 0.04, 0.1, 12), M.chrome, 0, 0.2, 0, g);
  const tip = add(new THREE.ConeGeometry(0.045, 0.16, 12), toon({ color: '#24222a' }), 0, 0.33, 0, g);
  g.rotation.z = -0.35; return g;
}
function carProp(g, x, z, ry, col = '#b8282b') { // sedan merah: bodi, kabin, kaca, roda+hubcap, lampu (ref car.jpg)
  const t = grp(g, x, 0, z, ry);
  const bodyMat = pbr({ color: col, roughness: 0.22, metalness: 0.35, envMapIntensity: 1.25 });
  const body = add(tbox(3.9, 0.62, 1.72, 2), bodyMat, 0, 0.62, 0, t); body.scale.y = 1;
  add(tbox(2.0, 0.58, 1.58, 2), bodyMat, -0.15, 1.18, 0, t);
  add(box(1.86, 0.44, 1.62), M.window, -0.15, 1.2, 0, t);
  add(box(0.5, 0.1, 1.74), M.chrome, 2.02, 0.42, 0, t); add(box(0.5, 0.1, 1.74), M.chrome, -2.02, 0.42, 0, t);
  for (const sx of [-1.35, 1.35]) for (const sz of [-0.82, 0.82]) {
    const w = add(cyl(0.37, 0.37, 0.26, 22), M.black, sx, 0.37, sz, t); w.rotation.x = Math.PI / 2;
    const hub = add(cyl(0.17, 0.17, 0.28, 16), M.chrome, sx, 0.37, sz, t); hub.rotation.x = Math.PI / 2; }
  for (const sz of [-0.58, 0.58]) { add(sph(0.11, 14, 10), emissive('#ffe9b0', 1.4), 1.97, 0.72, sz, t, { cast: false });
    add(box(0.06, 0.12, 0.3), emissive('#ff4a3c', 0.9), -1.97, 0.72, sz, t, { cast: false }); }
  add(box(0.7, 0.16, 0.05), M.white, 2.28, 0.42, 0, t);
  return t;
}
function shopHouse(g, x, z, w, h, wallMat, signText, signBg, awnCol, seed = 1) {
  const t = grp(g, x, 0, z);
  add(tbox(w, h, 3.2, 2.2), wallMat, 0, h / 2, -1.6, t);
  const roof = add(new THREE.ConeGeometry(w * 0.72, 1.5, 4), M.roof, 0, h + 0.72, -1.6, t);
  roof.rotation.y = Math.PI / 4; roof.scale.set(1, 1, 0.62);
  add(box(w * 0.86, 1.7, 0.12), emissive('#ffdf9e', 0.95), 0, 1.15, 0.06, t, { cast: false });
  for (let i = -2; i <= 2; i++) add(box(0.09, 1.7, 0.16), M.woodD, i * w * 0.19, 1.15, 0.1, t);
  add(box(w * 0.9, 0.12, 0.18), M.woodD, 0, 2.02, 0.1, t); add(box(w * 0.9, 0.12, 0.18), M.woodD, 0, 0.28, 0.1, t);
  const awn = grp(t, 0, 2.35, 0.55); awn.rotation.x = 0.42;
  for (let i = 0; i < 8; i++) add(box(w * 0.92 / 8, 0.05, 1.25), toon({ color: i % 2 ? '#f6f3ee' : awnCol }), -w * 0.4 + i * w * 0.115, 0, 0, awn);
  sign(t, [signText], w * 0.8, 0.62, 0, h - 0.55, 0.08, { bg: signBg, fg: '#ffffff', border: '#f2c14e' });
  const r = P.rng(seed * 17 + 3);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) {
    const lit = r() > 0.35;
    add(box(0.55, 0.75, 0.1), lit ? emissive('#ffe2a8', 0.9) : M.window, -w * 0.3 + i * w * 0.3, 3.1 + j * 1.25, 0.05, t, { cast: false });
    add(box(0.65, 0.08, 0.14), M.white, -w * 0.3 + i * w * 0.3, 3.52 + j * 1.25, 0.06, t); }
  add(box(0.85, 1.9, 0.14), M.woodD, w * 0.32, 0.95, 0.08, t);
  add(sph(0.05, 10, 8), M.brass, w * 0.32 - 0.3, 0.95, 0.18, t);
  return t;
}
function stars(g, n = 160, seed = 7) {
  const r = P.rng(seed), pos = [];
  for (let i = 0; i < n; i++) pos.push((r() - 0.5) * 70, 9 + r() * 26, -18 - r() * 30);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({ color: '#ffffff', size: 0.16, transparent: true, opacity: 0.85, fog: false });
  const pts = new THREE.Points(geo, mat); pts.userData.ndSkip = true; g.add(pts); starMats.push(mat);
  const moon = add(sph(1.5, 24, 18), emissive('#f6f0dc', 1.05), 13, 15, -34, g, { cast: false });
  add(sph(0.3, 12, 10), toon({ color: '#ddd4bc' }), 12.5, 15.4, -32.7, g, { cast: false });
  return pts;
}
function streetBase(g, seed = 1) {
  ground(g, texM(P.dirt(31), 14, 14, '#7a7f8c'), 60, 40);
  const road = add(new THREE.PlaneGeometry(60, 5.6), texM(P.dirt(17), 16, 3, '#5c6068'), 0, 0.0, 4.6, g, { cast: false });
  road.rotation.x = -Math.PI / 2;
  const walk = add(new THREE.PlaneGeometry(60, 3.4), texM(P.stone(4), 18, 2, '#cbbfa8'), 0, 0.01, 0.6, g, { cast: false });
  walk.rotation.x = -Math.PI / 2;
  for (let x = -14; x <= 14; x += 2.8) { const d = add(new THREE.PlaneGeometry(1.5, 0.22), emissive('#f2e8c8', 0.7), x, 0.02, 4.6, g, { cast: false }); d.rotation.x = -Math.PI / 2; }
  stars(g, 170, seed);
}

// ---------- 7 sub-lokasi ----------
function buildStreet() {
  const g = setGroup('street'); streetBase(g, 11);
  shopHouse(g, -4.6, -3.4, 4.6, 6.2, texM(P.plaster(8), 2, 2, '#e8b8a0'), 'BLINKWICK', '#5a3a6e', '#b8282b', 1);
  shopHouse(g, 0.2, -3.8, 4.8, 7.0, texM(P.plaster(18, 28), 2, 2, '#a8c8e0'), 'HOTEL MOON', '#2e4a6e', '#2e5aa8', 2);
  shopHouse(g, 5.0, -3.4, 4.4, 5.8, texM(P.plaster(8), 2, 2, '#f2d8a0'), 'CAFE LUX', '#7a3a1e', '#e8762b', 3);
  streetLamp(g, -1.05, -0.7, 0.92); streetLamp(g, 0.98, -0.75, 0.88); streetLamp(g, -6.4, 0.6, 0.95); streetLamp(g, 6.6, 0.4, 0.95);
  tree(g, -7.6, -1.2, 1.15, false, 4); tree(g, 7.8, -1.4, 1.05, true, 5); bush(g, -3.4, -1.8, 1); bush(g, 3.6, -1.9, 0.9);
  carProp(g, -5.4, 5.2, 0.06, '#2e5aa8'); carProp(g, 6.2, 5.6, Math.PI + 0.04, '#b8282b');
  sign(g, ['NO BLINKING', 'AFTER DARK!'], 1.7, 1.05, 3.3, 1.55, -0.9, { bg: '#f2c14e', fg: '#24222a' });
  add(cyl(0.04, 0.05, 1.6, 8), M.iron, 3.3, 0.8, -0.95, g);
}
function buildBakery() {
  const g = setGroup('bakery'); streetBase(g, 22);
  shopHouse(g, -0.4, -3.6, 6.4, 6.4, texM(P.plaster(8), 2, 2, '#f2cf9e'), 'BAKERY', '#8a4a1e', '#e8762b', 6);
  shopHouse(g, -6.2, -3.2, 4.2, 5.6, texM(P.plaster(18, 28), 2, 2, '#b8d8b0'), 'MILK', '#3f6a3a', '#4f9a5c', 7);
  shopHouse(g, 5.6, -3.2, 4.2, 6.0, texM(P.plaster(8), 2, 2, '#e0a8c0'), 'BOOKS', '#6e2e4a', '#e86a9a', 8);
  streetLamp(g, -2.4, 0.8, 1.05); streetLamp(g, 2.7, 0.7, 0.98);
  table(g, 1.9, -0.7, 2.0, 0.95, 0.85);
  for (let i = 0; i < 5; i++) { const b = breadProp(); b.position.set(1.25 + i * 0.34, 1.02, -0.7 + (i % 2) * 0.22); b.scale.setScalar(0.62); g.add(b); }
  for (let i = 0; i < 3; i++) add(cyl(0.3, 0.24, 0.55, 12), toon({ color: '#c98d5a' }), -2.6 + i * 0.75, 0.28, -1.1, g);
  tree(g, 7.4, -1.0, 1.1, false, 9); bush(g, -4.4, -1.6, 1); bush(g, 4.6, -1.7, 0.85);
  sign(g, ['FRESH AT 4AM'], 1.9, 0.6, -2.2, 1.7, -0.6, { bg: '#fdfaf2', fg: '#8a4a1e' });
}
function buildFountain() {
  const g = setGroup('fountain'); streetBase(g, 33);
  shopHouse(g, -5.2, -4.2, 4.6, 6.6, texM(P.plaster(18, 28), 2, 2, '#c0b0e0'), 'TOYS', '#4a3a7a', '#7a5fd0', 10);
  shopHouse(g, 0, -4.6, 5.0, 7.4, texM(P.plaster(8), 2, 2, '#f2e2b8'), 'MARKET', '#7a5a1e', '#f2c14e', 11);
  shopHouse(g, 5.2, -4.2, 4.6, 6.2, texM(P.plaster(8), 2, 2, '#a0d0d8'), 'FISH', '#1e5a6e', '#3fa8d8', 12);
  const basin = add(cyl(2.3, 2.5, 0.65, 28), M.stone, 0, 0.33, -1.7, g);
  const water = add(cyl(2.05, 2.05, 0.1, 28), pbr({ color: '#3fa8d8', roughness: 0.08, metalness: 0.1, envMapIntensity: 1.6 }), 0, 0.62, -1.7, g, { cast: false });
  add(cyl(0.22, 0.34, 1.7, 14), M.stone, 0, 1.3, -1.7, g);
  add(cyl(0.85, 0.6, 0.28, 20), M.stone, 0, 2.2, -1.7, g);
  const jet = add(new THREE.ConeGeometry(0.3, 1.15, 14), pbr({ color: '#bfe8ff', roughness: 0.05, transparent: true, opacity: 0.75 }), 0, 2.85, -1.7, g, { cast: false });
  jet.userData.ndSkip = true;
  anim((W2, f) => { jet.scale.y = 1 + Math.sin(f * 0.22) * 0.1; water.position.y = 0.62 + Math.sin(f * 0.09) * 0.012; });
  streetLamp(g, -3.1, 0.9, 1.02); streetLamp(g, 3.1, 0.9, 1.02); streetLamp(g, -6.8, -0.6, 0.92); streetLamp(g, 6.8, -0.6, 0.92);
  // kios Milo: tenda bergaris + meja kacamata
  const stall = grp(g, -2.7, 0, 0.4);
  for (const [px, pz] of [[-1.1, -0.6], [1.1, -0.6], [-1.1, 0.6], [1.1, 0.6]]) add(cyl(0.045, 0.045, 2.3, 8), M.woodD, px, 1.15, pz, stall);
  const canopy = grp(stall, 0, 2.42, 0); canopy.rotation.x = 0.3;
  for (let i = 0; i < 8; i++) add(box(0.34, 0.05, 1.7), toon({ color: i % 2 ? '#f6f3ee' : '#159a8c' }), -1.19 + i * 0.34, 0, 0, canopy);
  table(stall, 0, 0.25, 2.3, 0.9, 0.85);
  for (let i = 0; i < 6; i++) { const gl = glassesProp(0.85); gl.position.set(-0.85 + (i % 3) * 0.85, 1.06, 0.05 + Math.floor(i / 3) * 0.42); stall.add(gl); }
  sign(stall, ['ANTI-BLINK', 'GLASSES!'], 1.9, 0.95, 0, 1.95, 0.78, { bg: '#159a8c', fg: '#ffffff', border: '#f2c14e' });
  carProp(g, 5.8, 5.4, Math.PI, '#f2c14e');
  tree(g, -7.8, -1.6, 1.1, true, 13); tree(g, 7.9, -1.8, 1.0, false, 14);
}
function buildWorkshop() {
  const g = setGroup('workshop');
  interior(g, texM(P.plaster(8), 3, 2, '#e8d8bc'), texM(P.planks(1), 8, 8), 17, 6.4);
  for (let i = 0; i < 3; i++) {
    table(g, -3.4 + i * 3.4, -0.9, 2.9, 1.15, 0.88);
    for (let j = 0; j < 5; j++) { const gl = glassesProp(0.95); gl.position.set(-4.4 + i * 3.4 + j * 0.52, 1.14, -0.9 + (j % 2) * 0.3); g.add(gl); }
    const lampArm = add(cyl(0.03, 0.03, 1.15, 8), M.iron, -3.4 + i * 3.4, 2.15, -1.5, g); lampArm.rotation.z = 0.5;
    add(new THREE.ConeGeometry(0.3, 0.32, 14), toon({ color: '#2e7a5c' }), -3.15 + i * 3.4, 2.55, -1.5, g);
    const bulbMat = emissive('#ffe2a8', 1.4); lampBulbs.push(bulbMat);
    add(sph(0.11, 14, 10), bulbMat, -3.15 + i * 3.4, 2.38, -1.5, g, { cast: false });
  }
  sign(g, ['EYES PAINTED', 'ALL NIGHT'], 3.4, 1.5, 0, 4.3, -3.9, { bg: '#159a8c', fg: '#ffffff', border: '#f2c14e' });
  for (let i = 0; i < 6; i++) add(box(0.72, 0.52, 0.55), toon({ color: ['#c98d5a', '#a87c4e', '#d8a86a'][i % 3] }), -5.6 + (i % 3) * 0.85, 0.27 + Math.floor(i / 3) * 0.55, 1.6, g);
  for (let i = 0; i < 5; i++) { const gl = glassesProp(1.15); gl.position.set(4.6, 1.1 + i * 0.62, -2.6); g.add(gl); }
  add(box(0.12, 3.6, 0.5), M.woodD, 4.6, 1.8, -2.75, g);
  chair(g, -1.6, 0.6, 0.4); chair(g, 1.8, 0.5, -0.5);
}
function buildShop() {
  const g = setGroup('shop'); streetBase(g, 44);
  shopHouse(g, 0, -3.8, 6.8, 7.2, texM(P.plaster(8), 2, 2, '#bfe0dc'), 'NO-BLINK OPTICS', '#0f6a5e', '#159a8c', 15);
  shopHouse(g, -6.4, -3.4, 4.4, 6.0, texM(P.plaster(18, 28), 2, 2, '#f2c8a8'), 'SHOES', '#7a3a1e', '#c0453e', 16);
  shopHouse(g, 6.4, -3.4, 4.4, 6.4, texM(P.plaster(8), 2, 2, '#d8c8f0'), 'CLOCKS', '#4a3a7a', '#7a5fd0', 17);
  const big = glassesProp(3.4, true); big.position.set(0, 5.1, -3.2); g.add(big);
  anim((W2, f) => { big.position.y = 5.1 + Math.sin(f * 0.05) * 0.09; big.rotation.y = Math.sin(f * 0.03) * 0.14; });
  streetLamp(g, -2.8, 0.9, 1.05); streetLamp(g, 2.8, 0.9, 1.05);
  for (let i = 0; i < 4; i++) { const gl = glassesProp(1.0); gl.position.set(-1.8 + i * 1.2, 1.15, -0.55); g.add(gl); }
  table(g, 0, -0.55, 4.6, 0.9, 0.85);
  sign(g, ['OPEN ALL NIGHT', 'EYES GUARANTEED'], 2.6, 1.2, 3.9, 1.8, -0.8, { bg: '#f2c14e', fg: '#24222a' });
  add(cyl(0.04, 0.05, 1.8, 8), M.iron, 3.9, 0.9, -0.85, g);
  tree(g, -8.0, -1.2, 1.05, false, 18); bush(g, 5.0, -1.8, 0.95);
}
function buildTownhall() {
  const g = setGroup('townhall'); streetBase(g, 55);
  const t = grp(g, 0, 0, -4.4);
  add(tbox(9.5, 6.8, 3.6, 2.4), texM(P.stone(4), 3, 2, '#e8ddc8'), 0, 3.4, -1.8, t);
  const roof = add(new THREE.ConeGeometry(6.4, 2.4, 4), toon({ color: '#5a3a6e' }), 0, 8.0, -1.8, t);
  roof.rotation.y = Math.PI / 4; roof.scale.set(1.15, 1, 0.55);
  add(box(1.5, 2.6, 1.5), texM(P.stone(4), 1, 2, '#f2e8d4'), 0, 8.6, -1.8, t);
  add(new THREE.ConeGeometry(1.25, 1.7, 4), toon({ color: '#5a3a6e' }), 0, 10.7, -1.8, t).rotation.y = Math.PI / 4;
  const clock = add(cyl(0.62, 0.62, 0.12, 28), emissive('#fdfaf2', 0.95), 0, 8.7, -0.98, t, { cast: false }); clock.rotation.x = Math.PI / 2;
  add(box(0.07, 0.45, 0.05), M.black, 0, 8.82, -0.9, t); const hand = add(box(0.06, 0.38, 0.05), M.black, 0.14, 8.62, -0.9, t); hand.rotation.z = -1.1;
  for (let i = -3; i <= 3; i++) { add(cyl(0.24, 0.28, 4.6, 14), M.white, i * 1.35, 2.3, 0.35, t);
    add(box(0.66, 0.3, 0.66), M.white, i * 1.35, 4.75, 0.35, t); }
  add(box(10.2, 0.55, 1.5), M.white, 0, 5.15, 0.3, t);
  sign(t, ['BLINKWICK TOWN HALL'], 6.4, 0.85, 0, 5.95, 0.15, { bg: '#5a3a6e', fg: '#f2c14e', border: '#f2c14e' });
  for (let i = 0; i < 4; i++) add(box(8.6 - i * 0.7, 0.24, 0.85), M.stone, 0, 0.12 + i * 0.24, 1.5 - i * 0.42, t);
  add(box(1.5, 2.7, 0.16), M.woodD, 0, 1.55, 0.12, t);
  for (const sx of [-3.4, 3.4]) { const pole = add(cyl(0.035, 0.035, 3.4, 8), M.iron, sx, 6.4, 0.5, t);
    const flag = add(box(1.25, 0.72, 0.04), toon({ color: sx < 0 ? '#f2c14e' : '#159a8c' }), sx + 0.64, 7.65, 0.5, t);
    anim((W2, f) => { flag.rotation.y = Math.sin(f * 0.09 + sx) * 0.22; }); }
  streetLamp(g, -3.2, 0.9, 1.05); streetLamp(g, 3.2, 0.9, 1.05);
  for (let i = 0; i < 5; i++) add(box(0.62, 0.42, 0.5), toon({ color: '#c98d5a' }), 3.4 + (i % 3) * 0.7, 0.21 + Math.floor(i / 3) * 0.44, 1.9, g);
  tree(g, -7.6, -1.4, 1.15, true, 19); tree(g, 7.6, -1.4, 1.1, false, 20);
}
function buildFestival() {
  const g = setGroup('festival'); streetBase(g, 66);
  shopHouse(g, -5.6, -4.4, 4.8, 6.8, texM(P.plaster(8), 2, 2, '#e8b8d8'), 'LANTERNS', '#7a2e5a', '#e86a9a', 21);
  shopHouse(g, 0, -4.8, 5.4, 7.6, texM(P.plaster(18, 28), 2, 2, '#f2e0b0'), 'FESTIVAL', '#8a5a10', '#f2c14e', 22);
  shopHouse(g, 5.6, -4.4, 4.8, 6.4, texM(P.plaster(8), 2, 2, '#b0d8e8'), 'MUSIC', '#1e4a6e', '#3fa8d8', 23);
  streetLamp(g, -3.0, 0.9, 1.08); streetLamp(g, 3.0, 0.9, 1.08); streetLamp(g, -7.0, -0.4, 0.95); streetLamp(g, 7.0, -0.4, 0.95);
  // string lanterns melengkung antar tiang
  const cols = ['#ff6a5c', '#f2c14e', '#3fa8d8', '#4f9a5c', '#e86a9a'];
  for (const [z0, y0] of [[-1.2, 5.0], [1.4, 5.5]]) {
    for (let i = 0; i <= 22; i++) { const x = -8 + i * (16 / 22), y = y0 - Math.sin(i / 22 * Math.PI) * 0.85;
      const mat = emissive(cols[i % 5], 1.25); lampBulbs.push(mat);
      const s = add(sph(0.17, 14, 10), mat, x, y, z0, g, { cast: false }); s.scale.y = 1.2; } }
  // panggung band + drum/tuba sederhana realistis
  add(box(5.6, 0.55, 2.6), M.plank, 0, 0.28, -2.6, g);
  add(box(5.6, 0.18, 2.6), toon({ color: '#b8282b' }), 0, 0.62, -2.6, g);
  const drum = add(cyl(0.55, 0.55, 0.5, 22), toon({ color: '#f6f3ee' }), 1.7, 1.0, -2.7, g); drum.rotation.x = Math.PI / 2;
  add(new THREE.TorusGeometry(0.55, 0.045, 8, 28), M.red, 1.7, 1.0, -2.42, g);
  const tuba = grp(g, -1.8, 1.15, -2.7);
  add(new THREE.TorusGeometry(0.42, 0.09, 10, 26), M.brass, 0, 0, 0, tuba);
  add(new THREE.ConeGeometry(0.34, 0.55, 18), M.brass, 0.1, 0.62, 0, tuba);
  sign(g, ['LANTERN FESTIVAL'], 4.6, 0.95, 0, 4.55, -3.1, { bg: '#7a2e5a', fg: '#f2c14e', border: '#f2c14e' });
  tree(g, -8.4, -1.8, 1.1, false, 24); tree(g, 8.4, -1.8, 1.05, true, 25);
}
buildStreet(); buildBakery(); buildFountain(); buildWorkshop(); buildShop(); buildTownhall(); buildFestival();

// ---------- benda di tangan (grip 3D menutup mitten) ----------
const HELD_PROPS = { glasses: () => glassesProp(0.88), bread: () => breadProp(), coin: () => coinProp(), brush: () => brushProp() };
const heldObjs = {};
for (const [name, make] of Object.entries(HELD_PROPS)) { const o = make(); o.visible = false; scene.add(o); heldObjs[name] = o; }
function placeHeld(obj, info, f) {
  const yaw = Math.atan2(camera.position.x - info.x, camera.position.z - info.z);
  const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
  const toCam = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw));
  const s = info.s || 1;
  obj.position.set(info.x, info.ground, info.z)
    .addScaledVector(right, info.side * (info.hx + 0.06) * s)
    .addScaledVector(toCam, 0.2 * s);
  obj.position.y += info.hy * s + Math.abs(Math.sin(f * 0.09)) * 0.018;
  // serah-terima terlihat: benda meluncur dari pihak lawan ke tangan pemegang di awal shot tukar
  const S = shotAt(f), TRADE = ['fishpen','knob','yahk','studio','phoenix','globe','mayor','treasure'];
  if (TRADE.includes(S.id)) { const lt = (f - S.a) / 30, k = Math.min(1, lt / 0.85), e = 1 - Math.pow(1 - k, 3);
    obj.position.addScaledVector(right, (1 - e) * 1.25 * s);
    obj.position.y += Math.sin(e * Math.PI) * 0.28 * s; }
  obj.rotation.set(0, yaw, Math.sin(f * 0.05) * 0.07);
  obj.visible = true;
}

// ---------- cards ----------
const CW = 1200, CH = 2000, CM = 2.25;
const cardGeo = new THREE.PlaneGeometry(CM * 0.6, CM); cardGeo.translate(0, CM / 2 - CM * 0.025, 0);
const blobTex = P.tex(P.radial('16,10,24', 0.78)); const blobCoreTex = P.tex(P.radial('10,6,16', 0.85));
class Card {
  constructor() {
    this.c = document.createElement('canvas'); this.c.width = CW; this.c.height = CH; this.g = this.c.getContext('2d');
    this.t = new THREE.CanvasTexture(this.c); this.t.colorSpace = THREE.SRGBColorSpace; this.t.anisotropy = 4;
    this.mat = new THREE.MeshBasicMaterial({ map: this.t, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide, fog: true });
    this.mesh = new THREE.Mesh(cardGeo, this.mat); this.mesh.userData.nd = cardNd(this.t); this.mesh.castShadow = true;
    this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.t, alphaTest: 0.5 });
    const blobMat = (tex) => new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, fog: true });
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), blobMat(blobTex));
    this.blob.rotation.x = -Math.PI / 2; this.blob.userData.ndSkip = true; this.blob.renderOrder = 1;
    this.blobCore = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), blobMat(blobCoreTex));
    this.blobCore.rotation.x = -Math.PI / 2; this.blobCore.userData.ndSkip = true; this.blobCore.renderOrder = 1;
    scene.add(this.mesh); scene.add(this.blob); scene.add(this.blobCore);
    this.key = ''; this.mesh.visible = this.blob.visible = this.blobCore.visible = false;
  }
  draw(key, fn) {
    if (key === this.key) return; this.key = key;
    const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, CW, CH);
    g.setTransform(CW / 600, 0, 0, CH / 1000, 0, 0);
    fn(new T.Pen(g)); this.t.needsUpdate = true;
  }
}
const cards = []; const getCard = (i) => cards[i] || (cards[i] = new Card());
function drawActors(list, cam) {
  cards.forEach((c) => { c.mesh.visible = c.blob.visible = c.blobCore.visible = false; });
  list.forEach((a, i) => {
    const c = getCard(i);
    c.draw(a.key, a.draw);
    c.mesh.visible = true; c.mesh.position.set(a.x, a.y, a.z);
    const s = a.s || 1; c.mesh.scale.set(s, s, s);
    c.mesh.rotation.set(0, Math.atan2(cam.position.x - a.x, cam.position.z - a.z), a.roll || 0);
    c.mat.color.set(a.tint || '#ffffff'); c.mat.opacity = a.alpha ?? 1;
    c.mesh.castShadow = a.shadow !== false;
    c.mesh.renderOrder = a.order || 2;
    const gy = a.ground ?? 0;
    if (a.blob !== false && gy < 0.05 && Math.abs(a.roll || 0) < 0.3) {
      c.blob.visible = true; c.blob.position.set(a.x, gy + 0.02, a.z); c.blob.scale.set(1.15 * s, 0.72 * s, 1);
      c.blobCore.visible = true; c.blobCore.position.set(a.x, gy + 0.03, a.z); c.blobCore.scale.set(0.62 * s, 0.4 * s, 1); }
  });
}

// ---------- render targets & post ----------
const rtColor = new THREE.WebGLRenderTarget(W, H, { samples: 8, type: THREE.HalfFloatType });
const rtNd = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
const rtInk = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
const rtBloomA = new THREE.WebGLRenderTarget(W >> 2, H >> 2, { type: THREE.HalfFloatType });
const rtBloomB = new THREE.WebGLRenderTarget(W >> 2, H >> 2, { type: THREE.HalfFloatType });
const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsGeo = new THREE.PlaneGeometry(2, 2);
const fs = (mat) => { const s = new THREE.Scene(); s.add(new THREE.Mesh(fsGeo, mat)); return s; };
const inkU = { col: { value: rtColor.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) },
  px: { value: 2.5 }, sat: { value: 1.08 }, lift: { value: new THREE.Color(0, 0, 0) }, gain: { value: new THREE.Color(1, 1, 1) },
  vig: { value: 0.22 }, flash: { value: 0 }, exposure: { value: GRADE.exposure }, acesMix: { value: GRADE.acesMix },
  warm: { value: new THREE.Vector3(...GRADE.warm) }, aoAmt: { value: GRADE.ao } };
const inkScene = fs(new THREE.ShaderMaterial({ uniforms: inkU,
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D col, nd; uniform vec2 res; uniform float px, sat, vig, flash, exposure, acesMix, aoAmt;
  uniform vec3 lift, gain, warm; varying vec2 vUv;
  float edgeAt(vec2 uv, float r){
    vec4 c = texture2D(nd, uv); if (dot(c.rgb,c.rgb) < .01) return 0.; float d = c.a; vec3 n = c.rgb*2.-1.;
    float e = 0.; float rr = r * clamp(7./d, .62, 1.25);
    for (int i=0;i<16;i++){ float a = float(i)*.785398 + (i>7 ? .39 : 0.); float k = i>7 ? .5 : 1.;
      vec2 o = vec2(cos(a), sin(a))*rr*k/res; vec4 s = texture2D(nd, uv+o);
      float ds = s.a; bool card = dot(s.rgb,s.rgb) < .01;
      if (card && ds > 0.) continue;
      if (card) ds = 1e4;
      vec3 ns = s.rgb*2.-1.;
      e = max(e, smoothstep(.006, .02, (ds - d)/d));
      if (!card && abs(ds-d)/d < .06) e = max(e, smoothstep(.88, .72, dot(n, ns)) * .9);
    }
    return e * (1. - smoothstep(140., 520., d)*.8);
  }
  float aoAt(vec2 uv){
    vec4 c = texture2D(nd, uv); float d = c.a; if (d <= 0. || d > 60.) return 1.;
    float occ = 0.;
    for (int i=0;i<12;i++){ float a = float(i)*.5236; float r = (i<6 ? 5. : 11.);
      vec2 o = vec2(cos(a), sin(a))*r/res; float ds = texture2D(nd, uv+o).a;
      if (ds > 0.) occ += clamp((d - ds) / (0.035*d + .12), 0., 1.); }
    return 1. - aoAmt * clamp(occ/12., 0., 1.) * .85;
  }
  vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14), 0., 1.); }
  void main(){
    vec3 c = texture2D(col, vUv).rgb;
    c *= aoAt(vUv);
    float e = edgeAt(vUv, px);
    c = mix(c, vec3(.012,.01,.014), e);
    float l = dot(c, vec3(.299,.587,.114)); c = mix(vec3(l), c, sat);
    c = c*gain*warm + lift;
    c = mix(c, aces(c*exposure), acesMix);
    vec2 q = vUv-.5; c *= 1. - vig*dot(q*vec2(1.,.75), q*vec2(1.,.75))*2.2;
    c = mix(c, vec3(1.), flash);
    gl_FragColor = vec4(c,1.); }` }));
const bloomU = { src: { value: rtInk.texture }, res: { value: new THREE.Vector2(W >> 2, H >> 2) },
  dir: { value: new THREE.Vector2(1, 0) }, thresh: { value: GRADE.bloomThresh }, bright: { value: 1 } };
const bloomScene = fs(new THREE.ShaderMaterial({ uniforms: bloomU,
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D src; uniform vec2 res, dir; uniform float thresh, bright; varying vec2 vUv;
  void main(){ vec3 acc = vec3(0.); float wsum = 0.;
    for (int i=-6;i<=6;i++){ float w = exp(-float(i*i)/18.); vec3 c = texture2D(src, vUv + dir*float(i)*1.6/res).rgb;
      if (bright > .5) { float l = dot(c, vec3(.299,.587,.114)); c *= smoothstep(thresh, thresh+.35, l); }
      acc += c*w; wsum += w; }
    gl_FragColor = vec4(acc/wsum, 1.); }` }));
const dofU = { src: { value: rtInk.texture }, nd: { value: rtNd.texture }, bloom: { value: rtBloomB.texture },
  bloomAmt: { value: GRADE.bloom }, res: { value: new THREE.Vector2(W, H) }, focus: { value: 5 }, cinf: { value: 0 }, near: { value: 1 } };
const dofScene = fs(new THREE.ShaderMaterial({ uniforms: dofU,
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D src, nd, bloom; uniform vec2 res; uniform float focus, cinf, near, bloomAmt; varying vec2 vUv;
  float coc(vec2 uv){ float d = texture2D(nd, uv).a; if (d <= 0.) d = 2000.; float k = 1. - focus/d; return k > 0. ? cinf*k : min(-k*cinf*near, cinf*1.4); }
  void main(){
    float c0 = coc(vUv);
    if (cinf < .5 || c0 < .6) { vec3 b = texture2D(src, vUv).rgb; vec3 g = texture2D(bloom, vUv).rgb;
      gl_FragColor = linearToOutputTexel(vec4(1.-(1.-b)*(1.-g*bloomAmt), 1.)); return; }
    vec3 acc = vec3(0.); float wsum = 0.;
    for (int i=0;i<48;i++){ float fi = float(i); float r = sqrt((fi+.5)/48.); float a = fi*2.39996;
      vec2 o = vec2(cos(a), sin(a))*r*c0/res; float cs = coc(vUv+o);
      float w = smoothstep(r*c0-1.5, r*c0+.5, cs + .5);
      acc += texture2D(src, vUv+o).rgb*w; wsum += w; }
    vec3 b2 = acc/max(wsum,1e-3); vec3 g2 = texture2D(bloom, vUv).rgb;
    gl_FragColor = linearToOutputTexel(vec4(1.-(1.-b2)*(1.-g2*bloomAmt), 1.)); }` }));
dofScene.children[0].material.toneMapped = false;
// ---------- per-frame ----------
const tmpV = new THREE.Vector3();
function applyLight(L) {
  hemi.color.set(L.sky); hemi.groundColor.set(L.ground); hemi.intensity = L.hemi;
  sun.color.set(L.sun); sun.intensity = L.sunI;
  scene.fog.color.set(L.fog); scene.fog.near = L.fogNear; scene.fog.far = L.fogFar;
  skyU.top.value.set(L.skyTop); skyU.hor.value.set(L.skyHor);
  skyU.sunCol.value.set(L.sunDisc || '#000'); skyU.sunSize.value = L.sunSize || 0;
  inkU.sat.value = L.sat; inkU.gain.value.set(L.gain || '#ffffff'); inkU.lift.value.set(L.lift || '#000000');
  inkU.vig.value = L.vig ?? 0.22;
  rim.color.set(L.rim || '#cfe4ff'); rim.intensity = L.rimI ?? 0.9;
  bounce.color.set(L.bounce || '#ffd9b0'); bounce.intensity = L.bounceI ?? 0.4;
}
function placeSun(L, focus) {
  const az = rx(L.az), el = rx(L.el);
  tmpV.set(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az));
  skyU.sunDir.value.copy(tmpV);
  const ext = L.shadowExt || 15, texel = (2 * ext) / 4096;
  const fwd = tmpV.clone().negate();
  const right = new THREE.Vector3(0, 1, 0).cross(fwd).normalize();
  const up2 = fwd.clone().cross(right).normalize();
  const snapped = focus.clone()
    .addScaledVector(right, Math.round(focus.dot(right) / texel) * texel - focus.dot(right))
    .addScaledVector(up2, Math.round(focus.dot(up2) / texel) * texel - focus.dot(up2));
  sun.position.copy(snapped).addScaledVector(tmpV, 80); sun.target.position.copy(snapped);
  rim.position.copy(focus).addScaledVector(tmpV, -45).add(new THREE.Vector3(0, 16, 0)); rim.target.position.copy(focus);
  bounce.position.copy(focus).addScaledVector(tmpV, -30).add(new THREE.Vector3(0, -6, 0)); bounce.target.position.copy(focus);
  const sc = sun.shadow.camera; sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 1; sc.far = 200; sc.updateProjectionMatrix();
}
const swapForNd = (on) => {
  scene.traverse((o) => {
    if (!o.isMesh && !o.isPoints) return;
    if (on) {
      o.userData.mat0 = o.material;
      if (o.userData.ndSkip || o.userData.sky || !o.visible) { o.userData.vis0 = o.visible; o.visible = false; return; }
      o.material = o.userData.nd || ndMat;
    } else {
      if (o.userData.mat0) o.material = o.userData.mat0;
      if (o.userData.vis0 !== undefined) { o.visible = o.userData.vis0; delete o.userData.vis0; }
    }
  });
};
function lerpLight(A, B, t) {
  const out = { ...A };
  for (const k of Object.keys(B)) {
    if (typeof B[k] === 'number' && typeof A[k] === 'number') out[k] = A[k] + (B[k] - A[k]) * t;
    else if (typeof B[k] === 'string' && B[k].startsWith('#') && typeof A[k] === 'string' && A[k].startsWith('#'))
      out[k] = '#' + new THREE.Color(A[k]).lerp(new THREE.Color(B[k]), t).getHexString();
    else if (t > 0.5) out[k] = B[k];
  }
  return out;
}
window.renderFrame = (f) => {
  const tr = transAt(f);
  const S = shotAt(f);
  const C = tr ? flightCam(tr, f) : camAt(f);
  const L = tr ? lerpLight(lightFor(tr.prev), lightFor(tr.cur), tr.p) : lightFor(S);
  applyLight(L);
  { const dim = blinkDim(f / 30), warm = new THREE.Color('#ffd98a');
    for (const m of lampBulbs) m.color.copy(warm).multiplyScalar(0.18 + 1.37 * dim);
    for (const m of lampGlows) m.opacity = 0.12 + 0.88 * dim;
    for (const m of starMats) m.opacity = 0.45 + 0.55 * (1 - dim);
    if (window.__stripBulb) window.__stripBulb.color.set('#fff2c4').multiplyScalar(0.25 + 0.75 * dim); }
  camera.position.set(...C.pos); camera.up.set(0, 1, 0); camera.lookAt(...C.look); camera.rotateZ(rx(C.roll || 0));
  camera.fov = C.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  const visSets = tr ? [tr.prev.set, tr.cur.set] : [S.set];
  for (const [name, g] of Object.entries(SETS))
    g.visible = visSets.includes(name) || Math.abs(SETX[name] - camera.position.x) < 78;
  if (tr) { for (const fn of ANIM) fn(worldFor(tr.prev, f), f); }
  for (const fn of ANIM) fn(worldFor(S, f), f);
  placeSun(L, new THREE.Vector3(...(C.shadowAt || C.look)));
  const castShots = tr ? [tr.prev, tr.cur] : [S];
  drawActors(castShots.flatMap((CS) => [...actorsFor(CS, f, TT), ...fxFor(CS, f, TT)]), camera);
  for (const o of Object.values(heldObjs)) o.visible = false;
  const placed = new Set();
  for (const CS of [...castShots].reverse()) {
    const held = heldFor(CS, f);
    if (held && heldObjs[held.prop] && !placed.has(held.prop)) { placeHeld(heldObjs[held.prop], held, f); placed.add(held.prop); }
  }
  sky.position.copy(camera.position);
  for (const c of clouds) c.quaternion.copy(camera.quaternion);
  renderer.setRenderTarget(rtColor); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera);
  const fog = scene.fog; scene.fog = null;
  const sm = renderer.shadowMap.enabled; renderer.shadowMap.enabled = false; renderer.shadowMap.autoUpdate = false;
  swapForNd(true); renderer.setRenderTarget(rtNd); renderer.setClearColor(0x000000, 0); renderer.clear();
  renderer.render(scene, camera); swapForNd(false);
  scene.fog = fog; renderer.shadowMap.enabled = sm; renderer.shadowMap.autoUpdate = true;
  const D = dofFor(S, C);
  if (tr) D.cinf *= 1 - C.flight * 0.75; // DOF menipis saat terbang: no burik
  inkU.flash.value = C.flash || 0;
  renderer.setRenderTarget(rtInk); renderer.render(inkScene, fsCam);
  bloomU.src.value = rtInk.texture; bloomU.bright.value = 1; bloomU.dir.value.set(1, 0);
  renderer.setRenderTarget(rtBloomA); renderer.render(bloomScene, fsCam);
  bloomU.src.value = rtBloomA.texture; bloomU.bright.value = 0; bloomU.dir.value.set(0, 1);
  renderer.setRenderTarget(rtBloomB); renderer.render(bloomScene, fsCam);
  dofU.focus.value = D.focus; dofU.cinf.value = D.cinf; dofU.near.value = D.near ?? 1;
  renderer.setRenderTarget(null); renderer.render(dofScene, fsCam);
  return true;
};
window.TOTAL = TOTAL;
window.ready = true;
