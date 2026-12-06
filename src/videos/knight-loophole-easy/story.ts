// Timeline of Video 96 — "This Knight Found the Ultimate Loophole" (Ricks Clips #128, True Toon Tales).
// Our version of Ricks Clips "This Knight Found the Ultimate Loophole"
// (https://www.youtube.com/watch?v=jpFJ8Z_F-qU, 2026-10-18, 0:41, Cerita).
// Beat + shot order + framing + pacing follow the Ricks pattern (hook mustahil
// -> masalah tokoh -> aturan tersembunyi -> celah ditemukan -> twist ->
// punchline). The script is ORIGINAL words, NOT a copy of the original
// narration. Facts (verified, see SCRIPT.md): Tiptoft ordinances 1466 (body 1,
// helm 2, unhorse / coronel-coronel 3; saddle -1; tilt -2/-3; horse/back =
// prize lost); Westminster Tournament 12-13 Feb 1511 (Henry VIII, birth of
// Prince Henry, four challengers incl. the king as "Cueur Loyal", the Roll ~60
// feet at the College of Arms, prince died 22 Feb 1511 aged 52 days); jousting
// lance ~2.4-3 m ash/cypress, HOLLOW so it shatters, coronel tip, usual ration
// 3 lances; the documented cheat — knights made lances fragile / pre-scored so
// the slightest knock broke them and still scored, and screwed their armour to
// the saddle so they could not be unhorsed.
// SIR ALDRED + SQUIRE TOM + HERALD + THE CHAMPION + the 3 JUDGES are FICTIONAL
// characters created for this script — the cheating method is documented, the
// people are dramatization. Their numbers ("a hundred pieces", "three lances")
// are dramatization, not data.
// Vertical 9:16, 720x1280, 30 fps, 2096 frames (69.88 s; mix-repo.wav 69.881 s,
// 301 words, last word "share." ends f2096; fade f2084-2096).
// ONE tiltyard at Westminster (S1-S2, S3-S4, S7-S11, S13-S14) + workshop bench
// at the field edge (S5-S6) + mini goalpost pitch (S12, analogy). Hard cuts
// between shots. NO visual end card — CTA is VOICE ONLY over the closing
// scene (S14), then a plain fade out.
// Shots timed to words.json (~/cartoon-shorts-10/knight-loophole/voice-en/).
// Camera grammar = REFERENSI Ricks Clips (mostly statis + slow push-in + HARD CUT)
// INSIDE the new 3D camera style (Kondo 6 Des 2026 ~04:03 WIB — FULL AKTIF):
// 3 layers per shot (foreground + midground + background), >=5 angles, no two
// consecutive shots from the same angle, helpers from ./camera3d.ts (vendored
// copy of src/assets/camera/camera3d.ts — the composition is self-contained).
// DIALOG (Kondo 6 Des 2026 ~14:15 WIB — KARAKTER HARUS BERBICARA): ALDRED speaks
// (voice Magnus) in seg 5 ("Squire. Saw it thinner. Score it here, and here.
// Make it break if a butterfly lands on it.", f753-862); HERALD speaks (voice
// Briggs) in seg 8 ("Three lances broken! Three points! Sir Aldred takes the
// prize!", f1224-1309). Lip-sync 4.2 Hz while either of them talks (talkAt);
// mouth closed otherwise.
// 2.98D v2 (Kondo 6 Des 2026 ~16:30 WIB, DISETUJUI — standar karakter): every
// character draw is wrapped in apply298 v2 (toon.ts, copied unchanged from
// Video 91/92 — top-light 0.62 + head-ball + torso trio + terminator + core
// shadow 0.40 + reflected 0.32 + crisp rim 0.85 + AO 0.20-0.22) and the pool
// key carries `|298`.
//
// WORLD LAYOUT (metres, y=0 ground, cameras mostly south (+z) looking north (-z)):
// - TILTYARD (x -16..16, z -8..12): grass field + dirt lists; the TILT barrier
//   runs EAST-WEST along z=0 (x -14..14, wooden fence ~1.2 m); ALDRED rides the
//   SOUTH side (z=+1.5) heading EAST (+x); the CHAMPION rides the NORTH side
//   (z=-1.5) heading WEST (-x); they meet at x=0. Herald podium + scoreboard
//   table at (0,-6); queen pavilion at (0,-10) in the north stands; stands
//   north (z -9..-12) + south (z 8..11); castle backdrop far north (0,-28);
//   tents + flags along the field edges; trees + rocks around the field.
// - WORKSHOP BENCH (x 12..16, z 4..7): wood bench + saw + spare lances —
//   SQUIRE saws ALDRED's lance here (S5-S6).
// - GOALPOST PITCH (S12, x -20..-12, z 10..18): small green pitch with a white
//   mini goal — the analogy shot (the ONLY shot outside the tiltyard).
// - HORSES: ALDRED's brown horse + the CHAMPION's black horse (horseGroup,
//   adapted from burglar-furniture-easy/build.ts — barrel body + thick 45°
//   neck + long head + 2-segment legs + saddle + stirrups + caparison).
//   Riders sit IN the saddle: Actor yOff 0.95 (butt on the saddle ~1.45 m,
//   feet at the stirrups ~1.02 m); the horse body occludes the rider's lower
//   legs from the side. Gallop = leg pivots swing + body bob (world.ts,
//   canter period 15 f).
// - ALDRED rides facing EAST along the tilt (back to the south cameras when
//   he passes; his HEAD turns 3/4 to the camera in the hook S1 so the helm +
//   eye slit read — the Video 92 reconciliation: body faces the action, head
//   turns where a face is needed). In non-dialog mounted shots: full back.
//   On foot (S5/S6 workshop, S13) he stands / walks facing the bench.
//
// 14 SHOT (14 narration segments = 14 shots, storyboard 1:1):
// S1 hook f0-80: LOW ANGLE CU — ALDRED BIG (60-70%+) on his brown horse,
//   lance couched toward the camera, frog-mouth helm + red-gold tabard;
//   tilt barrier + stands behind. First subtitle word "This" at f0 (0.5 s = f15).
// S2 f83-276: WIDE — Westminster tiltyard: ALDRED vs CHAMPION closer in
//   (x ∓7 — a 9:16 frame cannot hold both ends of a 28 m tilt at readable
//   size); stands FULL of spectators (MANY, whole); queen pavilion +
//   flags; Westminster castle behind.
// S3 f279-413: MEDIUM 3/4 — ALDRED charges; his lance BOUNCES off the
//   CHAMPION's shield (whole lance, bent back); ALDRED bows his head; SQUIRE
//   watches from the edge.
// S4 f416-626: MEDIUM — HERALD at the podium with the score cheque (scroll) +
//   the 3-line scoreboard; 3 broken lance examples on the table (1 body /
//   2 helm / 3 unhorse, as OBJECTS, no on-screen text).
// S5 f629-750: CLOSE-UP — ALDRED stares at his lance (eye slit); the ash shaft
//   in his hand; SQUIRE beside him with a saw; workshop bench.
// S6 f753-862: MEDIUM TWO-SHOT — ALDRED dialog (lip-sync 4.2 Hz, visor UP so
//   the talking mouth reads): "Squire. Saw it thinner…" — SQUIRE saws the
//   lance (sawdust flying); the lance is scored halfway through at two points.
// S7 f865-1037: WIDE TRACKING — pass one: both horses gallop (camera
//   trackingSide speed 2.1 m/s = the riders' 12 m / 5.73 s, NOT 6.5 —
//   the camera must stay WITH the riders); ALDRED's lance
//   barely touches the CHAMPION's shield — SHATTERS into splinters (burst +
//   wood dust); HERALD gapes at the podium.
// S8 f1040-1221: MEDIUM — pass two: ALDRED's lance taps the CHAMPION's helm —
//   EXPLODES like a firework (splinters + spark); the crowd roars (MANY,
//   whole); ALDRED raises the broken shaft.
// S9 f1224-1309: CLOSE-UP — HERALD dialog (lip-sync 4.2 Hz): "Three lances
//   broken!…" — scroll in hand, arm raised; ALDRED ON FOOT behind him raises
//   his arm (QA stills v1: mounted, his horse hid the herald completely).
// S10 f1312-1469: MEDIUM — 3 JUDGES pick up the lance splinters from the
//   ground; ALDRED bows his head; HERALD looks suspicious; the crowd hushes.
// S11 f1472-1628: CLOSE-UP — a judge's hand holds up a splinter: the SAW CUT
//   halfway through + the HOLLOW inside the shaft. Pure close-up (no ALDRED —
//   QA stills v1: he stood behind the card, invisible; the bow is in S10/S13).
// S12 f1631-1781: MEDIUM — goalpost analogy: a mini football pitch — the goal
//   is MOVED closer to the kicker (moving the goalposts as OBJECTS, no text);
//   a kid kicks the ball in; ALDRED small beside the goal.
// S13 f1784-1930: MEDIUM — the jewel (prize) is taken from ALDRED's hand; the
//   inspection table — judges knock each lance (tok-tok, solid sound);
//   ALDRED walks away, head bowed.
// S14 f1933-2096: SLOW PUSH-IN CU — ALDRED from BEHIND (full back, head not
//   turned), golden tiltyard behind; CTA VOICE over this scene (no UI);
//   fade out f2084-2096.
//
// ANGLE PLAN (camera3d anglePlan):
// S1 low (lowAngle) | S2 wide push-in | S3 medium 3/4 | S4 medium |
// S5 close-up | S6 medium two-shot | S7 side tracking | S8 medium |
// S9 close-up | S10 medium | S11 close-up | S12 medium | S13 medium |
// S14 slow push-in CU.
// 9 distinct angles, no two consecutive the same.
//
// RIG CHECK: frog-mouth helm (steel bucket + forward beak + eye slit) — BISA
// (toon.ts "frogmouth" hat branch, refs frogmouth-helm.jpg); lance (ash shaft
// + coronel + vamplate) — BISA (3D in buildRandom.ts + lanceFx card, ref
// lance.jpg); horse + rider in saddle — BISA (horseGroup adapted from
// burglar-furniture-easy + rider Actor yOff 0.95, stirrups at 1.02 m);
// lance shatter burst — BISA (splinterFx cards + stub lance after breakAt);
// scoreboard 3 lines — BISA (scoreFx card + 3 broken-lance 3D examples);
// saw cut + hollow shaft — BISA (splinterFx close-up, S11); goalpost moved —
// BISA (goalFx + goal 3D in buildRandom.ts); ALDRED dialog lip-sync — BISA
// (talkAt 4.2 Hz, visor UP so the mouth reads); HERALD dialog — BISA (talkAt).
import {
  lowAngle, highAngle, pushIn3d, trackingSide, ots, toCamFn,
  anglePlan,
} from "./camera3d";
import type { Beat, AngleChoice } from "./camera3d";

