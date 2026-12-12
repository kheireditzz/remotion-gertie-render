// Video 140 Hiroo Onoda Lubang 1944-1974 (korban warga disebut, tanpa glorifikasi).
// Setup jungle/leaflet/calendar/surrender/payoff satu hutan Lubang koheren, shot terbang S4. Dissolve 10f.
// Hook frame 0: Onoda seragam+senapan tengah, selebaran jatuh, duo besar.
// File di-generate gen-story.py — edit shot di gen-story.py lalu jalankan ulang.
export const FPS = 30;
export const TOTAL = 1816;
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
  1: [{ who: "raka", action: "point", pos: [-0.402, 0, 0.55] }, { who: "tommy", action: "shock", pos: [0.41, 0, 0.45] }, { who: "phillips", action: "idle", pos: [0, 0, -0.5] }],
  2: [{ who: "tommy", action: "point", pos: [-0.4, 0, 0.55] }, { who: "raka", action: "cross", pos: [0.41, 0, 0.45] }, { who: "phillips", action: "idle", pos: [0, 0, -0.5] }],
  3: [{ who: "raka", action: "point", pos: [-0.405, 0, 0.5] }, { who: "tommy", action: "shock", pos: [0.43, 0, 0.4] }, { who: "phillips", action: "idle", pos: [0, 0, -0.5] }],
  4: [{ who: "tommy", action: "shock", pos: [-1.55, 0, 0.35] }, { who: "raka", action: "point", pos: [-0.405, 0, 0.45] }, { who: "phillips", action: "idle", pos: [0.65, 0, -0.6] }, { who: "nav", action: "point", pos: [1.55, 0, -0.4] }],
  5: [{ who: "raka", action: "point", pos: [-0.405, 0, 0.5] }, { who: "tommy", action: "shock", pos: [0.43, 0, 0.42] }, { who: "phillips", action: "idle", pos: [0, 0, -0.5] }],
  6: [{ who: "tommy", action: "point", pos: [-0.4, 0, 0.55] }, { who: "raka", action: "cross", pos: [0.41, 0, 0.45] }, { who: "phillips", action: "idle", pos: [0, 0, -0.5] }],
  7: [{ who: "raka", action: "point", pos: [-0.405, 0, 0.5] }, { who: "tommy", action: "idle", pos: [0.43, 0, 0.42] }, { who: "phillips", action: "cross", pos: [0, 0, -0.5] }],
  8: [{ who: "raka", action: "point", pos: [-0.408, 0, 0.45] }, { who: "tommy", action: "shock", pos: [0.44, 0, 0.38] }, { who: "phillips", action: "idle", pos: [0, 0, -0.5] }],
  9: [{ who: "tommy", action: "shock", pos: [-0.4, 0, 0.55] }, { who: "raka", action: "idle", pos: [0.41, 0, 0.45] }, { who: "phillips", action: "idle", pos: [0, 0, -0.5] }],
  10: [{ who: "raka", action: "point", pos: [-0.406, 0, 0.48] }, { who: "tommy", action: "shock", pos: [0.43, 0, 0.4] }],
  11: [{ who: "tommy", action: "point", pos: [-0.4, 0, 0.55] }, { who: "raka", action: "cross", pos: [0.41, 0, 0.45] }, { who: "phillips", action: "idle", pos: [0, 0, -0.5] }],
  12: [{ who: "raka", action: "point", pos: [-0.4, 0, 0.52] }, { who: "tommy", action: "idle", pos: [0.42, 0, 0.44] }, { who: "phillips", action: "cross", pos: [0, 0, -0.5] }],
  13: [{ who: "raka", action: "point", pos: [-0.406, 0, 0.48] }, { who: "tommy", action: "idle", pos: [0.43, 0, 0.42] }, { who: "phillips", action: "idle", pos: [0, 0, -0.5] }],
  14: [{ who: "raka", action: "point", pos: [-0.404, 0, 0.52] }, { who: "tommy", action: "idle", pos: [0.42, 0, 0.44] }, { who: "phillips", action: "idle", pos: [0, 0, -0.5] }, { who: "nav", action: "point", pos: [1.02, 0, -0.5] }],
  15: [{ who: "raka", action: "point", pos: [-0.408, 0, 0.45] }, { who: "tommy", action: "shock", pos: [0.44, 0, 0.4] }, { who: "phillips", action: "idle", pos: [-0.55, 0, -0.95] }, { who: "nav", action: "point", pos: [0.85, 0, -0.7] }],
  16: [{ who: "tommy", action: "shock", pos: [-0.4, 0, 0.55] }, { who: "raka", action: "idle", pos: [0.41, 0, 0.45] }, { who: "phillips", action: "idle", pos: [0, 0, -0.5] }, { who: "nav", action: "idle", pos: [1.02, 0, -0.5] }],
  17: [{ who: "raka", action: "point", pos: [-0.405, 0, 0.5] }, { who: "tommy", action: "wave", pos: [0.42, 0, 0.43] }, { who: "phillips", action: "idle", pos: [0, 0, -0.5] }],
  18: [{ who: "tommy", action: "point", pos: [-0.54, 0, 0.52] }, { who: "raka", action: "wave", pos: [0.41, 0, 0.5] }, { who: "phillips", action: "idle", pos: [0, 0, -0.5] }]
};
export const castFor = (id: number): (CastMember & { rotY: number })[] =>
  (CAST[id] ?? []).map((m) => { charDef(m.who); return { ...m, rotY: 0 }; });

