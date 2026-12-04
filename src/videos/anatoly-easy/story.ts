// Timeline of the Anatoly short — "Anatoly, the Cleaner Who Lifted the
// Heaviest Barbell" (Video 70, Global, True Toon Tales; tren HOT 4 Des 2026:
// "disguised cleaner gym prank", tren Shorts AS #2).
// Vertical 9:16, 720x1280, 30 fps, 1971 frames (65.688 s voice Miles speed 120,
// words.json: ~/cartoon-shorts-10/anatoly/voice/words.json,
// 244 kata Whisper, last word "day." ends 65.34 s; pace 3.76 kata/dtk, DALAM gate 3,5-4,1).
// Fakta terverifikasi (SCRIPT.md): Vladimir Shmondenko (lahir 10 Agu 1999,
// Kryshtopivka, Ukraina); remaja membangun gym dari suku cadang traktor Soviet
// + roda mobil + bata, sabuk dari tali kekang kuda; deadlift PR 290 kg,
// squat 210 kg, bench 150 kg, 180 cm / 78 kg; juara 1 Kyiv Cup Teen 2017+2018,
// juara 3 Ukrainian Championship Teen 2018, juara 3 GPA World Teen 2018;
// prank cleaner: seragam longgar + pel + ember (masing-masing 32 kg),
// video 15 Jun 2023: 5,5 jt likes; "I train only with mop!".
// KEJUJURAN (SCRIPT.md): naskah TIDAK mengklaim angka kg untuk barbel prank —
// hanya "the heaviest barbell" + "lifted it". Angka 290 kg = PR kompetitif.
// Shots timed to the voice words (words.json — gambar HARUS cocok dengan kata
// yang sedang diucapkan; daftar shot SCRIPT.md yang diperbarui 4 Des ~18:19
// TIDAK dipakai mentah-mentah karena rentang waktunya tidak cocok dengan
// narasi — mis. S2 baru "mengepel" di 4-9 dtk padahal suara berkata "picked
// it up", S5 baru "deadlift" di 20-27 dtk padahal suara berkata "he mopped
// the floor". Yang dipakai dari update itu: ATURAN GAYA KAMERA + WALK CYCLE
// + RENDER di bawah; timing shot tetap ikut words.json).
// GAYA KAMERA = Ricks Clips (Kondo 4 Des ~18:19 WIB): mostly STATIS per shot
// + slow push-in halus (hold selalu creeping pelan) + HARD CUT, satu subjek
// jelas di tengah; JANGAN gerak kamera liar (orbit/crane/truck/arc/steadicam
// follow dihapus — dulu ada di S2/S3/S4/S5/S6/S10/S11, sekarang statis).
// SATU signature move per video: SIDE TRACKING deadlift S8 (dolly-in pelan
// di sisi barbel, termotivasi pull) + bar melengkung. Gerakan berat lain
// HANYA di beat yang butuh. Every visual reaction lands 0-3 frames before
// its word. NO camera shake anywhere, except TWO deliberate 7 f impact kicks
// (one-hand lift lock f 965, deadlift lockout f 1150).
//
// WORLD LAYOUT (metres, y=0 ground) — see build.ts:
// - GYM interior: x -14..+14, z -10..+10, walls h 5.5; door south (z=+10, x=0).
// - Lifting platform (wood 4.5x3 m) centre (0,0,0); the heavy barbell along x
//   at z=0 (plates x=+-1.0, r=0.225 — bumper 45 cm ASLI); lifter stands at
//   (0,0,0.45) facing -z (bar in front of his shins).
// - Dumbbell racks north wall (z=-8.8) + east wall (x=12.5); cable machines
//   west wall (x=-12.5); squat racks (-11,-8) + (11,8); benches (4,-5),
//   (-6,4.5), (7,5); mirror wall north (z=-9.9); posters + clock; ceiling
//   light panels y=5.5. Mopping spot (-2.5,0,3.5); bucket beside it.
// - Giant bodybuilder (S6): (1.8,0,2.8) lifting dumbbells, waves "don't touch".
// - VILLAGE FLASHBACK (S4, golden hour): centre (-45,0,30) — wooden house
//   (-52,0,36), old tractor (-44,0,28), car wheels (-40,0,32), brick pile
//   (-42,0,34), teen Vladimir building at (-44,0,30), fence + trees + dirt.
// - COMPETITION dressing (S8 only, on the same platform): banners KYIV CUP /
//   290 KG, judges seated (+-4,0,-4.5), medals table (5,0,-4), crowd arc z=-7.
// - JAR cutaway (S9b): glass jar + coins on a table at (3,0.95,-4.5).
// Camera safety: no tall prop within 5 m of any camera path — enforced in
// world.ts (camClear) and verified by check-clearance.py.
//
// RIG CHECK (every script action: BISA, or "Stage it as"):
// - "walked into the gym with a mop and a bucket" -> Anatoly walks FORWARD
//   (translate z 9.5 -> 0.45, mode "march", mop Fx in hand, bucket beside the
//   door) — BISA (walk translates, never in place).
// - "every bodybuilder started laughing" -> 10+ bodybuilders, expr "laugh",
//   heads back — BISA (expr + headTilt).
// - "walked up to the heaviest barbell... and picked it up like it was
//   nothing" -> side view, one hand to the bar, bar rises to waist height,
//   holds, sets down (liftAt) — BISA (barbellY + one-hand Fx grip).
// - "he built his own: tractor parts, car wheels, and bricks" -> flashback:
//   teen Vladimir kneels/bends at a tractor wheel + brick pile, hammer in
//   hand (mode "push", pose 0.6) — BISA (push mode = hinged at hips).
// - "He even made his lifting belt from an old horse harness" -> teen holds
//   the leather belt up (belt Fx) — BISA (Fx card in hand).
// - "He mopped the floor next to men lifting twice his size" -> mopping:
//   BOTH hands on the handle, push-pull sway (mopAt, 40 f cycle), bucket
//   beside him — BISA (mop Fx + two-hand grip drawn in the card).
// - "when they told him not to touch the heavy barbell, he smiled" ->
//   giant waves one hand (waveAt) + Anatoly expr "smile" — BISA.
// - "and lifted it. With one hand." -> CU top-down 3/4: ONE hand grips the
//   bar, bar rises + bends slightly (bendAt), cut to the giant's shocked face
//   (expr "shock", eyes wide, mouth open) — BISA.
// - "His deadlift record is two hundred and ninety kilograms" -> COMPETITION
//   deadlift, FULL form (deadliftAt): setup hinged (push pose 1, flat back,
//   arms vertical, bar over mid-foot) -> pull (pose 1 -> 0, bar rises
//   STRAIGHT up, 1080-1150) -> lockout upright, bar at thigh, judge's hand
//   rises — BISA (push mode + barbellY + judge arm Fx).
// - "Luckily... Unluckily, their pride did not survive the day" -> deadpan:
//   bodybuilders polite smile + slumped shoulders (expr "smile_closed" /
//   "nervous") — BISA.
// - "Every rep is a coin in the jar" -> cutaway: glass jar, coins drop in
//   ONE BY ONE (coinAt 0..6) — BISA (3D coins scale in, no pop).
// - "I train only with mop!" -> Anatoly raises the mop like a trophy
//   (mopRaiseAt), crowd cheers (expr "laugh", arms up) — BISA.
// - "next time a cleaner walks into your gym, let him clean" -> callback:
//   Anatoly walks in again, crowd PARTS to let him pass (crowdPartAt) — BISA.
// - CTA voice over end card — BISA (end card overlay from ENDCARD_START).
//
// TABEL KONTINUITAS (every change happens ON SCREEN in the named setup):
// - Anatoly: cleaner outfit (blue overalls + cap + moustache) in S1-S3, S5-S7,
//   S9-S11; competition singlet + belt in S8 ONLY (hard cut hides the change).
// - The mop: in his hand (S1, S5, S6), raised as trophy (S10), in hand (S11).
//   The bucket: by the door (S1), by the mopping spot (S5, S6).
// - The heavy barbell: on the platform (S2, S3, S5-S7), lifted one-handed
//   (S2, S7), competition bar loaded with COLOURED plates (S8).
// - Sky: bright day gym (S1-S3, S5-S11) -> golden hour village (S4 only).
//   The sun does not jump mid-shot; light changes only on cuts.
export const FPS = 30;
export const TOTAL = 1971; // 65.688 s voice (65.70 s); end card overlays from f 1880
export const D0 = 0; // ground (m)
export const ENDCARD_START = 1880; // "Subscribe," 62.66 s: Subscribe + Like + Share (visual only)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- story beats (frames at 30 fps, from words.json) ----------------
export const LAUGH_END = 117;   // "laughing." ends 3.90 s — hook punch lands
export const THEN = 130;         // "Then" 4.32 s — S2 starts (walk to the barbell)
export const PICKED = 188;       // "picked" 6.28 s — the one-hand lift starts
export const NOTHING = 218;      // "nothing." 7.28 s — bar held up, casual
export const HIS = 235;          // "His" 7.82 s — S3 starts (name + village)
export const TEENAGER = 403;     // "teenager," 13.44 s — flashback is running
export const TRACTOR = 457;      // "tractor" 15.24 s — tractor parts on screen
export const BRICKS = 515;       // "bricks." 17.18 s — brick pile on screen
export const HARNESS = 592;      // "harness." 19.74 s — belt from horse harness
export const YEARS = 610;        // "Years" 20.32 s — S5 starts (years later)
export const MOPPED = 776;       // "mopped" 25.88 s — S6 starts (mopping)
export const TOLD = 856;         // "told" 28.54 s — "don't touch" wave
export const SMILED = 909;       // "smiled" 30.30 s — Anatoly smiles
export const LIFTED = 937;       // "lifted" 31.22 s — the one-hand lift (S7)
export const ONE_HAND = 965;     // "hand." 32.18 s — bar held one-handed, lock
export const BUT = 988;          // "But" 32.94 s — S8 starts (competition)
export const DEADLIFT_REC = 1113;// "deadlift" 37.10 s — the record is named
export const KG290 = 1134;       // "290" 37.80 s — the number lands
export const MEDALS = 1246;      // "medals" 41.52 s — medals on screen
export const SHOWED_UP = 1290;   // "up." 43.00 s — "before the camera ever showed up"
export const LUCKILY = 1306;     // "Luckily," 43.52 s — S9 starts (deadpan)
export const UNLUCKILY = 1371;   // "Unluckily," 45.70 s — pride did not survive
export const THINK = 1447;       // "Think" 48.24 s — jar cutaway starts
export const COIN_JAR = 1529;    // "jar." 50.96 s — last coin drops
export const FIFTEEN = 1592;     // "15," 53.06 s — started saving at fifteen
export const NEVER_STOPPED = 1627;// "stopped." 54.24 s — he never stopped
export const MOP_LINE = 1738;    // "I" 57.92 s — "I train only with mop!"
export const MOP_WORD = 1782;    // "mop." 59.40 s — mop raised like a trophy
export const SO = 1799;          // "So" 59.96 s — S11 starts (callback)
export const LET_CLEAN = 1849;   // "clean." 62.18 s — let him clean
export const SUBSCRIBE = 1880;   // "Subscribe," 62.66 s — CTA voice starts
export const DAY = 1960;         // "day." 65.34 s — last word

