// Timeline of Video 101 — "What the Grave Bell Really Meant" (Ricks Clips #134, True Toon Tales).
// Our version of Ricks Clips "What the Grave Bell Really Meant"
// (https://www.youtube.com/watch?v=GM9UKnZ6JFw, 2026-10-24, 1:00, ~14M views).
// Beat + shot order + framing + pacing follow the Ricks pattern (weird action
// -> mockery/doubt -> escalation -> twist -> mechanism + analogy); the script
// is ORIGINAL words, NOT a copy of the original narration. Facts (verified,
// see RESEARCH.md): taphophobia peaked in the 1800s cholera epidemics;
// doctors could not always tell dead from living (no ECG, brain death only
// defined 1968); safety coffins: string from the corpse to a bell above the
// grave; Dr. Adolf Gutsmuth 1822 buried himself repeatedly, ate soup/beer/
// sausages underground via a pipe; Franz Vester 1868 US pat. 81,437 (bell +
// ladder + peephole); Count Karnice-Karnicki US pat. 572,119 issued 1 Dec
// 1896 (glass ball on the chest, flag pops up, bell rings — public demo
// FAILED); NO documented case of anyone ever being saved by a safety coffin;
// what rang the bell was decomposition gas swelling the body; "saved by the
// bell" = boxing (bell ending a round, first print Feb 1893); "dead ringer" =
// horse racing; "graveyard shift" = night-shift metaphor. Doorbell analogy:
// locked in a room, pull the string, someone outside hears.
// DUO WAJIB (Kondo 7 Des 2026): TOMMY (channel main, fedora khaki + olive
// field jacket + rust scarf, voice Briggs) + RAKA (story protagonist, navy
// suit + burgundy tie + quiff, voice Absorbed Paintbox) BOTH appear clearly; names
// spoken; DEBATE Tommy vs Raka (Raka states the fact, Tommy doubts, proof
// decides). Dialog: Raka S2/S7/S9, Tommy S3/S8 — lip-sync 4.2 Hz via talkAt.
// Vertical 9:16, 720x1280, 30 fps, 2081 frames (69.36 s; voice-en-combined
// .mp3 69.36 s, 298 heard words, last word "share." ends f2066; fade
// f2069-2081).
// ONE Victorian cemetery world (y=0 ground): church + bell tower north at
// (0,-28); HERO GRAVE at (0,0) — open pit + earth mound + coffin on trestles
// + bell pole with brass bell + string into the pit; safety-coffin CUTAWAY
// set at (-6,2); GUTSMUTH underground cross-section at (-10,-6); VESTER set
// at (6,2) (coffin + ladder + peephole + bell); KARNICE set at (4,-4)
// (grave + glass ball + flag that pops up); sexton's HUT + door at (12,-10)
// for the doorbell analogy; ~40 varied gravestones, ~10 layered yew trees,
// iron fence + gate, 8 mourners in black Victorian mourning dress, blade
// grass tufts, puffy clouds, lantern posts (night shots).
// Lights: day S1-S9 (f0-1237), NIGHT S10-S11 (f1238-1522, bell rings, sexton
// digs by lantern), GOLDEN dusk S12-S14 (f1523-2081).
// Hard cuts between shots. NO visual end card — CTA is VOICE ONLY over the
// closing scene (S14), then a plain fade out.
// Shots timed to words.json (~/cartoon-shorts-10/grave-bell/voice-en/).
// Camera grammar = REFERENSI Ricks Clips (mostly statis + slow push-in +
// HARD CUT) INSIDE the 3D camera style (Kondo 6 Des 2026): 3 layers per shot
// (foreground + midground + background), >=5 angles, no two consecutive
// shots from the same angle, helpers from ./camera3d.ts (vendored copy).
// 2.98D v2 (Kondo 6 Des 2026 ~16:30 WIB, DISETUJUI): every character draw is
// wrapped in apply298 v2 (toon.ts) and the pool key carries `|298`. TOMMY v3
// (fedora khaki + olive jacket + rust scarf) + RAKA v2 (quiff + navy suit +
// burgundy tie) merged into toon.ts (refs: character-utama-tommy + character-
// baru-remaja-jas).
//
// 14 SHOT (14 narration segments = 14 shots, storyboard 1:1):
// S1 hook f0-80: LOW ANGLE CU — RAKA BIG (60-70%+), holding a BRASS BELL up
//   high; hero grave + bell pole + church tower behind. First subtitle word
//   "They" at f0 (0.5 s = f15).
// S2 f81-262: MEDIUM 3/4 — TOMMY + RAKA on the cemetery path, mourners in
//   black behind, church + tower in the background.
// S3 f263-382: MEDIUM TWO-SHOT debate — RAKA states the fact ("Tommy, they
//   tied a string to the dead man's finger..."), TOMMY listens, skeptical.
// S4 f383-486: MEDIUM TWO-SHOT debate — TOMMY doubts ("Come on, Raka. A
//   doorbell for the dead?"), RAKA listens.
// S5 f487-649: CUTAWAY — the safety coffin OPEN: bell + breathing pipe +
//   ladder visible inside; TOMMY + RAKA beside it, RAKA pointing.
// S6 f650-831: GUTSMUTH cross-section — earth block cut open, GUTSMUTH
//   SITTING in his coffin underground eating soup, pipe to the surface;
//   TOMMY + RAKA looking at the cutaway.
// S7 f832-1004: VESTER set — RAKA CLIMBS the ladder out of the coffin (y
//   -0.6 -> 0.9 over the shot); TOMMY watches, impressed.
// S8 f1005-1142: KARNICE set — the glass ball + FLAG POPS UP (f1106) and the
//   bell rings; RAKA excited, TOMMY skeptical.
// S9 f1143-1237: MEDIUM TWO-SHOT — TOMMY challenges ("Fine. But did the
//   bell ever actually ring — for a living man?"), RAKA answers.
// S10 f1238-1403: NIGHT — the bell RINGS (3D bell swings), the SEXTON runs
//   in with a lantern and DIGS at the hero grave; TOMMY + RAKA watch.
// S11 f1404-1522: NIGHT — SEXTON opens the coffin, shakes his head: nobody
//   alive. "Luckily... Unluckily — he dug all night and found nobody alive."
// S12 f1523-1639: GOLDEN — RAKA rings a hand bell, TOMMY SHADOW-BOXES
//   (boxing analogy: "Saved by the bell never came from a grave").
// S13 f1640-1843: GOLDEN — the sexton's HUT DOOR: doorbell analogy; RAKA
//   pulls the string, TOMMY at the door.
// S14 f1844-2080: SLOW PUSH-IN CU — RAKA + TOMMY at the hero grave, the bell
//   SILENT, golden hour; CTA VOICE over this scene (no UI); fade out
//   f2069-2081.
//
// ANGLE PLAN (camera3d anglePlan):
// S1 low (lowAngle) | S2 medium 3/4 push-in | S3 medium two-shot az 10 |
// S4 medium two-shot az -25 | S5 cutaway push-in | S6 cross-section |
// S7 ladder push-in | S8 Karnice push-in | S9 medium two-shot az -10 |
// S10 night wide grave | S11 night close grave | S12 golden CU bell+boxer |
// S13 golden hut door | S14 slow push-in CU.
// 11 distinct angles, no two consecutive the same.
//
// RIG CHECK: Victorian cemetery (refs highgate-cemetery.jpg, coffin-19th-
// century.jpg); brass bell + rope (ref brass-bell-rope.jpg); church bell
// tower (ref church-belltower.jpg); safety-coffin patent diagram (ref
// safety-coffin-diagram.jpg); Taberger 1829 (ref taberger-1829.jpg);
// gravedigger (ref gravedigger.webp); 1800s stethoscope (ref stethoscope-
// 1800s.jpg). Bell swing + flag pop + ladder climb + sexton dig — BISA
// (animated state fns, same pattern as pirate mast fall + splash).
import {
  lowAngle, highAngle, pushIn3d, toCamFn,
  anglePlan,
} from "./camera3d";
import type { Beat, AngleChoice } from "./camera3d";

