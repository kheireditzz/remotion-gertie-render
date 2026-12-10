// The Instinct That Makes You Crash — "THE INSTINCT THAT MAKES YOU CRASH" (Video 115, True Toon Tales).
// ORIGINAL. 1080x1920, 30 fps, TOTAL 1935 frame (64,49 dtk — dari audio / segments.json, 14 segmen).
// Batas scene AKTUAL dari voice-en/segments.json:
//   S1 0.40-3.02 | S2 3.27-8.25 | S3a 8.50-12.52 | S3b 12.66-19.57
//   S4 19.82-29.16 | S5 29.41-41.61 | S6 41.86-48.08 | S7a 48.33-55.34
//   S7b 55.49-61.65 | S7c CTA 61.80-64.49.
//   (S3b = Tommy 12.66-16.56 + Raka-2 16.71-19.57; S5 = narasi 29.41-36.14
//   + Tommy 36.29-38.46 + Raka 38.61-41.61; S7b = Tommy 55.49-58.55 +
//   Raka 58.70-61.65.)
// Dialog windows (segments.json): RAKA S1 f12-90, S3a f254-375, S3b f501-587,
// S5 f1158-1248, S7b f1760-1849; TOMMY S3b f379-496, S5 f1088-1153,
// S7b f1664-1756. Lip-sync 4,2 Hz untuk SEMUA dialog. PILOT tidak bicara.
// DUO WAJIB (Kondo 7 Des ~22:22 WIB): TOMMY + RAKA berdua di setiap video.
// RAKA = pemeran utama (pengendara motor, kamera mengikutinya); TOMMY =
// penonton di pinggir jalan (meragukan). Nama keduanya diucapkan (Raka:
// "Tommy" S3/S5/S7; Tommy: "Raka" S3). DEBAT 3 ronde: S3b, S5, S7b.
// KOSTUM CERITA (SHOT_SPEC.md): RAKA = jaket kulit cokelat + helm gelap
// (cap #23232a, visor naik — wajah + mata terlihat) + sarung tangan +
// jeans gelap + sepatu bot; duduk di motor sport (mode "sit", seat y +0,8),
// tangan di setang. TOMMY = fedora khaki + jaket olive (kostum kanal).
// PILOT = jaket kulit cokelat + helm kulit + kacamata terbang, TIDAK bicara.
// PENONTON LATAR = 6-10 orang di pull-off / pinggir jalan, SEMUA stickman 2.98D.
// KARAKTER 2.98D TETAP (Kondo 8 Des ~02:40 WIB): kartu 2D di dunia 3D,
// kartu 600x1000, sol y=975, tinggi ±2,25 m, billboard yaw-only, contact
// blob, idle (napas/kedip/lip-sync), kaki menapak saat jalan.
// DUNIA: jalan pegunungan + tikungan kiri menyapu — aspal + garis tengah
// putih, guardrail W-beam baja di sisi LUAR tikungan, tebing batu berstrata
// + pinus BANYAK di sisi dalam, lembah + pegunungan berlapis di luar
// guardrail, pull-off kerikil tempat debat (x -30, z 18,5), langit + P-47
// menukik di S3a, golden hour di S7c.
// KONSEP KAMERA (SHOT_SPEC.md): satu kamera terus mengikuti tatapan Raka —
// dari mata yang terkunci ke guardrail, menukik bersama pesawat WWII, lalu
// dilepas ke jalan keluar tikungan.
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
export const TOTAL = 1935; // 64,49 dtk x 30 fps (64,49*30 = 1934,7 -> 1935)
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
    name: "Raka (pemeran utama)", body: "#6a4a2f", legs: "#2a2d34", shoes: "#3a2a1a",
    skin: "#FFE0BD", hat: "cap", hatColor: "#23232a", hair: "#241a12",
    brow: "#241a12", browThick: 0.04, buttons: "#c9a227", pocket: "#f7f5ef", scale: 0.97,
  },
  tommy: {
    name: "Tommy (penonton pinggir jalan)", body: "#6a6a3a", legs: "#4a3a28", shoes: "#3a2a1a",
    skin: "#FFE0BD", hat: "fedora", hatColor: "#c9b078",
    brow: "#17121a", browThick: 0.04, buttons: "#c9a227", pocket: "#f2e8d5", scale: 1.0,
  },
  pilot: {
    name: "Pilot P-47 WWII", body: "#6a4a2f", legs: "#3a3630", shoes: "#4a2f22",
    skin: "#f2c69c", hat: "cap", hatColor: "#4a3226", hair: "#3a2a1a",
    brow: "#3a2a1a", browThick: 0.04, buttons: "#6a4a2a", pocket: "#f7f2e8", scale: 1.0,
  },
  warga: {
    name: "Penonton latar", body: "#5a6a7a", legs: "#3a3630", shoes: "#2a2a2a",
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
  { pos: [-30.7, 0, 18.2], rotY: 0.25 },
  { pos: [-29.3, 0, 18.2], rotY: -0.3 },
  { pos: [-31.8, 0, 19.5], rotY: 0.4 },
  { pos: [-28.2, 0, 19.5], rotY: -0.4 },
];
export type CastMember = { who: string; action: string; pos?: V3; rotY?: number; scale?: number };
/** cast per shot (SHOT_SPEC.md + DUO WAJIB) — slot otomatis bila pos tidak diisi.
 *  Posisi debat/pull-off: Raka (-30.7, 18.2), Tommy (-29.3, 18.2) — duo
 *  selebar 1,4 m, menghadap jalan (utara, -z). Motor parkir di (-31.8, 17.6). */
