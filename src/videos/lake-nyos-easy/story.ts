// Timeline of the Lake Nyos 1986 short — "The Lake That Killed 1,746 People in
// Their Sleep." (Video 30, True Toon Tales).
// Vertical 9:16, 720x1280, 30 fps, 2472 frames (82.37 s voice, words.json:
// ~/cartoon-shorts-10/lake-nyos/voice/words.json, 287 words). Shots timed to the
// voice words; camera grammar from the bridge short: continuous slow push-ins
// (creeping holds), smootherstep glides 18-40 f, big reframes are cuts, impacts
// are 7-frame kicks that flip sign every frame, no hand-held float, no whip-pans.
// Every visual reaction lands 0-3 f before its word.
//
// KUALITAS REFERENSI — VIDEO ES PUTER (Kondo, 2 Des 2026): this video must look as
// good as the reference es puter video: round smooth shapes (sphere tree canopies,
// big round character heads + full round bodies, high-segment cylinders), characters
// BIG in frame (medium/close-up dominant, 60-70% frame height), warm soft light,
// harmonious palette, CLEAN cutaways (here: the GIANT SODA BOTTLE, round and
// real-looking), cameras wide -> medium -> close-up -> cutaway -> high angle ->
// golden hour. No sharp boxes, no facets.
//
// HARUS BANYAK — DIPERKETAT (Kondo, 1 Des 2026): huts, grass, trees, rocks, clouds,
// villagers and scientists are MANY in every scene — dense but neat; people are
// MANY and whole; renders must be PERFECT (no broken/half-missing/floating shapes);
// flow CLEAR (every shot reads in 1 s, cause -> effect visible); angles CLEAR,
// NEAT, SMOOTH (subject always clear, camera smooth, holds always creeping).
//
// HARUS NYATA / SAMA PERSIS DENGAN DUNIA NYATA (Kondo, 1 Des 2026): everything
// looks like the real world and EXACTLY like it (shape, colour, size, proportion,
// movement — recognisable in 1 s, nothing "roughly"). The CO2 gas MUST be visible
// (a pale mist rolling downhill) even though the real gas is invisible — otherwise
// the viewer cannot understand the story; the lake turns BLUE -> RED on screen
// after the eruption (the iron from the bottom rose); gas flows DOWNHILL because
// it is heavier than air; the soda-bottle cutaway is exactly like a shaken bottle
// exploding when you open it. Characters MOVE and look good (walk cycle, pointing,
// matching expressions) and FOLLOW THE FLOW; camera angles are good (subject clear,
// tracking shots follow the action, smooth glide, movement looks real). RENDER MUST
// MATCH (result = script + shot plan, nothing missing/changed/appearing on its own)
// and ANTI-BUG (no missing elements, broken shapes, floating / clipping, flicker,
// black/white/frozen frames, out-of-sync sound).
//
// TANPA GLITCH, TANPA BUG, TANPA GETAR (Kondo, 1 Des 2026): the final render must
// have NO glitch, bug, flicker or shake — smooth camera, stable characters, no
// black/white/frozen frames, no blinking/appearing-disappearing elements.
//
// WORLD LAYOUT (metres, y=0 ground, front faces +z):
// - Lake Nyos at the origin: a volcanic crater lake, water disc radius 14 m centred
//   at (0,0,-8), ringed by green crater hills; the lake is BLUE, turns RED after the
//   burst (S4), and is blue again in S7 (safe, degassed).
// - Nyos village at (28,0,8): MANY round huts with domed thatch roofs, around the
//   village green; a second smaller village at (-30,0,4).
// - The giant soda bottle cutaway (S6 only) stands on a grassy hill at (-14,0,14).
// - The degassing raft (S7 only) floats at the lake centre (0,0,-8): a wooden raft
//   with 3 vertical pipes, bubbles rising from the pipes.
// - Green tropical Cameroon hills everywhere: green grass (thin blades, NEVER green
//   cones), round-canopy tropical trees, many round boulders, green hills on the
//   horizon, a wide blue sky + many puff clouds.
// Camera lesson from Video 17 (D.B. Cooper v3): a tree trunk 1.3 m from the S1b
// camera swept a 98% dark-red void across the frame. Every camera path here keeps
// >= 5 m from every tree trunk — trees stand far from all camera paths. Verified by
// ~/cartoon-shorts-10/lake-nyos/check-clearance.py.
//
// RIG CHECK (every script action: BISA, or "Stage it as" — skill 3d-video-studio):
// - "a quiet lake killed 1,746 people while they slept" -> the hook: CLOSE-UP of the
//   lake surface BUBBLING from frame 0, then a shocked villager's face, then the
//   night wide of the lake + village with pale gas creeping — BISA (bubbles are 3D
//   spheres on the water; the gas is a pale translucent mist; the face is a flat
//   2D card with the "shock" expression).
// - "gas had seeped into the lake, like fizz in a shaken bottle of soda" -> the lake
//   wide in daylight, bubbles rising in the deep water, a villager WALKS FORWARD
//   along the shore — BISA (walk cycle + forward position change, no treadmill).
// - "something disturbed the water — maybe a landslide, maybe a small earthquake.
//   The pressure broke. The lake exploded upward" -> the village at night, a shake
//   kick at "earthquake", then the FOUNTAIN: a jet of water hundreds of metres high
//   rising from the lake ON SCREEN at "exploded" (800f) — BISA (a white-blue cone +
//   spray spheres, height animated over 40 f).
// - "The gas was invisible, and heavier than air. It rolled down the hills at 45
//   miles an hour, pouring into the valleys and the sleeping villages" -> the high
//   angle: the pale mist flowing DOWNHILL into the valley ON SCREEN, then the
//   village street with the mist at ankle height and villagers lying where they
//   fell — BISA (the mist is a group of flattened translucent spheres sliding
//   downhill; the fallen villagers use the "fall" card mode).
// - "Luckily, scientists arrived within days and found the killer. Unluckily, the
//   lake was still full of gas" -> 4 scientists in white coats MARCH FORWARD into
//   the village, then the close-up: the lead scientist stares at the RED lake,
//   stern — BISA (march mode + forward travel; the red lake is the water disc with
//   its colour lerped red).
// - "Deep water holds gas the way a sealed soda bottle holds its fizz... pop the
//   cap, and all that gas rushes out at once" -> THE CUTAWAY (S6): the GIANT SODA
//   BOTTLE on the hill — the cap POPS OFF at "pop" (1723f) and white fizz explodes
//   out — BISA (cutaway group on the hill; the cap is a 3D cylinder that flies up
//   over 12 f; the fizz is white foam spheres bursting out).
// - "Engineers sank pipes to the bottom of the lake. The pipes let the gas bubble
//   out slowly" -> the degassing raft: a wooden raft with 3 pipes on the lake,
//   bubbles rising slowly from the pipes, engineers on the raft — BISA (all 3D
//   props; bubbles are small spheres rising in a loop).
// - "the most dangerous thing about Lake Nyos was never what you could see" ->
//   callback echo of the hook in golden light: the calm blue lake, villagers on
//   the shore, then the END CARD (Subscribe / Like / Share) over the last 5 s —
//   BISA (HTML overlay in LakeNyosEasy.tsx, no new voice).
//
// REAL-LIFE CHECK + TABEL KONTINUITAS (every change happens ON SCREEN in the named setup):
// - the lake water: BLUE (S1, S2) -> bubbles + fountain (S3) -> RED (S4, S5, the
//   iron rose from the bottom — the colour changes ON SCREEN as the fountain falls)
//   -> BLUE again (S7, S8 — degassed and safe today).
// - the gas cloud: nothing (S1, S2) -> bursts out of the lake at "burst" (926f, S3b)
//   -> rolls downhill into the valley (S4a) -> fills the village street (S4b) ->
//   gone after the scientists arrive (S5+, the mist is gone — the danger is now
//   only the gas still dissolved in the lake).
// - the villagers: on the shore in daylight (S2) -> waking in the village at night
//   (S3a) -> lying where they fell in the mist (S4b) -> the survivors + scientists
//   in the village (S5) -> on the shore in golden light (S8).
// - the soda bottle: exists ONLY in the S6 cutaway (like the es puter bucket).
// - the degassing raft: exists ONLY in S7 (built after the disaster, not before).
// - story object vs gag prop: the LAKE is the STORY OBJECT (it drives every beat:
//   bubbling -> exploding -> red -> degassed); the giant soda bottle is the
//   EXPLANATION PROP (it only illustrates the mechanism in S6); the raft + pipes
//   are the FIX (they only appear in the consequence).
export const FPS = 30;
export const TOTAL = 2472;
export const D0 = 0; // ground (m)
export const LAKE: V3 = [0, 0, -8]; // crater lake centre (water radius 14 m)
export const VILLAGE: V3 = [28, 0, 8]; // Nyos village centre
export const VILLAGE2: V3 = [-30, 0, 4]; // second village (Cha)
export const SODA_HILL: V3 = [-14, 0, 14]; // the giant soda bottle cutaway (S6 only)
export const RAFT: V3 = [0, 0, -8]; // the degassing raft on the lake (S7 only)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- story beats (frames at 30 fps, from words.json) ----------------
export const KILLED = 104;       // "killed" 3.47 s — hook punch word (bubbles already rising)
export const SLEPT = 168;        // "slept," 5.6 s
export const WARNING = 244;      // "warning" 8.13 s
export const ALL = 256;          // "all." 8.53 s — end of the hook
export const LAKE_W = 281;       // "Lake" 9.37 s — start of the setting
export const CRATER = 310;       // "crater" 10.33 s
export const VOLCANO = 327;      // "volcano" 10.9 s
export const SEEPED = 448;       // "seeped" 14.93 s — gas seeping into the lake
export const FIZZ = 542;         // "fizz" 18.07 s
export const SODA = 591;         // "soda." 19.7 s — end of the setting
export const THAT = 614;         // "That" 20.47 s — start of the action
export const LANDSLIDE = 689;    // "landslide," 22.97 s
export const EARTHQUAKE = 727;   // "earthquake." 24.23 s
export const PRESSURE = 759;     // "pressure" 25.3 s
export const BROKE = 766;        // "broke." 25.53 s
export const EXPLODED = 800;     // "exploded" 26.67 s — the fountain erupts ON SCREEN
export const FOUNTAIN = 832;     // "fountain" 27.73 s
export const CLOUD = 899;        // "cloud" 29.97 s
export const CARBON = 909;       // "carbon" 30.3 s
export const BURST = 926;        // "burst" 30.87 s — the gas bursts out ON SCREEN
export const OUT = 936;          // "out." 31.2 s — end of the action
export const GAS = 964;          // "gas" 32.13 s — start of the snap
export const INVISIBLE = 974;    // "invisible" 32.47 s
export const HEAVIER = 998;      // "heavier" 33.27 s
export const ROLLED = 1039;      // "rolled" 34.63 s — the mist rolls downhill
export const MILES45 = 1063;     // "45" 35.43 s
export const POURING = 1105;     // "pouring" 36.83 s
export const VILLAGES = 1139;    // "villages." 37.97 s
export const DIED = 1181;        // "died" 39.37 s
export const LAY = 1196;         // "lay." 39.87 s
export const NOSTRUGGLE = 1222;  // "No" 40.73 s — "No struggle."
export const NOSOUND = 1251;     // "no" 41.7 s — "No sound."
export const LUCKILY = 1287;     // "Luckily," 42.9 s — start of the deadpan
export const SCIENTISTS = 1308;  // "scientists" 43.6 s
export const KILLER = 1355;      // "killer." 45.17 s
export const UNLUCKILY = 1384;   // "Unluckily," 46.13 s — the scientist stares at the red lake
export const STILL = 1420;       // "still" 47.33 s
export const AGAIN = 1474;       // "again." 49.13 s — end of the deadpan
export const HERE = 1502;        // "Here" 50.07 s — start of the explanation
export const DEEP = 1547;        // "Deep" 51.57 s
export const SEALED = 1585;      // "sealed" 52.83 s
export const DEEPER = 1648;      // "deeper" 54.93 s
export const POP = 1723;         // "pop" 57.43 s — the soda cap POPS OFF on screen
export const RUSHES = 1766;      // "rushes" 58.87 s
export const EXPLODING = 1838;   // "exploding" 61.27 s
export const OPENIT = 1860;      // "open" 62.0 s — end of the explanation
export const TODAY = 1889;       // "Today," 62.97 s — start of the consequence
export const SAFE = 1907;        // "safe," 63.57 s
export const ENGINEERS = 1977;   // "Engineers" 65.9 s
export const PIPES = 1996;       // "pipes" 66.53 s
export const BUBBLE = 2068;      // "bubble" 68.93 s
export const SLOWLY = 2080;      // "slowly," 69.33 s
export const OPEN = 2162;        // "open." 72.07 s — end of the consequence
export const SO = 2192;          // "So" 73.07 s — start of the callback
export const REMEMBER = 2197;    // "remember," 73.23 s
export const DANGEROUS = 2225;   // "dangerous" 74.17 s
export const SEE = 2285;         // "see." 76.17 s
export const COULDNT = 2321;     // "couldn't." 77.37 s
export const WHOLE = 2342;       // "whole" 78.07 s
export const BREATH = 2382;      // "breath" 79.4 s
export const SHAKE = 2447;       // "shake." 81.57 s — the last word

