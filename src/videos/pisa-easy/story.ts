// Timeline of the Leaning Tower of Pisa short — "The Tower That Started Falling
// Before They Finished Building It" (Video 28, True Toon Tales).
// Vertical 9:16, 720x1280, 30 fps, 2448 frames (81.60 s voice, words.json:
// ~/cartoon-shorts-10/pisa/voice/words.json, 278 words). Shots timed to the voice
// words; camera grammar from the bridge short: continuous slow push-ins (creeping holds),
// smootherstep glides 24-32 f, big reframes are cuts, impacts are 7-frame kicks that
// flip sign every frame, no hand-held float, no whip-pans (QA audit 1 Des 2026: 26/30
// defects were fast whip-pan transitions). Every visual reaction lands 0-3 f before its word.
//
// KUALITAS REFERENSI — VIDEO ES PUTER (Kondo, 2 Des 2026): this video must look as good
// as the reference es puter video (Indonesian market, 55 s): round smooth shapes
// (sphere tree canopies, big round character heads + full round bodies, high-segment
// cylinders), characters BIG in frame (medium/close-up dominant, 60-70% frame height),
// warm soft light, harmonious palette, a CLEAN foundation cutaway (like the es puter
// bucket: earth in cross-section, wet clay, soil sucked from under the raised side),
// cameras wide -> medium -> close-up -> cutaway -> high angle -> golden hour.
// No sharp boxes, no facets.
//
// WORLD LAYOUT (metres, y=0 ground, front faces +z; the tower leans toward +x):
// - The Piazza dei Miracoli at the origin: the tower at TOWER (0,0,-8), 8 arcaded
//   marble floors, ~43 m tall, leaning toward +x. The cathedral at (-24,0,-16),
//   the baptistery at (30,0,-28). Terracotta-roofed Pisa houses ring the piazza.
// - The foundation CUTAWAY set piece at CUT (0,0,20): a raised display on the
//   south piazza — earth in cross-section, the mini tower in front, the real
//   tower rising behind it; the soil wedge under the raised side SHRINKS in S7b.
// - The mattress analogy prop at MATTRESS (6,0,-2): a block tower on a soft mattress,
//   one side squashed, tipping toward +x (S6b only).
// - Galileo's balcony is the main tower's belfry south edge (~37 m up, z=-3.5); the
//   two balls drop from there in S8b and land side by side on the piazza in S8c.
// Camera lesson from Video 17 (D.B. Cooper v3): a tree trunk 1.3 m from the S1b camera
// swept a 98% dark-red void across the frame. Every camera path here keeps >= 5 m from
// every tree trunk — cypress trees ring the piazza at >= 18 m from the tower centre,
// all camera positions stay inside that ring. Verified by
// ~/workspace/cartoon-shorts-10/pisa/check-clearance.py.
//
// RIG CHECK (every script action: BISA, or "Stage it as" — skill 3d-video-studio):
// - "builders raised a marble tower that began leaning" -> the hook: CLOSE-UP of the
//   tower leaning extreme from below + a panicked medieval builder pointing up at it,
//   from frame 0 — BISA (builder points with a raised arm, expr "shock").
// - "after just three floors, the tower started sinking on one side" -> the tower's
//   lean angle GROWS between shots (world anim: leanAt), builders stack stone blocks
//   higher on the leaning side ON SCREEN (a block rises onto the pile at "making") —
//   BISA (block is a 3D prop, animated over 20 f).
// - "making the next floors taller on the leaning side, trying to bend the tower
//   back straight" -> the tower CURVES like a banana (per-floor lean grows with
//   height, chained floor groups) — BISA (world anim, visible in S3b).
// - "By the eighth floor, the top hung metres out past its base" -> the wide S4a:
//   8 floors, top visibly overhanging the base — BISA (lean 3.5 deg, top ~2.6 m out).
// - "Luckily, the lean made it famous. Unluckily, it kept leaning" -> S5: crowds
//   admire the tower, then the lean visibly INCREASES inside the shot (3.5 -> 4.5
//   deg across S5b) while builders shake their heads — BISA (leanAt animates).
// - "Think of a block tower on a soft mattress" -> S6b: the mattress prop — a small
//   block tower on a mattress squashed on one side, tipping toward +x — BISA (static
//   prop, camera close-up, the squash + tip read in 1 s).
// - "the south side sank first... the tower curve, like a banana" -> S6a: THE
//   CUTAWAY (like the es puter bucket): earth in cross-section, wet clay layers,
//   the south (+x) side sunk lower, the mini tower tipping — BISA (cutaway group
//   swaps in for S6a/S7b only; no people, like the reference cutaway).
// - "engineers feared it would fall... hung lead weights on the high side" -> S7a:
//   the lead-weight stack is VISIBLE on the high (-x) side + helmeted engineers
//   pointing at it — BISA (weights are world props; nobody needs to "hang" them
//   by hand).
// - "sucked soil from under the raised side, letting it settle back" -> S7b: THE
//   CUTAWAY AGAIN — the soil wedge under the raised side SHRINKS on screen while
//   the mini tower settles back from 5.5 deg to 3.97 deg — BISA (soilU animates
//   the wedge + the lean together, no pop-in). This shot is WAJIB per SCRIPT.md.
// - "Legend even says Galileo dropped two balls from the top" -> S8b/S8c: Galileo
//   on the belfry holds two balls, drops them at "dropped" (2278f); the balls FALL
//   together and land SIDE BY SIDE on the piazza as students below point up —
//   BISA (balls are 3D props with a gravity-eased fall, 28 f).
// - "Today it leans just under four degrees... tourists" -> S8a/S8d: MANY modern
//   tourists photographing / pointing at the tower, 3.97 deg — BISA.
//
// TABEL KONTINUITAS (every change happens ON SCREEN in the named setup):
// - tower lean: 2.0 deg (S1, 3 floors — the hook needs the lean to READ, so the
//   cartoon exaggerates the first lean slightly) -> 2.5 deg (S2) -> 4.0 deg (S3,
//   floors 4-8 rise one by one) -> 4.5 deg (S4, 8 floors, top overhangs) ->
//   5.0 deg (S5b, centuries pass) -> 5.5 deg (S7a, 1990) -> 3.97 deg (S7b
//   cutaway, soil sucked; S8 today). Every change is VISIBLE (leanAt animates
//   the chained floors; the cutaway shows the settling).
// - tower floors: 3 (S1/S2) -> 4-8 rising one by one in S3 (each floor scales in
//   over 25 f, no pop) -> 8 (S4 on).
// - stone blocks: piled by the builders (S1b on) -> one block rises onto the pile
//   at "making" (697f, S3a) -> the pile stays through S5 (medieval era only).
// - lead weights: absent -> stacked on the high side (S7a, 1990) -> gone after
//   2001 (off-screen on the S7->S8 time jump — allowed: time jumps reset small props).
// - two Galileo balls: in Galileo's hands (S8b) -> falling together (2278-2306f)
//   -> landed side by side on the piazza (S8c).
// - soil under the raised side: full (S6a cutaway) -> sucked away, wedge shrinks
//   (S7b cutaway, soilU 0->1) -> tower settles back.
// - cathedral + baptistery: background constant, never change.
export const FPS = 30;
export const TOTAL = 2448;
export const D0 = 0; // ground (m)
export const TOWER: V3 = [0, 0, -8]; // the Leaning Tower, base centre (leans toward +x)
export const CATHEDRAL: V3 = [-24, 0, -16]; // Pisa Cathedral, left of the tower
export const BAPTISTERY: V3 = [30, 0, -28]; // the Baptistery, right-back of the tower (clear of the cutaway set piece)
export const CUT: V3 = [0, 0, 20]; // the foundation cutaway set piece: a raised display on the
//   south piazza — the mini tower in front, the real tower rising behind it (S6a/S7b)
export const MATTRESS: V3 = [6, 0, -2]; // the block-tower-on-a-mattress analogy prop
export const BALCONY: V3 = [1.5, 37, -3.5]; // Galileo's belfry balcony, south edge (top of the tower)
export const BALL_LAND: [V3, V3] = [[1.2, 0.92, -3.2], [2.0, 0.92, -3.2]]; // where the two balls land, side by side, ON the plinth (top y=0.8) below the balcony — y=0.12 would bury them inside the plinth (QA still 2 Des 2026)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- story beats (frames at 30 fps, from words.json) ----------------
export const IN = 0;             // "In" 0.00 s — hook starts, tower close-up from frame 0
export const LEANING = 122;      // "leaning" 4.08 s — hook punch word
export const DONE = 165;         // "done." 5.50 s — end of the hook
export const RICH = 191;         // "Rich," 6.36 s — start of the setting
export const CATHEDRAL_W = 388;  // "Cathedral." 12.94 s — end of the setting
export const BUT = 415;          // "But" 13.84 s — start of the action
export const SINKING = 481;      // "sinking" 16.04 s — the tower starts sinking
export const MAKING = 697;       // "making" 23.24 s — a stone block rises onto the pile ON SCREEN
export const STRAIGHT = 798;     // "straight." 26.60 s — end of the action
export const IT = 807;           // "It" 26.90 s — start of the snap
export const EIGHTH = 864;       // "eighth" 28.80 s — snap punch word (8 floors)
export const MOTION = 1019;      // "motion." 33.98 s — end of the snap
export const LUCKILY = 1049;     // "Luckily," 34.96 s — start of the deadpan
export const UNLUCKILY = 1107;   // "Unluckily," 36.90 s — record scratch in the mix, music stops here
export const CENTURY2 = 1200;    // "century." 40.00 s — end of the deadpan
export const HERE = 1228;        // "Here" 40.92 s — start of the explanation (THE CUTAWAY)
export const MATTRESS_W = 1296;  // "mattress." 43.20 s — the mattress analogy prop
export const BANANA = 1663;      // "banana." 55.44 s — end of the explanation
export const BY1990 = 1686;      // "By" 56.20 s — start of the consequence (1990, 5.5 deg)
export const NINETEEN_NINETY = 1691; // "1990," 56.38 s
export const DEGREES55 = 1749;   // "degrees," 58.30 s — the lean hit five and a half degrees
export const SUCKED = 1897;      // "sucked" 63.24 s — soil sucked in the cutaway ON SCREEN
export const BACK = 1969;        // "back." 65.62 s — the tower settles back
export const REOPENED = 2022;    // "reopened," 67.40 s — 2001, straighter by half a metre
export const METER = 2071;       // "meter." 69.02 s — end of the consequence
export const TODAY = 2093;       // "Today," 69.78 s — start of the callback (tourists, 3.97 deg)
export const LEGEND = 2239;      // "Legend" 74.62 s — the Galileo flashback (XFADE time jump to 1589)
export const GALILEO = 2263;     // "Galileo" 75.42 s
export const DROPPED = 2278;     // "dropped" 75.94 s — the two balls fall together ON SCREEN
export const BALLS = 2293;       // "balls" 76.42 s
export const THEIR = 2364;       // "Their" 78.80 s — back to today (XFADE time jump to the present)
export const EARTH = 2420;       // "Earth." 80.68 s — the last word

