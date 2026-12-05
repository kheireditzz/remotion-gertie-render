// Timeline of Video 82 — "Would You Survive For $1M?" (Ricks Clips #6, True Toon Tales).
// Our version of Ricks Clips "Would You Survive For $1M? #shorts #movie"
// (https://www.youtube.com/watch?v=DcbBq-ChclU, 2026-02-05, 1:14) — beat, shot,
// framing, warna, kostum SAMA; hanya karakter stickman kita, dunia 3D kita,
// suara kita, CTA yang beda. Naskah ORIGINAL kata-kata sendiri (SCRIPT.md).
// Vertical 9:16, 720x1280, 30 fps, 2109 frames (70.30 s; voice Miles speed 140,
// 67.38 dtk, 273 kata heard, last word "day." ends f2021; pace 4,05 kata/dtk).
// ONE concrete cell, reused for every shot — PINDAH KAMERA, bukan set baru.
// Cell: x -3..3, z -2.5..2.5, height 3.2 m; square hole in the ceiling +
// square hole in the floor (the platform passes through); iron bed on the
// back-left wall; wall lamp (red idle, GREEN when the platform comes, blue
// night); sink + bucket + pipes + vent; floor number on the wall.
// Shots timed to words.json (~/cartoon-shorts-10/would-you-survive-1m/voice-en/).
// Camera grammar = REFERENSI Ricks Clips: mostly STATIS per shot + slow push-in
// halus + HARD CUT (tanpa dissolve). No shake anywhere (skill TANPA GETAR).
//
// WORLD LAYOUT (metres, y=0 ground, camera looks north, -z) — single source of
// truth for build.ts / cast.ts / world.ts:
// - Cell: x -3..3, z -2.5..2.5, ceiling y 3.2; holes 1.5x1.5 at (0, 0).
// - Bed: x -2.85..-0.75, z -2.45..-1.55, top y 0.55 (head at x -2.7).
// - Platform: 1.3x1.3 concrete slab, travels y -2.5..3.6 through the holes.
// - Man (teal #1fa88a, round glasses): lying on bed (S1, S6, S7), standing
//   (-1.6, 0, 0.8) S2, (-0.9, 0, -0.3) S4, (-1.2, 0, 0.2) S5.
// - Old man (grey, white beard + moustache): near the bed S1, at the platform
//   S2/S3, (0.8, 0, -0.6) S4, (0.9, 0, -0.5) S5, sitting on the floor S6.
// - Cutaway stack (separate set, only f560-700): 5 cells stacked at
//   (12, 0, -12), middle cell shows big "48", people eating on upper floors.
//
// 7 SHOT:
// S1 hook f0-230: CU man wakes on the bed (lying, head -x), old man stares
//   close by, wall lamp turns GREEN f229. Man 60-70% of frame width. Low angle.
// S2 f230-500: WIDE cell — platform descends from the ceiling hole
//   (f281 "above."), covered in leftover food; old man devours (f351);
//   man disgusted.
// S3 f500-745: MACRO leftover food on the platform (f500-560) + CUTAWAY
//   vertical shaft, big "48" (f560-700) + man looks up at the ceiling hole
//   (f700-745, "understood." f485 was S2's end — the look-up lands here).
// S4 f745-1105: MEDIUM — apple into the jacket (f745-785), platform sinks
//   through the floor hole, room HEATS UP (orange light + steam + sweat,
//   f830-1010), the rule ("freezes." f1012-1026), apple THROWN away (f1092).
// S5 f1105-1420: MEDIUM — next day the platform returns ("Unluckily,"
//   f1151), man refuses to eat, asks about floors (f1272), old man points
//   DOWN, "133" (f1395-1421).
// S6 f1420-1745: NIGHT blue — greenish sedative haze ("sedative." f1557),
//   "month." f1652, morning: man wakes TIED to the bed, ropes visible
//   ("bed." f1715), "171" on the wall, empty platform passes by.
// S7 f1745-2109: CU man stares at the camera ("would you survive?"
//   f1897-1905) + end card visual from f1942. Slow push-in.
//
// RIG CHECK: wake in bed — BISA (lying = roll 90 deg, head on pillow);
// stare/point/eat/devour — BISA (expression + arm gesture + food fx at the
// mouth); hide apple in jacket — BISA (apple fx to the chest, then hidden);
// platform up/down — BISA (platform = 3D mesh moving vertically);
// room heats up — BISA (orange point light + steam fx + sweat);
// throw apple — BISA (apple fx on a parabola into the floor hole);
// tied to the bed — BISA (rope fx cards across the lying body);
// vertical-shaft cutaway — BISA (separate stacked-cells set).
// TIDAK BISA: man crawling/climbing through the hole; changing clothes on
// screen — TIDAK ADA di naskah.
export const FPS = 30;
export const TOTAL = 2109; // 70.30 s; end card overlays from f1942
export const D0 = 0;
export const GATE_X = -30; // unused (kept for import compat)
export const FLAG_X = 30; // unused
export const FLAG_Z = 10; // unused
export const SIGN_X = -70; // unused
export const ARSENAL_X = 28; // unused
export const ENDCARD_START = 1942; // "Subscribe," 64.73 s
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- shared world constants ----------------
// Bed (back-left wall, length along x, head at x -2.7)
export const BED: { x0: number; x1: number; z0: number; z1: number; top: number } =
  { x0: -2.85, x1: -0.75, z0: -2.45, z1: -1.55, top: 0.55 };
