// Timeline of the "What Was In The Sand?" short — Video 75, Global, True Toon
// Tales; our version of Ricks Clips "What Was In The Sand?" (OLs-InoExc4,
// 2025-09-01, 1:15) — HARUS MIRIP SEKALI: beat, shot, warna, pacing, hook
// sama; hanya karakter stickman kita, dunia 3D kita, voice kita, dan CTA yang
// beda. Vertical 9:16, 720x1280, 30 fps, 2082 frames (69.4 s voice History
// speed 130, words.json: ~/cartoon-shorts-10/what-was-in-the-sand/voice/
// words.json, 270 kata, last word "day." ends 69.05 s; pace 3.89 kata/dtk,
// DALAM gate 3.5-4.1).
// NARASI (yang direkam — ground truth = words.json):
// "Every day, one man walks out into the desert and pokes holes in the sand
// with his sword. Then he sweeps the sand back over the holes with his shoe.
// But one morning, the sand in front of him starts to sink — straight down.
// The man starts shouting, and his whole team comes running. They grab their
// shovels and dig like mad. And find... nothing. An empty well. They have not
// had a drop of water in two days. So the captain picks up a stone and drops
// it in. It lands with a dry, hollow thud. But something at the bottom
// catches his eye, so he orders the man to climb down. They are trapped in
// the desert. There is no other choice. Down at the bottom, there is nothing.
// And just as he is about to climb back up, he sees a wet patch on the wall,
// on his right. A single drop of water, falling from the rock. He shouts for
// a container. They lower an old tin can, and he catches the drops, one by
// one. It is not much. But it is all they have. He asks for more cans, and
// after three hours of work, they have filled about two cups of water. He
// tells them to raise it up slowly. Very slowly. But there is a problem. Nine
// men, and only two cups of water. So the captain orders: three mouthfuls
// each. No more. And yet, those three mouthfuls are enough. Enough to give
// nine thirsty men hope to keep going. Subscribe, like, and share for a new
// true story every day!"
// FAKTA (terverifikasi 4 Des 2026 — Wikipedia "Sahara (1943 American film)"
// + doctormacro + thedigitalbits): adegan dari film Sahara (1943), dir.
// Zoltán Korda, Humphrey Bogart sebagai Sgt. Joe Gunn. Sgt. Maj. Tambul (Rex
// Ingram, Sudan Defence Force) turun ke sumur Bir Acroma, Libya 1942,
// mengumpulkan tetesan air di mess tin; tiap orang 3 tegukan. Film
// diadaptasi dari insiden di film Soviet The Thirteen (1936) / novel Patrol
// (Philip MacDonald). Honesty note di UPLOAD_PACKAGE.md menyebut ini.
// Shots timed to the voice words; camera grammar = REFERENSI Ricks Clips:
// mostly STATIS per shot + slow push-in halus + HARD CUT (tanpa dissolve).
// GAYA CAMERA 3D (video pertama sistem penuh, perintah Kondo 4 Des ~23:22):
// tiap shot 3 lapisan (FG prop 1-3 m + MG subjek tajam + BG dunia/langit),
// parallax terasa, rotasi sudut via anglePlan (helper camera3d.ts) — SATU
// signature move (S13 crane up), sisanya push-in pelan + hard cut.
// Every visual reaction lands 0-3 frames before its word. NO camera shake
// anywhere, except ONE deliberate 7 f impact kick saat pasir runtuh (f 288).
//
// WORLD LAYOUT (metres, y=0 ground) — HARUS SAMA dengan build.ts / cast.ts /
// world.ts (agen build/cast memakai konstanta di file ini sebagai sumber
// kebenaran tunggal: WELL_C, WELL_R, WELL_DEPTH, POKE_AT, CAPTAIN_AT, DIG_POS):
// - Sumur di (0,0): lubang r=1.15, dalam 6.2 m (lantai y=-6.2), bibir batu
//   r=1.5 tinggi 0.5; tripod kayu di atas sumur (apex (0,2.8,0)); tali dari
//   apex turun ke dasar sumur (pusat (0,y,0)); tetesan di dinding TIMUR
//   (+x, x=1.1, y=-5.3); Tambul di dasar di (0,-6.2,0.2).
// - Tambul menusuk pasir di (2.4,0,3.2), menghadap sumur; titik tusuk
//   (1.9,0,2.6); kapten di (2.8,0,-1.5) (sisi timur, dekat tumpukan batu
//   (3.4,0,-2.2)); 8 tentara menggali di cincin r=3.6 m mengelilingi sumur.
// - Gurun: tanah pasir 800x800 (lubang di sumur), bukit pasir r=45-90 m,
//   mesa 120-200 m, batu 24x r=4-45 m, rumput kering 48x r=3-50 m,
//   sekop tertancap, kaleng tua, cangkir logam, gulungan tali di bibir sumur.
// Camera safety: no tall prop within 5 m of any EXTERIOR camera path —
// enforced by check-clearance.py (interior sumur dikecualikan: dinding sumur
// ADALAH set, bukan prop — kamera interior memang di dalam sumur).
//
// 15 SHOT (rencana BENAR, dari SCRIPT.md — cocok dengan timing kata):
// S1 hook low angle: Tambul menusuk pasir dengan pedang (punch "sword."
// f~110); S2 side tracking: pedang + sepatu menyapu pasir; S3 top-down:
// pasir tenggelam → sinkhole (kick f288); S4 OTS: teriakan + kapten + tim
// lari masuk; S5 orbit: 9 tentara menggali; S6 high angle: sumur kosong dari
// atas; S7 three-quarter: kapten ambil batu → lempar → thud kering (batu
// jatuh 645-678, mendarat TEPAT di "lands." f678); S8 wide → crane down:
// perintah turun + Tambul menuruni sumur; S9 crane: dasar sumur kosong →
// lihat bercak basah di dinding kanan; S10 push-in macro: tetesan jatuh,
// tangan menadah; S11 worms-eye: kaleng tua diturunkan, kumpulkan tetesan;
// S12 high angle: kaleng-kaleng, tuang, 3 jam → 2 cangkir; S13 SIGNATURE
// crane up: tali menaikkan kaleng hati-hati dari gelap ke terang; S14 OTS →
// close-up cangkir: perintah 3 tegukan; S15 push-in ke wajah: minum, lega,
// harapan + end card (f1985).
// "Sahara 1943 / Tambul / Bir Acroma / 3 tegukan" = FAKTA terverifikasi.
// Tambul, kapten, 7 tentara lain adalah tokoh film (bukan fiksi kita).
//
// BATAS FRAME — digeser ke ujung kata terdekat (pola SHC, dari words.json):
// S1 0-134 | S2 135-215 | S3 216-319 | S4 320-401 | S5 402-506 | S6 507-575 |
// S7 576-740 | S8 741-937 | S9 938-1115 | S10 1116-1186 | S11 1187-1334 |
// S12 1335-1546 | S13 1547-1722 | S14 1723-1830 | S15 1831-2082 (TOTAL).
//
// RIG CHECK (every script action: BISA, or "Stage it as"):
// - "pokes holes in the sand with his sword" -> pedang Fx di tangan kanan
//   Tambul, ujung menusuk pasir (pokeAt) — BISA (Fx + pose stand).
// - "sweeps the sand back over the holes with his shoe" -> sepatu + semburan
//   pasir Fx (sweepAt) — BISA.
// - "the sand ... starts to sink — straight down" -> cincin gelap membesar
//   + debu runtuh (sinkAt) + SATU kick f288 — BISA (Fx + kick).
// - "his whole team comes running" -> 8 tentara lari masuk (walker, side
//   march, phase = jarak/1.6) — BISA (walk cycle skill).
// - "dig like mad" -> penggali bob + sekop Fx + semburan pasir (digAt) — BISA.
// - "picks up a stone and drops it in... dry, hollow thud" -> batu Fx di
//   tangan kapten → jatuh bebas 645-678 → debu + thud di f678 ("lands.") —
//   BISA (rockAt/rockY, sinkron kata).
// - "orders the man to climb down" -> Tambul menuruni tali (climbY) +
//   crane down mengikuti — BISA.
// - "a wet patch on the wall, on his right" -> bercak basah 3D di dinding
//   timur sumur + kilau — BISA (build.ts).
// - "A single drop of water, falling from the rock" -> tetesan Fx jatuh
//   30 f/siklus (dripAt) + tangan menadah — BISA.
// - "lower an old tin can... catches the drops" -> kaleng Fx di tali
//   (canY) + tetesan masuk kaleng — BISA.
// - "after three hours of work... two cups" -> tuang kaleng ke kaleng
//   (pourAt) + cangkir terisi (cupsFill) — BISA (Fx + cut S12a/S12b).
// - "raise it up slowly" -> kaleng naik (canY, smootherstep) + SIGNATURE
//   crane up S13 mengikuti kaleng — BISA.
// - "three mouthfuls each" -> kapten memerintah (S14a OTS) + close-up dua
//   cangkir (S14b) — BISA.
// - "those three mouthfuls are enough... hope to keep going" -> Tambul
//   minum, mata terpejam, lega (S15 push-in) + tim minum di BG — BISA.
// - CTA voice over end card — BISA (end card overlay dari ENDCARD_START).
//
// TABEL KONTINUITAS (every change happens ON SCREEN in the named setup):
// - Tambul: menusuk (S1) -> menyapu (S2) -> mundur kaget (S3) -> teriak
//   (S4) -> mengawasi gali (S5-S6) -> dekat kapten (S7) -> turun sumur (S8)
//   -> dasar sumur (S9-S11) -> bibir sumur (S12-S15). Sorban putih + kemeja
//   khaki + pedang (S1-S2 saja) — outfit sama di semua shot.
// - Kapten: di belakang Tambul (S4 OTS) -> bibir sumur (S5-S13) -> perintah
//   (S14) -> minum (S15). Baret hitam + seragam khaki — outfit sama.
// - 7 tentara lain: lari masuk (S4) -> menggali (S5-S7) -> mengawasi (S8)
//   -> menuang/menarik tali (S12-S13) -> mendengar perintah (S14) -> minum
//   (S15). Seragam khaki + topi dinas — outfit sama (variasi skin/kumis).
// - Kaleng tua: di bibir sumur (S7) -> diturunkan (S11) -> di dasar (S11)
//   -> dinaikkan (S13) -> dituang (S12b/S13). Cangkir: kosong (S12) -> terisi
//   (S13 akhir) -> di tangan (S14b/S15).
// - Langit: siang terik cerah di SEMUA shot (aslinya tetap siang terang);
//   matahari tidak melompat di tengah shot; cahaya berubah hanya saat cut
//   (tidak ada cut cahaya di video ini — semua "day").
import { orbit3d, craneUp, craneDown, trackingSide, lowAngle, highAngle, ots, pushIn3d, anglePlan, toCamFn } from "./camera3d";
// CATATAN VENDOR (5 Des 2026): camera3d.ts adalah SALINAN dari
// src/assets/camera/camera3d.ts — repo render TIDAK berisi src/assets/,
// jadi helper ini WAJIB ikut di folder komposisi (render GitHub 47391616385
// gagal bundling: Can't resolve '../../assets'). Isi identik dengan aslinya.

