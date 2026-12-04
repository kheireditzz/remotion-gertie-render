// Timeline of the Chainsaw Pants short — "The Pants That Can Stop a Chainsaw"
// (Video 71, Global, True Toon Tales; format "what happens when..." ala Zack D.
// Films — "how a pair of pants can stop a chainsaw", 4,2 jt views/hari, 1 Des 2026).
// Vertical 9:16, 720x1280, 30 fps, 1890 frames (63.0 s voice History speed 140,
// words.json: ~/cartoon-shorts-10/chainsaw-pants/voice/words.json,
// 236 words (Whisper), last word "day." ends 62.76 s; pace 3.73 kata/dtk, DALAM gate 3.5-4.1).
// Naskah ORIGINAL (235 kata) — fakta TERVERIFIKASI (SCRIPT.md): 6-9 lapis serat
// (Kevlar / ballistic nylon / polyester / Dyneema, 15x lebih kuat dari baja per
// berat), serat menyumbat sproket, rantai berhenti ~0,06 dtk (60 ms); Class 1 =
// 20 m/s, Class 3 = 28 m/s; standar EN ISO 11393-2 / ASTM F1897-20; sekali pakai.
// Shots timed to the voice words; camera grammar = REFERENSI Ricks Clips:
// mostly STATIS per shot + slow push-in halus + HARD CUT (tanpa dissolve).
// ANGLE KAMERA 3D DARI SEGALA ARAH (Kondo 4 Des 2026): tiap shot foreground +
// midground + background jelas, arah BERVARIASI, jangan dua shot berurutan dari
// sudut sama, jangan ada shot datar seperti poster. Gerakan kamera pro
// (Seedance) dipakai HEMAT: CAM03 push-in, OBJ01 push-in objek, CAM30 high
// angle, CAM07 crane, CAM33 POV walk. SATU signature move: freeze-frame
// sproket tersumbat serat S6. NO camera shake anywhere (skill TANPA
// GLITCH/TANPA GETAR), kecuali SATU deliberate 7 f impact kick saat rantai
// berhenti mati (f 1015).
//
// WORLD LAYOUT (metres, y=0 ground, forest clearing centre 0,0,0) — see build.ts:
// - Clearing: dirt + leaf litter, x -30..+30, z -25..+25; dense forest ring
//   radius 12-70 (MANY trees/bushes/rocks), hills forested z +/-120..160.
// - Work area: log pile (-5,0,-5), felled trunk (4,0,-4) along x, stump
//   (2.2,0,-2.5), sawhorse (-2,0,-3), fuel can (1.5,0,-1.5), wedges at stump.
// - Logger (hero): (0,0,0). Class board: (-3.5,0,-8) facing +z.
// - Yarn cutaway bench: (8,0,-7) — bicycle wheel + yarn ball.
// - Crew loggers S2: (-6,0,-4), (-3,0,-8), (5,0,-6), (7,0,-2), (-8,0,2).
// Camera safety: no tall prop within 5 m of any camera path — enforced in
// world.ts (camClear) and verified by stills.
//
// SCRIPT.md: 12 shot — S1 hook MW logger + gergaji ke kaki; S2 wide hutan,
// kru penebang bekerja; S3 CU lapisan celana terkelupas; S4 CU benang Dyneema
// vs baja; S5 medium rantai menyentuh celana, serat beterbangan; S6 ECU
// sproket tersumbat serat + rantai berhenti (freeze); S7 aftermath celana
// robek, kaki selamat; S8 cutaway benang + roda sepeda; S9 papan rating
// Class 1 / Class 3; S10 logger membuang celana rusak (sekali pakai);
// S11 CU logger "pants are a trap"; S12 CU logger + end card.
//
// RIG CHECK (every script action: BISA, or "Stage it as"):
// - "chain races at 45 mph" -> chainsaw side Fx, chain links offset per frame
//   (chainPhase) + motion lines + sawdust puff — BISA (Fx card, keys per frame).
// - "Touch it to these pants — and the saw just... stops" -> bar tip touches
//   the chaps card, chain phase FREEZES at DEAD — BISA (chainPhase frozen).
// - "layers of loose, silky fibers" -> pants-layers Fx: outer shell peeled
//   back, 6-9 fibre layers fanned + loose strands — BISA (layered Fx card).
// - "Dyneema is 15x stronger than steel" -> workbench Fx: one Dyneema thread
//   holding a steel bar vs a steel thread snapped — BISA (two mini-panels).
// - "teeth grab those fibers and yank them out" -> fibre strands (thin Fx
//   strokes) flying from pants into the sprocket, fiberAt 0..1 — BISA.
// - "fibers wrap the sprocket like rope thrown into gears" -> sprocket ECU Fx:
//   sprocket teeth + wrapped fibre mass growing (fibreWrap 0..1) — BISA.
// - "the chain is dead" -> chain links STOP + one 7 f impact kick (f 1015)
//   + dust settles — BISA (kickAt + frozen phase).
// - "the pants are ruined — the shell is torn" -> torn-pants Fx: shell flap
//   hanging, fibre ends sticking out — BISA (torn card on the leg).
// - "the leg underneath never gets a scratch" -> logger lifts the leg, taps
//   the chaps, smiles — BISA (mode "stand" + leg lift via roll/phase).
// - "ball of yarn into a bicycle wheel" -> bench Fx: spinning wheel + yarn
//   ball flying in (yarnAt), wheel slows to a stop — BISA (wheelPhase).
// - "Class One stops a chain at 20 m/s. Class Three stops 28." -> class
//   board 3D group (build.ts) + logger pointing — BISA (board + gesture).
// - "you throw them away — they will not save you twice" -> logger tosses
//   the ruined pants card; it lands by the log pile — BISA (tossAt).
// - "The pants are not armor. They are a trap." -> CU logger, trap gesture
//   (both hands framing the pants) — BISA.
// - CTA voice over end card — BISA (end card overlay from ENDCARD_START).
//
// TABEL KONTINUITAS (every change happens ON SCREEN in the named setup):
// - Logger: hook MW + saw (S1) -> forest crew wide (S2) -> layers CU (S3,
//   hands only) -> bench demo (S4, hands only) -> contact (S5) -> sprocket
//   ECU (S6, hands + saw only) -> aftermath, lifts leg (S7) -> yarn bench
//   (S8, hands only) -> board (S9) -> tosses pants (S10) -> trap CU (S11)
//   -> waves, end card (S12). Same outfit everywhere (yellow hard hat,
//   hi-vis orange jacket, orange chainsaw chaps, dark boots).
// - The chainsaw: running, bar to the leg (S1) -> parked on the log (S2
//   background) -> in hands, touching pants (S5) -> stalled, sprocket
//   jammed (S6) -> resting on the stump (S7-S12).
// - The pants: whole (S1-S5) -> torn shell + spent fibres (S7) -> tossed
//   aside (S10). The torn pair is the SAME pair (continuity: orange chaps).
// - Sky: bright day throughout (S1-S11) -> golden hour (S12 end card).
//   The sun does not jump mid-shot; light changes only on cuts.
export const FPS = 30;
export const TOTAL = 1890; // 63.0 s voice (63.0 s); end card overlays from f 1805
export const D0 = 0; // ground (m)
export const ENDCARD_START = 1805; // "Subscribe," 60.16 s: Subscribe + Like + Share (visual only)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- story beats (frames at 30 fps, from words.json) ----------------
export const RACES_END = 27;     // "races" 0.9 s — hook punch word (first line)
export const STOPS = 136;        // "stops." 4.52 s — hook line ends, S1 -> S2
export const LOGGERS = 180;      // "Loggers" 6.0 s — S2 starts
export const SHELL = 244;        // "shell," 8.12 s — "tough outer shell"
export const ARMOR = 287;        // "armor," 9.58 s — "no armor,"
export const LAYERS = 310;       // "layers" 10.34 s — S3 starts
export const KEVLAR = 409;       // "Kevlar," 13.62 s — fibre names
export const DYNEEMA = 522;      // "Dyneema," 17.4 s — S4 starts
export const STRONGER = 564;     // "stronger" 18.8 s — "15x stronger than steel"
export const BITES = 647;        // "bites" 21.58 s — S5 starts: the chain bites in
export const GRAB = 676;         // "grab" 22.54 s — teeth grab the fibres
export const THOUSANDS = 732;    // "Thousands" 24.4 s — fibres fly in
export const SPROCKET = 786;     // "sprocket." 26.2 s — into the spinning sprocket
export const WRAP = 828;         // "wrap" 27.6 s — S6 starts: fibres wrap the sprocket
export const CHOKES = 897;       // "chokes," 29.9 s — the clutch chokes
export const SIXTY_MS = 977;     // "milliseconds," 32.58 s — "60 milliseconds"
export const DEAD = 1015;        // "dead." 33.82 s — the chain is DEAD (impact kick)
export const LUCKILY = 1045;     // "Luckily," 34.84 s — S7 starts
export const RUINED = 1071;      // "ruined" 35.7 s — the pants are ruined
export const LEG = 1193;         // "leg" 39.78 s — "the leg underneath"
export const YARN = 1277;        // "yarn" 42.58 s — S8 starts: the yarn analogy
export const WHEEL = 1298;       // "wheel." 43.28 s — "bicycle wheel."
export const CLASS = 1455;       // "Class" 48.5 s — S9 starts: the rating board
export const CLASS_THREE = 1524; // "Three" 50.8 s — "Class Three stops 28."
export const THROW = 1608;       // "throw" 53.6 s — S10 starts: throw them away
export const TRAP = 1726;        // "trap." 57.52 s — S11 starts: "They are a trap."
export const SUBSCRIBE = 1805;   // "Subscribe," 60.16 s — CTA voice starts
export const DAY = 1877;         // "day." 62.56 s — last word