// Platform slab centre (travels vertically through the holes at x=z=0)
export const PLATFORM_X = 0; export const PLATFORM_Z = 0;
// Cutaway stack: 5 cells at (12, 0, -12); cell height 3.2, middle cell "48"
export const STACK_X = 12; export const STACK_Z = -12; export const STACK_CELL_H = 3.2;
// Character home positions per shot (x, z)
export const MAN_S2: [number, number] = [-0.85, 0.9];
export const MAN_S4: [number, number] = [-0.75, -0.3];
export const MAN_S5: [number, number] = [-0.55, 0.3];
export const OLD_S1: [number, number] = [-0.75, -1.3];
export const OLD_S2: [number, number] = [0.35, 0.3];
export const OLD_S4: [number, number] = [0.35, -0.9];
export const OLD_S5: [number, number] = [0.6, -0.4];
export const OLD_S6: [number, number] = [0.2, 0.3];
// Man lying on the bed: mesh origin at the FEET end, body extends -x (roll +90 deg)
export const MAN_LIE: { x: number; y: number; z: number } = { x: -0.7, y: BED.top, z: -2.0 };
export const MAN_LIE_SCALE = 0.92;
// Old man sitting on the floor in S6 (cross-legged by the bed)
export const OLD_SIT: [number, number] = [0.2, 0.3];

// ---------------- story beats (frames at 30 fps, from words.json) ----------------
export const GREEN = 229;       // "green" — wall lamp turns green (flash f229)
export const ABOVE = 281;       // "above." — platform descends
export const DEVOURED = 351;    // "devoured" — old man eats
export const UNDERSTOOD = 485;  // "understood."
export const APPLE = 745;       // "apple" — man grabs it
export const JACKET = 778;      // "jacket." — apple hidden
export const HEATING = 872;     // "heating"
export const FREEZES = 1012;    // "freezes."
export const THROW = 1088;      // "apple" (thrown) — "away." f1092-1099
export const AWAY = 1092;       // "away."
export const UNLUCKILY = 1151;  // "Unluckily," — platform returns next day
export const FLOORS = 1272;     // "floors"
export const FLOOR133 = 1395;   // "133" (spoken f1395-1421)
export const SEDATIVE = 1557;   // "sedative."
export const MONTH = 1652;      // "month." — morning after
export const TIED = 1699;       // "tied"
export const BEDW = 1715;       // "bed." — wakes tied (flash f1715)
export const FLOOR171 = 1748;   // "171st" (spoken f1748-1789)
export const SURVIVE = 1897;    // "survive"
export const SUBSCRIBE = 1942;  // "Subscribe,"
export const DAY_LAST = 2021;   // "day." — last word (ends f2021)
// compat aliases (cast.ts/world.ts import some Pattimura-era names)
export const YEAR156 = 0; export const NAME_LIVES = 0; export const TODAY = DAY_LAST;
export const CTA = SUBSCRIBE; export const LUCKILY = 0; export const MALUKU = 0; export const SPICE = 0;
export const THOMAS = 0; export const SANIRI_DAY = 0; export const NAME = 0; export const MORNING = 0;
export const WALL = 0; export const FALL_WORD = 0; export const RESIDENT = 0;
export const MARTHA = 0; export const DUTCH300 = 0; export const HABIS = 0; export const WIPE = 0;
export const IMAGINE = 0; export const ONE_FORT = 0; export const THAT_IS = 0; export const ARREST = 0;
export const BETRAYED = 0; export const AGE34 = 0;

