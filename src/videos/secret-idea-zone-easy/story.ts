// Timeline of Video 89 — "Your Brain's Secret Idea Zone" (Ricks Clips #121, True Toon Tales).
// Our version of Ricks Clips "Your Brain's Secret Idea Zone"
// (https://www.youtube.com/watch?v=PL-Yro2meY4, 2026-10-11, 0:40, ~16M views).
// Beat + shot order + framing + pacing follow the original as closely as possible
// (verified from independent summaries — see SCRIPT.md); the script is ORIGINAL
// words, NOT a copy of the original narration. Facts in it: Default Mode Network
// (Raichle 2001, PET); Baird et al. 2012 mind-wandering incubation; Archimedes
// ~287-212 BC (Vitruvius, "Eureka!"); Kekulé 1865 benzene ring dream (his own
// 1890 account). Vertical 9:16, 720x1280, 30 fps, 1907 frames (63.58 s; voice
// Miles speed 155, 266 kata heard, last word "day." ends f1907; pace 4.19 kata/dtk).
// ONE world "house + garden" with 6 zones, hard cuts between shots. NO visual
// end card — CTA is VOICE ONLY over the closing scene (S11), then a plain fade.
// Shots timed to words.json (~/cartoon-shorts-10/secret-idea-zone/voice-en/).
// Camera grammar = REFERENSI Ricks Clips (mostly statis + slow push-in + HARD CUT)
// INSIDE the new 3D camera style (FULL AKTIF): 3 layers per shot, >=5 angles,
// no two consecutive shots from the same angle, helpers from ./camera3d.ts.
//
// WORLD LAYOUT (metres, y=0 floor, camera looks north, -z):
// - Zone A desk (S2, S7, S10): desk (0,0,-2) + chair (0,0,-0.9) + lamp +
//   papers + wall clock + window + bookshelf. Back wall z=-6 with window.
// - Zone B shower (S1, S8): ALEX under the shower at (-9.5,0,3.0); tiled
//   wall z=1.2, shower head (-9.5,2.3,1.6), curtain at x=-7.6.
// - Zone C garden path (S3, S11): stone path along x at z=12, houses +
//   trees + grass + flowers south (z 15..19), birds, orange cat.
// - Zone D ancient bath (S4): round wooden tub (10,0,-7) + stone floor +
//   columns + gold crown prop. Back wall z=-10.
// - Zone E Kekulé night room (S5): desk (-10,0,-9) + candle + papers +
//   books + moon window. Back wall z=-12.
// - Zone F brain stage (S6, S9): stage platform (10,0,6) + giant brain +
//   DMN nodes + mini library interior (S9 cutaway).
//
// 11 SHOT (11 narration segments = 11 shots, storyboard 1:1):
// S1 hook f0-83: LOW ANGLE CU — ALEX SHOCKED BIG (70% of frame) under the
//   shower + the idea lightbulb glowing above his head; water drops falling.
//   First subtitle word "Your" at f0.
// S2 f83-237: EYE-LEVEL MEDIUM push-in — ALEX sits IN THE CHAIR at the desk,
//   staring at a blank paper; wall clock ticks; crumpled papers pile up.
// S3 f237-424: SIDE TRACKING — ALEX walks (walk cycle FORWARD, not treadmill)
//   along the garden path, relaxed; orange cat walks beside him; birds fly.
// S4 f424-636: HIGH ANGLE + tilt-up reveal — Archimedes in the round wooden
//   tub, water RISING; at "Eureka!" (f569) he stands up, arm raised.
// S5 f636-891: OTS — Kekulé ASLEEP at his night desk (head bowed, eyes
//   closed), dream bubble: green snake biting its tail (ouroboros) morphs
//   into a benzene hexagon (morph f700-810, "ring." f809); he wakes f860+.
// S6 f891-1032: ORBIT 60° — giant brain on the stage, 3 DMN nodes light up
//   purple one by one (mPFC -> PCC -> angular gyrus) + red connecting lines.
//   Brain-only cutaway: ALEX was specified beside the stage, but the orbit
//   geometry sweeps any off-centre character across the whole frame (checked
//   numerically: NDC x -2..+2 over the arc), so he is NOT in S6 — the brain
//   is the sole subject, like a clean cutaway.
// S7 f1032-1198: CLOSE-UP push-in — ALEX frowns in focus; tunnel-vision
//   vignette closes in; mini brain on the desk dims grey, nodes go out.
// S8 f1198-1384: CRANE DOWN — ALEX relaxed in the shower, eyes closed;
//   purple network lights up above his head + memory icons float up
//   (cake, family, bike); idea bulb burns full.
// S9 f1384-1549: THREE-QUARTER push-in — cutaway INSIDE the giant brain:
//   mini library, the LIBRARIAN shelves glowing books (action VISIBLE);
//   empty thought bubbles drift out (the visitors have left).
// S10 f1549-1690: MEDIUM push-in — big switch on the desk: ALEX flips it ON
//   (green lamp + mini-brain nodes light, "switch it on" f1569) then OFF
//   (red lamp + nodes die, "switches it off" f1677); hand GRIPS the lever.
// S11 f1690-1907: CRANE UP golden hour — ALEX walks smiling along the garden
//   path, small idea bulb above his head, waves once; CTA VOICE; fade out.
//
// ANGLE PLAN (camera3d anglePlan + overrides — see SHOT_SPEC.md):
// S1 low | S2 eye-level push-in | S3 side-tracking | S4 high + tilt-up |
// S5 ots | S6 orbit | S7 close-up push-in | S8 crane-down | S9 three-quarter
// push-in | S10 medium push-in | S11 crane-up. 11 distinct angles, no two
// consecutive the same.
import {
  lowAngle, highAngle, orbit3d, craneUp, craneDown, ots, pushIn3d, trackingSide, toCamFn,
  anglePlan,
} from "./camera3d";
import type { Beat, AngleChoice } from "./camera3d";

