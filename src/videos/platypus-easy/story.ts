// Video 141 bombardier beetle pukulan ganda kavitasi (tanpa klaim sepanas matahari).
// Setup forest/reactor/spray/payoff satu hutan koheren, shot terbang S4. Dissolve 10f.
// Hook frame 0: beetle spray uap ke semut, duo explorer besar.
// File di-generate gen-story.py — edit shot di gen-story.py lalu jalankan ulang.
export const FPS = 30;
export const TOTAL = 1743;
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
  raka: { name: "Raka (pelaut/pencerita)", scale: 0.97 },
  tommy: { name: "Tommy (skeptis)", scale: 1.0 },
  phillips: { name: "Captain Phillips", scale: 1.0 },
  nav: { name: "Navigator sextant", scale: 0.98 },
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
  setup: "river" | "burrow" | "bill" | "payoff"; name: string;
  camA: V3; camB: V3; lookA: V3; lookB: V3; fov: number;
  onetake: { carry: string; inFrame: string; concept: string };
};
export const SHOTS: ShotDef[] = [
  { n: 1, a: 0, b: 86, light: "calm", setup: "river", name: "HOOK platipus telur tetes susu duo besar",
    camA: [0.15, 1.45, 3.97], camB: [0.05, 1.38, 3.67], lookA: [0, 1.18, -0.55], lookB: [0, 1.15, -0.55], fov: 52,
    onetake: { carry: "Platipus + telur taunt object", inFrame: "Frame 0 platipus di sungai, telur, duo 60-70%", concept: "HOOK platipus telur tetes susu duo besar" } },
  { n: 2, a: 87, b: 162, light: "calm", setup: "river", name: "Tommy mammals dont lay eggs proof",
    camA: [-0.55, 1.35, 4.02], camB: [-0.45, 1.3, 3.72], lookA: [-0.05, 1.15, -0.4], lookB: [-0.05, 1.12, -0.4], fov: 52,
    onetake: { carry: "Platipus tetap di belakang duo", inFrame: "Tommy menuntut bukti", concept: "Tommy mammals dont lay eggs proof" } },
  { n: 3, a: 163, b: 237, light: "calm", setup: "burrow", name: "Because cutaway aturan mamalia pecah",
    camA: [0.55, 1.55, 3.77], camB: [0.42, 1.48, 2.9], lookA: [0, 1.25, -0.7], lookB: [0, 1.22, -0.7], fov: 50,
    onetake: { carry: "Papan aturan + telur + pori susu", inFrame: "Twist because platipus langgar aturan", concept: "Because cutaway aturan mamalia pecah" } },
  { n: 4, a: 238, b: 486, light: "calm", setup: "river", name: "TERBANG sungai eucalyptus ke platipus renang",
    camA: [-1.7, 1.95, 4.7], camB: [1.7, 1.8, 4.35], lookA: [-0.9, 1.3, -1.2], lookB: [0.9, 1.25, -1.2], fov: 56,
    onetake: { carry: "Kamera meluncur sungai Australia", inFrame: "Platipus renang paruh bebek ekor lebar, hoax", concept: "TERBANG sungai eucalyptus ke platipus renang" } },
  { n: 5, a: 487, b: 568, light: "calm", setup: "burrow", name: "Telur di burrow tepi sungai",
    camA: [-0.5, 1.6, 4.12], camB: [-0.4, 1.52, 3.82], lookA: [-0.1, 1.3, -0.8], lookB: [-0.08, 1.27, -0.8], fov: 52,
    onetake: { carry: "Dua telur lunak di sarang burrow", inFrame: "Betina bertelur 1-2", concept: "Telur di burrow tepi sungai" } },
  { n: 6, a: 569, b: 631, light: "calm", setup: "river", name: "Tommy baby get milk",
    camA: [0.55, 1.3, 4.02], camB: [0.45, 1.25, 3.74], lookA: [0.05, 1.12, -0.4], lookB: [0.05, 1.1, -0.4], fov: 52,
    onetake: { carry: "Telur tetap terlihat", inFrame: "Tommy tanya susu bayi", concept: "Tommy baby get milk" } },
  { n: 7, a: 632, b: 695, light: "calm", setup: "burrow", name: "Pori susu perut tanpa puting",
    camA: [-0.45, 1.5, 3.82], camB: [-0.35, 1.44, 2.95], lookA: [-0.05, 1.22, -0.65], lookB: [-0.05, 1.2, -0.65], fov: 50,
    onetake: { carry: "Tetes susu dari pori perut", inFrame: "Susu merembes pori", concept: "Pori susu perut tanpa puting" } },
  { n: 8, a: 696, b: 768, light: "calm", setup: "burrow", name: "Bayi jilat susu kulit bulu",
    camA: [0.5, 1.62, 3.67], camB: [0.4, 1.55, 2.82], lookA: [0, 1.3, -0.75], lookB: [0, 1.27, -0.75], fov: 50,
    onetake: { carry: "Anak platipus di perut induk", inFrame: "Bayi menjilat susu", concept: "Bayi jilat susu kulit bulu" } },
  { n: 9, a: 769, b: 898, light: "calm", setup: "burrow", name: "Monotreme board",
    camA: [-0.55, 1.32, 4.02], camB: [-0.45, 1.27, 3.74], lookA: [-0.05, 1.12, -0.4], lookB: [-0.05, 1.1, -0.4], fov: 52,
    onetake: { carry: "Papan MONOTREME", inFrame: "Telur plus susu = monotreme", concept: "Monotreme board" } },
  { n: 10, a: 899, b: 989, light: "calm", setup: "bill", name: "Mata telinga hidung tertutup underwater",
    camA: [-0.5, 1.58, 3.92], camB: [-0.4, 1.5, 3.64], lookA: [-0.05, 1.28, -0.7], lookB: [-0.05, 1.25, -0.7], fov: 52,
    onetake: { carry: "Platipus menyelam mata tertutup", inFrame: "Berburu tanpa mata", concept: "Mata telinga hidung tertutup underwater" } },
  { n: 11, a: 990, b: 1055, light: "calm", setup: "river", name: "Tommy how hunt",
    camA: [0.55, 1.35, 4.02], camB: [0.45, 1.3, 3.74], lookA: [0.05, 1.15, -0.4], lookB: [0.05, 1.12, -0.4], fov: 52,
    onetake: { carry: "Paruh platipus dekat udang", inFrame: "Tommy tanya cara berburu", concept: "Tommy how hunt" } },
  { n: 12, a: 1056, b: 1142, light: "calm", setup: "bill", name: "40.000 elektroreseptor paruh",
    camA: [-0.55, 1.45, 4.07], camB: [-0.45, 1.38, 3.77], lookA: [-0.1, 1.18, -0.6], lookB: [-0.08, 1.15, -0.6], fov: 52,
    onetake: { carry: "Titik sensor menyala di paruh", inFrame: "40 ribu sensor listrik", concept: "40.000 elektroreseptor paruh" } },
  { n: 13, a: 1143, b: 1239, light: "calm", setup: "bill", name: "Sapuan paruh sinyal listrik mangsa",
    camA: [0.5, 1.55, 3.97], camB: [0.4, 1.48, 3.7], lookA: [0.1, 1.28, -0.8], lookB: [0.08, 1.25, -0.8], fov: 52,
    onetake: { carry: "Cincin listrik paruh ke udang", inFrame: "Sapu kiri kanan rasa sinyal", concept: "Sapuan paruh sinyal listrik mangsa" } },
  { n: 14, a: 1240, b: 1305, light: "calm", setup: "river", name: "Tommy metal detector",
    camA: [-0.55, 1.32, 4.02], camB: [-0.45, 1.27, 3.74], lookA: [-0.05, 1.12, -0.4], lookB: [-0.05, 1.1, -0.4], fov: 52,
    onetake: { carry: "Paruh + udang tetap", inFrame: "Tommy detektor logam hidup", concept: "Tommy metal detector" } },
  { n: 15, a: 1306, b: 1383, light: "calm", setup: "bill", name: "Taji berbisa kaki belakang jantan",
    camA: [0.5, 1.4, 4.02], camB: [0.4, 1.34, 3.74], lookA: [0, 1.16, -0.5], lookB: [0, 1.13, -0.5], fov: 52,
    onetake: { carry: "Closeup taji hind foot", inFrame: "Jantan taji berbisa", concept: "Taji berbisa kaki belakang jantan" } },
  { n: 16, a: 1384, b: 1488, light: "calm", setup: "bill", name: "Painful not fatal board",
    camA: [-0.4, 1.75, 4.32], camB: [-0.3, 1.66, 4.02], lookA: [0, 1.35, -0.9], lookB: [0, 1.32, -0.9], fov: 54,
    onetake: { carry: "Papan PAINFUL NOT FATAL", inFrame: "Bisa menyakitkan bukan mematikan", concept: "Painful not fatal board" } },
  { n: 17, a: 1489, b: 1568, light: "calm", setup: "river", name: "Tommy recap semua aturan",
    camA: [-0.5, 1.38, 4.02], camB: [-0.4, 1.32, 3.74], lookA: [-0.05, 1.15, -0.5], lookB: [-0.05, 1.12, -0.5], fov: 52,
    onetake: { carry: "Platipus + telur + paruh", inFrame: "Tommy rangkum keanehan", concept: "Tommy recap semua aturan" } },
  { n: 18, a: 1569, b: 1657, light: "calm", setup: "payoff", name: "Payoff langgar semua aturan",
    camA: [0.5, 1.5, 3.97], camB: [0.4, 1.43, 3.7], lookA: [0.05, 1.24, -0.65], lookB: [0.05, 1.21, -0.65], fov: 52,
    onetake: { carry: "Papan EVERY RULE BROKEN", inFrame: "Satu hewan langgar semua", concept: "Payoff langgar semua aturan" } },
  { n: 19, a: 1658, b: 1742, light: "calm", setup: "payoff", name: "PAYOFF telur kembali CTA suara",
    camA: [0.2, 1.5, 4.17], camB: [0.08, 1.4, 3.72], lookA: [0, 1.2, -0.55], lookB: [0, 1.16, -0.55], fov: 52,
    onetake: { carry: "Telur callback cahaya emas tanpa UI", inFrame: "Duo wave CTA suara", concept: "PAYOFF telur kembali CTA suara" } }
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
const TALK_RAKA: [number, number][] = [[2, 84], [165, 236], [420, 484], [634, 694], [838, 897], [1058, 1141], [1308, 1382], [1571, 1655]];
const TALK_TOMMY: [number, number][] = [[89, 161], [356, 416], [571, 629], [772, 834], [992, 1053], [1243, 1304], [1491, 1567]];
export const rakaTalking = (f: number): boolean => TALK_RAKA.some(([a, b]) => f >= a && f < b);
export const tommyTalking = (f: number): boolean => TALK_TOMMY.some(([a, b]) => f >= a && f < b);
export const talkAt = (f: number): number => (rakaTalking(f) || tommyTalking(f)) ? rhubarbTalkAt(f) : 0;

// ---- Rhubarb lip-sync (cue -> openness 0/0,5/1); kosong = envelope ----
export const RHUBARB_CUES: [number, number][] = [[0.0,0], [0.39,0.5], [0.53,1], [0.99,0.5], [1.29,0], [1.57,0.5], [1.85,1], [2.11,0.5], [2.35,0], [2.964,0.5], [3.224,0], [3.464,1], [3.604,0.5], [3.844,0], [4.184,0.5], [4.284,1], [4.564,0], [4.804,0.5], [4.884,0], [5.004,0.5], [5.204,0], [5.516,1], [5.676,0.5], [5.896,0], [6.276,0.5], [6.516,1], [6.976,0.5], [7.216,0], [7.436,0.5], [7.616,1], [7.756,0], [8.014,0.5], [8.194,0], [8.734,0.5], [9.134,0], [9.394,1], [9.514,0.5], [10.114,0], [10.314,0.5], [10.654,1], [10.814,0.5], [10.894,0], [11.174,0.5], [11.474,1], [11.674,0], [11.856,0.5], [12.076,0], [12.496,0.5], [12.696,1], [12.916,0], [13.136,0.5], [13.236,0], [13.256,0.5], [13.456,1], [13.676,0], [14.011,0.5], [14.211,0], [14.671,0.5], [14.811,1], [15.091,0.5], [15.371,0], [15.491,0.5], [15.631,1], [15.751,0.5], [16.051,0], [16.575,0.5], [16.715,1], [17.015,0.5], [17.135,0], [17.275,0.5], [17.495,1], [17.755,0.5], [18.035,0], [18.195,0.5], [18.575,1], [18.855,0], [19.042,0.5], [19.342,0], [19.622,0.5], [20.062,1], [20.182,0.5], [20.262,0], [20.422,0.5], [20.602,1], [20.782,0], [21.129,0.5], [21.289,0], [21.749,0.5], [21.889,1], [22.209,0.5], [22.329,0], [22.629,0.5], [22.829,1], [22.889,0.5], [23.029,0], [23.391,0.5], [23.571,1], [23.911,0.5], [24.031,0], [24.231,0.5], [24.551,1], [24.731,0.5], [24.851,0], [25.071,0.5], [25.331,1], [25.531,0], [25.721,0.5], [25.881,0], [26.141,0.5], [26.321,1], [26.581,0.5], [26.981,0], [27.281,0.5], [27.461,1], [27.641,0], [27.943,0.5], [28.223,0], [28.683,0.5], [28.843,1], [28.923,0.5], [29.003,0], [29.163,0.5], [29.263,1], [29.763,0], [30.036,0.5], [30.436,0], [30.656,0.5], [30.816,1], [30.896,0.5], [31.176,0], [31.556,0.5], [31.756,1], [32.136,0.5], [32.476,0], [33.078,0.5], [33.278,1], [33.578,0], [33.818,0.5], [33.898,0], [34.278,0.5], [34.398,1], [34.498,0.5], [34.658,0], [35.265,0.5], [35.365,1], [35.465,0.5], [36.605,0], [36.685,0.5], [36.785,1], [36.965,0.5], [37.345,0], [37.585,0.5], [38.005,0], [38.18,1], [38.32,0.5], [38.62,0], [38.7,0.5], [38.9,1], [39.18,0.5], [39.28,0], [39.72,0.5], [39.9,1], [40.28,0.5], [40.56,0], [40.84,0.5], [41.02,1], [41.16,0], [41.425,0.5], [41.545,0], [41.825,0.5], [42.185,1], [42.585,0.5], [42.805,0], [42.905,0.5], [43.135,1], [43.365,0], [43.613,0.5], [43.773,0], [44.073,0.5], [44.313,1], [44.453,0.5], [44.813,0], [45.053,0.5], [45.273,1], [45.573,0.5], [45.773,0], [46.2,0.5], [46.3,1], [46.52,0], [46.8,0.5], [46.88,0], [47.06,0.5], [47.22,1], [47.38,0.5], [47.64,0], [47.98,0.5], [48.16,1], [48.32,0.5], [48.78,0], [49.12,0.5], [49.4,0], [49.698,1], [50.018,0], [50.198,0.5], [50.298,0], [50.878,0.5], [51.118,1], [51.318,0.5], [51.778,0], [52.382,0.5], [52.602,1], [52.902,0.5], [53.202,0], [53.782,0.5], [53.942,1], [54.342,0.5], [54.562,0], [54.742,0.5], [54.862,1], [55.042,0], [55.333,0.5], [55.693,0], [56.133,0.5], [56.133,1], [56.393,0.5], [56.733,0], [57.053,0.5], [57.333,1], [57.533,0.5], [57.813,0]];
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
