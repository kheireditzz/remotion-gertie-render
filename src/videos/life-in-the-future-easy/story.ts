// Timeline of Video 81 — "Life In The Future" (Ricks Clips #5, True Toon Tales).
// Our version of Ricks Clips "Life In The Future #shorts #movie"
// (https://www.youtube.com/watch?v=_mht1iTObJA, 2026-02-03, 1:39) — beat, shot,
// framing, warna, kostum SAMA; hanya karakter stickman kita, dunia 3D kita,
// suara kita, CTA yang beda. Naskah ORIGINAL kata-kata sendiri (SCRIPT.md).
// Vertical 9:16, 720x1280, 30 fps, 1860 frames (62.00 s; voice Miles speed 155,
// 59.19 dtk, 246 kata heard, last word "day." ends f1772; pace 4,21 kata/dtk).
// ONE futuristic plaza, TWO glass pods side by side (NEW YORK left/blue,
// TOKYO right/red) — hard cuts hide the "teleport" between pods, like the original.
// Shots timed to words.json (~/cartoon-shorts-10/life-in-the-future/voice-en/).
// Camera grammar = REFERENSI Ricks Clips: mostly STATIS per shot + slow push-in
// halus + HARD CUT (tanpa dissolve). No shake anywhere (skill TANPA GETAR).
//
// WORLD LAYOUT (metres, y=0 ground, camera looks north, -z) — single source of
// truth for build.ts / cast.ts / world.ts:
// - Plaza: x -32..32, z -26..26 (pavement + grass strips + planters).
// - NY pod (-3.2, 0, -1.5), TOKYO pod (3.2, 0, -1.5); pod doors face south (+z).
// - NY skyline west (x -30..-10, z -24..-14), Tokyo skyline east (x 10..30).
// - Traveler (red shirt, like the original) positions per shot: travelerAt(f).
//
// 10 SHOT:
// S1 hook f0-195: CU traveler red shirt + coffee at NY pod, blue scan glow;
//   cut f96 to Tokyo pod, traveler steps OUT ("one second later").
// S2 f195-400: WIDE plaza — both pods, two skylines, big crowd, puff clouds.
// S3 f400-562: MEDIUM — crowds use the pods (work/family/lunch); 4 walkers
//   walk INTO the pods (MAJU, not treadmill).
// S4 f562-792: MACRO scan — traveler inside NY pod, blue scan line descends
//   atom by atom; f663-714 he VANISHES in a white burst ("destroys").
// S5 f792-956: MEDIUM Tokyo — the copy steps out of the Tokyo pod, grinning,
//   family welcomes him.
// S6 f956-1147: WIDE rainy night — GLITCH: the copy is in Tokyo, but the NY
//   pod door opens again and the original is still standing there. Rain.
// S7 f1147-1293: TWO-SHOT — two identical travelers face each other at the NY
//   pod, same face, same scar, both shocked.
// S8 f1293-1492: CU — the NY man alone in the rain understands the truth.
// S9 f1492-1602: MEDIUM Tokyo — the copy grins, taps his phone, five stars,
//   rates the trip PERFECT.
// S10 f1602-1860: FINALE golden — traveler faces the camera, asks "would you
//   still step inside?" + end card Subscribe/Like/Share from f1691.
//
// RIG CHECK: steps in/out (walk + translate / hard cut) — BISA; scan line +
// burst — BISA (scanFx/burstFx in cast.ts); vanish — BISA (traveler hidden
// f>=714 in S4, burst covers it); two identical men — BISA (two Actors, same
// outfit); phone + 5 stars — BISA (phoneFx); rain — BISA (world.ts rainAt).
export const FPS = 30;
export const TOTAL = 1860; // 62.00 s; end card overlays from f1691
export const D0 = 0;
export const GATE_X = -30; // unused (kept for import compat)
export const FLAG_X = 30; // unused
export const FLAG_Z = 10; // unused
export const SIGN_X = -70; // unused
export const ARSENAL_X = 28; // unused
export const ENDCARD_START = 1691; // "Subscribe," 56.37 s
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- shared world constants ----------------
export const NY_POD: [number, number] = [-3.2, -1.5];
export const TOKYO_POD: [number, number] = [3.2, -1.5];
export const NY_DOOR: [number, number] = [-3.2, -0.6];
export const TOKYO_DOOR: [number, number] = [3.2, -0.6];
// crowd waiting / walking in the plaza (S2/S3)
export const PLAZA_CROWD: [number, number][] = [
  [-7, 3], [-5, 5], [-1, 4], [1.5, 5], [5, 3.5], [7, 5], [-8.5, 1], [8.5, 1.5],
  [-4, 7], [4, 7.5], [-9, 6], [9, 6.5],
];
// NARROW-FRAME crowd (S2/S3/S10 wides): 9:16 is too narrow for PLAZA_CROWD
// (x -9..9 falls outside the frustum — v1 wides showed only 2-3 people).
// These 12 stand x -3.2..3.4, z 1..6.5, so the wides actually look crowded.
export const CROWD_NEAR: [number, number][] = [
  [-2.8, 2.5], [-1.5, 4], [0.5, 3], [-0.5, 5.5], [2, 4.5], [3, 2],
  [-3.2, 4.5], [1.8, 6], [2.8, 5.5], [-2, 6.5], [-0.2, 1.5], [3.4, 3.8],
];
// Tokyo family welcoming the copy (S5)
export const TOKYO_FAMILY: [number, number][] = [[5.2, 0.5], [1.6, 1.2], [5.8, 2.2]];

