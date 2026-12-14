// Video 251 — dunia 3D inked 13 sub-lokasi, bean-head kartu, shader/bayangan upgrade penuh
// (shadow 4096 texel-snap, contact blob ganda, SSAO-lite AO, PBR+IBL prop hero, GI bounce+rim,
//  ACES, bloom threshold sumber cahaya, MSAA8, DOF per shot). Basis: engine-upgrade Soldier.
import * as THREE from './lib/three.module.js';
import * as T from './toon.js';
import * as P from './paint.js';
import { rick } from './rick.js';
import { SHOTS, TOTAL, SETX, shotAt, camAt, transAt, flightCam, dofFor, lightFor, actorsFor, worldFor, fxFor, heldFor } from './story.js';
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
  const bulbMat = new THREE.MeshBasicMaterial({ color: '#fff2c4' });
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
// Deretan rumah latar antar-set (z=-13): frame terbang selalu penuh rumah/
// lingkungan, TIDAK PERNAH tanah/dinding kosong tanpa karakter/aksi.
{ const wallCols = ['#e8dcc4', '#dcc7a8', '#e4d4b8', '#d8c4a4'];
  const roofMat = new THREE.MeshStandardMaterial({ color: '#8e3b2e', roughness: 0.9 });
  const winMat = new THREE.MeshStandardMaterial({ color: '#33404e', roughness: 0.3 });
  for (let x = -30, i = 0; x <= 810; x += 24, i++) {
    const h = 4.6 + ((i * 29) % 10) / 4, w = 9 + ((i * 17) % 4);
    const wall = new THREE.Mesh(new THREE.BoxGeometry(w, h, 6),
      new THREE.MeshStandardMaterial({ color: wallCols[i % 4], roughness: 0.95 }));
    wall.position.set(x, h / 2, -13); wall.castShadow = true; wall.receiveShadow = true; scene.add(wall);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(w * 0.72, 2.2, 4), roofMat);
    roof.position.set(x, h + 1.1, -13); roof.rotation.y = Math.PI / 4; roof.scale.z = 0.62; roof.castShadow = true; scene.add(roof);
    for (let k = -1; k <= 1; k++) {
      const win = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.4, 0.1), winMat);
      win.position.set(x + k * w / 3.2, h * 0.55, -9.95); scene.add(win);
    }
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

// ---------- prop besar realistis ----------
function kiplingHouse(g, x, z, s = 1) { // putih 2 lantai, trim merah, stoop merah (ref 12b rumah asli)
  const h = grp(g, x, 0, z); h.scale.setScalar(s);
  add(tbox(6.4, 5.6, 5.2, 2.2), texM(P.plaster(31, 42), 3, 3, '#f8f4ec'), 0, 2.8, 0, h);
  add(box(6.7, 0.5, 5.5), M.stone, 0, 0.25, 0, h); // fondasi
  const roof = add(new THREE.ConeGeometry(4.9, 2.0, 4), texM(P.roof(9), 4, 2, '#9a8f84'), 0, 6.6, 0, h);
  roof.rotation.y = Math.PI / 4; roof.scale.set(1, 1, 0.82);
  add(box(7.0, 0.22, 5.9), M.woodD, 0, 5.68, 0, h); // eave
  add(tbox(0.55, 1.5, 0.55, 1), texM(P.stone(41, 8, 30, 55), 1, 2), -2.4, 7.0, -0.8, h); // cerobong bata
  const win = (wx, wy) => { add(box(1.06, 1.5, 0.1), M.red, wx, wy, 2.62, h, { cast: false });
    add(box(0.86, 1.3, 0.07), emissive('#ffe2a8', 0.92), wx, wy, 2.66, h, { cast: false });
    add(box(0.06, 1.3, 0.09), M.red, wx, wy, 2.68, h, { cast: false });
    add(box(0.86, 0.06, 0.09), M.red, wx, wy, 2.68, h, { cast: false }); };
  win(-1.9, 4.35); win(1.9, 4.35); win(-1.9, 1.95); win(1.95, 1.95);
  add(box(1.16, 2.35, 0.12), M.red, 0.15, 1.62, 2.62, h, { cast: false }); // kusen pintu merah
  add(box(0.95, 2.15, 0.09), M.white, 0.15, 1.55, 2.66, h, { cast: false });
  add(box(0.6, 0.8, 0.06), M.window, 0.15, 2.05, 2.7, h, { cast: false });
  add(sph(0.055, 10, 8), M.brass, 0.48, 1.5, 2.73, h, { cast: false });
  for (let i = 0; i < 3; i++) add(box(1.7 - i * 0.18, 0.17, 0.42), M.red, 0.15, 0.42 - i * 0.17, 3.0 + i * 0.3, h); // stoop merah
  for (const sx of [-1, 1]) { const rail = add(cyl(0.03, 0.03, 1.15, 8), M.iron, 0.15 + sx * 0.8, 0.75, 3.25, h); rail.rotation.x = 0.5; }
  sign(h, ['503'], 0.62, 0.34, 1.15, 2.85, 2.68, { bg: '#24222a', fg: '#ffffff', border: '#ffffff' });
  return h; }
function colemanStove(g, x, y, z, ry = 0) { // suitcase hijau, lid terbuka, tangki merah (ref 04)
  const s = grp(g, x, y, z, ry); const green = pbr({ color: '#1e6a3e', roughness: 0.4, metalness: 0.35 });
  add(tbox(1.15, 0.34, 0.72, 1), green, 0, 0.17, 0, s);
  const lid = grp(s, 0, 0.36, -0.36); lid.rotation.x = -1.85;
  add(tbox(1.15, 0.72, 0.05, 1), green, 0, 0.36, 0, lid);
  sign(lid, ['Coleman'], 0.5, 0.16, 0, 0.52, 0.035, { bg: '#b8282b', fg: '#ffffff', border: null });
  for (const sx of [-1, 1]) { add(box(0.42, 0.03, 0.55), M.steel, sx * 0.82, 0.33, 0, s); // sayap samping
    const burner = add(cyl(0.13, 0.15, 0.05, 18), M.iron, sx * 0.28, 0.37, 0, s);
    for (let i = 0; i < 3; i++) add(box(0.34, 0.02, 0.035), M.iron, sx * 0.28, 0.42, -0.12 + i * 0.12, s, { cast: false }); }
  const flameM = emissive('#5cb8ff', 1.6); const flames = [];
  for (const sx of [-1, 1]) { const fl = add(new THREE.ConeGeometry(0.11, 0.22, 12), flameM, sx * 0.28, 0.5, 0, s, { cast: false });
    fl.userData.ndSkip = true; flames.push(fl); }
  const pan = add(cyl(0.24, 0.2, 0.07, 20), M.black, -0.28, 0.56, 0, s);
  add(box(0.34, 0.035, 0.07), M.black, -0.28, 0.58, 0.38, s);
  const kettle = grp(s, 0.28, 0.6, 0); add(cyl(0.13, 0.16, 0.2, 18), M.steel, 0, 0.1, 0, kettle);
  add(new THREE.TorusGeometry(0.11, 0.018, 8, 18, Math.PI), M.black, 0, 0.2, 0, kettle);
  const tank = add(cyl(0.13, 0.13, 0.78, 18), M.redMetal, 0, 0.14, 0.52, s); tank.rotation.z = Math.PI / 2; // tangki merah depan
  add(cyl(0.045, 0.045, 0.12, 10), M.brass, 0.3, 0.3, 0.52, s);
  const steam = [];
  for (let i = 0; i < 5; i++) { const st = add(sph(0.07, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.55 }),
      0.28, 0.95, 0, s, { cast: false }); st.userData.ndSkip = true; steam.push(st); }
  anim((W2, f) => { const on = W2.shot === 'stove' ? Math.min(1, W2.lt * 2) : 0.85;
    flames.forEach((fl, i) => { fl.scale.set(on, on * (0.85 + Math.sin(f * 0.7 + i * 2) * 0.22), on); fl.visible = on > 0.05; });
    steam.forEach((st, i) => { const t = ((f * 0.012 + i / 5) % 1); st.position.set(0.28 + Math.sin(t * 9 + i) * 0.08, 0.92 + t * 0.75, 0);
      st.scale.setScalar(0.6 + t * 1.5); st.material.opacity = 0.5 * (1 - t) * on; }); });
  return s; }
