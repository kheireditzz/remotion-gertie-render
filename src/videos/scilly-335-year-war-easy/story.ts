// 335-Year War: Netherlands vs Isles of Scilly 1651-1986 — Video 126.
// 1080x1920, 30 fps, TOTAL 2189 frame (72.97 dtk, timing NYATA dari voice-en/segments.json).
// 23 shot, median 3.07 dtk (Ricks 2,5-3,5), setup 4
// (harbour / ship / archive / signing, satu dunia dermaga Scilly koheren),
// shot terbang panjang S5 kalender 1651->1986. Dissolve 10 frame tiap batas.
// Kamera smooth parah smootherstep, tanpa wobble. Hook frame 0: Raka besar
// menunjuk papan 335 YEARS + kapal Belanda besar di belakang.
// DUO: Raka kapten/pencerita menyatakan fakta, Tommy skeptis; Admiral Tromp
// (topi lebar berbulu, jas abad-17), Roy Duncan (jas modern 1986), kerumunan
// pulau 2.98D. Semua orang stickman 2.98D. Lip-sync gated per pembicara
// (Rhubarb bila cues ada, else talk envelope); Miles talk=0.
// File di-generate gen-story.py — edit shot di gen-story.py lalu jalankan ulang.
export const FPS = 30;
export const TOTAL = 2189;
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
  tromp: { name: "Admiral Tromp (abad-17)", scale: 1.0 },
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
  6: [{ who: "tommy", action: "shock", pos: [-0.968, 0, 0.5] }, { who: "raka", action: "point", pos: [-0.374, 0, 0.4] }, { who: "tromp", action: "point", pos: [0.154, 0, 0.1] }],
  7: [{ who: "tromp", action: "sign", pos: [-0.33, 0, 0.45] }, { who: "raka", action: "idle", pos: [0.33, 0, 0.5] }, { who: "tommy", action: "shock", pos: [0.493, 0, -0.2] }],
  8: [{ who: "tommy", action: "point", pos: [-0.264, 0, 0.5] }, { who: "raka", action: "cross", pos: [0.343, 0, 0.4] }],
  9: [{ who: "raka", action: "point", pos: [-0.374, 0, 0.5] }, { who: "tommy", action: "cross", pos: [0.066, 0, 0.55] }, { who: "duncan", action: "point", pos: [0.462, 0, 0.3] }],
  10: [{ who: "raka", action: "point", pos: [-0.418, 0, 0.55] }, { who: "tommy", action: "idle", pos: [0.418, 0, 0.4] }, { who: "tromp", action: "idle", pos: [0.0, 0, -1.5] }],
  11: [{ who: "tommy", action: "point", pos: [-0.286, 0, 0.55] }, { who: "raka", action: "idle", pos: [0.352, 0, 0.45] }],
  12: [{ who: "raka", action: "point", pos: [-0.352, 0, 0.5] }, { who: "tommy", action: "shock", pos: [0.374, 0, 0.4] }],
  13: [{ who: "raka", action: "point", pos: [-0.374, 0, 0.5] }, { who: "tommy", action: "idle", pos: [0.396, 0, 0.4] }],
  14: [{ who: "tommy", action: "idle", pos: [-0.308, 0, 0.5] }, { who: "raka", action: "point", pos: [0.352, 0, 0.45] }],
  15: [{ who: "tommy", action: "point", pos: [-0.286, 0, 0.55] }, { who: "raka", action: "cross", pos: [0.352, 0, 0.45] }],
  16: [{ who: "tommy", action: "shock", pos: [-0.198, 0, 0.55] }, { who: "raka", action: "idle", pos: [0.299, 0, 0.4] }],
  17: [{ who: "duncan", action: "sign", pos: [-0.154, 0, 0.2] }, { who: "raka", action: "idle", pos: [0.374, 0, 0.5] }, { who: "tommy", action: "idle", pos: [0.506, 0, -0.2] }],
  18: [{ who: "raka", action: "point", pos: [-0.308, 0, 0.55] }, { who: "tommy", action: "shock", pos: [0.352, 0, 0.45] }, { who: "duncan", action: "idle", pos: [0.506, 0, -0.3] }],
  19: [{ who: "tommy", action: "shock", pos: [-0.418, 0, 0.5] }, { who: "raka", action: "point", pos: [0.418, 0, 0.45] }, { who: "duncan", action: "idle", pos: [0.0, 0, -0.7] }],
  20: [{ who: "duncan", action: "sign", pos: [0.0, 0, -0.55] }, { who: "raka", action: "point", pos: [-0.361, 0, 0.5] }, { who: "tommy", action: "wave", pos: [0.361, 0, 0.45] }],
  21: [{ who: "tommy", action: "shock", pos: [-0.286, 0, 0.55] }, { who: "raka", action: "idle", pos: [0.352, 0, 0.45] }, { who: "duncan", action: "idle", pos: [0.44, 0, -0.3] }],
  22: [{ who: "raka", action: "point", pos: [-0.352, 0, 0.5] }, { who: "tommy", action: "wave", pos: [0.374, 0, 0.45] }, { who: "duncan", action: "idle", pos: [0.0, 0, -0.9] }],
  23: [{ who: "tommy", action: "point", pos: [-0.374, 0, 0.5] }, { who: "raka", action: "wave", pos: [0.374, 0, 0.5] }, { who: "duncan", action: "idle", pos: [0.0, 0, -0.9] }, { who: "tromp", action: "idle", pos: [0.537, 0, -0.6] }]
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
  { n: 1, a: 0, b: 134, light: "day", setup: "harbour", name: "HOOK Raka+dokumen+335+kapal",
    camA: [0.0256, 1.4520000000000002, 2.736], camB: [0.027648000000000002, 1.4120000000000001, 2.4560000000000004], lookA: [0, 0.9400000000000001, -0.4], lookB: [0, 0.92, -0.4], fov: 52,
    onetake: { carry: "Dokumen perang foreground + papan 335 YEARS + kapal Belanda besar", inFrame: "Raka besar menunjuk dokumen/335/kapal, Tommy mundur kaget", concept: "HOOK Raka+dokumen+335+kapal" } },
  { n: 2, a: 135, b: 220, light: "day", setup: "harbour", name: "Tommy: wars need battles, how many died?",
    camA: [-0.1516, 1.4064, 2.738], camB: [-0.163728, 1.3664, 2.458], lookA: [-0.1, 1.27, -0.3], lookB: [-0.15, 1.24, -0.3], fov: 54,
    onetake: { carry: "Meriam dermaga diam bersarang laba-laba", inFrame: "Tommy menghitung jari, menuntut bukti korban", concept: "Tommy: wars need battles, how many died?" } },
  { n: 3, a: 221, b: 302, light: "day", setup: "ship", name: "Raka: zero, nobody fired",
    camA: [0.15400000000000003, 1.5190000000000001, 3.05], camB: [0.16632000000000005, 1.479, 2.7699999999999996], lookA: [0, 1.47, -1.5], lookB: [0, 1.44, -1.5], fov: 55,
    onetake: { carry: "Meriam kapal diam, camar di atasnya, papan ZERO", inFrame: "Raka menegaskan nol tembakan, Tommy kaget", concept: "Raka: zero, nobody fired" } },
  { n: 4, a: 303, b: 373, light: "day", setup: "harbour", name: "1651 Royalist menyerang kapal Belanda",
    camA: [-0.19679999999999997, 2.5988, 4.723999999999999], camB: [-0.21254399999999998, 2.5588, 4.443999999999999], lookA: [0, 1.5, -2.0], lookB: [0, 1.45, -2.0], fov: 56,
    onetake: { carry: "Pelabuhan Scilly, perahu nelayan, kapal Belanda di laut", inFrame: "Raka menunjuk pelabuhan, kerumunan pulau ramai", concept: "1651 Royalist menyerang kapal Belanda" } },
  { n: 5, a: 374, b: 444, light: "day", setup: "ship", name: "Punch-in kapal dagang diserang",
    camA: [0.19679999999999997, 2.5068, 4.871999999999999], camB: [0.21254399999999998, 2.4668, 4.591999999999999], lookA: [0, 1.9, -3.0], lookB: [0, 1.85, -3.0], fov: 56,
    onetake: { carry: "Kapal Belanda besar + tong kargo di dermaga", inFrame: "Tommy menatap kapal, Raka menunjuk kargo", concept: "Punch-in kapal dagang diserang" } },
  { n: 6, a: 445, b: 671, light: "day", setup: "ship", name: "TERBANG PANJANG armada balas dendam+Tromp",
    camA: [-0.98, 1.869, 3.3999999999999995], camB: [-1.0584, 1.829, 3.119999999999999], lookA: [-0.7, 1.47, -2.2], lookB: [0.45, 1.47, -2.2], fov: 58,
    onetake: { carry: "Kamera meluncur menyusuri dermaga: kapal -> Tromp -> peti uang kosong", inFrame: "Tommy merunduk, Tromp menuntut ganti rugi kapal curian", concept: "TERBANG PANJANG armada balas dendam+Tromp" } },
  { n: 7, a: 672, b: 785, light: "day", setup: "archive", name: "Tromp deklarasi perang hanya Scilly",
    camA: [0.14960000000000004, 1.6056000000000001, 3.008], camB: [0.16156800000000004, 1.5656, 2.7279999999999998], lookA: [0, 1.32, -0.8], lookB: [0, 1.29, -0.8], fov: 54,
    onetake: { carry: "Pena bulu menulis deklarasi, segel lilin merah, gulungan treaty", inFrame: "Tromp menandatangani deklarasi perang Scilly saja", concept: "Tromp deklarasi perang hanya Scilly" } },
  { n: 8, a: 786, b: 884, light: "day", setup: "harbour", name: "Tommy: war on islands, not country?",
    camA: [-0.1516, 1.4178000000000002, 2.686], camB: [-0.163728, 1.3778000000000001, 2.4059999999999997], lookA: [-0.1, 1.3, -0.6], lookB: [-0.15, 1.27, -0.6], fov: 54,
    onetake: { carry: "Papan 1651 + pulau kecil vs kapal raksasa", inFrame: "Tommy tidak percaya perang hanya lawan pulau kecil", concept: "Tommy: war on islands, not country?" } },
  { n: 9, a: 885, b: 986, light: "day", setup: "archive", name: "Sejarawan debat kewenangan Tromp",
    camA: [0.14960000000000004, 1.6396000000000002, 3.0760000000000005], camB: [0.16156800000000004, 1.5996000000000001, 2.7960000000000003], lookA: [0, 1.32, -0.8], lookB: [0, 1.29, -0.8], fov: 55,
    onetake: { carry: "Dokumen deklarasi diperdebatkan di meja arsip", inFrame: "Raka dan Duncan berdebat, Tommy di tengah", concept: "Sejarawan debat kewenangan Tromp" } },
  { n: 10, a: 987, b: 1084, light: "calm", setup: "ship", name: "Blake memaksa menyerah, Belanda pulang",
    camA: [0.0, 2.4248, 4.672000000000001], camB: [0.0, 2.3848, 4.392], lookA: [0, 1.9, -3.2], lookB: [0, 1.85, -3.2], fov: 56,
    onetake: { carry: "Kapal Belanda berlayar menjauh tanpa tembakan", inFrame: "Tromp pergi, duo melambai bingung di dermaga", concept: "Blake memaksa menyerah, Belanda pulang" } },
  { n: 11, a: 1085, b: 1171, light: "calm", setup: "signing", name: "Tommy: no treaty, they just forgot?",
    camA: [-0.1552, 1.5004, 3.26], camB: [-0.16761600000000001, 1.4604, 2.9799999999999995], lookA: [-0.1, 1.27, -0.7], lookB: [-0.15, 1.24, -0.7], fov: 54,
    onetake: { carry: "Meja signing kosong, dokumen belum ditandatangani", inFrame: "Tommy menunjuk meja kosong tanpa perjanjian damai", concept: "Tommy: no treaty, they just forgot?" } },
  { n: 12, a: 1172, b: 1291, light: "calm", setup: "archive", name: "1654 damai tapi Scilly tidak disebut",
    camA: [0.14960000000000004, 1.6056000000000001, 3.0760000000000005], camB: [0.16156800000000004, 1.5656, 2.7960000000000003], lookA: [0, 1.32, -0.8], lookB: [0, 1.29, -0.8], fov: 55,
    onetake: { carry: "Treaty besar di meja, halaman kalender beterbangan", inFrame: "Raka menunjuk treaty yang melupakan Scilly", concept: "1654 damai tapi Scilly tidak disebut" } },
  { n: 13, a: 1292, b: 1346, light: "calm", setup: "archive", name: "Deklarasi tidur melewati abad",
    camA: [-0.1632, 1.7896, 3.216], camB: [-0.17625600000000002, 1.7496, 2.936], lookA: [0, 1.47, -1.0], lookB: [0, 1.44, -1.0], fov: 56,
    onetake: { carry: "Kalender 1700/1800/1900 beterbangan di atas arsip", inFrame: "Dokumen tidur, abad-abad terbang lewat", concept: "Deklarasi tidur melewati abad" } },
  { n: 14, a: 1347, b: 1400, light: "calm", setup: "archive", name: "Punch-in dokumen tidur di tumpukan",
    camA: [0.1632, 1.4536, 2.872], camB: [0.17625600000000002, 1.4136, 2.5919999999999996], lookA: [0, 1.27, -0.8], lookB: [0, 1.24, -0.8], fov: 54,
    onetake: { carry: "Tumpukan kertas arsip menimbun deklarasi", inFrame: "Raka menunjuk dokumen yang tertimbun", concept: "Punch-in dokumen tidur di tumpukan" } },
  { n: 15, a: 1401, b: 1463, light: "day", setup: "harbour", name: "Tommy: surely checked before 1985?",
    camA: [0.13640000000000002, 1.4178000000000002, 2.7479999999999998], camB: [0.14731200000000003, 1.3778000000000001, 2.468], lookA: [0, 1.3, -0.6], lookB: [0, 1.27, -0.6], fov: 54,
    onetake: { carry: "Dermaga damai, camar, meriam tua diam", inFrame: "Tommy menuntut: masa tidak ada yang cek kertasnya", concept: "Tommy: surely checked before 1985?" } },
  { n: 16, a: 1464, b: 1526, light: "day", setup: "harbour", name: "Punch-in Tommy meniup debu dokumen",
    camA: [-0.1516, 1.5342, 2.6239999999999997], camB: [-0.163728, 1.4942, 2.3439999999999994], lookA: [-0.1, 1.28, -0.6], lookB: [-0.15, 1.25, -0.6], fov: 54,
    onetake: { carry: "Papan 1986 mendekat, dokumen berdebu", inFrame: "Tommy kaget tiga abad nol tembakan", concept: "Punch-in Tommy meniup debu dokumen" } },
  { n: 17, a: 1527, b: 1614, light: "day", setup: "archive", name: "Roy Duncan menulis ke kedutaan",
    camA: [-0.14960000000000004, 1.6056000000000001, 3.0760000000000005], camB: [-0.16156800000000004, 1.5656, 2.7960000000000003], lookA: [0, 1.32, -0.8], lookB: [0, 1.29, -0.8], fov: 55,
    onetake: { carry: "Duncan menulis surat, papan 1986, rak arsip", inFrame: "Sejarawan Roy Duncan bertanya ke kedutaan Belanda", concept: "Roy Duncan menulis ke kedutaan" } },
  { n: 18, a: 1615, b: 1712, light: "day", setup: "archive", name: "Raka: are we still at war?",
    camA: [0.14960000000000004, 1.4971999999999999, 3.008], camB: [0.16156800000000004, 1.4571999999999998, 2.7279999999999998], lookA: [0, 1.3, -0.8], lookB: [0, 1.27, -0.8], fov: 54,
    onetake: { carry: "Rak arsip dicari, tidak ada peace treaty", inFrame: "Raka: masih perang? Tidak ditemukan perjanjian damai", concept: "Raka: are we still at war?" } },
  { n: 19, a: 1713, b: 1808, light: "day", setup: "signing", name: "Duta Belanda datang 1986",
    camA: [0.0, 1.9158, 4.266], camB: [0.0, 1.8758, 3.9859999999999998], lookA: [0, 1.35, -0.9], lookB: [0, 1.32, -0.9], fov: 56,
    onetake: { carry: "Meja signing + bendera Belanda/Inggris + bunting + kerumunan", inFrame: "Duta harus datang sendiri mengakhiri perang", concept: "Duta Belanda datang 1986" } },
  { n: 20, a: 1809, b: 1922, light: "day", setup: "signing", name: "17 April 1986 damai ditandatangani",
    camA: [0.1584, 1.6224000000000003, 3.3040000000000003], camB: [0.17107200000000003, 1.5824000000000003, 3.024], lookA: [0, 1.32, -0.8], lookB: [0, 1.29, -0.8], fov: 55,
    onetake: { carry: "Pena menandatangani dokumen, segel merah, papan 1986", inFrame: "Ambassador menandatangani perdamaian di Scilly", concept: "17 April 1986 damai ditandatangani" } },
  { n: 21, a: 1923, b: 2018, light: "day", setup: "signing", name: "Tommy: he must be exhausted",
    camA: [-0.1552, 1.4256000000000002, 3.2159999999999997], camB: [-0.16761600000000001, 1.3856000000000002, 2.936], lookA: [-0.1, 1.26, -0.6], lookB: [-0.15, 1.23, -0.6], fov: 54,
    onetake: { carry: "Dokumen damai selesai di meja signing", inFrame: "Tommy bercanda soal lelah 335 tahun", concept: "Tommy: he must be exhausted" } },
  { n: 22, a: 2019, b: 2110, light: "day", setup: "harbour", name: "Raka: sleep easier joke",
    camA: [0.13640000000000002, 1.5184000000000002, 2.872], camB: [0.14731200000000003, 1.4784000000000002, 2.5919999999999996], lookA: [0, 1.32, -0.6], lookB: [0, 1.29, -0.6], fov: 55,
    onetake: { carry: "Kapal Belanda jauh, warga pulau tertawa", inFrame: "Raka menyampaikan lelucon duta: tidur lebih nyenyak", concept: "Raka: sleep easier joke" } },
  { n: 23, a: 2111, b: 2188, light: "golden", setup: "harbour", name: "PAYOFF peace paper, Scilly tidur",
    camA: [0.13640000000000002, 1.5493999999999999, 2.9339999999999993], camB: [0.14731200000000003, 1.5093999999999999, 2.653999999999999], lookA: [0, 1.32, -0.6], lookB: [0, 1.28, -0.6], fov: 55,
    onetake: { carry: "Papan 335 YEARS kembali, kapal + mercusuar cahaya emas", inFrame: "Duo mengangguk ke kamera, CTA suara saja", concept: "PAYOFF peace paper, Scilly tidur" } }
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
const TALK_RAKA: [number, number][] = [[2, 133], [224, 301], [558, 669], [887, 984], [1294, 1399], [1618, 1711], [2021, 2109]];
const TALK_TOMMY: [number, number][] = [[137, 219], [447, 554], [789, 882], [1087, 1170], [1404, 1525], [1715, 1807], [1925, 2016]];
export const rakaTalking = (f: number): boolean => TALK_RAKA.some(([a, b]) => f >= a && f < b);
export const tommyTalking = (f: number): boolean => TALK_TOMMY.some(([a, b]) => f >= a && f < b);
export const talkAt = (f: number): number => (rakaTalking(f) || tommyTalking(f)) ? rhubarbTalkAt(f) : 0;

