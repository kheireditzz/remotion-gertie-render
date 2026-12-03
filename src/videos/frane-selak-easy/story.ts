// Timeline of the Frane Selak short — "He Fell Out of a Plane and Walked Away Smiling"
// (Video 42, True Toon Tales).
// Vertical 9:16, 720x1280, 30 fps, 2501 frames (83.35 s voice, words.json:
// ~/cartoon-shorts-10/frane-selak/voice/words.json, 261 words, Casper EN speed 150).
// FINAL VOICE (3 Des 2026): re-recorded to fix the S3 stutter; "Frane made it out,
// barely scratched." replaces the doubled "Frane swam out".
// Shots timed to the voice words; camera grammar from the bridge short: continuous
// slow push-ins (creeping holds), smootherstep glides 18-40 f, big reframes are cuts,
// impacts are 7-frame kicks that flip sign every frame, no hand-held float, no
// whip-pans. Every visual reaction lands 0-3 frames before its word.
//
// KUALITAS REFERENSI — VIDEO ES PUTER (Kondo, 2 Des 2026): round smooth shapes
// (sphere tree canopies, big round character heads + full round bodies), characters
// BIG in frame (medium/close-up dominant, 60-70% frame height), warm soft light,
// harmonious palette, cameras wide -> medium -> close-up -> cutaway -> high angle ->
// golden hour. No sharp boxes, no facets.
//
// WORLD LAYOUT (metres, y=0 ground, front faces +z):
// - The hayfield at the origin: the big haystack at (0,0,-6), the farmhouse at
//   (-14,0,-16), the field path where Frane walks forward smiling (S1c).
// - The icy river along z=-48..-36: the railway track at z=-33, the train at
//   (-8,0,-33) tilting into the river; the bus road at z=-30, the 1966 bus at
//   (32,0,-30) skidding into the river.
// - The sky: the plane flies at y=26, z=-60 (S3a); the door tears off, Frane is
//   sucked out and tumbles down to the haystack.
// - The car-fire road along z=10: the 1970 car at (-10,0,10), the 1973 car at
//   (10,0,10); Frane runs FORWARD away from each burning car.
// - The Zagreb street at x=55 (along z): the 1995 bus approaches from z=2 and
//   knocks Frane down at (55,0,14).
// - The mountain cliff road along z=-55: the UN truck approaches from x=-70,
//   Frane's car at (-52,0,-55) plunges into the gorge (z=-75..-62, floor y=-28),
//   Frane clings to the big tree at the cliff edge (-47,0,-57).
// - The coin field at (-25,0,30): the big flipping coin + the crowd (S6).
// - The lottery square at (30,0,30): Frane's new house at (38,0,22), his boat at
//   (22,0,38), the family crowd (S7).
// - The garden at (0,0,48): the bench where old Frane sits with family, golden
//   hour (S8).
// Camera safety (Video 17 lesson): every tree trunk stands >= 5 m from every camera
// path — enforced at build time in world.ts (camClear) and verified by
// ~/workspace/cartoon-shorts-10/frane-selak/check-clearance.py.
//
// RIG CHECK (every script action: BISA, or "Stage it as" — skill 3d-video-studio):
// - "fell out of a plane, landed in a haystack" -> HOOK: Frane TUMBLING in the sky
//   (card tilted/rolling, arms up) -> CUT to him sitting up in the big haystack,
//   smiling — BISA (fall = pose + camera glide; haystack = big 3D dome prop;
//   sitting up = sit mode).
// - "train jumped the tracks and plunged into an icy river" -> train on a
//   riverside track, tilting into the river + white splash foam; Frane swimming
//   to shore (card bobbing waist-deep in the water) — BISA.
// - "door tore open, sucked out of the plane" -> plane in the sky, door panel
//   flying off tumbling, Frane tumbling out — BISA (door = small panel prop).
// - "bus skidded into a river" -> bus tilting off the riverside road into the
//   water + splash — BISA (bus = 3D box vehicle).
// - "cars catching fire, flames through the air vents" -> car with orange flame
//   cones + grey smoke rising, Frane RUNNING AWAY FORWARD (position advances
//   along the road, never treadmill) — BISA.
// - "a bus knocked him down" -> city street, bus approaching, Frane knocked
//   flat then sitting up dazed — STAGE IT AS (rig flat 2D cannot lie prone;
//   sit mode on the ground).
// - "dodged a truck, jumped from his car, watched it plunge, clinging to a
//   tree" -> mountain road, truck coming, Frane jumps out (card leaps with a
//   hop arc), car falls into the gorge (drops away + tilts), Frane hugging the
//   tree trunk on the cliff edge — BISA.
// - "won the lottery" -> Frane holding up the lottery ticket ("paper" prop) +
//   golden coin burst around him, family crowd cheering — BISA.
// - "gave most of it away" -> Frane handing coins to family members, smiling —
//   BISA (armTo + coin props moving to recipients, staged as a burst + crowd).
// - "died in his own bed" -> DO NOT show death; show old Frane smiling on a
//   garden bench with family, golden hour — BISA (old Frane = same card, grey
//   hair + moustache, sitting on a bench).
//
// TABEL KONTINUITAS (every change happens ON SCREEN in the named setup):
// - the haystack: in the hook (S1, Frane sits up in it) -> again in S3b (the
//   hospital wake-up line, same prop, same field) -> gone after S3.
// - the train: S2 only (on the track, then tilted half-submerged in the river)
//   -> gone after S2.
// - the plane: S1a (tiny in the hook sky) + S3a (door + sucked out + distant
//   crash smoke) -> gone after S3.
// - the buses: S3c (the 1966 bus, in the river) and S4c (the 1995 Zagreb bus,
//   a different bus on a city street) — never the same bus twice.
// - Frane's cars: 1970 car (burns) -> 1973 car (burns) -> 1996 car (falls into
//   the gorge) — three different cars, each destroyed on screen.
// - the cliff tree: appears only in S4d (the cliff edge, Frane clings to it) —
//   introduced in the same shot he grabs it.
// - the lottery ticket: S7 only — appears in Frane's hand, then handed to
//   family (S7b).
// - story object: LUCK ITSELF — the disasters are the beats; the ticket is the
//   payoff. Frane is the one-man show in every shot.
export const FPS = 30;
export const TOTAL = 2501;
export const D0 = 0; // ground (m)
export const HAYSTACK: V3 = [0, 0, -6]; // the big haystack (hook + wake-up)
export const FARMHOUSE: V3 = [-14, 0, -16]; // farmhouse by the hayfield
export const TRAIN: V3 = [-8, 0, -33]; // the 1962 train on the riverside track
export const BUS_RIVER: V3 = [32, 0, -30]; // the 1966 bus on the riverside road
export const CAR1: V3 = [-10, 0, 10]; // the 1970 car (burns)
export const CAR2: V3 = [10, 0, 10]; // the 1973 car (burns)
export const ZAGREB: V3 = [55, 0, 12]; // the Zagreb street centre
export const BUS_CITY: V3 = [55, 0, 6]; // the 1995 bus (approaches from z=2)
export const FRANE_CITY: V3 = [55, 0, 14]; // Frane on the Zagreb street
export const TRUCK: V3 = [-64, 0, -55]; // the UN truck on the mountain road
export const CAR3: V3 = [-52, 0, -55]; // the 1996 car (plunges into the gorge)
export const TREE_CLIFF: V3 = [-47, 0, -57]; // the tree Frane clings to
export const COIN_FIELD: V3 = [-25, 0, 30]; // the coin-flip field
export const SQUARE: V3 = [30, 0, 30]; // the lottery square
export const LOTTERY_HOUSE: V3 = [38, 0, 22]; // the house Frane bought
export const BOAT: V3 = [22, 0, 38]; // the boat Frane bought
export const GARDEN: V3 = [0, 0, 48]; // the golden garden
export const BENCH: V3 = [0, 0, 48]; // the bench old Frane sits on
export const FRANE_HAY: V3 = [0, 0, -3.2]; // Frane sitting in the haystack
export const FRANE_RIVER: V3 = [-2, 0, -31]; // Frane swimming ashore (train river)
export const FRANE_BUS: V3 = [28, 0, -29.5]; // Frane swimming out (bus river)
export const FRANE_SQUARE: V3 = [30, 0, 30]; // Frane in the lottery square
export const FRANE_COIN: V3 = [-25, 0, 30]; // Frane in the coin field
export const FRANE_GARDEN: V3 = [0, 0, 46]; // old Frane on the garden bench
export const ENDCARD_START = TOTAL - 150; // last 5 s: Subscribe + Like + Share (visual only)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- story beats (frames at 30 fps, from words.json — FINAL voice) ----------------
export const HE = 0;           // "He" 0.00 s — hook punch word
export const FELL = 11;        // "fell" 0.38 s
export const PLANE = 23;       // "plane" 0.78 s
export const LANDED = 50;      // "landed" 1.66 s
export const HAYSTACK_W = 61;  // "haystack," 2.02 s
export const SMILING = 91;     // "smiling." 3.02 s
export const HIS = 119;        // "His" 3.96 s — name line
export const FRANE = 136;      // "Frane" 4.54 s
export const SELAK = 143;      // "Selok," 4.76 s (whisper heard "Selak")
export const MUSIC = 167;      // "music" 5.58 s
export const TEACHER = 173;    // "teacher," 5.78 s
export const DEATH = 194;      // "death" 6.46 s
export const KEPT = 199;       // "kept" 6.64 s
export const BECAUSE = 220;    // "because" 7.34 s — the motif lands before 10 s
export const LUCK = 230;       // "luck" 7.68 s
export const LOVED = 238;      // "loved" 7.92 s
export const HIM = 249;        // "him." 8.30 s
export const IN1962 = 279;     // "1962," 9.30 s — start of the setting
export const TRAIN_W = 311;    // "train" 10.36 s
export const SARAJEVO = 322;   // "Sarajevo" 10.72 s
export const JUMPED = 338;     // "jumped" 11.26 s — the train leaves the track
export const TRACKS = 353;     // "tracks" 11.78 s
export const PLUNGED = 365;    // "plunged" 12.16 s — the train hits the river
export const ICY = 385;        // "icy" 12.82 s
export const RIVER_W = 391;    // "river," 13.02 s
export const SEVENTEEN = 416;  // "17" 13.86 s
export const DROWNED = 435;    // "drowned." 14.50 s
export const FRANE2 = 460;     // "Frane" 15.34 s — he swims ashore
export const SWAM = 469;       // "Swamishore," 15.64 s (whisper merged "swam ashore")
export const ASHORE = 469;     // (same token as SWAM)
export const ARM = 496;        // "arm" 16.54 s
export const BROKEN = 500;     // "broken," 16.66 s
export const FREEZING = 518;   // "freezing." 17.28 s
export const AYEAR = 543;      // "A" 18.10 s — start of the action
export const LATER = 551;      // "later," 18.38 s
export const FLEW = 572;       // "flew." 19.06 s
export const DOOR = 599;       // "door" 19.96 s — the door tears open
export const TORE = 602;       // "tore" 20.08 s
export const OPEN = 608;       // "open," 20.28 s
export const SUCKED = 637;     // "sucked" 21.22 s — Frane is sucked out
export const OUT = 643;        // "out." 21.42 s
export const PLANECRASH = 665; // "The" 22.16 s — the plane crashes
export const CRASHED = 676;    // "crashed," 22.54 s
export const KILLING = 694;    // "killing" 23.14 s
export const NINETEEN = 698;   // "19" 23.26 s
export const WOKE = 742;       // "woke" 24.72 s — hospital wake-up
export const HOSPITAL = 755;   // "hospital" 25.18 s
export const SAVED = 766;      // "saved" 25.52 s
export const HAYSTACK2 = 787;  // "haystack." 26.24 s
export const THEN1966 = 818;   // "Then," 27.26 s — the 1966 bus
export const BUS_W = 867;      // "bus" 28.90 s
export const SKIDDED = 872;    // "skidded" 29.06 s — the bus leaves the road
export const RIVER2 = 891;     // "river," 29.70 s
export const FOUR = 916;       // "four" 30.52 s
export const DROWNED2 = 919;   // "drowned." 30.64 s
export const SWAMOUT = 949;    // "Frane" 31.64 s — he made it out
export const BARELY = 982;     // "barely" 32.74 s
export const SCRATCHED = 988;  // "scratched." 32.92 s
export const CARS = 1021;      // "His" 33.86 s — start of the snap
export const FIRE = 1043;      // "fire." 34.76 s
export const Y1970 = 1068;     // "1970," 35.60 s — car 1 catches fire
export const THEN1973 = 1093;  // "then" 36.44 s
export const Y1973 = 1100;     // "1973," 36.66 s — car 2 catches fire
export const FLAMES = 1136;    // "flames" 37.88 s
export const VENTS = 1155;     // "vents." 38.50 s
export const Y1995 = 1183;     // "1995," 39.44 s — the 1995 bus
export const BUS2 = 1214;      // "bus" 40.48 s
export const KNOCKED = 1220;   // "knocked" 40.66 s — the bus hits him
export const DOWN = 1231;      // "down," 41.04 s
export const Y1996 = 1261;     // "1996," 42.02 s — the 1996 cliff
export const DODGED = 1291;    // "dodged" 43.04 s
export const TRUCK_W = 1303;   // "truck," 43.44 s
export const JUMPED_W = 1318;  // "jumped" 43.94 s — Frane jumps from his car
export const CAR_W = 1330;     // "car," 44.34 s
export const WATCHED = 1346;   // "watched" 44.86 s
export const PLUNGE = 1356;    // "plunge" 45.20 s — the car goes over the edge
export const FEET = 1364;      // "300" 45.46 s
export const CLINGING = 1403;  // "clinging" 46.78 s — Frane clings to the tree
export const TREE_W = 1416;    // "tree." 47.20 s
export const LUCKILY = 1442;   // "Luckily," 48.06 s — start of the deadpan
export const SURVIVED = 1460;  // "survived" 48.68 s
export const SEVEN = 1478;     // "seven" 49.26 s
export const DISASTERS = 1487; // "disasters." 49.56 s
export const UNLUCKILY = 1520; // "Unluckily," 50.68 s
export const FRIENDS = 1541;   // "friends" 51.36 s
export const STOPPED = 1547;   // "stopped" 51.56 s
export const CARS2 = 1567;     // "cars" 52.22 s
export const HIM2 = 1579;      // "him." 52.64 s
export const SO = 1597;        // "So" 53.22 s — start of the explanation
export const LUCKIEST = 1615;  // "luckiest" 53.84 s
export const ALIVE = 1630;     // "alive" 54.32 s
export const UNLUCKIEST = 1655;// "unluckiest?" 55.18 s
export const HONESTLY = 1685;  // "Honestly," 56.16 s
export const RECORD = 1711;    // "record" 57.04 s
export const PROVED = 1725;    // "proved" 57.50 s
export const CRASH = 1743;     // "crash," 58.10 s
export const FLIP = 1770;      // "flip" 59.00 s — the coin flips
export const COIN = 1778;      // "coin" 59.26 s
export const TWENTY = 1783;    // "20" 59.42 s
export const HEADS = 1819;     // "Heads" 60.62 s
export const IMPOSSIBLE = 1849;// "impossible." 61.64 s
export const YET = 1878;       // "Yet" 62.60 s
export const BILLION = 1893;   // "billion" 63.10 s
export const PEOPLE = 1900;    // "people," 63.34 s
export const SOMEBODYS = 1917; // "somebody's" 63.90 s
export const STREAK = 1937;    // "streak" 64.58 s
export const HAPPEN = 1961;    // "happen." 65.38 s
export const THEN2003 = 1984;  // "Then," 66.14 s — start of the consequence
export const LUCK2 = 2029;     // "luck" 67.62 s
export const PAID = 2030;      // "paid" 67.68 s
export const BACK = 2042;      // "back." 68.06 s
export const WON = 2071;       // "won" 69.04 s — the lottery
export const LOTTERY = 2081;   // "lottery," 69.38 s
export const MILLION = 2104;   // "million" 70.14 s
export const DOLLARS = 2111;   // "dollars." 70.36 s
export const BOUGHT = 2141;    // "bought" 71.38 s
export const HOUSE_W = 2148;   // "house" 71.60 s
export const BOAT_W = 2160;    // "boat," 72.00 s
export const GAVE = 2175;      // "gave" 72.50 s
export const AWAY = 2193;      // "away." 73.10 s
export const DIED = 2221;      // "died" 74.02 s — start of the callback
export const Y2016 = 2230;     // "2016" 74.32 s
export const EIGHTYSEVEN = 2257;// "87" 75.24 s
export const BED = 2290;       // "bed." 76.32 s
export const OLDAGE = 2314;    // "Old" 77.14 s
export const DISASTER = 2342;  // "disaster" 78.06 s
export const ESCAPED = 2364;   // "escaped." 78.80 s
export const UNLUCKIEST2 = 2397;// "unluckiest" 79.90 s
export const LUCKIEST2 = 2446; // "luckiest?" 81.54 s
export const YOU = 2470;       // "You" 82.34 s
export const DECIDE = 2479;    // "decide." 82.64 s — the last word