export const FPS = 30;
export const TOTAL = 2082; // 69.40 s voice (69.38 s); end card overlays from f 1985
export const D0 = 0; // ground (m)
export const ENDCARD_START = 1985; // "Subscribe," 66.15 s: Subscribe + Like + Share (visual only)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
/** smootherstep — SAMA dengan helper camera3d (sinkron gerakan kaleng S13
 *  dengan craneUp yang pakai smootherstep di dalam). */
export const sstep = (x: number) => { const u = clamp01(x); return u * u * u * (u * (6 * u - 15) + 10); };

// ---------------- shared world constants (single source of truth) ----------------
// Well centre (x,z), shaft radius, depth; east wall x = +WELL_R (wet patch).
export const WELL_C: [number, number] = [0, 0];
export const WELL_R = 1.15;
export const WELL_DEPTH = 6.2; // floor y = -6.2
export const RIM_R = 1.5;
export const TRIPOD_APEX: V3 = [0, 2.8, 0];
export const POKE_AT: [number, number] = [2.4, 3.2];   // Tambul pokes the sand here
export const POKE_PT: [number, number] = [1.9, 2.6];   // sword tip hits the sand here
export const CAPTAIN_AT: [number, number] = [2.8, -1.5]; // captain stands here (east rim)
export const STONE_PILE: [number, number] = [3.4, -2.2]; // pile of stones the captain picks from
export const CAN_SPOT: [number, number] = [-2.2, 1.8];  // rope coil + spare cans + cups (west rim)
export const DRIP_AT: V3 = [1.1, -5.3, 0]; // wet patch on the EAST wall, inside the shaft
export const SHAFT_FLOOR = -6.2;
// 8 digging soldiers on a ring r=3.6 m around the well (angles avoid Tambul's
// spot SE and the captain's spot E; S5 orbit passes at r=8, FG props r=6.2).
export const DIG_POS: [number, number][] = [
  [3.12, 1.8], [1.8, 3.12], [-1.8, 3.12], [-3.12, 1.8],
  [-3.12, -1.8], [-1.8, -3.12], [1.8, -3.12], [0.4, -3.58],
];
// Run-in starts (S4): same 8 men, radius 10 m, same bearings.
export const RUN_START: [number, number][] = [
  [8.66, 5.0], [5.0, 8.66], [-5.0, 8.66], [-8.66, 5.0],
  [-8.66, -5.0], [-5.0, -8.66], [5.0, -8.66], [1.1, -9.94],
];

