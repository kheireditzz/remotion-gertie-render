// Video 310 sorry-flower-town — dunia 3D inked 8 sub-lokasi, bean-head kartu, shader/bayangan upgrade penuh
// (shadow 4096 texel-snap, contact blob ganda, SSAO-lite AO, PBR+IBL prop hero, GI bounce+rim,
//  ACES, bloom threshold sumber cahaya, MSAA8, DOF per shot). Basis: engine-upgrade Soldier.
import * as THREE from './lib/three.module.js';
import * as T from './toon.js';
import * as P from './paint.js';
import { rick } from './rick.js';
import { SHOTS, TOTAL, SETX, shotAt, camAt, dofAt, lightFor, actorsAt, worldAt, fxAt, heldAt, smooth } from './story.js';
const TT = { ...T, rick };
const W = 1080, H = 1920;
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;
const GRADE = { exposure: 0.94, acesMix: 0.72, warm: [1.045, 1.0, 0.94], bloom: 0.32, bloomThresh: 0.72, ao: 0.55 };
const scene = new THREE.Scene();
{ const gnd = new THREE.Mesh(new THREE.PlaneGeometry(1100, 90), new THREE.MeshStandardMaterial({ color: '#7fae56', roughness: 1 }));
  gnd.rotation.x = -Math.PI / 2; gnd.position.set(390, -0.03, 0); gnd.receiveShadow = true; scene.add(gnd); }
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

// ---------- prop builders (realistis ikut ref-photos) ----------
function paperclip(scale = 1, mat = M.redMetal) {
  const pts = []; const line2 = (x0, y0, x1, y1, n = 6) => { for (let i = 0; i <= n; i++) pts.push(new THREE.Vector3(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, 0)); };
  const arc = (cx, cy, r, a0, a1, n = 12) => { for (let i = 1; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; pts.push(new THREE.Vector3(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 0)); } };
  line2(0.08, 0.30, 0.08, -0.30); arc(0, -0.30, 0.08, 0, -Math.PI); line2(-0.08, -0.30, -0.08, 0.34);
  arc(0.035, 0.34, 0.115, Math.PI, 0); line2(0.15, 0.34, 0.15, -0.38); arc(0, -0.38, 0.15, 0, -Math.PI); line2(-0.15, -0.38, -0.15, 0.44);
  const g = new THREE.Group();
  add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 140, 0.027, 10), mat, 0, 0, 0, g);
  g.scale.setScalar(scale); return g; }
function fishPen() { // badan trout + nib (ref 02 bentuk trout)
  const g = new THREE.Group();
  const body = add(sph(0.5, 24, 16), pbr({ color: '#7a9a4e', roughness: 0.35, metalness: 0.15 }), 0, 0, 0, g); body.scale.set(0.86, 0.27, 0.18);
  const belly = add(sph(0.5, 24, 16), toon({ color: '#e8e4d2' }), 0.02, -0.055, 0, g); belly.scale.set(0.8, 0.2, 0.165);
  const stripe = add(sph(0.5, 24, 16), toon({ color: '#e86a7a' }), 0, 0.005, 0, g); stripe.scale.set(0.82, 0.09, 0.185);
  const tail = add(new THREE.ConeGeometry(0.17, 0.3, 4), toon({ color: '#5c7a3c' }), -0.52, 0, 0, g);
  tail.rotation.z = Math.PI / 2; tail.scale.set(1, 1, 0.28);
  const fin = add(new THREE.ConeGeometry(0.09, 0.18, 4), toon({ color: '#5c7a3c' }), -0.08, 0.15, 0, g); fin.scale.z = 0.3;
  for (const s of [-1, 1]) { add(sph(0.032, 10, 8), M.black, 0.33, 0.045, s * 0.082, g);
    const pf = add(new THREE.ConeGeometry(0.06, 0.16, 4), toon({ color: '#c46a3c' }), 0.12, -0.09, s * 0.1, g); pf.rotation.x = s * 0.9; pf.scale.z = 0.35; }
  const r = P.rng(5); for (let i = 0; i < 16; i++) add(sph(0.016, 6, 5), toon({ color: '#3c4a2c' }), -0.35 + r() * 0.65, 0.05 + r() * 0.07, (r() > 0.5 ? 1 : -1) * 0.085, g, { cast: false });
  const nib = add(new THREE.ConeGeometry(0.045, 0.16, 12), M.chrome, 0.5, -0.01, 0, g); nib.rotation.z = -Math.PI / 2;
  g.rotation.z = 0.18; return g; }
function doorknob() { // kuningan wajah senyum (ref 03)
  const g = new THREE.Group();
  const plate = add(cyl(0.17, 0.17, 0.035, 24), M.brass, 0, 0, -0.16, g); plate.rotation.x = Math.PI / 2;
  const stem = add(cyl(0.05, 0.065, 0.16, 14), M.brass, 0, 0, -0.07, g); stem.rotation.x = Math.PI / 2;
  add(sph(0.165, 26, 20), M.brass, 0, 0, 0.08, g);
  for (const s of [-1, 1]) add(sph(0.026, 10, 8), M.black, s * 0.062, 0.045, 0.225, g, { cast: false });
  const smile = add(new THREE.TorusGeometry(0.07, 0.014, 8, 20, Math.PI), M.black, 0, -0.01, 0.232, g, { cast: false });
  smile.rotation.z = Math.PI;
  add(sph(0.03, 10, 8), pbr({ color: '#a87c3e', roughness: 0.3, metalness: 0.9 }), 0, -0.005, 0.24, g, { cast: false });
  return g; }
function keyProp(scale = 1) {
  const g = new THREE.Group();
  add(new THREE.TorusGeometry(0.11, 0.032, 10, 24), M.gold, 0, 0.17, 0, g);
  add(cyl(0.032, 0.032, 0.34, 12), M.gold, 0, -0.08, 0, g);
  add(box(0.1, 0.05, 0.045), M.gold, 0.06, -0.19, 0, g);
  add(box(0.08, 0.05, 0.045), M.gold, 0.05, -0.26, 0, g);
  g.scale.setScalar(scale); return g; }
