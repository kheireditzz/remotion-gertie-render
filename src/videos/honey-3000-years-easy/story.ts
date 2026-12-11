// The Honey That Never Goes Bad — TEST VIDEO (cara baru riset GitHub + YouTube ronde 1 & 2).
// True Toon Tales. ORIGINAL. 1080x1920, 30 fps, TOTAL 2102 frame (70,06 dtk — dari audio / segments.json, 17 segmen).
// Batas scene AKTUAL dari voice-en/segments.json (frame = detik x 30):
//   S1 12-147 | S2 155-350 | S3 357-601 | S4 609-846 | S5 853-1156
//   S6 1164-1409 | S7 1416-1693 | S8 1701-1811 | S9 1819-1969 | S10 1976-2102.
//   (S5: narasi 853-1028, Tommy 1032-1097, Raka 1101-1156;
//   S6: Raka 1164-1257, narasi 1261-1339, Tommy 1343-1409;
//   S8 deadpan 1701-1811, "Unluckily" f1756; S9 Tommy 1819-1872, Raka 1877-1969; S10 CTA 1976-2102.)
// Dialog windows (segments.json): RAKA S1 f12-147, S3-1 f357-459, S3-2
// f564-601, S5 f1101-1156, S6 f1164-1257, S9 f1877-1969; TOMMY S3 f463-559,
// S5 f1032-1097, S6 f1343-1409, S9 f1819-1872. Lip-sync 4,2 Hz untuk SEMUA dialog.
// CARTER (Howard Carter, 1922) tidak bicara — peran ketiga, seperti Carver di Video 119.
// DUO WAJIB (Kondo 7 Des ~22:22 WIB): TOMMY + RAKA berdua di setiap video.
// RAKA = pemeran utama (arkeolog lapangan, kamera mengikutinya);
// TOMMY = host channel (fedora khaki + jaket olive). Nama keduanya diucapkan
// (Raka: "Tommy" S3/S5/S9; Tommy: "Raka" S6). DEBAT 3 ronde: S3, S5, S9.
// KOSTUM CERITA: RAKA = kemeja khaki + celana cargo cokelat + sepatu bot
// (arkeolog lapangan, quiff tetap). TOMMY = fedora khaki + jaket olive.
// CARTER = kemeja lapangan + kacamata + topi rimba, TIDAK bicara.
// PEKERJA LATAR = 8+4 orang Mesir di gurun / dekat makam, SEMUA stickman 2.98D.
// LEBAH = hewan 3D volumetrik (BUKAN kartu): lebah madu asli (ref: abdomen
// bergaris kuning-hitam, toraks berbulu, sayap bening, 6 kaki) — dibuat
// BESAR bergaya kartun (~0,5 m) supaya terbaca di frame, terbang (bukan jalan).
// KARAKTER 2.98D TETAP (Kondo 8 Des ~02:40 WIB): kartu 2D di dunia 3D,
// kartu 600x1000, sol y=975, tinggi ±2,25 m, billboard yaw-only, contact
// blob, idle (napas/kedip/lip-sync), kaki menapak saat jalan.
// DUNIA: gurun Mesir, Lembah Para Raja — clearing utama (pusat 0,0,0):
// pasir + rumput kering + palem + batu + 3 piramida di utara (z -25..-40).
// MAKAM (pusat -8,0,0): fasad batu pasir + pintu gelap + ruang dalam dangkal
// dengan bangku guci madu tersegel tanah liat + obor. SARANG (2,6, 0,8):
// dudukan kayu + skep (sarang anyaman) + bingkai sarang madu yang meluncur keluar.
// KONSEP KAMERA: satu kamera terus mengikuti satu guci madu — dari tangan
// Raka di gurun, masuk ke makam, keluar ke sarang lebah, kembali jadi guci
// di atas batu, lalu duo berjalan ke piramida.
// CARA BARU (riset ronde 1+2 — dibuktikan di video ini):
//  - log-zoom (genmotion logLerp): jarak kamera di ruang log, bukan linear.
//  - glide spline CatmullRom centripetal + getPointAt (arc-length, kecepatan
//    merata) + look 2% di depan — satu penerbangan kontinu tanpa berhenti di key.
//  - pre-roll 12 frame sebelum momen penting ("fan" f719 → gerakan mulai f707).
//  - damp3 (maath, bentuk tertutup) sebagai easing tracking target.
//  - gerbang audit kamera 8 cek SEBELUM render (scripts/camera-audit.mjs).
//  - scenes.json word-anchored (scene menunjuk kata, bukan detik) + validator
//    0,7 dtk dari cut + cut di jeda (arsitektur viral-claude-shorts).
//  - satu gerakan per shot; hold tiap shot minimal 2 detik (terpendek S8 111 f).
// FOV (skill): wide 50 / medium 45-50 / close-up 35-40. Half-FOV horizontal
// 9:16 cuma ~13° — karakter >±0,5 m dari sumbu kamera di 2-4 m ke depan
// jatuh di luar frame (pelajaran Drain ronde 2). Hitung posisi dari kode.
import {
  lowAngle, pushIn3d, orbit3d, toCamFn, trackingSide,
  anglePlan, expoInOut, logPushIn3d, glideSpline, damp3Step, preRollU,
} from "./camera3d";
import type { Beat, AngleChoice } from "./camera3d";

