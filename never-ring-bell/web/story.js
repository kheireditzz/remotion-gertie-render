// Video 312 never-ring-bell — tabu lonceng, reveal kura-kura raksasa (orisinal, pola Hanz Films).
// VISUAL KEJADIAN BENERAN: kota penuh layar, tiap baris aksinya TERLIHAT terjadi.
// TANPA MUSIK. Caption Anton besar 0,00 dtk. Dialog beda voice lip-sync per kata.
export const FPS = 30, TOTAL = 2925; // 97.5 dtk
export const SETX = { street: 0, shopfront: 32, shopin: 64, market: 96, wedding: 128, fountain: 160, rival: 192, square: 224 }; // set rapat: kota kontinu, transisi tidak lewat tanah kosong
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const smooth = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const lerp = (a, b, t) => a + (b - a) * t, lerp3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const q = (x, n = 2) => Math.round(x * 10 ** n) / 10 ** n;
export const WORDS = [["hero", 0.0, 0.132], ["hero", 0.132, 0.659], ["hero", 0.659, 1.054], ["hero", 1.054, 1.251], ["hero", 1.251, 1.712], ["hero", 1.712, 1.844], ["hero", 1.844, 2.107], ["hero", 2.107, 2.239], ["hero", 2.239, 2.503], ["skeptic", 2.53, 2.696], ["skeptic", 2.696, 3.028], ["skeptic", 3.028, 3.305], ["skeptic", 3.305, 3.802], ["skeptic", 3.802, 3.913], ["skeptic", 3.913, 4.134], ["skeptic", 4.134, 4.356], ["skeptic", 4.356, 4.743], ["skeptic", 4.743, 5.02], ["hero", 5.05, 5.477], ["hero", 5.477, 5.66], ["hero", 5.66, 5.904], ["hero", 5.904, 6.087], ["hero", 6.087, 6.27], ["hero", 6.27, 6.514], ["hero", 6.514, 6.697], ["hero", 6.697, 7.063], ["hero", 7.063, 7.551], ["skeptic", 7.58, 7.717], ["skeptic", 7.717, 7.854], ["skeptic", 7.854, 8.198], ["skeptic", 8.198, 8.335], ["skeptic", 8.335, 8.678], ["skeptic", 8.678, 9.021], ["skeptic", 9.021, 9.295], ["skeptic", 9.295, 9.776], ["hero", 9.83, 10.005], ["hero", 10.005, 10.297], ["hero", 10.297, 10.648], ["hero", 10.648, 10.823], ["hero", 10.823, 11.291], ["hero", 11.291, 11.7], ["hero", 11.7, 11.934], ["hero", 11.934, 12.05], ["skeptic", 12.08, 12.321], ["skeptic", 12.321, 12.562], ["skeptic", 12.562, 12.804], ["skeptic", 12.804, 13.105], ["skeptic", 13.105, 13.226], ["skeptic", 13.226, 13.527], ["skeptic", 13.527, 13.95], ["skeptic", 13.95, 14.191], ["skeptic", 14.191, 14.553], ["mayor", 14.6, 14.766], ["mayor", 14.766, 15.042], ["mayor", 15.042, 15.264], ["mayor", 15.264, 15.596], ["mayor", 15.596, 15.983], ["mayor", 15.983, 16.093], ["mayor", 16.093, 16.37], ["mayor", 16.37, 16.812], ["hero", 16.85, 17.249], ["hero", 17.249, 17.515], ["hero", 17.515, 17.715], ["hero", 17.715, 18.114], ["hero", 18.114, 18.447], ["hero", 18.447, 18.58], ["hero", 18.58, 18.78], ["skeptic", 18.83, 19.074], ["skeptic", 19.074, 19.256], ["skeptic", 19.256, 19.683], ["skeptic", 19.683, 19.927], ["skeptic", 19.927, 20.353], ["skeptic", 20.353, 20.597], ["skeptic", 20.597, 20.719], ["skeptic", 20.719, 21.023], ["hero", 21.08, 21.248], ["hero", 21.248, 21.416], ["hero", 21.416, 21.795], ["hero", 21.795, 22.005], ["hero", 22.005, 22.341], ["hero", 22.341, 22.635], ["hero", 22.635, 23.013], ["skeptic", 23.05, 23.204], ["skeptic", 23.204, 23.562], ["skeptic", 23.562, 23.819], ["skeptic", 23.819, 24.024], ["skeptic", 24.024, 24.434], ["skeptic", 24.434, 24.69], ["hero", 24.75, 24.982], ["hero", 24.982, 25.292], ["hero", 25.292, 25.602], ["hero", 25.602, 25.912], ["hero", 25.912, 26.222], ["hero", 26.222, 26.377], ["hero", 26.377, 26.687], ["skeptic", 26.72, 26.929], ["skeptic", 26.929, 27.242], ["skeptic", 27.242, 27.398], ["skeptic", 27.398, 27.763], ["skeptic", 27.763, 27.92], ["skeptic", 27.92, 28.181], ["skeptic", 28.181, 28.494], ["skeptic", 28.494, 28.911], ["hero", 28.97, 29.248], ["hero", 29.248, 29.594], ["hero", 29.594, 29.941], ["hero", 29.941, 30.15], ["hero", 30.15, 30.358], ["hero", 30.358, 30.635], ["hero", 30.635, 30.913], ["mayor", 30.95, 31.403], ["mayor", 31.403, 31.63], ["mayor", 31.63, 32.026], ["mayor", 32.026, 32.253], ["mayor", 32.253, 32.422], ["mayor", 32.422, 32.592], ["mayor", 32.592, 32.876], ["skeptic", 32.92, 33.158], ["skeptic", 33.158, 33.634], ["skeptic", 33.634, 33.812], ["skeptic", 33.812, 33.931], ["skeptic", 33.931, 34.11], ["skeptic", 34.11, 34.467], ["skeptic", 34.467, 34.824], ["hero", 34.89, 35.303], ["hero", 35.303, 35.579], ["hero", 35.579, 35.786], ["hero", 35.786, 35.923], ["hero", 35.923, 36.061], ["hero", 36.061, 36.337], ["hero", 36.337, 36.819], ["skeptic", 36.87, 37.104], ["skeptic", 37.104, 37.279], ["skeptic", 37.279, 37.688], ["skeptic", 37.688, 37.98], ["skeptic", 37.98, 38.331], ["skeptic", 38.331, 38.506], ["skeptic", 38.506, 38.74], ["hero", 38.84, 38.974], ["hero", 38.974, 39.241], ["hero", 39.241, 39.709], ["hero", 39.709, 39.91], ["hero", 39.91, 40.245], ["hero", 40.245, 40.512], ["skeptic", 40.54, 40.716], ["skeptic", 40.716, 40.892], ["skeptic", 40.892, 41.421], ["skeptic", 41.421, 41.656], ["skeptic", 41.656, 41.891], ["skeptic", 41.891, 42.126], ["skeptic", 42.126, 42.478], ["hero", 42.51, 42.644], ["hero", 42.644, 42.778], ["hero", 42.778, 43.112], ["hero", 43.112, 43.38], ["hero", 43.38, 43.848], ["hero", 43.848, 44.383], ["hero", 44.383, 44.517], ["hero", 44.517, 44.717], ["skeptic", 44.76, 44.988], ["skeptic", 44.988, 45.216], ["skeptic", 45.216, 45.52], ["skeptic", 45.52, 45.747], ["skeptic", 45.747, 46.051], ["skeptic", 46.051, 46.203], ["skeptic", 46.203, 46.583], ["skeptic", 46.583, 46.963], ["mayor", 47.01, 47.153], ["mayor", 47.153, 47.438], ["mayor", 47.438, 47.937], ["mayor", 47.937, 48.365], ["hero", 48.4, 48.674], ["hero", 48.674, 48.88], ["hero", 48.88, 49.017], ["hero", 49.017, 49.222], ["hero", 49.222, 49.633], ["hero", 49.633, 50.113], ["hero", 50.113, 50.455], ["hero", 50.455, 50.592], ["skeptic", 50.65, 50.916], ["skeptic", 50.916, 51.05], ["skeptic", 51.05, 51.25], ["skeptic", 51.25, 51.716], ["skeptic", 51.716, 51.982], ["skeptic", 51.982, 52.249], ["skeptic", 52.249, 52.382], ["skeptic", 52.382, 52.848], ["hero", 52.9, 53.347], ["hero", 53.347, 53.666], ["hero", 53.666, 53.794], ["hero", 53.794, 53.986], ["hero", 53.986, 54.305], ["hero", 54.305, 54.56], ["skeptic", 54.6, 54.925], ["skeptic", 54.925, 55.25], ["skeptic", 55.25, 55.412], ["skeptic", 55.412, 55.656], ["skeptic", 55.656, 55.98], ["skeptic", 55.98, 56.143], ["skeptic", 56.143, 56.305], ["skeptic", 56.305, 56.792], ["hero", 56.85, 57.161], ["hero", 57.161, 57.285], ["hero", 57.285, 57.472], ["hero", 57.472, 57.721], ["hero", 57.721, 58.156], ["hero", 58.156, 58.405], ["hero", 58.405, 58.778], ["mayor", 58.82, 59.357], ["mayor", 59.357, 59.558], ["mayor", 59.558, 59.894], ["mayor", 59.894, 60.23], ["mayor", 60.23, 60.364], ["mayor", 60.364, 60.498], ["mayor", 60.498, 60.767], ["hero", 60.8, 61.03], ["hero", 61.03, 61.259], ["hero", 61.259, 61.431], ["hero", 61.431, 61.546], ["hero", 61.546, 61.718], ["hero", 61.718, 62.178], ["hero", 62.178, 62.293], ["skeptic", 62.77, 62.878], ["skeptic", 62.878, 63.201], ["skeptic", 63.201, 63.309], ["skeptic", 63.309, 63.579], ["skeptic", 63.579, 64.01], ["skeptic", 64.01, 64.387], ["skeptic", 64.387, 64.711], ["hero", 64.74, 64.957], ["hero", 64.957, 65.247], ["hero", 65.247, 65.464], ["hero", 65.464, 65.681], ["hero", 65.681, 66.043], ["hero", 66.043, 66.405], ["mayor", 66.44, 66.63], ["mayor", 66.63, 66.946], ["mayor", 66.946, 67.388], ["mayor", 67.388, 67.705], ["mayor", 67.705, 67.831], ["mayor", 67.831, 68.084], ["mayor", 68.084, 68.274], ["mayor", 68.274, 68.653], ["skeptic", 68.69, 68.843], ["skeptic", 68.843, 68.996], ["skeptic", 68.996, 69.2], ["skeptic", 69.2, 69.557], ["skeptic", 69.557, 69.863], ["skeptic", 69.863, 70.374], ["skeptic", 70.374, 70.629], ["hero", 70.67, 70.795], ["hero", 70.795, 70.92], ["hero", 70.92, 71.42], ["hero", 71.42, 71.545], ["hero", 71.545, 71.795], ["hero", 71.795, 72.045], ["hero", 72.045, 72.608], ["skeptic", 72.64, 72.762], ["skeptic", 72.762, 72.885], ["skeptic", 72.885, 73.314], ["skeptic", 73.314, 73.804], ["skeptic", 73.804, 74.171], ["skeptic", 74.171, 74.355], ["skeptic", 74.355, 74.538], ["mayor", 74.61, 74.84], ["mayor", 74.84, 75.07], ["mayor", 75.07, 75.357], ["mayor", 75.357, 75.587], ["mayor", 75.587, 75.817], ["mayor", 75.817, 76.277], ["hero", 76.31, 76.458], ["hero", 76.458, 76.605], ["hero", 76.605, 76.827], ["hero", 76.827, 77.195], ["hero", 77.195, 77.343], ["hero", 77.343, 77.491], ["hero", 77.491, 77.786], ["hero", 77.786, 78.524], ["skeptic", 78.56, 78.901], ["skeptic", 78.901, 79.379], ["skeptic", 79.379, 79.721], ["skeptic", 79.721, 79.857], ["skeptic", 79.857, 79.994], ["skeptic", 79.994, 80.267], ["skeptic", 80.267, 80.54], ["skeptic", 80.54, 80.745], ["hero", 80.81, 80.948], ["hero", 80.948, 81.364], ["hero", 81.364, 81.571], ["hero", 81.571, 81.848], ["hero", 81.848, 82.055], ["hero", 82.055, 82.471], ["hero", 82.471, 82.747], ["mayor", 82.78, 83.239], ["mayor", 83.239, 83.353], ["mayor", 83.353, 83.525], ["mayor", 83.525, 83.869], ["mayor", 83.869, 84.156], ["mayor", 84.156, 84.442], ["skeptic", 84.48, 84.748], ["skeptic", 84.748, 84.963], ["skeptic", 84.963, 85.124], ["skeptic", 85.124, 85.553], ["skeptic", 85.553, 85.874], ["skeptic", 85.874, 86.143], ["hero", 86.18, 86.373], ["hero", 86.373, 86.889], ["hero", 86.889, 87.083], ["hero", 87.083, 87.212], ["hero", 87.212, 87.47], ["hero", 87.47, 87.792], ["hero", 87.792, 88.115], ["mayor", 88.15, 88.267], ["mayor", 88.267, 88.56], ["mayor", 88.56, 89.088], ["mayor", 89.088, 89.322], ["mayor", 89.322, 89.498], ["mayor", 89.498, 89.791], ["mayor", 89.791, 90.084], ["skeptic", 90.13, 90.283], ["skeptic", 90.283, 90.743], ["skeptic", 90.743, 90.974], ["skeptic", 90.974, 91.28], ["skeptic", 91.28, 91.587], ["skeptic", 91.587, 91.74], ["skeptic", 91.74, 92.047], ["hero", 92.1, 92.423], ["hero", 92.423, 92.584], ["hero", 92.584, 92.799], ["hero", 92.799, 93.068], ["hero", 93.068, 93.175], ["hero", 93.175, 93.659], ["hero", 93.659, 94.036], ["hero", 94.07, 94.567], ["hero", 94.567, 94.787], ["hero", 94.787, 94.953], ["hero", 94.953, 95.229], ["hero", 95.229, 95.615], ["hero", 95.615, 95.726], ["hero", 95.726, 96.167], ["hero", 96.167, 96.498], ["hero", 96.498, 96.774], ["hero", 96.774, 96.884], ["hero", 96.884, 97.105]]; // dari work/words.json (audio asli)
const talkAt = (who, f) => { const t = f / FPS;
  for (const w of WORDS) { if (w[0] !== who) continue; if (t >= w[1] && t <= w[2]) return ((t - w[1]) * 9) % 1 < 0.55 ? 1 : 0.25; if (w[1] > t) break; }
  return 0; };
