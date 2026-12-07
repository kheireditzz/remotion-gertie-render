// "Why Cashiers Keep Winning The Lottery" — Video 100 (Ricks Clips #133).
// EASY-RENDER version (CashiersLotteryEasy, 720x1280, 30 fps, 2046 frames FINAL).
// 17 shots = 18 script segments (shot 17 = S17+S18 digabung: finale + CTA voice).
// Batas frame FINAL dari segments.json (audio, 8 Des 2026): voice total 68,19 dtk,
// 282 kata, pace 4,14 kata/dtk; TOTAL 2046 = 68,20 dtk. Batas shot = awal segmen
// (frame @30fps). Kata kunci: "Unluckily" f1221 (record scratch f1209);
// "subscribe," f2012; "share." f2038-2043; fade-out f2034-2046.
// Whisper menggabung angka lisan jadi digit ("252", "$719,000") — 257 token vs
// 282 kata; timing token tetap valid, subtitle dipetakan dari segments.json.
// Dunia: SATU toko kelontong Florida (x -10..10) + jalan Florida (x -26..-14)
// + meja papan tulis matematika (x 14..26). Kamera tidak pernah keluar dunia.
// DUO WAJIB (Kondo 7 Des 2026): TOMMY (lead host) + RAKA (protagonis) HARUS
// berdua di setiap video; nama keduanya diucapkan (S2 "Raka", S6 "Tommy");
// debat wajib 3 sahut-sahutan (S1-S2, S6-S7, S14-S15). Raka = pemeran utama
// (kamera mengikutinya); Tommy = karakter utama channel.
// Dialog: Raka = Twenty, Tommy = Magnus; lip-sync 4,2 Hz via rakaTalkAt/
// tommyTalkAt (mulut "O" hanya saat yang bersangkutan bicara).
// 2.98D v2 (DISETUJUI Kondo 6 Des ~16:30 WIB): nilai di toon.ts JANGAN diubah.
// CTA voice saja, TANPA UI end card; fade out 12 frame terakhir.
// Hard cut semua (gaya Ricks Clips): XFADE kosong, FLASHES kosong.
import {
  lowAngle, highAngle, pushIn3d, trackingSide, toCamFn,
  anglePlan,
} from "./camera3d";
import type { Beat, AngleChoice } from "./camera3d";

export const FPS = 30;
// TOTAL FINAL dari segments.json (voice 68,19 dtk -> 2046 frame @30fps).
export const TOTAL = 2046; // 68,20 dtk FINAL
export const D0 = 0;
export const SIGN_X = -70; // unused (build.ts legacy)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- shared world constants ----------------
// Toko kelontong Florida (x -10..10, z -8..12): konter kayu timur + terminal
// lotre (8.7,3.2) menghadap barat + rak scratch-off di dinding timur +
// mesin self-check merah (-8.5,9.0) + rak dagangan + kulkas minuman utara.
export const COUNTER_POS: [number, number] = [8.7, 3.2];   // konter kayu timur
export const TERMINAL_POS: [number, number] = [8.7, 3.2];  // terminal lotre di atas konter
export const RAKA_HOME: [number, number] = [7.6, 3.2];     // RAKA di depan konter (barat)
export const CLERK_POS: [number, number] = [9.4, 3.2];     // KASIR di balik konter
export const AISLE_POS: [number, number] = [0, 5];         // RAKA di lorong tengah (hook S1-S2)
export const SELFCHECK_POS: [number, number] = [-8.5, 9.0]; // mesin self-check merah (menghadap timur)
export const RAKA_SELFCHECK: [number, number] = [-7.3, 9.0]; // RAKA di timur mesin, menghadap barat ke layar
// Meja papan tulis matematika (x 14..26, z -8..6): papan tulis di (20,-3)
// menghadap selatan, RAKA kiri + TOMMY kanan di depannya.
export const BOARD_POS: [number, number] = [20, -3];       // papan tulis
export const RAKA_BOARD: [number, number] = [19.0, -1.0];  // RAKA di papan tulis
export const TOMMY_BOARD: [number, number] = [21.0, -1.0]; // TOMMY di papan tulis
// Jalan Florida (x -26..-14, z -8..6): trotoar z 3..5, jalan z -1..3.
export const STREET_RAKA: [number, number] = [-20, 3.5];   // RAKA di trotoar (finale S17)
// compat names (world.ts/cast.ts import some earlier-video names)
export const JAKE_HOME: [number, number] = RAKA_HOME;
export const STOOL_HOME: [number, number] = RAKA_HOME;
export const CAMP: [number, number] = [0, -3];
export const TABLE_POS: [number, number] = BOARD_POS;
export const CHAIR_POS: [number, number] = RAKA_HOME;
export const TENT_POS: [number, number] = [0, -5];
export const KENJI_HOME: [number, number] = RAKA_HOME;
export const MACHINE_POS: [number, number] = TERMINAL_POS;
export const STOOL_POS: [number, number] = RAKA_HOME;
export const POLICE_HOME: [number, number] = CLERK_POS;
export const KENJI_POLICE: [number, number] = RAKA_HOME;
export const COUNTER_KENJI: [number, number] = RAKA_HOME;
export const STAFF_POS: [number, number] = CLERK_POS;
export const ALLEY_START: [number, number] = [15.5, 0.5];
export const ALLEY_END: [number, number] = [20.5, 0.5];
export const BOOTH_POS: [number, number] = BOARD_POS;
export const KENJI_BOOTH: [number, number] = RAKA_BOARD;
export const MINI_TABLE_POS: [number, number] = BOARD_POS;
export const KENJI_MINI: [number, number] = RAKA_BOARD;
export const STREET_KENJI: [number, number] = STREET_RAKA;
export const CORINTH_POS: [number, number] = BOARD_POS;