// ---------------- story beats (frames at 30 fps, from words.json) ----------------
export const EVERY = 2;       // "Every" 0.05 s — hook starts
export const SWORD = 110;     // "sword." 3.68 s — hook punch word (first line)
export const THEN = 135;      // "Then" 4.49 s — sweep
export const BUT_SINK = 216;  // "But" 7.21 s — sand starts to sink
export const SHOUT = 320;     // "The" 10.67 s — man starts shouting
export const DIG = 402;       // "They" 13.39 s — grab shovels, dig like mad
export const NOTHING = 507;   // "And" 16.89 s — find... nothing
export const EMPTY = 540;     // "An empty well." 17.99 s
export const THIRSTY = 576;   // "They have not had a drop..." 19.20 s (S7 starts)
export const STONE = 645;     // "drops it in" ~21.50 s — captain RELEASES the stone
export const LANDS = 678;     // "lands" 22.61 s — stone hits the dry bottom (+ thud)
export const EYE = 741;       // "But" 24.71 s — something at the bottom catches his eye
export const TRAPPED = 851;   // "They" 28.37 s — trapped, no other choice
export const DOWN = 938;      // "Down" 31.25 s — down at the bottom, nothing
export const WETPATCH = 989;  // "And just as..." 32.95 s — sees the wet patch
export const DROP = 1116;     // "A" 37.21 s — a single drop of water
export const CONTAINER = 1187; // "He" 39.57 s — shouts for a container
export const CAN = 1229;      // "They" 40.95 s — lower an old tin can
export const NOTMUCH = 1335;  // "It" 44.51 s — it is not much
export const MORECANS = 1404; // "He" 46.81 s — asks for more cans
export const RAISE = 1547;    // "He" 51.55 s — raise it up slowly
export const PROBLEM = 1631;  // "But" 54.35 s — there is a problem
export const NINE = 1667;     // "Nine" 55.55 s — nine men, two cups
export const ORDER = 1723;    // "So" 57.43 s — three mouthfuls each
export const ENOUGH = 1831;   // "And" 61.03 s — those three mouthfuls are enough
export const HOPE = 1904;     // "Enough" 63.47 s — hope to keep going
export const SUBSCRIBE = 1985; // "Subscribe," 66.15 s — CTA voice starts
export const DAY = 2072;      // "day." 69.05 s — last word

// ---------------- animated world state (0..1, no pop-in anywhere) ----------------
/** no white flash in this video (no explosion, no lightning) */
export const FLASHES: number[] = [];
export const flashAt = (_f: number): number => 0;
/** sword poke 0 (up) .. 1 (tip in the sand): S1, one poke per 20 f — the
 *  sword dips as "pokes holes" lands; holds between pokes. */
