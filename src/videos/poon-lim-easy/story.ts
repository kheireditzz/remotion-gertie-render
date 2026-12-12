// Video 148 Poon Lim 1947 (possible, bukan proved origin; genetika Asia).
// Setup raft/ship/rescue/map satu rakit Atlantik koheren, shot terbang S13. Dissolve 10f.
// Hook frame 0: Heyerdahl tengah rakit, layar wajah Poon Lim, duo besar, sembilan log.
// File di-generate gen-story.py — edit shot di gen-story.py lalu jalankan ulang.
export const FPS = 30;
export const TOTAL = 1838;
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
  1: [{ who: "raka", action: "wave", pos: [-0.402, 0, 0.55] }, { who: "tommy", action: "shock", pos: [0.41, 0, 0.45] }, { who: "phillips", action: "idle", pos: [0, 0, -0.5] }],
  2: [{ who: "tommy", action: "wave", pos: [-0.4, 0, 0.55] }, { who: "raka", action: "cross", pos: [0.41, 0, 0.45] }, { who: "phillips", action: "idle", pos: [0, 0, -0.5] }],
  3: [{ who: "raka", action: "wave", pos: [-0.402, 0, 0.55] }, { who: "tommy", action: "shock", pos: [0.41, 0, 0.45] }, { who: "phillips", action: "idle", pos: [0, 0, -0.5] }],
  4: [{ who: "raka", action: "wave", pos: [-0.402, 0, 0.55] }, { who: "tommy", action: "shock", pos: [0.41, 0, 0.45] }, { who: "phillips", action: "idle", pos: [0, 0, -0.5] }],
  5: [{ who: "tommy", action: "wave", pos: [-0.4, 0, 0.55] }, { who: "raka", action: "cross", pos: [0.41, 0, 0.45] }, { who: "phillips", action: "idle", pos: [0, 0, -0.5] }],
  6: [{ who: "raka", action: "wave", pos: [-0.402, 0, 0.55] }, { who: "tommy", action: "shock", pos: [0.41, 0, 0.45] }, { who: "phillips", action: "idle", pos: [0, 0, -0.5] }],
  7: [{ who: "raka", action: "wave", pos: [-0.402, 0, 0.55] }, { who: "tommy", action: "shock", pos: [0.41, 0, 0.45] }, { who: "phillips", action: "idle", pos: [0, 0, -0.5] }],
  8: [{ who: "tommy", action: "wave", pos: [-0.4, 0, 0.55] }, { who: "raka", action: "cross", pos: [0.41, 0, 0.45] }, { who: "phillips", action: "idle", pos: [0, 0, -0.5] }],
  9: [{ who: "raka", action: "wave", pos: [-0.402, 0, 0.55] }, { who: "tommy", action: "shock", pos: [0.41, 0, 0.45] }, { who: "phillips", action: "idle", pos: [0, 0, -0.5] }],
  10: [{ who: "raka", action: "wave", pos: [-0.402, 0, 0.55] }, { who: "tommy", action: "shock", pos: [0.41, 0, 0.45] }, { who: "phillips", action: "idle", pos: [0, 0, -0.5] }],
  11: [{ who: "raka", action: "wave", pos: [-0.402, 0, 0.55] }, { who: "tommy", action: "shock", pos: [0.41, 0, 0.45] }, { who: "phillips", action: "idle", pos: [0, 0, -0.5] }],
  12: [{ who: "raka", action: "wave", pos: [-0.402, 0, 0.55] }, { who: "tommy", action: "shock", pos: [0.41, 0, 0.45] }, { who: "phillips", action: "idle", pos: [0, 0, -0.5] }],
  13: [{ who: "tommy", action: "shock", pos: [-0.4, 0, 0.55] }, { who: "raka", action: "wave", pos: [0.41, 0, 0.45] }, { who: "phillips", action: "idle", pos: [0, 0, -0.5] }],
  14: [{ who: "tommy", action: "wave", pos: [-0.4, 0, 0.55] }, { who: "raka", action: "cross", pos: [0.41, 0, 0.45] }, { who: "phillips", action: "idle", pos: [0, 0, -0.5] }],
  15: [{ who: "raka", action: "wave", pos: [-0.405, 0, 0.5] }, { who: "tommy", action: "idle", pos: [0.43, 0, 0.42] }, { who: "phillips", action: "wave", pos: [0, 0, -0.5] }, { who: "nav", action: "wave", pos: [1.02, 0, -0.5] }],
  16: [{ who: "raka", action: "wave", pos: [-0.402, 0, 0.55] }, { who: "tommy", action: "shock", pos: [0.41, 0, 0.45] }, { who: "phillips", action: "idle", pos: [0, 0, -0.5] }],
  17: [{ who: "tommy", action: "wave", pos: [-0.4, 0, 0.55] }, { who: "raka", action: "cross", pos: [0.41, 0, 0.45] }, { who: "phillips", action: "idle", pos: [0, 0, -0.5] }],
  18: [{ who: "raka", action: "wave", pos: [-0.402, 0, 0.55] }, { who: "tommy", action: "shock", pos: [0.41, 0, 0.45] }, { who: "phillips", action: "idle", pos: [0, 0, -0.5] }],
  19: [{ who: "tommy", action: "wave", pos: [-0.54, 0, 0.52] }, { who: "raka", action: "wave", pos: [0.41, 0, 0.5] }, { who: "phillips", action: "wave", pos: [0, 0, -0.5] }]
};
export const castFor = (id: number): (CastMember & { rotY: number })[] =>
  (CAST[id] ?? []).map((m) => { charDef(m.who); return { ...m, rotY: 0 }; });

