// Timeline of the Nancy Johnson ice cream short — "She Invented Ice Cream With a Bucket,
// a Crank, and a Handful of Salt" (Video 18, True Toon Tales).
// Vertical 9:16, 720x1280, 30 fps, 2490 frames (82.99 s voice, words.json:
// ~/cartoon-shorts-10/ice-cream-1843/voice/words.json, 267 words). Shots timed to the voice
// words; camera grammar from the bridge short: continuous slow push-ins (creeping holds),
// smootherstep glides 24-32 f, big reframes are cuts, impacts are 7-frame kicks that
// flip sign every frame, no hand-held float, no whip-pans (QA audit 1 Des 2026: 26/30
// defects were fast whip-pan transitions). Every visual reaction lands 0-3 f before its word.
//
// KUALITAS REFERENSI — VIDEO ES PUTER (Kondo, 2 Des 2026): this video must look as good
// as the reference es puter video (Indonesian market, 55 s): round smooth shapes
// (sphere tree canopies, big round character heads + full round bodies, high-segment
// cylinders), characters BIG in frame (medium/close-up dominant, 60-70% frame height),
// warm soft light, harmonious palette, a CLEAN bucket cutaway (blue salt water + metal
// cylinder + S-paddle + cream freezing wall-to-centre), cameras wide -> medium ->
// close-up -> cutaway -> high angle -> golden hour. No sharp boxes, no facets.
//
// WORLD LAYOUT (metres, y=0 ground, front faces +z):
// - The 1843 Philadelphia kitchen at the origin: wooden table at (0,0,-2), the freezer
//   bucket ON the table at (0, ~0.95, -2), Nancy behind the table at (0,0,-3.6) facing
//   +z. Back wall z=-6 with shelves + window; brick fireplace at (-5,0,-5.5).
// - The frozen pond at (-42,0,-34): ice sheet, ice cutters sawing blocks, round-canopy
//   trees around it, snow on the ground.
// - The Philadelphia street at (42,0,-28): brick row houses, the ice cream parlor front,
//   Fussell's factory at (52,0,-32) with a chimney, a horse cart, crowds.
// Camera lesson from Video 17 (D.B. Cooper v3): a tree trunk 1.3 m from the S1b camera
// swept a 98% dark-red void across the frame. Every camera path here keeps >= 5 m from
// every tree trunk — kitchen trees at x +/-9..10, pond trees >= 7 m from pond cameras,
// street trees >= 7 m from street cameras. Verified by /tmp/check_icecream_cams.py.
//
// RIG CHECK (every script action: BISA, or "Stage it as" — skill 3d-video-studio):
// - "she invented a machine... a bucket, a crank, and a handful of salt" -> the hook:
//   CLOSE-UP of the crank turning in Nancy's hand + the wooden bucket + the pewter
//   cylinder, her excited face behind it, from frame 0 — BISA (crank arm is a 3D prop
//   that rotates; Nancy's 2D card draws a ["crank", phase] arm that circles with it).
// - "Before Nancy, making ice cream meant stirring a pot for hours" -> the frozen pond
//   wide, then ice cutters SAWING blocks and carrying them — BISA (saw animates,
//   cutters walk FORWARD carrying blocks, no treadmill).
// - "she poured cream and sugar into a metal cylinder" -> Nancy pours ON SCREEN at
//   "cylinder" (720f): the jug tilts, a cream stream falls into the cylinder — BISA.
// - "she turned the crank... paddles scraped the ice off the walls" -> the crank turns
//   and the S-paddle inside the cylinder rotates + scrapes, ON SCREEN — BISA.
// - "Thirty minutes of cranking" -> the scoop: Nancy lifts a spoonful of smooth thick
//   ice cream, ON SCREEN at "smooth" (1080f) — BISA (spoon + cream ball are 3D props).
// - "Luckily, the salt made the ice colder... Unluckily, someone still had to turn the
//   crank" -> the rich gentleman tastes a spoonful and GRINS at "Luckily", Nancy keeps
//   cranking at "Unluckily" — BISA (taste = icecream prop to the mouth, grin swap).
// - "the salt made the ice freeze at minus twenty-one degrees" -> THE CUTAWAY (S6):
//   the bucket in cross-section — blue brine, pewter cylinder in the middle, the
//   S-paddle turning, cream freezing from the wall toward the centre as the shot
//   progresses — BISA (cutaway group swaps in for S6 only; cream ring grows with f).
// - "she sold her patent for two hundred dollars... Fussell opened a factory" ->
//   the golden street: Young pays Nancy (money + patent paper change hands ON SCREEN
//   at "$200" 1941f), the parlor crowd eats ice cream, the factory chimney smokes —
//   BISA (paper + coins are world props, hands meet on screen).
// - "remember Nancy Johnson" -> callback echo of the hook: Nancy + the bucket + a
//   scoop of ice cream in golden light — BISA.
//
// TABEL KONTINUITAS (every change happens ON SCREEN in the named setup):
// - crank: turning in S1 (hook) -> still in S3 (action) -> turning again at "Unluckily"
//   (S5b) -> still in the callback (S8, golden).
//   FIX (still review 2026-12-02): Nancy used to stand BEHIND the bucket at (0,-2.9),
//   so the S1a/S8b close-ups showed only the bucket and hid her completely (parallax:
//   0.9 m behind the look point from an oblique camera = ~20% frame shift). She now
//   stands at the table's LEFT end (-1.35,-2.4), beside the bucket, and the close-ups
//   are TRUE close-ups (~2 m from her face, head ~45% frame width, like the reference
//   vendor). The bucket + crank sit at the right edge, the crank arm sweeping in.
// - cylinder: empty (S1) -> cream poured in at "cylinder" (720f, S3a) -> full, paddle
//   scraping (S3b on) -> smooth ice cream inside (S4 on).
// - spoon: in the bowl (S3) -> lifted with a cream ball at "smooth" (1080f, S4a) ->
//   to the gentleman's mouth at "Luckily" (1271f, S5a) -> to Nancy's mouth (S5b).
// - bucket: whole on the table (S1, S3, S4, S5, S8) -> CUTAWAY cross-section (S6 only)
//   -> whole again (S8).
// - ice blocks: frozen in the pond (S2a) -> sawn + carried (S2b) -> stacked by the
//   kitchen door (S3 on).
// - patent paper: in Nancy's hand (S7a start) -> in Young's hand + coins in Nancy's
//   hand at "$200" (1941f) -> Young waves it at the parlor crowd (S7b).
// - factory chimney: smoking from S7a on (golden hour).
export const FPS = 30;
export const TOTAL = 2490;
export const D0 = 0; // ground (m)
export const TABLE: V3 = [0, 0, -2]; // kitchen table centre
export const BUCKET: V3 = [-0.55, 0.95, -2.2]; // freezer bucket on the table, left of centre
export const NANCY: V3 = [-1.35, 0, -2.4]; // Nancy at the table's LEFT end, beside the bucket (not behind it)
export const FIREPLACE: V3 = [-5, 0, -5.5]; // brick fireplace on the back wall
export const POND: V3 = [-42, 0, -34]; // frozen pond centre
export const STREET: V3 = [42, 0, -28]; // Philadelphia street centre
export const PARLOR: V3 = [42, 0, -28]; // ice cream parlor front
export const FACTORY: V3 = [52, 0, -32]; // Fussell's factory
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- story beats (frames at 30 fps, from words.json) ----------------
export const INVENTED = 70;      // "invented" 2.34 s — hook punch word (crank already turning)
export const MACHINE = 92;       // "machine" 3.08 s
export const EARTH = 156;        // "Earth." 5.2 s
export const BUCKET_W = 245;     // "bucket," 8.18 s — the bucket fills the frame
export const CRANK_W = 270;      // "crank" 9.0 s
export const SALT = 314;         // "salt." 10.46 s — end of the hook
export const BEFORE = 322;       // "Before" 11.14 s — start of the setting
export const DESSERT1 = 391;     // "dessert" 13.04 s
export const STIRRING = 545;     // "stirring" 18.16 s
export const HOURS = 590;        // "hours." 19.68 s — end of the setting
export const NANCY_W = 628;      // "Nancy" 20.92 s — start of the action
export const JOHNSON = 646;      // "Johnson" 21.54 s
export const CYLINDER = 720;     // "cylinder" 24.0 s — the cream pours ON SCREEN
export const CRANK2 = 883;       // "crank," 29.44 s
export const TURN = 903;         // "turn," 30.1 s
export const PADDLES = 943;      // "paddles" 31.44 s
export const SCRAPE = 953;       // "scrape" 31.76 s
export const THIRTY = 1021;      // "30" 34.02 s — start of the snap
export const SMOOTH = 1080;      // "smooth" 36.0 s — the scoop lifts ON SCREEN
export const THICK = 1098;       // "thick" 36.6 s
export const LUMPS = 1240;       // "lumps." 41.32 s — end of the snap
export const LUCKILY = 1271;     // "Luckily," 42.38 s — start of the deadpan
export const COLDER = 1318;      // "colder" 43.94 s
export const UNLUCKILY = 1374;   // "Unluckily," 45.8 s — the crank turns again
export const HERE = 1457;        // "Here" 48.56 s — start of the explanation
export const TRICK = 1469;       // "trick" 48.96 s
export const MINUS = 1607;       // "minus" 53.58 s
export const DEGREES = 1630;     // "degrees" 54.32 s
export const COLD = 1711;        // "cold" 57.04 s
export const CRYSTALS = 1816;    // "crystals" 60.54 s
export const SMOOTH2 = 1853;     // "smooth" 61.76 s
export const CRUNCHY = 1877;     // "crunchy." 62.57 s — end of the explanation
export const SOLD = 1913;        // "sold" 63.78 s — start of the consequence
export const PATENT = 1928;      // "patent" 64.26 s
export const DOLLARS200 = 1941;  // "$200" 64.7 s — money + paper change hands ON SCREEN
export const Y1851 = 2045;       // "1851," 68.18 s
export const FUSSELL = 2087;     // "Fussell" 69.56 s
export const FACTORY_W = 2131;   // "factory" 71.04 s
export const BALTIMORE = 2147;   // "Baltimore." 71.56 s
export const LUXURY = 2205;      // "luxury" 73.5 s
export const DESSERT2 = 2255;    // "dessert." 75.16 s — end of the consequence
export const SO = 2278;          // "So" 75.92 s — start of the callback
export const SCOOP = 2301;       // "scoop" 76.7 s
export const FREEZER2 = 2325;    // "freezer," 77.5 s
export const REMEMBER = 2348;    // "Remember" 78.26 s
export const BUCKET3 = 2413;     // "bucket," 80.44 s
export const CRANK4 = 2434;      // "crank" 81.14 s
export const SALT4 = 2465;       // "salt." 82.16 s — the last word