export const pokeAt = (f: number): number => {
  if (f < 0 || f >= 135) return 0;
  const ph = ((f % 20) / 20);
  return Math.sin(ph * Math.PI);
};
/** shoe sweep 0..1: S2, one sweep stroke across the shot (sand spray follows
 *  the shoe); the sand is smoothed back over the holes. */
export const sweepAt = (f: number): number => {
  if (f < 135 || f >= 216) return 0;
  return smooth((f - 135) / 81);
};
/** sinkhole opens 0 (flat sand) .. 1 (hole open, sand collapsed): S3 — the
 *  ground gives way 240-300 ("starts to sink — straight down"), dust + dark
 *  ring grow with it; the ONE kick lands at f 288 (mid-collapse). */
export const sinkAt = (f: number): number => {
  if (f < 240) return 0;
  if (f < 300) return smooth((f - 240) / 60);
  return 1;
};
/** team run-in 0 (far, r=10 m) .. 1 (at the dig ring): S4 — they sprint in
 *  320-385 and arrive digging by "dig" (f 402). */
export const runAt = (f: number): number => {
  if (f < 320) return 0;
  if (f < 385) return smooth((f - 320) / 65);
  return 1;
};
/** dig cycle 0..1 (shovel bob + sand puffs): S5, one dig stroke per 18 f —
 *  shovel bites, sand flies, repeat. Never stops mid-shot. */
export const digAt = (f: number): number => {
  if (f < 402 || f >= 741) return 0;
  return ((f - 402) % 18) / 18;
};
/** stone 0 (in the captain's hand) .. 1 (released, falling): released at
 *  f 645 ("drops it in"), free-falls to the dry bottom, lands at f 678
 *  ("lands.") — the word and the thud are the SAME frame. */
export const rockAt = (f: number): number => (f >= 645 && f < 678 ? 1 : 0);
export const rockY = (f: number): number => {
  if (f < 645) return 0.9; // in the captain's raised hand (above the rim)
  if (f >= 678) return SHAFT_FLOOR + 0.15; // resting on the dry bottom
  const u = (f - 645) / 33;
  return 0.9 - 7.25 * u * u; // free fall: 7.25 m in 33 f
};
/** Tambul climbs down the rope: y 0.5 (rim) .. -5.6 (near the bottom) —
 *  starts f 780 (just after the order), arrives f 920, just before S9. */
export const climbY = (f: number): number => {
  if (f < 780) return 0.5;
  if (f < 920) return 0.5 - 6.1 * smooth((f - 780) / 140);
  return -5.6;
};
/** droplet fall 0..1 (phase of one falling drop, 30 f cycle): S10-S11 — a
 *  drop forms on the rock, falls, lands in the can; then the next forms. */
export const dripAt = (f: number): number => {
  if (f < 1116 || f >= 1547) return 0;
  return ((f - 1116) % 30) / 30;
};
/** tin can height on the rope: lowered 1187-1230 (rim 0.9 -> under the drip
 *  -5.0), holds collecting 1230-1546, RISES 1547-1722 (S13, smootherstep —
 *  syncs with the S13 craneUp, same curve), rests on the rim after. */
export const canY = (f: number): number => {
  if (f < 1187) return 0.9;
  if (f < 1230) return 0.9 - 5.9 * smooth((f - 1187) / 43);
  if (f < 1547) return -5.0;
  if (f < 1722) return -5.0 + 5.9 * sstep((f - 1547) / 175);
  return 0.9;
};
/** pouring 0..1: S12b — can-to-can pour stream pulses (one pour per 24 f);
 *  the cups fill across S12-S13 (cupsFill 0..1, full by "two cups" f 1546). */
export const pourAt = (f: number): number => {
  if (f < 1421 || f >= 1547) return 0;
  return 0.55 + 0.45 * Math.sin(((f - 1421) / 24) * Math.PI * 2);
};
export const cupsFill = (f: number): number => {
  if (f < 1421) return 0;
  if (f < 1546) return smooth((f - 1421) / 125);
  return 1;
};
/** Tambul drinks 0 (cup down) .. 1 (cup at mouth): S15 — cup rises
 *  1831-1870, drinks with eyes closed, lowers 1950-2000 (end card already
 *  up since 1985, visual only). */
export const drinkAt = (f: number): number => {
  if (f < 1831) return 0;
  if (f < 1870) return smooth((f - 1831) / 39);
  if (f < 1950) return 1;
  if (f < 2000) return 1 - smooth((f - 1950) / 50);
  return 0;
};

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
/** Tambul (white turban, khaki shirt/shorts): pokes (S1) -> sweeps (S2) ->
 *  steps back shocked (S3) -> shouts (S4) -> watches the dig (S5-S7) ->
 *  climbs down (S8) -> bottom of the well (S9-S11) -> back at the rim
 *  (S12-S13) -> listens (S14) -> drinks (S15). Hard cuts hide repositioning
 *  (S7->S8 rim, S11->S12 back up the rope). */
