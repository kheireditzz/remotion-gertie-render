// Timeline of the Harrison Okene 2013 short — "He Survived 60 Hours at the Bottom
// of the Ocean." (Video 39, True Toon Tales).
// Vertical 9:16, 720x1280, 30 fps, 2476 frames (82.512 s voice, words.json:
// ~/cartoon-shorts-10/harrison-okene/voice/words.json, 305 words). Shots timed to
// the voice words; camera grammar from the bridge short: continuous slow push-ins
// (creeping holds), smootherstep glides 18-40 f, big reframes are cuts, impacts
// are 7-frame kicks that flip sign every frame, no hand-held float, no whip-pans.
// Every visual reaction lands 0-3 frames before its word.
//
// KUALITAS REFERENSI — VIDEO ES PUTER (Kondo, 2 Des 2026): round smooth shapes
// (sphere canopies / round fish / round bubbles / round diving bell, big round
// character heads + full round bodies, high-segment cylinders), characters BIG in
// frame (medium/close-up dominant, 60-70% frame height), warm soft light,
// harmonious palette, CLEAN cutaways (here: the CABIN X-RAY + the sponge/pressure
// cutaway), cameras wide -> medium -> close-up -> cutaway -> high angle -> golden
// hour. No sharp boxes, no facets.
//
// HARUS BANYAK — DIPERKETAT (Kondo, 1 Des 2026): waves, bubbles, fish, clouds,
// PEOPLE are MANY in every scene — dense but neat; people are MANY and whole;
// renders must be PERFECT (no broken/half-missing/floating shapes); flow CLEAR
// (every shot reads in 1 s, cause -> effect visible); angles CLEAR, NEAT, SMOOTH
// (subject always clear, camera smooth, holds always creeping).
//
// HARUS NYATA / SAMA PERSIS DENGAN DUNIA NYATA (Kondo, 1 Des 2026): everything
// looks like the real world and EXACTLY like it. The tugboat Jascon-4 MUST look
// like a real tugboat (hull + white superstructure + orange funnel + mast); the
// Chevron platform and the oil tanker must read in 1 s; the upside-down wreck on
// the sea floor, the air pocket, the diving bell and the decompression chamber
// must all look like the real things. Characters MOVE and look good (swimming
// that actually travels, reaching, recoiling) and FOLLOW THE FLOW; camera angles
// are good (subject clear, tracking shots follow the action, smooth glide,
// movement looks real). RENDER MUST MATCH (result = script + shot plan, nothing
// missing/changed/appearing on its own) and ANTI-BUG (no missing elements, broken
// shapes, floating / clipping, flicker, black/white/frozen frames, out-of-sync
// sound).
//
// TANPA GLITCH, TANPA BUG, TANPA GETAR (Kondo, 1 Des 2026): the final render must
// have NO glitch, bug, flicker or shake — smooth camera, stable characters, no
// black/white/frozen frames, no blinking/appearing-disappearing elements.
//
// WORLD LAYOUT (metres, y=0 sea surface, seabed y=-30, front faces +z):
// - The tugboat Jascon-4 at (0,0,0), 14 m long along x, upright on the surface
//   (S2), then flips and sinks to rest upside-down at (0,-26.5,0) (S3+).
// - The oil tanker at (22,0,-20); the Chevron platform at (-20,0,-25) — both
//   pulled close in so they read at the edges of the narrow 9:16 S2 wide.
// - The sea floor at y=-30: sand, rocks, seaweed, fish, bubbles rising.
// - The officer's cabin CUTAWAY at x 6..10, z 0..3, y -30..-27.4, open front
//   facing +z: air pocket glowing at the ceiling, Harrison on a panel raft, a
//   small red Coke bottle, a rope line to the door, bunk + table + shelf.
// - The diving bell (round capsule with a window) at (-8,-27,6).
// - The decompression chamber (round room, open front, warm light) at (-14,-28,0).
// - The S8 golden deck: a rescue-boat deck at (0,0.25,14), z 11..17.
// Camera lesson from Video 17 (D.B. Cooper v3): a prop 1.3 m from a camera swept a
// 98% dark void across the frame. Every camera path here keeps >= 5 m from every
// big structure it is not looking at, and >= 2 m from every box it approaches —
// the cutaway cameras stay in the open water in front of the cabin (z >= 4.6).
// Verified by ~/cartoon-shorts-10/harrison-okene/check-clearance.py.
//
// RIG CHECK (every script action: BISA, or "Stage it as" — skill 3d-video-studio):
// - "grabbed a diver's arm in the pitch dark" -> close-up: Harrison's hand reaches
//   out of the dark water and touches the diver's arm; the diver's torch beam cuts
//   the dark — BISA (hand = 2D card arm reaching; diver = 2D card in scuba gear +
//   torch cone light).
// - "wave slammed the boat and flipped it over" -> the tugboat rolls upside down
//   on the surface, waves crashing — BISA (boat = 3D group that rotates + sinks;
//   waves = animated water plane + foam crests + a big wave wall).
// - "sank thirty metres to the sea floor" -> boat descends through blue dark water,
//   bubbles rising, seabed below — BISA (boat + camera descend together).
// - "swept into an officer's cabin, pocket of air" -> CUTAWAY/X-RAY of the
//   upside-down boat: cabin cross-section, air pocket glowing at the top, Harrison
//   clinging to the raft — BISA (cutaway like the es-puter bucket: clean, readable).
// - "tore panels into a raft, found a bottle of Coke, cut coveralls into a rope" ->
//   Harrison on the raft, holding a small red Coke bottle; rope line from his hand
//   to the cabin door — BISA (Coke bottle = small red cylinder prop, bigger than
//   hand; rope = thin 3D line).
// - "a light pierced the water... to collect the bodies" -> diver with torch
//   swimming toward the wreck in murky water — BISA (torch beam + diver card
//   swimming; position TRANSLATES forward, never swims in place).
// - "the diver thought he had seen a ghost, and swam away" -> diver recoils, swims
//   back fast, bubbles bursting — BISA (diver card flips and translates away).
// - "helmet and diving bell... decompression chamber" -> Harrison in helmet guided
//   to the bell (round chamber with window), then chamber interior, golden light —
//   BISA (bell = 3D sphere/capsule; chamber = round room; helmet = brass sphere +
//   window disc at his head).
// - "became a commercial diver... handed him his diploma" -> Harrison in diver gear
//   shaking hands is NOT BISA (no handshake) — stage as: rescuer holds out the
//   diploma, Harrison takes it with both hands raised, golden light — BISA.
//
// REAL-LIFE CHECK + TABEL KONTINUITAS (every change happens ON SCREEN in the named setup):
// - the tugboat Jascon-4: on the surface (S1b, S2) -> flipped upside down (S3) ->
//   on the sea floor (S3b-S6) -> cutaway X-ray (S4, S6) -> gone in S7 (bell +
//   chamber) -> surface + diver gear (S8).
// - the air pocket: appears when Harrison is swept into the cabin (S3) -> shrinks
//   slowly (S4, visible water line rising) -> gone once he leaves (S7).
// - Harrison: in toilet (S2) -> swept into cabin, on raft in underpants (S3-S5) ->
//   helmet on, guided to bell (S7) -> in diver gear with diploma (S8).
// - the Coke bottle: found in S3 (in Harrison's hand on the raft) -> gone after S4
//   (drunk/finished off-screen; time jump).
// - the rope: cut from coveralls in S3 (tied to the cabin door) -> visible in S3-S4
//   -> gone in S7 (he leaves the cabin).
// - the diver + torch: first appears S4 (light in the water) -> recoils and swims
//   away (S5) -> returns with helmet (S7, same diver).
// - story object vs gag prop: THE AIR POCKET is the STORY OBJECT (it drives every
//   beat: trapped -> waited -> explained -> escaped); the Coke bottle is the
//   humanising prop.
export const FPS = 30;
export const TOTAL = 2476;
export const D0 = 0; // sea surface (m)
export const SEABED = -30; // sea floor (m)
export const CABIN: { x0: number; x1: number; y0: number; y1: number; z0: number; z1: number } =
  { x0: 6, x1: 10, y0: -30, y1: -27.4, z0: 0, z1: 3 }; // officer's cabin cutaway
