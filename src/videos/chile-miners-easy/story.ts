// Video 156 Chile miners orangutan Akar Kuning (first known case, bukan klaim sebab pasti).
// 1080x1920, 30 fps, TOTAL 1834 frame (61.13 dtk, timing NYATA dari voice-en/segments.json).
// 20 shot, median 2.60 dtk (Ricks 2,5-3,5), setup 4
// (surface / drill / shaft / refuge, satu tambang San Jose koheren),
// shot terbang panjang S4/S9 rig bor. Dissolve 10 frame tiap batas.
// Kamera smooth parah smootherstep, tanpa wobble. Hook frame 0: kapsul Fenix naik, Raka besar menunjuk, Tommy kaget.
// DUO: Raka menyatakan fakta, Tommy skeptis; penambang/penyelamat 2.98D. Lip-sync gated per
// pembicara (Rhubarb bila cues ada, else talk envelope); Miles talk=0.
// File di-generate gen-story.py — edit shot di gen-story.py lalu jalankan ulang.
export const FPS = 30;
export const TOTAL = 1834;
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
  1: [{ who: "raka", action: "point", pos: [-0.42, 0, 0.55] }, { who: "tommy", action: "shock", pos: [0.42, 0, 0.45] }],
  2: [{ who: "tommy", action: "point", pos: [-0.42, 0, 0.55] }, { who: "raka", action: "cross", pos: [0.42, 0, 0.45] }],
  3: [{ who: "raka", action: "point", pos: [-0.42, 0, 0.5] }, { who: "tommy", action: "shock", pos: [0.44, 0, 0.4] }],
  4: [{ who: "tommy", action: "shock", pos: [-1.6, 0, 0.35] }, { who: "raka", action: "point", pos: [-0.42, 0, 0.45] }, { who: "nav", action: "point", pos: [0.7, 0, -0.1] }, { who: "phillips", action: "idle", pos: [1.6, 0, 0.3] }],
  5: [{ who: "raka", action: "point", pos: [-0.42, 0, 0.5] }, { who: "tommy", action: "shock", pos: [0.44, 0, 0.42] }],
  6: [{ who: "raka", action: "point", pos: [-0.42, 0, 0.5] }, { who: "tommy", action: "idle", pos: [0.44, 0, 0.42] }, { who: "phillips", action: "idle", pos: [1.15, 0, -0.5] }],
  7: [{ who: "tommy", action: "point", pos: [-0.42, 0, 0.55] }, { who: "raka", action: "point", pos: [0.42, 0, 0.45] }],
  8: [{ who: "raka", action: "point", pos: [-0.42, 0, 0.48] }, { who: "tommy", action: "shock", pos: [0.44, 0, 0.4] }],
  9: [{ who: "tommy", action: "shock", pos: [-1.55, 0, 0.35] }, { who: "raka", action: "point", pos: [-0.42, 0, 0.45] }, { who: "nav", action: "point", pos: [0.7, 0, -0.1] }, { who: "phillips", action: "idle", pos: [1.55, 0, 0.3] }],
  10: [{ who: "raka", action: "point", pos: [-0.42, 0, 0.5] }, { who: "tommy", action: "shock", pos: [0.44, 0, 0.4] }],
  11: [{ who: "tommy", action: "point", pos: [-0.42, 0, 0.55] }, { who: "raka", action: "point", pos: [0.42, 0, 0.5] }],
  12: [{ who: "raka", action: "point", pos: [-0.42, 0, 0.5] }, { who: "tommy", action: "idle", pos: [0.44, 0, 0.42] }, { who: "nav", action: "wave", pos: [1.15, 0, -0.5] }],
  13: [{ who: "tommy", action: "point", pos: [-0.42, 0, 0.55] }, { who: "raka", action: "point", pos: [0.42, 0, 0.5] }],
  14: [{ who: "raka", action: "point", pos: [-0.42, 0, 0.5] }, { who: "tommy", action: "shock", pos: [0.44, 0, 0.4] }],
  15: [{ who: "tommy", action: "shock", pos: [-0.42, 0, 0.55] }, { who: "raka", action: "cross", pos: [0.42, 0, 0.45] }],
  16: [{ who: "raka", action: "point", pos: [-0.42, 0, 0.5] }, { who: "tommy", action: "idle", pos: [0.44, 0, 0.42] }],
  17: [{ who: "raka", action: "wave", pos: [-0.42, 0, 0.5] }, { who: "tommy", action: "shock", pos: [0.44, 0, 0.42] }, { who: "nav", action: "wave", pos: [-1.15, 0, -0.5] }],
  18: [{ who: "tommy", action: "shock", pos: [-0.42, 0, 0.55] }, { who: "raka", action: "idle", pos: [0.42, 0, 0.45] }],
  19: [{ who: "raka", action: "point", pos: [-0.42, 0, 0.52] }, { who: "tommy", action: "wave", pos: [0.42, 0, 0.45] }],
  20: [{ who: "tommy", action: "point", pos: [-0.5, 0, 0.52] }, { who: "raka", action: "wave", pos: [0.42, 0, 0.5] }, { who: "nav", action: "idle", pos: [0, 0, -0.2] }]
};
export const castFor = (id: number): (CastMember & { rotY: number })[] =>
  (CAST[id] ?? []).map((m) => { charDef(m.who); return { ...m, rotY: 0 }; });

