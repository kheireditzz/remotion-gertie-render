// Why Astronauts Can't Flush in Space — "WHY ASTRONAUTS CAN'T FLUSH IN SPACE" (Video 117, True Toon Tales).
// ORIGINAL. 1080x1920, 30 fps, TOTAL 1994 frame (66,45 dtk — dari audio / segments.json, 15 segmen).
// Batas scene AKTUAL dari voice-en/segments.json:
//   S1 0.40-3.92 | S2 4.17-8.62 | S3 8.87-19.83 | S4 20.08-27.86
//   S5 28.11-38.65 | S6 38.90-46.41 | S7 46.66-66.45.
//   (S7a deadpan 46.66-53.53, S7b konsekuensi 53.68-56.56, S7c callback
//   56.71-63.52, S7d CTA+fade 63.67-66.45.)
// Dialog windows (segments.json): RAKA S1 f12-118, S3-1 f266-375, S3-2
// f502-595, S5 f1080-1159, S7c f1797-1906; TOMMY S3 f379-497, S5 f976-1076,
// S7c f1701-1793. Lip-sync 4,2 Hz untuk SEMUA dialog.
// DUO WAJIB (Kondo 7 Des ~22:22 WIB): TOMMY + RAKA berdua di setiap video.
// RAKA = pemeran utama (astronaut, kamera mengikutinya); TOMMY = host
// channel (fedora khaki + jaket olive, meragukan). Nama keduanya diucapkan
// (Raka: "Tommy" S3/S5/S7; Tommy: "Raka" S3). DEBAT 3 ronde: S3, S5, S7c.
// KOSTUM CERITA (SHOT_SPEC.md): RAKA = flight suit putih NASA + patch biru
// + bendera AS di lengan + sepatu putih, memegang corong kuning + selang.
// TOMMY = fedora khaki + jaket olive (kanonik Tommy v3).
// ASTRONAUT LATAR = 4-6 orang di modul latar, SEMUA stickman 2.98D.
// KARAKTER 2.98D TETAP (Kondo 8 Des ~02:40 WIB): kartu 2D di dunia 3D,
// kartu 600x1000, sol y=975, tinggi ±2,25 m, billboard yaw-only, contact
// blob, idle (napas/kedip/lip-sync), kaki menapak saat jalan.
// ZERO-G YANG BENAR: karakter melayang HARUS punya alasan — handrail,
// foot loop, thigh strap, dorongan dari dinding. Raka/Tommy berlabuh
// (foot loop/strap); awak latar ada yang melayang memegang handrail.
// DUNIA: Modul ISS — modul utama Node 3/Tranquility (toilet UWMS,
// corong kuning + selang hitam, handrail biru, dinding panel putih),
// modul lab (pemisah + pipa air + kopi), ruang sistem (drum pemisah +
// pipa transparan + tetes air), koridor + Cupola (jendela bundar + Bumi).
// KONSEP KAMERA (SHOT_SPEC.md): satu kamera terus mengikuti aliran udara —
// dari corong kuning di tangan Raka, menyusur selang ke toilet UWMS, lalu
// ke pemisah berputar, lalu ke gelas air, lalu keluar jendela Cupola ke Bumi.
// FOV (skill): wide 50 / medium 45-50 / close-up 35-40. Half-FOV horizontal
// 9:16 cuma ~13° — karakter >±0,5 m dari sumbu kamera di 2–4 m ke depan
// jatuh di luar frame (pelajaran Drain ronde 2). Hitung posisi dari kode.
// BAHASA KAMERA (Kondo 8 Des ~00:43 WIB): kamera HARUS GERAK TERUS —
// JALAN-JALAN (dolly), KE KARAKTER (push-in), MUNDUR (pull-back), TERBANG
// (fly-over/drone/crane), TRACKING, ORBIT. TIAP SHOT: awal vs akhir
// framing HARUS BEDA. Satu gerakan jelas + beralasan per shot.
import {
  lowAngle, pushIn3d, orbit3d, toCamFn, trackingSide,
  anglePlan, expoInOut,
} from "./camera3d";
import type { Beat, AngleChoice } from "./camera3d";

export const FPS = 30;
export const TOTAL = 1994; // 66,45 dtk x 30 fps (66,45*30 = 1993,5 -> 1994)
export const D0 = 0;
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- CharDef registry (pola template KapalShort v2 §1a) ----------------
export type CharDef = {
  name: string; body: string; legs: string; shoes: string; skin: string;
  hat: "fedora" | "hair-short" | "hair-long" | "captain" | "quiff" | "cap" | "hair" | "none"; hatColor: string;
  hair?: string; mustache?: string; brow: string; browThick: number; buttons?: string;
  pocket?: string; scale: number;
};
export const CHARACTERS: Record<string, CharDef> = {
  raka: {
    name: "Raka (pemeran utama)", body: "#f4f6f8", legs: "#e8ecf0", shoes: "#ffffff",
    skin: "#FFE0BD", hat: "quiff", hatColor: "#241a12", hair: "#241a12",
    brow: "#241a12", browThick: 0.04, buttons: "#2a4a8a", pocket: "#2a4a8a", scale: 0.97,
  },
  tommy: {
    name: "Tommy (host)", body: "#6a6a3a", legs: "#4a4436", shoes: "#2a2418",
    skin: "#FFE0BD", hat: "fedora", hatColor: "#b8a06a",
    brow: "#17121a", browThick: 0.04, buttons: "#c9a227", pocket: "#f2e8d5", scale: 1.0,
  },
  schauss: {
    name: "Astronaut latar (tidak bicara)", body: "#dfe8f2", legs: "#c8d4e2", shoes: "#ffffff",
    skin: "#f2c69c", hat: "hair", hatColor: "#3a2a1a", hair: "#3a2a1a",
    brow: "#3a2a1a", browThick: 0.04, buttons: "#2a4a8a", pocket: "#f7f2e8", scale: 1.0,
  },
  warga: {
    name: "Astronaut latar", body: "#dfe8f2", legs: "#c8d4e2", shoes: "#ffffff",
    skin: "#FFE0BD", hat: "hair", hatColor: "#241a12",
    brow: "#241a12", browThick: 0.03, scale: 0.95,
  },
};
/** registri lookup — id tidak dikenal = throw (pola template: gagal keras). */
export const charDef = (id: string): CharDef => {
  const c = CHARACTERS[id];
  if (!c) throw new Error(`CharDef tidak dikenal: "${id}" — karakter hilang diam-diam dilarang`);
  return c;
};

