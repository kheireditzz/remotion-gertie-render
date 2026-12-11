// Mansa Musa: gold crash Cairo 1324 — Video 134.
// 1080x1920, 30 fps, TOTAL 2040 frame (68.00 dtk, timing NYATA dari voice-en/segments.json).
// 23 shot, median 2.80 dtk (Ricks 2,5-3,5), setup 4
// (harbour=plaza Kairo / ship=karavan / archive=pasar / signing=payoff),
// shot terbang panjang S6 karavan. Dissolve 10 frame tiap batas.
// Kamera smooth parah smootherstep, tanpa wobble. Hook frame 0: Raka besar
// menunjuk papan TOO MUCH GOLD + gerbang Kairo/karavan di belakang.
// DUO: Raka pencerita menyatakan fakta, Tommy skeptis; Mansa Musa (jubah
// emas), pedagang Kairo, kerumunan pasar 2.98D. Semua orang stickman 2.98D. Lip-sync gated per pembicara
// (Rhubarb bila cues ada, else talk envelope); Miles talk=0.
// File di-generate gen-story.py — edit shot di gen-story.py lalu jalankan ulang.
export const FPS = 30;
export const TOTAL = 2040;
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
  raka: { name: "Raka (kapten/pencerita)", scale: 0.97 },
  tommy: { name: "Tommy (skeptis)", scale: 1.0 },
  musa: { name: "Mansa Musa (kaisar Mali)", scale: 1.0 },
  duncan: { name: "Roy Duncan (jas modern 1986)", scale: 0.99 },
};
export const charDef = (id: string): CharDef => {
  const c = CHARACTERS[id];
  if (!c) throw new Error(`CharDef tidak dikenal: "${id}"`);
  return c;
};
export type CastMember = { who: string; action: string; pos: V3; rotY?: number; scale?: number };
export const CAST: Record<number, CastMember[]> = {
  1: [{ who: "raka", action: "point", pos: [-0.273, 0, 0.35] }, { who: "tommy", action: "shock", pos: [0.343, 0, 0.3] }],
  2: [{ who: "tommy", action: "point", pos: [-0.242, 0, 0.45] }, { who: "raka", action: "cross", pos: [0.317, 0, 0.25] }],
  3: [{ who: "raka", action: "point", pos: [-0.286, 0, 0.55] }, { who: "tommy", action: "shock", pos: [0.374, 0, 0.4] }],
  4: [{ who: "raka", action: "point", pos: [-0.352, 0, 0.5] }, { who: "tommy", action: "idle", pos: [0.374, 0, 0.35] }],
  5: [{ who: "tommy", action: "shock", pos: [-0.396, 0, 0.5] }, { who: "raka", action: "point", pos: [0.396, 0, 0.4] }],
  6: [{ who: "tommy", action: "shock", pos: [-0.968, 0, 0.5] }, { who: "raka", action: "point", pos: [-0.374, 0, 0.4] }, { who: "musa", action: "point", pos: [0.154, 0, 0.1] }],
  7: [{ who: "musa", action: "sign", pos: [-0.33, 0, 0.45] }, { who: "raka", action: "idle", pos: [0.33, 0, 0.5] }, { who: "tommy", action: "shock", pos: [0.493, 0, -0.2] }],
  8: [{ who: "tommy", action: "point", pos: [-0.264, 0, 0.5] }, { who: "raka", action: "cross", pos: [0.343, 0, 0.4] }],
  9: [{ who: "raka", action: "point", pos: [-0.374, 0, 0.5] }, { who: "tommy", action: "cross", pos: [0.066, 0, 0.55] }, { who: "merchant", action: "point", pos: [0.462, 0, 0.3] }],
  10: [{ who: "raka", action: "point", pos: [-0.418, 0, 0.55] }, { who: "tommy", action: "idle", pos: [0.418, 0, 0.4] }, { who: "musa", action: "wave", pos: [0.0, 0, -1.5] }],
  11: [{ who: "tommy", action: "point", pos: [-0.286, 0, 0.55] }, { who: "raka", action: "idle", pos: [0.352, 0, 0.45] }],
  12: [{ who: "raka", action: "point", pos: [-0.352, 0, 0.5] }, { who: "tommy", action: "shock", pos: [0.374, 0, 0.4] }],
  13: [{ who: "raka", action: "point", pos: [-0.374, 0, 0.5] }, { who: "tommy", action: "idle", pos: [0.396, 0, 0.4] }],
  14: [{ who: "tommy", action: "idle", pos: [-0.308, 0, 0.5] }, { who: "raka", action: "point", pos: [0.352, 0, 0.45] }],
  15: [{ who: "tommy", action: "point", pos: [-0.286, 0, 0.55] }, { who: "raka", action: "cross", pos: [0.352, 0, 0.45] }],
  16: [{ who: "tommy", action: "shock", pos: [-0.198, 0, 0.55] }, { who: "raka", action: "idle", pos: [0.299, 0, 0.4] }],
  17: [{ who: "merchant", action: "sign", pos: [-0.154, 0, 0.2] }, { who: "raka", action: "idle", pos: [0.374, 0, 0.5] }, { who: "tommy", action: "idle", pos: [0.506, 0, -0.2] }],
  18: [{ who: "raka", action: "point", pos: [-0.308, 0, 0.55] }, { who: "tommy", action: "shock", pos: [0.352, 0, 0.45] }, { who: "merchant", action: "idle", pos: [0.506, 0, -0.3] }],
  19: [{ who: "tommy", action: "shock", pos: [-0.418, 0, 0.5] }, { who: "raka", action: "point", pos: [0.418, 0, 0.45] }, { who: "merchant", action: "idle", pos: [0.0, 0, -0.7] }],
  20: [{ who: "merchant", action: "sign", pos: [0.0, 0, -0.55] }, { who: "raka", action: "point", pos: [-0.361, 0, 0.5] }, { who: "tommy", action: "wave", pos: [0.361, 0, 0.45] }],
  21: [{ who: "tommy", action: "shock", pos: [-0.286, 0, 0.55] }, { who: "raka", action: "idle", pos: [0.352, 0, 0.45] }, { who: "merchant", action: "idle", pos: [0.44, 0, -0.3] }],
  22: [{ who: "raka", action: "point", pos: [-0.352, 0, 0.5] }, { who: "tommy", action: "wave", pos: [0.374, 0, 0.45] }, { who: "musa", action: "idle", pos: [0.0, 0, -0.9] }],
  23: [{ who: "tommy", action: "point", pos: [-0.374, 0, 0.5] }, { who: "raka", action: "wave", pos: [0.374, 0, 0.5] }, { who: "musa", action: "idle", pos: [0.0, 0, -0.9] }, { who: "merchant", action: "idle", pos: [0.537, 0, -0.6] }]
};
export const castFor = (id: number): (CastMember & { rotY: number })[] =>
  (CAST[id] ?? []).map((m) => { charDef(m.who); return { ...m, rotY: 0 }; });

