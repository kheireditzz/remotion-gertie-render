// Video 315 blinkwick-lights — cerita absurd rasa film, kit Ricks + aturan kita.
// Kota tiap kedip lampu jalan padam 1 detik; Milo takut gelap jual kacamata anti-kedip.
// 36 shot, 7 sub-lokasi, camera flight kontinu, TANPA MUSIK, caption Anton 0,00 dtk.
export const FPS = 30, TOTAL = 3161;
export const SETX = { street: 0, bakery: 60, fountain: 120, workshop: 180, shop: 240, townhall: 300, festival: 360 };
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const smooth = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const lerp = (a, b, t) => a + (b - a) * t, lerp3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const q = (x, n = 2) => Math.round(x * 10 ** n) / 10 ** n;
export const WORDS = [["hero", 0.0, 0.099], ["hero", 0.099, 0.546], ["hero", 0.546, 0.646], ["hero", 0.646, 0.944], ["hero", 0.944, 1.242], ["hero", 1.242, 1.49], ["hero", 1.49, 2.037], ["hero", 2.037, 2.235], ["hero", 2.235, 2.434], ["skeptic", 2.43, 2.735], ["skeptic", 2.735, 2.857], ["skeptic", 2.857, 3.163], ["skeptic", 3.163, 3.407], ["skeptic", 3.407, 3.896], ["skeptic", 3.896, 4.018], ["skeptic", 4.018, 4.445], ["skeptic", 4.445, 4.873], ["hero", 4.87, 5.088], ["hero", 5.088, 5.451], ["hero", 5.451, 5.669], ["hero", 5.669, 6.105], ["hero", 6.105, 6.323], ["hero", 6.323, 6.614], ["hero", 6.614, 7.122], ["hero", 7.122, 7.486], ["hero", 7.486, 7.631], ["hero", 7.631, 7.849], ["hero", 7.86, 8.235], ["hero", 8.235, 8.395], ["hero", 8.395, 8.663], ["hero", 8.663, 8.877], ["hero", 8.877, 9.092], ["hero", 9.092, 9.306], ["hero", 9.306, 9.627], ["hero", 9.627, 9.788], ["hero", 9.788, 10.323], ["hero", 10.323, 10.859], ["skeptic", 10.86, 11.077], ["skeptic", 11.077, 11.294], ["skeptic", 11.294, 11.583], ["skeptic", 11.583, 11.8], ["skeptic", 11.8, 12.017], ["skeptic", 12.017, 12.306], ["skeptic", 12.306, 12.74], ["skeptic", 12.74, 12.885], ["skeptic", 12.885, 13.102], ["skeptic", 13.102, 13.391], ["hero", 13.41, 13.94], ["hero", 13.94, 14.235], ["hero", 14.235, 14.353], ["hero", 14.353, 14.53], ["hero", 14.53, 14.706], ["hero", 14.706, 14.824], ["hero", 14.824, 14.942], ["hero", 14.942, 15.414], ["hero", 15.414, 16.003], ["hero", 16.003, 16.415], ["skeptic", 16.41, 17.185], ["skeptic", 17.185, 17.443], ["skeptic", 17.443, 17.572], ["skeptic", 17.572, 18.024], ["skeptic", 18.024, 18.283], ["skeptic", 18.283, 18.864], ["hero", 18.86, 19.068], ["hero", 19.068, 19.415], ["hero", 19.415, 19.831], ["hero", 19.831, 20.247], ["hero", 20.247, 20.524], ["hero", 20.524, 20.732], ["hero", 20.732, 21.079], ["hero", 21.079, 21.356], ["hero", 21.356, 21.564], ["hero", 21.564, 21.842], ["hero", 21.842, 22.119], ["hero", 22.14, 22.267], ["hero", 22.267, 22.583], ["hero", 22.583, 23.089], ["hero", 23.089, 23.279], ["hero", 23.279, 23.469], ["hero", 23.469, 23.786], ["hero", 23.786, 23.912], ["hero", 23.912, 24.166], ["hero", 24.166, 24.292], ["hero", 24.292, 24.482], ["hero", 24.482, 24.925], ["hero", 24.94, 25.079], ["hero", 25.079, 25.565], ["hero", 25.565, 25.773], ["hero", 25.773, 26.189], ["hero", 26.189, 26.605], ["hero", 26.605, 26.814], ["hero", 26.814, 27.022], ["hero", 27.022, 27.369], ["hero", 27.369, 27.577], ["hero", 27.577, 27.924], ["skeptic", 27.93, 28.143], ["skeptic", 28.143, 28.498], ["skeptic", 28.498, 28.853], ["skeptic", 28.853, 29.138], ["skeptic", 29.138, 29.351], ["skeptic", 29.351, 29.635], ["skeptic", 29.635, 29.777], ["skeptic", 29.777, 30.345], ["skeptic", 30.345, 30.629], ["hero", 30.65, 30.774], ["hero", 30.774, 31.147], ["hero", 31.147, 31.272], ["hero", 31.272, 31.582], ["hero", 31.582, 32.017], ["hero", 32.017, 32.328], ["hero", 32.328, 32.701], ["hero", 32.701, 32.888], ["hero", 32.888, 33.136], ["hero", 33.136, 33.633], ["hero", 33.65, 33.882], ["hero", 33.882, 34.288], ["hero", 34.288, 34.636], ["hero", 34.636, 34.868], ["hero", 34.868, 35.332], ["hero", 35.332, 35.681], ["hero", 35.681, 35.855], ["hero", 35.855, 36.145], ["hero", 36.145, 36.377], ["skeptic", 36.36, 36.586], ["skeptic", 36.586, 37.037], ["skeptic", 37.037, 37.263], ["skeptic", 37.263, 37.564], ["skeptic", 37.564, 37.714], ["skeptic", 37.714, 38.241], ["skeptic", 38.241, 38.391], ["skeptic", 38.391, 38.692], ["skeptic", 38.692, 39.068], ["hero", 39.08, 39.479], ["hero", 39.479, 39.706], ["hero", 39.706, 40.162], ["hero", 40.162, 40.333], ["hero", 40.333, 40.902], ["hero", 40.902, 41.529], ["hero", 41.529, 41.757], ["hero", 41.757, 42.041], ["hero", 42.03, 42.172], ["hero", 42.172, 42.527], ["hero", 42.527, 42.74], ["hero", 42.74, 43.308], ["hero", 43.308, 43.52], ["hero", 43.52, 43.662], ["hero", 43.662, 44.159], ["hero", 44.159, 44.443], ["hero", 44.443, 44.656], ["hero", 44.656, 45.011], ["hero", 45.011, 45.295], ["skeptic", 45.3, 45.549], ["skeptic", 45.549, 45.922], ["skeptic", 45.922, 46.357], ["skeptic", 46.357, 46.668], ["skeptic", 46.668, 47.041], ["skeptic", 47.041, 47.476], ["skeptic", 47.476, 47.601], ["skeptic", 47.601, 47.787], ["skeptic", 47.787, 48.036], ["hero", 48.02, 48.264], ["hero", 48.264, 48.386], ["hero", 48.386, 48.752], ["hero", 48.752, 49.24], ["hero", 49.24, 49.607], ["hero", 49.607, 49.912], ["hero", 49.912, 50.034], ["hero", 50.034, 50.4], ["hero", 50.4, 50.644], ["hero", 50.644, 51.01], ["mayor", 51.02, 51.275], ["mayor", 51.275, 51.402], ["mayor", 51.402, 51.657], ["mayor", 51.657, 51.912], ["mayor", 51.912, 52.358], ["mayor", 52.358, 52.676], ["mayor", 52.676, 52.867], ["mayor", 52.867, 53.058], ["mayor", 53.058, 53.504], ["mayor", 53.504, 54.014], ["hero", 54.01, 54.229], ["hero", 54.229, 54.593], ["hero", 54.593, 54.885], ["hero", 54.885, 55.031], ["hero", 55.031, 55.322], ["hero", 55.322, 55.687], ["hero", 55.687, 55.978], ["hero", 55.978, 56.197], ["hero", 56.197, 56.561], ["hero", 56.561, 56.999], ["skeptic", 57.01, 57.277], ["skeptic", 57.277, 57.744], ["skeptic", 57.744, 58.21], ["skeptic", 58.21, 58.477], ["skeptic", 58.477, 58.611], ["skeptic", 58.611, 58.811], ["skeptic", 58.811, 59.211], ["skeptic", 59.211, 59.478], ["skeptic", 59.478, 59.811], ["skeptic", 59.811, 59.944], ["skeptic", 59.944, 60.278], ["hero", 60.29, 60.736], ["hero", 60.736, 61.015], ["hero", 61.015, 61.405], ["hero", 61.405, 61.573], ["hero", 61.573, 61.852], ["hero", 61.852, 62.186], ["hero", 62.186, 62.409], ["hero", 62.409, 62.744], ["hero", 62.744, 63.078], ["hero", 63.078, 63.246], ["hero", 63.246, 63.58], ["hero", 63.57, 63.945], ["hero", 63.945, 64.382], ["hero", 64.382, 64.632], ["hero", 64.632, 65.007], ["hero", 65.007, 65.32], ["hero", 65.32, 65.57], ["hero", 65.57, 65.757], ["hero", 65.757, 65.945], ["hero", 65.945, 66.195], ["hero", 66.195, 66.57], ["skeptic", 66.56, 66.773], ["skeptic", 66.773, 67.127], ["skeptic", 67.127, 67.269], ["skeptic", 67.269, 67.766], ["skeptic", 67.766, 68.191], ["skeptic", 68.191, 68.475], ["skeptic", 68.475, 68.688], ["skeptic", 68.688, 68.972], ["skeptic", 68.972, 69.255], ["skeptic", 69.255, 69.539], ["hero", 69.56, 69.748], ["hero", 69.748, 70.063], ["hero", 70.063, 70.314], ["hero", 70.314, 70.691], ["hero", 70.691, 71.131], ["hero", 71.131, 71.256], ["hero", 71.256, 71.382], ["hero", 71.382, 71.759], ["hero", 71.759, 71.885], ["hero", 71.885, 72.387], ["hero", 72.387, 72.827], ["skeptic", 72.84, 73.064], ["skeptic", 73.064, 73.288], ["skeptic", 73.288, 73.512], ["skeptic", 73.512, 73.811], ["skeptic", 73.811, 74.035], ["skeptic", 74.035, 74.333], ["skeptic", 74.333, 74.632], ["skeptic", 74.632, 74.856], ["skeptic", 74.856, 75.304], ["skeptic", 75.304, 75.827], ["hero", 75.84, 76.077], ["hero", 76.077, 76.195], ["hero", 76.195, 76.551], ["hero", 76.551, 76.669], ["hero", 76.669, 76.847], ["hero", 76.847, 77.143], ["hero", 77.143, 77.32], ["hero", 77.32, 77.794], ["hero", 77.794, 78.149], ["hero", 78.149, 78.327], ["hero", 78.327, 78.623], ["hero", 78.64, 78.796], ["hero", 78.796, 78.952], ["hero", 78.952, 79.42], ["hero", 79.42, 79.732], ["hero", 79.732, 79.888], ["hero", 79.888, 80.435], ["hero", 80.435, 80.669], ["hero", 80.669, 80.903], ["hero", 80.903, 81.059], ["hero", 81.059, 81.605], ["skeptic", 81.63, 81.926], ["skeptic", 81.926, 82.074], ["skeptic", 82.074, 82.37], ["skeptic", 82.37, 82.888], ["skeptic", 82.888, 83.258], ["skeptic", 83.258, 83.48], ["skeptic", 83.48, 83.85], ["skeptic", 83.85, 84.072], ["hero", 84.07, 84.236], ["hero", 84.236, 84.569], ["hero", 84.569, 84.68], ["hero", 84.68, 85.124], ["hero", 85.124, 85.29], ["hero", 85.29, 85.734], ["hero", 85.734, 85.901], ["hero", 85.901, 86.344], ["hero", 86.344, 86.622], ["hero", 86.622, 87.066], ["mayor", 87.06, 87.467], ["mayor", 87.467, 87.793], ["mayor", 87.793, 88.282], ["mayor", 88.282, 88.689], ["mayor", 88.689, 89.097], ["mayor", 89.097, 89.341], ["mayor", 89.341, 89.586], ["mayor", 89.586, 89.993], ["mayor", 89.993, 90.319], ["hero", 90.31, 90.487], ["hero", 90.487, 90.664], ["hero", 90.664, 90.781], ["hero", 90.781, 91.312], ["hero", 91.312, 91.665], ["hero", 91.665, 92.137], ["hero", 92.137, 92.373], ["hero", 92.373, 92.667], ["hero", 92.667, 93.021], ["hero", 93.021, 93.316], ["skeptic", 93.31, 93.536], ["skeptic", 93.536, 93.987], ["skeptic", 93.987, 94.137], ["skeptic", 94.137, 94.438], ["skeptic", 94.438, 94.588], ["skeptic", 94.588, 95.114], ["skeptic", 95.114, 95.716], ["skeptic", 95.716, 95.866], ["skeptic", 95.866, 96.167], ["skeptic", 96.167, 96.317], ["hero", 96.31, 96.446], ["hero", 96.446, 96.785], ["hero", 96.785, 97.056], ["hero", 97.056, 97.26], ["hero", 97.26, 97.735], ["hero", 97.735, 97.938], ["hero", 97.938, 98.21], ["hero", 98.21, 98.549], ["hero", 98.549, 99.092], ["hero", 99.092, 99.295], ["hero", 99.3, 99.411], ["hero", 99.411, 99.911], ["hero", 99.911, 100.077], ["hero", 100.077, 100.355], ["hero", 100.355, 100.632], ["hero", 100.632, 100.91], ["hero", 100.91, 101.077], ["hero", 101.077, 101.354], ["hero", 101.354, 101.965], ["hero", 101.965, 102.076], ["hero", 102.076, 102.298], ["hero", 102.3, 102.845], ["hero", 102.845, 103.087], ["hero", 103.087, 103.269], ["hero", 103.269, 103.572], ["hero", 103.572, 103.814], ["hero", 103.814, 103.935], ["hero", 103.935, 104.117], ["hero", 104.117, 104.42], ["hero", 104.42, 104.723], ["hero", 104.723, 105.025]];
// jendela kedip: lampu padam tepat 1 detik (dim halus, bukan hitam total -> jump luma terkendali)
export const BLINKS = [[1.55, 2.55], [6.35, 7.35], [80.55, 81.55], [85.15, 86.15], [91.35, 92.35], [100.35, 101.35]];
export const blinkDim = (t) => { let d = 1; for (const [a, b] of BLINKS) {
  if (t > a - 0.18 && t < b + 0.18) { const k = Math.min(clamp((t - (a - 0.18)) / 0.18), clamp(((b + 0.18) - t) / 0.18)); d = Math.min(d, 1 - 0.88 * smooth(k)); } } return d; };