// ---------------- CastGroup slots (pola template §1b) ----------------
export const SLOTS: { pos: V3; rotY: number }[] = [
  { pos: [-0.7, 0, -0.7], rotY: 0.25 },
  { pos: [0.7, 0, -0.7], rotY: -0.3 },
  { pos: [-1.8, 0, 1.0], rotY: 0.4 },
  { pos: [1.8, 0, 1.0], rotY: -0.4 },
];
export type CastMember = { who: string; action: string; pos?: V3; rotY?: number; scale?: number };
/** cast per shot (SHOT_SPEC.md + DUO WAJIB) — slot otomatis bila pos tidak diisi. */
export const CAST: Record<number, CastMember[]> = {
  1: [{ who: "raka", action: "point", pos: [0, 0, -1.0], rotY: 0 }],
  2: [
    // S2 = cutaway selang + UWMS (Raka solo, memegang corong; kamera
    // menyusur selang ke unit UWMS). Tommy tidak di S2: frame 9:16 di
    // kedalaman 2,5 m hanya ~1,3 m lebar — dua orang + unit UWMS tidak
    // muat tanpa kepala terpotong (pelajaran Pink Prison S2).
    { who: "raka", action: "point", pos: [0, 0, -1.0], rotY: 0 },
  ],
  3: [
    { who: "raka", action: "point", pos: [0.45, 0, -0.7], rotY: -0.3 },
    { who: "tommy", action: "cross", pos: [-0.65, 0, -0.7], rotY: 0.3 },
  ],
  4: [
    // S4: Raka di kursi toilet UWMS (duduk/berdiri di depan unit, thigh
    // strap terpasang, tangan pegang handrail biru). Tommy di belakang
    // bahu Raka mengintip (shock) — duo tetap hadir.
    { who: "raka", action: "strap", pos: [0, 0, -1.6], rotY: 0 },
    { who: "tommy", action: "shock", pos: [-1.1, 0, -0.6], rotY: 0.3 },
  ],
  5: [
    // S5: cutaway ruang sistem — Raka + Tommy menonton drum pemisah;
    // Raka mengangkat gelas kopi di akhir shot.
    { who: "raka", action: "point", pos: [-8.2, 0, 0.2], rotY: 0.2 },
    { who: "tommy", action: "point", pos: [-9.0, 0, -0.6], rotY: -0.2 },
  ],
  6: [{ who: "raka", action: "point", pos: [-7.3, 0, 0.2], rotY: 0 }],
  7: [
    { who: "raka", action: "idle", pos: [0.55, 0, -0.7], rotY: 0 },
    { who: "tommy", action: "idle", pos: [-0.55, 0, -0.7], rotY: 0 },
  ],
  8: [
    // S7b = shot TIGA TOILET + papan (tanpa duo di koridor — kepala
    // raksasa di jalur dolly, pelajaran Pink Prison S7b). Duo "di dalam
    // modul" (keys menahan posisi S7a) dan kembali di S7c.
  ],
  9: [
    { who: "raka", action: "grin", pos: [0.6, 0, -0.7], rotY: 0 },
    { who: "tommy", action: "grin", pos: [-0.6, 0, -0.7], rotY: 0 },
  ],
  10: [
    { who: "raka", action: "idle", pos: [1.3, 0, 3.6], rotY: 0 },
    { who: "tommy", action: "idle", pos: [0.4, 0, 3.6], rotY: 0 },
  ],
};
/** cast shot ini, sudah divalidasi ke registri (throw bila id tidak dikenal). */
export const castFor = (id: number): (CastMember & { pos: V3; rotY: number })[] =>
  (CAST[id] ?? []).map((m, i) => {
    charDef(m.who);
    const slot = SLOTS[i % SLOTS.length];
    return { ...m, pos: m.pos ?? slot.pos, rotY: m.rotY ?? slot.rotY };
  });

// ---------------- world layout (metres; lantai y=0) ----------------
// Modul utama ISS pusat (0,0,0): x -2,6..2,6, z -2,4..2,4, tinggi 2,8.
// Modul lab pusat (6,0,0): x 3,4..8,6, z -2,4..2,4.
// Ruang sistem pusat (-8,0,0): x -10..-6, z -2,4..2,4.
// Koridor/Cupola: x -10..10, z 2,4..5,5, langit-langit atrium 7 m.
export const MODULE_MAIN: { x: [number, number]; z: [number, number]; h: number } = { x: [-2.6, 2.6], z: [-2.4, 2.4], h: 2.8 };
export const MODULE_LAB: { x: [number, number]; z: [number, number]; h: number } = { x: [3.4, 8.6], z: [-2.4, 2.4], h: 2.8 };
export const SYS_ROOM: { x: [number, number]; z: [number, number]; h: number } = { x: [-10, -6], z: [-2.4, 2.4], h: 2.8 };
export const CORRIDOR: { x: [number, number]; z: [number, number]; h: number } = { x: [-10, 10], z: [2.4, 5.5], h: 7 };
export const CELL_PINK = MODULE_MAIN; export const CELL_GREY = MODULE_LAB; export const TEST_ROOM = SYS_ROOM;
export const UWMS_YELLOW = "#f2c200";
export const UWMS_POS: [number, number] = [0, -1.6];
export const FUNNEL_POS: V3 = [0.4, 1.05, -1.2];
export const SEPARATOR_POS: V3 = [-8, 1.0, -1.0];
// compat names (world.ts/cast.ts pola pabrik)
export const CAMP: [number, number] = [0, -0.7];
export const GATE_X = 2.6; export const FLAG_X = 6; export const FLAG_Z = 2.4;
export const SIGN_X = 0; export const ARSENAL_X = 6;

