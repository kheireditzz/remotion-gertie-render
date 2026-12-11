// He Held His Breath for 22 Minutes — Underwater (Video 124, True Toon Tales).
// ORIGINAL. 1080x1920, 30 fps, TOTAL 2165 frame (72,15 dtk — dari audio / segments.json, 14 segmen).
// Batas scene AKTUAL dari voice-en/segments.json:
//   S1 0.40-3.95 | S2 4.20-10.26 | S3 10.50-20.98 | S4 21.24-28.66
//   S5 28.91-43.14 | S6 43.38-50.04 | S7 50.30-61.40 | S8 61.64-72.15.
//   (S7a record board 50.30-56.20, S7b comeback swim 56.20-61.40;
//   S8 Tommy 61.64-64.54, Raka 64.69-66.66, CTA 66.81-72.15.)
// Dialog windows (segments.json): RAKA S1 f12-118, S3-1 f315-384, S3-2
// f523-629, S5 f1159-1294, S8 f1941-2000; TOMMY S3 f388-519, S5 f1092-1155,
// S8 f1849-1936. Lip-sync 4,2 Hz untuk SEMUA dialog. JUDGE tidak bicara.
// DUO WAJIB (Kondo 7 Des ~22:22 WIB): TOMMY + RAKA berdua di setiap video.
// RAKA = pemeran utama (Stig Severinsen, penyelam bebas Denmark, kamera
// mengikutinya); TOMMY = pelatih/host channel (topi pelatih navy + polo
// putih + stopwatch). Nama keduanya diucapkan (Raka: "Tommy" S3/S5/S8;
// Tommy: "Raka" S3). DEBAT 3 ronde: S3, S5, S8.
// KOSTUM CERITA (SHOT_SPEC.md): RAKA = Stig — topi renang teal + kacamata
// renang bulat + dada telanjang + celana renang navy (tanpa sepatu).
// TOMMY = pelatih — topi navy + polo putih + celana pendek navy + sepatu putih.
// JUDGE = ofisial Guinness — blazer navy + topi navy, TIDAK bicara.
// PENONTON LATAR = 8+4 orang di dek kolam, SEMUA stickman 2.98D.
// HEWAN 3D (boleh volumetrik): ANJING LAUT abu-abu (S5, analogi) + 3 HIU
// karang sirip-hitam (S6, tangki Kattegat 2010).
// KARAKTER 2.98D TETAP (Kondo 8 Des ~02:40 WIB): kartu 2D di dunia 3D,
// kartu 600x1000, sol y=975, tinggi ±2,25 m, billboard yaw-only, contact
// blob, idle (napas/kedip/lip-sync), kaki menapak saat jalan.
// DUNIA: aula kolam renang indoor London (kolam 12x5 m, air y=-0,25, dasar
// y=-2,0): dek berubin, dinding + jendela tinggi + langit-langit + lampu
// gantung, papan skor "22:00"/"22:22" di dinding utara, meja juri, stasiun
// oksigen (tabung hijau + masker), meja anatomi (jantung + limpa + ponsel),
// tangki anjing laut, tangki hiu kaca (Kattegat 2010), backdrop laut La Paz.
// KONSEP KAMERA (SHOT_SPEC.md): satu kamera terus mengikuti satu napas —
// dari bawah air, ke tepi kolam, masuk ke dalam tubuh, kembali ke air.
// FOV (skill): wide 50 / medium 45-50 / close-up 35-40. Half-FOV horizontal
// 9:16 cuma ~13° — karakter >±0,5 m dari sumbu kamera di 2-4 m ke depan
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
export const TOTAL = 2165; // 72,15 dtk x 30 fps (72,15*30 = 2164,5 -> 2165)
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
    name: "Raka (Stig Severinsen, pemeran utama)", body: "#FFE0BD", legs: "#1a3a5a", shoes: "#FFE0BD",
    skin: "#FFE0BD", hat: "cap", hatColor: "#0a7a8a", hair: "#241a12",
    brow: "#241a12", browThick: 0.04, buttons: "#FFE0BD", pocket: "#FFE0BD", scale: 0.97,
  },
  tommy: {
    name: "Tommy (pelatih/host channel)", body: "#f2f2f2", legs: "#22304f", shoes: "#f4f1ea",
    skin: "#FFE0BD", hat: "cap", hatColor: "#22304f",
    brow: "#17121a", browThick: 0.04, buttons: "#22304f", pocket: "#f2f2f2", scale: 1.0,
  },
  schauss: {
    name: "Judge (ofisial Guinness, tidak bicara)", body: "#22304f", legs: "#3a3a3a", shoes: "#1a1a1a",
    skin: "#FFE0BD", hat: "cap", hatColor: "#22304f", hair: "#3a2a1a",
    brow: "#3a2a1a", browThick: 0.04, buttons: "#B08D3E", pocket: "#f2e8d5", scale: 1.0,
  },
  warga: {
    name: "Penonton kolam (latar)", body: "#0a7a8a", legs: "#3a3a3a", shoes: "#f4f1ea",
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
  { pos: [-0.7, 0, 3.4], rotY: 0.25 },
  { pos: [0.7, 0, 3.4], rotY: -0.3 },
  { pos: [-1.8, 0, 1.0], rotY: 0.4 },
  { pos: [1.8, 0, 1.0], rotY: -0.4 },
];
export type CastMember = { who: string; action: string; pos?: V3; rotY?: number; scale?: number };
/** cast per shot (SHOT_SPEC.md + DUO WAJIB) — slot otomatis bila pos tidak diisi. */
export const CAST: Record<number, CastMember[]> = {
  1: [{ who: "raka", action: "float", pos: [0.0, 0, 0], rotY: 0 }],
  2: [
    { who: "raka", action: "float", pos: [0.0, 0, 0], rotY: 0 },
    { who: "tommy", action: "idle", pos: [1.8, 0, 3.6], rotY: 0 },
  ],
  3: [
    { who: "raka", action: "point", pos: [0.7, 0, 3.4], rotY: -0.3 },
    { who: "tommy", action: "cross", pos: [-0.7, 0, 3.4], rotY: 0.3 },
  ],
  4: [
    { who: "raka", action: "sit", pos: [-8.5, 0.45, 2.0], rotY: 0.3 },
    { who: "tommy", action: "idle", pos: [-7.6, 0, 2.6], rotY: -0.3 },
  ],
  5: [
    { who: "raka", action: "point", pos: [7.8, 0, 1.8], rotY: -0.3 },
    { who: "tommy", action: "idle", pos: [9.2, 0, 1.8], rotY: 0.3 },
  ],
  6: [
    { who: "raka", action: "float", pos: [-9.8, 0, -3.0], rotY: 0 },
    { who: "tommy", action: "idle", pos: [-7.0, 0, 0.5], rotY: 0.3 },
  ],
  7: [
    { who: "raka", action: "idle", pos: [1.2, 0, -4.2], rotY: 0 },
    { who: "tommy", action: "idle", pos: [-1.2, 0, -4.2], rotY: 0 },
  ],
  8: [
    { who: "raka", action: "wave", pos: [0.7, 0, 3.4], rotY: 0 },
    { who: "tommy", action: "grin", pos: [-0.7, 0, 3.4], rotY: 0 },
  ],
};
/** cast shot ini, sudah divalidasi ke registri (throw bila id tidak dikenal). */
export const castFor = (id: number): (CastMember & { pos: V3; rotY: number })[] =>
  (CAST[id] ?? []).map((m, i) => {
    charDef(m.who);
    const slot = SLOTS[i % SLOTS.length];
    return { ...m, pos: m.pos ?? slot.pos, rotY: m.rotY ?? slot.rotY };
  });