// ---------------- beat boundaries (frames) ----------------
// Hook 0-279 | Setting 279-551 | Action 551-1021 | Snap 1021-1441 |
// Deadpan 1441-1615 | Explanation 1615-2000 | Consequence 2000-2220 |
// Callback 2220-2501

// ---------------- animated world state (0..1, no pop-in anywhere) ----------------
/** white flash starts (flash + kick on impacts): hook end + train plunge +
 *  plane crash + bus skid + car fires + bus knock + car plunge */
export const FLASHES = [279, PLUNGED, CRASHED, SKIDDED, Y1970, Y1973, KNOCKED, PLUNGE];
/** white flash opacity for frame f (4-frame decay after each flash start) */
export const flashAt = (f: number): number => {
  let a = 0;
  for (const s of FLASHES) {
    const n = f - s;
    // CAPPED at 0.8 (was 1.0): a full-white frame reads as a glitch — the scene
    // must stay visible through the flash at every impact.
    if (n >= 0 && n < 4) a = Math.max(a, [0.8, 0.6, 0.35, 0.15][n]);
  }
  return a;
};
/** the 1962 train tilts off the track into the icy river (338-393f), then stays
 *  half-submerged (tilt 0.42 rad toward the river, sunk 1.1 m, slid 8 m into
 *  the water — the train must END UP in the river, not just lean on the track). */