export const CAST: Record<number, CastMember[]> = {
  1: [{ who: "raka", action: "ride", pos: [-14, 0.8, 13], rotY: 0 }],
  2: [{ who: "raka", action: "ride", pos: [-28, 0.8, 14], rotY: 0 }],
  3: [{ who: "pilot", action: "fly", pos: [40, 60, -60], rotY: 0 }],
  4: [
    { who: "raka", action: "point", pos: [-30.7, 0, 18.2], rotY: 0.3 },
    { who: "tommy", action: "cross", pos: [-29.3, 0, 18.2], rotY: -0.3 },
  ],
  5: [{ who: "raka", action: "ride", pos: [-14, 0.8, 13], rotY: 0 }],
  6: [{ who: "raka", action: "ride", pos: [-14, 0.8, 13], rotY: 0 }],
  7: [{ who: "raka", action: "ride", pos: [-14, 0.8, 13], rotY: 0 }],
  8: [{ who: "raka", action: "ride", pos: [-14, 0.8, 13], rotY: 0 }],
  9: [
    { who: "raka", action: "grin", pos: [-30.7, 0, 18.2], rotY: 0.3 },
    { who: "tommy", action: "grin", pos: [-29.3, 0, 18.2], rotY: -0.3 },
  ],
  10: [
    { who: "raka", action: "idle", pos: [-30.7, 0, 18.2], rotY: 0.3 },
    { who: "tommy", action: "idle", pos: [-29.3, 0, 18.2], rotY: -0.3 },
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
// JALAN (centerline Catmull-Rom): lurus barat (x -48..-14, z 14) -> tikungan
// kiri menyapu (apex ~x 2, z 2) -> lurus utara (x -26..-2, z -21).
// Guardrail W-beam di sisi LUAR tikungan (selatan/timur).
// Tebing batu di sisi DALAM tikungan (barat/utara). Pull-off di (-30, 18.5).
export const ROAD_WAYPOINTS: [number, number][] = [
  [-48, 14], [-28, 14], [-14, 13], [-4, 9], [2, 2], [3, -7], [-2, -15], [-12, -20], [-26, -21],
];
export const GUARDRAIL: [number, number][] = [
  [-20, 17.8], [-10, 17.2], [-1, 14.5], [5, 9], [8, 1], [7.5, -8], [3, -15.5], [-5, -20.5], [-15, -23], [-26, -23.5],
];
export const PULLOFF: [number, number] = [-30, 18.5];
export const BIKE_PARKED: [number, number] = [-31.8, 17.6];
/** Tangent point (tepi DALAM tikungan, target tatapan S5): titik di tepi
 *  dalam jalan dekat apex — ujung garis tatapan Raka. */
export const TANGENT_POINT: V3 = [-2.5, 0.05, 5.5];
export const ROAD_WIDTH = 7;
export const SEAT_Y = 0.8;

/** Catmull-Rom uniform melalui ROAD_WAYPOINTS (t 0..1). Dipakai story
 *  (bikeAt) DAN buildRandom (ribbon jalan + guardrail offset). */
const cr = (p0: number, p1: number, p2: number, p3: number, u: number): number =>
  0.5 * ((2 * p1) + (-p0 + p2) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (-p0 + 3 * p1 - 3 * p2 + p3) * u * u * u);
export const roadPoint = (t: number): [number, number] => {
  const W = ROAD_WAYPOINTS, n = W.length - 1;
  const x = clamp01(t) * n, i = Math.min(n - 1, Math.floor(x)), u = x - i;
  const p0 = W[Math.max(0, i - 1)], p1 = W[i], p2 = W[i + 1], p3 = W[Math.min(n, i + 2)];
  return [cr(p0[0], p1[0], p2[0], p3[0], u), cr(p0[1], p1[1], p2[1], p3[1], u)];
};
export const roadTangent = (t: number): [number, number] => {
  const a = roadPoint(Math.max(0, t - 0.005)), b = roadPoint(Math.min(1, t + 0.005));
  const dx = b[0] - a[0], dz = b[1] - a[1], n = Math.hypot(dx, dz) || 1;
  return [dx / n, dz / n];
};
export const roadYaw = (t: number): number => {
  const [dx, dz] = roadTangent(t);
  // Hidung motor/pesawat = sumbu +x lokal: rotation.y=yaw memetakan +x ke
  // (cos yaw, -sin yaw) -> yaw = atan2(-dz, dx). (atan2(dx,dz) adalah
  // pemetaan sumbu +z — benar untuk BALOK (guardrail), SALAH untuk kendaraan.)
  return Math.atan2(-dz, dx);
};
// compat names (world.ts/cast.ts pola pabrik)
export const CAMP: [number, number] = [-30, 18.2];
export const GATE_X = 8; export const FLAG_X = -30; export const FLAG_Z = 18.5;
export const SIGN_X = -30; export const ARSENAL_X = -31.8;

// ---------------- story beats (frames at 30 fps, from segments.json) ----------------
export const RAKA_S1_W = 12;      // S1 hook "Stare at the guardrail..." mulai (0,40 dtk)
export const RAKA_S1_END = 90;    // S1 selesai (3,02 dtk)
export const RAKA_S3A_W = 254;    // S3a Raka-1 "In World War Two..." mulai (8,50 dtk)
export const RAKA_S3A_END = 375;
export const TOMMY_S3_W = 379;    // S3b Tommy "Pilots crashing..." mulai (12,66 dtk)
export const TOMMY_S3_END = 496;
export const RAKA_S3B_W = 501;    // S3b Raka-2 "Ask the flight manuals..." mulai (16,71 dtk)
export const RAKA_S3B_END = 587;
export const TOMMY_S5_W = 1088;   // S5 Tommy "So my hands are just..." mulai (36,29 dtk)
export const TOMMY_S5_END = 1153;
export const RAKA_S5_W = 1158;    // S5 Raka "Watch my eyes, Tommy..." mulai (38,61 dtk)
export const RAKA_S5_END = 1248;
export const TOMMY_S7_W = 1664;   // S7b Tommy "So the thing that saves you..." mulai (55,49 dtk)
export const TOMMY_S7_END = 1756;
export const RAKA_S7_W = 1760;    // S7b Raka "Looking away, Tommy." mulai (58,70 dtk)
export const RAKA_S7_END = 1849;
export const UNLUCKILY_F = 1491;  // kata "Unluckily" (49,7 dtk) — flip + record scratch 49,3 dtk
export const MUSIC_STOP = 1449;   // musik berhenti total (48,33 dtk) — deadpan S7a
export const BECAUSE_F = 201;     // kata "because" (6,72 dtk) — SEBELUM detik 10 (gerbang retensi)
export const CTA_W = 1854;        // "Subscribe," mulai (61,80 dtk)
export const SUBSCRIBE = 1854;
export const SHARE_LAST = 1935;   // kata terakhir "look." (64,49 dtk)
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
/** Tidak ada kilat di video ini — flash selalu 0 (siang cerah). */
export const flashAt = (_f: number): number => 0;
export const flashU = flashAt;
export const fogAt = (_f: number): number => 0;
export const gateOpenAt = (_f: number): number => 0;
export const flagDropAt = (_f: number): number => 0;
export const rainAt = (_f: number): number => 0; // siang cerah — tidak ada hujan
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
export const pilotTalking = (_f: number): boolean => false; // PILOT TIDAK bicara
export const schaussTalking = pilotTalking;
export const franklinTalking = schaussTalking;
export const kaptenTalking = (_f: number): boolean => false;
/** plain fade-out (S7c tail f1903-1935). */
export const fadeAt = (f: number): number => {
  if (f < 1903) return 0;
  if (f >= TOTAL) return 1;
  return smooth((f - 1903) / 32);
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

// ---------------- motorbike state ----------------
export type BikeState = { x: number; z: number; yaw: number; lean: number; visible: boolean; dist: number };
/** Jalur motor mengikuti roadPoint(t). t per shot:
 *  S1 parkir t=0,25 (mulut tikungan) | S2 pendekatan t 0,10->0,25 |
 *  S4 tikungan + DRIFT ke luar (offset +1,8 m ke guardrail, lean SALAH -12°) |
 *  S5 tikungan BENAR (offset -0,5 m ke dalam, lean +25°) |
 *  S7a tikungan benar + keluar (t 0,25->0,95, lean +20°) |
 *  S3b/S6/S7b/S7c parkir di pull-off (-31,8, 17,6).
 *  dist = jarak tempuh kumulatif (m) — roda berputar = dist / r (world.ts). */
const bikeT = (f: number): { t: number; off: number; lean: number } => {
  if (f < 97) return { t: 0.25, off: 0, lean: 0 }; // S1 parkir
  if (f < 248) { const u = smooth((f - 97) / 150); return { t: 0.10 + 0.15 * u, off: 0, lean: 8 * u }; } // S2 pendekatan
  if (f < 594) return { t: 0.25, off: 0, lean: 0 }; // S3a/b parkir pull-off (posisi di bikeAt)
  if (f < 875) { const u = smooth((f - 594) / 280); return { t: 0.25 + 0.37 * u, off: 1.8 * u, lean: -12 * u }; } // S4 DRIFT ke guardrail
  if (f < 1249) { const u = smooth((f - 882) / 366); return { t: 0.25 + 0.37 * u, off: -0.5 * u, lean: 25 * u }; } // S5 benar
  if (f < 1443) return { t: 0.25, off: 0, lean: 0 }; // S6 parkir (makro mata)
  if (f < 1661) { const u = smooth((f - 1449) / 211); return { t: 0.25 + 0.70 * u, off: -0.5 * u, lean: 20 * u }; } // S7a keluar tikungan
  return { t: 0.25, off: 0, lean: 0 }; // S7b/c parkir pull-off
};
/** offset lateral: + = ke kanan arah jalan (sisi LUAR tikungan = guardrail),
 *  - = ke kiri (sisi dalam). Normal kanan = (dz, -dx) dari tangen (dx, dz). */
export const bikeAt = (f: number): BikeState => {
  const parked = (f >= 248 && f < 594) || (f >= 1661);
  if (parked) {
    return { x: BIKE_PARKED[0], z: BIKE_PARKED[1], yaw: Math.PI / 2 + 0.3, lean: 0, visible: true, dist: 0 };
  }
  const { t, off, lean } = bikeT(f);
  const [px, pz] = roadPoint(t);
  const [dx, dz] = roadTangent(t);
  const nx = dz, nz = -dx; // normal kanan
  return { x: px + nx * off, z: pz + nz * off, yaw: roadYaw(t), lean: (lean * Math.PI) / 180, visible: true, dist: t * 98 };
};
export const walkXAt = (f: number): number => bikeAt(f).x;

/** RAKA: di atas motor saat berkendara (y = SEAT_Y 0,8, mode "sit"),
 *  berdiri di pull-off saat debat (y 0). Posisi x/z mengikuti bikeAt
 *  saat riding, pull-off saat debat. */
const RAKA_KEYS: Key[] = [
  { f: 0, p: [-14, 0.8, 13] }, { f: 90, p: [-14, 0.8, 13] },
  { f: 97, p: [-28, 0.8, 14] }, { f: 247, p: [-14, 0.8, 13] },
  { f: 254, p: [-30.7, 0, 18.2] }, { f: 587, p: [-30.7, 0, 18.2] },
  { f: 594, p: [-14, 0.8, 13] }, { f: 874, p: [7.5, 0.8, -2] },
  { f: 882, p: [-14, 0.8, 13] }, { f: 1248, p: [7.5, 0.8, -2] },
  { f: 1255, p: [-14, 0.8, 13] }, { f: 1442, p: [-14, 0.8, 13] },
  { f: 1449, p: [-14, 0.8, 13] }, { f: 1660, p: [-20, 0.8, -20.5] },
  { f: 1664, p: [-30.7, 0, 18.2] }, { f: 1935, p: [-30.7, 0, 18.2] },
];
export const rakaAt = (f: number): V3 => {
  // saat riding, posisi PERSIS di atas motor (bikeAt) — bukan lerp kasar
  const riding = (f < 248) || (f >= 594 && f < 875) || (f >= 882 && f < 1249) || (f >= 1449 && f < 1661);
  if (riding) { const b = bikeAt(f); return [b.x, SEAT_Y, b.z]; }
  return lerpKeys(RAKA_KEYS)(f);
};
const TOMMY_KEYS: Key[] = [
  { f: 0, p: [-29.3, 0, 18.2] },
  { f: 587, p: [-29.3, 0, 18.2] },
  { f: 882, p: [-6, 0, 16.5] }, { f: 1248, p: [-6, 0, 16.5] }, // S5: Tommy di pinggir tikungan, menunjuk
  { f: 1255, p: [-29.3, 0, 18.2] },
  { f: 1935, p: [-29.3, 0, 18.2] },
];
export const tommyAt = (f: number): V3 => lerpKeys(TOMMY_KEYS)(f);
/** PILOT: di kokpit P-47 saat S3a (posisi mengikuti planeAt), lalu hilang. */
export const pilotAt = (f: number): V3 => {
  const p = planeAt(f);
  return [p.x, p.y + 1.35, p.z];
};
export const schaussAt = pilotAt;
export const franklinAt = schaussAt;
export const kaptenAt = (_f: number): V3 => [-29.3, 0, 18.2];

// ---------------- P-47 dive (S3a) ----------------
export type PlaneState = { x: number; y: number; z: number; yaw: number; pitch: number; visible: boolean; spin: number };
/** P-47 menukik dari langit (40, 60, -60) ke target darat (tikungan, 2, 0, 0)
 *  selama S3a (f254-375), lalu hilang (cut ke debat). Pitch menukik -35°.
 *  spin = putaran baling-baling (rad). */
export const planeAt = (f: number): PlaneState => {
  if (f < 254 || f >= 379) return { x: 40, y: 60, z: -60, yaw: 0, pitch: 0, visible: false, spin: 0 };
  const u = smooth((f - 254) / 121);
  const x = 40 + (2 - 40) * u, y = 60 + (7 - 60) * u, z = -60 + (0 - -60) * u;
  return { x, y, z, yaw: Math.atan2(-(0 - -60), 2 - 40), pitch: -0.61 * u, visible: true, spin: f * 1.2 };
};

// ---------------- gaze line (S5) ----------------
/** Garis tatapan S5 (f882-1248): dari mata Raka ke TANGENT_POINT (tepi
 *  dalam tikungan). Terlihat jelas dalam 1 detik, tidak menutupi wajah. */
export const gazeAt = (f: number): { visible: boolean; from: V3; to: V3 } => {
  if (f < 882 || f >= 1249) return { visible: false, from: [0, 0, 0], to: [0, 0, 0] };
  const r = rakaAt(f);
  return { visible: true, from: [r[0], r[1] + 0.65, r[2]], to: TANGENT_POINT }; // mata di 1,45 m (0,8 + 0,65) — v1 +1,55 = 2,35 m, garis melayang di atas kepala
};

// ---------------- expressions per shot ----------------
export const rakaExpr = (f: number): string =>
  // S1 HOOK: "neutral" (mata dot TERBUKA, deadpan ala soldier Drive).
  f < 90 ? "neutral" : f < 247 ? "stern" : f < 375 ? "stern" : f < 587 ? "stern"
  : f < 874 ? "shock" : f < 1248 ? "stern" : f < 1442 ? "neutral" : f < 1660 ? "neutral"
  : f < 1849 ? "grin" : "neutral";
export const tommyExpr = (f: number): string =>
  f < 375 ? "neutral" : f < 496 ? "stern" : f < 587 ? "shock" : f < 874 ? "neutral"
  : f < 1088 ? "stern" : f < 1153 ? "shock" : f < 1248 ? "shock" : f < 1442 ? "stern"
  : f < 1660 ? "neutral" : f < 1849 ? "grin" : "neutral";
export const pilotExpr = (f: number): string => "stern";
export const schaussExpr = pilotExpr;
export const franklinExpr = schaussExpr;
export const kaptenExpr = (f: number): string => "stern";

// ---------------- props: motor / pesawat / gaze (compat) ----------------
export type CanState = { visible: boolean; pouring: boolean; tilt: number };
export const paintCanAt = (_f: number): CanState => ({ visible: false, pouring: false, tilt: 0 });
export const oilCanAt = paintCanAt;
export const rollerAt = (_f: number): { visible: boolean } => ({ visible: false });
export const pinkCardAt = (_f: number): { visible: boolean; held: boolean } => ({ visible: false, held: false });
export const spoonAt = (_f: number): { visible: boolean; pouring: boolean } => ({ visible: false, pouring: false });
export const pondSheenAt = (_f: number): number => 0;
export const pourSheenAt = (_f: number): number => 0;
export const macroSheenAt = (_f: number): number => 0;
export const calmSheenAt = (_f: number): number => 0;
export const shoeAt = (_f: number) => ({ visible: false, x: 0, y: 0, z: 0, rot: 0 });
export const ballAt = shoeAt;
export const kiteAt = shoeAt;
export const bannerAt = (_f: number) => ({ visible: false, y: -0.5, sway: 0 });

// ---------------- crowd (penonton di pull-off + pinggir jalan) ----------------
export const crowdPos = (i: number): [number, number] => {
  const xs = [-33, -27, -34, -26, -32, -28];
  const zs = [19.5, 19.8, 21, 21.2, 20.2, 20.6];
  return [xs[i % xs.length], zs[i % zs.length]];
};
export const porchPos = (i: number): [number, number] => crowdPos(i);
/** Penonton latar di PULL-OFF (x -34..-26, z 19,5..21,2) — di belakang duo,
 *  jauh dari motor parkir (-31,8, 17,6) dan dari garis pandang S4. */
export const DECK_CREW: [number, number][] = [
  [-33, 19.5], [-27, 19.8], [-34, 21], [-26, 21.2], [-32, 20.2], [-28, 20.6],
  [-33.5, 20.8], [-26.5, 19.6], [-31, 21.4], [-29, 21.6],
];
export const PIER_CREW: [number, number][] = [
  [-33, 19.5], [-27, 19.8], [-34, 21], [-26, 21.2], [-28, 20.6],
];
export const CROWD: [number, number][] = DECK_CREW;
/** Pengendara/penonton di pinggir tikungan (selain Tommy S5) — 4 orang. */
export const CELL_CREW: [number, number][] = [
  [-10, 17.5], [6, 12], [-8, -18], [10, -6],
];

// ---------------- camera shake / rest ----------------
/** Camera shake: 0 di video ini (tidak ada benturan/ledakan — motor tidak
 *  menabrak guardrail, hanya mendekatinya). */
export const shakeAt = (_f: number): number => 0;
/** Onetake float envelope: 1 normal, smoothstep ke 0 dalam 12 f sebelum rest,
 *  0 selama rest (kamera DIAM TOTAL f1905-1935). */
export const floatEnv = (f: number): number => {
  if (f >= REST.a) return 0;
  if (f >= REST.a - 12) {
    const u = (f - (REST.a - 12)) / 12;
    return 1 - (u * u * (3 - 2 * u));
  }
  return 1;
};
/** Rest benar (Onetake): S7c kamera DIAM TOTAL f1905-1935 (30 f, 1 dtk),
 *  crane selesai f1903, lalu hold diam. */
export const REST = { a: 1905, b: 1935 };

// ---------------- SHOTS ----------------
export type ShotDef = {
  n: number; a: number; b: number; light: "day" | "calm" | "silver" | "golden";
  crowd?: "hook" | "ship" | "debate" | "pond" | "pour" | "macro" | "calm" | "lifeboat" | "callback" | "cta";
  onetake?: { carry: string; inFrame: string; concept: string };
  sunDiscAz?: number; sunDiscEl?: number;
};
export const SHOTS: ShotDef[] = [
  { n: 1, a: 0, b: 90, light: "day", crowd: "hook",
    onetake: { carry: "Raka + motor + guardrail — hook besar jadi jangkar tiap shot berikut",
      inFrame: "Raka close-up 65%, wajah besar + helm + mata terkunci ke guardrail + motor",
      concept: "Mata dulu, guardrail kemudian: pengendara menatap yang ditakutinya" } },
  { n: 2, a: 97, b: 247, light: "day", crowd: "ship",
    onetake: { carry: "Jalan + guardrail (tikungan utuh dari udara)",
      inFrame: "Jalan + guardrail + lembah + pinus + motor kecil masuk tikungan",
      concept: "Dari udara: satu tikungan, satu guardrail, satu kesalahan" } },
  { n: 3, a: 254, b: 375, light: "day", crowd: "ship",
    onetake: { carry: "Pesawat + arah menukik (jatuh ke tanah → debat)",
      inFrame: "P-47 menukik + baling-baling + pilot di kokpit + target darat",
      concept: "1944: pilot menatap targetnya sampai menabraknya" } },
  { n: 4, a: 379, b: 587, light: "day", crowd: "debate",
    onetake: { carry: "Duo + motor parkir",
      inFrame: "Raka vs Tommy berhadapan, motor parkir + pinus di belakang",
      concept: "Dua kepala beradu di pinggir jalan: pilot menabrak target sendiri?" } },
  { n: 5, a: 594, b: 874, light: "day", crowd: "pour",
    onetake: { carry: "Motor + guardrail (makin dekat)",
      inFrame: "Motor miring salah + guardrail mendekat + roda menempel aspal",
      concept: "Motor mengikuti mata: menatap guardrail, melayang ke guardrail" } },
  { n: 6, a: 882, b: 1248, light: "day", crowd: "macro",
    onetake: { carry: "Motor + gaze line (garis cahaya ke tangent point)",
      inFrame: "Motor + garis tatapan + tangent point + Tommy menunjuk",
      concept: "1994: mata memimpin 0,8 detik, setir mengikuti" } },
  { n: 7, a: 1255, b: 1442, light: "day", crowd: "macro",
    onetake: { carry: "Mata Raka (subjek sama)",
      inFrame: "Makro: mata Raka menyempit; pull-back: motor + tikungan",
      concept: "Di bawah stres, otak menyempit: hanya ancaman yang terlihat" } },
  { n: 8, a: 1449, b: 1660, light: "day", crowd: "calm",
    onetake: { carry: "Motor + jalan keluar tikungan",
      inFrame: "Motor mengambil tikungan benar + jalan keluar + lembah",
      concept: "Luckily / Unluckily: menatap menjauh justru menyelamatkan" } },
  { n: 9, a: 1664, b: 1849, light: "day", crowd: "callback",
    onetake: { carry: "Duo (wajah) — debat penutup menatap menjauh",
      inFrame: "Kedua wajah + senyum Raka",
      concept: "Jalan yang diinginkan, bukan dinding yang ditakuti" } },
  { n: 10, a: 1854, b: 1935, light: "golden", crowd: "cta",
    onetake: { carry: "Jalan + lembah golden hour — duo berjalan menjauh, lalu diam",
      inFrame: "Tikungan utuh + lembah + duo kecil di pull-off",
      concept: "Duo berjalan menjauh di golden hour — lalu kamera diam, cerita selesai" } },
];
export const XFADE: Record<number, number> = {};
export const shotAt = (f: number): number => {
  for (let i = SHOTS.length - 1; i >= 0; i--) if (f >= SHOTS[i].a) return SHOTS[i].n;
  return 1;
};
/** Cahaya per frame: siang cerah ("day") semua shot kecuali S7c golden hour. */
export const lightAt = (f: number): "day" | "calm" | "silver" | "golden" => {
  if (f >= 1854) return "golden";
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
export const CAMERA_CONCEPT = "Satu kamera terus mengikuti tatapan Raka — dari mata yang terkunci ke guardrail, menukik bersama pesawat WWII, lalu dilepas ke jalan keluar tikungan.";

// ---------------- camera (Onetake: satu kamera terus per scene, carry tiap batas) ----------------
// Kurva (t80): follow sineInOut, whip expoInOut, snap expoOut (t80 0,23),
// settle spring. Satu rest benar f1905-1935. Variasi panjang shot:
// terpendek S1 90 f, terpanjang S5 366 f.
export const S1_CU = lowAngle([-14, 0, 13], 3.3, 1.6, { azDeg: 155, lookY: 1.05, fov: 38, creep: 0.10 }); // kamera UTARA (az 155): latar = guardrail + lembah — Raka menatap guardrail, guardrail HARUS terlihat di hook
// S2: fly-over drone tikungan (start tinggi di barat-daya -> turun ke atas apex).
export const S2_HIGH = { pos: [-22, 20, 32] as V3, look: [-6, 0.5, 8] as V3, fov: 50 };
export const S2_LOW = { pos: [-4, 14, 24] as V3, look: [2, 0.5, 0] as V3, fov: 50 };
// S3a: kamera di samping jalur nukik pesawat, menatap pesawat yang menukik.
export const S3A_HIGH = { pos: [24, 34, -28] as V3, look: [38, 55, -55] as V3, fov: 46 };
export const S3A_LOW = { pos: [16, 16, -12] as V3, look: [8, 12, -6] as V3, fov: 46 };
// S3b: orbit two-shot debat di pull-off, radius 2,9, busur 14°.
export const S3B_CAM = orbit3d([-30, 0, 18.2], 3.4, 1.9, 14, 6.93, { startAzDeg: -7, lookY: 1.15, fov: 55 });
// S4: tracking samping mengikuti motor yang drift (kamera di selatan jalan).
export const S4_TRACK = pushIn3d(
  // targetAt memberi t dalam DETIK (u * dur) — kalikan FPS jadi frame
  (t: number) => { const b = bikeAt(594 + t * FPS); return [b.x, 0, b.z] as V3; },
  4.5, 4.5, 9.33, { azDeg: 180, elevDeg: 10, lookY: 1.0, fov: 52 },
);
// S5: crane down dari atas tikungan ke medium (menatap gaze line + motor).
export const S5_HIGH = { pos: [-6, 16, 20] as V3, look: [0, 0.5, 2] as V3, fov: 48 };
export const S5_LOW = { pos: [-2, 5, 12] as V3, look: [0, 0.8, 2] as V3, fov: 48 };
// S6: makro mata Raka (parkir (-14,13)) -> pull-back wide tikungan.
export const S6_MACRO = { pos: [-12.2, 1.7, 14.8] as V3, look: [-14, 1.35, 13] as V3, fov: 40 };
export const S6_MACRO_CLOSE = { pos: [-12.6, 1.6, 14.4] as V3, look: [-14, 1.35, 13] as V3, fov: 38 };
export const S6_WIDE = { pos: [-14, 5, 22] as V3, look: [-12, 1, 10] as V3, fov: 46 }; // motor + jalan di depan (v1 apex — motor keluar frame)
// S7a: pull-back mengikuti motor keluar tikungan (dari medium ke wide).
export const S7A_CAM = pushIn3d(
  // targetAt memberi t dalam DETIK — kalikan FPS jadi frame (pola S4_TRACK)
  (t: number) => { const b = bikeAt(1449 + t * FPS); return [b.x, 0, b.z] as V3; },
  5.0, 9.0, 7.03, { azDeg: 140, elevDeg: 14, lookY: 1.0, fov: 45 },
); // pull-back mengikuti motor keluar tikungan (v1 target tetap — motor keluar frame)
// S7b: push-in lambat medium -> CU dua wajah di pull-off.
export const S7B_CAM = pushIn3d([-30, 0, 18.2], 4.6, 2.9, 6.17, { azDeg: 0, elevDeg: 6, lookY: 1.0, fov: 52 });
// S7c: crane naik vertikal di atas tikungan + REST DIAM f1905-1935.
export const S7C_TOP = { pos: [-30, 1.5, 21.5] as V3, look: [-30, 1.2, 18.2] as V3, fov: 44 }; // mulai di akhir S7B (onetake)
export const S7C_HIGH = { pos: [-30, 8, 26] as V3, look: [-30, 1.0, 18.2] as V3, fov: 44 }; // naik + mundur: duo + pull-off + jalan + golden sky

export const S1_CAM = toCamFn((u: number) => {
  return S1_CU(u);
}, 0, 90);
export const S2_CAM = toCamFn((u: number) => {
  // Drone mengikuti motor mendekati tikungan (v1: kamera 12 m + tatap
  // 12 m ke depan — motor jatuh di bawah frame). Sekarang drone rendah
  // (7 -> 5 m) di barat-daya motor, tatap = motor — motor tengah frame,
  // guardrail + tikungan di depan tetap terlihat.
  const f = 97 + u * 150;
  const b = bikeAt(f);
  const h = 7 - 2 * smooth(u);
  return {
    pos: [b.x - 6, h, b.z + 8] as V3,
    look: [b.x, 0.8, b.z] as V3,
    fov: 50,
  };
}, 97, 150);
export const S3A_CAM = toCamFn((u: number) => {
  // kamera mengejar pesawat: pos + look mengikuti planeAt (dengan lag 0,1 dtk)
  const pf = 254 + u * 121;
  const p = planeAt(Math.min(375, pf));
  const pl = planeAt(Math.min(375, pf + 3));
  const a = S3A_HIGH;
  return {
    pos: [a.pos[0] + (p.x * 0.4 - 14), a.pos[1] * (1 - u) + (p.y + 11) * u, a.pos[2] + (p.z * 0.3 - 9)] as V3,
    look: [pl.x, pl.y, pl.z] as V3,
    fov: 50,
  };
}, 254, 121);
export const S4_CAM = toCamFn((u: number) => S4_TRACK(u), 594, 280);
export const S5_CAM = toCamFn((u: number) => {
  // Tracking motor, kamera di SISI KANAN motor 15 m (sisi luar tikungan)
  // — garis tatapan terlihat dari samping (panjang). Tatap = TITIK TENGAH
  // motor-cincin (v1 tatap=motor: cincin di luar frame; v1 8 m: motor
  // keluar frame). Keduanya muat di 9:16 dari 15 m.
  const f = 882 + u * 366;
  const b = bikeAt(f);
  const rx = Math.sin(b.yaw), rz = Math.cos(b.yaw); // sisi kanan motor
  const tx = TANGENT_POINT[0], tz = TANGENT_POINT[2];
  const h = 10 - 2 * smooth(u);
  return {
    pos: [b.x + rx * 15, h, b.z + rz * 15] as V3,
    look: [(b.x + tx) / 2, 0.6, (b.z + tz) / 2] as V3,
    fov: 50,
  };
}, 882, 366);
export const S6_CAM = toCamFn((u: number) => {
  if (u < 0.3) {
    const g = smooth(u / 0.3);
    const a = S6_MACRO, b = S6_MACRO_CLOSE;
    return {
      pos: [a.pos[0] + (b.pos[0] - a.pos[0]) * g, a.pos[1] + (b.pos[1] - a.pos[1]) * g, a.pos[2] + (b.pos[2] - a.pos[2]) * g] as V3,
      look: [a.look[0] + (b.look[0] - a.look[0]) * g, a.look[1] + (b.look[1] - a.look[1]) * g, a.look[2] + (b.look[2] - a.look[2]) * g] as V3,
      fov: a.fov + (b.fov - a.fov) * g,
    };
  }
  const g = smooth((u - 0.3) / 0.7);
  const a = S6_MACRO_CLOSE, b = S6_WIDE;
  return {
    pos: [a.pos[0] + (b.pos[0] - a.pos[0]) * g, a.pos[1] + (b.pos[1] - a.pos[1]) * g, a.pos[2] + (b.pos[2] - a.pos[2]) * g] as V3,
    look: [a.look[0] + (b.look[0] - a.look[0]) * g, a.look[1] + (b.look[1] - a.look[1]) * g, a.look[2] + (b.look[2] - a.look[2]) * g] as V3,
    fov: a.fov + (b.fov - a.fov) * g,
  };
}, 1255, 187);
export const S7C_CAM = toCamFn((u: number) => {
  const g = smooth(Math.min(1, (u * 81) / 49));
  const a = S7C_TOP, b = S7C_HIGH;
  return {
    pos: [a.pos[0] + (b.pos[0] - a.pos[0]) * g, a.pos[1] + (b.pos[1] - a.pos[1]) * g, a.pos[2] + (b.pos[2] - a.pos[2]) * g] as V3,
    look: [a.look[0] + (b.look[0] - a.look[0]) * g, a.look[1] + (b.look[1] - a.look[1]) * g, a.look[2] + (b.look[2] - a.look[2]) * g] as V3,
    fov: a.fov + (b.fov - a.fov) * g,
  };
}, 1854, 81);
export const CAMS: { a: number; b: number; cam: (f: number) => { pos: V3; look: V3; fov: number } }[] = [
  { a: 0, b: 90, cam: S1_CAM },
  { a: 97, b: 247, cam: S2_CAM },
  { a: 254, b: 375, cam: S3A_CAM },
  { a: 379, b: 587, cam: toCamFn(S3B_CAM, 379, 208) },
  { a: 594, b: 874, cam: S4_CAM },
  { a: 882, b: 1248, cam: S5_CAM },
  { a: 1255, b: 1442, cam: S6_CAM },
  { a: 1449, b: 1660, cam: toCamFn(S7A_CAM, 1449, 211) },
  { a: 1664, b: 1849, cam: toCamFn(S7B_CAM, 1664, 185) },
  { a: 1854, b: 1935, cam: S7C_CAM },
];
export const camAt = (f: number): { pos: V3; look: V3; fov: number } => {
  for (const c of CAMS) if (f >= c.a && f <= c.b) return c.cam(f);
  // di sela shot (gap 5-8 f): tahan kamera shot sebelumnya
  for (let i = CAMS.length - 1; i >= 0; i--) if (f > CAMS[i].b) return CAMS[i].cam(CAMS[i].b);
  return CAMS[0].cam(0);
};
export const keyEnd = (f: number): { pos: V3; look: V3; fov: number } => camAt(f);
export const SHAKES: Record<number, number> = {};
export const ANGLE_PLAN: { shot: number; angle: string; move: string; curve: string; target: V3; start: V3; end: V3; fov: number; inFrame: string; carry: string; concept: string }[] = [
  { shot: 1, angle: "low", move: "close-up ditahan (slow push-in, tanpa reveal)", curve: "sineInOut, creep 10% sepanjang shot", target: [-14, 1.05, 13], start: [-11.4, 1.6, 16.6], end: [-11.6, 1.6, 16.2], fov: 38, inFrame: "Raka close-up 65-70% sepanjang hook, wajah + helm + mata terkunci ke guardrail, motor + jalan di belakang", carry: "Raka + motor + guardrail — hook besar jadi jangkar tiap shot berikut", concept: "Mata dulu, guardrail kemudian: pengendara menatap yang ditakutinya" },
  { shot: 2, angle: "high", move: "fly-over drone tikungan (crane turun mengikuti lengkung jalan)", curve: "ease dipercepat 1-(1-u)^1,6", target: [-6, 0.5, 8], start: [-22, 20, 32], end: [-4, 14, 24], fov: 50, inFrame: "Jalan + guardrail + lembah + pinus + motor kecil masuk tikungan", carry: "Jalan + guardrail (tikungan utuh dari udara)", concept: "Dari udara: satu tikungan, satu guardrail, satu kesalahan" },
  { shot: 3, angle: "high", move: "tilt down mengejar P-47 menukik", curve: "sineInOut (kamera mengejar pesawat)", target: [20, 30, -30], start: [24, 34, -28], end: [16, 16, -12], fov: 46, inFrame: "P-47 menukik + baling-baling + pilot di kokpit + target darat", carry: "Pesawat + arah menukik (jatuh ke tanah → debat)", concept: "1944: pilot menatap targetnya sampai menabraknya" },
  { shot: 4, angle: "eye", move: "orbit 14° di pull-off", curve: "sineInOut", target: [-30, 1.1, 18.2], start: [-30.35, 1.9, 21.1], end: [-29.65, 1.9, 21.1], fov: 55, inFrame: "Raka + Tommy two-shot medium (duo 75% lebar frame), motor parkir + pinus", carry: "Duo + motor parkir", concept: "Dua kepala beradu di pinggir jalan: pilot menabrak target sendiri?" },
  { shot: 5, angle: "eye", move: "tracking samping mengikuti motor drift (dolly sejajar jalan)", curve: "sineInOut", target: [0, 1.0, 2], start: [-9.5, 1.8, 17.5], end: [12, 1.8, 2.5], fov: 52, inFrame: "Motor miring salah + guardrail mendekat + roda menempel aspal", carry: "Motor + guardrail (makin dekat)", concept: "Motor mengikuti mata: menatap guardrail, melayang ke guardrail" },
  { shot: 6, angle: "high", move: "crane-down (atas tikungan → medium gaze line)", curve: "sineInOut", target: [0, 0.5, 2], start: [-6, 16, 20], end: [-2, 5, 12], fov: 48, inFrame: "Motor + garis tatapan + tangent point + Tommy menunjuk", carry: "Motor + gaze line (garis cahaya ke tangent point)", concept: "1994: mata memimpin 0,8 detik, setir mengikuti" },
  { shot: 7, angle: "high", move: "push-in makro mata lalu pull-back wide tikungan", curve: "sineInOut (push-in) + sineInOut (pull-back)", target: [-14, 1.35, 13], start: [-12.2, 1.7, 14.8], end: [-8, 6, 22], fov: 40, inFrame: "Makro: mata Raka menyempit + helm; pull-back: motor + tikungan", carry: "Mata Raka (subjek sama)", concept: "Di bawah stres, otak menyempit: hanya ancaman yang terlihat" },
  { shot: 8, angle: "eye", move: "tracking + pull-back mengikuti motor keluar tikungan", curve: "sineInOut", target: [-2, 1.0, -8], start: [-6.5, 2.0, -3], end: [-9, 3.2, 1], fov: 45, inFrame: "Motor mengambil tikungan benar + jalan keluar + lembah", carry: "Motor + jalan keluar tikungan", concept: "Luckily / Unluckily: menatap menjauh justru menyelamatkan" },
  { shot: 9, angle: "eye", move: "push-in lambat di pull-off (medium → CU dua wajah)", curve: "sineInOut", target: [-30, 1.0, 18.2], start: [-30, 1.48, 22.8], end: [-30, 1.30, 21.1], fov: 52, inFrame: "Kedua wajah + senyum Raka", carry: "Duo (wajah) — debat penutup menatap menjauh", concept: "Jalan yang diinginkan, bukan dinding yang ditakuti" },
  { shot: 10, angle: "high", move: "crane-up pelan di atas tikungan menatap duo + REST DIAM f1905-1935", curve: "sineInOut, lalu NOL (rest)", target: [-6, 0.5, 4], start: [-14, 12, 26], end: [-14, 26, 26], fov: 44, inFrame: "Tikungan utuh + lembah + duo kecil di pull-off", carry: "Jalan + lembah golden hour — duo berjalan menjauh, lalu diam", concept: "Duo berjalan menjauh di golden hour — lalu kamera diam, cerita selesai" },
];
export const BEATS: Beat[] = [
  { id: 1, kind: "hook" }, { id: 2, kind: "establishing" }, { id: 3, kind: "emosi" },
  { id: 4, kind: "emosi" }, { id: 5, kind: "aksi" }, { id: 6, kind: "aksi" },
  { id: 7, kind: "emosi" }, { id: 8, kind: "klimaks" }, { id: 9, kind: "emosi" },
  { id: 10, kind: "penutup" },
];
export const ANGLE_PLAN_AUTO = anglePlan(BEATS);
