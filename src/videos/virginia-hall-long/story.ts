// Timeline of the Virginia Hall long — "The Spy With the Wooden Leg the Nazis Could Never Catch."
// (Long 6, True Toon Tales). Virginia Hall (1906-1982), Baltimore: rejected by the
// Foreign Service ("no women"), lost her left leg below the knee in a 1933 hunting
// accident in Turkey, fitted a 7-pound wooden leg she named "Cuthbert". 1941: first
// woman SOE agent to live in France (cover: New York Post reporter, Lyon), built the
// "Heckler" network. The Gestapo called her "the most dangerous of all Allied spies";
// Klaus Barbie ("the Butcher of Lyon") plastered wanted posters for "the limping lady".
// She planned the Mauzac escape: 12 agents out in 12 minutes. Nov 1942: fled over the
// Pyrenees — 50 miles in snow in 3 days on her wooden leg — arrested in Spain for 20
// days. 1944: back in France with the OSS, disguised as a 60-year-old peasant woman,
// led thousands of Resistance fighters before D-Day: derailed a freight train, blew up
// 4 bridges, killed 150 Nazi soldiers, captured 500. Distinguished Service Cross 1945.
// Died 1982; the CIA named its training centre the Virginia Hall Expeditionary Center.
// LONG 16:9, 1920x1080, 30 fps, 6781 frames (226.035 s voice x 30 fps, from words.json).
// All word-frame constants below were derived from words.json by aligning
// narration.txt with difflib — NEVER from word index / 3.1. Shots timed to the voice
// words; camera grammar (skill 3 Des 2026: Animasi & Gaya Kamera): push-in per beat
// (hook + tension 6-10%/s, calm beats slow creep), pull-out reveal for the establish,
// tracking with 12 f lag + look-ahead, smootherstep glides 24-32 f, 8 f dissolves
// (XFADE) at shot boundaries, hard cuts only at story beats, impacts are 7-frame
// kicks that flip sign every frame, no hand-held float. Every visual reaction lands
// 0-3 f before its word. Whisper heard "Lyon" as "Leon", "Mauzac" as "Mausack",
// "fifty" as "50", "D-Day" as "D -Day" — timings below already mapped from narration.txt.
//
// KUALITAS REFERENSI — VIDEO ES PUTER (Kondo, 2 Des 2026): round smooth shapes
// (sphere tree canopies, big round character heads + full round bodies, high-segment
// cylinders), characters BIG in frame (medium/close-up dominant, 60-70% frame height
// in 16:9 too — cameras closer, not wider), warm soft light, harmonious palette,
// CLEAN cutaways, cameras wide -> medium -> close-up -> cutaway -> high angle ->
// golden hour. No sharp boxes, no facets.
//
// WORLD LAYOUT (metres, y=0 ground, front faces +z):
// - Zone A — the town square at the origin: college building on the back wall,
//   café terrace (tables, radio, posters), houses, round trees, lamp posts.
//   Plays Baltimore college (S2a) AND the Lyon café (S3a/S3b).
// - Zone B — the Mauzac prison gate at (40,0,0): stone walls, iron gate, watchtower.
// - Zone C — the countryside at (0,0,40): grassy field, round trees, a road with a
//   German checkpoint (barrier + sandbags), a railway line + bridge at (0,0,44).
// - Zone D — the office at (-60,0,0): desk + chairs. Plays the Foreign Service
//   office (S2b, "No women") AND Barbie's Gestapo office (S3c, the poster).
// - Zone E — the farmhouse room at (60,0,-40): bed (hospital, S2d) + radio table +
//   map table (Resistance HQ, S7a) + the deadpan room (S5) + the disguise (S6a).
// - Zone F — the Pyrenees at (0,0,-80): white snow ground, snowy pines, round snowy
//   peaks, the climb (S1 hook + S4b) and the Spanish arrest at its south edge.
// - Zone G — the ceremony hall at (-60,0,-80): the Distinguished Service Cross (S7d).
// - Zone H — the CIA centre at (0,0,-140): modern building + name plaque, golden hour.
// Pillars stand ONLY at the positions listed in PILLARS (world.ts) — every pillar
// is >= 5 m from every camera path and >= 2.5 m from every look-ray (Video 17
// lesson: a trunk 1.3 m from the camera swept a dark void across the frame).
// Verified by ~/workspace/cartoon-shorts-10/virginia-hall-long/check-clearance.py.
//
// RIG CHECK (every script action: BISA, or "Stage it as" — skill 3d-video-studio):
// - "She climbed fifty miles over snowy mountains on a wooden leg" -> hook: CLOSE-UP
//   Virginia limping through snow, the wooden leg visible, tense face — BISA
//   (Virginia card "determined" + wooden-leg prop at her side + snow + peaks).
// - "She studied at Radcliffe and Barnard" -> Virginia young before the college
//   building, books in hand — BISA (college + book prop).
// - "the answer was simple. No women" -> the office: Virginia at the desk, the
//   official shaking his head — BISA (desk + official card).
// - "Her shotgun slipped. She shot herself in the foot" -> the Turkey field: the
//   shotgun falls to the ground, Virginia sits clutching her leg, shocked — BISA
//   ("Stage it as": shotgun prop falls + Virginia sits clutching her leg, NO
//   blood/wound drawn).
// - "doctors had to cut off her left leg" -> the hospital: Virginia in bed, the
//   doctor beside her — BISA (bed + doctor card; dissolve to the result —
//   Virginia with her wooden leg).
// - "She gave it a name. She called it Cuthbert" -> close-up of the wooden leg on
//   the bedside table — BISA (wooden-leg prop big in frame; "Stage it as":
//   close-up of the leg, not the written name).
// - "she became the first woman agent to live in France" -> the Lyon café: Virginia
//   as a reporter, notebook + radio — BISA (notebook prop + reporter hat).
// - "she built a spy network called Heckler... Couriers on bicycles" -> the café:
//   Virginia at the radio table, couriers walking briskly past — BISA (radio prop
//   + walking couriers; "Stage it as": couriers on foot with satchels, no bikes).
// - "They called her the most dangerous of all Allied spies" -> the Gestapo office:
//   Barbie points at the wanted poster — BISA (poster prop + Barbie card + desk).
// - "put her face on wanted posters all over France" -> the square: a soldier
//   pastes a poster on the wall, Virginia walks past — BISA (poster prop + soldier).
// - "she planned a prison break at Mauzac. Twelve agents... out — in twelve
//   minutes" -> the prison gate: 12 agents run out of the gate, Virginia points
//   from a distance — BISA (gate + 12 crowd cards running forward + Virginia).
// - "German troops marched into the whole of France" -> the road: a column of
//   German soldiers marches forward — BISA (marching crowd + truck).
// - "She headed south, for the Pyrenees... Fifty miles, over the passes, in deep
//   snow" -> the climb: Virginia limps forward UP the snowy slope, pines + peaks
//   — BISA (walk cycle forward up the slope + snow + pines).
// - "She radioed London that Cuthbert was giving her trouble" -> Virginia at the
//   radio in the snow, holding the handset — BISA (radio prop + Virginia).
// - "Spanish police arrested her and locked her up for twenty days" -> the Spanish
//   side: Spanish police take Virginia, a cell door — BISA (police cards +
//   Virginia + cell).
// - "Luckily for Virginia, the Spanish let her go" -> the cell gate opens, Virginia
//   walks out — BISA (gate + Virginia walking forward).
// - "she came back to France as... a sixty-year-old peasant woman" -> Virginia in
//   disguise: grey hair, shawl, basket — BISA (second character card "old woman"
//   + basket prop).
// - "Nobody stops an old woman. Nobody searches her basket" -> old Virginia hobbles
//   past the German checkpoint, soldiers ignore her — BISA (checkpoint + soldiers
//   + old Virginia walking forward).
// - "Her teams derailed a freight train. They blew up four bridges" -> the railway:
//   the freight train tilts off the rails + the bridge explodes (smoke + burst)
//   — BISA (train prop tilted + bridge + burst fx).
// - "They killed a hundred and fifty Nazi soldiers, and captured five hundred
//   more" -> Resistance fighters with German soldiers surrendering, hands up —
//   BISA (Resistance crowd + surrendering soldiers).
// - "America gave her the Distinguished Service Cross" -> the ceremony: an officer
//   pins the medal on Virginia's chest — BISA (officer card + medal prop).
// - "the CIA's training centre... is called the Virginia Hall Expeditionary
//   Center" -> callback: the modern CIA building + name plaque, golden hour —
//   BISA (building + plaque prop + visitors).
//
// TABEL KONTINUITAS (every change happens ON SCREEN in the named setup):
// - the wooden leg Cuthbert: Virginia's leg (S2c/S2d) -> on the bedside table
//   (S2d) -> at Virginia's side in the snow (S1, S4b) -> the old woman's limp
//   (S6b, her disguise).
// - the wanted poster "the limping lady": put up by Barbie (S3c) -> pasted on the
//   square wall (S3d) -> never catches her (S8).
// - the radio: on the café table (S3a/S3b) -> in the snow (S4b, "Cuthbert is
//   giving me trouble") -> on the HQ map table (S7a).
// - the basket: carried by old Virginia (S6a) -> past the checkpoint (S6b).
// - the train: whole on the rails (S7a) -> derailed + tilted (S7b) -> the bridge:
//   whole (S7a) -> exploded (S7b).
// - Virginia: student (S2a) -> rejected diplomat (S2b) -> hunter (S2c) -> patient
//   (S2d) -> reporter/spy (S3) -> fugitive (S4) -> old peasant woman (S6) ->
//   Resistance commander (S7) -> medal recipient (S7d).
// - the crowd: students -> café visitors -> German column -> 12 escaping agents
//   -> Resistance fighters -> surrendering soldiers -> ceremony guests -> CIA visitors.
export const FPS = 30;
export const TOTAL = 6781; // 226.035 s voice x 30 fps (from words.json, incl. CTA voice)
export const ENDCARD_START = 6631; // end card CTA: last 5 s (150 frames); CTA voice (subscribe/like/share) plays over it
// beat boundaries (shot starts) — use these, never hardcode frame numbers.
export const SETTING = 139;    // shot 2 starts (4.62 s)
export const ACTION = 1288;    // shot 3 starts (42.95 s)
export const SNAP = 2703;      // shot 4 starts (90.09 s)
export const DEADPAN = 3816;   // shot 5 starts = "Luckily" (127.21 s)
export const EXPLAIN = 3958;   // shot 6 starts (131.95 s)
export const CONSEQ = 5147;    // shot 7 starts (171.57 s)
export const CALLBACK = 5921;  // shot 8 starts (197.37 s)
export const D0 = 0; // ground (m)
export const COLLEGE: V3 = [0, 0, -15.5]; // the college building on the square's back wall
export const OFFICE: V3 = [-60, 0, 0]; // the office (Foreign Service / Gestapo)
export const DESK_OFFICE: V3 = [-60, 0, -2]; // the office desk
export const FIELD: V3 = [0, 0, 40]; // the Turkey hunting field / countryside
export const FARMHOUSE: V3 = [60, 0, -40]; // the farmhouse room (hospital / HQ / deadpan)
export const BED_POS: V3 = [62, 0, -42.5]; // the hospital bed
export const LEG_TABLE: V3 = [57, 0, -39]; // the bedside table with the wooden leg
export const RADIO_TABLE: V3 = [57, 0, -41]; // the radio table in the farmhouse
export const PRISON: V3 = [40, 0, 0]; // the Mauzac prison gate
export const GATE_POS: V3 = [40, 0, 2]; // the prison gate itself
export const SNOW: V3 = [0, 0, -80]; // the snowy mountains
export const CLIMB_START: V3 = [0, 0, -74]; // where the climb begins
export const CLIMB_END: V3 = [0, 0, -86]; // where the climb ends (Spanish side)
export const CHECKPOINT: V3 = [0, 0, 40]; // the German checkpoint on the country road
export const RAIL: V3 = [0, 0, 44]; // the railway line + bridge
export const HQ_TABLE: V3 = [60, 0, -40]; // the Resistance map table
export const CEREMONY: V3 = [-60, 0, -80]; // the medal ceremony hall
export const CIA: V3 = [0, 0, -140]; // the CIA centre
export const PLAQUE: V3 = [0, 1.95, -152.5]; // the Virginia Hall name plaque
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- story beats (frames at 30 fps, from words.json via difflib) ----------------
export const NIGHT = 117;      // "night." 3.90 s — hook punch word (Virginia climbs + kick)
export const BALTIMORE = 211;  // "Baltimore," 7.04 s — where she was born
export const DIPLOMAT = 444;   // "diplomat." 14.80 s — her dream
export const WOMEN = 571;      // "women." 19.04 s — "No women" (the rejection)
export const TURKEY = 771;     // "Turkey," 25.70 s — the hunting trip
export const SHOT = 866;       // "shot" 28.88 s — she shot herself in the foot
export const CUTHBERT = 1159;  // "Cuthbert." 38.62 s — she named her wooden leg
export const SOE = 1385;       // "Executive" 46.17 s — Special Operations Executive
export const LYON = 1680;      // "Lyon," 55.99 s — her base in France
export const HECKLER = 1742;   // "Heckler." 58.07 s — her spy network
export const DANGEROUS = 2098; // "dangerous" 69.95 s — "the most dangerous of all Allied spies"
export const BARBIE = 2168;    // "Barbie," 72.27 s — the Butcher of Lyon
export const LIMPING = 2373;   // "limping" 79.09 s — "the limping lady"
export const MAUZAC = 2521;    // "Mauzac." 84.03 s — the prison break
export const TWELVE = 2638;    // "twelve" 87.93 s — twelve agents out
export const MINUTES = 2676;   // "minutes." 89.19 s — in twelve minutes
export const PYRENEES = 2990;  // "Pyrenees" 99.67 s — the mountains
export const FIFTY = 3075;     // "Fifty" 102.49 s — fifty miles over the passes
export const TROUBLE = 3268;   // "trouble." 108.93 s — "Cuthbert was giving her trouble"
export const ELIMINATED = 3382; // "eliminated." 112.75 s — "have him eliminated"
export const SPANISH = 3552;   // "Spanish" 118.41 s — the Spanish police arrest her
export const TWENTY = 3778;    // "days." 125.95 s — locked up for twenty days
export const LUCKILY = 3816;   // "Luckily" 127.21 s — start of the deadpan
export const UNLUCKILY = 3891; // "Unluckily" 129.71 s — record scratch, music stops
export const MAGICIAN = 4253;  // "magician's" 141.77 s — a spy is like a magician's trick
export const SIXTY = 4586;     // "sixty-year-old" 152.87 s — the peasant-woman disguise
export const GRANDMOTHER = 4732; // "grandmother." 157.75 s — like any old grandmother
export const BASKET = 4932;    // "basket." 164.41 s — "Nobody searches her basket"
export const DDAY = 5370;      // "D-Day," 179.01 s — in the months before D-Day
export const TRAIN = 5492;     // "train." 183.05 s — derailed a freight train
export const BRIDGES = 5528;   // "bridges." 184.27 s — blew up four bridges
export const CAPTURED = 5608;  // "captured" 186.93 s — captured five hundred more
export const CROSS = 5739;     // "Cross" 191.29 s — the Distinguished Service Cross
export const DIED = 5934;      // "died" 197.81 s — Virginia Hall died in 1982
export const CENTER = 6269;    // "Center." 208.97 s — the Virginia Hall Expeditionary Center
export const CAUGHT = 6476;    // "caught" 215.87 s — "they never caught her" (kick)
export const WOOD = 6616;      // "wood." 220.55 s — final word (kick)

