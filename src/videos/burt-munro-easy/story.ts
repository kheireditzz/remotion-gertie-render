// Timeline of the Burt Munro short — "He Lay Flat on a 47-Year-Old Motorcycle
// and Went 184 Miles an Hour." (Video 64, Global, True Toon Tales).
// Vertical 9:16, 720x1280, 30 fps, 2107 frames (70.23 s voice Twenty EN speed 140,
// words.json: ~/cartoon-shorts-10/burt-munro/voice/words.json,
// 270 heard words, last word "day." ends 70.18 s, pace 3.99 w/s).
// Shots timed to the voice words; camera grammar from the bridge short: continuous
// slow push-ins (creeping holds), smootherstep glides 24-32 f, big reframes are cuts,
// NO camera shake anywhere (skill TANPA GLITCH/TANPA GETAR), no hand-held float,
// no whip-pans. Every visual reaction lands 0-3 frames before its word.
//
// WORLD LAYOUT (metres, y=0 ground, run along +x):
// - Invercargill (shed area): x -75..30, z -60..60. Wooden shed at (-28,-12),
//   open front (+z); dirt yard (-42..8, z -24..14); dirt road z 18..24;
//   weatherboard houses behind (z -46..-40) + across the road (z 34..36).
// - Bonneville Salt Flats: x 35..620, white salt, course centreline z=0, marker
//   lines z=+/-3.5, START banner x=55, FINISH banner x=430, tents + pickup at
//   x 68..92, officials table (434..438, z -9..-7) + record board (438,-7),
//   finish crowd clustered tight x 442..449, z -4.5..-2.5 behind the bike.
//   Distant mountains: LOW pale ridges x 560..590, h 8-12 m — a hazy horizon
//   band, never a wall (QA stills 3 Dec).
// - The Scout (stock 1920): parked in the yard at (-18, 0, 6), S2-S3.
// - The Munro Special: S1 hook at x 180..250 (flash-forward at speed); S3 in the
//   shed at (-24, 0, -7) as the finished shell; S4 start line x=55, launches at
//   THROTTLE; S5-S6 the run x 90..380; S7 finish x 380..445; S8 parked at 445.
// Camera safety (Video 17 lesson): no tall prop within 5 m of any camera path —
// enforced in world.ts (camClear) and verified by check-clearance.py.
//
// SCRIPT.md: 8 shot — S1 hook Burt flat on the red torpedo at speed (STOP SCROLL);
// S2 shed yard + the stock Scout; S3 shed interior (pistons, rods, torpedo shell);
// S4 Bonneville start line + launch; S5 the run + the wobble; S6 explanation
// (steady run + close-up of the hand-made shell); S7 finish + record board
// 184.087 + crowd; S8 golden-hour callback + end card.
// "Munro Special", "Indian Scout", "Bonneville Salt Flats" = FAKTA sejarah (SCRIPT.md).
// Karakter TETAP stickman (Bimo dkk. — perintah Kondo 3 Des 2026).
//
// RIG CHECK (every script action: BISA, or "Stage it as" — skill 3d-video-studio):
// - "lay flat on a motorcycle" -> the rig has NO prone mode; staged as Burt
//   SITTING in the open cockpit (seat y +0.55, z 0 — centred IN the torpedo,
//   whose 1.0 m shell hides the legs + torso) with the torso leaning toward
//   the nose (tilt 12 in cast.ts) and the head tilted forward (headTilt 0.5) —
//   the FULL head + a shoulder sliver above the shell, low tracking camera.
//   The numbers matter: the sitting Burt is only 1.10 m tall (crown = seat +
//   1.10); the shell top is y 1.12. Seat +0.15 (rounds 2-3) left only 13 cm of
//   cap above the shell — Burt was invisible in hook/wobble/launch. Seat
//   +0.55 (round 1) showed him big and clear; z 0 (not +0.55) keeps the body
//   hidden. tilt 30 was never the problem (the head's radius from the hips is
//   only 328 design units — tilt 30 keeps it on the 600 px canvas).
// - "cast pistons from gas pipes" -> Burt at the lathe/workbench, piston prop in
//   hand, lathe spinning — BISA (stand + prop + lean).
// - "carved connecting rods" -> Burt files a rod at the bench — BISA (stand + prop).
// - "hammered a torpedo shell" -> Burt raises the hammer and strikes the shell
//   (arm up + down at HAMMERED) — BISA (wave/arm + prop hammer).
// - "opened the throttle" -> Burt's hand to the bars, body leans forward — BISA (lean).
// - "began to wobble at 190 mph" -> the torpedo rolls in a small sine (wobbleAt)
//   + Burt's face goes nervous, hands grip — BISA (world anim: roll).
// - "held on and finished both runs" -> Burt stays in the cockpit to the finish
//   line, then stands proud beside the bike — BISA (bike translate + stand).
// - "officials timed him" -> officials with stopwatches + the readable record
//   board "184.087" — BISA (prop board in world.ts).
//
// TABEL KONTINUITAS (every change happens ON SCREEN in the named setup):
// - the Scout: parked in the yard (S2-S3) -> stays there (never moves).
// - the Special: at speed in the hook flash-forward (S1) -> shell in the shed
//   (S3) -> at the start line (S4) -> the run (S5-S6) -> finish + parked (S7-S8).
// - Burt: in the cockpit at speed (S1 flash-forward) -> in the yard by the Scout
//   (S2) -> at the workbench / hammering the shell (S3) -> beside the Special at
//   the start, then in the cockpit (S4) -> riding, wobbling, holding on (S5-S6)
//   -> standing proud at the finish (S7-S8).
// - sky: day (S1-S7) -> golden hour (S8).
// - the crowd: 3 helpers in the yard (S2-S3) -> Bonneville pits crowd (S4) ->
//   none during the run (S5-S6) -> officials + cheering crowd at the finish (S7-S8).
export const FPS = 30;
export const TOTAL = 2107; // 70.23 s voice (70.215 s); end card overlays the last 5 s
export const D0 = 0; // ground (m)
export const RUN_Z = 0; // course centreline
export const START_X = 55; // START banner
export const FINISH_X = 430; // FINISH banner
export const ENDCARD_START = 1957; // last 5 s: Subscribe + Like + Share (visual only)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- story beats (frames at 30 fps, from words.json) ----------------
export const HOOK_END = 89;       // "hour." 2.96 s — hook punch word
export const BECAUSE = 89;        // "Because" 2.96 s — the motive starts
export const JUNK = 201;          // "junk." 6.70 s — end of the because sentence
export const IN1967 = 232;        // "In" 7.72 s — start of the setting
export const BADHEART = 354;      // "heart." 11.80 s — Burt's bad heart
export const SCOUT1920 = 442;     // "1920," 14.72 s — the Indian Scout, bought new
export const FIFTYFIVE = 466;     // "55" 15.54 s — it could barely do 55 mph
export const SHED2 = 509;         // "In" 16.96 s — in a garden shed (action starts)
export const PISTONS = 547;       // "pistons" 18.22 s — cast pistons from gas pipes
export const RODS = 595;          // "rods" 19.84 s — connecting rods from a truck axle
export const ENGINE950 = 667;     // "950" 22.24 s — bored the engine to 950 cc
export const TORPEDO = 733;       // "torpedo" 24.44 s — hammered a torpedo shell
export const BY1962 = 774;        // "By" 25.80 s — by 1962 the fastest in New Zealand
export const BONNEVILLE = 881;    // "Bonneville" 29.36 s — shipped to Bonneville
export const AUGUST26 = 981;      // "August" 32.70 s — August the 26th, 1967 (S4 starts)
export const THROTTLE = 1093;     // "throttle," 36.44 s — opened the throttle (launch)
export const RECORD = 1120;       // "record." 37.32 s — went for the record
export const LUCKILY = 1135;      // "Luckily," 37.84 s — the salt was perfect
export const UNLUCKILY = 1204;    // "Unluckily," 40.14 s — record scratch 0.4 s before, f 1192
export const WOBBLE = 1250;       // "wobble" 41.66 s — it began to wobble
export const NINETY = 1259;       // "190" 41.98 s — at a hundred and ninety miles an hour
export const HOW = 1303;          // "So" 43.44 s — explanation starts
export const BICYCLE = 1395;      // "bicycle" 46.50 s — the everyday analogy
export const GLOVE = 1532;        // "glove," 51.06 s — every part fit like a glove
export const RACETRACK = 1575;    // "racetrack," 52.50 s — nature's racetrack
export const WOBBLE2 = 1631;      // "wobble" 54.38 s — the wobble never threw him (S7 starts)
export const HELD = 1667;         // "held" 55.56 s — he held on
export const FINISHED = 1682;     // "finished" 56.08 s — finished both runs
export const TIMED = 1729;        // "timed" 57.64 s — the officials timed him
export const RECORD184 = 1745;    // "184" 58.18 s — 184.087 miles an hour
export const WORLDREC = 1826;     // "world" 60.86 s — a world record (S8 starts at STANDS)
export const STANDS = 1901;       // "stands" 63.36 s — that record still stands today
export const GRANDPA = 1929;      // "grandpa," 64.30 s — a grandpa beat the whole world
export const SUBSCRIBE = 2033;    // "Subscribe," 67.76 s — CTA voice starts