export const FPS = 30;
export const TOTAL = 2096; // 69.88 s; voice ends f2096 ("share."), fade f2084-2096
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
export const ALDRED_HOME: [number, number] = [0, 1.5];
export const CHAMP_HOME: [number, number] = [0, -1.5];
export const HERALD_HOME: [number, number] = [0, -6];
export const SCORE_POS: [number, number] = [0, -6];
export const QUEEN_HOME: [number, number] = [0, -10];
export const WORKSHOP_POS: [number, number] = [12, 5];
export const SQUIRE_HOME: [number, number] = [13.2, 5];
export const JUDGE_POS: [number, number] = [2, 3];
export const GOAL_POS: [number, number] = [-16, 14];
export const CASTLE_POS: [number, number] = [0, -28];
export const TILT_X0 = -14; export const TILT_X1 = 14;
// compat names (world.ts/cast.ts import some earlier-video names)
export const CAMP: [number, number] = [0, -3];
export const TABLE_POS: [number, number] = SCORE_POS;
export const CHAIR_POS: [number, number] = [12, 5];
export const TENT_POS: [number, number] = [0, -5];
export const CALENDAR_POS: [number, number] = [0, -7.9];
export const SURFACE: [number, number] = [0, 15.5];
export const TEXAS: [number, number] = [12, 5];
export const MOUTH: [number, number] = [0, 8];
export const SIFFRE_HOME: [number, number] = ALDRED_HOME;
export const TIM_HOME: [number, number] = HERALD_HOME;
export const JAKE_HOME: [number, number] = ALDRED_HOME;
export const MACHINE_POS: [number, number] = SCORE_POS;
export const STOOL_POS: [number, number] = WORKSHOP_POS;
export const FEY_HOME: [number, number] = SQUIRE_HOME;
export const BELL_POS: [number, number] = SCORE_POS;
export const CLARK_HOME: [number, number] = JUDGE_POS;
export const MRI_POS: [number, number] = JUDGE_POS;
export const MONITOR_POS: [number, number] = SCORE_POS;
export const SKINNER_HOME: [number, number] = SQUIRE_HOME;
export const SKINNER_BOX: [number, number] = WORKSHOP_POS;
export const STRIP_POS: [number, number] = [0, 3.5];
export const SCALE_POS: [number, number] = SCORE_POS;
export const VAULT_POS: [number, number] = [0, -6];
export const LENA_POS: [number, number] = HERALD_HOME;

