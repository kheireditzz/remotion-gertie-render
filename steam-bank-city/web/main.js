// Video 307 velvet-worm — dunia 3D inked 13 sub-lokasi, bean-head kartu, shader/bayangan upgrade penuh
// (shadow 4096 texel-snap, contact blob ganda, SSAO-lite AO, PBR+IBL prop hero, GI bounce+rim,
//  ACES, bloom threshold sumber cahaya, MSAA8, DOF per shot). Basis: engine-upgrade Soldier.
import * as THREE from './lib/three.module.js';
import * as T from './toon.js';
import * as P from './paint.js';
import { rick } from './rick.js';
import { SHOTS, TOTAL, SETX, shotAt, camAt, dofAt, lightFor, actorsAt, worldAt, fxAt, heldAt } from './story.js';
const TT = { ...T, rick };
const W = 1080, H = 1920;
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;
const GRADE = { exposure: 1.08, acesMix: 0.78, warm: [1.045, 1.0, 0.94], bloom: 0.16, bloomThresh: 0.82, ao: 0.46 }; // repair307: luma median 135.9->target 115-125
const scene = new THREE.Scene();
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
  white: toon({ color: '#d9d0be' }), cream: toon({ color: '#d8c096' }), black: toon({ color: '#24222a' }),
  red: toon({ color: '#c22e2e' }), darkRed: toon({ color: '#8e2222' }), teal: toon({ color: '#159a8c' }),
  wood: toon({ color: '#8a6238' }), woodD: toon({ color: '#5a3d22' }), paper: toon({ color: '#e2d4b4' }),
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
function textTex(lines, { w = 512, h = 256, bg = '#e6d9bc', fg = '#24222a', border = '#24222a' } = {}) {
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
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.667), new THREE.MeshBasicMaterial({ map: P.tex(c), color: '#aebfd2', transparent: true, opacity: 0.55, fog: false, depthWrite: false }));
    const a = r() * Math.PI * 2, d = 380 + r() * 160; m.position.set(390 + Math.cos(a) * d, 90 + r() * 90, Math.sin(a) * d); m.scale.setScalar(110 + r() * 90);
    m.userData.ndSkip = true; m.renderOrder = -1; scene.add(m); clouds.push(m); } }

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
// ---- custom velvet worm world (disisipkan setup307) ----
const indigoMat=pbr({color:'#232a6e',roughness:0.55,metalness:0.05,envMapIntensity:0.7});
const indigoLight=pbr({color:'#3a44a8',roughness:0.5,metalness:0.05});
const barkMat=texM(P.beam(7),3,1,'#9a5a34'); const mossMat=toon({color:'#4e8a3c'});
const leafMat=toon({color:'#3f7a3a'}), leafMat2=toon({color:'#6aa84e'});
function velvetWorm(g,x,y,z,ry=0,s=1,opts={}){
 const w=grp(g,x,y,z,ry); w.scale.setScalar(s);
 const segs=26, pts=[];
 for(let i=0;i<=segs;i++){const t=i/segs;pts.push(new THREE.Vector3((t-0.5)*3.4,Math.sin(t*Math.PI)*0.12+Math.sin(t*9)*0.02,Math.sin(t*5.2)*0.16));}
 const curve=new THREE.CatmullRomCurve3(pts);
 const body=add(new THREE.TubeGeometry(curve,72,0.36,18),indigoMat,0,0.34,0,w);
 body.scale.set(1,0.88,0.92);
 // annulations (fine rings like ref photo)
 for(let i=2;i<segs;i++){const p=curve.getPoint(i/segs);const ring=add(new THREE.TorusGeometry(0.355,0.012,6,20),indigoLight,p.x,0.34+p.y,p.z,w,{cast:false});ring.rotation.y=Math.PI/2;ring.scale.set(1,0.88,1);}
 // head at +x end: antennae, simple eyes, oral papillae
 const hp=curve.getPoint(1);
 for(const sd of[-1,1]){
   const antPts=[new THREE.Vector3(hp.x+0.18,0.52,hp.z+sd*0.10),new THREE.Vector3(hp.x+0.55,0.78,hp.z+sd*0.28),new THREE.Vector3(hp.x+0.85,0.72,hp.z+sd*0.48)];
   add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(antPts),16,0.035,8),indigoMat,0,0,0,w);
   add(sph(0.045,10,8),M.black,hp.x+0.24,0.52,hp.z+sd*0.20,w,{cast:false}); // simple eye
   const pap=add(cyl(0.045,0.075,0.30,10),indigoLight,hp.x+0.28,0.28,hp.z+sd*0.17,w);
   pap.rotation.z=-1.15; pap.rotation.x=sd*0.35; // oral papilla nozzle
 }
 // 15 pairs lobopods with paired claws, feet planted
 const legs=[];
 for(let i=0;i<15;i++){const t=0.06+i*(0.88/14);const p=curve.getPoint(t);
  for(const sd of[-1,1]){const leg=grp(w,p.x,0.26+p.y,p.z+sd*0.20);
   const limb=add(cyl(0.065,0.09,0.20,10),indigoMat,0,-0.07,sd*0.07,leg);limb.rotation.x=sd*0.45;
   for(const cs of[-1,1]){const claw=add(new THREE.ConeGeometry(0.028,0.13,7),M.black,cs*0.04,-0.20,sd*0.15,leg,{cast:false});claw.rotation.x=sd*0.7+cs*0.25;}
   legs.push(leg);}}
 anim((W2,f)=>{const walk=opts.walk?1:0.25;legs.forEach((leg,i)=>{leg.rotation.z=Math.sin(f*0.16+i*1.7)*0.10*walk;});
   w.position.y=y+Math.sin(f*0.05)*0.012;});
 return w;
}
function cricket(g,x,y,z,ry=0,s=1,glued=false){
 const c=grp(g,x,y,z,ry);c.scale.setScalar(s);
 const brown=pbr({color:'#6a4a2a',roughness:0.45,metalness:0.05});
 const body=add(sph(0.42,20,14),brown,0,0.34,0,c);body.scale.set(1.25,0.72,0.62);
 add(sph(0.24,16,12),brown,0.52,0.42,0,c);
 for(const sd of[-1,1]){add(sph(0.055,10,8),M.black,0.66,0.52,sd*0.13,c,{cast:false});
  const ant=[new THREE.Vector3(0.68,0.58,sd*0.08),new THREE.Vector3(1.15,0.85,sd*0.28),new THREE.Vector3(1.55,0.8,sd*0.5)];
  add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ant),14,0.016,6),M.black,0,0,0,c);
  // hind jumping leg folded + front legs planted
  const hind=add(cyl(0.05,0.035,0.85,8),brown,-0.15,0.42,sd*0.30,c);hind.rotation.z=0.9;hind.rotation.x=sd*0.35;
  const shin=add(cyl(0.028,0.02,0.8,8),brown,-0.55,0.22,sd*0.38,c);shin.rotation.z=-0.5;
  for(let i=0;i<2;i++){const leg=add(cyl(0.025,0.018,0.5,7),brown,0.35-i*0.35,0.18,sd*0.28,c);leg.rotation.x=sd*0.7;}
  const wing=add(sph(0.4,16,10),pbr({color:'#8a6a42',roughness:0.35,transparent:true,opacity:0.75}),-0.12,0.52,sd*0.10,c);wing.scale.set(1.3,0.28,0.42);wing.rotation.z=-0.12;}
 anim((W2,f)=>{c.position.y=y+(glued?Math.abs(Math.sin(f*0.55))*0.025:Math.abs(Math.sin(f*0.12))*0.015);
   c.rotation.z=glued?Math.sin(f*0.55)*0.05:0;});
 return c;
}
function glueNet(g,x,y,z,s=1){
 const net=grp(g,x,y,z);net.scale.setScalar(s);
 const gm=pbr({color:'#f2ecd8',roughness:0.25,metalness:0,transparent:true,opacity:0.9,envMapIntensity:1.2});
 const r=P.rng(307);
 for(let i=0;i<26;i++){const a=r()*Math.PI*2,d=0.25+r()*0.95;
  const pts=[new THREE.Vector3(-1.7,0.55,(r()-0.5)*0.3),new THREE.Vector3(-0.7,0.65+r()*0.5,(r()-0.5)*0.9),new THREE.Vector3(Math.cos(a)*d,0.18+r()*0.55,Math.sin(a)*d*0.7)];
  add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),18,0.014+r()*0.012,6),gm,0,0,0,net,{cast:false});
  add(sph(0.035+r()*0.03,8,6),gm,pts[2].x,pts[2].y,pts[2].z,net,{cast:false});}
 anim((W2,f)=>{const on=['spray','glued','harden','struggle','jaws','weapon','protein','leftoverq'].includes(W2.shot)?1:0.0;
   net.visible=on>0;const k=W2.shot==='spray'?Math.min(1,W2.lt*2.2):1;net.scale.setScalar(s*k);});
 return net;
}
function fern(g,x,z,s=1,seed=1){const f=grp(g,x,0,z);const r=P.rng(seed*13+5);
 for(let i=0;i<9;i++){const a=i/9*Math.PI*2+r()*0.4;
  const pts=[new THREE.Vector3(0,0.05,0),new THREE.Vector3(Math.cos(a)*0.55*s,0.75*s,Math.sin(a)*0.55*s),new THREE.Vector3(Math.cos(a)*1.05*s,0.55*s,Math.sin(a)*1.05*s)];
  add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),10,0.025*s,6),leafMat,0,0,0,f,{cast:false});
  for(let j=1;j<=5;j++){const p=new THREE.CatmullRomCurve3(pts).getPoint(j/6);
   const lf=add(sph(0.16*s,8,6),j%2?leafMat:leafMat2,p.x,p.y,p.z,f,{cast:false});lf.scale.set(1.5,0.18,0.55);lf.rotation.y=-a;}}
 anim((W2,fr)=>{f.rotation.z=Math.sin(fr*0.03+seed)*0.015;});return f;}
