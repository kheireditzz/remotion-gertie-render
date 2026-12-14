// Video 251 red-paperclip-house — flagship Ricks Clips Style Kit + aturan kita.
// 41 komposisi, 13 sub-lokasi, satu camera flight kontinu (whip-flight antar shot, hard cut 0),
// dialog Kyle vs Skeptic + Mayor, lip-sync per kata dari words.json (Piper lokal multi-voice).
// TANPA MUSIK. Caption Anton 164px kata pertama 0,00 dtk (captions.ass).
export const FPS = 30, TOTAL = 2830; // 94,33 dtk
export const SETX = { kipling: 0, apartment: 60, vancouver: 120, workshop: 180, campsite: 240, driveway: 300,
  queens: 360, snowfield: 420, yahk: 480, studio: 540, phoenix: 600, stage: 660, director: 720, cafeteria: 780 };
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const smooth = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const lerp = (a, b, t) => a + (b - a) * t, lerp3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const q = (x, n = 2) => Math.round(x * 10 ** n) / 10 ** n;

// kata dari voice asli (diisi dari work/words.json): [who, start, end]
export const WORDS = [["hero",0.0,0.232],["hero",0.232,0.464],["hero",0.464,0.637],["hero",0.637,1.159],["hero",1.159,1.507],["hero",1.507,1.623],["hero",1.623,1.912],["skeptic",1.9,2.041],["skeptic",2.041,2.253],["skeptic",2.253,2.677],["skeptic",2.677,3.03],["skeptic",3.03,3.313],["skeptic",3.313,3.595],["skeptic",3.595,3.737],["skeptic",3.737,4.09],["hero",4.1,4.542],["hero",4.542,4.873],["hero",4.873,5.259],["hero",5.259,5.425],["hero",5.425,5.646],["hero",5.64,5.779],["hero",5.779,6.056],["hero",6.056,6.195],["hero",6.195,6.611],["hero",6.611,6.749],["hero",6.749,7.165],["hero",7.165,7.512],["hero",7.512,7.65],["hero",7.65,8.066],["hero",8.066,8.205],["hero",8.205,8.621],["hero",8.621,8.967],["hero",8.967,9.106],["hero",9.106,9.453],["hero",9.44,9.784],["hero",9.784,10.079],["hero",10.079,10.374],["hero",10.374,10.521],["hero",10.521,10.963],["hero",10.963,11.16],["hero",11.16,11.455],["hero",11.455,11.602],["hero",11.602,11.848],["skeptic",11.84,11.971],["skeptic",11.971,12.298],["skeptic",12.298,12.494],["skeptic",12.494,12.887],["skeptic",12.887,13.41],["hero",13.4,13.56],["hero",13.56,13.721],["hero",13.721,13.828],["hero",13.828,14.309],["hero",14.309,14.79],["hero",14.79,14.95],["hero",14.95,15.057],["hero",15.057,15.645],["hero",15.645,15.805],["hero",15.8,16.027],["hero",16.027,16.197],["hero",16.197,16.367],["hero",16.367,16.538],["hero",16.538,16.651],["hero",16.651,17.389],["hero",17.389,17.842],["hero",17.842,18.069],["hero",18.069,18.183],["hero",18.183,18.58],["hero",18.58,18.807],["skeptic",18.8,19.199],["skeptic",19.199,19.438],["skeptic",19.438,19.677],["skeptic",19.677,19.917],["skeptic",19.917,20.076],["skeptic",20.076,20.395],["hero",20.4,20.745],["hero",20.745,20.975],["hero",20.975,21.263],["hero",21.263,21.493],["hero",21.493,21.723],["hero",21.723,22.068],["hero",22.068,22.183],["hero",22.183,22.586],["hero",22.586,22.816],["hero",22.816,23.104],["hero",23.1,23.261],["hero",23.261,23.584],["hero",23.584,23.852],["hero",23.852,24.121],["hero",24.121,24.444],["hero",24.444,24.551],["hero",24.551,24.82],["hero",24.82,25.303],["skeptic",25.3,25.499],["skeptic",25.499,25.797],["skeptic",25.797,26.194],["skeptic",26.194,26.542],["skeptic",26.542,26.84],["hero",26.83,27.049],["hero",27.049,27.213],["hero",27.213,27.705],["hero",27.705,28.033],["hero",28.033,28.143],["hero",28.143,28.525],["hero",28.525,28.799],["hero",28.799,28.963],["hero",28.963,29.182],["hero",29.182,29.4],["hero",29.4,29.838],["hero",29.83,30.049],["hero",30.049,30.376],["hero",30.376,30.486],["hero",30.486,31.032],["hero",31.032,31.141],["hero",31.141,31.414],["hero",31.414,31.742],["skeptic",31.73,31.969],["skeptic",31.969,32.328],["skeptic",32.328,32.567],["skeptic",32.567,32.806],["skeptic",32.806,33.165],["skeptic",33.165,33.345],["hero",33.33,33.678],["hero",33.678,34.026],["hero",34.026,34.304],["hero",34.304,34.583],["hero",34.583,34.722],["hero",34.722,35.07],["hero",35.07,35.209],["hero",35.209,35.487],["hero",35.487,35.696],["hero",35.73,36.283],["hero",36.283,36.615],["hero",36.615,36.725],["hero",36.725,36.946],["hero",36.946,37.112],["hero",37.112,37.278],["hero",37.278,37.388],["hero",37.388,37.61],["hero",37.61,37.997],["hero",37.997,38.439],["hero",38.43,38.651],["hero",38.651,38.946],["hero",38.946,39.093],["hero",39.093,39.388],["hero",39.388,39.683],["hero",39.683,40.125],["hero",40.125,40.273],["hero",40.273,40.568],["hero",40.568,40.789],["hero",40.85,41.005],["hero",41.005,41.314],["hero",41.314,41.417],["hero",41.417,41.881],["hero",41.881,42.293],["hero",42.293,42.396],["hero",42.396,42.757],["skeptic",42.75,43.01],["skeptic",43.01,43.14],["skeptic",43.14,43.726],["skeptic",43.726,43.856],["skeptic",43.856,43.987],["skeptic",43.987,44.377],["skeptic",44.377,44.637],["hero",44.65,44.933],["hero",44.933,45.075],["hero",45.075,45.499],["hero",45.499,45.924],["hero",45.924,46.065],["hero",46.065,46.278],["hero",46.278,46.49],["hero",46.49,46.773],["hero",46.773,46.915],["hero",46.915,47.198],["hero",47.198,47.339],["hero",47.339,47.835],["hero",47.85,48.069],["hero",48.069,48.397],["hero",48.397,48.506],["hero",48.506,48.998],["hero",48.998,49.217],["hero",49.217,49.436],["hero",49.436,49.654],["hero",49.654,49.928],["hero",49.928,50.256],["hero",50.25,50.388],["hero",50.388,50.664],["hero",50.664,50.802],["hero",50.802,51.146],["hero",51.146,51.767],["hero",51.767,51.905],["hero",51.905,52.112],["hero",52.112,52.457],["skeptic",52.45,52.856],["skeptic",52.856,53.126],["skeptic",53.126,53.262],["skeptic",53.262,53.465],["skeptic",53.465,53.87],["skeptic",53.87,54.006],["skeptic",54.006,54.344],["hero",54.35,54.584],["hero",54.584,55.051],["hero",55.051,55.226],["hero",55.226,55.343],["hero",55.343,55.868],["hero",55.868,56.102],["hero",56.102,56.335],["hero",56.335,56.627],["skeptic",56.62,56.813],["skeptic",56.813,57.2],["skeptic",57.2,57.522],["skeptic",57.522,57.908],["skeptic",57.908,58.101],["skeptic",58.101,58.23],["skeptic",58.23,58.488],["skeptic",58.488,58.81],["hero",58.82,59.145],["hero",59.145,59.238],["hero",59.238,59.47],["hero",59.47,59.841],["hero",59.841,60.259],["hero",60.259,60.444],["hero",60.444,60.723],["hero",60.72,60.862],["hero",60.862,61.146],["hero",61.146,61.288],["hero",61.288,61.43],["hero",61.43,61.999],["hero",61.999,62.283],["hero",62.283,62.425],["hero",62.425,62.638],["hero",62.638,62.922],["hero",62.93,63.103],["hero",63.103,63.276],["hero",63.276,63.564],["hero",63.564,63.852],["hero",63.852,64.14],["hero",64.14,64.37],["hero",64.37,64.831],["hero",64.83,65.076],["hero",65.076,65.569],["hero",65.569,65.877],["hero",65.877,66.247],["hero",66.247,66.493],["hero",66.493,66.801],["hero",66.801,66.925],["hero",66.925,67.294],["hero",67.294,67.417],["hero",67.417,67.602],["hero",67.602,68.095],["hero",68.095,68.218],["hero",68.218,68.341],["hero",68.33,68.557],["hero",68.557,68.897],["hero",68.897,69.237],["hero",69.237,69.747],["hero",69.747,69.974],["hero",69.974,70.314],["hero",70.314,70.541],["hero",70.541,70.711],["hero",70.711,70.824],["hero",70.824,71.108],["hero",71.108,71.334],["hero",71.334,71.618],["skeptic",71.63,71.744],["skeptic",71.744,71.916],["skeptic",71.916,72.43],["skeptic",72.43,72.602],["skeptic",72.602,72.888],["skeptic",72.888,73.059],["skeptic",73.059,73.517],["hero",73.53,73.735],["hero",73.735,74.076],["hero",74.076,74.28],["hero",74.28,74.485],["hero",74.485,74.962],["hero",74.962,75.235],["hero",75.235,75.576],["hero",75.576,75.849],["hero",75.849,76.053],["hero",76.053,76.326],["hero",76.326,76.599],["hero",76.599,76.735],["hero",76.73,76.92],["hero",76.92,77.015],["hero",77.015,77.253],["hero",77.253,77.443],["hero",77.443,77.729],["hero",77.729,78.062],["hero",78.062,78.633],["mayor",78.63,78.969],["mayor",78.969,79.105],["mayor",79.105,79.376],["mayor",79.376,79.716],["mayor",79.716,79.987],["mayor",79.987,80.258],["mayor",80.258,80.462],["mayor",80.462,81.072],["mayor",81.072,81.412],["skeptic",81.41,81.539],["skeptic",81.539,81.797],["skeptic",81.797,82.119],["skeptic",82.119,82.377],["skeptic",82.377,82.505],["skeptic",82.505,82.763],["skeptic",82.763,82.956],["skeptic",82.956,83.601],["hero",83.61,83.894],["hero",83.894,84.036],["hero",84.036,84.32],["hero",84.32,84.816],["hero",84.816,85.029],["hero",85.029,85.313],["hero",85.313,85.668],["hero",85.668,85.81],["hero",85.81,86.306],["hero",86.3,86.733],["hero",86.733,87.057],["hero",87.057,87.544],["hero",87.544,87.652],["hero",87.652,87.923],["skeptic",87.91,88.036],["skeptic",88.036,88.289],["skeptic",88.289,88.542],["skeptic",88.542,88.731],["skeptic",88.731,89.047],["skeptic",89.047,89.237],["skeptic",89.237,89.553],["skeptic",89.553,89.742],["hero",89.77,89.878],["hero",89.878,90.203],["hero",90.203,90.691],["hero",90.691,91.178],["hero",91.178,91.666],["hero",91.666,91.882],["hero",91.882,92.045],["hero",92.045,92.316],["hero",92.316,92.478],["hero",92.478,92.857],["hero",92.857,93.399],["hero",93.399,93.615],["hero",93.615,93.886]];
const talkAt = (who, f) => { const t = f / FPS;
  for (const w of WORDS) { if (w[0] !== who) continue; if (t >= w[1] && t <= w[2]) return ((t - w[1]) * 9) % 1 < 0.55 ? 1 : 0.25; if (w[1] > t) break; }
  return 0; };