export const trainTiltAt = (f: number): { tilt: number; y: number; z: number } => {
  const u = smooth((f - JUMPED) / 55);
  return { tilt: 0.42 * u, y: -1.1 * u, z: -33 - 8 * u };
};
/** the train's splash: white foam bursting where it hits the water (365-445f) */
export const trainSplashAt = (f: number): number => {
  if (f < PLUNGED || f >= 445) return 0;
  return smooth((f - PLUNGED) / 6) * (1 - smooth((f - 395) / 50));
};
/** the plane across the sky in S3a: flies +x at y=26, z=-60, then dives and
 *  crashes at the far end (x=45) after "crashed" (676f). */
export const planeAt = (f: number): { x: number; y: number; z: number; pitch: number } => {
  const u = clamp01((f - 551) / 151);
  const x = -45 + 90 * u;
  const dive = smooth((f - CRASHED) / 25);
  return { x, y: 26 - 24 * dive, z: -60, pitch: 0.5 * dive };
};
/** the plane door: attached until "door" (599f), then it tears off and tumbles
 *  down away from the plane, fading out by 670f. */
export const doorAt = (f: number): { x: number; y: number; z: number; rot: number; alpha: number } => {
  const p = planeAt(f);
  if (f < DOOR) return { x: p.x, y: p.y - 0.5, z: p.z + 1.2, rot: 0, alpha: 0 };
  const u = (f - DOOR) / 70;
  return {
    x: p.x - 3 - u * 6, y: p.y - 0.5 - u * u * 18, z: p.z + 1.2 + u * 4,
    rot: u * 9, alpha: clamp01((f - DOOR) / 4) * (1 - smooth((f - (DOOR + 50)) / 20)),
  };
};
/** Frane tumbling out of the plane (637-661f): falls from the plane toward the
 *  hayfield, spinning; the cut to the haystack (700f) takes over the landing. */