// ---------------- beat boundaries (frames) ----------------
// Hook 0-191 | Setting 191-415 | Action 415-807 | Snap 807-1049 |
// Deadpan 1049-1228 | Explanation 1228-1686 | Consequence 1686-2093 | Callback 2093-2448
// END CARD: f2298-2448 (the last 5 s, Subscribe + Like + Share over the callback)

// ---------------- animated world state (0..1, no pop-in anywhere) ----------------
/** the tower's lean in degrees, toward +x (south). Grows visibly between shots and
 *  inside S5b (centuries pass) and settles back in the S7b cutaway. */
export const leanAt = (f: number) => {
  if (f < 191) return 2.0 + 0.5 * smooth(f / 191);
  if (f < 415) return 2.5;
  if (f < 807) return 2.5 + 1.5 * smooth((f - 415) / 392);
  if (f < 1049) return 4.0 + 0.5 * smooth((f - 807) / 242);
  if (f < 1228) return 4.5 + 0.5 * smooth((f - 1049) / 179);
  if (f < 1686) return 5.0;
  if (f < 1900) return 5.5;
  if (f < 2093) return 5.5 - 1.53 * soilU(f); // settles back in the S7b cutaway
  return 3.97;
};
/** the cutaway mini tower's lean: 5.0 deg in S6a, 5.5 -> 3.97 deg in S7b */
export const cutLeanAt = (f: number) => {
  if (f < 1686) return 5.0;
  if (f < 1900) return 5.5;
  return 5.5 - 1.53 * soilU(f);
};
/** how many tower floors stand: 3 in S1/S2, then floors 4-8 rise one by one in S3
 *  (each floor scales in over 25 f — construction, not pop-in), 8 from S4 on */