export type ShotDef = {
  n: number; a: number; b: number; light: "day" | "calm" | "silver" | "golden";
  setup: "harbour" | "ship" | "archive" | "signing"; name: string;
  camA: V3; camB: V3; lookA: V3; lookB: V3; fov: number;
  onetake: { carry: string; inFrame: string; concept: string };
};
export const SHOTS: ShotDef[] = [
  { n: 1, a: 0, b: 106, light: "day", setup: "harbour", name: "HOOK Raka+emas+TOO MUCH GOLD+gerbang Kairo",
    camA: [0.0256, 1.4520000000000002, 2.736], camB: [0.027648000000000002, 1.4120000000000001, 2.4560000000000004], lookA: [0, 0.9400000000000001, -0.4], lookB: [0, 0.92, -0.4], fov: 52,
    onetake: { carry: "Papan TOO MUCH GOLD foreground + tumpukan emas + gerbang Kairo + karavan unta", inFrame: "Raka besar menunjuk emas/papan, Tommy mundur kaget", concept: "HOOK Raka+emas+TOO MUCH GOLD+gerbang Kairo" } },
  { n: 2, a: 107, b: 195, light: "day", setup: "harbour", name: "Tommy: nobody crashes gold by being generous",
    camA: [-0.1516, 1.4064, 2.738], camB: [-0.163728, 1.3664, 2.458], lookA: [-0.1, 1.27, -0.3], lookB: [-0.15, 1.24, -0.3], fov: 54,
    onetake: { carry: "Timbangan emas pasar di samping duo", inFrame: "Tommy menuntut bukti, tangan menunjuk timbangan", concept: "Tommy: nobody crashes gold by being generous" } },
  { n: 3, a: 196, b: 279, light: "day", setup: "harbour", name: "Raka: because Cairo had too much gold",
    camA: [0.13640000000000002, 1.5134, 2.5300000000000002], camB: [0.14731200000000003, 1.4734, 2.25], lookA: [0, 1.47, -1.5], lookB: [0, 1.44, -1.5], fov: 55,
    onetake: { carry: "Peti emas terbuka + papan TOO MUCH GOLD + karavan latar", inFrame: "Raka menegaskan sebabnya, Tommy kaget", concept: "Raka: because Cairo had too much gold" } },
  { n: 4, a: 280, b: 337, light: "day", setup: "ship", name: "1324 Mansa Musa berangkat haji",
    camA: [-0.19679999999999997, 2.5988, 4.723999999999999], camB: [-0.21254399999999998, 2.5588, 4.443999999999999], lookA: [0, 1.5, -2.0], lookB: [0, 1.45, -2.0], fov: 56,
    onetake: { carry: "Karavan unta melintas, papan 1324, minaret Kairo", inFrame: "Raka menunjuk karavan yang berangkat", concept: "1324 Mansa Musa berangkat haji" } },
  { n: 5, a: 338, b: 396, light: "day", setup: "ship", name: "Punch-in unta bermuatan emas",
    camA: [0.19679999999999997, 2.5068, 4.871999999999999], camB: [0.21254399999999998, 2.4668, 4.591999999999999], lookA: [0, 1.9, -3.0], lookB: [0, 1.85, -3.0], fov: 56,
    onetake: { carry: "Unta dekat plaza bermuatan karung emas", inFrame: "Tommy menatap muatan emas unta", concept: "Punch-in unta bermuatan emas" } },
  { n: 6, a: 397, b: 601, light: "day", setup: "ship", name: "TERBANG PANJANG karavan 60 ribu + Musa",
    camA: [-0.98, 1.869, 3.3999999999999995], camB: [-1.0584, 1.829, 3.119999999999999], lookA: [-0.7, 1.47, -2.2], lookB: [0.45, 1.47, -2.2], fov: 58,
    onetake: { carry: "Kamera meluncur: Tommy -> Raka -> Mansa Musa jubah emas + peti emas", inFrame: "Musa memimpin karavan, duo berdebat di sampingnya", concept: "TERBANG PANJANG karavan 60 ribu + Musa" } },
  { n: 7, a: 602, b: 740, light: "day", setup: "archive", name: "Mali kuasai daerah emas + jalur Sahara",
    camA: [0.14960000000000004, 1.6056000000000001, 3.008], camB: [0.16156800000000004, 1.5656, 2.7279999999999998], lookA: [0, 1.32, -0.8], lookB: [0, 1.29, -0.8], fov: 54,
    onetake: { carry: "Meja pasar: ledger, tumpukan emas, rak kain", inFrame: "Musa di meja pasar, kekayaan Mali dijelaskan", concept: "Mali kuasai daerah emas + jalur Sahara" } },
  { n: 8, a: 741, b: 808, light: "day", setup: "harbour", name: "Tommy: richest ever? Give me a number",
    camA: [-0.1516, 1.4178000000000002, 2.686], camB: [-0.163728, 1.3778000000000001, 2.4059999999999997], lookA: [-0.1, 1.3, -0.6], lookB: [-0.15, 1.27, -0.6], fov: 54,
    onetake: { carry: "Papan 1324 + gerbang Kairo + tumpukan emas", inFrame: "Tommy menuntut angka kekayaan", concept: "Tommy: richest ever? Give me a number" } },
  { n: 9, a: 809, b: 901, light: "day", setup: "archive", name: "Raka: wealth cannot be measured",
    camA: [0.14960000000000004, 1.6396000000000002, 3.0760000000000005], camB: [0.16156800000000004, 1.5996000000000001, 2.7960000000000003], lookA: [0, 1.32, -0.8], lookB: [0, 1.29, -0.8], fov: 55,
    onetake: { carry: "Ledger pasar diperdebatkan, koin emas berserak", inFrame: "Raka dan pedagang berdebat, Tommy di tengah", concept: "Raka: wealth cannot be measured" } },
  { n: 10, a: 902, b: 1003, light: "day", setup: "harbour", name: "Musa membagi emas di Kairo",
    camA: [0.0, 2.4248, 4.672000000000001], camB: [0.0, 2.3848, 4.392], lookA: [0, 1.9, -3.2], lookB: [0, 1.85, -3.2], fov: 56,
    onetake: { carry: "Karavan mendekat gerbang, kerumunan pasar ramai", inFrame: "Musa membagi emas ke pejabat/pedagang/kerumunan", concept: "Musa membagi emas di Kairo" } },
  { n: 11, a: 1004, b: 1078, light: "calm", setup: "archive", name: "Tommy: everyone got rich, where is crash?",
    camA: [-0.14880000000000002, 1.4876, 3.04], camB: [-0.16070400000000004, 1.4476, 2.76], lookA: [-0.1, 1.27, -0.7], lookB: [-0.15, 1.24, -0.7], fov: 54,
    onetake: { carry: "Meja pasar + timbangan emas", inFrame: "Tommy menunjuk meja: mana jatuhnya?", concept: "Tommy: everyone got rich, where is crash?" } },
  { n: 12, a: 1079, b: 1192, light: "calm", setup: "archive", name: "Al-Umari: mithqal 25 -> 22 dirham",
    camA: [0.14960000000000004, 1.6056000000000001, 3.0760000000000005], camB: [0.16156800000000004, 1.5656, 2.7960000000000003], lookA: [0, 1.32, -0.8], lookB: [0, 1.29, -0.8], fov: 55,
    onetake: { carry: "Ledger GOLD 25 -> 22 + halaman harga beterbangan", inFrame: "Raka menunjuk angka harga yang jatuh", concept: "Al-Umari: mithqal 25 -> 22 dirham" } },
  { n: 13, a: 1193, b: 1234, light: "calm", setup: "archive", name: "Emas melimpah, tiap keping lebih murah",
    camA: [-0.1632, 1.7896, 3.216], camB: [-0.17625600000000002, 1.7496, 2.936], lookA: [0, 1.47, -1.0], lookB: [0, 1.44, -1.0], fov: 56,
    onetake: { carry: "Halaman harga 25/24/23/22 beterbangan di atas pasar", inFrame: "Harga emas turun halaman demi halaman", concept: "Emas melimpah, tiap keping lebih murah" } },
  { n: 14, a: 1235, b: 1276, light: "calm", setup: "archive", name: "Punch-in koin emas di ledger",
    camA: [0.1632, 1.4536, 2.872], camB: [0.17625600000000002, 1.4136, 2.5919999999999996], lookA: [0, 1.27, -0.8], lookB: [0, 1.24, -0.8], fov: 54,
    onetake: { carry: "Tumpukan koin + karung emas di meja pasar", inFrame: "Raka menunjuk emas yang jadi biasa saja", concept: "Punch-in koin emas di ledger" } },
  { n: 15, a: 1277, b: 1327, light: "day", setup: "harbour", name: "Tommy: lemonade flood analogy",
    camA: [0.13640000000000002, 1.4178000000000002, 2.7479999999999998], camB: [0.14731200000000003, 1.3778000000000001, 2.468], lookA: [0, 1.3, -0.6], lookB: [0, 1.27, -0.6], fov: 54,
    onetake: { carry: "Kios pasar buah + timbangan emas", inFrame: "Tommy menganalogikan banjir lemonade", concept: "Tommy: lemonade flood analogy" } },
  { n: 16, a: 1328, b: 1377, light: "day", setup: "harbour", name: "Punch-in Tommy harga jatuh cepat",
    camA: [-0.1516, 1.5342, 2.6239999999999997], camB: [-0.163728, 1.4942, 2.3439999999999994], lookA: [-0.1, 1.28, -0.6], lookB: [-0.15, 1.25, -0.6], fov: 54,
    onetake: { carry: "Tumpukan emas foreground, gerbang Kairo", inFrame: "Tommy kaget harga bisa jatuh secepat itu", concept: "Punch-in Tommy harga jatuh cepat" } },
  { n: 17, a: 1378, b: 1491, light: "day", setup: "archive", name: "Al-Umari: murah ~12 tahun, diperdebatkan",
    camA: [-0.14960000000000004, 1.6056000000000001, 3.0760000000000005], camB: [-0.16156800000000004, 1.5656, 2.7960000000000003], lookA: [0, 1.32, -0.8], lookB: [0, 1.29, -0.8], fov: 55,
    onetake: { carry: "Pedagang menulis ledger, papan 25 -> 22, halaman 12 YRS", inFrame: "Catatan al-Umari dibaca, durasi diperdebatkan", concept: "Al-Umari: murah ~12 tahun, diperdebatkan" } },
  { n: 18, a: 1492, b: 1600, light: "day", setup: "archive", name: "Raka: traders profited, no collapse",
    camA: [0.14960000000000004, 1.4971999999999999, 3.008], camB: [0.16156800000000004, 1.4571999999999998, 2.7279999999999998], lookA: [0, 1.3, -0.8], lookB: [0, 1.27, -0.8], fov: 54,
    onetake: { carry: "Pasar ramai, pedagang tersenyum di meja emas", inFrame: "Raka: pedagang untung, bukan keruntuhan ekonomi", concept: "Raka: traders profited, no collapse" } },
  { n: 19, a: 1601, b: 1671, light: "day", setup: "signing", name: "Tommy: did he run out?",
    camA: [0.0, 1.9158, 4.266], camB: [0.0, 1.8758, 3.9859999999999998], lookA: [0, 1.35, -0.9], lookB: [0, 1.32, -0.9], fov: 56,
    onetake: { carry: "Meja payoff + panji karavan/Kairo + bunting + kerumunan", inFrame: "Tommy bertanya: emasnya habis?", concept: "Tommy: did he run out?" } },
  { n: 20, a: 1672, b: 1772, light: "day", setup: "signing", name: "Musa meminjam uang di Kairo",
    camA: [0.1584, 1.6224000000000003, 3.3040000000000003], camB: [0.17107200000000003, 1.5824000000000003, 3.024], lookA: [0, 1.32, -0.8], lookB: [0, 1.29, -0.8], fov: 55,
    onetake: { carry: "Pena menandatangani ledger pinjaman, papan 25 -> 22", inFrame: "Pedagang mencatat pinjaman Musa", concept: "Musa meminjam uang di Kairo" } },
  { n: 21, a: 1773, b: 1840, light: "day", setup: "signing", name: "Tommy: richest king needed a loan?",
    camA: [-0.1552, 1.4256000000000002, 3.2159999999999997], camB: [-0.16761600000000001, 1.3856000000000002, 2.936], lookA: [-0.1, 1.26, -0.6], lookB: [-0.15, 1.23, -0.6], fov: 54,
    onetake: { carry: "Ledger pinjaman selesai + peti emas kosong", inFrame: "Tommy bercanda soal raja terkaya berutang", concept: "Tommy: richest king needed a loan?" } },
  { n: 22, a: 1841, b: 1955, light: "day", setup: "harbour", name: "Raka: generosity made gold common",
    camA: [0.13640000000000002, 1.5184000000000002, 2.872], camB: [0.14731200000000003, 1.4784000000000002, 2.5919999999999996], lookA: [0, 1.32, -0.6], lookB: [0, 1.29, -0.6], fov: 55,
    onetake: { carry: "Papan TOO MUCH GOLD kembali, karavan + kerumunan", inFrame: "Raka menyampaikan twist kedermawanan Musa", concept: "Raka: generosity made gold common" } },
  { n: 23, a: 1956, b: 2039, light: "golden", setup: "harbour", name: "PAYOFF gold echoes in Cairo",
    camA: [0.13640000000000002, 1.5493999999999999, 2.9339999999999993], camB: [0.14731200000000003, 1.5093999999999999, 2.653999999999999], lookA: [0, 1.32, -0.6], lookB: [0, 1.28, -0.6], fov: 55,
    onetake: { carry: "Papan TOO MUCH GOLD + gerbang/minaret cahaya emas", inFrame: "Duo mengangguk ke kamera, CTA suara saja", concept: "PAYOFF gold echoes in Cairo" } }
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
export const fadeAt = (f: number): number => f < TOTAL - 15 ? 0 : smooth((f - (TOTAL - 15)) / 15);

// ---- talk windows (frame); Miles = talk 0 ----
const TALK_RAKA: [number, number][] = [[2, 105], [198, 278], [504, 600], [811, 899], [1195, 1275], [1495, 1598], [1843, 1954]];
const TALK_TOMMY: [number, number][] = [[110, 194], [399, 499], [744, 807], [1007, 1076], [1280, 1376], [1603, 1670], [1775, 1838]];
export const rakaTalking = (f: number): boolean => TALK_RAKA.some(([a, b]) => f >= a && f < b);
export const tommyTalking = (f: number): boolean => TALK_TOMMY.some(([a, b]) => f >= a && f < b);
export const talkAt = (f: number): number => (rakaTalking(f) || tommyTalking(f)) ? rhubarbTalkAt(f) : 0;

// ---- Rhubarb lip-sync (cue -> openness 0/0,5/1); kosong = envelope ----
export const RHUBARB_CUES: [number, number][] = [[0.0,0], [0.47,0.5], [0.61,1], [0.79,0.5], [1.01,0], [1.15,0.5], [1.47,1], [1.69,0.5], [1.95,0], [2.29,0.5], [2.63,1], [2.81,0.5], [2.99,0], [3.19,0.5], [3.47,0], [3.651,1], [3.891,0], [4.071,0.5], [4.431,0], [4.771,0.5], [5.051,1], [5.231,0.5], [5.391,0], [6.151,0.5], [6.291,0], [6.6,1], [6.7,0.5], [6.84,0], [7.26,0.5], [7.4,1], [7.8,0.5], [8.04,0], [8.2,0.5], [8.58,1], [8.8,0.5], [8.94,0], [9.408,0.5], [9.548,1], [9.878,0.5], [10.208,0], [10.658,0.5], [10.888,0], [11.128,1], [11.368,0.5], [11.528,0], [12.008,0.5], [12.248,1], [12.388,0.5], [12.668,0], [12.908,0.5], [13.128,0], [13.301,1], [13.421,0.5], [13.881,0], [14.661,0.5], [14.861,1], [15.081,0.5], [15.561,0], [15.781,0.5], [16.461,0], [16.789,1], [17.089,0.5], [17.909,0], [18.119,0.5], [18.329,1], [18.569,0.5], [18.849,0], [19.229,0.5], [19.469,1], [19.629,0.5], [19.849,0], [20.406,0.5], [20.686,1], [21.106,0.5], [21.346,0], [21.626,0.5], [21.926,1], [22.466,0.5], [22.606,0], [22.986,0.5], [23.106,1], [23.406,0.5], [24.086,0], [24.791,0.5], [25.131,1], [25.231,0.5], [25.491,0], [26.191,0.5], [26.491,1], [26.591,0.5], [26.651,0], [27.048,0.5], [27.388,1], [27.588,0], [27.708,0.5], [27.788,0], [28.228,0.5], [28.408,1], [28.708,0.5], [28.988,0], [29.188,0.5], [29.328,1], [29.528,0.5], [29.808,0], [30.248,0.5], [30.588,0], [30.768,1], [31.008,0.5], [31.208,0], [31.408,0.5], [31.588,1], [31.788,0.5], [31.948,0], [32.488,0.5], [32.668,1], [32.968,0.5], [33.168,0], [33.715,0.5], [34.155,1], [34.315,0.5], [34.475,0], [35.035,0.5], [35.255,1], [35.395,0.5], [35.495,0], [36.027,0.5], [36.127,1], [36.367,0.5], [36.547,0], [36.787,0.5], [37.027,1], [37.747,0.5], [37.897,0], [38.047,0.5], [38.347,1], [38.487,0.5], [39.207,0], [39.467,0.5], [39.667,0], [39.841,1], [40.041,0.5], [40.281,0], [40.561,0.5], [40.721,1], [40.881,0.5], [41.201,0], [41.441,0.5], [41.741,1], [41.921,0.5], [42.121,0], [42.657,0.5], [42.857,1], [43.337,0.5], [43.477,0], [43.637,0.5], [43.837,1], [44.077,0.5], [44.497,0], [45.037,0.5], [45.257,1], [45.617,0], [46.008,0.5], [46.408,0], [46.628,0.5], [46.888,1], [47.088,0.5], [47.288,0], [47.788,0.5], [47.918,1], [48.048,0], [48.188,0.5], [48.288,0], [48.768,0.5], [49.108,1], [49.268,0.5], [49.488,0], [50.102,0.5], [50.302,1], [50.502,0.5], [50.882,0], [51.522,0.5], [51.682,1], [51.862,0.5], [52.102,0], [52.382,0.5], [52.542,1], [52.842,0.5], [53.102,0], [53.831,0.5], [53.931,1], [54.031,0.5], [54.191,0], [54.471,0.5], [54.831,0], [54.931,1], [54.971,0.5], [55.071,0], [55.311,0.5], [55.491,0], [55.816,1], [55.996,0.5], [56.256,0], [56.536,0.5], [56.956,1], [57.236,0.5], [57.456,0], [57.576,0.5], [57.856,1], [58.136,0.5], [58.576,0], [58.736,0.5], [58.896,0], [59.16,1], [59.28,0.5], [59.52,0], [59.78,0.5], [60.04,1], [60.36,0.5], [60.52,0], [60.96,0.5], [61.14,0], [61.428,1], [61.628,0.5], [61.788,0], [61.888,0.5], [62.088,0], [62.248,1], [62.368,0], [62.748,0.5], [63.148,0], [63.308,0.5], [63.548,1], [63.928,0], [64.128,0.5], [64.208,0], [64.488,0.5], [64.788,1], [65.008,0], [65.277,0.5], [65.577,0], [65.857,0.5], [65.997,1], [66.237,0], [66.557,0.5], [66.857,0], [66.997,0.5], [67.317,1], [67.577,0.5], [67.757,0]];
export const rhubarbTalkAt = (f: number): number => {
  if (RHUBARB_CUES.length === 0) {
    // talk envelope dari segments/placeholder: buka-tutup mulut halus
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
  raka: ["stern","stern","stern","neutral","stern","stern","stern","neutral","stern","smile","neutral","stern","smile","stern","stern","smile","neutral","stern","grin","grin"],
  tommy: ["shock","stern","neutral","neutral","shock","stern","shock","stern","shock","neutral","neutral","shock","neutral","shock","shock","neutral","neutral","stern","grin","grin"],
  musa: ["neutral","neutral","stern","neutral","stern","stern","stern","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","smile"],
  merchant: ["neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","smile","neutral","smile","stern","grin","grin"],
};
export const exprAt = (who: string, f: number): string => EXPR[who][shotAt(f) - 1] ?? "neutral";
export const rakaExpr = (f: number): string => exprAt("raka", f);
export const tommyExpr = (f: number): string => exprAt("tommy", f);
export const SHOT_DURATIONS = SHOTS.map((s) => s.b - s.a + 1);
export const CARRY = SHOTS.map((s) => s.onetake.carry);
