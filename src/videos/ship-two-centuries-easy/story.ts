// Ship in Two Centuries? SS Warrimoo 1899/1900 — Video 132 (legenda UNPROVEN).
// 1080x1920, 30 fps, TOTAL 2141 frame (71.37 dtk, timing NYATA dari voice-en/segments.json).
// 22 shot, median 2.97 dtk (Ricks 2,5-3,5), setup 4
// (deck / chart / archive / payoff, satu dunia dek Warrimoo koheren),
// shot terbang panjang S4 rute+kalender. Dissolve 10 frame tiap batas.
// Kamera smooth parah smootherstep, tanpa wobble. Hook frame 0: Raka pelaut
// besar + kapal terbelah papan 1899/1900.
// DUO: Raka pencerita menyatakan legenda, Tommy skeptis; Captain Phillips +
// navigator + kru/penumpang 2.98D, kostum pelaut 1890s. Lip-sync gated per
// pembicara (Rhubarb bila cues ada, else talk envelope); Miles talk=0.
// File di-generate gen-story.py — edit shot di gen-story.py lalu jalankan ulang.
export const FPS = 30;
export const TOTAL = 2141;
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
  1: [{ who: "raka", action: "point", pos: [-0.273, 0, 0.35] }, { who: "tommy", action: "shock", pos: [0.343, 0, 0.3] }],
  2: [{ who: "tommy", action: "point", pos: [-0.242, 0, 0.45] }, { who: "raka", action: "cross", pos: [0.317, 0, 0.25] }],
  3: [{ who: "raka", action: "point", pos: [-0.286, 0, 0.55] }, { who: "tommy", action: "shock", pos: [0.374, 0, 0.4] }],
  4: [{ who: "tommy", action: "shock", pos: [-0.88, 0, 0.5] }, { who: "raka", action: "point", pos: [-0.374, 0, 0.4] }, { who: "phillips", action: "point", pos: [0.33, 0, -0.1] }],
  5: [{ who: "phillips", action: "point", pos: [-0.154, 0, 0.2] }, { who: "raka", action: "idle", pos: [0.374, 0, 0.5] }, { who: "tommy", action: "shock", pos: [0.506, 0, -0.2] }],
  6: [{ who: "phillips", action: "point", pos: [-0.242, 0, 0.35] }, { who: "raka", action: "idle", pos: [0.33, 0, 0.45] }],
  7: [{ who: "tommy", action: "point", pos: [-0.264, 0, 0.5] }, { who: "raka", action: "cross", pos: [0.343, 0, 0.4] }],
  8: [{ who: "raka", action: "point", pos: [-0.682, 0, 0.5] }, { who: "nav", action: "point", pos: [-0.343, 0, 0.25] }, { who: "nav", action: "point", pos: [0.0, 0, 0.15] }, { who: "nav", action: "point", pos: [0.343, 0, 0.25] }, { who: "tommy", action: "shock", pos: [0.682, 0, 0.5] }],
  9: [{ who: "raka", action: "point", pos: [-0.374, 0, 0.5] }, { who: "tommy", action: "shock", pos: [0.396, 0, 0.4] }],
  10: [{ who: "tommy", action: "point", pos: [-0.374, 0, 0.5] }, { who: "raka", action: "idle", pos: [0.396, 0, 0.45] }],
  11: [{ who: "raka", action: "point", pos: [-0.352, 0, 0.5] }, { who: "tommy", action: "shock", pos: [0.374, 0, 0.45] }],
  12: [{ who: "raka", action: "point", pos: [-0.374, 0, 0.5] }, { who: "tommy", action: "idle", pos: [0.374, 0, 0.45] }],
  13: [{ who: "tommy", action: "walk", pos: [-0.286, 0, 0.55] }, { who: "raka", action: "idle", pos: [0.352, 0, 0.45] }],
  14: [{ who: "raka", action: "point", pos: [-0.308, 0, 0.55] }, { who: "tommy", action: "shock", pos: [0.352, 0, 0.45] }],
  15: [{ who: "raka", action: "point", pos: [-0.352, 0, 0.5] }, { who: "tommy", action: "shock", pos: [0.374, 0, 0.45] }],
  16: [{ who: "tommy", action: "shock", pos: [-0.308, 0, 0.55] }, { who: "raka", action: "cross", pos: [0.352, 0, 0.45] }],
  17: [{ who: "raka", action: "point", pos: [-0.352, 0, 0.5] }, { who: "tommy", action: "shock", pos: [0.374, 0, 0.45] }],
  18: [{ who: "raka", action: "point", pos: [-0.374, 0, 0.5] }, { who: "tommy", action: "idle", pos: [0.374, 0, 0.45] }],
  19: [{ who: "tommy", action: "shock", pos: [-0.242, 0, 0.5] }, { who: "raka", action: "point", pos: [0.264, 0, 0.45] }],
  20: [{ who: "tommy", action: "point", pos: [-0.308, 0, 0.55] }, { who: "raka", action: "idle", pos: [0.352, 0, 0.45] }],
  21: [{ who: "raka", action: "point", pos: [-0.352, 0, 0.5] }, { who: "tommy", action: "wave", pos: [0.374, 0, 0.45] }],
  22: [{ who: "tommy", action: "point", pos: [-0.374, 0, 0.5] }, { who: "raka", action: "wave", pos: [0.374, 0, 0.5] }, { who: "phillips", action: "idle", pos: [0.0, 0, -0.9] }]
};
export const castFor = (id: number): (CastMember & { rotY: number })[] =>
  (CAST[id] ?? []).map((m) => { charDef(m.who); return { ...m, rotY: 0 }; });