export const floorGrow = (i: number, f: number) => {
  if (i < 3) return 1;
  if (f < 415) return 0;
  return smooth((f - (415 + (i - 3) * 60)) / 25);
};
/** the stone block rises onto the pile at "making" (697f), over 20 f */
export const stackU = (f: number) => smooth((f - MAKING) / 20);
/** the soil under the raised (-x) side is sucked away in the S7b cutaway: the wedge
 *  shrinks and the mini tower settles back, over the whole S7b shot */
export const soilU = (f: number) => smooth((f - 1900) / 150);
/** Galileo's two balls: held at the balcony until "dropped" (2278f), then fall
 *  together with a gravity ease (u^2) over 28 f, landing side by side */
export const ballU = (f: number) => clamp01((f - DROPPED) / 28);
export const ballFall = (f: number) => { const u = ballU(f); return u * u; };
/** the end card fades in over the last 5 s (f2298-2448), no new voice */
export const ENDCARD_AT = 2360; // the end card fades in exactly at the S8d cut (the final
//   88 frames = 2.9 s) — NOT during S8c, or it covers the balls landing (QA still 2 Des 2026)
export const endcardU = (f: number) => smooth((f - ENDCARD_AT) / 15);
/** a builder walks FORWARD (+x) carrying a stone block along the piazza in S2b,
 *  f 300-415 — no treadmill, feet stepping while the body travels */