// ---------------- beat boundaries (frames) ----------------
// Beat 1 hook + walk + lift 0-394 | Beat 2 flashback 394-600 |
// Beat 3 cleaner again + one-hand lift 600-988 | Beat 4 competition 988-1300 |
// Beat 5 deadpan + analogy 1300-1546 | Beat 6 trophy + callback + CTA 1546-1971

// ---------------- animated world state (0..1, no pop-in anywhere) ----------------
/** no white flash in this video (no explosion, no lightning) */
export const FLASHES: number[] = [];
export const flashAt = (_f: number): number => 0;
/** Anatoly's walk: door (z 9.5) -> platform (z 0.45), S1 slow stroll then
 *  S2 brisk walk. Returns z; x stays 0 in the gym. */
export const anatolyWalkZ = (f: number): number => {
  if (f < 120) return 9.5 - 3.0 * smooth(f / 120);            // S1: stroll in
  if (f < 205) return 6.5 - 6.05 * smooth((f - 120) / 85);   // S2: brisk walk to the bar
  return 0.45;
};
/** S5: walks from the door to the mopping spot (-2.5, 3.5), then mops along x.
 *  S11: walks from the door to (0, 2.5). */
export const anatolyX = (f: number): number => {
  if (f >= 600 && f < 660) return -2.5 * smooth((f - 600) / 60);
  if (f >= 660 && f < 768) return -2.5 + 1.0 * smooth((f - 660) / 108);
  if (f >= 1800 && f < 1880) return 0;
  if (f >= 600 && f < 930) return -1.5;
  return 0;
};
export const anatolyZ2 = (f: number): number => {
  if (f >= 600 && f < 660) return 8.0 - 4.5 * smooth((f - 600) / 60);
  if (f >= 660 && f < 930) return 3.5;
  if (f >= 1800 && f < 1880) return 8.0 - 5.5 * smooth((f - 1800) / 80);
  if (f >= 1880) return 2.5;
  return 0.45;
};
/** walk phase 0..1 for the march cycle: 0.8 m per step.
 *  WALK CYCLE (Kondo 4 Des ~18:19, repo walking-characters-remotion):
 *  walkPhase = t * 4 * speed + offset — DI SINI ditulis dalam bentuk JARAK
 *  (phase = jarak tempuh / 0,8 m), yang SAMA dengan rumus repo bila speed =
 *  kecepatan jalan aktual (frekuensi = speed / 0,8). Bentuk jarak DIPILIH
 *  dengan sengaja: jalan kita pakai easing smooth() (speed berubah-ubah saat
 *  start/stop) — phase berbasis waktu akan membuat kaki BERGESER di lantai
 *  saat badan melambat (treadmill/slide BUG); phase berbasis jarak menjamin
 *  kaki menapak TEPAT saat badan maju (kecepatan maju = panjang langkah x
 *  frekuensi, selalu). toon.ts "march" (front + side) sudah mengimplementasi
 *  sisanya: kaki ayun berlawanan fase poros pinggul, foot lift max(0,sin)*L
 *  saat ayun ke depan, bob 2x frekuensi (terendah saat kontak), sway
 *  rotation.z sin(phase), lengan ayun BERLAWANAN dengan kaki sisi sama
 *  (+-25-30 deg). Kaki bergerak tapi badan tidak maju = BUG; badan maju tapi
 *  kaki diam = BUG — keduanya tidak mungkin di sini karena phase = f(jarak). */