function rottingLog(g,x,z,ry=0,s=1){
 const l=grp(g,x,0,z,ry);l.scale.setScalar(s);
 const trunk=add(cyl(0.62,0.72,5.6,18),barkMat,0,0.62,0,l);trunk.rotation.z=Math.PI/2;
 for(const e of[-1,1]){const cap=add(cyl(0.60,0.60,0.08,18),texM(P.planks(3),2,2,'#c89a68'),e*2.82,0.62,0,l);cap.rotation.z=Math.PI/2;
  for(let i=0;i<3;i++){const ring=add(new THREE.TorusGeometry(0.16+i*0.15,0.018,6,24),M.woodD,e*2.87,0.62,0,l,{cast:false});ring.rotation.y=Math.PI/2;}}
 const r=P.rng(41);
 for(let i=0;i<26;i++){const m=add(sph(0.16+r()*0.22,9,7),i%3?mossMat:leafMat2,(r()-0.5)*5.0,1.12+r()*0.16,(r()-0.5)*0.8,l,{cast:false});m.scale.set(1.5,0.4,1);}
 for(let i=0;i<14;i++){const sh=add(new THREE.ConeGeometry(0.16,0.10,12),toon({color:i%2?'#e8d8b8':'#c86a4a'}),(r()-0.5)*4.8,0.75+r()*0.4,0.62,l,{cast:false});sh.scale.z=0.6;}
 return l;
}
function forestBase(name,seed,signLines){
 const g=setGroup(name);ground(g,texM(P.dirt(seed),14,14,'#7a6a4e'),52,38);
 const r=P.rng(seed*7+1);
 for(let i=0;i<13;i++){const x=-13+i*2.2+(r()-0.5)*1.4;tree(g,x,-7.5-r()*5,1.25+r()*0.9,i%3===0,seed+i);}
 for(let i=0;i<8;i++)fern(g,-8+i*2.3+(r()-0.5),-3.6-r()*2.2,0.9+r()*0.7,seed*3+i);
 for(let i=0;i<7;i++){bush(g,-9+i*3+(r()-0.5)*1.5,-5.2-r()*2,0.9+r()*0.8);rock(g,-8+i*2.7+(r()-0.5),-4.9-r()*1.2,0.55+r()*0.6);}
 grassTufts(g,90,seed*11,11,-1);
 // leaf litter 3D
 for(let i=0;i<70;i++){const lf=add(sph(0.20,8,5),toon({color:['#a8642e','#7a4a22','#c8863a','#5c7a34'][i%4]}),(r()-0.5)*17,0.035,-3.5+r()*8,g,{cast:false});lf.scale.set(1.6,0.14,0.9);lf.rotation.y=r()*3;}
 // foreground fronds (parallax)
 fern(g,-4.6,4.6,1.5,seed+99);fern(g,4.8,4.9,1.35,seed+101);
 if(signLines){add(box(0.12,1.5,0.12),M.woodD,-3.4,0.75,-2.6,g);sign(g,signLines,2.1,0.95,-3.4,1.75,-2.55,{bg:'#e6d9bc',fg:'#24222a'});}
 return g;
}
function buildLog(){const g=forestBase('log',11,['NGAOKEOKE','VELVET WORM']);
 rottingLog(g,0.2,-1.7,0.12,1.05);velvetWorm(g,-0.9,1.34,-0.85,0.42,1.08,{walk:true});
 cricket(g,2.35,1.34,-0.75,-0.5,0.72,false);glueNet(g,2.1,1.32,-0.75,1.0);}
