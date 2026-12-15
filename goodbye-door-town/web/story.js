// Video 311 goodbye-door-town — ORISINAL. Bean-head kartu, pintu muncul tiap goodbye.
// 41 komposisi, 10 sub-lokasi, camera flight kontinu, TANPA MUSIK, caption Anton 0,00dtk.
export const FPS = 30, TOTAL = 2950;
export const SETX = { street: 0, school: 60, market: 120, rally: 180, home: 240, office: 300,
  clinic: 360, clinicout: 420, mansion: 480, sky: 540 };
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const smooth = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const lerp = (a, b, t) => a + (b - a) * t, lerp3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const q = (x, n = 2) => Math.round(x * 10 ** n) / 10 ** n;
export const WORDS = [["neighbor",0.0,0.698],["neighbor",0.698,1.097],["hero",1.48,1.593],["hero",1.593,1.706],["hero",1.706,1.931],["hero",1.931,2.214],["hero",2.214,2.609],["hero",2.609,2.891],["hero",2.891,3.004],["hero",3.004,3.229],["hero",3.229,3.512],["hero",3.512,3.737],["hero",3.8,4.027],["hero",4.027,4.178],["hero",4.178,4.481],["hero",4.481,4.632],["hero",4.632,4.934],["hero",4.934,5.237],["hero",5.237,5.766],["hero",5.766,6.068],["hero",6.13,6.502],["hero",6.502,6.714],["hero",6.714,7.086],["hero",7.086,7.193],["hero",7.193,7.671],["hero",7.671,7.883],["hero",7.883,8.096],["student",8.17,8.584],["student",8.584,9.056],["student",9.056,9.234],["student",9.234,9.529],["student",9.529,9.647],["student",9.647,9.825],["student",9.825,10.12],["hero",10.21,10.349],["hero",10.349,10.534],["hero",10.534,10.811],["hero",10.811,11.181],["hero",11.181,11.366],["hero",11.366,11.504],["hero",11.504,11.735],["hero",11.735,11.967],["hero",11.967,12.151],["hero",12.151,12.614],["hero",12.614,13.03],["seller",13.1,13.644],["seller",13.644,14.11],["seller",14.11,14.576],["seller",14.576,14.965],["seller",14.965,15.353],["hero",15.42,15.637],["hero",15.637,16.142],["hero",16.142,16.647],["hero",16.647,17.224],["hero",17.224,17.441],["hero",17.441,17.657],["politician",17.74,18.181],["politician",18.181,18.622],["politician",18.622,19.314],["politician",19.314,19.503],["politician",19.503,20.007],["hero",20.07,20.267],["hero",20.267,20.53],["hero",20.53,20.859],["hero",20.859,21.319],["hero",21.319,21.517],["hero",21.517,22.043],["hero",22.043,22.306],["hero",22.39,22.706],["hero",22.706,23.101],["hero",23.101,23.417],["hero",23.417,23.575],["hero",23.575,23.891],["hero",23.891,24.128],["hero",24.128,24.286],["hero",24.286,24.602],["neighbor",25.0,25.305],["neighbor",25.305,25.61],["neighbor",25.61,25.915],["neighbor",25.915,26.22],["neighbor",26.22,26.982],["hero",27.04,27.187],["hero",27.187,27.382],["hero",27.382,27.529],["hero",27.529,27.626],["hero",27.626,27.822],["hero",27.822,28.066],["hero",28.066,28.262],["hero",28.262,28.604],["hero",28.604,28.75],["hero",28.75,28.946],["hero",28.946,29.043],["hero",29.043,29.141],["hero",29.141,29.385],["hero",29.385,29.581],["hero",29.64,30.132],["hero",30.132,30.553],["hero",30.553,30.693],["hero",30.693,30.974],["hero",30.974,31.115],["hero",31.115,31.536],["hero",31.536,31.887],["neighbor",31.97,32.24],["neighbor",32.24,32.443],["neighbor",32.443,32.916],["neighbor",32.916,33.051],["neighbor",33.051,33.66],["neighbor",33.66,33.93],["hero",34.01,34.13],["hero",34.13,34.429],["hero",34.429,34.788],["hero",34.788,34.967],["hero",34.967,35.267],["hero",35.267,35.566],["hero",35.566,35.985],["neighbor",36.05,36.337],["neighbor",36.337,36.552],["neighbor",36.552,37.053],["neighbor",37.053,37.197],["neighbor",37.197,37.412],["neighbor",37.412,37.913],["neighbor",37.913,38.128],["neighbor",38.128,38.558],["hero",38.65,38.851],["hero",38.851,38.952],["hero",38.952,39.103],["hero",39.103,39.254],["hero",39.254,39.405],["hero",39.405,39.656],["hero",39.656,40.009],["hero",40.009,40.16],["hero",40.16,40.311],["hero",40.311,40.562],["hero",40.562,40.663],["hero",40.663,40.914],["boss",40.98,41.291],["boss",41.291,41.525],["boss",41.525,42.07],["boss",42.07,42.225],["boss",42.225,42.537],["boss",42.537,43.004],["boss",43.004,43.237],["hero",43.3,43.494],["hero",43.494,43.623],["hero",43.623,44.076],["hero",44.076,44.206],["hero",44.206,44.723],["hero",44.723,44.917],["hero",44.917,45.564],["boss",45.63,46.068],["boss",46.068,46.432],["boss",46.432,46.724],["boss",46.724,47.015],["boss",47.015,47.38],["boss",47.38,47.672],["boss",47.672,47.891],["hero",47.95,48.101],["hero",48.101,48.252],["hero",48.252,48.706],["hero",48.706,49.386],["hero",49.386,49.537],["hero",49.537,50.142],["hero",50.142,50.444],["hero",50.55,51.096],["hero",51.096,51.252],["hero",51.252,51.72],["hero",51.72,52.266],["hero",52.266,52.656],["hero",52.656,52.968],["hero",52.968,53.358],["neighbor",53.44,53.664],["neighbor",53.664,54.186],["neighbor",54.186,54.634],["neighbor",54.634,54.933],["neighbor",54.933,55.082],["neighbor",55.082,55.679],["hero",55.76,55.892],["hero",55.892,56.221],["hero",56.221,56.55],["hero",56.55,57.077],["hero",57.077,57.538],["hero",57.538,57.735],["hero",57.735,57.998],["hero",58.09,58.396],["hero",58.396,58.703],["hero",58.703,58.932],["hero",58.932,59.085],["hero",59.085,59.621],["hero",59.621,60.387],["hero",60.387,60.617],["neighbor",60.69,60.842],["neighbor",60.842,61.376],["neighbor",61.376,61.68],["neighbor",61.68,61.909],["neighbor",61.909,62.442],["neighbor",62.442,62.671],["neighbor",62.671,62.823],["neighbor",62.823,63.204],["hero",63.3,63.767],["hero",63.767,64.078],["hero",64.078,64.311],["hero",64.311,64.778],["hero",64.778,65.167],["hero",65.167,65.556],["hero",65.62,65.804],["hero",65.804,66.111],["hero",66.111,66.357],["hero",66.357,66.726],["hero",66.726,66.91],["hero",66.91,67.463],["hero",67.463,67.647],["hero",67.647,68.138],["hero",68.23,68.416],["hero",68.416,68.727],["hero",68.727,68.975],["hero",68.975,69.348],["hero",69.348,69.472],["hero",69.472,69.783],["hero",69.783,70.466],["hero",70.55,70.685],["hero",70.685,70.888],["hero",70.888,71.158],["hero",71.158,71.496],["hero",71.496,71.969],["hero",71.969,72.104],["hero",72.104,72.509],["boss",73.72,73.943],["boss",73.943,74.388],["boss",74.388,74.908],["boss",74.908,75.056],["boss",75.056,75.724],["hero",75.76,75.9],["hero",75.9,76.389],["hero",76.389,76.877],["hero",76.877,77.087],["hero",77.087,77.506],["hero",77.506,77.646],["hero",77.646,77.855],["hero",77.855,78.274],["hero",78.37,78.634],["hero",78.634,78.823],["hero",78.823,78.974],["hero",78.974,79.088],["hero",79.088,79.276],["hero",79.276,79.428],["hero",79.428,79.616],["hero",79.616,79.843],["hero",79.843,79.956],["hero",79.956,80.145],["hero",80.145,80.296],["hero",80.296,80.447],["hero",80.447,80.598],["hero",80.598,80.9],["hero",80.97,81.212],["hero",81.212,81.515],["hero",81.515,81.636],["hero",81.636,82.059],["hero",82.059,82.301],["hero",82.301,82.906],["hero",82.906,83.209],["neighbor",83.3,83.502],["neighbor",83.502,83.906],["neighbor",83.906,84.057],["neighbor",84.057,84.259],["neighbor",84.259,84.36],["neighbor",84.36,84.714],["neighbor",84.714,84.815],["neighbor",84.815,85.017],["hero",85.07,85.219],["hero",85.219,85.367],["hero",85.367,86.037],["hero",86.037,86.26],["hero",86.26,86.855],["hero",86.855,87.152],["hero",87.152,87.45],["hero",87.95,88.501],["hero",88.501,88.816],["hero",90.84,90.98],["hero",90.98,91.166],["hero",91.166,91.446],["hero",91.446,91.632],["hero",91.632,91.725],["hero",91.725,91.865],["hero",91.865,92.191],["hero",92.191,92.61],["hero",92.61,92.796],["hero",92.796,92.936],["hero",92.936,93.169],["hero",93.169,93.355],["neighbor",93.44,93.663],["neighbor",93.663,94.035],["neighbor",94.035,94.482],["neighbor",94.482,94.631],["neighbor",94.631,95.003],["neighbor",95.003,95.226],["neighbor",95.226,95.673],["neighbor",95.673,95.971],["hero",96.05,96.739],["hero",96.739,97.045],["hero",97.045,97.428],["hero",97.428,97.658],["hero",97.658,97.887],["hero",97.887,98.27]];
const talkAt = (who, f) => { const t = f / FPS;
  for (const w of WORDS) { if (w[0] !== who) continue; if (t >= w[1] && t <= w[2]) return ((t - w[1]) * 9) % 1 < 0.55 ? 1 : 0.25; if (w[1] > t) break; }
  return 0; };
