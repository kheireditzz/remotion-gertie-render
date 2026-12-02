// Timeline of the Mona Lisa Theft long — "A Handyman Walked Out of the Louvre With the Mona Lisa."
// (Long 5, True Toon Tales). Vincenzo Peruggia, Paris 1911-1913: the Italian glazier
// who hid in a storeroom, lifted the Mona Lisa off its four hooks on Monday 21 Aug 1911,
// stripped its frame and glass on a service stairwell, hid it under his smock, kept it
// 28 months in a trunk with a false bottom under his bed, was caught in Florence in
// Dec 1913 after writing to dealer Alfredo Geri, and was sentenced to seven months.
// The theft made the Mona Lisa the most famous painting in the world.
// LONG 16:9, 1920x1080, 30 fps, 8076 frames (269.184 s voice x 30 fps, from words.json).
// All word-frame constants below were derived from words.json by aligning
// narration.txt with difflib — NEVER from word index / 3.1. Shots timed to the voice
// words; camera grammar from the skill: continuous slow push-ins (creeping holds),
// smootherstep glides 24-32 f, big reframes are cuts, impacts are 7-frame kicks that
// flip sign every frame, no hand-held float, no whip-pans. Every visual reaction lands
// 0-3 f before its word. Whisper wrote "Peruggia" as "Perugia", "rumour" as "rumor",
// "Béroud" unrecognised — timings below already mapped from narration.txt.
//
// KUALITAS REFERENSI — VIDEO ES PUTER (Kondo, 2 Des 2026): round smooth shapes
// (sphere tree canopies, big round character heads + full round bodies, high-segment
// cylinders), characters BIG in frame (medium/close-up dominant, 60-70% frame height
// in 16:9 too — cameras closer, not wider), warm soft light, harmonious palette,
// CLEAN cutaways, cameras wide -> medium -> close-up -> cutaway -> high angle ->
// golden hour. No sharp boxes, no facets.
//
// WORLD LAYOUT (metres, y=0 ground, front faces +z):
// - Zone A — Salon Carré, Louvre, at the origin: red gallery walls, parquet floor
//   x -30..30, z -16..16; the Mona Lisa (0,1.8,-15.5) on the back wall between a
//   Titian and a Correggio, big gold-framed paintings, benches, tall windows;
//   the storeroom nook at (14,0,-14); pillars at (±26,±12).
// - Zone B — the service stairwell at (40,0,0): steps, frame + glass abandoned.
// - Zone C — a Paris street outside the side door at (0,0,40): cobbles, houses,
//   trees, lamp posts, 1911 Parisians.
// - Zone D — the police office at (-60,0,0): interrogation desk + chairs.
// - Zone E — Peruggia's room at (60,0,-40): bed + the wooden trunk with a false
//   bottom (cutaway clean, like the ice-cream bucket) + writing desk.
// - Zone F — the Florence gallery at (0,0,-80): table + Geri + Poggi + magnifier.
// - Zone G — the courtroom at (-60,0,-80): judge's bench + gavel.
// - Zone H — the modern Louvre at (0,0,-140): Mona Lisa behind bulletproof glass,
//   a long queue, golden hour.
// Pillars stand ONLY at the positions listed in PILLARS (world.ts) — every pillar
// is >= 5 m from every camera path and >= 2.5 m from every look-ray (Video 17
// lesson: a trunk 1.3 m from the camera swept a dark void across the frame).
// Verified by ~/workspace/cartoon-shorts-10/mona-lisa-theft-long/check-clearance.py.
//
// RIG CHECK (every script action: BISA, or "Stage it as" — skill 3d-video-studio):
// - "A handyman walked into the Louvre" -> hook: CLOSE-UP Peruggia in a white smock
//   lifting the little painting off the wall, tense face — BISA (Peruggia card
//   "nervous" + little framed painting prop + red gallery wall + gold frames).
// - "he had helped build the glass case" -> Peruggia holds a glass panel + small
//   hammer before the painting — BISA (glass prop + hammer; "Stage it as": hands
//   near the glass, not detailed glazing work).
// - "slipped into a narrow storeroom... hid there" -> Peruggia inside the storeroom
//   nook, door shut, dim — BISA (door prop + dim; character sits with mode "sit").
// - "lifted the Mona Lisa off its four hooks" -> close-up: hands lift the little
//   painting off 4 hooks on the wall — BISA (painting prop + 4 hooks; arm raised).
// - "ripped off the frame and the glass case" -> on the service stairs: Peruggia
//   strips the gold frame + glass, frame left on the steps — BISA (frame prop
//   removed ON SCREEN, left on the stairs; glass prop).
// - "hid the little wooden panel under his smock" -> Peruggia slips the painting
//   under his white smock, smooths the smock — BISA (painting prop slides to his
//   torso and vanishes under the smock).
// - "walked out, through a side entrance" -> Peruggia WALKS FORWARD out of the side
//   door onto the Paris street — BISA (walk cycle maju; door + street + Parisians).
// - "found four iron hooks and a bare patch of wall" -> Béroud points at the empty
//   wall, shocked face, 4 hooks visible — BISA (empty wall + 4 hooks + Béroud
//   pointing = wave).
// - "Crowds of people came — to stare at the empty space" -> a crowd of visitors
//   stares at the empty wall, pointing — BISA (crowd billboards + empty wall).
// - "they arrested Apollinaire... questioned him for a week" -> police office:
//   Apollinaire sits at the interrogation desk, a policeman takes notes — BISA
//   (desk + chairs + policeman card + Apollinaire card).
// - "they turned on Picasso" -> Picasso at the same desk, shaking his head —
//   BISA (another character card + the same desk).
// - "He smiled, and told them..." -> Peruggia at the desk, a thin smile, the
//   policeman writes it down — BISA (expr "smile_closed" + policeman).
// - "sitting in a wooden trunk with a false bottom, under Peruggia's bed" ->
//   cutaway: the wooden trunk opens, the false bottom lifts, the painting inside,
//   the bed above — BISA (clean cutaway like the ice-cream bucket: trunk + false
//   bottom + painting).
// - "He wrote a letter to an art dealer in Florence" -> close-up: Peruggia writes
//   the letter at his little desk, envelope + stamp — BISA (letter prop + pen;
//   hands near the paper).
// - "Geri... called in Giovanni Poggi... They looked at the little wooden panel"
//   -> Florence gallery: Geri + Poggi lean over the painting on the table, a
//   magnifying glass — BISA (painting on the table + 2 leaning characters +
//   magnifier prop).
// - "The police arrested Peruggia at his hotel that same day" -> uniformed police
//   arrest Peruggia in Florence — BISA (policeman cards + Peruggia + the gallery).
// - "thirty thousand people swept past the police to see it" -> a big crowd before
//   the displayed painting, police holding them back — BISA (crowd billboards +
//   painting on the wall + police).
// - "sentenced him to one year and fifteen days" -> courtroom: the judge bangs the
//   gavel, Peruggia stands — BISA (judge's bench + gavel + Peruggia).
// - "hangs in the Louvre behind bulletproof glass... tens of thousands queue" ->
//   callback: the modern Louvre, a long queue, the painting behind bulletproof
//   glass, golden hour — BISA (queue crowd + glass prop + painting).
//
// TABEL KONTINUITAS (every change happens ON SCREEN in the named setup):
// - the Mona Lisa: on the Salon Carré wall (S1-S2, S3b) -> in Peruggia's hands
//   (S1 lift, S3c) -> under his smock (S3d on) -> in the trunk under the bed
//   (S4d, S6b) -> on the Florence table (S7a) -> displayed in Florence (S7b) ->
//   back on the Louvre wall behind bulletproof glass (S8).
// - the white smock: worn by Peruggia while stealing (S1-S3) -> hides the painting.
// - the letter to Geri: written (S6b) -> read by Geri (S7a).
// - the trunk: empty (S3a) -> holds the painting (S4d) -> carried to Florence (S7a).
// - the frame + glass: on the painting (S1-S3b) -> stripped + abandoned on the
//   service stairs (S3d on, gag prop, never leaves the stairs).
// - the 4 iron hooks: hidden behind the painting (S1-S2) -> bare on the empty wall
//   (S3f-S3g, S6a).
// - Peruggia: workman (1911, S1-S3) -> suspect (1913, S4c, S7a) -> defendant (1914, S7c).
// - the crowd: none -> staring at the empty wall -> 30,000 in Florence -> the
//   modern queue.
export const FPS = 30;
export const TOTAL = 8076; // 269.184 s voice x 30 fps (from words.json)
export const ENDCARD_START = 7926; // end card CTA: last 5 s (150 frames), visual only, no new voice
// beat boundaries (shot starts) — use these, never hardcode frame numbers.
export const SETTING = 140;    // shot 2 starts (4.67 s)
export const ACTION = 1519;    // shot 3 starts (50.63 s)
export const SNAP = 3094;      // shot 4 starts (103.13 s)
export const DEADPAN = 4470;   // shot 5 starts = "Luckily" (149.00 s)
export const EXPLAIN = 4654;   // shot 6 starts (155.13 s)
export const CONSEQ = 5736;    // shot 7 starts (191.20 s)
export const CALLBACK = 7400;  // shot 8 starts (246.67 s)
export const D0 = 0; // ground (m)
export const MONA_WALL: V3 = [0, 1.8, -15.5]; // the Mona Lisa's spot on the Salon Carré wall
export const STAIR: V3 = [40, 0, 0]; // the service stairwell
export const PARIS_ST: V3 = [0, 0, 40]; // the Paris street outside the side door
export const POLICE: V3 = [-60, 0, 0]; // the police office
export const DESK_POLICE: V3 = [-60, 0, -2]; // the interrogation desk
export const ROOM: V3 = [60, 0, -40]; // Peruggia's room
export const TRUNK_POS: V3 = [58.5, 0, -41]; // the wooden trunk (in front of the bed)
export const BED_POS: V3 = [62, 0, -42.5]; // Peruggia's bed
export const DESK_ROOM: V3 = [57, 0, -39]; // Peruggia's little writing desk
export const FLORENCE: V3 = [0, 0, -80]; // the Florence gallery
export const TABLE_FLORENCE: V3 = [0, 0, -80]; // the examination table
export const COURT: V3 = [-60, 0, -80]; // the courtroom
export const JUDGE_BENCH: V3 = [-60, 0, -86]; // the judge's bench
export const MODERN: V3 = [0, 0, -140]; // the modern Louvre hall
export const MONA_MODERN: V3 = [0, 1.95, -152.5]; // the Mona Lisa behind bulletproof glass (case moved 3 m closer + painting scaled 2.2x in world.ts so it READS at 20+ m; was [0,1.8,-155.5] — a 0.93 m panel 25 m away was unreadable)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- story beats (frames at 30 fps, from words.json via difflib) ----------------
export const EARTH = 117;      // "Earth." 3.90 s — hook punch word (Peruggia lifts + kick)
export const MONA = 161;       // "Mona" 5.36 s — the painting is named
export const PLAN = 1487;      // "plan." 49.58 s — "And he had a plan"
export const STOREROOM = 1616; // "storeroom" 53.88 s — he slips into the storeroom
export const HOOKS = 1999;     // "hooks," 66.62 s — lifted off its four hooks
export const STAIRWELL = 2041; // "stairwell." 68.04 s — carried to the service stairwell
export const SMOCK = 1946;     // "smock," 64.86 s — "in his white workman's smock"
export const SMOCK2 = 2165;    // "smock." 72.16 s — hid the panel under his smock
export const PARIS = 2261;     // "Paris." 75.36 s — out into the streets of Paris
export const BEROUD = 2374;    // "Béroud" ~79.14 s — Béroud finds the empty wall
export const WALL = 2476;      // "wall" 82.54 s — a bare patch of wall
export const GONE = 2558;      // "gone." 85.28 s — "The Mona Lisa was gone" (kick)
export const COLOSSAL = 2849;  // "colossal" 94.98 s — "the most colossal crime"
export const APOLLINAIRE = 3304; // "Apollinaire" 110.14 s — the poet is arrested
export const PICASSO = 3439;   // "Picasso," 114.64 s — then Picasso too
export const NEWSPAPERS = 3874; // "newspapers." 129.12 s — learned it from the newspapers
export const TRUNK = 4200;     // "trunk" 140.00 s — the wooden trunk, false bottom (cutaway)
export const MONTHS = 4329;    // "months." 144.30 s — twenty-eight months
export const LUCKILY = 4470;   // "Luckily" 149.00 s — start of the deadpan
export const UNLUCKILY = 4548; // "Unluckily" 151.60 s — record scratch, music stops
export const RUMOUR = 5227;    // "rumor." 174.22 s — a painting is like a rumour
export const GERI = 5900;      // "Geri" 196.66 s — the letter reaches Alfredo Geri
export const LIRE = 6070;      // "lire." 202.32 s — five hundred thousand lire
export const POGGI = 6382;     // "Poggi," 212.72 s — Giovanni Poggi examines the panel
export const ARRESTED2 = 6548; // "arrested" 218.26 s — Peruggia arrested in Florence (kick)
export const THOUSAND = 6682;  // "thousand" 222.74 s — thirty thousand people
export const TRIAL = 6902;     // "trial." 230.08 s — stood trial in Florence
export const SENTENCED = 7066; // "sentenced" 235.52 s — sentenced to one year
export const SEVEN = 7177;     // "seven" 239.24 s — cut to seven months
export const QUEUE = 7613;     // "queue" 253.76 s — tens of thousands queue
export const MYSTERY = 7941;   // "mystery." 264.70 s — "a mystery"
export const DISAPPEARED = 8048; // "disappeared." 268.26 s — final word (kick)