function buildLitter(){const g=forestBase('litter',22,['DAMP LOG','HOME']);
 rottingLog(g,-1.4,-2.4,-0.18,0.95);velvetWorm(g,0.4,0.02,-0.9,0.35,1.0,{walk:true});
 cricket(g,2.7,0.02,-0.55,-0.7,0.85,true);glueNet(g,2.45,0.02,-0.55,1.05);
 for(let i=0;i<8;i++){const d=add(sph(0.07,10,8),M.glass,-3+i*0.9,0.10,1.6+(i%3)*0.5,g,{cast:false});d.scale.y=0.55;}}
function buildHead(){const g=forestBase('head',33,['ORAL','PAPILLAE']);
 rottingLog(g,0,-2.6,0.05,1.15);velvetWorm(g,-0.9,0.62,-0.55,0.38,1.5,{walk:false});
 cricket(g,2.9,0.35,-0.45,-0.6,0.95,true);glueNet(g,2.6,0.35,-0.45,1.2);}
function buildLegs(){const g=forestBase('legs',44,['15 PAIRS','LOBOPODS']);
 rottingLog(g,0,-2.8,-0.08,1.1);velvetWorm(g,-0.5,0.38,-0.6,0.30,1.6,{walk:true});
 sign(g,['CLAWS'],1.5,0.65,3.3,1.35,-2.2,{bg:'#ffe9b0',fg:'#5c3a12'});add(box(0.1,1.1,0.1),M.woodD,3.3,0.55,-2.25,g);}
