// Video 310 shadow-late-town — ORISINAL. Bean-head kartu, bayangan terlambat 1 jam.
// 41 komposisi, 10 sub-lokasi, camera flight kontinu, TANPA MUSIK, caption Anton 0,00dtk.
export const FPS = 30, TOTAL = 2950;
export const SETX = { street: 0, school: 60, market: 120, rally: 180, home: 240, office: 300,
  clinic: 360, clinicout: 420, mansion: 480, sky: 540 };
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const smooth = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const lerp = (a, b, t) => a + (b - a) * t, lerp3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const q = (x, n = 2) => Math.round(x * 10 ** n) / 10 ** n;
export const WORDS = [["neighbor",0.0,0.245],["neighbor",0.245,0.491],["neighbor",0.491,0.982],["neighbor",0.982,1.104],["neighbor",1.104,1.534],["hero",1.48,1.602],["hero",1.602,1.725],["hero",1.725,1.97],["hero",1.97,2.276],["hero",2.276,2.643],["hero",2.643,3.072],["hero",3.072,3.256],["hero",3.256,3.501],["hero",3.501,3.745],["hero",3.8,4.045],["hero",4.045,4.29],["hero",4.29,4.535],["hero",4.535,4.658],["hero",4.658,4.842],["hero",4.842,4.964],["hero",4.964,5.087],["hero",5.087,5.516],["hero",5.516,6.067],["hero",6.13,6.493],["hero",6.493,6.857],["hero",6.857,7.064],["hero",7.064,7.324],["hero",7.324,7.687],["hero",7.687,7.999],["hero",7.999,8.103],["student",8.17,8.468],["student",8.468,8.554],["student",8.554,8.809],["student",8.809,8.894],["student",8.894,9.107],["student",9.107,9.321],["student",9.321,9.789],["student",9.789,10.13],["hero",10.21,10.341],["hero",10.341,10.538],["hero",10.538,10.669],["hero",10.669,10.866],["hero",10.866,11.128],["hero",11.128,11.587],["hero",11.587,12.046],["hero",12.046,12.439],["hero",12.439,12.767],["hero",12.767,13.029],["seller",13.1,13.441],["seller",13.441,13.713],["seller",13.713,13.849],["seller",13.849,14.258],["seller",14.258,14.53],["seller",14.53,14.735],["seller",14.735,14.871],["seller",14.871,15.143],["seller",15.143,15.348],["hero",15.42,15.785],["hero",15.785,16.15],["hero",16.15,16.393],["hero",16.393,16.515],["hero",16.515,16.758],["hero",16.758,17.002],["hero",17.002,17.123],["hero",17.123,17.671],["politician",17.74,17.854],["politician",17.854,18.251],["politician",18.251,18.535],["politician",18.535,18.876],["politician",18.876,19.16],["politician",19.16,19.274],["politician",19.274,19.614],["politician",19.614,20.012],["hero",20.07,20.286],["hero",20.286,20.448],["hero",20.448,20.773],["hero",20.773,21.151],["hero",21.151,21.313],["hero",21.313,21.421],["hero",21.421,21.692],["hero",21.692,21.8],["hero",21.8,22.232],["hero",22.39,22.499],["hero",22.499,22.989],["hero",22.989,23.315],["hero",23.315,23.479],["hero",23.479,23.805],["hero",23.805,24.132],["hero",24.132,24.567],["hero",24.567,24.949],["neighbor",25.0,25.271],["neighbor",25.271,25.543],["neighbor",25.543,25.678],["neighbor",25.678,25.95],["neighbor",25.95,26.696],["neighbor",26.696,26.967],["hero",27.04,27.221],["hero",27.221,27.462],["hero",27.462,27.643],["hero",27.643,27.763],["hero",27.763,28.185],["hero",28.185,28.728],["hero",28.728,29.09],["hero",29.09,29.572],["hero",29.64,29.873],["hero",29.873,30.339],["hero",30.339,30.727],["hero",30.727,31.038],["hero",31.038,31.581],["hero",31.581,31.892],["neighbor",31.97,32.231],["neighbor",32.231,32.558],["neighbor",32.558,32.754],["neighbor",32.754,33.081],["neighbor",33.081,33.277],["neighbor",33.277,33.603],["neighbor",33.603,33.93],["hero",34.01,34.247],["hero",34.247,34.642],["hero",34.642,35.116],["hero",35.116,35.274],["hero",35.274,35.59],["hero",35.59,35.827],["neighbor",36.05,36.667],["neighbor",36.667,36.899],["neighbor",36.899,37.13],["neighbor",37.13,37.439],["neighbor",37.439,37.902],["neighbor",37.902,38.596],["hero",38.65,38.887],["hero",38.887,39.124],["hero",39.124,39.502],["hero",39.502,39.787],["hero",39.787,39.976],["hero",39.976,40.45],["hero",40.45,40.544],["hero",40.544,40.923],["boss",40.98,41.27],["boss",41.27,41.632],["boss",41.632,41.849],["boss",41.849,42.283],["boss",42.283,42.573],["boss",42.573,43.007],["boss",43.007,43.224],["hero",43.3,43.473],["hero",43.473,43.589],["hero",43.589,44.051],["hero",44.051,44.225],["hero",44.225,44.571],["hero",44.571,44.976],["hero",44.976,45.091],["hero",45.091,45.207],["hero",45.207,45.554],["boss",45.63,45.775],["boss",45.775,46.066],["boss",46.066,46.357],["boss",46.357,46.866],["boss",46.866,47.084],["boss",47.084,47.665],["boss",47.665,47.884],["hero",47.95,48.071],["hero",48.071,48.192],["hero",48.192,48.373],["hero",48.373,48.735],["hero",48.735,48.916],["hero",48.916,49.339],["hero",49.339,49.762],["hero",49.762,49.883],["hero",49.883,50.487],["hero",50.55,50.71],["hero",50.71,51.352],["hero",51.352,51.753],["hero",51.753,52.234],["hero",52.234,52.394],["hero",52.394,52.715],["hero",52.715,53.116],["hero",53.116,53.276],["hero",53.44,53.669],["hero",53.669,53.897],["hero",53.897,54.069],["hero",54.069,54.412],["hero",54.412,54.755],["hero",54.755,54.926],["hero",54.926,55.212],["hero",55.212,55.498],["hero",55.76,55.93],["hero",55.93,56.157],["hero",56.157,56.497],["hero",56.497,56.667],["hero",56.667,56.837],["hero",56.837,57.234],["hero",57.234,57.347],["hero",57.347,57.574],["hero",57.574,57.744],["hero",57.744,58.028],["hero",58.09,58.271],["hero",58.271,58.695],["hero",58.695,58.816],["hero",58.816,59.118],["hero",59.118,59.3],["hero",59.3,59.481],["hero",59.481,59.663],["hero",59.663,60.147],["hero",60.147,60.631],["seller",60.69,60.868],["seller",60.868,61.046],["seller",61.046,61.225],["seller",61.225,61.7],["seller",61.7,61.819],["seller",61.819,61.997],["seller",61.997,62.175],["seller",62.175,62.591],["hero",63.3,63.589],["hero",63.589,63.878],["hero",63.878,64.051],["hero",64.051,64.34],["hero",64.34,64.514],["hero",64.514,64.745],["hero",64.745,65.034],["hero",65.034,65.554],["hero",65.62,65.842],["hero",65.842,66.36],["hero",66.36,66.508],["hero",66.508,67.026],["hero",67.026,67.397],["hero",67.397,67.619],["hero",67.619,67.841],["hero",67.841,68.137],["hero",68.23,68.427],["hero",68.427,68.624],["hero",68.624,69.019],["hero",69.019,69.216],["hero",69.216,69.413],["hero",69.413,69.545],["hero",69.545,69.873],["hero",69.873,70.465],["hero",70.55,70.756],["hero",70.756,71.169],["hero",71.169,71.513],["hero",71.513,71.926],["hero",71.926,72.269],["hero",72.269,72.613],["hero",72.613,73.026],["hero",73.026,73.232],["hero",73.232,73.37],["hero",73.37,73.645],["seller",73.72,74.058],["seller",74.058,74.171],["seller",74.171,74.341],["seller",74.341,74.51],["seller",74.51,74.623],["seller",74.623,75.017],["seller",75.017,75.356],["seller",75.356,75.582],["seller",75.582,75.694],["hero",75.76,75.904],["hero",75.904,76.048],["hero",76.048,76.48],["hero",76.48,76.624],["hero",76.624,77.056],["hero",77.056,77.201],["hero",77.201,77.561],["hero",77.561,77.705],["hero",77.705,78.281],["hero",78.37,78.643],["hero",78.643,79.12],["hero",79.12,79.665],["hero",79.665,79.869],["hero",79.869,80.142],["hero",80.142,80.278],["hero",80.278,80.687],["hero",80.687,80.891],["neighbor",80.97,81.242],["neighbor",81.242,81.447],["neighbor",81.447,81.583],["neighbor",81.583,81.855],["neighbor",81.855,82.264],["neighbor",82.264,82.74],["neighbor",82.74,83.217],["hero",83.3,83.489],["hero",83.489,83.96],["hero",83.96,84.338],["hero",85.07,85.262],["hero",85.262,85.39],["hero",85.39,85.775],["hero",85.775,86.224],["hero",86.224,86.544],["hero",86.544,86.992],["hero",86.992,87.249],["hero",87.249,87.89],["hero",87.95,88.133],["hero",88.133,88.5],["hero",88.5,88.867],["hero",88.867,89.111],["hero",89.111,89.539],["hero",89.539,90.028],["hero",90.028,90.334],["hero",90.334,90.762],["hero",90.84,91.041],["hero",91.041,91.308],["hero",91.308,91.642],["hero",91.642,92.043],["hero",92.043,92.444],["hero",92.444,92.578],["hero",92.578,92.846],["hero",92.846,93.113],["hero",93.113,93.247],["hero",93.44,93.845],["hero",93.845,93.961],["hero",93.961,94.077],["hero",94.077,94.309],["hero",94.309,94.598],["hero",94.598,94.946],["hero",94.946,95.351],["hero",95.351,95.525],["hero",95.525,95.756],["hero",95.756,95.988],["hero",96.05,96.665],["hero",96.665,96.938],["hero",96.938,97.28],["hero",97.28,97.485],["hero",97.485,97.758],["hero",97.758,98.031]];
const talkAt = (who, f) => { const t = f / FPS;
  for (const w of WORDS) { if (w[0] !== who) continue; if (t >= w[1] && t <= w[2]) return ((t - w[1]) * 9) % 1 < 0.55 ? 1 : 0.25; if (w[1] > t) break; }
  return 0; };
