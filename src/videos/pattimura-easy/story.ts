// Timeline of the Pattimura short — "A Common Sergeant Who Stormed a Dutch Fort."
// (Video 80, GLOBAL English, True Toon Tales). Vertical 9:16, 720x1280, 30 fps,
// 1957 frames (65.23 s voice Miles EN speed 145, voice-en/words.json:
// ~/cartoon-shorts-10/pattimura/voice-en/words.json, 243 heard words,
// last word "story." ends 65.20 s; sentence boundaries from words.json
// via difflib alignment with narration-en.txt (258 words, 27 sentences).
// Canonical shot boundaries (re-timed 5 Des 2026 to the English voice):
// 1 hook f0-106 | 2 setting f106-304 | 3 Saniri f304-514 | 4 assault f514-869 |
// 5 Beetjes f869-1070 | 6 snap f1070-1236 | 7 analogy f1236-1425 |
// 8 consequence f1425-1665 | 9 callback f1665-1957. End card f1807-1957.
// Shots timed to the voice words; camera grammar from the bridge short: continuous
// slow push-ins (creeping holds), smootherstep glides 24-32 f, big reframes are cuts,
// NO camera shake anywhere (skill TANPA GLITCH/TANPA GETAR), no hand-held float,
// no whip-pans. Every visual reaction lands 0-3 frames before its word.
//
// WORLD LAYOUT (metres, y=0 ground, action along +x):
// - Saparua village: x -130..-40, stilt houses (rumah panggung Maluku), coconut
//   palms + nutmeg trees, white sand beach (z 55..70) + turquoise sea (z 70..300)
//   with kora-kora boats + a Dutch 3-mast ship.
// - Benteng Duurstede: x -30..45, white stone walls, ROUND bastions at the 4
//   corners, gate at x=-30 (real gap z -2.2..2.2) + falling gate doors, red-roof
//   buildings inside, grass courtyard, flag pole at (30,10) with the Dutch flag.
// - Gunung Saniri: big forested hill at (-60,-120); the oath clearing at (-60,-28).
// - Maluku jungle: x 55..140, dense nutmeg/coconut forest (S5 hiding, S8 capture).
// - Benteng Victoria (Ambon): x 150..200, white walls; gallows at (140,0).
// - Modern callback: "JALAN PATTIMURA" sign at (-70,6) + Rp 1.000 banknote board
//   at (-62,2).
// Pattimura runs (side view, never in place when the script says he moves);
// Dutch soldiers march in column; the assault is staged — the Dutch fall on cue.
// Karakter TETAP stickman (Kondo 4 Des 2026).
//
// RIG CHECK (every script action: BISA, or "Stage it as"):
// - "menyerbu benteng ... menewaskan sang residen" -> Pattimura raises his
//   parang (wave + knife prop) in the hook; the Resident falls (mode fall) in
//   the courtyard fight — BISA (fall mode, tasteful, no gore).
// - "Maluku sudah dua ratus tahun di bawah Belanda" -> village wide + Dutch
//   column marching + cannons by the gate + Dutch ship in the bay — BISA.
// - "rakyat mengangkatnya jadi panglima" -> Pattimura stands on the Saniri
//   rock, arm raised, crowd of villagers around him — BISA (wave + crowd ring).
// - "thousands storm Fort Duurstede" -> side-tracking run to the
//   gate, then the charge THROUGH the gate toward the camera (the doors fall
//   at "fell." in frame), courtyard fight — BISA (side-view march with
//   ground-speed-matched phase; gate doors rotate open). The side track ENDS
//   at the gate (f573) — the tracking camera must never cross the west wall
//   plane, and its ray must never graze the gate post (clearance FAILs).
//   Pattimura runs x -36 -> -31 in S4a (slow, 59 f), then charges -31 -> -8
//   in S4b toward the camera; at the f573 cut he is at x=-31, still west of
//   the wall, so the S4a look-ray never crosses the west-wall plane.
// - "Martha Christina Tiahahu, 17 tahun, ikut berperang" -> Martha runs beside
//   her father, small parang at her waist — BISA (side-view march, scale 0.92).
// - "300 tentara ... mengosongkan benteng, bersembunyi, mengepung" -> the fort
//   stands empty, the Dutch column marches in, fighters close in from a ring,
//   top-down crane up — BISA (march + ring crowd).
// - "bendera Belanda diturunkan" (fajar) -> the flag mesh slides down the pole
//   during S6 — BISA (world.ts animates flagMesh.position.y).
// - "satu bara jatuh di jerami kering ... seluruh Maluku menyala" -> macro
//   ember + straw fire, then the Maluku map: islands light up one by one
//   (Haruku, Nusalaut, Ambon, Seram) — BISA (fx glow bursts on the map board).
// - "ditangkap di Siri Sori — dikhianati ... digantung di depan Benteng
//   Victoria" -> capture in the jungle clearing, then the gallows in a FAR,
//   respectful shot, Pattimura standing before it — BISA, no graphic detail.
// - "jalan, bandara, uang seribu rupiah" -> street sign + crowd waving +
//   close-up of the Rp 1.000 banknote board — BISA (readable sign prop).
//
// TABEL KONTINUITAS (every change happens ON SCREEN in the named setup):
// - Pattimura: parang raised before the fort (S1) -> in the village (S2) ->
//   on the Saniri rock, arm raised (S3) -> running to the gate, fighting in
//   the courtyard (S4) -> hiding in the jungle (S5) -> before the fort at dawn,
//   serious (S6) -> by the map, pointing (S7) -> captured in the jungle, then
//   standing before the gallows (S8) -> remembered: street sign + banknote (S9).
// - The Dutch: column + cannons (S2) -> falling in the courtyard (S4) -> the
//   300 marching in, then surrounded (S5) -> bigger force arriving (S6b) ->
//   surrounding Pattimura at the capture (S8a) -> at attention by the gallows (S8b).
// - Martha: running beside her father (S4) -> beside him in the courtyard (S4d).
// - The flag: flying over the fort (S1-S5) -> lowered at dawn (S6) -> stays low.
// - The gate doors: shut (S1-S3) -> fall open at "fell." f661 (S4) -> open after.
// - sky: day (S1-S5, S7-S8) -> golden dawn (S6) -> golden dusk (S9).
export const FPS = 30;
export const TOTAL = 1957; // 65.23 s voice (65.23 s); end card overlays the last 5 s
export const D0 = 0; // ground (m)
export const GATE_X = -30; // fort gate (west wall)
export const FLAG_X = 30; // Dutch flag pole (inside the fort)
export const FLAG_Z = 10;
export const SIGN_X = -70; // "JALAN PATTIMURA" street sign
export const ARSENAL_X = 28; // unused in this video (kept for build.ts import compat)
export const ENDCARD_START = 1807; // last 5 s: Subscribe + Like + Share (visual only)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- story beats (frames at 30 fps, from words-corrected.json) ----------------
export const HOOK_END = 100;     // "family." ends 3.34 s — hook punch word
export const YEAR = 106;         // "1817." 3.54 s — start of the setting
export const MALUKU = 137;       // "Maluku" 4.58 s — 200 years under the Dutch
export const SPICE = 207;        // "They" 6.92 s — spices seized, people forced
export const THOMAS = 304;       // "Thomas" 10.14 s — start of action 1
export const SANIRI_DAY = 387;   // "On" 12.90 s — 14 May 1817, Mount Saniri
export const NAME = 477;         // "His" 15.90 s — Kapitan Pattimura
export const MORNING = 514;      // "Next" 17.16 s — the next morning, 15 May
export const WALL = 614;         // "The" 20.48 s — the wall they thought could not fall
export const FALL_WORD = 661;    // "fell." 22.04 s — it fell (gate doors fall open here)
export const RESIDENT = 684;     // "Resident" 22.82 s — Van den Berg falls
export const MARTHA = 755;       // "Beside" 25.18 s — beside Pattimura, Martha Christina
export const DUTCH300 = 869;     // "The" 28.98 s — 300 soldiers sent from Ambon
export const EMPTY = 946;        // "Pattimura" 31.56 s — he empties the fort, hides
export const HABIS = 1021;       // "All" 34.06 s — the 300 are gone
export const WIPE = 1052;        // "wiped" 35.08 s — the 300 were wiped out (flash + wipeout crash land here)
export const LUCKILY = 1070;     // "Luckily," 35.68 s — the fire spreads
export const UNLUCKILY = 1182;   // "Unluckily," 39.40 s — a much bigger force comes
export const IMAGINE = 1236;     // "Imagine" 41.22 s — imagine one ember
export const ONE_FORT = 1289;    // "One" 42.98 s — one fort falls, all Maluku lights up
export const THAT_IS = 1366;     // "One" 45.56 s — that is what Pattimura did
export const ARREST = 1425;      // "November" 47.50 s — 11 Nov 1817, captured at Siri Sori
export const BETRAYED = 1554;    // "A" 51.80 s — a month later, hanged at Victoria
export const AGE34 = 1636;       // "He" 54.54 s — he was only thirty-four
export const NAME_LIVES = 1665;  // "But" 55.50 s — but the name is not dead
export const YEARS156 = 1684;    // "A" 56.16 s — 156 years later, 1973
export const TODAY = 1767;       // "Today" 58.92 s — today his name is everywhere
export const CTA = 1842;         // "A" 61.40 s — a sergeant who challenged an empire

