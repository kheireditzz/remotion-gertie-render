// Timeline of the Self-Healing Concrete short — "The Concrete That Heals
// Itself" (Video 74, Global, True Toon Tales; mengikuti video referensi
// menara air SEDEKAT MUNGKIN per perintah Kondo 4 Des 2026 — beat, shot,
// warna, pacing, hook sama; hanya karakter/dunia/voice/CTA yang beda).
// Vertical 9:16, 720x1280, 30 fps, 1733 frames (57.76 s voice History speed
// 140, words.json: ~/cartoon-shorts-10/self-healing-concrete/voice/words.json,
// 220 words, last word "day." ends 57.72 s; pace 3.81 kata/dtk, DALAM gate).
// NARASI (yang direkam — versi Jonkers, ground truth = words.json):
// "A builder in Holland mixed living germs into wet concrete — and the
// concrete healed itself. In 2006, a scientist named Henk Jonkers asked a
// strange question. Concrete always cracks. So what if concrete could fix its
// own cracks, the way skin heals a cut? His answer was alive. He mixed
// millions of tiny bacteria into the wet concrete, along with their favourite
// food. Then the bacteria fell asleep inside the walls, and nobody could see
// them. Years later, the town's water tower sprang a leak. Water dripped
// through the cracks, and the mayor called the repairman. The repairman
// circled every crack with chalk. He drilled one tiny hole — and the water
// rushed in. And the water woke the bacteria up. Awake at last, they ate the
// food Jonkers had hidden for them, and turned it into limestone. Stone,
// grown from the inside. The limestone filled the cracks. The leak slowed...
// and stopped. The tower had healed itself. The mayor came to see it. He
// tapped the wall. Dry. The cracks were gone — sealed by living stone. Today,
// self-healing concrete is real. The tiny germs can sleep for two hundred
// years, waiting for a crack. One day, our bridges and towers may heal their
// own wounds, just like we do. Subscribe, like, and share for a new true
// story every day!"
// Naskah: Henk Jonkers, Delft 2006 — bakteri + kalsium laktat di beton basah,
// tidur di dinding, bangun saat air masuk retakan, mengubah makanan jadi
// kalsit (batu kapur) yang menutup retakan. Fakta terverifikasi (Smithsonian,
// TU Delft, RILEM 2019): retakan sampai 0,8 mm, spora tidur sampai 200 tahun,
// uji dunia nyata pertama gardu penjaga pantai, Basilisk 2014.
// Shots timed to the voice words; camera grammar = REFERENSI menara air:
// mostly STATIS per shot + slow push-in halus + HARD CUT (tanpa dissolve).
// Gerakan kamera pro dipakai HEMAT, hanya untuk beat yang butuh, dengan angka
// dari skill: CAM03 push-in, OBJ01 push-in objek, CAM30 high angle, CAM07
// crane up, CAM38 push to close-up. JANGAN whip pan / crash zoom / orbit
// gratisan. Every visual reaction lands 0-3 frames before its word. NO camera
// shake anywhere (skill TANPA GLITCH/TANPA GETAR), except ONE deliberate 7 f
// impact kick when the water bursts in (f 850, "rushed").
// NOTE: voice recognition menulis "Hank Junkers" (words.json) — naskah yang
// benar "Henk Jonkers"; subtitle memakai naskah, bukan hasil whisper.
//
// WORLD LAYOUT (metres, y=0 ground) — HARUS SAMA dengan build.ts / cast.ts /
// world.ts (agen build/cast memakai konstanta di file ini sebagai sumber
// kebenaran tunggal: TOWER_C, TOWER_R, FACE_X, PUMP, BENCH, MIXER, CAT_AT):
// - Plaza: x -30..+30, z -20..+20 (ubin besar + garis nat).
// - Menara air silinder krem BESAR, pusat (-14,0,-14), radius 6, tinggi 16;
//   muka timur (x=-8) tempat kapur / bor / tetesan. Pagar jeruji rendah di
//   timur menara (x=-3.5, z -16..-10, tinggi 1,0) — foreground S4b.
// - Pompa air biru (6,0,4). Meja kerja tukang repair (10,0,-2).
//   Mixer beton (4,0,0). Kucing oranye di (7,0,5).
// - Rumah-rumah di tepi plaza (utara z=-24, timur x=28, selatan z=24,
//   barat x=-28). Bangunan melengkung + kolom + balkon bundar (18,0,-22).
// - Pohon berlapis di tepi plaza, bangku, lampu.
// Camera safety: no tall prop within 5 m of any camera path — enforced in
// world.ts (camClear) and verified by check-clearance.py.
//
// 12 SHOT (rencana BENAR, dari SCRIPT.md — cocok dengan timing kata):
// S1 hook ember bakteri hijau dituang, low angle, push-in (punch "itself."
// f89); S2 wide plaza (menara, wali kota + wanita koran di pompa); S3 pekerja
// mengaduk mixer (bakteri hijau di beton basah); S4 dinding menara, bakteri
// tidur -> bocor lewat jeruji (pekerja + wali kota melihat tetesan); S5
// close-up tangan melingkari retakan dengan kapur; S6 two-shot dinding penuh
// lingkaran kapur + bor + air menyembur; S7 meja kerja + bor + kucing di
// pompa; S8 close-up bor menembus dinding, air menyembur masuk; S9 CUTAWAY
// BERSIH dinding + 6 lingkaran kapur, tanpa karakter; S10 MACRO CUTAWAY
// honeycomb + bakteri menyala + kristal batu kapur tumbuh; S11 tukang repair
// tersenyum + wali kota mengetuk dinding — kering; S12 golden hour pekerja
// + menara + end card.
// "Henk Jonkers / bakteri / 0,8 mm / 200 tahun" = FAKTA terverifikasi.
// Tokoh kota (pekerja, wali kota, tukang repair, wanita koran, kucing) adalah
// tokoh fiksi ala referensi — bungkus cerita untuk ilmu yang nyata.
//
// BATAS FRAME — CATATAN QA (4 Des 2026): angka bulat di brief koreksi
// (120/300/630/780/900/1050/1200/1350/1530/1710) MEMBELAH KATA di tengah
// ("2006," 117-131, "cracks," 293-301, "water" 627-632, "crack" 779-786,
// "bacteria" 894-902, "Stone," 1045-1052, "tower" 1199-1205, "by" 1346-1351,
// "for" 1526-1531, "true" 1705-1711). Batas di bawah digeser ke ujung kata
// terdekat (maks. 9 f: 120->111, 300->301, 630->633, 780->786, 900->902,
// 1050->1052, 1200->1205, 1350->1351, 1530->1531, 1710->1711) — isi tiap shot
// dan urutannya TETAP sama seperti rencana benar. S12 tinggal 22 f (ekor
// "day.") — by design, end card sudah naik sejak f1662.
//
// RIG CHECK (every script action: BISA, or "Stage it as"):
// - "mixed living germs into wet concrete" -> pekerja menuang ember hijau ke
//   beton basah (ember Fx + cairan hijau Fx, pourAt) — BISA (pour pose).
// - "bacteria fell asleep inside the walls" -> dinding menara: titik-titik
//   hijau kecil (bakteri) di dalam beton, lalu meredup (tidur, bacteriaAt=0)
//   — BISA (macro Fx, dots fade; S4a).
// - "water tower sprang a leak" -> tetesan air biru dari retakan di dinding
//   menara (dripAt, siklus 24 f) — BISA.
// - "circled every crack with chalk" -> tangan tukang repair menggambar
//   lingkaran kapur di dinding (chalkAt 0..1, 6 lingkaran CHALK_CIRCLES muncul
//   mengikuti tangan) — BISA (hand Fx + circle Fx).
// - "drilled one tiny hole" -> bor dipegang dua tangan, mata bor menyentuh
//   dinding, debu + air menyembur (drillAt + waterJetAt + kick f850) — BISA.
// - "bacteria woke up... turned it into limestone" -> MACRO CUTAWAY: bakteri
//   hijau menyala (bacteriaAt 0->1) + kristal putih tumbuh menutup retakan
//   (limestoneAt 0->1) — BISA (cutaway bersih, animasi tumbuh).
// - "The mayor... tapped the wall. Dry." -> wali kota mengetuk dinding dengan
//   buku jari (knockAt), lalu tersenyum — BISA (knock + grin expr). CATATAN:
//   suara "tapped" (f1264) jatuh di S9 (cutaway bersih, TANPA karakter) —
//   ketukan VISUAL ada di S11 (f1560/1574/1588), saat wali kota + tukang
//   repair tampil. knockAt mencakup kedua jendela.
// - CTA voice over end card — BISA (end card overlay dari ENDCARD_START).
//
// TABEL KONTINUITAS (every change happens ON SCREEN in the named setup):
// - Pekerja: hook menuang ember (S1) -> mengaduk mixer (S3) -> melihat bocor
//   (S4b) -> close-up akhir golden hour (S12). Outfit sama (helm kuning,
//   overall hijau).
// - Wali kota: di pompa (S2) -> melihat bocor (S4b) -> two-shot lingkaran
//   kapur (S6) -> mengetuk dinding (S11). Outfit sama (topi tinggi hitam,
//   jas biru, selempang merah).
// - Tukang repair: melingkari kapur (S5) -> two-shot (S6) -> meja kerja +
//   bor (S7) -> mengebor (S8) -> tersenyum + bor di sisi (S11). Outfit sama
//   (topi coklat, kemeja kotak merah, kumis).
// - Wanita koran: di pompa (S2) saja. Kucing oranye: di pompa (S7b) saja.
// - Ember bakteri: di tangan pekerja (S1) -> di mixer (S3). Bor: di meja
//   (S7) -> di tangan tukang repair (S6b, S8, S11).
// - Langit: siang hangat (S1-S11) -> golden hour (S12). Matahari tidak
//   melompat di tengah shot; cahaya berubah hanya saat cut.
//
// POSISI KARAKTER — CATATAN (4 Des 2026): koordinat tugas awal menaruh
// pekerja + wali kota S4 di (-6,0,-8) yang sama, dan wali kota S6 di
// (-6,0,-10) — ketiganya 44-52° di luar sumbu kamera 9:16 (horizontal
// half-fov cuma ~12°), jadi TIDAK PERNAH masuk frame. Posisi di bawah sudah
// digeser ke garis pandang kamera (pekerja S4b (-6.2,0,-12.6), wali kota S4b
// (-5,0,-13.6), wali kota S6 (-6.8,0,-11.8)) — cast.ts / world.ts WAJIB
// memakai fungsi di file ini, bukan angka tugas awal.
export const FPS = 30;
export const TOTAL = 1733; // 57.76 s voice (57.72 s); end card overlays from f 1662
export const D0 = 0; // ground (m)
export const ENDCARD_START = 1662; // "Subscribe," 55.40 s: Subscribe + Like + Share (visual only)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- shared world constants (single source of truth) ----------------
// Tower centre (x,z), radius, height; east face x = -14 + 6 = -8.
export const TOWER_C: [number, number] = [-14, -14];
export const TOWER_R = 6;
export const TOWER_H = 16;
export const FACE_X = -8; // east face of the tower (chalk / drill / drip)
export const PUMP: [number, number] = [6, 4];   // blue water pump
export const BENCH: [number, number] = [10, -2]; // repairman's workbench
export const MIXER: [number, number] = [4, 0];   // concrete mixer
export const CAT_AT: [number, number] = [7, 5];  // orange cat (by the pump)
// 6 chalk circles on the tower east face (x = FACE_X, y up, z along the face)
export const CHALK_CIRCLES: V3[] = [
  // Cluster 3x2 di CELAH antar-kolom menara (z -13.4..-12.2, y 1.05/1.75).
  // Kolom timur menara di (-7.4,-14) r=0.36 menutupi semua kartu di z≈-14
  // (QA ronde 2: lingkaran/macro/wali kota S11 hilang di balik kolom).
  // x=-7.88: 12 cm di depan muka menara (anti z-fight).
  [-7.88, 1.05, -13.4], [-7.88, 1.75, -13.4], [-7.88, 1.05, -12.8],
  [-7.88, 1.75, -12.8], [-7.88, 1.05, -12.2], [-7.88, 1.75, -12.2],
];
export const DRIP_AT: V3 = [-7.88, 1.6, -13.0]; // crack the water drips from (di celah, 12 cm off the wall)

