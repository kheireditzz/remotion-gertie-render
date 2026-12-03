// Timeline of the Joe Simpson short — "The Climber Crawled Five Miles on a
// Broken Leg." (Video 45, True Toon Tales).
// Vertical 9:16, 720x1280, 30 fps, 2402 frames (80.04 s voice, words.json:
// ~/cartoon-shorts-10/joe-simpson/voice/words.json, 283 words, Casper EN speed 150).
// Shots timed to the voice words; camera grammar from the bridge short: continuous
// slow push-ins (creeping holds), smootherstep glides 24-32 f, big reframes are cuts,
// impacts are 7-frame kicks that flip sign every frame, no hand-held float, no
// whip-pans. Every visual reaction lands 0-3 frames before its word.
//
// KUALITAS REFERENSI — VIDEO ES PUTER (Kondo, 2 Des 2026): round smooth shapes
// (round snow peaks, round moraine boulders, big round character heads + full round
// bodies), characters BIG in frame (medium/close-up dominant, 60-70% frame height),
// warm soft light, harmonious palette, cameras wide -> medium -> close-up ->
// cutaway -> high angle -> golden hour. No sharp boxes, no facets.
//
// WORLD LAYOUT (metres, y=0 snow, front faces +z):
// - The Siula Grande summit at (0,0,-25): Joe + Simon stand on the snow summit,
//   many round snow peaks ringing the horizon (radius ~120).
// - The ridge trail along z=8..10: Joe + Simon walk FORWARD down it in S2b.
// - The snow cornice / ice cliff at (12,0,-20): Yates falls through the cornice
//   (S3a), Simpson slips off the ice cliff and his leg snaps (S3b).
// - The lowering slope at (-10,0,-10): Yates lowers Simpson down it (S3c).
// - THE CREVASSE at (20,0,-25): a deep ice slot between two blue ice walls, dark
//   mouth, a ledge inside. Simpson hangs over it (S4a), the rope is cut (S4b),
//   he falls into it (S4c), sits on the ledge (S5a), lowers himself deeper
//   through it (S6a) and out the snow-slope exit (S6b).
// - The glacier / moraine at z=15..20: MANY round moraine boulders + ice seracs.
//   Joe crawls across it (S7a).
// - BASE CAMP at (-30,0,-25): 3-4 colourful tents + gear + Richard (green
//   jacket) + 2-3 background figures. Yates packs to leave (S7b); the reunion (S8a).
// - Snowstorm particles during the descent (S3-S4); the storm clears (S5+);
//   golden hour in the callback (S8).
// Camera safety: no boulder / serac / tent stands within 5 m of any camera path
// or blocks any camera ray — enforced at build time in world.ts (camClear) and
// verified by ~/workspace/cartoon-shorts-10/joe-simpson/check-clearance.py.
//
// RIG CHECK (every script action: BISA, or "Stage it as" — skill 3d-video-studio):
// - "crawled five miles on a broken leg" -> STAGE IT AS seated-drag: Joe pose
//   DUDUK (sitOn) + position translates FORWARD over the snow, ice axe in hand,
//   bandaged leg dragged — real forward motion, NOT a walk cycle in place, NOT
//   prone (flat 2D characters cannot crawl prone). S1a, S6b, S7a, S8a.
// - "fell into a crevasse" -> Joe falls + dissolves to sitting on the ledge
//   inside the crevasse (S4c -> S5a). No gore: the broken leg is only a white
//   bandage, no blood.
// - "cut the rope" -> Yates's arm raised with the knife (armTo / ["knife", k])
//   + the rope visibly splits into two segments + Joe falls (S4b). No close-up
//   of fingers / the blade.
// - "hung in mid-air" -> Joe hangs from the rope, swaying gently, legs
//   folded (bob/lean OK). S4a.
// - "lowered himself deeper" -> Joe sits, descending slowly on the rope
//   inside the crevasse. S6a.
// - "Yates dragged to the edge" -> Yates leans back, feet sliding forward
//   to the edge (translate + lean). S4b.
//
// TABEL KONTINUITAS (every change happens ON SCREEN in the named setup):
// - the rope: intact between Joe and Simon (S2-S4a) -> cut into two segments
//   (S4b+) -> gone (S6+, except the lowering rope inside the crevasse in S6a).
// - Joe's right leg: normal (S1b? no — the hook is a flash-forward of the
//   crawl, so bandaged from frame 0) -> bandaged white after the snap (f611),
//   stays bandaged to the end.
// - snowstorm: rising storm (S3-S4) -> cleared (S5+) -> bright golden (S8).
// - Yates: with Joe (S2-S4) -> alone (S5b, S7b) -> reunion (S8a).
// - sky: blue day (S1-S7, greying into the storm in S3-S4) -> golden hour (S8).
export const FPS = 30;
export const TOTAL = 2402;
export const D0 = 0; // snow (m)
export const SUMMIT: V3 = [0, 0, -25]; // Siula Grande summit
export const CORNICE: V3 = [12, 0, -20]; // snow cornice / ice cliff
export const SLOPE: V3 = [-10, 0, -10]; // lowering slope
export const CREVASSE: V3 = [20, 0, -25]; // the crevasse (ice slot)
export const GLACIER: V3 = [5, 0, 17]; // glacier / moraine
export const CAMP: V3 = [-30, 0, -25]; // base camp
export const JOE_HOOK: V3 = [0, 0, 2]; // Joe's hook crawl position
export const JOE_SUMMIT: V3 = [-1, 0, -25]; // Joe on the summit
export const SIMON_SUMMIT: V3 = [1.5, 0, -25]; // Simon on the summit
export const JOE_ANCHOR: V3 = [12, 0, -15]; // Joe anchoring at the cornice
export const SIMON_CORNICE: V3 = [12, 0.7, -19.5]; // Simon at the cornice lip (on the 0.7 m snow platform)
export const JOE_CLIFF: V3 = [8, 0, -16]; // Joe at the ice cliff
export const SIMON_LOWER: V3 = [-5, 0, -14]; // Simon lowering Joe down the slope
export const JOE_HANG: V3 = [20, 1.0, -25]; // Joe hanging over the crevasse
export const SIMON_EDGE: V3 = [16, 0, -21]; // Simon at the crevasse edge
export const JOE_LEDGE: V3 = [20, 0.3, -25.5]; // Joe on the ledge inside the crevasse
export const JOE_EXIT: V3 = [20, 0, -21]; // the crevasse exit (snow slope)
export const RICHARD_CAMP: V3 = [-30, 0, -26]; // Richard at base camp
export const ENDCARD_START = TOTAL - 150; // last 5 s: Subscribe + Like + Share (visual only)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- story beats (frames at 30 fps, from words.json) ----------------
export const THE = 0;           // "The" 0.00 s — hook punch word
export const CLIMBER = 8;       // "climber" 0.26 s
export const CRAWLED = 17;      // "crawled" 0.56 s
export const CUT_HOOK = 92;     // "cut" 3.06 s — the hook punch word
export const IN = 124;          // "In" 4.12 s — start of the setting
export const Y1985 = 132;       // "1985," 4.40 s
export const JOE = 163;         // "Joe" 5.42 s
export const SIMPSON = 170;     // "Simpson" 5.68 s
export const YATES = 194;       // "Yates" 6.48 s
export const STOOD = 203;       // "stood" 6.76 s
export const SIULA = 224;       // "Sula" 7.48 s
export const FIRST = 317;       // "First" 10.56 s — the descent begins
export const NOW = 358;         // "now" 11.94 s
export const DOWN = 383;        // "down." 12.76 s
export const YATES2 = 411;      // "Yates" 13.70 s — start of the action
export const FELL = 416;        // "fell" 13.88 s — YATES FALLS through the cornice (KICK)
export const CORNICE_W = 435;   // "cornice," 14.50 s
export const DROPPING = 455;    // "dropping" 15.16 s
export const ROPE_W = 491;      // "rope" 16.36 s
export const CAUGHT = 495;      // "caught" 16.50 s
export const NEXT = 523;        // "Next" 17.44 s
export const SIMPSON2 = 548;    // "Simpson" 18.26 s — SIMPSON SLIPS off the ice cliff (KICK)
export const SLIPPED = 552;     // "slipped" 18.40 s
export const CLIFF_W = 575;     // "cliff," 19.16 s
export const RIGHT = 598;       // "right" 19.94 s
export const LEG = 604;         // "leg" 20.14 s
export const SNAPPED = 611;     // "snapped." 20.36 s — the leg snaps; the bandage appears
export const SO = 638;          // "So" 21.26 s — the lowering begins
export const TIED = 653;        // "tied" 21.76 s
export const LOWERED = 687;     // "lowered" 22.90 s
export const THREE = 715;       // "three" 23.84 s
export const STORM_W = 757;     // "storm." 25.24 s
export const NEAR = 784;        // "Near" 26.14 s — start of the snap
export const GLACIER_W = 794;   // "glacier," 26.46 s
export const YATES3 = 811;      // "Yates" 27.04 s — lowers him over the edge
export const LOWERED2 = 817;    // "lowered" 27.24 s
export const EDGE_W = 850;      // "edge." 28.34 s
export const SIMPSON3 = 860;    // "Simpson" 28.66 s
export const HUNG = 880;        // "hung" 29.34 s — Simpson hangs in mid-air
export const NOTHING = 913;     // "nothing" 30.44 s
export const HE = 948;          // "He" 31.60 s
export const YATES4 = 990;      // "Yates" 33.00 s — cannot pull him back
export const FOR = 1034;        // "For" 34.46 s — over an hour, dragged to the edge
export const DRAGGED = 1070;    // "dragged" 35.66 s
export const EDGE2 = 1096;      // "edge." 36.54 s
export const YATES5 = 1120;     // "Yates" 37.34 s — one choice left
export const HE2 = 1169;        // "He" 38.96 s
export const CUT = 1175;        // "cut" 39.16 s — THE ROPE IS CUT (KICK)
export const ROPE2 = 1184;      // "rope." 39.46 s
export const SIMPSON4 = 1208;   // "Simpson" 40.26 s
export const FELL2 = 1214;      // "fell" 40.46 s — falls into the crevasse (KICK)
export const FIFTY = 1221;      // "50" 40.70 s
export const CREVASSE_W = 1267; // "crevasse." 42.24 s
export const LUCKILY = 1298;    // "Luckily," 43.26 s — start of the deadpan
export const LEDGE = 1319;      // "ledge" 43.96 s
export const BROKE = 1349;      // "broke" 44.96 s
export const UNLUCKILY = 1389;  // "Unluckily," 46.30 s
export const PARTNER = 1409;    // "partner" 46.96 s
export const DEAD = 1431;       // "dead" 47.70 s
export const WALKED = 1446;     // "walked" 48.20 s
export const CAMP_W = 1462;     // "camp" 48.74 s
export const HERE = 1491;       // "Here" 49.70 s — start of the explanation
export const COULD = 1540;      // "could" 51.34 s
export const LOWERED3 = 1580;   // "lowered" 52.66 s — lowers himself deeper
export const DEEPER = 1595;     // "deeper" 53.16 s
export const AND = 1658;        // "And" 55.26 s — there was one: the snow slope
export const STEEP = 1698;      // "steep" 56.60 s
export const SLOPE_W = 1713;    // "slope" 57.10 s
export const GLACIER2 = 1736;   // "glacier," 57.86 s
export const TRAPDOOR = 1798;   // "trapdoor." 59.94 s
export const THEN = 1820;       // "Then" 60.66 s — start of the consequence (the crawl)
export const CRAWL_W = 1835;    // "crawl," 61.16 s
export const FIVE = 1852;       // "five" 61.74 s
export const MILES = 1861;      // "miles" 62.04 s
export const ROCK_W = 1884;     // "rock," 62.80 s
export const THREE2 = 1951;     // "three" 65.04 s
export const DAYS = 1956;       // "days" 65.20 s
export const CRAWLING = 1961;   // "crawling" 65.36 s
export const BACK = 2003;       // "Back" 66.76 s — back at camp
export const CAMP2 = 2012;      // "camp," 67.06 s
export const YATES6 = 2027;     // "Yates" 67.56 s — packing to leave
export const PACKING = 2035;    // "packing" 67.84 s
export const SIMPSON5 = 2074;   // "Simpson" 69.14 s — start of the callback
export const REACHED = 2078;    // "reached" 69.26 s
export const CAMP3 = 2087;      // "camp" 69.56 s
export const JUST = 2095;       // "just" 69.84 s
export const HOURS = 2100;      // "hours" 70.00 s
export const HE3 = 2158;        // "He" 71.94 s
export const LIVED = 2164;      // "lived" 72.14 s
export const WROTE = 2181;      // "wrote" 72.70 s
export const BOOK = 2189;       // "book" 72.96 s
export const TOUCHING = 2193;   // "touching" 73.10 s
export const VOID = 2207;       // "void." 73.56 s
export const DOCTORS = 2230;    // "Doctor" 74.34 s — said he would never climb again
export const NEVER = 2251;      // "never" 75.04 s
export const TWO = 2291;        // "Two" 76.36 s
export const LATER = 2300;      // "later," 76.66 s
export const CLIMBED = 2317;    // "climbed" 77.24 s
export const SOME = 2349;       // "Some" 78.30 s
export const NEVER2 = 2362;     // "never" 78.74 s
export const STAYED = 2368;     // "stayed" 78.94 s
export const DOWN_W = 2375;     // "down." 79.16 s — the last word

