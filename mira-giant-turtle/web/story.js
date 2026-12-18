// Video 495 mira-giant-turtle formula Gremozy + kamera/dunia referensi kecuali karakter
// 36 shot hard-cut slow-push, kota kapsul toy-like, TANPA MUSIK, caption Anton 0,00dtk.
export const FPS = 30, TOTAL = 3206;
export const SETX = { street: 0, school: 60, market: 120, rally: 180, home: 240, office: 300,
  clinic: 360, clinicout: 420, mansion: 480, sky: 540 };
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const smooth = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const lerp = (a, b, t) => a + (b - a) * t, lerp3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const q = (x, n = 2) => Math.round(x * 10 ** n) / 10 ** n;
export const WORDS = [["hero", 0.0, 0.207], ["hero", 0.207, 0.551], ["hero", 0.551, 0.827], ["hero", 0.827, 1.172], ["hero", 1.172, 1.31], ["hero", 1.31, 1.654], ["hero", 1.654, 2.137], ["hero", 2.137, 2.55], ["neighbor", 2.95, 3.294], ["neighbor", 3.294, 3.552], ["neighbor", 3.552, 3.982], ["neighbor", 3.982, 4.498], ["neighbor", 4.498, 4.927], ["neighbor", 4.927, 5.357], ["hero", 5.87, 6.407], ["hero", 6.407, 6.637], ["hero", 6.637, 7.097], ["hero", 7.097, 7.481], ["hero", 7.481, 7.865], ["hero", 7.865, 8.401], ["hero", 8.401, 8.708], ["hero", 8.79, 9.074], ["hero", 9.074, 9.572], ["hero", 9.572, 9.927], ["hero", 9.927, 10.141], ["hero", 10.141, 10.283], ["hero", 10.283, 10.852], ["hero", 10.852, 11.065], ["hero", 11.065, 11.349], ["hero", 11.349, 11.776], ["hero", 12.1, 12.371], ["hero", 12.371, 12.71], ["hero", 12.71, 12.913], ["hero", 12.913, 13.388], ["hero", 13.388, 13.659], ["hero", 13.659, 13.794], ["hero", 13.794, 13.998], ["hero", 13.998, 14.337], ["hero", 15.04, 15.315], ["hero", 15.315, 15.683], ["hero", 15.683, 16.05], ["hero", 16.05, 16.233], ["hero", 16.233, 16.509], ["hero", 16.509, 16.784], ["hero", 16.784, 17.151], ["hero", 17.96, 18.135], ["hero", 18.135, 18.252], ["hero", 18.252, 18.486], ["hero", 18.486, 18.778], ["hero", 18.778, 19.071], ["hero", 19.071, 19.48], ["hero", 19.48, 19.889], ["hero", 20.88, 21.277], ["hero", 21.277, 21.594], ["hero", 21.594, 21.832], ["hero", 21.832, 22.229], ["hero", 22.229, 22.705], ["hero", 22.705, 23.26], ["hero", 23.26, 23.577], ["hero", 23.577, 23.736], ["neighbor", 23.83, 24.449], ["neighbor", 24.449, 24.586], ["neighbor", 24.586, 24.861], ["neighbor", 24.861, 25.411], ["neighbor", 25.411, 25.824], ["neighbor", 25.824, 25.961], ["neighbor", 25.961, 26.58], ["hero", 26.75, 27.169], ["hero", 27.169, 27.448], ["hero", 27.448, 27.796], ["hero", 27.796, 28.145], ["hero", 28.145, 28.424], ["hero", 28.424, 28.913], ["hero", 28.913, 29.192], ["hero", 29.192, 29.61], ["hero", 29.7, 29.828], ["hero", 29.828, 30.084], ["hero", 30.084, 30.34], ["hero", 30.34, 30.723], ["hero", 30.723, 31.299], ["hero", 31.299, 31.619], ["hero", 31.619, 32.066], ["hero", 32.62, 32.933], ["hero", 32.933, 33.089], ["hero", 33.089, 33.402], ["hero", 33.402, 33.637], ["hero", 33.637, 34.107], ["hero", 34.107, 34.498], ["hero", 34.498, 35.046], ["hero", 35.046, 35.202], ["hero", 35.202, 35.672], ["neighbor", 35.93, 36.169], ["neighbor", 36.169, 36.566], ["neighbor", 36.566, 36.805], ["neighbor", 36.805, 37.043], ["neighbor", 37.043, 37.52], ["neighbor", 37.52, 37.997], ["neighbor", 37.997, 38.395], ["neighbor", 38.395, 38.713], ["hero", 38.87, 39.482], ["hero", 39.482, 39.712], ["hero", 39.712, 40.094], ["hero", 40.094, 40.554], ["hero", 40.554, 40.783], ["hero", 40.783, 41.242], ["hero", 41.242, 41.701], ["student", 41.79, 41.931], ["student", 41.931, 42.568], ["student", 42.568, 42.993], ["student", 42.993, 43.276], ["student", 43.276, 43.7], ["student", 43.7, 44.266], ["boss", 44.71, 45.397], ["boss", 45.397, 45.912], ["boss", 45.912, 46.514], ["boss", 46.514, 46.857], ["boss", 46.857, 47.201], ["boss", 47.201, 47.544], ["hero", 47.63, 47.822], ["hero", 47.822, 48.397], ["hero", 48.397, 48.589], ["hero", 48.589, 48.973], ["hero", 48.973, 49.357], ["hero", 49.357, 49.548], ["hero", 49.548, 49.804], ["hero", 49.804, 50.124], ["neighbor", 50.58, 50.884], ["neighbor", 50.884, 51.036], ["neighbor", 51.036, 51.416], ["neighbor", 51.416, 51.569], ["neighbor", 51.569, 51.873], ["neighbor", 51.873, 52.253], ["neighbor", 52.253, 52.481], ["neighbor", 52.481, 52.709], ["boss", 53.53, 54.149], ["boss", 54.149, 54.458], ["boss", 54.458, 54.844], ["boss", 54.844, 55.386], ["boss", 55.386, 55.849], ["boss", 55.849, 56.391], ["hero", 56.45, 56.584], ["hero", 56.584, 56.853], ["hero", 56.853, 57.122], ["hero", 57.122, 57.323], ["hero", 57.323, 57.726], ["hero", 57.726, 57.995], ["hero", 57.995, 58.398], ["hero", 59.37, 59.651], ["hero", 59.651, 59.861], ["hero", 59.861, 60.212], ["hero", 60.212, 60.492], ["hero", 60.492, 60.983], ["hero", 60.983, 61.474], ["hero", 61.474, 62.035], ["hero", 62.29, 62.425], ["hero", 62.425, 62.831], ["hero", 62.831, 63.035], ["hero", 63.035, 63.441], ["hero", 63.441, 63.711], ["hero", 63.711, 64.185], ["hero", 65.21, 65.355], ["hero", 65.355, 65.936], ["hero", 65.936, 66.153], ["hero", 66.153, 66.371], ["hero", 66.371, 66.807], ["hero", 66.807, 67.315], ["hero", 67.315, 67.46], ["hero", 67.46, 67.895], ["neighbor", 68.16, 68.309], ["neighbor", 68.309, 68.682], ["neighbor", 68.682, 68.98], ["neighbor", 68.98, 69.502], ["neighbor", 69.502, 69.726], ["neighbor", 69.726, 70.099], ["neighbor", 70.099, 70.397], ["hero", 71.08, 71.321], ["hero", 71.321, 71.883], ["hero", 71.883, 72.284], ["hero", 72.284, 72.525], ["hero", 72.525, 72.685], ["hero", 72.685, 72.926], ["hero", 72.926, 73.407], ["hero", 73.407, 74.05], ["hero", 74.05, 74.29], ["hero", 74.38, 74.539], ["hero", 74.539, 74.698], ["hero", 74.698, 75.097], ["hero", 75.097, 75.256], ["hero", 75.256, 76.052], ["hero", 76.052, 76.45], ["hero", 76.45, 76.848], ["hero", 76.848, 77.246], ["hero", 77.33, 77.545], ["hero", 77.545, 77.761], ["hero", 77.761, 78.12], ["hero", 78.12, 78.479], ["hero", 78.479, 78.766], ["hero", 78.766, 78.982], ["hero", 78.982, 79.484], ["hero", 80.25, 80.522], ["hero", 80.522, 80.862], ["hero", 80.862, 80.999], ["hero", 80.999, 81.339], ["hero", 81.339, 81.543], ["hero", 81.543, 81.951], ["hero", 81.951, 82.292], ["hero", 83.17, 83.703], ["hero", 83.703, 84.103], ["hero", 84.103, 84.436], ["hero", 84.436, 84.769], ["hero", 84.769, 85.169], ["hero", 85.169, 85.369], ["hero", 85.369, 85.835], ["hero", 85.835, 86.035], ["hero", 86.12, 86.327], ["hero", 86.327, 86.74], ["hero", 86.74, 87.153], ["hero", 87.153, 87.36], ["hero", 87.36, 87.567], ["hero", 87.567, 87.842], ["hero", 87.842, 88.255], ["hero", 88.255, 88.462], ["hero", 89.07, 89.365], ["hero", 89.365, 89.735], ["hero", 89.735, 89.882], ["hero", 89.882, 90.252], ["hero", 90.252, 90.916], ["hero", 90.916, 91.286], ["neighbor", 91.99, 92.311], ["neighbor", 92.311, 92.471], ["neighbor", 92.471, 92.873], ["neighbor", 92.873, 93.113], ["neighbor", 93.113, 93.595], ["neighbor", 93.595, 93.755], ["neighbor", 93.755, 94.156], ["boss", 94.91, 95.625], ["boss", 95.625, 96.072], ["boss", 96.072, 96.34], ["boss", 96.34, 96.787], ["boss", 96.787, 97.055], ["boss", 97.055, 97.77], ["hero", 97.83, 98.216], ["hero", 98.216, 98.448], ["hero", 98.448, 98.757], ["hero", 98.757, 99.143], ["hero", 99.143, 99.297], ["hero", 99.297, 99.683], ["hero", 99.683, 100.224], ["hero", 100.224, 100.687], ["hero", 100.77, 100.994], ["hero", 100.994, 101.218], ["hero", 101.218, 101.442], ["hero", 101.442, 101.966], ["hero", 101.966, 102.264], ["hero", 102.264, 102.563], ["hero", 102.563, 102.713], ["hero", 102.713, 102.937], ["hero", 103.72, 104.38], ["hero", 104.38, 104.674], ["hero", 104.674, 104.894], ["hero", 104.894, 105.261], ["hero", 105.261, 105.481], ["hero", 105.481, 105.775], ["hero", 105.775, 106.215], ["hero", 106.215, 106.582]];
const talkAt = (who, f) => { const t = f / FPS;
  for (const w of WORDS) { if (w[0] !== who) continue; if (t >= w[1] && t <= w[2]) return ((t - w[1]) * 9) % 1 < 0.55 ? 1 : 0.25; if (w[1] > t) break; }
  return 0; };
