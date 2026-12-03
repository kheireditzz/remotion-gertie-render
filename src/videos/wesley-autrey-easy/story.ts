// Timeline of the Wesley Autrey short — "A Construction Worker Jumped in Front of
// a Subway Train to Save a Stranger." (Video 46, True Toon Tales).
// Vertical 9:16, 720x1280, 30 fps, 2237 frames (74.544 s voice, words.json:
// ~/cartoon-shorts-10/wesley-autrey/voice/words.json, 279 words, Casper EN speed 150).
// Shots timed to the voice words; camera grammar from the bridge short: continuous
// slow push-ins (creeping holds), smootherstep glides 24-32 f, big reframes are cuts,
// impacts are 7-frame kicks that flip sign every frame, no hand-held float, no
// whip-pans. Every visual reaction lands 0-3 frames before its word.
//
// KUALITAS REFERENSI — VIDEO ES PUTER (Kondo, 2 Des 2026): round smooth shapes,
// characters BIG in frame (medium/close-up dominant, 60-70% frame height), warm
// soft light, harmonious palette, cameras wide -> medium -> close-up -> cutaway ->
// high angle -> golden hour. No sharp boxes, no facets.
//
// WORLD LAYOUT (metres, y=0 platform top, front faces +z):
// - The 137th Street station platform: x -45..45, z 0..7, top y=0. Yellow safety
//   line at z=0.3. Back wall at z=7 (pillars at z=6.7, benches, posters, signs).
// - The track bed: z -4.6..0, top y=-1.2. Near rail z=-1.2, far rail z=-2.8
//   (rail top y=-1.05). The drainage TROUGH between the rails (z -2.4..-1.6,
//   bottom y=-1.5) — where the two men lie. Third rail (yellow cover) at z=-3.9.
// - The tunnel: far wall z=-4.6, ceiling y=5; a dark tube continues to x=-80
//   (the train comes out of it) and to x=+48 (dark, the train never goes there).
// - The stairwell at x 18..24, z 7..12: steps rise from the platform (y=0) to
//   y=4.5 under a glowing daylight opening in the ceiling (S8, golden hour).
// - The cutaway (S6b) at x=34 on the track: rails + trough + two lying figures
//   + a train shell with its near side OPEN, so the camera sees inside.
// - The medal ceremony / State of the Union seats at x=-14 on the platform.
// Camera safety (Video 17 lesson): pillars/benches/signs stand clear of every
// camera path — enforced at build time in world.ts (pillarClear) and verified
// by ~/workspace/cartoon-shorts-10/wesley-autrey/check-clearance.py.
//
// RIG CHECK (every script action: BISA, or "Stage it as" — skill 3d-video-studio):
// - "collapsed in a seizure" -> Cameron SITS on the platform, dazed, two women
//   leaning over him — STAGE IT AS (rig flat 2D cannot lie prone; sitOn is allowed).
// - "slipped a pen between his teeth" -> Wesley leans over seated Cameron,
//   arm reaching toward him — BISA (lean + armTo).
// - "stumbled off the platform edge and fell" -> BEFORE/AFTER cut: Cameron leaning
//   out at the edge (shock, headTilt), CUT to Cameron sitting on the track bed
//   below, dazed — STAGE IT AS (no falling card; the cut carries the fall).
// - "jumped down after him" -> Wesley walks FORWARD to the edge, then the card
//   translates DOWN to the track bed with a bob (S4a) — BISA (translate + bob).
// - "tried to lift him back up" -> Wesley leans over Cameron, arms reaching
//   (prop "chest", lean) — BISA.
// - "pushed him into the trough... threw himself on top" -> TWO LYING 3D FIGURES
//   (capsule bodies + sphere heads) in the trough — STAGE IT AS (rig cannot lie
//   prone; the camera cut at 971f hides the card -> prop swap).
// - "the train rolled over them both" -> the 3D train rolls along the track and
//   passes OVER the lying figures; far-side low camera (S4c) — BISA (world prop).
// - "grease on Wesley's cap" -> Wesley's cap gets a dark grease smudge from S5
//   on — BISA (outfit swap: the S5 card uses the greased-cap outfit).
// - "Bronze Medallion / Carnegie Medal" -> Wesley holds a gold medal (3D prop:
//   gold disc + ribbon) at his chest in S7a — BISA.
// - "sat with his daughters as the President's guest" -> Wesley + daughters
//   SEATED in chairs, crowd standing behind, applauding (wave) — STAGE IT AS.
// - "walked up the stairs toward daylight" -> Wesley + daughters walk FORWARD
//   UP the stairs (march + translate along the slope) — BISA (walk, no treadmill).
//
// TABEL KONTINUITAS (every change happens ON SCREEN in the named setup):
// - the pen: borrowed in S3a -> at Cameron's mouth (S3a) -> gone after S3.
// - the train: headlights far in the tunnel (S1) -> approaching, front at -35
//   (S3b) -> passes over the men (S4c) -> stopped, front at +18 (S5 on).
// - Wesley's cap: clean blue (S1-S4) -> grease-smudged (S5 on).
// - Cameron: standing (S2) -> seizing, seated (S3a) -> on the track bed (S3b-S4)
//   -> standing, relieved (S5 on).
// - the medal: appears in S7a only (Wesley's hand), gone in S7b/S8.
// - the light: dark tunnel, warm lamps (S1-S7) -> golden daylight from the
//   stairs (S8).
export const FPS = 30;
export const TOTAL = 2237;
export const D0 = 0; // platform top (m)
export const TRACK_Y = -1.2; // track bed top
export const TROUGH_Y = -1.5; // trough bottom
export const WESLEY_HOME: V3 = [0, 0, 3.5]; // Wesley + daughters on the platform
export const DAUGHTER1: V3 = [-1.4, 0, 3.9];
export const DAUGHTER2: V3 = [1.4, 0, 3.9];
export const CAMERON_SPOT: V3 = [6, 0, 2.5]; // where Cameron collapses
export const CAMERON_EDGE: V3 = [5, 0, 0.9]; // at the platform edge
export const CAMERON_TRACK: V3 = [5, -1.2, -1.6]; // sitting on the track bed
export const WESLEY_TRACK: V3 = [3.6, -1.2, -1.6]; // Wesley on the tracks, pulling — BESIDE Cameron (QA 3 Des: old 0.5 put him 4.5 m away, off-frame, miming a lift at thin air)
export const LIE_SPOT: V3 = [0, -1.5, -2]; // the two lying figures in the trough
export const CUTAWAY: V3 = [34, -1.5, -2]; // explanation cutaway on the track
export const MEDAL_SPOT: V3 = [-14, 0, 3]; // medal ceremony
export const SEATS_SPOT: V3 = [-14, 0, 3]; // State of the Union seats
export const STAIRS: V3 = [21, 0, 7.8]; // bottom of the stairs
export const ENDCARD_START = TOTAL - 150; // last 5 s: Subscribe + Like + Share (visual only)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- story beats (frames at 30 fps, from words.json) ----------------
export const JUMPED = 29;        // "jumped" 0.98 s — hook punch word
export const TRAIN = 76;         // "train" 2.54 s
export const STRANGER = 99;      // "stranger." 3.30 s — end of the hook line
export const HIS = 125;          // "His" 4.16 s — start of the setting
export const BECAUSE = 187;      // "because" 6.22 s — the motive, before 10 s
export const FALLEN = 212;       // "fallen" 7.06 s
export const STATION137 = 321;   // "137th" 10.70 s
export const DAUGHTERS = 448;    // "daughters." 14.94 s
export const NEARBY = 478;       // "Nearby," 15.92 s — start of the action
export const COLLAPSED = 533;    // "collapsed" 17.78 s — Cameron seizes
export const PEN = 622;          // "pen" 20.74 s
export const STUMBLED = 689;     // "stumbled" 22.98 s
export const FELL = 728;         // "fell" 24.28 s — off the platform edge
export const BEND = 824;         // "bend." 27.46 s — the train comes around the bend
export const JUMPED2 = 857;      // "jumped" 28.58 s — start of the snap
export const LIFT = 897;         // "lift" 29.90 s
export const PUSHED = 971;       // "pushed" 32.36 s — into the trough
export const TROUGH = 988;       // "trough" 32.92 s
export const THREW = 1057;       // "threw" 35.22 s — himself on top
export const ROLLED = 1121;      // "rolled" 37.38 s — the train rolls over them
export const GREASE = 1177;      // "grease" 39.24 s
export const CAP = 1201;         // "cap." 40.04 s
export const LUCKILY = 1228;     // "Luckily," 40.92 s — start of the deadpan
export const ALIVE = 1262;       // "alive." 42.08 s
export const UNLUCKILY = 1291;   // "Unluckily," 43.04 s
export const DAUGHTERS2 = 1311;  // "daughters" 43.70 s
export const HERE = 1371;        // "Here" 45.70 s — start of the explanation
export const BRIDGE = 1483;      // "bridge" 49.42 s
export const STILTS = 1493;      // "stilts." 49.78 s
export const HOLLOW = 1571;      // "hollow" 52.38 s
export const LYING = 1624;       // "lying" 54.14 s
export const MATH = 1701;        // "math" 56.70 s
export const SECONDS = 1711;     // "seconds." 57.04 s
export const CITY = 1732;        // "The" 57.74 s — start of the consequence
export const MEDALLION = 1756;   // "Bronze" 58.52 s — the medal
export const CARNEGIE = 1853;    // "Carnegie" 61.78 s
export const UNION = 1972;       // "State" 65.74 s — State of the Union
export const SO = 2006;          // "So" 66.88 s — start of the callback
export const HESITATE = 2104;    // "hesitate." 70.14 s
export const JUMPED3 = 2185;     // "jumped." 72.84 s
export const WOULD = 2206;       // "Would" 73.52 s
export const YOU = 2218;         // "you?" 73.76 s — the last word