// ---------------- beat boundaries (frames) ----------------
// Hook 0-124 | Setting 124-411 | Action 411-784 | Snap 784-1298 |
// Deadpan 1298-1491 | Explanation 1491-1820 | Consequence 1820-2074 |
// Callback 2074-2402 (golden)

// ---------------- animated world state (0..1, no pop-in anywhere) ----------------
/** no lightning in this video: no white flash, ever (the overlay stays inert) */
export const FLASHES: number[] = [];
export const flashAt = (_f: number): number => 0;
/** the snowstorm: rises with the descent (411f), holds through the snap, clears after the fall (1298f) */
export const stormU = (f: number) => smooth((f - 411) / 40) * (1 - smooth((f - 1298) / 60));
/** dim blue light inside the crevasse: from the moment Joe lands on the ledge
 *  (1240f, QA fix — the ledge sit now starts at f1239, not f1298), through the
 *  deadpan (1298-1389), and while lowering deeper (1491-1658) */
export const crevasseDimAt = (f: number) => {
  const wins: [number, number, number][] = [[1240, 1389, 1], [1491, 1658, 0.7]];
  let dim = 0;
  for (const [a, b, u] of wins) {
    if (f >= a && f < b) {
      const ain = smooth((f - a) / 25);
      const aout = 1 - smooth((f - (b - 25)) / 25);
      dim = Math.max(dim, u * ain * aout);
    }
  }
  return 1 - 0.62 * dim;
};
/** Joe's hook crawl (S1a): seated-drag FORWARD over the snow toward the camera, 0-60f */
export const joeHookAt = (f: number): { x: number; z: number; moving: boolean } => {
  const u = smooth(f / 60);
  return { x: 0, z: 2 + 3 * u, moving: u < 0.995 };
};
/** Joe + Simon walk FORWARD down the ridge trail in S2b (300-407f) */
export const ridgeWalkAt = (f: number, k: number): { x: number; z: number; moving: boolean } => {
  const u = smooth((f - (300 + k * 12)) / 90);
  return { x: 4 - k * 1.5 - 8 * u, z: 9 - k * 1.0 - 2 * u, moving: u < 0.995 };
};
/** Joe is lowered down the snow slope in S3c (638-784f): seated, sliding down-slope.
 *  The slope surface is y = 0.9 - 0.15*(z+10) (see world.ts) — Joe rides ON it. */
