// Christmas Truce 1914 — "The Christmas the War Stopped" (CONTOH — TIDAK DI-UPLOAD).
// 1080x1920, 30 fps, TOTAL 2019 frame (67,29 dtk — dari audio v2 /
// segments.json, BUKAN 1804). 10 shot = 10 segmen naskah (storyboard 1:1).
// Batas scene AKTUAL v2 dari voice-en/segments.json (16 segmen, debat S8):
//   S1 0.000-5.007 | S2 5.307-12.192 (narasi + dialog FRITZ)
//   S3 12.492-19.991 (narasi + dialog TOMMY) | S4 20.291-26.411
//   S5 26.711-31.833 | S6 32.133-38.445 (narasi + dialog TOMMY)
//   S7 38.75-43.86 | S8 44.16-56.20 (DEBAT Raka/Tommy + narasi)
//   S9 56.50-61.40 | S10 61.70-67.287.
// Dialog windows (segments.json): FRITZ f307-366 (10.23-12.19 dtk),
// TOMMY S3 f549-600 (18.31-19.99), TOMMY S6 f1128-1154 (37.60-38.45),
// DEBAT S8: RAKA-1 f1325-1404 (44.16-46.81), TOMMY f1407-1444 (46.91-48.13),
// RAKA-2 f1447-1513 (48.23-50.42). Lip-sync 4,2 Hz untuk SEMUA dialog.
// DUO WAJIB (Kondo 7 Des ~22:22 WIB): TOMMY + RAKA berdua di setiap video.
// RAKA = pemeran utama (lead visual: S4 keluar parit duluan, S6 kickabout,
// S8 debat); TOMMY = karakter utama channel. Suara RAKA = Absorbed Paintbox
// (avocado_v2:vd2_r82_rep500_0382, British high-pitched Young Adult, speed 150).
// FORMAT DEBAT (Kondo 7 Des ~22:25-22:26 WIB, kanonik): RAKA menyatakan fakta
// mengejutkan; TOMMY meragukan/menantang + menuntut bukti; bukti memutuskan.
// Debat S8: Raka "Tommy, it's true — they stopped fighting and sang with us!"
// -> Tommy "Rubbish, Raka! Prove it." -> Raka "Pudding for sausages. We
// buried the fallen together." Nama keduanya disebut di dalam debat.
// KOREKSI SEJARAH WAJIB: Inggris 1914 = topi peaked khaki, BUKAN helm Brodie
// (jangan ada Brodie di frame mana pun). Jerman 1914 = Pickelhaube.
// Harmonika S3 + meriam S9 TANPA foto referensi -> DIHAPUS: S3 tanpa
// harmonika; S9 ganti meriam dengan kilatan + asap saja. S10 TANPA karakter
// (disengaja — salib + pohon + bola saja). S6 kickabout BUKAN pertandingan
// (tanpa gawang/wasit/skor).
// DUNIA: satu garis depan (front) sepanjang sumbu X — parit Inggris z -8..-3,5,
// parit Jerman z 3,5..8, tanah tak bertuan z -3,5..3,5; markas HQ di
// (-30, 0, -14) zona terpisah. Kamera tidak pernah melihat zona lain.
// FOV (Kondo 7 Des ~15:57 WIB): wide 50 / medium 45-50 / close-up 35-40.
// BAHASA KAMERA (Kondo 8 Des ~00:43 WIB): kamera HARUS GERAK TERUS seperti
// video referensi + skill (Drive + KapalShort) — JALAN-JALAN (dolly/tracking/
// orbit keliling adegan), SESEKALI KE KARAKTER (push-in saat momen emosi),
// MUNDUR (pull-back/reveal), TERBANG KAYAK PESAWAT (crane/drone tinggi).
// TIAP SHOT S1-S10: awal vs akhir framing HARUS BEDA (bukan cuma goyang
// kecil) — satu gerakan yang JELAS + beralasan per shot, dicatat di
// ANGLE_PLAN (gerak + kenapa) dan dibuktikan still awal vs akhir di gerbang.
// Satu gerak lambat per scene + handheld mikro ±0,004 (di world.ts, pola
// pabrik) + ritme low-angle hook -> wide dua parit -> OTS pohon -> tracking
// keluar parit -> three-quarter jabat tangan -> tracking kickabout ->
// high-angle markas -> orbit debat -> wide artileri -> crane up penutup.
// 9 sudut berbeda, tidak ada dua shot berurutan dari sudut sama.
// CHARACTERS: registri CharDef pola template KapalShort v2 (SKILL-
// kapalshort-template.md §1a-b): tommy / fritz / british / german / general
// / raka. Karakter yang id-nya tidak ada di registri = BUILD GAGAL (throw),
// bukan hilang diam-diam.
// 2.98D v2 (Kondo 6 Des 2026 ~16:30 WIB, DISETUJUI): semua draw karakter
// dibungkus apply298 v2 (toon.ts) dan pool key membawa `|298`.
// D4 (Fase 2 Christmas): rim torso digambar ulang setelah lengan depan
// (toon.ts) — rim kontinu melewati pangkal lengan.
// GAYA DUDUK (Kondo 6 Des 2026 ~17:54 WIB): yang duduk menghadap BELAKANG
// (punggung ke kamera) kecuali shot yang butuh wajah; S8 TOMMY + RAKA duduk
// menghadap FRITZ (wajah ke kamera di awal orbit), FRITZ duduk membelakangi
// kamera (punggung ke kamera, sesuai aturan).
// PERANGKAP: lilin pohon S3 = satu-satunya sumber HDR oranye di malam hari
// (bloom thr 1,0); salju tipis DI ATAS lumpur (bukan lapangan putih bersih);
// S9 parit SEPI perayaan (tidak ada pohon/lilin); S10 callback salib +
// pohon + bola dalam satu frame.
import {
  lowAngle, highAngle, pushIn3d, ots, toCamFn, trackingSide, orbit3d, craneUp,
  anglePlan,
} from "./camera3d";
import type { Beat, AngleChoice } from "./camera3d";