export const walkPhase = (f: number): number => {
  let d = 0;
  if (f < 120) d = 3.0 * smooth(f / 120);
  else if (f < 205) d = 3.0 + 6.05 * smooth((f - 120) / 85);
  else if (f >= 600 && f < 660) d = 5.2 * smooth((f - 600) / 60);
  else if (f >= 1800 && f < 1880) d = 5.5 * smooth((f - 1800) / 80);
  return (d / 0.8) % 1;
};
/** the casual one-hand lift 0 (bar on the floor) .. 1 (bar at waist, held):
 *  S2: up 188-218, hold, down 226-234. S7: up 937-965, hold to 988. */
export const liftAt = (f: number): number => {
  if (f >= 188 && f < 218) return smooth((f - 188) / 30);
  if (f >= 218 && f < 226) return 1;
  if (f >= 226 && f < 234) return 1 - smooth((f - 226) / 8);
  if (f >= 937 && f < 965) return smooth((f - 937) / 28);
  if (f >= 965 && f < 988) return 1;
  return 0;
};
/** the bar bends under load 0..1: slight sag at the one-hand lift peak and
 *  at the competition lockout (heavy plates). */
export const bendAt = (f: number): number => {
  if (f >= 950 && f < 988) return 0.6 * smooth((f - 950) / 15);
  if (f >= 1120 && f < 1300) return 0.8 * smooth((f - 1120) / 30);
  return 0;
};
/** the barbell height above the floor (m): casual lift = waist 0.75 m;
 *  competition deadlift: shaft ends at 0.275 + 0.62 = ~0.9 m (mid-thigh) at
 *  lockout. v2: dulu 0.9 (shaft 1,175 m = setinggi pinggang/dada) — dari
 *  belakang/samping bar itu terbaca seperti bar squat rack, bukan deadlift. */