// ---------------- story beats (frames at 30 fps, FINAL dari segments.json) ----------------
// Batas = awal segmen naskah (S1..S18, 282 kata, voice 68,19 dtk).
export const S1_A = 0;    // RAKA dialog: "A Florida store clerk won the lottery 252 times."
export const S2_A = 101;   // TOMMY dialog: "252 times? Nobody is that lucky, Raka."
export const S3_A = 203;  // Narasi: "In 2014, one Florida newspaper counted..."
export const S4_A = 327;  // Narasi: "About 200 people had each cashed 30+ prizes..."
export const S5_A = 443;  // Narasi: "Six of the ten biggest winners were clerks..."
export const S6_A = 540;  // RAKA dialog: "The top winner took $719,000, Tommy. 252 prizes in 6 years."
export const S7_A = 699;  // TOMMY dialog: "Maybe he just plays a lot..."
export const S8_A = 783;  // Narasi: "A mathematician did the sums... over $2M."
export const S9_A = 914;  // Narasi: "The odds were one in twenty trillion..."
export const S10_A = 1025; // RAKA dialog: "And he was not alone. Amit and Nita Thakker..."
export const S11_A = 1174;// Narasi: "Luckily, the secret was simple. Unluckily, it was also a crime."
export const S12_A = 1263;// Narasi: "You hand your ticket to the clerk. The machine knows..."
export const S13_A = 1357;// Narasi: "So the clerk smiles, says sorry — then pockets your ticket..."
export const S14_A = 1475;// TOMMY dialog: "Wait — the only witness is the machine...?"
export const S15_A = 1583;// RAKA dialog: "Exactly. Like asking the fox to count your chickens."
export const S16_A = 1655;// Narasi: "Florida caught 19 clerks in undercover stings..."
export const S17_A = 1798;
export const S18_A = 1912; // S18: CTA voice (finale shot 17 berlanjut)// Narasi S17+S18 (finale + CTA voice): "The Thakkers lost their terminals..."
export const HOOK_END = S2_A; // seg 1 ends
export const FIRST_W = 0;      // "A" — kata pertama, f0 (subtitle < 0,5 dtk = f15)
export const LUCKILY_W = S11_A;   // "Luckily," — ekspresi berubah
export const UNLUCKILY_W = 1221; // "Unluckily," mulai 40,70 dtk (words.json); record scratch di mix f1209
export const SUBSCRIBE = 2012; // "subscribe," mulai 67,06 dtk (words.json)
export const LAST_W = TOTAL - 1; // "share." — kata terakhir
// compat aliases (cast.ts lama memakai nama-nama ini)
export const TODAY = LAST_W;
export const CTA = SUBSCRIBE; export const MALUKU = 0; export const SPICE = 0;
export const NAME = 0; export const MORNING = 0; export const WALL = 0;
export const FALL_WORD = 0; export const RESIDENT = 0; export const MARTHA = 0;
export const HABIS = 0; export const WIPE = 0; export const IMAGINE = 0;
export const ONE_FORT = 0; export const THAT_IS = 0; export const ARREST = 0;
export const BETRAYED_W = 0; export const AGE34 = 0; export const IN_W = 0;
export const CLOCK_END = 0; export const NO_W = 0; export const ITSELF = 0;
export const NAME_W = 0; export const CLIMBED = 0; export const FIELD_PHONE = 0;
export const DATE_W = 0; export const EVERY_W = 0; export const COUNT_W = 0;
export const TWO_MIN = 0; export const ONE_W = 0; export const FIVE_COUNT = 0;
export const TOOK_W = 0; export const PHONE_RANG = 0; export const MICHEL_TIM = 0;
export const TEST_OVER = 0; export const THATS_W = 0; export const AUG20_W = 0;
export const LOST_W = 0; export const HALF_W = 0; export const TEN_W = 0;
export const TEXAS_W = 0; export const ROCKS_W = 0; export const LIVES_W = 0;
export const DAY_LAST = LAST_W;

// ---------------- animated world state ----------------
export const FLASHES: number[] = [];
export const flashAt = (_f: number): number => 0;
export const flashU = flashAt;
export const fogAt = (_f: number): number => 0;
export const gateOpenAt = (_f: number): number => 0;
export const flagDropAt = (_f: number): number => 0;
export const emberAt = (_f: number): number => 0;
export const islandAt = (_i: number, _f: number): number => 0;
/** Terminal lotre di-scan (S12, f1224-1332): garis scan hijau bergerak
 *  turun di layar terminal + lampu scanner berkedip. 0..1. */
export const scanAt = (f: number): number => {
  if (f < S12_A || f >= S13_A) return 0;
  return ((f - S12_A) % 45) / 45; // satu sapuan tiap 1,5 dtk
};
export const scanOn = (f: number): boolean => f >= S12_A && f < S13_A;
/** Kasir mengantongi tiket (S13): 0 = tiket di tangan/kounter,
 *  1 = tiket masuk saku kasir (f1417-1447, "pockets your ticket"). */