// ---------------- beat boundaries (frames) ----------------
// Hook 0-231 | Setting 231-508 | Shed action 508-980 | Start 980-1134 |
// Run + wobble 1134-1302 | Explanation 1302-1630 | Finish 1630-1880 |
// Callback + end card 1880-2107 | End card overlay 1957-2107 (S8 in SCRIPT.md)

// ---------------- animated world state (0..1, no pop-in anywhere) ----------------
/** no white flash in this video (no explosion, no lightning) */
export const FLASHES: number[] = [];
export const flashAt = (_f: number): number => 0;
/** speed streaks: 1 while the bike is at speed (hook + the run), 0 elsewhere.
 *  Fades over 12 f so they never pop in/out. */
export const streakAt = (f: number): number => {
  if (f < 119) return 1;
  if (f < 131) return 1 - (f - 119) / 12;
  if (f < 1134) return 0;
  if (f < 1146) return (f - 1134) / 12;
  if (f < 1630) return 1;
  if (f < 1642) return 1 - (f - 1630) / 12;
  return 0;
};
/** salt dust behind the bike: 1 while at speed (hook + run + finish approach) */
export const dustAt = (f: number): number => {
  if (f < 119) return 1;
  if (f < 131) return 1 - (f - 119) / 12;
  if (f < 1134) return 0;
  if (f < 1146) return (f - 1134) / 12;
  if (f < 1750) return 1;
  if (f < 1762) return 1 - (f - 1750) / 12;
  return 0;
};
/** the wobble: roll (radians) of the torpedo — small sine, only while the bike
 *  wobbles (UNLUCKILY..WOBBLE2), eased in/out over 30 f. Never a shake: smooth. */