// ---------------- animated world state ----------------
/** white flash: green lamp on f229 + waking up tied f1715 — 7 f decay. */
export const FLASHES: number[] = [229, 1715];
export const flashAt = (f: number): number => {
  for (const s of FLASHES) {
    if (f >= s && f < s + 7) {
      const u = (f - s) / 7;
      return 0.7 * (1 - u) * (1 - u);
    }
  }
  return 0;
};
/** platform height y (slab centre): descends S2, sinks S4, returns S5, passes empty S6. */
export const platformY = (f: number): number => {
  const HIDE_TOP = 3.6, HIDE_BOT = -2.5, REST = 0.62;
  if (f < ABOVE) return HIDE_TOP;
  if (f < 330) return HIDE_TOP + (REST - HIDE_TOP) * smooth((f - ABOVE) / 49);
  if (f < 1000) return REST;
  if (f < 1105) return REST + (HIDE_BOT - REST) * smooth((f - 1000) / 105);
  if (f < UNLUCKILY) return HIDE_BOT;
  if (f < 1200) return HIDE_BOT + (REST - HIDE_BOT) * smooth((f - UNLUCKILY) / 49);
  if (f < 1380) return REST;
  if (f < 1420) return REST + (HIDE_BOT - REST) * smooth((f - 1380) / 40);
  if (f < 1700) return HIDE_BOT;
  if (f < 1745) return HIDE_BOT + (HIDE_TOP - HIDE_BOT) * smooth((f - 1700) / 45);
  return HIDE_TOP;
};
/** platform is in the cell (visible to the camera) while it travels or rests here. */
export const platformHere = (f: number): boolean => platformY(f) > -1.2 && platformY(f) < 3.4;
/** heat 0..1: room heats up f830-900, stays hot until the S4 cut. */
export const heatAt = (f: number): number => {
  if (f < 830 || f >= 1105) return 0;
  if (f < 900) return smooth((f - 830) / 70);
  return 1;
};
/** sedative haze 0..1: greenish gas at night, fades by the morning (f1652-1700). */
export const hazeAt = (f: number): number => {
  if (f < 1500 || f >= 1700) return 0;
  if (f < 1560) return smooth((f - 1500) / 60);
  if (f < 1652) return 1;
  return 1 - smooth((f - 1652) / 48);
};
/** wall lamp colour: red idle, GREEN while the platform is coming/going or
 *  resting here in the day, blue at night (S6). */
export const lampColor = (f: number): "red" | "green" | "blue" => {
  if (f >= 1420 && f < 1745) return "blue";
  if (f >= GREEN && f < 1420) return "green";
  return "red";
};
/** floor number shown on the wall sign: 48 (S1-S4) -> 133 (S5) -> 171 (S6-S7). */
export const floorAt = (f: number): "48" | "133" | "171" => {
  if (f < 1105) return "48";
  if (f < 1420) return "133";
  return "171";
};
/** apple state: on the platform -> man's hand/chest -> hidden in jacket ->
 *  thrown on a parabola into the floor hole -> GONE. */
