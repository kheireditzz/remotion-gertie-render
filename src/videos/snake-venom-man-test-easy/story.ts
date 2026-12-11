// The Man Whose Blood Fights Snake Venom — TEST (snake-venom-man-test).
// 1080x1920, 30 fps, TOTAL 2043 frame (68,07 dtk voice, 28 baris, kata pertama 0,05 dtk).
// 20 shot, median 2,65 dtk (angka Ricks 2,5-3,5), setup 4 (lab / hospital / blood / umbrella),
// satu shot terbang panjang S5 10,43 dtk menyusuri meja vial (angka 202/654 -> tangki -> peta).
// Dissolve 10 frame (0,33 dtk) di tiap batas shot. Kamera smooth parah: smootherstep
// di semua gerakan, tanpa wobble (floatEnv/shake = 0). Hook frame 0: Tim + vial besar
// foreground + mamba mulut hitam ke lengannya, Raka besar menunjuk.
// DUO: Raka (jas lab putih di atas kostum teal) menyatakan fakta, Tommy (jas lab)
// meragukan; Tim Friede karakter ketiga (kaus, lengan titik bekas suntikan);
// Jacob Glanville ilmuwan jas lab. Semua orang stickman 2.98D.
// Lip-sync Rhubarb 373 cue ter-merge, gated per pembicara dari segments.json;
// Miles (narator) talk=0. File ini di-generate gen-story.py — edit shot di gen-shots.py.
export const FPS = 30;
export const TOTAL = 2043;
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
  raka: { name: "Raka (jas lab, menyatakan fakta)", scale: 0.97 },
  tommy: { name: "Tommy (jas lab, skeptis)", scale: 1.0 },
  tim: { name: "Tim Friede (kaus, lengan titik suntikan)", scale: 1.0 },
  jacob: { name: "Jacob Glanville (ilmuwan jas lab)", scale: 0.98 },
};
export const charDef = (id: string): CharDef => {
  const c = CHARACTERS[id];
  if (!c) throw new Error(`CharDef tidak dikenal: "${id}"`);
  return c;
};
export type CastMember = { who: string; action: string; pos: V3; rotY?: number; scale?: number };
export const CAST: Record<number, CastMember[]> = {
  1: [{ who: "raka", action: "point", pos: [-0.697, 0, 0.85] }, { who: "tim", action: "armout", pos: [0.369, 0, 0.1] }, { who: "tommy", action: "shock", pos: [1.066, 0, -0.5] }],
  2: [{ who: "tommy", action: "point", pos: [-0.407, 0, 0.4] }, { who: "raka", action: "cross", pos: [0.555, 0, 0.2] }, { who: "tim", action: "idle", pos: [1.147, 0, -0.8] }],
  3: [{ who: "raka", action: "point", pos: [-0.777, 0, 1.0] }, { who: "tommy", action: "idle", pos: [0.814, 0, 1.0] }],
  4: [{ who: "jacob", action: "point", pos: [0.185, 0, 0] }, { who: "raka", action: "idle", pos: [-0.703, 0, 0.5] }, { who: "tommy", action: "cross", pos: [0.851, 0, 0.3] }, { who: "tim", action: "idle", pos: [-1.258, 0, -0.6] }],
  5: [{ who: "tommy", action: "point", pos: [-3.3, 0, 0.7] }, { who: "raka", action: "point", pos: [-1.3, 0, 0.5] }, { who: "tim", action: "idle", pos: [0.7, 0, 0.2] }, { who: "jacob", action: "idle", pos: [2.7, 0, 0.4] }],
  6: [{ who: "tommy", action: "point", pos: [-0.518, 0, 0.5] }, { who: "raka", action: "idle", pos: [0.555, 0, 0.4] }, { who: "tim", action: "idle", pos: [1.184, 0, -0.7] }],
  7: [{ who: "tim", action: "shock", pos: [0.0, 0, 0] }, { who: "raka", action: "point", pos: [-0.777, 0, 0.5] }, { who: "tommy", action: "idle", pos: [0.777, 0, 0.5] }],
  8: [{ who: "tim", action: "lie", pos: [-0.185, 0.98, -0.1] }, { who: "raka", action: "idle", pos: [-1.073, 0, 0.9] }, { who: "tommy", action: "shock", pos: [0.962, 0, 0.9] }],
  9: [{ who: "tommy", action: "point", pos: [-0.444, 0, 0.5] }, { who: "raka", action: "idle", pos: [0.592, 0, 0.4] }, { who: "tim", action: "idle", pos: [1.184, 0, -0.6] }],
  10: [{ who: "tim", action: "point", pos: [0.0, 0, 0.1] }, { who: "raka", action: "idle", pos: [-0.777, 0, 0.6] }, { who: "tommy", action: "cross", pos: [0.777, 0, 0.6] }],
  11: [{ who: "jacob", action: "point", pos: [0.259, 0, 0] }, { who: "raka", action: "idle", pos: [-0.74, 0, 0.5] }, { who: "tommy", action: "idle", pos: [0.888, 0, 0.5] }, { who: "tim", action: "idle", pos: [-1.332, 0, -0.6] }],
  12: [{ who: "tommy", action: "point", pos: [-0.629, 0, 0.6] }, { who: "raka", action: "point", pos: [0.629, 0, 0.5] }, { who: "jacob", action: "idle", pos: [1.295, 0, -0.4] }],
  13: [{ who: "raka", action: "point", pos: [-0.777, 0, 1.0] }, { who: "tommy", action: "idle", pos: [0.814, 0, 1.0] }],
  14: [{ who: "raka", action: "point", pos: [-0.703, 0, 0.6] }, { who: "tommy", action: "idle", pos: [0.74, 0, 0.6] }, { who: "jacob", action: "idle", pos: [1.369, 0, -0.5] }],
  15: [{ who: "tommy", action: "shock", pos: [0.0, 0, 0.75] }, { who: "raka", action: "point", pos: [-0.888, 0, 0.4] }],
  16: [{ who: "raka", action: "point", pos: [-0.777, 0, 1.0] }, { who: "tommy", action: "shock", pos: [0.814, 0, 1.0] }],
  17: [{ who: "tim", action: "idle", pos: [0.0, 0, 0] }, { who: "raka", action: "point", pos: [-0.962, 0, 0.55] }, { who: "tommy", action: "idle", pos: [0.962, 0, 0.55] }],
  18: [{ who: "tommy", action: "point", pos: [-0.666, 0, 0.6] }, { who: "tim", action: "idle", pos: [0.333, 0, 0] }, { who: "raka", action: "idle", pos: [1.036, 0, 0.45] }],
  19: [{ who: "raka", action: "point", pos: [-0.555, 0, 0.6] }, { who: "tommy", action: "cross", pos: [-1.184, 0, 0.4] }, { who: "tim", action: "point", pos: [0.481, 0, 0] }, { who: "jacob", action: "idle", pos: [1.11, 0, 0.25] }],
  20: [{ who: "tommy", action: "point", pos: [-0.703, 0, 0.55] }, { who: "raka", action: "wave", pos: [0.703, 0, 0.55] }, { who: "tim", action: "idle", pos: [0.0, 0, -0.55] }]
};
export const castFor = (id: number): (CastMember & { rotY: number })[] =>
  (CAST[id] ?? []).map((m) => { charDef(m.who); return { ...m, rotY: 0 }; });

