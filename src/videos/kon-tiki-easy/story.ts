// Video 145 Kon-Tiki 1947 (possible, bukan proved origin; genetika Asia).
// Setup raft/build/reef/map satu rakit Pasifik koheren, shot terbang S4. Dissolve 10f.
// Hook frame 0: Heyerdahl tengah rakit, layar wajah Kon-Tiki, duo besar, sembilan log.
// File di-generate gen-story.py — edit shot di gen-story.py lalu jalankan ulang.
export const FPS = 30;
export const TOTAL = 1771;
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
  3: [{ who: "raka", action: "wave", pos: [-0.405, 0, 0.5] }, { who: "tommy", action: "shock", pos: [0.43, 0, 0.4] }, { who: "phillips", action: "idle", pos: [0, 0, -0.5] }],
  4: [{ who: "tommy", action: "shock", pos: [-1.55, 0, 0.35] }, { who: "raka", action: "wave", pos: [-0.405, 0, 0.45] }, { who: "phillips", action: "idle", pos: [0.65, 0, -0.6] }, { who: "nav", action: "point", pos: [1.55, 0, -0.4] }],
  5: [{ who: "raka", action: "wave", pos: [-0.405, 0, 0.5] }, { who: "tommy", action: "shock", pos: [0.43, 0, 0.42] }, { who: "phillips", action: "idle", pos: [0, 0, -0.5] }, { who: "nav", action: "wave", pos: [1.02, 0, -0.5] }],
  6: [{ who: "tommy", action: "wave", pos: [-0.4, 0, 0.55] }, { who: "raka", action: "cross", pos: [0.41, 0, 0.45] }, { who: "phillips", action: "idle", pos: [0, 0, -0.5] }],
  7: [{ who: "raka", action: "wave", pos: [-0.405, 0, 0.5] }, { who: "tommy", action: "idle", pos: [0.43, 0, 0.42] }, { who: "phillips", action: "wave", pos: [0, 0, -0.5] }],
  8: [{ who: "raka", action: "wave", pos: [-0.408, 0, 0.45] }, { who: "tommy", action: "shock", pos: [0.44, 0, 0.38] }, { who: "phillips", action: "idle", pos: [0, 0, -0.5] }],
  9: [{ who: "tommy", action: "shock", pos: [-0.4, 0, 0.55] }, { who: "raka", action: "wave", pos: [0.41, 0, 0.45] }, { who: "phillips", action: "idle", pos: [0, 0, -0.5] }],
  10: [{ who: "raka", action: "wave", pos: [-0.406, 0, 0.48] }, { who: "tommy", action: "shock", pos: [0.43, 0, 0.4] }, { who: "phillips", action: "idle", pos: [0, 0, -0.5] }],
  11: [{ who: "tommy", action: "wave", pos: [-0.4, 0, 0.55] }, { who: "raka", action: "cross", pos: [0.41, 0, 0.45] }, { who: "phillips", action: "idle", pos: [0, 0, -0.5] }],
  12: [{ who: "raka", action: "wave", pos: [-0.4, 0, 0.52] }, { who: "tommy", action: "shock", pos: [0.42, 0, 0.44] }, { who: "phillips", action: "idle", pos: [0, 0, -0.5] }],
  13: [{ who: "raka", action: "wave", pos: [-0.406, 0, 0.48] }, { who: "tommy", action: "idle", pos: [0.43, 0, 0.42] }, { who: "phillips", action: "wave", pos: [0, 0, -0.5] }, { who: "nav", action: "wave", pos: [1.02, 0, -0.5] }],
  14: [{ who: "tommy", action: "wave", pos: [-0.4, 0, 0.55] }, { who: "raka", action: "cross", pos: [0.41, 0, 0.45] }, { who: "phillips", action: "idle", pos: [0, 0, -0.5] }],
  15: [{ who: "raka", action: "wave", pos: [-0.408, 0, 0.45] }, { who: "tommy", action: "shock", pos: [0.44, 0, 0.4] }, { who: "phillips", action: "idle", pos: [0, 0, -0.5] }],
  16: [{ who: "raka", action: "wave", pos: [-0.405, 0, 0.5] }, { who: "tommy", action: "idle", pos: [0.42, 0, 0.43] }, { who: "phillips", action: "idle", pos: [0, 0, -0.5] }],
  17: [{ who: "tommy", action: "shock", pos: [-0.4, 0, 0.52] }, { who: "raka", action: "wave", pos: [0.41, 0, 0.48] }, { who: "phillips", action: "wave", pos: [0, 0, -0.5] }],
  18: [{ who: "tommy", action: "wave", pos: [-0.54, 0, 0.52] }, { who: "raka", action: "wave", pos: [0.41, 0, 0.5] }, { who: "phillips", action: "wave", pos: [0, 0, -0.5] }]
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
  { n: 1, a: 0, b: 80, light: "calm", setup: "raft", name: "HOOK Heyerdahl tengah rakit layar wajah Kon-Tiki duo besar",
    camA: [0.15, 1.45, 3.97], camB: [0.05, 1.38, 3.67], lookA: [0, 1.15, -0.55], lookB: [0, 1.15, -0.55], fov: 52,
    onetake: { carry: "Sembilan log balsa foreground + layar wajah (taunt object)", inFrame: "Frame 0: Heyerdahl tengah, duo 60-70%, log terlihat", concept: "HOOK Heyerdahl tengah rakit layar wajah Kon-Tiki duo besar" } },
  { n: 2, a: 81, b: 137, light: "calm", setup: "raft", name: "Tommy: logs sink show proof",
    camA: [-0.55, 1.35, 4.02], camB: [-0.45, 1.3, 3.72], lookA: [-0.05, 1.15, -0.4], lookB: [-0.05, 1.12, -0.4], fov: 52,
    onetake: { carry: "Log + lashing hemp di foreground", inFrame: "Tommy menuntut bukti", concept: "Tommy: logs sink show proof" } },
  { n: 3, a: 138, b: 232, light: "calm", setup: "raft", name: "Because: sembilan log tanpa paku",
    camA: [0.55, 1.55, 3.77], camB: [0.42, 1.48, 2.9], lookA: [0, 1.25, -0.7], lookB: [0, 1.22, -0.7], fov: 50,
    onetake: { carry: "Papan hero NINE LOGS NO NAILS pop", inFrame: "Twist+because: lashing hemp tanpa paku", concept: "Because: sembilan log tanpa paku" } },
  { n: 4, a: 233, b: 463, light: "calm", setup: "build", name: "TERBANG PANJANG dermaga Callao ke rakit papan IT WILL SINK",
    camA: [-1.7, 1.95, 4.7], camB: [1.7, 1.8, 4.35], lookA: [-0.9, 1.3, -1.2], lookB: [0.9, 1.25, -1.2], fov: 56,
    onetake: { carry: "Kamera meluncur: tong dermaga -> rakit -> papan IT WILL SINK", inFrame: "Teori 1947 + ahli bilang tenggelam", concept: "TERBANG PANJANG dermaga Callao ke rakit papan IT WILL SINK" } },
  { n: 5, a: 464, b: 549, light: "calm", setup: "build", name: "Callao Peru 28 April 1947 berangkat",
    camA: [-0.5, 1.6, 4.12], camB: [-0.4, 1.52, 3.82], lookA: [-0.1, 1.3, -0.8], lookB: [-0.08, 1.27, -0.8], fov: 52,
    onetake: { carry: "Papan CALLAO PERU + dermaga", inFrame: "Enam orang berangkat dari Callao", concept: "Callao Peru 28 April 1947 berangkat" } },
  { n: 6, a: 550, b: 604, light: "calm", setup: "raft", name: "Tommy: six men wood and rope",
    camA: [0.55, 1.3, 4.02], camB: [0.45, 1.25, 3.74], lookA: [0.05, 1.12, -0.4], lookB: [0.05, 1.1, -0.4], fov: 52,
    onetake: { carry: "Awak rakit di tepi dek", inFrame: "Tommy heran kayu dan tali", concept: "Tommy: six men wood and rope" } },
  { n: 7, a: 605, b: 712, light: "calm", setup: "raft", name: "Kabin bambu layar persegi arus laut",
    camA: [-0.45, 1.5, 3.82], camB: [-0.35, 1.44, 2.95], lookA: [-0.05, 1.22, -0.65], lookB: [-0.05, 1.2, -0.65], fov: 50,
    onetake: { carry: "Layar wajah Kon-Tiki + kabin anyaman", inFrame: "Kabin bambu satu layar persegi arus", concept: "Kabin bambu layar persegi arus laut" } },
  { n: 8, a: 713, b: 800, light: "calm", setup: "raft", name: "Badai hiu paus rakit menunggang ombak",
    camA: [0.5, 1.62, 3.67], camB: [0.4, 1.55, 2.82], lookA: [0, 1.3, -0.75], lookB: [0, 1.27, -0.75], fov: 50,
    onetake: { carry: "Sirip hiu kanan ekor paus kiri ikan terbang", inFrame: "Badai hiu paus dilewati", concept: "Badai hiu paus rakit menunggang ombak" } },
  { n: 9, a: 801, b: 950, light: "calm", setup: "raft", name: "Steer barely centreboard naik turun",
    camA: [-0.55, 1.32, 4.02], camB: [-0.45, 1.27, 3.74], lookA: [-0.05, 1.12, -0.4], lookB: [-0.05, 1.1, -0.4], fov: 52,
    onetake: { carry: "Papan STEER BARELY + centreboard sisi rakit", inFrame: "Kemudi nyaris papan bawah dek", concept: "Steer barely centreboard naik turun" } },
  { n: 10, a: 951, b: 1033, light: "calm", setup: "raft", name: "101 hari ubin DAY 0 sampai 101",
    camA: [-0.5, 1.58, 3.92], camB: [-0.4, 1.5, 3.64], lookA: [-0.05, 1.28, -0.7], lookB: [-0.05, 1.25, -0.7], fov: 52,
    onetake: { carry: "Ubin DAY 0 25 50 75 101 pop berurutan", inFrame: "101 hari sekitar 4300 mil", concept: "101 hari ubin DAY 0 sampai 101" } },
  { n: 11, a: 1034, b: 1080, light: "calm", setup: "reef", name: "Tommy: then land pulau di horizon",
    camA: [0.55, 1.35, 4.02], camB: [0.45, 1.3, 3.74], lookA: [0.05, 1.15, -0.4], lookB: [0.05, 1.12, -0.4], fov: 52,
    onetake: { carry: "Pulau palem Raroia muncul belakang", inFrame: "Tommy bertanya daratan", concept: "Tommy: then land pulau di horizon" } },
  { n: 12, a: 1081, b: 1174, light: "calm", setup: "reef", name: "7 Agustus menabrak karang Raroia",
    camA: [-0.55, 1.45, 4.07], camB: [-0.45, 1.38, 3.77], lookA: [-0.1, 1.18, -0.6], lookB: [-0.08, 1.15, -0.6], fov: 52,
    onetake: { carry: "Papan AUGUST 7 1947 + karang busa foreground", inFrame: "Kon-Tiki menghantam reef karang", concept: "7 Agustus menabrak karang Raroia" } },
  { n: 13, a: 1175, b: 1252, light: "calm", setup: "reef", name: "Enam orang wading ke pantai hidup",
    camA: [0.5, 1.55, 3.97], camB: [0.4, 1.48, 3.7], lookA: [0.1, 1.28, -0.8], lookB: [0.08, 1.25, -0.8], fov: 52,
    onetake: { carry: "Laguna turquoise palem pantai putih", inFrame: "Semua enam selamat di Polinesia", concept: "Enam orang wading ke pantai hidup" } },
  { n: 14, a: 1253, b: 1334, light: "calm", setup: "raft", name: "Tommy: proved Polynesians from South America",
    camA: [0.5, 1.4, 4.02], camB: [0.4, 1.34, 3.74], lookA: [0, 1.16, -0.5], lookB: [0, 1.13, -0.5], fov: 52,
    onetake: { carry: "Layar wajah di belakang debat", inFrame: "Tommy melompat ke kesimpulan salah", concept: "Tommy: proved Polynesians from South America" } },
  { n: 15, a: 1335, b: 1426, light: "calm", setup: "raft", name: "No possible not proved",
    camA: [-0.4, 1.75, 4.32], camB: [-0.3, 1.66, 4.02], lookA: [0, 1.35, -0.9], lookB: [0, 1.32, -0.9], fov: 54,
    onetake: { carry: "Papan POSSIBLE NOT PROVED", inFrame: "Koreksi jujur mungkin bukan terbukti asal", concept: "No possible not proved" } },
  { n: 16, a: 1427, b: 1515, light: "calm", setup: "map", name: "Genetika Asia barat ke timur peta",
    camA: [-0.5, 1.38, 4.02], camB: [-0.4, 1.32, 3.74], lookA: [-0.05, 1.15, -0.5], lookB: [-0.05, 1.12, -0.5], fov: 52,
    onetake: { carry: "Peta ASIA panah ke POLYNESIA + papan FROM ASIA", inFrame: "Genetika modern Asia barat ke timur", concept: "Genetika Asia barat ke timur peta" } },
  { n: 17, a: 1516, b: 1692, light: "calm", setup: "raft", name: "Logs right theory wrong callback sembilan log",
    camA: [0.5, 1.5, 3.97], camB: [0.4, 1.43, 3.7], lookA: [0.05, 1.24, -0.65], lookB: [0.05, 1.21, -0.65], fov: 52,
    onetake: { carry: "Papan LOGS RIGHT THEORY WRONG + hero log", inFrame: "Payoff callback sembilan log menyeberang", concept: "Logs right theory wrong callback sembilan log" } },
  { n: 18, a: 1693, b: 1770, light: "calm", setup: "raft", name: "PAYOFF duo ke kamera CTA suara",
    camA: [0.2, 1.5, 4.17], camB: [0.08, 1.4, 3.72], lookA: [0, 1.2, -0.55], lookB: [0, 1.16, -0.55], fov: 52,
    onetake: { carry: "Rakit layar wajah tanpa kartu UI", inFrame: "Duo ke kamera CTA suara saja", concept: "PAYOFF duo ke kamera CTA suara" } }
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
const TALK_RAKA: [number, number][] = [[2, 79], [140, 230], [392, 462], [608, 711], [859, 949], [1083, 1173], [1338, 1425], [1597, 1691]];
const TALK_TOMMY: [number, number][] = [[84, 136], [345, 388], [552, 603], [803, 855], [1036, 1079], [1255, 1333], [1519, 1592]];
export const rakaTalking = (f: number): boolean => TALK_RAKA.some(([a, b]) => f >= a && f < b);
export const tommyTalking = (f: number): boolean => TALK_TOMMY.some(([a, b]) => f >= a && f < b);
export const talkAt = (f: number): number => (rakaTalking(f) || tommyTalking(f)) ? rhubarbTalkAt(f) : 0;