// ---------------- story beats (frames at 30 fps, from words.json) ----------------
export const MIXED = 17;      // "mixed" 0.58 s — "...mixed living germs..."
export const GERMS = 32;      // "germs" 1.08 s — "...living germs into..."
export const ITSELF = 89;     // "itself." 2.96 s — hook punch word (first line)
export const IN = 111;        // "In" 3.70 s — "In 2006, a scientist..."
export const Y2006 = 117;     // "2006," 3.90 s
export const JONKERS = 155;   // "Hank" 5.18 s — Jonkers is named (voice says "Hank")
export const QUESTION = 190;  // "question." 6.34 s — "...asked a strange question."
export const CRACKS = 235;    // "cracks," 7.84 s — "Concrete always cracks."
export const CUT_Q = 329;     // "cut?" 10.98 s — "...skin heals a cut?"
export const ALIVE = 366;     // "alive." 12.20 s — "His answer was alive."
export const BACTERIA = 410;  // "bacteria" 13.66 s — "...millions of tiny bacteria..."
export const FOOD = 476;      // "food." 15.88 s — "...their favourite food."
export const ASLEEP = 518;    // "asleep" 17.26 s — "...bacteria fell asleep..."
export const THEM = 575;      // "them." 19.16 s — "...nobody could see them."
export const YEARS = 593;     // "Years" 19.78 s — "Years later, the town's..."
export const LEAK = 650;      // "leak." 21.68 s — "...sprang a leak."
export const DRIPPED = 673;   // "dripped" 22.42 s — "Water dripped through the cracks"
export const REPAIRMAN = 726; // "repairman." 24.20 s — "...called the repairman."
export const CHALK = 791;     // "chalk." 26.38 s — "...with chalk."
export const DRILLED = 803;   // "drilled" 26.76 s — "He drilled one tiny hole"
export const HOLE = 824;      // "hole," 27.46 s — "...one tiny hole,"
export const RUSHED = 850;    // "rushed" 28.32 s — "...the water rushed in." (+ kick)
export const WOKE = 885;      // "woke" 29.50 s — "...the water woke the bacteria..."
export const UP = 902;        // "up." 30.06 s — "...woke the bacteria up."
export const LIMESTONE = 1019; // "limestone." 33.98 s — "...into limestone."
export const STONE = 1045;    // "Stone," 34.82 s — "Stone, grown from the inside."
export const INSIDE = 1075;   // "inside." 35.82 s — "...grown from the inside."
export const SLOWED = 1148;   // "slowed," 38.26 s — "The leak slowed..."
export const STOPPED = 1173;  // "stopped." 39.10 s — "...and stopped."
export const HEALED = 1211;   // "healed" 40.36 s — "The tower had healed itself."
export const MAYOR = 1231;    // "mayor" 41.02 s — "The mayor came to see it."
export const TAPPED = 1264;   // "tapped" 42.12 s — "He tapped the wall."
export const DRY = 1288;      // "Dry." 42.92 s — the dry reveal (3rd knock)
export const SEALED = 1340;   // "sealed" 44.66 s — "...sealed by living stone."
export const TODAY = 1381;    // "Today," 46.04 s — "Today, self-healing concrete..."
export const REAL = 1433;     // "real." 47.78 s — "...concrete is real."
export const SLEEP = 1478;    // "sleep" 49.28 s — "...germs can sleep for..."
export const YEARS200 = 1489; // "200" 49.64 s — "...sleep for two hundred years..."
export const CRACK = 1538;    // "crack." 51.28 s — "...waiting for a crack."
export const ONE = 1558;      // "One" 51.92 s — "One day, our bridges..."
export const SUBSCRIBE = 1662; // "Subscribe," 55.40 s — CTA voice starts
export const SHARE = 1686;    // "share" 56.20 s — "...like, and share..."
export const DAY = 1732;      // "day." 57.72 s — last word