// ---------------- beat boundaries (frames) ----------------
// Beat 1 hook + forest 0-470 | Beat 2 the mechanism 470-1015 |
// Beat 3 aftermath + analogy 1015-1455 | Beat 4 rating + trap + CTA 1455-1890
// (SCRIPT.md: hook 0-5 dtk, hutan + lapisan 5-21 dtk, mekanisme 21-34 dtk,
// aftermath + analogi 34-48 dtk, rating + trap + CTA 48-63 dtk)

// ---------------- animated world state (0..1, no pop-in anywhere) ----------------
/** no white flash in this video (no explosion, no lightning) */
export const FLASHES: number[] = [];
export const flashAt = (_f: number): number => 0;
/** the chainsaw chain phase 0..1: while the saw runs the links cycle fast
 *  (half a loop per frame — reads as spinning chain via the Fx link offsets);
 *  at DEAD (f 1015) the phase FREEZES — the chain is dead, the links stop. */
export const chainPhase = (f: number): number => {
  const stop = Math.min(f, DEAD);
  return ((stop * 0.5) % 1);
};
/** is the chain running? (for the Fx: motion lines + sawdust only while running) */
export const chainRunning = (f: number): boolean => f < DEAD;
/** fibres flying from the pants into the sprocket: 0 (in the pants) .. 1 (in
 *  the sprocket), 647-820 — starts at "bites", lands at "sprocket." */