// ---------------- story beats (frames at 30 fps, from words.json) ----------------
export const HOOK_END = 195;   // "away." ends 6.50 s
export const FUTURE = 6;       // "future,"
export const STEPS_IN = 42;    // "steps"
export const POD_WORD = 64;    // "pod,"
export const COFFEE = 88;      // "coffee"
export const SECOND = 120;     // "second"
export const TOKYO = 152;      // "Tokyo,"
export const MILES7 = 185;     // "miles"
export const THAT = 209;       // "That" — S2 starts
export const PODS = 250;       // "pods"
export const AIRPLANES = 264;  // "airplanes."
export const YEAR = 287;       // "Within"
export const AIRPORTS = 307;   // "airports"
export const EMPTY = 320;      // "empty"
export const BILLIONS = 337;   // "billions"
export const DAY1 = 395;       // "day."
export const WORK = 426;       // "work,"
export const FAMILY = 440;     // "family,"
export const LUNCH = 459;      // "lunch"
export const NOBODY = 504;     // "Nobody"
export const INSIDE = 538;     // "inside"
export const HERE = 576;       // "Here" — S4 starts
export const SCANS = 607;      // "scans"
export const ATOM = 639;       // "atom"
export const DESTROYS = 674;   // "destroys"
export const ORIGINAL = 693;   // "original."
export const PRINTS = 739;     // "prints"
export const COPYW = 757;      // "copy"
export const MEMORIES = 786;   // "memories."
export const PERFECT1 = 871;   // "perfect."
export const DIED1 = 933;      // "died."
export const RAINY = 975;      // "rainy" — S6 starts
export const GLITCHES = 1007;  // "glitches."
export const ARRIVES = 1032;   // "arrives"
export const DOOR = 1071;      // "door"
export const OPENS = 1076;     // "opens"
export const STILL = 1122;     // "still"
export const THERE = 1132;     // "there."
export const TWO = 1167;       // "two" — S7 starts
export const FACE = 1188;      // "face,"
export const SCAR = 1228;      // "scar."
export const REAL_ONE = 1283;  // "one."
export const LEFT = 1311;      // "left" — S8 starts
export const TRUTH = 1351;     // "truth."
export const NEVER = 1378;     // "never"
export const EVERY = 1416;     // "Every"
export const DIED2 = 1440;     // "died."
export const LIVED = 1467;     // "lived"
export const LIFE = 1480;      // "life."
export const TOKYO_COPY = 1507;// "copy" — S9 starts
export const TAPS = 1537;      // "taps"
export const STARS = 1550;     // "stars"
export const PHONE = 1563;     // "phone"
export const RATES = 1579;     // "rates"
export const PERFECT2 = 1588;  // "perfect."
export const TELL = 1617;      // "So" — S10 starts
export const KNOW = 1644;      // "know,"
export const WOULD = 1662;     // "would"
export const INSIDE_Q = 1683;  // "inside?"
export const SUBSCRIBE = 1691; // "Subscribe,"
export const SHARE = 1725;     // "share"
export const DAY_LAST = 1767;  // "day." — last word
// compat aliases (cast.ts/world.ts import some Pattimura-era names)
export const YEAR156 = 0; export const NAME_LIVES = 0; export const TODAY = DAY_LAST;
export const CTA = SUBSCRIBE; export const LUCKILY = 0; export const UNLUCKILY = 0;
export const MALUKU = 0; export const SPICE = 0; export const THOMAS = 0;
export const SANIRI_DAY = 0; export const NAME = 0; export const MORNING = 0;
export const WALL = 0; export const FALL_WORD = 0; export const RESIDENT = 0;
export const MARTHA = 0; export const DUTCH300 = 0;
export const HABIS = 0; export const WIPE = 0; export const IMAGINE = 0;
export const ONE_FORT = 0; export const THAT_IS = 0; export const ARREST = 0;
export const BETRAYED = 0; export const AGE34 = 0;

