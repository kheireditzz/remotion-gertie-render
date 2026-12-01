// Timeline of the Victor Lustig long — "The Man Who Sold the Eiffel Tower. Twice."
// (Long 1, True Toon Tales). Paris 1925 + the Rumanian Box + Al Capone + Alcatraz.
// LONG 16:9, 1920x1080, 30 fps, ~8138 frames ESTIMATED (~271 s voice, 841 words, Casper
// speed 150). TODO: correct TOTAL + all word-frame constants from words.json after
// transcribe (estimates = word index / 3.1 * 30). Shots timed to the voice words;
// camera grammar from the bridge short: continuous slow push-ins (creeping holds),
// smootherstep glides 24-32 f, big reframes are cuts, impacts are 7-frame kicks that
// flip sign every frame, no hand-held float, no whip-pans (QA audit 1 Des 2026: 26/30
// defects were fast whip-pan transitions). Every visual reaction lands 0-3 f before its word.
//
// KUALITAS REFERENSI — VIDEO ES PUTER (Kondo, 2 Des 2026): round smooth shapes
// (sphere tree canopies, big round character heads + full round bodies, high-segment
// cylinders), characters BIG in frame (medium/close-up dominant, 60-70% frame height
// in 16:9 too — cameras closer, not wider), warm soft light, harmonious palette,
// CLEAN cutaways, cameras wide -> medium -> close-up -> cutaway -> high angle ->
// golden hour. No sharp boxes, no facets.
//
// WORLD LAYOUT (metres, y=0 ground, front faces +z):
// - The Hotel de Crillon suite at the origin: meeting table at (0,0,-2), Lustig at
//   (-1.6,0,-2.6) facing +z, Poisson at (1.6,0,-2.6), five dealers around the table.
//   Back wall z=-6 (hotel wall, windows, chandelier). No trees inside — camera-safe.
// - The Eiffel Tower + Champ de Mars at (-55,0,-55): tower base ~18 m square, ~45 m
//   tall, four curved legs + three platforms + spire. The limousine parks at
//   (-55,0,-38) facing the tower. Cameras stay on the SOUTH side (z > -30), looking
//   north through the gap between the two south legs — never through a leg.
// - The Paris street at (48,0,-28): Haussmann buildings, newspaper stand, crowds,
//   trees ONLY on the far side (z=-36), >= 8 m from every street camera.
// - America at (0,0,-75): the Rumanian Box table at (-8,0,-72), Capone's office desk
//   at (8,0,-72), the prison cell at (0,0,-86). No trees — camera-safe.
// - The train station at (62,0,-48): locomotive + carriage on rails along x, Lustig
//   waves from the window as it pulls away to Vienna.
// Camera lesson from Video 17 (D.B. Cooper v3): a tree trunk 1.3 m from the S1b
// camera swept a 98% dark-red void across the frame. Every camera path here keeps
// >= 5 m from every tree trunk AND >= 4 m from every tower leg — the tower-inspection
// camera looks through the 18 m gap between the south legs, never at a leg.
// Verified by /tmp/check_lustig_cams.py (to run after this file is written).
//
// RIG CHECK (every script action: BISA, or "Stage it as" — skill 3d-video-studio):
// - "a man in Paris sold the Eiffel Tower for scrap metal" -> the hook: CLOSE-UP of
//   Lustig GRINNING, holding up the forged government letter, the tower rising behind
//   him, from frame 0 — BISA (letter is a 3D paper prop that rises into frame at
//   "sold"; Lustig's 2D card swaps to "grin"; the tower is the 45 m 3D build).
// - "he read a newspaper article... the tower was rusting" -> the newspaper close-up
//   (S2b): the paper fills the frame, headline readable as a painted texture, Lustig's
//   eyes light up behind it — BISA (newspaper is a 3D prop on a stand; Lustig card
//   swaps "neutral" -> "grin" at "rusting").
// - "he hired a forger... invited six dealers to the Hotel de Crillon" -> the Crillon
//   meeting (S3a): Lustig + SIX dealers around the table, the letter + the seal on the
//   table, chandelier above — BISA (six dealer cards seated/standing around the table,
//   letter prop centre-table).
// - "he took the dealers to the tower in a rented limousine... workmen measuring it
//   for paint" -> the inspection (S3b): the limousine DRIVES IN from the east and parks
//   facing the tower, dealers step out and look up, workmen on the iron move their
//   measuring rods — BISA (limo is a 3D car that drives forward, never in place;
//   workmen are small animated props on the tower).
// - "Poisson paid the bribe, and the money for the tower itself — around seventy
//   thousand francs" -> the money changes hands ON SCREEN at "seventy" (SEVENTYf): a
//   stack of franc notes + coins slides across the table from Poisson to Lustig —
//   BISA (money stack is a world prop, moneyU moves it 0->1 over 20 f).
// - "he caught the next train to Vienna" -> the train pulls away ON SCREEN (S4c):
//   Lustig waves from the carriage window as the train slides +x — BISA (train group
//   translates, Lustig card at the window waves).
// - "the Rumanian Box... put a bill in, waited six hours, and out came two" -> the
//   box demo (S6): the mahogany box on the table, a $100 bill slides IN at "Rumanian",
//   the lid opens and TWO bills slide OUT at ~BOXOUTf — BISA (box is a 3D prop with a
//   hinged lid; bills are world props that translate).
// - "he talked Al Capone into handing him fifty thousand dollars... then returned
//   it... Capone gave him five thousand dollars" -> Capone's office (S7a/b): the
//   money stack goes Capone -> Lustig at "fifty" (FIFTYf), BACK at "returned" (RETURNEDf),
//   and a smaller stack goes Capone -> Lustig at "five thousand" (FIVETHOUf) — BISA
//   (three money phases, same prop, three positions).
// - "He escaped from prison the day before his trial, climbing down a rope of
//   bedsheets" -> the escape (S7c): the rope unrolls down the prison wall ON SCREEN
//   at "escaped" (ESCAPEDf), Lustig climbs down it — BISA (rope is a 3D prop that
//   grows downward; Lustig card descends with it).
// - "The Eiffel Tower is still standing" -> callback echo of the hook (S8): the tower
//   in golden light, Lustig's silhouette walking away along the Champ de Mars — BISA.
//
// TABEL KONTINUITAS (every change happens ON SCREEN in the named setup):
// - letter: in Lustig's hand in the hook (S1a) -> on the meeting table (S3a) ->
//   folded into Lustig's pocket at the handover (S4b) -> gone (S5 on).
// - money (francs): in Poisson's hands (S4a start) -> slides to Lustig at "seventy"
//   (SEVENTYf, S4b) -> in Lustig's coat as he boards the train (S4c).
// - limousine: parked east of the tower (S3b start) -> drives in and parks facing
//   the tower (LIMOUSINE to LIMOUSINE+200f) -> still parked (S3b end) -> gone (S4 on).
// - train: at the platform (S4c start) -> pulls away +x from VIENNA-96f -> gone.
// - Rumanian Box: closed on the table (S6a start) -> bill in at "Rumanian" (RUMANIANf)
//   -> lid opens, two bills out (~BOXOUTf, S6b) -> closed again, in the sheriff's
//   hands (S6c).
// - Capone money: in Capone's safe (S7a start) -> to Lustig at "fifty" (FIFTYf) ->
//   back to Capone at "returned" (RETURNEDf) -> $5,000 to Lustig at "five thousand"
//   (FIVETHOUf) -> in Lustig's pocket (S7c on).
// - rope: coiled on the cell floor (S7c start) -> unrolls down the wall at "escaped"
//   (ESCAPEDf) -> Lustig climbs down -> gone (S8).
// - tower: whole and standing in EVERY shot it appears in (S1b, S2a/c, S3b, S8) —
//   it is never sold, never dismantled, never damaged. That is the joke.
export const FPS = 30;
export const TOTAL = 6774; // 225.79 s voice x 30 fps (from words.json)
export const ENDCARD_START = TOTAL - 150; // end card CTA: last 5 s (150 frames), visual only, no new voice
// beat boundaries (shot starts) — use these, never hardcode frame numbers: the word
// timings above were corrected from words.json and the old estimates were wrong.
export const SETTING = 196;   // shot 2 starts
export const ACTION = 1172;   // shot 3 starts
export const SNAP = 2272;     // shot 4 starts
export const DEADPAN = 3255;  // shot 5 starts (same frame as "Luckily," = LUCKILY, declared below)
export const EXPLAIN = 3557;  // shot 6 starts
export const CONSEQ = 4885;   // shot 7 starts
export const CALLBACK = 6155; // shot 8 starts
export const D0 = 0; // ground (m)
export const TABLE: V3 = [0, 0, -2]; // Crillon meeting table centre
export const LUSTIG_POS: V3 = [-1.6, 0, -2.6]; // Lustig at the table's LEFT end
export const POISSON_POS: V3 = [1.6, 0, -2.6]; // Poisson at the table's RIGHT end
export const TOWER: V3 = [-55, 0, -55]; // Eiffel Tower base centre
export const LIMO: V3 = [-55, 0, -38]; // limousine parking spot facing the tower
export const STREET: V3 = [48, 0, -28]; // Paris street centre
export const NEWSSTAND: V3 = [44, 0, -30]; // newspaper stand
export const BOXTABLE: V3 = [-8, 0, -72]; // Rumanian Box demo table
export const CAPONE_POS: V3 = [8, 0, -72]; // Capone's office desk
export const PRISON: V3 = [-24, 0, -88]; // prison cell — WEST of the box table so it never shows behind the Rumanian Box (S6) shots
export const TRAIN: V3 = [62, 0, -48]; // train station
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- story beats (frames at 30 fps, ESTIMATES from narration word index / 3.1) ----------------
export const SOLD_W = 59;        // "sold" 1.9 s — hook punch word (letter rises into frame)
export const AGAIN = 170;        // "again." 6.8 s — end of the hook
export const VICTOR = 211;       // "Victor" 8.0 s — start of the setting
export const SMOOTHEST = 253;    // "smoothest" 10.0 s
export const NEWSPAPER = 751;    // "newspaper" 29.7 s — the paper fills the frame
export const RUSTING = 971;     // "rusting." 39.3 s — Lustig's eyes light up
export const FORGER = 1218;      // "forger" 50.0 s — start of the action
export const CRILLON = 1492;     // "Crillon," 62.6 s — the meeting room
export const DEPUTY = 1640;      // "Deputy" 68.4 s
export const LIMOUSINE = 2018;   // "limousine." 86.4 s — the car drives in
export const WORKMEN = 2046;     // "Workmen" 86.8 s — measuring rods move
export const POISSON = 2347;     // "Poisson" 99.7 s — start of the snap
export const WIFE = 2537;        // "wife" 107.4 s — Mrs. Poisson suspicious
export const CONFESSED = 2710;   // "confessed:" 113.5 s — the corrupt-official confession
export const BRIBE = 3008;       // "bribe," 124.2 s
export const SEVENTY = 3082;     // "seventy" 127.4 s — the money changes hands ON SCREEN
export const VIENNA = 3233;      // "Vienna." 133.2 s — end of the snap
export const LUCKILY = 3255;     // "Luckily," 133.5 s — start of the deadpan
export const UNLUCKILY = 3395;   // "Unluckily," 139.0 s — he came back and tried again
export const SECRET2 = 3713;     // "secret." 152.9 s — start of the explanation
export const RUMANIAN = 4273;    // "Rumanian" 172.6 s — the bill slides INTO the box
export const SHERIFF = 4715;     // "sheriff" 187.7 s — end of the explanation
export const CAPONE = 4988;      // "Capone" 198.7 s — start of the consequence
export const FIFTY = 5014;       // "fifty" 200.0 s — $50,000 goes Capone -> Lustig
export const FIVETHOU = 5324;    // "five" 214.2 s — $5,000 reward goes Capone -> Lustig
export const NINETEEN35 = 5611;  // "1935," 225.1 s — the arrest
export const FIFTYONE = 5660;    // "fifty-one" 226.4 s — $51,000 fake bills
export const ESCAPED = 5803;     // "escaped" 231.9 s — the rope unrolls down the wall
export const DIED = 5969;        // "died" 239.0 s — end of the consequence
export const PATIENT = 6267;     // "patient" 249.7 s — start of the callback
export const STANDING = 6433;
export const BOXOUT = 4393; // lid opens, two bills slide OUT (RUMANIAN + 120)
export const RETURNED = 5198; // "When he returned it" — Capone money handed back    // "standing." 256.4 s — the tower in golden light