export const RAFT: V3 = [8, -29.35, 1.6]; // Harrison's panel raft in the cabin
export const BELL: V3 = [-8, -27, 6]; // the diving bell
export const CHAMBER: V3 = [-14, -28, 0]; // the decompression chamber
export const DECK: V3 = [0, 0.5, 14]; // the S8 golden rescue-boat deck
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- story beats (frames at 30 fps, from words.json) ----------------
export const GRABBED = 14;       // "grabbed" 0.48 s — hook punch word (hand already reaching)
export const LIVED = 110;        // "lived." 3.68 s
export const BECAUSE = 224;      // "because" 7.48 s — the motive lands before 10 s
export const ON = 299;           // "On" 9.96 s — start of the setting
export const WAVE = 569;         // "wave" 18.98 s — the huge wave builds
export const FLIPPED = 603;      // "flipped" 20.1 s — the boat rolls over
export const WATER = 634;        // "Water" 21.12 s — start of the action (sinking)
export const SANK = 696;         // "sank" 23.2 s
export const SWEPT = 818;        // "swept" 27.26 s — Harrison is swept into the cabin
export const AIRPOCKET = 881;    // "air" 29.36 s — the pocket of air
export const COKE = 1019;        // "coke," 33.96 s — the bottle of Coke
export const ROPE = 1066;        // "rope" 35.52 s — the coverall rope
export const FOR = 1101;         // "For" 36.7 s — start of the snap (60 hours waiting)
export const LIGHT = 1250;       // "light" 41.68 s — a light pierces the water
export const BODIES = 1366;      // "bodies." 45.52 s — end of the snap
export const LUCKILY = 1391;     // "Luckily," 46.36 s — start of the deadpan
export const TOUCHED = 1430;     // "touched" 47.68 s — Harrison touches the diver's arm
export const UNLUCKILY = 1462;   // "Unluckily," 48.74 s — the diver thinks ghost
export const SWAM = 1527;        // "swam" 50.9 s — and swam away
export const SO = 1556;          // "So" 51.86 s — start of the explanation
export const SPONGE = 1721;      // "sponge" 57.36 s — like a sponge soaking smoke
export const PRESSURE = 1802;    // "pressure" 60.06 s — the pressure squeezes his bubble
export const FOUR = 1849;        // "four" 61.64 s — four times more air
export const THEDIVERS = 1922;   // "The" 64.08 s — start of the consequence (helmet + bell)
export const HELMET = 1954;      // "helmet" 65.14 s
export const BELLW = 1990;       // "bell." 66.34 s
export const DECOMP = 2062;      // "decompression" 68.72 s — the chamber
export const ONLY = 2212;        // "only" 73.74 s — the only one of twelve
export const SWORE = 2272;       // "swore" 75.72 s — start of the callback
export const TWOYEARS = 2335;    // "Two" 77.82 s — two years later
export const DIVERW = 2373;      // "diver" 79.32 s — became a commercial diver
export const DIPLOMA = 2447;     // "diploma." 81.58 s — the last word