export const fiberAt = (f: number): number => {
  if (f < BITES) return 0;
  if (f < SPROCKET + 34) return smooth((f - BITES) / (SPROCKET + 34 - BITES));
  return 1;
};
/** the wrapped fibre mass on the sprocket: 0 .. 1, grows 828-1015 (WRAP->DEAD) */
export const fiberWrap = (f: number): number => {
  if (f < WRAP) return 0;
  if (f < DEAD) return smooth((f - WRAP) / (DEAD - WRAP));
  return 1;
};
/** sawdust puff while the chain runs against the pants: 0..1, 640-1015,
 *  strongest at the bite (647-700), fading as the chain dies. */
export const dustAt = (f: number): number => {
  if (f < 640 || f >= 1015) return 0;
  const rise = smooth((f - 640) / 30);
  const fall = 1 - smooth((f - 950) / 65);
  return rise * fall;
};
/** the saw sags after the stall: 0 (held up) .. 1 (resting on the stump),
 *  1015-1200 — the logger lowers the dead saw onto the stump in S7. */
export const sawDropAt = (f: number): number => {
  if (f < DEAD) return 0;
  if (f < 1200) return smooth((f - DEAD) / 185);
  return 1;
};
/** the logger lifts his leg to show it is unhurt: 0..1, 1150-1200 (on "leg"
 *  1193 the leg is UP and he taps the chaps). */