const TAMBUL_X: [number, number][] = [
  [0, 2.4], [740, 2.4], [741, 0], [937, 0], [938, 0], [1334, 0], [1335, 1.8], [2082, 1.8],
];
const TAMBUL_Z: [number, number][] = [
  [0, 3.2], [740, 3.2], [741, 0.2], [937, 0.2], [938, 0.2], [1334, 0.2], [1335, 1.6], [2082, 1.6],
];
export const tambulAt = (f: number): CharState => {
  const mode = f < 135 ? "poke" : f < 216 ? "sweep" : f < 320 ? "shock" : f < 402 ? "shout"
    : f < 741 ? "watch" : f < 938 ? "climb" : f < 1116 ? "look" : f < 1187 ? "catch"
    : f < 1335 ? "collect" : f < 1547 ? "watch" : f < 1723 ? "careful" : f < 1831 ? "listen" : "drink";
  const y = f >= 741 && f < 938 ? climbY(f) : f >= 938 && f < 1335 ? SHAFT_FLOOR : 0;
  return { x: lerpKeys(TAMBUL_X, f), y, z: lerpKeys(TAMBUL_Z, f), mode };
};
/** Captain (black beret, khaki uniform): behind Tambul for the OTS (S4) ->
 *  east rim (S5-S13) -> orders (S14) -> drinks (S15). */
export const captainAt = (f: number): CharState => {
  const mode = f < 402 ? "shock" : f < 576 ? "direct" : f < 645 ? "pickup" : f < 678 ? "throw"
    : f < 741 ? "look" : f < 938 ? "order" : f < 1547 ? "watch" : f < 1723 ? "careful"
    : f < 1831 ? "order" : "drink";
  // QA still S4: kapten HARUS di (3.6,4.6) selama S4 (bahu OTS) — teleport
  // f<320 -> (2.8,-1.5) membuat kamera OTS menatap ruang kosong. Pindah
  // ke sumur HANYA selama S5 (402-507, lerp halus), bukan hard cut di 320.
  const u = clamp01((f - 402) / 105);
  const x = 3.6 + (2.8 - 3.6) * smooth(u), z = 4.6 + (-1.5 - 4.6) * smooth(u);
  return { x, y: 0, z, mode };
};
/** One of the 8 soldiers: runs in (S4, runAt) -> digs (S5-S7) -> watches /
 *  rests at the rim (S8-S15). Position lerps start->dig with runAt; the
 *  hard cut at 402 hides the last step. */
export const soldierAt = (i: number, f: number): CharState => {
  const s = RUN_START[i % 8], d = DIG_POS[i % 8];
  const u = runAt(f);
  const mode = f < 402 ? "run" : f < 741 ? "dig" : f < 1335 ? "watch" : f < 1547 ? "pour" : f < 1723 ? "pull" : f < 1831 ? "listen" : "drink";
  // after the dig the men gather at the rim (S8+): ease from dig ring to rim
  const rim: [number, number] = [d[0] * 0.85, d[1] * 0.85];
  const g = f < 741 ? 0 : f < 800 ? smooth((f - 741) / 59) : 1;
  const x = (s[0] + (d[0] - s[0]) * u) * (1 - g) + rim[0] * g;
  const z = (s[1] + (d[1] - s[1]) * u) * (1 - g) + rim[1] * g;
  return { x, y: 0, z, mode };
};

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night" | "silver";
export type Crowd = "poke" | "sweep" | "sink" | "shout" | "dig" | "empty" | "stone" | "climb" | "bottom" | "drip" | "can" | "cans" | "raise" | "order" | "drink";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 135, light: "day", crowd: "poke", tau: (t) => t },       // hook low: Tambul pokes holes with his sword
  { id: 2, a: 135, b: 216, light: "day", crowd: "sweep", tau: (t) => t },    // side tracking: sword + shoe sweep the sand
  { id: 3, a: 216, b: 320, light: "day", crowd: "sink", tau: (t) => t },     // top-down: sand sinks — sinkhole (kick f288)
  { id: 4, a: 320, b: 402, light: "day", crowd: "shout", tau: (t) => t },    // OTS: shout + captain + team runs in
  { id: 5, a: 402, b: 507, light: "day", crowd: "dig", tau: (t) => t },      // orbit: 9 men dig like mad
  { id: 6, a: 507, b: 576, light: "day", crowd: "empty", tau: (t) => t },    // high angle: the empty well from above
  { id: 7, a: 576, b: 741, light: "day", crowd: "stone", tau: (t) => t },    // 3/4: captain picks up a stone, drops it, dry thud
  { id: 8, a: 741, b: 938, light: "day", crowd: "climb", tau: (t) => t },    // wide -> crane down: order + climb down the well
  { id: 9, a: 938, b: 1116, light: "day", crowd: "bottom", tau: (t) => t },  // crane: bottom of the well, nothing — wet patch
  { id: 10, a: 1116, b: 1187, light: "day", crowd: "drip", tau: (t) => t },  // push-in macro: a single drop falls
  { id: 11, a: 1187, b: 1335, light: "day", crowd: "can", tau: (t) => t },   // worms-eye: old tin can collects the drops
  { id: 12, a: 1335, b: 1547, light: "day", crowd: "cans", tau: (t) => t },  // high angle: more cans, pour, 3 hours, two cups
  { id: 13, a: 1547, b: 1723, light: "day", crowd: "raise", tau: (t) => t }, // SIGNATURE crane up: can rises, dark -> light
  { id: 14, a: 1723, b: 1831, light: "day", crowd: "order", tau: (t) => t }, // OTS -> cups CU: three mouthfuls each
  { id: 15, a: 1831, b: TOTAL, light: "golden", crowd: "drink", tau: (t) => t }, // push-in to face: drink, relief, hope + end card — GOLDEN HOUR (resep Ricks: ganti cahaya di beat akhir; day -> golden)
];
/** HARD CUT semua (gaya Ricks Clips): tanpa dissolve. XFADE kosong. */
export const XFADE: Record<number, number> = {};

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => [{ id: shotAt(f).id, alpha: 1 }];