// ---------------- story beats (frames at 30 fps, from words.json) ----------------
export const HOOK_END = 80;
export const THIS_W = 0;
export const HIT_W = 80;
export const WEST_W = 83;
export const FAVOUR_W = 274;
export const PROBLEM_W = 279;
export const POINTS_W = 411;
export const RULES_W = 416;
export const ALL_W = 624;
export const STARED_W = 629;
export const BE_W = 748;
export const SQUIRE_W = 753;
export const IT_W = 860;
export const NEXT_W = 865;
export const POINT_W = 1035;
export const PASS2_W = 1040;
export const SOFTER_W = 1219;
export const THREE_W = 1224;
export const PRIZE_W = 1307;
export const LUCKILY_W = 1312;
export const PIECES_W = 1467;
export const EVERY_W = 1472;
export const SILENT_W = 1626;
export const TRICK_W = 1631;
export const STICK_W = 1779;
export const TAKEN_W = 1784;
export const TRICKS_W = 1928;
export const NEXT2_W = 1933;
export const SUBSCRIBE = 2060;
export const SHARE_LAST = 2096;
export const SHATTERED_W = 985;
export const EXPLODED_W = 1095;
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
export const COUNT_W = 0; export const TWO_MIN = 0; export const ONE_W = 0;
export const FIVE_COUNT = 0; export const TOOK_W = 0; export const PHONE_RANG = 0; export const MICHEL_TIM = 0;
export const TEST_OVER = 0; export const THATS_W = 0; export const AUG20_W = 0; export const LOST_W = 0;
export const HALF_W = 0; export const TEN_W = 0; export const TEXAS_W = 0; export const ROCKS_W = 0;
export const LIVES_W = 0; export const DAY_LAST = SHARE_LAST;
export const HE_W = 0; export const STOPPED = 84; export const JAKE_W = 87; export const ELEVEN_W = 99;
export const PLAYING_W = 235; export const IN1895_W = 238; export const SEEMED_W = 422; export const DECIDES_W = 425;
export const THEATER_W = 579; export const RIGGED_W = 582; export const MILLION_W = 784; export const ALMOST_W = 787;
export const DIFF_W = 906; export const IN2009_W = 909; export const KEPT_W = 1121; export const ONE_MORE_W = 1124;
export const THE_ONE_W = 1180; export const FOREVER_W = 1349; export const WORST_W = 1352;
export const HIGH_W = 1561; export const LOSING_W = 1564; export const COINS_W = 1723; export const LENA_W = 1726;
export const WINNING_W = 1823; export const KEEPS_W = 1826; export const PLAYING2_W = 1959;

