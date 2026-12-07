// Timeline of Video 97 — "Levels of Pirate Cannonballs" (Ricks Clips #129, True Toon Tales).
// Our version of Ricks Clips "Levels of Pirate Cannonballs"
// (https://www.youtube.com/watch?v=lnYLIWP2l-I, 2026-10-19, 1:04).
// Beat + shot order + framing + pacing follow the Ricks pattern (hook mustahil
// -> masalah tokoh -> lima level eskalasi -> snap -> luckily-unluckily ->
// penjelasan analogi -> akibat sejarah -> callback + CTA); the script is
// ORIGINAL words, NOT a copy of the original narration. Facts (verified, see
// SCRIPT.md): round shot (solid iron, punches hulls); chain shot (two balls +
// chain, up to 1.8 m, shreds sails/rigging, close range); bar shot (two balls
// + iron bar, smashes masts); grape shot (bag of small balls, giant shotgun,
// sweeps decks); langrage (nails + scrap iron, cheap, used by pirates);
// pirates capture, not sink (a sunken prize pays nothing); Black Barty killed
// by grapeshot from a British warship in 1722.
// CAPTAIN ROOK + MOLLY + BLACK BARTY are FICTIONAL characters created for
// this script. Vertical 9:16, 720x1280, 30 fps, 2010 frames (67.01 s;
// mix-repo.wav 67.012 s, 278 display words, last word "share." ends f2010;
// fade f1998-2010).
// ONE ocean world (y=-2.6 sea, deck y=0) with THREE ships: the pirate galleon
// "ROOK'S REVENGE" at (0,0) + the merchant ship at (24,0,-6) + the British
// warship 1722 at (-24,0,3). Hard cuts between shots. NO visual end card —
// CTA is VOICE ONLY over the closing scene (S14), then a plain fade out.
// Shots timed to words.json (~/cartoon-shorts-10/pirate-cannonballs/voice-en/).
// Camera grammar = REFERENSI Ricks Clips (mostly statis + slow push-in + HARD CUT)
// INSIDE the new 3D camera style (Kondo 6 Des 2026 ~04:03 WIB — FULL AKTIF):
// 3 layers per shot (foreground + midground + background), >=5 angles, no two
// consecutive shots from the same angle, helpers from ./camera3d.ts (vendored
// copy of src/assets/camera/camera3d.ts — the composition is self-contained).
// DIALOG (Kondo 6 Des 2026 ~14:15 WIB — KARAKTER HARUS BERBICARA): MOLLY
// speaks (voice Aria) in seg 7 ("Captain! Their sails are down! They can't
// run — and they can't fight back!", f1089-1180). Lip-sync 4.2 Hz via talkAt;
// mouth closed otherwise. CAPTAIN ROOK has no dialog.
// 2.98D v2 (Kondo 6 Des 2026 ~16:30 WIB, DISETUJUI — standar karakter): every
// character draw is wrapped in apply298 v2 (toon.ts) and the pool key carries
// `|298`. TRICORN hat added to toon.ts for this video (ref tricorn-hat.jpg,
// MET DP834134 — 18th-century engraving: tricorn + long coat + breeches).
//
// WORLD LAYOUT (metres, y=0 deck, y=-2.6 sea; cameras mostly south (+z) or
// west (-x) looking north/east — never inside a hull or a mast):
// - PIRATE GALLEON (x -3.5..3.5, z -13..13): wooden hull along z, bow north
//   (z -13) + bowsprit, stern castle south (z +10..13), deck y=0; 3 masts
//   (z -8, 0, +8; heights 14/17/13 m), cream sails, Jolly Roger on the main
//   mast; 4 broadside cannons east (x +2.8) + 2 west; round-shot pyramid at
//   (2.5,-1); langrage bag at (2.5,-4); toolbox table at (0,5.5); lanterns.
// - MERCHANT SHIP (24,0,-6): hull along z (22 m long, 6 m beam), 3 masts,
//   plain cream sails, no pirate flag; main mast FALLS west into the sea in
//   S9 (mastFallAt) after cracking in S5 (mastTiltAt); main sail TORN from
//   S4 on (sailTornAt); white flag of surrender from S10 on.
// - BRITISH WARSHIP 1722 (-24,0,3): hull along z (24 m), 3 masts, Union Jack
//   (no text), broadside cannons east.
// - SEA: blue plane y=-2.6 + white foam at the hulls + flow lines; sky day
//   (S1-S11) / golden dusk (S12-S14); gulls over the sea (day only).
//
// 14 SHOT (14 narration segments = 14 shots, storyboard 1:1):
// S1 hook f0-135: LOW ANGLE CU — CAPTAIN ROOK BIG (60-70%+) on the pirate
//   deck, holding a CHAIN SHOT up high (two balls + chain read clearly);
//   red coat + black tricorn; main mast + sails + Jolly Roger behind; blue
//   sea + white foam. First subtitle word "One" at f0 (0.5 s = f15).
// S2 f135-282: MEDIUM 3/4 — ROOK + MOLLY at the east rail, ROOK raises the
//   spyglass toward the merchant ship (reads in the background, sails full);
//   pirate crew loads cannons behind (MANY, whole).
// S3 f282-421: MACRO — pyramid of ROUND SHOT on deck, cannon fires (muzzle
//   flash + smoke); HARD CUT at f330 to the merchant hull: the ball PUNCHES
//   through the oak planks (hole + wood splinters).
// S4 f421-580: MEDIUM TRACKING — CHAIN SHOT spins through the air between
//   the ships (two balls + chain stretched full); HARD CUT at f500 to the
//   merchant sail TORN open (cloth ripped, ropes hanging loose).
// S5 f580-731: MEDIUM 3/4 — BAR SHOT spins wider across the gap; the
//   merchant main mast CRACKS and leans (tilt 0.10 rad from here on).
// S6 f731-900: WIDE — merchant deck: GRAPE SHOT bursts from the muzzle like
//   a giant shotgun; merchant crew DUCKS behind crates and the rail (MANY,
//   whole, no blood); small balls pepper the deck.
// S7 f900-1089: MACRO — canvas bag of LANGRAGE opened on deck (nails, scrap
//   iron, broken metal visible); a crewman pours it into the muzzle; fired
//   point-blank; metal scraps fly.
// S8 f1089-1183: MEDIUM TWO-SHOT — MOLLY dialog (lip-sync 4.2 Hz) beside
//   ROOK, pointing at the crippled merchant (torn sail + leaning mast in
//   the background); ROOK nods, grim smile.
// S9 f1183-1290: HIGH WIDE — the merchant main mast BREAKS and FALLS into
//   the sea (big splash); the sail collapses; the merchant ship stops dead.
// S10 f1290-1421: MEDIUM TWO-SHOT — ROOK + MOLLY; in the background the
//   merchant flies a WHITE FLAG (surrender); her crew raises their hands.
// S11 f1421-1597: MEDIUM TABLE — five shot types in a ROW on the deck table
//   (round, chain, bar, grape, langrage) like tools in a toolbox; ROOK
//   points at each in turn; MOLLY nods beside him.
// S12 f1597-1762: MEDIUM WARSHIP (golden dusk) — the British warship fires
//   GRAPESHOT; HARD CUT at f1680 to BLACK BARTY standing defiant on the
//   pirate deck; the burst sweeps the deck — Barty is gone after f1700
//   (no blood); his pirate flag droops.
// S13 f1762-1886: CLOSE-UP — ROOK holds a ROUND SHOT in one hand and a
//   CHAIN SHOT in the other, looking at the camera; golden sea + the
//   captured merchant behind.
// S14 f1886-2010: SLOW PUSH-IN CU — ROOK from BEHIND (full back, head not
//   turned) at the east rail, looking at the captured merchant (now flying
//   the Jolly Roger); golden hour sea; CTA VOICE over this scene (no UI);
//   fade out f1998-2010.
//
// ANGLE PLAN (camera3d anglePlan):
// S1 low (lowAngle) | S2 medium 3/4 push-in | S3 macro + cutaway |
// S4 medium tracking | S5 medium 3/4 | S6 wide | S7 macro |
// S8 medium two-shot | S9 high wide | S10 medium two-shot |
// S11 medium table push-in | S12 medium warship | S13 close-up |
// S14 slow push-in CU.
// 10 distinct angles, no two consecutive the same.
//
// RIG CHECK: pirate galleon (hull + 3 masts + sails + rigging + Jolly Roger)
//   — BISA (buildPirateShips.ts, refs galleon-ship.jpg [illustration],
//   sails-rigging.jpg); cannon + wooden carriage — BISA (refs
//   cannon-carriage.jpg, hms-victory-cannon.jpg); chain shot (2 balls +
//   chain) — BISA (ref chain-shot.jpg, museum photo); bar shot — BISA (ref
//   bar-shot.jpg, Navy 1878 plate); grape shot — BISA (ref grapeshot.jpg);
//   round-shot pyramid — BISA (ref cannonballs-stack.jpg); tricorn + pirate
//   coat — BISA (ref tricorn-hat.jpg, 18th-c. engraving); sea (blue + foam
//   + flow lines) — BISA (ref ocean-waves.jpg); MOLLY dialog lip-sync —
//   BISA (talkAt 4.2 Hz, mouth "O" override); mast fall + splash — BISA
//   (mastFallAt rotates the 3D mast, splashFx card); white flag — BISA
//   (whiteFlagFx card); toolbox row — BISA (5 shot types 3D on the table);
//   CTA voice, no UI — BISA (no end card component anywhere in the tsx).
import {
  lowAngle, highAngle, pushIn3d, toCamFn,
  anglePlan,
} from "./camera3d";
import type { Beat, AngleChoice } from "./camera3d";