// ---------------- camera — GAYA CAMERA 3D (helper camera3d.ts) ----------------
// Rotasi sudut disusun anglePlan() dari 15 beat (dijalankan 4 Des ~23:40 WIB
// via esbuild+node — hasil di bawah). Jaminan anglePlan: tidak ada dua shot
// berurutan dari sudut sama; 12 sudut berbeda dipakai (min 5).
// SATU OVERRIDE (terdokumentasi): S12 anglePlan = "dutch" -> diganti HIGH.
// Alasan: Dutch hanya untuk momen tidak nyaman (skill); S12 adalah montase
// menuang yang tenang. high ≠ worms-eye (S11) dan ≠ top-down (S13), jadi
// rotasi tetap valid; sudut berbeda tetap 11.
// SIGNATURE MOVE: S13 craneUp mengikuti kaleng naik dari gelap sumur ke
// terang (anglePlan: top-down — ujung gerakan memang top-down).
// Interior sumur (S8b-S11): kamera ≤0,9 m dari sumbu sumur (r=1,15 m);
// FG interior = dinding sumur + tali (0,3-1 m dari lensa).
export type BeatKind = "hook" | "establishing" | "aksi" | "emosi" | "klimaks" | "penutup";
export const BEATS: { id: number; kind: BeatKind }[] = [
  { id: 1, kind: "hook" }, { id: 2, kind: "aksi" }, { id: 3, kind: "klimaks" },
  { id: 4, kind: "emosi" }, { id: 5, kind: "aksi" }, { id: 6, kind: "establishing" },
  { id: 7, kind: "emosi" }, { id: 8, kind: "aksi" }, { id: 9, kind: "klimaks" },
  { id: 10, kind: "emosi" }, { id: 11, kind: "aksi" }, { id: 12, kind: "establishing" },
  { id: 13, kind: "klimaks" }, { id: 14, kind: "emosi" }, { id: 15, kind: "penutup" },
];
export const ANGLE_PLAN = anglePlan(BEATS);
// anglePlan output (verifikasi): 1 low, 2 side-tracking, 3 top-down, 4 ots,
// 5 orbit, 6 high, 7 three-quarter, 8 wide, 9 crane, 10 push-in, 11 worms-eye,
// 12 dutch->high (OVERRIDE), 13 top-down, 14 ots, 15 push-in.
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => Shot };
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
const mix = (a: Cam, b: Cam, k: number): Cam => ({
  pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k) as V3, look: a.look.map((v, i) => v + (b.look[i] - v) * k) as V3,
  fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k,
});
const full = (c: Shot): Cam => ({ fov: 40, roll: 0, ...c });
const run = (keys: Key[], f: number) => {
  let cur = full(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.cut ? full(k.s(f)) : mix(cur, full(k.s(f)), glide((f - k.f) / (k.dur ?? 24)));
  }
  return cur;
};
const T = (f: number) => f / FPS;