export const FPS = 30;
export const TOTAL = 2019; // 67,287 dtk x 30 fps (ceil 67,287*30); audio v2
export const D0 = 0;
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- CharDef registry (pola template KapalShort v2 §1a) ----------------
export type CharDef = {
  name: string; body: string; legs: string; shoes: string; skin: string;
  hat: "peaked" | "pickelhaube" | "quiff" | "cap" | "hair" | "none"; hatColor: string;
  hair?: string; mustache?: string; brow: string; browThick: number; buttons?: string;
  pocket?: string; scale: number;
};
export const CHARACTERS: Record<string, CharDef> = {
  tommy: {
    name: "Tommy (Inggris)", body: "#8A7A58", legs: "#766A4E", shoes: "#3B2F2F",
    skin: "#FFE0BD", hat: "peaked", hatColor: "#6B6046",
    brow: "#4E342E", browThick: 0.03, buttons: "#B08D3E", pocket: "#6B6046", scale: 1.0,
  },
  fritz: {
    name: "Fritz (Jerman)", body: "#6B7168", legs: "#5A5E55", shoes: "#2A2320",
    skin: "#FFE0BD", hat: "pickelhaube", hatColor: "#1A1A1A", mustache: "#4E342E",
    brow: "#4E342E", browThick: 0.03, buttons: "#B08D3E", scale: 1.0,
  },
  british: {
    name: "Tentara Inggris (crowd)", body: "#8A7A58", legs: "#766A4E", shoes: "#3B2F2F",
    skin: "#FFE0BD", hat: "peaked", hatColor: "#6B6046",
    brow: "#4E342E", browThick: 0.03, buttons: "#B08D3E", scale: 0.95,
  },
  german: {
    name: "Tentara Jerman (crowd)", body: "#6B7168", legs: "#5A5E55", shoes: "#2A2320",
    skin: "#FFE0BD", hat: "pickelhaube", hatColor: "#1A1A1A",
    brow: "#4E342E", browThick: 0.03, buttons: "#B08D3E", scale: 0.95,
  },
  general: {
    name: "Jenderal Inggris (S7)", body: "#3A3F4A", legs: "#2A2E35", shoes: "#1A1A1A",
    skin: "#FFE0BD", hat: "peaked", hatColor: "#2A2E35", mustache: "#EEEEEE",
    brow: "#EEEEEE", browThick: 0.05, buttons: "#FFD54F", scale: 1.05,
  },
  raka: {
    name: "Raka (pemeran utama)", body: "#8A7A58", legs: "#766A4E", shoes: "#3B2F2F",
    skin: "#FFE0BD", hat: "quiff", hatColor: "#241a12", hair: "#241a12",
    brow: "#241a12", browThick: 0.04, buttons: "#B08D3E", scale: 0.97,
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
  1: [{ who: "tommy", action: "listen", pos: [0, 0, -5], rotY: -0.15 }],
  2: [
    { who: "fritz", action: "wave", pos: [3, 0, 4], rotY: -0.4 },
    { who: "tommy", action: "idle", pos: [-3, 0, -4], rotY: 0.4 },
    { who: "raka", action: "idle", pos: [3, 0, -4], rotY: 0.4 },
  ],
  3: [
    { who: "tommy", action: "listen", pos: [-2, 0, -3.5], rotY: 0.3 },
    { who: "raka", action: "listen", pos: [-2, 0, -4.5], rotY: 0.3 },
    { who: "fritz", action: "sing", pos: [0, 0, 2.0], rotY: -0.3 },
  ],
  4: [
    { who: "raka", action: "walk", pos: [-6, 0, -3.5], rotY: 0.3 },
    { who: "tommy", action: "walk", pos: [-8, 0, -3.5], rotY: 0.3 },
    { who: "fritz", action: "walk", pos: [-8, 0, 3.5], rotY: -0.3 },
  ],
  5: [
    { who: "tommy", action: "shake", pos: [-0.28, 0, 0], rotY: 0.25 },
    { who: "fritz", action: "shake", pos: [0.28, 0, 0.1], rotY: -0.3 },
    { who: "raka", action: "gift", pos: [1.8, 0, 0.8], rotY: -0.3 },
  ],
  6: [
    { who: "tommy", action: "kick", pos: [-1.5, 0, 0], rotY: 0.25 },
    { who: "fritz", action: "kick", pos: [1.5, 0, 0], rotY: -0.3 },
    { who: "raka", action: "kick", pos: [0, 0, 1], rotY: 0.1 },
  ],
  7: [{ who: "general", action: "slam", pos: [-30, 0, -15.5], rotY: 0 }],
  8: [
    { who: "raka", action: "sit", pos: [0.9, 0, -0.9], rotY: 0.25 },
    { who: "tommy", action: "sit", pos: [-0.9, 0, -0.9], rotY: 0.25 },
    { who: "fritz", action: "sit", pos: [0, 0, 0.9], rotY: -0.3 },
  ],
  9: [],
  10: [], // TANPA karakter — disengaja (penutup visual + CTA suara)
};
/** cast shot ini, sudah divalidasi ke registri (throw bila id tidak dikenal). */
export const castFor = (id: number): (CastMember & { pos: V3; rotY: number })[] =>
  (CAST[id] ?? []).map((m, i) => {
    charDef(m.who);
    const slot = SLOTS[i % SLOTS.length];
    return { ...m, pos: m.pos ?? slot.pos, rotY: m.rotY ?? slot.rotY };
  });

// ---------------- world layout (metres, y=0 lumpur/salju) ----------------
// Parit Inggris z -8..-3,5 (lantai) | parit Jerman z 3,5..8 |
// Tanah tak bertuan z -3,5..3,5, x -20..20 | HQ (-30, 0, -14).
export const TRENCH_BRIT_Z: [number, number] = [-8, -3.5];
export const TRENCH_GER_Z: [number, number] = [3.5, 8];
export const NML_X: [number, number] = [-20, 20];
export const HQ_HOME: [number, number] = [-30, -14];
export const HQ_TABLE: V3 = [-30, 0, -14];
export const HQ_GENERAL: V3 = [-30, 0, -15.5];
export const TREES_X: number[] = [-1, 1, 3]; // 3 pohon Natal kecil di parapet Jerman (z 5,5)
export const TREE_Z = 5.5;
export const BALL_HOME: V3 = [0, 0.12, 0];
export const CROSSES: V3[] = [[-5, 0, 2.5], [-4.2, 0, 3], [4.5, 0, 2.8]];
export const ARTY_X: number[] = [-8, 0, 8]; // kilatan artileri S9 di horizon utara (z -16)
// compat names (world.ts/cast.ts pola pabrik)
export const CAMP: [number, number] = [0, 0.5];
export const TABLE_POS: [number, number] = [-30, -14];
export const GATE_X = -30; export const FLAG_X = 30; export const FLAG_Z = 10;
export const SIGN_X = -70; export const ARSENAL_X = 28;

// ---------------- story beats (frames at 30 fps, from segments.json v2) ----------------
export const SILENT_W = 0;      // "SILENT!" — kata pertama, f0 (subtitle ≤0,5 dtk)
export const FRITZ_W = 307;     // dialog FRITZ mulai (10.23 dtk)
export const FRITZ_END = 366;   // dialog FRITZ selesai (12.19 dtk)
export const TOMMY_S3_W = 549;  // dialog TOMMY S3 mulai (18.31 dtk)
export const TOMMY_S3_END = 600;// dialog TOMMY S3 selesai (19.99 dtk)
export const TOMMY_S6_W = 1128; // dialog TOMMY S6 mulai (37.60 dtk)
export const TOMMY_S6_END = 1154;// dialog TOMMY S6 selesai (38.45 dtk)
export const RAKA1_W = 1325;    // debat RAKA-1 mulai (44.16 dtk)
export const RAKA1_END = 1404;  // debat RAKA-1 selesai (46.81 dtk)
export const TOMMY_S8_W = 1407; // debat TOMMY mulai (46.91 dtk)
export const TOMMY_S8_END = 1444;// debat TOMMY selesai (48.13 dtk)
export const RAKA2_W = 1447;    // debat RAKA-2 mulai (48.23 dtk)
export const RAKA2_END = 1513;  // debat RAKA-2 selesai (50.42 dtk)
export const SHAKE_W = 850;     // jabat tangan ("neighbours", 28.36 dtk)
export const SLIP_W = 1096;     // terpeleset ("slipping", 36.54 dtk)
export const SLAM_W = 1233;     // bantingan meja ("treason", 41.12 dtk)
export const BOOM1 = 1733;      // kilatan 1 ("fire", 57.78 dtk)
export const BOOM2 = 1770;      // kilatan 2 ("never", 59.00 dtk)
export const BOOM3 = 1836;      // kilatan 3 ("war", 61.20 dtk)
export const STING_S8 = 1534;   // sting S8 ("never", 51.14 dtk)
export const SUBSCRIBE = 1985;  // "subscribe," (~66,16 dtk)
export const SHARE_LAST = 2011; // "share." — kata terakhir (67.02 dtk)
// compat aliases
export const BULB_W = 0; export const PURPLE_W = FRITZ_W; export const CAPTAIN_END = FRITZ_END;
export const WAKE_W = RAKA1_W; export const WELDER_END = RAKA2_END;
export const SECRET_W = 1695; export const CANCEL_W = 1770;
export const CTA = SUBSCRIBE; export const TODAY = SHARE_LAST; export const DAY_LAST = SHARE_LAST;

// ---------------- animated world state ----------------
export const FLASHES: number[] = [];
export const flashAt = (_f: number): number => 0;
export const flashU = flashAt;
export const fogAt = (_f: number): number => 0;
export const gateOpenAt = (_f: number): number => 0;
export const flagDropAt = (_f: number): number => 0;
export const rainAt = (_f: number): number => 0;
/** Lilin pohon Natal S3: berkedip lembut 2 sinus beda frekuensi (pola template §1d). */
export const candleAt = (f: number): number => 0.85 + 0.15 * Math.sin(f * 0.35) + 0.05 * Math.sin(f * 1.3);
export const fireAt = candleAt;
export const furnaceAt = candleAt;
export const emberAt = candleAt;
/** Salju jatuh di semua shot luar ruangan; TIDAK di markas S7 (interior). */
export const snowAt = (f: number): number => (f >= 1163 && f < 1325 ? 0 : 1); // salju MATI di S7 (markas/tenda) — sampai `a` S8 (1325) supaya gap f1316-1324 yang menahan S7 tetap tanpa salju
/** Kilatan artileri S9: 3 kilatan di BOOM1/2/3 — naik 2 f, padam 12 f. */
export const artyAt = (f: number, i: number): number => {
  const F = [BOOM1, BOOM2, BOOM3][i] ?? 0;
  if (f < F) return 0;
  const d = f - F;
  if (d < 2) return 1;
  if (d < 14) return 1 - (d - 2) / 12;
  return 0;
};
/** S6: bola kulit ditendang bolak-balik (lintasan + pantulan kecil).
 *  Tendangan di f982 ("ball"), f~1030, f~1090 — bola BENAR-BENAR berpindah. */
const BALL_KEYS: [number, number][] = [
  [964, -1.5], [982, -1.5], [1015, 1.2], [1045, -1.0], [1085, 1.4], [1120, 0.2], [1154, 0.8],
];
export const ballAt = (f: number): { x: number; y: number; z: number } => {
  let x = BALL_KEYS[0][1], u = 0;
  for (let i = 1; i < BALL_KEYS.length; i++) {
    const [f0, x0] = BALL_KEYS[i - 1], [f1, x1] = BALL_KEYS[i];
    if (f >= f0 && f <= f1) { u = (f - f0) / Math.max(1, f1 - f0); x = x0 + (x1 - x0) * smooth(u); break; }
    x = x1; u = 0;
  }
  // pantulan kecil di tengah tiap tendangan (parabola hop)
  const hop = u > 0 && u < 1 ? 0.28 * Math.sin(Math.PI * u) : 0;
  return { x, y: 0.12 + hop, z: 0 };
};
/** Lip-sync 4,2 Hz: 0 saat tidak bicara; 0..1 mulut terbuka saat dialog.
 *  FRITZ S2, TOMMY S3 + S6, debat S8 (RAKA-1, TOMMY, RAKA-2). */
const TALK_WINDOWS: [number, number][] = [
  [FRITZ_W, FRITZ_END], [TOMMY_S3_W, TOMMY_S3_END], [TOMMY_S6_W, TOMMY_S6_END],
  [RAKA1_W, RAKA1_END], [TOMMY_S8_W, TOMMY_S8_END], [RAKA2_W, RAKA2_END],
];
export const talkAt = (f: number): number => {
  const talking = TALK_WINDOWS.some(([a, b]) => f >= a && f < b);
  if (!talking) return 0;
  return 0.35 + 0.65 * Math.abs(Math.sin(Math.PI * 4.2 * (f / FPS)));
};
export const fritzTalking = (f: number): boolean => f >= FRITZ_W && f < FRITZ_END;
export const tommyTalking = (f: number): boolean =>
  (f >= TOMMY_S3_W && f < TOMMY_S3_END) || (f >= TOMMY_S6_W && f < TOMMY_S6_END) ||
  (f >= TOMMY_S8_W && f < TOMMY_S8_END);
export const rakaTalking = (f: number): boolean =>
  (f >= RAKA1_W && f < RAKA1_END) || (f >= RAKA2_W && f < RAKA2_END);
/** plain fade-out (S10 tail f1987-2019). */
export const fadeAt = (f: number): number => {
  if (f < 1987) return 0;
  if (f >= TOTAL) return 1;
  return smooth((f - 1987) / 32);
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
export const smokeAt = (f: number): number => (f >= 1695 && f < 1842 ? 1 : 0);
export const steamAt = (_f: number): number => 0;
export const shovelAt = (f: number, start: number): number => ((f - start) % 40) / 40;
export const walkXAt = (f: number): number => rakaAt(f).x;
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
// TOMMY: parit S1 (0,0,-5) -> parapet S2 (-1,0,-3,3) -> OTS S3 (-2,0,-3,5)
// -> S4 memanjat + berjalan (-8,0,-3,5) -> (-1,0,-1) -> S5 jabat tangan
// (-0,7,0,0) -> S6 kickabout (-1,5,0,0) -> S8 duduk debat (-0,9,0,-0,9).
// POSISI BERUBAH HANYA TEPAT DI CUT (pelajaran Video 88 v1) — kecuali jalan S4.
const TOMMY_X: [number, number][] = [
  [0, 0], [158, 0], [159, -1], [374, -1], [375, -2], [608, -2], [609, -8], [640, -8],
  [792, -1], [800, -1], [801, -0.28], [963, -0.28], [964, -1.5], [1162, -1.5], [1324, -1.5], [1325, -0.6], [2018, -0.6],
];
const TOMMY_Z: [number, number][] = [
  [0, -5], [158, -5], [159, -3.3], [374, -3.3], [375, -3.5], [608, -3.5], [609, -3.5], [640, -1.5],
  [792, -1], [800, -1], [801, 0], [963, 0], [964, 0], [1162, 0], [1324, 0], [1325, -0.6], [2018, -0.6],
];
// RAKA (LEAD): S1 (1,3,0,-5) di samping Tommy -> S2 parapet (1,0,-3,3) ->
// S3 di parit di belakang Tommy (-2,0,-4,5 — DI LUAR frame OTS v2: kamera
// OTS hanya pakai SATU bahu (Tommy); Raka tetap hadir S1/S2/S4/S5/S6/S8)
// -> S4 KELUAR DULUAN (-6,0,-3,5) -> (1,0,-0,5)
// (paling jauh ke tengah = lead) -> S5 tukar hadiah (1,8,0,0,8) ->
// S6 kickabout (0,0,1) -> S8 duduk debat (0,9,0,-0,9).
const RAKA_X: [number, number][] = [
  [0, 1.3], [158, 1.3], [159, 1], [374, 1], [375, -2.0], [608, -2.0], [609, -6], [640, -6],
  [792, 1.0], [800, 1.0], [801, 1.8], [963, 1.8], [964, 0], [1162, 0], [1324, 0], [1325, 0.6], [2018, 0.6],
];
const RAKA_Z: [number, number][] = [
  [0, -5], [158, -5], [159, -3.3], [374, -3.3], [375, -4.5], [608, -4.5], [609, -3.5], [640, -1.5],
  [792, -0.5], [800, -0.5], [801, 0.8], [963, 0.8], [964, 1], [1162, 1], [1324, 1], [1325, -0.6], [2018, -0.6],
];
// FRITZ: S2 parapet (1,0,3,3) memanggil -> S3 menyanyi DI DEPAN parapet
// (0,0,2,0 — badan penuh kelihatan, bukan kepala saja; salib (0,3) 1 m di
// belakangnya, tertutup badannya) -> S4 memanjat + berjalan (-8,0,3,5) ->
// (-1,0,1) -> S5 jabat tangan (0,8,0,0,2) -> S6 kickabout (1,5,0,0) ->
// S8 duduk debat (-1,5,0,-2, punggung ke kamera).
const FRITZ_X: [number, number][] = [
  [0, 3], [158, 3], [159, 1], [374, 1], [375, 0], [608, 0], [609, -8], [640, -8],
  [792, -1], [800, -1], [801, 0.28], [963, 0.28], [964, 1.5], [1162, 1.5], [1324, 1.5], [1325, 0], [2018, 0],
];
const FRITZ_Z: [number, number][] = [
  [0, 4], [158, 4], [159, 3.3], [374, 3.3], [375, 2.0], [608, 2.0], [609, 3.5], [640, 1.5],
  [792, 1], [800, 1], [801, 0.1], [963, 0.1], [964, 0], [1162, 0], [1324, 0], [1325, -1.5], [2018, -1.5],
];
export const tommyAt = (f: number): CharState => ({ x: lerpKeys(TOMMY_X, f), y: 0, z: lerpKeys(TOMMY_Z, f), mode: "stand" });
export const rakaAt = (f: number): CharState => ({ x: lerpKeys(RAKA_X, f), y: 0, z: lerpKeys(RAKA_Z, f), mode: "stand" });
export const fritzAt = (f: number): CharState => ({ x: lerpKeys(FRITZ_X, f), y: 0, z: lerpKeys(FRITZ_Z, f), mode: "stand" });
export const generalAt = (_f: number): CharState => ({ x: -30, y: 0, z: -15.5, mode: "stand" });
export const tommyVisible = (f: number): boolean => f < 1155 || (f >= 1325 && f < 1686);
export const rakaVisible = (f: number): boolean => f < 1155 || (f >= 1325 && f < 1686);
export const fritzVisible = (f: number): boolean => (f >= 159 && f < 1155) || (f >= 1325 && f < 1686);
export const generalVisible = (f: number): boolean => f >= 1163 && f < 1316;
// compat (world.ts/cast.ts pola pabrik)
export const captainAt = tommyAt; export const welderAt = fritzAt;
export const marcusAt = tommyAt; export const amaraAt = rakaAt;
export const stoneAt = tommyAt; export const hoffmannAt = fritzAt;
export const jakeAt = tommyAt; export const lenaAt = rakaAt;
export const feyAt = tommyAt; export const clarkAt = fritzAt;
export const skinnerAt = tommyAt; export const siffreAt = tommyAt; export const timAt = rakaAt;
export const nelsonAt = tommyAt; export const auditorAt = fritzAt;
export const leoAt = rakaAt; export const alexAt = tommyAt;
export const travelerAt = tommyAt;
export const captainVisible = tommyVisible; export const welderVisible = fritzVisible;
export const marcusVisible = tommyVisible; export const amaraVisible = rakaVisible;
export const stoneVisible = tommyVisible; export const hoffmannVisible = fritzVisible;
export const jakeVisible = tommyVisible; export const lenaVisible = rakaVisible;
export const feyVisible = tommyVisible; export const clarkVisible = fritzVisible;
export const skinnerVisible = tommyVisible; export const siffreVisible = tommyVisible;
export const timVisible = rakaVisible; export const nelsonVisible = tommyVisible;
export const auditorVisible = fritzVisible; export const leoVisible = rakaVisible;
export const alexVisible = tommyVisible; export const travelerVisible = tommyVisible;
export const novaAt = (_f: number): CharState => ({ x: 0, y: 0, z: 0, mode: "stand" });
export const novaVisible = (_f: number): boolean => false;
export const repAt = (_f: number): CharState => ({ x: 0, y: 0, z: 0, mode: "stand" });
export const copyAt = (f: number): CharState => fritzAt(f);
export const walkerAt = (_i: number, _f: number): CharState => ({ x: 0, y: 0, z: 0, mode: "stand" });
export const walkerPhase = (_i: number, _f: number): number => 0;
export const pattAt = (f: number): CharState => fritzAt(f);
export const pattPhase = (_f: number): number => 0;
export const hammerK = (_f: number): number => 0;
export const STRIKE_FRAMES: number[] = [];
export const SMITH_X = 0; export const SMITH_Z = 3.4;
export const ANVIL_X = -1.2; export const ANVIL_Z = -0.8;
// ---- crowds (HARUS BANYAK — posisi seeded, deterministik) ----
export const crowdAt_pos = (i: number): [number, number] => {
  const P: [number, number][] = [
    [-2.5, -6.5], [2.5, -6.5], [-4, -5.5], [4, -5.5], [-1.5, -7], [1.5, -7],
    [-5.5, -6], [5.5, -6], [-3, -7.2], [3, -7.2],
  ];
  return P[i % P.length];
};
export const crowdSide = (i: number): boolean => i % 3 === 1;
export const crowdCard = (i: number): string => (i % 2 ? "CUP" : "BTN");
/** 4 tentara Inggris di parapet S2 (x -6..-0,5, z -4) — Tommy di (-3,-4). */
export const parapetBrit_pos = (i: number): [number, number] => {
  const P: [number, number][] = [[-6, -4], [-4.5, -4], [-1.5, -4], [-0.5, -4]];
  return P[i % P.length];
};
/** 4 tentara Jerman di parapet S2 (x 1..6, z 4) — Fritz di (3,4). */
export const parapetGer_pos = (i: number): [number, number] => {
  const P: [number, number][] = [[1, 4], [2, 4], [4.5, 4], [6, 4]];
  return P[i % P.length];
};
/** 5 tentara Jerman menyanyi di S3 (x -4..4, z 2,0 — DI DEPAN parapet
 *  (z 3,5), di tengah tanah tak bertuan: badan PENUH kelihatan, bukan
 *  kepala saja; pohon z 5,5 jadi latar di belakang mereka). */
export const singersGer_pos = (i: number): [number, number] => {
  const P: [number, number][] = [[-2, 2.0], [2, 2.0], [-3, 2.0], [4, 2.0], [-4, 2.0]];
  return P[i % P.length];
};
/** Penukar hadiah S5: Inggris di sekitar (-2,5..2,5, z -1..1,5). */
export const giftBrit_pos = (i: number): [number, number] => {
  const P: [number, number][] = [[-2.5, 0.5], [-1.5, 1.5], [2.5, -1], [-3, 1.5]];
  return P[i % P.length];
};
/** Penukar hadiah S5: Jerman di sekitar (-2,5..3, z -1,5..1,5). */
export const giftGer_pos = (i: number): [number, number] => {
  const P: [number, number][] = [[2.5, 0.5], [1.5, 1.5], [-2.5, -1], [3, -1.5]];
  return P[i % P.length];
};
/** Penggali kubur S5 di latar dekat salib (x -2..2, z 2..3). */
export const diggers_pos = (i: number): [number, number] => {
  const P: [number, number][] = [[-2, 2], [-0.5, 2.5], [1, 2], [2, 2.5]];
  return P[i % P.length];
};
/** Pemain kickabout S6 (Inggris) — v3: ditarik ke dalam (±3 -> ±2,5) supaya
 *  tidak terpotong tepi frame saat tracking. */
export const kickBrit_pos = (i: number): [number, number] => {
  const P: [number, number][] = [[-2.5, 0.5], [-1.5, -1], [1.5, 1], [2.5, -0.5]];
  return P[i % P.length];
};
/** Pemain kickabout S6 (Jerman) — v3: sama, ±3 -> ±2,5. */
export const kickGer_pos = (i: number): [number, number] => {
  const P: [number, number][] = [[2.5, 0.5], [1.5, -1], [-1.5, 1], [-2.5, -0.5]];
  return P[i % P.length];
};
/** Penonton bersorak S6 di tepi — v3: ±5 -> ±4,2 (tidak terpotong tepi). */
export const cheer_pos = (i: number): [number, number] => {
  const P: [number, number][] = [[-4.2, 2], [4.2, 2], [-4.2, -2], [4.2, -2]];
  return P[i % P.length];
};
/** Aide markas S7 (x -31 / -29 — ±1,0 m dari Jenderal, di dalam frame fov 46). */
export const aides_pos = (i: number): [number, number] => {
  const P: [number, number][] = [[-31, -15.3], [-29, -15.3]];
  return P[i % P.length];
};
/** Tentara duduk berkelompok S8 (latar). */
export const sitters_pos = (i: number): [number, number] => {
  const P: [number, number][] = [[-4, -2], [4, -2], [-4, 2], [4, 2]];
  return P[i % P.length];
};
/** Penjaga tegang S9 di parapet (Inggris z -4, Jerman z 4) — x ±1,2 m (v2.1:
 *  di ±2,5 m mereka keluar frame saat push-in (setengah-FOV horizontal hanya
 *  ~14,7°); di ±1,2 m mereka tetap di frame dari dist 12 sampai 9 m). */
export const guardsBrit_pos = (i: number): [number, number] => {
  const P: [number, number][] = [[-1.2, -4], [1.2, -4]];
  return P[i % P.length];
};
export const guardsGer_pos = (i: number): [number, number] => {
  const P: [number, number][] = [[-1.2, 4], [1.2, 4]];
  return P[i % P.length];
};
export const deckCrewAt_pos = kickBrit_pos;
export const pierCrewAt_pos = cheer_pos;
// ---- ekspresi per shot (ganti di titik emosi, jangan tahan >±4 dtk) ----
export const tommyExpr = (f: number): string => {
  if (f < 150) return "shock";                          // S1 kaget mendengarkan
  if (f < 366) return "nervous";                        // S2 mendengarkan seruan Fritz
  if (f < 600) return "relief";                         // S3 lega — mereka bernyanyi
  if (f < 792) return "stern";                          // S4 berani keluar parit
  if (f < 955) return "grin";                           // S5 hangat berjabat tangan
  if (f < 1154) return "laugh";                         // S6 tertawa main bola
  if (f < 1325) return "neutral";                       // S7 (tidak ada)
  if (f < 1405) return "neutral";                       // S8 mendengarkan klaim Raka
  if (f < 1445) return "stern";                         // S8 menantang: "Prove it."
  if (f < 1514) return "relief";                        // S8 bukti meyakinkan
  if (f < 1686) return "smile";                         // S8 santai berbagi rokok
  return "neutral";
};
export const rakaExpr = (f: number): string => {
  if (f < 150) return "smile";                          // S1 percaya diri
  if (f < 366) return "grin";                           // S2 senyum mendengar Fritz
  if (f < 600) return "smile";                          // S3 mendengarkan nyanyian
  if (f < 792) return "grin";                           // S4 LEAD — keluar duluan
  if (f < 955) return "grin";                           // S5 hangat tukar hadiah
  if (f < 1154) return "laugh";                         // S6 tertawa main bola
  if (f < 1325) return "neutral";                       // S7 (tidak ada)
  if (f < 1405) return "grin";                          // S8 menyatakan fakta dengan yakin
  if (f < 1445) return "nervous";                       // S8 ditantang Tommy
  if (f < 1514) return "grin";                          // S8 bukti menang
  if (f < 1686) return "smile";                         // S8 santai
  return "neutral";
};
export const fritzExpr = (f: number): string => {
  if (f < 366) return "grin";                           // S2 memanggil dengan hangat
  if (f < 600) return "smile";                          // S3 menyanyi
  if (f < 792) return "relief";                         // S4 lega keluar parit
  if (f < 955) return "grin";                           // S5 berjabat tangan
  if (f < 1154) return "laugh";                         // S6 tertawa main bola
  if (f < 1325) return "neutral";                       // S7 (tidak ada)
  if (f < 1686) return "smile";                         // S8 duduk mendengarkan debat
  return "neutral";
};
export const generalExpr = (_f: number): string => "angry";
export const captainExpr = tommyExpr;
export const welderExpr = fritzExpr;

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night" | "silver";
export type Crowd = "hook" | "trenches" | "trees" | "climb" | "meet" | "kick" | "hq" | "debate" | "artillery" | "dawn";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 150, light: "night", crowd: "hook", tau: (t) => t },
  { id: 2, a: 159, b: 366, light: "night", crowd: "trenches", tau: (t) => t },
  { id: 3, a: 375, b: 600, light: "night", crowd: "trees", tau: (t) => t },
  { id: 4, a: 609, b: 792, light: "silver", crowd: "climb", tau: (t) => t },
  { id: 5, a: 801, b: 955, light: "silver", crowd: "meet", tau: (t) => t },
  { id: 6, a: 964, b: 1154, light: "day", crowd: "kick", tau: (t) => t },
  { id: 7, a: 1163, b: 1316, light: "golden", crowd: "hq", tau: (t) => t },
  { id: 8, a: 1325, b: 1686, light: "silver", crowd: "debate", tau: (t) => t },
  { id: 9, a: 1695, b: 1842, light: "silver", crowd: "artillery", tau: (t) => t },
  { id: 10, a: 1851, b: TOTAL, light: "golden", crowd: "dawn", tau: (t) => t },
];
/** HARD CUT semua (gaya referensi Ricks Clips): tanpa dissolve. */
export const XFADE: Record<number, number> = {};