// ---------------- beat boundaries (frames) ----------------
// Hook 0-299 | Setting 299-634 | Action-sinking 634-1101 | Snap-waiting 1101-1391 |
// Deadpan 1391-1556 | Explanation 1556-1922 | Consequence 1922-2272 | Callback 2272-2476
// END CARD: f2326-2476 (the last 5 s, Subscribe + Like + Share over the callback)

/** the end card fades in over the last 5 s (f2326-2476), no new voice */
export const ENDCARD_AT = 2326;

// ---------------- animated world state (0..1, no pop-in anywhere) ----------------
/** the big wave builds behind the tugboat at "wave" (569f) and breaks at "flipped" (603f) */
export const waveU = (f: number) => smooth((f - WAVE) / (FLIPPED - WAVE));
/** the tugboat: upright on the surface, rolls over at "flipped", sinks to the sea
 *  floor and rests upside-down. Returns { x, y, roll } for the boat group. */
export const boatPose = (f: number): { x: number; y: number; roll: number } => {
  if (f < WAVE) return { x: 0, y: 0.12 * Math.sin(f * 0.05), roll: 0.03 * Math.sin(f * 0.03) };
  if (f < FLIPPED) { // the wave lifts her, she starts to roll
    const u = smooth((f - WAVE) / (FLIPPED - WAVE));
    return { x: 0, y: 0.3 * u, roll: 0.5 * u };
  }
  if (f < WATER + 40) { // she rolls all the way over as the water thunders in
    const u = smooth((f - FLIPPED) / 40);
    return { x: 0.3 * u, y: 0.3 - 0.8 * u, roll: 0.5 + (Math.PI - 0.5) * u };
  }
  if (f < 960) { // she sinks to the sea floor, drifting slightly
    const u = smooth((f - (WATER + 40)) / (960 - (WATER + 40)));
    return { x: 0.3 + 1.2 * u, y: -0.5 - 26 * u, roll: Math.PI };
  }
  return { x: 1.5, y: -26.5, roll: Math.PI }; // resting upside-down on the sea floor
};
/** the water line inside the cabin air pocket: it rises slowly while Harrison waits
 *  (the air slowly shrinks) — from -28.9 (S3) to -28.5 (S6). */