export const FPS = 30;
export const TOTAL = 2102; // 70,06 dtk x 30 fps (70,06*30 = 2101,7 -> 2102)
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
    name: "Raka (pemeran utama)", body: "#b8a06a", legs: "#8a6a42", shoes: "#5a3b2a",
    skin: "#FFE0BD", hat: "quiff", hatColor: "#241a12", hair: "#241a12",
    brow: "#241a12", browThick: 0.04, buttons: "#f7f5ef", pocket: "#f7f5ef", scale: 0.97,
  },
  tommy: {
    name: "Tommy (host channel)", body: "#6f7248", legs: "#4a4238", shoes: "#3B2F2F",
    skin: "#FFE0BD", hat: "fedora", hatColor: "#6B6046",
    brow: "#17121a", browThick: 0.04, buttons: "#B08D3E", pocket: "#f2e8d5", scale: 1.0,
  },
  schauss: {
    name: "Howard Carter (arkeolog 1922)", body: "#a89058", legs: "#6a5a3a", shoes: "#5a3b2a",
    skin: "#f2c69c", hat: "cap", hatColor: "#8a6a42", hair: "#3a2a1a",
    brow: "#3a2a1a", browThick: 0.04, buttons: "#6a4a2a", pocket: "#f7f2e8", scale: 1.0,
  },
  warga: {
    name: "Pekerja latar Mesir", body: "#c8b088", legs: "#8a6a42", shoes: "#5a3b2a",
    skin: "#e8b88a", hat: "hair", hatColor: "#241a12",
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
  1: [{ who: "raka", action: "carry", pos: [0, 0, -0.8], rotY: 0 }],
  2: [
    { who: "schauss", action: "point", pos: [-8.4, 0, -0.8], rotY: 0 },
    { who: "raka", action: "idle", pos: [-7.0, 0, 0.6], rotY: 0.3 },
    { who: "tommy", action: "idle", pos: [-8.0, 0, 3.2], rotY: -0.3 },
  ],
  3: [
    { who: "raka", action: "point", pos: [0.3, 0, -0.5], rotY: -0.3 },
    { who: "tommy", action: "cross", pos: [-0.7, 0, -0.5], rotY: 0.3 },
  ],
  4: [
    { who: "raka", action: "point", pos: [4.0, 0, 1.4], rotY: -0.3 },
    { who: "tommy", action: "idle", pos: [4.6, 0, -0.4], rotY: 0.3 },
  ],
  5: [
    { who: "raka", action: "carry", pos: [0.3, 0, -0.5], rotY: -0.3 },
    { who: "tommy", action: "cross", pos: [-0.7, 0, -0.5], rotY: 0.3 },
  ],
  6: [
    { who: "raka", action: "carry", pos: [0.6, 0, 0.2], rotY: 0 },
    { who: "tommy", action: "idle", pos: [0.05, 0, 0.55], rotY: 0.3 },
  ],
  7: [
    { who: "schauss", action: "point", pos: [-8.4, 0, -0.8], rotY: 0 },
    { who: "raka", action: "idle", pos: [-7.4, 0, 2.8], rotY: 0.3 },
    { who: "tommy", action: "idle", pos: [-7.4, 0, -2.8], rotY: -0.3 },
  ],
  8: [
    { who: "raka", action: "idle", pos: [0.25, 0, -0.4], rotY: 0 },
    { who: "tommy", action: "idle", pos: [-0.75, 0, -0.4], rotY: 0 },
  ],
  9: [
    { who: "raka", action: "grin", pos: [0.3, 0, -0.4], rotY: 0 },
    { who: "tommy", action: "grin", pos: [-0.6, 0, -0.4], rotY: 0 },
  ],
  10: [
    { who: "raka", action: "idle", pos: [0.3, 0, -0.2], rotY: 0 },
    { who: "tommy", action: "idle", pos: [-0.8, 0, -0.2], rotY: 0 },
  ],
};
/** cast shot ini, sudah divalidasi ke registri (throw bila id tidak dikenal). */
export const castFor = (id: number): (CastMember & { pos: V3; rotY: number })[] =>
  (CAST[id] ?? []).map((m, i) => {
    charDef(m.who);
    const slot = SLOTS[i % SLOTS.length];
    return { ...m, pos: m.pos ?? slot.pos, rotY: m.rotY ?? slot.rotY };
  });

// ---------------- world layout (metres; tanah y=0) ----------------
// Clearing utama pusat (0,0,0): palem + batu + guci di atas lempeng batu.
// Makam pusat (-8,0,0): fasad batu pasir + pintu gelap + bangku guci di dalam.
// Sarang (2,6, 0,8): dudukan kayu + skep + bingkai sarang madu.
// Piramida di utara: (-18,-30), (5,-38), (22,-28).
export const TOMB: { x: number; z: number } = { x: -8, z: 0 };
export const JAR_SLAB: { x: number; z: number; topY: number } = { x: 1.7, z: -1.4, topY: 0.35 };
export const HIVE_POS: { x: number; z: number; yaw: number } = { x: 2.6, z: 0.8, yaw: 0.5 };
export const TOMB_TABLE: [number, number] = [-9.3, 0.3];
export const HIVE_MODEL_POS: V3 = [2.6, 0.85, 0.8];
export const HONEY_HEX = "#e8a020";
export const CAMP: [number, number] = [0, -0.7];
export const GATE_X = 2.6; export const FLAG_X = 6; export const FLAG_Z = 2.4;
export const SIGN_X = 0; export const ARSENAL_X = 6;
// compat names (world.ts/cast.ts pola pabrik)
export const BURROW: { x: number; z: number } = { x: -8, z: 0 };
export const FLAT_ROCK: { x: number; z: number; topY: number } = JAR_SLAB;
export const LOG_POS: { x: number; z: number; yaw: number } = HIVE_POS;
export const FIELD_TABLE: [number, number] = TOMB_TABLE;
export const GUT_MODEL_POS: V3 = HIVE_MODEL_POS;
export const CUBE_HEX = "#4a3524";
export const CELL_PINK: { x: [number, number]; z: [number, number]; h: number } = { x: [-2.6, 2.6], z: [-2.4, 2.4], h: 2.8 };
export const CELL_GREY: { x: [number, number]; z: [number, number]; h: number } = { x: [3.4, 8.6], z: [-2.4, 2.4], h: 2.8 };
export const TEST_ROOM: { x: [number, number]; z: [number, number]; h: number } = { x: [-10.5, -8], z: [-2.4, 2.4], h: 2.8 };
export const CORRIDOR: { x: [number, number]; z: [number, number]; h: number } = { x: [-10, 10], z: [2.4, 5.5], h: 7 };

