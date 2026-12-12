// Video 149 axolotl regrow kaki/jantung/bagian otak tanpa bekas luka (bukan otak utuh, manusia terbatas).
// Setup canal/regrow/organs/payoff satu kanal Xochimilco koheren, shot terbang S4. Dissolve 10f.
// Hook frame 0: axolotl pink besar + tunas kaki + papan REGROWS BRAIN, duo besar.
// File di-generate gen-story.py — edit shot di gen-story.py lalu jalankan ulang.
export const FPS = 30;
export const TOTAL = 1752;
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
  setup: "canal" | "regrow" | "organs" | "payoff"; name: string;
  camA: V3; camB: V3; lookA: V3; lookB: V3; fov: number;
  onetake: { carry: string; inFrame: string; concept: string };
};
export const SHOTS: ShotDef[] = [
  { n: 1, a: 0, b: 90, light: "calm", setup: "canal", name: "HOOK axolotl tunas kaki duo besar",
    camA: [0.15, 1.45, 3.97], camB: [0.05, 1.38, 3.67], lookA: [0, 1.18, -0.55], lookB: [0, 1.15, -0.55], fov: 52,
    onetake: { carry: "HOOK axolotl tunas kaki duo besar", inFrame: "HOOK axolotl tunas kaki duo besar", concept: "HOOK axolotl tunas kaki duo besar" } },
  { n: 2, a: 91, b: 172, light: "calm", setup: "canal", name: "Tommy nobody regrows brain proof",
    camA: [-0.55, 1.35, 4.02], camB: [-0.45, 1.3, 3.72], lookA: [-0.05, 1.15, -0.4], lookB: [-0.05, 1.12, -0.4], fov: 52,
    onetake: { carry: "Tommy nobody regrows brain proof", inFrame: "Tommy nobody regrows brain proof", concept: "Tommy nobody regrows brain proof" } },
  { n: 3, a: 173, b: 263, light: "calm", setup: "regrow", name: "Because blastema no scars cutaway",
    camA: [0.55, 1.55, 3.77], camB: [0.42, 1.48, 2.9], lookA: [0, 1.25, -0.7], lookB: [0, 1.22, -0.7], fov: 50,
    onetake: { carry: "Because blastema no scars cutaway", inFrame: "Because blastema no scars cutaway", concept: "Because blastema no scars cutaway" } },
  { n: 4, a: 264, b: 541, light: "calm", setup: "canal", name: "TERBANG kanal Xochimilco trajinera chinampa",
    camA: [-1.7, 1.95, 4.7], camB: [1.7, 1.8, 4.35], lookA: [-0.9, 1.3, -1.2], lookB: [0.9, 1.25, -1.2], fov: 56,
    onetake: { carry: "TERBANG kanal Xochimilco trajinera chinampa", inFrame: "TERBANG kanal Xochimilco trajinera chinampa", concept: "TERBANG kanal Xochimilco trajinera chinampa" } },
  { n: 5, a: 542, b: 613, light: "calm", setup: "regrow", name: "Tunas kaki tumbuh timelapse",
    camA: [-0.5, 1.6, 4.12], camB: [-0.4, 1.52, 3.82], lookA: [-0.1, 1.3, -0.8], lookB: [-0.08, 1.27, -0.8], fov: 52,
    onetake: { carry: "Tunas kaki tumbuh timelapse", inFrame: "Tunas kaki tumbuh timelapse", concept: "Tunas kaki tumbuh timelapse" } },
  { n: 6, a: 614, b: 674, light: "calm", setup: "canal", name: "Tommy whole leg bones toes",
    camA: [0.55, 1.3, 4.02], camB: [0.45, 1.25, 3.74], lookA: [0.05, 1.12, -0.4], lookB: [0.05, 1.1, -0.4], fov: 52,
    onetake: { carry: "Tommy whole leg bones toes", inFrame: "Tommy whole leg bones toes", concept: "Tommy whole leg bones toes" } },
  { n: 7, a: 675, b: 764, light: "calm", setup: "regrow", name: "Blastema gugus sel pola",
    camA: [-0.45, 1.5, 3.82], camB: [-0.35, 1.44, 2.95], lookA: [-0.05, 1.22, -0.65], lookB: [-0.05, 1.2, -0.65], fov: 50,
    onetake: { carry: "Blastema gugus sel pola", inFrame: "Blastema gugus sel pola", concept: "Blastema gugus sel pola" } },
  { n: 8, a: 765, b: 839, light: "calm", setup: "regrow", name: "Ekor rahang sumsum tulang belakang",
    camA: [0.5, 1.62, 3.67], camB: [0.4, 1.55, 2.82], lookA: [0, 1.3, -0.75], lookB: [0, 1.27, -0.75], fov: 50,
    onetake: { carry: "Ekor rahang sumsum tulang belakang", inFrame: "Ekor rahang sumsum tulang belakang", concept: "Ekor rahang sumsum tulang belakang" } },
  { n: 9, a: 840, b: 986, light: "calm", setup: "organs", name: "Jantung otak bagian regenerasi",
    camA: [-0.55, 1.32, 4.02], camB: [-0.45, 1.27, 3.74], lookA: [-0.05, 1.12, -0.4], lookB: [-0.05, 1.1, -0.4], fov: 52,
    onetake: { carry: "Jantung otak bagian regenerasi", inFrame: "Jantung otak bagian regenerasi", concept: "Jantung otak bagian regenerasi" } },
  { n: 10, a: 987, b: 1069, light: "calm", setup: "organs", name: "Bukan otak utuh seksi rusak",
    camA: [-0.5, 1.58, 3.92], camB: [-0.4, 1.5, 3.64], lookA: [-0.05, 1.28, -0.7], lookB: [-0.05, 1.25, -0.7], fov: 52,
    onetake: { carry: "Bukan otak utuh seksi rusak", inFrame: "Bukan otak utuh seksi rusak", concept: "Bukan otak utuh seksi rusak" } },
  { n: 11, a: 1070, b: 1136, light: "calm", setup: "canal", name: "Tommy no scar brand new part",
    camA: [0.55, 1.35, 4.02], camB: [0.45, 1.3, 3.74], lookA: [0.05, 1.15, -0.4], lookB: [0.05, 1.12, -0.4], fov: 52,
    onetake: { carry: "Tommy no scar brand new part", inFrame: "Tommy no scar brand new part", concept: "Tommy no scar brand new part" } },
  { n: 12, a: 1137, b: 1206, light: "calm", setup: "regrow", name: "Again again no scar",
    camA: [-0.55, 1.45, 4.07], camB: [-0.45, 1.38, 3.77], lookA: [-0.1, 1.18, -0.6], lookB: [-0.08, 1.15, -0.6], fov: 52,
    onetake: { carry: "Again again no scar", inFrame: "Again again no scar", concept: "Again again no scar" } },
  { n: 13, a: 1207, b: 1274, light: "calm", setup: "regrow", name: "Ilmuwan harap bantu penyembuhan",
    camA: [0.5, 1.55, 3.97], camB: [0.4, 1.48, 3.7], lookA: [0.1, 1.28, -0.8], lookB: [0.08, 1.25, -0.8], fov: 52,
    onetake: { carry: "Ilmuwan harap bantu penyembuhan", inFrame: "Ilmuwan harap bantu penyembuhan", concept: "Ilmuwan harap bantu penyembuhan" } },
  { n: 14, a: 1275, b: 1340, light: "calm", setup: "canal", name: "Tommy humans regrow legs soon",
    camA: [-0.55, 1.32, 4.02], camB: [-0.45, 1.27, 3.74], lookA: [-0.05, 1.12, -0.4], lookB: [-0.05, 1.1, -0.4], fov: 52,
    onetake: { carry: "Tommy humans regrow legs soon", inFrame: "Tommy humans regrow legs soon", concept: "Tommy humans regrow legs soon" } },
  { n: 15, a: 1341, b: 1419, light: "calm", setup: "organs", name: "Manusia jauh lebih terbatas",
    camA: [0.5, 1.4, 4.02], camB: [0.4, 1.34, 3.74], lookA: [0, 1.16, -0.5], lookB: [0, 1.13, -0.5], fov: 52,
    onetake: { carry: "Manusia jauh lebih terbatas", inFrame: "Manusia jauh lebih terbatas", concept: "Manusia jauh lebih terbatas" } },
  { n: 16, a: 1420, b: 1506, light: "calm", setup: "canal", name: "Kritis terancam punah liar",
    camA: [-0.4, 1.75, 4.32], camB: [-0.3, 1.66, 4.02], lookA: [0, 1.35, -0.9], lookB: [0, 1.32, -0.9], fov: 54,
    onetake: { carry: "Kritis terancam punah liar", inFrame: "Kritis terancam punah liar", concept: "Kritis terancam punah liar" } },
  { n: 17, a: 1507, b: 1587, light: "calm", setup: "canal", name: "Tommy rebuild itself not canal",
    camA: [-0.5, 1.38, 4.02], camB: [-0.4, 1.32, 3.74], lookA: [-0.05, 1.15, -0.5], lookB: [-0.05, 1.12, -0.5], fov: 52,
    onetake: { carry: "Tommy rebuild itself not canal", inFrame: "Tommy rebuild itself not canal", concept: "Tommy rebuild itself not canal" } },
  { n: 18, a: 1588, b: 1669, light: "calm", setup: "payoff", name: "Protect Xochimilco payoff",
    camA: [0.5, 1.5, 3.97], camB: [0.4, 1.43, 3.7], lookA: [0.05, 1.24, -0.65], lookB: [0.05, 1.21, -0.65], fov: 52,
    onetake: { carry: "Protect Xochimilco payoff", inFrame: "Protect Xochimilco payoff", concept: "Protect Xochimilco payoff" } },
  { n: 19, a: 1670, b: 1751, light: "calm", setup: "payoff", name: "PAYOFF axolotl kembali CTA suara",
    camA: [0.2, 1.5, 4.17], camB: [0.08, 1.4, 3.72], lookA: [0, 1.2, -0.55], lookB: [0, 1.16, -0.55], fov: 52,
    onetake: { carry: "PAYOFF axolotl kembali CTA suara", inFrame: "PAYOFF axolotl kembali CTA suara", concept: "PAYOFF axolotl kembali CTA suara" } }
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
const TALK_RAKA: [number, number][] = [[2, 89], [175, 262], [454, 540], [677, 763], [922, 985], [1139, 1205], [1344, 1418], [1591, 1668]];
const TALK_TOMMY: [number, number][] = [[93, 170], [375, 449], [616, 672], [842, 917], [1072, 1135], [1277, 1339], [1510, 1586]];
export const rakaTalking = (f: number): boolean => TALK_RAKA.some(([a, b]) => f >= a && f < b);
export const tommyTalking = (f: number): boolean => TALK_TOMMY.some(([a, b]) => f >= a && f < b);
export const talkAt = (f: number): number => (rakaTalking(f) || tommyTalking(f)) ? rhubarbTalkAt(f) : 0;

// ---- Rhubarb lip-sync (cue -> openness 0/0,5/1); kosong = envelope ----
export const RHUBARB_CUES: [number, number][] = [[0.0,0], [0.45,0.5], [0.59,1], [1.03,0.5], [1.57,0], [2.03,0.5], [2.13,1], [2.33,0.5], [2.57,0], [3.109,0.5], [3.349,0], [3.629,1], [3.909,0.5], [4.489,0], [4.569,0.5], [4.829,0], [5.129,1], [5.229,0.5], [5.369,0], [5.826,0.5], [6.046,1], [6.606,0.5], [7.126,0], [7.446,0.5], [7.766,1], [8.006,0.5], [8.246,0], [8.879,0.5], [9.079,1], [9.239,0.5], [9.759,0], [10.039,0.5], [10.759,1], [11.139,0.5], [11.339,0], [11.959,0.5], [12.239,0], [12.491,1], [12.871,0.5], [13.251,0], [13.571,0.5], [13.831,1], [13.971,0.5], [14.091,0], [14.491,0.5], [14.771,0], [15.123,1], [15.443,0.5], [15.703,0], [16.103,0.5], [16.283,1], [16.443,0.5], [16.643,0], [17.263,0.5], [17.303,1], [17.623,0.5], [17.843,0], [18.265,0.5], [18.385,1], [18.605,0.5], [19.005,0], [19.145,0.5], [19.385,1], [19.585,0.5], [19.985,0], [20.185,0.5], [20.365,0], [20.542,1], [20.682,0.5], [20.822,0], [21.342,0.5], [21.562,0], [21.702,1], [21.902,0.5], [22.122,0], [22.566,0.5], [22.786,0], [23.066,1], [23.166,0.5], [23.366,0], [23.646,0.5], [23.826,1], [23.966,0.5], [24.466,0], [25.106,0.5], [25.126,1], [25.326,0], [25.585,0.5], [25.685,0], [25.725,0.5], [25.865,1], [26.185,0.5], [26.345,0], [26.805,0.5], [26.985,0], [27.165,1], [27.285,0.5], [27.625,0], [28.081,0.5], [28.281,1], [28.441,0.5], [28.821,0], [29.161,0.5], [29.441,1], [30.061,0.5], [30.501,0], [30.952,0.5], [31.172,1], [31.292,0.5], [31.392,0], [31.532,0.5], [31.672,1], [31.892,0.5], [32.112,0], [32.612,0.5], [32.792,0], [32.979,1], [33.159,0.5], [33.279,0], [33.419,0.5], [33.579,1], [33.819,0], [34.039,0.5], [34.139,0], [34.519,0.5], [34.919,1], [35.179,0.5], [35.419,0], [35.872,0.5], [36.272,1], [36.552,0], [36.792,0.5], [36.892,0], [37.092,0.5], [37.532,1], [37.712,0], [37.98,0.5], [38.24,0], [38.44,0.5], [38.62,1], [38.88,0], [39.08,0.5], [39.16,0], [39.4,0.5], [39.66,1], [39.82,0.5], [40.06,0], [40.573,0.5], [40.833,1], [40.953,0], [41.073,0.5], [41.213,0], [41.373,0.5], [41.633,1], [41.853,0.5], [42.073,0], [42.583,0.5], [42.763,1], [43.223,0.5], [43.483,0], [43.903,0.5], [44.143,1], [44.483,0], [44.786,0.5], [45.006,0], [45.506,0.5], [45.646,1], [46.046,0.5], [46.386,0], [46.746,0.5], [46.926,1], [47.126,0], [47.418,0.5], [47.558,0], [47.598,0.5], [47.838,0], [47.998,1], [48.138,0.5], [48.518,0], [49.018,0.5], [49.198,1], [49.658,0.5], [49.998,0], [50.457,0.5], [50.577,1], [50.977,0.5], [51.337,0], [51.677,0.5], [52.017,1], [52.237,0.5], [52.517,0], [53.018,0.5], [53.298,0], [53.518,1], [53.658,0.5], [54.298,0], [54.618,0.5], [54.778,1], [55.178,0.5], [55.398,0], [56.268,0.5], [56.368,0], [56.548,1], [56.548,0.5], [56.808,0], [57.108,0.5], [57.368,1], [57.608,0.5], [58.068,0]];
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
