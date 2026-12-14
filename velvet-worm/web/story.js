// Video 307 velvet-worm — Ricks kit bean-head kartu, dunia 3D inked, camera flight kontinu.
// TANPA MUSIK. Caption Anton besar 0,00 dtk. WORDS diisi dari work/words.json oleh setup307.py.
export const FPS = 30, TOTAL = 2750; // 91,67 dtk
export const SETX = { log:0, litter:60, head:120, legs:180, map:240, lab:300, gondwana:360, status:420, callback:480 };
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export const smooth=t=>{t=clamp(t);return t*t*t*(t*(t*6-15)+10);};
const lerp=(a,b,t)=>a+(b-a)*t, lerp3=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t));
const q=(x,n=2)=>Math.round(x*10**n)/10**n;
export const WORDS = [["hero", 0.0, 0.286], ["hero", 0.286, 0.573], ["hero", 0.573, 0.859], ["hero", 0.859, 1.288], ["hero", 1.288, 1.574], ["hero", 1.574, 1.861], ["hero", 1.861, 2.075], ["hero", 2.075, 2.362], ["skeptic", 2.372, 2.691], ["skeptic", 2.691, 2.85], ["skeptic", 2.85, 3.089], ["skeptic", 3.089, 3.248], ["skeptic", 3.248, 4.045], ["skeptic", 4.045, 4.364], ["skeptic", 4.364, 4.523], ["skeptic", 4.523, 4.682], ["skeptic", 4.682, 5.001], ["hero", 5.018, 5.304], ["hero", 5.304, 5.447], ["hero", 5.447, 5.662], ["hero", 5.662, 6.163], ["hero", 6.163, 6.52], ["hero", 6.52, 6.663], ["hero", 6.663, 7.093], ["hero", 7.093, 7.379], ["hero", 7.389, 7.964], ["hero", 7.964, 8.128], ["hero", 8.128, 8.293], ["hero", 8.293, 8.539], ["hero", 8.539, 8.703], ["hero", 8.703, 9.032], ["hero", 9.032, 9.525], ["hero", 9.525, 9.689], ["hero", 9.689, 10.018], ["skeptic", 10.035, 10.312], ["skeptic", 10.312, 10.589], ["skeptic", 10.589, 10.727], ["skeptic", 10.727, 11.004], ["skeptic", 11.004, 11.281], ["skeptic", 11.281, 11.696], ["hero", 11.859, 12.068], ["hero", 12.068, 12.695], ["hero", 12.695, 13.008], ["hero", 13.008, 13.113], ["hero", 13.113, 13.426], ["hero", 13.426, 13.635], ["hero", 13.635, 13.844], ["hero", 13.844, 14.262], ["hero", 14.262, 14.418], ["hero", 14.418, 14.784], ["mayor", 14.779, 15.046], ["mayor", 15.046, 15.632], ["mayor", 15.632, 15.846], ["mayor", 15.846, 16.113], ["mayor", 16.113, 16.486], ["mayor", 16.486, 16.966], ["hero", 16.602, 16.73], ["hero", 16.73, 17.05], ["hero", 17.05, 17.37], ["hero", 17.37, 17.626], ["hero", 17.626, 18.074], ["hero", 18.074, 18.33], ["hero", 18.33, 18.586], ["hero", 18.586, 18.97], ["skeptic", 18.974, 19.079], ["skeptic", 19.079, 19.866], ["skeptic", 19.866, 20.181], ["skeptic", 20.181, 20.286], ["skeptic", 20.286, 20.548], ["skeptic", 20.548, 20.758], ["skeptic", 20.758, 21.072], ["hero", 21.072, 21.344], ["hero", 21.344, 21.753], ["hero", 21.753, 22.025], ["hero", 22.025, 22.365], ["hero", 22.365, 22.705], ["hero", 22.705, 22.978], ["hero", 22.978, 23.114], ["hero", 23.114, 23.386], ["hero", 23.386, 23.863], ["hero", 23.863, 23.999], ["hero", 23.999, 24.271], ["hero", 24.266, 24.406], ["hero", 24.406, 24.755], ["hero", 24.755, 24.964], ["hero", 24.964, 25.522], ["hero", 25.522, 25.871], ["hero", 25.871, 26.081], ["hero", 26.081, 26.36], ["hero", 26.36, 26.569], ["hero", 26.569, 26.849], ["skeptic", 26.912, 27.147], ["skeptic", 27.147, 27.54], ["skeptic", 27.54, 27.854], ["skeptic", 27.854, 28.167], ["hero", 28.187, 28.555], ["hero", 28.555, 28.8], ["hero", 28.8, 29.046], ["hero", 29.046, 29.352], ["hero", 29.352, 29.659], ["hero", 29.659, 29.966], ["hero", 29.966, 30.211], ["hero", 30.211, 30.395], ["hero", 30.395, 30.824], ["hero", 30.833, 30.947], ["hero", 30.947, 31.346], ["hero", 31.346, 31.744], ["hero", 31.744, 31.915], ["hero", 31.915, 32.314], ["hero", 32.314, 32.656], ["skeptic", 32.657, 33.108], ["skeptic", 33.108, 33.409], ["skeptic", 33.409, 33.56], ["skeptic", 33.56, 33.786], ["skeptic", 33.786, 34.087], ["skeptic", 34.087, 34.388], ["skeptic", 34.388, 34.538], ["skeptic", 34.538, 34.839], ["hero", 35.029, 35.234], ["hero", 35.234, 35.506], ["hero", 35.506, 36.052], ["hero", 36.052, 36.257], ["hero", 36.257, 36.529], ["hero", 36.529, 36.802], ["hero", 36.802, 37.075], ["hero", 37.075, 37.416], ["hero", 37.401, 37.607], ["hero", 37.607, 38.07], ["hero", 38.07, 38.482], ["hero", 38.482, 38.893], ["hero", 38.893, 39.099], ["hero", 39.099, 39.202], ["hero", 39.202, 39.511], ["hero", 39.511, 39.768], ["skeptic", 39.772, 39.904], ["skeptic", 39.904, 40.235], ["skeptic", 40.235, 40.434], ["skeptic", 40.434, 40.897], ["skeptic", 40.897, 41.029], ["skeptic", 41.029, 41.228], ["skeptic", 41.228, 41.559], ["hero", 41.87, 42.036], ["hero", 42.036, 42.424], ["hero", 42.424, 42.701], ["hero", 42.701, 43.199], ["hero", 43.199, 43.476], ["hero", 43.476, 43.642], ["hero", 43.642, 44.03], ["hero", 44.03, 44.141], ["hero", 44.141, 44.528], ["hero", 44.516, 45.096], ["hero", 45.096, 45.501], ["hero", 45.501, 45.675], ["hero", 45.675, 45.849], ["hero", 45.849, 46.197], ["hero", 46.197, 46.487], ["hero", 46.487, 46.603], ["hero", 46.603, 46.893], ["mayor", 46.888, 47.181], ["mayor", 47.181, 47.357], ["mayor", 47.357, 47.65], ["mayor", 47.65, 47.884], ["mayor", 47.884, 48.118], ["mayor", 48.118, 48.47], ["mayor", 48.47, 48.88], ["mayor", 48.88, 49.29], ["mayor", 49.29, 49.524], ["mayor", 49.524, 49.817], ["skeptic", 49.807, 49.912], ["skeptic", 49.912, 50.227], ["skeptic", 50.227, 50.489], ["skeptic", 50.489, 51.067], ["hero", 51.083, 51.319], ["hero", 51.319, 51.673], ["hero", 51.673, 51.91], ["hero", 51.91, 52.087], ["hero", 52.087, 52.618], ["hero", 52.618, 52.972], ["hero", 52.972, 53.326], ["hero", 53.326, 53.504], ["hero", 53.504, 53.74], ["hero", 53.729, 53.856], ["hero", 53.856, 54.302], ["hero", 54.302, 54.557], ["hero", 54.557, 54.812], ["hero", 54.812, 55.321], ["hero", 55.321, 55.576], ["hero", 55.576, 55.831], ["hero", 55.831, 56.213], ["hero", 56.213, 56.34], ["hero", 56.34, 56.659], ["skeptic", 56.649, 57.11], ["skeptic", 57.11, 57.44], ["skeptic", 57.44, 57.572], ["skeptic", 57.572, 57.967], ["skeptic", 57.967, 58.231], ["skeptic", 58.231, 58.561], ["skeptic", 58.561, 58.824], ["skeptic", 58.824, 58.956], ["skeptic", 58.956, 59.286], ["hero", 59.295, 59.461], ["hero", 59.461, 59.958], ["hero", 59.958, 60.179], ["hero", 60.179, 60.29], ["hero", 60.29, 60.787], ["hero", 60.787, 60.953], ["hero", 60.953, 61.395], ["hero", 61.395, 61.561], ["hero", 61.561, 61.838], ["hero", 61.838, 62.114], ["hero", 62.114, 62.501], ["hero", 62.488, 62.773], ["hero", 62.773, 63.228], ["hero", 63.228, 63.399], ["hero", 63.399, 63.683], ["hero", 63.683, 63.797], ["hero", 63.797, 63.911], ["hero", 63.911, 64.309], ["hero", 64.309, 64.765], ["hero", 64.765, 65.049], ["hero", 65.049, 65.277], ["hero", 65.277, 65.676], ["mayor", 65.682, 65.859], ["mayor", 65.859, 66.154], ["mayor", 66.154, 66.508], ["mayor", 66.508, 66.743], ["mayor", 66.743, 67.097], ["mayor", 67.097, 67.274], ["mayor", 67.274, 67.51], ["mayor", 67.51, 68.218], ["mayor", 68.218, 68.572], ["hero", 68.328, 68.527], ["hero", 68.527, 68.825], ["hero", 68.825, 69.172], ["hero", 69.172, 69.272], ["hero", 69.272, 69.719], ["hero", 69.719, 70.116], ["hero", 70.116, 70.215], ["hero", 70.215, 70.364], ["hero", 70.364, 70.712], ["hero", 70.712, 71.258], ["hero", 71.247, 71.45], ["hero", 71.45, 71.705], ["hero", 71.705, 71.806], ["hero", 71.806, 72.315], ["hero", 72.315, 72.773], ["hero", 72.773, 73.129], ["hero", 73.129, 73.332], ["hero", 73.332, 73.688], ["hero", 73.688, 74.044], ["hero", 74.044, 74.248], ["hero", 74.248, 74.451], ["skeptic", 74.441, 74.611], ["skeptic", 74.611, 74.781], ["skeptic", 74.781, 75.036], ["skeptic", 75.036, 75.291], ["skeptic", 75.291, 75.546], ["skeptic", 75.546, 75.886], ["skeptic", 75.886, 76.48], ["skeptic", 76.48, 76.65], ["skeptic", 76.65, 77.075], ["hero", 77.087, 77.459], ["hero", 77.459, 77.832], ["hero", 77.832, 78.364], ["hero", 78.364, 78.63], ["hero", 78.63, 79.002], ["hero", 79.002, 79.162], ["hero", 79.162, 79.481], ["skeptic", 79.185, 79.479], ["skeptic", 79.479, 79.7], ["skeptic", 79.7, 79.847], ["skeptic", 79.847, 79.994], ["skeptic", 79.994, 80.436], ["skeptic", 80.436, 80.656], ["skeptic", 80.656, 81.245], ["skeptic", 81.245, 81.539], ["hero", 81.556, 82.001], ["hero", 82.001, 82.255], ["hero", 82.255, 82.51], ["hero", 82.51, 82.637], ["hero", 82.637, 83.146], ["hero", 83.146, 83.591], ["hero", 83.591, 83.781], ["hero", 83.781, 84.036], ["hero", 84.036, 84.163], ["hero", 84.163, 84.481], ["hero", 84.476, 84.819], ["hero", 84.819, 85.162], ["hero", 85.162, 85.563], ["hero", 85.563, 85.734], ["hero", 85.734, 86.249], ["hero", 86.249, 86.478], ["hero", 86.478, 86.706], ["hero", 86.706, 86.935], ["skeptic", 86.848, 87.067], ["skeptic", 87.067, 87.396], ["skeptic", 87.396, 87.615], ["skeptic", 87.615, 88.053], ["skeptic", 88.053, 88.218], ["skeptic", 88.218, 88.382], ["skeptic", 88.382, 88.93], ["hero", 88.946, 89.421], ["hero", 89.421, 89.633], ["hero", 89.633, 89.791], ["hero", 89.791, 90.055], ["hero", 90.055, 90.214], ["hero", 90.214, 90.425], ["hero", 90.425, 90.953], ["hero", 90.953, 91.323]];
const talkAt=(who,f)=>{const t=f/FPS;for(const w of WORDS){if(w[0]!==who)continue;if(t>=w[1]&&t<=w[2])return ((t-w[1])*9)%1<0.55?1:0.25;if(w[1]>t)break;}return 0;};
const blinkAt=(f,seed)=>{const per=41+(seed*17)%29,ph=(f+seed*13)%per;return ph<3?1:0;};
export const LIGHTS={
 day:{az:135,el:48,sky:'#c4d6f2',ground:'#5c6a42',hemi:1.02,sun:'#fff1dc',sunI:2.25,fog:'#cadcf0',fogNear:55,fogFar:420,skyTop:'#3f80d4',skyHor:'#c3daf2',sat:1.12,vig:0.27,shadowExt:15,rimI:1.15,bounceI:0.42},
 forest:{az:110,el:42,sky:'#bfe0c8',ground:'#3e5230',hemi:1.05,sun:'#ffe9b8',sunI:2.3,fog:'#b8d8bc',fogNear:45,fogFar:380,skyTop:'#4a90c8',skyHor:'#d8ecc8',sat:1.14,vig:0.3,shadowExt:14,rimI:1.25,bounceI:0.45},
 golden:{az:25,el:22,sky:'#b8a8d8',ground:'#5c4a34',hemi:0.98,sun:'#ffb46c',sunI:2.45,fog:'#f0c49c',fogNear:50,fogFar:400,skyTop:'#6f7fc0',skyHor:'#ffc98e',sunDisc:'#fff0c8',sunSize:0.0035,sat:1.12,vig:0.3,shadowExt:15,rimI:1.25,bounceI:0.45},
 indoor:{az:120,el:55,sky:'#ffe6c4',ground:'#6a5a42',hemi:0.9,sun:'#ffe2b8',sunI:1.65,fog:'#e8d8bc',fogNear:30,fogFar:220,skyTop:'#8a6a4e',skyHor:'#e8d0a8',sat:1.08,vig:0.32,shadowExt:11,rimI:0.95,bounceI:0.55},
 night:{az:200,el:40,sky:'#7a8ac8',ground:'#2e3a34',hemi:1.12,sun:'#b8c8ff',sunI:1.95,fog:'#4a5a8a',fogNear:38,fogFar:320,skyTop:'#243060',skyHor:'#6a7ab8',sat:1.16,vig:0.3,shadowExt:14,rimI:1.35,rim:'#9ad5ff',bounceI:0.4,bounce:'#ffb46c'},
};
export const lightFor=S=>({...LIGHTS[S.light]});
const SH=(id,a,b,set,light,focus,cam,extra={})=>({id,a:Math.round(a*FPS),b:Math.round(b*FPS)-1,set,light,focus,cam,...extra});
// 37 shot = 37 baris, median ~2,37 dtk, 9 sub-lokasi, sudut berganti tiap shot
export const SHOTS=[
 SH('hook',0,2.372,'log','forest',[0,1.25,1.2],{r:[3.6,4.1],ang:[-18,8],h:[1.7,1.5],fov:[41,43]},{dof:7}),
 SH('mess',2.372,5.018,'log','forest',[0.2,1.35,0.4],{r:[3.2,2.9],ang:[16,-8],h:[1.65,1.55],fov:[40,38]},{dof:10}),
 SH('feet',5.018,7.389,'legs','forest',[0,1.0,0.6],{r:[5.2,4.4],ang:[-26,10],h:[1.5,1.25],fov:[44,42]},{dof:6}),
 SH('because',7.389,10.035,'litter','day',[0,1.3,0.4],{r:[6.4,5.6],ang:[20,-12],h:[1.9,1.6],fov:[44,42]},{dof:6}),
 SH('noodle',10.035,11.859,'litter','day',[0.15,1.4,0.2],{r:[3.1,2.8],ang:[-14,10],h:[1.65,1.55],fov:[39,37]},{dof:11}),
 SH('meet',11.859,14.779,'log','golden',[0,1.3,0.8],{r:[7.2,6.2],ang:[-24,12],h:[2.3,1.8],fov:[45,43]},{dof:5}),
 SH('ngaokeoke',14.779,16.602,'log','golden',[0.1,1.4,0.2],{r:[4.6,4.0],ang:[18,-6],h:[1.8,1.6],fov:[42,40]},{dof:8}),
 SH('hide',16.602,18.974,'litter','forest',[0,1.1,0.2],{r:[7.8,6.6],ang:[28,-14],h:[2.6,2.0],fov:[46,44]},{dof:5}),
 SH('velvet',18.974,21.072,'head','forest',[0,1.25,0.6],{r:[4.2,3.7],ang:[-20,8],h:[1.6,1.45],fov:[42,40]},{dof:9}),
 SH('water',21.072,24.266,'litter','forest',[0,1.2,0.3],{r:[6.8,5.8],ang:[-28,6],h:[2.0,1.7],fov:[44,42]},{dof:6}),
 SH('night',24.266,26.912,'log','night',[0,1.2,0.6],{r:[6.2,5.2],ang:[22,-16],h:[1.9,1.6],fov:[44,42]},{dof:6}),
 SH('eyesq',26.912,28.187,'head','night',[0.15,1.4,0.3],{r:[3.0,2.7],ang:[-12,10],h:[1.65,1.55],fov:[39,37]},{dof:11}),
 SH('eyes',28.187,30.833,'head','night',[0,1.15,0.7],{r:[4.8,4.0],ang:[24,-10],h:[1.55,1.35],fov:[43,41]},{dof:8}),
 SH('cricket',30.833,32.657,'litter','night',[0,1.05,0.5],{r:[5.6,4.7],ang:[-30,8],h:[1.7,1.4],fov:[44,42]},{dof:7}),
 SH('real',32.657,35.029,'head','forest',[0.1,1.4,0.2],{r:[3.2,2.9],ang:[14,-10],h:[1.65,1.55],fov:[40,38]},{dof:10}),
 SH('hoses',35.029,37.401,'head','forest',[0,1.1,0.8],{r:[4.4,3.8],ang:[-22,12],h:[1.5,1.3],fov:[42,40]},{dof:9}),
 SH('spray',37.401,39.772,'log','forest',[0.3,1.05,0.8],{r:[6.6,5.6],ang:[26,-8],h:[1.9,1.6],fov:[45,43]},{dof:6}),
 SH('glued',39.772,41.87,'litter','forest',[0.2,1.3,0.4],{r:[4.0,3.5],ang:[-16,14],h:[1.7,1.5],fov:[41,39]},{dof:9}),
 SH('harden',41.87,44.516,'head','day',[0.3,1.0,0.7],{r:[5.0,4.2],ang:[20,-14],h:[1.6,1.35],fov:[43,41]},{dof:7}),
 SH('struggle',44.516,46.888,'litter','day',[0.3,1.05,0.6],{r:[6.0,5.1],ang:[-24,10],h:[1.85,1.55],fov:[44,42],roll:[-2,3]},{dof:6}),
 SH('salts',46.888,49.807,'lab','indoor',[0,1.3,0.2],{r:[6.4,5.5],ang:[18,-12],h:[1.95,1.7],fov:[44,42]},{dof:6}),
 SH('wrapped',49.807,51.083,'lab','indoor',[0.15,1.4,0.1],{r:[3.1,2.8],ang:[-14,8],h:[1.65,1.55],fov:[39,37]},{dof:11}),
 SH('jaws',51.083,53.729,'head','forest',[0,1.05,0.8],{r:[4.6,3.9],ang:[24,-12],h:[1.5,1.3],fov:[42,40]},{dof:8}),
 SH('lobopods',53.729,56.649,'legs','forest',[0,0.95,0.6],{r:[6.8,5.7],ang:[-28,14],h:[1.8,1.45],fov:[45,43]},{dof:5}),
 SH('shoes',56.649,59.295,'legs','day',[0.15,1.35,0.3],{r:[3.4,3.0],ang:[16,-8],h:[1.7,1.55],fov:[40,38]},{dof:10}),
 SH('relatives',59.295,62.488,'map','day',[0,1.35,-0.4],{r:[8.2,7.0],ang:[-22,10],h:[2.4,2.0],fov:[46,44]},{dof:4}),
 SH('gondwana',62.488,65.682,'gondwana','golden',[0,1.25,-0.3],{r:[8.6,7.4],ang:[24,-14],h:[2.7,2.2],fov:[46,44]},{dof:4}),
 SH('statusq',65.682,68.328,'status','day',[0,1.35,-0.2],{r:[6.6,5.7],ang:[-18,12],h:[2.0,1.75],fov:[44,42]},{dof:6}),
 SH('naturally',68.328,71.247,'status','day',[0,1.3,0.2],{r:[5.4,4.7],ang:[20,-10],h:[1.85,1.6],fov:[43,41]},{dof:7}),
 SH('iucn',71.247,74.441,'status','golden',[0,1.3,0.2],{r:[6.2,5.3],ang:[-26,8],h:[1.95,1.65],fov:[44,42]},{dof:6}),
 SH('logback',74.441,77.087,'litter','forest',[0,1.2,0.4],{r:[6.4,5.5],ang:[22,-12],h:[1.9,1.6],fov:[44,42]},{dof:6}),
 SH('observe',77.087,79.185,'log','forest',[0,1.3,0.6],{r:[4.8,4.2],ang:[-18,10],h:[1.75,1.55],fov:[42,40]},{dof:8}),
 SH('leftoverq',79.185,81.556,'callback','golden',[0.15,1.4,0.4],{r:[3.3,3.0],ang:[14,-10],h:[1.65,1.55],fov:[40,38]},{dof:10}),
 SH('protein',81.556,84.476,'callback','golden',[0,1.15,0.8],{r:[5.2,4.4],ang:[-24,12],h:[1.7,1.45],fov:[43,41]},{dof:7}),
 SH('weapon',84.476,86.848,'callback','golden',[0,1.3,0.7],{r:[4.2,3.8],ang:[18,-8],h:[1.65,1.5],fov:[41,39]},{dof:9}),
 SH('recycled',86.848,88.946,'callback','day',[0.1,1.4,0.4],{r:[3.6,3.2],ang:[-14,12],h:[1.7,1.55],fov:[40,38]},{dof:10}),
 SH('cta',88.946,91.668,'callback','day',[0,1.35,0.8],{r:[5.8,6.6],ang:[-16,10],h:[1.7,1.9],fov:[42,44]},{dof:6}),
];
export const shotAt=f=>SHOTS.find(s=>f>=s.a&&f<=s.b)||SHOTS[SHOTS.length-1];
const focusOf=S=>[SETX[S.set]+S.focus[0],S.focus[1],S.focus[2]];
function camRaw(S,f){const t=smooth(clamp((f-S.a)/Math.max(1,S.b-S.a)));const F=focusOf(S),c=S.cam;
 const r=lerp(c.r[0],c.r[1],t),ang=lerp(c.ang[0],c.ang[1],t)*Math.PI/180,h=lerp(c.h[0],c.h[1],t);
 const drift=Math.sin(f*0.021)*0.05,bob=Math.sin(f*0.017+1.3)*0.035;
 return{pos:[F[0]+Math.sin(ang)*r+drift,h+bob,F[2]+Math.cos(ang)*r],
  look:[F[0]+Math.sin(f*0.013)*0.04,F[1]+Math.sin(f*0.019)*0.02,F[2]],
  fov:lerp(c.fov[0],c.fov[1],t),roll:lerp((c.roll||[0,0])[0],(c.roll||[0,0])[1],t)+Math.sin(f*0.015)*0.7,shadowAt:F};}