// ---------------- beat boundaries (frames) ----------------
// Hook 0-140 | Setting 140-1519 | Action 1519-3094 | Snap 3094-4470 |
// Deadpan 4470-4654 | Explanation 4654-5736 | Consequence 5736-7400 | Callback 7400-8076

// ---------------- animated world state (0..1, no pop-in anywhere) ----------------
/** the painting lifts off the wall in the hook at "Earth" (EARTHf), over 12 f */
export const liftU = (f: number) => smooth((f - EARTH) / 12);
/** the painting lifts off its four hooks at "hooks" (HOOKSf), over 12 f */
export const offWallU = (f: number) => smooth((f - HOOKS) / 12);
/** the painting slides under Peruggia's smock at "smock." (SMOCK2f), over 12 f */
export const hideSmockU = (f: number) => smooth((f - SMOCK2) / 12);
/** the trunk's false bottom lifts in the cutaway at "trunk" (TRUNKf), over 24 f */
export const trunkU = (f: number) => smooth((f - TRUNK) / 24);
/** the gavel bangs at "sentenced" (SENTENCEDf): one 12 f down-up thump */
export const gavelU = (f: number) => smooth((f - SENTENCED) / 6) * (1 - smooth((f - (SENTENCED + 6)) / 6));
/** Peruggia WALKS FORWARD +x through the gallery in his smock (S2b), 914f -> 1314f */
export const peruggiaWalkAt = (f: number): { x: number; z: number; moving: boolean } => {
  const u = smooth((f - 914) / 400);
  return { x: -10 + 14 * u, z: 2, moving: u < 0.995 };
};
/** Peruggia WALKS FORWARD -z toward the wall (S3b), 1616f -> 1916f */
export const peruggiaApproachAt = (f: number): { x: number; z: number; moving: boolean } => {
  const u = smooth((f - STOREROOM) / 300);
  return { x: 0, z: -6 - 7.5 * u, moving: u < 0.995 };
};
/** Peruggia WALKS FORWARD +x on the Paris street (S3e), 2165f -> 2261f */
export const peruggiaStreetAt = (f: number): { x: number; z: number; moving: boolean } => {
  const u = smooth((f - SMOCK2) / 96);
  return { x: -2 + 6 * u, z: 40, moving: u < 0.995 };
};
/** gallery visitors walking FORWARD +x along the Salon Carré (S2a, S3g) */
export const travelerAt = (f: number, k: number, f0: number): { x: number; z: number; moving: boolean } => {
  const u = smooth((f - (f0 + k * 24)) / 420);
  return { x: -22 + k * 4 + 26 * u, z: 6 + (k % 2) * 1.4, moving: u < 0.98 };
};
/** Parisians walking FORWARD +x on the street (S3e) */
export const parisWalkerAt = (f: number, k: number, f0: number): { x: number; z: number; moving: boolean } => {
  const u = smooth((f - (f0 + k * 20)) / 360);
  return { x: -24 + k * 5 + 30 * u, z: 42 + (k % 2) * 1.5, moving: u < 0.98 };
};
/** the modern queue: two lines of visitors facing the painting (S8a/S8b) — centred
 *  on the approach to the glass case so the wide shot reads as a QUEUE, not strays */