const blinkAt = (f, seed) => { const per = 41 + (seed * 17) % 29, ph = (f + seed * 13) % per; return ph < 3 ? 1 : 0; };
export const LIGHTS = {
  day:    { az: 135, el: 48, sky: '#c4d6f2', ground: '#8a8262', hemi: 0.98, sun: '#fff1dc', sunI: 2.2, fog: '#cadcf0', fogNear: 55, fogFar: 420, skyTop: '#3f80d4', skyHor: '#c3daf2', sat: 1.1, vig: 0.27, shadowExt: 15, rimI: 1.15, bounceI: 0.4 },
  golden: { az: 25, el: 20, sky: '#b8a8d8', ground: '#7a5c48', hemi: 0.92, sun: '#ffb46c', sunI: 2.45, fog: '#f0c49c', fogNear: 50, fogFar: 400, skyTop: '#6f7fc0', skyHor: '#ffc98e', sunDisc: '#fff0c8', sunSize: 0.0035, sat: 1.12, vig: 0.3, shadowExt: 15, rimI: 1.25, bounceI: 0.45 },
  indoor: { az: 120, el: 55, sky: '#ffe6c4', ground: '#8a6a4e', hemi: 1.02, sun: '#ffe2b8', sunI: 1.95, fog: '#e8d8bc', fogNear: 30, fogFar: 220, skyTop: '#8a6a4e', skyHor: '#e8d0a8', sat: 1.08, vig: 0.32, shadowExt: 11, rimI: 0.95, bounceI: 0.55 },
  clinic: { az: 120, el: 55, sky: '#e8f4ff', ground: '#9ab8c8', hemi: 1.08, sun: '#ffffff', sunI: 1.9, fog: '#dceef8', fogNear: 30, fogFar: 220, skyTop: '#7ab8d8', skyHor: '#e8f4fa', sat: 1.08, vig: 0.26, shadowExt: 11, rimI: 1.0, bounceI: 0.5 },
  night:  { az: 200, el: 38, sky: '#5a6aa8', ground: '#3c3450', hemi: 1.08, sun: '#b8c8ff', sunI: 1.85, fog: '#3a4470', fogNear: 35, fogFar: 300, skyTop: '#1c2450', skyHor: '#5a5a94', sat: 1.14, vig: 0.3, shadowExt: 14, rimI: 1.3, rim: '#ff9ad5', bounceI: 0.35, bounce: '#ff8a5c' },
};
export const lightFor = (S) => ({ ...LIGHTS[S.light] });
const SH = (id, a, b, set, light, focus, cam, extra = {}) => ({ id, a: Math.round(a * FPS), b: Math.round(b * FPS) - 1, set, light, focus, cam, ...extra });
export const SHOTS = [
  SH('hook',0.00,1.48,'street','day',[0,1.3,0.8],{r:[4.35,3.95],ang:[-15,7],h:[1.65,1.5],fov:[42,41]},{dof:8}),
  SH('hook2',1.48,3.80,'street','day',[0,1.35,0.7],{r:[5.2,4.5],ang:[16,-8],h:[1.9,1.6],fov:[44,42]},{dof:6}),
  SH('twist',3.80,6.13,'street','day',[0.35,1.45,0.5],{r:[4.4,3.4],ang:[-20,10],h:[1.5,1.75],fov:[45,38]},{dof:9}),
  SH('because',6.13,8.17,'street','golden',[0,1.4,0.4],{r:[7.4,6.4],ang:[22,-12],h:[2.5,1.9],fov:[46,44]},{dof:4}),
  SH('school',8.17,10.21,'school','indoor',[0,1.3,0],{r:[5.6,4.7],ang:[-18,8],h:[1.9,1.65],fov:[44,42]},{dof:6}),
  SH('school2',10.21,13.10,'school','indoor',[0.2,1.25,0],{r:[8.2,7.0],ang:[24,-14],h:[2.6,2.0],fov:[47,45]},{dof:4}),
  SH('market',13.10,15.42,'market','day',[0,1.35,-0.3],{r:[6.2,5.2],ang:[-22,10],h:[2.0,1.7],fov:[45,43]},{dof:5}),
  SH('market2',15.42,17.74,'market','day',[0.3,1.4,0],{r:[4.6,3.8],ang:[18,-6],h:[1.7,1.85],fov:[43,40]},{dof:8}),
  SH('rally',17.74,20.07,'rally','day',[0,1.55,-0.6],{r:[7.8,6.6],ang:[-16,12],h:[2.4,1.95],fov:[46,44]},{dof:4}),
  SH('rally2',20.07,22.39,'rally','day',[0,1.7,-0.5],{r:[9.2,7.8],ang:[20,-10],h:[3.2,2.5],fov:[47,45]},{dof:3}),
  SH('hats',22.39,25.00,'street','day',[0,1.4,0.3],{r:[9.6,8.4],ang:[-26,14],h:[3.0,2.3],fov:[47,45]},{dof:3}),
  SH('hats2',25.00,27.04,'street','day',[0.45,1.45,0.4],{r:[4.2,3.5],ang:[14,-8],h:[1.75,1.6],fov:[42,39]},{dof:9}),
  SH('milo',27.04,29.64,'street','golden',[-0.2,1.35,0.5],{r:[4.8,4.0],ang:[-14,9],h:[1.6,1.8],fov:[43,41]},{dof:7}),
  SH('tiny',29.64,31.97,'street','golden',[-0.2,1.5,0.5],{r:[3.3,2.75],ang:[12,-5],h:[1.7,1.62],fov:[44,37]},{dof:10}),
  SH('soup',31.97,34.01,'home','indoor',[0,1.3,0],{r:[5.8,4.9],ang:[-18,8],h:[1.95,1.7],fov:[44,42]},{dof:6}),
  SH('soup2',34.01,36.05,'home','indoor',[-0.3,1.35,0.2],{r:[4.4,3.7],ang:[16,-7],h:[1.7,1.6],fov:[43,40]},{dof:8}),
  SH('library',36.05,38.65,'street','day',[0,1.4,0.2],{r:[6.6,5.6],ang:[-20,10],h:[2.2,1.8],fov:[45,43]},{dof:5}),
  SH('library2',38.65,40.98,'street','day',[0.1,1.4,0.5],{r:[5.0,4.2],ang:[18,-9],h:[1.8,1.65],fov:[43,41]},{dof:7}),
  SH('office',40.98,43.30,'office','indoor',[0,1.35,-0.3],{r:[6.4,5.4],ang:[-18,9],h:[2.1,1.75],fov:[45,43]},{dof:5}),
  SH('office2',43.30,45.63,'office','indoor',[-0.35,1.4,0],{r:[4.5,3.8],ang:[15,-6],h:[1.7,1.85],fov:[43,40]},{dof:8}),
  SH('fired',45.63,47.95,'office','indoor',[0.45,1.5,-0.2],{r:[4.8,3.6],ang:[-14,6],h:[1.6,1.9],fov:[45,38],roll:[0,-3]},{dof:9}),
  SH('broke',47.95,50.55,'street','golden',[0,1.25,0.6],{r:[7.6,6.5],ang:[24,-12],h:[2.7,2.0],fov:[46,44]},{dof:4}),
  SH('idea',50.55,53.44,'street','day',[0,1.45,0.3],{r:[9.0,7.6],ang:[-24,12],h:[3.4,2.4],fov:[47,45]},{dof:3}),
  SH('idea2',53.44,55.76,'street','day',[-0.2,1.45,0.5],{r:[4.6,3.9],ang:[16,-8],h:[1.75,1.95],fov:[43,40]},{dof:8}),
  SH('clinic',55.76,58.09,'clinic','clinic',[0,1.45,-0.5],{r:[7.8,6.6],ang:[-20,10],h:[2.5,1.95],fov:[46,44]},{dof:4}),
  SH('machine',58.09,60.69,'clinic','clinic',[0.15,1.35,-0.4],{r:[6.0,5.0],ang:[20,-10],h:[2.1,1.75],fov:[45,43]},{dof:6}),
  SH('patient',60.69,63.30,'clinic','clinic',[0.5,1.4,0],{r:[4.7,4.0],ang:[-15,8],h:[1.75,1.6],fov:[43,41]},{dof:7}),
  SH('result',63.30,65.62,'clinic','clinic',[0.4,1.45,0],{r:[4.3,3.6],ang:[14,-7],h:[1.7,1.85],fov:[43,39]},{dof:9}),
  SH('queue',65.62,68.23,'clinicout','day',[0,1.4,0.2],{r:[9.8,8.6],ang:[-26,12],h:[3.6,2.6],fov:[47,45]},{dof:3}),
  SH('queue2',68.23,70.55,'clinicout','golden',[0,1.5,0],{r:[11.5,10.0],ang:[22,-14],h:[4.8,3.4],fov:[48,46]},{dof:2}),
  SH('rich',70.55,73.72,'mansion','golden',[0,1.6,-0.6],{r:[10.5,9.0],ang:[-22,10],h:[3.4,2.5],fov:[47,45]},{dof:3}),
  SH('rich2',73.72,75.76,'clinic','clinic',[0.5,1.4,0],{r:[4.8,4.1],ang:[15,-7],h:[1.75,1.6],fov:[43,41]},{dof:7}),
  SH('rich3',75.76,78.37,'clinic','clinic',[0,1.45,-0.2],{r:[6.8,5.8],ang:[-18,10],h:[2.2,1.85],fov:[45,43]},{dof:5}),
  SH('lonely',78.37,80.97,'mansion','night',[0,1.35,0.4],{r:[8.6,7.4],ang:[20,-12],h:[2.8,2.1],fov:[46,44]},{dof:4}),
  SH('lonely2',80.97,83.30,'clinic','clinic',[0,1.4,0],{r:[5.4,4.6],ang:[-16,8],h:[1.9,1.7],fov:[44,42]},{dof:6}),
  SH('fine',83.30,85.07,'clinic','clinic',[-0.3,1.5,0.3],{r:[3.6,3.0],ang:[10,-4],h:[1.68,1.62],fov:[42,38]},{dof:10}),
  SH('wings',85.07,87.95,'clinic','clinic',[0,2.3,0],{r:[6.8,8.6],ang:[-18,10],h:[2.2,4.0],fov:[44,47],roll:[0,3]},{dof:5}),
  SH('fly',87.95,90.84,'sky','golden',[0,4.6,0],{r:[8.2,9.6],ang:[-24,16],h:[6.2,7.8],fov:[46,48]},{dof:3}),
  SH('laugh',90.84,93.44,'sky','golden',[0,5.2,0],{r:[7.2,6.0],ang:[18,-10],h:[6.8,6.0],fov:[45,42]},{dof:5}),
  SH('callback',93.44,96.05,'street','golden',[0,2.2,0.6],{r:[6.2,4.6],ang:[-14,8],h:[3.4,2.2],fov:[45,42]},{dof:6}),
  SH('cta',96.05,98.34,'street','golden',[0,1.45,0.7],{r:[4.4,3.7],ang:[12,-9],h:[1.9,1.65],fov:[43,41]},{dof:8}),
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
    const arcPos = lerp3(p.pos, c.pos, t); arcPos[1] += Math.sin(t * Math.PI) * 7.5;
    return { pos: arcPos, look: lerp3(p.look, c.look, t),
      fov: lerp(p.fov, c.fov, t) + Math.sin(t * Math.PI) * 16, roll: lerp(p.roll, c.roll, t) + Math.sin(t * Math.PI) * 5,
      shadowAt: lerp3(p.shadowAt, c.shadowAt, t), whip: Math.sin(t * Math.PI) };
  }
  return c;
};
export const dofAt = (f) => { const S = shotAt(f), C = camAt(f), F = focusOf(S);
  return { focus: Math.hypot(C.pos[0] - F[0], C.pos[1] - F[1], C.pos[2] - F[2]), cinf: C.whip ? 0 : (S.dof ?? 5), near: 1 }; };