// ---------------- story beats (frames at 30 fps, from segments.json) ----------------
export const RAKA_S1_W = 12;      // S1 hook "Astronauts can't..." mulai (0,40 dtk)
export const RAKA_S1_END = 118;   // S1 selesai (3,92 dtk)
export const RAKA_S3A_W = 266;    // S3 Raka-1 "It's a vacuum..." mulai
export const RAKA_S3A_END = 375;
export const TOMMY_S3_W = 379;    // S3 Tommy "A funnel?..." mulai
export const TOMMY_S3_END = 497;
export const RAKA_S3B_W = 502;    // S3 Raka-2 "It IS cleaning..." mulai
export const RAKA_S3B_END = 595;
export const TOMMY_S5_W = 976;    // S5 Tommy "So where does it all go?..." mulai
export const TOMMY_S5_END = 1076;
export const RAKA_S5_W = 1080;    // S5 Raka "Watch this, Tommy..." mulai
export const RAKA_S5_END = 1159;
export const TOMMY_S7_W = 1701;   // S7c Tommy "So the most expensive..." mulai
export const TOMMY_S7_END = 1793;
export const RAKA_S7_W = 1797;    // S7c Raka "Twenty-three million..." mulai
export const RAKA_S7_END = 1906;
export const UNLUCKILY_F = 1491;  // kata "Unluckily" (49,69 dtk) — flip + record scratch 49,29 dtk
export const MUSIC_STOP = 1400;   // musik berhenti total (46,66 dtk) — deadpan S7
export const CTA_W = 1910;        // "Subscribe," mulai (63,67 dtk)
export const SUBSCRIBE = 1910;
export const SHARE_LAST = 1994;   // kata terakhir "free." (66,45 dtk)
// compat aliases
export const RAKA_W1 = RAKA_S1_W; export const RAKA_W1_END = RAKA_S1_END;
export const RAKA_S3A_W_ALIAS = RAKA_S3A_W; export const RAKA_S3A_END_ALIAS = RAKA_S3A_END;
export const TOMMY_S3_END_ALIAS = TOMMY_S3_END;
export const RAKA1_W = RAKA_S3A_W; export const RAKA1_END = RAKA_S3A_END;
export const RAKA2_W = RAKA_S3B_W; export const RAKA2_END = RAKA_S3B_END;
export const TOMMY_S5_W_ALIAS = TOMMY_S5_W; export const RAKA_S5_W_ALIAS = RAKA_S5_W; export const RAKA_S5_END_ALIAS = RAKA_S5_END;
export const TOMMY_S6_W = TOMMY_S7_W; export const TOMMY_S6_END = TOMMY_S7_END;
export const RAKA_S6_W = RAKA_S7_W; export const RAKA_S6_END = RAKA_S7_END;
export const RAKA_S7_W_ALIAS = RAKA_S7_W; export const RAKA_S7_END_ALIAS = RAKA_S7_END;
export const SILENT_W = 0; export const FRITZ_W = TOMMY_S3_W; export const FRITZ_END = TOMMY_S3_END;
export const CTA = SUBSCRIBE; export const TODAY = SHARE_LAST; export const DAY_LAST = SHARE_LAST;

// ---------------- animated world state ----------------
export const FLASHES: number[] = [];
/** Tidak ada kilat di video ini — flash selalu 0 (interior penjara). */
export const flashAt = (_f: number): number => 0;
export const flashU = flashAt;
export const fogAt = (_f: number): number => 0;
export const gateOpenAt = (_f: number): number => 0;
export const flagDropAt = (_f: number): number => 0;
export const rainAt = (_f: number): number => 0; // interior — tidak ada hujan
export const candleAt = (f: number): number => 0.85 + 0.15 * Math.sin(f * 0.35) + 0.05 * Math.sin(f * 1.3);
export const fireAt = candleAt;
export const furnaceAt = candleAt;
export const emberAt = candleAt;
export const snowAt = (_f: number): number => 0;
export const smokeAt = (_f: number): number => 0;
export const steamAt = (_f: number): number => 0;
export const shovelAt = (f: number, start: number): number => ((f - start) % 40) / 40;
/** Lip-sync 4,2 Hz: 0 saat tidak bicara; 0..1 mulut terbuka saat dialog. */
const TALK_WINDOWS_RAKA: [number, number][] = [
  [RAKA_S1_W, RAKA_S1_END], [RAKA_S3A_W, RAKA_S3A_END], [RAKA_S3B_W, RAKA_S3B_END],
  [RAKA_S5_W, RAKA_S5_END], [RAKA_S7_W, RAKA_S7_END],
];
const TALK_WINDOWS_TOMMY: [number, number][] = [
  [TOMMY_S3_W, TOMMY_S3_END], [TOMMY_S5_W, TOMMY_S5_END], [TOMMY_S7_W, TOMMY_S7_END],
];
export const talkAt = (f: number): number => {
  const talking = [...TALK_WINDOWS_RAKA, ...TALK_WINDOWS_TOMMY].some(([a, b]) => f >= a && f < b);
  if (!talking) return 0;
  return 0.35 + 0.65 * Math.abs(Math.sin(Math.PI * 4.2 * (f / FPS)));
};
export const rakaTalking = (f: number): boolean => TALK_WINDOWS_RAKA.some(([a, b]) => f >= a && f < b);
export const tommyTalking = (f: number): boolean => TALK_WINDOWS_TOMMY.some(([a, b]) => f >= a && f < b);
export const schaussTalking = (_f: number): boolean => false; // Schauss TIDAK bicara
export const franklinTalking = schaussTalking;
export const kaptenTalking = (_f: number): boolean => false;
/** plain fade-out (S7d tail f1962-1994). */
export const fadeAt = (f: number): number => {
  if (f < 1962) return 0;
  if (f >= TOTAL) return 1;
  return smooth((f - 1962) / 32);
};
export const scanAt = (_f: number): number => 0;
export const scanOn = (_f: number): boolean => false;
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
export const swayAt = (f: number): number => Math.sin(f * 0.05);
export const neonAt = (f: number): number => 0.85 + 0.15 * Math.sin(f * 0.05);
export const coalAt = (_f: number): number => 1;
export const chairBurnAt = (_f: number): number => 0;
export const chairFallAt = (_f: number, _k: number): number => 0;
export const duckAt = (_i: number, _f: number) => ({ x: 0, z: 0, bob: 0 });
export const gullAt = (_i: number, _f: number) => ({ x: 0, y: 0, z: 0, sit: false });
/** Tidak ada pengecatan di video ini — stub (kompat world.ts pola pabrik). */
export const paintAt = (_f: number): number => 0;
export const waveHeightAt = (_f: number): number => 0;
export const crestAt = (_f: number) => ({ h: 0, x: 0 });
export const troughAt = (_f: number) => ({ d: 0, x: 0 });
export const waveMeetAt = (_f: number): number => 0;
export const oceanPhaseAt = (f: number): number => f / FPS;
export const DUCK_N = 0; export const GULL_N = 0;
export const CROWD_N = 10; export const DECK_CREW_N = 10; export const PIER_CREW_N = 5;

// ---------------- character positions (keys per shot) ----------------
type Key = { f: number; p: V3 };
const lerpKeys = (keys: Key[]) => (f: number): V3 => {
  if (keys.length === 0) return [0, 0, 0];
  if (f <= keys[0].f) return keys[0].p;
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i], b = keys[i + 1];
    if (f <= b.f) {
      const u = b.f === a.f ? 1 : smooth((f - a.f) / (b.f - a.f));
      return [a.p[0] + (b.p[0] - a.p[0]) * u, a.p[1] + (b.p[1] - a.p[1]) * u, a.p[2] + (b.p[2] - a.p[2]) * u];
    }
  }
  return keys[keys.length - 1].p;
};
/** RAKA: S1 hook di modul utama | S2 corong + UWMS | S3 debat |
 *  S4 di kursi toilet UWMS | S5/S6 di ruang sistem (pemisah + tetes) |
 *  S7a/c duo di modul | S7b di koridor | S7d di koridor/Cupola. */