function buildMap(){const g=setGroup('map');ground(g,texM(P.grass(6),22,22),52,38);
 for(let i=0;i<9;i++)tree(g,-12+i*3,-8-(i%3),1.3,i%3===0,60+i);
 grassTufts(g,80,77,11,-1);fern(g,-5,3.8,1.3,71);fern(g,5.2,4.1,1.2,72);
 const board=grp(g,0,0,-3.2);add(box(7.6,4.4,0.18),M.woodD,0,2.7,0,board);
 sign(board,['VELVET WORM MAP'],6.8,0.8,0,4.35,0.12,{bg:'#e6d9bc',fg:'#24222a'});
 const lands=[['AOTEAROA NZ',-2.5,2.1,'#2e7a5c'],['AUSTRALIA',-0.4,2.9,'#e0a81c'],['AMERICAS',2.4,2.3,'#3fa8d8'],['MOIST FORESTS',0.2,1.25,'#7a5fd0']];
 for(const[t,x,y,c]of lands){const blob=add(sph(0.85,16,12),toon({color:c}),x,y,0.16,board,{cast:false});blob.scale.set(1.25,0.75,0.18);
  sign(board,[t],1.85,0.42,x,y,0.34,{bg:'#ffffff',fg:'#24222a',border:null});}
 velvetWorm(g,-2.4,0.02,0.9,0.4,0.8,{walk:true});cricket(g,2.8,0.02,0.7,-0.6,0.7,false);}
function buildLab(){const g=setGroup('lab');interior(g,texM(P.plaster(8),3,3,'#b8a888'),texM(P.planks(1),8,8,'#9a7a52'),18,6.8);
 table(g,0,-1.5,5.2,1.7,0.92);chair(g,-2.2,-0.2,0.4);chair(g,2.3,-0.3,-0.4);
 // microscope, jars, slime dish on table
 const mic=grp(g,-1.7,0.97,-1.6);add(box(0.55,0.09,0.4),M.iron,0,0.05,0,mic);
 const tube=add(cyl(0.09,0.11,0.85,14),M.black,0.08,0.55,0,mic);tube.rotation.z=0.42;
 add(cyl(0.16,0.16,0.05,16),M.steel,0,0.28,0,mic);
 for(let i=0;i<4;i++){const jar=add(cyl(0.24,0.24,0.62,16),M.glass,0.7+i*0.62,1.28,-1.9,g,{cast:false});jar.userData.ndSkip=true;
  add(cyl(0.25,0.25,0.08,16),M.teal,0.7+i*0.62,1.62,-1.9,g);}
 const dish=add(cyl(0.55,0.48,0.10,22),M.glass,0.2,1.02,-1.15,g,{cast:false});dish.userData.ndSkip=true;
 velvetWorm(g,0.15,1.06,-1.15,0.3,0.42,{});glueNet(g,1.15,1.0,-1.15,0.45);
 sign(g,['SLIME = PROTEIN','SALTS + SHEAR'],3.4,1.25,-3.8,3.6,-4.35,{bg:'#e6d9bc',fg:'#24222a'});
 sign(g,['NO MUSIC','VOICE + SFX'],2.2,0.95,4.1,3.4,-4.35,{bg:'#ffe9b0',fg:'#5c3a12'});}
