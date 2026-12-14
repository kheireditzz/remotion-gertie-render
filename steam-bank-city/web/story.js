// Video 307 velvet-worm — Ricks kit bean-head kartu, dunia 3D inked, camera flight kontinu.
// TANPA MUSIK. Caption Anton besar 0,00 dtk. WORDS diisi dari work/words.json oleh setup307.py.
export const FPS = 30, TOTAL = 3093; // 91,67 dtk
export const SETX = { log:0, litter:60, head:120, legs:180, map:240, lab:300, gondwana:360, status:420, callback:480 };
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export const smooth=t=>{t=clamp(t);return t*t*t*(t*(t*6-15)+10);};
const lerp=(a,b,t)=>a+(b-a)*t, lerp3=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t));
const q=(x,n=2)=>Math.round(x*10**n)/10**n;
export const WORDS = [["hero", 0.0, 0.128], ["hero", 0.128, 0.577], ["hero", 0.577, 0.898], ["hero", 0.898, 1.155], ["hero", 1.155, 1.604], ["hero", 1.604, 1.924], ["hero", 1.924, 2.117], ["hero", 2.117, 2.438], ["hero", 2.438, 2.758], ["hero", 2.758, 3.207], ["skeptic", 3.205, 3.573], ["skeptic", 3.573, 3.757], ["skeptic", 3.757, 3.941], ["skeptic", 3.941, 4.309], ["skeptic", 4.309, 4.769], ["skeptic", 4.769, 5.137], ["skeptic", 5.137, 5.505], ["hero", 5.515, 5.822], ["hero", 5.822, 6.129], ["hero", 6.129, 6.359], ["hero", 6.359, 6.742], ["hero", 6.742, 7.203], ["hero", 7.203, 7.509], ["hero", 7.526, 7.981], ["hero", 7.981, 8.5], ["hero", 8.5, 8.76], ["hero", 8.76, 8.955], ["hero", 8.955, 9.149], ["hero", 9.149, 9.604], ["hero", 9.604, 9.799], ["hero", 9.799, 10.123], ["skeptic", 10.134, 10.333], ["skeptic", 10.333, 10.732], ["skeptic", 10.732, 10.931], ["skeptic", 10.931, 11.43], ["skeptic", 11.43, 11.629], ["skeptic", 11.629, 12.128], ["hero", 12.145, 12.613], ["hero", 12.613, 12.846], ["hero", 12.846, 13.197], ["hero", 13.197, 13.489], ["hero", 13.489, 13.606], ["hero", 13.606, 13.899], ["hero", 13.899, 14.132], ["hero", 14.132, 14.366], ["hero", 14.366, 14.775], ["hero", 14.775, 15.36], ["mayor", 15.35, 15.587], ["mayor", 15.587, 15.824], ["mayor", 15.824, 16.139], ["mayor", 16.139, 16.455], ["mayor", 16.455, 16.849], ["mayor", 16.849, 17.165], ["mayor", 17.165, 17.402], ["mayor", 17.402, 17.796], ["mayor", 17.796, 18.112], ["mayor", 18.112, 18.349], ["mayor", 18.349, 18.743], ["mayor", 18.743, 19.059], ["mayor", 19.059, 19.454], ["hero", 19.45, 19.862], ["hero", 19.862, 20.275], ["hero", 20.275, 20.55], ["hero", 20.55, 21.031], ["hero", 21.031, 21.169], ["hero", 21.169, 21.65], ["hero", 21.65, 21.787], ["hero", 21.787, 22.062], ["skeptic", 22.059, 22.334], ["skeptic", 22.334, 22.746], ["skeptic", 22.746, 22.884], ["skeptic", 22.884, 23.502], ["skeptic", 23.502, 23.846], ["skeptic", 23.846, 24.052], ["hero", 24.07, 24.277], ["hero", 24.277, 24.638], ["hero", 24.638, 24.845], ["hero", 24.845, 25.31], ["hero", 25.31, 25.568], ["hero", 25.568, 25.93], ["hero", 25.93, 26.395], ["hero", 26.379, 26.5], ["hero", 26.5, 26.982], ["hero", 26.982, 27.102], ["hero", 27.102, 27.464], ["hero", 27.464, 28.007], ["hero", 28.007, 28.308], ["hero", 28.308, 28.61], ["hero", 28.61, 28.851], ["hero", 28.851, 29.032], ["hero", 29.032, 29.454], ["hero", 29.454, 29.635], ["hero", 29.635, 30.238], ["hero", 30.238, 30.479], ["skeptic", 30.48, 30.644], ["skeptic", 30.644, 30.971], ["skeptic", 30.971, 31.217], ["skeptic", 31.217, 31.708], ["skeptic", 31.708, 32.035], ["skeptic", 32.035, 32.199], ["skeptic", 32.199, 32.772], ["hero", 32.789, 33.2], ["hero", 33.2, 33.435], ["hero", 33.435, 33.67], ["hero", 33.67, 33.963], ["hero", 33.963, 34.433], ["hero", 34.433, 34.609], ["hero", 34.609, 35.079], ["hero", 35.079, 35.549], ["hero", 35.549, 35.783], ["hero", 35.783, 36.077], ["hero", 36.077, 36.312], ["hero", 36.312, 36.605], ["hero", 36.591, 37.057], ["hero", 37.057, 37.657], ["hero", 37.657, 37.79], ["hero", 37.79, 38.057], ["hero", 38.057, 38.39], ["hero", 38.39, 38.657], ["hero", 38.657, 38.857], ["hero", 38.857, 39.19], ["skeptic", 39.199, 39.582], ["skeptic", 39.582, 39.838], ["skeptic", 39.838, 39.966], ["skeptic", 39.966, 40.349], ["skeptic", 40.349, 40.86], ["skeptic", 40.86, 41.308], ["skeptic", 41.308, 41.499], ["hero", 41.509, 41.644], ["hero", 41.644, 42.118], ["hero", 42.118, 42.321], ["hero", 42.321, 42.659], ["hero", 42.659, 43.066], ["hero", 43.066, 43.336], ["hero", 43.336, 43.472], ["hero", 43.472, 43.878], ["hero", 43.878, 44.216], ["hero", 44.216, 44.487], ["hero", 44.487, 44.96], ["hero", 44.96, 45.299], ["hero", 45.311, 45.453], ["hero", 45.453, 45.736], ["hero", 45.736, 46.089], ["hero", 46.089, 46.231], ["hero", 46.231, 46.655], ["hero", 46.655, 47.151], ["hero", 47.151, 47.363], ["hero", 47.363, 47.929], ["skeptic", 47.919, 48.122], ["skeptic", 48.122, 48.595], ["skeptic", 48.595, 49.137], ["skeptic", 49.137, 49.272], ["skeptic", 49.272, 49.61], ["hero", 49.632, 49.902], ["hero", 49.902, 50.443], ["hero", 50.443, 50.645], ["hero", 50.645, 50.915], ["hero", 50.915, 51.118], ["hero", 51.118, 51.321], ["hero", 51.321, 51.794], ["hero", 51.794, 52.199], ["hero", 52.199, 52.672], ["hero", 52.672, 52.874], ["hero", 52.874, 53.145], ["hero", 53.135, 53.353], ["hero", 53.353, 54.006], ["hero", 54.006, 54.388], ["hero", 54.388, 54.66], ["hero", 54.66, 54.769], ["hero", 54.769, 55.15], ["mayor", 55.146, 55.334], ["mayor", 55.334, 55.584], ["mayor", 55.584, 56.084], ["mayor", 56.084, 56.584], ["mayor", 56.584, 56.709], ["mayor", 56.709, 57.022], ["mayor", 57.022, 57.334], ["mayor", 57.334, 57.835], ["mayor", 57.835, 58.272], ["mayor", 58.272, 58.585], ["mayor", 58.585, 58.835], ["skeptic", 58.65, 58.786], ["skeptic", 58.786, 59.332], ["skeptic", 59.332, 59.809], ["skeptic", 59.809, 60.082], ["skeptic", 60.082, 60.355], ["hero", 60.362, 60.599], ["hero", 60.599, 60.896], ["hero", 60.896, 61.31], ["hero", 61.31, 61.429], ["hero", 61.429, 61.725], ["hero", 61.725, 62.081], ["hero", 62.081, 62.496], ["hero", 62.496, 62.97], ["hero", 62.97, 63.093], ["hero", 63.093, 63.339], ["hero", 63.339, 63.769], ["hero", 63.769, 64.138], ["hero", 64.138, 64.445], ["hero", 64.445, 64.568], ["hero", 64.568, 64.937], ["hero", 64.937, 65.183], ["hero", 65.183, 65.798], ["hero", 65.798, 66.167], ["hero", 66.167, 66.412], ["hero", 66.412, 66.781], ["skeptic", 66.773, 67.055], ["skeptic", 67.055, 67.267], ["skeptic", 67.267, 67.549], ["skeptic", 67.549, 67.972], ["skeptic", 67.972, 68.113], ["skeptic", 68.113, 68.466], ["skeptic", 68.466, 68.819], ["hero", 69.082, 69.3], ["hero", 69.3, 69.898], ["hero", 69.898, 70.17], ["hero", 70.17, 70.551], ["hero", 70.551, 70.714], ["hero", 70.714, 71.04], ["hero", 71.04, 71.367], ["hero", 71.367, 71.748], ["hero", 71.748, 72.074], ["hero", 72.074, 72.292], ["hero", 72.287, 72.736], ["hero", 72.736, 72.928], ["hero", 72.928, 73.44], ["hero", 73.44, 73.825], ["hero", 73.825, 74.145], ["hero", 74.145, 74.273], ["hero", 74.273, 74.594], ["mayor", 74.597, 74.714], ["mayor", 74.714, 75.007], ["mayor", 75.007, 75.594], ["mayor", 75.594, 75.887], ["mayor", 75.887, 76.063], ["mayor", 76.063, 76.474], ["mayor", 76.474, 77.001], ["hero", 76.906, 77.01], ["hero", 77.01, 77.218], ["hero", 77.218, 77.373], ["hero", 77.373, 77.633], ["hero", 77.633, 77.945], ["hero", 77.945, 78.412], ["hero", 78.412, 78.724], ["hero", 78.724, 79.087], ["hero", 79.087, 79.502], ["hero", 79.502, 80.126], ["hero", 80.111, 80.354], ["hero", 80.354, 80.719], ["hero", 80.719, 81.023], ["hero", 81.023, 81.327], ["hero", 81.327, 81.509], ["hero", 81.509, 81.996], ["hero", 81.996, 82.3], ["hero", 82.3, 82.725], ["skeptic", 82.719, 82.936], ["skeptic", 82.936, 83.226], ["skeptic", 83.226, 83.516], ["skeptic", 83.516, 83.733], ["skeptic", 83.733, 84.168], ["skeptic", 84.168, 84.675], ["skeptic", 84.675, 84.965], ["skeptic", 84.965, 85.182], ["skeptic", 85.182, 85.617], ["skeptic", 85.617, 85.906], ["hero", 85.924, 86.401], ["hero", 86.401, 86.741], ["hero", 86.741, 86.946], ["hero", 86.946, 87.15], ["hero", 87.15, 87.422], ["hero", 87.422, 87.695], ["hero", 87.695, 88.24], ["skeptic", 88.234, 88.488], ["skeptic", 88.488, 88.678], ["skeptic", 88.678, 88.869], ["skeptic", 88.869, 89.123], ["skeptic", 89.123, 89.376], ["skeptic", 89.376, 89.821], ["skeptic", 89.821, 90.011], ["skeptic", 90.011, 90.392], ["skeptic", 90.392, 90.836], ["skeptic", 90.836, 91.217], ["skeptic", 91.217, 91.725], ["hero", 91.738, 92.244], ["hero", 92.244, 92.461], ["hero", 92.461, 92.678], ["hero", 92.678, 93.039], ["hero", 93.039, 93.328], ["hero", 93.328, 93.617], ["hero", 93.617, 93.906], ["hero", 93.906, 94.34], ["hero", 94.346, 94.54], ["hero", 94.54, 94.864], ["hero", 94.864, 95.123], ["hero", 95.123, 95.512], ["hero", 95.512, 95.706], ["hero", 95.706, 96.03], ["hero", 96.03, 96.354], ["hero", 96.354, 96.678], ["hero", 96.678, 97.067], ["hero", 97.067, 97.326], ["hero", 97.326, 97.844], ["skeptic", 97.849, 98.137], ["skeptic", 98.137, 98.354], ["skeptic", 98.354, 98.57], ["skeptic", 98.57, 99.075], ["skeptic", 99.075, 99.363], ["skeptic", 99.363, 99.508], ["skeptic", 99.508, 100.012], ["hero", 100.159, 100.694], ["hero", 100.694, 100.931], ["hero", 100.931, 101.11], ["hero", 101.11, 101.407], ["hero", 101.407, 101.585], ["hero", 101.585, 101.823], ["hero", 101.823, 102.417], ["hero", 102.417, 102.773]];
const talkAt=(who,f)=>{const t=f/FPS;for(const w of WORDS){if(w[0]!==who)continue;if(t>=w[1]&&t<=w[2])return ((t-w[1])*9)%1<0.55?1:0.25;if(w[1]>t)break;}return 0;};
const blinkAt=(f,seed)=>{const per=41+(seed*17)%29,ph=(f+seed*13)%per;return ph<3?1:0;};
export const LIGHTS={
 day:{az:135,el:48,sky:'#a9c2e2',ground:'#4c5a36',hemi:0.92,sun:'#ffe8c8',sunI:2.0,fog:'#a3bcd6',fogNear:55,fogFar:420,skyTop:'#356fae',skyHor:'#97b8da',sat:1.12,vig:0.27,shadowExt:15,rimI:1.15,bounceI:0.42},
 forest:{az:110,el:42,sky:'#bfe0c8',ground:'#3e5230',hemi:1.05,sun:'#ffe9b8',sunI:2.3,fog:'#b8d8bc',fogNear:45,fogFar:380,skyTop:'#4a90c8',skyHor:'#d8ecc8',sat:1.14,vig:0.3,shadowExt:14,rimI:1.25,bounceI:0.45},
 golden:{az:25,el:22,sky:'#9d8fc2',ground:'#4e3e2a',hemi:0.9,sun:'#f2a35e',sunI:2.15,fog:'#d3a276',fogNear:50,fogFar:400,skyTop:'#5d6ca8',skyHor:'#e2a468',sunDisc:'#fff0c8',sunSize:0.0035,sat:1.12,vig:0.3,shadowExt:15,rimI:1.25,bounceI:0.45},
 indoor:{az:120,el:55,sky:'#e2c49c',ground:'#584a36',hemi:0.84,sun:'#f2d2a0',sunI:1.45,fog:'#c3ab84',fogNear:30,fogFar:220,skyTop:'#75573e',skyHor:'#c8a878',sat:1.08,vig:0.32,shadowExt:11,rimI:0.95,bounceI:0.55},
 night:{az:200,el:40,sky:'#7a8ac8',ground:'#2e3a34',hemi:1.12,sun:'#b8c8ff',sunI:1.95,fog:'#4a5a8a',fogNear:38,fogFar:320,skyTop:'#243060',skyHor:'#6a7ab8',sat:1.16,vig:0.3,shadowExt:14,rimI:1.35,rim:'#9ad5ff',bounceI:0.4,bounce:'#ffb46c'},
};
const hexRgb=h=>{const n=parseInt(h.slice(1),16);return[n>>16&255,n>>8&255,n&255];};
const rgbHex=c=>'#'+c.map(v=>Math.round(Math.max(0,Math.min(255,v))).toString(16).padStart(2,'0')).join('');
export const lightFor=(S,f)=>{const cur={...LIGHTS[S.light]};const i=SHOTS.indexOf(S);
 if(f===undefined||i<=0||f-S.a>=14)return cur;const prev=LIGHTS[SHOTS[i-1].light],t=smooth((f-S.a+1)/14);
 for(const k of Object.keys(cur)){const a=prev[k],b2=cur[k];
  if(typeof a==='number'&&typeof b2==='number')cur[k]=lerp(a,b2,t);
  else if(typeof a==='string'&&a[0]==='#'&&typeof b2==='string'&&b2[0]==='#')cur[k]=rgbHex(hexRgb(a).map((v,j)=>lerp(v,hexRgb(b2)[j],t)));}
 return cur;}; // repair307: cahaya menyatu 14 frame, bukan switch mendadak