export type ShotDef = {
  n: number; a: number; b: number; light: "day" | "calm" | "silver" | "golden";
  setup: "lab" | "hospital" | "blood" | "umbrella"; name: string;
  camA: V3; camB: V3; lookA: V3; lookB: V3; fov: number;
  onetake: { carry: string; inFrame: string; concept: string };
};
export const SHOTS: ShotDef[] = [
  { n: 1, a: 0, b: 78, light: "day", setup: "lab", name: "HOOK mamba+vial",
    camA: [0.1, 1.6, 4.6], camB: [0, 1.5, 3.85], lookA: [0, 1.25, 0.2], lookB: [0, 1.22, 0.2], fov: 52,
    onetake: { carry: "Vial bisa besar foreground + mamba mulut hitam ke lengan Tim", inFrame: "Raka besar menunjuk, Tim memegang vial, mamba membuka mulut hitam, Tommy mundur", concept: "HOOK mamba+vial" } },
  { n: 2, a: 79, b: 143, light: "day", setup: "lab", name: "Tommy: bottle kills",
    camA: [-0.75, 1.25, 4.85], camB: [-0.9, 1.17, 4.35], lookA: [-0.1, 1.25, 0.2], lookB: [-0.15, 1.22, 0.2], fov: 54,
    onetake: { carry: "Vial yang sama + ikon tengkorak di atasnya", inFrame: "Tommy menunjuk vial, tengkorak pop, Raka menyilangkan lengan", concept: "Tommy: bottle kills" } },
  { n: 3, a: 144, b: 228, light: "day", setup: "blood", name: "Cutaway antibodi perisai",
    camA: [0.55, 2.05, 6.05], camB: [0.55, 1.9699999999999998, 5.449999999999999], lookA: [0, 1.35, -0.5], lookB: [0, 1.3, -0.5], fov: 56,
    onetake: { carry: "Antibodi Y sebagai perisai di aliran darah", inFrame: "Antibodi Y besar memblokir titik bisa kuning, duo di sisi", concept: "Cutaway antibodi perisai" } },
  { n: 4, a: 229, b: 300, light: "day", setup: "lab", name: "Jacob: impossible",
    camA: [1.0, 1.6, 5.1499999999999995], camB: [0.8, 1.52, 4.6499999999999995], lookA: [0.1, 1.25, 0.1], lookB: [0.1, 1.22, 0.1], fov: 54,
    onetake: { carry: "Jacob + vial sampel darah kosong", inFrame: "Jacob menggeleng menunjuk Tim, vial darah di meja", concept: "Jacob: impossible" } },
  { n: 5, a: 301, b: 613, light: "day", setup: "lab", name: "TERBANG PANJANG angka/tangki/peta",
    camA: [-3.5, 2.0, 5.6], camB: [3.5, 1.9, 5.0], lookA: [-2.7, 1.25, -1.2], lookB: [2.7, 1.25, -1.2], fov: 58,
    onetake: { carry: "Kamera meluncur menyusuri meja vial: papan 202/654 -> 16 tangki ular -> peta 100.000", inFrame: "Papan angka diegetik, deretan tangki ular berlabel, peta dunia 100,000", concept: "TERBANG PANJANG angka/tangki/peta" } },
  { n: 6, a: 614, b: 695, light: "day", setup: "lab", name: "Rak antivenom",
    camA: [-0.8999999999999999, 2.6, 5.25], camB: [-0.6, 2.52, 4.75], lookA: [0, 1.3, -0.6], lookB: [0, 1.28, -0.6], fov: 56,
    onetake: { carry: "Rak penuh vial antivenom berbeda-beda", inFrame: "Tommy menunjuk rak vial, Raka menggeleng", concept: "Rak antivenom" } },
  { n: 7, a: 696, b: 773, light: "silver", setup: "lab", name: "Flashback Tim goyah",
    camA: [-0.55, 1.2, 5.05], camB: [-0.30000000000000004, 1.1199999999999999, 4.55], lookA: [0, 1.2, 0], lookB: [0.1, 1.18, 0], fov: 54,
    onetake: { carry: "Lampu meredup, Tim goyah di depan tangki ular", inFrame: "Tim sway, cobra di tangki belakang, duo menatap", concept: "Flashback Tim goyah" } },
  { n: 8, a: 774, b: 900, light: "silver", setup: "hospital", name: "Dua gigitan cobra + koma",
    camA: [1.2999999999999998, 2.7, 5.75], camB: [0.39999999999999997, 2.62, 5.1499999999999995], lookA: [0.1, 1.05, 0], lookB: [-0.1, 1.0, 0], fov: 56,
    onetake: { carry: "Cobra menggigit lengan Tim di ranjang -> monitor + kalender 4 hari", inFrame: "Tim rebah koma di ranjang ICU, monitor berdenyut, cobra mundur", concept: "Dua gigitan cobra + koma" } },
  { n: 9, a: 901, b: 981, light: "day", setup: "hospital", name: "Tommy: nobody copy",
    camA: [-0.15000000000000002, 1.3, 5.05], camB: [-0.30000000000000004, 1.22, 4.55], lookA: [-0.15, 1.25, 0.2], lookB: [-0.2, 1.22, 0.2], fov: 54,
    onetake: { carry: "X merah besar di atas vial bisa", inFrame: "Tommy menghadap kamera menunjuk X merah, ranjang di belakang", concept: "Tommy: nobody copy" } },
  { n: 10, a: 982, b: 1060, light: "day", setup: "lab", name: "Tim mengunci kabinet",
    camA: [-0.09999999999999998, 1.65, 5.25], camB: [-0.3, 1.5699999999999998, 4.75], lookA: [0, 1.25, -0.3], lookB: [0, 1.22, -0.3], fov: 56,
    onetake: { carry: "Vial masuk kabinet terkunci, papan 2018", inFrame: "Tim menutup pintu kabinet kaca + gembok, duo mengangguk", concept: "Tim mengunci kabinet" } },
  { n: 11, a: 1061, b: 1129, light: "day", setup: "lab", name: "Dua antibodi di layar",
    camA: [0.8999999999999999, 2.55, 5.35], camB: [0.7, 2.4699999999999998, 4.85], lookA: [0, 1.35, -0.8], lookB: [0, 1.32, -0.8], fov: 56,
    onetake: { carry: "Dua antibodi Y menyala di layar lab", inFrame: "Jacob menunjuk layar dua antibodi Y biru/ungu", concept: "Dua antibodi di layar" } },
  { n: 12, a: 1130, b: 1267, light: "day", setup: "lab", name: "Koktail + tikus",
    camA: [0.55, 1.25, 5.55], camB: [0.55, 1.17, 4.949999999999999], lookA: [0, 1.2, -0.2], lookB: [0, 1.18, -0.2], fov: 56,
    onetake: { carry: "Tiga vial menyatu jadi satu koktail + kandang tikus putih", inFrame: "Vial koktail di meja, tikus putih hidup di kandang, Tommy ragu", concept: "Koktail + tikus" } },
  { n: 13, a: 1268, b: 1347, light: "day", setup: "blood", name: "Kunci bisa vs perisai",
    camA: [-0.6, 2.05, 6.05], camB: [-0.75, 1.9699999999999998, 5.449999999999999], lookA: [0, 1.35, -0.5], lookB: [0, 1.3, -0.5], fov: 56,
    onetake: { carry: "Kunci bisa kuning menabrak antibodi Y dan mental", inFrame: "Kunci bisa bounce off perisai antibodi, duo menunjuk", concept: "Kunci bisa vs perisai" } },
  { n: 14, a: 1348, b: 1487, light: "day", setup: "lab", name: "13 + 6 spesies, tikus selamat",
    camA: [-0.8, 1.3, 5.6499999999999995], camB: [-0.44999999999999996, 1.22, 5.05], lookA: [0, 1.3, -0.9], lookB: [0, 1.28, -0.9], fov: 58,
    onetake: { carry: "Papan ikon ular: 13 hijau penuh lalu 6 kuning separuh + tikus selamat", inFrame: "Ikon 13 hijau, +6 kuning, tikus putih melompat sehat", concept: "13 + 6 spesies, tikus selamat" } },
  { n: 15, a: 1488, b: 1558, light: "day", setup: "lab", name: "Mamba + king cobra gagal",
    camA: [0.5, 1.2, 5.75], camB: [0.5, 1.1199999999999999, 5.1499999999999995], lookA: [0, 1.2, 0], lookB: [0, 1.18, 0], fov: 58,
    onetake: { carry: "Mamba cokelat-zaitun + king cobra hood krem recoil dari perisai", inFrame: "Dua ular besar mundur, Tommy kaget di tengah, perisai antibodi menyala", concept: "Mamba + king cobra gagal" } },
  { n: 16, a: 1559, b: 1633, light: "day", setup: "blood", name: "Neurotoksin lepas grip",
    camA: [0.75, 2.05, 6.05], camB: [0.6, 1.9699999999999998, 5.449999999999999], lookA: [0, 1.35, -0.5], lookB: [0, 1.3, -0.5], fov: 56,
    onetake: { carry: "Cakar bisa tergelincir dari sel saraf, saraf menyala lagi", inFrame: "Sel saraf menyala kuning, kunci bisa jatuh, antibodi Y di depan", concept: "Neurotoksin lepas grip" } },
  { n: 17, a: 1634, b: 1704, light: "day", setup: "umbrella", name: "Payung 19 badai",
    camA: [-0.55, 2.7, 5.949999999999999], camB: [-0.55, 2.62, 5.3999999999999995], lookA: [0, 1.45, -0.2], lookB: [0, 1.42, -0.2], fov: 58,
    onetake: { carry: "Satu payung kubah menahan hujan 19 awan badai berlabel", inFrame: "Tim kering di bawah payung merah, hujan deras di sekeliling, 19 awan", concept: "Payung 19 badai" } },
  { n: 18, a: 1705, b: 1774, light: "day", setup: "umbrella", name: "Viper menyelinap",
    camA: [-0.25, 1.35, 5.75], camB: [-0.04999999999999993, 1.27, 5.199999999999999], lookA: [0.15, 1.3, 0], lookB: [0.25, 1.28, 0], fov: 56,
    onetake: { carry: "Viper cokelat bercorak menyelinap di bawah tepi payung", inFrame: "Viper masuk dari kanan bawah payung, Tommy menunjuk", concept: "Viper menyelinap" } },
  { n: 19, a: 1775, b: 1910, light: "day", setup: "lab", name: "Trial pending + Tim membantu",
    camA: [-0.9, 1.7, 5.6499999999999995], camB: [0.7, 1.6, 5.05], lookA: [-0.5, 1.25, -0.4], lookB: [0.7, 1.25, -0.2], fov: 58,
    onetake: { carry: "Kursi trial kosong papan PENDING -> Tim jas lab membantu Jacob", inFrame: "Papan PENDING, lalu Tim + Jacob di meja lab, ular aman di balik kaca", concept: "Trial pending + Tim membantu" } },
  { n: 20, a: 1911, b: 2042, light: "golden", setup: "lab", name: "PAYOFF vial jadi obat",
    camA: [0.55, 1.3, 5.55], camB: [0.55, 1.22, 4.6], lookA: [0, 1.25, -0.2], lookB: [0, 1.22, -0.2], fov: 56,
    onetake: { carry: "Vial kembali foreground, label VENOM -> MEDICINE, cahaya emas", inFrame: "Vial besar berlabel MEDICINE di rak, duo mengangguk, CTA suara saja", concept: "PAYOFF vial jadi obat" } }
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
export const lightAt = (f: number): "day" | "calm" | "silver" | "golden" => SHOTS[shotAt(f) - 1].light;
export const FLASHES: number[] = [];
export const flashAt = (_f: number): number => 0;
export const shakeAt = (_f: number): number => 0;
export const floatEnv = (_f: number): number => 0; // smooth parah: tanpa micro-wobble
export const fadeAt = (f: number): number => f < TOTAL - 24 ? 0 : smooth((f - (TOTAL - 24)) / 24);

// ---- talk windows dari segments.json (frame); Miles = talk 0 ----
const TALK_RAKA: [number, number][] = [[2, 77], [147, 227], [381, 465], [698, 772], [984, 1059], [1270, 1346], [1562, 1632], [1777, 1852]];
const TALK_TOMMY: [number, number][] = [[81, 142], [304, 377], [616, 693], [903, 980], [1190, 1266], [1490, 1557], [1707, 1773], [1913, 1970]];
export const rakaTalking = (f: number): boolean => TALK_RAKA.some(([a, b]) => f >= a && f < b);
export const tommyTalking = (f: number): boolean => TALK_TOMMY.some(([a, b]) => f >= a && f < b);
export const talkAt = (f: number): number => (rakaTalking(f) || tommyTalking(f)) ? rhubarbTalkAt(f) : 0;

// ---- Rhubarb lip-sync (cue -> openness 0/0,5/1; X/B/F=0, C/D/E/G=0,5, H/A=1) ----
export const RHUBARB_CUES: [number, number][] = [[0.0,0], [0.1,0.5], [0.15,1], [0.23,0], [0.62,1], [0.7,0.5], [0.76,0], [0.88,0.5], [1.16,1], [1.24,0.5], [1.3,0], [1.35,0.5], [1.56,0], [1.8,0.5], [1.86,0], [2.0,1], [2.1,0.5], [2.18,1], [2.38,0], [3.23,1], [3.32,0], [3.72,1], [3.8,0], [3.89,1], [3.97,0], [4.35,0.5], [4.49,0], [4.56,0.5], [4.63,1], [4.91,0], [4.99,1], [5.08,0], [5.56,1], [5.64,0.5], [5.87,0], [6.01,1], [6.09,0], [6.27,0.5], [6.41,0], [6.62,1], [6.77,0.5], [6.83,0], [6.9,0.5], [7.04,0], [7.68,1], [7.8,0.5], [7.86,0], [7.99,0.5], [8.13,1], [8.27,0.5], [8.41,0], [8.48,0.5], [8.62,0], [8.83,1], [8.91,0.5], [9.06,1], [9.14,0.5], [9.2,1], [9.25,0.5], [9.39,0], [9.46,0.5], [9.6,0], [9.74,1], [9.84,0], [10.3,0.5], [10.44,1], [10.52,0], [10.73,1], [10.8,0], [10.87,1], [10.93,0], [11.05,0.5], [11.12,0], [11.47,0.5], [11.68,0], [11.99,0.5], [12.08,1], [12.16,0], [12.2,0.5], [12.31,1], [12.4,0], [12.82,1], [12.9,0.5], [13.09,0], [13.58,1], [13.66,0.5], [13.78,0], [13.92,0.5], [14.06,0], [14.69,0.5], [14.97,1], [15.05,0], [15.19,0.5], [15.26,0], [16.17,1], [16.25,0], [16.58,0.5], [16.65,0], [16.82,0.5], [16.87,0], [17.34,0.5], [17.55,0], [18.3,0.5], [18.36,1], [18.44,0.5], [18.49,0], [18.74,0.5], [19.16,0], [19.44,1], [19.52,0], [19.59,1], [19.66,0], [19.84,0.5], [19.96,0], [20.65,0.5], [20.72,0], [21.0,0.5], [21.07,1], [21.15,0.5], [21.38,0], [21.45,1], [21.64,0], [21.92,0.5], [22.13,0], [22.27,0.5], [22.34,0], [22.48,0.5], [22.62,0], [22.69,1], [22.82,0.5], [23.03,0], [23.39,0.5], [23.53,0], [23.6,0.5], [23.67,1], [23.75,0], [24.04,0.5], [24.21,0], [24.56,1], [24.62,0], [24.67,1], [24.75,0], [25.1,0.5], [25.31,0], [25.59,1], [25.81,0], [26.0,0.5], [26.14,1], [26.22,0.5], [26.28,0], [26.82,1], [26.9,0], [27.39,0.5], [27.78,0], [28.04,1], [28.25,0.5], [28.31,0], [28.87,0.5], [29.01,1], [29.09,0.5], [29.58,0], [29.65,0.5], [29.72,0], [30.28,0.5], [30.59,0], [30.76,0.5], [31.03,1], [31.12,0], [31.66,0.5], [31.86,1], [31.94,0], [32.25,1], [32.33,0], [33.38,1], [33.46,0], [33.5,0.5], [33.54,1], [33.62,0], [33.79,0.5], [33.86,0], [34.28,0.5], [34.42,0], [34.56,0.5], [34.63,0], [34.77,0.5], [34.91,0], [35.19,0.5], [35.26,0], [35.54,0.5], [35.67,1], [35.75,0.5], [35.89,0], [36.31,0.5], [36.38,0], [36.94,0.5], [37.5,0], [37.87,0.5], [37.94,0], [38.01,1], [38.09,0], [38.47,0.5], [38.68,1], [38.79,0], [39.11,0.5], [39.18,1], [39.33,0], [39.71,1], [39.82,0.5], [39.95,0], [40.09,0.5], [40.3,0], [41.08,1], [41.16,0], [41.76,0.5], [41.9,0], [42.62,0.5], [42.69,1], [42.77,0], [42.93,1], [43.04,0.5], [43.17,0], [43.59,1], [43.75,0.5], [43.86,0], [43.93,1], [44.02,0.5], [44.12,0], [44.26,0.5], [44.4,0], [45.29,0.5], [45.43,0], [45.5,0.5], [45.57,0], [45.64,0.5], [46.03,0], [46.27,0.5], [46.34,0], [46.62,0.5], [46.69,0], [46.83,1], [46.91,0], [47.29,0.5], [47.51,0], [47.72,0.5], [47.86,0], [48.29,1], [48.36,0.5], [48.44,0], [49.21,0.5], [49.35,0], [49.58,1], [49.67,0.5], [49.79,0], [49.86,1], [49.94,0.5], [50.01,1], [50.08,0.5], [50.23,0], [50.51,0.5], [50.72,1], [50.81,0], [50.85,0.5], [50.89,0], [50.96,1], [51.21,0.5], [51.26,0], [51.44,0.5], [51.58,0], [52.09,0.5], [52.27,0], [52.51,0.5], [52.58,0], [52.79,0.5], [52.86,0], [53.07,1], [53.15,0], [53.21,0.5], [53.26,0], [53.33,1], [53.41,0.5], [53.47,0], [53.67,0.5], [53.81,0], [54.59,1], [54.65,0.5], [54.7,0], [55.03,1], [55.11,0], [55.18,1], [55.25,0], [55.32,1], [55.4,0], [55.77,1], [55.85,0.5], [55.97,0], [56.25,0.5], [56.32,0], [56.84,1], [56.94,0.5], [57.01,0], [57.14,0.5], [57.28,1], [57.36,0.5], [57.47,0], [58.17,0.5], [58.31,0], [58.52,0.5], [58.59,1], [58.68,0], [58.74,1], [58.79,0.5], [58.86,0], [59.69,1], [59.77,0], [59.92,0.5], [60.06,0], [60.62,0.5], [60.69,0], [60.83,1], [60.99,0.5], [61.04,1], [61.12,0], [61.29,0.5], [61.36,1], [61.44,0], [61.97,1], [62.05,0.5], [62.26,1], [62.34,0], [62.4,0.5], [62.46,0], [62.88,0.5], [62.95,0], [63.02,0.5], [63.09,0], [63.16,1], [63.22,0.5], [63.27,1], [63.32,0.5], [63.38,0], [63.88,0.5], [63.95,0], [64.16,0.5], [64.23,0], [64.3,1], [64.41,0], [64.45,1], [64.53,0.5], [64.66,1], [64.74,0], [64.82,1], [64.89,0], [65.33,0.5], [65.54,0], [65.86,1], [65.93,0], [66.07,1], [66.27,0.5], [66.34,0], [66.48,0.5], [66.62,0], [66.91,0.5], [66.98,1], [67.06,0.5], [67.11,0], [67.32,0.5], [67.36,1], [67.44,0.5], [67.53,0], [67.6,0.5], [67.67,0], [67.74,1], [67.82,0]];
export const rhubarbTalkAt = (f: number): number => {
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
  raka: ["stern","stern","stern","neutral","stern","stern","neutral","neutral","stern","smile","stern","stern","stern","grin","stern","stern","grin","neutral","stern","grin"],
  tommy: ["shock","stern","neutral","stern","stern","shock","neutral","shock","stern","stern","neutral","stern","shock","neutral","shock","shock","neutral","stern","stern","grin"],
  tim: ["stern","neutral","neutral","neutral","neutral","neutral","dazed","smile_closed","neutral","smile","neutral","neutral","neutral","neutral","neutral","neutral","smile","nervous","smile","grin"],
  jacob: ["neutral","neutral","neutral","stern","neutral","neutral","neutral","neutral","neutral","neutral","stern","neutral","neutral","stern","neutral","neutral","neutral","neutral","smile","grin"],
};
export const exprAt = (who: string, f: number): string => EXPR[who][shotAt(f) - 1] ?? "neutral";
export const rakaExpr = (f: number): string => exprAt("raka", f);
export const tommyExpr = (f: number): string => exprAt("tommy", f);
export const SHOT_DURATIONS = SHOTS.map((s) => s.b - s.a + 1);
export const CARRY = SHOTS.map((s) => s.onetake.carry);
