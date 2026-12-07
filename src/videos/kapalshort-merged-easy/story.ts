// KapalShort Merged — "The Ship With a Giant Nose" (CONTOH — TIDAK DI-UPLOAD).
// 720x1280, 30 fps, TOTAL 1792 frame (59,72 dtk — dari audio-status.json /
// segments.json, BUKAN 1800). 10 shot = 10 segmen naskah (storyboard 1:1).
// Batas scene AKTUAL dari voice-en/segments.json (bukan estimasi SCRIPT.md):
//   S1 0.000-5.294 | S2 5.594-11.313 (narasi + dialog CAPTAIN Vincent)
//   S3 11.613-16.699 | S4 16.999-20.712 | S5 21.012-24.938 | S6 25.238-30.516
//   S7 30.816-36.784 | S8 37.084-42.704 (narasi + dialog WELDER Briggs)
//   S9 43.004-51.955 | S10 52.255-59.717.
// Dialog windows (segments.json): CAPTAIN f293-339 (9.783-11.313 dtk),
// WELDER f1240-1281 (41.331-42.704 dtk). Lip-sync 4,2 Hz untuk KEDUA dialog.
// FAKTA bulbous bow terverifikasi (Wikipedia "Bulbous bow", lihat SCRIPT.md):
// mekanisme S9 = destructive interference (crest gelombang haluan + trough
// gelombang bulb saling meniadakan), hemat bahan bakar 12-15%.
// KOREKSI GAYA KAMERA (Kondo, 7 Des ~15:57 WIB — MENANG atas FOV 38 di
// SHOT_SPEC.md): FOV wide 50 / medium 45-50 / close-up 35-40 per jenis shot
// (S1 CU -> 38; wide perjalanan -> 50; medium two-shot dialog -> 46-48).
// Satu gerak lambat per scene + handheld mikro ±0,004 (di world.ts, pola
// pabrik) + ritme low-angle pembuka -> medium two-shot dialog -> wide
// perjalanan -> cutaway penjelasan -> top-down/wide penutup.
// 7 sudut berbeda, tidak ada dua shot berurutan dari sudut sama.
// CHARACTERS: registri CharDef pola template KapalShort v2 (SKILL-
// kapalshort-template.md §1a-b): captain / welder / sailor. Karakter yang
// id-nya tidak ada di registri = BUILD GAGAL (throw), bukan hilang diam-diam.
// 2.98D v2 (Kondo 6 Des 2026 ~16:30 WIB, DISETUJUI): semua draw karakter
// dibungkus apply298 v2 (toon.ts) dan pool key membawa `|298`.
// GAYA DUDUK (Kondo 6 Des 2026 ~17:54 WIB): yang duduk/rebahan menghadap
// BELAKANG (punggung ke kamera) kecuali shot yang butuh wajah; WELDER S8
// REBAHAN beneran (badan horizontal, mata tertutup, di atas tumpukan batu
// bara) — bukan duduk tegak.
// PERANGKAP (PROGRESS.md prep): bulb UNGU HANYA di S2 (tag purpleBulb) —
// S1/S9 bulb HARUS merah; asap cerobong S4/S5 HARUS GELAP (batu bara), bukan
// putih; S9 satu shot orbit 9,6 dtk — animasi gelombang HARUS berubah tiap
// 2-3 dtk (crest naik + trough turun -> bertemu -> datar); foto 02 (RMS
// Oceanic) hitam-putih hanya untuk BENTUK lambung, jangan tiru paletnya.
// DUNIA HARUS BANYAK: 8-12 pekerja galangan, 8-10 pelaut, 6-8 bebek, 5-7
// camar, 8-12 kapal pelabuhan, 90+ bongkah batu bara — JANGAN tiru kesepian
// template. Tanpa teks/label di video, tanpa watermark, tanpa UI end card.
import {
  lowAngle, highAngle, pushIn3d, ots, toCamFn, trackingSide, orbit3d, craneUp,
  anglePlan,
} from "./camera3d";
import type { Beat, AngleChoice } from "./camera3d";