// ---------------- beat boundaries (frames) ----------------
// Beat 1 mix + sleep 0-633 | Beat 2 leak + chalk + drill + wake 633-1205 |
// Beat 3 healed + macro + tap + CTA 1205-1733 | End card overlay 1662-1733
// (SCRIPT.md: beat 1 0-20 dtk, beat 2 20-40 dtk, beat 3 40-57 dtk.)

// ---------------- animated world state (0..1, no pop-in anywhere) ----------------
/** no white flash in this video (no explosion, no lightning) */
export const FLASHES: number[] = [];
export const flashAt = (_f: number): number => 0;
/** the worker pours the green bacteria bucket 0 (upright) .. 1 (tilted,
//  pouring): tilt 15-35, hold, lift 95-111 (S1 hook). */
export const pourAt = (f: number): number => {
  if (f < 15 || f >= 111) return 0;
  if (f < 35) return smooth((f - 15) / 20);
  if (f < 95) return 1;
  return 1 - smooth((f - 95) / 16) * 0.3;
};
/** water dripping from the crack 0..1 (phase of one falling drop, 24 f
 *  cycle): starts after "sprang a leak" (f 640), runs through the drill
 *  (S4b-S6) and fades as the limestone fills the cracks (1100-1179, gone by
 *  "stopped." f 1179). */