export const FPS = 30;
export const TOTAL = 2010; // 67.01 s; voice ends f2010 ("share."), fade f1998-2010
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
export const ROOK_HOME: [number, number] = [1.2, 3];    // CAPTAIN ROOK on the pirate deck (east side, near the cannons; x=1.2 NOT 0 — the main mast at x=0 pierced his tricorn in stills v1)
export const MOLLY_HOME: [number, number] = [1.6, 4.2]; // MOLLY, first mate, beside ROOK
export const BARTY_HOME: [number, number] = [-1, 6];    // BLACK BARTY (S12 only, pirate deck)
export const TABLE_POS: [number, number] = [-1.0, 4.0];  // toolbox table (S11) — WEST side (was (1.5,4.0): that put it on the S1 hook camera's axis and its shots covered ROOK's face)
export const CANNON_EAST: [number, number][] = [[2.8, -6], [2.8, -2], [2.8, 2], [2.8, 6]]; // broadside cannons (east)
export const CANNON_WEST: [number, number][] = [[-2.8, -4], [-2.8, 4]];
export const PYRAMID_POS: [number, number] = [2.5, -1]; // round-shot pyramid (S3 macro)
export const LANGRAGE_POS: [number, number] = [2.5, -4]; // langrage bag (S7 macro)
export const PIRATE_POS: [number, number] = [0, 0];     // pirate galleon centre
export const MERCHANT_POS: [number, number] = [24, -6]; // merchant ship centre
export const MERCHANT_MAST: [number, number] = [24, -6]; // merchant MAIN mast (same x/z as ship centre — main mast at local z 0)
export const WARSHIP_POS: [number, number] = [-24, 3];  // British warship 1722 centre
// compat names (world.ts/cast.ts import some earlier-video names)
export const CAMP: [number, number] = [0, 3];
export const CHAIR_POS: [number, number] = [0, 3];
export const TENT_POS: [number, number] = [0, -5];
export const CALENDAR_POS: [number, number] = [0, -7.9];
export const SURFACE: [number, number] = [0, 15.5];
export const TEXAS: [number, number] = [24, -6];
export const MOUTH: [number, number] = [0, 8];
export const JAKE_HOME: [number, number] = ROOK_HOME;
export const MACHINE_POS: [number, number] = [2.8, -2];
export const STOOL_POS: [number, number] = [0, 3];
export const FEY_HOME: [number, number] = [24, -6];
export const BELL_POS: [number, number] = [24, -6];
export const CLARK_HOME: [number, number] = [-24, 3];
export const MRI_POS: [number, number] = [-24, 3];
export const MONITOR_POS: [number, number] = [-24, 3];
export const SKINNER_HOME: [number, number] = [-1, 6];
export const SKINNER_BOX: [number, number] = [0, 5.5];
export const STRIP_POS: [number, number] = [12, -2];
export const SCALE_POS: [number, number] = TABLE_POS;
export const VAULT_POS: [number, number] = [2.5, -1];
export const LENA_POS: [number, number] = MOLLY_HOME;
export const SIFFRE_HOME: [number, number] = ROOK_HOME;
export const TIM_HOME: [number, number] = MOLLY_HOME;