const blinkAt = (f, seed) => { const per = 41 + (seed * 17) % 29, ph = (f + seed * 13) % per; return ph < 3 ? 1 : 0; };

// ---------- lights ----------
export const LIGHTS = {
  day:    { az: 135, el: 48, sky: '#c4d6f2', ground: '#8a8262', hemi: 0.98, sun: '#fff1dc', sunI: 2.2, fog: '#cadcf0', fogNear: 55, fogFar: 420, skyTop: '#3f80d4', skyHor: '#c3daf2', sat: 1.1, vig: 0.27, shadowExt: 15, rimI: 1.15, bounceI: 0.4 },
  golden: { az: 25, el: 20, sky: '#b8a8d8', ground: '#7a5c48', hemi: 0.92, sun: '#ffb46c', sunI: 2.45, fog: '#f0c49c', fogNear: 50, fogFar: 400, skyTop: '#6f7fc0', skyHor: '#ffc98e', sunDisc: '#fff0c8', sunSize: 0.0035, sat: 1.12, vig: 0.3, shadowExt: 15, rimI: 1.25, bounceI: 0.45 },
  indoor: { az: 120, el: 55, sky: '#ffe6c4', ground: '#8a6a4e', hemi: 1.02, sun: '#ffe2b8', sunI: 1.95, fog: '#e8d8bc', fogNear: 30, fogFar: 220, skyTop: '#8a6a4e', skyHor: '#e8d0a8', sat: 1.08, vig: 0.32, shadowExt: 11, rimI: 0.95, bounceI: 0.55 },
  night:  { az: 200, el: 38, sky: '#5a6aa8', ground: '#3c3450', hemi: 1.08, sun: '#b8c8ff', sunI: 1.85, fog: '#3a4470', fogNear: 35, fogFar: 300, skyTop: '#1c2450', skyHor: '#5a5a94', sat: 1.14, vig: 0.3, shadowExt: 14, rimI: 1.3, rim: '#ff9ad5', bounceI: 0.35, bounce: '#ff8a5c' },
  stage:  { az: 160, el: 60, sky: '#8a7ac8', ground: '#4a3a5c', hemi: 1.52, sun: '#ffd9f2', sunI: 2.7, fog: '#2e2450', fogNear: 30, fogFar: 260, skyTop: '#241a4a', skyHor: '#6a4a94', sat: 1.16, vig: 0.3, shadowExt: 14, rimI: 1.5, rim: '#7ce8ff', bounceI: 0.4, bounce: '#ff9a6c' },
  snow:   { az: 130, el: 42, sky: '#d8e8f8', ground: '#c8d4e4', hemi: 1.02, sun: '#fff4e0', sunI: 2.15, fog: '#dceaf6', fogNear: 45, fogFar: 380, skyTop: '#4a90d8', skyHor: '#d8ecfa', sat: 1.06, vig: 0.18, shadowExt: 16, rimI: 0.9, bounceI: 0.5 },
};
export const lightFor = (S) => ({ ...LIGHTS[S.light] });