export const FPS = 30;
export const TOTAL = 1907; // 63.58 s; voice ends f1907 ("day."), fade on the last frames
export const D0 = 0;
export const GATE_X = -30; // unused (kept for import compat)
export const FLAG_X = 30; // unused
export const FLAG_Z = 10; // unused
export const SIGN_X = -70; // unused
export const ARSENAL_X = 28; // unused
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- shared world constants ----------------
export const DESK: [number, number] = [0, -2];        // Zone A desk centre
export const CHAIR: [number, number] = [0, -0.9];     // Zone A chair (ALEX sits here S2/S7)
export const SHOWER: [number, number] = [-9.5, 3.0];  // Zone B shower (ALEX stands here S1/S8)
export const SHOWER_HEAD: [number, number] = [-9.5, 1.6]; // shower head on the tiled wall
export const PATH_Z = 12;                              // Zone C garden path (z)
export const TUB: [number, number] = [10, -7];        // Zone D round wooden bath
export const NIGHT_DESK: [number, number] = [-10, -9];// Zone E Kekulé night desk
export const KEKULE_SEAT: [number, number] = [-10, -7.8]; // Kekulé sits south of his desk
export const STAGE: [number, number] = [10, 6];       // Zone F brain stage
export const BRAIN: [number, number] = [10, 5.4];     // giant brain (on the stage, north edge)
export const LIBRARY: [number, number] = [10, 5.0];   // S9 library interior card
export const SWITCH_POS: [number, number] = [0.35, -2.0]; // S10 big switch (on the desk, west of ALEX so the lever is not hidden behind his head — v2)
// garden walkers (S3/S11 background crowd, 4 people strolling the path)
export const PARK_WALKERS: [number, number][] = [
  [-2, 13.6], [4, 10.8], [-8, 11.4], [6, 13.2],
];