// ---------------- beat boundaries (frames) ----------------
// Hook 0-138 | Setting 138-1287 | Action 1287-2700 | Snap 2700-3816 |
// Deadpan 3816-3958 | Explanation 3958-5147 | Consequence 5147-5921 | Callback 5921-6781

// ---------------- animated world state (0..1, no pop-in anywhere) ----------------
/** the shotgun falls in the Turkey field at "shot" (SHOTf), over 12 f */
export const shotgunU = (f: number) => smooth((f - SHOT) / 12);
/** the wooden leg is revealed on the bedside table at "Cuthbert" (CUTHBERTf), over 12 f */
export const legU = (f: number) => smooth((f - CUTHBERT) / 12);
/** the prison gate swings open at "Mauzac" (MAUZACf), over 24 f */
export const gateU = (f: number) => smooth((f - MAUZAC) / 24);
/** the bridge explodes at "bridges" (BRIDGESf): burst over 18 f */
export const blastU = (f: number) => smooth((f - BRIDGES) / 18);
/** the train tilts off the rails at "train" (TRAINf), over 24 f */
export const trainU = (f: number) => smooth((f - TRAIN) / 24);
/** the medal is pinned at "Cross" (CROSSf), over 12 f */
export const medalU = (f: number) => smooth((f - CROSS) / 12);
/** Virginia LIMPS FORWARD -z up the snowy Pyrenees slope (S4b), 2990f -> 3552f.
 *  The limp: a slower, uneven walk — the body travels 12 m while the walk phase
 *  advances in short steps, never a treadmill. */
