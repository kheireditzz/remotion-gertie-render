// Timeline of Video 113 — "How One Cart Stopped an Entire Army" (Ricks Clips, True Toon Tales).
// Battle of Sudoměř, 25 Mar 1420, Bohemia: 400 Hussites + 12 war wagons chained
// across the narrow dam between ponds Markovec and Škaredý hold off ~2,000
// royalist heavy cavalry ("Iron Lords"). First use of the wagon fort (Wagenburg);
// houfnice -> the English word "howitzer". Jan Žižka (one eye) never lost a battle.
// Dramatisation (per SCRIPT.md): "One Cart" = Raka's hero wagon stands for the
// twelve; the Raka/Tommy debate is channel drama, not recorded dialogue.
// DUO WAJIB: TOMMY (lead host, fedora khaki + olive field jacket + rust scarf,
// voice briggs) AND RAKA (protagonist, young Hussite wagon crew — peasant tunic +
// quiff face, voice Twenty) appear in every video; names SPOKEN (S4/S5/S7/S13);
// they DEBATE the fact (3 exchanges: S4-S5, S7, S13). Lip-sync 4.2 Hz via talkAt.
// Vertical 9:16, 1080x1920, 30 fps, 2312 frames (77.06 s; voice 77.059 s,
// last word "share." ends f2307; fade f2300-2312).
// ONE WORLD (y=0 dam road): dirt dam road x -70..70 (z -4..7) between TWO PONDS
// (Markovec north z -34..-5, Škaredý south z 8..34 — calm water + reeds + mud
// banks), 12 WAR WAGONS chained in two rows across the road at x ~0 (hero wagon
// = Raka's, front row z 4.6, nearest the south camera), green hills + Bohemian
// village (timber houses, thatch roofs, MANY) north + south, blue sky + puff
// clouds, blade grass on the dam banks, layered trees on the hills.
// Golden hour S12-S18 (sunset orange over the pond, thin BLUE fog rising at the
// end of S12 — never a black night). Day->golden ONLY via the S11->S12 dissolve.
// KAMERA — KONSEP: camera always looks forward WITH Raka's wagon on the dam —
// the story of "a wall that cannot be broken" is told by horses slamming into
// wooden boards, knights toppling, and mud swallowing the second charge.
// All shots from the SAME (south, +z) side of the dam, except the S15/S16 cutaways.
// One meaningful move per shot, easing t80 (smootherstep via camera3d helpers),
// min 5 angles, carry at every boundary, ONE true rest in S18 (static f2250-2312).
// KAMERA SMOOTH PARAH: no linear, no jitter, no abrupt starts/stops.
// KNIGHTS = 2.98D CARDS (skill 8 Des 2026: ALL people stickman 2.98D, no exceptions
// — SCRIPT.md's "knights 3D" is OVERRULED by this rule). HORSES = 3D volumetric
// (mirror rig reused: body/neck/head+ears, 4 gallop legs, phase from DISTANCE
// travelled, stride 3.2 m, NO treadmill; mane + tail; caparison + saddle).
// Knights SIT on the saddle (rider card yOff 0.95, mode "sit", RIDER_Z_OFF).
import {
  lowAngle, highAngle, pushIn3d, trackingSide, craneUp, orbit3d, toCamFn,
  anglePlan,
} from "./camera3d";
import type { Beat, AngleChoice } from "./camera3d";

export const FPS = 30;
export const TOTAL = 2312; // 77.06 s; voice ends f2307 ("share."), fade f2300-2312
export const D0 = 0;
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- shared world constants ----------------
export const DAM_X0 = -70; export const DAM_X1 = 70;
export const HERO_WAGON: [number, number] = [0, 4.6]; // Raka's hero war wagon (front row, nearest south camera)
export const WAGON_WALL_X = 0; // wagon wall across the dam road
export const RAKA_HOME: [number, number] = [0, 10.2]; // Raka hook spot, south bank
export const TOMMY_HOME: [number, number] = [2.2, 10.4];
export const RAKA_FACE_Y = 1.12;
export const HORSE_STRIDE = 3.2;
export const LANE_Z = [4.0, 2.0, 0.0, -2.0]; // cavalry lanes on the dam road (south -> north)
export const RIDER_Z_OFF = 0.40;
export const TRUCK_POS: [number, number] = [2, 1.5]; // S16 analogy truck, parked across the highway
export const MARSH_X0 = 26; export const MARSH_X1 = 48; // drained Škaredý marsh (S10)
// compat names (world.ts/cast.ts import some earlier-video names)
export const CAMP: [number, number] = [0, 8.5];
export const CHAIR_POS: [number, number] = [0, 8.5];
export const TENT_POS: [number, number] = [0, -5];
export const CALENDAR_POS: [number, number] = [0, -7.9];
export const SURFACE: [number, number] = [0, 15.5];
export const TEXAS: [number, number] = [-46, 1.5];
export const MOUTH: [number, number] = [0, 8];
export const JAKE_HOME: [number, number] = RAKA_HOME;
export const MACHINE_POS: [number, number] = [2.8, -2];
export const STOOL_POS: [number, number] = [0, 3];
export const FEY_HOME: [number, number] = [-46, 1.5];
export const BELL_POS: [number, number] = [-46, 1.5];
export const CLARK_HOME: [number, number] = TOMMY_HOME;
export const MRI_POS: [number, number] = [-46, 1.5];
export const MONITOR_POS: [number, number] = [-46, 1.5];
export const SKINNER_HOME: [number, number] = [-1, 6];
export const SKINNER_BOX: [number, number] = [0, 5.5];
export const STRIP_POS: [number, number] = [12, -2];
export const SCALE_POS: [number, number] = [0, 10.5];
export const VAULT_POS: [number, number] = [2.5, -1];
export const LENA_POS: [number, number] = TOMMY_HOME;
export const SIFFRE_HOME: [number, number] = RAKA_HOME;
export const TIM_HOME: [number, number] = TOMMY_HOME;
export const FINISH_X = 20; export const GATE_X = -46;
export const TABLE_POS: [number, number] = [0, 10.5];