export const carryAt = (f: number, k: number): { x: number; z: number; moving: boolean } => {
  const u = smooth((f - (300 + k * 18)) / 95);
  return { x: -8 + k * 2.2 + 7 * u, z: -1 + k * 1.1, moving: u < 0.995 }; // walk south of the plinth (z=-3 would end ON its rim: QA still 2 Des 2026)
};

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night";
export type Crowd = "hook" | "setting" | "action" | "snap" | "deadpan" | "explain" | "consequence" | "callback";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 191, light: "day", crowd: "hook", tau: (t) => t },        // hook: STOP SCROLL — tower leaning extreme from below + panicked builder pointing up
  { id: 2, a: 191, b: 415, light: "day", crowd: "setting", tau: (t) => t },   // setting: the wide piazza — cathedral + tower + baptistery, builders carrying blocks
  { id: 3, a: 415, b: 807, light: "day", crowd: "action", tau: (t) => t },    // action: blocks stacked higher on the leaning side, tower grows 3->8 floors and curves
  { id: 4, a: 807, b: 1049, light: "day", crowd: "snap", tau: (t) => t },     // snap: 8 floors, the top hangs metres out past its base
  { id: 5, a: 1049, b: 1228, light: "day", crowd: "deadpan", tau: (t) => t }, // deadpan: luckily famous — unluckily, it kept leaning (lean grows inside the shot)
  { id: 6, a: 1228, b: 1686, light: "day", crowd: "explain", tau: (t) => t }, // explanation: THE CUTAWAY — foundation X-ray + the mattress analogy
  { id: 7, a: 1686, b: 2093, light: "golden", crowd: "consequence", tau: (t) => t }, // consequence: 1990 engineers + lead weights, then the cutaway — soil sucked, tower settles back
  { id: 8, a: 2093, b: TOTAL, light: "golden", crowd: "callback", tau: (t) => t }, // callback: tourists today, Galileo flashback (balls drop), back to today + END CARD
];
/** crossfades (frames) at place/time changes; longer (18 f) at the callback echo */
export const XFADE: Record<number, number> = { 2: 8, 3: 8, 4: 8, 5: 8, 6: 8, 7: 8, 8: 18 };
export const FLASH_AT = 191;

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
// S1 hook — STOP SCROLL. The tower leans EXTREME from below from frame 0, a panicked
// medieval builder in the foreground pointing up at it. S1a: low close-up looking up
// the leaning tower (the impossible tower, first second). S1b (hard cut at f=90):
// medium — the builder WHOLE beside the 3-floor tower, stone blocks piled, the
// world full but neat. No swoop, no wide.
// Camera safety (Video 17 lesson): cypress trees ring the piazza at >= 18 m from the
// tower centre; every camera here stays inside that ring, >= 5 m from every trunk.
const S1a = (f: number) => dolly([-10, 2, 30], [2, 15, -8], pushK(f, 0, 0.0008), { fov: 46 }); // hook: the tower fills the frame diagonally, sky on the left — the lean IS the shot (a camera closer than ~28 m sees only a marble wall: QA still 2 Des 2026)
const S1b = (f: number) => dolly([-8, 2, 3], [0, 1.5, 0.3], pushK(f, 90, 0.0012), { fov: 46 }); // medium: stacking crew centred (~26% height) south of the plinth, tower columns + doorway behind them
// S2 setting: the wide piazza (cathedral left, tower centre, baptistery right), then
// the builders carrying stone blocks FORWARD along the piazza
const S2a = (f: number) => dolly([-20, 10, 48], [0, 18, -12], pushK(f, 191, 0.0012), { fov: 50 });
const S2b = (f: number) => dolly([-8, 2, 2], [-1, 1.2, -4], pushK(f, 300, 0.0015), { fov: 46 }); // the carry: close on the walkers as they pass (mid-stride, big, whole) — wider framings lost them off-frame right (QA still 2 Des 2026)
// S3 action: builders stacking blocks higher on the leaning side (the tower grows
// 3 -> 8 floors), then the banana-curve close-up — the tower's upper floors visibly
// bending back toward straight
const S3a = (f: number) => dolly([-10, 5, 30], [0, 12, -8], pushK(f, 415, 0.0015), { fov: 46 }); // stacking wide: tiny builders at the bottom for scale, the tower growing floor by floor (the S3a close-up saw only a blank wall: QA still 2 Des 2026)
const S3b = (f: number) => dolly([-12, 8, 32], [0, 22, -8], pushK(f, 600, 0.0018, 0.004, 30), { fov: 44 }); // banana-curve close-up — FIX 2 Des 2026: was (6,8,6) looking at (2,22,-8) only ~20 m — the tower wall filled the frame, the curve was invisible (QA t=20 s). Pulled back to ~44 m (same clear south-west area as S3a), look at the upper tower — the whole tower + the bending upper floors + sky read
// S4 snap: the wide — 8 floors, the top hanging metres out past the base; then the
// builders' shock faces, medium
const S4a = (f: number) => dolly([-22, 10, 46], [0, 19, -12], pushK(f, 807, 0.0012), { fov: 50 }); // the overhang wide
const S4b = (f: number) => dolly([-5, 2, 2], [0, 1.5, -4], pushK(f, 950, 0.0015), { fov: 46 }); // shock faces
// S5 deadpan: the tower + the admiring medieval crowd, then the lean time-lapse
// close-up — the lean visibly grows 3.5 -> 4.5 deg inside the shot
const S5a = (f: number) => dolly([-18, 9, 42], [0, 17, -12], pushK(f, 1049, 0.0012), { fov: 48 }); // admired tower + crowd
const S5b = (f: number) => dolly([-14, 9, 30], [0, 16, -8], pushK(f, 1140, 0.0015), { fov: 46 }); // lean time-lapse close-up — FIX 2 Des 2026: was (8,3,4) looking at (2,14,-8) only ~17 m — the tower wall filled the frame, the lean change was invisible (QA t=40 s). Pulled back to ~41 m (same clear south-west area as S3a), look at mid-tower — the whole tower + ground + sky read, the lean growing 3.5 -> 4.5 deg is visible
// S6 explanation — THE CUTAWAY (like the es puter bucket): the foundation in
// cross-section — wet clay layers, the south side sunk, the mini tower tipping.
// S6b: the mattress analogy — a block tower on a soft mattress, one side squashed.
const S6a = (f: number) => dolly([0, 3.5, 48], [-1.5, 3.5, 20], pushK(f, 1228, 0.0008), { fov: 42 }); // cutaway: the display fills the frame, the real tower rising behind it
const S6b = (f: number) => dolly([4, 1.8, 4], [6, 1.0, -2], pushK(f, 1450, 0.0012), { fov: 44 }); // mattress close-up
// S7 consequence: 1990 — helmeted engineers + the lead-weight stack on the high
// side, the tower at 5.5 deg; then the cutaway AGAIN — soil sucked from under the
// raised side, the mini tower settling back to 3.97 deg
const S7a = (f: number) => dolly([-10, 2.5, 4], [-2, 3, -8], pushK(f, 1686, 0.0012), { fov: 46 }); // engineers + lead weights
const S7b = (f: number) => dolly([0, 3.5, 48], [-1.5, 3.5, 20], pushK(f, 1900, 0.0008), { fov: 42 }); // cutaway: soil sucked
// S8 callback — tourists today in golden light, then the Galileo flashback (XFADE
// time jump to 1589): the balcony close-up, the two balls drop together; then the
// ground — students pointing up as the balls land side by side; then back to today
// (XFADE time jump to the present): the tower + tourists, END CARD over the last 5 s
const S8a = (f: number) => dolly([0, 2.5, 36], [0, 5, -8], pushK(f, 2093, 0.0012), { fov: 48 }); // tourists in the foreground (whole, feet in frame), the leaning tower + sky behind them
const S8b = (f: number) => dolly([4, 36.5, 4], [1, 37.5, -4], pushK(f, 2239, 0.0015), { fov: 44 }); // Galileo on the balcony
const S8c = (f: number) => dolly([10, 2.5, 2], [1, 1, -2], pushK(f, 2307, 0.0012), { fov: 46 }); // students + balls from the EAST: the south-facing doorway is edge-on (no black void), the balls land on the plinth left of the students (QA still 2 Des 2026)
const S8d = (f: number) => dolly([0, 2.5, 36], [0, 5, -8], pushK(f, 2360, 0.0012), { fov: 48 }); // back to today + END CARD

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 90, cut: true, s: S1b }, // hard cut at 3 s: leaning tower close-up -> builder medium (no swoop)
  ],
  2: [
    { f: 191, s: S2a },
    { f: 300, cut: true, s: S2b }, // hard cut: the wide is 46 m from the medium (a glide would be a swoop)
  ],
  3: [
    { f: 415, s: S3a },
    { f: 600, cut: true, s: S3b }, // hard cut: medium -> banana close-up (no swoop)
  ],
  4: [
    { f: 807, s: S4a },
    { f: 950, cut: true, s: S4b }, // hard cut: the wide is 44 m from the medium (a glide would be a swoop)
  ],
  5: [
    { f: 1049, s: S5a },
    { f: 1140, cut: true, s: S5b }, // hard cut: the wide is 46 m from the close-up (a glide would be a swoop)
  ],
  6: [
    { f: 1228, s: S6a },
    { f: 1450, cut: true, s: S6b }, // hard cut: cutaway -> mattress analogy
  ],
  7: [
    { f: 1686, s: S7a },
    { f: 1900, cut: true, s: S7b }, // hard cut: 1990 piazza -> foundation cutaway
  ],
  8: [
    { f: 2093, s: S8a },
    { f: 2239, cut: true, s: S8b }, // hard cut + costume change: today -> Galileo 1589
    { f: 2307, cut: true, s: S8c }, // hard cut: balcony -> students below, balls landing
    { f: 2360, cut: true, s: S8d }, // hard cut + costume change: 1589 -> today, END CARD
  ],
};

// impact kicks: the hook punch on "leaning" (122f), the snap on "eighth" (864f), the
// consequence on "1990," (1691f). Flip sign every frame, decay over 7 f each.
const KICKS: [number, number][] = [
  [LEANING / FPS, 0.4],
  [EIGHTH / FPS, 0.5],
  [NINETEEN_NINETY / FPS, 0.4],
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