// ---------- shots ----------
// a,b detik (dari timing voice asli). focus: [dx, fy, dz] relatif set. cam: r/ang(deg)/h/fov [dari,ke]
const SH = (id, a, b, set, light, focus, cam, extra = {}) => ({ id, a: Math.round(a * FPS), b: Math.round(b * FPS) - 1, set, light, focus, cam, ...extra });
export const SHOTS = [
  SH('hook',     0.00, 1.90, 'kipling',   'day',    [-0.1, 1.35, 1.9],   { r: [4.05, 4.45], ang: [-16, 7],   h: [1.75, 1.55], fov: [41, 43] }, { dof: 7 }),
  SH('crumb',    1.90, 4.10, 'apartment', 'indoor', [0.1, 1.42, 0],      { r: [3.1, 2.75], ang: [14, -6],  h: [1.7, 1.6],   fov: [40, 38] }, { dof: 10 }),
  SH('icons',    4.10, 5.64, 'apartment', 'indoor', [0, 1.62, -0.4],     { r: [8.6, 7.6],  ang: [-20, 12], h: [2.5, 2.1],   fov: [46, 44] }, { dof: 4 }),
  SH('desk',     5.64, 7.60, 'apartment', 'indoor', [0.1, 1.3, -0.6],    { r: [6.8, 5.8],  ang: [26, 12],  h: [2.1, 1.8],   fov: [44, 42] }, { dof: 7 }),
  SH('map',      7.60, 9.44, 'apartment', 'indoor', [0.15, 1.55, -1.2],  { r: [6.9, 5.9],  ang: [-24, -8], h: [1.95, 1.75], fov: [43, 41] }, { dof: 8 }),
  SH('because',  9.44, 11.84,'apartment', 'indoor', [0, 1.32, 0],        { r: [7.2, 6.4],  ang: [-14, 10], h: [1.35, 1.7],  fov: [43, 42] }, { dof: 6 }),
  SH('supplies',11.84, 13.40,'apartment', 'indoor', [0.15, 1.45, 0],     { r: [2.9, 2.6],  ang: [-12, 8],  h: [1.65, 1.58], fov: [39, 37] }, { dof: 11 }),
  SH('fishpen', 13.40, 15.80,'vancouver', 'day',    [0.1, 1.3, 0],       { r: [8.0, 7.1],  ang: [18, -10], h: [1.9, 1.65],  fov: [45, 43] }, { dof: 5 }),
  SH('knob',    15.80, 18.80,'workshop',  'indoor', [0, 1.32, 0],        { r: [7.0, 6.0],  ang: [-22, 6],  h: [2.0, 1.7],   fov: [44, 42] }, { dof: 7 }),
  SH('knobjoke',18.80, 20.40,'workshop',  'indoor', [0.05, 1.4, 0],      { r: [6.1, 5.5],  ang: [16, -4],  h: [1.75, 1.62], fov: [42, 40] }, { dof: 9 }),
  SH('stove',   20.40, 23.10,'campsite',  'golden', [0, 1.22, -0.3],     { r: [7.6, 6.5],  ang: [-26, 8],  h: [2.2, 1.7],   fov: [45, 43] }, { dof: 5 }),
  SH('generator',23.10,25.30,'driveway',  'day',    [0, 1.18, -0.3],     { r: [7.8, 6.6],  ang: [24, -8],  h: [1.15, 1.6],  fov: [44, 42] }, { dof: 6 }),
  SH('bigger',  25.30, 26.83,'driveway',  'day',    [0.85, 1.45, 0.4],   { r: [3.4, 2.7],  ang: [-10, 4],  h: [1.7, 1.62],  fov: [46, 36] }, { dof: 10 }),
  SH('neon',    26.83, 29.83,'queens',    'night',  [0, 1.5, -0.6],      { r: [8.2, 6.8],  ang: [-18, 12], h: [2.4, 1.9],   fov: [46, 44] }, { dof: 5 }),
  SH('snowmobile',29.83,31.73,'snowfield','snow',   [-0.2, 1.25, 0],     { r: [7.4, 6.4],  ang: [30, -14], h: [2.3, 1.9],   fov: [46, 44] }, { dof: 4 }),
  SH('slip',    31.73, 33.33,'snowfield', 'snow',   [-0.3, 1.2, 0.6],    { r: [6.6, 5.9],  ang: [-16, 6],  h: [1.9, 1.6],   fov: [43, 41], roll: [0, -4] }, { dof: 7 }),
  SH('faces',   33.33, 35.73,'vancouver', 'golden', [0, 1.35, 0],        { r: [9.4, 8.2],  ang: [-24, 16], h: [2.6, 2.1],   fov: [47, 45] }, { dof: 3 }),
  SH('yahk',    35.73, 38.43,'yahk',      'day',    [0.2, 1.55, -0.8],   { r: [11.2, 9.6], ang: [-20, 10], h: [4.6, 3.2],   fov: [48, 46] }, { dof: 2 }),
  SH('van',     38.43, 40.85,'yahk',      'day',    [0, 1.5, -0.2],      { r: [10.4, 9.2],  ang: [26, 4],   h: [2.6, 2.1],   fov: [46, 44] }, { dof: 3 }),
  SH('studio',  40.85, 42.75,'studio',    'stage',  [0, 1.32, -0.4],     { r: [7.6, 6.5],  ang: [-20, 8],  h: [2.1, 1.75],  fov: [44, 42] }, { dof: 6 }),
  SH('record',  42.75, 44.65,'studio',    'stage',  [0.8, 1.45, 0.3],    { r: [3.3, 2.65], ang: [12, -5],  h: [1.72, 1.62], fov: [44, 36] }, { dof: 10 }),
  SH('phoenix', 44.65, 47.85,'phoenix',   'golden', [0.1, 1.5, -0.6],    { r: [9.6, 8.1],  ang: [-28, 14], h: [2.7, 2.0],   fov: [46, 44] }, { dof: 4 }),
  SH('stage',   47.85, 50.25,'stage',     'stage',  [0.2, 1.8, -1.2],    { r: [8.4, 7.4], ang: [16, -12], h: [1.5, 2.2],   fov: [47, 45] }, { dof: 3 }),
  SH('giantclip',50.25,52.45,'stage',     'stage',  [0.2, 1.8, -0.8],    { r: [8.2, 7.2],  ang: [-14, 10], h: [2.3, 2.0],   fov: [46, 44] }, { dof: 4 }),
  SH('nailbite',52.45, 54.35,'stage',     'stage',  [1.9, 1.42, 1.6],    { r: [3.2, 2.8],  ang: [-12, 5],  h: [1.7, 1.62],  fov: [40, 38] }, { dof: 10 }),
  SH('globe',   54.35, 56.62,'director',  'indoor', [0.1, 1.35, 0],      { r: [6.2, 5.2],  ang: [20, -6],  h: [1.95, 1.7],  fov: [43, 41] }, { dof: 8 }),
  SH('fall',    56.62, 58.82,'director',  'indoor', [0, 1.28, 0.4],      { r: [7.0, 6.2],  ang: [-18, 8],  h: [2.0, 1.7],   fov: [44, 42] }, { dof: 6 }),
  SH('director',58.82, 60.72,'director',  'indoor', [-0.1, 1.4, -0.6],   { r: [8.8, 7.6],  ang: [22, -10], h: [2.4, 2.0],   fov: [45, 43] }, { dof: 5 }),
  SH('film',    60.72, 62.93,'director',  'golden', [0.1, 1.38, 0.6],    { r: [8.2, 7.0],  ang: [-24, 6],  h: [2.2, 1.85],  fov: [45, 43] }, { dof: 5 }),
  SH('value',   62.93, 64.83,'kipling',   'day',    [-0.1, 1.42, 1.7],   { r: [6.8, 5.9],  ang: [18, -8],  h: [2.0, 1.75],  fov: [43, 41] }, { dof: 7 }),
  SH('snack',   64.83, 68.33,'cafeteria', 'indoor', [0.2, 1.28, 0.3],    { r: [7.0, 6.1],  ang: [-20, 12], h: [2.3, 1.9],   fov: [45, 43] }, { dof: 5 }),
  SH('chain',   68.33, 71.63,'kipling',   'golden', [0, 1.45, 1.9],      { r: [11.8, 10.2], ang: [24, -16], h: [3.0, 2.4],   fov: [47, 45] }, { dof: 3 }),
  SH('treasure',71.63, 73.53,'kipling',   'golden', [0, 1.4, 1.9],       { r: [5.8, 5.1], ang: [-14, 7],  h: [1.8, 1.66],  fov: [42, 40] }, { dof: 8 }),
  SH('stories', 73.53, 76.73,'kipling',   'golden', [0.2, 1.55, 1.7],    { r: [9.6, 8.2],  ang: [-30, 18], h: [2.8, 2.2],   fov: [46, 44] }, { dof: 4 }),
  SH('phone',   76.73, 78.63,'apartment', 'indoor', [0, 1.35, -0.4],     { r: [6.4, 5.4],  ang: [22, 6],   h: [2.0, 1.72],  fov: [43, 41] }, { dof: 8 }),
  SH('mayor',   78.63, 81.41,'kipling',   'day',    [0.2, 1.7, 1.0],     { r: [11.8, 9.8], ang: [-16, 10], h: [4.8, 2.6],   fov: [47, 45] }, { dof: 3 }),
  SH('roof',    81.41, 83.61,'kipling',   'day',    [0, 2.3, 1.3],       { r: [7.8, 7.0],  ang: [14, -6],  h: [1.5, 2.6],   fov: [44, 42] }, { dof: 5 }),
  SH('calendar',83.61, 86.30,'kipling',   'day',    [0.3, 1.62, 1.5],    { r: [8.4, 7.2],  ang: [-20, 8],  h: [2.3, 2.0],   fov: [45, 43] }, { dof: 5 }),
  SH('porch',   86.30, 87.91,'kipling',   'golden', [0, 1.5, 1.5],       { r: [9.6, 8.7],  ang: [12, -6],  h: [2.2, 2.0],   fov: [45, 44] }, { dof: 4 }),
  SH('elbow',   87.91, 89.77,'kipling',   'golden', [0.1, 1.4, 2.0],     { r: [6.6, 5.9],  ang: [-16, 6],  h: [1.85, 1.7],  fov: [43, 41] }, { dof: 7 }),
  SH('callback',89.77, 94.33,'kipling',   'golden', [-0.1, 1.35, 1.9],   { r: [6.1, 4.4],  ang: [12, -15], h: [2.05, 1.72], fov: [44, 41] }, { dof: 7 }),
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const focusOf = (S) => [SETX[S.set] + S.focus[0], S.focus[1], S.focus[2]];
// easing flight: kecepatan TIDAK pernah nol di awal/akhir shot (no start-stop, no jitter)
const easeFlight = (t) => { t = clamp(t); return t - 0.18 * Math.sin(t * Math.PI * 2) / (Math.PI * 2); };
function camRaw(S, f) {
  const t = easeFlight(clamp((f - S.a) / Math.max(1, S.b - S.a)));
  const F = focusOf(S), c = S.cam;
  const r = lerp(c.r[0], c.r[1], t), ang = lerp(c.ang[0], c.ang[1], t) * Math.PI / 180, h = lerp(c.h[0], c.h[1], t);
  // creep drift supaya tidak pernah diam
  const drift = Math.sin(f * 0.021) * 0.05, bob = Math.sin(f * 0.017 + 1.3) * 0.035;
  return { pos: [F[0] + Math.sin(ang) * r + drift, h + bob, F[2] + Math.cos(ang) * r],
    look: [F[0] + Math.sin(f * 0.013) * 0.04, F[1] + Math.sin(f * 0.019) * 0.02, F[2]],
    fov: lerp(c.fov[0], c.fov[1], t), roll: lerp((c.roll || [0, 0])[0], (c.roll || [0, 0])[1], t) + Math.sin(f * 0.015) * 0.7,
    shadowAt: F };
}
// Transisi JALUR KAMERA BENAR (Kondo 15 Des 02:25 burik + 02:31 jalur benar):
// AKAR burik lama: lerp fisik 60 unit/15 frame menatap tanah -> frame kosong.
// Sekarang kamera TERBANG kontinu 40 frame (20 sebelum + 20 sesudah batas shot):
// naik + mundur ke sisi terbuka (pintu/jendela depan set interior, bukan nembus
// dinding samping/atap), arc tinggi di atas kota menatap tujuan, turun masuk lewat
// sisi terbuka ke framing shot berikut. No teleport, no nembus dinding, no burik.
export const TRANS = 40; // 1,33 dtk: flight pelan elegan ala film (Kondo 02:57 jangan terlalu cepat)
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
  const e = smooth(p);
  let pos;
  if (far) {
    // JALUR BENAR 4 titik (Kondo 02:31 + 03:02): mundur+naik keluar sisi terbuka
    // set lama -> terbang menyamping melewati rumah/jalan/lingkungan (strip kota)
    // -> sejajar di depan set tujuan -> masuk lurus lewat sisi terbuka (pintu/
    // jendela depan), TIDAK menyusur dinding samping, TIDAK nembus atap/dinding.
    const midX = (A.pos[0] + B.pos[0]) / 2, topY = Math.max(A.pos[1], B.pos[1]) + 7.5; // rendah: rumah/karakter mengisi frame, dilarang tanah kosong (Kondo 03:47)
    const W = [A.pos,
      [A.pos[0], A.pos[1] + 5.5, Math.max(A.pos[2] + 7, 14)],
      [midX, topY, 16],
      [B.pos[0], B.pos[1] + 4.5, Math.max(B.pos[2] + 9, 14.5)],
      B.pos];
    // Catmull-Rom mulus lewat semua titik jalur
    const seg = Math.min(W.length - 2, Math.floor(e * (W.length - 1)));
    const t = e * (W.length - 1) - seg;
    const P0 = W[Math.max(0, seg - 1)], P1 = W[seg], P2 = W[seg + 1], P3 = W[Math.min(W.length - 1, seg + 2)];
    pos = [0, 1, 2].map((i) => 0.5 * ((2 * P1[i]) + (-P0[i] + P2[i]) * t +
      (2 * P0[i] - 5 * P1[i] + 4 * P2[i] - P3[i]) * t * t +
      (-P0[i] + 3 * P1[i] - 3 * P2[i] + P3[i]) * t * t * t));
  } else {
    const ctrl = [(A.pos[0] + B.pos[0]) / 2,
      Math.max(A.pos[1], B.pos[1]) + 3.2, Math.max(A.pos[2], B.pos[2]) + 2.2];
    const u = 1 - e;
    pos = [0, 1, 2].map((i) => u * u * A.pos[i] + 2 * u * e * ctrl[i] + e * e * B.pos[i]);
  }
  const FA = focusOf(prev), FB = focusOf(cur);
  // ARAH pandang di-slerp cepat ke tujuan (selesai ~60% penerbangan): menatap
  // titik tengah antar-set = tanah kosong burik; menatap tujuan = rumah+jalan+
  // karakter tujuan selalu mengisi frame selama terbang.
  const dir = (F) => { const v = [F[0] - pos[0], F[1] - pos[1], F[2] - pos[2]];
    const L = Math.hypot(...v) || 1; return v.map((x) => x / L); };
  const dA = dir(FA), dB = dir(FB), q = smooth(clamp((p - 0.08) / 0.52));
  let d = dA.map((x, i) => x + (dB[i] - x) * q);
  const DL = Math.hypot(...d) || 1; d = d.map((x) => x / DL);
  const look = pos.map((x, i) => x + d[i] * 12);
  return { pos, look, fov: lerp(A.fov, B.fov, e) + Math.sin(p * Math.PI) * (far ? 7 : 5),
    roll: lerp(A.roll, B.roll, e) + Math.sin(p * Math.PI) * 3.0 * Math.sign(B.pos[0] - A.pos[0] || 1),
    shadowAt: lerp3(FA, FB, e), flight: Math.sin(p * Math.PI) };
};
export const camAt = (f) => camRaw(shotAt(f), f);
export const dofFor = (S, C) => { const F = focusOf(S);
  return { focus: Math.hypot(C.pos[0] - F[0], C.pos[1] - F[1], C.pos[2] - F[2]), cinf: S.dof ?? 5, near: 1 }; };
