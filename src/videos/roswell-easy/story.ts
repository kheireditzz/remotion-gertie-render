// Timeline of the Roswell 1947 short — "The Army Caught a Flying Saucer. Then It
// Took It Back." (Video 19, True Toon Tales).
// Vertical 9:16, 720x1280, 30 fps, 2285 frames (76.15 s voice, words.json:
// ~/cartoon-shorts-10/roswell/voice/words.json, 267 words). Shots timed to the voice
// words; camera grammar from the bridge short: continuous slow push-ins (creeping holds),
// smootherstep glides 18-40 f, big reframes are cuts, impacts are 7-frame kicks that
// flip sign every frame, no hand-held float, no whip-pans (QA audit 1 Des 2026: 26/30
// defects were fast whip-pan transitions). Every visual reaction lands 0-3 f before its word.
//
// KUALITAS REFERENSI — VIDEO ES PUTER (Kondo, 2 Des 2026): this video must look as good
// as the reference es puter video (Indonesian market, 55 s): round smooth shapes
// (sphere tree canopies, big round character heads + full round bodies, high-segment
// cylinders), characters BIG in frame (medium/close-up dominant, 60-70% frame height),
// warm soft light, harmonious palette, CLEAN cutaways (like the es puter bucket — here
// the Mogul spy-balloon train + the foil radar target, both round and real-looking),
// cameras wide -> medium -> close-up -> cutaway -> high angle -> golden hour.
// No sharp boxes, no facets.
//
// HARUS BANYAK — DIPERKETAT (Kondo, 1 Des 2026): houses, sagebrush, rocks, clouds,
// foil pieces, soldiers and townsfolk are MANY in every scene — dense but neat;
// people are MANY and whole; renders must be PERFECT (no broken/half-missing/floating
// shapes); flow CLEAR (every shot reads in 1 s, cause -> effect visible); angles
// CLEAR, NEAT, SMOOTH (subject always clear, camera smooth, holds always creeping).
//
// HARUS NYATA / SAMA PERSIS DENGAN DUNIA NYATA (Kondo, 1 Des 2026): everything looks
// like the real world and EXACTLY like it (shape, colour, size, proportion, movement
// — recognisable in 1 s, nothing "roughly"). The 1940s pickup truck is real (body /
// roof / glass / headlights / 4 wheels / mirrors / bumper complete, round wheels on
// the ground, shadow, wheels turn when it moves); characters MOVE and look good
// (walk cycle, pointing, matching expressions) and FOLLOW THE FLOW; camera angles are
// good (subject clear, tracking shots follow the action, smooth glide, movement looks
// real). RENDER MUST MATCH (result = script + shot plan, nothing missing/changed/
// appearing on its own) and ANTI-BUG (no missing elements, broken shapes, floating /
// clipping, flicker, black/white/frozen frames, out-of-sync sound).
//
// TANPA GLITCH, TANPA BUG, TANPA GETAR (Kondo, 1 Des 2026): the final render must have
// NO glitch, bug, flicker or shake — smooth camera, stable characters, no black/white/
// frozen frames, no blinking/appearing-disappearing elements.
//
// WORLD LAYOUT (metres, y=0 ground, front faces +z):
// - The Brazel ranch at the origin: wooden ranch house at (-4,0,-8), fence along z=2,
//   the wreckage field at (0,0,-3) — shiny foil pieces, rubber strips, balsa sticks
//   scattered over a wide area — and the 1940s pickup truck at (4.5,0,-0.5).
// - Roswell town at (42,0,-28): the sheriff's office at (36,0,-33), the Roswell Daily
//   Record office at (48,0,-33), the headline board at (42,1.6,-25), the street
//   between them; in S7 the same street is the modern town (UFO museum + festival +
//   the saucer-shaped McDonald's at (50,0,-24)).
// - Roswell Army Air Field at (-42,0,-34): the hangar at (-48,0,-40), the flag pole
//   at (-40,0,-30), the military truck at (-38,0,-28), soldiers collecting wreckage.
// - The Project Mogul spy-balloon train floats in the sky above the ranch at
//   (0, 20..45, -20): a chain of round balloons + the foil radar target (a foil
//   box-kite on a balsa frame) at its foot, rising through S6.
// - The New Mexico desert everywhere: red-brown sandy ground, dry sagebrush tufts
//   (thin blades, dull brown-green — NEVER green cones), many round boulders, flat
//   mesas on the horizon, a wide blue sky + many puff clouds.
// Camera lesson from Video 17 (D.B. Cooper v3): a tree trunk 1.3 m from the S1b camera
// swept a 98% dark-red void across the frame. Every camera path here keeps >= 5 m from
// every mesquite trunk — ranch trees at |x| >= 10, town trees >= 7 m from town
// cameras, RAAF trees >= 7 m from RAAF cameras. Verified by
// ~/cartoon-shorts-10/roswell/check-clearance.py.
//
// RIG CHECK (every script action: BISA, or "Stage it as" — skill 3d-video-studio):
// - "the Army announced it had captured a flying saucer" -> the hook: CLOSE-UP of
//   shiny foil wreckage glittering in the desert from frame 0, then the newspaper
//   headline "RAAF CAPTURES FLYING SAUCER" filling the frame — BISA (foil pieces are
//   shiny 3D props; the headline is a painted canvas board).
// - "Mac Brazel found a field of strange wreckage" -> Brazel WALKS FORWARD across the
//   field and BENDS to pick up a piece of foil ON SCREEN at "wreckage" (373f) — BISA
//   (walk cycle + forward position change, no treadmill; the hero foil piece rises
//   into his hand over 18 f).
// - "He loaded it into his truck and drove it to the sheriff" -> Brazel loads foil
//   pieces into the truck bed ON SCREEN at "loaded" (531f, pieces fly to the bed over
//   40 f); the drive is a CUT to the sheriff's office — Stage it as: the truck is
//   parked at the sheriff's office in the next shot (a cut, not a 40 m drive across
//   the world). The handover happens ON SCREEN at "sheriff" (578f): the foil passes
//   from Brazel's hand to the sheriff's over 24 f.
// - "Soldiers came, collected every piece" -> 4 soldiers MARCH FORWARD across the
//   wreckage field picking up pieces ON SCREEN at "Soldiers" (647f) — BISA (march
//   mode + forward travel; a foil piece rises into each soldier's hand in turn).
// - "the Army told the newspapers: we have captured a flying saucer" -> the headline
//   board fills the frame at "headline" (823f), a crowd of townsfolk + reporters
//   reading around it — BISA.
// - "It was only a weather balloon" -> Major Marcel holds up the foil radar target
//   at "weather balloon" (962f) while a balloon floats above the base — BISA (the
//   target is a 3D foil box-kite prop, held in his hand).
// - "Luckily, the balloon story worked. Unluckily, nobody believed it" -> Brazel
//   shrugs / shakes his head at "Luckily" (1074f), then the close-up: he stares,
//   disbelieving, at "Unluckily" (1136f) — BISA (head shake + "shock" expression).
// - "it was a top-secret spy balloon" -> THE CUTAWAY (S6): the Mogul balloon train
//   in the sky — a chain of round balloons + the foil radar target, rising slowly,
//   then the close-up of the target itself — BISA (cutaway group in the sky; the
//   target is a foil box on a balsa frame, like a box kite, exactly as the real one).
// - "a UFO museum, a UFO festival — and a McDonald's shaped like a flying saucer"
//   -> the golden modern town: the museum (saucer on the roof), the festival crowd
//   (MANY people + banner), the saucer-shaped McDonald's — BISA (all 3D props,
//   golden light).
// - "remember Roswell" -> callback echo of the hook: Brazel + the foil in golden
//   light, then the END CARD (Subscribe / Like / Share) over the last 3-5 s — BISA
//   (HTML overlay in RoswellEasy.tsx, no new voice).
//
// REAL-LIFE CHECK + TABEL KONTINUITAS (every change happens ON SCREEN in the named setup):
// - foil wreckage: scattered in the field (S1, S2) -> one piece in Brazel's hand at
//   "wreckage" (373f, S2b) -> pieces in the truck bed at "loaded" (531f, S3a) ->
//   one piece handed to the sheriff at "sheriff" (578f, S3b) -> the rest collected
//   by soldiers (647f+, S3c) -> the foil radar target held by Marcel (967f, S4b) ->
//   the Mogul train in the sky (S6) -> one piece back in Brazel's hand (S8).
// - the pickup truck: parked at the ranch (S2, S3a) -> parked at the sheriff's office
//   (S3b, a cut — the drive is staged, not shown) -> parked at the ranch again (S8).
// - the newspaper: printed as the headline board (S1b, S4a) -> read by the crowd (S4a).
// - the balloon train: a single balloon over the base (S4b) -> the full Mogul train
//   rising in the sky (S6a) -> the radar target close-up (S6b).
// - the town: 1947 street (S3b, S4) -> the modern golden town, museum + festival +
//   saucer McDonald's (S7) — the change happens at the S7 cut, the buildings swap
//   with the light (day -> golden), no pop inside a shot.
// - story object vs gag prop: the foil wreckage is the STORY OBJECT (it drives every
//   beat: found -> loaded -> handed over -> collected -> explained); the saucer
//   McDonald's, the festival banner and the museum saucer are GAG PROPS (they only
//   decorate the consequence, they never change the story).
export const FPS = 30;
export const TOTAL = 2285;
export const D0 = 0; // ground (m)
export const RANCH: V3 = [0, 0, -3]; // wreckage field centre
export const RANCH_HOUSE: V3 = [-8, 0, -12]; // Brazel's ranch house (9 m back from the field, so it never fills a close-up)
export const TRUCK_RANCH: V3 = [4.5, 0, -0.5]; // pickup parked at the ranch
export const TRUCK_TOWN: V3 = [40, 0, -23.5]; // pickup parked at the sheriff's office (S3b)
export const SHERIFF_OFFICE: V3 = [36, 0, -33]; // sheriff's office
export const NEWSPAPER_OFFICE: V3 = [48, 0, -33]; // Roswell Daily Record office
export const HEADLINE_BOARD: V3 = [42, 1.6, -25]; // the headline board in the street
export const TOWN: V3 = [42, 0, -28]; // Roswell town centre
export const RAAF: V3 = [-42, 0, -34]; // Roswell Army Air Field centre
export const HANGAR: V3 = [-48, 0, -40]; // the hangar
export const MCDONALD: V3 = [50, 0, -24]; // the saucer-shaped McDonald's (S7 only)
export const BALLOON: V3 = [0, 30, -20]; // the Mogul balloon train in the sky (S6)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- story beats (frames at 30 fps, from words.json) ----------------
export const SAUCER = 109;       // "saucer" 3.62 s — hook punch word (foil already glittering)
export const BACK = 212;         // "back." 7.06 s — "took it all back" (end of the hook)
export const RANCH_W = 251;      // "ranch" 8.38 s — start of the setting
export const BRAZEL = 328;       // "Brazel" 10.92 s
export const FOUND = 341;        // "found" 11.36 s
export const WRECKAGE = 373;     // "wreckage," 12.44 s — Brazel picks up the foil ON SCREEN
export const SHINY = 401;        // "shiny" 13.38 s
export const TINFOIL = 413;      // "tinfoil," 13.78 s
export const STICKS = 454;       // "sticks" 15.14 s
export const LOADED = 531;       // "loaded" 17.7 s — foil flies into the truck bed ON SCREEN
export const TRUCK_W = 551;      // "truck" 18.36 s
export const SHERIFF = 578;      // "sheriff," 19.26 s — the foil changes hands ON SCREEN
export const CALLED = 610;       // "called" 20.34 s
export const SOLDIERS = 647;     // "Soldiers" 21.56 s — soldiers march in and collect
export const COLLECTED = 670;    // "collected" 22.34 s
export const CAPTURED2 = 767;    // "captured" 25.56 s
export const SAUCER2 = 790;      // "saucer." 26.32 s — end of the action
export const HEADLINE = 823;     // "headline" 27.42 s — the headline board fills the frame
export const WORLDW = 845;       // "world," 28.18 s
export const MORNING = 887;      // "morning" 29.56 s
export const WEATHER = 962;      // "weather" 32.08 s
export const BALLOON_W = 968;    // "balloon," 32.26 s — Marcel holds the radar target
export const CASE = 1004;        // "Case" 33.46 s
export const CLOSED = 1007;      // "closed." 33.58 s
export const NOTHING = 1031;     // "Nothing" 34.38 s — end of the snap
export const LUCKILY = 1074;     // "Luckily," 35.8 s — start of the deadpan
export const WORKED = 1105;      // "worked." 36.84 s
export const UNLUCKILY = 1136;   // "Unluckily," 37.86 s — Brazel disbelieves (close-up)
export const BELIEVED = 1160;    // "believed" 38.68 s
export const WRECKAGE2 = 1223;   // "wreckage." 40.76 s — end of the deadpan
export const HERE = 1247;        // "Here" 41.56 s — start of the explanation
export const STRANGEST = 1261;   // "strangest" 42.02 s
export const FIFTY = 1298;       // "50" 43.26 s
export const ADMITTED = 1339;    // "admitted" 44.64 s
export const SPY = 1486;         // "spy" 49.52 s — the radar target close-up
export const SOVIET = 1535;      // "Soviet" 51.18 s
export const SKY = 1580;         // "sky." 52.68 s — end of the explanation
export const BOOKS = 1649;       // "Books," 54.96 s — start of the consequence
export const MOVIES = 1685;      // "movies," 56.16 s
export const ALIENS = 1729;      // "aliens" 57.62 s
export const TODAY = 1817;       // "Today" 60.56 s
export const MUSEUM = 1848;      // "museum," 61.6 s
export const FESTIVAL = 1886;    // "festival," 62.88 s
export const MCDONALD_W = 1921;  // "McDonald's" 64.02 s
export const SAUCER3 = 1959;     // "saucer." 65.3 s — end of the consequence
export const SO = 1985;          // "So" 66.18 s — start of the callback
export const REMEMBER = 2072;    // "remember" 69.06 s
export const ROSWELL2 = 2079;    // "Roswell." 69.3 s
export const COVER = 2127;       // "cover" 70.9 s
export const FORTYSEVEN = 2227;  // "47" 74.22 s
export const ARRIVE = 2257;      // "arrive." 75.24 s — the last word