export const pocketAt = (f: number): number => {
  if (f < S13_A + 60 || f >= S14_A) return 0;
  return smooth((f - (S13_A + 60)) / 30);
};
/** Angka di papan tulis (S6/S8/S9): tahap 0 = kosong, 1 = "252 WINS",
 *  2 = + "$719,000", 3 = + "1 in 20 TRILLION" (penuh). */
export const mathAt = (f: number): number => {
  if (f < S6_A) return 0;
  if (f < S8_A) return 1;
  if (f < S9_A) return 2;
  return 3;
};
/** Mesin self-check menyala hijau (S16): pemain scan sendiri — layar
 *  hijau menyala saat Raka menempelkan tiket (f1712-1736). */
export const selfcheckAt = (f: number): number => {
  if (f < S16_A + 57 || f >= S17_A) return 0;
  return smooth((f - (S16_A + 57)) / 24);
};
/** neon toko: bernapas pelan, tidak pernah gelap. */
export const neonAt = (f: number): number => 0.85 + 0.15 * Math.sin(f * 0.05);
/** lip-sync 4,2 Hz — RAKA bicara (Twenty) di S1, S6, S10, S15. */
export const rakaTalkAt = (f: number): number => {
  const talking = (f >= S1_A && f < S2_A) || (f >= S6_A && f < S7_A) ||
    (f >= S10_A && f < S11_A) || (f >= S15_A && f < S16_A);
  if (!talking) return 0;
  return 0.35 + 0.65 * Math.abs(Math.sin(Math.PI * 4.2 * (f / FPS)));
};
export const rakaTalking = (f: number): boolean => rakaTalkAt(f) > 0;
/** lip-sync 4,2 Hz — TOMMY bicara (Magnus) di S2, S7, S14. */
export const tommyTalkAt = (f: number): number => {
  const talking = (f >= S2_A && f < S3_A) || (f >= S7_A && f < S8_A) ||
    (f >= S14_A && f < S15_A);
  if (!talking) return 0;
  return 0.35 + 0.65 * Math.abs(Math.sin(Math.PI * 4.2 * (f / FPS)));
};
export const tommyTalking = (f: number): boolean => tommyTalkAt(f) > 0;
/** talkAt generik (kompat): 1 bila ada yang bicara di frame ini. */
export const talkAt = (f: number): number => Math.max(rakaTalkAt(f), tommyTalkAt(f));
/** plain fade-out (S17 tail, 12 frame terakhir). */
export const fadeAt = (f: number): number => {
  if (f < TOTAL - 12) return 0;
  if (f >= TOTAL) return 1;
  return smooth((f - (TOTAL - 12)) / 12);
};
/** no rain in this video (world.ts interface stubs). */
export const rainAt = (_f: number): number => 0;
export const fireAt = (f: number): number => neonAt(f);
export const vanishAt = (_f: number): number => 0;
export const matU = (_f: number): number => -1;
export const wipeLy = (_f: number): number => 0;
export const neuronFadeAt = (_f: number): number => 0;
export const oxygenAt = (_f: number): number => 0;
export const memoryAt = (_f: number): number => 0;
export const flowAt = (_f: number): number => 0;
export const sliceAt = (_f: number): number => 0;
export const BURST_FRAMES: number[] = [];
export const helmetAt = (_f: number): number => 0;
export const copyWakeAt = (_f: number): number => 0;