export const dofAt = (f) => dofFor(shotAt(f), camAt(f));
export const worldFor = (S, f) => ({ shot: S.id, set: S.set, t: f / FPS,
  lt: (f - S.a) / FPS, k: clamp((f - S.a) / Math.max(1, S.b - S.a)) });
export const worldAt = (f) => worldFor(shotAt(f), f);

// ---------- cast (bean-head kartu, kit rick.js) ----------
const KYLE = { hat: 'cap', hatCol: '#d92b2b', outfit: 'hoodie', top: '#159a8c', pants: '#7a5230', shoes: '#2b2b33' };
const SKEP = { hat: 'beanie', hatCol: '#e0a81c', outfit: 'tee', top: '#e8762b', pants: '#2e3a5c', glasses: 'round', shoes: '#333' };
const MAYOR = { hat: 'fedora', hatCol: '#7a5230', band: '#b8282b', outfit: 'suit', top: '#6a4a34', shirt: '#f6f3ee', tie: '#b8282b', moustache: '#c8c2b8', shoes: '#2b2118' };
const EXTRAS = [
  { hairStyle: 'long', hair: '#4a2c1c', outfit: 'tee', top: '#e86a9a', pants: '#3b5b9a' },
  { hairStyle: 'bun', hair: '#1e1714', outfit: 'hoodie', top: '#7a5fd0', pants: '#333a4a' },
  { hairStyle: 'curly', hair: '#241a14', outfit: 'overalls', top: '#f2b733', pants: '#5d86b8' },
  { hat: 'straw', outfit: 'tee', top: '#4f9a5c', pants: '#8a6a42' },
  { hat: 'hardhat', hatCol: '#f5c02e', outfit: 'vest', top: '#5c6b7a', pants: '#3b3f52' },
  { hairStyle: 'spiky', hair: '#f2f0ea', outfit: 'suit', top: '#24222a', shirt: '#f6f3ee', tie: '#24222a' },
  { hat: 'fedora', hatCol: '#3e3943', band: '#7c2630', outfit: 'suit', top: '#2b2f3d', beard: '#3a2a22' },
  { hairStyle: 'pigtails', hair: '#8a4a22', outfit: 'tee', top: '#3fa8d8', pants: '#e86a9a' },
  { hat: 'beanie', hatCol: '#3f8f6f', outfit: 'hoodie', top: '#c0453e', pants: '#2e3a5c' },
  { hairStyle: 'hair', hair: '#6b4226', outfit: 'lab', shirt: '#8dbbe4' },
  { hat: 'cap', hatCol: '#2e5aa8', outfit: 'tee', top: '#f2f0ea', pants: '#3b3f52' },
  { hairStyle: 'long', hair: '#d8a84a', outfit: 'tee', top: '#b8282b', pants: '#24222a' },
];
const KID1 = { kid: true, hat: 'cap', hatCol: '#2e9a5c', outfit: 'school', top: '#ffffff', pants: '#3b5b9a', backpack: '#e8762b' };
const KID2 = { kid: true, hairStyle: 'pigtails', hair: '#2b211c', outfit: 'school', top: '#ffffff', pants: '#7a3a6a', backpack: '#3fa8d8' };

