// Town Built Around a Button — Video 106 (True Toon Tales, Ricks Clips #138)
// 1080x1920, 30 fps, TOTAL 2063 frame (68,78 dtk — dari audio / segments.json).
// REVISI RETENSI v2 (9 Des 2026): fakta goresan pindah ke S2, setting pindah ke S4.
// Batas scene AKTUAL dari voice-en/segments.json v2 (15 segmen):
//   S1 0.00-4.60 | S2 4.85-9.42 | S3 9.67-19.48 | S4 19.73-33.45
//   S5 33.70-39.65 | S6 39.90-43.44 | S7 43.69-49.86 | S8 50.11-52.45
//   S9a 52.70-56.87 | S9b 57.02-64.26 | S9c 64.41-68.78.
// "forty-seven" 7,36 dtk (f221) + "scratches" 8,10 dtk (f243) — DALAM jendela 5-8 dtk.
// Dialog windows (segments.json): RAKA S3 f290-382 + f496-584, S4 f847-879;
// TOMMY S3 f387-491, S4 f883-1003. MOM tidak punya voice sendiri (ucapannya
// lewat narasi Miles) — lip-sync ibu diaktifkan selama kutipan S9a f1581-1706
// (ada voice = ada lip-sync). Lip-sync 4,2 Hz untuk SEMUA dialog.
// DUO WAJIB (Kondo 7 Des ~22:22 WIB): TOMMY + RAKA berdua di setiap video.
// RAKA = pemeran utama (lead visual, kamera mengikutinya); TOMMY = sahabat
// yang meragukan + menantang lewat taruhan. Nama keduanya diucapkan.
// DEBAT 2 putaran (S3 + S4): Raka menyatakan fakta -> Tommy meragukan /
// menantang (taruhan $5) -> bukti memutuskan (goresan 48, S8).
// KOSTUM CERITA: RAKA = kaus teal + celana abu (identitas channel — lihat
// toon-raka); TOMMY = fedora + jaket lapangan olive + syal rust (identitas v3).
// IBU RAKA = PARENT outfit (jaket ungu #7b5ac9, rambut cokelat — toon-hartono
// PARENT, tanpa kumis). PENJAGA = seragam hijau RIFLEMAN (toon-tommy) +
// tombak 3D. KERUMUNAN = kartu stickman 2.98D (BUKAN figur 3D).
// KARAKTER 2.98D TETAP (Kondo 8 Des ~02:40 WIB): kartu 2D di dunia 3D.
// DUNIA: kota melingkar di sekitar tombol — alun-alun bundar (foto 06),
// 10 rumah bata beratap oranye menghadap pusat (foto 03), tembok bata tinggi
// mengelilingi kota, podium batu + alas kayu + kubah kaca cloche (foto 05) +
// tombol pearl raksasa Ø1,2 m, 4 lubang tembus (foto 01 + 04), patung pendiri
// batu, 2 penjaga, kerumunan melingkar, sungai + kerang mussel + tumpukan
// kancing pearl + jalan bata Muscatine di cutaway S9b (foto 01/02/03).
// S7 payoff: rumah + tembok + pohon HILANG (townVisibleAt) — lapangan kosong.
// S9a/c: kota kembali (dibangun ulang — "We build our town right, this time").
// CAHAYA: siang hangat terang (S1–S4, "day"), malam biru + glow oranye di
// balik tembok (S5–S6, "night" — preset malam DITERANGKAN di lights.ts supaya
// lonjakan luminance vs siang <40), pagi keemasan pucat (S7–S9, "golden").
// FOV: wide 50 / medium 45-50 / close-up 35-40.
import {
  lowAngle, pushIn3d, orbit3d, craneUp, toCamFn,
  anglePlan,
} from "./camera3d";
import type { Beat, AngleChoice } from "./camera3d";