export const FPS = 30;
export const TOTAL = 2081; // 69.36 s; voice ends f2078 ("share."), fade f2069-2081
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
/** easeOutBack: overshoots past 1 then settles — the springy end of a gesture (flag pop). */
export const easeOutBack = (t: number, s = 1.9) => { const u = t - 1; return 1 + (s + 1) * u * u * u + s * u * u; };

// ---------------- shared world constants ----------------
export const TOMMY_HOME: [number, number] = [0.8, 1.8];  // TOMMY at the hero grave (two-shot with RAKA)
export const RAKA_HOME: [number, number] = [-0.8, 1.8];  // RAKA at the hero grave (two-shot with TOMMY)
export const HERO_GRAVE: [number, number] = [0, 0];      // hero grave: open pit + mound + coffin + bell pole
export const BELL_POLE: [number, number] = [0.9, -0.6];   // brass bell on its pole, string into the pit
export const CUTAWAY_POS: [number, number] = [-6, 2];     // safety-coffin cutaway set (S5)
export const GUTSMUTH_POS: [number, number] = [-10, -6];  // Gutsmuth underground cross-section (S6)
export const VESTER_POS: [number, number] = [6, 2];       // Vester set: coffin + ladder + peephole + bell (S7)
export const KARNICE_POS: [number, number] = [4, -4];     // Karnice set: grave + glass ball + flag (S8)
export const HUT_POS: [number, number] = [12, -10];       // sexton's hut + door (S13 doorbell analogy)
export const CHURCH_POS: [number, number] = [0, -28];     // church + bell tower north (background)
// compat names (world.ts/cast.ts import some earlier-video names)
export const CAMP: [number, number] = [0, 1.8];
export const CHAIR_POS: [number, number] = [0, 1.8];
export const TENT_POS: [number, number] = [-6, 2];
export const CALENDAR_POS: [number, number] = [-10, -6];
export const SURFACE: [number, number] = [0, 14];
export const TEXAS: [number, number] = [6, 2];
export const MOUTH: [number, number] = [4, -4];
export const ROOK_HOME: [number, number] = TOMMY_HOME;
export const MOLLY_HOME: [number, number] = RAKA_HOME;
export const BARTY_HOME: [number, number] = [0.3, -0.5];
export const TABLE_POS: [number, number] = [-6, 2];
export const CANNON_EAST: [number, number][] = [[2.8, -6], [2.8, -2], [2.8, 2], [2.8, 6]];
export const CANNON_WEST: [number, number][] = [[-2.8, -4], [-2.8, 4]];
export const PYRAMID_POS: [number, number] = [0, 0];
export const LANGRAGE_POS: [number, number] = [0, 0];
export const PIRATE_POS: [number, number] = [0, 0];
export const MERCHANT_POS: [number, number] = [6, 2];
export const MERCHANT_MAST: [number, number] = [0.9, -0.6];
export const WARSHIP_POS: [number, number] = [-10, -6];
export const JAKE_HOME: [number, number] = TOMMY_HOME;
export const MACHINE_POS: [number, number] = [6, 2];
export const STOOL_POS: [number, number] = [0, 1.8];
export const FEY_HOME: [number, number] = RAKA_HOME;
export const BELL_POS: [number, number] = BELL_POLE;
export const CLARK_HOME: [number, number] = TOMMY_HOME;
export const MRI_POS: [number, number] = [-10, -6];
export const MONITOR_POS: [number, number] = [-10, -6];
export const SKINNER_HOME: [number, number] = [0.3, -0.5];
export const SKINNER_BOX: [number, number] = [-6, 2];
export const STRIP_POS: [number, number] = [12, -10];
export const SCALE_POS: [number, number] = [-6, 2];
export const VAULT_POS: [number, number] = [0, 0];
export const LENA_POS: [number, number] = RAKA_HOME;
export const SIFFRE_HOME: [number, number] = TOMMY_HOME;
export const TIM_HOME: [number, number] = RAKA_HOME;