// ---------------- beat boundaries (frames) ----------------
// Hook 0-237 | Setting 237-550 | Action 550-822 | Snap 822-1074 |
// Deadpan 1074-1260 | Explanation 1260-1648 | Consequence 1648-2071 | Callback 2071-2285
// END CARD: f2135-2285 (the last 5 s, Subscribe + Like + Share over the callback)

/** the end card fades in over the last 5 s (f2135-2285), no new voice */
export const ENDCARD_AT = 2135;

// ---------------- animated world state (0..1, no pop-in anywhere) ----------------
/** Brazel picks up the hero foil piece at "wreckage" (373f), over 18 f — the piece
 *  rises from the ground into his hand and stays there through S2b/S3a */
export const pickupU = (f: number) => smooth((f - WRECKAGE) / 18);
/** Brazel loads the wreckage into the truck at "loaded" (531f): 6 foil pieces fly
 *  from the field into the truck bed over 40 f, staggered */
export const loadU = (f: number, k: number) => smooth((f - (LOADED + k * 5)) / 30);
/** the foil changes hands at "sheriff" (578f): Brazel -> the sheriff, over 24 f */
export const handoverU = (f: number) => smooth((f - SHERIFF) / 24);
/** the soldiers march FORWARD (+x) across the wreckage field collecting pieces,
 *  f 647-790 — no treadmill, feet stepping while the body travels */
