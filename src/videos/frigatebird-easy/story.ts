// Video 155 frigatebird tidur rata-rata ~42 mnt/hari saat terbang, separuh otak sering, kadang dua-duanya.
// Setup sky/sea/brain/payoff satu langit Galapagos koheren, shot terbang S4. Dissolve 10f.
// Hook frame 0: frigatebird raksasa foreground + papan SLEEPS WHILE FLYING, duo besar di tebing.
// File di-generate gen-story.py — edit shot di gen-story.py lalu jalankan ulang.
export const FPS = 30;
export const TOTAL = 1763;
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
  setup: "sky" | "sea" | "brain" | "payoff"; name: string;
  camA: V3; camB: V3; lookA: V3; lookB: V3; fov: number;
  onetake: { carry: string; inFrame: string; concept: string };
};
export const SHOTS: ShotDef[] = [
  { n: 1, a: 0, b: 64, light: "calm", setup: "sky", name: "HOOK burung raksasa papan SLEEPS WHILE FLYING duo besar",
    camA: [0.15, 1.45, 3.97], camB: [0.05, 1.38, 3.67], lookA: [0, 1.18, -0.55], lookB: [0, 1.15, -0.55], fov: 52,
    onetake: { carry: "HOOK burung raksasa papan SLEEPS WHILE FLYING duo besar", inFrame: "HOOK burung raksasa papan SLEEPS WHILE FLYING duo besar", concept: "HOOK burung raksasa papan SLEEPS WHILE FLYING duo besar" } },
  { n: 2, a: 65, b: 142, light: "calm", setup: "sky", name: "Tommy nap mid-air proof",
    camA: [-0.55, 1.35, 4.02], camB: [-0.45, 1.3, 3.72], lookA: [-0.05, 1.15, -0.4], lookB: [-0.05, 1.12, -0.4], fov: 52,
    onetake: { carry: "Tommy nap mid-air proof", inFrame: "Tommy nap mid-air proof", concept: "Tommy nap mid-air proof" } },
  { n: 3, a: 143, b: 208, light: "calm", setup: "brain", name: "Because separuh otak tidur cutaway",
    camA: [0.55, 1.55, 3.77], camB: [0.42, 1.48, 2.9], lookA: [0, 1.25, -0.7], lookB: [0, 1.22, -0.7], fov: 50,
    onetake: { carry: "Because separuh otak tidur cutaway", inFrame: "Because separuh otak tidur cutaway", concept: "Because separuh otak tidur cutaway" } },
  { n: 4, a: 209, b: 451, light: "calm", setup: "sea", name: "TERBANG Galapagos pulau laut kumulus",
    camA: [-1.7, 1.95, 4.7], camB: [1.7, 1.8, 4.35], lookA: [-0.9, 1.3, -1.2], lookB: [0.9, 1.25, -1.2], fov: 56,
    onetake: { carry: "TERBANG Galapagos pulau laut kumulus", inFrame: "TERBANG Galapagos pulau laut kumulus", concept: "TERBANG Galapagos pulau laut kumulus" } },
  { n: 5, a: 452, b: 529, light: "calm", setup: "sea", name: "Airborne 2+ bulan kalender",
    camA: [-0.5, 1.6, 4.12], camB: [-0.4, 1.52, 3.82], lookA: [-0.1, 1.3, -0.8], lookB: [-0.08, 1.27, -0.8], fov: 52,
    onetake: { carry: "Airborne 2+ bulan kalender", inFrame: "Airborne 2+ bulan kalender", concept: "Airborne 2+ bulan kalender" } },
  { n: 6, a: 530, b: 615, light: "calm", setup: "sky", name: "Tommy fridge tired",
    camA: [0.55, 1.3, 4.02], camB: [0.45, 1.25, 3.74], lookA: [0.05, 1.12, -0.4], lookB: [0.05, 1.1, -0.4], fov: 52,
    onetake: { carry: "Tommy fridge tired", inFrame: "Tommy fridge tired", concept: "Tommy fridge tired" } },
  { n: 7, a: 616, b: 712, light: "calm", setup: "brain", name: "Recorder EEG otak",
    camA: [-0.45, 1.5, 3.82], camB: [-0.35, 1.44, 2.95], lookA: [-0.05, 1.22, -0.65], lookB: [-0.05, 1.2, -0.65], fov: 50,
    onetake: { carry: "Recorder EEG otak", inFrame: "Recorder EEG otak", concept: "Recorder EEG otak" } },
  { n: 8, a: 713, b: 780, light: "calm", setup: "sky", name: "Burst detik-detik",
    camA: [0.5, 1.62, 3.67], camB: [0.4, 1.55, 2.82], lookA: [0, 1.3, -0.75], lookB: [0, 1.27, -0.75], fov: 50,
    onetake: { carry: "Burst detik-detik", inFrame: "Burst detik-detik", concept: "Burst detik-detik" } },
  { n: 9, a: 781, b: 941, light: "calm", setup: "brain", name: "Blinking 42 menit",
    camA: [-0.55, 1.32, 4.02], camB: [-0.45, 1.27, 3.74], lookA: [-0.05, 1.12, -0.4], lookB: [-0.05, 1.1, -0.4], fov: 52,
    onetake: { carry: "Blinking 42 menit", inFrame: "Blinking 42 menit", concept: "Blinking 42 menit" } },
  { n: 10, a: 942, b: 1024, light: "calm", setup: "brain", name: "Satu belahan mengawasi",
    camA: [-0.5, 1.58, 3.92], camB: [-0.4, 1.5, 3.64], lookA: [-0.05, 1.28, -0.7], lookB: [-0.05, 1.25, -0.7], fov: 52,
    onetake: { carry: "Satu belahan mengawasi", inFrame: "Satu belahan mengawasi", concept: "Satu belahan mengawasi" } },
  { n: 11, a: 1025, b: 1092, light: "calm", setup: "sky", name: "One eye duty",
    camA: [0.55, 1.35, 4.02], camB: [0.45, 1.3, 3.74], lookA: [0.05, 1.15, -0.4], lookB: [0.05, 1.12, -0.4], fov: 52,
    onetake: { carry: "One eye duty", inFrame: "One eye duty", concept: "One eye duty" } },
  { n: 12, a: 1093, b: 1181, light: "calm", setup: "sea", name: "Lingkaran thermal naik",
    camA: [-0.55, 1.45, 4.07], camB: [-0.45, 1.38, 3.77], lookA: [-0.1, 1.18, -0.6], lookB: [-0.08, 1.15, -0.6], fov: 52,
    onetake: { carry: "Lingkaran thermal naik", inFrame: "Lingkaran thermal naik", concept: "Lingkaran thermal naik" } },
  { n: 13, a: 1182, b: 1260, light: "calm", setup: "sky", name: "12 jam di darat sarang",
    camA: [0.5, 1.55, 3.97], camB: [0.4, 1.48, 3.7], lookA: [0.1, 1.28, -0.8], lookB: [0.08, 1.25, -0.8], fov: 52,
    onetake: { carry: "12 jam di darat sarang", inFrame: "12 jam di darat sarang", concept: "12 jam di darat sarang" } },
  { n: 14, a: 1261, b: 1329, light: "calm", setup: "sky", name: "Flying steals sleep",
    camA: [-0.55, 1.32, 4.02], camB: [-0.45, 1.27, 3.74], lookA: [-0.05, 1.12, -0.4], lookB: [-0.05, 1.1, -0.4], fov: 52,
    onetake: { carry: "Flying steals sleep", inFrame: "Flying steals sleep", concept: "Flying steals sleep" } },
  { n: 15, a: 1330, b: 1422, light: "calm", setup: "sea", name: "Short naps aloft",
    camA: [0.5, 1.4, 4.02], camB: [0.4, 1.34, 3.74], lookA: [0, 1.16, -0.5], lookB: [0, 1.13, -0.5], fov: 52,
    onetake: { carry: "Short naps aloft", inFrame: "Short naps aloft", concept: "Short naps aloft" } },
  { n: 16, a: 1423, b: 1504, light: "calm", setup: "brain", name: "Both halves soaring",
    camA: [-0.4, 1.75, 4.32], camB: [-0.3, 1.66, 4.02], lookA: [0, 1.35, -0.9], lookB: [0, 1.32, -0.9], fov: 54,
    onetake: { carry: "Both halves soaring", inFrame: "Both halves soaring", concept: "Both halves soaring" } },
  { n: 17, a: 1505, b: 1607, light: "calm", setup: "sky", name: "Never landing incredible",
    camA: [-0.5, 1.38, 4.02], camB: [-0.4, 1.32, 3.74], lookA: [-0.05, 1.15, -0.5], lookB: [-0.05, 1.12, -0.5], fov: 52,
    onetake: { carry: "Never landing incredible", inFrame: "Never landing incredible", concept: "Never landing incredible" } },
  { n: 18, a: 1608, b: 1685, light: "calm", setup: "payoff", name: "Half-asleep half-awake payoff",
    camA: [0.5, 1.5, 3.97], camB: [0.4, 1.43, 3.7], lookA: [0.05, 1.24, -0.65], lookB: [0.05, 1.21, -0.65], fov: 52,
    onetake: { carry: "Half-asleep half-awake payoff", inFrame: "Half-asleep half-awake payoff", concept: "Half-asleep half-awake payoff" } },
  { n: 19, a: 1686, b: 1762, light: "calm", setup: "payoff", name: "PAYOFF burung kembali CTA suara",
    camA: [0.2, 1.5, 4.17], camB: [0.08, 1.4, 3.72], lookA: [0, 1.2, -0.55], lookB: [0, 1.16, -0.55], fov: 52,
    onetake: { carry: "PAYOFF burung kembali CTA suara", inFrame: "PAYOFF burung kembali CTA suara", concept: "PAYOFF burung kembali CTA suara" } }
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
const TALK_RAKA: [number, number][] = [[2, 62], [145, 206], [374, 450], [618, 711], [863, 940], [1095, 1180], [1332, 1421], [1610, 1684]];
const TALK_TOMMY: [number, number][] = [[67, 140], [308, 370], [533, 614], [784, 858], [1027, 1091], [1263, 1328], [1508, 1605]];
export const rakaTalking = (f: number): boolean => TALK_RAKA.some(([a, b]) => f >= a && f < b);
export const tommyTalking = (f: number): boolean => TALK_TOMMY.some(([a, b]) => f >= a && f < b);
export const talkAt = (f: number): number => (rakaTalking(f) || tommyTalking(f)) ? rhubarbTalkAt(f) : 0;

// ---- Rhubarb lip-sync (cue -> openness 0/0,5/1); kosong = envelope ----
export const RHUBARB_CUES: [number, number][] = [[0.0,0], [0.43,0.5], [0.59,1], [0.81,0.5], [1.21,0], [1.45,0.5], [1.55,1], [1.63,0.5], [1.93,0], [2.688,0.5], [2.908,1], [3.208,0.5], [3.488,0], [3.668,0.5], [3.988,0], [4.208,1], [4.348,0.5], [4.428,0], [4.833,0.5], [5.033,1], [5.273,0.5], [5.413,0], [5.573,0.5], [5.893,1], [6.193,0.5], [6.313,0], [6.433,0.5], [6.633,1], [6.853,0], [7.026,0.5], [7.186,0], [7.346,0.5], [7.566,1], [8.046,0], [8.226,0.5], [8.426,0], [8.686,0.5], [9.226,1], [9.426,0.5], [9.666,0], [10.264,0.5], [10.384,1], [10.704,0.5], [10.904,0], [11.084,0.5], [11.384,0], [11.604,1], [11.704,0.5], [11.844,0], [11.964,0.5], [12.124,0], [12.467,1], [12.747,0.5], [13.007,0], [13.387,0.5], [13.627,1], [13.807,0.5], [14.107,0], [14.387,0.5], [14.507,1], [14.707,0.5], [14.807,0], [15.149,0.5], [15.249,1], [15.329,0.5], [15.469,0], [15.689,0.5], [15.909,1], [16.209,0], [16.369,0.5], [16.569,0], [16.869,0.5], [16.989,1], [17.229,0.5], [17.409,0], [17.954,0.5], [18.074,1], [18.294,0.5], [18.574,0], [18.954,0.5], [19.054,1], [19.274,0.5], [19.534,0], [19.694,0.5], [19.794,1], [20.014,0.5], [20.354,0], [20.942,0.5], [21.202,1], [21.502,0.5], [21.882,0], [22.162,0.5], [22.642,1], [22.742,0.5], [23.062,0], [23.846,0.5], [24.006,1], [24.186,0.5], [24.286,0], [24.526,0.5], [24.886,0], [24.966,1], [25.146,0.5], [25.386,0], [25.646,0.5], [25.906,0], [26.121,1], [26.761,0.5], [27.141,0], [27.421,0.5], [27.601,1], [27.721,0.5], [28.141,0], [28.751,0.5], [29.031,0], [29.251,1], [29.431,0.5], [29.651,0], [30.051,0.5], [30.171,1], [30.731,0.5], [30.871,0], [31.011,0.5], [31.211,0], [31.477,1], [31.737,0.5], [32.137,0], [32.377,0.5], [32.597,1], [32.957,0.5], [33.057,0], [33.357,0.5], [33.537,1], [33.857,0.5], [33.997,0], [34.667,0.5], [34.787,1], [34.927,0.5], [35.067,0], [35.327,0.5], [35.707,1], [35.947,0.5], [36.107,0], [36.512,0.5], [36.772,1], [37.032,0], [37.272,0.5], [37.332,0], [37.592,0.5], [37.972,1], [38.172,0.5], [38.532,0], [38.952,0.5], [39.212,0], [39.48,1], [39.62,0.5], [39.9,0], [40.16,0.5], [40.36,1], [40.56,0.5], [40.76,0], [41.16,0.5], [41.35,1], [41.54,0.5], [41.88,0], [42.492,0.5], [42.732,1], [43.152,0.5], [43.352,0], [43.712,0.5], [43.832,1], [43.952,0.5], [44.152,0], [44.903,0.5], [45.043,1], [45.323,0.5], [45.463,0], [45.683,0.5], [45.963,1], [46.383,0.5], [46.683,0], [47.143,0.5], [47.223,0], [47.509,1], [47.809,0.5], [48.129,0], [48.349,0.5], [48.509,1], [48.769,0], [48.949,0.5], [49.069,0], [49.349,0.5], [49.549,1], [49.769,0.5], [50.069,0], [50.935,0.5], [51.235,0], [51.395,1], [51.535,0.5], [51.855,0], [52.255,0.5], [52.395,1], [52.975,0.5], [53.355,0], [54.286,0.5], [54.686,0], [54.886,1], [54.886,0.5], [55.266,0], [55.546,0.5], [55.806,0], [55.866,1], [55.966,0], [56.278,0.5], [56.578,0], [56.898,0.5], [57.058,1], [57.358,0], [57.578,0.5], [57.678,0], [57.898,0.5], [58.098,1], [58.378,0.5], [58.618,0]];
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