export const joeLowerAt = (f: number): { x: number; y: number; z: number; moving: boolean } => {
  const u = smooth((f - 638) / 146);
  const z = -13 + 6 * u;
  return { x: -7 - 6 * u, y: 0.9 - 0.15 * (z + 10), z, moving: u < 0.995 };
};
/** Joe hangs over the crevasse in S4a (784-1214f): a slow sway, feet dangling */
export const joeHangAt = (f: number): { x: number; y: number; z: number } => ({
  x: 20 + 0.35 * Math.sin((f - 784) * 0.045),
  y: 1.0 + 0.06 * Math.sin((f - 784) * 0.09),
  z: -25,
});
/** Yates is dragged to the edge in S4b (1034-1175f): leaning back, feet sliding forward */
export const simonDragAt = (f: number): { x: number; z: number; lean: number; moving: boolean } => {
  const u = smooth((f - 1034) / 141);
  return { x: 14 + 3 * u, z: -20 - 3 * u, lean: -0.3 * u, moving: u < 0.995 };
};
/** Joe falls into the crevasse in S4c (1214-1240f): sinks onto the ledge
 *  (y 1.0 -> 0.3, the ledge top), then the ledge sit takes over — no pop, no gap */
export const joeFallAt = (f: number): { x: number; y: number; z: number; visible: boolean } => {
  const u = smooth((f - 1214) / 26);
  return { x: 20, y: 1.0 - 0.7 * u, z: -25, visible: u < 0.95 };
};
/** Joe lowers himself deeper inside the crevasse in S6a (1491-1658f): down, then toward the exit */
export const joeDeepAt = (f: number): { x: number; y: number; z: number } => {
  const down = smooth((f - 1491) / 110);
  const out = smooth((f - 1600) / 58);
  return { x: 20, y: 1.0 - 0.7 * down, z: -25 + 2.5 * out };
};
/** Joe emerges from the crevasse exit in S6b (1658-1820f): seated-drag up the snow slope */
export const joeExitAt = (f: number): { x: number; z: number; moving: boolean } => {
  const u = smooth((f - 1658) / 162);
  return { x: 20 - 2 * u, z: -21.5 + 7.5 * u, moving: u < 0.995 };
};
/** Joe's long crawl across the glacier in S7a (1820-2003f): seated-drag FORWARD */
export const joeCrawlAt = (f: number): { x: number; z: number; moving: boolean } => {
  const u = smooth((f - 1820) / 183);
  return { x: 10 - 10 * u, z: 18 - 2 * u, moving: u < 0.995 };
};
/** Yates walks back to camp alone in S5b (1389-1491f) */
export const simonWalkBackAt = (f: number): { x: number; z: number; moving: boolean } => {
  const u = smooth((f - 1389) / 102);
  return { x: 0 - 14 * u, z: -10 - 8 * u, moving: u < 0.995 };
};
/** Joe reaches camp in S8a (2074-2200f): seated-drag into camp */
export const joeArriveAt = (f: number): { x: number; z: number; moving: boolean } => {
  const u = smooth((f - 2074) / 126);
  return { x: -18 - 6 * u, z: -20 - 2 * u, moving: u < 0.995 };
};