export const wobbleAt = (f: number): number => {
  if (f < UNLUCKILY || f >= WOBBLE2) return 0;
  const env = smooth((f - UNLUCKILY) / 30) * (1 - smooth((f - (WOBBLE2 - 30)) / 30));
  return env * 0.055 * Math.sin((f - UNLUCKILY) * 0.32);
};

// ---------------- the Munro Special ----------------
const lerpKeys = (keys: [number, number][], f: number): number => {
  let x = keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [f0, x0] = keys[i - 1], [f1, x1] = keys[i];
    if (f >= f0 && f <= f1) return x0 + (x1 - x0) * smooth((f - f0) / Math.max(1, f1 - f0));
    x = x1;
  }
  return x;
};
// bike centre x keys (hard cuts at shot boundaries hide the repositioning,
// like the Lindbergh plane: S1 hook flash-forward -> S3 shell in the shed ->
// S4 start line -> the run -> the finish). The [979,-24] hold key is ESSENTIAL:
// without it lerpKeys drifts the bike from -24 to 55 DURING S3 (QA stills
// round 2: at f850 the shell was at x 40, off-frame in S3c).
const BIKE_X: [number, number][] = [
  [0, 180], [119, 250], [231, 250], [232, -24], [508, -24], [979, -24], [980, 55], [1093, 62],
  [1134, 90], [1250, 200], [1302, 240], [1450, 310], [1630, 380], [1750, 432],
  [1880, 445], [2107, 445],
];
// bike centre z keys: on the course centreline (z 0) everywhere EXCEPT the shed
// segment (f 232..980), where the finished shell stands in the shed yard at
// z -7 (SCRIPT.md: "shell in the shed at (-24, 0, -7)") — QA stills round 2
// showed the shell off-frame right in S3c because bikeAt always returned z 0.
const BIKE_Z: [number, number][] = [
  [0, 0], [231, 0], [232, -7], [979, -7], [980, 0], [2107, 0],
];
const BIKE_Y: [number, number][] = [
  [0, 0], [2107, 0],
];
export type BikeState = { x: number; y: number; z: number; roll: number; pitch: number; visible: boolean };
export const bikeAt = (f: number): BikeState => {
  const x = lerpKeys(BIKE_X, f), y = lerpKeys(BIKE_Y, f), z = lerpKeys(BIKE_Z, f);
  // pitch: nose-up on the launch (1093-1134), nose-down braking at the finish (1750-1880)
  let pitch = 0;
  if (f >= 1093 && f < 1134) pitch = 0.03 * smooth((f - 1093) / 20) * (1 - smooth((f - 1114) / 20));
  if (f >= 1750 && f < 1880) pitch = -0.02 * smooth((f - 1750) / 40);
  // the Special is hidden in S2 (the stock Scout is the bike there)
  const visible = !(f >= 231 && f < 508);
  return { x, y, z, roll: wobbleAt(f), pitch, visible };
};
/** Burt's position: in the cockpit (sit) while riding, standing in the yard /
 *  at the workbench / at the finish. The cockpit seat is ~0.55 m above the bike
 *  centre, 0.25 m behind the nose of the shell. */