// ---------------- beat boundaries (frames) ----------------
// Hook 0-281 | Setting 281-614 | Action 614-962 | Snap 962-1287 |
// Deadpan 1287-1502 | Explanation 1502-1889 | Consequence 1889-2192 | Callback 2192-2472
// END CARD: f2322-2472 (the last 5 s, Subscribe + Like + Share over the callback)

/** the end card fades in over the last 5 s (f2322-2472), no new voice */
export const ENDCARD_AT = 2322;

// ---------------- animated world state (0..1, no pop-in anywhere) ----------------
/** the fountain erupts at "exploded" (800f): rises over 40 f, stays high through the
 *  burst, falls back by f1100 */
export const fountainU = (f: number) => smooth((f - EXPLODED) / 40) * (1 - smooth((f - 1000) / 100));
/** the gas bursts out at "burst" (926f) and rolls downhill into the village by ~1150f */
export const gasU = (f: number) => smooth((f - BURST) / 180);
/** the lake turns RED after the burst (iron from the bottom rose): red by ~1060f,
 *  stays red through S5, fades back to BLUE in S7 (degassed, safe today) */
export const redU = (f: number) => smooth((f - 940) / 120) * (1 - smooth((f - ENGINEERS) / 150));
/** the soda cap pops off at "pop" (1723f), flying up over 12 f */
export const capU = (f: number) => smooth((f - POP) / 12);
/** the fizz explodes out of the bottle right after the cap pops */
export const fizzU = (f: number) => smooth((f - POP) / 20) * (1 - smooth((f - (POP + 90)) / 60));
/** a villager walks FORWARD along the lake shore in S2b (448-614): from the west
 *  shore toward the lake edge — he really travels, never walks in place */
