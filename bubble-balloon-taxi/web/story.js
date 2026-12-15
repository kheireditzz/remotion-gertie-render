// Video 405 bubble-balloon-taxi ORISINAL. Bean-head, kota tiap gelembung sabun ditiup membesar jadi balon kaca mengantar satu penumpang melintasi kota lalu pecah lembut di tujuan; Theo pembuat sabun pemalu takut ketinggian buka Bubble Balloon Taxi, walikota tiup gelembung raksasa lalu lintas gelembung bertingkat kacau, gelembung pertama kembali menjemput Theo pulang.
// 36 shot, camera flight kontinu koridor blend, TANPA MUSIK, caption Anton 0,00dtk.
export const FPS = 30, TOTAL = 3050;
export const SETX = { street: 0, school: 60, market: 120, rally: 180, home: 240, office: 300,
  clinic: 360, clinicout: 420, mansion: 480, sky: 540 };
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const smooth = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const lerp = (a, b, t) => a + (b - a) * t, lerp3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const q = (x, n = 2) => Math.round(x * 10 ** n) / 10 ** n;
export const WORDS = [["neighbor", 0.0, 0.328], ["neighbor", 0.328, 0.657], ["neighbor", 0.657, 0.985], ["neighbor", 0.985, 1.477], ["neighbor", 1.477, 2.052], ["neighbor", 2.052, 2.216], ["neighbor", 2.216, 2.544], ["hero", 2.71, 3.078], ["hero", 3.078, 3.372], ["hero", 3.372, 3.886], ["hero", 3.886, 4.18], ["hero", 4.18, 4.474], ["hero", 4.474, 4.842], ["hero", 4.842, 5.43], ["hero", 5.43, 5.724], ["neighbor", 5.8, 6.091], ["neighbor", 6.091, 6.31], ["neighbor", 6.31, 6.747], ["neighbor", 6.747, 7.257], ["neighbor", 7.257, 7.476], ["neighbor", 7.476, 7.84], ["neighbor", 7.84, 8.423], ["hero", 8.51, 8.978], ["hero", 8.978, 9.313], ["hero", 9.313, 9.714], ["hero", 9.714, 10.048], ["hero", 10.048, 10.45], ["hero", 10.45, 10.65], ["hero", 10.65, 11.252], ["hero", 11.252, 11.52], ["student", 11.6, 11.745], ["student", 11.745, 12.181], ["student", 12.181, 12.689], ["student", 12.689, 13.197], ["student", 13.197, 13.342], ["student", 13.342, 13.633], ["student", 13.633, 14.068], ["seller", 14.31, 14.573], ["seller", 14.573, 15.164], ["seller", 15.164, 15.623], ["seller", 15.623, 16.017], ["seller", 16.017, 16.214], ["seller", 16.214, 16.542], ["seller", 16.542, 16.936], ["boss", 17.02, 17.515], ["boss", 17.515, 17.886], ["boss", 17.886, 18.134], ["boss", 18.134, 18.567], ["boss", 18.567, 18.814], ["boss", 18.814, 19.371], ["boss", 19.371, 19.681], ["hero", 19.74, 20.118], ["hero", 20.118, 20.621], ["hero", 20.621, 21.125], ["hero", 21.125, 21.566], ["hero", 21.566, 21.692], ["hero", 21.692, 21.944], ["hero", 21.944, 22.321], ["hero", 22.321, 22.762], ["seller", 22.82, 23.096], ["seller", 23.096, 23.509], ["seller", 23.509, 24.06], ["seller", 24.06, 24.543], ["seller", 24.543, 24.887], ["seller", 24.887, 25.163], ["seller", 25.163, 25.576], ["seller", 25.576, 25.852], ["hero", 25.91, 26.098], ["hero", 26.098, 26.285], ["hero", 26.285, 26.66], ["hero", 26.66, 26.848], ["hero", 26.848, 27.129], ["hero", 27.129, 27.504], ["hero", 27.504, 27.973], ["neighbor", 28.62, 28.962], ["neighbor", 28.962, 29.219], ["neighbor", 29.219, 29.561], ["neighbor", 29.561, 30.161], ["neighbor", 30.161, 30.417], ["neighbor", 30.417, 31.102], ["neighbor", 31.24, 31.435], ["neighbor", 31.435, 31.695], ["neighbor", 31.695, 31.954], ["neighbor", 31.954, 32.279], ["neighbor", 32.279, 32.734], ["neighbor", 32.734, 32.929], ["neighbor", 32.929, 33.254], ["neighbor", 33.254, 33.708], ["neighbor", 34.33, 34.647], ["neighbor", 34.647, 34.806], ["neighbor", 34.806, 35.282], ["neighbor", 35.282, 35.599], ["neighbor", 35.599, 35.917], ["neighbor", 35.917, 36.551], ["neighbor", 36.551, 36.948], ["neighbor", 36.948, 37.344], ["hero", 37.42, 37.619], ["hero", 37.619, 37.818], ["hero", 37.818, 38.215], ["hero", 38.215, 38.513], ["hero", 38.513, 38.812], ["hero", 38.812, 39.408], ["hero", 39.408, 39.805], ["boss", 40.13, 40.411], ["boss", 40.411, 40.621], ["boss", 40.621, 40.972], ["boss", 40.972, 41.322], ["boss", 41.322, 41.883], ["boss", 41.883, 42.234], ["boss", 42.234, 42.795], ["hero", 42.85, 43.132], ["hero", 43.132, 43.556], ["hero", 43.556, 43.909], ["hero", 43.909, 44.12], ["hero", 44.12, 44.332], ["hero", 44.332, 44.756], ["hero", 44.756, 45.109], ["hero", 45.56, 46.082], ["hero", 46.082, 46.679], ["hero", 46.679, 46.829], ["hero", 46.829, 47.276], ["hero", 47.276, 47.799], ["hero", 47.799, 48.097], ["hero", 48.18, 48.542], ["hero", 48.542, 48.995], ["hero", 48.995, 49.266], ["hero", 49.266, 49.628], ["hero", 49.628, 49.9], ["hero", 49.9, 50.443], ["hero", 50.443, 50.805], ["hero", 50.89, 51.248], ["hero", 51.248, 51.535], ["hero", 51.535, 51.964], ["hero", 51.964, 52.394], ["hero", 52.394, 52.824], ["hero", 52.824, 53.11], ["hero", 53.11, 53.54], ["hero", 53.6, 53.789], ["hero", 53.789, 54.229], ["hero", 54.229, 54.481], ["hero", 54.481, 55.111], ["hero", 55.111, 55.425], ["hero", 55.425, 55.992], ["hero", 55.992, 56.244], ["neighbor", 56.31, 56.459], ["neighbor", 56.459, 56.908], ["neighbor", 56.908, 57.356], ["neighbor", 57.356, 57.805], ["neighbor", 57.805, 57.954], ["neighbor", 57.954, 58.103], ["neighbor", 58.103, 58.402], ["neighbor", 59.02, 59.321], ["neighbor", 59.321, 59.622], ["neighbor", 59.622, 59.923], ["neighbor", 59.923, 60.45], ["neighbor", 60.45, 60.827], ["neighbor", 60.827, 61.128], ["neighbor", 61.128, 61.655], ["hero", 61.73, 62.0], ["hero", 62.0, 62.202], ["hero", 62.202, 62.54], ["hero", 62.54, 62.81], ["hero", 62.81, 63.215], ["hero", 63.215, 63.417], ["hero", 63.417, 63.822], ["hero", 63.822, 64.16], ["hero", 64.82, 65.233], ["hero", 65.233, 65.646], ["hero", 65.646, 66.236], ["hero", 66.236, 66.531], ["hero", 66.531, 66.944], ["hero", 66.944, 67.121], ["hero", 67.121, 67.416], ["hero", 67.416, 67.829], ["student", 67.91, 68.122], ["student", 68.122, 68.476], ["student", 68.476, 68.83], ["student", 68.83, 69.325], ["student", 69.325, 69.82], ["student", 69.82, 70.103], ["student", 70.103, 70.528], ["hero", 70.62, 70.771], ["hero", 70.771, 70.997], ["hero", 70.997, 71.449], ["hero", 71.449, 71.826], ["hero", 71.826, 72.278], ["hero", 72.278, 72.429], ["hero", 72.429, 72.957], ["boss", 73.34, 73.702], ["boss", 73.702, 73.973], ["boss", 73.973, 74.426], ["boss", 74.426, 74.787], ["boss", 74.787, 74.968], ["boss", 74.968, 75.421], ["boss", 75.421, 75.963], ["hero", 76.05, 76.359], ["hero", 76.359, 76.746], ["hero", 76.746, 77.287], ["hero", 77.287, 77.751], ["hero", 77.751, 78.137], ["hero", 78.137, 78.369], ["hero", 78.369, 78.678], ["hero", 78.76, 78.966], ["hero", 78.966, 79.311], ["hero", 79.311, 79.655], ["hero", 79.655, 79.93], ["hero", 79.93, 80.068], ["hero", 80.068, 80.481], ["hero", 80.481, 80.825], ["neighbor", 81.47, 81.766], ["neighbor", 81.766, 82.062], ["neighbor", 82.062, 82.357], ["neighbor", 82.357, 82.727], ["neighbor", 82.727, 83.171], ["neighbor", 83.171, 83.393], ["neighbor", 83.393, 83.689], ["hero", 84.18, 84.342], ["hero", 84.342, 84.504], ["hero", 84.504, 84.99], ["hero", 84.99, 85.152], ["hero", 85.152, 85.475], ["hero", 85.475, 85.88], ["hero", 85.88, 86.366], ["hero", 86.366, 86.69], ["hero", 87.27, 87.424], ["hero", 87.424, 87.731], ["hero", 87.731, 88.192], ["hero", 88.192, 88.422], ["hero", 88.422, 88.653], ["hero", 88.653, 89.114], ["hero", 89.114, 89.651], ["hero", 89.651, 89.959], ["hero", 90.36, 90.809], ["hero", 90.809, 90.937], ["hero", 90.937, 91.258], ["hero", 91.258, 91.642], ["hero", 91.642, 92.283], ["hero", 92.283, 92.412], ["hero", 92.412, 92.989], ["neighbor", 93.07, 93.458], ["neighbor", 93.458, 93.652], ["neighbor", 93.652, 94.332], ["neighbor", 94.332, 94.623], ["neighbor", 94.623, 95.011], ["neighbor", 95.011, 95.593], ["neighbor", 95.69, 96.011], ["neighbor", 96.011, 96.332], ["neighbor", 96.332, 96.652], ["neighbor", 96.652, 97.134], ["neighbor", 97.134, 97.695], ["neighbor", 97.695, 97.856], ["neighbor", 97.856, 98.176], ["hero", 98.4, 99.08], ["hero", 99.08, 99.382], ["hero", 99.382, 99.609], ["hero", 99.609, 99.987], ["hero", 99.987, 100.289], ["hero", 100.289, 100.591], ["hero", 100.591, 101.044], ["hero", 101.044, 101.422]];
const talkAt = (who, f) => { const t = f / FPS;
  for (const w of WORDS) { if (w[0] !== who) continue; if (t >= w[1] && t <= w[2]) return ((t - w[1]) * 9) % 1 < 0.55 ? 1 : 0.25; if (w[1] > t) break; }
  return 0; };