export const FPS = 30;
export const TOTAL = 2063; // 68,78 dtk x 30 fps (68,784*30 = 2063,52 -> 2063)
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
    name: "Raka (pemeran utama)", body: "#2a9d8f", legs: "#6a6f75", shoes: "#1a1a1a",
    skin: "#FFE0BD", hat: "quiff", hatColor: "#241a12", hair: "#241a12",
    brow: "#241a12", browThick: 0.04, buttons: "#8a8f96", scale: 0.97,
  },
  tommy: {
    name: "Tommy (sahabat)", body: "#9c8a58", legs: "#4a4238", shoes: "#3B2F2F",
    skin: "#FFE0BD", hat: "fedora", hatColor: "#6B6046",
    brow: "#17121a", browThick: 0.04, buttons: "#B08D3E", pocket: "#f2e8d5", scale: 1.0,
  },
  mom: {
    name: "Ibu Raka", body: "#7b5ac9", legs: "#3b3f52", shoes: "#5a3b2a",
    skin: "#f2c69c", hat: "hair", hatColor: "#5a3b2a", hair: "#5a3b2a",
    brow: "#241a12", browThick: 0.03, scale: 1.0,
  },
  guard: {
    name: "Penjaga (seragam)", body: "#357650", legs: "#3d4440", shoes: "#17121a",
    skin: "#FFE0BD", hat: "cap", hatColor: "#357650",
    brow: "#17121a", browThick: 0.04, scale: 1.0,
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
  1: [
    // FIX QA still f15/f60: Raka x0 + Tommy x1,1 terpotong SETENGAH di tepi
    // kiri/kanan (half-width frame di dist 3,2 hanya 0,65 m). Duo dirapatkan
    // (x 0,2 / 0,9, offset ±0,35 dari sumbu kamera) + dist 3,2->3,8 supaya
    // keduanya UTUH di frame, tinggi ~60%.
    { who: "raka", action: "hook", pos: [0.2, 0, 2.6], rotY: 0 },
    { who: "tommy", action: "idle", pos: [0.9, 0, 3.0], rotY: -0.3 },
  ],
  2: [
    { who: "raka", action: "point", pos: [2.2, 0, 1.6], rotY: -0.4 },
    { who: "tommy", action: "idle", pos: [3.4, 0, 2.6], rotY: -0.3 },
  ],
  3: [
    { who: "raka", action: "point", pos: [1.2, 0, 2.4], rotY: -0.2 },
    { who: "tommy", action: "cross", pos: [2.4, 0, 2.7], rotY: 0.3 },
  ],
  4: [
    { who: "raka", action: "point", pos: [0, 0, 2.6], rotY: -0.3 },
    { who: "tommy", action: "cross", pos: [-1.6, 0, 2.9], rotY: 0.3 },
  ],
  5: [
    { who: "raka", action: "sneak", pos: [0.9, 0, 1.5], rotY: 0 },
  ],
  6: [
    { who: "raka", action: "walkhome", pos: [-4.5, 0, 6.5], rotY: 0 },
  ],
  7: [
    { who: "raka", action: "sit", pos: [3.0, 0, 5.0], rotY: 0.3 },
    { who: "tommy", action: "shock", pos: [-3.2, 0, 3.8], rotY: -0.3 },
  ],
  8: [
    // FIX QA still f1470: Raka di (1,1, 1,7) + ECU dist 1,8 = Raka TIDAK
    // ADA di frame (hanya tombol macro) + goresan ke-48 tidak terlihat.
    // Raka dirapatkan ke (0,4, 0,9) — selatan tombol, menunjuk ke arahnya.
    { who: "raka", action: "point", pos: [0.4, 0, 0.9], rotY: 0 },
  ],
  9: [
    { who: "raka", action: "idle", pos: [0.6, 0, 2.4], rotY: 0 },
    { who: "mom", action: "step", pos: [1.4, 0, 2.9], rotY: -0.2 },
    { who: "tommy", action: "idle", pos: [2.2, 0, 3.2], rotY: -0.3 },
  ],
  10: [{ who: "raka", action: "idle", pos: [0, 0, 2.6], rotY: 0 }],
  11: [
    { who: "raka", action: "wave", pos: [0, 0, 2.6], rotY: 0 },
    { who: "tommy", action: "wave", pos: [1.9, 0, 3.1], rotY: -0.3 },
    { who: "mom", action: "idle", pos: [3.0, 0, 4.0], rotY: -0.3 },
  ],
};
/** cast shot ini, sudah divalidasi ke registri (throw bila id tidak dikenal). */
export const castFor = (id: number): (CastMember & { pos: V3; rotY: number })[] =>
  (CAST[id] ?? []).map((m, i) => {
    charDef(m.who);
    const slot = SLOTS[i % SLOTS.length];
    return { ...m, pos: m.pos ?? slot.pos, rotY: m.rotY ?? slot.rotY };
  });

// ---------------- world layout (metres, y=0 tanah/alun-alun) ----------------
// Alun-alun bundar r 7 (pusat = podium tombol) | 10 rumah bata r 15 menghadap
// pusat | tembok bata r 21, tinggi 6,5 m | patung pendiri (-3,2, 2,0) |
// penjaga di (-1,7, 0,9) + (1,7, 0,9) | kerumunan melingkar r 5 (S7/S9) |
// cutaway Muscatine di (34, 0, 0) — sungai + kerang + tumpukan kancing + jalan bata.
export const PODIUM: V3 = [0, 0, 0];
export const BUTTON_R = 0.6; // tombol pearl raksasa Ø1,2 m
export const BUTTON_Y = 1.15; // permukaan atas tombol
export const WALL_R = 21;
export const WALL_H = 6.5;
export const STATUE_POS: V3 = [-3.2, 0, 2.0];
export const GUARD_POS: [V3, V3] = [[-1.7, 0, 0.9], [1.7, 0, 0.9]];
export const CUTAWAY: V3 = [34, 0, 0];
export const CROWD_RING: [number, number][] = [
  [5, 0], [4.3, 2.5], [2.5, 4.3], [0, 5], [-2.5, 4.3], [-4.3, 2.5],
  [-5, 0], [-4.3, -2.5], [-2.5, -4.3], [0, -5], [2.5, -4.3], [4.3, -2.5],
];
export const CROWD_N = 12; export const DECK_CREW_N = 12; export const PIER_CREW_N = 5;
export const DECK_CREW: [number, number][] = CROWD_RING;
export const PIER_CREW: [number, number][] = CROWD_RING.slice(0, 5);
export const CROWD: [number, number][] = CROWD_RING;
// compat names (world.ts/cast.ts pola pabrik)
export const CAMP: [number, number] = [0, 2.6];
export const TABLE_POS: [number, number] = [0, 0];
export const GATE_X = -21; export const FLAG_X = 21; export const FLAG_Z = 0;
export const SIGN_X = -21; export const ARSENAL_X = 21;

// ---------------- story beats (frames at 30 fps, from segments.json) ----------------
export const RAKA_S3A_W = 290;  // S3 Raka-1 "I counted them myself..." mulai (v2)
export const RAKA_S3A_END = 382;
export const TOMMY_S3_W = 387;  // S3 Tommy "Old glass gets scratched..." mulai
export const TOMMY_S3_END = 491;
export const RAKA_S3B_W = 496;  // S3 Raka-2 "Same eyes. Same smile..." mulai
export const RAKA_S3B_END = 584;
export const RAKA_S4_W = 847;   // S4 Raka "Deal. Five dollars." mulai
export const RAKA_S4_END = 879;
export const TOMMY_S4_W = 883;  // S4 Tommy "Five bucks says you chicken out..." mulai
export const TOMMY_S4_END = 1003;
export const PRESS_F = 1101;    // kata "pressed" (36,70 dtk) — jari menekan tombol
export const UNLUCKILY_F = 1237;// kata "Unluckily" (41,26 dtk) — musik BERHENTI 0,4 dtk sebelumnya
export const MOM_QUOTE_W = 1581;// kutipan ibu S9a mulai (narasi Miles, lip-sync ibu)
export const MOM_QUOTE_END = 1706;
export const SUBSCRIBE = 2025;  // "Subscribe," (67,50 dtk)
export const SHARE_LAST = 2056; // "us." — kata terakhir (68,56 dtk)
// compat aliases
export const RAKA_W1 = 0; export const RAKA_W1_END = 137;
export const SILENT_W = 0; export const FRITZ_W = TOMMY_S3_W; export const FRITZ_END = TOMMY_S3_END;
export const TOMMY_S3_END_ALIAS = TOMMY_S3_END;
export const RAKA1_W = RAKA_S3A_W; export const RAKA1_END = RAKA_S3A_END;
export const TOMMY_S8_W = TOMMY_S4_W; export const TOMMY_S8_END = TOMMY_S4_END;
export const RAKA2_W = RAKA_S3B_W; export const RAKA2_END = RAKA_S3B_END;
export const CTA = SUBSCRIBE; export const TODAY = SHARE_LAST; export const DAY_LAST = SHARE_LAST;

