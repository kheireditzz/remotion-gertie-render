// Video 310 sorry-flower-town — absurd orisinal rasa film, kit Ricks + aturan kita.
// Kota: bilang sorry -> bunga tumbuh dari saku. Tokoh paling kasar buka toko bunga permintaan maaf.
// TANPA MUSIK. Caption Anton besar 0,00 dtk. Dialog beda voice lip-sync per kata.
export const FPS = 30, TOTAL = 2898; // 96,58 dtk
export const SETX = { street: 0, shopfront: 60, shopin: 120, market: 180, wedding: 240, fountain: 300, rival: 360, square: 420 };
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const smooth = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const lerp = (a, b, t) => a + (b - a) * t, lerp3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const q = (x, n = 2) => Math.round(x * 10 ** n) / 10 ** n;
export const WORDS = [["hero", 0.0, 0.113], ["hero", 0.113, 0.619], ["hero", 0.619, 0.957], ["hero", 0.957, 1.239], ["hero", 1.239, 1.464], ["hero", 1.464, 1.577], ["hero", 1.577, 1.914], ["hero", 1.914, 2.14], ["hero", 2.14, 2.365], ["hero", 2.365, 2.703], ["skeptic", 2.73, 2.936], ["skeptic", 2.936, 3.278], ["skeptic", 3.278, 3.484], ["skeptic", 3.484, 3.895], ["skeptic", 3.895, 4.101], ["skeptic", 4.101, 4.444], ["skeptic", 4.444, 4.649], ["skeptic", 4.649, 4.992], ["skeptic", 4.992, 5.266], ["skeptic", 5.266, 5.403], ["hero", 5.46, 5.854], ["hero", 5.854, 5.967], ["hero", 5.967, 6.193], ["hero", 6.193, 6.474], ["hero", 6.474, 6.643], ["hero", 6.643, 6.756], ["hero", 6.756, 6.982], ["hero", 6.982, 7.489], ["hero", 7.489, 7.883], ["skeptic", 7.92, 8.169], ["skeptic", 8.169, 8.355], ["skeptic", 8.355, 8.729], ["skeptic", 8.729, 8.978], ["skeptic", 8.978, 9.164], ["skeptic", 9.164, 9.475], ["skeptic", 9.475, 9.786], ["hero", 9.84, 10.126], ["hero", 10.126, 10.412], ["hero", 10.412, 10.641], ["hero", 10.641, 10.926], ["hero", 10.926, 11.327], ["hero", 11.327, 11.498], ["hero", 11.498, 11.727], ["skeptic", 11.76, 12.081], ["skeptic", 12.081, 12.274], ["skeptic", 12.274, 12.596], ["skeptic", 12.596, 12.853], ["skeptic", 12.853, 12.981], ["skeptic", 12.981, 13.238], ["skeptic", 13.238, 13.624], ["hero", 13.68, 13.815], ["hero", 13.815, 13.951], ["hero", 13.951, 14.086], ["hero", 14.086, 14.559], ["hero", 14.559, 14.695], ["hero", 14.695, 15.168], ["hero", 15.168, 15.574], ["hero", 15.574, 15.844], ["skeptic", 15.87, 16.011], ["skeptic", 16.011, 16.292], ["skeptic", 16.292, 16.479], ["skeptic", 16.479, 16.714], ["skeptic", 16.714, 17.089], ["skeptic", 17.089, 17.464], ["hero", 17.52, 17.847], ["hero", 17.847, 17.977], ["hero", 17.977, 18.174], ["hero", 18.174, 18.5], ["hero", 18.5, 18.762], ["hero", 18.762, 19.089], ["hero", 19.089, 19.415], ["skeptic", 19.45, 19.545], ["skeptic", 19.545, 19.879], ["skeptic", 19.879, 20.165], ["skeptic", 20.165, 20.308], ["skeptic", 20.308, 20.833], ["skeptic", 20.833, 21.071], ["hero", 21.1, 21.337], ["hero", 21.337, 21.574], ["hero", 21.574, 21.812], ["hero", 21.812, 22.144], ["hero", 22.144, 22.476], ["hero", 22.476, 22.76], ["hero", 22.76, 22.997], ["skeptic", 23.02, 23.275], ["skeptic", 23.275, 23.403], ["skeptic", 23.403, 23.658], ["skeptic", 23.658, 23.849], ["skeptic", 23.849, 24.295], ["skeptic", 24.295, 24.423], ["skeptic", 24.423, 24.869], ["hero", 24.94, 25.344], ["hero", 25.344, 25.524], ["hero", 25.524, 25.614], ["hero", 25.614, 25.929], ["hero", 25.929, 26.243], ["hero", 26.243, 26.648], ["hero", 26.648, 26.828], ["mayor", 26.86, 27.137], ["mayor", 27.137, 27.303], ["mayor", 27.303, 27.58], ["mayor", 27.58, 27.802], ["mayor", 27.802, 27.912], ["mayor", 27.912, 28.522], ["mayor", 28.522, 28.632], ["mayor", 28.632, 29.02], ["hero", 29.05, 29.525], ["hero", 29.525, 29.79], ["hero", 29.79, 30.054], ["hero", 30.054, 30.212], ["hero", 30.212, 30.423], ["hero", 30.423, 30.582], ["hero", 30.582, 30.793], ["hero", 30.793, 31.216], ["skeptic", 31.25, 31.545], ["skeptic", 31.545, 31.84], ["skeptic", 31.84, 32.086], ["skeptic", 32.086, 32.331], ["skeptic", 32.331, 32.479], ["skeptic", 32.479, 32.823], ["skeptic", 32.823, 32.971], ["skeptic", 32.971, 33.413], ["hero", 33.44, 33.745], ["hero", 33.745, 34.049], ["hero", 34.049, 34.354], ["hero", 34.354, 34.476], ["hero", 34.476, 34.658], ["hero", 34.658, 35.085], ["hero", 35.085, 35.328], ["skeptic", 35.36, 35.467], ["skeptic", 35.467, 35.734], ["skeptic", 35.734, 36.055], ["skeptic", 36.055, 36.322], ["skeptic", 36.322, 36.697], ["skeptic", 36.697, 37.017], ["skeptic", 37.017, 37.231], ["hero", 37.28, 37.528], ["hero", 37.528, 37.777], ["hero", 37.777, 38.025], ["hero", 38.025, 38.372], ["hero", 38.372, 38.72], ["hero", 38.72, 38.819], ["hero", 38.819, 39.167], ["skeptic", 39.2, 39.329], ["skeptic", 39.329, 39.522], ["skeptic", 39.522, 39.844], ["skeptic", 39.844, 39.973], ["skeptic", 39.973, 40.359], ["skeptic", 40.359, 40.617], ["skeptic", 40.617, 40.81], ["skeptic", 40.81, 41.325], ["hero", 41.39, 41.58], ["hero", 41.58, 41.959], ["hero", 41.959, 42.275], ["hero", 42.275, 42.528], ["hero", 42.528, 42.781], ["hero", 42.781, 42.907], ["hero", 42.907, 43.224], ["hero", 43.224, 43.54], ["mayor", 43.58, 43.837], ["mayor", 43.837, 44.043], ["mayor", 44.043, 44.404], ["mayor", 44.404, 44.558], ["mayor", 44.558, 44.97], ["mayor", 44.97, 45.124], ["mayor", 45.124, 45.33], ["mayor", 45.33, 45.742], ["hero", 45.77, 46.003], ["hero", 46.003, 46.375], ["hero", 46.375, 46.514], ["hero", 46.514, 46.7], ["hero", 46.7, 46.979], ["hero", 46.979, 47.398], ["skeptic", 47.43, 47.664], ["skeptic", 47.664, 47.781], ["skeptic", 47.781, 48.073], ["skeptic", 48.073, 48.423], ["skeptic", 48.423, 48.774], ["skeptic", 48.774, 48.949], ["skeptic", 48.949, 49.3], ["hero", 49.35, 49.502], ["hero", 49.502, 49.858], ["hero", 49.858, 50.162], ["hero", 50.162, 50.365], ["hero", 50.365, 50.518], ["hero", 50.518, 50.822], ["hero", 50.822, 51.229], ["skeptic", 51.27, 51.419], ["skeptic", 51.419, 51.617], ["skeptic", 51.617, 51.964], ["skeptic", 51.964, 52.608], ["skeptic", 52.608, 52.708], ["skeptic", 52.708, 52.856], ["skeptic", 52.856, 53.104], ["skeptic", 53.104, 53.402], ["hero", 53.46, 53.708], ["hero", 53.708, 54.056], ["hero", 54.056, 54.354], ["hero", 54.354, 54.603], ["hero", 54.603, 54.802], ["hero", 54.802, 55.1], ["hero", 55.1, 55.348], ["skeptic", 55.38, 55.515], ["skeptic", 55.515, 55.718], ["skeptic", 55.718, 56.394], ["skeptic", 56.394, 56.529], ["skeptic", 56.529, 56.664], ["skeptic", 56.664, 56.867], ["skeptic", 56.867, 57.272], ["skeptic", 57.272, 57.61], ["skeptic", 57.61, 57.813], ["hero", 57.84, 57.951], ["hero", 57.951, 58.342], ["hero", 58.342, 58.509], ["hero", 58.509, 58.676], ["hero", 58.676, 58.843], ["hero", 58.843, 59.345], ["hero", 59.345, 59.735], ["skeptic", 59.76, 59.939], ["skeptic", 59.939, 60.073], ["skeptic", 60.073, 60.386], ["skeptic", 60.386, 60.698], ["skeptic", 60.698, 61.011], ["skeptic", 61.011, 61.369], ["hero", 61.42, 61.647], ["hero", 61.647, 61.949], ["hero", 61.949, 62.252], ["hero", 62.252, 62.554], ["hero", 62.554, 62.781], ["hero", 62.781, 63.083], ["hero", 63.083, 63.234], ["skeptic", 63.34, 63.712], ["skeptic", 63.712, 63.818], ["skeptic", 63.818, 64.03], ["skeptic", 64.03, 64.296], ["skeptic", 64.296, 64.615], ["skeptic", 64.615, 64.88], ["skeptic", 64.88, 65.199], ["hero", 65.26, 65.78], ["hero", 65.78, 66.105], ["hero", 66.105, 66.43], ["hero", 66.43, 66.755], ["hero", 66.755, 66.885], ["hero", 66.885, 67.015], ["hero", 67.015, 67.145], ["skeptic", 67.18, 67.375], ["skeptic", 67.375, 67.57], ["skeptic", 67.57, 67.863], ["skeptic", 67.863, 68.058], ["skeptic", 68.058, 68.35], ["skeptic", 68.35, 68.74], ["skeptic", 68.74, 69.033], ["skeptic", 69.033, 69.325], ["hero", 69.37, 69.613], ["hero", 69.613, 70.039], ["hero", 70.039, 70.221], ["hero", 70.221, 70.708], ["hero", 70.708, 70.829], ["hero", 70.829, 70.951], ["hero", 70.951, 71.255], ["skeptic", 71.29, 71.585], ["skeptic", 71.585, 71.822], ["skeptic", 71.822, 72.176], ["skeptic", 72.176, 72.53], ["skeptic", 72.53, 72.648], ["skeptic", 72.648, 72.885], ["hero", 72.95, 73.104], ["hero", 73.104, 73.259], ["hero", 73.259, 73.567], ["hero", 73.567, 73.876], ["hero", 73.876, 74.03], ["hero", 74.03, 74.338], ["hero", 74.338, 74.647], ["skeptic", 74.87, 75.059], ["skeptic", 75.059, 75.312], ["skeptic", 75.312, 75.564], ["skeptic", 75.564, 75.817], ["skeptic", 75.817, 76.069], ["skeptic", 76.069, 76.322], ["skeptic", 76.322, 76.7], ["hero", 76.79, 77.213], ["hero", 77.213, 77.454], ["hero", 77.454, 77.877], ["hero", 77.877, 78.058], ["hero", 78.058, 78.239], ["hero", 78.239, 78.421], ["hero", 78.421, 78.662], ["mayor", 78.71, 79.018], ["mayor", 79.018, 79.203], ["mayor", 79.203, 79.449], ["mayor", 79.449, 80.065], ["mayor", 80.065, 80.188], ["mayor", 80.188, 80.434], ["mayor", 80.434, 80.619], ["mayor", 80.619, 80.866], ["hero", 80.9, 81.026], ["hero", 81.026, 81.469], ["hero", 81.469, 81.785], ["hero", 81.785, 82.101], ["hero", 82.101, 82.354], ["hero", 82.354, 82.48], ["hero", 82.48, 82.796], ["skeptic", 82.82, 83.151], ["skeptic", 83.151, 83.317], ["skeptic", 83.317, 83.565], ["skeptic", 83.565, 83.731], ["skeptic", 83.731, 84.228], ["skeptic", 84.228, 84.559], ["skeptic", 84.559, 84.724], ["skeptic", 84.724, 84.89], ["skeptic", 84.89, 85.221], ["hero", 85.28, 85.751], ["hero", 85.751, 85.953], ["hero", 85.953, 86.088], ["hero", 86.088, 86.358], ["hero", 86.358, 86.694], ["hero", 86.694, 87.031], ["hero", 87.031, 87.166], ["skeptic", 87.2, 87.346], ["skeptic", 87.346, 87.688], ["skeptic", 87.688, 88.176], ["skeptic", 88.176, 88.518], ["skeptic", 88.518, 88.664], ["skeptic", 88.664, 88.81], ["hero", 88.86, 88.984], ["hero", 88.984, 89.418], ["hero", 89.418, 89.728], ["hero", 89.728, 90.037], ["hero", 90.037, 90.285], ["hero", 90.285, 90.533], ["hero", 90.533, 90.719], ["hero", 90.719, 90.967], ["hero", 90.967, 91.091], ["skeptic", 91.32, 91.524], ["skeptic", 91.524, 91.795], ["skeptic", 91.795, 91.999], ["skeptic", 91.999, 92.135], ["skeptic", 92.135, 92.338], ["skeptic", 92.338, 92.61], ["skeptic", 92.61, 92.745], ["hero", 93.24, 93.451], ["hero", 93.451, 93.557], ["hero", 93.557, 93.821], ["hero", 93.821, 93.926], ["hero", 93.926, 94.348], ["hero", 94.348, 94.824], ["hero", 94.824, 95.035], ["hero", 95.035, 95.193], ["hero", 95.193, 95.457], ["hero", 95.457, 95.721], ["hero", 95.721, 96.196]]; // dari work/words.json (audio asli)
const talkAt = (who, f) => { const t = f / FPS;
  for (const w of WORDS) { if (w[0] !== who) continue; if (t >= w[1] && t <= w[2]) return ((t - w[1]) * 9) % 1 < 0.55 ? 1 : 0.25; if (w[1] > t) break; }
  return 0; };