// S1 hook — lowAngle (CAM29): lensa 0,5 m mendongak ke Tambul — subjek BESAR,
// pedang + pasir terbaca, sumur + bukit pasir di latar. FG: batu + rumput
// kering 2,1 m dari lensa (2.4,0,6.3).
// QA still S1: dist 4,2 + lookY 1,2 memotong kaki Tambul (bidang karakter
// 2,16 m = 75% frame) — kamera ditarik ke 5,4 m + lookY 0,95 supaya utuh.
const S1a = toCamFn(lowAngle([2.4, 0, 3.2], 5.4, 0.5, { azDeg: 0, lookY: 0.95, creep: 0.06 }), 0, 135);
// S2 — trackingSide: kamera meluncur pelan ke barat melewati Tambul (0,5 m/dtk),
// pedang + sepatu tetap di tengah. FG: rumput kering di jalur lensa.
const S2a = toCamFn(trackingSide([2.8, 0, 3.6], 0.5, 2.7, { dir: "-x", sideDist: 2.8, side: "right", eyeH: 1.6, lookY: 1.0 }), 135, 81);
// S3 — top-down: pushIn3d elevasi 82° turun pelan ke lubang (13 -> 10,5 m).
// FG: batu bibir lubang di tepi frame; MG: lingkaran pasir runtuh.
const S3a = toCamFn(pushIn3d([1.9, 0, 2.6], 13, 10.5, 3.47, { azDeg: 0, elevDeg: 82, lookY: 0 }), 216, 104);
// S4 — ots: lensa di belakang bahu kanan kapten, menatap wajah Tambul yang
// berteriak; bahu/baret kapten di tepi frame (FG manusia); tim lari masuk
// di BG. QA still S4: target HARUS posisi Tambul yang sebenarnya (2.4,3.2)
// — target lama (2.9,4.2) membuat Tambul 21° off-axis, di luar frame.
const S4a = toCamFn(ots([2.4, 0, 3.2], "right", { shoulderPos: [3.6, 0, 4.6], behind: 2.5, eyeH: 1.7, lookY: 1.2, creep: 0.04 }), 320, 82);
// S5 — orbit3d: kamera mengorbit sumur 60° (-30° -> +30°) di radius 8 m,
// tinggi 2 m; penggali di r=3,6 m jadi MG, batu/sekop di r=6,2 m jadi FG yang
// melesat (parallax), bukit pasir BG.
const S5a = toCamFn(orbit3d([0, 1, 0], 8, 2.0, 60, 3.5, { startAzDeg: -30, lookY: 1.0 }), 402, 105);
// S6 — highAngle: dari tenggara atas menatap ke bawah ke lubang sumur yang
// gelap. FG: batu bibir sumur tepi bawah frame. QA still S6: kaki tripod
// mendominasi frame — kamera dinaikkan (5,5 -> 6,5 m) supaya kaki tripod
// jatuh lebih rendah di frame.
const S6a = toCamFn(highAngle([0, 0, 0], 3.5, 6.5, { azDeg: 20, lookY: 0.3, creep: 0.05 }), 507, 69);
// S7 — three-quarter: pushIn3d ke kapten (az 40°); S7b cut f645: highAngle di
// atas sumur saat batu jatuh; S7c cut f678: push-in ke wajah kapten (thud).
const S7a = toCamFn(pushIn3d([2.8, 0, -1.5], 5.2, 4.6, 5.47, { azDeg: 40, elevDeg: 8, lookY: 1.1 }), 576, 164);
const S7b = toCamFn(highAngle([0, 0, 0], 2.5, 6, { azDeg: 0, lookY: 0, creep: 0.03 }), 645, 95);
const S7c = toCamFn(pushIn3d([2.8, 0, -1.5], 2.6, 2.2, 2.07, { azDeg: 20, elevDeg: 5, lookY: 1.35 }), 678, 62);
// S8 — wide: pushIn3d fov 46 dari barat-daya, sumur + tripod + tim seutuhnya.
// S8b cut f851: craneDown mengikuti Tambul menuruni tali (target = fungsi
// posisi Tambul; kamera 0,8 m dari sumbu sumur — di dalam lubang r=1,15).
const S8a = toCamFn(pushIn3d([0, 0, 0], 11, 9.5, 6.53, { azDeg: -35, elevDeg: 12, lookY: 1.0, fov: 46 }), 741, 197);
const S8b = toCamFn(craneDown((t: number) => [-0.3, climbY(851 + t * 30), 0.2] as V3, 1.5, -4.5, 2.87, { dist: 1.0, azDeg: 0, lookY: 0.5, fov: 55 }), 851, 86);
// S9 — crane: S9a craneDown tiba di dasar sumur; S9b cut f1011: close-up
// wajah Tambul kaget (target = kepala, dist 1,15->1,0 m, az 135° dari
// tenggara = 3/4 depan — radius kamera ≤1,02 m dari sumbu, di dalam sumur
// r=1,15); S9c cut f1060: macro bercak basah di dinding timur (az -90°,
// dari barat menatap timur, dist 0,9->0,7).
// QA: SATU frame tidak bisa memuat kepala + patch (jarak 1,35 m, lebar frame
// maks ~0,9 m di dalam sumur) — S9b lama (target tengah, lookY 0,9) membuat
// kepala Tambul OUT frame (ndcX -2,11). Pecah jadi dua cut = pola cutaway resep.
// QA2: S9b v2 (dist 0,75, az -45°) TERLALU rapat — cuma mata + sorban,
// mulut/dagu terpotong (kepala 0,54 m vs frame 0,59 m). v3: az 135° + dist
// 1,15 m → kepala utuh (top +0,55, dagu -0,45).
const S9a = toCamFn(craneDown([0, -6.2, 0.2], -2, -4.8, 2.4, { dist: 0.7, azDeg: -90, lookY: 0.6, fov: 55 }), 938, 72);
const S9b = toCamFn(pushIn3d([0, -4.5, 0.2], 1.15, 1.0, 1.63, { azDeg: 135, elevDeg: 0, lookY: 0, fov: 46 }), 1011, 49);
const S9c = toCamFn(pushIn3d([1.1, -5.3, 0], 1.9, 1.7, 1.83, { azDeg: -60, elevDeg: 0, lookY: 0, fov: 46 }), 1060, 55);
// S10 — push-in macro: ke tetesan di dinding timur (az -70° supaya lensa
// tidak menabrak tali di pusat sumur); tangan menadah di bawah frame.
// QA still S10: kartu tetesan 0,45 m terlalu tinggi (tetesan di tepi atas
// frame, tidak kelihatan) + tangan di tepi bawah terpotong — target
// digeser ke tengah tetesan-tangan (-5,5 m), dist 1,2 m.
const S10a = toCamFn(pushIn3d([1.0, -5.5, 0], 1.7, 1.2, 2.33, { azDeg: -70, elevDeg: -5, lookY: 0 }), 1116, 70);
// S11 — worms-eye: lensa di lantai sumur (-5,9 m) mendongak ke kaleng + tali
// + cahaya dari atas; bahu Tambul di tepi bawah frame (FG).
const S11a = toCamFn(lowAngle([0, -4.6, 0], 0.9, -5.9, { azDeg: -90, lookY: 0.9, creep: 0.05 }), 1187, 147);
// S12 — high (OVERRIDE dari dutch): dari atas menatap bibir sumur — tangan
// menuang kaleng ke kaleng; apex tripod jadi FG di garis pandang.
// QA (debug numerik): look lama (0,0) membuat kaleng + tuang OUT frame
// (can A ndcX -1,01, pour -1,02) — subjek S12 justru kaleng/tuang, bukan
// tengah sumur. Look digeser ke kaleng [-0,5, 0,45]: kaleng + tuang IN di
// sepertiga kiri (-0,52), sumur utuh (rim N 0,87). Tim (r=3,24 m) memang di
// luar frame di high angle ini — mereka tampil di S11/S13/S14.
const S12a = toCamFn(highAngle([-0.5, 0, 0.45], 4, 7, { azDeg: 30, lookY: 0.5, creep: 0.05 }), 1335, 211);
// S13 — SIGNATURE craneUp: kamera naik mengikuti kaleng (target = fungsi
// canY, kurva smootherstep sama dengan canY) dari y=-4,5 (dalam sumur gelap)
// ke y=6 (di atas bibir, terang) — 0,8 m dari sumbu tali.
const S13a = toCamFn(craneUp((t: number) => [0, canY(1547 + t * 30), 0] as V3, -4.5, 6, 5.83, { dist: 0.8, azDeg: 20, lookY: 0.5 }), 1547, 175);
// S14 — ots: bahu tentara di depan, kapten memerintah; S14b cut f1776:
// push-in close-up dua cangkir di tangan kapten. QA: shoulderPos HARUS
// posisi tentara yang sebenarnya (DIG_POS[0] x 0,85 = (2.65,1.53)) —
// (1.2,0.5) lama berdiri di bibir sumur, bukan posisi tentara.
// QA2 (debug numerik esbuild): target.y 1,2/1,25 DOUBLE-COUNT — ots/pushIn3d
// menambah eyeH/lookY di atas target.y, jadi look lama di 2,4 m (0,5 m di
// atas kepala kapten) + kamera di 2,9 m → kapten kecil di bawah frame,
// cangkir OUT. Target.y HARUS 0. S14a behind 1,6 -> 2,5 (bahu kapten S4a
// setengah terpotong di tepi kiri: kepala ndcX -0,78 ± lebar 0,57).
// S14b az 30 -> 10 + lookY 1,25 (cangkir terpusat: L -0,89 / R +0,65).
const S14a = toCamFn(ots([2.8, 0, -1.5], "right", { shoulderPos: [2.65, 0, 1.53], behind: 2.5, eyeH: 1.7, lookY: 1.2, creep: 0.04 }), 1723, 107);
const S14b = toCamFn(pushIn3d([2.8, 0, -1.5], 2.4, 2.0, 1.8, { azDeg: 10, elevDeg: 5, lookY: 1.25 }), 1776, 54);
// S15 — penutup: slow push-in 8,4 dtk ke wajah Tambul yang minum, mata
// terpejam, lega; tim minum di BG; end card naik f1985.
const S15a = toCamFn(pushIn3d([1.8, 1.5, 1.6], 3.2, 2.0, 8.37, { azDeg: 10, elevDeg: 5, lookY: 0 }), 1831, 251);

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }],
  2: [{ f: 135, s: S2a }],
  3: [{ f: 216, s: S3a }],
  4: [{ f: 320, s: S4a }],
  5: [{ f: 402, s: S5a }],
  6: [{ f: 507, s: S6a }],
  7: [
    { f: 576, s: S7a },
    { f: 645, cut: true, s: S7b },
    { f: 678, cut: true, s: S7c },
  ],
  8: [
    { f: 741, s: S8a },
    { f: 851, cut: true, s: S8b },
  ],
  9: [
    { f: 938, s: S9a },
    { f: 1011, cut: true, s: S9b },
    { f: 1060, cut: true, s: S9c },
  ],
  10: [{ f: 1116, s: S10a }],
  11: [{ f: 1187, s: S11a }],
  12: [{ f: 1335, s: S12a }],
  13: [{ f: 1547, s: S13a }],
  14: [
    { f: 1723, s: S14a },
    { f: 1776, cut: true, s: S14b },
  ],
  15: [{ f: 1831, s: S15a }],
};