export const FPS = 30;
export const TOTAL = 1792; // 59,72 dtk x 30 fps (ceil 59,717*30); BUKAN 1800
export const D0 = 0;
export const GATE_X = -30; // unused (kept for import compat)
export const FLAG_X = 30; // unused
export const FLAG_Z = 10; // unused
export const SIGN_X = -70; // unused
export const ARSENAL_X = 28; // unused
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- CharDef registry (pola template KapalShort v2 §1a) ----------------
export type CharDef = {
  name: string; body: string; legs: string; shoes: string; skin: string;
  hat: "captain" | "cap" | "hair" | "none"; hatColor: string; visor?: string;
  mustache?: string; brow: string; browThick: number; buttons?: string;
  pocket?: string; scale: number;
};
export const CHARACTERS: Record<string, CharDef> = {
  captain: {
    name: "Captain Hale", body: "#1A237E", legs: "#111111", shoes: "#111111",
    skin: "#F5F5F5", hat: "captain", hatColor: "#F5F5F5", mustache: "#FAFAFA",
    brow: "#EEEEEE", browThick: 0.05, buttons: "#FFC107", scale: 1.0,
  },
  welder: {
    name: "Welder Joe", body: "#FF8F00", legs: "#FF8F00", shoes: "#6D4C41",
    skin: "#FFE0BD", hat: "cap", hatColor: "#616161", visor: "#2E7D32",
    brow: "#4E342E", browThick: 0.03, pocket: "#E65100", scale: 0.92,
  },
  sailor: {
    name: "Pelaut galangan/dek (crowd)", body: "#37474F", legs: "#263238",
    shoes: "#111111", skin: "#FFE0BD", hat: "cap", hatColor: "#455A64",
    brow: "#4E342E", browThick: 0.03, scale: 0.95,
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
  { pos: [-0.7, 0, 0], rotY: 0.25 },
  { pos: [0.8, 0, 0.2], rotY: -0.3 },
  { pos: [-2.2, 0, -0.8], rotY: 0.4 },
  { pos: [2.4, 0, -0.8], rotY: -0.4 },
];
export type CastMember = { who: string; action: string; pos?: V3; rotY?: number; scale?: number };
/** cast per shot (SHOT_SPEC.md) — slot otomatis bila pos tidak diisi. */
export const CAST: Record<number, CastMember[]> = {
  1: [{ who: "captain", action: "point", pos: [0, 0, 0.5], rotY: -0.15 }],
  2: [
    // POSISI AKTUAL di stage() cast.ts (CAST hanya dokumentasi/validasi):
    // kapten -0,45 / welder +0,45 (rapat, tengah frame).
    { who: "captain", action: "point", pos: [-0.45, 0, 0.45], rotY: 0.25 },
    { who: "welder", action: "shrug", pos: [0.45, 0, 0.6], rotY: -0.3 },
  ],
  3: [
    { who: "captain", action: "idle", pos: [-31.5, 0, 1.5], rotY: 0.3 },
    { who: "welder", action: "shovel", pos: [-29.5, 0, -2.5], rotY: -0.3 },
  ],
  4: [
    { who: "captain", action: "walk", pos: [-0.7, 0, 0], rotY: 0.25 },
    { who: "welder", action: "walk", pos: [0.8, 0, 0.2], rotY: -0.3 },
  ],
  5: [
    // POSISI AKTUAL di stage() cast.ts: kapten (23,3, 0,5), welder (24,8, 0,3).
    { who: "captain", action: "point", pos: [23.3, 0, 0.5], rotY: 0.25 },
    { who: "welder", action: "idle", pos: [24.8, 0, 0.3], rotY: -0.3 },
  ],
  6: [{ who: "captain", action: "idle", pos: [-2, 5.1, 30], scale: 0.7 }],
  7: [{ who: "captain", action: "point", pos: [-2, 5.1, 30], scale: 0.7 }],
  8: [
    { who: "captain", action: "shovel", pos: [-30.5, 0, 1.5], rotY: 0.3 },
    { who: "welder", action: "lie", pos: [-29, 0.9, 1.0], rotY: -0.2 },
  ],
  9: [], // TANPA karakter — disengaja (mekanisme murni visual, PROGRESS.md #7)
  10: [
    // POSISI AKTUAL di stage() cast.ts: di ATAS dermaga (y=0,7), ujung utara z=25,5.
    { who: "captain", action: "wave", pos: [-31, 0.7, 25.5], rotY: 0.1 },
    { who: "welder", action: "wave", pos: [-29.7, 0.7, 25.5], rotY: -0.1 },
  ],
};
/** cast shot ini, sudah divalidasi ke registri (throw bila id tidak dikenal). */
export const castFor = (id: number): (CastMember & { pos: V3; rotY: number })[] =>
  (CAST[id] ?? []).map((m, i) => {
    charDef(m.who);
    const slot = SLOTS[i % SLOTS.length];
    return { ...m, pos: m.pos ?? slot.pos, rotY: m.rotY ?? slot.rotY };
  });

// ---------------- world layout (metres, y=0 lantai/dek/air) ----------------
// YARD (galangan) x -14..14, z -12..10 | BOILER x -40..-20, z -8..8 |
// DECK x 14..34, z -10..8 | OCEAN x -20..20, z 20..44 |
// UNDERWATER x 14..34, z 20..44, y -6..2 | HARBOR x -44..-14, z 20..44.
export const YARD_HULL: [number, number] = [0, -11];  // lambung raksasa, haluan ke selatan (+z); muka lambung z=-2
export const YARD_BULB: V3 = [0, 0.5, -1.2];          // bulb baja MERAH Ø ~2 m DI DEPAN muka lambung (ujung depan z=0,25, di belakang Kapten)
export const BOILER_HOME: [number, number] = [-30, -6.5]; // 3 tungku di dinding utara
export const COAL_PILE: [number, number] = [-27, 0.5];    // tumpukan batu bara 90+ bongkah
export const DECK_HOME: [number, number] = [24, 0];       // dek kayu, api furnitur di (24,0,-1)
export const DECK_FIRE: [number, number] = [24, -1];
export const OCEAN_HOME: [number, number] = [0, 32];      // laut + lambung (haluan ke barat)
export const OCEAN_SHIP: V3 = [0, 1.0, 30];
export const WAVE_POS: V3 = [2, 0, 32];                   // gelombang haluan raksasa S7
export const UW_BULB: V3 = [24, -1.2, 33];                // bulb bawah air S9 (cutaway)
export const UW_HULL: V3 = [24, 1.6, 31];
export const HARBOR_PIER: [number, number] = [-30, 27];   // dermaga S10
// compat names (world.ts/cast.ts pola pabrik)
export const CAMP: [number, number] = [0, 0.5];
export const TABLE_POS: [number, number] = [0, 0.5];
export const CHAIR_POS: [number, number] = [0, 0.5];
export const TENT_POS: [number, number] = [0, -5];
export const CALENDAR_POS: [number, number] = [0, -7.9];
export const SURFACE: [number, number] = [0, 32];
export const TEXAS: [number, number] = [24, 0];
export const MOUTH: [number, number] = [0, 32];
export const JAKE_HOME: [number, number] = [0, 0.5];
export const MACHINE_POS: [number, number] = [-30, -6.5];
export const STOOL_POS: [number, number] = [-27, 0.5];
export const FEY_HOME: [number, number] = [-30, -6.5];
export const BELL_POS: [number, number] = [-30, 27];
export const CLARK_HOME: [number, number] = [-29, -0.5];
export const MRI_POS: [number, number] = [0, 32];
export const MONITOR_POS: [number, number] = [24, -1];
export const SKINNER_HOME: [number, number] = [24, 0];
export const SKINNER_BOX: [number, number] = [24, -1];
export const STRIP_POS: [number, number] = [-2.5, 3.5];
export const SCALE_POS: [number, number] = [3.5, -2.5];
export const VAULT_POS: [number, number] = [2.5, 1.8];
export const LENA_POS: [number, number] = [1.3, -2.5];

// ---------------- story beats (frames at 30 fps, from segments.json) ----------------
export const BULB_W = 0;        // "BULB!" — kata pertama, f0 (subtitle ≤0,5 dtk)
export const PURPLE_W = 293;    // dialog CAPTAIN mulai (9.783 dtk)
export const CAPTAIN_END = 339; // dialog CAPTAIN selesai (11.313 dtk)
export const WAKE_W = 1240;     // dialog WELDER mulai (41.331 dtk)
export const WELDER_END = 1281; // dialog WELDER selesai (42.704 dtk)
export const SECRET_W = 1290;   // "But here is the secret" — S9 mulai (43.004 dtk)
export const CANCEL_W = 1401;   // crest + trough BERTEMU (f~1400, tengah S9)
export const SUBSCRIBE = 1724;  // "subscribe," (~57,5 dtk)
export const SHARE_LAST = 1791; // "share." — kata terakhir (59.717 dtk)
// compat aliases
export const YEAR156 = 0; export const NAME_LIVES = 0; export const TODAY = SHARE_LAST;
export const CTA = SUBSCRIBE; export const MALUKU = 0; export const SPICE = 0; export const THOMAS = 0;
export const SANIRI_DAY = 0; export const NAME = 0; export const MORNING = 0;
export const WALL = 0; export const FALL_WORD = 0; export const RESIDENT = 0;
export const MARTHA = 0; export const DUTCH300 = 0;
export const HABIS = 0; export const WIPE = 0; export const IMAGINE = 0;
export const ONE_FORT = 0; export const THAT_IS = 0; export const ARREST = 0;
export const BETRAYED_W = 0; export const AGE34 = 0;
export const IN_W = 0; export const CLOCK_END = 0; export const NO_W = 0; export const ITSELF = 0;
export const NAME_W = 0; export const CLIMBED = 0; export const FIELD_PHONE = 0; export const DATE_W = 0;
export const EVERY_W = 0; export const COUNT_W = 0; export const TWO_MIN = 0; export const ONE_W = 0;
export const FIVE_COUNT = 0; export const TOOK_W = 0; export const PHONE_RANG = 0; export const MICHEL_TIM = 0;
export const TEST_OVER = 0; export const THATS_W = 0; export const AUG20_W = 0; export const LOST_W = 0;
export const HALF_W = 0; export const TEN_W = 0; export const TEXAS_W = 0; export const ROCKS_W = 0;
export const LIVES_W = 0; export const DAY_LAST = SHARE_LAST;

// ---------------- animated world state ----------------
export const FLASHES: number[] = [];
export const flashAt = (_f: number): number => 0;
export const flashU = flashAt;
export const fogAt = (_f: number): number => 0;
export const gateOpenAt = (_f: number): number => 0;
export const flagDropAt = (_f: number): number => 0;
export const islandAt = (_i: number, _f: number): number => 0;
/** Api tungku berkedip dari DUA sinus beda frekuensi (pola template §1d):
 *  sin(f*0.7)*0.8 + sin(f*1.9)*0.5 — hidup, bukan statis/mekanis. */
export const furnaceAt = (f: number): number =>
  0.72 + 0.2 * Math.sin(f * 0.7) + 0.12 * Math.sin(f * 1.9);
export const fireAt = (f: number): number => furnaceAt(f);
export const emberAt = (f: number): number => furnaceAt(f);
/** Tumpukan batu bara MENYUSUT S3 -> S8 (kontinuitas): 1,0 di S3, 0,55 di S8. */
export const coalAt = (f: number): number => {
  if (f < 510) return 1;
  if (f < 630) return 0.9;
  if (f < 1113) return 0.7;
  if (f >= 1290) return 0.5;
  return 0.7 - 0.15 * smooth((f - 1113) / 177);
};
/** Asap cerobong: GELAP (batu bara) — S4 penuh, S5 menipis (batu bara habis). */
export const smokeAt = (f: number): number => {
  if (f < 510) return 0;
  if (f < 630) return 1;
  if (f < 757) return 0.25;
  return 0;
};
/** Uap keluar dari kepala CAPTAIN saat kesal (S1, mulai f~15). */
export const steamAt = (f: number): number => {
  if (f < 15 || f >= 168) return 0;
  return smooth((f - 15) / 20);
};
/** Siklus menyekop 0..1 (sekop masuk tumpukan -> angkat -> tuang ke tungku),
 *  satu sekopan ~40 frame. */
export const shovelAt = (f: number, start: number): number =>
  ((f - start) % 40) / 40;
/** S4: CAPTAIN + WELDER berjalan MAJU di atas dek (+x), 1,2 m/dtk — posisi
 *  BENAR-BENAR berpindah (bukan jalan di tempat). */
export const walkXAt = (f: number): number => {
  if (f < 510) return 19;
  if (f >= 630) return 23.8;
  return 19 + 1.2 * ((f - 510) / 30);
};
/** S5: furnitur masuk api — kursi 1 jatuh f~640, kursi 2 f~665, meja f~700;
 *  api membesar tiap furnitur masuk. */
export const chairBurnAt = (f: number): number => {
  if (f < 630) return 0;
  if (f < 665) return 0.35;
  if (f < 700) return 0.65;
  return 1;
};
export const chairFallAt = (f: number, k: number): number => {
  const start = [640, 665, 700][k] ?? 700;
  if (f < start) return 0;
  return smooth((f - start) / 12);
};
/** S6: bebek mallard berbaris rapi, berenang MAJU (+x) melewati kapal yang
 *  merangkak — kecepatan relatif HARUS terlihat. */
export const DUCK_N = 7;
export const duckAt = (i: number, f: number): { x: number; z: number; bob: number } => {
  const t = Math.max(0, (f - 757) / 30);
  return {
    // FIX (7 Des): jarak 1,15 -> 0,7 (kawanan rapat) + lajur z 33 -> 34
    // (1,5 m dari lambung, tidak menempel).
    x: -11 + i * 0.7 + 1.45 * t,
    z: 34 + (i % 2) * 0.6 - 0.3,
    bob: Math.sin(f * 0.35 + i * 1.1) * 0.05,
  };
};
/** S7: camar — 2 DUDUK di puncak ombak (mengikuti ombak naik-turun, kontak
 *  terjaga), 3 terbang di sekitar. */
export const GULL_N = 6;
export const waveHeightAt = (f: number): number =>
  3.2 + 0.8 * Math.sin((f - 924) * 0.09);
export const gullAt = (i: number, f: number): { x: number; y: number; z: number; sit: boolean } => {
  const wh = waveHeightAt(f);
  if (i < 2) {
    // FIX (7 Des): v1/v3 di puncak (x 1,7/2,3, y=0,75*wh) — TERTUTUP busa
    // puncak (lebar 2,5 m, di titik yang sama). v4 di lereng selatan
    // (x 0,8/3,2) — camar KELIHATAN tapi TERPOTONG tepi kiri-kanan frame.
    // Sekarang rapat ke tengah (x 1,2/2,8, z 33,5) — y = permukaan kubah
    // (sqrt(2,4^2-0,8^2-1,5^2)=1,694 x wh/3,2) + 0,05, kontak terjaga.
    return { x: i === 0 ? 1.2 : 2.8, y: 1.694 * (wh / 3.2) + 0.05, z: 33.5, sit: true };
  }
  const a = (f - 924) * 0.02 + i * 2.1;
  return { x: 2 + Math.cos(a) * 3.2, y: 4.5 + Math.sin(a * 0.7) * 1.2, z: 30 + Math.sin(a) * 2, sit: false };
};
/** S9 MEKANISME — crest gelombang haluan (naik) + trough gelombang bulb
 *  (turun) BERTEMU di f~1401 lalu MENIADAKAN: amplitudo -> 0, permukaan
 *  datar di belakang titik temu. Perubahan visual tiap 2-3 dtk di dalam shot
 *  (PROGRESS.md: S9 satu shot 9,6 dtk jangan membosankan).
 *  u 0..1 sepanjang S9: 0-0,4 gelombang mendekat, 0,4 bertemu, 0,4-1 datar. */
export const waveMeetAt = (f: number): number => {
  if (f < 1290) return 0;
  return smooth((f - 1290) / 278);
};
export const crestAt = (f: number): { h: number; x: number } => {
  const u = waveMeetAt(f);
  return { h: 1.1 * (1 - 0.9 * smooth((u - 0.35) / 0.25)), x: 22.5 + 1.5 * u };
};
export const troughAt = (f: number): { d: number; x: number } => {
  const u = waveMeetAt(f);
  return { d: 0.9 * (1 - 0.9 * smooth((u - 0.35) / 0.25)), x: 25.5 - 1.5 * u };
};
/** Ombak laut sinus per-vertex (pola template §1d): fase waktu untuk world.ts. */
export const oceanPhaseAt = (f: number): number => f / FPS;
/** Lip-sync 4,2 Hz: 0 saat tidak bicara; 0..1 mulut terbuka saat dialog.
 *  CAPTAIN f293-339 (Vincent), WELDER f1240-1281 (Briggs). */
export const talkAt = (f: number): number => {
  const talking = (f >= PURPLE_W && f < CAPTAIN_END) || (f >= WAKE_W && f < WELDER_END);
  if (!talking) return 0;
  return 0.35 + 0.65 * Math.abs(Math.sin(Math.PI * 4.2 * (f / FPS)));
};
export const captainTalking = (f: number): boolean => f >= PURPLE_W && f < CAPTAIN_END;
export const welderTalking = (f: number): boolean => f >= WAKE_W && f < WELDER_END;
/** plain fade-out (S10 tail f1760-1791). */
export const fadeAt = (f: number): number => {
  if (f < 1760) return 0;
  if (f >= TOTAL) return 1;
  return smooth((f - 1760) / 32);
};
export const rainAt = (_f: number): number => 0;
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
export const candleAt = (f: number): number => 0.85 + 0.15 * Math.sin(f * 0.35) + 0.05 * Math.sin(f * 1.3);
export const swayAt = (f: number): number => Math.sin(f * 0.05);
export const neonAt = (f: number): number => 0.85 + 0.15 * Math.sin(f * 0.05);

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
// CAPTAIN: yard S1-S2 (0,0,0.5) -> boiler S3 (-31.5,0,1.5) -> deck S4
// (berjalan +x) -> deck S5 (23.3,0,0.5) -> ocean S6-S7 (dek kapal, skala 0,7)
// -> boiler S8 (-31,0,0.5, menyekop) -> harbor S10 (-31,0,27, melambai).
// POSISI BERUBAH HANYA TEPAT DI CUT (pelajaran Video 88 v1).
const CAPTAIN_X: [number, number][] = [
  [0, 0], [347, 0], [348, -31.5], [509, -31.5], [510, 19], [629, 23.8],
  [630, 23.3], [756, 23.3], [757, -2], [1112, -2], [1113, -31], [1289, -31],
  [1290, 0], [1567, 0], [1568, -31], [1791, -31],
];
const CAPTAIN_Z: [number, number][] = [
  [0, 0.5], [347, 0.5], [348, 1.5], [509, 1.5], [510, 0], [629, 0],
  [630, 0.5], [756, 0.5], [757, 30], [1112, 30], [1113, 0.5], [1289, 0.5],
  [1290, 0.5], [1567, 0.5], [1568, 27], [1791, 27],
];
const CAPTAIN_Y: [number, number][] = [
  // FIX (7 Des): v1 y=2,2 di S6/S7 = DI DALAM lambung kapal laut (y 1,45..4,95)
  // — kapten tak terlihat. Sekarang y=5,1 (di ATAS dek kapal, y~4,95).
  [0, 0], [756, 0], [757, 5.1], [1112, 5.1], [1113, 0], [1791, 0],
];
export const captainAt = (f: number): CharState => ({
  x: lerpKeys(CAPTAIN_X, f), y: lerpKeys(CAPTAIN_Y, f), z: lerpKeys(CAPTAIN_Z, f),
  mode: "stand",
});
export const captainVisible = (f: number): boolean =>
  f < 1290 || f >= 1568;
// WELDER: yard S2 (0.8,0,0.2) -> boiler S3 (-29,0,-0.5) -> deck S4 (berjalan,
// +1,5 m di belakang kapten) -> deck S5 (24.8,0,0.3) -> boiler S8 (REBAHAN di
// tumpukan batu bara) -> harbor S10 (-29.2,0,27.2, melambai).
const WELDER_X: [number, number][] = [
  [0, 0.8], [167, 0.8], [168, 0.8], [347, 0.8], [348, -29], [509, -29],
  [510, 20.5], [629, 25.3], [630, 24.8], [756, 24.8], [757, 0.8], [1112, 0.8],
  [1113, -27.5], [1289, -27.5], [1290, 0.8], [1567, 0.8], [1568, -29.2], [1791, -29.2],
];
const WELDER_Z: [number, number][] = [
  [0, 0.2], [347, 0.2], [348, -0.5], [509, -0.5], [510, 0.2], [629, 0.2],
  [630, 0.3], [756, 0.3], [757, 0.2], [1112, 0.2], [1113, 0.5], [1289, 0.5],
  [1290, 0.5], [1567, 0.5], [1568, 27.2], [1791, 27.2],
];
const WELDER_Y: [number, number][] = [
  [0, 0], [1112, 0], [1113, 0.9], [1289, 0.9], [1290, 0], [1791, 0],
];
export const welderAt = (f: number): CharState => ({
  x: lerpKeys(WELDER_X, f), y: lerpKeys(WELDER_Y, f), z: lerpKeys(WELDER_Z, f),
  mode: f >= 1113 && f < 1290 ? "lie" : "stand",
});
export const welderVisible = (f: number): boolean =>
  (f >= 168 && f < 757) || (f >= 1113 && f < 1290) || f >= 1568;
// compat (world.ts/cast.ts pola pabrik)
export const marcusAt = (f: number): CharState => captainAt(f);
export const amaraAt = (f: number): CharState => welderAt(f);
export const stoneAt = (f: number): CharState => captainAt(f);
export const hoffmannAt = (f: number): CharState => welderAt(f);
export const marcusVisible = (f: number): boolean => captainVisible(f);
export const amaraVisible = (f: number): boolean => welderVisible(f);
export const stoneVisible = (f: number): boolean => captainVisible(f);
export const hoffmannVisible = (f: number): boolean => welderVisible(f);
export const jakeAt = (f: number): CharState => captainAt(f);
export const lenaAt = (f: number): CharState => welderAt(f);
export const feyAt = (f: number): CharState => captainAt(f);
export const clarkAt = (f: number): CharState => welderAt(f);
export const skinnerAt = (f: number): CharState => captainAt(f);
export const jakeVisible = (f: number): boolean => captainVisible(f);
export const lenaVisible = (f: number): boolean => welderVisible(f);
export const feyVisible = (f: number): boolean => captainVisible(f);
export const clarkVisible = (f: number): boolean => welderVisible(f);
export const skinnerVisible = (f: number): boolean => captainVisible(f);
export const siffreAt = (f: number): CharState => captainAt(f);
export const timAt = (f: number): CharState => welderAt(f);
export const siffreVisible = (f: number): boolean => captainVisible(f);
export const timVisible = (f: number): boolean => welderVisible(f);
export const nelsonAt = (f: number): CharState => captainAt(f);
export const auditorAt = (f: number): CharState => welderAt(f);
export const leoAt = (f: number): CharState => captainAt(f);
export const alexAt = (f: number): CharState => welderAt(f);
export const travelerAt = (f: number): CharState => captainAt(f);
export const novaAt = (_f: number): CharState => ({ x: 0, y: 0, z: 0, mode: "stand" });
export const novaVisible = (_f: number): boolean => false;
export const repAt = (_f: number): CharState => ({ x: 0, y: 0, z: 0, mode: "stand" });
export const copyAt = (f: number): CharState => welderAt(f);
export const walkerAt = (_i: number, _f: number): CharState => ({ x: 0, y: 0, z: 0, mode: "stand" });
export const walkerPhase = (_i: number, _f: number): number => 0;
export const pattAt = (f: number): CharState => welderAt(f);
export const pattPhase = (_f: number): number => 0;
export const hammerK = (_f: number): number => 0;
export const STRIKE_FRAMES: number[] = [];
export const SMITH_X = 0; export const SMITH_Z = 3.4;
export const ANVIL_X = -1.2; export const ANVIL_Z = -0.8;
// ---- crowds (HARUS BANYAK — posisi seeded, deterministik) ----
// Pekerja galangan S1-S2 (10 orang, di perancah + lantai galangan).
// FIX (7 Des): v1 di x ±6..10 — di LUAR frame 9:16 S1/S2 (setengah-lebar
// frame di 5-7 m hanya ~1,2-1,5 m), tak terlihat. Sekarang merapat x ±1,3..2,5.
export const CROWD_N = 10;
export const crowdAt_pos = (i: number): [number, number] => {
  const P: [number, number][] = [
    [-1.3, -3.5], [1.3, -3.5], [-1.8, -5], [1.8, -5], [-2.2, -2],
    [2.2, -2], [-1.3, 3], [1.3, 3], [-2.5, -4], [2.5, -4],
  ];
  return P[i % P.length];
};
export const crowdSide = (i: number): boolean => i % 3 === 1;
export const crowdCard = (i: number): string => (i % 2 ? "CUP" : "BTN");
// Pelaut dek S4-S5 (9 orang).
export const DECK_CREW_N = 9;
export const deckCrewAt_pos = (i: number): [number, number] => {
  const P: [number, number][] = [
    // FIX (7 Des): (21,3) + (26,3,5) di JALUR kamera tracking (z=4,5) — v1
    // kepala raksasa di foreground S4; sekarang di sisi utara dek (latar).
    [19, -3], [21, -3], [23, -4], [26, -3.5], [28, -3], [30, 2],
    [20, 1], [27, -1], [31, -2],
  ];
  return P[i % P.length];
};
// Pelaut dermaga S10 (5 orang, melambai).
export const PIER_CREW_N = 5;
export const pierCrewAt_pos = (i: number): [number, number] => {
  const P: [number, number][] = [
    [-33, 26], [-27, 26.5], [-34, 28.5], [-26, 28], [-30, 25.5],
  ];
  return P[i % P.length];
};
// ---- ekspresi per shot (ganti di titik emosi, jangan tahan >±4 dtk) ----
export const captainExpr = (f: number): string => {
  if (f < 168) return f < 40 ? "shock" : "angry";       // S1 kaget -> marah
  if (f < 348) return "angry";                          // S2 marah (bulb ungu)
  if (f < 510) return "stern";                          // S3 tegas menatap tungku
  if (f < 630) return "stern";                          // S4 tegas menyeret welder
  if (f < 757) return "nervous";                        // S5 putus asa (batu bara habis)
  if (f < 924) return "angry";                          // S6 kesal (bebek menyalip)
  if (f < 1113) return "shock";                         // S7 kaget (camar di ombak)
  if (f < 1290) return "pained";                        // S8 berkeringat menyekop
  if (f < 1568) return "neutral";                       // S9 (tidak ada karakter)
  return "grin";                                        // S10 bangga
};
export const welderExpr = (f: number): string => {
  if (f < 348) return "neutral";                        // S2 deadpan shrug
  if (f < 510) return "neutral";                        // S3 santai menyekop
  if (f < 630) return "dazed";                          // S4 terseret malas
  if (f < 757) return "neutral";                        // S5 cuek angkat kursi
  if (f < 1290) return "smile_closed";                  // S8 TIDUR (mata tertutup)
  return "smile";                                       // S10 santai melambai
};

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night" | "silver";
export type Crowd = "hook" | "purple" | "boiler" | "dawn" | "furniture" | "ducks" | "wave" | "shovel" | "mechanism" | "harbor";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 168, light: "day", crowd: "hook", tau: (t) => t },
  { id: 2, a: 168, b: 348, light: "day", crowd: "purple", tau: (t) => t },
  { id: 3, a: 348, b: 510, light: "night", crowd: "boiler", tau: (t) => t },
  { id: 4, a: 510, b: 630, light: "golden", crowd: "dawn", tau: (t) => t },
  { id: 5, a: 630, b: 757, light: "day", crowd: "furniture", tau: (t) => t },
  { id: 6, a: 757, b: 924, light: "day", crowd: "ducks", tau: (t) => t },
  { id: 7, a: 924, b: 1113, light: "day", crowd: "wave", tau: (t) => t },
  { id: 8, a: 1113, b: 1290, light: "night", crowd: "shovel", tau: (t) => t },
  { id: 9, a: 1290, b: 1568, light: "silver", crowd: "mechanism", tau: (t) => t },
  { id: 10, a: 1568, b: TOTAL, light: "golden", crowd: "harbor", tau: (t) => t },
];
/** HARD CUT semua (gaya referensi Ricks Clips): tanpa dissolve. */
export const XFADE: Record<number, number> = {};

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
/** light per-FRAME (berubah hanya di cut). Boiler = "night" (ruang gelap +
 *  api hangat); S9 bawah air = "silver" (teal dingin terang). */