export type ShotDef = {
  n: number; a: number; b: number; light: "day" | "calm" | "silver" | "golden" | "night";
  setup: "deck" | "chart" | "archive" | "payoff"; name: string;
  camA: V3; camB: V3; lookA: V3; lookB: V3; fov: number;
  onetake: { carry: string; inFrame: string; concept: string };
};
export const SHOTS: ShotDef[] = [
  { n: 1, a: 0, b: 78, light: "golden", setup: "deck", name: "HOOK Raka pelaut+kapal terbelah 1899/1900",
    camA: [0.026800000000000004, 1.4760000000000002, 2.8830000000000005], camB: [0.028944000000000008, 1.4360000000000002, 2.6030000000000006], lookA: [0, 0.9400000000000001, -0.4], lookB: [0, 0.92, -0.4], fov: 52,
    onetake: { carry: "Kalender 31 DEC 1899 / 1 JAN 1900 taunt object + funnel/mast Warrimoo", inFrame: "Raka besar 60-70% menunjuk papan 1899 vs 1900, Tommy mundur kaget", concept: "HOOK Raka pelaut+kapal terbelah 1899/1900" } },
  { n: 2, a: 79, b: 167, light: "night", setup: "chart", name: "Tommy: ships cross lines every day",
    camA: [-0.18040000000000003, 1.4416000000000002, 3.522], camB: [-0.19483200000000006, 1.4016000000000002, 3.242], lookA: [-0.1, 1.27, -0.3], lookB: [-0.15, 1.24, -0.3], fov: 54,
    onetake: { carry: "Chart Pasifik equator+date line di meja chart", inFrame: "Tommy menghitung garis di chart, menuntut: impossible-nya apa", concept: "Tommy: ships cross lines every day" } },
  { n: 3, a: 168, b: 280, light: "night", setup: "deck", name: "Raka: bow 1900 stern 1899",
    camA: [0.15400000000000003, 1.5190000000000001, 3.05], camB: [0.16632000000000005, 1.479, 2.7699999999999996], lookA: [0, 1.47, -1.5], lookB: [0, 1.44, -1.5], fov: 55,
    onetake: { carry: "Papan BOW 1900 kanan / STERN 1899 kiri, garis belah dek menyala", inFrame: "Raka menunjuk haluan 1900 vs buritan 1899", concept: "Raka: bow 1900 stern 1899" } },
  { n: 4, a: 281, b: 602, light: "calm", setup: "deck", name: "TERBANG PANJANG rute Vancouver-Sydney+kalender+chart equator",
    camA: [-1.1019999999999999, 2.0572, 5.392], camB: [1.0779999999999998, 1.9192, 4.952], lookA: [-0.75, 1.45, -2.0], lookB: [0.55, 1.4, -2.0], fov: 58,
    onetake: { carry: "Kamera meluncur sepanjang dek: funnel -> lifeboat -> kalender 1899/1900 di tangan Tommy", inFrame: "Warrimoo berlayar Pasifik malam berbintang, Tommy pegang dua kalender", concept: "TERBANG PANJANG rute Vancouver-Sydney+kalender+chart equator" } },
  { n: 5, a: 603, b: 654, light: "night", setup: "deck", name: "Captain Phillips bridge wheel+telegraph",
    camA: [0.15400000000000003, 1.614, 3.1899999999999995], camB: [0.16632000000000005, 1.574, 2.9099999999999993], lookA: [0, 1.32, -0.8], lookB: [0, 1.29, -0.8], fov: 55,
    onetake: { carry: "Bridge putih + wheel kayu + engine telegraph kuningan", inFrame: "Kapten Phillips atur haluan+kecepatan menuju tengah malam", concept: "Captain Phillips bridge wheel+telegraph" } },
  { n: 6, a: 655, b: 705, light: "night", setup: "deck", name: "Punch-in engine telegraph MIDNIGHT",
    camA: [-0.15200000000000002, 1.444, 2.7399999999999998], camB: [-0.16416000000000003, 1.404, 2.46], lookA: [-0.1, 1.22, -0.9], lookB: [-0.12, 1.2, -0.9], fov: 50,
    onetake: { carry: "Insert: telegraph FULL AHEAD + jam kapal 12:00", inFrame: "Punch-in kata midnight", concept: "Punch-in engine telegraph MIDNIGHT" } },
  { n: 7, a: 706, b: 804, light: "night", setup: "deck", name: "Tommy grips wheel: invisible lines?",
    camA: [-0.16600000000000004, 1.4330000000000003, 3.1099999999999994], camB: [-0.17928000000000005, 1.3930000000000002, 2.829999999999999], lookA: [-0.1, 1.3, -0.6], lookB: [-0.15, 1.27, -0.6], fov: 54,
    onetake: { carry: "Wheel di tangan Tommy, dua garis cahaya tak kasat mata di laut", inFrame: "Tommy genggam wheel, tidak percaya garis tak terlihat", concept: "Tommy grips wheel: invisible lines?" } },
  { n: 8, a: 805, b: 909, light: "night", setup: "deck", name: "Five navigators sextant sun/stars",
    camA: [0.0, 1.7928000000000002, 4.411999999999999], camB: [0.0, 1.7528000000000001, 4.131999999999999], lookA: [0, 1.35, -1.0], lookB: [0, 1.32, -1.0], fov: 56,
    onetake: { carry: "Sextant kuningan 3D di tangan navigator, bintang+bulan", inFrame: "Lima navigator cek matahari lalu bintang tiap 3 jam (duo+3 nav terlihat, 2 nav kru latar)", concept: "Five navigators sextant sun/stars" } },
  { n: 9, a: 910, b: 1011, light: "day", setup: "deck", name: "Bow summer 1 JAN 1900",
    camA: [0.19679999999999997, 2.2068000000000003, 4.523999999999999], camB: [0.21254399999999998, 2.1668000000000003, 4.243999999999999], lookA: [0, 1.6, -2.2], lookB: [0, 1.55, -2.2], fov: 56,
    onetake: { carry: "Papan 1 JAN 1900 + matahari summer di sisi haluan", inFrame: "Haluan masuk summer selatan 1 Jan 1900 (supposedly)", concept: "Bow summer 1 JAN 1900" } },
  { n: 10, a: 1012, b: 1122, light: "silver", setup: "deck", name: "Stern winter 31 DEC 1899",
    camA: [-0.19679999999999997, 2.2068000000000003, 4.523999999999999], camB: [-0.21254399999999998, 2.1668000000000003, 4.243999999999999], lookA: [0, 1.6, -2.2], lookB: [0, 1.55, -2.2], fov: 56,
    onetake: { carry: "Papan 31 DEC 1899 + salju winter di sisi buritan", inFrame: "Buritan tetap winter utara 31 Dec 1899", concept: "Stern winter 31 DEC 1899" } },
  { n: 11, a: 1123, b: 1225, light: "golden", setup: "deck", name: "Two days/months/seasons/years one deck",
    camA: [0.0, 1.9338, 4.468], camB: [0.0, 1.8938, 4.188], lookA: [0, 1.45, -1.6], lookB: [0, 1.42, -1.6], fov: 56,
    onetake: { carry: "Empat label 2 DAYS/2 MONTHS/2 SEASONS/2 YEARS pop di dek terbelah", inFrame: "Raka hitung empat 'dua' di satu dek", concept: "Two days/months/seasons/years one deck" } },
  { n: 12, a: 1226, b: 1311, light: "night", setup: "chart", name: "Globe equator+date line mechanism",
    camA: [0.17160000000000003, 1.6520000000000001, 3.624000000000001], camB: [0.18532800000000005, 1.612, 3.344000000000001], lookA: [0, 1.34, -0.9], lookB: [0, 1.31, -0.9], fov: 55,
    onetake: { carry: "Globe 3D equator+date line berputar, kalender melompat", inFrame: "Mekanisme: hemisphere berubah, kalender melompat", concept: "Globe equator+date line mechanism" } },
  { n: 13, a: 1312, b: 1389, light: "night", setup: "deck", name: "Tommy walks bow to stern back in time",
    camA: [-0.16600000000000004, 1.4939999999999998, 3.1499999999999995], camB: [-0.17928000000000005, 1.4539999999999997, 2.869999999999999], lookA: [-0.1, 1.27, -0.7], lookB: [-0.15, 1.24, -0.7], fov: 54,
    onetake: { carry: "Tommy jalan haluan->buritan, kalender flip mundur", inFrame: "Jalan ke buritan = jalan mundur waktu?", concept: "Tommy walks bow to stern back in time" } },
  { n: 14, a: 1390, b: 1459, light: "golden", setup: "deck", name: "One foot Monday one foot Sunday",
    camA: [0.15400000000000003, 1.459, 3.08], camB: [0.16632000000000005, 1.419, 2.8], lookA: [0, 1.27, -0.7], lookB: [0, 1.24, -0.7], fov: 54,
    onetake: { carry: "Papan dek MONDAY / SUNDAY di bawah kaki Raka", inFrame: "Hanya di atas kertas: Senin vs Minggu", concept: "One foot Monday one foot Sunday" } },
  { n: 15, a: 1460, b: 1538, light: "silver", setup: "archive", name: "Catch: no contemporary report",
    camA: [-0.17160000000000003, 1.6086, 3.5460000000000007], camB: [-0.18532800000000005, 1.5686, 3.266000000000001], lookA: [0, 1.32, -0.9], lookB: [0, 1.29, -0.9], fov: 55,
    onetake: { carry: "Arsip koran kosong + papan NO REPORT ?", inFrame: "Catch: tidak ada laporan kontemporer", concept: "Catch: no contemporary report" } },
  { n: 16, a: 1539, b: 1627, light: "silver", setup: "archive", name: "Tommy: no logbook no newspaper?",
    camA: [0.17160000000000003, 1.5262, 3.49], camB: [0.18532800000000005, 1.4862, 3.21], lookA: [0, 1.3, -0.8], lookB: [0, 1.27, -0.8], fov: 54,
    onetake: { carry: "Logbook kosong terbuka di meja arsip", inFrame: "Tommy cari logbook/koran yang tidak ada", concept: "Tommy: no logbook no newspaper?" } },
  { n: 17, a: 1628, b: 1717, light: "silver", setup: "archive", name: "1942 newspaper appears",
    camA: [-0.17160000000000003, 1.6520000000000001, 3.624000000000001], camB: [-0.18532800000000005, 1.612, 3.344000000000001], lookA: [0, 1.34, -0.9], lookB: [0, 1.31, -0.9], fov: 55,
    onetake: { carry: "Koran 1942 muncul berdebu di rak arsip", inFrame: "Versi tertua Snopes: 1942, empat puluh tahun kemudian", concept: "1942 newspaper appears" } },
  { n: 18, a: 1718, b: 1768, light: "silver", setup: "archive", name: "Snopes UNPROVEN stamp+sextant uncertainty",
    camA: [0.17160000000000003, 1.6086, 3.5460000000000007], camB: [0.18532800000000005, 1.5686, 3.266000000000001], lookA: [0, 1.32, -0.9], lookB: [0, 1.29, -0.9], fov: 55,
    onetake: { carry: "Stamp UNPROVEN merah + lingkaran ketidakpastian sextant di chart", inFrame: "Snopes: unproven, navigasi Victorian tidak sepresisi itu", concept: "Snopes UNPROVEN stamp+sextant uncertainty" } },
  { n: 19, a: 1769, b: 1820, light: "silver", setup: "archive", name: "Punch-in stamp UNPROVEN",
    camA: [-0.1492, 1.4806, 3.056], camB: [-0.161136, 1.4405999999999999, 2.776], lookA: [-0.1, 1.27, -1.0], lookB: [-0.12, 1.25, -1.0], fov: 50,
    onetake: { carry: "Insert: stamp UNPROVEN menghantam koran 1942", inFrame: "Punch-in kata unproven", concept: "Punch-in stamp UNPROVEN" } },
  { n: 20, a: 1821, b: 1935, light: "calm", setup: "deck", name: "Tommy punchline legend crossed 40 years",
    camA: [-0.16600000000000004, 1.5, 3.1499999999999995], camB: [-0.17928000000000005, 1.46, 2.869999999999999], lookA: [-0.1, 1.29, -0.7], lookB: [-0.15, 1.26, -0.7], fov: 54,
    onetake: { carry: "Pesawat kertas legenda terbang melewati papan dekade 1900->1940", inFrame: "Legenda menyeberang 40 tahun lebih dulu", concept: "Tommy punchline legend crossed 40 years" } },
  { n: 21, a: 1936, b: 2060, light: "golden", setup: "deck", name: "Raka: 1900 not 20th century, 1901 was",
    camA: [0.15400000000000003, 1.544, 3.29], camB: [0.16632000000000005, 1.504, 3.01], lookA: [0, 1.32, -0.7], lookB: [0, 1.29, -0.7], fov: 55,
    onetake: { carry: "Kalender taunt kembali: 1900 dicoret, 1901 = abad 20", inFrame: "Koreksi abad: 1900 masih abad 19", concept: "Raka: 1900 not 20th century, 1901 was" } },
  { n: 22, a: 2061, b: 2140, light: "golden", setup: "payoff", name: "PAYOFF duo dek fajar CTA suara",
    camA: [0.15400000000000003, 1.579, 3.3899999999999992], camB: [0.16632000000000005, 1.539, 3.1099999999999994], lookA: [0, 1.32, -0.6], lookB: [0, 1.28, -0.6], fov: 55,
    onetake: { carry: "Kalender 1899/1900 kembali + kapal fajar hangat, tanpa kartu UI", inFrame: "Duo mengangguk ke kamera, CTA suara saja", concept: "PAYOFF duo dek fajar CTA suara" } }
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
export const lightAt = (f: number): "day" | "calm" | "silver" | "golden" | "night" => SHOTS[shotAt(f) - 1].light;
export const FLASHES: number[] = [];
export const flashAt = (_f: number): number => 0;
export const shakeAt = (_f: number): number => 0;
export const floatEnv = (_f: number): number => 0; // smooth parah: tanpa micro-wobble
export const fadeAt = (f: number): number => f < TOTAL - 15 ? 0 : smooth((f - (TOTAL - 15)) / 15);

// ---- talk windows (frame); Miles = talk 0 ----
const TALK_RAKA: [number, number][] = [[2, 76], [170, 279], [476, 601], [808, 907], [1125, 1224], [1392, 1458], [1630, 1715], [1938, 2059]];
const TALK_TOMMY: [number, number][] = [[81, 166], [392, 472], [708, 803], [1015, 1121], [1314, 1388], [1542, 1626], [1823, 1934]];
export const rakaTalking = (f: number): boolean => TALK_RAKA.some(([a, b]) => f >= a && f < b);
export const tommyTalking = (f: number): boolean => TALK_TOMMY.some(([a, b]) => f >= a && f < b);
export const talkAt = (f: number): number => (rakaTalking(f) || tommyTalking(f)) ? rhubarbTalkAt(f) : 0;

// ---- Rhubarb lip-sync (cue -> openness 0/0,5/1); kosong = envelope ----
export const RHUBARB_CUES: [number, number][] = [[0.0,0], [0.45,0.5], [0.67,1], [0.85,0.5], [0.97,0], [1.03,0.5], [1.21,1], [1.41,0.5], [1.69,0], [1.99,0.5], [2.21,1], [2.41,0], [2.693,0.5], [2.973,0], [3.333,0.5], [3.593,1], [3.833,0.5], [4.173,0], [4.573,0.5], [4.653,1], [4.813,0.5], [5.033,0], [5.133,0.5], [5.353,0], [5.683,1], [5.923,0.5], [6.303,0], [6.543,0.5], [6.803,1], [7.083,0.5], [7.203,0], [7.403,0.5], [7.603,0], [7.923,1], [7.983,0.5], [8.263,0], [8.543,0.5], [8.833,1], [9.123,0], [9.436,0.5], [9.616,0], [9.736,0.5], [9.816,1], [10.036,0], [10.216,0.5], [10.496,0], [10.736,0.5], [11.136,1], [11.416,0.5], [11.676,0], [12.036,0.5], [12.236,1], [12.376,0], [12.436,0.5], [12.606,0], [13.083,0.5], [13.263,1], [13.523,0], [13.683,0.5], [13.783,0], [14.263,0.5], [14.503,0], [14.643,1], [14.943,0.5], [15.063,0], [15.443,0.5], [15.563,0], [15.868,1], [16.248,0], [16.388,0.5], [16.468,0], [16.788,0.5], [16.928,1], [17.148,0.5], [17.348,0], [17.461,0.5], [17.575,1], [17.688,0], [17.908,0.5], [18.328,0], [18.568,0.5], [18.708,1], [19.588,0.5], [19.908,0], [20.402,0.5], [20.622,1], [21.062,0.5], [21.542,0], [21.742,0.5], [21.882,1], [22.122,0.5], [22.482,0], [22.622,0.5], [22.822,1], [23.062,0.5], [23.222,0], [23.609,0.5], [23.789,0], [23.989,1], [24.089,0.5], [24.369,0], [24.489,0.5], [25.009,1], [25.309,0.5], [25.749,0], [26.229,0.5], [26.569,0], [26.92,1], [27.18,0.5], [27.24,0], [28.04,0.5], [28.18,1], [28.32,0.5], [28.46,0], [28.64,0.5], [28.92,1], [29.02,0.5], [29.28,0], [29.88,0.5], [29.98,1], [30.08,0], [30.396,0.5], [30.516,0], [30.956,0.5], [31.016,1], [31.156,0.5], [31.616,0], [31.836,0.5], [32.156,1], [32.436,0], [32.616,0.5], [33.036,0], [33.343,0.5], [33.429,1], [33.516,0], [33.821,0.5], [33.961,0], [34.381,0.5], [34.681,1], [34.901,0.5], [35.081,0], [35.721,0.5], [36.541,1], [36.748,0.5], [36.954,0], [37.508,0.5], [37.728,0], [37.848,1], [37.968,0], [38.168,0.5], [38.288,0], [38.768,0.5], [38.988,0], [39.248,1], [39.468,0], [39.668,0.5], [39.668,0], [39.888,0.5], [40.208,1], [40.508,0.5], [40.668,0], [41.048,0.5], [41.168,1], [41.428,0], [41.668,0.5], [41.848,0], [42.288,0.5], [42.348,1], [42.448,0.5], [42.648,0], [43.028,0.5], [43.248,1], [43.448,0], [43.793,0.5], [44.053,0], [44.373,0.5], [44.553,1], [44.813,0.5], [45.013,0], [45.453,0.5], [45.713,1], [45.873,0.5], [46.073,0], [46.581,0.5], [46.701,1], [46.901,0], [47.021,0.5], [47.121,0], [47.441,0.5], [47.541,1], [47.801,0], [48.081,0.5], [48.221,0], [48.74,0.5], [48.92,1], [49.22,0.5], [49.24,0], [49.62,0.5], [49.84,1], [50.24,0.5], [50.6,0], [51.02,0.5], [51.2,0], [51.386,1], [51.566,0.5], [51.926,0], [52.166,0.5], [52.566,0], [52.866,1], [52.986,0.5], [53.226,0], [53.366,0.5], [53.586,1], [53.866,0], [53.886,0.5], [54.086,0], [54.598,0.5], [54.718,1], [54.878,0.5], [55.198,0], [55.458,0.5], [55.658,1], [55.851,0.5], [56.045,0], [56.518,0.5], [56.878,1], [57.118,0], [57.333,0.5], [57.613,0], [57.773,0.5], [57.913,1], [58.393,0], [58.513,0.5], [58.733,0], [59.113,0.5], [59.513,1], [59.673,0.5], [59.813,0], [60.013,0.5], [60.373,0], [60.77,1], [60.89,0.5], [61.13,0], [61.29,0.5], [61.43,1], [61.55,0.5], [61.69,0], [61.95,0.5], [62.23,0], [62.51,1], [62.57,0.5], [62.69,0], [62.97,0.5], [63.14,1], [63.31,0.5], [63.97,0], [64.602,0.5], [64.802,1], [64.922,0.5], [65.142,0], [65.662,0.5], [65.852,1], [66.042,0.5], [66.602,0], [66.722,0.5], [67.022,1], [67.262,0], [67.482,0.5], [67.542,0], [67.742,0.5], [67.975,1], [68.209,0.5], [68.442,0], [69.251,0.5], [69.351,1], [69.491,0.5], [69.711,0], [70.071,0.5], [70.271,1], [70.531,0.5], [70.831,0], [70.991,0.5], [71.151,0]];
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
  raka: ["stern","neutral","stern","stern","neutral","neutral","neutral","stern","smile","neutral","stern","stern","neutral","smile","stern","neutral","stern","stern","stern","neutral","grin","grin"],
  tommy: ["shock","stern","shock","shock","shock","neutral","stern","shock","shock","stern","shock","neutral","stern","shock","shock","shock","shock","neutral","shock","stern","neutral","grin"],
  phillips: ["neutral","neutral","neutral","stern","stern","stern","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","smile"],
  nav: ["neutral","neutral","neutral","neutral","neutral","neutral","neutral","stern","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral","neutral"],
};
export const exprAt = (who: string, f: number): string => EXPR[who][shotAt(f) - 1] ?? "neutral";
export const rakaExpr = (f: number): string => exprAt("raka", f);
export const tommyExpr = (f: number): string => exprAt("tommy", f);
export const SHOT_DURATIONS = SHOTS.map((s) => s.b - s.a + 1);
export const CARRY = SHOTS.map((s) => s.onetake.carry);