// ---------------- world layout (metres; dek y=0, air y=-0,25, dasar kolam y=-2,0) ----------------
// Aula kolam pusat (0,0,0): kolam x -6..6, z -2,5..2,5. Papan skor dinding
// utara (0, 4,0, -9,9). Meja juri (0, 0, -3,6). Stasiun oksigen (-8,5, 2,0).
// Meja anatomi (8,5, 1,0). Tangki anjing laut (11,5, -3,5). Tangki hiu
// (-11, -3) kaca 4x3 m. Backdrop laut La Paz di dinding timur (13,9, 0).
export const POOL: { x: [number, number]; z: [number, number]; waterY: number; floorY: number } =
  { x: [-6, 6], z: [-2.5, 2.5], waterY: -0.25, floorY: -2.0 };
export const SCOREBOARD: { x: number; y: number; z: number } = { x: 0, y: 4.0, z: -9.9 };
export const JUDGES_TABLE: [number, number] = [0, -3.6];
export const OXYGEN_STATION: [number, number] = [-8.5, 2.0];
export const ANATOMY_TABLE: [number, number] = [8.5, 1.0];
export const SEAL_TANK: [number, number] = [11.5, -3.5];
export const SHARK_TANK: { x: [number, number]; z: [number, number]; waterY: number } =
  { x: [-13, -9], z: [-4.5, -1.5], waterY: 1.9 };
export const SEA_BACKDROP: { x: number; z: number } = { x: 13.9, z: 0 };
export const POOL_CLOCK: { x: number; y: number; z: number } = { x: -6, y: -1.0, z: 0 };
export const CAMP: [number, number] = [0, 3.4];
export const GATE_X = 2.6; export const FLAG_X = 6; export const FLAG_Z = 2.4;
export const SIGN_X = 0; export const ARSENAL_X = 6;
// compat names (world.ts/cast.ts pola pabrik)
export const CELL_PINK: { x: [number, number]; z: [number, number]; h: number } = { x: [-2.6, 2.6], z: [-2.4, 2.4], h: 2.8 };
export const CELL_GREY: { x: [number, number]; z: [number, number]; h: number } = { x: [3.4, 8.6], z: [-2.4, 2.4], h: 2.8 };
export const TEST_ROOM: { x: [number, number]; z: [number, number]; h: number } = { x: [-10, -6], z: [-2.4, 2.4], h: 2.8 };
export const CORRIDOR: { x: [number, number]; z: [number, number]; h: number } = { x: [-10, 10], z: [2.4, 5.5], h: 7 };

// ---------------- story beats (frames at 30 fps, from segments.json) ----------------
export const RAKA_S1_W = 12;      // S1 hook "This man is not breathing..." mulai (0,40 dtk)
export const RAKA_S1_END = 118;   // S1 selesai (3,95 dtk)
export const RAKA_S3A_W = 315;    // S3 Raka-1 "Twenty-two minutes, Tommy..." mulai
export const RAKA_S3A_END = 384;
export const TOMMY_S3_W = 388;    // S3 Tommy "Impossible, Raka..." mulai
export const TOMMY_S3_END = 519;
export const RAKA_S3B_W = 523;    // S3 Raka-2 "Not his brain, Tommy..." mulai
export const RAKA_S3B_END = 629;
export const TOMMY_S5_W = 1092;   // S5 Tommy "So his body went into low-power mode?..." mulai
export const TOMMY_S5_END = 1155;
export const RAKA_S5_W = 1159;    // S5 Raka "Exactly, Tommy..." mulai
export const RAKA_S5_END = 1294;
export const TOMMY_S7_W = 1849;   // S8 Tommy "So the man who does not breathe... still swims?" mulai
export const TOMMY_S7_END = 1936;
export const RAKA_S7_W = 1941;    // S8 Raka "Two hundred and two metres, Tommy..." mulai
export const RAKA_S7_END = 2000;
export const UNLUCKILY_F = 1590;  // kata "Unluckily" (52,996 dtk) — flip + record scratch 52,60 dtk
export const MUSIC_STOP = 1509;   // musik berhenti total (50,30 dtk) — deadpan S7
export const CTA_W = 2004;        // "Subscribe," mulai (66,81 dtk)
export const SUBSCRIBE = 2004;
export const SHARE_LAST = 2165;   // kata terakhir "it." (72,11 dtk)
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
/** Tidak ada kilat di video ini — flash selalu 0 (aula indoor terang). */
export const flashAt = (_f: number): number => 0;
export const flashU = flashAt;
export const fogAt = (_f: number): number => 0;
export const gateOpenAt = (_f: number): number => 0;
export const flagDropAt = (_f: number): number => 0;
export const rainAt = (_f: number): number => 0;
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

// ---------------- Rhubarb lip-sync (ADOPSI RISET GITHUB) ----------------
/** Rhubarb Lip Sync 1.13.0 — WAV (voice-en-combined.mp3 -> 16kHz mono) ->
 *  JSON cue A-H/X (442 cue, durasi 72,14 dtk, voice-en/rhubarb-cues.json).
 *  Viseme -> openness (quantized 0 / 0,5 / 1 — stabilitas texture pool,
 *  sama seperti talkQ lama): X=0 (diam), B=0 (bibir rapat m/b/p), C/D/E/G=0,5,
 *  F=0 (gigi rapat s/z), H/A=1 (terbuka lebar).
 *  Sanity 11 Des 2026: window dialog ~90% non-X (mulut buka), jeda antar
 *  segmen 100% X (mulut tutup). talk() di cast.ts memakai ini — BUKAN sine
 *  4,2 Hz lagi. Narasi Miles tetap talk=0 (gated oleh rakaTalking/tommyTalking). */
