// Video 493 dito-dancing-shadows formula Gremozy + kamera/dunia referensi kecuali karakter
// 36 shot hard-cut slow-push, kota kapsul toy-like, TANPA MUSIK, caption Anton 0,00dtk.
export const FPS = 30, TOTAL = 3225;
export const SETX = { street: 0, school: 60, market: 120, rally: 180, home: 240, office: 300,
  clinic: 360, clinicout: 420, mansion: 480, sky: 540 };
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const smooth = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const lerp = (a, b, t) => a + (b - a) * t, lerp3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const q = (x, n = 2) => Math.round(x * 10 ** n) / 10 ** n;
export const WORDS = [["hero", 0.0, 0.204], ["hero", 0.204, 0.68], ["hero", 0.68, 1.02], ["hero", 1.02, 1.496], ["hero", 1.496, 1.632], ["hero", 1.632, 1.972], ["hero", 1.972, 2.449], ["neighbor", 2.92, 3.236], ["neighbor", 3.236, 3.631], ["neighbor", 3.631, 3.948], ["neighbor", 3.948, 4.185], ["neighbor", 4.185, 4.343], ["neighbor", 4.343, 4.975], ["hero", 5.84, 6.306], ["hero", 6.306, 6.439], ["hero", 6.439, 6.838], ["hero", 6.838, 7.303], ["hero", 7.303, 7.769], ["hero", 7.769, 8.168], ["hero", 8.168, 8.301], ["hero", 8.301, 8.5], ["hero", 8.79, 9.045], ["hero", 9.045, 9.49], ["hero", 9.49, 9.808], ["hero", 9.808, 9.999], ["hero", 9.999, 10.127], ["hero", 10.127, 10.636], ["hero", 10.636, 11.272], ["hero", 11.272, 11.654], ["hero", 11.74, 12.002], ["hero", 12.002, 12.329], ["hero", 12.329, 12.525], ["hero", 12.525, 12.787], ["hero", 12.787, 13.115], ["hero", 13.115, 13.311], ["hero", 13.311, 13.769], ["hero", 13.769, 14.162], ["hero", 14.68, 14.969], ["hero", 14.969, 15.355], ["hero", 15.355, 15.74], ["hero", 15.74, 15.933], ["hero", 15.933, 16.319], ["hero", 16.319, 16.608], ["hero", 16.608, 16.994], ["hero", 17.6, 17.776], ["hero", 17.776, 17.893], ["hero", 17.893, 18.128], ["hero", 18.128, 18.421], ["hero", 18.421, 18.773], ["hero", 18.773, 18.89], ["hero", 18.89, 19.184], ["hero", 19.184, 19.301], ["hero", 19.301, 19.653], ["hero", 20.91, 21.322], ["hero", 21.322, 21.651], ["hero", 21.651, 22.063], ["hero", 22.063, 22.557], ["hero", 22.557, 22.721], ["hero", 22.721, 22.886], ["hero", 22.886, 23.215], ["hero", 23.215, 23.627], ["hero", 23.627, 23.956], ["neighbor", 24.22, 24.384], ["neighbor", 24.384, 24.878], ["neighbor", 24.878, 25.289], ["neighbor", 25.289, 25.7], ["neighbor", 25.7, 26.028], ["neighbor", 26.028, 26.357], ["hero", 27.14, 27.549], ["hero", 27.549, 27.822], ["hero", 27.822, 28.027], ["hero", 28.027, 28.437], ["hero", 28.437, 28.914], ["hero", 28.914, 29.255], ["hero", 29.255, 29.597], ["hero", 29.597, 30.006], ["hero", 30.09, 30.222], ["hero", 30.222, 30.749], ["hero", 30.749, 31.079], ["hero", 31.079, 31.276], ["hero", 31.276, 31.738], ["hero", 31.738, 32.265], ["hero", 32.265, 32.858], ["hero", 33.01, 33.309], ["hero", 33.309, 33.459], ["hero", 33.459, 33.758], ["hero", 33.758, 33.983], ["hero", 33.983, 34.507], ["hero", 34.507, 34.956], ["hero", 34.956, 35.255], ["hero", 35.255, 35.704], ["hero", 35.704, 36.078], ["neighbor", 36.31, 36.565], ["neighbor", 36.565, 37.159], ["neighbor", 37.159, 37.669], ["neighbor", 37.669, 37.923], ["neighbor", 37.923, 38.348], ["neighbor", 38.348, 38.688], ["neighbor", 38.688, 39.027], ["hero", 39.23, 39.782], ["hero", 39.782, 40.265], ["hero", 40.265, 40.61], ["hero", 40.61, 41.024], ["hero", 41.024, 41.369], ["hero", 41.369, 41.783], ["hero", 41.783, 42.059], ["student", 42.15, 42.293], ["student", 42.293, 42.724], ["student", 42.724, 43.298], ["student", 43.298, 43.8], ["student", 43.8, 44.23], ["student", 44.23, 44.374], ["student", 44.374, 44.876], ["boss", 45.07, 45.557], ["boss", 45.557, 45.906], ["boss", 45.906, 46.324], ["boss", 46.324, 46.811], ["boss", 46.811, 47.299], ["boss", 47.299, 47.647], ["boss", 47.647, 47.925], ["hero", 47.99, 48.202], ["hero", 48.202, 48.839], ["hero", 48.839, 49.192], ["hero", 49.192, 49.617], ["hero", 49.617, 50.182], ["hero", 50.182, 50.394], ["hero", 50.394, 50.677], ["neighbor", 50.91, 51.135], ["neighbor", 51.135, 51.36], ["neighbor", 51.36, 51.753], ["neighbor", 51.753, 51.866], ["neighbor", 51.866, 52.034], ["neighbor", 52.034, 52.371], ["neighbor", 52.371, 52.484], ["neighbor", 52.484, 52.934], ["boss", 53.86, 54.246], ["boss", 54.246, 54.478], ["boss", 54.478, 54.864], ["boss", 54.864, 55.559], ["boss", 55.559, 56.1], ["boss", 56.1, 56.718], ["hero", 56.78, 56.927], ["hero", 56.927, 57.221], ["hero", 57.221, 57.515], ["hero", 57.515, 57.735], ["hero", 57.735, 58.25], ["hero", 58.25, 58.544], ["hero", 58.544, 58.985], ["hero", 58.985, 59.132], ["hero", 59.73, 59.983], ["hero", 59.983, 60.173], ["hero", 60.173, 60.489], ["hero", 60.489, 60.931], ["hero", 60.931, 61.184], ["hero", 61.184, 61.817], ["hero", 61.817, 62.133], ["hero", 62.65, 62.788], ["hero", 62.788, 63.202], ["hero", 63.202, 63.409], ["hero", 63.409, 63.823], ["hero", 63.823, 64.098], ["hero", 64.098, 64.581], ["hero", 65.57, 65.735], ["hero", 65.735, 66.395], ["hero", 66.395, 66.643], ["hero", 66.643, 66.89], ["hero", 66.89, 67.138], ["hero", 67.138, 67.303], ["hero", 67.303, 67.715], ["neighbor", 68.49, 68.75], ["neighbor", 68.75, 69.096], ["neighbor", 69.096, 69.703], ["neighbor", 69.703, 70.136], ["neighbor", 70.136, 70.483], ["hero", 71.41, 71.551], ["hero", 71.551, 71.763], ["hero", 71.763, 72.187], ["hero", 72.187, 72.611], ["hero", 72.611, 73.105], ["hero", 73.105, 73.317], ["hero", 73.317, 73.529], ["hero", 74.33, 74.485], ["hero", 74.485, 74.64], ["hero", 74.64, 75.027], ["hero", 75.027, 75.182], ["hero", 75.182, 75.956], ["hero", 75.956, 76.421], ["hero", 76.421, 76.886], ["hero", 76.886, 77.196], ["hero", 77.28, 77.476], ["hero", 77.476, 77.671], ["hero", 77.671, 77.997], ["hero", 77.997, 78.389], ["hero", 78.389, 78.584], ["hero", 78.584, 79.041], ["hero", 80.2, 80.496], ["hero", 80.496, 80.867], ["hero", 80.867, 81.015], ["hero", 81.015, 81.386], ["hero", 81.386, 81.608], ["hero", 81.608, 81.979], ["hero", 81.979, 82.424], ["hero", 82.424, 82.794], ["hero", 83.14, 83.607], ["hero", 83.607, 83.958], ["hero", 83.958, 84.25], ["hero", 84.25, 84.659], ["hero", 84.659, 85.01], ["hero", 85.01, 85.185], ["hero", 85.185, 85.536], ["hero", 86.06, 86.468], ["hero", 86.468, 86.808], ["hero", 86.808, 87.285], ["hero", 87.285, 87.489], ["hero", 87.489, 87.897], ["hero", 87.897, 88.305], ["hero", 88.305, 88.509], ["hero", 88.509, 88.918], ["hero", 89.01, 89.188], ["hero", 89.188, 89.366], ["hero", 89.366, 89.663], ["hero", 89.663, 89.901], ["hero", 89.901, 90.02], ["hero", 90.02, 90.376], ["hero", 90.376, 90.495], ["hero", 90.495, 90.792], ["hero", 90.792, 90.911], ["hero", 90.911, 91.386], ["neighbor", 92.68, 92.83], ["neighbor", 92.83, 93.056], ["neighbor", 93.056, 93.883], ["neighbor", 93.883, 94.183], ["neighbor", 94.183, 94.709], ["neighbor", 94.709, 95.01], ["boss", 95.6, 96.217], ["boss", 96.217, 96.603], ["boss", 96.603, 96.835], ["boss", 96.835, 97.375], ["boss", 97.375, 97.838], ["boss", 97.838, 98.455], ["hero", 98.52, 98.87], ["hero", 98.87, 99.08], ["hero", 99.08, 99.57], ["hero", 99.57, 99.92], ["hero", 99.92, 100.409], ["hero", 100.409, 100.549], ["hero", 100.549, 100.899], ["hero", 100.899, 101.389], ["hero", 101.47, 101.722], ["hero", 101.722, 101.974], ["hero", 101.974, 102.31], ["hero", 102.31, 102.731], ["hero", 102.731, 102.899], ["hero", 102.899, 103.319], ["hero", 103.319, 103.571], ["hero", 104.39, 105.038], ["hero", 105.038, 105.326], ["hero", 105.326, 105.542], ["hero", 105.542, 105.901], ["hero", 105.901, 106.117], ["hero", 106.117, 106.405], ["hero", 106.405, 106.909], ["hero", 106.909, 107.269]];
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
  SH('hook',0.00,2.85,'street','golden',[0,1.65,0.45],{r:[5.0,4.8],ang:[-9,-6],h:[1.55,1.6],fov:[43,42]}),
  SH('hook2',2.92,5.77,'street','golden',[0,1.45,0.45],{r:[5.5,5.25],ang:[7,4],h:[1.75,1.7],fov:[44,43]}),
  SH('twist',5.84,8.72,'street','golden',[0,1.7,-0.6],{r:[9.7,9.3],ang:[-5,-2],h:[4.6,4.4],fov:[48,47]}),
  SH('hats',8.79,11.67,'street','golden',[0,1.9,-0.4],{r:[8.3,8.0],ang:[-7,-4],h:[2.8,2.7],fov:[47,46]}),
  SH('library',11.74,14.61,'street','golden',[0,1.85,-0.3],{r:[7.9,7.6],ang:[10,7],h:[2.5,2.4],fov:[46,45]}),
  SH('milo',14.68,17.53,'street','day',[0,1.45,0.45],{r:[5.5,5.25],ang:[7,4],h:[1.75,1.7],fov:[44,43]}),
  SH('tiny',17.60,20.84,'street','golden',[-0.2,1.55,0.5],{r:[3.55,3.38],ang:[5,3],h:[1.62,1.6],fov:[42,41]}),
  SH('market',20.91,24.15,'market','golden',[0,1.5,-0.2],{r:[6.9,6.65],ang:[1,-1],h:[1.95,1.9],fov:[45,44]}),
  SH('market2',24.22,27.07,'market','golden',[0.2,1.45,0.3],{r:[5.3,5.05],ang:[-13,-10],h:[1.85,1.8],fov:[44,43]}),
  SH('soup',27.14,30.02,'home','indoor',[0,1.5,-0.2],{r:[6.9,6.65],ang:[1,-1],h:[1.95,1.9],fov:[45,44]}),
  SH('soup',30.09,32.94,'home','indoor',[0.2,1.45,0.3],{r:[5.3,5.05],ang:[-13,-10],h:[1.85,1.8],fov:[44,43]}),
  SH('queue',33.01,36.24,'clinicout','golden',[0,1.9,-0.4],{r:[8.3,8.0],ang:[-7,-4],h:[2.8,2.7],fov:[47,46]}),
  SH('queue2',36.31,39.16,'clinicout','golden',[0,1.45,0.45],{r:[5.5,5.25],ang:[7,4],h:[1.75,1.7],fov:[44,43]}),
  SH('school',39.23,42.08,'school','indoor',[0,1.5,-0.2],{r:[6.9,6.65],ang:[1,-1],h:[1.95,1.9],fov:[45,44]}),
  SH('school2',42.15,45.00,'school','indoor',[0.2,1.45,0.3],{r:[5.3,5.05],ang:[-13,-10],h:[1.85,1.8],fov:[44,43]}),
  SH('rally',45.07,47.92,'rally','golden',[0,1.85,-0.3],{r:[7.9,7.6],ang:[10,7],h:[2.5,2.4],fov:[46,45]}),
  SH('library2',47.99,50.84,'street','golden',[-0.2,1.55,0.5],{r:[3.55,3.38],ang:[5,3],h:[1.62,1.6],fov:[42,41]}),
  SH('broke',50.91,53.79,'street','golden',[0,1.45,0.45],{r:[5.5,5.25],ang:[7,4],h:[1.75,1.7],fov:[44,43]}),
  SH('office',53.86,56.71,'office','indoor',[0,1.5,-0.2],{r:[6.9,6.65],ang:[1,-1],h:[1.95,1.9],fov:[45,44]}),
  SH('fired',56.78,59.66,'office','indoor',[0.2,1.45,0.3],{r:[5.3,5.05],ang:[-13,-10],h:[1.85,1.8],fov:[44,43]}),
  SH('idea',59.73,62.58,'street','golden',[0,1.7,-0.6],{r:[9.7,9.3],ang:[-5,-2],h:[4.6,4.4],fov:[48,47]}),
  SH('clinic',62.65,65.50,'clinic','clinic',[0,1.5,-0.2],{r:[6.9,6.65],ang:[1,-1],h:[1.95,1.9],fov:[45,44]}),
  SH('machine',65.57,68.42,'clinic','clinic',[0,1.45,0.45],{r:[5.5,5.25],ang:[7,4],h:[1.75,1.7],fov:[44,43]}),
  SH('patient',68.49,71.34,'clinic','clinic',[-0.2,1.55,0.5],{r:[3.55,3.38],ang:[5,3],h:[1.62,1.6],fov:[42,41]}),
  SH('result',71.41,74.26,'clinic','clinic',[0.2,1.45,0.3],{r:[5.3,5.05],ang:[-13,-10],h:[1.85,1.8],fov:[44,43]}),
  SH('rich',74.33,77.21,'mansion','golden',[0,1.9,-0.4],{r:[8.3,8.0],ang:[-7,-4],h:[2.8,2.7],fov:[47,46]}),
  SH('lonely',77.28,80.13,'mansion','golden',[-0.2,1.55,0.5],{r:[3.55,3.38],ang:[5,3],h:[1.62,1.6],fov:[42,41]}),
  SH('rich2',80.20,83.07,'clinic','clinic',[0,1.45,0.45],{r:[5.5,5.25],ang:[7,4],h:[1.75,1.7],fov:[44,43]}),
  SH('rich3',83.14,85.99,'clinic','clinic',[0,1.5,-0.2],{r:[6.9,6.65],ang:[1,-1],h:[1.95,1.9],fov:[45,44]}),
  SH('wings',86.06,88.94,'clinic','clinic',[0,1.85,-0.3],{r:[7.9,7.6],ang:[10,7],h:[2.5,2.4],fov:[46,45]}),
  SH('fine',89.01,92.61,'clinic','clinic',[-0.2,1.55,0.5],{r:[3.55,3.38],ang:[5,3],h:[1.62,1.6],fov:[42,41]}),
  SH('soup',92.68,95.53,'home','indoor',[0,1.45,0.45],{r:[5.5,5.25],ang:[7,4],h:[1.75,1.7],fov:[44,43]}),
  SH('laugh',95.60,98.45,'home','indoor',[0,1.5,-0.2],{r:[6.9,6.65],ang:[1,-1],h:[1.95,1.9],fov:[45,44]}),
  SH('callback',98.52,101.40,'street','golden',[0,1.65,0.45],{r:[5.0,4.8],ang:[-9,-6],h:[1.55,1.6],fov:[43,42]}),
  SH('library',101.47,104.32,'street','golden',[0.2,1.45,0.3],{r:[5.3,5.05],ang:[-13,-10],h:[1.85,1.8],fov:[44,43]}),
  SH('cta',104.39,107.26,'street','day',[0,1.45,0.45],{r:[5.5,5.25],ang:[7,4],h:[1.75,1.7],fov:[44,43]})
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
const MILO = { hat: 'cap', hatCol: '#159a8c', outfit: 'hoodie', top: '#e2453c', pants: '#24365e', shoes: '#ffd94e' };
const MILO_DOC = { hat: 'cap', hatCol: '#159a8c', outfit: 'hoodie', top: '#e2453c', pants: '#24365e', shoes: '#ffd94e' };
const NEIGH = { hat: 'cap', hatCol: '#ffd94e', outfit: 'tee', top: '#e86a9a', pants: '#24365e', shoes: '#333' };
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