// ---------------- rope state ----------------
/** rope anchor points (world space, ~shoulder height) for the intact rope.
 *  Returns null when the rope is not in the scene at frame f. */
export const ropeEndsAt = (f: number): { joe: V3; simon: V3 } | null => {
  if (f >= 1175) return null; // cut at f1175 — the two segments are handled by ropeCutAt
  if (f < 124) return null; // hook: the rope is cut already (flash-forward); shown as a foreground prop instead
  if (f < 300) return { joe: [-1, 1.6, -25], simon: [1.5, 1.6, -25] }; // S2a summit
  if (f < 411) { const j = ridgeWalkAt(f, 0), s = ridgeWalkAt(f, 1); return { joe: [j.x, 1.6, j.z], simon: [s.x, 1.6, s.z] }; } // S2b
  if (f < 548) return { joe: [12, 1.6, -15], simon: [12, 2.3, -19.5] }; // S3a cornice (Simon on the 0.7 m platform)
  if (f < 638) return { joe: [8, 1.6, -16], simon: [10, 1.6, -13] }; // S3b ice cliff
  if (f < 784) { const j = joeLowerAt(f); return { joe: [j.x, j.y + 1.6, j.z], simon: [-5, 1.6, -14] }; } // S3c lowering
  if (f < 1096) { const h = joeHangAt(f); return { joe: [h.x, h.y + 0.9, h.z], simon: [16, 1.6, -21] }; } // S4a hanging
  if (f < 1175) { const h = joeHangAt(f), d = simonDragAt(f); return { joe: [h.x, h.y + 0.9, h.z], simon: [d.x, 1.6, d.z] }; } // S4b dragged
  return null;
};
/** after the cut (f>=1175): Simon's dangling segment + Joe's falling segment.
 *  cutPoint: the cut happens ~35% along the rope from Simon. */
