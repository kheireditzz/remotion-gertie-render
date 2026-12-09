// Sailors Storm Oil — "WHY SAILORS CARRIED STORM OIL" (Video 108, True Toon Tales).
// Ricks Clips #140 (versi kita — ORIGINAL). 1080x1920, 30 fps, TOTAL 2157
// frame (71,902 dtk — dari audio / segments.json, 15 segmen).
// RETENSI v2 (9 Des 2026): S2 baru 27 kata, "smooth as glass" kata
// f258-268 (~8,62 dtk); S3+ geser -0,237 dtk (~-7 frame) vs v1.
// Batas scene AKTUAL dari voice-en/segments.json:
//   S1 0.00-3.78 | S2 4.03-11.28 | S3 11.53-22.91 | S4 23.16-31.37
//   S5 31.62-40.47 | S6 40.72-52.31 | S7 52.56-71.90.
//   (S7a deadpan 52.56-57.79, S7b konsekuensi 57.94-65.28, S7c callback
//   65.43-69.30, S7d CTA+fade 69.45-71.90.)
// Dialog windows (segments.json): RAKA S1 f0-113, S3-1 f345-452, S3-2
// f594-687, S5 f1163-1214, S7c f2032-2078; TOMMY S3 f457-590, S5 f1097-1159,
// S7c f1962-2027. Lip-sync 4,2 Hz untuk SEMUA dialog. FRANKLIN + KAPTEN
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
export const TOTAL = 2157; // 71,902 dtk x 30 fps (71,902*30 = 2157,06 -> 2157)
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
  4: [{ who: "franklin", action: "pour", pos: [64.7, 0, 40], rotY: 0 }],
  5: [
    { who: "raka", action: "idle", pos: [2.5, 0, 1.9], rotY: 0 },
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
// (x -26..-11, z -3,5..3,5) | kolam Inggris S4 di (60, 0, 40), r 4,5 |
// sekoci S7b di (6, -2,1, 9) | makro air S6 di (3, -2,06, 5,8).
export const DECK_X: [number, number] = [-11, 11];
export const DECK_Z: [number, number] = [-3, 3];
export const DECK_Y = 0;
export const SEA_Y = -2.2;
export const MAST_MAIN: V3 = [0, 0, 0];
export const MAST_FORE: V3 = [7.5, 0, 0];
export const MAST_MIZZEN: V3 = [-7.5, 0, 0];
export const HELM_POS: V3 = [-9.5, 0, 0];
export const POND: { x: number; z: number; r: number } = { x: 60, z: 40, r: 4.5 };
export const LIFEBOAT_POS: V3 = [6, -2.1, 9];
export const SHEEN_MACRO: V3 = [3, -2.06, 5.8];
export const POUR_RAIL: V3 = [2.5, 0, 1.9];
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
export const RAKA_S3A_W = 345;    // S3 Raka-1 "The cooks dumped..." mulai
export const RAKA_S3A_END = 452;
export const TOMMY_S3_W = 457;    // S3 Tommy "Oil? Calming a storm?..." mulai
export const TOMMY_S3_END = 590;
export const RAKA_S3B_W = 594;    // S3 Raka-2 "Ask the captain, Tommy..." mulai
export const RAKA_S3B_END = 687;
export const TOMMY_S5_W = 1097;   // S5 Tommy "We're pouring dinner..." mulai
export const TOMMY_S5_END = 1159;
export const RAKA_S5_W = 1163;    // S5 Raka "Watch the water, Tommy..." mulai
export const RAKA_S5_END = 1214;
export const TOMMY_S7_W = 1962;   // S7c Tommy "So the sea listens to soup..." mulai
export const TOMMY_S7_END = 2027;
export const RAKA_S7_W = 2032;    // S7c Raka "It listens to science, Tommy." mulai
export const RAKA_S7_END = 2078;
export const LIGHTNING_F = 975;   // kata "harder" (32,50 dtk) — kilat 1x S5
export const POUR_F = 1090;       // Raka mulai menuang kaleng ke laut (S5)
export const SPOON_F = 829;       // Franklin menuang 1 sendok teh (S4, ~27,66 dtk)
export const MUSIC_STOP = 1578;   // musik berhenti total (kata "Luckily" 52,60 dtk) — deadpan S7
export const CTA_W = 2084;        // "Subscribe," mulai (kata 69,48 dtk)
export const SUBSCRIBE = 2084;
export const SHARE_LAST = 2157;   // kata terakhir "pour." (71,902 dtk)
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
/** Kilat S5 (f975, kata "harder"): naik 2 f, padam 12 f — flash putih +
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
/** Hujan: 1 normal, 1,3 saat badai memuncak S5 (f948-1214), 0 saat tenang S7. */
export const rainAt = (f: number): number => (f >= 1578 ? 0 : f >= 948 && f < 1214 ? 1.3 : 1);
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
/** plain fade-out (S7d tail f2125-2157). */
export const fadeAt = (f: number): number => {
  if (f < 2125) return 0;
  if (f >= TOTAL) return 1;
  return smooth((f - 2125) / 32);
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
 *  f1578-1642 saat minyak meratakan laut. */
export const waveHeightAt = (f: number): number => {
  if (f < 1578) return 0.55;
  if (f >= 1642) return 0.08;
  return 0.55 + (0.08 - 0.55) * smooth((f - 1578) / 64);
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
 *  S5 JALAN ke pagar (diagonal -2,5,0,8 -> 2,5,1,9; 5,1 m / 147 f =
 *  1,04 m/s — jalan pelaut realistis, BUKAN lari; kaki menapak: fase
 *  langkah di cast.ts dihitung dari JARAK tempuh) lalu TUANG f1090-1214 |
 *  S6 di pagar (off-frame makro) | S7a/c/d di dek.
 *  PERBAIKAN v2 (cacat 8): tuang di x 2,5 (TIMUR tiang utama) — dari
 *  kamera tuang tenggara, rigging tiang utama jatuh di KIRI Raka, bukan
 *  melintasi wajah (terbukti s5-f1100: strut rigging hitam menembus
 *  kepala). Berhenti 0,95 m dari pagar (z 1,9) supaya rel jatuh di DADA,
 *  bukan di leher; S3 + S7 duo digeser ke TIMUR (x +2) supaya tiang
 *  utama (x 0) tidak membelah duo. */
const RAKA_KEYS: Key[] = [
  { f: 0, p: [2.5, 0, 0.3] }, { f: 113, p: [2.5, 0, 0.3] },
  { f: 121, p: [2, 0, 1] }, { f: 338, p: [2, 0, 1] },
  { f: 345, p: [3.4, 0, 0.4] }, { f: 687, p: [3.4, 0, 0.4] },
  { f: 694, p: [2.5, 0, 0.3] }, { f: 941, p: [2.5, 0, 0.3] },
  { f: 948, p: [-2.5, 0, 0.8] }, { f: 1095, p: [2.5, 0, 1.9] },
  { f: 1214, p: [2.5, 0, 1.9] },
  { f: 1221, p: [2.5, 0, 1.9] }, { f: 1569, p: [2.5, 0, 1.9] },
  { f: 1576, p: [2.6, 0, 0.5] }, { f: 1733, p: [2.6, 0, 0.5] },
  { f: 1738, p: [2.6, 0, 0.5] }, { f: 1958, p: [2.6, 0, 0.5] },
  { f: 1962, p: [2.45, 0, 0.5] }, { f: 2078, p: [2.45, 0, 0.5] },
  { f: 2083, p: [2.6, 0, 0.5] }, { f: 2157, p: [2.6, 0, 0.5] },
];
export const rakaAt = (f: number): V3 => lerpKeys(RAKA_KEYS)(f);
const TOMMY_KEYS: Key[] = [
  { f: 0, p: [3, 0, 1.5] },
  { f: 121, p: [3, 0, 1.5] }, { f: 338, p: [3, 0, 1.5] },
  { f: 345, p: [2.0, 0, 0.4] }, { f: 687, p: [2.0, 0, 0.4] },
  { f: 694, p: [3, 0, 1.5] }, { f: 941, p: [3, 0, 1.5] },
  { f: 948, p: [-1.8, 0, 1.2] }, { f: 1214, p: [-1.8, 0, 1.2] },
  { f: 1221, p: [-1.8, 0, 1.2] }, { f: 1569, p: [-1.8, 0, 1.2] },
  { f: 1576, p: [1.4, 0, 0.5] }, { f: 1733, p: [1.4, 0, 0.5] },
  { f: 1738, p: [1.4, 0, 0.5] }, { f: 1958, p: [1.4, 0, 0.5] },
  { f: 1962, p: [1.55, 0, 0.5] }, { f: 2078, p: [1.55, 0, 0.5] },
  { f: 2083, p: [1.4, 0, 0.5] }, { f: 2157, p: [1.4, 0, 0.5] },
];
export const tommyAt = (f: number): V3 => lerpKeys(TOMMY_KEYS)(f);
const FRANKLIN_KEYS: Key[] = [
  { f: 0, p: [-8.7, 1.05, -1.8] },
  { f: 121, p: [-8.7, 1.05, -1.8] }, { f: 338, p: [-8.7, 1.05, -1.8] },
  { f: 345, p: [-8.7, 1.05, -1.8] }, { f: 687, p: [-8.7, 1.05, -1.8] },
  { f: 694, p: [64.7, 0, 40] }, { f: 941, p: [64.7, 0, 40] },
  { f: 948, p: [-9.5, 1.05, 0] }, { f: 2157, p: [-9.5, 1.05, 0] },
];
export const franklinAt = (f: number): V3 => lerpKeys(FRANKLIN_KEYS)(f);
const KAPTEN_KEYS: Key[] = [
  { f: 0, p: [-9.5, 1.05, 0] },
  { f: 948, p: [3.5, 0, -1] }, { f: 1214, p: [3.5, 0, -1] },
  { f: 1221, p: [-9.5, 1.05, 0] }, { f: 2157, p: [-9.5, 1.05, 0] },
];
export const kaptenAt = (f: number): V3 => lerpKeys(KAPTEN_KEYS)(f);
export const walkXAt = (f: number): number => rakaAt(f)[0];

// ---------------- expressions per shot ----------------
export const rakaExpr = (f: number): string =>
  // S1 HOOK: "neutral" (mata dot TERBUKA, deadpan ala soldier Drive —
  // pelajaran Drain gate g0: "grin" = mata "happy" tertutup permanen).
  f < 113 ? "neutral" : f < 338 ? "stern" : f < 687 ? "stern" : f < 941 ? "neutral"
  : f < 1090 ? "stern" : f < 1214 ? "stern" : f < 1569 ? "neutral" : f < 1733 ? "neutral"
  : f < 1958 ? "neutral" : f < 2078 ? "grin" : "neutral";
export const tommyExpr = (f: number): string =>
  f < 338 ? "neutral" : f < 687 ? "stern" : f < 941 ? "neutral"
  : f < 1097 ? "stern" : f < 1159 ? "shock" : f < 1214 ? "shock" : f < 1569 ? "stern"
  : f < 1733 ? "neutral" : f < 1958 ? "neutral" : f < 2078 ? "grin" : "neutral";
export const franklinExpr = (f: number): string => "neutral";
export const kaptenExpr = (f: number): string => "stern";

// ---------------- oil can / spoon / sheen ----------------
export type CanState = { visible: boolean; pouring: boolean; tilt: number };
/** Kaleng minyak di tangan Raka: S1 (hook, dipegang tegak) + S5 (jalan
 *  ke pagar f948-1090, lalu TUANG f1090-1214, miring 70°). */
export const oilCanAt = (f: number): CanState => {
  if (f < 948) return { visible: f < 113, pouring: false, tilt: 0 };
  if (f < POUR_F) return { visible: true, pouring: false, tilt: 0 };
  if (f < 1214) return { visible: true, pouring: true, tilt: 1.2 };
  return { visible: false, pouring: false, tilt: 0 };
};
/** Sendok teh di tangan Franklin (S4): muncul f694, menuang f829-941. */
export const spoonAt = (f: number): { visible: boolean; pouring: boolean } => ({
  visible: f >= 694 && f < 941, pouring: f >= SPOON_F && f < 941,
});
/** Sheen minyak (lapisan berkilau) — 0..1 seberapa menyebar:
 *  S4 kolam (f829-941), S5 laut di bawah pagar (f1090-1214),
 *  S6 makro (f1221-1440), S7 laut tenang di sekitar kapal (f1578+). */
export const pondSheenAt = (f: number): number => (f < SPOON_F ? 0 : f < 941 ? smooth((f - SPOON_F) / 90) : 1);
export const pourSheenAt = (f: number): number => (f < POUR_F ? 0 : f < 1214 ? smooth((f - POUR_F) / 90) : 1);
export const macroSheenAt = (f: number): number => (f < 1221 ? 0 : f < 1440 ? smooth((f - 1221) / 150) : 1);
export const calmSheenAt = (f: number): number => (f < 1578 ? 0 : smooth((f - 1578) / 90));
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
/** Awak di pita SELATAN dek (0,7 ≤ z ≤ 1,7) — DI DEPAN bidang layar
 *  (z=0,22) dari semua kamera selatan, jadi kepala mereka TIDAK PERNAH
 *  tersembunyi di balik layar (cacat 7 v1: awak di z negatif → kepala
 *  terpotong/tepi layar di t=3, 37, 41, 62, 65). Jauh dari pagar
 *  (z ±2,85) supaya rel tidak memotong badan. Tidak ada yang di jalur
 *  jalan S5 (diagonal -2,5,0,8 -> 2,5,1,9) atau di garis pandang S3. */
export const DECK_CREW: [number, number][] = [
  [-6, 0.9], [-4, 1.5], [-2, 0.7], [4, 1.6], [6, 0.9], [8, 1.5],
  [-8, 1.6], [5.5, 0.7], [-1, 1.5], [9.5, 1.2],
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
 *  0 selama rest (kamera DIAM TOTAL f2127-2157). */
export const floatEnv = (f: number): number => {
  if (f >= REST.a) return 0;
  if (f >= REST.a - 12) {
    const u = (f - (REST.a - 12)) / 12;
    return 1 - (u * u * (3 - 2 * u));
  }
  return 1;
};
/** Rest benar (Onetake): S7d kamera DIAM TOTAL f2127-2157 (30 f, 1 dtk),
 *  crane selesai f2127, lalu hold diam sambil kapal berlayar ke matahari. */
export const REST = { a: 2127, b: 2157 };

// ---------------- SHOTS ----------------
export type ShotDef = {
  n: number; a: number; b: number; light: "storm" | "calm";
  crowd?: "hook" | "ship" | "debate" | "pond" | "pour" | "macro" | "calm" | "lifeboat" | "callback" | "cta";
  onetake?: { carry: string; inFrame: string; concept: string };
  /** Posisi cakram matahari (az/el relatif arah pandang kamera) — HANYA
   *  posisi cakram visual; arah cahaya tetap ikut preset light (az 135)
   *  supaya subjek tidak backlit gelap. Dipakai S7d (matahari di frame). */
  sunDiscAz?: number; sunDiscEl?: number;
};
export const SHOTS: ShotDef[] = [
  { n: 1, a: 0, b: 113, light: "storm", crowd: "hook",
    onetake: { carry: "Raka + kaleng minyak — hook besar jadi jangkar tiap shot berikut",
      inFrame: "Raka close-up 65%, wajah besar + kaleng minyak + badai di belakang",
      concept: "Wajah dulu, badai kemudian: pelaut membawa minyak ke tengah badai" } },
  { n: 2, a: 121, b: 338, light: "storm", crowd: "ship",
    onetake: { carry: "Kapal + laut (lokasi sama) — kamera turun dari langit ke buritan",
      inFrame: "Franklin di buritan menunjuk alur halus + 1 kapal lain di kejauhan",
      concept: "Dari atas awan turun ke buritan: laut di belakang kapal anehnya tenang" } },
  { n: 3, a: 345, b: 687, light: "storm", crowd: "debate",
    onetake: { carry: "Raka + Tommy (duo) dari S2 berjalan ke tengah dek untuk debat",
      inFrame: "Raka vs Tommy berhadapan, kaleng di tangan Raka, awak bekerja di belakang",
      concept: "Dua kepala beradu di dek yang bergoyang: minyak melawan badai?" } },
  { n: 4, a: 694, b: 941, light: "storm", crowd: "pond",
    onetake: { carry: "Kaleng/sendok minyak (prop sama) — cutaway kolam Inggris",
      inFrame: "Sendok + tangan Franklin + pantulan cermin kolam yang tenang",
      concept: "Satu sendok teh, setengah acre tenang: bukti di kolam kecil" } },
  { n: 5, a: 948, b: 1214, light: "storm", crowd: "pour",
    onetake: { carry: "Raka + kaleng minyak + kapal — badai memuncak di tempat yang sama",
      inFrame: "Raka + Kapten + ombak pecah + kaleng dituang ke laut",
      concept: "Perintah kapten, satu tuangan: minyak melawan ombak yang pecah" } },
  { n: 6, a: 1221, b: 1569, light: "storm", crowd: "macro",
    onetake: { carry: "Permukaan air (subjek sama) — dari makro ke wide laut tenang",
      inFrame: "Riak + sheen minyak berkilau + garis angin meluncur di atasnya",
      concept: "Sedekat molekul: lapisan tipis menyetrika riak, angin kehilangan cengkeraman" } },
  { n: 7, a: 1576, b: 1733, light: "calm", crowd: "calm",
    onetake: { carry: "Laut tenang + duo — badai pergi, minyak tinggal",
      inFrame: "Duo + laut tenang berkilau + langit cerah",
      concept: "Luckily / Unluckily: laut tenang, badai tetap badai" } },
  { n: 8, a: 1738, b: 1958, light: "calm", crowd: "lifeboat",
    onetake: { carry: "Sekoci + kaleng minyak — hukum 1894 sampai 1998",
      inFrame: "Sekoci + papan STORM OIL terbaca + kapal berlayar tenang",
      concept: "Dari kapal ke sekoci: dua ribu tahun kepercayaan, ditulis jadi hukum" } },
  { n: 9, a: 1962, b: 2078, light: "calm", crowd: "callback",
    onetake: { carry: "Duo (wajah) — debat penutup sup vs sains",
      inFrame: "Kedua wajah + senyum Raka",
      concept: "Sup atau sains? Dua wajah, satu jawaban" } },
  { n: 10, a: 2083, b: 2157, light: "calm", crowd: "cta",
    // v2d: sunDiscAz 205 -> -11, el 5 -> 10 — AKAR v2c (terbukti s7d-f2100
    // v2c: tetap tanpa matahari): az di shotSun RELATIF terhadap arah
    // pandang kamera (az 0 = lurus ke depan, + = ke kanan), BUKAN azimut
    // dunia — az 205 = 25° di BELAKANG kamera, mustahil terlihat. v2b
    // az 8 (8° ke kanan, ~20% tinggi) juga tidak terlihat karena
    // TERTUTUP LAYAR (layar mengisi 0-44% tinggi frame di S7d wide).
    // Sekarang az -11 (11° ke KIRI, x ~7%) + el 10 (~8% tinggi) =
    // celah langit kiri atas (awan sunset, di luar tepi kiri layar
    // utama) + cakram kecil (60 m, world.ts) supaya muat di celah.
    sunDiscAz: -11, sunDiscEl: 10,
    onetake: { carry: "Kapal + laut tenang — berlayar ke matahari, lalu diam",
      inFrame: "Kapal utuh + matahari + laut tenang",
      concept: "Kapal berlayar tenang ke matahari — lalu kamera diam, cerita selesai" } },
];
export const XFADE: Record<number, number> = {};
export const shotAt = (f: number): number => {
  for (let i = SHOTS.length - 1; i >= 0; i--) if (f >= SHOTS[i].a) return SHOTS[i].n;
  return 1;
};
export const lightAt = (f: number): "storm" | "calm" => (f < 1578 ? "storm" : "calm");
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
// benar f2127-2157. Variasi panjang shot: terpendek S7c 116 f, terpanjang
// S6 348 f (rasio 3x dalam satu video).
export const S1_HIGH = (u: number) => ({
  pos: [4, 3, 8.5] as V3, look: [1, 1.2, 0] as V3, fov: 44,
});
/** S1 HOOK — CU MURNI sepanjang shot (PERBAIKAN v2, cacat 1): v1 reveal
 *  CU->HIGH mulai f30 membuat Raka menyusut ke ~25% di t=3 (terbukti
 *  f-hook-2s + hook-f60: Raka terukur 33-34%, bukan 64%). Sekarang CU
 *  ditahan 113 frame penuh (slow push-in saja, creep 10%): dist 3,6 m
 *  (terukur empiris: Raka ~65-70% frame pada fov 38), lensa 1,3 m,
 *  tatap 1,5 m. Garis tepi bawah layar (kaki layar y 1,3) DINAIIKKAN
 *  jadi y 2,3 (tier terbawah tiang utama/ depan naik 1 m, buildRandom)
 *  supaya garisnya jatuh DI ATAS kepala Raka, bukan melintasi wajah
 *  (v2a: lensa 1,3 m -> garis di mulut/dagu; v2b: lensa 0,9 m -> Raka
 *  mengecil + pita gelap baru di frame, terbukti s1-f15 v2b).
 *  Kepala besar di tengah, kaleng di pinggul, mulut terbuka (lip-sync).
 *  v2c: lensa DINAIKKAN 1,3 -> 1,6 m — pagar (puncak 1,08 m) dari lensa
 *  1,3 m menutupi kaki Raka di bawah 0,55 m (terbukti v2c s1-f15:
 *  Raka hanya 47% frame); dari 1,6 m kamera melihat MELEWATI pagar,
 *  Raka terlihat 0-1,95 m = ~68% frame (dalam spec 60-70%), kaki layar
 *  (y 2,3) tetap di ~17% frame, di atas kepala (32%), wajah bersih. */
export const S1_CU = lowAngle([2.5, 0, 0.3], 3.6, 1.6, { azDeg: 0, lookY: 1.5, fov: 38, creep: 0.10 });
// S2: crane turun dari bird's-eye ~9 m ke medium Franklin di buritan.
// Kamera dari sisi UTARA (z negatif): -x (arah alur) = kanan-layar, jadi
// tangan Franklin (prop "write", ke kanan-layar) menunjuk ke alur halus.
// PERBAIKAN (cacat 4): LOW menatap LANGSUNG Franklin (jarak 3,4 m,
// Franklin ~45% frame — v1: look [-11,1,0] dari [-4,2.6,-6] = Franklin
// 8° off-axis, 11 m, ~10% frame, terbukti f200). Kapal kedua di (-19,7):
// di dalam frame sepanjang S2 (9-12° off-axis) + di luar alur halus.
export const S2_HIGH = { pos: [0, 7.5, -9] as V3, look: [-13, -1, 0] as V3, fov: 50 };
export const S2_LOW = { pos: [-6.0, 2.3, -3.4] as V3, look: [-8.7, 1.2, -1.8] as V3, fov: 50 };
export const S3_CAM = orbit3d([2.7, 0, 0.4], 5.2, 2.4, 30, 11.4, { startAzDeg: -25, lookY: 1.1, fov: 48 });
// S3: orbit two-shot debat (PERBAIKAN cacat 3): duo digeser ke timur
// (pusat [2,7,0,4]) supaya tiang utama (x 0) tidak membelah duo; kamera
// TINGGI 2,4 m + radius 5,2 m + fov 48 — duo 2 m lebar muat 75% lebar
// frame, rel jatuh di tulang kering (0,2 m), bukan di leher/wajah (v1:
// orbit [0,0,0.5] r 5,5 h 1,8 — rel di leher + awak membelakangi kamera
// di tengah debat + Raka kecil di kanan, terbukti f500).
// S4 v2b: Franklin berdiri di TIMUR kolam (x 64,7, kolam r 4,5 berpusat
// 60,40): 0,2 m rumput antara kaki dan tepi air — cukup untuk terbaca
// berdiri di rumput (bukan di kolam), dan sendok (mangkuk di x 64,1)
// 0,4 m di atas air. v2a x 65: sendok hanya 0,1 m di atas air, di tepi.
// ALASAN posisi timur: kamera S4 dari selatan menatap utara ->
// kanan-layar = -x (BARAT); tangan "write" + sendok terulur ke
// kanan-layar = ke BARAT = ke arah kolam HANYA bila Franklin di timur
// kolam. v2a Franklin di barat (x 55): sendok terulur ke barat, MENJAUH
// dari kolam (terbukti s4-f850). Kamera LOW menatap sendok + Franklin
// (medium), HIGH wide rumput + kolam + semak.
export const S4_HIGH = { pos: [63, 3.5, 31.5] as V3, look: [64.2, 0.6, 39] as V3, fov: 44 };
export const S4_LOW = { pos: [64.7, 2.0, 34.8] as V3, look: [64.1, 0.9, 40] as V3, fov: 40 };
// S5: tracking samping mengikuti Raka ke pagar (f948-1070), lalu whip ke
// posisi tuang + pull-back ke wide kapal (f1070-1214). Kamera di sisi
// SELATAN (z+, side "right", sideDist 3,0, eyeH 2,5, lookY 1,6): DEKAT +
// RENDAH — pagar (1,08 m) jatuh di pergelangan kaki Raka (bukan di leher),
// bawah frame = DEK (tepi dek di bawah frame bawah), bukan lambung kosong,
// Raka ~53% frame (v1: sideDist 7, eyeH 3,0, lookY 1,0 -> rel di leher +
// 40% bawah = dinding lambung abu-biru kosong, terbukti f1050; v2: kamera
// utara sideDist 4 -> tiang utama tepat di depan lensa, menutupi Raka
// seluruhnya, terbukti f1050).
// Kanan-layar = +x = arah jalan Raka -> walker mirror = FALSE.
export const S5_TRACK = trackingSide(
  (t: number) => { const p = rakaAt(948 + t * FPS); return [p[0], 0, p[2]] as V3; },
  1.4, 4.07, { dir: "x", sideDist: 3.0, side: "right", eyeH: 2.5, lookY: 1.6, fov: 46, lookAhead: 0.1 },
);
// TUANG v2 (cacat 8): kamera dari TENGGARA [5,5,2,2,4,2] menatap Raka
// di [2,5,1,9] — tiang utama (x 0) + riggingnya jatuh di KIRI Raka,
// bukan melintasi wajah (v1 [4,1,8,5]: strut rigging hitam menembus
// kepala, terbukti s5-f1100). Lalu TILT-DOWN + NAIK f1095-1155: kamera
// naik ke 3,5 m sambil tatapan turun ke [2,5,0,2,3,0] — dari lensa
// rendah TIDAK MUNGKIN melihat kepala Raka + percikan sekaligus (rentang
// vertikal 58° > fov 44°); dari 3,5 m, kepala di tepi atas + pinggang +
// aliran + percikan di tepi bawah SEMUA masuk frame (v2a: tilt dari
// 2,2 m ke [2,5,0,1,3,3] -> Raka keluar frame seluruhnya, hanya lambung
// + laut, terbukti s5-f1150). Baru pull-back ke wide.
export const S5_POUR = { pos: [5.5, 2.2, 4.2] as V3, look: [2.5, 1.3, 1.9] as V3, fov: 44 };
export const S5_POUR_TILT = { pos: [5.5, 3.5, 4.2] as V3, look: [2.5, 0.2, 2.6] as V3, fov: 44 }; // v2c: look z 3,0 -> 2,6 (ke arah Raka): v2b Raka terpotong tepi kanan saat tilt (terbukti s5-f1150)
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
export const S6_MACRO_CLOSE = { pos: [3, 1.5, 7.2] as V3, look: [3, -2.05, 5.8] as V3, fov: 40 }; // v2d: [3,1,0,6,5] -> [3,1,5,7,2] (mundur + naik): v2c patch mengisi SELURUH frame (tanpa konteks) -> sekarang patch ~75% frame, laut kasar biru terlihat di tepi (kontras: air berminyak tenang vs laut bergelombang = inti mekanisme)
export const S6_WIDE = { pos: [0, 3.5, 15] as V3, look: [0, 0, 0] as V3, fov: 46 };
// S7a: pull-back pelan medium -> wide dek + laut tenang.
export const S7A_CAM = pushIn3d([2, 0, 0.5], 5, 8.5, 5.23, { azDeg: 15, elevDeg: 15, lookY: 1.0, fov: 45 });
// S7b v2 (cacat 3): TOP tetap di atas sekoci (interior berongga +
// papan "STORM OIL" terbaca), SHIP ditarik JAUH + TINGGI [4,10,18]
// menatap [4,-1,5] — sekoci TETAP di frame bawah (bukan terpotong di
// pojok, terbukti s7b-f1860) sementara dek + duo masuk frame atas.
// v1 SHIP [0,5,15]: kapal 22 m memenuhi frame, sekoci keluar frame,
// t=65 tanpa subjek.
export const S7B_TOP = { pos: [6, 8.5, 17] as V3, look: [6, -2, 9] as V3, fov: 45 };
export const S7B_SHIP = { pos: [4, 10, 18] as V3, look: [4, -1, 5] as V3, fov: 46 };
// S7c: push-in lambat medium -> CU dua wajah.
export const S7C_CAM = pushIn3d([2, 0, 0.5], 5, 3.6, 3.83, { azDeg: 0, elevDeg: 15, lookY: 1.0, fov: 40 });
// S7d v2 (cacat 4): crane NAIK + JAUH — dist 27 m (v1: 16 m, kapal 22 m
// memenuhi frame, duo ~12%, tanpa matahari, terbukti s7d-f2100; v2a:
// 24 m, buritan masih terpotong di tepi kiri), tinggi 3 -> 7 m,
// fov 44: kapal utuh + laut + langit + matahari di frame. Matahari via
// sunDiscAz/sunDiscEl di SHOTS (cakram saja;
 // cahaya tetap dari az 135 supaya dek tidak backlit gelap).
export const S7D_CRANE = craneUp([2, 0, 0], 3.0, 7.0, 1.47, { dist: 30, azDeg: 25, lookY: 1.0, fov: 44 }); // v2c: dist 27 -> 30 — v2b buritan terpotong tepi kiri (lebar frame di 27 m = 21,8 m < kapal 24 m); 30 m -> 24,2 m, kapal utuh

export const S1_CAM = toCamFn((u: number) => {
  // HOOK v2: CU MURNI ditahan 113 frame penuh (slow push-in creep 10%).
  // Reveal ke HIGH DICABUT — v1 reveal mulai f30 membuat Raka menyusut
  // ke ~25-34% di t=2-3 (terbukti hook-f60 + f-hook-2s). Raka ~65%
  // sepanjang hook, wajah + kaleng terbaca dalam 1 detik.
  return S1_CU(u);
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
}, 121, 217);
export const S4_CAM = toCamFn((u: number) => {
  const g = smooth(u);
  const a = S4_HIGH, b = S4_LOW;
  return {
    pos: [a.pos[0] + (b.pos[0] - a.pos[0]) * g, a.pos[1] + (b.pos[1] - a.pos[1]) * g, a.pos[2] + (b.pos[2] - a.pos[2]) * g] as V3,
    look: [a.look[0] + (b.look[0] - a.look[0]) * g, a.look[1] + (b.look[1] - a.look[1]) * g, a.look[2] + (b.look[2] - a.look[2]) * g] as V3,
    fov: a.fov + (b.fov - a.fov) * g,
  };
}, 694, 247);
export const S5_CAM = toCamFn((u: number) => {
  // f948-1070 tracking (u 0..0,457), f1070-1095 whip ke posisi tuang
  // (u 0,457..0,55, expoInOut), f1095-1155 TILT-DOWN tuang -> aliran +
  // percikan + sheen (u 0,55..0,774), f1155-1214 pull-back ke wide.
  const f = 948 + u * 266;
  if (f < 1070) {
    const uu = clamp01((f - 948) / 122);
    return S5_TRACK(uu);
  }
  if (f < 1095) {
    const g = 0.5 - 0.5 * Math.cos(Math.PI * clamp01((f - 1070) / 25));
    const a = S5_TRACK(1), b = S5_POUR;
    return {
      pos: [a.pos[0] + (b.pos[0] - a.pos[0]) * g, a.pos[1] + (b.pos[1] - a.pos[1]) * g, a.pos[2] + (b.pos[2] - a.pos[2]) * g] as V3,
      look: [a.look[0] + (b.look[0] - a.look[0]) * g, a.look[1] + (b.look[1] - a.look[1]) * g, a.look[2] + (b.look[2] - a.look[2]) * g] as V3,
      fov: a.fov + (b.fov - a.fov) * g,
    };
  }
  if (f < 1155) {
    const g = smooth((f - 1095) / 60);
    const a = S5_POUR, b = S5_POUR_TILT;
    return {
      pos: [a.pos[0] + (b.pos[0] - a.pos[0]) * g, a.pos[1] + (b.pos[1] - a.pos[1]) * g, a.pos[2] + (b.pos[2] - a.pos[2]) * g] as V3,
      look: [a.look[0] + (b.look[0] - a.look[0]) * g, a.look[1] + (b.look[1] - a.look[1]) * g, a.look[2] + (b.look[2] - a.look[2]) * g] as V3,
      fov: a.fov + (b.fov - a.fov) * g,
    };
  }
  const g = smooth((f - 1155) / 59);
  const a = S5_POUR_TILT, b = S5_WIDE;
  return {
    pos: [a.pos[0] + (b.pos[0] - a.pos[0]) * g, a.pos[1] + (b.pos[1] - a.pos[1]) * g, a.pos[2] + (b.pos[2] - a.pos[2]) * g] as V3,
    look: [a.look[0] + (b.look[0] - a.look[0]) * g, a.look[1] + (b.look[1] - a.look[1]) * g, a.look[2] + (b.look[2] - a.look[2]) * g] as V3,
    fov: a.fov + (b.fov - a.fov) * g,
  };
}, 948, 266);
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
}, 1221, 348);
export const S7B_CAM = toCamFn((u: number) => {
  const g = smooth(u);
  const a = S7B_TOP, b = S7B_SHIP;
  return {
    pos: [a.pos[0] + (b.pos[0] - a.pos[0]) * g, a.pos[1] + (b.pos[1] - a.pos[1]) * g, a.pos[2] + (b.pos[2] - a.pos[2]) * g] as V3,
    look: [a.look[0] + (b.look[0] - a.look[0]) * g, a.look[1] + (b.look[1] - a.look[1]) * g, a.look[2] + (b.look[2] - a.look[2]) * g] as V3,
    fov: a.fov + (b.fov - a.fov) * g,
  };
}, 1738, 220);
export const S7D_CAM = toCamFn((u: number) => S7D_CRANE(Math.min(1, (u * 74) / 44)), 2083, 74);
export const CAMS: { a: number; b: number; cam: (f: number) => { pos: V3; look: V3; fov: number } }[] = [
  { a: 0, b: 113, cam: S1_CAM },
  { a: 121, b: 338, cam: S2_CAM },
  { a: 345, b: 687, cam: toCamFn(S3_CAM, 345, 342) },
  { a: 694, b: 941, cam: S4_CAM },
  { a: 948, b: 1214, cam: S5_CAM },
  { a: 1221, b: 1569, cam: S6_CAM },
  { a: 1576, b: 1733, cam: toCamFn(S7A_CAM, 1576, 157) },
  { a: 1738, b: 1958, cam: S7B_CAM },
  { a: 1962, b: 2078, cam: toCamFn(S7C_CAM, 1962, 116) },
  { a: 2083, b: 2157, cam: S7D_CAM },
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
  { shot: 1, angle: "low", move: "close-up ditahan (slow push-in, tanpa reveal)", curve: "creep 10% sepanjang shot", target: [2.5, 1.5, 0.3], start: [2.5, 1.6, 3.9], end: [2.5, 1.6, 3.54], fov: 38, inFrame: "Raka close-up 65-70% sepanjang hook, wajah + kaleng terbaca dalam 1 dtk, kaki layar di atas kepala (bukan wajah)", carry: "Raka + kaleng minyak — hook besar jadi jangkar tiap shot berikut", concept: "Wajah dulu, badai kemudian: pelaut membawa minyak ke tengah badai" },
  { shot: 2, angle: "high", move: "crane-down (bird's-eye ~9 m → medium Franklin)", curve: "ease dipercepat 1-(1-u)^1,6 (Franklin ~50% di tengah crane)", target: [-8.7, 1.2, -1.8], start: [0, 7.5, -9], end: [-6.0, 2.3, -3.4], fov: 50, inFrame: "Franklin medium di buritan menunjuk alur halus + kapal kedua di kejauhan (kiri frame, sepanjang S2)", carry: "Kapal + laut (lokasi sama) — kamera turun dari langit ke buritan", concept: "Dari atas awan turun ke buritan: laut di belakang kapal anehnya tenang" },
  { shot: 3, angle: "eye", move: "orbit 30°", curve: "sineInOut + lookAhead 0,1 dtk (chase)", target: [2.7, 1.1, 0.4], start: [0.5, 2.4, 5.11], end: [3.15, 2.4, 5.58], fov: 48, inFrame: "Raka + Tommy two-shot medium (duo 75% lebar frame), kaleng di pinggul Raka, rel di bawah kaki, tiang tidak membelah duo", carry: "Raka + Tommy (duo) dari S2 berjalan ke tengah dek untuk debat", concept: "Dua kepala beradu di dek yang bergoyang: minyak melawan badai?" },
  { shot: 4, angle: "eye", move: "push-in + tilt down (medium Franklin → CU sendok + cermin air)", curve: "sineInOut", target: [64.1, 0.9, 40], start: [63, 3.5, 31.5], end: [64.7, 2.0, 34.8], fov: 40, inFrame: "Franklin di rumput timur kolam (0,2 m dari air) + sendok 0,4 m di atas cermin kolam + pantulan tenang", carry: "Kaleng/sendok minyak (prop sama) — cutaway kolam Inggris", concept: "Satu sendok teh, setengah acre tenang: bukti di kolam kecil" },
  { shot: 5, angle: "eye", move: "tracking samping + whip ke pagar + tilt-down tuang + pull-back wide", curve: "sineInOut (tracking) + expoInOut (whip) + sineInOut (tilt + pull-back)", target: [2.5, 1.3, 1.9], start: [-2.5, 2.5, 3.8], end: [7, 3.5, 11], fov: 46, inFrame: "Raka besar di frame (53%), tuang di x 2,5 (rigging di kiri wajah) + aliran + percikan + sheen terlihat saat tilt-down, rel di dada", carry: "Raka + kaleng minyak + kapal — badai memuncak di tempat yang sama", concept: "Perintah kapten, satu tuangan: minyak melawan ombak yang pecah" },
  { shot: 6, angle: "high", move: "push-in makro (mendekat ke air) lalu pull-back wide laut", curve: "sineInOut (push-in) + sineInOut (pull-back)", target: [3, -2.05, 5.8], start: [3, 2.5, 8], end: [0, 3.5, 15], fov: 40, inFrame: "Makro push-in: hanya air + sheen tipis + garis angin lembut (tahan sampai f1400), baru pull-back ke wide laut", carry: "Permukaan air (subjek sama) — dari makro ke wide laut tenang", concept: "Sedekat molekul: lapisan tipis menyetrika riak, angin kehilangan cengkeraman" },
  { shot: 7, angle: "eye", move: "pull-back pelan (medium → wide dek + laut tenang)", curve: "sineInOut", target: [2, 1.0, 0.5], start: [3.25, 2.29, 5.17], end: [4.13, 3.20, 8.43], fov: 45, inFrame: "Duo di timur dek (tiang tidak membelah), laut tenang berkilau + langit cerah", carry: "Laut tenang + duo — badai pergi, minyak tinggal", concept: "Luckily / Unluckily: laut tenang, badai tetap badai" },
  { shot: 8, angle: "high", move: "fly-over drone (atas sekoci → kapal, sekoci tetap di frame bawah)", curve: "cubicInOut", target: [6, -2, 9], start: [6, 8.5, 17], end: [4, 10, 18], fov: 46, inFrame: "Sekoci berongga (interior + bangku + lantai terlihat dari atas) + papan STORM OIL + kaleng di bangku + dek + duo di frame atas", carry: "Sekoci + kaleng minyak — hukum 1894 sampai 1998", concept: "Dari kapal ke sekoci: dua ribu tahun kepercayaan, ditulis jadi hukum" },
  { shot: 9, angle: "eye", move: "push-in lambat (medium → CU dua wajah)", curve: "sineInOut", target: [2, 1.0, 0.5], start: [2, 2.29, 5.33], end: [2, 1.93, 3.98], fov: 40, inFrame: "Kedua wajah + senyum Raka", carry: "Duo (wajah) — debat penutup sup vs sains", concept: "Sup atau sains? Dua wajah, satu jawaban" },
  { shot: 10, angle: "high", move: "crane-up pelan + REST DIAM f2127-2157", curve: "sineInOut, lalu NOL (rest)", target: [2, 1.0, 0], start: [14.7, 3.0, 27.2], end: [14.7, 7.0, 27.2], fov: 44, inFrame: "Kapal utuh (dist 30 m) + matahari kecil (sunDiscAz -11, el 10, celah langit kiri atas) + laut tenang", carry: "Kapal + laut tenang — berlayar ke matahari, lalu diam", concept: "Kapal berlayar tenang ke matahari — lalu kamera diam, cerita selesai" },
];
export const BEATS: Beat[] = [
  { id: 1, kind: "hook" }, { id: 2, kind: "establishing" }, { id: 3, kind: "emosi" },
  { id: 4, kind: "emosi" }, { id: 5, kind: "aksi" }, { id: 6, kind: "aksi" },
  { id: 7, kind: "emosi" }, { id: 8, kind: "klimaks" }, { id: 9, kind: "emosi" },
  { id: 10, kind: "penutup" },
];
export const ANGLE_PLAN_AUTO = anglePlan(BEATS);