const blinkAt = (f, seed) => { const per = 41 + (seed * 17) % 29, ph = (f + seed * 13) % per; return ph < 3 ? 1 : 0; };
export const LIGHTS = {
  day:    { az: 135, el: 48, sky: '#c4d6f2', ground: '#8a8262', hemi: 0.98, sun: '#fff1dc', sunI: 2.2, fog: '#cadcf0', fogNear: 55, fogFar: 420, skyTop: '#3f80d4', skyHor: '#c3daf2', sat: 1.16, vig: 0.30, shadowExt: 16, rimI: 1.35, bounceI: 0.52 },
  golden: { az: 25, el: 20, sky: '#b8a8d8', ground: '#7a5c48', hemi: 0.92, sun: '#ffb46c', sunI: 2.45, fog: '#f0c49c', fogNear: 50, fogFar: 400, skyTop: '#6f7fc0', skyHor: '#ffc98e', sunDisc: '#fff0c8', sunSize: 0.0035, sat: 1.18, vig: 0.33, shadowExt: 16, rimI: 1.45, bounceI: 0.55 },
  indoor: { az: 120, el: 55, sky: '#ffe6c4', ground: '#8a6a4e', hemi: 1.02, sun: '#ffe2b8', sunI: 1.95, fog: '#e8d8bc', fogNear: 30, fogFar: 220, skyTop: '#8a6a4e', skyHor: '#e8d0a8', sat: 1.1, vig: 0.32, shadowExt: 11, rimI: 0.95, bounceI: 0.55 },
  dusk:   { az: 200, el: 30, sky: '#8a7ac8', ground: '#5c4a5c', hemi: 1.0, sun: '#ffb4d8', sunI: 2.0, fog: '#7a6aa8', fogNear: 40, fogFar: 320, skyTop: '#3c3a7a', skyHor: '#e89ac0', sat: 1.16, vig: 0.32, shadowExt: 15, rimI: 1.35, rim: '#ff9ad5', bounceI: 0.4, bounce: '#ff8a5c' },
};
export const lightFor = (S) => ({ ...LIGHTS[S.light] });
const SH = (id, a, b, set, light, focus, cam, extra = {}) => ({ id, a: Math.round(a * FPS), b: Math.round(b * FPS) - 1, set, light, focus, cam, ...extra });
// 47 komposisi, 8 sub-lokasi kota penuh, camera flight kontinu whip antar shot
export const SHOTS = [
  SH('hook', 0.00, 2.53, 'street', 'day', [-0.35, 1.4, 0.3], { r: [3.6, 3.25], ang: [-20, -44], h: [1.62, 1.48], fov: [40, 38] }, { dof: 9 }),
  SH('bells', 2.53, 5.05, 'street', 'day', [0.45, 1.4, 0.2], { r: [5.4, 4.95], ang: [16, 38], h: [1.95, 1.81], fov: [43, 41] }, { dof: 5 }),
  SH('vanished', 5.05, 7.58, 'street', 'golden', [-0.35, 1.4, 0.3], { r: [8.4, 7.7], ang: [-24, -48], h: [2.6, 2.46], fov: [46, 44] }, { dof: 3 }),
  SH('pillows', 7.58, 9.83, 'shopfront', 'day', [0.45, 1.4, 0.2], { r: [5.4, 4.95], ang: [12, 34], h: [1.95, 1.81], fov: [43, 41] }, { dof: 5 }),
  SH('grandma', 9.83, 12.08, 'shopin', 'indoor', [-0.35, 1.4, 0.3], { r: [5.4, 4.95], ang: [-14, -38], h: [1.95, 1.81], fov: [43, 41] }, { dof: 5 }),
  SH('catsocks', 12.08, 14.60, 'market', 'day', [0.45, 1.4, 0.2], { r: [3.6, 3.25], ang: [20, 42], h: [1.62, 1.48], fov: [40, 38] }, { dof: 9 }),
  SH('blankets', 14.60, 16.85, 'shopfront', 'golden', [0, 1.5, 0], { r: [5.4, 4.95], ang: [-18, -42], h: [1.95, 1.81], fov: [43, 41] }, { dof: 5 }),
  SH('why', 16.85, 18.83, 'street', 'dusk', [-0.35, 1.4, 0.3], { r: [5.4, 4.95], ang: [10, 32], h: [1.95, 1.81], fov: [43, 41] }, { dof: 5 }),
  SH('arrive', 18.83, 21.08, 'street', 'day', [0.45, 1.4, 0.2], { r: [8.4, 7.7], ang: [-20, -44], h: [2.6, 2.46], fov: [46, 44] }, { dof: 3 }),
  SH('souvenirs', 21.08, 23.05, 'market', 'day', [-0.35, 1.4, 0.3], { r: [3.6, 3.25], ang: [16, 38], h: [1.62, 1.48], fov: [40, 38] }, { dof: 9 }),
  SH('bullies', 23.05, 24.75, 'market', 'day', [0.45, 1.4, 0.2], { r: [5.4, 4.95], ang: [-24, -48], h: [1.95, 1.81], fov: [43, 41] }, { dof: 5 }),
  SH('giveback', 24.75, 26.72, 'rival', 'day', [-0.35, 1.4, 0.3], { r: [5.4, 4.95], ang: [12, 34], h: [1.95, 1.81], fov: [43, 41] }, { dof: 5 }),
  SH('chase', 26.72, 28.97, 'market', 'day', [0.45, 1.4, 0.2], { r: [8.4, 7.7], ang: [-14, -38], h: [2.6, 2.46], fov: [46, 44] }, { dof: 3 }),
  SH('stop', 28.97, 30.95, 'rival', 'golden', [-0.35, 1.4, 0.3], { r: [3.6, 3.25], ang: [20, 42], h: [1.62, 1.48], fov: [40, 38] }, { dof: 9 }),
  SH('towerwarn', 30.95, 32.92, 'shopfront', 'day', [0, 1.5, 0], { r: [8.4, 7.7], ang: [-18, -42], h: [2.6, 2.46], fov: [46, 44] }, { dof: 3 }),
  SH('bridge', 32.92, 34.89, 'wedding', 'golden', [0.45, 1.4, 0.2], { r: [5.4, 4.95], ang: [10, 32], h: [1.95, 1.81], fov: [43, 41] }, { dof: 5 }),
  SH('please', 34.89, 36.87, 'wedding', 'golden', [-0.35, 1.4, 0.3], { r: [3.6, 3.25], ang: [-20, -44], h: [1.62, 1.48], fov: [40, 38] }, { dof: 9 }),
  SH('shove', 36.87, 38.84, 'wedding', 'golden', [0.45, 1.4, 0.2], { r: [5.4, 4.95], ang: [16, 38], h: [1.95, 1.81], fov: [43, 41] }, { dof: 5 }),
  SH('rope', 38.84, 40.54, 'shopfront', 'day', [-0.35, 1.4, 0.3], { r: [3.6, 3.25], ang: [-24, -48], h: [1.62, 1.48], fov: [40, 38] }, { dof: 9 }),
  SH('ring', 40.54, 42.51, 'shopfront', 'day', [0.45, 1.4, 0.2], { r: [8.4, 7.7], ang: [12, 34], h: [2.6, 2.46], fov: [46, 44] }, { dof: 3 }),
  SH('relief', 42.51, 44.76, 'shopfront', 'golden', [-0.35, 1.4, 0.3], { r: [3.6, 3.25], ang: [-14, -38], h: [1.62, 1.48], fov: [40, 38] }, { dof: 9 }),
  SH('silly', 44.76, 47.01, 'market', 'day', [0.45, 1.4, 0.2], { r: [5.4, 4.95], ang: [20, 42], h: [1.95, 1.81], fov: [43, 41] }, { dof: 5 }),
  SH('gohome', 47.01, 48.40, 'shopfront', 'dusk', [0, 1.5, 0], { r: [5.4, 4.95], ang: [-18, -42], h: [1.95, 1.81], fov: [43, 41] }, { dof: 5 }),
  SH('humming', 48.40, 50.65, 'street', 'dusk', [-0.35, 1.4, 0.3], { r: [3.6, 3.25], ang: [10, 32], h: [1.62, 1.48], fov: [40, 38] }, { dof: 9 }),
  SH('snoring', 50.65, 52.90, 'street', 'dusk', [0.45, 1.4, 0.2], { r: [5.4, 4.95], ang: [-20, -44], h: [1.95, 1.81], fov: [43, 41] }, { dof: 5 }),
  SH('townsnore', 52.90, 54.60, 'street', 'dusk', [-0.35, 1.4, 0.3], { r: [5.4, 4.95], ang: [16, 38], h: [1.95, 1.81], fov: [43, 41] }, { dof: 5 }),
  SH('hillmove', 54.60, 56.85, 'square', 'golden', [1.4, 2.3, -1.2], { r: [8.4, 7.7], ang: [-24, -48], h: [2.6, 2.46], fov: [46, 44] }, { dof: 3 }),
  SH('eyelid', 56.85, 58.82, 'square', 'golden', [0.6, 1.8, -0.4], { r: [5.4, 4.95], ang: [12, 34], h: [1.95, 1.81], fov: [43, 41] }, { dof: 5 }),
  SH('neverhill', 58.82, 60.80, 'square', 'golden', [1.4, 2.3, -1.2], { r: [8.4, 7.7], ang: [-14, -38], h: [2.6, 2.46], fov: [46, 44] }, { dof: 3 }),
  SH('standingon', 60.80, 62.77, 'square', 'day', [0.6, 1.8, -0.4], { r: [5.4, 4.95], ang: [20, 42], h: [1.95, 1.81], fov: [43, 41] }, { dof: 5 }),
  SH('turtle', 62.77, 64.74, 'square', 'day', [1.4, 2.3, -1.2], { r: [14.5, 13.0], ang: [-18, -42], h: [4.2, 4.06], fov: [48, 46] }, { dof: 3 }),
  SH('alarm', 64.74, 66.44, 'square', 'day', [0.6, 1.8, -0.4], { r: [5.4, 4.95], ang: [10, 32], h: [1.95, 1.81], fov: [43, 41] }, { dof: 5 }),
  SH('years', 66.44, 68.69, 'square', 'golden', [1.4, 2.3, -1.2], { r: [8.4, 7.7], ang: [-20, -44], h: [2.6, 2.46], fov: [46, 44] }, { dof: 3 }),
  SH('snooze', 68.69, 70.67, 'square', 'day', [0.6, 1.8, -0.4], { r: [3.6, 3.25], ang: [16, 38], h: [1.62, 1.48], fov: [40, 38] }, { dof: 9 }),
  SH('standingup', 70.67, 72.64, 'square', 'day', [1.4, 2.3, -1.2], { r: [14.5, 13.0], ang: [-24, -48], h: [4.2, 4.06], fov: [48, 46] }, { dof: 3 }),
  SH('sea', 72.64, 74.61, 'square', 'day', [1.4, 2.3, -1.2], { r: [14.5, 13.0], ang: [12, 34], h: [4.2, 4.06], fov: [48, 46] }, { dof: 3 }),
  SH('roofs', 74.61, 76.31, 'square', 'golden', [1.4, 2.3, -1.2], { r: [8.4, 7.7], ang: [-14, -38], h: [2.6, 2.46], fov: [46, 44] }, { dof: 3 }),
  SH('stretching', 76.31, 78.56, 'square', 'day', [1.4, 2.3, -1.2], { r: [8.4, 7.7], ang: [20, 42], h: [2.6, 2.46], fov: [46, 44] }, { dof: 3 }),
  SH('nap', 78.56, 80.81, 'square', 'golden', [0.6, 1.8, -0.4], { r: [5.4, 4.95], ang: [-18, -42], h: [1.95, 1.81], fov: [43, 41] }, { dof: 5 }),
  SH('yawn', 80.81, 82.78, 'square', 'day', [1.4, 2.3, -1.2], { r: [8.4, 7.7], ang: [10, 32], h: [2.6, 2.46], fov: [46, 44] }, { dof: 3 }),
  SH('moving', 82.78, 84.48, 'square', 'golden', [1.4, 2.3, -1.2], { r: [14.5, 13.0], ang: [-20, -44], h: [4.2, 4.06], fov: [48, 46] }, { dof: 3 }),
  SH('again', 84.48, 86.18, 'square', 'day', [0.6, 1.8, -0.4], { r: [5.4, 4.95], ang: [16, 38], h: [1.95, 1.81], fov: [43, 41] }, { dof: 5 }),
  SH('postcard', 86.18, 88.15, 'fountain', 'day', [-0.35, 1.4, 0.3], { r: [5.4, 4.95], ang: [-24, -48], h: [1.95, 1.81], fov: [43, 41] }, { dof: 5 }),
  SH('beach', 88.15, 90.13, 'fountain', 'golden', [0, 1.5, 0], { r: [8.4, 7.7], ang: [12, 34], h: [2.6, 2.46], fov: [46, 44] }, { dof: 3 }),
  SH('nobody', 90.13, 92.10, 'street', 'golden', [0.45, 1.4, 0.2], { r: [5.4, 4.95], ang: [-14, -38], h: [1.95, 1.81], fov: [43, 41] }, { dof: 5 }),
  SH('address', 92.10, 94.07, 'street', 'golden', [-0.35, 1.4, 0.3], { r: [8.4, 7.7], ang: [20, 42], h: [2.6, 2.46], fov: [46, 44] }, { dof: 3 }),
  SH('callback', 94.07, 97.50, 'street', 'golden', [-0.35, 1.4, 0.3], { r: [3.6, 3.25], ang: [-18, -42], h: [1.62, 1.48], fov: [40, 38] }, { dof: 9 }),
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const focusOf = (S) => [SETX[S.set] + S.focus[0], S.focus[1], S.focus[2]];
function camRaw(S, f) {
  const t = smooth(clamp((f - S.a) / Math.max(1, S.b - S.a)));
  const F = focusOf(S), c = S.cam;
  const r = lerp(c.r[0], c.r[1], t), angMid=(c.ang[0]+c.ang[1])/2, ang = (angMid + (lerp(c.ang[0], c.ang[1], t)-angMid)*0.45) * Math.PI / 180, h = lerp(c.h[0], c.h[1], t); // swing pelan elegan (Kondo 02:57 kamera jangan cepat)
  const drift = Math.sin(f * 0.014) * 0.04, bob = Math.sin(f * 0.011 + 1.3) * 0.028;
  const shake = ['ring','humming','snoring','standingup','yawn'].includes(S.id) ? Math.sin(f*1.7)*0.03 : 0;
  return { pos: [F[0] + Math.sin(ang) * r + drift, h + bob + shake, F[2] + Math.cos(ang) * r],
    look: [F[0] + Math.sin(f * 0.013) * 0.04, F[1] + Math.sin(f * 0.019) * 0.02, F[2]],
    fov: lerp(c.fov[0], c.fov[1], t), roll: lerp((c.roll || [0, 0])[0], (c.roll || [0, 0])[1], t) + Math.sin(f * 0.010) * 0.35,
    shadowAt: F };
}
export const camAt = (f) => {
  const S = shotAt(f), i = SHOTS.indexOf(S), c = camRaw(S, f);
  if (i > 0) {
    const p = camRaw(SHOTS[i - 1], SHOTS[i - 1].b);
    const dist = Math.hypot(c.pos[0]-p.pos[0], c.pos[2]-p.pos[2]);
    const TRANS = dist > 25 ? 19 : 14; // jauh: terbang pelan menyorot rumah sepanjang jalan; dekat: biasa
    if (f - S.a < TRANS) {
      const t = smooth((f - S.a + 1) / TRANS), bell = Math.sin(t * Math.PI);
      const arcPos = lerp3(p.pos, c.pos, t);
      arcPos[1] += bell * Math.min(12, Math.max(5, dist * 0.24)); // naik di atas atap, jalur benar no nembus dinding
      // DILARANG kamera ke tanah/dinding kosong (Kondo 03:49 screenshot dtk 5 BECAUSE):
      // look selalu ke karakter tujuan / rumah beraksi, tidak pernah ke tanah kosong.
      const ahead = [arcPos[0] + (c.look[0]-arcPos[0]) * 0.55, 2.4, arcPos[2] + (c.look[2]-arcPos[2]) * 0.55];
      const arcLook = lerp3(lerp3(p.look, c.look, t), ahead, Math.pow(bell, 0.8) * 0.45);
      return { pos: arcPos, look: arcLook,
        fov: lerp(p.fov, c.fov, t) + bell * 7, roll: lerp(p.roll, c.roll, t) + bell * 2.2,
        shadowAt: lerp3(p.shadowAt, c.shadowAt, t), whip: bell };
    }
  }
  return c;
};
export const dofAt = (f) => { const S = shotAt(f), C = camAt(f), F = focusOf(S);
  return { focus: Math.hypot(C.pos[0] - F[0], C.pos[1] - F[1], C.pos[2] - F[2]), cinf: C.whip ? 0 : (S.dof ?? 5), near: 1 }; };
export const worldAt = (f) => { const S = shotAt(f);
  return { shot: S.id, set: S.set, t: f / FPS, lt: (f - S.a) / FPS, k: clamp((f - S.a) / Math.max(1, S.b - S.a)) }; };
// cast: Theo pendatang (hero), Mina warga (skeptic), Mayor penjaga tabu
const THEO = { hat: 'cap', hatCol: '#e8762b', outfit: 'tee', top: '#f2b733', pants: '#2e5aa8', backpack: '#3fa87a', shoes: '#333' };
const MINA = { hairStyle: 'pigtails', hair: '#3a2418', outfit: 'tee', top: '#3fa8d8', pants: '#5c3a6e', glasses: 'round', shoes: '#333' };
const MAYOR = { hat: 'fedora', hatCol: '#2e4a3a', band: '#e0a81c', outfit: 'suit', top: '#2e4a3a', shirt: '#f6f3ee', tie: '#e0a81c', moustache: '#c8c2b8', shoes: '#2b2118' };
const GRANDMA = { hairStyle: 'bun', hair: '#e8e4dc', outfit: 'tee', top: '#b87ae8', pants: '#5c4a6e', glasses: 'round', shoes: '#333' };
const BULLY = { hat: 'beanie', hatCol: '#24222a', outfit: 'hoodie', top: '#c0453e', pants: '#24222a', shoes: '#111' };
const EXTRAS = [
  { hairStyle: 'long', hair: '#4a2c1c', outfit: 'tee', top: '#e86a9a', pants: '#3b5b9a' },
  { hairStyle: 'curly', hair: '#241a14', outfit: 'overalls', top: '#f2b733', pants: '#5d86b8' },
  { hat: 'straw', outfit: 'tee', top: '#4f9a5c', pants: '#8a6a42' },
  { hat: 'beanie', hatCol: '#3f8f6f', outfit: 'hoodie', top: '#3fa8d8', pants: '#2e3a5c' },
  { hairStyle: 'pigtails', hair: '#8a4a22', outfit: 'tee', top: '#e8762b', pants: '#3b5b9a' },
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
  const crowd = (n, z = -1.4, exprs = ['shock','laugh','grin','smile']) => { for (let i = 0; i < n; i++)
    ex(i % 8, -3.1 + i * (6.2 / Math.max(1, n - 1)), z - (i % 2) * 0.55,
      { expr: exprs[i % exprs.length], R: i % 2 ? 'wave' : 'up', L: 'hang', s: 0.94,
        bob: Math.abs(Math.sin(f * 0.24 + i * 1.3)) * 0.05 }); };
  const run = (dx) => ({ expr: 'shock', walk: (f * 0.09) % 1, bob: Math.abs(Math.sin(f * 0.42)) * 0.09, L: 'hang', R: 'hang' });
  switch (S.id) {
    case 'hook': hero(-0.55, 0.65, { expr: 'shock', R: 'holdUp', L: 'mouth', blink: 0 });
      skep(0.9, 0.1, { expr: 'shock', L: 'mouth', R: 'point', s: 0.94 }); crowd(5, -1.7, ['shock']); break;
    case 'bells': skep(0.5, 0.25, { expr: 'stern', L: gest(f,'point','hang',0.18), R: 'hip' });
      hero(-1.0, -0.3, { expr: 'nervous', R: 'holdUp', s: 0.95 }); crowd(4, -1.8); break;
    case 'vanished': hero(-0.7, 0.4, { expr: 'nervous', R: 'point', L: 'mouth' });
      skep(0.85, 0.1, { expr: 'shock', L: 'mouth', R: 'up' }); crowd(5, -1.6, ['shock','nervous']); break;
    case 'pillows': skep(-0.8, 0.4, { expr: 'smile', R: 'holdUp', L: 'point' });
      hero(0.8, 0.05, { expr: 'think', L: 'chin', s: 0.95 }); ex(2, 2.0, -0.6, { expr: 'smile', R: 'wave', s: 0.94 }); break;
    case 'grandma': A.push(['grandma', -0.85, 0.3, { expr: 'grin', R: 'up', L: 'up', bob: Math.abs(Math.sin(f*0.3))*0.06 }]);
      hero(0.65, 0.25, { expr: 'shock', L: 'mouth', R: 'holdUp', blink: 0 });
      skep(1.9, -0.5, { expr: 'laugh', R: 'point', s: 0.94 }); break;
    case 'catsocks': skep(-0.85, 0.4, { expr: 'grin', R: 'point', L: 'hip' });
      hero(0.75, 0.3, { expr: 'shock', R: 'holdUp', L: 'mouth' }); crowd(3, -1.8); break;
    case 'blankets': mayor(-0.85, 0.35, { expr: 'stern', R: 'point', L: 'hip' });
      hero(0.75, 0.3, { expr: 'nervous', R: 'holdUp' }); skep(1.95, -0.5, { expr: 'smile', s: 0.94 }); crowd(3, -1.9); break;
    case 'why': hero(-0.6, 0.45, { expr: 'think', L: 'chin', R: 'holdUp' });
      skep(0.85, 0.1, { expr: 'nervous', L: 'mouth', R: 'hang' }); crowd(4, -1.8, ['nervous','shock']); break;
    case 'arrive': skep(-0.9, 0.4, { expr: 'shock', R: 'point', L: 'mouth', blink: 0 });
      hero(0.55, 0.45, { expr: 'grin', R: 'holdUp', L: 'wave', bob: Math.abs(Math.sin(f*0.22))*0.06 }); crowd(6, -1.5); break;
    case 'souvenirs': hero(-0.6, 0.5, { expr: 'grin', R: 'holdUp', L: 'up' });
      skep(0.9, 0.1, { expr: 'shock', L: 'mouth', s: 0.94 }); crowd(4, -1.7); break;
    case 'bullies': skep(-1.0, 0.4, { expr: 'shock', R: 'point', L: 'mouth', blink: 0 });
      hero(0.35, 0.4, { expr: 'nervous', R: 'holdUp' });
      A.push(['bully', 1.55, 0.15, { expr: 'smirk', L: 'cross', R: 'point', s: 1.05 }]);
      ex(3, 2.5, -0.5, { expr: 'laugh', s: 0.98 }); crowd(3, -1.9); break;
    case 'giveback': { const bx = lerp(-2.2, 0.6, k);
      hero(bx, 0.55, run(bx)); A.push(['bully', bx + 1.7, 0.2, { ...run(bx), expr: 'smirk', R: 'holdUp' }]);
      skep(-2.4, -0.6, { expr: 'shock', R: 'point', s: 0.94 }); break; }
    case 'chase': { const bx = lerp(-2.6, 1.4, k);
      hero(bx, 0.65, run(bx)); A.push(['bully', bx - 1.5, 0.25, run(bx)]);
      ex(3, bx - 2.5, -0.2, { ...run(bx), expr: 'laugh' }); ex(5, bx - 3.4, -0.7, { ...run(bx), expr: 'grin' });
      skep(2.6, -1.0, { expr: 'shock', R: 'up', s: 0.94 }); crowd(4, -2.0); break; }
    case 'stop': { const bx = lerp(1.2, -0.5, k);
      hero(bx, 0.55, { ...run(bx), expr: 'nervous', R: 'holdUp' });
      A.push(['bully', bx + 1.6, 0.2, { ...run(bx), expr: 'laugh' }]); break; }
    case 'towerwarn': mayor(-0.9, 0.4, { expr: 'stern', R: 'point', L: 'up' });
      hero(0.6, 0.45, { ...run(0), expr: 'shock' }); A.push(['bully', 1.9, 0.0, { ...run(0), expr: 'smirk' }]);
      crowd(4, -1.8, ['shock']); break;
    case 'bridge': skep(-1.05, 0.35, { expr: 'nervous', R: 'point', L: 'mouth' });
      hero(0.45, 0.45, { expr: 'nervous', R: 'holdUp', L: 'hang' });
      A.push(['bully', 1.75, 0.1, { expr: 'smirk', L: 'cross', R: 'point', s: 1.05 }]); crowd(3, -1.9); break;
    case 'please': hero(-0.45, 0.55, { expr: 'nervous', L: 'mouth', R: 'holdUp', blink: 0 });
      A.push(['bully', 1.05, 0.15, { expr: 'smirk', L: 'cross', R: 'cross', s: 1.06 }]); break;
    case 'shove': { const hx = lt < 0.9 ? 0.1 : lerp(0.1, -1.15, smooth(clamp((lt - 0.9) / 0.7)));
      hero(hx, 0.5, { expr: lt < 0.9 ? 'nervous' : 'shock', R: 'up', L: 'up', blink: 0, roll: lt < 0.9 ? 0 : -0.22 * smooth(clamp((lt-0.9)/0.7)) });
      A.push(['bully', 1.25, 0.15, { expr: 'laugh', R: lt < 0.9 ? 'hang' : 'point', L: 'hip', s: 1.06 }]);
      skep(2.3, -0.6, { expr: 'shock', L: 'mouth', s: 0.94 }); break; }
    case 'rope': hero(-0.55, 0.6, { expr: 'shock', R: 'up', L: 'mouth', blink: 0, bob: Math.abs(Math.sin(f*0.3))*0.05 });
      skep(0.9, 0.1, { expr: 'shock', L: 'mouth', R: 'up', blink: 0 }); crowd(4, -1.8, ['shock']); break;
    case 'ring': hero(-0.75, 0.5, { expr: 'shock', R: 'up', L: 'mouth', blink: 0 });
      skep(0.65, 0.3, { expr: 'shock', L: 'mouth', R: 'up', blink: 0 });
      mayor(1.95, -0.3, { expr: 'shock', L: 'mouth', R: 'up' }); crowd(6, -1.6, ['shock']); break;
    case 'relief': hero(-0.55, 0.6, { expr: 'grin', R: 'holdUp', L: 'up', bob: Math.abs(Math.sin(f*0.24))*0.06 });
      skep(0.9, 0.15, { expr: 'shock', L: 'mouth', s: 0.94 }); crowd(4, -1.8); break;
    case 'silly': skep(-0.85, 0.4, { expr: 'laugh', R: 'point', L: 'hip' });
      hero(0.7, 0.4, { expr: 'grin', R: 'holdUp', L: 'wave' }); crowd(5, -1.6, ['laugh','grin']); break;
    case 'gohome': mayor(-0.85, 0.4, { expr: 'nervous', R: gest(f,'point','wave',0.22), L: 'mouth' });
      hero(0.75, 0.3, { expr: 'think', L: 'chin' }); skep(1.95, -0.5, { expr: 'nervous', s: 0.94 }); crowd(4, -1.9, ['nervous']); break;
    case 'humming': hero(-0.55, 0.6, { expr: 'shock', L: 'mouth', R: 'point', blink: 0, bob: Math.abs(Math.sin(f*0.9))*0.03 });
      skep(0.9, 0.15, { expr: 'nervous', L: 'mouth', bob: Math.abs(Math.sin(f*0.9+1))*0.03 }); break;
    case 'snoring': skep(-0.85, 0.45, { expr: 'shock', R: 'point', L: 'mouth', blink: 0 });
      hero(0.7, 0.35, { expr: 'shock', R: 'holdUp', blink: 0 }); crowd(4, -1.8, ['shock']); break;
    case 'townsnore': hero(-0.7, 0.45, { expr: 'think', L: 'chin', R: 'point' });
      skep(0.85, 0.15, { expr: 'nervous', L: 'mouth' }); crowd(4, -1.8, ['nervous','shock']); break;
    case 'hillmove': case 'turtle': case 'standingup': case 'sea': case 'moving':
      skep(-1.15, 0.7, { expr: 'shock', R: 'point', L: 'mouth', blink: 0 });
      hero(0.15, 0.75, { expr: 'shock', R: 'up', L: 'mouth', blink: 0 });
      mayor(1.45, 0.3, { expr: 'shock', L: 'mouth', R: 'up' }); crowd(6, -1.2, ['shock','laugh']); break;
    case 'eyelid': case 'standingon': case 'alarm': case 'snooze':
      hero(-0.7, 0.55, { expr: 'shock', R: 'point', L: 'mouth', blink: 0 });
      skep(0.85, 0.2, { expr: 'shock', L: 'mouth', R: 'up', blink: 0 }); crowd(4, -1.7, ['shock']); break;
    case 'neverhill': case 'years': case 'roofs':
      mayor(-0.95, 0.5, { expr: 'stern', R: 'point', L: 'up' });
      hero(0.45, 0.55, { expr: 'shock', R: 'holdUp', L: 'mouth' });
      skep(1.75, 0.0, { expr: 'shock', L: 'mouth', s: 0.94 }); crowd(5, -1.5, ['shock','grin']); break;
    case 'stretching': case 'yawn':
      hero(-0.85, 0.6, { expr: 'grin', R: 'up', L: 'up', bob: Math.abs(Math.sin(f*0.2))*0.05 });
      skep(0.65, 0.3, { expr: 'laugh', R: 'up', L: 'up' }); crowd(5, -1.5, ['laugh','grin']); break;
    case 'nap': case 'again':
      skep(-0.9, 0.5, { expr: 'think', L: 'chin', R: 'point' });
      hero(0.65, 0.45, { expr: 'grin', R: 'holdUp' }); mayor(1.95, -0.4, { expr: 'smile', s: 0.95 }); crowd(4, -1.7); break;
    case 'postcard': hero(-0.75, 0.45, { expr: 'grin', R: 'holdUp', L: 'point' });
      skep(0.8, 0.15, { expr: 'shock', L: 'mouth' }); crowd(3, -1.8); break;
    case 'beach': mayor(-0.9, 0.4, { expr: 'smile', R: 'wave', L: 'hip' });
      hero(0.55, 0.45, { expr: 'laugh', R: 'holdUp', L: 'wave' });
      skep(1.85, -0.4, { expr: 'laugh', R: 'wave', s: 0.94 }); crowd(4, -1.7, ['laugh','grin']); break;
    case 'nobody': skep(-0.85, 0.45, { expr: 'stern', R: 'point', L: 'hip' });
      hero(0.7, 0.4, { expr: 'grin', R: 'holdUp' }); crowd(4, -1.8); break;
    case 'address': hero(-0.75, 0.5, { expr: 'grin', R: 'up', L: 'point', bob: Math.abs(Math.sin(f*0.22))*0.06 });
      skep(0.75, 0.25, { expr: 'laugh', R: 'up', L: 'up' }); mayor(2.0, -0.4, { expr: 'smile', R: 'wave', s: 0.95 });
      crowd(5, -1.6, ['laugh','grin']); break;
    case 'callback': hero(-0.55, 0.65, { expr: 'wink', R: 'holdUp', L: gest(f,'hang','wave',0.12), blink: 0 });
      skep(0.9, 0.15, { expr: 'laugh', L: 'up', R: 'up', s: 0.94, bob: Math.abs(Math.sin(f*0.24))*0.06 });
      crowd(5, -1.7, ['laugh','grin']); break;
    default: hero(0, 0.4, { expr: 'grin', R: 'holdUp' }); crowd(4, -1.7);
  }
  return A;
}
const OUTFIT_OF = (kind) => kind === 'hero' ? THEO : kind === 'skep' ? MINA : kind === 'mayor' ? MAYOR
  : kind === 'grandma' ? GRANDMA : kind === 'bully' ? BULLY : EXTRAS[+kind.slice(2) % EXTRAS.length];
const WHO_OF = (kind) => kind === 'hero' ? 'hero' : kind === 'skep' ? 'skeptic' : kind === 'mayor' ? 'mayor' : null;
export const actorsAt = (f, T) => { const S = shotAt(f);
  return castAt(S, f).map(([kind, dx, dz, o], i) =>
    actor(T, f, OUTFIT_OF(kind), WHO_OF(kind), S.set, dx, dz, { seed: 3 + i * 7, ...o })); };
const HELD = { hook: 'bell', bells: 'bell', vanished: 'bell', arrive: 'bell', souvenirs: 'bell',
  bullies: 'bell', stop: 'bell', bridge: 'bell', please: 'bell', relief: 'bell', silly: 'bell',
  townsnore: 'bell', alarm: 'bell', postcard: 'postcard', nobody: 'bell', address: 'bell', callback: 'bell',
  pillows: 'pillow', grandma: 'pillow' };
const HAND = { holdUp: [0.30, 1.28], hold: [0.11, 1.08], point: [0.55, 1.32], up: [0.30, 1.78], hang: [0.34, 0.92] };
export const heldAt = (f) => { const S = shotAt(f), prop = HELD[S.id]; if (!prop) return null;
  const who = ['pillows'].includes(S.id) ? 'skep' : 'hero';
  const cast = castAt(S, f).find(([kind]) => kind === who); if (!cast) return null;
  const [, dx, dz, o] = cast;
  return { prop, x: SETX[S.set] + dx, z: dz, ground: o.ground ?? 0, s: o.s || 1,
    side: 1, hx: HAND.holdUp[0], hy: HAND.holdUp[1] }; };
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
export const fxAt = (f, T) => {
  const S = shotAt(f), X = SETX[S.set], out = [], lt = (f - S.a) / FPS;
  const sparkle = (n, cx, cy, cz, spread = 1.6) => { for (let i = 0; i < n; i++) {
    const t = ((f * 0.02 + i / n) % 1), a = i * 2.4 + f * 0.01;
    out.push(FX('star' + q(t, 1), (p) => T.fxStars(p, t), [X + cx + Math.cos(a) * spread, cy + Math.sin(t * 6.28) * 0.5, cz + Math.sin(a) * 0.7], 0.34)); } };
  if (['hook','arrive','relief','address','callback','beach'].includes(S.id)) sparkle(5, 0, 2.3, -0.4);
  if (['ring','shove','rope'].includes(S.id)) { const t = q(clamp(lt / 1.2), 2);
    out.push(FX('burst' + t, (p) => T.fxBurst(p, t), [X + 0.1, 2.6, 0.2], 0.85)); }
  if (['humming','snoring','hillmove','standingup','yawn'].includes(S.id)) {
    for (let i = 0; i < 10; i++) { const t = ((f * 0.012 + i / 10) % 1);
      out.push(FX('dust' + (i % 3), (p) => { p.poly([[260,420],[340,420],[340,470],[260,470]], '#d8c8a8', 8); },
        [X - 3 + (i % 5) * 1.5, 0.35 + t * 1.6, -0.8 + (i % 3) * 0.8], 0.22, { roll: q(t * 7 + i, 1) })); } }
  return out;
};