function buildGondwana(){const g=setGroup('gondwana');ground(g,texM(P.dirt(9),14,14,'#8a7a52'),56,40);
 mountains(g,5,false,-24);
 for(let i=0;i<10;i++)tree(g,-14+i*3,-7-(i%3)*2,1.5,i%2===0,80+i);
 grassTufts(g,90,88,12,-1);
 const plate=add(cyl(4.6,5.0,0.35,28),texM(P.stone(4),3,3,'#9a8a68'),0,0.17,-3.4,g);plate.scale.z=0.62;
 sign(g,['GONDWANA?','ANCIENT MAP'],3.6,1.35,0,3.1,-4.6,{bg:'#e6d9bc',fg:'#24222a'});
 add(box(0.14,2.4,0.14),M.woodD,0,1.2,-4.65,g);
 velvetWorm(g,-1.6,0.36,-2.6,0.35,0.95,{walk:true});velvetWorm(g,2.2,0.36,-3.4,-2.7,0.8,{walk:true});
 fern(g,-5,3.6,1.4,91);fern(g,5.2,3.9,1.3,92);}
function buildStatus(){const g=forestBase('status',55,['PROTECT','DAMP LOGS']);
 rottingLog(g,0.3,-2.3,0.1,1.0);velvetWorm(g,-0.5,1.22,-2.05,0.12,0.9,{walk:true});
 sign(g,['NZ: NATURALLY','UNCOMMON'],2.7,1.15,-3.2,2.25,-2.9,{bg:'#e8f4e4',fg:'#1e4a2e'});
 sign(g,['IUCN:','VULNERABLE'],2.5,1.15,3.35,2.25,-2.9,{bg:'#ffe2c4',fg:'#6a2e12'});
 add(box(0.12,1.7,0.12),M.woodD,-3.2,0.85,-2.95,g);add(box(0.12,1.7,0.12),M.woodD,3.35,0.85,-2.95,g);}
function buildCallback(){const g=forestBase('callback',66,['FACE GLUE','RECYCLED!']);
 rottingLog(g,0.1,-1.9,0.08,1.08);velvetWorm(g,-0.5,1.30,-1.7,0.1,0.95,{walk:true});
 cricket(g,2.6,1.32,-1.55,-0.5,0.72,true);glueNet(g,2.35,1.30,-1.55,0.95);}

// ---- Vaporia steam-bank city (pivot 307) ----
function steamCloud(g,x,y,z,s=1,seed=1){const c=grp(g,x,y,z);c.scale.setScalar(s);const r=P.rng(seed*17+3);
 const sm=new THREE.MeshBasicMaterial({color:'#c9d6e2',transparent:true,opacity:0.30,depthWrite:false}); // repair307 steam
 for(let i=0;i<9;i++){const b=add(sph(0.28+r()*0.25,14,10),sm,(r()-0.5)*1.1,(r()-0.5)*0.45,(r()-0.5)*0.5,c,{cast:false});b.userData.ndSkip=true;b.scale.y=0.72;}
 anim((W2,f)=>{c.position.y=y+Math.sin(f*0.045+seed)*0.10;c.rotation.y=Math.sin(f*0.02+seed)*0.12;});return c;}
function steamJar(g,x,y,z,s=1,gold=false){const j=grp(g,x,y,z);j.scale.setScalar(s);
 const glass=add(cyl(0.30,0.34,0.78,18),M.glass,0,0.39,0,j,{cast:false});glass.userData.ndSkip=true;
 steamCloud(j,0,0.42,0,0.62,x*10+z);
 add(cyl(0.33,0.33,0.10,18),gold?M.gold:M.teal,0,0.83,0,j);
 const coin=add(cyl(0.16,0.16,0.045,20),M.gold,0,0.42,0.30,j,{cast:false});coin.rotation.x=Math.PI/2;return j;}
