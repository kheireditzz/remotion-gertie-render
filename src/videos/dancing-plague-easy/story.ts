// Timeline of the Dancing Plague 1518 short — "She Started Dancing. Then the Whole
// City Couldn't Stop." (Video 29, True Toon Tales).
// Vertical 9:16, 720x1280, 30 fps, 2304 frames (76.8 s voice, words.json:
// ~/cartoon-shorts-10/dancing-plague/voice/words.json, 249 words). Shots timed to the
// voice words; camera grammar from the bridge short: continuous slow push-ins (creeping
// holds), smootherstep glides 18-40 f, big reframes are cuts, impacts are 7-frame kicks
// that flip sign every frame, no hand-held float, no whip-pans (QA audit 1 Des 2026:
// 26/30 defects were fast whip-pan transitions). Every visual reaction lands 0-3 f
// before its word.
//
// KUALITAS REFERENSI — VIDEO ES PUTER (Kondo, 2 Des 2026): this video must look as good
// as the reference es puter video (Indonesian market, 55 s): round smooth shapes
// (sphere tree canopies, big round character heads + full round bodies, high-segment
// cylinders), characters BIG in frame (medium/close-up dominant, 60-70% frame height),
// warm soft light, harmonious palette, CLEAN cutaways (like the es puter bucket — here
// the wooden stage with the musicians, round drum + fiddle + horn, all real-looking),
// cameras wide -> medium -> close-up -> cutaway -> high angle -> golden hour.
// No sharp boxes, no facets.
//
// HARUS BANYAK — DIPERKETAT (Kondo, 1 Des 2026): houses, trees, clouds, dancers and
// townsfolk are MANY in every scene — dense but neat; people are MANY and whole;
// renders must be PERFECT (no broken/half-missing/floating shapes); flow CLEAR (every
// shot reads in 1 s, cause -> effect visible); angles CLEAR, NEAT, SMOOTH (subject
// always clear, camera smooth, holds always creeping).
//
// HARUS NYATA / SAMA PERSIS DENGAN DUNIA NYATA (Kondo, 1 Des 2026): everything looks
// like the real world and EXACTLY like it (shape, colour, size, proportion, movement
// — recognisable in 1 s, nothing "roughly"). The half-timbered Strasbourg houses are
// real (dark timber frames on cream plaster, steep roofs, chimneys, window shutters);
// the wooden stage is real (planks, posts, steps); the musicians' instruments are real
// (round drum, fiddle, horn); characters MOVE and look good (dance = fast march steps
// + arms up, moving in circles around the square — NEVER dancing in place) and FOLLOW
// THE FLOW; camera angles are good (subject clear, tracking shots follow the action,
// smooth glide, movement looks real). RENDER MUST MATCH (result = script + shot plan,
// nothing missing/changed/appearing on its own) and ANTI-BUG (no missing elements,
// broken shapes, floating / clipping, flicker, black/white/frozen frames, out-of-sync
// sound).
//
// TANPA GLITCH, TANPA BUG, TANPA GETAR (Kondo, 1 Des 2026): the final render must have
// NO glitch, bug, flicker or shake — smooth camera, stable characters, no black/white/
// frozen frames, no blinking/appearing-disappearing elements.
//
// WORLD LAYOUT (metres, y=0 ground, front faces +z):
// - The Strasbourg market square at the origin: cobbled ground, a stone fountain at
//   (9,0,5), half-timbered houses ringing the square (north row z=-16, west x=-16,
//   east x=16, south z=14), the parish church with tower + spire at (-16,0,-16),
//   the wooden stage at (0,0,-9) — built by the council, so it exists ONLY from S5 on
//   (it appears at the S5 cut, never pops inside a shot).
// - The mountaintop chapel at (42,0,-58): a small chapel on a grassy mound (S7b only).
// - Round-canopy trees at the square corners (±13,±13) and a far tree line; hills on
//   the horizon, a wide blue sky + many puff clouds.
// Camera lesson from Video 17 (D.B. Cooper v3): a tree trunk 1.3 m from the S1b camera
// swept a 98% dark-red void across the frame. Every camera path here keeps >= 5 m from
// every tree trunk — corner trees stand at |x|,|z| >= 13, all square cameras stay
// within |x| <= 8, z >= -3 (except the S7b chapel camera, which has no trees near its
// path). Verified by ~/cartoon-shorts-10/dancing-plague/check-clearance.py.
//
// RIG CHECK (every script action: BISA, or "Stage it as" — skill 3d-video-studio):
// - "a woman walked into the street and started dancing. She could not stop" -> the
//   hook: CLOSE-UP of Frau Troffea dancing wildly from frame 0 — fast march steps,
//   arms up (wave), dazed expression, moving in a small circle — BISA (front "march"
//   mode at 2 steps/s + wave + dazed; the dance travels, never treadmills).
// - "She danced for days, stopping only to sleep" -> Troffea dances across the square
//   in S2b (she really travels, tracked by the camera); the sleep is a CUT (night is
//   not shown — the next morning she is dancing again) — Stage it as: a hard cut.
// - "Her husband begged her to stop" -> the husband stands close, pleading arms up
//   (wave), nervous expression, head bowed — BISA.
// - "Thirty dancers became fifty. Fifty became four hundred" -> the crowd GROWS on
//   screen: 3 dancers in S1b, 6 in S2b, 12 in S3a, the whole square spinning in S3b
//   (high angle) — BISA (danceAt() circles, staggered starts; the count is shown, not
//   told).
// - "People collapsed from exhaustion. Their feet bled into their shoes" -> fallen
//   dancers in front "fall" mode, dazed, lying on the cobbles ON SCREEN at
//   "collapsed" (923f) — BISA (the rig's fall mode; no gore is drawn, the fall + the
//   dazed faces carry it).
// - "Some clutched their hearts and never got up again" -> the close-up: a dancer
//   clutches his chest (hand at chest = wave + headTilt), shock expression, then falls
//   at "hearts" (1037f) — BISA.
// - "Luckily, the city council had a plan. Unluckily, the plan was to hire more
//   musicians" -> the councilmen at the stage: one gestures grandly at "Luckily"
//   (1094f), then the close-up: he stares, deadpan, at "Unluckily" (1160f), the
//   musicians behind him — BISA (wave + "smile" -> "stern").
// - "the council cleared the grain market, built a wooden stage, and hired musicians"
//   -> THE CUTAWAY (S6a): the stage, the musicians playing (drum + fiddle + horn as
//   3D props, arms moving), the dancers moving in front of it — BISA (cutaway group;
//   the stage appears at the S5 cut and stays).
// - "the real cause was mass hysteria" -> the doctor points at a dancer, stern, then
//   the wide: the whole square still dancing, dazed — BISA.
// - "the survivors were taken to a chapel on a mountaintop to pray" -> the golden
//   procession walks toward the church (S7a, they really travel), then the chapel on
//   the hill (S7b) with two survivors standing, heads bowed — BISA.
// - "the city banned public dancing" -> the ban is told by the empty golden square in
//   S8: Troffea alone, still at last — BISA (the empty square IS the ban).
// - "remember Strasbourg" -> callback echo of the hook: Troffea in golden light, then
//   the END CARD (Subscribe / Like / Share) over the last 5 s — BISA (HTML overlay in
//   DancingPlagueEasy.tsx, no new voice).
//
// REAL-LIFE CHECK + TABEL KONTINUITAS (every change happens ON SCREEN in the named setup):
// - Troffea: dancing wildly in the street (S1) -> dancing across the square, husband
//   pleading (S2) -> dancing in the crowd (S3) -> still dancing, dazed, in front of
//   the stage (S5, S6) -> walking in the golden procession (S7a) -> standing STILL,
//   alone, in the empty square (S8) — she never stops mid-shot; every change is a cut.
// - the dancers: 3 (S1b) -> 6 (S2b) -> 12 (S3a) -> the whole square (S3b) -> some
//   fallen (S4) -> still dancing in front of the stage (S5, S6) -> the procession
//   (S7a) -> gone (S8, the square is empty).
// - the stage: does NOT exist in S1-S4 -> built by the council, present from the S5
//   cut onward (S5, S6) -> gone in the golden consequence (S7, S8 — the square is
//   empty again; the change happens at the S7 cut, no pop inside a shot).
// - the musicians: first appear ON the stage in S5 (hired by the council) -> playing
//   in the S6 cutaway -> gone in S7 (the music is over).
// - story object vs gag prop: the DANCE itself is the STORY OBJECT (it drives every
//   beat: started -> spread -> killed -> "cured" with more dancing -> stopped); the
//   fountain, the banners and the chapel are GAG PROPS (they only decorate the
//   consequence, they never change the story).
export const FPS = 30;
export const TOTAL = 2304;
export const D0 = 0; // ground (m)
export const SQUARE: V3 = [0, 0, 0]; // market square centre
export const STAGE: V3 = [0, 0, -9]; // the wooden stage (S5+ only)
export const CHURCH: V3 = [-16, 0, -16]; // parish church + tower
export const CHAPEL: V3 = [42, 0, -58]; // mountaintop chapel (S7b)
export const FOUNTAIN: V3 = [9, 0, 5]; // stone fountain
export const TROFFEA_HOME: V3 = [0, 0, 0]; // Troffea's spot in the hook close-up
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- story beats (frames at 30 fps, from words.json) ----------------
export const YEAR1518 = 15;      // "1518," 0.52 s
export const DANCING1 = 125;     // "dancing." 4.16 s — hook punch word (Troffea already dancing)
export const STOP1 = 164;        // "stop." 5.46 s
export const WEEK = 202;         // "week," 6.72 s
export const THIRTY30 = 215;     // "30" 7.16 s
export const DANCING2 = 238;     // "dancing" 7.94 s — end of the hook
export const HER = 285;          // "Her" 9.5 s — start of the setting
export const TROFFEA = 308;      // "Trafea." 10.26 s
export const DAYS = 356;         // "days," 11.86 s
export const SLEEP = 392;        // "sleep," 13.06 s
export const BEGGED = 471;       // "begged" 15.7 s — the husband pleads ON SCREEN
export const STOP2 = 487;        // "stop." 16.24 s
export const WATCHED = 529;      // "watched." 17.64 s
export const DANCING3 = 572;     // "dancing" 19.08 s — the neighbours join, end of setting
export const DANCING4 = 632;     // "dancing" 21.06 s — the spread
export const STREETS = 666;      // "streets." 22.2 s
export const THIRTY = 695;       // "30" 23.16 s
export const FIFTY = 719;        // "50." 23.98 s
export const FOURHUNDRED = 758;  // "400." 25.28 s
export const SPINNING = 810;     // "spinning," 27.0 s
export const STOP3 = 891;        // "stop." 29.7 s — end of the action
export const COLLAPSED = 923;    // "collapsed" 30.78 s — dancers fall ON SCREEN
export const BLED = 975;         // "bled" 32.5 s
export const HEARTS = 1037;      // "hearts" 34.58 s — a dancer clutches his chest and falls
export const LUCKILY = 1094;     // "Luckily," 36.46 s — start of the deadpan
export const UNLUCKILY = 1160;   // "Unluckily," 38.68 s — the councilman stares, deadpan
export const MUSICIANS = 1208;   // "musicians." 40.26 s — end of the deadpan
export const DOCTORS = 1249;     // "doctor" 41.62 s — start of the explanation
export const STAGE_W = 1431;     // "stage" 47.7 s — the stage cutaway
export const MOVING = 1490;      // "moving." 49.68 s
export const WORSE = 1536;       // "worse." 51.2 s
export const HYSTERIA = 1622;    // "hysteria." 54.08 s — end of the explanation
export const SEPTEMBER = 1771;   // "September," 59.04 s — start of the consequence
export const DANCING5 = 1792;    // "dancing" 59.74 s
export const CHAPEL_W = 1918;    // "chapel" 63.94 s — the chapel on the hill
export const BANNED = 1987;      // "banned" 66.24 s — end of the consequence
export const SO2 = 2059;         // "So" 68.62 s — start of the callback
export const REMEMBER = 2125;    // "remember" 70.82 s
export const STRASBOURG2 = 2134; // "Strasbourg." 71.14 s
export const YEAR1518B = 2167;   // "1518," 72.22 s
export const DROPPED = 2228;     // "dropped," 74.26 s
export const WHY = 2278;         // "why." 75.92 s — the last word