const blinkAt = (f, seed) => { const per = 41 + (seed * 17) % 29, ph = (f + seed * 13) % per; return ph < 3 ? 1 : 0; };
export const LIGHTS = {
  day:    { az: 135, el: 48, sky: '#c4d6f2', ground: '#8a8262', hemi: 0.98, sun: '#fff1dc', sunI: 2.2, fog: '#cadcf0', fogNear: 55, fogFar: 420, skyTop: '#3f80d4', skyHor: '#c3daf2', sat: 1.1, vig: 0.27, shadowExt: 15, rimI: 1.15, bounceI: 0.4 },
  golden: { az: 25, el: 20, sky: '#b8a8d8', ground: '#7a5c48', hemi: 0.92, sun: '#ffb46c', sunI: 2.45, fog: '#f0c49c', fogNear: 50, fogFar: 400, skyTop: '#6f7fc0', skyHor: '#ffc98e', sunDisc: '#fff0c8', sunSize: 0.0035, sat: 1.12, vig: 0.3, shadowExt: 15, rimI: 1.25, bounceI: 0.45 },
  indoor: { az: 120, el: 55, sky: '#ffe6c4', ground: '#8a6a4e', hemi: 0.88, sun: '#ffe2b8', sunI: 1.7, fog: '#e8d8bc', fogNear: 30, fogFar: 220, skyTop: '#8a6a4e', skyHor: '#e8d0a8', sat: 1.08, vig: 0.32, shadowExt: 11, rimI: 0.95, bounceI: 0.55 },
  clinic: { az: 120, el: 55, sky: '#e8f4ff', ground: '#9ab8c8', hemi: 0.68, sun: '#ffffff', sunI: 1.3, fog: '#dceef8', fogNear: 30, fogFar: 220, skyTop: '#7ab8d8', skyHor: '#e8f4fa', sat: 1.08, vig: 0.26, shadowExt: 11, rimI: 1.0, bounceI: 0.5 },
  night:  { az: 200, el: 38, sky: '#5a6aa8', ground: '#3c3450', hemi: 1.3, sun: '#b8c8ff', sunI: 2.2, fog: '#3a4470', fogNear: 35, fogFar: 300, skyTop: '#1c2450', skyHor: '#5a5a94', sat: 1.14, vig: 0.3, shadowExt: 14, rimI: 1.3, rim: '#ff9ad5', bounceI: 0.35, bounce: '#ff8a5c' },
  // repair 311: mansion malam (lonely) — indoor pale di set outdoor bikin luma melonjak 168;
  // dusk menurunkan exposure/sky/fog supaya setara clinic sebelumnya, tetap hangat sinematik.
  dusk:   { az: 25, el: 18, sky: '#9690c4', ground: '#66503e', hemi: 0.84, sun: '#ffa468', sunI: 2.05, fog: '#c99a76', fogNear: 42, fogFar: 340, skyTop: '#4c5a96', skyHor: '#e09a68', sunDisc: '#ffe0b8', sunSize: 0.0035, sat: 1.12, vig: 0.34, shadowExt: 14, rimI: 1.2, bounceI: 0.4 },
};
// repair 311 akar exposure: preset cahaya TIDAK boleh ganti instan di batas shot saat kamera
// masih whip di koridor antar-set — blend preset lama->baru selama jendela transisi shot.
const hexLerp = (a, b, t) => { const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return '#' + pa.map((v, i) => Math.round(lerp(v, pb[i], t)).toString(16).padStart(2, '0')).join(''); };
const blendLight = (A, B, t) => { const out = { ...B };
  for (const k of Object.keys(B)) { const a = A[k], b = B[k];
    if (typeof b === 'number' && typeof a === 'number') out[k] = lerp(a, b, t);
    else if (typeof b === 'string' && b[0] === '#' && typeof a === 'string' && a[0] === '#') out[k] = hexLerp(a, b, t); }
  if (A.sunDisc && !B.sunDisc) { out.sunDisc = hexLerp(A.sunDisc, '#000000', t); out.sunSize = lerp(A.sunSize || 0, 0, t); }
  if (!A.sunDisc && B.sunDisc) { out.sunDisc = hexLerp('#000000', B.sunDisc, t); out.sunSize = lerp(0, B.sunSize || 0, t); }
  return out; };
