// Timeline of the Vesna Vulović 1972 short — "She Fell Six Miles Out of the Sky —
// With No Parachute — and Lived." (Video 31, True Toon Tales).
// Vertical 9:16, 720x1280, 30 fps, 2396 frames (79.85 s voice, words.json:
// ~/cartoon-shorts-10/vesna-vulovic/voice/words.json, 284 words). Shots timed to
// the voice words; camera grammar from the bridge short: continuous slow push-ins
// (creeping holds), smootherstep glides 18-40 f, big reframes are cuts, impacts
// are 7-frame kicks that flip sign every frame, no hand-held float, no whip-pans.
// Every visual reaction lands 0-3 f before its word.
//
// KUALITAS REFERENSI — VIDEO ES PUTER (Kondo, 2 Des 2026): this video must look as
// good as the reference es puter video: round smooth shapes (sphere tree canopies
// with snow caps, big round character heads + full round bodies, high-segment
// cylinders), characters BIG in frame (medium/close-up dominant, 60-70% frame
// height), warm soft light, harmonious palette, CLEAN cutaways (here: the GIANT
// SNOW MATTRESS + the model tail section + the rag doll, round and real-looking),
// cameras wide -> medium -> close-up -> cutaway -> high angle -> golden hour.
// No sharp boxes, no facets.
//
// HARUS BANYAK — DIPERKETAT (Kondo, 1 Des 2026): houses, pine trees, snow drifts,
// rocks, clouds, villagers, passengers and rescuers are MANY in every scene —
// dense but neat; people are MANY and whole; renders must be PERFECT (no
// broken/half-missing/floating shapes); flow CLEAR (every shot reads in 1 s,
// cause -> effect visible); angles CLEAR, NEAT, SMOOTH (subject always clear,
// camera smooth, holds always creeping).
//
// HARUS NYATA / SAMA PERSIS DENGAN DUNIA NYATA (Kondo, 1 Des 2026): everything
// looks like the real world and EXACTLY like it (shape, colour, size, proportion,
// movement — recognisable in 1 s, nothing "roughly"). The DC-9 MUST look like a
// real DC-9 (white tube + blue cheatline + windows + swept wings + tail fin +
// engines, landing gear on the ground); the tail section that falls MUST be the
// rear of that same plane; the snow MUST catch her like a mattress (the tail
// crumples, the snow bursts, she stays safe inside); characters MOVE and look
// good (walk cycle, pointing, matching expressions) and FOLLOW THE FLOW; camera
// angles are good (subject clear, tracking shots follow the action, smooth glide,
// movement looks real). RENDER MUST MATCH (result = script + shot plan, nothing
// missing/changed/appearing on its own) and ANTI-BUG (no missing elements, broken
// shapes, floating / clipping, flicker, black/white/frozen frames, out-of-sync
// sound).
//
// TANPA GLITCH, TANPA BUG, TANPA GETAR (Kondo, 1 Des 2026): the final render must
// have NO glitch, bug, flicker or shake — smooth camera, stable characters, no
// black/white/frozen frames, no blinking/appearing-disappearing elements.
//
// WORLD LAYOUT (metres, y=0 ground, front faces +z):
// - The crash site at the origin (0,0,0): the tail section of the DC-9 lands here
//   in the snow (S4b, S5) — a snowy forest clearing ringed by snow-capped pines.
// - Srbská Kamenice village at (28,0,8): MANY small houses with snow-covered roofs
//   + a church with a spire, around the village green.
// - The airport at (-30,0,-20): runway strip, white terminal, control tower; the
//   whole DC-9 stands on the runway in S2.
// - The cabin set at (0,0,-30): a stage with 2 rows of seats, passengers, Vesna
//   with her food cart, and a white cabin wall with windows behind — the camera
//   is close, so only the set is in frame (S1a, S3a).
// - The hospital at (-28,0,12): a white building with a red cross.
// - The snow-mattress cutaway hill (S6 only) at (-14,0,14): a GIANT SNOW MATTRESS
//   + a model tail section that falls onto it + a rag doll lying limp on it.
// - The medal stage at (24,0,12) on the village green (S7b only).
// - Snowy hills everywhere: white ground with blue-ish patches, snow drifts
//   (flattened white spheres), MANY snow-capped pine trees, many round boulders
//   poking out of the snow, white hills on the horizon, a wide cold-blue sky +
//   many puff clouds.
// Camera lesson from Video 17 (D.B. Cooper v3): a tree trunk 1.3 m from the S1b
// camera swept a 98% dark-red void across the frame. Every camera path here keeps
// >= 5 m from every tree trunk — trees stand far from all camera paths. Verified by
// ~/cartoon-shorts-10/vesna-vulovic/check-clearance.py.
//
// RIG CHECK (every script action: BISA, or "Stage it as" — skill 3d-video-studio):
// - "She fell six miles out of the sky — with no parachute — and she lived to tell
//   the tale" -> the hook: CLOSE-UP of Vesna's SHOCKED face in the cabin from
//   frame 0, then a hard cut to the tail section TUMBLING through the winter sky
//   over the snowy forest — BISA (the shock face is a flat 2D card with the
//   "shock" expression; the tail is a real 3D fuselage section falling).
// - "Vesna Vulović was a 23-year-old flight attendant… she boarded JAT Flight 367,
//   from Stockholm to Belgrade" -> the airport wide (terminal, tower, runway, the
//   whole DC-9, MANY passengers), then Vesna WALKS FORWARD on the tarmac toward
//   the plane — BISA (walk cycle + forward position change, no treadmill).
// - "an explosion tore through the luggage hold. The plane broke into three
//   pieces, and everyone aboard was sucked out into the freezing sky" -> the cabin
//   calm (passengers seated, Vesna serving with the food cart), then the
//   EXPLOSION: a white flash + the plane in the sky breaking into THREE pieces
//   ON SCREEN at "explosion" (602f), debris scattering — BISA (the plane is built
//   as 3 separate groups that separate over 30 f; the flash is the 4-frame white
//   flash at FLASH_AT).
// - "But Vesna was pinned down by a food cart in the tail… crashed into a snowy
//   forest — the thick snow caught her like a mattress" -> the high angle: the
//   tail section FALLING through the sky toward the forest, then the CRASH: the
//   tail hits the snow, a SNOW BURST explodes out ON SCREEN at "crashed" (939f),
//   and the wreckage sits in the snow — BISA (the tail's y animates 35 m -> 0 over
//   S4a; the burst is white spheres scaling up over 15 f).
// - "Luckily, Bruno Honke… found her screaming in the wreckage. Unluckily, almost
//   every bone in her body was broken" -> Bruno + 3 rescuers MARCH FORWARD
//   through the snow toward the wreckage, then the close-up: Bruno beside Vesna
//   LYING on a stretcher, the doctor pointing, stern — BISA (march mode + forward
//   travel; the stretcher is a 3D prop; Vesna uses the "fall" card mode).
// - "So why did she live? First, the tail took the hit… like a crumpled shield.
//   Second, the snow and the trees slowed her fall. Third… her body went limp,
//   like a rag doll" -> THE CUTAWAY (S6): the GIANT SNOW MATTRESS on the hill —
//   the model tail falls onto it and CRUMPLES softly, then the close-up: the RAG
//   DOLL lying limp on the mattress, safe — BISA (cutaway group on the hill; the
//   model tail falls over 40 f and squashes; the doll is a "fall" card).
// - "27 days in a coma… 10 months later, she walked again — with a limp. In 1985,
//   Guinness gave her a medal" -> the hospital exterior: Vesna WALKS OUT with a
//   cane, doctors applauding; then the MEDAL CEREMONY: Vesna on a small stage
//   holding her medal + certificate, the crowd cheering — BISA (march mode, slow;
//   the stage is a 3D platform; the crowd waves).
// - "She went back to work… lived to sixty-six. So remember: surviving is not
//   always about being the strongest" -> callback echo of the hook in golden
//   light: Vesna walking in the village, smiling, villagers around — then the
//   END CARD (Subscribe / Like / Share) over the last 4.5 s — BISA (HTML overlay
//   in VesnaVulovicEasy.tsx, no new voice).
//
// REAL-LIFE CHECK + TABEL KONTINUITAS (every change happens ON SCREEN in the named setup):
// - the DC-9: whole on the runway (S2) -> whole in the sky (S3b, 0-602f) ->
//   THREE pieces separating at "explosion" (602f) -> only the TAIL falls (S4) ->
//   the tail wreckage in the snow (S4b, S5) -> gone after the rescue (S6+, the
//   story moves to the explanation; only the MODEL tail exists in S6).
// - the food cart: beside Vesna in the cabin (S1a, S3a) -> the cart that pins her
//   (named in S4, visible next to the wreckage in S4b/S5b) -> gone (S6+).
// - Vesna: shocked in the cabin (S1a) -> walking to the plane (S2b) -> serving in
//   the cabin (S3a) -> trapped in the falling tail (S4, not seen — the tail is the
//   subject) -> lying on the stretcher (S5b) -> walking out of the hospital (S7a)
//   -> on the medal stage (S7b) -> walking in the golden village (S8).
// - the snow: white ground everywhere; the snow BURST at the crash (939f) -> the
//   snow mattress in the cutaway (S6) -> golden snow in the village (S8).
// - story object vs gag prop: the TAIL SECTION is the STORY OBJECT (it drives every
//   beat: whole plane -> breaks -> falls -> crashes -> wreckage); the giant snow
//   mattress + model tail + rag doll are the EXPLANATION PROPS (they only
//   illustrate the mechanism in S6); the medal stage is the PAYOFF (S7b only).
export const FPS = 30;
export const TOTAL = 2396;
export const D0 = 0; // ground (m)
export const CRASH: V3 = [0, 0, 0]; // crash site — the tail lands here
export const VILLAGE: V3 = [28, 0, 8]; // Srbská Kamenice village centre
export const AIRPORT: V3 = [-30, 0, -20]; // airport centre (runway + terminal)
export const CABIN: V3 = [0, 0, -30]; // cabin interior set (S1a, S3a)
export const HOSPITAL: V3 = [-28, 0, 12]; // hospital building
export const MATTRESS_HILL: V3 = [-14, 0, 14]; // the giant snow mattress cutaway (S6 only)
export const STAGE: V3 = [24, 0, 12]; // medal ceremony stage (S7b only)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- story beats (frames at 30 fps, from words.json) ----------------
export const FELL = 13;         // "fell" 0.44 s — hook punch word (shocked face already on screen)
export const LIVED = 95;        // "lived" 3.18 s
export const TALE = 118;        // "tale." 3.92 s — end of the hook line
export const VESNA = 145;       // "Vesna" 4.84 s — start of the setting
export const JANUARY = 229;     // "January" 7.62 s
export const BOARDED = 300;     // "boarded" 10.0 s
export const STOCKHOLM = 352;   // "Stockholm" 11.72 s
export const BELGRADE = 369;    // "Belgrade" 12.3 s
export const MIXED = 463;       // "mixed" 15.44 s
export const STEWARDESS = 487;  // "stewardess." 16.24 s — end of the setting
export const MINUTES46 = 514;   // "46" 17.14 s — start of the action
export const EXPLOSION = 602;   // "explosion" 20.06 s — the plane breaks into THREE pieces ON SCREEN
export const THREEPCS = 688;       // "three" 22.94 s
export const SUCKED = 737;      // "sucked" 24.58 s
export const SKY = 769;         // "sky." 25.64 s — end of the action
export const BUT = 796;         // "But" 26.54 s — start of the snap
export const PINNED = 818;      // "pinned" 27.28 s
export const FOODCART = 841;    // "food" 28.02 s — the food cart
export const TAIL_W = 859;        // "tail." 28.64 s
export const CRASHED = 939;     // "crashed" 31.3 s — the tail hits the snow, SNOW BURST on screen
export const FOREST = 968;      // "forest." 32.28 s
export const MATTRESS = 1028;   // "mattress." 34.28 s — end of the snap
export const LUCKILY = 1059;    // "Luckily," 35.3 s — start of the deadpan
export const BRUNO = 1092;      // "Bruno" 36.4 s
export const SCREAMING = 1156;  // "screaming" 38.54 s
export const WRECKAGE = 1174;   // "wreckage." 39.12 s
export const UNLUCKILY = 1204;  // "Unluckily," 40.12 s — the doctor stares, stern
export const BROKEN = 1261;     // "broken." 42.02 s
export const RIBS = 1342;       // "ribs." 44.72 s — end of the deadpan
export const WHY = 1366;        // "why" 45.52 s — start of the explanation
export const SHIELD = 1468;     // "shield." 48.92 s
export const SECOND = 1492;     // "Second," 49.74 s
export const SLOWED = 1529;     // "slowed" 50.96 s
export const THIRD = 1571;      // "third," 52.36 s
export const PASSOUT = 1619;    // "pass" 53.96 s — "pass out"
export const LIMP = 1664;       // "limp" 55.46 s
export const RAGDOLL = 1682;    // "rag" 56.08 s — "rag doll"
export const BURST = 1721;      // "burst." 57.36 s — end of the explanation
export const COMA = 1796;       // "coma" 59.88 s — start of the consequence
export const WALKED = 1892;     // "walked" 63.06 s
export const LIMP2 = 1921;      // "limp." 64.02 s
export const GUINNESS = 1977;   // "Guinness" 65.9 s — the medal ceremony
export const MEDAL = 1995;      // "medal" 66.5 s
export const PARACHUTE = 2054;  // "parachute." 68.46 s — end of the consequence
export const DESKJOB = 2135;    // "desk" 71.18 s — start of the callback
export const LIVED66 = 2157;    // "lived" 71.9 s — "lived to sixty-six"
export const REMEMBER = 2203;   // "remember:" 73.44 s
export const STRONGEST = 2269;  // "strongest." 75.64 s
export const SOMETIMES = 2294;  // "Sometimes" 76.48 s
export const WRONGPLACE = 2330; // "wrong" 77.68 s — "wrong place"
export const RIGHTANGLE = 2369; // "right" 78.98 s — the last word "angle." ends 79.48 s