// ---------------- story beats (frames at 30 fps, from segments.json) ----------------
// Shot boundaries = segment starts. S1 f0-89, S2 f92-198, S3 f201-386, S4 f389-495,
// S5 f498-644, S6 f647-783, S7 f786-888, S8 f891-1028, S9 f1031-1143, S10 f1146-1260,
// S11 f1263-1346, S12 f1349-1461, S13 f1464-1604, S14 f1607-1746, S15 f1749-1926,
// S16 f1929-2053, S17 f2056-2198, S18 f2201-2312.
export const HOOK_END = 89;
export const TWO_W = 0;          // "Two" — first word, f0 (subtitle < 0.5 s = f15)
export const LOST_W = 82;        // "lost." ends f82 (seg 0)
export const BECAUSE_W = 101;    // "because" ~f101 (seg 1, the reason before 10 s)
export const BOHEMIA_W = 204;    // "Bohemia," f204 (seg 2)
export const RAKA1_W = 389;      // "Tommy," — RAKA dialog starts (seg 3, Twenty)
export const RAKA1_END = 495;    // "wall." ends f495 (seg 3)
export const TOMMY1_W = 498;     // "Raka," — TOMMY dialog starts (seg 4, briggs)
export const TOMMY1_END = 644;   // "Run!" ends f644 (seg 4)
export const RODE_W = 647;       // "The" — seg 5 starts (cavalry rides in)
export const SCATTER_W = 783;    // "scatter." ends f783 (seg 5)
export const TOMMY2_W = 786;     // "See?" — TOMMY dialog starts (seg 6, briggs)
export const TOMMY2_END = 888;   // "splinters!" ends f888 (seg 6)
export const HOSP_W = 891;       // "Three" — seg 7 starts (300 Hospitallers)
export const WAGON_W = 1028;     // "wagon." ends f1028 (seg 7)
export const SLAMMED_W = 1031;   // "Horses" — seg 8 starts (crash)
export const MUD_W = 1142;       // "mud." ends f1142 (seg 8)
export const SANK_W = 1146;      // "Then" — seg 9 starts (marsh)
export const POND_W = 1260;      // "pond." ends f1260 (seg 9)
export const RAKA2_W = 1263;     // "Hold" — RAKA dialog starts (seg 10, Twenty)
export const RAKA2_END = 1346;   // "now!" ends f1346 (seg 10)
export const SUNSET_W = 1349;    // "They" — seg 11 starts (sunset + fog)
export const TABOR_W = 1461;     // "Tábor." ends f1461 (seg 11)
export const TOMMY3_W = 1464;    // "All" — TOMMY dialog starts (seg 12, briggs)
export const TOMMY3_END = 1604;  // "fortress." ends f1604 (seg 12)
export const LUCKILY_W = 1607;   // "Luckily," — seg 13 starts
export const COPIED_W = 1746;    // "copied" ends f1746 (seg 13)
export const INSIDE_W = 1749;    // "Inside" — seg 14 starts (mechanism macro)
export const HOUFNICE_W = 1926;  // "houfnice." ends f1926 (seg 14)
export const THINK_W = 1929;     // "Think" — seg 15 starts (truck analogy)
export const BEHIND_W = 2053;    // "behind" ends f2053 (seg 15)
export const ZIZKA_W = 2056;     // "Žižka" — seg 16 starts (aftermath)
export const HOWITZER_W = 2195;  // "howitzer." ends f2195 (seg 16)
export const NEXT_W = 2201;      // "So" — seg 17 starts (callback + CTA voice)
export const SUBSCRIBE = 2283;   // "Subscribe," (~76.1 s, from words.json)
export const SHARE_LAST = 2307;  // "share." — last word (76.9 s)
// compat aliases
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
export const TEST_OVER = 0; export const THATS_W = 0; export const AUG20_W = 0;
export const HALF_W = 0; export const TEN_W = 0; export const TEXAS_W = 0; export const ROCKS_W = 0;
export const LIVES_W = 0; export const DAY_LAST = SHARE_LAST;
export const ONE_MORE_W = RAKA1_W; export const THE_ONE_W = RAKA1_END; export const LENA_W = TOMMY1_W; export const WINNING_W = TOMMY1_END;
export const STOPPED = LOST_W; export const JAKE_W = BOHEMIA_W; export const ELEVEN_W = 0;
export const PLAYING_W = BECAUSE_W; export const IN1895_W = RAKA1_W; export const SEEMED_W = RAKA1_END; export const DECIDES_W = TOMMY1_W;
export const THEATER_W = TOMMY1_END; export const RIGGED_W = RODE_W; export const MILLION_W = SCATTER_W; export const ALMOST_W = TOMMY2_W;
export const DIFF_W = TOMMY2_END; export const IN2009_W = HOSP_W; export const KEPT_W = WAGON_W; export const TRICK_W = SLAMMED_W;
export const FOREVER_W = MUD_W; export const WORST_W = SANK_W; export const HIGH_W = POND_W; export const LOSING_W = RAKA2_W;
export const COINS_W = RAKA2_END; export const KEEPS_W = SUNSET_W; export const PLAYING2_W = TABOR_W;
export const MIRROR_W = LOST_W; export const BOSTON_W = BOHEMIA_W; export const TOP_W = BECAUSE_W;
export const BUT_W = RODE_W; export const REINS_W = SCATTER_W; export const ONE_W = TOMMY2_W; export const LOSE_W = TOMMY2_END;
export const GATES_W = HOSP_W; export const SHOOK_W = WAGON_W; export const HALFWAY_W = SLAMMED_W; export const WIDE_W = MUD_W;
export const PUSH_W = RAKA2_END; export const RAKA3_W = RAKA2_W; export const RAKA3_END = RAKA2_END;
export const CROSSED_W = SUNSET_W; export const FEET_W = TABOR_W;
export const MONDAY_W = COPIED_W; export const AROUND_W = BEHIND_W;
export const THIRTEEN_W = ZIZKA_W; export const HUNDRED_W = HOWITZER_W;