const RAKA_KEYS: Key[] = [
  { f: 0, p: [0, 0, -1.0] }, { f: 118, p: [0, 0, -1.0] },
  { f: 125, p: [0, 0, -1.0] }, { f: 259, p: [0, 0, -1.0] },
  { f: 266, p: [0.45, 0, -0.7] }, { f: 595, p: [0.45, 0, -0.7] },
  { f: 602, p: [0, 0, -1.6] }, { f: 836, p: [0, 0, -1.6] },
  { f: 843, p: [-8.2, 0, 0.2] }, { f: 1159, p: [-8.2, 0, 0.2] },
  { f: 1167, p: [-7.3, 0, 0.2] }, { f: 1392, p: [-7.3, 0, 0.2] },
  { f: 1400, p: [0.55, 0, -0.7] }, { f: 1606, p: [0.55, 0, -0.7] },
  { f: 1610, p: [0.55, 0, -0.7] }, { f: 1697, p: [0.55, 0, -0.7] },
  { f: 1701, p: [0.6, 0, -0.7] }, { f: 1906, p: [0.6, 0, -0.7] },
  { f: 1910, p: [1.3, 0, 3.6] }, { f: 1994, p: [1.3, 0, 4.4] },
];
export const rakaAt = (f: number): V3 => lerpKeys(RAKA_KEYS)(f);
const TOMMY_KEYS: Key[] = [
  { f: 0, p: [1.6, 0, 1.0] },
  { f: 125, p: [1.6, 0, 1.0] },
  { f: 266, p: [-0.65, 0, -0.7] }, { f: 595, p: [-0.65, 0, -0.7] },
  { f: 602, p: [-1.1, 0, -0.6] }, { f: 836, p: [-1.1, 0, -0.6] },
  { f: 843, p: [-9.0, 0, -0.6] }, { f: 1159, p: [-9.0, 0, -0.6] },
  { f: 1167, p: [1.6, 0, 1.0] }, { f: 1392, p: [1.6, 0, 1.0] },
  { f: 1400, p: [-0.55, 0, -0.7] }, { f: 1606, p: [-0.55, 0, -0.7] },
  { f: 1610, p: [-0.55, 0, -0.7] }, { f: 1697, p: [-0.55, 0, -0.7] },
  { f: 1701, p: [-0.6, 0, -0.7] }, { f: 1906, p: [-0.6, 0, -0.7] },
  { f: 1910, p: [0.4, 0, 3.6] }, { f: 1994, p: [0.4, 0, 4.4] },
];
export const tommyAt = (f: number): V3 => lerpKeys(TOMMY_KEYS)(f);
const SCHAUSS_KEYS: Key[] = [
  { f: 0, p: [-8.4, 0, -0.8] },
  { f: 1994, p: [-8.4, 0, -0.8] },
];
export const schaussAt = (f: number): V3 => lerpKeys(SCHAUSS_KEYS)(f);
export const franklinAt = schaussAt;
export const kaptenAt = (_f: number): V3 => [1.6, 0, 1.0];
export const walkXAt = (f: number): number => rakaAt(f)[0];

// ---------------- expressions per shot ----------------
export const rakaExpr = (f: number): string =>
  // S1 HOOK: "neutral" (mata dot TERBUKA, deadpan ala soldier Drive —
  // pelajaran Drain gate g0: "grin" = mata "happy" tertutup permanen).
  f < 118 ? "neutral" : f < 259 ? "stern" : f < 595 ? "stern" : f < 836 ? "neutral"
  : f < 1159 ? "stern" : f < 1392 ? "neutral" : f < 1606 ? "neutral"
  : f < 1697 ? "neutral" : f < 1906 ? "grin" : "neutral";
export const tommyExpr = (f: number): string =>
  f < 259 ? "neutral" : f < 595 ? "stern" : f < 836 ? "shock"
  : f < 976 ? "stern" : f < 1076 ? "shock" : f < 1159 ? "shock" : f < 1392 ? "stern"
  : f < 1606 ? "neutral" : f < 1697 ? "neutral" : f < 1906 ? "grin" : "neutral";
export const schaussExpr = (f: number): string => "neutral";
export const franklinExpr = schaussExpr;
export const kaptenExpr = (f: number): string => "stern";

// ---------------- props: corong / selang / UWMS / pemisah / tetes / kopi ----------------
export type CanState = { visible: boolean; pouring: boolean; tilt: number };
/** Corong kuning + selang: S1/S2/S3 di tangan Raka; S5 di tangan Raka (ruang sistem). */
export const funnelAt = (f: number): { visible: boolean; held: boolean } => ({
  // corong di tangan Raka S1/S2/S3 + S5 awal; f1080 Raka beralih ke gelas kopi
  visible: (f >= 0 && f < 595) || (f >= 843 && f < 1080),
  held: true,
});
/** Selang hitam dari corong ke unit UWMS (selalu terpasang di modul utama). */
export const hoseAt = (f: number): { visible: boolean } => ({ visible: f < 1400 });
/** Unit UWMS titanium (statis di modul utama, selalu kelihatan saat kamera di sana). */
export const uwmsAt = (f: number): { visible: boolean } => ({ visible: true });
/** Drum pemisah berputar (ruang sistem x -8): terlihat S5/S6; putaran di world.ts. */
export const separatorAt = (f: number): { visible: boolean; spinning: boolean } => ({
  visible: f >= 843 && f < 1392,
  spinning: f >= 843 && f < 1392,
});
/** Tetes air melayang (makro S6): bola biru berkilau, melayang pelan. */
export const dropletAt = (f: number): { visible: boolean } => ({ visible: f >= 1167 && f < 1392 });
/** Gelas kopi di tangan Raka (S5 akhir + S6): "Today's coffee is tomorrow's coffee." */
export const coffeeAt = (f: number): { visible: boolean } => ({ visible: f >= 1080 && f < 1392 });
// compat stubs (pola pabrik — tidak dipakai di video ini, tapi diimpor cast.ts)
export const paintCanAt = (_f: number): CanState => ({ visible: false, pouring: false, tilt: 0 });
export const oilCanAt = paintCanAt;
export const rollerAt = (_f: number): { visible: boolean } => ({ visible: false });
export const pinkCardAt = (_f: number): { visible: boolean; held: boolean } => ({ visible: false, held: false });
export const spoonAt = (_f: number): { visible: boolean; pouring: boolean } => ({ visible: false, pouring: false });
export const pondSheenAt = (_f: number): number => 0;
export const pourSheenAt = (_f: number): number => 0;
export const macroSheenAt = (_f: number): number => 0;
export const calmSheenAt = (_f: number): number => 0;
// compat (pola Drain: itemAt)
export const shoeAt = (_f: number) => ({ visible: false, x: 0, y: 0, z: 0, rot: 0 });
export const ballAt = shoeAt;
export const kiteAt = shoeAt;
export const bannerAt = (_f: number) => ({ visible: false, y: -0.5, sway: 0 });