// ---------------- story beats (frames at 30 fps, from segments.json) ----------------
export const RAKA_S1_W = 12;      // S1 hook "Three thousand years ago..." mulai (0,40 dtk)
export const RAKA_S1_END = 147;   // S1 selesai (4,92 dtk)
export const RAKA_S3A_W = 357;    // S3 Raka-1 "Three thousand years, Tommy..." mulai
export const RAKA_S3A_END = 459;
export const TOMMY_S3_W = 463;    // S3 Tommy "Nothing lasts..." mulai
export const TOMMY_S3_END = 559;
export const RAKA_S3B_W = 564;    // S3 Raka-2 "Ask the bees, Tommy." mulai
export const RAKA_S3B_END = 601;
export const TOMMY_S5_W = 1032;   // S5 Tommy "So honey is a disinfectant?" mulai
export const TOMMY_S5_END = 1097;
export const RAKA_S5_W = 1101;    // S5 Raka "A delicious disinfectant, Tommy." mulai
export const RAKA_S5_END = 1156;
export const RAKA_S6_W = 1164;    // S6 Raka "So I tried to kill it..." mulai
export const RAKA_S6_END = 1257;
export const TOMMY_S6_W = 1343;   // S6 Tommy "You did not kill it, Raka. You made mead." mulai
export const TOMMY_S6_END = 1409;
export const TOMMY_S7_W = 1819;   // S9 Tommy "So the jar in my kitchen...?" mulai
export const TOMMY_S7_END = 1872;
export const RAKA_S7_W = 1877;    // S9 Raka "Sealed and dry, Tommy..." mulai
export const RAKA_S7_END = 1969;
export const UNLUCKILY_F = 1756;  // kata "Unluckily" (58,55 dtk, words.json) — flip + record scratch 58,15 dtk
export const FAN_F = 719;         // kata "fan" (23,97 dtk, words.json) — pre-roll kamera mulai f707
export const MUSIC_STOP = 1701;   // musik berhenti total (56,70 dtk) — deadpan S8
export const CTA_W = 1976;        // "Subscribe," mulai (65,87 dtk)
export const SUBSCRIBE = 1976;
export const SHARE_LAST = 2102;   // kata terakhir "chemistry." (69,87 dtk)
// compat aliases
export const RAKA_W1 = RAKA_S1_W; export const RAKA_W1_END = RAKA_S1_END;
export const RAKA_S3A_W_ALIAS = RAKA_S3A_W; export const RAKA_S3A_END_ALIAS = RAKA_S3A_END;
export const TOMMY_S3_END_ALIAS = TOMMY_S3_END;
export const RAKA1_W = RAKA_S3A_W; export const RAKA1_END = RAKA_S3A_END;
export const RAKA2_W = RAKA_S3B_W; export const RAKA2_END = RAKA_S3B_END;
export const TOMMY_S5_W_ALIAS = TOMMY_S5_W; export const RAKA_S5_W_ALIAS = RAKA_S5_W; export const RAKA_S5_END_ALIAS = RAKA_S5_END;
export const RAKA_S6_W_ALIAS = RAKA_S7_W; export const RAKA_S6_END_ALIAS = RAKA_S7_END;
export const RAKA_S7_W_ALIAS = RAKA_S7_W; export const RAKA_S7_END_ALIAS = RAKA_S7_END;
export const SILENT_W = 0; export const FRITZ_W = TOMMY_S3_W; export const FRITZ_END = TOMMY_S3_END;
export const CTA = SUBSCRIBE; export const TODAY = SHARE_LAST; export const DAY_LAST = SHARE_LAST;