// ---------------- animated world state ----------------
export const FLASHES: number[] = [];
export const flashAt = (_f: number): number => 0;
export const flashU = flashAt;
/** BLUE fog rolls in at the end of S12 (f1420-1461): 0 = clear golden dusk,
 *  1 = thick blue fog. Never a black night — fog stays pale blue. */
export const fogAt = (f: number): number => {
  if (f < 1420) return 0;
  if (f >= 1461) return 1;
  return smooth((f - 1420) / 41);
};
/** HOUFNICE muzzle flash (S15 macro, f1800-1830): brief orange flash in the
 *  gap between wagons — the little cannon fires and the action is SEEN. */
export const houfniceAt = (f: number): number => {
  if (f < 1800 || f >= 1830) return 0;
  if (f < 1812) return smooth((f - 1800) / 12);
  if (f < 1818) return 1;
  return 1 - smooth((f - 1818) / 12);
};
export const flagDropAt = (_f: number): number => 0;
export const emberAt = (_f: number): number => 0;
export const islandAt = (_i: number, _f: number): number => 0;
export const gateOpenAt = (_f: number): number => 0;
export const foldAt = (_f: number): number => 0;
export const reflectionAt = (_f: number): number => 0;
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
export const mastTiltAt = (_f: number): number => 0;
export const mastFallAt = (_f: number): number => 0;
export const sailTornAt = (_f: number): boolean => false;
export const whiteFlagAt = (_f: number): boolean => false;
export const capturedAt = (_f: number): boolean => false;
export const fireAt = (_f: number): number => 0;
export const lanternAt = (_f: number): number => 0;
export const neonAt = fireAt;
export const ballWestAt = (_f: number): number => 0;
export const jawWestAt = (_f: number): number => 0;
export const cutBallAt = (_f: number): number => 0;
export const cutJawAt = (_f: number): number => 0;
export const pendulumAt = (_f: number): number => 0;
export const rodWestAt = (_f: number): number => 0;
export const jarTrembleAt = (_f: number): number => 0;
export const truckAt = (f: number): number | null => (f >= 1929 && f < 2056 ? 1 : null);
export const rippleAt = (_f: number): number => 0;
// ---- cavalry path: lead horse (lane 0) x per frame ----
// S6 approach gallop -30 -> -16 | S8 charge -44 -> -22 | S9 -22 -> -4.5 (SLAM
// into the wagon wall at f1080, then HELD at -4.5, rearing) | S10 marsh (separate
// poses) | S11-S14 held at the wall.
const CAV_KEYS: [number, number][] = [
  [647, -30], [783, -16],
  [891, -44], [1028, -22],
  [1031, -22], [1080, -4.5], [1143, -4.5],
  [1146, -4.5], [2312, -4.5],
];
const lerpKeys = (keys: [number, number][], f: number): number => {
  let x = keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [f0, x0] = keys[i - 1], [f1, x1] = keys[i];
    if (f >= f0 && f <= f1) return x0 + (x1 - x0) * smooth((f - f0) / Math.max(1, f1 - f0));
    x = x1;
  }
  return x;
};
/** lead-horse x, or null when the cavalry is not charging (standing shots). */
export const raceBaseX = (f: number): number | null => {
  if ((f >= 647 && f < 786) || (f >= 891 && f < 1146)) return lerpKeys(CAV_KEYS, f);
  return null;
};
const laneOff = (f: number, lane: number): number => {
  if (lane === 0) return 0;
  if (lane === 1) return -2.2;
  if (lane === 2) return -4.4;
  return -6.6;
};
export type HorseState = { x: number; z: number; phase: number; speed: number };
/** one cavalry horse (lane 0 = lead Hospitaller, 1-3 = following knights).
 *  phase from DISTANCE travelled (stride 3.2 m) — ground speed = stride x
 *  frequency, no treadmill. */
export const horseAt = (f: number, lane: number): HorseState | null => {
  const base = raceBaseX(f);
  if (base === null) return null;
  const x = base + laneOff(f, lane);
  const z = LANE_Z[lane];
  const phase = (x / HORSE_STRIDE) * Math.PI * 2;
  const speed = ((lerpKeys(CAV_KEYS, Math.min(f + 1, 1143)) - lerpKeys(CAV_KEYS, Math.max(f - 1, 647))) / 2) * FPS;
  return { x, z, phase, speed: Math.max(0, speed) };
};
/** the lead horse SLAMS the wagon at f1080: 0 before, 1 at/after impact
 *  (front legs up, chest against the boards, knight toppling). */
export const crashAt = (f: number): number => {
  if (f < 1060) return 0;
  if (f >= 1080) return 1;
  return smooth((f - 1060) / 20);
};
/** standing horses (not charging): [lane, x, z, yawDeg] — S1 (knight horses
 *  waiting in the dust haze west of the dam), S13/S14 (horses held at the
 *  wall after the crash), S18 (Raka's captured horse near the wagon). */