// ---------------- beat boundaries (frames) ----------------
// Hook 0-106 | Setting 106-304 | Saniri 304-514 | Assault 514-869 |
// Beetjes 869-1070 | Snap 1070-1236 | Analogy 1236-1425 |
// Consequence 1425-1665 | Callback 1665-1957 |
// End card overlay 1807-1957 (S9 in SCRIPT.md)

// ---------------- animated world state (0..1, no pop-in anywhere) ----------------
/** WHITE FLASH 7 frames at the twist (kit stickman 2.5D, 5 Des 2026): the wipeout
 *  — half the Dutch column goes down on the word "wiped" (f1052). One big effect
 *  for S5c; the flash is a white overlay whose opacity decays over 7 f. */
export const FLASHES: number[] = [WIPE];
export const flashAt = (f: number): number => {
  const d = f - WIPE;
  return d >= 0 && d < 7 ? 1 - d / 7 : 0;
};
/** dawn mist in S6 (the snap at dawn), fading out into S7 */
export const fogAt = (f: number): number => {
  if (f < LUCKILY) return 0;
  if (f < 1159) return 0.55 * smooth((f - LUCKILY) / 89);
  if (f < IMAGINE) return 0.55 * (1 - smooth((f - 1159) / 77));
  return 0;
};
/** no rain in this video */
export const rainAt = (_f: number): number => 0;
/** the gate doors fall open at the word "fell." (f661), over 12 f */
export const gateOpenAt = (f: number): number => smooth((f - 654) / 12);
/** the Dutch flag slides down the pole during S6 (f1070-1182) */
export const flagDropAt = (f: number): number => smooth((f - LUCKILY) / 125);
/** the ember glows in S7a (f1236-1289), then the straw catches (f1276+) */
export const emberAt = (f: number): number => {
  if (f < IMAGINE) return 0;
  if (f < ONE_FORT) return 0.4 + 0.6 * smooth((f - IMAGINE) / 68);
  return 1;
};
/** the Maluku islands light up one by one (Haruku, Nusalaut, Ambon, Seram) */
export const islandAt = (i: number, f: number): number => smooth((f - (ONE_FORT + i * 20)) / 14);