function hondaGenerator(g, x, y, z, ry = 0) { // EU2000i merah/hitam suitcase (ref 05)
  const s = grp(g, x, y, z, ry);
  const red = pbr({ color: '#c81e24', roughness: 0.32, metalness: 0.25, envMapIntensity: 1.1 });
  const blk = pbr({ color: '#2b2b30', roughness: 0.55, metalness: 0.2 });
  add(tbox(1.05, 0.78, 0.62, 1), red, 0, 0.45, 0, s);
  add(tbox(1.08, 0.16, 0.65, 1), blk, 0, 0.08, 0, s);
  add(tbox(0.34, 0.72, 0.64, 1), blk, -0.42, 0.48, 0, s); // ujung vent hitam
  for (let i = 0; i < 7; i++) add(box(0.03, 0.045, 0.44), M.iron, -0.6, 0.28 + i * 0.075, 0, s, { cast: false }); // grille
  add(cyl(0.07, 0.07, 0.05, 16), M.iron, -0.6, 0.52, 0, s, { cast: false }).rotation.z = Math.PI / 2;
  const handle = add(new THREE.TorusGeometry(0.3, 0.055, 10, 22, Math.PI), red, -0.05, 0.86, 0, s); handle.scale.set(1.25, 0.62, 1);
  add(cyl(0.09, 0.1, 0.11, 16), blk, 0.34, 0.9, 0, s); // tutup tangki hitam
  sign(s, ['HONDA', 'EU2000i'], 0.56, 0.3, 0.08, 0.58, 0.325, { bg: '#c81e24', fg: '#ffffff', border: null });
  add(box(0.2, 0.3, 0.04), blk, 0.42, 0.42, 0.32, s, { cast: false }); // panel
  const lamp = add(sph(0.035, 10, 8), emissive('#7dff8a', 1.6), 0.42, 0.62, 0.35, s, { cast: false }); lamp.userData.ndSkip = true;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(cyl(0.055, 0.065, 0.06, 10), blk, sx * 0.42, 0.03, sz * 0.24, s);
  anim((W2, f) => { const on = W2.shot === 'generator' || W2.shot === 'bigger' ? Math.min(1, W2.lt * 1.6) : 0;
    s.position.y = y + Math.sin(f * 2.4) * 0.006 * on; s.rotation.z = Math.sin(f * 2.1) * 0.004 * on;
    lamp.material.color.set(on > 0.4 ? '#7dff8a' : '#3a5c3e').multiplyScalar(on > 0.4 ? 1.6 : 1); });
  return s; }
function snowmobile(g, x, y, z, ry = 0) { // hitam/kuning, windshield, ski, track (ref 06)
  const s = grp(g, x, y, z, ry);
  const bodyM = pbr({ color: '#1e1e24', roughness: 0.35, metalness: 0.3, envMapIntensity: 1.1 });
  const yel = pbr({ color: '#f2a81c', roughness: 0.4, metalness: 0.2 });
  const nose = add(tbox(1.15, 0.5, 0.78, 1), bodyM, 0.72, 0.52, 0, s); nose.rotation.z = -0.16;
  add(tbox(1.5, 0.42, 0.72, 1), bodyM, -0.35, 0.5, 0, s);
  for (const sz of [-1, 1]) { const stripe = add(box(0.85, 0.16, 0.04), yel, 0.55, 0.55, sz * 0.4, s, { cast: false }); stripe.rotation.z = -0.16;
    const ski = grp(s, 1.05, 0.1, sz * 0.48); add(box(1.05, 0.05, 0.17), M.black, 0, 0, 0, ski);
    const tip = add(box(0.3, 0.05, 0.17), M.black, 0.6, 0.09, 0, ski); tip.rotation.z = 0.55;
    const strut = add(cyl(0.035, 0.035, 0.55, 8), M.steel, 0.85, 0.36, sz * 0.44, s); strut.rotation.z = 0.4;
    const spring = add(cyl(0.07, 0.07, 0.34, 8), yel, 0.72, 0.48, sz * 0.42, s); spring.rotation.z = 0.55; }
  const track = add(tbox(1.25, 0.52, 0.5, 1), M.black, -0.95, 0.32, 0, s);
  for (let i = 0; i < 6; i++) add(box(0.09, 0.56, 0.54), M.iron, -1.45 + i * 0.2, 0.32, 0, s, { cast: false });
  add(tbox(1.25, 0.24, 0.56, 1), toon({ color: '#2b2b33' }), -0.55, 0.82, 0, s); // jok
  const shield = add(box(0.05, 0.62, 0.72), M.glass, 0.62, 1.08, 0, s, { cast: false }); shield.rotation.z = -0.42; shield.userData.ndSkip = true;
  const bar = add(cyl(0.028, 0.028, 0.72, 8), M.iron, 0.28, 1.12, 0, s); bar.rotation.x = Math.PI / 2;
  add(cyl(0.03, 0.03, 0.42, 8), M.iron, 0.38, 0.92, 0, s).rotation.z = 0.45;
  for (const sz of [-1, 1]) { const hl = add(box(0.06, 0.16, 0.24), emissive('#fff2c0', 1.7), 1.24, 0.62, sz * 0.2, s, { cast: false });
    hl.rotation.z = -0.16; hl.userData.ndSkip = true; }
  return s; }
function cubeVan(g, x, y, z, ry = 0) { // box truck putih (ref 07)
  const s = grp(g, x, y, z, ry);
  add(tbox(3.4, 2.35, 2.0, 2), M.white, -0.9, 1.72, 0, s); // cargo cube
  add(box(3.44, 0.22, 2.04), M.red, -0.9, 2.72, 0, s, { cast: false });
  sign(s, ['TRADE UP', 'MOVING CO.'], 2.2, 0.95, -0.9, 1.95, 1.02, { bg: '#f6f2ea', fg: '#b8282b', border: '#b8282b' });
  const cab = grp(s, 1.55, 0, 0);
  add(tbox(1.5, 1.05, 1.9, 1.6), pbr({ color: '#e8e2d4', roughness: 0.35, metalness: 0.3 }), 0, 0.95, 0, cab);
  add(tbox(1.25, 0.85, 1.84, 1.6), pbr({ color: '#e8e2d4', roughness: 0.35, metalness: 0.3 }), -0.08, 1.85, 0, cab);
  const shield = add(box(0.06, 0.72, 1.6), M.window, 0.56, 1.92, 0, cab, { cast: false }); shield.rotation.z = -0.18;
  for (const sz of [-1, 1]) { add(box(0.85, 0.6, 0.05), M.window, -0.05, 1.95, sz * 0.94, cab, { cast: false });
    add(box(0.22, 0.16, 0.05), emissive('#ffe2a8', 1.2), 0.76, 0.95, sz * 0.72, cab, { cast: false }); }
  add(box(0.18, 0.32, 1.95), M.iron, 0.78, 0.5, 0, cab);
  const door = grp(s, -2.6, 1.72, 0.55); // pintu belakang terbuka
  const dp = add(tbox(0.06, 2.2, 0.95, 1.6), M.white, 0, 0, 0.48, door);
  anim((W2, f) => { door.rotation.y = W2.shot === 'van' ? -0.4 - Math.min(1, W2.lt) * 1.5 : -1.9; });
  const wheel = (wx, wz) => { const w = grp(s, wx, 0.48, wz);
    const tire = add(cyl(0.48, 0.48, 0.32, 22), M.black, 0, 0, 0, w); tire.rotation.x = Math.PI / 2;
    const hub = add(cyl(0.22, 0.22, 0.34, 16), M.steel, 0, 0, 0, w, { cast: false }); hub.rotation.x = Math.PI / 2; };
  wheel(1.55, 0.95); wheel(1.55, -0.95); wheel(-1.9, 0.95); wheel(-1.9, -0.95);
  add(box(4.6, 0.3, 1.7), M.iron, -0.2, 0.55, 0, s);
  return s; }