export const shotAt = (f: number) =>
  SHOTS.find((s) => f >= s.a && f < s.b) ??
  // GAP ANTAR-SHOT (9 frame: f150-158, 366-374, 600-608, 792-800, 955-963,
  // 1154-1162, 1316-1324, 1686-1694, 1842-1850 — jeda narasi 0,3 dtk):
  // TAHAN shot SEBELUMNYA (kamera settle di framing akhir, 9 frame statis)
  // — JANGAN fallback ke shot TERAKHIR. Bug lama (v1): fallback
  // SHOTS[SHOTS.length-1] = S10 → tiap batas shot video FLASH 0,3 dtk ke
  // kamera crane S10 (dinding parapet + pohon kecil, tanpa karakter) —
  // terbukti di still gate6 f600 + f955 (kamera S10 + cahaya shot berikut).
  // Ditemukan + diperbaiki 8 Des ~02:55 WIB (gate6).
  [...SHOTS].reverse().find((s) => s.a <= f) ?? SHOTS[0];
/** light per-FRAME (berubah hanya di cut — threshold = `a` shot berikut,
 *  supaya cahaya ikut shot yang ditahan di gap, bukan ganti 9 frame lebih
 *  awal; v1 pakai `b` shot sebelumnya → gap dapat cahaya shot berikut). */