export const ropeCutAt = (f: number): { simon: V3; cut: V3; joe: V3 | null } | null => {
  if (f < 1175) return null;
  if (f >= 1298) return null; // both segments gone once Joe is on the ledge
  const h = joeHangAt(f), d = simonDragAt(Math.min(f, 1175));
  const simon: V3 = [d.x, 1.6, d.z];
  const joeTop: V3 = [h.x, h.y + 0.9, h.z];
  const cut: V3 = [
    simon[0] + (joeTop[0] - simon[0]) * 0.35,
    simon[1] + (joeTop[1] - simon[1]) * 0.35 - 0.9 * smooth((f - 1175) / 30), // the cut end drops and dangles
    simon[2] + (joeTop[2] - simon[2]) * 0.35,
  ];
  if (f < 1214) return { simon, cut, joe: joeTop }; // Joe still hangs on his segment
  const fall = joeFallAt(f);
  return { simon, cut, joe: fall.visible ? [fall.x, fall.y + 0.9, fall.z] : null };
};
/** the lowering rope inside the crevasse in S6a (1491-1658f): vertical, from the slot top to Joe */
export const ropeDeepAt = (f: number): { top: V3; joe: V3 } | null => {
  if (f < 1491 || f >= 1658) return null;
  const j = joeDeepAt(f);
  return { top: [20, 3.2, -25], joe: [j.x, j.y + 0.9, j.z] };
};

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night" | "silver";
export type Crowd = "hook" | "setting" | "action" | "snap" | "deadpan" | "explain" | "consequence" | "callback";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 124, light: "day", crowd: "hook", tau: (t) => t },        // hook: STOP SCROLL — Joe crawling on a broken leg, then his face + the cut rope
  { id: 2, a: 124, b: 411, light: "day", crowd: "setting", tau: (t) => t },   // setting: the summit, then walking down the ridge
  { id: 3, a: 411, b: 784, light: "day", crowd: "action", tau: (t) => t },    // action: cornice fall, leg snaps, the lowering
  { id: 4, a: 784, b: 1298, light: "day", crowd: "snap", tau: (t) => t },     // snap: hanging, dragged to the edge, the rope is cut, the fall
  { id: 5, a: 1298, b: 1491, light: "day", crowd: "deadpan", tau: (t) => t }, // deadpan: the ledge — luckily / unluckily, Yates walks back alone
  { id: 6, a: 1491, b: 1820, light: "day", crowd: "explain", tau: (t) => t }, // explanation: deeper into the crevasse, the snow-slope exit
  { id: 7, a: 1820, b: 2074, light: "day", crowd: "consequence", tau: (t) => t }, // consequence: the crawl, base camp packing
  { id: 8, a: 2074, b: TOTAL, light: "golden", crowd: "callback", tau: (t) => t }, // callback: golden camp, the reunion, the book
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
// S1 hook — STOP SCROLL. S1a: Joe seated-drag crawling FORWARD over the snow
// toward the camera, BIG (~60% frame height), bandaged right leg, ice axe in
// hand. S1b (hard cut at f=60): close-up of Joe's face looking up at the cliff,
// the cut rope end dangling in the foreground. No establishing shot.
const S1a = (f: number) => dolly([0, 1.6, 9.5], [0, 1.0, 3.5], pushK(f, 0, 0.0015), { fov: 44 }); // Joe crawling toward the lens, BIG
const S1b = (f: number) => dolly([0.4, 1.9, 7.8], [0, 1.3, 5], pushK(f, 60, 0.0018), { fov: 42 }); // Joe's face looking up, the cut rope in front
// S2 setting: the summit wide (two climbers on Siula Grande, many snow peaks),
// then Joe + Simon walk FORWARD down the ridge trail, the camera TRACKING
// alongside them from the south — profile, big, peaks behind them
const S2a = (f: number) => dolly([-16, 8, 8], [0, 3, -25], pushK(f, 124, 0.001), { fov: 50 });
const S2b = (f: number) => { const p = ridgeWalkAt(f, 0); return dolly([p.x + 2, 2.2, p.z + 8], [p.x, 1.2, p.z], pushK(f, 300, 0.0012), { fov: 46 }); };
// S3 action — three beats, three cuts. S3a: Yates falls through the cornice,
// the rope catches him. S3b: Simpson slips off the ice cliff, his leg snaps.
// S3c: Yates lowers Simpson down the snow slope, the storm rising.
const S3a = (f: number) => dolly([5, 2.5, -11], [12, 1.5, -20], pushK(f, 411, 0.0012), { fov: 46 });
const S3b = (f: number) => dolly([4, 2, -10], [8, 1.2, -16], pushK(f, 548, 0.0015), { fov: 44 });
const S3c = (f: number) => { const p = joeLowerAt(f); return dolly([p.x + 3, p.y + 2.5, p.z + 7], [p.x, p.y + 1, p.z], pushK(f, 638, 0.0012), { fov: 46 }); };
// S4 snap — hanging, dragged to the edge, the cut, the fall. S4a: Simpson
// hangs in mid-air over the dark crevasse mouth, swaying. S4b: Yates is dragged
// to the edge and CUTS the rope. S4c: Simpson falls into the crevasse.
const S4a = (f: number) => dolly([20, 2, -16], [20, 1.2, -25], pushK(f, 784, 0.001), { fov: 44 });
const S4b = (f: number) => dolly([11, 2.2, -13], [16, 1.2, -22], pushK(f, 1096, 0.0015), { fov: 46 });
const S4c = (f: number) => dolly([20, 2.5, -19], [20, 0.8, -25], pushK(f, 1214, 0.0012), { fov: 46 });
// S5 deadpan: Joe sits on the ledge inside the crevasse, dim blue light (S5a),
// then Yates walks back to camp alone (S5b)
const S5a = (f: number) => dolly([20, 1.6, -19], [20, 0.6, -25.5], pushK(f, 1298, 0.0015), { fov: 44 });
const S5b = (f: number) => { const p = simonWalkBackAt(f); return dolly([p.x + 2, 2.2, p.z + 8], [p.x, 1.2, p.z], pushK(f, 1389, 0.0012), { fov: 46 }); };
// S6 explanation: the cutaway — Joe lowers himself deeper into the crevasse
// on the rope (S6a), then the snow-slope exit and Joe emerges onto the glacier (S6b)
const S6a = (f: number) => dolly([20, 2.5, -17], [20, 0.8, -25], pushK(f, 1491, 0.001), { fov: 46 });
const S6b = (f: number) => { const p = joeExitAt(f); return dolly([p.x - 4, 2.5, p.z + 8], [p.x, 1, p.z], pushK(f, 1658, 0.001), { fov: 48 }); };
// S7 consequence: the long crawl across the glacier and moraine (S7a), then
// base camp — Yates packing to leave, Richard and the tents (S7b)
const S7a = (f: number) => { const p = joeCrawlAt(f); return dolly([p.x + 0.8, 1.7, p.z + 4.5], [p.x, 1, p.z], pushK(f, 1820, 0.0012), { fov: 46 }); };
const S7b = (f: number) => dolly([-24, 2.5, -16], [-30, 1.2, -25], pushK(f, 2003, 0.0012), { fov: 48 });
// S8 callback — echo of the hook in golden light: Joe reaches camp, Yates turns,
// the reunion (S8a), then Joe's smiling close-up with the book (S8b)
const S8a = (f: number) => dolly([-22, 2.5, -14], [-27, 1.2, -23], pushK(f, 2074, 0.001), { fov: 48 });
const S8b = (f: number) => dolly([-24.5, 1.8, -18], [-26.5, 1.4, -22.5], pushK(f, 2252, 0.0018, 0.004, 30), { fov: 42 });

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 60, cut: true, s: S1b }, // hard cut at 2 s: the crawl -> Joe's face + the cut rope (no swoop)
  ],
  2: [
    { f: 124, s: S2a },
    { f: 300, dur: 30, s: S2b },
  ],
  3: [
    { f: 411, s: S3a },
    { f: 548, cut: true, s: S3b },
    { f: 638, cut: true, s: S3c },
  ],
  4: [
    { f: 784, s: S4a },
    { f: 1096, cut: true, s: S4b },
    { f: 1214, cut: true, s: S4c },
  ],
  5: [
    { f: 1298, s: S5a },
    { f: 1389, dur: 28, s: S5b },
  ],
  6: [
    { f: 1491, s: S6a },
    { f: 1658, dur: 30, s: S6b },
  ],
  7: [
    { f: 1820, s: S7a },
    { f: 2003, cut: true, s: S7b },
  ],
  8: [
    { f: 2074, s: S8a },
    { f: 2252, dur: 28, s: S8b },
  ],
};

// impact kicks: the hook "cut" (92f, small), Yates falls through the cornice
// (416f), the leg snaps (548f), the rope is cut (1175f), the fall into the
// crevasse (1214f). Flip sign every frame, decay over 7 f each.
const KICKS: [number, number][] = [
  [CUT_HOOK / FPS, 0.3],
  [FELL / FPS, 0.5],
  [SIMPSON2 / FPS, 0.5],
  [CUT / FPS, 0.5],
  [FELL2 / FPS, 0.5],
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