// ---------------- animated world state ----------------
export const FLASHES: number[] = [];
export const flashAt = (_f: number): number => 0;
export const flashU = flashAt;
export const fogAt = (_f: number): number => 0;
export const gateOpenAt = (_f: number): number => 0;
export const flagDropAt = (_f: number): number => 0;
export const emberAt = (_f: number): number => 0;
export const islandAt = (_i: number, _f: number): number => 0;
export const lanceBreak1At = (f: number): number => (f < SHATTERED_W ? 0 : 1);
export const lanceBreak2At = (f: number): number => (f < EXPLODED_W ? 0 : 1);
export const burstAt = (f: number): number => {
  const d1 = f - SHATTERED_W, d2 = f - EXPLODED_W;
  const b = (d: number) => (d < 0 ? 0 : d < 12 ? smooth(d / 12) : d < 52 ? 1 - (d - 12) / 40 : 0);
  return Math.max(b(d1), b(d2));
};
export const horseBobAt = (f: number): number => {
  if (f < 865 || f >= 1221) return 0;
  return Math.sin(((f - 865) / 15) * Math.PI * 2);
};
export const gallopPhase = (f: number): number => (((f - 865) / 15) % 1 + 1) % 1;
export const bounceAt = (f: number): number => {
  if (f < 320 || f >= 380) return 0;
  const d = f - 320;
  return d < 20 ? smooth(d / 20) : 1 - smooth((d - 20) / 40);
};
export const sawAt = (f: number): number => {
  if (f < 753 || f >= 862) return 0;
  return 0.5 + 0.5 * Math.sin(((f - 753) / 8) * Math.PI * 2);
};
export const sawdustAt = (f: number): number => {
  if (f < 753 || f >= 862) return 0;
  return smooth((f - 753) / 40);
};
export const heraldRaiseAt = (f: number): number => {
  if (f < 1224) return 0;
  if (f >= 1309) return 1;
  return smooth((f - 1224) / 30);
};
export const victoryAt = (f: number): number => {
  if (f < 1180) return 0;
  if (f >= 1309) return 1;
  return smooth((f - 1180) / 40);
};
export const knockAt = (f: number): number => {
  if (f < 1830 || f >= 1930) return 0;
  const ph = ((f - 1830) / 30) % 1;
  return ph < 0.15 ? Math.sin((ph / 0.15) * Math.PI) : 0;
};
export const goalSlideAt = (f: number): number => {
  if (f < 1631) return 0;
  if (f >= 1781) return 1;
  return smooth((f - 1631) / 100);
};
export const flagAt = (f: number): number => Math.sin(f * 0.08) * 0.5 + 0.5;
export const talkAt = (f: number): number => {
  const talking = (f >= SQUIRE_W && f < IT_W) || (f >= THREE_W && f < PRIZE_W);
  if (!talking) return 0;
  return 0.35 + 0.65 * Math.abs(Math.sin(Math.PI * 4.2 * (f / FPS)));
};
export const aldredTalking = (f: number): boolean => f >= SQUIRE_W && f < IT_W;
export const heraldTalking = (f: number): boolean => f >= THREE_W && f < PRIZE_W;
export const fadeAt = (f: number): number => {
  if (f < TOTAL - 12) return 0;
  if (f >= TOTAL) return 1;
  return smooth((f - (TOTAL - 12)) / 12);
};
export const rainAt = (_f: number): number => 0;
export const fireAt = (f: number): number => 0.9 + 0.1 * Math.sin(f * 0.05);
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
export const reelOff = (_f: number, _k: number): number => 0;
export const chipAt = (_f: number): number => 0;
export const bellAt = (_f: number): number => 0;
export const leverAt = (_f: number): number => 0;
export const peckAt = (_f: number): number => 0;
export const monitorAt = (_f: number): number => 0;
export const needleAt = (_f: number): number => 0;
export const brainGlowAt = (_f: number): number => 0;
export const coinRainAt = (_f: number): number => 0;
export const neonAt = (f: number): number => 0.85 + 0.15 * Math.sin(f * 0.05);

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
const ALDRED_X: [number, number][] = [
  [0, 0], [82, 0], [83, -7], [278, -7], [279, -2], [415, -2], [416, 12], [628, 12],
  [629, 12], [752, 12], [753, 12], [864, 12], [865, -8], [1039, 4], [1040, -0.6], [1223, -0.6],
  [1224, 0.7], [1311, 0.7], [1312, 3.4], [1471, 3.4], [1472, 3.4], [1630, 3.4], [1631, -13.0],
  [1783, -13.0], [1784, 0.7], [1932, 0.7], [1933, 0], [2096, 0],
];
const ALDRED_Z: [number, number][] = [
  [0, 1.5], [82, 1.5], [83, 1.5], [278, 1.5], [279, 1.5], [415, 1.5], [416, 5], [628, 5],
  [629, 5], [752, 5], [753, 5], [864, 5], [865, 1.5], [1039, 1.5], [1040, 1.5], [1223, 1.5],
  [1224, -5.5], [1311, -5.5], [1312, 3.2], [1471, 3.2], [1472, 3.2], [1630, 3.2], [1631, 14],
  [1783, 14], [1784, -4.5], [1932, -4.5], [1933, 1.5], [2096, 1.5],
];
const ALDRED_Y: [number, number][] = [
  [0, 0.95], [415, 0.95], [416, 0], [864, 0], [865, 0.95], [1223, 0.95], [1224, 0], [1311, 0], [1312, 0],
  [1630, 0], [1631, 0], [1783, 0], [1784, 0], [1932, 0], [1933, 0.95], [2096, 0.95],
];
export const aldredAt = (f: number): CharState => ({
  x: lerpKeys(ALDRED_X, f), y: lerpKeys(ALDRED_Y, f), z: lerpKeys(ALDRED_Z, f),
  mode: lerpKeys(ALDRED_Y, f) > 0.4 ? "ride" : "stand",
});
export const aldredVisible = (f: number): boolean => !(f >= 416 && f < 629) && !(f >= 1472 && f < 1629);
const CHAMP_X: [number, number][] = [
  [0, 7], [82, 7], [83, 7], [278, 7], [279, 2], [415, 2], [416, 2], [864, 2],
  [865, 8], [1039, -4], [1040, 0.6], [2096, 0.6],
];
const CHAMP_Z: [number, number][] = [[0, -1.5], [2096, -1.5]];
export const champAt = (f: number): CharState => ({
  x: lerpKeys(CHAMP_X, f), y: 0.95, z: lerpKeys(CHAMP_Z, f), mode: "ride",
});
export const champVisible = (f: number): boolean => (f >= 83 && f < 416) || (f >= 865 && f < 1221);
export const heraldAt = (f: number): CharState => ({ x: 0, y: 0, z: -6, mode: "stand" });
export const heraldVisible = (f: number): boolean => (f >= 416 && f < 629) || (f >= 1224 && f < 1311) || (f >= 1784 && f < 1933);
const SQUIRE_X: [number, number][] = [[0, 6], [278, 6], [279, 6], [415, 6], [416, 13.2], [2096, 13.2]];
const SQUIRE_Z: [number, number][] = [[0, 4], [278, 4], [279, 4], [415, 4], [416, 5], [2096, 5]];
export const squireAt = (f: number): CharState => ({ x: lerpKeys(SQUIRE_X, f), y: 0, z: lerpKeys(SQUIRE_Z, f), mode: "stand" });
export const squireVisible = (f: number): boolean => (f >= 279 && f < 416) || (f >= 629 && f < 865);
const JUDGE_X: [number, number][] = [[0, 2], [1311, 2], [1312, 1.2], [1783, 1.2], [1784, -0.6], [2096, -0.6]];
const JUDGE_Z: [number, number][] = [[0, 3], [1311, 3], [1312, 3], [1783, 3], [1784, -6], [2096, -6]];
export const judgeAt = (f: number, k = 0): CharState => ({
  x: lerpKeys(JUDGE_X, f) + (k - 1) * 1.1, y: 0, z: lerpKeys(JUDGE_Z, f) + (k % 2) * 0.5, mode: "stand",
});
export const judgeVisible = (f: number): boolean => (f >= 1312 && f < 1631) || (f >= 1784 && f < 1933);
export const queenAt = (f: number): CharState => ({ x: 0, y: 0, z: -10, mode: "sit" });
export const queenVisible = (f: number): boolean => f >= 83 && f < 279;
export const kidAt = (f: number): CharState => ({ x: -15, y: 0, z: 14, mode: "stand" });
export const kidVisible = (f: number): boolean => f >= 1631 && f < 1784;
// compat (world.ts/cast.ts import some earlier-video names)
export const jakeAt = (f: number): CharState => aldredAt(f);
export const lenaAt = (f: number): CharState => heraldAt(f);
export const feyAt = (f: number): CharState => squireAt(f);
export const clarkAt = (f: number): CharState => judgeAt(f, 0);
export const skinnerAt = (f: number): CharState => squireAt(f);
export const jakeVisible = (f: number): boolean => aldredVisible(f);
export const lenaVisible = (f: number): boolean => heraldVisible(f);
export const feyVisible = (f: number): boolean => squireVisible(f);
export const clarkVisible = (f: number): boolean => judgeVisible(f);
export const skinnerVisible = (f: number): boolean => squireVisible(f);
export const siffreAt = (f: number): CharState => aldredAt(f);
export const timAt = (f: number): CharState => heraldAt(f);
export const siffreVisible = (f: number): boolean => aldredVisible(f);
export const timVisible = (f: number): boolean => heraldVisible(f);
export const nelsonAt = (f: number): CharState => aldredAt(f);
export const auditorAt = (f: number): CharState => heraldAt(f);
export const leoAt = (f: number): CharState => aldredAt(f);
export const alexAt = (f: number): CharState => heraldAt(f);
export const travelerAt = (f: number): CharState => aldredAt(f);
export const novaAt = (_f: number): CharState => ({ x: 0, y: 0, z: 0, mode: "stand" });
export const novaVisible = (_f: number): boolean => false;
export const repAt = (_f: number): CharState => ({ x: 0, y: 0, z: 0, mode: "stand" });
export const copyAt = (f: number): CharState => heraldAt(f);
export const walkerAt = (_i: number, _f: number): CharState => ({ x: 0, y: 0, z: 0, mode: "stand" });
export const walkerPhase = (_i: number, _f: number): number => 0;
export const pattAt = (f: number): CharState => heraldAt(f);
export const pattPhase = (_f: number): number => 0;
export const hammerK = (_f: number): number => 0;
export const STRIKE_FRAMES: number[] = [];
export const SMITH_X = 0; export const SMITH_Z = 3.4;
export const ANVIL_X = -1.2; export const ANVIL_Z = -0.8;
export const CROWD_N = 12;
export const crowdAt_pos = (i: number): [number, number] => {
  const P: [number, number][] = [
    [-7, -10], [-5, -10], [-3, -10], [-1, -10], [1, -10], [3, -10], [5, -10], [7, -10],
    [-4.5, 9], [-1.5, 9], [1.5, 9], [4.5, 9],
  ];
  return P[i % P.length];
};
export const crowdSide = (i: number): boolean => i >= 8;
export const crowdCard = (i: number): string => (i % 3 === 0 ? "CHEER" : i % 3 === 1 ? "FLAG" : "CLAP");

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night" | "silver";
export type Crowd = "hook" | "westminster" | "bounce" | "rules" | "look" | "dialog" | "passone" | "passtwo" | "herald" | "judges" | "sawn" | "goalposts" | "prize" | "finale";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 80, light: "day", crowd: "hook", tau: (t) => t },
  { id: 2, a: 83, b: 276, light: "day", crowd: "westminster", tau: (t) => t },
  { id: 3, a: 279, b: 413, light: "day", crowd: "bounce", tau: (t) => t },
  { id: 4, a: 416, b: 626, light: "day", crowd: "rules", tau: (t) => t },
  { id: 5, a: 629, b: 750, light: "day", crowd: "look", tau: (t) => t },
  { id: 6, a: 753, b: 862, light: "day", crowd: "dialog", tau: (t) => t },
  { id: 7, a: 865, b: 1037, light: "day", crowd: "passone", tau: (t) => t },
  { id: 8, a: 1040, b: 1221, light: "day", crowd: "passtwo", tau: (t) => t },
  { id: 9, a: 1224, b: 1309, light: "day", crowd: "herald", tau: (t) => t },
  { id: 10, a: 1312, b: 1469, light: "day", crowd: "judges", tau: (t) => t },
  { id: 11, a: 1472, b: 1628, light: "day", crowd: "sawn", tau: (t) => t },
  { id: 12, a: 1631, b: 1781, light: "day", crowd: "goalposts", tau: (t) => t },
  { id: 13, a: 1784, b: 1930, light: "day", crowd: "prize", tau: (t) => t },
  { id: 14, a: 1933, b: TOTAL, light: "golden", crowd: "finale", tau: (t) => t },
];
export const XFADE: Record<number, number> = {};
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const lightAt = (f: number): Light => (f < 1933 ? "day" : "golden");
export const layersAt = (f: number): { id: number; alpha: number }[] => [{ id: shotAt(f).id, alpha: 1 }];