export const lightAt = (f: number): Light =>
  f < 609 ? "night" : f < 964 ? "silver" : f < 1163 ? "day" : f < 1325 ? "golden" : f < 1851 ? "silver" : "golden";
export const layersAt = (f: number): { id: number; alpha: number }[] => [{ id: shotAt(f).id, alpha: 1 }];

// ---------------- angle plan (camera3d — GAYA KAMERA BARU full aktif) ----------------
export const BEATS: Beat[] = [
  { id: 1, kind: "hook" },
  { id: 2, kind: "establishing" },
  { id: 3, kind: "emosi" },
  { id: 4, kind: "aksi" },
  { id: 5, kind: "emosi" },
  { id: 6, kind: "aksi" },
  { id: 7, kind: "klimaks" },
  { id: 8, kind: "emosi" },
  { id: 9, kind: "klimaks" },
  { id: 10, kind: "penutup" },
];
export const ANGLE_PLAN_AUTO: AngleChoice[] = anglePlan(BEATS);
// ---- ONETAKE (Kondo 8 Des ~02:12 WIB) ----
// KONSEP KAMERA (satu kalimat tentang GAMBAR, bukan cerita):
export const CAMERA_CONCEPT =
  "Satu kamera menunggangi Raka keluar dari parit, mendekat ke jabat tangan, mengorbit debat trio, lalu terbang naik dan DIAM di atas salib, pohon, dan bola.";