const blinkAt = (f, seed) => { const per = 41 + (seed * 17) % 29, ph = (f + seed * 13) % per; return ph < 3 ? 1 : 0; };
export const LIGHTS = {
  day:    { az: 135, el: 48, sky: '#c4d6f2', ground: '#8a8262', hemi: 0.98, sun: '#fff1dc', sunI: 2.2, fog: '#cadcf0', fogNear: 55, fogFar: 420, skyTop: '#3f80d4', skyHor: '#c3daf2', sat: 1.12, vig: 0.27, shadowExt: 15, rimI: 1.15, bounceI: 0.4 },
  golden: { az: 25, el: 20, sky: '#b8a8d8', ground: '#7a5c48', hemi: 0.92, sun: '#ffb46c', sunI: 2.45, fog: '#f0c49c', fogNear: 50, fogFar: 400, skyTop: '#6f7fc0', skyHor: '#ffc98e', sunDisc: '#fff0c8', sunSize: 0.0035, sat: 1.14, vig: 0.3, shadowExt: 15, rimI: 1.25, bounceI: 0.45 },
  indoor: { az: 120, el: 55, sky: '#ffe6c4', ground: '#8a6a4e', hemi: 0.92, sun: '#ffe2b8', sunI: 1.8, fog: '#e8d8bc', fogNear: 30, fogFar: 220, skyTop: '#8a6a4e', skyHor: '#e8d0a8', sat: 1.1, vig: 0.32, shadowExt: 11, rimI: 0.95, bounceI: 0.55 },
  dusk:   { az: 200, el: 30, sky: '#a89ac8', ground: '#6e5c68', hemi: 0.95, sun: '#ffd0e0', sunI: 1.85, fog: '#9a8ab8', fogNear: 40, fogFar: 320, skyTop: '#4c4a8a', skyHor: '#e8b4c8', sat: 1.05, vig: 0.32, shadowExt: 14, rimI: 1.35, rim: '#ff9ad5', bounceI: 0.4, bounce: '#ff8a5c' },
};
export const lightFor = (S) => ({ ...LIGHTS[S.light] });
const SH = (id, a, b, set, light, focus, cam, extra = {}) => ({ id, a: Math.round(a * FPS), b: Math.round(b * FPS) - 1, set, light, focus, cam, ...extra });
// 37 komposisi (shot panjang dipecah dua sudut), median ~2,9 dtk, 8 sub-lokasi, camera flight kontinu whip antar shot
export const SHOTS = [
  SH('hook',     0.00, 2.73, 'street',   'day',    [-0.35, 1.35, 0.6], { r: [3.9, 4.3], ang: [-18, 8],   h: [1.7, 1.55], fov: [41, 43] }, { dof: 7 }),
  SH('rudest',   2.73, 5.46, 'street',   'day',    [0.55, 1.4, 0.2],   { r: [3.2, 2.85], ang: [16, -8],  h: [1.65, 1.58], fov: [40, 38] }, { dof: 10 }),
  SH('because',  5.46, 7.92, 'street',   'golden', [-0.4, 1.35, 0.3],  { r: [5.6, 4.9], ang: [-22, 10],  h: [2.0, 1.7],  fov: [44, 42] }, { dof: 6 }),
  SH('bump', 7.92, 9.84, 'street', 'day', [0, 1.35, 0], { r: [7.40, 6.90], ang: [24, -5], h: [2.30, 2.05], fov: [45, 43] }, { dof: 5 }),
  SH('bump', 9.84, 11.76, 'street', 'day', [0, 1.35, 0], { r: [6.35, 6.02], ang: [8, -13], h: [2.05, 1.80], fov: [45, 43] }, { dof: 5 }),
  SH('pocket',   11.76,13.68,'street',   'day',    [0.55, 1.4, 0.2],   { r: [3.1, 2.8], ang: [-14, 6],   h: [1.65, 1.6], fov: [39, 37] }, { dof: 11 }),
  SH('openshop', 13.68, 15.60, 'shopfront', 'golden', [0, 1.5, -0.4], { r: [8.60, 8.00], ang: [-26, 6], h: [2.60, 2.30], fov: [46, 44] }, { dof: 4 }),
  SH('openshop', 15.60, 17.52, 'shopfront', 'golden', [0, 1.5, -0.4], { r: [7.36, 6.96], ang: [-10, 14], h: [2.30, 2.00], fov: [46, 44] }, { dof: 4 }),
  SH('coins', 17.52, 21.10, 'shopfront', 'day', [-0.4, 1.35, 0.4], { r: [5.20, 4.90], ang: [18, -3], h: [1.80, 1.73], fov: [43, 41] }, { dof: 7 }),
  SH('anniv', 21.10, 24.94, 'shopin', 'indoor', [0, 1.35, 0], { r: [6.80, 6.35], ang: [-20, 4], h: [2.10, 1.95], fov: [44, 42] }, { dof: 6 }),
  SH('express',  24.94,26.86,'shopin',   'indoor', [-0.5, 1.4, 0.3],   { r: [3.4, 3.0], ang: [14, -6],   h: [1.7, 1.62], fov: [41, 39] }, { dof: 10 }),
  SH('mayorbulk', 26.86, 29.05, 'market', 'day', [0, 1.45, -0.2], { r: [8.80, 8.20], ang: [-24, 5], h: [2.70, 2.40], fov: [46, 44] }, { dof: 4 }),
  SH('mayorbulk', 29.05, 31.25, 'market', 'day', [0, 1.45, -0.2], { r: [7.54, 7.14], ang: [-8, 13], h: [2.40, 2.10], fov: [46, 44] }, { dof: 4 }),
  SH('bumpall', 31.25, 33.30, 'market', 'day', [0, 1.4, 0], { r: [9.60, 9.00], ang: [26, -6], h: [3.00, 2.65], fov: [47, 45] }, { dof: 3 }),
  SH('bumpall', 33.30, 35.36, 'market', 'day', [0, 1.4, 0], { r: [8.28, 7.90], ang: [11, -14], h: [2.65, 2.30], fov: [47, 45] }, { dof: 3 }),
  SH('wedding', 35.36, 37.28, 'wedding', 'golden', [0, 1.5, -0.4], { r: [8.20, 7.60], ang: [-18, 5], h: [2.40, 2.15], fov: [45, 43] }, { dof: 5 }),
  SH('wedding', 37.28, 39.20, 'wedding', 'golden', [0, 1.5, -0.4], { r: [6.99, 6.58], ang: [-8, 10], h: [2.15, 1.90], fov: [45, 43] }, { dof: 5 }),
  SH('window', 39.20, 41.39, 'street', 'day', [0.2, 1.45, -0.3], { r: [7.20, 6.70], ang: [20, -4], h: [2.20, 2.00], fov: [44, 42] }, { dof: 6 }),
  SH('window', 41.39, 43.58, 'street', 'day', [0.2, 1.45, -0.3], { r: [6.16, 5.83], ang: [7, -11], h: [2.00, 1.80], fov: [44, 42] }, { dof: 6 }),
  SH('fountain', 43.58, 47.43, 'fountain', 'day', [0, 1.6, -0.6], { r: [9.20, 8.60], ang: [-26, 6], h: [2.80, 2.50], fov: [46, 44] }, { dof: 4 }),
  SH('rival', 47.43, 51.27, 'rival', 'golden', [0, 1.45, -0.3], { r: [8.40, 7.80], ang: [22, -5], h: [2.50, 2.25], fov: [45, 43] }, { dof: 5 }),
  SH('subs', 51.27, 55.38, 'market', 'golden', [0, 1.4, 0], { r: [7.60, 7.10], ang: [-20, 4], h: [2.30, 2.10], fov: [45, 43] }, { dof: 5 }),
  SH('dogcat', 55.38, 59.76, 'market', 'day', [0.1, 1.15, 0.4], { r: [6.40, 5.95], ang: [18, -3], h: [1.60, 1.52], fov: [43, 41] }, { dof: 7 }),
  SH('opinions', 59.76, 63.34, 'shopin', 'dusk', [0, 1.45, -0.3], { r: [6.60, 6.15], ang: [-22, 3], h: [2.10, 1.95], fov: [44, 42] }, { dof: 6 }),
  SH('thorns', 63.34, 67.18, 'shopin', 'dusk', [-0.4, 1.4, 0.3], { r: [5.40, 5.05], ang: [16, -3], h: [1.85, 1.77], fov: [43, 41] }, { dof: 8 }),
  SH('thorny', 67.18, 71.29, 'shopfront', 'dusk', [0, 1.45, -0.3], { r: [8.80, 8.20], ang: [-24, 5], h: [2.60, 2.35], fov: [46, 44] }, { dof: 4 }),
  SH('realone', 71.29, 74.87, 'shopfront', 'golden', [0.3, 1.4, 0.3], { r: [4.60, 4.30], ang: [14, -2], h: [1.75, 1.70], fov: [42, 40] }, { dof: 9 }),
  SH('free', 74.87, 78.71, 'shopfront', 'golden', [0, 1.4, 0.2], { r: [5.80, 5.40], ang: [-16, 3], h: [1.90, 1.81], fov: [43, 41] }, { dof: 7 }),
  SH('door', 78.71, 82.82, 'shopfront', 'day', [0, 1.5, -0.5], { r: [7.80, 7.25], ang: [20, -4], h: [2.30, 2.10], fov: [45, 43] }, { dof: 5 }),
  SH('tree',     82.82,87.20,'square',   'golden', [0, 2.2, -0.8],     { r: [11.5, 9.8],ang: [-20, 12],  h: [3.2, 2.5],  fov: [47, 45] }, { dof: 3 }),
  SH('shade', 87.20, 91.32, 'square', 'golden', [0, 1.55, 0.2], { r: [7.40, 6.90], ang: [18, -3], h: [2.20, 2.05], fov: [44, 42] }, { dof: 6 }),
  SH('callback', 91.32,96.58,'street',   'golden', [-0.35, 1.35, 0.6], { r: [6.0, 4.15],ang: [12, -16],  h: [2.0, 1.68], fov: [44, 41] }, { dof: 7 }),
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
  const TRANS = 12;
  if (i > 0 && f - S.a < TRANS) {
    const p = camRaw(SHOTS[i - 1], SHOTS[i - 1].b), t = smooth((f - S.a + 1) / TRANS);
    const arcPos = lerp3(p.pos, c.pos, t);
    const dist = Math.hypot(p.pos[0] - c.pos[0], p.pos[2] - c.pos[2]);
    arcPos[1] += Math.sin(t * Math.PI) * Math.min(11, dist * 0.16);
    const arcLook = lerp3(p.look, c.look, t);
    const w = Math.pow(Math.sin(t * Math.PI), 0.7) * Math.min(1, dist / 40);
    arcLook[0] = arcLook[0] * (1 - w) + arcPos[0] * w; arcLook[1] = arcLook[1] * (1 - w);
    arcLook[2] = arcLook[2] * (1 - w) + (arcPos[2] + 3) * w;
    return { pos: arcPos, look: arcLook,
      fov: lerp(p.fov, c.fov, t) + Math.sin(t * Math.PI) * 16, roll: lerp(p.roll, c.roll, t) + Math.sin(t * Math.PI) * 5,
      shadowAt: lerp3(p.shadowAt, c.shadowAt, t), whip: Math.sin(t * Math.PI) };
  }
  return c;
};
export const dofAt = (f) => { const S = shotAt(f), C = camAt(f), F = focusOf(S);
  return { focus: Math.hypot(C.pos[0] - F[0], C.pos[1] - F[1], C.pos[2] - F[2]), cinf: C.whip ? 0 : (S.dof ?? 5), near: 1 }; };
