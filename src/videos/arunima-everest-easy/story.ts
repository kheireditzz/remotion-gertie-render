// Video 138 Arunima Sinha Everest (hormat, tanpa gore).
// 1080x1920, 30 fps, TOTAL 1613 frame (53.77 dtk, timing NYATA dari voice-en/segments.json).
// 19 shot, median 2.50 dtk (Ricks 2,5-3,5), setup 4
// (summit / train / hospital / climb, satu panggung salju koheren),
// shot terbang panjang S4 basecamp. Dissolve 10 frame tiap batas.
// Kamera smooth parah smootherstep, tanpa wobble. Hook frame 0: Arunima summit prostetik+bendera, Raka besar menunjuk, Tommy kaget.
// DUO: Raka menyatakan fakta, Tommy skeptis; Arunima 2.98D prostetik. Lip-sync gated per
// pembicara (Rhubarb bila cues ada, else talk envelope); Miles talk=0.
// File di-generate gen-story.py — edit shot di gen-story.py lalu jalankan ulang.
export const FPS = 30;
export const TOTAL = 1613;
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
  1: [{ who: "raka", action: "point", pos: [-0.402, 0, 0.55] }, { who: "tommy", action: "shock", pos: [0.41, 0, 0.45] }, { who: "nav", action: "idle", pos: [0, 0, -0.85] }],
  2: [{ who: "tommy", action: "point", pos: [-0.4, 0, 0.55] }, { who: "raka", action: "cross", pos: [0.41, 0, 0.45] }, { who: "nav", action: "idle", pos: [0, 0, -0.85] }],
  3: [{ who: "raka", action: "point", pos: [-0.402, 0, 0.55] }, { who: "tommy", action: "shock", pos: [0.41, 0, 0.45] }, { who: "nav", action: "idle", pos: [0, 0, -0.85] }],
  4: [{ who: "tommy", action: "shock", pos: [-1.55, 0, 0.35] }, { who: "raka", action: "point", pos: [-0.405, 0, 0.45] }, { who: "nav", action: "point", pos: [0.65, 0, -0.1] }, { who: "phillips", action: "idle", pos: [1.55, 0, 0.3] }],
  5: [{ who: "raka", action: "point", pos: [-0.402, 0, 0.55] }, { who: "tommy", action: "shock", pos: [0.41, 0, 0.45] }, { who: "nav", action: "idle", pos: [0, 0, -0.85] }],
  6: [{ who: "tommy", action: "shock", pos: [-0.4, 0, 0.55] }, { who: "raka", action: "cross", pos: [0.41, 0, 0.45] }, { who: "nav", action: "idle", pos: [0, 0, -0.85] }],
  7: [{ who: "raka", action: "point", pos: [-0.402, 0, 0.55] }, { who: "tommy", action: "shock", pos: [0.41, 0, 0.45] }, { who: "nav", action: "idle", pos: [0, 0, -0.85] }],
  8: [{ who: "raka", action: "point", pos: [-0.402, 0, 0.55] }, { who: "tommy", action: "shock", pos: [0.41, 0, 0.45] }, { who: "nav", action: "idle", pos: [0, 0, -0.85] }],
  9: [{ who: "tommy", action: "point", pos: [-0.4, 0, 0.55] }, { who: "raka", action: "idle", pos: [0.41, 0, 0.45] }, { who: "nav", action: "idle", pos: [0, 0, -0.85] }, { who: "phillips", action: "point", pos: [1.25, 0, -0.5] }],
  10: [{ who: "raka", action: "point", pos: [-0.402, 0, 0.55] }, { who: "tommy", action: "shock", pos: [0.41, 0, 0.45] }, { who: "nav", action: "idle", pos: [0, 0, -0.85] }],
  11: [{ who: "tommy", action: "shock", pos: [-0.4, 0, 0.55] }, { who: "raka", action: "cross", pos: [0.41, 0, 0.45] }, { who: "nav", action: "idle", pos: [0, 0, -0.85] }],
  12: [{ who: "raka", action: "point", pos: [-0.402, 0, 0.55] }, { who: "tommy", action: "idle", pos: [0.41, 0, 0.45] }, { who: "nav", action: "idle", pos: [0, 0, -0.85] }],
  13: [{ who: "raka", action: "point", pos: [-0.402, 0, 0.55] }, { who: "tommy", action: "shock", pos: [0.41, 0, 0.45] }, { who: "nav", action: "idle", pos: [0, 0, -0.85] }],
  14: [{ who: "tommy", action: "shock", pos: [-0.4, 0, 0.55] }, { who: "raka", action: "cross", pos: [0.41, 0, 0.45] }, { who: "nav", action: "idle", pos: [0, 0, -0.85] }],
  15: [{ who: "raka", action: "point", pos: [-0.402, 0, 0.55] }, { who: "tommy", action: "idle", pos: [0.41, 0, 0.45] }, { who: "nav", action: "idle", pos: [0, 0, -0.85] }],
  16: [{ who: "raka", action: "point", pos: [-0.402, 0, 0.55] }, { who: "tommy", action: "shock", pos: [0.41, 0, 0.45] }, { who: "nav", action: "idle", pos: [0, 0, -0.85] }],
  17: [{ who: "tommy", action: "shock", pos: [-0.4, 0, 0.55] }, { who: "raka", action: "idle", pos: [0.41, 0, 0.45] }, { who: "nav", action: "idle", pos: [0, 0, -0.85] }],
  18: [{ who: "raka", action: "point", pos: [-0.402, 0, 0.55] }, { who: "tommy", action: "wave", pos: [0.41, 0, 0.45] }, { who: "nav", action: "idle", pos: [0, 0, -0.85] }],
  19: [{ who: "tommy", action: "point", pos: [-0.54, 0, 0.52] }, { who: "raka", action: "wave", pos: [0.41, 0, 0.5] }, { who: "nav", action: "idle", pos: [0, 0, -0.15] }]
};
export const castFor = (id: number): (CastMember & { rotY: number })[] =>
  (CAST[id] ?? []).map((m) => { charDef(m.who); return { ...m, rotY: 0 }; });