export const legLiftAt = (f: number): number => {
  if (f < 1150) return 0;
  if (f < 1200) return smooth((f - 1150) / 50);
  if (f < 1300) return 1;
  return 1 - smooth((f - 1300) / 60);
};
/** the yarn ball flies into the bicycle wheel: 0 (in the hand) .. 1 (jammed
 *  in the spokes), 1277-1330 — lands 0-3 f before "wheel." (1298) + a beat. */
export const yarnAt = (f: number): number => {
  if (f < YARN) return 0;
  if (f < 1330) return smooth((f - YARN) / 53);
  return 1;
};
/** the bicycle wheel spin 0..1 (phase): spins fast until the yarn jams it
 *  (1330), then eases to a dead stop by 1400 — "The yarn stops the wheel." */
export const wheelPhase = (f: number): number => {
  if (f < YARN) return ((f - 1200) * 0.25) % 1;
  if (f < 1330) return ((f - 1200) * 0.25) % 1;
  const u = smooth((f - 1330) / 70);
  const base = ((1330 - 1200) * 0.25) % 1;
  return base + (1 - u) * 0.25 * (f - 1330) / 4;
};
/** the ruined pants are tossed aside: 0 (in the logger's hands) .. 1 (on the
 *  ground by the log pile), 1608-1680 — lands on "twice." */
export const tossAt = (f: number): number => {
  if (f < THROW) return 0;
  if (f < 1680) return smooth((f - THROW) / 72);
  return 1;
};

// ---------------- S2 walkers (GERAKAN HARUS KAYAK ASLI — WALK CYCLE, Kondo
// 4 Des 2026, repo walking-characters-remotion): kaki ayun berlawanan fase,
// foot lift, bob 2x frekuensi, sway, lengan contralateral — SEMUA sudah di
// rig toon.ts mode "march". ATURAN PENTING: kaki bergerak TAPI badan tidak
// maju = BUG — jadi penebang yang "march" HARUS benar-benar BERJALAN (posisi
// x berubah), dengan kecepatan maju = panjang langkah x frekuensi. Yang diam
// di tempat pakai mode "stand" (bukan march). Dua walker di S2:
// - Walker A: -4 -> +1 (5 m dalam 5 dtk = 1,0 m/dtk), fase 1,2 siklus/dtk
//   (2,4 langkah/dtk x langkah 0,42 m = 1,0 m/dtk — COCOK).
// - Walker B: +6 -> +2 (4 m dalam 5 dtk = 0,8 m/dtk), fase sama + offset 0,5. */
export const walkAX = (f: number): number => {
  if (f < 150) return -4;
  if (f < 300) return -4 + 5 * smooth((f - 150) / 150);
  return 1;
};
export const walkAPhase = (f: number): number => ((Math.max(0, f - 150) * 1.2) / FPS) % 1;
export const walkBX = (f: number): number => {
  if (f < 150) return 6;
  if (f < 300) return 6 - 4 * smooth((f - 150) / 150);
  return 2;
};
export const walkBPhase = (f: number): number => (0.5 + (Math.max(0, f - 150) * 1.2) / FPS) % 1;

// ---------------- logger position ----------------
const lerpKeys = (keys: [number, number][], f: number): number => {
  let x = keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [f0, x0] = keys[i - 1], [f1, x1] = keys[i];
    if (f >= f0 && f <= f1) return x0 + (x1 - x0) * smooth((f - f0) / Math.max(1, f1 - f0));
    x = x1;
  }
  return x;
};
/** the logger's x: work spot (S1, S5-S7) -> board (S9) -> work spot (S10-S12).
 *  Hard cuts hide repositioning. */