// ---------------- story beats (frames at 30 fps, from words.json) ----------------
export const HOOK_END = 83;     // seg 0 ends ("shower." f75-81)
export const YOUR = 0;          // "Your" — first word, f0
export const SHOWER_W = 75;     // "shower."
export const SUDDENLY = 361;    // "suddenly," — the idea arrives (S3)
export const EUREKA = 569;      // "Eureka!" — Archimedes stands (S4)
export const RING = 809;        // "ring." — snake morph completes (S5)
export const RING2 = 854;       // "ring" (behind modern chemistry)
export const DEFAULT_W = 1006;  // "Default" — DMN named (S6)
export const MODE_W = 1017;     // "Mode"
export const NETWORK_W = 1023;  // "Network."
export const SWITCHES_OFF = 1068; // "switches" (S7, network switches off)
export const SWITCHES_ON = 1280;  // "switches" (S8, zone switches on)
export const LUCKILY = 1554;    // "Luckily," (S10)
export const SWITCH_ON_W = 1569;// "switch" (it on)
export const UNLUCKILY = 1607;  // "Unluckily," (S10)
export const SWITCHES_OFF2 = 1677; // "switches" (it off)
export const SUBSCRIBE = 1838;  // "Subscribe," — CTA voice (S11)
export const DAY_LAST = 1907;   // "day." — last word
// compat aliases (cast.ts/world.ts import some earlier-video names)
export const YEAR156 = 0; export const NAME_LIVES = 0; export const TODAY = DAY_LAST;
export const CTA = SUBSCRIBE; export const MALUKU = 0; export const SPICE = 0; export const THOMAS = 0;
export const SANIRI_DAY = 0; export const NAME = 0; export const MORNING = 0;
export const WALL = 0; export const FALL_WORD = 0; export const RESIDENT = 0;
export const MARTHA = 0; export const DUTCH300 = 0;
export const HABIS = 0; export const WIPE = 0; export const IMAGINE = 0;
export const ONE_FORT = 0; export const THAT_IS = 0; export const ARREST = 0;
export const BETRAYED = 0; export const AGE34 = 0;

// ---------------- animated world state ----------------
export const FLASHES: number[] = [18]; // S1 bulb flash (7 f) when the idea strikes
export const flashAt = (f: number): number => {
  if (f < 18 || f >= 25) return 0;
  if (f < 21) return (f - 18) / 3;
  return 1 - (f - 21) / 4;
};
export const fogAt = (_f: number): number => 0;
export const gateOpenAt = (_f: number): number => 0;
export const flagDropAt = (_f: number): number => 0;
export const emberAt = (_f: number): number => 0;
export const islandAt = (_i: number, _f: number): number => 0;
export const rainAt = (_f: number): number => 0;
/** idea lightbulb glow 0..1: S1 strikes at f15-30 (flash f18), S8 full, S11 small. */
export const lightbulbGlowAt = (f: number): number => {
  if (f < 83) {
    if (f < 15) return 0.25;
    if (f < 30) return 0.25 + 0.75 * smooth((f - 15) / 15);
    return 1;
  }
  if (f >= 1198 && f < 1384) return 1;
  if (f >= 1690) return 0.85;
  return 0;
};
/** bath water level 0..1: rises as Archimedes steps in, full at "Eureka!" f569. */
export const waterRiseAt = (f: number): number => {
  if (f < 424) return 0;
  if (f >= 569) return 1;
  return smooth((f - 424) / 145);
};
/** snake -> hexagon morph 0..1: the ouroboros straightens into the benzene
 *  ring f700-810 ("ring." f809), then Kekulé wakes f860-891. */
export const snakeMorphAt = (f: number): number => {
  if (f < 700) return 0;
  if (f >= 810) return 1;
  return smooth((f - 700) / 110);
};
/** DMN node i (0=mPFC, 1=PCC, 2=angular) lights 0..1: S6 sequential
 *  f930+i*35; S8 network all on after f1240. */
export const dmnNodeAt = (i: number, f: number): number => {
  if (f >= 891 && f < 1032) {
    const t0 = 930 + i * 35;
    if (f < t0) return 0;
    return smooth((f - t0) / 25);
  }
  if (f >= 1198 && f < 1384) {
    if (f < 1240 + i * 30) return 0;
    return smooth((f - (1240 + i * 30)) / 25);
  }
  if (f >= 1549 && f < 1690) return switchGlowAt(f) > 0.5 ? 1 : 0; // S10 switch drives the mini brain
  return 0;
};
/** tunnel vision 0..1 (S7): vignette closes in f1032-1100, holds, releases f1190-1198. */
export const tunnelAt = (f: number): number => {
  if (f < 1032) return 0;
  if (f >= 1198) return 0;
  if (f < 1100) return smooth((f - 1032) / 68);
  if (f < 1190) return 1;
  return 1 - smooth((f - 1190) / 8);
};
/** S8 network on 0..1: the relaxed brain's network lights up f1198-1280. */
export const networkOnAt = (f: number): number => {
  if (f < 1198) return 0;
  if (f >= 1280) return 1;
  return smooth((f - 1198) / 82);
};
/** S10 switch lever -1 (OFF) .. +1 (ON): neutral until f1549, ON at f1569-1580
 *  ("switch it on"), OFF at f1677-1688 ("switches it off"). */