// ---------------- beat boundaries (frames) ----------------
// Hook 0-322 | Setting 322-590 | Action 590-994 | Snap 994-1240 |
// Deadpan 1240-1432 | Explanation 1432-1877 | Consequence 1877-2255 | Callback 2255-2490

// ---------------- animated world state (0..1, no pop-in anywhere) ----------------
/** the crank angle (radians): Nancy cranks in S1 (hook) and S3 (action) and again at
 *  "Unluckily" (S5b) and in the callback (S8) — about one turn per 40 f while cranking,
 *  frozen between cranking windows (the handle stays where it stopped, no pop). */
export const crankAngle = (f: number) => {
  const win = (a: number, b: number) => Math.max(0, Math.min(f, b) - a);
  const turns = win(0, 322) + win(590, 994) + win(UNLUCKILY, 1432) + win(2255, TOTAL);
  return (turns / 40) * Math.PI * 2;
};
/** is Nancy cranking right now (drives the 2D crank arm phase + body lean) */
export const cranking = (f: number) =>
  (f >= 0 && f < 322) || (f >= 590 && f < 994) || (f >= UNLUCKILY && f < 1432) || f >= 2255;
/** the S-paddle inside the cylinder rotates with the crank (same angle, geared 1:1) */
export const paddleAngle = (f: number) => crankAngle(f);
/** the cream pour: the jug tilts at "cylinder" (720f), cream stream falls 720-790f */
export const pourU = (f: number) => smooth((f - CYLINDER) / 18) * (1 - smooth((f - 790) / 12));
/** the spoon lifts a ball of smooth ice cream at "smooth" (1080f), over 18 f, then
 *  lowers back to the table by 1198f (FIX: was a step that stayed at 1 forever — the
 *  spoon floated raised with its pink ball for the rest of the video, crossing Nancy's
 *  face in S4a and S5a) */