export const dripAt = (f: number): number => {
  if (f < 640 || f >= 1179) return 0;
  const ph = ((f - 640) % 24) / 24;
  const fade = f < 1100 ? 1 : 1 - smooth((f - 1100) / 79);
  return ph * fade;
};
/** chalk circles drawn 0 (none) .. 1 (all 6): the repairman circles every
 *  crack across S5 (748-786, "circled" f 761); the cut at 786 hides the last
 *  stroke — all 6 are on the wall for S6 / S9 / S11. */
export const chalkAt = (f: number): number => {
  if (f < 748) return 0;
  if (f < 786) return smooth((f - 748) / 38);
  return 1;
};
/** drill spin / contact 0 (off) .. 1 (bit in the wall, spinning): bites in
 *  S6b (850-902) and again in the S8 close-up (1052-1205). */
export const drillAt = (f: number): number => {
  if (f >= 850 && f < 902) return smooth((f - 850) / 10);
  if (f >= 1052 && f < 1205) return 1;
  return 0;
};
/** water jet 0..1: the rush-in burst (850-880, full force 858-863, fades
 *  by 880) + a gentle seep while the drill is in the wall in S8 (0.35). */
export const waterJetAt = (f: number): number => {
  if (f >= 850 && f < 858) return smooth((f - 850) / 8);
  if (f >= 858 && f < 863) return 1;
  if (f >= 863 && f < 880) return 1 - smooth((f - 863) / 17);
  if (f >= 1052 && f < 1205) return 0.35;
  return 0;
};
/** bacteria wake 0 (asleep, dim dots) .. 1 (awake, glowing green): the
 *  water wakes them 850-910 ("woke the bacteria up." f 902); awake ever
 *  after. In S4a they are visible but dim (bacteriaAt = 0). */
