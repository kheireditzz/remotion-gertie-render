// Why Wombats Poop Cubes — "WHY WOMBATS POOP CUBES" (Video 119, True Toon Tales).
// ORIGINAL. 1080x1920, 30 fps, TOTAL 2108 frame (70,25 dtk — dari audio / segments.json, 14 segmen).
// Batas scene AKTUAL dari voice-en/segments.json:
//   S1 0.40-3.38 | S2 3.63-10.08 | S3 10.33-20.79 | S4 21.04-28.32
//   S5 28.57-35.82 | S6 35.97-42.49 | S7 42.74-51.20 | S8 51.45-61.15
//   S9 61.30-67.46 | S10 67.61-70.25.
//   (S8a deadpan 51.45-54.55 Luckily, S8b Unluckily 54.55-61.15;
//   S9 callback Tommy 61.30-64.67, Raka 64.82-67.46; S10 CTA 67.61-70.25.)
// Dialog windows (segments.json): RAKA S1 f12-101, S3-1 f310-439, S3-2
// f550-624, S6 f1173-1275, S9 f1944-2024; TOMMY S3 f443-545, S6 f1079-1168,
// S9 f1839-1940. Lip-sync 4,2 Hz untuk SEMUA dialog. CARVER tidak bicara.
// DUO WAJIB (Kondo 7 Des ~22:22 WIB): TOMMY + RAKA berdua di setiap video.
// RAKA = pemeran utama (peneliti lapangan Australia, kamera mengikutinya);
// TOMMY = host channel (fedora khaki + jaket olive). Nama keduanya diucapkan
// (Raka: "Tommy" S3/S6/S9; Tommy: "Raka" S3). DEBAT 3 ronde: S3, S6, S9.
// KOSTUM CERITA (SHOT_SPEC.md): RAKA = kemeja khaki + celana cargo cokelat +
// sepatu bot (quiff tetap). TOMMY = fedora khaki + jaket olive.
// CARVER = Dr Scott Carver, ekolog UTas — kemeja lapangan + kacamata + topi
// rimba, TIDAK bicara.
// PENELITI LATAR = 6-8 orang di semak / stasiun lapangan, SEMUA stickman 2.98D.
// WOMBAT = hewan 3D volumetrik (BUKAN kartu): bare-nosed wombat asli 100%
// (ref 01): badan gempal berbulu abu-cokelat, kepala besar, hidung besar
// gelap, telinga kecil, kaki pendek bercakar, tanpa ekor kelihatan.
// KARAKTER 2.98D TETAP (Kondo 8 Des ~02:40 WIB): kartu 2D di dunia 3D,
// kartu 600x1000, sol y=975, tinggi ±2,25 m, billboard yaw-only, contact
// blob, idle (napas/kedip/lip-sync), kaki menapak saat jalan.
// DUNIA: semak Australia, Tasmania, golden hour — clearing utama (pusat
// 0,0,0): liang wombat (gundukan + lubang, x -1,8, z -2,2), batu datar besar
// (x 1,4, z -1,0) dengan tumpukan kubus, batang kayu tumbang (x 2,6, z 0,8),
// rumput berbilah BANYAK, semak, pohon gum (eucalyptus) mengelilingi clearing.
// STASIUN LAPANGAN (pusat -8,0,0): meja lapangan + model usus (tabung lunak
// dengan 2 pita kaku + 2 pita lentur, penampang persegi terbentuk di dalam).
// KONSEP KAMERA (SHOT_SPEC.md): satu kamera terus mengikuti satu kubus —
// dari tangan Raka, masuk ke usus wombat, keluar jadi tumpukan di atas batu,
// lalu jadi papan nama wilayah.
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
export const TOTAL = 2108; // 70,25 dtk x 30 fps (70,25*30 = 2107,5 -> 2108)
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
    name: "Dr Scott Carver (ekolog UTas)", body: "#a89058", legs: "#6a5a3a", shoes: "#5a3b2a",
    skin: "#f2c69c", hat: "cap", hatColor: "#8a6a42", hair: "#3a2a1a",
    brow: "#3a2a1a", browThick: 0.04, buttons: "#6a4a2a", pocket: "#f7f2e8", scale: 1.0,
  },
  warga: {
    name: "Peneliti latar", body: "#b8a06a", legs: "#8a6a42", shoes: "#5a3b2a",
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
  1: [{ who: "raka", action: "carry", pos: [0, 0, -0.8], rotY: 0 }],
  2: [{ who: "raka", action: "idle", pos: [-0.9, 0, -0.6], rotY: 0.3 }],
  3: [
    { who: "raka", action: "point", pos: [0.45, 0, -0.7], rotY: -0.3 },
    { who: "tommy", action: "cross", pos: [-0.65, 0, -0.7], rotY: 0.3 },
  ],
  4: [
    { who: "schauss", action: "point", pos: [-8.4, 0, -0.8], rotY: 0 },
    { who: "raka", action: "idle", pos: [-7.2, 0, 0.2], rotY: 0.3 },
  ],
  5: [
    { who: "schauss", action: "point", pos: [-8.4, 0, -0.8], rotY: 0 },
    { who: "raka", action: "idle", pos: [-7.2, 0, 0.2], rotY: 0.3 },
  ],
  6: [
    { who: "raka", action: "point", pos: [-7.5, 0, 0.5], rotY: -0.3 },
    { who: "tommy", action: "cross", pos: [-8.5, 0, -0.5], rotY: 0.3 },
  ],
  7: [
    { who: "raka", action: "idle", pos: [0.5, 0, 0.6], rotY: -0.2 },
    { who: "tommy", action: "idle", pos: [-0.7, 0, 0.8], rotY: 0.2 },
  ],
  8: [
    { who: "raka", action: "idle", pos: [0.55, 0, -0.7], rotY: 0 },
    { who: "tommy", action: "idle", pos: [-0.55, 0, -0.7], rotY: 0 },
  ],
  9: [
    { who: "raka", action: "grin", pos: [0.6, 0, -0.7], rotY: 0 },
    { who: "tommy", action: "grin", pos: [-0.6, 0, -0.7], rotY: 0 },
  ],
  10: [
    { who: "raka", action: "idle", pos: [1.0, 0, 3.6], rotY: 0 },
    { who: "tommy", action: "idle", pos: [0.0, 0, 3.6], rotY: 0 },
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
// Clearing utama pusat (0,0,0): liang di (-1,8, -2,2), batu datar (1,4, -1,0),
// batang kayu (2,6, 0,8). Stasiun lapangan pusat (-8,0,0): meja + model usus.
// Pohon gum mengelilingi clearing radius 7-20 m.
export const BURROW: { x: number; z: number } = { x: -1.8, z: -2.2 };
export const FLAT_ROCK: { x: number; z: number; topY: number } = { x: 1.4, z: -1.0, topY: 0.35 };
export const LOG_POS: { x: number; z: number; yaw: number } = { x: 2.6, z: 0.8, yaw: 0.5 };
export const FIELD_TABLE: [number, number] = [-8, 0.3];
export const GUT_MODEL_POS: V3 = [-8, 0.82, 0.3];
export const CUBE_HEX = "#4a3524";
export const CAMP: [number, number] = [0, -0.7];
export const GATE_X = 2.6; export const FLAG_X = 6; export const FLAG_Z = 2.4;
export const SIGN_X = 0; export const ARSENAL_X = 6;
// compat names (world.ts/cast.ts pola pabrik)
export const CELL_PINK: { x: [number, number]; z: [number, number]; h: number } = { x: [-2.6, 2.6], z: [-2.4, 2.4], h: 2.8 };
export const CELL_GREY: { x: [number, number]; z: [number, number]; h: number } = { x: [3.4, 8.6], z: [-2.4, 2.4], h: 2.8 };
export const TEST_ROOM: { x: [number, number]; z: [number, number]; h: number } = { x: [-10, -6], z: [-2.4, 2.4], h: 2.8 };
export const CORRIDOR: { x: [number, number]; z: [number, number]; h: number } = { x: [-10, 10], z: [2.4, 5.5], h: 7 };

// ---------------- story beats (frames at 30 fps, from segments.json) ----------------
export const RAKA_S1_W = 12;      // S1 hook "This wombat poops cubes..." mulai (0,40 dtk)
export const RAKA_S1_END = 101;   // S1 selesai (3,38 dtk)
export const RAKA_S3A_W = 310;    // S3 Raka-1 "Eighty to a hundred..." mulai
export const RAKA_S3A_END = 439;
export const TOMMY_S3_W = 443;    // S3 Tommy "Cubes? Come on, Raka..." mulai
export const TOMMY_S3_END = 545;
export const RAKA_S3B_W = 550;    // S3 Raka-2 "Not this poop, Tommy..." mulai
export const RAKA_S3B_END = 624;
export const TOMMY_S5_W = 1079;   // S6 Tommy "So its guts are a mould?..." mulai
export const TOMMY_S5_END = 1168;
export const RAKA_S5_W = 1173;    // S6 Raka "Exactly, Tommy..." mulai
export const RAKA_S5_END = 1275;
export const TOMMY_S7_W = 1839;   // S9 Tommy "So the toughest little digger..." mulai
export const TOMMY_S7_END = 1940;
export const RAKA_S7_W = 1944;    // S9 Raka "With cubes, Tommy..." mulai
export const RAKA_S7_END = 2024;
export const UNLUCKILY_F = 1636;  // kata "Unluckily" (54,55 dtk) — flip + record scratch 54,15 dtk
export const MUSIC_STOP = 1543;   // musik berhenti total (51,45 dtk) — deadpan S8
export const CTA_W = 2028;        // "Subscribe," mulai (67,61 dtk)
export const SUBSCRIBE = 2028;
export const SHARE_LAST = 2108;   // kata terakhir "there." (70,25 dtk)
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
/** Tidak ada kilat di video ini — flash selalu 0 (golden hour outdoor). */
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
export const schaussTalking = (_f: number): boolean => false; // Carver TIDAK bicara
export const franklinTalking = schaussTalking;
export const kaptenTalking = (_f: number): boolean => false;
export const carverTalking = schaussTalking;
/** plain fade-out (S10 tail f2076-2108). */
export const fadeAt = (f: number): number => {
  if (f < 2076) return 0;
  if (f >= TOTAL) return 1;
  return smooth((f - 2076) / 32);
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
/** Kubus keluar dari ujung model usus S5 (f857-1075): 0 -> 1, kubus meluncur
 *  keluar dari tabung lalu berhenti di atas meja. */
export const gutCubeAt = (f: number): number => {
  if (f < 950) return 0;
  if (f >= 1075) return 1;
  return smooth((f - 950) / 125);
};
/** Kubus jatuh ke atas batu datar S7 (f1282-1536): 0 di udara -> 1 menapak
 *  di tumpukan (jatuh selama f1330-1360, lalu diam). */
export const cubeDropAt = (f: number): number => {
  if (f < 1330) return 0;
  if (f >= 1360) return 1;
  return smooth((f - 1330) / 30);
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
/** RAKA: S1 hook di clearing | S2 menonton wombat | S3 debat |
 *  S4/S5/S6 di stasiun lapangan (meja usus) | S7 menonton wombat di batu |
 *  S8/S9 duo di clearing | S10 berjalan menjauh ke selatan. */
const RAKA_KEYS: Key[] = [
  { f: 0, p: [0, 0, -0.8] }, { f: 101, p: [0, 0, -0.8] },
  { f: 109, p: [-0.9, 0, -0.6] }, { f: 302, p: [-0.9, 0, -0.6] },
  { f: 310, p: [0.3, 0, -0.5] }, { f: 624, p: [0.3, 0, -0.5] },
  { f: 631, p: [-7.2, 0, 0.2] }, { f: 1075, p: [-7.2, 0, 0.2] },
  { f: 1079, p: [-7.5, 0, 0.5] }, { f: 1275, p: [-7.5, 0, 0.5] },
  { f: 1282, p: [0.5, 0, 0.6] }, { f: 1536, p: [0.5, 0, 0.6] },
  { f: 1543, p: [0.25, 0, -0.4] }, { f: 1834, p: [0.25, 0, -0.4] },
  { f: 1839, p: [0.3, 0, -0.4] }, { f: 2024, p: [0.3, 0, -0.4] },
  { f: 2028, p: [0.3, 0, -0.2] }, { f: 2108, p: [-0.8, 0, -1.5] }, // S10: berjalan menjauh ke liang (utara), di frame crane-up
];
export const rakaAt = (f: number): V3 => lerpKeys(RAKA_KEYS)(f);
const TOMMY_KEYS: Key[] = [
  { f: 0, p: [1.6, 0, 1.0] },
  { f: 109, p: [-1.8, 0, 0.6] }, { f: 302, p: [-1.8, 0, 0.6] },
  { f: 310, p: [-0.7, 0, -0.5] }, { f: 624, p: [-0.7, 0, -0.5] },
  { f: 631, p: [-8.9, 0, 1.2] }, { f: 1075, p: [-8.9, 0, 1.2] },
  { f: 1079, p: [-8.5, 0, -0.5] }, { f: 1275, p: [-8.5, 0, -0.5] },
  { f: 1282, p: [-0.7, 0, 0.8] }, { f: 1536, p: [-0.7, 0, 0.8] },
  { f: 1543, p: [-0.75, 0, -0.4] }, { f: 1834, p: [-0.75, 0, -0.4] },
  { f: 1839, p: [-0.8, 0, -0.4] }, { f: 2024, p: [-0.8, 0, -0.4] },
  { f: 2028, p: [-0.8, 0, -0.2] }, { f: 2108, p: [-1.5, 0, -1.3] }, // S10: Tommy ikut ke liang
];
export const tommyAt = (f: number): V3 => lerpKeys(TOMMY_KEYS)(f);
const SCHAUSS_KEYS: Key[] = [
  { f: 0, p: [-8.4, 0, -0.8] },
  { f: 1275, p: [-8.4, 0, -0.8] }, // tahan di meja usus selama S4-S6
  { f: 2108, p: [-8.4, 0, -0.8] },
];
export const schaussAt = (f: number): V3 => lerpKeys(SCHAUSS_KEYS)(f);
export const carverAt = schaussAt;
export const franklinAt = schaussAt;
export const kaptenAt = (_f: number): V3 => [1.6, 0, 1.0];
export const walkXAt = (f: number): number => rakaAt(f)[0];

/** WOMBAT (3D): S1 mengendus di belakang Raka | S2 BERJALAN waddle dari
 *  kiri clearing ke batu (x -1,6 -> 0,9, 193 f = 2,5 m / 6,4 dtk = 0,39 m/s
 *  — jalan pelan wombat; kaki menapak, goyang waddle) | S7 di batu menaruh
 *  kubus | S8 di dekat liang | S9 latar belakang duo | S10 berjalan ke liang. */
const WOMBAT_KEYS: Key[] = [
  { f: 0, p: [0.8, 0, -1.7] }, { f: 101, p: [0.8, 0, -1.7] }, // S1: kanan-belakang Raka, utuh di frame, kepala menghadap kamera (yaw -0,56)
  { f: 109, p: [-1.6, 0, -0.8] }, { f: 302, p: [0.9, 0, -1.1] },
  { f: 310, p: [0.9, 0, -1.1] }, { f: 624, p: [0.9, 0, -1.1] },
  { f: 631, p: [0.9, 0, -1.1] }, { f: 1275, p: [0.9, 0, -1.1] },
  { f: 1282, p: [1.7, 0, -1.4] }, { f: 1536, p: [1.7, 0, -1.4] }, // di atas batu datar (batu pindah ke 1.7,-1.4)
  { f: 1543, p: [-1.2, 0, -1.6] }, { f: 1834, p: [-1.2, 0, -1.6] },
  { f: 1839, p: [2.2, 0, 1.2] }, { f: 2024, p: [2.2, 0, 1.2] },
  { f: 2028, p: [0.5, 0, 1.0] }, { f: 2108, p: [-1.2, 0, -1.8] },
];
export const wombatAt = (f: number): V3 => lerpKeys(WOMBAT_KEYS)(f);
/** Arah hadap wombat (yaw, radian): menghadap arah jalan / arah pandang. */
export const wombatYawAt = (f: number): number => {
  if (f < 109) return -0.56; // S1: kepala menghadap kamera (dulu 2,6 = membelakangi kamera, hanya pantat yang terlihat)
  if (f < 302) return Math.PI / 2; // berjalan ke +x (ke batu)
  if (f < 1282) return 0.4;
  if (f < 1536) return -0.5; // di batu, menghadap kamera
  if (f < 1839) return 2.2; // di liang
  if (f < 2028) return -2.0;
  return 2.6; // berjalan ke liang
};

// ---------------- expressions per shot ----------------
export const rakaExpr = (f: number): string =>
  f < 101 ? "neutral" : f < 302 ? "neutral" : f < 624 ? "stern" : f < 1075 ? "neutral"
  : f < 1275 ? "stern" : f < 1536 ? "neutral" : f < 1834 ? "neutral"
  : f < 2024 ? "grin" : "neutral";
export const tommyExpr = (f: number): string =>
  f < 302 ? "neutral" : f < 624 ? "stern" : f < 1075 ? "neutral"
  : f < 1079 ? "neutral" : f < 1168 ? "shock" : f < 1275 ? "shock" : f < 1536 ? "stern"
  : f < 1834 ? "neutral" : f < 2024 ? "grin" : "neutral";
export const schaussExpr = (f: number): string => "neutral";
export const carverExpr = schaussExpr;
export const franklinExpr = schaussExpr;
export const kaptenExpr = (f: number): string => "stern";

// ---------------- props: kubus / model usus / cincin ----------------
export type CubeState = { visible: boolean; inHand: boolean };
/** Kubus wombat di telapak tangan Raka (S1 hook, S3 debat, S6 "square peg"). */
export const cubeInHandAt = (f: number): CubeState => ({
  visible: (f >= 0 && f < 302) || (f >= 310 && f < 624) || (f >= 1079 && f < 1275),
  inHand: true,
});
/** Model usus di atas meja lapangan (S4/S5/S6 saja). */
export const gutModelAt = (f: number): { visible: boolean } => ({ visible: f >= 631 && f < 1275 });
/** Cincin bundar (anus bundar — "square peg through a round hole", S6):
 *  cincin kayu di tangan Raka, kubus lewat di tengahnya. */
export const ringAt = (f: number): { visible: boolean } => ({ visible: f >= 1079 && f < 1275 });
/** Buku catatan lapangan di tangan Raka (S4/S5, di stasiun lapangan). */
export const notebookAt = (f: number): { visible: boolean } => ({ visible: f >= 631 && f < 1075 });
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

// ---------------- crowd (peneliti latar di semak / dekat liang) ----------------
export const crowdPos = (i: number): [number, number] => {
  const xs = [-6, -4, -2, 4, 6, 8];
  const zs = [3.2, 4.6, 3.4, 4.4, 3.2, 4.6];
  return [xs[i % xs.length], zs[i % zs.length]];
};
export const porchPos = (i: number): [number, number] => crowdPos(i);
/** Peneliti latar di SEMAK SELATAN clearing (z 3,2..4,6) — jauh dari jalur
 *  jalan duo S10 (x 0..1, z 3,6..4,4) dan tidak di garis pandang S3. */
export const DECK_CREW: [number, number][] = [
  [-6, 3.4], [-4, 4.6], [-2.5, 3.2], [4, 4.6], [6.5, 3.2], [8, 4.4],
  [-8, 4.4], [5.5, 4.6],
];
export const PIER_CREW: [number, number][] = [
  [-6, 3.4], [-4, 4.6], [4, 4.6], [6.5, 3.2],
];
export const CROWD: [number, number][] = DECK_CREW;
/** Peneliti latar di dekat liang + batu (clearing utara). */
export const CELL_CREW: [number, number][] = [
  [-2.6, -1.2], [2.2, 1.0], [-4, -2], [5, -1.5],
];

// ---------------- camera shake / rest ----------------
/** Camera shake: 0 kecuali saat "Unluckily" (f1636) — guncang kecil lalu
 *  decay 14 f (kubus jadi peringatan bau). */
export const shakeAt = (f: number): number => {
  const d = f - UNLUCKILY_F;
  if (d < 0 || d > 14) return 0;
  return (1 - d / 14) * 0.5;
};
/** Onetake float envelope: 1 normal, smoothstep ke 0 dalam 12 f sebelum rest,
 *  0 selama rest (kamera DIAM TOTAL f2078-2108). */
export const floatEnv = (f: number): number => {
  if (f >= REST.a) return 0;
  if (f >= REST.a - 12) {
    const u = (f - (REST.a - 12)) / 12;
    return 1 - (u * u * (3 - 2 * u));
  }
  return 1;
};
/** Rest benar (Onetake): S10 kamera DIAM TOTAL f2078-2108 (30 f, 1 dtk),
 *  crane selesai f2063, lalu hold diam. */
export const REST = { a: 2078, b: 2108 };

// ---------------- SHOTS ----------------
export type ShotDef = {
  n: number; a: number; b: number; light: "day" | "calm" | "silver" | "golden";
  crowd?: "hook" | "ship" | "debate" | "pond" | "pour" | "macro" | "calm" | "lifeboat" | "callback" | "cta";
  onetake?: { carry: string; inFrame: string; concept: string };
  sunDiscAz?: number; sunDiscEl?: number;
};
export const SHOTS: ShotDef[] = [
  { n: 1, a: 0, b: 101, light: "golden", crowd: "hook",
    onetake: { carry: "Kubus di tangan Raka + wombat — hook besar jadi jangkar tiap shot berikut",
      inFrame: "Raka close-up 65%, wajah besar + kemeja khaki + kubus di tangan + wombat di belakang",
      concept: "Wajah dulu, kubus kemudian: peneliti memegang poop berbentuk kubus" } },
  { n: 2, a: 109, b: 302, light: "golden", crowd: "ship",
    onetake: { carry: "Kubus (makro → wide) + wombat berjalan ke batu",
      inFrame: "Makro: kubus di tangan; pull-back: wombat + batu + tumpukan kubus + liang",
      concept: "Dari kubus 2 cm ke semak Australia: satu hewan, seratus kubus semalam" } },
  { n: 3, a: 310, b: 624, light: "golden", crowd: "debate",
    onetake: { carry: "Raka + Tommy (duo) + kubus",
      inFrame: "Raka vs Tommy berhadapan, kubus di tangan Raka, peneliti latar di semak",
      concept: "Dua kepala beradu di clearing: kubus melawan bulat?" } },
  { n: 4, a: 631, b: 850, light: "day", crowd: "pour",
    onetake: { carry: "Model usus (tabung → penampang persegi)",
      inFrame: "Model usus + tangan Carver + papan catatan + meja lapangan",
      concept: "Meja lapangan Tasmania 2018: rahasia di ujung usus" } },
  { n: 5, a: 857, b: 1075, light: "day", crowd: "macro",
    onetake: { carry: "Kubus keluar dari usus (penampang persegi → kubus baru)",
      inFrame: "Penampang persegi + pita kaku/lentur + kubus baru meluncur keluar",
      concept: "Sedekat dinding usus: pita kaku menekan, sudut kubus lahir" } },
  { n: 6, a: 1079, b: 1275, light: "day", crowd: "debate",
    onetake: { carry: "Duo + kubus + cincin bundar (square peg, round hole)",
      inFrame: "Kedua wajah + kubus + cincin bundar di tangan Raka + model usus",
      concept: "Kubus lewat lubang bundar: square peg through a round hole" } },
  { n: 7, a: 1282, b: 1536, light: "golden", crowd: "calm",
    onetake: { carry: "Wombat + kubus di atas batu",
      inFrame: "Wombat + batu datar + tumpukan kubus + batang kayu + liang",
      concept: "Wombat menaruh kubus di atas batu: papan nama yang tidak menggelinding" } },
  { n: 8, a: 1543, b: 1834, light: "golden", crowd: "calm",
    onetake: { carry: "Duo + clearing + liang",
      inFrame: "Duo + liang + batu kubus, cahaya hangat → dingin saat Unluckily",
      concept: "Luckily / Unluckily: kubus diam, bau bicara" } },
  { n: 9, a: 1839, b: 2024, light: "golden", crowd: "callback",
    onetake: { carry: "Duo (wajah) — debat penutup kubus vs papan nama",
      inFrame: "Kedua wajah + senyum Raka + wombat kecil di belakang",
      concept: "Kubus atau papan nama? Dua wajah, satu jawaban" } },
  { n: 10, a: 2028, b: 2108, light: "golden", crowd: "cta",
    onetake: { carry: "Clearing + liang — duo + wombat berjalan menjauh, lalu diam",
      inFrame: "Semak utuh + liang + duo kecil + wombat berjalan menjauh",
      concept: "Duo + wombat berjalan ke liang — lalu kamera diam, cerita selesai" } },
];
export const XFADE: Record<number, number> = {};
export const shotAt = (f: number): number => {
  for (let i = SHOTS.length - 1; i >= 0; i--) if (f >= SHOTS[i].a) return SHOTS[i].n;
  return 1;
};
/** Cahaya per frame: stasiun lapangan terang ("day"), S8 dingin setelah
 *  "Unluckily" ("silver" f1636-1834), sisanya golden hour ("golden"). */
export const lightAt = (f: number): "day" | "calm" | "silver" | "golden" => {
  if (f >= 631 && f < 1275) return "day";
  if (f >= UNLUCKILY_F && f < 1839) return "silver";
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
export const CAMERA_CONCEPT = "Satu kamera terus mengikuti satu kubus — dari tangan Raka, masuk ke usus wombat, keluar jadi tumpukan di atas batu, lalu jadi papan nama wilayah.";

// ---------------- camera (Onetake: satu kamera terus per scene, carry tiap batas) ----------------
// Kurva (t80): follow sineInOut, whip expoInOut, snap expoOut (t80 0,23),
// settle spring. Chase 0,1 dtk (lookAhead 0,1 di tracking). Satu rest
// benar f2078-2108. Variasi panjang shot: terpendek S10 80 f, terpanjang
// S3 314 f.
/** S1 HOOK — CU MURNI sepanjang shot: Raka di (0,0,-0,8), kamera diagonal
 *  di clearing (-1,52, 1,6, 2,26), dist 3,6, fov 38, creep 10%.
 *  Wombat di belakang Raka (0,9, -1,6) — di frame, tidak menutupi wajah. */
export const S1_CU = lowAngle([0, 0, -0.8], 3.3, 1.6, { azDeg: -25, lookY: 1.05, fov: 38, creep: 0.10 });
// S2: makro kubus di tangan Raka -> pull-back wide clearing (wombat berjalan).
export const S2_MACRO = { pos: [0.4, 1.5, 0.6] as V3, look: [0.1, 1.0, -0.8] as V3, fov: 38 };
export const S2_MACRO_CLOSE = { pos: [0.2, 1.3, 0.0] as V3, look: [0.0, 1.0, -0.8] as V3, fov: 38 };
export const S2_WIDE = { pos: [2.2, 2.6, 3.4] as V3, look: [0, 0.9, -1.0] as V3, fov: 48 };
// S3: orbit two-shot debat, radius 2,9, busur 14° (az -7 -> +7).
export const S3_CAM = orbit3d([-0.1, 0, -0.7], 2.9, 1.9, 14, 10.6, { startAzDeg: -7, lookY: 1.1, fov: 55 });
// S4: crane turun dari atas stasiun lapangan ke medium Carver + model usus.
export const S4_HIGH = { pos: [-5.7, 3.0, 2.6] as V3, look: [-7.9, 1.0, 0.25] as V3, fov: 50 };
export const S4_LOW = { pos: [-5.7, 2.0, 2.1] as V3, look: [-7.9, 1.0, 0.25] as V3, fov: 52 };
// S5: push-in makro ke penampang model usus di atas meja.
export const S5_HIGH = { pos: [-6.6, 2.2, 2.2] as V3, look: [-8.0, 0.95, 0.3] as V3, fov: 46 };
export const S5_LOW = { pos: [-7.0, 1.5, 1.4] as V3, look: [-8.0, 0.9, 0.3] as V3, fov: 40 };
// S6: push-in lambat medium -> CU dua wajah + kubus + cincin di meja usus.
export const S6_CAM = pushIn3d([-8.2, 0, 0.0], 5.0, 2.9, 4.2, { azDeg: 0, elevDeg: 6, lookY: 1.0, fov: 52 });
// S7: tracking mengikuti wombat ke batu (x -1,6 -> 1,4) + tilt down ke kubus.
export const S7_TRACK = pushIn3d(
  (t: number) => { const p = wombatAt(1282 + t * FPS); return [p[0], 0, p[2]] as V3; },
  2.8, 2.5, 8.1, { azDeg: 0, elevDeg: 12, lookY: 0.9, fov: 52 },
);
// S8: pull-back pelan medium -> wide clearing + liang.
export const S8_CAM = pushIn3d([0, 0, -0.7], 4.2, 6.0, 5.23, { azDeg: 4, elevDeg: 12, lookY: 1.0, fov: 45 });
// S9: push-in lambat medium -> CU dua wajah.
export const S9_CAM = pushIn3d([0, 0, -0.7], 4.6, 2.9, 3.83, { azDeg: 0, elevDeg: 6, lookY: 1.0, fov: 52 });
// S10: crane naik VERTIKAL di clearing (x 0,5, z 4, y 2,5 -> 5,0) + REST
// DIAM f2078-2108. Kamera naik lurus di tempat, menatap duo + liang.
export const S10_TOP = { pos: [0.5, 2.5, 4.9] as V3, look: [0, 1.0, -1.0] as V3, fov: 44 };
export const S10_HIGH = { pos: [0.5, 5.0, 4.9] as V3, look: [0, 1.0, -1.0] as V3, fov: 44 };

export const S1_CAM = toCamFn((u: number) => {
  return S1_CU(u);
}, 0, 101);
export const S2_CAM = toCamFn((u: number) => {
  if (u < 0.25) {
    const g = smooth(u / 0.25);
    const a = S2_MACRO, b = S2_MACRO_CLOSE;
    return {
      pos: [a.pos[0] + (b.pos[0] - a.pos[0]) * g, a.pos[1] + (b.pos[1] - a.pos[1]) * g, a.pos[2] + (b.pos[2] - a.pos[2]) * g] as V3,
      look: [a.look[0] + (b.look[0] - a.look[0]) * g, a.look[1] + (b.look[1] - a.look[1]) * g, a.look[2] + (b.look[2] - a.look[2]) * g] as V3,
      fov: a.fov + (b.fov - a.fov) * g,
    };
  }
  const g = smooth((u - 0.25) / 0.75);
  const a = S2_MACRO_CLOSE, b = S2_WIDE;
  return {
    pos: [a.pos[0] + (b.pos[0] - a.pos[0]) * g, a.pos[1] + (b.pos[1] - a.pos[1]) * g, a.pos[2] + (b.pos[2] - a.pos[2]) * g] as V3,
    look: [a.look[0] + (b.look[0] - a.look[0]) * g, a.look[1] + (b.look[1] - a.look[1]) * g, a.look[2] + (b.look[2] - a.look[2]) * g] as V3,
    fov: a.fov + (b.fov - a.fov) * g,
  };
}, 109, 193);
export const S4_CAM = toCamFn((u: number) => {
  const g = 1 - Math.pow(1 - u, 1.6);
  const a = S4_HIGH, b = S4_LOW;
  return {
    pos: [a.pos[0] + (b.pos[0] - a.pos[0]) * g, a.pos[1] + (b.pos[1] - a.pos[1]) * g, a.pos[2] + (b.pos[2] - a.pos[2]) * g] as V3,
    look: [a.look[0] + (b.look[0] - a.look[0]) * g, a.look[1] + (b.look[1] - a.look[1]) * g, a.look[2] + (b.look[2] - a.look[2]) * g] as V3,
    fov: a.fov + (b.fov - a.fov) * g,
  };
}, 631, 219);
export const S5_CAM = toCamFn((u: number) => {
  const g = smooth(u);
  const a = S5_HIGH, b = S5_LOW;
  return {
    pos: [a.pos[0] + (b.pos[0] - a.pos[0]) * g, a.pos[1] + (b.pos[1] - a.pos[1]) * g, a.pos[2] + (b.pos[2] - a.pos[2]) * g] as V3,
    look: [a.look[0] + (b.look[0] - a.look[0]) * g, a.look[1] + (b.look[1] - a.look[1]) * g, a.look[2] + (b.look[2] - a.look[2]) * g] as V3,
    fov: a.fov + (b.fov - a.fov) * g,
  };
}, 857, 218);
export const S7_CAM = toCamFn((u: number) => S7_TRACK(u), 1282, 254);
export const S10_CAM = toCamFn((u: number) => {
  const g = smooth(Math.min(1, (u * 80) / 50));
  const a = S10_TOP, b = S10_HIGH;
  return {
    pos: [a.pos[0] + (b.pos[0] - a.pos[0]) * g, a.pos[1] + (b.pos[1] - a.pos[1]) * g, a.pos[2] + (b.pos[2] - a.pos[2]) * g] as V3,
    look: [a.look[0] + (b.look[0] - a.look[0]) * g, a.look[1] + (b.look[1] - a.look[1]) * g, a.look[2] + (b.look[2] - a.look[2]) * g] as V3,
    fov: a.fov + (b.fov - a.fov) * g,
  };
}, 2028, 80);
export const CAMS: { a: number; b: number; cam: (f: number) => { pos: V3; look: V3; fov: number } }[] = [
  { a: 0, b: 101, cam: S1_CAM },
  { a: 109, b: 302, cam: S2_CAM },
  { a: 310, b: 624, cam: toCamFn(S3_CAM, 310, 314) },
  { a: 631, b: 850, cam: S4_CAM },
  { a: 857, b: 1075, cam: S5_CAM },
  { a: 1079, b: 1275, cam: toCamFn(S6_CAM, 1079, 196) },
  { a: 1282, b: 1536, cam: S7_CAM },
  { a: 1543, b: 1834, cam: toCamFn(S8_CAM, 1543, 291) },
  { a: 1839, b: 2024, cam: toCamFn(S9_CAM, 1839, 185) },
  { a: 2028, b: 2108, cam: S10_CAM },
];
export const camAt = (f: number): { pos: V3; look: V3; fov: number } => {
  for (const c of CAMS) if (f >= c.a && f <= c.b) return c.cam(f);
  // di sela shot (gap 5-8 f): tahan kamera shot sebelumnya
  for (let i = CAMS.length - 1; i >= 0; i--) if (f > CAMS[i].b) return CAMS[i].cam(CAMS[i].b);
  return CAMS[0].cam(0);
};
export const keyEnd = (f: number): { pos: V3; look: V3; fov: number } => camAt(f);
export const SHAKES: Record<number, number> = { 8: UNLUCKILY_F };
export const ANGLE_PLAN: { shot: number; angle: string; move: string; curve: string; target: V3; start: V3; end: V3; fov: number; inFrame: string; carry: string; concept: string }[] = [
  { shot: 1, angle: "low", move: "close-up ditahan (slow push-in, tanpa reveal)", curve: "sineInOut, creep 10% sepanjang shot", target: [0, 1.05, -0.8], start: [-1.39, 1.6, 1.99], end: [-1.25, 1.6, 1.74], fov: 38, inFrame: "Raka close-up 65-70% sepanjang hook, wajah + kemeja khaki + kubus di tangan terbaca dalam 1 dtk, wombat di belakang", carry: "Kubus di tangan Raka + wombat — hook besar jadi jangkar tiap shot berikut", concept: "Wajah dulu, kubus kemudian: peneliti memegang poop berbentuk kubus" },
  { shot: 2, angle: "high", move: "makro kubus lalu pull-back wide clearing", curve: "sineInOut (makro) + sineInOut (pull-back)", target: [0, 1.0, -0.8], start: [0.4, 1.5, 0.6], end: [2.2, 2.6, 3.4], fov: 48, inFrame: "Makro: hanya kubus di tangan; pull-back: wombat + batu + tumpukan kubus + liang", carry: "Kubus (makro → wide) + wombat berjalan ke batu", concept: "Dari kubus 2 cm ke semak Australia: satu hewan, seratus kubus semalam" },
  { shot: 3, angle: "eye", move: "orbit 14° di clearing", curve: "sineInOut", target: [-0.1, 1.1, -0.7], start: [-0.45, 1.9, 2.18], end: [0.25, 1.9, 2.18], fov: 55, inFrame: "Raka + Tommy two-shot medium (duo 75% lebar frame), semak di tepi frame", carry: "Raka + Tommy (duo) + kubus", concept: "Dua kepala beradu di clearing: kubus melawan bulat?" },
  { shot: 4, angle: "high", move: "crane-down (atas stasiun lapangan → medium Carver + model usus)", curve: "ease dipercepat 1-(1-u)^1,6", target: [-8.0, 1.0, 0.3], start: [-6.1, 3.0, 2.4], end: [-6.1, 2.0, 1.9], fov: 52, inFrame: "Carver memegang model usus + papan catatan + meja lapangan", carry: "Model usus (tabung → penampang persegi)", concept: "Meja lapangan Tasmania 2018: rahasia di ujung usus" },
  { shot: 5, angle: "eye", move: "push-in makro ke penampang usus", curve: "sineInOut", target: [-8.0, 0.9, 0.3], start: [-6.6, 2.2, 2.2], end: [-7.0, 1.5, 1.4], fov: 40, inFrame: "Penampang persegi + pita kaku/lentur + kubus baru meluncur keluar", carry: "Kubus keluar dari usus (penampang persegi → kubus baru)", concept: "Sedekat dinding usus: pita kaku menekan, sudut kubus lahir" },
  { shot: 6, angle: "eye", move: "push-in lambat di meja usus (medium → CU dua wajah + kubus + cincin)", curve: "sineInOut", target: [-8.0, 1.0, 0.0], start: [-8.0, 1.48, 4.6], end: [-8.0, 1.30, 2.9], fov: 52, inFrame: "Kedua wajah + kubus + cincin bundar di tangan Raka + model usus", carry: "Duo + kubus + cincin bundar (square peg, round hole)", concept: "Kubus lewat lubang bundar: square peg through a round hole" },
  { shot: 7, angle: "eye", move: "tracking mengikuti wombat ke batu + tilt down ke kubus", curve: "sineInOut", target: [1.4, 0.9, -0.5], start: [-1.25, 1.88, 2.2], end: [1.75, 1.83, 2.2], fov: 52, inFrame: "Wombat besar di frame + batu datar + tumpukan kubus + batang kayu + liang", carry: "Wombat + kubus di atas batu", concept: "Wombat menaruh kubus di atas batu: papan nama yang tidak menggelinding" },
  { shot: 8, angle: "eye", move: "pull-back pelan (medium → wide clearing + liang)", curve: "sineInOut", target: [0, 1.0, -0.7], start: [0.71, 1.87, 3.35], end: [1.02, 2.25, 5.08], fov: 45, inFrame: "Duo di clearing + liang + batu kubus, cahaya hangat → dingin saat Unluckily", carry: "Duo + clearing + liang", concept: "Luckily / Unluckily: kubus diam, bau bicara" },
  { shot: 9, angle: "eye", move: "push-in lambat di clearing (medium → CU dua wajah)", curve: "sineInOut", target: [0, 1.0, -0.7], start: [0, 1.48, 3.88], end: [0, 1.30, 2.18], fov: 52, inFrame: "Kedua wajah + senyum Raka + wombat kecil di belakang", carry: "Duo (wajah) — debat penutup kubus vs papan nama", concept: "Kubus atau papan nama? Dua wajah, satu jawaban" },
  { shot: 10, angle: "high", move: "crane-up pelan di clearing menatap duo + liang + REST DIAM f2078-2108", curve: "sineInOut, lalu NOL (rest)", target: [0, 1.0, -1.0], start: [0.5, 2.5, 4.9], end: [0.5, 5.0, 4.9], fov: 44, inFrame: "Semak utuh + liang + duo kecil + wombat berjalan menjauh", carry: "Clearing + liang — duo + wombat berjalan menjauh, lalu diam", concept: "Duo + wombat berjalan ke liang — lalu kamera diam, cerita selesai" },
];
export const BEATS: Beat[] = [
  { id: 1, kind: "hook" }, { id: 2, kind: "establishing" }, { id: 3, kind: "emosi" },
  { id: 4, kind: "emosi" }, { id: 5, kind: "aksi" }, { id: 6, kind: "emosi" },
  { id: 7, kind: "aksi" }, { id: 8, kind: "emosi" }, { id: 9, kind: "emosi" },
  { id: 10, kind: "penutup" },
];
export const ANGLE_PLAN_AUTO = anglePlan(BEATS);