function cityHouse(g,x,z,w,h,col,seed){const b=grp(g,x,0,z);add(tbox(w,h,3.2,2),texM(P.plaster(seed,30),2,2,col),0,h/2,0,b);
 const roof=add(new THREE.ConeGeometry(w*0.72,1.25,4),texM(P.roof(9),3,2,'#8a4a3a'),0,h+0.6,0,b);roof.rotation.y=Math.PI/4;roof.scale.z=0.72;
 add(box(0.55,1.15,0.55),M.stone,w*0.28,h+0.75,-0.5,b);steamCloud(b,w*0.28,h+1.65,-0.5,0.85,seed);
 for(let i=0;i<3;i++)for(let j=0;j<2;j++)add(box(0.55,0.75,0.07),emissive('#ffe2a8',0.95),-w/2+0.7+i*(w-1.4)/2,1.15+j*1.45,1.64,b,{cast:false});
 add(box(0.82,1.55,0.09),M.woodD,0,0.78,1.64,b,{cast:false});return b;}
function cityBase(name,seed,signLines){const g=setGroup(name);ground(g,texM(P.dirt(seed),16,16,'#86714c'),54,40);
 const cols=['#d9ac7c','#93aec6','#cf9a84','#93b184','#ac94c2'];
 for(let i=0;i<7;i++)cityHouse(g,-12+i*4,-7.5-(i%2)*1.6,3.1,3.6+(i%3)*0.9,cols[i%5],seed+i);
 for(let i=0;i<6;i++){tree(g,-10+i*4.2,-4.4,1.05,false,seed*2+i);lampPost(g,-8.5+i*3.6,2.9,true);bush(g,-9+i*3.8,-3.4,0.8);}
 grassTufts(g,55,seed*13,11,0);
 // plaza paving + steam jars foreground
 for(let i=0;i<5;i++)steamJar(g,-4.4+i*2.2,0,3.15,0.72,i%2===0);
 steamCloud(g,-3.2,2.9,-2.8,0.8,seed+3);steamCloud(g,3.4,3.3,-3.1,0.9,seed+7);
 if(signLines){add(box(0.13,1.7,0.13),M.woodD,-3.5,0.85,-2.7,g);sign(g,signLines,2.5,1.05,-3.5,2.05,-2.62,{bg:'#e6d9bc',fg:'#24222a'});}
 return g;}
function bankBuilding(g,x,z,s=1){const b=grp(g,x,0,z);b.scale.setScalar(s);
 add(tbox(6.8,4.6,3.6,2.2),texM(P.plaster(21,24),3,2,'#dcc79e'),0,2.3,0,b);
 add(box(7.4,0.45,4.1),M.teal,0,4.85,0,b);
 for(let i=0;i<5;i++){add(cyl(0.24,0.28,3.7,12),M.white,-2.7+i*1.35,1.95,1.95,b);}
 sign(b,['STEAM BANK'],4.6,0.95,0,4.05,1.86,{bg:'#123a3a',fg:'#ffd94e',border:'#ffd94e'});
 add(box(1.25,2.25,0.12),M.woodD,0,1.13,1.84,b,{cast:false});
 const coin=add(cyl(0.52,0.52,0.09,26),M.gold,0,3.05,1.9,b,{cast:false});coin.rotation.x=Math.PI/2;
 steamCloud(b,-2.2,5.65,-0.4,1.1,31);steamCloud(b,2.4,5.85,-0.6,1.3,37);return b;}
function buildPlaza(){const g=cityBase('log',11,['VAPORIA','YAWN = MONEY']);bankBuilding(g,2.8,-4.6,0.92);
 steamCloud(g,0.6,2.7,-0.6,1.0,41);steamJar(g,1.65,0,1.15,1.05,true);}
function buildStreet(){const g=cityBase('litter',22,['STEAM','FOR SALE']);
 for(let i=0;i<4;i++){const st=grp(g,-5.4+i*3.6,0,-2.9);table(st,0,0,2.3,1.1,0.88);
  const awn=add(box(2.6,0.09,1.5),toon({color:['#c22e2e','#159a8c','#e0a81c','#7a5fd0'][i]}),0,2.05,0,st);awn.rotation.x=0.28;
  for(const sx of[-1,1])add(cyl(0.045,0.045,2.0,8),M.woodD,sx*1.15,1.0,0.45,st);
  steamJar(st,-0.55,0.93,0,0.62,i%2);steamJar(st,0.45,0.93,0.1,0.52,false);}}
