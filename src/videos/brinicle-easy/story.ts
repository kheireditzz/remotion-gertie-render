// Video 161 brinicle brinicle Antarktika es bawah laut bintang laut.
// Setup ice/brine/floor/payoff koheren bawah es Antarktika, shot terbang S3. Dissolve 10f.
// Hook frame 0: brinicle raksasa turun dari es laut, bintang laut beku, papan ICE FINGER?!, duo besar.
// File di-generate gen-story.py — edit shot di gen-story.py lalu jalankan ulang.
export const FPS = 30;
export const TOTAL = 1671;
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
  phillips: { name: "Penyelam Antarktika", scale: 1.0 },
  nav: { name: "Kameramen BBC", scale: 0.98 },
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
  5: [{ who: "tommy", action: "point", pos: [-0.4, 0, 0.55] }, { who: "raka", action: "cross", pos: [0.41, 0, 0.45] }],
  6: [{ who: "raka", action: "point", pos: [-0.405, 0, 0.5] }, { who: "tommy", action: "idle", pos: [0.43, 0, 0.42] }],
  7: [{ who: "raka", action: "point", pos: [-0.408, 0, 0.45] }, { who: "tommy", action: "shock", pos: [0.44, 0, 0.38] }],
  8: [{ who: "tommy", action: "point", pos: [-0.4, 0, 0.55] }, { who: "raka", action: "idle", pos: [0.41, 0, 0.45] }],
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
  setup: "ice" | "brine" | "floor" | "payoff"; name: string;
  camA: V3; camB: V3; lookA: V3; lookB: V3; fov: number;
  onetake: { carry: string; inFrame: string; concept: string };
};
export const SHOTS: ShotDef[] = [
  { n: 1, a: 0, b: 176, light: "day", setup: "ice", name: "HOOK brinicle raksasa bintang laut beku",
    camA: [0.12, 1.44, 3.82], camB: [0.05, 1.38, 3.58], lookA: [0, 1.18, -0.55], lookB: [0, 1.15, -0.55], fov: 52,
    onetake: { carry: "HOOK resep", inFrame: "HOOK resep", concept: "HOOK brinicle raksasa bintang laut beku" } },
  { n: 2, a: 177, b: 254, light: "day", setup: "ice", name: "Because brine asin tenggelam",
    camA: [0.55, 1.55, 3.77], camB: [0.42, 1.48, 2.9], lookA: [0, 1.25, -0.7], lookB: [0, 1.22, -0.7], fov: 50,
    onetake: { carry: "because", inFrame: "because", concept: "Because brine asin tenggelam" } },
  { n: 3, a: 255, b: 502, light: "day", setup: "ice", name: "TERBANG Antarktika es laut brine",
    camA: [-1.7, 1.95, 4.7], camB: [1.7, 1.8, 4.35], lookA: [-0.9, 1.3, -1.2], lookB: [0.9, 1.25, -1.2], fov: 56,
    onetake: { carry: "terbang lab", inFrame: "terbang lab", concept: "TERBANG Antarktika es laut brine" } },
  { n: 4, a: 503, b: 566, light: "day", setup: "brine", name: "Plume lebih berat tenggelam",
    camA: [-0.5, 1.6, 4.12], camB: [-0.4, 1.52, 3.82], lookA: [-0.1, 1.3, -0.8], lookB: [-0.08, 1.27, -0.8], fov: 52,
    onetake: { carry: "ge hong", inFrame: "ge hong", concept: "Plume lebih berat tenggelam" } },
  { n: 5, a: 567, b: 640, light: "day", setup: "brine", name: "Salty water freeze itself?",
    camA: [0.55, 1.3, 4.02], camB: [0.45, 1.25, 3.74], lookA: [0.05, 1.12, -0.4], lookB: [0.05, 1.1, -0.4], fov: 52,
    onetake: { carry: "folklore", inFrame: "folklore", concept: "Salty water freeze itself?" } },
  { n: 6, a: 641, b: 705, light: "day", setup: "brine", name: "Salt lowers freezing point liquid",
    camA: [-0.45, 1.5, 3.82], camB: [-0.35, 1.44, 2.95], lookA: [-0.05, 1.22, -0.65], lookB: [-0.05, 1.2, -0.65], fov: 50,
    onetake: { carry: "boiled fail", inFrame: "boiled fail", concept: "Salt lowers freezing point liquid" } },
  { n: 7, a: 706, b: 782, light: "day", setup: "brine", name: "Hollow tube es berongga",
    camA: [0.5, 1.62, 3.67], camB: [0.4, 1.55, 2.82], lookA: [0, 1.3, -0.75], lookB: [0, 1.27, -0.75], fov: 50,
    onetake: { carry: "heat", inFrame: "heat", concept: "Hollow tube es berongga" } },
  { n: 8, a: 783, b: 843, light: "day", setup: "brine", name: "Straw made of ice?",
    camA: [-0.55, 1.32, 4.02], camB: [-0.45, 1.27, 3.74], lookA: [-0.05, 1.12, -0.4], lookB: [-0.05, 1.1, -0.4], fov: 52,
    onetake: { carry: "cold ether", inFrame: "cold ether", concept: "Straw made of ice?" } },
  { n: 9, a: 844, b: 936, light: "day", setup: "brine", name: "Fragile brinicle slow hours",
    camA: [-0.5, 1.58, 3.92], camB: [-0.4, 1.5, 3.64], lookA: [-0.05, 1.28, -0.7], lookB: [-0.05, 1.25, -0.7], fov: 52,
    onetake: { carry: "100 percent", inFrame: "100 percent", concept: "Fragile brinicle slow hours" } },
  { n: 10, a: 937, b: 1013, light: "day", setup: "floor", name: "BBC 2011 first filmed",
    camA: [0.55, 1.35, 4.02], camB: [0.45, 1.3, 3.74], lookA: [0.05, 1.15, -0.4], lookB: [0.05, 1.12, -0.4], fov: 52,
    onetake: { carry: "self test", inFrame: "self test", concept: "BBC 2011 first filmed" } },
  { n: 11, a: 1014, b: 1141, light: "day", setup: "floor", name: "5-6 hours not instant",
    camA: [-0.55, 1.45, 4.07], camB: [-0.45, 1.38, 3.77], lookA: [-0.1, 1.18, -0.6], lookB: [-0.08, 1.15, -0.6], fov: 52,
    onetake: { carry: "40000 km", inFrame: "40000 km", concept: "5-6 hours not instant" } },
  { n: 12, a: 1142, b: 1209, light: "day", setup: "floor", name: "Web es menyebar dasar",
    camA: [0.5, 1.55, 3.97], camB: [0.4, 1.48, 3.7], lookA: [0.1, 1.28, -0.8], lookB: [0.08, 1.25, -0.8], fov: 52,
    onetake: { carry: "nobel", inFrame: "nobel", concept: "Web es menyebar dasar" } },
  { n: 13, a: 1210, b: 1341, light: "day", setup: "floor", name: "Starfish urchins froze slow",
    camA: [-0.4, 1.75, 4.32], camB: [-0.3, 1.66, 4.02], lookA: [0, 1.35, -0.9], lookB: [0, 1.32, -0.9], fov: 54,
    onetake: { carry: "parallel rays", inFrame: "parallel rays", concept: "Starfish urchins froze slow" } },
  { n: 14, a: 1342, b: 1587, light: "golden", setup: "payoff", name: "Callback finger of death slow",
    camA: [0.2, 1.5, 4.17], camB: [0.08, 1.4, 3.72], lookA: [0, 1.2, -0.55], lookB: [0, 1.16, -0.55], fov: 52,
    onetake: { carry: "callback", inFrame: "callback", concept: "Callback finger of death slow" } },
  { n: 15, a: 1588, b: 1670, light: "golden", setup: "payoff", name: "PAYOFF CTA",
    camA: [-0.2, 1.5, 4.17], camB: [-0.08, 1.4, 3.72], lookA: [0, 1.2, -0.55], lookB: [0, 1.16, -0.55], fov: 52,
    onetake: { carry: "payoff CTA", inFrame: "payoff CTA", concept: "PAYOFF CTA" } }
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
const TALK_RAKA: [number, number][] = [[2, 97], [179, 252], [411, 501], [643, 704], [846, 935], [1078, 1140], [1273, 1340], [1498, 1585]];
const TALK_TOMMY: [number, number][] = [[101, 175], [342, 407], [570, 639], [785, 842], [1017, 1074], [1212, 1268], [1416, 1493]];
export const rakaTalking = (f: number): boolean => TALK_RAKA.some(([a, b]) => f >= a && f < b);
export const tommyTalking = (f: number): boolean => TALK_TOMMY.some(([a, b]) => f >= a && f < b);
export const talkAt = (f: number): number => (rakaTalking(f) || tommyTalking(f)) ? rhubarbTalkAt(f) : 0;

// ---- Rhubarb lip-sync (cue -> openness 0/0,5/1); kosong = envelope ----
export const RHUBARB_CUES: [number, number][] = [[0.0,0], [0.47,0.5], [0.63,1], [1.03,0.5], [1.29,0], [1.77,0.5], [2.07,1], [2.53,0.5], [3.07,0], [3.881,0.5], [4.261,1], [4.561,0.5], [5.021,0], [5.461,0.5], [5.561,1], [5.721,0], [5.972,0.5], [6.172,0], [6.552,0.5], [6.832,1], [7.112,0.5], [7.372,0], [7.752,0.5], [7.852,1], [7.992,0.5], [8.192,0], [8.563,0.5], [8.963,1], [9.383,0.5], [9.643,0], [9.883,0.5], [10.103,1], [10.383,0.5], [10.583,0], [10.943,0.5], [11.183,0], [11.404,1], [11.564,0], [11.804,0.5], [11.824,0], [12.204,0.5], [12.504,1], [12.904,0.5], [13.384,0], [13.916,0.5], [14.136,0], [14.356,1], [14.576,0.5], [14.776,0], [14.996,0.5], [15.516,1], [15.636,0.5], [16.296,0], [16.834,0.5], [17.014,1], [17.254,0.5], [17.354,0], [17.594,0.5], [17.794,1], [17.974,0.5], [18.254,0], [18.454,0.5], [18.534,1], [18.734,0], [18.988,0.5], [19.188,0], [19.548,0.5], [19.808,1], [19.908,0.5], [20.168,0], [20.488,0.5], [20.828,1], [21.108,0], [21.435,0.5], [21.635,0], [21.915,0.5], [22.115,1], [22.335,0.5], [22.575,0], [22.775,0.5], [22.895,1], [23.135,0.5], [23.355,0], [23.86,0.5], [24.06,0], [24.2,1], [24.38,0.5], [24.84,0], [25.18,0.5], [25.38,1], [25.48,0.5], [25.66,0], [26.16,0.5], [26.34,1], [26.76,0.5], [26.78,0], [27.12,0.5], [27.34,1], [27.58,0.5], [27.84,0], [28.806,0.5], [29.036,1], [29.266,0.5], [29.726,0], [30.086,0.5], [30.486,1], [30.726,0.5], [30.966,0], [31.504,0.5], [31.744,1], [31.984,0], [32.224,0.5], [32.384,0], [32.724,0.5], [33.004,1], [33.244,0.5], [33.384,0], [33.891,0.5], [34.051,1], [34.211,0.5], [34.611,0], [34.771,0.5], [35.091,1], [35.291,0.5], [35.651,0], [36.12,0.5], [36.46,1], [36.6,0.5], [36.76,0], [37.1,0.5], [37.18,0], [37.4,1], [37.58,0.5], [37.86,0], [38.302,0.5], [38.562,1], [38.882,0.5], [39.182,0], [39.362,0.5], [39.502,1], [39.682,0.5], [39.822,0], [39.922,0.5], [40.142,0], [40.393,1], [40.553,0.5], [40.813,0], [41.173,0.5], [41.533,1], [41.813,0.5], [41.973,0], [42.42,0.5], [42.7,1], [43.16,0.5], [43.34,0], [43.68,0.5], [44.0,1], [44.26,0.5], [44.34,0], [44.819,0.5], [45.039,1], [45.259,0.5], [45.419,0], [45.679,0.5], [45.879,1], [46.219,0.5], [46.419,0], [46.639,0.5], [46.879,0], [47.212,1], [47.372,0.5], [47.692,0], [47.992,0.5], [48.132,1], [48.412,0.5], [48.792,0], [49.332,0.5], [49.652,0], [49.925,1], [50.225,0], [50.525,0.5], [50.745,0], [51.445,0.5], [51.605,1], [52.025,0.5], [52.385,0], [52.998,0.5], [53.318,0], [53.598,1], [53.698,0.5], [53.878,0], [54.118,0.5], [54.518,1], [54.998,0.5], [55.218,0]];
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
