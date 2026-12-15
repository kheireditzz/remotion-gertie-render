// Video 329 knock-door-service — ORISINAL. Bean-head kartu, 1 ketukan bergema dari semua pintu, Pip pemalu buka jasa ketuk pintu.
// 36 komposisi, 10 sub-lokasi, camera flight kontinu, TANPA MUSIK, caption Anton 0,00dtk.
export const FPS = 30, TOTAL = 3055;
export const SETPOS = { street: [0, 0], school: [-30, -8], market: [-21, -23], rally: [2, -31],
  home: [24, -22], office: [31, -6], clinic: [29, 13], clinicout: [13, 29], mansion: [-9, 31], sky: [-27, 15] };
export const SETX = Object.fromEntries(Object.entries(SETPOS).map(([k, v]) => [k, v[0]]));
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const smooth = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const lerp = (a, b, t) => a + (b - a) * t, lerp3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const q = (x, n = 2) => Math.round(x * 10 ** n) / 10 ** n;
export const WORDS = [["neighbor", 0.0, 0.223], ["neighbor", 0.223, 0.447], ["neighbor", 0.447, 0.968], ["neighbor", 0.968, 1.266], ["neighbor", 1.266, 1.639], ["neighbor", 1.639, 1.937], ["neighbor", 1.937, 2.458], ["neighbor", 2.458, 2.756], ["hero", 2.84, 2.991], ["hero", 2.991, 3.142], ["hero", 3.142, 3.444], ["hero", 3.444, 3.67], ["hero", 3.67, 4.048], ["hero", 4.048, 4.501], ["hero", 4.501, 4.803], ["hero", 4.803, 5.18], ["hero", 5.18, 5.482], ["hero", 5.97, 6.133], ["hero", 6.133, 6.297], ["hero", 6.297, 6.542], ["hero", 6.542, 6.787], ["hero", 6.787, 6.951], ["hero", 6.951, 7.359], ["hero", 7.359, 7.768], ["hero", 7.768, 8.422], ["hero", 8.81, 9.281], ["hero", 9.281, 9.617], ["hero", 9.617, 9.886], ["hero", 9.886, 10.021], ["hero", 10.021, 10.29], ["hero", 10.29, 10.425], ["hero", 10.425, 10.963], ["hero", 10.963, 11.568], ["student", 11.65, 12.09], ["student", 12.09, 12.215], ["student", 12.215, 12.655], ["student", 12.655, 13.032], ["student", 13.032, 13.22], ["student", 13.22, 13.597], ["student", 13.597, 13.911], ["student", 13.911, 14.413], ["hero", 14.49, 14.62], ["hero", 14.62, 15.009], ["hero", 15.009, 15.398], ["hero", 15.398, 15.657], ["hero", 15.657, 16.046], ["hero", 16.046, 16.63], ["hero", 16.63, 16.76], ["hero", 16.76, 17.278], ["seller", 17.33, 17.716], ["seller", 17.716, 18.103], ["seller", 18.103, 18.489], ["seller", 18.489, 18.798], ["seller", 18.798, 19.107], ["seller", 19.107, 19.339], ["seller", 19.339, 19.803], ["politician", 19.87, 20.003], ["politician", 20.003, 20.467], ["politician", 20.467, 20.931], ["politician", 20.931, 21.328], ["politician", 21.328, 21.461], ["politician", 21.461, 21.859], ["politician", 21.859, 22.323], ["hero", 22.41, 22.639], ["hero", 22.639, 22.81], ["hero", 22.81, 22.982], ["hero", 22.982, 23.211], ["hero", 23.211, 23.611], ["hero", 23.611, 23.783], ["hero", 23.783, 24.012], ["hero", 24.012, 24.184], ["hero", 24.184, 24.641], ["neighbor", 25.54, 25.75], ["neighbor", 25.75, 26.101], ["neighbor", 26.101, 26.521], ["neighbor", 26.521, 26.662], ["neighbor", 26.662, 27.222], ["neighbor", 27.222, 27.363], ["neighbor", 27.363, 27.993], ["hero", 28.08, 28.415], ["hero", 28.415, 28.583], ["hero", 28.583, 28.751], ["hero", 28.751, 29.002], ["hero", 29.002, 29.506], ["hero", 29.506, 30.009], ["hero", 30.009, 30.177], ["hero", 30.177, 30.512], ["hero", 30.92, 31.121], ["hero", 31.121, 31.457], ["hero", 31.457, 31.926], ["hero", 31.926, 32.329], ["hero", 32.329, 32.731], ["hero", 32.731, 33.201], ["hero", 33.201, 33.335], ["hero", 33.335, 33.671], ["neighbor", 33.76, 34.292], ["neighbor", 34.292, 34.469], ["neighbor", 34.469, 34.735], ["neighbor", 34.735, 35.267], ["neighbor", 35.267, 35.533], ["neighbor", 35.533, 35.799], ["neighbor", 35.799, 36.065], ["neighbor", 36.065, 36.508], ["hero", 36.6, 36.725], ["hero", 36.725, 36.849], ["hero", 36.849, 37.223], ["hero", 37.223, 37.41], ["hero", 37.41, 37.846], ["hero", 37.846, 38.157], ["hero", 38.157, 38.469], ["hero", 38.469, 38.78], ["hero", 38.78, 39.216], ["hero", 39.73, 39.927], ["hero", 39.927, 40.321], ["hero", 40.321, 40.649], ["hero", 40.649, 40.978], ["hero", 40.978, 41.24], ["hero", 41.24, 41.7], ["hero", 41.7, 42.16], ["hero", 42.16, 42.488], ["boss", 42.57, 42.776], ["boss", 42.776, 43.325], ["boss", 43.325, 43.599], ["boss", 43.599, 43.737], ["boss", 43.737, 44.08], ["boss", 44.08, 44.492], ["boss", 44.492, 45.041], ["hero", 45.11, 45.253], ["hero", 45.253, 45.609], ["hero", 45.609, 46.179], ["hero", 46.179, 46.465], ["hero", 46.465, 47.035], ["hero", 47.035, 47.249], ["hero", 47.249, 47.748], ["hero", 47.748, 47.89], ["hero", 47.89, 48.176], ["student", 48.25, 48.37], ["student", 48.37, 48.669], ["student", 48.669, 49.029], ["student", 49.029, 49.208], ["student", 49.208, 49.568], ["student", 49.568, 49.807], ["student", 49.807, 50.047], ["student", 50.047, 50.226], ["student", 50.226, 50.466], ["hero", 51.38, 51.513], ["hero", 51.513, 51.913], ["hero", 51.913, 52.247], ["hero", 52.247, 52.58], ["hero", 52.58, 52.78], ["hero", 52.78, 52.913], ["hero", 52.913, 53.446], ["hero", 53.446, 53.846], ["hero", 54.22, 54.433], ["hero", 54.433, 54.788], ["hero", 54.788, 55.428], ["hero", 55.428, 55.712], ["hero", 55.712, 55.925], ["hero", 55.925, 56.351], ["hero", 56.351, 56.636], ["hero", 56.636, 56.849], ["hero", 56.849, 57.275], ["neighbor", 57.36, 57.644], ["neighbor", 57.644, 57.928], ["neighbor", 57.928, 58.212], ["neighbor", 58.212, 58.78], ["neighbor", 58.78, 59.253], ["neighbor", 59.253, 59.537], ["neighbor", 59.537, 59.726], ["neighbor", 59.726, 60.105], ["hero", 60.2, 60.855], ["hero", 60.855, 61.051], ["hero", 61.051, 61.182], ["hero", 61.182, 61.706], ["hero", 61.706, 61.902], ["hero", 61.902, 62.033], ["hero", 62.033, 62.557], ["hero", 62.557, 62.95], ["hero", 63.03, 63.327], ["hero", 63.327, 63.475], ["hero", 63.475, 64.068], ["hero", 64.068, 64.439], ["hero", 64.439, 64.736], ["hero", 64.736, 65.032], ["hero", 65.032, 65.477], ["seller", 65.57, 65.725], ["seller", 65.725, 66.189], ["seller", 66.189, 66.575], ["seller", 66.575, 66.884], ["seller", 66.884, 67.039], ["seller", 67.039, 67.503], ["seller", 67.503, 67.735], ["seller", 67.735, 68.354], ["hero", 68.41, 68.919], ["hero", 68.919, 69.046], ["hero", 69.046, 69.619], ["hero", 69.619, 70.001], ["hero", 70.001, 70.192], ["hero", 70.192, 70.383], ["hero", 70.383, 70.638], ["hero", 70.638, 71.147], ["neighbor", 71.25, 71.514], ["neighbor", 71.514, 71.866], ["neighbor", 71.866, 72.217], ["neighbor", 72.217, 72.657], ["neighbor", 72.657, 72.833], ["neighbor", 72.833, 73.185], ["neighbor", 73.185, 73.712], ["hero", 73.79, 73.937], ["hero", 73.937, 74.157], ["hero", 74.157, 74.523], ["hero", 74.523, 74.963], ["hero", 74.963, 75.183], ["hero", 75.183, 75.55], ["hero", 75.55, 75.696], ["hero", 75.696, 76.21], ["student", 76.63, 76.834], ["student", 76.834, 77.038], ["student", 77.038, 77.242], ["student", 77.242, 77.513], ["student", 77.513, 77.853], ["student", 77.853, 78.329], ["student", 78.329, 78.601], ["hero", 79.17, 79.299], ["hero", 79.299, 79.687], ["hero", 79.687, 79.816], ["hero", 79.816, 80.01], ["hero", 80.01, 80.398], ["hero", 80.398, 80.786], ["hero", 80.786, 81.045], ["hero", 81.045, 81.174], ["hero", 81.174, 81.627], ["hero", 82.3, 82.529], ["hero", 82.529, 82.833], ["hero", 82.833, 83.214], ["hero", 83.214, 83.595], ["hero", 83.595, 83.9], ["hero", 83.9, 84.052], ["hero", 84.052, 84.357], ["hero", 84.357, 84.967], ["hero", 85.14, 85.512], ["hero", 85.512, 85.959], ["hero", 85.959, 86.257], ["hero", 86.257, 86.63], ["hero", 86.63, 86.853], ["hero", 86.853, 87.002], ["hero", 87.002, 87.226], ["hero", 87.226, 87.821], ["hero", 87.98, 88.449], ["hero", 88.449, 88.86], ["hero", 88.86, 89.329], ["hero", 89.329, 89.564], ["hero", 89.564, 89.974], ["hero", 89.974, 90.209], ["hero", 90.209, 90.443], ["neighbor", 90.52, 90.743], ["neighbor", 90.743, 90.966], ["neighbor", 90.966, 91.485], ["neighbor", 91.485, 91.783], ["neighbor", 91.783, 92.154], ["neighbor", 92.154, 92.451], ["neighbor", 92.451, 92.971], ["neighbor", 92.971, 93.268], ["hero", 93.36, 93.623], ["hero", 93.623, 93.82], ["hero", 93.82, 93.952], ["hero", 93.952, 94.215], ["hero", 94.215, 94.741], ["hero", 94.741, 95.267], ["hero", 95.267, 95.596], ["hero", 95.596, 96.122], ["hero", 96.2, 96.706], ["hero", 96.706, 96.996], ["hero", 96.996, 97.212], ["hero", 97.212, 97.574], ["hero", 97.574, 98.008], ["hero", 98.008, 98.297], ["hero", 98.297, 98.659], ["hero", 98.659, 98.948], ["hero", 99.03, 99.632], ["hero", 99.632, 99.899], ["hero", 99.899, 100.233], ["hero", 100.233, 100.434], ["hero", 100.434, 100.768], ["hero", 100.768, 101.17], ["hero", 101.17, 101.504]];
const talkAt = (who, f) => { const t = f / FPS;
  for (const w of WORDS) { if (w[0] !== who) continue; if (t >= w[1] && t <= w[2]) return ((t - w[1]) * 9) % 1 < 0.55 ? 1 : 0.25; if (w[1] > t) break; }
  return 0; };