// ---------------- beat boundaries (frames) ----------------
// Hook 0-125 | Setting 125-478 | Action 478-847 | Snap 847-1228 |
// Deadpan 1228-1371 | Explanation 1371-1732 | Consequence 1732-2006 |
// Callback 2006-2237

// ---------------- animated world state (0..1, no pop-in anywhere) ----------------
/** the train front position X(f): headlights far in the tunnel -> approaches ->
 *  passes over the men -> brakes to a stop with the second car over them
 *  (Carnegie: "the train stopping with its second car over the men"). */
export const trainXAt = (f: number): number => {
  if (f < 847) return -70 + 35 * smooth(f / 847);                    // -70 -> -35
  if (f < 1121) return -35 + 37 * smooth((f - 847) / 274);           // -35 -> +2 (front crosses the men ~1115)
  if (f < 1228) return 2 + 16 * smooth((f - 1121) / 107);            // +2 -> +18, braking
  return 18;                                                         // stopped: car 2 spans -6..+6, over the men
};
/** the two lying figures in the trough are visible only while the men are down
 *  there (S4b-S4c, 971-1228f) — the camera cut at 971f hides the card -> prop swap. */
export const lieVisibleAt = (f: number) => f >= 971 && f < 1228;
/** Wesley + daughters walk FORWARD along the platform in S2b (300-478f) */
export const platWalkAt = (f: number, k: number): { x: number; z: number; moving: boolean } => {
  const u = smooth((f - (300 + k * 14)) / 130);
  return { x: -2 + 10 * u, z: k === 0 ? 3.5 : k === 1 ? 3.9 : 3.1, moving: u < 0.995 };
};
/** Wesley jumps DOWN from the platform edge to the track bed (847-897f):
 *  forward + down, with a bob — no teleport. Lands BESIDE Cameron
 *  (3.6, -1.2, -1.6), 1.4 m from him, so the lift is visible (QA 3 Des:
 *  the old landing at x=0.5 was 4.5 m away from Cameron, off-frame). */