export const camAt=f=>{const S=shotAt(f),i=SHOTS.indexOf(S),c=camRaw(S,f);const TRANS=12;
 if(i>0&&f-S.a<TRANS){const p=camRaw(SHOTS[i-1],SHOTS[i-1].b),t=smooth((f-S.a+1)/TRANS);
  const arcPos=lerp3(p.pos,c.pos,t);arcPos[1]+=Math.sin(t*Math.PI)*2.8;
  const arcLook=lerp3(p.look,c.look,t);const w=Math.pow(Math.sin(t*Math.PI),0.7)*0.35;
  arcLook[0]=arcLook[0]*(1-w)+arcPos[0]*w;arcLook[1]=arcLook[1]*(1-w);arcLook[2]=arcLook[2]*(1-w)+(arcPos[2]+3)*w;
  return{pos:arcPos,look:arcLook,fov:lerp(p.fov,c.fov,t)+Math.sin(t*Math.PI)*14,roll:lerp(p.roll,c.roll,t)+Math.sin(t*Math.PI)*4,shadowAt:lerp3(p.shadowAt,c.shadowAt,t),whip:Math.sin(t*Math.PI)};}
 return c;};
export const dofAt=f=>{const S=shotAt(f),C=camAt(f),F=focusOf(S);
 return{focus:Math.hypot(C.pos[0]-F[0],C.pos[1]-F[1],C.pos[2]-F[2]),cinf:C.whip?0:(S.dof??5),near:1};};
