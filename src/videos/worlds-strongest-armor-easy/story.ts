// Timeline of Video 84 — "World's Strongest Armor" (Ricks Clips #8, True Toon Tales).
// Our version of Ricks Clips "World's Strongest Armor #shorts #movie"
// (https://www.youtube.com/watch?v=MNiy9YmfrGY, 2026-02-08, 1:17) — beat, shot,
// framing, warna, kostum SAMA; hanya karakter stickman kita, dunia 3D kita,
// suara kita, CTA yang beda. Naskah ORIGINAL kata-kata sendiri (SCRIPT.md).
// Film aslinya: The Invincible Armour (Hong Kong 1977) — Jenderal Ming Chow
// dijebak atas pembunuhan Menteri Liu oleh Hu Lung; Menteri korup Cheng master
// Iron Armor (pedang/tombak memantul); Chow belajar Iron Armor dari remaja +
// Iron Finger dari cucu master tua; duel akhir: satu titik lemah (breath gate).
// Titik lemah disajikan sopan ("one tiny spot / the breath gate"), tanpa detail vulgar.
// Vertical 9:16, 720x1280, 30 fps, 1890 frames (63.00 s; voice Miles,
// 62.96 dtk, 276 kata, last word "day." ends f1883; pace 4,38 kata/dtk).
// ONE Ming palace courtyard (hall z=-14, gate z=+12) — hard cuts hide every
// change of beat, like the original. Shots timed to words.json
// (~/cartoon-shorts-10/worlds-strongest-armor/voice/words.json).
// Camera grammar = REFERENSI Ricks Clips: mostly STATIS per shot + slow push-in
// halus + HARD CUT (tanpa dissolve). No shake anywhere (skill TANPA GETAR).
//
// WORLD LAYOUT (metres, y=0 ground, camera looks north, -z) — single source of
// truth for build.ts / cast.ts / world.ts:
// - Main hall: facade z=-11, body z -14..-11, x -12..12, wall 5 m, curved
//   green/gold tile roof, ridge ~8.5 m; steps z -10.5..-9; stone lions ±3.2.
// - Side wings at x ±17, z -9 (smaller halls).
// - South gate + wall at z=+12, opening x -2..2, wooden doors.
// - Stone road x -2..2, z -11..12; plaza slab x -8..8, z -9..9.
// - Grass strips x ±(8..26), trees ring, bushes, rocks, red lanterns x ±3.
//
// 11 SHOT:
// S1 hook f0-112: CU Cheng low angle — sword bounces (f0-22), cut f31: arrow
//   bounces (f31-57), "every blade just bounced off" (f67-106). Cheng 60-70%.
// S2 f112-228: MEDIUM — Cheng stands proud, armor glints, soldiers amazed.
// S3 f228-417: MEDIUM hall steps — Chow + Minister Liu; hard cut f324: Hu Lung
//   stabs Liu, soldiers point at Chow (framed).
// S4 f417-552: WIDE — soldiers march out the gate hunting Chow; Cheng watches.
// S5 f552-762: MEDIUM armor demo — sword bounces f656-679, spear bounces
//   f688-715, crowd amazed f727-756.
// S6 f762-946: MEDIUM training — teenager teaches Iron Armor (staff strike,
//   Chow holds), cut f854: grandchildren teach Iron Finger (finger on target).
// S7 f946-1092: MEDIUM — Chow determined, Iron Finger raised ("Unluckily").
// S8 f1092-1257: MACRO cutaway — armored torso + one tiny "breath gate" point
//   pulsing gold (clean cutaway, readable in 1 s).
// S9 f1257-1531: WIDE duel — Cheng laughs, blows bounce f1257-1341; Chow strikes
//   ONE spot f1353-1406 (zap + small flash); armor CRACKS f1416-1461; Cheng
//   falls f1472-1482 (roll to lying + dust burst); name cleared f1494-1526.
// S10 f1531-1711: MEDIUM — Chow stands tall + armor shards on the ground,
//   crowd cheers.
// S11 f1711-1890: FINALE golden — Chow faces the camera, asks the question +
//   end card Subscribe/Like/Share from f1824.
//
// RIG CHECK: sword/arrow/spear bounce — BISA (bounceFx cards + spark burst);
// fall — BISA (mode "fall" for Liu; Cheng tips over via mesh roll + dustFx,
// dissolve to result: burst debu lalu Cheng rebah); Iron Finger strike — BISA
// (bodySide "push" mode, hand on the gate point + zap); crack spreading — BISA
// (crackFx overlay card on Cheng's torso); breath gate — BISA (gateFx pulsing
// gold dot + S8 macro cutaway card); march out the gate — BISA (march mode +
// translate south, MAJU not treadmill); pointing accusation — BISA (wave=1 arm
// raised); lying fallen body — BISA (roll 90 deg pivoting at the feet + dust).
export const FPS = 30;
export const TOTAL = 1890; // 63.00 s; end card overlays from f1824
export const D0 = 0;
export const GATE_X = 0; // gate opening centre (compat)
export const FLAG_X = 30; // unused
export const FLAG_Z = 10; // unused
export const SIGN_X = -70; // unused
export const ARSENAL_X = 28; // unused
export const ENDCARD_START = 1824; // "Subscribe," 60.82 s
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- shared world constants ----------------
export const HALL_FRONT_Z = -11;
export const GATE_Z = 12;
// crowd rows BEHIND the hero (further from the camera, smaller, layered —
// v84 framing fix: the old rows sat SOUTH of the hero, between lens and
// subject, and filled the frame at 60-230%). Rows at z -3.2/-4.3/-5.4, |x|
// small enough for the 9:16 frustum at each shot's camera.
export const CROWD_S2: [number, number][] = [
  [-0.7, -3.2], [0.7, -3.2], [-0.95, -4.3], [0.95, -4.3], [-0.9, -5.4], [0.9, -5.4],
];
export const CROWD_S5: [number, number][] = [
  [-0.7, -3.2], [0.7, -3.2], [-0.9, -4.3], [0.9, -4.3], [-0.9, -5.4], [0.9, -5.4],
];
export const CROWD_S10: [number, number][] = [
  [-0.9, -3.2], [0.9, -3.2], [-1.1, -4.3], [1.1, -4.3], [-0.9, -5.4], [0.9, -5.4],
];
export const CROWD_S11: [number, number][] = [
  [-1.0, -1.2], [1.0, -1.2], [-1.3, -2.2], [1.3, -2.2], [-0.8, -3.2], [0.8, -3.2],
];
// S3b: the two soldiers who point at Chow (accusation) — they stand BEHIND
// Chow/Liu (z -8.4, near the steps), pointing past them, so they never
// occlude the principals and still fit the 9:16 frame (v84 framing fix:
// the old ±2.0, z -5.9 put them out of frame and on top of Liu).
export const ACCUSERS: [number, number][] = [[-1.6, -8.4], [1.6, -8.4]];
// S4: marching column — 8 soldiers, two files x ±1.2, spaced along z; they
// march south at 1.6 m/s and exit through the gate (z > 12.5 = behind wall).
// Starts z -1 (in front of the S4 camera at z -6) so nobody pops in from
// behind the lens, and the lead file is ~7 m from the lens at f460 (v84
// framing fix: the old z -3 start put the lead marcher 3 m from the lens,
// feet below the frame).
export const MARCH_START_Z = [-1, 0.5, 2, 3.5, 5, 6.5, 8, 9.5];
export const MARCH_X = [-1.2, 1.2];

