// Drain Part 2 — "THE BANNER WAS HIS" (Video 104, Seri: The Flooded Alley)
// 1080x1920, 30 fps, TOTAL 1874 frame (62,47 dtk — dari audio / segments.json, v2 retensi).
// Format gaya @kacaurus: cerita berseri sehari-hari, multi-part. Part 2 dari 2.
// Batas scene AKTUAL dari voice-en/segments.json (17 segmen) — v2 retensi:
//   S1 0.00-3.15 | S2 3.40-8.34 | S3 8.59-16.00 | S4 16.25-26.99
//   S5 27.24-36.60 | S6 36.85-44.12 | S7 44.37-52.70 | S8 52.95-62.47.
//   v1: S1 0.00-3.15 | S2 3.40-11.75 | S3 12.00-19.42 | S4 19.67-30.40
//   S5 30.65-40.02 | S6 40.27-47.53 | S7 47.78-56.11 | S8 56.36-65.88 (1976 f).
// Dialog windows (segments.json, frame = round(detik*30)): RAKA S1 f0-95,
// S3 f433-480, S5 f893-994, S7 f1454-1485; TOMMY S3 f347-429, S5 f817-889,
// S7 f1489-1581; HARTONO S3 f258-342, S4 f638-810, S5 f998-1098, S8 f1732-1791.
// Lip-sync 4,2 Hz untuk SEMUA dialog. HARTONO BICARA di Part 2 (Genial Barrel).
// DUO WAJIB (Kondo 7 Des ~22:22 WIB): TOMMY + RAKA berdua di setiap video.
// RAKA = pemeran utama (lead visual, kamera mengikutinya); TOMMY = karakter
// utama channel. Nama keduanya diucapkan (Raka: "Tommy" S3+S5; Tommy: "Raka" S7;
// Hartono: "Raka" S5; narator: "Pak Hartono" S2).
// DEBAT 3 ronde: S3 (Hartono mengaku -> Tommy menuduh -> Raka menengahi),
// S5 (Tommy menantang -> Raka membela sebagian -> Hartono berjanji),
// S7 (Tommy mengakui Raka benar).
// KOSTUM CERITA (pakai ulang Part 1): RAKA = kemeja sekolah putih + celana abu
// + BOT KARET hitam (pinjaman Abah). TOMMY = fedora + jaket lapangan olive +
// syal rust (identitas v3). HARTONO = batik + celana gelap + sandal.
// KARAKTER 2.98D TETAP (Kondo 8 Des ~02:40 WIB): kartu 2D di dunia 3D.
// PELAJARAN PART 1 (BUILD-STATE.md — JANGAN ULANGI): hook-first CU (bukan
// fly-down); half-FOV horizontal 9:16 cuma ~13 derajat — karakter >±0,5 m
// dari sumbu kamera di 2-4 m ke depan jatuh di luar frame (semua posisi di
// bawah ini DIHITUNG dari sumbu kamera, bukan ditebak); spanduk dilihat dari
// sisi belakang = mirror (kain kedua diputar 180 derajat); pohon di jalur
// tracking = pindah; S8 dist CAP 6 bila kamera rendah (atap beranda y 2,6
// menutup frame) — S8 Part 2 pakai crane TINGGI (elev 25, y 5-7 m, di atas
// atap); font spanduk 56px (84px terpotong di tekstur 1024px); layang rebah
// datar saat settle; warga 3D DILARANG (stickman 2.98D via wargaCrowd);
// moonwalk DILARANG (kartu menghadap arah gerak); lari harus realistis —
// Part 2 TIDAK ADA lari (jalan pelan saja, Hartono 1,0 m/s); anti-melayang
// (y akhir = permukaan, bukan 0,14 melayang).
// DUNIA: gang Part 1 dipakai ulang — jalan aspal, got beton terbuka z 3,0 +
// grate tiap 3 m, rumah 2 baris, beranda menghadap jalan. YANG BERUBAH:
// air banjir SURUT (genangan tipis y 0,03, bukan sebetis 0,12); hujan gerimis
// ringan S1-S5, berhenti S6-S8; matahari pagi S7-S8 (light "morning").
// KONTINUITAS Part 1 -> Part 2: spanduk lama di tangan Raka S1-S5, disandarkan
// di beranda S6-S8; bola/layang/sepatu TETAP di posisi istirahat Part 1
// (shoe [0.7,0.02,2.0], ball [1.2,0.02,1.6], kite [1.4,0.03,1.8]) terlihat
// sejak f0; peta got di tanah S1-S2, dilipat Raka di S6; jaring serok
// disandarkan di beranda (latar, S1-S8); bot karet Raka dipakai terus.
// BARU Part 2: 3 ember plastik warna-warni + 2 sikat gosok + palu cakar +
// spanduk baru "KEEP OUR DRAIN CLEAN" + tumpukan lumpur + daun beterbangan S4
// + air got mengalir deras S7 (garis alir + buih).
// FOV: wide 50 / medium 45-50 / close-up 35-40.
// BAHASA KAMERA: satu gerakan jelas + beralasan per shot, framing AWAL vs
// AKHIR HARUS BEDA. Satu rest benar di akhir S8 (f1812-1842, kamera DIAM
// TOTAL sebelum fade f1842-1874).
import {
  lowAngle, highAngle, pushIn3d, ots, toCamFn, trackingSide, orbit3d, craneUp,
  anglePlan,
} from "./camera3d";
import type { Beat, AngleChoice } from "./camera3d";