export const worldAt = (f) => { const S = shotAt(f);
  return { shot: S.id, set: S.set, t: f / FPS, lt: (f - S.a) / FPS, k: clamp((f - S.a) / Math.max(1, S.b - S.a)) }; };
// cast: Bruno kasar (hero), Lila sopan peragu (skeptic), Mayor
const BRUNO = { hat: 'fedora', hatCol: '#3e2a1c', band: '#b8282b', outfit: 'suit', top: '#4a3428', shirt: '#f6f3ee', tie: '#b8282b', beard: '#2b2118', shoes: '#241a12' };
const LILA = { hairStyle: 'bun', hair: '#7a3a1e', outfit: 'tee', top: '#3fa87a', pants: '#5c3a6e', glasses: 'round', shoes: '#333' };
const MAYOR = { hat: 'fedora', hatCol: '#7a5230', band: '#e0a81c', outfit: 'suit', top: '#2e4a7a', shirt: '#f6f3ee', tie: '#e0a81c', moustache: '#c8c2b8', shoes: '#2b2118' };
const BRIDE = { hairStyle: 'long', hair: '#3a2418', outfit: 'tee', top: '#ffffff', pants: '#f2e8f2', shoes: '#e8d8e8' };
const KID = { kid: true, hat: 'cap', hatCol: '#2e5aa8', outfit: 'school', top: '#ffffff', pants: '#3b5b9a', backpack: '#e8762b' };
const EXTRAS = [
  { hairStyle: 'long', hair: '#4a2c1c', outfit: 'tee', top: '#e86a9a', pants: '#3b5b9a' },
  { hairStyle: 'curly', hair: '#241a14', outfit: 'overalls', top: '#f2b733', pants: '#5d86b8' },
  { hat: 'straw', outfit: 'tee', top: '#4f9a5c', pants: '#8a6a42' },
  { hat: 'beanie', hatCol: '#3f8f6f', outfit: 'hoodie', top: '#c0453e', pants: '#2e3a5c' },
  { hairStyle: 'pigtails', hair: '#8a4a22', outfit: 'tee', top: '#3fa8d8', pants: '#e86a9a' },
  { hat: 'cap', hatCol: '#2e5aa8', outfit: 'tee', top: '#f2f0ea', pants: '#3b3f52' },
  { hairStyle: 'long', hair: '#d8a84a', outfit: 'tee', top: '#b8282b', pants: '#24222a' },
  { hairStyle: 'bun', hair: '#1e1714', outfit: 'hoodie', top: '#7a5fd0', pants: '#333a4a' },
];
function actor(T, f, outfit, who, set, dx, dz, o = {}) {
  const seed = o.seed ?? 3;
  const talk = who ? talkAt(who, f) : 0;
  const bob = o.bob ?? Math.abs(Math.sin(f * 0.09 + seed * 2.1)) * 0.018;
  const opts = { expr: o.expr || 'neutral', look: o.look ?? 0, L: o.L || 'hang', R: o.R || 'hang',
    headTilt: q(o.tilt ?? Math.sin(f * 0.05 + seed) * 2.2, 1), blink: o.blink ?? blinkAt(f, seed),
    talk, pose: o.pose || 'stand', walk: o.walk, squash: o.squash || 0, weight: 1.38 };
  const key = JSON.stringify([outfit, opts, o.flip || 0]);
  return { key, x: SETX[set] + dx, y: (o.ground ?? 0) + bob + (o.yOff || 0), z: dz, s: o.s || 1,
    ground: o.ground ?? 0, roll: o.roll || 0, order: o.order || 2, tint: o.tint,
    draw: (p) => { const g = p.g; g.translate(300, 978); g.scale((o.flip ? -1 : 1) * 1.32, 1.32); T.rick(g, outfit, opts); } };
}
const gest = (f, a, b, speed = 0.16, ph = 0) => ({ a, b, t: q(0.5 + 0.5 * Math.sin(f * speed + ph), 1) });
function castAt(S, f) {
  const lt = (f - S.a) / FPS, k = clamp((f - S.a) / Math.max(1, S.b - S.a));
  const A = [];
  const hero = (dx, dz, o = {}) => A.push(['hero', dx, dz, o]);
  const skep = (dx, dz, o = {}) => A.push(['skep', dx, dz, o]);
  const mayor = (dx, dz, o = {}) => A.push(['mayor', dx, dz, o]);
  const ex = (i, dx, dz, o = {}) => A.push(['ex' + i, dx, dz, o]);
  const crowd = (n, z = -1.1) => { for (let i = 0; i < n; i++)
    ex(i % 8, -2.9 + i * (5.8 / Math.max(1, n - 1)), z - (i % 2) * 0.5,
      { expr: ['laugh', 'shock', 'grin', 'smile'][i % 4], R: i % 2 ? 'wave' : 'up', L: 'hang', s: 0.94,
        bob: Math.abs(Math.sin(f * 0.24 + i * 1.3)) * 0.05 }); };
  switch (S.id) {
    case 'hook': hero(-0.38, 0.75, { expr: 'shock', R: 'holdUp', L: 'mouth', look: 0.2, blink: 0 });
      skep(0.58, 0.25, { expr: 'shock', L: 'mouth', R: 'point', s: 0.9, look: -0.5 }); break;
    case 'rudest': skep(0.55, 0.2, { expr: 'stern', L: gest(f, 'point', 'hang', 0.18), R: 'hip', tilt: -4 });
      hero(-0.95, -0.35, { expr: 'smirk', L: 'cross', R: 'cross', s: 0.95, look: 0.6 }); break;
    case 'because': hero(-0.65, 0.3, { expr: 'grin', R: 'holdUp', L: gest(f, 'hang', 'point', 0.14), look: 0.3 });
      skep(0.75, 0.05, { expr: 'think', L: 'chin', R: 'cross', look: -0.4 }); crowd(3, -1.7); break;
    case 'bump': { const bx = lerp(-1.5, -0.55, smooth(clamp(lt / 0.8)));
      hero(bx, 0.35, { expr: lt < 0.8 ? 'stern' : 'shock', R: 'holdUp', L: 'hang', look: 0.5, blink: lt > 0.8 ? 0 : undefined });
      mayor(0.75, 0.1, { expr: 'shock', L: 'mouth', R: 'up', look: -0.5 });
      skep(1.85, -0.5, { expr: 'laugh', L: 'point', R: 'hip', s: 0.94 }); crowd(3, -1.8); break; }
    case 'pocket': skep(0.55, 0.2, { expr: 'stern', L: gest(f, 'point', 'hang', 0.2), R: 'hip', tilt: 4 });
      hero(-0.95, -0.3, { expr: 'grin', R: 'holdUp', s: 0.94, look: 0.6 }); break;
    case 'openshop': hero(-0.75, 0.35, { expr: 'grin', R: 'up', L: 'point', bob: Math.abs(Math.sin(f * 0.2)) * 0.05 });
      skep(0.85, 0.05, { expr: 'shock', L: 'mouth', R: 'up', look: -0.4 }); crowd(5, -1.5); break;
    case 'coins': hero(-0.65, 0.4, { expr: 'grin', R: 'holdUp', L: 'hip', look: 0.3 });
      skep(0.8, 0.05, { expr: 'shock', L: 'mouth', s: 0.94 }); ex(0, 1.9, -0.6, { expr: 'smile', R: 'hold', s: 0.94 }); break;
    case 'anniv': hero(-0.85, 0.3, { expr: 'grin', R: 'holdUp', L: gest(f, 'wave', 'point', 0.18) });
      ex(1, 0.55, 0.0, { expr: 'nervous', L: 'mouth', R: 'hold', look: -0.4 });
      skep(1.75, -0.55, { expr: 'bored', L: 'cross', R: 'cross', s: 0.94 }); break;
    case 'express': hero(-0.5, 0.3, { expr: 'smirk', R: 'holdUp', L: 'thumb', look: 0.2 });
      skep(0.85, -0.2, { expr: 'stern', L: 'cross', R: 'point', s: 0.94, look: -0.5 }); break;
    case 'mayorbulk': mayor(-0.95, 0.25, { expr: 'shock', R: 'point', L: 'mouth', look: 0.4 });
      hero(0.45, 0.35, { expr: 'grin', R: 'holdUp', L: 'wave', look: -0.3 });
      skep(1.8, -0.4, { expr: 'laugh', L: 'point', s: 0.94 }); crowd(4, -1.7); break;
    case 'bumpall': hero(-0.55, 0.45, { expr: 'grin', R: 'holdUp', L: 'up', bob: Math.abs(Math.sin(f * 0.22)) * 0.06 });
      skep(0.95, 0.15, { expr: 'shock', L: 'mouth', R: 'up' }); crowd(6, -1.2); break;
    case 'wedding': A.push(['bride', 0.75, 0.0, { expr: 'nervous', L: 'mouth', R: 'hold', look: -0.4 }]);
      hero(-0.85, 0.35, { expr: 'grin', R: 'holdUp', L: gest(f, 'wave', 'point', 0.18) });
      skep(2.0, -0.6, { expr: 'smile', R: 'wave', s: 0.94 }); crowd(4, -1.8); break;
    case 'window': A.push(['kid', 0.85, 0.15, { expr: 'nervous', L: 'mouth', R: 'hang', s: 1.05, look: -0.4 }]);
      hero(-0.8, 0.35, { expr: 'grin', R: 'holdUp', L: 'point' });
      skep(2.0, -0.55, { expr: 'think', L: 'chin', s: 0.94 }); break;
    case 'fountain': mayor(-1.0, 0.3, { expr: 'stern', R: 'point', L: 'hip', look: 0.4 });
      hero(0.5, 0.4, { expr: 'grin', R: 'holdUp', L: 'wave', look: -0.3 });
      skep(1.9, -0.4, { expr: 'laugh', L: 'point', s: 0.94 }); crowd(4, -1.9); break;
    case 'rival': skep(-0.95, 0.3, { expr: 'think', L: 'chin', R: 'point', look: 0.5 });
      hero(0.55, 0.4, { expr: 'smirk', R: 'holdUp', L: 'hip', look: -0.4 });
      ex(3, 2.0, -0.5, { expr: 'bored', L: 'cross', R: 'cross', s: 0.94 }); crowd(3, -1.8); break;
    case 'subs': skep(-0.95, 0.3, { expr: 'stern', L: gest(f, 'point', 'hang', 0.16), R: 'hip', look: 0.5 });
      hero(0.55, 0.4, { expr: 'grin', R: 'holdUp', L: 'up', bob: Math.abs(Math.sin(f * 0.2)) * 0.05 });
      crowd(5, -1.4); break;
    case 'dogcat': skep(-0.95, 0.35, { expr: 'shock', L: 'mouth', R: 'point', look: 0.5 });
      hero(0.75, 0.4, { expr: 'grin', R: 'holdUp', L: 'hip', look: -0.3 }); crowd(3, -1.7); break;
    case 'opinions': skep(-0.95, 0.3, { expr: 'stern', L: 'point', R: 'hip', look: 0.5 });
      hero(0.6, 0.35, { expr: 'shock', R: 'holdUp', L: 'mouth', blink: 0, look: -0.3 }); break;
    case 'thorns': hero(-0.65, 0.35, { expr: lt > 2.2 ? 'shock' : 'smirk', R: 'holdUp', L: lt > 2.2 ? 'up' : 'hip', blink: lt > 2.2 ? 0 : undefined });
      skep(0.85, 0.05, { expr: 'stern', L: 'cross', R: 'point', look: -0.4 }); break;
    case 'thorny': hero(-0.75, 0.4, { expr: 'nervous', R: 'hold', L: 'hang', look: 0.3 });
      skep(0.85, 0.1, { expr: 'smile', L: 'point', R: 'hip', look: -0.4 }); crowd(4, -1.6); break;
    case 'realone': skep(0.55, 0.3, { expr: 'shock', L: 'mouth', R: 'point', look: -0.4, blink: 0 });
      hero(-0.85, 0.25, { expr: 'smile', R: 'holdUp', L: 'hang', look: 0.5 }); break;
    case 'free': hero(-0.75, 0.35, { expr: 'smile', R: 'holdUp', L: 'hang', look: 0.4 });
      skep(0.75, 0.15, { expr: 'shock', L: 'mouth', R: 'hold', look: -0.4 }); crowd(3, -1.7); break;
    case 'door': mayor(-1.05, 0.3, { expr: 'shock', R: 'point', L: 'mouth', look: 0.4 });
      hero(0.45, 0.4, { expr: 'nervous', R: 'holdUp', L: 'hang', look: -0.2 });
      skep(1.85, -0.4, { expr: 'laugh', L: 'point', s: 0.94 }); crowd(3, -1.8); break;
    case 'tree': skep(-1.0, 0.5, { expr: 'shock', L: 'mouth', R: 'up', look: 0.3, blink: 0 });
      hero(0.65, 0.55, { expr: 'shock', R: 'up', L: 'mouth', blink: 0 });
      mayor(2.1, -0.3, { expr: 'shock', L: 'mouth', s: 0.95 }); crowd(5, -1.6); break;
    case 'shade': hero(-0.75, 0.45, { expr: 'grin', R: 'holdUp', L: 'wave' });
      skep(0.85, 0.2, { expr: 'stern', L: 'cross', R: 'point', look: -0.4 }); crowd(4, -1.5); break;
    case 'callback': hero(-0.4, 0.7, { expr: 'wink', R: 'holdUp', L: gest(f, 'hang', 'wave', 0.12), look: 0.1 });
      skep(0.58, 0.3, { expr: 'laugh', L: 'up', R: 'up', s: 0.92, bob: Math.abs(Math.sin(f * 0.24)) * 0.06 }); break;
    default: hero(0, 0, { expr: 'grin', R: 'holdUp' });
  }
  return A;
}
const OUTFIT_OF = (kind) => kind === 'hero' ? BRUNO : kind === 'skep' ? LILA : kind === 'mayor' ? MAYOR
  : kind === 'bride' ? BRIDE : kind === 'kid' ? KID : EXTRAS[+kind.slice(2) % EXTRAS.length];