// ---------------- story beats (frames at 30 fps, from words.json) ----------------
// Shot boundaries = segment starts (segments.json): each shot starts exactly
// when its narration segment starts; shot ends where the next segment starts.
export const HOOK_END = 78;       // seg 0 ends ("finger." ends f70)
export const THEY_W = 0;          // "They" — first word, f0 (subtitle < 0.5 s = f15)
export const BELL_W = 47;         // "bell" — hook word (S1)
export const TOMMY_W = 265;       // "Tommy," — RAKA dialog starts (S2, Absorbed Paintbox)
export const GRAVE_W = 372;       // "grave." ends f372 (S2)
export const RAKA_W = 398;        // "Raka." — TOMMY dialog (S3, Briggs)
export const THAT_W = 472;        // "that." ends f472 (S3)
export const LADDER_W = 625;      // "ladder" — safety coffin parts (S4)
export const OUT_W = 640;         // "out." ends f640 (S4)
export const GUTSMUTH_W = 692;    // "Gutsmuth" (heard "Gutsmouth", S5)
export const WORKED_W = 825;      // "worked." (heard "were.", S5)
export const VESTER_W = 868;      // "Vester" (S6)
export const FACE_W = 994;        // "face." ends f994 (S6)
export const KARNICE_W = 1018;    // "Karnice" (heard "Carnus", S7)
export const FLAG_W = 1106;       // "popped" — the Karnice flag pops up (S7)
export const RANG_W = 1134;       // "rang." ends f1134 (S7)
export const FINE_W = 1144;       // "Fine." — TOMMY challenge starts (S8, Briggs)
export const MAN_W = 1225;        // "man?" ends f1225 (S8)
export const BELL_RANG_W = 1241;  // "rang," — RAKA answers, the bell rings (S9, Absorbed Paintbox, NIGHT from here)
export const STRING_W = 1388;     // "string." ends f1388 (S9)
export const LUCKILY_W = 1405;    // "Luckily," — seg 10 starts (S10)
export const UNLUCKILY_W = 1456;  // "Unluckily," — record scratch 0.4 s before this word in the mix (S10)
export const ALIVE_W = 1512;      // "alive." ends f1512 (S10)
export const SAVED_W = 1526;      // "Saved" — seg 11 starts, boxing twist (S11, GOLDEN from here)
export const ROUND_W = 1631;      // "round." ends f1631 (S11)
export const DOORBELL_W = 1653;   // "doorbell." — analogy (S12)
export const GONE_W = 1832;       // "gone." ends f1832 (S12)
export const SILENT_W = 1913;     // "silent" — the bell is silent now (S13)
export const SUBSCRIBE = 2046;    // "subscribe," (~67.8 s, S13)
export const SHARE_LAST = 2081;   // "share." — last word ends f2078 (69.26 s)
// compat aliases (cast.ts/world.ts import some earlier-video names)
export const YEAR156 = 0; export const NAME_LIVES = 0; export const TODAY = SHARE_LAST;
export const CTA = SUBSCRIBE; export const MALUKU = 0; export const SPICE = 0; export const THOMAS = 0;
export const SANIRI_DAY = 0; export const NAME = 0; export const MORNING = 0;
export const WALL = 0; export const FALL_WORD = 0; export const RESIDENT = 0;
export const MARTHA = 0; export const DUTCH300 = 0;
export const HABIS = 0; export const WIPE = 0; export const IMAGINE = 0;
export const ONE_FORT = 0; export const THAT_IS = 0; export const ARREST = 0;
export const BETRAYED_W = 0; export const AGE34 = 0;
export const IN_W = 0; export const CLOCK_END = 0; export const NO_W = 0; export const ITSELF = 0;
export const NAME_W = 0; export const CLIMBED = 0; export const FIELD_PHONE = 0; export const DATE_W = 0;
export const EVERY_W = 0; export const COUNT_W = 0; export const TWO_MIN = 0; export const ONE_W2 = 0;
export const FIVE_COUNT = 0; export const TOOK_W = 0; export const PHONE_RANG = 0; export const MICHEL_TIM = 0;
export const TEST_OVER = 0; export const THATS_W = 0; export const AUG20_W = 0; export const LOST_W = 0;
export const HALF_W = 0; export const TEN_W = 0; export const TEXAS_W = 0; export const ROCKS_W = 0;
export const LIVES_W = 0; export const DAY_LAST = SHARE_LAST;
export const ONE_W = THEY_W; export const WOOD_W = HOOK_END; export const MEET_W = 81; export const NOTHING_W = 260;
export const LEVEL1_W = 487; export const HULLS_W = 640; export const LEVEL2_W = 650; export const SCISSORS_W = 825;
export const LEVEL3_W = 832; export const UP_W = 994; export const LEVEL4_W = 1005; export const CLEAR_W = 1134;
export const LEVEL5_W = 1143; export const DEADLY_W = 1237; export const MOLLY_W = TOMMY_W; export const BACK_W = 380;
export const FIRES_W = 1238; export const WATER_W = 1401; export const NOW_W = 1522;
export const THINK_W = 1523; export const JOB_W = 1636; export const WORKED_W2 = 0; export const WARSHIP_W = 1841;
export const DEADLIEST_W = 1844; export const HAND_W = 1841; export const NEXT_W = 1844;
// legacy dialog names (cast.ts compat)
export const ONE_MORE_W = TOMMY_W; export const THE_ONE_W = 380; export const LENA_W = TOMMY_W; export const WINNING_W = 380;
export const HE_W = 0; export const STOPPED = HOOK_END; export const JAKE_W = 81; export const ELEVEN_W = 0;
export const PLAYING_W = 260; export const IN1895_W = 487; export const SEEMED_W = 640; export const DECIDES_W = 650;
export const THEATER_W = 825; export const RIGGED_W = 832; export const MILLION_W = 994; export const ALMOST_W = 1005;
export const DIFF_W = 1134; export const IN2009_W = 1143; export const KEPT_W = 1237; export const TRICK_W = 1238;
export const FOREVER_W = 1401; export const WORST_W = LUCKILY_W; export const HIGH_W = 1522; export const LOSING_W = 1523;
export const COINS_W = 1636; export const KEEPS_W = 1844; export const PLAYING2_W = 1841;