export const barbellY = (f: number): number => {
  const l = liftAt(f);
  if (l > 0) return l * 0.75;
  if (f >= 1080 && f < 1150) return 0.62 * smooth((f - 1080) / 70);
  if (f >= 1150 && f < 1300) return 0.62;
  return 0;
};
/** the competition deadlift: pose 1 (hinged, flat back, hands to the bar) ..
 *  0 (upright lockout). Setup 988-1080, pull 1080-1150, hold 1150-1300. */
export const deadliftPose = (f: number): number => {
  if (f < 1080) return 1;
  if (f < 1150) return 1 - smooth((f - 1080) / 70);
  return 0;
};
/** the judge's hand rises 0..1 at the lockout (the "good lift" signal) */
export const judgeAt = (f: number): number => {
  if (f < 1150) return 0;
  if (f < 1180) return smooth((f - 1150) / 30);
  return 1;
};
/** mopping sway 0..1: push-pull cycle, 40 f, only while mopping (S5b, S6).
 *  Two hands on the handle, mop head on the floor, push forward + pull back. */
export const mopAt = (f: number): number => {
  if (f < 660 || f >= 930) return 0;
  const ph = ((f - 660) % 40) / 40;
  return ph < 0.5 ? ph / 0.5 : 1 - (ph - 0.5) / 0.5;
};
/** the giant waves "don't touch" 0..1: hand up 856-880, wave 880-909, down. */
export const waveAt = (f: number): number => {
  if (f < 856 || f >= 920) return 0;
  if (f < 880) return smooth((f - 856) / 24);
  if (f < 909) return 1;
  return 1 - smooth((f - 909) / 11);
};
/** the mop raised like a trophy 0..1: up 1738-1782 ("I train only with mop!"),
 *  held high to 1800. */