const WHO_OF = (kind) => kind === 'hero' ? 'hero' : kind === 'skep' ? 'skeptic' : kind === 'mayor' ? 'mayor' : null;
export const actorsAt = (f, T) => { const S = shotAt(f);
  return castAt(S, f).map(([kind, dx, dz, o], i) =>
    actor(T, f, OUTFIT_OF(kind), WHO_OF(kind), S.set, dx, dz, { seed: 3 + i * 7, ...o })); };
const HELD = { hook: ['bouquet', 'hero'], because: ['flower', 'hero'], bump: ['bouquet', 'hero'],
  pocket: ['bouquet', 'hero'], coins: ['coin', 'hero'], anniv: ['bouquet', 'hero'],
  express: ['bouquet', 'hero'], mayorbulk: ['bouquet', 'hero'], bumpall: ['bouquet', 'hero'],
  wedding: ['bouquet', 'hero'], window: ['flower', 'hero'], fountain: ['bouquet', 'hero'],
  rival: ['bouquet', 'hero'], subs: ['bouquet', 'hero'], dogcat: ['coin', 'hero'],
  opinions: ['rose', 'hero'], thorns: ['thorn', 'hero'], thorny: ['thorn', 'hero'],
  realone: ['flower', 'hero'], free: ['flower', 'hero'], door: ['flower', 'hero'],
  shade: ['coin', 'hero'], callback: ['bouquet', 'hero'] };
