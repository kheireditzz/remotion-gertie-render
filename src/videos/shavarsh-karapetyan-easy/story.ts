// Video 147 Shavarsh Karapetyan Yerevan 1976 (hormat korban, tanpa mayat/gore, musik OFF).
// Setup lake/under/shore/pool satu danau koheren, shot terbang S4 8,17dtk, median 2,97. Dissolve 10f.
// Hook frame 0: troli-bus tenggelam jendela belakang + papan 20 DIVES, duo wetsuit besar.
// File di-generate gen-story.py — edit shot di gen-story.py lalu jalankan ulang.
export const FPS = 30;
export const TOTAL = 1745;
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
  raka: { name: "Raka (wetsuit teal, fakta)", scale: 0.97 },
  tommy: { name: "Tommy (wetsuit oranye, skeptis)", scale: 1.0 },
  phillips: { name: "Shavarsh Karapetyan (finswimmer)", scale: 1.0 },
  nav: { name: "Kamo (saudara, ferry ke tepi)", scale: 0.98 },
};
export const charDef = (id: string): CharDef => {
  const c = CHARACTERS[id];
  if (!c) throw new Error(`CharDef tidak dikenal: "${id}"`);
  return c;
};
export type CastMember = { who: string; action: string; pos: V3; rotY?: number; scale?: number };
export const CAST: Record<number, CastMember[]> = {
  1: [{ who: "raka", action: "point", pos: [-0.4, 0, 0.55] }, { who: "tommy", action: "shock", pos: [0.41, 0, 0.45] }, { who: "phillips", action: "idle", pos: [0, 0, -1.25] }],
  2: [{ who: "tommy", action: "point", pos: [-0.4, 0, 0.55] }, { who: "raka", action: "cross", pos: [0.41, 0, 0.45] }],
  3: [{ who: "raka", action: "point", pos: [-0.4, 0, 0.55] }, { who: "tommy", action: "shock", pos: [0.41, 0, 0.45] }, { who: "phillips", action: "idle", pos: [0, 0, -1.25] }],
  4: [{ who: "tommy", action: "shock", pos: [-1.55, 0, 0.35] }, { who: "raka", action: "point", pos: [-0.4, 0, 0.45] }, { who: "phillips", action: "idle", pos: [1.55, 0, 0.3] }],
  5: [{ who: "raka", action: "point", pos: [-0.4, 0, 0.5] }, { who: "tommy", action: "shock", pos: [0.41, 0, 0.42] }, { who: "phillips", action: "swim", pos: [-0.85, 0.75, -1.35] }],
  6: [{ who: "raka", action: "point", pos: [-0.4, 0, 0.52] }, { who: "tommy", action: "shock", pos: [0.41, 0, 0.44] }, { who: "phillips", action: "carry", pos: [0.55, 0.6, -1.25] }, { who: "nav", action: "wave", pos: [0.95, 0, -0.85] }],
  7: [{ who: "tommy", action: "shock", pos: [-0.4, 0, 0.55] }, { who: "raka", action: "point", pos: [0.41, 0, 0.45] }, { who: "phillips", action: "swim", pos: [-0.7, 0.62, -1.3] }],
  8: [{ who: "raka", action: "point", pos: [-0.4, 0, 0.52] }, { who: "tommy", action: "idle", pos: [0.41, 0, 0.44] }, { who: "nav", action: "carry", pos: [1.15, 0, -0.85] }, { who: "phillips", action: "swim", pos: [-0.8, 0.5, -1.35] }],
  9: [{ who: "raka", action: "point", pos: [-0.4, 0, 0.5] }, { who: "tommy", action: "shock", pos: [0.41, 0, 0.42] }, { who: "phillips", action: "carry", pos: [0, 0.55, -1.2] }, { who: "nav", action: "wave", pos: [0.95, 0, -0.9] }],
  10: [{ who: "tommy", action: "idle", pos: [-0.4, 0, 0.55] }, { who: "raka", action: "idle", pos: [0.41, 0, 0.45] }],
  11: [{ who: "raka", action: "idle", pos: [-0.4, 0, 0.52] }, { who: "tommy", action: "idle", pos: [0.41, 0, 0.44] }],
  12: [{ who: "raka", action: "idle", pos: [-0.4, 0, 0.52] }, { who: "tommy", action: "idle", pos: [0.41, 0, 0.44] }, { who: "phillips", action: "idle", pos: [0, 0, -0.95] }],
  13: [{ who: "tommy", action: "idle", pos: [-0.4, 0, 0.52] }, { who: "raka", action: "point", pos: [0.41, 0, 0.44] }, { who: "phillips", action: "swim", pos: [0, 0.45, -1.55] }],
  14: [{ who: "raka", action: "point", pos: [-0.4, 0, 0.52] }, { who: "tommy", action: "idle", pos: [0.41, 0, 0.44] }, { who: "phillips", action: "idle", pos: [0, 0, -1.0] }],
  15: [{ who: "tommy", action: "point", pos: [-0.4, 0, 0.52] }, { who: "raka", action: "idle", pos: [0.41, 0, 0.44] }, { who: "phillips", action: "idle", pos: [0, 0, -1.25] }],
  16: [{ who: "tommy", action: "idle", pos: [-0.4, 0, 0.52] }, { who: "raka", action: "idle", pos: [0.41, 0, 0.5] }, { who: "phillips", action: "idle", pos: [0, 0, -1.0] }]
};
export const castFor = (id: number): (CastMember & { rotY: number })[] =>
  (CAST[id] ?? []).map((m) => { charDef(m.who); return { ...m, rotY: 0 }; });