export const waterLineY = (f: number) => {
  if (f < FOR) return -28.9;
  if (f < SO) return -28.9 + 0.4 * smooth((f - FOR) / (SO - FOR));
  return -28.5;
};
/** Harrison's position + pose + whether he wears the diving helmet. The cast reads
 *  this; world.ts reads it for the helmet sphere + the torch target. */
export type HPos = { x: number; y: number; z: number; mode: "stand" | "march" | "sit"; moving: boolean; helmet: boolean };
export const harrisonAt = (f: number): HPos => {
  if (f < ON) return { x: 0, y: -27.6, z: 5.8, mode: "stand", moving: false, helmet: false }; // S1 hook: in the dark water, reaching
  if (f < 520) return { x: -4.5, y: 1.1, z: 0.8, mode: "stand", moving: false, helmet: false }; // S2a: on the foredeck with the crew
  if (f < WATER) return { x: 2, y: 1.1, z: 2.0, mode: "stand", moving: false, helmet: false }; // S2b: at the cabin (toilet) door
  if (f < SWEPT) { // S3a: in the water, swept along as the boat sinks
    const u = smooth((f - WATER) / (SWEPT - WATER));
    return { x: 0, y: -22 - 4 * u, z: 3, mode: "stand", moving: true, helmet: false };
  }
  if (f < AIRPOCKET) { // swept INTO the cabin, onto the raft
    const u = smooth((f - SWEPT) / (AIRPOCKET - SWEPT));
    return { x: 0 + 8 * u, y: -26 - 3.35 * u, z: 3 - 1.4 * u, mode: "stand", moving: true, helmet: false };
  }
  if (f < LUCKILY) return { x: RAFT[0], y: waterLineY(f) + 0.1, z: RAFT[2], mode: "sit", moving: false, helmet: false }; // S3b-S4: on the raft (it floats on the water line)
  if (f < SO) return { x: 8, y: -29.85, z: 2.9, mode: "stand", moving: false, helmet: false }; // S5: at the cabin front, waist-deep, reaching out
  if (f < THEDIVERS) return { x: RAFT[0], y: waterLineY(f) - 0.35, z: RAFT[2], mode: "sit", moving: false, helmet: false }; // S6: back on the raft, sitting LOW (chest-deep) — the risen water would poke his head through the cabin ceiling otherwise
  if (f < BELLW + 60) { // S7a: helmet on, led from the cabin to the diving bell
    const u = smooth((f - THEDIVERS) / (BELLW + 60 - THEDIVERS));
    return { x: 8 - 14.5 * u, y: -28.9 + 1.4 * u, z: 2.9 + 2.6 * u, mode: "march", moving: u > 0.02 && u < 0.98, helmet: true };
  }
  if (f < DECOMP) return { x: BELL[0] + 1.5, y: -27.5, z: BELL[2], mode: "stand", moving: false, helmet: true }; // at the bell door
  if (f < SWORE) return { x: CHAMBER[0], y: -29.2, z: CHAMBER[2], mode: "sit", moving: false, helmet: false }; // S7b: in the chamber, on the bunk
  return { x: DECK[0], y: DECK[1], z: DECK[2], mode: "stand", moving: false, helmet: true }; // S8: on the golden deck, in diver gear
};
/** the diver (Nico van Heerden) + his torch. He swims in at "light", recoils and
 *  swims away at "Unluckily", returns with the helmet at "The divers", and leads
 *  Harrison to the bell. */