export const lightAt = (f: number): Light =>
  f < 348 ? "day" : f < 510 ? "night" : f < 630 ? "golden" : f < 1113 ? "day" : f < 1290 ? "night" : f < 1568 ? "silver" : "golden";
export const layersAt = (f: number): { id: number; alpha: number }[] => [{ id: shotAt(f).id, alpha: 1 }];

// ---------------- angle plan (camera3d — GAYA KAMERA BARU full aktif) ----------------
export const BEATS: Beat[] = [
  { id: 1, kind: "hook" },
  { id: 2, kind: "emosi" },
  { id: 3, kind: "emosi" },
  { id: 4, kind: "aksi" },
  { id: 5, kind: "establishing" },
  { id: 6, kind: "aksi" },
  { id: 7, kind: "klimaks" },
  { id: 8, kind: "emosi" },
  { id: 9, kind: "klimaks" },
  { id: 10, kind: "penutup" },
];
export const ANGLE_PLAN_AUTO: AngleChoice[] = anglePlan(BEATS);
export const ANGLE_PLAN: { id: number; angle: string; move: string; note: string }[] = [
  { id: 1, angle: "low CU", move: "lowAngle", note: "hook — CAPTAIN BESAR 60-70% menunjuk BULB MERAH raksasa, kata 'BULB!' f0, FOV 38" },
  { id: 2, angle: "medium 3/4 two-shot", move: "pushIn3d (az -15)", note: "bulb UNGU + dialog CAPTAIN (Vincent, lip-sync 4,2 Hz f293-339), WELDER shrug, FOV 48" },
  { id: 3, angle: "OTS", move: "ots", note: "boiler — bahu CAPTAIN di foreground, WELDER menyekop ke tungku api 2-sinus, FOV 46" },
  { id: 4, angle: "side tracking", move: "trackingSide", note: "dek fajar — CAPTAIN + WELDER BERJALAN MAJU (+x, 1,2 m/dtk), pelaut ramai, cerobong berasap GELAP, FOV 50" },
  { id: 5, angle: "high", move: "highAngle", note: "hari ke-6 — kursi + meja UTUH masuk api, api membesar, cerobong asap menipis, FOV 48" },
  { id: 6, angle: "side tracking", move: "trackingSide", note: "bebek mallard 7 ekor MENYALIP kapal merangkak, CAPTAIN kecil di dek, FOV 50" },
  { id: 7, angle: "low", move: "lowAngle", note: "ombak raksasa ~4 m, 2 camar DUDUK di puncak (kontak kaki-puncak), FOV 38" },
  { id: 8, angle: "medium 3/4", move: "pushIn3d (az -10)", note: "CAPTAIN berkeringat menyekop + dialog WELDER (Briggs, lip-sync f1240-1281), WELDER REBAHAN di batu bara, FOV 46" },
  { id: 9, angle: "orbit", move: "orbit3d", note: "cutaway bawah air — crest + trough BERTEMU f~1401 lalu meniadakan, permukaan datar, bulb MERAH, FOV 50" },
  { id: 10, angle: "crane up", move: "craneUp", note: "pelabuhan 8-12 kapal + CAPTAIN + WELDER melambai, golden hour, fade out f1760-1791, FOV 50" },
];