// ---------------- character positions ----------------
const lerpKeys = (keys: [number, number][], f: number): number => {
  let x = keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [f0, x0] = keys[i - 1], [f1, x1] = keys[i];
    if (f >= f0 && f <= f1) return x0 + (x1 - x0) * smooth((f - f0) / Math.max(1, f1 - f0));
    x = x1;
  }
  return x;
};
export type CharState = { x: number; y: number; z: number; mode: string };
// RAKA: posisi berubah HANYA tepat di batas shot (pelajaran Video 88 v1)
// — kecuali S14 (jalan masuk ke papan tulis SEPANJANG shot: lerp di DALAM
// shot, itu walk cycle, bukan teleport) dan S17 (jalan pelan di trotoar).
// S16 = hard cut ke self-check (zona lain, 28 m — tidak bisa jalan kaki).
const RAKA_X: [number, number][] = [
  [0, 0], [539, 0], [540, 19.0], [698, 19.0],
  [699, 19.0], [782, 19.0], [783, 19.0], [913, 19.0],
  [914, 19.0], [1024, 19.0], [1025, 7.6], [1173, 7.6],
  [1174, 7.6], [1262, 7.6], [1263, 7.6], [1356, 7.6],
  [1357, 7.6], [1474, 7.6], [1475, 15.5], [1583, 19.0],
  [1584, 19.0], [1654, 19.0], [1655, -7.3], [1797, -7.3],
  [1798, -20.5], [2046, -19.5],
];
const RAKA_Z: [number, number][] = [
  [0, 5], [539, 5], [540, -1.0], [698, -1.0],
  [699, -1.0], [782, -1.0], [783, -1.0], [913, -1.0],
  [914, -1.0], [1024, -1.0], [1025, 3.2], [1173, 3.2],
  [1174, 3.2], [1262, 3.2], [1263, 3.2], [1356, 3.2],
  [1357, 3.2], [1474, 3.2], [1475, 0.5], [1583, -1.0],
  [1584, -1.0], [1654, -1.0], [1655, 9.0], [1797, 9.0],
  [1798, 3.5], [2046, 3.5],
];
export const rakaAt = (f: number): CharState => ({
  x: lerpKeys(RAKA_X, f), y: 0, z: lerpKeys(RAKA_Z, f),
  mode: (f >= 1475 && f < 1583) || (f >= 1798) ? "march" : "stand",
});
export const rakaVisible = (_f: number): boolean => true;
// TOMMY: selalu di dekat Raka di shot debat (S1-S2 lorong, S6-S9 papan,
// S11-S13 konter, S14-S15 papan, S17 jalan). Tidak ada di S10 (macro tiket)
// dan S16 (self-check — hanya Raka + mesin).
const TOMMY_X: [number, number][] = [
  [0, 1.6], [539, 1.6], [540, 21.0], [698, 21.0],
  [699, 21.0], [782, 21.0], [783, 21.0], [913, 21.0],
  [914, 21.0], [1024, 21.0], [1025, 6.2], [1173, 6.2],
  [1174, 6.2], [1262, 6.2], [1263, 6.2], [1356, 6.2],
  [1357, 6.2], [1474, 6.2], [1475, 21.0], [1582, 21.0],
  [1583, 21.0], [1654, 21.0], [1655, 21.0], [1797, 21.0],
  [1798, -18.6], [2046, -18.6],
];
const TOMMY_Z: [number, number][] = [
  [0, 5], [539, 5], [540, -1.0], [698, -1.0],
  [699, -1.0], [782, -1.0], [783, -1.0], [913, -1.0],
  [914, -1.0], [1024, -1.0], [1025, 3.2], [1173, 3.2],
  [1174, 3.2], [1262, 3.2], [1263, 3.2], [1356, 3.2],
  [1357, 3.2], [1474, 3.2], [1475, -1.0], [1582, -1.0],
  [1583, -1.0], [1654, -1.0], [1655, -1.0], [1797, -1.0],
  [1798, 3.5], [2046, 3.5],
];
export const tommyAt = (f: number): CharState => ({
  x: lerpKeys(TOMMY_X, f), y: 0, z: lerpKeys(TOMMY_Z, f), mode: "stand",
});
export const tommyVisible = (f: number): boolean => !(f >= 1025 && f < 1174) && !(f >= 1655 && f < 1798);
// KASIR: hanya S5, S11, S12, S13 — di balik konter (9.4,3.2), wajah tidak dominan.
export const clerkAt = (f: number): CharState => ({ x: 9.4, y: 0, z: 3.2, mode: "stand" });
export const clerkVisible = (f: number): boolean =>
  (f >= S5_A && f < S6_A) || (f >= S11_A && f < S14_A);
