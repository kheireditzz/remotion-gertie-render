// Video 151 zombie-ant-fungus: jamur hijack semut, otak utuh, death grip 25cm, bukan manusia.
// Setup forest/inside/grip/payoff satu hutan tropis koheren, shot terbang S4. Dissolve 10f.
// Hook frame 0: semut besar death grip + tangkai + papan ZOMBIE ANT, duo besar.
// File di-generate gen-story.py — edit shot di gen-story.py lalu jalankan ulang.
export const FPS = 30;
export const TOTAL = 1684;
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
  phillips: { name: "Peneliti hutan", scale: 1.0 },
  nav: { name: "Pemandu hutan", scale: 0.98 },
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
  7: [{ who: "tommy", action: "point", pos: [-0.4, 0, 0.55] }, { who: "raka", action: "cross", pos: [0.41, 0, 0.45] }],
  8: [{ who: "raka", action: "point", pos: [-0.408, 0, 0.45] }, { who: "tommy", action: "shock", pos: [0.44, 0, 0.38] }],
  9: [{ who: "raka", action: "point", pos: [-0.406, 0, 0.48] }, { who: "tommy", action: "shock", pos: [0.43, 0, 0.4] }],
  10: [{ who: "raka", action: "point", pos: [-0.405, 0, 0.5] }, { who: "tommy", action: "shock", pos: [0.42, 0, 0.42] }],
  11: [{ who: "tommy", action: "shock", pos: [-0.4, 0, 0.55] }, { who: "raka", action: "point", pos: [0.42, 0, 0.45] }],
  12: [{ who: "raka", action: "point", pos: [-0.406, 0, 0.48] }, { who: "tommy", action: "idle", pos: [0.43, 0, 0.42] }],
  13: [{ who: "raka", action: "point", pos: [-0.404, 0, 0.52] }, { who: "tommy", action: "shock", pos: [0.42, 0, 0.44] }],
  14: [{ who: "raka", action: "point", pos: [-0.408, 0, 0.45] }, { who: "tommy", action: "shock", pos: [0.44, 0, 0.4] }],
  15: [{ who: "raka", action: "point", pos: [-0.405, 0, 0.5] }, { who: "tommy", action: "shock", pos: [0.42, 0, 0.43] }],
  16: [{ who: "raka", action: "point", pos: [-0.405, 0, 0.5] }, { who: "tommy", action: "shock", pos: [0.42, 0, 0.43] }],
  17: [{ who: "raka", action: "point", pos: [-0.405, 0, 0.5] }, { who: "tommy", action: "wave", pos: [0.42, 0, 0.43] }],
  18: [{ who: "tommy", action: "point", pos: [-0.54, 0, 0.52] }, { who: "raka", action: "wave", pos: [0.41, 0, 0.5] }]
};
export const castFor = (id: number): (CastMember & { rotY: number })[] =>
  (CAST[id] ?? []).map((m) => { charDef(m.who); return { ...m, rotY: 0 }; });