export const virginiaClimbAt = (f: number): { x: number; z: number; moving: boolean } => {
  const u = smooth((f - PYRENEES) / 562);
  return { x: 0, z: -74 - 12 * u, moving: u < 0.995 };
};
/** the German column marches FORWARD +x on the country road (S4a), 2700f -> 2990f */
export const germanMarchAt = (f: number, k: number, f0: number): { x: number; z: number; moving: boolean } => {
  const u = smooth((f - (f0 + k * 18)) / 280);
  return { x: -24 + k * 4 + 26 * u, z: 38 + (k % 2) * 1.5, moving: u < 0.98 };
};
/** the 12 Mauzac agents run FORWARD +z out of the prison gate (S3e), 2521f -> 2700f.
 *  QA round 2: the old +x run sent them THROUGH the east wall (x=46) — the gate is
 *  on the SOUTH wall (z=5, gap x38.75-41.25), so they must run +z, lanes x39-41. */
export const agentsEscapeAt = (f: number, k: number): { x: number; z: number; moving: boolean } => {
  const u = smooth((f - (MAUZAC + k * 8)) / 150);
  return { x: 39 + (k % 3), z: 0 + 12 * u, moving: u < 0.98 };
};
/** Lyon couriers walk briskly FORWARD +x past the café (S3b), 1680f -> 2098f */
export const courierAt = (f: number, k: number, f0: number): { x: number; z: number; moving: boolean } => {
  const u = smooth((f - (f0 + k * 30)) / 380);
  return { x: -22 + k * 5 + 26 * u, z: 6 + (k % 2) * 1.4, moving: u < 0.98 };
};
/** old Virginia HOBBLES FORWARD +x past the German checkpoint (S6b), 4586f -> 5147f */
export const oldWomanAt = (f: number): { x: number; z: number; moving: boolean } => {
  const u = smooth((f - SIXTY) / 565);
  return { x: -12 + 20 * u, z: 40, moving: u < 0.995 };
};
/** students walking FORWARD +x across the college square (S2a) */
export const studentAt = (f: number, k: number, f0: number): { x: number; z: number; moving: boolean } => {
  const u = smooth((f - (f0 + k * 24)) / 360);
  return { x: -22 + k * 4 + 26 * u, z: 8 + (k % 2) * 1.4, moving: u < 0.98 };
};
/** the CIA centre visitors: two lines facing the plaque (S8) */
export const ciaQueueAt = (k: number): { x: number; z: number } => {
  const row = k % 2, n = Math.floor(k / 2);
  return { x: -2 + row * 2.5, z: -136 - n * 3.0 };
};

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night";
export type Crowd = "hook" | "setting" | "action" | "snap" | "deadpan" | "explain" | "consequence" | "callback";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 138, light: "day", crowd: "hook", tau: (t) => t },        // hook: STOP SCROLL — Virginia limps through the snow on her wooden leg
  { id: 2, a: 138, b: 1287, light: "day", crowd: "setting", tau: (t) => t },  // setting: Baltimore, "No women", Turkey, the hospital, Cuthbert
  { id: 3, a: 1287, b: 2700, light: "day", crowd: "action", tau: (t) => t },  // action: Lyon, Heckler, Barbie, the poster, Mauzac
  { id: 4, a: 2700, b: 3816, light: "day", crowd: "snap", tau: (t) => t },    // snap: the German march, the Pyrenees climb, the Spanish arrest
  { id: 5, a: 3816, b: 3958, light: "day", crowd: "deadpan", tau: (t) => t }, // deadpan: Luckily / Unluckily (record scratch)
  { id: 6, a: 3958, b: 5147, light: "day", crowd: "explain", tau: (t) => t }, // explanation: the magician's trick, the old woman, the checkpoint
  { id: 7, a: 5147, b: 5921, light: "golden", crowd: "consequence", tau: (t) => t }, // consequence: HQ, the train, the bridges, the medal
  { id: 8, a: 5921, b: TOTAL, light: "golden", crowd: "callback", tau: (t) => t }, // callback: the CIA centre, the plaque, she was never caught
];
/** crossfades (frames) at place/time changes; longer (18 f) at the callback echo */
export const XFADE: Record<number, number> = { 2: 8, 3: 8, 4: 8, 5: 8, 6: 8, 7: 8, 8: 18 };
export const FLASH_AT = 138;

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
// S1 hook — STOP SCROLL. Virginia limps through deep snow in the Pyrenees from frame 0,
// the wooden leg at her side, tense face, snowy peaks behind. Camera 3.7 m back, look
// at her body centre (y 1.1): the ~1.6 m drawn character fits at ~60-70% frame height.
const S1a = (f: number) => dolly([0.8, 0.95, -70.0], [0.45, 1.15, -74.1], pushK(f, 0, 0.002), { fov: 38 }); // PUSH-IN (skill: hook = tension, 6-10%/s; was 0.0006 slow creep) // LOW ANGLE (Sun Kink rule 4): camera below her eyeline, looking up at Virginia against the peaks — pulled back 0.5 m + look lowered so her feet stay whole (QA round 1: feet were cut)
// S2 setting: the college wide, then the office ("No women"), the Turkey field,
// the hospital bed + the wooden leg close-up
const S2a = (f: number) => { // PULL-OUT REVEAL (skill: establish = boom/pull-out): close on the
  const u = glide((f - SETTING) / 240); // college door -> the wide square, over 8 s
  return dolly([0, 3.2 + 1.8 * u, -8 + 6 * u], [0, 2, -15.5], pushK(f, SETTING + 240, 0.0006), { fov: 54 });
};
const S2b = (f: number) => dolly([-57, 3.2, 2.0], [-60, 0.9, -2.5], pushK(f, DIPLOMAT, 0.0012), { fov: 46 }); // PUSH-IN on the rejection (was 0.0004)
const S2c = (f: number) => dolly([0, 3.5, 34], [0, 1.0, 40], pushK(f, TURKEY, 0.0012), { fov: 50 });
const S2d = (f: number) => dolly([54.5, 2.2, -35.5], [57.5, 1.1, -39], pushK(f, CUTHBERT, 0.0015), { fov: 44 });
const S2e = (f: number) => dolly([54.5, 1.9, -36.0], [57, 1.2, -39], pushK(f, 1200, 0.0015), { fov: 40 }); // CUTAWAY (skill: rhythm wide->medium->close-up->CUTAWAY): Cuthbert on the bedside table, ~36% of frame height, for "She called it Cuthbert." (QA batch 4: the 2.9 m pull-back was NOT enough — the leg still filled ~70% and read as a column. Pulled back to ~4 m so leg + table + room context fit. QA batch 5 / surgery-world9: the leg itself now turns to full profile in S2e + slides to the table's near edge — the camera stays at ~4 m.)
// S3 action: the Lyon café, the Heckler couriers, Barbie's office, the poster on the
// square wall, the Mauzac prison gate
const S3a = (f: number) => dolly([4, 2.6, -4], [0, 1.3, -10], pushK(f, ACTION, 0.0012), { fov: 46 });
const S3b = (f: number) => dolly([-6, 3, 2], [0, 1.8, 6], pushK(f, LYON, 0.0012), { fov: 50 });
const S3c = (f: number) => dolly([-57, 3.2, 2.0], [-60, 0.9, -2.5], pushK(f, BARBIE, 0.0015), { fov: 46 }); // PUSH-IN on Barbie pointing at the poster (was 0.0004)
const S3d = (f: number) => dolly([0, 2.0, -10], [-0.6, 1.0, -14.5], pushK(f, LIMPING, 0.0006), { fov: 44 });
const S3e = (f: number) => dolly([40, 3.2, -3.5], [40, 1.3, 5], pushK(f, MAUZAC, 0.0012), { fov: 46 }); // QA round 2: the prison yard is only 12x10 m (x34-46, z-5..5) — the round-1 camera (32,3.2,-4) sat OUTSIDE the west wall staring at stone from 2 m. New camera: inside the yard, north-center, looking south at the gate as the 12 agents stream out through it
// S4 snap: the German column marching, the Pyrenees climb (side tracking), the
// Spanish arrest
const S4a = (f: number) => dolly([-20, 4, 48], [-8, 1.2, 39], pushK(f, SNAP, 0.0012), { fov: 50 }); // QA batch 4: the east camera (14, 3, 34) ALSO looked through the checkpoint — tree (-8,36) + hut (-6,37) + wall hid all 6 soldiers. North-west now: the column marches west->east past the look target, the checkpoint falls behind it in the background
const S4b = (f: number) => { // SIDE TRACKING with LAG + LOOK-AHEAD (skill: tracking follows with
  const u = smooth((f - PYRENEES) / 562); // damping + look-ahead; a small lag feels natural)
  const ul = smooth((f - PYRENEES - 12) / 562); // the camera trails Virginia by 12 f
  return dolly([5, 2.2, -74 - 12 * ul], [0, 1.2, -74 - 12 * u], 1, { fov: 46 }); // look stays on her (ahead of the camera)
};
const S4c = (f: number) => dolly([5, 2.2, -82], [0, 1.2, -86], pushK(f, SPANISH, 0.0012), { fov: 46 });
// S5 deadpan: the farmhouse room, a small smile (Luckily) — then the record scratch:
// the same room, her face hardens (Unluckily — for the Nazis)
const S5a = (f: number) => dolly([57, 2.2, -36.5], [60, 1.4, -40], pushK(f, LUCKILY, 0.0015), { fov: 44 });
const S5b = (f: number) => dolly([58.5, 2, -37.5], [60, 1.4, -40], pushK(f, UNLUCKILY, 0.0015), { fov: 44 });
// S6 explanation: the disguise in the farmhouse, then the checkpoint — old Virginia
// hobbles past the German soldiers
const S6a = (f: number) => dolly([57, 2.2, -36.5], [60, 1.4, -40], pushK(f, EXPLAIN, 0.0012), { fov: 44 });
const S6b = (f: number) => { // TRACKING with a fixed offset behind her: the camera stays
  // 3.5 m behind old Virginia and looks NEARLY LEVEL at her (y 2.6 -> 1.3),
  // so she is whole (~45% of frame) and the checkpoint hut + soldiers +
  // road read BEHIND her. The camera stays SOUTH of the road (z 42) so the
  // train (z 44) stays behind it.
  const u = smooth((f - SIXTY) / 565);
  const hx = -12 + 20 * u; // her x: she hobbles FORWARD +x past the checkpoint
  return dolly([hx - 3.5, 2.6, 42], [hx, 1.3, 40], 1, { fov: 46 }); // QA batch 6 (surgery-world10): the surgery-world9 fix (camera y 4.0, look y 1.0) looked 56 deg DOWN — she was top-down ~25% of frame, the checkpoint invisible (13 m behind her, outside a downward frustum); at f4800 the hut was a flat wall and a soldier was decapitated by the frame edge. A high camera CANNOT show the checkpoint — only a level look from behind her can. (QA batch 4: the path (z 44.5) ran alongside the train (z 44) — a car's roof filled the frame. Moved south to z 42 (road edge), the train falls behind the camera)
};
// S7 consequence (golden): the HQ map table, the derailed train + the blown bridge,
// the surrendering soldiers, the medal ceremony
const S7a = (f: number) => dolly([57, 2.9, -36.5], [63.5, 0.95, -41.5], pushK(f, CONSEQ, 0.0004), { fov: 46 }); // QA round 2: the old camera aimed at the GROUP and the map hid behind Virginia. New camera: closer + higher, aimed at the table itself so the map reads in 1 s
const S7b = (f: number) => dolly([11, 5.0, 30], [0, 1.0, 44], pushK(f, TRAIN, 0.0012), { fov: 50 }); // WIDE DISASTER (Sun Kink rule 4): pulled back + up so the derailed train + trestle + river + smoke column all read
const S7c = (f: number) => dolly([-6, 3, 36], [0, 1.8, 42], pushK(f, CAPTURED, 0.0012), { fov: 50 });
const S7d = (f: number) => dolly([-56, 2.2, -74], [-60, 1.4, -80], pushK(f, CROSS, 0.0006), { fov: 46 });
// S8 callback (golden): the CIA centre wide — the building + the plaque, the visitors;
// then the camera glides past the visitors toward the plaque.
const S8a = (f: number) => dolly([8, 3.5, -132], [-1, 1.6, -148], pushK(f, CALLBACK, 0.0006), { fov: 54 });
const S8b = (f: number) => { // slow lateral glide past the visitors (14 m over 135 f)
  const u = smooth((f - CENTER) / 135);
  return dolly([-8 + 14 * u, 2.4, -131], [-6 + 14 * u, 1.7, -152], 1, { fov: 48 });
};

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
  ],
  2: [
    { f: 139, s: S2a },
    { f: 444, cut: true, s: S2b }, // hard cut: college -> the Foreign Service office
    { f: 771, cut: true, s: S2c }, // hard cut: office -> the Turkey hunting field
    { f: 1159, cut: true, s: S2d }, // hard cut: field -> the hospital bed + Cuthbert
    { f: 1200, cut: true, s: S2e }, // hard cut: hospital wide -> Cuthbert CLOSE-UP (the cutaway)
  ],
  3: [
    { f: 1288, s: S3a },
    { f: 1680, cut: true, s: S3b }, // hard cut: the café -> the Heckler couriers
    { f: 2098, cut: true, s: S3c }, // hard cut: Lyon -> Barbie's Gestapo office
    { f: 2373, cut: true, s: S3d }, // hard cut: office -> the poster on the square wall
    { f: 2521, cut: true, s: S3e }, // hard cut: square -> the Mauzac prison gate
  ],
  4: [
    { f: 2703, s: S4a },
    { f: 2990, cut: true, s: S4b }, // hard cut: the marching column -> the Pyrenees climb
    { f: 3552, cut: true, s: S4c }, // hard cut: the climb -> the Spanish arrest
  ],
  5: [
    { f: 3816, s: S5a },
    { f: 3891, cut: true, s: S5b }, // hard cut: smile -> face falls (record scratch)
  ],
  6: [
    { f: 3958, s: S6a },
    { f: 4586, cut: true, s: S6b }, // hard cut: the disguise -> the checkpoint
  ],
  7: [
    { f: 5147, s: S7a },
    { f: 5492, cut: true, s: S7b }, // hard cut: HQ -> the derailed train + blown bridge
    { f: 5608, cut: true, s: S7c }, // hard cut: the explosion -> the surrendering soldiers
    { f: 5739, cut: true, s: S7d }, // hard cut: the field -> the medal ceremony
  ],
  8: [
    { f: 5921, s: S8a },
    { f: 6269, dur: 28, s: S8b }, // lateral glide past the visitors
  ],
};

// impact kicks: the hook punch on "night" (117f), "twelve minutes" (2676f), the
// bridge explosion (5528f), "they never caught her" (6476f), the final word
// "wood" (6616f). Flip sign every frame, decay over 7 f each.
const KICKS: [number, number][] = [
  [NIGHT / FPS, 0.4],
  [MINUTES / FPS, 0.5],
  [BRIDGES / FPS, 0.5],
  [CAUGHT / FPS, 0.5],
  [WOOD / FPS, 0.4],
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