export type ShotDef = {
  n: number; a: number; b: number; light: "calm" | "calm" | "silver" | "calm" | "night";
  setup: "raft" | "build" | "reef" | "map"; name: string;
  camA: V3; camB: V3; lookA: V3; lookB: V3; fov: number;
  onetake: { carry: string; inFrame: string; concept: string };
};
export const SHOTS: ShotDef[] = [
  { n: 1, a: 0, b: 112, light: "calm", setup: "raft", name: "HOOK Poon tengah rakit kanopi duo besar",
    camA: [0.15, 1.45, 3.97], camB: [0.05, 1.38, 3.67], lookA: [0, 1.15, -0.55], lookB: [0, 1.15, -0.55], fov: 52,
    onetake: { carry: "Rakit persegi kanopi + kaleng foreground", inFrame: "Frame0 Poon tengah duo 60-70% 133 hari", concept: "HOOK Poon tengah rakit kanopi duo besar" } },
  { n: 2, a: 113, b: 164, light: "calm", setup: "raft", name: "Tommy alone show proof",
    camA: [-0.55, 1.35, 4.02], camB: [-0.45, 1.3, 3.72], lookA: [-0.05, 1.15, -0.4], lookB: [-0.05, 1.12, -0.4], fov: 52,
    onetake: { carry: "Kanopi tiang rakit", inFrame: "Tommy menuntut bukti", concept: "Tommy alone show proof" } },
  { n: 3, a: 165, b: 263, light: "calm", setup: "raft", name: "Because torpedoed only survivor hero 133",
    camA: [0.55, 1.55, 3.77], camB: [0.42, 1.48, 2.9], lookA: [0, 1.25, -0.7], lookB: [0, 1.22, -0.7], fov: 50,
    onetake: { carry: "Papan hero 133 DAYS ALONE pop", inFrame: "Twist because satu-satunya selamat", concept: "Because torpedoed only survivor hero 133" } },
  { n: 4, a: 264, b: 403, light: "calm", setup: "ship", name: "Benlomond torpedo U-boat fin papan",
    camA: [-0.5, 1.6, 4.12], camB: [-0.4, 1.52, 3.82], lookA: [-0.1, 1.3, -0.8], lookB: [-0.08, 1.27, -0.8], fov: 52,
    onetake: { carry: "Papan BENLOMOND SUNK + sirip U-boat kanan", inFrame: "23 Nov 1942 tenggelam 2 menit", concept: "Benlomond torpedo U-boat fin papan" } },
  { n: 5, a: 404, b: 502, light: "calm", setup: "raft", name: "Hormat korban + And Poon",
    camA: [0.55, 1.3, 4.02], camB: [0.45, 1.25, 3.74], lookA: [0.05, 1.12, -0.4], lookB: [0.05, 1.1, -0.4], fov: 52,
    onetake: { carry: "Laut tenang kanopi", inFrame: "Semua lain hilang diingat; Poon?", concept: "Hormat korban + And Poon" } },
  { n: 6, a: 503, b: 593, light: "calm", setup: "raft", name: "Floated 2 jam rakit mungil",
    camA: [-0.45, 1.5, 3.82], camB: [-0.35, 1.44, 2.95], lookA: [-0.05, 1.22, -0.65], lookB: [-0.05, 1.2, -0.65], fov: 50,
    onetake: { carry: "Rakit persegi kecil di laut luas", inFrame: "Naik rakit kayu mungil", concept: "Floated 2 jam rakit mungil" } },
  { n: 7, a: 594, b: 683, light: "calm", setup: "raft", name: "Eight feet supplies jeriken kaleng",
    camA: [0.5, 1.62, 3.67], camB: [0.4, 1.55, 2.82], lookA: [0, 1.3, -0.75], lookB: [0, 1.27, -0.75], fov: 50,
    onetake: { carry: "Papan EIGHT FEET WIDE jeriken kaleng", inFrame: "Air biskuit cokelat kanopi", concept: "Eight feet supplies jeriken kaleng" } },
  { n: 8, a: 684, b: 753, light: "calm", setup: "raft", name: "Tommy food lasts 133",
    camA: [-0.55, 1.32, 4.02], camB: [-0.45, 1.27, 3.74], lookA: [-0.05, 1.12, -0.4], lookB: [-0.05, 1.1, -0.4], fov: 52,
    onetake: { carry: "Kaleng bekal foreground", inFrame: "Tommy ragu bekal cukup", concept: "Tommy food lasts 133" } },
  { n: 9, a: 754, b: 844, light: "calm", setup: "raft", name: "Day55 food gone",
    camA: [0.55, 1.35, 4.02], camB: [0.45, 1.3, 3.74], lookA: [0.05, 1.15, -0.4], lookB: [0.05, 1.12, -0.4], fov: 52,
    onetake: { carry: "Papan DAY 55 FOOD GONE", inFrame: "Bekal habis hari 55", concept: "Day55 food gone" } },
  { n: 10, a: 845, b: 960, light: "calm", setup: "raft", name: "Hooks spring nail ikan",
    camA: [-0.55, 1.45, 4.07], camB: [-0.45, 1.38, 3.77], lookA: [-0.1, 1.18, -0.6], lookB: [-0.08, 1.15, -0.6], fov: 52,
    onetake: { carry: "Papan HOOK FROM A NAIL + kail tali ikan", inFrame: "Kail pegas senter + paku", concept: "Hooks spring nail ikan" } },
  { n: 11, a: 961, b: 1051, light: "calm", setup: "raft", name: "Small fish bigger rain canvas",
    camA: [0.5, 1.55, 3.97], camB: [0.4, 1.48, 3.7], lookA: [0.1, 1.28, -0.8], lookB: [0.08, 1.25, -0.8], fov: 52,
    onetake: { carry: "Ikan melompat kanopi penampung hujan", inFrame: "Umpan kecil ikan besar hujan", concept: "Small fish bigger rain canvas" } },
  { n: 12, a: 1052, b: 1140, light: "calm", setup: "raft", name: "Gulls shark aboard",
    camA: [-0.5, 1.58, 3.92], camB: [-0.4, 1.5, 3.64], lookA: [-0.05, 1.28, -0.7], lookB: [-0.05, 1.25, -0.7], fov: 52,
    onetake: { carry: "Sirip hiu kanan camar terbang", inFrame: "Camar dikeringkan lawan hiu", concept: "Gulls shark aboard" } },
  { n: 13, a: 1141, b: 1341, light: "calm", setup: "raft", name: "TERBANG PANJANG seen no rescue moons kalender",
    camA: [-1.7, 1.95, 4.7], camB: [1.7, 1.8, 4.35], lookA: [-0.9, 1.3, -1.2], lookB: [0.9, 1.25, -1.2], fov: 56,
    onetake: { carry: "Kamera meluncur papan SEEN NO RESCUE ubin DAY0-133", inFrame: "Dilihat tanpa diselamatkan bulan penuh", concept: "TERBANG PANJANG seen no rescue moons kalender" } },
  { n: 14, a: 1342, b: 1385, light: "calm", setup: "rescue", name: "Tommy then land pantai Brasil",
    camA: [0.55, 1.35, 4.02], camB: [0.45, 1.3, 3.74], lookA: [0.05, 1.15, -0.4], lookB: [0.05, 1.12, -0.4], fov: 52,
    onetake: { carry: "Pantai palem perahu nelayan belakang", inFrame: "Tommy bertanya daratan", concept: "Tommy then land pantai Brasil" } },
  { n: 15, a: 1386, b: 1474, light: "calm", setup: "rescue", name: "April5 fishermen rescue boat",
    camA: [-0.55, 1.45, 4.07], camB: [-0.45, 1.38, 3.77], lookA: [-0.1, 1.18, -0.6], lookB: [-0.08, 1.15, -0.6], fov: 52,
    onetake: { carry: "Papan APRIL 5 1943 perahu nelayan Brasil", inFrame: "Tiga nelayan menemukan Poon", concept: "April5 fishermen rescue boat" } },
  { n: 16, a: 1475, b: 1593, light: "calm", setup: "map", name: "Record medal peta Atlantik Brasil",
    camA: [-0.5, 1.38, 4.02], camB: [-0.4, 1.32, 3.74], lookA: [-0.05, 1.15, -0.5], lookB: [-0.05, 1.12, -0.5], fov: 52,
    onetake: { carry: "Peta S ATLANTIC ke BRAZIL papan LIFE-RAFT RECORD", inFrame: "Rekor rakit + British Empire Medal", concept: "Record medal peta Atlantik Brasil" } },
  { n: 17, a: 1594, b: 1639, light: "calm", setup: "raft", name: "Tommy raft saved him",
    camA: [0.5, 1.4, 4.02], camB: [0.4, 1.34, 3.74], lookA: [0, 1.16, -0.5], lookB: [0, 1.13, -0.5], fov: 52,
    onetake: { carry: "Kanopi rakit belakang debat", inFrame: "Tommy kesimpulan rakit menyelamatkan", concept: "Tommy raft saved him" } },
  { n: 18, a: 1640, b: 1747, light: "calm", setup: "raft", name: "Callback one hook one fish hero",
    camA: [-0.4, 1.75, 4.32], camB: [-0.3, 1.66, 4.02], lookA: [0, 1.35, -0.9], lookB: [0, 1.32, -0.9], fov: 54,
    onetake: { carry: "Hero 133 DAYS ALONE + kail", inFrame: "Poon selamatkan diri satu kail sehari", concept: "Callback one hook one fish hero" } },
  { n: 19, a: 1748, b: 1837, light: "calm", setup: "raft", name: "PAYOFF duo kamera CTA suara",
    camA: [0.2, 1.5, 4.17], camB: [0.08, 1.4, 3.72], lookA: [0, 1.2, -0.55], lookB: [0, 1.16, -0.55], fov: 52,
    onetake: { carry: "Rakit kanopi tanpa kartu UI", inFrame: "Duo ke kamera CTA suara saja", concept: "PAYOFF duo kamera CTA suara" } }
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
const TALK_RAKA: [number, number][] = [[2, 110], [167, 262], [505, 592], [756, 843], [963, 1050], [1180, 1259], [1389, 1473], [1642, 1746]];
const TALK_TOMMY: [number, number][] = [[115, 163], [463, 500], [686, 752], [913, 959], [1143, 1176], [1344, 1384], [1596, 1637]];
export const rakaTalking = (f: number): boolean => TALK_RAKA.some(([a, b]) => f >= a && f < b);
export const tommyTalking = (f: number): boolean => TALK_TOMMY.some(([a, b]) => f >= a && f < b);
export const talkAt = (f: number): number => (rakaTalking(f) || tommyTalking(f)) ? rhubarbTalkAt(f) : 0;

// ---- Rhubarb lip-sync (cue -> openness 0/0,5/1); kosong = envelope ----
export const RHUBARB_CUES: [number, number][] = [[0.0,0], [0.47,0.5], [0.65,1], [0.81,0.5], [1.11,0], [1.45,0.5], [1.67,1], [1.73,0.5], [1.99,0], [2.21,0.5], [2.55,1], [2.89,0.5], [3.23,0], [3.829,0.5], [4.169,0], [4.389,1], [4.629,0], [4.949,0.5], [5.049,0], [5.149,0.5], [5.309,0], [5.575,1], [5.755,0.5], [6.095,0], [6.355,0.5], [6.495,1], [6.675,0.5], [7.235,0], [7.535,0.5], [7.755,1], [7.855,0.5], [7.955,0], [8.255,0.5], [8.575,0], [8.88,1], [9.12,0.5], [9.78,0], [10.16,0.5], [10.36,1], [10.56,0], [10.8,0.5], [10.9,0], [11.14,0.5], [11.52,1], [11.78,0.5], [12.0,0], [12.56,0.5], [12.76,1], [13.0,0.5], [13.2,0], [13.776,0.5], [13.916,1], [14.076,0.5], [14.236,0], [14.636,0.5], [14.716,1], [14.936,0.5], [15.076,0], [15.441,0.5], [15.821,1], [16.161,0], [16.361,0.5], [16.641,0], [16.951,0.5], [17.191,1], [17.411,0.5], [17.651,0], [17.951,0.5], [18.311,1], [18.511,0.5], [18.651,0], [19.011,0.5], [19.271,1], [19.551,0], [19.88,0.5], [20.04,0], [20.16,0.5], [20.44,0], [20.56,1], [20.78,0], [20.98,0.5], [21.18,0], [21.92,0.5], [22.0,1], [22.14,0.5], [22.36,0], [22.876,0.5], [23.016,1], [23.236,0.5], [23.576,0], [23.963,0.5], [24.349,1], [24.736,0.5], [24.956,0], [25.547,0.5], [25.707,0], [25.947,1], [26.127,0.5], [26.257,0], [26.387,0.5], [27.087,0], [27.387,1], [27.487,0.5], [27.667,0], [27.827,0.5], [28.007,0], [28.239,1], [28.379,0.5], [28.479,0], [28.599,0.5], [28.799,1], [28.999,0.5], [29.199,0], [29.419,0.5], [29.719,1], [29.919,0.5], [29.999,0], [30.421,0.5], [30.661,0], [30.901,1], [31.021,0.5], [31.461,0], [32.11,0.5], [32.31,1], [32.53,0.5], [32.75,0], [33.01,0.5], [33.17,1], [33.39,0.5], [33.73,0], [34.09,0.5], [34.45,1], [34.59,0.5], [34.81,0], [35.257,0.5], [35.397,1], [35.737,0], [36.017,0.5], [36.137,0], [36.277,0.5], [36.457,0], [36.637,1], [36.777,0.5], [37.017,0], [37.197,0.5], [37.297,1], [37.537,0.5], [37.817,0], [38.231,0.5], [38.711,1], [38.971,0.5], [39.131,0], [39.603,0.5], [39.723,1], [39.923,0.5], [40.203,0], [40.403,0.5], [40.523,0], [40.803,1], [40.963,0], [41.223,0.5], [41.363,0], [41.623,0.5], [41.843,0], [42.121,1], [42.221,0.5], [42.401,0], [42.941,0.5], [43.041,1], [43.301,0.5], [43.601,0], [44.121,0.5], [44.321,1], [44.521,0], [44.801,0.5], [45.061,0], [45.821,0.5], [46.101,0], [46.288,1], [46.468,0.5], [46.888,0], [47.188,0.5], [47.388,1], [47.588,0], [47.908,0.5], [48.088,0], [48.368,0.5], [48.648,1], [48.908,0.5], [49.048,0], [49.491,0.5], [49.725,1], [49.958,0.5], [50.218,0], [50.458,0.5], [50.818,1], [51.038,0.5], [51.298,0], [51.578,0.5], [51.858,1], [52.178,0.5], [52.338,0], [52.558,0.5], [52.858,1], [53.018,0], [53.199,0.5], [53.419,0], [53.739,0.5], [53.959,1], [54.299,0.5], [54.479,0], [54.905,0.5], [55.105,0], [55.385,1], [55.505,0.5], [55.805,0], [56.385,0.5], [56.465,1], [56.665,0], [56.865,0.5], [56.965,0], [57.425,0.5], [57.585,1], [57.825,0.5], [57.925,0], [57.945,0.5], [58.145,0], [58.334,1], [58.634,0], [58.814,0.5], [58.934,0], [59.054,0.5], [59.294,1], [59.594,0.5], [59.841,0], [60.087,0.5], [60.334,1], [60.514,0.5], [60.774,0], [60.994,0.5], [61.154,0]];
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
  raka: ["stern","neutral","stern","stern","stern","neutral","smile","stern","stern","stern","neutral","stern","smile","stern","stern","stern","smile","smile"],
  tommy: ["shock","stern","shock","shock","shock","stern","neutral","shock","shock","shock","stern","shock","grin","stern","shock","neutral","grin","grin"],
  phillips: ["smile","neutral","smile","neutral","smile","neutral","smile","stern","neutral","neutral","neutral","shock","smile","neutral","neutral","neutral","smile","smile"],
  nav: ["neutral","neutral","neutral","neutral","smile","neutral","neutral","neutral","neutral","neutral","neutral","neutral","smile","neutral","neutral","neutral","neutral","smile"],
};
export const exprAt = (who: string, f: number): string => EXPR[who][shotAt(f) - 1] ?? "neutral";
export const rakaExpr = (f: number): string => exprAt("raka", f);
export const tommyExpr = (f: number): string => exprAt("tommy", f);
export const SHOT_DURATIONS = SHOTS.map((s) => s.b - s.a + 1);
export const CARRY = SHOTS.map((s) => s.onetake.carry);