// ---------------- animated world state ----------------
export const FLASHES: number[] = []; // no muzzle flash / explosion in this video
/** no flash in this video (skill TANPA GETAR). */
export const flashAt = (_f: number): number => 0;
export const flashU = flashAt;
export const fogAt = (_f: number): number => 0;
export const gateOpenAt = (_f: number): number => 0;
export const flagDropAt = (_f: number): number => 0;
export const emberAt = (_f: number): number => 0;
export const islandAt = (_i: number, _f: number): number => 0;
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
/** hero-grave bell SWING: small ring when the Karnice flag pops (S7,
 *  f1125-1142, 0.15 rad) + big ringing at NIGHT (S9, f1238-1302, 0.35 rad
 *  decaying, ~3 Hz) + a last toll as the sexton digs (f1404-1432). Silent
 *  in the finale (S13: "The bell is silent now"). Returns radians. */
export const bellSwingAt = (f: number): number => {
  if (f >= 1125 && f < 1142) return 0.15 * Math.sin((f - 1125) * 0.9);
  if (f >= 1238 && f < 1302) return 0.35 * (1 - (f - 1238) / 90) * Math.sin((f - 1238) * 0.55);
  if (f >= 1404 && f < 1432) return 0.12 * Math.sin((f - 1404) * 0.5);
  return 0;
};
/** Karnice flag POP (S7): 0 before "popped" (f1106), springs to 1 over
 *  12 f with easeOutBack, stays up after (it is a marker). */
export const flagPopAt = (f: number): number => {
  if (f < FLAG_W) return 0;
  if (f >= FLAG_W + 12) return 1;
  return easeOutBack((f - FLAG_W) / 12);
};
/** RAKA climbs the Vester ladder (S7): y offset -0.6 (down in the coffin)
 *  -> 0.9 (out) over f832-952, then stays. Continuous motion inside one
 *  shot (same pattern as the pirate mast fall). */
export const climbAt = (f: number): number => {
  if (f < 832) return -0.6;
  if (f >= 952) return 0.9;
  return -0.6 + 1.5 * smooth((f - 832) / 120);
};
/** sexton DIG (S9-S10 night): shovel angle oscillates while he digs
 *  (f1238-1522); 0 otherwise. */
export const digAt = (f: number): number => {
  if (f < 1238 || f >= 1523) return 0;
  return Math.sin((f - 1238) * 0.35) * 0.5;
};
/** hand-bell RING (S11 golden): RAKA rings the small brass bell in his hand
 *  (f1523-1639, ~4 Hz wobble for the fx card). */
export const handBellAt = (f: number): number => {
  if (f < 1523 || f >= 1640) return 0;
  return Math.sin((f - 1523) * 0.8) * 0.12;
};
/** lantern glow (the "fire" interface): warm lanterns burn at night
 *  (S9-S10) and glow softly in the golden shots. */
export const fireAt = (f: number): number => 0.85 + 0.15 * Math.sin(f * 0.05);
export const neonAt = fireAt;
/** lip-sync 4.2 Hz: 0 when nobody talks; 0..1 mouth-open amount while
 *  RAKA (S2 f263-380, S7 f1005-1140, S9 f1238-1401, Absorbed Paintbox) or TOMMY
 *  (S3 f383-484, S8 f1143-1235, Briggs) speaks. */
export const talkAt = (f: number): number => {
  const talking = rakaTalking(f) || tommyTalking(f);
  if (!talking) return 0;
  return 0.35 + 0.65 * Math.abs(Math.sin(Math.PI * 4.2 * (f / FPS)));
};
export const rakaTalking = (f: number): boolean =>
  (f >= 263 && f < 380) || (f >= 1005 && f < 1140) || (f >= 1238 && f < 1401);
export const tommyTalking = (f: number): boolean =>
  (f >= 383 && f < 484) || (f >= 1143 && f < 1235);