const blinkAt = (f, seed) => { const per = 41 + (seed * 17) % 29, ph = (f + seed * 13) % per; return ph < 3 ? 1 : 0; };
export const LIGHTS = {
  day:    { az: 135, el: 48, sky: '#c4d6f2', ground: '#8a8262', hemi: 0.98, sun: '#fff1dc', sunI: 2.2, fog: '#cadcf0', fogNear: 55, fogFar: 420, skyTop: '#3f80d4', skyHor: '#c3daf2', sat: 1.1, vig: 0.27, shadowExt: 15, rimI: 1.15, bounceI: 0.4 },
  golden: { az: 25, el: 20, sky: '#b8a8d8', ground: '#7a5c48', hemi: 0.92, sun: '#ffb46c', sunI: 2.45, fog: '#f0c49c', fogNear: 50, fogFar: 400, skyTop: '#6f7fc0', skyHor: '#ffc98e', sunDisc: '#fff0c8', sunSize: 0.0035, sat: 1.12, vig: 0.3, shadowExt: 15, rimI: 1.25, bounceI: 0.45 },
  indoor: { az: 120, el: 55, sky: '#ffe6c4', ground: '#8a6a4e', hemi: 1.02, sun: '#ffe2b8', sunI: 1.95, fog: '#e8d8bc', fogNear: 30, fogFar: 220, skyTop: '#8a6a4e', skyHor: '#e8d0a8', sat: 1.08, vig: 0.32, shadowExt: 11, rimI: 0.95, bounceI: 0.55 },
  clinic: { az: 120, el: 55, sky: '#e8f4ff', ground: '#9ab8c8', hemi: 0.8, sun: '#ffffff', sunI: 1.5, fog: '#dceef8', fogNear: 30, fogFar: 220, skyTop: '#7ab8d8', skyHor: '#e8f4fa', sat: 1.08, vig: 0.26, shadowExt: 11, rimI: 1.0, bounceI: 0.5 },
  night:  { az: 200, el: 38, sky: '#5a6aa8', ground: '#3c3450', hemi: 1.08, sun: '#b8c8ff', sunI: 1.85, fog: '#3a4470', fogNear: 35, fogFar: 300, skyTop: '#1c2450', skyHor: '#5a5a94', sat: 1.14, vig: 0.3, shadowExt: 14, rimI: 1.3, rim: '#ff9ad5', bounceI: 0.35, bounce: '#ff8a5c' },
};
const _hexLerp = (a, b, t) => { const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const ch = (sh) => Math.round(((pa >> sh) & 255) + (((pb >> sh) & 255) - ((pa >> sh) & 255)) * t);
  return '#' + [16, 8, 0].map((sh) => ch(sh).toString(16).padStart(2, '0')).join(''); };