function snowGlobe() { // motorized band mini + bintang generik (tanpa logo)
  const g = new THREE.Group();
  add(cyl(0.21, 0.25, 0.17, 24), M.black, 0, -0.3, 0, g);
  const star = add(new THREE.CylinderGeometry(0.07, 0.07, 0.03, 5), emissive('#ffd94e', 1.15), 0, -0.3, 0.23, g, { cast: false });
  star.rotation.x = Math.PI / 2;
  const inner = grp(g, 0, -0.2, 0);
  add(cyl(0.19, 0.19, 0.04, 24), M.snow, 0, 0.01, 0, inner, { cast: false });
  for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + 0.4, x = Math.cos(a) * 0.1, z = Math.sin(a) * 0.1;
    add(new THREE.ConeGeometry(0.045, 0.16, 8), M.black, x, 0.11, z, inner, { cast: false });
    add(sph(0.038, 10, 8), M.white, x, 0.225, z, inner, { cast: false }); }
  const glass = add(sph(0.27, 30, 22), M.glass, 0, 0.02, 0, g, { cast: false }); glass.userData.ndSkip = true;
  const snowPts = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ color: '#ffffff', size: 0.016 }));
  { const r = P.rng(8), pos = []; for (let i = 0; i < 130; i++) { const a = r() * 6.28, e = Math.acos(2 * r() - 1), d = 0.24 * Math.cbrt(r());
      pos.push(Math.sin(e) * Math.cos(a) * d, 0.02 + Math.cos(e) * d, Math.sin(e) * Math.sin(a) * d); }
    snowPts.geometry.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); }
  snowPts.userData.ndSkip = true; g.add(snowPts);
  anim((W2, f) => { inner.rotation.y = f * 0.045; snowPts.rotation.y = -f * 0.03; snowPts.position.y = Math.sin(f * 0.05) * 0.015; });
  return g; }
function clapper() {
  const g = new THREE.Group();
  add(box(0.52, 0.38, 0.035), new THREE.MeshBasicMaterial({ map: textTex(['SCENE 1', 'TAKE 1'], { bg: '#24222a', fg: '#ffffff', border: '#ffffff' }) }), 0, -0.05, 0, g);
  const top = grp(g, -0.26, 0.16, 0); add(box(0.52, 0.09, 0.04), M.black, 0.26, 0.045, 0, top);
  for (let i = 0; i < 5; i++) { const s = add(box(0.07, 0.095, 0.045), M.white, 0.06 + i * 0.11, 0.045, 0, top, { cast: false }); s.rotation.z = 0.5; }
  anim((W2) => { top.rotation.z = W2.shot === 'film' ? (W2.lt < 0.35 ? 0.55 : Math.max(0, 0.55 - (W2.lt - 0.35) * 6)) : 0.12; });
  return g; }
function appleProp() {
  const g = new THREE.Group();
  const a = add(sph(0.16, 22, 18), pbr({ color: '#d92b2b', roughness: 0.22, metalness: 0.05, envMapIntensity: 1.2 }), 0, 0, 0, g); a.scale.y = 0.92;
  const st = add(cyl(0.014, 0.02, 0.12, 8), M.woodD, 0.01, 0.18, 0, g); st.rotation.z = 0.25;
  const leaf = add(sph(0.07, 12, 8), M.leaf, 0.09, 0.2, 0, g); leaf.scale.set(1.3, 0.35, 0.6); leaf.rotation.z = -0.5;
  return g; }
function cookieProp() {
  const g = new THREE.Group();
  const c = add(cyl(0.17, 0.17, 0.055, 22), toon({ color: '#c98d4e' }), 0, 0, 0, g); c.rotation.x = Math.PI / 2.3;
  const r = P.rng(4); for (let i = 0; i < 9; i++) add(sph(0.026, 8, 6), toon({ color: '#4a2c18' }), (r() - 0.5) * 0.24, (r() - 0.5) * 0.24, 0.045, g, { cast: false });
  return g; }
function paperProp(lines, bg = '#fdfaf2', fg = '#24222a') {
  const g = new THREE.Group();
  add(box(0.46, 0.6, 0.015), new THREE.MeshBasicMaterial({ map: textTex(lines, { w: 384, h: 512, bg, fg }) }), 0, 0, 0, g);
  g.rotation.z = -0.08; return g; }
function guitar() {
  const g = new THREE.Group();
  const b1 = add(sph(0.34, 20, 14), pbr({ color: '#b8282b', roughness: 0.25, metalness: 0.2, envMapIntensity: 1.1 }), 0, -0.25, 0, g); b1.scale.set(1, 1.15, 0.32);
  const b2 = add(sph(0.26, 20, 14), pbr({ color: '#c22e2e', roughness: 0.25, metalness: 0.2 }), 0.05, 0.08, 0, g); b2.scale.set(1, 1.1, 0.32);
  add(cyl(0.09, 0.09, 0.04, 18), M.black, 0.03, 0.02, 0.1, g).rotation.x = Math.PI / 2;
  const neck = add(box(0.09, 0.85, 0.05), M.woodD, 0.22, 0.62, 0.02, g); neck.rotation.z = -0.32;
  add(box(0.11, 0.2, 0.06), M.black, 0.36, 1.02, 0.02, g).rotation.z = -0.32;
  return g; }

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

// ---------- bunga & prop permintaan maaf (3D bervolume, ikut ref-photos) ----------
const PETALS = ['#e2453c', '#e86a9a', '#f2c14e', '#b87ae8', '#f28c4e', '#ffffff'];
function flowerHead(col, s = 1, thorn = false) {
  const g = new THREE.Group();
  const stem = add(cyl(0.022, 0.03, 0.62, 8), toon({ color: '#3f7a3a' }), 0, -0.3, 0, g);
  stem.rotation.z = 0.06;
  for (const sd of [-1, 1]) { const leaf = add(sph(0.11, 10, 8), M.leaf, sd * 0.1, -0.38, 0, g);
    leaf.scale.set(1.5, 0.35, 0.6); leaf.rotation.z = sd * 0.5; }
  if (thorn) for (let i = 0; i < 6; i++) { const th = add(new THREE.ConeGeometry(0.028, 0.11, 6),
    toon({ color: '#5c3a2a' }), (i % 2 ? 0.05 : -0.05), -0.12 - i * 0.09, 0.02, g);
    th.rotation.z = (i % 2 ? -1 : 1) * 1.1; }
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2;
    const p = add(sph(0.105, 12, 9), pbr({ color: col, roughness: 0.55 }), Math.cos(a) * 0.14, Math.sin(a) * 0.14, 0, g);
    p.scale.set(1.25, 0.72, 0.38); p.rotation.z = a; }
  const cen = add(sph(0.085, 14, 10), pbr({ color: '#f2b733', roughness: 0.7 }), 0, 0, 0.045, g);
  cen.scale.z = 0.55;
  for (let i = 0; i < 7; i++) add(sph(0.018, 6, 5), toon({ color: '#8a5a1e' }),
    (i % 3 - 1) * 0.04, (Math.floor(i / 3) - 1) * 0.04, 0.095, g, { cast: false });
  g.scale.setScalar(s); return g;
}
function bouquet(n = 5, thorn = false) {
  const g = new THREE.Group();
  const wrap = add(new THREE.ConeGeometry(0.3, 0.55, 14, 1, true),
    pbr({ color: thorn ? '#8a7a6a' : '#f2d8e8', roughness: 0.8, side: THREE.DoubleSide }), 0, -0.42, 0, g);
  wrap.rotation.x = Math.PI;
  add(new THREE.TorusGeometry(0.13, 0.035, 8, 18), toon({ color: thorn ? '#5c4a3a' : '#c22e5c' }), 0, -0.55, 0, g).rotation.x = Math.PI / 2;
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, r = i === 0 ? 0 : 0.17;
    const f = bellProp(0.95);
    f.position.set(Math.cos(a) * r, 0.02 + (i === 0 ? 0.13 : 0), Math.sin(a) * r * 0.6);
    f.rotation.z = Math.cos(a) * 0.28; g.add(f); }
  return g;
}
function coinProp() {
  const g = new THREE.Group();
  const c = add(cyl(0.21, 0.21, 0.045, 28), M.gold, 0, 0, 0, g); c.rotation.x = Math.PI / 2;
  const rim2 = add(new THREE.TorusGeometry(0.17, 0.022, 8, 28), M.brass, 0, 0, 0.028, g);
  sign(g, ['$'], 0.2, 0.24, 0, 0, 0.035, { bg: '#e8bc4e', fg: '#8a5a1e', border: null });
  return g;
}
function bucket(g, x, z, cols = PETALS, thorn = false, s = 1) {
  const b = grp(g, x, 0, z); b.scale.setScalar(s);
  add(cyl(0.34, 0.26, 0.62, 16), pbr({ color: '#7a8894', roughness: 0.35, metalness: 0.85 }), 0, 0.31, 0, b);
  add(new THREE.TorusGeometry(0.34, 0.025, 8, 22), M.steel, 0, 0.62, 0, b).rotation.x = Math.PI / 2;
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2;
    const f = bellProp(0.85); f.position.set(Math.cos(a) * 0.17, 0.86 + (i % 2) * 0.14, Math.sin(a) * 0.17);
    f.rotation.z = Math.cos(a) * 0.25; b.add(f); }
  return b;
}