export const mollyTalking = rakaTalking;
export const jakeTalking = tommyTalking;
export const lenaTalking = rakaTalking;
/** plain fade-out (S14 tail f2069-2081, like Video 88/90/91/92/97). */
export const fadeAt = (f: number): number => {
  if (f < TOTAL - 12) return 0;
  if (f >= TOTAL) return 1;
  return smooth((f - (TOTAL - 12)) / 12);
};
/** no rain in this video (world.ts interface stubs). */
export const rainAt = (_f: number): number => 0;
export const scanAt = (_f: number): number => 0;
export const scanOn = (_f: number): boolean => false;
export const vanishAt = (_f: number): number => 0;
// compat stubs for world.ts/cast.ts (pirate names, unused here)
export const mastTiltAt = (_f: number): number => 0;
export const mastFallAt = (_f: number): number => 0;
export const sailTornAt = (_f: number): boolean => false;
export const chainShotAt = (_f: number): V3 | null => null;
export const roundShotAt = (_f: number): V3 | null => null;
export const barShotAt = (_f: number): V3 | null => null;
export const grapeBurstAt = (_f: number): { x: number; y: number; z: number; u: number } | null => null;
export const langrageAt = (_f: number): number => 0;
export const warshipBurstAt = (_f: number): number => 0;
export const whiteFlagAt = (_f: number): boolean => false;
export const capturedAt = (_f: number): boolean => false;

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
// TOMMY: POSITION CHANGES ONLY EXACTLY AT SHOT CUTS (lesson Video 88 v1).
// S1 hook: not visible. S2 path (1.0,2.6) -> S3/S4 two-shot (0.8,1.8) ->
// S5 cutaway (-4.6,3.2) -> S6 OFF-CAMERA (-3.5,1.5, behind the S6 camera:
//   the 3.2 m cross-section fills the narrow 9:16 frame; no ground spot at
//   the frame edge fits a 2.25 m presenter without cutting his head —
//   verified numerically, 8 Des 2026; S6 has no TOMMY dialogue, so he can
//   sit this shot out) -> S7 Vester (7.4,3.2) ->
// S8 Karnice (5.4,-2.8) -> S9/S10 two-shot + night watch (0.8,1.8) ->
// S11 same -> S12 golden boxer (1.2,1.5) -> S13 hut door (10.6,-9.0) ->
// S14 finale two-shot (0.8,1.8).
const TOMMY_X: [number, number][] = [
  [0, 0.8], [80, 0.8], [81, 1.0], [262, 1.0], [263, 0.8], [486, 0.8], [487, -4.6], [649, -4.6], [650, -3.5], [831, -3.5],
  [832, 7.4], [1004, 7.4], [1005, 5.4], [1142, 5.4], [1143, 0.8], [1522, 0.8], [1523, 1.2], [1639, 1.2], [1640, 10.6],
  [1843, 10.6], [1844, 0.8], [2081, 0.8],
];
const TOMMY_Z: [number, number][] = [
  [0, 1.8], [80, 1.8], [81, 2.6], [262, 2.6], [263, 1.8], [486, 1.8], [487, 3.2], [649, 3.2], [650, 1.5], [831, 1.5],
  [832, 3.2], [1004, 3.2], [1005, -2.8], [1142, -2.8], [1143, 1.8], [1522, 1.8], [1523, 1.5], [1639, 1.5], [1640, -9.0],
  [1843, -9.0], [1844, 1.8], [2081, 1.8],
];
export const tommyAt = (f: number): CharState => ({
  x: lerpKeys(TOMMY_X, f), y: 0, z: lerpKeys(TOMMY_Z, f), mode: "stand",
});
export const tommyVisible = (f: number): boolean => f >= 81;
// RAKA: S1 hook (0,1.0) holding the bell -> S2 path (-1.0,2.6) -> S3/S4
// two-shot (-0.8,1.8) -> S5 cutaway (-7.4,3.2) -> S6 Gutsmuth (-11.4,-4.6) ->
// S7 Vester ladder (6,2) climbing -> S8 Karnice (2.6,-2.8) -> S9/S10
// two-shot + night (-0.8,1.8) -> S11 same -> S12 golden hand bell (0,1.5) ->
// S13 hut door string (9.6,-8.6) -> S14 finale two-shot (-0.8,1.8).
const RAKA_X: [number, number][] = [
  [0, 0], [80, 0], [81, -1.0], [262, -1.0], [263, -0.8], [486, -0.8], [487, -7.4], [649, -7.4], [650, -11.4], [831, -11.4],
  [832, 6], [1004, 6], [1005, 3.8], [1142, 3.8], [1143, -0.8], [1522, -0.8], [1523, 0], [1639, 0], [1640, 9.6],
  [1843, 9.6], [1844, -0.8], [2081, -0.8],
];
const RAKA_Z: [number, number][] = [
  [0, 1.0], [80, 1.0], [81, 2.6], [262, 2.6], [263, 1.8], [486, 1.8], [487, 3.2], [649, 3.2], [650, -4.6], [831, -4.6],
  [832, 2], [1004, 2], [1005, -3.1], [1142, -3.1], [1143, 1.8], [1522, 1.8], [1523, 1.5], [1639, 1.5], [1640, -8.6],
  [1843, -8.6], [1844, 1.8], [2081, 1.8],
];
export const rakaAt = (f: number): CharState => ({
  x: lerpKeys(RAKA_X, f), y: f >= 832 && f < 1005 ? climbAt(f) : 0, z: lerpKeys(RAKA_Z, f), mode: "stand",
});
export const rakaVisible = (_f: number): boolean => true;
// SEXTON (gravedigger): night S9-S10 at the hero grave digging (0.3,-0.5),
// then S12 at the hut door (10.6,-9.6) answering the doorbell.
export const sextonAt = (f: number): CharState => {
  if (f >= 1640 && f < 1844) return { x: 10.6, y: 0, z: -9.6, mode: "stand" };
  return { x: 0.3, y: 0, z: -0.5, mode: "stand" };
};
export const sextonVisible = (f: number): boolean =>
  (f >= 1238 && f < 1523) || (f >= 1640 && f < 1844);
