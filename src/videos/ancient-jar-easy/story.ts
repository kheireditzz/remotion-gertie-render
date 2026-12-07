// Timeline of Video 98 — "The Ancient Jar That Warned an Empire" (Ricks Clips #130, True Toon Tales).
// Our version of Ricks Clips "The Ancient Jar That Warned an Empire"
// (https://www.youtube.com/watch?v=VS1Z_Q-Klt8, 2026-10-19, 1:05).
// Beat + shot order + framing + pacing follow the Ricks pattern (hook mustahil
// -> masalah tokoh -> ejekan -> snap -> debat -> payoff -> luckily-unluckily ->
// mekanisme -> analogi -> akibat -> callback + CTA); the script is ORIGINAL
// words, NOT a copy of the original narration. Facts (verified, see SCRIPT.md):
// Zhang Heng (78-139 M), astronomer of Emperor Shun, Eastern Han, presented the
// Houfeng Didong Yi ("Instrument for the Winds and the Motions of the Earth") at
// Luoyang in autumn 132 M. Bronze vessel ~2 m (8 chi), like a wine jar, 8 dragon
// heads around it (one per compass direction), each holding a bronze ball over an
// open-mouthed bronze toad. Inside: central pillar + 8 rods + pendulum (exact
// mechanism UNKNOWN — all modern replicas are guesses from the 196 characters of
// Hou Han Shu). One morning a ball fell though nobody in the capital felt a quake;
// officials mocked it; days later a messenger arrived from Longxi (modern Gansu,
// ~400-500 km west/northwest of Luoyang) reporting a great quake — same direction
// the dragon pointed. The court then ordered historians to record every quake's
// direction. First seismoscope in the world. DRAMATISED by Ricks (NOT used as
// fact here): inventor exiled, palace in rubble the next morning — in truth the
// RUINED town is Longxi, ~500 km away. Our script follows the Ricks BEAT with the
// TRUE facts.
// DUO WAJIB (Kondo 7 Des 2026 ~22:22/22:23/22:25 WIB): TOMMY (lead host, minister
// sceptic — fedora khaki + field jacket olive + rust scarf, voice briggs) AND RAKA
// (protagonist, plays Zhang Heng — navy blazer + burgundy tie, quiff, voice Twenty)
// appear in EVERY video; their names are SPOKEN (dialog S3/S4/S7/S10/S11); they
// DEBATE the fact (3 exchanges: S3-S4, S7, S10-S11). Raka = protagonist, camera
// follows him. Lip-sync 4.2 Hz via talkAt; mouth closed otherwise.
// Vertical 9:16, 720x1280, 30 fps, 2121 frames (70.68 s; voice-en-combined.mp3
// 70.676 s, 278 display words, last word "share." ends f2118; fade f2109-2121).
// ONE Han palace world (y=0 courtyard): the great hall (curved roof, red pillars,
// throne at the north end) + the giant bronze jar at (0,0) + courtyard + city gate
// south + the road west + ruined Longxi far west (-70,-25) + hills. Hard cuts
// between shots. NO visual end card — CTA is VOICE ONLY over the closing scene
// (S17), then a plain fade out. Shots timed to words.json
// (~/cartoon-shorts-10/ancient-jar/voice-en/).
// Camera grammar = REFERENSI Ricks Clips (mostly statis + slow push-in + HARD CUT)
// INSIDE the new 3D camera style (Kondo 6 Des 2026 ~04:03 WIB — FULL AKTIF):
// 3 layers per shot (foreground + midground + background), >=5 angles, no two
// consecutive shots from the same angle, helpers from ./camera3d.ts (vendored
// copy of src/assets/camera/camera3d.ts — the composition is self-contained).
// 2.98D v2 (Kondo 6 Des 2026 ~16:30 WIB, DISETUJUI — standar karakter): every
// character draw is wrapped in apply298 v2 (toon.ts) and the pool key carries
// `|298`. TOMMY v3 (fedora khaki + field jacket olive + rust scarf, DISETUJUI
// Kondo 7 Des ~23:07 WIB) + RAKA v2 (navy blazer + burgundy tie + quiff) vendored
// into toon.ts (refs: toon-tommy.ts + toon-raka.ts).
//
// WORLD LAYOUT (metres, y=0 courtyard floor; cameras mostly south (+z) looking
// north — never inside a pillar or the roof):
// - GREAT HALL (x -13..13, z -13..9): stone floor, red pillars (x +-6/+-10,
//   z -8/-2/4), curved tile roof y 6.5-9, back wall z -13, throne at (0,-10.5).
// - BRONZE JAR (0,0): ~2 m tall, 8 dragons (one per compass point, heads y 1.7)
//   + 8 toads (r 1.35, mouths open below the dragon mouths). WEST dragon (-x)
//   is the one that drops its ball (S6/S12/S14) — Longxi lies west.
// - COURTYARD (z 9..34): grass blades, layered trees, rocks, stone path, city
//   gate at z 30 (arch + towers), road west (x -40..0, z 9) for the messenger.
// - LONGXI RUINS (-70,-25): 8 collapsed mud-brick houses, rubble, dust, people
//   fleeing (no blood). Hills far west (x -95..-60).
// - TABLE + GLASS OF WATER (4.5,3.5) for the S15 analogy; the truck passes
//   on the courtyard road in front of the hall (z 13, v2 — was z 33 outside
//   the gate, invisible behind the gate doors from the glass camera).
//   Lanterns (4 posts around the jar) glow at night (S8). Sunrise golden
//   in S17 (east = +x).
//
// 17 SHOT (17 narration segments = 17 shots, storyboard 1:1):
// S1 hook f0-127: LOW ANGLE CU — RAKA BIG (60-70%+) holding a BRONZE BALL up to
//   the WEST DRAGON's mouth; the giant bronze jar + dragon + toad behind; Han
//   hall + blue sky. First subtitle word "He" at f0 (0.5 s = f15).
// S2 f127-326: MEDIUM 3/4 — the WHOLE JAR (8 dragons + 8 toads) in the hall;
//   RAKA points at the jar; TOMMY + court officials behind (MANY, whole).
// S3 f326-457: MEDIUM TWO-SHOT — DEBATE 1: RAKA dialog (lip-sync, Twenty)
//   points west, confident; TOMMY arms crossed, sceptical; jar between them.
// S4 f457-572: MEDIUM — TOMMY dialog (lip-sync, briggs): points at the jar,
//   shakes his head; RAKA bows his head briefly.
// S5 f572-687: WIDE HALL — the WHOLE COURT LAUGHS (many officials, whole,
//   pointing at the jar); emperor smiles on the throne (seated, BACK to camera
//   — aturan 6 Des: duduk menghadap belakang); RAKA small in the middle,
//   holding the jar.
// S6 f687-804: MACRO CLOSE-UP — THE BALL DROPS: the west dragon's jaw opens,
//   the bronze ball falls into the toad's mouth (CLANG!); the jar trembles
//   slightly; RAKA + TOMMY turn, startled.
// S7 f804-946: MEDIUM — TOMMY dialog (lip-sync, briggs): waves his hand,
//   dismissing; RAKA holds the fallen ball, stares at it.
// S8 f946-1026: MEDIUM NIGHT — RAKA ALONE keeps watch beside the jar at night
//   (lanterns burning); the jar is still; starry sky.
// S9 f1026-1111: WIDE TRACKING — the MESSENGER GALLOPS in from the west
//   (horse running, legs moving, dust, city gate); RAKA + TOMMY run to meet
//   him at the gate.
// S10 f1111-1225: MEDIUM TWO-SHOT — DEBATE 3a: RAKA dialog (lip-sync, Twenty)
//   points west; the messenger kneels, hands over a scroll; TOMMY reads it.
// S11 f1225-1354: CLOSE-UP TOMMY — TOMMY dialog (lip-sync, briggs): his face
//   changes from doubt to wonder; the scroll in his hand; RAKA smiles behind.
// S12 f1354-1472: HIGH WIDE — PAYOFF: ruined Longxi (collapsed houses, dust,
//   people fleeing — no blood) for the WHOLE shot. v2: S12b (hard cut at
//   f1410 to the jar) DELETED — it threw the ruins away for the payoff's
//   last 2 s.
// S13 f1472-1583: MEDIUM TWO-SHOT — LUCKILY/UNLUCKY: TOMMY + RAKA shake hands
//   (symbolic: hands reach out, sparkle between them — no contact handshake
//   rig); the messenger rides away west in the background (help is slow).
// S14 f1583-1748: CUTAWAY X-RAY — MECHANISM: sectioned jar: the heavy pendulum
//   in the middle, 8 rods to the dragons; the pendulum swings, touches the
//   west rod, the dragon's jaw snaps open, the ball drops (the action MUST
//   be seen).
// S15 f1748-1858: MACRO — ANALOGY: a glass of water on a wooden table; a truck
//   passes on the courtyard road behind the glass (visible in frame); the
//   water ripples (clear rings) for the WHOLE shot. v2: S15b (hard cut at
//   f1810 to the jar) DELETED — it abandoned the glass and the truck.
// S16 f1858-1969: MEDIUM — AFTERMATH: a court historian writes the quake's
//   direction on a scroll at his desk (4.5,-1.0) beside the jar; RAKA +
//   TOMMY stand beside him, proud, whole in frame. v2: desk + historian
//   moved from (5,-5.5) so the jar no longer covers the historian.
// S17 f1969-2121: SLOW PUSH-IN — CALLBACK: RAKA from BEHIND (full back, head
//   not turned) gazing at the jar + golden sunrise; TOMMY beside him; CTA
//   VOICE over this scene (no UI); fade out f2109-2121.
//
// ANGLE PLAN (camera3d anglePlan):
// S1 low (lowAngle) | S2 medium 3/4 push-in | S3 medium two-shot |
// S4 medium (mirror) | S5 wide hall | S6 macro | S7 medium |
// S8 medium night | S9 wide tracking | S10 medium two-shot |
// S11 close-up | S12 high wide + macro cutaway | S13 medium two-shot |
// S14 cutaway macro (high) | S15 macro + jar cutaway | S16 medium |
// S17 slow push-in CU (from behind).
// 11 distinct angles, no two consecutive the same.
//
// RIG CHECK: seismoscope jar (bronze vessel + 8 dragons + 8 toads + balls) —
//   BISA (refs 01-seismoscope-museum-*.jpg, 01-seismoscope-cutaway-getty.jpg,
//   06-seismoscope-diagram-sidebyside.jpg, 08-bronze-toad-*.jpg); Han palace
//   hall (curved roof + red pillars + throne) — BISA (refs
//   02-palace-hall-interior.jpg, 02-palace-weiyang-front-hall.jpg); emperor +
//   court costume — BISA (refs 03-emperor-costume-*.jpg,
//   03-official-han-robe-photo.jpg, 03-official-court-attire-diagram.jpg);
//   city gate — BISA (refs 04-city-gate-han.jpg, 04-city-gate-aerial.webp);
//   galloping horse + dust — BISA (refs 04-horse-galloping-dust*.jpg,
//   04-horse-pottery-han.jpg); ruined Longxi (collapsed mud-brick houses) —
//   BISA (refs 05-collapsed-mudbrick-houses.png, 05-earthquake-rubble-natgeo.jpg,
//   05-old-courtyard-ruins.jpg); pendulum + rods mechanism — BISA (refs
//   06-seismoscope-mechanism-diagram.jpg, 06-seismoscope-infographic.jpg);
//   glass of water + ripples + truck — BISA (refs 07-glass-water-ripples*.png,
//   07-truck-dust-road.jpg); lanterns + night sky — BISA (refs
//   09-lantern-ornate.jpg, 09-night-sky-milkyway*.jpg); bamboo scroll +
//   calligraphy — BISA (refs 10-bamboo-scroll-rolled.jpg, 10-bamboo-slips.jpg,
//   10-calligraphy-brush-*.jpg); TOMMY fedora + RAKA quiff — BISA
//   (toon-tommy.ts v3 + toon-raka.ts v2, approved character defs); dialog
//   lip-sync — BISA (talkAt 4.2 Hz, mouth "O" override); CTA voice, no UI —
//   BISA (no end card component anywhere in the tsx).
import {
  lowAngle, highAngle, pushIn3d, toCamFn,
  anglePlan,
} from "./camera3d";
import type { Beat, AngleChoice } from "./camera3d";

