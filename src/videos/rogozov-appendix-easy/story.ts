// Video 157 rogozov-appendix operasi apendiks sendiri Antarktika 1961 tanpa gore, jangan ditiru.
// Setup room/station/mirror/payoff satu stasiun Novolazarevskaya koheren, shot terbang S4. Dissolve 10f.
// Hook frame 0: rogozov-appendix pink besar + tunas kaki + papan REGROWS BRAIN, duo besar.
// File di-generate gen-story.py — edit shot di gen-story.py lalu jalankan ulang.
export const FPS = 30;
export const TOTAL = 1720;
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
  setup: "room" | "station" | "mirror" | "payoff"; name: string;
  camA: V3; camB: V3; lookA: V3; lookB: V3; fov: number;
  onetake: { carry: string; inFrame: string; concept: string };
};
export const SHOTS: ShotDef[] = [
  { n: 1, a: 0, b: 93, light: "calm", setup: "room", name: "HOOK ranjang cermin duo besar papan appendix",
    camA: [0.15, 1.45, 3.97], camB: [0.05, 1.38, 3.67], lookA: [0, 1.18, -0.55], lookB: [0, 1.15, -0.55], fov: 52,
    onetake: { carry: "HOOK rogozov-appendix tunas kaki duo besar", inFrame: "HOOK rogozov-appendix tunas kaki duo besar", concept: "HOOK ranjang cermin duo besar papan appendix" } },
  { n: 2, a: 94, b: 174, light: "calm", setup: "room", name: "Tommy nobody operates proof",
    camA: [-0.55, 1.35, 4.02], camB: [-0.45, 1.3, 3.72], lookA: [-0.05, 1.15, -0.4], lookB: [-0.05, 1.12, -0.4], fov: 52,
    onetake: { carry: "Tommy nobody operates proof", inFrame: "Tommy nobody operates proof", concept: "Tommy nobody operates proof" } },
  { n: 3, a: 175, b: 292, light: "calm", setup: "mirror", name: "Because only doctor diagram",
    camA: [0.55, 1.55, 3.77], camB: [0.42, 1.48, 2.9], lookA: [0, 1.25, -0.7], lookB: [0, 1.22, -0.7], fov: 50,
    onetake: { carry: "Because blastema no scars cutaway", inFrame: "Because blastema no scars cutaway", concept: "Because only doctor diagram" } },
  { n: 4, a: 293, b: 569, light: "calm", setup: "station", name: "TERBANG stasiun Novolazarevskaya hut salju",
    camA: [-1.7, 1.95, 4.7], camB: [1.7, 1.8, 4.35], lookA: [-0.9, 1.3, -1.2], lookB: [0.9, 1.25, -1.2], fov: 56,
    onetake: { carry: "TERBANG kanal Xochimilco trajinera chinampa", inFrame: "TERBANG kanal Xochimilco trajinera chinampa", concept: "TERBANG stasiun Novolazarevskaya hut salju" } },
  { n: 5, a: 570, b: 649, light: "calm", setup: "mirror", name: "Appendix close bursting diagram",
    camA: [-0.5, 1.6, 4.12], camB: [-0.4, 1.52, 3.82], lookA: [-0.1, 1.3, -0.8], lookB: [-0.08, 1.27, -0.8], fov: 52,
    onetake: { carry: "Tunas kaki tumbuh timelapse", inFrame: "Tunas kaki tumbuh timelapse", concept: "Appendix close bursting diagram" } },
  { n: 6, a: 650, b: 708, light: "calm", setup: "room", name: "Tommy operation himself",
    camA: [0.55, 1.3, 4.02], camB: [0.45, 1.25, 3.74], lookA: [0.05, 1.12, -0.4], lookB: [0.05, 1.1, -0.4], fov: 52,
    onetake: { carry: "Tommy whole leg bones toes", inFrame: "Tommy whole leg bones toes", concept: "Tommy operation himself" } },
  { n: 7, a: 709, b: 799, light: "calm", setup: "mirror", name: "Mirror novocaine assistants",
    camA: [-0.45, 1.5, 3.82], camB: [-0.35, 1.44, 2.95], lookA: [-0.05, 1.22, -0.65], lookB: [-0.05, 1.2, -0.65], fov: 50,
    onetake: { carry: "Blastema gugus sel pola", inFrame: "Blastema gugus sel pola", concept: "Mirror novocaine assistants" } },
  { n: 8, a: 800, b: 890, light: "calm", setup: "mirror", name: "Driver weather man held mirror",
    camA: [0.5, 1.62, 3.67], camB: [0.4, 1.55, 2.82], lookA: [0, 1.3, -0.75], lookB: [0, 1.27, -0.75], fov: 50,
    onetake: { carry: "Ekor rahang sumsum tulang belakang", inFrame: "Ekor rahang sumsum tulang belakang", concept: "Driver weather man held mirror" } },
  { n: 9, a: 891, b: 1011, light: "calm", setup: "mirror", name: "Backwards mirror touch",
    camA: [-0.55, 1.32, 4.02], camB: [-0.45, 1.27, 3.74], lookA: [-0.05, 1.12, -0.4], lookB: [-0.05, 1.1, -0.4], fov: 52,
    onetake: { carry: "Jantung otak bagian regenerasi", inFrame: "Jantung otak bagian regenerasi", concept: "Backwards mirror touch" } },
  { n: 10, a: 1012, b: 1098, light: "calm", setup: "room", name: "Semi reclining pause weakness",
    camA: [-0.5, 1.58, 3.92], camB: [-0.4, 1.5, 3.64], lookA: [-0.05, 1.28, -0.7], lookB: [-0.05, 1.25, -0.7], fov: 52,
    onetake: { carry: "Bukan otak utuh seksi rusak", inFrame: "Bukan otak utuh seksi rusak", concept: "Semi reclining pause weakness" } },
  { n: 11, a: 1099, b: 1159, light: "calm", setup: "room", name: "Tommy how long nightmare",
    camA: [0.55, 1.35, 4.02], camB: [0.45, 1.3, 3.74], lookA: [0.05, 1.15, -0.4], lookB: [0.05, 1.12, -0.4], fov: 52,
    onetake: { carry: "Tommy no scar brand new part", inFrame: "Tommy no scar brand new part", concept: "Tommy how long nightmare" } },
  { n: 12, a: 1160, b: 1227, light: "calm", setup: "mirror", name: "Two hours clock 2 to 4",
    camA: [-0.55, 1.45, 4.07], camB: [-0.45, 1.38, 3.77], lookA: [-0.1, 1.18, -0.6], lookB: [-0.08, 1.15, -0.6], fov: 52,
    onetake: { carry: "Again again no scar", inFrame: "Again again no scar", concept: "Two hours clock 2 to 4" } },
  { n: 13, a: 1228, b: 1287, light: "calm", setup: "mirror", name: "Nearly bursting diagram",
    camA: [0.5, 1.55, 3.97], camB: [0.4, 1.48, 3.7], lookA: [0.1, 1.28, -0.8], lookB: [0.08, 1.25, -0.8], fov: 52,
    onetake: { carry: "Ilmuwan harap bantu penyembuhan", inFrame: "Ilmuwan harap bantu penyembuhan", concept: "Nearly bursting diagram" } },
  { n: 14, a: 1288, b: 1341, light: "calm", setup: "room", name: "Tommy survived",
    camA: [-0.55, 1.32, 4.02], camB: [-0.45, 1.27, 3.74], lookA: [-0.05, 1.12, -0.4], lookB: [-0.05, 1.1, -0.4], fov: 52,
    onetake: { carry: "Tommy nobody copy", inFrame: "Tommy nobody copy", concept: "Tommy survived" } },
  { n: 15, a: 1342, b: 1419, light: "calm", setup: "payoff", name: "Fever gone thermometer",
    camA: [0.5, 1.4, 4.02], camB: [0.4, 1.34, 3.74], lookA: [0, 1.16, -0.5], lookB: [0, 1.13, -0.5], fov: 52,
    onetake: { carry: "Manusia jauh lebih terbatas", inFrame: "Manusia jauh lebih terbatas", concept: "Fever gone thermometer" } },
  { n: 16, a: 1420, b: 1498, light: "calm", setup: "payoff", name: "Back to work duties",
    camA: [-0.4, 1.75, 4.32], camB: [-0.3, 1.66, 4.02], lookA: [0, 1.35, -0.9], lookB: [0, 1.32, -0.9], fov: 54,
    onetake: { carry: "Kritis terancam punah liar", inFrame: "Kritis terancam punah liar", concept: "Back to work duties" } },
  { n: 17, a: 1499, b: 1572, light: "calm", setup: "room", name: "Tommy nobody copy",
    camA: [-0.5, 1.38, 4.02], camB: [-0.4, 1.32, 3.74], lookA: [-0.05, 1.15, -0.5], lookB: [-0.05, 1.12, -0.5], fov: 52,
    onetake: { carry: "Tommy nobody copy", inFrame: "Tommy nobody copy", concept: "Tommy nobody copy" } },
  { n: 18, a: 1573, b: 1639, light: "calm", setup: "payoff", name: "Never last resort payoff",
    camA: [0.5, 1.5, 3.97], camB: [0.4, 1.43, 3.7], lookA: [0.05, 1.24, -0.65], lookB: [0.05, 1.21, -0.65], fov: 52,
    onetake: { carry: "Protect Xochimilco payoff", inFrame: "Protect Xochimilco payoff", concept: "Never last resort payoff" } },
  { n: 19, a: 1640, b: 1719, light: "calm", setup: "payoff", name: "PAYOFF sunrise station CTA suara",
    camA: [0.2, 1.5, 4.17], camB: [0.08, 1.4, 3.72], lookA: [0, 1.2, -0.55], lookB: [0, 1.16, -0.55], fov: 52,
    onetake: { carry: "PAYOFF rogozov-appendix kembali CTA suara", inFrame: "PAYOFF rogozov-appendix kembali CTA suara", concept: "PAYOFF sunrise station CTA suara" } }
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
const TALK_RAKA: [number, number][] = [[2, 92], [177, 290], [469, 567], [711, 798], [946, 1010], [1162, 1226], [1345, 1418], [1575, 1638]];
const TALK_TOMMY: [number, number][] = [[96, 172], [401, 465], [652, 706], [893, 941], [1101, 1158], [1290, 1340], [1501, 1571]];
export const rakaTalking = (f: number): boolean => TALK_RAKA.some(([a, b]) => f >= a && f < b);
export const tommyTalking = (f: number): boolean => TALK_TOMMY.some(([a, b]) => f >= a && f < b);
export const talkAt = (f: number): number => (rakaTalking(f) || tommyTalking(f)) ? rhubarbTalkAt(f) : 0;

// ---- Rhubarb lip-sync (cue -> openness 0/0,5/1); kosong = envelope ----
export const RHUBARB_CUES: [number, number][] = [[0.0,0], [0.49,0.5], [0.61,1], [0.97,0.5], [1.31,0], [1.53,0.5], [1.79,1], [2.29,0.5], [2.45,0], [3.209,0.5], [3.469,0], [3.729,1], [4.069,0.5], [4.549,0], [4.709,0.5], [5.029,0], [5.269,1], [5.389,0.5], [5.489,0], [5.895,0.5], [6.095,1], [6.315,0.5], [6.995,0], [7.575,0.5], [8.015,1], [8.175,0.5], [8.855,0], [9.075,0.5], [9.395,1], [9.575,0], [9.827,0.5], [9.987,0], [10.767,0.5], [11.007,0], [11.327,1], [11.467,0.5], [11.707,0], [12.307,0.5], [12.537,1], [12.767,0.5], [12.947,0], [13.368,0.5], [13.628,1], [13.988,0], [14.188,0.5], [14.288,0], [14.828,0.5], [14.888,1], [15.028,0.5], [15.168,0], [15.639,0.5], [15.959,1], [16.239,0], [16.459,0.5], [16.919,0], [17.139,0.5], [17.579,1], [17.999,0.5], [18.319,0], [19.063,0.5], [19.223,1], [19.603,0.5], [19.683,0], [19.903,0.5], [20.043,1], [20.303,0], [20.503,0.5], [20.583,0], [20.943,0.5], [21.143,1], [21.343,0.5], [21.503,0], [21.899,0.5], [22.279,1], [22.439,0.5], [22.679,0], [22.799,0.5], [23.099,1], [23.359,0], [23.696,0.5], [23.896,0], [24.196,0.5], [24.696,0], [24.836,1], [24.896,0.5], [25.096,0], [25.516,0.5], [25.796,1], [26.036,0.5], [26.416,0], [26.845,0.5], [27.145,1], [27.405,0.5], [27.945,0], [28.285,0.5], [28.685,1], [29.045,0.5], [29.365,0], [29.761,0.5], [29.881,1], [30.121,0], [30.341,0.5], [30.581,0], [30.721,0.5], [30.841,1], [31.141,0], [31.531,0.5], [31.831,0], [32.251,0.5], [32.391,1], [32.551,0.5], [32.851,0], [33.051,0.5], [33.271,1], [33.491,0], [33.816,0.5], [34.416,0], [34.656,0.5], [34.936,1], [35.276,0.5], [35.676,0], [35.916,0.5], [36.316,1], [36.416,0], [36.709,0.5], [36.869,0], [37.009,0.5], [37.129,1], [37.269,0.5], [37.729,0], [38.309,0.5], [38.469,0], [38.748,1], [38.908,0.5], [39.108,0], [39.308,0.5], [39.948,1], [40.015,0.5], [40.081,0], [40.148,0.5], [40.548,1], [40.568,0.5], [40.768,0], [41.101,0.5], [41.361,1], [41.441,0.5], [41.641,0], [42.181,0.5], [42.341,1], [42.521,0.5], [42.601,0], [42.996,0.5], [43.236,1], [43.536,0.5], [43.796,0], [44.276,0.5], [44.596,0], [44.818,1], [44.998,0], [45.138,0.5], [45.278,0], [45.678,0.5], [45.838,1], [46.098,0], [46.298,0.5], [46.418,0], [46.658,0.5], [46.938,1], [47.158,0], [47.406,0.5], [47.486,0], [47.606,0.5], [47.786,1], [48.086,0], [48.306,0.5], [48.566,0], [48.826,0.5], [49.066,1], [49.406,0.5], [49.666,0], [50.715,0.5], [50.795,1], [51.315,0.5], [51.575,0], [51.815,0.5], [52.035,0], [52.135,1], [52.255,0], [52.507,0.5], [52.767,0], [53.047,0.5], [53.147,1], [53.247,0.5], [53.527,0], [53.987,0.5], [54.147,1], [54.467,0], [54.752,0.5], [55.052,0], [55.512,0.5], [55.552,1], [55.772,0.5], [56.092,0], [56.372,0.5], [56.612,1], [56.952,0.5], [57.152,0]];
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
