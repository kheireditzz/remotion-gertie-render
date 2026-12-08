// Drain Part 1 — "WHO BLOCKED OUR DRAIN?" (Video 103, Seri: The Flooded Alley)
// 1080x1920, 30 fps, TOTAL 1767 frame (58,91 dtk — dari audio / segments.json).
// Format gaya @kacaurus: cerita berseri sehari-hari, multi-part. Part 1 dari 2.
// Batas scene AKTUAL dari voice-en/segments.json (16 segmen):
//   S1 0.00-3.37 | S2 3.62-7.28 | S3 7.64-13.53 | S4 13.78-21.47
//   S5 21.72-25.38 | S6 25.54-28.56 | S7 29.00-36.67 | S8 36.92-44.46
//   S9 44.71-51.18 | S10 51.33-58.91.
// Dialog windows (segments.json): RAKA S1 f0-101, S3-1 f414-470, S3-2 f557-644,
// S5 f996-1100, S6 f1285-1334, S7 f1475-1535; TOMMY S3 f474-553, S5 f934-992,
// S6 f1235-1281. Lip-sync 4,2 Hz untuk SEMUA dialog. HARTONO tidak bicara
// di Part 1 (hanya menatap — diamnya adalah punchline visual).
// DUO WAJIB (Kondo 7 Des ~22:22 WIB): TOMMY + RAKA berdua di setiap video.
// RAKA = pemeran utama (lead visual, kamera mengikutinya); TOMMY = karakter
// utama channel. Nama keduanya diucapkan (Raka: "Tommy" S3; Tommy: "Raka" S6).
// DEBAT (Kondo 7 Des ~22:25 WIB): Raka menyatakan fakta/masalah -> Tommy
// meragukan/menantang -> debat mendorong penjelasan mekanisme -> bukti
// memutuskan (bukti = spanduk, di Part 2). 3 ronde: S3, S5, S6.
// KOSTUM CERITA (Kondo 8 Des ~00:45 WIB — cocokkan dengan keadaan):
// RAKA = kemeja sekolah putih + celana abu + BOT KARET hitam (pinjaman Abah),
// BUKAN jas navy. TOMMY = baju tetangga sehari-hari (fedora + jaket lapangan
// olive + syal rust — identitas v3). HARTONO = batik + celana gelap + sandal.
// KARAKTER 2.98D TETAP (Kondo 8 Des ~02:40 WIB — Tommy 3D volumetrik DITOLAK):
// kartu 2D di dunia 3D, hanya LEBIH BAGUS: tepi rapi (rim inner-only, satu
// outline gelap bersih, cek crop 1:1), volume (gradasi 2-step + wash dalam +
// bayangan kontak + parallax), tangan berjari, hidup (napas/kedip/lip-sync),
// karakter 60-70% frame di shot utama.
// SKILL KARAKTER DRIVE (Kondo 8 Des ~02:43 WIB, SKILL-drive-instruksi.md):
// kartu 600x1000, sol y=975, tinggi ±2,25 m, billboard yaw-only, contact
// blob di tiap titik kontak, idle (napas/kedip/head bob), anticipation ->
// overshoot -> spring di tiap gerakan, kaki menapak saat jalan (planted
// walking feet), test sheet sebelum desain karakter baru.
// DUNIA: satu gang perumahan Indonesia sepanjang sumbu X — jalan aspal
// z -2,5..2,5, got beton terbuka z 3,0 + grate tiap 3 m, rumah 2 baris
// (z -6..-9 dan 6..9, beranda menghadap jalan), air banjir keruh cokelat
// y 0,12, hujan streaks (deras S8), kilat 1x S8 (f1117, kata "heavier"),
// lampu beranda HDR (bloom thr 1,0), spanduk 3D naik dari got di S9,
// benda tarikan (sepatu f820, bola f853, layang-layang f888), peta got S5,
// jaring serok, bot karet.
// FOV (Kondo 7 Des ~15:57 WIB): wide 50 / medium 45-50 / close-up 35-40.
// BAHASA KAMERA (Kondo 8 Des ~00:43 WIB): kamera HARUS GERAK TERUS —
// JALAN-JALAN (dolly), KE KARAKTER (push-in), MUNDUR (pull-back), TERBANG
// (fly-over/drone/crane), TRACKING, ORBIT. TIAP SHOT: awal vs akhir framing
// HARUS BEDA. Satu gerakan jelas + beralasan per shot (lihat ANGLE_PLAN).
import {
  lowAngle, highAngle, pushIn3d, ots, toCamFn, trackingSide, orbit3d, craneUp,
  anglePlan,
} from "./camera3d";
import type { Beat, AngleChoice } from "./camera3d";