// DURASI SHOT (frame): S8 terpanjang 361f (12,03 dtk) : S9 terpendek 147f
// (4,90 dtk) = 2,46x — di bawah target onetake ≥4x, TERKUNCI audio v2
// (batas shot = segmen narasi/dialog, tidak boleh diubah). Variasi tetap nyata
// (tidak ada dua shot berurutan sama panjang = bukan metronom).
export const SHOT_DURATIONS = [150, 207, 225, 183, 154, 190, 153, 361, 147, 168];
// CARRY TIAP BATAS (skor = (carried + anchored/2) / batas; lolos ≥0,5, target ≥0,75).
// 9 batas, semua carried → skor 1,00.
export const CARRY: { boundary: string; carry: string; kind: string; score: number }[] = [
  { boundary: "S1 → S2", carry: "Tommy (mendengarkan keheningan → menengok di parapet) + langit malam", kind: "carried", score: 1 },
  { boundary: "S2 → S3", carry: "Tommy (parapet → bahu OTS) + lagu Jerman (Fritz memanggil → menyanyi)", kind: "carried", score: 1 },
  { boundary: "S3 → S4", carry: "Raka (di parit → keluar DULUAN) + fajar mulai terbit", kind: "carried", score: 1 },
  { boundary: "S4 → S5", carry: "Raka (berjalan ke tengah → tukar hadiah) + rombongan yang keluar bersamanya", kind: "carried", score: 1 },
  { boundary: "S5 → S6", carry: "Trio (Tommy+Raka+Fritz) + tanah tak bertuan (jabat tangan → kickabout di tempat yang sama)", kind: "carried", score: 1 },
  { boundary: "S6 → S7", carry: "Peta garis depan di meja (prop = tempat S6) + suara narasi berlanjut tanpa putus", kind: "carried", score: 1 },
  { boundary: "S7 → S8", carry: "Arah kamera (keduanya menatap ke selatan, dari utara) + suara narasi berlanjut", kind: "carried", score: 1 },
  { boundary: "S8 → S9", carry: "Tempat (tanah tak bertuan yang sama) + cahaya fajar + parit + arah kamera (keduanya menatap selatan, dari utara)", kind: "carried", score: 1 },
  { boundary: "S9 → S10", carry: "Salib + pohon + bola (callback) + tempat yang sama + fajar keemasan", kind: "carried", score: 1 },
];
// ARAH KAMERA PER RENTANG (onetake — jangan ganti sisi tiap beat).
// DIVERIFIKASI dari kode kamera (8 Des ~03:10 WIB, gate6): az 0 = dari +z
// (utara), az 180 = dari -z (selatan); trackingSide dir "x" + side "left" =
// kamera di -z (selatan). Label arah v2.1 sempat terbalik — diperbaiki di sini.
// - Mendengarkan (S2–S3): S2 dari barat-daya (menatap timur-laut); S3 OTS
//   dari selatan di belakang Tommy (menatap utara).
// - Gencatan (S4–S6): SELATAN (menatap utara) — satu kali pindah sisi di S3→S4
//   (saat Raka keluar = titik balik cerita), lalu MENETAP di selatan S4,S5,S6.
//   (S4/S6 trackingSide side "left" = -z; S5 az 165° = dari selatan.)
// - Markas → debat (S7–S8): utara (menatap selatan) — S7 highAngle az 0 dan
//   S8 orbit startAz -10° sama-sama dari utara (carry arah kamera S7→S8).
// - Penutup (S9→S10): S9 menatap selatan (dari utara, az 0, artileri), S10
//   crane menatap utara (dari selatan, az 180) — balik arah dimotivasi reveal
//   panorama, bukan tiap beat. (S8→S9 searah: keduanya menatap selatan.)
export const ANGLE_PLAN: { id: number; angle: string; move: string; note: string; curve: string; inFrame: string }[] = [
  { id: 1, angle: "low CU", move: "lowAngle + PUSH-IN 18%", note: "hook — TOMMY BESAR 60-70% mendengarkan keheningan, kata 'SILENT!' f0, cahaya lilin jauh berkilau, FOV 38 | GERAK: push-in ke wajah 2,6->2,13 m (sesekali ke karakter)", curve: "smootherstep (glide lembut) — kaki kamera cubicInOut", inFrame: "wajah Tommy utuh (kepala tidak terpotong) + ekspresi 'SILENT!'" },
  { id: 2, angle: "medium wide (dua parit)", move: "pushIn3d (az -135, elev 10°)", note: "dua parit berhadapan + FRITZ melambai + TOMMY + RAKA menengok, dialog FRITZ lip-sync f307-366, FOV 50 | GERAK v2: dolly-in RENDAH 12->9 m masuk ke garis depan (jalan-jalan), elev 35->10", curve: "smootherstep (dolly-in)", inFrame: "Tommy + Raka + Fritz + dua parit + pohon Natal" },
  { id: 3, angle: "OTS satu bahu", move: "ots + PUSH-IN 18%", note: "pohon Natal kecil berlilin (nyala hangat — bloom TIDAK wajib, aturan cahaya 8 Des 03:07) + Jerman menyanyi DI DEPAN parapet (badan penuh), penyanyi #2 memegang HARMONIKA 3D (ref 15), Fritz (0,2,0), dialog TOMMY lip-sync f549-600, FOV 46 | GERAK v2: push-in OTS behind 4,2->3,4 m; bahu Tommy sliver tepi kiri saja", curve: "smootherstep (push-in OTS)", inFrame: "penyanyi + Fritz + pohon berlilin (bahu OTS boleh di tepi, penyanyi TIDAK boleh keluar)" },
  { id: 4, angle: "side tracking", move: "trackingSide", note: "RAKA KELUAR DULUAN + TOMMY + FRITZ memanjat keluar parit dan BERJALAN maju (posisi berpindah), jejak kaki di salju, FOV 50 | GERAK v2.1: tracking 6,0 m jalan bareng Raka (jalan-jalan), eyeH 3,2 (kaki kelihatan)", curve: "sineInOut (follow — tatap 0,1 dtk di depan Raka)", inFrame: "Raka (lead, badan penuh setelah keluar) + pengikut di belakangnya" },
  { id: 5, angle: "medium three-quarter", move: "pushIn3d (az 165)", note: "jabat tangan TOMMY–FRITZ DI TENGAH frame (kontak, f850) + RAKA tukar hadiah + penggalian kubur, salib jadi LATAR di belakang, FOV 46 | GERAK v2.1: push-in 7,5->5 m dari SELATAN (menatap utara, satu sisi dengan S4/S6)", curve: "smootherstep (push-in)", inFrame: "jabat tangan (dua tangan bertemu) + wajah Tommy + Fritz + Raka" },
  { id: 6, angle: "side tracking", move: "trackingSide", note: "BOLA ditendang bolak-balik (ballAt), tentara berlari + 1 TERPELESET f1096, dialog TOMMY lip-sync f1128-1154, TANPA gawang/wasit/skor, FOV 50 | GERAK: tracking mengikuti bola", curve: "sineInOut (follow — tatap 0,1 dtk di depan bola)", inFrame: "bola + tentara berlari (bola TIDAK boleh keluar frame)" },
  { id: 7, angle: "high (eye-level)", move: "highAngle + PUSH-IN 20%", note: "markas — GENERAL membanting meja (f1233, kertas perintah 3D beterbangan dari meja, teks TERBACA), peta MILITER asli + lentera + aide ±1,0 m + dressing HQ (papan peta, mantel, bedroll, kursi jatuh), FOV 46 | GERAK v3: push-in ke wajah Jenderal (eye-level 2,0 m, dist 3,9 m, lookY 1,35) + shake di bantingan", curve: "smootherstep (push-in) + expoOut snap di bantingan f1233 (shake, t80 0,23)", inFrame: "wajah Jenderal + meja + peta + lentera + 2 aide (tanpa area kosong lebar)" },
  { id: 8, angle: "orbit 75°", move: "orbit3d", note: "DEBAT: RAKA menyatakan fakta (lip-sync f1325-1404) -> TOMMY menantang (f1407-1444) -> RAKA bukti (f1447-1513), duduk di pagar kawat + rokok 3D + asap 3D, FOV 46 | GERAK v3: orbit 75° mengitari trio (jalan-jalan), radius 3,8, target centroid trio [0,0,-0,9], tinggi 2,0", curve: "smootherstep (orbit 75°)", inFrame: "trio (Tommy + Raka + Fritz) — ketiganya TIDAK boleh keluar frame selama orbit" },
  { id: 9, angle: "wide", move: "pushIn3d", note: "Natal 1915 — 3 MERIAM LAPANGAN 18-pounder 3D (ref 14) menembak di horizon (f1733/1770/1836): kilatan API 3D (kerucut + inti + percikan + cincin kejut) + kolom asap 3D + SHAKE kamera di tiap ledakan, parit SEPI perayaan, FOV 50 | GERAK v2.1: push-in 12->9 m ke garis depan (penjaga besar, ±1,2 m)", curve: "smootherstep (push-in) + shake di BOOM1/2/3", inFrame: "3 meriam + 3 kilatan api + penjaga di parapet (penjaga TIDAK boleh keluar frame)" },
  { id: 10, angle: "crane up", move: "craneUp + REST", note: "callback — salib + pohon + bola dalam satu frame, golden hour fajar, fade out f1987-2019, FOV 50 | GERAK: crane up 1,6->5,5 m (terbang kayak pesawat) lalu REST diam f1971-2019 (1,6 dtk)", curve: "smootherstep (crane) → settle spring ζ 0,7 → REST 100% diam", inFrame: "3 salib + 3 pohon + bola (ketiganya dalam satu frame)" },
];