// ---------------- animated world state ----------------
/** white flash: teleport arrive f144 ("steps out") + glitch f1007 — 7 f decay. */
export const FLASHES: number[] = [144, 1007];
export const flashAt = (f: number): number => {
  for (const s of FLASHES) {
    if (f >= s && f < s + 7) {
      const u = (f - s) / 7;
      return 0.7 * (1 - u) * (1 - u);
    }
  }
  return 0;
};
/** rain 0..1: rainy night S6-S8 (f956-1492), 12 f fade in/out. */
export const rainAt = (f: number): number => {
  if (f < 956 || f >= 1492) return 0;
  if (f < 968) return smooth((f - 956) / 12);
  if (f >= 1480) return 1 - smooth((f - 1480) / 12);
  return 1;
};
export const fogAt = (_f: number): number => 0;
export const gateOpenAt = (_f: number): number => 0;
export const flagDropAt = (_f: number): number => 0;
export const emberAt = (_f: number): number => 0;
export const islandAt = (_i: number, _f: number): number => 0;
/** scan line 0..1 inside the pod: S1 step-in (f58-124) + S4 scan (f605-654). */
export const scanAt = (f: number): number => {
  if (f >= 58 && f < 124) return smooth((f - 58) / 66);
  if (f >= 605 && f < 654) return smooth((f - 605) / 49);
  return 0;
};
/** scan active (beam visible) while the line is moving or just finished. */
export const scanOn = (f: number): boolean =>
  (f >= 58 && f < 140) || (f >= 605 && f < 670);
/** vanish 0..1: the original is destroyed in the pod (f663-714, "destroys"). */
export const vanishAt = (f: number): number => {
  if (f < DESTROYS) return 0;
  if (f >= 714) return 1;
  return smooth((f - DESTROYS) / 40);
};
/** teleport/print bursts (frames): arrive Tokyo f150, print ignition f739,
 *  materialize Tokyo f792 (v3), glitch f1007. */
export const BURST_FRAMES = [150, 739, 792, 1007];
/** materialize 0..1 (v3): S1b arrival f96-130 + S5 print f792-830; -1 = idle. */
export const matU = (f: number): number => {
  if (f >= 96 && f < 130) return smooth((f - 96) / 34);
  if (f >= 792 && f < 830) return smooth((f - 792) / 38);
  return -1;
};
/** vanish flash 0..1 (v3): builds f694-704, decays f704-720; peak f704 = the
 *  flash point where the original is gone (zap SFX at 23.47 s = f704). */
export const flashU = (f: number): number => {
  if (f < 694 || f >= 720) return 0;
  if (f < 704) return (f - 694) / 10;
  return 1 - (f - 704) / 16;
};
/** dissolve wipe line, design units (0 = hair top, 975 = soles; design space
 *  600x1000). v3: follows the scan line f605-654 (74 + scanU*833), then
 *  finishes f654-680 (907 -> 1000) so the body is fully gone before the flash.
 *  The traveler draw is clipped to y >= ly (body below the line survives). */