export const mopRaiseAt = (f: number): number => {
  if (f < MOP_LINE) return 0;
  if (f < MOP_WORD) return smooth((f - MOP_LINE) / (MOP_WORD - MOP_LINE));
  if (f < 1800) return 1;
  return 0;
};
/** coins in the jar 0..6: one drops every ~12 f from THINK (1447) to COIN_JAR. */
export const coinAt = (f: number): number => {
  if (f < THINK) return 0;
  return Math.min(6, Math.floor((f - THINK) / 12) + 1);
};
/** the crowd parts for the cleaner 0..1: S11, 1800-1880, everyone steps aside. */
export const crowdPartAt = (f: number): number => {
  if (f < 1800) return 0;
  if (f < 1880) return smooth((f - 1800) / 80);
  return 1;
};
/** the shocked face: the giant's jaw drops 960-988 (S7b) */
export const shockAt = (f: number): number => {
  if (f < 955) return 0;
  if (f < 975) return smooth((f - 955) / 20);
  return 1;
};

// ---------------- positions ----------------
/** Anatoly's spot in the gym: platform (S1-S3, S7-S10) or mopping (S5-S6) or
 *  walking in (S11). The flashback uses teenAt instead. */
export type AnatolyState = { x: number; z: number; moving: boolean; phase: number };
export const anatolyAt = (f: number): AnatolyState => {
  if (f >= 394 && f < 600) return { x: -44, z: 30, moving: false, phase: 0 }; // flashback (teen, cast uses teenAt)
  if (f >= 600 && f < 930) return { x: anatolyX(f), z: anatolyZ2(f), moving: f < 660, phase: walkPhase(f) };
  if (f >= 1800) return { x: 0, z: anatolyZ2(f), moving: f < 1880, phase: walkPhase(f) };
  return { x: 0, z: anatolyWalkZ(f), moving: f < 205, phase: walkPhase(f) };
};
/** teen Vladimir in the village (S4): building his gym at the tractor. */
export const teenAt = (f: number): { x: number; z: number } => ({ x: -44, z: 30 });
/** the giant bodybuilder (S6): at (1.8, 0, 2.8), lifting dumbbells. */
export const GIANT: V3 = [1.8, 0, 2.8];
/** gym crowd spots (x, z) — 10+ people in the wide shots. The S11 parting
 *  shifts the two nearest the door sideways by crowdPartAt * 1.6 m. */