export const FPS = 30;
export const TOTAL = 2121; // 70.68 s; voice ends f2118 ("share."), fade f2109-2121
export const D0 = 0;
export const GATE_X = -30; // unused (kept for import compat)
export const FLAG_X = 30; // unused
export const FLAG_Z = 10; // unused
export const SIGN_X = -70; // unused (build.ts import compat)
export const ARSENAL_X = 28; // unused
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- shared world constants ----------------
export const JAR_POS: [number, number] = [0, 0];       // the giant bronze jar (centre of the hall)
export const RAKA_HOME: [number, number] = [0.9, 1.6]; // RAKA (Zhang Heng) beside the jar, east side
export const TOMMY_HOME: [number, number] = [-1.6, 1.8]; // TOMMY (sceptical minister) beside the jar, west side
export const THRONE_POS: [number, number] = [0, -10.5]; // emperor's throne (north end of the hall)
export const HISTORIAN_POS: [number, number] = [5.7, -0.6]; // court historian (S16) — stands at the desk's SE corner, IN THE OPEN east of the desk (desk top at (4.5,-1.0)); v2b: was (4.5,-1.9) directly BEHIND the desk — from the low S16 camera the 1.2 m-deep desk top hid his whole torso (only head + thin legs visible in stills f1870/f1910), so the writing action did not read. Now beside the desk, full body visible, write arm reaches screen-left toward the scroll.
export const MESSENGER_KNEEL: [number, number] = [-0.2, 3.4]; // kneeling messenger (S10)
export const GATE_POS: [number, number] = [0, 30];     // city gate (south)
export const TABLE_POS: [number, number] = [4.5, 3.5]; // wooden table + glass of water (S15)
export const LONGXI_POS: [number, number] = [-70, -25]; // ruined Longxi (far west)
export const WEST_DRAGON: [number, number] = [-1.1, 0]; // west dragon head (drops its ball)
export const WEST_TOAD: [number, number] = [-1.35, 0];  // west toad (catches the ball)
// compat names (world.ts/cast.ts import some earlier-video names)
export const CAMP: [number, number] = [0, 3];
export const CHAIR_POS: [number, number] = [0, 3];
export const TENT_POS: [number, number] = [0, -5];
export const CALENDAR_POS: [number, number] = [0, -7.9];
export const SURFACE: [number, number] = [0, 15.5];
export const TEXAS: [number, number] = [-70, -25];
export const MOUTH: [number, number] = [0, 8];
export const JAKE_HOME: [number, number] = RAKA_HOME;
export const MACHINE_POS: [number, number] = [2.8, -2];
export const STOOL_POS: [number, number] = [0, 3];
export const FEY_HOME: [number, number] = [-70, -25];
export const BELL_POS: [number, number] = [-70, -25];
export const CLARK_HOME: [number, number] = [-1.6, 1.8];
export const MRI_POS: [number, number] = [-70, -25];
export const MONITOR_POS: [number, number] = [-70, -25];
export const SKINNER_HOME: [number, number] = [-1, 6];
export const SKINNER_BOX: [number, number] = [0, 5.5];
export const STRIP_POS: [number, number] = [12, -2];
export const SCALE_POS: [number, number] = TABLE_POS;
export const VAULT_POS: [number, number] = [2.5, -1];
export const LENA_POS: [number, number] = TOMMY_HOME;
export const SIFFRE_HOME: [number, number] = RAKA_HOME;
export const TIM_HOME: [number, number] = TOMMY_HOME;

