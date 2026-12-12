// Video 135 Rakus orangutan Akar Kuning (first known case, bukan klaim sebab pasti).
// 1080x1920, 30 fps, TOTAL 1711 frame (57.03 dtk, timing NYATA dari voice-en/segments.json).
// 19 shot, median 2.73 dtk (Ricks 2,5-3,5), setup 4
// (jungle / vine / lab / calendar / payoff, satu hutan Leuser koheren),
// shot terbang panjang S4 Leuser->liana. Dissolve 10 frame tiap batas.
// Kamera smooth parah smootherstep, tanpa wobble. Hook frame 0: Rakus mengoles
// mash daun ke pipi, Raka besar menunjuk, Tommy kaget.
// DUO: Raka explorer menyatakan fakta, Tommy skeptis; peneliti Leuser 2.98D. Lip-sync gated per
// pembicara (Rhubarb bila cues ada, else talk envelope); Miles talk=0.
// File di-generate gen-story.py — edit shot di gen-story.py lalu jalankan ulang.
export const FPS = 30;
export const TOTAL = 1711;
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
  10: [{ who: "raka", action: "point", pos: [-0.406, 0, 0.48] }, { who: "tommy", action: "shock", pos: [0.43, 0, 0.4] }],
  11: [{ who: "tommy", action: "point", pos: [-0.4, 0, 0.55] }, { who: "raka", action: "idle", pos: [0.41, 0, 0.45] }],
  12: [{ who: "raka", action: "point", pos: [-0.4, 0, 0.52] }, { who: "tommy", action: "idle", pos: [0.42, 0, 0.44] }, { who: "nav", action: "point", pos: [1.05, 0, -0.35] }],
  13: [{ who: "raka", action: "point", pos: [-0.406, 0, 0.48] }, { who: "tommy", action: "idle", pos: [0.43, 0, 0.42] }],
  14: [{ who: "tommy", action: "point", pos: [-0.4, 0, 0.55] }, { who: "raka", action: "cross", pos: [0.41, 0, 0.45] }],
  15: [{ who: "raka", action: "point", pos: [-0.404, 0, 0.52] }, { who: "tommy", action: "idle", pos: [0.42, 0, 0.44] }],
  16: [{ who: "raka", action: "point", pos: [-0.408, 0, 0.45] }, { who: "tommy", action: "shock", pos: [0.44, 0, 0.4] }],
  17: [{ who: "tommy", action: "shock", pos: [-0.4, 0, 0.55] }, { who: "raka", action: "idle", pos: [0.41, 0, 0.45] }],
  18: [{ who: "raka", action: "point", pos: [-0.405, 0, 0.5] }, { who: "tommy", action: "wave", pos: [0.42, 0, 0.43] }],
  19: [{ who: "tommy", action: "point", pos: [-0.54, 0, 0.52] }, { who: "raka", action: "wave", pos: [0.41, 0, 0.5] }, { who: "nav", action: "idle", pos: [0, 0, -0.15] }]
};
export const castFor = (id: number): (CastMember & { rotY: number })[] =>
  (CAST[id] ?? []).map((m) => { charDef(m.who); return { ...m, rotY: 0 }; });