const blinkAt = (f, seed) => { const per = 41 + (seed * 17) % 29, ph = (f + seed * 13) % per; return ph < 3 ? 1 : 0; };
export const LIGHTS = {
  day:    { az: 135, el: 48, sky: '#c4d6f2', ground: '#8a8262', hemi: 0.98, sun: '#fff1dc', sunI: 2.2, fog: '#cadcf0', fogNear: 0.32, fogFar: 420, skyTop: '#3f80d4', skyHor: '#c3daf2', sat: 1.1, vig: 0.27, shadowExt: 15, rimI: 1.15, bounceI: 0.4 },
  golden: { az: 25, el: 20, sky: '#b8a8d8', ground: '#7a5c48', hemi: 0.92, sun: '#ffb46c', sunI: 2.45, fog: '#f0c49c', fogNear: 0.32, fogFar: 400, skyTop: '#6f7fc0', skyHor: '#ffc98e', sunDisc: '#fff0c8', sunSize: 0.0035, sat: 1.12, vig: 0.3, shadowExt: 15, rimI: 1.25, bounceI: 0.45 },
  indoor: { az: 120, el: 55, sky: '#ffe6c4', ground: '#8a6a4e', hemi: 1.02, sun: '#ffe2b8', sunI: 1.95, fog: '#e8d8bc', fogNear: 0.32, fogFar: 220, skyTop: '#8a6a4e', skyHor: '#d8bc92', sat: 1.08, vig: 0.32, shadowExt: 11, rimI: 0.95, bounceI: 0.55 },
  clinic: { az: 120, el: 55, sky: '#e8f4ff', ground: '#9ab8c8', hemi: 1.08, sun: '#ffffff', sunI: 1.9, fog: '#dceef8', fogNear: 0.32, fogFar: 220, skyTop: '#7ab8d8', skyHor: '#e8f4fa', sat: 1.08, vig: 0.26, shadowExt: 11, rimI: 1.0, bounceI: 0.5 },
  marketDay: { az: 135, el: 48, sky: '#b9cbe8', ground: '#7a7260', hemi: 0.96, sun: '#fff1dc', sunI: 2.12, fog: '#c4d6ee', fogNear: 0.32, fogFar: 420, skyTop: '#3570c4', skyHor: '#bcd4f0', sat: 1.1, vig: 0.3, shadowExt: 15, rimI: 1.05, bounceI: 0.36, gain: '#efe9dd' },
  night:  { az: 200, el: 38, sky: '#7a8ac8', ground: '#4c4460', hemi: 1.38, sun: '#c8d8ff', sunI: 2.25, fog: '#3a4470', fogNear: 0.32, fogFar: 300, skyTop: '#1c2450', skyHor: '#5a5a94', sat: 1.14, vig: 0.3, shadowExt: 14, rimI: 1.3, rim: '#ff9ad5', bounceI: 0.35, bounce: '#ff8a5c' },
};
export const lightFor = (S) => ({ ...LIGHTS[S.light], exp: S.exp ?? 1 });
// REPAIR 329 (pelajaran 317/311/313): preset cahaya + exposure per-shot
// di-blend sepanjang jendela flight dan sedikit melampauinya (b-24..b+36,
// flight kamera b-10..b+26) + exposure matching malam/indoor, supaya
// transisi malam->indoor dtk73->74 tidak melompat (dulu 94,7->139,5=44,8).
const LIGHT_DEF = { gain: '#ffffff', lift: '#000000', rim: '#cfe4ff', bounce: '#ffd9b0', sunDisc: '#000000', sunSize: 0 };
const hexLerp = (a, b, t) => { const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return '#' + pa.map((v, i) => Math.round(v + (pb[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
export const lightAt = (f) => { const S = shotAt(f);
  for (let i = 0; i < SHOTS.length - 1; i++) { const b = SHOTS[i].b, T0 = b - 24, T1 = b + 36;
    if (f < T0 || f > T1) continue;
    if (SHOTS[i].light === SHOTS[i + 1].light && (SHOTS[i].exp ?? 1) === (SHOTS[i + 1].exp ?? 1)) break;
    const t = smooth((f - T0) / (T1 - T0));
    const A = { ...LIGHT_DEF, ...LIGHTS[SHOTS[i].light], exp: SHOTS[i].exp ?? 1 },
          B = { ...LIGHT_DEF, ...LIGHTS[SHOTS[i + 1].light], exp: SHOTS[i + 1].exp ?? 1 };
    const out = {};
    for (const k of Object.keys(B)) out[k] = typeof B[k] === 'number' ? A[k] + (B[k] - A[k]) * t
      : (typeof B[k] === 'string' && B[k][0] === '#') ? hexLerp(A[k], B[k], t) : B[k];
    return out; }
  return lightFor(S); };
const SH = (id, a, b, set, light, focus, cam, extra = {}) => ({ id, a: Math.round(a * FPS), b: Math.round(b * FPS) - 1, set, light, focus, cam, ...extra });
export const SHOTS = [
  SH('hook',0.00,2.84,'street','day',[0, 1.3, 0.8],{r:[4.35, 3.95],ang:[-15, 7],h:[1.65, 1.5],fov:[42, 41]},{dof:8}),
  SH('hook2',2.84,5.97,'street','day',[0, 1.35, 0.7],{r:[5.2, 4.5],ang:[16, -8],h:[1.9, 1.6],fov:[44, 42]},{dof:6}),
  SH('twist',5.97,8.81,'street','day',[0.35, 1.45, 0.5],{r:[4.4, 3.4],ang:[-20, 10],h:[1.5, 1.75],fov:[45, 38]},{dof:9}),
  SH('because',8.81,11.65,'street','golden',[0, 1.4, 0.4],{r:[7.4, 6.4],ang:[22, -12],h:[2.5, 1.9],fov:[46, 44]},{dof:4}),
  SH('school',11.65,14.49,'school','indoor',[0, 1.3, 0],{r:[5.6, 4.7],ang:[-18, 8],h:[1.9, 1.65],fov:[44, 42]},{dof:6}),
  SH('school2',14.49,17.33,'school','indoor',[0.2, 1.25, 0],{r:[8.2, 7.0],ang:[24, -14],h:[2.6, 2.0],fov:[47, 45]},{dof:4}),
  SH('market',17.33,19.87,'market','day',[0, 1.35, -0.3],{r:[6.2, 5.2],ang:[-22, 10],h:[2.0, 1.7],fov:[45, 43]},{dof:5}),
  SH('rally',19.87,22.41,'rally','day',[0, 1.55, -0.6],{r:[7.8, 6.6],ang:[-16, 12],h:[2.4, 1.95],fov:[46, 44]},{dof:4}),
  SH('rally2',22.41,25.54,'rally','day',[0, 1.7, -0.5],{r:[9.2, 7.8],ang:[20, -10],h:[3.2, 2.5],fov:[47, 45]},{dof:3}),
  SH('hats2',25.54,28.08,'street','day',[0.45, 1.45, 0.4],{r:[4.2, 3.5],ang:[14, -8],h:[1.75, 1.6],fov:[42, 39]},{dof:9}),
  SH('milo',28.08,30.92,'street','golden',[-0.2, 1.35, 0.5],{r:[4.8, 4.0],ang:[-14, 9],h:[1.6, 1.8],fov:[43, 41]},{dof:7}),
  SH('soup',30.92,33.76,'home','indoor',[0, 1.3, 0],{r:[5.8, 4.9],ang:[-18, 8],h:[1.95, 1.7],fov:[44, 42]},{dof:6,exp:0.68}),
  SH('soup2',33.76,36.60,'home','indoor',[-0.3, 1.35, 0.2],{r:[4.4, 3.7],ang:[16, -7],h:[1.7, 1.6],fov:[43, 40]},{dof:8,exp:0.82}),
  SH('idea',36.60,39.73,'clinicout','day',[0, 1.45, 0.3],{r:[9.0, 7.6],ang:[-24, 12],h:[3.4, 2.4],fov:[47, 45]},{dof:3}),
  SH('clinic',39.73,42.57,'clinic','clinic',[0, 1.45, -0.5],{r:[7.8, 6.6],ang:[-20, 10],h:[2.5, 1.95],fov:[46, 44]},{dof:4}),
  SH('patient',42.57,45.11,'clinic','clinic',[0.5, 1.4, 0],{r:[4.7, 4.0],ang:[-15, 8],h:[1.75, 1.6],fov:[43, 41]},{dof:7}),
  SH('machine',45.11,48.25,'clinic','clinic',[0.15, 1.35, -0.4],{r:[6.0, 5.0],ang:[20, -10],h:[2.1, 1.75],fov:[45, 43]},{dof:6}),
  SH('result',48.25,51.38,'clinic','clinic',[0.4, 1.45, 0],{r:[4.3, 3.6],ang:[14, -7],h:[1.7, 1.85],fov:[43, 39]},{dof:9}),
  SH('queue',51.38,54.22,'clinicout','day',[0, 1.4, 0.2],{r:[9.8, 8.6],ang:[-26, 12],h:[3.6, 2.6],fov:[47, 45]},{dof:3}),
  SH('queue2',54.22,57.36,'clinicout','golden',[0, 1.5, 0],{r:[11.5, 10.0],ang:[22, -14],h:[4.8, 3.4],fov:[48, 46]},{dof:2}),
  SH('rich',57.36,60.20,'mansion','golden',[0, 1.6, -0.6],{r:[10.5, 9.0],ang:[-22, 10],h:[3.4, 2.5],fov:[47, 45]},{dof:3}),
  SH('rich2',60.20,63.03,'clinic','clinic',[0.5, 1.4, 0],{r:[4.8, 4.1],ang:[15, -7],h:[1.75, 1.6],fov:[43, 41]},{dof:7}),
  SH('lonely',63.03,65.57,'mansion','night',[0, 1.35, 0.4],{r:[8.6, 7.4],ang:[20, -12],h:[2.8, 2.1],fov:[46, 44]},{dof:4}),
  SH('market2',65.57,68.41,'market','night',[0.3, 1.4, 0],{r:[4.6, 3.8],ang:[18, -6],h:[1.7, 1.85],fov:[43, 40]},{dof:8}),
  SH('hats',68.41,71.25,'sky','night',[0, 1.4, 0.3],{r:[9.6, 8.4],ang:[-26, 14],h:[3.0, 2.3],fov:[47, 45]},{dof:3,exp:1.14}),
  SH('broke',71.25,73.79,'street','night',[0, 1.25, 0.6],{r:[7.6, 6.5],ang:[24, -12],h:[2.7, 2.0],fov:[46, 44]},{dof:4,exp:1.14}),
  SH('library',73.79,76.63,'office','indoor',[0, 1.4, 0.2],{r:[6.6, 5.6],ang:[-20, 10],h:[2.2, 1.8],fov:[45, 43]},{dof:5,exp:0.74}),
  SH('school3',76.63,79.17,'school','indoor',[0.1, 1.4, 0.5],{r:[5.0, 4.2],ang:[18, -9],h:[1.8, 1.65],fov:[43, 41]},{dof:7,exp:0.80}),
  SH('tiny',79.17,82.30,'street','golden',[-0.2, 1.5, 0.5],{r:[3.3, 2.75],ang:[12, -5],h:[1.7, 1.62],fov:[44, 37]},{dof:10}),
  SH('idea2',82.30,85.14,'street','golden',[-0.2, 1.45, 0.5],{r:[4.6, 3.9],ang:[16, -8],h:[1.75, 1.95],fov:[43, 40]},{dof:8,exp:1.18}),
  SH('wings',85.14,87.98,'clinic','night',[0, 2.0, 0],{r:[6.8, 8.6],ang:[-18, 10],h:[2.2, 4.0],fov:[44, 47]},{dof:5,exp:0.84}),
  SH('fly',87.98,90.52,'street','golden',[0, 1.4, 0.5],{r:[7.2, 5.8],ang:[-24, 16],h:[3.0, 2.2],fov:[46, 48]},{dof:3}),
  SH('callback',90.52,93.36,'street','golden',[0, 1.8, 0.6],{r:[6.2, 4.6],ang:[-14, 8],h:[3.4, 2.2],fov:[45, 42]},{dof:6}),
  SH('laugh',93.36,96.20,'street','golden',[0, 1.45, 0.6],{r:[5.6, 4.6],ang:[18, -10],h:[2.2, 1.8],fov:[45, 42]},{dof:5}),
  SH('callback2',96.20,99.03,'street','day',[0, 1.4, 0.6],{r:[5.2, 4.4],ang:[-16, 9],h:[2.0, 1.7],fov:[44, 42]},{dof:6}),
  SH('cta',99.03,101.82,'street','day',[0, 1.45, 0.7],{r:[4.4, 3.7],ang:[12, -9],h:[1.9, 1.65],fov:[43, 41]},{dof:8}),
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const focusOf = (S) => [SETPOS[S.set][0] + S.focus[0], S.focus[1], SETPOS[S.set][1] + S.focus[2]];
function camRaw(S, f) {
  const t = smooth(clamp((f - S.a) / Math.max(1, S.b - S.a)));
  const F = focusOf(S), c = S.cam;
  const r = lerp(c.r[0], c.r[1], t), ang = lerp(c.ang[0], c.ang[1], t) * Math.PI / 180, h = lerp(c.h[0], c.h[1], t);
  const drift = Math.sin(f * 0.021) * 0.025, bob = Math.sin(f * 0.017 + 1.3) * 0.018;
  return { pos: [F[0] + Math.sin(ang) * r + drift, h + bob, F[2] + Math.cos(ang) * r],
    look: [F[0] + Math.sin(f * 0.013) * 0.04, F[1] + Math.sin(f * 0.019) * 0.02, F[2]],
    fov: lerp(c.fov[0], c.fov[1], t), roll: lerp((c.roll || [0, 0])[0], (c.roll || [0, 0])[1], t) + Math.sin(f * 0.015) * 0.35,
    shadowAt: F };
}
export const camAt = (f) => {
  // Transisi 24 frame berpusat di batas shot: kamera mundur ke sisi terbuka set,
  // naik melengkung di atas atap menyorot rumah-rumah sepanjang jalan, lalu turun
  // masuk sisi terbuka set tujuan. Jalur benar: tidak menembus dinding/atap,
  // tidak teleport, tidak frame kosong (set tetangga dalam satu kota rapat).
  for (let i = 0; i < SHOTS.length - 1; i++) {
    const b = SHOTS[i].b, T0 = b - 10, T1 = b + 26;
    if (f < T0 || f > T1) continue;
    const p = camRaw(SHOTS[i], b), c = camRaw(SHOTS[i + 1], Math.min(SHOTS[i + 1].b, SHOTS[i + 1].a + 26));
    const dist = Math.hypot(c.pos[0] - p.pos[0], c.pos[2] - p.pos[2]);
    if (dist < 0.01) break;
    const t = smooth((f - T0) / (T1 - T0)), u = 1 - t;
    let ctrl = [(p.pos[0] + c.pos[0]) / 2, Math.max(p.pos[1], c.pos[1]) + 2.2 + dist * 0.30,
                  Math.max(p.pos[2], c.pos[2]) + 4.5];
    // antar-set: terbang TINGGI di atas atap menyorot kota (probe1 f1206/f1821 frame dinding kosong luma199)
    if (SHOTS[i].set !== SHOTS[i + 1].set) ctrl = [Math.max(p.pos[0], c.pos[0]) + 5.0,
      Math.max(p.pos[1], c.pos[1]) + 8.0 + dist * 0.45, Math.max(p.pos[2], c.pos[2]) + 10.0];
    // school2->market: jalur lurus terhalang dinding timur interior sekolah
    // (x=-21.5, z -13.5..-1.5, tinggi 6.4) yang memenuhi frame pucat di
    // dtk 17.5 (luma 187). Rute akar: tetap di barat, turun ke selatan
    // melewati ujung dinding (z<-14), baru masuk depan market dari selatan.
    if (SHOTS[i].id === 'school2') ctrl = [p.pos[0] - 1.0, 7.8, c.pos[2] - 0.5];
    // REPAIR 329b: spike 1-frame dinding pucat flight hats->broke (f2152
    // luma151) + library->school3 (f2316 luma167) + dip gelap idea2->wings
    // (dtk85) = rute turun menembus atap/dinding. Rute akar: ctrl jauh lebih
    // tinggi + tenggara (sisi terbuka) untuk 3 transisi ini (pelajaran 317b).
    if (['hats', 'library', 'idea2', 'milo'].includes(SHOTS[i].id))
      ctrl = [Math.max(p.pos[0], c.pos[0]) + 9.0,
              Math.max(p.pos[1], c.pos[1]) + 15.0 + dist * 0.55,
              Math.max(p.pos[2], c.pos[2]) + 17.0];
    if (SHOTS[i].id === 'idea2')
      ctrl = [Math.max(p.pos[0], c.pos[0]) + 13.0,
              Math.max(p.pos[1], c.pos[1]) + 21.0 + dist * 0.65,
              Math.max(p.pos[2], c.pos[2]) + 22.0];
    const pos = [0, 1, 2].map((j) => u * u * p.pos[j] + 2 * u * t * ctrl[j] + t * t * c.pos[j]);
    const midLook = [(p.look[0] + c.look[0]) / 2,
      SHOTS[i].set !== SHOTS[i + 1].set && dist > 8 ? 1.1 + dist * 0.17 : 1.1,
      (p.look[2] + c.look[2]) / 2]; // REPAIR 329c tatapan flight ke skyline, bukan top-down jalan gelap (pelajaran 317b)
    let look = [0, 1, 2].map((j) => u * u * p.look[j] + 2 * u * t * midLook[j] + t * t * c.look[j]);
    if (SHOTS[i].set !== SHOTS[i + 1].set) { const lt2 = smooth(clamp((t - 0.15) / 0.55));
      look = [0, 1, 2].map((j) => lerp(look[j], c.look[j], lt2)); }
    return { pos, look, fov: lerp(p.fov, c.fov, t) + Math.sin(t * Math.PI) * 5,
      roll: lerp(p.roll, c.roll, t) + Math.sin(t * Math.PI) * 1.6,
      shadowAt: lerp3(p.shadowAt, c.shadowAt, t), whip: Math.sin(t * Math.PI) };
  }
  return camRaw(shotAt(f), f);
};
export const dofAt = (f) => { const S = shotAt(f), C = camAt(f), F = focusOf(S);
  return { focus: Math.hypot(C.pos[0] - F[0], C.pos[1] - F[1], C.pos[2] - F[2]), cinf: C.whip ? 0 : (S.dof ?? 5), near: 0.32 }; };
export const worldAt = (f) => { const S = shotAt(f);
  return { shot: S.id, set: S.set, t: f / FPS, lt: (f - S.a) / FPS, k: clamp((f - S.a) / Math.max(1, S.b - S.a)) }; };
const MILO = { hat: 'beanie', hatCol: '#159a8c', outfit: 'hoodie', top: '#3f7a8c', pants: '#2e3a5c', glasses: 'round', shoes: '#2b2118' };
const MILO_DOC = { hat: 'cap', hatCol: '#d92b2b', outfit: 'hoodie', top: '#159a8c', pants: '#2e3a5c', glasses: 'round', shoes: '#2b2118' };
const NEIGH = { hat: 'beanie', hatCol: '#e86a9a', outfit: 'tee', top: '#f2b733', pants: '#7a3a6a', shoes: '#e86a9a' };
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
    ear: 0.32, earFlap: 0 };
  const key = JSON.stringify([outfit, opts, o.flip || 0]);
  return { key, x: SETPOS[set][0] + dx, y: (o.ground ?? 0) + bob + (o.yOff || 0), z: SETPOS[set][1] + dz, s: o.s || 1,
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
  const milo = (dx, dz, o = {}) => A.push(['milo', dx, dz, { ear: 0.32, ...o }]);
  const doc = (dx, dz, o = {}) => A.push(['doc', dx, dz, { ear: 0.32, ...o }]);
  const neigh = (dx, dz, o = {}) => A.push(['neigh', dx, dz, { ear: 0.32, ...o }]);
  const boss = (dx, dz, o = {}) => A.push(['boss', dx, dz, { ear: 0.32, ...o }]);
  const ex = (i, dx, dz, o = {}) => A.push(['ex' + i, dx, dz, { ear: 0.32, ...o }]);
  const crowd = (n, z0 = -0.6, spread = 5.6, ear = 1.8) => {
    for (let i = 0; i < n; i++) ex(i % 10, -spread / 2 + i * (spread / Math.max(1, n - 1)), z0 - (i % 3) * 0.55,
      { expr: i % 3 ? 'smile' : 'shock', ear: 0.32, s: 0.92 + (i % 3) * 0.05,
        R: i % 2 ? 'wave' : 'hang', L: i % 3 ? 'hang' : 'mouth', bob: Math.abs(Math.sin(f * 0.16 + i * 1.7)) * 0.045 });
  };
  switch (S.id) {
    case 'hook': milo(-0.52, 0.68, { expr: 'nervous', s: 1.08, R: 'point', L: 'mouth', look: 0.55, blink: 0, bob: 0 });
      neigh(0.58, 1.02, { expr: 'shock', s: 1.16, L: 'mouth', R: 'point', look: -0.4, blink: 0 }); break;
    case 'hook2': milo(-0.75, 0.7, { expr: 'smirk', R: gest(f, 'point', 'up', 0.14), L: 'hip', look: 0.4 });
      neigh(0.85, 0.3, { expr: 'shock', ear: 0.32, L: 'mouth', R: 'mouth', blink: 0 }); ex(2, 2.1, -0.7, { ear: 0.32 }); break;
    case 'twist': neigh(0.45, 0.5, { expr: 'shock', ear: 0.32, L: 'up', R: 'up', blink: 0, bob: Math.abs(Math.sin(f * 0.3)) * 0.06 });
      milo(-1.15, 0.1, { expr: 'laugh', R: 'point', L: 'hip', look: 0.6 }); break;
    case 'because': milo(-0.7, 0.5, { expr: 'smirk', R: 'point', L: 'hip', look: 0.3 });
      neigh(0.8, 0.25, { expr: 'nervous', ear: 0.32, L: 'mouth', R: 'hang' }); crowd(4, -1.5, 6.4, 0.32); break;
    case 'school': A.push(['student', -0.35, 0.25, { expr: 'nervous', ear: 0.32, s: 1.18, R: 'holdUp', L: 'hang', look: 0.4 }]);
      ex(1, 1.05, -0.35, { expr: 'stern', ear: 0.32, L: 'cross', R: 'point', look: -0.5 });
      ex(8, -1.75, -0.6, { expr: 'shock', ear: 0.32, s: 1.1, L: 'mouth' }); ex(9, 2.15, -0.8, { expr: 'laugh', ear: 0.32, s: 1.1, R: 'point' }); break;
    case 'school2': A.push(['student', 0, 0.35, { expr: 'shock', ear: 0.32, earFlap: 0, s: 1.32, L: 'up', R: 'up', blink: 0 }]);
      milo(-1.9, -0.2, { expr: 'laugh', R: 'point', look: 0.6 }); ex(1, 1.85, -0.5, { expr: 'shock', ear: 0.32, L: 'mouth', R: 'mouth' });
      ex(8, -3.1, -1.1, { expr: 'shock', ear: 0.32, s: 1.1 }); ex(9, 3.15, -1.15, { expr: 'laugh', ear: 0.32, s: 1.1, R: 'up' }); break;
    case 'market': A.push(['seller', -0.55, -0.5, { expr: 'grin', ear: 0.32, R: 'holdUp', L: 'wave', look: 0.3 }]);
      milo(0.95, 0.45, { expr: 'think', L: 'chin', R: 'cross', look: -0.5 }); ex(2, 2.25, -0.5, { ear: 0.32 }); ex(5, -2.35, -0.4, { ear: 0.32 }); break;
    case 'market2': A.push(['seller', 0.25, 0, { expr: 'shock', ear: 0.32, earFlap: 0, L: 'up', R: 'up', blink: 0 }]);
      milo(-1.35, 0.35, { expr: 'laugh', R: 'point', look: 0.6 }); ex(2, 1.85, -0.6, { expr: 'laugh', ear: 0.32, R: 'wave' }); break;
    case 'rally': A.push(['poli', -0.4, -0.85, { expr: 'grin', ear: 0.32, ground: 0.72, R: 'up', L: 'point', s: 1.05 }]);
      milo(1.25, 0.55, { expr: 'shock', L: 'mouth', look: -0.5 }); crowd(5, 1.15, 6.8, 0.32); break;
    case 'rally2': A.push(['poli', -0.4, -0.85, { expr: 'shock', ear: 0.32, earFlap: 0, ground: 0.72, L: 'up', R: 'up', blink: 0, s: 1.05 }]);
      milo(1.45, 0.6, { expr: 'laugh', R: 'point', look: -0.6 }); crowd(6, 1.2, 7.6, 0.32); break;
    case 'hats': milo(-0.4, 0.7, { expr: 'smirk', R: gest(f, 'wave', 'point', 0.15), L: 'hip' }); crowd(7, -0.7, 8.6, 0.32); break;
    case 'hats2': neigh(0.5, 0.4, { expr: 'nervous', ear: 0.32, L: 'mouth', R: 'hip', tilt: -5 });
      milo(-0.95, 0.55, { expr: 'smirk', R: 'point', L: 'hip', look: 0.6 }); break;
    case 'milo': milo(-0.35, 0.55, { expr: 'smirk', s: 1.06, R: 'thumb', L: 'hip', look: 0.15 });
      neigh(1.15, -0.1, { expr: 'shock', ear: 0.32, L: 'mouth', s: 0.94 }); ex(3, -2.2, -0.7, { ear: 0.32 }); break;
    case 'tiny': milo(-0.3, 0.55, { expr: 'nervous', ear: 0.32, L: 'mouth', R: 'hang', tilt: 5, s: 1.08 });
      neigh(1.0, 0, { expr: 'laugh', ear: 0.32, R: 'point', look: -0.6, s: 0.95 }); break;
    case 'soup': neigh(0.95, -0.2, { expr: 'smirk', ear: 0.32, R: gest(f, 'point', 'hold', 0.18), look: -0.5 });
      milo(-0.75, 0.35, { expr: 'nervous', L: 'hold', R: 'hold', look: 0.4 }); ex(0, -2.15, -0.7, { expr: 'smile', ear: 0.32, R: 'wave' }); break;
    case 'soup2': milo(-0.45, 0.4, { expr: 'nervous', R: 'holdUp', L: 'hang', look: -0.5 });
      ex(0, -1.95, -0.55, { expr: 'shock', ear: 0.32, L: 'mouth', R: 'mouth', blink: 0 });
      neigh(1.15, -0.15, { expr: 'shock', ear: 0.32, L: 'mouth' }); break;
    case 'library': neigh(0.65, 0.25, { expr: 'nervous', ear: 0.32, R: 'point', L: 'mouth', look: -0.5 });
      milo(-0.95, 0.45, { expr: 'think', L: 'chin', R: 'cross', look: 0.5 }); ex(4, 2.3, -0.8, { ear: 0.32 }); break;
    case 'library2': milo(-0.55, 0.55, { expr: 'smirk', R: 'point', L: 'hip', look: 0.6 });
      neigh(0.95, 0.15, { expr: 'shock', ear: 0.32, L: 'mouth', R: 'holdUp', blink: 0 }); break;
    case 'office': boss(0.75, -0.55, { expr: 'stern', ear: 0.32, R: 'point', L: 'hip', look: -0.5 });
      milo(-0.95, 0.3, { expr: 'nervous', L: 'hold', R: 'hold', look: 0.5 }); ex(7, 2.4, -1.0, { ear: 0.32 }); break;
    case 'office2': milo(-0.5, 0.4, { expr: 'nervous', R: 'holdUp', L: 'hang', look: 0.5 });
      boss(1.05, -0.35, { expr: 'shock', ear: 0.32, L: 'mouth', R: 'mouth', blink: 0 }); break;
    case 'fired': boss(0.55, -0.2, { expr: 'angry', ear: 0.32, earFlap: 0, R: 'point', L: 'hip', look: -0.6, s: 1.06 });
      milo(-1.05, 0.45, { expr: 'shock', L: 'mouth', R: 'hang', blink: 0, yOff: -smooth(clamp((lt - 0.9) / 0.7)) * 0.12 }); break;
    case 'broke': milo(-0.3, 0.65, { expr: 'bored', ear: 0.32, L: 'hang', R: 'hang', tilt: 6, walk: (f % 60) / 60, bob: 0.01 });
      neigh(1.7, -0.4, { expr: 'smile', ear: 0.32, R: 'wave', s: 0.94 }); crowd(3, -1.7, 7.5, 0.32); break;
    case 'idea': milo(-0.4, 0.75, { expr: 'think', L: 'chin', R: 'point', look: 0.3 }); crowd(7, -0.8, 9.2, 0.32); break;
    case 'idea2': milo(-0.35, 0.55, { expr: 'smirk', ear: 0.32, R: 'up', L: 'point', bob: Math.abs(Math.sin(f * 0.26)) * 0.07, blink: 0 });
      neigh(1.15, 0, { expr: 'shock', ear: 0.32, L: 'mouth', R: 'mouth' }); break;
    case 'clinic': doc(-0.85, 0.35, { expr: 'smirk', R: gest(f, 'wave', 'point', 0.16), L: 'hip' });
      neigh(0.95, -0.15, { expr: 'nervous', ear: 0.32, L: 'mouth' }); ex(2, 2.35, -0.8, { ear: 0.32 }); ex(6, -2.5, -0.8, { ear: 0.32 }); break;
    case 'machine': doc(-1.15, 0.3, { expr: 'smirk', R: 'point', L: 'holdUp', look: 0.5 });
      neigh(0.85, -0.1, { expr: 'nervous', ear: 0.32, pose: 'sit', ground: 0.78, L: 'hang', R: 'hang', bob: 0 }); break;
    case 'patient': boss(0.55, 0.3, { expr: 'nervous', ear: 0.32, L: 'mouth', R: 'point', look: -0.5 });
      doc(-1.0, 0.45, { expr: 'smile', R: 'thumb', L: 'hip', look: 0.5 }); break;
    case 'result': A.push(['student', 0.45, 0.35, { expr: 'shock', ear: 0.32, L: 'mouth', R: 'mouth', blink: 0,
        bob: Math.abs(Math.sin(f * 0.28)) * 0.06 }]);
      doc(-1.1, 0.4, { expr: 'smirk', R: 'thumb', L: 'hip', look: 0.5 }); break;
    case 'queue': doc(-0.5, 0.9, { expr: 'smirk', R: 'wave', L: 'hip' }); crowd(8, -0.5, 10.5, 0.32); break;
    case 'queue2': doc(0, 1.0, { expr: 'laugh', R: 'up', L: 'up', bob: Math.abs(Math.sin(f * 0.24)) * 0.06 }); crowd(9, -0.7, 12.5, 0.32); break;
    case 'rich': milo(-0.6, 0.75, { expr: 'smirk', R: 'up', L: 'point', bob: Math.abs(Math.sin(f * 0.22)) * 0.05 });
      neigh(1.35, 0.1, { expr: 'shock', ear: 0.32, L: 'mouth', R: 'wave' }); ex(2, -2.7, -0.6, { ear: 0.32 }); ex(5, 3.1, -0.7, { ear: 0.32 }); break;
    case 'rich2': neigh(0.6, 0.25, { expr: 'grin', L: 'up', R: 'wave', look: -0.5, bob: Math.abs(Math.sin(f * 0.26)) * 0.06 });
      doc(-1.05, 0.45, { expr: 'smirk', L: 'cross', R: 'cross', look: 0.5 }); break;
    case 'rich3': doc(-0.7, 0.4, { expr: 'smirk', R: 'holdUp', L: 'hip', look: 0.4 });
      boss(0.95, -0.1, { expr: 'shock', ear: 0.32, L: 'mouth', R: 'mouth', blink: 0 }); break;
    case 'lonely': milo(-0.25, 0.7, { expr: 'bored', ear: 0.32, L: 'hang', R: 'hang', tilt: 7, s: 1.02 }); break;
    case 'lonely2': neigh(0.85, 0.1, { expr: 'smile', ear: 0.32, R: 'point', L: 'hip', look: -0.5 });
      doc(-0.85, 0.45, { expr: 'think', L: 'chin', R: 'cross', look: 0.4 }); break;
    case 'fine': doc(-0.4, 0.5, { expr: 'nervous', ear: 0.32, L: 'mouth', R: 'hang', s: 1.07, blink: 0 });
      neigh(1.0, -0.05, { expr: 'smile', ear: 0.32, look: -0.5, s: 0.95 }); break;
    case 'wings': milo(-0.5, 0.6, { expr: 'grin', L: 'up', R: 'up', look: 0.6, blink: 0, s: 1.12, bob: 0 });
      neigh(1.35, 0.2, { expr: 'shock', L: 'mouth', R: 'mouth', blink: 0 }); crowd(4, -1.2, 6.4, 0.32); break;
    case 'fly': milo(-0.6, 0.7, { expr: 'grin', R: 'point', L: 'hip', look: 0.6, s: 1.1 }); crowd(6, -0.6, 8.6, 0.32); break;
    case 'laugh': milo(-0.5, 0.75, { expr: 'grin', R: 'holdUp', L: 'hip', s: 1.14 }); neigh(0.9, 0.3, { expr: 'laugh', L: 'up', R: 'wave', bob: Math.abs(Math.sin(f * 0.26)) * 0.06 }); break;
    case 'callback': milo(-0.55, 0.85, { expr: 'grin', R: 'up', L: 'up', look: 0.55, s: 1.14, bob: 0 });
      neigh(0.85, 0.4, { expr: 'shock', L: 'mouth', R: 'point', blink: 0 }); break;
    case 'cta': milo(-0.55, 0.8, { expr: 'wink', R: 'wave', L: 'thumb', s: 1.12 });
      neigh(0.78, 0.35, { expr: 'laugh', L: 'up', R: 'up', bob: Math.abs(Math.sin(f * 0.26)) * 0.06 }); break;
    case 'school3': A.push(['student', -0.35, 0.35, { expr: 'shock', s: 1.2, R: 'point', L: 'mouth', look: 0.5, blink: 0 }]);
      milo(0.95, 0.1, { expr: 'nervous', L: 'cross', R: 'cross', look: -0.5, bob: 0 }); break;
    case 'callback2': milo(-0.55, 0.8, { expr: 'smirk', R: 'holdUp', L: 'hip', look: 0.3, s: 1.1 });
      neigh(0.85, 0.3, { expr: 'laugh', L: 'up', R: 'up', bob: Math.abs(Math.sin(f * 0.26)) * 0.06 }); break;
    default: milo(0, 0, { expr: 'smirk', R: 'up' });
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
const HELD = { patient: ['homework', 'boss', 'R', 'holdUp'],
  machine: ['icepack', 'doc', 'L', 'holdUp'], laugh: ['homework', 'milo', 'R', 'holdUp'],
  callback2: ['homework', 'milo', 'R', 'holdUp'], soup2: ['soup', 'milo', 'R', 'holdUp'],
  school: ['homework', 'student', 'R', 'holdUp'], market: ['apple', 'seller', 'R', 'holdUp'] };
const HAND = { holdUp: [0.30, 1.28], hold: [0.11, 1.08], point: [0.55, 1.32], up: [0.30, 1.78], hang: [0.34, 0.92] };
export const heldAt = (f) => { const S = shotAt(f), h = HELD[S.id]; if (!h) return null;
  const cast = castAt(S, f).find(([kind]) => kind === h[1]); if (!cast) return null;
  const [, dx, dz, o] = cast, [hx, hy] = HAND[h[3]] || HAND.holdUp;
  return { prop: h[0], x: SETPOS[S.set][0] + dx, z: SETPOS[S.set][1] + dz, ground: o.ground ?? 0, s: o.s || 1,
    side: h[2] === 'R' ? 1 : -1, hx, hy }; };
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
export const fxAt = (f, T) => {
  const S = shotAt(f), X = SETPOS[S.set][0], Z0 = SETPOS[S.set][1], out = [], lt = (f - S.a) / FPS;
  const sparkle = (n, cx, cy, cz, spread = 1.6) => { for (let i = 0; i < n; i++) {
    const t = ((f * 0.02 + i / n) % 1), a = i * 2.4 + f * 0.01;
    out.push(FX('star' + q(t, 1), (p) => T.fxStars(p, t), [X + cx + Math.cos(a) * spread, cy + Math.sin(t * 6.28) * 0.5, Z0 + cz + Math.sin(a) * 0.7], 0.34)); } };
  if (['idea2', 'result', 'rich', 'wings', 'laugh', 'cta'].includes(S.id)) sparkle(6, 0, S.id === 'laugh' ? 6.4 : 2.3, 0);
  if (['queue', 'queue2', 'rich', 'cta'].includes(S.id)) {
    for (let i = 0; i < 14; i++) { const t = ((f * 0.008 + i / 14) % 1), cols = ['#e2453c', '#f2c14e', '#3fa8d8', '#4f9a5c'];
      out.push(FX('conf' + (i % 4), (p) => { p.poly([[260, 420], [340, 420], [340, 470], [260, 470]], cols[i % 4], 8); },
        [X - 3.2 + (i % 7) * 1.05, 4.0 - t * 3.7, Z0 - 0.4 + (i % 3) * 0.8], 0.16, { roll: q(t * 9 + i, 1) })); } }
  if (S.id === 'school2' && lt > 0.4 && lt < 1.6) { const t = q((lt - 0.4) / 1.2, 2);
    out.push(FX('puff' + t, (p) => T.fxPuff(p, t), [X - 1.4, 0.35, Z0 + 0.7], 0.7));
    out.push(FX('puff2' + t, (p) => T.fxPuff(p, t), [X + 1.5, 0.35, Z0 + 0.6], 0.65)); }
  if (S.id === 'rally2' && lt > 0.5 && lt < 1.7) { const t = q((lt - 0.5) / 1.2, 2);
    out.push(FX('burst' + t, (p) => T.fxBurst(p, t), [X - 0.4, 3.3, Z0 - 0.6], 0.8)); }
  if (S.id === 'patient') sparkle(4, 0.55, 2.15, 0.3, 0.9);
  return out;
};
