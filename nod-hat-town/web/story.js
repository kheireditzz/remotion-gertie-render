// Video 332 nod-hat-town — ORISINAL. Bean-head kartu, tiap mengangguk topi semua ikut mengangguk, Otto kaku buka Nod Service.
// 36 komposisi, 10 sub-lokasi, camera flight kontinu, TANPA MUSIK, caption Anton 0,00dtk.
export const FPS = 30, TOTAL = 2925;
export const SETPOS = { street: [0, 0], school: [-30, -8], market: [-21, -23], rally: [2, -31],
  home: [24, -22], office: [31, -6], clinic: [29, 13], clinicout: [13, 29], mansion: [-9, 31], sky: [-27, 15] };
export const SETX = Object.fromEntries(Object.entries(SETPOS).map(([k, v]) => [k, v[0]]));
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const smooth = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const lerp = (a, b, t) => a + (b - a) * t, lerp3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const q = (x, n = 2) => Math.round(x * 10 ** n) / 10 ** n;
export const WORDS = [["neighbor", 0.0, 0.395], ["neighbor", 0.395, 0.791], ["neighbor", 0.791, 1.087], ["neighbor", 1.087, 1.483], ["neighbor", 1.483, 1.68], ["neighbor", 1.68, 1.977], ["neighbor", 1.977, 2.471], ["hero", 2.62, 2.791], ["hero", 2.791, 2.961], ["hero", 2.961, 3.302], ["hero", 3.302, 3.9], ["hero", 3.9, 4.326], ["hero", 4.326, 4.753], ["hero", 4.753, 5.009], ["hero", 5.009, 5.264], ["hero", 5.56, 6.333], ["hero", 6.333, 6.591], ["hero", 6.591, 6.849], ["hero", 6.849, 7.192], ["hero", 7.192, 7.622], ["hero", 7.622, 7.879], ["hero", 7.879, 8.137], ["hero", 8.137, 8.395], ["hero", 8.49, 8.937], ["hero", 8.937, 9.192], ["hero", 9.192, 9.448], ["hero", 9.448, 9.639], ["hero", 9.639, 10.086], ["hero", 10.086, 10.533], ["hero", 10.533, 10.788], ["student", 11.12, 11.617], ["student", 11.617, 11.759], ["student", 11.759, 11.972], ["student", 11.972, 12.398], ["student", 12.398, 12.894], ["student", 12.894, 13.107], ["student", 13.107, 13.391], ["hero", 13.74, 13.877], ["hero", 13.877, 14.29], ["hero", 14.29, 14.564], ["hero", 14.564, 14.839], ["hero", 14.839, 15.389], ["hero", 15.389, 15.938], ["hero", 15.938, 16.076], ["hero", 16.076, 16.625], ["seller", 16.68, 16.971], ["seller", 16.971, 17.408], ["seller", 17.408, 17.627], ["seller", 17.627, 17.991], ["seller", 17.991, 18.282], ["seller", 18.282, 18.865], ["seller", 18.865, 19.229], ["politician", 19.3, 19.437], ["politician", 19.437, 19.917], ["politician", 19.917, 20.054], ["politician", 20.054, 20.534], ["politician", 20.534, 20.876], ["politician", 20.876, 21.287], ["politician", 21.287, 21.836], ["hero", 21.92, 22.225], ["hero", 22.225, 22.454], ["hero", 22.454, 22.682], ["hero", 22.682, 23.14], ["hero", 23.14, 23.292], ["hero", 23.292, 23.521], ["hero", 23.521, 23.75], ["hero", 23.75, 24.283], ["neighbor", 24.86, 25.198], ["neighbor", 25.198, 25.367], ["neighbor", 25.367, 25.79], ["neighbor", 25.79, 25.959], ["neighbor", 25.959, 26.382], ["neighbor", 26.382, 26.72], ["neighbor", 26.72, 27.397], ["hero", 27.48, 27.771], ["hero", 27.771, 27.917], ["hero", 27.917, 28.208], ["hero", 28.208, 28.573], ["hero", 28.573, 28.937], ["hero", 28.937, 29.083], ["hero", 29.083, 29.738], ["hero", 29.738, 30.103], ["hero", 30.42, 30.693], ["hero", 30.693, 30.898], ["hero", 30.898, 31.24], ["hero", 31.24, 31.65], ["hero", 31.65, 31.855], ["hero", 31.855, 32.402], ["hero", 32.402, 32.607], ["neighbor", 33.04, 33.426], ["neighbor", 33.426, 33.619], ["neighbor", 33.619, 33.877], ["neighbor", 33.877, 34.07], ["neighbor", 34.07, 34.52], ["neighbor", 34.52, 34.713], ["neighbor", 34.713, 35.099], ["hero", 35.66, 35.799], ["hero", 35.799, 35.937], ["hero", 35.937, 36.353], ["hero", 36.353, 36.561], ["hero", 36.561, 37.046], ["hero", 37.046, 37.393], ["hero", 37.393, 37.601], ["hero", 37.601, 38.086], ["hero", 38.6, 38.823], ["hero", 38.823, 39.046], ["hero", 39.046, 39.418], ["hero", 39.418, 39.641], ["hero", 39.641, 40.161], ["hero", 40.161, 40.83], ["boss", 40.91, 41.136], ["boss", 41.136, 41.664], ["boss", 41.664, 41.966], ["boss", 41.966, 42.117], ["boss", 42.117, 42.494], ["boss", 42.494, 42.871], ["boss", 42.871, 43.474], ["hero", 43.54, 43.694], ["hero", 43.694, 44.155], ["hero", 44.155, 44.386], ["hero", 44.386, 44.847], ["hero", 44.847, 45.309], ["hero", 45.309, 45.539], ["hero", 45.539, 45.77], ["hero", 45.77, 46.308], ["hero", 46.308, 46.693], ["student", 46.78, 46.922], ["student", 46.922, 47.135], ["student", 47.135, 47.561], ["student", 47.561, 47.845], ["student", 47.845, 48.2], ["student", 48.2, 48.697], ["student", 48.697, 49.123], ["hero", 49.4, 49.538], ["hero", 49.538, 49.952], ["hero", 49.952, 50.297], ["hero", 50.297, 50.779], ["hero", 50.779, 51.124], ["hero", 51.124, 51.538], ["hero", 51.538, 51.952], ["hero", 52.03, 52.22], ["hero", 52.22, 52.537], ["hero", 52.537, 53.107], ["hero", 53.107, 53.36], ["hero", 53.36, 53.74], ["hero", 53.74, 54.247], ["hero", 54.247, 54.437], ["hero", 54.437, 54.88], ["neighbor", 54.96, 55.337], ["neighbor", 55.337, 55.62], ["neighbor", 55.62, 55.903], ["neighbor", 55.903, 56.469], ["neighbor", 56.469, 56.752], ["neighbor", 56.752, 57.129], ["neighbor", 57.129, 57.507], ["hero", 57.59, 57.761], ["hero", 57.761, 58.104], ["hero", 58.104, 58.276], ["hero", 58.276, 58.704], ["hero", 58.704, 59.304], ["hero", 59.304, 59.819], ["hero", 59.9, 60.177], ["hero", 60.177, 60.315], ["hero", 60.315, 60.591], ["hero", 60.591, 60.937], ["hero", 60.937, 61.144], ["hero", 61.144, 61.628], ["hero", 61.628, 62.112], ["hero", 62.112, 62.458], ["seller", 62.83, 63.033], ["seller", 63.033, 63.304], ["seller", 63.304, 63.846], ["seller", 63.846, 64.117], ["seller", 64.117, 64.455], ["seller", 64.455, 64.726], ["seller", 64.726, 65.403], ["hero", 65.46, 66.081], ["hero", 66.081, 66.236], ["hero", 66.236, 66.546], ["hero", 66.546, 67.012], ["hero", 67.012, 67.167], ["hero", 67.167, 67.477], ["hero", 67.477, 67.865], ["hero", 67.865, 68.331], ["neighbor", 68.39, 68.623], ["neighbor", 68.623, 69.089], ["neighbor", 69.089, 69.206], ["neighbor", 69.206, 69.556], ["neighbor", 69.556, 69.789], ["neighbor", 69.789, 70.255], ["neighbor", 70.255, 70.605], ["hero", 71.02, 71.344], ["hero", 71.344, 71.587], ["hero", 71.587, 71.992], ["hero", 71.992, 72.235], ["hero", 72.235, 72.478], ["hero", 72.478, 72.802], ["hero", 72.802, 73.126], ["student", 73.64, 73.847], ["student", 73.847, 74.123], ["student", 74.123, 74.33], ["student", 74.33, 74.675], ["student", 74.675, 74.882], ["student", 74.882, 75.02], ["student", 75.02, 75.572], ["hero", 76.26, 76.414], ["hero", 76.414, 76.953], ["hero", 76.953, 77.184], ["hero", 77.184, 77.569], ["hero", 77.569, 77.954], ["hero", 77.954, 78.108], ["hero", 78.108, 78.494], ["hero", 78.494, 79.11], ["hero", 79.2, 79.538], ["hero", 79.538, 79.707], ["hero", 79.707, 80.215], ["hero", 80.215, 80.553], ["hero", 80.553, 81.061], ["hero", 81.061, 81.23], ["hero", 81.23, 81.737], ["hero", 81.82, 82.183], ["hero", 82.183, 82.401], ["hero", 82.401, 82.765], ["hero", 82.765, 83.056], ["hero", 83.056, 83.564], ["hero", 83.564, 84.001], ["hero", 84.001, 84.364], ["hero", 84.45, 84.637], ["hero", 84.637, 84.886], ["hero", 84.886, 85.322], ["hero", 85.322, 85.509], ["hero", 85.509, 85.882], ["hero", 85.882, 86.256], ["hero", 86.256, 87.003], ["neighbor", 87.07, 87.457], ["neighbor", 87.457, 87.845], ["neighbor", 87.845, 88.135], ["neighbor", 88.135, 88.523], ["neighbor", 88.523, 88.716], ["neighbor", 88.716, 89.007], ["neighbor", 89.007, 89.491], ["hero", 89.69, 89.966], ["hero", 89.966, 90.173], ["hero", 90.173, 90.518], ["hero", 90.518, 90.864], ["hero", 90.864, 91.071], ["hero", 91.071, 91.347], ["hero", 91.347, 91.899], ["hero", 92.32, 92.844], ["hero", 92.844, 93.143], ["hero", 93.143, 93.667], ["hero", 93.667, 94.041], ["hero", 94.041, 94.415], ["hero", 94.415, 94.639], ["hero", 94.639, 94.864], ["hero", 94.94, 95.551], ["hero", 95.551, 95.823], ["hero", 95.823, 96.163], ["hero", 96.163, 96.367], ["hero", 96.367, 96.57], ["hero", 96.57, 97.182]];
const talkAt = (who, f) => { const t = f / FPS;
  for (const w of WORDS) { if (w[0] !== who) continue; if (t >= w[1] && t <= w[2]) return ((t - w[1]) * 9) % 1 < 0.55 ? 1 : 0.25; if (w[1] > t) break; }
  return 0; };