export const burtAt = (f: number): { x: number; y: number; z: number; riding: boolean; lifted: boolean } => {
  const bk = bikeAt(f);
  if (f >= 231 && f < 380) return { x: -16, y: 0, z: 8, riding: false, lifted: false }; // in the yard, pointing at the Scout
  if (f >= 380 && f < 508) return { x: -14, y: 0, z: 7, riding: false, lifted: false }; // by the Scout, proud
  if (f >= 508 && f < 660) return { x: -27.2, y: 0, z: -8.2, riding: false, lifted: false }; // at the workbench, hammering
  if (f >= 660 && f < 800) return { x: -27.2, y: 0, z: -8.2, riding: false, lifted: false }; // at the bench, piston in hand
  if (f >= 800 && f < 980) return { x: -22, y: 0, z: -4, riding: false, lifted: false }; // stepping back from the finished shell
  if (f >= 980 && f < 1093) return { x: 52, y: 0, z: 2.2, riding: false, lifted: false }; // beside the Special at the start
  if (f >= 1750) return { x: 441, y: 0, z: -1.5, riding: false, lifted: false }; // standing proud at the finish, in front of the crowd
  return { x: bk.x - 0.25, y: bk.y + 0.55, z: 0, riding: true, lifted: false }; // in the cockpit (S1/S4-launch/S5/S6/S7-run) — seat +0.55, z 0 (centred IN the shell): the sitting Burt is only 1.10 m tall (crown = seat+1.10), the shell top is y 1.12, so seat +0.55 puts his FULL head (crown 1.65, chin 1.17) + a shoulder sliver above the torpedo while the shell hides the torso + legs. Seat +0.15 (round 2/3) left only 13 cm of cap peeking out — Burt was invisible in hook/wobble/launch. z 0 (not +0.55) is what hides the body: round 1's seat +0.55 with z +0.55 put the card IN FRONT of the shell, so the whole torso showed — like sitting on a horse.
};

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type Crowd = "hook" | "setting" | "shed" | "start" | "run" | "wobble" | "finish" | "endcard";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 231, light: "day", crowd: "hook", tau: (t) => t },       // hook: STOP SCROLL — Burt flat on the red torpedo at speed
  { id: 2, a: 231, b: 508, light: "day", crowd: "setting", tau: (t) => t },  // setting: the shed yard, the stock Scout, Burt at 68
  { id: 3, a: 508, b: 980, light: "day", crowd: "shed", tau: (t) => t },     // shed action: pistons, rods, engine, torpedo shell
  { id: 4, a: 980, b: 1134, light: "day", crowd: "start", tau: (t) => t },   // start: Bonneville, START banner, launch
  { id: 5, a: 1134, b: 1302, light: "day", crowd: "run", tau: (t) => t },    // run + wobble: tracking at speed, the bike wobbles
  { id: 6, a: 1302, b: 1630, light: "day", crowd: "wobble", tau: (t) => t }, // explanation: steady run + close-up of the shell
  { id: 7, a: 1630, b: 1880, light: "day", crowd: "finish", tau: (t) => t }, // finish: the line, officials, record board 184.087
  { id: 8, a: 1880, b: TOTAL, light: "golden", crowd: "endcard", tau: (t) => t }, // callback + end card: golden hour, Burt + torpedo + crowd
];
/** crossfades (frames) at place/time changes; longer (18 f) at the golden callback */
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
// S1 hook — STOP SCROLL. S1a: Burt's determined face BIG in the cockpit, salt
// streaks rushing past (push-in 6-10%/s). S1b (cut f=55): the red torpedo small
// in the endless white salt, mountains far — the scale of the run.
const S1a = (f: number) => { const bk = bikeAt(f); return dolly([bk.x - 3.6, 2.0, 4.6], [bk.x - 0.2, 1.2, 0], pushK(f, 0, 0.0022), { fov: 40 }); };
const S1b = (f: number) => { const bk = bikeAt(f); return dolly([bk.x - 14, 2.6, 13], [bk.x + 6, 0.8, 0], pushK(f, 55, 0.0012), { fov: 50 }); };
// S2 setting: the shed yard wide (S2a, boom RISE), then medium on Burt + the
// stock Scout (S2b glides in at 380f).
const S2a = (f: number) => dolly([-46, 8 + (f - 231) * 0.012, 34], [-20, 1.5, 0], pushK(f, 231, 0.0012), { fov: 52 });
const S2b = (f: number) => dolly([-25, 2.4, 12], [-17, 1.2, 6], pushK(f, 380, 0.0015), { fov: 44 });
// S3 shed action: medium on the workbench — Burt hammering, lathe, pistons (S3a);
// close-up of the piston in his hand (S3b glides in at 660f); then the finished
// torpedo shell in the yard, Burt stepping back proudly (S3c, cut at 800f).
// S3a/S3b are 3/4 views from the front-left AIMED AT BURT (QA stills round 2:
// the old S3a look put Burt at +12.7 deg off-axis — at the frame edge, invisible;
// the old S3b look put him at +11 deg). S3c looks between the shell (-24,-7)
// and Burt (-22,-4) so both are in frame.
const S3a = (f: number) => dolly([-32, 2.4, -2], [-27.8, 1.0, -9.0], pushK(f, 508, 0.0015), { fov: 44 });
const S3b = (f: number) => dolly([-30.5, 1.8, -5.5], [-27.4, 1.0, -8.4], pushK(f, 660, 0.0018), { fov: 40 });
const S3c = (f: number) => dolly([-33, 2.6, 3], [-23, 0.8, -6], pushK(f, 800, 0.0012), { fov: 46 });
// S4 start — Bonneville. S4a: the start line wide (torpedo, tents, crowd, START
// banner). S4b (cut at THROTTLE 1093f): low angle as the torpedo launches.
const S4a = (f: number) => dolly([40, 6, 24], [58, 1, 0], pushK(f, 980, 0.0012), { fov: 52 });
const S4b = (f: number) => dolly([47, 1.7, 8.5], [60, 1, 0], pushK(f, 1093, 0.0015), { fov: 46 });
// S5 run — tracking. S5a: the camera TRACKS the torpedo low along the course as
// it gathers speed (5-frame trailing lag + look-ahead 4 m, like the railroad
// tracking shots). S5b (cut at WOBBLE 1250f): close-up on Burt's tense face as
// the bike wobbles.
const S5a = (f: number) => { const lag = bikeAt(f - 5), ah = bikeAt(f + 8); return dolly([lag.x - 11, 2.3, 10], [ah.x + 4, 1, 0], pushK(f, 1134, 0.0012), { fov: 44 }); };
const S5b = (f: number) => { const bk = bikeAt(f); return dolly([bk.x - 3.2, 2.0, 4.6], [bk.x - 0.2, 1.2, 0], pushK(f, 1250, 0.0018), { fov: 40 }); };
// S6 explanation: steady tracking wide (S6a), then a close-up glide onto the
// torpedo shell — the hand-made machine, every part fitting like a glove (S6b).
const S6a = (f: number) => { const bk = bikeAt(f); return dolly([bk.x - 13, 3.2, 13], [bk.x + 3, 1, 0], pushK(f, 1302, 0.0012), { fov: 50 }); };
const S6b = (f: number) => { const bk = bikeAt(f); return dolly([bk.x - 4.2, 1.7, 5.2], [bk.x, 0.8, 0], pushK(f, 1450, 0.0015), { fov: 42 }); };
// S7 finish: low tracking to the line (S7a); then the officials + the record
// board + Burt standing proud (S7b, cut at 1750f). S7b sits 10 m before the
// FINISH banner and looks through the gate at the bike + Burt + board + the
// tight finish crowd (QA stills 3 Dec: the old S7b put the pole centre-frame,
// Burt + the crowd off-frame right, and a striped mountain wall behind).
const S7a = (f: number) => { const bk = bikeAt(f); return dolly([bk.x - 11, 2.4, 11], [bk.x + 4, 1, 0], pushK(f, 1630, 0.0012), { fov: 44 }); };
const S7b = (f: number) => dolly([420, 2.0, 10], [439, 1.2, -2], pushK(f, 1750, 0.0012), { fov: 50 }); // LOW (y 2.0) so the sight line to the board's "184.087" passes UNDER the FINISH banner (QA stills round 2: the old y 3.4 camera hid the number behind the banner); look centred on Burt + crowd so they are not at the frame edge
// S8 callback: golden hour — Burt + the torpedo + the cheering crowd, close
// enough that Burt reads BIG (QA stills 3 Dec: the old wide S8a left Burt +
// the bike tiny against a striped wall).
const S8a = (f: number) => dolly([432, 2.8, 9], [444, 1.3, -1], pushK(f, 1880, 0.0012), { fov: 46 });

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 55, cut: true, s: S1b },
  ],
  2: [
    { f: 231, s: S2a },
    { f: 380, dur: 30, s: S2b },
  ],
  3: [
    { f: 508, s: S3a },
    { f: 660, dur: 28, s: S3b },
    { f: 800, cut: true, s: S3c },
  ],
  4: [
    { f: 980, s: S4a },
    { f: 1093, cut: true, s: S4b },
  ],
  5: [
    { f: 1134, s: S5a },
    { f: 1250, cut: true, s: S5b },
  ],
  6: [
    { f: 1302, s: S6a },
    { f: 1450, dur: 28, s: S6b },
  ],
  7: [
    { f: 1630, s: S7a },
    { f: 1750, cut: true, s: S7b },
  ],
  8: [
    { f: 1880, s: S8a },
  ],
};

// impact kick: NONE in this video — the launch is smooth, and the skill forbids
// camera shake except one deliberate impact (there is no explosion here).
// kickAt stays as a no-op so world.ts/cast.ts keep their shape.
const KICKS: [number, number][] = [];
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