export type ShotDef = {
  n: number; a: number; b: number; light: "calm" | "calm" | "silver" | "calm" | "night";
  setup: "forest" | "inside" | "grip" | "payoff"; name: string;
  camA: V3; camB: V3; lookA: V3; lookB: V3; fov: number;
  onetake: { carry: string; inFrame: string; concept: string };
};
export const SHOTS: ShotDef[] = [
  { n: 1, a: 0, b: 81, light: "calm", setup: "forest", name: "HOOK semut zombie death grip duo besar",
    camA: [0.15, 1.55, 4.05], camB: [0.05, 1.48, 3.75], lookA: [0, 1.25, -0.4], lookB: [0, 1.22, -0.4], fov: 52,
    onetake: { carry: "HOOK semut zombie death grip duo besar", inFrame: "HOOK semut zombie death grip duo besar", concept: "HOOK semut zombie death grip duo besar" } },
  { n: 2, a: 82, b: 160, light: "calm", setup: "forest", name: "Tommy zombies not real proof",
    camA: [-0.55, 1.42, 4.05], camB: [-0.45, 1.37, 3.75], lookA: [-0.05, 1.22, -0.3], lookB: [-0.05, 1.19, -0.3], fov: 52,
    onetake: { carry: "Tommy zombies not real proof", inFrame: "Tommy zombies not real proof", concept: "Tommy zombies not real proof" } },
  { n: 3, a: 161, b: 229, light: "calm", setup: "inside", name: "Because hijack skips brain cutaway",
    camA: [0.55, 1.62, 3.85], camB: [0.42, 1.55, 3.0], lookA: [0, 1.35, -0.6], lookB: [0, 1.32, -0.6], fov: 50,
    onetake: { carry: "Because hijack skips brain cutaway", inFrame: "Because hijack skips brain cutaway", concept: "Because hijack skips brain cutaway" } },
  { n: 4, a: 230, b: 478, light: "calm", setup: "forest", name: "TERBANG hutan tropis kanopi sapling",
    camA: [-1.7, 2.05, 4.75], camB: [1.7, 1.9, 4.4], lookA: [-0.9, 1.4, -1.1], lookB: [0.9, 1.35, -1.1], fov: 56,
    onetake: { carry: "TERBANG hutan tropis kanopi sapling", inFrame: "TERBANG hutan tropis kanopi sapling", concept: "TERBANG hutan tropis kanopi sapling" } },
  { n: 5, a: 479, b: 547, light: "calm", setup: "inside", name: "Sel jamur menyebar otot",
    camA: [-0.5, 1.68, 4.15], camB: [-0.4, 1.6, 3.2], lookA: [-0.1, 1.4, -0.7], lookB: [-0.08, 1.37, -0.7], fov: 52,
    onetake: { carry: "Sel jamur menyebar otot", inFrame: "Sel jamur menyebar otot", concept: "Sel jamur menyebar otot" } },
  { n: 6, a: 548, b: 593, light: "calm", setup: "inside", name: "Tommy even into brain",
    camA: [1.25, 1.45, 3.85], camB: [1.05, 1.38, 3.55], lookA: [0.05, 1.19, -0.3], lookB: [0.05, 1.17, -0.3], fov: 52,
    onetake: { carry: "Tommy even into brain", inFrame: "Tommy even into brain", concept: "Tommy even into brain" } },
  { n: 7, a: 594, b: 680, light: "calm", setup: "inside", name: "Otak mostly untouched",
    camA: [1.25, 1.45, 3.85], camB: [1.05, 1.38, 3.55], lookA: [0.05, 1.19, -0.3], lookB: [0.05, 1.17, -0.3], fov: 52,
    onetake: { carry: "Otak mostly untouched", inFrame: "Otak mostly untouched", concept: "Otak mostly untouched" } },
  { n: 8, a: 681, b: 817, light: "calm", setup: "forest", name: "Semut pergi wander twitch",
    camA: [0.5, 1.7, 4.1], camB: [0.4, 1.62, 3.4], lookA: [0, 1.4, -0.65], lookB: [0, 1.37, -0.65], fov: 52,
    onetake: { carry: "Semut pergi wander twitch", inFrame: "Semut pergi wander twitch", concept: "Semut pergi wander twitch" } },
  { n: 9, a: 818, b: 899, light: "calm", setup: "forest", name: "Jatuh kanopi panjat sapling",
    camA: [-1.35, 1.95, 4.15], camB: [-1.1, 1.8, 3.8], lookA: [0, 1.42, -0.8], lookB: [0, 1.39, -0.8], fov: 54,
    onetake: { carry: "Jatuh kanopi panjat sapling", inFrame: "Jatuh kanopi panjat sapling", concept: "Jatuh kanopi panjat sapling" } },
  { n: 10, a: 900, b: 972, light: "calm", setup: "grip", name: "25 cm gigit urat daun",
    camA: [0.5, 1.62, 3.95], camB: [0.4, 1.55, 3.3], lookA: [0.05, 1.38, -0.5], lookB: [0.05, 1.35, -0.5], fov: 52,
    onetake: { carry: "25 cm gigit urat daun", inFrame: "25 cm gigit urat daun", concept: "25 cm gigit urat daun" } },
  { n: 11, a: 973, b: 1081, light: "calm", setup: "grip", name: "Death grip rahang terkunci",
    camA: [-0.55, 1.5, 4.05], camB: [-0.45, 1.43, 3.45], lookA: [-0.08, 1.3, -0.45], lookB: [-0.06, 1.27, -0.45], fov: 52,
    onetake: { carry: "Death grip rahang terkunci", inFrame: "Death grip rahang terkunci", concept: "Death grip rahang terkunci" } },
  { n: 12, a: 1082, b: 1192, light: "calm", setup: "grip", name: "Semut mati pegang daun",
    camA: [0.5, 1.58, 4.0], camB: [0.4, 1.51, 3.6], lookA: [0.05, 1.34, -0.5], lookB: [0.05, 1.31, -0.5], fov: 52,
    onetake: { carry: "Semut mati pegang daun", inFrame: "Semut mati pegang daun", concept: "Semut mati pegang daun" } },
  { n: 13, a: 1193, b: 1261, light: "calm", setup: "grip", name: "Tangkai tumbuh hujan spora",
    camA: [1.2, 1.85, 4.0], camB: [1.0, 1.74, 3.65], lookA: [0, 1.45, -0.55], lookB: [0, 1.42, -0.55], fov: 52,
    onetake: { carry: "Tangkai tumbuh hujan spora", inFrame: "Tangkai tumbuh hujan spora", concept: "Tangkai tumbuh hujan spora" } },
  { n: 14, a: 1262, b: 1324, light: "calm", setup: "payoff", name: "Spora kena semut bawah",
    camA: [-0.4, 1.65, 4.2], camB: [-0.3, 1.57, 3.85], lookA: [0, 1.35, -0.7], lookB: [0, 1.32, -0.7], fov: 54,
    onetake: { carry: "Spora kena semut bawah", inFrame: "Spora kena semut bawah", concept: "Spora kena semut bawah" } },
  { n: 15, a: 1325, b: 1408, light: "calm", setup: "forest", name: "Fosil 48 juta tahun",
    camA: [-0.5, 1.55, 4.25], camB: [-0.4, 1.48, 3.9], lookA: [0, 1.32, -0.7], lookB: [0, 1.29, -0.7], fov: 54,
    onetake: { carry: "Fosil 48 juta tahun", inFrame: "Fosil 48 juta tahun", concept: "Fosil 48 juta tahun" } },
  { n: 16, a: 1409, b: 1484, light: "calm", setup: "forest", name: "Tommy ancient Raka",
    camA: [-0.5, 1.55, 4.25], camB: [-0.4, 1.48, 3.9], lookA: [0, 1.32, -0.7], lookB: [0, 1.29, -0.7], fov: 54,
    onetake: { carry: "Tommy ancient Raka", inFrame: "Tommy ancient Raka", concept: "Tommy ancient Raka" } },
  { n: 17, a: 1485, b: 1611, light: "calm", setup: "payoff", name: "Ants not humans",
    camA: [-0.5, 1.52, 4.05], camB: [-0.4, 1.45, 3.75], lookA: [0, 1.28, -0.45], lookB: [0, 1.25, -0.45], fov: 52,
    onetake: { carry: "Ants not humans", inFrame: "Ants not humans", concept: "Ants not humans" } },
  { n: 18, a: 1612, b: 1683, light: "calm", setup: "payoff", name: "PAYOFF zombie fungus CTA suara",
    camA: [0.2, 1.58, 4.25], camB: [0.08, 1.48, 3.8], lookA: [0, 1.3, -0.45], lookB: [0, 1.26, -0.45], fov: 52,
    onetake: { carry: "PAYOFF zombie fungus CTA suara", inFrame: "PAYOFF zombie fungus CTA suara", concept: "PAYOFF zombie fungus CTA suara" } }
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
const TALK_RAKA: [number, number][] = [[2, 80], [163, 228], [397, 476], [596, 678], [820, 898], [1024, 1080], [1195, 1259], [1534, 1610]];
const TALK_TOMMY: [number, number][] = [[84, 159], [321, 392], [550, 592], [764, 815], [975, 1020], [1139, 1191], [1411, 1483], [1487, 1530]];
export const rakaTalking = (f: number): boolean => TALK_RAKA.some(([a, b]) => f >= a && f < b);
export const tommyTalking = (f: number): boolean => TALK_TOMMY.some(([a, b]) => f >= a && f < b);
export const talkAt = (f: number): number => (rakaTalking(f) || tommyTalking(f)) ? rhubarbTalkAt(f) : 0;

// ---- Rhubarb lip-sync (cue -> openness 0/0,5/1); kosong = envelope ----
export const RHUBARB_CUES: [number, number][] = [[0.0,0], [0.47,0.5], [0.61,1], [0.85,0.5], [1.17,0], [1.53,0.5], [1.95,1], [2.41,0], [2.808,0.5], [3.068,0], [3.588,0.5], [3.768,1], [4.048,0.5], [4.408,0], [4.808,0.5], [4.928,1], [5.168,0], [5.448,0.5], [5.668,0], [5.768,0.5], [6.188,1], [6.308,0.5], [6.528,0], [6.808,0.5], [7.188,1], [7.268,0.5], [7.488,0], [7.956,0.5], [8.436,1], [8.916,0], [9.056,0.5], [9.396,0], [9.676,0.5], [10.016,1], [10.336,0], [10.703,0.5], [10.803,0], [11.203,0.5], [11.663,1], [11.923,0.5], [12.223,0], [12.783,0.5], [12.983,0], [13.231,1], [13.431,0.5], [13.771,0], [13.951,0.5], [14.131,1], [14.231,0.5], [14.591,0], [14.751,0.5], [15.091,1], [15.451,0.5], [15.731,0], [16.527,0.5], [16.707,1], [16.887,0.5], [17.127,0], [17.287,0.5], [17.367,1], [17.567,0.5], [17.767,0], [18.345,0.5], [18.585,1], [18.945,0.5], [19.105,0], [19.545,0.5], [19.605,0], [19.882,1], [20.102,0], [20.262,0.5], [20.382,0], [20.802,0.5], [21.022,1], [21.142,0.5], [21.342,0], [21.922,0.5], [22.542,0], [22.765,1], [22.905,0.5], [23.005,0], [23.185,0.5], [23.345,1], [23.645,0], [23.845,0.5], [24.105,0], [24.405,0.5], [24.865,1], [25.105,0], [25.45,0.5], [25.61,0], [26.01,0.5], [26.19,1], [26.67,0.5], [26.99,0], [27.871,0.5], [27.951,1], [28.211,0.5], [28.371,0], [28.451,0.5], [28.711,1], [29.091,0.5], [29.411,0], [29.551,0.5], [29.831,0], [30.074,1], [30.694,0.5], [30.854,0], [31.014,0.5], [31.294,0], [31.414,1], [31.534,0.5], [31.834,0], [31.954,0.5], [32.134,1], [32.314,0], [32.499,0.5], [32.779,0], [33.069,0.5], [33.359,1], [33.519,0.5], [33.799,0], [34.565,0.5], [34.745,1], [34.965,0.5], [35.285,0], [35.505,0.5], [35.585,1], [35.785,0.5], [35.985,0], [36.278,0.5], [36.458,1], [36.698,0.5], [36.938,0], [37.278,0.5], [37.538,1], [37.678,0.5], [37.778,0], [38.158,0.5], [38.438,1], [38.638,0.5], [38.818,0], [39.078,0.5], [39.518,0], [39.834,1], [39.934,0.5], [40.194,0], [40.434,0.5], [40.674,1], [40.744,0.5], [40.814,0], [41.194,0.5], [41.634,1], [41.814,0], [42.125,0.5], [42.305,0], [42.585,0.5], [42.705,1], [42.865,0.5], [43.005,0], [43.225,0.5], [43.465,1], [43.705,0.5], [43.945,0], [44.416,0.5], [44.676,1], [45.056,0.5], [45.256,0], [45.336,0.5], [45.956,1], [46.176,0.5], [46.396,0], [46.636,0.5], [46.796,0], [47.044,1], [47.444,0.5], [47.864,0], [48.204,0.5], [48.344,1], [48.904,0.5], [49.284,0], [49.933,0.5], [50.013,1], [50.093,0.5], [50.333,0], [50.493,0.5], [50.613,1], [50.833,0], [51.138,0.5], [51.338,0], [51.818,0.5], [51.918,1], [52.098,0.5], [52.238,0], [52.358,0.5], [52.518,1], [52.858,0], [53.038,0.5], [53.198,0], [53.806,0.5], [54.106,0], [54.306,1], [54.406,0], [54.526,0.5], [54.566,0], [54.846,0.5], [55.206,1], [55.546,0.5], [55.826,0]];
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
  raka: ["stern","neutral","stern","stern","stern","neutral","stern","stern","neutral","stern","stern","stern","neutral","stern","stern","stern","grin","grin"],
  tommy: ["shock","stern","shock","shock","shock","stern","neutral","shock","stern","shock","shock","shock","stern","shock","shock","shock","grin","grin"],
  phillips: ["neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","smile"],
  nav: ["neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","smile"],
};
export const exprAt = (who: string, f: number): string => EXPR[who][shotAt(f) - 1] ?? "neutral";
export const rakaExpr = (f: number): string => exprAt("raka", f);
export const tommyExpr = (f: number): string => exprAt("tommy", f);
export const SHOT_DURATIONS = SHOTS.map((s) => s.b - s.a + 1);
export const CARRY = SHOTS.map((s) => s.onetake.carry);