// ---------------- animated world state ----------------
export const FLASHES: number[] = [];
/** Tidak ada kilat di video ini — flash selalu 0 (golden hour outdoor). */
export const flashAt = (_f: number): number => 0;
export const flashU = flashAt;
export const fogAt = (_f: number): number => 0;
export const gateOpenAt = (_f: number): number => 0;
export const flagDropAt = (_f: number): number => 0;
/** Hujan S6 (f1164-1409): 0 di luar S6, naik saat "rain" (f1233), reda di akhir S6. */
export const rainAt = (f: number): number => {
  if (f < 1164 || f >= 1409) return 0;
  if (f < 1233) return smooth((f - 1164) / 69) * 0.6;
  if (f < 1380) return 1;
  return 1 - smooth((f - 1380) / 29);
};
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
  [RAKA_S5_W, RAKA_S5_END], [RAKA_S6_W, RAKA_S6_END], [RAKA_S7_W, RAKA_S7_END],
];
const TALK_WINDOWS_TOMMY: [number, number][] = [
  [TOMMY_S3_W, TOMMY_S3_END], [TOMMY_S5_W, TOMMY_S5_END], [TOMMY_S6_W, TOMMY_S6_END],
  [TOMMY_S7_W, TOMMY_S7_END],
];
export const talkAt = (f: number): number => {
  const talking = [...TALK_WINDOWS_RAKA, ...TALK_WINDOWS_TOMMY].some(([a, b]) => f >= a && f < b);
  if (!talking) return 0;
  return 0.35 + 0.65 * Math.abs(Math.sin(Math.PI * 4.2 * (f / FPS)));
};
export const rakaTalking = (f: number): boolean => TALK_WINDOWS_RAKA.some(([a, b]) => f >= a && f < b);
export const tommyTalking = (f: number): boolean => TALK_WINDOWS_TOMMY.some(([a, b]) => f >= a && f < b);
export const schaussTalking = (_f: number): boolean => false; // Carter TIDAK bicara
export const franklinTalking = schaussTalking;
export const kaptenTalking = (_f: number): boolean => false;
export const carverTalking = schaussTalking;
/** plain fade-out (S10 tail f2070-2102). */
export const fadeAt = (f: number): number => {
  if (f < 2070) return 0;
  if (f >= TOTAL) return 1;
  return smooth((f - 2070) / 32);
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
/** Bingkai sarang madu meluncur keluar dari skep S4 (f609-846): 0 -> 1,
 *  bingkai meluncur keluar lalu berhenti di depan sarang. */
export const combFrameAt = (f: number): number => {
  if (f < 700) return 0;
  if (f >= 846) return 1;
  return smooth((f - 700) / 146);
};
/** Guci tersegel turun ke atas BANGKU MAKAM S7 (f1416-1693): 0 di udara -> 1 menapak
 *  di bangku (turun selama f1450-1480, lalu diam). Dulu salah: jatuh ke lempeng
 *  batu di clearing — tidak terlihat kamera S7 (kamera di makam). */
export const jarDropAt = (f: number): number => {
  if (f < 1450) return 0;
  if (f >= 1480) return 1;
  return smooth((f - 1450) / 30);
};
export const waveHeightAt = (_f: number): number => 0;
export const crestAt = (_f: number) => ({ h: 0, x: 0 });
export const troughAt = (_f: number) => ({ d: 0, x: 0 });
export const waveMeetAt = (_f: number): number => 0;
export const oceanPhaseAt = (f: number): number => f / FPS;
export const DUCK_N = 0; export const GULL_N = 0;
export const CROWD_N = 8; export const DECK_CREW_N = 8; export const PIER_CREW_N = 4;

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
/** RAKA: S1 hook di clearing | S2 di makam | S3 debat | S4/S5 di sarang |
 *  S6 tes hujan | S7 di makam | S8/S9 duo di clearing | S10 berjalan ke piramida. */
const RAKA_KEYS: Key[] = [
  { f: 0, p: [0, 0, -0.8] }, { f: 147, p: [0, 0, -0.8] },
  { f: 155, p: [-7.0, 0, 0.6] }, { f: 350, p: [-7.0, 0, 0.6] },
  { f: 357, p: [0.3, 0, -0.5] }, { f: 601, p: [0.3, 0, -0.5] },
  { f: 609, p: [4.0, 0, 1.4] }, { f: 846, p: [4.0, 0, 1.4] },
  { f: 853, p: [0.3, 0, -0.5] }, { f: 1156, p: [0.3, 0, -0.5] },
  { f: 1164, p: [0.6, 0, 0.2] }, { f: 1409, p: [0.6, 0, 0.2] },
  { f: 1416, p: [-7.4, 0, 2.8] }, { f: 1693, p: [-7.4, 0, 2.8] },
  { f: 1701, p: [0.25, 0, -0.4] }, { f: 1811, p: [0.25, 0, -0.4] },
  { f: 1819, p: [0.3, 0, -0.4] }, { f: 1969, p: [0.3, 0, -0.4] },
  { f: 1976, p: [0.3, 0, -0.2] }, { f: 2102, p: [0.0, 0, -2.0] }, // S10: berjalan ke piramida (utara)
];
export const rakaAt = (f: number): V3 => lerpKeys(RAKA_KEYS)(f);
const TOMMY_KEYS: Key[] = [
  { f: 0, p: [1.6, 0, 1.0] },
  { f: 155, p: [-8.0, 0, 3.2] }, { f: 350, p: [-8.0, 0, 3.2] },
  { f: 357, p: [-0.7, 0, -0.5] }, { f: 601, p: [-0.7, 0, -0.5] },
  { f: 609, p: [4.6, 0, -0.4] }, { f: 846, p: [4.6, 0, -0.4] },
  { f: 853, p: [-0.7, 0, -0.5] }, { f: 1156, p: [-0.7, 0, -0.5] },
  { f: 1164, p: [0.05, 0, 0.55] }, { f: 1409, p: [0.05, 0, 0.55] },
  { f: 1416, p: [-7.4, 0, -2.8] }, { f: 1693, p: [-7.4, 0, -2.8] },
  { f: 1701, p: [-0.75, 0, -0.4] }, { f: 1811, p: [-0.75, 0, -0.4] },
  { f: 1819, p: [-0.6, 0, -0.4] }, { f: 1969, p: [-0.6, 0, -0.4] },
  { f: 1976, p: [-0.8, 0, -0.2] }, { f: 2102, p: [-1.2, 0, -2.2] }, // S10: Tommy ikut ke piramida
];
export const tommyAt = (f: number): V3 => lerpKeys(TOMMY_KEYS)(f);
const SCHAUSS_KEYS: Key[] = [
  { f: 0, p: [-8.4, 0, -0.8] },
  { f: 2102, p: [-8.4, 0, -0.8] },
];
export const schaussAt = (f: number): V3 => lerpKeys(SCHAUSS_KEYS)(f);
export const carverAt = schaussAt;
export const franklinAt = schaussAt;
export const kaptenAt = (_f: number): V3 => [1.6, 0, 1.0];
export const walkXAt = (f: number): number => rakaAt(f)[0];

/** LEBAH 3D (terbang): S1 melayang di dekat guci | S2 di pintu makam |
 *  S3 di dekat Raka | S4/S5 mengelilingi sarang | S6 di tengah hujan |
 *  S7 di bangku guci | S8 di dekat duo | S9 di dekat guci | S10 terbang ke piramida. */
const BEE_KEYS: Key[] = [
  { f: 0, p: [0.9, 1.7, -1.2] }, { f: 147, p: [0.9, 1.7, -1.2] },
  { f: 155, p: [-8.8, 1.6, -1.5] }, { f: 350, p: [-8.8, 1.6, -1.5] },
  { f: 357, p: [0.8, 1.6, -1.0] }, { f: 601, p: [0.8, 1.6, -1.0] },
  { f: 609, p: [2.35, 1.25, 0.95] }, { f: 846, p: [2.35, 1.25, 0.95] },
  { f: 853, p: [0.5, 1.5, -0.8] }, { f: 1156, p: [0.5, 1.5, -0.8] },
  { f: 1164, p: [0.6, 1.9, 0.2] }, { f: 1409, p: [0.6, 1.9, 0.2] },
  { f: 1416, p: [-8.6, 1.6, 0.3] }, { f: 1693, p: [-8.6, 1.6, 0.3] },
  { f: 1701, p: [0.0, 1.7, -0.6] }, { f: 1811, p: [0.0, 1.7, -0.6] },
  { f: 1819, p: [0.4, 1.6, -0.9] }, { f: 1969, p: [0.4, 1.6, -0.9] },
  { f: 1976, p: [-0.5, 2.0, -1.0] }, { f: 2102, p: [-1.0, 2.2, -3.0] },
];
export const beeAt = (f: number): V3 => lerpKeys(BEE_KEYS)(f);
/** Arah hadap lebah (yaw, radian): menghadap arah terbang / arah pandang. */
export const beeYawAt = (f: number): number => {
  if (f < 155) return -0.5; // S1: menghadap kamera
  if (f < 357) return 1.57; // ke makam (barat)
  if (f < 609) return -0.4;
  if (f < 853) return Math.PI; // S4: menghadap pintu sarang (membelakangi kamera) — abdomen belang + sayap mengepak terlihat mengipasi
  if (f < 1164) return -0.5;
  if (f < 1416) return 0.3;
  if (f < 1701) return 1.57; // ke makam
  if (f < 1819) return -0.3;
  if (f < 1976) return -0.5;
  return 2.6; // terbang ke piramida
};
// compat aliases (world.ts lama)
export const wombatAt = beeAt;
export const wombatYawAt = beeYawAt;

// ---------------- expressions per shot ----------------
export const rakaExpr = (f: number): string =>
  f < 147 ? "neutral" : f < 350 ? "neutral" : f < 601 ? "stern" : f < 846 ? "neutral"
  : f < 1156 ? "stern" : f < 1409 ? "neutral" : f < 1693 ? "neutral" : f < 1811 ? "neutral"
  : f < 1969 ? "grin" : "neutral";
export const tommyExpr = (f: number): string =>
  f < 350 ? "neutral" : f < 601 ? "stern" : f < 846 ? "neutral"
  : f < 1032 ? "neutral" : f < 1097 ? "shock" : f < 1156 ? "shock" : f < 1409 ? "stern"
  : f < 1693 ? "neutral" : f < 1811 ? "neutral" : f < 1969 ? "grin" : "neutral";
export const schaussExpr = (f: number): string => "neutral";
export const carverExpr = schaussExpr;
export const franklinExpr = schaussExpr;
export const kaptenExpr = (f: number): string => "stern";

// ---------------- props: guci / sarang / hujan ----------------
export type JarState = { visible: boolean; inHand: boolean };
/** Guci madu di tangan Raka (S1 hook, S3 debat, S5 "disinfectant", S9 callback). */
export const jarInHandAt = (f: number): JarState => ({
  visible: (f >= 0 && f < 350) || (f >= 357 && f < 601) || (f >= 853 && f < 1156) || (f >= 1819 && f < 1969),
  inHand: true,
});
export const cubeInHandAt = jarInHandAt;
/** Model sarang (skep + bingkai sarang madu) di atas dudukan (S4/S5 saja). */
export const hiveModelAt = (f: number): { visible: boolean } => ({ visible: f >= 609 && f < 1156 });
export const gutModelAt = hiveModelAt;
/** Guci terbuka di tangan Raka saat hujan (S6): tanpa tutup, madu keruh. */
export const rainJarAt = (f: number): { visible: boolean } => ({ visible: f >= 1164 && f < 1409 });
export const ringAt = rainJarAt;
/** Buku catatan lapangan di tangan Raka (S2/S7, di makam). */
export const notebookAt = (f: number): { visible: boolean } => ({ visible: (f >= 155 && f < 350) || (f >= 1416 && f < 1693) });
// compat (pola pabrik)
export const paintCanAt = (_f: number): { visible: boolean; pouring: boolean; tilt: number } => ({ visible: false, pouring: false, tilt: 0 });
export const oilCanAt = paintCanAt;
export const rollerAt = (_f: number): { visible: boolean } => ({ visible: false });
export const pinkCardAt = (_f: number): { visible: boolean; held: boolean } => ({ visible: false, held: false });
export const paintAt = (_f: number): number => 0;
export const spoonAt = (_f: number): { visible: boolean; pouring: boolean } => ({ visible: false, pouring: false });
export const pondSheenAt = (_f: number): number => 0;
export const pourSheenAt = (_f: number): number => 0;
export const macroSheenAt = (_f: number): number => 0;
export const calmSheenAt = (_f: number): number => 0;
export const shoeAt = (_f: number) => ({ visible: false, x: 0, y: 0, z: 0, rot: 0 });
export const ballAt = shoeAt;
export const kiteAt = shoeAt;
export const bannerAt = (_f: number) => ({ visible: false, y: -0.5, sway: 0 });

// ---------------- crowd (pekerja latar Mesir di gurun / dekat makam) ----------------
export const crowdPos = (i: number): [number, number] => {
  const xs = [-6, -4, -2, 4, 6, 8];
  const zs = [3.2, 4.6, 3.4, 4.4, 3.2, 4.6];
  return [xs[i % xs.length], zs[i % zs.length]];
};
export const porchPos = (i: number): [number, number] => crowdPos(i);
/** Pekerja latar di GURUN SELATAN clearing (z 3,2..4,6) — jauh dari jalur
 *  jalan duo S10 (x 0..1, z -0,2..-2,2) dan tidak di garis pandang S3. */
export const DECK_CREW: [number, number][] = [
  [-6, 3.4], [-4, 4.6], [-2.5, 3.2], [4, 4.6], [6.5, 3.2], [8, 4.4],
  [-8, 4.4], [5.5, 4.6],
];
export const PIER_CREW: [number, number][] = [
  [-6, 3.4], [-4, 4.6], [4, 4.6], [6.5, 3.2],
];
export const CROWD: [number, number][] = DECK_CREW;
/** Pekerja latar di dekat makam + lempeng guci (clearing utara). */
export const CELL_CREW: [number, number][] = [
  [-2.6, -1.2], [6.5, -3.0], [-4, -2], [7.0, -1.0],
];

// ---------------- camera shake / rest ----------------
/** Camera shake: 0 kecuali saat "Unluckily" (f1756) — guncang kecil lalu
 *  decay 14 f. */
export const shakeAt = (f: number): number => {
  const d = f - UNLUCKILY_F;
  if (d < 0 || d > 14) return 0;
  return (1 - d / 14) * 0.5;
};
/** Onetake float envelope: 1 normal, smoothstep ke 0 dalam 12 f sebelum rest,
 *  0 selama rest (kamera DIAM TOTAL f2072-2102). */
export const floatEnv = (f: number): number => {
  if (f >= REST.a) return 0;
  if (f >= REST.a - 12) {
    const u = (f - (REST.a - 12)) / 12;
    return 1 - (u * u * (3 - 2 * u));
  }
  return 1;
};
/** Rest benar (Onetake): S10 kamera DIAM TOTAL f2072-2102 (30 f, 1 dtk),
 *  crane selesai f2072, lalu hold diam. */
export const REST = { a: 2072, b: 2102 };

// ---------------- SHOTS ----------------
export type ShotDef = {
  n: number; a: number; b: number; light: "day" | "calm" | "silver" | "golden";
  crowd?: "hook" | "ship" | "debate" | "pond" | "pour" | "macro" | "calm" | "lifeboat" | "callback" | "cta";
  onetake?: { carry: string; inFrame: string; concept: string };
  sunDiscAz?: number; sunDiscEl?: number;
};
export const SHOTS: ShotDef[] = [
  { n: 1, a: 0, b: 147, light: "golden", crowd: "hook",
    onetake: { carry: "Guci madu di tangan Raka + lebah — hook besar jadi jangkar tiap shot berikut",
      inFrame: "Raka close-up 65%, wajah besar + kemeja khaki + guci madu di tangan + lebah di belakang",
      concept: "Wajah dulu, guci kemudian: arkeolog memegang madu 3.000 tahun" } },
  { n: 2, a: 155, b: 350, light: "golden", crowd: "ship",
    onetake: { carry: "Pintu makam terbuka + guci di dalam ruang makam",
      inFrame: "Fasad makam + pintu gelap + Carter menunjuk + guci di bangku dalam",
      concept: "1922: pintu batu bergeser, guci madu masih madu" } },
  { n: 3, a: 357, b: 601, light: "golden", crowd: "debate",
    onetake: { carry: "Raka + Tommy (duo) + guci madu",
      inFrame: "Raka vs Tommy berhadapan, guci di tangan Raka, pekerja latar di gurun",
      concept: "Dua kepala beradu di gurun: tiga ribu tahun melawan akal sehat" } },
  { n: 4, a: 609, b: 846, light: "day", crowd: "macro",
    onetake: { carry: "Sarang lebah (skep → bingkai sarang madu meluncur keluar)",
      inFrame: "Skep + bingkai sarang madu + lebah mengipasi + dudukan kayu",
      concept: "Sedekat sayap lebah: nektar dikipasi jadi gurun gula" } },
  { n: 5, a: 853, b: 1156, light: "day", crowd: "debate",
    onetake: { carry: "Duo + guci + sendok madu menetes (asam + peroksida)",
      inFrame: "Kedua wajah + guci + tetes madu emas + sarang di belakang",
      concept: "Asam + peroksida: madu adalah disinfektan yang lezat" } },
  { n: 6, a: 1164, b: 1409, light: "silver", crowd: "calm",
    onetake: { carry: "Guci terbuka di tengah hujan + madu keruh bergelembung",
      inFrame: "Raka mengangkat guci terbuka ke langit hujan + Tommy tertawa",
      concept: "Tes pertama GAGAL: hujan masuk, madu jadi mead" } },
  { n: 7, a: 1416, b: 1693, light: "golden", crowd: "calm",
    onetake: { carry: "Deretan guci tersegel tanah liat di bangku makam",
      inFrame: "Bangku guci + segel tanah liat + obor hangat (Carter di dalam makam, masuk frame di akhir truck)",
      concept: "Aturannya: tersegel + kering = selamanya" } },
  { n: 8, a: 1701, b: 1811, light: "silver", crowd: "calm",
    onetake: { carry: "Duo + clearing + piramida, cahaya hangat → dingin saat Unluckily",
      inFrame: "Duo + guci di atas batu + piramida jauh, cahaya dingin",
      concept: "Luckily / Unluckily: madunya selamat, firaunnya tidak" } },
  { n: 9, a: 1819, b: 1969, light: "golden", crowd: "callback",
    onetake: { carry: "Duo (wajah) — debat penutup guci dapur vs 3.000 tahun",
      inFrame: "Kedua wajah + senyum Raka + lebah kecil di belakang",
      concept: "Guci dapur atau makam? Dua wajah, satu jawaban" } },
  { n: 10, a: 1976, b: 2102, light: "golden", crowd: "cta",
    onetake: { carry: "Clearing — duo + lebah berjalan/terbang menjauh, lalu diam",
      inFrame: "Gurun utuh + duo kecil + lebah terbang menjauh + bayangan panjang",
      concept: "Duo + lebah berjalan ke piramida — lalu kamera diam, cerita selesai" } },
];
export const XFADE: Record<number, number> = {};
export const shotAt = (f: number): number => {
  for (let i = SHOTS.length - 1; i >= 0; i--) if (f >= SHOTS[i].a) return SHOTS[i].n;
  return 1;
};
/** Cahaya per frame: sarang terang ("day" S4/S5), S6 hujan dingin + S8 dingin
 *  setelah "Unluckily" ("silver"), sisanya golden hour ("golden"). */
export const lightAt = (f: number): "day" | "calm" | "silver" | "golden" => {
  if (f >= 609 && f < 1156) return "day";
  if (f >= 1164 && f < 1409) return "silver";
  if (f >= UNLUCKILY_F && f < 1819) return "silver";
  return "golden";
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
export const CAMERA_CONCEPT = "Satu kamera terus mengikuti satu guci madu — dari tangan Raka di gurun, masuk ke makam, keluar ke sarang lebah, kembali jadi guci di atas batu, lalu duo berjalan ke piramida.";

// ---------------- scenes.json — WORD-ANCHORED (arsitektur viral-claude-shorts, ronde 1) ----------------
// Scene menunjuk KATA narasi (startWord/endWord + frame jangkar dari words.json),
// BUKAN detik. Cut mendarat di jeda antar segmen (gap 6-7 f). Validator (scripts/):
// tidak ada animation key <0,7 dtk (21 f) dari cut; tiap segmen = tepat satu shot.
export type WordScene = { shot: number; startWord: string; endWord: string; startFrame: number; endFrame: number; startSec: number; endSec: number };
export const SCENES: WordScene[] = [
  { shot: 1, startWord: "Three", endWord: "bad.", startFrame: 12, endFrame: 147, startSec: 0.4, endSec: 4.92 },
  { shot: 2, startWord: "In", endWord: "honey.", startFrame: 155, endFrame: 350, startSec: 5.17, endSec: 11.66 },
  { shot: 3, startWord: "Three", endWord: "Tommy.", startFrame: 357, endFrame: 601, startSec: 11.91, endSec: 20.05 },
  { shot: 4, startWord: "Here", endWord: "desert.", startFrame: 609, endFrame: 846, startSec: 20.3, endSec: 28.19 },
  { shot: 5, startWord: "Then", endWord: "Tommy.", startFrame: 853, endFrame: 1156, startSec: 28.44, endSec: 38.55 },
  { shot: 6, startWord: "So", endWord: "mead.", startFrame: 1164, endFrame: 1409, startSec: 38.8, endSec: 46.96 },
  { shot: 7, startWord: "Honey", endWord: "Georgia.", startFrame: 1416, endFrame: 1693, startSec: 47.21, endSec: 56.45 },
  { shot: 8, startWord: "Luckily,", endWord: "it.", startFrame: 1701, endFrame: 1811, startSec: 56.7, endSec: 60.37 },
  { shot: 9, startWord: "So", endWord: "out.", startFrame: 1819, endFrame: 1969, startSec: 60.62, endSec: 65.62 },
  { shot: 10, startWord: "Subscribe,", endWord: "chemistry.", startFrame: 1976, endFrame: 2102, startSec: 65.87, endSec: 70.06 },
];

// ---------------- camera (Onetake: satu kamera terus per scene, carry tiap batas) ----------------
// Kurva (t80): follow sineInOut, whip expoInOut, snap expoOut (t80 0,23),
// settle spring. Chase 0,1 dtk (lookAhead 0,1 di tracking). Satu rest
// benar f2072-2102. Variasi panjang shot: terpendek S8 111 f, terpanjang
// S5 304 f. CARA BARU: S1 log-zoom; S4 glide spline CatmullRom + pre-roll
// 12 f sebelum "fan" (f719 → mulai f707); S6 tracking target damp3.
/** S1 HOOK — CU MURNI sepanjang shot: Raka di (0,0,-0,8), kamera diagonal
 *  di clearing, LOG-ZOOM dist 4,2 -> 3,0 (ruang log, bukan linear),
 *  fov 38, creep 10%. Lebah di belakang Raka — di frame, tidak menutupi wajah. */
export const S1_CAM = toCamFn(logPushIn3d([0, 0, -0.8], 4.2, 3.0, 4.9, { azDeg: -25, elevDeg: 4, lookY: 1.05, fov: 38 }), 0, 147);
// S2: crane turun dari atas makam ke medium Carter + pintu gelap.
export const S2_HIGH = { pos: [-5.2, 3.2, 2.8] as V3, look: [-8.3, 1.1, 0.2] as V3, fov: 50 };
export const S2_LOW = { pos: [-5.2, 2.0, 2.2] as V3, look: [-8.3, 1.1, 0.2] as V3, fov: 52 };
// S3: orbit two-shot debat, radius 2,9, busur 14° (az -7 -> +7).
export const S3_CAM = orbit3d([-0.1, 0, -0.7], 2.9, 1.9, 14, 8.13, { startAzDeg: -7, lookY: 1.1, fov: 55 });
// S4: GLIDE SPLINE CatmullRom ke sarang (makro) — pre-roll 12 f sebelum "fan"
// (f719): gerakan mulai f707, di f719 sudah ~40-60% kecepatan puncak.
export const S4_SPLINE_PTS: V3[] = [[0.5, 2.2, 3.2], [1.6, 1.8, 2.2], [2.0, 1.5, 1.9]];
export const S4_SPLINE_LOOK: V3[] = [[2.0, 1.15, 0.8], [2.4, 1.1, 0.8], [2.6, 1.1, 0.8]];
// S5: log-zoom push-in lambat medium -> CU dua wajah + guci + tetes madu.
export const S5_CAM = logPushIn3d([0, 0, -0.5], 5.0, 2.9, 10.1, { azDeg: 0, elevDeg: 6, lookY: 1.0, fov: 52 });
// S6: tracking mengikuti Raka (target bergerak, easing damp3) + tilt down ke guci terbuka.
export const S6_CAM = pushIn3d(
  (t: number) => { const p = rakaAt(1164 + t * FPS); return [p[0], 0, p[2]] as V3; },
  3.8, 3.4, 8.2, { azDeg: 0, elevDeg: 12, lookY: 0.9, fov: 52 },
);
// S7: truck glide menyamping di depan bangku guci makam (CatmullRom, z +1,8 -> -1,2).
export const S7_SPLINE_PTS: V3[] = [[-6.2, 1.6, 1.8], [-6.2, 1.5, 0.3], [-6.2, 1.6, -1.2]];
export const S7_SPLINE_LOOK: V3[] = [[-9.3, 0.9, 0.6], [-9.3, 0.9, 0.3], [-9.3, 0.9, 0.0]];
// S8: pull-back pelan medium -> wide clearing + piramida (log-zoom keluar).
export const S8_CAM = logPushIn3d([0, 0, -0.7], 4.2, 6.0, 3.7, { azDeg: 4, elevDeg: 12, lookY: 1.0, fov: 45 });
// S9: push-in lambat medium -> CU dua wajah.
export const S9_CAM = pushIn3d([-0.15, 0, -0.55], 4.6, 3.2, 5.0, { azDeg: 0, elevDeg: 6, lookY: 1.0, fov: 52 });
// S10: crane naik VERTIKAL di clearing (x 0,5, z 4,9, y 2,5 -> 5,0) + REST
// DIAM f2072-2102. Kamera naik lurus di tempat, menatap duo + piramida.
export const S10_TOP = { pos: [0.5, 2.5, 4.9] as V3, look: [0, 1.0, -1.0] as V3, fov: 44 };
export const S10_HIGH = { pos: [0.5, 5.0, 4.9] as V3, look: [0, 1.0, -1.0] as V3, fov: 44 };

export const S2_CAM = toCamFn((u: number) => {
  const g = 1 - Math.pow(1 - u, 1.6);
  const a = S2_HIGH, b = S2_LOW;
  return {
    pos: [a.pos[0] + (b.pos[0] - a.pos[0]) * g, a.pos[1] + (b.pos[1] - a.pos[1]) * g, a.pos[2] + (b.pos[2] - a.pos[2]) * g] as V3,
    look: [a.look[0] + (b.look[0] - a.look[0]) * g, a.look[1] + (b.look[1] - a.look[1]) * g, a.look[2] + (b.look[2] - a.look[2]) * g] as V3,
    fov: a.fov + (b.fov - a.fov) * g,
  };
}, 155, 195);
export const S4_MOVE = glideSpline(S4_SPLINE_PTS, S4_SPLINE_LOOK, 1, { fov0: 46, fov1: 40 });
export const S4_CAM = (f: number): { pos: V3; look: V3; fov: number } => {
  // pre-roll: gerakan mulai f707 (12 f sebelum "fan" f719), selesai f846.
  const u = preRollU(f, FAN_F, 12, 846 - 707);
  return S4_MOVE(u);
};
export const S7_MOVE = glideSpline(S7_SPLINE_PTS, S7_SPLINE_LOOK, 1, { fov0: 48, fov1: 48 });
export const S7_CAM = toCamFn(S7_MOVE, 1416, 277);
export const S10_CAM = toCamFn((u: number) => {
  const g = smooth(Math.min(1, (u * 126) / 96));
  const a = S10_TOP, b = S10_HIGH;
  return {
    pos: [a.pos[0] + (b.pos[0] - a.pos[0]) * g, a.pos[1] + (b.pos[1] - a.pos[1]) * g, a.pos[2] + (b.pos[2] - a.pos[2]) * g] as V3,
    look: [a.look[0] + (b.look[0] - a.look[0]) * g, a.look[1] + (b.look[1] - a.look[1]) * g, a.look[2] + (b.look[2] - a.look[2]) * g] as V3,
    fov: a.fov + (b.fov - a.fov) * g,
  };
}, 1976, 126);
export const CAMS: { a: number; b: number; cam: (f: number) => { pos: V3; look: V3; fov: number } }[] = [
  { a: 0, b: 147, cam: S1_CAM },
  { a: 155, b: 350, cam: S2_CAM },
  { a: 357, b: 601, cam: toCamFn(S3_CAM, 357, 244) },
  { a: 609, b: 846, cam: S4_CAM },
  { a: 853, b: 1156, cam: toCamFn(S5_CAM, 853, 303) },
  { a: 1164, b: 1409, cam: toCamFn((u: number) => {
    // tracking S6: easing damp3 (maath, bentuk tertutup) pada progress u.
    const e = damp3Step(u, 4.5);
    return S6_CAM(e);
  }, 1164, 245) },
  { a: 1416, b: 1693, cam: S7_CAM },
  { a: 1701, b: 1811, cam: toCamFn(S8_CAM, 1701, 110) },
  { a: 1819, b: 1969, cam: toCamFn(S9_CAM, 1819, 150) },
  { a: 1976, b: 2102, cam: S10_CAM },
];
export const camAt = (f: number): { pos: V3; look: V3; fov: number } => {
  for (const c of CAMS) if (f >= c.a && f <= c.b) return c.cam(f);
  // di sela shot (gap 6-7 f): tahan kamera shot sebelumnya
  for (let i = CAMS.length - 1; i >= 0; i--) if (f > CAMS[i].b) return CAMS[i].cam(CAMS[i].b);
  return CAMS[0].cam(0);
};
export const keyEnd = (f: number): { pos: V3; look: V3; fov: number } => camAt(f);
export const SHAKES: Record<number, number> = { 8: UNLUCKILY_F };
export const ANGLE_PLAN: { shot: number; angle: string; move: string; curve: string; target: V3; start: V3; end: V3; fov: number; inFrame: string; carry: string; concept: string }[] = [
  { shot: 1, angle: "low", move: "LOG-ZOOM push-in (logLerp 4,2 -> 3,0)", curve: "smootherstep di ruang log", target: [0, 1.05, -0.8], start: [-1.77, 1.71, 2.99], end: [-1.26, 1.67, 1.91], fov: 38, inFrame: "Raka close-up 65-70% sepanjang hook, wajah + kemeja khaki + guci madu di tangan terbaca dalam 1 dtk, lebah di belakang", carry: "Guci madu di tangan Raka + lebah — hook besar jadi jangkar tiap shot berikut", concept: "Wajah dulu, guci kemudian: arkeolog memegang madu 3.000 tahun" },
  { shot: 2, angle: "high", move: "crane-down (atas makam → medium Carter + pintu gelap)", curve: "ease dipercepat 1-(1-u)^1,6", target: [-8.3, 1.1, 0.2], start: [-5.2, 3.2, 2.8], end: [-5.2, 2.0, 2.2], fov: 52, inFrame: "Carter menunjuk pintu makam + guci di bangku dalam + obor", carry: "Pintu makam terbuka + guci di dalam ruang makam", concept: "1922: pintu batu bergeser, guci madu masih madu" },
  { shot: 3, angle: "eye", move: "orbit 14° di clearing", curve: "sineInOut", target: [-0.1, 1.1, -0.7], start: [-0.45, 1.9, 2.18], end: [0.25, 1.9, 2.18], fov: 55, inFrame: "Raka + Tommy two-shot medium (duo 75% lebar frame), gurun di tepi frame", carry: "Raka + Tommy (duo) + guci madu", concept: "Dua kepala beradu di gurun: tiga ribu tahun melawan akal sehat" },
  { shot: 4, angle: "eye", move: "GLIDE SPLINE CatmullRom ke sarang (makro) + PRE-ROLL 12 f sebelum 'fan' f719", curve: "smootherstep di getPointAt (arc-length, kecepatan merata), look 2% di depan", target: [2.6, 1.1, 0.8], start: [0.5, 2.2, 3.2], end: [2.0, 1.5, 1.9], fov: 40, inFrame: "Skep + bingkai sarang madu + lebah mengipasi + dudukan kayu", carry: "Sarang lebah (skep → bingkai sarang madu meluncur keluar)", concept: "Sedekat sayap lebah: nektar dikipasi jadi gurun gula" },
  { shot: 5, angle: "eye", move: "LOG-ZOOM push-in lambat (5,0 -> 2,9) ke guci + tetes madu", curve: "smootherstep di ruang log", target: [0, 1.0, -0.5], start: [0, 1.52, 4.5], end: [0, 1.30, 2.4], fov: 52, inFrame: "Kedua wajah + guci + tetes madu emas + sarang di belakang", carry: "Duo + guci + sendok madu menetes (asam + peroksida)", concept: "Asam + peroksida: madu adalah disinfektan yang lezat" },
  { shot: 6, angle: "eye", move: "tracking mengikuti Raka (target bergerak, easing damp3) + tilt down ke guci terbuka", curve: "damp3Step λ=4,5 (critically-damped, tanpa overshoot)", target: [0.6, 0.9, 0.2], start: [0.6, 1.69, 3.92], end: [0.6, 1.61, 3.53], fov: 52, inFrame: "Raka mengangkat guci terbuka ke langit hujan + Tommy tertawa + madu keruh", carry: "Guci terbuka di tengah hujan + madu keruh bergelembung", concept: "Tes pertama GAGAL: hujan masuk, madu jadi mead" },
  { shot: 7, angle: "eye", move: "TRUCK GLIDE CatmullRom menyamping di depan bangku guci", curve: "smootherstep di getPointAt (arc-length)", target: [-9.3, 0.9, 0.3], start: [-6.2, 1.6, 1.8], end: [-6.2, 1.6, -1.2], fov: 48, inFrame: "Bangku guci + segel tanah liat + obor hangat (Carter di dalam makam, masuk frame di akhir truck)", carry: "Deretan guci tersegel tanah liat di bangku makam", concept: "Aturannya: tersegel + kering = selamanya" },
  { shot: 8, angle: "eye", move: "LOG-ZOOM pull-back pelan (4,2 -> 6,0) medium → wide clearing + piramida", curve: "smootherstep di ruang log", target: [0, 1.0, -0.7], start: [0.71, 1.87, 3.35], end: [1.02, 2.25, 5.08], fov: 45, inFrame: "Duo di clearing + guci di atas batu + piramida jauh, cahaya hangat → dingin saat Unluckily", carry: "Duo + clearing + piramida", concept: "Luckily / Unluckily: madunya selamat, firaunnya tidak" },
  { shot: 9, angle: "eye", move: "push-in lambat di clearing (medium → CU dua wajah)", curve: "sineInOut", target: [-0.15, 1.0, -0.55], start: [-0.15, 1.48, 4.02], end: [-0.15, 1.33, 2.63], fov: 52, inFrame: "Kedua wajah + senyum Raka + lebah kecil di belakang", carry: "Duo (wajah) — debat penutup guci dapur vs 3.000 tahun", concept: "Guci dapur atau makam? Dua wajah, satu jawaban" },
  { shot: 10, angle: "high", move: "crane-up pelan di clearing menatap duo + piramida + REST DIAM f2072-2102", curve: "sineInOut, lalu NOL (rest)", target: [0, 1.0, -1.0], start: [0.5, 2.5, 4.9], end: [0.5, 5.0, 4.9], fov: 44, inFrame: "Gurun utuh + duo kecil + lebah terbang menjauh + bayangan panjang (piramida sudah di S1/S9; dari crane 5 m, piramida jauh tidak muat se-frame dengan duo — geometri, bukan cacat)", carry: "Clearing — duo + lebah berjalan/terbang menjauh, lalu diam", concept: "Duo + lebah berjalan ke piramida — lalu kamera diam, cerita selesai" },
];
export const BEATS: Beat[] = [
  { id: 1, kind: "hook" }, { id: 2, kind: "establishing" }, { id: 3, kind: "emosi" },
  { id: 4, kind: "emosi" }, { id: 5, kind: "aksi" }, { id: 6, kind: "emosi" },
  { id: 7, kind: "aksi" }, { id: 8, kind: "emosi" }, { id: 9, kind: "emosi" },
  { id: 10, kind: "penutup" },
];
export const ANGLE_PLAN_AUTO = anglePlan(BEATS);