// ---------------- animated world state ----------------
export const FLASHES: number[] = [];
/** Tidak ada kilat di video ini — flash selalu 0 (tidak ada flash putih). */
export const flashAt = (_f: number): number => 0;
export const flashU = flashAt;
export const fogAt = (_f: number): number => 0;
export const gateOpenAt = (_f: number): number => 0;
export const flagDropAt = (_f: number): number => 0;
export const rainAt = (_f: number): number => 0; // tidak ada hujan — kota cerah
export const candleAt = (f: number): number => 0.85 + 0.15 * Math.sin(f * 0.35) + 0.05 * Math.sin(f * 1.3);
export const fireAt = candleAt;
export const furnaceAt = candleAt;
export const emberAt = candleAt;
export const snowAt = (_f: number): number => 0;
export const smokeAt = (_f: number): number => 0;
export const steamAt = (_f: number): number => 0;
export const shovelAt = (f: number, start: number): number => ((f - start) % 40) / 40;
/** Glow oranye di balik tembok (sumber cahaya volumetrik lembut, bukan flash):
 *  S4 disebut (0,15) -> S5 malam (0,5) -> S6 "brighter than ever" (1,0) ->
 *  pagi S7+ hilang (0). S2/S3 hanya ambient 0,1 (v2: glow disebut di S4). */
export const glowAt = (f: number): number => {
  if (f < 145) return 0;
  if (f < 591) return 0.1;
  if (f < 1011) return 0.15;
  if (f < 1197) return 0.5;
  if (f < 1310) return 1.0;
  return 0;
};
/** Kaca cloche: 0 tertutup (duduk di alas) -> 1 terangkat penuh (di tangan Raka).
 *  Raka mengangkat kaca f1069-1099 (saat REST, sebelum tekan f1101), lalu kaca
 *  kembali menutup f1149-1189 (Raka pergi, kaca sudah di tempatnya lagi di S6+).
 *  Di S7/S8/S9 kaca tetap tertutup (0). */
export const glassAt = (f: number): number => {
  if (f < 1069) return 0;
  if (f < 1099) return smooth((f - 1069) / 30);
  if (f < 1149) return 1;
  if (f < 1189) return 1 - smooth((f - 1149) / 40);
  return 0;
};
/** Tombol ditekan: turun 0,05 m saat jari menyentuh (f1101), kembali naik
 *  f1101-1114 (spring). */
export const pressAt = (f: number): number => {
  if (f < PRESS_F) return 0;
  if (f < PRESS_F + 3) return smooth((f - PRESS_F) / 3);
  if (f < PRESS_F + 16) return 1 - smooth((f - PRESS_F - 3) / 13);
  return 0;
};
/** Goresan ke-48: TIDAK ADA sebelum S8, muncul berkilau sejak f1503 (S8). */
export const scratch48At = (f: number): number => (f >= 1503 ? 1 : 0);
/** Kota HILANG di S7–S8 (payoff: rumah + tembok + pohon lenyap, lapangan
 *  kosong) — kembali di S9a (dibangun ulang). Alun-alun + podium + tombol +
 *  kaca TETAP ada (tombol adalah pusatnya). */