// ---------------- beat boundaries (frames) ----------------
// Hook 0-145 | Setting 145-514 | Action 514-800 | Snap 800-1059 |
// Deadpan 1059-1366 | Explanation 1366-1748 | Consequence 1748-2077 | Callback 2077-2396
// END CARD: f2260-2396 (the last 4.5 s, Subscribe + Like + Share over the callback)

/** the end card fades in over the last 4.5 s (f2260-2396), no new voice */
export const ENDCARD_AT = 2260;

// ---------------- animated world state (0..1, no pop-in anywhere) ----------------
/** the plane breaks into three pieces at "explosion" (602f): pieces separate over 30 f */
export const breakU = (f: number) => smooth((f - EXPLOSION) / 30);
/** the tail section falls in S4a (800-939): from 35 m down to the snow */
export const tailFallU = (f: number) => smooth((f - 800) / 135);
/** the snow burst at "crashed" (939f): explodes out over 15 f, settles over 60 f */
export const snowBurstU = (f: number) => smooth((f - CRASHED) / 15) * (1 - smooth((f - (CRASHED + 55)) / 60));
/** the model tail falls onto the giant snow mattress in S6a (1366-1560) and crumples softly */
export const modelFallU = (f: number) => smooth((f - 1400) / 55);
export const modelSquashU = (f: number) => smooth((f - 1455) / 25);
/** Vesna walks FORWARD on the tarmac toward the plane in S2b (360-514): from the
 *  terminal toward the DC-9 — she really travels, never walks in place */
