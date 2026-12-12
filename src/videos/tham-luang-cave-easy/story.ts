// Video 162 tham-luang-cave 12 anak+pelatih 18 hari, Saman Kunan+Beirut Pakbara hormat.
// Setup mouth/cave/ledge/rescue satu gua koheren, shot terbang S4. Dissolve 10f.
// Hook frame 0: mulut gua kapur + papan TRAPPED 18 DAYS, duo besar.
// File di-generate gen-story.py — edit shot di gen-story.py lalu jalankan ulang.
export const FPS = 30;
export const TOTAL = 1937;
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
  phillips: { name: "Penjaga chinampa", scale: 1.0 },
  nav: { name: "Petani chinampa", scale: 0.98 },
};
export const charDef = (id: string): CharDef => {
  const c = CHARACTERS[id];
  if (!c) throw new Error(`CharDef tidak dikenal: "${id}"`);
  return c;
};
export type CastMember = { who: string; action: string; pos: V3; rotY?: number; scale?: number };
export const CAST: Record<number, CastMember[]> = {
  1: [{ who: "raka", action: "point", pos: [-0.402, 0, 0.55] }, { who: "tommy", action: "shock", pos: [0.41, 0, 0.45] }],
  2: [{ who: "tommy", action: "point", pos: [-0.4, 0, 0.55] }, { who: "raka", action: "cross", pos: [0.41, 0, 0.45] }],
  3: [{ who: "raka", action: "point", pos: [-0.405, 0, 0.5] }, { who: "tommy", action: "shock", pos: [0.43, 0, 0.4] }],
  4: [{ who: "tommy", action: "shock", pos: [-1.55, 0, 0.35] }, { who: "raka", action: "point", pos: [-0.405, 0, 0.45] }, { who: "nav", action: "point", pos: [0.65, 0, -0.1] }, { who: "phillips", action: "idle", pos: [1.55, 0, 0.3] }],
  5: [{ who: "raka", action: "point", pos: [-0.405, 0, 0.5] }, { who: "tommy", action: "shock", pos: [0.43, 0, 0.42] }],
  6: [{ who: "tommy", action: "point", pos: [-0.4, 0, 0.55] }, { who: "raka", action: "cross", pos: [0.41, 0, 0.45] }],
  7: [{ who: "raka", action: "point", pos: [-0.405, 0, 0.5] }, { who: "tommy", action: "idle", pos: [0.43, 0, 0.42] }],
  8: [{ who: "raka", action: "point", pos: [-0.408, 0, 0.45] }, { who: "tommy", action: "shock", pos: [0.44, 0, 0.38] }],
  9: [{ who: "tommy", action: "point", pos: [-0.4, 0, 0.55] }, { who: "raka", action: "idle", pos: [0.41, 0, 0.45] }],
  10: [{ who: "raka", action: "point", pos: [-0.406, 0, 0.48] }, { who: "tommy", action: "shock", pos: [0.43, 0, 0.4] }],
  11: [{ who: "tommy", action: "point", pos: [-0.4, 0, 0.55] }, { who: "raka", action: "idle", pos: [0.41, 0, 0.45] }],
  12: [{ who: "raka", action: "point", pos: [-0.4, 0, 0.52] }, { who: "tommy", action: "idle", pos: [0.42, 0, 0.44] }],
  13: [{ who: "raka", action: "point", pos: [-0.406, 0, 0.48] }, { who: "tommy", action: "idle", pos: [0.43, 0, 0.42] }],
  14: [{ who: "tommy", action: "point", pos: [-0.4, 0, 0.55] }, { who: "raka", action: "cross", pos: [0.41, 0, 0.45] }],
  15: [{ who: "raka", action: "point", pos: [-0.404, 0, 0.52] }, { who: "tommy", action: "idle", pos: [0.42, 0, 0.44] }],
  16: [{ who: "raka", action: "point", pos: [-0.408, 0, 0.45] }, { who: "tommy", action: "shock", pos: [0.44, 0, 0.4] }],
  17: [{ who: "tommy", action: "shock", pos: [-0.4, 0, 0.55] }, { who: "raka", action: "idle", pos: [0.41, 0, 0.45] }],
  18: [{ who: "raka", action: "point", pos: [-0.405, 0, 0.5] }, { who: "tommy", action: "wave", pos: [0.42, 0, 0.43] }],
  19: [{ who: "tommy", action: "point", pos: [-0.54, 0, 0.52] }, { who: "raka", action: "wave", pos: [0.41, 0, 0.5] }]
};
export const castFor = (id: number): (CastMember & { rotY: number })[] =>
  (CAST[id] ?? []).map((m) => { charDef(m.who); return { ...m, rotY: 0 }; });