export const RHUBARB_CUES: [number, number][] = [
  [0.5, 0],
  [0.58, 1],
  [0.71, 0.5],
  [0.85, 0],
  [1.06, 0.5],
  [1.74, 0],
  [1.82, 0.5],
  [2.17, 0],
  [2.31, 0.5],
  [2.38, 0],
  [2.46, 1],
  [2.83, 0],
  [2.9, 0.5],
  [3.53, 0],
  [3.62, 1],
  [4.45, 0],
  [4.66, 0.5],
  [5.02, 0],
  [5.21, 1],
  [5.35, 0.5],
  [5.9, 0],
  [6.11, 0.5],
  [6.46, 0],
  [6.6, 0.5],
  [6.81, 0],
  [7.02, 0.5],
  [7.23, 0],
  [7.3, 0.5],
  [7.58, 0],
  [7.66, 1],
  [8.62, 0],
  [8.7, 1],
  [8.76, 0.5],
  [9.3, 0],
  [9.44, 0.5],
  [9.52, 1],
  [9.66, 0.5],
  [9.87, 0],
  [9.94, 0.5],
  [10.08, 0],
  [10.22, 0.5],
  [10.84, 0],
  [10.92, 1],
  [11.16, 0],
  [11.37, 0.5],
  [11.98, 0],
  [12.14, 0.5],
  [12.28, 0],
  [12.42, 0.5],
  [13.04, 0],
  [13.12, 1],
  [13.24, 0.5],
  [13.31, 0],
  [13.39, 1],
  [13.57, 0],
  [14.08, 0.5],
  [14.16, 0],
  [14.25, 1],
  [14.54, 0],
  [14.61, 0.5],
  [14.7, 1],
  [14.76, 0],
  [15.1, 0.5],
  [15.17, 0],
  [15.45, 0.5],
  [15.53, 1],
  [16.48, 0],
  [16.58, 0.5],
  [16.65, 0],
  [16.73, 1],
  [16.93, 0],
  [17.07, 0.5],
  [17.59, 0],
  [17.66, 0.5],
  [17.79, 1],
  [17.85, 0],
  [17.9, 0.5],
  [18.64, 0],
  [18.78, 0.5],
  [19.06, 0],
  [19.13, 0.5],
  [19.41, 0],
  [19.48, 0.5],
  [19.55, 0],
  [19.63, 1],
  [19.84, 0],
  [19.92, 1],
  [21.69, 0],
  [22.23, 0.5],
  [22.34, 0],
  [22.62, 0.5],
  [22.97, 0],
  [23.05, 1],
  [23.45, 0],
  [23.53, 1],
  [23.81, 0],
  [23.88, 0.5],
  [24.02, 0],
  [24.44, 0.5],
  [24.65, 0],
  [24.93, 0.5],
  [25.01, 1],
  [25.52, 0],
  [25.75, 0.5],
  [26.52, 0],
  [26.6, 1],
  [26.73, 0],
  [26.89, 1],
  [26.96, 0.5],
  [27.17, 0],
  [27.31, 0.5],
  [27.58, 0],
  [27.68, 0.5],
  [28.01, 0],
  [28.09, 1],
  [28.29, 0],
  [28.43, 0.5],
  [28.52, 1],
  [28.94, 0],
  [29.18, 0.5],
  [29.46, 0],
  [29.53, 0.5],
  [30.22, 0],
  [30.27, 0.5],
  [30.66, 0],
  [30.74, 1],
  [31.1, 0],
  [31.24, 0.5],
  [31.31, 0],
  [31.45, 0.5],
  [31.52, 0],
  [31.66, 0.5],
  [31.73, 0],
  [31.8, 0.5],
  [31.87, 0],
  [31.94, 0.5],
  [32.01, 1],
  [32.32, 0],
  [32.44, 1],
  [32.55, 0.5],
  [32.76, 0],
  [33.04, 0.5],
  [33.11, 0],
  [33.21, 1],
  [33.64, 0],
  [33.73, 1],
  [33.78, 0],
  [33.82, 0.5],
  [34.34, 0],
  [34.42, 1],
  [34.98, 0],
  [35.05, 0.5],
  [35.12, 0],
  [35.19, 0.5],
  [35.28, 1],
  [35.61, 0],
  [35.82, 0.5],
  [35.9, 1],
  [35.99, 0.5],
  [36.52, 0],
  [36.66, 0.5],
  [36.84, 0],
  [36.92, 1],
  [36.97, 0.5],
  [37.43, 0],
  [37.5, 0.5],
  [37.58, 1],
  [38.09, 0.5],
  [38.24, 1],
  [38.4, 0.5],
  [38.85, 0],
  [38.92, 0.5],
  [39.06, 0],
  [39.13, 0.5],
  [39.4, 0],
  [39.47, 1],
  [39.53, 0.5],
  [39.84, 0],
  [39.98, 0.5],
  [40.05, 0],
  [40.26, 0.5],
  [40.33, 0],
  [40.4, 0.5],
  [40.49, 1],
  [41.32, 0],
  [41.46, 0.5],
  [41.53, 0],
  [41.6, 0.5],
  [41.74, 0],
  [41.86, 1],
  [42.83, 0],
  [42.97, 0.5],
  [43.66, 0],
  [43.73, 0.5],
  [44.8, 0],
  [44.87, 0.5],
  [45.01, 0],
  [45.18, 0.5],
  [45.25, 0],
  [45.31, 0.5],
  [45.38, 0],
  [45.52, 0.5],
  [45.6, 1],
  [45.79, 0],
  [45.86, 0.5],
  [46.14, 0],
  [46.2, 1],
  [46.3, 0],
  [46.58, 0.5],
  [46.93, 0],
  [47.04, 1],
  [47.08, 0],
  [47.16, 1],
  [47.23, 0.5],
  [47.51, 0],
  [47.59, 1],
  [48.78, 0],
  [48.92, 0.5],
  [49.06, 0],
  [49.14, 1],
  [49.29, 0],
  [49.69, 0.5],
  [49.76, 0],
  [49.97, 0.5],
  [50.81, 0],
  [50.95, 0.5],
  [51.02, 0],
  [51.3, 0.5],
  [51.37, 0],
  [51.65, 0.5],
  [52.07, 0],
  [52.56, 0.5],
  [53.15, 0],
  [53.22, 0.5],
  [53.29, 1],
  [53.43, 0.5],
  [55.67, 0],
  [55.81, 0.5],
  [56.16, 0],
  [56.3, 1],
  [57.17, 0],
  [57.24, 0.5],
  [58.23, 0],
  [58.28, 0.5],
  [58.36, 1],
  [58.43, 0.5],
  [58.85, 0],
  [58.92, 0.5],
  [59.44, 0],
  [59.51, 0.5],
  [59.79, 0],
  [59.86, 0.5],
  [60.28, 0],
  [60.37, 1],
  [60.43, 0],
  [60.56, 0.5],
  [60.63, 0],
  [60.7, 0.5],
  [61.12, 0],
  [61.21, 1],
  [61.26, 0],
  [61.31, 0.5],
  [61.71, 0],
  [61.78, 0.5],
  [62.16, 0],
  [62.24, 1],
  [62.38, 0.5],
  [62.59, 0],
  [62.8, 0.5],
  [62.94, 0],
  [63.07, 1],
  [63.18, 0],
  [63.25, 0.5],
  [64.27, 0],
  [64.41, 1],
  [64.77, 0],
  [64.85, 1],
  [65.28, 0],
  [65.36, 1],
  [65.61, 0],
  [65.82, 0.5],
  [66.0, 0],
  [66.17, 0.5],
  [66.45, 0],
  [66.52, 0.5],
  [67.1, 0],
  [67.17, 0.5],
  [67.31, 1],
  [67.73, 0.5],
  [68.03, 0],
  [68.4, 0.5],
  [68.54, 0],
  [68.83, 0.5],
  [68.88, 1],
  [69.19, 0.5],
  [69.26, 0],
  [69.66, 0.5],
  [69.87, 0],
  [69.94, 0.5],
  [70.15, 0],
  [70.23, 1],
  [70.69, 0],
  [70.76, 0.5],
  [71.01, 0],
  [71.11, 1],
  [71.58, 0],
  [71.72, 0.5],
  [71.86, 0],
  [71.98, 1],
  [72.14, 0]
];
/** openness mulut dari cue Rhubarb pada frame f (0 / 0,5 / 1). */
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
export const tommyTalking = (f: number): boolean => TALK_WINDOWS_TOMMY.some(([a, b]) => f >= a && f < b);
export const schaussTalking = (_f: number): boolean => false; // Judge TIDAK bicara
export const franklinTalking = schaussTalking;
export const kaptenTalking = (_f: number): boolean => false;
export const carverTalking = schaussTalking;
/** plain fade-out (S8 tail f2133-2165). */
export const fadeAt = (f: number): number => {
  if (f < 2133) return 0;
  if (f >= TOTAL) return 1;
  return smooth((f - 2133) / 32);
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
/** Raka MENGAPUNG horizontal (roll kartu 2.98D): S1+S2 di kolam (roll +90°,
 *  y -1,0, kepala ke barat), S4 tenggelam (f805-860: roll 0->-90°, y 0->-1,0,
 *  kepala ke timur), S6 di tangki hiu (roll +90°, y 0,9), S7 renang 202 m
 *  (f1690-1842: roll -90°, y -0,55 + goyang kayuh, kepala ke timur). */
export const floatAt = (f: number): { active: boolean; roll: number; y: number } => {
  if (f < 310) return { active: true, roll: Math.PI / 2, y: -1.0 };
  if (f >= 800 && f < 861) {
    // tenggelam selesai f839 (21 f hold sebelum cut f860 — validator scenes.json:
    // key animasi >=0,7 dtk dari cut).
    const u = smooth((f - 800) / 39);
    return { active: true, roll: -u * Math.PI / 2, y: -u * 1.0 };
  }
  if (f >= 1301 && f < 1502) return { active: true, roll: Math.PI / 2, y: 0.9 };
  // STILL GATE f1750: renang di y -1,0 terlalu dalam — tubuh kabur lewat
  // permukaan. Sekarang y -0,55 (0,3 m di bawah permukaan) = terlihat jelas.
  if (f >= 1690 && f < 1843) return { active: true, roll: -Math.PI / 2, y: -0.55 + 0.05 * Math.sin(f * 0.35) };
  return { active: false, roll: 0, y: 0 };
};
/** Gelembung naik di sekitar kepala Raka S1 (f0-118): 0..1 naik lalu ulang. */
export const bubbleAt = (f: number, i: number): number => {
  if (f >= 119) return -1;
  return ((f * 0.012 + i * 0.13) % 1);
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
/** RAKA: S1+S2 mengapung di kolam (kaki x 2,0) | S3 debat di dek selatan |
 *  S4 duduk di bangku oksigen -> jalan ke tepi -> tenggelam | S5 di meja
 *  anatomi | S6 mengapung di tangki hiu | S7a di dek utara (papan skor) |
 *  S7b renang 202 m (x -5 -> +5) | S8 duo di dek selatan. */
const RAKA_KEYS: Key[] = [
  { f: 0, p: [0.0, 0, 0] }, { f: 310, p: [0.0, 0, 0] },
  { f: 315, p: [0.7, 0, 3.4] }, { f: 629, p: [0.7, 0, 3.4] },
  { f: 637, p: [-8.5, 0.45, 2.0] }, { f: 760, p: [-8.5, 0.45, 2.0] },
  { f: 800, p: [-5.8, 0, 1.2] }, { f: 815, p: [-5.0, 0, 0.5] }, { f: 860, p: [-5.0, 0, 0.5] },
  { f: 867, p: [7.8, 0, 1.8] }, { f: 1294, p: [7.8, 0, 1.8] },
  { f: 1301, p: [-9.8, 0, -3.0] }, { f: 1501, p: [-9.8, 0, -3.0] },
  { f: 1509, p: [1.2, 0, -4.2] }, { f: 1685, p: [1.2, 0, -4.2] },
  { f: 1700, p: [-5.0, 0, 0] }, { f: 1842, p: [5.0, 0, 0] },
  { f: 1849, p: [0.7, 0, 3.4] }, { f: 2165, p: [0.7, 0, 3.4] },
];
export const rakaAt = (f: number): V3 => lerpKeys(RAKA_KEYS)(f);
const TOMMY_KEYS: Key[] = [
  { f: 0, p: [1.8, 0, 3.6] }, { f: 308, p: [1.8, 0, 3.6] },
  { f: 315, p: [-0.7, 0, 3.4] }, { f: 629, p: [-0.7, 0, 3.4] },
  { f: 637, p: [-7.6, 0, 2.6] }, { f: 860, p: [-7.6, 0, 2.6] },
  { f: 867, p: [9.2, 0, 1.8] }, { f: 1294, p: [9.2, 0, 1.8] },
  { f: 1301, p: [-7.0, 0, 0.5] }, { f: 1501, p: [-7.0, 0, 0.5] },
  { f: 1509, p: [-1.2, 0, -4.2] }, { f: 1842, p: [-1.2, 0, -4.2] },
  { f: 1849, p: [-0.7, 0, 3.4] }, { f: 2165, p: [-0.7, 0, 3.4] },
];
export const tommyAt = (f: number): V3 => lerpKeys(TOMMY_KEYS)(f);
const SCHAUSS_KEYS: Key[] = [
  { f: 0, p: [-1.2, 0, -3.6] },
  { f: 2165, p: [-1.2, 0, -3.6] },
];
export const schaussAt = (f: number): V3 => lerpKeys(SCHAUSS_KEYS)(f);
export const carverAt = schaussAt;
export const franklinAt = schaussAt;
export const kaptenAt = (_f: number): V3 => [1.8, 0, 3.6];
export const walkXAt = (f: number): number => rakaAt(f)[0];

/** HIU 3D (tangki Kattegat, S6): 3 hiu berenang elips di dalam tangki
 *  (pusat -11, -3), radius x 1,4 / z 0,9, kecepatan beda per hiu. */
export const sharkAt = (i: number, f: number): { x: number; y: number; z: number; yaw: number } => {
  const speed = 0.011 + i * 0.002;
  const a = f * speed + i * 2.1;
  // STILL GATE v3-f1400: elips 1,4x0,9 menaruh hiu 4,8 m dari kamera — 2,5 m
  // panjangnya memenuhi frame dan menutupi Raka. Elips 0,9x0,6: hiu dekat Raka.
  const x = -11 + Math.cos(a) * 0.9;
  const z = -3 + Math.sin(a) * 0.6;
  const y = 0.7 + 0.25 * Math.sin(f * 0.02 + i * 1.7);
  const yaw = Math.atan2(-0.9 * Math.sin(a), 0.6 * Math.cos(a));
  return { x, y, z, yaw };
};
/** ANJING LAUT 3D (tangki timur, S5): berbaring di batu, kepala mengangguk
 *  pelan + ekor bergoyang. */
export const sealAt = (f: number): { headX: number; tailZ: number } => ({
  headX: 0.08 * Math.sin(f * 0.06),
  tailZ: 0.12 * Math.sin(f * 0.11 + 1),
});
/** WOMBAT compat (tidak dipakai di video ini — kolam, bukan semak). */
export const wombatAt = (_f: number): V3 => [0, 0, 0];
export const wombatYawAt = (_f: number): number => 0;

// ---------------- expressions per shot ----------------
export const rakaExpr = (f: number): string =>
  f < 310 ? "smile_closed" : f < 629 ? "stern" : f < 860 ? "neutral"
  : f < 1294 ? "stern" : f < 1501 ? "smile_closed" : f < 1842 ? "neutral"
  : f < 2000 ? "grin" : "neutral";
export const tommyExpr = (f: number): string =>
  f < 315 ? "neutral" : f < 629 ? "stern" : f < 860 ? "neutral"
  : f < 1092 ? "neutral" : f < 1294 ? "shock" : f < 1501 ? "neutral"
  : f < 1842 ? "stern" : f < 1936 ? "grin" : "neutral";
export const schaussExpr = (f: number): string => "neutral";
export const carverExpr = schaussExpr;
export const franklinExpr = schaussExpr;
export const kaptenExpr = (f: number): string => "stern";

// ---------------- props ----------------
/** Stopwatch 3D di tangan Tommy (S2 wide, S3 debat, S7a papan skor). */
export const stopwatchAt = (f: number): { visible: boolean } => ({
  visible: (f >= 126 && f < 310) || (f >= 315 && f < 630) || (f >= 1509 && f < 1686),
});
/** Masker oksigen di wajah Raka (S4, saat bernapas oksigen murni di bangku). */
export const maskAt = (f: number): { visible: boolean } => ({ visible: f >= 637 && f < 761 });
/** Monofin 3D di kaki Raka saat renang 202 m (S7b). */
export const monofinAt = (f: number): { visible: boolean } => ({ visible: f >= 1690 && f < 1843 });
/** Papan skor B "22:22" (muncul saat "Unluckily", f1590+); papan A "22:00"
 *  terlihat sebelumnya. */
export const boardBAt = (f: number): { visible: boolean } => ({ visible: f >= UNLUCKILY_F });
/** Gelembung S1 terlihat hanya selama hook bawah air. */
export const bubblesAt = (f: number): { visible: boolean } => ({ visible: f < 119 });
/** Sinar cahaya dari permukaan air (S1 saja). */
export const raysAt = (f: number): { visible: boolean } => ({ visible: f < 119 });
// compat (pola pabrik — tidak dipakai di video ini)
export const cubeInHandAt = (_f: number): { visible: boolean; inHand: boolean } => ({ visible: false, inHand: false });
export const gutModelAt = (_f: number): { visible: boolean } => ({ visible: false });
export const gutCubeAt = (_f: number): number => 0;
export const cubeDropAt = (_f: number): number => 0;
export const ringAt = (_f: number): { visible: boolean } => ({ visible: false });
export const notebookAt = (_f: number): { visible: boolean } => ({ visible: false });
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

// ---------------- crowd (penonton kolam di dek) ----------------
export const crowdPos = (i: number): [number, number] => {
  const xs = [-5, -3, -1.5, 3, 4.5, 6, -6.5, 7.5];
  const zs = [4.8, 5.2, 4.6, 5.0, 4.7, 5.3, 5.0, 4.8];
  return [xs[i % xs.length], zs[i % zs.length]];
};
export const porchPos = (i: number): [number, number] => crowdPos(i);
/** Penonton di DEK SELATAN kolam (z 4,6..5,3) — jauh dari jalur renang
 *  S7b (z 0) dan tidak di garis pandang S3 (duo di z 3,4, kamera di selatan). */
export const DECK_CREW: [number, number][] = [
  [-5, 4.8], [-3, 5.2], [-1.5, 4.6], [3, 5.0], [4.5, 4.7], [6, 5.3],
  [-6.5, 5.0], [7.5, 4.8],
];
export const PIER_CREW: [number, number][] = [
  [-5, 4.8], [-3, 5.2], [3, 5.0], [4.5, 4.7],
];
export const CROWD: [number, number][] = DECK_CREW;
/** Dek utara: juri kedua + penyelam Jerman (Tom Sietas) + 2 ofisial. */
export const CELL_CREW: [number, number][] = [
  [1.2, -3.6], [3.0, -4.0], [-3.0, -3.8], [5.0, -4.2],
];

// ---------------- camera shake / rest ----------------
/** Camera shake: 0 kecuali saat "Unluckily" (f1590) — guncang kecil lalu
 *  decay 14 f (rekor hilang dalam sebulan). */
export const shakeAt = (f: number): number => {
  const d = f - UNLUCKILY_F;
  if (d < 0 || d > 14) return 0;
  return (1 - d / 14) * 0.5;
};
/** Onetake float envelope: 1 normal, smoothstep ke 0 dalam 12 f sebelum rest,
 *  0 selama rest (kamera DIAM TOTAL f2133-2165). */
export const floatEnv = (f: number): number => {
  if (f >= REST.a) return 0;
  if (f >= REST.a - 12) {
    const u = (f - (REST.a - 12)) / 12;
    return 1 - (u * u * (3 - 2 * u));
  }
  return 1;
};
/** Rest benar (Onetake): S8 kamera DIAM TOTAL f2133-2165 (32 f, ~1 dtk),
 *  push-in selesai f2133, lalu hold diam + fade-out. */
export const REST = { a: 2133, b: 2165 };

// ---------------- SHOTS ----------------
export type ShotDef = {
  n: number; a: number; b: number; light: "day" | "calm" | "silver" | "golden";
  crowd?: "hook" | "ship" | "debate" | "pond" | "pour" | "macro" | "calm" | "lifeboat" | "callback" | "cta";
  onetake?: { carry: string; inFrame: string; concept: string };
  sunDiscAz?: number; sunDiscEl?: number;
};
export const SHOTS: ShotDef[] = [
  { n: 1, a: 0, b: 118, light: "day", crowd: "hook",
    onetake: { carry: "Napas Raka yang ditahan + jam kolam 22:00 — hook besar jadi jangkar tiap shot berikut",
      inFrame: "Raka mengapung horizontal 85% lebar frame, wajah tenang + kacamata renang, jam 22:00 di dinding, gelembung naik",
      concept: "Pria ini tidak bernapas — dan tidak akan bernapas selama 22 menit" } },
  { n: 2, a: 126, b: 308, light: "day", crowd: "ship",
    onetake: { carry: "Kolam + Raka mengapung + Tommy stopwatch + juri + papan skor",
      inFrame: "Wide aula kolam: Raka di air, Tommy di dek dengan stopwatch, juri di meja, papan 22:00",
      concept: "Dari satu pria di air ke seluruh aula London 2012: rekor dunia sedang dibuat" } },
  { n: 3, a: 315, b: 629, light: "day", crowd: "debate",
    onetake: { carry: "Raka + Tommy (duo) + stopwatch",
      inFrame: "Raka vs Tommy berhadapan di tepi kolam, kolam + papan skor di belakang",
      concept: "Dua kepala beradu di tepi kolam: mustahil lawan 30 detak per menit?" } },
  { n: 4, a: 637, b: 860, light: "day", crowd: "pour",
    onetake: { carry: "Tabung oksigen -> masker -> Raka tenggelam ke air dingin",
      inFrame: "Tabung oksigen hijau + masker di wajah Raka + bangku, lalu Raka tenggelam perlahan",
      concept: "Rahasia pertama: 19,5 menit oksigen murni, lalu tenggelam ke air minus satu" } },
  { n: 5, a: 867, b: 1294, light: "day", crowd: "macro",
    onetake: { carry: "Model jantung + limpa (tangki cadangan) -> anjing laut",
      inFrame: "Jantung merah + limpa ungu di meja anatomi + ponsel 1% + anjing laut di tangki",
      concept: "Sedalam tubuh: jantung melambat, limpa memeras oksigen, seperti anjing laut" } },
  { n: 6, a: 1301, b: 1501, light: "day", crowd: "debate",
    onetake: { carry: "Raka + 3 hiu di tangki kaca Kattegat 2010",
      inFrame: "Raka mengapung di tangki kaca, 3 hiu berenang mengelilingi, Tommy menonton dari luar",
      concept: "Dua tahun sebelumnya: 20 menit 10 detik di tangki penuh hiu" } },
  { n: 7, a: 1509, b: 1842, light: "day", crowd: "calm",
    onetake: { carry: "Papan skor 22:00 -> 22:22 (Unluckily) -> renang 202 m La Paz 2020",
      inFrame: "Papan skor + duo di dek utara + penyelam Jerman, lalu tracking renang monofin sepanjang kolam",
      concept: "Luckily / Unluckily: rekor hilang dalam sebulan — lalu kembali berenang 202 meter" } },
  { n: 8, a: 1849, b: 2165, light: "day", crowd: "cta",
    onetake: { carry: "Duo (wajah) — callback + CTA, lalu kamera diam + fade",
      inFrame: "Kedua wajah + senyum Raka + kolam di belakang, lalu diam",
      concept: "Pria yang tidak bernapas... masih berenang. Subscribe, like, and share" } },
];
export const XFADE: Record<number, number> = {};
export const shotAt = (f: number): number => {
  for (let i = SHOTS.length - 1; i >= 0; i--) if (f >= SHOTS[i].a) return SHOTS[i].n;
  return 1;
};
/** Cahaya per frame: aula terang ("day") — dingin ("silver") setelah
 *  "Unluckily" f1590 sampai S8 (f1849), lalu kembali terang. */
export const lightAt = (f: number): "day" | "calm" | "silver" | "golden" => {
  if (f >= UNLUCKILY_F && f < 1849) return "silver";
  return "day";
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
export const CAMERA_CONCEPT = "Satu kamera terus mengikuti satu napas — dari bawah air, ke tepi kolam, masuk ke dalam tubuh, kembali ke air.";

// ---------------- camera (Onetake: satu kamera terus per scene, carry tiap batas) ----------------
// Kurva (t80): follow sineInOut, whip expoInOut, snap expoOut (t80 0,23),
// settle spring. Chase 0,1 dtk (lookAhead 0,1 di tracking). Satu rest
// benar f2133-2165. Variasi panjang shot: terpendek S1 118 f, terpanjang
// S7 333 f.
/** S1 HOOK — bawah air di dalam kolam: Raka mengapung (kaki x 0, kepala
 *  ke selatan, +z), kamera di ujung timur kolam (x 5,6, y -1,0) menatap ke
 *  barat ke pusat tubuh Raka (0, -1,0, 1,05), fov 52, creep pelan.
 *  Jarak ~5,7 m -> Raka 2,1 m = ~68% lebar frame (hook besar, kepala utuh). */
// STILL GATE f60 (11 Des): Raka hanya ~40% lebar frame (target 60-70%) —
// kamera 5,6 m TERLALU JAUH (panjang efektif karakter di render ~1,1 m,
// bukan 2,1 m seperti model audit). Sekarang 3,4 m -> ~65%. Look naik ke
// -0,75 agar permukaan air (y -0,25) masuk frame atas = rasa "di bawah air".
export const S1_CU_POS: V3 = [3.4, -1.0, 0.2];
export const S1_CU_POS_END: V3 = [3.2, -1.0, 0.1];
// STILL GATE v2-f60: look z 1,05 membidik kepala — kaki + jam 22:00 terpotong
// tepi kanan. Sekarang z 0,55 (pusat tubuh): kepala 20%, kaki 80% frame.
export const S1_CU_LOOK: V3 = [0.0, -0.75, 0.55];
// S2: wide aula kolam dari tenggara atas (push-in pelan).
export const S2_WIDE = pushIn3d([0, 0, 0], 8.5, 7.0, 6.0, { azDeg: 35, elevDeg: 22, lookY: 0.4, fov: 50 });
// S3: orbit two-shot debat, radius 2,9, busur 14° (az -7 -> +7).
export const S3_CAM = orbit3d([0, 0, 3.35], 2.9, 1.9, 14, 10.5, { startAzDeg: -7, lookY: 1.1, fov: 55 });
// S4: dua fase — bangku oksigen lalu tepi kolam saat Raka tenggelam.
export const S4_BENCH = { pos: [-5.2, 1.9, 5.2] as V3, look: [-8.5, 1.0, 2.0] as V3, fov: 48 };
export const S4_POOL = { pos: [-2.8, 1.5, 3.6] as V3, look: [-5.0, -0.3, 0.5] as V3, fov: 48 };
// S5: push-in ke meja anatomi (jantung + limpa + ponsel).
// AUDIT 11 Des: kamera az -35 menaruh Tommy 34 derajat di luar sumbu (di luar
// frame). Sekarang dari selatan lurus (az 0), jarak 5,2->4,0 m: duo (1,4 m)
// terpisah ~18 derajat (muat 26 derajat horizontal 9:16), jantung di tengah celah duo.
export const S5_CAM = pushIn3d([8.5, 0, 1.2], 5.2, 4.0, 14.0, { azDeg: 0, elevDeg: 12, lookY: 1.0, fov: 46 });
// S6: push-in ke tangki hiu kaca dari timur.
// STILL GATE v2-f1400: Tommy di (-9,7, -0,2) menutupi Raka (sumbu pandang).
// Tommy kembali keluar frame; kamera kembali d 5,2->3,8 (Raka + hiu lebih besar).
// (Audit 11 Des sempat memindahkan Tommy ke foreground — keputusan itu SALAH,
// karena audit hanya cek "di frame", bukan oklusi. Oklusi = cek mata di still gate.)
export const S6_CAM = pushIn3d([-11, 0, -3.0], 5.2, 3.8, 6.7, { azDeg: 25, elevDeg: 8, lookY: 0.9, fov: 46 });
// S7: dua fase — papan skor (board) lalu whip ke tracking renang 202 m.
// AUDIT 11 Des (2x): focus dist 12,04 m lalu 13,04 m — z 3,0/4,0 SALAH ARAH
// (papan di z -9: kamera harus MENDEKAT, bukan menjauh). z 2,0 -> dist 11,05 m.
export const S7_BOARD = { pos: [0, 1.8, 2.0] as V3, look: [0, 2.8, -9.0] as V3, fov: 50 };
// S8: push-in lambat medium -> CU dua wajah di dek selatan.
// AUDIT 11 Des: S8 az 0 sama dengan S5/S7 (sudut pandang menumpuk).
// Sekarang az 15 derajat: duo dari kanan-depan, beda nyata dari S5/S7.
export const S8_CAM = pushIn3d([0, 0, 3.35], 5.0, 3.2, 10.5, { azDeg: 15, elevDeg: 8, lookY: 1.1, fov: 50 });

export const S1_CAM = toCamFn((u: number) => {
  const g = smooth(u);
  return {
    pos: [S1_CU_POS[0] + (S1_CU_POS_END[0] - S1_CU_POS[0]) * g, S1_CU_POS[1], S1_CU_POS[2] + (S1_CU_POS_END[2] - S1_CU_POS[2]) * g] as V3,
    look: S1_CU_LOOK, fov: 52,
  };
}, 0, 118);
export const S2_CAM = toCamFn((u: number) => S2_WIDE(u), 126, 182);
export const S4_CAM = toCamFn((u: number) => {
  // AUDIT 11 Des: transisi dulu di u 0,45 membuat Raka keluar frame saat
  // masih duduk di bangku (f737-760). Sekarang: tahan bangku sampai u 0,55
  // (f760, Raka mulai jalan), lerp ke tepi kolam u 0,55-0,80 (f760-815).
  const g = u < 0.55 ? 0 : u > 0.8 ? 1 : smooth((u - 0.55) / 0.25);
  const a = S4_BENCH, b = S4_POOL;
  return {
    pos: [a.pos[0] + (b.pos[0] - a.pos[0]) * g, a.pos[1] + (b.pos[1] - a.pos[1]) * g, a.pos[2] + (b.pos[2] - a.pos[2]) * g] as V3,
    look: [a.look[0] + (b.look[0] - a.look[0]) * g, a.look[1] + (b.look[1] - a.look[1]) * g, a.look[2] + (b.look[2] - a.look[2]) * g] as V3,
    fov: a.fov + (b.fov - a.fov) * g,
  };
}, 637, 223);
export const S5_CAM_FN = toCamFn((u: number) => S5_CAM(u), 867, 427);
export const S7_CAM = toCamFn((u: number) => {
  // u 0-0.45: papan skor; 0.45-0.60: whip expo ke tracking; 0.60-1: tracking renang.
  if (u < 0.45) {
    const g = smooth(u / 0.45);
    return {
      pos: [S7_BOARD.pos[0], S7_BOARD.pos[1] + g * 0.3, S7_BOARD.pos[2]] as V3,
      look: S7_BOARD.look, fov: 50,
    };
  }
  if (u < 0.6) {
    const g = expoInOut((u - 0.45) / 0.15);
    const rx = -5 + 10 * 0; // awal renang x -5
    const a = { pos: [0, 2.1, 2.0] as V3, look: [0, 2.8, -9.0] as V3, fov: 50 };
    // STILL GATE f1750: tracking lama mengikuti KAKI (rx) — kepala 2,1 m di
    // depan kaki keluar frame kanan. Sekarang ikuti PUSAT tubuh (rx + 1,05);
    // whip berakhir di titik tracking baru agar tidak ada lompatan.
    const b = { pos: [rx + 1.05, 0.9, 4.5] as V3, look: [rx + 1.55, -0.7, 0] as V3, fov: 48 };
    return {
      pos: [a.pos[0] + (b.pos[0] - a.pos[0]) * g, a.pos[1] + (b.pos[1] - a.pos[1]) * g, a.pos[2] + (b.pos[2] - a.pos[2]) * g] as V3,
      look: [a.look[0] + (b.look[0] - a.look[0]) * g, a.look[1] + (b.look[1] - a.look[1]) * g, a.look[2] + (b.look[2] - a.look[2]) * g] as V3,
      fov: a.fov + (b.fov - a.fov) * g,
    };
  }
  const g = smooth((u - 0.6) / 0.4);
  const rx = -5 + 10 * g;
  return { pos: [rx + 1.05, 0.9, 4.5] as V3, look: [rx + 1.55, -0.7, 0] as V3, fov: 48 };
}, 1509, 333);
export const S8_CAM_FN = toCamFn((u: number) => S8_CAM(u), 1849, 316);
export const CAMS: { a: number; b: number; cam: (f: number) => { pos: V3; look: V3; fov: number } }[] = [
  { a: 0, b: 118, cam: S1_CAM },
  { a: 126, b: 308, cam: S2_CAM },
  { a: 315, b: 629, cam: toCamFn(S3_CAM, 315, 314) },
  { a: 637, b: 860, cam: S4_CAM },
  { a: 867, b: 1294, cam: S5_CAM_FN },
  { a: 1301, b: 1501, cam: toCamFn(S6_CAM, 1301, 200) },
  { a: 1509, b: 1842, cam: S7_CAM },
  { a: 1849, b: 2165, cam: S8_CAM_FN },
];
export const camAt = (f: number): { pos: V3; look: V3; fov: number } => {
  for (const c of CAMS) if (f >= c.a && f <= c.b) return c.cam(f);
  // di sela shot (gap 7-8 f): tahan kamera shot sebelumnya
  for (let i = CAMS.length - 1; i >= 0; i--) if (f > CAMS[i].b) return CAMS[i].cam(CAMS[i].b);
  return CAMS[0].cam(0);
};
export const keyEnd = (f: number): { pos: V3; look: V3; fov: number } => camAt(f);
export const SHAKES: Record<number, number> = { 7: UNLUCKILY_F };
export const ANGLE_PLAN: { shot: number; angle: string; move: string; curve: string; target: V3; start: V3; end: V3; fov: number; inFrame: string; carry: string; concept: string }[] = [
  { shot: 1, angle: "low", move: "underwater close-up ditahan (slow push-in, tanpa reveal)", curve: "sineInOut, creep 8% sepanjang shot", target: [0.0, -0.75, 0.55], start: [3.4, -1.0, 0.2], end: [3.2, -1.0, 0.1], fov: 52, inFrame: "Raka mengapung horizontal ~68% lebar frame, wajah tenang + kacamata renang, gelembung naik, air biru", carry: "Napas Raka yang ditahan + jam kolam 22:00 — hook besar jadi jangkar tiap shot berikut", concept: "Pria ini tidak bernapas — dan tidak akan bernapas selama 22 menit" },
  { shot: 2, angle: "high", move: "wide aula kolam lalu push-in pelan", curve: "sineInOut", target: [0, 0.4, 0], start: [4.5, 3.6, 6.5], end: [3.7, 3.0, 5.3], fov: 50, inFrame: "Wide aula: Raka di air, Tommy stopwatch di dek, juri di meja, papan 22:00", carry: "Kolam + Raka mengapung + Tommy stopwatch + juri + papan skor", concept: "Dari satu pria di air ke seluruh aula London 2012: rekor dunia sedang dibuat" },
  { shot: 3, angle: "eye", move: "orbit 14° di tepi kolam", curve: "sineInOut", target: [0, 1.1, 3.35], start: [-0.45, 1.9, 6.24], end: [0.25, 1.9, 6.24], fov: 55, inFrame: "Raka + Tommy two-shot medium (duo 75% lebar frame), kolam + papan skor di belakang", carry: "Raka + Tommy (duo) + stopwatch", concept: "Dua kepala beradu di tepi kolam: mustahil lawan 30 detak per menit?" },
  { shot: 4, angle: "eye", move: "dua fase: bangku oksigen lalu tepi kolam saat Raka tenggelam", curve: "sineInOut dua fase", target: [-8.5, 1.0, 2.0], start: [-5.2, 1.9, 5.2], end: [-2.8, 1.5, 3.6], fov: 48, inFrame: "Tabung oksigen + masker di wajah Raka + bangku, lalu Raka tenggelam perlahan ke air dingin", carry: "Tabung oksigen -> masker -> Raka tenggelam ke air dingin", concept: "Rahasia pertama: 19,5 menit oksigen murni, lalu tenggelam ke air minus satu" },
  { shot: 5, angle: "eye", move: "push-in ke meja anatomi (jantung + limpa + ponsel)", curve: "sineInOut", target: [8.5, 1.0, 1.2], start: [8.5, 2.08, 6.29], end: [8.5, 1.83, 5.11], fov: 46, inFrame: "Jantung merah + limpa ungu + ponsel 1% di meja + anjing laut di tangki belakang", carry: "Model jantung + limpa (tangki cadangan) -> anjing laut", concept: "Sedalam tubuh: jantung melambat, limpa memeras oksigen, seperti anjing laut" },
  { shot: 6, angle: "eye", move: "push-in ke tangki hiu kaca (medium -> CU Raka + hiu)", curve: "sineInOut", target: [-11, 0.9, -3.0], start: [-8.8, 1.6, 1.7], end: [-9.4, 1.4, 1.1], fov: 46, inFrame: "Raka mengapung di tangki kaca, 3 hiu berenang mengelilingi, Tommy menonton dari luar", carry: "Raka + 3 hiu di tangki kaca Kattegat 2010", concept: "Dua tahun sebelumnya: 20 menit 10 detik di tangki penuh hiu" },
  { shot: 7, angle: "eye", move: "papan skor lalu whip ke tracking renang 202 m", curve: "sineInOut + expoInOut (whip) + sineInOut", target: [0, 2.8, -9.0], start: [0, 1.8, 2.0], end: [6.05, 0.9, 4.5], fov: 48, inFrame: "Papan skor 22:00 -> 22:22 + duo di dek utara + penyelam Jerman, lalu tracking renang monofin sepanjang kolam", carry: "Papan skor 22:00 -> 22:22 (Unluckily) -> renang 202 m La Paz 2020", concept: "Luckily / Unluckily: rekor hilang dalam sebulan — lalu kembali berenang 202 meter" },
  { shot: 8, angle: "eye", move: "push-in lambat di dek selatan (medium -> CU dua wajah) + REST DIAM f2133-2165", curve: "sineInOut, lalu NOL (rest)", target: [0, 1.1, 3.35], start: [0, 1.8, 8.3], end: [0, 1.6, 6.6], fov: 50, inFrame: "Kedua wajah + senyum Raka + kolam di belakang, lalu diam + fade", carry: "Duo (wajah) — callback + CTA, lalu kamera diam + fade", concept: "Pria yang tidak bernapas... masih berenang. Subscribe, like, and share" },
];
export const BEATS: Beat[] = [
  { id: 1, kind: "hook" }, { id: 2, kind: "establishing" }, { id: 3, kind: "emosi" },
  { id: 4, kind: "emosi" }, { id: 5, kind: "aksi" }, { id: 6, kind: "aksi" },
  { id: 7, kind: "klimaks" }, { id: 8, kind: "penutup" },
];
export const ANGLE_PLAN_AUTO = anglePlan(BEATS);