// ---------------- beat boundaries (frames) ----------------
// Hook 0-196 | Setting 196-1172 | Action 1172-2272 | Snap 2272-3255 |
// Deadpan 3255-3557 | Explanation 3557-4885 | Consequence 4885-6155 | Callback 6155-6774

// ---------------- animated world state (0..1, no pop-in anywhere) ----------------
/** the forged letter rises into frame during the hook (30-50f) and stays up */
export const letterU = (f: number) => smooth((f - 30) / 20);
/** the franc money slides across the meeting table, Poisson -> Lustig, at
 *  "seventy" (SEVENTYf), over 20 f */
export const moneyU = (f: number) => smooth((f - SEVENTY) / 20);
/** the limousine drives in from the east and parks facing the tower, LIMOUSINE to LIMOUSINE+200f */
export const limoU = (f: number) => smooth((f - LIMOUSINE) / 200);
/** the train pulls away toward Vienna from VIENNA-96f, over 100 f */
export const trainU = (f: number) => smooth((f - (VIENNA - 96)) / 100);
/** the Rumanian Box: bill slides IN at "Rumanian" (RUMANIANf), two bills slide OUT
 *  at ~BOXOUTf, lid opens with them */
export const boxInU = (f: number) => smooth((f - RUMANIAN) / 30);
export const boxOutU = (f: number) => smooth((f - BOXOUT) / 30);
/** Capone's money: $50,000 Capone -> Lustig at "fifty" (FIFTYf); BACK to Capone at
 *  "returned" (RETURNEDf); $5,000 reward Capone -> Lustig at "five thousand" (FIVETHOUf) */