export const switchAt = (f: number): number => {
  if (f < 1549) return 0;
  if (f < 1569) return 0;
  if (f < 1580) return smooth((f - 1569) / 11);
  if (f < 1677) return 1;
  if (f < 1688) return 1 - 2 * smooth((f - 1677) / 11);
  return -1;
};
/** S10 switch lamp: +1 green (ON) / -1 red (OFF) / 0 dark. */
export const switchGlowAt = (f: number): number => {
  if (f < 1580 || f >= 1690) return 0;
  if (f < 1677) return 1;
  if (f < 1688) return 1 - 2 * smooth((f - 1677) / 11);
  return -1;
};
/** S9 librarian shelving 0..1: books land on the shelf f1400-1500. */
export const shelveAt = (f: number): number => {
  if (f < 1400) return 0;
  if (f >= 1500) return 1;
  return smooth((f - 1400) / 100);
};
export const scanAt = (_f: number): number => 0;
export const scanOn = (_f: number): boolean => false;
export const vanishAt = (_f: number): number => 0;
export const matU = (_f: number): number => -1;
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
// ALEX walk x along the path: S3 f237-424 (-6 -> +2, 1.3 m/s), S11 f1690-1907 (-4 -> +4, 1.1 m/s).
export const alexWalkX = (f: number): number => {
  if (f < 424) return -6 + (8 * clamp01((f - 237) / 187));
  return -4 + (8 * clamp01((f - 1690) / 217));
};
export const alexWalk = (f: number): CharState => ({
  x: alexWalkX(f), y: 0, z: PATH_Z, mode: "walk",
});
const ALEX_X: [number, number][] = [
  [0, SHOWER[0]], [82, SHOWER[0]], [83, CHAIR[0]], [237, CHAIR[0]],
  [424, CHAIR[0]], [636, CHAIR[0]], [891, 7.4], [1031, 7.4], [1032, CHAIR[0]],
  [1197, CHAIR[0]], [1198, SHOWER[0]], [1384, SHOWER[0]], [1549, 1.35],
  [1690, 1.35], [1907, 1.35],
];
const ALEX_Z: [number, number][] = [
  [0, SHOWER[1]], [82, SHOWER[1]], [83, CHAIR[1]], [237, CHAIR[1]],
  [424, CHAIR[1]], [636, CHAIR[1]], [891, 6.8], [1031, 6.8], [1032, CHAIR[1]],
  [1197, CHAIR[1]], [1198, SHOWER[1]], [1384, SHOWER[1]], [1549, -1.3],
  [1690, -1.3], [1907, -1.3],
];
export const alexAt = (f: number): CharState => {
  if (f >= 237 && f < 424) return alexWalk(f);
  if (f >= 1690) return alexWalk(f);
  const mode = (f >= 83 && f < 237) || (f >= 1032 && f < 1198) ? "sit" : "stand";
  return { x: lerpKeys(ALEX_X, f), y: 0, z: lerpKeys(ALEX_Z, f), mode };
};
// ARCHIMEDES: in the tub, sitting until "Eureka!" f569, then standing, arm up.
export const archimedesAt = (f: number): CharState => ({
  x: TUB[0], y: 0, z: TUB[1], mode: f < EUREKA ? "sit" : "stand",
});
// KEKULÉ: asleep at the night desk (head bowed) until f860, then awake.
export const kekuleAt = (f: number): CharState => ({
  x: KEKULE_SEAT[0], y: 0, z: KEKULE_SEAT[1], mode: f < 860 ? "sleep" : "stand",
});
// LIBRARIAN (mini, S9): on the stage, in front of the library card.
// (9.8, 6.0) keeps him just left of the card centre through the S9 push-in.
export const librarianAt = (_f: number): CharState => ({ x: 9.8, y: 0.42, z: 6.0, mode: "stand" });
// Orange cat: walks beside ALEX on the path (S3/S11), 1.2 m behind him.
export const catAt = (f: number): CharState => ({
  x: alexWalkX(f) - 1.2, y: 0, z: PATH_Z + 0.9, mode: "walk",
});
// Garden walkers drift slowly along the path inside their shot (never treadmill:
// position advances with f, wrapping at the path ends).
export const walkerAt = (i: number, f: number): CharState => {
  const [bx, bz] = PARK_WALKERS[i % PARK_WALKERS.length];
  const start = f < 424 ? 237 : 1690;
  const x = bx + ((f - start) * 0.45) % 14;
  return { x: x > 10 ? x - 14 : x, y: 0, z: bz, mode: "walk" };
};
export const walkerPhase = (_i: number, _f: number): number => 0;
export const pattAt = (f: number): CharState => alexAt(f);
export const pattPhase = (_f: number): number => 0;
export const hammerK = (_f: number): number => 0;
export const STRIKE_FRAMES: number[] = [];
export const SMITH_X = 0.9; export const SMITH_Z = -0.6;
export const ANVIL_X = -1.2; export const ANVIL_Z = -0.8;
// compat (world.ts/cast.ts import some earlier-video names)
export const travelerAt = (f: number): CharState => alexAt(f);
export const copyAt = (f: number): CharState => alexAt(f);
export const novaAt = (f: number): CharState => alexAt(f);
export const novaVisible = (_f: number): boolean => false;
export const repAt = (_f: number): CharState => ({ x: 0, y: 0, z: 0, mode: "stand" });

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night" | "silver";
export type Crowd = "hook" | "desk" | "walk" | "bath" | "dream" | "brain" | "tunnel" | "relax" | "library" | "switch" | "finale";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 83, light: "day", crowd: "hook", tau: (t) => t },
  { id: 2, a: 83, b: 237, light: "day", crowd: "desk", tau: (t) => t },
  { id: 3, a: 237, b: 424, light: "day", crowd: "walk", tau: (t) => t },
  { id: 4, a: 424, b: 636, light: "day", crowd: "bath", tau: (t) => t },
  { id: 5, a: 636, b: 891, light: "night", crowd: "dream", tau: (t) => t },
  { id: 6, a: 891, b: 1032, light: "day", crowd: "brain", tau: (t) => t },
  { id: 7, a: 1032, b: 1198, light: "day", crowd: "tunnel", tau: (t) => t },
  { id: 8, a: 1198, b: 1384, light: "day", crowd: "relax", tau: (t) => t },
  { id: 9, a: 1384, b: 1549, light: "day", crowd: "library", tau: (t) => t },
  { id: 10, a: 1549, b: 1690, light: "day", crowd: "switch", tau: (t) => t },
  { id: 11, a: 1690, b: TOTAL, light: "golden", crowd: "finale", tau: (t) => t },
];
/** HARD CUT semua (gaya referensi Ricks Clips): tanpa dissolve. */
export const XFADE: Record<number, number> = {};

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
/** light is per-FRAME (changes only on cuts): day S1-S4, night S5 (Kekulé dream),
 *  day S6-S10, golden S11 (finale). */