export type ShotDef = {
  n: number; a: number; b: number; light: "calm" | "calm" | "silver" | "calm" | "night";
  setup: "surface" | "drill" | "shaft" | "refuge"; name: string;
  camA: V3; camB: V3; lookA: V3; lookB: V3; fov: number;
  onetake: { carry: string; inFrame: string; concept: string };
};
export const SHOTS: ShotDef[] = [
  { n: 1, a: 0, b: 85, light: "calm", setup: "surface", name: "HOOK kapsul Fenix naik, duo besar, papan 33/69",
    camA: [0.15, 1.5, 4.05], camB: [0.05, 1.42, 3.72], lookA: [0, 1.22, -0.6], lookB: [0, 1.18, -0.6], fov: 52,
    onetake: { carry: "Kapsul Fenix hero + catatan LOS 33", inFrame: "Frame 0: duo 60-70%, kapsul naik di poros, papan 33 MEN 69 DAYS", concept: "HOOK kapsul Fenix naik, duo besar, papan 33/69" } },
  { n: 2, a: 86, b: 160, light: "calm", setup: "surface", name: "Tommy: nobody survives, proof",
    camA: [-0.55, 1.38, 4.05], camB: [-0.45, 1.32, 3.72], lookA: [-0.05, 1.18, -0.45], lookB: [-0.05, 1.15, -0.45], fov: 52,
    onetake: { carry: "Kapsul + mulut terowongan tetap", inFrame: "Tommy menuntut bukti", concept: "Tommy: nobody survives, proof" } },
  { n: 3, a: 161, b: 229, light: "calm", setup: "drill", name: "Because: catatan naik mata bor",
    camA: [0.55, 1.6, 3.9], camB: [0.42, 1.52, 3.15], lookA: [0, 1.3, -0.8], lookB: [0, 1.26, -0.8], fov: 50,
    onetake: { carry: "Catatan LOS 33 terikat mata bor berputar", inFrame: "Twist+because: catatan kecil naik ke cahaya", concept: "Because: catatan naik mata bor" } },
  { n: 4, a: 230, b: 388, light: "calm", setup: "surface", name: "TERBANG runtuhan San Jose 5 Agu 2010",
    camA: [-1.8, 2.0, 4.8], camB: [1.8, 1.85, 4.4], lookA: [-0.9, 1.35, -1.3], lookB: [0.9, 1.28, -1.3], fov: 56,
    onetake: { carry: "Kamera meluncur: rig bor -> debu runtuhan -> papan 5 AUG 2010", inFrame: "Tambang Atacama padat, debu runtuhan di mulut terowongan", concept: "TERBANG runtuhan San Jose 5 Agu 2010" } },
  { n: 5, a: 389, b: 465, light: "calm", setup: "shaft", name: "700 m di bawah batu",
    camA: [-0.5, 1.65, 4.15], camB: [-0.4, 1.56, 3.82], lookA: [-0.1, 1.32, -0.85], lookB: [-0.08, 1.29, -0.85], fov: 52,
    onetake: { carry: "Poros vertikal + papan 700 m DOWN", inFrame: "Kedalaman mustahil divisualkan", concept: "700 m di bawah batu" } },
  { n: 6, a: 466, b: 549, light: "calm", setup: "refuge", name: "Refuge 32 Chile + 1 Bolivia",
    camA: [0.55, 1.45, 4.15], camB: [0.45, 1.38, 3.82], lookA: [0.05, 1.2, -0.55], lookB: [0.05, 1.17, -0.55], fov: 52,
    onetake: { carry: "Papan THE REFUGE + penambang latar", inFrame: "33 orang menunggu di refuge", concept: "Refuge 32 Chile + 1 Bolivia" } },
  { n: 7, a: 550, b: 707, light: "calm", setup: "refuge", name: "Ransum 2 hari direntangkan 17 hari",
    camA: [-0.55, 1.5, 4.05], camB: [-0.45, 1.43, 3.55], lookA: [-0.05, 1.22, -0.7], lookB: [-0.05, 1.19, -0.7], fov: 52,
    onetake: { carry: "Meja kaleng ransum + papan 2 DAYS OF FOOD", inFrame: "Makan apa? Ransum darurat dibagi", concept: "Ransum 2 hari direntangkan 17 hari" } },
  { n: 8, a: 708, b: 778, light: "calm", setup: "refuge", name: "Sendok kecil selang sehari, kalender",
    camA: [0.5, 1.7, 4.35], camB: [0.4, 1.6, 4.0], lookA: [0, 1.38, -0.95], lookB: [0, 1.35, -0.95], fov: 54,
    onetake: { carry: "Ubin DAY 1-17 pop berurutan + kaleng", inFrame: "Sehari makan, sehari tidak", concept: "Sendok kecil selang sehari, kalender" } },
  { n: 9, a: 779, b: 925, light: "calm", setup: "drill", name: "Bor pencari tidak menyerah",
    camA: [-1.7, 1.95, 4.7], camB: [1.7, 1.8, 4.35], lookA: [-0.85, 1.32, -1.25], lookB: [0.85, 1.26, -1.25], fov: 56,
    onetake: { carry: "Kamera meluncur menyusuri rig-rig bor", inFrame: "Probe drills berburu lewat batu keras", concept: "Bor pencari tidak menyerah" } },
  { n: 10, a: 926, b: 985, light: "calm", setup: "drill", name: "Bor kedelapan mengetuk refuge",
    camA: [-0.5, 1.6, 3.95], camB: [-0.4, 1.52, 3.25], lookA: [-0.05, 1.28, -0.8], lookB: [-0.05, 1.25, -0.8], fov: 50,
    onetake: { carry: "Mata bor + papan 8th DRILL TAP TAP", inFrame: "Ketukan pertama dari dunia atas", concept: "Bor kedelapan mengetuk refuge" } },
  { n: 11, a: 986, b: 1116, light: "calm", setup: "drill", name: "Bukti: catatan LOS 33 besar",
    camA: [0.55, 1.55, 4.1], camB: [0.45, 1.47, 3.7], lookA: [0, 1.3, -0.8], lookB: [0, 1.27, -0.8], fov: 52,
    onetake: { carry: "Catatan ESTAMOS BIEN EN EL REFUGIO LOS 33", inFrame: "Proof yang dituntut Tommy akhirnya muncul", concept: "Bukti: catatan LOS 33 besar" } },
  { n: 12, a: 1117, b: 1185, light: "calm", setup: "surface", name: "Penyelamatan dunia, bendera",
    camA: [-0.55, 1.5, 4.2], camB: [-0.45, 1.42, 3.85], lookA: [-0.05, 1.24, -0.7], lookB: [-0.05, 1.21, -0.7], fov: 54,
    onetake: { carry: "Bendera-bendera + kamp penyelamatan", inFrame: "Putus asa berubah jadi misi dunia", concept: "Penyelamatan dunia, bendera" } },
  { n: 13, a: 1186, b: 1329, light: "calm", setup: "shaft", name: "Kapsul mengangkat tiap orang",
    camA: [0.55, 1.5, 4.1], camB: [0.45, 1.42, 3.7], lookA: [0.05, 1.26, -0.75], lookB: [0.05, 1.23, -0.75], fov: 52,
    onetake: { carry: "Kapsul Fenix naik di poros transparan", inFrame: "Tidak memanjat: diangkat kapsul", concept: "Kapsul mengangkat tiap orang" } },
  { n: 14, a: 1330, b: 1406, light: "calm", setup: "shaft", name: "Fenix 53 cm, selebar bahu",
    camA: [-0.5, 1.6, 3.95], camB: [-0.4, 1.52, 3.3], lookA: [-0.05, 1.3, -0.8], lookB: [-0.05, 1.27, -0.8], fov: 50,
    onetake: { carry: "Papan FENIX ONLY 53 cm WIDE + kapsul", inFrame: "Tabung sempit selebar bahu manusia", concept: "Fenix 53 cm, selebar bahu" } },
  { n: 15, a: 1407, b: 1464, light: "calm", setup: "shaft", name: "Tommy: skinny tube?",
    camA: [0.55, 1.38, 4.05], camB: [0.45, 1.32, 3.72], lookA: [0.05, 1.18, -0.45], lookB: [0.05, 1.15, -0.45], fov: 52,
    onetake: { carry: "Kapsul sempit di belakang duo", inFrame: "Satu orang, lurus ke atas?", concept: "Tommy: skinny tube?" } },
  { n: 16, a: 1465, b: 1546, light: "calm", setup: "shaft", name: "15 menit naik 700 m",
    camA: [-0.35, 1.35, 4.3], camB: [-0.25, 1.85, 4.0], lookA: [0.1, 1.3, -0.9], lookB: [0.1, 1.75, -0.9], fov: 54,
    onetake: { carry: "Kapsul naik perlahan, kamera crane mengikuti", inFrame: "Lima belas menit sunyi ke atas", concept: "15 menit naik 700 m" } },
  { n: 17, a: 1547, b: 1625, light: "calm", setup: "surface", name: "13 Okt semua 33 ke cahaya",
    camA: [0.5, 1.55, 4.2], camB: [0.4, 1.47, 3.8], lookA: [0.05, 1.26, -0.7], lookB: [0.05, 1.23, -0.7], fov: 54,
    onetake: { carry: "Penambang hero helm+kacamata hitam, papan ALL 33 ALIVE", inFrame: "Semua mencapai cahaya hidup-hidup", concept: "13 Okt semua 33 ke cahaya" } },
  { n: 18, a: 1626, b: 1709, light: "calm", setup: "surface", name: "Tommy: 69 hari semua pulang?",
    camA: [-0.55, 1.4, 4.05], camB: [-0.45, 1.34, 3.72], lookA: [-0.05, 1.2, -0.5], lookB: [-0.05, 1.17, -0.5], fov: 52,
    onetake: { carry: "Papan 33 MEN 69 DAYS kembali", inFrame: "Takjub: setiap penambang pulang", concept: "Tommy: 69 hari semua pulang?" } },
  { n: 19, a: 1710, b: 1763, light: "calm", setup: "drill", name: "Callback catatan berkata benar",
    camA: [0.5, 1.5, 4.05], camB: [0.4, 1.43, 3.68], lookA: [0, 1.24, -0.65], lookB: [0, 1.21, -0.65], fov: 52,
    onetake: { carry: "Catatan LOS 33 besar kembali", inFrame: "Taunt object kembali: catatan itu benar", concept: "Callback catatan berkata benar" } },
  { n: 20, a: 1764, b: 1833, light: "calm", setup: "surface", name: "PAYOFF kapsul+catatan CTA suara",
    camA: [0.2, 1.55, 4.25], camB: [0.08, 1.45, 3.8], lookA: [0, 1.24, -0.6], lookB: [0, 1.2, -0.6], fov: 52,
    onetake: { carry: "Kapsul emas + catatan, tanpa kartu UI", inFrame: "Duo mengangguk, CTA suara saja", concept: "PAYOFF kapsul+catatan CTA suara" } }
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
const TALK_RAKA: [number, number][] = [[2, 84], [163, 228], [391, 464], [625, 706], [851, 924], [1055, 1115], [1265, 1328], [1467, 1545], [1713, 1761]];
const TALK_TOMMY: [number, number][] = [[89, 158], [328, 387], [552, 620], [782, 847], [988, 1050], [1188, 1261], [1409, 1462], [1628, 1708]];
export const rakaTalking = (f: number): boolean => TALK_RAKA.some(([a, b]) => f >= a && f < b);
export const tommyTalking = (f: number): boolean => TALK_TOMMY.some(([a, b]) => f >= a && f < b);
export const talkAt = (f: number): number => (rakaTalking(f) || tommyTalking(f)) ? rhubarbTalkAt(f) : 0;

// ---- Rhubarb lip-sync (cue -> openness 0/0,5/1); kosong = envelope ----
export const RHUBARB_CUES: [number, number][] = [[0.0,0], [0.71,0.5], [0.9,1], [1.09,0.5], [1.19,0], [1.55,0.5], [1.73,1], [2.21,0.5], [2.59,0], [3.451,0.5], [3.771,1], [4.131,0.5], [4.311,0], [4.731,0.5], [4.891,1], [4.991,0.5], [5.191,0], [5.591,0.5], [5.731,1], [5.991,0.5], [6.231,0], [6.451,0.5], [6.571,1], [6.851,0.5], [7.011,0], [7.151,0.5], [7.371,0], [7.743,1], [7.983,0.5], [8.133,0], [8.283,0.5], [9.043,0], [9.383,1], [9.683,0.5], [9.863,0], [10.043,0.5], [10.243,1], [10.543,0], [10.919,0.5], [11.059,0], [11.619,0.5], [11.759,1], [12.039,0.5], [12.319,0], [12.659,0.5], [12.779,0], [13.045,1], [13.245,0], [13.325,0.5], [13.425,0], [13.865,0.5], [14.145,1], [14.805,0.5], [14.912,0], [15.018,0.5], [15.125,1], [15.305,0], [15.621,0.5], [15.881,0], [16.381,0.5], [16.541,1], [16.761,0.5], [17.221,0], [17.481,0.5], [17.701,1], [17.761,0.5], [18.041,0], [18.6,0.5], [18.76,1], [19.26,0.5], [19.62,0], [19.82,0.5], [20.14,1], [20.4,0.5], [20.56,0], [20.993,0.5], [21.153,1], [21.293,0.5], [21.593,0], [22.013,0.5], [22.313,1], [22.533,0.5], [22.973,0], [23.69,0.5], [23.81,1], [23.97,0.5], [24.19,0], [24.55,0.5], [24.89,1], [25.25,0.5], [25.53,0], [25.71,0.5], [25.87,0], [26.053,1], [26.373,0.5], [26.773,0], [27.113,0.5], [27.533,1], [27.713,0.5], [27.893,0], [28.38,0.5], [28.6,0], [28.8,1], [28.94,0.5], [29.16,0], [29.38,0.5], [29.66,1], [29.88,0.5], [30.14,0], [30.44,0.5], [30.66,0], [30.956,1], [31.056,0.5], [31.336,0], [31.496,0.5], [31.876,1], [32.096,0.5], [32.256,0], [32.476,0.5], [32.676,0], [32.937,1], [33.037,0.5], [33.217,0], [33.477,0.5], [33.857,0], [33.997,1], [34.197,0], [34.397,0.5], [34.477,0], [34.577,0.5], [34.797,0], [35.163,1], [35.303,0], [35.523,0.5], [35.603,0], [35.703,0.5], [35.883,1], [36.103,0.5], [36.183,0], [36.643,0.5], [36.703,1], [36.963,0], [37.322,0.5], [37.482,0], [37.662,0.5], [37.882,1], [38.242,0.5], [38.522,0], [38.642,0.5], [38.942,1], [39.342,0], [39.597,0.5], [39.857,0], [40.537,0.5], [40.617,1], [40.877,0.5], [40.937,0], [41.057,0.5], [41.357,1], [41.577,0.5], [41.837,0], [42.269,0.5], [42.389,1], [42.629,0.5], [42.889,0], [43.189,0.5], [43.429,1], [43.729,0.5], [43.949,0], [44.4,0.5], [44.68,1], [44.88,0.5], [45.16,0], [45.76,0.5], [46.02,1], [46.18,0.5], [46.24,0], [46.48,0.5], [46.64,0], [46.96,1], [47.08,0.5], [47.34,0], [47.84,0.5], [47.94,1], [48.22,0.5], [48.54,0], [48.897,0.5], [49.017,1], [49.137,0], [49.397,0.5], [50.017,0], [50.937,0.5], [51.017,1], [51.097,0.5], [51.177,0], [51.637,0.5], [51.817,1], [52.037,0.5], [52.244,0], [52.45,0.5], [52.657,1], [53.377,0.5], [53.657,0], [54.261,0.5], [54.701,1], [55.061,0.5], [55.441,0], [55.801,0.5], [56.081,1], [56.361,0.5], [56.561,0], [57.086,0.5], [57.236,1], [57.386,0], [57.546,0.5], [57.686,0], [57.986,0.5], [58.146,1], [58.366,0.5], [58.506,0], [58.865,0.5], [59.145,0], [59.365,1], [59.445,0.5], [59.625,0], [60.025,0.5], [60.105,1], [60.185,0.5], [60.385,0], [60.745,0.5], [60.945,0]];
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
  raka: ["stern","neutral","stern","stern","stern","stern","stern","stern","stern","stern","smile","stern","stern","stern","neutral","stern","grin","smile","grin","grin"],
  tommy: ["shock","stern","shock","shock","shock","neutral","stern","shock","shock","shock","shock","neutral","stern","shock","shock","neutral","shock","shock","grin","grin"],
  phillips: ["neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","smile","smile"],
  nav: ["neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","smile","neutral","neutral","neutral","neutral","smile","neutral","neutral","smile"],
};
export const exprAt = (who: string, f: number): string => EXPR[who][shotAt(f) - 1] ?? "neutral";
export const rakaExpr = (f: number): string => exprAt("raka", f);
export const tommyExpr = (f: number): string => exprAt("tommy", f);
export const SHOT_DURATIONS = SHOTS.map((s) => s.b - s.a + 1);
export const CARRY = SHOTS.map((s) => s.onetake.carry);