// ---------------- Pattimura's position ----------------
const lerpKeys = (keys: [number, number][], f: number): number => {
  let x = keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [f0, x0] = keys[i - 1], [f1, x1] = keys[i];
    if (f >= f0 && f <= f1) return x0 + (x1 - x0) * smooth((f - f0) / Math.max(1, f1 - f0));
    x = x1;
  }
  return x;
};
// Pattimura's x keys (hard cuts at shot boundaries hide the repositioning)
const PATT_X: [number, number][] = [
  [0, 24], [106, 24], [107, -80], [304, -80], [305, -60], [514, -60],
  [515, -36], [573, -31], [684, -8], [755, 0], [869, 2], [870, 70], [1070, 70],
  [1071, -34], [1236, -34], [1237, 26], [1425, 26], [1426, 90], [1554, 90],
  [1555, 138], [1665, 138], [1666, -66], [1957, -66],
];
const PATT_Z: [number, number][] = [
  [0, 2], [106, 2], [107, 4], [304, 4], [305, -28], [514, -28],
  [515, 0.5], [869, 0.5], [870, 0], [1070, 0], [1071, 0], [1236, 0],
  [1237, 14], [1425, 14], [1426, 0], [1665, 0], [1666, 2], [1957, 2],
];
export type PattState = { x: number; y: number; z: number; onRock: boolean };
export const pattAt = (f: number): PattState => {
  const x = lerpKeys(PATT_X, f), z = lerpKeys(PATT_Z, f);
  // he stands on the Saniri rock in S3 (y = rock top 1.2 m)
  const onRock = f >= 305 && f < 514;
  return { x, y: onRock ? 1.2 : 0, z, onRock };
};
/** Pattimura's run phase for the S4 side-view charge (f515-684): derived from his
 *  actual x so the feet NEVER slide — phase advances 1.0 per 2 strides of
 *  0.8 m * stride 1.25 = 2.0 m of ground. Outside the run the phase is 0. */