// ---------------- story beats (frames at 30 fps, from words.json) ----------------
// Shot boundaries = segment starts (segments.json): each shot starts exactly
// when its narration segment starts; shot ends where the next segment starts.
export const HOOK_END = 127;    // seg 0 ends ("run." ends f124)
export const HE_W = 0;           // "He" — first word, f0 (subtitle < 0.5 s = f15)
export const RUN_W = 124;        // "run." ends f124 (seg 0)
export const CHINA_W = 127;      // "China," — seg 1 starts
export const MOUTH_W = 323;      // "mouth." ends f323 (seg 1)
export const RAKA1_W = 326;      // "One" — RAKA dialog starts (seg 2, Twenty)
export const RAKA1_END = 454;    // "know." ends f454 (seg 2)
export const TOMMY1_W = 457;     // "Raka," — TOMMY dialog starts (seg 3, briggs)
export const TOMMY1_END = 569;   // "toy." ends f569 (seg 3)
export const COURT_W = 572;      // "The" — seg 4 starts (court laughs)
export const CHINA2_W = 684;     // "China." ends f684 (seg 4)
export const WEEKS_W = 687;      // "Weeks" — seg 5 starts (ball drops)
export const THING_W = 801;      // "thing." ends f801 (seg 5)
export const TOMMY2_W = 804;     // "See," — TOMMY dialog starts (seg 6, briggs)
export const TOMMY2_END = 943;   // "home." ends f943 (seg 6)
export const COURT2_W = 946;     // "The" — seg 7 starts (Raka keeps watch)
export const WATCHING_W = 1023;  // "watching." ends f1023 (seg 7)
export const MESSENGER_W = 1026; // "Then" — seg 8 starts (messenger gallops in)
export const LONGXI1_W = 1108;   // "Longxi." ends f1108 (seg 8)
export const RAKA2_W = 1111;     // "Tommy," — RAKA dialog starts (seg 9, Twenty)
export const RAKA2_END = 1222;   // "west." ends f1222 (seg 9)
export const TOMMY3_W = 1225;    // "Longxi." — TOMMY dialog starts (seg 10, briggs)
export const TOMMY3_END = 1351;  // "first." ends f1351 (seg 10)
export const QUAKE_W = 1354;     // "An" — seg 11 starts (Longxi levelled)
export const COULD_W = 1469;     // "could." ends f1469 (seg 11)
export const LUCKILY_W = 1472;   // "Luckily," — seg 12 starts
export const HORSE_W = 1580;     // "horse." ends f1580 (seg 12)
export const INSIDE_W = 1583;    // "Inside" — seg 13 starts (mechanism)
export const DROPPED_W = 1745;   // "dropped." ends f1745 (seg 13)
export const THINK_W = 1748;     // "Think" — seg 14 starts (glass of water)
export const RIPPLES_W = 1855;   // "ripples." ends f1855 (seg 14)
export const AFTER_W = 1858;     // "After" — seg 15 starts (historian)
export const DETECTOR_W = 1966;  // "detector." ends f1966 (seg 15)
export const NEXT_W = 1969;      // "So" — seg 16 starts (callback + CTA voice)
export const SUBSCRIBE = 2086;   // "subscribe," (~69.5 s, from words.json)
export const SHARE_LAST = 2118;  // "share." — last word (70.60 s)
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
export const ONE_MORE_W = RAKA1_W; export const THE_ONE_W = RAKA1_END; export const LENA_W = TOMMY1_W; export const WINNING_W = TOMMY1_END;
export const ONE_W = HE_W; export const STOPPED = RUN_W; export const JAKE_W = CHINA_W; export const ELEVEN_W = 0;
export const PLAYING_W = MOUTH_W; export const IN1895_W = RAKA1_W; export const SEEMED_W = RAKA1_END; export const DECIDES_W = TOMMY1_W;
export const THEATER_W = TOMMY1_END; export const RIGGED_W = COURT_W; export const MILLION_W = CHINA2_W; export const ALMOST_W = WEEKS_W;
export const DIFF_W = THING_W; export const IN2009_W = TOMMY2_W; export const KEPT_W = TOMMY2_END; export const TRICK_W = COURT2_W;
export const FOREVER_W = WATCHING_W; export const WORST_W = MESSENGER_W; export const HIGH_W = LONGXI1_W; export const LOSING_W = RAKA2_W;
export const COINS_W = RAKA2_END; export const KEEPS_W = TOMMY3_W; export const PLAYING2_W = TOMMY3_END;

// ---------------- animated world state ----------------
export const FLASHES: number[] = []; // NO flash in this video (no explosion, no lightning)
/** no flash: always 0. */
export const flashAt = (_f: number): number => 0;
export const flashU = flashAt;
export const fogAt = (_f: number): number => 0;
export const gateOpenAt = (_f: number): number => 0;
export const flagDropAt = (_f: number): number => 0;
export const emberAt = (_f: number): number => 0;
export const islandAt = (_i: number, _f: number): number => 0;
/** WEST BALL — S6 drop (f700-716): in the west dragon's mouth (y 1.72) until
 *  f700, falls to the west toad's mouth (y 0.42) with a small bounce, stays
 *  there for the rest of the video (visible in the toad from S6 on). */