export const lightFor = (S, f = 99999) => { const cur = { ...LIGHTS[S.light] };
  const i = SHOTS.indexOf(S); if (i <= 0 || f - S.a >= 5) return cur;
  const prev = LIGHTS[SHOTS[i - 1].light], t = smooth((f - S.a + 1) / 5), out = { ...cur };
  for (const k of Object.keys(cur)) { if (typeof cur[k] === 'number' && typeof prev[k] === 'number') out[k] = lerp(prev[k], cur[k], t);
    else if (typeof cur[k] === 'string' && cur[k][0] === '#' && prev[k] && prev[k][0] === '#') out[k] = _hexLerp(prev[k], cur[k], t); }
  return out; };
const SH = (id, a, b, set, light, focus, cam, extra = {}) => ({ id, a: Math.round(a * FPS), b: Math.round(b * FPS) - 1, set, light, focus, cam, ...extra });
export const SHOTS = [
  SH('hook',0.00,2.88,'street','golden',[0,1.65,0.45],{r:[5.0,4.8],ang:[-9,-6],h:[1.55,1.6],fov:[43,42]}),
  SH('hook2',2.95,5.80,'street','golden',[0,1.45,0.45],{r:[5.5,5.25],ang:[7,4],h:[1.75,1.7],fov:[44,43]}),
  SH('twist',5.87,8.72,'street','golden',[0,1.7,-0.6],{r:[9.7,9.3],ang:[-5,-2],h:[4.6,4.4],fov:[48,47]}),
  SH('hats',8.79,12.03,'street','day',[0,1.9,-0.4],{r:[8.3,8.0],ang:[-7,-4],h:[2.8,2.7],fov:[47,46]}),
  SH('library',12.10,14.97,'street','day',[0,1.85,-0.3],{r:[7.9,7.6],ang:[10,7],h:[2.5,2.4],fov:[46,45]}),
  SH('milo',15.04,17.89,'street','day',[0,1.45,0.45],{r:[5.5,5.25],ang:[7,4],h:[1.75,1.7],fov:[44,43]}),
  SH('tiny',17.96,20.81,'street','golden',[-0.2,1.55,0.5],{r:[3.55,3.38],ang:[5,3],h:[1.62,1.6],fov:[42,41]}),
  SH('market',20.88,23.76,'market','day',[0,1.5,-0.2],{r:[6.9,6.65],ang:[1,-1],h:[1.95,1.9],fov:[45,44]}),
  SH('market2',23.83,26.68,'market','day',[0.2,1.45,0.3],{r:[5.3,5.05],ang:[-13,-10],h:[1.85,1.8],fov:[44,43]}),
  SH('soup',26.75,29.63,'home','indoor',[0,1.5,-0.2],{r:[6.9,6.65],ang:[1,-1],h:[1.95,1.9],fov:[45,44]}),
  SH('soup',29.70,32.55,'home','indoor',[0.2,1.45,0.3],{r:[5.3,5.05],ang:[-13,-10],h:[1.85,1.8],fov:[44,43]}),
  SH('queue',32.62,35.86,'clinicout','golden',[0,1.9,-0.4],{r:[8.3,8.0],ang:[-7,-4],h:[2.8,2.7],fov:[47,46]}),
  SH('queue2',35.93,38.80,'clinicout','golden',[0,1.45,0.45],{r:[5.5,5.25],ang:[7,4],h:[1.75,1.7],fov:[44,43]}),
  SH('school',38.87,41.72,'school','indoor',[0,1.5,-0.2],{r:[6.9,6.65],ang:[1,-1],h:[1.95,1.9],fov:[45,44]}),
  SH('school2',41.79,44.64,'school','indoor',[0.2,1.45,0.3],{r:[5.3,5.05],ang:[-13,-10],h:[1.85,1.8],fov:[44,43]}),
  SH('rally',44.71,47.56,'rally','day',[0,1.85,-0.3],{r:[7.9,7.6],ang:[10,7],h:[2.5,2.4],fov:[46,45]}),
  SH('library2',47.63,50.51,'street','golden',[-0.2,1.55,0.5],{r:[3.55,3.38],ang:[5,3],h:[1.62,1.6],fov:[42,41]}),
  SH('broke',50.58,53.46,'street','golden',[0,1.45,0.45],{r:[5.5,5.25],ang:[7,4],h:[1.75,1.7],fov:[44,43]}),
  SH('office',53.53,56.38,'office','indoor',[0,1.5,-0.2],{r:[6.9,6.65],ang:[1,-1],h:[1.95,1.9],fov:[45,44]}),
  SH('fired',56.45,59.30,'office','indoor',[0.2,1.45,0.3],{r:[5.3,5.05],ang:[-13,-10],h:[1.85,1.8],fov:[44,43]}),
  SH('idea',59.37,62.22,'street','day',[0,1.7,-0.6],{r:[9.7,9.3],ang:[-5,-2],h:[4.6,4.4],fov:[48,47]}),
  SH('clinic',62.29,65.14,'clinic','clinic',[0,1.5,-0.2],{r:[6.9,6.65],ang:[1,-1],h:[1.95,1.9],fov:[45,44]}),
  SH('machine',65.21,68.09,'clinic','clinic',[0,1.45,0.45],{r:[5.5,5.25],ang:[7,4],h:[1.75,1.7],fov:[44,43]}),
  SH('patient',68.16,71.01,'clinic','clinic',[-0.2,1.55,0.5],{r:[3.55,3.38],ang:[5,3],h:[1.62,1.6],fov:[42,41]}),
  SH('result',71.08,74.31,'clinic','clinic',[0.2,1.45,0.3],{r:[5.3,5.05],ang:[-13,-10],h:[1.85,1.8],fov:[44,43]}),
  SH('rich',74.38,77.26,'mansion','golden',[0,1.9,-0.4],{r:[8.3,8.0],ang:[-7,-4],h:[2.8,2.7],fov:[47,46]}),
  SH('lonely',77.33,80.18,'mansion','day',[-0.2,1.55,0.5],{r:[3.55,3.38],ang:[5,3],h:[1.62,1.6],fov:[42,41]}),
  SH('rich2',80.25,83.10,'clinic','clinic',[0,1.45,0.45],{r:[5.5,5.25],ang:[7,4],h:[1.75,1.7],fov:[44,43]}),
  SH('rich3',83.17,86.05,'clinic','clinic',[0,1.5,-0.2],{r:[6.9,6.65],ang:[1,-1],h:[1.95,1.9],fov:[45,44]}),
  SH('wings',86.12,89.00,'clinic','clinic',[0,1.85,-0.3],{r:[7.9,7.6],ang:[10,7],h:[2.5,2.4],fov:[46,45]}),
  SH('fine',89.07,91.92,'clinic','clinic',[-0.2,1.55,0.5],{r:[3.55,3.38],ang:[5,3],h:[1.62,1.6],fov:[42,41]}),
  SH('soup',91.99,94.84,'home','indoor',[0,1.45,0.45],{r:[5.5,5.25],ang:[7,4],h:[1.75,1.7],fov:[44,43]}),
  SH('laugh',94.91,97.76,'home','indoor',[0,1.5,-0.2],{r:[6.9,6.65],ang:[1,-1],h:[1.95,1.9],fov:[45,44]}),
  SH('callback',97.83,100.70,'street','golden',[0,1.65,0.45],{r:[5.0,4.8],ang:[-9,-6],h:[1.55,1.6],fov:[43,42]}),
  SH('library',100.77,103.65,'street','day',[0.2,1.45,0.3],{r:[5.3,5.05],ang:[-13,-10],h:[1.85,1.8],fov:[44,43]}),
  SH('cta',103.72,106.60,'street','day',[0,1.45,0.45],{r:[5.5,5.25],ang:[7,4],h:[1.75,1.7],fov:[44,43]})
];
export const shotAt = (f) => { let prev = SHOTS[0]; for (const s of SHOTS) { if (f >= s.a && f <= s.b) return s; if (s.b < f) prev = s; } return prev; };
const focusOf = (S) => [SETX[S.set] + S.focus[0], S.focus[1], S.focus[2]];
function camRaw(S, f) {
  const t = smooth(clamp((f - S.a) / Math.max(1, S.b - S.a)));
  const F = focusOf(S), c = S.cam;
  const r = lerp(c.r[0], c.r[1], t), ang = lerp(c.ang[0], c.ang[1], t) * Math.PI / 180, h = lerp(c.h[0], c.h[1], t);
  const drift = Math.sin(f * 0.021) * 0.015, bob = Math.sin(f * 0.017 + 1.3) * 0.010;
  return { pos: [F[0] + Math.sin(ang) * r + drift, h + bob, F[2] + Math.cos(ang) * r],
    look: [F[0] + Math.sin(f * 0.013) * 0.04, F[1] + Math.sin(f * 0.019) * 0.02, F[2]],
    fov: lerp(c.fov[0], c.fov[1], t), roll: lerp((c.roll || [0, 0])[0], (c.roll || [0, 0])[1], t) + Math.sin(f * 0.015) * 0.15,
    shadowAt: F };
}
export const camAt = (f) => {
  const S = shotAt(f), i = SHOTS.indexOf(S), c = camRaw(S, f);
  const TRANS = 2; // QA perketat 15Des: whip-orbit pelan di tempat set baru, tanpa terbang ruang kosong/nembus dinding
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
const MILO = { hat: 'cap', hatCol: '#ffd94e', outfit: 'hoodie', top: '#159a8c', pants: '#24365e', shoes: '#e2453c' };
const MILO_DOC = { hat: 'cap', hatCol: '#ffd94e', outfit: 'hoodie', top: '#159a8c', pants: '#24365e', shoes: '#e2453c' };
const NEIGH = { hat: 'cap', hatCol: '#e2453c', outfit: 'tee', top: '#e86a9a', pants: '#24365e', shoes: '#333' };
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
        R: i % 2 ? 'wave' : 'hang', L: i % 3 ? 'hang' : 'mouth', bob: Math.abs(Math.sin(f * 0.16 + i * 1.7)) * 0.045 });
  };
  switch (S.id) {
    case 'hook': milo(-0.38, 1.05, { walk: (f % 36) / 36, expr: 'shock', s: 1.12, R: 'point', L: 'hip', blinkact: true, blink: 0 });
      neigh(0.68, 0.45, { expr: 'nervous', ear: 0.35, L: 'mouth', R: 'holdUp', look: -0.4 }); break;
    case 'hook2': milo(-0.75, 0.7, { walk: (f % 36) / 36, expr: 'grin', R: gest(f, 'point', 'up', 0.14), L: 'hip', blinkact: true });
      neigh(0.85, 0.3, { expr: 'shock', ear: 0.35, L: 'mouth', R: 'mouth', blink: 0 }); ex(2, 2.1, -0.7, { ear: 0.35 }); break;
    case 'twist': neigh(0.45, 0.5, { expr: 'shock', ear: 0.35, L: 'up', R: 'up', blink: 0, bob: Math.abs(Math.sin(f * 0.3)) * 0.06 });
      milo(-1.15, 0.1, { expr: 'laugh', R: 'point', L: 'hip', look: 0.6 }); break;
    case 'because': milo(-0.7, 0.5, { walk: (f % 36) / 36, expr: 'smirk', R: 'point', L: 'hip', look: 0.3 });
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
    case 'clinic': doc(-0.5, 0.35, { walk: (f % 36) / 36, expr: 'grin', R: gest(f, 'wave', 'point', 0.16), L: 'hip', blinkact: true });
      neigh(0.95, -0.15, { expr: 'nervous', ear: 0.35, L: 'mouth' }); ex(2, 2.35, -0.8, { ear: 0.35 }); ex(6, -2.5, -0.8, { ear: 0.35 }); break;
    case 'machine': doc(-0.8, 0.3, { walk: (f % 36) / 36, expr: 'grin', R: 'point', L: 'holdUp', look: 0.5 });
      neigh(0.85, -0.1, { expr: 'nervous', ear: 0.35, pose: 'sit', ground: 0.78, L: 'hang', R: 'hang', bob: 0 }); break;
    case 'patient': neigh(0.55, 0.3, { expr: 'nervous', ear: 0.35, L: 'mouth', R: 'point', look: -0.5 });
      doc(-0.8, 0.45, { expr: 'smile', R: 'thumb', L: 'hip', look: 0.5 }); break;
    case 'result': neigh(0.45, 0.35, { expr: 'shock', ear: 0.35, L: 'mouth', R: 'mouth', blink: 0,
        bob: Math.abs(Math.sin(f * 0.28)) * 0.06 });
      doc(-0.85, 0.4, { expr: 'grin', R: 'thumb', L: 'hip', look: 0.5 }); break;
    case 'queue': doc(-0.5, 0.9, { expr: 'grin', R: 'wave', L: 'hip' }); crowd(8, -0.5, 10.5, 2.1); break;
    case 'queue2': doc(0, 1.0, { walk: (f % 36) / 36, expr: 'laugh', R: 'up', L: 'up', bob: Math.abs(Math.sin(f * 0.24)) * 0.06 }); crowd(9, -0.7, 12.5, 2.2); break;
    case 'rich': milo(-0.6, 0.75, { expr: 'grin', R: 'up', L: 'point', bob: Math.abs(Math.sin(f * 0.22)) * 0.05 });
      neigh(1.35, 0.1, { expr: 'shock', ear: 0.35, L: 'mouth', R: 'wave' }); ex(2, -2.7, -0.6, { ear: 0.35 }); ex(5, 3.1, -0.7, { ear: 0.35 }); break;
    case 'rich2': boss(0.6, 0.25, { expr: 'nervous', ear: 0.35, L: 'mouth', R: 'hang', tilt: 5, look: -0.5 });
      doc(-1.05, 0.45, { expr: 'smirk', L: 'cross', R: 'cross', look: 0.5 }); break;
    case 'rich3': doc(-0.7, 0.4, { walk: (f % 36) / 36, expr: 'grin', R: 'holdUp', L: 'hip', look: 0.4 });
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
    case 'fly': boss(lerp(-1.6, 0.6, smooth(k)), 0.3, { expr: 'smile', ear: 0.35, earFlap: 0,
        ground: 0, L: 'up', R: 'up', bob: 0, roll: Math.sin(f * 0.08) * 0.08, s: 1.12 }); break;
    case 'laugh': neigh(0.72, 0.35, { expr: 'smile', R: 'point', L: 'hip', look: -0.5 }); boss(-0.55, 0.3, { expr: 'smile', ear: 0.35, earFlap: 0, ground: 0,
        L: 'up', R: 'wave', bob: 0, s: 1.22 }); break;
    case 'callback': { const down = smooth(clamp(k / 0.85));
      doc(-0.55, 0.85, { expr: 'laugh', ear: 0.35, earFlap: 0, ground: 0, blinkact: true,
        L: 'up', R: 'point', bob: 0, s: 1.1 });
      neigh(0.95, 0.4, { expr: 'shock', ear: 0.35, L: 'mouth', R: 'holdUp', blink: 0 }); break; }
    case 'cta': doc(-0.55, 0.8, { walk: (f % 36) / 36, expr: 'wink', ear: 0.35, earFlap: 0, ground: 0, R: 'wave', L: 'thumb', s: 1.1 });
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
const HELD = { rich3: ['gearheld','doc','R','holdUp'], rich2: ['gearheld','doc','R','point'], school: ['homework','student','R','holdUp'] };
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