// compat (world.ts/cast.ts lama memakai nama-nama ini)
export const kenjiAt = (f: number): CharState => rakaAt(f);
export const kenjiVisible = (f: number): boolean => rakaVisible(f);
export const jakeAt = (f: number): CharState => rakaAt(f);
export const jakeVisible = (f: number): boolean => rakaVisible(f);
export const lenaAt = (f: number): CharState => clerkAt(f);
export const lenaVisible = (f: number): boolean => clerkVisible(f);
export const feyAt = (f: number): CharState => clerkAt(f);
export const feyVisible = (f: number): boolean => clerkVisible(f);
export const clarkAt = (f: number): CharState => clerkAt(f);
export const clarkVisible = (f: number): boolean => clerkVisible(f);
export const skinnerAt = (f: number): CharState => ({ x: 0, y: 0, z: 0, mode: "stand" });
export const skinnerVisible = (_f: number): boolean => false;
export const siffreAt = (f: number): CharState => rakaAt(f);
export const timAt = (f: number): CharState => clerkAt(f);
export const siffreVisible = (f: number): boolean => rakaVisible(f);
export const timVisible = (f: number): boolean => clerkVisible(f);
export const nelsonAt = (f: number): CharState => rakaAt(f);
export const auditorAt = (f: number): CharState => clerkAt(f);
export const leoAt = (f: number): CharState => rakaAt(f);
export const alexAt = (f: number): CharState => clerkAt(f);
export const travelerAt = (f: number): CharState => rakaAt(f);
export const novaAt = (_f: number): CharState => ({ x: 0, y: 0, z: 0, mode: "stand" });
export const novaVisible = (_f: number): boolean => false;
export const repAt = (_f: number): CharState => ({ x: 0, y: 0, z: 0, mode: "stand" });
export const copyAt = (f: number): CharState => clerkAt(f);
export const walkerAt = (_i: number, _f: number): CharState => ({ x: 0, y: 0, z: 0, mode: "stand" });
export const walkerPhase = (_i: number, _f: number): number => 0;
export const pattAt = (f: number): CharState => clerkAt(f);
export const pattPhase = (_f: number): number => 0;
export const policeAt = (f: number): CharState => clerkAt(f);
export const policeVisible = (f: number): boolean => clerkVisible(f);
export const staffAt = (f: number): CharState => clerkAt(f);
export const staffVisible = (f: number): boolean => clerkVisible(f);
export const hammerK = (_f: number): number => 0;
export const STRIKE_FRAMES: number[] = [];
export const SMITH_X = 0; export const SMITH_Z = 3.4;
export const ANVIL_X = -1.2; export const ANVIL_Z = -0.8;
// crowd toko: 10 pelanggan — di rak/ lorong (punggung ke kamera, menghadap
// rak), 2 di depan konter mengantre. Posisi di dalam toko (x -10..10).
export const CROWD_N = 10;
export const crowdAt_pos = (i: number): [number, number] => {
  const P: [number, number][] = [
    [-6.5, -5.5], [-3.5, -5.5], [0.5, -5.5], [3.5, -5.5], // baris rak utara, punggung ke kamera
    [-8.2, 0.5], [-8.2, 5.5], [5.5, 6.5], [2.5, 6.5],    // lorong barat + selatan, profil
    [-5.0, 1.0], [4.5, -2.0],                              // tengah toko, punggung ke kamera
  ];
  return P[i % P.length];
};
/** crowd member i: "side" (lorong, profil menghadap raknya). */
export const crowdSide = (i: number): boolean => i >= 4 && i < 8;
export const crowdCard = (i: number): string => (i % 3 === 0 ? "CUP" : i % 3 === 1 ? "BTN" : "CHEER");
// pejalan kaki jalan Florida (S17): 8 orang di trotoar/jalan.
export const STREET_N = 8;
export const streetAt_pos = (i: number): [number, number] => {
  const P: [number, number][] = [
    [-24, 4.2], [-22, 3.6], [-18, 0.5], [-16, 3.8],
    [-23, 4.0], [-15.5, 0.5], [-21, -2.0], [-15, -2.2],
  ];
  return P[i % P.length];
};

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night" | "silver";
export type Crowd = "hook" | "never" | "article" | "casino" | "balls" | "pins" | "jackpot" | "luckily" | "prizes" | "gold" | "corner" | "dialog" | "hand" | "loop" | "parlors" | "toy" | "finale";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: S1_A, b: S2_A, light: "day", crowd: "hook", tau: (t) => t },
  { id: 2, a: S2_A, b: S3_A, light: "day", crowd: "never", tau: (t) => t },
  { id: 3, a: S3_A, b: S4_A, light: "day", crowd: "article", tau: (t) => t },
  { id: 4, a: S4_A, b: S5_A, light: "day", crowd: "casino", tau: (t) => t },
  { id: 5, a: S5_A, b: S6_A, light: "day", crowd: "prizes", tau: (t) => t },
  { id: 6, a: S6_A, b: S7_A, light: "day", crowd: "gold", tau: (t) => t },
  { id: 7, a: S7_A, b: S8_A, light: "day", crowd: "dialog", tau: (t) => t },
  { id: 8, a: S8_A, b: S9_A, light: "day", crowd: "gold", tau: (t) => t },
  { id: 9, a: S9_A, b: S10_A, light: "day", crowd: "gold", tau: (t) => t },
  { id: 10, a: S10_A, b: S11_A, light: "day", crowd: "jackpot", tau: (t) => t },
  { id: 11, a: S11_A, b: S12_A, light: "day", crowd: "luckily", tau: (t) => t },
  { id: 12, a: S12_A, b: S13_A, light: "day", crowd: "hand", tau: (t) => t },
  { id: 13, a: S13_A, b: S14_A, light: "day", crowd: "hand", tau: (t) => t },
  { id: 14, a: S14_A, b: S15_A, light: "day", crowd: "dialog", tau: (t) => t },
  { id: 15, a: S15_A, b: S16_A, light: "day", crowd: "dialog", tau: (t) => t },
  { id: 16, a: S16_A, b: S17_A, light: "day", crowd: "corner", tau: (t) => t },
  { id: 17, a: S17_A, b: TOTAL, light: "golden", crowd: "finale", tau: (t) => t },
];
/** HARD CUT semua (gaya referensi Ricks Clips): tanpa dissolve. */
export const XFADE: Record<number, number> = {};

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
/** light per-FRAME (berubah hanya di cut): "day" = Florida siang (toko +
 *  jalan + papan tulis); "golden" = golden hour finale S17. */
export const lightAt = (f: number): Light =>
  f < S17_A ? "day" : "golden";
export const layersAt = (f: number): { id: number; alpha: number }[] => [{ id: shotAt(f).id, alpha: 1 }];