export const vesnaWalk = (f: number): { x: number; z: number; moving: boolean } => {
  const u = smooth((f - 360) / 140);
  return { x: -18 - 8 * u, z: -12 - 6 * u, moving: u > 0.005 && u < 0.995 };
};
/** Bruno + the rescuers march FORWARD through the snow toward the wreckage in S5a (1059-1204) */
export const rescuerWalk = (f: number, k: number): { x: number; z: number; moving: boolean } => {
  const u = smooth((f - (LUCKILY + k * 10)) / 110);
  return { x: 12 + k * 1.6 - 10 * u, z: 8 - k * 0.8 - 6 * u, moving: u > 0.005 && u < 0.995 };
};
/** Vesna walks OUT of the hospital in S7a (1748-1977): slow, with a limp */
export const hospitalWalk = (f: number): { x: number; z: number; moving: boolean } => {
  const u = smooth((f - 1760) / 160);
  return { x: -26 + 6 * u, z: 15.5 + 2 * u, moving: u > 0.005 && u < 0.995 };
};
/** the end card overlay: 0 before f2260, ramps in over 15 f */
export const endcardU = (f: number) => smooth((f - ENDCARD_AT) / 15);

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night";
export type Crowd = "hook" | "setting" | "action" | "snap" | "deadpan" | "explain" | "consequence" | "callback";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 145, light: "night", crowd: "hook", tau: (t) => t },        // hook: STOP SCROLL — shocked face in the cabin, then the tumbling tail
  { id: 2, a: 145, b: 514, light: "day", crowd: "setting", tau: (t) => t },     // setting: the airport wide, Vesna walks to the plane
  { id: 3, a: 514, b: 800, light: "night", crowd: "action", tau: (t) => t },    // action: cabin calm, then the plane EXPLODES into three pieces
  { id: 4, a: 800, b: 1059, light: "day", crowd: "snap", tau: (t) => t },       // snap: the tail falls, crashes into the snow — snow burst
  { id: 5, a: 1059, b: 1366, light: "day", crowd: "deadpan", tau: (t) => t },   // deadpan: rescuers arrive — unluckily, almost every bone was broken
  { id: 6, a: 1366, b: 1748, light: "day", crowd: "explain", tau: (t) => t },   // explanation: THE CUTAWAY — the giant snow mattress + rag doll
  { id: 7, a: 1748, b: 2077, light: "day", crowd: "consequence", tau: (t) => t }, // consequence: out of the hospital, the medal ceremony
  { id: 8, a: 2077, b: TOTAL, light: "golden", crowd: "callback", tau: (t) => t }, // callback: echo of the hook + END CARD
];
/** crossfades (frames) at place/time changes; longer (18 f) at the callback echo */
export const XFADE: Record<number, number> = { 2: 8, 3: 8, 4: 8, 5: 8, 6: 8, 7: 8, 8: 18 };
export const FLASH_AT = 602;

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
// S1 hook — STOP SCROLL. Vesna's SHOCKED face from frame 0 (cabin set), then a hard
// cut to the tail section tumbling through the winter sky over the snowy forest.
const S1a = (f: number) => dolly([0.8, 1.6, -26.2], [0.8, 1.2, -30], pushK(f, 0, 0.0012), { fov: 44 }); // shocked Vesna close-up in the cabin
const S1b = (f: number) => dolly([6, 17, 8], [0, 12, -4], pushK(f, 60, 0.001), { fov: 50 }); // the tail tumbling in the sky, snowy forest below
// S2 setting: the airport wide in cold daylight (terminal, tower, runway, the whole
// DC-9, MANY passengers), then Vesna WALKS FORWARD on the tarmac toward the plane
const S2a = (f: number) => dolly([-14, 8, -2], [-30, 1.5, -20], pushK(f, 145, 0.001), { fov: 52 });
const S2b = (f: number) => { const w = vesnaWalk(f); return dolly([w.x + 2.4, 2.0, w.z + 4.5], [w.x, 1.1, w.z], pushK(f, 360, 0.0015), { fov: 46 }); }; // TRACKS Vesna as she walks forward
// S3 action: the cabin calm — passengers seated, Vesna serving with the food cart —
// then the EXPLOSION: the plane in the sky breaks into THREE pieces ON SCREEN
const S3a = (f: number) => dolly([3.5, 2.0, -26.5], [0.4, 1.0, -30], pushK(f, 514, 0.0012), { fov: 46 }); // the cabin, calm
const S3b = (f: number) => dolly([-18, 8, 18], [0, 28, -10], pushK(f, 602, 0.001), { fov: 55 }); // the plane breaks into three pieces
// S4 snap: the tail section FALLING through the sky (high angle, snowy forest below),
// then the CRASH: the tail hits the snow, the snow burst, the wreckage in the snow
const S4a = (f: number) => dolly([8, 14, 14], [0, 8, -2], pushK(f, 800, 0.001), { fov: 52 }); // the tail falling, high angle
const S4b = (f: number) => dolly([7.5, 3, 9], [0, 1.5, 0], pushK(f, 939, 0.0015), { fov: 50 }); // the wreckage in the snow
// S5 deadpan: Bruno + rescuers march INTO the snow toward the wreckage — then the
// close-up: Bruno beside Vesna lying on the stretcher, the doctor pointing, stern
const S5a = (f: number) => dolly([10, 2.2, 12], [6, 1.1, 5], pushK(f, 1059, 0.0015), { fov: 46 }); // rescuers arrive
const S5b = (f: number) => dolly([4.5, 2.2, 6], [1, 0.8, 1], pushK(f, 1204, 0.0015), { fov: 48 }); // the stretcher close-up
// S6 explanation — THE CUTAWAY (like the es puter bucket): the GIANT SNOW MATTRESS
// on the hill. S6a: the model tail falls onto the mattress and crumples softly.
// S6b: the rag doll lying limp on the mattress, safe.
const S6a = (f: number) => dolly([-14, 3.5, 30], [-14, 2, 14], pushK(f, 1366, 0.0012), { fov: 46 }); // the giant snow mattress
const S6b = (f: number) => dolly([-10, 2.5, 20], [-14, 1.2, 14], pushK(f, 1560, 0.0012), { fov: 44 }); // the rag doll close-up
// S7 consequence: the hospital exterior — Vesna walks out with a cane, doctors
// applauding — then the MEDAL CEREMONY: Vesna on the small stage, crowd cheering
const S7a = (f: number) => { const w = hospitalWalk(f); return dolly([w.x + 4, 2.2, w.z + 3], [w.x, 1.1, w.z], pushK(f, 1748, 0.0015), { fov: 46 }); }; // TRACKS Vesna as she walks out of the hospital, hospital as the backdrop (camera east of her, looking west)
const S7b = (f: number) => dolly([24, 2.5, 22], [24, 1.5, 12], pushK(f, 1977, 0.0012), { fov: 46 }); // the medal ceremony
// S8 callback — echo of the hook in golden light: Vesna walking in the village,
// smiling, villagers around — then the close-up as the last words land, END CARD
const S8a = (f: number) => dolly([20, 3, 16], [28, 1.2, 8], pushK(f, 2077, 0.001), { fov: 50 }); // golden village
const S8b = (f: number) => dolly([27, 1.7, 11], [28, 1.3, 8], pushK(f, 2260, 0.0018, 0.004, 30), { fov: 42 }); // Vesna smiling close-up (golden)

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 60, cut: true, s: S1b }, // hard cut at 2 s: shocked face -> the tumbling tail
  ],
  2: [
    { f: 145, s: S2a },
    { f: 360, dur: 30, s: S2b },
  ],
  3: [
    { f: 514, s: S3a },
    { f: 602, cut: true, s: S3b }, // hard cut: calm cabin -> the exploding plane
  ],
  4: [
    { f: 800, s: S4a },
    { f: 939, cut: true, s: S4b }, // hard cut: falling tail -> the wreckage in the snow
  ],
  5: [
    { f: 1059, s: S5a },
    { f: 1204, cut: true, s: S5b }, // hard cut: rescuers march -> the stretcher close-up
  ],
  6: [
    { f: 1366, s: S6a },
    { f: 1560, dur: 30, s: S6b },
  ],
  7: [
    { f: 1748, s: S7a },
    { f: 1977, dur: 28, s: S7b },
  ],
  8: [
    { f: 2077, s: S8a },
    { f: 2260, dur: 28, s: S8b },
  ],
};

// impact kicks: the hook punch on "fell" (13f), the explosion on "explosion" (602f),
// the crash on "crashed" (939f), the callback punch on "right angle" (2369f).
// Flip sign every frame, decay over 7 f.
const KICKS: [number, number][] = [
  [FELL / FPS, 0.4],
  [EXPLOSION / FPS, 0.5],
  [CRASHED / FPS, 0.5],
  [RIGHTANGLE / FPS, 0.4],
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
