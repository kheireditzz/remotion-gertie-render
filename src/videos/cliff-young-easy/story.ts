// Timeline of the Cliff Young 1983 short — "A 61-Year-Old Farmer in Overalls Won
// a 544-Mile Race." (Video 37, True Toon Tales).
// Vertical 9:16, 720x1280, 30 fps, 2526 frames (84.17 s voice, words.json:
// ~/cartoon-shorts-10/cliff-young/voice/words.json, 280 words). Shots timed to the
// voice words; camera grammar from the bridge short: continuous slow push-ins
// (creeping holds), smootherstep glides 18-40 f, big reframes are cuts, impacts
// are 7-frame kicks that flip sign every frame, no hand-held float, no whip-pans.
// Every visual reaction lands 0-3 frames before its word.
//
// KUALITAS REFERENSI — VIDEO ES PUTER (Kondo, 2 Des 2026): round smooth shapes
// (sphere tree canopies, big round character heads + full round bodies, high-segment
// cylinders), characters BIG in frame (medium/close-up dominant, 60-70% frame height),
// warm soft light, harmonious palette, CLEAN cutaways (here: the FEET close-up + the
// sliding box), cameras wide -> medium -> close-up -> cutaway -> high angle -> golden
// hour. No sharp boxes, no facets.
//
// HARUS BANYAK — DIPERKETAT (Kondo, 1 Des 2026): houses, trees, clouds, fences,
// SHEEP, PEOPLE are MANY in every scene — dense but neat; people are MANY and whole;
// renders must be PERFECT (no broken/half-missing/floating shapes); flow CLEAR
// (every shot reads in 1 s, cause -> effect visible); angles CLEAR, NEAT, SMOOTH
// (subject always clear, camera smooth, holds always creeping).
//
// HARUS NYATA / SAMA PERSIS DENGAN DUNIA NYATA (Kondo, 1 Des 2026): everything
// looks like the real world and EXACTLY like it. Cliff wears BLUE DENIM OVERALLS
// and a straw hat (his real look at the start line); the pros wear bright modern
// racing singlets; the road is a long Australian country highway through farmland
// (green/gold fields, gum trees, fences, farmhouses); the "Young Shuffle" keeps his
// feet LOW and close to the ground. Characters MOVE and look good (shuffle cycle
// that TRAVELS forward along the road, never in place) and FOLLOW THE FLOW; camera
// angles are good (tracking shots follow Cliff along the road, smooth glide,
// movement looks real). RENDER MUST MATCH (result = script + shot plan, nothing
// missing/changed/appearing on its own) and ANTI-BUG (no missing elements, broken
// shapes, floating / clipping, flicker, black/white/frozen frames, out-of-sync sound).
//
// TANPA GLITCH, TANPA BUG, TANPA GETAR (Kondo, 1 Des 2026): the final render must
// have NO glitch, bug, flicker or shake — smooth camera, stable characters, no
// black/white/frozen frames, no blinking/appearing-disappearing elements.
//
// WORLD LAYOUT (metres, y=0 ground, the road runs along x at z=0):
// - The ROAD: asphalt x -140..+140, z -3.5..+3.5, white dashed centre line.
// - START arch at x=-70; FINISH arch at x=+72; NIGHT CAMP (mats) at x=20..26, z=8.
// - FARM (callback) at x=95..115, z=32..48: farmhouse, fences, MANY sheep.
// - Farmhouses line the road at z=+-25..40; gum trees at z=+-10..16 and in the
//   fields; fences along the road at z=+-7; green/gold fields both sides; hills
//   on the horizon; wide blue sky + many puff clouds; storm clouds over the farm.
// Camera lesson from Video 17 (D.B. Cooper v3): a tree trunk 1.3 m from the S1b
// camera swept a 98% dark-red void across the frame. Every camera path here keeps
// >= 5 m from every tree trunk AND >= 2 m from every house wall / arch post —
// roadside trees stand at |z| >= 10 and the cameras stay within |z| <= 13 with
// the look-ray checked against every trunk. Verified by
// ~/cartoon-shorts-10/cliff-young/check-clearance.py.
//
// RIG CHECK (every script action: BISA, or "Stage it as" — skill 3d-video-studio):
// - "shuffled past the world's best runners" -> the hook: CLOSE-UP of Cliff
//   shuffling in the rain at night, overtaking two pro runners who stare — BISA
//   (shuffle cycle + forward travel along the road; pros stand/slow beside him).
// - "arrived in overalls and work boots" -> Cliff at the start line in overalls +
//   straw hat, pros in bright racing gear beside him — BISA (outfit variants).
// - "the professionals flew ahead" -> pros sprint forward with long strides while
//   Cliff shuffles slowly behind — BISA (march/run cycle + forward travel, different speeds).
// - "the others stopped to sleep" -> night camp: runners LYING on mats beside the
//   road, asleep — BISA (FALL mode on mats).
// - "woke by mistake at two in the morning... shuffled straight past them" ->
//   Cliff sits up on his mat, stands, shuffles past the sleeping runners in the
//   dark — BISA (sit -> stand -> march forward; sleepers stay in FALL mode).
// - "Australia was cheering" -> crowds lining the road, waving, cheering — BISA
//   (crowd billboards, arms up).
// - "sliding a heavy box instead of lifting it" -> THE CUTAWAY (S6a): close-up of
//   Cliff's feet shuffling low + a wooden box SLIDING across the ground beside the
//   road — BISA (feet close-up card + box prop sliding on the ground).
// - "crossed the line in Melbourne" -> finish arch, Cliff shuffles through it,
//   crowd cheering — BISA (arch prop + crowd + march forward through the line).
// - "gave most of it away" -> Cliff hands banknotes to the other runners, they
//   smile — BISA (cash stack prop in hand, hands-up gesture).
// - "chased sheep before a storm" -> golden callback: Cliff shuffling across his
//   farm with sheep ahead of him, storm clouds behind — BISA (sheep = small white
//   round props; farm + clouds).
//
// REAL-LIFE CHECK + TABEL KONTINUITAS (every change happens ON SCREEN in the named setup):
// - the overalls: on Cliff from frame 0 to the finish (he wears them the whole race);
//   the work boots at the start line only (he runs in gifted runners after the gun —
//   one boot left by the roadside at the start in S3, a small gag).
// - the runners: lined up at the start (S2) -> sprint ahead (S3a) -> asleep on mats
//   (S3b/S4a) -> passed by Cliff (S4a) -> behind him at the finish (S7) -> receiving
//   money from Cliff (S8a).
// - the money: does not exist until S7 (he never knew there was a prize) -> handed
//   out in S8a (cash stack prop appears only in S8a).
// - Cliff: overtaking at night (S1 hook) -> start line (S2) -> shuffling at the back
//   (S3a) -> approaching the camp (S3b) -> 2 a.m. overtake (S4a) -> leading the road
//   (S4b/S5/S6) -> finish line (S7) -> giving money away (S8a) -> farm with sheep (S8b).
// - story object vs gag prop: THE SHUFFLE is the STORY OBJECT (drives every beat:
//   the slow start -> the night overtake -> the energy explanation -> the win).
//   The road is the STAGE; the box is a GAG PROP that lives only in the S6 cutaway.
export const FPS = 30;
export const TOTAL = 2526;
export const D0 = 0; // ground level (m)
export const START_X = -70; // the start arch (Sydney end of the road)
export const FINISH_X = 72; // the finish arch (Melbourne end of the road)
export const CAMP_X = 20; // the night camp (mats beside the road)
export const CAMP_Z = 8;
export const FARM: V3 = [100, 0, 38]; // the farm callback area centre
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- story beats (frames at 30 fps, from words.json) ----------------
export const STOPPED = 104;      // "stopped." 3.48 s — hook punch word (Cliff already overtaking)
export const WIN = 341;          // "win." 11.38 s — "he couldn't win"
export const IN = 370;           // "In" 12.32 s — start of the setting
export const MAY = 374;          // "May" 12.46 s
export const MELBOURNE = 440;    // "Melbourne" 14.68 s
export const PROFESSIONALS = 639; // "professionals." 21.3 s
export const WORKBOOTS = 707;    // "work boots" 23.58 s
export const RAN = 790;          // "ran." 26.32 s — end of the setting
export const WHEN = 814;         // "When" 27.14 s — start of the action
export const GUN = 823;          // "gun" 27.42 s — the gun fires
export const AHEAD = 867;        // "ahead." 28.9 s — the pros fly ahead
export const SHUFFLED = 904;     // "shuffled" 30.14 s — Cliff shuffles at the back
export const NIGHTFALL = 1004;   // "nightfall" 33.46 s — the camp shot
export const SLEEP = 1105;       // "sleep" 36.82 s — the others stop to sleep
export const BUT = 1147;         // "But" 38.24 s — start of the snap (2 a.m.)
export const WOKE = 1157;        // "woke" 38.58 s — Cliff wakes by mistake
export const MORNING = 1193;     // "morning." 39.78 s
export const SHUFFLED2 = 1255;   // "shuffled" 41.82 s — past the sleepers
export const SLEPT = 1306;       // "slept." 43.54 s
export const STOPPED2 = 1341;    // "stopped" 44.7 s — he never stopped again
export const FRONT = 1461;       // "front." 48.7 s — end of the snap
export const LUCKILY = 1486;     // "Luckily," 49.54 s — start of the deadpan
export const SLEEP2 = 1546;      // "sleep." 51.52 s
export const UNLUCKILY = 1576;   // "Unluckily," 52.52 s — the feet close-up
export const NIGHT = 1681;       // "night." 56.04 s — end of the deadpan
export const SO = 1701;          // "So" 56.7 s — start of the explanation
export const SHUFFLE = 1780;     // "shuffle" 59.34 s — the box starts sliding
export const BOX = 1882;         // "box" 62.74 s
export const NOTHING = 1957;     // "nothing." 65.22 s — end of the explanation
export const AFTER = 1982;       // "After" 66.06 s — start of the consequence
export const MELBOURNE2 = 2077;  // "Melbourne" 69.24 s
export const TEN = 2098;         // "10" 69.94 s — ten hours ahead
export const RECORD = 2191;      // "record." 73.04 s
export const PRIZE = 2242;       // "prize." 74.74 s — end of the consequence
export const WHEN2 = 2267;       // "When" 75.58 s — start of the callback
export const MONEY = 2287;       // "money," 76.22 s
export const AWAY = 2320;        // "away" 77.32 s — he gave it away
export const SHEEP = 2386;       // "sheep" 79.52 s
export const STORM = 2450;       // "storm" 81.68 s
export const LONG = 2497;        // "long." 83.22 s — the last word (ends 83.58 s)