const blinkAt = (f, seed) => { const per = 41 + (seed * 17) % 29, ph = (f + seed * 13) % per; return ph < 3 ? 1 : 0; };
export const LIGHTS = {
  day:    { az: 135, el: 48, sky: '#c4d6f2', ground: '#8a8262', hemi: 0.98, sun: '#fff1dc', sunI: 2.2, fog: '#cadcf0', fogNear: 0.32, fogFar: 420, skyTop: '#3f80d4', skyHor: '#c3daf2', sat: 1.1, vig: 0.27, shadowExt: 15, rimI: 1.15, bounceI: 0.4 },
  golden: { az: 25, el: 20, sky: '#b8a8d8', ground: '#7a5c48', hemi: 0.92, sun: '#ffb46c', sunI: 2.45, fog: '#f0c49c', fogNear: 0.32, fogFar: 400, skyTop: '#6f7fc0', skyHor: '#ffc98e', sunDisc: '#fff0c8', sunSize: 0.0035, sat: 1.12, vig: 0.3, shadowExt: 15, rimI: 1.25, bounceI: 0.45 },
  indoor: { az: 120, el: 55, sky: '#ffe6c4', ground: '#8a6a4e', hemi: 1.02, sun: '#ffe2b8', sunI: 1.95, fog: '#e8d8bc', fogNear: 0.32, fogFar: 220, skyTop: '#8a6a4e', skyHor: '#e8d0a8', sat: 1.08, vig: 0.32, shadowExt: 11, rimI: 0.95, bounceI: 0.55 },
  clinic: { az: 120, el: 55, sky: '#e8f4ff', ground: '#9ab8c8', hemi: 1.08, sun: '#ffffff', sunI: 1.9, fog: '#dceef8', fogNear: 0.32, fogFar: 220, skyTop: '#7ab8d8', skyHor: '#e8f4fa', sat: 1.08, vig: 0.26, shadowExt: 11, rimI: 1.0, bounceI: 0.5 },
  night:  { az: 200, el: 38, sky: '#7a8ac8', ground: '#4c4460', hemi: 1.38, sun: '#c8d8ff', sunI: 2.25, fog: '#3a4470', fogNear: 0.32, fogFar: 300, skyTop: '#1c2450', skyHor: '#5a5a94', sat: 1.14, vig: 0.3, shadowExt: 14, rimI: 1.3, rim: '#ff9ad5', bounceI: 0.35, bounce: '#ff8a5c' },
};
export const lightFor = (S) => ({ ...LIGHTS[S.light] });
const SH = (id, a, b, set, light, focus, cam, extra = {}) => ({ id, a: Math.round(a * FPS), b: Math.round(b * FPS) - 1, set, light, focus, cam, ...extra });
export const SHOTS = [
  SH('hook',0.00,2.62,'street','day',[0, 1.3, 0.8],{r:[4.2, 3.8],ang:[15, -7],h:[1.7, 1.55],fov:[42, 41]},{dof:8}),
  SH('hook2',2.62,5.56,'street','day',[0, 1.35, 0.7],{r:[5.0, 4.3],ang:[-16, 8],h:[2.0, 1.65],fov:[44, 42]},{dof:6}),
  SH('twist',5.56,8.49,'street','day',[0.35, 1.45, 0.5],{r:[4.3, 3.3],ang:[20, -10],h:[1.55, 1.8],fov:[45, 38]},{dof:9}),
  SH('because',8.49,11.12,'street','golden',[0, 1.4, 0.4],{r:[7.2, 6.2],ang:[-22, 12],h:[2.6, 1.95],fov:[46, 44]},{dof:4}),
  SH('school',11.12,13.74,'school','indoor',[0, 1.3, 0],{r:[5.4, 4.5],ang:[18, -8],h:[2.0, 1.7],fov:[44, 42]},{dof:6}),
  SH('school2',13.74,16.68,'school','indoor',[0.2, 1.25, 0],{r:[8.0, 6.8],ang:[-24, 14],h:[2.7, 2.05],fov:[47, 45]},{dof:4}),
  SH('market',16.68,19.30,'market','day',[0, 1.35, -0.3],{r:[6.0, 5.0],ang:[22, -10],h:[2.1, 1.75],fov:[45, 43]},{dof:5}),
  SH('rally',19.30,21.92,'rally','day',[0, 1.55, -0.6],{r:[7.6, 6.4],ang:[16, -12],h:[2.5, 2.0],fov:[46, 44]},{dof:4}),
  SH('rally2',21.92,24.86,'rally','day',[0, 1.7, -0.5],{r:[9.0, 7.6],ang:[-20, 10],h:[3.3, 2.55],fov:[47, 45]},{dof:3}),
  SH('hats2',24.86,27.48,'street','day',[0.45, 1.45, 0.4],{r:[4.1, 3.4],ang:[-14, 8],h:[1.8, 1.65],fov:[42, 39]},{dof:9}),
  SH('milo',27.48,30.42,'street','golden',[-0.2, 1.35, 0.5],{r:[4.7, 3.9],ang:[14, -9],h:[1.65, 1.85],fov:[43, 41]},{dof:7}),
  SH('soup',30.42,33.04,'home','indoor',[0, 1.3, 0],{r:[5.6, 4.7],ang:[18, -8],h:[2.0, 1.75],fov:[44, 42]},{dof:6}),
  SH('soup2',33.04,35.66,'home','indoor',[-0.3, 1.35, 0.2],{r:[4.3, 3.6],ang:[-16, 7],h:[1.75, 1.65],fov:[43, 40]},{dof:8}),
  SH('idea',35.66,38.60,'clinicout','day',[0, 1.45, 0.3],{r:[8.8, 7.4],ang:[24, -12],h:[3.5, 2.45],fov:[47, 45]},{dof:3}),
  SH('clinic',38.60,40.91,'clinic','clinic',[0, 1.45, -0.5],{r:[7.6, 6.4],ang:[20, -10],h:[2.6, 2.0],fov:[46, 44]},{dof:4}),
  SH('patient',40.91,43.54,'clinic','clinic',[0.5, 1.4, 0],{r:[4.6, 3.9],ang:[15, -8],h:[1.8, 1.65],fov:[43, 41]},{dof:7}),
  SH('machine',43.54,46.78,'clinic','clinic',[0.15, 1.35, -0.4],{r:[5.9, 4.9],ang:[-20, 10],h:[2.15, 1.8],fov:[45, 43]},{dof:6}),
  SH('result',46.78,49.40,'clinic','clinic',[0.4, 1.45, 0],{r:[4.2, 3.5],ang:[-14, 7],h:[1.75, 1.9],fov:[43, 39]},{dof:9}),
  SH('queue',49.40,52.03,'clinicout','day',[0, 1.4, 0.2],{r:[9.6, 8.4],ang:[26, -12],h:[3.7, 2.65],fov:[47, 45]},{dof:3}),
  SH('queue2',52.03,54.96,'clinicout','golden',[0, 1.5, 0],{r:[11.3, 9.8],ang:[-22, 14],h:[4.9, 3.45],fov:[48, 46]},{dof:2}),
  SH('rich',54.96,57.59,'mansion','golden',[0, 1.6, -0.6],{r:[10.3, 8.8],ang:[22, -10],h:[3.5, 2.55],fov:[47, 45]},{dof:3}),
  SH('rich2',57.59,59.90,'clinic','clinic',[0.5, 1.4, 0],{r:[4.7, 4.0],ang:[-15, 7],h:[1.8, 1.65],fov:[43, 41]},{dof:7}),
  SH('lonely',59.90,62.83,'mansion','night',[0, 1.35, 0.4],{r:[8.4, 7.2],ang:[-20, 12],h:[2.9, 2.15],fov:[46, 44]},{dof:4}),
  SH('market2',62.83,65.46,'market','night',[0.3, 1.4, 0],{r:[4.5, 3.7],ang:[-18, 6],h:[1.75, 1.9],fov:[43, 40]},{dof:8}),
  SH('hats',65.46,68.39,'sky','night',[0, 1.4, 0.3],{r:[9.4, 8.2],ang:[26, -14],h:[3.1, 2.35],fov:[47, 45]},{dof:3}),
  SH('broke',68.39,71.02,'street','night',[0, 1.25, 0.6],{r:[7.4, 6.3],ang:[-24, 12],h:[2.8, 2.05],fov:[46, 44]},{dof:4}),
  SH('library',71.02,73.64,'office','indoor',[0, 1.4, 0.2],{r:[6.4, 5.4],ang:[20, -10],h:[2.3, 1.85],fov:[45, 43]},{dof:5}),
  SH('school3',73.64,76.26,'school','indoor',[0.1, 1.4, 0.5],{r:[4.9, 4.1],ang:[-18, 9],h:[1.85, 1.7],fov:[43, 41]},{dof:7}),
  SH('tiny',76.26,79.20,'street','golden',[-0.2, 1.5, 0.5],{r:[3.4, 2.85],ang:[-12, 5],h:[1.75, 1.67],fov:[44, 37]},{dof:10}),
  SH('idea2',79.20,81.82,'street','golden',[-0.2, 1.45, 0.5],{r:[4.5, 3.8],ang:[16, -8],h:[1.8, 2.0],fov:[43, 40]},{dof:8}),
  SH('wings',81.82,84.45,'clinic','night',[0, 2.0, 0],{r:[6.6, 8.4],ang:[18, -10],h:[2.3, 4.05],fov:[44, 47]},{dof:5}),
  SH('fly',84.45,87.07,'street','golden',[0, 1.4, 0.5],{r:[7.0, 5.6],ang:[24, -16],h:[3.1, 2.25],fov:[46, 48]},{dof:3}),
  SH('callback',87.07,89.69,'street','golden',[0, 1.8, 0.6],{r:[6.0, 4.5],ang:[14, -8],h:[3.5, 2.25],fov:[45, 42]},{dof:6}),
  SH('laugh',89.69,92.32,'street','golden',[0, 1.45, 0.6],{r:[5.5, 4.5],ang:[-18, 10],h:[2.3, 1.85],fov:[45, 42]},{dof:5}),
  SH('callback2',92.32,94.94,'street','day',[0, 1.4, 0.6],{r:[5.1, 4.3],ang:[16, -9],h:[2.05, 1.75],fov:[44, 42]},{dof:6}),
  SH('cta',94.94,97.51,'street','day',[0, 1.45, 0.7],{r:[4.3, 3.6],ang:[-12, 9],h:[1.95, 1.7],fov:[43, 41]},{dof:8}),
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
    const ctrl = [(p.pos[0] + c.pos[0]) / 2, Math.max(p.pos[1], c.pos[1]) + 4.6 + dist * 0.48,
                  Math.max(p.pos[2], c.pos[2]) + 7.5];
    const pos = [0, 1, 2].map((j) => u * u * p.pos[j] + 2 * u * t * ctrl[j] + t * t * c.pos[j]);
    const midLook = [(p.look[0] + c.look[0]) / 2, 2.6, (p.look[2] + c.look[2]) / 2];
    const look = [0, 1, 2].map((j) => u * u * p.look[j] + 2 * u * t * midLook[j] + t * t * c.look[j]);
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
const MILO = { hat: 'beanie', hatCol: '#2456c8', outfit: 'hoodie', top: '#e2453c', pants: '#24222a', glasses: 'round', shoes: '#f2b733' };
const MILO_DOC = { hat: 'beanie', hatCol: '#2456c8', outfit: 'suit', top: '#8c1f28', shirt: '#fdf6ec', tie: '#2456c8', glasses: 'round', shoes: '#24222a' };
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
        R: i % 2 ? 'wave' : 'hang', L: i % 3 ? 'hang' : 'mouth', bob: Math.abs(Math.sin(f * 0.22)) * 0.075 });
  };
  switch (S.id) {
    case 'hook': milo(-0.38, 1.05, { expr: 'shock', s: 1.18, R: 'mouth', L: 'point', look: 0.55, blink: 0, bob: 0 });
      neigh(0.78, 0.45, { expr: 'shock', L: 'mouth', R: 'point', look: -0.4, blink: 0 }); break;
    case 'hook2': milo(-0.75, 0.7, { expr: 'grin', R: gest(f, 'point', 'up', 0.14), L: 'hip', look: 0.4 });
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
    case 'hats': milo(-0.4, 0.7, { expr: 'grin', R: gest(f, 'wave', 'point', 0.15), L: 'hip' }); crowd(7, -0.7, 8.6, 0.32); break;
    case 'hats2': neigh(0.5, 0.4, { expr: 'nervous', ear: 0.32, L: 'mouth', R: 'hip', tilt: -5 });
      milo(-0.95, 0.55, { expr: 'smirk', R: 'point', L: 'hip', look: 0.6 }); break;
    case 'milo': milo(-0.35, 0.55, { expr: 'grin', s: 1.06, R: 'thumb', L: 'hip', look: 0.15 });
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
    case 'idea2': milo(-0.35, 0.55, { expr: 'grin', ear: 0.32, R: 'up', L: 'point', bob: Math.abs(Math.sin(f * 0.26)) * 0.07, blink: 0 });
      neigh(1.15, 0, { expr: 'shock', ear: 0.32, L: 'mouth', R: 'mouth' }); break;
    case 'clinic': doc(-0.85, 0.35, { expr: 'grin', R: gest(f, 'wave', 'point', 0.16), L: 'hip' });
      neigh(0.95, -0.15, { expr: 'nervous', ear: 0.32, L: 'mouth' }); ex(2, 2.35, -0.8, { ear: 0.32 }); ex(6, -2.5, -0.8, { ear: 0.32 }); break;
    case 'machine': doc(-1.15, 0.3, { expr: 'grin', R: 'point', L: 'holdUp', look: 0.5 });
      neigh(0.85, -0.1, { expr: 'nervous', ear: 0.32, pose: 'sit', ground: 0.78, L: 'hang', R: 'hang', bob: 0 }); break;
    case 'patient': boss(0.55, 0.3, { expr: 'nervous', ear: 0.32, L: 'mouth', R: 'point', look: -0.5 });
      doc(-1.0, 0.45, { expr: 'smile', R: 'thumb', L: 'hip', look: 0.5 }); break;
    case 'result': A.push(['student', 0.45, 0.35, { expr: 'shock', ear: 0.32, L: 'mouth', R: 'mouth', blink: 0,
        bob: Math.abs(Math.sin(f * 0.28)) * 0.06 }]);
      doc(-1.1, 0.4, { expr: 'grin', R: 'thumb', L: 'hip', look: 0.5 }); break;
    case 'queue': doc(-0.5, 0.9, { expr: 'grin', R: 'wave', L: 'hip' }); crowd(8, -0.5, 10.5, 0.32); break;
    case 'queue2': doc(0, 1.0, { expr: 'laugh', R: 'up', L: 'up', bob: Math.abs(Math.sin(f * 0.24)) * 0.06 }); crowd(9, -0.7, 12.5, 0.32); break;
    case 'rich': milo(-0.6, 0.75, { expr: 'grin', R: 'up', L: 'point', bob: Math.abs(Math.sin(f * 0.22)) * 0.05 });
      neigh(1.35, 0.1, { expr: 'shock', ear: 0.32, L: 'mouth', R: 'wave' }); ex(2, -2.7, -0.6, { ear: 0.32 }); ex(5, 3.1, -0.7, { ear: 0.32 }); break;
    case 'rich2': neigh(0.6, 0.25, { expr: 'grin', L: 'up', R: 'wave', look: -0.5, bob: Math.abs(Math.sin(f * 0.26)) * 0.06 });
      doc(-1.05, 0.45, { expr: 'smirk', L: 'cross', R: 'cross', look: 0.5 }); break;
    case 'rich3': doc(-0.7, 0.4, { expr: 'grin', R: 'holdUp', L: 'hip', look: 0.4 });
      boss(0.95, -0.1, { expr: 'shock', ear: 0.32, L: 'mouth', R: 'mouth', blink: 0 }); break;
    case 'lonely': milo(-0.25, 0.7, { expr: 'bored', ear: 0.32, L: 'hang', R: 'hang', tilt: 7, s: 1.02 }); break;
    case 'lonely2': neigh(0.85, 0.1, { expr: 'smile', ear: 0.32, R: 'point', L: 'hip', look: -0.5 });
      doc(-0.85, 0.45, { expr: 'think', L: 'chin', R: 'cross', look: 0.4 }); break;
    case 'fine': doc(-0.4, 0.5, { expr: 'nervous', ear: 0.32, L: 'mouth', R: 'hang', s: 1.07, blink: 0 });
      neigh(1.0, -0.05, { expr: 'smile', ear: 0.32, look: -0.5, s: 0.95 }); break;
    case 'wings': milo(-0.5, 0.6, { expr: 'shock', L: 'mouth', R: 'point', look: 0.6, blink: 0, s: 1.12, bob: 0 });
      neigh(1.35, 0.2, { expr: 'shock', L: 'mouth', R: 'mouth', blink: 0 }); crowd(4, -1.2, 6.4, 0.32); break;
    case 'fly': milo(-0.6, 0.7, { expr: 'grin', R: 'point', L: 'hip', look: 0.6, s: 1.1 }); crowd(6, -0.6, 8.6, 0.32); break;
    case 'laugh': milo(-0.5, 0.75, { expr: 'grin', R: 'holdUp', L: 'hip', s: 1.14 }); neigh(0.9, 0.3, { expr: 'laugh', L: 'up', R: 'wave', bob: Math.abs(Math.sin(f * 0.26)) * 0.06 }); break;
    case 'callback': milo(-0.55, 0.85, { expr: 'bored', R: 'cross', L: 'cross', look: 0.55, s: 1.14, bob: 0 });
      neigh(0.85, 0.4, { expr: 'shock', L: 'mouth', R: 'point', blink: 0 }); break;
    case 'cta': milo(-0.55, 0.8, { expr: 'wink', R: 'wave', L: 'thumb', s: 1.12 });
      neigh(0.78, 0.35, { expr: 'laugh', L: 'up', R: 'up', bob: Math.abs(Math.sin(f * 0.26)) * 0.06 }); break;
    case 'school3': A.push(['student', -0.35, 0.35, { expr: 'shock', s: 1.2, R: 'point', L: 'mouth', look: 0.5, blink: 0 }]);
      milo(0.95, 0.1, { expr: 'nervous', L: 'cross', R: 'cross', look: -0.5, bob: 0 }); break;
    case 'callback2': milo(-0.55, 0.8, { expr: 'smirk', R: 'holdUp', L: 'hip', look: 0.3, s: 1.1 });
      neigh(0.85, 0.3, { expr: 'laugh', L: 'up', R: 'up', bob: Math.abs(Math.sin(f * 0.26)) * 0.06 }); break;
    case 'school3': A.push(['student', -0.35, 0.35, { expr: 'shock', s: 1.2, R: 'point', L: 'mouth', look: 0.5, blink: 0 }]);
      milo(0.95, 0.1, { expr: 'nervous', L: 'cross', R: 'cross', look: -0.5, bob: 0 }); break;
    case 'callback2': milo(-0.55, 0.8, { expr: 'smirk', R: 'holdUp', L: 'hip', look: 0.3, s: 1.1 });
      neigh(0.85, 0.3, { expr: 'laugh', L: 'up', R: 'up', bob: Math.abs(Math.sin(f * 0.26)) * 0.06 }); break;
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
const HELD = { hook: ['homework', 'neigh', 'R', 'holdUp'], patient: ['homework', 'boss', 'R', 'holdUp'],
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