// ---------- 13 sub-lokasi ----------
function buildKipling() {
  const g = setGroup('kipling');
  ground(g, M.grass); const road = add(new THREE.PlaneGeometry(46, 5.5), M.asphalt, 0, 0.0, 6.2, g, { cast: false }); road.rotation.x = -Math.PI / 2;
  const walk = add(new THREE.PlaneGeometry(3.2, 7), M.stone, 0.15, 0.01, 3.4, g, { cast: false }); walk.rotation.x = -Math.PI / 2;
  kiplingHouse(g, 0, -3.4, 1);
  // giant paperclip sculpture Bell Park (ref 11b)
  const sculpt = grp(g, 3.55, 0, -0.5); add(cyl(0.85, 1.0, 0.5, 20), M.stone, 0, 0.25, 0, sculpt);
  const big = paperclip(3.1); big.position.y = 2.15; big.rotation.z = 0.1; sculpt.add(big);
  sign(sculpt, ['KIPLING'], 1.5, 0.42, 0, 0.28, 0.92, { bg: '#24222a', fg: '#ffd94e', border: '#ffd94e' });
  fence(g, -7.5, -1.6, 2.6); fence(g, 1.9, 7.5, 2.6);
  tree(g, -5.2, -1.5, 1.25, false, 3); tree(g, 6.8, -3.6, 1.1, true, 5); tree(g, -7.6, -4.5, 1.0, true, 8);
  tree(g, -4.4, 3.6, 0.8, false, 11); bush(g, -3.4, 0.6, 1.1); bush(g, 3.2, 0.4, 1); bush(g, -2.6, -0.4, 0.8);
  rock(g, 5.6, 2.2, 0.8); rock(g, -5.8, 1.8, 0.6); grassTufts(g, 90, 21, 11, 0.5);
  lampPost(g, -3.8, 4.6, true); lampPost(g, 4.2, 4.6, true);
  bgBuilding(g, -11.5, -7, 5, 4.5, 4, M.plaster2, '#ffe2a8', 0.5, 4);
  bgBuilding(g, 11.5, -7.5, 5.5, 5.5, 4, M.plaster, '#ffe2a8', 0.45, 6);
  sign(g, ['MAIN ST'], 1.7, 0.45, -4.6, 2.6, 3.2, { bg: '#1e6a3e', fg: '#ffffff', border: '#ffffff' });
  add(cyl(0.04, 0.04, 2.6, 8), M.iron, -4.6, 1.3, 3.18, g);
  // kalender raksasa di porch (shot calendar)
  const cal = grp(g, 2.75, 0, 1.25); cal.rotation.y = -0.28;
  add(box(1.5, 1.9, 0.08), M.woodD, 0, 1.45, -0.05, cal);
  sign(cal, ['JULY', '12, 2006'], 1.34, 1.7, 0, 1.45, 0.01, { bg: '#fdfaf2', fg: '#b8282b', border: '#b8282b' });
  const page = grp(cal, 0, 2.38, 0.03); add(box(1.34, 1.7, 0.02), M.paper, 0, -0.85, 0, page, { cast: false });
  anim((W2, f) => { page.rotation.x = W2.shot === 'calendar' ? -Math.min(1, W2.lt / 1.4) * 2.6 : (W2.t > 86 ? -2.6 : 0); });
  // ikon STORY melayang (shot value/stories)
  const icons = grp(g, -0.2, 2.9, -0.6);
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2;
    const pc = paperclip(0.42, i % 2 ? M.gold : M.redMetal); pc.position.set(Math.cos(a) * 1.7, Math.sin(a * 2) * 0.35, Math.sin(a) * 0.8);
    pc.rotation.z = a; icons.add(pc); }
  anim((W2, f) => { icons.visible = ['value', 'stories', 'chain'].includes(W2.shot);
    icons.rotation.y = f * 0.02; icons.position.y = 2.9 + Math.sin(f * 0.05) * 0.12; });
}
function buildApartment() {
  const g = setGroup('apartment');
  interior(g, texM(P.plaster(51, 32), 3, 2, '#f0dfc2'), M.plank);
  const desk = table(g, -0.4, -1.7, 3.4, 1.25, 0.92);
  // laptop era 2005 + layar TRADE UP
  const lap = grp(g, -0.75, 0.97, -1.75); lap.rotation.y = 0.22;
  add(tbox(0.85, 0.07, 0.62, 1), pbr({ color: '#c8ccd2', roughness: 0.4, metalness: 0.4 }), 0, 0.035, 0, lap);
  for (let r2 = 0; r2 < 4; r2++) for (let c2 = 0; c2 < 10; c2++)
    add(box(0.06, 0.02, 0.06), M.black, -0.34 + c2 * 0.075, 0.08, -0.14 + r2 * 0.085, lap, { cast: false });
  const scr = grp(lap, 0, 0.07, -0.3); scr.rotation.x = -0.32;
  add(tbox(0.88, 0.62, 0.05, 1), M.black, 0, 0.31, 0, scr);
  sign(scr, ['TRADE UP!', 'bigger or better'], 0.78, 0.52, 0, 0.31, 0.035, { bg: '#1c3a5c', fg: '#7dffb0', border: null });
  const mug = grp(g, 0.35, 0.97, -1.55); add(cyl(0.09, 0.075, 0.16, 16), M.red, 0, 0.08, 0, mug);
  add(new THREE.TorusGeometry(0.055, 0.016, 8, 16, Math.PI), M.red, 0.1, 0.08, 0, mug).rotation.z = -Math.PI / 2;
  // telepon desk 2005
  const ph = grp(g, 0.95, 0.97, -1.85); ph.rotation.y = -0.4;
  add(tbox(0.42, 0.14, 0.34, 1), M.black, 0, 0.07, 0, ph);
  const handset = add(box(0.4, 0.09, 0.13), M.black, 0, 0.19, 0, ph);
  anim((W2, f) => { const ring = W2.shot === 'phone'; ph.position.y = 0.97 + (ring ? Math.abs(Math.sin(f * 1.4)) * 0.03 : 0);
    ph.rotation.z = ring ? Math.sin(f * 1.4) * 0.05 : 0; });
  // peta Kanada + rute menyala
  const mapC = document.createElement('canvas'); mapC.width = 768; mapC.height = 512; const mg = mapC.getContext('2d');
  mg.fillStyle = '#dcebf5'; mg.fillRect(0, 0, 768, 512); mg.fillStyle = '#a8c890';
  mg.beginPath(); mg.moveTo(60, 300); mg.lineTo(120, 170); mg.lineTo(300, 110); mg.lineTo(520, 90); mg.lineTo(680, 160);
  mg.lineTo(700, 300); mg.lineTo(560, 380); mg.lineTo(330, 400); mg.lineTo(140, 380); mg.closePath(); mg.fill();
  mg.strokeStyle = '#5c7a4a'; mg.lineWidth = 6; mg.stroke();
  mg.fillStyle = '#24222a'; mg.font = '900 44px Arial'; mg.textAlign = 'center'; mg.fillText('CANADA', 384, 250);
  const mapTex = new THREE.CanvasTexture(mapC); mapTex.colorSpace = THREE.SRGBColorSpace;
  const map = add(new THREE.PlaneGeometry(3.3, 2.2), new THREE.MeshBasicMaterial({ map: mapTex }), 1.9, 3.35, -4.4, g, { cast: false });
  add(box(3.45, 2.35, 0.07), M.woodD, 1.9, 3.35, -4.46, g, { cast: false });
  const routePts = [[0.75, 2.85], [1.5, 3.15], [2.3, 2.95], [2.95, 3.4], [3.25, 3.0]].map(([x, y]) => new THREE.Vector3(x, y, -4.34));
  const route = add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(routePts), 40, 0.022, 8), emissive('#ff4a3c', 1.35), 0, 0, 0, g, { cast: false });
  route.userData.ndSkip = true;
  routePts.forEach((p, i) => { const pin = add(sph(0.07, 12, 10), emissive('#ffd94e', 1.3), p.x, p.y, -4.32, g, { cast: false });
    pin.userData.ndSkip = true; anim((W2, f) => { const s = 1 + Math.sin(f * 0.16 + i * 1.4) * 0.35; pin.scale.setScalar(s); }); });
  // rak buku + sofa + lampu lantai
  const shelf = grp(g, -4.9, 0, -4.1);
  add(tbox(2.2, 3.4, 0.42, 1.6), M.wood, 0, 1.7, 0, shelf);
  const r = P.rng(9); const cols = ['#b8282b', '#2e5aa8', '#1e6a3e', '#e0a81c', '#7a3a6a', '#e8762b'];
  for (let sh = 0; sh < 4; sh++) for (let i = 0; i < 9; i++)
    add(box(0.16, 0.52 + r() * 0.18, 0.3), toon({ color: cols[(i + sh * 3) % 6] }), -0.9 + i * 0.22, 0.55 + sh * 0.8, 0.1, shelf, { cast: false });
  const sofa = grp(g, 3.6, 0, -2.6); sofa.rotation.y = -0.35;
  add(tbox(2.6, 0.62, 1.1, 1.6), toon({ color: '#3f7a8c' }), 0, 0.45, 0, sofa);
  add(tbox(2.6, 0.95, 0.32, 1.6), toon({ color: '#356a7a' }), 0, 0.95, -0.42, sofa);
  for (const sx of [-1, 1]) add(tbox(0.34, 0.5, 1.1, 1.2), toon({ color: '#356a7a' }), sx * 1.28, 0.85, 0, sofa);
  add(tbox(0.62, 0.62, 0.16, 1), toon({ color: '#e0a81c' }), -0.7, 0.95, -0.2, sofa).rotation.z = 0.2;
  chair(g, -2.4, -0.8, Math.PI); chair(g, 2.7, -0.7, Math.PI + 0.4);
  lampPost(g, -3.6, -3.4, true);
  // ring 14 ikon trade melayang (shot icons)
  const ring = grp(g, 0, 2.8, -0.7);
  const mini = [() => paperclip(0.5), () => fishPen(), () => doorknob(), () => keyProp(0.9), () => snowGlobe(), () => appleProp(), () => cookieProp()];
  for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; const m = mini[i % mini.length]();
    m.position.set(Math.cos(a) * 2.5, Math.sin(a * 2) * 0.4, Math.sin(a) * 1.1); m.scale.multiplyScalar(0.85); ring.add(m); }
  anim((W2, f) => { ring.visible = W2.shot === 'icons'; ring.rotation.y = f * 0.035; ring.position.y = 2.8 + Math.sin(f * 0.06) * 0.1; });
  // kalender dinding 2005
  sign(g, ['2005', 'JULY 12'], 1.15, 1.45, -2.9, 3.5, -4.42, { bg: '#fdfaf2', fg: '#b8282b', border: '#24222a' });
  // remah roti + pensil di meja (shot crumb/supplies)
  const crumb = add(new THREE.DodecahedronGeometry(0.09, 0), toon({ color: '#d8a84a' }), 0.15, 1.02, -1.35, g);
  anim((W2, f) => { crumb.visible = W2.shot === 'crumb'; crumb.position.y = 1.02 + Math.abs(Math.sin(f * 0.18)) * 0.16; crumb.rotation.y = f * 0.08; });
  for (let i = 0; i < 4; i++) { const pen = add(cyl(0.022, 0.022, 0.5, 8), toon({ color: cols[i] }), -1.55 + i * 0.09, 1.0, -1.3, g, { cast: false });
    pen.rotation.z = Math.PI / 2; pen.rotation.y = 0.4 + i * 0.15; }
}
function streetSet(name, signText, opts = {}) {
  const g = setGroup(name);
  ground(g, opts.groundMat || M.grass);
  const road = add(new THREE.PlaneGeometry(46, 6), M.asphalt, 0, 0.0, 4.6, g, { cast: false }); road.rotation.x = -Math.PI / 2;
  const walk = add(new THREE.PlaneGeometry(46, 3.4), M.stone, 0, 0.01, 0.4, g, { cast: false }); walk.rotation.x = -Math.PI / 2;
  for (let i = 0; i < 9; i++) add(box(1.6, 0.02, 0.22), M.white, -16 + i * 4, 0.02, 4.6, g, { cast: false });
  const mats = [M.plaster, M.plaster2, texM(P.plaster(61, 12), 2, 2, '#e8c8a8'), texM(P.plaster(71, 200), 2, 2, '#b8cce0')];
  [-13, -8.2, 8.2, 13].forEach((x, i) => bgBuilding(g, x, -6.5, 4.6, 5 + (i % 3) * 1.6, 4, mats[i % 4], '#ffe2a8', opts.lit ?? 0.4, i + 2));
  bgBuilding(g, 0, -9.5, 7, 8.5, 4.5, mats[1], '#ffe2a8', opts.lit ?? 0.4, 9);
  tree(g, -5.4, -1.8, 1.05, false, 4); tree(g, 5.6, -2.0, 1.15, false, 6); tree(g, -7.8, 1.8, 0.85, true, 8);
  bush(g, -3.6, -2.6, 1); bush(g, 3.8, -2.7, 1.1); grassTufts(g, 60, 33, 12, -2.5);
  lampPost(g, -4.4, 2.6, opts.lamps); lampPost(g, 4.6, 2.6, opts.lamps);
  if (signText) { sign(g, [signText], 2.6, 0.72, 0, 4.35, -4.2, { bg: '#1c3a5c', fg: '#ffffff', border: '#ffffff' });
    add(cyl(0.05, 0.05, 4.3, 8), M.iron, -1.5, 2.15, -4.25, g); add(cyl(0.05, 0.05, 4.3, 8), M.iron, 1.5, 2.15, -4.25, g); }
  return g; }