export const ballWestAt = (f: number): number => {
  if (f < 700) return 1.72;
  if (f < 716) { const u = (f - 700) / 16; return 1.72 - 1.3 * u * u; }
  if (f < 724) { const u = (f - 716) / 8; return 0.42 + 0.12 * Math.sin(Math.PI * u) * (1 - u); }
  return 0.42;
};
/** WEST DRAGON JAW — opens while the ball drops (S6 f700-730), closed otherwise. */
export const jawWestAt = (f: number): number => {
  if (f < 700 || f >= 730) return 0;
  if (f < 708) return smooth((f - 700) / 8);
  return 1 - smooth((f - 716) / 14);
};
/** CUTAWAY BALL (S14 mechanism replay): in the dragon's mouth until f1660,
 *  falls f1660-1676 to the toad (y 0.42). */
export const cutBallAt = (f: number): number => {
  if (f < 1660) return 1.72;
  if (f < 1676) { const u = (f - 1660) / 16; return 1.72 - 1.3 * u * u; }
  return 0.42;
};
/** CUTAWAY JAW (S14): snaps open when the rod is hit (f1660-1680). */
export const cutJawAt = (f: number): number => {
  if (f < 1660 || f >= 1700) return 0;
  if (f < 1668) return smooth((f - 1660) / 8);
  return 1 - smooth((f - 1680) / 20);
};
/** PENDULUM SWING (S14, f1583-1745): still until f1600, then swings with
 *  growing amplitude (0 -> 0.35 rad) until it hits the west rod at f1660,
 *  then decays. Returns the swing angle in radians. */
export const pendulumAt = (f: number): number => {
  if (f < 1600 || f >= 1745) return 0;
  const grow = f < 1660 ? smooth((f - 1600) / 60) : 1 - smooth((f - 1660) / 85) * 0.7;
  return 0.35 * grow * Math.sin((f - 1600) * 0.28);
};
/** WEST ROD (S14): tilts 0.3 rad when the pendulum hits it (f1660), stays. */
export const rodWestAt = (f: number): number => {
  if (f < 1660) return 0;
  return 0.3 * smooth((f - 1660) / 12);
};
/** JAR TREMBLE — S6 the jar shudders when the ball drops (f700-730); the
 *  f1810-1855 branch is the old S15b cutaway (DELETED v2 — the jar is no
 *  longer shown in S15, so the branch is inert; kept so S6 stays untouched). */
export const jarTrembleAt = (f: number): number => {
  if (f >= 700 && f < 730) return 0.012 * Math.sin((f - 700) * 1.1) * (1 - (f - 700) / 30);
  if (f >= 1810 && f < 1855) return 0.008 * Math.sin((f - 1810) * 0.9);
  return 0;
};
/** MESSENGER'S HORSE — S9 (f1026-1108): gallops from the west gate (-30,9) to
 *  the courtyard (-9,7.5). S13 (f1472-1580): rides away west (-9 -> -30).
 *  Null outside those shots. phase = leg-cycle phase (radians). */
export const horseAt = (f: number): { x: number; z: number; phase: number } | null => {
  if (f >= 1026 && f < 1111) {
    const u = smooth((f - 1026) / 82);
    return { x: -30 + 21 * u, z: 9 - 1.5 * u, phase: (f - 1026) * 0.55 };
  }
  if (f >= 1472 && f < 1583) {
    const u = smooth((f - 1472) / 111);
    return { x: -9 - 21 * u, z: 7.5 + 1.5 * u, phase: (f - 1472) * 0.5 };
  }
  return null;
};
/** TRUCK (S15, f1748-1855): passes on the courtyard road in front of the
 *  hall (z 13 — world.ts), west -> east, LINEAR so it lingers in frame
 *  (~36 frames crossing behind the glass instead of rushing through the
 *  middle). v2: was z 33 outside the gate (hidden behind the gate doors)
 *  with a smoothstep that rushed it past the glass. Null outside S15. */
export const truckAt = (f: number): number | null => {
  if (f < 1748 || f >= 1858) return null;
  return -14 + 28 * ((f - 1748) / 110);
};
/** WATER RIPPLES (S15, f1748-1855): expanding rings in the glass, one ring
 *  every 20 f. Returns the ring radius 0..1. */
export const rippleAt = (f: number): number => {
  if (f < 1748 || f >= 1858) return 0;
  return ((f - 1748) % 20) / 20;
};
/** LANTERN GLOW: bright at night (S8), warm and low in the day. */
export const lanternAt = (f: number): number => (f >= 946 && f < 1026 ? 1 : 0.45);
/** lantern glow (the "fire" interface): warm lanterns burn all video. */
export const fireAt = (f: number): number => 0.5 + 0.5 * lanternAt(f);
export const neonAt = fireAt;
/** RUIN DUST (S12): dust hangs over ruined Longxi for the WHOLE shot
 *  (v2: was f < 1410, died with the deleted S12b cutaway). */