function buildBank(){const g=setGroup('head');interior(g,texM(P.plaster(8),3,3,'#b7a37e'),texM(P.planks(1),8,8,'#8a6a42'),19,7.0);
 table(g,0,-1.6,6.2,1.8,0.95);chair(g,-2.6,-0.2,0.4);chair(g,2.7,-0.3,-0.4);
 for(let i=0;i<7;i++)steamJar(g,-2.7+i*0.9,0.99,-1.75,0.66,i%3===0);
 sign(g,['DEPOSIT A YAWN','WITHDRAW TWO'],4.2,1.35,-3.9,3.9,-4.35,{bg:'#123a3a',fg:'#ffd94e'});
 sign(g,['STEAM BANK'],3.0,0.95,4.2,3.8,-4.35,{bg:'#e6d9bc',fg:'#24222a'});
 steamCloud(g,0,3.0,-2.6,1.35,53);}
function buildVault(){const g=setGroup('legs');interior(g,texM(P.stone(4),3,3,'#8a94a2'),texM(P.planks(2),8,8,'#7a6a52'),19,7.0);
 const door=add(cyl(1.85,1.85,0.28,32),M.steel,0,2.45,-4.25,g);door.rotation.x=Math.PI/2;
 const wheel=add(new THREE.TorusGeometry(0.72,0.09,10,28),M.brass,0,2.45,-4.02,g);
 for(let i=0;i<6;i++){const sp=add(box(0.09,1.35,0.07),M.brass,0,2.45,-4.0,g,{cast:false});sp.rotation.z=i*Math.PI/3;}
 for(let i=0;i<8;i++)steamJar(g,-4.2+i*1.2,0,-2.9,0.85,i%2===0);
 sign(g,['VAULT','NO KETTLES'],2.7,1.15,4.4,3.8,-4.35,{bg:'#ffe2c4',fg:'#6a2e12'});
 steamCloud(g,-2.8,3.6,-2.5,1.2,61);steamCloud(g,3.0,3.9,-2.7,1.35,67);}
function buildMarket(){const g=cityBase('map',33,['STEAM MARKET','PRICES FALL']);
 for(let i=0;i<5;i++)steamJar(g,-4.8+i*2.4,0,-1.8,0.95,i===2);
 sign(g,['1 YAWN = 10 COINS'],4.4,0.95,2.8,3.15,-3.4,{bg:'#e6d9bc',fg:'#24222a'});add(box(0.13,2.5,0.13),M.woodD,2.8,1.25,-3.45,g);}
function buildCouncil(){const g=setGroup('lab');interior(g,texM(P.plaster(14),3,3,'#9d88b4'),texM(P.planks(1),8,8,'#7d5f3c'),19,7.0);
 table(g,0,-2.0,7.2,1.7,1.0);
 for(let i=0;i<6;i++){chair(g,-3+i*1.2,-0.7,0);steamCloud(g,-3+i*1.2,2.05,-1.15,0.62,71+i);}
 sign(g,['COUNCIL','VERY BORING'],3.4,1.25,0,4.25,-4.35,{bg:'#e6d9bc',fg:'#24222a'});}
function buildFactory(){const g=cityBase('gondwana',44,['KETTLE','FACTORY?']);
 const k=grp(g,2.6,0,-2.7);const body=add(sph(1.05,24,18),M.steel,0,1.15,0,k);body.scale.set(1.15,0.92,0.95);
 const spout=add(cyl(0.16,0.30,1.25,12),M.steel,1.15,1.55,0,k);spout.rotation.z=-0.85;
 add(new THREE.TorusGeometry(0.62,0.075,10,24,Math.PI),M.black,0,2.05,0,k);
 steamCloud(k,1.85,2.45,0,1.55,83);
 for(let i=0;i<5;i++)steamJar(g,-4.6+i*1.35,0,-1.6,0.78,false);}
function buildTreasury(){const g=cityBase('status',55,['TREASURY','AUDIT']);
 bankBuilding(g,0,-5.0,1.02);
 sign(g,['TRUST =','CURRENCY'],2.7,1.15,-4.2,2.5,-3.0,{bg:'#e8f4e4',fg:'#1e4a2e'});
 sign(g,['NO FAKE','STEAM'],2.5,1.15,4.35,2.5,-3.0,{bg:'#ffe2c4',fg:'#6a2e12'});}