export const pattPhase = (f: number): number => {
  if (f < 515 || f >= 684) return 0;
  return (pattAt(f).x + 36) / 2.0;
};

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night" | "silver";
export type Crowd = "hook" | "setting" | "saniri" | "assault" | "beetjes" | "snap" | "analogy" | "consequence" | "callback";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 106, light: "day", crowd: "hook", tau: (t) => t },          // hook: Pattimura's face BIG, parang raised, smoking fort + Dutch flag
  { id: 2, a: 106, b: 304, light: "day", crowd: "setting", tau: (t) => t },     // setting: Saparua village + sea + kora-kora + the Dutch column
  { id: 3, a: 304, b: 514, light: "day", crowd: "saniri", tau: (t) => t },      // Saniri: raised as panglima on the rock, crane up
  { id: 4, a: 514, b: 869, light: "day", crowd: "assault", tau: (t) => t },    // assault: side-tracking run to the gate, courtyard fight, Martha
  { id: 5, a: 869, b: 1070, light: "day", crowd: "beetjes", tau: (t) => t },   // Beetjes: empty fort, hiding, surrounded from all sides
  { id: 6, a: 1070, b: 1236, light: "golden", crowd: "snap", tau: (t) => t },   // snap: dawn before the fort, the Dutch flag comes down
  { id: 7, a: 1236, b: 1425, light: "day", crowd: "analogy", tau: (t) => t },   // analogy: ember -> straw fire -> the Maluku map lights up
  { id: 8, a: 1425, b: 1665, light: "day", crowd: "consequence", tau: (t) => t }, // consequence: capture, then the gallows — far, respectful
  { id: 9, a: 1665, b: TOTAL, light: "golden", crowd: "callback", tau: (t) => t }, // callback + end card: the sign, the banknote, the name lives on
];
/** crossfades (frames) at place/time changes; longer (18 f) at the callback echo */
export const XFADE: Record<number, number> = { 2: 8, 3: 8, 4: 8, 5: 8, 6: 8, 7: 8, 8: 8, 9: 18 };

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
/** GAYA REFERENSI 2.5D + KAMERA BAGUS (5 Des 2026): satu adegan satu suasana
 *  warna — cahaya berubah sesuai suasana, dan HANYA di cut (tidak pernah di
 *  tengah shot, jadi tidak ada pop): S5b hiding/ambush = "night" biru malam
 *  (adegan maling — menyelinap, menunggu, lalu menerkam); S8b/S8c gallows =
 *  "silver" dingin muram (hukuman gantung — khidmat, bukan siang cerah).
 *  Dusk S5b -> dawn S6 golden tetap runtut (malam -> pagi). */