export const dustAt = (f: number): number => (f >= 1354 && f < 1472 ? 1 : 0);
/** lip-sync 4.2 Hz: 0 when nobody talks; 0..1 mouth-open amount while RAKA
 *  (seg 2 f326-454, seg 9 f1111-1222, Twenty) or TOMMY (seg 3 f457-569, seg 6
 *  f804-943, seg 10 f1225-1351, briggs) speaks. */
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
/** plain fade-out (S17 tail f2109-2121, like Video 88/90/91/92/97). */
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
// compat animated stubs (world.ts interface)
export const mastTiltAt = (_f: number): number => 0;
export const mastFallAt = (_f: number): number => 0;
export const sailTornAt = (_f: number): boolean => false;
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
// RAKA: stands beside the jar. POSITION CHANGES ONLY EXACTLY AT SHOT CUTS
// (lesson Video 88 v1). S1 hook (0.9,1.6) -> S2 point (1.2,2.2) -> S3/S4
// debate (1.0,1.8) -> S5 centre (0,2.5) -> S6/S7 by the jar (0.9,1.6) ->
// S8 night watch (0.9,1.6) -> S9 at the gate (-6,8) -> S10/S11 debate
// (1.0,2.0) -> S13 handshake (0.8,1.8) -> S16 proud EAST of the jar beside
// the historian's desk (3.2,0.2) -> S17 back view (0.9,1.8). v2: S16 moved
// from (1.2,2.0) so Raka + Tommy + historian cluster in one frame.
const RAKA_X: [number, number][] = [
  [0, 0.9], [126, 0.9], [127, 1.2], [325, 1.2], [326, 1.0], [456, 1.0], [457, 0.8], [571, 0.8], [572, 0], [686, 0], [687, 0.9], [945, 0.9], [946, 0.9], [1025, 0.9], [1026, -6], [1110, -6], [1111, 1.0], [1224, 1.0], [1225, 1.5], [1353, 1.5], [1354, 0.9], [1471, 0.9], [1472, 0.8], [1582, 0.8], [1583, 0.9], [1857, 0.9], [1858, 3.2], [1968, 3.2], [1969, 0.9], [2121, 0.9],
];
const RAKA_Z: [number, number][] = [
  [0, 1.6], [126, 1.6], [127, 2.2], [325, 2.2], [326, 1.8], [456, 1.8], [457, 2.0], [571, 2.0], [572, 2.5], [686, 2.5], [687, 1.6], [945, 1.6], [946, 1.6], [1025, 1.6], [1026, 8], [1110, 8], [1111, 2.0], [1224, 2.0], [1225, 2.5], [1353, 2.5], [1354, 1.6], [1471, 1.6], [1472, 1.8], [1582, 1.8], [1583, 1.6], [1857, 1.6], [1858, 0.2], [1968, 0.2], [1969, 1.8], [2121, 1.8],
];
export const rakaAt = (f: number): CharState => ({
  x: lerpKeys(RAKA_X, f), y: 0, z: lerpKeys(RAKA_Z, f), mode: "stand",
});
// TOMMY: stands beside the jar, west side. Same cut-only rule.
const TOMMY_X: [number, number][] = [
  [0, -1.6], [126, -1.6], [127, -1.8], [325, -1.8], [326, -1.4], [456, -1.4], [457, -1.6], [571, -1.6], [572, -2.2], [686, -2.2], [687, -1.6], [945, -1.6], [946, -1.6], [1025, -1.6], [1026, -5], [1110, -5], [1111, -1.2], [1224, -1.2], [1225, -0.5], [1353, -0.5], [1354, -1.6], [1471, -1.6], [1472, -0.8], [1582, -0.8], [1583, -1.6], [1857, -1.6], [1858, 1.8], [1968, 1.8], [1969, -0.9], [2121, -0.9],
];
const TOMMY_Z: [number, number][] = [
  [0, 1.8], [126, 1.8], [127, 2.2], [325, 2.2], [326, 1.8], [456, 1.8], [457, 1.8], [571, 1.8], [572, 2.2], [686, 2.2], [687, 1.8], [945, 1.8], [946, 1.8], [1025, 1.8], [1026, 8], [1110, 8], [1111, 2.2], [1224, 2.2], [1225, 2.0], [1353, 2.0], [1354, 1.8], [1471, 1.8], [1472, 1.8], [1582, 1.8], [1583, 1.8], [1857, 1.8], [1858, 0.6], [1968, 0.6], [1969, 1.8], [2121, 1.8],
];
export const tommyAt = (f: number): CharState => ({
  x: lerpKeys(TOMMY_X, f), y: 0, z: lerpKeys(TOMMY_Z, f), mode: "stand",
});
// EMPEROR: seated on the throne (0,-10.5), S5 only (back to camera).
// v2: was (0,-10.5) — DEAD CENTRE inside the throne-back box (z -11..-10.2,
// top y 1.5), so the seated crown (~1.34 m) was FULLY hidden behind the
// backrest from any south camera (verify s5a zoom: throne back + finial
// only, no emperor). Now (0,-9.3): at the dais front edge, hips at dais
// height, full seated figure visible in front of the throne.
export const emperorAt = (_f: number): CharState => ({ x: 0, y: 0, z: -9.3, mode: "sit" });
// HISTORIAN: stands at the desk's SE corner (5.7,-0.6 — desk centre (4.5,-1.0)),
// S16 only, writing. v2b: was (4.5,-1.9) directly BEHIND the desk — the desk
// top hid his torso from the low camera (stills f1870/f1910: head only).
// Now in the open east of the desk; his stand-"write" arm reaches screen-left
// toward the scroll. v2: was (5,-5.5) at the throne wall — the jar covered him.
export const historianAt = (_f: number): CharState => ({ x: 5.7, y: 0, z: -0.6, mode: "stand" });
// MESSENGER: S9 on the horse (pos from horseAt), S10 kneeling at (-0.2,3.4),
// S13 riding away west (pos from horseAt).
export const messengerAt = (f: number): CharState => {
  const h = horseAt(f);
  if (h) return { x: h.x, y: 1.35, z: h.z, mode: "sit" };
  return { x: -0.2, y: 0, z: 3.4, mode: "sit" };
};
export const rakaVisible = (f: number): boolean =>
  (f >= 0 && f < 1354) || (f >= 1472 && f < 1583) || (f >= 1858 && f < 2121);
export const tommyVisible = (f: number): boolean =>
  (f >= 127 && f < 1026) || (f >= 1111 && f < 1354) || (f >= 1472 && f < 1583) || (f >= 1858 && f < 2121);
export const emperorVisible = (f: number): boolean => f >= 572 && f < 687;
export const historianVisible = (f: number): boolean => f >= 1858 && f < 1969;
export const messengerVisible = (f: number): boolean =>
  (f >= 1026 && f < 1111) || (f >= 1111 && f < 1225) || (f >= 1472 && f < 1583);
