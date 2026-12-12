// Video 159 derinkuyu kota 18 lantai 85m 20000 orang Cappadocia. Setup surface/levels/doors/payoff, shot terbang S3. Dissolve 10f. Hook frame 0 cutaway 18 level menyala di bawah kota biasa, papan 18 FLOORS UNDERGROUND, duo besar.
// File di-generate gen-story.py — edit shot di gen-story.py lalu jalankan ulang.
export const FPS = 30;
export const TOTAL = 1689;
export const D0 = 0;
export const SIGN_X = 0; // compat build.ts
export type V3 = [number, number, number];
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const smootherstep = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
export const lerp3 = (a: V3, b: V3, k: number): V3 =>
  [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

export type CharDef = { name: string; scale: number };
export const CHARACTERS: Record<string, CharDef> = {
  raka: { name: "Raka (penjelajah/pencerita)", scale: 0.97 },
  tommy: { name: "Tommy (skeptis)", scale: 1.0 },
  phillips: { name: "Derinkuyu pustakawan", scale: 1.0 },
  nav: { name: "Warga kuno 2", scale: 0.98 },
};
export const charDef = (id: string): CharDef => {
  const c = CHARACTERS[id];
  if (!c) throw new Error(`CharDef tidak dikenal: "${id}"`);
  return c;
};
export type CastMember = { who: string; action: string; pos: V3; rotY?: number; scale?: number };
export const CAST: Record<number, CastMember[]> = {
  1: [{ who: "raka", action: "point", pos: [-0.402, 0, 0.55] }, { who: "tommy", action: "shock", pos: [0.41, 0, 0.45] }],
  2: [{ who: "raka", action: "point", pos: [-0.405, 0, 0.5] }, { who: "tommy", action: "shock", pos: [0.43, 0, 0.4] }],
  3: [{ who: "tommy", action: "shock", pos: [-1.55, 0, 0.35] }, { who: "raka", action: "point", pos: [-0.405, 0, 0.45] }, { who: "nav", action: "point", pos: [0.65, 0, -0.1] }, { who: "phillips", action: "idle", pos: [1.55, 0, 0.3] }],
  4: [{ who: "raka", action: "point", pos: [-0.405, 0, 0.5] }, { who: "tommy", action: "shock", pos: [0.43, 0, 0.42] }],
  5: [{ who: "raka", action: "point", pos: [-0.405, 0, 0.5] }, { who: "tommy", action: "idle", pos: [0.43, 0, 0.42] }],
  6: [{ who: "raka", action: "point", pos: [-0.408, 0, 0.45] }, { who: "tommy", action: "shock", pos: [0.44, 0, 0.38] }],
  7: [{ who: "tommy", action: "point", pos: [-0.4, 0, 0.55] }, { who: "raka", action: "idle", pos: [0.41, 0, 0.45] }],
  8: [{ who: "raka", action: "point", pos: [-0.405, 0, 0.5] }, { who: "tommy", action: "shock", pos: [0.43, 0, 0.42] }],
  9: [{ who: "raka", action: "point", pos: [-0.406, 0, 0.48] }, { who: "tommy", action: "shock", pos: [0.43, 0, 0.4] }, { who: "nav", action: "idle", pos: [0.92, 0, -0.5] }],
  10: [{ who: "tommy", action: "point", pos: [-0.4, 0, 0.55] }, { who: "raka", action: "idle", pos: [0.41, 0, 0.45] }],
  11: [{ who: "raka", action: "point", pos: [-0.4, 0, 0.52] }, { who: "tommy", action: "idle", pos: [0.42, 0, 0.44] }],
  12: [{ who: "raka", action: "point", pos: [-0.406, 0, 0.48] }, { who: "tommy", action: "idle", pos: [0.43, 0, 0.42] }, { who: "phillips", action: "idle", pos: [1.05, 0, -0.55] }],
  13: [{ who: "raka", action: "point", pos: [-0.408, 0, 0.45] }, { who: "tommy", action: "shock", pos: [0.44, 0, 0.4] }],
  14: [{ who: "tommy", action: "point", pos: [-0.54, 0, 0.52] }, { who: "raka", action: "wave", pos: [0.41, 0, 0.5] }, { who: "phillips", action: "idle", pos: [1.05, 0, -0.45] }, { who: "nav", action: "idle", pos: [-1.08, 0, -0.5] }],
  15: [{ who: "raka", action: "wave", pos: [-0.41, 0, 0.5] }, { who: "tommy", action: "point", pos: [0.54, 0, 0.52] }, { who: "phillips", action: "idle", pos: [-1.05, 0, -0.45] }]
};
export const castFor = (id: number): (CastMember & { rotY: number })[] =>
  (CAST[id] ?? []).map((m) => { charDef(m.who); return { ...m, rotY: 0 }; });

export type ShotDef = {
  n: number; a: number; b: number; light: "day" | "golden";
  setup: "surface" | "levels" | "doors" | "payoff"; name: string;
  camA: V3; camB: V3; lookA: V3; lookB: V3; fov: number;
  onetake: { carry: string; inFrame: string; concept: string };
};
export const SHOTS: ShotDef[] = [
  { n: 1, a: 0, b: 141, light: "day", setup: "surface", name: "HOOK cutaway 18 lantai duo besar",
    camA: [0.15, 1.45, 3.97], camB: [0.05, 1.38, 3.67], lookA: [0, 1.18, -0.55], lookB: [0, 1.15, -0.55], fov: 52,
    onetake: { carry: "HOOK cutaway", inFrame: "HOOK cutaway", concept: "HOOK cutaway 18 lantai duo besar" } },
  { n: 2, a: 142, b: 218, light: "day", setup: "surface", name: "Because 20000 hilang di bawah",
    camA: [0.25, 1.55, 3.77], camB: [0.15, 1.48, 2.9], lookA: [0, 1.25, -0.7], lookB: [0, 1.22, -0.7], fov: 50,
    onetake: { carry: "because", inFrame: "because", concept: "Because 20000 hilang di bawah" } },
  { n: 3, a: 219, b: 457, light: "day", setup: "levels", name: "TERBANG 85m skyscraper terbalik tuff",
    camA: [-1.7, 1.95, 4.7], camB: [1.7, 1.8, 4.35], lookA: [-0.9, 1.3, -1.2], lookB: [0.9, 1.25, -1.2], fov: 56,
    onetake: { carry: "terbang levels", inFrame: "terbang levels", concept: "TERBANG 85m skyscraper terbalik tuff" } },
  { n: 4, a: 458, b: 596, light: "day", setup: "levels", name: "Kandang hewan gudang dapur press",
    camA: [-0.5, 1.6, 4.12], camB: [-0.4, 1.52, 3.82], lookA: [-0.1, 1.3, -0.8], lookB: [-0.08, 1.27, -0.8], fov: 52,
    onetake: { carry: "stables", inFrame: "stables", concept: "Kandang hewan gudang dapur press" } },
  { n: 5, a: 597, b: 684, light: "day", setup: "levels", name: "Rumah sekolah kapel gudang anggur",
    camA: [-0.45, 1.5, 3.82], camB: [-0.35, 1.44, 2.95], lookA: [-0.05, 1.22, -0.65], lookB: [-0.05, 1.2, -0.65], fov: 50,
    onetake: { carry: "schools", inFrame: "schools", concept: "Rumah sekolah kapel gudang anggur" } },
  { n: 6, a: 685, b: 761, light: "day", setup: "doors", name: "Pintu batu bundar raksasa",
    camA: [0.2, 1.62, 3.67], camB: [0.12, 1.55, 2.82], lookA: [0, 1.3, -0.75], lookB: [0, 1.27, -0.75], fov: 50,
    onetake: { carry: "stone doors", inFrame: "stone doors", concept: "Pintu batu bundar raksasa" } },
  { n: 7, a: 762, b: 846, light: "day", setup: "doors", name: "Pintu tak bisa dibuka penyerbu",
    camA: [-0.55, 1.32, 4.02], camB: [-0.45, 1.27, 3.74], lookA: [-0.05, 1.12, -0.4], lookB: [-0.05, 1.1, -0.4], fov: 52,
    onetake: { carry: "half ton", inFrame: "half ton", concept: "Pintu tak bisa dibuka penyerbu" } },
  { n: 8, a: 847, b: 927, light: "day", setup: "doors", name: "Batu setengah ton lorong sempit",
    camA: [0.55, 1.35, 4.02], camB: [0.45, 1.3, 3.74], lookA: [0.05, 1.15, -0.4], lookB: [0.05, 1.12, -0.4], fov: 52,
    onetake: { carry: "half ton", inFrame: "half ton", concept: "Batu setengah ton lorong sempit" } },
  { n: 9, a: 928, b: 992, light: "day", setup: "doors", name: "50 shaft udara segar",
    camA: [-0.5, 1.58, 3.92], camB: [-0.4, 1.5, 3.64], lookA: [-0.05, 1.28, -0.7], lookB: [-0.05, 1.25, -0.7], fov: 52,
    onetake: { carry: "shafts", inFrame: "shafts", concept: "50 shaft udara segar" } },
  { n: 10, a: 993, b: 1136, light: "day", setup: "doors", name: "Sumur 55 meter",
    camA: [0.55, 1.35, 4.02], camB: [0.45, 1.3, 3.74], lookA: [0.05, 1.15, -0.4], lookB: [0.05, 1.12, -0.4], fov: 52,
    onetake: { carry: "well", inFrame: "well", concept: "Sumur 55 meter" } },
  { n: 11, a: 1137, b: 1219, light: "day", setup: "levels", name: "Berabad-abad keluarga berbulan-bulan",
    camA: [-0.55, 1.45, 4.07], camB: [-0.45, 1.38, 3.77], lookA: [-0.1, 1.18, -0.6], lookB: [-0.08, 1.15, -0.6], fov: 52,
    onetake: { carry: "months", inFrame: "months", concept: "Berabad-abad keluarga berbulan-bulan" } },
  { n: 12, a: 1220, b: 1375, light: "day", setup: "surface", name: "1963 renovasi rumah jebol",
    camA: [0.5, 1.55, 3.97], camB: [0.4, 1.48, 3.7], lookA: [0.1, 1.28, -0.8], lookB: [0.08, 1.25, -0.8], fov: 52,
    onetake: { carry: "1963", inFrame: "1963", concept: "1963 renovasi rumah jebol" } },
  { n: 13, a: 1376, b: 1452, light: "day", setup: "surface", name: "Kamar demi kamar di basement",
    camA: [-0.4, 1.75, 4.32], camB: [-0.3, 1.66, 4.02], lookA: [0, 1.35, -0.9], lookB: [0, 1.32, -0.9], fov: 54,
    onetake: { carry: "rooms", inFrame: "rooms", concept: "Kamar demi kamar di basement" } },
  { n: 14, a: 1453, b: 1615, light: "golden", setup: "payoff", name: "Callback kota tersembunyi",
    camA: [0.2, 1.5, 4.17], camB: [0.08, 1.4, 3.72], lookA: [0, 1.2, -0.55], lookB: [0, 1.16, -0.55], fov: 52,
    onetake: { carry: "callback", inFrame: "callback", concept: "Callback kota tersembunyi" } },
  { n: 15, a: 1616, b: 1688, light: "golden", setup: "payoff", name: "PAYOFF 18 lantai CTA",
    camA: [-0.2, 1.5, 4.17], camB: [-0.08, 1.4, 3.72], lookA: [0, 1.2, -0.55], lookB: [0, 1.16, -0.55], fov: 52,
    onetake: { carry: "payoff CTA", inFrame: "payoff CTA", concept: "PAYOFF 18 lantai CTA" } }
];
export const shotAt = (f: number): number => {
  for (let i = SHOTS.length - 1; i >= 0; i--) if (f >= SHOTS[i].a) return SHOTS[i].n;
  return 1;
};
export const camAt = (f: number): { pos: V3; look: V3; fov: number } => {
  const s = SHOTS[shotAt(f) - 1];
  const u = smootherstep((f - s.a) / Math.max(1, s.b - s.a));
  return { pos: lerp3(s.camA, s.camB, u), look: lerp3(s.lookA, s.lookB, u), fov: s.fov };
};
export const lightAt = (f: number): "day" | "golden" => SHOTS[shotAt(f) - 1].light;
export const FLASHES: number[] = [];
export const flashAt = (_f: number): number => 0;
export const shakeAt = (_f: number): number => 0;
export const floatEnv = (_f: number): number => 0; // smooth parah: tanpa micro-wobble
export const fadeAt = (f: number): number => f < TOTAL - 15 ? 0 : smooth((f - (TOTAL - 15)) / 15);

// ---- talk windows (frame); Miles = talk 0 ----
const TALK_RAKA: [number, number][] = [[2, 78], [151, 217], [375, 456], [599, 683], [849, 926], [1065, 1134], [1287, 1373], [1538, 1613]];
const TALK_TOMMY: [number, number][] = [[82, 133], [296, 371], [542, 595], [764, 844], [995, 1061], [1222, 1283], [1456, 1534]];
export const rakaTalking = (f: number): boolean => TALK_RAKA.some(([a, b]) => f >= a && f < b);
export const tommyTalking = (f: number): boolean => TALK_TOMMY.some(([a, b]) => f >= a && f < b);
export const talkAt = (f: number): number => (rakaTalking(f) || tommyTalking(f)) ? rhubarbTalkAt(f) : 0;

// ---- Rhubarb lip-sync (cue -> openness 0/0,5/1); kosong = envelope ----
export const RHUBARB_CUES: [number, number][] = [[0.0,0], [0.45,0.5], [0.51,1], [0.69,0.5], [0.97,0], [1.55,0.5], [1.76,1], [1.97,0.5], [2.41,0], [3.254,0.5], [3.594,0], [3.874,1], [4.014,0.5], [4.134,0], [5.023,0.5], [5.076,1], [5.13,0.5], [5.183,0], [5.983,0.5], [6.123,1], [6.463,0.5], [6.683,0], [7.379,0.5], [7.519,1], [7.799,0], [8.039,0.5], [8.319,0], [8.599,0.5], [9.159,1], [9.309,0.5], [9.459,0], [9.863,0.5], [10.223,1], [10.623,0], [10.883,0.5], [11.043,0], [11.043,0.5], [11.663,1], [11.883,0.5], [12.203,0], [13.031,0.5], [13.191,1], [13.371,0.5], [13.711,0], [14.011,0.5], [14.311,0], [14.591,1], [14.691,0.5], [14.931,0], [15.355,0.5], [15.515,1], [15.635,0.5], [15.775,0], [15.955,0.5], [16.315,1], [16.735,0], [16.935,0.5], [17.175,0], [17.435,0.5], [17.675,0], [18.066,1], [18.226,0], [18.426,0.5], [18.526,0], [18.686,0.5], [19.006,1], [19.466,0.5], [19.706,0], [20.401,0.5], [20.521,1], [20.961,0], [21.161,0.5], [21.341,0], [21.901,0.5], [21.981,1], [22.261,0.5], [22.461,0], [22.915,0.5], [23.275,1], [23.535,0.5], [23.835,0], [24.135,0.5], [24.395,1], [24.615,0.5], [24.815,0], [24.955,0.5], [25.175,0], [25.473,1], [25.653,0], [25.933,0.5], [26.333,0], [26.593,0.5], [26.753,1], [27.053,0], [27.173,0.5], [27.313,0], [27.573,0.5], [27.753,1], [28.033,0], [28.297,0.5], [28.637,0], [29.297,0.5], [29.697,1], [29.957,0.5], [30.157,0], [30.397,0.5], [30.697,0], [31.007,1], [31.147,0.5], [31.487,0], [31.667,0.5], [31.847,1], [31.947,0.5], [32.267,0], [32.467,0.5], [32.727,1], [32.927,0], [33.163,0.5], [33.323,0], [33.643,0.5], [34.583,1], [34.676,0.5], [34.77,0], [34.863,0.5], [35.143,0], [35.505,1], [35.645,0.5], [35.925,0], [36.185,0.5], [36.445,1], [37.145,0.5], [37.295,0], [37.445,0.5], [37.685,0], [37.962,1], [38.162,0.5], [38.282,0], [38.542,0.5], [38.682,1], [39.002,0], [39.342,0.5], [39.402,0], [39.762,0.5], [40.002,1], [40.182,0.5], [40.382,0], [40.871,0.5], [41.251,1], [41.351,0.5], [41.471,0], [41.691,0.5], [41.971,1], [42.131,0.5], [42.351,0], [42.908,0.5], [43.068,1], [43.448,0.5], [43.828,0], [44.148,0.5], [44.288,1], [44.768,0.5], [44.888,0], [45.048,0.5], [45.408,1], [45.648,0], [45.931,0.5], [46.151,0], [46.291,0.5], [46.491,1], [46.731,0], [46.951,0.5], [47.111,0], [47.451,0.5], [47.691,1], [48.011,0.5], [48.271,0], [48.683,0.5], [49.003,1], [49.243,0.5], [49.523,0], [49.633,0.5], [49.743,1], [50.603,0.5], [50.963,0], [51.52,0.5], [51.78,1], [52.02,0], [52.14,0.5], [53.22,0], [53.287,0.5], [53.353,1], [53.42,0.5], [53.62,0], [54.388,0.5], [54.468,1], [54.608,0.5], [54.828,0], [55.128,0.5], [55.668,1], [55.798,0.5], [55.928,0]];
export const rhubarbTalkAt = (f: number): number => {
  if (RHUBARB_CUES.length === 0) {
    const v = 0.5 + 0.5 * Math.sin(f * 0.85) * Math.sin(f * 0.31 + 1.2);
    return v > 0.72 ? 1 : v > 0.38 ? 0.5 : 0;
  }
  const t = f / FPS;
  let lo = 0, hi = RHUBARB_CUES.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (t < RHUBARB_CUES[mid][0]) hi = mid - 1;
    else if (mid + 1 < RHUBARB_CUES.length && t >= RHUBARB_CUES[mid + 1][0]) lo = mid + 1;
    else return RHUBARB_CUES[mid][1];
  }
  return 0;
};

// ---- ekspresi per shot ----
const EXPR: Record<string, string[]> = {
  raka: ["stern","neutral","stern","stern","stern","neutral","stern","stern","neutral","stern","neutral","stern","stern","grin","grin"],
  tommy: ["shock","stern","shock","shock","shock","shock","neutral","shock","shock","shock","neutral","shock","shock","grin","grin"],
  phillips: ["neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","smile","smile"],
  nav: ["neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","smile","smile"],
};
export const exprAt = (who: string, f: number): string => EXPR[who][shotAt(f) - 1] ?? "neutral";
export const rakaExpr = (f: number): string => exprAt("raka", f);
export const tommyExpr = (f: number): string => exprAt("tommy", f);
export const SHOT_DURATIONS = SHOTS.map((s) => s.b - s.a + 1);
export const CARRY = SHOTS.map((s) => s.onetake.carry);
