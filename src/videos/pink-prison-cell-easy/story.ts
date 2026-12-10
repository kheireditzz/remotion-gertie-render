// Pink Prison Cell Experiment — "THE PINK PRISON CELL EXPERIMENT" (Video 110, True Toon Tales).
// ORIGINAL. 1080x1920, 30 fps, TOTAL 2098 frame (69,92 dtk — dari audio / segments.json, 15 segmen).
// Batas scene AKTUAL dari voice-en/segments.json:
//   S1 0.40-3.483 | S2 3.733-11.457 | S3 11.707-22.333 | S4 22.583-30.68
//   S5 30.93-40.296 | S6 40.546-47.878 | S7 48.128-69.919.
//   (S7a deadpan 48.128-53.215, S7b konsekuensi 53.365-61.121, S7c callback
//   61.271-66.818, S7d CTA+fade 66.968-69.919.)
// Dialog windows (segments.json): RAKA S1 f12-104, S3-1 f351-469, S3-2
// f576-670, S5 f1159-1209, S7c f1939-2005; TOMMY S3 f473-571, S5 f1084-1154,
// S7c f1838-1935. Lip-sync 4,2 Hz untuk SEMUA dialog. SCHAUSS tidak bicara.
// DUO WAJIB (Kondo 7 Des ~22:22 WIB): TOMMY + RAKA berdua di setiap video.
// RAKA = pemeran utama (narapidana oranye, kamera mengikutinya); TOMMY =
// sipir navy (meragukan). Nama keduanya diucapkan (Raka: "Tommy" S3/S5/S7;
// Tommy: "Raka" S3). DEBAT 3 ronde: S3, S5, S7c.
// KOSTUM CERITA (SHOT_SPEC.md): RAKA = baju tahanan oranye + nomor di dada
// + sepatu kanvas putih. TOMMY = seragam sipir navy + topi sipir + lencana.
// SCHAUSS = jas cokelat 1970-an + dasi + kacamata bulat, TIDAK bicara.
// NARAPIDANA + SIPIR LATAR = 6-10 orang di koridor/sel, SEMUA stickman 2.98D.
// KARAKTER 2.98D TETAP (Kondo 8 Des ~02:40 WIB): kartu 2D di dunia 3D,
// kartu 600x1000, sol y=975, tinggi ±2,25 m, billboard yaw-only, contact
// blob, idle (napas/kedip/lip-sync), kaki menapak saat jalan.
// DUNIA: U.S. Naval Correctional Center, Seattle, 1979 — sel pink P-618
// #FF91AF (x -2,6..2,6, z -2,4..2,4, tinggi 2,8; dinding + langit-langit
// pink, lantai abu, jeruji besi di depan, ranjang besi, toilet + wastafel
// porselen), sel abu-abu pembanding (pusat x=6), ruang tes Schauss
// (pusat x=-8, dinding putih, meja, kartu pink 18x24 inci), koridor penjara
// (z 2,4..5,5, langit-langit atrium 7 m, lampu neon hangat, narapidana +
// sipir latar berjalan).
// KONSEP KAMERA (SHOT_SPEC.md): satu kamera terus mengikuti warna pink —
// dari kartu kecil di tangan Schauss, membesar jadi sel penuh pink, lalu
// menyusut jadi noda pink di dinding abu-abu.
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
export const TOTAL = 2098; // 69,92 dtk x 30 fps (69,92*30 = 2097,6 -> 2098)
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
    name: "Raka (pemeran utama)", body: "#e86a1c", legs: "#e86a1c", shoes: "#f4f1ea",
    skin: "#FFE0BD", hat: "quiff", hatColor: "#241a12", hair: "#241a12",
    brow: "#241a12", browThick: 0.04, buttons: "#f7f5ef", pocket: "#f7f5ef", scale: 0.97,
  },
  tommy: {
    name: "Tommy (sipir penjara)", body: "#22304f", legs: "#1c2436", shoes: "#14100f",
    skin: "#FFE0BD", hat: "cap", hatColor: "#22304f",
    brow: "#17121a", browThick: 0.04, buttons: "#c9a227", pocket: "#f2e8d5", scale: 1.0,
  },
  schauss: {
    name: "Alexander Schauss (psikolog)", body: "#6a4a2f", legs: "#3a3630", shoes: "#4a2f22",
    skin: "#f2c69c", hat: "hair", hatColor: "#3a2a1a", hair: "#3a2a1a",
    brow: "#3a2a1a", browThick: 0.04, buttons: "#6a4a2a", pocket: "#f7f2e8", scale: 1.0,
  },
  warga: {
    name: "Narapidana latar", body: "#e86a1c", legs: "#e86a1c", shoes: "#f4f1ea",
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
  1: [{ who: "raka", action: "carry", pos: [0, 0, -1.0], rotY: 0 }],
  2: [
    { who: "schauss", action: "point", pos: [-8.4, 0, -0.8], rotY: 0 },
    { who: "raka", action: "idle", pos: [-7.2, 0, 0.2], rotY: 0.3 },
    // FIX 10 Des (still gate — Tommy terpotong di tepi kiri, 2x): Tommy
    // TIDAK di S2. Frame 9:16 di kedalaman 2,5 m hanya ~1,3 m lebar —
    // tiga orang + meja tidak muat: Tommy di (-7,1, 1,3) 1,4 m dari kamera
    // (kepala raksasa terpotong), di (-8,2, 0,6) pun masih 1/3 wajah di
    // luar frame. S2 per SHOT_SPEC adalah cutaway 2 orang (Schauss + Raka,
    // kartu pink); Tommy tidak punya peran/replika di S2. Duo tetap hadir
    // di S1/S3/S5/S7.
  ],
  3: [
    { who: "raka", action: "point", pos: [0.45, 0, -0.7], rotY: -0.3 },
    { who: "tommy", action: "cross", pos: [-0.65, 0, -0.7], rotY: 0.3 },
  ],
  4: [
    // Raka BERJALAN di dekat dinding belakang (z -2,02, 0,38 m dari dinding)
    // supaya rol cat di tangannya MENYENTUH dinding (dulu z -1,6: rol melayang
    // 0,68 m di depan tangan — cacat still gate 9 Des). Tommy TIDAK di S4:
    // dulu di (1,55, -1,4) kepalanya terpotong di tepi kanan saat kamera
    // tracking mengikuti Raka (shot 9:16, sudut horizontal sempit) — dan
    // tanpa rol cat ia hanya berdiri mematung. S4 = Raka solo mengecat
    // (narasi Miles membawa shot); duo tetap hadir di S1/S2/S3/S5/S7.
    { who: "raka", action: "paint", pos: [-1.2, 0, -2.02], rotY: 0 },
  ],
  5: [
    // Schauss DIDekatkan ke Raka supaya tangan yang menekan BENAR-BENAR
    // menyentuh lengan Raka. FIX 10 Des (still gate — press tidak terlihat):
    // tangan "write" ada di titik kanvas tetap [tcx+113, 630] di tiap kartu:
    // tangan Schauss di x -7,88+0,244 = -7,64, tangan Raka (mirror, S5)
    // di x -7,40-0,237 = -7,64 — KEDUANYA di titik dunia yang sama, jadi
    // tangan Schauss mendarat TEPAT di tangan/lengan Raka (dulu 0,65 m:
    // tangan Schauss berhenti 0,17 m sebelum lengan Raka). Tommy di
    // belakang bahu kanan Raka (-7,9, -1,3): mengintip, utuh di frame.
    { who: "schauss", action: "press", pos: [-7.88, 0, -0.1], rotY: 0 },
    { who: "raka", action: "armout", pos: [-7.4, 0, 0.2], rotY: 0.3 },
    { who: "tommy", action: "shock", pos: [-7.9, 0, -1.3], rotY: -0.3 },
  ],
  6: [{ who: "raka", action: "idle", pos: [0, 0, -0.9], rotY: 0 }],
  7: [
    // FIX 10 Des (still gate — kepala Tommy terpotong di tepi kiri S7a):
    // duo dulu ±0,7 (selebar 1,4 m) — di jarak pull-back 4,9 m frame 9:16
    // hanya ~2,2 m lebar, jadi kedua kepala menempel tepi. Duo dirapatkan
    // ke ±0,55 (selebar 1,1 m), sejajar S7c (±0,6).
    { who: "raka", action: "idle", pos: [0.55, 0, -0.7], rotY: 0 },
    { who: "tommy", action: "idle", pos: [-0.55, 0, -0.7], rotY: 0 },
  ],
  8: [
    // FIX 10 Des (still gate — kepala raksasa terpotong di bawah S7b):
    // duo dulu berdiri di koridor (z 3,6), hanya 1,6 m dari kamera dolly
    // (z 5,2) — kepala Tommy/Raka memenuhi foreground dan terpotong saat
    // kamera melintas. S7b adalah shot DUA SEL (pink vs abu, tanpa orang):
    // duo TIDAK di koridor selama S7b; mereka "di dalam sel pink"
    // (keys menahan posisi S7a) dan kembali di S7c. Penghuni latar sel
    // tetap ada via CELL_CREW.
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

// ---------------- world layout (metres; lantai y=0) ----------------
// Sel pink pusat (0,0,0): x -2,6..2,6, z -2,4..2,4, tinggi 2,8.
// Sel abu-abu pusat (6,0,0): x 3,4..8,6, z -2,4..2,4.
// Ruang tes Schauss pusat (-8,0,0): x -10..-6, z -2,4..2,4.
// Koridor: x -10..10, z 2,4..5,5, langit-langit atrium 7 m.
export const CELL_PINK: { x: [number, number]; z: [number, number]; h: number } = { x: [-2.6, 2.6], z: [-2.4, 2.4], h: 2.8 };
export const CELL_GREY: { x: [number, number]; z: [number, number]; h: number } = { x: [3.4, 8.6], z: [-2.4, 2.4], h: 2.8 };
export const TEST_ROOM: { x: [number, number]; z: [number, number]; h: number } = { x: [-10, -6], z: [-2.4, 2.4], h: 2.8 };
export const CORRIDOR: { x: [number, number]; z: [number, number]; h: number } = { x: [-10, 10], z: [2.4, 5.5], h: 7 };
export const PINK_HEX = "#FF91AF";
export const TABLE_POS: [number, number] = [-8, 0.3];
export const CARD_POS: V3 = [-7.9, 1.05, 0.0];
// compat names (world.ts/cast.ts pola pabrik)
export const CAMP: [number, number] = [0, -0.7];
export const GATE_X = 2.6; export const FLAG_X = 6; export const FLAG_Z = 2.4;
export const SIGN_X = 0; export const ARSENAL_X = 6;

// ---------------- story beats (frames at 30 fps, from segments.json) ----------------
export const RAKA_S1_W = 12;      // S1 hook "They painted..." mulai (0,40 dtk)
export const RAKA_S1_END = 104;   // S1 selesai (3,483 dtk)
export const RAKA_S3A_W = 351;    // S3 Raka-1 "Doctor Schauss..." mulai
export const RAKA_S3A_END = 469;
export const TOMMY_S3_W = 473;    // S3 Tommy "Weaker from a color?..." mulai
export const TOMMY_S3_END = 571;
export const RAKA_S3B_W = 576;    // S3 Raka-2 "Ask the Navy, Tommy..." mulai
export const RAKA_S3B_END = 670;
export const TOMMY_S5_W = 1084;   // S5 Tommy "So we just paint..." mulai
export const TOMMY_S5_END = 1154;
export const RAKA_S5_W = 1159;    // S5 Raka "Watch my arm, Tommy..." mulai
export const RAKA_S5_END = 1209;
export const TOMMY_S7_W = 1838;   // S7c Tommy "So the toughest guys..." mulai
export const TOMMY_S7_END = 1935;
export const RAKA_S7_W = 1939;    // S7c Raka "By a paint color, Tommy." mulai
export const RAKA_S7_END = 2005;
export const UNLUCKILY_F = 1499;  // kata "Unluckily" (49,96 dtk) — flip + record scratch 49,56 dtk
export const MUSIC_STOP = 1444;   // musik berhenti total (48,13 dtk) — deadpan S7
export const CTA_W = 2009;        // "Subscribe," mulai (66,968 dtk)
export const SUBSCRIBE = 2009;
export const SHARE_LAST = 2098;   // kata terakhir "story." (69,919 dtk)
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
/** plain fade-out (S7d tail f2066-2098). */
export const fadeAt = (f: number): number => {
  if (f < 2066) return 0;
  if (f >= TOTAL) return 1;
  return smooth((f - 2066) / 32);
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
/** Kemajuan pengecatan dinding S4 (f677-920): 0 -> 1, pink menutupi patch abu. */
export const paintAt = (f: number): number => {
  if (f < 677) return 0;
  if (f >= 920) return 1;
  return smooth((f - 677) / 243);
};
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
/** RAKA: S1 hook di sel pink | S2 subjek tes di ruang tes | S3 debat |
 *  S4 BERJALAN mengecat dinding belakang (x -1,2 -> 1,2, z -1,6; 2,4 m /
 *  243 f = 0,30 m/s — jalan pelan sambil mengecat; kaki menapak: fase
 *  langkah di cast.ts dihitung dari JARAK tempuh) | S5 lengan terentang
 *  di ruang tes | S6 di sel pink | S7a/c duo di sel | S7b/d di koridor. */
const RAKA_KEYS: Key[] = [
  { f: 0, p: [0, 0, -1.0] }, { f: 104, p: [0, 0, -1.0] },
  { f: 112, p: [-7.2, 0, 0.2] }, { f: 343, p: [-7.2, 0, 0.2] },
  { f: 351, p: [0.45, 0, -0.7] }, { f: 669, p: [0.45, 0, -0.7] },
  { f: 677, p: [-1.2, 0, -2.02] }, { f: 920, p: [1.2, 0, -2.02] },
  { f: 927, p: [-7.4, 0, 0.2] }, { f: 1208, p: [-7.4, 0, 0.2] },
  { f: 1216, p: [0, 0, -0.9] }, { f: 1436, p: [0, 0, -0.9] },
  { f: 1443, p: [0.55, 0, -0.7] }, { f: 1596, p: [0.55, 0, -0.7] },
  { f: 1600, p: [0.55, 0, -0.7] }, { f: 1833, p: [0.55, 0, -0.7] },
  { f: 1838, p: [0.6, 0, -0.7] }, { f: 2004, p: [0.6, 0, -0.7] },
  { f: 2009, p: [1.0, 0, 3.6] }, { f: 2098, p: [1.0, 0, 4.4] },
];
export const rakaAt = (f: number): V3 => lerpKeys(RAKA_KEYS)(f);
const TOMMY_KEYS: Key[] = [
  { f: 0, p: [1.6, 0, 1.0] },
  { f: 112, p: [-8.2, 0, 0.6] }, { f: 343, p: [-8.2, 0, 0.6] },
  { f: 351, p: [-0.65, 0, -0.7] }, { f: 669, p: [-0.65, 0, -0.7] },
  { f: 677, p: [1.55, 0, -1.4] }, { f: 920, p: [1.55, 0, -1.4] },
  { f: 927, p: [-7.9, 0, -1.3] }, { f: 1208, p: [-7.9, 0, -1.3] },
  { f: 1216, p: [1.6, 0, 1.0] }, { f: 1436, p: [1.6, 0, 1.0] },
  { f: 1443, p: [-0.55, 0, -0.7] }, { f: 1596, p: [-0.55, 0, -0.7] },
  { f: 1600, p: [-0.55, 0, -0.7] }, { f: 1833, p: [-0.55, 0, -0.7] },
  { f: 1838, p: [-0.6, 0, -0.7] }, { f: 2004, p: [-0.6, 0, -0.7] },
  { f: 2009, p: [0.0, 0, 3.6] }, { f: 2098, p: [0.0, 0, 4.4] },
];
export const tommyAt = (f: number): V3 => lerpKeys(TOMMY_KEYS)(f);
const SCHAUSS_KEYS: Key[] = [
  { f: 0, p: [-8.4, 0, -0.8] },
  { f: 343, p: [-8.4, 0, -0.8] }, // tahan di meja tes selama S2
  { f: 920, p: [-8.4, 0, -0.8] }, // tahan (tidak terlihat S3/S4)
  // S5: Schauss bergeser mendekat ke Raka selama gap cut f920-927
  // (0,35 m) supaya tangan menekannya sampai ke lengan Raka — FIX 10 Des:
  // posisi S5 (-7,88, -0,1) dihitung dari titik tangan "write" supaya
  // tangan Schauss mendarat tepat di tangan Raka (x -7,64).
  { f: 927, p: [-7.88, 0, -0.1] }, { f: 1208, p: [-7.88, 0, -0.1] },
  { f: 2098, p: [-8.4, 0, -0.8] },
];
export const schaussAt = (f: number): V3 => lerpKeys(SCHAUSS_KEYS)(f);
export const franklinAt = schaussAt;
export const kaptenAt = (_f: number): V3 => [1.6, 0, 1.0];
export const walkXAt = (f: number): number => rakaAt(f)[0];

// ---------------- expressions per shot ----------------
export const rakaExpr = (f: number): string =>
  // S1 HOOK: "neutral" (mata dot TERBUKA, deadpan ala soldier Drive —
  // pelajaran Drain gate g0: "grin" = mata "happy" tertutup permanen).
  f < 104 ? "neutral" : f < 343 ? "stern" : f < 669 ? "stern" : f < 920 ? "neutral"
  : f < 1208 ? "stern" : f < 1436 ? "neutral" : f < 1596 ? "neutral"
  : f < 1833 ? "neutral" : f < 2004 ? "grin" : "neutral";
export const tommyExpr = (f: number): string =>
  f < 343 ? "neutral" : f < 669 ? "stern" : f < 920 ? "neutral"
  : f < 1084 ? "stern" : f < 1154 ? "shock" : f < 1208 ? "shock" : f < 1436 ? "stern"
  : f < 1596 ? "neutral" : f < 1833 ? "neutral" : f < 2004 ? "grin" : "neutral";
export const schaussExpr = (f: number): string => "neutral";
export const franklinExpr = schaussExpr;
export const kaptenExpr = (f: number): string => "stern";

// ---------------- props: kaleng cat / rol / kartu pink ----------------
export type CanState = { visible: boolean; pouring: boolean; tilt: number };
/** Kaleng cat pink di lantai (S4, dekat dinding yang dicat). */
export const paintCanAt = (f: number): CanState => ({
  visible: f >= 677 && f < 920, pouring: false, tilt: 0,
});
export const oilCanAt = paintCanAt;
/** Rol cat di tangan Raka S4 (mengecat dinding belakang, x -1,2 -> 1,2). */
export const rollerAt = (f: number): { visible: boolean } => ({ visible: f >= 677 && f < 920 });
/** Kartu pink 18x24 inci (46x61 cm, rasio 3:4): S2 dipegang Schauss,
 *  S5 di atas meja / di depan lengan Raka. */
export const pinkCardAt = (f: number): { visible: boolean; held: boolean } => ({
  visible: (f >= 112 && f < 343) || (f >= 927 && f < 1208),
  held: f >= 112 && f < 343,
});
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

// ---------------- crowd (narapidana + sipir di koridor/sel latar) ----------------
export const crowdPos = (i: number): [number, number] => {
  const xs = [-6, -4, -2, 4, 6, 8];
  const zs = [3.2, 4.6, 3.4, 4.4, 3.2, 4.6];
  return [xs[i % xs.length], zs[i % zs.length]];
};
export const porchPos = (i: number): [number, number] => crowdPos(i);
/** Narapidana + sipir latar di KORIDOR (z 3,2..4,6) — di depan sel, jauh
 *  dari pintu jeruji supaya jeruji tidak memotong badan; tidak di jalur
 *  jalan duo S7b/d (x 0..1,2, z 3,6..4,4) dan tidak di garis pandang S3. */
export const DECK_CREW: [number, number][] = [
  [-6, 3.4], [-4, 4.6], [-2.5, 3.2], [4, 4.6], [6.5, 3.2], [8, 4.4],
  [-8, 4.4], [5.5, 4.6], [-1.5, 4.6], [9.5, 3.4],
];
export const PIER_CREW: [number, number][] = [
  [-6, 3.4], [-4, 4.6], [4, 4.6], [6.5, 3.2], [8, 4.4],
];
export const CROWD: [number, number][] = DECK_CREW;
/** Narapidana di dalam sel latar (sel pink + sel abu, di belakang jeruji). */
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
 *  0 selama rest (kamera DIAM TOTAL f2068-2098). */
export const floatEnv = (f: number): number => {
  if (f >= REST.a) return 0;
  if (f >= REST.a - 12) {
    const u = (f - (REST.a - 12)) / 12;
    return 1 - (u * u * (3 - 2 * u));
  }
  return 1;
};
/** Rest benar (Onetake): S7d kamera DIAM TOTAL f2068-2098 (30 f, 1 dtk),
 *  crane selesai f2053, lalu hold diam. */
export const REST = { a: 2068, b: 2098 };

// ---------------- SHOTS ----------------
export type ShotDef = {
  n: number; a: number; b: number; light: "day" | "calm" | "silver";
  crowd?: "hook" | "ship" | "debate" | "pond" | "pour" | "macro" | "calm" | "lifeboat" | "callback" | "cta";
  onetake?: { carry: string; inFrame: string; concept: string };
  sunDiscAz?: number; sunDiscEl?: number;
};
export const SHOTS: ShotDef[] = [
  { n: 1, a: 0, b: 104, light: "calm", crowd: "hook",
    onetake: { carry: "Raka + dinding pink — hook besar jadi jangkar tiap shot berikut",
      inFrame: "Raka close-up 65%, wajah besar + baju oranye + dinding pink + jeruji di belakang",
      concept: "Wajah dulu, pink kemudian: narapidana di sel yang dicat pink" } },
  { n: 2, a: 112, b: 343, light: "day", crowd: "ship",
    onetake: { carry: "Kartu pink (memenuhi frame → jadi dinding pink S3)",
      inFrame: "Schauss memegang kartu pink 18x24 + lengan Raka terentang + meja tes",
      concept: "Dari kartu kecil ke sel penuh: satu warna yang melemahkan otot" } },
  { n: 3, a: 351, b: 669, light: "calm", crowd: "debate",
    onetake: { carry: "Raka + Tommy (duo) + dinding pink",
      inFrame: "Raka vs Tommy berhadapan, kaleng cat di lantai, narapidana latar di koridor",
      concept: "Dua kepala beradu di sel pink: cat melawan pukulan?" } },
  { n: 4, a: 677, b: 920, light: "calm", crowd: "pour",
    onetake: { carry: "Rol/kaleng cat + dinding (abu→pink)",
      inFrame: "Rol + garis batas cat pink + kaleng di lantai + dinding berubah pink",
      concept: "Satu sapuan rol: abu-abu berubah jadi pink, sel berubah jadi tenang" } },
  { n: 5, a: 927, b: 1208, light: "day", crowd: "macro",
    onetake: { carry: "Lengan Raka + kartu pink",
      inFrame: "Lengan Raka terentang + tangan Schauss menekan + kartu pink di meja",
      concept: "Lengan yang kuat, ditekan pelan: kekuatan hilang 6-23%" } },
  { n: 6, a: 1216, b: 1436, light: "calm", crowd: "macro",
    onetake: { carry: "Dinding pink (subjek sama)",
      inFrame: "Tekstur pink + wajah Raka tenang + ranjang besi",
      concept: "Sedekat pori cat: pink merayap ke otak, jantung melambat" } },
  { n: 7, a: 1443, b: 1596, light: "calm", crowd: "calm",
    onetake: { carry: "Duo + sel pink",
      inFrame: "Duo + sel pink + jeruji, cahaya hangat → dingin saat Unluckily",
      concept: "Luckily / Unluckily: tenang 15 menit, lalu berbalik" } },
  { n: 8, a: 1600, b: 1833, light: "silver", crowd: "lifeboat",
    onetake: { carry: "Koridor + dua sel (pink vs abu)",
      inFrame: "Kedua pintu sel + nomor sel terbaca (CELL 104 abu vs CELL 105 PINK)",
      concept: "Pink lawan abu: dua sel, ketenangan yang sama — atau tidak?" } },
  { n: 9, a: 1838, b: 2004, light: "calm", crowd: "callback",
    onetake: { carry: "Duo (wajah) — debat penutup cat vs kepercayaan",
      inFrame: "Kedua wajah + senyum Raka",
      concept: "Cat atau kepercayaan? Dua wajah, satu jawaban" } },
  { n: 10, a: 2009, b: 2098, light: "calm", crowd: "cta",
    onetake: { carry: "Koridor + dua sel — duo berjalan menjauh, lalu diam",
      inFrame: "Koridor utuh + kedua sel + duo kecil berjalan menjauh",
      concept: "Duo berjalan menjauh di koridor — lalu kamera diam, cerita selesai" } },
];
export const XFADE: Record<number, number> = {};
export const shotAt = (f: number): number => {
  for (let i = SHOTS.length - 1; i >= 0; i--) if (f >= SHOTS[i].a) return SHOTS[i].n;
  return 1;
};
/** Cahaya per frame: ruang tes terang ("day"), sel abu pembanding dingin
 *  ("silver"), sel pink hangat ("calm"). */
export const lightAt = (f: number): "day" | "calm" | "silver" => {
  if ((f >= 112 && f < 343) || (f >= 927 && f < 1208)) return "day";
  if (f >= 1600 && f < 1833) return "silver";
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
export const CAMERA_CONCEPT = "Satu kamera terus mengikuti warna pink — dari kartu kecil di tangan Schauss, membesar jadi sel penuh pink, lalu menyusut jadi noda pink di dinding abu-abu.";

// ---------------- camera (Onetake: satu kamera terus per scene, carry tiap batas) ----------------
// Kurva (t80): follow sineInOut, whip expoInOut, snap expoOut (t80 0,23),
// settle spring. Chase 0,1 dtk (lookAhead 0,1 di tracking). Satu rest
// benar f2068-2098. Variasi panjang shot: terpendek S7c 166 f, terpanjang
// S3 318 f.
/** S1 HOOK — CU MURNI sepanjang shot: Raka di (0,0,-1,0), kamera diagonal
 *  di dalam sel (-1,52, 1,6, 2,26), dist 3,6, fov 38, creep 10%.
 *  Jeruji depan (z 2,4) jatuh DI BELAKANG kamera — tidak melintasi wajah. */
export const S1_CU = lowAngle([0, 0, -1.0], 3.3, 1.6, { azDeg: -25, lookY: 1.05, fov: 38, creep: 0.10 });
// S2: crane turun dari atas ruang tes ke medium Schauss + kartu pink.
// FIX 10 Des (still gate): look digeser ke Raka (x -7,85) + fov 52 supaya
// kepala Raka UTUH di frame (dulu look -8,4: kepala Raka terpotong tepi kanan).
export const S2_HIGH = { pos: [-6.1, 3.0, 2.4] as V3, look: [-7.9, 1.1, -0.3] as V3, fov: 50 };
export const S2_LOW = { pos: [-6.1, 2.0, 1.9] as V3, look: [-7.85, 1.1, -0.3] as V3, fov: 52 };
// S3: orbit two-shot debat, radius 2,9, busur 14° (az -7 -> +7) — kamera
// tetap di depan bukaan pintu (x ±0,6 di z 2,4), jeruji tidak melintasi wajah.
// FIX 10 Des (still gate — kepala Tommy terpotong di tepi kiri f500):
// target 0 -> -0,1 (duo digeser 0,1 m ke kanan layar; duo selebar 1,1 m
// hampir selebar frame di jarak 2,9 m, jadi perlu margin di kedua sisi).
export const S3_CAM = orbit3d([-0.1, 0, -0.7], 2.9, 1.9, 14, 10.6, { startAzDeg: -7, lookY: 1.1, fov: 55 });
// S4: tracking samping mengikuti Raka mengecat dinding belakang
// (x -1,2 -> 1,2, 0,30 m/s; kamera di z 0,6, di dalam sel).
export const S4_TRACK = pushIn3d(
  (t: number) => { const p = rakaAt(677 + t * FPS); return [p[0] + 0.35, 0, p[2]] as V3; },
  2.8, 2.5, 8.1, { azDeg: 0, elevDeg: 12, lookY: 1.45, fov: 52 },
);
// S5: push-in + tilt down ke lengan Raka + tangan Schauss + kartu pink.
// FIX 10 Des: look ke tengah pasangan Schauss-Raka (-7,7) supaya lengan
// + tangan penekan di tengah frame; Tommy di tepi kanan sebagai reaksi.
export const S5_HIGH = { pos: [-6.0, 2.8, 3.0] as V3, look: [-7.7, 1.05, 0.0] as V3, fov: 48 };
export const S5_LOW = { pos: [-6.0, 2.0, 2.7] as V3, look: [-7.7, 1.1, 0.0] as V3, fov: 48 };
// S6: zoom-through makro dinding pink -> pull-back wide sel tenang.
export const S6_MACRO = { pos: [0.6, 1.6, -0.9] as V3, look: [0.6, 1.5, -2.4] as V3, fov: 40 };
export const S6_MACRO_CLOSE = { pos: [0.4, 1.5, -1.2] as V3, look: [0.4, 1.4, -2.4] as V3, fov: 40 };
export const S6_WIDE = { pos: [1.8, 2.1, 1.8] as V3, look: [0, 1.0, -1.0] as V3, fov: 46 };
// S7a: pull-back pelan medium -> wide sel + koridor (lewat bukaan pintu).
// dist maks 6,0 m supaya kamera tetap di koridor (z <= 5,08 < dinding 5,5).
// FIX 10 Des: az 10 -> 4 supaya Raka tidak terdorong ke tepi kanan frame.
export const S7A_CAM = pushIn3d([0, 0, -0.7], 4.2, 6.0, 5.23, { azDeg: 4, elevDeg: 12, lookY: 1.0, fov: 45 });
// S7b: dolly lateral koridor (sel pink -> sel abu).
export const S7B_START = { pos: [0.3, 2.2, 5.2] as V3, look: [0.3, 1.6, 2.42] as V3, fov: 46 };
export const S7B_END = { pos: [5.7, 2.2, 5.2] as V3, look: [5.7, 1.6, 2.42] as V3, fov: 46 };
// S7c: push-in lambat medium -> CU dua wajah.
export const S7C_CAM = pushIn3d([0, 0, -0.7], 4.6, 2.9, 3.83, { azDeg: 0, elevDeg: 6, lookY: 1.0, fov: 52 });
// S7d: crane naik VERTIKAL di koridor (x 3, z 4,9, y 2,5 -> 5,0) + REST
// DIAM f2068-2098. Bukan craneUp(dist) — koridor hanya sedalam 3,1 m, jadi
// kamera naik lurus di tempat, menatap kedua sel.
export const S7D_TOP = { pos: [2.5, 2.5, 4.9] as V3, look: [1.0, 1.0, 3.9] as V3, fov: 44 };
export const S7D_HIGH = { pos: [2.5, 5.0, 4.9] as V3, look: [1.0, 1.0, 3.9] as V3, fov: 44 };

export const S1_CAM = toCamFn((u: number) => {
  return S1_CU(u);
}, 0, 104);
export const S2_CAM = toCamFn((u: number) => {
  const g = 1 - Math.pow(1 - u, 1.6);
  const a = S2_HIGH, b = S2_LOW;
  return {
    pos: [a.pos[0] + (b.pos[0] - a.pos[0]) * g, a.pos[1] + (b.pos[1] - a.pos[1]) * g, a.pos[2] + (b.pos[2] - a.pos[2]) * g] as V3,
    look: [a.look[0] + (b.look[0] - a.look[0]) * g, a.look[1] + (b.look[1] - a.look[1]) * g, a.look[2] + (b.look[2] - a.look[2]) * g] as V3,
    fov: a.fov + (b.fov - a.fov) * g,
  };
}, 112, 231);
export const S4_CAM = toCamFn((u: number) => S4_TRACK(u), 677, 243);
export const S5_CAM = toCamFn((u: number) => {
  const g = smooth(u);
  const a = S5_HIGH, b = S5_LOW;
  return {
    pos: [a.pos[0] + (b.pos[0] - a.pos[0]) * g, a.pos[1] + (b.pos[1] - a.pos[1]) * g, a.pos[2] + (b.pos[2] - a.pos[2]) * g] as V3,
    look: [a.look[0] + (b.look[0] - a.look[0]) * g, a.look[1] + (b.look[1] - a.look[1]) * g, a.look[2] + (b.look[2] - a.look[2]) * g] as V3,
    fov: a.fov + (b.fov - a.fov) * g,
  };
}, 927, 281);
export const S6_CAM = toCamFn((u: number) => {
  // FIX 10 Des: fase makro DIPENDEK (u<0,25, dulu 0,35 lalu 0,5) — makro
  // dinding polos terlalu lama = frame kosong; sebagian besar S6 kini wide
  // Raka + ranjang. (Tekstur dinding juga diperkuat di pinkWallTex.)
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
}, 1216, 220);
export const S7B_CAM = toCamFn((u: number) => {
  // whip (expoInOut): lama di papan pink + papan abu, cepat melewati
  // segmen dinding padat di tengah (tanpa itu frame tengah = dinding abu kosong)
  const g = expoInOut(u);
  const a = S7B_START, b = S7B_END;
  return {
    pos: [a.pos[0] + (b.pos[0] - a.pos[0]) * g, a.pos[1] + (b.pos[1] - a.pos[1]) * g, a.pos[2] + (b.pos[2] - a.pos[2]) * g] as V3,
    look: [a.look[0] + (b.look[0] - a.look[0]) * g, a.look[1] + (b.look[1] - a.look[1]) * g, a.look[2] + (b.look[2] - a.look[2]) * g] as V3,
    fov: a.fov + (b.fov - a.fov) * g,
  };
}, 1600, 233);
export const S7D_CAM = toCamFn((u: number) => {
  const g = smooth(Math.min(1, (u * 89) / 44));
  const a = S7D_TOP, b = S7D_HIGH;
  return {
    pos: [a.pos[0] + (b.pos[0] - a.pos[0]) * g, a.pos[1] + (b.pos[1] - a.pos[1]) * g, a.pos[2] + (b.pos[2] - a.pos[2]) * g] as V3,
    look: [a.look[0] + (b.look[0] - a.look[0]) * g, a.look[1] + (b.look[1] - a.look[1]) * g, a.look[2] + (b.look[2] - a.look[2]) * g] as V3,
    fov: a.fov + (b.fov - a.fov) * g,
  };
}, 2009, 89);
export const CAMS: { a: number; b: number; cam: (f: number) => { pos: V3; look: V3; fov: number } }[] = [
  { a: 0, b: 104, cam: S1_CAM },
  { a: 112, b: 343, cam: S2_CAM },
  { a: 351, b: 669, cam: toCamFn(S3_CAM, 351, 318) },
  { a: 677, b: 920, cam: S4_CAM },
  { a: 927, b: 1208, cam: S5_CAM },
  { a: 1216, b: 1436, cam: S6_CAM },
  { a: 1443, b: 1596, cam: toCamFn(S7A_CAM, 1443, 153) },
  { a: 1600, b: 1833, cam: S7B_CAM },
  { a: 1838, b: 2004, cam: toCamFn(S7C_CAM, 1838, 166) },
  { a: 2009, b: 2098, cam: S7D_CAM },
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
  { shot: 1, angle: "low", move: "close-up ditahan (slow push-in, tanpa reveal)", curve: "sineInOut, creep 10% sepanjang shot", target: [0, 1.05, -1.0], start: [-1.39, 1.6, 1.99], end: [-1.25, 1.6, 1.74], fov: 38, inFrame: "Raka close-up 65-70% sepanjang hook, wajah + baju oranye terbaca dalam 1 dtk, dinding pink + ranjang di belakang", carry: "Raka + dinding pink — hook besar jadi jangkar tiap shot berikut", concept: "Wajah dulu, pink kemudian: narapidana di sel yang dicat pink" },
  { shot: 2, angle: "high", move: "crane-down (atas ruang tes → medium Schauss + kartu)", curve: "ease dipercepat 1-(1-u)^1,6", target: [-7.85, 1.1, -0.3], start: [-6.1, 3.0, 2.4], end: [-6.1, 2.0, 1.9], fov: 52, inFrame: "Schauss memegang kartu pink 18x24 + lengan Raka terentang + meja tes putih", carry: "Kartu pink (memenuhi frame → jadi dinding pink S3)", concept: "Dari kartu kecil ke sel penuh: satu warna yang melemahkan otot" },
  { shot: 3, angle: "eye", move: "orbit 14° di dalam sel", curve: "sineInOut", target: [-0.1, 1.1, -0.7], start: [-0.45, 1.9, 2.18], end: [0.25, 1.9, 2.18], fov: 55, inFrame: "Raka + Tommy two-shot medium (duo 75% lebar frame), jeruji di tepi frame saja", carry: "Raka + Tommy (duo) + dinding pink", concept: "Dua kepala beradu di sel pink: cat melawan pukulan?" },
  { shot: 4, angle: "eye", move: "push-in mengikuti Raka mengecat (tatap 0,35 m di depan, ke arah patch)", curve: "sineInOut", target: [0, 1.3, -1.6], start: [-0.85, 1.88, 0.94], end: [1.55, 1.83, 0.94], fov: 52, inFrame: "Raka besar di frame, rol + garis batas cat pink + kaleng di lantai", carry: "Rol/kaleng cat + dinding (abu→pink)", concept: "Satu sapuan rol: abu-abu berubah jadi pink, sel berubah jadi tenang" },
  { shot: 5, angle: "eye", move: "push-in + tilt down (medium → CU lengan + tangan Schauss)", curve: "sineInOut", target: [-7.7, 1.1, 0.0], start: [-6.0, 2.8, 3.0], end: [-6.0, 2.0, 2.7], fov: 48, inFrame: "Lengan Raka terentang + tangan Schauss menekan + kartu pink di meja", carry: "Lengan Raka + kartu pink", concept: "Lengan yang kuat, ditekan pelan: kekuatan hilang 6-23%" },
  { shot: 6, angle: "high", move: "push-in makro dinding pink lalu pull-back wide sel", curve: "sineInOut (push-in) + sineInOut (pull-back)", target: [0.6, 1.5, -2.4], start: [0.6, 1.6, -0.9], end: [1.8, 2.1, 1.8], fov: 40, inFrame: "Makro: hanya tekstur pink; pull-back: wajah Raka tenang + ranjang besi", carry: "Dinding pink (subjek sama)", concept: "Sedekat pori cat: pink merayap ke otak, jantung melambat" },
  { shot: 7, angle: "eye", move: "pull-back pelan (medium → wide sel + koridor)", curve: "sineInOut", target: [0, 1.0, -0.7], start: [0.71, 1.87, 3.35], end: [1.02, 2.25, 5.08], fov: 45, inFrame: "Duo di sel pink + jeruji + koridor, cahaya hangat → dingin saat Unluckily", carry: "Duo + sel pink", concept: "Luckily / Unluckily: tenang 15 menit, lalu berbalik" },
  { shot: 8, angle: "high", move: "dolly lateral koridor z 5,2 menghadap tembok sel (pink → abu)", curve: "expoInOut whip (lama di papan, cepat di dinding mati)", target: [0, 1.6, 2.42], start: [0.3, 2.2, 5.2], end: [5.7, 2.2, 5.2], fov: 46, inFrame: "Kedua pintu sel + nomor sel terbaca (CELL 104 abu vs CELL 105 PINK)", carry: "Koridor + dua sel (pink vs abu)", concept: "Pink lawan abu: dua sel, ketenangan yang sama — atau tidak?" },
  { shot: 9, angle: "eye", move: "push-in lambat di dalam sel (medium → CU dua wajah)", curve: "sineInOut", target: [0, 1.0, -0.7], start: [0, 1.48, 3.88], end: [0, 1.30, 2.18], fov: 52, inFrame: "Kedua wajah + senyum Raka", carry: "Duo (wajah) — debat penutup cat vs kepercayaan", concept: "Cat atau kepercayaan? Dua wajah, satu jawaban" },
  { shot: 10, angle: "high", move: "crane-up pelan di koridor menatap duo + REST DIAM f2068-2098", curve: "sineInOut, lalu NOL (rest)", target: [1.0, 1.0, 3.9], start: [2.5, 2.5, 4.9], end: [2.5, 5.0, 4.9], fov: 44, inFrame: "Koridor utuh + kedua sel + duo kecil berjalan menjauh", carry: "Koridor + dua sel — duo berjalan menjauh, lalu diam", concept: "Duo berjalan menjauh di koridor — lalu kamera diam, cerita selesai" },
];
export const BEATS: Beat[] = [
  { id: 1, kind: "hook" }, { id: 2, kind: "establishing" }, { id: 3, kind: "emosi" },
  { id: 4, kind: "emosi" }, { id: 5, kind: "aksi" }, { id: 6, kind: "aksi" },
  { id: 7, kind: "emosi" }, { id: 8, kind: "klimaks" }, { id: 9, kind: "emosi" },
  { id: 10, kind: "penutup" },
];
export const ANGLE_PLAN_AUTO = anglePlan(BEATS);
