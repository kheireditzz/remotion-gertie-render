// The Boy Who Built a Windmill From Junk — "THE BOY WHO HARNESSED THE WIND"
// (Video 120, True Toon Tales). ORIGINAL. 1080x1920, 30 fps, TOTAL 1945 frame
// (64,834 dtk — dari audio / segments.json, 14 segmen).
// Batas scene AKTUAL dari voice-en/segments.json:
//   S1 0.40-3.69 | S2 3.94-10.53 | S3 10.78-20.79 | S4 21.04-28.04
//   S5 28.29-42.80 | S6 43.05-49.54 | S7 49.79-64.83.
//   (S3: raka-1 10.78-14.52, tommy 14.67-17.90, raka-2 18.05-20.79;
//    S5: narr 28.29-36.02, tommy 36.17-39.40, raka 39.55-42.80;
//    S7: narr-1 49.79-57.43, tommy 57.58-59.89, raka 60.04-62.12,
//    CTA 62.27-64.83.)
// Dialog windows (segments.json): RAKA S1 f12-111, S3-1 f323-436, S3-2
// f541-624, S5 f1186-1284, S7 f1801-1864; TOMMY S3 f440-537, S5 f1085-1182,
// S7 f1728-1797. Lip-sync 4,2 Hz untuk SEMUA dialog (Rhubarb: lihat
// PROGRESS.md — dicoba dulu, bila tidak jalan pakai timing words.json).
// Jangkar kata: "A" 0,40 dtk (f12); "because" 8,502 dtk (f255 — SEBELUM
// detik 10, gerbang retensi LOLOS); "Unluckily," 53,625 dtk (f1609, scratch
// 53,225 dtk); "Subscribe," 62,268 dtk (f1868). Musik berhenti total
// 49,785 dtk (f1494, awal S7).
// DUO WAJIB (Kondo 7 Des ~22:22 WIB): TOMMY + RAKA berdua di setiap video.
// RAKA = William Kamkwamba (pemeran utama, anak desa Malawi 2001 — Raka
// yang menyatakan fakta + membela William); TOMMY = host channel (fedora
// khaki + jaket olive). Nama keduanya diucapkan (Raka: "Tommy" S3/S5/S7;
// Tommy: "Raka" S3). DEBAT 3 ronde: S3, S5, S7.
// KOSTUM CERITA (SHOT_SPEC.md): RAKA sebagai William — kemeja lusuh warna
// tanah + celana pendek + sandal, quiff tetap, kulit cokelat gelap.
// TOMMY = fedora khaki + jaket olive, wajah tetap Tommy v3.
// TETANGGA (id kode "schauss", pendukung tak-bicara) = tetua desa Malawi:
// kemeja terakota warna-warni + topi cap. TETANGGA DESA = kartu 2.98D
// (pakaian desa Afrika warna-warni), BUKAN figur 3D.
// KARAKTER 2.98D TETAP (Kondo 8 Des ~02:40 WIB): kartu 2D di dunia 3D,
// kartu 600x1000, sol y=975, tinggi ±2,25 m, billboard yaw-only, contact
// blob, idle (napas/kedip/lip-sync), kaki menapak saat jalan.
// DUNIA: desa Wimbe, Malawi — halaman tanah merah padat (pusat 0,0,0):
// menara kincir 5 m dari tiang blue gum (0,0,-3,5), rumah bata-lumpur
// Kamkwamba (-4,5,0,-3,5), rumah bata merah (4,8,0,-4,2), gubuk bulat
// (-8,8,0,4,2), perpustakaan desa kecil (-9,0,-0,5), junkyard (7,5,0,1,0),
// ladang jagung kering utara + timur, pohon blue gum mengelilingi desa,
// pompa air (9,5,0,-5,5), kincir kedua (7,5,0,-7,5, S7).
// KONSEP KAMERA (SHOT_SPEC.md): satu kamera terus mengikuti satu kincir —
// dari tangan William yang memegang buku, naik ke hub yang berputar,
// lalu turun ke rumah yang lampunya menyala.
// FOV (skill): wide 50 / medium 45-50 / close-up 35-40. Half-FOV horizontal
// 9:16 cuma ~11-16° — karakter >±0,5 m dari sumbu kamera di 2-4 m ke depan
// jatuh di luar frame (pelajaran Drain ronde 2). Hitung posisi dari kode.
// BAHASA KAMERA (Kondo 8 Des ~00:43 WIB): kamera HARUS GERAK TERUS —
// JALAN-JALAN (dolly), KE KARAKTER (push-in), MUNDUR (pull-back), TERBANG
// (fly-over/drone/crane), TRACKING, ORBIT. TIAP SHOT: awal vs akhir
// framing HARUS BEDA. Satu gerakan jelas + beralasan per shot.
import {
  toCamFn,
  anglePlan,
} from "./camera3d";
import {
  wormsEye137, wide137, pushIn137, orbit137, craneDown137,
  macroSlider137, trackingSide137, craneUp137, otsPair137, sineInOut,
} from "./moves137";
import type { Beat, AngleChoice } from "./camera3d";
import type { Expr } from "./toon-tommy";