// ---------------- beat boundaries (frames) ----------------
// Hook 0-370 | Setting 370-823 | Action 823-1147 | Snap 1147-1486 |
// Deadpan 1486-1701 | Explanation 1701-1982 | Consequence 1982-2267 | Callback 2267-2526
// END CARD: f2376-2526 (the last 5 s, Subscribe + Like + Share over the farm callback)

/** the end card fades in over the last 5 s (f2376-2526), no new voice */
export const ENDCARD_AT = 2376;

// ---------------- Cliff's position along the road ----------------
/** Cliff's x on the road. He SHUFFLES FORWARD everywhere (never in place):
 *  hook -10 -> +1 (overtaking), start line -70, back of the pack -70 -> -66,
 *  approaching the camp +14 -> +17, the 2 a.m. overtake +20 -> +28, leading
 *  +40 -> +42, +50 -> +52, the cutaway +55 -> +57, the finish +68 -> +73,
 *  the money handover at +72.5, the farm +98 -> +101. */
export const cliffX = (f: number): number => {
  if (f < IN) return -10 + 0.03 * f;
  if (f < WHEN) return START_X;
  if (f < NIGHTFALL) return -70 + 0.022 * (f - WHEN);
  if (f < BUT) return 14 + 0.02 * (f - NIGHTFALL);
  if (f < SLEPT) return 20 + 8 * smooth((f - MORNING) / (SLEPT - MORNING));
  if (f < LUCKILY) return 40 + 0.01 * (f - SLEPT);
  if (f < SO) return 50 + 0.01 * (f - LUCKILY);
  if (f < AFTER) return 55 + 0.008 * (f - SO);
  if (f < WHEN2) return 68 + 5 * smooth((f - MELBOURNE2) / (RECORD - MELBOURNE2));
  if (f < SHEEP) return 72.5;
  return 98 + 0.02 * (f - SHEEP);
};
/** Cliff's z on the road: 0 everywhere, except the 2 a.m. camp window — he starts
 *  on his mat at z=8 (f < MORNING), walks to the road (z 8 -> 0 over f1193-1253)
 *  — and the farm callback (z=36, across his fields). */