export const bacteriaAt = (f: number): number => {
  if (f < 850) return 0;
  if (f < 910) return smooth((f - 850) / 60);
  return 1;
};
/** limestone crystals grow 0 (open crack) .. 1 (crack sealed): growth
 *  starts at "turned it into limestone" (f 1000, just before LIMESTONE
 *  f 1019) and completes as the leak stops (f 1200, end of S8) — the clean
 *  wall in S9 already shows the cracks sealed. */
export const limestoneAt = (f: number): number => {
  if (f < 1000) return 0;
  if (f < 1200) return smooth((f - 1000) / 200);
  return 1;
};
/** the mayor's knocks 0..1 (tap impulse, 6 f decay): three taps on the voice
 *  "tapped" (f 1264, 1276, 1288 — the third lands exactly on "Dry."; S9 is a
 *  clean cutaway so these are voice-timed only) and three visible taps in
 *  S11 (f 1560, 1574, 1588, just after "One day,"). */
export const knockAt = (f: number): number => {
  let k = 0;
  for (const t0 of [TAPPED, 1276, DRY, 1560, 1574, 1588]) {
    if (f >= t0 && f < t0 + 6) k = Math.max(k, 1 - (f - t0) / 6);
  }
  return k;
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
/** Worker (yellow helmet, green overalls): pours the bucket (S1) -> stirs
 *  the mixer (S3) -> watches the leak (S4b) -> golden-hour close-up (S12).
 *  Hard cuts hide repositioning. */
const WORKER_X: [number, number][] = [
  [0, 2], [450, 2], [451, 4], [593, 4], [594, -6.2], [633, -6.2], [634, 2], [1733, 2],
];
const WORKER_Z: [number, number][] = [
  [0, 2], [450, 2], [451, 0], [593, 0], [594, -12.6], [633, -12.6], [634, 2], [1733, 2],
];
export const workerAt = (f: number): CharState => {
  const mode = f < 111 ? "pour" : f < 450 ? "stir" : f < 633 ? "watch" : f >= 1711 ? "smile" : "idle";
  return { x: lerpKeys(WORKER_X, f), y: 0, z: lerpKeys(WORKER_Z, f), mode };
};
/** Mayor (tall black hat, blue coat, red sash): at the pump (S2) -> watches
 *  the leak (S4b) -> two-shot at the chalk wall (S6) -> taps the wall (S11). */
const MAYOR_X: [number, number][] = [
  [0, 5], [593, 5], [594, -5], [633, -5], [634, -6.8], [902, -6.8], [903, -7.6], [1733, -7.6],
];
const MAYOR_Z: [number, number][] = [
  [0, 4], [593, 4], [594, -13.6], [633, -13.6], [634, -11.8], [902, -11.8], [903, -12.6], [1733, -12.6],
];
export const mayorAt = (f: number): CharState => {
  const mode = f < 301 ? "chat" : f < 633 ? "watch" : f < 902 ? "watch" : f >= 1531 ? "knock" : "idle";
  return { x: lerpKeys(MAYOR_X, f), y: 0, z: lerpKeys(MAYOR_Z, f), mode };
};
/** Repairman (brown hat, red checked shirt, moustache): chalks the cracks
 *  (S5) -> two-shot (S6) -> workbench + drill (S7a) -> drills (S8) ->
 *  smiles, drill at his side (S11). */
const REPAIR_X: [number, number][] = [
  [0, -7.5], [902, -7.5], [903, 10], [1052, 10], [1053, -7.5], [1205, -7.5], [1206, -7], [1733, -7],
];
const REPAIR_Z: [number, number][] = [
  [0, -13.5], [902, -13.5], [903, -2], [1052, -2], [1053, -13.5], [1205, -13.5], [1206, -13], [1733, -13],
];
export const repairmanAt = (f: number): CharState => {
  const mode = f < 902 ? "chalk" : f < 993 ? "lift" : f < 1205 ? "drill" : f >= 1531 ? "smile" : "idle";
  return { x: lerpKeys(REPAIR_X, f), y: 0, z: lerpKeys(REPAIR_Z, f), mode };
};
/** Woman with the newspaper (black afro, yellow top): at the pump, S2 only. */
export const womanAt = (_f: number): CharState => ({ x: 8, y: 0, z: 6, mode: "read" });
/** Orange cat: by the pump, S7b only (visible in the S7b close-up). */
export const catAt = (_f: number): CharState => ({ x: CAT_AT[0], y: 0, z: CAT_AT[1], mode: "sit" });

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night" | "silver";
export type Crowd = "hook" | "plaza" | "mixer" | "leak" | "chalk" | "drill" | "bench" | "drillclose" | "cutaway" | "macro" | "knock" | "finale";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 111, light: "day", crowd: "hook", tau: (t) => t },        // hook: STOP SCROLL — ember bakteri hijau dituang, low angle
  { id: 2, a: 111, b: 301, light: "day", crowd: "plaza", tau: (t) => t },     // wide plaza — menara, wali kota + wanita koran di pompa
  { id: 3, a: 301, b: 450, light: "day", crowd: "mixer", tau: (t) => t },     // pekerja mengaduk mixer; bakteri hijau di beton basah
  { id: 4, a: 450, b: 633, light: "day", crowd: "leak", tau: (t) => t },      // bakteri tidur di dinding -> bocor lewat jeruji
  { id: 5, a: 633, b: 786, light: "day", crowd: "chalk", tau: (t) => t },     // close-up tangan melingkari retakan dengan kapur
  { id: 6, a: 786, b: 902, light: "day", crowd: "drill", tau: (t) => t },     // two-shot + bor + air menyembur (kick f850)
  { id: 7, a: 902, b: 1052, light: "day", crowd: "bench", tau: (t) => t },    // meja kerja + bor + kucing di pompa
  { id: 8, a: 1052, b: 1205, light: "day", crowd: "drillclose", tau: (t) => t }, // close-up bor menembus dinding, air menyembur
  { id: 9, a: 1205, b: 1351, light: "day", crowd: "cutaway", tau: (t) => t },  // CUTAWAY BERSIH dinding + 6 lingkaran kapur
  { id: 10, a: 1351, b: 1531, light: "day", crowd: "macro", tau: (t) => t },   // MACRO CUTAWAY bakteri + batu kapur tumbuh
  { id: 11, a: 1531, b: 1711, light: "day", crowd: "knock", tau: (t) => t },   // tukang repair tersenyum + wali kota mengetuk — kering
  { id: 12, a: 1711, b: TOTAL, light: "golden", crowd: "finale", tau: (t) => t }, // golden hour + end card (22 f, ekor "day.")
];
/** HARD CUT semua (gaya referensi menara air): tanpa dissolve. XFADE kosong. */
export const XFADE: Record<number, number> = {};

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => [{ id: shotAt(f).id, alpha: 1 }];