const talkAt = (who, f) => { const t = f / FPS;
  for (const w of WORDS) { if (w[0] !== who) continue; if (t >= w[1] && t <= w[2]) return ((t - w[1]) * 9) % 1 < 0.55 ? 1 : 0.25; if (w[1] > t) break; }
  return 0; };
const blinkAt = (f, seed) => { const per = 41 + (seed * 17) % 29, ph = (f + seed * 13) % per; return ph < 3 ? 1 : 0; };

export const LIGHTS = {
  night:  { az: 200, el: 40, sky: '#8a9ad8', ground: '#5a4a52', hemi: 1.12, sun: '#c8d4ff', sunI: 1.45, fog: '#4a5488', fogNear: 38, fogFar: 320, skyTop: '#27336e', skyHor: '#8a76a8', sat: 1.14, vig: 0.3, shadowExt: 14, rimI: 1.25, rim: '#ffd9a0', bounceI: 0.55, bounce: '#ff9a5c' },
  dawn:   { az: 35, el: 22, sky: '#c8b8e0', ground: '#8a6a52', hemi: 1.05, sun: '#ffb46c', sunI: 2.3, fog: '#e8b898', fogNear: 45, fogFar: 380, skyTop: '#5a6ab8', skyHor: '#ffb98a', sunDisc: '#fff0c8', sunSize: 0.0035, sat: 1.12, vig: 0.28, shadowExt: 15, rimI: 1.2, bounceI: 0.5 },
  indoor: { az: 120, el: 55, sky: '#ffe6c4', ground: '#8a6a4e', hemi: 0.88, sun: '#ffe2b8', sunI: 1.5, fog: '#e8d8bc', fogNear: 30, fogFar: 220, skyTop: '#8a6a4e', skyHor: '#e8d0a8', sat: 1.08, vig: 0.32, shadowExt: 11, rimI: 0.95, bounceI: 0.55 },
  fest:   { az: 190, el: 42, sky: '#9aa8e0', ground: '#6a5048', hemi: 1.3, sun: '#d4dcff', sunI: 1.8, fog: '#55609a', fogNear: 40, fogFar: 340, skyTop: '#2c3876', skyHor: '#a87e9e', sat: 1.16, vig: 0.28, shadowExt: 15, rimI: 1.35, rim: '#ffe2a8', bounceI: 0.65, bounce: '#ffb46c' },
};
export const lightFor = (S) => ({ ...LIGHTS[S.light] });