const SH=(id,a,b,set,light,focus,cam,extra={})=>({id,a:Math.round(a*FPS),b:Math.round(b*FPS)-1,set,light,focus,cam,...extra});
// 37 shot = 37 baris, median ~2,37 dtk, 9 sub-lokasi, sudut berganti tiap shot
export const SHOTS=[
 SH('s0',0,3.205,'log','golden',[0,1.3,0.5],{r:[3.5, 3.9],ang:[-18, 10],h:[1.8,1.55],fov:[42,40]},{dof:9}),
 SH('s1',3.205,5.515,'log','golden',[0,1.3,0.5],{r:[3.4, 3.1],ang:[20, -12],h:[1.8,1.55],fov:[42,40]},{dof:9}),
 SH('s2',5.515,7.526,'litter','night',[0,1.3,0.5],{r:[3.4, 3.1],ang:[-18, 10],h:[1.8,1.55],fov:[42,40]},{dof:9}),
 SH('s3',7.526,10.134,'litter','night',[0,1.3,0.5],{r:[6.8, 5.8],ang:[20, -12],h:[1.8,1.55],fov:[42,40]},{dof:6}),
 SH('s4',10.134,12.145,'litter','day',[0,1.3,0.5],{r:[3.4, 3.1],ang:[-18, 10],h:[1.8,1.55],fov:[42,40]},{dof:9}),
 SH('s5',12.145,15.35,'log','day',[0,1.3,0.5],{r:[6.8, 5.8],ang:[20, -12],h:[1.8,1.55],fov:[42,40]},{dof:6}),
 SH('s6',15.35,19.45,'log','day',[0,1.3,0.5],{r:[6.8, 5.8],ang:[-18, 10],h:[1.8,1.55],fov:[42,40]},{dof:6}),
 SH('s7',19.45,22.059,'litter','golden',[0,1.3,0.5],{r:[3.4, 3.1],ang:[20, -12],h:[1.8,1.55],fov:[42,40]},{dof:9}),
 SH('s8',22.059,24.07,'head','indoor',[0,1.3,0.5],{r:[6.8, 5.8],ang:[-18, 10],h:[1.8,1.55],fov:[42,40]},{dof:6}),
 SH('s9',24.07,26.379,'litter','day',[0,1.3,0.5],{r:[6.8, 5.8],ang:[20, -12],h:[1.8,1.55],fov:[42,40]},{dof:6}),
 SH('s10',26.379,30.48,'head','night',[0,1.3,0.5],{r:[3.4, 3.1],ang:[-18, 10],h:[1.8,1.55],fov:[42,40]},{dof:9}),
 SH('s11',30.48,32.789,'head','night',[0,1.3,0.5],{r:[3.4, 3.1],ang:[20, -12],h:[1.8,1.55],fov:[42,40]},{dof:9}),
 SH('s12',32.789,36.591,'head','indoor',[0,1.3,0.5],{r:[6.8, 5.8],ang:[-18, 10],h:[1.8,1.55],fov:[42,40]},{dof:6}),
 SH('s13',36.591,39.199,'legs','indoor',[0,1.3,0.5],{r:[3.4, 3.1],ang:[20, -12],h:[1.8,1.55],fov:[42,40]},{dof:9}),
 SH('s14',39.199,41.509,'head','day',[0,1.3,0.5],{r:[6.8, 5.8],ang:[-18, 10],h:[1.8,1.55],fov:[42,40]},{dof:6}),
 SH('s15',41.509,45.311,'legs','golden',[0,1.3,0.5],{r:[6.8, 5.8],ang:[20, -12],h:[1.8,1.55],fov:[42,40]},{dof:6}),
 SH('s16',45.311,47.919,'litter','day',[0,1.3,0.5],{r:[3.4, 3.1],ang:[-18, 10],h:[1.8,1.55],fov:[42,40]},{dof:9}),
 SH('s17',47.919,49.632,'head','indoor',[0,1.3,0.5],{r:[3.4, 3.1],ang:[20, -12],h:[1.8,1.55],fov:[42,40]},{dof:9}),
 SH('s18',49.632,53.135,'legs','indoor',[0,1.3,0.5],{r:[6.8, 5.8],ang:[-18, 10],h:[1.8,1.55],fov:[42,40]},{dof:6}),
 SH('s19',53.135,55.146,'litter','day',[0,1.3,0.5],{r:[3.4, 3.1],ang:[20, -12],h:[1.8,1.55],fov:[42,40]},{dof:9}),
 SH('s20',55.146,58.65,'status','day',[0,1.3,0.5],{r:[6.8, 5.8],ang:[-18, 10],h:[1.8,1.55],fov:[42,40]},{dof:6}),
 SH('s21',58.65,60.362,'head','indoor',[0,1.3,0.5],{r:[3.4, 3.1],ang:[20, -12],h:[1.8,1.55],fov:[42,40]},{dof:9}),
 SH('s22',60.362,62.97,'lab','indoor',[0,1.3,0.5],{r:[3.4, 3.1],ang:[-18, 10],h:[1.8,1.55],fov:[42,40]},{dof:9}),
 SH('s23',62.97,66.773,'map','golden',[0,1.3,0.5],{r:[6.8, 5.8],ang:[20, -12],h:[1.8,1.55],fov:[42,40]},{dof:6}),
 SH('s24',66.773,69.082,'map','golden',[0,1.3,0.5],{r:[6.8, 5.8],ang:[-18, 10],h:[1.8,1.55],fov:[42,40]},{dof:6}),
 SH('s25',69.082,72.287,'map','day',[0,1.3,0.5],{r:[3.4, 3.1],ang:[20, -12],h:[1.8,1.55],fov:[42,40]},{dof:9}),
 SH('s26',72.287,74.597,'gondwana','indoor',[0,1.3,0.5],{r:[6.8, 5.8],ang:[-18, 10],h:[1.8,1.55],fov:[42,40]},{dof:6}),
 SH('s27',74.597,76.906,'status','day',[0,1.3,0.5],{r:[6.8, 5.8],ang:[20, -12],h:[1.8,1.55],fov:[42,40]},{dof:6}),
 SH('s28',76.906,80.111,'litter','day',[0,1.3,0.5],{r:[3.4, 3.1],ang:[-18, 10],h:[1.8,1.55],fov:[42,40]},{dof:9}),
 SH('s29',80.111,82.719,'legs','golden',[0,1.3,0.5],{r:[6.8, 5.8],ang:[20, -12],h:[1.8,1.55],fov:[42,40]},{dof:6}),
 SH('s30',82.719,85.924,'head','golden',[0,1.3,0.5],{r:[3.4, 3.1],ang:[-18, 10],h:[1.8,1.55],fov:[42,40]},{dof:9}),
 SH('s31',85.924,88.234,'callback','golden',[0,1.3,0.5],{r:[3.4, 3.1],ang:[20, -12],h:[1.8,1.55],fov:[42,40]},{dof:9}),
 SH('s32',88.234,91.738,'callback','night',[0,1.3,0.5],{r:[3.4, 3.1],ang:[-18, 10],h:[1.8,1.55],fov:[42,40]},{dof:9}),
 SH('s33',91.738,94.346,'callback','golden',[0,1.3,0.5],{r:[6.8, 5.8],ang:[20, -12],h:[1.8,1.55],fov:[42,40]},{dof:6}),
 SH('s34',94.346,97.849,'callback','golden',[0,1.3,0.5],{r:[3.5, 3.9],ang:[-18, 10],h:[1.8,1.55],fov:[42,40]},{dof:9}),
 SH('s35',97.849,100.159,'callback','day',[0,1.3,0.5],{r:[3.4, 3.1],ang:[20, -12],h:[1.8,1.55],fov:[42,40]},{dof:9}),
 SH('s36',100.159,102.767,'callback','day',[0,1.3,0.5],{r:[3.5, 3.9],ang:[-18, 10],h:[1.8,1.55],fov:[42,40]},{dof:6}),
];
export const shotAt=f=>SHOTS.find(s=>f>=s.a&&f<=s.b)||SHOTS[SHOTS.length-1];
const focusOf=S=>[SETX[S.set]+S.focus[0],S.focus[1],S.focus[2]];
function camRaw(S,f){const t=smooth(clamp((f-S.a)/Math.max(1,S.b-S.a)));const F=focusOf(S),c=S.cam;
 const r=lerp(c.r[0],c.r[1],t),ang=lerp(c.ang[0],c.ang[1],t)*Math.PI/180,h=lerp(c.h[0],c.h[1],t);
 const drift=Math.sin(f*0.021)*0.05,bob=Math.sin(f*0.017+1.3)*0.035;
 return{pos:[F[0]+Math.sin(ang)*r+drift,h+bob,F[2]+Math.cos(ang)*r],
  look:[F[0]+Math.sin(f*0.013)*0.04,F[1]+Math.sin(f*0.019)*0.02,F[2]],
  fov:lerp(c.fov[0],c.fov[1],t),roll:lerp((c.roll||[0,0])[0],(c.roll||[0,0])[1],t)+Math.sin(f*0.015)*0.7,shadowAt:F};}