export const lightAt = (f: number): Light => (f < 636 ? "day" : f < 891 ? "night" : f < 1690 ? "day" : "golden");
export const layersAt = (f: number): { id: number; alpha: number }[] => [{ id: shotAt(f).id, alpha: 1 }];

// ---------------- angle plan (camera3d — GAYA KAMERA BARU full aktif) ----------------
export const BEATS: Beat[] = [
  { id: 1, kind: "hook" },
  { id: 2, kind: "emosi" },
  { id: 3, kind: "aksi" },
  { id: 4, kind: "establishing" },
  { id: 5, kind: "emosi" },
  { id: 6, kind: "klimaks" },
  { id: 7, kind: "emosi" },
  { id: 8, kind: "aksi" },
  { id: 9, kind: "emosi" },
  { id: 10, kind: "klimaks" },
  { id: 11, kind: "penutup" },
];
export const ANGLE_PLAN_AUTO: AngleChoice[] = anglePlan(BEATS);
export const ANGLE_PLAN: { id: number; angle: string; move: string; note: string }[] = [
  { id: 1, angle: "low", move: "lowAngle", note: "hook — ALEX shocked BIG (70%) + idea bulb glowing in the shower" },
  { id: 2, angle: "eye-level", move: "pushIn3d", note: "problem — ALEX at the desk, blank paper, ticking clock" },
  { id: 3, angle: "side-tracking", move: "trackingSide", note: "release — ALEX walks the garden path, cat beside him" },
  { id: 4, angle: "high", move: "highAngle + tilt-up reveal", note: "Archimedes — round wooden tub, water rising, Eureka!" },
  { id: 5, angle: "ots", move: "ots", note: "dream — over Kekulé's shoulder to the snake-ring morph" },
  { id: 6, angle: "orbit", move: "orbit3d 60°", note: "cutaway — giant brain, DMN nodes light up purple one by one" },
  { id: 7, angle: "close-up", move: "pushIn3d", note: "focus kills ideas — tunnel vision, mini brain dims" },
  { id: 8, angle: "crane", move: "craneDown", note: "relax switches it on — shower, network lights up above ALEX" },
  { id: 9, angle: "three-quarter", move: "pushIn3d", note: "analogy — librarian shelves glowing books inside the brain" },
  { id: 10, angle: "medium", move: "pushIn3d", note: "Luckily/Unluckily — big switch ON green / OFF red, hand grips lever" },
  { id: 11, angle: "crane", move: "craneUp", note: "finale golden hour — ALEX walks smiling, waves, CTA voice" },
];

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