export const messengerRiding = (f: number): boolean => horseAt(f) !== null;
// compat (world.ts/cast.ts import some earlier-video names)
export const rookAt = tommyAt; export const mollyAt = rakaAt; export const bartyAt = emperorAt; export const feyAt = tommyAt; export const clarkAt = tommyAt; export const skinnerAt = emperorAt;
export const rookVisible = tommyVisible; export const mollyVisible = rakaVisible; export const bartyVisible = emperorVisible; export const feyVisible = tommyVisible; export const clarkVisible = tommyVisible; export const skinnerVisible = emperorVisible;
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
export const ANVIL_X = -1.2; export const ANVIL_Z = -0.8;
export const bartyFallen = (_f: number): boolean => false;
// court: 12 HAN OFFICIALS in a semicircle behind the jar (north side, toward
// the throne) — all whole, all doing something (pointing, laughing, whispering).
// v2 TIGHTENED (was x +-8, z -1..-7): the 9:16 frame at any sane FOV cannot
// hold officials at x +-8 / z -1 — they fell outside the frame in S5 v1.
// New span x +-5.5, z -2..-7 fits the S5 wide (az 0, fov 70, dist 16).
export const CROWD_N = 12;
export const crowdAt_pos = (i: number): [number, number] => {
  const P: [number, number][] = [
    [-3.5, -3.5], [-2.5, -4.5], [2.5, -4.5], [3.5, -3.5], [-4.5, -2], [4.5, -2],
    [-5.5, -5], [5.5, -5], [-3.5, -7], [3.5, -7], [-4.5, -7], [4.5, -7],
  ];
  return P[i % P.length];
};
/** Longxi fleeing crowd (S12): 8 people running east away from the ruins. */
export const CROWD_LONGXI_N = 8;
export const crowdLongxiAt_pos = (i: number): [number, number] => {
  const P: [number, number][] = [
    [-66, -20], [-64, -22], [-68, -28], [-62, -26], [-70, -18], [-60, -21], [-65, -30], [-58, -28],
  ];
  return P[i % P.length];
};
/** court official (i<12) vs Longxi refugee (i>=12, only used in S12). */
export const crowdPirate = (i: number): boolean => i < 12;
export const crowdSide = (i: number): boolean => i >= 4 && i < 8;
export const crowdCard = (i: number): string => (i % 3 === 0 ? "LOAD" : i % 3 === 1 ? "DUCK" : "CHEER");

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night" | "silver";
export type Crowd = "hook" | "jar" | "debate1" | "debate1b" | "court" | "drop" | "debate2" | "night" | "messenger" | "debate3" | "proof" | "payoff" | "handshake" | "mechanism" | "analogy" | "aftermath" | "finale";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 127, light: "day", crowd: "hook", tau: (t) => t },
  { id: 2, a: 127, b: 326, light: "day", crowd: "jar", tau: (t) => t },
  { id: 3, a: 326, b: 457, light: "day", crowd: "debate1", tau: (t) => t },
  { id: 4, a: 457, b: 572, light: "day", crowd: "debate1b", tau: (t) => t },
  { id: 5, a: 572, b: 687, light: "day", crowd: "court", tau: (t) => t },
  { id: 6, a: 687, b: 804, light: "day", crowd: "drop", tau: (t) => t },
  { id: 7, a: 804, b: 946, light: "day", crowd: "debate2", tau: (t) => t },
  { id: 8, a: 946, b: 1026, light: "night", crowd: "night", tau: (t) => t },
  { id: 9, a: 1026, b: 1111, light: "day", crowd: "messenger", tau: (t) => t },
  { id: 10, a: 1111, b: 1225, light: "day", crowd: "debate3", tau: (t) => t },
  { id: 11, a: 1225, b: 1354, light: "day", crowd: "proof", tau: (t) => t },
  { id: 12, a: 1354, b: 1472, light: "day", crowd: "payoff", tau: (t) => t },
  { id: 13, a: 1472, b: 1583, light: "day", crowd: "handshake", tau: (t) => t },
  { id: 14, a: 1583, b: 1748, light: "day", crowd: "mechanism", tau: (t) => t },
  { id: 15, a: 1748, b: 1858, light: "day", crowd: "analogy", tau: (t) => t },
  { id: 16, a: 1858, b: 1969, light: "day", crowd: "aftermath", tau: (t) => t },
  { id: 17, a: 1969, b: TOTAL, light: "golden", crowd: "finale", tau: (t) => t },
];
/** HARD CUT semua kecuali 4 dissolve DISSOLVES di bawah (v2 flash fix).
 *  XFADE lama (kosong) dipertahankan sebagai kompat impor. */
export const XFADE: Record<number, number> = {};

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
/** light is per-FRAME (changes only on cuts): "day" for the hall + Longxi +
 *  mechanism (S1-S7, S9-S16); "night" for the watch (S8); "golden" for the
 *  sunrise callback + CTA (S17). */
export const lightAt = (f: number): Light => (f >= 946 && f < 1026 ? "night" : f >= 1969 ? "golden" : "day");
/** DISSOLVE v2 — PERBAIKAN FLASH PUTIH (8 Des 2026, laporan Kondo: t=34→35
 *  +94 dan t=46–49 mean ~192). Empat cut gelap→terang yang lonjakannya >40
 *  diukur dari frame persis (v1 1080p): S1→S2 f127 (+49), S6→S7 f804 (+44),
 *  S8→S9 f1026 (+95, malam→siang), S11→S12 f1354 (+52, ke Longxi yang
 *  tercuci putih). Tiap dissolve: layer BAWAH = shot baru (alpha 1,
 *  dibekukan di frame cut selama f<cut, lalu hidup), layer ATAS = shot lama
 *  (alpha 1→0, hidup sampai cut lalu dibekukan di cut-1) — supaya kamera /
 *  animasi tidak pernah keluar dari range shotnya. Batas shot, durasi, TOTAL,
 *  audio, dan .ass TIDAK berubah — hanya gambar yang dicampur di jendela
 *  dissolve. S8→S9 paling panjang (75 f, 2,5 dtk): dissolve malam→pagi =
 *  waktu berlalu (jaga malam → utusan datang pagi). Tiga lainnya post-cut
 *  (mulai tepat di cut) supaya ekor shot sebelumnya — terutama hook S1 —
 *  tetap utuh. */