// ---------------- angle plan (camera3d — GAYA KAMERA BARU full aktif) ----------------
export const BEATS: Beat[] = [
  { id: 1, kind: "hook" },
  { id: 2, kind: "emosi" },
  { id: 3, kind: "establishing" },
  { id: 4, kind: "establishing" },
  { id: 5, kind: "emosi" },
  { id: 6, kind: "emosi" },
  { id: 7, kind: "emosi" },
  { id: 8, kind: "establishing" },
  { id: 9, kind: "klimaks" },
  { id: 10, kind: "klimaks" },
  { id: 11, kind: "emosi" },
  { id: 12, kind: "klimaks" },
  { id: 13, kind: "klimaks" },
  { id: 14, kind: "emosi" },
  { id: 15, kind: "emosi" },
  { id: 16, kind: "aksi" },
  { id: 17, kind: "penutup" },
];
export const ANGLE_PLAN_AUTO: AngleChoice[] = anglePlan(BEATS);
export const ANGLE_PLAN: { id: number; angle: string; move: string; note: string }[] = [
  { id: 1, angle: "low CU", move: "lowAngle (az 195)", note: "hook — RAKA BESAR 60-70%+, pegang TIKET SCRATCH di depan dada, wajah kaget/senyum; rak dagangan + pelanggan di belakang" },
  { id: 2, angle: "medium 3/4", move: "pushIn3d (az 0)", note: "debat 1 — TOMMY ragu ('Nobody is that lucky, Raka'), RAKA di sampingnya; kamera dari selatan di tengah pasangan (tiket Raka + Tommy utuh di frame); rug + keranjang di lantai depan" },
  { id: 3, angle: "wide", move: "pushIn3d (az 0, elev 12)", note: "2014 — toko penuh: 10 pelanggan di rak/konter, RAKA+TOMMY kecil di konter" },
  { id: 4, angle: "medium", move: "pushIn3d (az -10)", note: "200 orang — pelanggan ramai di rak utara (punggung ke kamera), RAKA menunjuk mereka" },
  { id: 5, angle: "medium 3/4 two-shot", move: "pushIn3d (az -10)", note: "6 dari 10 kasir — KASIR di balik konter + RAKA/TOMMY; terminal lotre + rak scratch-off" },
  { id: 6, angle: "low medium", move: "lowAngle (az 0)", note: "debat 2 — RAKA di papan tulis, angka '252 WINS' muncul (mathAt 1); TOMMY di kanan; rumput bilah + alas tanah di sekitar papan" },
  { id: 7, angle: "medium 3/4", move: "pushIn3d (az 20)", note: "debat 2 — TOMMY skeptis ('Maybe he just plays a lot'), RAKA menunjuk papan" },
  { id: 8, angle: "high angle medium", move: "highAngle", note: "matematika — papan tulis dari atas, '$719,000' + hitungan (mathAt 2), RAKA menunjuk" },
  { id: 9, angle: "push-in medium", move: "pushIn3d (az 0)", note: "1 in 20 TRILLION — papan penuh (mathAt 3), RAKA kecil di bawah papan" },
  { id: 10, angle: "macro", move: "pushIn3d (az 0)", note: "Thakker 226 — macro TIKET di telapak tangan RAKA (tiket LEBIH BESAR dari tangan)" },
  { id: 11, angle: "medium", move: "pushIn3d (az -60, elev 10)", note: "luckily/unluckily — kamera dari barat (target Raka): konter di BELAKANG Raka, kepala+bahu+tangan Raka utuh; TOMMY utuh di kiri; KASIR mengintip di kanan terminal; paket tiket berlabel di konter" },
  { id: 12, angle: "macro", move: "pushIn3d (az -72, elev 10)", note: "mekanisme — macro TERMINAL dari barat-depan: layar tombol dominan, kabinet di belakang layar; garis scan hijau (scanAt), tangan RAKA + tiket; lampu scanner menempel di atas terminal" },
  { id: 13, angle: "CU", move: "pushIn3d (az -45, elev 25)", note: "kantongi tiket — kamera menunduk ke ATAS konter: tangan KASIR + tiket + uang utuh di permukaan konter, barat-daya terminal (pocketAt)" },
  { id: 14, angle: "tracking side", move: "trackingSide (dir +x)", note: "debat 3 — RAKA BERJALAN masuk ke papan tulis (walk-in f1467-1497), TOMMY mengikutinya; kamera tracking samping" },
  { id: 15, angle: "low medium", move: "lowAngle (az 0)", note: "rubah — RAKA di papan tulis + kartu RUBAH kecil (fox/chickens), TOMMY di kanan" },
  { id: 16, angle: "medium 3/4", move: "pushIn3d (az 45)", note: "self-check — kamera dari DALAM toko, tenggara mesin: RAKA profil di mesin SELF-CHECK merah, layar 'DID YOU WIN?' terbaca di samping Raka, menyala hijau (selfcheckAt)" },
  { id: 17, angle: "high angle wide -> slow push-in CU", move: "highAngle (az 110) lalu pushIn3d (az 65)", note: "finale — jalan Florida golden hour, high-angle dari timur-laut (kanopi keluar frame) -> push-in dari celah tenggara (az 65, lensa di utara gedung selatan), Raka+Tommy di frame, mobil merah sisi-kiri, CTA VOICE, fade out" },
];

// ---------------- camera ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => Shot };
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
const mix = (a: Cam, b: Cam, k: number): Cam => ({
  pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k) as V3, look: a.look.map((v, i) => v + (b.look[i] - v) * k) as V3,
  fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k,
});
const full = (c: Shot): Cam => ({ fov: 40, roll: 0, ...c });
const run = (keys: Key[], f: number) => {
  let cur = full(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.cut ? full(k.s(f)) : mix(cur, full(k.s(f)), glide((f - k.f) / (k.dur ?? 24)));
  }
  return cur;
};

