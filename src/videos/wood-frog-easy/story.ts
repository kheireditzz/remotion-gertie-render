// Video 142 wood frog membeku 65-70% air tubuh es di luar sel (bukan 100%).
// Setup forest/cell/heart/payoff hutan salju koheren, shot terbang S4. Dissolve 10f.
// Hook frame 0: katak beku berkristal es + duo musim dingin besar.
// File di-generate gen-story.py — edit shot di gen-story.py lalu jalankan ulang.
export const FPS = 30;
export const TOTAL = 1792;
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
  10: [{ who: "raka", action: "point", pos: [-0.4, 0, 0.52] }, { who: "tommy", action: "idle", pos: [0.42, 0, 0.44] }],
  11: [{ who: "raka", action: "point", pos: [-0.406, 0, 0.48] }, { who: "tommy", action: "idle", pos: [0.43, 0, 0.42] }],
  12: [{ who: "tommy", action: "point", pos: [-0.4, 0, 0.55] }, { who: "raka", action: "cross", pos: [0.41, 0, 0.45] }],
  13: [{ who: "raka", action: "point", pos: [-0.408, 0, 0.45] }, { who: "tommy", action: "shock", pos: [0.44, 0, 0.4] }],
  14: [{ who: "tommy", action: "shock", pos: [-0.4, 0, 0.55] }, { who: "raka", action: "idle", pos: [0.41, 0, 0.45] }],
  15: [{ who: "raka", action: "point", pos: [-0.405, 0, 0.5] }, { who: "tommy", action: "wave", pos: [0.42, 0, 0.43] }],
  16: [{ who: "tommy", action: "point", pos: [-0.54, 0, 0.52] }, { who: "raka", action: "wave", pos: [0.41, 0, 0.5] }],
  17: [{ who: "tommy", action: "point", pos: [-0.54, 0, 0.52] }, { who: "raka", action: "wave", pos: [0.41, 0, 0.5] }],
  18: [{ who: "tommy", action: "point", pos: [-0.54, 0, 0.52] }, { who: "raka", action: "wave", pos: [0.41, 0, 0.5] }]
};
export const castFor = (id: number): (CastMember & { rotY: number })[] =>
  (CAST[id] ?? []).map((m) => { charDef(m.who); return { ...m, rotY: 0 }; });