export const caponeGiveU = (f: number) => smooth((f - FIFTY) / 20);
export const caponeReturnU = (f: number) => smooth((f - RETURNED) / 20);
export const caponeRewardU = (f: number) => smooth((f - FIVETHOU) / 20);
/** the prison escape rope unrolls down the wall at "escaped" (ESCAPEDf), over 24 f */
export const ropeU = (f: number) => smooth((f - ESCAPED) / 24);
/** workmen on the tower move their measuring rods (gentle sway, always on) */
export const workmanU = (f: number) => Math.sin(f * 0.08) * 0.5 + 0.5;
/** reporter camera flash at the arrest (NINETEEN35f): a 10 f white spike */
export const flashU = (f: number) => (f >= NINETEEN35 && f < NINETEEN35 + 10)
  ? Math.sin(((f - NINETEEN35) / 10) * Math.PI) : 0;
/** Lustig walks FORWARD along the Champ de Mars in the callback (STANDING-TOTAL) */
export const walkAt = (f: number, k: number): { x: number; z: number; moving: boolean } => {
  const u = smooth((f - (STANDING + k * 20)) / 300);
  return { x: -48 + k * 2 + 10 * u, z: -30 + k * 1.5, moving: u < 0.995 };
};

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night";
export type Crowd = "hook" | "setting" | "action" | "snap" | "deadpan" | "explain" | "consequence" | "callback";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 196, light: "day", crowd: "hook", tau: (t) => t },        // hook: STOP SCROLL — Lustig grinning + forged letter, tower behind him
  { id: 2, a: 196, b: 1172, light: "day", crowd: "setting", tau: (t) => t },  // setting: Paris street, newspaper close-up, the rusting tower
  { id: 3, a: 1172, b: 2272, light: "day", crowd: "action", tau: (t) => t },  // action: Crillon meeting, limousine + tower inspection
  { id: 4, a: 2272, b: 3255, light: "day", crowd: "snap", tau: (t) => t },    // snap: Poisson, the bribe, the money, the train to Vienna
  { id: 5, a: 3255, b: 3557, light: "day", crowd: "deadpan", tau: (t) => t }, // deadpan: Poisson embarrassed, Lustig returns
  { id: 6, a: 3557, b: 4885, light: "day", crowd: "explain", tau: (t) => t }, // explanation: THE RUMANIAN BOX demo + the Texas sheriff
  { id: 7, a: 4885, b: 6155, light: "golden", crowd: "consequence", tau: (t) => t }, // consequence: Capone, the arrest, the escape
  { id: 8, a: 6155, b: TOTAL, light: "golden", crowd: "callback", tau: (t) => t }, // callback: echo of the hook — the tower standing in golden light
];
/** crossfades (frames) at place/time changes; longer (18 f) at the callback echo */
export const XFADE: Record<number, number> = { 2: 8, 3: 8, 4: 8, 5: 8, 6: 8, 7: 8, 8: 18 };
export const FLASH_AT = 196;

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
// cameras closer rather than wider; the tower and Paris get true wide shots) ----
// S1 hook — STOP SCROLL. Lustig GRINS at the camera from frame 0, the forged letter
// rising into frame at "sold", the tower rising behind him. S1a: tight close-up on
// his face + the letter (the impossible sale, first second). S1b (hard cut at f=90):
// the tower wide — Lustig small in front of it, the whole monument in frame.
const S1a = (f: number) => dolly([-52.8, 1.9, -49.0], [-54.0, 1.5, -52.3], pushK(f, 0, 0.0012), { fov: 42 }); // hook close-up: Lustig's grinning face BIG (~66% frame) + letter rising at right
const S1b = (f: number) => dolly([-55, 6, -10], [-55, 18, -55], pushK(f, 90, 0.0012), { fov: 50 }); // tower wide: the whole 45 m monument, Lustig small at its base
// S2 setting: the Paris street wide (Haussmann buildings, crowds, newspaper stand),
// then the newspaper close-up, then the rusting tower with workmen on the iron
const S2a = (f: number) => dolly([38, 5, -12], [48, 2, -28], pushK(f, 212, 0.0012), { fov: 52 }); // Paris street wide
const S2b = (f: number) => dolly([42.5, 1.9, -26.5], [44, 1.5, -30], pushK(f, NEWSPAPER, 0.0015), { fov: 44 }); // newspaper close-up + Lustig reading
const S2c = (f: number) => dolly([-55, 4, -28], [-55, 14, -55], pushK(f, RUSTING, 0.0012), { fov: 48 }); // the rusting tower + workmen
// S3 action (Crillon): the meeting — Lustig + six dealers around the table, the letter
// centre-table; then the limousine drives in and parks facing the tower, dealers step
// out and look up at the iron
const S3a = (f: number) => dolly([-4.2, 2.3, 2.6], [0.3, 1.1, -2.2], pushK(f, 1432, 0.0004), { fov: 52 }); // meeting medium: pulled back + wider + SLOW creep (0.0004) so the camera never enters the dealer ring
const S3b = (f: number) => dolly([-55, 2.2, -28], [-55, 4, -52], pushK(f, LIMOUSINE, 0.0012), { fov: 50 }); // inspection: limo + dealers + tower through the south-leg gap
// S4 snap: the private talk — Poisson nervous, Lustig confesses; then the money
// close-up (the stack slides across the table at "seventy"); then the train pulls away
const S4a = (f: number) => dolly([-2.8, 1.9, 1.0], [0.0, 1.2, -2.4], pushK(f, SNAP, 0.0003), { fov: 46 }); // private talk medium: SLOW creep (0.0003) + look shifted right so Mrs. Poisson stays in frame and Lustig stays whole
const S4b = (f: number) => dolly([-0.6, 1.5, -0.4], [0, 1.0, -2.0], pushK(f, CONFESSED, 0.0018, 0.004, 30), { fov: 42 }); // money close-up on the table
const S4c = (f: number) => dolly([56, 3.5, -38], [62, 2, -48], pushK(f, VIENNA, 0.0012), { fov: 48 }); // train pulling away, Lustig waving
// S5 deadpan: Poisson at home, embarrassed (head in hands); then Lustig back in Paris,
// grinning, the tower behind him
const S5a = (f: number) => dolly([3.0, 1.9, 0.8], [1.2, 1.2, -2.4], pushK(f, DEADPAN, 0.0015), { fov: 46 }); // Poisson embarrassed medium
const S5b = (f: number) => dolly([-52, 2.0, -44], [-54.5, 1.7, -52], pushK(f, UNLUCKILY, 0.0015), { fov: 46 }); // Lustig returns, grinning
// S6 explanation — THE RUMANIAN BOX: the mahogany box on the table, the bill slides in,
// the lid opens and TWO bills slide out; then the Texas sheriff with the box
const S6a = (f: number) => dolly([-10.5, 2.0, -68.5], [-8, 1.1, -72], pushK(f, 4393, 0.0012), { fov: 46 }); // box demo medium
const S6b = (f: number) => dolly([-9.0, 1.7, -70], [-8, 1.05, -72], pushK(f, BOXOUT, 0.0018, 0.004, 30), { fov: 42 }); // two bills out — close-up
const S6c = (f: number) => dolly([-11, 2.2, -68], [-8, 1.2, -72], pushK(f, SHERIFF, 0.0015), { fov: 48 }); // the sheriff with the box
// S7 consequence: Capone's office (the $50,000 goes over, comes back, $5,000 reward),
// then the prison — the arrest flash, the rope unrolling down the wall, Lustig climbing
const S7a = (f: number) => dolly([5.5, 2.0, -68.5], [8, 1.2, -72], pushK(f, CONSEQ, 0.0012), { fov: 48 }); // Capone's office medium
const S7b = (f: number) => dolly([6.8, 1.7, -70], [8, 1.05, -72], pushK(f, RETURNED, 0.0018, 0.004, 30), { fov: 42 }); // money return close-up
const S7c = (f: number) => dolly([-28, 2.5, -80], [-24, 2, -88], pushK(f, NINETEEN35, 0.0012), { fov: 50 }); // prison cell + rope escape
// S8 callback — echo of the hook in golden light: the tower wide, then Lustig walking
// FORWARD along the Champ de Mars, the tower standing behind him
const S8a = (f: number) => dolly([-55, 6, -10], [-55, 18, -55], pushK(f, CALLBACK, 0.0012), { fov: 50 }); // callback tower wide (golden)
const S8b = (f: number) => { // TRACKING shot: the camera glides east WITH the walking crew (same 10 m over 300 f as walkAt), keeping them + the tower in frame the whole shot — a static camera lets them walk out of frame (QA round 5)
  const u = smooth((f - STANDING) / 300);
  return dolly([-50 + 10 * u, 2.2, -24], [-46 + 10 * u, 1.5, -30], 1, { fov: 48 });
}; // Lustig walking away, tower behind

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 90, cut: true, s: S1b }, // hard cut at 3 s: face close-up -> tower wide (no swoop)
  ],
  2: [
    { f: 196, s: S2a },
    { f: 751, dur: 30, s: S2b },
    { f: 971, cut: true, s: S2c }, // hard cut: newspaper close-up -> tower wide (location change, no fly-through)
  ],
  3: [
    { f: 1172, s: S3a },
    { f: 2018, cut: true, s: S3b }, // hard cut: Crillon interior -> tower inspection (location change, no fly-through)
  ],
  4: [
    { f: 2272, s: S4a },
    { f: 2710, dur: 28, s: S4b },
    { f: 3233, cut: true, s: S4c }, // hard cut: money close-up -> train station (location change, no fly-through)
  ],
  5: [
    { f: 3255, s: S5a },
    { f: 3395, cut: true, s: S5b }, // hard cut: deadpan interior -> tower exterior (location change, no fly-through)
  ],
  6: [
    { f: 3557, s: S6a },
    { f: 4393, dur: 28, s: S6b },
    { f: 4715, dur: 28, s: S6c },
  ],
  7: [
    { f: 4885, s: S7a },
    { f: 5224, dur: 28, s: S7b },
    { f: 5611, cut: true, s: S7c }, // hard cut: money close-up -> prison cell (location change, no fly-through)
  ],
  8: [
    { f: 6155, s: S8a },
    { f: 6433, dur: 28, s: S8b },
  ],
};

// impact kicks: the hook punch on "sold" (58f), the money handover on "seventy"
// (SEVENTYf), the box opening at ~BOXOUTf, the Capone reward on "five" (FIVETHOUf). Flip sign
// every frame, decay over 7 f each.
const KICKS: [number, number][] = [
  [SOLD_W / FPS, 0.4],
  [SEVENTY / FPS, 0.5],
  [BOXOUT / FPS, 0.4],
  [FIVETHOU / FPS, 0.4],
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