const blinkAt = (f, seed) => { const per = 41 + (seed * 17) % 29, ph = (f + seed * 13) % per; return ph < 3 ? 1 : 0; };
export const LIGHTS = {
  day:    { az: 135, el: 48, sky: '#c4d6f2', ground: '#8a8262', hemi: 0.98, sun: '#fff1dc', sunI: 2.2, fog: '#cadcf0', fogNear: 55, fogFar: 420, skyTop: '#3f80d4', skyHor: '#c3daf2', sat: 1.1, vig: 0.27, shadowExt: 15, rimI: 1.15, bounceI: 0.4 },
  golden: { az: 25, el: 20, sky: '#b8a8d8', ground: '#7a5c48', hemi: 0.92, sun: '#ffb46c', sunI: 2.45, fog: '#f0c49c', fogNear: 50, fogFar: 400, skyTop: '#6f7fc0', skyHor: '#ffc98e', sunDisc: '#fff0c8', sunSize: 0.0035, sat: 1.12, vig: 0.3, shadowExt: 15, rimI: 1.25, bounceI: 0.45 },
  indoor: { az: 120, el: 55, sky: '#ffe6c4', ground: '#8a6a4e', hemi: 1.02, sun: '#ffe2b8', sunI: 1.95, fog: '#e8d8bc', fogNear: 30, fogFar: 220, skyTop: '#8a6a4e', skyHor: '#e8d0a8', sat: 1.08, vig: 0.32, shadowExt: 11, rimI: 0.95, bounceI: 0.55 },
  garden: { az: 120, el: 55, sky: '#d8e8dc', ground: '#7a8a6e', hemi: 0.55, sun: '#fff0d8', sunI: 1.05, fog: '#c8d8c8', fogNear: 30, fogFar: 220, skyTop: '#6a9a7a', skyHor: '#cfe0d0', sat: 1.08, vig: 0.34, shadowExt: 11, rimI: 0.9, bounceI: 0.45 },
  garden: { az: 120, el: 55, sky: '#d8e8dc', ground: '#7a8a6e', hemi: 0.55, sun: '#fff0d8', sunI: 1.05, fog: '#c8d8c8', fogNear: 30, fogFar: 220, skyTop: '#6a9a7a', skyHor: '#cfe0d0', sat: 1.08, vig: 0.34, shadowExt: 11, rimI: 0.9, bounceI: 0.45 },
  garden: { az: 120, el: 55, sky: '#d8e8dc', ground: '#7a8a6e', hemi: 0.55, sun: '#fff0d8', sunI: 1.05, fog: '#c8d8c8', fogNear: 30, fogFar: 220, skyTop: '#6a9a7a', skyHor: '#cfe0d0', sat: 1.08, vig: 0.34, shadowExt: 11, rimI: 0.9, bounceI: 0.45 },
  garden: { az: 120, el: 55, sky: '#d8e8dc', ground: '#7a8a6e', hemi: 0.55, sun: '#fff0d8', sunI: 1.05, fog: '#c8d8c8', fogNear: 30, fogFar: 220, skyTop: '#6a9a7a', skyHor: '#cfe0d0', sat: 1.08, vig: 0.34, shadowExt: 11, rimI: 0.9, bounceI: 0.45 },
  garden: { az: 120, el: 55, sky: '#d8e8dc', ground: '#7a8a6e', hemi: 0.55, sun: '#fff0d8', sunI: 1.05, fog: '#c8d8c8', fogNear: 30, fogFar: 220, skyTop: '#6a9a7a', skyHor: '#cfe0d0', sat: 1.08, vig: 0.34, shadowExt: 11, rimI: 0.9, bounceI: 0.45 },
  clinic: { az: 120, el: 55, sky: '#e8f4ff', ground: '#9ab8c8', hemi: 0.8, sun: '#ffffff', sunI: 1.5, fog: '#dceef8', fogNear: 30, fogFar: 220, skyTop: '#7ab8d8', skyHor: '#e8f4fa', sat: 1.08, vig: 0.26, shadowExt: 11, rimI: 1.0, bounceI: 0.5 },
  night:  { az: 200, el: 38, sky: '#5a6aa8', ground: '#3c3450', hemi: 1.08, sun: '#b8c8ff', sunI: 1.85, fog: '#3a4470', fogNear: 35, fogFar: 300, skyTop: '#1c2450', skyHor: '#5a5a94', sat: 1.14, vig: 0.3, shadowExt: 14, rimI: 1.3, rim: '#ff9ad5', bounceI: 0.35, bounce: '#ff8a5c' },
};
export const lightFor = (S) => ({ ...LIGHTS[S.light] });
const hexRgb = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const rgbHex = (c) => '#' + c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
export const lightAt = (f) => {
  const S = shotAt(f), i = SHOTS.indexOf(S), cur = lightFor(S);
  if (i <= 0 || f - S.a >= 16) return cur;
  const prev = lightFor(SHOTS[i - 1]), t = smooth((f - S.a + 1) / 16), out = { ...cur };
  for (const k of Object.keys(cur)) {
    if (typeof cur[k] === 'number' && typeof prev[k] === 'number') out[k] = lerp(prev[k], cur[k], t);
    else if (typeof cur[k] === 'string' && cur[k][0] === '#' && typeof prev[k] === 'string' && prev[k][0] === '#')
      out[k] = rgbHex(hexRgb(prev[k]).map((v, j) => lerp(v, hexRgb(cur[k])[j], t)));
  }
  return out;
};
const SH = (id, a, b, set, light, focus, cam, extra = {}) => ({ id, a: Math.round(a * FPS), b: Math.round(b * FPS) - 1, set, light, focus, cam, ...extra });
export const SHOTS = [
  SH('hook',0.00,2.64,'street','day',[0,1.3,0.8],{r:[4.35,3.95],ang:[-15,7],h:[1.65,1.5],fov:[42,41]},{dof:8}),
  SH('hook2',2.71,5.73,'street','day',[0,1.35,0.7],{r:[5.2,4.5],ang:[16,-8],h:[1.9,1.6],fov:[44,42]},{dof:6}),
  SH('twist',5.80,8.44,'street','day',[0.35,1.45,0.5],{r:[4.4,3.4],ang:[-20,10],h:[1.5,1.75],fov:[45,38]},{dof:9}),
  SH('because',8.51,11.53,'street','golden',[0,1.4,0.4],{r:[7.4,6.4],ang:[22,-12],h:[2.5,1.9],fov:[46,44]},{dof:4}),
  SH('school',11.60,14.24,'school','indoor',[0,1.3,0],{r:[5.6,4.7],ang:[-18,8],h:[1.9,1.65],fov:[44,42]},{dof:6}),
  SH('market',14.31,16.95,'market','day',[0,1.35,-0.3],{r:[6.2,5.2],ang:[-22,10],h:[2.0,1.7],fov:[45,43]},{dof:5}),
  SH('rally',17.02,19.67,'rally','day',[0,1.55,-0.6],{r:[7.8,6.6],ang:[-16,12],h:[2.4,1.95],fov:[46,44]},{dof:4}),
  SH('hats',19.74,22.75,'street','day',[0,1.4,0.3],{r:[9.6,8.4],ang:[-26,14],h:[3.0,2.3],fov:[47,45]},{dof:3}),
  SH('market2',22.82,25.84,'market','day',[0.3,1.4,0],{r:[4.6,3.8],ang:[18,-6],h:[1.7,1.85],fov:[43,40]},{dof:8}),
  SH('milo',25.91,28.55,'street','golden',[-0.2,1.35,0.5],{r:[4.8,4.0],ang:[-14,9],h:[1.6,1.8],fov:[43,41]},{dof:7}),
  SH('tiny',28.62,31.17,'street','golden',[-0.2,1.5,0.5],{r:[3.3,2.75],ang:[12,-5],h:[1.7,1.62],fov:[44,37]},{dof:10}),
  SH('soup',31.24,34.26,'home','indoor',[0,1.3,0],{r:[5.8,4.9],ang:[-18,8],h:[1.95,1.7],fov:[44,42]},{dof:6}),
  SH('library',34.33,37.35,'street','day',[0,1.4,0.2],{r:[6.6,5.6],ang:[-20,10],h:[2.2,1.8],fov:[45,43]},{dof:5}),
  SH('library2',37.42,40.06,'street','day',[0.1,1.4,0.5],{r:[5.0,4.2],ang:[18,-9],h:[1.8,1.65],fov:[43,41]},{dof:7}),
  SH('office',40.13,42.78,'office','indoor',[0,1.35,-0.3],{r:[6.4,5.4],ang:[-18,9],h:[2.1,1.75],fov:[45,43]},{dof:5}),
  SH('fired',42.85,45.49,'office','indoor',[0.45,1.5,-0.2],{r:[4.8,3.6],ang:[-14,6],h:[1.6,1.9],fov:[45,38],roll:[0,-3]},{dof:9}),
  SH('broke',45.56,48.11,'street','golden',[0,1.25,0.6],{r:[7.6,6.5],ang:[24,-12],h:[2.7,2.0],fov:[46,44]},{dof:4}),
  SH('idea',48.18,50.82,'street','day',[0,1.45,0.3],{r:[9.0,7.6],ang:[-24,12],h:[3.4,2.4],fov:[47,45]},{dof:3}),
  SH('clinic',50.89,53.53,'clinic','garden',[0,1.45,-0.5],{r:[7.8,6.6],ang:[-20,10],h:[2.5,1.95],fov:[46,44]},{dof:4}),
  SH('machine',53.60,56.24,'clinic','garden',[0.15,1.35,-0.4],{r:[6.0,5.0],ang:[20,-10],h:[2.1,1.75],fov:[45,43]},{dof:6}),
  SH('patient',56.31,58.95,'clinic','garden',[0.5,1.4,0],{r:[4.7,4.0],ang:[-15,8],h:[1.75,1.6],fov:[43,41]},{dof:7}),
  SH('result',59.02,61.66,'clinic','garden',[0.4,1.45,0],{r:[4.3,3.6],ang:[14,-7],h:[1.7,1.85],fov:[43,39]},{dof:9}),
  SH('queue',61.73,64.75,'clinicout','day',[0,1.4,0.2],{r:[9.8,8.6],ang:[-26,12],h:[3.6,2.6],fov:[47,45]},{dof:3}),
  SH('queue2',64.82,67.84,'clinicout','golden',[0,1.5,0],{r:[11.5,10.0],ang:[22,-14],h:[4.8,3.4],fov:[48,46]},{dof:2}),
  SH('school2',67.91,70.55,'school','indoor',[0.2,1.25,0],{r:[8.2,7.0],ang:[24,-14],h:[2.6,2.0],fov:[47,45]},{dof:4}),
  SH('rich',70.62,73.27,'mansion','golden',[0,1.6,-0.6],{r:[10.5,9.0],ang:[-22,10],h:[3.4,2.5],fov:[47,45]},{dof:3}),
  SH('rich2',73.34,75.98,'clinic','garden',[0.5,1.4,0],{r:[4.8,4.1],ang:[15,-7],h:[1.75,1.6],fov:[43,41]},{dof:7}),
  SH('rich3',76.05,78.69,'clinic','garden',[0,1.45,-0.2],{r:[6.8,5.8],ang:[-18,10],h:[2.2,1.85],fov:[45,43]},{dof:5}),
  SH('lonely',78.76,81.40,'mansion','golden',[0,1.35,0.4],{r:[8.6,7.4],ang:[20,-12],h:[2.8,2.1],fov:[46,44]},{dof:4}),
  SH('lonely2',81.47,84.11,'clinic','garden',[0,1.4,0],{r:[5.4,4.6],ang:[-16,8],h:[1.9,1.7],fov:[44,42]},{dof:6}),
  SH('fine',84.18,87.20,'clinic','garden',[-0.3,1.5,0.3],{r:[3.6,3.0],ang:[10,-4],h:[1.68,1.62],fov:[42,38]},{dof:10}),
  SH('wings',87.27,90.29,'clinic','garden',[0,2.3,0],{r:[6.8,8.6],ang:[-18,10],h:[2.2,4.0],fov:[44,47],roll:[0,3]},{dof:5}),
  SH('fly',90.36,93.00,'home','golden',[0,1.5,0],{r:[5.2,4.4],ang:[-24,16],h:[2.2,1.9],fov:[46,48]},{dof:3}),
  SH('laugh',93.07,95.62,'home','indoor',[0,1.5,0],{r:[5.0,4.3],ang:[18,-10],h:[2.1,1.9],fov:[45,42]},{dof:5}),
  SH('callback',95.69,98.33,'street','golden',[0,2.2,0.6],{r:[6.2,4.6],ang:[-14,8],h:[3.4,2.2],fov:[45,42]},{dof:6}),
  SH('cta',98.40,101.42,'street','golden',[0,1.45,0.7],{r:[4.4,3.7],ang:[12,-9],h:[1.9,1.65],fov:[43,41]},{dof:8}),
];
export const shotAt = (f) => { let cur = SHOTS[0]; for (const s of SHOTS) { if (f >= s.a) cur = s; else break; } return cur; };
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
  const TRANS = 16; // QA perketat 15Des: whip-orbit pelan di tempat set baru, tanpa terbang ruang kosong/nembus dinding
  if (i > 0 && f - S.a < TRANS) {
    const prev = SHOTS[i - 1], p = camRaw(prev, prev.b), pF = focusOf(prev), F = focusOf(S), t = smooth((f - S.a + 1) / TRANS);
    const relPrev = p.pos.map((v, j) => v - pF[j]), relCur = c.pos.map((v, j) => v - F[j]);
    const pos = lerp3(relPrev, relCur, t).map((v, j) => v + F[j]);
    return { pos, look: c.look, fov: lerp(p.fov, c.fov, t) + Math.sin(t * Math.PI) * 6,
      roll: lerp(p.roll, c.roll, t) + Math.sin(t * Math.PI) * 3, shadowAt: F, whip: Math.sin(t * Math.PI) };
  }
  return c;
};
export const dofAt = (f) => { const S = shotAt(f), C = camAt(f), F = focusOf(S);
  return { focus: Math.hypot(C.pos[0] - F[0], C.pos[1] - F[1], C.pos[2] - F[2]), cinf: C.whip ? 0 : (S.dof ?? 5), near: 1 }; };