export const franeFallAt = (f: number): { x: number; y: number; z: number; roll: number; alpha: number } => {
  const p = planeAt(f);
  if (f < SUCKED) return { x: p.x, y: p.y, z: p.z, roll: 0, alpha: 0 };
  const u = (f - SUCKED) / 24;
  return {
    x: p.x + 2 + u * 4, y: p.y - u * u * 16, z: p.z + 6 + u * 10,
    roll: u * 4.5, alpha: clamp01((f - SUCKED) / 3) * (1 - smooth((f - (SUCKED + 18)) / 6)),
  };
};
/** the 1966 bus skids off the riverside road into the river (907-952f), then
 *  stays tilted, half-sunk at the bank. */
export const busSkidAt = (f: number): { z: number; tilt: number; y: number } => {
  const u = smooth((f - SKIDDED) / 45);
  return { z: -30 - 7 * u, tilt: 0.35 * u, y: -0.7 * u };
};
/** the bus's splash: white foam where it hits the water (872-947f) */
export const busSplashAt = (f: number): number => {
  if (f < SKIDDED || f >= 947) return 0;
  return smooth((f - SKIDDED) / 6) * (1 - smooth((f - (SKIDDED + 25)) / 50));
};
/** car fires: flame + smoke above each burning car.
 *  Windows: 1970 car (1068-1100f, S4a), 1973 car (1100-1183f, S4b). */