// ---------------- story beats (frames at 30 fps, from words.json) ----------------
// Shot boundaries = segment starts (segments.json): each shot starts exactly
// when its narration segment starts; shot ends where the next segment starts.
export const HOOK_END = 135;   // seg 0 ends ("wood." ends f132)
export const ONE_W = 0;         // "One" — first word, f0 (subtitle < 0.5 s = f15)
export const WOOD_W = 132;      // "wood." ends f132 (seg 0)
export const MEET_W = 135;      // "Meet" — seg 1 starts
export const NOTHING_W = 279;   // "nothing." ends f279 (seg 1)
export const LEVEL1_W = 282;    // "Level" — seg 2 starts (round shot)
export const HULLS_W = 418;     // "hulls." ends f418 (seg 2)
export const LEVEL2_W = 421;    // "Level" — seg 3 starts (chain shot)
export const SCISSORS_W = 577;  // "scissors." ends f577 (seg 3)
export const LEVEL3_W = 580;    // "Level" — seg 4 starts (bar shot)
export const UP_W = 728;        // "up." ends f728 (seg 4)
export const LEVEL4_W = 731;    // "Level" — seg 5 starts (grape shot)
export const CLEAR_W = 897;     // "clear." ends f897 (seg 5)
export const LEVEL5_W = 900;    // "Level" — seg 6 starts (langrage)
export const DEADLY_W = 1086;   // "deadly." ends f1086 (seg 6)
export const MOLLY_W = 1089;    // "Captain!" — MOLLY dialog starts (seg 7, Aria)
export const BACK_W = 1180;     // "back!" ends f1180 (seg 7)
export const FIRES_W = 1183;    // "Rook" — seg 8 starts (snap)
export const WATER_W = 1287;    // "water." ends f1287 (seg 8)
export const LUCKILY_W = 1290;  // "Luckily," — seg 9 starts
export const NOW_W = 1418;      // "now." ends f1418 (seg 9)
export const THINK_W = 1421;    // "Think" — seg 10 starts (toolbox)
export const JOB_W = 1594;      // "job." ends f1594 (seg 10)
export const WORKED_W = 1597;   // "It" — seg 11 starts (Black Barty 1722)
export const WARSHIP_W = 1759;  // "warship." ends f1759 (seg 11)
export const DEADLIEST_W = 1762; // "So" — seg 12 starts (callback)
export const HAND_W = 1883;     // "hand." ends f1883 (seg 12)
export const NEXT_W = 1886;     // "Next" — seg 13 starts (finale + CTA voice)
export const SUBSCRIBE = 1974;  // "subscribe," (~65.8 s)
export const SHARE_LAST = 2010; // "share." — last word (67.01 s)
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
// legacy dialog names (cast.ts compat)
export const ONE_MORE_W = MOLLY_W; export const THE_ONE_W = BACK_W; export const LENA_W = MOLLY_W; export const WINNING_W = BACK_W;
export const HE_W = 0; export const STOPPED = WOOD_W; export const JAKE_W = MEET_W; export const ELEVEN_W = 0;
export const PLAYING_W = NOTHING_W; export const IN1895_W = LEVEL1_W; export const SEEMED_W = HULLS_W; export const DECIDES_W = LEVEL2_W;
export const THEATER_W = SCISSORS_W; export const RIGGED_W = LEVEL3_W; export const MILLION_W = UP_W; export const ALMOST_W = LEVEL4_W;
export const DIFF_W = CLEAR_W; export const IN2009_W = LEVEL5_W; export const KEPT_W = DEADLY_W; export const TRICK_W = FIRES_W;
export const FOREVER_W = WATER_W; export const WORST_W = LUCKILY_W; export const HIGH_W = NOW_W; export const LOSING_W = THINK_W;
export const COINS_W = JOB_W; export const KEEPS_W = WORKED_W; export const PLAYING2_W = WARSHIP_W;