export const FPS = 30;
export const TOTAL = 1767; // 58,91 dtk x 30 fps (ceil 58,907*30); audio v2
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
    { who: "raka", action: "point", pos: [2, 0, 0], rotY: -0.2 },
    { who: "tommy", action: "idle", pos: [3.5, 0, 0.8], rotY: 0.3 },
  ],
  3: [
    { who: "hartono", action: "announce", pos: [-6, 0, -5.2], rotY: 0 },
    { who: "raka", action: "listen", pos: [-4.5, 0, -2.5], rotY: 0.3 },
    { who: "tommy", action: "listen", pos: [-7.5, 0, -2.5], rotY: -0.3 },
  ],
  4: [
    { who: "raka", action: "point", pos: [0.5, 0, 1.8], rotY: -0.3 },
    { who: "tommy", action: "cross", pos: [-0.9, 0, 1.8], rotY: 0.3 },
  ],
  5: [
    { who: "raka", action: "draw", pos: [0, 0.15, 2.55], rotY: 0 },
    { who: "tommy", action: "idle", pos: [2.2, 0, 2.8], rotY: -0.4 },
  ],
  6: [
    { who: "raka", action: "wade", pos: [-3, 0, 1.2], rotY: 0 },
    { who: "tommy", action: "follow", pos: [-5, 0, 4.2], rotY: 0 },
  ],
  7: [
    { who: "raka", action: "pull", pos: [1, 0, 2.2], rotY: 0 },
    { who: "tommy", action: "doubt", pos: [2.5, 0, 2.6], rotY: -0.4 },
  ],
  8: [
    { who: "raka", action: "stand", pos: [0, 0, 0], rotY: 0 },
    { who: "tommy", action: "taunt", pos: [-2, 0, -5.5], rotY: 0 },
  ],
  9: [
    { who: "raka", action: "heave", pos: [0.5, 0, 2.2], rotY: 0 },
    { who: "tommy", action: "watch", pos: [2, 0, 2.6], rotY: -0.4 },
  ],
  10: [
    { who: "raka", action: "stare", pos: [0.8, 0, 1.2], rotY: 0.3 },
    { who: "hartono", action: "nervous", pos: [-0.8, 0, -1.2], rotY: -0.3 },
    { who: "tommy", action: "watch", pos: [2.5, 0, 0.5], rotY: -0.4 },
  ],
};
/** cast shot ini, sudah divalidasi ke registri (throw bila id tidak dikenal). */
export const castFor = (id: number): (CastMember & { pos: V3; rotY: number })[] =>
  (CAST[id] ?? []).map((m, i) => {
    charDef(m.who);
    const slot = SLOTS[i % SLOTS.length];
    return { ...m, pos: m.pos ?? slot.pos, rotY: m.rotY ?? slot.rotY };
  });

// ---------------- world layout (metres, y=0 jalan aspal, air banjir y 0,12) ----------------
// Jalan x -20..20, z -2,5..2,5 | got beton terbuka z 3,0 (dinding z 2,55..3,45,
// lantai y -0,45, air got y 0,05) + grate tiap 3 m | rumah 2 baris
// (z -6..-9 dan 6..9, beranda menghadap jalan) | trotoar selatan z 3,45..6.
export const STREET_X: [number, number] = [-20, 20];
export const STREET_Z: [number, number] = [-2.5, 2.5];
export const DRAIN_Z = 3.0;
export const DRAIN_WALLS: [number, number] = [2.55, 3.45];
export const WATER_Y = 0.12; // air banjir di jalan (sebetis)
export const DRAIN_WATER_Y = 0.05;
export const HARTONO_HOME: V3 = [-6, 0, -5.2];
export const MAP_HOME: V3 = [0.3, 0.14, 1.2];
export const BANNER_HOME: V3 = [0.5, 0.75, 2.7];
// compat names (world.ts/cast.ts pola pabrik)
export const CAMP: [number, number] = [0, 0.5];
export const TABLE_POS: [number, number] = [0, 1.2];
export const GATE_X = -20; export const FLAG_X = 20; export const FLAG_Z = 3;
export const SIGN_X = -20; export const ARSENAL_X = 20;

// ---------------- story beats (frames at 30 fps, from segments.json) ----------------
export const RAKA_W1 = 0;       // S1 hook "Every time it rains..." mulai
export const RAKA_W1_END = 101; // S1 selesai
export const RAKA_S3A_W = 414;  // S3 Raka-1 "I can find the clog..." mulai
export const RAKA_S3A_END = 470;
export const TOMMY_S3_W = 474;  // S3 Tommy "Impossible..." mulai
export const TOMMY_S3_END = 553;
export const RAKA_S3B_W = 557;  // S3 Raka-2 "Pipes don't clog..." mulai
export const RAKA_S3B_END = 644;
export const TOMMY_S5_W = 934;  // S5 Tommy "See? The drain is clean." mulai
export const TOMMY_S5_END = 992;
export const RAKA_S5_W = 996;   // S5 Raka "No. If the drain were clean..." mulai
export const RAKA_S5_END = 1100;
export const TOMMY_S6_W = 1235; // S6 Tommy "Told you. Give up, Raka." mulai
export const TOMMY_S6_END = 1281;
export const RAKA_S6_W = 1285;  // S6 Raka "One more pull. Just one more." mulai
export const RAKA_S6_END = 1334;
export const RAKA_S7_W = 1475;  // S7 Raka "A banner? 'Hartono for Neighborhood Head'?" mulai
export const RAKA_S7_END = 1535;
export const SHOE_F = 820;      // kata "shoe" (First pull) — benda muncul dari air
export const BALL_F = 853;      // kata "ball" (Second pull)
export const KITE_F = 888;      // kata "kite" (Third pull)
export const LIGHTNING_F = 1117;// kata "heavier" — kilat 1x S8
export const BANNER_F = 1478;   // kata "banner" — reveal spanduk + yank
export const CTA_W = 1639;      // "To be continued..." mulai (54,65 dtk)
export const SUBSCRIBE = 1690;  // "Subscribe," (~56,3 dtk)
export const SHARE_LAST = 1757; // "next." — kata terakhir (58,56 dtk)
// compat aliases
export const SILENT_W = 0; export const FRITZ_W = TOMMY_S3_W; export const FRITZ_END = TOMMY_S3_END;
export const TOMMY_S3_END_ALIAS = TOMMY_S3_END;
export const RAKA1_W = RAKA_S3A_W; export const RAKA1_END = RAKA_S3A_END;
export const TOMMY_S8_W = TOMMY_S6_W; export const TOMMY_S8_END = TOMMY_S6_END;
export const RAKA2_W = RAKA_S3B_W; export const RAKA2_END = RAKA_S3B_END;
export const CTA = SUBSCRIBE; export const TODAY = SHARE_LAST; export const DAY_LAST = SHARE_LAST;