// ---------------- camera ----------------
// FOV OVERRIDE (Kondo 7 Des ~15:57 WIB): CU 35-40, medium 45-50, wide 50.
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

// S1 hook — LOW ANGLE CU: TOMMY (0,0,-5) dari utara (az 180), dist 2,6,
// fov 38 (CU 35-40) — kepala+torso ~67% frame. Latar: parapet + langit
// malam + titik cahaya lilin jauh (pohon Jerman, bloom).
// GERAK v2: PUSH-IN ke karakter (creep 0,18 — 2,6 -> 2,13 m, wajah membesar
// ~22%): "sesekali ke karakternya" di momen hening.
const S1 = toCamFn(lowAngle([0, 0, -5], 2.6, 0.9, { azDeg: 180, lookY: 1.05, fov: 38, creep: 0.18 }), 0, 150);
// S2 — MEDIUM WIDE dua parit, dari barat-daya (az -135), push-in 12 -> 9 m,
// elev 10° (RENDAH, bukan drone), fov 50 (wide): parit Inggris kiri-bawah
// (TOMMY + RAKA + 4 british BESAR), tanah tak bertuan tengah, parit Jerman
// kanan-atas (FRITZ melambai + 4 german + pohon Natal).
// GERAK v2: DOLLY-IN rendah masuk ke garis depan (12 -> 9 m, 25%) —
// "jalan-jalan" masuk adegan; elev 35 -> 10: langit di atas, bukan tanah.
const S2 = toCamFn(pushIn3d([0, 0, -1], 12, 9, 6.9, { azDeg: -135, elevDeg: 10, lookY: 1.2, fov: 50 }), 159, 207);
// S3 — OTS SATU BAHU: lensa di belakang bahu TOMMY (-2,0,-3,5) menatap
// penyanyi Jerman + Fritz di z 2,0 + pohon (z 5,5), fov 46.
// GERAK v2: PUSH-IN OTS (creep 0,18 — behind 4,2 -> 3,4 m efektif) ke penyanyi.
// FRAMING v2: behind 3,0 -> 4,2 + perp 0,6 -> 2,0 = bahu Tommy KECIL, sliver
// di tepi kanan (bukan balon blur tengah); eyeH 1,9 -> 2,2 (lihat ke bawah,
// penyanyi penuh di atas parapet). Raka TIDAK di foreground S3 (di parit
// belakang Tommy, luar frame) — hadir jelas di S1/S2/S4/S5/S6/S8.
const S3 = toCamFn(ots([0, 0, 3.0], "right", { shoulderPos: [-2, 0, -3.5], behind: 4.2, perp: 2.0, eyeH: 2.2, lookY: 1.0, fov: 46, creep: 0.18 }), 375, 225);
// S4 — SIDE TRACKING mengikuti RAKA (lead) yang memanjat keluar parit lalu
// berjalan ke timur (target = posisi Raka per frame); kamera di sisi utara
// (side left, dist 6,5, eyeH 2,6 — lewat di atas parapet, kaki kelihatan),
// fov 50 (wide).
// GERAK v2.1: TRACKING mengikuti aksi (kamera JALAN BARENG Raka ~7 m ke
// tengah) — "jalan-jalan" dengan subjek; sideDist 6,0 + eyeH 3,2: garis
// pandang ke kaki Raka melewati revetment (1,1 m) — kaki kelihatan sejak
// keluar parit, bukan melayang di atas tembok. ONETAKE chase: lookAhead 0,1 dtk
// (tatap 3 frame di depan Raka, sineInOut).
const S4 = toCamFn(trackingSide((t: number) => {
  const p = rakaAt(609 + t * FPS);
  return [p.x, 0, p.z] as V3;
}, 1.4, 6.1, { dir: "x", sideDist: 6.0, side: "left", eyeH: 3.2, lookY: 0.9, fov: 50, lookAhead: 0.1 }), 609, 183);
// S5 — MEDIUM THREE-QUARTER push-in (fov 46): jabat tangan TOMMY–FRITZ di
// tengah, RAKA tukar hadiah, penggalian kubur + salib di latar.
// GERAK v2.1: PUSH-IN ke jabat tangan (7,5 -> 5 m, 33%) dari az 165° (SELATAN —
// satu sisi dengan S4/S6, aturan onetake satu arah per rentang gencatan).
// Dari selatan, lengan terlihat dari samping (profil, tangan bertemu jelas),
// salib + penggalian jadi LATAR di belakang pasangan (bukan foreground tengah),
// tentara hadiah sisi utara keluar frame (sudut >14,7°).
const S5 = toCamFn(pushIn3d([0, 0, 0], 7.5, 5, 5.13, { azDeg: 165, elevDeg: 10, lookY: 0.9, fov: 46 }), 801, 154);
// S6 — SIDE TRACKING mengikuti BOLA (target = ballAt per frame); kamera di
// sisi selatan (dist 6, eyeH 2,6 — di atas parapet), fov 50 (wide).
// ONETAKE chase: lookAhead 0,1 dtk (tatap 3 frame di depan bola, sineInOut).
const S6 = toCamFn(trackingSide((t: number) => {
  const b = ballAt(964 + t * FPS);
  return [b.x, 0, b.z] as V3;
}, 1.45, 6.33, { dir: "x", sideDist: 6, side: "left", eyeH: 2.6, lookY: 0.6, fov: 50, lookAhead: 0.1 }), 964, 190);
// S7 — HIGH ANGLE markas: kamera eye-level Jenderal (tinggi 2,0 m, dist 3,9 m),
// az 0 (dari utara, sisi terbuka), lookY 1,35 (tatap WAJAH marah, bukan meja),
// fov 46. Jenderal di tengah meja + lentera kanan + 2 aide (±1,0 m).
// GERAK v2: PUSH-IN ke Jenderal (creep 0,20 — makin dekat saat ia membanting
// meja) — "sesekali ke karakternya"; dist 5,0 -> 4,2 + tinggi 3,2 -> 2,0:
// meja jadi pita bawah (bukan 40% frame), lantai gelap menyusut.
// v3: dist 4,2 -> 3,9 + lookY 1,5 -> 1,35 (rapatkan frame, isi area kosong)
// + kertas perintah 3D (world.ts papers) + dressing HQ.
const S7 = toCamFn(highAngle([-30, 0, -14], 3.9, 2.0, { azDeg: 0, lookY: 1.35, fov: 46, creep: 0.2 }), 1163, 153);
// S8 — ORBIT 75° mengelilingi trio duduk debat (centroid trio [0,0,-0,9]),
// radius 3,8, fov 46 — signature move video ini (debat mendorong mekanisme).
// GERAK v2: ORBIT LEBIH LEBAR (60 -> 75°, startAz -10°) — "jalan-jalan"
// mengitari trio; radius 3,5 -> 3,2 + tinggi 1,6 -> 2,0: trio lebih besar,
// foreground tanah menyusut, jalur bersih dari pohon.
// v3: target [0,0,0] -> [0,0,-0,9] (centroid trio: Tommy/Raka z -0,6, Fritz
// z -1,5) + radius 3,2 -> 3,8 — Raka TIDAK terpotong tepi saat orbit
// (setengah-FOV horizontal hanya ~13,4° di fov 46; di radius 3,2 trio ±0,6 m
// sudah di tepi frame).
const S8 = toCamFn(orbit3d([0, 0, -0.9], 3.8, 2.0, 75, 12.03, { startAzDeg: -10, lookY: 1.0, fov: 46 }), 1325, 361);
// S9 — WIDE push-in (fov 50): garis depan Natal 1915, kilatan artileri di
// horizon selatan (meriam Inggris di belakang garis Inggris, z -16),
// parit sepi perayaan.
// GERAK v2.1: PUSH-IN ke garis depan (12 -> 9 m, 25%) + elev 7° — penjaga
// Jerman ~40% frame (bukan kepala kecil di tepi), kilatan + langit dominan,
// parapet menipis. Penjaga di ±1,2 m (bukan ±2,5 m) supaya tetap di frame
// selama push-in. Target [0,0,1].
const S9 = toCamFn(pushIn3d([0, 0, 1], 12, 9, 4.9, { azDeg: 0, elevDeg: 7, lookY: 1.3, fov: 50 }), 1695, 147);
// S10 — CRANE UP: naik 1,6 -> 5,5 m membuka panorama tanah tak bertuan fajar
// (salib + pohon + bola), fov 50 (wide).
// ONETAKE REST: crane selesai naik di f1971 (120 frame), lalu HOLD 48 frame
// (1,6 dtk ≥ 1 dtk) kamera 100% DIAM di puncak — rest sejati sebelum payoff
// (callback) + fade-out. u dipetakan 168 -> 120 frame (clamp menahan di 1).
const S10crane = craneUp([0, 0, 0], 1.6, 5.5, 5.6, { dist: 9, azDeg: 180, lookY: 0.8, fov: 50 });
const S10 = toCamFn((u: number) => S10crane(Math.min(1, (u * 168) / 120)), 1851, 168);

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1 }],
  2: [{ f: 159, s: S2 }],
  3: [{ f: 375, s: S3 }],
  4: [{ f: 609, s: S4 }],
  5: [{ f: 801, s: S5 }],
  6: [{ f: 964, s: S6 }],
  7: [{ f: 1163, s: S7 }],
  8: [{ f: 1325, s: S8 }],
  9: [{ f: 1695, s: S9 }],
  10: [{ f: 1851, s: S10 }],
};