export const collectAt = (f: number, k: number): { x: number; z: number; moving: boolean } => {
  const u = smooth((f - (SOLDIERS + k * 12)) / 110);
  return { x: -4.5 + k * 1.8 + 7 * u, z: -4.5 + k * 0.9, moving: u < 0.995 };
};
/** a soldier's collected foil piece rises into his hand as he passes it (staggered) */
export const collectU = (f: number, k: number) => smooth((f - (SOLDIERS + 40 + k * 25)) / 16);
/** Brazel walks FORWARD across the wreckage field in S2b (373-550): from the field
 *  edge to the foil pile — he really travels, never walks in place */
export const brazelWalk = (f: number): { x: number; z: number; moving: boolean } => {
  const u = smooth((f - WRECKAGE) / 130);
  return { x: -2.5 + 2.2 * u, z: -5.5 + 1.9 * u, moving: u > 0.005 && u < 0.995 };
};
/** the Mogul balloon train rises through S6 (1260-1648): from y=20 to y=45, slow */
export const balloonU = (f: number) => smooth((f - 1260) / 388);
/** the end card overlay: 0 before f2135, ramps in over 15 f */
export const endcardU = (f: number) => smooth((f - ENDCARD_AT) / 15);

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night";
export type Crowd = "hook" | "setting" | "action" | "snap" | "deadpan" | "explain" | "consequence" | "callback";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 237, light: "day", crowd: "hook", tau: (t) => t },        // hook: STOP SCROLL — foil close-up, headline, Brazel
  { id: 2, a: 237, b: 550, light: "day", crowd: "setting", tau: (t) => t },   // setting: the ranch wide, Brazel walks + picks up foil
  { id: 3, a: 550, b: 822, light: "day", crowd: "action", tau: (t) => t },    // action: load the truck, sheriff handover, soldiers collect
  { id: 4, a: 822, b: 1074, light: "day", crowd: "snap", tau: (t) => t },     // snap: the headline, then "only a weather balloon"
  { id: 5, a: 1074, b: 1260, light: "day", crowd: "deadpan", tau: (t) => t }, // deadpan: luckily it worked — unluckily, nobody believed it
  { id: 6, a: 1260, b: 1648, light: "day", crowd: "explain", tau: (t) => t }, // explanation: THE CUTAWAY — the Mogul spy-balloon train
  { id: 7, a: 1648, b: 2071, light: "golden", crowd: "consequence", tau: (t) => t }, // consequence: museum, festival, saucer McDonald's
  { id: 8, a: 2071, b: TOTAL, light: "golden", crowd: "callback", tau: (t) => t }, // callback: echo of the hook + END CARD
];
/** crossfades (frames) at place/time changes; longer (18 f) at the callback echo */
export const XFADE: Record<number, number> = { 2: 8, 3: 8, 4: 8, 5: 8, 6: 8, 7: 8, 8: 18 };
export const FLASH_AT = 237;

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
// S1 hook — STOP SCROLL. The foil is ALREADY glittering in the desert from frame 0.
// S1a: tight close-up on the shiny foil wreckage (the impossible debris, first
// second). S1b (hard cut at f=60): the newspaper headline fills the frame —
// "RAAF CAPTURES FLYING SAUCER". S1c (hard cut at f=120): Brazel medium, holding
// the foil, shocked. No swoop, no calm desert wide.
// Camera safety (Video 17 lesson): ranch mesquites stand at |x| >= 10, z <= -10 or
// z >= 2 — 6+ m from every ranch camera path, so no trunk can ever sweep the frame.
const S1a = (f: number) => dolly([0.8, 1.3, 0.8], [0, 0.25, -3.4], pushK(f, 0, 0.0008), { fov: 44 }); // foil close-up: foil pieces BIG + glittering (camera south of the field, house out of frame)
const S1b = (f: number) => dolly([42, 2.2, -19.5], [42, 1.6, -25], pushK(f, 60, 0.0012), { fov: 44 }); // headline fills the frame (5.5 m back, so the 2.4 m board fits)
const S1c = (f: number) => dolly([-2.6, 1.8, 0.4], [-0.3, 1.1, -3.6], pushK(f, 120, 0.0012), { fov: 46 }); // Brazel medium + foil in hand
// S2 setting: the ranch wide (house, fence, truck, wreckage field, mesas), then
// Brazel WALKS FORWARD across the field and picks up the foil at "wreckage" (373f)
const S2a = (f: number) => dolly([-8, 5, 6], [0, 1, -6], pushK(f, 237, 0.0012), { fov: 50 });
const S2b = (f: number) => { const w = brazelWalk(f); return dolly([w.x - 2.2, 2.0, w.z + 4.2], [w.x, 1.1, w.z], pushK(f, 373, 0.0015), { fov: 46 }); }; // TRACKS Brazel as he walks forward (FIX: the static camera lost him off-frame)
// S3 action: Brazel loads foil into the truck bed ON SCREEN, then the sheriff's
// office — the foil changes hands ON SCREEN at "sheriff" (578f) — then the soldiers
// march FORWARD across the field collecting every piece
const S3a = (f: number) => dolly([7.6, 2.0, 2.6], [4.5, 1.0, -1], pushK(f, 550, 0.0015), { fov: 46 }); // truck loading
const S3b = (f: number) => dolly([35.5, 2.0, -19.5], [40, 1.2, -26.5], pushK(f, 578, 0.0015), { fov: 46 }); // sheriff handover
const S3c = (f: number) => dolly([-6.5, 2.2, 1.8], [-1, 0.9, -4.2], pushK(f, 647, 0.0015), { fov: 46 }); // soldiers collect
// S4 snap: the headline board again, crowd reading around it — then the RAAF base:
// Major Marcel holds up the foil radar target at "weather balloon" (962f)
const S4a = (f: number) => dolly([42, 2.2, -19.5], [42, 1.6, -25], pushK(f, 822, 0.0012), { fov: 44 }); // headline + crowd (5.5 m back, so the board fits)
const S4b = (f: number) => dolly([-38, 2.0, -23.5], [-42, 1.2, -30], pushK(f, 967, 0.0015), { fov: 46 }); // Marcel + the radar target
// S5 deadpan: Brazel at the ranch — "Luckily" he shrugs, then the close-up —
// "Unluckily" he stares, disbelieving
const S5a = (f: number) => dolly([-2.6, 1.8, 0.4], [-0.3, 1.1, -3.6], pushK(f, 1074, 0.0015), { fov: 46 }); // Brazel medium, shrug
const S5b = (f: number) => dolly([-1.1, 1.6, -1.0], [-0.3, 1.4, -3.6], pushK(f, 1136, 0.0018, 0.004, 30), { fov: 42 }); // disbelief close-up
// S6 explanation — THE CUTAWAY (like the es puter bucket): the Mogul spy-balloon
// train in the sky — a chain of round balloons + the foil radar target on a balsa
// frame, rising slowly. S6a: wide, looking up at the train. S6b: close-up on the
// radar target itself at "spy" (1486f).
const S6a = (f: number) => dolly([-6, 8, 8], [0, 25, -20], pushK(f, 1260, 0.001), { fov: 50 }); // the balloon train in the sky
const S6b = (f: number) => { const ty = 15 + 20 * balloonU(f); return dolly([3.5, ty + 5, -11], [0, ty + 1.5, -20], pushK(f, 1485, 0.0012), { fov: 48 }); }; // radar target close-up (tracks the rising train, pulled back to show 2 balloons)
// S7 consequence: the golden modern town wide (museum, festival, saucer McDonald's),
// then the festival medium — the crowd, the banner, the saucer building
const S7a = (f: number) => dolly([26, 9, -6], [43, 2, -27], pushK(f, 1648, 0.0012), { fov: 55 }); // wide + pulled back: museum (left) AND saucer McDonald's (right) both in frame
const S7b = (f: number) => dolly([37, 2.0, -19], [42, 1.3, -26], pushK(f, 1848, 0.0015), { fov: 46 });
// S8 callback — echo of the hook in golden light: Brazel + the foil, medium, then the
// close-up — the foil glittering again as the last words land, END CARD over it
const S8a = (f: number) => dolly([-2.6, 1.8, 0.4], [-0.3, 1.1, -3.6], pushK(f, 2071, 0.0012), { fov: 46 }); // callback medium (golden)
const S8b = (f: number) => dolly([-1.1, 1.6, -1.0], [-0.3, 1.4, -3.6], pushK(f, 2135, 0.0018, 0.004, 30), { fov: 42 }); // callback close-up (golden)

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 60, cut: true, s: S1b }, // hard cut at 2 s: foil close-up -> headline
    { f: 120, cut: true, s: S1c }, // hard cut at 4 s: headline -> Brazel medium
  ],
  2: [
    { f: 237, s: S2a },
    { f: 373, dur: 30, s: S2b },
  ],
  3: [
    { f: 550, s: S3a },
    { f: 578, cut: true, s: S3b }, // hard cut: truck -> sheriff's office (the drive is staged)
    { f: 647, cut: true, s: S3c }, // hard cut: office -> the field, soldiers collect
  ],
  4: [
    { f: 822, s: S4a },
    { f: 967, cut: true, s: S4b }, // hard cut: headline -> the RAAF base
  ],
  5: [
    { f: 1074, s: S5a },
    { f: 1136, dur: 28, s: S5b },
  ],
  6: [
    { f: 1260, s: S6a },
    { f: 1485, dur: 30, s: S6b },
  ],
  7: [
    { f: 1648, s: S7a },
    { f: 1848, dur: 28, s: S7b },
  ],
  8: [
    { f: 2071, s: S8a },
    { f: 2135, dur: 28, s: S8b },
  ],
};

// impact kicks: the hook punch on "saucer" (109f), the snap on "headline" (823f), the
// callback punch on "47" (2227f). Flip sign every frame, decay over 7 f each.
const KICKS: [number, number][] = [
  [SAUCER / FPS, 0.4],
  [HEADLINE / FPS, 0.5],
  [FORTYSEVEN / FPS, 0.4],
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