export type ShotDef = {
  n: number; a: number; b: number; light: "calm" | "calm" | "silver" | "calm" | "night";
  setup: "forest" | "cell" | "heart" | "payoff"; name: string;
  camA: V3; camB: V3; lookA: V3; lookB: V3; fov: number;
  onetake: { carry: string; inFrame: string; concept: string };
};
export const SHOTS: ShotDef[] = [
  { n: 1, a: 0, b: 87, light: "calm", setup: "forest", name: "HOOK katak beku berkristal es besar, duo besar",
    camA: [0.12, 1.35, 3.15], camB: [0.05, 1.3, 2.95], lookA: [0, 1.05, -0.55], lookB: [0, 1.02, -0.55], fov: 52,
    onetake: { carry: "HOOK katak beku berkristal es besar, duo besar", inFrame: "HOOK katak beku berkristal es besar, duo besar", concept: "HOOK katak beku berkristal es besar, duo besar" } },
  { n: 2, a: 88, b: 162, light: "calm", setup: "forest", name: "Tommy: frozen means dead, proof",
    camA: [-0.55, 1.35, 4.02], camB: [-0.45, 1.3, 3.72], lookA: [-0.05, 1.15, -0.4], lookB: [-0.05, 1.12, -0.4], fov: 52,
    onetake: { carry: "Tommy: frozen means dead, proof", inFrame: "Tommy: frozen means dead, proof", concept: "Tommy: frozen means dead, proof" } },
  { n: 3, a: 163, b: 247, light: "calm", setup: "cell", name: "Because: es di luar sel cutaway",
    camA: [0.55, 1.55, 3.77], camB: [0.42, 1.48, 2.9], lookA: [0, 1.25, -0.7], lookB: [0, 1.22, -0.7], fov: 50,
    onetake: { carry: "Because: es di luar sel cutaway", inFrame: "Because: es di luar sel cutaway", concept: "Because: es di luar sel cutaway" } },
  { n: 4, a: 248, b: 497, light: "calm", setup: "forest", name: "TERBANG hutan salju Alaska, daun+salju",
    camA: [-1.7, 1.95, 4.7], camB: [1.7, 1.8, 4.35], lookA: [-0.9, 1.3, -1.2], lookB: [0.9, 1.25, -1.2], fov: 56,
    onetake: { carry: "TERBANG hutan salju Alaska, daun+salju", inFrame: "TERBANG hutan salju Alaska, daun+salju", concept: "TERBANG hutan salju Alaska, daun+salju" } },
  { n: 5, a: 498, b: 591, light: "calm", setup: "cell", name: "Air keluar sel membeku di antara sel",
    camA: [-0.5, 1.6, 4.12], camB: [-0.4, 1.52, 3.82], lookA: [-0.1, 1.3, -0.8], lookB: [-0.08, 1.27, -0.8], fov: 52,
    onetake: { carry: "Air keluar sel membeku di antara sel", inFrame: "Air keluar sel membeku di antara sel", concept: "Air keluar sel membeku di antara sel" } },
  { n: 6, a: 592, b: 670, light: "calm", setup: "forest", name: "Tommy: deadly?",
    camA: [0.55, 1.3, 4.02], camB: [0.45, 1.25, 3.74], lookA: [0.05, 1.12, -0.4], lookB: [0.05, 1.1, -0.4], fov: 52,
    onetake: { carry: "Tommy: deadly?", inFrame: "Tommy: deadly?", concept: "Tommy: deadly?" } },
  { n: 7, a: 671, b: 759, light: "calm", setup: "cell", name: "Hati banjir glukosa antifreeze",
    camA: [-0.45, 1.5, 3.82], camB: [-0.35, 1.44, 2.95], lookA: [-0.05, 1.22, -0.65], lookB: [-0.05, 1.2, -0.65], fov: 50,
    onetake: { carry: "Hati banjir glukosa antifreeze", inFrame: "Hati banjir glukosa antifreeze", concept: "Hati banjir glukosa antifreeze" } },
  { n: 8, a: 760, b: 837, light: "calm", setup: "cell", name: "Sel menyusut aman tidak pecah",
    camA: [0.5, 1.62, 3.67], camB: [0.4, 1.55, 2.82], lookA: [0, 1.3, -0.75], lookB: [0, 1.27, -0.75], fov: 50,
    onetake: { carry: "Sel menyusut aman tidak pecah", inFrame: "Sel menyusut aman tidak pecah", concept: "Sel menyusut aman tidak pecah" } },
  { n: 9, a: 838, b: 916, light: "calm", setup: "forest", name: "Tommy: es di luar sel aman?",
    camA: [-0.55, 1.32, 4.02], camB: [-0.45, 1.27, 3.74], lookA: [-0.05, 1.12, -0.4], lookB: [-0.05, 1.1, -0.4], fov: 52,
    onetake: { carry: "Tommy: es di luar sel aman?", inFrame: "Tommy: es di luar sel aman?", concept: "Tommy: es di luar sel aman?" } },
  { n: 10, a: 917, b: 1021, light: "calm", setup: "forest", name: "Papan 65-70% air tubuh es",
    camA: [-0.55, 1.45, 4.07], camB: [-0.45, 1.38, 3.77], lookA: [-0.1, 1.18, -0.6], lookB: [-0.08, 1.15, -0.6], fov: 52,
    onetake: { carry: "Papan 65-70% air tubuh es", inFrame: "Papan 65-70% air tubuh es", concept: "Papan 65-70% air tubuh es" } },
  { n: 11, a: 1022, b: 1107, light: "calm", setup: "forest", name: "Es sekitar organ dan mata",
    camA: [0.5, 1.55, 3.97], camB: [0.4, 1.48, 3.7], lookA: [0.1, 1.28, -0.8], lookB: [0.08, 1.25, -0.8], fov: 52,
    onetake: { carry: "Es sekitar organ dan mata", inFrame: "Es sekitar organ dan mata", concept: "Es sekitar organ dan mata" } },
  { n: 12, a: 1108, b: 1239, light: "calm", setup: "heart", name: "Jantung berhenti, napas berhenti",
    camA: [-0.55, 1.32, 4.02], camB: [-0.45, 1.27, 3.74], lookA: [-0.05, 1.12, -0.4], lookB: [-0.05, 1.1, -0.4], fov: 52,
    onetake: { carry: "Jantung berhenti, napas berhenti", inFrame: "Jantung berhenti, napas berhenti", concept: "Jantung berhenti, napas berhenti" } },
  { n: 13, a: 1240, b: 1321, light: "calm", setup: "forest", name: "Bulan-bulan beku tanpa tanda hidup",
    camA: [-0.4, 1.75, 4.32], camB: [-0.3, 1.66, 4.02], lookA: [0, 1.35, -0.9], lookB: [0, 1.32, -0.9], fov: 54,
    onetake: { carry: "Bulan-bulan beku tanpa tanda hidup", inFrame: "Bulan-bulan beku tanpa tanda hidup", concept: "Bulan-bulan beku tanpa tanda hidup" } },
  { n: 14, a: 1322, b: 1391, light: "calm", setup: "forest", name: "Tommy: spring wakes up?",
    camA: [-0.5, 1.38, 4.02], camB: [-0.4, 1.32, 3.74], lookA: [-0.05, 1.15, -0.5], lookB: [-0.05, 1.12, -0.5], fov: 52,
    onetake: { carry: "Tommy: spring wakes up?", inFrame: "Tommy: spring wakes up?", concept: "Tommy: spring wakes up?" } },
  { n: 15, a: 1392, b: 1478, light: "calm", setup: "heart", name: "Es mencair jantung restart",
    camA: [0.5, 1.5, 3.97], camB: [0.4, 1.43, 3.7], lookA: [0.05, 1.24, -0.65], lookB: [0.05, 1.21, -0.65], fov: 52,
    onetake: { carry: "Es mencair jantung restart", inFrame: "Es mencair jantung restart", concept: "Es mencair jantung restart" } },
  { n: 16, a: 1479, b: 1571, light: "calm", setup: "payoff", name: "Katak mencair melompat ke kolam",
    camA: [0.2, 1.5, 4.17], camB: [0.08, 1.4, 3.72], lookA: [0, 1.2, -0.55], lookB: [0, 1.16, -0.55], fov: 52,
    onetake: { carry: "Katak mencair melompat ke kolam", inFrame: "Katak mencair melompat ke kolam", concept: "Katak mencair melompat ke kolam" } },
  { n: 17, a: 1572, b: 1712, light: "calm", setup: "payoff", name: "Callback es di luar glukosa jaga sel",
    camA: [0.2, 1.5, 4.17], camB: [0.08, 1.4, 3.72], lookA: [0, 1.2, -0.55], lookB: [0, 1.16, -0.55], fov: 52,
    onetake: { carry: "Callback es di luar glukosa jaga sel", inFrame: "Callback es di luar glukosa jaga sel", concept: "Callback es di luar glukosa jaga sel" } },
  { n: 18, a: 1713, b: 1791, light: "calm", setup: "payoff", name: "PAYOFF lompat + CTA suara",
    camA: [0.2, 1.5, 4.17], camB: [0.08, 1.4, 3.72], lookA: [0, 1.2, -0.55], lookB: [0, 1.16, -0.55], fov: 52,
    onetake: { carry: "PAYOFF lompat + CTA suara", inFrame: "PAYOFF lompat + CTA suara", concept: "PAYOFF lompat + CTA suara" } }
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
const TALK_RAKA: [number, number][] = [[2, 86], [166, 246], [425, 496], [673, 758], [919, 1020], [1162, 1238], [1394, 1476], [1625, 1711]];
const TALK_TOMMY: [number, number][] = [[90, 161], [359, 420], [594, 669], [840, 915], [1110, 1157], [1324, 1390], [1575, 1620]];
export const rakaTalking = (f: number): boolean => TALK_RAKA.some(([a, b]) => f >= a && f < b);
export const tommyTalking = (f: number): boolean => TALK_TOMMY.some(([a, b]) => f >= a && f < b);
export const talkAt = (f: number): number => (rakaTalking(f) || tommyTalking(f)) ? rhubarbTalkAt(f) : 0;

// ---- Rhubarb lip-sync (cue -> openness 0/0,5/1); kosong = envelope ----
export const RHUBARB_CUES: [number, number][] = [[0.0,0], [0.47,0.5], [0.59,1], [0.85,0.5], [1.29,0], [1.81,0.5], [1.97,1], [2.31,0.5], [2.51,0], [3.013,0.5], [3.313,0], [3.533,1], [3.733,0.5], [4.053,0], [4.313,0.5], [4.613,0], [4.853,1], [4.993,0.5], [5.113,0], [5.521,0.5], [5.721,1], [5.981,0.5], [6.081,0], [6.181,0.5], [6.341,1], [6.561,0.5], [6.761,0], [6.921,0.5], [7.201,1], [7.661,0.5], [7.811,0], [8.344,0.5], [8.504,1], [8.644,0.5], [8.804,0], [9.244,0.5], [9.324,1], [9.684,0.5], [9.944,0], [10.204,0.5], [10.464,1], [11.064,0.5], [11.344,0], [11.955,0.5], [12.115,1], [12.375,0.5], [12.635,0], [12.935,0.5], [13.235,1], [13.595,0.5], [13.855,0], [14.283,0.5], [14.483,1], [14.663,0.5], [14.883,0], [15.143,0.5], [15.383,1], [15.683,0.5], [15.843,0], [15.963,0.5], [16.203,0], [16.323,1], [16.423,0], [16.681,0.5], [16.861,0], [17.141,0.5], [17.401,0], [17.661,1], [17.861,0.5], [18.081,0], [18.241,0.5], [18.401,1], [18.801,0.5], [19.141,0], [19.421,0.5], [19.601,0], [19.811,1], [20.011,0.5], [20.271,0], [20.911,0.5], [20.991,1], [21.231,0.5], [21.511,0], [21.831,0.5], [22.151,0], [22.437,1], [22.577,0.5], [22.797,0], [23.097,0.5], [23.277,1], [23.437,0.5], [23.577,0], [23.727,0.5], [23.877,0], [24.177,1], [24.677,0.5], [25.237,0], [25.573,0.5], [25.813,1], [26.093,0.5], [26.253,0], [26.613,0.5], [26.713,1], [26.953,0.5], [27.193,0], [27.473,0.5], [27.593,1], [27.773,0], [28.006,0.5], [28.166,0], [28.466,0.5], [28.646,1], [28.766,0.5], [29.146,0], [29.486,0.5], [29.586,1], [29.826,0.5], [30.206,0], [30.647,0.5], [30.887,1], [31.167,0], [31.427,0.5], [31.514,0], [31.6,0.5], [31.687,1], [32.387,0.5], [32.747,0], [32.847,0.5], [33.027,1], [33.227,0.5], [33.487,0], [34.155,0.5], [34.355,1], [34.495,0.5], [34.835,0], [35.075,0.5], [35.215,1], [35.455,0], [35.815,0.5], [35.955,0], [36.315,0.5], [36.495,1], [36.695,0], [37.016,0.5], [37.236,0], [37.416,0.5], [37.656,1], [38.036,0], [38.276,0.5], [38.476,0], [38.891,0.5], [38.991,1], [39.211,0.5], [39.431,0], [39.891,0.5], [40.151,1], [40.391,0], [40.591,0.5], [40.731,0], [41.031,0.5], [41.171,0], [41.419,1], [41.539,0.5], [41.799,0], [41.959,0.5], [42.239,0], [42.419,1], [42.499,0.5], [42.759,0], [42.959,0.5], [43.219,1], [43.539,0.5], [43.759,0], [43.879,0.5], [43.959,0], [44.143,1], [44.323,0.5], [44.703,0], [45.023,0.5], [45.383,1], [45.623,0.5], [45.743,0], [46.023,0.5], [46.243,0], [46.467,1], [46.547,0.5], [46.727,0], [47.207,0.5], [47.287,1], [47.467,0.5], [47.947,0], [48.247,0.5], [48.527,1], [48.807,0.5], [49.087,0], [49.603,0.5], [49.823,1], [50.143,0.5], [50.263,0], [50.863,0.5], [50.963,1], [51.263,0.5], [51.483,0], [51.743,0.5], [51.983,1], [52.223,0], [52.488,0.5], [52.628,0], [52.888,0.5], [53.068,1], [53.408,0.5], [53.668,0], [53.828,0.5], [53.948,0], [54.16,1], [54.34,0.5], [54.56,0], [54.82,0.5], [54.98,1], [55.2,0.5], [55.62,0], [56.1,0.5], [56.44,1], [56.8,0.5], [56.96,0], [57.669,0.5], [57.769,1], [57.909,0.5], [58.129,0], [58.429,0.5], [58.629,1], [58.989,0], [59.189,0.5], [59.289,0], [59.469,0.5], [59.609,0]];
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
  raka: ["stern","neutral","stern","stern","stern","neutral","stern","stern","stern","stern","smile","stern","stern","neutral","stern","smile","neutral","grin",],
  tommy: ["shock","stern","shock","shock","shock","stern","neutral","shock","stern","shock","neutral","neutral","neutral","stern","neutral","shock","shock","grin",],
  phillips: ["neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral",],
  nav: ["neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","stern","neutral","neutral","neutral","neutral","neutral","neutral",],
};
export const exprAt = (who: string, f: number): string => EXPR[who][shotAt(f) - 1] ?? "neutral";
export const rakaExpr = (f: number): string => exprAt("raka", f);
export const tommyExpr = (f: number): string => exprAt("tommy", f);
export const SHOT_DURATIONS = SHOTS.map((s) => s.b - s.a + 1);
export const CARRY = SHOTS.map((s) => s.onetake.carry);