const LOGGER_X: [number, number][] = [
  [0, 0], [1454, 0], [1455, -2.2], [1620, -2.2], [1621, 0], [1890, 0],
];
const LOGGER_Z: [number, number][] = [
  [0, 0], [1454, 0], [1455, -6.2], [1620, -6.2], [1621, 0], [1890, 0],
];
export type LoggerState = { x: number; y: number; z: number; legLift: number };
export const loggerAt = (f: number): LoggerState => {
  const x = lerpKeys(LOGGER_X, f), z = lerpKeys(LOGGER_Z, f);
  return { x, y: 0, z, legLift: legLiftAt(f) };
};

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night" | "silver";
export type Crowd = "hook" | "forest" | "layers" | "dyneema" | "contact" | "sprocket" | "aftermath" | "yarn" | "board" | "toss" | "trap" | "endcard";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 150, light: "day", crowd: "hook", tau: (t) => t },        // hook: STOP SCROLL — MW logger, saw to the leg
  { id: 2, a: 150, b: 300, light: "day", crowd: "forest", tau: (t) => t },    // wide forest: crew of loggers working
  { id: 3, a: 300, b: 470, light: "day", crowd: "layers", tau: (t) => t },    // CU: pants layers peeled open, fibres
  { id: 4, a: 470, b: 640, light: "day", crowd: "dyneema", tau: (t) => t },   // CU: Dyneema thread vs steel
  { id: 5, a: 640, b: 820, light: "day", crowd: "contact", tau: (t) => t },   // medium: chain touches pants, fibres fly
  { id: 6, a: 820, b: 1015, light: "day", crowd: "sprocket", tau: (t) => t }, // ECU: sprocket jammed with fibres (freeze)
  { id: 7, a: 1015, b: 1200, light: "day", crowd: "aftermath", tau: (t) => t }, // aftermath: torn pants, leg fine
  { id: 8, a: 1200, b: 1455, light: "day", crowd: "yarn", tau: (t) => t },     // cutaway: yarn ball + bicycle wheel
  { id: 9, a: 1455, b: 1620, light: "day", crowd: "board", tau: (t) => t },    // class board: Class 1 / Class 3
  { id: 10, a: 1620, b: 1726, light: "day", crowd: "toss", tau: (t) => t },    // logger tosses the ruined pants
  { id: 11, a: 1726, b: 1805, light: "day", crowd: "trap", tau: (t) => t },   // CU logger: "They are a trap."
  { id: 12, a: 1805, b: TOTAL, light: "golden", crowd: "endcard", tau: (t) => t }, // logger waves + end card
];
/** HARD CUT semua (gaya referensi Ricks Clips): tanpa dissolve. XFADE kosong. */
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