export const STANDING_SPOTS: Record<number, [number, number, number, number][]> = {
  1: [[0, -18, 2.0, 0], [1, -22, 4.0, 0]],
  5: [[0, -20, 2.0, 0], [1, -24, 4.0, 0]],
  7: [[0, -18, 2.0, 0], [1, -22, 4.0, 0]],
  11: [[0, -4.5, 4.0, 0], [1, -6.7, 2.0, 0]],
  12: [[0, -4.5, 4.0, 0], [1, -6.7, 2.0, 0]],
  13: [[0, -4.5, 4.0, 0], [1, -6.7, 2.0, 0]],
  14: [[0, -4.5, 4.0, 0], [1, -6.7, 2.0, 0]],
  17: [[0, -4.5, 4.0, 0], [1, -6.7, 2.0, 0]],
  18: [[0, -1.5, 6.5, 20]],
};
/** S10 MARSH horses: [lane, x, z] — sunk to the knees in the drained
 *  Škaredý marsh (y -0.35, legs tucked, heads down, struggling). */
export const MARSH_SPOTS: [number, number, number][] = [
  [0, 30, 2.0], [1, 33, 0.0], [2, 36, 3.5], [3, 31, -1.5],
];
/** extra cavalry (lanes 4-11, the "many" in the wide S6 charge): offsets
 *  behind the lead horse so the wide shot reads as a host, not four horses. */
export const EXTRA_CAVALRY: [number, number][] = [
  [-6, 5.5], [-8, -3.0], [-10, 3.0], [-7, 1.0],
  [-11, 5.0], [-13, -1.0], [-9, -3.5], [-12, 2.5],
]; // v2 FIX: pack tightened dx -8..-22 -> -6..-13 so the widened S6/S8 frame (covers ~9.3m behind lead) actually shows 8+ horses, not 3
/** lip-sync 4.2 Hz: 0 when nobody talks; 0..1 mouth-open amount while RAKA
 *  (seg 3 f389-495, seg 10 f1263-1346, Twenty) or TOMMY (seg 4 f498-644,
 *  seg 6 f786-888, seg 12 f1464-1604, briggs) speaks. */
export const talkAt = (f: number): number => {
  const talking =
    (f >= RAKA1_W && f < RAKA1_END) || (f >= TOMMY1_W && f < TOMMY1_END) ||
    (f >= TOMMY2_W && f < TOMMY2_END) || (f >= RAKA2_W && f < RAKA2_END) ||
    (f >= TOMMY3_W && f < TOMMY3_END);
  if (!talking) return 0;
  return 0.35 + 0.65 * Math.abs(Math.sin(Math.PI * 4.2 * (f / FPS)));
};
export const rakaTalking = (f: number): boolean =>
  (f >= RAKA1_W && f < RAKA1_END) || (f >= RAKA2_W && f < RAKA2_END);
export const tommyTalking = (f: number): boolean =>
  (f >= TOMMY1_W && f < TOMMY1_END) || (f >= TOMMY2_W && f < TOMMY2_END) || (f >= TOMMY3_W && f < TOMMY3_END);
export const mollyTalking = rakaTalking;
export const jakeTalking = tommyTalking;
export const lenaTalking = rakaTalking;
/** plain fade-out (S18 tail f2300-2312). */
export const fadeAt = (f: number): number => {
  if (f < TOTAL - 12) return 0;
  if (f >= TOTAL) return 1;
  return smooth((f - (TOTAL - 12)) / 12);
};
export const dustAt = (f: number): number =>
  (f >= 647 && f < 786) || (f >= 891 && f < 1146) ? 1 : (f >= 1349 && f < 1464 ? 0.25 : 0);