// aktor: posisi relatif set [dx,dz], ground y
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

// posisi pemeran utama per shot (dipakai actorsAt + heldAt)
function castAt(S, f) {
  const lt = (f - S.a) / FPS, k = clamp((f - S.a) / Math.max(1, S.b - S.a));
  const A = []; // [kind, dx, dz, opts]
  const kyle = (dx, dz, o = {}) => A.push(['kyle', dx, dz, o]);
  const skep = (dx, dz, o = {}) => A.push(['skep', dx, dz, o]);
  const mayor = (dx, dz, o = {}) => A.push(['mayor', dx, dz, o]);
  const ex = (i, dx, dz, o = {}) => A.push(['ex' + i, dx, dz, o]);
  switch (S.id) {
    case 'hook': kyle(-0.5, 1.9, { expr: 'grin', R: 'holdUp', L: gest(f, 'hang', 'point', 0.12), look: 0.2 });
      skep(0.78, 1.45, { expr: 'shock', L: 'mouth', R: 'hang', s: 0.92, look: -0.5 }); break;
    case 'crumb': skep(0.1, 0, { expr: 'laugh', L: gest(f, 'point', 'hang', 0.2), R: 'hip', tilt: -5 });
      kyle(-1.05, -0.7, { expr: 'smirk', R: 'holdUp', s: 0.9, look: 0.6 }); break;
    case 'icons': kyle(-0.72, 0.15, { expr: 'grin', R: 'up', L: 'point' });
      skep(0.78, 0.1, { expr: 'shock', L: 'mouth', R: 'up', look: -0.3 }); break;
    case 'desk': kyle(-0.55, 0.1, { expr: 'grin', R: gest(f, 'hold', 'point', 0.3), L: 'hold', look: 0.4 });
      skep(0.85, -0.35, { expr: 'think', L: 'chin', R: 'cross', look: -0.5 }); break;
    case 'map': kyle(-0.75, 0.35, { expr: 'grin', R: 'point', L: 'hip', look: 0.5 });
      skep(0.95, -0.2, { expr: 'shock', L: 'mouth', s: 0.94 }); break;
    case 'because': kyle(-0.62, 0.1, { expr: 'smirk', R: 'holdUp', L: gest(f, 'hang', 'point', 0.14), look: 0.3 });
      skep(0.68, 0.05, { expr: 'stern', L: 'cross', R: 'cross', look: -0.4 }); break;
    case 'supplies': skep(0.15, 0, { expr: 'smirk', L: gest(f, 'point', 'hang', 0.18), R: 'hip', tilt: 4 });
      kyle(-1.0, -0.65, { expr: 'grin', R: 'holdUp', s: 0.9 }); break;
    case 'fishpen': kyle(-0.95, 0.15, { expr: 'grin', R: gest(f, 'holdUp', 'point', 0.15), L: 'hang', look: 0.5, bob: Math.abs(Math.sin(f * 0.22)) * 0.05 });
      ex(0, 0.25, -0.1, { expr: 'smile', R: 'holdUp', L: 'wave', look: -0.4 });
      ex(1, 1.25, -0.45, { expr: 'grin', L: 'wave', R: 'hip', look: -0.5 }); break;
    case 'knob': kyle(-0.7, 0.15, { expr: 'grin', R: 'holdUp', L: 'point', look: 0.3 });
      ex(2, 0.75, -0.2, { expr: 'smile', L: 'hold', R: gest(f, 'wave', 'hang', 0.18), look: -0.4 }); break;
    case 'knobjoke': skep(0.2, 0, { expr: 'bored', L: 'mouth', R: 'hip', tilt: 6 });
      kyle(-0.95, -0.5, { expr: 'grin', R: 'holdUp', s: 0.92 }); break;
    case 'stove': kyle(-0.85, 0.35, { expr: 'grin', R: gest(f, 'point', 'hold', 0.16), L: 'hip', look: 0.4 });
      ex(3, 0.95, -0.25, { expr: 'smile', L: 'hold', R: 'thumb', look: -0.4 }); break;
    case 'generator': kyle(-0.9, 0.3, { expr: 'grin', R: 'thumb', L: 'hip' });
      ex(4, 0.95, -0.3, { expr: 'grin', L: gest(f, 'wave', 'hang', 0.17), R: 'hold', look: -0.4 }); break;
    case 'bigger': skep(0.85, 0.4, { expr: 'shock', L: 'mouth', R: 'mouth', blink: 0 });
      kyle(-0.75, -0.35, { expr: 'smirk', R: 'thumb', L: 'hip', s: 0.94, look: 0.6 }); break;
    case 'neon': kyle(-0.75, 0.3, { expr: 'grin', R: 'up', L: gest(f, 'wave', 'hang', 0.2), bob: Math.abs(Math.sin(f * 0.24)) * 0.06 });
      ex(7, 0.55, -0.15, { expr: 'laugh', L: 'up', R: 'up', bob: Math.abs(Math.sin(f * 0.26 + 1)) * 0.06 });
      ex(10, 1.5, -0.6, { expr: 'grin', R: 'wave', L: 'hip' }); break;
    case 'snowmobile': { const mx = lerp(-2.2, 1.4, smooth(k));
      kyle(mx, 0, { expr: 'grin', pose: 'sit', ground: 0.98, L: 'hold', R: 'hold', bob: Math.sin(f * 0.9) * 0.02 });
      ex(8, 2.6, -1.3, { expr: 'grin', R: 'wave', L: 'hang' });
      ex(3, -3.1, -1.5, { expr: 'smile', L: 'wave', R: 'hip' }); break; }
    case 'slip': { const fall = smooth(clamp((lt - 0.55) / 0.45));
      skep(0.15, 1.05, { expr: fall > 0.4 ? 'shock' : 'smirk', L: fall > 0.4 ? 'up' : 'point', R: fall > 0.4 ? 'up' : 'hip',
        roll: fall * 0.5, yOff: -fall * 0.55, bob: 0 });
      kyle(-1.15, 0.3, { expr: 'laugh', R: 'point', L: 'hip', look: 0.5 }); break; }
    case 'faces': kyle(0, 0.35, { expr: 'grin', R: 'holdUp', L: gest(f, 'wave', 'hang', 0.15) });
      ex(0, -1.7, -0.5, { expr: 'laugh', L: 'point', R: 'hip', look: 0.5 });
      ex(2, 1.7, -0.55, { expr: 'grin', R: 'wave', L: 'hold', look: -0.5 });
      ex(10, -2.9, -1.2, { expr: 'smile', R: 'thumb', s: 0.94 });
      ex(7, 2.9, -1.25, { expr: 'laugh', L: 'up', s: 0.94 }); break;
    case 'yahk': kyle(-0.8, 0.2, { expr: 'grin', R: 'holdUp', L: 'point' });
      ex(11, 0.75, -0.15, { expr: 'smile', L: 'wave', R: 'hold', look: -0.4 });
      skep(1.95, -0.7, { expr: 'shock', L: 'mouth', s: 0.94 }); break;
    case 'van': kyle(-1.1, 0.95, { expr: 'grin', R: gest(f, 'point', 'hold', 0.15), L: 'hip', look: 0.4 });
      ex(4, 1.8, -0.1, { expr: 'smile', R: 'thumb', L: 'hang', look: -0.5 }); break;
    case 'studio': kyle(-0.7, 0.25, { expr: 'grin', R: 'holdUp', L: gest(f, 'hold', 'point', 0.2) });
      ex(9, 0.8, -0.25, { expr: 'smile', L: 'hold', R: 'thumb', look: -0.4 }); break;
    case 'record': skep(0.8, 0.3, { expr: 'shock', L: 'mouth', R: 'mouth', blink: 0 });
      kyle(-0.8, -0.4, { expr: 'grin', R: 'holdUp', s: 0.94, look: 0.6 }); break;
    case 'phoenix': kyle(-0.75, 0.25, { expr: 'grin', R: 'holdUp', L: 'hip' });
      ex(11, 0.8, -0.2, { expr: 'smile', L: 'wave', R: 'hold', look: -0.4 });
      ex(0, 2.0, -0.9, { expr: 'grin', R: 'wave', s: 0.94 }); break;
    case 'stage': ex(5, 0.4, -1.7, { expr: 'grin', pose: 'stand', ground: 0.85, R: 'up', L: 'point', s: 1.05 });
      kyle(-0.85, 0.5, { expr: 'shock', L: 'mouth', R: 'hang', look: 0.5 });
      ex(7, 2.2, 1.5, { expr: 'laugh', L: 'up', R: 'up', bob: Math.abs(Math.sin(f * 0.3)) * 0.07 });
      ex(10, -2.5, 1.5, { expr: 'grin', R: 'wave', bob: Math.abs(Math.sin(f * 0.28 + 2)) * 0.07 }); break;
    case 'giantclip': kyle(0.15, -0.9, { expr: 'grin', ground: 0.85, R: 'up', L: 'up', bob: Math.abs(Math.sin(f * 0.2)) * 0.05 });
      ex(5, 1.35, -1.15, { expr: 'laugh', ground: 0.85, L: 'up', R: 'point', s: 1.05, look: -0.4 });
      ex(7, 2.1, 1.5, { expr: 'laugh', L: 'up', R: 'up', bob: Math.abs(Math.sin(f * 0.32)) * 0.08 });
      ex(0, -2.3, 1.5, { expr: 'grin', R: 'wave', bob: Math.abs(Math.sin(f * 0.3 + 1)) * 0.08 }); break;
    case 'nailbite': skep(1.9, 1.6, { expr: 'nervous', L: 'mouth', R: 'cross', tilt: 5 });
      kyle(0.2, -0.6, { expr: 'grin', ground: 0.85, R: 'up', L: 'up', s: 0.92 }); break;
    case 'globe': kyle(-0.35, 0.15, { expr: 'smirk', R: 'holdUp', L: 'point', look: 0.3 });
      skep(0.95, -0.35, { expr: 'shock', L: 'mouth', R: 'point', look: -0.5 }); break;
    case 'fall': { const fall = smooth(clamp((lt - 0.7) / 0.5));
      skep(0.6, 0.55, { expr: 'shock', L: 'up', R: 'up', roll: -fall * 1.15, yOff: -fall * 0.75, bob: 0, blink: 0 });
      kyle(-0.85, -0.1, { expr: 'grin', R: 'holdUp', L: 'hip', look: 0.5 }); break; }
    case 'director': ex(6, 0.55, -0.35, { expr: 'beam', L: 'hold', R: 'hold', look: -0.3 });
      kyle(-0.95, 0.25, { expr: 'grin', R: 'point', L: 'hip', look: 0.4 }); break;
    case 'film': kyle(-0.55, 0.8, { expr: 'grin', ground: 0, R: gest(f, 'point', 'wave', 0.14), L: 'hip' });
      ex(6, 1.4, 0.2, { expr: 'smile', L: 'holdUp', R: 'point', look: -0.5 });
      ex(9, -1.95, 0.1, { expr: 'neutral', R: 'hold', L: 'hang', look: 0.5 }); break;
    case 'value': kyle(-0.7, 1.9, { expr: 'smirk', R: 'point', L: 'hip', look: 0.3 });
      skep(0.8, 1.6, { expr: 'think', L: 'chin', R: 'cross', look: -0.4 }); break;
    case 'snack': A.push(['kid1', -0.8, 0.55, { expr: 'grin', R: 'holdUp', L: 'hang', look: 0.5, s: 1.14 }]);
      A.push(['kid2', 0.8, 0.5, { expr: 'laugh', L: 'holdUp', R: 'hang', look: -0.5, s: 1.14 }]);
      kyle(2.1, -0.4, { expr: 'smile', R: 'point', s: 0.95, look: -0.5 }); break;
    case 'chain': { const people = [[-3.4, 'ex0'], [-2.3, 'ex2'], [-1.15, 'ex3'], [0, 'kyle'], [1.15, 'ex7'], [2.3, 'ex10'], [3.4, 'skep']];
      people.forEach(([dx, kind], i) => { const pass = Math.sin(f * 0.14 - i * 0.9) > 0.2;
        A.push([kind, dx, 2.2 - Math.abs(i - 3) * 0.22, { expr: i === 3 ? 'grin' : 'smile', R: pass ? 'holdUp' : 'hang',
          L: pass ? 'hang' : 'hold', bob: Math.abs(Math.sin(f * 0.18 + i)) * 0.04, s: 0.96 }]); }); break; }
    case 'treasure': skep(0.6, 2.0, { expr: 'smile', R: 'holdUp', L: 'hold', look: -0.2 });
      kyle(-0.8, 1.75, { expr: 'grin', L: 'hip', R: 'hang', look: 0.5 }); break;
    case 'stories': kyle(-0.45, 2.0, { expr: 'grin', R: 'up', L: gest(f, 'wave', 'point', 0.16) });
      ex(0, 1.4, 1.5, { expr: 'laugh', L: 'up', R: 'wave', bob: Math.abs(Math.sin(f * 0.26)) * 0.06 });
      ex(2, -2.1, 1.4, { expr: 'grin', R: 'up', bob: Math.abs(Math.sin(f * 0.24 + 1)) * 0.06 });
      skep(2.7, 1.0, { expr: 'smile', L: 'wave', s: 0.95 }); break;
    case 'phone': kyle(-0.5, 0.15, { expr: 'shock', R: 'mouth', L: 'point', look: 0.4, blink: 0 });
      skep(0.85, -0.3, { expr: 'think', L: 'chin', R: 'cross', look: -0.5 }); break;
    case 'mayor': mayor(-0.9, 1.7, { expr: 'grin', R: 'holdUp', L: 'wave', look: 0.4 });
      kyle(0.6, 1.8, { expr: 'shock', L: 'mouth', R: 'hang', look: -0.4, blink: 0 });
      ex(0, -2.3, 1.1, { expr: 'laugh', R: 'wave', bob: Math.abs(Math.sin(f * 0.28)) * 0.06 });
      ex(2, 2.05, 1.2, { expr: 'grin', L: 'up', R: 'up', bob: Math.abs(Math.sin(f * 0.3 + 1)) * 0.06 });
      skep(3.15, 0.5, { expr: 'shock', L: 'mouth', s: 0.95 }); break;
    case 'roof': skep(0.75, 1.9, { expr: 'shock', R: gest(f, 'point', 'up', 0.22), L: 'mouth', look: 0.2, blink: 0 });
      kyle(-0.8, 1.7, { expr: 'grin', L: 'hip', R: 'thumb', look: 0.4 }); break;
    case 'calendar': kyle(-0.85, 1.9, { expr: 'grin', R: 'point', L: 'hip', look: 0.4 });
      skep(0.9, 1.75, { expr: 'shock', L: 'mouth', R: 'point', look: -0.4 }); break;
    case 'porch': kyle(-0.65, 1.9, { expr: 'grin', R: 'wave', L: 'hip' });
      skep(0.72, 1.85, { expr: 'smile', L: 'wave', R: 'hip', look: -0.3 }); break;
    case 'elbow': skep(0.75, 2.1, { expr: 'smirk', L: gest(f, 'point', 'hold', 0.2), R: 'hip', look: -0.6, tilt: -4 });
      kyle(-0.6, 2.05, { expr: 'grin', R: 'holdUp', L: 'hip', look: 0.4 }); break;
    case 'callback': kyle(-0.48, 1.9, { expr: 'wink', R: 'holdUp', L: gest(f, 'hang', 'wave', 0.12), look: 0.1 });
      skep(0.8, 1.5, { expr: 'laugh', L: 'up', R: 'up', s: 0.94, bob: Math.abs(Math.sin(f * 0.24)) * 0.06 }); break;
    default: kyle(0, 0, { expr: 'grin', R: 'holdUp' });
  }
  return A;
}
const OUTFIT_OF = (kind) => kind === 'kyle' ? KYLE : kind === 'skep' ? SKEP : kind === 'mayor' ? MAYOR
  : kind === 'kid1' ? KID1 : kind === 'kid2' ? KID2 : EXTRAS[+kind.slice(2) % EXTRAS.length];
