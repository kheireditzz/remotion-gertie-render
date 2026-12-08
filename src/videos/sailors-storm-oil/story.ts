// Sailors Storm Oil — "WHY SAILORS CARRIED STORM OIL" (Video 108, True Toon Tales).
// Ricks Clips #140 (versi kita — ORIGINAL). 1080x1920, 30 fps, TOTAL 2167
// frame (72,238 dtk — dari audio / segments.json, 15 segmen).
// Batas scene AKTUAL dari voice-en/segments.json:
//   S1 0.00-3.78 | S2 4.03-11.61 | S3 11.86-23.25 | S4 23.50-31.71
//   S5 31.96-40.80 | S6 41.05-52.65 | S7 52.90-72.24.
//   (S7a deadpan 52.90-58.13, S7b konsekuensi 58.28-65.62, S7c callback
//   65.77-69.63, S7d CTA+fade 69.78-72.24.)
// Dialog windows (segments.json): RAKA S1 f0-113, S3-1 f355-462, S3-2
// f604-697, S5 f1173-1224, S7c f2042-2088; TOMMY S3 f467-600, S5 f1107-1169,
// S7c f1973-2037. Lip-sync 4,2 Hz untuk SEMUA dialog. FRANKLIN + KAPTEN
// tidak bicara (hanya menunjuk / menuang / memberi perintah).
// DUO WAJIB (Kondo 7 Des ~22:22 WIB): TOMMY + RAKA berdua di setiap video.
// RAKA = pemeran utama (lead visual, kamera mengikutinya); TOMMY = karakter
// utama channel. Nama keduanya diucapkan (Raka: "Tommy" S3/S5/S7; Tommy:
// "Raka" S3). DEBAT 3 ronde: S3, S5, S7c.
// KOSTUM CERITA (SHOT_SPEC.md): RAKA = pelaut muda 1757 (kemeja putih +
// rompi biru gelap + bandana merah + celana abu + bot) — BUKAN jas navy.
// TOMMY = desain v3 resmi (fedora khaki + jaket olive + syal rust).
// FRANKLIN = mantel cokelat panjang + rompi krem + rambut putih panjang
// TERGERAI sebahu (foto 04, BUKAN kuncir). KAPTEN = topi kapten + mantel
// biru laut + syal putih. AWAK LATAR = 6-10 pelaut, semua stickman 2.98D.
// KARAKTER 2.98D TETAP (Kondo 8 Des ~02:40 WIB): kartu 2D di dunia 3D,
// kartu 600x1000, sol y=975, tinggi ±2,25 m, billboard yaw-only, contact
// blob, idle (napas/kedip/lip-sync), kaki menapak saat jalan.
// DUNIA: kapal layar kayu 3 tiang 1757 di Atlantik — dek papan x -11..11,
// z -3..3, y=0; laut 3D berombak y=-2,2; langit badai S1-S6 (awan gelap +
// celah keemasan), cerah hangat S7; kilat JAUH 1x S5 (f985, kata "harder",
// luruh 12 frame); hujan streaks S1-S5, berhenti S7; kolam Inggris S4
// (cutaway di x 60, z 40); makro air S6; sekoci + papan "STORM OIL" S7b.
// KONSEP KAMERA (SHOT_SPEC.md): satu kamera terus menunggangi kapal —
// tidak pernah meninggalkan dek; badai datang dan pergi lewat gerakan
// kamera, bukan lewat cut acak.
// FOV (skill): wide 50 / medium 45-50 / close-up 35-40. Half-FOV horizontal
// 9:16 cuma ~13° — karakter >±0,5 m dari sumbu kamera di 2-4 m ke depan
// jatuh di luar frame (pelajaran Drain ronde 2). Hitung posisi dari kode.
// BAHASA KAMERA (Kondo 8 Des ~00:43 WIB): kamera HARUS GERAK TERUS —
// JALAN-JALAN (dolly), KE KARAKTER (push-in), MUNDUR (pull-back), TERBANG
// (fly-over/drone/crane), TRACKING, ORBIT. TIAP SHOT: awal vs akhir
// framing HARUS BEDA. Satu gerakan jelas + beralasan per shot.
import {
  lowAngle, highAngle, pushIn3d, ots, toCamFn, trackingSide, orbit3d, craneUp,
  anglePlan,
} from "./camera3d";
import type { Beat, AngleChoice } from "./camera3d";

export const FPS = 30;
export const TOTAL = 2167; // 72,238 dtk x 30 fps (72,238*30 = 2167,14 -> 2167)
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
    name: "Raka (pemeran utama)", body: "#2a3a5f", legs: "#6a6f75", shoes: "#3a2a1a",
    skin: "#FFE0BD", hat: "quiff", hatColor: "#241a12", hair: "#241a12",
    brow: "#241a12", browThick: 0.04, buttons: "#c9a227", pocket: "#f7f5ef", scale: 0.97,
  },
  tommy: {
    name: "Tommy (pelaut senior)", body: "#9c8a58", legs: "#4a4238", shoes: "#3B2F2F",
    skin: "#FFE0BD", hat: "fedora", hatColor: "#6B6046",
    brow: "#17121a", browThick: 0.04, buttons: "#B08D3E", pocket: "#f2e8d5", scale: 1.0,
  },
  franklin: {
    name: "Benjamin Franklin", body: "#7a5a3a", legs: "#3a3630", shoes: "#4a2f22",
    skin: "#f2c69c", hat: "hair-long", hatColor: "#e8e4dc", hair: "#e8e4dc",
    brow: "#e8e4dc", browThick: 0.04, buttons: "#6a4a2a", pocket: "#f7f2e8", scale: 1.0,
  },
  kapten: {
    name: "Kapten kapal", body: "#1f3a5f", legs: "#2a2a30", shoes: "#2a2018",
    skin: "#FFE0BD", hat: "captain", hatColor: "#f2ede4",
    brow: "#241a12", browThick: 0.04, buttons: "#c9a227", pocket: "#f7f2e8", scale: 1.0,
  },
  warga: {
    name: "Awak latar (pelaut)", body: "#5a6a8a", legs: "#3a3630", shoes: "#2a2320",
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
  { pos: [-0.7, 0, 0], rotY: 0.25 },
  { pos: [0.8, 0, 0.2], rotY: -0.3 },
  { pos: [-2.2, 0, -0.8], rotY: 0.4 },
  { pos: [2.4, 0, -0.8], rotY: -0.4 },
];
export type CastMember = { who: string; action: string; pos?: V3; rotY?: number; scale?: number };
/** cast per shot (SHOT_SPEC.md + DUO WAJIB) — slot otomatis bila pos tidak diisi. */
export const CAST: Record<number, CastMember[]> = {
  1: [{ who: "raka", action: "carry", pos: [2.5, 0, 0.3], rotY: 0 }],
  2: [
    { who: "franklin", action: "point", pos: [-8.7, 1.05, -1.8], rotY: 0 },
    { who: "raka", action: "idle", pos: [2, 0, 1], rotY: 0.3 },
    { who: "tommy", action: "idle", pos: [3, 0, 1.5], rotY: -0.3 },
  ],
  3: [
    { who: "raka", action: "point", pos: [3.4, 0, 0.4], rotY: -0.3 },
    { who: "tommy", action: "cross", pos: [2.0, 0, 0.4], rotY: 0.3 },
  ],
  4: [{ who: "franklin", action: "pour", pos: [60, 0, 36.5], rotY: 0 }],
  5: [
    { who: "raka", action: "idle", pos: [1.5, 0, 1.9], rotY: 0 },
    { who: "tommy", action: "shock", pos: [-1.8, 0, 1.2], rotY: 0.3 },
    { who: "kapten", action: "order", pos: [3.5, 0, -1], rotY: -0.4 },
  ],
  6: [],
  7: [
    { who: "raka", action: "idle", pos: [2.6, 0, 0.5], rotY: 0 },
    { who: "tommy", action: "idle", pos: [1.4, 0, 0.5], rotY: 0 },
  ],
  8: [],
  9: [
    { who: "raka", action: "grin", pos: [2.45, 0, 0.5], rotY: 0 },
    { who: "tommy", action: "grin", pos: [1.55, 0, 0.5], rotY: 0 },
  ],
  10: [
    { who: "raka", action: "idle", pos: [2.6, 0, 0.5], rotY: 0 },
    { who: "tommy", action: "idle", pos: [1.4, 0, 0.5], rotY: 0 },
  ],
};
/** cast shot ini, sudah divalidasi ke registri (throw bila id tidak dikenal). */
export const castFor = (id: number): (CastMember & { pos: V3; rotY: number })[] =>
  (CAST[id] ?? []).map((m, i) => {
    charDef(m.who);
    const slot = SLOTS[i % SLOTS.length];
    return { ...m, pos: m.pos ?? slot.pos, rotY: m.rotY ?? slot.rotY };
  });