// ---------------- beat boundaries (frames) ----------------
// Hook 0-285 | Setting 285-572 | Action 572-891 | Snap 891-1094 |
// Deadpan 1094-1243 | Explanation 1243-1771 | Consequence 1771-2059 | Callback 2059-2304
// END CARD: f2154-2304 (the last 5 s, Subscribe + Like + Share over the callback)

/** the end card fades in over the last 5 s (f2154-2304), no new voice */
export const ENDCARD_AT = 2154;

// ---------------- animated world state (0..1, no pop-in anywhere) ----------------
/** Troffea dances FORWARD across the square in S2b (373-572): from the north edge
 *  to the fountain — she really travels, never dances in place */
export const troffeaWalk = (f: number): { x: number; z: number; moving: boolean } => {
  const u = smooth((f - 373) / 140);
  return { x: -3 + 6 * u, z: -4 + 6 * u, moving: u > 0.005 && u < 0.995 };
};
/** a dancer circles the square while dancing — position orbits a small centre, so the
 *  dance always travels (never a treadmill). k = dancer index, f = frame */
export const danceAt = (f: number, k: number): { x: number; z: number; moving: boolean } => {
  const centres: [number, number][] = [
    [-4, -3], [4, -4], [-2, 2], [3, 3], [-5, 1], [0, -5],
    [-6, -1], [5, 0], [-1, -6], [6, -3], [-3, 5], [1, 5],
  ];
  const [cx, cz] = centres[k % centres.length];
  const r = 0.8 + (k % 3) * 0.25, w = 0.045 + (k % 4) * 0.008, a0 = k * 1.7;
  const a = a0 + w * (f - 572);
  return { x: cx + r * Math.cos(a), z: cz + r * Math.sin(a), moving: true };
};
/** a dancer falls at "collapsed" (923f) over 20 f — the fall is an animation, not a pop */
export const fallU = (f: number, k: number) => smooth((f - (COLLAPSED + k * 14)) / 20);
/** the golden procession walks toward the church in S7a (1771-1918): from the square
 *  to the church door — they really travel */