export const worldAt=f=>{const S=shotAt(f);return{shot:S.id,set:S.set,t:f/FPS,lt:(f-S.a)/FPS,k:clamp((f-S.a)/Math.max(1,S.b-S.a))};};
// cast baru: Mara hero field researcher, Ben peragu, Dr. Rangi? -> researcher generik (voice mayor/alan)
const HERO={hat:'cap',hatCol:'#159a8c',outfit:'hoodie',top:'#2e7a5c',pants:'#5c4a34',shoes:'#2b2b33'};
const SKEP={hat:'beanie',hatCol:'#e0a81c',outfit:'tee',top:'#e8762b',pants:'#2e3a5c',glasses:'round',shoes:'#333'};
const DOC={hairStyle:'bun',hair:'#3a2a22',outfit:'lab',shirt:'#8dbbe4',pants:'#333a4a',shoes:'#2b2118'};
const EXTRAS=[
 {hairStyle:'long',hair:'#4a2c1c',outfit:'tee',top:'#e86a9a',pants:'#3b5b9a'},
 {hairStyle:'curly',hair:'#241a14',outfit:'overalls',top:'#f2b733',pants:'#5d86b8'},
 {hat:'straw',outfit:'tee',top:'#4f9a5c',pants:'#8a6a42'},
 {hat:'hardhat',hatCol:'#f5c02e',outfit:'vest',top:'#5c6b7a',pants:'#3b3f52'},
 {hairStyle:'pigtails',hair:'#8a4a22',outfit:'tee',top:'#3fa8d8',pants:'#e86a9a'},
 {hat:'cap',hatCol:'#2e5aa8',outfit:'tee',top:'#f2f0ea',pants:'#3b3f52'},
];
function actor(T,f,outfit,who,set,dx,dz,o={}){const seed=o.seed??3;const talk=who?talkAt(who,f):0;
 const bob=o.bob??Math.abs(Math.sin(f*0.09+seed*2.1))*0.018;
 const opts={expr:o.expr||'neutral',look:o.look??0,L:o.L||'hang',R:o.R||'hang',
  headTilt:q(o.tilt??Math.sin(f*0.05+seed)*2.2,1),blink:o.blink??blinkAt(f,seed),
  talk,pose:o.pose||'stand',walk:o.walk,squash:o.squash||0,weight:1.38};
 const key=JSON.stringify([outfit,opts,o.flip||0]);
 return{key,x:SETX[set]+dx,y:(o.ground??0)+bob+(o.yOff||0),z:dz,s:o.s||1,ground:o.ground??0,roll:o.roll||0,order:o.order||2,tint:o.tint,
  draw:p=>{const g=p.g;g.translate(300,978);g.scale((o.flip?-1:1)*1.32,1.32);T.rick(g,outfit,opts);}};}