// GUTSMUTH: sitting in his coffin in the underground cross-section (S6 only).
export const gutsmuthAt = (_f: number): CharState => ({ x: -10, y: -1.6, z: -6, mode: "sit" });
export const gutsmuthVisible = (f: number): boolean => f >= 650 && f < 832;
// compat (world.ts/cast.ts import some earlier-video names)
export const rookAt = tommyAt; export const mollyAt = rakaAt; export const bartyAt = sextonAt;
export const rookVisible = tommyVisible; export const mollyVisible = rakaVisible; export const bartyVisible = sextonVisible;
export const bartyFallen = (_f: number): boolean => false;
export const jakeAt = tommyAt; export const lenaAt = rakaAt; export const feyAt = tommyAt; export const clarkAt = tommyAt; export const skinnerAt = sextonAt;
export const jakeVisible = tommyVisible; export const lenaVisible = rakaVisible; export const feyVisible = tommyVisible; export const clarkVisible = tommyVisible; export const skinnerVisible = sextonVisible;
export const siffreAt = (f: number): CharState => tommyAt(f);
export const timAt = (f: number): CharState => rakaAt(f);
export const siffreVisible = (f: number): boolean => tommyVisible(f);
export const timVisible = (f: number): boolean => rakaVisible(f);
export const nelsonAt = (f: number): CharState => tommyAt(f);
export const auditorAt = (f: number): CharState => rakaAt(f);
export const leoAt = (f: number): CharState => tommyAt(f);
export const alexAt = (f: number): CharState => rakaAt(f);
export const travelerAt = (f: number): CharState => tommyAt(f);
export const novaAt = (_f: number): CharState => ({ x: 0, y: 0, z: 0, mode: "stand" });
export const novaVisible = (_f: number): boolean => false;
export const repAt = (_f: number): CharState => ({ x: 0, y: 0, z: 0, mode: "stand" });
export const copyAt = (f: number): CharState => rakaAt(f);
export const walkerAt = (_i: number, _f: number): CharState => ({ x: 0, y: 0, z: 0, mode: "stand" });
export const walkerPhase = (_i: number, _f: number): number => 0;
export const pattAt = (f: number): CharState => rakaAt(f);
export const pattPhase = (_f: number): number => 0;
export const hammerK = (_f: number): number => 0;
export const STRIKE_FRAMES: number[] = [];
export const SMITH_X = 0; export const SMITH_Z = 3.4;
export const ANVIL_X = -1.2; export const ANVIL_Z = -0.8;
// mourners: 8 in black Victorian mourning dress, standing in two rows
// behind the hero grave (z -2..-5), whole, heads bowed slightly (S2, S9,
// S10, S13 finale they stand at the grave).
export const CROWD_N = 8;
export const crowdAt_pos = (i: number): [number, number] => {
  const P: [number, number][] = [
    [-3.5, -2.5], [-1.8, -2.8], [-0.2, -2.5], [1.6, -2.8], [3.2, -2.5], // front row (i 0-4)
    [-2.6, -4.6], [0.4, -4.8], [2.4, -4.6], // back row (i 5-7)
  ];
  return P[i % P.length];
};
/** mourner i: front row (i<5) or back row. */
export const crowdPirate = (i: number): boolean => i < 5;
export const crowdSide = (i: number): boolean => i >= 4 && i < 8;
export const crowdCard = (i: number): string => (i % 3 === 0 ? "MOURN" : i % 3 === 1 ? "BOW" : "STAND");

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night" | "silver";
export type Crowd = "hook" | "path" | "debate" | "cutaway" | "gutsmuth" | "vester" | "karnice" | "challenge" | "nightbell" | "dig" | "boxing" | "doorbell" | "finale";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 81, light: "day", crowd: "hook", tau: (t) => t },
  { id: 2, a: 81, b: 263, light: "day", crowd: "path", tau: (t) => t },
  { id: 3, a: 263, b: 383, light: "day", crowd: "debate", tau: (t) => t },
  { id: 4, a: 383, b: 487, light: "day", crowd: "debate", tau: (t) => t },
  { id: 5, a: 487, b: 650, light: "day", crowd: "cutaway", tau: (t) => t },
  { id: 6, a: 650, b: 832, light: "day", crowd: "gutsmuth", tau: (t) => t },
  { id: 7, a: 832, b: 1005, light: "day", crowd: "vester", tau: (t) => t },
  { id: 8, a: 1005, b: 1143, light: "day", crowd: "karnice", tau: (t) => t },
  { id: 9, a: 1143, b: 1238, light: "day", crowd: "challenge", tau: (t) => t },
  { id: 10, a: 1238, b: 1404, light: "night", crowd: "nightbell", tau: (t) => t },
  { id: 11, a: 1404, b: 1523, light: "night", crowd: "dig", tau: (t) => t },
  { id: 12, a: 1523, b: 1640, light: "golden", crowd: "boxing", tau: (t) => t },
  { id: 13, a: 1640, b: 1844, light: "golden", crowd: "doorbell", tau: (t) => t },
  { id: 14, a: 1844, b: TOTAL, light: "golden", crowd: "finale", tau: (t) => t },
];
/** HARD CUT semua (gaya referensi Ricks Clips): tanpa dissolve. */
export const XFADE: Record<number, number> = {};

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
/** light is per-FRAME (changes only on cuts): "day" S1-S9 (f0-1237);
 *  "night" S10-S11 (f1238-1522, bell rings, sexton digs by lantern);
 *  "golden" S12-S14 (f1523-2081, dusk). */
export const lightAt = (f: number): Light => (f < 1238 ? "day" : f < 1523 ? "night" : "golden");
export const layersAt = (f: number): { id: number; alpha: number }[] => [{ id: shotAt(f).id, alpha: 1 }];