// ---------------- character positions ----------------
export type CharState = { x: number; y: number; z: number; mode: string };
// RAKA (on foot, always — he is wagon crew, never a rider): POSITION CHANGES
// ONLY EXACTLY AT SHOT CUTS (3-frame glide across the cut, invisible).
const RAKA_X: [number, number][] = [
  [0, 0], [89, 0], [92, 0.5], [198, 0.5], [201, 1.0], [386, 1.0], [389, 0.8], [495, 0.8],
  [498, 0.2], [644, 0.2], [647, 0.5], [888, 0.5], [891, 0.5], [1260, 0.5], [1263, 0.5],
  [1346, 0.5], [1349, 2.0], [1461, 2.0], [1464, 0.8], [1604, 0.8], [1607, 0.5], [1746, 0.5],
  [1749, 0.5], [2198, 0.5], [2201, 0.6], [2312, 0.6],
];
const RAKA_Z: [number, number][] = [
  [0, 10.2], [89, 10.2], [92, 9.6], [198, 9.6], [201, 8.8], [386, 8.8], [389, 9.8], [495, 9.8],
  [498, 9.6], [644, 9.6], [647, 9.0], [888, 9.0], [891, 9.0], [1260, 9.0], [1263, 9.2],
  [1346, 9.2], [1349, 9.8], [1461, 9.8], [1464, 9.8], [1604, 9.8], [1607, 9.6], [1746, 9.6],
  [1749, 9.6], [2198, 9.6], [2201, 9.8], [2312, 9.8],
];
export const rakaAt = (f: number): CharState => ({
  x: lerpKeys(RAKA_X, f), y: 0, z: lerpKeys(RAKA_Z, f), mode: "stand",
});
// TOMMY (on foot).
const TOMMY_X: [number, number][] = [
  [0, 2.8], [89, 2.8], [92, 2.2], [198, 2.2], [201, 2.2], [386, 2.2], [389, 2.2], [495, 2.2],
  [498, 1.5], [644, 1.5], [647, 2.5], [783, 2.5], [786, 1.8], [888, 1.8], [891, 1.8], [1260, 1.8],
  [1263, 1.8], [1346, 1.8], [1349, 3.5], [1461, 3.5], [1464, 2.2], [1604, 2.2], [1607, 2.6],
  [1746, 2.6], [1749, 2.6], [2198, 2.6], [2201, 2.0], [2312, 2.0],
];
const TOMMY_Z: [number, number][] = [
  [0, 10.2], [89, 10.2], [92, 10.2], [198, 10.2], [201, 10.4], [386, 10.4], [389, 10.4], [495, 10.4],
  [498, 9.8], [644, 9.8], [647, 10.5], [783, 10.5], [786, 9.8], [888, 9.8], [891, 9.8], [1260, 9.8],
  [1263, 9.8], [1346, 9.8], [1349, 10.2], [1461, 10.2], [1464, 10.4], [1604, 10.4], [1607, 10.2],
  [1746, 10.2], [1749, 10.2], [2198, 10.2], [2201, 10.0], [2312, 10.0],
];
export const tommyAt = (f: number): CharState => ({
  x: lerpKeys(TOMMY_X, f), y: 0, z: lerpKeys(TOMMY_Z, f), mode: "stand",
});
// ŽIŽKA (S3 only): stands ON the hero wagon (yOff 1.3 = wagon bed height).
export const zizkaAt = (_f: number): CharState => ({ x: 0, y: 1.3, z: 4.6, mode: "stand" });
export const zizkaVisible = (f: number): boolean => f >= 201 && f < 389;
// LEAD KNIGHT (lane 0, Hospitaller): rides S6/S8/S9 until the crash
// (f1080: topples into the mud — on foot, shocked, at (-3.2, 3.8)).
export const knightAt = (f: number, lane: number): CharState => {
  const h = horseAt(f, lane);
  if (h) {
    if (lane === 0 && f >= 1080) return { x: -3.2, y: 0, z: 3.8, mode: "stand" };
    return { x: h.x, y: 0.95, z: h.z, mode: "sit" };
  }
  if (f >= 1080 && f < 1749) {
    const P: [number, number][] = [[-3.2, 3.8], [-5.0, 1.5], [-4.0, 5.2], [-6.0, 0.0]];
    return { x: P[lane][0], y: 0, z: P[lane][1], mode: "stand" };
  }
  if (f >= 201 && f < 647) {
    const spots = STANDING_SPOTS[1];
    const sp = spots[Math.min(lane, spots.length - 1)];
    return { x: sp[1], y: 0.95, z: sp[2], mode: "sit" };
  }
  return { x: 0, y: 0, z: 0, mode: "stand" };
};
export const rivalAt = (f: number): CharState => knightAt(f, 1);
export const bgJockeyAt = (f: number, lane: number): CharState => knightAt(f, lane);
export const knightVisible = (f: number): boolean =>
  (f >= 0 && f < 647) || (f >= 647 && f < 1749);
export const rivalVisible = (f: number): boolean => knightVisible(f);
export const bgJockeyVisible = (f: number): boolean => knightVisible(f);
export const knightFallen = (f: number): boolean => f >= 1080 && f < 1749;
// HUSSITE CROWD (2.98D, varied peasant tunics).
export const HUSSITE_S3: [number, number][] = [
  [-4, 9.0], [-2, 10.5], [3, 9.2], [5, 10.6], [-6, 8.6], [6, 9.0],
  [-3, 11.2], [4, 11.0], [-5, -2.5], [3, -2.8], [-1, -3.2], [5, -2.5], // north-side crowd stands ON the dam road (f300: they stood in the pond)
];
export const HUSSITE_S12: [number, number][] = [
  [1, 9.4], [3, 10.4], [5, 9.2], [2, 11.0], [6, 10.6], [4, 8.8],
  [7, 9.6], [0, 10.8], [8, 10.2], [3, 9.0], [9, 9.8], [5, 11.2],
]; // v2 FIX: cluster shifted west x 3..12 -> 0..9 so the S12 crane (target [4,0,7]) actually frames the marchers
export const HUSSITE_S14: [number, number][] = [
  [-1.5, 8.4], [2.5, 8.6], [-2.5, 10.2], [3.5, 10.8], [-0.5, 11.2],
  [4.5, 9.4], [-3.5, 9.2], [1.5, 11.4],
];
export const CROWD_JOCKEYS: [number, number][] = HUSSITE_S14;
export const rakaVisible = (f: number): boolean =>
  (f >= 0 && f < 1749) || (f >= 2201 && f < 2312);
export const tommyVisible = (f: number): boolean =>
  (f >= 92 && f < 1749) || (f >= 2201 && f < 2312);