export type FlameWin = { a: number; b: number; pos: V3 };
const FLAME_WINS: FlameWin[] = [
  { a: Y1970, b: 1100, pos: [CAR1[0], 1.5, CAR1[2]] },
  { a: Y1973, b: 1183, pos: [CAR2[0], 1.5, CAR2[2]] },
];
export const flameAt = (f: number): { pos: V3; alpha: number } => {
  for (const w of FLAME_WINS) {
    if (f >= w.a && f < w.b) {
      const ain = smooth((f - w.a) / 5), aout = 1 - smooth((f - (w.b - 15)) / 15);
      return { pos: w.pos, alpha: ain * aout };
    }
  }
  return { pos: [0, 1.5, 0], alpha: 0 };
};
/** which car is burning at frame f (for the smoke column): 0 = none, 1 = car 1, 2 = car 2 */
export const burningCarAt = (f: number): number => (f >= Y1970 && f < 1100 ? 1 : f >= Y1973 && f < 1183 ? 2 : 0);
/** Frane runs FORWARD away from each burning car along the road (never treadmill).
 *  Run 1 (1970 car): x -7 -> 1, f 1068-1100 (a sprint). Run 2 (1973 car): x 13 -> 21, f 1100-1155. */
export const franeRunAt = (f: number, k: number): { x: number; z: number; moving: boolean } => {
  if (k === 0) {
    const u = smooth((f - Y1970) / 32);
    return { x: -7 + 8 * u, z: 10, moving: u < 0.995 };
  }
  const u = smooth((f - Y1973) / 55);
  return { x: 13 + 8 * u, z: 10, moving: u < 0.995 };
};
/** the 1995 Zagreb bus drives toward Frane (1183-1220f) and stops with its
 *  nose just short of him (centre z=9.5, front bumper z≈13.3, Frane at z=14).
 *  FIX 3 Des 2026 (Video 42 re-render): the bus used to drive to z=13, so its
 *  7.5 m body ran THROUGH Frane's spot and up to ~1 m from the S4c lens —
 *  frames t=41-42 s were nothing but a flat blue panel. Stopping at z=9.5
 *  keeps Frane between the camera and the bus for the whole shot, so he
 *  stays visible while the bus still reads as knocking him down (flash +
 *  kick + sit-dazed pose fire at KNOCKED, f=1220). */