function buildWorkshop() {
  const g = setGroup('workshop');
  interior(g, texM(P.plaster(81, 36), 3, 2, '#e6d3ae'), M.plank);
  const bench = table(g, 0, -1.9, 4.6, 1.3, 0.95, M.woodD);
  // pintu dengan doorknob contoh + rak knob
  const door = grp(g, -3.1, 0, -4.2); add(tbox(1.5, 3.3, 0.14, 1.6), toon({ color: '#7a4a2e' }), 0, 1.65, 0, door);
  for (const py of [0.85, 2.15]) add(box(1.05, 1.05, 0.05), M.woodD, 0, py, 0.09, door, { cast: false });
  const dk = doorknob(); dk.position.set(0.5, 1.55, 0.22); dk.scale.setScalar(1.15); door.add(dk);
  const shelf = grp(g, 3.4, 0, -4.15);
  for (let sh = 0; sh < 3; sh++) { add(box(3.0, 0.09, 0.55), M.wood, 0, 1.1 + sh * 0.95, 0, shelf);
    for (let i = 0; i < 5; i++) { const k2 = doorknob(); k2.position.set(-1.2 + i * 0.6, 1.42 + sh * 0.95, 0.1);
      k2.scale.setScalar(0.72); shelf.add(k2); } }
  // alat: gergaji, palu, pahat, kayu
  for (let i = 0; i < 5; i++) add(tbox(1.5, 0.14, 0.3, 1), M.wood, -1.6 + (i % 2) * 0.15, 1.07 + i * 0.15, -2.15, g).rotation.y = (i % 2) * 0.12;
  const saw = grp(g, 1.3, 1.12, -1.65); saw.rotation.y = 0.5;
  add(box(0.95, 0.2, 0.025), M.steel, 0, 0.1, 0, saw); add(box(0.24, 0.3, 0.07), M.woodD, -0.58, 0.1, 0, saw);
  const hammer = grp(g, 0.55, 1.06, -1.5); hammer.rotation.y = -0.6;
  add(cyl(0.03, 0.035, 0.62, 8), M.wood, 0, 0.03, 0, hammer).rotation.z = Math.PI / 2;
  add(box(0.16, 0.11, 0.11), M.iron, 0.34, 0.05, 0, hammer);
  sign(g, ['WORKSHOP'], 2.2, 0.6, 0.4, 4.6, -4.42, { bg: '#5a3d22', fg: '#ffd94e', border: '#ffd94e' });
  chair(g, 2.2, -0.7, Math.PI + 0.3); lampPost(g, -4.6, -3.2, true);
  const knobBig = doorknob(); knobBig.position.set(1.15, 1.35, 0.9); knobBig.scale.setScalar(1.75); g.add(knobBig);
  anim((W2, f) => { knobBig.visible = W2.shot === 'knobjoke'; knobBig.rotation.y = Math.sin(f * 0.04) * 0.5;
    knobBig.position.y = 1.35 + Math.sin(f * 0.07) * 0.08; });
}
function buildCampsite() {
  const g = setGroup('campsite');
  ground(g, M.grass); const dirt = add(new THREE.CircleGeometry(4.6, 26), M.dirt, 0, 0.005, -0.4, g, { cast: false }); dirt.rotation.x = -Math.PI / 2;
  mountains(g, 5, true, -30);
  for (let i = 0; i < 11; i++) { const x = -14 + i * 2.8 + (i % 3) * 0.7; if (Math.abs(x) < 4.5) continue;
    tree(g, x, -6.5 - (i % 4), 1.15 + (i % 3) * 0.25, true, i + 3); }
  tree(g, -5.6, -2.4, 1.3, true, 14); tree(g, 6.0, -2.8, 1.2, false, 15); tree(g, -6.8, 2.2, 0.95, true, 16);
  // tenda
  const tent = grp(g, -3.6, 0, -3.4); tent.rotation.y = 0.5;
  const tri = new THREE.Shape(); tri.moveTo(-1.5, 0); tri.lineTo(1.5, 0); tri.lineTo(0, 1.9); tri.closePath();
  add(new THREE.ExtrudeGeometry(tri, { depth: 2.8, bevelEnabled: false }), toon({ color: '#e8762b' }), 0, 0, -1.4, tent);
  const tri2 = new THREE.Shape(); tri2.moveTo(-0.55, 0); tri2.lineTo(0.55, 0); tri2.lineTo(0, 1.05); tri2.closePath();
  add(new THREE.ExtrudeGeometry(tri2, { depth: 0.06, bevelEnabled: false }), M.black, 0, 0.02, 1.42, tent, { cast: false });
  add(cyl(0.03, 0.03, 3.0, 8), M.iron, 0, 1.92, 0, tent).rotation.x = Math.PI / 2;
  // meja piknik + kompor di atasnya
  const pic = table(g, 0.1, -1.15, 3.0, 1.25, 0.8, M.wood);
  const stoveObj = colemanStove(g, 0.1, 0.85, -1.15, 0.06); stoveObj.scale.setScalar(1.32);
  add(box(2.6, 0.08, 0.42), M.wood, 0.1, 0.48, -0.28, g); add(box(2.6, 0.08, 0.42), M.wood, 0.1, 0.48, -2.02, g);
  // api unggun + batu + kayu
  const fire = grp(g, 3.1, 0, 0.9);
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28; rock(fire, Math.cos(a) * 0.62, Math.sin(a) * 0.62, 0.55); }
  for (let i = 0; i < 4; i++) { const log = add(cyl(0.07, 0.08, 0.85, 8), M.woodD, 0, 0.12, 0, fire); log.rotation.z = Math.PI / 2.3; log.rotation.y = i * 0.8; }
  const flames = [];
  for (let i = 0; i < 3; i++) { const fl = add(new THREE.ConeGeometry(0.24 - i * 0.06, 0.75 - i * 0.14, 10),
      emissive(['#ff7a2b', '#ffa53c', '#ffd94e'][i], 1.5), 0, 0.45, 0, fire, { cast: false }); fl.userData.ndSkip = true; flames.push(fl); }
  anim((W2, f) => flames.forEach((fl, i) => { fl.scale.set(1 + Math.sin(f * 0.5 + i * 2) * 0.16, 1 + Math.sin(f * 0.62 + i) * 0.24, 1);
    fl.rotation.y = f * 0.06 + i; }));
  bush(g, -2.8, 1.4, 1); bush(g, 4.6, -1.6, 1.15); rock(g, -4.8, 0.6, 1); rock(g, 5.4, 1.6, 0.8);
  grassTufts(g, 110, 41, 12, -0.5);
  sign(g, ['AMHERST', 'CAMP'], 1.9, 0.85, -4.9, 1.7, -0.6, { bg: '#5a3d22', fg: '#ffffff', border: '#ffffff', ry: 0.4 });
  add(cyl(0.05, 0.05, 1.7, 8), M.woodD, -4.9, 0.85, -0.62, g);
}
function buildDriveway() {
  const g = setGroup('driveway');
  ground(g, M.grass);
  const drive = add(new THREE.PlaneGeometry(9, 13), M.asphalt, 0.4, 0.005, 1.5, g, { cast: false }); drive.rotation.x = -Math.PI / 2;
  for (let i = 0; i < 5; i++) add(box(8.6, 0.015, 0.09), M.stone, 0.4, 0.02, -2.5 + i * 2.4, g, { cast: false });
  // rumah + garasi California
  const house = grp(g, -1.2, 0, -6.2);
  add(tbox(8.5, 3.6, 4.5, 2.4), texM(P.plaster(91, 30), 3, 2, '#f2e0bc'), 0, 1.8, 0, house);
  const rf = add(new THREE.ConeGeometry(6.2, 2.0, 4), texM(P.roof(9), 4, 2, '#a85a3c'), 0, 4.6, 0, house);
  rf.rotation.y = Math.PI / 4; rf.scale.set(1, 1, 0.62);
  for (const wx of [-3.1, 2.9]) { add(box(1.5, 1.5, 0.1), M.white, wx, 2.1, 2.28, house, { cast: false });
    add(box(1.3, 1.3, 0.07), emissive('#ffe2a8', 0.9), wx, 2.1, 2.32, house, { cast: false }); }
  add(box(1.15, 2.5, 0.12), toon({ color: '#7a3a2e' }), -0.9, 1.25, 2.28, house, { cast: false });
  const garage = grp(g, 5.6, 0, -5.6);
  add(tbox(4.4, 3.1, 4.2, 2.2), texM(P.plaster(95, 34), 2, 2, '#e8d8b8'), 0, 1.55, 0, garage);
  add(box(4.7, 0.25, 4.5), M.woodD, 0, 3.22, 0, garage);
  add(box(3.4, 2.5, 0.1), toon({ color: '#c8c2b4' }), 0, 1.3, 2.12, garage, { cast: false });
  for (let i = 0; i < 5; i++) add(box(3.4, 0.06, 0.06), M.iron, 0, 0.35 + i * 0.5, 2.18, garage, { cast: false });
  hondaGenerator(g, 0.15, 0.02, -0.75, 0.35);
  // kabel ke lampu kerja + toolbox + ban cadangan
  const cablePts = [new THREE.Vector3(0.6, 0.35, -0.6), new THREE.Vector3(1.5, 0.06, 0.3), new THREE.Vector3(2.3, 0.06, -0.5), new THREE.Vector3(2.55, 0.9, -1.1)];
  add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cablePts), 30, 0.028, 8), M.black, 0, 0, 0, g, { cast: false });
  const workLamp = grp(g, 2.6, 0, -1.2);
  for (let i = 0; i < 3; i++) { const leg = add(cyl(0.025, 0.025, 1.15, 8), M.iron, Math.cos(i * 2.1) * 0.3, 0.55, Math.sin(i * 2.1) * 0.3, workLamp);
    leg.rotation.z = Math.cos(i * 2.1) * 0.4; leg.rotation.x = -Math.sin(i * 2.1) * 0.4; }
  const lampHead = add(box(0.42, 0.32, 0.14), emissive('#fff2c0', 1.55), 0, 1.18, 0, workLamp, { cast: false }); lampHead.userData.ndSkip = true;
  const tb = grp(g, -1.9, 0, -0.4); tb.rotation.y = 0.4;
  add(tbox(0.85, 0.42, 0.45, 1), M.redMetal, 0, 0.21, 0, tb);
  add(new THREE.TorusGeometry(0.2, 0.035, 8, 18, Math.PI), M.iron, 0, 0.44, 0, tb);
  const tire = add(new THREE.TorusGeometry(0.42, 0.17, 12, 24), M.black, -3.1, 0.45, -1.6, g); tire.rotation.y = 0.4;
  tree(g, -6.4, -2.6, 1.25, false, 7); tree(g, 7.6, -1.4, 1.05, false, 9);
  bush(g, -4.6, -3.4, 1.1); bush(g, 3.9, -3.2, 1); grassTufts(g, 70, 43, 12, 0);
  fence(g, -8.5, -5.2, -0.5, M.wood); fence(g, 5.6, 8.5, -0.5, M.wood);
}
function buildQueens() {
  const g = streetSet('queens', null, { lit: 0.75, lamps: true });
  // storefront + neon PARTY
  const shop = grp(g, 0, 0, -4.6);
  add(tbox(7.5, 4.6, 1.2, 2.4), texM(P.stone(101, 14, 26, 58), 3, 2), 0, 2.3, 0, shop);
  add(box(7.9, 0.4, 1.6), M.black, 0, 4.75, 0, shop);
  for (const wx of [-2.3, 0, 2.3]) { add(box(1.9, 2.3, 0.1), M.black, wx, 1.45, 0.62, shop, { cast: false });
    add(box(1.7, 2.1, 0.06), emissive('#ffd9a0', 1.0), wx, 1.45, 0.66, shop, { cast: false }); }
  const awning = add(box(7.6, 0.08, 1.5), toon({ color: '#7a3a8c' }), 0, 2.85, 1.15, shop); awning.rotation.x = 0.32;
  for (let i = 0; i < 8; i++) add(box(0.55, 0.1, 1.52), M.white, -3.3 + i * 0.95, 2.86, 1.15, shop, { cast: false }).rotation.x = 0.32;
  const neon = sign(shop, ['PARTY'], 4.6, 1.35, 0, 3.95, 0.72, { bg: '#1c1030', fg: '#ff5ce8', border: '#5ce8ff' });
  const neonLight = new THREE.PointLight('#ff5ce8', 0, 14, 1.6); neonLight.position.set(0, 3.9, 1.6); shop.add(neonLight);
  anim((W2, f) => { const on = W2.shot === 'neon' ? (W2.lt < 0.5 ? (Math.sin(f * 2.2) > -0.2 ? 1 : 0.15) : 1) : 0.85;
    neon.material.color.setScalar(0.35 + on * 0.95); neonLight.intensity = on * 26; });
  // party kit: kotak, balon, confetti cannon, meja
  const kit = grp(g, 0.9, 0, -1.7);
  add(tbox(1.5, 0.85, 0.95, 1.2), toon({ color: '#7a3a8c' }), 0, 0.43, 0, kit);
  sign(kit, ['PARTY KIT'], 1.3, 0.42, 0, 0.48, 0.5, { bg: '#ffd94e', fg: '#7a1e6a', border: '#7a1e6a' });
  const balloonCols = ['#e2453c', '#f2c14e', '#3fa8d8', '#4f9a5c', '#ff5ce8'];
  for (let i = 0; i < 5; i++) { const b = grp(g, -2.2 + i * 0.55, 0, -1.9 + (i % 2) * 0.4);
    add(cyl(0.012, 0.012, 1.7, 6), M.white, 0, 0.85, 0, b, { cast: false });
    const bal = add(sph(0.3, 16, 12), pbr({ color: balloonCols[i], roughness: 0.25, metalness: 0.1, envMapIntensity: 1.2 }), 0, 2.0, 0, b);
    bal.scale.y = 1.18; anim((W2, f) => { b.rotation.z = Math.sin(f * 0.05 + i * 1.7) * 0.09; b.position.y = Math.sin(f * 0.07 + i) * 0.06; }); }
  table(g, -2.6, -0.9, 2.0, 0.95, 0.85);
  for (let i = 0; i < 4; i++) { const cup = add(cyl(0.07, 0.055, 0.16, 12), toon({ color: balloonCols[i] }), -3.2 + i * 0.42, 0.98, -0.9, g, { cast: false }); }
}