export type ShotDef = {
  n: number; a: number; b: number; light: "day";
  setup: "lake" | "under" | "shore" | "pool"; name: string;
  camA: V3; camB: V3; lookA: V3; lookB: V3; fov: number;
  onetake: { carry: string; inFrame: string; concept: string };
};
export const SHOTS: ShotDef[] = [
  { n: 1, a: 0, b: 77, light: "day", setup: "under", name: "HOOK bus tenggelam jendela belakang + papan 20 DIVES duo besar",
    camA: [0.15, 1.5, 4.05], camB: [0.05, 1.42, 3.72], lookA: [0, 1.25, -0.7], lookB: [0, 1.22, -0.7], fov: 52,
    onetake: { carry: "Troli-bus krem/merah setengah tenggelam, jendela belakang hero, silt+gelembung", inFrame: "Frame 0: duo 60-70%, bus tengah, Shavarsh berenang", concept: "HOOK bus tenggelam jendela belakang + papan 20 DIVES duo besar" } },
  { n: 2, a: 78, b: 155, light: "day", setup: "under", name: "Tommy: nobody dives into a bus, show proof",
    camA: [-0.55, 1.38, 4.05], camB: [-0.45, 1.33, 3.75], lookA: [-0.05, 1.18, -0.5], lookB: [-0.05, 1.15, -0.5], fov: 52,
    onetake: { carry: "Bus tetap di belakang duo", inFrame: "Tommy menuntut bukti", concept: "Tommy: nobody dives into a bus, show proof" } },
  { n: 3, a: 156, b: 244, light: "day", setup: "lake", name: "Because: juara finswimming tahan napas, monofin",
    camA: [0.55, 1.58, 3.85], camB: [0.42, 1.5, 3.15], lookA: [0, 1.3, -0.8], lookB: [0, 1.27, -0.8], fov: 50,
    onetake: { carry: "Papan FINSWIMMING CHAMPION + Shavarsh streamlined", inFrame: "Twist+because 5,26 dtk", concept: "Because: juara finswimming tahan napas, monofin" } },
  { n: 4, a: 245, b: 489, light: "day", setup: "lake", name: "TERBANG PANJANG bendungan -> danau -> bus jatuh 92 aboard",
    camA: [-1.75, 2.0, 4.8], camB: [1.75, 1.85, 4.45], lookA: [-0.9, 1.35, -1.3], lookB: [0.9, 1.3, -1.3], fov: 56,
    onetake: { carry: "Kamera meluncur: papan YEREVAN 1976 -> dam -> bus tenggelam", inFrame: "Danau padat pohon/bukit/gedung, 92 aboard", concept: "TERBANG PANJANG bendungan -> danau -> bus jatuh 92 aboard" } },
  { n: 5, a: 490, b: 618, light: "day", setup: "under", name: "Tendang jendela belakang + Tommy glass everywhere",
    camA: [1.05, 1.72, 3.75], camB: [0.82, 1.6, 3.1], lookA: [0, 1.32, -0.85], lookB: [0, 1.29, -0.85], fov: 50,
    onetake: { carry: "Jendela belakang pecah terbuka + papan REAR WINDOW", inFrame: "Kaki menendang kaca, serpih di bingkai", concept: "Tendang jendela belakang + Tommy glass everywhere" } },
  { n: 6, a: 619, b: 753, light: "day", setup: "under", name: "Tarik seseorang keluar, naik bernapas, menyelam lagi",
    camA: [-0.5, 1.58, 4.0], camB: [-0.4, 1.5, 3.55], lookA: [-0.08, 1.28, -0.8], lookB: [-0.06, 1.25, -0.8], fov: 52,
    onetake: { carry: "Shavarsh membawa penumpang ke permukaan, gelembung naik", inFrame: "Satu keluar, napas, turun lagi", concept: "Tarik seseorang keluar, naik bernapas, menyelam lagi" } },
  { n: 7, a: 754, b: 930, light: "day", setup: "under", name: "20x counter tally 25 detik lagi dan lagi",
    camA: [0.55, 1.5, 4.1], camB: [0.42, 1.44, 3.6], lookA: [0.1, 1.26, -0.8], lookB: [0.08, 1.23, -0.8], fov: 52,
    onetake: { carry: "Counter 20 DIVES tally terisi + bus", inFrame: "Tiap dive 25 detik berulang", concept: "20x counter tally 25 detik lagi dan lagi" } },
  { n: 8, a: 931, b: 1057, light: "day", setup: "shore", name: "Kamo bawa ke tepi, Shavarsh turun sendiri",
    camA: [-1.35, 1.7, 3.85], camB: [-1.05, 1.58, 3.45], lookA: [-0.05, 1.26, -0.75], lookB: [-0.05, 1.23, -0.75], fov: 52,
    onetake: { carry: "Perahu penyelamat + Kamo di tepi, kerumunan membantu", inFrame: "Kamo ferry ke shore", concept: "Kamo bawa ke tepi, Shavarsh turun sendiri" } },
  { n: 9, a: 1058, b: 1181, light: "day", setup: "shore", name: "37 ditarik keluar + 9 lolos jendela pecah",
    camA: [0.5, 1.6, 3.95], camB: [0.4, 1.53, 3.4], lookA: [0.05, 1.3, -0.8], lookB: [0.05, 1.27, -0.8], fov: 52,
    onetake: { carry: "Papan 37 PULLED OUT / 9 MORE ESCAPED", inFrame: "Angka penyelamatan tanpa pesta", concept: "37 ditarik keluar + 9 lolos jendela pecah" } },
  { n: 10, a: 1182, b: 1243, light: "day", setup: "shore", name: "Tommy: everyone alive right? hening lilin",
    camA: [-0.5, 1.35, 3.45], camB: [-0.42, 1.31, 3.25], lookA: [-0.04, 1.18, -0.55], lookB: [-0.04, 1.15, -0.55], fov: 52,
    onetake: { carry: "Lilin memorial mulai terlihat, tanpa SFX", inFrame: "Pertanyaan hormat, musik OFF", concept: "Tommy: everyone alive right? hening lilin" } },
  { n: 11, a: 1244, b: 1332, light: "day", setup: "shore", name: "Hanya 20 selamat, 46 tidak pulang, memorial",
    camA: [0.35, 1.62, 4.25], camB: [0.25, 1.55, 3.85], lookA: [0, 1.3, -0.85], lookB: [0, 1.27, -0.85], fov: 52,
    onetake: { carry: "Papan 20 SURVIVED / 46 REMEMBERED + lilin bunga", inFrame: "Beat korban: hening, kepala menunduk", concept: "Hanya 20 selamat, 46 tidak pulang, memorial" } },
  { n: 12, a: 1333, b: 1396, light: "day", setup: "shore", name: "Luka kaca pneumonia sepsis ranjang RS",
    camA: [-0.6, 2.25, 4.1], camB: [-0.5, 2.05, 3.7], lookA: [-0.05, 1.24, -0.75], lookB: [-0.05, 1.21, -0.75], fov: 52,
    onetake: { carry: "Ranjang + selimut bernapas pelan", inFrame: "Harga pengorbanan, tanpa gore", concept: "Luka kaca pneumonia sepsis ranjang RS" } },
  { n: 13, a: 1397, b: 1527, light: "day", setup: "pool", name: "Balapan sekali lagi, paru rusak karier tamat",
    camA: [1.25, 1.85, 3.9], camB: [0.95, 1.68, 3.4], lookA: [0.05, 1.28, -0.85], lookB: [0.05, 1.25, -0.85], fov: 52,
    onetake: { carry: "Kolam lane + rope kuning + papan ONE LAST RACE", inFrame: "Monofin finish, lalu berhenti", concept: "Balapan sekali lagi, paru rusak karier tamat" } },
  { n: 14, a: 1528, b: 1594, light: "day", setup: "pool", name: "Enam tahun namanya tak dikenal",
    camA: [-0.55, 1.45, 4.05], camB: [-0.46, 1.4, 3.72], lookA: [-0.05, 1.2, -0.6], lookB: [-0.05, 1.17, -0.6], fov: 52,
    onetake: { carry: "Papan SIX YEARS LATER + bendera kolam", inFrame: "Cerita diklasifikasikan", concept: "Enam tahun namanya tak dikenal" } },
  { n: 15, a: 1595, b: 1665, light: "day", setup: "lake", name: "Callback jendela bus jadi garis finish",
    camA: [0.45, 1.58, 4.05], camB: [0.36, 1.51, 3.6], lookA: [0.04, 1.3, -0.85], lookB: [0.04, 1.27, -0.85], fov: 52,
    onetake: { carry: "Bus + jendela belakang kembali, papan FINISH LINE", inFrame: "Taunt object callback", concept: "Callback jendela bus jadi garis finish" } },
  { n: 16, a: 1666, b: 1744, light: "day", setup: "shore", name: "PAYOFF ingat 20 dan 46, CTA suara",
    camA: [0.2, 1.55, 4.3], camB: [0.1, 1.47, 3.85], lookA: [0, 1.28, -0.8], lookB: [0, 1.25, -0.8], fov: 52,
    onetake: { carry: "Memorial lilin + papan 20/46, cahaya hangat, tanpa kartu UI", inFrame: "CTA suara saja, hormat korban", concept: "PAYOFF ingat 20 dan 46, CTA suara" } }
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
export const lightAt = (f: number): "day" => SHOTS[shotAt(f) - 1].light;
export const FLASHES: number[] = [];
export const flashAt = (_f: number): number => 0;
export const shakeAt = (_f: number): number => 0;
export const floatEnv = (_f: number): number => 0; // smooth parah: tanpa micro-wobble
export const fadeAt = (f: number): number => f < TOTAL - 15 ? 0 : smooth((f - (TOTAL - 15)) / 15);

// ---- talk windows (frame); Miles = talk 0 ----
const TALK_RAKA: [number, number][] = [[2, 76], [158, 243], [399, 487], [622, 686], [844, 929], [1060, 1123], [1246, 1331], [1458, 1525]];
const TALK_TOMMY: [number, number][] = [[80, 153], [336, 395], [556, 617], [757, 840], [998, 1056], [1184, 1241], [1400, 1454], [1597, 1664]];
export const rakaTalking = (f: number): boolean => TALK_RAKA.some(([a, b]) => f >= a && f < b);
export const tommyTalking = (f: number): boolean => TALK_TOMMY.some(([a, b]) => f >= a && f < b);
export const talkAt = (f: number): number => (rakaTalking(f) || tommyTalking(f)) ? rhubarbTalkAt(f) : 0;

// ---- Rhubarb lip-sync (cue -> openness 0/0,5/1); kosong = envelope ----
export const RHUBARB_CUES: [number, number][] = [[0.0,0], [0.49,0.5], [0.57,1], [1.11,0.5], [1.3,0], [1.49,0.5], [1.69,1], [1.79,0.5], [2.11,0], [2.671,0.5], [2.911,0], [3.151,1], [3.591,0.5], [3.931,0], [4.091,0.5], [4.191,1], [4.391,0], [4.631,0.5], [4.751,0], [4.871,0.5], [5.031,0], [5.262,1], [5.502,0.5], [5.962,0], [6.142,0.5], [6.242,1], [6.602,0.5], [6.822,0], [7.182,0.5], [7.302,1], [7.482,0.5], [7.882,0], [8.833,0.5], [9.163,1], [9.493,0], [9.813,0.5], [9.873,0], [10.293,0.5], [10.453,1], [10.593,0.5], [10.693,0], [11.198,0.5], [11.378,1], [11.498,0.5], [11.798,0], [11.938,0.5], [12.238,1], [12.618,0.5], [12.798,0], [13.31,0.5], [14.39,1], [14.45,0.5], [14.51,0], [14.57,0.5], [14.83,1], [15.07,0.5], [15.31,0], [15.71,0.5], [15.89,1], [16.01,0.5], [16.21,0], [16.754,0.5], [16.954,1], [17.114,0.5], [17.274,0], [17.514,0.5], [17.734,1], [17.894,0.5], [17.994,0], [18.538,0.5], [18.678,1], [18.898,0.5], [19.338,0], [19.678,0.5], [19.778,1], [20.018,0.5], [20.218,0], [20.723,0.5], [20.843,1], [21.003,0], [21.203,0.5], [21.403,0], [21.703,0.5], [21.923,1], [22.063,0.5], [22.163,0], [22.383,0.5], [22.623,1], [22.783,0], [23.014,0.5], [23.154,0], [23.234,0.5], [23.614,0], [23.754,1], [24.154,0.5], [24.254,0], [24.434,0.5], [24.674,1], [24.814,0.5], [24.974,0], [25.499,0.5], [25.659,1], [26.399,0.5], [26.609,0], [26.819,0.5], [27.199,1], [27.699,0], [28.137,0.5], [28.317,0], [28.557,0.5], [28.857,1], [29.637,0.5], [29.817,0], [30.237,0.5], [30.477,1], [30.657,0.5], [30.857,0], [31.222,0.5], [31.382,1], [31.742,0.5], [32.022,0], [32.302,0.5], [32.522,1], [32.782,0.5], [32.902,0], [33.256,0.5], [33.416,1], [33.876,0.5], [34.116,0], [34.376,0.5], [34.596,1], [34.776,0.5], [35.016,0], [35.845,0.5], [36.105,1], [36.425,0.5], [36.605,0], [36.765,0.5], [36.885,1], [37.025,0.5], [37.305,0], [37.835,0.5], [38.055,1], [38.295,0.5], [38.515,0], [38.595,0.5], [38.775,1], [38.935,0.5], [38.995,0], [39.482,0.5], [39.642,1], [40.162,0.5], [40.502,0], [40.622,0.5], [40.742,1], [40.982,0], [41.102,0.5], [41.222,0], [41.87,0.5], [41.99,0], [42.23,1], [42.63,0.5], [42.737,0], [42.843,0.5], [42.95,0], [43.27,1], [43.89,0.5], [44.07,0], [44.507,0.5], [44.687,1], [44.947,0], [45.087,0.5], [45.167,0], [45.587,0.5], [45.827,0], [46.027,1], [46.027,0.5], [46.207,0], [46.651,0.5], [46.791,1], [46.911,0.5], [47.231,0], [47.491,0.5], [47.811,1], [48.231,0.5], [48.371,0], [48.767,0.5], [48.947,0], [49.107,1], [49.247,0.5], [49.407,0], [49.687,0.5], [49.967,1], [50.327,0.5], [50.507,0], [50.995,0.5], [51.275,1], [51.515,0.5], [51.695,0], [51.855,0.5], [52.135,1], [52.375,0.5], [52.635,0], [53.242,0.5], [53.402,1], [53.742,0.5], [53.882,0], [54.262,0.5], [54.722,1], [54.962,0.5], [55.142,0], [55.622,0.5], [55.882,0], [56.082,1], [56.182,0.5], [56.362,0], [56.802,0.5], [56.922,1], [57.042,0.5], [57.262,0], [57.582,0.5], [57.642,1], [57.962,0]];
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
  raka: ["stern","neutral","stern","stern","stern","stern","stern","stern","stern","neutral","neutral","neutral","stern","stern","neutral","neutral"],
  tommy: ["shock","stern","shock","shock","shock","shock","shock","neutral","shock","neutral","neutral","neutral","neutral","neutral","stern","neutral"],
  phillips: ["stern","neutral","stern","neutral","stern","stern","stern","stern","stern","neutral","neutral","neutral","stern","neutral","stern","neutral"],
  nav: ["neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral"],
};
export const exprAt = (who: string, f: number): string => EXPR[who][shotAt(f) - 1] ?? "neutral";
export const rakaExpr = (f: number): string => exprAt("raka", f);
export const tommyExpr = (f: number): string => exprAt("tommy", f);
export const SHOT_DURATIONS = SHOTS.map((s) => s.b - s.a + 1);
export const CARRY = SHOTS.map((s) => s.onetake.carry);
