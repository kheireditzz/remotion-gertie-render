// Timeline of the Nasseri long — "He Lived in an Airport for 18 Years. He Never Left."
// (Long 4, True Toon Tales). Mehran Karimi Nasseri, Iranian refugee, trapped in
// Terminal 1, Charles de Gaulle Airport, Paris, 26 Aug 1988 – Jul 2006 (18 years):
// no passport, no papers, no country would take him; lived on a red bench, ate at
// McDonald's, was called Sir Alfred; refused the papers when they finally came;
// Spielberg paid $250,000 for his story (The Terminal, 2004); died at CDG 12 Nov 2022.
// LONG 16:9, 1920x1080, 30 fps, 7052 frames (235.08 s voice x 30 fps, from words.json).
// All word-frame constants below were derived from words.json by aligning
// narration.txt with difflib — NEVER from word index / 3.1 (Long 1 lesson: the old
// estimates were wrong). Shots timed to the voice words; camera grammar from the
// skill: continuous slow push-ins (creeping holds), smootherstep glides 24-32 f, big
// reframes are cuts, impacts are 7-frame kicks that flip sign every frame, no
// hand-held float, no whip-pans. Every visual reaction lands 0-3 f before its word.
//
// KUALITAS REFERENSI — VIDEO ES PUTER (Kondo, 2 Des 2026): round smooth shapes
// (sphere tree canopies, big round character heads + full round bodies, high-segment
// cylinders), characters BIG in frame (medium/close-up dominant, 60-70% frame height
// in 16:9 too — cameras closer, not wider), warm soft light, harmonious palette,
// CLEAN cutaways, cameras wide -> medium -> close-up -> cutaway -> high angle ->
// golden hour. No sharp boxes, no facets.
//
// WORLD LAYOUT (metres, y=0 ground, front faces +z):
// - Zone A — Terminal 1 departure lounge at the origin: polished floor x -30..30,
//   z -16..16; GLASS wall at z=+16 with the tarmac + planes outside (z 16..55);
//   back wall z=-16 with the shops (McDonald's counter at (-14,-14), bookshop at
//   (12,-14), departure board at (0,6.5,-15.5)); side walls x=±30; pillars at
//   (±20,±8); rows of red benches — HIS bench at (0,0,2) facing the interior;
//   trolleys + suitcases + letters stacked beside his bench; passport desks at
//   (24,0,-12); check-in counters at (-24,0,-12); conveyor belt at (0,0,6).
// - Zone C — the shelter room at (-60,0,-55): small room (bed at (-62,0,-58),
//   table, chair, window with a plane far away). ~40 m from Zone A.
// - Zone D — Terminal 2 (2022 callback) at (0,0,-100): modern terminal floor
//   x -30..30, z -116..-84; glass wall z=-116 with tarmac + a plane taking off;
//   back wall z=-84 with shops + board; pillars at (±20,-92/-108); his 2022 bench
//   at (0,0,-96); glass towers far at z=-135.
// - Pillars stand ONLY at the positions listed in PILLARS (world.ts) — every pillar
//   is >= 5 m from every camera path and >= 2.5 m from every look-ray (Video 17
//   lesson: a trunk 1.3 m from the camera swept a dark void across the frame).
//   Verified by ~/workspace/cartoon-shorts-10/nasseri-airport-long/check-clearance.py.
//
// RIG CHECK (every script action: BISA, or "Stage it as" — skill 3d-video-studio):
// - "For eighteen years, this man lived inside an airport" -> hook: CLOSE-UP of
//   Nasseri sitting on his red bench, weary face, the departure board + travellers
//   behind him — BISA (Nasseri card "pained" + red bench prop + board + crowd).
// - "with every paper he owned in a single briefcase" -> Nasseri WALKS FORWARD
//   through the terminal carrying his briefcase + pulling a suitcase — BISA (walk
//   cycle maju; briefcase prop in hand).
// - "in Paris, the briefcase was stolen" -> close-up: a thief's hand takes the
//   briefcase from the floor as Nasseri turns; Nasseri shock, briefcase GONE —
//   BISA (briefcase prop flies to the thief at STOLENf, then vanishes; thief card
//   runs away +x).
// - "the British sent him straight back to France" -> passport desk: the officer
//   shakes his head + points back; Nasseri bows his head — BISA (officer card +
//   desk prop + stamp thud).
// - "on a red plastic bench, with his suitcases and trolleys arranged around him"
//   -> the bench "home": trolleys + suitcases + letters arranged around him —
//   BISA (props 3D; Nasseri sits with mode "sit").
// - "He ate at the McDonald's" -> the McDonald's counter: Nasseri sits with a
//   tray + burger — BISA (counter prop + tray + burger; hand to mouth).
// - "He read magazines, wrote in his diary" -> close-up: magazine + diary on the
//   bench beside him, his hand writing — BISA (magazine/diary props 3D).
// - "Passengers wrote him letters" -> a traveller hands him a letter; the stack
//   of letters beside his bench GROWS — BISA (letter props; stack scale by lettersU).
// - "He refused to sign the papers" -> the official hands him the documents +
//   a pen; Nasseri shakes his head + pushes them back — BISA (documents prop
//   slides back at REFUSEDf; headTilt + stern expr).
// - "Steven Spielberg's studio paid him two hundred and fifty thousand dollars"
//   -> a suited man hands him a big cheque; coins burst — BISA (cheque prop +
//   cash burst fx).
// - "he was taken to hospital, and the airport workers dismantled his bench" ->
//   medics with a stretcher take him; workers carry the bench away ON SCREEN —
//   BISA (stretcher prop; bench group moves +x and sinks at BENCH2f).
// - "he came back... he died there" -> callback: OLD Nasseri (white hair) sits
//   on the Terminal 2 bench among travellers, flowers beside him, camera pulls
//   back to the golden terminal — BISA (old Nasseri outfit + bench + flower prop).
//
// TABEL KONTINUITAS (every change happens ON SCREEN in the named setup):
// - briefcase / documents: in Nasseri's hand (S2b start) -> stolen at "stolen"
//   (STOLENf) -> gone (S2c on).
// - the residence papers: not there (S4a) -> in the official's hand (S4b) ->
//   pushed back unsigned at "refused" (REFUSEDf) -> gone (S5 on).
// - the red bench: empty (S1b) -> his home (S1a, S3-S7a) -> dismantled + carried
//   away at "dismantled his bench" (BENCH2f) -> gone (S7c) -> a bench again in
//   Terminal 2, sat on by old Nasseri (S8).
// - letters: none (S2) -> one handed over (S3a) -> a stack grows beside the bench
//   (S3a-S7a) -> gone with the bench (S7b on).
// - Nasseri: young, dark hair (1988, S1-S7a) -> old, white hair (2006/2022,
//   S7c-S8).
// - planes: parked outside the glass (S1-S7) -> one taking off in the callback (S8).
export const FPS = 30;
export const TOTAL = 7052; // 235.08 s voice x 30 fps (from words.json)
export const ENDCARD_START = TOTAL - 150; // end card CTA: last 5 s (150 frames), visual only, no new voice
// beat boundaries (shot starts) — use these, never hardcode frame numbers.
export const SETTING = 149;    // shot 2 starts (4.96 s)
export const ACTION = 1399;    // shot 3 starts (46.64 s)
export const SNAP = 2537;      // shot 4 starts (84.56 s)
export const DEADPAN = 3687;   // shot 5 starts = "Luckily" (122.90 s)
export const EXPLAIN = 3865;   // shot 6 starts (128.84 s)
export const CONSEQ = 4867;    // shot 7 starts (162.24 s)
export const CALLBACK = 6008;  // shot 8 starts (200.28 s)
export const D0 = 0; // ground (m)
export const BENCH_HOME: V3 = [0, 0, 2]; // his red bench, Terminal 1
export const PASSPORT: V3 = [24, 0, -12]; // passport control desks
export const MCD: V3 = [-14, 0, -14]; // McDonald's counter
export const BOARD: V3 = [0, 0, -15.5]; // departure board
export const CONVEYOR: V3 = [0, 0, 6]; // sorting conveyor (explanation)
export const SHELTER: V3 = [-60, 0, -55]; // shelter room centre (2006-2022)
export const SHELTER_BED: V3 = [-62, 0, -58]; // shelter bed
export const TERMINAL2: V3 = [0, 0, -100]; // Terminal 2 centre (2022 callback)
export const BENCH2022: V3 = [0, 0, -96]; // his bench in Terminal 2
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- story beats (frames at 30 fps, from words.json via difflib) ----------------
export const DOOR = 125;       // "door." 4.18 s — hook punch word (Nasseri weary + kick)
export const BRIEFCASE = 985;  // "briefcase" 32.82 s — he sets off with his papers
export const STOLEN = 1059;    // "stolen" 35.30 s — the briefcase is snatched
export const LONDON = 1100;    // "London" 36.66 s — sent back to France
export const ARRIVED = 1198;   // "arrived" 39.94 s — Charles de Gaulle, 26 Aug 1988
export const BENCH = 1718;     // "bench" 57.26 s — the red plastic bench
export const MCDONALDS = 1889; // "McDonald's" 62.96 s — he ate at the McDonald's
export const DIARY = 2008;     // "diary" 66.92 s — wrote in his diary
export const ALFRED = 2147;    // "Alfred" 71.58 s — they called him Sir Alfred
export const LETTERS = 2196;   // "letters" 73.20 s — passengers wrote him letters
export const FOSSILISED = 2852;// "fossilised" 95.08 s — becoming fossilised in that spot
export const PAPERS = 2976;    // "papers" 99.20 s — the papers arrived
export const BELGIUM = 3049;   // "Belgium" 101.62 s — Belgium said he could come
export const REFUSED = 3281;   // "refused" 109.38 s — he refused to sign the papers
export const LUCKILY = 3687;   // "Luckily" 122.90 s — start of the deadpan
export const UNLUCKILY = 3758; // "Unluckily" 125.26 s — record scratch, music stops
export const LETTER = 4278;    // "letter" 142.60 s — like a letter with no address
export const HOLLYWOOD = 4900; // "Hollywood" 163.34 s — Hollywood came calling
export const TERMINAL = 5099;  // "Terminal" 169.96 s — the film The Terminal
export const HOSPITAL = 5584;  // "hospital" 186.12 s — taken to hospital
export const BENCH2 = 5648;    // "bench" 188.28 s — the bench is dismantled
export const RETURNED = 6172;  // "returned" 205.74 s — the old man returned
export const DIED = 6398;      // "died" 213.28 s — he died there of a heart attack
export const AIRPORT = 7027;   // "airport." 234.22 s — final word (kick)

