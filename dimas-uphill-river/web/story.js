// Video 501 dimas-uphill-river formula Gremozy + kamera/dunia referensi kecuali karakter
// 36 shot hard-cut slow-push, kota kapsul toy-like, TANPA MUSIK, caption Anton 0,00dtk.
export const FPS = 30, TOTAL = 3204;
export const SETX = { street: 0, school: 60, market: 120, rally: 180, home: 240, office: 300,
  clinic: 360, clinicout: 420, mansion: 480, sky: 540 };
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const smooth = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const lerp = (a, b, t) => a + (b - a) * t, lerp3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const q = (x, n = 2) => Math.round(x * 10 ** n) / 10 ** n;
export const WORDS = [["hero", 0.0, 0.24], ["hero", 0.24, 0.641], ["hero", 0.641, 1.041], ["hero", 1.041, 1.522], ["hero", 1.522, 1.682], ["hero", 1.682, 1.842], ["hero", 1.842, 2.082], ["hero", 2.082, 2.403], ["neighbor", 2.95, 3.388], ["neighbor", 3.388, 3.739], ["neighbor", 3.739, 4.089], ["neighbor", 4.089, 4.265], ["neighbor", 4.265, 4.966], ["neighbor", 4.966, 5.141], ["neighbor", 5.141, 5.667], ["hero", 5.87, 6.404], ["hero", 6.404, 6.632], ["hero", 6.632, 7.014], ["hero", 7.014, 7.471], ["hero", 7.471, 7.852], ["hero", 7.852, 8.081], ["hero", 8.081, 8.234], ["hero", 8.234, 8.539], ["hero", 8.82, 9.101], ["hero", 9.101, 9.593], ["hero", 9.593, 9.945], ["hero", 9.945, 10.155], ["hero", 10.155, 10.296], ["hero", 10.296, 10.858], ["hero", 10.858, 11.35], ["hero", 11.35, 11.491], ["hero", 11.491, 11.702], ["hero", 12.12, 12.376], ["hero", 12.376, 12.697], ["hero", 12.697, 12.889], ["hero", 12.889, 13.145], ["hero", 13.145, 13.466], ["hero", 13.466, 13.658], ["hero", 13.658, 14.043], ["hero", 14.043, 14.363], ["hero", 15.07, 15.355], ["hero", 15.355, 15.829], ["hero", 15.829, 16.209], ["hero", 16.209, 16.399], ["hero", 16.399, 16.778], ["hero", 16.778, 17.063], ["hero", 17.063, 17.443], ["hero", 17.99, 18.215], ["hero", 18.215, 18.365], ["hero", 18.365, 18.665], ["hero", 18.665, 19.04], ["hero", 19.04, 19.341], ["hero", 19.341, 20.091], ["hero", 20.091, 20.316], ["hero", 20.316, 20.616], ["hero", 20.94, 21.307], ["hero", 21.307, 21.601], ["hero", 21.601, 21.969], ["hero", 21.969, 22.336], ["hero", 22.336, 22.557], ["hero", 22.557, 22.924], ["hero", 22.924, 23.071], ["hero", 23.071, 23.806], ["neighbor", 23.89, 24.069], ["neighbor", 24.069, 24.307], ["neighbor", 24.307, 24.546], ["neighbor", 24.546, 25.023], ["neighbor", 25.023, 25.261], ["neighbor", 25.261, 25.44], ["neighbor", 25.44, 25.798], ["hero", 26.81, 27.286], ["hero", 27.286, 27.604], ["hero", 27.604, 27.922], ["hero", 27.922, 28.239], ["hero", 28.239, 28.636], ["hero", 28.636, 28.954], ["hero", 28.954, 29.192], ["hero", 29.192, 29.669], ["hero", 29.75, 30.169], ["hero", 30.169, 30.504], ["hero", 30.504, 31.257], ["hero", 31.257, 31.425], ["hero", 31.425, 31.676], ["hero", 31.676, 32.095], ["hero", 32.095, 32.597], ["hero", 32.67, 32.993], ["hero", 32.993, 33.154], ["hero", 33.154, 33.477], ["hero", 33.477, 33.719], ["hero", 33.719, 34.284], ["hero", 34.284, 34.849], ["hero", 34.849, 35.171], ["hero", 35.171, 35.333], ["hero", 35.333, 35.817], ["hero", 35.817, 36.14], ["neighbor", 36.34, 36.605], ["neighbor", 36.605, 37.223], ["neighbor", 37.223, 37.576], ["neighbor", 37.576, 37.841], ["neighbor", 37.841, 38.283], ["neighbor", 38.283, 38.724], ["neighbor", 38.724, 39.078], ["hero", 39.26, 39.763], ["hero", 39.763, 40.015], ["hero", 40.015, 40.329], ["hero", 40.329, 40.643], ["hero", 40.643, 41.147], ["hero", 41.147, 41.335], ["hero", 41.335, 41.712], ["hero", 41.712, 42.153], ["student", 42.21, 42.344], ["student", 42.344, 42.882], ["student", 42.882, 43.352], ["student", 43.352, 43.755], ["student", 43.755, 44.158], ["student", 44.158, 44.292], ["student", 44.292, 44.762], ["boss", 45.13, 45.749], ["boss", 45.749, 46.136], ["boss", 46.136, 46.6], ["boss", 46.6, 46.91], ["boss", 46.91, 47.219], ["boss", 47.219, 47.606], ["boss", 47.606, 47.993], ["hero", 48.05, 48.248], ["hero", 48.248, 48.841], ["hero", 48.841, 49.039], ["hero", 49.039, 49.369], ["hero", 49.369, 49.699], ["hero", 49.699, 50.226], ["hero", 50.226, 50.688], ["neighbor", 50.97, 51.347], ["neighbor", 51.347, 51.573], ["neighbor", 51.573, 51.724], ["neighbor", 51.724, 51.874], ["neighbor", 51.874, 52.402], ["neighbor", 52.402, 52.703], ["neighbor", 52.703, 53.005], ["boss", 53.89, 54.287], ["boss", 54.287, 54.525], ["boss", 54.525, 54.922], ["boss", 54.922, 55.557], ["boss", 55.557, 56.113], ["boss", 56.113, 56.748], ["hero", 56.81, 56.947], ["hero", 56.947, 57.222], ["hero", 57.222, 57.496], ["hero", 57.496, 57.702], ["hero", 57.702, 58.045], ["hero", 58.045, 58.387], ["hero", 58.387, 58.593], ["hero", 58.593, 59.005], ["hero", 59.76, 60.021], ["hero", 60.021, 60.348], ["hero", 60.348, 60.74], ["hero", 60.74, 61.197], ["hero", 61.197, 61.523], ["hero", 61.523, 61.915], ["hero", 61.915, 62.242], ["hero", 62.68, 62.802], ["hero", 62.802, 63.166], ["hero", 63.166, 63.349], ["hero", 63.349, 63.714], ["hero", 63.714, 63.957], ["hero", 63.957, 64.383], ["hero", 64.383, 64.869], ["hero", 65.6, 65.755], ["hero", 65.755, 66.375], ["hero", 66.375, 66.917], ["hero", 66.917, 67.15], ["hero", 67.15, 67.382], ["hero", 67.382, 67.847], ["hero", 67.847, 68.157], ["neighbor", 68.52, 68.82], ["neighbor", 68.82, 69.12], ["neighbor", 69.12, 69.419], ["neighbor", 69.419, 69.719], ["neighbor", 69.719, 70.119], ["neighbor", 70.119, 70.618], ["hero", 71.44, 71.584], ["hero", 71.584, 71.801], ["hero", 71.801, 72.162], ["hero", 72.162, 72.594], ["hero", 72.594, 72.811], ["hero", 72.811, 73.605], ["hero", 73.605, 73.821], ["hero", 74.36, 74.519], ["hero", 74.519, 74.678], ["hero", 74.678, 75.075], ["hero", 75.075, 75.234], ["hero", 75.234, 76.028], ["hero", 76.028, 76.425], ["hero", 76.425, 76.822], ["hero", 76.822, 77.219], ["hero", 77.3, 77.498], ["hero", 77.498, 77.696], ["hero", 77.696, 78.025], ["hero", 78.025, 78.421], ["hero", 78.421, 78.817], ["hero", 78.817, 79.014], ["hero", 79.014, 79.476], ["hero", 80.22, 80.502], ["hero", 80.502, 80.854], ["hero", 80.854, 80.995], ["hero", 80.995, 81.347], ["hero", 81.347, 81.558], ["hero", 81.558, 81.981], ["hero", 81.981, 82.333], ["hero", 83.14, 83.664], ["hero", 83.664, 84.058], ["hero", 84.058, 84.254], ["hero", 84.254, 84.582], ["hero", 84.582, 84.91], ["hero", 84.91, 85.434], ["hero", 86.06, 86.441], ["hero", 86.441, 86.974], ["hero", 86.974, 87.432], ["hero", 87.432, 87.584], ["hero", 87.584, 87.813], ["hero", 87.813, 88.041], ["hero", 88.041, 88.346], ["hero", 88.346, 88.727], ["hero", 89.01, 89.282], ["hero", 89.282, 89.418], ["hero", 89.418, 89.689], ["hero", 89.689, 90.369], ["hero", 90.369, 90.573], ["hero", 90.573, 90.776], ["hero", 90.776, 91.116], ["hero", 91.116, 91.388], ["neighbor", 91.96, 92.441], ["neighbor", 92.441, 92.633], ["neighbor", 92.633, 93.306], ["neighbor", 93.306, 93.594], ["neighbor", 93.594, 93.978], ["neighbor", 93.978, 94.363], ["neighbor", 94.363, 94.651], ["boss", 94.88, 95.596], ["boss", 95.596, 96.043], ["boss", 96.043, 96.312], ["boss", 96.312, 96.849], ["boss", 96.849, 97.206], ["boss", 97.206, 97.743], ["hero", 97.8, 98.217], ["hero", 98.217, 98.467], ["hero", 98.467, 98.884], ["hero", 98.884, 99.301], ["hero", 99.301, 99.718], ["hero", 99.718, 100.218], ["hero", 100.218, 100.635], ["hero", 100.72, 100.993], ["hero", 100.993, 101.267], ["hero", 101.267, 101.905], ["hero", 101.905, 102.087], ["hero", 102.087, 102.36], ["hero", 102.36, 102.725], ["hero", 102.725, 103.09], ["hero", 103.09, 103.363], ["hero", 103.67, 104.334], ["hero", 104.334, 104.629], ["hero", 104.629, 104.85], ["hero", 104.85, 105.219], ["hero", 105.219, 105.441], ["hero", 105.441, 105.736], ["hero", 105.736, 106.179], ["hero", 106.179, 106.547]];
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
  SH('twist',5.87,8.75,'street','golden',[0,1.7,-0.6],{r:[9.7,9.3],ang:[-5,-2],h:[4.6,4.4],fov:[48,47]}),
  SH('hats',8.82,12.05,'street','golden',[0,1.9,-0.4],{r:[8.3,8.0],ang:[-7,-4],h:[2.8,2.7],fov:[47,46]}),
  SH('library',12.12,15.00,'street','golden',[0,1.85,-0.3],{r:[7.9,7.6],ang:[10,7],h:[2.5,2.4],fov:[46,45]}),
  SH('milo',15.07,17.92,'street','day',[0,1.45,0.45],{r:[5.5,5.25],ang:[7,4],h:[1.75,1.7],fov:[44,43]}),
  SH('tiny',17.99,20.87,'street','golden',[-0.2,1.55,0.5],{r:[3.55,3.38],ang:[5,3],h:[1.62,1.6],fov:[42,41]}),
  SH('market',20.94,23.82,'market','golden',[0,1.5,-0.2],{r:[6.9,6.65],ang:[1,-1],h:[1.95,1.9],fov:[45,44]}),
  SH('market2',23.89,26.74,'market','golden',[0.2,1.45,0.3],{r:[5.3,5.05],ang:[-13,-10],h:[1.85,1.8],fov:[44,43]}),
  SH('soup',26.81,29.68,'home','indoor',[0,1.5,-0.2],{r:[6.9,6.65],ang:[1,-1],h:[1.95,1.9],fov:[45,44]}),
  SH('soup',29.75,32.60,'home','indoor',[0.2,1.45,0.3],{r:[5.3,5.05],ang:[-13,-10],h:[1.85,1.8],fov:[44,43]}),
  SH('queue',32.67,36.27,'clinicout','golden',[0,1.9,-0.4],{r:[8.3,8.0],ang:[-7,-4],h:[2.8,2.7],fov:[47,46]}),
  SH('queue2',36.34,39.19,'clinicout','golden',[0,1.45,0.45],{r:[5.5,5.25],ang:[7,4],h:[1.75,1.7],fov:[44,43]}),
  SH('school',39.26,42.14,'school','indoor',[0,1.5,-0.2],{r:[6.9,6.65],ang:[1,-1],h:[1.95,1.9],fov:[45,44]}),
  SH('school2',42.21,45.06,'school','indoor',[0.2,1.45,0.3],{r:[5.3,5.05],ang:[-13,-10],h:[1.85,1.8],fov:[44,43]}),
  SH('rally',45.13,47.98,'rally','golden',[0,1.85,-0.3],{r:[7.9,7.6],ang:[10,7],h:[2.5,2.4],fov:[46,45]}),
  SH('library2',48.05,50.90,'street','golden',[-0.2,1.55,0.5],{r:[3.55,3.38],ang:[5,3],h:[1.62,1.6],fov:[42,41]}),
  SH('broke',50.97,53.82,'street','golden',[0,1.45,0.45],{r:[5.5,5.25],ang:[7,4],h:[1.75,1.7],fov:[44,43]}),
  SH('office',53.89,56.74,'office','indoor',[0,1.5,-0.2],{r:[6.9,6.65],ang:[1,-1],h:[1.95,1.9],fov:[45,44]}),
  SH('fired',56.81,59.69,'office','indoor',[0.2,1.45,0.3],{r:[5.3,5.05],ang:[-13,-10],h:[1.85,1.8],fov:[44,43]}),
  SH('idea',59.76,62.61,'street','golden',[0,1.7,-0.6],{r:[9.7,9.3],ang:[-5,-2],h:[4.6,4.4],fov:[48,47]}),
  SH('clinic',62.68,65.53,'clinic','clinic',[0,1.5,-0.2],{r:[6.9,6.65],ang:[1,-1],h:[1.95,1.9],fov:[45,44]}),
  SH('machine',65.60,68.45,'clinic','clinic',[0,1.45,0.45],{r:[5.5,5.25],ang:[7,4],h:[1.75,1.7],fov:[44,43]}),
  SH('patient',68.52,71.37,'clinic','clinic',[-0.2,1.55,0.5],{r:[3.55,3.38],ang:[5,3],h:[1.62,1.6],fov:[42,41]}),
  SH('result',71.44,74.29,'clinic','clinic',[0.2,1.45,0.3],{r:[5.3,5.05],ang:[-13,-10],h:[1.85,1.8],fov:[44,43]}),
  SH('rich',74.36,77.23,'mansion','golden',[0,1.9,-0.4],{r:[8.3,8.0],ang:[-7,-4],h:[2.8,2.7],fov:[47,46]}),
  SH('lonely',77.30,80.15,'mansion','golden',[-0.2,1.55,0.5],{r:[3.55,3.38],ang:[5,3],h:[1.62,1.6],fov:[42,41]}),
  SH('rich2',80.22,83.07,'clinic','clinic',[0,1.45,0.45],{r:[5.5,5.25],ang:[7,4],h:[1.75,1.7],fov:[44,43]}),
  SH('rich3',83.14,85.99,'clinic','clinic',[0,1.5,-0.2],{r:[6.9,6.65],ang:[1,-1],h:[1.95,1.9],fov:[45,44]}),
  SH('wings',86.06,88.94,'clinic','clinic',[0,1.85,-0.3],{r:[7.9,7.6],ang:[10,7],h:[2.5,2.4],fov:[46,45]}),
  SH('fine',89.01,91.89,'clinic','clinic',[-0.2,1.55,0.5],{r:[3.55,3.38],ang:[5,3],h:[1.62,1.6],fov:[42,41]}),
  SH('soup',91.96,94.81,'home','indoor',[0,1.45,0.45],{r:[5.5,5.25],ang:[7,4],h:[1.75,1.7],fov:[44,43]}),
  SH('laugh',94.88,97.73,'home','indoor',[0,1.5,-0.2],{r:[6.9,6.65],ang:[1,-1],h:[1.95,1.9],fov:[45,44]}),
  SH('callback',97.80,100.65,'street','golden',[0,1.65,0.45],{r:[5.0,4.8],ang:[-9,-6],h:[1.55,1.6],fov:[43,42]}),
  SH('library',100.72,103.60,'street','golden',[0.2,1.45,0.3],{r:[5.3,5.05],ang:[-13,-10],h:[1.85,1.8],fov:[44,43]}),
  SH('cta',103.67,106.54,'street','day',[0,1.45,0.45],{r:[5.5,5.25],ang:[7,4],h:[1.75,1.7],fov:[44,43]})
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
const MILO = { hat: 'cap', hatCol: '#ffd94e', outfit: 'hoodie', top: '#159a8c', pants: '#24365e', shoes: '#ffffff' };
const MILO_DOC = { hat: 'cap', hatCol: '#ffd94e', outfit: 'hoodie', top: '#159a8c', pants: '#24365e', shoes: '#ffffff' };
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