// ---------- lonceng & menara & kura-kura raksasa (ikut ref-photos) ----------
function bellProp(s = 1, wrapped = false) {
  const g = new THREE.Group();
  const body = add(sph(0.24, 20, 14), M.brass, 0, 0.02, 0, g); body.scale.set(1, 1.12, 1);
  const skirt = add(cyl(0.19, 0.30, 0.24, 20), M.brass, 0, -0.20, 0, g);
  add(new THREE.TorusGeometry(0.295, 0.035, 10, 24), M.gold, 0, -0.32, 0, g).rotation.x = Math.PI / 2;
  add(sph(0.075, 12, 9), M.woodD, 0, -0.40, 0, g);
  add(cyl(0.035, 0.045, 0.22, 10), M.woodD, 0, 0.36, 0, g);
  add(sph(0.06, 10, 8), M.wood, 0, 0.50, 0, g);
  if (wrapped) { const bl = add(sph(0.34, 16, 12), toon({ color: '#7a5fd0' }), 0, -0.02, 0, g);
    bl.scale.set(1.05, 1.15, 1.05); add(new THREE.TorusGeometry(0.30, 0.045, 8, 20), toon({ color: '#f2c14e' }), 0, 0.08, 0, g).rotation.x = Math.PI / 2; }
  g.scale.setScalar(s); return g;
}
let towerBell = null, towerRope = null;
function bellTower(g, x, z, s = 1) {
  const t = grp(g, x, 0, z); t.scale.setScalar(s);
  add(tbox(2.2, 7.6, 2.2, 2.2), texM(P.stone(41, 36, 14, 78, 96, 96), 3, 6), 0, 3.8, 0, t);
  add(box(2.7, 0.4, 2.7), M.woodD, 0, 7.75, 0, t);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(cyl(0.13, 0.15, 2.0, 10), M.woodD, sx * 1.05, 8.9, sz * 1.05, t);
  const roof = add(new THREE.ConeGeometry(2.15, 1.9, 4), texM(P.roof(9), 4, 2, '#3f7a6a'), 0, 10.8, 0, t);
  roof.rotation.y = Math.PI / 4;
  add(sph(0.17, 12, 9), M.gold, 0, 11.9, 0, t);
  add(box(0.95, 1.7, 0.1), M.woodD, 0, 1.05, 1.12, t, { cast: false });
  add(box(0.7, 1.0, 0.08), emissive('#ffe2a8', 0.85), 0, 5.6, 1.12, t, { cast: false });
  add(box(0.08, 1.0, 0.09), M.woodD, 0, 5.6, 1.14, t, { cast: false });
  sign(t, ['NEVER RING!'], 2.5, 0.62, 0, 3.1, 1.16, { bg: '#24222a', fg: '#ffd94e', border: '#ffd94e' });
  const pivot = grp(t, 0, 9.75, 0.25);
  const bell = bellProp(3.1); bell.position.set(0, -1.55, 0); pivot.add(bell);
  const wrap = add(sph(1.02, 18, 13), toon({ color: '#7a5fd0' }), 0, -1.5, 0, pivot); wrap.scale.set(1.02, 1.18, 1.02);
  const rope = add(cyl(0.035, 0.035, 6.4, 8), toon({ color: '#c8a878' }), 0.75, -4.6, 0.55, pivot);
  towerBell = { pivot, wrap }; towerRope = rope;
  anim((W2, f) => {
    const ringing = ['ring','relief','silly','gohome'].includes(W2.shot);
    const sway = ringing ? Math.sin(W2.lt * 5.2) * 0.34 * Math.exp(-W2.lt * 0.55)
      : ['rope'].includes(W2.shot) ? Math.sin(W2.lt * 6) * 0.10 : Math.sin(f * 0.02) * 0.012;
    pivot.rotation.z = sway;
    wrap.visible = !['ring','relief','silly','gohome','humming','snoring'].includes(W2.shot);
    wrap.position.y = -1.5 - (W2.shot === 'ring' ? Math.min(1, W2.lt * 2) * 3.4 : 0);
    wrap.rotation.z = W2.shot === 'ring' ? W2.lt * 1.4 : 0;
  });
  return t;
}
let turtle = null;
function giantTurtle(g) {
  const t = grp(g, 0.5, 0, -8.0);
  // tempurung raksasa = "bukit" di belakang kota, pola segi enam
  const shell = add(sph(10.5, 36, 22), pbr({ color: '#5c7a3a', roughness: 0.75 }), 0, -1.6, 0, t);
  shell.scale.set(1.5, 0.95, 1.0);
  const r = P.rng(312);
  for (let i = 0; i < 42; i++) { const a = r() * Math.PI * 2, rr = Math.sqrt(r()) * 0.88;
    const px = Math.cos(a) * rr * 13.5, pz = Math.sin(a) * rr * 8.6;
    const py = -1.6 + Math.sqrt(Math.max(0, 1 - rr * rr)) * 9.9;
    const plate = add(cyl(1.15 + r() * 0.7, 1.3 + r() * 0.7, 0.35, 6),
      pbr({ color: i % 2 ? '#6e8f46' : '#4e6e34', roughness: 0.8 }), px, py, pz, t);
    plate.rotation.set(pz * 0.055, r() * 3, -px * 0.04); }
  // kepala raksasa di kanan, mata membuka saat reveal
  const head = grp(t, -8.2, 1.2, 8.6); head.rotation.y = 0.55;
  const skull = add(sph(2.5, 28, 20), pbr({ color: '#7a9a52', roughness: 0.7 }), 0, 0, 0, head);
  skull.scale.set(1.25, 0.92, 1.0);
  const snout = add(sph(1.55, 22, 16), pbr({ color: '#8aa862', roughness: 0.7 }), 2.2, -0.55, 0.35, head);
  snout.scale.set(1.15, 0.78, 0.95);
  for (const sd of [-1, 1]) add(sph(0.17, 10, 8), M.black, 3.55, -0.35, 0.35 + sd * 0.55, head, { cast: false });
  const mouth = add(new THREE.TorusGeometry(1.05, 0.09, 8, 24, Math.PI), toon({ color: '#3e5c2a' }), 2.55, -1.15, 0.4, head, { cast: false });
  mouth.rotation.set(0, 0.5, Math.PI);
  const eye = grp(head, 1.15, 0.85, 2.05);
  add(sph(0.62, 20, 14), M.white, 0, 0, 0, eye, { cast: false });
  add(sph(0.30, 16, 12), toon({ color: '#2e4a2a' }), 0.18, 0.05, 0.48, eye, { cast: false });
  add(sph(0.15, 12, 9), M.black, 0.24, 0.05, 0.68, eye, { cast: false });
  add(sph(0.07, 8, 6), M.white, 0.34, 0.2, 0.78, eye, { cast: false });
  const lid = add(sph(0.68, 20, 12), pbr({ color: '#6e8f46', roughness: 0.75 }), 0, 0.12, 0.1, eye);
  lid.scale.set(1.05, 0.95, 0.72);
  // kaki raksasa
  const legs = [];
  for (const [lx, lz] of [[-9.5, 7.5], [9.5, 7.5], [-11.5, -5.5], [11.5, -5.5]]) {
    const leg = grp(t, lx, 0, lz);
    add(cyl(1.55, 1.95, 4.6, 16), pbr({ color: '#7a9a52', roughness: 0.75 }), 0, 0.6, 0, leg);
    const foot = add(sph(1.9, 18, 12), pbr({ color: '#6e8f46', roughness: 0.8 }), 0.5, -1.55, 0.3, leg);
    foot.scale.set(1.2, 0.55, 1.05);
    for (let i = 0; i < 3; i++) { const claw = add(new THREE.ConeGeometry(0.34, 1.0, 10), M.cream, 2.2, -1.75, -0.8 + i * 0.8, leg);
      claw.rotation.z = -1.25; }
    legs.push(leg);
  }
  turtle = { t, head, lid, legs };
  anim((W2, f) => {
    const awake = ['hillmove','eyelid','neverhill','standingon','turtle','alarm','years','snooze','standingup','sea','roofs','stretching','nap','yawn','moving','again'].includes(W2.shot);
    const walking = ['standingup','sea','moving'].includes(W2.shot);
    const rise = awake ? Math.min(1, (W2.shot === 'hillmove' ? W2.lt / 1.8 : 1)) : 0;
    t.position.y = rise * 1.5 + (walking ? Math.abs(Math.sin(f * 0.11)) * 0.35 : Math.sin(f * 0.03) * 0.06);
    t.position.x = walking ? Math.sin(f * 0.008) * 1.6 : 0;
    head.position.y = 1.4 + rise * 2.1 + Math.sin(f * 0.045) * 0.16;
    head.rotation.z = -0.08 + rise * 0.14 + (W2.shot === 'yawn' ? Math.sin(Math.min(1, W2.lt / 1.4) * Math.PI) * 0.3 : 0);
    lid.scale.y = awake ? Math.max(0.08, 0.95 - rise * 1.1) : 0.95;
    lid.position.y = 0.12 + (awake ? rise * 0.55 : 0);
    legs.forEach((leg, i) => { leg.rotation.z = walking ? Math.sin(f * 0.11 + i * 1.7) * 0.16 : 0;
      leg.position.y = walking ? Math.abs(Math.sin(f * 0.11 + i * 1.7)) * 0.5 : 0; });
  });
  return t;
}
function shopBuilding(g, x, z, w, h, wallCol, signLines, signBg, awnCol, opts = {}) {
  const b = grp(g, x, 0, z);
  add(tbox(w, h, 4.6, 2.4), texM(P.plaster(opts.seed || 51, opts.hue || 36), 3, 2, wallCol), 0, h / 2, -2.3, b);
  const roof = add(new THREE.ConeGeometry(w * 0.72, 1.5, 4), texM(P.roof(9), 4, 2, opts.roofCol || '#a84a3c'), 0, h + 0.72, -2.3, b);
  roof.rotation.y = Math.PI / 4; roof.scale.set(1, 1, 0.72);
  add(box(w + 0.4, 0.22, 5.0), M.woodD, 0, h + 0.05, -2.3, b);
  // etalase kaca + pintu
  add(box(w * 0.52, 1.9, 0.1), M.woodD, -w * 0.18, 1.25, 0.03, b, { cast: false });
  const glass = add(box(w * 0.46, 1.65, 0.06), emissive('#ffe9c0', 0.85), -w * 0.18, 1.25, 0.07, b, { cast: false });
  glass.userData.ndSkip = true;
  for (let i = 0; i < 4; i++) { const f = bellProp(0.8);
    f.position.set(-w * 0.18 - w * 0.16 + i * w * 0.105, 0.78, 0.16); b.add(f); }
  add(box(0.98, 2.25, 0.12), toon({ color: opts.doorCol || '#7a3a2a' }), w * 0.32, 1.13, 0.04, b, { cast: false });
  add(box(0.62, 0.85, 0.06), M.window, w * 0.32, 1.65, 0.09, b, { cast: false });
  add(sph(0.055, 10, 8), M.brass, w * 0.32 - 0.36, 1.1, 0.12, b, { cast: false });
  // awning bergaris
  const awn = grp(b, -w * 0.08, 2.62, 0.55); awn.rotation.x = 0.42;
  for (let i = 0; i < 8; i++) add(box(w * 0.86 / 8, 0.05, 1.25),
    toon({ color: i % 2 ? '#fdfaf2' : awnCol }), -w * 0.43 + (i + 0.5) * w * 0.86 / 8, 0, 0, awn);
  sign(b, signLines, Math.min(w * 0.92, 5.6), 0.85, 0, h - 0.55, 0.08, { bg: signBg, fg: '#ffffff', border: '#ffffff' });
  for (const wx of [-w * 0.3, w * 0.05, w * 0.34]) {
    add(box(0.85, 1.1, 0.08), M.woodD, wx, h - 1.85, 0.03, b, { cast: false });
    add(box(0.68, 0.94, 0.05), emissive('#ffe2a8', 0.8), wx, h - 1.85, 0.06, b, { cast: false }); }
  return b;
}
function townBase(g, seed, signText) {
  ground(g, texM(P.dirt(seed), 14, 14, '#b8a888'));
  const road = add(new THREE.PlaneGeometry(46, 4.6), texM(P.stone(seed + 2, 210, 10, 62, 96, 96), 16, 3), 0, 0.0, 3.4, g, { cast: false });
  road.rotation.x = -Math.PI / 2;
  const walk = add(new THREE.PlaneGeometry(46, 2.6), texM(P.stone(seed + 4, 36, 16, 74, 96, 96), 16, 2), 0, 0.01, 0.4, g, { cast: false });
  walk.rotation.x = -Math.PI / 2;
  bgBuilding(g, -11.5, -9, 7, 8.5, 5, texM(P.plaster(seed + 6, 210), 3, 3, '#c8d4e4'), '#ffe2a8', 0.35, seed);
  bgBuilding(g, 11.5, -10, 8, 10, 5, texM(P.plaster(seed + 8, 20), 3, 3, '#e8c8b0'), '#ffe2a8', 0.35, seed + 1);
  bgBuilding(g, -6.5, -13, 6, 7, 5, texM(P.plaster(seed + 10, 90), 3, 3, '#c4dcb8'), '#ffe2a8', 0.3, seed + 2);
  bgBuilding(g, 6.5, -14, 6.5, 7.5, 5, texM(P.plaster(seed + 12, 280), 3, 3, '#dcc8e8'), '#ffe2a8', 0.3, seed + 3);
  tree(g, -5.6, -2.2, 1.15, false, seed); tree(g, 5.8, -2.4, 1.25, false, seed + 5);
  tree(g, -8.6, 1.8, 0.95, false, seed + 9); tree(g, 8.8, 1.6, 1.0, false, seed + 11);
  bush(g, -4.4, -1.4, 0.9); bush(g, 4.5, -1.5, 1.0); bush(g, -7.2, -0.6, 0.8); bush(g, 7.4, -0.7, 0.85);
  lampPost(g, -4.9, 1.9, true); lampPost(g, 5.0, 1.9, true);
  grassTufts(g, 46, seed + 20, 11, -2.5);
  if (signText) sign(g, [signText], 4.6, 0.8, 0, 6.4, -7.5, { bg: '#2e5c3a', fg: '#ffffff', border: '#ffffff' });
}
function flowerBeds(g, seed) {
  const r = P.rng(seed);
  for (const bx of [-3.6, 3.6]) { add(box(2.6, 0.22, 0.9), M.woodD, bx, 0.11, -1.15, g);
    add(box(2.45, 0.1, 0.78), texM(P.dirt(seed + 1), 3, 1, '#5c4230'), bx, 0.24, -1.15, g, { cast: false });
    for (let i = 0; i < 7; i++) { const f = bellProp(0.62);
      f.position.set(bx - 1.05 + i * 0.35, 0.48 + r() * 0.1, -1.15 + (r() - 0.5) * 0.4); g.add(f); } }
}
// ---------- set ----------
function buildStreet() {
  const g = setGroup('street'); townBase(g, 310, 'BELLMERE');
  shopBuilding(g, -3.4, -3.4, 5.6, 5.2, '#f2d8b8', ['BAKERY'], '#8a5a2a', '#e8762b', { seed: 61, hue: 36 });
  shopBuilding(g, 3.6, -3.6, 5.8, 5.6, '#c8dcf0', ['BOOKS'], '#2e4a7a', '#3fa8d8', { seed: 63, hue: 210, roofCol: '#5c6b8a' });
  flowerBeds(g, 311); bellTower(g, 0, -6.8, 0.92);
  bucket(g, -2.2, 1.5); bucket(g, 2.5, 1.4, ['#e86a9a', '#ffffff', '#f2c14e']);
  // jendela pecah + baseball (shot window)
  const bw = grp(g, 2.1, 0, -1.9);
  add(box(1.5, 1.9, 0.1), M.woodD, 0, 1.7, 0, bw);
  add(box(1.3, 1.7, 0.05), M.window, 0, 1.7, 0.04, bw, { cast: false });
  const hole = add(cyl(0.3, 0.3, 0.06, 18), M.black, 0.15, 1.95, 0.07, bw, { cast: false }); hole.rotation.x = Math.PI / 2;
  for (let i = 0; i < 6; i++) { const cr = add(box(0.5, 0.03, 0.03), M.white, 0.15 + Math.cos(i * 1.05) * 0.34, 1.95 + Math.sin(i * 1.05) * 0.34, 0.08, bw, { cast: false });
    cr.rotation.z = i * 1.05; }
  const ball = add(sph(0.17, 16, 12), M.white, 1.35, 0.17, -0.9, g);
  add(new THREE.TorusGeometry(0.165, 0.016, 6, 24), M.red, 1.35, 0.17, -0.9, g, { cast: false }).rotation.y = 0.7;
}
function buildShopfront() {
  const g = setGroup('shopfront'); townBase(g, 320, null);
  shopBuilding(g, 0, -3.5, 7.6, 6.0, '#f6e3ec', ['NEVER RING','A BELL!'], '#b8285c', '#e2453c', { seed: 71, hue: 330, doorCol: '#b8285c' });
  shopBuilding(g, -6.4, -3.9, 4.6, 5.0, '#d8ecd0', ['TEA'], '#3f7a3a', '#4f9a5c', { seed: 73, hue: 100 });
  shopBuilding(g, 6.5, -3.9, 4.6, 5.2, '#f2e2c4', ['TOYS'], '#8a5a2a', '#f2b733', { seed: 75, hue: 40 });
  bucket(g, -2.7, 0.9); bucket(g, -1.85, 1.15, ['#e86a9a', '#b87ae8', '#ffffff']);
  bucket(g, 2.7, 0.9, ['#f2c14e', '#f28c4e', '#e2453c']); bucket(g, 3.55, 1.15);
  bucket(g, -3.5, 0.55, ['#9a6a7a'], true, 0.92); bucket(g, 4.35, 0.55, ['#9a6a7a'], true, 0.92);
  sign(g, ['NO BELLS!'], 3.4, 0.72, -3.1, 2.15, -0.9, { bg: '#fdfaf2', fg: '#b8285c', border: '#b8285c' });
  sign(g, ['WRAP YOUR BELL'], 3.4, 0.72, 3.2, 2.15, -0.9, { bg: '#24222a', fg: '#ffd94e', border: '#ffd94e' });
  flowerBeds(g, 321); bellTower(g, 0, -7.4, 1.0);
}
function buildShopin() {
  const g = setGroup('shopin');
  interior(g, texM(P.plaster(81, 330), 3, 2, '#f6dce8'), M.plank);
  sign(g, ['NEVER RING!'], 4.8, 0.9, 0, 5.35, -4.4, { bg: '#b8285c', fg: '#ffffff', border: '#ffffff' });
  sign(g, ['PILLOWS ONLY'], 3.2, 0.68, -4.3, 3.9, -4.4, { bg: '#fdfaf2', fg: '#b8285c', border: '#b8285c' });
  sign(g, ['SHHH!'], 2.6, 0.68, 4.35, 3.9, -4.4, { bg: '#24222a', fg: '#ffd94e', border: '#ffd94e' });
  const counter = table(g, 0, -2.15, 5.4, 1.15, 0.95, M.woodD);
  add(box(5.5, 0.08, 1.28), M.marble, 0, 1.03, -2.15, g, { cast: false });
  for (let i = 0; i < 5; i++) { const f = bellProp(1.5, i===4);
    f.position.set(-2.1 + i * 1.05, 1.62, -2.2); f.scale.setScalar(0.95); g.add(f);
    add(cyl(0.16, 0.12, 0.42, 12), pbr({ color: '#cfe8f8', roughness: 0.1, metalness: 0.1, transparent: true, opacity: 0.45 }),
      -2.1 + i * 1.05, 1.28, -2.2, g, { cast: false }); }
  for (const sx of [-1, 1]) { for (let sh = 0; sh < 3; sh++) {
      add(box(2.9, 0.09, 0.55), M.woodD, sx * 5.6, 1.1 + sh * 1.25, -4.15, g);
      for (let i = 0; i < 4; i++) { const f = bellProp(0.95);
        f.position.set(sx * 5.6 - 1.05 + i * 0.7, 1.62 + sh * 1.25, -4.1); g.add(f); } } }
  bucket(g, -3.1, 0.7); bucket(g, 3.2, 0.7, ['#9a6a7a'], true);
  bucket(g, -4.15, 0.25, ['#e86a9a', '#ffffff']); bucket(g, 4.25, 0.25);
  const till = grp(g, 2.35, 1.07, -2.15);
  add(tbox(0.62, 0.42, 0.5, 1), M.brass, 0, 0.21, 0, till);
  add(box(0.5, 0.3, 0.06), M.black, 0, 0.55, -0.12, till);
  sign(till, ['$12'], 0.44, 0.24, 0, 0.55, -0.08, { bg: '#24222a', fg: '#7dffb0', border: null });
  for (let i = 0; i < 4; i++) { const c = coinProp(); c.position.set(-1.6 + i * 0.5, 1.12, -1.72);
    c.rotation.x = -Math.PI / 2 + 0.2; c.scale.setScalar(0.62); g.add(c); }
}
function buildMarket() {
  const g = setGroup('market'); townBase(g, 330, 'BELLMERE MARKET');
  const stall = (x, z, col, label) => { const s = grp(g, x, 0, z);
    add(tbox(3.4, 1.0, 1.3, 1.6), M.wood, 0, 0.55, 0, s);
    for (const sx of [-1, 1]) add(cyl(0.05, 0.05, 2.7, 8), M.woodD, sx * 1.6, 1.35, -0.55, s);
    const can = grp(s, 0, 2.78, -0.1); can.rotation.x = 0.3;
    for (let i = 0; i < 7; i++) add(box(3.7 / 7, 0.05, 1.9), toon({ color: i % 2 ? '#fdfaf2' : col }),
      -1.85 + (i + 0.5) * 3.7 / 7, 0, 0, can);
    sign(s, [label], 2.7, 0.58, 0, 2.25, 0.42, { bg: col, fg: '#ffffff', border: '#ffffff' });
    for (let i = 0; i < 4; i++) bucket(s, -1.25 + i * 0.83, 1.05, PETALS, false, 0.82);
    return s; };
  stall(-3.9, -2.6, '#b8285c', 'PILLOW KNOCKS');
  stall(3.9, -2.7, '#3f7a8c', 'CAT SOCKS');
  stall(0, -4.6, '#e8762b', 'BELL BLANKETS');
  // gerobak + patung (shot bumpall)
  const cart = grp(g, -2.6, 0, 1.7); cart.rotation.y = 0.5;
  add(tbox(1.7, 0.55, 1.0, 1.2), M.wood, 0, 0.78, 0, cart);
  for (const sx of [-1, 1]) { const w = add(cyl(0.42, 0.42, 0.09, 18), M.woodD, sx * 0.72, 0.42, 0.55, cart);
    w.rotation.x = Math.PI / 2; add(cyl(0.1, 0.1, 0.12, 10), M.brass, sx * 0.72, 0.42, 0.55, cart).rotation.x = Math.PI / 2; }
  for (let i = 0; i < 4; i++) { const f = bellProp(1.3); f.position.set(-0.6 + i * 0.4, 1.35, 0); f.scale.setScalar(0.8); cart.add(f); }
  const statue = grp(g, 3.1, 0, 1.2);
  add(tbox(1.1, 1.15, 1.1, 1.4), M.stone, 0, 0.58, 0, statue);
  add(cyl(0.34, 0.46, 1.35, 12), pbr({ color: '#8a9aa8', roughness: 0.4, metalness: 0.7 }), 0, 1.85, 0, statue);
  add(sph(0.34, 16, 12), pbr({ color: '#9aaab8', roughness: 0.38, metalness: 0.7 }), 0, 2.82, 0, statue);
  const arm = add(cyl(0.11, 0.13, 1.0, 10), pbr({ color: '#8a9aa8', roughness: 0.4, metalness: 0.7 }), 0.55, 2.25, 0, statue);
  arm.rotation.z = -0.85;
  const sf = bellProp(0.95); sf.position.set(0.95, 2.75, 0.15); statue.add(sf);
  // anjing + kucing 3D (shot dogcat)
  const dog = grp(g, -0.55, 0, 1.55); dog.rotation.y = 0.9;
  const db = add(sph(0.34, 16, 12), toon({ color: '#c89a62' }), 0, 0.42, 0, dog); db.scale.set(1.35, 0.85, 0.8);
  add(sph(0.24, 14, 10), toon({ color: '#d8aa72' }), 0.48, 0.62, 0, dog);
  const snout = add(sph(0.14, 12, 9), toon({ color: '#e8c898' }), 0.68, 0.55, 0, dog); snout.scale.set(1.2, 0.7, 0.8);
  add(sph(0.05, 8, 6), M.black, 0.82, 0.58, 0, dog, { cast: false });
  for (const sd of [-1, 1]) { const ear = add(sph(0.13, 10, 8), toon({ color: '#8a5f36' }), 0.4, 0.78, sd * 0.17, dog);
    ear.scale.set(0.7, 1.25, 0.4); add(sph(0.035, 8, 6), M.black, 0.62, 0.68, sd * 0.13, dog, { cast: false }); }
  for (const lx of [-0.3, 0.3]) for (const lz of [-0.16, 0.16])
    add(cyl(0.055, 0.065, 0.42, 8), toon({ color: '#b8895a' }), lx, 0.21, lz, dog);
  const tail = add(cyl(0.04, 0.06, 0.5, 8), toon({ color: '#c89a62' }), -0.52, 0.62, 0, dog); tail.rotation.z = 0.8;
  anim((W2, f) => { tail.rotation.x = Math.sin(f * 0.35) * 0.45; dog.position.y = Math.abs(Math.sin(f * 0.16)) * 0.03; });
  const df = bellProp(0.95); df.position.set(0.72, 0.42, 0.12); df.rotation.z = -0.7; dog.add(df);
  const cat = grp(g, 0.75, 0, 1.75); cat.rotation.y = -0.8;
  const cb = add(sph(0.26, 16, 12), toon({ color: '#5c5c6e' }), 0, 0.34, 0, cat); cb.scale.set(1.3, 0.85, 0.8);
  add(sph(0.2, 14, 10), toon({ color: '#6e6e82' }), 0.38, 0.52, 0, cat);
  for (const sd of [-1, 1]) { add(new THREE.ConeGeometry(0.085, 0.18, 4), toon({ color: '#5c5c6e' }), 0.34, 0.72, sd * 0.12, cat);
    add(sph(0.032, 8, 6), toon({ color: '#7dffb0' }), 0.52, 0.56, sd * 0.09, cat, { cast: false }); }
  for (const lx of [-0.22, 0.22]) for (const lz of [-0.12, 0.12])
    add(cyl(0.042, 0.05, 0.34, 8), toon({ color: '#4e4e5e' }), lx, 0.17, lz, cat);
  const ctail = add(cyl(0.032, 0.045, 0.62, 8), toon({ color: '#5c5c6e' }), -0.42, 0.55, 0, cat); ctail.rotation.z = 0.55;
  anim((W2, f) => { ctail.rotation.x = Math.sin(f * 0.22 + 2) * 0.4; });
  flowerBeds(g, 331);
}
function buildWedding() {
  const g = setGroup('wedding'); townBase(g, 340, null);
  const arch = grp(g, 0, 0, -2.6);
  for (const sx of [-1, 1]) { add(cyl(0.09, 0.11, 3.6, 10), M.white, sx * 1.85, 1.8, 0, arch);
    for (let i = 0; i < 5; i++) { const f = bellProp(0.95);
      f.position.set(sx * 1.85 + (i % 2 ? 0.16 : -0.16), 0.7 + i * 0.68, 0.14); arch.add(f); } }
  const top = add(new THREE.TorusGeometry(1.85, 0.09, 10, 32, Math.PI), M.white, 0, 3.6, 0, arch);
  for (let i = 0; i < 9; i++) { const a = i / 8 * Math.PI;
    const f = bellProp(0.95);
    f.position.set(Math.cos(a) * 1.85, 3.6 + Math.sin(a) * 1.85, 0.14); arch.add(f); }
  sign(g, ['NEVER RING','A BELL!'], 3.6, 1.25, 0, 6.1, -3.4, { bg: '#fdfaf2', fg: '#b8285c', border: '#b8285c' });
  for (const rx of [-2.6, 2.6]) for (let i = 0; i < 3; i++) chair(g, rx, -0.6 + i * 1.05, rx < 0 ? 0.35 : -0.35, M.white);
  bucket(g, -3.4, 0.9, ['#ffffff', '#e86a9a']); bucket(g, 3.5, 0.9, ['#ffffff', '#f2c14e']);
  const cake = grp(g, 3.3, 0, -1.7); table(cake, 0, 0, 1.5, 1.0, 0.85, M.white);
  add(cyl(0.52, 0.55, 0.4, 22), M.white, 0, 1.1, 0, cake);
  add(cyl(0.38, 0.4, 0.34, 20), toon({ color: '#f6dce8' }), 0, 1.47, 0, cake);
  add(cyl(0.25, 0.27, 0.3, 18), M.white, 0, 1.79, 0, cake);
  for (let i = 0; i < 6; i++) { const f = bellProp(0.95);
    f.position.set(Math.cos(i * 1.05) * 0.42, 1.36, Math.sin(i * 1.05) * 0.42); cake.add(f); }
  flowerBeds(g, 341);
  const river = add(new THREE.PlaneGeometry(46, 5.2), pbr({ color: '#2e8ac8', roughness: 0.08, transparent: true, opacity: 0.9 }), 0, 0.03, 2.9, g, { cast: false });
  river.rotation.x = -Math.PI / 2; river.userData.ndSkip = true;
  for (let i = 0; i < 9; i++) add(box(0.62, 0.09, 3.4), M.wood, -2.6 + i * 0.65, 0.32 + Math.sin(i / 8 * Math.PI) * 0.35, 1.15, g);
  for (const sd of [-1, 1]) { const rail = add(cyl(0.045, 0.045, 5.6, 8), M.woodD, 0, 1.25, 1.15 + sd * 1.55, g); rail.rotation.z = Math.PI / 2; }
}
function buildFountain() {
  const g = setGroup('fountain'); townBase(g, 350, 'TOWN FOUNTAIN');
  const ft = grp(g, 0, 0, -2.9);
  add(cyl(2.5, 2.7, 0.75, 28), M.stone, 0, 0.38, 0, ft);
  const water = add(cyl(2.25, 2.25, 0.1, 28), pbr({ color: '#3fa8d8', roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.82 }), 0, 0.72, 0, ft, { cast: false });
  water.userData.ndSkip = true;
  add(cyl(0.32, 0.5, 1.7, 14), M.stone, 0, 1.4, 0, ft);
  add(cyl(1.05, 0.75, 0.32, 22), M.stone, 0, 2.35, 0, ft);
  add(cyl(0.16, 0.26, 0.95, 12), M.stone, 0, 2.95, 0, ft);
  add(sph(0.3, 16, 12), M.stone, 0, 3.6, 0, ft);
  const jets = [];
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2;
    const jet = add(cyl(0.035, 0.055, 1.5, 7),
      pbr({ color: '#bfe8ff', roughness: 0.05, transparent: true, opacity: 0.75 }),
      Math.cos(a) * 0.85, 2.85, Math.sin(a) * 0.85, ft, { cast: false });
    jet.rotation.z = Math.cos(a) * 0.62; jet.rotation.x = -Math.sin(a) * 0.62;
    jet.userData.ndSkip = true; jets.push(jet);
    const f = bellProp(0.95);
    f.position.set(Math.cos(a) * 1.85, 1.05, Math.sin(a) * 1.85); ft.add(f); }
  anim((W2, f) => { jets.forEach((j, i) => { j.scale.y = 1 + Math.sin(f * 0.3 + i) * 0.09; });
    water.position.y = 0.72 + Math.sin(f * 0.12) * 0.012; });
  bucket(g, -3.6, 0.8); bucket(g, 3.7, 0.8);
  flowerBeds(g, 351);
}
function buildRival() {
  const g = setGroup('rival'); townBase(g, 360, null);
  shopBuilding(g, -3.3, -3.5, 6.2, 5.8, '#f6e3ec', ['NEVER RING!'], '#b8285c', '#e2453c', { seed: 71, hue: 330, doorCol: '#b8285c' });
  shopBuilding(g, 3.5, -3.5, 6.2, 5.8, '#dce8f2', ['QUIET','PLEASE'], '#3f5c7a', '#7a9ab8', { seed: 91, hue: 210, roofCol: '#5c6b7a', doorCol: '#3f5c7a' });
  bucket(g, -2.9, 0.9); bucket(g, -2.0, 1.15, ['#e86a9a', '#f2c14e']);
  const wilt = (x, z) => { const b = bucket(g, x, z, ['#b8a888', '#9a8a7a'], false, 0.95);
    b.rotation.z = 0.14; b.children.forEach((c, i) => { if (i > 1) c.rotation.z += 0.85; }); };
  wilt(2.6, 0.9); wilt(3.5, 1.15);
  sign(g, ['NO BELLS!'], 3.2, 0.7, -3.0, 2.2, -0.8, { bg: '#b8285c', fg: '#ffffff', border: '#ffffff' });
  sign(g, ['SHHH...'], 3.2, 0.7, 3.2, 2.2, -0.8, { bg: '#5c6b7a', fg: '#e8eef2', border: '#e8eef2' });
  flowerBeds(g, 361);
}
let giantSun = null;
function buildSquare() {
  const g = setGroup('square'); townBase(g, 370, 'BELLMERE');
  shopBuilding(g, -5.2, -3.8, 5.2, 5.4, '#f6e3ec', ['NEVER RING!'], '#b8285c', '#e2453c', { seed: 71, hue: 330, doorCol: '#b8285c' });
  shopBuilding(g, 5.4, -3.9, 5.0, 5.2, '#e2f0dc', ['BAKERY'], '#3f7a3a', '#4f9a5c', { seed: 93, hue: 100 });
  // bunga matahari raksasa: tumbuh di shot tree, jadi payung teduh di shade
  giantSun = grp(g, 0.4, 0, -2.2);
  const stem = add(cyl(0.14, 0.24, 5.6, 12), toon({ color: '#3f7a3a' }), 0, 2.8, 0, giantSun);
  for (const sd of [-1, 1]) { const leaf = add(sph(0.85, 14, 10), M.leaf, sd * 0.95, 1.7 + (sd > 0 ? 0.9 : 0), 0.1, giantSun);
    leaf.scale.set(1.6, 0.32, 0.75); leaf.rotation.z = sd * 0.42; }
  const head = grp(giantSun, 0, 5.85, 0.25); head.rotation.x = 0.32;
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2;
    const p = add(sph(0.52, 12, 9), pbr({ color: '#f7c948', roughness: 0.55 }), Math.cos(a) * 1.28, Math.sin(a) * 1.28, 0, head);
    p.scale.set(1.45, 0.5, 0.22); p.rotation.z = a; }
  const disc = add(cyl(1.05, 1.05, 0.3, 26), pbr({ color: '#6a4520', roughness: 0.85 }), 0, 0, 0.05, head);
  disc.rotation.x = Math.PI / 2;
  const r = P.rng(371);
  for (let i = 0; i < 46; i++) { const a = r() * Math.PI * 2, rr = Math.sqrt(r()) * 0.92;
    add(sph(0.075, 8, 6), toon({ color: i % 2 ? '#4a2f16' : '#8a5f2e' }),
      Math.cos(a) * rr, Math.sin(a) * rr, 0.22, head, { cast: false }); }
  giantSun.scale.setScalar(0.02);
  anim((W2, f) => {
    let s = 0.02;
    if (W2.shot === 'tree') s = 0.02 + 0.98 * smooth(Math.min(1, W2.lt / 2.6));
    else if (W2.shot === 'shade') s = 1;
    giantSun.scale.setScalar(Math.max(0.02, s));
    giantSun.rotation.z = Math.sin(f * 0.018) * 0.02;
  });
  sign(g, ['BELLMERE','EST. 1726'], 3.4, 1.15, -3.2, 2.0, -0.7, { bg: '#fdfaf2', fg: '#8a5a1e', border: '#8a5a1e' });
  bucket(g, 3.1, 0.9); bucket(g, -4.3, 0.7, ['#f2c14e', '#ffffff']);
  for (const bx of [-2.2, 2.4]) { add(box(1.9, 0.09, 0.55), M.wood, bx, 0.52, 1.9, g);
    add(box(1.9, 0.5, 0.08), M.wood, bx, 0.95, 2.16, g);
    for (const sx of [-1, 1]) add(box(0.09, 0.52, 0.5), M.iron, bx + sx * 0.82, 0.26, 1.9, g); }
  flowerBeds(g, 372);
}
buildStreet(); buildShopfront(); buildShopin(); buildMarket(); buildWedding(); buildFountain(); buildRival(); buildSquare();
// ---------- benda di tangan ----------
const HELD_PROPS = {
  bell: () => bellProp(0.78),
  pillow: () => { const g = new THREE.Group(); const p = add(sph(0.34, 16, 12), toon({ color: '#f2e8f8' }), 0, 0, 0, g);
    p.scale.set(1.25, 0.72, 0.55); return g; },
  postcard: () => { const g = new THREE.Group(); add(box(0.62, 0.42, 0.03), M.paper, 0, 0, 0, g);
    sign(g, ['BEACH!'], 0.55, 0.3, 0, 0, 0.025, { bg: '#bfe8ff', fg: '#2e5aa8', border: null }); return g; },
};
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
window.renderFrame = (f) => {
  const S = shotAt(f), L = lightFor(S), C = camAt(f), W2 = worldAt(f);
  applyLight(L);
  camera.position.set(...C.pos); camera.up.set(0, 1, 0); camera.lookAt(...C.look); camera.rotateZ(rx(C.roll || 0));
  camera.fov = C.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  // culling set jauh (SwiftShader): hanya set dekat kamera / shot aktif
  for (const [name, g] of Object.entries(SETS))
    g.visible = name === S.set || Math.abs(SETX[name] - camera.position.x) < 78;
  for (const fn of ANIM) fn(W2, f);
  placeSun(L, new THREE.Vector3(...(C.shadowAt || C.look)));
  drawActors([...actorsAt(f, TT), ...fxAt(f, TT)], camera);
  for (const o of Object.values(heldObjs)) o.visible = false;
  const held = heldAt(f);
  if (held && heldObjs[held.prop]) placeHeld(heldObjs[held.prop], held, f);
  sky.position.copy(camera.position);
  for (const c of clouds) c.quaternion.copy(camera.quaternion);
  renderer.setRenderTarget(rtColor); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera);
  const fog = scene.fog; scene.fog = null;
  const sm = renderer.shadowMap.enabled; renderer.shadowMap.enabled = false; renderer.shadowMap.autoUpdate = false;
  swapForNd(true); renderer.setRenderTarget(rtNd); renderer.setClearColor(0x000000, 0); renderer.clear();
  renderer.render(scene, camera); swapForNd(false);
  scene.fog = fog; renderer.shadowMap.enabled = sm; renderer.shadowMap.autoUpdate = true;
  const D = dofAt(f);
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