export const lightFor = (S, f) => { const cur = { ...LIGHTS[S.light] };
  if (f === undefined) return cur;
  const i = SHOTS.indexOf(S); if (i <= 0) return cur;
  const TRANS = S.trans ?? 15;
  if (f - S.a >= TRANS) return cur;
  return blendLight(LIGHTS[SHOTS[i - 1].light], cur, smooth((f - S.a + 1) / TRANS)); };
const SH = (id, a, b, set, light, focus, cam, extra = {}) => ({ id, a: Math.round(a * FPS), b: Math.round(b * FPS) - 1, set, light, focus, cam, ...extra });
export const SHOTS = [
  SH('hook',0.00,1.48,'street','day',[0,1.3,0.8],{r:[4.35,3.95],ang:[-15,7],h:[1.65,1.5],fov:[42,41]},{dof:8}),
  SH('hook2',1.48,3.80,'street','day',[0,1.35,0.7],{r:[5.2,4.5],ang:[16,-8],h:[1.9,1.6],fov:[44,42]},{dof:6}),
  SH('twist',3.80,6.13,'street','day',[0.35,1.45,0.5],{r:[4.4,3.4],ang:[-20,10],h:[1.5,1.75],fov:[45,38]},{dof:9}),
  SH('because',6.13,8.17,'street','golden',[0,1.4,0.4],{r:[7.4,6.4],ang:[22,-12],h:[2.5,1.9],fov:[46,44]},{dof:4}),
  SH('school',8.17,10.21,'school','indoor',[0,1.3,0],{r:[5.6,4.7],ang:[-18,8],h:[1.9,1.65],fov:[44,42]},{dof:6}),
  SH('school2',10.21,13.10,'school','indoor',[0.2,1.25,0],{r:[8.2,7.0],ang:[24,-14],h:[2.6,2.0],fov:[47,45]},{dof:4}),
  SH('market',13.10,15.42,'market','day',[0,1.35,-0.3],{r:[6.2,5.2],ang:[-22,10],h:[2.0,1.7],fov:[45,43]},{dof:5}),
  SH('market2',15.42,17.74,'market','day',[0.3,1.4,0],{r:[4.6,3.8],ang:[18,-6],h:[1.7,1.85],fov:[43,40]},{dof:8}),
  SH('rally',17.74,20.07,'rally','day',[0,1.55,-0.6],{r:[7.8,6.6],ang:[-16,12],h:[2.4,1.95],fov:[46,44]},{dof:4}),
  SH('rally2',20.07,22.39,'rally','day',[0,1.7,-0.5],{r:[9.2,7.8],ang:[20,-10],h:[3.2,2.5],fov:[47,45]},{dof:3}),
  SH('hats',22.39,25.00,'street','day',[0,1.4,0.3],{r:[9.6,8.4],ang:[-26,14],h:[3.0,2.3],fov:[47,45]},{dof:3}),
  SH('hats2',25.00,27.04,'street','day',[0.45,1.45,0.4],{r:[4.2,3.5],ang:[14,-8],h:[1.75,1.6],fov:[42,39]},{dof:9}),
  SH('milo',27.04,29.64,'street','golden',[-0.2,1.35,0.5],{r:[4.8,4.0],ang:[-14,9],h:[1.6,1.8],fov:[43,41]},{dof:7}),
  SH('tiny',29.64,31.97,'street','golden',[-0.2,1.5,0.5],{r:[3.3,2.75],ang:[12,-5],h:[1.7,1.62],fov:[44,37]},{dof:10}),
  SH('soup',31.97,34.01,'home','indoor',[0,1.3,0],{r:[5.8,4.9],ang:[-18,8],h:[1.95,1.7],fov:[44,42]},{dof:6}),
  SH('soup2',34.01,36.05,'home','indoor',[-0.3,1.35,0.2],{r:[4.4,3.7],ang:[16,-7],h:[1.7,1.6],fov:[43,40]},{dof:8}),
  SH('library',36.05,38.65,'street','day',[0,1.4,0.2],{r:[6.6,5.6],ang:[-20,10],h:[2.2,1.8],fov:[45,43]},{dof:5}),
  SH('library2',38.65,40.98,'street','day',[0.1,1.4,0.5],{r:[5.0,4.2],ang:[18,-9],h:[1.8,1.65],fov:[43,41]},{dof:7}),
  SH('office',40.98,43.30,'office','indoor',[0,1.35,-0.3],{r:[6.4,5.4],ang:[-18,9],h:[2.1,1.75],fov:[45,43]},{dof:5}),
  SH('office2',43.30,45.63,'office','indoor',[-0.35,1.4,0],{r:[4.5,3.8],ang:[15,-6],h:[1.7,1.85],fov:[43,40]},{dof:8}),
  SH('fired',45.63,47.95,'office','indoor',[0.45,1.5,-0.2],{r:[4.8,3.6],ang:[-14,6],h:[1.6,1.9],fov:[45,38],roll:[0,-3]},{dof:9}),
  SH('broke',47.95,50.55,'street','golden',[0,1.25,0.6],{r:[7.6,6.5],ang:[24,-12],h:[2.7,2.0],fov:[46,44]},{dof:4}),
  SH('idea',50.55,53.44,'street','day',[0,1.45,0.3],{r:[9.0,7.6],ang:[-24,12],h:[3.4,2.4],fov:[47,45]},{dof:3}),
  SH('idea2',53.44,55.76,'street','day',[-0.2,1.45,0.5],{r:[4.6,3.9],ang:[16,-8],h:[1.75,1.95],fov:[43,40]},{dof:8}),
  SH('clinic',55.76,58.09,'clinic','clinic',[0,1.45,-0.5],{r:[7.8,6.6],ang:[-20,10],h:[2.5,1.95],fov:[46,44]},{dof:4}),
  SH('machine',58.09,60.69,'clinic','clinic',[0.15,1.35,-0.4],{r:[6.0,5.0],ang:[20,-10],h:[2.1,1.75],fov:[45,43]},{dof:6}),
  SH('patient',60.69,63.30,'clinic','clinic',[0.5,1.4,0],{r:[4.7,4.0],ang:[-15,8],h:[1.75,1.6],fov:[43,41]},{dof:7}),
  SH('result',63.30,65.62,'clinic','clinic',[0.4,1.45,0],{r:[4.3,3.6],ang:[14,-7],h:[1.7,1.85],fov:[43,39]},{dof:9}),
  SH('queue',65.62,68.23,'clinicout','day',[0,1.4,0.2],{r:[9.8,8.6],ang:[-26,12],h:[3.6,2.6],fov:[47,45]},{dof:3}),
  SH('queue2',68.23,70.55,'clinicout','golden',[0,1.5,0],{r:[11.5,10.0],ang:[22,-14],h:[4.8,3.4],fov:[48,46]},{dof:2}),
  SH('rich',70.55,73.72,'mansion','golden',[0,1.6,-0.6],{r:[10.5,9.0],ang:[-22,10],h:[3.4,2.5],fov:[47,45]},{dof:3}),
  SH('rich2',73.72,75.76,'clinic','clinic',[0.5,1.4,0],{r:[4.8,4.1],ang:[15,-7],h:[1.75,1.6],fov:[43,41]},{dof:7}),
  SH('rich3',75.76,78.37,'clinic','clinic',[0,1.45,-0.2],{r:[6.8,5.8],ang:[-18,10],h:[2.2,1.85],fov:[45,43]},{dof:5}),
  // repair 311: dusk (bukan indoor pale), framing ketat karakter besar (kurangi dinding/stone pucat),
  // whip koridor clinic->mansion lebih panjang+rendah (arc 2.6, fovKick 7) supaya koridor
  // clinicout yang berdandan tetap di frame, bukan tanah kosong dari arc tinggi.
  SH('lonely',78.37,80.97,'mansion','dusk',[-0.25,1.35,0.55],{r:[6.6,5.8],ang:[18,-10],h:[2.3,1.9],fov:[45,43]},{dof:5,trans:21,fovKick:7}),
  SH('lonely2',80.97,83.30,'clinic','clinic',[0,1.4,0],{r:[5.4,4.6],ang:[-16,8],h:[1.9,1.7],fov:[44,42]},{dof:6}),
  SH('fine',83.30,85.07,'clinic','clinic',[-0.3,1.5,0.3],{r:[3.6,3.0],ang:[10,-4],h:[1.68,1.62],fov:[42,38]},{dof:10}),
  SH('wings',85.07,87.95,'clinic','clinic',[0,2.3,0],{r:[6.8,8.6],ang:[-18,10],h:[2.2,4.0],fov:[44,47],roll:[0,3]},{dof:5}),
  SH('fly',87.95,90.84,'home','golden',[0,1.5,0],{r:[5.2,4.4],ang:[-24,16],h:[2.2,1.9],fov:[46,48]},{dof:3}),
  SH('laugh',90.84,93.44,'home','indoor',[0,1.5,0],{r:[5.0,4.3],ang:[18,-10],h:[2.1,1.9],fov:[45,42]},{dof:5}),
  SH('callback',93.44,96.05,'street','golden',[0,2.2,0.6],{r:[6.2,4.6],ang:[-14,8],h:[3.4,2.2],fov:[45,42]},{dof:6}),
  SH('cta',96.05,98.34,'street','golden',[0,1.45,0.7],{r:[4.4,3.7],ang:[12,-9],h:[1.9,1.65],fov:[43,41]},{dof:8}),
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const focusOf = (S) => [SETX[S.set] + S.focus[0], S.focus[1], S.focus[2]];
function camRaw(S, f) {
  const t = smooth(clamp((f - S.a) / Math.max(1, S.b - S.a)));
  const F = focusOf(S), c = S.cam;
  const r = lerp(c.r[0], c.r[1], t), ang = lerp(c.ang[0], c.ang[1], t) * Math.PI / 180, h = lerp(c.h[0], c.h[1], t);
  const drift = Math.sin(f * 0.021) * 0.05, bob = Math.sin(f * 0.017 + 1.3) * 0.035;
  return { pos: [F[0] + Math.sin(ang) * r + drift, h + bob, F[2] + Math.cos(ang) * r],
    look: [F[0] + Math.sin(f * 0.013) * 0.04, F[1] + Math.sin(f * 0.019) * 0.02, F[2]],
    fov: lerp(c.fov[0], c.fov[1], t), roll: lerp((c.roll || [0, 0])[0], (c.roll || [0, 0])[1], t) + Math.sin(f * 0.015) * 0.7,
    shadowAt: F };
}
export const camAt = (f) => {
  const S = shotAt(f), i = SHOTS.indexOf(S), c = camRaw(S, f);
  const TRANS = S.trans ?? 15;
  if (i > 0 && f - S.a < TRANS) {
    const p = camRaw(SHOTS[i - 1], SHOTS[i - 1].b), t = smooth((f - S.a + 1) / TRANS);
    // repair 311 akar koridor: naik CEPAT melewati dinding samping interior (h6.4) sebelum
    // melintasi void antar-set, turun lambat di tujuan; look diangkat ke horizon kota
    // penghubung (bukan menunduk ke tanah kosong). Koridor didandani di main.js buildCorridor.
    const lift = Math.pow(Math.sin(t * Math.PI), 0.55);
    const arcPos = lerp3(p.pos, c.pos, t); arcPos[1] += lift * (S.arc ?? 8.5);
    const look = lerp3(p.look, c.look, t); look[1] += lift * 3.2; look[2] -= lift * 5.5;
    return { pos: arcPos, look,
      fov: lerp(p.fov, c.fov, t) + Math.sin(t * Math.PI) * (S.fovKick ?? 10), roll: lerp(p.roll, c.roll, t) + Math.sin(t * Math.PI) * 5,
      shadowAt: lerp3(p.shadowAt, c.shadowAt, t), whip: Math.sin(t * Math.PI) };
  }
  return c;
};
export const dofAt = (f) => { const S = shotAt(f), C = camAt(f), F = focusOf(S);
  return { focus: Math.hypot(C.pos[0] - F[0], C.pos[1] - F[1], C.pos[2] - F[2]), cinf: C.whip ? 0 : (S.dof ?? 5), near: 1 }; };
export const worldAt = (f) => { const S = shotAt(f);
  return { shot: S.id, set: S.set, t: f / FPS, lt: (f - S.a) / FPS, k: clamp((f - S.a) / Math.max(1, S.b - S.a)) }; };
const MILO = { hat: 'cap', hatCol: '#159a8c', outfit: 'hoodie', top: '#f2b733', pants: '#2e3a5c', shoes: '#2b2b33' };
const MILO_DOC = { hat: 'cap', hatCol: '#159a8c', outfit: 'lab', shirt: '#f2b733', pants: '#2e3a5c', shoes: '#2b2b33' };
const NEIGH = { hat: 'beanie', hatCol: '#e8762b', outfit: 'tee', top: '#7a5fd0', pants: '#333a4a', glasses: 'round', shoes: '#333' };
const BOSS = { hat: 'fedora', hatCol: '#24222a', band: '#b8282b', outfit: 'suit', top: '#2b2f3d', shirt: '#f6f3ee', tie: '#b8282b', moustache: '#3a2a22', shoes: '#2b2118' };
const STUDENT = { kid: true, hat: 'cap', hatCol: '#2e9a5c', outfit: 'school', top: '#ffffff', pants: '#3b5b9a', backpack: '#e8762b', shoes: '#222' };
const SELLER = { hat: 'straw', outfit: 'overalls', top: '#4f9a5c', pants: '#5d86b8', shoes: '#333' };
const POLI = { hairStyle: 'hair', hair: '#c8c2b8', outfit: 'suit', top: '#1c3a6e', shirt: '#f6f3ee', tie: '#d92b2b', shoes: '#222' };
const EXTRAS = [
  { hairStyle: 'long', hair: '#c8c2b8', outfit: 'tee', top: '#e86a9a', pants: '#7a3a6a' },
  { hairStyle: 'bun', hair: '#1e1714', outfit: 'suit', top: '#3f7a8c', shirt: '#fff', tie: '#e0a81c' },
  { hat: 'straw', outfit: 'tee', top: '#e2453c', pants: '#3b5b9a' },
  { hat: 'straw', outfit: 'hoodie', top: '#3fa8d8', pants: '#333a4a' },
  { hat: 'fedora', hatCol: '#7a5230', band: '#159a8c', outfit: 'tee', top: '#f2f0ea', pants: '#24222a' },
  { hairStyle: 'pigtails', hair: '#8a4a22', outfit: 'tee', top: '#4f9a5c', pants: '#e86a9a' },
  { hat: 'straw', outfit: 'overalls', top: '#f2b733', pants: '#5d86b8' },
  { hairStyle: 'curly', hair: '#241a14', outfit: 'hoodie', top: '#c0453e', pants: '#2e3a5c' },
  { kid: true, hairStyle: 'pigtails', hair: '#2b211c', outfit: 'school', top: '#ffffff', pants: '#7a3a6a', backpack: '#3fa8d8' },
  { kid: true, hat: 'cap', hatCol: '#d92b2b', outfit: 'school', top: '#ffffff', pants: '#3b5b9a', backpack: '#2e9a5c' },
];
function actor(T, f, outfit, who, set, dx, dz, o = {}) {
  const seed = o.seed ?? 3;
  const talk = who ? talkAt(who, f) : 0;
  const bob = o.bob ?? Math.abs(Math.sin(f * 0.09 + seed * 2.1)) * 0.018;
  const opts = { expr: o.expr || 'neutral', look: o.look ?? 0, L: o.L || 'hang', R: o.R || 'hang',
    headTilt: q(o.tilt ?? Math.sin(f * 0.05 + seed) * 2.2, 1), blink: o.blink ?? blinkAt(f, seed),
    talk, pose: o.pose || 'stand', walk: o.walk, squash: o.squash || 0, weight: 1.38,
    ear: 0.35, earFlap: 0 };
  const key = JSON.stringify([outfit, opts, o.flip || 0]);
  return { key, x: SETX[set] + dx, y: (o.ground ?? 0) + bob + (o.yOff || 0), z: dz, s: o.s || 1,
    ground: o.ground ?? 0, roll: o.roll || 0, order: o.order || 2, tint: o.tint,
    draw: (p) => { const g = p.g; g.translate(300, 978); g.scale((o.flip ? -1 : 1) * 1.32, 1.32); T.rick(g, outfit, opts); } };
}
const gest = (f, a, b, speed = 0.16, ph = 0) => ({ a, b, t: q(0.5 + 0.5 * Math.sin(f * speed + ph), 1) });
const grow = (lt, from, to, delay = 0.3, dur = 0.95) => {
  const t = smooth(clamp((lt - delay) / dur));
  return lerp(from, to, t) + Math.sin(t * Math.PI) * 0.22 * Math.sign(to - from || 1);
};
function castAt(S, f) {
  const lt = (f - S.a) / FPS, k = clamp((f - S.a) / Math.max(1, S.b - S.a));
  const A = [];
  const milo = (dx, dz, o = {}) => A.push(['milo', dx, dz, { ear: 0.35, ...o }]);
  const doc = (dx, dz, o = {}) => A.push(['doc', dx, dz, { ear: 0.35, ...o }]);
  const neigh = (dx, dz, o = {}) => A.push(['neigh', dx, dz, { ear: 0.35, ...o }]);
  const boss = (dx, dz, o = {}) => A.push(['boss', dx, dz, { ear: 0.35, ...o }]);
  const ex = (i, dx, dz, o = {}) => A.push(['ex' + i, dx, dz, { ear: 0.35, ...o }]);
  const crowd = (n, z0 = -0.6, spread = 5.6, ear = 0.35) => {
    for (let i = 0; i < n; i++) ex(i % 10, -spread / 2 + i * (spread / Math.max(1, n - 1)), z0 - (i % 3) * 0.55,
      { expr: i % 3 ? 'smile' : 'shock', ear: 0.35, s: 0.92 + (i % 3) * 0.05,
        R: i % 2 ? 'wave' : 'hang', L: i % 3 ? 'hang' : 'mouth', bob: Math.abs(Math.sin(f * 0.16 + i * 1.7)) * 0.045 });
  };
  switch (S.id) {
    case 'hook': milo(-0.38, 1.05, { expr: 'shock', s: 1.12, R: 'point', L: 'mouth', look: 0.55, blink: 0 });
      neigh(0.68, 0.45, { expr: 'nervous', ear: 0.35, L: 'mouth', R: 'holdUp', look: -0.4 }); break;
    case 'hook2': milo(-0.75, 0.7, { expr: 'grin', R: gest(f, 'point', 'up', 0.14), L: 'hip', look: 0.4 });
      neigh(0.85, 0.3, { expr: 'shock', ear: 0.35, L: 'mouth', R: 'mouth', blink: 0 }); ex(2, 2.1, -0.7, { ear: 0.35 }); break;
    case 'twist': neigh(0.45, 0.5, { expr: 'shock', ear: 0.35, L: 'up', R: 'up', blink: 0, bob: Math.abs(Math.sin(f * 0.3)) * 0.06 });
      milo(-1.15, 0.1, { expr: 'laugh', R: 'point', L: 'hip', look: 0.6 }); break;
    case 'because': milo(-0.7, 0.5, { expr: 'smirk', R: 'point', L: 'hip', look: 0.3 });
      neigh(0.8, 0.25, { expr: 'nervous', ear: 0.35, L: 'mouth', R: 'hang' }); crowd(4, -1.5, 6.4, 1.7); break;
    case 'school': A.push(['student', -0.35, 0.25, { expr: 'nervous', ear: 0.35, s: 1.18, R: 'holdUp', L: 'hang', look: 0.4 }]);
      ex(1, 1.05, -0.35, { expr: 'stern', ear: 0.35, L: 'cross', R: 'point', look: -0.5 });
      ex(8, -1.75, -0.6, { expr: 'shock', ear: 0.35, s: 1.1, L: 'mouth' }); ex(9, 2.15, -0.8, { expr: 'laugh', ear: 0.35, s: 1.1, R: 'point' }); break;
    case 'school2': A.push(['student', 0, 0.35, { expr: 'shock', ear: 0.35, earFlap: 0, s: 1.32, L: 'up', R: 'up', blink: 0 }]);
      milo(-1.9, -0.2, { expr: 'laugh', R: 'point', look: 0.6 }); ex(1, 1.85, -0.5, { expr: 'shock', ear: 0.35, L: 'mouth', R: 'mouth' });
      ex(8, -3.1, -1.1, { expr: 'shock', ear: 0.35, s: 1.1 }); ex(9, 3.15, -1.15, { expr: 'laugh', ear: 0.35, s: 1.1, R: 'up' }); break;
    case 'market': A.push(['seller', -0.55, -0.5, { expr: 'grin', ear: 0.35, R: 'holdUp', L: 'wave', look: 0.3 }]);
      milo(0.95, 0.45, { expr: 'think', L: 'chin', R: 'cross', look: -0.5 }); ex(2, 2.25, -0.5, { ear: 0.35 }); ex(5, -2.35, -0.4, { ear: 0.35 }); break;
    case 'market2': A.push(['seller', 0.25, 0, { expr: 'shock', ear: 0.35, earFlap: 0, L: 'up', R: 'up', blink: 0 }]);
      milo(-1.35, 0.35, { expr: 'laugh', R: 'point', look: 0.6 }); ex(2, 1.85, -0.6, { expr: 'laugh', ear: 0.35, R: 'wave' }); break;
    case 'rally': A.push(['poli', -0.4, -0.85, { expr: 'grin', ear: 0.35, ground: 0.72, R: 'up', L: 'point', s: 1.05 }]);
      milo(1.25, 0.55, { expr: 'shock', L: 'mouth', look: -0.5 }); crowd(5, 1.15, 6.8, 1.6); break;
    case 'rally2': A.push(['poli', -0.4, -0.85, { expr: 'shock', ear: 0.35, earFlap: 0, ground: 0.72, L: 'up', R: 'up', blink: 0, s: 1.05 }]);
      milo(1.45, 0.6, { expr: 'laugh', R: 'point', look: -0.6 }); crowd(6, 1.2, 7.6, 1.8); break;
    case 'hats': milo(-0.4, 0.7, { expr: 'grin', R: gest(f, 'wave', 'point', 0.15), L: 'hip' }); crowd(7, -0.7, 8.6, 2.0); break;
    case 'hats2': neigh(0.5, 0.4, { expr: 'nervous', ear: 0.35, L: 'mouth', R: 'hip', tilt: -5 });
      milo(-0.95, 0.55, { expr: 'smirk', R: 'point', L: 'hip', look: 0.6 }); break;
    case 'milo': milo(-0.35, 0.55, { expr: 'grin', s: 1.06, R: 'thumb', L: 'hip', look: 0.15 });
      neigh(1.15, -0.1, { expr: 'shock', ear: 0.35, L: 'mouth', s: 0.94 }); ex(3, -2.2, -0.7, { ear: 0.35 }); break;
    case 'tiny': milo(-0.3, 0.55, { expr: 'nervous', ear: 0.35, L: 'mouth', R: 'hang', tilt: 5, s: 1.08 });
      neigh(1.0, 0, { expr: 'laugh', ear: 0.35, R: 'point', look: -0.6, s: 0.95 }); break;
    case 'soup': neigh(0.95, -0.2, { expr: 'smirk', ear: 0.35, R: gest(f, 'point', 'hold', 0.18), look: -0.5 });
      milo(-0.75, 0.35, { expr: 'nervous', L: 'hold', R: 'hold', look: 0.4 }); ex(0, -2.15, -0.7, { expr: 'smile', ear: 0.35, R: 'wave' }); break;
    case 'soup2': milo(-0.45, 0.4, { expr: 'nervous', R: 'holdUp', L: 'hang', look: -0.5 });
      ex(0, -1.95, -0.55, { expr: 'shock', ear: 0.35, L: 'mouth', R: 'mouth', blink: 0 });
      neigh(1.15, -0.15, { expr: 'shock', ear: 0.35, L: 'mouth' }); break;
    case 'library': neigh(0.65, 0.25, { expr: 'nervous', ear: 0.35, R: 'point', L: 'mouth', look: -0.5 });
      milo(-0.95, 0.45, { expr: 'think', L: 'chin', R: 'cross', look: 0.5 }); ex(4, 2.3, -0.8, { ear: 0.35 }); break;
    case 'library2': milo(-0.55, 0.55, { expr: 'smirk', R: 'point', L: 'hip', look: 0.6 });
      neigh(0.95, 0.15, { expr: 'shock', ear: 0.35, L: 'mouth', R: 'holdUp', blink: 0 }); break;
    case 'office': boss(0.75, -0.55, { expr: 'stern', ear: 0.35, R: 'point', L: 'hip', look: -0.5 });
      milo(-0.95, 0.3, { expr: 'nervous', L: 'hold', R: 'hold', look: 0.5 }); ex(7, 2.4, -1.0, { ear: 0.35 }); break;
    case 'office2': milo(-0.5, 0.4, { expr: 'nervous', R: 'holdUp', L: 'hang', look: 0.5 });
      boss(1.05, -0.35, { expr: 'shock', ear: 0.35, L: 'mouth', R: 'mouth', blink: 0 }); break;
    case 'fired': boss(0.55, -0.2, { expr: 'angry', ear: 0.35, earFlap: 0, R: 'point', L: 'hip', look: -0.6, s: 1.06 });
      milo(-1.05, 0.45, { expr: 'shock', L: 'mouth', R: 'hang', blink: 0, yOff: -smooth(clamp((lt - 0.9) / 0.7)) * 0.12 }); break;
    case 'broke': milo(-0.3, 0.65, { expr: 'bored', ear: 0.35, L: 'hang', R: 'hang', tilt: 6, walk: (f % 60) / 60, bob: 0.01 });
      neigh(1.7, -0.4, { expr: 'smile', ear: 0.35, R: 'wave', s: 0.94 }); crowd(3, -1.7, 7.5, 1.9); break;
    case 'idea': milo(-0.4, 0.75, { expr: 'think', L: 'chin', R: 'point', look: 0.3 }); crowd(7, -0.8, 9.2, 2.1); break;
    case 'idea2': milo(-0.35, 0.55, { expr: 'grin', ear: 0.35, R: 'up', L: 'point', bob: Math.abs(Math.sin(f * 0.26)) * 0.07, blink: 0 });
      neigh(1.15, 0, { expr: 'shock', ear: 0.35, L: 'mouth', R: 'mouth' }); break;
    case 'clinic': doc(-0.85, 0.35, { expr: 'grin', R: gest(f, 'wave', 'point', 0.16), L: 'hip' });
      neigh(0.95, -0.15, { expr: 'nervous', ear: 0.35, L: 'mouth' }); ex(2, 2.35, -0.8, { ear: 0.35 }); ex(6, -2.5, -0.8, { ear: 0.35 }); break;
    case 'machine': doc(-1.15, 0.3, { expr: 'grin', R: 'point', L: 'holdUp', look: 0.5 });
      neigh(0.85, -0.1, { expr: 'nervous', ear: 0.35, pose: 'sit', ground: 0.78, L: 'hang', R: 'hang', bob: 0 }); break;
    case 'patient': neigh(0.55, 0.3, { expr: 'nervous', ear: 0.35, L: 'mouth', R: 'point', look: -0.5 });
      doc(-1.0, 0.45, { expr: 'smile', R: 'thumb', L: 'hip', look: 0.5 }); break;
    case 'result': neigh(0.45, 0.35, { expr: 'shock', ear: 0.35, L: 'mouth', R: 'mouth', blink: 0,
        bob: Math.abs(Math.sin(f * 0.28)) * 0.06 });
      doc(-1.1, 0.4, { expr: 'grin', R: 'thumb', L: 'hip', look: 0.5 }); break;
    case 'queue': doc(-0.5, 0.9, { expr: 'grin', R: 'wave', L: 'hip' }); crowd(8, -0.5, 10.5, 2.1); break;
    case 'queue2': doc(0, 1.0, { expr: 'laugh', R: 'up', L: 'up', bob: Math.abs(Math.sin(f * 0.24)) * 0.06 }); crowd(9, -0.7, 12.5, 2.2); break;
    case 'rich': milo(-0.6, 0.75, { expr: 'grin', R: 'up', L: 'point', bob: Math.abs(Math.sin(f * 0.22)) * 0.05 });
      neigh(1.35, 0.1, { expr: 'shock', ear: 0.35, L: 'mouth', R: 'wave' }); ex(2, -2.7, -0.6, { ear: 0.35 }); ex(5, 3.1, -0.7, { ear: 0.35 }); break;
    case 'rich2': boss(0.6, 0.25, { expr: 'nervous', ear: 0.35, L: 'mouth', R: 'hang', tilt: 5, look: -0.5 });
      doc(-1.05, 0.45, { expr: 'smirk', L: 'cross', R: 'cross', look: 0.5 }); break;
    case 'rich3': doc(-0.7, 0.4, { expr: 'grin', R: 'holdUp', L: 'hip', look: 0.4 });
      boss(0.95, -0.1, { expr: 'shock', ear: 0.35, L: 'mouth', R: 'mouth', blink: 0 }); break;
    case 'lonely': milo(-0.25, 0.7, { expr: 'bored', ear: 0.35, L: 'hang', R: 'hang', tilt: 7, s: 1.02 }); break;
    case 'lonely2': neigh(0.85, 0.1, { expr: 'smile', ear: 0.35, R: 'point', L: 'hip', look: -0.5 });
      doc(-0.85, 0.45, { expr: 'think', L: 'chin', R: 'cross', look: 0.4 }); break;
    case 'fine': doc(-0.4, 0.5, { expr: 'nervous', ear: 0.35, L: 'mouth', R: 'hang', s: 1.07, blink: 0 });
      neigh(1.0, -0.05, { expr: 'smile', ear: 0.35, look: -0.5, s: 0.95 }); break;
    case 'wings': { const lift = smooth(clamp((lt - 0.75) / 1.7));
      doc(0, 0.25, { expr: 'shock', ear: 0.35, earFlap: 0,
        ground: 0, L: 'up', R: 'up', blink: 0, bob: Math.sin(f * 0.42) * 0.05, s: 1.05 });
      neigh(1.75, 0.55, { expr: 'shock', ear: 0.35, L: 'mouth', R: 'mouth', blink: 0 }); break; }
    case 'fly': doc(lerp(-1.6, 0.6, smooth(k)), 0.3, { expr: 'laugh', ear: 0.35, earFlap: 0,
        ground: 0, L: 'up', R: 'up', bob: 0, roll: Math.sin(f * 0.08) * 0.08, s: 1.12 }); break;
    case 'laugh': neigh(0.72, 0.35, { expr: 'smile', R: 'point', L: 'hip', look: -0.5 }); doc(-0.55, 0.3, { expr: 'laugh', ear: 0.35, earFlap: 0, ground: 0,
        L: 'up', R: 'wave', bob: 0, s: 1.22 }); break;
    case 'callback': { const down = smooth(clamp(k / 0.85));
      doc(-0.55, 0.85, { expr: 'laugh', ear: 0.35, earFlap: 0, ground: 0,
        L: 'up', R: 'point', bob: 0, s: 1.1 });
      neigh(0.95, 0.4, { expr: 'shock', ear: 0.35, L: 'mouth', R: 'holdUp', blink: 0 }); break; }
    case 'cta': doc(-0.55, 0.8, { expr: 'wink', ear: 0.35, earFlap: 0, ground: 0, R: 'wave', L: 'thumb', s: 1.1 });
      neigh(0.72, 0.35, { expr: 'laugh', ear: 0.35, L: 'up', R: 'up', bob: Math.abs(Math.sin(f * 0.26)) * 0.06 }); break;
    default: milo(0, 0, { expr: 'grin', R: 'up' });
  }
  return A;
}
const OUTFIT_OF = (kind) => kind === 'milo' ? MILO : kind === 'doc' ? MILO_DOC : kind === 'neigh' ? NEIGH
  : kind === 'boss' ? BOSS : kind === 'student' ? STUDENT : kind === 'seller' ? SELLER : kind === 'poli' ? POLI
  : EXTRAS[+kind.slice(2) % EXTRAS.length];
const WHO_OF = (kind) => kind === 'milo' || kind === 'doc' ? 'hero' : kind === 'neigh' ? 'neighbor'
  : kind === 'boss' ? 'boss' : kind === 'student' ? 'student' : kind === 'seller' ? 'seller'
  : kind === 'poli' ? 'politician' : null;
export const actorsAt = (f, T) => { const S = shotAt(f);
  return castAt(S, f).map(([kind, dx, dz, o], i) =>
    actor(T, f, OUTFIT_OF(kind), WHO_OF(kind), S.set, dx, dz, { seed: 3 + i * 7, ...o })); };
const HELD = { rich3: ['money','doc','R','holdUp'], school: ['homework','student','R','holdUp'], market: ['apple','seller','R','holdUp'], office2: ['phone','milo','R','holdUp'] };
const HAND = { holdUp: [0.30, 1.28], hold: [0.11, 1.08], point: [0.55, 1.32], up: [0.30, 1.78], hang: [0.34, 0.92] };
export const heldAt = (f) => { const S = shotAt(f), h = HELD[S.id]; if (!h) return null;
  const cast = castAt(S, f).find(([kind]) => kind === h[1]); if (!cast) return null;
  const [, dx, dz, o] = cast, [hx, hy] = HAND[h[3]] || HAND.holdUp;
  return { prop: h[0], x: SETX[S.set] + dx, z: dz, ground: o.ground ?? 0, s: o.s || 1,
    side: h[2] === 'R' ? 1 : -1, hx, hy }; };
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
export const fxAt = (f, T) => {
  const S = shotAt(f), X = SETX[S.set], out = [], lt = (f - S.a) / FPS;
  const sparkle = (n, cx, cy, cz, spread = 1.6) => { for (let i = 0; i < n; i++) {
    const t = ((f * 0.02 + i / n) % 1), a = i * 2.4 + f * 0.01;
    out.push(FX('star' + q(t, 1), (p) => T.fxStars(p, t), [X + cx + Math.cos(a) * spread, cy + Math.sin(t * 6.28) * 0.5, cz + Math.sin(a) * 0.7], 0.34)); } };
  if (['idea2', 'result', 'rich', 'wings', 'laugh', 'cta'].includes(S.id)) sparkle(6, 0, 2.3, 0);
  if (['queue', 'queue2', 'rich', 'cta'].includes(S.id)) {
    for (let i = 0; i < 14; i++) { const t = ((f * 0.008 + i / 14) % 1), cols = ['#e2453c', '#f2c14e', '#3fa8d8', '#4f9a5c'];
      out.push(FX('conf' + (i % 4), (p) => { p.poly([[260, 420], [340, 420], [340, 470], [260, 470]], cols[i % 4], 8); },
        [X - 3.2 + (i % 7) * 1.05, 4.0 - t * 3.7, -0.4 + (i % 3) * 0.8], 0.16, { roll: q(t * 9 + i, 1) })); } }
  if (S.id === 'school2' && lt > 0.4 && lt < 1.6) { const t = q((lt - 0.4) / 1.2, 2);
    out.push(FX('puff' + t, (p) => T.fxPuff(p, t), [X - 1.4, 0.35, 0.7], 0.7));
    out.push(FX('puff2' + t, (p) => T.fxPuff(p, t), [X + 1.5, 0.35, 0.6], 0.65)); }
  if (S.id === 'rally2' && lt > 0.5 && lt < 1.7) { const t = q((lt - 0.5) / 1.2, 2);
    out.push(FX('burst' + t, (p) => T.fxBurst(p, t), [X - 0.4, 3.3, -0.6], 0.8)); }
  if (S.id === 'patient') sparkle(4, 0.55, 2.15, 0.3, 0.9);
  return out;
};