// ---------------- story beats (frames at 30 fps, from words.json) ----------------
export const HOOK_END = 112;   // "off." ends 3.73 s
export const SWORD1 = 3;       // "stabbed"
export const ARROW = 32;       // "shot"
export const EVERY = 71;       // "every"
export const BOUNCED = 92;     // "bounced"
export const STORY = 112;      // "This" — S2 starts
export const MING = 229;       // "In" — S3 starts
export const FRAMED = 283;     // "framed"
export const KILLER = 324;     // "The" (real killer) — S3 cut
export const HU = 347;         // "Hu"
export const BUT = 417;        // "But" — S4 starts
export const CHENG_BLAME = 437;// "Cheng"
export const HUNTER = 493;     // "hunter"
export const MASTERED = 560;   // "mastered" — S5 starts
export const IRON = 577;       // "Iron"
export const SWORDS = 656;     // "Swords"
export const SPEARS = 689;     // "spears"
export const NO_ONE = 728;     // "no"
export const LUCKILY = 763;    // "Luckily," — S6 starts
export const TEEN = 806;       // "teenager"
export const GRAND = 874;      // "grandchildren"
export const IRON_FINGER = 925;// "Iron"
export const UNLUCKILY = 946;  // "Unluckily," — S7 starts
export const ONLY = 975;       // "only"
export const SPOT = 1029;      // "spot"
export const SECRET = 1063;    // "because" — S8 starts
export const BREATH = 1178;    // "breath"
export const GATE = 1184;      // "gate."
export const FINAL = 1257;     // "So" — S9 starts
export const LAUGHED = 1291;   // "laughed"
export const BLOW = 1316;      // "blow"
export const STRUCK = 1366;    // "struck,"
export const ONE_FINGER = 1383;// "finger,"
export const ONE_SPOT = 1401;  // "spot."
export const CRACKED = 1442;   // "cracked"
export const FELL = 1476;      // "fell,"
export const CLEARED = 1513;   // "cleared"
export const SAFE = 1531;      // "It" — S10 starts
export const KEYHOLE = 1601;   // "keyhole"
export const WEAK = 1701;      // "weak"
export const TELL = 1712;      // "So" — S11 starts
export const TRUST = 1805;     // "it?"
export const SUBSCRIBE = 1825; // "Subscribe,"
export const SHARE = 1845;     // "share"
export const DAY_LAST = 1883;  // "day." — last word
// compat aliases (cast.ts/world.ts import some older names)
export const TODAY = DAY_LAST;
export const CTA = SUBSCRIBE;
export const YEAR156 = 0; export const NAME_LIVES = 0;
export const MALUKU = 0; export const SPICE = 0; export const THOMAS = 0;
export const SANIRI_DAY = 0; export const NAME = 0; export const MORNING = 0;
export const WALL = 0; export const FALL_WORD = 0; export const RESIDENT = 0;
export const MARTHA = 0; export const DUTCH300 = 0;
export const HABIS = 0; export const WIPE = 0; export const IMAGINE = 0;
export const ONE_FORT = 0; export const THAT_IS = 0; export const ARREST = 0;
export const BETRAYED = 0; export const AGE34 = 0;