// impact kick: SATU kick saat pasir runtuh (f 288, tengah S3 "straight
// down"), decay 7 f. Tidak ada shake lain di mana pun.
const KICKS: [number, number][] = [[288 / FPS, 1.0]];
export const kickAt = (t: number) => {
  let a = 0;
  for (const [t0, g] of KICKS) {
    const n = Math.floor((t - t0) * FPS + 1e-6);
    if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5;
  }
  return a;
};
export const camAt = (id: number, f: number): Cam => {
  const c = run(CAMS[id], f), a = kickAt(T(f));
  if (!a) return c;
  const d: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
  const L = Math.hypot(...d), h = Math.hypot(d[0], d[2]) || 1;
  const m = (3 / 640) * Math.tan((c.fov * Math.PI) / 360) * L * a;
  return { ...c, look: [c.look[0] - (d[2] / h) * m, c.look[1] + 0.6 * m, c.look[2] + (d[0] / h) * m], roll: c.roll + a * 0.004 };
};
export const keyEnd = (id: number, f: number) => {
  let e = 0;
  for (const k of CAMS[id]) if (f >= k.f) e = k.f + (k.cut ? 0 : k.dur ?? 24);
  return Math.max(f, e);
};

// ---------------- lens: EASY version has NO depth of field (all shots sharp) ----------------
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [{ f: 0, cInf: 0 }];
export const dofAt = (_f: number) => ({ cInf: 0, focus: undefined as ((f: number) => V3) | undefined });
export const focusAt = (id: number, f: number): V3 => camAt(id, f).look;

export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number };
export const FG: Fg[] = [];
