// One Man Planted an Entire Forest — Alone (Video 122, True Toon Tales).
// ORIGINAL. 1080x1920, 30 fps, TOTAL 2060 frame (68,67 dtk — dari audio / segments.json, 14 segmen).
// Batas scene AKTUAL dari voice-en/segments.json:
//   S1 0.40-3.50 | S2 3.75-10.43 | S3 10.68-21.87 | S4 22.12-28.74
//   S5 28.99-43.33 | S6 43.58-51.60 | S7 51.85-68.67
//   (S3a Raka 10.68-14.94, S3b Tommy 15.09-18.53, S3c Raka 18.68-21.87;
//   S5 narr 28.99-36.65, Tommy 36.80-40.07, Raka 40.22-43.33;
//   S7 narr 51.85-59.07, Tommy 59.22-62.25, Raka 62.40-65.02, CTA 65.17-68.67.)
// Dialog windows (words.json): RAKA S1 f12-104, S3a f320-443, S3c f560-653,
// S5 f1207-1297, S7 f1872-1946; TOMMY S3 f453-550, S5 f1104-1199, S7 f1777-1865.
// Lip-sync 4,2 Hz untuk SEMUA dialog. OFFICER tidak bicara.
// DUO WAJIB (Kondo 7 Des ~22:22 WIB): TOMMY + RAKA berdua di setiap video.
// RAKA = pemeran utama (Jadav Payeng muda, 16 th, kamera mengikutinya);
// TOMMY = host channel (fedora khaki + jaket olive). Nama keduanya diucapkan
// (Raka: "Tommy" S3/S5/S7; Tommy: "Raka" S3). DEBAT 3 ronde: S3, S5, S7.
// KOSTUM CERITA (SHOT_SPEC.md): RAKA = kemeja putih sederhana + celana cokelat
// muda + sandal (quiff tetap, kulit cokelat medium #d8a06e — Jadav orang Assam).
// TOMMY = fedora khaki + jaket olive. OFFICER = petugas kehutanan Assam —
// kemeja lapangan + kacamata + topi rimba, TIDAK bicara.
// PENDUDUK DESA LATAR = 6-8 orang di gundukan pasir / tepi hutan, SEMUA stickman 2.98D.
// HEWAN = 3D volumetrik (BUKAN kartu): gajah Asia (ref 06), harimau Bengal
// (ref 05), badak India bercula satu (ref 07), rusa (ref 08), burung.
// Hewan HARUS sesuai foto referensi — bentuk, warna, proporsi 100% mirip aslinya.
// KARAKTER 2.98D TETAP (Kondo 8 Des ~02:40 WIB): kartu 2D di dunia 3D,
// kartu 600x1000, sol y=975, tinggi ±2,25 m, billboard yaw-only, contact
// blob, idle (napas/kedip/lip-sync), kaki menapak saat jalan.
// DUNIA: gundukan pasir Sungai Brahmaputra, Majuli, Assam — pasir sungai
// putih-krem (pusat 0,0,0), sungai lebar di SELATAN (z +6..+60), ular mati
// di pasir, baris bibit bambu (z 0,5), gubuk desa di barat-laut, HUTAN MOLAI
// di TIMUR (pusat 7,0,-1): rumpun bambu lebat + pohon besar berbatang + tajuk,
// jalur hutan + gajah/harimau/badak/rusa.
// KONSEP KAMERA (SHOT_SPEC.md): satu kamera terus mengikuti satu bibit bambu —
// dari tangan Raka di pasir, tumbuh jadi rumpun, jadi hutan 1.360 acre,
// lalu jadi rumah gajah/harimau/badak.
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
export const TOTAL = 2060; // 68,67 dtk x 30 fps (68,67*30 = 2060,1 -> 2060)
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
    name: "Raka = Jadav Payeng muda (16 th)", body: "#f2ede2", legs: "#8a6a42", shoes: "#a87a52",
    skin: "#d8a06e", hat: "quiff", hatColor: "#241a12", hair: "#241a12",
    brow: "#241a12", browThick: 0.04, buttons: "#c8b89a", pocket: "#e8e0cc", scale: 0.97,
  },
  tommy: {
    name: "Tommy (host channel)", body: "#6f7248", legs: "#4a4238", shoes: "#3B2F2F",
    skin: "#FFE0BD", hat: "fedora", hatColor: "#6B6046",
    brow: "#17121a", browThick: 0.04, buttons: "#B08D3E", pocket: "#f2e8d5", scale: 1.0,
  },
  officer: {
    name: "Petugas kehutanan Assam (tidak bicara)", body: "#a89058", legs: "#6a5a3a", shoes: "#5a3b2a",
    skin: "#d8a06e", hat: "cap", hatColor: "#5a6a3a", hair: "#3a2a1a",
    brow: "#3a2a1a", browThick: 0.04, buttons: "#6a4a2a", pocket: "#f7f2e8", scale: 1.0,
  },
  warga: {
    name: "Penduduk desa Assam (latar)", body: "#c8a878", legs: "#7a6a4a", shoes: "#5a3b2a",
    skin: "#d8a06e", hat: "hair", hatColor: "#241a12",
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
  2: [{ who: "raka", action: "idle", pos: [0.6, 0, -0.4], rotY: 0.3 }],
  3: [{ who: "raka", action: "point", pos: [0.6, 0, -0.8], rotY: -0.3 }],
  4: [
    { who: "raka", action: "point", pos: [0.6, 0, -0.8], rotY: -0.3 },
    { who: "tommy", action: "cross", pos: [-0.65, 0, -0.7], rotY: 0.3 },
  ],
  5: [
    { who: "raka", action: "point", pos: [0.6, 0, -0.8], rotY: -0.3 },
    { who: "officer", action: "point", pos: [1.6, 0, -1.1], rotY: 0.2 },
  ],
  6: [{ who: "raka", action: "carry", pos: [0, 0, 0.5], rotY: 0 }],
  7: [{ who: "raka", action: "idle", pos: [6.0, 0, -1.0], rotY: 0.2 }],
  8: [
    { who: "raka", action: "point", pos: [5.5, 0, 0.5], rotY: -0.3 },
    { who: "tommy", action: "cross", pos: [6.5, 0, 0.2], rotY: 0.3 },
  ],
  9: [], // S6 hutan: reveal hewan TANPA duo di frame (narasi saja; duo menonton dari tepi hutan)
  10: [
    { who: "raka", action: "idle", pos: [5.5, 0, 0.8], rotY: -0.2 },
    { who: "tommy", action: "idle", pos: [4.5, 0, 0.8], rotY: 0.2 },
  ],
  11: [
    { who: "raka", action: "grin", pos: [5.5, 0, 0.8], rotY: 0 },
    { who: "tommy", action: "grin", pos: [4.5, 0, 0.8], rotY: 0 },
  ],
  12: [
    { who: "raka", action: "carry", pos: [5.5, 0, 0.8], rotY: 0 },
    { who: "tommy", action: "idle", pos: [4.5, 0, 0.8], rotY: 0.2 },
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
// Gundukan pasir pusat (0,0,0): ular mati di (0,8, -0,5) dkk, baris bibit
// (z 0,5, x -1,4..1,4), sungai Brahmaputra di SELATAN (z +6..+60),
// gubuk desa di barat-laut (-7,0,-4) + (-9,0,-2), HUTAN MOLAI di TIMUR
// (pusat 7,0,-1): rumpun bambu + pohon besar, jalur hutan (5,0,0)->(12,0,-1).
export const SANDBAR: { x: number; z: number } = { x: 0, z: 0 };
export const RIVER_Z = 6; // tepi sungai (air mulai z +6)
export const SNAKE_SPOTS: [number, number][] = [
  [0.8, -0.5], [1.3, 0.2], [0.2, 0.6], [-0.5, -0.9], [1.6, -1.2],
];
export const SAPLING_ROW: { x: number; z: number } = { x: 0, z: 0.5 };
export const SAPLING_N = 8;
export const GROVE: { x: number; z: number } = { x: 7, z: -1 };
export const FOREST_PATH: [number, number] = [5, 0];
export const HUT_A: [number, number] = [-7, -4];
export const HUT_B: [number, number] = [-9, -2];
export const ELEPHANT_HOME: [number, number] = [12, -1];
export const TIGER_HOME: [number, number] = [12.5, -2.2];
export const RHINO_HOME: [number, number] = [10.0, -2.8];
export const DEER_HOME: [number, number] = [12, -2.6];
export const SAPLING_HEX = "#4a7a3a";
export const CAMP: [number, number] = [0, -0.7];
export const GATE_X = 2.6; export const FLAG_X = 6; export const FLAG_Z = 2.4;
export const SIGN_X = 0; export const ARSENAL_X = 6;
// compat names (world.ts/cast.ts pola pabrik)
export const CELL_PINK: { x: [number, number]; z: [number, number]; h: number } = { x: [-2.6, 2.6], z: [-2.4, 2.4], h: 2.8 };
export const CELL_GREY: { x: [number, number]; z: [number, number]; h: number } = { x: [3.4, 8.6], z: [-2.4, 2.4], h: 2.8 };
export const TEST_ROOM: { x: [number, number]; z: [number, number]; h: number } = { x: [-10, -6], z: [-2.4, 2.4], h: 2.8 };
export const CORRIDOR: { x: [number, number]; z: [number, number]; h: number } = { x: [-10, 10], z: [2.4, 5.5], h: 7 };

// ---------------- story beats (frames at 30 fps, from segments.json) ----------------
export const RAKA_S1_W = 12;      // S1 hook "One man planted an entire forest..." mulai (0,40 dtk)
export const RAKA_S1_END = 104;   // S1 selesai (3,46 dtk)
export const RAKA_S3A_W = 320;    // S3 Raka-1 "Sixteen-year-old Jadav Payeng..." mulai
export const RAKA_S3A_END = 443;
export const TOMMY_S3_W = 453;    // S3 Tommy "A promise? Come on, Raka..." mulai
export const TOMMY_S3_END = 550;
export const RAKA_S3B_W = 560;    // S3 Raka-2 "The forest officers laughed..." mulai
export const RAKA_S3B_END = 653;
export const TOMMY_S5_W = 1104;   // S5 Tommy "So the forest planted itself?..." mulai
export const TOMMY_S5_END = 1199;
export const RAKA_S5_W = 1207;    // S5 Raka "Exactly, Tommy..." mulai
export const RAKA_S5_END = 1297;
export const TOMMY_S7_W = 1777;   // S7 Tommy "So one teenager grew a forest..." mulai
export const TOMMY_S7_END = 1865;
export const RAKA_S7_W = 1872;    // S7 Raka "One teenager, Tommy..." mulai
export const RAKA_S7_END = 1946;
export const UNLUCKILY_F = 1631;  // kata "Unluckily" (54,38 dtk) — flip + record scratch 53,98 dtk
export const MUSIC_STOP = 1556;   // musik berhenti total (51,85 dtk) — deadpan S7
export const CTA_W = 1955;        // "Subscribe," mulai (65,18 dtk)
export const SUBSCRIBE = 1955;
export const SHARE_LAST = 2060;   // kata terakhir "one." (68,64 dtk)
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
/** Tidak ada kilat di video ini — flash selalu 0 (siang/golden hour outdoor). */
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
/** Gerakan sekop Raka saat menanam (S4): siklus 40 f. */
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
export const officerTalking = (_f: number): boolean => false; // Officer TIDAK bicara
export const franklinTalking = officerTalking;
export const kaptenTalking = (_f: number): boolean => false;
export const carverTalking = officerTalking;
/** plain fade-out (S7c tail f2028-2060). */
export const fadeAt = (f: number): number => {
  if (f < 2028) return 0;
  if (f >= TOTAL) return 1;
  return smooth((f - 2028) / 32);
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
/** Bibit bambu tumbuh (time-lapse S4 f664-862): 0.15 -> 1, lalu tetap 1.
 *  Skala baris bibit di world.ts. */
export const saplingGrowAt = (f: number): number => {
  if (f < 664) return 0.15;
  if (f >= 862) return 1;
  return 0.15 + 0.85 * smooth((f - 664) / 198);
};
/** Rumpun bambu hutan tumbuh seiring waktu cerita: 0.25 di S1-S4 (bibit),
 *  0.55 di S5 (rimbun muda), 1.0 di S6-S7 (hutan lebat Molai). */
export const bambooGrowAt = (f: number): number => {
  if (f < 664) return 0.25;
  if (f < 870) return 0.25 + 0.3 * smooth((f - 664) / 206);
  if (f < 1307) return 0.55 + 0.45 * smooth((f - 870) / 437);
  return 1;
};
/** Ular mati di pasir: terlihat S2-S4 (f112-862), lalu hilang (waktu berlalu). */
export const snakeAt = (f: number): { visible: boolean } => ({ visible: f >= 112 && f < 862 });
/** Burung terbang melintasi langit saat mekanisme S5 (f870-1100): x -6 -> 8. */
export const birdAt = (i: number, f: number): { x: number; y: number; z: number } => {
  const u = clamp01((f - 870 - i * 40) / 230);
  return { x: -6 + u * 14, y: 4.5 + i * 0.7 + Math.sin(f * 0.1 + i) * 0.2, z: -2 - i * 1.2 };
};
/** Gajah Asia berjalan pelan di jalur hutan S6 (f1307-1548): x 12 -> 14.5 (clearing timur, profil dari selatan). */
export const elephantAt = (f: number): V3 => {
  if (f < 1307) return [12, 0, -1];
  if (f >= 1548) return [14.5, 0, -0.5];
  const u = smooth((f - 1307) / 241);
  return [12 + u * 2.5, 0, -1 + u * 0.5];
};
export const elephantYawAt = (f: number): number => (f >= 1307 && f < 1548 ? Math.PI / 3 : 0.6); // S9: menghadap tenggara (3/4 depan ke kamera selatan)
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
/** RAKA: S1 hook berlutut menanam | S2 menatap ular | S3 debat di pasir |
 *  S4 berjalan di baris bibit menanam | S5a di pangkal bambu | S5b debat di
 *  tepi hutan | S6 di jalur hutan | S7 duo di tepi hutan | S7c menanam bibit terakhir. */
const RAKA_KEYS: Key[] = [
  { f: 0, p: [0, 0, -0.8] }, { f: 105, p: [0, 0, -0.8] },
  { f: 112, p: [0.6, 0, -0.4] }, { f: 313, p: [0.6, 0, -0.4] },
  { f: 320, p: [0.6, 0, -0.8] }, { f: 656, p: [0.6, 0, -0.8] },
  { f: 664, p: [-0.7, 0, 0.5] }, { f: 862, p: [0.7, 0, 0.5] },
  { f: 870, p: [6.0, 0, -1.0] }, { f: 1100, p: [6.0, 0, -1.0] },
  { f: 1104, p: [5.5, 0, 0.5] }, { f: 1300, p: [5.5, 0, 0.5] },
  { f: 1307, p: [5.5, 0, 0.5] }, { f: 1548, p: [5.5, 0, 0.5] },
  { f: 1556, p: [5.5, 0, 0.8] }, { f: 2060, p: [5.5, 0, 0.8] },
];
export const rakaAt = (f: number): V3 => lerpKeys(RAKA_KEYS)(f);
const TOMMY_KEYS: Key[] = [
  { f: 0, p: [-1.5, 0, 0.8] },
  { f: 112, p: [-1.5, 0, 0.8] }, { f: 313, p: [-1.5, 0, 0.8] },
  { f: 320, p: [-0.65, 0, -0.7] }, { f: 656, p: [-0.65, 0, -0.7] },
  { f: 664, p: [-1.8, 0, 1.2] }, { f: 1100, p: [-1.8, 0, 1.2] },
  { f: 1104, p: [6.5, 0, 0.2] }, { f: 1300, p: [6.5, 0, 0.2] },
  { f: 1307, p: [6.5, 0, 0.2] }, { f: 1548, p: [6.5, 0, 0.2] },
  { f: 1556, p: [4.5, 0, 0.8] }, { f: 2060, p: [4.5, 0, 0.8] },
];
export const tommyAt = (f: number): V3 => lerpKeys(TOMMY_KEYS)(f);
const OFFICER_KEYS: Key[] = [
  { f: 0, p: [1.6, 0, -1.1] },
  { f: 2060, p: [1.6, 0, -1.1] },
];
export const officerAt = (f: number): V3 => lerpKeys(OFFICER_KEYS)(f);
export const carverAt = officerAt;
export const franklinAt = officerAt;
export const kaptenAt = (_f: number): V3 => [1.6, 0, 1.0];
export const walkXAt = (f: number): number => rakaAt(f)[0];

// ---------------- expressions per shot ----------------
export const rakaExpr = (f: number): string =>
  f < 105 ? "neutral" : f < 313 ? "neutral" : f < 656 ? "stern" : f < 862 ? "neutral"
  : f < 1100 ? "neutral" : f < 1300 ? "stern" : f < 1548 ? "neutral" : f < 1772 ? "neutral"
  : f < 1950 ? "grin" : "neutral";
export const tommyExpr = (f: number): string =>
  f < 313 ? "neutral" : f < 656 ? "stern" : f < 1100 ? "neutral"
  : f < 1199 ? "shock" : f < 1300 ? "shock" : f < 1548 ? "stern"
  : f < 1772 ? "neutral" : f < 1950 ? "grin" : "neutral";
export const officerExpr = (f: number): string => "neutral";
export const carverExpr = officerExpr;
export const franklinExpr = officerExpr;
export const kaptenExpr = (f: number): string => "stern";

// ---------------- props: bibit / sekop / ular ----------------
export type SaplingState = { visible: boolean; inHand: boolean };
/** Bibit bambu di telapak tangan Raka (S1 hook, S3 debat, S4 menanam, S7c terakhir). */
export const saplingInHandAt = (f: number): SaplingState => ({
  visible: (f >= 0 && f < 313) || (f >= 320 && f < 656) || (f >= 664 && f < 862) || (f >= 1955 && f < 2060),
  inHand: true,
});
/** Sekop kecil di tangan Raka saat menanam (S4 saja). */
export const shovelPropAt = (f: number): { visible: boolean } => ({ visible: f >= 664 && f < 862 });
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

// ---------------- crowd (penduduk desa latar di pasir / tepi hutan) ----------------
export const crowdPos = (i: number): [number, number] => {
  const xs = [-3, -5, 3, -2, 4, 7, -7, 2];
  const zs = [2.5, 3.5, 2.8, -3, -2.5, 2.5, 1.5, 4];
  return [xs[i % xs.length], zs[i % zs.length]];
};
export const porchPos = (i: number): [number, number] => crowdPos(i);
/** Penduduk desa latar di gundukan pasir (z 2,5..4) — jauh dari jalur
 *  jalan Raka S4 (x -1,2..1,2, z 0,5) dan tidak di garis pandang S3. */
export const DECK_CREW: [number, number][] = [
  [-3, 2.5], [-5, 3.5], [3, 2.8], [-2, -3], [4, -2.5], [7, 2.5],
  [-7, 1.5], [2, 4],
];
export const PIER_CREW: [number, number][] = [
  [-3, 2.5], [-5, 3.5], [3, 2.8], [4, -2.5],
];
export const CROWD: [number, number][] = DECK_CREW;
/** Penduduk desa latar di tepi hutan (dekat jalur S6/S7). */
export const CELL_CREW: [number, number][] = [
  [6, 1.5], [8, 2.5], [4, -2], [10, 1.5],
];

// ---------------- camera shake / rest ----------------
/** Camera shake: 0 kecuali saat "Unluckily" (f1631) — guncang kecil lalu
 *  decay 14 f (dunia tidak notice 30 tahun). */
export const shakeAt = (f: number): number => {
  const d = f - UNLUCKILY_F;
  if (d < 0 || d > 14) return 0;
  return (1 - d / 14) * 0.5;
};
/** Onetake float envelope: 1 normal, smoothstep ke 0 dalam 12 f sebelum rest,
 *  0 selama rest (kamera DIAM TOTAL f2028-2060). */
export const floatEnv = (f: number): number => {
  if (f >= REST.a) return 0;
  if (f >= REST.a - 12) {
    const u = (f - (REST.a - 12)) / 12;
    return 1 - (u * u * (3 - 2 * u));
  }
  return 1;
};
/** Rest benar (Onetake): S7c kamera DIAM TOTAL f2028-2060 (32 f, ~1 dtk),
 *  crane selesai f2028, lalu hold diam. */
export const REST = { a: 2028, b: 2060 };

// ---------------- SHOTS ----------------
export type ShotDef = {
  n: number; a: number; b: number; light: "day" | "calm" | "silver" | "golden";
  crowd?: "hook" | "ship" | "debate" | "pond" | "pour" | "macro" | "calm" | "lifeboat" | "callback" | "cta";
  onetake?: { carry: string; inFrame: string; concept: string };
  sunDiscAz?: number; sunDiscEl?: number;
};
export const SHOTS: ShotDef[] = [
  { n: 1, a: 12, b: 105, light: "golden", crowd: "hook",
    onetake: { carry: "Bibit bambu di tangan Raka — hook besar jadi jangkar tiap shot berikut",
      inFrame: "Raka close-up 65%, wajah besar + kemeja putih + bibit bambu di tangan + pasir terik",
      concept: "Wajah dulu, bibit kemudian: satu remaja memegang satu bibit di pasir kosong" } },
  { n: 2, a: 112, b: 313, light: "golden", crowd: "ship",
    onetake: { carry: "Ular mati (makro → wide) + sungai Brahmaputra di selatan",
      inFrame: "Makro: ular mati di pasir; pull-back: gundukan pasir kosong + sungai lebar + gubuk desa",
      concept: "Dari satu ular mati ke gundukan pasir tanpa satu pohon pun" } },
  { n: 3, a: 320, b: 448, light: "golden", crowd: "debate",
    onetake: { carry: "Raka menunjuk ular mati",
      inFrame: "Raka medium menunjuk ular + janji di wajahnya",
      concept: "Raka menemukan ular mati dan berjanji" } },
  { n: 4, a: 453, b: 556, light: "golden", crowd: "debate",
    onetake: { carry: "Raka + Tommy (duo) — Tommy meragukan",
      inFrame: "Raka vs Tommy berhadapan, ular di antara mereka, penduduk desa di tepi frame",
      concept: "Dua kepala beradu di pasir: satu anak tidak bisa menumbuhkan hutan?" } },
  { n: 5, a: 560, b: 656, light: "golden", crowd: "debate",
    onetake: { carry: "Raka + petugas kehutanan (tertawa, menunjuk bambu)",
      inFrame: "Raka + petugas + bibit bambu di tangan Raka",
      concept: "Petugas menertawakan — tanam bambu, kata mereka. Maka ia menanam." } },
  { n: 6, a: 664, b: 862, light: "golden", crowd: "pour",
    onetake: { carry: "Baris bibit tumbuh (time-lapse 40 tahun dalam 6,6 detik)",
      inFrame: "Raka berjalan di baris bibit + sekop + bibit tumbuh dari kecil jadi rumpun",
      concept: "Hari demi hari: satu bibit, lalu satu lagi — empat puluh tahun" } },
  { n: 7, a: 870, b: 1100, light: "golden", crowd: "macro",
    onetake: { carry: "Akar bambu mencengkeram pasir + daun gugur jadi tanah + burung membawa benih",
      inFrame: "Pangkal bambu makro + akar + daun gugur + burung melintas di langit",
      concept: "Sedekat akar bambu: akar mencengkeram pasir, angin dan burung menanam sisanya" } },
  { n: 8, a: 1104, b: 1300, light: "golden", crowd: "debate",
    onetake: { carry: "Duo di tepi hutan — Tommy menantang, Raka membalas",
      inFrame: "Kedua wajah + rumpun bambu di belakang mereka",
      concept: "Hutan menanam dirinya sendiri? Setelah satu anak memulainya?" } },
  { n: 9, a: 1307, b: 1548, light: "golden", crowd: "calm",
    onetake: { carry: "Hutan Molai + gajah berjalan + harimau + badak + rusa",
      inFrame: "Crane naik: bambu lebat + gajah di jalur + harimau di teduh + badak merumput + rusa",
      concept: "Pasir kosong jadi hutan 1.360 acre: gajah, harimau, badak pulang" } },
  { n: 10, a: 1556, b: 1772, light: "golden", crowd: "calm",
    onetake: { carry: "Duo di tepi hutan, cahaya hangat → dingin saat Unluckily",
      inFrame: "Duo + hutan Molai di belakang, cahaya dingin setelah Unluckily",
      concept: "Luckily / Unluckily: hutan tumbuh lebih tinggi dari anak yang menanamnya" } },
  { n: 11, a: 1777, b: 1950, light: "golden", crowd: "callback",
    onetake: { carry: "Duo (wajah) — debat penutup remaja vs Central Park",
      inFrame: "Kedua wajah + senyum Raka + bambu di belakang",
      concept: "Satu remaja menumbuhkan hutan lebih besar dari Central Park?" } },
  { n: 12, a: 1955, b: 2060, light: "golden", crowd: "cta",
    onetake: { carry: "Hutan Molai + Raka menanam bibit terakhir — lalu diam",
      inFrame: "Hutan utuh + duo kecil + Raka menanam bibit terakhir",
      concept: "Dan ia masih menanam. Hutan dimulai dari satu." } },
];
export const XFADE: Record<number, number> = {};
export const shotAt = (f: number): number => {
  for (let i = SHOTS.length - 1; i >= 0; i--) if (f >= SHOTS[i].a) return SHOTS[i].n;
  return 1;
};
/** Cahaya per frame: GOLDEN HOUR di seluruh film (hook sampai callback) —
 *  preset "day" (f664-1556) DICABUT 11 Des 2026: still S6 f700 + S9 f1400
 *  membuktikan "day" tercuci putih (pasir pucat + langit biru terang), dan
 *  memutus konsistensi cahaya golden film ini. Dingin ("silver") HANYA setelah
 *  "Unluckily" (f1631-1777) — beat deadpan yang disengaja — lalu golden lagi
 *  untuk callback + CTA. */
export const lightAt = (f: number): "day" | "calm" | "silver" | "golden" => {
  if (f >= UNLUCKILY_F && f < 1777) return "silver";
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
export const CAMERA_CONCEPT = "Satu kamera terus mengikuti satu bibit bambu — dari tangan Raka di pasir, tumbuh jadi rumpun, jadi hutan 1.360 acre, lalu jadi rumah gajah, harimau, dan badak.";

// ---------------- camera (Onetake: satu kamera terus per scene, carry tiap batas) ----------------
// Kurva (t80): follow sineInOut, whip expoInOut, snap expoOut (t80 0,23),
// settle spring. Chase 0,1 dtk (lookAhead 0,1 di tracking). Satu rest
// benar f2028-2060. Variasi panjang shot: terpendek S7c 105 f, terpanjang
// S6 hutan 241 f.
/** S1 HOOK — CU MURNI sepanjang shot: Raka di (0,0,-0,8), kamera diagonal
 *  di pasir (-1,52, 1,6, 2,26), dist 3,6, fov 38, creep 10%.
 *  Bibit bambu di tangan Raka — di frame, tidak menutupi wajah. */
export const S1_CU = lowAngle([0, 0, -0.8], 3.3, 1.6, { azDeg: -25, lookY: 1.05, fov: 38, creep: 0.10 });
// S2: makro ular mati di pasir -> pull-back wide gundukan + sungai (kamera di utara, menatap selatan ke sungai).
export const S2_MACRO = { pos: [1.3, 1.1, 0.3] as V3, look: [0.8, 0.25, -0.5] as V3, fov: 38 };
export const S2_MACRO_CLOSE = { pos: [1.0, 1.3, -0.2] as V3, look: [0.8, 0.3, -0.5] as V3, fov: 38 };
export const S2_WIDE = { pos: [-1.2, 2.6, -3.2] as V3, look: [0.6, 0.7, 0.5] as V3, fov: 50 };
// S3: push-in medium Raka menunjuk ular.
export const S3_CAM = pushIn3d([0.6, 0, -0.8], 3.4, 2.7, 4.27, { azDeg: -10, elevDeg: 8, lookY: 1.0, fov: 48 });
// S4: orbit two-shot debat, radius 2,9, busur 14° (az -7 -> +7).
export const S4_CAM = orbit3d([-0.02, 0, -0.75], 2.9, 1.9, 14, 3.43, { startAzDeg: -7, lookY: 1.1, fov: 55 });
// S5: push-in medium Raka + petugas kehutanan.
export const S5_CAM = pushIn3d([1.1, 0, -0.95], 3.6, 2.8, 3.2, { azDeg: 10, elevDeg: 8, lookY: 1.0, fov: 52 });
// S6: crane turun dari atas baris bibit ke medium Raka menanam.
export const S6_HIGH = { pos: [0, 4.0, 5.0] as V3, look: [0, 0.6, 0.5] as V3, fov: 52 };
export const S6_LOW = { pos: [0, 2.6, 3.8] as V3, look: [0, 0.7, 0.5] as V3, fov: 54 };
// S7: push-in makro ke pangkal bambu (akar + daun gugur + burung).
export const S7_HIGH = { pos: [4.2, 2.4, 2.6] as V3, look: [6.5, 1.2, -1.0] as V3, fov: 44 };
export const S7_LOW = { pos: [4.8, 1.6, 1.6] as V3, look: [6.5, 1.0, -1.0] as V3, fov: 40 };
// S8: orbit two-shot debat di tepi hutan, radius 3,0, busur 12°.
export const S8_CAM = orbit3d([6.0, 0, 0.35], 3.0, 1.9, 12, 6.53, { startAzDeg: -5, lookY: 1.1, fov: 55 });
// S9: crane naik di atas hutan (y 2,2 -> 5,5) menatap gajah + harimau + badak.
export const S9_TOP = { pos: [13.0, 3.0, 9.0] as V3, look: [13.0, 1.0, -2.0] as V3, fov: 52 };
export const S9_HIGH = { pos: [13.0, 8.0, 11.5] as V3, look: [13.0, 1.0, -2.0] as V3, fov: 50 };
// S10: push-in pelan medium -> CU duo di tepi hutan.
export const S10_CAM = pushIn3d([5.0, 0, 0.8], 4.4, 3.4, 7.2, { azDeg: 0, elevDeg: 6, lookY: 1.0, fov: 50 });
// S11: orbit pelan 10° di tepi hutan (medium -> CU dua wajah; BUKAN push-in —
// S10 sudah push-in, dua shot berurutan tidak boleh sama angle+keluarga gerakan).
export const S11_CAM = orbit3d([5.0, 0, 0.8], 3.0, 1.9, 10, 5.8, { startAzDeg: -5, lookY: 1.1, fov: 52 });
// S12: crane naik VERTIKAL di tepi hutan (x 5,0, z 5,5, y 2,5 -> 5,0) + REST
// DIAM f2028-2060. Kamera naik lurus di tempat, menatap duo + hutan.
export const S12_TOP = { pos: [5.0, 2.5, 5.5] as V3, look: [5.0, 1.0, 0.0] as V3, fov: 44 };
export const S12_HIGH = { pos: [5.0, 5.0, 5.5] as V3, look: [5.0, 1.0, 0.0] as V3, fov: 44 };

export const S1_CAM = toCamFn((u: number) => {
  return S1_CU(u);
}, 12, 94);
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
}, 112, 202);
export const S6_CAM = toCamFn((u: number) => {
  const g = 1 - Math.pow(1 - u, 1.6);
  const a = S6_HIGH, b = S6_LOW;
  return {
    pos: [a.pos[0] + (b.pos[0] - a.pos[0]) * g, a.pos[1] + (b.pos[1] - a.pos[1]) * g, a.pos[2] + (b.pos[2] - a.pos[2]) * g] as V3,
    look: [a.look[0] + (b.look[0] - a.look[0]) * g, a.look[1] + (b.look[1] - a.look[1]) * g, a.look[2] + (b.look[2] - a.look[2]) * g] as V3,
    fov: a.fov + (b.fov - a.fov) * g,
  };
}, 664, 199);
export const S7_CAM = toCamFn((u: number) => {
  const g = smooth(u);
  const a = S7_HIGH, b = S7_LOW;
  return {
    pos: [a.pos[0] + (b.pos[0] - a.pos[0]) * g, a.pos[1] + (b.pos[1] - a.pos[1]) * g, a.pos[2] + (b.pos[2] - a.pos[2]) * g] as V3,
    look: [a.look[0] + (b.look[0] - a.look[0]) * g, a.look[1] + (b.look[1] - a.look[1]) * g, a.look[2] + (b.look[2] - a.look[2]) * g] as V3,
    fov: a.fov + (b.fov - a.fov) * g,
  };
}, 870, 231);
export const S9_CAM = toCamFn((u: number) => {
  const g = smooth(u);
  const a = S9_TOP, b = S9_HIGH;
  return {
    pos: [a.pos[0] + (b.pos[0] - a.pos[0]) * g, a.pos[1] + (b.pos[1] - a.pos[1]) * g, a.pos[2] + (b.pos[2] - a.pos[2]) * g] as V3,
    look: [a.look[0] + (b.look[0] - a.look[0]) * g, a.look[1] + (b.look[1] - a.look[1]) * g, a.look[2] + (b.look[2] - a.look[2]) * g] as V3,
    fov: a.fov + (b.fov - a.fov) * g,
  };
}, 1307, 242);
export const S12_CAM = toCamFn((u: number) => {
  const g = smooth(Math.min(1, (u * 105) / 70));
  const a = S12_TOP, b = S12_HIGH;
  return {
    pos: [a.pos[0] + (b.pos[0] - a.pos[0]) * g, a.pos[1] + (b.pos[1] - a.pos[1]) * g, a.pos[2] + (b.pos[2] - a.pos[2]) * g] as V3,
    look: [a.look[0] + (b.look[0] - a.look[0]) * g, a.look[1] + (b.look[1] - a.look[1]) * g, a.look[2] + (b.look[2] - a.look[2]) * g] as V3,
    fov: a.fov + (b.fov - a.fov) * g,
  };
}, 1955, 106);
export const CAMS: { a: number; b: number; cam: (f: number) => { pos: V3; look: V3; fov: number } }[] = [
  { a: 12, b: 105, cam: S1_CAM },
  { a: 112, b: 313, cam: S2_CAM },
  { a: 320, b: 448, cam: toCamFn(S3_CAM, 320, 129) },
  { a: 453, b: 556, cam: toCamFn(S4_CAM, 453, 104) },
  { a: 560, b: 656, cam: toCamFn(S5_CAM, 560, 97) },
  { a: 664, b: 862, cam: S6_CAM },
  { a: 870, b: 1100, cam: S7_CAM },
  { a: 1104, b: 1300, cam: toCamFn(S8_CAM, 1104, 197) },
  { a: 1307, b: 1548, cam: S9_CAM },
  { a: 1556, b: 1772, cam: toCamFn(S10_CAM, 1556, 217) },
  { a: 1777, b: 1950, cam: toCamFn(S11_CAM, 1777, 174) },
  { a: 1955, b: 2060, cam: S12_CAM },
];
export const camAt = (f: number): { pos: V3; look: V3; fov: number } => {
  for (const c of CAMS) if (f >= c.a && f <= c.b) return c.cam(f);
  // di sela shot (gap 5-8 f): tahan kamera shot sebelumnya
  for (let i = CAMS.length - 1; i >= 0; i--) if (f > CAMS[i].b) return CAMS[i].cam(CAMS[i].b);
  return CAMS[0].cam(0);
};
export const keyEnd = (f: number): { pos: V3; look: V3; fov: number } => camAt(f);
export const SHAKES: Record<number, number> = { 10: UNLUCKILY_F };
export const ANGLE_PLAN: { shot: number; angle: string; move: string; curve: string; target: V3; start: V3; end: V3; fov: number; inFrame: string; carry: string; concept: string }[] = [
  { shot: 1, angle: "low", move: "close-up ditahan (slow push-in, tanpa reveal)", curve: "sineInOut, creep 10% sepanjang shot", target: [0, 1.05, -0.8], start: [-1.39, 1.6, 1.99], end: [-1.25, 1.6, 1.74], fov: 38, inFrame: "Raka close-up 65-70% sepanjang hook, wajah + kemeja putih + bibit bambu di tangan terbaca dalam 1 dtk, pasir terik di belakang", carry: "Bibit bambu di tangan Raka — hook besar jadi jangkar tiap shot berikut", concept: "Wajah dulu, bibit kemudian: satu remaja memegang satu bibit di pasir kosong" },
  { shot: 2, angle: "high", move: "makro ular mati lalu pull-back wide gundukan + sungai", curve: "sineInOut (makro) + sineInOut (pull-back)", target: [0.6, 0.7, 0.5], start: [1.3, 1.1, 0.3], end: [-1.2, 2.6, -3.2], fov: 50, inFrame: "Makro: hanya ular mati di pasir; pull-back: gundukan pasir kosong + sungai Brahmaputra lebar + gubuk desa", carry: "Ular mati (makro → wide) + sungai Brahmaputra di selatan", concept: "Dari satu ular mati ke gundukan pasir tanpa satu pohon pun" },
  { shot: 3, angle: "eye", move: "push-in medium ke Raka menunjuk ular", curve: "sineInOut", target: [0.6, 1.0, -0.8], start: [0.02, 1.47, 2.51], end: [0.14, 1.38, 1.83], fov: 48, inFrame: "Raka medium menunjuk ular mati + janji di wajahnya", carry: "Raka menunjuk ular mati", concept: "Raka menemukan ular mati dan berjanji" },
  { shot: 4, angle: "eye", move: "orbit 14° di pasir", curve: "sineInOut", target: [-0.02, 1.1, -0.75], start: [-0.37, 1.9, 2.13], end: [0.33, 1.9, 2.13], fov: 55, inFrame: "Raka + Tommy two-shot medium (duo 75% lebar frame), ular di antara mereka", carry: "Raka + Tommy (duo) — Tommy meragukan", concept: "Dua kepala beradu di pasir: satu anak tidak bisa menumbuhkan hutan?" },
  { shot: 5, angle: "eye", move: "push-in medium ke Raka + petugas", curve: "sineInOut", target: [1.1, 1.0, -0.95], start: [1.72, 1.50, 2.56], end: [1.58, 1.39, 1.78], fov: 52, inFrame: "Raka + petugas kehutanan + bibit bambu di tangan Raka", carry: "Raka + petugas kehutanan (tertawa, menunjuk bambu)", concept: "Petugas menertawakan — tanam bambu, kata mereka. Maka ia menanam." },
  { shot: 6, angle: "high", move: "crane-down (atas baris bibit → medium Raka menanam)", curve: "ease dipercepat 1-(1-u)^1,6", target: [0, 0.7, 0.5], start: [0, 4.0, 5.0], end: [0, 2.6, 3.8], fov: 54, inFrame: "Raka berjalan di baris bibit + sekop + bibit tumbuh dari kecil jadi rumpun", carry: "Baris bibit tumbuh (time-lapse 40 tahun dalam 6,6 detik)", concept: "Hari demi hari: satu bibit, lalu satu lagi — empat puluh tahun" },
  { shot: 7, angle: "eye", move: "push-in makro ke pangkal bambu", curve: "sineInOut", target: [6.5, 1.0, -1.0], start: [4.2, 2.4, 2.6], end: [4.8, 1.6, 1.6], fov: 40, inFrame: "Pangkal bambu makro + akar + daun gugur + burung melintas di langit", carry: "Akar bambu mencengkeram pasir + daun gugur jadi tanah + burung membawa benih", concept: "Sedekat akar bambu: akar mencengkeram pasir, angin dan burung menanam sisanya" },
  { shot: 8, angle: "eye", move: "orbit 12° di tepi hutan", curve: "sineInOut", target: [6.0, 1.1, 0.35], start: [5.6, 1.9, 3.3], end: [6.4, 1.9, 3.3], fov: 55, inFrame: "Raka + Tommy two-shot medium, rumpun bambu di belakang mereka", carry: "Duo di tepi hutan — Tommy menantang, Raka membalas", concept: "Hutan menanam dirinya sendiri? Setelah satu anak memulainya?" },
  { shot: 9, angle: "high", move: "crane-up dari selatan tegak lurus (medium gajah → wide ensemble tersebar kiri-kanan)", curve: "sineInOut", target: [13.0, 1.0, -2.0], start: [13.0, 3.0, 9.0], end: [13.0, 8.0, 11.5], fov: 52, inFrame: "Bambu lebat + gajah di jalur + harimau di teduh + badak merumput + rusa", carry: "Hutan Molai + gajah berjalan + harimau + badak + rusa", concept: "Pasir kosong jadi hutan 1.360 acre: gajah, harimau, badak pulang" },
  { shot: 10, angle: "eye", move: "push-in pelan (medium → CU duo di tepi hutan)", curve: "sineInOut", target: [5.0, 1.0, 0.8], start: [5.0, 1.6, 5.2], end: [5.0, 1.5, 4.2], fov: 50, inFrame: "Duo + hutan Molai di belakang, cahaya hangat → dingin saat Unluckily", carry: "Duo di tepi hutan, cahaya hangat → dingin saat Unluckily", concept: "Luckily / Unluckily: hutan tumbuh lebih tinggi dari anak yang menanamnya" },
  { shot: 11, angle: "eye", move: "orbit 10° di tepi hutan (medium → CU dua wajah)", curve: "sineInOut", target: [5.0, 1.1, 0.8], start: [4.74, 1.9, 3.79], end: [5.26, 1.9, 3.79], fov: 52, inFrame: "Kedua wajah + senyum Raka + bambu di belakang", carry: "Duo (wajah) — debat penutup remaja vs Central Park", concept: "Satu remaja menumbuhkan hutan lebih besar dari Central Park?" },
  { shot: 12, angle: "high", move: "crane-up pelan di tepi hutan menatap duo + hutan + REST DIAM f2028-2060", curve: "sineInOut, lalu NOL (rest)", target: [5.0, 1.0, 0.0], start: [5.0, 2.5, 5.5], end: [5.0, 5.0, 5.5], fov: 44, inFrame: "Hutan utuh + duo kecil + Raka menanam bibit terakhir", carry: "Hutan Molai + Raka menanam bibit terakhir — lalu diam", concept: "Dan ia masih menanam. Hutan dimulai dari satu." },
];
export const BEATS: Beat[] = [
  { id: 1, kind: "hook" }, { id: 2, kind: "establishing" }, { id: 3, kind: "emosi" },
  { id: 4, kind: "emosi" }, { id: 5, kind: "emosi" }, { id: 6, kind: "aksi" },
  { id: 7, kind: "aksi" }, { id: 8, kind: "emosi" }, { id: 9, kind: "klimaks" },
  { id: 10, kind: "emosi" }, { id: 11, kind: "emosi" }, { id: 12, kind: "penutup" },
];
export const ANGLE_PLAN_AUTO = anglePlan(BEATS);
void trackingSide; void expoInOut;