// ---------------- crowd (astronaut latar di modul + koridor) ----------------
export const crowdPos = (i: number): [number, number] => {
  const xs = [-6, -4, -2, 4, 6, 8];
  const zs = [3.2, 4.6, 3.4, 4.4, 3.2, 4.6];
  return [xs[i % xs.length], zs[i % zs.length]];
};
export const porchPos = (i: number): [number, number] => crowdPos(i);
/** Astronaut latar di KORIDOR (z 3,2..4,6) — jauh dari jalur jalan duo
 *  S7d (x 0..1,2, z 3,6..4,4) dan tidak di garis pandang S3. */
export const DECK_CREW: [number, number][] = [
  [-6, 3.4], [-4, 4.6], [-2.5, 3.2], [4, 4.6], [6.5, 3.2], [8, 4.4],
  [-8, 4.4], [5.5, 4.6], [-1.5, 4.6], [9.5, 3.4],
];
export const PIER_CREW: [number, number][] = [
  [-6, 3.4], [-4, 4.6], [4, 4.6], [6.5, 3.2], [8, 4.4],
];
export const CROWD: [number, number][] = DECK_CREW;
/** Astronaut di dalam modul latar (modul utama + modul lab, di belakang
 *  duo — memegang handrail / tablet). */
export const CELL_CREW: [number, number][] = [
  [-1.8, -1.5], [1.9, 0.8], [4.6, -1.2], [7.6, 0.5],
];

// ---------------- camera shake / rest ----------------
/** Camera shake: 0 kecuali saat "Unluckily" (f1499) — guncang kecil lalu
 *  decay 14 f (efek berbalik). */
export const shakeAt = (f: number): number => {
  const d = f - UNLUCKILY_F;
  if (d < 0 || d > 14) return 0;
  return (1 - d / 14) * 0.5;
};
/** Onetake float envelope: 1 normal, smoothstep ke 0 dalam 12 f sebelum rest,
 *  0 selama rest (kamera DIAM TOTAL f1964-1994). */
export const floatEnv = (f: number): number => {
  if (f >= REST.a) return 0;
  if (f >= REST.a - 12) {
    const u = (f - (REST.a - 12)) / 12;
    return 1 - (u * u * (3 - 2 * u));
  }
  return 1;
};
/** Rest benar (Onetake): S7d kamera DIAM TOTAL f1964-1994 (30 f, 1 dtk),
 *  crane selesai f1949, lalu hold diam. */
export const REST = { a: 1964, b: 1994 };

// ---------------- SHOTS ----------------
export type ShotDef = {
  n: number; a: number; b: number; light: "day" | "calm" | "silver";
  crowd?: "hook" | "ship" | "debate" | "pond" | "pour" | "macro" | "calm" | "lifeboat" | "callback" | "cta";
  onetake?: { carry: string; inFrame: string; concept: string };
  sunDiscAz?: number; sunDiscEl?: number;
};
export const SHOTS: ShotDef[] = [
  { n: 1, a: 0, b: 118, light: "calm", crowd: "hook",
    onetake: { carry: "Raka + corong kuning — hook besar jadi jangkar tiap shot berikut",
      inFrame: "Raka close-up 65%, wajah besar + flight suit putih + corong kuning + handrail biru di belakang",
      concept: "Wajah dulu, corong kemudian: astronaut yang tidak bisa flush" } },
  { n: 2, a: 125, b: 259, light: "calm", crowd: "ship",
    onetake: { carry: "Selang + UWMS (unit memenuhi frame → jadi kursi toilet S4)",
      inFrame: "Corong kuning + selang hitam + garis aliran udara + unit UWMS titanium",
      concept: "Dari corong kecil ke toilet vacuum: udara yang menggantikan gravitasi" } },
  { n: 3, a: 266, b: 595, light: "calm", crowd: "debate",
    onetake: { carry: "Raka + Tommy (duo) + corong kuning",
      inFrame: "Raka vs Tommy berhadapan, corong di tangan Raka, astronaut latar memegang handrail",
      concept: "Dua kepala beradu di modul: corong melawan kamar mandi?" } },
  { n: 4, a: 602, b: 836, light: "calm", crowd: "pour",
    onetake: { carry: "Kursi toilet + handrail + strap",
      inFrame: "Kursi toilet putih kecil + thigh strap + tangan di handrail biru + tutup terangkat",
      concept: "Duduk di luar angkasa: diikat, dipegang, baru bisa duduk" } },
  { n: 5, a: 843, b: 1159, light: "day", crowd: "macro",
    onetake: { carry: "Gelas kopi + pipa air",
      inFrame: "Drum pemisah berputar + pipa transparan air biru + gelas kopi di tangan Raka",
      concept: "Mesin pemutar: pipis jadi air, air jadi kopi" } },
  { n: 6, a: 1167, b: 1392, light: "day", crowd: "macro",
    onetake: { carry: "Tetes air (subjek sama)",
      inFrame: "Tetes air melayang berkilau + wajah Raka tenang minum kopi + modul lab",
      concept: "Sedekat tetes air: sembilan puluh persen air, dipakai lagi dan lagi" } },
  { n: 7, a: 1400, b: 1606, light: "calm", crowd: "calm",
    onetake: { carry: "Duo + modul + toilet",
      inFrame: "Duo + toilet UWMS + handrail, cahaya hangat → dingin saat Unluckily",
      concept: "Luckily / Unluckily: 23 juta dolar, lalu toilet Rusia 19 juta" } },
  { n: 8, a: 1610, b: 1697, light: "silver", crowd: "lifeboat",
    onetake: { carry: "Koridor + tiga toilet (UWMS vs Zvezda)",
      inFrame: "Papan UWMS — $23M + ZVEZDA + ketiga unit toilet terbaca",
      concept: "Tiga toilet, satu stasiun: yang termahal melawan yang Rusia" } },
  { n: 9, a: 1701, b: 1906, light: "calm", crowd: "callback",
    onetake: { carry: "Duo (wajah) — debat penutup toilet termahal",
      inFrame: "Kedua wajah + senyum Raka",
      concept: "Termahal dalam sejarah... dan kerjanya cuma menyedot?" } },
  { n: 10, a: 1910, b: 1994, light: "silver", crowd: "cta",
    onetake: { carry: "Cupola + Bumi — duo melayang menjauh, lalu diam",
      inFrame: "Jendela Cupola utuh + Bumi biru + duo kecil melayang menjauh",
      concept: "Duo melayang menjauh menuju Bumi — lalu kamera diam, cerita selesai" } },
];
export const XFADE: Record<number, number> = {};
export const shotAt = (f: number): number => {
  for (let i = SHOTS.length - 1; i >= 0; i--) if (f >= SHOTS[i].a) return SHOTS[i].n;
  return 1;
};
/** Cahaya per frame: ruang sistem terang ("day"), koridor/Cupola dingin
 *  ("silver"), modul utama hangat ("calm"). */