export const jockeyCrowdVisible = (f: number): boolean => f >= 1607 && f < 1749;
export const ridingNow = (f: number): boolean => horseAt(f, 0) !== null;
// compat (world.ts/cast.ts import some earlier-video names)
export const rookAt = tommyAt; export const mollyAt = rakaAt; export const bartyAt = tommyAt; export const feyAt = tommyAt; export const clarkAt = tommyAt; export const skinnerAt = tommyAt;
export const rookVisible = tommyVisible; export const mollyVisible = rakaVisible; export const bartyVisible = tommyVisible; export const feyVisible = tommyVisible; export const clarkVisible = tommyVisible; export const skinnerVisible = tommyVisible;
export const jakeAt = rakaAt; export const lenaAt = tommyAt; export const jakeVisible = rakaVisible; export const lenaVisible = tommyVisible;
export const siffreAt = (f: number): CharState => tommyAt(f);
export const timAt = (f: number): CharState => rakaAt(f);
export const siffreVisible = (f: number): boolean => tommyVisible(f);
export const timVisible = (f: number): boolean => rakaVisible(f);
export const nelsonAt = (f: number): CharState => tommyAt(f);
export const auditorAt = (f: number): CharState => rakaAt(f);
export const leoAt = (f: number): CharState => rakaAt(f);
export const alexAt = (f: number): CharState => tommyAt(f);
export const travelerAt = (f: number): CharState => rakaAt(f);
export const novaAt = (_f: number): CharState => ({ x: 0, y: 0, z: 0, mode: "stand" });
export const novaVisible = (_f: number): boolean => false;
export const repAt = (_f: number): CharState => ({ x: 0, y: 0, z: 0, mode: "stand" });
export const copyAt = (f: number): CharState => tommyAt(f);
export const walkerAt = (_i: number, _f: number): CharState => ({ x: 0, y: 0, z: 0, mode: "stand" });
export const walkerPhase = (_i: number, _f: number): number => 0;
export const pattAt = (f: number): CharState => tommyAt(f);
export const pattPhase = (_f: number): number => 0;
export const hammerK = (_f: number): number => 0;
export const STRIKE_FRAMES: number[] = [];
export const SMITH_X = 0; export const SMITH_Z = 3.4;
export const SIGN_X = 0;
export const ANVIL_X = -1.2; export const ANVIL_Z = -0.8;
export const bartyFallen = (_f: number): boolean => false;
export const emperorAt = (_f: number): CharState => ({ x: 0, y: 0, z: -9.3, mode: "sit" });
export const emperorVisible = (_f: number): boolean => false;
export const historianAt = (_f: number): CharState => ({ x: 5.7, y: 0, z: -0.6, mode: "stand" });
export const historianVisible = (_f: number): boolean => false;
export const messengerAt = (f: number): CharState => rakaAt(f);
export const messengerVisible = (_f: number): boolean => false;
export const messengerRiding = (_f: number): boolean => false;
export const CROWD_N = 12;
export const crowdAt_pos = (i: number): [number, number, number] => {
  const P = HUSSITE_S3[i % HUSSITE_S3.length];
  return [P[0], P[1], 0];
};
export const crowdPirate = (i: number): boolean => i < 30;
export const crowdSide = (i: number): boolean => i % 2 === 0;
export const crowdCard = (i: number): string => (i % 3 === 0 ? "LOAD" : i % 3 === 1 ? "DUCK" : "CHEER");

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night" | "silver";
export type Crowd = "hook" | "chain" | "wide" | "debate1" | "debate1b" | "cavalry" | "debate2" | "charge" | "crash" | "marsh" | "shout" | "sunset" | "debate3" | "crowd" | "mechanism" | "analogy" | "aftermath" | "finale";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number; sunAz?: number; sunEl?: number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 92, light: "day", crowd: "hook", tau: (t) => t },
  { id: 2, a: 92, b: 201, light: "day", crowd: "chain", tau: (t) => t },
  { id: 3, a: 201, b: 389, light: "day", crowd: "wide", tau: (t) => t },
  { id: 4, a: 389, b: 498, light: "day", crowd: "debate1", tau: (t) => t },
  { id: 5, a: 498, b: 647, light: "day", crowd: "debate1b", tau: (t) => t },
  { id: 6, a: 647, b: 786, light: "day", crowd: "cavalry", tau: (t) => t },
  { id: 7, a: 786, b: 891, light: "day", crowd: "debate2", tau: (t) => t },
  { id: 8, a: 891, b: 1031, light: "day", crowd: "charge", tau: (t) => t },
  { id: 9, a: 1031, b: 1146, light: "day", crowd: "crash", tau: (t) => t },
  { id: 10, a: 1146, b: 1263, light: "day", crowd: "marsh", tau: (t) => t },
  { id: 11, a: 1263, b: 1349, light: "day", crowd: "shout", tau: (t) => t },
  { id: 12, a: 1349, b: 1464, light: "golden", crowd: "sunset", tau: (t) => t },
  { id: 13, a: 1464, b: 1607, light: "golden", crowd: "debate3", tau: (t) => t },
  { id: 14, a: 1607, b: 1749, light: "golden", crowd: "crowd", tau: (t) => t },
  { id: 15, a: 1749, b: 1929, light: "golden", crowd: "mechanism", tau: (t) => t },
  { id: 16, a: 1929, b: 2056, light: "golden", crowd: "analogy", tau: (t) => t },
  { id: 17, a: 2056, b: 2201, light: "golden", crowd: "aftermath", tau: (t) => t },
  { id: 18, a: 2201, b: TOTAL, light: "golden", crowd: "finale", tau: (t) => t, sunAz: 8, sunEl: 8 },
];
export const XFADE: Record<number, number> = {};
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const lightAt = (f: number): Light => (f >= 1349 ? "golden" : "day");
export type LayerDef = { id: number; alpha: number; frame: number };
export const DISSOLVES: { cut: number; from: number; to: number; dur: number; start: number }[] = [
  { cut: 1349, from: 11, to: 12, dur: 30, start: 1349 },
];
export const layersAt = (f: number): LayerDef[] => {
  for (const d of DISSOLVES) {
    if (f >= d.start && f < d.start + d.dur) {
      const u = (f - d.start) / d.dur;
      return [
        { id: d.to, alpha: 1, frame: Math.max(f, d.cut) },
        { id: d.from, alpha: 1 - u, frame: Math.min(f, d.cut - 1) },
      ];
    }
  }
  return [{ id: shotAt(f).id, alpha: 1, frame: f }];
};
export const dawnBlendAt = (f: number): number => {
  if (f < 1349 || f >= 1379) return 0;
  return (f - 1349) / 30;
};