export type DPos = { x: number; y: number; z: number; moving: boolean; visible: boolean };
export const diverAt = (f: number): DPos => {
  if (f < LIGHT) return { x: 20, y: -24, z: 12, moving: false, visible: false };
  if (f < LUCKILY) { // swims in toward the cabin door, torch first
    const u = smooth((f - LIGHT) / (LUCKILY - LIGHT));
    return { x: 16 - 6.5 * u, y: -25 - 3.4 * u, z: 10 - 5.5 * u, moving: true, visible: true };
  }
  if (f < UNLUCKILY) return { x: 9.5, y: -28.4, z: 4.5, moving: false, visible: true }; // at the cabin door, hovering
  if (f < SO) { // recoils — swims away FAST, bubbles bursting
    const u = smooth((f - UNLUCKILY) / (SO - UNLUCKILY));
    return { x: 9.5 + 4.5 * u, y: -28.4 + 1.9 * u, z: 4.5 + 4.5 * u, moving: true, visible: true };
  }
  if (f < THEDIVERS) return { x: 20, y: -24, z: 12, moving: false, visible: false };
  if (f < BELLW) { // returns with the helmet
    const u = smooth((f - THEDIVERS) / (BELLW - THEDIVERS));
    return { x: 16 - 6.5 * u, y: -25 - 3.4 * u, z: 10 - 5.5 * u, moving: true, visible: true };
  }
  if (f < DECOMP) { // leads Harrison to the bell, swimming ahead of him
    const u = smooth((f - BELLW) / (DECOMP - BELLW));
    return { x: 9.5 - 15.5 * u, y: -28.4 + 1.4 * u, z: 4.5 + 1.5 * u, moving: true, visible: true };
  }
  if (f < SWORE) return { x: -5, y: -27, z: 8, moving: false, visible: true }; // waiting by the bell/chamber
  return { x: DECK[0] + 1.2, y: DECK[1], z: DECK[2], moving: false, visible: true }; // S8: on the deck, holding the diploma (close enough to Harrison that the narrow 9:16 S8b frame holds them both)
};
/** the end card overlay: 0 before f2326, ramps in over 15 f */
export const endcardU = (f: number) => smooth((f - ENDCARD_AT) / 15);