// ---------------- animated world state ----------------
export const FLASHES: number[] = [300, 430, 590, 740, 950, 1620];
/** muzzle flash: 1 for 3 frames at each cannon firing (S3/S4/S5/S6/S7/S12). */
export const flashAt = (f: number): number => {
  for (const t of FLASHES) if (f >= t && f < t + 3) return 1;
  return 0;
};
export const flashU = flashAt;
export const fogAt = (_f: number): number => 0;
export const gateOpenAt = (_f: number): number => 0;
export const flagDropAt = (_f: number): number => 0;
export const emberAt = (_f: number): number => 0;
export const islandAt = (_i: number, _f: number): number => 0;
/** merchant main mast CRACK: leans 0.10 rad from S5 (bar shot) until it
 *  falls in S9. */
export const mastTiltAt = (f: number): number => {
  if (f < 580) return 0;
  if (f >= 1183) return 0; // the fall takes over in S9
  return 0.10 * smooth((f - 580) / 60);
};
/** merchant main mast FALL (S9): tips west (-x, into the sea between the
 *  ships) f1183-1250, stays down. Rotation about z: +1.35 rad. */
export const mastFallAt = (f: number): number => {
  if (f < 1183) return 0;
  return smooth((f - 1183) / 67);
};
/** merchant main sail TORN from S4 on (chain shot): the intact sail hides,
 *  the torn sail shows. */
export const sailTornAt = (f: number): boolean => f >= 421;
/** chain shot flight (S4, f421-500): pirate cannon (3,2,2) arcing to the
 *  merchant sail (23,8,-5). Null outside the flight. */
export const chainShotAt = (f: number): V3 | null => {
  if (f < 421 || f >= 500) return null;
  const u = (f - 421) / 79;
  return [3 + 20 * u, 2 + 7 * Math.sin(Math.PI * u), 2 - 7 * u];
};
/** round shot flight (S3, f300-340): pirate cannon (3,1.5,-1) to the
 *  merchant hull (22.5,0.5,-6). Null outside the flight. */
export const roundShotAt = (f: number): V3 | null => {
  if (f < 300 || f >= 340) return null;
  const u = (f - 300) / 40;
  return [3 + 19.5 * u, 1.5 - 1.0 * u, -1 - 5 * u];
};
/** bar shot flight (S5, f590-640): pirate cannon (3,2,2) to the merchant
 *  mast (24,8,-6). Null outside the flight. */
export const barShotAt = (f: number): V3 | null => {
  if (f < 590 || f >= 640) return null;
  const u = (f - 590) / 50;
  return [3 + 21 * u, 2 + 6.5 * Math.sin(Math.PI * u * 0.8), 2 - 8 * u];
};
/** grape burst (S6, f740-830): the scatter fan hangs mid-air between the
 *  ships, growing with u. Returns the burst centre + spread 0..1. */
export const grapeBurstAt = (f: number): { x: number; y: number; z: number; u: number } | null => {
  if (f < 740 || f >= 830) return null;
  const u = (f - 740) / 90;
  return { x: 3 + 20 * u, y: 1.5 + 0.8 * Math.sin(Math.PI * u), z: -2 - 2 * u, u };
};
/** langrage scatter (S7, f960-1040): metal scraps fly from the muzzle. */
export const langrageAt = (f: number): number => {
  if (f < 960 || f >= 1040) return 0;
  return smooth((f - 960) / 20) * (1 - smooth((f - 1000) / 40));
};
/** warship grapeshot burst (S12, f1620-1740): from the warship broadside
 *  toward the pirate deck; Barty is hit at f1690, the burst fades by f1740. */