export type ShotDef = {
  n: number; a: number; b: number; light: "calm" | "calm" | "silver" | "calm" | "night";
  setup: "jungle" | "vine" | "lab" | "calendar" | "payoff"; name: string;
  camA: V3; camB: V3; lookA: V3; lookB: V3; fov: number;
  onetake: { carry: string; inFrame: string; concept: string };
};
export const SHOTS: ShotDef[] = [
  { n: 1, a: 0, b: 89, light: "calm", setup: "jungle", name: "HOOK Rakus oles mash daun ke pipi, duo besar",
    camA: [0.15, 1.45, 3.97], camB: [0.05, 1.38, 3.67], lookA: [0, 1.18, -0.55], lookB: [0, 1.15, -0.55], fov: 52,
    onetake: { carry: "Mash daun hijau di flange Rakus (taunt object) + daun hero di tangan", inFrame: "Frame 0: Rakus tengah mengoles pipi, Raka 60-70% menunjuk, Tommy kaget", concept: "HOOK Rakus oles mash daun ke pipi, duo besar" } },
  { n: 2, a: 90, b: 163, light: "calm", setup: "jungle", name: "Tommy: animals don't make medicine",
    camA: [-0.55, 1.35, 4.02], camB: [-0.45, 1.3, 3.72], lookA: [-0.05, 1.15, -0.4], lookB: [-0.05, 1.12, -0.4], fov: 52,
    onetake: { carry: "Rakus + mash daun tetap terlihat di belakang duo", inFrame: "Tommy menuntut bukti, Raka menyilangkan lengan", concept: "Tommy: animals don't make medicine" } },
  { n: 3, a: 164, b: 246, light: "calm", setup: "vine", name: "Because: kunyah lalu tekan jus ke pipi",
    camA: [0.55, 1.55, 3.77], camB: [0.42, 1.48, 2.9], lookA: [0, 1.25, -0.7], lookB: [0, 1.22, -0.7], fov: 50,
    onetake: { carry: "Tetes jus hijau dari jari ke luka, daun dikunyah", inFrame: "Twist+because: kunyah, oles jus tepat ke pipi", concept: "Because: kunyah lalu tekan jus ke pipi" } },
  { n: 4, a: 247, b: 506, light: "calm", setup: "jungle", name: "TERBANG PANJANG Leuser peneliti ke liana Akar Kuning",
    camA: [-1.7, 1.95, 4.7], camB: [1.7, 1.8, 4.35], lookA: [-0.9, 1.3, -1.2], lookB: [0.9, 1.25, -1.2], fov: 56,
    onetake: { carry: "Kamera meluncur: papan GUNUNG LEUSER -> tripod peneliti -> liana Akar Kuning", inFrame: "Hutan padat berlapis, peneliti, liana berdaun oval besar", concept: "TERBANG PANJANG Leuser peneliti ke liana Akar Kuning" } },
  { n: 5, a: 507, b: 594, light: "calm", setup: "jungle", name: "Luka flange kanan, rival di pohon",
    camA: [-0.5, 1.6, 4.12], camB: [-0.4, 1.52, 3.82], lookA: [-0.1, 1.3, -0.8], lookB: [-0.08, 1.27, -0.8], fov: 52,
    onetake: { carry: "Luka merah di flange kanan Rakus + rival ber-flange di belakang", inFrame: "Tiga hari sebelumnya: luka akibat berkelahi", concept: "Luka flange kanan, rival di pohon" } },
  { n: 6, a: 595, b: 654, light: "calm", setup: "jungle", name: "Tommy: lunch near a cut?",
    camA: [0.55, 1.3, 4.02], camB: [0.45, 1.25, 3.74], lookA: [0.05, 1.12, -0.4], lookB: [0.05, 1.1, -0.4], fov: 52,
    onetake: { carry: "Daun hero di tangan Rakus, liana di kanan", inFrame: "Tommy meremehkan: cuma makan siang?", concept: "Tommy: lunch near a cut?" } },
  { n: 7, a: 655, b: 735, light: "calm", setup: "vine", name: "Kunyah tanpa menelan 7 menit",
    camA: [-0.45, 1.5, 3.82], camB: [-0.35, 1.44, 2.95], lookA: [-0.05, 1.22, -0.65], lookB: [-0.05, 1.2, -0.65], fov: 50,
    onetake: { carry: "Papan 7 MINUTES + jam berputar, rahang Rakus mengunyah", inFrame: "Kunyah 7 menit tanpa menelan", concept: "Kunyah tanpa menelan 7 menit" } },
  { n: 8, a: 736, b: 815, light: "calm", setup: "vine", name: "Jari mengoles jus tepat luka",
    camA: [0.5, 1.62, 3.67], camB: [0.4, 1.55, 2.82], lookA: [0, 1.3, -0.75], lookB: [0, 1.27, -0.75], fov: 50,
    onetake: { carry: "Tetes jus hijau + jari panjang Rakus di luka", inFrame: "Olesan presisi hanya ke luka", concept: "Jari mengoles jus tepat luka" } },
  { n: 9, a: 816, b: 931, light: "calm", setup: "jungle", name: "Tommy only the wound? Raka: again and again",
    camA: [-0.55, 1.32, 4.02], camB: [-0.45, 1.27, 3.74], lookA: [-0.05, 1.12, -0.4], lookB: [-0.05, 1.1, -0.4], fov: 52,
    onetake: { carry: "Lengan/bulu Rakus bersih, luka satu-satunya sasaran", inFrame: "Tommy memeriksa: bukan lengan, bukan bulu?", concept: "Tommy only the wound? Raka: again and again" } },
  { n: 10, a: 932, b: 1003, light: "calm", setup: "jungle", name: "Lalat datang, mash menutup luka",
    camA: [-0.5, 1.58, 3.92], camB: [-0.4, 1.5, 3.64], lookA: [-0.05, 1.28, -0.7], lookB: [-0.05, 1.25, -0.7], fov: 52,
    onetake: { carry: "Lalat mengelilingi luka lalu mash hijau menutupnya", inFrame: "Plester daun dibuat saat lalat berkumpul", concept: "Lalat datang, mash menutup luka" } },
  { n: 11, a: 1004, b: 1063, light: "calm", setup: "jungle", name: "Tommy: green bandage?",
    camA: [0.55, 1.35, 4.02], camB: [0.45, 1.3, 3.74], lookA: [0.05, 1.15, -0.4], lookB: [0.05, 1.12, -0.4], fov: 52,
    onetake: { carry: "Papan GREEN BANDAGE? + mash di pipi Rakus", inFrame: "Tommy mulai percaya: plester hijau buatan sendiri", concept: "Tommy: green bandage?" } },
  { n: 12, a: 1064, b: 1145, light: "calm", setup: "jungle", name: "Penggunaan lokal Akar Kuning, mortar",
    camA: [-0.55, 1.45, 4.07], camB: [-0.45, 1.38, 3.77], lookA: [-0.1, 1.18, -0.6], lookB: [-0.08, 1.15, -0.6], fov: 52,
    onetake: { carry: "Mortar herbal + papan AKAR KUNING + liana", inFrame: "Warga lokal memakai tanaman ini untuk nyeri/sembuh", concept: "Penggunaan lokal Akar Kuning, mortar" } },
  { n: 13, a: 1146, b: 1249, light: "calm", setup: "lab", name: "Senyawa vs bakteri, perisai",
    camA: [0.5, 1.55, 3.97], camB: [0.4, 1.48, 3.7], lookA: [0.1, 1.28, -0.8], lookB: [0.08, 1.25, -0.8], fov: 52,
    onetake: { carry: "Perisai senyawa biru menghadang bakteri pink, latar hutan terang", inFrame: "Antibakteri + anti-inflamasi di studi laboratorium", concept: "Senyawa vs bakteri, perisai" } },
  { n: 14, a: 1250, b: 1314, light: "calm", setup: "jungle", name: "Tommy: did the leaf heal him?",
    camA: [-0.55, 1.32, 4.02], camB: [-0.45, 1.27, 3.74], lookA: [-0.05, 1.12, -0.4], lookB: [-0.05, 1.1, -0.4], fov: 52,
    onetake: { carry: "Mash daun di pipi Rakus di belakang duo", inFrame: "Tommy menuntut klaim sebab-akibat", concept: "Tommy: did the leaf heal him?" } },
  { n: 15, a: 1315, b: 1396, light: "calm", setup: "jungle", name: "Raka: can't prove it yet",
    camA: [0.5, 1.4, 4.02], camB: [0.4, 1.34, 3.74], lookA: [0, 1.16, -0.5], lookB: [0, 1.13, -0.5], fov: 52,
    onetake: { carry: "Papan CAN'T PROVE IT YET", inFrame: "Kejujuran ilmiah: belum terbukti daun penyebabnya", concept: "Raka: can't prove it yet" } },
  { n: 16, a: 1397, b: 1480, light: "calm", setup: "calendar", name: "Kalender 5 hari luka menutup",
    camA: [-0.4, 1.75, 4.32], camB: [-0.3, 1.66, 4.02], lookA: [0, 1.35, -0.9], lookB: [0, 1.32, -0.9], fov: 54,
    onetake: { carry: "Ubin DAY 1-5 pop berurutan, bekas luka samar", inFrame: "Lima hari: luka tertutup tanpa infeksi", concept: "Kalender 5 hari luka menutup" } },
  { n: 17, a: 1481, b: 1540, light: "calm", setup: "calendar", name: "Tommy: five days? a month later?",
    camA: [-0.5, 1.38, 4.02], camB: [-0.4, 1.32, 3.74], lookA: [-0.05, 1.15, -0.5], lookB: [-0.05, 1.12, -0.5], fov: 52,
    onetake: { carry: "Kalender 5 hari tetap terlihat", inFrame: "Tommy takjub, bertanya sebulan kemudian", concept: "Tommy: five days? a month later?" } },
  { n: 18, a: 1541, b: 1627, light: "calm", setup: "jungle", name: "Bekas samar, first known case",
    camA: [0.5, 1.5, 3.97], camB: [0.4, 1.43, 3.7], lookA: [0.05, 1.24, -0.65], lookB: [0.05, 1.21, -0.65], fov: 52,
    onetake: { carry: "Papan FIRST KNOWN CASE + bekas luka samar di flange", inFrame: "Payoff: hanya bekas samar, kasus pertama yang diketahui", concept: "Bekas samar, first known case" } },
  { n: 19, a: 1628, b: 1710, light: "calm", setup: "jungle", name: "PAYOFF plester daun kembali, CTA suara",
    camA: [0.2, 1.5, 4.17], camB: [0.08, 1.4, 3.72], lookA: [0, 1.2, -0.55], lookB: [0, 1.16, -0.55], fov: 52,
    onetake: { carry: "Mash daun hijau kembali di pipi Rakus, cahaya emas, tanpa kartu UI", inFrame: "Duo mengangguk ke kamera, CTA suara saja", concept: "PAYOFF plester daun kembali, CTA suara" } }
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
const TALK_RAKA: [number, number][] = [[2, 87], [167, 245], [435, 505], [657, 733], [878, 929], [1066, 1144], [1318, 1395], [1543, 1625]];
const TALK_TOMMY: [number, number][] = [[92, 162], [368, 430], [597, 653], [818, 874], [1007, 1062], [1252, 1313], [1483, 1539]];
export const rakaTalking = (f: number): boolean => TALK_RAKA.some(([a, b]) => f >= a && f < b);
export const tommyTalking = (f: number): boolean => TALK_TOMMY.some(([a, b]) => f >= a && f < b);
export const talkAt = (f: number): number => (rakaTalking(f) || tommyTalking(f)) ? rhubarbTalkAt(f) : 0;

// ---- Rhubarb lip-sync (cue -> openness 0/0,5/1); kosong = envelope ----
export const RHUBARB_CUES: [number, number][] = [[0.0,0], [0.49,0.5], [0.65,1], [0.85,0.5], [1.33,0], [1.69,0.5], [1.85,1], [2.07,0.5], [2.33,0], [2.47,0.5], [2.73,0], [3.064,1], [3.324,0], [3.584,0.5], [3.824,0], [4.084,0.5], [4.184,1], [4.524,0], [4.824,0.5], [4.964,0], [5.104,0.5], [5.324,0], [5.557,1], [5.737,0.5], [5.897,0], [6.277,0.5], [6.277,1], [6.517,0], [6.697,0.5], [6.797,0], [7.157,0.5], [7.337,1], [7.557,0.5], [7.737,0], [7.837,0.5], [8.017,0], [8.307,1], [8.507,0.5], [8.687,0], [9.507,0.5], [9.767,1], [10.047,0.5], [10.427,0], [10.687,0.5], [11.247,1], [11.467,0.5], [11.767,0], [12.275,0.5], [12.535,1], [12.835,0.5], [13.135,0], [13.375,0.5], [13.875,0], [14.035,1], [14.255,0], [14.496,0.5], [14.596,0], [14.816,0.5], [15.096,1], [15.216,0.5], [15.396,0], [15.856,0.5], [15.916,1], [16.116,0.5], [16.536,0], [16.969,0.5], [17.109,1], [17.249,0.5], [17.549,0], [17.789,0.5], [18.029,1], [18.409,0.5], [18.569,0], [18.689,0.5], [18.889,1], [19.069,0.5], [19.189,0], [19.349,0.5], [19.549,1], [19.729,0], [19.915,0.5], [20.095,0], [20.395,0.5], [20.575,1], [20.855,0.5], [21.135,0], [21.315,0.5], [21.455,1], [21.615,0], [21.913,0.5], [22.073,0], [22.333,0.5], [22.733,1], [22.913,0.5], [23.333,0], [23.553,0.5], [23.973,1], [24.253,0], [24.595,0.5], [24.715,0], [24.835,0.5], [25.055,0], [25.315,1], [25.395,0.5], [25.775,0], [25.795,0.5], [26.015,1], [26.495,0.5], [26.795,0], [26.915,0.5], [27.035,0], [27.275,1], [27.475,0.5], [27.575,0], [28.075,0.5], [28.135,1], [28.235,0.5], [28.495,0], [28.675,0.5], [28.795,1], [28.975,0], [29.275,0.5], [29.455,0], [29.555,0.5], [29.695,1], [30.055,0], [30.235,0.5], [30.455,0], [30.735,0.5], [30.955,0], [31.127,1], [31.247,0.5], [31.487,0], [31.967,0.5], [32.027,1], [32.287,0.5], [32.407,0], [32.567,0.5], [32.887,1], [33.007,0.5], [33.227,0], [33.715,0.5], [33.875,1], [34.275,0.5], [34.775,0], [34.855,0.5], [34.995,1], [35.235,0], [35.539,0.5], [35.819,0], [36.239,0.5], [36.459,1], [36.679,0.5], [36.839,0], [37.059,0.5], [37.259,1], [37.559,0.5], [37.819,0], [38.283,0.5], [38.383,1], [38.623,0.5], [38.823,0], [39.043,0.5], [39.423,1], [39.723,0.5], [39.923,0], [40.363,0.5], [40.823,1], [41.083,0.5], [41.443,0], [41.863,0.5], [42.093,1], [42.323,0.5], [42.543,0], [42.903,0.5], [43.243,1], [43.483,0], [43.543,0.5], [43.663,0], [44.144,0.5], [44.444,0], [44.644,1], [44.884,0.5], [45.304,0], [45.624,0.5], [45.824,1], [45.984,0.5], [46.264,0], [46.639,0.5], [46.879,0], [47.079,1], [47.199,0.5], [47.459,0], [47.979,0.5], [48.019,1], [48.159,0.5], [48.259,0], [48.519,0.5], [48.739,1], [48.939,0.5], [49.179,0], [49.644,0.5], [49.964,1], [50.364,0.5], [50.524,0], [50.784,0.5], [51.164,0], [51.44,1], [51.6,0.5], [51.7,0], [51.9,0.5], [52.18,0], [52.3,1], [52.38,0], [52.7,0.5], [52.74,0], [52.92,0.5], [53.16,1], [53.42,0.5], [53.58,0], [53.66,0.5], [53.86,1], [54.06,0], [54.325,0.5], [54.605,0], [54.885,0.5], [55.025,1], [55.245,0], [55.525,0.5], [55.655,0], [55.785,0.5], [55.885,1], [56.045,0.5], [56.265,0], [56.525,0.5], [56.925,0]];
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