// ---------------- beat boundaries (frames) ----------------
// Hook 0-149 | Setting 149-1399 | Action 1399-2537 | Snap 2537-3687 |
// Deadpan 3687-3865 | Explanation 3865-4867 | Consequence 4867-6008 | Callback 6008-7052

// ---------------- animated world state (0..1, no pop-in anywhere) ----------------
/** the briefcase flies from Nasseri to the thief at "stolen" (STOLENf), over 12 f */
export const briefcaseU = (f: number) => smooth((f - STOLEN) / 12);
/** the residence papers slide back unsigned at "refused" (REFUSEDf), over 18 f */
export const papersU = (f: number) => smooth((f - REFUSED) / 18);
/** the red bench is carried away at "dismantled his bench" (BENCH2f), over 90 f */
export const benchU = (f: number) => smooth((f - BENCH2) / 90);
/** the stack of letters beside the bench grows from LETTERSf, over 300 f */
export const lettersU = (f: number) => smooth((f - LETTERS) / 300);
/** a plane takes off behind the Terminal 2 glass from RETURNED+100f, over 400 f */
export const planeU = (f: number) => smooth((f - (RETURNED + 100)) / 400);
/** Nasseri WALKS FORWARD +x through the terminal with his briefcase (S2b), BRIEFCASEf -> LONDONf */
export const nasseriWalkAt = (f: number): { x: number; z: number; moving: boolean } => {
  const u = smooth((f - BRIEFCASE) / 180);
  return { x: -10 + 14 * u, z: 8, moving: u < 0.995 };
};
/** the thief runs away +x with the briefcase after STOLENf */
export const thiefRunAt = (f: number): { x: number; z: number; moving: boolean } => {
  const u = smooth((f - STOLEN) / 120);
  return { x: 2 + 18 * u, z: 8.5, moving: u < 0.995 };
};
/** travellers walking FORWARD +x along the lounge (S1b, S3a, S8a) */
export const travelerAt = (f: number, k: number, f0: number): { x: number; z: number; moving: boolean } => {
  const u = smooth((f - (f0 + k * 24)) / 420);
  return { x: -22 + k * 4 + 26 * u, z: 6 + (k % 2) * 1.4, moving: u < 0.98 };
};
/** modern travellers walking FORWARD +x in Terminal 2 (S8a) */
export const traveler2At = (f: number, k: number): { x: number; z: number; moving: boolean } => {
  const u = smooth((f - (CALLBACK + k * 24)) / 420);
  return { x: -22 + k * 4 + 26 * u, z: -92 + (k % 2) * 1.4, moving: u < 0.98 };
};

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night";
export type Crowd = "hook" | "setting" | "action" | "snap" | "deadpan" | "explain" | "consequence" | "callback";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 149, light: "day", crowd: "hook", tau: (t) => t },        // hook: STOP SCROLL — weary Nasseri on his red bench
  { id: 2, a: 149, b: 1399, light: "day", crowd: "setting", tau: (t) => t },  // setting: the journey, the stolen briefcase, the passport desk
  { id: 3, a: 1399, b: 2537, light: "day", crowd: "action", tau: (t) => t },  // action: the bench home, McDonald's, Sir Alfred
  { id: 4, a: 2537, b: 3687, light: "day", crowd: "snap", tau: (t) => t },    // snap: the doctor, the papers, the refusal
  { id: 5, a: 3687, b: 3865, light: "day", crowd: "deadpan", tau: (t) => t }, // deadpan: Luckily / Unluckily (record scratch)
  { id: 6, a: 3865, b: 4867, light: "day", crowd: "explain", tau: (t) => t }, // explanation: the letter with no address
  { id: 7, a: 4867, b: 6008, light: "golden", crowd: "consequence", tau: (t) => t }, // consequence: Hollywood, hospital, the bench dismantled, the shelter
  { id: 8, a: 6008, b: TOTAL, light: "golden", crowd: "callback", tau: (t) => t }, // callback: the old man returns to Terminal 2
];
/** crossfades (frames) at place/time changes; longer (18 f) at the callback echo */
export const XFADE: Record<number, number> = { 2: 8, 3: 8, 4: 8, 5: 8, 6: 8, 7: 8, 8: 18 };
export const FLASH_AT = 149;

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
// cameras closer rather than wider; the terminal gets true wide shots) ----
// S1 hook — STOP SCROLL. Nasseri sits on his red bench from frame 0, weary face,
// the departure board + travellers behind him. The bench faces the INTERIOR (-z),
// so the camera stands at +z (glass side) and the board + shops fill the frame
// behind him. S1a: tight close-up on his face (~67% frame). S1b (hard cut at f=90):
// the lounge wide — travellers walking FORWARD, his bench + trolleys + suitcases.
const S1a = (f: number) => dolly([0, 2.0, 6.5], [0, 1.35, 2], pushK(f, 0, 0.0006), { fov: 38 }); // hook close-up: weary Nasseri BIG + departure board behind
const S1b = (f: number) => dolly([-14, 3.5, -10], [0, 2, 2], pushK(f, 90, 0.0012), { fov: 50 }); // lounge wide: travellers + bench + trolleys, glass + plane behind (shot from the north side so the tarmac shows)
// S2 setting: the terminal wide (backstory over the hall), then Nasseri WALKS
// FORWARD with his briefcase (tracking), then the theft close-up, then the
// passport desk + his first night on the bench
const S2a = (f: number) => dolly([0, 6, -12], [0, 2, 8], pushK(f, 165, 0.0012), { fov: 54 }); // terminal wide from the back wall: benches, glass + plane beyond
const S2b = (f: number) => { // TRACKING shot: the camera glides +x WITH Nasseri (same 14 m over 180 f as nasseriWalkAt)
  const u = smooth((f - BRIEFCASE) / 180);
  return dolly([-10 + 14 * u, 2.2, 12], [-8 + 14 * u, 1.2, 8], 1, { fov: 46 });
};
const S2c = (f: number) => dolly([4, 2, 11.5], [2, 1.0, 8], pushK(f, STOLEN, 0.0015), { fov: 44 }); // the theft: briefcase on the floor, thief's hand
const S2d = (f: number) => dolly([26, 2.2, -6], [24, 1.2, -12], pushK(f, ARRIVED, 0.0012), { fov: 46 }); // passport desk: officer shakes his head (camera east so the (20,-8) pillar stays 6.3 m away)
const S2e = (f: number) => dolly([6, 2.5, 8], [0, 1.3, 2], pushK(f, 1300, 0.0012), { fov: 48 }); // first night: Nasseri sits on the bench
// S3 action: the bench home (trolleys, suitcases, letters), the McDonald's counter,
// Sir Alfred — staff + doctor + travellers around the bench, planes through the glass
const S3a = (f: number) => dolly([7, 3, 9], [0, 1.2, 2], pushK(f, ACTION, 0.0012), { fov: 46 }); // the bench home medium (camera east + higher so the conveyor corner no longer wedges into the frame)
const S3b = (f: number) => dolly([-10, 2.2, -9], [-14, 1.2, -14], pushK(f, MCDONALDS, 0.0012), { fov: 46 }); // McDonald's counter
const S3c = (f: number) => dolly([-8, 3, -8], [0, 1.5, 4], pushK(f, ALFRED, 0.0012), { fov: 50 }); // Sir Alfred wide from the north side: staff + doctor + travellers, glass + plane behind
// S4 snap: the doctor checks worried Nasseri, the official brings the papers,
// Nasseri refuses to sign and pushes them back — the close-up holds as the years pass
const S4a = (f: number) => dolly([3, 2, 6], [0, 1.3, 2], pushK(f, SNAP, 0.0012), { fov: 44 }); // doctor checks him
const S4b = (f: number) => dolly([-4, 2, 6], [0, 1.2, 2], pushK(f, PAPERS, 0.0012), { fov: 44 }); // the papers arrive (other side)
const S4c = (f: number) => dolly([0, 2.2, 7], [0, 1.2, 2], pushK(f, REFUSED, 0.0018, 0.004, 30), { fov: 42 }); // the refusal close-up
// S5 deadpan: Nasseri at the bench, slight smile (Luckily) — then the record scratch:
// the same bench, his face falls (Unluckily)
const S5a = (f: number) => dolly([0, 2, 6.5], [0, 1.4, 2], pushK(f, LUCKILY, 0.0015), { fov: 44 }); // Luckily: slight smile
const S5b = (f: number) => dolly([2, 2, 7], [-0.5, 1.4, 2], pushK(f, UNLUCKILY, 0.0015), { fov: 44 }); // Unluckily: face falls
// S6 explanation: high angle over the terminal (the sorting office), then the
// conveyor with the big blank envelope — Nasseri waiting on his bench behind it
const S6a = (f: number) => dolly([0, 11, -8], [0, 0, 4], pushK(f, EXPLAIN, 0.0012), { fov: 50 }); // high angle from the north: the whole lounge + glass + plane (was y=16 — the bench cluster read as a dot in a beige desert)
const S6b = (f: number) => dolly([-4, 2.2, 10], [0, 1, 6], pushK(f, LETTER, 0.0012), { fov: 46 }); // the letter: envelope on the conveyor, bench behind
// S7 consequence (golden): the suited man hands Nasseri the big cheque, medics take
// him to hospital and workers dismantle the bench, then the shelter room
const S7a = (f: number) => dolly([-5, 2.2, -7], [0.5, 1.3, 2.5], pushK(f, CONSEQ, 0.0012), { fov: 46 }); // Hollywood from the north side: the big cheque, glass + plane behind
const S7b = (f: number) => dolly([-4, 3, 11], [0, 1.2, 3], pushK(f, HOSPITAL, 0.0012), { fov: 46 }); // hospital: stretcher + bench dismantled (was (-2,2.5,7) — 3 m from the medics, they filled the frame)
const S7c = (f: number) => dolly([-56, 2.2, -48], [-62, 1.2, -58], pushK(f, 5850, 0.0012), { fov: 46 }); // shelter: old Nasseri at the window
// S8 callback (golden): modern Terminal 2 wide — old Nasseri returns, sits on his
// bench among travellers, a plane takes off behind the glass; then the camera glides
// past the bench as he sits with the flowers
const S8a = (f: number) => dolly([14, 4, -88], [0, 2, -96], pushK(f, CALLBACK, 0.0006), { fov: 54 }); // Terminal 2 wide (golden)
const S8b = (f: number) => { // slow lateral glide past the bench (same 16 m over 400 f as the S8b glide)
  const u = smooth((f - (CALLBACK + 270)) / 400);
  return dolly([-6 + 16 * u, 2.2, -88], [-8 + 16 * u, 1.4, -96], 1, { fov: 48 });
};

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 90, cut: true, s: S1b }, // hard cut at 3 s: face close-up -> lounge wide (no swoop)
  ],
  2: [
    { f: 149, s: S2a },
    { f: 985, dur: 30, s: S2b }, // tracking: camera walks WITH Nasseri
    { f: 1059, cut: true, s: S2c }, // hard cut: walking -> theft close-up
    { f: 1198, cut: true, s: S2d }, // hard cut: theft -> passport desk (location change)
    { f: 1300, dur: 28, s: S2e }, // same hall: glide, not cut (desk -> first night on the bench)
  ],
  3: [
    { f: 1399, s: S3a },
    { f: 1889, cut: true, s: S3b }, // hard cut: bench -> McDonald's counter
    { f: 2147, dur: 28, s: S3c }, // same hall: glide, not cut
  ],
  4: [
    { f: 2537, s: S4a },
    { f: 2976, cut: true, s: S4b }, // hard cut: doctor -> papers (other side of the bench)
    { f: 3281, dur: 28, s: S4c }, // same set: glide, not cut
  ],
  5: [
    { f: 3687, s: S5a },
    { f: 3758, cut: true, s: S5b }, // hard cut: smile -> face falls (record scratch)
  ],
  6: [
    { f: 3865, s: S6a },
    { f: 4278, cut: true, s: S6b }, // hard cut: high angle -> the letter close-up
  ],
  7: [
    { f: 4867, s: S7a },
    { f: 5584, cut: true, s: S7b }, // hard cut: cheque -> hospital (same bench, new beat)
    { f: 5850, cut: true, s: S7c }, // hard cut: terminal -> shelter room (location change)
  ],
  8: [
    { f: 6008, s: S8a },
    { f: 6278, dur: 28, s: S8b }, // lateral glide past the bench
  ],
};

// impact kicks: the hook punch on "door" (125f), the refusal (REFUSEDf), the bench
// being dismantled (BENCH2f), the final word "airport" (AIRPORTf).
// Flip sign every frame, decay over 7 f each.
const KICKS: [number, number][] = [
  [DOOR / FPS, 0.4],
  [REFUSED / FPS, 0.5],
  [BENCH2 / FPS, 0.4],
  [AIRPORT / FPS, 0.4],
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