// ---------------- animated world state ----------------
/** white flash: the Iron Finger strike lands f1366 — 7 f decay. */
export const FLASHES: number[] = [1366];
export const flashAt = (f: number): number => {
  for (const s of FLASHES) {
    if (f >= s && f < s + 7) {
      const u = (f - s) / 7;
      return 0.55 * (1 - u) * (1 - u);
    }
  }
  return 0;
};
export const rainAt = (_f: number): number => 0;
export const fogAt = (_f: number): number => 0;
export const gateOpenAt = (_f: number): number => 0;
export const flagDropAt = (_f: number): number => 0;
export const emberAt = (_f: number): number => 0;
export const islandAt = (_i: number, _f: number): number => 0;
export const scanAt = (_f: number): number => 0;
export const scanOn = (_f: number): boolean => false;
export const vanishAt = (_f: number): number => 0;
export const matU = (_f: number): number => -1;
export const flashU = (_f: number): number => 0;
export const wipeLy = (_f: number): number => 0;

/** bounce events: a weapon flies at Cheng's chest, hits, sparks, rebounds.
 *  [launch frame, hit frame, rebound-end frame, kind] */
export type BounceEv = { launch: number; hit: number; end: number; kind: "sword" | "arrow" | "spear" | "fist" };
export const BOUNCES: BounceEv[] = [
  { launch: 0, hit: 14, end: 26, kind: "sword" },   // S1 hook: sword
  { launch: 31, hit: 44, end: 58, kind: "arrow" },  // S1 hook: arrow
  { launch: 656, hit: 668, end: 680, kind: "sword" },// S5 demo: sword
  { launch: 688, hit: 701, end: 716, kind: "spear" },// S5 demo: spear
  { launch: 1298, hit: 1310, end: 1322, kind: "fist" }, // S9 duel: blow 1
  { launch: 1322, hit: 1334, end: 1346, kind: "fist" }, // S9 duel: blow 2
];
/** spark burst frames (contact flashes, 10 f each, like the template bursts).
 *  31 = cut marker: a small flash on the chest the moment the S1 cut lands,
 *  so the sword->arrow cut reads in its first frame (v1: f31-35 identical). */