const gest=(f,a,b,speed=0.16,ph=0)=>({a,b,t:q(0.5+0.5*Math.sin(f*speed+ph),1)});
// speaker besar: shot close r<=3.6 speaker di tengah; shot lebar duo + extras
const SPEAKER={hook:'hero',mess:'skep',feet:'hero',because:'hero',noodle:'skep',meet:'hero',ngaokeoke:'doc',hide:'hero',velvet:'skep',water:'hero',night:'hero',eyesq:'skep',eyes:'hero',cricket:'hero',real:'skep',hoses:'hero',spray:'hero',glued:'skep',harden:'hero',struggle:'hero',salts:'doc',wrapped:'skep',jaws:'hero',lobopods:'hero',shoes:'skep',relatives:'hero',gondwana:'hero',statusq:'doc',naturally:'hero',iucn:'hero',logback:'skep',observe:'hero',leftoverq:'skep',protein:'hero',weapon:'hero',recycled:'skep',cta:'hero'};
function castAt(S,f){const A=[];const sp=SPEAKER[S.id]||'hero';
 const push=(kind,dx,dz,o={})=>A.push([kind,dx,dz,o]);
 const close=S.cam.r[0]<=3.7;
 if(close){push(sp,-0.15,0.9,{expr:sp==='skep'?'shock':'grin',R:'holdUp',L:gest(f,'hang','point',0.14),look:0.2,s:1.05});
   push(sp==='hero'?'skep':'hero',sp==='hero'?1.15:-1.15,0.1,{expr:'shock',L:'mouth',s:0.9,look:sp==='hero'?-0.5:0.5});}
 else{push('hero',-0.85,0.55,{expr:'grin',R:'holdUp',L:gest(f,'hang','point',0.14),look:0.45});
   push('skep',0.95,0.35,{expr:sp==='skep'?'shock':'think',L:sp==='skep'?'mouth':'chin',R:'hip',look:-0.5,s:0.96});
   if(sp==='doc'||['ngaokeoke','salts','statusq'].includes(S.id))push('doc',0.05,-0.55,{expr:'smile',R:'hold',L:'point',s:0.98});
   push('ex0',-2.2,-0.7,{expr:'laugh',R:'wave',s:0.92,bob:Math.abs(Math.sin(f*0.24))*0.05});
   push('ex2',2.25,-0.8,{expr:'grin',L:'wave',s:0.92,bob:Math.abs(Math.sin(f*0.26+1))*0.05});
   if(['relatives','gondwana','cta','meet'].includes(S.id)){push('ex3',-3.2,-1.4,{expr:'smile',R:'thumb',s:0.9});push('ex4',3.25,-1.5,{expr:'laugh',L:'up',R:'up',s:0.9,bob:Math.abs(Math.sin(f*0.3))*0.06});}}
 return A;}