export const warshipBurstAt = (f: number): number => {
  if (f < 1620 || f >= 1740) return 0;
  if (f < 1690) return smooth((f - 1620) / 20);
  return 1 - smooth((f - 1690) / 50);
};
/** white flag of surrender on the merchant mast (S10 onward). */
export const whiteFlagAt = (f: number): boolean => f >= 1290;
/** Jolly Roger on the captured merchant (S14 only). */
export const capturedAt = (f: number): boolean => f >= 1886;
/** lantern glow (the "fire" interface): warm lanterns burn all video. */
export const fireAt = (f: number): number => 0.85 + 0.15 * Math.sin(f * 0.05);
export const neonAt = fireAt;
/** lip-sync 4.2 Hz: 0 when nobody talks; 0..1 mouth-open amount while
 *  MOLLY speaks (seg 7, f1089-1180, Aria). */
export const talkAt = (f: number): number => {
  const talking = f >= MOLLY_W && f < BACK_W;
  if (!talking) return 0;
  return 0.35 + 0.65 * Math.abs(Math.sin(Math.PI * 4.2 * (f / FPS)));
};
export const mollyTalking = (f: number): boolean => f >= MOLLY_W && f < BACK_W;
export const jakeTalking = mollyTalking;
export const lenaTalking = mollyTalking;
/** plain fade-out (S14 tail f1998-2010, like Video 88/90/91/92). */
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
// ROOK: stands on the pirate deck. POSITION CHANGES ONLY EXACTLY AT SHOT
// CUTS (lesson Video 88 v1). S1 hook (0,3) -> S2 rail (0.5,2.5) -> S8/S10
// two-shot (0,3) -> S11 behind the table (0,6.8) -> S13 CU (0,3) -> S14 at
// the east rail facing the captured merchant (2.5,4).
const ROOK_X: [number, number][] = [
  [0, 1.2], [134, 1.2], [135, 1.2], [281, 1.2], [282, 1.2], [1088, 1.2], [1089, 1.2], [1420, 1.2], [1421, -1.0], [1596, -1.0], [1597, 1.2], [1761, 1.2], [1762, 1.2], [1885, 1.2], [1886, 2.5], [2010, 2.5],
];
const ROOK_Z: [number, number][] = [
  [0, 3], [134, 3], [135, 2.5], [281, 2.5], [282, 3], [1088, 3], [1089, 3], [1420, 3], [1421, 5.3], [1596, 5.3], [1597, 3], [1761, 3], [1762, 3], [1885, 3], [1886, 4], [2010, 4],
];
export const rookAt = (f: number): CharState => ({
  x: lerpKeys(ROOK_X, f), y: 0, z: lerpKeys(ROOK_Z, f), mode: "stand",
});
export const rookVisible = (f: number): boolean =>
  (f >= 0 && f < 282) || (f >= 1089 && f < 1183) || (f >= 1290 && f < 1597) || (f >= 1762 && f < 2010);
// MOLLY: only S2, S8, S10, S11 — always beside ROOK.
export const mollyAt = (f: number): CharState => {
  if (f >= 1421 && f < 1597) return { x: -0.3, y: 0, z: 5.1, mode: "stand" };
  return { x: 2.3, y: 0, z: 3.9, mode: "stand" };
};
export const mollyVisible = (f: number): boolean =>
  (f >= 135 && f < 282) || (f >= 1089 && f < 1183) || (f >= 1290 && f < 1421) || (f >= 1421 && f < 1597);