export const jumpDownAt = (f: number): { x: number; y: number; z: number; moving: boolean } => {
  const u = smooth((f - 847) / 50);
  return { x: 5 - 1.4 * u, y: -1.2 * u, z: 0.9 - 2.5 * u, moving: u < 0.995 };
};
/** Wesley + daughters walk UP the stairs toward the daylight (2006-2185f) */
export const stairsWalkAt = (f: number, k: number): { x: number; y: number; z: number; moving: boolean } => {
  const u = smooth((f - (2006 + k * 16)) / 150);
  const z = 7.8 + 3.4 * u, y = Math.max(0, (z - 7.8) / 3.4) * 4.4;
  return { x: 21 + (k === 1 ? -0.7 : k === 2 ? 0.7 : 0), y, z, moving: u < 0.995 };
};
/** stair height at a given z (for the cards standing on the steps) */
export const stairYAt = (z: number) => Math.max(0, Math.min(1, (z - 7.8) / 3.4)) * 4.4;

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night" | "silver";
export type Crowd = "hook" | "setting" | "action" | "snap" | "deadpan" | "explain" | "record" | "callback";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 125, light: "night", crowd: "hook", tau: (t) => t },       // hook: STOP SCROLL — headlights in the dark tunnel + Wesley's shocked face
  { id: 2, a: 125, b: 478, light: "night", crowd: "setting", tau: (t) => t },  // setting: the platform, Wesley + daughters, commuters
  { id: 3, a: 478, b: 847, light: "night", crowd: "action", tau: (t) => t },   // action: the seizure, the pen, the fall off the edge
  { id: 4, a: 847, b: 1228, light: "night", crowd: "snap", tau: (t) => t },    // snap: the jump, the lift, the trough, the train over them
  { id: 5, a: 1228, b: 1371, light: "night", crowd: "deadpan", tau: (t) => t }, // deadpan: luckily alive — unluckily, the daughters watched
  { id: 6, a: 1371, b: 1732, light: "night", crowd: "explain", tau: (t) => t }, // explanation: the train rides high + the cutaway
  { id: 7, a: 1732, b: 2006, light: "night", crowd: "record", tau: (t) => t },  // consequence: the medal + the State of the Union seats
  { id: 8, a: 2006, b: TOTAL, light: "golden", crowd: "callback", tau: (t) => t }, // callback: golden daylight up the stairs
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
// S1 hook — STOP SCROLL. S1a: the train's headlights in the dark tunnel, from
// frame 0. S1b (hard cut at f=60): Wesley's shocked face, BIG (~70% frame
// height), WHOLE head + shoulders, face centred — look at face height (1.45),
// NOT above the head: the old look y=2.2 pushed the face to the bottom edge and
// the push-in cropped it by f120 (QA 3 Des). Camera pulled back to z=6.8
// (0.2 m off the back wall) so the whole card fits.
const S1a = (f: number) => dolly([10, -0.5, -4.2], [-30, -0.8, -2], pushK(f, 0, 0.0008), { fov: 46 }); // headlights down the tunnel
const S1b = (f: number) => dolly([0.6, 1.6, 6.8], [0, 1.45, 3.5], pushK(f, 60, 0.0015), { fov: 44 }); // Wesley's shocked face, BIG + whole
// S2 setting: the platform wide down its length (Wesley + daughters + commuters
// + pillars + signs + stairs), then Wesley + daughters walk FORWARD along the
// platform, the camera TRACKING alongside them
const S2a = (f: number) => dolly([-18, 3.5, 4.5], [8, 1, 2.5], pushK(f, 125, 0.0012), { fov: 50 });
const S2b = (f: number) => { const p = platWalkAt(f, 0); return dolly([p.x + 2, 2.2, p.z + 2.5], [p.x, 1.2, p.z], pushK(f, 300, 0.0012), { fov: 46 }); };
// S3 action — the seizure, then the fall. S3a: Cameron collapses on the platform,
// Wesley rushes over with the pen. QA 3 Des: the old camera ([3,2,6] look [6,1,2.5])
// put Wesley 24° off-axis — his face was half cut by the left frame edge. Reframed
// to hold BOTH men (look [5.2,1.1,3]).
const S3a = (f: number) => dolly([3, 2, 6.5], [5.2, 1.1, 3], pushK(f, 478, 0.0012), { fov: 46 });
const S3b1 = (f: number) => dolly([2, 2.2, 6.0], [5, 0.5, 0.9], pushK(f, 689, 0.0015), { fov: 46 });
const S3b2 = (f: number) => dolly([2, 1.6, 5.5], [5, -1, -1.2], pushK(f, 728, 0.0015), { fov: 46 });
// S4 snap — the jump, the lift, the trough, the train over them. S4a: Wesley
// jumps down BESIDE Cameron and tries to lift him — the camera frames BOTH men
// (QA 3 Des: the old camera looked at the landing spot only, so Cameron sat
// 28° off-axis, out of frame, and Wesley mimed the lift alone; f851-865 was
// empty track). S4b: he pushes him into the trough and throws himself on top.
// S4c (1057-1121): the far-side low camera — the men in the trough as the train
// front arrives over them (verified good at f1057-1121). S4c2 (1121-1228):
// hard cut at "rolled" to the platform side — the train braking to a stop over
// the trough, windows/stripe/doors/wheels readable (QA 3 Des: the far-side
// camera sees only a flat car wall once the cars cover the men).
const S4a = (f: number) => dolly([6.5, 1.6, 4.5], [4.3, -0.6, -0.4], pushK(f, 847, 0.0012), { fov: 46 });
const S4b = (f: number) => dolly([3, 1.2, 4.5], [0, -1.3, -2], pushK(f, 971, 0.0018, 0.004, 30), { fov: 44 });
const S4c = (f: number) => dolly([6, -0.4, -4.3], [0, -1.35, -2], pushK(f, 1057, 0.001), { fov: 44 });
const S4c2 = (f: number) => dolly([8, 2.0, 6.0], [0, 0.3, -2], pushK(f, 1121, 0.001), { fov: 46 });
// S5 deadpan: both men standing on the platform, relieved, at "Luckily" (S5a),
// then the daughters at the platform edge at "Unluckily" (S5b).
// QA 3 Des: Cameron stood at [2.2,0,3.2], 42° off-axis — out of frame, so the
// "both men came out alive" beat showed Wesley ALONE. He now stands 1.1 m from
// Wesley ([1.1,0,3.3] in cast.ts) and the camera is pulled back to z=6.8, fov 50,
// looking at their midpoint, so BOTH men fit.
// QA 3 Des (round 2): S5b had the same disease — Wesley's face half cut by the
// right edge and the second daughter (x=1.4) 53° off-axis, out of frame, so the
// "his daughters watched it all" beat showed ONE daughter. The camera now sits
// diagonally down the platform ([-5.5,2,6.2] look [-0.3,1.1,3.8]) so the whole
// trio fits with the x-spread foreshortened.
const S5a = (f: number) => dolly([1, 2.0, 6.8], [0.55, 1.15, 3.4], pushK(f, 1228, 0.0015), { fov: 50 });
const S5b = (f: number) => dolly([-5.5, 2.0, 6.2], [-0.3, 1.1, 3.8], pushK(f, 1291, 0.0015), { fov: 46 });
// S6 explanation: the stopped train rides high on its rails (S6a), then the
// cutaway — rails + trough + two lying figures + the open train shell (S6b).
// QA 3 Des: the old S6b camera (y=0.8, look y=-1) looked straight into the
// platform's front face — the sight line to the trough passes UNDER the platform
// edge (y<0 at z=0), so the frame was empty dark blue for all of S6b. First fix
// (y=4.0, look y=-1.2) cleared the edge but framed ONLY the lying figures as an
// abstract orange bar — roof, far side and windows sat above the frame top.
// Second fix: pull back and aim at the shell's centre (look y=0.3), so the WHOLE
// cross-section fits — roof + far side + windows + both lying figures +
// undercarriage — while the sight line still clears the edge (y≈+1.1 at z=0).
// Third fix (clearance): the 30 f GLIDE from S6a swept the camera past the bench
// at (32,6.5) at 1.0 m — FAIL. The transition is now a hard CUT (right for a
// cutaway, and the checker then only tests the S6b camera itself, 2.24 m clear).
const S6a = (f: number) => dolly([10, 0.5, 4.5], [0, 0.3, -2], pushK(f, 1371, 0.0012), { fov: 46 });
const S6b = (f: number) => dolly([34, 3.5, 5.5], [34, 0.3, -2], pushK(f, 1483, 0.0012), { fov: 46 });
// S7 consequence: the medal — Wesley holds it up, the crowd cheers (S7a), then
// the State of the Union — Wesley + daughters seated, the crowd standing behind
// them, applauding (S7b)
const S7a = (f: number) => dolly([-10, 2, 6.0], [-14, 1.2, 3], pushK(f, 1732, 0.0015), { fov: 46 });
const S7b = (f: number) => dolly([-10, 2.2, 6.0], [-14, 1, 3], pushK(f, 1853, 0.0012), { fov: 46 });
// S8 callback — echo of the hook in golden light: Wesley + daughters walk UP
// the stairs toward the daylight (S8a), then his smiling close-up (S8b)
const S8a = (f: number) => dolly([16, 2, 2], [21, 2.5, 9], pushK(f, 2006, 0.001), { fov: 50 });
const S8b = (f: number) => dolly([20, 3.2, 7.5], [21, 3.4, 9.5], pushK(f, 2185, 0.0018, 0.004, 30), { fov: 44 });

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 60, cut: true, s: S1b }, // hard cut at 2 s: the headlights -> Wesley's shocked face (no swoop)
  ],
  2: [
    { f: 125, s: S2a },
    { f: 300, dur: 30, s: S2b },
  ],
  3: [
    { f: 478, s: S3a },
    { f: 689, cut: true, s: S3b1 },
    { f: 728, cut: true, s: S3b2 }, // the fall itself happens in the cut
  ],
  4: [
    { f: 847, s: S4a },
    { f: 971, cut: true, s: S4b }, // the card -> lying-prop swap hides in this cut
    { f: 1057, cut: true, s: S4c },
    { f: 1121, cut: true, s: S4c2 }, // hard cut at "rolled": far side -> platform side, the train braking to a stop
  ],
  5: [
    { f: 1228, s: S5a },
    { f: 1291, dur: 28, s: S5b },
  ],
  6: [
    { f: 1371, s: S6a },
    { f: 1483, cut: true, s: S6b }, // hard cut into the cutaway (QA 3 Des: the 30 f glide swept past the bench at 1.0 m)
  ],
  7: [
    { f: 1732, s: S7a },
    { f: 1853, dur: 28, s: S7b },
  ],
  8: [
    { f: 2006, s: S8a },
    { f: 2185, dur: 28, s: S8b },
  ],
};

// impact kicks: the jump down (857f), the train rolling over them (1121f),
// the brakes' final stop (1228f). Flip sign every frame, decay over 7 f each.
const KICKS: [number, number][] = [
  [JUMPED2 / FPS, 0.4],
  [ROLLED / FPS, 0.5],
  [LUCKILY / FPS, 0.3],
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