export const queueAt = (k: number): { x: number; z: number } => {
  const row = k % 2, n = Math.floor(k / 2);
  return { x: -2 + row * 2.5, z: -136 - n * 3.0 };
};

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night";
export type Crowd = "hook" | "setting" | "action" | "snap" | "deadpan" | "explain" | "consequence" | "callback";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 140, light: "day", crowd: "hook", tau: (t) => t },        // hook: STOP SCROLL — Peruggia lifts the little painting off the wall
  { id: 2, a: 140, b: 1519, light: "day", crowd: "setting", tau: (t) => t },  // setting: the painting among hundreds, the glass case, the plan
  { id: 3, a: 1519, b: 3094, light: "day", crowd: "action", tau: (t) => t },  // action: storeroom, the lift, the stairwell, Paris, Béroud, the crowd
  { id: 4, a: 3094, b: 4470, light: "day", crowd: "snap", tau: (t) => t },    // snap: Apollinaire, Picasso, Peruggia lies, the trunk cutaway
  { id: 5, a: 4470, b: 4654, light: "day", crowd: "deadpan", tau: (t) => t }, // deadpan: Luckily / Unluckily (record scratch)
  { id: 6, a: 4654, b: 5736, light: "day", crowd: "explain", tau: (t) => t }, // explanation: the empty wall, the letter
  { id: 7, a: 5736, b: 7400, light: "golden", crowd: "consequence", tau: (t) => t }, // consequence: Florence, the arrest, the trial
  { id: 8, a: 7400, b: TOTAL, light: "golden", crowd: "callback", tau: (t) => t }, // callback: the modern Louvre, the queue, bulletproof glass
];
/** crossfades (frames) at place/time changes; longer (18 f) at the callback echo */
export const XFADE: Record<number, number> = { 2: 8, 3: 8, 4: 8, 5: 8, 6: 8, 7: 8, 8: 18 };
export const FLASH_AT = 140;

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