// BLACK BARTY: only S12b (f1680-1700) — standing defiant, then gone (hit).
export const bartyAt = (f: number): CharState => ({ x: -1, y: 0, z: 6, mode: "stand" });
export const bartyVisible = (f: number): boolean => f >= 1680 && f < 1762;
export const bartyFallen = (f: number): boolean => f >= 1692;
// compat (world.ts/cast.ts import some earlier-video names)
export const jakeAt = rookAt; export const lenaAt = mollyAt; export const feyAt = rookAt; export const clarkAt = rookAt; export const skinnerAt = bartyAt;
export const jakeVisible = rookVisible; export const lenaVisible = mollyVisible; export const feyVisible = rookVisible; export const clarkVisible = rookVisible; export const skinnerVisible = bartyVisible;
export const siffreAt = (f: number): CharState => rookAt(f);
export const timAt = (f: number): CharState => mollyAt(f);
export const siffreVisible = (f: number): boolean => rookVisible(f);
export const timVisible = (f: number): boolean => mollyVisible(f);
export const nelsonAt = (f: number): CharState => rookAt(f);
export const auditorAt = (f: number): CharState => mollyAt(f);
export const leoAt = (f: number): CharState => rookAt(f);
export const alexAt = (f: number): CharState => mollyAt(f);
export const travelerAt = (f: number): CharState => rookAt(f);
export const novaAt = (_f: number): CharState => ({ x: 0, y: 0, z: 0, mode: "stand" });
export const novaVisible = (_f: number): boolean => false;
export const repAt = (_f: number): CharState => ({ x: 0, y: 0, z: 0, mode: "stand" });
export const copyAt = (f: number): CharState => mollyAt(f);
export const walkerAt = (_i: number, _f: number): CharState => ({ x: 0, y: 0, z: 0, mode: "stand" });
export const walkerPhase = (_i: number, _f: number): number => 0;
export const pattAt = (f: number): CharState => mollyAt(f);
export const pattPhase = (_f: number): number => 0;
export const hammerK = (_f: number): number => 0;
export const STRIKE_FRAMES: number[] = [];
export const SMITH_X = 0; export const SMITH_Z = 3.4;
export const ANVIL_X = -1.2; export const ANVIL_Z = -0.8;
// crew: 6 PIRATE crew on the pirate deck (loading cannons, cheering) +
// 6 MERCHANT crew on the merchant deck (ducking in S6, surrendering in S10).
// All whole, all doing something (loading, ducking, raising hands).
export const CROWD_N = 12;
export const crowdAt_pos = (i: number): [number, number] => {
  const P: [number, number][] = [
    [2.5, -4], [2.5, 0], [2.5, 6], [-2, -6], [-2, 2], [1, -10], // pirate crew (i 0-5)
    [22.5, -6], [25.5, -6], [22.5, -3], [25.5, -3], [22.5, -5], [25.5, -5], // merchant crew (i 6-11)
  ];
  return P[i % P.length];
};
/** crew member i: pirate (i<6) or merchant (i>=6). */
export const crowdPirate = (i: number): boolean => i < 6;
export const crowdSide = (i: number): boolean => i >= 4 && i < 8;
export const crowdCard = (i: number): string => (i % 3 === 0 ? "LOAD" : i % 3 === 1 ? "DUCK" : "CHEER");

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night" | "silver";
export type Crowd = "hook" | "hunt" | "round" | "chain" | "bar" | "grape" | "langrage" | "dialog" | "snap" | "surrender" | "toolbox" | "barty" | "callback" | "finale";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 135, light: "day", crowd: "hook", tau: (t) => t },
  { id: 2, a: 135, b: 282, light: "day", crowd: "hunt", tau: (t) => t },
  { id: 3, a: 282, b: 421, light: "day", crowd: "round", tau: (t) => t },
  { id: 4, a: 421, b: 580, light: "day", crowd: "chain", tau: (t) => t },
  { id: 5, a: 580, b: 731, light: "day", crowd: "bar", tau: (t) => t },
  { id: 6, a: 731, b: 900, light: "day", crowd: "grape", tau: (t) => t },
  { id: 7, a: 900, b: 1089, light: "day", crowd: "langrage", tau: (t) => t },
  { id: 8, a: 1089, b: 1183, light: "day", crowd: "dialog", tau: (t) => t },
  { id: 9, a: 1183, b: 1290, light: "day", crowd: "snap", tau: (t) => t },
  { id: 10, a: 1290, b: 1421, light: "day", crowd: "surrender", tau: (t) => t },
  { id: 11, a: 1421, b: 1597, light: "day", crowd: "toolbox", tau: (t) => t },
  { id: 12, a: 1597, b: 1762, light: "golden", crowd: "barty", tau: (t) => t },
  { id: 13, a: 1762, b: 1886, light: "golden", crowd: "callback", tau: (t) => t },
  { id: 14, a: 1886, b: TOTAL, light: "golden", crowd: "finale", tau: (t) => t },
];
/** HARD CUT semua (gaya referensi Ricks Clips): tanpa dissolve. */
export const XFADE: Record<number, number> = {};

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
/** light is per-FRAME (changes only on cuts): "day" for the hunt + levels
 *  (S1-S11, bright sea); "golden" for the 1722 flashback + callback +
 *  finale (S12-S14, sunset). */
export const lightAt = (f: number): Light => (f < 1597 ? "day" : "golden");
export const layersAt = (f: number): { id: number; alpha: number }[] => [{ id: shotAt(f).id, alpha: 1 }];