// ---- ONETAKE (Kondo 8 Des ~02:12 WIB): shake saat benturan + rest sejati ----
// SHAKE: bantingan meja Jenderal (f1233) + 3 ledakan artileri S9 (f1733 /
// 1770 / 1836 — v3, Kondo 8 Des ~04:33: ledakan HARUS ada shake kamera +
// SFX sinkron; aturan lama "artileri TIDAK digoyang" DICABUT).
// Decay eksponensial (expoOut, t80 0,23), seed tetap (deterministik, tanpa
// Math.random), amplitudo px dibagi zoom (di kedalaman, shake mengecil —
// dihitung di world.ts dari pxW).
export const SHAKES: { f: number; ampPx: number; dur: number; seed: number }[] = [
  { f: 1233, ampPx: 4, dur: 7, seed: 7 },
  { f: 1733, ampPx: 5, dur: 10, seed: 11 },
  { f: 1770, ampPx: 5, dur: 10, seed: 12 },
  { f: 1836, ampPx: 6, dur: 12, seed: 13 },
];
const hash01 = (n: number, seed: number) => {
  const x = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
/** offset shake (px layar, x/y) di frame f — 0 di luar jendela benturan. */
export const shakeAt = (f: number): { x: number; y: number } => {
  for (const s of SHAKES) {
    const d = f - s.f;
    if (d < 0 || d >= s.dur) continue;
    const decay = Math.pow(0.55, d); // expoOut decay
    return {
      x: (hash01(d, s.seed) * 2 - 1) * s.ampPx * decay,
      y: (hash01(d, s.seed + 13) * 2 - 1) * s.ampPx * decay,
    };
  }
  return { x: 0, y: 0 };
};
// REST SEJATI (onetake): S10 crane mendarat di puncak (f1971) lalu kamera
// 100% DIAM 48 frame (1,6 dtk ≥ 1 dtk) sampai fade-out — sebelum payoff
// (callback salib+pohon+bola). Tanpa creep, tanpa float, tanpa drift.
export const REST = { a: 1971, b: 2019 };
/** envelope float handheld: 1 normal, sstep ke 0 dalam 12 frame sebelum rest,
 *  0 selama rest (float WAJIB NOL di rest — onetake). */
export const floatEnv = (f: number): number => {
  if (f >= REST.a) return 0;
  if (f >= REST.a - 12) {
    const u = (f - (REST.a - 12)) / 12;
    return 1 - (u * u * (3 - 2 * u)); // smoothstep ke 0
  }
  return 1;
};

// Kompat: tidak ada kick ledakan di video ini (skill TANPA GETAR).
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