// ---- framings (16:9 LANDSCAPE: characters still 60-70% of frame height in medium/close-up,
// cameras closer rather than wider) ----
// S1 hook — STOP SCROLL. Peruggia in his white smock lifts the little painting off the
// Salon Carré wall from frame 0, tense face, the gold-framed Titian + Correggio behind.
// Camera 3.7 m back, look at his body centre (y 1.1): the ~1.6 m drawn character fits
// at ~60-70% frame height (measured 48% at the old 4.97 m camera). The painting lifts
// to his SIDE (world.ts inHands [1.9,1.0,-14.2]), never behind his head.
const S1a = (f: number) => dolly([0.8, 1.75, -11.0], [0.45, 1.1, -14.6], pushK(f, 0, 0.0006), { fov: 38 });
// S2 setting: the gallery wide (the painting one among hundreds), then Peruggia WALKS
// FORWARD in his smock (tracking), then the plan close-up
const S2a = (f: number) => dolly([0, 5, -2], [0, 2, -15.5], pushK(f, 165, 0.0012), { fov: 54 });
const S2b = (f: number) => { // TRACKING: the camera glides +x WITH Peruggia (same 14 m over 400 f as peruggiaWalkAt)
  const u = smooth((f - 914) / 400);
  return dolly([-10 + 14 * u, 2.2, 6], [-8 + 14 * u, 1.2, 2], 1, { fov: 46 });
};
const S2c = (f: number) => dolly([0.5, 2.0, -10.5], [0, 1.3, -14.2], pushK(f, PLAN, 0.0015), { fov: 42 }); // look y 1.3 + camera 0.5 m back: the old framing (look y 1.5, 3.3 m) cut his feet
// S3 action: the storeroom nook, the walk to the wall, the lift close-up, the
// stairwell, the Paris street, Béroud at the empty wall, the staring crowd
const S3a = (f: number) => dolly([11, 2, -10], [14, 1.3, -14.5], pushK(f, ACTION, 0.0012), { fov: 46 });
const S3b = (f: number) => { // SIDE TRACKING: the camera glides -z BESIDE Peruggia toward the wall (same 7.5 m over 300 f as peruggiaApproachAt; side view so his walk reads forward, not moonwalking)
  const u = smooth((f - STOREROOM) / 300);
  return dolly([5, 2.2, -6 - 7.5 * u], [0, 1.2, -6 - 7.5 * u], 1, { fov: 46 });
};
const S3c = (f: number) => dolly([1.5, 2.0, -11.0], [0, 1.3, -15.4], pushK(f, HOOKS, 0.0015), { fov: 42 }); // look y 1.3 + camera back: the old framing (look y 1.7, 2.7 m) cut his feet at the end of the lift
const S3d = (f: number) => dolly([36, 2.2, 4], [40, 1.2, 0], pushK(f, STAIRWELL, 0.0012), { fov: 46 });
const S3e = (f: number) => { // TRACKING: the camera glides +x WITH Peruggia on the Paris street (same 6 m over 96 f as peruggiaStreetAt)
  const u = smooth((f - SMOCK2) / 96);
  return dolly([-2 + 6 * u, 2.2, 44.5], [-2 + 6 * u, 1.2, 40], 1, { fov: 46 });
};
const S3f = (f: number) => dolly([0, 2.0, -10], [-0.6, 1.0, -14.5], pushK(f, PARIS, 0.0006), { fov: 44 }); // Béroud WHOLE (was look y 1.7 at 3.2 m — cut him at the waist, witnesses out of frame); slow push 0.0006 so the 297 f run never creeps closer than 3.2 m
const S3g = (f: number) => dolly([-6, 3, -8], [0, 1.8, -15], pushK(f, GONE, 0.0012), { fov: 50 });
// S4 snap: the police office — Apollinaire, then Picasso, then Peruggia lying with a
// smile — then a hard cut to the trunk cutaway in his room
const S4a = (f: number) => dolly([-57, 3.2, 2.0], [-60, 0.9, -2.5], pushK(f, SNAP, 0.0002), { fov: 46 }); // HIGH slow shot looking down over the desk: the old low camera (-56,2.2,3.5) pushed to 1.9 m from the desk — the desk filled the frame, hid the suspect's body and the policeman was out of frame
const S4d = (f: number) => dolly([55, 2.5, -36], [58.5, 0.8, -41], pushK(f, TRUNK, 0.0006), { fov: 46 }); // slow push 0.0006: the old 0.0012 crept to 2.5 m from Peruggia by f4470
// S5 deadpan: Peruggia in his room, a small smile (Luckily) — then the record scratch:
// the same room, his face falls (Unluckily)
const S5a = (f: number) => dolly([57, 2.2, -36.5], [60, 1.4, -40], pushK(f, LUCKILY, 0.0015), { fov: 44 });
const S5b = (f: number) => dolly([58.5, 2, -37.5], [60, 1.4, -40], pushK(f, UNLUCKILY, 0.0015), { fov: 44 });
// S6 explanation: high angle over the Salon Carré (the empty wall + the staring crowd),
// then the letter: Peruggia writing at his little desk
const S6a = (f: number) => dolly([0, 12, -4], [0, 0, -12], pushK(f, EXPLAIN, 0.0012), { fov: 50 });
const S6b = (f: number) => dolly([54.5, 2.2, -35.5], [57.5, 1.1, -39], pushK(f, RUMOUR, 0.0004), { fov: 46 }); // slow push 0.0004: the old 0.0012 crept to 1.6 m from seated Peruggia by f5736 — giant cut-off head in the crossfade
// S7 consequence (golden): Florence — Geri + Poggi examine the little panel on the
// table; the arrest + the 30,000 crowd; the courtroom, the gavel
const S7a = (f: number) => dolly([6, 2.6, -72], [0, 1.3, -80], pushK(f, CONSEQ, 0.0004), { fov: 46 }); // camera + Peruggia moved: the old camera (4,-74) stood 2.1 m from Peruggia (3.5,-76) — giant cut-off head in S7a and in the f5736 crossfade
const S7b = (f: number) => dolly([5.5, 2.2, -76], [2.5, 1.3, -80.5], pushK(f, POGGI, 0.0012), { fov: 46 }); // the arrest medium: Peruggia + 2 police at (2.5,-80), crowd behind — the old camera (-8,-72) put a crowd member 1 m from the lens
const S7b2 = (f: number) => dolly([0, 2.0, -83.5], [0, 1.6, -88], pushK(f, THOUSAND, 0.0012), { fov: 46 }); // the painting on its easel, 4.5 m away so the little panel READS, crowd flanking it
const S7c = (f: number) => dolly([-56, 2.2, -74], [-60, 1.4, -84], pushK(f, TRIAL, 0.0006), { fov: 46 }); // slow push 0.0006: the old 0.0012 crept to 2.7 m from Peruggia by f7400 and cut his feet
// S8 callback (golden): the modern Louvre wide — the painting behind bulletproof glass,
// the long queue; then the camera glides past the queue toward the painting.
// S8a looks down the queue (centred on it, not from the side — the first framing put
// the queue at the frame edge and a visitor 6 m from the lens, cut at the knees).
// S8b glides at z=-131, 5 m in front of the queue's first row, so nobody looms cut-off.
const S8a = (f: number) => dolly([8, 3.5, -132], [-1, 1.6, -148], pushK(f, CALLBACK, 0.0006), { fov: 54 });
const S8b = (f: number) => { // slow lateral glide past the queue (14 m over 135 f)
  const u = smooth((f - MYSTERY) / 135);
  return dolly([-8 + 14 * u, 2.4, -131], [-6 + 14 * u, 1.7, -152], 1, { fov: 48 });
};

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
  ],
  2: [
    { f: 140, s: S2a },
    { f: 914, dur: 30, s: S2b }, // tracking: camera walks WITH Peruggia
    { f: 1487, cut: true, s: S2c }, // hard cut: walking -> the plan close-up
  ],
  3: [
    { f: 1519, s: S3a },
    { f: 1616, cut: true, s: S3b }, // hard cut: storeroom -> the walk to the wall
    { f: 1999, cut: true, s: S3c }, // hard cut: walking -> the lift close-up
    { f: 2041, cut: true, s: S3d }, // hard cut: gallery -> the service stairwell
    { f: 2165, cut: true, s: S3e }, // hard cut: stairwell -> the Paris street
    { f: 2261, cut: true, s: S3f }, // hard cut: street -> Béroud at the empty wall
    { f: 2558, dur: 28, s: S3g }, // same hall: glide, not cut (Béroud -> the staring crowd)
  ],
  4: [
    { f: 3094, s: S4a },
    { f: 4200, cut: true, s: S4d }, // hard cut: police office -> the trunk cutaway
  ],
  5: [
    { f: 4470, s: S5a },
    { f: 4548, cut: true, s: S5b }, // hard cut: smile -> face falls (record scratch)
  ],
  6: [
    { f: 4654, s: S6a },
    { f: 5227, cut: true, s: S6b }, // hard cut: high angle -> the letter close-up
  ],
  7: [
    { f: 5736, s: S7a },
    { f: 6382, cut: true, s: S7b }, // hard cut: the examination -> the arrest
    { f: 6682, cut: true, s: S7b2 }, // hard cut: the arrest -> the painting on its easel
    { f: 6902, cut: true, s: S7c }, // hard cut: Florence -> the courtroom
  ],
  8: [
    { f: 7400, s: S8a },
    { f: 7941, dur: 28, s: S8b }, // lateral glide past the queue
  ],
};

// impact kicks: the hook punch on "Earth" (117f), "gone" (2558f), the Florence
// arrest (6548f), the final word "disappeared" (8048f).
// Flip sign every frame, decay over 7 f each.
const KICKS: [number, number][] = [
  [EARTH / FPS, 0.4],
  [GONE / FPS, 0.5],
  [ARRESTED2 / FPS, 0.5],
  [DISAPPEARED / FPS, 0.4],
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