// ---------------- camera ----------------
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
const pushK = (f: number, f0: number, rate: number, punch = 0, n = 35) => {
  const x = Math.max(0, f - f0);
  let s = rate * x;
  if (punch > rate) for (let i = 0; i < Math.min(x, n); i++) s += (punch - rate) * Math.max(0, Math.min(1, (i + 0.5) / 8, (n - i - 0.5) / 8));
  return Math.exp(-s);
};
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });

// ---- framings (4 Des 2026): tiap shot memakai ruang 3D — foreground +
// midground + background jelas, arah kamera BERVARIASI, JANGAN dua shot
// berurutan dari sudut yang sama (aturan 30°: geser ≥30° ATAU ganti 2 ukuran).
// Lensa di sini = vertical fov: 24mm→53°, 28mm→46°, 35mm→38°, 50mm→27°.
// CATATAN 9:16: horizontal half-fov cuma ~12° di fov 40 — two-shot HARUS
// menaruh kedua orang dekat garis pandang (lihat catatan posisi karakter).
// Semua kamera dihitung supaya kaki karakter utuh (sudut vertikal kaki ≤
// ~18° di bawah sumbu pandang, dalam half-fov vertikal 20°).
// S1 hook — CAM29 low angle (24mm, kamera y=0,45 mendongak ke pekerja):
// pekerja BESAR di tengah, ember hijau + cairan terbaca, menara + rumah di
// latar. Push-in 0,0022.
const S1a = (f: number) => dolly([2, 0.5, 5.4], [2, 1.3, 2], pushK(f, 0, 0.0022), { fov: 48 }); // hook close-up: pekerja BESAR (kamera didekatkan 6.2->5.4, fov 53->48) — crate stack yang dulu menutupi pekerja DIHAPUS dari build.ts (4 Des, QA still S1)
// S2: plaza wide — S2a dari tenggara atas (menara kiri, pompa + wali kota +
// wanita kanan, rumah + pohon latar); S2b cut f=242 (akhir "cracks,"):
// medium 3/4 wali kota + wanita di pompa, sudut geser ~60°.
const S2a = (f: number) => dolly([20, 5.5, 19], [-3, 2, -5], pushK(f, 111, 0.0012), { fov: 50 }); // QA still S2: wali kota terpotong tepi kiri, mixer menutupi pompa — kamera ditarik mundur + look ke tengah plaza
const S2b = (f: number) => dolly([10.5, 1.9, 12], [6.8, 1.2, 5], pushK(f, 242, 0.0015), { fov: 44 }); // QA still S2b: wanita menutupi wali kota (kolinear) — kamera geser ke selatan supaya keduanya berdampingan
// S3: mixer — 3/4 dari tenggara (pekerja mengaduk mixer, bakteri hijau
// terlihat di beton basah, pompa di tepi kanan luar frame).
const S3a = (f: number) => dolly([8.8, 2.0, 2.6], [3.7, 1.0, 0.35], pushK(f, 301, 0.0015), { fov: 42 }); // QA still S3: pekerja terpotong tepi kiri — kamera mundur + look geser ke pekerja
const S3b = (f: number) => dolly([-4.8, 1.6, -13.0], [-8, 1.4, -13.0], pushK(f, 383, 0.0012), { fov: 40 }); // QA ronde 2: kamera + titik tidur pindah ke celah antar-kolom (z=-13.0), bukan di balik kolom timur (-14)
// S4: bakteri tidur -> bocor — S4a muka timur menara, titik-titik hijau
// redup di beton (bakteri tidur, "Then the bacteria fell asleep..."); S4b
// cut f=593 ("Years"): lewat jeruji — kamera di timur pagar jeruji (pagar
// jadi foreground bawah frame), pekerja + wali kota di tengah menatap
// retakan, tetesan air di dinding belakang mereka. Pagar SENGAJA dilewati
// garis pandang (foreground) — check-clearance.py mengecualikannya dari ray
// check S4b, seperti saloonN di Video 68.
const S4a = (f: number) => dolly([-4.7, 1.6, -10.8], [-8, 1.4, -13.0], pushK(f, 450, 0.0012), { fov: 40 }); // QA ronde 2: look geser ke celah (z=-13.0) supaya titik tidur tidak di balik kolom timur
const S4b = (f: number) => dolly([-1, 2.0, -10], [-5.6, 1.3, -13.1], pushK(f, 593, 0.0012), { fov: 40 });
// S5: close-up kapur — 3/4 dari SELATAN (bukan frontal datar): retakan +
// tetesan air di awal shot, lalu tangan tukang repair masuk dan melingkari
// retakan, dinding menara mengisi frame, lingkaran kapur muncul mengikuti
// tangan (chalkAt 748-786).
const S5a = (f: number) => dolly([-4.8, 1.5, -13.2], [-7.8, 1.25, -13.2], pushK(f, 633, 0.002), { fov: 48 }); // QA ronde 3: look + fov digeser supaya wajah tukang repair utuh (sebelumnya terpotong tepi kanan)
// S6: bor + air menyembur — S6a two-shot dari timur (tukang repair + wali
// kota di dinding penuh lingkaran kapur); S6b cut f=850 ("rushed"): close-up
// bor menembus dinding, air menyembur + SATU kick f850.
const S6a = (f: number) => dolly([-1.5, 2.2, -6.5], [-7.2, 1.3, -12.8], pushK(f, 786, 0.0012), { fov: 40 });
const S6b = (f: number) => dolly([-4.8, 1.6, -10.8], [-7.9, 1.15, -13.7], pushK(f, 850, 0.002), { fov: 40 });
// S7: meja kerja + kucing — S7a 3/4 dari tenggara (tukang repair di meja
// kerja mengangkat bor, kotak alat di foreground); S7b cut f=993 (akhir
// "them,"): close-up kucing oranye di samping pompa, pompa biru di latar.
const S7a = (f: number) => dolly([13.5, 1.9, 1.5], [10, 1.0, -2], pushK(f, 902, 0.0015), { fov: 40 });
const S7b = (f: number) => dolly([9.8, 1.2, 7.8], [7, 0.35, 5], pushK(f, 993, 0.0015), { fov: 40 }); // QA mp4 ronde 4: look ke kucing (7,0.35,5), bukan ke pompa — kucing sebelumnya terpotong di tepi bawah
// S8: close-up bor — 3/4 dari UTARA (geser ~90° dari S5 yang dari selatan):
// mata bor di dinding, air merembes, kristal batu kapur tumbuh di retakan
// (limestoneAt 1000-1200).
// S8: kamera = S6b (TERBUKTI menampilkan bor di dada tukang repair).
// Prop ["drill"] DICOBA lalu DIBATALKAN (QA ronde 2): mata bor ter-render
// sebagai garis putih tapi badan/lengan tidak terlihat — penyebab belum
// jelas, butuh debug toon.ts lebih lanjut; kartu Fx adalah cara kerja.
const S8a = (f: number) => dolly([-4.8, 1.6, -10.8], [-7.9, 1.15, -13.7], pushK(f, 1052, 0.0018), { fov: 40 });
// S9: CUTAWAY BERSIH — lurus ke muka timur menara (tanpa karakter, tanpa
// pagar di frame: kamera di barat pagar), 6 lingkaran kapur di retakan,
// retakan sudah terisi batu kapur (limestoneAt=1).
const S9a = (f: number) => dolly([-4.8, 1.6, -12.8], [-8, 1.4, -12.8], pushK(f, 1205, 0.0012), { fov: 46 }); // QA ronde 2: look ke celah (z=-12.8, tengah cluster) — sebelumnya menatap kolom timur
// S10: MACRO CUTAWAY — sangat dekat ke permukaan dinding: honeycomb beton +
// bakteri hijau menyala + air biru mengalir di retakan + kristal batu kapur
// putih menutup retakan (bacteriaAt=1, limestoneAt=1). Kamera 1,8 m dari
// muka (≥1,5 m, lolos clearance).
const S10a = (f: number) => dolly([-6.0, 1.5, -13.0], [-8, 1.4, -13.0], pushK(f, 1351, 0.0015), { fov: 38 }); // QA ronde 3: kamera lebih dekat supaya kartu macro mengisi frame (sebelumnya 40% frame dinding kosong)
// S11: wali kota mengetuk — S11a 3/4 dari timur-laut: wali kota mengetuk
// dinding (knockAt f1560/1574/1588), tukang repair tersenyum, bor di sisi;
// S11b cut f=1662 ("Subscribe,"): sudut balik dari selatan, end card overlay
// sudah naik.
const S11a = (f: number) => dolly([-3.5, 1.9, -10.8], [-7.5, 1.3, -12.8], pushK(f, 1531, 0.0015), { fov: 44 }); // QA ronde 2: kamera mundur + look ke celah supaya wali kota (pindah ke -7.6,-12.6) + tukang repair sama-sama muat dan tidak di balik kolom
const S11b = (f: number) => dolly([-5.0, 1.8, -16.8], [-7.5, 1.3, -13.1], pushK(f, 1662, 0.0015), { fov: 40 });
// S12: golden hour + end card — CU pekerja tersenyum, menara golden hour di
// belakang; hanya 22 f (ekor "day."), end card overlay sudah naik sejak 1662.
const S12a = (f: number) => dolly([5, 2.3, 5.5], [-0.5, 1.5, -0.5], pushK(f, 1711, 0.0018), { fov: 40 }); // QA mp4 ronde 4: kamera dinaikkan + look naik supaya objek foreground rendah (drum mixer) keluar dari frame bawah

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }],
  2: [
    { f: 111, s: S2a },
    { f: 242, cut: true, s: S2b },
  ],
  3: [
    { f: 301, s: S3a },
    { f: 383, cut: true, s: S3b },
  ],
  4: [
    { f: 450, s: S4a },
    { f: 593, cut: true, s: S4b },
  ],
  5: [{ f: 633, s: S5a }],
  6: [
    { f: 786, s: S6a },
    { f: 850, cut: true, s: S6b },
  ],
  7: [
    { f: 902, s: S7a },
    { f: 993, cut: true, s: S7b },
  ],
  8: [{ f: 1052, s: S8a }],
  9: [{ f: 1205, s: S9a }],
  10: [{ f: 1351, s: S10a }],
  11: [
    { f: 1531, s: S11a },
    { f: 1662, cut: true, s: S11b },
  ],
  12: [{ f: 1711, s: S12a }],
};

// impact kick: SATU kick saat air menyembur masuk (f 850, "rushed"), decay 7 f.
// Tidak ada shake lain di mana pun (skill TANPA GLITCH/TANPA GETAR).
const KICKS: [number, number][] = [[RUSHED / FPS, 1.0]];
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
/** No foreground kits: the S4b railing is a world prop (build.ts), not a kit. */
export const FOREGROUND: Fg[] = [];