export const lightAt = (f: number): Light => {
  if (f >= 946 && f < 1021) return "night";   // S5b (EMPTY..HABIS): hiding in the jungle
  if (f >= 1554 && f < 1665) return "silver"; // S8b/S8c (BETRAYED..callback): the gallows
  return shotAt(f).light;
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
// S1 hook — STOP SCROLL. S1a: Pattimura's face BIG, parang raised, the smoking
// fort + Dutch flag behind him (low-angle push-in 6-10%/s). S1b (cut f=53): the
// fighters behind him + the fort wide — the scale of the uprising. The flag
// pole (30,10) and the smoke (32,4) sit ~7-10 deg off the look axis: in frame.
// S1a FIXED 5 Des 2026 after stills QA: camera was 11 m away, hero 10-17% of
// frame — now ~3.4 m, hero ~65%, flag pole ~12 deg off-axis (still in frame).
const S1a = (f: number) => dolly([21.6, 1.2, -0.4], [24, 1.7, 2], pushK(f, 0, 0.0022, 0.008), { fov: 52 }); // punch 0.008: the camera surges on "stormed" (f20-29) and holds close
const S1b = (f: number) => dolly([6, 3.5, -8], [24, 1.8, 4], pushK(f, 53, 0.0012), { fov: 50 });
// S2 setting: the village wide + beach + sea + kora-kora (S2a, boom RISE, looking
// south-east so the sea is in the background), then medium on the gate + the
// marching Dutch column and cannons (S2b glides in at 207f, through the gate gap).
// S2a FIXED 5 Des: camera lower (y 10->8), look raised — less grass foreground.
// S2b FIXED 5 Des after stills QA: camera was OUTSIDE the gate, the brown door
// filled the frame and hid the column — now INSIDE the courtyard, on the column.
const S2a = (f: number) => dolly([-110, 8 + (f - 106) * 0.015, -20], [-68, 3, 26], pushK(f, 106, 0.0012), { fov: 52 });
const S2b = (f: number) => dolly([-14, 2.6, 0], [-2, 1.6, 8], pushK(f, 207, 0.0015), { fov: 46 }); // inside the courtyard: FORT_TROOPS rows (z=8) + cannons in frame
// S3 Saniri: medium on Pattimura standing on the rock, arm raised, the crowd
// ringed around him in the forest (S3a); then a slow crane RISE (S3b, cut at
// NAME 477f) as his name is spoken.
// S3a FIXED 5 Des: pulled west + fov 50 so the nearest ring member is in frame.
const S3a = (f: number) => dolly([-50, 3, -16], [-59, 1.9, -27], pushK(f, 304, 0.0015), { fov: 50 });
const S3b = (f: number) => dolly([-48, 3 + (f - 477) * 0.02, -14], [-60, 2, -28], pushK(f, 477, 0.0012), { fov: 44 });
// S4 assault — side tracking. S4a: the camera TRACKS Pattimura running to the
// gate (side view, camera south of his line so he runs left-to-right across
// the frame). It ENDS at the gate (cut at 573f, he is at x=-31, still west of
// the wall): the tracking camera must never cross the west-wall plane, and
// its look-ray must never graze the south gate post. S4b (cut at 573f): from
// INSIDE the courtyard looking west through the gate — the charge runs TOWARD
// the camera, the doors fall at "fell." f661 in frame. S4c (cut at 684f):
// the courtyard fight — the Dutch fall on cue. S4d (cut at 755f): Pattimura
// + Martha side by side as her line is spoken.
// S4b FIXED 5 Des after stills QA: camera was at x=-14, he passed it at f648
// and the f661 fall was off-frame — now at x=0: he is ~10 m away at f661
// (~26% of frame), gate visible behind him.
// S4c FIXED 5 Des after stills QA: old static camera aimed at an empty point
// (hero 29 deg off-axis) — now TRACKS Pattimura like S4a, z=10: 2 m north of
// the south building (z 12..18).
// S4d FIXED 5 Des after stills QA: old static camera cut Martha off and lost
// Pattimura as he walked west — now TRACKS him, Martha + fighters walk with him.
const S4a = (f: number) => { const u = pattAt(f); return dolly([u.x - 8, 2.4, 9], [u.x, 1.3, 0.5], pushK(f, 514, 0.0012), { fov: 44 }); };
const S4b = (f: number) => dolly([0, 2.6, 0], [-30, 1.8, 0], pushK(f, 573, 0.0015), { fov: 46 }); // he is ~10 m away when the doors fall at f661 — POV beat: YOU are in the fort as the charge storms through the gate at you
const S4c = (f: number) => { const u = pattAt(f); return dolly([u.x - 6, 3, 10], [u.x, 1.4, 2], pushK(f, 684, 0.0015), { fov: 54, roll: -0.10 }); }; // DUTCH -5.7 deg: the fight is chaos, the angle is wrong on purpose
const S4d = (f: number) => { const u = pattAt(f); return dolly([u.x - 5, 3.0, 10.8], [u.x + 1, 1.5, 1.5], pushK(f, 755, 0.0015), { fov: 50 }); };
// S5 Beetjes: S5a the Dutch column marching toward the empty fort from the
// west (the column stands WEST of the gate, Beetjes ahead inside); S5b (cut at
// EMPTY 946f): Pattimura hiding with his fighters in the jungle; S5c (cut at
// HABIS 1021f): high crane-up over the column, surrounded from all sides.
const S5a = (f: number) => dolly([-54, 3, 8], [-32, 1.6, 6], pushK(f, 869, 0.0012), { fov: 46 }); // on the road, looking east at the column + gate
const S5b = (f: number) => dolly([62, 2.6, 8], [70, 1.5, 0], pushK(f, 946, 0.0015), { fov: 44 });
// S5c FIXED 5 Des: crane lowered (y 20->14, rise 0.06->0.04, closer in) —
// soldiers ~12% instead of tiny dots, ray still clears the west wall top by ~3.3 m.
const S5c = (f: number) => dolly([-26, 14 + (f - 1021) * 0.04, 14], [-35, 0, 6], pushK(f, 1021, 0.0012), { fov: 50 });
// S6 snap: Pattimura before the fort at dawn, mist, the flag coming down —
// close medium (S6a); then the flag itself, sliding down the pole (S6b, cut at
// UNLUCKILY 1182f), the bigger Dutch force arriving behind it.
const S6a = (f: number) => dolly([-44, 2.6, 6], [-32, 1.8, 0], pushK(f, 1070, 0.0015), { fov: 44 });
const S6b = (f: number) => dolly([20, 4, 0], [30, 6, 10], pushK(f, 1182, 0.0015), { fov: 40 });
// S7 analogy: S7a macro on the ember in the dry straw; S7b (cut at ONE_FORT
// 1289f): the Maluku map — islands light up one by one; S7c (cut at THAT_IS
// 1366f): Pattimura beside the map, pointing at the lit islands.
// S7b FIXED 5 Des: pulled to 4 m from the board — board ~49% of frame width,
// Dutch flag out of frame.
const S7a = (f: number) => dolly([24.5, 1.0, 18.5], [26, 0.4, 16], pushK(f, 1236, 0.0015), { fov: 38 });
const S7b = (f: number) => dolly([26, 2, 12], [30, 1.5, 12], pushK(f, 1289, 0.0015), { fov: 42 });
const S7c = (f: number) => dolly([18, 2.8, 6], [27, 1.6, 13], pushK(f, 1366, 0.0015), { fov: 44 }); // from the north side: (18,2.8,18) sat ON the south building's edge (clearance FAIL)
// S8 consequence: S8a the capture in the Siri Sori jungle clearing; S8b (cut at
// BETRAYED 1554f): the gallows before Fort Victoria — FAR, respectful, Pattimura
// small in frame; S8c (cut at AGE34 1636f): slow crane-up over the gallows + sea.
// S8a FIXED 5 Des after stills QA: Beetjes blocked the hero — camera now from
// the south-west, cluster re-staged so all six figures are in frame.
// S8b/S8c FIXED 5 Des after stills QA: old camera (112,3,14) had a jungle tree
// filling the frame — now far west in the clear z=0 corridor.
const S8a = (f: number) => dolly([79, 2.8, 10], [88, 1.5, 0], pushK(f, 1425, 0.0015), { fov: 52, roll: 0.06 }); // slight DUTCH +3.4 deg: the betrayal is awkward, the world tilts a little
const S8b = (f: number) => dolly([100, 4, 0], [142, 2, 0], pushK(f, 1554, 0.0012), { fov: 50 });
const S8c = (f: number) => dolly([100, 4 + (f - 1636) * 0.03, 0], [142, 2.5, 0], pushK(f, 1636, 0.0012), { fov: 50 });
// S9 callback: the street sign + the crowd waving (S9a); then the Rp 1.000
// banknote close-up, Pattimura's face on the note (S9b, cut at TODAY 1767f).
// S9b FIXED 5 Des after stills QA: board was cropped left/right — camera pulled
// back to ~9.5 m, whole 3.2 m board in frame, Pattimura beside it.
const S9a = (f: number) => dolly([-84, 3.2, 16], [-70, 2, 6], pushK(f, 1665, 0.0012), { fov: 50 });
const S9b = (f: number) => dolly([-55.3, 2.7, 8.7], [-62, 1.6, 2], pushK(f, 1767, 0.0015), { fov: 40 });

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 53, cut: true, s: S1b },
  ],
  2: [
    { f: 106, s: S2a },
    { f: 207, cut: true, s: S2b }, // CUT, not a glide: the 64 m camera sweep dragged the look-ray across the south gate post (clearance FAIL)
  ],
  3: [
    { f: 304, s: S3a },
    { f: 477, cut: true, s: S3b },
  ],
  4: [
    { f: 514, s: S4a },
    { f: 573, cut: true, s: S4b },
    { f: 684, cut: true, s: S4c },
    { f: 755, cut: true, s: S4d },
  ],
  5: [
    { f: 869, s: S5a },
    { f: 946, cut: true, s: S5b },
    { f: 1021, cut: true, s: S5c },
  ],
  6: [
    { f: 1070, s: S6a },
    { f: 1182, cut: true, s: S6b },
  ],
  7: [
    { f: 1236, s: S7a },
    { f: 1289, cut: true, s: S7b },
    { f: 1366, cut: true, s: S7c },
  ],
  8: [
    { f: 1425, s: S8a },
    { f: 1554, cut: true, s: S8b },
    { f: 1636, cut: true, s: S8c },
  ],
  9: [
    { f: 1665, s: S9a },
    { f: 1767, cut: true, s: S9b },
  ],
};

// impact kick: NONE in this video — the gate falls and the Resident falls are
// staged without camera shake (skill forbids camera shake except one deliberate
// impact; there is none here).
const KICKS: [number, number][] = [];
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