export type ShotDef = {
  n: number; a: number; b: number; light: "calm" | "calm" | "silver" | "calm" | "night";
  setup: "summit" | "train" | "hospital" | "climb"; name: string;
  camA: V3; camB: V3; lookA: V3; lookB: V3; fov: number;
  onetake: { carry: string; inFrame: string; concept: string };
};
export const SHOTS: ShotDef[] = [
  { n: 1, a: 0, b: 88, light: "calm", setup: "summit", name: "HOOK Arunima puncak prostetik+bendera, duo besar",
    camA: [0.15, 1.45, 3.97], camB: [0.05, 1.38, 3.67], lookA: [0, 1.18, -0.55], lookB: [0, 1.15, -0.55], fov: 52,
    onetake: { carry: "Bendera India + prostetik Arunima (taunt object)", inFrame: "Frame 0: Arunima tengah summit, Raka 60-70% menunjuk, Tommy kaget", concept: "HOOK Arunima puncak prostetik+bendera, duo besar" } },
  { n: 2, a: 89, b: 165, light: "calm", setup: "summit", name: "Tommy: nobody climbs on one leg",
    camA: [-0.55, 1.35, 4.02], camB: [-0.45, 1.3, 3.72], lookA: [-0.05, 1.15, -0.4], lookB: [-0.05, 1.12, -0.4], fov: 52,
    onetake: { carry: "Arunima + bendera tetap di belakang duo", inFrame: "Tommy menuntut bukti, Raka menyilangkan lengan", concept: "Tommy: nobody climbs on one leg" } },
  { n: 3, a: 166, b: 232, light: "calm", setup: "climb", name: "Because: prostetik membawa ke puncak",
    camA: [0.55, 1.55, 3.77], camB: [0.42, 1.48, 2.9], lookA: [0, 1.25, -0.7], lookB: [0, 1.22, -0.7], fov: 50,
    onetake: { carry: "Prostetik hero karbon+crampon di salju", inFrame: "Twist+because: prostetik terbaca besar", concept: "Because: prostetik membawa ke puncak" } },
  { n: 4, a: 233, b: 448, light: "calm", setup: "climb", name: "TERBANG PANJANG basecamp voli ke kereta",
    camA: [-1.7, 1.95, 4.7], camB: [1.7, 1.8, 4.35], lookA: [-0.9, 1.3, -1.2], lookB: [0.9, 1.25, -1.2], fov: 56,
    onetake: { carry: "Kamera meluncur: papan ARUNIMA SINHA -> bola voli -> tenda basecamp", inFrame: "Basecamp padat tenda warna, Everest belakang", concept: "TERBANG PANJANG basecamp voli ke kereta" } },
  { n: 5, a: 449, b: 520, light: "calm", setup: "train", name: "Kereta April 2011 (tanpa gore)",
    camA: [-0.5, 1.6, 4.12], camB: [-0.4, 1.52, 3.82], lookA: [-0.1, 1.3, -0.8], lookB: [-0.08, 1.27, -0.8], fov: 52,
    onetake: { carry: "Kereta biru melintas + tas jatuh + papan APRIL 2011", inFrame: "Serangan diceritakan hormat, tanpa luka", concept: "Kereta April 2011 (tanpa gore)" } },
  { n: 6, a: 521, b: 573, light: "calm", setup: "train", name: "Tommy: survived that fall?",
    camA: [0.55, 1.3, 4.02], camB: [0.45, 1.25, 3.74], lookA: [0.05, 1.12, -0.4], lookB: [0.05, 1.1, -0.4], fov: 52,
    onetake: { carry: "Rel + kereta menjauh pagi terang", inFrame: "Tommy kaget dia selamat", concept: "Tommy: survived that fall?" } },
  { n: 7, a: 574, b: 662, light: "calm", setup: "hospital", name: "RS: amputasi diceritakan hormat",
    camA: [-0.45, 1.5, 3.82], camB: [-0.35, 1.44, 2.95], lookA: [-0.05, 1.22, -0.65], lookB: [-0.05, 1.2, -0.65], fov: 50,
    onetake: { carry: "Ranjang RS + prostetik di samping, tanpa luka", inFrame: "Arunima selamat, kaki kiri diamputasi", concept: "RS: amputasi diceritakan hormat" } },
  { n: 8, a: 663, b: 741, light: "calm", setup: "hospital", name: "Janji Everest dari RS",
    camA: [0.5, 1.62, 3.67], camB: [0.4, 1.55, 2.82], lookA: [0, 1.3, -0.75], lookB: [0, 1.27, -0.75], fov: 50,
    onetake: { carry: "Papan EVEREST + jendela gunung RS", inFrame: "Janji mustahil: Everest", concept: "Janji Everest dari RS" } },
  { n: 9, a: 742, b: 888, light: "calm", setup: "climb", name: "Seriously? Latihan Bachendri Pal",
    camA: [-0.55, 1.32, 4.02], camB: [-0.45, 1.27, 3.74], lookA: [-0.05, 1.12, -0.4], lookB: [-0.05, 1.1, -0.4], fov: 52,
    onetake: { carry: "Mentor + tali tetap + tangga salju", inFrame: "Tommy ragu, Raka: latihan dengan Bachendri Pal", concept: "Seriously? Latihan Bachendri Pal" } },
  { n: 10, a: 889, b: 963, light: "calm", setup: "climb", name: "Dua tahun langkah demi langkah",
    camA: [-0.5, 1.58, 3.92], camB: [-0.4, 1.5, 3.64], lookA: [-0.05, 1.28, -0.7], lookB: [-0.05, 1.25, -0.7], fov: 52,
    onetake: { carry: "Ubin STEP 1-5 + papan TWO YEARS", inFrame: "Kekuatan dibangun ulang bertahap", concept: "Dua tahun langkah demi langkah" } },
  { n: 11, a: 964, b: 1043, light: "calm", setup: "climb", name: "Es, udara tipis, prostetik?",
    camA: [0.55, 1.35, 4.02], camB: [0.45, 1.3, 3.74], lookA: [0.05, 1.15, -0.4], lookB: [0.05, 1.12, -0.4], fov: 52,
    onetake: { carry: "Tabung oksigen + angin salju", inFrame: "Tommy menyebut tiga rintangan", concept: "Es, udara tipis, prostetik?" } },
  { n: 12, a: 1044, b: 1114, light: "calm", setup: "climb", name: "Setiap langkah gigit es",
    camA: [-0.55, 1.45, 4.07], camB: [-0.45, 1.38, 3.77], lookA: [-0.1, 1.18, -0.6], lookB: [-0.08, 1.15, -0.6], fov: 52,
    onetake: { carry: "Crampon prostetik gigit es + tali merah", inFrame: "Grip es terbaca close", concept: "Setiap langkah gigit es" } },
  { n: 13, a: 1115, b: 1214, light: "calm", setup: "summit", name: "21 Mei 2013 puncak",
    camA: [0.5, 1.55, 3.97], camB: [0.4, 1.48, 3.7], lookA: [0.1, 1.28, -0.8], lookB: [0.08, 1.25, -0.8], fov: 52,
    onetake: { carry: "Papan 21 MAY 2013 + bendera puncak", inFrame: "Arunima mencapai summit Everest", concept: "21 Mei 2013 puncak" } },
  { n: 14, a: 1215, b: 1275, light: "calm", setup: "summit", name: "First female amputee?",
    camA: [-0.55, 1.32, 4.02], camB: [-0.45, 1.27, 3.74], lookA: [-0.05, 1.12, -0.4], lookB: [-0.05, 1.1, -0.4], fov: 52,
    onetake: { carry: "Papan FIRST FEMALE AMPUTEE", inFrame: "Tommy takjub rekor", concept: "First female amputee?" } },
  { n: 15, a: 1276, b: 1344, light: "calm", setup: "summit", name: "Bendera India di atas awan",
    camA: [0.5, 1.4, 4.02], camB: [0.4, 1.34, 3.74], lookA: [0, 1.16, -0.5], lookB: [0, 1.13, -0.5], fov: 52,
    onetake: { carry: "Bendera tricolour berkibar besar", inFrame: "Bendera India terangkat di puncak", concept: "Bendera India di atas awan" } },
  { n: 16, a: 1345, b: 1407, light: "calm", setup: "summit", name: "Puncak tiap benua",
    camA: [-0.4, 1.75, 4.32], camB: [-0.3, 1.66, 4.02], lookA: [0, 1.35, -0.9], lookB: [0, 1.32, -0.9], fov: 54,
    onetake: { carry: "Tujuh puncak mini + papan SEVEN SUMMITS", inFrame: "Seven Summits dimulai", concept: "Puncak tiap benua" } },
  { n: 17, a: 1408, b: 1459, light: "calm", setup: "summit", name: "All seven summits?",
    camA: [-0.5, 1.38, 4.02], camB: [-0.4, 1.32, 3.74], lookA: [-0.05, 1.15, -0.5], lookB: [-0.05, 1.12, -0.5], fov: 52,
    onetake: { carry: "Tujuh puncak mini tetap terlihat", inFrame: "Tommy menghitung tujuh", concept: "All seven summits?" } },
  { n: 18, a: 1460, b: 1527, light: "calm", setup: "summit", name: "Padma Shri",
    camA: [0.5, 1.5, 3.97], camB: [0.4, 1.43, 3.7], lookA: [0.05, 1.24, -0.65], lookB: [0.05, 1.21, -0.65], fov: 52,
    onetake: { carry: "Medali Padma Shri + papan PADMA SHRI 2015", inFrame: "Penghargaan India", concept: "Padma Shri" } },
  { n: 19, a: 1528, b: 1612, light: "calm", setup: "summit", name: "PAYOFF prostetik+bendera, CTA suara",
    camA: [0.2, 1.5, 4.17], camB: [0.08, 1.4, 3.72], lookA: [0, 1.2, -0.55], lookB: [0, 1.16, -0.55], fov: 52,
    onetake: { carry: "Prostetik + bendera India kembali, cahaya emas, tanpa kartu UI", inFrame: "Duo mengangguk ke kamera, CTA suara saja", concept: "PAYOFF prostetik+bendera, CTA suara" } }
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
const TALK_RAKA: [number, number][] = [[2, 86], [168, 230], [385, 447], [576, 661], [810, 886], [1046, 1113], [1278, 1343], [1462, 1526]];
const TALK_TOMMY: [number, number][] = [[91, 164], [321, 380], [523, 571], [744, 806], [966, 1042], [1218, 1274], [1410, 1458]];
export const rakaTalking = (f: number): boolean => TALK_RAKA.some(([a, b]) => f >= a && f < b);
export const tommyTalking = (f: number): boolean => TALK_TOMMY.some(([a, b]) => f >= a && f < b);
export const talkAt = (f: number): number => (rakaTalking(f) || tommyTalking(f)) ? rhubarbTalkAt(f) : 0;

// ---- Rhubarb lip-sync (cue -> openness 0/0,5/1); kosong = envelope ----
export const RHUBARB_CUES: [number, number][] = [[0.0,0], [0.49,0.5], [0.77,1], [0.99,0.5], [1.15,0], [1.35,0.5], [1.63,0], [1.77,1], [1.97,0.5], [2.31,0], [3.03,0.5], [3.27,0], [3.51,1], [3.83,0.5], [4.11,0], [4.35,0.5], [4.51,1], [4.65,0.5], [4.85,0], [5.13,0.5], [5.23,1], [5.37,0], [5.602,0.5], [5.822,0], [6.002,0.5], [6.442,1], [6.702,0.5], [7.022,0], [7.182,0.5], [7.282,1], [7.362,0.5], [7.542,0], [8.166,0.5], [8.486,1], [8.806,0.5], [9.046,0], [9.386,0.5], [9.666,1], [9.926,0.5], [10.146,0], [10.703,0.5], [10.863,1], [11.283,0.5], [11.403,0], [11.643,0.5], [11.843,1], [12.103,0], [12.343,0.5], [12.523,0], [13.119,0.5], [13.239,0], [13.479,1], [13.619,0.5], [14.019,0], [14.179,0.5], [14.339,1], [14.519,0.5], [14.579,0], [15.053,0.5], [15.173,1], [15.333,0.5], [15.773,0], [16.253,0.5], [16.513,1], [16.653,0.5], [16.793,0], [16.873,0.5], [17.033,1], [17.213,0], [17.428,0.5], [17.628,0], [17.948,0.5], [18.428,1], [18.688,0.5], [18.908,0], [19.315,0.5], [19.595,1], [19.935,0], [20.175,0.5], [20.275,0], [20.735,0.5], [21.355,1], [21.495,0.5], [21.675,0], [22.172,0.5], [22.272,1], [22.572,0], [22.772,0.5], [22.892,0], [23.032,0.5], [23.192,1], [23.612,0.5], [23.952,0], [24.803,0.5], [24.923,1], [25.003,0.5], [25.323,0], [25.523,0.5], [25.683,1], [26.103,0], [26.343,0.5], [26.463,0], [27.549,0.5], [27.609,1], [27.809,0.5], [27.969,0], [28.309,0.5], [28.509,0], [28.689,1], [28.749,0.5], [29.109,0], [29.692,0.5], [29.812,1], [29.952,0.5], [30.192,0], [30.472,0.5], [30.732,1], [30.912,0.5], [31.172,0], [31.532,0.5], [31.752,1], [31.972,0], [32.198,0.5], [32.358,0], [33.118,0.5], [33.218,1], [33.458,0.5], [33.738,0], [33.918,0.5], [34.378,1], [34.598,0], [34.871,0.5], [35.171,0], [35.651,0.5], [35.871,1], [36.111,0.5], [36.231,0], [36.351,0.5], [36.591,1], [36.791,0.5], [36.931,0], [37.464,0.5], [37.684,1], [38.004,0], [38.124,0.5], [38.604,0], [39.324,0.5], [39.584,1], [39.924,0.5], [40.204,0], [40.711,0.5], [40.931,1], [41.371,0.5], [42.131,0], [42.231,0.5], [42.371,0], [42.606,1], [42.806,0], [43.066,0.5], [43.166,0], [43.366,0.5], [43.726,1], [43.886,0.5], [44.206,0], [44.386,0.5], [44.586,0], [44.91,1], [45.09,0.5], [45.33,0], [45.49,0.5], [45.61,1], [45.85,0.5], [46.11,0], [46.21,0.5], [46.51,1], [46.75,0], [47.011,0.5], [47.211,0], [47.671,0.5], [48.191,0], [48.311,1], [48.491,0], [48.75,0.5], [48.89,0], [49.27,0.5], [49.33,0], [49.59,1], [49.77,0.5], [49.93,0], [50.07,0.5], [50.23,1], [50.57,0.5], [50.79,0], [51.501,0.5], [51.601,0], [51.721,1], [51.761,0.5], [51.981,0], [52.131,0.5], [52.281,1], [52.661,0.5], [52.901,0], [53.201,0.5], [53.501,0]];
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