export const cliffZ = (f: number): number => {
  if (f >= SHEEP) return 36;
  if (f >= MORNING && f < 1255) return 8 * (1 - smooth((f - MORNING) / 60));
  if (f >= BUT && f < MORNING) return 8;
  return 0;
};
/** Cliff is shuffling (travelling) in every shot except the start line (S2),
 *  the money handover (S8a) and the moments he sits/stands at the camp. */
export const cliffMoving = (f: number): boolean => {
  if (f < IN) return true;
  if (f < WHEN) return false;
  if (f < BUT) return true;
  if (f < MORNING) return false; // still on his mat / sitting up
  if (f < SHEEP) return true;
  if (f < 2387) return false; // handing out the money
  return true; // shuffling across the farm
};
/** the lead pro's x in the S3a sprint (the camera tracks him) */
export const proLeadX = (f: number): number => -70 + 0.14 * Math.max(0, f - GUN);
/** one pro's sprint x (lane offset by index) */
export const proSprintX = (f: number, i: number): number => -70 + (0.12 + 0.008 * i) * Math.max(0, f - GUN);
/** the sliding box in the S6a cutaway: stays just ahead of Cliff's feet and
 *  slides +1.5 m relative to him once "shuffle" is spoken (the energy analogy) */
export const boxX = (f: number): number => cliffX(f) + 1.2 + 1.5 * smooth((f - SHUFFLE) / 100);
/** the end card overlay: 0 before f2376, ramps in over 15 f */
export const endcardU = (f: number) => smooth((f - ENDCARD_AT) / 15);

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night";
export type Crowd = "hook" | "setting" | "action" | "snap" | "deadpan" | "explain" | "consequence" | "callback";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 370, light: "night", crowd: "hook", tau: (t) => t },        // hook: STOP SCROLL — Cliff shuffles past the pros in the rain at night
  { id: 2, a: 370, b: 823, light: "day", crowd: "setting", tau: (t) => t },     // setting: the start line — overalls vs racing gear
  { id: 3, a: 823, b: 1147, light: "day", crowd: "action", tau: (t) => t },     // action: the gun — pros fly ahead; nightfall — the camp sleeps (light flips to night at 1004)
  { id: 4, a: 1147, b: 1486, light: "night", crowd: "snap", tau: (t) => t },    // snap: 2 a.m. — Cliff wakes and shuffles past the sleepers; then day — leading the road
  { id: 5, a: 1486, b: 1701, light: "day", crowd: "deadpan", tau: (t) => t },    // deadpan: Cliff shuffles on — then the feet close-up
  { id: 6, a: 1701, b: 1982, light: "day", crowd: "explain", tau: (t) => t },    // explanation: THE CUTAWAY — feet shuffling low + the sliding box
  { id: 7, a: 1982, b: 2267, light: "day", crowd: "consequence", tau: (t) => t }, // consequence: the finish line — Cliff crosses it
  { id: 8, a: 2267, b: TOTAL, light: "golden", crowd: "callback", tau: (t) => t }, // callback: the money handover, then the farm with sheep + END CARD
];
/** crossfades (frames) at place/time changes; longer (18 f) at the callback echo */
export const XFADE: Record<number, number> = { 2: 8, 3: 8, 4: 8, 5: 8, 6: 8, 7: 8, 8: 18 };
export const FLASH_AT = 370;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
/** the effective light at frame f: shot 3 flips day -> night at the nightfall cut
 *  (1004f) and shot 4 flips night -> day at the morning cut (1306f); the light
 *  never changes inside a sub-shot, only on a hard cut. */