// ---------------- angle plan (camera3d — GAYA KAMERA BARU full aktif) ----------------
export const BEATS: Beat[] = [
  { id: 1, kind: "hook" },
  { id: 2, kind: "establishing" },
  { id: 3, kind: "aksi" },
  { id: 4, kind: "emosi" },
  { id: 5, kind: "emosi" },
  { id: 6, kind: "emosi" },
  { id: 7, kind: "aksi" },
  { id: 8, kind: "klimaks" },
  { id: 9, kind: "emosi" },
  { id: 10, kind: "emosi" },
  { id: 11, kind: "emosi" },
  { id: 12, kind: "establishing" },
  { id: 13, kind: "emosi" },
  { id: 14, kind: "penutup" },
];
export const ANGLE_PLAN_AUTO: AngleChoice[] = anglePlan(BEATS);
export const ANGLE_PLAN: { id: number; angle: string; move: string; note: string }[] = [
  { id: 1, angle: "low", move: "lowAngle", note: "hook — ALDRED BIG (60-70%+) on his horse, lance couched toward the camera, frog-mouth helm + red-gold tabard" },
  { id: 2, angle: "wide", move: "pushIn3d", note: "Westminster 1511 — tiltyard wide, both knights at the ends of the tilt, stands FULL, queen pavilion, castle" },
  { id: 3, angle: "medium 3/4", move: "pushIn3d (az -20)", note: "bounce — lance bounces off the CHAMPION's shield (whole lance, bent back); ALDRED bows his head" },
  { id: 4, angle: "medium", move: "pushIn3d (az 15)", note: "rules 1466 — HERALD at the podium with the scroll + 3-line scoreboard + 3 broken-lance examples" },
  { id: 5, angle: "close-up", move: "pushIn3d (az -15)", note: "the look — ALDRED stares at his lance (eye slit), ash shaft in hand; SQUIRE with the saw" },
  { id: 6, angle: "medium two-shot", move: "pushIn3d (az -10)", note: "dialog ALDRED (lip-sync, visor UP) — SQUIRE saws the lance, sawdust flying" },
  { id: 7, angle: "side tracking", move: "trackingSide", note: "pass one — both horses gallop, lance shatters on the shield (burst + wood dust)" },
  { id: 8, angle: "medium", move: "pushIn3d (az 20)", note: "pass two — lance taps the helm and EXPLODES; crowd roars; ALDRED raises the broken shaft" },
  { id: 9, angle: "close-up", move: "pushIn3d", note: "dialog HERALD (lip-sync) — scroll in hand, arm raised; ALDRED behind raises his arm" },
  { id: 10, angle: "medium", move: "pushIn3d (az -15)", note: "judges pick up the splinters; ALDRED bows; HERALD suspicious; crowd hushes" },
  { id: 11, angle: "close-up", move: "pushIn3d", note: "sawn through — judge's hand holds the splinter: saw cut halfway + hollow inside" },
  { id: 12, angle: "medium", move: "pushIn3d (az -20)", note: "goalposts analogy — mini pitch, the goal slides closer; the kid kicks the ball in" },
  { id: 13, angle: "medium", move: "pushIn3d (az -12)", note: "prize taken — jewel changes hands; judges knock each lance at the inspection table" },
  { id: 14, angle: "slow push-in CU", move: "pushIn3d (eye-level)", note: "finale — ALDRED from behind (full back), golden tiltyard + CTA voice, no UI" },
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

const S1 = toCamFn(lowAngle([0, 0, 1.5], 1.7, 1.5, { azDeg: 10, lookY: 2.0, fov: 48, creep: 0.08 }), 0, 80);
const S2 = toCamFn(pushIn3d([0, 0, 0], 26, 24, 6.4, { azDeg: 0, elevDeg: 10, lookY: 1.2, fov: 60 }), 83, 193);
const S3 = toCamFn(pushIn3d([0, 0, 0], 11.5, 10.5, 4.5, { azDeg: -20, elevDeg: 8, lookY: 1.3, fov: 48 }), 279, 134);
const S4 = toCamFn(pushIn3d([-0.4, 0, -6], 5.0, 4.5, 7.0, { azDeg: 15, elevDeg: 8, lookY: 1.3, fov: 46 }), 416, 210);
const S5 = toCamFn(pushIn3d([12.6, 0, 5], 4.2, 3.8, 4.0, { azDeg: -15, elevDeg: 5, lookY: 1.4, fov: 44 }), 629, 121);
const S6 = toCamFn(pushIn3d([12.6, 0, 5], 4.2, 3.9, 3.6, { azDeg: -10, elevDeg: 6, lookY: 1.2, fov: 46 }), 753, 109);
const S7 = toCamFn(trackingSide((t: number) => { const a = aldredAt(865 + t * 30); return [a.x - 1.0, 0, a.z]; }, 0, 5.7, { dir: "x", side: "right", sideDist: 6, eyeH: 1.6, lookY: 1.5, fov: 60 }), 865, 172);
const S8 = toCamFn(pushIn3d([0, 0, 0], 9, 8, 6.0, { azDeg: 20, elevDeg: 12, lookY: 1.4, fov: 48 }), 1040, 181);
const S9 = toCamFn(pushIn3d([0.3, 0, -5.8], 3.9, 3.7, 2.8, { azDeg: 0, elevDeg: 4, lookY: 1.5, fov: 46 }), 1224, 85);
const S10 = toCamFn(pushIn3d([1.8, 0, 3.1], 9.0, 8.5, 5.2, { azDeg: -15, elevDeg: 16, lookY: 0.8, fov: 48 }), 1312, 157);
const S11 = toCamFn(pushIn3d([2, 0, 3], 3.5, 3.0, 5.2, { azDeg: 0, elevDeg: 15, lookY: 0.9, fov: 42 }), 1472, 156);
const S12 = toCamFn(pushIn3d([-14.0, 0, 14.5], 8.0, 7.5, 5.0, { azDeg: -20, elevDeg: 10, lookY: 1.0, fov: 48 }), 1631, 150);
const S13 = toCamFn(pushIn3d([-0.35, 0, -5.5], 8.0, 7.5, 4.9, { azDeg: -12, elevDeg: 8, lookY: 1.2, fov: 46 }), 1784, 146);
const S14 = toCamFn(pushIn3d([0, 0, 1.5], 4.2, 3.8, 5.4, { azDeg: -8, elevDeg: 8, lookY: 1.9, fov: 46 }), 1933, 163);

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1 }],
  2: [{ f: 83, s: S2 }],
  3: [{ f: 279, s: S3 }],
  4: [{ f: 416, s: S4 }],
  5: [{ f: 629, s: S5 }],
  6: [{ f: 753, s: S6 }],
  7: [{ f: 865, s: S7 }],
  8: [{ f: 1040, s: S8 }],
  9: [{ f: 1224, s: S9 }],
  10: [{ f: 1312, s: S10 }],
  11: [{ f: 1472, s: S11 }],
  12: [{ f: 1631, s: S12 }],
  13: [{ f: 1784, s: S13 }],
  14: [{ f: 1933, s: S14 }],
};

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