export const BURST_FRAMES = [14, 31, 44, 668, 701, 1310, 1334, 1366];
/** gate doors swing open f417-460 (S4, hunters march out), stay open. */
export const gateDoorAt = (f: number): number => {
  if (f < 417) return 0;
  if (f >= 460) return 1;
  return smooth((f - 417) / 43);
};
/** armor crack 0..1: spreads across Cheng's chest f1416-1461 ("cracked open"). */
export const crackAt = (f: number): number => {
  if (f < 1416) return 0;
  if (f >= 1461) return 1;
  return smooth((f - 1416) / 45);
};
/** Cheng tips over 0..1: pivots at the feet f1472-1490 ("Cheng fell"), stays lying. */
export const fallAt = (f: number): number => {
  if (f < 1472) return 0;
  if (f >= 1490) return 1;
  return smooth((f - 1472) / 18);
};
/** dust burst at Cheng's fall: f1476-1492. */
export const dustAt = (f: number): number => {
  if (f < 1476 || f >= 1492) return 0;
  return 1 - smooth((f - 1476) / 16);
};
/** breath-gate pulse phase 0..1 (gold dot throbs ~2.5 Hz in S7/S8). */
export const gatePulse = (f: number): number => 0.5 + 0.5 * Math.sin(((f - 946) / 30) * Math.PI * 2 * 2.5);
/** armor glint shimmer on Cheng's chest (S2/S5 idle): 0..1 sparkle. */
export const glintAt = (f: number): number => {
  if ((f >= 150 && f < 158) || (f >= 196 && f < 204) || (f >= 600 && f < 608) || (f >= 730 && f < 738)) {
    const s = [150, 196, 600, 730].find((x) => f >= x && f < x + 8)!;
    return Math.sin(((f - s) / 8) * Math.PI);
  }
  return 0;
};
/** teenager's wooden staff strike 0..1: raised f780, strikes f800, rests f820. */
export const staffAt = (f: number): number => {
  if (f < 780) return 0;
  if (f < 800) return smooth((f - 780) / 20) * 0.5;
  if (f < 812) return 0.5 + smooth((f - 800) / 12) * 0.5;
  if (f < 840) return 1 - smooth((f - 812) / 28) * 0.6;
  return 0.4;
};
/** Chow's duel lunge 0..1 toward Cheng: punch 1 f1298-1310, punch 2 f1322-1334,
 *  finger strike lunge f1353-1366 (holds the finger on the spot to f1406). */