export type AppleState = { x: number; y: number; z: number; visible: boolean };
export const appleAt = (f: number): AppleState => {
  const py = platformY(f);
  if (f < APPLE) return { x: 0.35, y: py + 0.16, z: 0.25, visible: platformHere(f) };
  if (f < JACKET) {
    const u = smooth((f - APPLE) / (JACKET - APPLE));
    // from the platform to the man's chest (man at MAN_S4, hand rises to chest)
    return { x: 0.35 + (-0.6 - 0.35) * u, y: py + 0.16 + (1.05 - (py + 0.16)) * u, z: 0.25 + (-0.15 - 0.25) * u, visible: true };
  }
  if (f < THROW) return { x: -0.6, y: 1.05, z: -0.15, visible: false }; // hidden in the jacket
  if (f < 1120) {
    const u = (f - THROW) / 32;
    // parabola: chest (-0.6, 1.05, -0.15) -> floor hole (0, 0.15, 0)
    return {
      x: -0.6 + 0.6 * u,
      y: 1.05 + (0.15 - 1.05) * u + 0.9 * 4 * u * (1 - u) * 0.5,
      z: -0.15 + 0.15 * u,
      visible: true,
    };
  }
  return { x: 0, y: 0, z: 0, visible: false };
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
export const BURST_FRAMES: number[] = [];
export const matU = (_f: number): number => -1;
export const flashU = (_f: number): number => 0;
export const wipeLy = (_f: number): number => 0;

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
/** the MAN (teal, glasses): lying in S1, standing S2/S4/S5, lying tied S6/S7. */
const MAN_X: [number, number][] = [
  [0, MAN_LIE.x], [230, MAN_LIE.x], [231, MAN_S2[0]], [500, MAN_S2[0]], [501, MAN_S2[0]],
  [745, MAN_S2[0]], [746, MAN_S4[0]], [1105, MAN_S4[0]], [1106, MAN_S5[0]], [1420, MAN_S5[0]],
  [1421, MAN_LIE.x], [2109, MAN_LIE.x],
];
const MAN_Z: [number, number][] = [
  [0, MAN_LIE.z], [230, MAN_LIE.z], [231, MAN_S2[1]], [500, MAN_S2[1]], [501, MAN_S2[1]],
  [745, MAN_S2[1]], [746, MAN_S4[1]], [1105, MAN_S4[1]], [1106, MAN_S5[1]], [1420, MAN_S5[1]],
  [1421, MAN_LIE.z], [2109, MAN_LIE.z],
];
export const manAt = (f: number): CharState => ({
  x: lerpKeys(MAN_X, f), y: f < 230 || f >= 1421 ? MAN_LIE.y : 0, z: lerpKeys(MAN_Z, f),
  mode: f < 230 || f >= 1421 ? "lie" : "stand",
});
/** the OLD MAN (grey, white beard): staring S1, eating S2/S3, explaining S4,
 *  pointing down S5, sitting S6. */
const OLD_X: [number, number][] = [
  [0, OLD_S1[0]], [230, OLD_S1[0]], [231, OLD_S2[0]], [500, OLD_S2[0]], [501, OLD_S2[0]],
  [745, OLD_S2[0]], [746, OLD_S4[0]], [1105, OLD_S4[0]], [1106, OLD_S5[0]], [1420, OLD_S5[0]],
  [1421, OLD_SIT[0]], [2109, OLD_SIT[0]],
];
const OLD_Z: [number, number][] = [
  [0, OLD_S1[1]], [230, OLD_S1[1]], [231, OLD_S2[1]], [500, OLD_S2[1]], [501, OLD_S2[1]],
  [745, OLD_S2[1]], [746, OLD_S4[1]], [1105, OLD_S4[1]], [1106, OLD_S5[1]], [1420, OLD_S5[1]],
  [1421, OLD_SIT[1]], [2109, OLD_SIT[1]],
];
export const oldAt = (f: number): CharState => ({
  x: lerpKeys(OLD_X, f), y: 0, z: lerpKeys(OLD_Z, f),
  mode: f >= 1421 ? "sit" : "stand",
});
export const travelerAt = (f: number): CharState => manAt(f);
export const copyAt = (f: number): CharState => oldAt(f);
export const pattAt = (f: number): CharState => manAt(f);
export const pattPhase = (_f: number): number => 0;
export const hammerK = (_f: number): number => 0;
export const STRIKE_FRAMES: number[] = [];
export const SMITH_X = -3.2; export const SMITH_Z = -1.5;
export const ANVIL_X = 3.2; export const ANVIL_Z = -1.5;
// Cutaway eaters: silhouettes eating on the floors above "48" (S3 cutaway only)
export const STACK_EATERS: [number, number, number][] = [
  [11.0, 9.6, -12], [13.0, 9.6, -12], [12.0, 12.8, -12],
];
// compat (template cast imported these)
export const NY_POD: [number, number] = [PLATFORM_X, PLATFORM_Z];
export const TOKYO_POD: [number, number] = [PLATFORM_X, PLATFORM_Z];
export const PLAZA_CROWD: [number, number][] = [];
export const CROWD_NEAR: [number, number][] = [];
export const TOKYO_FAMILY: [number, number][] = [];

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night" | "silver";
export type Crowd = "hook" | "wide" | "macro" | "heat" | "refuse" | "night" | "finale";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 230, light: "day", crowd: "hook", tau: (t) => t },
  { id: 2, a: 230, b: 500, light: "day", crowd: "wide", tau: (t) => t },
  { id: 3, a: 500, b: 745, light: "day", crowd: "macro", tau: (t) => t },
  { id: 4, a: 745, b: 1105, light: "golden", crowd: "heat", tau: (t) => t },
  { id: 5, a: 1105, b: 1420, light: "day", crowd: "refuse", tau: (t) => t },
  { id: 6, a: 1420, b: 1745, light: "night", crowd: "night", tau: (t) => t },
  { id: 7, a: 1745, b: TOTAL, light: "golden", crowd: "finale", tau: (t) => t },
];
/** HARD CUT semua (gaya referensi Ricks Clips): tanpa dissolve. */
export const XFADE: Record<number, number> = {};

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
/** light is per-FRAME (changes only on cuts): day S1-S3, golden heat inside
 *  S4 (f830-1105), day S5, night S6 night, silver S6 morning, golden S7. */