const OUTFIT_OF=k=>k==='hero'?HERO:k==='skep'?SKEP:k==='doc'?DOC:EXTRAS[+k.slice(2)%EXTRAS.length];
const WHO_OF=k=>k==='hero'?'hero':k==='skep'?'skeptic':k==='doc'?'mayor':null;
export const actorsAt=(f,T)=>{const S=shotAt(f);return castAt(S,f).map(([kind,dx,dz,o],i)=>actor(T,f,OUTFIT_OF(kind),WHO_OF(kind),S.set,dx,dz,{seed:3+i*7,...o}));};
const HELD={hook:['torch','hero','R','holdUp'],meet:['notebook','hero','R','holdUp'],velvet:['magnifier','skep','R','holdUp'],night:['torch','hero','R','holdUp'],hoses:['magnifier','hero','R','holdUp'],salts:['notebook','doc','R','hold'],observe:['camera','hero','R','holdUp'],naturally:['ruler','hero','R','holdUp'],cta:['torch','hero','R','holdUp']};
const HAND={holdUp:[0.30,1.28],hold:[0.11,1.08],point:[0.55,1.32],up:[0.30,1.78],hang:[0.34,0.92]};
export const heldAt=f=>{const S=shotAt(f),h=HELD[S.id];if(!h)return null;
 const cast=castAt(S,f).find(([kind])=>kind===h[1]);if(!cast)return null;
 const[,dx,dz,o]=cast,[hx,hy]=HAND[h[3]]||HAND.holdUp;
 return{prop:h[0],x:SETX[S.set]+dx,z:dz,ground:o.ground??0,s:o.s||1,side:h[2]==='R'?1:-1,hx,hy};};
const FX=(key,draw,pos,s,extra={})=>({key,draw,x:pos[0],y:pos[1],z:pos[2],s,blob:false,shadow:false,order:5,...extra});
export const fxAt=(f,T)=>{const S=shotAt(f),X=SETX[S.set],out=[];
 if(['hook','spray','weapon','cta'].includes(S.id))for(let i=0;i<5;i++){const t=((f*0.02+i/5)%1),a=i*2.4+f*0.01;
  out.push(FX('star'+q(t,1),p=>T.fxStars(p,t),[X+Math.cos(a)*1.7,2.2+Math.sin(t*6.28)*0.5,0.2+Math.sin(a)*0.7],0.34));}
 return out;};
