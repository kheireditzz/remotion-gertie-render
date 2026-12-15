// Video 317 shadow-dance-studio — ORISINAL. Bean-head kartu, bayangan menari semalam, Felix kaku buka studio.
// 36 komposisi, 10 sub-lokasi, camera flight kontinu, TANPA MUSIK, caption Anton 0,00dtk.
export const FPS = 30, TOTAL = 2726;
export const SETPOS = { street: [0, 0], school: [-30, -8], market: [-21, -23], rally: [2, -31],
  home: [24, -22], office: [31, -6], clinic: [29, 13], clinicout: [13, 29], mansion: [-9, 31], sky: [-27, 15] };
export const SETX = Object.fromEntries(Object.entries(SETPOS).map(([k, v]) => [k, v[0]]));
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const smooth = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const lerp = (a, b, t) => a + (b - a) * t, lerp3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const q = (x, n = 2) => Math.round(x * 10 ** n) / 10 ** n;
export const WORDS = [["neighbor", 0.0, 0.317], ["neighbor", 0.317, 0.57], ["neighbor", 0.57, 0.95], ["neighbor", 0.95, 1.077], ["neighbor", 1.077, 1.394], ["neighbor", 1.394, 1.837], ["hero", 1.904, 2.031], ["hero", 2.031, 2.156], ["hero", 2.156, 2.41], ["hero", 2.41, 2.599], ["hero", 2.599, 2.916], ["hero", 2.916, 3.231], ["hero", 3.231, 3.484], ["hero", 3.484, 3.863], ["hero", 3.863, 4.179], ["hero", 4.179, 4.369], ["hero", 4.369, 4.684], ["hero", 5.074, 5.204], ["hero", 5.204, 5.59], ["hero", 5.59, 5.848], ["hero", 5.848, 5.977], ["hero", 5.977, 6.558], ["hero", 6.558, 6.687], ["hero", 6.687, 6.88], ["hero", 6.88, 7.074], ["hero", 7.074, 7.525], ["hero", 7.525, 7.847], ["hero", 7.998, 8.431], ["hero", 8.431, 8.865], ["hero", 8.865, 9.112], ["hero", 9.112, 9.359], ["hero", 9.359, 9.607], ["hero", 9.607, 9.854], ["hero", 9.854, 10.102], ["hero", 10.102, 10.473], ["hero", 10.473, 10.597], ["hero", 10.597, 10.844], ["student", 10.914, 11.294], ["student", 11.294, 11.403], ["student", 11.403, 11.729], ["student", 11.729, 12.0], ["student", 12.0, 12.436], ["student", 12.436, 12.707], ["student", 12.707, 12.815], ["student", 12.815, 13.033], ["hero", 13.328, 13.453], ["hero", 13.453, 13.827], ["hero", 13.827, 14.201], ["hero", 14.201, 14.45], ["hero", 14.45, 14.824], ["hero", 14.824, 15.073], ["hero", 15.073, 15.198], ["hero", 15.198, 15.634], ["hero", 15.634, 15.946], ["seller", 15.997, 16.308], ["seller", 16.308, 16.619], ["seller", 16.619, 16.743], ["seller", 16.743, 17.117], ["seller", 17.117, 17.552], ["seller", 17.552, 17.864], ["seller", 17.864, 18.051], ["seller", 18.051, 18.362], ["politician", 18.411, 18.521], ["politician", 18.521, 18.905], ["politician", 18.905, 19.289], ["politician", 19.289, 19.672], ["politician", 19.672, 19.783], ["politician", 19.783, 20.112], ["politician", 20.112, 20.496], ["hero", 20.57, 20.783], ["hero", 20.783, 20.943], ["hero", 20.943, 21.264], ["hero", 21.264, 21.637], ["hero", 21.637, 21.797], ["hero", 21.797, 22.01], ["hero", 22.01, 22.17], ["hero", 22.17, 22.596], ["neighbor", 22.984, 23.258], ["neighbor", 23.258, 23.531], ["neighbor", 23.531, 23.86], ["neighbor", 23.86, 23.969], ["neighbor", 23.969, 24.079], ["neighbor", 24.079, 24.571], ["neighbor", 24.571, 25.063], ["hero", 25.134, 25.382], ["hero", 25.382, 25.506], ["hero", 25.506, 25.63], ["hero", 25.63, 25.753], ["hero", 25.753, 26.373], ["hero", 26.373, 26.496], ["hero", 26.496, 26.868], ["hero", 26.868, 27.177], ["hero", 27.177, 27.735], ["hero", 27.803, 27.973], ["hero", 27.973, 28.254], ["hero", 28.254, 28.592], ["hero", 28.592, 28.818], ["hero", 28.818, 29.269], ["hero", 29.269, 29.382], ["hero", 29.382, 29.494], ["hero", 29.494, 29.72], ["hero", 29.72, 29.832], ["hero", 29.832, 30.284], ["neighbor", 30.727, 31.062], ["neighbor", 31.062, 31.228], ["neighbor", 31.228, 31.339], ["neighbor", 31.339, 31.674], ["neighbor", 31.674, 31.952], ["neighbor", 31.952, 32.452], ["neighbor", 32.452, 32.675], ["neighbor", 32.675, 33.064], ["hero", 33.133, 33.249], ["hero", 33.249, 33.367], ["hero", 33.367, 33.717], ["hero", 33.717, 33.892], ["hero", 33.892, 34.3], ["hero", 34.3, 34.592], ["hero", 34.592, 34.943], ["hero", 34.943, 35.234], ["hero", 35.234, 35.584], ["hero", 35.802, 36.122], ["hero", 36.122, 36.314], ["hero", 36.314, 36.762], ["hero", 36.762, 36.889], ["hero", 36.889, 37.145], ["hero", 37.145, 37.465], ["hero", 37.465, 37.721], ["hero", 37.721, 38.105], ["hero", 38.105, 38.425], ["boss", 38.471, 38.675], ["boss", 38.675, 39.083], ["boss", 39.083, 39.218], ["boss", 39.218, 39.626], ["boss", 39.626, 39.898], ["boss", 39.898, 40.102], ["boss", 40.102, 40.577], ["hero", 40.63, 40.748], ["hero", 40.748, 41.16], ["hero", 41.16, 41.573], ["hero", 41.573, 41.809], ["hero", 41.809, 42.163], ["hero", 42.163, 42.339], ["hero", 42.339, 42.694], ["hero", 42.694, 42.929], ["hero", 42.929, 43.224], ["student", 43.291, 43.391], ["student", 43.391, 43.692], ["student", 43.692, 44.044], ["student", 44.044, 44.345], ["student", 44.345, 44.545], ["student", 44.545, 44.696], ["student", 44.696, 45.047], ["student", 45.047, 45.348], ["hero", 45.705, 45.813], ["hero", 45.813, 46.14], ["hero", 46.14, 46.412], ["hero", 46.412, 46.738], ["hero", 46.738, 46.956], ["hero", 46.956, 47.445], ["hero", 47.445, 47.772], ["hero", 47.772, 48.044], ["hero", 48.118, 48.294], ["hero", 48.294, 48.589], ["hero", 48.589, 49.118], ["hero", 49.118, 49.353], ["hero", 49.353, 49.529], ["hero", 49.529, 49.882], ["hero", 49.882, 50.058], ["hero", 50.058, 50.294], ["hero", 50.294, 50.47], ["hero", 50.47, 50.823], ["neighbor", 51.034, 51.434], ["neighbor", 51.434, 51.674], ["neighbor", 51.674, 51.915], ["neighbor", 51.915, 52.235], ["neighbor", 52.235, 52.635], ["neighbor", 52.635, 52.955], ["neighbor", 52.955, 53.115], ["hero", 53.193, 53.729], ["hero", 53.729, 53.89], ["hero", 53.89, 53.997], ["hero", 53.997, 54.48], ["hero", 54.48, 54.855], ["hero", 54.855, 54.962], ["hero", 54.962, 55.122], ["hero", 55.122, 55.552], ["hero", 55.607, 55.844], ["hero", 55.844, 55.963], ["hero", 55.963, 56.438], ["hero", 56.438, 56.616], ["hero", 56.616, 56.972], ["hero", 56.972, 57.209], ["hero", 57.209, 57.625], ["hero", 57.625, 57.862], ["hero", 57.862, 57.981], ["hero", 57.981, 58.337], ["seller", 58.531, 58.688], ["seller", 58.688, 59.056], ["seller", 59.056, 59.423], ["seller", 59.423, 59.633], ["seller", 59.633, 59.791], ["seller", 59.791, 60.421], ["seller", 60.421, 60.631], ["hero", 60.69, 61.089], ["hero", 61.089, 61.188], ["hero", 61.188, 61.537], ["hero", 61.537, 61.835], ["hero", 61.835, 62.084], ["hero", 62.084, 62.333], ["hero", 62.333, 62.731], ["hero", 62.731, 63.03], ["neighbor", 63.104, 63.39], ["neighbor", 63.39, 63.962], ["neighbor", 63.962, 64.105], ["neighbor", 64.105, 64.249], ["neighbor", 64.249, 64.392], ["neighbor", 64.392, 64.892], ["neighbor", 64.892, 65.179], ["hero", 65.254, 65.499], ["hero", 65.499, 65.682], ["hero", 65.682, 65.988], ["hero", 65.988, 66.171], ["hero", 66.171, 66.416], ["hero", 66.416, 66.538], ["hero", 66.538, 66.904], ["hero", 66.904, 67.027], ["hero", 67.027, 67.454], ["hero", 67.454, 68.004], ["student", 68.178, 68.383], ["student", 68.383, 68.724], ["student", 68.724, 68.928], ["student", 68.928, 69.201], ["student", 69.201, 69.542], ["student", 69.542, 69.952], ["student", 69.952, 70.224], ["hero", 70.337, 70.46], ["hero", 70.46, 70.829], ["hero", 70.829, 70.951], ["hero", 70.951, 71.074], ["hero", 71.074, 71.442], ["hero", 71.442, 71.565], ["hero", 71.565, 71.934], ["hero", 71.934, 72.241], ["hero", 72.752, 72.882], ["hero", 72.882, 73.014], ["hero", 73.014, 73.473], ["hero", 73.473, 73.736], ["hero", 73.736, 74.195], ["hero", 74.195, 74.457], ["hero", 74.457, 74.851], ["hero", 74.851, 75.114], ["hero", 75.166, 75.284], ["hero", 75.284, 75.639], ["hero", 75.639, 76.113], ["hero", 76.113, 76.35], ["hero", 76.35, 76.528], ["hero", 76.528, 77.002], ["hero", 77.002, 77.297], ["hero", 77.297, 77.416], ["hero", 77.416, 77.653], ["hero", 77.826, 77.937], ["hero", 77.937, 78.106], ["hero", 78.106, 78.384], ["hero", 78.384, 78.776], ["hero", 78.776, 79.111], ["hero", 79.111, 79.558], ["hero", 79.558, 79.782], ["hero", 79.782, 80.005], ["hero", 80.005, 80.173], ["hero", 80.173, 80.509], ["neighbor", 80.75, 81.066], ["neighbor", 81.066, 81.319], ["neighbor", 81.319, 81.699], ["neighbor", 81.699, 81.824], ["neighbor", 81.824, 82.141], ["neighbor", 82.141, 82.583], ["hero", 82.654, 82.921], ["hero", 82.921, 83.121], ["hero", 83.121, 83.255], ["hero", 83.255, 83.722], ["hero", 83.722, 83.922], ["hero", 83.922, 84.256], ["hero", 84.256, 84.39], ["hero", 84.39, 84.657], ["hero", 84.657, 84.923], ["hero", 84.923, 85.391], ["hero", 85.57, 85.992], ["hero", 85.992, 86.233], ["hero", 86.233, 86.414], ["hero", 86.414, 86.716], ["hero", 86.716, 87.018], ["hero", 87.018, 87.259], ["hero", 87.259, 87.621], ["hero", 87.621, 87.922], ["hero", 87.922, 88.103], ["hero", 88.103, 88.405], ["hero", 88.493, 89.051], ["hero", 89.051, 89.299], ["hero", 89.299, 89.61], ["hero", 89.61, 89.796], ["hero", 89.796, 90.105], ["hero", 90.105, 90.291], ["hero", 90.291, 90.602]];
const talkAt = (who, f) => { const t = f / FPS;
  for (const w of WORDS) { if (w[0] !== who) continue; if (t >= w[1] && t <= w[2]) return ((t - w[1]) * 9) % 1 < 0.55 ? 1 : 0.25; if (w[1] > t) break; }
  return 0; };