export const worldAt = (f) => { const S = shotAt(f);
  return { shot: S.id, set: S.set, t: f / FPS, lt: (f - S.a) / FPS, k: clamp((f - S.a) / Math.max(1, S.b - S.a)) }; };
const MILO = { hat: 'cap', hatCol: '#37b8e8', outfit: 'hoodie', top: '#159a8c', shirt: '#ffffff', tie: '#ffd94e', pants: '#2e3a5c', shoes: '#24222a' };
const MILO_DOC = { hat: 'cap', hatCol: '#ffd94e', outfit: 'hoodie', top: '#1c6ea8', shirt: '#ffffff', tie: '#ffd94e', pants: '#2e3a5c', shoes: '#24222a' };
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
  const bob = o.blinkact ? Math.abs(Math.sin(f * 0.16 + seed)) * 0.035 : (o.bob ?? Math.abs(Math.sin(f * 0.09 + seed * 2.1)) * 0.018);
  const opts = { expr: o.blinkact ? (Math.sin(f * 0.14 + seed) > 0 ? 'shock' : 'grin') : (o.expr || 'neutral'), look: o.look ?? 0, L: o.L || 'hang', R: o.blinkact ? 'point' : (o.R || 'hang'),
    headTilt: q(o.blinkact ? -6 + Math.sin(f * 0.16 + seed) * 4 : (o.tilt ?? Math.sin(f * 0.05 + seed) * 2.2), 1), blink: o.blink ?? blinkAt(f, seed),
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
        R: i % 2 ? 'up' : 'wave', L: i % 3 ? 'up' : 'mouth', bob: Math.abs(Math.sin(f * 0.16 + i * 1.7)) * 0.045 });
  };
  switch (S.id) {
    case 'hook': milo(-0.38, 1.05, { expr: 'shock', s: 1.12, R: 'holdUp', L: 'up', blinkact: true, blink: 0 });
      neigh(0.68, 0.45, { expr: 'nervous', ear: 0.35, L: 'mouth', R: 'holdUp', look: -0.4 }); break;
    case 'hook2': milo(-0.75, 0.7, { expr: 'grin', R: gest(f, 'point', 'up', 0.14), L: 'hip', blinkact: true });
      neigh(0.85, 0.3, { expr: 'shock', ear: 0.35, L: 'mouth', R: 'mouth', blink: 0 }); ex(2, 2.1, -0.7, { ear: 0.35 }); break;
    case 'twist': neigh(0.45, 0.5, { expr: 'shock', ear: 0.35, L: 'up', R: 'up', blink: 0, bob: 0 });
      milo(-1.15, 0.1, { expr: 'laugh', R: 'point', L: 'hip', look: 0.6 }); break;
    case 'because': milo(-0.7, 0.5, { expr: 'smirk', R: 'point', L: 'hip', look: 0.3 });
      neigh(0.8, 0.25, { expr: 'nervous', ear: 0.35, L: 'mouth', R: 'hang' }); crowd(4, -1.5, 6.4, 1.7); break;
    case 'school': A.push(['student', -0.35, 0.25, { expr: 'nervous', ear: 0.35, s: 1.18, R: 'up', L: 'up', look: 0.4, bob: 0 }]);
      ex(1, 1.05, -0.35, { expr: 'stern', ear: 0.35, L: 'cross', R: 'point', look: -0.5 });
      ex(8, -1.75, -0.6, { expr: 'shock', ear: 0.35, s: 1.1, L: 'mouth' }); ex(9, 2.15, -0.8, { expr: 'laugh', ear: 0.35, s: 1.1, R: 'point' }); break;
    case 'school2': A.push(['student', 0, 0.35, { expr: 'shock', ear: 0.35, earFlap: 0, s: 1.32, L: 'up', R: 'up', blink: 0, bob: 0 }]);
      milo(-1.9, -0.2, { expr: 'laugh', R: 'point', look: 0.6 }); ex(1, 1.85, -0.5, { expr: 'shock', ear: 0.35, L: 'mouth', R: 'mouth' });
      ex(8, -3.1, -1.1, { expr: 'shock', ear: 0.35, s: 1.1 }); ex(9, 3.15, -1.15, { expr: 'laugh', ear: 0.35, s: 1.1, R: 'up' }); break;
    case 'market': A.push(['seller', -0.55, -0.5, { expr: 'grin', ear: 0.35, R: 'up', L: 'wave', look: 0.3, bob: 0 }]);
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
    case 'library2': milo(-0.55, 0.55, { expr: 'smirk', R: 'point', L: 'hip', blinkact: true });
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
    case 'clinic': doc(-0.5, 0.35, { expr: 'grin', R: gest(f, 'wave', 'point', 0.16), L: 'hip', blinkact: true });
      neigh(0.95, -0.15, { expr: 'nervous', ear: 0.35, L: 'mouth' }); ex(2, 2.35, -0.8, { ear: 0.35 }); ex(6, -2.5, -0.8, { ear: 0.35 }); break;
    case 'machine': doc(-0.8, 0.3, { expr: 'grin', R: 'point', L: 'holdUp', look: 0.5 });
      neigh(0.85, -0.1, { expr: 'nervous', ear: 0.35, pose: 'sit', ground: 0.78, L: 'hang', R: 'hang', bob: 0 }); break;
    case 'patient': neigh(0.55, 0.3, { expr: 'nervous', ear: 0.35, L: 'mouth', R: 'point', look: -0.5 });
      doc(-0.8, 0.45, { expr: 'smile', R: 'thumb', L: 'hip', look: 0.5 }); break;
    case 'result': neigh(0.45, 0.35, { expr: 'shock', ear: 0.35, L: 'mouth', R: 'mouth', blink: 0,
        bob: Math.abs(Math.sin(f * 0.28)) * 0.06 });
      doc(-0.85, 0.4, { expr: 'grin', R: 'thumb', L: 'hip', look: 0.5 }); break;
    case 'queue': doc(-0.5, 0.9, { expr: 'grin', R: 'wave', L: 'hip' }); crowd(8, -0.5, 10.5, 2.1); break;
    case 'queue2': doc(0, 1.0, { expr: 'laugh', R: 'up', L: 'up', bob: Math.abs(Math.sin(f * 0.24)) * 0.06 }); crowd(9, -0.7, 12.5, 2.2); break;
    case 'rich': milo(-0.6, 0.75, { expr: 'grin', R: 'up', L: 'point', bob: Math.abs(Math.sin(f * 0.22)) * 0.05 });
      neigh(1.35, 0.1, { expr: 'shock', ear: 0.35, L: 'mouth', R: 'wave' }); ex(2, -2.7, -0.6, { ear: 0.35 }); ex(5, 3.1, -0.7, { ear: 0.35 }); break;
    case 'rich2': A.push(['poli', 0.1, -0.9, { expr: 'shock', ear: 0.35, L: 'up', R: 'up', blink: 0, s: 1.02, bob: 0 }]);
      boss(1.5, 0.25, { expr: 'nervous', ear: 0.35, L: 'mouth', R: 'hang', tilt: 5, look: -0.5 });
      doc(-1.05, 0.45, { expr: 'smirk', L: 'cross', R: 'cross', look: 0.5 }); break;
    case 'rich3': doc(-0.7, 0.4, { expr: 'grin', R: 'holdUp', L: 'hip', look: 0.4 });
      boss(0.95, -0.1, { expr: 'shock', ear: 0.35, L: 'mouth', R: 'mouth', blink: 0 }); break;
    case 'lonely': A.push(['poli', 0.1, -0.9, { expr: 'laugh', ear: 0.35, L: 'up', R: 'up', s: 1.02, bob: 0 }]);
      milo(-1.6, 0.7, { expr: 'shock', ear: 0.35, L: 'up', R: 'up', blink: 0, s: 1.02 }); crowd(6, 0.9, 8.5, 1.9); break;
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
      doc(-0.55, 0.85, { expr: 'laugh', ear: 0.35, earFlap: 0, ground: 0, blinkact: true,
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
const HELD = { hook: ['wand','milo','R','holdUp'], hook2: ['wand','milo','R','point'], because: ['bottle','milo','R','point'], clinic: ['wand','doc','R','holdUp'], machine: ['bottle','doc','R','point'], fine: ['wand','doc','R','holdUp'], wings: ['wand','doc','R','point'], callback: ['wand','doc','R','point'] };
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