const WHO_OF = (kind) => kind === 'kyle' ? 'hero' : kind === 'skep' ? 'skeptic' : kind === 'mayor' ? 'mayor' : null;
export const actorsFor = (S, f, T) => {
  return castAt(S, f).map(([kind, dx, dz, o], i) =>
    actor(T, f, OUTFIT_OF(kind), WHO_OF(kind), S.set, dx, dz, { seed: 3 + i * 7, ...o })); };

// benda 3D di tangan (grip): {prop, kind, side, pose} per shot
const HELD = { hook: ['paperclip', 'kyle', 'R', 'holdUp'], crumb: ['paperclip', 'kyle', 'R', 'holdUp'],
  because: ['paperclip', 'kyle', 'R', 'holdUp'], supplies: ['paperclip', 'kyle', 'R', 'holdUp'],
  fishpen: ['fishpen', 'ex0', 'R', 'holdUp'], knob: ['doorknob', 'kyle', 'R', 'holdUp'],
  knobjoke: ['doorknob', 'kyle', 'R', 'holdUp'], faces: ['paperclip', 'kyle', 'R', 'holdUp'],
  yahk: ['ticket', 'kyle', 'R', 'holdUp'], studio: ['contract', 'kyle', 'R', 'holdUp'],
  record: ['contract', 'kyle', 'R', 'holdUp'], phoenix: ['key', 'kyle', 'R', 'holdUp'],
  globe: ['snowglobe', 'kyle', 'R', 'holdUp'], fall: ['snowglobe', 'kyle', 'R', 'holdUp'],
  director: ['snowglobe', 'ex6', 'R', 'hold'], film: ['clapper', 'ex6', 'L', 'holdUp'],
  snack: ['apple', 'kid1', 'R', 'holdUp'], treasure: ['paperclip', 'skep', 'R', 'holdUp'],
  mayor: ['key', 'mayor', 'R', 'holdUp'], elbow: ['paperclip', 'kyle', 'R', 'holdUp'],
  callback: ['paperclip', 'kyle', 'R', 'holdUp'] };