const blinkAt = (f, seed) => { const per = 41 + (seed * 17) % 29, ph = (f + seed * 13) % per; return ph < 3 ? 1 : 0; };
export const LIGHTS = {
  day:    { az: 135, el: 48, sky: '#c4d6f2', ground: '#8a8262', hemi: 0.98, sun: '#fff1dc', sunI: 2.2, fog: '#cadcf0', fogNear: 0.32, fogFar: 420, skyTop: '#3f80d4', skyHor: '#c3daf2', sat: 1.1, vig: 0.27, shadowExt: 15, rimI: 1.15, bounceI: 0.4, exp: 1.0 },
  golden: { az: 25, el: 20, sky: '#b8a8d8', ground: '#7a5c48', hemi: 0.92, sun: '#ffb46c', sunI: 2.45, fog: '#f0c49c', fogNear: 0.32, fogFar: 400, skyTop: '#6f7fc0', skyHor: '#ffc98e', sunDisc: '#fff0c8', sunSize: 0.0035, sat: 1.12, vig: 0.3, shadowExt: 15, rimI: 1.25, bounceI: 0.45, exp: 1.0 },
  indoor: { az: 120, el: 55, sky: '#ffe6c4', ground: '#8a6a4e', hemi: 0.90, sun: '#ffe2b8', sunI: 1.95, fog: '#e8d8bc', fogNear: 0.32, fogFar: 220, skyTop: '#8a6a4e', skyHor: '#e8d0a8', sat: 1.08, vig: 0.32, shadowExt: 11, rimI: 0.95, bounceI: 0.55, exp: 0.64 },
  clinic: { az: 120, el: 55, sky: '#d8ecfa', ground: '#8aa8bc', hemi: 0.86, sun: '#ffffff', sunI: 1.55, fog: '#dceef8', fogNear: 0.32, fogFar: 220, skyTop: '#7ab8d8', skyHor: '#e8f4fa', sat: 1.08, vig: 0.26, shadowExt: 11, rimI: 1.0, bounceI: 0.5, exp: 0.60 },
  night:  { az: 200, el: 38, sky: '#93a5dd', ground: '#5d5478', hemi: 1.72, sun: '#d8e4ff', sunI: 2.65, fog: '#4c5890', fogNear: 0.32, fogFar: 300, skyTop: '#2c3870', skyHor: '#7a7ab8', sat: 1.14, vig: 0.3, shadowExt: 14, rimI: 1.3, rim: '#ff9ad5', bounceI: 0.35, bounce: '#ff8a5c', exp: 1.0 },
};
export const lightFor = (S) => ({ ...LIGHTS[S.light] });
const SH = (id, a, b, set, light, focus, cam, extra = {}) => ({ id, a: Math.round(a * FPS), b: Math.round(b * FPS) - 1, set, light, focus, cam, ...extra });
export const SHOTS = [
  SH('hook',0.00,1.90,'street','day',[0, 1.3, 0.8],{r:[4.35, 3.95],ang:[-15, 7],h:[1.65, 1.5],fov:[42, 41]},{dof:8}),
  SH('hook2',1.90,5.07,'street','day',[0, 1.35, 0.7],{r:[5.2, 4.5],ang:[16, -8],h:[1.9, 1.6],fov:[44, 42]},{dof:6}),
  SH('twist',5.07,8.00,'street','day',[0.35, 1.45, 0.5],{r:[4.4, 3.4],ang:[-20, 10],h:[1.5, 1.75],fov:[45, 38]},{dof:9}),
  SH('because',8.00,10.91,'street','golden',[0, 1.4, 0.4],{r:[7.4, 6.4],ang:[22, -12],h:[2.5, 1.9],fov:[46, 44]},{dof:4}),
  SH('school',10.91,13.33,'school','indoor',[0, 1.3, 0],{r:[5.6, 4.7],ang:[-18, 8],h:[1.9, 1.65],fov:[44, 42]},{dof:6}),
  SH('school2',13.33,16.00,'school','indoor',[0.2, 1.25, 0],{r:[8.2, 7.0],ang:[24, -14],h:[2.6, 2.0],fov:[47, 45]},{dof:4}),
  SH('market',16.00,18.41,'market','day',[0, 1.35, -0.3],{r:[6.2, 5.2],ang:[-22, 10],h:[2.0, 1.7],fov:[45, 43]},{dof:5}),
  SH('rally',18.41,20.57,'rally','day',[0, 1.55, -0.6],{r:[7.8, 6.6],ang:[-16, 12],h:[2.4, 1.95],fov:[46, 44]},{dof:4}),
  SH('rally2',20.57,22.98,'rally','day',[0, 1.7, -0.5],{r:[9.2, 7.8],ang:[20, -10],h:[3.2, 2.5],fov:[47, 45]},{dof:3}),
  SH('hats2',22.98,25.13,'street','day',[0.45, 1.45, 0.4],{r:[4.2, 3.5],ang:[14, -8],h:[1.75, 1.6],fov:[42, 39]},{dof:9}),
  SH('milo',25.13,27.80,'street','golden',[-0.2, 1.35, 0.5],{r:[4.8, 4.0],ang:[-14, 9],h:[1.6, 1.8],fov:[43, 41]},{dof:7}),
  SH('soup',27.80,30.73,'home','indoor',[0, 1.3, 0],{r:[5.8, 4.9],ang:[-18, 8],h:[1.95, 1.7],fov:[44, 42]},{dof:6}),
  SH('soup2',30.73,33.13,'home','indoor',[-0.3, 1.35, 0.2],{r:[4.4, 3.7],ang:[16, -7],h:[1.7, 1.6],fov:[43, 40]},{dof:8}),
  SH('idea',33.13,35.80,'clinicout','day',[0, 1.45, 0.3],{r:[9.0, 7.6],ang:[-24, 12],h:[3.4, 2.4],fov:[47, 45]},{dof:3,exp:0.84}),
  SH('clinic',35.80,38.47,'clinic','clinic',[0, 1.45, -0.5],{r:[7.8, 6.6],ang:[-20, 10],h:[2.5, 1.95],fov:[46, 44]},{dof:4}),
  SH('patient',38.47,40.63,'clinic','clinic',[0.5, 1.4, 0],{r:[4.7, 4.0],ang:[-15, 8],h:[1.75, 1.6],fov:[43, 41]},{dof:7}),
  SH('machine',40.63,43.29,'clinic','clinic',[0.15, 1.35, -0.4],{r:[6.0, 5.0],ang:[20, -10],h:[2.1, 1.75],fov:[45, 43]},{dof:6}),
  SH('result',43.29,45.70,'clinic','clinic',[0.4, 1.45, 0],{r:[4.3, 3.6],ang:[14, -7],h:[1.7, 1.85],fov:[43, 39]},{dof:9}),
  SH('queue',45.70,48.12,'clinicout','day',[0, 1.4, 0.2],{r:[9.8, 8.6],ang:[-26, 12],h:[3.6, 2.6],fov:[47, 45]},{dof:3,exp:0.76}),
  SH('queue2',48.12,51.03,'clinicout','golden',[0, 1.5, 0],{r:[11.5, 10.0],ang:[22, -14],h:[4.8, 3.4],fov:[48, 46]},{dof:2,exp:0.76}),
  SH('rich',51.03,53.19,'mansion','golden',[0, 1.6, -0.6],{r:[10.5, 9.0],ang:[-22, 10],h:[3.4, 2.5],fov:[47, 45]},{dof:3,exp:0.84}),
  SH('rich2',53.19,55.61,'clinic','clinic',[0.5, 1.4, 0],{r:[4.8, 4.1],ang:[15, -7],h:[1.75, 1.6],fov:[43, 41]},{dof:7}),
  SH('lonely',55.61,58.53,'mansion','night',[0, 1.35, 0.4],{r:[8.6, 7.4],ang:[20, -12],h:[2.8, 2.1],fov:[46, 44]},{dof:4}),
  SH('market2',58.53,60.69,'market','night',[0.3, 1.4, 0],{r:[4.6, 3.8],ang:[18, -6],h:[1.7, 1.85],fov:[43, 40]},{dof:8}),
  SH('hats',60.69,63.10,'street','night',[0, 1.4, 0.3],{r:[9.6, 8.4],ang:[-26, 14],h:[3.0, 2.3],fov:[47, 45]},{dof:3,exp:0.88}),
  SH('broke',63.10,65.25,'street','night',[0, 1.25, 0.6],{r:[7.6, 6.5],ang:[24, -12],h:[2.7, 2.0],fov:[46, 44]},{dof:4,exp:0.90}),
  SH('library',65.25,68.18,'office','indoor',[0, 1.4, 0.2],{r:[6.6, 5.6],ang:[-20, 10],h:[2.2, 1.8],fov:[45, 43]},{dof:5}),
  SH('school3',68.18,70.34,'school','indoor',[0.1, 1.4, 0.5],{r:[5.0, 4.2],ang:[18, -9],h:[1.8, 1.65],fov:[43, 41]},{dof:7}),
  SH('tiny',70.34,72.75,'street','golden',[-0.2, 1.5, 0.5],{r:[3.3, 2.75],ang:[12, -5],h:[1.7, 1.62],fov:[44, 37]},{dof:10}),
  SH('idea2',72.75,75.17,'street','golden',[-0.2, 1.45, 0.5],{r:[4.6, 3.9],ang:[16, -8],h:[1.75, 1.95],fov:[43, 40]},{dof:8}),
  SH('wings',75.17,77.83,'clinic','night',[0, 2.0, 0],{r:[6.8, 8.6],ang:[-18, 10],h:[2.2, 4.0],fov:[44, 47]},{dof:5,exp:0.78}),
  SH('fly',77.83,80.75,'street','golden',[0, 1.4, 0.5],{r:[7.2, 5.8],ang:[-24, 16],h:[3.0, 2.2],fov:[46, 48]},{dof:3}),
  SH('callback',80.75,82.65,'street','golden',[0, 1.8, 0.6],{r:[6.2, 4.6],ang:[-14, 8],h:[3.4, 2.2],fov:[45, 42]},{dof:6}),
  SH('laugh',82.65,85.57,'street','golden',[0, 1.45, 0.6],{r:[5.6, 4.6],ang:[18, -10],h:[2.2, 1.8],fov:[45, 42]},{dof:5}),
  SH('callback2',85.57,88.49,'street','day',[0, 1.4, 0.6],{r:[5.2, 4.4],ang:[-16, 9],h:[2.0, 1.7],fov:[44, 42]},{dof:6}),
  SH('cta',88.49,90.87,'street','day',[0, 1.45, 0.7],{r:[4.4, 3.7],ang:[12, -9],h:[1.9, 1.65],fov:[43, 41]},{dof:8}),
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
// REPAIR 317: cahaya di-blend sepanjang jendela flight kamera (dulu ganti instan di
// batas shot -> jump luma 49,9 siang->malam). Semua field numerik + warna hex di-lerp.
const _hex = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const _mixHex = (a, b, t) => { const A = _hex(a), B = _hex(b);
  return '#' + A.map((v, i) => Math.round(lerp(v, B[i], t)).toString(16).padStart(2, '0')).join(''); };
const _lightOf = (S) => ({ ...LIGHTS[S.light], night: S.light === 'night' ? 1 : 0, exp: S.exp ?? LIGHTS[S.light].exp ?? 1,
  rim: LIGHTS[S.light].rim || '#cfe4ff', bounce: LIGHTS[S.light].bounce || '#ffd9b0',
  sunDisc: LIGHTS[S.light].sunDisc || '#000000', sunSize: LIGHTS[S.light].sunSize || 0,
  gain: LIGHTS[S.light].gain || '#ffffff', lift: LIGHTS[S.light].lift || '#000000' });
export const lightAt = (f) => {
  for (let i = 0; i < SHOTS.length - 1; i++) {
    const b = SHOTS[i].b, T0 = b - 10, T1 = b + 26;
    if (f < T0 || f > T1) continue;
    const A = _lightOf(SHOTS[i]), B = _lightOf(SHOTS[i + 1]);
    if (SHOTS[i].light === SHOTS[i + 1].light && A.exp === B.exp) return A;
    const t = smooth((f - T0) / (T1 - T0)), out = {};
    for (const k of Object.keys(B)) out[k] = typeof B[k] === 'number' ? lerp(A[k] ?? B[k], B[k], t)
      : (typeof B[k] === 'string' && B[k][0] === '#') ? _mixHex(A[k] || B[k], B[k], t) : B[k];
    return out;
  }
  return _lightOf(shotAt(f));
};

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
    // REPAIR 317: antar-set ctrl lebih tinggi + lebih selatan (sisi terbuka) supaya
    // jalur tidak menembus atap/dinding cityRow & kanopi pohon set perantara
    // (dulu idea2->wings menembus dinding ungu clinicout ~88,5 dtk).
    const lift = dist > 8 ? Math.min(34, 4.0 + dist * 0.95) : 2.2 + dist * 0.30;
    let pos;
    if (dist > 8) {
      // REPAIR 317b: kubik — naik di sisi terbuka set asal, melintas tinggi koridor
      // selatan, turun di sisi terbuka set tujuan. Kuadratik lama menurun diagonal
      // menembus atap/dinding interior (dip luma 43 @f1613).
      const topY = Math.max(p.pos[1], c.pos[1]) + lift * 0.72;
      // koridor digeser keluar dari pusat kota: pendekatan tidak menyapu atap set tetangga
      const out = (x) => Math.abs(x) < 3 ? 0 : Math.sign(x) * 6;
      const p1 = [p.pos[0] + out(p.pos[0]), topY, p.pos[2] + 9], p2 = [c.pos[0] + out(c.pos[0]), topY, c.pos[2] + 9];
      pos = [0, 1, 2].map((j) => u*u*u*p.pos[j] + 3*u*u*t*p1[j] + 3*u*t*t*p2[j] + t*t*t*c.pos[j]);
    } else {
      const ctrl = [(p.pos[0] + c.pos[0]) / 2, Math.max(p.pos[1], c.pos[1]) + lift,
                    Math.max(p.pos[2], c.pos[2]) + 4.5];
      pos = [0, 1, 2].map((j) => u * u * p.pos[j] + 2 * u * t * ctrl[j] + t * t * c.pos[j]);
    }
    // REPAIR 317b: tatapan flight ke skyline/fasad (bukan top-down jalan/atap gelap)
    const midLook = [(p.look[0] + c.look[0]) / 2, dist > 8 ? 1.1 + dist * 0.17 : 1.1,
                     (p.look[2] + c.look[2]) / 2 + (dist > 8 ? 2 : 0)];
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
const MILO = { hat: 'fedora', hatCol: '#24222a', band: '#159a8c', outfit: 'suit', top: '#2b3a55', shirt: '#f6f3ee', tie: '#159a8c', glasses: 'round', shoes: '#2b2118' };
const MILO_DOC = { hat: 'fedora', hatCol: '#24222a', band: '#e86a9a', outfit: 'suit', top: '#2b3a55', shirt: '#f6f3ee', tie: '#e86a9a', glasses: 'round', shoes: '#e86a9a' };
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
    case 'hook': milo(-0.38, 1.05, { expr: 'bored', s: 1.18, R: 'cross', L: 'cross', look: 0.55, blink: 0, bob: 0 });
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