const HAND = { holdUp: [0.30, 1.28], hold: [0.11, 1.08], point: [0.55, 1.32], up: [0.30, 1.78], hang: [0.34, 0.92] };
export const heldAt = (f) => { const S = shotAt(f), h = HELD[S.id]; if (!h) return null;
  const cast = castAt(S, f).find(([kind]) => kind === h[1]); if (!cast) return null;
  const [, dx, dz, o] = cast;
  return { prop: h[0], x: SETX[S.set] + dx, z: dz, ground: o.ground ?? 0, s: o.s || 1,
    side: 1, hx: HAND.holdUp[0], hy: HAND.holdUp[1] }; };
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
export const fxAt = (f, T) => {
  const S = shotAt(f), X = SETX[S.set], out = [], lt = (f - S.a) / FPS;
  const sparkle = (n, cx, cy, cz, spread = 1.6) => { for (let i = 0; i < n; i++) {
    const t = ((f * 0.02 + i / n) % 1), a = i * 2.4 + f * 0.01;
    out.push(FX('star' + q(t, 1), (p) => T.fxStars(p, t), [X + cx + Math.cos(a) * spread, cy + Math.sin(t * 6.28) * 0.5, cz + Math.sin(a) * 0.7], 0.34)); } };
  if (['hook', 'because', 'openshop', 'realone', 'free', 'tree', 'callback'].includes(S.id)) sparkle(5, 0, 2.2, -0.4);
  if (['openshop', 'wedding', 'tree', 'callback'].includes(S.id)) {
    for (let i = 0; i < 12; i++) { const t = ((f * 0.008 + i / 12) % 1), cols = ['#e86a9a', '#f2c14e', '#3fa8d8', '#e2453c'];
      out.push(FX('petal' + (i % 4), (p) => { p.poly([[260, 420], [340, 420], [340, 470], [260, 470]], cols[i % 4], 8); },
        [X - 2.6 + (i % 6) * 1.05, 3.6 - t * 3.4, -0.6 + (i % 3) * 0.8], 0.16, { roll: q(t * 9 + i, 1) })); } }
  if (S.id === 'bump' && lt > 0.7 && lt < 1.5) { const t = q((lt - 0.7) / 0.8, 2);
    out.push(FX('burst' + t, (p) => T.fxBurst(p, t), [X + 0.1, 1.6, 0.6], 0.55)); }
  if (S.id === 'thorns' && lt > 2.2 && lt < 3.0) { const t = q((lt - 2.2) / 0.8, 2);
    out.push(FX('burst' + t, (p) => T.fxBurst(p, t), [X - 0.3, 1.5, 0.7], 0.5)); }
  return out;
};