// S1 hook — LOW ANGLE CU on ALEX under the shower + the idea bulb.
// Target between ALEX (-9.5,3.0) and the bulb (-10.6,2.8): lens 0.9 m up,
// dist 3.3 m, fov 50, look 1.4 m — ALEX fills ~70% of frame height.
const S1 = toCamFn(lowAngle([-9.9, 0.5, 3.0], 3.3, 0.9, { azDeg: 0, lookY: 0.9, fov: 50, creep: 0.05 }), 0, 83);
// S2 — EYE-LEVEL MEDIUM push-in on ALEX sitting at the desk (chair visible).
// v2: az -60° (from the WEST, 3/4) — the chair backrest (south side) is no
// longer between the lens and ALEX; verified by /tmp/s89check/calib.ts.
const S2 = toCamFn(pushIn3d([0, 0.3, -1.2], 4.4, 3.6, 5.13, { azDeg: -60, elevDeg: 6, lookY: 1.0, fov: 46 }), 83, 154);
// S3 — SIDE TRACKING along the garden path (camera north side, looking south
// so the houses/trees/sky are the background; ALEX walks +x, screen-left,
// so the side card is mirrored). Camera speed = ALEX speed (1.3 m/s).
const S3 = toCamFn(trackingSide((t: number) => [-6 + 1.3 * t, 0, PATH_Z], 1.3, 6.23,
  { dir: "x", side: "left", sideDist: 3.6, eyeH: 1.6, lookY: 1.0, fov: 46 }), 237, 187);