const SH = (id, a, b, set, light, focus, cam, extra = {}) => ({ id, a: Math.round(a * FPS), b: Math.round(b * FPS) - 1, set, light, focus, cam, ...extra });
const C = (r0, r1, a0, a1, h0, h1, f0 = 43, f1 = 41) => ({ r: [r0, r1], ang: [a0, a1], h: [h0, h1], fov: [f0, f1] });
export const SHOTS = [
  SH('s0', 0.00, 2.43, 'street', 'night', [-0.1, 1.35, 1.6], C(4.0, 4.5, -15, 8, 1.75, 1.55, 41, 43), { dof: 7 }),
  SH('s1', 2.43, 4.87, 'street', 'night', [0.85, 1.42, 1.2], C(3.1, 2.75, 14, -6, 1.7, 1.6, 40, 38), { dof: 10 }),
  SH('s2', 4.87, 7.86, 'street', 'night', [0, 1.7, 0.4], C(9.2, 8.0, -22, 12, 3.4, 2.5, 47, 45), { dof: 4 }),
  SH('s3', 7.86, 10.86, 'street', 'night', [-0.4, 1.35, 1.2], C(5.6, 4.9, 18, -8, 1.9, 1.7, 43, 41), { dof: 8 }),
  SH('s4', 10.86, 13.41, 'bakery', 'dawn', [0.8, 1.42, 0.8], C(3.2, 2.8, -12, 7, 1.68, 1.6, 40, 38), { dof: 10 }),
  SH('s5', 13.41, 16.41, 'bakery', 'dawn', [-0.5, 1.35, 1.2], C(4.6, 4.1, -18, 9, 1.8, 1.62, 42, 40), { dof: 8 }),
  SH('s6', 16.41, 18.86, 'bakery', 'dawn', [0.85, 1.42, 0.9], C(3.0, 2.65, 12, -7, 1.7, 1.6, 40, 37), { dof: 11 }),
  SH('s7', 18.86, 22.14, 'bakery', 'dawn', [-0.2, 1.32, 1.0], C(6.4, 5.5, -24, 10, 2.2, 1.85, 44, 42), { dof: 6 }),
  SH('s8', 22.14, 24.94, 'bakery', 'dawn', [0.3, 1.45, -0.4], C(7.6, 6.6, 20, -10, 2.4, 2.0, 45, 43), { dof: 5 }),
  SH('s9', 24.94, 27.93, 'bakery', 'dawn', [-0.3, 1.35, 1.0], C(5.2, 4.6, -14, 12, 1.85, 1.7, 43, 41), { dof: 8 }),
  SH('s10', 27.93, 30.65, 'fountain', 'night', [0.85, 1.42, 1.6], C(3.1, 2.75, 13, -6, 1.7, 1.6, 40, 38), { dof: 10 }),
  SH('s11', 30.65, 33.65, 'fountain', 'night', [0, 1.55, 0], C(10.6, 9.2, -26, 14, 4.4, 3.2, 48, 46), { dof: 3 }),
  SH('s12', 33.65, 36.36, 'fountain', 'night', [-0.3, 1.35, 1.4], C(6.8, 5.9, 22, -9, 2.1, 1.8, 44, 42), { dof: 6 }),
  SH('s13', 36.36, 39.08, 'fountain', 'night', [0.85, 1.42, 1.5], C(3.0, 2.65, -11, 8, 1.68, 1.6, 40, 37), { dof: 11 }),
  SH('s14', 39.08, 42.03, 'fountain', 'night', [-0.45, 1.38, 1.6], C(4.8, 4.3, -16, 10, 1.8, 1.65, 42, 40), { dof: 8 }),
  SH('s15', 42.03, 45.30, 'workshop', 'indoor', [0, 1.35, 0], C(7.4, 6.4, -20, 12, 2.3, 1.95, 44, 42), { dof: 6 }),
  SH('s16', 45.30, 48.02, 'workshop', 'indoor', [0.85, 1.42, 0.6], C(3.1, 2.75, 14, -6, 1.7, 1.6, 40, 38), { dof: 10 }),
  SH('s17', 48.02, 51.02, 'shop', 'night', [0, 1.6, -0.6], C(9.0, 7.8, -24, 12, 3.0, 2.4, 46, 44), { dof: 4 }),
  SH('s18', 51.02, 54.01, 'townhall', 'night', [0.2, 1.6, 0.6], C(7.8, 6.8, 18, -12, 2.6, 2.1, 45, 43), { dof: 5 }),
  SH('s19', 54.01, 57.01, 'townhall', 'night', [-0.5, 1.38, 1.4], C(5.4, 4.8, -18, 9, 1.9, 1.72, 43, 41), { dof: 8 }),
  SH('s20', 57.01, 60.29, 'townhall', 'night', [0.85, 1.42, 1.3], C(3.0, 2.65, 12, -8, 1.7, 1.6, 40, 37), { dof: 11 }),
  SH('s21', 60.29, 63.57, 'festival', 'fest', [0, 1.7, -0.4], C(11.4, 9.8, -28, 16, 4.8, 3.4, 48, 46), { dof: 3 }),
  SH('s22', 63.57, 66.56, 'festival', 'fest', [-0.2, 1.4, 1.2], C(7.0, 6.1, 20, -10, 2.2, 1.9, 44, 42), { dof: 6 }),
  SH('s23', 66.56, 69.56, 'festival', 'fest', [0.4, 1.45, 0.8], C(4.6, 4.0, -14, 10, 1.8, 1.66, 42, 40), { dof: 9 }),
  SH('s24', 69.56, 72.84, 'festival', 'fest', [0, 1.6, -0.8], C(9.6, 8.4, 24, -14, 3.2, 2.6, 46, 44), { dof: 4 }),
  SH('s25', 72.84, 75.84, 'festival', 'fest', [0.85, 1.42, 1.4], C(3.1, 2.75, -12, 7, 1.7, 1.6, 40, 38), { dof: 10 }),
  SH('s26', 75.84, 78.64, 'festival', 'fest', [-0.5, 1.9, 1.2], C(5.0, 4.6, -10, 14, 1.5, 2.3, 43, 41), { dof: 7 }),
  SH('s27', 78.64, 81.63, 'festival', 'fest', [-0.5, 1.4, 1.5], C(4.2, 3.7, 16, -9, 1.78, 1.66, 42, 40), { dof: 9 }),
  SH('s28', 81.63, 84.07, 'festival', 'fest', [0.85, 1.45, 1.4], C(2.9, 2.6, -13, 6, 1.7, 1.62, 40, 36), { dof: 11 }),
  SH('s29', 84.07, 87.06, 'festival', 'night', [0, 2.0, 0.6], C(8.6, 7.4, -20, 14, 2.0, 3.0, 46, 44), { dof: 4 }),
  SH('s30', 87.06, 90.31, 'festival', 'fest', [0.2, 1.55, 0.8], C(6.6, 5.8, 18, -11, 2.3, 2.0, 44, 42), { dof: 6 }),
  SH('s31', 90.31, 93.31, 'street', 'night', [0, 1.6, 0.6], C(9.8, 8.6, -26, 15, 4.0, 3.0, 47, 45), { dof: 3 }),
  SH('s32', 93.31, 96.31, 'street', 'night', [0.85, 1.42, 1.3], C(3.1, 2.75, 13, -6, 1.7, 1.6, 40, 38), { dof: 10 }),
  SH('s33', 96.31, 99.30, 'shop', 'night', [-0.45, 1.38, 1.5], C(4.9, 4.4, -17, 10, 1.82, 1.68, 42, 40), { dof: 8 }),
  SH('s34', 99.30, 102.30, 'street', 'night', [-0.1, 1.35, 1.6], C(5.8, 4.6, 12, -13, 2.0, 1.72, 44, 41), { dof: 7 }),
  SH('s35', 102.30, 105.37, 'street', 'night', [-0.1, 1.35, 1.6], C(4.6, 4.05, -14, 6, 1.72, 1.6, 41, 40), { dof: 8 }),
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const focusOf = (S) => [SETX[S.set] + S.focus[0], S.focus[1], S.focus[2]];
const easeFlight = (t) => { t = clamp(t); return t - 0.18 * Math.sin(t * Math.PI * 2) / (Math.PI * 2); };
function camRaw(S, f) {
  const t = easeFlight(clamp((f - S.a) / Math.max(1, S.b - S.a)));
  const F = focusOf(S), c = S.cam;
  const r = lerp(c.r[0], c.r[1], t), ang = lerp(c.ang[0], c.ang[1], t) * Math.PI / 180, h = lerp(c.h[0], c.h[1], t);
  const drift = Math.sin(f * 0.021) * 0.05, bob = Math.sin(f * 0.017 + 1.3) * 0.035;
  return { pos: [F[0] + Math.sin(ang) * r + drift, h + bob, F[2] + Math.cos(ang) * r],
    look: [F[0] + Math.sin(f * 0.013) * 0.04, F[1] + Math.sin(f * 0.019) * 0.02, F[2]],
    fov: lerp(c.fov[0], c.fov[1], t), roll: lerp((c.roll || [0, 0])[0], (c.roll || [0, 0])[1], t) + Math.sin(f * 0.015) * 0.7,
    shadowAt: F };
}
export const TRANS = 30;
export const transAt = (f) => {
  for (let i = 1; i < SHOTS.length; i++) {
    const S = SHOTS[i];
    if (f >= S.a - TRANS / 2 && f < S.a + TRANS / 2)
      return { prev: SHOTS[i - 1], cur: S, p: (f - (S.a - TRANS / 2)) / TRANS };
  }
  return null;
};
export const focusOfShot = (S) => focusOf(S);
export const flightCam = (tr, f) => {
  const { prev, cur, p } = tr;
  const A = camRaw(prev, cur.a - TRANS / 2), B = camRaw(cur, cur.a + TRANS / 2);
  const dist = Math.hypot(B.pos[0] - A.pos[0], B.pos[2] - A.pos[2]);
  const far = dist > 20;
  const ctrl = [(A.pos[0] + B.pos[0]) / 2,
    Math.max(A.pos[1], B.pos[1]) + (far ? 13 : 3.2),
    Math.max(A.pos[2], B.pos[2]) + (far ? 15 : 2.2)];
  const e = smooth(p), u = 1 - e;
  const pos = [0, 1, 2].map((i) => u * u * A.pos[i] + 2 * u * e * ctrl[i] + e * e * B.pos[i]);
  const FA = focusOf(prev), FB = focusOf(cur);
  const dir = (F) => { const v = [F[0] - pos[0], F[1] - pos[1], F[2] - pos[2]];
    const L = Math.hypot(...v) || 1; return v.map((x) => x / L); };
  const dA = dir(FA), dB = dir(FB), qq = smooth(clamp((p - 0.04) / 0.92));
  let d = dA.map((x, i) => x + (dB[i] - x) * qq);
  const DL = Math.hypot(...d) || 1; d = d.map((x) => x / DL);
  const look = pos.map((x, i) => x + d[i] * 12);
  return { pos, look, fov: lerp(A.fov, B.fov, e) + Math.sin(p * Math.PI) * (far ? 9 : 5),
    roll: lerp(A.roll, B.roll, e) + Math.sin(p * Math.PI) * 3.5 * Math.sign(B.pos[0] - A.pos[0] || 1),
    shadowAt: lerp3(FA, FB, e), flight: Math.sin(p * Math.PI) };
};
export const camAt = (f) => camRaw(shotAt(f), f);
export const dofFor = (S, C2) => { const F = focusOf(S);
  return { focus: Math.hypot(C2.pos[0] - F[0], C2.pos[1] - F[1], C2.pos[2] - F[2]), cinf: S.dof ?? 5, near: 1 }; };
export const dofAt = (f) => dofFor(shotAt(f), camAt(f));
export const worldFor = (S, f) => ({ shot: S.id, set: S.set, t: f / FPS,
  lt: (f - S.a) / FPS, k: clamp((f - S.a) / Math.max(1, S.b - S.a)) });
export const worldAt = (f) => worldFor(shotAt(f), f);

// ---------- cast bean-head ----------
const MILO = { hat: 'cap', hatCol: '#f2c14e', outfit: 'hoodie', top: '#159a8c', pants: '#7a5230', shoes: '#2b2b33' };
const NORA = { hat: 'hardhat', hatCol: '#f5c02e', outfit: 'vest', top: '#e8762b', pants: '#2e3a5c', shoes: '#333' };
const MAYOR = { hat: 'fedora', hatCol: '#5a3a6e', band: '#f2c14e', outfit: 'suit', top: '#6a4a7a', shirt: '#f6f3ee', tie: '#f2c14e', moustache: '#c8c2b8', shoes: '#2b2118' };
const EXTRAS = [
  { hairStyle: 'long', hair: '#4a2c1c', outfit: 'tee', top: '#e86a9a', pants: '#3b5b9a' },
  { hairStyle: 'bun', hair: '#1e1714', outfit: 'hoodie', top: '#7a5fd0', pants: '#333a4a' },
  { hat: 'straw', outfit: 'tee', top: '#f6f3ee', pants: '#8a6a42' },
  { hairStyle: 'curly', hair: '#241a14', outfit: 'overalls', top: '#f2b733', pants: '#5d86b8' },
  { hairStyle: 'spiky', hair: '#f2f0ea', outfit: 'suit', top: '#3a5a8c', shirt: '#f6f3ee', tie: '#b8282b' },
  { hairStyle: 'pigtails', hair: '#8a4a22', outfit: 'tee', top: '#3fa8d8', pants: '#e86a9a' },
  { hat: 'beanie', hatCol: '#3f8f6f', outfit: 'hoodie', top: '#c0453e', pants: '#2e3a5c' },
  { hat: 'cap', hatCol: '#2e5aa8', outfit: 'tee', top: '#f2f0ea', pants: '#3b3f52' },
  { hairStyle: 'long', hair: '#d8a84a', outfit: 'tee', top: '#b8282b', pants: '#24222a' },
  { hairStyle: 'hair', hair: '#6b4226', outfit: 'lab', shirt: '#8dbbe4' },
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
  const milo = (dx, dz, o = {}) => A.push(['milo', dx, dz, o]);
  const nora = (dx, dz, o = {}) => A.push(['nora', dx, dz, o]);
  const mayor = (dx, dz, o = {}) => A.push(['mayor', dx, dz, o]);
  const ex = (i, dx, dz, o = {}) => A.push(['ex' + i, dx, dz, o]);
  const crowd = (n, z0, sleepy = false) => { for (let i = 0; i < n; i++)
    ex(i % 10, -3.2 + i * (6.4 / Math.max(1, n - 1)), z0 - (i % 2) * 0.7,
      { expr: sleepy ? 'bored' : (i % 3 ? 'grin' : 'laugh'), L: sleepy ? 'hang' : gest(f, 'wave', 'hang', 0.18, i), R: sleepy ? 'hang' : 'up',
        tilt: sleepy ? 9 : 0, bob: sleepy ? Math.sin(f * 0.05 + i) * 0.012 : Math.abs(Math.sin(f * 0.24 + i * 1.3)) * 0.055, s: 0.94 }); };
  switch (S.id) {
    case 's0': milo(-0.5, 1.6, { expr: 'shock', R: 'up', L: 'mouth', blink: 0, look: 0.3 });
      nora(0.68, 1.15, { expr: 'shock', L: 'mouth', R: 'hang', s: 0.92, blink: lt > 0.55 && lt < 0.85 ? 1 : 0 }); break;
    case 's1': nora(0.72, 1.18, { expr: 'smirk', L: gest(f, 'point', 'hang', 0.2), R: 'hip', tilt: -5 });
      milo(-0.58, 0.9, { expr: 'nervous', L: 'mouth', R: 'hang', s: 0.9 }); break;
    case 's2': milo(-0.7, 1.3, { expr: 'shock', R: 'point', L: 'up', blink: 0 });
      nora(0.9, 0.9, { expr: 'shock', L: 'mouth', R: 'up', s: 0.94 }); crowd(5, -1.6); break;
    case 's3': milo(-0.45, 1.25, { expr: 'grin', R: 'holdUp', L: gest(f, 'hang', 'point', 0.14), look: 0.3 });
      nora(0.85, 0.8, { expr: 'think', L: 'chin', R: 'cross', look: -0.5 }); break;
    case 's4': nora(0.8, 0.85, { expr: 'smirk', L: gest(f, 'point', 'hang', 0.18), R: 'hip', tilt: 4 });
      milo(-0.85, 0.2, { expr: 'nervous', L: 'mouth', R: 'hang', s: 0.92 }); break;
    case 's5': milo(-0.5, 1.25, { expr: 'grin', R: 'holdUp', L: 'point', look: 0.25 });
      nora(0.9, 0.7, { expr: 'shock', L: 'mouth', s: 0.94 }); break;
    case 's6': nora(0.85, 0.9, { expr: 'bored', L: 'mouth', R: 'hip', tilt: 6 });
      milo(-0.8, 0.3, { expr: 'grin', R: 'holdUp', s: 0.92 }); break;
    case 's7': milo(-0.55, 1.1, { expr: 'grin', R: 'holdUp', L: gest(f, 'wave', 'point', 0.16) });
      ex(2, 0.75, 0.5, { expr: 'smile', L: 'hold', R: 'thumb', look: -0.4 }); break;
    case 's8': ex(2, 0.35, -0.2, { expr: 'smile', R: 'holdUp', L: 'wave' });
      milo(-1.15, 0.7, { expr: 'grin', R: 'point', L: 'hip', look: 0.5 }); nora(1.7, -0.5, { expr: 'think', L: 'chin', s: 0.94 }); break;
    case 's9': milo(-0.45, 1.1, { expr: 'grin', R: 'thumb', L: 'hip' });
      ex(2, 0.8, 0.5, { expr: 'laugh', L: 'up', R: 'up', bob: Math.abs(Math.sin(f * 0.26)) * 0.06 }); break;
    case 's10': nora(0.85, 1.6, { expr: 'smirk', L: gest(f, 'point', 'hang', 0.2), R: 'hip' });
      milo(-0.85, 0.9, { expr: 'smirk', R: 'holdUp', s: 0.92 }); break;
    case 's11': milo(-0.6, 1.9, { expr: 'grin', R: 'up', L: 'point' }); crowd(8, 2.05); break;
    case 's12': milo(-0.55, 1.5, { expr: 'grin', R: 'holdUp', L: gest(f, 'wave', 'hang', 0.18) });
      ex(4, 0.9, 0.8, { expr: 'grin', R: 'thumb', look: -0.4 }); ex(0, 1.9, 0.1, { expr: 'laugh', L: 'wave', s: 0.94 }); break;
    case 's13': nora(0.85, 1.5, { expr: 'shock', L: 'mouth', R: 'point', blink: 0 });
      milo(-0.85, 0.8, { expr: 'grin', R: 'holdUp', s: 0.92 }); break;
    case 's14': milo(-0.45, 1.6, { expr: 'wink', R: 'holdUp', L: 'hip', look: 0.2 });
      nora(0.9, 1.0, { expr: 'stern', L: 'cross', R: 'cross', s: 0.94 }); break;
    case 's15': milo(-0.9, 0.7, { expr: 'grin', R: gest(f, 'hold', 'point', 0.3), L: 'hold', look: 0.4 });
      ex(1, 0.2, 0.1, { expr: 'smile', R: 'holdUp', L: 'hold' }); ex(3, 1.25, -0.3, { expr: 'grin', L: 'hold', R: 'wave', s: 0.94 });
      ex(5, -1.95, -0.2, { expr: 'smile', R: 'holdUp', s: 0.94 }); break;
    case 's16': nora(0.85, 0.6, { expr: 'think', L: 'chin', R: 'hip', tilt: 5 });
      milo(-0.8, 0.0, { expr: 'bored', L: 'hang', R: 'hold', s: 0.92, tilt: 7 }); break;
    case 's17': milo(-0.7, 1.2, { expr: 'grin', R: 'up', L: 'point' }); crowd(6, -0.6); break;
    case 's18': mayor(0.15, 0.7, { expr: 'grin', R: 'point', L: 'wave', look: -0.3 });
      milo(-1.25, 1.1, { expr: 'shock', L: 'mouth', blink: 0 }); nora(1.55, 0.3, { expr: 'shock', L: 'mouth', s: 0.94 }); break;
    case 's19': milo(-0.5, 1.45, { expr: 'grin', R: 'holdUp', L: 'hip' });
      mayor(0.95, 0.8, { expr: 'laugh', L: 'up', R: 'up', s: 0.96 }); break;
    case 's20': nora(0.85, 1.3, { expr: 'nervous', L: 'mouth', R: 'cross', tilt: 5 });
      milo(-0.85, 0.7, { expr: 'grin', R: 'thumb', s: 0.92 }); break;
    case 's21': milo(-0.6, 1.5, { expr: 'grin', R: 'up', L: gest(f, 'wave', 'point', 0.16) }); crowd(9, 0.45); break;
    case 's22': milo(-0.5, 1.3, { expr: 'think', L: 'chin', R: 'hang', look: 0.4 }); crowd(7, 0.55, true); break;
    case 's23': nora(-0.75, 1.1, { expr: 'shock', L: 'point', R: 'mouth', blink: 0 });
      mayor(0.75, 0.6, { expr: 'bored', tilt: 11, L: 'hang', R: 'hang', bob: Math.sin(f * 0.06) * 0.015 }); break;
    case 's24': milo(-0.7, 1.3, { expr: 'nervous', L: 'mouth', R: 'hang' });
      ex(4, 0.6, -0.6, { expr: 'bored', tilt: 10, s: 0.96 }); ex(7, 1.7, -0.9, { expr: 'bored', tilt: -9, s: 0.94 });
      ex(0, -2.0, -0.7, { expr: 'bored', tilt: 8, s: 0.94 }); break;
    case 's25': nora(0.85, 1.4, { expr: 'stern', L: gest(f, 'point', 'hang', 0.18), R: 'hip' });
      milo(-0.85, 0.8, { expr: 'sad', L: 'hang', R: 'hang', tilt: 6, s: 0.94 }); break;
    case 's26': milo(-0.5, 1.3, { expr: 'shock', R: 'point', L: 'mouth', tilt: -8, blink: 0 });
      nora(0.95, 0.7, { expr: 'think', L: 'chin', s: 0.94 }); break;
    case 's27': milo(-0.5, 1.55, { expr: 'grin', R: 'holdUp', L: 'hang', blink: lt > 2.35 ? 1 : 0 });
      nora(0.95, 0.9, { expr: 'shock', L: 'mouth', s: 0.94 }); break;
    case 's28': nora(0.85, 1.4, { expr: 'shock', L: 'up', R: 'up', blink: 0 });
      milo(-0.85, 0.8, { expr: 'grin', R: 'hang', s: 0.92 }); break;
    case 's29': milo(-0.55, 1.4, { expr: 'grin', R: 'up', L: 'up', tilt: -6 }); crowd(8, 0.5); break;
    case 's30': mayor(0.1, 0.9, { expr: 'laugh', L: 'up', R: 'up' });
      milo(-1.3, 1.3, { expr: 'grin', R: 'thumb', look: 0.5 }); nora(1.55, 0.5, { expr: 'laugh', L: 'wave', s: 0.94 }); break;
    case 's31': milo(-0.55, 1.5, { expr: 'grin', R: 'up', L: gest(f, 'wave', 'point', 0.15) });
      nora(0.9, 1.0, { expr: 'laugh', L: 'up', R: 'up', s: 0.94 }); crowd(6, -0.8); break;
    case 's32': nora(0.85, 1.3, { expr: 'laugh', L: gest(f, 'wave', 'hang', 0.18), R: 'hip', tilt: -4 });
      milo(-0.85, 0.7, { expr: 'grin', R: 'thumb', s: 0.92 }); break;
    case 's33': milo(-0.45, 1.55, { expr: 'wink', R: 'holdUp', L: 'point', look: 0.2 });
      nora(0.95, 0.9, { expr: 'laugh', L: 'wave', s: 0.94 }); crowd(4, -1.0); break;
    case 's34': milo(-0.5, 1.6, { expr: 'grin', R: 'holdUp', L: gest(f, 'hang', 'wave', 0.12), look: 0.1 });
      nora(0.85, 1.15, { expr: 'laugh', L: 'up', R: 'up', s: 0.94, bob: Math.abs(Math.sin(f * 0.24)) * 0.06 }); break;
    case 's35': milo(-0.5, 1.6, { expr: 'wink', R: 'up', L: 'wave', look: 0.1 });
      nora(0.85, 1.15, { expr: 'laugh', L: 'wave', R: 'up', s: 0.94 }); break;
    default: milo(0, 1.2, { expr: 'grin', R: 'holdUp' });
  }
  return A;
}
const OUTFIT_OF = (kind) => kind === 'milo' ? MILO : kind === 'nora' ? NORA : kind === 'mayor' ? MAYOR
  : EXTRAS[+kind.slice(2) % EXTRAS.length];
const WHO_OF = (kind) => kind === 'milo' ? 'hero' : kind === 'nora' ? 'skeptic' : kind === 'mayor' ? 'mayor' : null;
export const actorsFor = (S, f, T) => castAt(S, f).map(([kind, dx, dz, o], i) =>
  actor(T, f, OUTFIT_OF(kind), WHO_OF(kind), S.set, dx, dz, { seed: 3 + i * 7, ...o }));

const HELD = { s3: ['glasses', 'milo'], s5: ['glasses', 'milo'], s6: ['glasses', 'milo'], s7: ['glasses', 'milo'],
  s8: ['glasses', 'ex2'], s9: ['bread', 'ex2'], s10: ['glasses', 'milo'], s12: ['glasses', 'milo'],
  s14: ['glasses', 'milo'], s15: ['brush', 'milo'], s17: ['glasses', 'milo'], s19: ['coin', 'milo'],
  s27: ['glasses', 'milo'], s33: ['glasses', 'milo'], s34: ['glasses', 'milo'] };
export const heldFor = (S, f) => { const h = HELD[S.id]; if (!h) return null;
  const cast = castAt(S, f).find(([kind]) => kind === h[1]); if (!cast) return null;
  const [, dx, dz, o] = cast;
  return { prop: h[0], x: SETX[S.set] + dx, z: dz, ground: o.ground ?? 0, s: o.s || 1, side: 1, hx: 0.30, hy: 1.28 }; };

const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
export const fxFor = (S, f, T) => {
  const X = SETX[S.set], out = [], lt = (f - S.a) / FPS;
  const sparkle = (n, cx, cy, cz, spread = 1.8) => { for (let i = 0; i < n; i++) {
    const t = ((f * 0.02 + i / n) % 1), a = i * 2.4 + f * 0.01;
    out.push(FX('star' + q(t, 1), (p) => T.fxStars(p, t), [X + cx + Math.cos(a) * spread, cy + Math.sin(t * 6.28) * 0.5, cz + Math.sin(a) * 0.7], 0.34)); } };
  if (['s5', 's7', 's14', 's17', 's33', 's34'].includes(S.id)) sparkle(5, 0, 2.2, 0.2);
  if (['s21', 's29', 's30', 's31', 's35'].includes(S.id)) {
    for (let i = 0; i < 12; i++) { const t = ((f * 0.008 + i / 12) % 1), cols = ['#e2453c', '#f2c14e', '#3fa8d8', '#4f9a5c'];
      out.push(FX('conf' + (i % 4), (p) => { p.poly([[260, 420], [340, 420], [340, 470], [260, 470]], cols[i % 4], 8); },
        [X - 2.8 + (i % 6) * 1.1, 3.8 - t * 3.5, 0.2 + (i % 3) * 0.8], 0.16, { roll: q(t * 9 + i, 1) })); } }
  if (S.id === 's23') { const t = q((f % 36) / 36, 2);
    out.push(FX('ring' + t, (p) => T.fxRing(p, t), [X + 0.75, 2.15, 0.8], 0.45)); }
  return out;
};
export const actorsAt = (f, T) => actorsFor(shotAt(f), f, T);
export const heldAt = (f) => heldFor(shotAt(f), f);
export const fxAt = (f, T) => fxFor(shotAt(f), f, T);