// ---- Rhubarb lip-sync (cue -> openness 0/0,5/1); kosong = envelope ----
export const RHUBARB_CUES: [number, number][] = [[0.0,0], [0.47,0.5], [0.57,1], [0.73,0.5], [1.01,0], [1.17,0.5], [1.47,1], [1.65,0.5], [2.01,0], [2.785,0.5], [3.125,0], [3.265,1], [3.485,0.5], [3.785,0], [4.185,0.5], [4.285,1], [4.425,0], [4.679,0.5], [4.879,0], [5.079,0.5], [5.479,1], [5.879,0.5], [6.139,0], [6.339,0.5], [6.599,0], [6.799,1], [6.879,0.5], [7.139,0], [7.319,0.5], [7.479,1], [7.659,0], [7.833,0.5], [7.993,0], [8.303,0.5], [8.613,0], [8.893,1], [8.953,0.5], [9.213,0], [9.493,0.5], [9.713,1], [10.053,0.5], [10.373,0], [10.873,0.5], [10.993,1], [11.193,0], [11.494,0.5], [11.854,0], [12.534,0.5], [12.834,0], [13.082,1], [13.222,0.5], [13.322,0], [13.402,0.5], [13.582,1], [13.722,0.5], [14.042,0], [14.402,0.5], [14.662,1], [15.042,0.5], [15.322,0], [15.861,0.5], [16.021,1], [16.181,0.5], [16.421,0], [16.661,0.5], [16.971,1], [17.281,0.5], [17.621,0], [17.881,0.5], [18.221,0], [18.398,1], [18.658,0.5], [18.898,0], [19.258,0.5], [19.518,1], [19.778,0.5], [20.018,0], [20.616,0.5], [20.736,0], [20.896,1], [20.956,0.5], [21.156,0], [21.756,0.5], [21.956,1], [22.336,0.5], [22.636,0], [22.916,0.5], [23.116,1], [23.316,0.5], [23.556,0], [24.374,0.5], [24.554,0], [24.694,1], [24.714,0.5], [24.874,0], [25.074,0.5], [25.254,0], [25.414,1], [25.514,0.5], [25.714,0], [25.934,0.5], [26.134,1], [26.454,0.5], [26.594,0], [26.915,0.5], [27.175,0], [27.395,1], [27.455,0.5], [27.575,0], [27.955,0.5], [28.335,0], [28.648,1], [29.028,0], [29.228,0.5], [29.428,0], [29.628,0.5], [29.908,1], [30.108,0.5], [30.408,0], [30.828,0.5], [30.908,1], [31.128,0.5], [31.328,0], [31.787,0.5], [31.907,1], [32.027,0.5], [32.147,0], [32.267,0.5], [32.767,0], [32.967,1], [33.027,0.5], [33.287,0], [34.187,0.5], [34.24,1], [34.294,0.5], [34.347,0], [34.815,0.5], [35.375,0], [35.575,1], [35.915,0], [36.103,0.5], [36.283,0], [37.143,0.5], [37.293,1], [37.443,0.5], [37.863,0], [38.163,0.5], [38.663,1], [38.843,0.5], [39.063,0], [39.408,0.5], [39.628,1], [39.828,0.5], [40.148,0], [40.488,0.5], [40.688,1], [41.308,0], [41.388,0.5], [41.528,0], [41.994,0.5], [42.334,1], [42.714,0.5], [43.254,0], [43.494,0.5], [43.714,1], [44.014,0.5], [44.274,0], [44.904,0.5], [45.004,0], [45.224,1], [45.324,0.5], [45.664,0], [45.784,0.5], [45.984,1], [46.184,0.5], [46.524,0], [46.844,0.5], [47.064,1], [47.324,0], [47.634,0.5], [47.854,0], [48.114,0.5], [48.394,1], [48.874,0.5], [48.974,0], [49.234,0.5], [49.434,1], [49.734,0], [49.954,0.5], [50.114,0], [50.234,0.5], [50.334,0], [50.62,1], [50.78,0.5], [51.14,0], [51.36,0.5], [51.52,1], [51.72,0], [52.0,0.5], [52.08,0], [52.3,0.5], [52.66,1], [52.84,0.5], [53.0,0], [53.753,0.5], [53.833,0], [54.093,1], [54.253,0.5], [54.513,0], [54.733,0.5], [54.913,1], [55.193,0], [55.453,0.5], [55.613,0], [55.773,0.5], [55.993,1], [56.213,0], [56.501,0.5], [56.781,0], [57.221,0.5], [57.261,1], [57.481,0.5], [57.761,0], [58.041,0.5], [58.301,1], [58.621,0.5], [58.781,0]];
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