export const camAt=f=>{const S=shotAt(f),i=SHOTS.indexOf(S),c=camRaw(S,f);const TRANS=14;
 if(i>0&&f-S.a<TRANS){const prev=SHOTS[i-1],p=camRaw(prev,prev.b),pF=focusOf(prev),F=focusOf(S),t=smooth((f-S.a+1)/TRANS);
  const relPrev=p.pos.map((v,j)=>v-pF[j]),relCur=c.pos.map((v,j)=>v-F[j]);
  const pos=lerp3(relPrev,relCur,t).map((v,j)=>v+F[j]); // whip-orbit di tempat, set baru terlihat penuh
  return{pos,look:c.look,fov:lerp(p.fov,c.fov,t)+Math.sin(t*Math.PI)*6,roll:lerp(p.roll,c.roll,t)+Math.sin(t*Math.PI)*3,shadowAt:F,whip:Math.sin(t*Math.PI)};}
 return c;}; // repair307: tanpa terbang melintasi ruang kosong antar-set (spike uap/sky putih)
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
const SPEAKER={"s0": "hero", "s1": "skep", "s2": "hero", "s3": "hero", "s4": "skep", "s5": "hero", "s6": "doc", "s7": "hero", "s8": "skep", "s9": "hero", "s10": "hero", "s11": "skep", "s12": "hero", "s13": "hero", "s14": "skep", "s15": "hero", "s16": "hero", "s17": "skep", "s18": "hero", "s19": "hero", "s20": "doc", "s21": "skep", "s22": "hero", "s23": "hero", "s24": "skep", "s25": "hero", "s26": "hero", "s27": "doc", "s28": "hero", "s29": "hero", "s30": "skep", "s31": "hero", "s32": "skep", "s33": "hero", "s34": "hero", "s35": "skep", "s36": "hero"};
function castAt(S,f){const A=[];const sp=SPEAKER[S.id]||'hero';
 const push=(kind,dx,dz,o={})=>A.push([kind,dx,dz,o]);
 const close=S.cam.r[0]<=3.7;
 if(close){push(sp,0.08,0.9,{expr:sp==='skep'?'shock':'grin',R:'holdUp',L:gest(f,'hang','point',0.14),look:0.2,s:1.05});
   push(sp==='hero'?'skep':'hero',sp==='hero'?1.15:-1.15,0.1,{expr:'shock',L:'mouth',s:0.9,look:sp==='hero'?-0.5:0.5});}
 else{push('hero',-0.85,0.55,{expr:'grin',R:'holdUp',L:gest(f,'hang','point',0.14),look:0.45});
   push('skep',0.95,0.35,{expr:sp==='skep'?'shock':'think',L:sp==='skep'?'mouth':'chin',R:'hip',look:-0.5,s:0.96});
   if(sp==='doc'||['s6','s20','s27'].includes(S.id))push('doc',0.05,-0.55,{expr:'smile',R:'hold',L:'point',s:0.98});
   push('ex0',-2.2,-0.7,{expr:'laugh',R:'wave',s:0.92,bob:Math.abs(Math.sin(f*0.24))*0.05});
   push('ex2',2.25,-0.8,{expr:'grin',L:'wave',s:0.92,bob:Math.abs(Math.sin(f*0.26+1))*0.05});
   if(['s23','s26','s34','s36'].includes(S.id)){push('ex3',-3.2,-1.4,{expr:'smile',R:'thumb',s:0.9});push('ex4',3.25,-1.5,{expr:'laugh',L:'up',R:'up',s:0.9,bob:Math.abs(Math.sin(f*0.3))*0.06});}}
 return A;}