// ---------------- camera ----------------
// FOV OVERRIDE (Kondo 7 Des ~15:57 WIB, MENGGANTIKAN FOV 38 SHOT_SPEC.md):
// CU 35-40, medium 45-50, wide 50 — sesuai jenis shot (bukan FOV 38 rata).
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => Shot };
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
const mix = (a: Cam, b: Cam, k: number): Cam => ({
  pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k) as V3, look: a.look.map((v, i) => v + (b.look[i] - v) * k) as V3,
  fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k,
});
const full = (c: Shot): Cam => ({ fov: 38, roll: 0, ...c });
const run = (keys: Key[], f: number) => {
  let cur = full(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.cut ? full(k.s(f)) : mix(cur, full(k.s(f)), glide((f - k.f) / (k.dur ?? 24)));
  }
  return cur;
};

// S1 hook — LOW ANGLE CU: CAPTAIN (0,0,0.5) dari selatan, dist 2,6, fov 38
// (CU 35-40) — kepala+torso ~67% frame, bulb MERAH raksasa di belakang.
// AKAR (7 Des, still v3): kepala stickman BUKAN di 1,75 m — hitung dari
// toon.ts (adult: H.b~111, HH~222, hc=453/1000) kepala di y~1,13 m,
// mahkota 1,37 m, topi ~1,6 m; v3 lookY 1,55 menaruh kepala di 75% frame
// dengan 55% dinding kosong di atas. Sekarang lookY 1,05 (tengah topi..pinggang)
// + dist 2,6 (frame 1,79 m): topi 16%, pinggang 83% dari atas.
const S1 = toCamFn(lowAngle([0, 0, 0.5], 2.6, 0.9, { azDeg: 0, lookY: 1.05, fov: 38, creep: 0.02 }), 0, 168);
// S2 — MEDIUM two-shot push-in (fov 48, medium 45-50): CAPTAIN + WELDER +
// bulb UNGU di belakang, kaleng cat merah di lantai depan.
// FIX (7 Des): az -8 -> 0 (straight two-shot simetris) — v2 az -8 mendorong
// welder ke tepi kanan (93%, terpotong); az 0: kapten 27%, welder 73%.
// + dist 4,6/4,0 -> 5,0/4,4 (margin tepi, v3 kapten+welder terpotong karena
// posisi stage -0,7/+0,8; sekarang stage -0,45/+0,45).
const S2 = toCamFn(pushIn3d([0, 0, -1], 5.0, 4.4, 5.5, { azDeg: 0, elevDeg: 4, lookY: 1.1, fov: 48 }), 168, 180);
// S3 — OTS: lensa di belakang bahu CAPTAIN (-31.5,0,1.5) menatap WELDER +
// tungku (fov 46). Bahu kapten di tepi frame = foreground manusia.
// FIX (7 Des): behind 1,0 -> 1,5 -> 2,5 -> 4,0 -> 5,0 + perp 0,45 -> 0,9
// + target (-29,0,-1) -> (-28,5,0,-1) — v4 kapten (2,16 m) di 4 m masih
// memenuhi 43% frame TEPAT di tengah, menutupi tungku; di 5 m kapten ~35%
// + bergeser ke kiri, tungku + welder jadi subjek.
// + welder (-29,-0,5) -> (-29,5,-2,5): v1 welder tertutup tumpukan batu bara.
const S3 = toCamFn(ots([-28.5, 0, -1], "right", { shoulderPos: [-31.5, 0, 1.5], behind: 5.0, perp: 0.9, eyeH: 1.5, lookY: 1.2, fov: 46, creep: 0.04 }), 348, 162);
// S4 — SIDE TRACKING: kamera mengikuti CAPTAIN + WELDER berjalan +x di dek
// (kecepatan kamera = kecepatan jalan 1,2 m/dtk), fov 50 (wide).
// FIX (7 Des): target +0,75 (tengah kapten+welder) — v2 welder 1,5 m di kanan
// kapten jatuh 18° di luar frame (setengah-fov horizontal ~14°).
const S4 = toCamFn(trackingSide((t: number) => [19.75 + 1.2 * t, 0, 0], 1.2, 4.0, { dir: "x", sideDist: 4.5, side: "right", eyeH: 1.6, lookY: 1.1, fov: 50 }), 510, 120);
// S5 — HIGH ANGLE: lensa 3,2 m di atas dek menatap api furnitur (24,0,-1),
// fov 48 (medium 45-50).
const S5 = toCamFn(highAngle([24, 0, -1], 5.0, 3.2, { azDeg: 0, lookY: 0.6, fov: 48, creep: 0.05 }), 630, 127);
// S6 — SIDE TRACKING mengikuti BEBEK (kecepatan kamera = kecepatan bebek
// 1,45 m/dtk — bebek yang "menyalip" karena kapal hampir diam), fov 50.
// FIX (7 Des): sideDist 5 -> 7 (5 bebek masuk frame, v1 hanya 2) +
// eyeH 1,2 -> 0,7 + lookY 0,6 -> 0,35 (kamera rendah = profil bebek terbaca,
// v1 dari atas bebek jadi gumpalan) + lajur z 33 -> 34 + target mengikuti
// TENGAH kawanan (-8,9 = bebek i=3), bukan bebek terdepan.
const S6 = toCamFn(trackingSide((t: number) => [-8.9 + 1.45 * t, 0, 34], 1.45, 5.5, { dir: "x", sideDist: 7, side: "right", eyeH: 0.7, lookY: 0.35, fov: 50 }), 757, 167);
// S7 — LOW ANGLE dari permukaan air menengadah ke ombak raksasa (2,0,32),
// dist 7,5, fov 42 (CU 35-40 — ombak + camar besar di frame).
// FIX (7 Des): dist 6 -> 8,5 -> 7,5 + eyeH 0,6 -> 1,2 + lookY 2,6 -> 2,4 —
// v2 busa putih 4 m MELAYANG di atas puncak (menutupi camar) + camar 0,5 m
// tak terbaca; busa kini ikut puncak + camar 1,4x.
const S7 = toCamFn(lowAngle([2, 0, 32], 7.5, 1.2, { azDeg: 0, lookY: 2.4, fov: 42, creep: 0.02 }), 924, 189);
// S8 — MEDIUM 3/4 push-in (fov 46): CAPTAIN menyekop + WELDER REBAHAN di
// tumpukan batu bara, tungku redup di latar.
// FIX (7 Des): target (-30,0,0) -> (-29,75, 0, 1,25) + dist 4,0/3,4 -> 5,5/4,8
// + elev 6 -> 12 — v1 kapten terpotong tepi kiri + welder di luar frame kanan
// + welder tertutup gundukan (kamera terlalu rendah); sekarang keduanya
// muat + kamera menengadah ke welder di atas tumpukan.
const S8 = toCamFn(pushIn3d([-29.75, 0, 1.25], 5.5, 4.8, 5.5, { azDeg: -10, elevDeg: 12, lookY: 1.0, fov: 46 }), 1113, 177);
// S9 — ORBIT 60° mengelilingi bulb + titik temu gelombang (24,-1,33),
// fov 50 (wide) — signature move video ini.
// FIX (7 Des): radius 6 -> 12 — v1 kamera DI DALAM geometri (bulb Ø2,8 m +
// crest/trough Ø4,5 m di jarak 6 m = blob abstrak memenuhi frame).
const S9 = toCamFn(orbit3d([24, -1, 33], 12.0, -0.5, 60, 9.27, { startAzDeg: 0, lookY: 0, fov: 50 }), 1290, 278);
// S10 — CRANE UP: naik 1,6 -> 5,5 m membuka panorama pelabuhan lalu ke
// wajah CAPTAIN + WELDER melambai, fov 50 (wide).
// FIX (7 Des): azDeg 0 -> 180 — v1 kamera di z=36 (selatan), kapal baris 1
// (z 26-28) MENUTUP dermaga + kapten; sekarang kamera di z=18 (utara),
// kapten di depan, kapal di belakangnya. Target z 27 -> 25,5 (ujung dermaga).
const S10 = toCamFn(craneUp([-30, 0, 25.5], 1.6, 5.5, 7.4, { dist: 9, azDeg: 180, lookY: 1.2, fov: 50 }), 1568, 224);
// S10-close — push-in akhir (f1700-1760, sebelum fade): dari panorama ke
// wajah kapten+welder yang melambai (dist 9 -> 6,5; elev 21,5° = tinggi
// kamera awal 5,5 m, sama dengan ujung crane — tanpa lompat).
// Push-in akhir S10 (f1700-1760): kamera mendekat ke Kapten + Welder.
// FIX (7 Des): akhir 6,5 -> 7,5 — v6 welder terpotong tepi kiri di f1750
// (15,5° > setengah-fov 14,6°); di 7,5 m + welder rapat (-29,7) keduanya utuh.
const S10close = toCamFn(pushIn3d([-31, 0.7, 25.5], 9, 7.5, 2.0, { azDeg: 180, elevDeg: 21.5, lookY: 1.5, fov: 50 }), 1700, 60);

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1 }],
  2: [{ f: 168, s: S2 }],
  3: [{ f: 348, s: S3 }],
  4: [{ f: 510, s: S4 }],
  5: [{ f: 630, s: S5 }],
  6: [{ f: 757, s: S6 }],
  7: [{ f: 924, s: S7 }],
  8: [{ f: 1113, s: S8 }],
  9: [{ f: 1290, s: S9 }],
  10: [{ f: 1568, s: S10 }, { f: 1700, dur: 60, s: S10close }],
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