export const townVisibleAt = (f: number): boolean => !(f >= 1310 && f < 1581);
/** Lip-sync 4,2 Hz: 0 saat tidak bicara; 0..1 mulut terbuka saat dialog. */
const TALK_WINDOWS_RAKA: [number, number][] = [
  [RAKA_S3A_W, RAKA_S3A_END], [RAKA_S3B_W, RAKA_S3B_END], [RAKA_S4_W, RAKA_S4_END],
];
const TALK_WINDOWS_TOMMY: [number, number][] = [
  [TOMMY_S3_W, TOMMY_S3_END], [TOMMY_S4_W, TOMMY_S4_END],
];
const TALK_WINDOWS_MOM: [number, number][] = [
  [MOM_QUOTE_W, MOM_QUOTE_END],
];
export const talkAt = (f: number): number => {
  const talking = [...TALK_WINDOWS_RAKA, ...TALK_WINDOWS_TOMMY, ...TALK_WINDOWS_MOM].some(([a, b]) => f >= a && f < b);
  if (!talking) return 0;
  return 0.35 + 0.65 * Math.abs(Math.sin(Math.PI * 4.2 * (f / FPS)));
};
export const rakaTalking = (f: number): boolean => TALK_WINDOWS_RAKA.some(([a, b]) => f >= a && f < b);
export const tommyTalking = (f: number): boolean => TALK_WINDOWS_TOMMY.some(([a, b]) => f >= a && f < b);
export const momTalking = (f: number): boolean => TALK_WINDOWS_MOM.some(([a, b]) => f >= a && f < b);
/** plain fade-out (S9c tail f2031-2063). */
export const fadeAt = (f: number): number => {
  if (f < 2031) return 0;
  if (f >= TOTAL) return 1;
  return smooth((f - 2031) / 32);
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
/** Raka: S1 hook | S2 menunjuk kaca | S3 debat | S4 taruhan | S5 menyelinap
 *  (jalan pelan, BUKAN mundur — dari (4,5, 5,5) ke podium (0,9, 1,5), sampai
 *  f1064, lalu DIAM saat rest + tekan) | S6 jalan pulang (membelakangi kamera,
 *  jalan maju) | S7 duduk di rumput | S8 berdiri menghitung | S9a di depan
 *  ibu | S9c di depan tombol. */
const RAKA_KEYS: Key[] = [
  { f: 0, p: [0.2, 0, 2.6] }, { f: 137, p: [0.2, 0, 2.6] },
  { f: 145, p: [2.2, 0, 1.6] }, { f: 282, p: [2.2, 0, 1.6] },
  { f: 290, p: [1.2, 0, 2.4] }, { f: 584, p: [1.2, 0, 2.4] },
  { f: 591, p: [0, 0, 2.6] }, { f: 1003, p: [0, 0, 2.6] },
  { f: 1011, p: [4.5, 0, 5.5] }, { f: 1064, p: [0.9, 0, 1.5] }, { f: 1189, p: [0.9, 0, 1.5] },
  { f: 1197, p: [0.9, 0, 1.5] }, { f: 1303, p: [-4.5, 0, 6.5] },
  { f: 1310, p: [3.0, 0, 5.0] }, { f: 1495, p: [3.0, 0, 5.0] },
  // (v1 FIX QA still f1470: KEYS S8 disamakan dengan CAST[8] — dipertahankan.)
  { f: 1503, p: [0.4, 0, 0.9] }, { f: 1573, p: [0.4, 0, 0.9] },
  { f: 1581, p: [0.6, 0, 2.4] }, { f: 1706, p: [0.6, 0, 2.4] },
  { f: 1710, p: [0.6, 0, 2.4] }, { f: 1927, p: [0.6, 0, 2.4] },
  { f: 1932, p: [0, 0, 2.6] }, { f: 2063, p: [0, 0, 2.6] },
];
export const rakaAt = (f: number): V3 => lerpKeys(RAKA_KEYS)(f);
const TOMMY_KEYS: Key[] = [
  // FIX: S1 disamakan dengan CAST[1] (0,9 — bukan 1,1) supaya hook punya margin.
  { f: 0, p: [0.9, 0, 3.0] }, { f: 137, p: [0.9, 0, 3.0] },
  { f: 145, p: [3.4, 0, 2.6] }, { f: 282, p: [3.4, 0, 2.6] },
  { f: 290, p: [2.4, 0, 2.7] }, { f: 584, p: [2.4, 0, 2.7] },
  { f: 591, p: [-1.6, 0, 2.9] }, { f: 1003, p: [-1.6, 0, 2.9] },
  { f: 1011, p: [-1.6, 0, 2.9] }, { f: 1189, p: [-1.6, 0, 2.9] },
  { f: 1197, p: [-1.6, 0, 2.9] }, { f: 1303, p: [-1.6, 0, 2.9] },
  { f: 1310, p: [-3.2, 0, 3.8] }, { f: 1495, p: [-3.2, 0, 3.8] },
  { f: 1503, p: [-3.2, 0, 3.8] }, { f: 1573, p: [-3.2, 0, 3.8] },
  { f: 1581, p: [2.2, 0, 3.2] }, { f: 1706, p: [2.2, 0, 3.2] },
  { f: 1710, p: [2.2, 0, 3.2] }, { f: 1927, p: [2.2, 0, 3.2] },
  { f: 1932, p: [1.9, 0, 3.1] }, { f: 2063, p: [1.9, 0, 3.1] },
];
export const tommyAt = (f: number): V3 => lerpKeys(TOMMY_KEYS)(f);
/** Ibu Raka: di kerumunan sampai S9a, lalu melangkah keluar (jalan maju,
 *  balik badan dulu bila ganti arah — TIDAK jalan mundur) ke (1,4, 2,9). */
const MOM_KEYS: Key[] = [
  { f: 0, p: [4.2, 0, 3.0] },
  { f: 1581, p: [4.2, 0, 3.0] }, { f: 1649, p: [1.4, 0, 2.9] }, { f: 1927, p: [1.4, 0, 2.9] },
  { f: 1932, p: [3.0, 0, 4.0] }, { f: 2063, p: [3.0, 0, 4.0] },
];
export const momAt = (f: number): V3 => lerpKeys(MOM_KEYS)(f);
export const walkXAt = (f: number): number => rakaAt(f)[0];

// ---------------- expressions per shot ----------------
export const rakaExpr = (f: number): string =>
  f < 137 ? "neutral" : f < 282 ? "stern" : f < 584 ? "stern" : f < 1003 ? "grin"
  : f < 1189 ? "stern" : f < 1303 ? "neutral" : f < 1495 ? "shock" : f < 1573 ? "stern"
  : f < 1706 ? "neutral" : f < 1927 ? "neutral" : "grin";
export const tommyExpr = (f: number): string =>
  f < 137 ? "neutral" : f < 282 ? "neutral" : f < 584 ? "grin" : f < 1003 ? "grin"
  : f < 1189 ? "neutral" : f < 1303 ? "neutral" : f < 1495 ? "shock" : f < 1573 ? "shock"
  : f < 1706 ? "neutral" : f < 1927 ? "neutral" : "grin";
export const momExpr = (f: number): string => (f < 1706 ? "stern" : "neutral");
export const guardExpr = (_f: number): string => "stern";
export const hartonoExpr = momExpr; // compat: ibu memakai slot "hartono" di cast lama

// ---------------- camera shake / rest ----------------
/** Tidak ada kilat / benturan di video ini — shake selalu 0 (kamera halus). */
export const shakeAt = (_f: number): number => 0;
/** Onetake float envelope: 1 normal, smoothstep ke 0 dalam 12 f sebelum rest,
 *  0 selama rest (kamera DIAM TOTAL f1064-1099, 35 f = 1,17 dtk, sebelum tekan),
 *  lalu kembali ke 1 dalam 12 f sesudah rest. */
export const floatEnv = (f: number): number => {
  if (f >= REST.a && f <= REST.b) return 0;
  if (f >= REST.a - 12 && f < REST.a) {
    const u = (f - (REST.a - 12)) / 12;
    return 1 - (u * u * (3 - 2 * u));
  }
  if (f > REST.b && f < REST.b + 12) {
    const u = (f - REST.b) / 12;
    return u * u * (3 - 2 * u);
  }
  return 1;
};
/** Rest benar (Onetake): S5 kamera DIAM TOTAL f1064-1099 (35 f, 1,17 dtk)
 *  sebelum Raka menekan tombol (f1101) — ketegangan sebelum twist. */
export const REST = { a: 1064, b: 1099 };

// ---------------- SHOTS ----------------
export type ShotDef = {
  n: number; a: number; b: number; light: "day" | "golden" | "night" | "silver" | "rain";
  crowd?: "hook" | "street" | "porch" | "debate" | "map" | "wading" | "pull" | "storm" | "banner" | "stare";
  onetake?: { carry: string; inFrame: string; concept: string };
};
export const SHOTS: ShotDef[] = [
  { n: 1, a: 0, b: 137, light: "day", crowd: "hook",
    onetake: { carry: "Raka + Tommy besar di frame — tombol + kaca jadi latar tiap shot berikut",
      inFrame: "Raka + Tommy close-up 60-70%, tombol + kaca di tengah belakang, 3+ rumah melingkar",
      concept: "Kota melingkar dari udara, turun ke dua anak di depan tombol terlarang" } },
  { n: 2, a: 145, b: 282, light: "day", crowd: "street",
    onetake: { carry: "Goresan kaca (carrier visual); Raka menunjuk",
      inFrame: "Awal: kaca + tombol + 2 penjaga; akhir MACRO: dasar kubah + goresan 47 TERBACA saat \"forty-seven scratches\" (~8 dtk)",
      concept: "Orbit singkat lalu macro ke kaca: 47 goresan yang tak bisa dijelaskan" } },
  { n: 3, a: 290, b: 584, light: "day", crowd: "debate",
    onetake: { carry: "Goresan kaca + patung (carrier visual); Raka/Tommy tetap",
      inFrame: "Wajah Raka + Tommy bergantian di tengah; patung utuh di tepi kiri",
      concept: "Dua kepala beradu di depan kaca: yang satu menghitung, yang satu mengejek" } },
  { n: 4, a: 591, b: 1003, light: "day", crowd: "debate",
    onetake: { carry: "Uang $5 + Raka (carrier); arah kamera dipertahankan",
      inFrame: "Awal wide: tembok + glow di latar saat narasi setting; lalu Raka + Tommy di tengah lingkaran teman; uang $5 di tangan teman terbaca",
      concept: "Wide kota + tembok + glow, lalu lingkaran teman menutup taruhan" } },
  { n: 5, a: 1011, b: 1189, light: "night", crowd: "wading",
    onetake: { carry: "Tombol + tangan Raka (carrier); suara goresan samar",
      inFrame: "Tangan + tombol + 4 lubang terbaca; kaca terangkat tidak menutupi tombol",
      concept: "Malam, sepi, satu tangan terangkat: kaca naik, jari turun" } },
  { n: 6, a: 1197, b: 1303, light: "night", crowd: "street",
    onetake: { carry: "Glow (carrier); Raka berjalan",
      inFrame: "Raka utuh berjalan maju; glow + tembok di frame",
      concept: "Pulang dengan punggung ke kamera, glow di atas tembok makin terang" } },
  { n: 7, a: 1310, b: 1495, light: "golden", crowd: "pull",
    onetake: { carry: "Tombol + kerumunan melingkar (carrier)",
      inFrame: "Raka di rumput + kerumunan melingkar + tombol di tengah; TIDAK ada bangunan",
      concept: "Bangun di lapangan kosong: kota lenyap, hanya tombol yang tersisa" } },
  { n: 8, a: 1503, b: 1573, light: "golden", crowd: "banner",
    onetake: { carry: "Goresan + jari (carrier)",
      inFrame: "Jari + goresan terbaca; tombol blur lembut di belakang (DOF)",
      concept: "Satu goresan baru: hitungan yang mengubah segalanya" } },
  { n: 9, a: 1581, b: 1706, light: "golden", crowd: "stare",
    onetake: { carry: "Ibu + Raka (carrier)",
      inFrame: "Ibu + Raka utuh; kerumunan di belakang tidak menutupi",
      concept: "Ibu keluar dari kerumunan: peringatan yang diwariskan" } },
  { n: 10, a: 1710, b: 1927, light: "golden", crowd: "banner",
    onetake: { carry: "Tombol pearl (carrier, morph)",
      inFrame: "Kancing pearl 4-lubang terbaca; kerang + sungai; jalan bata Muscatine",
      concept: "Tombol membesar jadi dunia nyata: kancing, kerang, sungai, kota kancing" } },
  { n: 11, a: 1932, b: 2062, light: "golden", crowd: "stare",
    onetake: { carry: "Tombol (carrier akhir)",
      inFrame: "Raka + Tommy besar; tombol di tengah; kerumunan utuh",
      concept: "Kembali ke alun-alun: kota dibangun lagi, kali ini dengan benar" } },
];
export const XFADE: Record<number, number> = {};
export const shotAt = (f: number): number => {
  for (let i = SHOTS.length - 1; i >= 0; i--) if (f >= SHOTS[i].a) return SHOTS[i].n;
  return 1;
};
/** Cahaya per frame: siang (S1–S4) -> malam (S5–S6) -> pagi keemasan (S7–S9c).
 *  Malam DITERANGKAN (lights.ts "night" town: hemi 1,45 + langit biru pucat)
 *  supaya lonjakan luminance antar detik <40 (gate kecerahan rata). */
export const lightAt = (f: number): "day" | "golden" | "night" | "silver" | "rain" => {
  if (f < 1011) return "day";
  if (f < 1310) return "night";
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
export const CAMERA_CONCEPT = "Kamera mengorbit tombol terlarang seperti kota itu sendiri — tidak pernah lepas dari tombol, satu gerakan melingkar terus yang membawa penonton dari siang ke malam ke pagi yang kosong.";

// ---------------- camera (Onetake: satu kamera terus per scene, carry tiap batas) ----------------
// Kurva (t80): follow sineInOut, whip expoInOut, snap expoOut t80 0,23, settle spring.
// Chase 0,1 dtk (lookAhead 0,1 di tracking/orbit). Satu rest benar f1064-1099.
export const S1_HIGH = (u: number) => ({
  pos: [0, 14, 12] as V3, look: [0, 0, 0] as V3, fov: 50,
});
export const S1_CU = lowAngle([0.55, 0, 2.8], 3.8, 1.0, { azDeg: 0, lookY: 0.95, fov: 40, creep: 0.12 });
/** S2 v2 (REVISI RETENSI): orbit singkat 30° mengelilingi kaca (f145-180,
 *  tombol + penjaga terlihat) -> push-in MACRO ke dinding kubah kaca
 *  (f180-220, selesai 0,2 dtk SEBELUM kata "forty-seven" f221) -> TAHAN
 *  macro sampai f282. Goresan 47 (dekat dasar kubah) HARUS TERBACA di
 *  still f221/f243 — itu gerbang v2. Posisi macro: kamera di tenggara kubah,
 *  jarak ~2,2 m, menatap tengah pita goresan (y ~1,25) — goresan di dinding
 *  kubah memenuhi frame, dasar kubah + alas kayu di tepi bawah, BUKAN tombol
 *  putih (pelajaran still v2-f221: macro dari atas = tombol memenuhi frame,
 *  goresan putih-di-putih tidak terbaca). v2c (10 Des 2026): macro lebih
 *  dekat (2,2 m, dulu 2,9 m) + fov 34 (dulu 38) supaya goresan besar di
 *  frame dan tajuk pohon di sudut atas terpotong keluar frame. */
export const S2_CAM = (u: number) => {
  const f = 145 + u * (282 - 145);
  const orbU = smooth(Math.min((f - 145) / 35, 1));
  const az = (30 * orbU) * Math.PI / 180;
  const orbPos: V3 = [Math.sin(az) * 5.5, 2.2, Math.cos(az) * 5.5];
  const orbLook: V3 = [0, 1.0, 0];
  const pushU = smooth((f - 180) / 40);
  const macroPos: V3 = [1.45, 1.2, 1.75];
  const macroLook: V3 = [0, 1.25, 0.1];
  return {
    pos: [
      orbPos[0] + (macroPos[0] - orbPos[0]) * pushU,
      orbPos[1] + (macroPos[1] - orbPos[1]) * pushU,
      orbPos[2] + (macroPos[2] - orbPos[2]) * pushU,
    ] as V3,
    look: [
      orbLook[0] + (macroLook[0] - orbLook[0]) * pushU,
      orbLook[1] + (macroLook[1] - orbLook[1]) * pushU,
      orbLook[2] + (macroLook[2] - orbLook[2]) * pushU,
    ] as V3,
    fov: 45 + (34 - 45) * pushU,
  };
};
export const S3_CAM = pushIn3d([1.8, 0, 2.4], 6, 4.5, 9.8, { azDeg: 0, elevDeg: 8, lookY: 1.1, fov: 42 });
export const S4_CAM = orbit3d([0, 0, 2.6], 5, 2.0, 60, 13.73, { startAzDeg: -30, lookY: 1.0, fov: 45 }); // v2: durasi baru, geometri = v1 (orbit lebar 6,5 DICOBA di still v2-f704: Tommy makin ke tepi + glow tetap tidak terbaca — dikembalikan ke v1 yang lolos QA)
/** S5 custom: menyelinap mengikuti Raka (f1011-1064) -> REST DIAM f1064-1099 ->
 *  push-in ke tombol f1099-1189 (tekan f1101). Posisi rest = posisi akhir
 *  fase menyelinap, jadi tidak ada lompatan saat rest mulai/berakhir. */
export const S5_CAM = toCamFn((u: number) => {
  const f = 1011 + u * (1189 - 1011);
  const rak = rakaAt(Math.min(1064, Math.max(1011, Math.round(f))));
  // fase menyelinap: kamera di belakang-kanan Raka, mendekat ke podium
  const sneakU = smooth((f - 1011) / 53);
  const sneakPos: V3 = [
    rak[0] + 2.2 - 0.9 * sneakU, 1.9 - 0.2 * sneakU, rak[2] + 3.2 - 1.2 * sneakU,
  ];
  const sneakLook: V3 = [rak[0], 1.0, rak[2]];
  // rest: posisi TETAP (f1064-1099)
  const restPos: V3 = [0.9 + 2.2 - 0.9, 1.7, 1.5 + 3.2 - 1.2];
  const restLook: V3 = [0.9, 1.0, 1.5];
  // push-in ke tombol: dari rest ke close-up tombol
  const pushU = smooth((f - 1099) / 90);
  const pushPos: V3 = [
    restPos[0] + (0.6 - restPos[0]) * pushU,
    restPos[1] + (1.7 - restPos[1]) * pushU,
    restPos[2] + (2.4 - restPos[2]) * pushU,
  ];
  const pushLook: V3 = [0 + (0 - 0.9) * pushU, 1.0, 0 + (0 - 1.5) * pushU];
  if (f < 1064) return { pos: sneakPos, look: sneakLook, fov: 45 };
  if (f <= 1099) return { pos: restPos, look: restLook, fov: 45 };
  return { pos: pushPos, look: pushLook, fov: 42 };
}, 1011, 178);
/** S6 custom: tracking dari belakang Raka yang berjalan pulang, lalu tilt-up
 *  ke glow di balik tembok (glow JAUH lebih terang dari S2). */
export const S6_CAM = toCamFn((u: number) => {
  const f = 1197 + u * (1303 - 1197);
  const rak = rakaAt(Math.round(f));
  const walkU = smooth((f - 1197) / 106);
  // kamera di belakang Raka (timur laut), mengikuti; look naik ke glow di akhir
  const pos: V3 = [rak[0] + 2.0, 2.1, rak[2] - 2.2];
  const look: V3 = [
    rak[0] + (0 - rak[0]) * walkU * 0.7,
    1.0 + (7.5 - 1.0) * walkU,
    rak[2] + (-19 - rak[2]) * walkU * 0.7,
  ];
  return { pos, look, fov: 45 };
}, 1197, 106);
export const S7_CAM = craneUp([1.5, 0, 3.5], 0.8, 6, 6.17, { dist: 9, azDeg: 20, lookY: 1.0, fov: 48 });
export const S8_CAM = pushIn3d([0.2, 0.2, 0.45], 4.4, 3.2, 2.33, { azDeg: 90, elevDeg: 28, lookY: 1.1, fov: 42 });
export const S9A_CAM = pushIn3d([1.0, 0, 2.6], 6, 4, 4.17, { azDeg: 0, elevDeg: 6, lookY: 1.1, fov: 42 });
/** S9b custom (morphRect/zoomThrough): mulai tight di tombol raksasa, terbang
 *  cepat melewati tembok ke set cutaway Muscatine (34, 0, 0), lalu push-in
 *  pelan ke tumpukan kancing pearl. */
export const S9B_CAM = toCamFn((u: number) => {
  const f = 1710 + u * (1927 - 1710);
  // FIX QA still f1700: terbang 80f terlalu cepat + rendah (y 4,1) menatap
  // tanah — frame jadi bidang-bidang abstrak. Terbang 120f dengan busur
  // TINGGI (puncak ~9,9 m, di atas tembok 6,5 m) ke sisi UTARA set, lalu
  // push-in pelan ke tumpukan kancing dari sudut 3/4 atas (kerang + sungai
  // di depan, jalan + fasad Muscatine di belakang).
  const flyU = smooth((f - 1710) / 120); // terbang 120 f pertama
  const pushU = smooth((f - 1830) / 97); // push-in pelan sesudahnya
  const arcY = 4 * Math.sin(Math.PI * flyU); // busur di atas tembok
  const pos: V3 = [
    0.6 + (34 - 0.6) * flyU,
    1.7 + (9 - 1.7) * flyU + arcY - 3.5 * pushU,
    2.6 + (-9 - 2.6) * flyU + 3 * pushU,
  ];
  // FIX QA still f1700: look ikut lerp 0->34 membuat kamera menatap lurus
  // ke BAWAH di tengah terbang (atap rumah + tanah). Look TETAP di tujuan
  // (tumpukan kancing) selama terbang — set membesar di frame.
  const look: V3 = [34, 0.8, 1.5];
  return { pos, look, fov: 42 };
}, 1710, 217);
/** S9c custom: terbang kembali dari set cutaway ke alun-alun (f1932-1969),
 *  lalu pull-back pelan + crane-up kecil ke end frame tombol berkilau. */
export const S9C_CAM = toCamFn((u: number) => {
  const f = 1932 + u * (2063 - 1932);
  // FIX VERIFIKASI v1 (lonjakan luminance +60 di t=62, frame r-62.2):
  // start LAMA (34, 5,5, -6) berada DI BAWAH puncak tembok (6,5 m) —
  // garis pandang ke alun-alun menembus tembok, jadi ~1,2 dtk pertama S9c
  // hanya tembok bata datar memenuhi frame. Start BARU (34, 10,5, -6):
  // garis pandang melewati puncak tembok (y≈6,9 di bidang tembok).
  // Batas S9b->S9c adalah HARD CUT (gap f1859-1862), jadi lompatan posisi
  // 5 m di cut TIDAK terlihat penonton — yang terlihat adalah tembok.
  const flyU = smooth((f - 1932) / 70);
  const pullU = smooth((f - 2002) / 61);
  const arcY = 4 * Math.sin(Math.PI * flyU); // busur di atas tembok
  const pos: V3 = [
    34 + (0 - 34) * flyU,
    10.5 + (2.6 - 10.5) * flyU + arcY + (4.5 - 2.6) * pullU,
    -6 + (8.5 - -6) * flyU + (11 - 8.5) * pullU,
  ];
  // FIX QA still f1900: look ikut lerp 34->0 membuat kamera menatap lurus
  // ke BAWAH di tengah terbang pulang (atap rumah). Look TETAP di tujuan
  // (alun-alun/tombol) selama terbang — kota membesar di frame.
  const look: V3 = [0, 1.2, 1.5];
  return { pos, look, fov: 45 };
}, 1932, 131);
export const S1_CAM = toCamFn((u: number) => {
  // HOOK-FIRST (pola Drain): CU besar f0-45 (Raka+Tommy ~60-70%), lalu crane
  // naik + mundur ke aerial f45-137 (reveal kota melingkar, foto 06).
  // FIX QA still f60: glide lama mulai f25 — di f60 (2 dtk) karakter sudah
  // 25% frame (hook gagal). Hold CU sampai f45 supaya di 2 dtk karakter
  // masih ~55-60%.
  const g = smooth((u * 137 - 45) / 92);
  const c = S1_CU(u); const h = S1_HIGH(u);
  return {
    pos: [c.pos[0] + (h.pos[0] - c.pos[0]) * g, c.pos[1] + (h.pos[1] - c.pos[1]) * g, c.pos[2] + (h.pos[2] - c.pos[2]) * g] as V3,
    look: [c.look[0] + (h.look[0] - c.look[0]) * g, c.look[1] + (h.look[1] - c.look[1]) * g, c.look[2] + (h.look[2] - c.look[2]) * g] as V3,
    fov: c.fov + (h.fov - c.fov) * g,
  };
}, 0, 137);
export const CAMS: { a: number; b: number; cam: (f: number) => { pos: V3; look: V3; fov: number } }[] = [
  { a: 0, b: 137, cam: S1_CAM },
  { a: 145, b: 282, cam: toCamFn(S2_CAM, 145, 137) },
  { a: 290, b: 584, cam: toCamFn(S3_CAM, 290, 294) },
  { a: 591, b: 1003, cam: toCamFn(S4_CAM, 591, 412) },
  { a: 1011, b: 1189, cam: S5_CAM },
  { a: 1197, b: 1303, cam: S6_CAM },
  { a: 1310, b: 1495, cam: toCamFn(S7_CAM, 1310, 185) },
  { a: 1503, b: 1573, cam: toCamFn(S8_CAM, 1503, 70) },
  { a: 1581, b: 1706, cam: toCamFn(S9A_CAM, 1581, 125) },
  { a: 1710, b: 1927, cam: S9B_CAM },
  { a: 1932, b: 2062, cam: S9C_CAM },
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
  { shot: 1, angle: "low", move: "close-up + crane-up reveal", curve: "smootherstep, hold CU f0-45 lalu glide", target: [0, 0.95, 2.6], start: [0, 1.0, 6.1], end: [0, 14, 12], fov: 38, inFrame: "Raka + Tommy close-up 60-70% di f0 (hook), lalu kota melingkar dari udara", carry: "Raka + Tommy besar di frame — tombol + kaca jadi latar tiap shot berikut", concept: "Wajah dulu, dunia kemudian: kota melingkar di sekitar tombol" },
  { shot: 2, angle: "orbit + macro", move: "orbit 30° + push-in macro ke dasar kubah kaca", curve: "sineInOut, push-in t80 0,3, tahan macro", target: [0, 1.25, 0.1], start: [0, 2.2, 5.5], end: [1.45, 1.2, 1.75], fov: 34, inFrame: "Awal: kaca + tombol + 2 penjaga; akhir MACRO: goresan 47 TERBACA saat \"forty-seven scratches\" (~8 dtk)", carry: "Goresan kaca (carrier visual); Raka menunjuk", concept: "Orbit singkat lalu macro: 47 goresan yang tak bisa dijelaskan" },
  { shot: 3, angle: "three-quarter", move: "push-in pelan ke duo", curve: "sineInOut", target: [1.8, 1.1, 2.4], start: [1.8, 2.6, 8.4], end: [1.8, 2.0, 6.9], fov: 42, inFrame: "Wajah Raka + Tommy bergantian di tengah; patung utuh di tepi kiri", carry: "Goresan kaca + patung (carrier visual); Raka/Tommy tetap", concept: "Dua kepala beradu di depan kaca" },
  { shot: 4, angle: "orbit", move: "orbit setengah lingkaran mengelilingi teman", curve: "sineInOut + settle spring ζ 0,7", target: [0, 1.0, 2.6], start: [4.3, 2.0, 6.9], end: [-4.3, 2.0, 6.9], fov: 45, inFrame: "Awal wide: tembok + glow di latar saat narasi setting; lalu Raka + Tommy di tengah lingkaran; uang $5 terbaca", carry: "Uang $5 + Raka (carrier); arah kamera dipertahankan", concept: "Wide kota + tembok + glow, lalu lingkaran teman menutup taruhan" },
  { shot: 5, angle: "side-tracking", move: "tracking menyelinap + REST DIAM f1064-1099 + push-in tekan", curve: "creep pelan; rest NOL gerak; snap expoOut saat tekan", target: [0.9, 1.0, 1.5], start: [6.7, 1.9, 8.7], end: [0.6, 1.7, 2.4], fov: 45, inFrame: "Tangan + tombol + 4 lubang terbaca; kaca terangkat tidak menutupi tombol", carry: "Tombol + tangan Raka (carrier); suara goresan samar", concept: "Malam, sepi, satu tangan terangkat" },
  { shot: 6, angle: "side-tracking", move: "tracking dari belakang + tilt-up ke glow", curve: "sineInOut", target: [0, 1.0, 6.5], start: [2.9, 2.1, -0.7], end: [-2.5, 2.1, 4.3], fov: 45, inFrame: "Raka utuh berjalan maju; glow + tembok di frame", carry: "Glow (carrier); Raka berjalan", concept: "Pulang dengan punggung ke kamera, glow makin terang" },
  { shot: 7, angle: "crane", move: "crane-up dari rumput ke reveal lapangan kosong", curve: "cubicInOut + orbit sineInOut", target: [1.5, 1.0, 3.5], start: [8.8, 0.8, 11.9], end: [8.8, 6, 11.9], fov: 48, inFrame: "Raka di rumput + kerumunan melingkar + tombol di tengah; TIDAK ada bangunan", carry: "Tombol + kerumunan melingkar (carrier)", concept: "Bangun di lapangan kosong" },
  { shot: 8, angle: "push-in", move: "medium two-shot dari timur + push-in pelan (Raka menunjuk goresan ke-48)", curve: "sineInOut", target: [0.2, 1.1, 0.45], start: [4.6, 2.9, 0.45], end: [3.4, 2.5, 0.45], fov: 42, inFrame: "Raka menunjuk + goresan ke-48 berkilau di kaca; tombol di tengah", carry: "Goresan + jari (carrier)", concept: "Satu goresan baru" },
  { shot: 9, angle: "three-quarter", move: "push-in ke ibu + Raka", curve: "sineInOut", target: [1.0, 1.1, 2.6], start: [1.0, 2.2, 8.6], end: [1.0, 1.9, 6.6], fov: 42, inFrame: "Ibu + Raka utuh; kerumunan di belakang tidak menutupi", carry: "Ibu + Raka (carrier)", concept: "Dua kepala beradu di depan kaca" },
  { shot: 10, angle: "wide", move: "fly-over 120f + busur tinggi ke cutaway Muscatine + push-in", curve: "morphRect; zoomThrough log zoom", target: [34, 0.8, 2.5], start: [0.6, 1.7, 2.6], end: [34, 5.5, -6], fov: 42, inFrame: "Kancing pearl 4-lubang terbaca; kerang + sungai; jalan bata Muscatine", carry: "Tombol pearl (carrier, morph)", concept: "Tombol membesar jadi dunia nyata" },
  { shot: 11, angle: "crane", move: "fly-back 70f + busur + pull-back pelan + crane-up kecil", curve: "sineInOut + settle spring", target: [0, 1.2, 1.5], start: [34, 10.5, -6], end: [0, 4.5, 11], fov: 45, inFrame: "Raka + Tommy besar; tombol di tengah; kerumunan utuh", carry: "Tombol (carrier akhir)", concept: "Kota dibangun lagi, kali ini dengan benar" },
];
export const BEATS: Beat[] = [
  { id: 1, kind: "hook" }, { id: 2, kind: "establishing" }, { id: 3, kind: "emosi" },
  { id: 4, kind: "emosi" }, { id: 5, kind: "aksi" }, { id: 6, kind: "emosi" },
  { id: 7, kind: "klimaks" }, { id: 8, kind: "klimaks" }, { id: 9, kind: "emosi" },
  { id: 10, kind: "establishing" }, { id: 11, kind: "penutup" },
];
export const ANGLE_PLAN_AUTO = anglePlan(BEATS);