export const busCityAt = (f: number): { z: number } => {
  const u = smooth((f - 1183) / 37);
  return { z: 2 + 7.5 * u };
};
/** the UN truck approaches on the mountain road (1261-1321f) and stops. */
export const truckAt = (f: number): { x: number } => {
  const u = smooth((f - Y1996) / 60);
  return { x: -70 + 8 * u };
};
/** Frane jumps from his car to the cliff tree (1318-1336f): a hop arc from the
 *  car door to the tree trunk, then he stays clinging to the tree. He lands on
 *  the CAMERA side of the trunk (NE, x -46.2, z -56.3 — 1.1 m from the trunk
 *  axis), so the trunk never hides him from the S4d2 camera. */
export const franeJumpAt = (f: number): { x: number; y: number; z: number; jumping: boolean } => {
  if (f < JUMPED_W) return { x: -51, y: 0, z: -54.2, jumping: false };
  const u = smooth((f - JUMPED_W) / 18);
  return {
    x: -51 + 4.8 * u, y: Math.sin(u * Math.PI) * 0.7, z: -54.2 - 2.1 * u,
    jumping: u < 0.995,
  };
};
/** Frane's 1996 car plunges into the gorge (1356-1411f): it drives forward to
 *  the cliff edge first (z -55 -> -62, still on the ground), THEN falls 28 m
 *  into the gorge (z -62 -> -69), tilting nose-down. Two phases so the car
 *  never clips through the flat ground strip between the road and the pit —
 *  a single slide+fall easing buries it underground for the first half. */
export const carPlungeAt = (f: number): { x: number; y: number; z: number; pitch: number; alpha: number } => {
  if (f < PLUNGE) return { x: CAR3[0], y: 0, z: CAR3[2], pitch: 0, alpha: 1 };
  const u = smooth((f - PLUNGE) / 55);
  const drive = smooth(Math.min(1, u * 2.2));
  const fall = smooth(Math.max(0, (u - 0.4) / 0.6));
  return {
    x: CAR3[0], y: -28 * fall, z: CAR3[2] - 7 * drive - 7 * fall, pitch: 0.7 * fall,
    alpha: 1,
  };
};
/** the big coin in S6a: spins in the sky above the crowd, bobbing gently;
 *  scales in at 1615f, out at 1983f (no pop-in anywhere). */
export const coinAt = (f: number): { y: number; rot: number; scale: number } => ({
  y: 6.5 + Math.sin(f * 0.06) * 0.3,
  rot: f * 0.09,
  scale: smooth((f - 1615) / 15) * (1 - smooth((f - 1983) / 17)),
});
/** smoke columns: the train smokes after the plunge (395-640f), the bus after
 *  the skid (912-1068f), the plane crash site smokes (676-805f), the gorge
 *  smokes after the car plunges (1356f on). */
export const trainSmokeU = (f: number) => (f < 395 ? 0 : (1 - smooth((f - 525) / 115)) * smooth((f - 395) / 30));
export const busSmokeU = (f: number) => (f < 912 ? 0 : (1 - smooth((f - 990) / 78)) * smooth((f - 912) / 30));
export const planeSmokeU = (f: number) => (f < 676 ? 0 : (1 - smooth((f - 750) / 55)) * smooth((f - 676) / 20));
export const gorgeSmokeU = (f: number) => (f < 1356 ? 0 : smooth((f - 1356) / 20));
/** in S5b the friends STEP BACK from Frane (1520-1560f) */
export const stepBackAt = (f: number, k: number): number => smooth((f - (UNLUCKILY + k * 10)) / 40) * 2.5;
/** Frane walks FORWARD through the hayfield in S1c (165-275f), smiling */
export const franeWalkAt = (f: number): { x: number; z: number; moving: boolean } => {
  const u = smooth((f - 165) / 110);
  return { x: -4 + 8 * u, z: 2, moving: u < 0.995 };
};

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night" | "silver";
export type Crowd = "hook" | "setting" | "action" | "snap" | "deadpan" | "explain" | "record" | "callback";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 279, light: "day", crowd: "hook", tau: (t) => t },        // hook: STOP SCROLL — tumbling in the sky, then the haystack
  { id: 2, a: 279, b: 551, light: "day", crowd: "setting", tau: (t) => t },   // setting: the train plunges into the icy river, Frane swims ashore
  { id: 3, a: 551, b: 1021, light: "day", crowd: "action", tau: (t) => t },   // action: the plane door, the haystack wake-up, the bus into the river
  { id: 4, a: 1021, b: 1441, light: "day", crowd: "snap", tau: (t) => t },    // snap: two car fires, the bus knock, the cliff plunge
  { id: 5, a: 1441, b: 1615, light: "day", crowd: "deadpan", tau: (t) => t }, // deadpan: luckily alive — unluckily, friends won't ride with him
  { id: 6, a: 1615, b: 2000, light: "day", crowd: "explain", tau: (t) => t }, // explanation: the big flipping coin + the crowd of billions
  { id: 7, a: 2000, b: 2220, light: "day", crowd: "record", tau: (t) => t },  // consequence: the lottery ticket + golden coins + giving it away
  { id: 8, a: 2220, b: TOTAL, light: "golden", crowd: "callback", tau: (t) => t }, // callback: golden garden, old Frane on the bench
];
/** crossfades (frames) at place/time changes; longer (18 f) at the callback echo */
export const XFADE: Record<number, number> = { 2: 8, 3: 8, 4: 8, 5: 8, 6: 8, 7: 8, 8: 18 };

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