export const FPS = 30;
export const TOTAL = 1874; // 62,47 dtk x 30 fps (round 62,471*30); audio Part 2 v2
export const D0 = 0;
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- CharDef registry (pola template KapalShort v2 §1a) ----------------
export type CharDef = {
  name: string; body: string; legs: string; shoes: string; skin: string;
  hat: "fedora" | "hair-short" | "quiff" | "cap" | "hair" | "none"; hatColor: string;
  hair?: string; mustache?: string; brow: string; browThick: number; buttons?: string;
  pocket?: string; scale: number;
};
export const CHARACTERS: Record<string, CharDef> = {
  raka: {
    name: "Raka (pemeran utama)", body: "#f7f5ef", legs: "#6a6f75", shoes: "#1a1a1a",
    skin: "#FFE0BD", hat: "quiff", hatColor: "#241a12", hair: "#241a12",
    brow: "#241a12", browThick: 0.04, buttons: "#8a8f96", scale: 0.97,
  },
  tommy: {
    name: "Tommy (tetangga)", body: "#9c8a58", legs: "#4a4238", shoes: "#3B2F2F",
    skin: "#FFE0BD", hat: "fedora", hatColor: "#6B6046",
    brow: "#17121a", browThick: 0.04, buttons: "#B08D3E", pocket: "#f2e8d5", scale: 1.0,
  },
  hartono: {
    name: "Pak Hartono (ketua RT)", body: "#8a6f4d", legs: "#3a3630", shoes: "#6b4a2f",
    skin: "#f2c69c", hat: "hair-short", hatColor: "#1f1a16", mustache: "#3a2a22",
    brow: "#241a12", browThick: 0.04, buttons: "#3a2e24", pocket: "#e8dcc0", scale: 1.0,
  },
  warga: {
    name: "Warga (latar)", body: "#7a6a8a", legs: "#3a3630", shoes: "#2a2320",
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
  1: [{ who: "raka", action: "hook", pos: [0, 0, 0], rotY: 0 }],
  2: [
    { who: "raka", action: "point", pos: [1.5, 0, 0], rotY: -0.2 },
    { who: "hartono", action: "walk", pos: [-6, 0.06, -5.2], rotY: 0 },
  ],
  3: [
    { who: "hartono", action: "announce", pos: [0, 0, 0.7], rotY: 0 },
    { who: "raka", action: "listen", pos: [-0.9, 0, 0.4], rotY: 0.3 },
    { who: "tommy", action: "listen", pos: [0.9, 0, 0.4], rotY: -0.3 },
  ],
  4: [
    { who: "hartono", action: "explain", pos: [0, 0, 0.7], rotY: 0 },
    { who: "raka", action: "listen", pos: [-0.9, 0, 0.4], rotY: 0.3 },
    { who: "tommy", action: "listen", pos: [0.9, 0, 0.4], rotY: -0.3 },
  ],
  5: [
    { who: "raka", action: "defend", pos: [-0.6, 0, 0.8], rotY: 0.2 },
    { who: "tommy", action: "cross", pos: [0.8, 0, 0.8], rotY: -0.3 },
    { who: "hartono", action: "promise", pos: [0.1, 0, 1.8], rotY: 0 },
  ],
  6: [
    { who: "raka", action: "scrub", pos: [2.5, 0, 2.4], rotY: 0 },
    { who: "tommy", action: "scoop", pos: [0.5, 0, 2.4], rotY: 0 },
    { who: "hartono", action: "haul", pos: [-1.5, 0, 2.4], rotY: 0 },
  ],
  7: [
    { who: "hartono", action: "lift", pos: [2.6, 0, 2.4], rotY: 0 },
    { who: "raka", action: "point", pos: [1.8, 0, 2.0], rotY: 0.2 },
    { who: "tommy", action: "watch", pos: [3.6, 0, 2.0], rotY: -0.3 },
  ],
  8: [
    { who: "hartono", action: "nail", pos: [1.6, 0, 2.4], rotY: 0 },
    { who: "raka", action: "smile", pos: [-1.2, 0, 1.6], rotY: 0.3 },
    { who: "tommy", action: "smile", pos: [2.4, 0, 1.6], rotY: -0.3 },
  ],
};
/** cast shot ini, sudah divalidasi ke registri (throw bila id tidak dikenal). */
export const castFor = (id: number): (CastMember & { pos: V3; rotY: number })[] =>
  (CAST[id] ?? []).map((m, i) => {
    charDef(m.who);
    const slot = SLOTS[i % SLOTS.length];
    return { ...m, pos: m.pos ?? slot.pos, rotY: m.rotY ?? slot.rotY };
  });

// ---------------- world layout (metres, y=0 jalan aspal, genangan surut y 0,03) ----------------
// Jalan x -20..20, z -2,5..2,5 | got beton terbuka z 3,0 (dinding z 2,55..3,45,
// lantai y -0,45, air got y 0,05) + grate tiap 3 m (satu HILANG di x 0,5 —
// lubang tarikan Part 1; grate x 3 bisa DIANGKAT di S7) | rumah 2 baris
// (z -6..-9 dan 6..9, beranda menghadap jalan) | trotoar selatan z 3,45..6.
export const STREET_X: [number, number] = [-20, 20];
export const STREET_Z: [number, number] = [-2.5, 2.5];
export const DRAIN_Z = 3.0;
export const DRAIN_WALLS: [number, number] = [2.55, 3.45];
export const WATER_Y = 0.03; // genangan SURUT (Part 1: 0,12 sebetis)
export const DRAIN_WATER_Y = 0.05;
export const HARTONO_HOME: V3 = [-6, 0.06, -5.2];
export const MAP_HOME: V3 = [0.3, 0.035, 1.2];
export const BANNER_HOME: V3 = [0.5, 0.75, 2.7];
export const NEW_BANNER_HOME: V3 = [0.5, 2.0, 3.0]; // spanduk baru S8, di atas got
export const CAMP: [number, number] = [0, 0.5];
export const TABLE_POS: [number, number] = [0, 1.2];
export const GATE_X = -20; export const FLAG_X = 20; export const FLAG_Z = 3;
export const SIGN_X = -20; export const ARSENAL_X = 20;

// ---------------- story beats (frames at 30 fps, from segments.json) ----------------
// Talk windows AKTUAL (segments.json — frame = round(detik*30)):
export const RAKA_S1_W = 0;       // S1 hook "It's his banner!..." mulai
export const RAKA_S1_END = 95;    // S1 selesai (3,15 dtk)
export const HARTONO_S3_W = 258;  // S3 Hartono "That... that is mine." mulai (8,59 dtk)
export const HARTONO_S3_END = 342;
export const TOMMY_S3_W = 347;    // S3 Tommy "Your banner, Hartono?..." mulai
export const TOMMY_S3_END = 429;
export const RAKA_S3_W = 433;     // S3 Raka "Wait, Tommy. Let him explain." mulai
export const RAKA_S3_END = 480;
export const HARTONO_S4_W = 638;  // S4 Hartono "The wind tore it off..." mulai
export const HARTONO_S4_END = 810;
export const TOMMY_S5_W = 817;    // S5 Tommy "So we flooded for a week..." mulai
export const TOMMY_S5_END = 889;
export const RAKA_S5_W = 893;     // S5 Raka "Tommy, he didn't throw it there." mulai
export const RAKA_S5_END = 994;
export const HARTONO_S5_W = 998; // S5 Hartono "You're right, Raka. I will fix it." mulai
export const HARTONO_S5_END = 1098;
export const RAKA_S7_W = 1454;    // S7 Raka "Look! It's flowing!" mulai
export const RAKA_S7_END = 1485;
export const TOMMY_S7_W = 1489;   // S7 Tommy "Okay, Raka. You were right." mulai
export const TOMMY_S7_END = 1581;
export const HARTONO_S8_W = 1732; // S8 Hartono "No more flying banners. I promise." mulai
export const HARTONO_S8_END = 1791;
// Kata kunci (words.json v2 — sinkron aksi): scrubbed f1199-1213, lifted f1352-1358,
// rushed f1393-1403, flowing f1472-1479, nailed f1700-1708, Unluckily f571-582.
export const SCRUB_F = 1199;   // kata "scrubbed" — sikat menggosok (S6)
export const LIFTED_F = 1352;  // kata "lifted" — grate diangkat (S7)
export const RUSHED_F = 1393;  // kata "rushed" — air mulai mengalir deras (S7)
export const NAILED_F = 1700;  // kata "nailed" — palu ketuk 1 (S8; ketuk 2 f1706)
export const NAILED_F2 = 1706;
export const CTA_W = 1795;     // "Subscribe, like, and share..." mulai (59,84 dtk)
export const SUBSCRIBE = CTA_W;
export const SHARE_LAST = 1873; // kata terakhir "day." (62,20-62,38 dtk)
// compat aliases (dipakai cast.ts pola lama)
export const RAKA_W1_END = RAKA_S1_END;
export const RAKA_S3A_W = RAKA_S3_W; export const RAKA_S3A_END = RAKA_S3_END;
export const RAKA_S3B_W = RAKA_S5_W; export const RAKA_S3B_END = RAKA_S5_END;
export const TOMMY_S5_W_ALIAS = TOMMY_S5_W;
export const RAKA_S5_W_ALIAS = RAKA_S5_W; export const RAKA_S5_END_ALIAS = RAKA_S5_END;
export const TOMMY_S6_W = TOMMY_S7_W; export const TOMMY_S6_END = TOMMY_S7_END;
export const RAKA_S6_W = RAKA_S7_W; export const RAKA_S6_END = RAKA_S7_END;
export const RAKA_S7_W_ALIAS = RAKA_S7_W; export const RAKA_S7_END_ALIAS = RAKA_S7_END;
export const KITE_F = 0; // layang SUDAH di tanah sejak f0 di Part 2 (bukan tarikan)

// ---------------- animated world state ----------------
export const FLASHES: number[] = []; // TIDAK ADA kilat di Part 2 — jangan ada flash putih
/** Tidak ada kilat di Part 2 (hujan sudah reda). Selalu 0. */
export const flashAt = (_f: number): number => 0;
export const flashU = flashAt;
export const fogAt = (_f: number): number => 0;
export const gateOpenAt = (_f: number): number => 0;
export const flagDropAt = (_f: number): number => 0;
/** Hujan: gerimis ringan (1,0) s.d. akhir S5 (f1098), lalu FADE ke 0 selama
 *  S6 (f1106-1324), 0 di S7-S8 (matahari pagi). */
export const rainAt = (f: number): number => {
  if (f <= 1098) return 1;
  if (f >= 1324) return 0;
  return 1 - (f - 1098) / 226;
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
  [RAKA_S1_W, RAKA_S1_END], [RAKA_S3_W, RAKA_S3_END],
  [RAKA_S5_W, RAKA_S5_END], [RAKA_S7_W, RAKA_S7_END],
];
const TALK_WINDOWS_TOMMY: [number, number][] = [
  [TOMMY_S3_W, TOMMY_S3_END], [TOMMY_S5_W, TOMMY_S5_END], [TOMMY_S7_W, TOMMY_S7_END],
];
const TALK_WINDOWS_HARTONO: [number, number][] = [
  [HARTONO_S3_W, HARTONO_S3_END], [HARTONO_S4_W, HARTONO_S4_END],
  [HARTONO_S5_W, HARTONO_S5_END], [HARTONO_S8_W, HARTONO_S8_END],
];
export const talkAt = (f: number): number => {
  const talking = [...TALK_WINDOWS_RAKA, ...TALK_WINDOWS_TOMMY, ...TALK_WINDOWS_HARTONO].some(([a, b]) => f >= a && f < b);
  if (!talking) return 0;
  return 0.35 + 0.65 * Math.abs(Math.sin(Math.PI * 4.2 * (f / FPS)));
};
export const rakaTalking = (f: number): boolean => TALK_WINDOWS_RAKA.some(([a, b]) => f >= a && f < b);
export const tommyTalking = (f: number): boolean => TALK_WINDOWS_TOMMY.some(([a, b]) => f >= a && f < b);
/** Hartono BICARA di Part 2 (Part 1 hardcode false — jangan ulangi). */
export const hartonoTalking = (f: number): boolean => TALK_WINDOWS_HARTONO.some(([a, b]) => f >= a && f < b);
/** plain fade-out (S8 tail f1842-1874, 32 frame terakhir). */
export const fadeAt = (f: number): number => {
  if (f < 1842) return 0;
  if (f >= TOTAL) return 1;
  return smooth((f - 1842) / 32);
};
export const scanAt = (_f: number): number => 0;
export const scanOn = (_f: number): boolean => false;
export const vanishAt = (_f: number): number => 0;
export const matU = (_f: number): number => -1;
export const wipeLy = (_f: number): number => 0;
export const neuronFadeAt = (_f: number): number => 0;
export const oxygenAt = (_f: number): number => 0;
export const memoryAt = (_f: number): number => 0;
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
export const CROWD_N = 10; export const DECK_CREW_N = 9; export const PIER_CREW_N = 5;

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
/** Raka: S1 hook [0,0,0] | S2 [1.5,0,0] goyang spanduk | S3-S4 trio [-0.9,0,0.4]
 *  | S5 [-0.6,0,0.8] membela | S6 [2.5,0,2.4] menggosok grate x3 | S7
 *  [1.8,0,2.0] menunjuk air | S8 [-1.2,0,1.6] tersenyum di samping spanduk baru.
 *  TIDAK ADA jalan jauh di Part 2 (teleport antar shot seperti Part 1 S1-S5);
 *  satu-satunya jalan panjang = Hartono S2 (di bawah). */
const RAKA_KEYS: Key[] = [
  { f: 0, p: [0, 0, 0] }, { f: 95, p: [0, 0, 0] },
  { f: 102, p: [1.5, 0, 0] }, { f: 250, p: [1.5, 0, 0] },
  { f: 258, p: [-0.9, 0, 0.4] }, { f: 810, p: [-0.9, 0, 0.4] },
  { f: 817, p: [-0.6, 0, 0.8] }, { f: 1098, p: [-0.6, 0, 0.8] },
  { f: 1106, p: [2.5, 0, 2.4] }, { f: 1324, p: [2.5, 0, 2.4] },
  { f: 1331, p: [1.8, 0, 2.0] }, { f: 1581, p: [1.8, 0, 2.0] },
  { f: 1588, p: [-1.2, 0, 1.6] }, { f: 1874, p: [-1.2, 0, 1.6] },
];
export const rakaAt = (f: number): V3 => lerpKeys(RAKA_KEYS)(f);
const TOMMY_KEYS: Key[] = [
  { f: 0, p: [3.0, 0, 0.8] }, { f: 250, p: [3.0, 0, 0.8] },
  { f: 258, p: [0.9, 0, 0.4] }, { f: 810, p: [0.9, 0, 0.4] },
  { f: 817, p: [0.8, 0, 0.8] }, { f: 1098, p: [0.8, 0, 0.8] },
  { f: 1106, p: [0.5, 0, 2.4] }, { f: 1324, p: [0.5, 0, 2.4] },
  { f: 1331, p: [3.6, 0, 2.0] }, { f: 1581, p: [3.6, 0, 2.0] },
  { f: 1588, p: [2.4, 0, 1.6] }, { f: 1874, p: [2.4, 0, 1.6] },
];
export const tommyAt = (f: number): V3 => lerpKeys(TOMMY_KEYS)(f);
/** Hartono: di beranda (-6,0.06,-5.2) s.d. f25, lalu BERJALAN PELAN ke trio
 *  f25-288 (8,34 m / 263 f = 0,95 m/s — jalan pelan normal, BUKAN lari;
 *  fase langkah di cast.ts dihitung dari JARAK tempuh, kaki menapak).
 *  v2 retensi: jalan dimulai f25 (saat crane S1) supaya ia TIBA di trio di
 *  ~1 dtk pertama S3, sambil mengucap "That... that is mine." — jalannya
 *  divisualkan (narasi "walked slowly toward them" dihapus dari S2).
 *  S3-S4 trio [0,0,0.7] | S5 [-0.4,0,1.6] berjanji — di TENGAH-DEPAN trio
 *  (0,8 m di depan garis Raka-Tommy, di antara keduanya): v1 [0.1,0,1.8]
 *  = di belakang Tommy, wajah tertutup topi (GATE f1050 R1); v2 [-1.5,0,0.8]
 *  = keluar frame kiri (GATE f1050 R2, kamera S5 half-width 1,16 m).
 *  [-0.4,0,1.6] = wajah penuh terbaca, tidak menutupi Tommy/Raka.
 *  S6 [-1.5,0,2.4] angkut lumpur | S7 [2.6,0,2.4] angkat grate x3 |
 *  S8 [1.6,0,2.4] memaku spanduk baru
 *  (di ujung timur spanduk — TIDAK menutupi teks tengah). */
const HARTONO_KEYS: Key[] = [
  { f: 0, p: [-6, 0.06, -5.2] }, { f: 25, p: [-6, 0.06, -5.2] },
  { f: 288, p: [0, 0, 0.7] },
  { f: 810, p: [0, 0, 0.7] },
  { f: 817, p: [-0.4, 0, 1.6] }, { f: 1098, p: [-0.4, 0, 1.6] },
  { f: 1106, p: [-1.5, 0, 2.4] }, { f: 1324, p: [-1.5, 0, 2.4] },
  { f: 1331, p: [2.6, 0, 2.4] }, { f: 1581, p: [2.6, 0, 2.4] },
  { f: 1588, p: [1.6, 0, 2.4] }, { f: 1874, p: [1.6, 0, 2.4] },
];
export const hartonoAt = (f: number): V3 => lerpKeys(HARTONO_KEYS)(f);
export const walkXAt = (f: number): number => rakaAt(f)[0];

// ---------------- expressions per shot ----------------
export const rakaExpr = (f: number): string =>
  // S1 HOOK = "neutral" (mata dot TERBUKA, deadpan ala soldier — pelajaran
  // Part 1 gate g0: "grin" = mata busur tertutup permanen = mengantuk).
  // S7 "grin" ("Look! It's flowing!"), S8 "smile" (tersenyum, bangga).
  f < 95 ? "neutral" : f < 250 ? "neutral" : f < 810 ? "neutral" : f < 1098 ? "stern"
  : f < 1324 ? "neutral" : f < 1454 ? "neutral" : f < 1581 ? "grin" : "smile";
export const tommyExpr = (f: number): string =>
  // S3+S5 "stern" (menuduh/menantang); S7 concede neutral -> grin di
  // f1592 (kata "Okay, Raka"); S8 "smile".
  f < 258 ? "neutral" : f < 480 ? "stern" : f < 817 ? "neutral" : f < 889 ? "stern"
  : f < 1489 ? "neutral" : f < 1581 ? "grin" : "smile";
export const hartonoExpr = (f: number): string =>
  // S2-S4 "nervous" (gugup + keringat di pelipis); S5 "stern" (determined,
  // berjanji); S6 "neutral" (bekerja); S7-S8 "grin" (lega + bangga).
  f < 810 ? "nervous" : f < 1098 ? "stern" : f < 1324 ? "neutral" : "grin";

// ---------------- pulled items (kontinuitas Part 1 — terlihat sejak f0) ----------------
export type ItemState = { visible: boolean; x: number; y: number; z: number; rot: number };
/** Benda tarikan Part 1 SUDAH di posisi istirahat sejak f0 di Part 2
 *  (kontinuitas — bukan hilang, bukan ditarik ulang). y = permukaan jalan /
 *  genangan surut (0,02-0,03), layang REBAH DATAR (pelajaran Part 1: tegak =
 *  papan menutupi kaki). */
export const shoeAt = (_f: number): ItemState => ({ visible: true, x: 0.7, y: 0.02, z: 2.0, rot: 0 });
export const ballAt = (_f: number): ItemState => ({ visible: true, x: 1.2, y: 0.02, z: 1.6, rot: 0 });
export const kiteAt = (_f: number): ItemState => ({ visible: true, x: 1.4, y: 0.03, z: 1.8, rot: 0 });

// ---------------- banner lama (di tangan Raka S1-S5, disandarkan S6-S8) ----------------
export type BannerState = { visible: boolean; x: number; y: number; z: number; rotX: number; rotZ: number; sway: number };
export const oldBannerAt = (f: number): BannerState => {
  if (f < 1106) {
    // Di tangan Raka, di SISI kanannya (bukan di depan wajah): pusat
    // (rak.x + 0,7, z + 0,35), miring rotZ +0,12 — wajah Raka
    // (x ±0,2, y 1,2-1,5) TIDAK tertutup kain: tepi atas kain di x wajah
    // y ~1,12-1,14, di bawah dagu (~1,15).
    // GATE f0 RONDE 1: versi lama pusat (rak.x+0,45, y 1,35) = kain 1,8x0,9 m
    // TEPAT di depan wajah Raka di CU 3,5 m — kepala hilang total di balik
    // spanduk, hanya badan + kaki terlihat. Hook GAGAL. RONDE 1b: y 0,85
    // masih menutupi mulut/dagu (tepi atas kain y 1,27 di x wajah) — turun
    // lagi ke y 0,72 (S1-S2) / 0,5 (S3-S5, pegang di sisi bawah supaya tidak
    // menutupi wajah trio). Teks "HAR..." terbaca sebagian (sesuai SHOT_SPEC S1).
    // RONDE 1d (f0 ronde 1c): y 0,62 MASIH menutupi mulut — mulut Raka
    // ternyata di y ~1,05 (bukan 1,1): garis pandang ke mulut melewati
    // z 0,35 di y ~1,045, tepi atas kain di x wajah y 1,02 = hanya selisih
    // 2,5 cm. Akar: kain 0,9 m terlalu tinggi untuk CU 3,5 m; tiap iterasi
    // "turun 10 cm" tidak cukup. Perbaikan AKAR: spanduk digantung RENDAH
    // (pusat y 0,45, tepi atas ~0,85 di x wajah) — tepi bawah kain di tanah
    // (y 0,0), Raka memegang tiang setinggi dada, kain berat menjuntai ke
    // tanah = natural untuk spanduk berlumpur berat. Wajah PENUH terlihat
    // (mulut bersih 24 cm di atas kain), teks "HARTO / FOR NEIGHBOR" tetap
    // terbaca sebagian. S3-S5 sama (y 0,45, di bawah dagu trio).
    const rak = rakaAt(f);
    const shake = f >= 102 && f < 250; // S2: goyang lumpur
    const sway = shake ? Math.sin(f * 0.25) * 0.12 : Math.sin(f * 0.05) * 0.04;
    return {
      visible: true,
      x: rak[0] + 0.6, y: 0.45, z: rak[2] + 0.35,
      rotX: 0, rotZ: 0.08 + sway, sway,
    };
  }
  // S6-S8: disandarkan di tiang beranda selatan rumah x 0 (porch post
  // x -1,66, z 4,4) — terlihat di latar S6/S7/S8.
  return { visible: true, x: -1.66, y: 0.75, z: 4.5, rotX: -0.22, rotZ: 0.06, sway: 0 };
};
export const bannerAt = oldBannerAt; // compat: nama lama = spanduk lama
// ---------------- banner baru (S8 — kain bersih, di atas got) ----------------
export type NewBannerState = { visible: boolean; x: number; y: number; z: number };
export const newBannerAt = (f: number): NewBannerState =>
  f < 1588 ? { visible: false, x: 0.5, y: 2.0, z: 3.0 } : { visible: true, x: 0.5, y: 2.0, z: 3.0 };
// ---------------- peta got (di tanah S1-S2, dilipat Raka di S6) ----------------
export type MapState = { visible: boolean; foldU: number };
export const mapFoldAt = (f: number): MapState => {
  if (f < 1106) return { visible: true, foldU: 0 };
  if (f >= 1121) return { visible: false, foldU: 1 }; // sudah dilipat + masuk saku
  return { visible: true, foldU: smooth((f - 1106) / 15) }; // animasi lipat 15 frame
};
// ---------------- grate x3 (diangkat Hartono di S7, kata "lifted" f1454) ----------------
export type GrateState = { lift: number };
export const grateLiftAt = (f: number): GrateState => ({
  lift: f < LIFTED_F ? 0 : smooth((f - LIFTED_F) / 20),
});
// ---------------- air got mengalir deras (S7, kata "rushed" f1495) ----------------
/** Aliran: 0 sebelum f1495, naik ke 1 dalam 25 f, tetap 1 s.d. akhir S8. */
export const flowAt = (f: number): number => (f < RUSHED_F ? 0 : smooth((f - RUSHED_F) / 25));
// ---------------- sikat menggosok (S6 — gerakan maju-mundur, ~2 Hz) ----------------
export const scrubAt = (f: number): number => {
  if (f < 1106 || f >= 1324) return 0;
  return Math.sin(((f - 1106) / 15) * Math.PI * 2) * 0.12;
};
// ---------------- palu memaku (S8 — 2 ketuk, kata "nailed" f1802 + f1808) ----------------
export const hammerTapAt = (f: number): number => {
  let dip = 0;
  for (const tf of [NAILED_F, NAILED_F2]) {
    const d = f - tf;
    if (d >= 0 && d < 8) dip = Math.max(dip, Math.sin((d / 8) * Math.PI) * 0.16);
  }
  return dip;
};
// ---------------- daun beterbangan (S4 cutaway angin, f548-810) ----------------
export const leavesVisibleAt = (f: number): boolean => f >= 548 && f < 810;

// ---------------- crowd (warga di beranda, nonton) ----------------
export const crowdPos = (i: number): [number, number] => {
  const xs = [-12, -9, -3, 0, 6, 10];
  const zs = [-5.5, -5.5, -5.5, -5.5, -5.5, -5.5];
  return [xs[i % xs.length], zs[i % zs.length]];
};
export const porchPos = (i: number): [number, number] => crowdPos(i);
export const DECK_CREW: [number, number][] = [
  [-12, -5.5], [-9, -5.5], [-3, -5.5], [0, -5.5], [6, -5.5], [10, -5.5],
  [-10, 5.5], [-4, 5.5], [2, 5.5], [8, 5.5],
];
export const PIER_CREW: [number, number][] = [
  [-12, -5.5], [-9, -5.5], [-3, -5.5], [0, -5.5], [6, -5.5],
];
export const CROWD: [number, number][] = DECK_CREW;

// ---------------- camera shake / rest ----------------
/** TIDAK ADA impact shake di Part 2 (tidak ada kilat, tidak ada benturan). */
export const shakeAt = (_f: number): number => 0;
/** Onetake float envelope: 1 normal, smoothstep ke 0 dalam 12 f sebelum rest,
 *  0 selama rest (kamera DIAM TOTAL f1812-1842). */
export const floatEnv = (f: number): number => {
  if (f >= REST.a) return 0;
  if (f >= REST.a - 12) {
    const u = (f - (REST.a - 12)) / 12;
    return 1 - (u * u * (3 - 2 * u));
  }
  return 1;
};
/** Rest benar (Onetake): akhir S8 kamera DIAM TOTAL f1812-1842 (30 f, 1 dtk),
 *  push-in selesai f1812, lalu hold diam sambil trio tersenyum + spanduk baru,
 *  baru fade polos f1842-1874. */
export const REST = { a: 1812, b: 1842 };

// ---------------- SHOTS ----------------
export type ShotDef = {
  n: number; a: number; b: number; light: "day" | "golden" | "night" | "silver" | "rain" | "morning";
  crowd?: "hook" | "street" | "porch" | "debate" | "map" | "wading" | "pull" | "storm" | "banner" | "stare";
  onetake?: { carry: string; inFrame: string; concept: string };
};
export const SHOTS: ShotDef[] = [
  { n: 1, a: 0, b: 95, light: "rain", crowd: "hook",
    onetake: { carry: "Raka + spanduk berlumpur — bukti di tangan sejak frame pertama",
      inFrame: "Raka close-up 64%, spanduk berlumpur terbaca sebagian di tangan",
      concept: "Wajah dulu, bukti di tangan: spanduknya Hartono, tak terbantahkan" } },
  { n: 2, a: 102, b: 250, light: "rain", crowd: "street",
    onetake: { carry: "Spanduk tetap di tangan Raka; Hartono masuk dari latar (beranda)",
      inFrame: "Raka menggoyang spanduk + Hartono berjalan mendekat di latar",
      concept: "Lumpur jatuh, kata-kata terbaca — dan pemiliknya datang sendiri" } },
  { n: 3, a: 258, b: 480, light: "rain", crowd: "debate",
    onetake: { carry: "Hartono tiba di tengah trio; spanduk tetap di tangan Raka",
      inFrame: "Tiga wajah terbaca: Hartono gugup, Tommy menuduh, Raka menengahi",
      concept: "Orbit mengelilingi debat — ketegangan dari tiga arah" } },
  { n: 4, a: 488, b: 810, light: "rain", crowd: "debate",
    onetake: { carry: "Hartono tetap di frame; kamera push-in ke wajahnya saat mengaku",
      inFrame: "Wajah Hartono mengaku + daun beterbangan (angin, bukan dibuang)",
      concept: "Push-in ke pengakuan; angin yang menerbangkan, bukan tangan" } },
  { n: 5, a: 817, b: 1098, light: "rain", crowd: "debate",
    onetake: { carry: "Hartono tetap di frame; kamera pull-back ke two-shot Tommy vs Raka",
      inFrame: "Tommy menantang, Raka membela sebagian, Hartono mengepal tangan berjanji",
      concept: "Adu argumen bergerak; janji Hartono = titik balik cerita" } },
  { n: 6, a: 1106, b: 1324, light: "rain", crowd: "pull",
    onetake: { carry: "Ketiganya tetap di frame; kamera tracking ke got — ember + sikat masuk frame",
      inFrame: "Tangan + sikat menggosok + ember menyendok + lumpur menumpuk di tepi got",
      concept: "Montage kerja bersama; kamera ikut bekerja" } },
  { n: 7, a: 1331, b: 1581, light: "morning", crowd: "pull",
    onetake: { carry: "Got + grate tetap di frame; Hartono mengangkat grate terakhir",
      inFrame: "Grate terangkat + air mengalir deras + Raka menunjuk aliran",
      concept: "Push-in ke momen terpenting: air mengalir lagi" } },
  { n: 8, a: 1588, b: 1874, light: "morning", crowd: "banner",
    onetake: { carry: "Got + air mengalir tetap di frame; kamera crane naik, matahari pagi masuk, spanduk baru masuk frame",
      inFrame: "Spanduk baru UTUH 'KEEP OUR DRAIN CLEAN' + trio tersenyum + warga",
      concept: "Crane + push-in = penutup hangat; spanduk baru = callback visual Part 1" } },
];
export const XFADE: Record<number, number> = {};
export const shotAt = (f: number): number => {
  for (let i = SHOTS.length - 1; i >= 0; i--) if (f >= SHOTS[i].a) return SHOTS[i].n;
  return 1;
};
export const lightAt = (f: number): "rain" | "morning" => (f < 1331 ? "rain" : "morning");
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
export const CAMERA_CONCEPT = "Satu kamera terus mengikuti spanduk — dari tangan Raka yang memegangnya, ke wajah Hartono yang mengakuinya, ke got yang dibersihkan bertiga, kembali ke spanduk baru yang dipaku di atas got.";

// ---------------- camera (Onetake: satu kamera terus per scene, carry tiap batas) ----------------
// Kurva (t80): follow sineInOut, whip expoInOut, snap expoOut t80 0,23, settle spring.
// Chase 0,1 dtk (lookAhead 0,1 di tracking/orbit). Satu rest benar f1812-1842.
// Posisi kamera di bawah ini DIHITUNG dari sumbu pandang (pelajaran Part 1:
// half-FOV horizontal 9:16 cuma ~13 derajat — karakter di luar ±1,1 m dari
// sumbu di jarak 5 m jatuh di luar frame; tiap trio dicek sudut horizontalnya).
export const S1_HIGH = (u: number) => ({
  pos: [-2, 8, 7] as V3, look: [0, 0, 0] as V3, fov: 50,
});
export const S1_CU = lowAngle([0, 0, 0], 3.5, 1.0, { azDeg: 0, lookY: 0.95, fov: 38, creep: 0.12 });
// S2: target TENGAH antara Raka (1,5) dan Hartono yang tiba (0) — keduanya
// dalam frame (Raka +5,6 derajat, Hartono -6 derajat dari sumbu di akhir shot).
export const S2_CAM = pushIn3d([0.8, 0, 0.3], 6, 5, 4.93, { azDeg: -35, elevDeg: 12, lookY: 1.2, fov: 50 });
// S3: orbit 20 derajat mengelilingi trio (radius 5, fov 45 — trio ±0,9 m =
// ±7,7 derajat dari sumbu, aman di dalam frame).
export const S3_CAM = orbit3d([0, 0, 0.5], 5, 1.8, 20, 7.4, { startAzDeg: 35, lookY: 1.0, fov: 45 });
// S4: CU Hartono dulu (dist 3, Raka ~70% frame), lalu pull-back pelan ke
// medium (dist 4,5) — reveal daun beterbangan (angin merobek spanduk).
export const S4_CAM = pushIn3d([0, 0, 0.7], 3, 4.5, 10.73, { azDeg: 0, elevDeg: 8, lookY: 1.0, fov: 40 });
// S5: medium two-shot, tracking kecil mengikuti Raka (push-in 5,5 -> 4,5).
export const S5_CAM = pushIn3d([0, 0, 1.0], 5.5, 4.5, 9.37, { azDeg: -35, elevDeg: 10, lookY: 1.0, fov: 45 });
// S6: tracking side menyusuri got (x -1,5 -> 2,5 = Hartono -> Tommy -> Raka,
// 3 beat montage); kamera sisi UTARA (z -3,6) — pohon (3,-3,2) DIPINDAH ke
// (6,-3,2) supaya tidak di jalur kamera (pelajaran Part 1: pohon di jalur
// tracking = pindah).
export const S6_CAM = trackingSide(
  (t: number) => { return [-1.5 + t * (4 / 7.27), 0, 2.4] as V3; },
  0.55, 7.27, { dir: "x", sideDist: 6, side: "left", eyeH: 2.2, lookY: 0.9, fov: 50, lookAhead: 0.1 },
);
// S7: low push-in az 160 (kamera utara, menatap selatan ke got) — Raka
// [1,8] +11,8 derajat, Tommy [3,6] -8,9 derajat dari sumbu (aman).
export const S7_CAM = pushIn3d([2.6, 0.8, 2.6], 5.5, 4.5, 8.33, { azDeg: 160, elevDeg: 8, lookY: 1.0, fov: 45 });
// S8: wide high -> slow push-in ke spanduk baru (az -135, elev 25, dist
// 12 -> 8). Kamera TINGGI (y 7,1 -> 5,4, di atas atap beranda y 2,6 —
// pelajaran Part 1: dist CAP 6 hanya berlaku untuk kamera RENDAH; crane
// tinggi ini melihat dari atas atap, garis pandang tidak menggores atap).
// Push-in selesai f1812, lalu DIAM TOTAL f1812-1842 (rest benar).
export const S8_PUSH = pushIn3d([0.5, 0.8, 3.0], 12, 8, 7.47, { azDeg: -135, elevDeg: 25, lookY: 1.2, fov: 50 });
export const S1_CAM = toCamFn((u: number) => {
  // HOOK-FIRST (gate still f50 Part 1: fly-down lama bikin Raka cuma 20%
  // frame di f50 — hook gagal). CU besar f0-25 (Raka ~64%, spanduk di tangan
  // terbaca dalam 1 dtk), lalu crane naik + mundur ke wide f25-95 (reveal
  // gang; Hartono mulai berjalan dari beranda f25, terlihat sejak S2). Raka tetap di frame (carry).
  const g = smooth((u * 95 - 25) / 70);
  const c = S1_CU(u); const h = S1_HIGH(u);
  return {
    pos: [c.pos[0] + (h.pos[0] - c.pos[0]) * g, c.pos[1] + (h.pos[1] - c.pos[1]) * g, c.pos[2] + (h.pos[2] - c.pos[2]) * g] as V3,
    look: [c.look[0] + (h.look[0] - c.look[0]) * g, c.look[1] + (h.look[1] - c.look[1]) * g, c.look[2] + (h.look[2] - c.look[2]) * g] as V3,
    fov: c.fov + (h.fov - c.fov) * g,
  };
}, 0, 95);
export const S8_CAM = toCamFn((u: number) => S8_PUSH(Math.min(1, (u * 286) / 224)), 1588, 286);
export const CAMS: { a: number; b: number; cam: (f: number) => { pos: V3; look: V3; fov: number } }[] = [
  { a: 0, b: 95, cam: S1_CAM },
  { a: 102, b: 250, cam: toCamFn(S2_CAM, 102, 148) },
  { a: 258, b: 480, cam: toCamFn(S3_CAM, 258, 222) },
  { a: 488, b: 810, cam: toCamFn(S4_CAM, 488, 322) },
  { a: 817, b: 1098, cam: toCamFn(S5_CAM, 817, 281) },
  { a: 1106, b: 1324, cam: toCamFn(S6_CAM, 1106, 218) },
  { a: 1331, b: 1581, cam: toCamFn(S7_CAM, 1331, 250) },
  { a: 1588, b: 1874, cam: S8_CAM },
];
export const camAt = (f: number): { pos: V3; look: V3; fov: number } => {
  for (const c of CAMS) if (f >= c.a && f <= c.b) return c.cam(f);
  // di sela shot (gap 7-8 f): tahan kamera shot sebelumnya
  for (let i = CAMS.length - 1; i >= 0; i--) if (f > CAMS[i].b) return CAMS[i].cam(CAMS[i].b);
  return CAMS[0].cam(0);
};
export const keyEnd = (f: number): { pos: V3; look: V3; fov: number } => camAt(f);
export const SHAKES: Record<number, number> = {};
export const ANGLE_PLAN: { shot: number; angle: string; move: string; curve: string; target: V3; start: V3; end: V3; fov: number; inFrame: string; carry: string; concept: string }[] = [
  { shot: 1, angle: "low", move: "close-up + crane-up reveal", curve: "smootherstep, hold CU f0-25 lalu glide", target: [0, 0.95, 0], start: [0, 1.0, 3.5], end: [-2, 8, 7], fov: 38, inFrame: "Raka close-up 64% di f0 (hook) + spanduk berlumpur, lalu gang + Hartono di latar", carry: "Raka + spanduk berlumpur — bukti di tangan sejak frame pertama", concept: "Wajah dulu, bukti di tangan: spanduknya Hartono, tak terbantahkan" },
  { shot: 2, angle: "low", move: "push-in (dolly) sepanjang gang", curve: "smootherstep", target: [0.8, 1.2, 0.3], start: [-2.57, 2.45, 5.11], end: [-2.01, 2.24, 4.3], fov: 50, inFrame: "Raka menggoyang spanduk + Hartono berjalan mendekat di latar", carry: "Spanduk tetap di tangan Raka; Hartono masuk dari latar (beranda)", concept: "Lumpur jatuh, kata-kata terbaca — dan pemiliknya datang sendiri" },
  { shot: 3, angle: "eye", move: "orbit 20°", curve: "sineInOut + lookAhead 0,1 dtk (chase)", target: [0, 1.0, 0.5], start: [2.87, 1.8, 4.6], end: [4.1, 1.8, 3.37], fov: 45, inFrame: "Tiga wajah terbaca: Hartono gugup, Tommy menuduh, Raka menengahi", carry: "Hartono tiba di tengah trio; spanduk tetap di tangan Raka", concept: "Orbit mengelilingi debat — ketegangan dari tiga arah" },
  { shot: 4, angle: "eye", move: "close-up + pull-back (reveal angin)", curve: "smootherstep", target: [0, 1.0, 0.7], start: [0, 1.42, 3.67], end: [0, 1.63, 5.16], fov: 40, inFrame: "Wajah Hartono mengaku + daun beterbangan (angin, bukan dibuang)", carry: "Hartono tetap di frame; kamera push-in ke wajahnya saat mengaku", concept: "Push-in ke pengakuan; angin yang menerbangkan, bukan tangan" },
  { shot: 5, angle: "eye", move: "push-in + tracking kecil mengikuti Raka", curve: "smootherstep", target: [0, 1.0, 1.0], start: [-3.11, 1.96, 5.44], end: [-2.54, 1.78, 4.64], fov: 45, inFrame: "Tommy menantang, Raka membela sebagian, Hartono mengepal tangan berjanji", carry: "Hartono tetap di frame; kamera pull-back ke two-shot Tommy vs Raka", concept: "Adu argumen bergerak; janji Hartono = titik balik cerita" },
  { shot: 6, angle: "eye", move: "tracking side + montage 3 beat", curve: "sineInOut + lookAhead 0,1 dtk (chase)", target: [0.5, 0.9, 2.4], start: [-1.5, 2.2, -3.6], end: [2.5, 2.2, -3.6], fov: 50, inFrame: "Tangan + sikat menggosok + ember menyendok + lumpur menumpuk di tepi got", carry: "Ketiganya tetap di frame; kamera tracking ke got — ember + sikat masuk frame", concept: "Montage kerja bersama; kamera ikut bekerja" },
  { shot: 7, angle: "low", move: "low push-in + crane naik sedikit", curve: "smootherstep", target: [2.6, 1.8, 2.6], start: [4.46, 2.57, -2.51], end: [4.12, 2.43, -1.59], fov: 45, inFrame: "Grate terangkat + air mengalir deras + Raka menunjuk aliran", carry: "Got + grate tetap di frame; Hartono mengangkat grate terakhir", concept: "Push-in ke momen terpenting: air mengalir lagi" },
  { shot: 8, angle: "high", move: "wide high -> slow push-in + REST DIAM f1812-1842", curve: "smootherstep + hold (rest ≥1 dtk)", target: [0.5, 2.0, 3.0], start: [-7.19, 7.07, -4.69], end: [-4.62, 5.38, -2.12], fov: 50, inFrame: "Spanduk baru UTUH 'KEEP OUR DRAIN CLEAN' + trio tersenyum + warga", carry: "Got + air mengalir tetap di frame; kamera crane naik, matahari pagi masuk, spanduk baru masuk frame", concept: "Crane + push-in = penutup hangat; spanduk baru = callback visual Part 1" },
];
export const BEATS: Beat[] = [
  { id: 1, kind: "hook" }, { id: 2, kind: "establishing" }, { id: 3, kind: "emosi" },
  { id: 4, kind: "emosi" }, { id: 5, kind: "emosi" }, { id: 6, kind: "aksi" },
  { id: 7, kind: "klimaks" }, { id: 8, kind: "penutup" },
];
export const ANGLE_PLAN_AUTO = anglePlan(BEATS);