export const processionAt = (f: number, k: number): { x: number; z: number; moving: boolean } => {
  const u = smooth((f - (1771 + k * 10)) / 120);
  const x0 = -2 + k * 1.2, z0 = -2 - k * 0.6;
  return { x: x0 + (-13.5 - x0) * u, z: z0 + (-13 - z0) * u, moving: u > 0.005 && u < 0.995 };
};
/** the end card overlay: 0 before f2154, ramps in over 15 f */
export const endcardU = (f: number) => smooth((f - ENDCARD_AT) / 15);

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night";
export type Crowd = "hook" | "setting" | "action" | "snap" | "deadpan" | "explain" | "consequence" | "callback";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 285, light: "day", crowd: "hook", tau: (t) => t },        // hook: STOP SCROLL — Troffea dancing close-up, the square, Troffea medium
  { id: 2, a: 285, b: 572, light: "day", crowd: "setting", tau: (t) => t },   // setting: the square wide, Troffea dances forward, husband pleads
  { id: 3, a: 572, b: 891, light: "day", crowd: "action", tau: (t) => t },    // action: the dance spreads — 30, 50, 400 — the whole square spinning
  { id: 4, a: 891, b: 1094, light: "day", crowd: "snap", tau: (t) => t },     // snap: dancers collapse, feet bleed, a heart clutched
  { id: 5, a: 1094, b: 1243, light: "day", crowd: "deadpan", tau: (t) => t }, // deadpan: luckily a plan — unluckily, more musicians
  { id: 6, a: 1243, b: 1771, light: "day", crowd: "explain", tau: (t) => t }, // explanation: THE CUTAWAY — the stage + the musicians
  { id: 7, a: 1771, b: 2059, light: "golden", crowd: "consequence", tau: (t) => t }, // consequence: the procession, the chapel on the hill
  { id: 8, a: 2059, b: TOTAL, light: "golden", crowd: "callback", tau: (t) => t }, // callback: echo of the hook + END CARD
];
/** crossfades (frames) at place/time changes; longer (18 f) at the callback echo */
export const XFADE: Record<number, number> = { 2: 8, 3: 8, 4: 8, 5: 8, 6: 8, 7: 8, 8: 18 };
export const FLASH_AT = 285;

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
// S1 hook — STOP SCROLL. Troffea is ALREADY dancing wildly from frame 0.
// S1a: tight close-up on Troffea dancing (the impossible dance, first second).
// S1b (hard cut at f=60): the square wide — three dancers, the houses, the church.
// S1c (hard cut at f=120): Troffea medium, dazed, arms up, still dancing.
// Camera safety (Video 17 lesson): corner trees stand at |x|,|z| >= 13 — 6+ m from
// every square camera path, so no trunk can ever sweep the frame.
const S1a = (f: number) => dolly([0.5, 1.5, 3.5], [0, 1.2, 0], pushK(f, 0, 0.0008), { fov: 44 }); // Troffea dancing close-up (camera south of her, church out of frame)
const S1b = (f: number) => dolly([-7, 4.5, 9], [0, 1, -4], pushK(f, 60, 0.0012), { fov: 50 }); // the square wide: 3 dancers + houses + church
const S1c = (f: number) => dolly([-1.8, 1.7, 3.2], [0, 1.1, 0], pushK(f, 120, 0.0012), { fov: 46 }); // Troffea medium, dazed
// S2 setting: the square wide (houses, church, fountain), then Troffea DANCES FORWARD
// across the square and the neighbours join at "dancing" (572f)
const S2a = (f: number) => dolly([-6, 5, 10], [0, 1, -6], pushK(f, 285, 0.0012), { fov: 50 });
const S2b = (f: number) => { const w = troffeaWalk(f); return dolly([w.x - 2.2, 2.0, w.z + 4.2], [w.x, 1.1, w.z], pushK(f, 373, 0.0015), { fov: 46 }); }; // TRACKS Troffea as she dances forward (FIX: the static camera lost her off-frame)
// S3 action: the dance spreads — the crowd circles the square, the count climbs
// (30 -> 50 -> 400), then the high angle: the whole square spinning
const S3a = (f: number) => dolly([-8, 6.5, 11], [0, 1, -2], pushK(f, 572, 0.0015), { fov: 60 }); // the crowd circling — pulled far back + wide FOV: vertical 9:16 has only ~28 deg horizontal FOV at fov 48, so a 10 m camera saw a 5 m strip; at 18 m + fov 60 the 12 m crowd fits
const S3b = (f: number) => dolly([0, 16, 17], [0, 0.5, -2], pushK(f, 758, 0.0012), { fov: 58 }); // high angle: the whole square spinning — pulled back over the south rooftops (camera y=16, above the ~9 m roofs) so the 12 m-wide crowd fits the narrow horizontal FOV; the old 12 m camera left the two leftmost dancers half-cut at the frame edge
// S4 snap: dancers collapse on the cobbles — then the close-up: a dancer clutches his
// heart and falls at "hearts" (1037f)
const S4a = (f: number) => dolly([-4, 4, 9], [0, 0.6, -2], pushK(f, 891, 0.0015), { fov: 50 }); // the fallen dancers — pulled back so all three fallen + the two still dancing fit the narrow horizontal FOV; raised to y=4 so the fully-fallen bodies (lying flat) still read from above
const S4b = (f: number) => dolly([-1.2, 1.5, 1.5], [0, 1.2, -2], pushK(f, 1037, 0.0018, 0.004, 30), { fov: 42 }); // the clutched heart close-up
// S5 deadpan: the councilmen at the stage — "Luckily" one gestures grandly, then the
// close-up — "Unluckily" he stares, deadpan, the musicians behind him
const S5a = (f: number) => dolly([-4, 2.5, 4], [0, 1.2, -7], pushK(f, 1094, 0.0015), { fov: 50 }); // the council + the stage — pulled back so the councilmen + the dancers behind them fit
const S5b = (f: number) => dolly([-1.5, 1.7, -3], [0, 1.3, -9], pushK(f, 1160, 0.0018, 0.004, 30), { fov: 42 }); // the deadpan close-up
// S6 explanation — THE CUTAWAY (like the es puter bucket): the wooden stage, the
// musicians playing (drum + fiddle + horn), the dancers moving in front of it.
// S6a: the stage wide. S6b: the doctor points at a dancer at "hysteria" (1622f).
const S6a = (f: number) => dolly([-7, 4.5, 8], [0, 1.5, -9], pushK(f, 1243, 0.0012), { fov: 54 }); // the stage + the musicians — pulled back to ~19 m: at 10 m the 6 m stage overflowed the 5 m-wide frame and the outer musicians were cut
const S6b = (f: number) => dolly([2, 1.8, -2], [0, 1.2, -6], pushK(f, 1536, 0.0015), { fov: 44 }); // the doctor + a dancer
// S7 consequence: the golden procession walks toward the church, then the chapel on
// the hill — the survivors standing, heads bowed
const S7a = (f: number) => dolly([-2, 4, 6], [-10, 2, -14], pushK(f, 1771, 0.0012), { fov: 50 }); // the procession to the church
const S7b = (f: number) => dolly([28, 6, -41], [42, 4.5, -58], pushK(f, 1918, 0.0012), { fov: 52 }); // the chapel on the hill — ~22 m back + wider FOV so the whole chapel + spire + all three survivors in front of the door fit; the 19 m / fov 48 camera left the rightmost survivor 0.5 deg outside the right edge
// S8 callback — echo of the hook in golden light: Troffea ALONE in the empty square,
// standing still at last, medium, then the close-up — END CARD over it
const S8a = (f: number) => dolly([-1.8, 1.7, 3.2], [0, 1.1, 0], pushK(f, 2059, 0.0012), { fov: 46 }); // callback medium (golden)
const S8b = (f: number) => dolly([-1.1, 1.6, 1.2], [0, 1.3, 0], pushK(f, 2154, 0.0018, 0.004, 30), { fov: 42 }); // callback close-up (golden)

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 60, cut: true, s: S1b }, // hard cut at 2 s: Troffea close-up -> the square wide
    { f: 120, cut: true, s: S1c }, // hard cut at 4 s: the square -> Troffea medium
  ],
  2: [
    { f: 285, s: S2a },
    { f: 373, dur: 30, s: S2b },
  ],
  3: [
    { f: 572, s: S3a },
    { f: 758, dur: 30, s: S3b },
  ],
  4: [
    { f: 891, s: S4a },
    { f: 1037, dur: 28, s: S4b },
  ],
  5: [
    { f: 1094, s: S5a },
    { f: 1160, dur: 28, s: S5b },
  ],
  6: [
    { f: 1243, s: S6a },
    { f: 1536, dur: 30, s: S6b },
  ],
  7: [
    { f: 1771, s: S7a },
    { f: 1918, dur: 28, s: S7b },
  ],
  8: [
    { f: 2059, s: S8a },
    { f: 2154, dur: 28, s: S8b },
  ],
};

// impact kicks: the hook punch on "dancing" (125f), the snap on "collapsed" (923f),
// the callback punch on "dropped" (2228f). Flip sign every frame, decay over 7 f each.
const KICKS: [number, number][] = [
  [DANCING1 / FPS, 0.4],
  [COLLAPSED / FPS, 0.5],
  [DROPPED / FPS, 0.4],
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