const OUTFIT_OF=k=>k==='hero'?HERO:k==='skep'?SKEP:k==='doc'?DOC:EXTRAS[+k.slice(2)%EXTRAS.length];
const WHO_OF=k=>k==='hero'?'hero':k==='skep'?'skeptic':k==='doc'?'mayor':null;
export const actorsAt=(f,T)=>{const S=shotAt(f);return castAt(S,f).map(([kind,dx,dz,o],i)=>actor(T,f,OUTFIT_OF(kind),WHO_OF(kind),S.set,dx,dz,{seed:3+i*7,...o}));};
const HELD={s0:['jar','hero','R','holdUp'],s5:['jar','hero','R','holdUp'],s10:['key','hero','R','holdUp'],s13:['jar','hero','R','holdUp'],s20:['notebook','doc','R','hold'],s23:['jar','hero','R','holdUp'],s29:['key','hero','R','holdUp'],s34:['jar','hero','R','holdUp'],s36:['jar','hero','R','holdUp']};
const HAND={holdUp:[0.30,1.28],hold:[0.11,1.08],point:[0.55,1.32],up:[0.30,1.78],hang:[0.34,0.92]};
export const heldAt=f=>{const S=shotAt(f),h=HELD[S.id];if(!h)return null;
 const cast=castAt(S,f).find(([kind])=>kind===h[1]);if(!cast)return null;
 const[,dx,dz,o]=cast,[hx,hy]=HAND[h[3]]||HAND.holdUp;
 return{prop:h[0],x:SETX[S.set]+dx,z:dz,ground:o.ground??0,s:o.s||1,side:h[2]==='R'?1:-1,hx,hy};};
const FX=(key,draw,pos,s,extra={})=>({key,draw,x:pos[0],y:pos[1],z:pos[2],s,blob:false,shadow:false,order:5,...extra});
export const fxAt=(f,T)=>{const S=shotAt(f),X=SETX[S.set],out=[];
 if(['s0','s15','s34','s36'].includes(S.id))for(let i=0;i<5;i++){const t=((f*0.02+i/5)%1),a=i*2.4+f*0.01;
  out.push(FX('star'+q(t,1),p=>T.fxStars(p,t),[X+Math.cos(a)*1.7,2.2+Math.sin(t*6.28)*0.5,0.2+Math.sin(a)*0.7],0.34));}
 return out;};