export const CROWD: [number, number][] = [
  [-6, -4], [-3, -6], [5, -5], [7, -2], [-8, 2], [8, 6], [3, 6], [-2, 7],
  [6, -7], [-9, -6], [9, 1], [-5, 6],
];
/** competition crowd arc (S8): behind the platform + sides. */
export const COMP_CROWD: [number, number][] = [
  [-6, -7], [-3, -7.5], [0, -7.5], [3, -7.5], [6, -7], [-8, -4], [8, -4], [-7, 5], [7, 5],
];
/** judges (S8): seated either side of the platform, facing it. */
export const JUDGES: [number, number][] = [[-4, -4.5], [4, -4.5]];

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night" | "silver";
export type Crowd = "hook" | "walklift" | "name" | "flashback" | "years" | "mop" | "onehand" | "comp" | "deadpan" | "trophy" | "callback";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 120, light: "day", crowd: "hook", tau: (t) => t },          // hook: STOP SCROLL — low angle, cleaner enters, everybody laughs
  { id: 2, a: 120, b: 234, light: "day", crowd: "walklift", tau: (t) => t },   // static side: walks to the barbell, picks it up one-handed
  { id: 3, a: 234, b: 394, light: "day", crowd: "name", tau: (t) => t },       // static medium 3/4: name + village, bodybuilders laughing
  { id: 4, a: 394, b: 600, light: "golden", crowd: "flashback", tau: (t) => t },// FLASHBACK village golden hour: teen builds his gym
  { id: 5, a: 600, b: 768, light: "day", crowd: "years", tau: (t) => t },      // static medium: years later, cleaner outfit, mops the gym
  { id: 6, a: 768, b: 930, light: "day", crowd: "mop", tau: (t) => t },        // static two-shot: mops next to the giant; "don't touch" wave
  { id: 7, a: 930, b: 988, light: "day", crowd: "onehand", tau: (t) => t },    // CU top-down 3/4: ONE hand lifts the bar; shocked face
  { id: 8, a: 988, b: 1300, light: "day", crowd: "comp", tau: (t) => t },      // competition low-angle hero: deadlift 290 kg, judges + medals
  { id: 9, a: 1300, b: 1546, light: "day", crowd: "deadpan", tau: (t) => t },  // deadpan smiles + jar cutaway (coins drop one by one)
  { id: 10, a: 1546, b: 1800, light: "day", crowd: "trophy", tau: (t) => t },  // static medium: mop raised like a trophy, crowd cheers
  { id: 11, a: 1800, b: TOTAL, light: "day", crowd: "callback", tau: (t) => t },// static wide callback: cleaner walks in again, crowd parts + end card
];
/** Dissolve 8 f ONLY in/out of the flashback (place/time change, skill:
 *  XFADE at place/time changes). Everything else is a HARD CUT. */
export const XFADE: Record<number, number> = { 4: 8, 5: 8 };

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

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