export const scoopU = (f: number) => smooth((f - SMOOTH) / 18) * (1 - smooth((f - 1180) / 18));
/** the cream freezing in the cutaway (S6): grows from the cylinder wall toward the
 *  centre over the whole explanation, 1432-1877 */
export const freezeU = (f: number) => smooth((f - 1432) / 445);
/** the patent + $200 change hands at "$200" (1941f), over 16 f */
export const handoverU = (f: number) => smooth((f - DOLLARS200) / 16);
/** ice cutters saw a block in S2b (460-590): the saw strokes back and forth */
export const sawU = (f: number) => (f >= 460 && f < 590) ? (Math.sin((f - 460) * 0.35) * 0.5 + 0.5) : 0;
/** ice carriers walk FORWARD (+x) along the pond edge in S2b, f 460-590 */
export const carryAt = (f: number, k: number): { x: number; z: number; moving: boolean } => {
  const u = smooth((f - (460 + k * 15)) / 100);
  return { x: -46 + k * 2.5 + 8 * u, z: -30 + k * 1.2, moving: u < 0.995 };
};

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night";
export type Crowd = "hook" | "setting" | "action" | "snap" | "deadpan" | "explain" | "consequence" | "callback";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 322, light: "day", crowd: "hook", tau: (t) => t },        // hook: STOP SCROLL — crank turning + bucket + Nancy's excited face, close-up
  { id: 2, a: 322, b: 590, light: "day", crowd: "setting", tau: (t) => t },   // setting: the frozen pond, ice cutters sawing + carrying blocks
  { id: 3, a: 590, b: 994, light: "day", crowd: "action", tau: (t) => t },    // action: cream poured in, crank turned, paddles scrape
  { id: 4, a: 994, b: 1240, light: "day", crowd: "snap", tau: (t) => t },     // snap: thirty minutes of cranking — the smooth thick scoop
  { id: 5, a: 1240, b: 1432, light: "day", crowd: "deadpan", tau: (t) => t }, // deadpan: luckily colder — unluckily, still cranking
  { id: 6, a: 1432, b: 1877, light: "day", crowd: "explain", tau: (t) => t }, // explanation: THE CUTAWAY — blue brine, S-paddle, cream freezing
  { id: 7, a: 1877, b: 2255, light: "golden", crowd: "consequence", tau: (t) => t }, // consequence: $200 patent, Fussell's factory, golden street
  { id: 8, a: 2255, b: TOTAL, light: "golden", crowd: "callback", tau: (t) => t }, // callback: echo of the hook — Nancy + bucket in golden light
];
/** crossfades (frames) at place/time changes; longer (18 f) at the callback echo */
export const XFADE: Record<number, number> = { 2: 8, 3: 8, 4: 8, 5: 8, 6: 8, 7: 8, 8: 18 };
export const FLASH_AT = 322;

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
// S1 hook — STOP SCROLL. The crank is ALREADY turning in Nancy's hand from frame 0,
// the wooden bucket + pewter cylinder fill the lower frame, her excited face behind
// it. S1a: tight close-up on the crank + her hand (the impossible machine, first
// second). S1b (hard cut at f=90): kitchen medium — Nancy WHOLE at the table, shelves
// + window + fireplace behind her, the world full but neat. No swoop, no wide.
// Camera safety (Video 17 lesson): kitchen trees stand at x +/-9..10, z 4..6 —
// 8+ m from every kitchen camera path, so no trunk can ever sweep the frame.
const S1a = (f: number) => dolly([-0.5, 1.55, -0.2], [-1.2, 1.42, -2.35], pushK(f, 0, 0.0008), { fov: 44 }); // hook close-up: Nancy's face BIG (~45% width) + crank sweeping in at right edge — FIX: look -1.0->-1.2, her head was cropped at the left edge
const S1b = (f: number) => dolly([-2.2, 1.8, 0.9], [-0.95, 1.1, -2.3], pushK(f, 90, 0.0012), { fov: 46 }); // kitchen medium: Nancy ~59% height + bucket + table
// S2 setting: the frozen pond wide (ice, trees, snow), then the ice cutters sawing +
// carrying blocks FORWARD along the pond edge
const S2a = (f: number) => dolly([-52, 7, -20], [-42, 0.5, -34], pushK(f, 322, 0.0012), { fov: 50 });
const S2b = (f: number) => dolly([-46, 2.0, -27], [-41, 0.8, -33], pushK(f, 460, 0.0015), { fov: 46 });
// S3 action (kitchen): Nancy pours the cream in ON SCREEN, then the crank close-up —
// the cylinder top + the turning crank + her hand
const S3a = (f: number) => dolly([-2.5, 1.8, 0.6], [-1.0, 1.1, -2.1], pushK(f, 590, 0.0015), { fov: 46 }); // pour: Nancy + jug + bucket
const S3b = (f: number) => dolly([-0.7, 1.6, -0.3], [-1.1, 1.3, -2.3], pushK(f, 790, 0.0018, 0.004, 30), { fov: 44 }); // crank close-up
// S4 snap: the scoop close-up (spoon lifts the smooth thick cream ON SCREEN), then
// Nancy tastes it, medium
const S4a = (f: number) => dolly([-0.6, 1.55, -0.4], [-1.2, 1.25, -2.2], pushK(f, 994, 0.0018, 0.004, 30), { fov: 42 }); // scoop close-up — FIX: look -1.0->-1.2, same left-crop as S1a
const S4b = (f: number) => dolly([-2.4, 1.7, 0.8], [-1.1, 1.2, -2.3], pushK(f, 1120, 0.0015), { fov: 46 }); // taste medium
// S5 deadpan: the rich gentleman tastes a spoonful and GRINS at "Luckily", then the
// close-up — Nancy still turning the crank at "Unluckily"
const S5a = (f: number) => dolly([3.0, 1.9, 1.6], [-0.1, 1.2, -2.1], pushK(f, 1240, 0.0015), { fov: 46 }); // gentleman tastes (subject) + Nancy
const S5b = (f: number) => dolly([2.8, 1.9, 1.8], [-0.6, 1.25, -2.3], pushK(f, 1340, 0.0018, 0.004, 30), { fov: 46 }); // Nancy cranks, gentleman grins
// S6 explanation — THE CUTAWAY (like the es puter bucket): the bucket in cross-section,
// blue salt water + pewter cylinder + the S-paddle turning + cream freezing from the
// wall toward the centre. S6a: straight-on side cutaway. S6b: high angle looking down
// into the bucket — the freezing cream ring visible from above.
const S6a = (f: number) => dolly([-0.55, 1.45, 0.2], [-0.55, 1.25, -2.2], pushK(f, 1432, 0.0008), { fov: 40 }); // cutaway fills frame (~93% height)
const S6b = (f: number) => dolly([0.0, 4.2, 0.8], [-0.55, 0.95, -2.2], pushK(f, 1650, 0.0012), { fov: 46 }); // cutaway high angle
// S7 consequence: the golden Philadelphia street wide (row houses, parlor, factory
// chimney smoking), then the parlor medium — Young pays Nancy, the crowd eats ice cream
const S7a = (f: number) => dolly([32, 5.5, -12], [42, 1.5, -28], pushK(f, 1877, 0.0012), { fov: 50 });
const S7b = (f: number) => dolly([37, 2.0, -19], [42, 1.2, -27], pushK(f, 2060, 0.0015), { fov: 46 });
// S8 callback — echo of the hook in golden light: Nancy + the bucket, medium, then the
// close-up — her + a scoop of ice cream, the crank still turning
const S8a = (f: number) => dolly([-2.2, 1.8, 0.9], [-0.95, 1.1, -2.3], pushK(f, 2255, 0.0012), { fov: 46 }); // callback medium (golden)
const S8b = (f: number) => dolly([-0.5, 1.55, -0.2], [-1.2, 1.42, -2.35], pushK(f, 2380, 0.0018, 0.004, 30), { fov: 44 }); // callback close-up (golden) — FIX: same left-crop as S1a

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 90, cut: true, s: S1b }, // hard cut at 3 s: crank close-up -> kitchen medium (no swoop)
  ],
  2: [
    { f: 322, s: S2a },
    { f: 460, dur: 30, s: S2b },
  ],
  3: [
    { f: 590, s: S3a },
    { f: 790, dur: 28, s: S3b },
  ],
  4: [
    { f: 994, s: S4a },
    { f: 1120, dur: 28, s: S4b },
  ],
  5: [
    { f: 1240, s: S5a },
    { f: 1340, dur: 28, s: S5b },
  ],
  6: [
    { f: 1432, s: S6a },
    { f: 1650, dur: 30, s: S6b },
  ],
  7: [
    { f: 1877, s: S7a },
    { f: 2060, dur: 28, s: S7b },
  ],
  8: [
    { f: 2255, s: S8a },
    { f: 2380, dur: 28, s: S8b },
  ],
};

// impact kicks: the hook punch on "invented" (70f), the snap on "30" (1021f), the
// handover on "$200" (1941f). Flip sign every frame, decay over 7 f each.
const KICKS: [number, number][] = [
  [INVENTED / FPS, 0.4],
  [THIRTY / FPS, 0.5],
  [DOLLARS200 / FPS, 0.4],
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