// ---- framings (perintah Kondo "ANGLE KAMERA HARUS 3D DARI SEGALA ARAH DAN
// BAGUS"): tiap shot memakai ruang 3D — foreground + midground + background
// jelas, arah kamera BERVARIASI, JANGAN dua shot berurutan dari sudut yang
// sama (aturan 30°: geser ≥30° ATAU ganti 2 ukuran). Lensa = vertical fov:
// 24mm→53°, 28mm→46°, 35mm→38°, 50mm→27°, 75mm→18°, 85mm→16°.
// S1 hook — CAM29 low angle (28mm, 0,6 m, mendongak): kamera rendah menatap
// ke atas ke logger; stump FOREGROUND kiri, logger + gergaji MIDGROUND,
// hutan BACKGROUND. Logger BESAR (60-70% tinggi frame).
const S1a = (f: number) => dolly([2.6, 0.6, 3.6], [0, 1.2, 0], pushK(f, 0, 0.0022), { fov: 46 });
// S2: wide hutan — CAM07 crane tinggi (24mm): kamera di atas (y=6) menatap
// ke bawah ke clearing; kru penebang MIDGROUND, hutan lebat BACKGROUND,
// semak FOREGROUND bawah frame.
const S2a = (f: number) => dolly([-8, 6, 10], [0, 1, -2], pushK(f, 150, 0.0008), { fov: 53 });
// S3: CU lapisan celana — OBJ01 push-in objek, kamera 3/4 DARI ATAS (bukan
// frontal datar): tangan memegang celana di FOREGROUND, lapisan + serat
// MIDGROUND, tanah + dedaunan BACKGROUND.
const S3a = (f: number) => dolly([0.9, 1.9, 2.6], [0, 1.0, 0], pushK(f, 300, 0.0025), { fov: 40 });
// S4: CU benang Dyneema vs baja — 3/4 dari tenggara, meja kerja FOREGROUND,
// benang + beban baja MIDGROUND, hutan BACKGROUND.
const S4a = (f: number) => dolly([7.2, 2.0, -3.2], [8, 1.0, -7], pushK(f, 470, 0.002), { fov: 40 });
// S5: medium kontak — SIDE TRACKING dari barat-daya (kamera di kiri logger,
// gergaji mengarah ke kaki): batang pohon tumbang FOREGROUND kanan, logger +
// gergaji MIDGROUND, tumpukan kayu BACKGROUND.
const S5a = (f: number) => dolly([-2.8, 1.5, 3.2], [0, 1.0, 0], pushK(f, 640, 0.0015), { fov: 40 });
// S6: ECU sproket — OBJ01 push-in + CAM30 high angle ringan (35mm, 3/4 dari
// atas-timur): gergaji di atas tunggul, sproket + serat terbungkus BESAR di
// tengah, tangan logger memegang gagang di tepi.
const S6a = (f: number) => dolly([1.6, 2.2, 2.4], [0.3, 0.9, 0.2], pushK(f, 820, 0.0025), { fov: 38 });
// S7: aftermath — REVERSE dari S5 (kamera dari timur-laut, geser ~120°):
// logger mengangkat kaki, celana robek terlihat; tunggul FOREGROUND, logger
// MIDGROUND, hutan BACKGROUND.
const S7a = (f: number) => dolly([2.6, 1.8, -3.4], [0, 1.0, 0], pushK(f, 1015, 0.0015), { fov: 40 });
// S8: cutaway benang + roda sepeda — CLOSE-UP 3/4 DARI ATAS: meja kerja
// FOREGROUND, roda sepeda + bola benang MIDGROUND (mekanisme HARUS kelihatan),
// lantai hutan BACKGROUND.
const S8a = (f: number) => dolly([9.4, 2.6, -3.6], [8, 1.0, -7], pushK(f, 1200, 0.0015), { fov: 40 });
// S9: papan rating — 3/4 dari barat-daya (bukan frontal datar): papan di
// MIDGROUND, logger menunjuk di sampingnya, pohon-pohon BACKGROUND. Teks
// papan terbaca penuh (sudut ~25°).
const S9a = (f: number) => dolly([-1.2, 1.9, -2.8], [-3.2, 1.6, -8], pushK(f, 1455, 0.0015), { fov: 40 });
// S10: medium logger membuang celana — LOW ANGLE ringan dari tenggara
// (kamera y=1,2): celana rusak melayang di udara FOREGROUND, logger
// MIDGROUND, tumpukan kayu BACKGROUND.
const S10a = (f: number) => dolly([2.4, 1.2, 3.0], [0, 1.1, 0], pushK(f, 1620, 0.0018), { fov: 40 });
// S11: CU wajah logger — CAM03 slow push-in (MS->MCU): wajah BESAR, ekspresi
// serius + senyum tipis; hutan blur BACKGROUND.
const S11a = (f: number) => dolly([0.6, 1.7, 2.6], [0, 1.5, 0], pushK(f, 1726, 0.0022), { fov: 35 });
// S12: CU logger melambai + end card — CAM03 push-in, golden hour; kamera
// dari barat-daya (geser dari S11): logger MIDGROUND, langit golden +
// pepohonan BACKGROUND, end card bar di bawah dagu.
const S12a = (f: number) => dolly([-1.8, 1.8, 3.4], [0, 1.3, 0], pushK(f, 1805, 0.002), { fov: 40 });

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }],
  2: [{ f: 150, s: S2a }],
  3: [{ f: 300, s: S3a }],
  4: [{ f: 470, s: S4a }],
  5: [{ f: 640, s: S5a }],
  6: [{ f: 820, s: S6a }],
  7: [{ f: 1015, s: S7a }],
  8: [{ f: 1200, s: S8a }],
  9: [{ f: 1455, s: S9a }],
  10: [{ f: 1620, s: S10a }],
  11: [{ f: 1726, s: S11a }],
  12: [{ f: 1805, s: S12a }],
};

// impact kick: SATU kick saat rantai berhenti mati (f 1015), decay 7 f.
// Tidak ada shake lain di mana pun (skill TANPA GLITCH/TANPA GETAR).
const KICKS: [number, number][] = [[1015 / FPS, 1.0]];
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
export const FOREGROUND: Fg[] = [];