export const FPS = 30;
export const TOTAL = 1945; // 64,834 dtk x 30 fps (64,834*30 = 1945,02 -> 1945)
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
    name: "Raka sebagai William Kamkwamba (anak desa Malawi 2001)", body: "#9a7a4a", legs: "#5a4632", shoes: "#7a5a3a",
    skin: "#8a5a3a", hat: "quiff", hatColor: "#241a12", hair: "#241a12",
    brow: "#241a12", browThick: 0.04, buttons: "#e8dcc0", pocket: "#e8dcc0", scale: 0.9,
  },
  tommy: {
    name: "Tommy (host channel)", body: "#6f7248", legs: "#4a4238", shoes: "#3B2F2F",
    skin: "#FFE0BD", hat: "fedora", hatColor: "#6B6046",
    brow: "#17121a", browThick: 0.04, buttons: "#B08D3E", pocket: "#f2e8d5", scale: 1.0,
  },
  schauss: {
    name: "Tetangga (tetua desa Wimbe, pendukung tak-bicara)", body: "#c25a3a", legs: "#4a3a2a", shoes: "#5a3b2a",
    skin: "#6a4526", hat: "cap", hatColor: "#7a3a2a", hair: "#241a12",
    brow: "#241a12", browThick: 0.04, buttons: "#6a4a2a", pocket: "#f2e8d5", scale: 1.0,
  },
  warga: {
    name: "Tetangga desa (kerumunan Wimbe)", body: "#b8a06a", legs: "#8a6a42", shoes: "#5a3b2a",
    skin: "#8a5a3a", hat: "hair", hatColor: "#241a12",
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
export type CastMember = { who: string; action: string; pos?: V3; rotY?: number; scale?: number; walk?: boolean };
/** cast per shot (SHOT_SPEC.md + DUO WAJIB) — slot otomatis bila pos tidak diisi.
 *  walk=true: posisi dari *_at(f) (karakter berjalan, bukan statis). */
export const CAST: Record<number, CastMember[]> = {
  1: [{ who: "raka", action: "point", pos: [0, 0, -0.8], rotY: 0 }],
  2: [
    { who: "raka", action: "idle", pos: [-1.5, 0, 0.8], rotY: 0.3 },
    { who: "tommy", action: "idle", pos: [-2.5, 0, 1.6], rotY: -0.2 },
  ],
  3: [
    { who: "raka", action: "idle", pos: [-1.5, 0, 0.8], rotY: 0.3 },
    { who: "tommy", action: "idle", pos: [-2.5, 0, 1.6], rotY: -0.2 },
  ],
  4: [
    { who: "raka", action: "point", pos: [0.45, 0, -0.7], rotY: -0.3 },
    { who: "tommy", action: "cross", pos: [-0.65, 0, -0.7], rotY: 0.3 },
  ],
  5: [
    { who: "raka", action: "point", pos: [-7.9, 0, 0.4], rotY: -0.3 },
    { who: "tommy", action: "idle", pos: [-7.2, 0, 1.4], rotY: 0.3 },
  ],
  6: [
    { who: "raka", action: "point", pos: [0.6, 0, -2.0], rotY: 0 },
    { who: "tommy", action: "cross", pos: [1.6, 0, -1.2], rotY: -0.3 },
  ],
  7: [
    { who: "raka", action: "idle", pos: [6.5, 0, 1.0], rotY: 0, walk: true },
    { who: "tommy", action: "idle", pos: [7.5, 0, 1.0], rotY: -0.3, walk: true },
    { who: "schauss", action: "idle", pos: [6.0, 0, 2.6], rotY: 0.2 },
  ],
  8: [
    { who: "raka", action: "idle", pos: [0.3, 0, -2.0], rotY: 0 },
    { who: "tommy", action: "idle", pos: [1.6, 0, -1.2], rotY: -0.3 },
    { who: "schauss", action: "idle", pos: [2.5, 0, -0.5], rotY: 0.2 },
  ],
  9: [
    { who: "raka", action: "idle", pos: [-4.2, 0, -1.8], rotY: 0 },
    { who: "tommy", action: "idle", pos: [-3.2, 0, -1.4], rotY: -0.3 },
    { who: "schauss", action: "idle", pos: [-2.6, 0, -2.0], rotY: 0.2 },
  ],
  10: [
    { who: "raka", action: "grin", pos: [0.3, 0, 0.6], rotY: 0 },
    { who: "tommy", action: "grin", pos: [-0.35, 0, 0.6], rotY: 0.2 },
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
// Desa Wimbe pusat (0,0,0): menara kincir (0,0,-3,5, tinggi 5 m), rumah
// bata-lumpur Kamkwamba (-4,5,0,-3,5), rumah bata merah (4,8,0,-4,2),
// gubuk bulat (-8,8,0,4,2), perpustakaan desa (-9,0,-0,5), junkyard
// (7,5,0,1,0), ladang jagung kering utara (z -8..-18) + timur (x 9..18),
// pompa air (9,5,0,-5,5), kincir kedua (7,5,0,-7,5). Pohon blue gum
// mengelilingi desa radius 11-22 m.
export const TOWER: { x: number; z: number; h: number; hubY: number } = { x: 0, z: -3.5, h: 5.0, hubY: 4.9 };
export const TOWER2: { x: number; z: number; h: number; hubY: number } = { x: 7.5, z: -7.5, h: 4.0, hubY: 3.9 };
export const HOUSE1: { x: number; z: number; w: number; d: number; h: number } = { x: -4.5, z: -3.5, w: 4.2, d: 3.2, h: 2.2 };
export const HOUSE2: { x: number; z: number; w: number; d: number; h: number } = { x: 4.8, z: -4.2, w: 4.0, d: 3.0, h: 2.2 };
export const HUT: { x: number; z: number; r: number; h: number } = { x: -7.5, z: 2.5, r: 1.8, h: 2.0 };
export const LIBRARY: { x: number; z: number; w: number; d: number; h: number } = { x: -9, z: -0.5, w: 3.4, d: 2.8, h: 2.4 };
export const JUNKYARD: { x: number; z: number } = { x: 7.5, z: 1.0 };
export const PUMP: { x: number; z: number } = { x: 9.5, z: -5.5 };
export const MAIZE_N: { x: [number, number]; z: [number, number] } = { x: [-12, 12], z: [-18, -8] };
export const MAIZE_E: { x: [number, number]; z: [number, number] } = { x: [9, 18], z: [-8, 2] };
export const GATE_X = 2.6; export const FLAG_X = 6; export const FLAG_Z = 2.4;
export const SIGN_X = 0; export const ARSENAL_X = 6;
// compat names (world.ts/cast.ts pola pabrik)
export const CELL_YARD: { x: [number, number]; z: [number, number]; h: number } = { x: [-2.6, 2.6], z: [-2.4, 2.4], h: 2.8 };
export const CELL_GREY: { x: [number, number]; z: [number, number]; h: number } = { x: [3.4, 8.6], z: [-2.4, 2.4], h: 2.8 };
export const TEST_ROOM: { x: [number, number]; z: [number, number]; h: number } = { x: [-10, -6], z: [-2.4, 2.4], h: 2.8 };
export const CORRIDOR: { x: [number, number]; z: [number, number]; h: number } = { x: [-10, 10], z: [2.4, 5.5], h: 7 };

// ---------------- story beats (frames at 30 fps, from segments.json) ----------------
export const RAKA_S1_W = 12;      // S1 hook "A fourteen-year-old boy..." mulai (0,40 dtk)
export const RAKA_S1_END = 111;   // S1 selesai (3,69 dtk)
export const RAKA_S3A_W = 323;    // S3 Raka-1 "No school, no money..." mulai
export const RAKA_S3A_END = 436;
export const TOMMY_S3_W = 440;    // S3 Tommy "So a kid with no school..." mulai
export const TOMMY_S3_END = 537;
export const RAKA_S3B_W = 541;    // S3 Raka-2 "He found one book..." mulai
export const RAKA_S3B_END = 624;
export const TOMMY_S5_W = 1085;   // S5 Tommy "From junk? A broken bike..." mulai
export const TOMMY_S5_END = 1182;
export const RAKA_S5_W = 1186;    // S5 Raka "Exactly, Tommy. Five metres..." mulai
export const RAKA_S5_END = 1284;
export const TOMMY_S7_W = 1728;   // S7 Tommy "So the boy they laughed at..." mulai
export const TOMMY_S7_END = 1797;
export const RAKA_S7_W = 1801;    // S7 Raka "He lit it up, Tommy..." mulai
export const RAKA_S7_END = 1864;
export const UNLUCKILY_F = 1609;  // kata "Unluckily," (53,625 dtk) — flip + record scratch 53,225 dtk (f1597)
export const SCRATCH_F = 1597;    // record scratch 0,4 dtk sebelum "Unluckily"
export const MUSIC_STOP = 1494;   // musik berhenti total (49,785 dtk) — deadpan S7
export const BULBS_ON = 1405;     // 4 lampu menyala (S6: "four bulbs burned bright", kata "blades" f1399 + 6 f)
export const ROTOR_START = 1399;  // bilah pertama berputar ("the blades caught the wind", kata "blades" 46,63 dtk)
export const ROTOR2_START = 1671; // kincir kedua berputar ("a second windmill", kata "second" 55,685 dtk)
export const PUMP_START = 1697;   // pompa menyembur air ("pump", kata "pump" 56,565 dtk)
export const CTA_W = 1868;        // "Subscribe," mulai (62,268 dtk)
export const SUBSCRIBE = 1868;
export const SHARE_LAST = 1945;   // kata terakhir "day!" (64,834 dtk)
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
/** Tidak ada kilat di video ini — flash selalu 0 (golden hour + malam biru). */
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
export const tommyTalking = (f: number): boolean => TALK_WINDOWS_TOMMY.some(([a, b]) => f >= a && f < b);
export const schaussTalking = (_f: number): boolean => false; // Tetangga TIDAK bicara
export const franklinTalking = schaussTalking;
export const kaptenTalking = (_f: number): boolean => false;
export const carverTalking = schaussTalking;
/** plain fade-out (tail f1913-1945). */
export const fadeAt = (f: number): number => {
  if (f < 1913) return 0;
  if (f >= TOTAL) return 1;
  return smooth((f - 1913) / 32);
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
/** Sudut rotor kincir utama (radian, putar searah jarum jam dilihat dari
 *  depan/+z): 0 sampai f1399, lalu akselerasi halus 0 -> 1,5 rad/dtk
 *  selama 3 dtk, lalu konstan 1,5 rad/dtk. */
export const rotorAngleAt = (f: number): number => {
  if (f <= ROTOR_START) return 0;
  const t = (f - ROTOR_START) / FPS;
  if (t < 3) return 0.25 * t * t;
  return 1.5 * t - 2.25;
};
/** Sudut rotor kincir kedua (S7): 0 sampai f1671, lalu akselerasi ke
 *  1,2 rad/dtk selama 3 dtk, lalu konstan. */
export const rotor2AngleAt = (f: number): number => {
  if (f <= ROTOR2_START) return 0;
  const t = (f - ROTOR2_START) / FPS;
  if (t < 3) return 0.2 * t * t;
  return 1.2 * t - 1.8;
};
/** Roda sepeda di hub ikut rotor (rasio 1:1, poros yang sama). */
export const wheelAngleAt = rotorAngleAt;
/** Dinamo botol: roller kecil diputar ban — rasio ~8:1 terhadap roda. */
export const dynamoAngleAt = (f: number): number => rotorAngleAt(f) * 8;
/** 4 lampu pijar: 0 sampai f1405, ramp ke 1 selama 20 f, tetap 1. */
export const bulbsAt = (f: number): number => {
  if (f < BULBS_ON) return 0;
  if (f >= BULBS_ON + 20) return 1;
  return smooth((f - BULBS_ON) / 20);
};
/** Semburan pompa air: 0 sampai f1697, lalu 1. */
export const pumpSprayAt = (f: number): number => (f >= PUMP_START ? 1 : 0);
export const waveHeightAt = (_f: number): number => 0;
export const crestAt = (_f: number) => ({ h: 0, x: 0 });
export const troughAt = (_f: number) => ({ d: 0, x: 0 });
export const waveMeetAt = (_f: number): number => 0;
export const oceanPhaseAt = (f: number): number => f / FPS;
export const DUCK_N = 0; export const GULL_N = 0;
export const CROWD_N = 12; export const DECK_CREW_N = 8; export const PIER_CREW_N = 4;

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
/** RAKA (William): S1 hook di depan menara | S2 di ladang kering |
 *  S3 debat | S4 perpustakaan (pegang buku) | S5a di kaki menara menunjuk
 *  hub | S5b BERJALAN melewati junkyard (x 5,5 -> 7,5) | S6 di kaki menara
 *  (palu) | S7a di teras rumah (lampu menyala) | S7b duo di halaman. */
const RAKA_KEYS: Key[] = [
  { f: 0, p: [0, 0, -0.8] }, { f: 111, p: [0, 0, -0.8] },
  { f: 112, p: [-1.5, 0, 0.8] }, { f: 317, p: [-1.5, 0, 0.8] },
  { f: 318, p: [0.45, 0, -0.7] }, { f: 624, p: [0.45, 0, -0.7] },
  { f: 631, p: [-7.9, 0, 0.4] }, { f: 843, p: [-7.9, 0, 0.4] },
  { f: 844, p: [0.6, 0, -2.0] }, { f: 1080, p: [0.6, 0, -2.0] },
  { f: 1081, p: [5.5, 0, 1.0] }, { f: 1284, p: [7.5, 0, 1.0] },
  { f: 1285, p: [0.3, 0, -2.0] }, { f: 1487, p: [0.3, 0, -2.0] },
  { f: 1488, p: [-4.2, 0, -1.8] }, { f: 1724, p: [-4.2, 0, -1.8] },
  { f: 1725, p: [0.3, 0, 0.6] }, { f: 1945, p: [0.3, 0, 0.6] },
];
export const rakaAt = (f: number): V3 => lerpKeys(RAKA_KEYS)(f);
const TOMMY_KEYS: Key[] = [
  { f: 0, p: [1.7, 0, 0.6] }, { f: 111, p: [1.7, 0, 0.6] },
  { f: 112, p: [-2.5, 0, 1.6] }, { f: 317, p: [-2.5, 0, 1.6] },
  { f: 318, p: [-0.65, 0, -0.7] }, { f: 624, p: [-0.65, 0, -0.7] },
  { f: 631, p: [-7.2, 0, 1.4] }, { f: 843, p: [-7.2, 0, 1.4] },
  { f: 844, p: [1.6, 0, -1.2] }, { f: 1080, p: [1.6, 0, -1.2] },
  { f: 1081, p: [6.5, 0, 1.0] }, { f: 1284, p: [8.5, 0, 1.0] },
  { f: 1285, p: [1.6, 0, -1.2] }, { f: 1487, p: [1.6, 0, -1.2] },
  { f: 1488, p: [-3.2, 0, -1.4] }, { f: 1724, p: [-3.2, 0, -1.4] },
  { f: 1725, p: [-0.35, 0, 0.6] }, { f: 1945, p: [-0.35, 0, 0.6] },
];
export const tommyAt = (f: number): V3 => lerpKeys(TOMMY_KEYS)(f);
const SCHAUSS_KEYS: Key[] = [
  { f: 0, p: [2.5, 0, -0.5] }, { f: 1284, p: [2.5, 0, -0.5] },
  { f: 1285, p: [2.5, 0, -0.5] }, { f: 1487, p: [2.5, 0, -0.5] },
  { f: 1488, p: [-2.6, 0, -2.0] }, { f: 1724, p: [-2.6, 0, -2.0] },
  { f: 1725, p: [2.0, 0, 1.5] }, { f: 1945, p: [2.0, 0, 1.5] },
];
export const schaussAt = (f: number): V3 => lerpKeys(SCHAUSS_KEYS)(f);
export const tetanggaAt = schaussAt;
export const carverAt = schaussAt;
export const franklinAt = schaussAt;
export const kaptenAt = (_f: number): V3 => [1.6, 0, 1.0];
export const walkXAt = (f: number): number => rakaAt(f)[0];

// ---------------- expressions per shot ----------------
export const rakaExpr = (f: number): Expr =>
  f < 111 ? "neutral" : f < 317 ? "sad" : f < 624 ? "stern" : f < 843 ? "neutral"
  : f < 1080 ? "stern" : f < 1284 ? "stern" : f < 1487 ? "neutral" : f < 1724 ? "happy"
  : f < 1864 ? "grin" : "neutral";
export const tommyExpr = (f: number): Expr =>
  f < 317 ? "neutral" : f < 624 ? "stern" : f < 843 ? "neutral"
  : f < 1080 ? "neutral" : f < 1182 ? "shock" : f < 1284 ? "shock" : f < 1487 ? "stern"
  : f < 1724 ? "happy" : f < 1864 ? "grin" : "neutral";
export const schaussExpr = (f: number): Expr => (f >= 1081 && f < 1284 ? "happy" : "neutral");
export const tetanggaExpr = schaussExpr;
export const carverExpr = schaussExpr;
export const franklinExpr = schaussExpr;
export const kaptenExpr = (f: number): Expr => "stern";

// ---------------- props: buku / palu / lampu ----------------
/** Buku "Using Energy" di tangan Raka (S4 perpustakaan, f631-843):
 *  sampul POLOS tua + judul teks sederhana — sampul asli tidak ditemukan,
 *  JANGAN mengarang sampul (REFERENCES.md). */
export const bookAt = (f: number): { visible: boolean } => ({ visible: f >= 631 && f < 843 });
/** Palu di tangan Raka (S6 "he hammered and wired", f1285-1399 — palu
 *  muncul BERSAMAAN dengan cut S6 (f1285), bukan 7 f sesudahnya, supaya
 *  tidak pop-in di tengah shot; disingkirkan saat bilah berputar). */
export const hammerAt = (f: number): { visible: boolean } => ({ visible: f >= 1285 && f < ROTOR_START });
/** Radio tua di meja teras rumah Kamkwamba (S7a, selalu ada di dunia;
 *  terlihat jelas di shot malam). */
export const radioAt = (_f: number): { visible: boolean } => ({ visible: true });
// compat (pola pabrik)
export const cubeInHandAt = (_f: number): { visible: boolean; inHand: boolean } => ({ visible: false, inHand: false });
export const gutModelAt = (_f: number): { visible: boolean } => ({ visible: false });
export const gutCubeAt = (_f: number): number => 0;
export const cubeDropAt = (_f: number): number => 0;
export const ringAt = (_f: number): { visible: boolean } => ({ visible: false });
export const notebookAt = bookAt;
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

// ---------------- crowd (tetangga desa Wimbe, SEMUA stickman 2.98D) ----------------
export const crowdPos = (i: number): [number, number] => {
  const xs = [-5.8, -3.0, 2.2, -2.2, 6.2, 3.6, -1.5, 4.0];
  const zs = [-0.8, -0.4, 0.8, -1.2, -2.4, -3.0, 2.8, 3.0];
  return [xs[i % xs.length], zs[i % zs.length]];
};
export const porchPos = (i: number): [number, number] => crowdPos(i);
/** Tetangga desa di halaman + dekat menara (z -3..3) — jauh dari jalur
 *  jalan Raka S5b (x 5,5..7,5, z 1,0) dan tidak di garis pandang S1. */
export const DECK_CREW: [number, number][] = [
  [-5.8, -0.8], [-3.0, -0.4], [2.2, 0.8], [-2.2, -1.2],
  [6.2, -2.4], [3.6, -3.0], [-1.5, 2.8], [4.0, 3.0],
];
export const PIER_CREW: [number, number][] = [
  [-5.8, -0.8], [2.2, 0.8], [6.2, -2.4], [-1.5, 2.8],
];
export const CROWD: [number, number][] = DECK_CREW;
/** Tetangga di dekat perpustakaan + junkyard (barat + timur desa). */
export const CELL_CREW: [number, number][] = [
  [-8.0, 1.6], [-10.2, -1.8], [6.0, 2.6], [8.8, 0.2],
];

// ---------------- camera shake / rest ----------------
/** Camera shake: 0 kecuali saat "Unluckily" (f1609) — guncang kecil lalu
 *  decay 14 f (cahaya tetap menyala, angin tertidur). */
export const shakeAt = (f: number): number => {
  const d = f - UNLUCKILY_F;
  if (d < 0 || d > 14) return 0;
  return (1 - d / 14) * 0.5;
};
/** Onetake float envelope: 1 normal, smoothstep ke 0 dalam 12 f sebelum rest,
 *  0 selama rest (kamera DIAM TOTAL f1835-1867 + tetap 0 sampai akhir). */
export const floatEnv = (f: number): number => {
  if (f >= REST.a) return 0;
  if (f >= REST.a - 12) {
    const u = (f - (REST.a - 12)) / 12;
    return 1 - (u * u * (3 - 2 * u));
  }
  return 1;
};
/** Rest benar (Onetake): S7b kamera DIAM TOTAL f1835-1867 (33 f, 1,1 dtk),
 *  SEBELUM CTA ("Subscribe," f1868) — callback Raka mendarat, kamera
 *  menahan, lalu CTA suara. */
export const REST = { a: 1835, b: 1867 };

// ---------------- SHOTS ----------------
export type ShotDef = {
  n: number; a: number; b: number; light: "day" | "calm" | "silver" | "golden" | "night";
  crowd?: "hook" | "ship" | "debate" | "pond" | "pour" | "macro" | "calm" | "lifeboat" | "callback" | "cta";
  onetake?: { carry: string; inFrame: string; concept: string };
  sunDiscAz?: number; sunDiscEl?: number;
};
export const SHOTS: ShotDef[] = [
  { n: 1, a: 0, b: 111, light: "golden", crowd: "hook",
    onetake: { carry: "Raka (William) + menara kincir — hook besar jadi jangkar tiap shot berikut",
      inFrame: "Raka close-up 65%, wajah besar + kemeja lusuh + menara kincir di belakang",
      concept: "Anak 14 tahun di depan menara yang ia bangun dari rongsokan" } },
  { n: 2, a: 112, b: 198, light: "golden", crowd: "ship",
    onetake: { carry: "Desa Wimbe wide — ladang jagung kering + rumah bata-lumpur + menara",
      inFrame: "Wide desa: ladang kering + 3 rumah + menara + bukit jauh",
      concept: "Dari atas: desa yang kelaparan, satu menara di tengahnya" } },
  { n: 3, a: 199, b: 317, light: "golden", crowd: "ship",
    onetake: { carry: "Raka di ladang kering (kepala tertunduk — putus sekolah $80)",
      inFrame: "Raka medium, ladang kering + pagar anyaman di belakang",
      concept: "Delapan puluh dolar: harga sekolah yang tidak terbayar" } },
  { n: 4, a: 318, b: 624, light: "golden", crowd: "debate",
    onetake: { carry: "Raka + Tommy (duo) + menara di belakang",
      inFrame: "Raka vs Tommy berhadapan, menara + tetangga desa di belakang",
      concept: "Dua kepala beradu di halaman: anak tanpa sekolah membangun pembangkit?" } },
  { n: 5, a: 631, b: 843, light: "golden", crowd: "pour",
    onetake: { carry: "Buku Using Energy di tangan Raka (perpustakaan desa)",
      inFrame: "Raka + buku terbuka + rak buku perpustakaan + Tommy",
      concept: "Satu buku di perpustakaan desa: gambar yang mengubah segalanya" } },
  { n: 6, a: 844, b: 1080, light: "golden", crowd: "macro",
    onetake: { carry: "Hub kincir: roda sepeda -> dinamo botol -> rantai",
      inFrame: "Makro hub: roda sepeda + dinamo krom + rantai + bilah PVC",
      concept: "Sedekat hub: angin jadi listrik lewat roda sepeda" } },
  { n: 7, a: 1081, b: 1284, light: "golden", crowd: "debate",
    onetake: { carry: "Raka berjalan melewati junkyard + tetangga menertawakan",
      inFrame: "Raka berjalan di antara tumpukan besi karat + sepeda rusak + Tommy",
      concept: "Berburu di junkyard sambil satu desa menertawakan" } },
  { n: 8, a: 1285, b: 1487, light: "golden", crowd: "calm",
    onetake: { carry: "Menara kincir (crane up) + bilah pertama berputar + 4 lampu menyala",
      inFrame: "Crane naik mengikuti menara: Raka di kaki menara -> hub berputar -> lampu menyala",
      concept: "Satu sore: bilah menangkap angin, rumah menyala" } },
  { n: 9, a: 1488, b: 1724, light: "night", crowd: "calm",
    onetake: { carry: "Teras rumah bata-lumpur malam biru: 4 lampu + 2 radio + antrean ponsel",
      inFrame: "OTS Tommy -> Raka di teras, lampu pijar hangat + radio kayu + tetangga antre",
      concept: "Malam biru: rumah yang dulu gelap kini terang" } },
  { n: 10, a: 1725, b: 1945, light: "night", crowd: "callback",
    onetake: { carry: "Duo (wajah) + menara + kincir kedua + pompa — lalu DIAM",
      inFrame: "Kedua wajah + senyum Raka + menara + ladang jagung di belakang",
      concept: "Anak yang ditertawakan menyalakan desanya — lalu kamera diam" } },
];
export const XFADE: Record<number, number> = {};
export const shotAt = (f: number): number => {
  for (let i = SHOTS.length - 1; i >= 0; i--) if (f >= SHOTS[i].a) return SHOTS[i].n;
  return 1;
};
/** Cahaya per frame: golden hour hangat f0-1487; malam biru f1488-1945
 *  (S7 — lampu menyala; transisi di batas shot 8->9 + dissolve 8 f,
 *  bukan hard cut mentah — aturan kecerahan rata). */
export const lightAt = (f: number): "day" | "calm" | "silver" | "golden" | "night" => {
  if (f >= 1488) return "night";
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
export const CAMERA_CONCEPT = "Satu kamera terus mengikuti satu kincir — dari tangan William yang memegang buku, naik ke hub yang berputar, lalu turun ke rumah yang lampunya menyala.";

// ---------------- camera (Onetake: satu kamera terus per scene, carry tiap batas) ----------------
// Kurva (t80): follow sineInOut, whip expoInOut, snap expoOut (t80 0,23),
// settle spring. Chase 0,1 dtk (lookAhead 0,1 di tracking). Satu rest
// benar f1835-1867 (sebelum CTA). Variasi panjang shot: terpendek S2a 92 f,
// terpanjang S3 301 f. Template 137 per shot: moves137.ts (ID dicatat di
// ANGLE_PLAN.template).
/** S1 HOOK — ANG12-WormsEye: Raka di (0,0,-0,8), lensa rendah 0,55 m,
 *  dist 3,3, fov 38, creep 10%. Menara di belakang Raka (0,0,-3,5) —
 *  di frame atas, tidak menutupi wajah. */
export const S1_CU = wormsEye137([0, 0, -0.8], 3.3, { azDeg: -25, lookY: 1.35, fov: 38, creep: 0.10 });
// S2a: ANG02-Wide — high wide desa dari selatan (kamera (0,9,10) -> desa).
export const S2A_WIDE = wide137([0, 0, -4], 14, 9, { azDeg: 0, lookY: 0.3, fov: 48, creep: 0.04 });
// S2b: CAM03-PushIn ke Raka di ladang kering (dist 5,0 -> 3,0).
export const S2B_PUSH = pushIn137([-1.5, 0, 0.8], 5.0, 3.0, 3.53, { azDeg: 15, elevDeg: 8, lookY: 1.0, fov: 45 });
// S3: CAM06-Orbit — orbit two-shot debat, radius 2,9, busur 14° (az -7 -> +7).
// Adaptasi: busur 120° template DIPERKECIL ke 14° (9:16 sempit — duo harus muat).
export const S3_CAM = orbit137([-0.1, 0, -0.7], 2.9, 1.9, 14, 10.03, { startAzDeg: -7, lookY: 1.1, fov: 55 });
// S4: CAM08-CraneDown — crane turun dari atas perpustakaan ke medium Raka + buku.
export const S4_HIGH = { pos: [-5.8, 3.4, 3.0] as V3, look: [-8.4, 1.0, 0.0] as V3, fov: 50 };
export const S4_LOW = { pos: [-6.0, 2.0, 2.4] as V3, look: [-8.2, 1.0, 0.3] as V3, fov: 52 };
// S5a: OBJ13-MacroSlider — truck menyamping melewati hub (roda -> dinamo -> rantai).
export const S5A_SLIDE = macroSlider137(
  [1.9, 5.15, -0.7], [1.1, 5.0, -1.7], [0, 4.9, -3.5], { fov: 40 },
);
// S5b: CAM11-TrackingSide — tracking mengikuti DUO berjalan di junkyard
// (Raka x 5,5 -> 7,5 + Tommy 1,0 m di depannya x 6,5 -> 8,5, 0,3 m/dtk;
// Tommy bicara di awal shot — HARUS terlihat, jadi ia ikut berjalan,
// bukan berdiri diam di luar frame). Kamera di +z (selatan, sideDist 4,2,
// fov 50 supaya duo muat), mengikuti titik tengah duo, lookAhead 0,1 dtk.
export const S5B_TRACK = trackingSide137(
  (t: number) => [6.0 + 0.3 * t, 0, 1.0] as V3,
  0.3, 6.63, { dir: "x", sideDist: 4.2, side: "right", eyeH: 1.6, lookY: 1.0, fov: 50, lookAhead: 0.1 },
);
// S6: CAM07-CraneUp SIGNATURE — crane naik mengikuti menara dari tanah
// (y 1,2) ke puncak (y 6,0), dist 7, az 20°; lookY naik 1,2 -> 4,6
// (kepala kamera menunduk mengikuti hub). Bilah mulai berputar f1399
// (u 0,55 — tengah crane).
export const S6_CRANE = craneUp137([0, 0, -3.5], 1.2, 6.0, 6.47, { dist: 7, azDeg: 20, lookY: 2.5, fov: 44 });
// S7a: CAM12-OTSPair — OTS Tommy -> Raka di teras rumah malam biru.
export const S7A_OTS = otsPair137([-4.2, 0, -1.8], "right", {
  shoulderPos: [-3.4, 0, -1.2], behind: 1.4, perp: 0.45, eyeH: 1.7, lookY: 1.2, fov: 40, creep: 0.04,
});
// S7b: CAM03-PushIn ke duo (dist 5,0 -> 3,8), lalu BEKU f1835-1945.
// Target titik tengah duo (-0,02) + jarak akhir 3,8 m supaya KEDUA wajah
// muat di frame 9:16 saat rest/CTA (audit: Tommy keluar frame di dist 3,2).
export const S7B_PUSH = pushIn137([-0.02, 0, 0.6], 5.0, 3.8, 3.67, { azDeg: -10, elevDeg: 6, lookY: 1.0, fov: 48 });

export const S1_CAM = toCamFn((u: number) => {
  return S1_CU(u);
}, 0, 111);
export const S2A_CAM = toCamFn((u: number) => {
  return S2A_WIDE(u);
}, 112, 86);
export const S2B_CAM = toCamFn((u: number) => S2B_PUSH(u), 199, 118);
export const S4_CAM = toCamFn((u: number) => {
  const g = 1 - Math.pow(1 - u, 1.6);
  const a = S4_HIGH, b = S4_LOW;
  return {
    pos: [a.pos[0] + (b.pos[0] - a.pos[0]) * g, a.pos[1] + (b.pos[1] - a.pos[1]) * g, a.pos[2] + (b.pos[2] - a.pos[2]) * g] as V3,
    look: [a.look[0] + (b.look[0] - a.look[0]) * g, a.look[1] + (b.look[1] - a.look[1]) * g, a.look[2] + (b.look[2] - a.look[2]) * g] as V3,
    fov: a.fov + (b.fov - a.fov) * g,
  };
}, 631, 212);
export const S5A_CAM = toCamFn((u: number) => S5A_SLIDE(u), 844, 236);
export const S5B_CAM = toCamFn((u: number) => S5B_TRACK(u), 1081, 203);
export const S6_CAM = toCamFn((u: number) => {
  const k = S6_CRANE(u);
  // lookY naik 1,2 -> 4,6 mengikuti hub (craneUp helper memakai lookY tetap).
  const ly = 1.2 + (4.6 - 1.2) * sineInOut(u);
  return { pos: k.pos, look: [k.look[0], ly, k.look[2]] as V3, fov: k.fov };
}, 1285, 202);
export const S7A_CAM = toCamFn((u: number) => S7A_OTS(u), 1488, 236);
export const S7B_CAM = toCamFn((u: number) => {
  // push-in f1725-1835, lalu BEKU (rest f1835-1867 + CTA diam sampai fade).
  const g = sineInOut(Math.min(1, (u * 220) / 110));
  const k0 = S7B_PUSH(0), k1 = S7B_PUSH(1);
  return {
    pos: [k0.pos[0] + (k1.pos[0] - k0.pos[0]) * g, k0.pos[1] + (k1.pos[1] - k0.pos[1]) * g, k0.pos[2] + (k1.pos[2] - k0.pos[2]) * g] as V3,
    look: [k0.look[0] + (k1.look[0] - k0.look[0]) * g, k0.look[1] + (k1.look[1] - k0.look[1]) * g, k0.look[2] + (k1.look[2] - k0.look[2]) * g] as V3,
    fov: k0.fov + (k1.fov - k0.fov) * g,
  };
}, 1725, 220);
export const CAMS: { a: number; b: number; cam: (f: number) => { pos: V3; look: V3; fov: number } }[] = [
  { a: 0, b: 111, cam: S1_CAM },
  { a: 112, b: 198, cam: S2A_CAM },
  { a: 199, b: 317, cam: S2B_CAM },
  { a: 318, b: 624, cam: toCamFn(S3_CAM, 318, 306) },
  { a: 631, b: 843, cam: S4_CAM },
  { a: 844, b: 1080, cam: S5A_CAM },
  { a: 1081, b: 1284, cam: S5B_CAM },
  { a: 1285, b: 1487, cam: S6_CAM },
  { a: 1488, b: 1724, cam: S7A_CAM },
  { a: 1725, b: 1945, cam: S7B_CAM },
];
export const camAt = (f: number): { pos: V3; look: V3; fov: number } => {
  for (const c of CAMS) if (f >= c.a && f <= c.b) return c.cam(f);
  // di sela shot (gap 6-8 f): tahan kamera shot sebelumnya
  for (let i = CAMS.length - 1; i >= 0; i--) if (f > CAMS[i].b) return CAMS[i].cam(CAMS[i].b);
  return CAMS[0].cam(0);
};
export const keyEnd = (f: number): { pos: V3; look: V3; fov: number } => camAt(f);
export const SHAKES: Record<number, number> = { 9: UNLUCKILY_F };
export const ANGLE_PLAN: { shot: number; angle: string; move: string; template: string; curve: string; target: V3; start: V3; end: V3; fov: number; inFrame: string; carry: string; concept: string }[] = [
  { shot: 1, angle: "worms-eye", move: "worms-eye hook (lowAngle 0,55 m, creep 10%)", template: "ANG12-WormsEye", curve: "sineInOut, creep 10% sepanjang shot", target: [0, 1.35, -0.8], start: [-1.39, 0.55, 2.26], end: [-1.25, 0.55, 1.99], fov: 38, inFrame: "Raka close-up 65-70% sepanjang hook, wajah + kemeja lusuh + menara di belakang", carry: "Raka (William) + menara kincir — hook besar jadi jangkar tiap shot berikut", concept: "Anak 14 tahun di depan menara yang ia bangun dari rongsokan" },
  { shot: 2, angle: "high", move: "high wide desa (highAngle, creep 4%)", template: "ANG02-Wide", curve: "sineInOut (creep)", target: [0, 0.3, -4], start: [0, 9, 10], end: [0, 9, 9.6], fov: 48, inFrame: "Wide desa: ladang kering + 3 rumah + menara + bukit jauh", carry: "Desa Wimbe wide — ladang jagung kering + rumah bata-lumpur + menara", concept: "Dari atas: desa yang kelaparan, satu menara di tengahnya" },
  { shot: 3, angle: "three-quarter", move: "push-in ke Raka di ladang (dist 5,0 -> 3,0)", template: "CAM03-PushIn", curve: "sineInOut", target: [-1.5, 1.0, 0.8], start: [-0.2, 1.9, 5.6], end: [-0.7, 1.6, 3.6], fov: 45, inFrame: "Raka medium, ladang kering + pagar anyaman di belakang", carry: "Raka di ladang kering (kepala tertunduk — putus sekolah $80)", concept: "Delapan puluh dolar: harga sekolah yang tidak terbayar" },
  { shot: 4, angle: "orbit", move: "orbit 14° di halaman (az -7 -> +7)", template: "CAM06-Orbit", curve: "sineInOut", target: [-0.1, 1.1, -0.7], start: [-0.45, 1.9, 2.18], end: [0.25, 1.9, 2.18], fov: 55, inFrame: "Raka + Tommy two-shot medium (duo 75% lebar frame), menara di belakang", carry: "Raka + Tommy (duo) + menara di belakang", concept: "Dua kepala beradu di halaman: anak tanpa sekolah membangun pembangkit?" },
  { shot: 5, angle: "high", move: "crane-down (atas perpustakaan -> medium Raka + buku)", template: "CAM08-CraneDown", curve: "ease dipercepat 1-(1-u)^1,6", target: [-8.3, 1.0, 0.15], start: [-5.8, 3.4, 3.0], end: [-6.0, 2.0, 2.4], fov: 52, inFrame: "Raka + buku Using Energy terbuka + rak buku + Tommy", carry: "Buku Using Energy di tangan Raka (perpustakaan desa)", concept: "Satu buku di perpustakaan desa: gambar yang mengubah segalanya" },
  { shot: 6, angle: "eye", move: "macro slider menyamping melewati hub (roda -> dinamo -> rantai)", template: "OBJ13-MacroSlider", curve: "sineInOut", target: [0, 4.9, -3.5], start: [1.9, 5.15, -0.7], end: [1.1, 5.0, -1.7], fov: 40, inFrame: "Makro hub: roda sepeda + dinamo krom + rantai + bilah PVC", carry: "Hub kincir: roda sepeda -> dinamo botol -> rantai", concept: "Sedekat hub: angin jadi listrik lewat roda sepeda" },
  { shot: 7, angle: "side-tracking", move: "tracking mengikuti duo (Raka + Tommy) berjalan di junkyard (0,3 m/dtk)", template: "CAM11-TrackingSide", curve: "sineInOut, lookAhead 0,1 dtk", target: [7.0, 1.0, 1.0], start: [6.0, 1.6, 5.2], end: [8.0, 1.6, 5.2], fov: 50, inFrame: "Duo berjalan di antara tumpukan besi karat + sepeda rusak + tetangga tertawa", carry: "Raka + Tommy berjalan melewati junkyard + tetangga menertawakan", concept: "Berburu di junkyard sambil satu desa menertawakan" },
  { shot: 8, angle: "crane", move: "SIGNATURE crane-up mengikuti menara (y 1,2 -> 6,0) saat bilah berputar", template: "CAM07-CraneUp", curve: "sineInOut (naik) + lookY lerp 1,2 -> 4,6", target: [0, 2.9, -3.5], start: [2.4, 1.2, 3.1], end: [2.4, 6.0, 3.1], fov: 44, inFrame: "Crane naik: Raka di kaki menara -> hub berputar -> 4 lampu menyala", carry: "Menara kincir (crane up) + bilah pertama berputar + 4 lampu menyala", concept: "Satu sore: bilah menangkap angin, rumah menyala" },
  { shot: 9, angle: "ots", move: "OTS Tommy -> Raka di teras malam biru (creep 4%)", template: "CAM12-OTSPair", curve: "sineInOut, creep 4%", target: [-4.2, 1.2, -1.8], start: [-2.9, 1.7, 0.1], end: [-2.9, 1.7, 0.0], fov: 40, inFrame: "OTS: bahu Tommy di tepi frame, Raka + lampu pijar hangat + radio + tetangga antre", carry: "Teras rumah bata-lumpur malam biru: 4 lampu + 2 radio + antrean ponsel", concept: "Malam biru: rumah yang dulu gelap kini terang" },
  { shot: 10, angle: "three-quarter", move: "push-in ke duo (dist 5,0 -> 3,8), lalu BEKU f1835-1945 (rest)", template: "CAM03-PushIn", curve: "sineInOut, lalu NOL (rest)", target: [-0.02, 1.0, 0.6], start: [-0.02, 1.7, 5.5], end: [-0.02, 1.6, 4.4], fov: 48, inFrame: "Kedua wajah + senyum Raka + menara + ladang jagung di belakang", carry: "Duo (wajah) + menara + kincir kedua + pompa — lalu DIAM", concept: "Anak yang ditertawakan menyalakan desanya — lalu kamera diam" },
];
export const BEATS: Beat[] = [
  { id: 1, kind: "hook" }, { id: 2, kind: "establishing" }, { id: 3, kind: "emosi" },
  { id: 4, kind: "emosi" }, { id: 5, kind: "emosi" }, { id: 6, kind: "aksi" },
  { id: 7, kind: "aksi" }, { id: 8, kind: "klimaks" }, { id: 9, kind: "emosi" },
  { id: 10, kind: "penutup" },
];
export const ANGLE_PLAN_AUTO = anglePlan(BEATS);