function buildSnowfield() {
  const g = setGroup('snowfield');
  ground(g, M.snowG, 52, 38);
  const track = add(new THREE.PlaneGeometry(30, 2.6), texM(P.plaster(111, 210), 14, 2, '#dbe8f4'), 0, 0.005, 0.1, g, { cast: false });
  track.rotation.x = -Math.PI / 2;
  mountains(g, 12, true, -32);
  for (let i = 0; i < 13; i++) { const x = -16 + i * 2.7; if (Math.abs(x) < 5) continue;
    const t = tree(g, x, -6 - (i % 4) * 1.6, 1.2 + (i % 3) * 0.3, true, i + 20);
    add(new THREE.ConeGeometry(0.85, 0.7, 10), M.snow, x, 3.6 + (i % 3) * 0.5, -6 - (i % 4) * 1.6, g, { cast: false }); }
  tree(g, -6.2, -2.6, 1.35, true, 33); tree(g, 6.6, -3.0, 1.25, true, 34);
  for (let i = 0; i < 10; i++) { const m = add(sph(0.8 + (i % 3) * 0.35, 14, 10), M.snow, -9 + i * 2.05, 0.12, 2.6 + (i % 2) * 1.3, g, { cast: false }); m.scale.y = 0.42; }
  grassTufts(g, 50, 55, 12, -2, true);
  sign(g, ['QUEBEC'], 2.2, 0.65, -4.7, 2.0, -2.2, { bg: '#1c4a7a', fg: '#ffffff', border: '#ffffff', ry: 0.35 });
  add(cyl(0.05, 0.05, 2.0, 8), M.woodD, -4.7, 1.0, -2.25, g);
  const sled = snowmobile(g, -2.2, 0.02, 0, -0.55);
  anim((W2, f) => { if (W2.shot === 'snowmobile') { const k = Math.min(1, W2.lt / 1.9), e = k * k * (3 - 2 * k);
      sled.position.x = -2.2 + e * 3.6; sled.position.y = 0.02 + Math.abs(Math.sin(f * 0.9)) * 0.03; sled.rotation.z = Math.sin(f * 0.7) * 0.02; }
    else if (W2.shot === 'slip') { sled.position.x = 1.55; sled.position.y = 0.02; }
    else { sled.position.x = -2.2; sled.position.y = 0.02; } });
  // salju jatuh
  const snowPts = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ color: '#ffffff', size: 0.07, transparent: true, opacity: 0.9 }));
  { const r = P.rng(77), pos = []; for (let i = 0; i < 420; i++) pos.push((r() - 0.5) * 26, r() * 9, -6 + r() * 12);
    snowPts.geometry.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); }
  snowPts.userData.ndSkip = true; g.add(snowPts);
  anim((W2, f) => { snowPts.position.y = -((f * 0.035) % 3); snowPts.position.x = Math.sin(f * 0.01) * 0.8; });
  const snowman = grp(g, 4.9, 0, -1.8);
  add(sph(0.55, 18, 14), M.snow, 0, 0.45, 0, snowman); add(sph(0.4, 16, 12), M.snow, 0, 1.15, 0, snowman); add(sph(0.28, 14, 10), M.snow, 0, 1.68, 0, snowman);
  const nose = add(new THREE.ConeGeometry(0.06, 0.34, 10), toon({ color: '#e8762b' }), 0, 1.68, 0.36, snowman); nose.rotation.x = Math.PI / 2;
  for (const sx of [-1, 1]) add(sph(0.04, 8, 6), M.black, sx * 0.1, 1.78, 0.25, snowman, { cast: false });
  add(cyl(0.3, 0.3, 0.06, 16), M.black, 0, 1.94, 0, snowman); add(cyl(0.2, 0.2, 0.3, 16), M.black, 0, 2.1, 0, snowman);
}
function buildYahk() {
  const g = setGroup('yahk');
  ground(g, M.grass);
  const road = add(new THREE.PlaneGeometry(46, 5.2), M.asphalt, 0, 0.0, 3.4, g, { cast: false }); road.rotation.x = -Math.PI / 2;
  for (let i = 0; i < 9; i++) add(box(1.7, 0.02, 0.22), M.white, -16 + i * 4, 0.02, 3.4, g, { cast: false });
  mountains(g, 18, true, -30);
  const lake = add(new THREE.CircleGeometry(7.5, 30), pbr({ color: '#3f8fc4', roughness: 0.12, metalness: 0.35, envMapIntensity: 1.5 }), -8.5, 0.01, -9, g, { cast: false });
  lake.rotation.x = -Math.PI / 2; lake.scale.set(1.35, 0.62, 1); lake.userData.ndSkip = true;
  for (let i = 0; i < 12; i++) { const x = -15 + i * 2.8; if (Math.abs(x) < 5.5) continue; tree(g, x, -5.5 - (i % 3) * 1.8, 1.2 + (i % 3) * 0.28, true, i + 40); }
  tree(g, -5.8, -1.6, 1.3, true, 51); tree(g, 6.4, -2.2, 1.2, false, 52);
  sign(g, ['YAHK', 'BRITISH COLUMBIA'], 2.9, 1.05, -4.4, 2.1, -1.8, { bg: '#5a3d22', fg: '#ffd94e', border: '#ffd94e', ry: 0.3 });
  add(cyl(0.06, 0.06, 2.1, 8), M.woodD, -5.3, 1.05, -1.95, g); add(cyl(0.06, 0.06, 2.1, 8), M.woodD, -3.5, 1.05, -1.65, g);
  // dua kursi trip + koper
  for (const cx of [-0.85, 0.85]) { const ch = chair(g, cx, -1.55, 0.15, toon({ color: '#c0453e' }));
    add(box(0.5, 0.5, 0.08), toon({ color: '#e8762b' }), cx, 0.82, -1.72, g, { cast: false }); }
  const suit = grp(g, 1.85, 0, -1.3); suit.rotation.y = -0.4;
  add(tbox(0.72, 0.95, 0.3, 1), toon({ color: '#2e5aa8' }), 0, 0.48, 0, suit);
  add(new THREE.TorusGeometry(0.16, 0.03, 8, 16, Math.PI), M.black, 0, 0.98, 0, suit);
  const vanObj = cubeVan(g, 3.55, 0.02, -1.35, Math.PI - 0.25); vanObj.scale.setScalar(0.94);
  bush(g, -3.4, -2.8, 1.1); bush(g, 4.8, -3.0, 1); rock(g, -5.2, 0.8, 0.9); grassTufts(g, 90, 61, 12, -1);
}
function buildStudio() {
  const g = setGroup('studio');
  interior(g, texM(P.plaster(121, 260), 3, 2, '#4a4266'), texM(P.planks(3), 8, 8, '#8a7a9a'));
  // panel akustik dinding
  const cols = ['#6a3a8c', '#3a5a9c', '#8c3a5a', '#3a8c7a'];
  for (let i = 0; i < 8; i++) for (let j = 0; j < 3; j++)
    add(box(0.95, 0.95, 0.09), toon({ color: cols[(i + j) % 4] }), -3.9 + i * 1.12, 2.4 + j * 1.12, -4.4, g, { cast: false });
  sign(g, ['ON AIR'], 1.7, 0.55, 0, 5.35, -4.4, { bg: '#30060a', fg: '#ff4a4a', border: '#ff4a4a' });
  // mixing console + VU meter menari
  const con = grp(g, 0, 0, -1.85);
  add(tbox(3.6, 0.85, 1.15, 1.6), toon({ color: '#2b2f3d' }), 0, 0.43, 0, con);
  const deckTop = add(tbox(3.5, 0.1, 1.05, 1.6), toon({ color: '#3c4258' }), 0, 0.92, 0, con); deckTop.rotation.x = -0.16;
  const vuNeedles = [];
  for (let i = 0; i < 6; i++) { const x = -1.45 + i * 0.58;
    add(box(0.44, 0.34, 0.05), emissive('#ffe9b0', 1.0), x, 1.28, -0.42, con, { cast: false }).rotation.x = -0.3;
    const nd = grp(con, x, 1.18, -0.38); add(box(0.03, 0.26, 0.02), M.red, 0, 0.11, 0, nd, { cast: false }); vuNeedles.push(nd);
    add(box(0.05, 0.5, 0.04), M.iron, x, 0.98, 0.18, con, { cast: false });
    add(box(0.14, 0.07, 0.09), toon({ color: cols[i % 4] }), x, 0.98 + (i % 3) * 0.12 - 0.12, 0.18, con, { cast: false }); }
  anim((W2, f) => vuNeedles.forEach((nd, i) => { nd.rotation.z = Math.sin(f * 0.32 + i * 1.9) * 0.65; }));
  for (const sx of [-1, 1]) { const sp = grp(g, sx * 2.9, 0, -2.6); sp.rotation.y = -sx * 0.35;
    add(tbox(0.85, 1.5, 0.7, 1.2), M.black, 0, 1.35, 0, sp);
    add(cyl(0.3, 0.34, 0.08, 20), toon({ color: '#3c3c46' }), 0, 1.15, 0.37, sp, { cast: false }).rotation.x = Math.PI / 2;
    add(cyl(0.14, 0.17, 0.08, 16), toon({ color: '#5c5c6a' }), 0, 1.75, 0.37, sp, { cast: false }).rotation.x = Math.PI / 2;
    add(box(0.12, 0.65, 0.12), M.iron, 0, 0.33, 0, sp); }
  // mikrofon + headphone di stand
  const mic = grp(g, -1.75, 0, -0.7);
  add(cyl(0.03, 0.03, 1.75, 8), M.iron, 0, 0.88, 0, mic);
  const micBody = add(cyl(0.09, 0.11, 0.42, 14), M.iron, 0.12, 1.85, 0, mic); micBody.rotation.z = 0.5;
  add(sph(0.13, 14, 10), toon({ color: '#4a4a56' }), 0.24, 2.02, 0, mic);
  const hp = grp(g, 1.8, 1.0, -1.5);
  add(new THREE.TorusGeometry(0.24, 0.035, 8, 22, Math.PI), M.black, 0, 0.1, 0, hp);
  for (const sx of [-1, 1]) add(cyl(0.11, 0.11, 0.09, 14), M.black, sx * 0.24, 0.08, 0, hp).rotation.z = Math.PI / 2;
  chair(g, -0.6, -0.55, Math.PI); chair(g, 1.1, -0.5, Math.PI - 0.3);
}
function buildPhoenix() {
  const g = setGroup('phoenix');
  ground(g, texM(P.dirt(131), 16, 16, '#e0b98a'));
  const road = add(new THREE.PlaneGeometry(46, 5.5), M.asphalt, 0, 0.0, 5.6, g, { cast: false }); road.rotation.x = -Math.PI / 2;
  // gedung condo stucco + balkon (ref 09)
  const condo = grp(g, 0, 0, -6.4);
  add(tbox(11, 8.6, 4.6, 3), texM(P.plaster(141, 26), 4, 3, '#f2d8ae'), 0, 4.3, 0, condo);
  add(box(11.5, 0.4, 5.1), toon({ color: '#a85a3c' }), 0, 8.8, 0, condo);
  for (let fl = 0; fl < 3; fl++) for (let i = 0; i < 4; i++) { const x = -4.05 + i * 2.7, y = 1.9 + fl * 2.75;
    add(box(1.5, 1.7, 0.1), M.white, x, y, 2.32, condo, { cast: false });
    add(box(1.3, 1.5, 0.07), emissive('#bfe4f8', 0.85), x, y, 2.36, condo, { cast: false });
    if (fl > 0) { add(box(2.1, 0.14, 0.95), M.stone, x, y - 1.05, 2.75, condo);
      for (let bI = 0; bI < 6; bI++) add(box(0.05, 0.62, 0.05), M.iron, x - 0.95 + bI * 0.38, y - 0.68, 3.18, condo, { cast: false });
      add(box(2.1, 0.06, 0.06), M.iron, x, y - 0.38, 3.18, condo, { cast: false }); } }
  sign(condo, ['PHOENIX', 'CONDOS'], 3.4, 1.05, 0, 7.6, 2.4, { bg: '#7a3a1e', fg: '#ffd94e', border: '#ffd94e' });
  // palem + kaktus saguaro
  const palm = (x, z, s = 1) => { const p = grp(g, x, 0, z);
    const trunk = add(cyl(0.13 * s, 0.2 * s, 4.4 * s, 9), toon({ color: '#9a7a52' }), 0, 2.2 * s, 0, p); trunk.rotation.z = 0.07;
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28; const fr = add(new THREE.ConeGeometry(0.16 * s, 2.3 * s, 5), M.leaf,
        Math.cos(a) * 1.0 * s + 0.3, 4.65 * s, Math.sin(a) * 1.0 * s, p); fr.rotation.z = Math.cos(a) * 1.85; fr.rotation.x = -Math.sin(a) * 1.85; fr.scale.z = 0.35; }
    anim((W2, f) => { p.rotation.z = Math.sin(f * 0.03 + x) * 0.015; }); };
  palm(-5.6, -2.2, 1.05); palm(5.9, -2.6, 0.95); palm(-7.4, 1.4, 0.8);
  const cactus = (x, z, s = 1) => { const c = grp(g, x, 0, z); const cm = toon({ color: '#3f8a4e' });
    add(cyl(0.26 * s, 0.3 * s, 2.6 * s, 12), cm, 0, 1.3 * s, 0, c); add(sph(0.26 * s, 12, 9), cm, 0, 2.6 * s, 0, c);
    for (const sx of [-1, 1]) { add(cyl(0.15 * s, 0.15 * s, 0.8 * s, 10), cm, sx * 0.55 * s, 1.55 * s, 0, c).rotation.z = Math.PI / 2;
      add(cyl(0.15 * s, 0.17 * s, 1.0 * s, 10), cm, sx * 0.92 * s, 1.95 * s, 0, c); add(sph(0.15 * s, 10, 8), cm, sx * 0.92 * s, 2.45 * s, 0, c); } };
  cactus(4.4, -0.6, 0.9); cactus(-4.7, 0.9, 0.7);
  // kalender 12 bulan melayang kecil
  const cal = grp(g, 2.5, 2.5, -1.6);
  sign(cal, ['12 MONTHS', 'RENT FREE'], 1.7, 1.0, 0, 0, 0, { bg: '#fdfaf2', fg: '#1e6a3e', border: '#1e6a3e' });
  anim((W2, f) => { cal.visible = W2.shot === 'phoenix'; cal.position.y = 2.5 + Math.sin(f * 0.06) * 0.1; cal.rotation.y = Math.sin(f * 0.04) * 0.25; });
  bush(g, -3.2, -2.9, 0.9); rock(g, 3.4, 1.6, 0.8); rock(g, -3.8, 2.0, 0.65); grassTufts(g, 36, 71, 11, -0.5);
  lampPost(g, -4.6, 3.2, true); lampPost(g, 4.8, 3.2, true);
}
function buildStage() {
  const g = setGroup('stage');
  ground(g, toon({ color: '#2e2450' }), 46, 34);
  const platform = grp(g, 0, 0, -1.9);
  add(tbox(11, 0.85, 4.6, 2.4), toon({ color: '#3c2e5c' }), 0, 0.43, 0, platform);
  add(box(11.2, 0.1, 4.8), toon({ color: '#5c448c' }), 0, 0.9, 0, platform, { cast: false });
  for (let i = 0; i < 14; i++) { const bulb = add(sph(0.07, 10, 8), emissive(i % 2 ? '#ffd94e' : '#ff5ce8', 1.6),
      -5.2 + i * 0.8, 0.98, 2.42, platform, { cast: false }); bulb.userData.ndSkip = true;
    anim((W2, f) => { bulb.material.color.set((f + i * 7) % 28 < 14 ? (i % 2 ? '#ffd94e' : '#ff5ce8') : '#5c448c').multiplyScalar(1.6); }); }
  // backdrop + truss + lampu sorot
  add(tbox(13, 7.5, 0.35, 3), texM(P.plaster(151, 270), 4, 3, '#4a346e'), 0, 3.75, -4.6, g, { cast: false });
  sign(g, ['★ LIVE ★'], 4.6, 1.25, 0, 6.1, -4.38, { bg: '#1c1030', fg: '#ffd94e', border: '#ff5ce8' });
  for (const sx of [-1, 1]) { add(cyl(0.09, 0.09, 6.4, 10), M.iron, sx * 5.6, 3.2, -2.2, g);
    add(cyl(0.09, 0.09, 6.4, 10), M.iron, sx * 5.6, 3.2, -0.6, g); }
  add(cyl(0.09, 0.09, 11.4, 10), M.iron, 0, 6.35, -1.4, g).rotation.z = Math.PI / 2;
  const beams = [];
  const beamCols = ['#ff5ce8', '#5ce8ff', '#ffd94e', '#7dff8a', '#ff8a5c'];
  for (let i = 0; i < 5; i++) { const x = -4.4 + i * 2.2;
    const head = grp(g, x, 6.25, -1.4);
    add(box(0.34, 0.42, 0.42), M.black, 0, 0, 0, head);
    add(cyl(0.14, 0.17, 0.1, 14), emissive(beamCols[i], 1.7), 0, -0.1, 0.24, head, { cast: false }).rotation.x = Math.PI / 2.4;
    const beam = add(new THREE.ConeGeometry(1.15, 6.2, 18, 1, true),
      new THREE.MeshBasicMaterial({ color: beamCols[i], transparent: true, opacity: 0.14, side: THREE.DoubleSide, depthWrite: false }),
      x, 3.4, -1.1, g, { cast: false }); beam.userData.ndSkip = true; beams.push(beam); }
  anim((W2, f) => beams.forEach((b, i) => { b.rotation.z = Math.sin(f * 0.045 + i * 1.7) * 0.34; b.rotation.x = Math.cos(f * 0.038 + i) * 0.12; }));
  // speaker stack + gitar + paperclip raksasa panggung
  for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) { const sp = grp(g, sx * 6.6, 0, -1.6);
    add(tbox(1.25, 1.05, 0.95, 1.4), M.black, 0, 0.55 + i * 1.08, 0, sp);
    add(cyl(0.36, 0.42, 0.09, 20), toon({ color: '#3c3c46' }), 0, 0.55 + i * 1.08, 0.5, sp, { cast: false }).rotation.x = Math.PI / 2; }
  const gt = guitar(); gt.position.set(2.15, 1.75, -1.55); gt.rotation.z = 0.15; g.add(gt);
  const giant = paperclip(2.55); giant.position.set(-1.15, 2.85, -1.75); giant.rotation.z = 0.08; g.add(giant);
  anim((W2, f) => { giant.visible = ['giantclip', 'nailbite'].includes(W2.shot);
    giant.position.y = 2.85 + Math.sin(f * 0.06) * 0.09; giant.rotation.y = Math.sin(f * 0.04) * 0.3; });
  const micStand = grp(g, 0.95, 0.95, -1.5);
  add(cyl(0.025, 0.025, 1.6, 8), M.iron, 0, 0.8, 0, micStand);
  add(sph(0.11, 12, 10), M.iron, 0.08, 1.68, 0, micStand);
}
function buildDirector() {
  const g = setGroup('director');
  interior(g, texM(P.plaster(161, 280), 3, 2, '#5c4a6e'), M.plank);
  // rak ratusan snow globe
  const shelfWall = grp(g, 0, 0, -4.15);
  const r = P.rng(19); const baseCols = ['#24222a', '#7a1e2e', '#1e3a6e', '#1e5c3a', '#6e4a1e'];
  for (let sh = 0; sh < 4; sh++) { add(box(9.6, 0.1, 0.62), M.woodD, 0, 0.85 + sh * 1.18, 0, shelfWall);
    for (let i = 0; i < 11; i++) { const x = -4.35 + i * 0.87 + (r() - 0.5) * 0.08, y = 0.9 + sh * 1.18;
      if (sh === 1 && Math.abs(x) < 0.6) continue;
      add(cyl(0.17, 0.2, 0.15, 14), toon({ color: baseCols[(i + sh) % 5] }), x, y + 0.08, 0, shelfWall, { cast: false });
      const gl = add(sph(0.21, 16, 12), M.glass, x, y + 0.36, 0, shelfWall, { cast: false }); gl.userData.ndSkip = true;
      add(new THREE.ConeGeometry(0.09, 0.24, 8), i % 2 ? M.pine : M.red, x, y + 0.3, 0, shelfWall, { cast: false }); } }
  sign(g, ['6,000 SNOW GLOBES'], 3.6, 0.7, 0, 5.85, -4.38, { bg: '#1c1030', fg: '#ffd94e', border: '#ffd94e' });
  const desk = table(g, 0.4, -1.9, 3.2, 1.15, 0.9, M.woodD);
  const deskGlobe = snowGlobe(); deskGlobe.position.set(1.25, 1.32, -1.95); deskGlobe.scale.setScalar(1.15); g.add(deskGlobe);
  chair(g, 0.85, 0.55, Math.PI - 0.4, toon({ color: '#7a1e2e' })); // kursi jatuh shot fall
  chair(g, -1.6, -0.7, Math.PI + 0.3);
  // set film: kamera, lampu, kursi sutradara (shot film)
  const filmCam = grp(g, -2.7, 0, 1.15); filmCam.rotation.y = 0.85;
  add(tbox(0.85, 0.62, 0.55, 1), M.black, 0, 1.45, 0, filmCam);
  const lens = add(cyl(0.13, 0.17, 0.42, 16), M.iron, 0.6, 1.48, 0, filmCam); lens.rotation.z = Math.PI / 2;
  add(cyl(0.16, 0.16, 0.06, 16), M.window, 0.83, 1.48, 0, filmCam, { cast: false }).rotation.z = Math.PI / 2;
  for (const rz of [-0.17, 0.17]) { const reel = add(cyl(0.24, 0.24, 0.07, 20), M.iron, -0.15, 1.95, rz, filmCam); reel.rotation.x = Math.PI / 2;
    anim((W2, f) => { reel.rotation.y = f * 0.12; }); }
  for (let i = 0; i < 3; i++) { const leg = add(cyl(0.03, 0.03, 1.5, 8), M.iron, Math.cos(i * 2.1) * 0.38, 0.68, Math.sin(i * 2.1) * 0.38, filmCam);
    leg.rotation.z = Math.cos(i * 2.1) * 0.42; leg.rotation.x = -Math.sin(i * 2.1) * 0.42; }
  const dirChair = grp(g, 2.75, 0, 0.9); dirChair.rotation.y = -0.7;
  add(box(0.72, 0.07, 0.6), toon({ color: '#24222a' }), 0, 0.78, 0, dirChair);
  add(box(0.72, 0.34, 0.06), toon({ color: '#24222a' }), 0, 1.32, -0.28, dirChair);
  sign(dirChair, ['DIRECTOR'], 0.66, 0.26, 0, 1.32, -0.32, { bg: '#24222a', fg: '#ffffff', border: null, ry: Math.PI });
  for (const sx of [-1, 1]) { add(box(0.06, 0.85, 0.06), M.wood, sx * 0.32, 0.4, 0.24, dirChair).rotation.x = 0.25;
    add(box(0.06, 0.85, 0.06), M.wood, sx * 0.32, 0.4, -0.24, dirChair).rotation.x = -0.25; }
  lampPost(g, 4.7, -3.3, true);
}
function buildCafeteria() {
  const g = setGroup('cafeteria');
  interior(g, texM(P.plaster(171, 48), 3, 2, '#f2e4c2'), texM(P.stone(181, 210, 12, 72, 64, 64), 10, 10));
  sign(g, ['SCHOOL CAFETERIA'], 4.2, 0.8, 0, 5.2, -4.42, { bg: '#1e6a3e', fg: '#ffffff', border: '#ffffff' });
  // menu board + counter
  const counter = grp(g, 0, 0, -3.5);
  add(tbox(8.6, 1.15, 1.1, 2), M.steel, 0, 0.58, 0, counter);
  add(box(8.8, 0.09, 1.3), M.chrome, 0, 1.2, 0, counter, { cast: false });
  const foodCols = ['#e8762b', '#4f9a5c', '#f2c14e', '#c0453e', '#e8d8b8'];
  for (let i = 0; i < 6; i++) { add(box(1.05, 0.16, 0.75), M.iron, -3.6 + i * 1.45, 1.3, 0, counter, { cast: false });
    const food = add(sph(0.42, 14, 10), toon({ color: foodCols[i % 5] }), -3.6 + i * 1.45, 1.42, 0, counter, { cast: false }); food.scale.set(1.1, 0.42, 0.8); }
  sign(g, ['MENU', 'APPLE  COOKIE  MILK'], 2.6, 1.15, -4.9, 3.9, -4.42, { bg: '#24222a', fg: '#7dffb0', border: '#7dffb0' });
  // meja kantin panjang + bangku + nampan
  for (const tz of [-0.95]) { const t = table(g, 0, tz, 5.6, 1.15, 0.82, toon({ color: '#e8e2d4' }));
    add(box(5.2, 0.09, 0.42), toon({ color: '#3f7a8c' }), 0, 0.48, tz - 0.85, g);
    add(box(5.2, 0.09, 0.42), toon({ color: '#3f7a8c' }), 0, 0.48, tz + 0.85, g);
    for (let i = 0; i < 4; i++) { const tray = add(box(0.62, 0.04, 0.45), toon({ color: foodCols[(i + (tz > 0 ? 2 : 0)) % 5] }),
        -2.1 + i * 1.4, 0.9, tz + (i % 2 ? 0.22 : -0.22), g, { cast: false });
      add(cyl(0.09, 0.07, 0.22, 12), M.white, -2.1 + i * 1.4 + 0.18, 1.02, tz + (i % 2 ? 0.22 : -0.22), g, { cast: false }); } }
  const ap = appleProp(); ap.position.set(-0.75, 1.05, -0.35); ap.scale.setScalar(0.85); g.add(ap);
  const ck = cookieProp(); ck.position.set(0.75, 1.02, -0.35); ck.scale.setScalar(0.9); g.add(ck);
}
buildKipling(); buildApartment(); streetSet('vancouver', 'VANCOUVER'); buildWorkshop(); buildCampsite();
buildDriveway(); buildQueens(); buildSnowfield(); buildYahk(); buildStudio(); buildPhoenix();
buildStage(); buildDirector(); buildCafeteria();

// ---------- benda di tangan (grip 3D menutup mitten) ----------
const HELD_PROPS = {
  paperclip: () => paperclip(0.64), fishpen: () => fishPen(), doorknob: () => { const d = doorknob(); d.scale.setScalar(1.3); return d; },
  ticket: () => { const t = paperProp(['YAHK', 'TRIP FOR 2'], '#ffe9b0', '#7a3a1e'); t.scale.setScalar(1.3); return t; },
  contract: () => paperProp(['RECORD', 'CONTRACT', '★'], '#fdfaf2', '#24222a'),
  key: () => keyProp(1.65), snowglobe: () => snowGlobe(), clapper: () => clapper(),
  apple: () => appleProp(), cookie: () => cookieProp(),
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
  if (S.id === 'snack') placeHeld(heldObjs.cookie,
    { x: SETX.cafeteria + 0.8, z: 0.5, ground: 0, s: 1.14, side: -1, hx: 0.30, hy: 1.28 }, f);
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