export type ShotDef = {
  n: number; a: number; b: number; light: "calm" | "calm" | "silver" | "calm" | "night";
  setup: "mouth" | "ledge" | "cave" | "rescue"; name: string;
  camA: V3; camB: V3; lookA: V3; lookB: V3; fov: number;
  onetake: { carry: string; inFrame: string; concept: string };
};
export const SHOTS: ShotDef[] = [
  { n: 1, a: 0, b: 74, light: "calm", setup: "mouth", name: "HOOK mulut gua papan TRAPPED 18 DAYS duo besar",
    camA: [0.15, 1.45, 3.97], camB: [0.05, 1.38, 3.67], lookA: [0, 1.18, -0.55], lookB: [0, 1.15, -0.55], fov: 52,
    onetake: { carry: "HOOK mulut gua papan TRAPPED 18 DAYS duo besar", inFrame: "HOOK mulut gua papan TRAPPED 18 DAYS duo besar", concept: "HOOK mulut gua papan TRAPPED 18 DAYS duo besar" } },
  { n: 2, a: 75, b: 164, light: "calm", setup: "mouth", name: "Tommy eighteen days proof",
    camA: [-0.55, 1.35, 4.02], camB: [-0.45, 1.3, 3.72], lookA: [-0.05, 1.15, -0.4], lookB: [-0.05, 1.12, -0.4], fov: 52,
    onetake: { carry: "Tommy eighteen days proof", inFrame: "Tommy eighteen days proof", concept: "Tommy eighteen days proof" } },
  { n: 3, a: 165, b: 242, light: "calm", setup: "cave", name: "Because banjir monsoon segel tunnel",
    camA: [0.55, 1.55, 3.77], camB: [0.42, 1.48, 2.9], lookA: [0, 1.25, -0.7], lookB: [0, 1.22, -0.7], fov: 50,
    onetake: { carry: "Because banjir monsoon segel tunnel", inFrame: "Because banjir monsoon segel tunnel", concept: "Because banjir monsoon segel tunnel" } },
  { n: 4, a: 243, b: 526, light: "calm", setup: "mouth", name: "TERBANG hutan mulut gua tenda pompa",
    camA: [-1.7, 1.95, 4.7], camB: [1.7, 1.8, 4.35], lookA: [-0.9, 1.3, -1.2], lookB: [0.9, 1.25, -1.2], fov: 56,
    onetake: { carry: "TERBANG hutan mulut gua tenda pompa", inFrame: "TERBANG hutan mulut gua tenda pompa", concept: "TERBANG hutan mulut gua tenda pompa" } },
  { n: 5, a: 527, b: 616, light: "calm", setup: "ledge", name: "Sepeda ditinggal di luar",
    camA: [-0.5, 1.6, 4.12], camB: [-0.4, 1.52, 3.82], lookA: [-0.1, 1.3, -0.8], lookB: [-0.08, 1.27, -0.8], fov: 52,
    onetake: { carry: "Sepeda ditinggal di luar", inFrame: "Sepeda ditinggal di luar", concept: "Sepeda ditinggal di luar" } },
  { n: 6, a: 617, b: 678, light: "calm", setup: "mouth", name: "Tommy 4km darkness",
    camA: [0.55, 1.3, 4.02], camB: [0.45, 1.25, 3.74], lookA: [0.05, 1.12, -0.4], lookB: [0.05, 1.1, -0.4], fov: 52,
    onetake: { carry: "Tommy 4km darkness", inFrame: "Tommy 4km darkness", concept: "Tommy 4km darkness" } },
  { n: 7, a: 679, b: 771, light: "calm", setup: "ledge", name: "Tetesan air tepian 13 jersey",
    camA: [-0.45, 1.5, 3.82], camB: [-0.35, 1.44, 2.95], lookA: [-0.05, 1.22, -0.65], lookB: [-0.05, 1.2, -0.65], fov: 50,
    onetake: { carry: "Tetesan air tepian 13 jersey", inFrame: "Tetesan air tepian 13 jersey", concept: "Tetesan air tepian 13 jersey" } },
  { n: 8, a: 772, b: 869, light: "calm", setup: "ledge", name: "Penyelam cari 9 hari lorong lumpur",
    camA: [0.5, 1.62, 3.67], camB: [0.4, 1.55, 2.82], lookA: [0, 1.3, -0.75], lookB: [0, 1.27, -0.75], fov: 50,
    onetake: { carry: "Penyelam cari 9 hari lorong lumpur", inFrame: "Penyelam cari 9 hari lorong lumpur", concept: "Penyelam cari 9 hari lorong lumpur" } },
  { n: 9, a: 870, b: 1020, light: "calm", setup: "cave", name: "Suara thirteen voices",
    camA: [-0.55, 1.32, 4.02], camB: [-0.45, 1.27, 3.74], lookA: [-0.05, 1.12, -0.4], lookB: [-0.05, 1.1, -0.4], fov: 52,
    onetake: { carry: "Suara thirteen voices", inFrame: "Suara thirteen voices", concept: "Suara thirteen voices" } },
  { n: 10, a: 1021, b: 1089, light: "calm", setup: "cave", name: "How many thirteen alive",
    camA: [-0.5, 1.58, 3.92], camB: [-0.4, 1.5, 3.64], lookA: [-0.05, 1.28, -0.7], lookB: [-0.05, 1.25, -0.7], fov: 52,
    onetake: { carry: "How many thirteen alive", inFrame: "How many thirteen alive", concept: "How many thirteen alive" } },
  { n: 11, a: 1090, b: 1154, light: "calm", setup: "mouth", name: "Tommy swim out",
    camA: [0.55, 1.35, 4.02], camB: [0.45, 1.3, 3.74], lookA: [0.05, 1.15, -0.4], lookB: [0.05, 1.12, -0.4], fov: 52,
    onetake: { carry: "Tommy swim out", inFrame: "Tommy swim out", concept: "Tommy swim out" } },
  { n: 12, a: 1155, b: 1252, light: "calm", setup: "ledge", name: "Arus tunnel berliku",
    camA: [-0.55, 1.45, 4.07], camB: [-0.45, 1.38, 3.77], lookA: [-0.1, 1.18, -0.6], lookB: [-0.08, 1.15, -0.6], fov: 52,
    onetake: { carry: "Arus tunnel berliku", inFrame: "Arus tunnel berliku", concept: "Arus tunnel berliku" } },
  { n: 13, a: 1253, b: 1364, light: "calm", setup: "cave", name: "Masker full-face tandu satu-satu",
    camA: [0.5, 1.55, 3.97], camB: [0.4, 1.48, 3.7], lookA: [0.1, 1.28, -0.8], lookB: [0.08, 1.25, -0.8], fov: 52,
    onetake: { carry: "Masker full-face tandu satu-satu", inFrame: "Masker full-face tandu satu-satu", concept: "Masker full-face tandu satu-satu" } },
  { n: 14, a: 1365, b: 1455, light: "calm", setup: "mouth", name: "Trusting strangers breath",
    camA: [-0.55, 1.32, 4.02], camB: [-0.45, 1.27, 3.74], lookA: [-0.05, 1.12, -0.4], lookB: [-0.05, 1.1, -0.4], fov: 52,
    onetake: { carry: "Trusting strangers breath", inFrame: "Trusting strangers breath", concept: "Trusting strangers breath" } },
  { n: 15, a: 1456, b: 1561, light: "calm", setup: "ledge", name: "Saman Kunan memorial tabung",
    camA: [0.5, 1.4, 4.02], camB: [0.4, 1.34, 3.74], lookA: [0, 1.16, -0.5], lookB: [0, 1.13, -0.5], fov: 52,
    onetake: { carry: "Saman Kunan memorial tabung", inFrame: "Saman Kunan memorial tabung", concept: "Saman Kunan memorial tabung" } },
  { n: 16, a: 1562, b: 1664, light: "calm", setup: "mouth", name: "Beirut Pakbara memorial",
    camA: [-0.4, 1.75, 4.32], camB: [-0.3, 1.66, 4.02], lookA: [0, 1.35, -0.9], lookB: [0, 1.32, -0.9], fov: 54,
    onetake: { carry: "Beirut Pakbara memorial", inFrame: "Beirut Pakbara memorial", concept: "Beirut Pakbara memorial" } },
  { n: 17, a: 1665, b: 1742, light: "calm", setup: "mouth", name: "They gave everything",
    camA: [-0.5, 1.38, 4.02], camB: [-0.4, 1.32, 3.74], lookA: [-0.05, 1.15, -0.5], lookB: [-0.05, 1.12, -0.5], fov: 52,
    onetake: { carry: "They gave everything", inFrame: "They gave everything", concept: "They gave everything" } },
  { n: 18, a: 1743, b: 1851, light: "calm", setup: "rescue", name: "All 13 emerged payoff",
    camA: [0.5, 1.5, 3.97], camB: [0.4, 1.43, 3.7], lookA: [0.05, 1.24, -0.65], lookB: [0.05, 1.21, -0.65], fov: 52,
    onetake: { carry: "All 13 emerged payoff", inFrame: "All 13 emerged payoff", concept: "All 13 emerged payoff" } },
  { n: 19, a: 1852, b: 1936, light: "calm", setup: "rescue", name: "PAYOFF sepeda callback CTA suara",
    camA: [0.2, 1.5, 4.17], camB: [0.08, 1.4, 3.72], lookA: [0, 1.2, -0.55], lookB: [0, 1.16, -0.55], fov: 52,
    onetake: { carry: "PAYOFF sepeda callback CTA suara", inFrame: "PAYOFF sepeda callback CTA suara", concept: "PAYOFF sepeda callback CTA suara" } }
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
export const lightAt = (f: number): "calm" | "calm" | "silver" | "calm" | "night" => SHOTS[shotAt(f) - 1].light;
export const FLASHES: number[] = [];
export const flashAt = (_f: number): number => 0;
export const shakeAt = (_f: number): number => 0;
export const floatEnv = (_f: number): number => 0; // smooth parah: tanpa micro-wobble
export const fadeAt = (f: number): number => f < TOTAL - 15 ? 0 : smooth((f - (TOTAL - 15)) / 15);

// ---- talk windows (frame); Miles = talk 0 ----
const TALK_RAKA: [number, number][] = [[2, 73], [167, 240], [423, 525], [682, 770], [935, 1025], [1157, 1251], [1459, 1560], [1746, 1850]];
const TALK_TOMMY: [number, number][] = [[78, 163], [354, 418], [619, 677], [872, 930], [1086, 1153], [1367, 1454], [1667, 1741]];
export const rakaTalking = (f: number): boolean => TALK_RAKA.some(([a, b]) => f >= a && f < b);
export const tommyTalking = (f: number): boolean => TALK_TOMMY.some(([a, b]) => f >= a && f < b);
export const talkAt = (f: number): number => (rakaTalking(f) || tommyTalking(f)) ? rhubarbTalkAt(f) : 0;

// ---- Rhubarb lip-sync (cue -> openness 0/0,5/1); kosong = envelope ----
export const RHUBARB_CUES: [number, number][] = [[0.0,0], [0.16,0.5], [0.27,0], [0.47,1], [0.91,0.5], [1.07,0], [1.39,0.5], [1.63,1], [1.79,0.5], [2.05,0], [2.586,0.5], [2.926,0], [3.166,1], [3.246,0.5], [3.566,0], [4.206,0.5], [4.366,1], [4.566,0.5], [4.786,0], [5.146,0.5], [5.386,0], [5.57,1], [5.77,0.5], [6.25,0], [6.49,0.5], [6.83,1], [7.25,0.5], [7.51,0], [7.73,0.5], [7.93,0], [8.16,1], [8.44,0.5], [9.16,0], [9.5,0.5], [9.74,1], [10.06,0.5], [10.18,0], [10.46,0.5], [10.8,1], [11.16,0.5], [11.4,0], [11.795,0.5], [12.035,1], [12.475,0.5], [12.875,0], [13.075,0.5], [13.215,1], [13.455,0], [13.615,0.5], [13.815,0], [14.346,0.5], [14.946,1], [15.046,0.5], [15.146,0], [15.246,0.5], [15.506,1], [15.786,0.5], [16.146,0], [16.686,0.5], [16.846,1], [17.226,0.5], [17.406,0], [17.782,0.5], [18.002,1], [18.262,0.5], [18.582,0], [18.942,0.5], [19.242,1], [19.482,0.5], [19.622,0], [19.982,0.5], [20.342,0], [20.626,1], [20.806,0.5], [21.126,0], [21.806,0.5], [21.866,1], [22.186,0.5], [22.426,0], [23.183,0.5], [23.283,1], [23.543,0.5], [23.783,0], [24.083,0.5], [24.263,1], [24.563,0], [24.803,0.5], [25.003,0], [25.263,0.5], [25.523,0], [25.801,1], [25.901,0.5], [26.141,0], [26.621,0.5], [26.781,1], [27.021,0.5], [27.201,0], [27.721,0.5], [27.981,0], [28.181,1], [28.361,0.5], [28.741,0], [29.24,0.5], [29.64,1], [29.88,0.5], [30.04,0], [30.34,0.5], [30.5,1], [30.68,0], [30.76,0.5], [30.9,0], [31.359,0.5], [31.679,1], [31.919,0.5], [32.399,0], [32.599,0.5], [32.799,1], [32.979,0.5], [33.639,0], [33.809,0.5], [33.979,0], [34.323,1], [34.423,0.5], [34.543,0], [34.643,0.5], [35.083,0], [35.383,1], [35.463,0.5], [35.543,0], [35.683,0.5], [35.823,1], [35.963,0], [36.21,0.5], [36.49,0], [36.77,0.5], [37.13,1], [37.21,0.5], [37.45,0], [37.85,0.5], [38.05,1], [38.27,0], [38.57,0.5], [38.77,0], [39.23,0.5], [39.37,1], [39.61,0.5], [39.77,0], [40.25,0.5], [40.35,1], [40.63,0.5], [40.91,0], [41.23,0.5], [41.53,0], [41.842,1], [42.002,0.5], [42.482,0], [42.742,0.5], [43.042,1], [43.322,0.5], [43.482,0], [43.662,0.5], [43.982,1], [44.082,0.5], [44.282,0], [44.562,0.5], [45.022,1], [45.222,0], [45.581,0.5], [45.781,0], [46.181,0.5], [46.661,0], [47.001,1], [47.221,0.5], [47.661,0], [47.861,0.5], [48.181,1], [48.381,0], [48.62,0.5], [48.82,0], [49.18,0.5], [49.44,1], [49.66,0.5], [49.98,0], [50.28,0.5], [50.64,1], [50.96,0.5], [51.34,0], [51.64,0.5], [51.82,0], [52.142,1], [52.462,0.5], [52.902,0], [53.322,0.5], [53.582,1], [53.862,0.5], [54.042,0], [54.122,0.5], [54.422,1], [54.862,0.5], [55.102,0], [55.575,0.5], [55.715,1], [55.815,0.5], [56.315,0], [57.075,0.5], [57.325,1], [57.575,0.5], [57.775,0], [58.186,0.5], [58.466,1], [58.766,0], [59.006,0.5], [59.426,0], [59.646,0.5], [59.866,0], [60.106,1], [60.246,0.5], [60.386,0], [60.706,0.5], [61.006,1], [61.426,0], [61.8,0.5], [62.08,0], [62.4,0.5], [62.56,1], [62.82,0], [63.04,0.5], [63.26,0], [63.4,0.5], [63.54,1], [63.69,0.5], [63.84,0]];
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
  raka: ["stern","neutral","stern","stern","stern","neutral","stern","stern","stern","stern","smile","stern","stern","neutral","stern","smile","neutral","grin","grin"],
  tommy: ["shock","stern","shock","shock","shock","stern","neutral","shock","stern","shock","neutral","neutral","neutral","stern","neutral","shock","shock","grin","grin"],
  phillips: ["neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","smile"],
  nav: ["neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","stern","neutral","neutral","neutral","neutral","neutral","neutral","smile"],
};
export const exprAt = (who: string, f: number): string => EXPR[who][shotAt(f) - 1] ?? "neutral";
export const rakaExpr = (f: number): string => exprAt("raka", f);
export const tommyExpr = (f: number): string => exprAt("tommy", f);
export const SHOT_DURATIONS = SHOTS.map((s) => s.b - s.a + 1);
export const CARRY = SHOTS.map((s) => s.onetake.carry);