export const worldAt = (f) => { const S = shotAt(f);
  return { shot: S.id, set: S.set, t: f / FPS, lt: (f - S.a) / FPS, k: clamp((f - S.a) / Math.max(1, S.b - S.a)) }; };
const MILO = { hat: 'cap', hatCol: '#d92b2b', outfit: 'hoodie', top: '#159a8c', pants: '#2e3a5c', shoes: '#2b2b33' };
const MILO_DOC = { hat: 'cap', hatCol: '#159a8c', outfit: 'lab', shirt: '#159a8c', pants: '#2e3a5c', shoes: '#2b2b33' };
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
  const bob = o.bob ?? Math.abs(Math.sin(f * 0.09 + seed * 2.1)) * 0.018;
  const opts = { expr: o.expr || 'neutral', look: o.look ?? 0, L: o.L || 'hang', R: o.R || 'hang',
    headTilt: q(o.tilt ?? Math.sin(f * 0.05 + seed) * 2.2, 1), blink: o.blink ?? blinkAt(f, seed),
    talk, pose: o.pose || 'stand', walk: o.walk, squash: o.squash || 0, weight: 1.38,
    ear: 0.8, earFlap: 0 };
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
  const milo = (dx, dz, o = {}) => A.push(['milo', dx, dz, { ear: 0.32, ...o }]);
  const doc = (dx, dz, o = {}) => A.push(['doc', dx, dz, { ear: 0.32, ...o }]);
  const neigh = (dx, dz, o = {}) => A.push(['neigh', dx, dz, { ear: 1.7, ...o }]);
  const boss = (dx, dz, o = {}) => A.push(['boss', dx, dz, { ear: 1.9, ...o }]);
  const ex = (i, dx, dz, o = {}) => A.push(['ex' + i, dx, dz, { ear: 1.5, ...o }]);
  const crowd = (n, z0 = -0.6, spread = 5.6, ear = 1.8) => {
    for (let i = 0; i < n; i++) ex(i % 10, -spread / 2 + i * (spread / Math.max(1, n - 1)), z0 - (i % 3) * 0.55,
      { expr: i % 3 ? 'smile' : 'shock', ear: ear + (i % 3) * 0.35, s: 0.92 + (i % 3) * 0.05,
        R: i % 2 ? 'wave' : 'hang', L: i % 3 ? 'hang' : 'mouth', bob: Math.abs(Math.sin(f * 0.16 + i * 1.7)) * 0.045 });
  };
  switch (S.id) {
    case 'hook': milo(-0.38, 1.05, { expr: 'shock', s: 1.12, R: 'point', L: 'mouth', look: 0.55, blink: 0 });
      neigh(0.68, 0.45, { expr: 'nervous', ear: grow(lt, 0.55, 2.35, 0.35, 0.9), L: 'mouth', R: 'holdUp', look: -0.4 }); break;
    case 'hook2': milo(-0.75, 0.7, { expr: 'grin', R: gest(f, 'point', 'up', 0.14), L: 'hip', look: 0.4 });
      neigh(0.85, 0.3, { expr: 'shock', ear: 2.45, L: 'mouth', R: 'mouth', blink: 0 }); ex(2, 2.1, -0.7, { ear: 1.6 }); break;
    case 'twist': neigh(0.45, 0.5, { expr: 'shock', ear: grow(lt, 2.45, 2.95, 0.7, 0.8), L: 'up', R: 'up', blink: 0, bob: Math.abs(Math.sin(f * 0.3)) * 0.06 });
      milo(-1.15, 0.1, { expr: 'laugh', R: 'point', L: 'hip', look: 0.6 }); break;
    case 'because': milo(-0.7, 0.5, { expr: 'smirk', R: 'point', L: 'hip', look: 0.3 });
      neigh(0.8, 0.25, { expr: 'nervous', ear: 2.6, L: 'mouth', R: 'hang' }); crowd(4, -1.5, 6.4, 1.7); break;
    case 'school': A.push(['student', -0.35, 0.25, { expr: 'nervous', ear: grow(lt, 0.5, 2.5, 0.55, 0.95), s: 1.18, R: 'holdUp', L: 'hang', look: 0.4 }]);
      ex(1, 1.05, -0.35, { expr: 'stern', ear: 0.9, L: 'cross', R: 'point', look: -0.5 });
      ex(8, -1.75, -0.6, { expr: 'shock', ear: 1.2, s: 1.1, L: 'mouth' }); ex(9, 2.15, -0.8, { expr: 'laugh', ear: 1.4, s: 1.1, R: 'point' }); break;
    case 'school2': A.push(['student', 0, 0.35, { expr: 'shock', ear: 2.9, earFlap: Math.sin(f * 0.22) * 0.25, s: 1.32, L: 'up', R: 'up', blink: 0 }]);
      milo(-1.9, -0.2, { expr: 'laugh', R: 'point', look: 0.6 }); ex(1, 1.85, -0.5, { expr: 'shock', ear: 0.9, L: 'mouth', R: 'mouth' });
      ex(8, -3.1, -1.1, { expr: 'shock', ear: 1.3, s: 1.1 }); ex(9, 3.15, -1.15, { expr: 'laugh', ear: 1.5, s: 1.1, R: 'up' }); break;
    case 'market': A.push(['seller', -0.55, -0.5, { expr: 'grin', ear: grow(lt, 0.7, 2.5, 0.6, 1.0), R: 'holdUp', L: 'wave', look: 0.3 }]);
      milo(0.95, 0.45, { expr: 'think', L: 'chin', R: 'cross', look: -0.5 }); ex(2, 2.25, -0.5, { ear: 1.8 }); ex(5, -2.35, -0.4, { ear: 1.4 }); break;
    case 'market2': A.push(['seller', 0.25, 0, { expr: 'shock', ear: 2.7, earFlap: Math.sin(f * 0.3) * 0.55, L: 'up', R: 'up', blink: 0 }]);
      milo(-1.35, 0.35, { expr: 'laugh', R: 'point', look: 0.6 }); ex(2, 1.85, -0.6, { expr: 'laugh', ear: 1.9, R: 'wave' }); break;
    case 'rally': A.push(['poli', -0.4, -0.85, { expr: 'grin', ear: grow(lt, 0.8, 2.6, 0.65, 1.1), ground: 0.72, R: 'up', L: 'point', s: 1.05 }]);
      milo(1.25, 0.55, { expr: 'shock', L: 'mouth', look: -0.5 }); crowd(5, 1.15, 6.8, 1.6); break;
    case 'rally2': A.push(['poli', -0.4, -0.85, { expr: 'shock', ear: 3.05, earFlap: Math.sin(f * 0.2) * 0.2, ground: 0.72, L: 'up', R: 'up', blink: 0, s: 1.05 }]);
      milo(1.45, 0.6, { expr: 'laugh', R: 'point', look: -0.6 }); crowd(6, 1.2, 7.6, 1.8); break;
    case 'hats': milo(-0.4, 0.7, { expr: 'grin', R: gest(f, 'wave', 'point', 0.15), L: 'hip' }); crowd(7, -0.7, 8.6, 2.0); break;
    case 'hats2': neigh(0.5, 0.4, { expr: 'nervous', ear: grow(lt, 1.9, 2.7, 0.8, 0.8), L: 'mouth', R: 'hip', tilt: -5 });
      milo(-0.95, 0.55, { expr: 'smirk', R: 'point', L: 'hip', look: 0.6 }); break;
    case 'milo': milo(-0.35, 0.55, { expr: 'grin', s: 1.06, R: 'thumb', L: 'hip', look: 0.15 });
      neigh(1.15, -0.1, { expr: 'shock', ear: 2.5, L: 'mouth', s: 0.94 }); ex(3, -2.2, -0.7, { ear: 1.9 }); break;
    case 'tiny': milo(-0.3, 0.55, { expr: 'nervous', ear: 0.24, L: 'mouth', R: 'hang', tilt: 5, s: 1.08 });
      neigh(1.0, 0, { expr: 'laugh', ear: 2.7, R: 'point', look: -0.6, s: 0.95 }); break;
    case 'soup': neigh(0.95, -0.2, { expr: 'smirk', ear: 2.0, R: gest(f, 'point', 'hold', 0.18), look: -0.5 });
      milo(-0.75, 0.35, { expr: 'nervous', L: 'hold', R: 'hold', look: 0.4 }); ex(0, -2.15, -0.7, { expr: 'smile', ear: 1.1, R: 'wave' }); break;
    case 'soup2': milo(-0.45, 0.4, { expr: 'nervous', R: 'holdUp', L: 'hang', look: -0.5 });
      ex(0, -1.95, -0.55, { expr: 'shock', ear: 1.15, L: 'mouth', R: 'mouth', blink: 0 });
      neigh(1.15, -0.15, { expr: 'shock', ear: grow(lt, 2.0, 2.55, 0.5, 0.8), L: 'mouth' }); break;
    case 'library': neigh(0.65, 0.25, { expr: 'nervous', ear: grow(lt, 1.8, 2.6, 0.7, 0.9), R: 'point', L: 'mouth', look: -0.5 });
      milo(-0.95, 0.45, { expr: 'think', L: 'chin', R: 'cross', look: 0.5 }); ex(4, 2.3, -0.8, { ear: 1.7 }); break;
    case 'library2': milo(-0.55, 0.55, { expr: 'smirk', R: 'point', L: 'hip', look: 0.6 });
      neigh(0.95, 0.15, { expr: 'shock', ear: 2.85, L: 'mouth', R: 'holdUp', blink: 0 }); break;
    case 'office': boss(0.75, -0.55, { expr: 'stern', ear: grow(lt, 1.6, 2.35, 0.6, 0.95), R: 'point', L: 'hip', look: -0.5 });
      milo(-0.95, 0.3, { expr: 'nervous', L: 'hold', R: 'hold', look: 0.5 }); ex(7, 2.4, -1.0, { ear: 1.6 }); break;
    case 'office2': milo(-0.5, 0.4, { expr: 'nervous', R: 'holdUp', L: 'hang', look: 0.5 });
      boss(1.05, -0.35, { expr: 'shock', ear: 2.5, L: 'mouth', R: 'mouth', blink: 0 }); break;
    case 'fired': boss(0.55, -0.2, { expr: 'angry', ear: 2.75, earFlap: Math.sin(f * 0.35) * 0.3, R: 'point', L: 'hip', look: -0.6, s: 1.06 });
      milo(-1.05, 0.45, { expr: 'shock', L: 'mouth', R: 'hang', blink: 0, yOff: -smooth(clamp((lt - 0.9) / 0.7)) * 0.12 }); break;
    case 'broke': milo(-0.3, 0.65, { expr: 'bored', ear: 0.28, L: 'hang', R: 'hang', tilt: 6, walk: (f % 60) / 60, bob: 0.01 });
      neigh(1.7, -0.4, { expr: 'smile', ear: 2.2, R: 'wave', s: 0.94 }); crowd(3, -1.7, 7.5, 1.9); break;
    case 'idea': milo(-0.4, 0.75, { expr: 'think', L: 'chin', R: 'point', look: 0.3 }); crowd(7, -0.8, 9.2, 2.1); break;
    case 'idea2': milo(-0.35, 0.55, { expr: 'grin', ear: 0.32, R: 'up', L: 'point', bob: Math.abs(Math.sin(f * 0.26)) * 0.07, blink: 0 });
      neigh(1.15, 0, { expr: 'shock', ear: 2.6, L: 'mouth', R: 'mouth' }); break;
    case 'clinic': doc(-0.85, 0.35, { expr: 'grin', R: gest(f, 'wave', 'point', 0.16), L: 'hip' });
      neigh(0.95, -0.15, { expr: 'nervous', ear: 2.55, L: 'mouth' }); ex(2, 2.35, -0.8, { ear: 2.0 }); ex(6, -2.5, -0.8, { ear: 1.8 }); break;
    case 'machine': doc(-1.15, 0.3, { expr: 'grin', R: 'point', L: 'holdUp', look: 0.5 });
      neigh(0.85, -0.1, { expr: 'nervous', ear: grow(lt, 2.55, 1.55, 0.9, 1.3), pose: 'sit', ground: 0.78, L: 'hang', R: 'hang', bob: 0 }); break;
    case 'patient': neigh(0.55, 0.3, { expr: 'nervous', ear: 2.35, L: 'mouth', R: 'point', look: -0.5 });
      doc(-1.0, 0.45, { expr: 'smile', R: 'thumb', L: 'hip', look: 0.5 }); break;
    case 'result': neigh(0.45, 0.35, { expr: 'shock', ear: grow(lt, 2.35, 0.55, 0.55, 1.25), L: 'mouth', R: 'mouth', blink: 0,
        bob: Math.abs(Math.sin(f * 0.28)) * 0.06 });
      doc(-1.1, 0.4, { expr: 'grin', R: 'thumb', L: 'hip', look: 0.5 }); break;
    case 'queue': doc(-0.5, 0.9, { expr: 'grin', R: 'wave', L: 'hip' }); crowd(8, -0.5, 10.5, 2.1); break;
    case 'queue2': doc(0, 1.0, { expr: 'laugh', R: 'up', L: 'up', bob: Math.abs(Math.sin(f * 0.24)) * 0.06 }); crowd(9, -0.7, 12.5, 2.2); break;
    case 'rich': milo(-0.6, 0.75, { expr: 'grin', R: 'up', L: 'point', bob: Math.abs(Math.sin(f * 0.22)) * 0.05 });
      neigh(1.35, 0.1, { expr: 'shock', ear: 0.6, L: 'mouth', R: 'wave' }); ex(2, -2.7, -0.6, { ear: 0.8 }); ex(5, 3.1, -0.7, { ear: 0.9 }); break;
    case 'rich2': boss(0.6, 0.25, { expr: 'nervous', ear: 2.9, L: 'mouth', R: 'hang', tilt: 5, look: -0.5 });
      doc(-1.05, 0.45, { expr: 'smirk', L: 'cross', R: 'cross', look: 0.5 }); break;
    case 'rich3': doc(-0.7, 0.4, { expr: 'grin', R: 'holdUp', L: 'hip', look: 0.4 });
      boss(0.95, -0.1, { expr: 'shock', ear: grow(lt, 2.9, 0.7, 0.7, 1.3), L: 'mouth', R: 'mouth', blink: 0 }); break;
    case 'lonely': milo(-0.25, 0.7, { expr: 'bored', ear: 0.3, L: 'hang', R: 'hang', tilt: 7, s: 1.02 }); break;
    case 'lonely2': neigh(0.85, 0.1, { expr: 'smile', ear: 0.62, R: 'point', L: 'hip', look: -0.5 });
      doc(-0.85, 0.45, { expr: 'think', L: 'chin', R: 'cross', look: 0.4 }); break;
    case 'fine': doc(-0.4, 0.5, { expr: 'nervous', ear: grow(lt, 0.32, 1.15, 1.05, 0.65), L: 'mouth', R: 'hang', s: 1.07, blink: 0 });
      neigh(1.0, -0.05, { expr: 'smile', ear: 0.62, look: -0.5, s: 0.95 }); break;
    case 'wings': { const lift = smooth(clamp((lt - 0.75) / 1.7));
      doc(0, 0.25, { expr: 'shock', ear: grow(lt, 1.15, 3.15, 0.35, 1.15), earFlap: Math.sin(f * 0.42) * 0.65,
        ground: lift * 2.6, L: 'up', R: 'up', blink: 0, bob: Math.sin(f * 0.42) * 0.05, s: 1.05 });
      neigh(1.75, 0.55, { expr: 'shock', ear: 0.62, L: 'mouth', R: 'mouth', blink: 0 }); break; }
    case 'fly': doc(lerp(-2.4, 2.2, smooth(k)), 0, { expr: 'laugh', ear: 3.2, earFlap: Math.sin(f * 0.38) * 0.8,
        ground: 4.7 + Math.sin(f * 0.1) * 0.25, L: 'up', R: 'up', bob: 0, roll: Math.sin(f * 0.08) * 0.08, s: 1.12 }); break;
    case 'laugh': doc(0, 0, { expr: 'laugh', ear: 3.2, earFlap: Math.sin(f * 0.34) * 0.75, ground: 5.25 + Math.sin(f * 0.12) * 0.2,
        L: 'up', R: 'wave', bob: 0, s: 1.22 }); break;
    case 'callback': { const down = smooth(clamp(k / 0.85));
      doc(-0.55, 0.85, { expr: 'laugh', ear: 3.05, earFlap: Math.sin(f * 0.3) * 0.55, ground: lerp(2.9, 0.15, down),
        L: 'up', R: 'point', bob: 0, s: 1.1 });
      neigh(0.95, 0.4, { expr: 'shock', ear: grow(lt, 0.62, 2.3, 1.35, 0.85), L: 'mouth', R: 'holdUp', blink: 0 }); break; }
    case 'cta': doc(-0.55, 0.8, { expr: 'wink', ear: 2.9, earFlap: Math.sin(f * 0.18) * 0.3, ground: 0.12, R: 'wave', L: 'thumb', s: 1.1 });
      neigh(0.72, 0.35, { expr: 'laugh', ear: 2.45, L: 'up', R: 'up', bob: Math.abs(Math.sin(f * 0.26)) * 0.06 }); break;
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
const HELD = { hook: ['cake', 'neigh', 'R', 'holdUp'], library2: ['cake', 'neigh', 'R', 'holdUp'],
  callback: ['cake', 'neigh', 'R', 'holdUp'], soup2: ['soup', 'milo', 'R', 'holdUp'],
  office2: ['phone', 'milo', 'R', 'holdUp'], machine: ['icepack', 'doc', 'L', 'holdUp'],
  rich3: ['money', 'doc', 'R', 'holdUp'], school: ['homework', 'student', 'R', 'holdUp'],
  market: ['apple', 'seller', 'R', 'holdUp'] };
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
  if (['idea2', 'result', 'rich', 'wings', 'laugh', 'cta'].includes(S.id)) sparkle(6, 0, S.id === 'laugh' ? 6.4 : 2.3, 0);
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