// ---------------- shots ----------------
export type Light = "day" | "golden" | "under" | "dark";
export type Crowd = "hook" | "setting" | "action" | "snap" | "deadpan" | "explain" | "consequence" | "callback";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 299, light: "dark", crowd: "hook", tau: (t) => t },        // hook: STOP SCROLL — the hand reaching in the dark + torch beam
  { id: 2, a: 299, b: 634, light: "day", crowd: "setting", tau: (t) => t },   // setting: Jascon-4 + tanker + Chevron platform, the wave flips her
  { id: 3, a: 634, b: 1101, light: "under", crowd: "action", tau: (t) => t }, // action: she sinks 30 m; CUTAWAY — the cabin, the raft, the Coke, the rope
  { id: 4, a: 1101, b: 1391, light: "dark", crowd: "snap", tau: (t) => t },    // snap: 60 hours waiting in the dark; a light pierces the water
  { id: 5, a: 1391, b: 1556, light: "under", crowd: "deadpan", tau: (t) => t },// deadpan: the touch — unluckily, the diver swims away
  { id: 6, a: 1556, b: 1922, light: "under", crowd: "explain", tau: (t) => t },// explanation: THE CUTAWAY — sponge + pressure squeeze the bubble
  { id: 7, a: 1922, b: 2272, light: "under", crowd: "consequence", tau: (t) => t }, // consequence: helmet + diving bell + decompression chamber
  { id: 8, a: 2272, b: TOTAL, light: "golden", crowd: "callback", tau: (t) => t }, // callback: commercial diver + the diploma + END CARD
];
/** crossfades (frames) at place/time changes; longer (18 f) at the callback echo */
export const XFADE: Record<number, number> = { 2: 8, 3: 8, 4: 8, 5: 8, 6: 8, 7: 8, 8: 18 };
export const FLASH_AT = 299;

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
// S1 hook — STOP SCROLL. Harrison's hand is ALREADY reaching for the diver's arm
// from frame 0, the torch beam cutting the pitch dark.
// S1a: tight close-up on the reaching hand + the diver's arm + the torch beam.
// S1b (hard cut at f=60): Harrison's shocked face in the dark, lit by the torch.
// S1c (hard cut at f=150): wider — both men in the dark water, the wreck behind.
const S1a = (f: number) => dolly([0.8, -27.0, 9.8], [0.8, -26.6, 5.2], pushK(f, 0, 0.0008), { fov: 46 });
const S1b = (f: number) => dolly([2.5, -26.5, 9.5], [0.5, -26.8, 5], pushK(f, 60, 0.0012), { fov: 48 });
const S1c = (f: number) => dolly([-3, -25, 11], [1, -27.5, 4], pushK(f, 150, 0.001), { fov: 52 });
// S2 setting: the tugboat Jascon-4 working off Nigeria — the WIDE shows all three:
// the boat centre, the tanker right, the Chevron platform left (the 9:16 frame is
// narrow, so the tanker + platform sit close in at the frame edges). Then a glide
// in closer to the boat, and Harrison at the cabin door as the huge wave builds.
const S2a = (f: number) => dolly([0, 8, 45], [0, 2, -10], pushK(f, 299, 0.0012), { fov: 60 });
const S2a2 = (f: number) => dolly([-10, 4, 28], [0, 1.5, -2], pushK(f, 410, 0.0012), { fov: 52 });
const S2b = (f: number) => dolly([6, 3, 10], [0, 1.5, 0], pushK(f, 520, 0.0015), { fov: 46 });
// S3 action: the boat rolls and sinks 30 m to the sea floor (the camera descends
// with her) — then the CUTAWAY: the officer's cabin, the air pocket, the raft,
// the Coke bottle, the rope.
const S3a = (f: number) => { const b = boatPose(f); return dolly([6, b.y + 14, 14], [0, b.y + 1, 0], pushK(f, 634, 0.0012), { fov: 50 }); };
const S3b = (f: number) => dolly([8, -28.2, 6.2], [8, -28.6, 1.5], pushK(f, 820, 0.0012), { fov: 44 });
const S3c = (f: number) => dolly([8.8, -28.6, 5.0], [8, -28.8, 1.6], pushK(f, 1000, 0.0015), { fov: 44 });
// S4 snap: Harrison waits in the freezing dark, the water line rising slowly —
// then a light pierces the water: the diver swims in with his torch. The camera
// sits BESIDE the diver's path (he swims across the frame, right to left, toward
// the cabin — never behind the camera).
const S4a = (f: number) => dolly([8, -28.4, 5.6], [8, -28.5, 1.8], pushK(f, 1101, 0.0012), { fov: 44 });
const S4b = (f: number) => dolly([17.5, -23.5, 14.5], [12, -26.5, 6.5], pushK(f, 1250, 0.0012), { fov: 46 });
// S5 deadpan: the close-up — Harrison reaches out and TOUCHES the diver's arm.
// The camera sits BETWEEN them (the diver stands 1.2 m right of Harrison at only
// 2.6 m — a camera aimed at Harrison alone puts the diver out of frame right).
const S5a = (f: number) => dolly([8.8, -27.6, 9.0], [8.8, -27.2, 3.4], pushK(f, 1391, 0.0015), { fov: 44 });
const S5b = (f: number) => { const d = diverAt(f); return dolly([11, -27, 9.5], [d.x, d.y, d.z], pushK(f, 1462, 0.0012), { fov: 46 }); };
// S6 explanation — THE CUTAWAY: the air pocket + the sponge soaking the CO2 —
// then the pressure close-up: the bubbles squeezed small and dense.
const S6a = (f: number) => dolly([8, -28.2, 6.2], [8, -28.6, 1.5], pushK(f, 1556, 0.0012), { fov: 44 });
const S6b = (f: number) => dolly([8.6, -28.5, 5.4], [8, -28.6, 1.6], pushK(f, 1802, 0.0015), { fov: 42 });
// S7 consequence: the diver fits the helmet and leads Harrison to the diving bell
// (the camera tracks them) — then the decompression chamber, warm light.
const S7a = (f: number) => { const h = harrisonAt(f); return dolly([h.x + 4, -25.5, 13], [h.x - 1, -27.2, 5], pushK(f, 1922, 0.0012), { fov: 46 }); };
const S7b = (f: number) => dolly([-14, -28.2, 5.5], [-14, -28.6, 0], pushK(f, 2062, 0.0012), { fov: 44 });
// S8 callback — golden hour on the rescue-boat deck: Harrison in commercial diver
// gear, the rescuer holding out the diploma — then the close-up as he takes it,
// END CARD over the last 5 s.
const S8a = (f: number) => dolly([-4, 2.5, 22], [1, 1.5, 14], pushK(f, 2272, 0.0012), { fov: 50 });
const S8b = (f: number) => dolly([1, 2.6, 19.5], [0.8, 1.6, 14], pushK(f, 2387, 0.0018, 0.004, 30), { fov: 44 });

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 60, cut: true, s: S1b }, // hard cut at 2 s: the hand -> his face in the torch light
    { f: 150, cut: true, s: S1c }, // hard cut at 5 s: the face -> both men + the wreck in the dark
  ],
  2: [
    { f: 299, s: S2a },
    { f: 410, dur: 40, s: S2a2 }, // glide in: the wide -> the boat medium (crew reads)
    { f: 520, dur: 30, s: S2b },
  ],
  3: [
    { f: 634, s: S3a },
    { f: 820, cut: true, s: S3b }, // hard cut: the sinking boat -> THE CUTAWAY (cabin, raft, Coke, rope)
    { f: 1000, cut: true, s: S3c }, // hard cut: the cutaway -> the Coke bottle close-up
  ],
  4: [
    { f: 1101, s: S4a },
    { f: 1250, cut: true, s: S4b }, // hard cut at "light": the torch pierces the water
  ],
  5: [
    { f: 1391, s: S5a },
    { f: 1462, cut: true, s: S5b }, // hard cut: the touch -> the diver swims away
  ],
  6: [
    { f: 1556, s: S6a },
    { f: 1802, dur: 30, s: S6b },
  ],
  7: [
    { f: 1922, s: S7a },
    { f: 2062, cut: true, s: S7b }, // hard cut: the bell -> the decompression chamber
  ],
  8: [
    { f: 2272, s: S8a },
    { f: 2387, dur: 28, s: S8b },
  ],
};

// impact kicks: the hook punch on "grabbed" (14f), the wave slam on "flipped"
// (603f), the touch on "touched" (1430f). Flip sign every frame, decay over 7 f.
const KICKS: [number, number][] = [
  [GRABBED / FPS, 0.4],
  [FLIPPED / FPS, 0.5],
  [TOUCHED / FPS, 0.35],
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