const HAND = { holdUp: [0.30, 1.28], hold: [0.11, 1.08], point: [0.55, 1.32], up: [0.30, 1.78], hang: [0.34, 0.92] };
export const heldFor = (S, f) => { const h = HELD[S.id]; if (!h) return null;
  const cast = castAt(S, f).find(([kind]) => kind === h[1]); if (!cast) return null;
  const [, dx, dz, o] = cast, [hx, hy] = HAND[h[3]] || HAND.holdUp;
  return { prop: h[0], x: SETX[S.set] + dx, z: dz, ground: o.ground ?? 0, s: o.s || 1,
    side: h[2] === 'R' ? 1 : -1, hx, hy }; };

// ---------- efek 2D ----------
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
export const fxFor = (S, f, T) => {
  const X = SETX[S.set], out = [], lt = (f - S.a) / FPS;
  const sparkle = (n, cx, cy, cz, spread = 1.6) => { for (let i = 0; i < n; i++) {
    const t = ((f * 0.02 + i / n) % 1), a = i * 2.4 + f * 0.01;
    out.push(FX('star' + q(t, 1), (p) => T.fxStars(p, t), [X + cx + Math.cos(a) * spread, cy + Math.sin(t * 6.28) * 0.5, cz + Math.sin(a) * 0.7], 0.34)); } };
  if (['hook', 'because', 'faces', 'stories', 'callback', 'value'].includes(S.id)) sparkle(5, 0, 2.1, -0.4);
  if (S.id === 'neon' || S.id === 'giantclip' || S.id === 'mayor') { // confetti 3D-ish kartu
    for (let i = 0; i < 12; i++) { const t = ((f * 0.008 + i / 12) % 1), cols = ['#e2453c', '#f2c14e', '#3fa8d8', '#4f9a5c'];
      out.push(FX('conf' + (i % 4), (p) => { p.poly([[260, 420], [340, 420], [340, 470], [260, 470]], cols[i % 4], 8); },
        [X - 2.6 + (i % 6) * 1.05, 3.6 - t * 3.4, -0.6 + (i % 3) * 0.8], 0.16, { roll: q(t * 9 + i, 1) })); } }
  if (S.id === 'slip' && lt > 0.55 && lt < 1.3) { const t = q((lt - 0.55) / 0.75, 2);
    out.push(FX('puff' + t, (p) => T.fxPuff(p, t), [X + 0.7, 0.25, 0.9], 0.6)); }
  if (S.id === 'fall' && lt > 1.15 && lt < 1.95) { const t = q((lt - 1.15) / 0.8, 2);
    out.push(FX('puff' + t, (p) => T.fxPuff(p, t), [X + 0.75, 0.3, 0.8], 0.65)); }
  if (S.id === 'snowmobile') for (let i = 0; i < 7; i++) { const t = ((f * 0.05 + i / 7) % 1);
    out.push(FX('snow' + q(t, 1), (p) => T.fxPuff(p, t), [X - 2.6 + ((f - S.a) / (S.b - S.a)) * 4.4 - 1.2 - t * 1.4, 0.35 + t * 0.8, 0.55], 0.4)); }
  if (S.id === 'phone') { const t = q((f % 24) / 24, 2);
    out.push(FX('ring' + t, (p) => T.fxRing(p, t), [X - 0.5, 1.95, 0.35], 0.5)); }
  if (S.id === 'film' && lt > 0.25 && lt < 0.85) { const t = q((lt - 0.25) / 0.6, 2);
    out.push(FX('burst' + t, (p) => T.fxBurst(p, t), [X + 1.15, 2.0, 0.6], 0.55)); }
  return out;
};

export const actorsAt = (f, T) => actorsFor(shotAt(f), f, T);
export const heldAt = (f) => heldFor(shotAt(f), f);
export const fxAt = (f, T) => fxFor(shotAt(f), f, T);