// S4 — HIGH ANGLE over the round tub, then tilt-up reveal to standing Archimedes.
// v2: closer from the start (Archimedes was ~5% of frame at f424-500); S4b
// starts at f500 so the close-up arrives sooner.
const S4a = toCamFn(highAngle([10, 1.0, -7], 5.4, 3.6, { azDeg: 0, lookY: 0.6, fov: 55, creep: 0.03 }), 424, 136);
const S4b = toCamFn(pushIn3d([10, 0.3, -7], 4.6, 3.8, 4.53, { azDeg: 0, elevDeg: 10, lookY: 1.2, fov: 46 }), 500, 136);
// S5 — OTS: over Kekulé's shoulder (he sits at -10,-7.8, head bowed) to the
// desk + the dream bubble above it (bubble at -10, 2.0, -9.3). Target y=0:
// ots() puts the lens at target.y + eyeH, so a target at the bubble's height
// (y 2.4) would lift the lens to 4.1 m and push Kekulé out of frame.
// v2: behind 1.2 -> 2.4 (pull back) + lookY 1.6 -> 1.0 (aim between Kekulé's
// head and the bubble) — v1 had his head NDC y -1.68, fully below the frame.
const S5 = toCamFn(ots([-10, 0, -9.2], "right", { shoulderPos: [-10, 1.6, -7.8], behind: 2.4, eyeH: 1.7, lookY: 1.0, fov: 46, creep: 0.04 }), 636, 255);
// S6 — ORBIT 30° around the giant brain on the stage (az 20°→50°).
// v2: orbit centred ON the brain (10, 1.3, 5.4 — was the stage centre
// (10, 1.5, 6)), radius 4.2 -> 5.2, arc 60° -> 30° — v1 brain was 141% of
// frame width, cut at the right edge.
const S6 = toCamFn(orbit3d([10, 1.3, 5.4], 5.2, 2.2, 30, 4.7, { startAzDeg: 20, lookY: 0.25, fov: 50 }), 891, 141);
// S7 — CLOSE-UP push-in on ALEX frowning at the desk (tunnel vision).
// v2: az +45° (from the EAST — opposite side from S2, and the mini brain
// west of ALEX stays in frame), elev 10°, closer; verified by calib.ts.
const S7 = toCamFn(pushIn3d([0, 0.3, -1.2], 3.1, 2.6, 5.53, { azDeg: 45, elevDeg: 10, lookY: 1.0, fov: 44 }), 1032, 166);
// S8 — CRANE DOWN into the shower (arrival/release): from above to eye-level.
const S8 = toCamFn(craneDown([-9.5, 0.5, 3.0], 4.3, 1.7, 6.2, { dist: 4.2, azDeg: 10, lookY: 1.0, fov: 50 }), 1198, 186);
// S9 — THREE-QUARTER push-in into the brain library (cutaway).
// v2: lookY 1.0 -> 0.5 (the librarian was 16° below centre, small at the
// bottom over empty floor), closer (5.0/4.2 -> 4.4/3.8).
const S9 = toCamFn(pushIn3d([10, 0.8, 6], 4.4, 3.8, 5.5, { azDeg: 40, elevDeg: 4, lookY: 0.5, fov: 46 }), 1384, 165);
// S10 — MEDIUM push-in on ALEX + the big switch on the desk.
// v2: az +30° (from the southeast), farther back (5.6/4.8) so the switch
// (moved west to x 0.35) + ALEX (moved east to x 1.35) + mini brain (west)
// all fit with the lever clear of ALEX's head; verified by calib.ts.
const S10 = toCamFn(pushIn3d([0.4, 0.6, -1.8], 5.6, 4.8, 4.7, { azDeg: 30, elevDeg: 6, lookY: 1.0, fov: 48 }), 1549, 141);
// S11 — CRANE UP golden hour: follows walking ALEX, rising from medium to wide.
// v2: az 180° (camera on the NORTH side, z=7.4 — v1 sat at z=17 against the
// house at (-1, 18.5), whose wall filled the foreground at f1690, and a tall
// south tree covered half of ALEX at f1900; all tall trees are south of the
// path, so the north side is clear), lower rise (h1 4.2 -> 3.6).
const S11 = toCamFn(craneUp((t: number) => [-4 + 1.1 * t, 0.3, PATH_Z], 1.7, 3.6, 7.23,
  { dist: 4.6, azDeg: 180, lookY: 1.0, fov: 48 }), 1690, 217);

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1 }],
  2: [{ f: 83, s: S2 }],
  3: [{ f: 237, s: S3 }],
  4: [{ f: 424, s: S4a }, { f: 500, dur: 30, s: S4b }],
  5: [{ f: 636, s: S5 }],
  6: [{ f: 891, s: S6 }],
  7: [{ f: 1032, s: S7 }],
  8: [{ f: 1198, s: S8 }],
  9: [{ f: 1384, s: S9 }],
  10: [{ f: 1549, s: S10 }],
  11: [{ f: 1690, s: S11 }],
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