// S1 hook — LOW ANGLE CU on RAKA in the store aisle (0,5), facing south
// toward the camera. Camera SOUTH of him (az 195), dist 2.3 m, fov 48 ->
// RAKA (1.37 m) fills ~67% of frame height. Ticket in his right hand at
// chest height, shelves + customers behind him (north).
const S1 = toCamFn(lowAngle([0, 0, 5], 2.3, 0.7, { azDeg: 195, lookY: 1.1, fov: 48, creep: 0.08 }), 0, 101);
// S2 — MEDIUM 3/4 push-in: TOMMY (1.6,5) + RAKA (0,5), camera DUE SOUTH
// (az 0, dist 6.0->5.2, target (0.6,5)) centred between the pair so RAKA's
// ticket (-0.42,5.05) sits ~10 deg off-axis (v1 az 15 cut it off at the
// left edge) AND Tommy stays fully in frame (v2-r1 target (0.4,5) left
// Tommy half-cut at the right edge). Rug + baskets (buildRandom) fill
// the lower frame so the floor is not empty tile.
const S2 = toCamFn(pushIn3d([0.6, 0, 5], 6.0, 5.2, 3.4, { azDeg: 0, elevDeg: 6, lookY: 1.1, fov: 50 }), 101, 102);
// S3 — WIDE store from the aisle: camera high in the aisle (z 11.2, y 3.8)
// looking north; 10 customers at the shelves/counter, RAKA+TOMMY small at
// the counter east.
const S3 = toCamFn(pushIn3d([0, 0, 0], 12.5, 11.0, 3.9, { azDeg: 0, elevDeg: 12, lookY: 1.2, fov: 56 }), 203, 124);
// S4 — MEDIUM north shelves: customers' backs at the shelves, RAKA
// pointing at them from the aisle.
const S4 = toCamFn(pushIn3d([-1.5, 0, -4], 5.8, 5.0, 4.3, { azDeg: -10, elevDeg: 8, lookY: 1.1, fov: 48 }), 327, 116);
// S5 — MEDIUM 3/4 two-shot at the counter: RAKA (7.6,3.2, profile east) +
// CLERK (9.4,3.2, behind the counter) + terminal + scratch rack.
const S5 = toCamFn(pushIn3d([8.5, 0, 3.2], 5.8, 5.0, 4.3, { azDeg: -10, elevDeg: 8, lookY: 1.1, fov: 48 }), 443, 97);
// S6 — LOW MEDIUM at the chalkboard (20,-3): RAKA (19,-1) left, TOMMY
// (21,-1) right; "252 WINS" appears on the board (mathAt 1).
const S6 = toCamFn(lowAngle([20, 0, -1], 4.8, 0.9, { azDeg: 0, lookY: 1.15, fov: 50, creep: 0.05 }), 540, 159);
// S7 — MEDIUM 3/4 board from the other side (az 20): TOMMY skeptical,
// RAKA pointing at the board.
const S7 = toCamFn(pushIn3d([20, 0, -1], 4.6, 3.8, 4.3, { azDeg: 20, elevDeg: 6, lookY: 1.05, fov: 50 }), 699, 84);
// S8 — HIGH ANGLE MEDIUM over the board: numbers from above, RAKA small
// pointing at "$719,000" (mathAt 2).
const S8 = toCamFn(highAngle([20, 0, -2], 4.5, 3.2, { azDeg: 0, lookY: 0, fov: 50, creep: 0.03 }), 783, 131);
// S9 — PUSH-IN MEDIUM on the board: full numbers "1 in 20 TRILLION"
// (mathAt 3), RAKA small below the board.
const S9 = toCamFn(pushIn3d([20, 0, -2], 4.2, 3.4, 3.9, { azDeg: 0, elevDeg: 5, lookY: 1.3, fov: 46 }), 914, 111);
// S10 — MACRO ticket in RAKA's palm at the counter (hand + ticket only;
// RAKA's body stays out of the macro frame).
const S10 = toCamFn(pushIn3d([7.7, 0, 3.2], 1.3, 1.15, 3.6, { azDeg: 0, elevDeg: 5, lookY: 1.05, fov: 44 }), 1025, 149);
// S11 — MEDIUM counter, camera from the WEST-SOUTH-WEST (az -60, elev 10,
// dist 5.4->4.6, target RAKA (7.6,3.2)): v1 (az 15, from the south-east)
// put the counter body BETWEEN lens and RAKA, hiding all but half his
// head. From the west the counter is BEHIND Raka, so his head + shoulders
// + hands are whole above it; TOMMY (6.2,3.2) sits ~10 deg off Raka's line
// (fully in frame); CLERK peeks out right of the terminal (the terminal
// no longer covers him from this angle); ticket packs (now at z 3.9) read
// on the counter. v2-r1 (az -70, target 8.3) left Tommy half-cut at the
// left edge — target moved onto Raka + az -60 fixes it.
const S11 = toCamFn(pushIn3d([7.6, 0, 3.2], 5.4, 4.6, 3.9, { azDeg: -60, elevDeg: 10, lookY: 1.15, fov: 48 }), 1174, 89);
// S12 — MACRO terminal: v1 (az -45, dist 1.2, lookY 1.25) sat so close to
// the cabinet's south face that the dark cabinet filled half the frame
// and the cream counter-top slab cut diagonally across it. v2 comes more
// front-on to the west-facing screen (az -72, dist 1.7->1.45, elev 10,
// lookY 1.3 = screen centre): the button card fills the frame, the
// cabinet sits BEHIND the screen plane, and the sight line clears Raka's
// head (line y 1.46 at Raka, head top ~1.37).
const S12 = toCamFn(pushIn3d([8.45, 0, 3.2], 1.7, 1.45, 4.1, { azDeg: -72, elevDeg: 10, lookY: 1.3, fov: 44 }), 1263, 94);
// S13 — CU clerk's hand pocketing the ticket: v1 camera sat BELOW the
// counter top (y 0.95 < top 1.12), so the counter body sliced the money
// card in half; v2-r1 (elev 25) still failed because the clerk-hand card
// itself was BURIED inside the terminal cabinet + counter body
// ((8.7,1.05,3.2) is inside both solids) and the money card was sliced
// by the counter-top slab edge (x 8.35). v2-r2 moves BOTH cards onto the
// counter top, south-west of the terminal — hand (8.3,1.35,4.15), money
// (8.25,1.25,3.7), both clear of the slab edge and the cabinet — and the
// camera targets their cluster (8.3,3.9) from above (elev 25).
const S13 = toCamFn(pushIn3d([8.3, 0, 3.9], 1.7, 1.5, 3.6, { azDeg: -45, elevDeg: 25, lookY: 1.3, fov: 40 }), 1357, 118);
// S14 — TRACKING SIDE: RAKA walks in to the board (15.5,0.5)->(19,-1) at
// ~1.0 m/s over the whole shot (f1475-1583); camera south of him (z +3.2)
// moves at the same speed. TOMMY
// waits at the board. (Task note "tracking side saat Raka jalan" —
// diwujudkan di sini: S13 naskah adalah pocketing diam di konter, jadi
// jalan Raka divisualkan di S14 walk-in + S16 + S17.)
const S14 = toCamFn(trackingSide((t: number) => [15.5 + 1.0 * t, 0, 0.5 - 0.42 * t] as V3, 1.0, 108 / 30, { dir: "x", sideDist: 3.2, side: "right", eyeH: 1.5, lookY: 1.1, fov: 48 }), 1475, 108);
// S15 — LOW MEDIUM board: RAKA + fox card on the board (fox/chickens),
// TOMMY right, both facing the camera-ish.
const S15 = toCamFn(lowAngle([20, 0, -1], 4.6, 0.9, { azDeg: 0, lookY: 1.15, fov: 50, creep: 0.05 }), 1583, 72);
// S16 — MEDIUM 3/4 self-check: v1 (az -15, dist 4.6) put the lens at
// (-9.1,1.4,13.4) — OUTSIDE the store (front wall z=12), staring at the
// wall: 4.77 s of beige. v2 shoots from INSIDE the store, south-east of
// the machine (az 45, dist 3.8->3.2, target (-7.9,9.0)): lens
// (-5.2,1.55,11.7) inside the walls, sight line to the red machine +
// Raka clear (no prop between; ticket case is west of the machine,
// display counter is far east). Raka sits ~10 deg off the screen centre,
// so the "DID YOU WIN?" card reads beside him, not behind him.
const S16 = toCamFn(pushIn3d([-7.9, 0, 9.0], 3.8, 3.2, 4.3, { azDeg: 45, elevDeg: 6, lookY: 1.15, fov: 48 }), 1655, 143);
// S17a — HIGH ANGLE over the Florida street: v1 (dist 8, height 12,
// az 180, from the north) looked straight down at the gas-canopy roof —
// the cream slab filled the frame and the characters were microscopic.
// v2 is a low oblique high-angle from the EAST (az 85, dist 4.8,
// height 4.2, fov 58): Raka ~25% of frame height, Tommy beside him, the
// canopy reads as a roofline at the top (sight line passes UNDER it),
// red car at the left frame edge, pumps + lamps as street furniture.
// S17b — HARD CUT at f1936 to SLOW PUSH-IN to RAKA+TOMMY: v1 (az -8,
// from the south) put the lens INSIDE the south building (z 5..7.5,
// x -20.5..-16.7) — its cream wall cut 25% of the frame and Tommy fell
// outside the narrow horizontal FOV. v2 shoots from the SOUTH-EAST on
// the sidewalk (az 67, dist 3.4->2.8, elev 12, target (-19.5,3.5)):
// lens (-16.4,1.8,4.8) is NORTH of the south buildings (z<5), both
// characters inside the FOV (Raka ~4 deg, Tommy ~10 deg off-axis), red
// car side-on at the left edge, no wall in frame.
const S17a = toCamFn(highAngle([-19.5, 0, 3.5], 4.8, 4.2, { azDeg: 85, lookY: 0.9, fov: 58, creep: 0.03 }), 1798, 138);
const S17b = toCamFn(pushIn3d([-19.5, 0, 3.5], 3.4, 2.8, 4.8, { azDeg: 67, elevDeg: 12, lookY: 1.1, fov: 50 }), 1936, 110);

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1 }],
  2: [{ f: 101, s: S2 }],
  3: [{ f: 203, s: S3 }],
  4: [{ f: 327, s: S4 }],
  5: [{ f: 443, s: S5 }],
  6: [{ f: 540, s: S6 }],
  7: [{ f: 699, s: S7 }],
  8: [{ f: 783, s: S8 }],
  9: [{ f: 914, s: S9 }],
  10: [{ f: 1025, s: S10 }],
  11: [{ f: 1174, s: S11 }],
  12: [{ f: 1263, s: S12 }],
  13: [{ f: 1357, s: S13 }],
  14: [{ f: 1475, s: S14 }],
  15: [{ f: 1583, s: S15 }],
  16: [{ f: 1655, s: S16 }],
  17: [{ f: 1798, s: S17a }, { f: 1936, cut: true, s: S17b }],
};

// No impact kick in this video (no explosion — skill TANPA GETAR).
export const kickAt = (_t: number) => 0;
export const camAt = (id: number, f: number): Cam => run(CAMS[id], f);
export const keyEnd = (id: number, f: number) => {
  let e = 0;
  for (const k of CAMS[id]) if (f >= k.f) e = k.f + (k.cut ? 0 : k.dur ?? 24);
  return Math.max(f, e);
};

export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [{ f: 0, cInf: 0 }];
export const dofAt = (_f: number) => ({ cInf: 0, focus: undefined as ((f: number) => V3) | undefined });
export const focusAt = (id: number, f: number): V3 => camAt(id, f).look;

export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [];