// ---------------- angle plan ----------------
export const BEATS: Beat[] = [
  { id: 1, kind: "hook" }, { id: 2, kind: "emosi" }, { id: 3, kind: "establishing" },
  { id: 4, kind: "emosi" }, { id: 5, kind: "emosi" }, { id: 6, kind: "aksi" },
  { id: 7, kind: "emosi" }, { id: 8, kind: "aksi" }, { id: 9, kind: "klimaks" },
  { id: 10, kind: "klimaks" }, { id: 11, kind: "klimaks" }, { id: 12, kind: "klimaks" },
  { id: 13, kind: "emosi" }, { id: 14, kind: "establishing" }, { id: 15, kind: "aksi" },
  { id: 16, kind: "emosi" }, { id: 17, kind: "klimaks" }, { id: 18, kind: "penutup" },
];
export const ANGLE_PLAN_AUTO: AngleChoice[] = anglePlan(BEATS);
export const ANGLE_PLAN: { id: number; angle: string; move: string; note: string }[] = [
  { id: 1, angle: "low CU", move: "lowAngle", note: "hook — RAKA BIG (60-70%+) + flail raised, hero wagon behind his shoulder, cavalry + dust in the distance" },
  { id: 2, angle: "medium", move: "pushIn3d (az -18, dist 4.2->3.6)", note: "chain — Raka holds the taut iron chain to the next wagon; Tommy behind, hands on hips; ponds behind" },
  { id: 3, angle: "wide establishing high", move: "pushIn3d (az 10, elev 18, dist 16->14)", note: "dam + 12 wagons chained + two ponds + village + hills; Žižka on the hero wagon; Hussite crowd around" },
  { id: 4, angle: "medium two-shot", move: "pushIn3d (az -20)", note: "debate 1 — RAKA dialog (lip-sync) slaps the wagon board proudly, points along the wagon line; Tommy arms crossed" },
  { id: 5, angle: "medium", move: "pushIn3d (az 18)", note: "debate 1b — TOMMY dialog (lip-sync) points at the approaching cavalry dust, shakes his head; Raka bows briefly" },
  { id: 6, angle: "side-tracking telephoto", move: "trackingSide (speed = horse speed)", note: "cavalry arrives — MANY layered knights gallop toward the dam, steel shining, lances down, big dust; hero wagon small at the end of the road" },
  { id: 7, angle: "medium", move: "pushIn3d (az -12)", note: "debate 2 — TOMMY dialog (lip-sync) laughs + dismissive wave toward the cavalry; pond behind" },
  { id: 8, angle: "side-tracking long", move: "trackingSide (follows lead horse)", note: "charge 1 — 300 Hospitallers thunder along the narrow dam straight for Raka's wagon; pond water left + right" },
  { id: 9, angle: "low angle snap", move: "pushIn3d snap expoOut (t80 0.23)", note: "crash — lead horse slams the wagon boards (chest touches boards, front legs up), wood HOLDS, knight topples into the mud" },
  { id: 10, angle: "high angle crane", move: "pushIn3d (elev 28, dist 15->13)", note: "marsh — 400 cavalry sunk to their knees in the drained Škaredý marsh, mud splashing, knights dismounting; wagons dry on the dam" },
  { id: 11, angle: "close-up", move: "pushIn3d snap expoOut (t80 0.23)", note: "shout — RAKA dialog (lip-sync) 'Hold the chain!', chain/flail raised; Hussites hold the wagon behind" },
  { id: 12, angle: "wide golden crane", move: "craneUp (h 2->6, dist 14)", note: "sunset — orange sun over the pond; Hussites march away toward Tábor; thin BLUE fog rises at the tail" },
  { id: 13, angle: "medium two-shot golden", move: "pushIn3d (az -25)", note: "debate 3 — TOMMY dialog (lip-sync) doubt turns to wonder, slaps the wagon board; Raka smiles holding his flail; fallen knight + marsh horse behind" },
  { id: 14, angle: "wide pull-back golden", move: "pushIn3d (dist 8.5->9.5)", note: "luckily/unlucky — 8+ Hussites (2.98D) crowd Raka's wagon, pointing at the dam + pond; Tommy shrugs beside him" },
  { id: 15, angle: "macro orbit", move: "orbit3d (r 3.2, arc 40)", note: "mechanism — hero wagon BIG: slanted boards + iron plates + shooting holes + chain; crossbow fires from a loophole, then the houfnice in the gap FLASHES" },
  { id: 16, angle: "macro push-in golden", move: "pushIn3d (az -50, dist 4.5->3.8)", note: "analogy — truck parked across a highway, queue of cars stopped behind it (red tail lights); road sign + asphalt" },
  { id: 17, angle: "crane wide golden", move: "craneUp (h 2->6, dist 13)", note: "aftermath — wagon train crosses the hill in golden hour (wagons + Hussites + banner), village below; NO text on screen" },
  { id: 18, angle: "slow push-in (REST)", move: "pushIn3d then STATIC f2250-2312", note: "callback — Raka from BEHIND (full back) gazing at the dam + golden sunset; Tommy beside; CTA VOICE; ONE TRUE REST >=1 s before CTA" },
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
const trackFn = (f0: number, lane: number) => (t: number): [number, number, number] => {
  const h = horseAt(Math.round(f0 + t * FPS), lane);
  return h ? [h.x, 0, h.z] : [0, 0, LANE_Z[lane]];
};
const S1 = toCamFn(lowAngle([0, 0, 10.2], 2.2, 1.15, { azDeg: 10, lookY: 1.15, fov: 48, creep: 0.08 }), 0, 92);
const S2 = toCamFn(pushIn3d([1.4, 0, 9.9], 5.2, 4.6, 3.5, { azDeg: -18, elevDeg: 6, lookY: 1.1, fov: 50 }), 92, 109); // target = midpoint Raka/Tommy so BOTH stay in frame (f150: Tommy was cut)
const S3 = toCamFn(pushIn3d([0, 0, 2], 16, 14, 5.5, { azDeg: 10, elevDeg: 18, lookY: 1.0, fov: 52 }), 201, 188);
const S4 = toCamFn(pushIn3d([1.5, 0, 10.1], 4.6, 4.2, 3.2, { azDeg: -20, elevDeg: 5, lookY: 1.2, fov: 46 }), 389, 109);
const S5 = toCamFn(pushIn3d([1.5, 0, 10.1], 4.2, 3.8, 2.9, { azDeg: 18, elevDeg: 5, lookY: 1.2, fov: 46 }), 498, 149);
const S6 = toCamFn(trackingSide(trackFn(647, 0), 3.46, 139 / FPS, { dir: "x", sideDist: 18, side: "right", eyeH: 9, lookY: 1.5, fov: 46 }), 647, 139); // v2 FIX (f700 v2 STILL only ~3 horses): sideDist 13->18 + fov 38->46 widens horizontal coverage ~5.8m -> ~9.3m so lanes 0-3 + tightened extras fit; the v1 "widening" (20->13) went the WRONG way — closer = narrower
const S7 = toCamFn(pushIn3d([1.8, 0, 9.8], 4.2, 3.8, 3.0, { azDeg: -12, elevDeg: 5, lookY: 1.2, fov: 46 }), 786, 105);
const S8 = toCamFn(trackingSide(trackFn(891, 0), 6.3, 140 / FPS, { dir: "x", sideDist: 18, side: "right", eyeH: 9, lookY: 1.5, fov: 46 }), 891, 140); // same widening as S6 (f950 v2 STILL only ~3 horses — pack + wall must both read)
const S9 = toCamFn(pushIn3d(trackFn(1031, 0), 9.5, 8.0, 4.13, { azDeg: -25, elevDeg: 16, lookY: 1.2, fov: 46 }), 1031, 115); // camera SOUTH-WEST, looking DOWN over the wall at the rearing horse (f1080 v1: hero wagon filled the frame and hid the crash)
const S10 = toCamFn(pushIn3d([32, 0, 1], 12, 10.5, 4.0, { azDeg: -20, elevDeg: 30, lookY: 0.5, fov: 52 }), 1146, 117); // closer: f1200 v1 horses were small and the foreground mud was empty
const S11 = toCamFn(pushIn3d([0.5, 0, 9.2], 3.4, 2.9, 2.4, { azDeg: 20, elevDeg: 6, lookY: 1.25, fov: 46 }), 1263, 86);
const S12 = toCamFn(craneUp([4, 0, 7], 2.0, 6.0, 115 / FPS, { dist: 17, azDeg: -30, lookY: 1.5, fov: 52 }), 1349, 115); // v2 FIX (f1400 v2: marchers x 3..12 were out of frame right — camera looked at empty wagons): target shifted east to the march cluster + dist 17 so wagons + marching Hussites + pond + sunset all read
const S13 = toCamFn(pushIn3d([1.5, 0, 10.1], 4.6, 4.2, 3.0, { azDeg: -25, elevDeg: 5, lookY: 1.2, fov: 46 }), 1464, 143);
const S14 = toCamFn(pushIn3d([0.8, 0, 9.8], 8.5, 9.5, 3.5, { azDeg: -12, elevDeg: 6, lookY: 1.15, fov: 52 }), 1607, 142);
const S15 = toCamFn(orbit3d([0, 0, 3.2], 4.0, 1.6, 10, 180 / FPS, { startAzDeg: 80, lookY: 0.9, fov: 44 }), 1749, 180); // v5 FIX (f1800 v4 MASIH dinding datar: kamera di SELATAN melihat muka selatan gerobak paling selatan (z 6.4) — celah antar-gerobak menghadap TIMUR-BARAT (sumbu slot = x), jadi dari selatan celah tidak pernah terlihat): orbit dari TIMUR (az 80→90) melihat LURUS ke dalam slot: mulut celah 1,1 m di tengah frame, houfnice + flash + crossbow + rantai di dalamnya, end-board + roda gerobak membingkai kiri-kanan
const S16 = toCamFn(pushIn3d([2, 0, 1.0], 16, 15, 2.6, { azDeg: -40, elevDeg: 12, lookY: 1.2, fov: 46 }), 1929, 127); // v2 FIX (f2000 v2 STILL a flat pink box: dist 8->7 was CLOSER, not pulled back — a 7m truck cannot fit in a 3.4m-wide frame): dist 16->15 fits truck + bed + queued cars
const S17 = toCamFn(craneUp([0, 0, 4], 2.0, 6.0, 145 / FPS, { dist: 13, azDeg: -55, lookY: 1.2, fov: 52 }), 2056, 145);
const S18a = toCamFn(pushIn3d([1.3, 0, 9.9], 6.5, 6.0, 4.0, { azDeg: 15, elevDeg: 4, lookY: 1.3, fov: 46 }), 2201, 49);
const S18b = toCamFn(pushIn3d([1.3, 0, 9.9], 6.0, 6.0, 4.0, { azDeg: 15, elevDeg: 4, lookY: 1.3, fov: 46 }), 2250, 62);

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1 }],
  2: [{ f: 92, s: S2 }],
  3: [{ f: 201, s: S3 }],
  4: [{ f: 389, s: S4 }],
  5: [{ f: 498, s: S5 }],
  6: [{ f: 647, s: S6 }],
  7: [{ f: 786, s: S7 }],
  8: [{ f: 891, s: S8 }],
  9: [{ f: 1031, s: S9 }],
  10: [{ f: 1146, s: S10 }],
  11: [{ f: 1263, s: S11 }],
  12: [{ f: 1349, s: S12 }],
  13: [{ f: 1464, s: S13 }],
  14: [{ f: 1607, s: S14 }],
  15: [{ f: 1749, s: S15 }],
  16: [{ f: 1929, s: S16 }],
  17: [{ f: 2056, s: S17 }],
  18: [{ f: 2201, s: S18a }, { f: 2250, s: S18b }],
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