export const lightAt = (f: number): Light => {
  if (f < 830) return "day";
  if (f < 1105) return "golden";
  if (f < 1420) return "day";
  if (f < 1652) return "night";
  if (f < 1745) return "silver";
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
const pushK = (f: number, f0: number, rate: number, punch = 0, n = 35) => {
  const x = Math.max(0, f - f0);
  let s = rate * x;
  if (punch > rate) for (let i = 0; i < Math.min(x, n); i++) s += (punch - rate) * Math.max(0, Math.min(1, (i + 0.5) / 8, (n - i - 0.5) / 8));
  return Math.exp(-s);
};
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });

// S1 hook — CU man lying on the bed (head -x), old man staring close by.
// Low angle, slow push-in; the lamp flashes green at f229 (flash overlay).
const S1 = (f: number) => dolly([0.3, 1.0, 3.0], [-1.55, 0.8, -2.0], pushK(f, 0, 0.0002), { fov: 46 });
// S2 wide — whole cell, platform descends through the ceiling hole, old man
// eats, man stands disgusted. High corner, slow creep.
const S2 = (f: number) => dolly([0.0, 2.7, 4.0], [-0.3, 1.0, -1.0], pushK(f, 230, 0.0003), { fov: 64 });
// S3a macro — leftover food on the platform, close (f500-560).
const S3a = (f: number) => dolly([1.15, 1.55, 2.0], [0, 0.72, 0], pushK(f, 500, 0.0006), { fov: 38 });
// S3b CUTAWAY — vertical shaft: 5 stacked cells, big "48", people eating
// above (f560-700). Camera looks diagonally at the stack (12, 8, -12).
const S3b = (f: number) => dolly([4.5, 8.2, -1.5], [12, 8.0, -12], pushK(f, 560, 0.0004), { fov: 50 });
// S3c man looks up at the ceiling hole (f700-745).
const S3c = (f: number) => dolly([-0.2, 1.0, 3.6], [-1.05, 1.9, -0.6], pushK(f, 700, 0.0006), { fov: 50 });
// S4 medium 3/4 — apple to the jacket, platform sinks, room heats up.
// Camera from the front-right; heat glow + steam carry the temperature.
const S4 = (f: number) => dolly([0.9, 1.6, 3.2], [-0.28, 1.0, -0.8], pushK(f, 745, 0.0002), { fov: 50 });
// S5 medium — next day, platform returns, man refuses, old man points DOWN.
// Camera from the front-left so the pointing arm reads against the hole.
const S5 = (f: number) => dolly([-0.6, 1.6, 4.0], [0.01, 1.0, -0.6], pushK(f, 1105, 0.0002), { fov: 50 });
// S6 night — top-down-ish into the cell: man asleep on the bed, old man
// sitting and smelling the air; morning: man tied on the bed, "171".
const S6 = (f: number) => dolly([1.5, 2.7, 2.0], [-0.5, 0.7, -1.0], pushK(f, 1420, 0.0002), { fov: 52 });
// S7 finale — CU man tied on the bed stares at the camera, slow push-in.
const S7 = (f: number) => dolly([1.8, 1.4, 0.6], [-1.6, 0.7, -2.0], pushK(f, 1745, 0.00025), { fov: 40 });

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1 }],
  2: [{ f: 230, s: S2 }],
  3: [
    { f: 500, s: S3a },
    { f: 560, cut: true, s: S3b },
    { f: 700, cut: true, s: S3c },
  ],
  4: [{ f: 745, s: S4 }],
  5: [{ f: 1105, s: S5 }],
  6: [{ f: 1420, s: S6 }],
  7: [{ f: 1745, s: S7 }],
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