export type LayerDef = { id: number; alpha: number; frame: number };
export const DISSOLVES: { cut: number; from: number; to: number; dur: number; start: number }[] = [
  { cut: 127, from: 1, to: 2, dur: 24, start: 127 },      // S1 hook -> S2 (post-cut)
  { cut: 804, from: 6, to: 7, dur: 24, start: 804 },      // S6 macro -> S7 (post-cut)
  { cut: 1026, from: 8, to: 9, dur: 75, start: 986 },     // S8 malam -> S9 siang (straddle)
  { cut: 1354, from: 11, to: 12, dur: 18, start: 1354 },  // S11 CU -> S12 Longxi (post-cut)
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
/** DAWN BLEND (v2 flash fix): selama dissolve malam→siang (f986–1061) kedua
 *  layer HARUS memakai tone yang sama — campuran night→day, LINEAR dari
 *  frame GLOBAL — karena uniform TONE/CHAR di shade.ts dishare semua
 *  material (Object.assign(sh.uniforms, TONE)): bila tiap layer memakai
 *  tonenya sendiri, layer yang update-nya terakhir menang untuk KEDUA
 *  canvas, dan dissolve berakhir dengan lompatan. Di luar jendela = 0
 *  (tiap layer memakai tone shotnya sendiri). */
export const dawnBlendAt = (f: number): number => {
  if (f < 986 || f >= 1061) return 0;
  return (f - 986) / 75;
};

// ---------------- angle plan (camera3d — GAYA KAMERA BARU full aktif) ----------------
export const BEATS: Beat[] = [
  { id: 1, kind: "hook" },
  { id: 2, kind: "establishing" },
  { id: 3, kind: "emosi" },
  { id: 4, kind: "emosi" },
  { id: 5, kind: "klimaks" },
  { id: 6, kind: "aksi" },
  { id: 7, kind: "emosi" },
  { id: 8, kind: "emosi" },
  { id: 9, kind: "aksi" },
  { id: 10, kind: "emosi" },
  { id: 11, kind: "emosi" },
  { id: 12, kind: "klimaks" },
  { id: 13, kind: "emosi" },
  { id: 14, kind: "aksi" },
  { id: 15, kind: "emosi" },
  { id: 16, kind: "establishing" },
  { id: 17, kind: "penutup" },
];
export const ANGLE_PLAN_AUTO: AngleChoice[] = anglePlan(BEATS);
export const ANGLE_PLAN: { id: number; angle: string; move: string; note: string }[] = [
  { id: 1, angle: "low", move: "lowAngle", note: "hook — RAKA BIG (60-70%+) holding the bronze ball up to the west dragon's mouth, jar + dragon + toad behind" },
  { id: 2, angle: "medium 3/4", move: "pushIn3d (az -25, dist 8.5->8.0, fov 54)", note: "jar whole — RAKA points at the jar (whole in frame, v2), TOMMY + court officials behind, hall + pillars" },
  { id: 3, angle: "medium two-shot", move: "pushIn3d (az -25)", note: "debate 1 — RAKA dialog (lip-sync) points west, TOMMY arms crossed, jar between them" },
  { id: 4, angle: "medium", move: "pushIn3d (az 20)", note: "debate 1b — TOMMY dialog (lip-sync) points at the jar, shakes his head; RAKA bows his head" },
  { id: 5, angle: "wide hall", move: "pushIn3d (az 0, dist 16->15, fov 70)", note: "court laughs — whole hall from due south (v2, no pillar in the way), officials many + whole, emperor on the throne (back to camera), RAKA small in the middle" },
  { id: 6, angle: "macro", move: "pushIn3d (az -55, dist 3.0->2.6, lookY 1.05)", note: "ball drop — west dragon jaw opens, bronze ball falls into the toad's mouth, jar trembles" },
  { id: 7, angle: "medium", move: "pushIn3d (az -10)", note: "debate 2 — TOMMY dialog (lip-sync) waves his hand dismissing; RAKA holds the fallen ball" },
  { id: 8, angle: "medium night", move: "pushIn3d (az 30)", note: "night watch — RAKA alone beside the jar, lanterns burning, starry sky" },
  { id: 9, angle: "wide tracking", move: "pushIn3d (az -75)", note: "messenger gallops in from the west — horse running, dust, city gate; RAKA + TOMMY at the gate" },
  { id: 10, angle: "medium two-shot", move: "pushIn3d (az 18)", note: "debate 3a — RAKA dialog (lip-sync) points west; messenger kneels with the scroll; TOMMY reads" },
  { id: 11, angle: "close-up", move: "pushIn3d (az 12)", note: "proof — TOMMY dialog (lip-sync) CU, doubt turns to wonder; scroll in hand; RAKA smiles behind" },
  { id: 12, angle: "high wide (whole shot, no cutaway)", move: "highAngle, extended to 118 f", note: "payoff — ruined Longxi from high above (collapsed houses, dust, people fleeing); v2: NO cut to the jar, ruins stay to the end" },
  { id: 13, angle: "medium two-shot", move: "pushIn3d (az -30)", note: "handshake — TOMMY + RAKA reach out (sparkle between hands); messenger rides away west in the background" },
  { id: 14, angle: "cutaway macro (high)", move: "pushIn3d (az -5, dist 4.2->3.8, through the shell gap)", note: "mechanism — sectioned jar: pendulum swings, hits the west rod, jaw snaps open, ball drops" },
  { id: 15, angle: "macro (whole shot, no cutaway)", move: "pushIn3d (az 180, elev 22)", note: "analogy — glass of water on the table (camera north, looking south so the truck crosses behind it), water ripples clear all shot; v2: NO cut to the jar" },
  { id: 16, angle: "medium", move: "pushIn3d (az -20, dist 8.5->8.0, fov 54)", note: "aftermath — historian writes the quake's direction at his desk (4.5,-1.0, v2); jar at the left edge, not covering; RAKA + TOMMY proud beside it, whole" },
  { id: 17, angle: "slow push-in CU", move: "pushIn3d (az -65)", note: "finale — RAKA from behind (full back) gazing at the jar + golden sunrise, TOMMY beside him, CTA voice, no UI" },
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

// S1 hook — LOW ANGLE CU on RAKA (0.9,1.6) holding the bronze ball up to the
// west dragon's mouth. dist 2.3 m, fov 48 -> visible height ~2.05 m at the
// subject, RAKA (1.9 m with quiff) fills ~65-70% of frame height; the jar +
// west dragon + toad behind him, hall pillars + blue sky at the frame edges.
// az 15 (lesson Video 92: az 30 puts props across the character; az 0 hides
// the held object behind the torso).
const S1 = toCamFn(lowAngle([0.9, 0, 1.6], 2.3, 0.7, { azDeg: 15, lookY: 1.15, fov: 48, creep: 0.08 }), 0, 127);
// S2 — MEDIUM 3/4 from the south-west (az -25, dist 8.5->8.0, fov 54):
// the whole jar (8 dragons + 8 toads), RAKA pointing at it, TOMMY + court
// officials behind. v2: was az -15 dist 5.2->4.6 — Raka's centre sat at
// ndcX +0.91 so his right half fell outside the frame (verify x240); the
// wider + further WSW angle puts Raka whole (+0.5..+0.7), the whole jar
// (-0.9..+0.3) and TOMMY whole at the left edge.
const S2 = toCamFn(pushIn3d([0.3, 0, 1.0], 8.5, 8.0, 4.9, { azDeg: -25, elevDeg: 6, lookY: 1.15, fov: 54 }), 127, 199);
// S3 — MEDIUM TWO-SHOT (az -25): RAKA dialog (lip-sync) points west, TOMMY
// arms crossed, sceptical; the jar stands between them.
const S3 = toCamFn(pushIn3d([0, 0, 1.8], 4.6, 4.2, 3.2, { azDeg: -25, elevDeg: 5, lookY: 1.2, fov: 46 }), 326, 131);
// S4 — MEDIUM on TOMMY (az 20, the mirror of S3 — not consecutive in angle,
// so the reverse still reads): TOMMY dialog (lip-sync), points at the jar.
const S4 = toCamFn(pushIn3d([-1.6, 0, 1.8], 3.8, 3.4, 2.9, { azDeg: 20, elevDeg: 5, lookY: 1.2, fov: 46 }), 457, 115);
// S5 — WIDE HALL from due south (az 0, dist 16->15, fov 70), camera in the
// courtyard looking into the open hall front: the whole court laughing —
// officials many + whole in a tightened semicircle, emperor on the throne
// (back to camera), RAKA small in the middle holding the jar. v2: was
// az -35 dist 12->11 — the camera sat 1.9 m from the (-6,4) pillar, which
// blocked ~45% of the left frame for the whole shot (verify f630/x580).
// az 0 puts the nearest pillar 9.5 m away and far outside the frame.
const S5 = toCamFn(pushIn3d([0, 0, -4.5], 16, 15, 5.6, { azDeg: 0, elevDeg: 8, lookY: 1.5, fov: 70 }), 572, 115);
// S6 — MACRO on the west dragon + toad (dist 3.0->2.6, fov 44, lookY 1.05):
// the jaw opens and the bronze ball falls into the toad's mouth; the jar
// trembles. BUGFIX (still gate f710): dist was 1.8 + lookY 1.2, so the
// visible band was y 0.55..1.85 — the toad (y 0.32) and the lower half of
// the fall were OUT of frame; only belly + boxes showed. At dist ~2.9 the
// band is y -0.1..2.2: head + falling ball + toad all in frame.
const S6 = toCamFn(pushIn3d([-1.2, 0, 0], 3.0, 2.6, 2.0, { azDeg: -55, elevDeg: 6, lookY: 1.05, fov: 44 }), 687, 117);
// S7 — MEDIUM on TOMMY (az -10): TOMMY dialog (lip-sync) waves his hand,
// dismissing; RAKA holds the fallen ball, stares at it.
const S7 = toCamFn(pushIn3d([-1.6, 0, 1.8], 4.2, 3.8, 3.0, { azDeg: -10, elevDeg: 5, lookY: 1.2, fov: 46 }), 804, 142);
// S8 — MEDIUM NIGHT (az 30): RAKA alone keeps watch beside the jar; lanterns
// burn warm; the jar is still; starry sky above the hall roofline.
const S8 = toCamFn(pushIn3d([0.9, 0, 1.6], 4.4, 4.0, 2.8, { azDeg: 30, elevDeg: 4, lookY: 1.1, fov: 46 }), 946, 80);
// S9 — WIDE TRACKING (az -75, elev 12): the messenger gallops in from the
// west along the road (horse + dust + city gate); RAKA + TOMMY at the gate.
const S9 = toCamFn(pushIn3d([-16, 0, 9], 14, 12, 5.0, { azDeg: -75, elevDeg: 12, lookY: 1.2, fov: 52 }), 1026, 85);
// S10 — MEDIUM TWO-SHOT (az 18): RAKA dialog (lip-sync) points west; the
// messenger kneels, hands over the scroll; TOMMY reads it.
const S10 = toCamFn(pushIn3d([0, 0, 2.4], 4.8, 4.4, 3.0, { azDeg: 18, elevDeg: 5, lookY: 1.1, fov: 46 }), 1111, 114);
// S11 — CLOSE-UP TOMMY (dist 2.8, fov 46): TOMMY dialog (lip-sync), his face
// changes from doubt to wonder; the scroll in his hand; RAKA smiles behind.
const S11 = toCamFn(pushIn3d([-0.5, 0, 2.0], 2.8, 2.4, 4.1, { azDeg: 12, elevDeg: 3, lookY: 1.2, fov: 46 }), 1225, 129);
// S12 — HIGH WIDE over ruined Longxi for the WHOLE shot (camera high above
// the town, looking down at the collapsed houses + dust + fleeing people).
// v2: S12b (hard cut at f1410 to a jar belly CU) DELETED — it threw the
// ruins away for the last 2 s of the payoff and the final frame was only
// bronze belly + toad (verify f1410). S12a extended 56 -> 118 frames;
// dustAt + the S12 refugees in cast.ts extended to match.
const S12a = toCamFn(highAngle([-70, 0, -25], 40, 18, { azDeg: -90, lookY: 0, fov: 55, creep: 0.03 }), 1354, 118);
// S13 — MEDIUM TWO-SHOT (az -30): TOMMY + RAKA reach out (sparkle between
// their hands); the messenger rides away west in the background.
const S13 = toCamFn(pushIn3d([0, 0, 1.8], 4.6, 4.2, 3.0, { azDeg: -30, elevDeg: 5, lookY: 1.2, fov: 46 }), 1472, 111);
// S14 — CUTAWAY X-RAY macro (az -5, almost due south, straight through the
// 120-degree shell gap; dist 4.2->3.8 so the whole sectioned jar fits):
// the heavy pendulum swings, touches the west rod, the jaw snaps open, the
// ball drops. BUGFIX (still gate f1660): az was -45 + dist 2.2, so the
// camera stared at the shell wall — flat tan + empty floor, no mechanism.
const S14 = toCamFn(pushIn3d([0, 0, 0], 4.2, 3.8, 4.5, { azDeg: -5, elevDeg: 8, lookY: 1.15, fov: 44 }), 1583, 165);
// S15 — MACRO on the glass of water for the WHOLE shot, camera NORTH of the
// table looking SOUTH (az 180, elev 22 — the old elev 10 looked along the
// water surface so the ripple rings read as one faint line, verify x1760;
// at 22 deg the rings read as clear ellipses) with the truck crossing the
// courtyard road (z 13) behind the glass, in the top of the frame.
// v2: S15b (hard cut at f1810 to a jar belly CU) DELETED — it abandoned the
// glass 2 s in, so the ripples were barely seen and the truck never
// appeared (verify x1840: jar belly only). S15a extended 62 -> 110 frames.
const S15a = toCamFn(pushIn3d([4.2, 0, 3.5], 1.9, 1.6, 2.2, { azDeg: 180, elevDeg: 22, lookY: 1.0, fov: 44 }), 1748, 110);
// S16 — MEDIUM from the south-west (az -20, dist 8.5->8.0, fov 54): the
// historian writes the quake's direction on his scroll at his desk (now
// (4.5,-1.0), historian behind it at (4.5,-1.9)); the jar stands at the
// left edge (east half in frame, not covering anyone); RAKA (3.2,0.2) +
// TOMMY (1.8,0.6) stand proud east of the jar, whole in frame. v2: was
// az -20 dist 6.0 target (2,-2) with the desk at (5,-5.5) — the jar (4 m
// from the lens) filled the frame, the historian read tiny behind it, and
// Raka's head was cut at the right edge (verify x1870). az -20 also keeps
// the (3,3) lantern post off Raka, at the right side as foreground.
const S16 = toCamFn(pushIn3d([3.4, 0, 0.3], 8.5, 8.0, 3.5, { azDeg: -20, elevDeg: 5, lookY: 1.15, fov: 58 }), 1858, 111); // v2b: target x 2.6->3.4 + fov 54->58 — historian now at (5.7,-0.6) needs room at frame right (proj: head +0.62, R edge +0.72 at end; pillar (6,-2) clears his face, only touches his left shoulder edge); Tommy L edge -0.79, Raka -0.09, jar sliver at left edge as v2
// S17 — FINALE slow push-in CU to RAKA from BEHIND (0.9,1.8), camera on the
// RAKA->jar line (az -65): his back + quiff fill the frame, the jar + golden
// sunrise beyond him; TOMMY beside him; fade out f2109-2121.
const S17 = toCamFn(pushIn3d([0.9, 0, 1.8], 3.6, 2.8, 4.5, { azDeg: -65, elevDeg: 3, lookY: 1.25, fov: 46 }), 1969, 152);

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1 }],
  2: [{ f: 127, s: S2 }],
  3: [{ f: 326, s: S3 }],
  4: [{ f: 457, s: S4 }],
  5: [{ f: 572, s: S5 }],
  6: [{ f: 687, s: S6 }],
  7: [{ f: 804, s: S7 }],
  8: [{ f: 946, s: S8 }],
  9: [{ f: 1026, s: S9 }],
  10: [{ f: 1111, s: S10 }],
  11: [{ f: 1225, s: S11 }],
  12: [{ f: 1354, s: S12a }],
  13: [{ f: 1472, s: S13 }],
  14: [{ f: 1583, s: S14 }],
  15: [{ f: 1748, s: S15a }],
  16: [{ f: 1858, s: S16 }],
  17: [{ f: 1969, s: S17 }],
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