// ---- framings (vertical 9:16: subjects centred, cameras close, characters 60-70% of frame height in medium/close-up) ----
// S1 hook — STOP SCROLL. S1a: Frane TUMBLING in the sky from frame 0, BIG.
// The camera sits 6.4 m back so the WHOLE tumble arc (he spins around his
// feet, head sweeping a 2.1 m circle) stays in frame — a closer camera cuts
// his head off at the bottom when he turns upside down. S1b (hard cut at
// f=68): Frane sitting up in the big haystack, smiling. S1c (glide at f=165):
// Frane walks FORWARD through the field, smiling — no establishing shot.
const S1a = (f: number) => dolly([0, 11.0, 2.4], [0, 11.6, -4], pushK(f, 0, 0.0008), { fov: 46 });
const S1b = (f: number) => dolly([0.8, 2.4, 1.2], [0, 1.7, -4.2], pushK(f, 68, 0.0018), { fov: 44 });
const S1c = (f: number) => { const p = franeWalkAt(f); return dolly([p.x, 2.0, p.z + 7], [p.x, 1.2, p.z], pushK(f, 165, 0.0012), { fov: 46 }); };
// S2 setting: the train on the riverside track, wide (S2a), then Frane swimming
// ashore at the bank, the tilted train behind him in the river (S2b)
const S2a = (f: number) => dolly([-17, 4, -21], [-8, 1, -33], pushK(f, 279, 0.001), { fov: 50 });
const S2b = (f: number) => dolly([2, 2.2, -24], [-2, 0.5, -31], pushK(f, 395, 0.0015), { fov: 46 });
// S3 action — three cuts. S3a: the plane in the sky — the camera tracks the
// plane as the door tears off and Frane is sucked out. The camera rides
// NORTH of the houses (z=-18, y=8) so no roof intrudes, tracks the plane's x
// at 0.85 so it never drifts out of frame, and follows the dive down (look y
// 22 -> 4) so the crash stays in frame instead of dropping out the bottom.
const S3a = (f: number) => { const p = planeAt(f); const dive = smooth((f - CRASHED) / 25); return dolly([p.x * 0.4, 8, -18], [p.x * 0.85, 22 - 18 * dive, -58], pushK(f, 551, 0.0008), { fov: 50 }); };
const S3b = (f: number) => dolly([-1.6, 2.2, 0.8], [0, 1.6, -4.2], pushK(f, 700, 0.0015), { fov: 44 });
const S3c1 = (f: number) => dolly([22, 3, -18], [32, 1, -32], pushK(f, 818, 0.0012), { fov: 48 });
const S3c2 = (f: number) => dolly([24, 2.2, -22], [28, 0.5, -30], pushK(f, 910, 0.0015), { fov: 46 });
// S4 snap — four cuts. S4a: the 1970 car burns, Frane runs FORWARD away from it.
// The camera rides AHEAD of Frane, looking back along the road, so the burning
// car stays in frame behind him — tracking him dead-on puts the fire (the
// reason he runs) out of frame. S4b: the 1973 car burns, Frane runs again.
// S4c: the Zagreb street — the bus approaches and knocks Frane down. S4d: the
// mountain cliff — the truck, the jump, the plunge, Frane clinging to the tree.
const S4a = (f: number) => { const p = franeRunAt(f, 0); return dolly([p.x + 7, 2.4, 14.5], [p.x - 2, 1.4, 10], pushK(f, 1021, 0.0012), { fov: 46 }); };
const S4b = (f: number) => { const p = franeRunAt(f, 1); return dolly([p.x + 7, 2.4, 14.5], [p.x - 2, 1.4, 10], pushK(f, 1100, 0.0012), { fov: 46 }); };
// S4c: the Zagreb street — the bus approaches and knocks Frane down.
// FIX 3 Des 2026: camera pulled back 1 m and out 1.5 m (was [49,2.2,18]) so
// the stopped bus (nose z≈13.3) stays a full bus-length from the lens and
// can never fill the frame; Frane (z=14) stays between camera and bus.
const S4c = (f: number) => dolly([48, 2.4, 19.5], [55, 1.2, 12], pushK(f, 1183, 0.0015), { fov: 46 });
const S4d1 = (f: number) => dolly([-44, 3, -44], [-54, 1.5, -55], pushK(f, 1261, 0.0012), { fov: 48 });
const S4d2 = (f: number) => dolly([-41, 4.5, -49], [-48.5, -4, -60], pushK(f, 1336, 0.0012), { fov: 52 });
// S4d3: straight down into the gorge — the car falls 300 feet, nose-down,
// into the smoke. A camera north of the pit cannot see below the rim (the
// ground occludes anything past the edge), so the fall gets its own cut.
const S4d3 = (f: number) => dolly([-50, 12, -61], [-52, -10, -66], pushK(f, 1381, 0.0012), { fov: 52 });
// S5 deadpan: Frane standing smiling in the square at "Luckily" (S5a), then the
// friends stepping back from him at "Unluckily" (S5b)
const S5a = (f: number) => dolly([27, 2, 36], [30, 1.2, 30], pushK(f, 1441, 0.0015), { fov: 46 });
const S5b = (f: number) => dolly([26, 2.5, 38], [30, 1.2, 30], pushK(f, 1520, 0.0012), { fov: 48 });
// S6 explanation: the big coin flipping in the sky above the crowd (S6a), then
// the crowd of people — the eight billion (S6b)
const S6a = (f: number) => dolly([-25, 3, 40], [-25, 6, 30], pushK(f, 1615, 0.001), { fov: 48 });
const S6b = (f: number) => dolly([-18, 4, 42], [-25, 1.2, 30], pushK(f, 1878, 0.001), { fov: 50 });
// S7 consequence: Frane holds the lottery ticket up, golden coins bursting (S7a),
// then Frane giving coins to his family, house + boat behind (S7b)
const S7a = (f: number) => dolly([27, 2, 36.5], [30, 1.3, 30], pushK(f, 2000, 0.0018, 0.004, 30), { fov: 44 });
const S7b = (f: number) => dolly([24, 3, 40], [30, 1.2, 30], pushK(f, 2135, 0.0012), { fov: 48 });
// S8 callback — echo of the hook in golden light: old Frane on the garden bench
// with family (S8a), then his smiling close-up at "unluckiest / luckiest" (S8b)
const S8a = (f: number) => dolly([-3, 2.5, 54], [0, 1.2, 47], pushK(f, 2220, 0.001), { fov: 48 });
const S8b = (f: number) => dolly([0.8, 1.8, 50.5], [0, 1.6, 47], pushK(f, 2397, 0.0018, 0.004, 30), { fov: 44 });

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 68, cut: true, s: S1b }, // hard cut: tumbling in the sky -> sitting up in the haystack
    { f: 165, dur: 28, s: S1c }, // glide: Frane walks forward through the field
  ],
  2: [
    { f: 279, s: S2a },
    { f: 395, cut: true, s: S2b },
  ],
  3: [
    { f: 551, s: S3a },
    { f: 700, cut: true, s: S3b },
    { f: 818, cut: true, s: S3c1 },
    { f: 910, cut: true, s: S3c2 },
  ],
  4: [
    { f: 1021, s: S4a },
    { f: 1100, cut: true, s: S4b },
    { f: 1183, cut: true, s: S4c },
    { f: 1261, cut: true, s: S4d1 },
    { f: 1336, cut: true, s: S4d2 },
    { f: 1381, cut: true, s: S4d3 }, // cut: down into the gorge for the fall
    { f: 1411, cut: true, s: S4d2 }, // cut back: Frane clinging to the tree
  ],
  5: [
    { f: 1441, s: S5a },
    { f: 1520, dur: 28, s: S5b },
  ],
  6: [
    { f: 1615, s: S6a },
    { f: 1878, dur: 30, s: S6b },
  ],
  7: [
    { f: 2000, s: S7a },
    { f: 2135, dur: 28, s: S7b },
  ],
  8: [
    { f: 2220, s: S8a },
    { f: 2397, dur: 28, s: S8b },
  ],
};

// impact kicks: the train plunge (365f), the plane crash (676f), the bus skid
// (872f), car fire 1 (1068f), car fire 2 (1100f), the bus knock (1220f), the car
// plunge (1356f). Flip sign every frame, decay over 7 f each.
const KICKS: [number, number][] = [
  [PLUNGED / FPS, 0.5],
  [CRASHED / FPS, 0.5],
  [SKIDDED / FPS, 0.5],
  [Y1970 / FPS, 0.4],
  [Y1973 / FPS, 0.4],
  [KNOCKED / FPS, 0.5],
  [PLUNGE / FPS, 0.5],
];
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