// ---- framings (4 Des 2026, "ANGLE KAMERA HARUS 3D DARI SEGALA ARAH DAN
// BAGUS" + 4 Des ~18:19 "GAYA KAMERA = Ricks Clips"): tiap shot punya
// foreground + midground + background jelas, arah BERVARIASI, JANGAN dua shot
// berurutan dari sudut sama (aturan 30°) — TAPI kamera mostly STATIS + slow
// push-in halus + HARD CUT (tanpa orbit/crane/truck/arc/follow); satu subjek
// jelas di tengah; SATU signature move: side tracking deadlift S8.
// Lensa = vertical fov: 24mm→53°, 28mm→46°, 35mm→38°, 50mm→27°, 85mm→16°.
// S1 hook — CAM29 low angle (24mm, 1,1 m di bawah eye level, mendongak):
// kamera rendah (y=0,55) di dalam gym menatap pintu selatan; Anatoly masuk
// dari pintu (midground), binaragawan tertawa di background, lantai karet
// foreground. Push-in pelan.
const S1a = (f: number) => dolly([0.4, 0.9, 2.2], [0, 1.4, 8.0], pushK(f, 0, 0.0022), { fov: 53 }); // pulled back (stills QA: the tight low angle hid the laughing crowd — now 4-6 bodybuilders flank the door path in frame)
// S2 — CAM11 STATIC side (50mm, gaya Ricks Clips): kamera di sisi barat
// (x=-5,0) + slow push-in pelan; LOOK MENGIKUTI Anatoly (z 6,5 -> 0,45):
// v1 look tetap z=0,45 sementara dia masih di z~3 — dia di luar frame /
// di belakang bidang kamera. Kamera di z=6,2 (selatan titik awal jalan)
// supaya dia selalu di depan lensa; pan mengikuti jalan itu termotivasi
// aksi (bukan orbit). Rak dumbbell + cermin di background, bench foreground.
const S2a = (f: number) => dolly([-5.0, 2.2, 6.2], [0, 1.2, anatolyWalkZ(f)], pushK(f, 120, 0.0012), { fov: 42 }); // v2: look = anatolyWalkZ(f) (dulu look z=0,45 tetap — Anatoly tak kelihatan t 4-7,8 dtk)
// S3 — CAM06 STATIC three-quarter (35mm, gaya Ricks Clips): kamera DIAM di
// tenggara + slow push-in pelan; Anatoly smug di platform, barbel foreground,
// kerumunan + rak di background. Satu subjek jelas di tengah.
const S3a = (f: number) => dolly([3.9, 2.0, 3.9], [0, 1.3, 0.3], pushK(f, 234, 0.0012), { fov: 40 });
// S4 flashback — S4a CAM07 STATIC wide (28mm, gaya Ricks Clips): kamera DIAM
// + slow push-in pelan; wide desa golden hour (traktor foreground, rumah +
// pagar + pohon + langit). S4b cut f=480: CAM24 STATIC medium pada remaja
// Vladimir yang membangun (traktor foreground, rumah background).
const S4a = (f: number) => dolly([-38, 2.2, 38], [-44, 1.2, 30], pushK(f, 394, 0.0008), { fov: 46 });
const S4b = (f: number) => dolly([-39.5, 2.0, 36.0], [-44, 1.0, 30.3], pushK(f, 480, 0.0015), { fov: 40 }); // v2: ditarik mundur (dulu 6,3 m — traktor mengisi frame jadi kotak cokelat tanpa roda); kini traktor utuh (roda/kabin/knalpot) + remaja di frame. Look z=30,3: ray tengah lewat 1,3 m dari AABB traktor (clearance >=1,0 m)
// S5 — CAM08 STATIC medium (28mm, gaya Ricks Clips): kamera DIAM + slow
// push-in pelan; Anatoly masuk + mengepel (dia yang bergerak, kamera diam);
// lampu panel foreground atas, lantai midground.
const S5a = (f: number) => dolly([2.5, 2.2, 8.5], [-2.0, 1.0, 3.5], pushK(f, 600, 0.001), { fov: 46 });
// S6 — CAM36 STATIC two-shot (35mm, gaya Ricks Clips): kamera DIAM + slow
// push-in pelan; Anatoly mengepel foreground-kiri, raksasa mengangkat
// dumbbell midground-kanan, rak + cermin background.
const S6a = (f: number) => dolly([-3.5, 2.0, 6.8], [-0.5, 1.1, 2.8], pushK(f, 768, 0.0012), { fov: 40 });
// S7 — S7a OBJ01 push-in objek top-down 3/4 (35mm): barbel dari atas-samping,
// tangan Anatoly menggenggam bar (mekanisme HARUS kelihatan), piringan bumper
// foreground, lantai platform background. S7b cut f=960: CAM38 push to
// close-up (85mm -> fov 24): wajah raksasa kaget, mata melotot, mulut terbuka.
const S7a = (f: number) => dolly([2.2, 2.6, 3.2], [0, 0.4, 0.1], pushK(f, 930, 0.0025), { fov: 35 }); // v2: dirapatkan (dulu 5,6 m — Anatoly kecil, kaki push lunge diagonal biru masuk frame bawah tangan). Kaki push kini paralel (toon.ts) jadi bentuk biru itu hilang.
const S7b = (f: number) => dolly([3.6, 1.9, 5.2], [1.8, 1.7, 2.8], pushK(f, 960, 0.002), { fov: 24 });
// S8 — CAM11 3/4 dari TENGGARA (profil): v2a kamera barat-daya melihat
// PUNGGUNG lifter — bar tersembunyi di balik badan, juri + spanduk di luar
// frame. Dari tenggara, lifter PROFIL (badan tipis, bar menjulur ke kiri-
// kanan + kedua piringan warna kelihatan, tangan ke bar terbaca), juri kiri
// + penonton + spanduk "290 KG" di background utara masuk frame.
const S8a = (f: number) => {
  const u = smooth((f - 988) / 312);
  return dolly([5.0 - 0.7 * u, 1.8, 4.0 - 0.4 * u], [0, 1.0, -0.2], pushK(f, 988, 0.0008), { fov: 56 });
};
// S9 — S9a CAM03 push-in medium (50mm, fov 27): binaragawan tersenyum sopan
// tapi lesu, bahu turun; Anatoly di samping tersenyum. S9b cut f=1440: OBJ13
// macro slider (100mm -> fov 20) top-down 3/4 pada toples kaca — koin jatuh
// satu per satu, terbaca dalam 1 detik.
const S9a = (f: number) => dolly([-3.8, 2.0, 6.2], [0, 1.3, 0], pushK(f, 1300, 0.0018), { fov: 40 }); // widened (stills QA: fov 27 showed only 1 of 4 people — Anatoly + 2 bodybuilders were outside the 7.7 deg half-fov; now the deadpan group reads)
const S9b = (f: number) => dolly([4.6, 2.2, -1.8], [3, 1.0, -4.5], pushK(f, 1440, 0.0015), { fov: 20 });
// S10 — CAM25 STATIC medium (28mm, gaya Ricks Clips): kamera DIAM di
// tenggara + slow push-in pelan; Anatoly mengangkat pel seperti trofi (dia
// yang bergerak naik, kamera diam); kerumunan bersorak di background, lampu
// gym di atas. Arc dihapus — signature move video ini HANYA side tracking S8.
const S10a = (f: number) => dolly([3.5, 2.0, 5.0], [0, 1.4, 0.45], pushK(f, 1546, 0.0008), { fov: 46 });
// S11 — S11a CAM09 STATIC wide (32mm, gaya Ricks Clips): kamera DIAM di dekat
// pintu selatan + slow push-in pelan; Anatoly masuk lagi menjauhi kamera,
/// kerumunan minggir memberi jalan (dia yang bergerak, kamera diam). S11b cut
// f=1880: CAM03 slow push-in CU wajah tersenyum (50mm, fov 27) + end card.
const S11a = (f: number) => dolly([2.5, 1.9, 9.0], [0, 1.5, 4.0], pushK(f, 1800, 0.0012), { fov: 40 }); // z=9.0: 0,7 m dari dinding selatan (aturan fisik clearance >=0,5 m)
const S11b = (f: number) => dolly([0.5, 1.75, 4.6], [0, 1.5, 2.5], pushK(f, 1880, 0.002), { fov: 27 }); // look 1.5 (stills QA: chin touched the end-card bar top — face sits a touch higher now)

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }],
  2: [{ f: 120, s: S2a }],
  3: [{ f: 234, s: S3a }],
  4: [
    { f: 394, s: S4a },
    { f: 480, cut: true, s: S4b },
  ],
  5: [{ f: 600, s: S5a }],
  6: [{ f: 768, s: S6a }],
  7: [
    { f: 930, s: S7a },
    { f: 960, cut: true, s: S7b },
  ],
  8: [{ f: 988, s: S8a }],
  9: [
    { f: 1300, s: S9a },
    { f: 1440, cut: true, s: S9b },
  ],
  10: [{ f: 1546, s: S10a }],
  11: [
    { f: 1800, s: S11a },
    { f: 1880, cut: true, s: S11b },
  ],
};

// impact kicks: TWO deliberate 7 f kicks — one-hand lift lock (f 965) and
// deadlift lockout (f 1150). Decay 7 f, flip sign every frame. No other shake.
const KICKS: [number, number][] = [[965 / FPS, 0.6], [1150 / FPS, 1.0]];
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