export const lightAt = (f: number): "day" | "calm" | "silver" => {
  if ((f >= 843 && f < 1392)) return "day";
  if (f >= 1610 && f < 1994) return "silver";
  return "calm";
};
export const layersAt = (f: number): number => {
  if (f < 0 || f >= TOTAL) return -1;
  return 0; // satu layer @remotion/effects per komposisi (Kondo 7 Des ~16:21 WIB)
};
export const DOF = { f2: 4, f3: 6, f5: 2.5, f8: 8 };
export const dofAt = (f: number): { f: number; range: number } => {
  void f;
  return { f: 4, range: 1.2 };
};
export const focusAt = (f: number): number => 1.2;
export const FOREGROUND: { n: number; x: number; z: number; scale: number; seed: number }[] = [];
export const DOLPHIN_W = 0;
export const DOLPHIN_HOME: [number, number] = [0, 0];
export const SHOT_DURATIONS = SHOTS.map((s) => s.b - s.a + 1);
export const CARRY = SHOTS.map((s) => s.onetake?.carry ?? "");
export const CAMERA_CONCEPT = "Satu kamera terus mengikuti aliran udara — dari corong kuning di tangan Raka, menyusur selang ke toilet UWMS, lalu ke pemisah berputar, lalu ke gelas air, lalu keluar jendela Cupola ke Bumi.";

// ---------------- camera (Onetake: satu kamera terus per scene, carry tiap batas) ----------------
// Kurva (t80): follow sineInOut, whip expoInOut, snap expoOut (t80 0,23),
// settle spring. Chase 0,1 dtk (lookAhead 0,1 di tracking). Satu rest
// benar f1964-1994. Variasi panjang shot: terpendek S7b 87 f, terpanjang
// S3 329 f.
/** S1 HOOK — CU MURNI sepanjang shot: Raka di (0,0,-1,0), kamera diagonal
 *  di dalam modul (-1,52, 1,6, 2,26), dist 3,6, fov 38, creep 10%.
 *  Corong kuning di tangan Raka, handrail biru di belakang. */
export const S1_CU = lowAngle([0, 0, -1.0], 3.3, 1.6, { azDeg: -25, lookY: 1.05, fov: 38, creep: 0.10 });
// S2: crane turun dari atas modul ke medium Raka + corong + selang + UWMS.
export const S2_HIGH = { pos: [-1.6, 3.0, 1.2] as V3, look: [0, 1.1, -1.4] as V3, fov: 50 };
export const S2_LOW = { pos: [-1.2, 2.0, 0.9] as V3, look: [0, 1.05, -1.5] as V3, fov: 52 };
// S3: orbit two-shot debat, radius 2,9, busur 14° (az -7 -> +7) — kamera
// tetap di depan modul (x ±0,6 di z 2,4), handrail tidak melintasi wajah.
export const S3_CAM = orbit3d([-0.1, 0, -0.7], 2.9, 1.9, 14, 10.6, { startAzDeg: -7, lookY: 1.1, fov: 55 });
// S4: push-in ke kursi toilet UWMS (Raka diam di (0,0,-1,6), strap + handrail).
export const S4_CAM_FN = pushIn3d([0, 0, -1.6], 4.2, 2.6, 7.8, { azDeg: 0, elevDeg: 12, lookY: 1.0, fov: 50 });
// S5: push-in dari koridor ke ruang sistem — membingkai DUO + DRUM bersama.
// v1 (f1000/f1100): kamera (-6,2, 2,8, 2,6) terlalu dekat + tangki air
// (-6,6, 1,6, 0,6) menutupi 1/3 frame + duo terpotong di tepi kiri.
// v2: kamera mundur ke koridor (jarak ~4,6 m, lebar frame ~2,2 m) +
// tangki dipindah ke sisi kiri (-9,4) — duo + drum muat utuh.
export const S5_HIGH = { pos: [-5.8, 2.6, 3.6] as V3, look: [-8.4, 1.0, -0.4] as V3, fov: 50 };
export const S5_LOW = { pos: [-6.2, 2.2, 3.0] as V3, look: [-8.4, 1.0, -0.4] as V3, fov: 50 };
// S6: zoom-through makro tetes air -> pull-back wide ruang sistem.
// v1 (f1250): kamera 1,27 m dari tetes — bola biru raksasa tanpa konteks.
// v2 (f1250): masih sama — tetes di (-8, 1,4, -0,9) TEPAT di depan wajah
// Raka (-8,0, 1,9, -0,9), jadi dari sudut mana pun wajah tertutup tetes.
// v3: tetes digeser ke (-7,6, 1,5, -0,5) (di samping tangan Raka, bukan
// di depan wajah) + kamera mundur ke ~2,4 m + fov 48 — tetes ~20-26%
// frame, wajah Raka di sampingnya.
// v3 (f1250): Raka TETAP tidak kelihatan — badannya TERTUTUP drum pemisah
// (Raka (-8,0, -0,9) tepat di belakang drum dari sudut kamera).
// v4: Raka S6 pindah ke (-7,3, 0, 0,2) + MACRO_CLOSE look titik tengah.
// v4 (f1200/f1250): kepala Raka TETAP masuk frame bawah, RAKSASA (1,3 m
// dari kamera — kepala 0,55 m = 85% lebar frame). Akar: tetes dan Raka
// hanya 0,86 m berjauhan — tidak muat berdua di frame makro 28°.
// v5: TETES pindah ke (-8,4, 1,5, -1,2) (ujung kiri drum, jauh dari Raka)
// + makro difoto dari sisi berlawanan — Raka DI BELAKANG kamera saat
// makro, muncul bertahap saat pull-back ke wide (f1390 sudah bagus).
export const S6_MACRO = { pos: [-7.0, 1.8, -0.6] as V3, look: [-8.4, 1.5, -1.2] as V3, fov: 48 };
export const S6_MACRO_CLOSE = { pos: [-6.6, 1.85, 0.3] as V3, look: [-8.0, 1.6, -0.6] as V3, fov: 48 };
export const S6_WIDE = { pos: [-6.2, 2.1, 1.8] as V3, look: [-8, 1.0, -0.8] as V3, fov: 46 };
// S7a: pull-back pelan medium -> wide modul + toilet (lewat bukaan pintu).
// dist maks 6,0 m supaya kamera tetap di koridor (z <= 5,08 < dinding 5,5).
export const S7A_CAM = pushIn3d([0, 0, -0.7], 4.2, 6.0, 6.87, { azDeg: 4, elevDeg: 12, lookY: 1.0, fov: 45 });
// S7b: dolly lateral koridor (modul utama -> modul lab, tiga toilet).
export const S7B_START = { pos: [0.3, 2.2, 5.2] as V3, look: [0.3, 1.6, 2.42] as V3, fov: 46 };
export const S7B_END = { pos: [5.7, 2.2, 5.2] as V3, look: [5.7, 1.6, 2.42] as V3, fov: 46 };
// S7c: push-in lambat medium -> CU dua wajah.
export const S7C_CAM = pushIn3d([0, 0, -0.7], 4.6, 2.9, 6.83, { azDeg: 0, elevDeg: 6, lookY: 1.0, fov: 52 });
// S7d: crane naik PELAN dari dalam modul — duo di koridor (z 3,6) di depan,
// jendela Cupola + Bumi (2,5, 2,2, 5,47) di belakang mereka.
// v1 (f1950): kamera (2,5, 2,5, 4,9) 0,57 m dari jendela — hanya cakram Bumi.
// v2 (f1950): kamera (1,2, 1,5, 1,0) — garis pandang memotong z=2,4 di
// x=1,45 = SEGMEN DINDING modul (pintu hanya x -0,9..0,9) — dinding kosong.
// v3: kamera (-0,8, 1,6, -1,0) — garis pandang memotong pintu di x=0,79,
// duo digeser ke x 0,4/1,3 (dalam frame fov 50) + REST f1964-1994.
export const S7D_TOP = { pos: [-0.8, 1.6, -1.0] as V3, look: [2.2, 1.9, 5.47] as V3, fov: 50 };
export const S7D_HIGH = { pos: [-0.8, 2.3, -1.0] as V3, look: [2.2, 2.0, 5.47] as V3, fov: 50 };