// ---------------- angle plan (camera3d — GAYA KAMERA BARU full aktif) ----------------
export const BEATS: Beat[] = [
  { id: 1, kind: "hook" },
  { id: 2, kind: "establishing" },
  { id: 3, kind: "emosi" },
  { id: 4, kind: "aksi" },
  { id: 5, kind: "aksi" },
  { id: 6, kind: "klimaks" },
  { id: 7, kind: "emosi" },
  { id: 8, kind: "emosi" },
  { id: 9, kind: "klimaks" },
  { id: 10, kind: "emosi" },
  { id: 11, kind: "emosi" },
  { id: 12, kind: "klimaks" },
  { id: 13, kind: "emosi" },
  { id: 14, kind: "penutup" },
];
export const ANGLE_PLAN_AUTO: AngleChoice[] = anglePlan(BEATS);
export const ANGLE_PLAN: { id: number; angle: string; move: string; note: string }[] = [
  { id: 1, angle: "low", move: "lowAngle", note: "hook — ROOK BIG (60-70%+) holding the chain shot high, tricorn + red coat, mast + sails + Jolly Roger behind" },
  { id: 2, angle: "medium 3/4", move: "pushIn3d (az -25)", note: "hunt — ROOK + MOLLY at the east rail, spyglass up, merchant ship in the background, crew loading cannons" },
  { id: 3, angle: "macro + cutaway", move: "pushIn3d, cut to hull", note: "round shot — macro pyramid -> cannon fires -> hull punched through (hole + splinters)" },
  { id: 4, angle: "medium tracking", move: "pushIn3d on chainShotAt, cut to sail", note: "chain shot — spinning flight between the ships -> merchant sail torn open" },
  { id: 5, angle: "medium 3/4", move: "pushIn3d (az -90)", note: "bar shot — spins wider, merchant main mast cracks and leans" },
  { id: 6, angle: "wide", move: "pushIn3d (az -90)", note: "grape shot — wide merchant deck, burst like a shotgun, crew ducks behind crates" },
  { id: 7, angle: "macro", move: "pushIn3d", note: "langrage — macro canvas bag opened (nails + scrap), poured into the muzzle, fired point-blank" },
  { id: 8, angle: "medium two-shot", move: "pushIn3d (az -10)", note: "dialog MOLLY (lip-sync) — pointing at the crippled merchant, ROOK nods" },
  { id: 9, angle: "high wide", move: "highAngle", note: "snap — merchant main mast breaks and falls into the sea, big splash, ship stops dead" },
  { id: 10, angle: "medium two-shot", move: "pushIn3d (az 10), cut to flag", note: "surrender — two-shot, then HARD CUT to the white flag on the merchant fore mast" },
  { id: 11, angle: "medium table push-in", move: "pushIn3d (az 180)", note: "toolbox — five shot types in a row on the deck table, ROOK points at each (camera NORTH, looking south — the south camera sat inside the stern castle, v2)" },
  { id: 12, angle: "medium warship", move: "pushIn3d (az 90), cut to Barty", note: "Black Barty 1722 — warship fires grapeshot, cut to Barty defiant, then gone" },
  { id: 13, angle: "close-up", move: "pushIn3d (az 15)", note: "callback — ROOK holds round shot + chain shot, looking at the camera" },
  { id: 14, angle: "slow push-in CU", move: "pushIn3d (az -90)", note: "finale — ROOK from behind (full back) at the east rail, captured merchant flying the Jolly Roger, CTA voice, no UI" },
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

// S1 hook — LOW ANGLE CU on ROOK (0,3) holding the chain shot up high.
// dist 2.3 m, fov 48 -> visible height ~2.05 m at the subject, ROOK (1.9 m
// with tricorn) fills ~65-70% of frame height; main mast + sails + Jolly
// Roger behind him, blue sea + foam at the frame edges.
// az 15 (lesson Video 92: az 30 puts props across the character; az 0 hides
// the held object behind the torso).
const S1 = toCamFn(lowAngle([1.2, 0, 3], 2.3, 0.7, { azDeg: 15, lookY: 1.15, fov: 48, creep: 0.08 }), 0, 135);
// S2 — MEDIUM 3/4 from the south-west (az -15): ROOK + MOLLY at the east
// rail, spyglass up, pointing east; pirate crew loads cannons behind.
// STRICT LESSON (brute v1): the merchant ship (24 m east) CANNOT share a
// 9:16 frame with a medium ROOK — horizontal half-FOV is only ~15°, so at
// 5 m the pair already spans the frame. The merchant is revealed in the S3
// cutaway instead; the hunt reads through the spyglass + the eastward point.
// STRICT v2: MOLLY stands CLOSE beside ROOK (1.3,3.9 — was 1.6,4.2) or her
// head clips the right edge in the two-shots (S2/S8/S10/S11).
const S2 = toCamFn(pushIn3d([1.75, 0, 3.45], 5.2, 4.6, 4.9, { azDeg: -15, elevDeg: 6, lookY: 1.15, fov: 48 }), 135, 147);
// S3 — MACRO on the round-shot pyramid (dist 1.7, fov 44), then HARD CUT at
// f330 to the merchant hull cutaway (camera west of the merchant, looking
// east at the hull: az -90, dist 10).
const S3a = toCamFn(pushIn3d([2.5, 0, -1], 1.7, 1.5, 1.6, { azDeg: 0, elevDeg: 5, lookY: 0.3, fov: 44 }), 282, 48);
const S3b = toCamFn(pushIn3d([24, 0, -6], 10, 9, 3.0, { azDeg: -90, elevDeg: 3, lookY: 0.5, fov: 46 }), 330, 91);
// S4 — MEDIUM TRACKING on the flying chain shot (target fn chainShotAt),
// then HARD CUT at f500 to the torn merchant sail (camera west of the
// merchant, looking up at the main sail).
const S4a = toCamFn(pushIn3d((t: number) => chainShotAt(Math.round(421 + t * 30.4)) ?? [13, 5, -1.5], 6.0, 5.0, 2.6, { azDeg: 90, elevDeg: 5, lookY: 0, fov: 48 }), 421, 79);
const S4b = toCamFn(pushIn3d([24, 0, -6], 8, 7, 2.7, { azDeg: -90, elevDeg: 12, lookY: 7, fov: 48 }), 500, 80);
// S5 — MEDIUM 3/4 on the merchant main mast (camera west, looking east):
// the bar shot spins across and ARRIVES at the mast at f640 (it flies
// through the camera's old position mid-flight, so it enters from
// off-screen — classic; the mast cracks and leans).
const S5 = toCamFn(pushIn3d([24, 0, -6], 9, 8, 5.0, { azDeg: -90, elevDeg: 8, lookY: 8, fov: 48 }), 580, 151);
// S6 — WIDE merchant deck (camera west, looking east, elev 12): the grape
// burst sweeps the deck; the merchant crew ducks behind crates and the rail.
const S6 = toCamFn(pushIn3d([24, 0, -3], 15, 13, 5.6, { azDeg: -90, elevDeg: 16, lookY: 1.2, fov: 52 }), 731, 169);
// S7 — MACRO on the langrage bag (dist 1.8, fov 44): nails + scrap iron in
// the open canvas bag, poured into the muzzle, fired point-blank.
const S7 = toCamFn(pushIn3d([2.5, 0, -4], 1.8, 1.6, 2.0, { azDeg: 0, elevDeg: 8, lookY: 0.4, fov: 44 }), 900, 189);
// S8 — MEDIUM TWO-SHOT: ROOK + MOLLY at (0,3)/(1.6,4.2); MOLLY dialog
// (lip-sync on her face); the crippled merchant in the background (east).
const S8 = toCamFn(pushIn3d([1.75, 0, 3.45], 5.2, 4.6, 3.2, { azDeg: -10, elevDeg: 5, lookY: 1.2, fov: 46 }), 1089, 94);
// S9 — HIGH WIDE over the merchant ship (camera west, height 18): the main
// mast breaks and falls west into the sea (big splash); the pirate bow
// reads at the west edge of the frame.
const S9 = toCamFn(highAngle([24, 0, -6], 40, 18, { azDeg: -90, lookY: 0, fov: 55, creep: 0.03 }), 1183, 107);
// S10 — MEDIUM TWO-SHOT (az 10, the mirror of S8 — not consecutive, so the
// angle change still reads): ROOK + MOLLY; then HARD CUT at f1360 to the
// white-flag cutaway on the merchant fore mast (camera west of the merchant).
const S10a = toCamFn(pushIn3d([1.75, 0, 3.45], 5.2, 4.6, 2.3, { azDeg: 10, elevDeg: 5, lookY: 1.2, fov: 46 }), 1290, 70);
const S10b = toCamFn(pushIn3d([24, 0, -11], 10, 9, 2.0, { azDeg: -90, elevDeg: 8, lookY: 10, fov: 46 }), 1360, 61);
// S11 — MEDIUM TABLE push-in: the five shot types in a row on the deck
// table at (1.5,4.0); ROOK behind it pointing, MOLLY beside him.
// v2 FIXES (verify f1500 + stills v5): v1's camera (az -10, dist 6.4) sat
// INSIDE the stern castle (z 10..13) — its north wall filled the frame.
// The az-180 flip ALSO failed (the main mast, 1.45 m ahead, blocked the
// frame). Real fix: the TABLE moved east off the mast line ((0,5.5)->
// (1.5,4.0)) and the camera shoots from the south at short dist (4.2->3.6,
// z 7.8-8.3 — north of the stern castle wall at z=10).
const S11 = toCamFn(pushIn3d([-1.0, 0, 4.3], 5.6, 5.0, 5.9, { azDeg: -10, elevDeg: 12, lookY: 0.8, fov: 48 }), 1421, 176);
// S12 — MEDIUM WARSHIP (golden): the British warship broadside fires
// grapeshot; HARD CUT at f1680 to BARTY standing defiant on the pirate
// deck (dist 4, az 0); the burst sweeps the deck and he is gone after f1700.
const S12a = toCamFn(pushIn3d([-24, 0, 3], 12, 11, 2.8, { azDeg: 90, elevDeg: 5, lookY: 1.5, fov: 50 }), 1597, 83);
const S12b = toCamFn(pushIn3d([-1, 0, 6], 4.0, 3.6, 2.7, { azDeg: 0, elevDeg: 5, lookY: 1.2, fov: 46 }), 1680, 82);
// S13 — CLOSE-UP: ROOK holds a ROUND SHOT in one hand and a CHAIN SHOT in
// the other, looking at the camera; golden sea + captured merchant behind.
const S13 = toCamFn(pushIn3d([1.2, 0, 3], 2.8, 2.4, 4.1, { azDeg: 15, elevDeg: 3, lookY: 1.2, fov: 46 }), 1762, 124);
// S14 — FINALE slow push-in CU to ROOK from BEHIND (2.5,4), camera on the
// ROOK->merchant line (az -65): his back + tricorn fill the frame, the
// captured merchant (now flying the Jolly Roger) on-axis beyond him; fade
// out f1998-2010.
const S14 = toCamFn(pushIn3d([2.5, 0, 4], 3.4, 2.7, 4.1, { azDeg: -65, elevDeg: 3, lookY: 1.25, fov: 46 }), 1886, 124);

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1 }],
  2: [{ f: 135, s: S2 }],
  3: [{ f: 282, s: S3a }, { f: 330, cut: true, s: S3b }],
  4: [{ f: 421, s: S4a }, { f: 500, cut: true, s: S4b }],
  5: [{ f: 580, s: S5 }],
  6: [{ f: 731, s: S6 }],
  7: [{ f: 900, s: S7 }],
  8: [{ f: 1089, s: S8 }],
  9: [{ f: 1183, s: S9 }],
  10: [{ f: 1290, s: S10a }, { f: 1360, cut: true, s: S10b }],
  11: [{ f: 1421, s: S11 }],
  12: [{ f: 1597, s: S12a }, { f: 1680, cut: true, s: S12b }],
  13: [{ f: 1762, s: S13 }],
  14: [{ f: 1886, s: S14 }],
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