export const wipeLy = (f: number): number => {
  if (f < 605) return 0;
  if (f < 654) return 74 + scanAt(f) * 833;
  if (f < 680) return 907 + smooth((f - 654) / 26) * 93;
  return 1000;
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
const TRAV_X: [number, number][] = [
  [0, -3.2], [96, -3.2], [97, 3.2], [400, 3.2], [401, -3.2], [792, -3.2],
  [793, 3.2], [956, 3.2], [957, -2.0], [1492, -2.0], [1493, 3.2], [1602, 3.2], [1603, 0], [1860, 0],
];
const TRAV_Z: [number, number][] = [
  [0, -0.6], [562, -0.6], [563, -1.5], [792, -1.5], [793, -0.6], [956, -0.6],
  [957, -0.6], [1602, -0.6], [1603, 0.5], [1860, 0.5],
];
export const travelerAt = (f: number): CharState => ({
  x: lerpKeys(TRAV_X, f), y: 0, z: lerpKeys(TRAV_Z, f), mode: "stand",
});
/** the COPY (second traveler): at the Tokyo door in S5/S9; at the NY pod door
 *  in S6/S7 (the glitch double); hidden elsewhere (cast only draws him S5-S9). */
export const copyAt = (f: number): CharState => {
  // v2: -2.95 (was -3.2) — closer to the traveler so the S7 two-shot fits
  // both men fully in the narrow 9:16 frame.
  if (f >= 956 && f < 1293) return { x: -2.95, y: 0, z: -0.9, mode: "stand" };
  return { x: 3.2, y: 0, z: -0.6, mode: "stand" };
};
/** walkers entering the pods in S3 (MAJU along a path, not treadmill):
 *  W0/W1 -> NY pod, W2/W3 -> Tokyo pod. */
export const walkerAt = (i: number, f: number): CharState => {
  // v2: start x ±4.5/±5 (was ±6/±7) — walkers mid-path used to be outside
  // the narrow 9:16 frustum, so S3 showed almost nobody walking.
  const paths: { x0: number; z0: number; x1: number; z1: number; f0: number; f1: number }[] = [
    { x0: -4.5, z0: 2, x1: -3.2, z1: -0.6, f0: 400, f1: 500 },
    { x0: -5, z0: 3.5, x1: -3.2, z1: -0.6, f0: 440, f1: 540 },
    { x0: 4.5, z0: 2, x1: 3.2, z1: -0.6, f0: 410, f1: 510 },
    { x0: 5, z0: 3.5, x1: 3.2, z1: -0.6, f0: 450, f1: 550 },
  ];
  const p = paths[i];
  const u = clamp01((f - p.f0) / (p.f1 - p.f0));
  const walking = f >= p.f0 && f < p.f1;
  return {
    x: p.x0 + (p.x1 - p.x0) * smooth(u), y: 0,
    z: p.z0 + (p.z1 - p.z0) * smooth(u), mode: walking ? "walk" : "idle",
  };
};
export const walkerPhase = (i: number, f: number): number => {
  const p = [{ f0: 400, f1: 500 }, { f0: 440, f1: 540 }, { f0: 410, f1: 510 }, { f0: 450, f1: 550 }][i];
  const u = clamp01((f - p.f0) / (p.f1 - p.f0));
  return (u * 3.2) % 1;
};
// compat (demo cast imported these; our cast does not use them)
export const pattAt = (f: number): CharState => travelerAt(f);
export const pattPhase = (_f: number): number => 0;
export const hammerK = (_f: number): number => 0;
export const STRIKE_FRAMES: number[] = [];
export const SMITH_X = -3.2; export const SMITH_Z = -1.5;
export const ANVIL_X = 3.2; export const ANVIL_Z = -1.5;

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night" | "silver";
export type Crowd = "hook" | "wide" | "crowd" | "scan" | "tokyo" | "glitch" | "two" | "alone" | "phone" | "finale";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 195, light: "day", crowd: "hook", tau: (t) => t },
  { id: 2, a: 195, b: 400, light: "day", crowd: "wide", tau: (t) => t },
  { id: 3, a: 400, b: 562, light: "day", crowd: "crowd", tau: (t) => t },
  { id: 4, a: 562, b: 792, light: "day", crowd: "scan", tau: (t) => t },
  { id: 5, a: 792, b: 956, light: "day", crowd: "tokyo", tau: (t) => t },
  { id: 6, a: 956, b: 1147, light: "night", crowd: "glitch", tau: (t) => t },
  { id: 7, a: 1147, b: 1293, light: "night", crowd: "two", tau: (t) => t },
  { id: 8, a: 1293, b: 1492, light: "night", crowd: "alone", tau: (t) => t },
  { id: 9, a: 1492, b: 1602, light: "day", crowd: "phone", tau: (t) => t },
  { id: 10, a: 1602, b: TOTAL, light: "golden", crowd: "finale", tau: (t) => t },
];
/** HARD CUT semua (gaya referensi Ricks Clips): tanpa dissolve. */
export const XFADE: Record<number, number> = {};

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
/** light is per-FRAME (changes only on cuts): day S1-S5, night S6-S8, day S9, golden S10. */
export const lightAt = (f: number): Light => {
  if (f < 956) return "day";
  if (f < 1492) return "night";
  if (f < 1602) return "day";
  return "golden";
};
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