export const lightAt = (id: number, f: number): Light => {
  if (id === 3) return f < NIGHTFALL ? "day" : "night";
  if (id === 4) return f < SLEPT ? "night" : "day";
  return SHOTS[id - 1].light;
};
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
// S1 hook — STOP SCROLL (night, rain). Cliff is ALREADY overtaking from frame 0.
// S1a: tight close-up on Cliff shuffling past a pro, side-on from the road edge.
// S1b (hard cut at f=60): the pro's shocked face.
// S1c (hard cut at f=150): the wide — the night road, Cliff ahead, crowds at the edges.
const S1a = (f: number) => { const cx = cliffX(f); return dolly([cx + 1.2, 1.7, 3.2], [cx, 1.25, 0], pushK(f, 0, 0.0008), { fov: 46 }); };
const S1b = (f: number) => dolly([-4.5, 1.7, 3.0], [-6.5, 1.35, 0.8], pushK(f, 60, 0.0012), { fov: 44 });
const S1c = (f: number) => { const cx = cliffX(f); return dolly([cx - 7, 6, 11], [cx + 1, 1.2, 0], pushK(f, 150, 0.001), { fov: 52 }); };
// S2 setting: the start line wide (S2a), then Cliff at the line with the pros (S2b).
const S2a = (f: number) => dolly([-84, 2.6, 10.5], [-70, 2.2, 0], pushK(f, 370, 0.0012), { fov: 52 });
const S2b = (f: number) => dolly([-66, 1.9, 4.5], [-70, 1.3, 0], pushK(f, 589, 0.0015), { fov: 44 });
// S3 action: the gun — the camera looks back along the road tracking the lead pro
// as the pack sprints past (S3a); then the night camp — runners asleep on mats (S3b).
const S3a = (f: number) => dolly([-56, 2.2, 6], [proLeadX(f), 1.3, 0], pushK(f, 823, 0.0012), { fov: 46 });
const S3b = (f: number) => dolly([14, 2.4, 13], [21, 0.8, 8], pushK(f, 1004, 0.0012), { fov: 46 });
// S4 snap: 2 a.m. — the camp (S4a1), then the camera glides to the road and tracks
// Cliff shuffling past the sleepers (S4a2); day — Cliff leading, crowd cheering (S4b);
// close-up: Cliff grinning as he shuffles (S4c).
const S4a1 = (f: number) => dolly([15, 2.0, 12.5], [21, 1.0, 8], pushK(f, 1147, 0.0012), { fov: 46 });
const S4a2 = (f: number) => { const cx = cliffX(f); return dolly([cx - 2, 1.8, 4.5], [cx, 1.2, 0], pushK(f, 1255, 0.0012), { fov: 46 }); };
const S4b = (f: number) => { const cx = cliffX(f); return dolly([cx - 5, 2.2, 6], [cx, 1.3, 0], pushK(f, 1306, 0.0012), { fov: 46 }); };
const S4c = (f: number) => { const cx = cliffX(f); return dolly([cx - 3, 1.7, 3.4], [cx, 1.3, 0], pushK(f, 1461, 0.0015), { fov: 44 }); };
// S5 deadpan: Cliff shuffling along the dawn road (S5a); then the FEET close-up (S5b).
const S5a = (f: number) => { const cx = cliffX(f); return dolly([cx - 4, 1.9, 4.5], [cx, 1.3, 0], pushK(f, 1486, 0.0012), { fov: 46 }); };
const S5b = (f: number) => { const cx = cliffX(f); return dolly([cx - 2.5, 0.7, 2.6], [cx, 0.35, 0], pushK(f, 1576, 0.0015), { fov: 44 }); };
// S6 explanation — THE CUTAWAY: feet shuffling low + the box sliding across the
// ground (S6a); then the medium shot of Cliff shuffling (S6b).
const S6a = (f: number) => { const cx = cliffX(f); return dolly([cx - 3.2, 1.1, 3.2], [cx + 0.6, 0.3, 0.4], pushK(f, 1701, 0.0012), { fov: 52 }); };
const S6b = (f: number) => { const cx = cliffX(f); return dolly([cx - 5, 1.9, 4.5], [cx, 1.25, 0], pushK(f, 1882, 0.001), { fov: 46 }); };
// S7 consequence: the finish line wide (S7a), then Cliff crossing it close (S7b).
const S7a = (f: number) => { const cx = cliffX(f); return dolly([cx - 6, 3.2, 10.5], [cx + 1, 1.4, 0], pushK(f, 1982, 0.0012), { fov: 52 }); };
const S7b = (f: number) => dolly([67, 1.9, 4.2], [72, 1.3, 0], pushK(f, 2191, 0.0015), { fov: 44 });
// S8 callback (golden): the money handover at the finish (S8a); then the farm —
// Cliff shuffling across his fields with the sheep ahead, storm clouds behind (S8b).
const S8a = (f: number) => dolly([68, 1.9, 4.5], [72, 1.3, 0.5], pushK(f, 2267, 0.0012), { fov: 46 });
const S8b = (f: number) => { const cx = cliffX(f); return dolly([cx - 5, 2.4, 44.5], [cx, 1.3, 36], pushK(f, 2387, 0.0012), { fov: 46 }); };

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 60, cut: true, s: S1b }, // hard cut at 2 s: Cliff overtaking -> the pro's shocked face
    { f: 150, cut: true, s: S1c }, // hard cut at 5 s: the face -> the wide night road
  ],
  2: [
    { f: 370, s: S2a },
    { f: 589, dur: 30, s: S2b },
  ],
  3: [
    { f: 823, s: S3a },
    { f: 1004, cut: true, s: S3b }, // hard cut at 33.5 s: the sprint (day) -> the night camp
  ],
  4: [
    { f: 1147, s: S4a1 },
    { f: 1255, dur: 30, s: S4a2 }, // the camera glides to the road and tracks Cliff past the sleepers
    { f: 1306, cut: true, s: S4b }, // hard cut: night overtake -> day, Cliff leading
    { f: 1461, cut: true, s: S4c }, // hard cut: the leading wide -> Cliff's grin close-up
  ],
  5: [
    { f: 1486, s: S5a },
    { f: 1576, cut: true, s: S5b }, // hard cut at "Unluckily": the feet close-up
  ],
  6: [
    { f: 1701, s: S6a },
    { f: 1882, dur: 30, s: S6b },
  ],
  7: [
    { f: 1982, s: S7a },
    { f: 2191, dur: 28, s: S7b },
  ],
  8: [
    { f: 2267, s: S8a },
    { f: 2387, dur: 28, s: S8b },
  ],
};

// impact kicks: the hook punch on "stopped" (104f), the 2 a.m. wake on "woke"
// (1157f), the callback punch on "long" (2497f). Flip sign every frame, decay over 7 f.
const KICKS: [number, number][] = [
  [STOPPED / FPS, 0.4],
  [WOKE / FPS, 0.4],
  [LONG / FPS, 0.4],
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