// ---- Rhubarb lip-sync (cue -> openness 0/0,5/1); kosong = envelope ----
export const RHUBARB_CUES: [number, number][] = [[0.0,0], [0.51,0.5], [0.71,1], [1.03,0.5], [1.37,0], [1.61,0.5], [1.71,1], [1.97,0.5], [2.19,0], [2.29,0.5], [2.51,1], [2.64,0.5], [2.77,0], [3.35,0.5], [3.93,1], [4.29,0], [4.58,0.5], [4.83,0], [5.24,0.5], [5.39,1], [5.71,0], [6.21,0.5], [6.29,0], [6.43,0.5], [6.66,1], [6.89,0.5], [7.04,0], [7.2,0.5], [7.28,0], [7.45,1], [7.75,0], [7.91,0.5], [8.03,0], [8.33,0.5], [8.75,1], [9.09,0.5], [9.35,0], [9.47,0.5], [9.73,1], [9.93,0], [10.17,0.5], [10.33,0], [10.64,0.5], [10.95,1], [11.19,0.5], [11.29,0], [11.41,0.5], [11.73,0], [12.13,1], [12.31,0.5], [12.43,0], [12.63,0.5], [12.81,1], [13.01,0.5], [13.15,0], [13.37,0.5], [13.79,1], [14.15,0.5], [14.33,0], [14.91,0.5], [15.05,1], [15.33,0.5], [15.53,0], [15.81,0.5], [15.99,1], [16.27,0], [16.41,0.5], [16.61,0], [17.23,0.5], [17.49,0], [17.75,1], [17.95,0.5], [18.23,0], [18.86,0.5], [19.16,1], [19.48,0.5], [19.78,0], [19.98,0.5], [20.52,1], [20.7,0.5], [21.08,0], [21.4,0.5], [21.6,1], [21.88,0.5], [22.16,0], [22.66,0.5], [22.8,1], [23.18,0.5], [23.68,0], [23.9,0.5], [24.16,1], [24.46,0], [24.62,0.5], [24.76,0], [25.1,0.5], [25.36,1], [25.5,0.5], [25.76,0], [25.84,0.5], [26.06,0], [26.28,1], [26.44,0], [26.9,0.5], [26.98,0], [27.22,0.5], [27.46,1], [27.7,0.5], [27.96,0], [28.64,0.5], [28.7,1], [28.82,0.5], [28.98,0], [29.56,0.5], [29.88,1], [30.12,0], [30.5,0.5], [30.7,0], [31.0,0.5], [31.32,1], [31.64,0.5], [31.84,0], [32.28,0.5], [32.46,1], [32.66,0.5], [32.78,0], [33.18,0.5], [33.4,1], [33.72,0.5], [33.88,0], [34.2,0.5], [34.3,1], [34.58,0.5], [34.78,0], [35.22,0.5], [35.28,1], [35.5,0.5], [35.68,0], [35.88,0.5], [36.06,0], [36.24,1], [36.42,0.5], [36.7,0], [37.02,0.5], [37.22,1], [37.54,0], [37.8,0.5], [37.9,0], [38.08,0.5], [38.48,0], [38.7,1], [38.88,0], [39.14,0.5], [39.36,0], [39.54,0.5], [39.62,1], [39.88,0.5], [40.1,0], [40.32,0.5], [40.62,1], [40.97,0.5], [41.32,0], [41.82,0.5], [41.96,1], [42.1,0.5], [42.36,0], [42.62,0.5], [42.96,0], [43.14,1], [43.24,0.5], [43.56,0], [43.8,0.5], [44.1,1], [44.34,0.5], [44.68,0], [45.46,0.5], [45.84,0], [45.98,1], [46.02,0.5], [46.24,0], [46.79,0.5], [46.99,1], [47.27,0], [47.65,0.5], [47.85,0], [48.65,0.5], [48.93,1], [49.13,0.5], [49.47,0], [49.87,0.5], [50.14,1], [50.41,0], [50.97,0.5], [51.33,0], [51.49,0.5], [51.75,1], [52.09,0.5], [52.29,0], [52.45,0.5], [52.59,1], [52.87,0.5], [53.17,0], [53.41,0.5], [53.69,0], [53.92,1], [54.04,0.5], [54.12,0], [54.4,0.5], [54.52,1], [54.7,0], [55.12,0.5], [55.2,0], [55.4,0.5], [55.74,1], [55.9,0.5], [56.22,0], [56.42,0.5], [56.5,1], [56.64,0.5], [56.86,0], [57.33,0.5], [57.65,1], [57.97,0], [58.37,0.5], [58.45,0], [58.69,0.5], [59.07,1], [59.31,0.5], [59.49,0], [59.79,0.5], [59.87,1], [60.05,0], [60.37,0.5], [60.55,0], [60.75,0.5], [61.37,1], [61.67,0.5], [62.21,0], [62.45,0.5], [62.95,1], [63.27,0.5], [63.49,0], [63.73,0.5], [63.95,0], [64.16,1], [64.29,0.5], [64.42,0], [64.96,0.5], [65.5,1], [65.82,0], [66.02,0.5], [66.2,0], [66.34,0.5], [66.48,1], [66.58,0.5], [66.9,0], [67.48,0.5], [67.66,1], [68.12,0.5], [68.2,0], [68.46,0.5], [68.78,0], [68.96,1], [69.06,0.5], [69.28,0], [69.46,0.5], [69.74,1], [70.04,0.5], [70.24,0], [70.9,0.5], [71.0,1], [71.12,0.5], [71.34,0], [71.7,0.5], [71.92,1], [72.16,0], [72.3,0.5], [72.5,0], [72.66,0.5], [72.8,0]];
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
  tromp: ["neutral","neutral","stern","neutral","stern","stern","stern","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","smile"],
  duncan: ["neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","smile","neutral","smile","stern","grin","grin"],
};
export const exprAt = (who: string, f: number): string => EXPR[who][shotAt(f) - 1] ?? "neutral";
export const rakaExpr = (f: number): string => exprAt("raka", f);
export const tommyExpr = (f: number): string => exprAt("tommy", f);
export const SHOT_DURATIONS = SHOTS.map((s) => s.b - s.a + 1);
export const CARRY = SHOTS.map((s) => s.onetake.carry);