// S1a hook — CU traveler at NY pod (~66% frame), pod glass + scan glow behind.
// Push-in + punch at "Tokyo," f152.
const S1a = (f: number) => dolly([-1.6, 1.7, 3.6], [-3.1, 1.25, -1.0], pushK(f, 0, 0.0018, 0.005), { fov: 40 });
// S1b cut f96 — traveler steps OUT of the Tokyo pod ("one second later").
const S1b = (f: number) => dolly([4.8, 1.7, 3.6], [3.1, 1.25, -1.0], pushK(f, 96, 0.0015), { fov: 40 });
// S2 wide — whole plaza, both pods, two skylines, crowd.
// v2: more frontal (was x -9 oblique — traveler hid behind the Tokyo pod post)
// + fov 56 so the NEW YORK sign fits fully in frame.
const S2 = (f: number) => dolly([-6.3, 3.8, 14.5], [0.3, 1.4, -2], pushK(f, 195, 0.0004), { fov: 58 });
// S3 medium — crowd using the pods, walkers entering.
// v2: pulled back + fov 60 (was fov 56 at z 11 — the NY pod + walker W0 were
// half-clipped at the left edge, NEW YORK sign cut).
// v2c: rig shifted LEFT 1.0 + z 12.5 — looking right pushes the world LEFT in
// frame (v2b had the direction backwards: look x +0.3 moved the sign further out).
const S3 = (f: number) => dolly([-0.3, 2.4, 12.5], [-0.3, 1.2, -1.5], pushK(f, 400, 0.0004), { fov: 60 });
// S4 macro scan — traveler inside the NY pod, scan line descends.
const S4 = (f: number) => dolly([-0.6, 1.6, 2.6], [-3.2, 1.15, -1.5], pushK(f, 562, 0.001), { fov: 38 });
// S5 medium Tokyo — copy steps out, grinning, family welcomes.
const S5 = (f: number) => dolly([5.6, 1.7, 3.4], [3.2, 1.25, -1.0], pushK(f, 792, 0.0012), { fov: 40 });
// S6 wide rainy night — glitch: copy in Tokyo + original still at NY pod.
// v2: shifted right + fov 54 (was fov 50 — NEW YORK sign cut, right-edge man half-clipped).
// v2c: z 12.5 + fov 60 (was z 10.5 fov 54) — pull back + widen so BOTH the
// NEW YORK sign (left) and the Tokyo pod (right) fit; translate alone could
// not fit both. Slow creep 0.0004 kept (old 0.001 drifted the sign out).
const S6 = (f: number) => dolly([-7.4, 3.2, 12.5], [0.6, 1.2, -1.5], pushK(f, 956, 0.0004), { fov: 60, roll: 0.05 });
// S7 two-shot — two identical travelers face each other at the NY pod.
// v2: pulled back to z 4.6 + fov 48 (was z 3.4 fov 42 — BOTH men were half-cut
// at the left/right edges, faces sliced). Midpoint x -2.48 = between -2.0 and -2.95.
const S7 = (f: number) => dolly([-2.48, 1.5, 4.6], [-2.48, 1.3, -0.8], pushK(f, 1147, 0.0015), { fov: 48 });
// S8 CU — NY man alone in the rain, understands the truth.
const S8 = (f: number) => dolly([-0.8, 1.6, 3.6], [-2.2, 1.35, -0.6], pushK(f, 1293, 0.0012), { fov: 40 });
// S9 medium Tokyo — copy grins, taps phone, five stars.
const S9 = (f: number) => dolly([5.4, 1.65, 3.0], [3.2, 1.25, -1.0], pushK(f, 1492, 0.0012), { fov: 38 });
// S10 finale golden — traveler faces camera, crane up pelan.
const S10a = (f: number) => dolly([0, 1.7, 5.6], [0, 1.35, 0.3], pushK(f, 1602, 0.0008), { fov: 42 });
const S10b = (f: number) => dolly([0, 1.9, 5.6], [0, 1.45, 0.3], pushK(f, 1602, 0.0008), { fov: 42 });

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 96, cut: true, s: S1b },
  ],
  2: [{ f: 195, s: S2 }],
  3: [{ f: 400, s: S3 }],
  4: [{ f: 562, s: S4 }],
  5: [{ f: 792, s: S5 }],
  6: [{ f: 956, s: S6 }],
  7: [{ f: 1147, s: S7 }],
  8: [{ f: 1293, s: S8 }],
  9: [{ f: 1492, s: S9 }],
  10: [
    { f: 1602, s: S10a },
    { f: 1602, dur: 258, s: S10b },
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