export type ShotDef = {
  n: number; a: number; b: number; light: "calm" | "calm" | "silver" | "calm" | "night";
  setup: "jungle" | "leaflet" | "calendar" | "surrender" | "payoff"; name: string;
  camA: V3; camB: V3; lookA: V3; lookB: V3; fov: number;
  onetake: { carry: string; inFrame: string; concept: string };
};
export const SHOTS: ShotDef[] = [
  { n: 1, a: 0, b: 90, light: "calm", setup: "jungle", name: "HOOK Onoda seragam+senapan tengah, selebaran jatuh, duo besar",
    camA: [0.15, 1.45, 3.97], camB: [0.05, 1.38, 3.67], lookA: [0, 1.18, -0.55], lookB: [0, 1.15, -0.55], fov: 52,
    onetake: { carry: "Selebaran krem tepi merah jatuh (taunt object)", inFrame: "Frame 0: Onoda tengah, duo 60-70%, selebaran jatuh", concept: "HOOK Onoda seragam+senapan tengah, selebaran jatuh, duo besar" } },
  { n: 2, a: 91, b: 166, light: "calm", setup: "jungle", name: "Tommy: nobody misses a war ending",
    camA: [-0.55, 1.35, 4.02], camB: [-0.45, 1.3, 3.72], lookA: [-0.05, 1.15, -0.4], lookB: [-0.05, 1.12, -0.4], fov: 52,
    onetake: { carry: "Onoda + selebaran di tanah", inFrame: "Tommy menuntut bukti", concept: "Tommy: nobody misses a war ending" } },
  { n: 3, a: 167, b: 259, light: "calm", setup: "leaflet", name: "Because: selebaran hero THE WAR IS OVER dibuang",
    camA: [0.55, 1.55, 3.77], camB: [0.42, 1.48, 2.9], lookA: [0, 1.25, -0.7], lookB: [0, 1.22, -0.7], fov: 50,
    onetake: { carry: "Selebaran hero besar krem/merah 1945", inFrame: "Twist+because: selebaran dibuang", concept: "Because: selebaran hero THE WAR IS OVER dibuang" } },
  { n: 4, a: 260, b: 479, light: "calm", setup: "jungle", name: "TERBANG PANJANG desa Lubang ke kamp Onoda papan NEVER SURRENDER",
    camA: [-1.7, 1.95, 4.7], camB: [1.7, 1.8, 4.35], lookA: [-0.9, 1.3, -1.2], lookB: [0.9, 1.25, -1.2], fov: 56,
    onetake: { carry: "Kamera meluncur: papan LUBANG 1944 -> pondok desa -> kamp + papan NEVER SURRENDER", inFrame: "Hutan Filipina padat, palem, pondok, kamp", concept: "TERBANG PANJANG desa Lubang ke kamp Onoda papan NEVER SURRENDER" } },
  { n: 5, a: 480, b: 583, light: "calm", setup: "leaflet", name: "1945 selebaran hujan di hutan",
    camA: [-0.5, 1.6, 4.12], camB: [-0.4, 1.52, 3.82], lookA: [-0.1, 1.3, -0.8], lookB: [-0.08, 1.27, -0.8], fov: 52,
    onetake: { carry: "Selebaran jatuh banyak + hero 1945", inFrame: "Jepang menyerah 1945, selebaran hujan", concept: "1945 selebaran hujan di hutan" } },
  { n: 6, a: 584, b: 641, light: "calm", setup: "leaflet", name: "Tommy: read one and went home?",
    camA: [0.55, 1.3, 4.02], camB: [0.45, 1.25, 3.74], lookA: [0.05, 1.12, -0.4], lookB: [0.05, 1.1, -0.4], fov: 52,
    onetake: { carry: "Selebaran di tanah kamp", inFrame: "Tommy mengira pulang", concept: "Tommy: read one and went home?" } },
  { n: 7, a: 642, b: 742, light: "calm", setup: "leaflet", name: "FAKE: cap merah selebaran ditolak",
    camA: [-0.45, 1.5, 3.82], camB: [-0.35, 1.44, 2.95], lookA: [-0.05, 1.22, -0.65], lookB: [-0.05, 1.2, -0.65], fov: 50,
    onetake: { carry: "Papan FAKE? merah di atas selebaran", inFrame: "Terlatih propaganda: semua selebaran palsu", concept: "FAKE: cap merah selebaran ditolak" } },
  { n: 8, a: 743, b: 837, light: "calm", setup: "jungle", name: "Kelapa pisang beras petani lokal",
    camA: [0.5, 1.62, 3.67], camB: [0.4, 1.55, 2.82], lookA: [0, 1.3, -0.75], lookB: [0, 1.27, -0.75], fov: 50,
    onetake: { carry: "Tumpukan kelapa, pisang, karung beras di kamp", inFrame: "Bertahan dari kelapa/kulit pisang/beras lokal", concept: "Kelapa pisang beras petani lokal" } },
  { n: 9, a: 838, b: 1000, light: "calm", setup: "calendar", name: "Bukan heroik: sekitar 30 warga Lubang tewas",
    camA: [-0.55, 1.32, 4.02], camB: [-0.45, 1.27, 3.74], lookA: [-0.05, 1.12, -0.4], lookB: [-0.05, 1.1, -0.4], fov: 52,
    onetake: { carry: "Papan muram ABOUT 30 ISLANDERS KILLED", inFrame: "Koreksi heroik: korban warga disebut", concept: "Bukan heroik: sekitar 30 warga Lubang tewas" } },
  { n: 10, a: 1001, b: 1064, light: "calm", setup: "jungle", name: "Keluarga Lubang: perang tak berakhir",
    camA: [-0.5, 1.58, 3.92], camB: [-0.4, 1.5, 3.64], lookA: [-0.05, 1.28, -0.7], lookB: [-0.05, 1.25, -0.7], fov: 52,
    onetake: { carry: "Warga desa 2.98D + pondok di belakang duo", inFrame: "Keluarga lokal ikut menanggung", concept: "Keluarga Lubang: perang tak berakhir" } },
  { n: 11, a: 1065, b: 1129, light: "calm", setup: "jungle", name: "Tommy: why did nobody tell him?",
    camA: [0.55, 1.35, 4.02], camB: [0.45, 1.3, 3.74], lookA: [0.05, 1.15, -0.4], lookB: [0.05, 1.12, -0.4], fov: 52,
    onetake: { carry: "Kamp Onoda di belakang", inFrame: "Tommy bertanya kenapa tak diberitahu", concept: "Tommy: why did nobody tell him?" } },
  { n: 12, a: 1130, b: 1226, light: "calm", setup: "leaflet", name: "Surat foto keluarga koran ditolak",
    camA: [-0.55, 1.45, 4.07], camB: [-0.45, 1.38, 3.77], lookA: [-0.1, 1.18, -0.6], lookB: [-0.08, 1.15, -0.6], fov: 52,
    onetake: { carry: "Tumpukan amplop, bingkai foto, koran", inFrame: "Semua bukti ditolak", concept: "Surat foto keluarga koran ditolak" } },
  { n: 13, a: 1227, b: 1389, light: "calm", setup: "calendar", name: "Kalender 1945-1974 sendirian 1972",
    camA: [0.5, 1.55, 3.97], camB: [0.4, 1.48, 3.7], lookA: [0.1, 1.28, -0.8], lookB: [0.08, 1.25, -0.8], fov: 52,
    onetake: { carry: "Ubin kalender 1945 1955 1965 1972 1974 pop", inFrame: "Satu menyerah dua tewas sendirian 1972", concept: "Kalender 1945-1974 sendirian 1972" } },
  { n: 14, a: 1390, b: 1500, light: "calm", setup: "surrender", name: "Suzuki menemukan, Onoda minta komandan",
    camA: [0.5, 1.4, 4.02], camB: [0.4, 1.34, 3.74], lookA: [0, 1.16, -0.5], lookB: [0, 1.13, -0.5], fov: 52,
    onetake: { carry: "Suzuki (nav) di kanan kamp", inFrame: "Ditemukan tapi menuntut komandan", concept: "Suzuki menemukan, Onoda minta komandan" } },
  { n: 15, a: 1501, b: 1600, light: "calm", setup: "surrender", name: "9 Mar 1974 Taniguchi membebaskan tugas",
    camA: [-0.4, 1.75, 4.32], camB: [-0.3, 1.66, 4.02], lookA: [0, 1.35, -0.9], lookB: [0, 1.32, -0.9], fov: 54,
    onetake: { carry: "Papan MARCH 9 1974 + komandan memberi perintah", inFrame: "Perintah resmi mengakhiri tugas", concept: "9 Mar 1974 Taniguchi membebaskan tugas" } },
  { n: 16, a: 1601, b: 1668, light: "calm", setup: "surrender", name: "Tommy: one order stopped 29 years?",
    camA: [-0.5, 1.38, 4.02], camB: [-0.4, 1.32, 3.74], lookA: [-0.05, 1.15, -0.5], lookB: [-0.05, 1.12, -0.5], fov: 52,
    onetake: { carry: "Kalender 1945-1974 di belakang", inFrame: "Satu perintah menghentikan 29 tahun", concept: "Tommy: one order stopped 29 years?" } },
  { n: 17, a: 1669, b: 1734, light: "calm", setup: "leaflet", name: "Callback selebaran benar sejak awal",
    camA: [0.5, 1.5, 3.97], camB: [0.4, 1.43, 3.7], lookA: [0.05, 1.24, -0.65], lookB: [0.05, 1.21, -0.65], fov: 52,
    onetake: { carry: "Selebaran hero kembali cahaya emas papan TRUE ALL ALONG", inFrame: "Payoff callback selebaran", concept: "Callback selebaran benar sejak awal" } },
  { n: 18, a: 1735, b: 1815, light: "calm", setup: "leaflet", name: "PAYOFF ingat korban Lubang CTA suara",
    camA: [0.2, 1.5, 4.17], camB: [0.08, 1.4, 3.72], lookA: [0, 1.2, -0.55], lookB: [0, 1.16, -0.55], fov: 52,
    onetake: { carry: "Selebaran + warga desa, tanpa kartu UI", inFrame: "Duo ke kamera CTA suara, korban diingat", concept: "PAYOFF ingat korban Lubang CTA suara" } }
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
const TALK_RAKA: [number, number][] = [[2, 89], [170, 258], [404, 478], [644, 740], [907, 999], [1132, 1225], [1392, 1498], [1672, 1733]];
const TALK_TOMMY: [number, number][] = [[94, 165], [359, 399], [586, 640], [840, 902], [1067, 1127], [1337, 1388], [1603, 1667]];
export const rakaTalking = (f: number): boolean => TALK_RAKA.some(([a, b]) => f >= a && f < b);
export const tommyTalking = (f: number): boolean => TALK_TOMMY.some(([a, b]) => f >= a && f < b);
export const talkAt = (f: number): number => (rakaTalking(f) || tommyTalking(f)) ? rhubarbTalkAt(f) : 0;

// ---- Rhubarb lip-sync (cue -> openness 0/0,5/1); kosong = envelope ----
export const RHUBARB_CUES: [number, number][] = [[0.0,0], [0.49,0.5], [0.59,1], [0.79,0.5], [0.97,0], [1.07,0.5], [1.25,1], [1.41,0.5], [2.07,0], [2.31,0.5], [2.55,1], [2.85,0], [3.122,0.5], [3.402,0], [3.962,0.5], [4.222,1], [4.362,0.5], [4.502,0], [4.962,0.5], [5.082,1], [5.182,0.5], [5.362,0], [5.89,0.5], [6.43,1], [6.66,0.5], [6.89,0], [7.15,0.5], [7.47,1], [7.71,0.5], [8.03,0], [8.23,0.5], [8.45,0], [8.752,1], [8.852,0.5], [9.102,0], [9.612,0.5], [9.792,1], [10.132,0.5], [10.392,0], [10.632,0.5], [10.792,1], [11.152,0.5], [11.332,0], [11.392,0.5], [11.572,0], [11.956,1], [12.216,0.5], [12.456,0], [12.996,0.5], [13.216,0], [13.46,1], [13.66,0.5], [13.96,0], [14.28,0.5], [14.48,1], [14.76,0], [15.06,0.5], [15.2,0], [15.32,0.5], [15.5,1], [15.64,0.5], [15.84,0], [16.08,0.5], [16.32,1], [16.68,0.5], [16.94,0], [17.26,0.5], [17.58,1], [18.02,0.5], [18.46,0], [18.88,0.5], [19.02,1], [19.12,0.5], [19.3,0], [19.978,0.5], [20.058,1], [20.218,0.5], [20.438,0], [20.778,0.5], [20.998,1], [21.178,0], [21.47,0.5], [21.67,0], [22.13,0.5], [22.31,1], [22.47,0.5], [22.91,0], [23.23,0.5], [23.39,1], [23.83,0.5], [24.21,0], [24.33,0.5], [24.55,0], [24.83,1], [24.91,0.5], [25.13,0], [25.41,0.5], [25.87,0], [25.97,1], [26.15,0.5], [26.37,0], [26.69,0.5], [26.91,1], [27.13,0.5], [27.29,0], [27.47,0.5], [27.73,0], [28.011,1], [28.111,0.5], [28.251,0], [28.571,0.5], [28.951,1], [29.371,0.5], [29.811,0], [30.332,0.5], [30.432,1], [30.592,0], [30.852,0.5], [31.372,0], [31.542,0.5], [31.712,1], [32.072,0.5], [32.152,0], [32.352,0.5], [32.532,1], [32.832,0.5], [32.992,0], [33.052,0.5], [33.192,0], [33.458,1], [33.558,0.5], [33.678,0], [34.178,0.5], [34.258,1], [34.398,0.5], [34.698,0], [34.938,0.5], [35.118,1], [35.398,0], [35.578,0.5], [35.798,0], [36.198,0.5], [36.318,1], [36.678,0.5], [37.098,0], [37.418,0.5], [37.558,0], [37.73,1], [37.85,0.5], [37.99,0], [38.55,0.5], [38.69,1], [38.97,0], [39.23,0.5], [39.35,0], [39.99,0.5], [40.03,1], [40.25,0.5], [40.61,0], [40.75,0.5], [40.81,0], [40.985,1], [41.145,0.5], [41.285,0], [41.885,0.5], [42.045,1], [42.285,0], [42.505,0.5], [42.645,0], [42.845,0.5], [43.155,1], [43.465,0], [43.785,0.5], [44.005,0], [44.145,0.5], [44.325,0], [44.582,1], [44.882,0.5], [45.302,0], [45.702,0.5], [45.882,1], [46.082,0], [46.414,0.5], [46.614,0], [47.134,0.5], [47.474,1], [47.674,0.5], [48.034,0], [48.434,0.5], [48.574,1], [48.874,0.5], [49.274,0], [49.494,0.5], [49.774,0], [50.095,1], [50.235,0.5], [50.575,0], [50.808,0.5], [51.042,1], [51.275,0], [51.575,0.5], [51.715,0], [52.135,0.5], [52.535,1], [52.815,0.5], [52.975,0], [53.075,0.5], [53.175,0], [53.436,1], [53.596,0], [53.876,0.5], [53.996,0], [54.196,0.5], [54.336,1], [54.476,0.5], [55.376,0], [56.017,0.5], [56.317,0], [56.517,1], [56.577,0.5], [56.817,0], [56.937,0.5], [57.137,1], [57.437,0.5], [57.597,0], [58.396,0.5], [58.516,1], [58.656,0.5], [58.876,0], [59.296,0.5], [59.616,1], [60.056,0.5], [60.236,0]];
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
  raka: ["stern","neutral","stern","stern","stern","neutral","stern","stern","pained","pained","stern","stern","stern","stern","stern","neutral","smile","smile"],
  tommy: ["shock","stern","shock","shock","shock","stern","neutral","shock","pained","pained","stern","neutral","neutral","neutral","shock","shock","grin","grin"],
  phillips: ["neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","smile"],
  nav: ["neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","stern","neutral","neutral","neutral","neutral","neutral","neutral","smile"],
};
export const exprAt = (who: string, f: number): string => EXPR[who][shotAt(f) - 1] ?? "neutral";
export const rakaExpr = (f: number): string => exprAt("raka", f);
export const tommyExpr = (f: number): string => exprAt("tommy", f);
export const SHOT_DURATIONS = SHOTS.map((s) => s.b - s.a + 1);
export const CARRY = SHOTS.map((s) => s.onetake.carry);