export const S1_CAM = toCamFn((u: number) => {
  return S1_CU(u);
}, 0, 118);
export const S2_CAM = toCamFn((u: number) => {
  const g = 1 - Math.pow(1 - u, 1.6);
  const a = S2_HIGH, b = S2_LOW;
  return {
    pos: [a.pos[0] + (b.pos[0] - a.pos[0]) * g, a.pos[1] + (b.pos[1] - a.pos[1]) * g, a.pos[2] + (b.pos[2] - a.pos[2]) * g] as V3,
    look: [a.look[0] + (b.look[0] - a.look[0]) * g, a.look[1] + (b.look[1] - a.look[1]) * g, a.look[2] + (b.look[2] - a.look[2]) * g] as V3,
    fov: a.fov + (b.fov - a.fov) * g,
  };
}, 125, 134);
export const S4_CAM = toCamFn((u: number) => S4_CAM_FN(u), 602, 234);
export const S5_CAM = toCamFn((u: number) => {
  const g = smooth(u);
  const a = S5_HIGH, b = S5_LOW;
  return {
    pos: [a.pos[0] + (b.pos[0] - a.pos[0]) * g, a.pos[1] + (b.pos[1] - a.pos[1]) * g, a.pos[2] + (b.pos[2] - a.pos[2]) * g] as V3,
    look: [a.look[0] + (b.look[0] - a.look[0]) * g, a.look[1] + (b.look[1] - a.look[1]) * g, a.look[2] + (b.look[2] - a.look[2]) * g] as V3,
    fov: a.fov + (b.fov - a.fov) * g,
  };
}, 843, 316);
export const S6_CAM = toCamFn((u: number) => {
  if (u < 0.25) {
    const g = smooth(u / 0.25);
    const a = S6_MACRO, b = S6_MACRO_CLOSE;
    return {
      pos: [a.pos[0] + (b.pos[0] - a.pos[0]) * g, a.pos[1] + (b.pos[1] - a.pos[1]) * g, a.pos[2] + (b.pos[2] - a.pos[2]) * g] as V3,
      look: [a.look[0] + (b.look[0] - a.look[0]) * g, a.look[1] + (b.look[1] - a.look[1]) * g, a.look[2] + (b.look[2] - a.look[2]) * g] as V3,
      fov: a.fov + (b.fov - a.fov) * g,
    };
  }
  const g = smooth((u - 0.25) / 0.75);
  const a = S6_MACRO_CLOSE, b = S6_WIDE;
  return {
    pos: [a.pos[0] + (b.pos[0] - a.pos[0]) * g, a.pos[1] + (b.pos[1] - a.pos[1]) * g, a.pos[2] + (b.pos[2] - a.pos[2]) * g] as V3,
    look: [a.look[0] + (b.look[0] - a.look[0]) * g, a.look[1] + (b.look[1] - a.look[1]) * g, a.look[2] + (b.look[2] - a.look[2]) * g] as V3,
    fov: a.fov + (b.fov - a.fov) * g,
  };
}, 1167, 225);
export const S7B_CAM = toCamFn((u: number) => {
  // whip (expoInOut): lama di papan UWMS + papan Zvezda, cepat melewati
  // segmen dinding padat di tengah (tanpa itu frame tengah = dinding kosong)
  const g = expoInOut(u);
  const a = S7B_START, b = S7B_END;
  return {
    pos: [a.pos[0] + (b.pos[0] - a.pos[0]) * g, a.pos[1] + (b.pos[1] - a.pos[1]) * g, a.pos[2] + (b.pos[2] - a.pos[2]) * g] as V3,
    look: [a.look[0] + (b.look[0] - a.look[0]) * g, a.look[1] + (b.look[1] - a.look[1]) * g, a.look[2] + (b.look[2] - a.look[2]) * g] as V3,
    fov: a.fov + (b.fov - a.fov) * g,
  };
}, 1610, 87);
export const S7D_CAM = toCamFn((u: number) => {
  const g = smooth(Math.min(1, (u * 84) / 44));
  const a = S7D_TOP, b = S7D_HIGH;
  return {
    pos: [a.pos[0] + (b.pos[0] - a.pos[0]) * g, a.pos[1] + (b.pos[1] - a.pos[1]) * g, a.pos[2] + (b.pos[2] - a.pos[2]) * g] as V3,
    look: [a.look[0] + (b.look[0] - a.look[0]) * g, a.look[1] + (b.look[1] - a.look[1]) * g, a.look[2] + (b.look[2] - a.look[2]) * g] as V3,
    fov: a.fov + (b.fov - a.fov) * g,
  };
}, 1910, 84);
export const CAMS: { a: number; b: number; cam: (f: number) => { pos: V3; look: V3; fov: number } }[] = [
  { a: 0, b: 118, cam: S1_CAM },
  { a: 125, b: 259, cam: S2_CAM },
  { a: 266, b: 595, cam: toCamFn(S3_CAM, 266, 329) },
  { a: 602, b: 836, cam: S4_CAM },
  { a: 843, b: 1159, cam: S5_CAM },
  { a: 1167, b: 1392, cam: S6_CAM },
  { a: 1400, b: 1606, cam: toCamFn(S7A_CAM, 1400, 206) },
  { a: 1610, b: 1697, cam: S7B_CAM },
  { a: 1701, b: 1906, cam: toCamFn(S7C_CAM, 1701, 205) },
  { a: 1910, b: 1994, cam: S7D_CAM },
];
export const camAt = (f: number): { pos: V3; look: V3; fov: number } => {
  for (const c of CAMS) if (f >= c.a && f <= c.b) return c.cam(f);
  // di sela shot (gap 5-8 f): tahan kamera shot sebelumnya
  for (let i = CAMS.length - 1; i >= 0; i--) if (f > CAMS[i].b) return CAMS[i].cam(CAMS[i].b);
  return CAMS[0].cam(0);
};
export const keyEnd = (f: number): { pos: V3; look: V3; fov: number } => camAt(f);
export const SHAKES: Record<number, number> = { 7: UNLUCKILY_F };
export const ANGLE_PLAN: { shot: number; angle: string; move: string; curve: string; target: V3; start: V3; end: V3; fov: number; inFrame: string; carry: string; concept: string }[] = [
  { shot: 1, angle: "low", move: "close-up ditahan (slow push-in, tanpa reveal)", curve: "sineInOut, creep 10% sepanjang shot", target: [0, 1.05, -1.0], start: [-1.39, 1.6, 1.99], end: [-1.25, 1.6, 1.74], fov: 38, inFrame: "Raka close-up 65-70% sepanjang hook, wajah + flight suit putih + corong kuning terbaca dalam 1 dtk, handrail biru di belakang", carry: "Raka + corong kuning — hook besar jadi jangkar tiap shot berikut", concept: "Wajah dulu, corong kemudian: astronaut yang tidak bisa flush" },
  { shot: 2, angle: "high", move: "crane-down (atas modul → medium Raka + corong + UWMS)", curve: "ease dipercepat 1-(1-u)^1,6", target: [0, 1.05, -1.5], start: [-1.6, 3.0, 1.2], end: [-1.2, 2.0, 0.9], fov: 52, inFrame: "Raka memegang corong kuning + selang hitam + garis aliran udara + unit UWMS titanium", carry: "Selang + UWMS (unit memenuhi frame → jadi kursi toilet S4)", concept: "Dari corong kecil ke toilet vacuum: udara yang menggantikan gravitasi" },
  { shot: 3, angle: "eye", move: "orbit 14° di dalam modul", curve: "sineInOut", target: [-0.1, 1.1, -0.7], start: [-0.45, 1.9, 2.18], end: [0.25, 1.9, 2.18], fov: 55, inFrame: "Raka + Tommy two-shot medium (duo 75% lebar frame), handrail biru di tepi frame saja", carry: "Raka + Tommy (duo) + corong kuning", concept: "Dua kepala beradu di modul: corong melawan kamar mandi?" },
  { shot: 4, angle: "eye", move: "push-in ke kursi toilet UWMS (medium → CU kursi + strap)", curve: "sineInOut", target: [0, 1.0, -1.6], start: [0, 1.88, 2.6], end: [0, 1.55, 1.0], fov: 50, inFrame: "Raka besar di frame, kursi toilet putih + thigh strap + tangan di handrail biru", carry: "Kursi toilet + handrail + strap", concept: "Duduk di luar angkasa: diikat, dipegang, baru bisa duduk" },
  { shot: 5, angle: "eye", move: "push-in + tilt down (medium → CU drum pemisah berputar)", curve: "sineInOut", target: [-8, 1.0, -0.8], start: [-6.2, 2.8, 2.6], end: [-6.2, 2.0, 2.3], fov: 48, inFrame: "Drum pemisah berputar + pipa transparan air biru + gelas kopi di tangan Raka", carry: "Gelas kopi + pipa air", concept: "Mesin pemutar: pipis jadi air, air jadi kopi" },
  { shot: 6, angle: "high", move: "push-in makro tetes air lalu pull-back wide ruang sistem", curve: "sineInOut (push-in) + sineInOut (pull-back)", target: [-8, 1.4, -0.9], start: [-7.4, 1.6, 0.2], end: [-6.2, 2.1, 1.8], fov: 40, inFrame: "Makro: hanya tetes air berkilau; pull-back: wajah Raka tenang minum kopi + drum pemisah", carry: "Tetes air (subjek sama)", concept: "Sedekat tetes air: sembilan puluh persen air, dipakai lagi dan lagi" },
  { shot: 7, angle: "eye", move: "pull-back pelan (medium → wide modul + toilet)", curve: "sineInOut", target: [0, 1.0, -0.7], start: [0.71, 1.87, 3.35], end: [1.02, 2.25, 5.08], fov: 45, inFrame: "Duo di modul + toilet UWMS + handrail, cahaya hangat → dingin saat Unluckily", carry: "Duo + modul + toilet", concept: "Luckily / Unluckily: 23 juta dolar, lalu toilet Rusia 19 juta" },
  { shot: 8, angle: "high", move: "dolly lateral koridor z 5,2 menghadap pintu modul (UWMS → Zvezda)", curve: "expoInOut whip (lama di papan, cepat di dinding mati)", target: [0, 1.6, 2.42], start: [0.3, 2.2, 5.2], end: [5.7, 2.2, 5.2], fov: 46, inFrame: "Papan UWMS — $23M + ZVEZDA + ketiga unit toilet terbaca", carry: "Koridor + tiga toilet (UWMS vs Zvezda)", concept: "Tiga toilet, satu stasiun: yang termahal melawan yang Rusia" },
  { shot: 9, angle: "eye", move: "push-in lambat di dalam modul (medium → CU dua wajah)", curve: "sineInOut", target: [0, 1.0, -0.7], start: [0, 1.48, 3.88], end: [0, 1.30, 2.18], fov: 52, inFrame: "Kedua wajah + senyum Raka", carry: "Duo (wajah) — debat penutup toilet termahal", concept: "Termahal dalam sejarah... dan kerjanya cuma menyedot?" },
  { shot: 10, angle: "high", move: "crane-up pelan di koridor menatap jendela Cupola + Bumi + REST DIAM f1964-1994", curve: "sineInOut, lalu NOL (rest)", target: [2.5, 2.2, 5.47], start: [2.5, 2.5, 4.9], end: [2.5, 5.0, 4.9], fov: 44, inFrame: "Jendela Cupola utuh + Bumi biru + duo kecil melayang menjauh", carry: "Cupola + Bumi — duo melayang menjauh, lalu diam", concept: "Duo melayang menjauh menuju Bumi — lalu kamera diam, cerita selesai" },
];
export const BEATS: Beat[] = [
  { id: 1, kind: "hook" }, { id: 2, kind: "establishing" }, { id: 3, kind: "emosi" },
  { id: 4, kind: "emosi" }, { id: 5, kind: "aksi" }, { id: 6, kind: "aksi" },
  { id: 7, kind: "emosi" }, { id: 8, kind: "klimaks" }, { id: 9, kind: "emosi" },
  { id: 10, kind: "penutup" },
];
export const ANGLE_PLAN_AUTO = anglePlan(BEATS);