export const villagerWalk = (f: number): { x: number; z: number; moving: boolean } => {
  const u = smooth((f - 448) / 140);
  return { x: -8 + 6 * u, z: 4 - 2.5 * u, moving: u > 0.005 && u < 0.995 };
};
/** the scientists march FORWARD into the village in S5a (1287-1384) */
export const scientistWalk = (f: number, k: number): { x: number; z: number; moving: boolean } => {
  const u = smooth((f - (LUCKILY + k * 10)) / 110);
  return { x: 20 + k * 1.6 + 6 * u, z: 13 - k * 0.8 - 4 * u, moving: u > 0.005 && u < 0.995 };
};
/** the end card overlay: 0 before f2322, ramps in over 15 f */
export const endcardU = (f: number) => smooth((f - ENDCARD_AT) / 15);

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night";
export type Crowd = "hook" | "setting" | "action" | "snap" | "deadpan" | "explain" | "consequence" | "callback";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 281, light: "night", crowd: "hook", tau: (t) => t },        // hook: STOP SCROLL — bubbling lake, shocked face, night wide + gas
  { id: 2, a: 281, b: 614, light: "day", crowd: "setting", tau: (t) => t },     // setting: the crater lake wide, villager walks the shore
  { id: 3, a: 614, b: 962, light: "night", crowd: "action", tau: (t) => t },    // action: village wakes, the lake EXPLODES upward
  { id: 4, a: 962, b: 1287, light: "night", crowd: "snap", tau: (t) => t },     // snap: the gas rolls downhill into the sleeping villages
  { id: 5, a: 1287, b: 1502, light: "day", crowd: "deadpan", tau: (t) => t },   // deadpan: scientists arrive — unluckily, the lake is still full of gas
  { id: 6, a: 1502, b: 1889, light: "day", crowd: "explain", tau: (t) => t },   // explanation: THE CUTAWAY — the giant soda bottle, cap pops
  { id: 7, a: 1889, b: 2192, light: "day", crowd: "consequence", tau: (t) => t }, // consequence: the degassing raft + bubbles, lake blue again
  { id: 8, a: 2192, b: TOTAL, light: "golden", crowd: "callback", tau: (t) => t }, // callback: echo of the hook + END CARD
];
/** crossfades (frames) at place/time changes; longer (18 f) at the callback echo */
export const XFADE: Record<number, number> = { 2: 8, 3: 8, 4: 8, 5: 8, 6: 8, 7: 8, 8: 18 };
export const FLASH_AT = 281;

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
// S1 hook — STOP SCROLL. The lake is ALREADY bubbling from frame 0 (night).
// S1a: tight close-up on the bubbling lake surface. S1b (hard cut at f=60): a
// shocked villager's face, pale gas creeping behind her. S1c (hard cut at f=150):
// the night wide — lake + village + gas creeping down the hill. No calm lake wide.
const S1a = (f: number) => dolly([4, 3.2, 6], [0, 0.4, -8], pushK(f, 0, 0.0008), { fov: 46 }); // bubbling lake: the whole blue disc + crater rim + shore (FIX: was a tight water-only void)
const S1b = (f: number) => dolly([26, 1.7, 10.5], [26, 1.3, 6], pushK(f, 60, 0.0012), { fov: 44 }); // shocked villager close-up (gas mist behind her)
const S1c = (f: number) => dolly([-16, 9, 16], [8, 1, -4], pushK(f, 150, 0.001), { fov: 52 }); // night wide: lake + village + creeping gas
// S2 setting: the crater lake wide in daylight (blue water, green hills, huts),
// then a villager WALKS FORWARD along the shore at "seeped" (448f)
const S2a = (f: number) => dolly([-15, 8, 14], [0, 0.5, -8], pushK(f, 281, 0.0012), { fov: 52 });
const S2b = (f: number) => { const w = villagerWalk(f); return dolly([w.x - 2.4, 2.0, w.z + 4.5], [w.x, 1.1, w.z], pushK(f, 448, 0.0015), { fov: 46 }); }; // TRACKS the villager as he walks forward
// S3 action: the village at night — villagers waking, confused — then the lake
// EXPLODES upward ON SCREEN at "exploded" (800f): the fountain, hundreds of metres
const S3a = (f: number) => dolly([24, 2.2, 13], [28, 1.1, 7], pushK(f, 614, 0.0015), { fov: 46 }); // village night medium
const S3b = (f: number) => dolly([-24, 7, 22], [0, 7, -8], pushK(f, 790, 0.0012), { fov: 55 }); // the fountain erupts (FIX2: jet shortened to 14 m + camera pulled back to (-24,7,22) so the whole jet + spray crown fits with headroom)
// S4 snap: the gas rolls downhill — high angle over the valley, the pale mist
// flowing down — then the village street, the mist at ankle height, villagers lying
// where they fell
const S4a = (f: number) => dolly([6, 12, 18], [14, 0.5, -2], pushK(f, 962, 0.001), { fov: 52 }); // gas rolling downhill, high angle
const S4b = (f: number) => dolly([24, 2.0, 12.5], [28, 1.0, 6.5], pushK(f, 1100, 0.0015), { fov: 46 }); // the sleeping village in the mist
// S5 deadpan: scientists in white coats march INTO the village — then the close-up:
// the lead scientist stares at the RED lake, stern
const S5a = (f: number) => dolly([20, 2.2, 14], [24, 1.1, 9], pushK(f, 1287, 0.0015), { fov: 46 }); // scientists arrive
const S5b = (f: number) => dolly([7.5, 1.8, 3.5], [2, 1.2, -3], pushK(f, 1384, 0.0015), { fov: 46 }); // scientist in profile, pointing at the red lake
// S6 explanation — THE CUTAWAY (like the es puter bucket): the GIANT SODA BOTTLE
// on the grassy hill. S6a: the bottle, sealed, fizz inside. S6b: the cap POPS OFF
// at "pop" (1723f) and white fizz explodes out.
const S6a = (f: number) => dolly([-14, 3, 30], [-14, 2.5, 14], pushK(f, 1502, 0.0012), { fov: 46 }); // the giant soda bottle (FIX: was 7 m back — the bottle filled the frame; now the whole bottle + hill fit)
const S6b = (f: number) => dolly([-8.5, 4.5, 26], [-14, 3.2, 14], pushK(f, 1723, 0.0012), { fov: 46 }); // the cap pops, fizz explodes (FIX: pulled back — cap + fizz + whole bottle in frame)
// S7 consequence: the degassing raft on the lake wide (blue water again), then the
// bubbles close-up — engineers on the raft, gas bubbling out slowly
const S7a = (f: number) => dolly([-13, 7, 12], [0, 1, -8], pushK(f, 1889, 0.001), { fov: 52 }); // the raft wide
const S7b = (f: number) => dolly([-4.5, 2.2, 0.5], [0, 1.2, -8], pushK(f, 2045, 0.0015), { fov: 46 }); // bubbles + engineers
// S8 callback — echo of the hook in golden light: the calm blue lake, villagers on
// the shore — then the close-up on the calm water as the last words land, END CARD
const S8a = (f: number) => dolly([-13, 6, 12], [4, 1, -6], pushK(f, 2192, 0.0012), { fov: 50 }); // golden lake + shore
const S8b = (f: number) => dolly([2.0, 1.6, 1.0], [0, 0.4, -6], pushK(f, 2322, 0.0018, 0.004, 30), { fov: 42 }); // calm water close-up (golden)

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 60, cut: true, s: S1b }, // hard cut at 2 s: bubbling lake -> shocked face
    { f: 150, cut: true, s: S1c }, // hard cut at 5 s: face -> night wide + gas
  ],
  2: [
    { f: 281, s: S2a },
    { f: 448, dur: 30, s: S2b },
  ],
  3: [
    { f: 614, s: S3a },
    { f: 790, cut: true, s: S3b }, // hard cut: village -> the erupting lake
  ],
  4: [
    { f: 962, s: S4a },
    { f: 1100, cut: true, s: S4b }, // hard cut: valley high angle -> village street in the mist
  ],
  5: [
    { f: 1287, s: S5a },
    { f: 1384, cut: true, s: S5b }, // hard cut: scientists march -> lead scientist close-up
  ],
  6: [
    { f: 1502, s: S6a },
    { f: 1723, dur: 30, s: S6b },
  ],
  7: [
    { f: 1889, s: S7a },
    { f: 2045, dur: 28, s: S7b },
  ],
  8: [
    { f: 2192, s: S8a },
    { f: 2322, dur: 28, s: S8b },
  ],
};

// impact kicks: the hook punch on "killed" (104f), the explosion on "exploded"
// (800f), the callback punch on "shake" (2447f). Flip sign every frame, decay over 7 f.
const KICKS: [number, number][] = [
  [KILLED / FPS, 0.4],
  [EXPLODED / FPS, 0.5],
  [SHAKE / FPS, 0.4],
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