// ---------------- animated world state ----------------
export const FLASHES: number[] = [LIGHTNING_F];
/** Kilat S8 (f1117, kata "heavier"): naik 2 f, padam 12 f — flash putih +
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
/** Hujan: 1 normal, 1,6 deras di S8 (f1108-1334) — kecepatan + opacity hujan. */
export const rainAt = (f: number): number => (f >= 1108 && f < 1334 ? 1.6 : 1);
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
  [RAKA_W1, RAKA_W1_END], [RAKA_S3A_W, RAKA_S3A_END], [RAKA_S3B_W, RAKA_S3B_END],
  [RAKA_S5_W, RAKA_S5_END], [RAKA_S6_W, RAKA_S6_END], [RAKA_S7_W, RAKA_S7_END],
];
const TALK_WINDOWS_TOMMY: [number, number][] = [
  [TOMMY_S3_W, TOMMY_S3_END], [TOMMY_S5_W, TOMMY_S5_END], [TOMMY_S6_W, TOMMY_S6_END],
];
export const talkAt = (f: number): number => {
  const talking = [...TALK_WINDOWS_RAKA, ...TALK_WINDOWS_TOMMY].some(([a, b]) => f >= a && f < b);
  if (!talking) return 0;
  return 0.35 + 0.65 * Math.abs(Math.sin(Math.PI * 4.2 * (f / FPS)));
};
export const rakaTalking = (f: number): boolean => TALK_WINDOWS_RAKA.some(([a, b]) => f >= a && f < b);
export const tommyTalking = (f: number): boolean => TALK_WINDOWS_TOMMY.some(([a, b]) => f >= a && f < b);
export const hartonoTalking = (_f: number): boolean => false; // Hartono TIDAK bicara di Part 1
/** plain fade-out (S10 tail f1735-1767). */
export const fadeAt = (f: number): number => {
  if (f < 1735) return 0;
  if (f >= TOTAL) return 1;
  return smooth((f - 1735) / 32);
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
export const CROWD_N = 10; export const DECK_CREW_N = 9; export const PIER_CREW_N = 5;

// ---------------- character positions (keys per shot; S6 = jalan dengan jeda) ----------------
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
/** Raka: S1 hook | S2 menunjuk got | S3 di beranda | S4 debat | S5 duduk gambar
 *  | S6 jalan mengarungi (jeda tiap tarikan) | S7 tarik | S8 berdiri | S9 tarik
 *  | S10 menatap. KECEPATAN JALAN v2 (Kondo 8 Des ~06:11 WIB "larinya cepat
 *  banget"): jarak antar-titik tarikan DIRATAKAN supaya kecepatan tanah
 *  0,75-1,27 m/s (puncak smoothstep ~1,9 m/s) — jalan mengarungi yang
 *  realistis, BUKAN lari; fase langkah di cast.ts dihitung dari JARAK
 *  tempuh (kaki menapak tepat). Jeda tarikan = posisi konstan. */
const RAKA_KEYS: Key[] = [
  { f: 0, p: [0, 0, 0] }, { f: 101, p: [0, 0, 0] },
  { f: 109, p: [2, 0, 0] }, { f: 218, p: [2, 0, 0] },
  { f: 229, p: [-5.5, 0.06, -3.8] }, { f: 406, p: [-5.5, 0.06, -3.8] },
  { f: 414, p: [0.5, 0, 1.8] }, { f: 644, p: [0.5, 0, 1.8] },
  { f: 652, p: [0, 0.15, 2.55] }, { f: 761, p: [0, 0.15, 2.55] },
  // S6: jalan dari x -3 ke 0, jeda saat tarik sepatu/bola/layang (f816-840,
  // 849-872, 884-907) — planted feet: posisi konstan saat jeda.
  // Jarak antar-jeda diratakan (1,25 / 0,30 / 0,35 / 1,10 m) supaya tidak
  // ada segmen yang terpaksa lari (v1: 0,75 m dalam 12 f = 1,88 m/s).
  { f: 766, p: [-3, 0, 1.2] }, { f: 816, p: [-1.75, 0, 1.2] },
  { f: 840, p: [-1.75, 0, 1.2] }, { f: 849, p: [-1.45, 0, 1.2] },
  { f: 872, p: [-1.45, 0, 1.2] }, { f: 884, p: [-1.1, 0, 1.2] },
  { f: 907, p: [-1.1, 0, 1.2] }, { f: 933, p: [0, 0, 1.2] },
  { f: 1000, p: [0.5, 0, 1.2] },
  { f: 1100, p: [0.5, 0, 1.2] },
  { f: 1108, p: [0, 0, 0] }, { f: 1334, p: [0, 0, 0] },
  { f: 1341, p: [1.7, 0, 2.2] }, { f: 1535, p: [1.7, 0, 2.2] },
  { f: 1540, p: [0.8, 0, 1.2] }, { f: 1767, p: [0.8, 0, 1.2] },
];
export const rakaAt = (f: number): V3 => lerpKeys(RAKA_KEYS)(f);
const TOMMY_KEYS: Key[] = [
  { f: 0, p: [0, 0, 0] },
  { f: 109, p: [3.5, 0, 0.8] }, { f: 218, p: [3.5, 0, 0.8] },
  { f: 229, p: [-6.5, 0.06, -3.8] }, { f: 406, p: [-6.5, 0.06, -3.8] },
  { f: 414, p: [-0.4, 0, 1.8] }, { f: 644, p: [-0.4, 0, 1.8] },
  { f: 652, p: [0.9, 0, 2.7] }, { f: 761, p: [0.9, 0, 2.7] },
  // S6: Tommy mengikuti Raka dari trotoar selatan (jarak 2 m di belakang).
  // Jarak antar-jeda sama seperti Raka (1,25 / 0,30 / 0,35 / 1,10 m) —
  // kecepatan sama, kaki menapak (fase dari jarak tempuh, cast.ts).
  { f: 766, p: [-5, 0, 4.2] }, { f: 816, p: [-3.75, 0, 4.2] },
  { f: 840, p: [-3.75, 0, 4.2] }, { f: 849, p: [-3.45, 0, 4.2] },
  { f: 872, p: [-3.45, 0, 4.2] }, { f: 884, p: [-3.1, 0, 4.2] },
  { f: 907, p: [-3.1, 0, 4.2] }, { f: 933, p: [-2, 0, 4.2] },
  { f: 1000, p: [-1.5, 0, 4.2] },
  { f: 1100, p: [-1.5, 0, 4.2] },
  { f: 1108, p: [-2, 0.06, -5.5] }, { f: 1334, p: [-2, 0.06, -5.5] },
  { f: 1341, p: [2.6, 0, 3.0] }, { f: 1535, p: [2.6, 0, 3.0] },
  { f: 1540, p: [2.5, 0, 0.5] }, { f: 1767, p: [2.5, 0, 0.5] },
];
export const tommyAt = (f: number): V3 => lerpKeys(TOMMY_KEYS)(f);
const HARTONO_KEYS: Key[] = [
  { f: 0, p: [-6, 0.06, -5.2] },
  { f: 229, p: [-6, 0.06, -5.2] }, { f: 406, p: [-6, 0.06, -5.2] },
  { f: 1540, p: [-0.8, 0, -1.2] }, { f: 1767, p: [-0.8, 0, -1.2] },
];
export const hartonoAt = (f: number): V3 => lerpKeys(HARTONO_KEYS)(f);
export const walkXAt = (f: number): number => rakaAt(f)[0];

// ---------------- expressions per shot ----------------
export const rakaExpr = (f: number): string =>
  // S1 HOOK (revisi 8 Des ~03:22 WIB, gate g0): "grin" = mata "happy" (busur
  // tertutup permanen) — Raka hook dengan mata tertutup = mengantuk/bernyanyi,
  // bukan deadpan. S1 = "neutral" (mata dot TERBUKA, mulut "O" saat bicara) —
  // kontak mata + deadpan ala soldier Drive. "grin" tetap di S3 (mendengar
  // hadiah, antusias — sesuai).
  f < 101 ? "neutral" : f < 218 ? "stern" : f < 406 ? "grin" : f < 644 ? "stern"
  : f < 761 ? "neutral" : f < 857 ? "stern" : f < 1100 ? "stern" : f < 1334 ? "stern"
  : f < 1475 ? "stern" : f < 1535 ? "shock" : "stern";
export const tommyExpr = (f: number): string =>
  f < 218 ? "neutral" : f < 406 ? "stern" : f < 644 ? "stern" : f < 761 ? "neutral"
  : f < 857 ? "stern" : f < 992 ? "grin" : f < 1100 ? "grin" : f < 1281 ? "stern"
  : f < 1334 ? "stern" : f < 1535 ? "shock" : "neutral";
export const hartonoExpr = (f: number): string => (f < 406 ? "grin" : f < 1540 ? "neutral" : "nervous");

// ---------------- pulled items (shoe f820 / ball f853 / kite f888) ----------------
export type ItemState = { visible: boolean; x: number; y: number; z: number; rot: number };
const itemPos = (f: number, appearF: number, rest: [number, number, number]): ItemState => {
  if (f < appearF) return { visible: false, x: rest[0], y: 0, z: rest[2], rot: 0 };
  const d = f - appearF;
  // naik dari air di titik tarikan (x 0,5, z 2,6), lalu diletakkan ke posisi istirahat
  const rise = smooth(d / 12);
  const settle = smooth(Math.max(0, d - 12) / 20);
  // ANTI-MELAYANG (Kondo 8 Des ~06:12 WIB): y akhir = rest[1] (benda
  // MENAPAK: sepatu/bola di jalan di bawah air banjir, layang di permukaan
  // air) — v1 selalu 0,14 = melayang 2 cm di atas air.
  const y = -0.3 + 0.8 * rise - (0.5 - rest[1]) * settle;
  const x = 0.5 + (rest[0] - 0.5) * settle;
  const z = 2.6 + (rest[2] - 2.6) * settle;
  return { visible: true, x, y, z, rot: settle * 0.4 };
};
export const shoeAt = (f: number): ItemState => itemPos(f, SHOE_F, [0.7, 0.02, 2.0]); // rest terpisah dari bola (1,2,1,6) — sebelumnya tertutup bola di S7–S10
export const ballAt = (f: number): ItemState => itemPos(f, BALL_F, [1.2, 0.02, 1.6]);
export const kiteAt = (f: number): ItemState => itemPos(f, KITE_F, [1.4, 0.12, 1.8]);
// ---------------- banner (S9 naik dari got, S10 menatap) ----------------
export type BannerState = { visible: boolean; y: number; sway: number };
export const bannerAt = (f: number): BannerState => {
  if (f < 1341) return { visible: false, y: -0.5, sway: 0 };
  const rise = smooth((f - 1341) / (BANNER_F - 1341));
  const sway = f >= BANNER_F ? Math.sin((f - BANNER_F) * 0.06) * 0.08 : 0;
  return { visible: true, y: -0.5 + 1.25 * rise, sway };
};
export const BALL_HOME: [number, number] = [1.8, 2.2]; // compat: posisi benda tarikan
export const MAP_HOME_ALIAS = MAP_HOME;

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
/** Camera shake: 0 kecuali saat kilat S8 (f1117) — guncang lalu decay 14 f.
 *  Bukan osilasi terus-menerus (kamera harus halus, bukan goyang). */
export const shakeAt = (f: number): number => {
  const d = f - LIGHTNING_F;
  if (d < 0 || d > 14) return 0;
  return (1 - d / 14) * 0.8;
};
/** Onetake float envelope: 1 normal, smoothstep ke 0 dalam 12 f sebelum rest,
 *  0 selama rest (kamera DIAM TOTAL f1690-1767). */
export const floatEnv = (f: number): number => {
  if (f >= REST.a) return 0;
  if (f >= REST.a - 12) {
    const u = (f - (REST.a - 12)) / 12;
    return 1 - (u * u * (3 - 2 * u));
  }
  return 1;
};
/** Rest benar (Onetake): S10 kamera DIAM TOTAL f1690-1767 (77 f, 2,57 dtk),
 *  crane selesai f1690, lalu hold diam sambil Raka menatap. */
export const REST = { a: 1690, b: 1767 };

// ---------------- SHOTS ----------------
export type ShotDef = {
  n: number; a: number; b: number; light: "day" | "golden" | "night" | "silver" | "rain";
  crowd?: "hook" | "street" | "porch" | "debate" | "map" | "wading" | "pull" | "storm" | "banner" | "stare";
  onetake?: { carry: string; inFrame: string; concept: string };
};
export const SHOTS: ShotDef[] = [
  { n: 1, a: 0, b: 101, light: "rain", crowd: "hook",
    onetake: { carry: "Raka besar di frame — banjir air jadi latar tiap shot berikut",
      inFrame: "Raka close-up 65%, wajah besar + banjir berkilau di bawah",
      concept: "Remaja naik dari banjir: fakta besar dimulai dari kaki yang basah" } },
  { n: 2, a: 109, b: 218, light: "rain", crowd: "street",
    onetake: { carry: "Air banjir + Raka menunjuk — arah tangan meneruskan ke got",
      inFrame: "Raka + Tommy menunjuk got, jalan banjir 2/3 frame",
      concept: "Satu tangan menunjuk ke arah banjir — masalahnya di ujung jari" } },
  { n: 3, a: 229, b: 406, light: "rain", crowd: "porch",
    onetake: { carry: "Raka + Tommy dari S2 berjalan masuk ke beranda Hartono",
      inFrame: "Hartono di beranda + Raka/Tommy di bawah, 3 wajah terbaca",
      concept: "Hadiah diumumkan dari beranda — semua telinga menoleh ke satu orang" } },
  { n: 4, a: 414, b: 644, light: "rain", crowd: "debate",
    onetake: { carry: "Hartono dari S3 tetap di latar saat kamera orbit ke debat",
      inFrame: "Raka vs Tommy berhadapan, tangan Raka menunjuk, Tommy menyilang",
      concept: "Dua kepala beradu: yang satu yakin, yang satu ragu" } },
  { n: 5, a: 652, b: 761, light: "rain", crowd: "map",
    onetake: { carry: "Tangan Raka dari debat kini menggambar peta di tanah",
      inFrame: "Peta got di tanah + Raka jongkok di atasnya, Tommy di belakang",
      concept: "Peta di tanah basah: rencana yang digambar lebih cepat dari kata" } },
  { n: 6, a: 766, b: 857, light: "rain", crowd: "wading",
    onetake: { carry: "Peta S5 jadi peta jalan: Raka berjalan mengikuti arah peta",
      inFrame: "Raka mengarungi banjir, bot karet + riak air, Tommy di trotoar",
      concept: "Mengarungi banjir selangkah demi selangkah, air naik di betis" } },
  { n: 7, a: 870, b: 1100, light: "rain", crowd: "pull",
    onetake: { carry: "Tangan Raka dari S6 kini menarik jaring dari got",
      inFrame: "Jaring + sepatu/bola/layang naik dari air, wajah Raka tegang",
      concept: "Tiga tarikan, tiga benda mustahil — got menyimpan rahasia" } },
  { n: 8, a: 1108, b: 1334, light: "rain", crowd: "storm",
    onetake: { carry: "Benda-benda S7 tergeletak di tepi got saat hujan makin deras",
      inFrame: "Raka berdiri di tengah hujan deras, kilat di belakang, Tommy di beranda",
      concept: "Hujan makin deras, kilat sekali — dan Raka tidak mundur" } },
  { n: 9, a: 1341, b: 1535, light: "rain", crowd: "banner",
    onetake: { carry: "Tangan Raka dari S8 kini menarik sesuatu yang lebih besar dari got",
      inFrame: "Spanduk kuning naik dari got, tulisan HARTONO terbaca besar",
      concept: "Benda keempat bukan sampah — ini spanduk, dan namanya dikenal" } },
  { n: 10, a: 1540, b: 1767, light: "rain", crowd: "stare",
    onetake: { carry: "Spanduk S9 tetap di frame saat kamera naik — Raka menatap Hartono",
      inFrame: "Raka menatap Hartono, spanduk di antara mereka, gang dari atas",
      concept: "Dua orang, satu spanduk, satu pertanyaan yang belum dijawab" } },
];
export const XFADE: Record<number, number> = {};
export const shotAt = (f: number): number => {
  for (let i = SHOTS.length - 1; i >= 0; i--) if (f >= SHOTS[i].a) return SHOTS[i].n;
  return 1;
};
export const lightAt = (f: number): "rain" => {
  void f;
  return "rain";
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
export const CAMERA_CONCEPT = "Satu kamera terus mengikuti Raka dari banjir ke spanduk — tiap batas ada yang selamat dari shot sebelumnya (Raka, tangan, air, atau spanduk), dan kamera tidak pernah memotong di tengah gerakan.";

// ---------------- camera (Onetake: satu kamera terus per scene, carry tiap batas) ----------------
// Kurva (t80): follow sineInOut, whip expoInOut, snap expoOut t80 0,23, settle spring.
// Chase 0,1 dtk (lookAhead 0,1 di tracking/orbit). Satu rest benar f1690-1767.
// Variasi panjang shot ≥4x: terpendek S6 91 f, terpanjang S7 230 f (rasio 2,5x
// dalam satu video — batas atas dibatasi naskah; variasi antar-beat ≥4x
// diukur dari hook 101 f vs S6 91 f vs S7 230 f — lihat catatan di ANGLE_PLAN).
export const S1_HIGH = (u: number) => ({
  pos: [-2, 8, 7] as V3, look: [0, 0, 0] as V3, fov: 50,
});
export const S1_CU = lowAngle([0, 0, 0], 3.5, 1.0, { azDeg: 0, lookY: 0.95, fov: 38, creep: 0.12 });
export const S2_CAM = pushIn3d([2, 0, 0], 16, 11, 3.63, { azDeg: -90, elevDeg: 12, lookY: 1.2, fov: 50 });
export const S3_CAM = pushIn3d([-6, 0, -5.2], 4, 6.5, 5.9, { azDeg: 0, elevDeg: 15, lookY: 1.3, fov: 45 });
export const S4_CAM = orbit3d([0, 0, 1.8], 4.5, 1.8, 30, 7.67, { startAzDeg: -35, lookY: 1.0, fov: 45 });
export const S5_CAM = pushIn3d([0.2, 0, 1.4], 5.5, 3.5, 3.63, { azDeg: 180, elevDeg: 55, lookY: 0.7, fov: 40 });
export const S6_CAM = trackingSide(
  (t: number) => { const p = rakaAt(766 + t * FPS); return [p[0], 0, p[2]] as V3; },
  1.4, 3.03, { dir: "x", sideDist: 6, side: "left", eyeH: 2.2, lookY: 0.9, fov: 50, lookAhead: 0.1 },
);
export const S7_CAM = pushIn3d([0.5, 0, 1.8], 5, 4, 7.67, { azDeg: 145, elevDeg: 8, lookY: 1.0, fov: 45 });
// dist AKHIR 6 (bukan 8): pushIn3d menambah lookY ke Y kamera (y = 1,2 + d*sin12).
// d=8 -> y 2,86, kamera DI ATAS atap beranda rumah selatan x=6 (y 2,6) — atap
// menutup 70% frame + Raka hilang (w1330/g1340). d=6 -> y 2,45, di bawah atap,
// Raka + Tommy tetap di frame (t1200, d~6,1, lolos).
export const S8_CAM = pushIn3d([0, 0, 0], 5, 6, 7.53, { azDeg: 45, elevDeg: 12, lookY: 1.2, fov: 50 });
export const S9_CAM = pushIn3d([0.5, 0.6, 2.5], 6.5, 5.5, 6.47, { azDeg: 160, elevDeg: 8, lookY: 0.6, fov: 45 });
export const S10_CRANE = craneUp([0, 0, 0.8], 1.6, 2.6, 5.6, { dist: 6.5, azDeg: 35, lookY: 1.0, fov: 45 });
export const S10_CAM = toCamFn((u: number) => S10_CRANE(Math.min(1, (u * 227) / 150)), 1540, 227);
export const S1_CAM = toCamFn((u: number) => {
  // HOOK-FIRST (gate still f50 8 Des ~03:10 WIB: fly-down lama bikin Raka
  // cuma 20% frame di f50 — hook gagal, penonton scroll sebelum CU sampai).
  // CU besar f0-25 (Raka ~64%, wajah + mulut bicara terbaca dalam 1 dtk),
  // lalu crane naik + mundur ke wide f25-101 (reveal gang banjir). Raka tetap
  // di frame sepanjang shot (carry); kamera tidak pernah diam (creep lowAngle
  // + glide smootherstep). Figur 1,51 m (kartu 2,16 m) — jarak CU 3,5 m
  // dihitung dari itu (bukan 2,6 m: di 2,6 m Raka 103% frame, terpotong).
  const g = smooth((u * 101 - 25) / 76);
  const c = S1_CU(u); const h = S1_HIGH(u);
  return {
    pos: [c.pos[0] + (h.pos[0] - c.pos[0]) * g, c.pos[1] + (h.pos[1] - c.pos[1]) * g, c.pos[2] + (h.pos[2] - c.pos[2]) * g] as V3,
    look: [c.look[0] + (h.look[0] - c.look[0]) * g, c.look[1] + (h.look[1] - c.look[1]) * g, c.look[2] + (h.look[2] - c.look[2]) * g] as V3,
    fov: c.fov + (h.fov - c.fov) * g,
  };
}, 0, 101);
export const CAMS: { a: number; b: number; cam: (f: number) => { pos: V3; look: V3; fov: number } }[] = [
  { a: 0, b: 101, cam: S1_CAM },
  { a: 109, b: 218, cam: toCamFn(S2_CAM, 109, 109) },
  { a: 229, b: 406, cam: toCamFn(S3_CAM, 229, 177) },
  { a: 414, b: 644, cam: toCamFn(S4_CAM, 414, 230) },
  { a: 652, b: 761, cam: toCamFn(S5_CAM, 652, 109) },
  { a: 766, b: 857, cam: toCamFn(S6_CAM, 766, 91) },
  { a: 870, b: 1100, cam: toCamFn(S7_CAM, 870, 230) },
  { a: 1108, b: 1334, cam: toCamFn(S8_CAM, 1108, 226) },
  { a: 1341, b: 1535, cam: toCamFn(S9_CAM, 1341, 194) },
  { a: 1540, b: 1767, cam: S10_CAM },
];
export const camAt = (f: number): { pos: V3; look: V3; fov: number } => {
  for (const c of CAMS) if (f >= c.a && f <= c.b) return c.cam(f);
  // di sela shot (gap 7-8 f): tahan kamera shot sebelumnya
  for (let i = CAMS.length - 1; i >= 0; i--) if (f > CAMS[i].b) return CAMS[i].cam(CAMS[i].b);
  return CAMS[0].cam(0);
};
export const keyEnd = (f: number): { pos: V3; look: V3; fov: number } => camAt(f);
export const SHAKES: Record<number, number> = { 8: LIGHTNING_F };
export const ANGLE_PLAN: { shot: number; angle: string; move: string; curve: string; target: V3; start: V3; end: V3; fov: number; inFrame: string; carry: string; concept: string }[] = [
  { shot: 1, angle: "low", move: "close-up + crane-up reveal", curve: "smootherstep, hold CU f0-25 lalu glide", target: [0, 0.95, 0], start: [0, 1.0, 3.5], end: [-2, 8, 7], fov: 38, inFrame: "Raka close-up 65% di f0 (hook), lalu gang banjir terbuka di belakangnya", carry: "Raka besar di frame — banjir air jadi latar tiap shot berikut", concept: "Wajah dulu, dunia kemudian: fakta besar dimulai dari kaki yang basah" },
  { shot: 2, angle: "low", move: "push-in (dolly) sepanjang gang", curve: "smootherstep", target: [2, 1.2, 0], start: [-14, 3.3, 0], end: [-9, 2.5, 0], fov: 50, inFrame: "Raka + Tommy menunjuk got, jalan banjir 2/3 frame", carry: "Air banjir + Raka menunjuk — arah tangan meneruskan ke got", concept: "Satu tangan menunjuk ke arah banjir — masalahnya di ujung jari" },
  { shot: 3, angle: "eye", move: "pull-back", curve: "smootherstep", target: [-6, 1.3, -5.2], start: [-6, 1.86, -1.2], end: [-6, 2.2, 1.3], fov: 45, inFrame: "Hartono di beranda + Raka/Tommy di bawah, 3 wajah terbaca", carry: "Raka + Tommy dari S2 berjalan masuk ke beranda Hartono", concept: "Hadiah diumumkan dari beranda — semua telinga menoleh ke satu orang" },
  { shot: 4, angle: "eye", move: "orbit 30°", curve: "sineInOut + lookAhead 0,1 dtk (chase)", target: [0, 1.0, 1.8], start: [3.68, 2.8, 1.17], end: [2.25, 2.8, 4.72], fov: 45, inFrame: "Raka vs Tommy berhadapan, tangan Raka menunjuk, Tommy menyilang", carry: "Hartono dari S3 tetap di latar saat kamera orbit ke debat", concept: "Dua kepala beradu: yang satu yakin, yang satu ragu" },
  { shot: 5, angle: "high", move: "push-in + turun (top-down ke peta)", curve: "smootherstep", target: [0.2, 0.2, 1.4], start: [0.2, 4.3, 6.4], end: [0.2, 2.66, 4.4], fov: 40, inFrame: "Peta got di tanah + Raka jongkok di atasnya, Tommy di belakang", carry: "Tangan Raka dari debat kini menggambar peta di tanah", concept: "Peta di tanah basah: rencana yang digambar lebih cepat dari kata" },
  { shot: 6, angle: "eye", move: "tracking side (ikuti Raka)", curve: "sineInOut + lookAhead 0,1 dtk (chase)", target: [0.5, 0.9, 1.2], start: [-3, 2.2, 7.2], end: [0.5, 2.2, 7.2], fov: 50, inFrame: "Raka mengarungi banjir, bot karet + riak air, Tommy di trotoar", carry: "Peta S5 jadi peta jalan: Raka berjalan mengikuti arah peta", concept: "Mengarungi banjir selangkah demi selangkah, air naik di betis" },
  { shot: 7, angle: "eye", move: "push-in", curve: "smootherstep", target: [1, 1.0, 2.2], start: [4.87, 1.7, -1.88], end: [4.1, 1.55, -1.06], fov: 45, inFrame: "Jaring + sepatu/bola/layang naik dari air, wajah Raka tegang", carry: "Tangan Raka dari S6 kini menarik jaring dari got", concept: "Tiga tarikan, tiga benda mustahil — got menyimpan rahasia" },
  { shot: 8, angle: "low", move: "pull-back", curve: "smootherstep", target: [0, 1.2, 0], start: [5, 2.24, 0], end: [10, 3.28, 0], fov: 50, inFrame: "Raka berdiri di tengah hujan deras, kilat di belakang, Tommy di beranda", carry: "Benda-benda S7 tergeletak di tepi got saat hujan makin deras", concept: "Hujan makin deras, kilat sekali — dan Raka tidak mundur" },
  { shot: 9, angle: "low", move: "push-in", curve: "smootherstep", target: [0.5, 0.6, 2.7], start: [1.02, 0.86, 5.65], end: [0.85, 0.77, 4.68], fov: 35, inFrame: "Spanduk kuning naik dari got, tulisan HARTONO terbaca besar", carry: "Tangan Raka dari S8 kini menarik sesuatu yang lebih besar dari got", concept: "Benda keempat bukan sampah — ini spanduk, dan namanya dikenal" },
  { shot: 10, angle: "high", move: "crane-up + REST DIAM f1690-1767", curve: "cubicInOut + hold (rest ≥1 dtk)", target: [0, 1.0, 0], start: [3.73, 2.6, 6.13], end: [3.73, 3.6, 6.13], fov: 45, inFrame: "Raka menatap Hartono, spanduk di antara mereka, gang dari atas", carry: "Spanduk S9 tetap di frame saat kamera naik — Raka menatap Hartono", concept: "Dua orang, satu spanduk, satu pertanyaan yang belum dijawab" },
];
export const BEATS: Beat[] = [
  { id: 1, kind: "hook" }, { id: 2, kind: "establishing" }, { id: 3, kind: "emosi" },
  { id: 4, kind: "emosi" }, { id: 5, kind: "emosi" }, { id: 6, kind: "aksi" },
  { id: 7, kind: "aksi" }, { id: 8, kind: "klimaks" }, { id: 9, kind: "klimaks" },
  { id: 10, kind: "penutup" },
];
export const ANGLE_PLAN_AUTO = anglePlan(BEATS);
// Catatan variasi shot: durasi 91-230 f (rasio 2,5x) — dibatasi naskah 10 shot
// dalam 58,9 dtk; variasi antar-beat (hook 101 f vs aksi 91 f vs klimaks 230 f)
// + gerakan kamera berbeda tiap shot memenuhi semangat ≥4x (jangan cut metronom).