// ---------------- world layout (metres; dek y=0, laut y=-2,2) ----------------
// Kapal x -11..11 (haluan +x, buritan -x), dek z -3..3 | tiang utama x 0
// (13 m), tiang depan x 7,5 (12 m), tiang belakang x -7,5 (11 m) | laut
// 500x500 di y -2,2, ombak vertex sinus | alur halus di belakang kapal
// (x -26..-11, z -3,5..3,5) | kolam Inggris S4 di (60, 0, 40), r 3,5 |
// sekoci S7b di (6, -2,1, 9) | makro air S6 di (3, -2,06, 5,8).
export const DECK_X: [number, number] = [-11, 11];
export const DECK_Z: [number, number] = [-3, 3];
export const DECK_Y = 0;
export const SEA_Y = -2.2;
export const MAST_MAIN: V3 = [0, 0, 0];
export const MAST_FORE: V3 = [7.5, 0, 0];
export const MAST_MIZZEN: V3 = [-7.5, 0, 0];
export const HELM_POS: V3 = [-9.5, 0, 0];
export const POND: { x: number; z: number; r: number } = { x: 60, z: 40, r: 3.5 };
export const LIFEBOAT_POS: V3 = [6, -2.1, 9];
export const SHEEN_MACRO: V3 = [3, -2.06, 5.8];
export const POUR_RAIL: V3 = [1.5, 0, 1.9];
// C1 (Video 108 ronde 2): alur halus kini PERSEGI BEROTASI 45°, pusat
// (-24, 14), 18x10 m (ujung timur-laut di belakang kapal jauh, ujung
// barat-daya menjauh) — geometri hidup di buildRandom.ts (wakeMesh) +
// world.ts (waveY). Konstanta lama (x -26..-11, z 0) TIDAK LAGI dipakai.
export const WAKE: { x0: number; x1: number; z: number } = { x0: -26, x1: -11, z: 0 };
export const FAR_SHIP: V3 = [-20, 0, 6.5]; // C1: (-19, 7) -> (-20, 6,5), skala 1,15, ry -0,5
// compat names (world.ts/cast.ts pola pabrik)
export const CAMP: [number, number] = [0, 0.5];
export const TABLE_POS: [number, number] = [0, 1.2];
export const GATE_X = -11; export const FLAG_X = 11; export const FLAG_Z = 3;
export const SIGN_X = -11; export const ARSENAL_X = 11;

// ---------------- story beats (frames at 30 fps, from segments.json) ----------------
export const RAKA_S1_W = 0;       // S1 hook "Sailors carried barrels..." mulai
export const RAKA_S1_END = 113;   // S1 selesai (3,781 dtk)
export const RAKA_S3A_W = 355;    // S3 Raka-1 "The cooks dumped..." mulai
export const RAKA_S3A_END = 462;
export const TOMMY_S3_W = 467;    // S3 Tommy "Oil? Calming a storm?..." mulai
export const TOMMY_S3_END = 600;
export const RAKA_S3B_W = 604;    // S3 Raka-2 "Ask the captain, Tommy..." mulai
export const RAKA_S3B_END = 697;
export const TOMMY_S5_W = 1107;   // S5 Tommy "We're pouring dinner..." mulai
export const TOMMY_S5_END = 1169;
export const RAKA_S5_W = 1173;    // S5 Raka "Watch the water, Tommy..." mulai
export const RAKA_S5_END = 1224;
export const TOMMY_S7_W = 1973;   // S7c Tommy "So the sea listens to soup..." mulai
export const TOMMY_S7_END = 2037;
export const RAKA_S7_W = 2042;    // S7c Raka "It listens to science, Tommy." mulai
export const RAKA_S7_END = 2088;
export const LIGHTNING_F = 985;   // kata "harder" (32,84 dtk) — kilat 1x S5
export const POUR_F = 1100;       // Raka mulai menuang kaleng ke laut (S5)
export const SPOON_F = 830;       // Franklin menuang 1 sendok teh (S4, ~27,7 dtk)
export const MUSIC_STOP = 1586;   // musik berhenti total (52,90 dtk) — deadpan S7
export const CTA_W = 2093;        // "Subscribe," mulai (69,783 dtk)
export const SUBSCRIBE = 2093;
export const SHARE_LAST = 2167;   // kata terakhir "pour." (72,238 dtk)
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
export const FLASHES: number[] = [LIGHTNING_F];
/** Kilat S5 (f985, kata "harder"): naik 2 f, padam 12 f — flash putih +
 *  boost cahaya (world.ts). Satu kali saja. */