export const lungeAt = (f: number): number => {
  if (f >= 1353 && f < 1406) return 1;
  if (f >= 1406 && f < 1430) return 1 - smooth((f - 1406) / 24);
  if (f >= 1298 && f < 1310) return smooth((f - 1298) / 12);
  if (f >= 1310 && f < 1322) return 1 - smooth((f - 1310) / 12);
  if (f >= 1322 && f < 1334) return smooth((f - 1322) / 12);
  if (f >= 1334 && f < 1353) return 1 - smooth((f - 1334) / 19);
  return 0;
};
/** Hu Lung's lunge at Liu 0..1: enters f324-350, strikes f350-362. */
export const huLungeAt = (f: number): number => {
  if (f < 324) return 0;
  if (f < 350) return smooth((f - 324) / 26) * 0.7;
  if (f < 362) return 0.7 + smooth((f - 350) / 12) * 0.3;
  if (f < 400) return 1 - smooth((f - 362) / 38) * 0.5;
  return 0.5;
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
const CHENG_X: [number, number][] = [
  [0, 0], [417, 0], [418, 4.0], [552, 4.0], [553, 0], [1257, 0], [1258, -1.3], [1890, -1.3],
];
const CHENG_Z: [number, number][] = [
  [0, -2], [417, -2], [418, 10.5], [552, 10.5], [553, -2], [1257, -2], [1258, -3], [1890, -3],
];
export const chengAt = (f: number): CharState => ({
  x: lerpKeys(CHENG_X, f), y: 0, z: lerpKeys(CHENG_Z, f), mode: "stand",
});
const CHOW_X: [number, number][] = [
  [0, -1.0], [552, -1.0], [553, -1.6], [854, -1.6], [855, 0.8], [946, 0.8],
  [947, 0], [1257, 0], [1258, 1.3], [1531, 1.3], [1532, 0], [1711, 0], [1712, 0], [1890, 0],
];
const CHOW_Z: [number, number][] = [
  [0, -7.5], [552, -7.5], [553, -3], [1257, -3], [1258, -3], [1531, -3],
  [1532, -2], [1711, -2], [1712, 0.5], [1890, 0.5],
];
export const chowAt = (f: number): CharState => {
  const s = { x: lerpKeys(CHOW_X, f), y: 0, z: lerpKeys(CHOW_Z, f), mode: "stand" };
  // duel lunge: Chow steps toward Cheng (west) during the blows + finger strike
  if (f >= 1298 && f < 1430) s.x -= lungeAt(f) * 0.55;
  return s;
};
export const liuAt = (f: number): CharState => ({ x: 1.0, y: 0, z: -7.5, mode: "stand" });
/** Hu Lung: walks in from the south f324-350, lunges at Liu f350-362. */
export const huAt = (f: number): CharState => {
  const u = clamp01((f - 324) / 26);
  return { x: 0, y: 0, z: -4.0 - 2.3 * smooth(u), mode: f < 350 ? "walk" : "stand" };
};
export const teenAt = (_f: number): CharState => ({ x: -0.7, y: 0, z: -3, mode: "stand" });
export const kidAt = (i: number, _f: number): CharState =>
  i === 0 ? { x: -0.5, y: 0, z: -3.3, mode: "stand" } : { x: -1.0, y: 0, z: -2.8, mode: "stand" };
/** S4 marching soldier i: file x ±1.2, starts at MARCH_START_Z[i], marches
 *  south 1.6 m/s from f417; phase from real distance (stride 0.8 m). */
export const marchAt = (i: number, f: number): CharState => {
  const z0 = MARCH_START_Z[i], x = MARCH_X[i % 2];
  const z = z0 + 1.6 * Math.max(0, (f - 417) / 30);
  return { x, y: 0, z, mode: f >= 417 && f < 552 ? "walk" : "stand" };
};
export const marchPhase = (i: number, f: number): number =>
  (((f - 417) * 2) / 30 + i * 0.5) % 1;
// compat (template cast imported these; our cast does not use them)
export const travelerAt = (f: number): CharState => chowAt(f);
export const copyAt = (f: number): CharState => chengAt(f);
export const walkerAt = (i: number, f: number): CharState => marchAt(i, f);
export const walkerPhase = (i: number, f: number): number => marchPhase(i, f);
export const pattAt = (f: number): CharState => chowAt(f);
export const pattPhase = (_f: number): number => 0;
export const hammerK = (_f: number): number => 0;
export const STRIKE_FRAMES: number[] = [];
export const SMITH_X = 0; export const SMITH_Z = -2;
export const ANVIL_X = 0; export const ANVIL_Z = -2;

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night" | "silver";
export type Crowd = "hook" | "wide" | "crowd" | "scan" | "tokyo" | "glitch" | "two" | "alone" | "phone" | "finale";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 112, light: "day", crowd: "hook", tau: (t) => t },
  { id: 2, a: 112, b: 228, light: "day", crowd: "wide", tau: (t) => t },
  { id: 3, a: 228, b: 417, light: "day", crowd: "crowd", tau: (t) => t },
  { id: 4, a: 417, b: 552, light: "day", crowd: "wide", tau: (t) => t },
  { id: 5, a: 552, b: 762, light: "day", crowd: "wide", tau: (t) => t },
  { id: 6, a: 762, b: 946, light: "day", crowd: "crowd", tau: (t) => t },
  { id: 7, a: 946, b: 1092, light: "day", crowd: "alone", tau: (t) => t },
  { id: 8, a: 1092, b: 1257, light: "day", crowd: "alone", tau: (t) => t },
  { id: 9, a: 1257, b: 1531, light: "day", crowd: "two", tau: (t) => t },
  { id: 10, a: 1531, b: 1711, light: "day", crowd: "wide", tau: (t) => t },
  { id: 11, a: 1711, b: TOTAL, light: "golden", crowd: "finale", tau: (t) => t },
];
/** HARD CUT semua (gaya referensi Ricks Clips): tanpa dissolve. */
export const XFADE: Record<number, number> = {};

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
/** light is per-FRAME (changes only on cuts): day S1-S10, golden S11. */
export const lightAt = (f: number): Light => (f < 1711 ? "day" : "golden");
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
const pushK = (f: number, f0: number, rate: number, punch = 0, n = 35) => {
  const x = Math.max(0, f - f0);
  let s = rate * x;
  if (punch > rate) for (let i = 0; i < Math.min(x, n); i++) s += (punch - rate) * Math.max(0, Math.min(1, (i + 0.5) / 8, (n - i - 0.5) / 8));
  return Math.exp(-s);
};
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });

// S1a hook — CU Cheng low angle (~68% frame), sword bounces off his chest.
// Camera low (y 0.9) looking slightly up: the villain towers over the lens.
// (v84 framing fix: base pulled back 0.4 m — the push-in ended at 76-78%,
// feet clipped at the bottom edge.)
const S1a = (f: number) => dolly([0.3, 0.9, 3.0], [0, 1.35, -2], pushK(f, 0, 0.0018, 0.005), { fov: 38 });
// S1b cut f31 — arrow bounces; three-quarter low angle from the other side.
const S1b = (f: number) => dolly([-0.9, 1.0, 2.8], [0.1, 1.35, -2], pushK(f, 31, 0.0015), { fov: 38 });
// S2 medium — Cheng stands proud, armor glints, soldiers amazed behind him.
// (v84 framing fix 2: pulled in z 5.2 -> 3.0 — the old shot read 33-34%, too
// small for a medium; Cheng now ~47%, crowd rows behind still whole in frame.)
const S2 = (f: number) => dolly([0, 1.8, 3.0], [0, 1.3, -1.8], pushK(f, 112, 0.0006), { fov: 44 });
// S3a medium two-shot — Chow + Minister Liu at the hall steps, talking.
const S3a = (f: number) => dolly([0, 1.7, -1.0], [0, 1.3, -7.5], pushK(f, 228, 0.0006), { fov: 44 });
// S3b cut f324 — Hu Lung stabs Liu; soldiers point at Chow (framed).
// Pulled back + fov 50 so Chow/Liu read ~34% (v84 framing fix: the old
// fov-54/z 0.8 shot left them at 25% and the accusers out of frame).
const S3b = (f: number) => dolly([0, 1.9, -0.6], [0, 1.2, -6.8], pushK(f, 324, 0.0005), { fov: 50 });
// S4 wide — soldiers march south out the gate; Cheng watches from the gate
// wall (frame-left, small in frame — the camera faces south, so east is
// left). Gate + wall fill the background. (v84 framing fix: camera pulled
// back to z -6 and raised to y 4.0 — the old z -4 lens had the lead marcher
// 3 m away with feet below the frame.)
const S4 = (f: number) => dolly([-0.5, 4.0, -6.0], [0, 1.2, 10], pushK(f, 417, 0.0004), { fov: 58 });
// S5 medium — armor demo: sword + spear bounce, crowd amazed. Near-frontal
// so the crowd rows behind Cheng stay inside the 9:16 frame (v84 framing
// fix: the old 3/4 lens at x 2.4 squeezed the +x crowd out of frame; the
// +x crowd rows are also pulled in 0.2 m and the push-in slowed, because the
// push drifted the right edge out by f750).
// (v84 framing fix 2: pulled in z 4.8 -> 3.4 — the old shot read 37-39%;
// Cheng now ~48%, crowd rows behind still whole in frame.)
const S5 = (f: number) => dolly([0.3, 1.7, 3.4], [0, 1.3, -2], pushK(f, 552, 0.0004), { fov: 42 });
// S6a medium side — teenager strikes Chow with a wooden staff; Chow holds,
// his body glints (Iron Armor learned). (v84 framing fix: pulled back to
// z 3.2 — the two-shot clipped both characters at the frame edges.)
const S6a = (f: number) => dolly([-0.7, 1.7, 3.2], [-0.7, 1.2, -3], pushK(f, 762, 0.0008), { fov: 42 });
// S6b cut f854 — grandchildren teach the Iron Finger: Chow points one finger
// at a small target; the kids point with him.
// (v84 framing fix 2: pulled back z 2.6 -> 2.9 + look x -0.2 -> -0.1 — Chow's
// head right edge clipped past the 15 px margin by f940 under the push-in.)
const S6b = (f: number) => dolly([0, 1.7, 2.9], [-0.1, 1.15, -3], pushK(f, 854, 0.0008), { fov: 48 });
// S7 medium — Chow determined, Iron Finger raised ("Unluckily...").
// (v84 framing fix: moved 0.2 m closer — the old shot read 51.8%, just
// under the 52% close-up floor.)
// (v84 framing fix 2: moved 0.6 m closer again (z 2.8 -> 2.2) — the shot still
// read 47% at f1000, 51% at f1080, under the 52% floor; now ~52% at f1000.)
const S7 = (f: number) => dolly([0, 1.6, 2.2], [0, 1.3, -2], pushK(f, 946, 0.0012), { fov: 40 });
// S8 macro cutaway — armored torso + one tiny breath-gate point pulsing gold.
// Clean cutaway card, fills the frame, readable in 1 s.
const S8 = (f: number) => dolly([0, 1.3, 2.0], [0, 1.25, -1], pushK(f, 1092, 0.0006), { fov: 36 });
// S9 wide duel — Cheng left, Chow right, both whole in frame (v81 lesson:
// pull back + widen, never clip the fighters at the edges).
const S9 = (f: number) => dolly([0, 2.0, 6.0], [0, 1.2, -3], pushK(f, 1257, 0.0004), { fov: 50 });
// S10 medium — Chow stands tall, armor shards on the ground, crowd cheers.
const S10 = (f: number) => dolly([0, 1.7, 5.0], [0, 1.3, -2], pushK(f, 1531, 0.0006), { fov: 42 });
// S11a finale golden — Chow faces the camera, asks the question.
const S11a = (f: number) => dolly([0, 1.7, 5.8], [0, 1.35, 0.3], pushK(f, 1711, 0.0008), { fov: 42 });
const S11b = (f: number) => dolly([0, 1.9, 5.8], [0, 1.45, 0.3], pushK(f, 1711, 0.0008), { fov: 42 });

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 31, cut: true, s: S1b },
  ],
  2: [{ f: 112, s: S2 }],
  3: [
    { f: 228, s: S3a },
    { f: 324, cut: true, s: S3b },
  ],
  4: [{ f: 417, s: S4 }],
  5: [{ f: 552, s: S5 }],
  6: [
    { f: 762, s: S6a },
    { f: 854, cut: true, s: S6b },
  ],
  7: [{ f: 946, s: S7 }],
  8: [{ f: 1092, s: S8 }],
  9: [{ f: 1257, s: S9 }],
  10: [{ f: 1531, s: S10 }],
  11: [
    { f: 1711, s: S11a },
    { f: 1711, dur: 179, s: S11b },
  ],
};

// No impact kick in this video (no explosion — skill TANPA GETAR).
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