// ---------------- angle plan (camera3d — GAYA KAMERA BARU full aktif) ----------------
export const BEATS: Beat[] = [
  { id: 1, kind: "hook" },
  { id: 2, kind: "establishing" },
  { id: 3, kind: "emosi" },
  { id: 4, kind: "emosi" },
  { id: 5, kind: "emosi" },
  { id: 6, kind: "emosi" },
  { id: 7, kind: "aksi" },
  { id: 8, kind: "klimaks" },
  { id: 9, kind: "emosi" },
  { id: 10, kind: "klimaks" },
  { id: 11, kind: "emosi" },
  { id: 12, kind: "aksi" },
  { id: 13, kind: "emosi" },
  { id: 14, kind: "penutup" },
];
export const ANGLE_PLAN_AUTO: AngleChoice[] = anglePlan(BEATS);
export const ANGLE_PLAN: { id: number; angle: string; move: string; note: string }[] = [
  { id: 1, angle: "low", move: "lowAngle", note: "hook — RAKA BIG (60-70%+) holding the brass bell up high, hero grave + bell pole + church tower behind" },
  { id: 2, angle: "medium 3/4", move: "pushIn3d (az -15)", note: "path — TOMMY + RAKA on the cemetery path, mourners in black behind, church + tower in the background" },
  { id: 3, angle: "medium two-shot", move: "pushIn3d (az 10)", note: "debate — RAKA states the fact (lip-sync, says Tommy), TOMMY listens skeptical" },
  { id: 4, angle: "medium two-shot", move: "pushIn3d (az -25)", note: "debate — TOMMY doubts (lip-sync, says Raka), RAKA listens" },
  { id: 5, angle: "cutaway", move: "pushIn3d (az -30)", note: "safety coffin OPEN — bell + breathing pipe + ladder inside, RAKA points, TOMMY beside him" },
  { id: 6, angle: "cross-section", move: "pushIn3d (az 35)", note: "Gutsmuth underground — earth block cut open, GUTSMUTH sitting in his coffin eating soup, pipe to the surface" },
  { id: 7, angle: "ladder", move: "pushIn3d (az -20)", note: "Vester — RAKA CLIMBS the ladder out of the coffin (y -0.6 -> 0.9), TOMMY watches" },
  { id: 8, angle: "Karnice", move: "pushIn3d (az 25)", note: "Karnice — glass ball + FLAG POPS UP (f1106) + bell rings, RAKA excited, TOMMY skeptical" },
  { id: 9, angle: "medium two-shot", move: "pushIn3d (az -10)", note: "challenge — TOMMY (lip-sync): did the bell ever ring for a living man? RAKA answers" },
  { id: 10, angle: "night wide", move: "pushIn3d (az -40)", note: "NIGHT — the bell RINGS (3D swing), SEXTON runs in with a lantern and DIGS at the hero grave" },
  { id: 11, angle: "night close", move: "pushIn3d (az 20)", note: "NIGHT — SEXTON opens the coffin, shakes his head: nobody alive (Luckily... Unluckily)" },
  { id: 12, angle: "golden CU", move: "pushIn3d (az 15)", note: "boxing — RAKA rings a hand bell, TOMMY SHADOW-BOXES (saved by the bell = boxing)" },
  { id: 13, angle: "golden hut door", move: "pushIn3d (az -60)", note: "doorbell analogy — the sexton's hut door; RAKA pulls the string, TOMMY at the door, SEXTON answers" },
  { id: 14, angle: "slow push-in CU", move: "pushIn3d (az -65)", note: "finale — RAKA + TOMMY at the hero grave, the bell SILENT, golden hour, CTA voice, no UI" },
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

// S1 hook — LOW ANGLE CU on RAKA (0,1.0) holding the brass bell up high.
// dist 2.3 m, fov 48 -> visible height ~2.05 m at the subject, RAKA (1.9 m)
// fills ~65-70% of frame height; hero grave + bell pole + church tower
// behind him, mourners at the frame edges.
const S1 = toCamFn(lowAngle([0, 0, 1.0], 2.3, 0.7, { azDeg: 15, lookY: 1.15, fov: 48, creep: 0.08 }), 0, 81);
// S2 — MEDIUM 3/4 from the south-west (az -15): TOMMY + RAKA on the path,
// mourners in black behind, church + tower in the background.
const S2 = toCamFn(pushIn3d([0, 0, 2.6], 6.4, 5.8, 4.9, { azDeg: -15, elevDeg: 6, lookY: 1.15, fov: 48 }), 81, 182);
// S3 — MEDIUM TWO-SHOT (az 10): RAKA states the fact (lip-sync), TOMMY
// listens skeptical; hero grave + bell pole behind them.
const S3 = toCamFn(pushIn3d([0, 0, 1.8], 5.6, 5.2, 3.2, { azDeg: 10, elevDeg: 5, lookY: 1.2, fov: 46 }), 263, 120);
// S4 — MEDIUM TWO-SHOT (az -25, the mirror of S3): TOMMY doubts (lip-sync),
// RAKA listens; same grave, different angle.
const S4 = toCamFn(pushIn3d([0, 0, 1.8], 5.6, 5.2, 3.2, { azDeg: -25, elevDeg: 5, lookY: 1.2, fov: 46 }), 383, 104);
// S5 — CUTAWAY on the open safety coffin at (-6,2): bell + breathing pipe +
// ladder visible inside; TOMMY + RAKA beside it, RAKA pointing.
// v2: target moved to the midpoint between RAKA (-7.4,3.2) and the coffin
// (-6,2) at dist 6.5 — v1 centred on the coffin and clipped RAKA's left half.
const S5 = toCamFn(pushIn3d([-6.7, 0, 2.6], 6.5, 5.8, 5.0, { azDeg: -30, elevDeg: 10, lookY: 0.6, fov: 48 }), 487, 163);
// S6 — CROSS-SECTION on Gutsmuth at (-10,-6): earth block cut open,
// GUTSMUTH sitting in his coffin eating soup, pipe to the surface.
// ROOT FIX RONDE 2 (8 Des 2026, terbukti still nyata):
// (1) Kamera ronde 1 TERLALU RENDAH (y ~0,46 m, elev 8°) — garis pandang
// ke Gutsmuth (y -1,6, di BAWAH tanah) harus menembus bidang rumput y=0,
// jadi yang terlihat hanya permukaan rumput. Kamera kini TINGGI + CURAM
// (elev 47°) supaya garis pandang melewati bibir selatan lubang.
// (2) Alas rumput 500x500 m (buildRandom.ts) MENUTUP lubang dari atas —
// interior tersegel dari kamera mana pun. Alas kini 4 ubin dengan LUBANG
// tepat di atas footprint lubang (x -11.6..-8.4, z -7..-5), dua lapis.
// (3) 2 palang hitam di still v2 ternyata REL PAGAR: sudut rel di
// fenceRun() 90 derajat salah (atan2(dx,dz)), rel pagar barat membentang
// timur-barat di z=-5 tepat di atas lubang. Sudah diperbaiki di akar.
// Cek numerik ronde 1 ("kepala di tengah frame") SALAH karena tidak
// pernah menguji OKLUSI oleh bidang tanah — angka tanpa still tidak sah.
// (4) Iterasi still r3: Gutsmuth ~30% frame, sup + pipa jelas di f700/
// f750 — tapi di f800 pipa keluar tepi atas karena push-in terlalu jauh.
// Perbaikan: push-in dipendekkan (4.4->4.15) + lookY -1.0->-0.85 supaya
// pipa tetap di frame sampai akhir shot.
const S6 = toCamFn(pushIn3d([-10, 0, -6], 4.4, 4.15, 5.0, { azDeg: 35, elevDeg: 47, lookY: -0.85, fov: 48 }), 650, 182);
// S7 — VESTER ladder at (6,2): RAKA climbs out of the coffin (y -0.6 ->
// 0.9); TOMMY watches. Camera south-west, looking north-east.
const S7 = toCamFn(pushIn3d([6, 0, 2], 5.2, 4.6, 5.0, { azDeg: -20, elevDeg: 8, lookY: 1.0, fov: 48 }), 832, 173);
// S8 — KARNICE set at (4,-4): glass ball + flag pops up at f1106 + bell
// rings; RAKA excited, TOMMY skeptical.
const S8 = toCamFn(pushIn3d([4.4, 0, -4], 6.0, 5.4, 4.5, { azDeg: 25, elevDeg: 8, lookY: 0.8, fov: 48 }), 1005, 138);
// S9 — MEDIUM TWO-SHOT (az -10): TOMMY challenges (lip-sync) — did the bell
// ever ring for a living man? RAKA answers (lip-sync).
const S9 = toCamFn(pushIn3d([0, 0, 1.8], 5.6, 5.2, 3.2, { azDeg: -10, elevDeg: 5, lookY: 1.2, fov: 46 }), 1143, 95);
// S10 — NIGHT WIDE on the hero grave (az -40): the bell RINGS (3D swing),
// the SEXTON runs in with a lantern and DIGS by lantern light.
const S10 = toCamFn(pushIn3d([0, 0, 0], 6.0, 5.2, 5.5, { azDeg: -40, elevDeg: 10, lookY: 0.8, fov: 50 }), 1238, 166);
// S11 — NIGHT CLOSE on the hero grave (az 20): SEXTON opens the coffin,
// shakes his head — nobody alive. Lantern glow on his face.
const S11 = toCamFn(pushIn3d([0, 0, 0], 5.4, 5.0, 4.0, { azDeg: 20, elevDeg: 6, lookY: 0.5, fov: 46 }), 1404, 119);
// S12 — GOLDEN CU: RAKA rings a hand bell, TOMMY SHADOW-BOXES (boxing
// analogy); warm dusk light, gravestones behind.
const S12 = toCamFn(pushIn3d([0.6, 0, 1.5], 5.0, 4.6, 3.8, { azDeg: 15, elevDeg: 5, lookY: 1.2, fov: 46 }), 1523, 117);
// S13 — GOLDEN HUT DOOR (az -55): the sexton's hut door at (12,-10); RAKA
// pulls the string, TOMMY at the door, SEXTON answers from inside.
// FIX RONDE 2 (8 Des 2026, cacat pra-ada v1/v2 — terbukti still f1830:
// kepala Raka terpotong tepi kanan, setengah wajah keluar frame karena
// push-in): kamera ditarik mundur (dist 5.0->4.4 jadi 5.5->4.9) + az
// -60->-55 supaya Raka utuh sampai akhir shot. Pintu tetap dominan.
const S13 = toCamFn(pushIn3d([11, 0, -10], 5.5, 4.9, 5.0, { azDeg: -55, elevDeg: 6, lookY: 1.2, fov: 48 }), 1640, 204);
// S14 — FINALE slow push-in CU to RAKA + TOMMY at the hero grave, camera on
// the grave->tower line (az -65): the two of them fill the frame, the bell
// SILENT on its pole behind, golden hour; fade out f2069-2081.
const S14 = toCamFn(pushIn3d([0, 0, 1.8], 5.0, 4.4, 4.1, { azDeg: -65, elevDeg: 3, lookY: 1.25, fov: 46 }), 1844, 237);

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1 }],
  2: [{ f: 81, s: S2 }],
  3: [{ f: 263, s: S3 }],
  4: [{ f: 383, s: S4 }],
  5: [{ f: 487, s: S5 }],
  6: [{ f: 650, s: S6 }],
  7: [{ f: 832, s: S7 }],
  8: [{ f: 1005, s: S8 }],
  9: [{ f: 1143, s: S9 }],
  10: [{ f: 1238, s: S10 }],
  11: [{ f: 1404, s: S11 }],
  12: [{ f: 1523, s: S12 }],
  13: [{ f: 1640, s: S13 }],
  14: [{ f: 1844, s: S14 }],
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
