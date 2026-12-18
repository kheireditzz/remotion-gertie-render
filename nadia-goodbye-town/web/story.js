// Video 505 nadia-goodbye-town formula Gremozy + kamera/dunia referensi kecuali karakter
// 36 shot hard-cut slow-push, kota kapsul toy-like, TANPA MUSIK, caption Anton 0,00dtk.
export const FPS = 30, TOTAL = 3171;
export const SETX = { street: 0, school: 60, market: 120, rally: 180, home: 240, office: 300,
  clinic: 360, clinicout: 420, mansion: 480, sky: 540 };
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const smooth = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const lerp = (a, b, t) => a + (b - a) * t, lerp3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const q = (x, n = 2) => Math.round(x * 10 ** n) / 10 ** n;
export const WORDS = [["hero", 0.0, 0.164], ["hero", 0.164, 0.411], ["hero", 0.411, 0.74], ["hero", 0.74, 1.233], ["hero", 1.233, 1.48], ["hero", 1.48, 1.726], ["hero", 1.726, 2.302], ["neighbor", 2.92, 3.295], ["neighbor", 3.295, 3.445], ["neighbor", 3.445, 3.745], ["neighbor", 3.745, 4.27], ["neighbor", 4.27, 4.494], ["neighbor", 4.494, 4.944], ["neighbor", 4.944, 5.244], ["hero", 5.84, 6.294], ["hero", 6.294, 6.749], ["hero", 6.749, 7.333], ["hero", 7.333, 7.852], ["hero", 7.852, 7.982], ["hero", 7.982, 8.177], ["hero", 8.177, 8.437], ["hero", 8.437, 8.696], ["hero", 8.79, 9.076], ["hero", 9.076, 9.577], ["hero", 9.577, 9.934], ["hero", 9.934, 10.149], ["hero", 10.149, 10.363], ["hero", 10.363, 10.935], ["hero", 10.935, 11.364], ["hero", 11.364, 11.651], ["hero", 11.74, 11.974], ["hero", 11.974, 12.267], ["hero", 12.267, 12.443], ["hero", 12.443, 12.678], ["hero", 12.678, 13.029], ["hero", 13.029, 13.205], ["hero", 13.205, 13.557], ["hero", 13.557, 13.967], ["hero", 14.68, 14.963], ["hero", 14.963, 15.435], ["hero", 15.435, 15.812], ["hero", 15.812, 16.001], ["hero", 16.001, 16.379], ["hero", 16.379, 16.662], ["hero", 16.662, 17.039], ["hero", 17.6, 17.833], ["hero", 17.833, 17.988], ["hero", 17.988, 18.299], ["hero", 18.299, 18.687], ["hero", 18.687, 18.997], ["hero", 18.997, 19.308], ["hero", 19.308, 19.54], ["hero", 19.54, 19.851], ["hero", 20.55, 20.989], ["hero", 20.989, 21.341], ["hero", 21.341, 21.868], ["hero", 21.868, 22.22], ["hero", 22.22, 22.571], ["hero", 22.571, 22.923], ["hero", 22.923, 23.274], ["neighbor", 23.47, 23.629], ["neighbor", 23.629, 23.946], ["neighbor", 23.946, 24.502], ["neighbor", 24.502, 24.661], ["neighbor", 24.661, 24.899], ["neighbor", 24.899, 25.296], ["neighbor", 25.296, 25.693], ["hero", 26.39, 26.795], ["hero", 26.795, 27.065], ["hero", 27.065, 27.673], ["hero", 27.673, 28.28], ["hero", 28.28, 28.686], ["hero", 28.686, 28.956], ["hero", 28.956, 29.226], ["hero", 29.31, 29.62], ["hero", 29.62, 29.991], ["hero", 29.991, 30.177], ["hero", 30.177, 30.424], ["hero", 30.424, 30.858], ["hero", 30.858, 31.105], ["hero", 31.105, 31.539], ["hero", 32.23, 32.539], ["hero", 32.539, 32.693], ["hero", 32.693, 33.002], ["hero", 33.002, 33.233], ["hero", 33.233, 33.85], ["hero", 33.85, 34.467], ["hero", 34.467, 34.776], ["hero", 34.776, 35.085], ["neighbor", 35.18, 35.677], ["neighbor", 35.677, 36.174], ["neighbor", 36.174, 36.387], ["neighbor", 36.387, 36.671], ["neighbor", 36.671, 36.955], ["neighbor", 36.955, 37.239], ["neighbor", 37.239, 37.736], ["hero", 38.1, 38.682], ["hero", 38.682, 39.046], ["hero", 39.046, 39.483], ["hero", 39.483, 39.774], ["hero", 39.774, 40.065], ["hero", 40.065, 40.21], ["hero", 40.21, 40.429], ["hero", 40.429, 40.72], ["student", 41.05, 41.295], ["student", 41.295, 41.541], ["student", 41.541, 41.95], ["student", 41.95, 42.195], ["student", 42.195, 42.359], ["student", 42.359, 42.849], ["student", 42.849, 43.176], ["boss", 43.97, 44.543], ["boss", 44.543, 45.117], ["boss", 45.117, 45.547], ["boss", 45.547, 45.905], ["boss", 45.905, 46.263], ["boss", 46.263, 46.837], ["hero", 46.89, 47.081], ["hero", 47.081, 47.655], ["hero", 47.655, 47.783], ["hero", 47.783, 48.102], ["hero", 48.102, 48.421], ["hero", 48.421, 48.676], ["hero", 48.676, 49.123], ["hero", 49.123, 49.633], ["neighbor", 49.83, 50.26], ["neighbor", 50.26, 50.948], ["neighbor", 50.948, 51.464], ["neighbor", 51.464, 51.636], ["neighbor", 51.636, 51.893], ["neighbor", 51.893, 52.237], ["neighbor", 52.237, 52.667], ["boss", 52.75, 53.286], ["boss", 53.286, 53.553], ["boss", 53.553, 53.911], ["boss", 53.911, 54.268], ["boss", 54.268, 54.893], ["boss", 54.893, 55.607], ["hero", 55.67, 55.792], ["hero", 55.792, 56.037], ["hero", 56.037, 56.281], ["hero", 56.281, 56.465], ["hero", 56.465, 56.771], ["hero", 56.771, 57.199], ["hero", 57.199, 57.627], ["hero", 57.627, 58.055], ["hero", 58.62, 58.909], ["hero", 58.909, 59.127], ["hero", 59.127, 59.488], ["hero", 59.488, 59.85], ["hero", 59.85, 60.14], ["hero", 60.14, 60.646], ["hero", 60.646, 60.791], ["hero", 61.54, 61.666], ["hero", 61.666, 62.043], ["hero", 62.043, 62.232], ["hero", 62.232, 62.609], ["hero", 62.609, 62.86], ["hero", 62.86, 63.301], ["hero", 63.301, 63.804], ["hero", 64.46, 64.6], ["hero", 64.6, 65.158], ["hero", 65.158, 65.578], ["hero", 65.578, 65.787], ["hero", 65.787, 66.346], ["hero", 66.346, 66.765], ["hero", 66.765, 66.905], ["hero", 66.905, 67.184], ["neighbor", 67.41, 67.554], ["neighbor", 67.554, 67.698], ["neighbor", 67.698, 68.059], ["neighbor", 68.059, 68.563], ["neighbor", 68.563, 68.923], ["neighbor", 68.923, 69.212], ["neighbor", 69.212, 69.5], ["hero", 70.33, 70.541], ["hero", 70.541, 70.823], ["hero", 70.823, 71.317], ["hero", 71.317, 71.669], ["hero", 71.669, 71.881], ["hero", 71.881, 72.163], ["hero", 72.163, 72.586], ["hero", 72.586, 72.797], ["hero", 73.28, 73.41], ["hero", 73.41, 73.539], ["hero", 73.539, 73.863], ["hero", 73.863, 73.993], ["hero", 73.993, 74.641], ["hero", 74.641, 75.224], ["hero", 75.224, 75.807], ["hero", 75.807, 76.131], ["hero", 76.22, 76.405], ["hero", 76.405, 76.59], ["hero", 76.59, 76.898], ["hero", 76.898, 77.453], ["hero", 77.453, 77.638], ["hero", 77.638, 77.823], ["hero", 77.823, 78.255], ["hero", 79.14, 79.436], ["hero", 79.436, 79.806], ["hero", 79.806, 79.953], ["hero", 79.953, 80.323], ["hero", 80.323, 80.545], ["hero", 80.545, 81.063], ["hero", 81.063, 81.359], ["hero", 82.06, 82.558], ["hero", 82.558, 82.807], ["hero", 82.807, 82.994], ["hero", 82.994, 83.181], ["hero", 83.181, 83.492], ["hero", 83.492, 83.99], ["hero", 84.98, 85.187], ["hero", 85.187, 85.463], ["hero", 85.463, 85.876], ["hero", 85.876, 86.083], ["hero", 86.083, 86.29], ["hero", 86.29, 86.635], ["hero", 86.635, 87.049], ["hero", 87.049, 87.255], ["hero", 87.93, 88.257], ["hero", 88.257, 88.42], ["hero", 88.42, 88.747], ["hero", 88.747, 88.992], ["hero", 88.992, 89.319], ["hero", 89.319, 89.564], ["hero", 89.564, 90.135], ["hero", 90.135, 90.462], ["neighbor", 90.88, 91.286], ["neighbor", 91.286, 91.448], ["neighbor", 91.448, 91.854], ["neighbor", 91.854, 92.34], ["neighbor", 92.34, 92.99], ["neighbor", 92.99, 93.152], ["neighbor", 93.152, 93.476], ["boss", 93.8, 94.514], ["boss", 94.514, 94.961], ["boss", 94.961, 95.229], ["boss", 95.229, 95.675], ["boss", 95.675, 95.943], ["boss", 95.943, 96.658], ["hero", 96.72, 97.13], ["hero", 97.13, 97.621], ["hero", 97.621, 97.867], ["hero", 97.867, 98.113], ["hero", 98.113, 98.686], ["hero", 98.686, 99.014], ["hero", 99.64, 99.794], ["hero", 99.794, 99.948], ["hero", 99.948, 100.256], ["hero", 100.256, 100.487], ["hero", 100.487, 100.718], ["hero", 100.718, 100.949], ["hero", 100.949, 101.335], ["hero", 102.56, 103.205], ["hero", 103.205, 103.491], ["hero", 103.491, 103.706], ["hero", 103.706, 104.065], ["hero", 104.065, 104.28], ["hero", 104.28, 104.566], ["hero", 104.566, 105.068], ["hero", 105.068, 105.426]];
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
  SH('hook',0.00,2.85,'street','day',[0,1.65,0.45],{r:[5.0,4.8],ang:[-9,-6],h:[1.55,1.6],fov:[43,42]}),
  SH('hook2',2.92,5.77,'street','day',[0,1.45,0.45],{r:[5.5,5.25],ang:[7,4],h:[1.75,1.7],fov:[44,43]}),
  SH('twist',5.84,8.72,'street','day',[0,1.7,-0.6],{r:[9.7,9.3],ang:[-5,-2],h:[4.6,4.4],fov:[48,47]}),
  SH('hats',8.79,11.67,'street','day',[0,1.9,-0.4],{r:[8.3,8.0],ang:[-7,-4],h:[2.8,2.7],fov:[47,46]}),
  SH('library',11.74,14.61,'street','day',[0,1.85,-0.3],{r:[7.9,7.6],ang:[10,7],h:[2.5,2.4],fov:[46,45]}),
  SH('milo',14.68,17.53,'street','day',[0,1.45,0.45],{r:[5.5,5.25],ang:[7,4],h:[1.75,1.7],fov:[44,43]}),
  SH('tiny',17.60,20.48,'street','day',[-0.2,1.55,0.5],{r:[3.55,3.38],ang:[5,3],h:[1.62,1.6],fov:[42,41]}),
  SH('market',20.55,23.40,'market','day',[0,1.5,-0.2],{r:[6.9,6.65],ang:[1,-1],h:[1.95,1.9],fov:[45,44]}),
  SH('market2',23.47,26.32,'market','day',[0.2,1.45,0.3],{r:[5.3,5.05],ang:[-13,-10],h:[1.85,1.8],fov:[44,43]}),
  SH('soup',26.39,29.24,'home','indoor',[0,1.5,-0.2],{r:[6.9,6.65],ang:[1,-1],h:[1.95,1.9],fov:[45,44]}),
  SH('soup',29.31,32.16,'home','indoor',[0.2,1.45,0.3],{r:[5.3,5.05],ang:[-13,-10],h:[1.85,1.8],fov:[44,43]}),
  SH('queue',32.23,35.11,'clinicout','day',[0,1.9,-0.4],{r:[8.3,8.0],ang:[-7,-4],h:[2.8,2.7],fov:[47,46]}),
  SH('queue2',35.18,38.03,'clinicout','day',[0,1.45,0.45],{r:[5.5,5.25],ang:[7,4],h:[1.75,1.7],fov:[44,43]}),
  SH('school',38.10,40.98,'school','indoor',[0,1.5,-0.2],{r:[6.9,6.65],ang:[1,-1],h:[1.95,1.9],fov:[45,44]}),
  SH('school2',41.05,43.90,'school','indoor',[0.2,1.45,0.3],{r:[5.3,5.05],ang:[-13,-10],h:[1.85,1.8],fov:[44,43]}),
  SH('rally',43.97,46.82,'rally','day',[0,1.85,-0.3],{r:[7.9,7.6],ang:[10,7],h:[2.5,2.4],fov:[46,45]}),
  SH('library2',46.89,49.76,'street','day',[-0.2,1.55,0.5],{r:[3.55,3.38],ang:[5,3],h:[1.62,1.6],fov:[42,41]}),
  SH('broke',49.83,52.68,'street','day',[0,1.45,0.45],{r:[5.5,5.25],ang:[7,4],h:[1.75,1.7],fov:[44,43]}),
  SH('office',52.75,55.60,'office','indoor',[0,1.5,-0.2],{r:[6.9,6.65],ang:[1,-1],h:[1.95,1.9],fov:[45,44]}),
  SH('fired',55.67,58.55,'office','indoor',[0.2,1.45,0.3],{r:[5.3,5.05],ang:[-13,-10],h:[1.85,1.8],fov:[44,43]}),
  SH('idea',58.62,61.47,'street','day',[0,1.7,-0.6],{r:[9.7,9.3],ang:[-5,-2],h:[4.6,4.4],fov:[48,47]}),
  SH('clinic',61.54,64.39,'clinic','clinic',[0,1.5,-0.2],{r:[6.9,6.65],ang:[1,-1],h:[1.95,1.9],fov:[45,44]}),
  SH('machine',64.46,67.34,'clinic','clinic',[0,1.45,0.45],{r:[5.5,5.25],ang:[7,4],h:[1.75,1.7],fov:[44,43]}),
  SH('patient',67.41,70.26,'clinic','clinic',[-0.2,1.55,0.5],{r:[3.55,3.38],ang:[5,3],h:[1.62,1.6],fov:[42,41]}),
  SH('result',70.33,73.21,'clinic','clinic',[0.2,1.45,0.3],{r:[5.3,5.05],ang:[-13,-10],h:[1.85,1.8],fov:[44,43]}),
  SH('rich',73.28,76.15,'mansion','day',[0,1.9,-0.4],{r:[8.3,8.0],ang:[-7,-4],h:[2.8,2.7],fov:[47,46]}),
  SH('lonely',76.22,79.07,'mansion','day',[-0.2,1.55,0.5],{r:[3.55,3.38],ang:[5,3],h:[1.62,1.6],fov:[42,41]}),
  SH('rich2',79.14,81.99,'clinic','clinic',[0,1.45,0.45],{r:[5.5,5.25],ang:[7,4],h:[1.75,1.7],fov:[44,43]}),
  SH('rich3',82.06,84.91,'clinic','clinic',[0,1.5,-0.2],{r:[6.9,6.65],ang:[1,-1],h:[1.95,1.9],fov:[45,44]}),
  SH('wings',84.98,87.86,'clinic','clinic',[0,1.85,-0.3],{r:[7.9,7.6],ang:[10,7],h:[2.5,2.4],fov:[46,45]}),
  SH('fine',87.93,90.81,'clinic','clinic',[-0.2,1.55,0.5],{r:[3.55,3.38],ang:[5,3],h:[1.62,1.6],fov:[42,41]}),
  SH('soup',90.88,93.73,'home','indoor',[0,1.45,0.45],{r:[5.5,5.25],ang:[7,4],h:[1.75,1.7],fov:[44,43]}),
  SH('laugh',93.80,96.65,'home','indoor',[0,1.5,-0.2],{r:[6.9,6.65],ang:[1,-1],h:[1.95,1.9],fov:[45,44]}),
  SH('callback',96.72,99.57,'street','day',[0,1.65,0.45],{r:[5.0,4.8],ang:[-9,-6],h:[1.55,1.6],fov:[43,42]}),
  SH('library',99.64,102.49,'street','day',[0.2,1.45,0.3],{r:[5.3,5.05],ang:[-13,-10],h:[1.85,1.8],fov:[44,43]}),
  SH('cta',102.56,105.44,'street','day',[0,1.45,0.45],{r:[5.5,5.25],ang:[7,4],h:[1.75,1.7],fov:[44,43]})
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
const MILO = { hat: 'cap', hatCol: '#e2453c', outfit: 'hoodie', top: '#2e5aa8', pants: '#24365e', shoes: '#ffffff' };
const MILO_DOC = { hat: 'cap', hatCol: '#e2453c', outfit: 'hoodie', top: '#2e5aa8', pants: '#24365e', shoes: '#ffffff' };
const NEIGH = { hat: 'cap', hatCol: '#ffd94e', outfit: 'tee', top: '#e8762b', pants: '#5a3a1e', shoes: '#333' };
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