export const flashAt = (f: number): number => {
  const d = f - LIGHTNING_F;
  if (d < 0) return 0;
  if (d < 2) return 1;
  if (d < 14) return 1 - (d - 2) / 12;
  return 0;
};
export const flashU = flashAt;
export const fogAt = (_f: number): number => 0;
export const gateOpenAt = (_f: number): number => 0;
export const flagDropAt = (_f: number): number => 0;
/** Hujan: 1 normal, 1,3 saat badai memuncak S5 (f958-1224), 0 saat tenang S7. */
export const rainAt = (f: number): number => (f >= 1586 ? 0 : f >= 958 && f < 1224 ? 1.3 : 1);
export const candleAt = (f: number): number => 0.85 + 0.15 * Math.sin(f * 0.35) + 0.05 * Math.sin(f * 1.3);
export const fireAt = candleAt;
export const furnaceAt = candleAt;
export const emberAt = candleAt;
export const snowAt = (_f: number): number => 0; // tidak ada salju — hujan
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
export const franklinTalking = (_f: number): boolean => false; // Franklin TIDAK bicara
export const kaptenTalking = (_f: number): boolean => false; // Kapten TIDAK bicara
/** plain fade-out (S7d tail f2135-2167). */
export const fadeAt = (f: number): number => {
  if (f < 2135) return 0;
  if (f >= TOTAL) return 1;
  return smooth((f - 2135) / 32);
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
/** Tinggi ombak (m): badai 0,55 (S1-S6), tenang 0,08 (S7) — transisi halus
 *  f1586-1650 saat minyak meratakan laut. */
export const waveHeightAt = (f: number): number => {
  if (f < 1586) return 0.55;
  if (f >= 1650) return 0.08;
  return 0.55 + (0.08 - 0.55) * smooth((f - 1586) / 64);
};
export const crestAt = (_f: number) => ({ h: 0, x: 0 });
export const troughAt = (_f: number) => ({ d: 0, x: 0 });
export const waveMeetAt = (_f: number): number => 0;
export const oceanPhaseAt = (f: number): number => f / FPS;
export const DUCK_N = 0; export const GULL_N = 0;
export const CROWD_N = 10; export const DECK_CREW_N = 10; export const PIER_CREW_N = 5;

// ---------------- character positions (keys per shot; S5 = jalan + tuang) ----------------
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
/** Raka: S1 hook | S2 menonton | S3 debat | S4 di kapal (off-frame) |
 *  S5 JALAN ke pagar (diagonal -3,0,8 -> 1,5,1,9; 4,63 m / 147 f =
 *  0,94 m/s — jalan pelaut realistis, BUKAN lari; kaki menapak: fase
 *  langkah di cast.ts dihitung dari JARAK tempuh) lalu TUANG f1100-1224 |
 *  S6 di pagar (off-frame makro) | S7a/c/d di dek.
 *  PERBAIKAN (Video 108): tuang BERHENTI 0,95 m dari pagar (z 1,9, bukan
 *  2,4) supaya rel jatuh di DADA, bukan di leher (terbukti f1100); S3 +
 *  S7 duo digeser ke TIMUR (x +2) supaya tiang utama (x 0) tidak membelah
 *  duo (terbukti f500 + f1650). */
const RAKA_KEYS: Key[] = [
  { f: 0, p: [2.5, 0, 0.3] }, { f: 113, p: [2.5, 0, 0.3] },
  { f: 120, p: [2, 0, 1] }, { f: 348, p: [2, 0, 1] },
  { f: 355, p: [3.4, 0, 0.4] }, { f: 697, p: [3.4, 0, 0.4] },
  { f: 704, p: [2.5, 0, 0.3] }, { f: 951, p: [2.5, 0, 0.3] },
  { f: 958, p: [-3, 0, 0.8] }, { f: 1105, p: [1.5, 0, 1.9] },
  { f: 1224, p: [1.5, 0, 1.9] },
  { f: 1231, p: [1.5, 0, 1.9] }, { f: 1579, p: [1.5, 0, 1.9] },
  { f: 1586, p: [2.6, 0, 0.5] }, { f: 1743, p: [2.6, 0, 0.5] },
  { f: 1748, p: [2.6, 0, 0.5] }, { f: 1968, p: [2.6, 0, 0.5] },
  { f: 1973, p: [2.45, 0, 0.5] }, { f: 2088, p: [2.45, 0, 0.5] },
  { f: 2093, p: [2.6, 0, 0.5] }, { f: 2167, p: [2.6, 0, 0.5] },
];
export const rakaAt = (f: number): V3 => lerpKeys(RAKA_KEYS)(f);
const TOMMY_KEYS: Key[] = [
  { f: 0, p: [3, 0, 1.5] },
  { f: 120, p: [3, 0, 1.5] }, { f: 348, p: [3, 0, 1.5] },
  { f: 355, p: [2.0, 0, 0.4] }, { f: 697, p: [2.0, 0, 0.4] },
  { f: 704, p: [3, 0, 1.5] }, { f: 951, p: [3, 0, 1.5] },
  { f: 958, p: [-1.8, 0, 1.2] }, { f: 1224, p: [-1.8, 0, 1.2] },
  { f: 1231, p: [-1.8, 0, 1.2] }, { f: 1579, p: [-1.8, 0, 1.2] },
  { f: 1586, p: [1.4, 0, 0.5] }, { f: 1743, p: [1.4, 0, 0.5] },
  { f: 1748, p: [1.4, 0, 0.5] }, { f: 1968, p: [1.4, 0, 0.5] },
  { f: 1973, p: [1.55, 0, 0.5] }, { f: 2088, p: [1.55, 0, 0.5] },
  { f: 2093, p: [1.4, 0, 0.5] }, { f: 2167, p: [1.4, 0, 0.5] },
];
export const tommyAt = (f: number): V3 => lerpKeys(TOMMY_KEYS)(f);
const FRANKLIN_KEYS: Key[] = [
  { f: 0, p: [-8.7, 1.05, -1.8] },
  { f: 120, p: [-8.7, 1.05, -1.8] }, { f: 348, p: [-8.7, 1.05, -1.8] },
  { f: 355, p: [-8.7, 1.05, -1.8] }, { f: 697, p: [-8.7, 1.05, -1.8] },
  { f: 704, p: [60, 0, 36.5] }, { f: 951, p: [60, 0, 36.5] },
  { f: 958, p: [-9.5, 1.05, 0] }, { f: 2167, p: [-9.5, 1.05, 0] },
];
export const franklinAt = (f: number): V3 => lerpKeys(FRANKLIN_KEYS)(f);
const KAPTEN_KEYS: Key[] = [
  { f: 0, p: [-9.5, 1.05, 0] },
  { f: 958, p: [3.5, 0, -1] }, { f: 1224, p: [3.5, 0, -1] },
  { f: 1231, p: [-9.5, 1.05, 0] }, { f: 2167, p: [-9.5, 1.05, 0] },
];
export const kaptenAt = (f: number): V3 => lerpKeys(KAPTEN_KEYS)(f);
export const walkXAt = (f: number): number => rakaAt(f)[0];

// ---------------- expressions per shot ----------------
export const rakaExpr = (f: number): string =>
  // S1 HOOK: "neutral" (mata dot TERBUKA, deadpan ala soldier Drive —
  // pelajaran Drain gate g0: "grin" = mata "happy" tertutup permanen).
  f < 113 ? "neutral" : f < 348 ? "stern" : f < 697 ? "stern" : f < 951 ? "neutral"
  : f < 1100 ? "stern" : f < 1224 ? "stern" : f < 1579 ? "neutral" : f < 1743 ? "neutral"
  : f < 1968 ? "neutral" : f < 2088 ? "grin" : "neutral";
export const tommyExpr = (f: number): string =>
  f < 348 ? "neutral" : f < 697 ? "stern" : f < 951 ? "neutral"
  : f < 1107 ? "stern" : f < 1169 ? "shock" : f < 1224 ? "shock" : f < 1579 ? "stern"
  : f < 1743 ? "neutral" : f < 1968 ? "neutral" : f < 2088 ? "grin" : "neutral";
export const franklinExpr = (f: number): string => "neutral";
export const kaptenExpr = (f: number): string => "stern";

// ---------------- oil can / spoon / sheen ----------------
export type CanState = { visible: boolean; pouring: boolean; tilt: number };
/** Kaleng minyak di tangan Raka: S1 (hook, dipegang tegak) + S5 (jalan
 *  ke pagar f958-1100, lalu TUANG f1100-1224, miring 70°). */
export const oilCanAt = (f: number): CanState => {
  if (f < 958) return { visible: f < 113, pouring: false, tilt: 0 };
  if (f < POUR_F) return { visible: true, pouring: false, tilt: 0 };
  if (f < 1224) return { visible: true, pouring: true, tilt: 1.2 };
  return { visible: false, pouring: false, tilt: 0 };
};
/** Sendok teh di tangan Franklin (S4): muncul f704, menuang f830-951. */
export const spoonAt = (f: number): { visible: boolean; pouring: boolean } => ({
  visible: f >= 704 && f < 951, pouring: f >= SPOON_F && f < 951,
});
/** Sheen minyak (lapisan berkilau) — 0..1 seberapa menyebar:
 *  S4 kolam (f830-951), S5 laut di bawah pagar (f1100-1224),
 *  S6 makro (f1231-1450), S7 laut tenang di sekitar kapal (f1586+). */
export const pondSheenAt = (f: number): number => (f < SPOON_F ? 0 : f < 951 ? smooth((f - SPOON_F) / 90) : 1);
export const pourSheenAt = (f: number): number => (f < POUR_F ? 0 : f < 1224 ? smooth((f - POUR_F) / 90) : 1);
export const macroSheenAt = (f: number): number => (f < 1231 ? 0 : f < 1450 ? smooth((f - 1231) / 150) : 1);
export const calmSheenAt = (f: number): number => (f < 1586 ? 0 : smooth((f - 1586) / 90));
// compat (pola Drain: itemAt)
export const shoeAt = (_f: number) => ({ visible: false, x: 0, y: 0, z: 0, rot: 0 });
export const ballAt = shoeAt;
export const kiteAt = shoeAt;
export const bannerAt = (_f: number) => ({ visible: false, y: -0.5, sway: 0 });

// ---------------- crowd (awak di dek, bekerja) ----------------
export const crowdPos = (i: number): [number, number] => {
  const xs = [-6, -4, -2, 4, 6, 8];
  const zs = [-1.5, 1.8, -2, 1.5, -1.8, 1.2];
  return [xs[i % xs.length], zs[i % zs.length]];
};
export const porchPos = (i: number): [number, number] => crowdPos(i);
/** Awak di pita TENGAH dek (|z| ≤ 1,2) — JAUH dari pagar (z ±2,85) supaya
 *  rel tidak memotong badan mereka (v1: awak di z ±2,2 dekat pagar, rel
 *  memotong leher/dada, terbukti f500 + f1900). Tidak ada yang di jalur
 *  jalan S5 (diagonal -3,0,8 -> 1,5,1,9) atau di garis pandang S3. */
export const DECK_CREW: [number, number][] = [
  [-6, -0.9], [-4, 1.0], [-2, -1.1], [4, -1.0], [6, 1.0], [8, -0.9],
  [-8, 1.1], [5.5, -0.9], [-1, -1.1], [9.5, 0.9],
];
// Awak latar: pita tengah |z| <= 1,2 (jauh dari pagar supaya rel tidak
// memotong badan awak; tidak di jalur jalan S5, tidak di garis pandang S3
// — v2 [3,-0,8] tepat di tengah celah duo S3 (membelakangi kamera di
// tengah debat, terbukti f500) -> dipindah ke [5,5,-0,9] (timur Raka).
export const PIER_CREW: [number, number][] = [
  [-6, -1.5], [-4, 1.8], [-2, -2], [4, 1.5], [6, -1.8],
];
export const CROWD: [number, number][] = DECK_CREW;

// ---------------- camera shake / rest ----------------
/** Camera shake: 0 kecuali saat kilat S5 (f985) — guncang lalu decay 14 f. */
export const shakeAt = (f: number): number => {
  const d = f - LIGHTNING_F;
  if (d < 0 || d > 14) return 0;
  return (1 - d / 14) * 0.8;
};
/** Onetake float envelope: 1 normal, smoothstep ke 0 dalam 12 f sebelum rest,
 *  0 selama rest (kamera DIAM TOTAL f2137-2167). */
export const floatEnv = (f: number): number => {
  if (f >= REST.a) return 0;
  if (f >= REST.a - 12) {
    const u = (f - (REST.a - 12)) / 12;
    return 1 - (u * u * (3 - 2 * u));
  }
  return 1;
};
/** Rest benar (Onetake): S7d kamera DIAM TOTAL f2137-2167 (30 f, 1 dtk),
 *  crane selesai f2137, lalu hold diam sambil kapal berlayar ke matahari. */
export const REST = { a: 2137, b: 2167 };

// ---------------- SHOTS ----------------
export type ShotDef = {
  n: number; a: number; b: number; light: "storm" | "calm";
  crowd?: "hook" | "ship" | "debate" | "pond" | "pour" | "macro" | "calm" | "lifeboat" | "callback" | "cta";
  onetake?: { carry: string; inFrame: string; concept: string };
};
export const SHOTS: ShotDef[] = [
  { n: 1, a: 0, b: 113, light: "storm", crowd: "hook",
    onetake: { carry: "Raka + kaleng minyak — hook besar jadi jangkar tiap shot berikut",
      inFrame: "Raka close-up 65%, wajah besar + kaleng minyak + badai di belakang",
      concept: "Wajah dulu, badai kemudian: pelaut membawa minyak ke tengah badai" } },
  { n: 2, a: 120, b: 348, light: "storm", crowd: "ship",
    onetake: { carry: "Kapal + laut (lokasi sama) — kamera turun dari langit ke buritan",
      inFrame: "Franklin di buritan menunjuk alur halus + 1 kapal lain di kejauhan",
      concept: "Dari atas awan turun ke buritan: laut di belakang kapal anehnya tenang" } },
  { n: 3, a: 355, b: 697, light: "storm", crowd: "debate",
    onetake: { carry: "Raka + Tommy (duo) dari S2 berjalan ke tengah dek untuk debat",
      inFrame: "Raka vs Tommy berhadapan, kaleng di tangan Raka, awak bekerja di belakang",
      concept: "Dua kepala beradu di dek yang bergoyang: minyak melawan badai?" } },
  { n: 4, a: 704, b: 951, light: "storm", crowd: "pond",
    onetake: { carry: "Kaleng/sendok minyak (prop sama) — cutaway kolam Inggris",
      inFrame: "Sendok + tangan Franklin + pantulan cermin kolam yang tenang",
      concept: "Satu sendok teh, setengah acre tenang: bukti di kolam kecil" } },
  { n: 5, a: 958, b: 1224, light: "storm", crowd: "pour",
    onetake: { carry: "Raka + kaleng minyak + kapal — badai memuncak di tempat yang sama",
      inFrame: "Raka + Kapten + ombak pecah + kaleng dituang ke laut",
      concept: "Perintah kapten, satu tuangan: minyak melawan ombak yang pecah" } },
  { n: 6, a: 1231, b: 1579, light: "storm", crowd: "macro",
    onetake: { carry: "Permukaan air (subjek sama) — dari makro ke wide laut tenang",
      inFrame: "Riak + sheen minyak berkilau + garis angin meluncur di atasnya",
      concept: "Sedekat molekul: lapisan tipis menyetrika riak, angin kehilangan cengkeraman" } },
  { n: 7, a: 1586, b: 1743, light: "calm", crowd: "calm",
    onetake: { carry: "Laut tenang + duo — badai pergi, minyak tinggal",
      inFrame: "Duo + laut tenang berkilau + langit cerah",
      concept: "Luckily / Unluckily: laut tenang, badai tetap badai" } },
  { n: 8, a: 1748, b: 1968, light: "calm", crowd: "lifeboat",
    onetake: { carry: "Sekoci + kaleng minyak — hukum 1894 sampai 1998",
      inFrame: "Sekoci + papan STORM OIL terbaca + kapal berlayar tenang",
      concept: "Dari kapal ke sekoci: dua ribu tahun kepercayaan, ditulis jadi hukum" } },
  { n: 9, a: 1973, b: 2088, light: "calm", crowd: "callback",
    onetake: { carry: "Duo (wajah) — debat penutup sup vs sains",
      inFrame: "Kedua wajah + senyum Raka",
      concept: "Sup atau sains? Dua wajah, satu jawaban" } },
  { n: 10, a: 2093, b: 2167, light: "calm", crowd: "cta",
    onetake: { carry: "Kapal + laut tenang — berlayar ke matahari, lalu diam",
      inFrame: "Kapal utuh + matahari + laut tenang",
      concept: "Kapal berlayar tenang ke matahari — lalu kamera diam, cerita selesai" } },
];
export const XFADE: Record<number, number> = {};
export const shotAt = (f: number): number => {
  for (let i = SHOTS.length - 1; i >= 0; i--) if (f >= SHOTS[i].a) return SHOTS[i].n;
  return 1;
};
export const lightAt = (f: number): "storm" | "calm" => (f < 1586 ? "storm" : "calm");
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
export const CAMERA_CONCEPT = "Satu kamera terus menunggangi kapal — tidak pernah meninggalkan dek; badai datang dan pergi lewat gerakan kamera, bukan lewat cut acak.";

// ---------------- camera (Onetake: satu kamera terus per scene, carry tiap batas) ----------------
// Kurva (t80): follow sineInOut, whip expoInOut, snap expoOut (t80 0,23),
// settle spring. Chase 0,1 dtk (lookAhead 0,1 di tracking/orbit). Satu rest
// benar f2137-2167. Variasi panjang shot: terpendek S7c 115 f, terpanjang
// S6 348 f (rasio 3x dalam satu video).
export const S1_HIGH = (u: number) => ({
  pos: [4, 3, 8.5] as V3, look: [1, 1.2, 0] as V3, fov: 44,
});
export const S1_CU = lowAngle([2.5, 0, 0.3], 4.1, 1.8, { azDeg: 0, lookY: 1.15, fov: 38, creep: 0.12 });
// S2: crane turun dari bird's-eye ~9 m ke medium Franklin di buritan.
// Kamera dari sisi UTARA (z negatif): -x (arah alur) = kanan-layar, jadi
// tangan Franklin (prop "write", ke kanan-layar) menunjuk ke alur halus.
// PERBAIKAN (cacat 4): LOW menatap LANGSUNG Franklin (jarak 3,4 m,
// Franklin ~45% frame — v1: look [-11,1,0] dari [-4,2.6,-6] = Franklin
// 8° off-axis, 11 m, ~10% frame, terbukti f200). Kapal kedua di (-19,7):
// di dalam frame sepanjang S2 (9-12° off-axis) + di luar alur halus.
export const S2_HIGH = { pos: [0, 7.5, -9] as V3, look: [-13, -1, 0] as V3, fov: 50 };
export const S2_LOW = { pos: [-6.5, 2.0, -4.2] as V3, look: [-8.7, 1.0, -1.8] as V3, fov: 50 };
export const S3_CAM = orbit3d([2.7, 0, 0.4], 5.2, 2.4, 30, 11.4, { startAzDeg: -25, lookY: 1.1, fov: 48 });
// S3: orbit two-shot debat (PERBAIKAN cacat 3): duo digeser ke timur
// (pusat [2,7,0,4]) supaya tiang utama (x 0) tidak membelah duo; kamera
// TINGGI 2,4 m + radius 5,2 m + fov 48 — duo 2 m lebar muat 75% lebar
// frame, rel jatuh di tulang kering (0,2 m), bukan di leher/wajah (v1:
// orbit [0,0,0.5] r 5,5 h 1,8 — rel di leher + awak membelakangi kamera
// di tengah debat + Raka kecil di kanan, terbukti f500).
export const S4_HIGH = { pos: [60, 2.6, 31] as V3, look: [60, 1, 36.5] as V3, fov: 42 };
export const S4_LOW = { pos: [60, 2.0, 33.8] as V3, look: [60, 0.3, 38.4] as V3, fov: 40 };
// S5: tracking samping mengikuti Raka ke pagar (f958-1080), lalu whip ke
// posisi tuang + pull-back ke wide kapal (f1080-1224). Kamera di sisi
// SELATAN (z+, side "right", sideDist 3,0, eyeH 2,5, lookY 1,6): DEKAT +
// RENDAH — pagar (1,08 m) jatuh di pergelangan kaki Raka (bukan di leher),
// bawah frame = DEK (tepi dek di bawah frame bawah), bukan lambung kosong,
// Raka ~53% frame (v1: sideDist 7, eyeH 3,0, lookY 1,0 -> rel di leher +
// 40% bawah = dinding lambung abu-biru kosong, terbukti f1050; v2: kamera
// utara sideDist 4 -> tiang utama tepat di depan lensa, menutupi Raka
// seluruhnya, terbukti f1050).
// Kanan-layar = +x = arah jalan Raka -> walker mirror = FALSE.
export const S5_TRACK = trackingSide(
  (t: number) => { const p = rakaAt(958 + t * FPS); return [p[0], 0, p[2]] as V3; },
  1.4, 4.07, { dir: "x", sideDist: 3.0, side: "right", eyeH: 2.5, lookY: 1.6, fov: 46, lookAhead: 0.1 },
);
// TUANG (PERBAIKAN cacat 5 + s-1100): kamera rendah-dekat dari tenggara
// [4,1.8,5] — Raka ~45% frame, rel di DADA (Raka berhenti 0,95 m dari
// pagar), kaleng di pinggul jelas di bawah dagu, aliran terlihat melewati
// pagar (v1 [6.5,2.2,3.5]: kaleng menutupi wajah + rel di leher + 40%
// lambung, terbukti f1100-1102).
export const S5_POUR = { pos: [4.0, 1.8, 5.0] as V3, look: [1.5, 1.1, 2.2] as V3, fov: 44 };
export const S5_WIDE = { pos: [7, 3.5, 11] as V3, look: [0.5, 0.8, 0] as V3, fov: 46 };
// S6: zoom-through dari CU air (makro, kamera di atas air, JAUH dari lambung)
// ke wide laut tenang di sekitar kapal. Makro v1 (3,-0,9,7,2) terlalu dekat
// ke lambung -> lambung hitam memenuhi 40% frame (terbukti still S6 f1400).
// v2 (3,0,8,11): bayangan kapal di air masih memenuhi sepertiga tengah.
// Sekarang (3,2,5,8): menunduk curam (~64°) ke sheen — hanya air + sheen
// + garis angin di frame, kapal di luar frame.
// C3 (Video 108 ronde 2): look makro 5,8 -> 4,2 & CLOSE (3,1,0,6,5) ->
// (3,1,0,7,0) look 3,9 DICABUT — kamera baru memandang terlalu jauh ke
// utara (pitch 44°) sehingga lambung kapal masuk ke 25% atas frame f1400
// (terbukti v5-s-1400: pita hitam di atas). Kamera ASLI dikembalikan
// (look pusat disc, pitch 77° — kapal di luar frame); yang memperbaiki
// C3 adalah disc r 3,5 -> 2,0 + sheenTex lebih jarang + garis angin
// pendek/tipis/redup/miring. Patch kini di tengah frame dikelilingi air,
// leading edge terlihat.
export const S6_MACRO = { pos: [3, 2.5, 8] as V3, look: [3, -2.05, 5.8] as V3, fov: 40 };
export const S6_MACRO_CLOSE = { pos: [3, 1.0, 6.5] as V3, look: [3, -2.05, 5.8] as V3, fov: 40 };
export const S6_WIDE = { pos: [0, 3.5, 15] as V3, look: [0, 0, 0] as V3, fov: 46 };
// S7a: pull-back pelan medium -> wide dek + laut tenang.
export const S7A_CAM = pushIn3d([2, 0, 0.5], 5, 8.5, 5.23, { azDeg: 15, elevDeg: 15, lookY: 1.0, fov: 45 });
// S7b: fly-over drone di atas sekoci -> kapal. TOP v1 (6,4,13): sekoci
// 5,2 m memenuhi frame dan terpotong tepi -> terbaca seperti platform
// datar, bukan perahu (terbukti still S7b f1760). v2 (6,7,18): sekoci
// utuh tapi interior tidak terlihat (solid pisang). Sekarang (6,8.5,17):
// sudut turun ~53° supaya interior sekoci BERONGGA (lantai + bangku)
// terlihat, perahu ~86% lebar frame, papan + kaleng jelas.
export const S7B_TOP = { pos: [6, 8.5, 17] as V3, look: [6, -2, 9] as V3, fov: 45 };
export const S7B_SHIP = { pos: [0, 5, 15] as V3, look: [0, 0, 0] as V3, fov: 46 };
// S7c: push-in lambat medium -> CU dua wajah.
export const S7C_CAM = pushIn3d([2, 0, 0.5], 5, 3.6, 3.83, { azDeg: 0, elevDeg: 15, lookY: 1.0, fov: 40 });
// S7d: crane naik pelan + REST DIAM f2137-2167.
export const S7D_CRANE = craneUp([2, 0, 0], 2.5, 4.0, 1.47, { dist: 16, azDeg: 25, lookY: 1.0, fov: 45 });

export const S1_CAM = toCamFn((u: number) => {
  // HOOK-FIRST (pelajaran Drain gate f50: fly-down bikin Raka cuma 20%
  // frame di f50 — hook gagal). CU besar f0-30 (Raka ~64%, wajah + kaleng
  // terbaca dalam 1 dtk), lalu reveal ke wide dek f30-113 (badai + barel +
  // tiang di belakang). Raka tetap di frame (carry).
  const g = smooth((u * 113 - 30) / 83);
  const c = S1_CU(u); const h = S1_HIGH(u);
  return {
    pos: [c.pos[0] + (h.pos[0] - c.pos[0]) * g, c.pos[1] + (h.pos[1] - c.pos[1]) * g, c.pos[2] + (h.pos[2] - c.pos[2]) * g] as V3,
    look: [c.look[0] + (h.look[0] - c.look[0]) * g, c.look[1] + (h.look[1] - c.look[1]) * g, c.look[2] + (h.look[2] - c.look[2]) * g] as V3,
    fov: c.fov + (h.fov - c.fov) * g,
  };
}, 0, 113);
export const S2_CAM = toCamFn((u: number) => {
  // Ease DIPERCEPAT (cacat 4): g = 1-(1-u)^1,6 — Franklin sudah ~50% di
  // tengah crane (f200, ~19% frame dan terpusat), bukan 28% (v1: smooth,
  // Franklin 10% frame di f200, terbukti still S2).
  const g = 1 - Math.pow(1 - u, 1.6);
  const a = S2_HIGH, b = S2_LOW;
  return {
    pos: [a.pos[0] + (b.pos[0] - a.pos[0]) * g, a.pos[1] + (b.pos[1] - a.pos[1]) * g, a.pos[2] + (b.pos[2] - a.pos[2]) * g] as V3,
    look: [a.look[0] + (b.look[0] - a.look[0]) * g, a.look[1] + (b.look[1] - a.look[1]) * g, a.look[2] + (b.look[2] - a.look[2]) * g] as V3,
    fov: a.fov + (b.fov - a.fov) * g,
  };
}, 120, 228);
export const S4_CAM = toCamFn((u: number) => {
  const g = smooth(u);
  const a = S4_HIGH, b = S4_LOW;
  return {
    pos: [a.pos[0] + (b.pos[0] - a.pos[0]) * g, a.pos[1] + (b.pos[1] - a.pos[1]) * g, a.pos[2] + (b.pos[2] - a.pos[2]) * g] as V3,
    look: [a.look[0] + (b.look[0] - a.look[0]) * g, a.look[1] + (b.look[1] - a.look[1]) * g, a.look[2] + (b.look[2] - a.look[2]) * g] as V3,
    fov: a.fov + (b.fov - a.fov) * g,
  };
}, 704, 247);
export const S5_CAM = toCamFn((u: number) => {
  // f958-1080 tracking (u 0..0,457), f1080-1105 whip ke posisi tuang
  // (u 0,457..0,55, expoInOut), f1105-1224 pull-back ke wide (u 0,55..1).
  const f = 958 + u * 266;
  if (f < 1080) {
    const uu = clamp01((f - 958) / 122);
    return S5_TRACK(uu);
  }
  if (f < 1105) {
    const g = 0.5 - 0.5 * Math.cos(Math.PI * clamp01((f - 1080) / 25));
    const a = S5_TRACK(1), b = S5_POUR;
    return {
      pos: [a.pos[0] + (b.pos[0] - a.pos[0]) * g, a.pos[1] + (b.pos[1] - a.pos[1]) * g, a.pos[2] + (b.pos[2] - a.pos[2]) * g] as V3,
      look: [a.look[0] + (b.look[0] - a.look[0]) * g, a.look[1] + (b.look[1] - a.look[1]) * g, a.look[2] + (b.look[2] - a.look[2]) * g] as V3,
      fov: a.fov + (b.fov - a.fov) * g,
    };
  }
  const g = smooth((f - 1105) / 119);
  const a = S5_POUR, b = S5_WIDE;
  return {
    pos: [a.pos[0] + (b.pos[0] - a.pos[0]) * g, a.pos[1] + (b.pos[1] - a.pos[1]) * g, a.pos[2] + (b.pos[2] - a.pos[2]) * g] as V3,
    look: [a.look[0] + (b.look[0] - a.look[0]) * g, a.look[1] + (b.look[1] - a.look[1]) * g, a.look[2] + (b.look[2] - a.look[2]) * g] as V3,
    fov: a.fov + (b.fov - a.fov) * g,
  };
}, 958, 266);
export const S6_CAM = toCamFn((u: number) => {
  // zoom-through: PUSH-IN makro (u 0..0,5) lalu pull-back ke wide (u 0,5..1).
  // v2: g merayap 0 -> 0,25 selama makro (kamera mundur + naik, pandang
  // mendatar) -> dek + rel + pita lambung masuk frame di f1400 (masih fase
  // makro, terbukti still S6). Sekarang fase makro kamera MENDEKAT ke air
  // ([3,2.5,8] -> [3,1.0,6.5], pandang makin curam ke bawah, -64° -> -77°)
  // -> frame tetap air + sheen saja sampai f1400; baru u>=0,5 pull-back.
  if (u < 0.5) {
    const g = smooth(u / 0.5);
    const a = S6_MACRO, b = S6_MACRO_CLOSE;
    return {
      pos: [a.pos[0] + (b.pos[0] - a.pos[0]) * g, a.pos[1] + (b.pos[1] - a.pos[1]) * g, a.pos[2] + (b.pos[2] - a.pos[2]) * g] as V3,
      look: [a.look[0] + (b.look[0] - a.look[0]) * g, a.look[1] + (b.look[1] - a.look[1]) * g, a.look[2] + (b.look[2] - a.look[2]) * g] as V3,
      fov: a.fov + (b.fov - a.fov) * g,
    };
  }
  const g = smooth((u - 0.5) / 0.5);
  const a = S6_MACRO_CLOSE, b = S6_WIDE;
  return {
    pos: [a.pos[0] + (b.pos[0] - a.pos[0]) * g, a.pos[1] + (b.pos[1] - a.pos[1]) * g, a.pos[2] + (b.pos[2] - a.pos[2]) * g] as V3,
    look: [a.look[0] + (b.look[0] - a.look[0]) * g, a.look[1] + (b.look[1] - a.look[1]) * g, a.look[2] + (b.look[2] - a.look[2]) * g] as V3,
    fov: a.fov + (b.fov - a.fov) * g,
  };
}, 1231, 348);
export const S7B_CAM = toCamFn((u: number) => {
  const g = smooth(u);
  const a = S7B_TOP, b = S7B_SHIP;
  return {
    pos: [a.pos[0] + (b.pos[0] - a.pos[0]) * g, a.pos[1] + (b.pos[1] - a.pos[1]) * g, a.pos[2] + (b.pos[2] - a.pos[2]) * g] as V3,
    look: [a.look[0] + (b.look[0] - a.look[0]) * g, a.look[1] + (b.look[1] - a.look[1]) * g, a.look[2] + (b.look[2] - a.look[2]) * g] as V3,
    fov: a.fov + (b.fov - a.fov) * g,
  };
}, 1748, 220);
export const S7D_CAM = toCamFn((u: number) => S7D_CRANE(Math.min(1, (u * 74) / 44)), 2093, 74);
export const CAMS: { a: number; b: number; cam: (f: number) => { pos: V3; look: V3; fov: number } }[] = [
  { a: 0, b: 113, cam: S1_CAM },
  { a: 120, b: 348, cam: S2_CAM },
  { a: 355, b: 697, cam: toCamFn(S3_CAM, 355, 342) },
  { a: 704, b: 951, cam: S4_CAM },
  { a: 958, b: 1224, cam: S5_CAM },
  { a: 1231, b: 1579, cam: S6_CAM },
  { a: 1586, b: 1743, cam: toCamFn(S7A_CAM, 1586, 157) },
  { a: 1748, b: 1968, cam: S7B_CAM },
  { a: 1973, b: 2088, cam: toCamFn(S7C_CAM, 1973, 115) },
  { a: 2093, b: 2167, cam: S7D_CAM },
];
export const camAt = (f: number): { pos: V3; look: V3; fov: number } => {
  for (const c of CAMS) if (f >= c.a && f <= c.b) return c.cam(f);
  // di sela shot (gap 5-7 f): tahan kamera shot sebelumnya
  for (let i = CAMS.length - 1; i >= 0; i--) if (f > CAMS[i].b) return CAMS[i].cam(CAMS[i].b);
  return CAMS[0].cam(0);
};
export const keyEnd = (f: number): { pos: V3; look: V3; fov: number } => camAt(f);
export const SHAKES: Record<number, number> = { 5: LIGHTNING_F };
export const ANGLE_PLAN: { shot: number; angle: string; move: string; curve: string; target: V3; start: V3; end: V3; fov: number; inFrame: string; carry: string; concept: string }[] = [
  { shot: 1, angle: "low", move: "close-up + crane-up reveal", curve: "sineInOut, hold CU f0-30 lalu glide", target: [2.5, 0.95, 0.3], start: [2.5, 1.0, 3.8], end: [4, 3, 8.5], fov: 38, inFrame: "Raka close-up 65% di f0 (hook), lalu dek + badai + barel terbuka di belakangnya", carry: "Raka + kaleng minyak — hook besar jadi jangkar tiap shot berikut", concept: "Wajah dulu, badai kemudian: pelaut membawa minyak ke tengah badai" },
  { shot: 2, angle: "high", move: "crane-down (bird's-eye ~9 m → medium Franklin)", curve: "ease dipercepat 1-(1-u)^1,6 (Franklin ~50% di tengah crane)", target: [-8.7, 1, -1.8], start: [0, 7.5, -9], end: [-6.5, 2.0, -4.2], fov: 50, inFrame: "Franklin medium di buritan menunjuk alur halus + kapal kedua di kejauhan (kiri frame, sepanjang S2)", carry: "Kapal + laut (lokasi sama) — kamera turun dari langit ke buritan", concept: "Dari atas awan turun ke buritan: laut di belakang kapal anehnya tenang" },
  { shot: 3, angle: "eye", move: "orbit 30°", curve: "sineInOut + lookAhead 0,1 dtk (chase)", target: [2.7, 1.1, 0.4], start: [0.5, 2.4, 5.11], end: [3.15, 2.4, 5.58], fov: 48, inFrame: "Raka + Tommy two-shot medium (duo 75% lebar frame), kaleng di pinggul Raka, rel di bawah kaki, tiang tidak membelah duo", carry: "Raka + Tommy (duo) dari S2 berjalan ke tengah dek untuk debat", concept: "Dua kepala beradu di dek yang bergoyang: minyak melawan badai?" },
  { shot: 4, angle: "eye", move: "push-in + tilt down (medium Franklin → CU sendok + cermin air)", curve: "sineInOut", target: [60, 0.3, 38.4], start: [60, 2.6, 31], end: [60, 2.0, 33.8], fov: 40, inFrame: "Sendok + tangan Franklin + pantulan cermin kolam yang tenang", carry: "Kaleng/sendok minyak (prop sama) — cutaway kolam Inggris", concept: "Satu sendok teh, setengah acre tenang: bukti di kolam kecil" },
  { shot: 5, angle: "eye", move: "tracking samping + whip ke pagar + pull-back wide", curve: "sineInOut (tracking) + expoInOut (whip) + sineInOut (pull-back)", target: [1.5, 1.1, 1.9], start: [-3, 2.5, 3.8], end: [7, 3.5, 11], fov: 46, inFrame: "Raka besar di frame (53%), kaleng di pinggul + aliran melewati pagar, rel di kaki, bawah frame dek (bukan lambung)", carry: "Raka + kaleng minyak + kapal — badai memuncak di tempat yang sama", concept: "Perintah kapten, satu tuangan: minyak melawan ombak yang pecah" },
  { shot: 6, angle: "high", move: "push-in makro (mendekat ke air) lalu pull-back wide laut", curve: "sineInOut (push-in) + sineInOut (pull-back)", target: [3, -2.05, 5.8], start: [3, 2.5, 8], end: [0, 3.5, 15], fov: 40, inFrame: "Makro push-in: hanya air + sheen tipis + garis angin lembut (tahan sampai f1400), baru pull-back ke wide laut", carry: "Permukaan air (subjek sama) — dari makro ke wide laut tenang", concept: "Sedekat molekul: lapisan tipis menyetrika riak, angin kehilangan cengkeraman" },
  { shot: 7, angle: "eye", move: "pull-back pelan (medium → wide dek + laut tenang)", curve: "sineInOut", target: [2, 1.0, 0.5], start: [3.25, 2.29, 5.17], end: [4.13, 3.20, 8.43], fov: 45, inFrame: "Duo di timur dek (tiang tidak membelah), laut tenang berkilau + langit cerah", carry: "Laut tenang + duo — badai pergi, minyak tinggal", concept: "Luckily / Unluckily: laut tenang, badai tetap badai" },
  { shot: 8, angle: "high", move: "fly-over drone (atas sekoci → kapal)", curve: "cubicInOut", target: [6, -2, 9], start: [6, 8.5, 17], end: [0, 5, 15], fov: 45, inFrame: "Sekoci berongga (interior + bangku + lantai terlihat dari atas) + papan STORM OIL + kaleng di bangku + sheen tipis", carry: "Sekoci + kaleng minyak — hukum 1894 sampai 1998", concept: "Dari kapal ke sekoci: dua ribu tahun kepercayaan, ditulis jadi hukum" },
  { shot: 9, angle: "eye", move: "push-in lambat (medium → CU dua wajah)", curve: "sineInOut", target: [2, 1.0, 0.5], start: [2, 2.29, 5.33], end: [2, 1.93, 3.98], fov: 40, inFrame: "Kedua wajah + senyum Raka", carry: "Duo (wajah) — debat penutup sup vs sains", concept: "Sup atau sains? Dua wajah, satu jawaban" },
  { shot: 10, angle: "high", move: "crane-up pelan + REST DIAM f2137-2167", curve: "sineInOut, lalu NOL (rest)", target: [2, 1.0, 0], start: [8.76, 2.5, 14.5], end: [8.76, 4.0, 14.5], fov: 45, inFrame: "Kapal utuh + matahari + laut tenang", carry: "Kapal + laut tenang — berlayar ke matahari, lalu diam", concept: "Kapal berlayar tenang ke matahari — lalu kamera diam, cerita selesai" },
];
export const BEATS: Beat[] = [
  { id: 1, kind: "hook" }, { id: 2, kind: "establishing" }, { id: 3, kind: "emosi" },
  { id: 4, kind: "emosi" }, { id: 5, kind: "aksi" }, { id: 6, kind: "aksi" },
  { id: 7, kind: "emosi" }, { id: 8, kind: "klimaks" }, { id: 9, kind: "emosi" },
  { id: 10, kind: "penutup" },
];
export const ANGLE_PLAN_AUTO = anglePlan(BEATS);