function buildCallbackCity(){const g=cityBase('callback',66,['FIRST YAWN','RICHEST!']);bankBuilding(g,2.9,-4.7,0.92);
 steamCloud(g,0,3.2,-0.8,1.35,97);steamCloud(g,-2.8,3.8,-1.8,1.6,101);steamCloud(g,3.0,4.1,-2.0,1.8,103);
 for(let i=0;i<7;i++)steamJar(g,-4.8+i*1.6,0,1.7,0.82,i%2===0);}

buildPlaza();buildStreet();buildBank();buildVault();buildMarket();buildCouncil();buildFactory();buildTreasury();buildCallbackCity();
// held props 3D
function keyProp(s=1){const g=new THREE.Group();add(new THREE.TorusGeometry(0.13,0.04,10,24),M.gold,0,0.18,0,g);add(cyl(0.04,0.04,0.42,10),M.gold,0,-0.12,0,g);add(box(0.13,0.06,0.05),M.gold,0.08,-0.26,0,g);g.scale.setScalar(s);return g;}
function torchProp(){const g=new THREE.Group();const b=add(cyl(0.07,0.085,0.42,14),M.iron,0,0,0,g);b.rotation.z=0.5;
 const head=add(cyl(0.13,0.09,0.16,14),M.black,0.16,0.20,0,g);head.rotation.z=0.5;
 add(sph(0.085,12,10),emissive('#ffe9a8',1.8),0.22,0.27,0,g,{cast:false});return g;}
function notebookProp(){const g=new THREE.Group();add(box(0.46,0.60,0.045),toon({color:'#2e7a5c'}),0,0,0,g);
 add(box(0.40,0.54,0.05),M.paper,0.02,0,0.005,g);
 sign(g,['FIELD','NOTES'],0.36,0.30,0.02,0.05,0.035,{bg:'#e6d9bc',fg:'#24222a',border:null});return g;}
function magnifierProp(){const g=new THREE.Group();const ring=add(new THREE.TorusGeometry(0.24,0.035,10,28),M.brass,0,0.18,0,g);
 const lens=add(cyl(0.23,0.23,0.02,24),M.glass,0,0.18,0,g,{cast:false});lens.rotation.x=Math.PI/2;lens.userData.ndSkip=true;
 const h=add(cyl(0.035,0.045,0.42,10),M.woodD,0.12,-0.18,0,g);h.rotation.z=0.45;return g;}
function rulerProp(){const g=new THREE.Group();add(box(0.72,0.13,0.025),toon({color:'#f2c14e'}),0,0,0,g);
 for(let i=0;i<9;i++)add(box(0.018,i%2?0.05:0.09,0.03),M.black,-0.32+i*0.08,0.02,0.005,g,{cast:false});return g;}
function cameraProp(){const g=new THREE.Group();add(box(0.52,0.36,0.20),M.black,0,0,0,g);
 const lens=add(cyl(0.13,0.15,0.16,18),M.iron,0,0,0.16,g);lens.rotation.x=Math.PI/2;
 add(sph(0.085,14,10),M.window,0,0,0.25,g,{cast:false});add(box(0.16,0.07,0.06),M.red,0.14,0.21,0,g);return g;}

const HELD_PROPS={jar:()=>{const g=new THREE.Group();steamJar(g,0,-0.42,0,0.78,true);return g;},key:()=>keyProp(1.25),torch:()=>{const t=torchProp();t.scale.setScalar(0.72);return t;},notebook:()=>notebookProp(),magnifier:()=>magnifierProp(),ruler:()=>rulerProp(),camera:()=>cameraProp()};
const heldObjs={};
for(const[name,make]of Object.entries(HELD_PROPS)){const o=make();o.visible=false;scene.add(o);heldObjs[name]=o;}
function placeHeld(obj,info,f){
 const yaw=Math.atan2(camera.position.x-info.x,camera.position.z-info.z);
 const right=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));
 const toCam=new THREE.Vector3(Math.sin(yaw),0,Math.cos(yaw));
 const s=info.s||1;
 obj.position.set(info.x,info.ground,info.z).addScaledVector(right,info.side*(info.hx+0.06)*s).addScaledVector(toCam,0.2*s);
 obj.position.y+=info.hy*s+Math.abs(Math.sin(f*0.09))*0.018;
 obj.rotation.set(0,yaw,Math.sin(f*0.05)*0.07);obj.visible=true;
}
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
  inkU.sat.value = L.sat; inkU.gain.value.setScalar(0.83); inkU.lift.value.setRGB(0.018,0.015,0.012); // repair307 gain/lift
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
  applyLight(lightFor(S, f));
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
