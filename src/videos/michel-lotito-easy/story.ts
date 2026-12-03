// Timeline of the Michel Lotito short — "He Ate an Entire Airplane — One
// Kilogram at a Time." (Video 56, True Toon Tales).
// Vertical 9:16, 720x1280, 30 fps, 2440 frames (81.31 s voice, words.json:
// ~/cartoon-shorts-10/michel-lotito/voice/words.json, 282 words, Casper EN speed 150).
// Shots timed to the voice words; camera grammar from the bridge short: continuous
// slow push-ins (creeping holds), smootherstep glides 24-32 f, big reframes are cuts,
// impacts are 7-frame kicks that flip sign every frame, no hand-held float, no
// whip-pans. Every visual reaction lands 0-3 frames before its word.
//
// KUALITAS REFERENSI — VIDEO ES PUTER (Kondo, 2 Des 2026): round smooth shapes,
// characters BIG in frame (medium/close-up dominant, 60-70% frame height), warm soft
// light, harmonious palette, cameras wide -> medium -> close-up -> cutaway -> high
// angle -> golden hour. No sharp boxes, no facets.
//
// SUN KINK STANDARD (3 Des 2026, skill): texture per object (dirt pebbles one
// by one, planked table/steps, brushed steel, rivets + panel lines + highlight
// on the Cessna, folded skirt/valance), readable props (plaque "GUINNESS WORLD
// RECORD STRANGEST DIET", stage sign "MONSIEUR MANGETOUT", shredder label),
// low-angle hero shot for the plaque (S7a), dust puffs at the step-down (S4).
//
// REFERENSI DULU (3 Des 2026, skill): every object checked against a real
// photo first — see ~/workspace/cartoon-shorts-10/michel-lotito/REFERENCES.md
// (Cessna 150, 1970s bike/trolley/TV, Grenoble houses, Alps, plane trees).
//
// ANIMASI & KAMERA (3 Des 2026, skill): walk at uniform ~2.5 m/s with a
// distance-based march phase (feet planted, no slip); S4a tracking with lag +
// look-ahead; S4b boom-down + orbit arc; hook push-ins at 6-7%/s; the saw
// actually saws in S3a (world.ts animates the 3D saw, the strip lies on the
// table until it goes to his mouth after "oiled").
//
// WORLD LAYOUT (metres, y=0 ground, stage top y=1.0):
// - A fairground square in Grenoble: grass ground x -90..90, z -70..70; a dirt
//   circle under the stage; French town houses ringing the square; round trees
//   at the square edges; the Alps ringing the horizon.
// - The stage: wooden platform x -12..12, z -6..6, top y=1.0; red curtain
//   backdrop at z=-6 (y 1..7.5); bunting above; a table on stage at (3, 1, 0.5)
//   with metal strips, mineral-oil bottle, water jug, saw; a paper shredder at
//   (-7, 1, 1); banana + boiled egg appear on the table in S5b only.
// - The Cessna 150: parked on the grass LEFT of the stage, centre (-26, 0, -3),
//   nose toward +x (toward the stage), high wing spanning z -8..2. It loses
//   parts across the video (see planeState): whole (S1-S3) -> right wing gone
//   (S4) -> right wing + tail gone (S5-S6) -> skeleton, fuselage + fin only
//   (S7-S8). Each change hides behind a hard cut.
// - The pile of things already eaten (bicycles, a supermarket trolley, TVs)
//   stands right of the stage at (18, 0, -5).
// - Lotito walks FORWARD from the table to the plane in S4 (930-1250): table
//   (3, 1, 0.5) -> stage edge (-11, 1, -1) -> steps down (1090-1150) -> (-23.5, 0.06, -0.5).
// Camera safety (Video 17 lesson): every tree trunk stands >= 5 m from every
// camera path — enforced at build time in world.ts (camClear) and verified by
// ~/workspace/cartoon-shorts-10/michel-lotito/check-clearance.py.
//
// RIG CHECK (every script action: BISA, or "Stage it as" — skill 3d-video-studio):
// - "tore a strip of metal ... swallowed it" -> Lotito at the stage table,
//   lifts a metal strip to his mouth, chews — BISA (stand front, armTo + expr,
//   metal-strip prop 3D in world.ts).
// - "called himself Monsieur Mangetout" -> Lotito bows centre stage, crowd
//   applauds — BISA (stand + headTilt bow, crowd wave).
// - "cut each one into tiny pieces" -> Lotito saws a metal strip at the table
//   — BISA (close-up table + hand near the saw, metal pieces 3D).
// - "oiled them ... washed down with water" -> oil bottle poured + big water
//   jug drunk — BISA (props 3D on the table, armTo).
// - "sat on stage and ate it, piece by piece" -> Lotito at the table eating
//   pieces, the plane beside the stage visibly losing parts — BISA (stand at
//   table + planeState per shot).
// - "stomach lining twice as thick" -> Lotito at the table, hand on his belly,
//   grinning — BISA (stand, hand to belly via headTilt + expr grin).
// - "banana and boiled egg made him sick" -> banana + egg on the table, Lotito
//   pained holding his stomach, crowd laughing — BISA (props 3D + expr pained).
// - "paper shredder" (analogy) -> cutaway: the shredder on stage swallowing
//   paper strips — BISA (world prop + animated paper strips).
// - "Guinness gave him a plaque ... he ate that too" -> Lotito holds up the
//   gold plaque, then bites it — BISA (plaque prop 3D + bite pose).
// - "eighteen bicycles, fifteen trolleys, seven televisions" -> the pile of
//   bikes + trolley + TVs beside the stage — BISA (world props, recognised).
// - "remember Michel Lotito" -> Lotito smiling, waving, the plane skeleton
//   behind him — BISA (stand, expr smile, wave).
//
// TABEL KONTINUITAS (every change happens ON SCREEN in the named setup):
// - the stage + table + shredder: whole throughout (S1-S8).
// - the Cessna: whole (S1-S3) -> right wing gone (S4) -> right wing + tail
//   gone (S5-S6) -> skeleton (S7-S8); changes hide behind hard cuts.
// - Lotito: at the table (S1) -> centre stage bowing (S2) -> at the table
//   (S3) -> walks to the plane (S4) -> at the table (S5) -> shredder + table
//   (S6) -> centre stage with the plaque (S7) -> by the plane skeleton (S8).
// - the crowd: around the stage throughout, cheering / gasping / laughing.
// - sky: day blue (S1-S7) -> golden hour (S8).
export const FPS = 30;
export const TOTAL = 2440;
export const D0 = 0; // ground level (m)
export const STAGE_TOP = 1.0; // stage platform height
export const TABLE_POS: V3 = [3, STAGE_TOP, 0.5]; // Lotito's table on stage
export const SHREDDER_POS: V3 = [-7, STAGE_TOP, 1]; // paper shredder on stage
export const PLANE_POS: V3 = [-26, 0, -3]; // Cessna 150 centre, nose toward +x
export const PILE_POS: V3 = [18, 0, -5]; // pile of bikes / trolley / TVs
export const ENDCARD_START = 2290; // last 5 s: Subscribe + Like + Share (visual only)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- story beats (frames at 30 fps, from words.json) ----------------
export const TORE = 9;           // "tore" 0.30 s — hook punch verb
export const WHOLE = 97;         // "whole." 3.24 s — end of the hook line
export const BECAUSE = 288;      // "because" 9.60 s — the motive lands before 10 s
export const ELSE = 345;         // "else." 11.50 s — end of the hook
export const IN = 371;           // "In" 12.36 s — start of the setting
export const GRENOBLE = 376;     // "Grenoble" 12.52 s
export const SIXTEEN = 554;      // "sixteen," 18.46 s
export const EAT = 615;          // "eat." 20.50 s — end of the setting
export const STARTED = 640;      // "started" 21.32 s — start of the action
export const BICYCLE = 670;      // "bicycle," 22.34 s
export const TROLLEY = 741;      // "trolley." 24.70 s
export const CUT = 776;          // "cut" 25.86 s
export const TINY = 797;         // "tiny" 26.58 s
export const OILED = 829;        // "oiled" 27.62 s
export const WATER = 908;        // "water." 30.28 s — end of the action
export const THEN = 930;         // "Then" 31.00 s — start of the snap
export const CESSNA = 1024;      // "Cessna" 34.14 s
export const FOR = 1072;         // "For" 35.74 s — two years
export const STAGE = 1106;       // "stage" 36.88 s
export const PIECE = 1136;       // "piece" 37.88 s
export const GONE = 1217;        // "gone." 40.58 s — end of the snap
export const LUCKILY = 1250;     // "Luckily," 41.68 s — start of the deadpan
export const TWICE = 1290;       // "twice" 43.00 s — stomach lining twice as thick
export const CUT2 = 1349;        // "cut" 44.96 s — the metal never cut him
export const HIM = 1354;         // "him." 45.14 s
export const UNLUCKILY = 1378;   // "Unluckily," 45.92 s — the banana
export const BANANA = 1403;      // "banana" 46.76 s
export const SICK = 1444;        // "sick." 48.12 s
export const STAND = 1505;       // "stand." 50.16 s — end of the deadpan
export const SO = 1529;          // "So" 50.96 s — start of the explanation
export const DYING = 1564;       // "dying?" 52.14 s
export const THINK = 1594;       // "Think" 53.14 s
export const SHREDDER = 1610;    // "shredder." 53.66 s — think of a paper shredder
export const DISSOLVED = 1684;   // "dissolved" 56.12 s
export const THROUGH = 1812;     // "through." 60.40 s — end of the explanation
export const GUINNESS = 1847;    // "Guinness" 61.58 s — start of the consequence
export const PLAQUE = 1864;      // "plaque" 62.12 s
export const ATE2 = 1929;        // "ate" 64.30 s — and he ate that too
export const TOO = 1938;         // "too." 64.60 s
export const BY = 1964;          // "By" 65.46 s
export const EIGHTEEN = 2017;    // "eighteen" 67.22 s
export const BICYCLES = 2030;    // "bicycles," 67.66 s
export const FIFTEEN = 2054;     // "fifteen" 68.46 s
export const TROLLEYS = 2065;    // "trolleys," 68.82 s
export const SEVEN = 2087;       // "seven" 69.58 s
export const TVS = 2098;         // "televisions," 69.92 s
export const AIRPLANE = 2144;    // "airplane." 71.46 s — end of the consequence
export const SO2 = 2174;         // "So" 72.46 s — start of the callback
export const REMEMBER = 2260;    // "remember" 75.32 s
export const LOTITO = 2278;      // "Lotito." 75.92 s
export const HUNGRY = 2348;      // "hungry." 78.28 s
export const NOT = 2416;         // "not." 80.54 s — the last word

// ---------------- beat boundaries (frames) ----------------
// Hook 0-371 | Setting 371-640 | Action 640-930 | Snap 930-1250 |
// Deadpan 1250-1529 | Explanation 1529-1847 | Consequence 1847-2174 |
// Callback 2174-2440

// ---------------- animated world state (0..1, no pop-in anywhere) ----------------
/** no white flash in this video: no lightning, no explosion — flashAt stays 0 */
export const FLASHES: number[] = [];
export const flashAt = (_f: number): number => 0;
/** Lotito's path: [frame, x, y, z] keys, smooth-interpolated. He arrives at
 *  each shot's position BY its opening cut (a hard cut hides the repositioning);
 *  inside a tracking shot he moves forward smoothly — never walks in place.
 *  S4 (930-1250): he walks FORWARD from the table to the plane at a near-uniform
 *  ~2.5 m/s (keys respaced 3 Des 2026: the old keys ran 1.5-4.2 m/s, so the feet
 *  slid), stepping down off the stage at f ~1090-1150 (stage edge x=-12). */
const LOTITO_KEYS: [number, number, number, number][] = [
  [0, 3, 1.0, 0.5], [371, 3, 1.0, 0.5],
  [371, 0, 1.0, 0], [640, 0, 1.0, 0],
  [640, 3, 1.0, 0.5], [930, 3, 1.0, 0.5],
  [1010, -3.6, 1.0, 0], [1090, -10.2, 1.0, -1], [1150, -14.5, 0.06, -1.6],
  [1250, -23.5, 0.06, -0.5],
  [1250, 3, 1.0, 0.5], [1529, 3, 1.0, 0.5],
  [1529, -7, 1.0, 1], [1610, -7, 1.0, 1],
  [1610, 3, 1.0, 0.5], [1847, 3, 1.0, 0.5],
  [1847, 0, 1.0, 0], [2174, 0, 1.0, 0],
  [2174, -20, 0.06, 0], [TOTAL, -20, 0.06, 0],
];
export const lotitoAt = (f: number): { x: number; y: number; z: number; moving: boolean } => {
  let x = LOTITO_KEYS[0][1], y = LOTITO_KEYS[0][2], z = LOTITO_KEYS[0][3];
  let moving = false;
  for (let i = 1; i < LOTITO_KEYS.length; i++) {
    const [f0, x0, y0, z0] = LOTITO_KEYS[i - 1], [f1, x1, y1, z1] = LOTITO_KEYS[i];
    if (f >= f0 && f <= f1) {
      const u = smooth((f - f0) / Math.max(1, f1 - f0));
      x = x0 + (x1 - x0) * u; y = y0 + (y1 - y0) * u; z = z0 + (z1 - z0) * u;
      moving = Math.hypot(x1 - x0, z1 - z0) > 0.5 && u > 0.02 && u < 0.98;
      break;
    }
    x = x1; y = y1; z = z1;
  }
  return { x, y, z, moving };
};
/** distance-based march phase: one cycle per 1.6 m of ground covered (2 steps
 *  of 0.8 m), so the stance foot stays planted at ANY walking speed — a fixed
 *  1.4 Hz phase slid the feet whenever the speed left 2.24 m/s. Pure function
 *  of f (counts only the S4 walk segments; teleports between shots excluded). */
export const lotitoPhase = (f: number): number => {
  let d = 0;
  for (let i = 1; i < LOTITO_KEYS.length; i++) {
    const [f0, x0, , z0] = LOTITO_KEYS[i - 1], [f1, x1, , z1] = LOTITO_KEYS[i];
    if (f1 <= f0 || f0 < THEN || f1 > LUCKILY) continue;
    const seg = Math.hypot(x1 - x0, z1 - z0);
    if (f <= f0) break;
    if (f >= f1) { d += seg; continue; }
    d += seg * smooth((f - f0) / (f1 - f0));
    break;
  }
  return (d / 1.6) % 1;
};
/** Lotito's pose: "march" while he walks to the plane (S4); "stand" everywhere
 *  else (at the table, bowing, holding the plaque, waving). */
export const lotitoPose = (f: number): "stand" | "march" =>
  (f >= THEN && f < LUCKILY && lotitoAt(f).moving) ? "march" : "stand";
/** the Cessna's state per shot: 0 = whole, 1 = right wing gone, 2 = right wing
 *  + tail gone, 3 = skeleton (fuselage + fin + gear only). Changes hide behind
 *  hard cuts at the shot boundaries. */
export const planeState = (id: number): number =>
  id <= 3 ? 0 : id === 4 ? 1 : id <= 6 ? 2 : 3;

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night" | "silver";
export type Crowd = "hook" | "setting" | "action" | "snap" | "deadpan" | "explain" | "consequence" | "callback";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 371, light: "day", crowd: "hook", tau: (t) => t },        // hook: STOP SCROLL — Lotito bites a metal strip at the table
  { id: 2, a: 371, b: 640, light: "day", crowd: "setting", tau: (t) => t },   // setting: the Grenoble fairground wide, then the bow
  { id: 3, a: 640, b: 930, light: "day", crowd: "action", tau: (t) => t },    // action: sawing + oiling + drinking at the table
  { id: 4, a: 930, b: 1250, light: "day", crowd: "snap", tau: (t) => t },     // snap: the walk to the Cessna + the high-angle plane shot
  { id: 5, a: 1250, b: 1529, light: "day", crowd: "deadpan", tau: (t) => t }, // deadpan: belly pat — unluckily, the banana and the egg
  { id: 6, a: 1529, b: 1847, light: "day", crowd: "explain", tau: (t) => t }, // explanation: the shredder cutaway + steady eating
  { id: 7, a: 1847, b: 2174, light: "day", crowd: "consequence", tau: (t) => t }, // consequence: the gold plaque — and he bites it
  { id: 8, a: 2174, b: TOTAL, light: "golden", crowd: "callback", tau: (t) => t }, // callback: golden hour by the plane skeleton
];
/** crossfades (frames) at place/time changes; longer (18 f) at the callback echo */
export const XFADE: Record<number, number> = { 2: 8, 3: 8, 4: 8, 5: 8, 6: 8, 7: 8, 8: 18 };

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
// S1 hook — STOP SCROLL. S1a: Lotito BIG at the table, biting the metal strip,
// the crowd gasping behind him — from frame 0. S1b (hard cut at f=60): his
// chewing face, BIG (~62% frame height). S1c (hard cut at f=150): pulled back
// — Lotito at the table, the Cessna in the distance down the dirt path.
const S1a = (f: number) => dolly([5.5, 2.7, 5.0], [3, 2.3, 0.5], pushK(f, 0, 0.0022), { fov: 44 }); // camera upgrade 3 Des: hook push-in ~6%/s (katalog 6-10%/s)
const S1b = (f: number) => dolly([3.8, 2.8, 2.8], [3, 2.75, 0.5], pushK(f, 60, 0.0024), { fov: 40 });
const S1c = (f: number) => dolly([16, 4, 6], [0, 1.8, 0], pushK(f, 150, 0.0012), { fov: 50 }); // QA 3 Des: reframed to look WEST along the stage — Lotito at the table centre, the Cessna in the distance, the dirt path leading the eye (9:16 cannot hold stage + plane from the south)
// S2 setting: the Grenoble fairground wide — stage, plane, houses, Alps, crowd
// (S2a), then Lotito centre stage, bowing at "Monsieur Mangetout" (S2b glides in at 440f)
const S2a = (f: number) => dolly([20, 7, 30], [-8, 2, -4], pushK(f, 371, 0.0012), { fov: 52 });
const S2b = (f: number) => dolly([4, 2.8, 7], [0, 2.2, 0], pushK(f, 440, 0.0015), { fov: 44 });
// S3 action — at the table. S3a: Lotito sawing a metal strip, the pile of
// bikes/trolley/TVs beside the stage. S3b (hard cut at CUT 776f): close-up on
// the oil bottle + water jug as he oils the piece and drinks.
const S3a = (f: number) => dolly([6.5, 2.6, 5.5], [3, 2.0, 0.5], pushK(f, 640, 0.0012), { fov: 44 });
const S3b = (f: number) => dolly([4.6, 2.4, 3.2], [3, 1.9, 0.5], pushK(f, 776, 0.0015), { fov: 40 });
// S4 snap — the walk to the plane. S4a: the camera TRACKS Lotito as he walks
// forward off the stage toward the Cessna. S4b (hard cut at CESSNA 1024f): high
// angle DOWN at the whole Cessna, Lotito arriving beside it, pointing at the wing.
const S4a = (f: number) => { const d = lotitoAt(f - 6), a = lotitoAt(f + 9); return dolly([d.x + 2.0, d.y + 1.4, 4.5], [a.x, a.y + 1.0, -0.5], pushK(f, 930, 0.0012), { fov: 40 }); }; // QA 3 Des: tightened so the march reads bigger against the curtain; camera upgrade 3 Des: tracking with a 6 f lag + 9 f look-ahead (damped follow, gaze leads the walk)
const S4b = (f: number) => { const d = lotitoAt(f); const y = 11 - 2 * smooth((f - 1024) / 226); return dolly([d.x + 12, y, 14], [d.x - 6, 0.5, -2.5], pushK(f, 1024, 0.001), { fov: 56 }); }; // QA 3 Des: pulled back + widened so the WHOLE Cessna fits with Lotito beside it (was half cut off at the left edge); camera upgrade 3 Des: boom-down 11 -> 9 m + the tracking arc around the Cessna
// S5 deadpan: S5a — Lotito at the table, hand on his belly, grinning (the
// stomach lining beat). S5b (hard cut at UNLUCKILY 1378f): the banana + boiled
// egg on the table, Lotito pained, holding his stomach.
const S5a = (f: number) => dolly([5.5, 2.6, 5], [3, 2.2, 0.5], pushK(f, 1250, 0.0012), { fov: 44 });
const S5b = (f: number) => dolly([4.6, 2.4, 3.5], [3, 2.0, 0.5], pushK(f, 1378, 0.0015), { fov: 40 });
// S6 explanation: S6a (hard cut at SO 1529f) — THE CUTAWAY: the paper shredder
// on stage, swallowing paper strips. S6b (hard cut at SHREDDER 1610f): Lotito
// at the table eating metal steadily, calm.
const S6a = (f: number) => dolly([-5, 2.3, 4.5], [-7, 1.7, 1], pushK(f, 1529, 0.0015), { fov: 40 });
const S6b = (f: number) => dolly([6, 2.6, 6], [3, 2.2, 0.5], pushK(f, 1610, 0.0012), { fov: 44 });
// S7 consequence — the plaque: Lotito centre stage holding up the gold plaque,
// the crowd cheering (S7a), then the close-up as he bites it (S7b, hard cut at
// ATE2 1929f).
const S7a = (f: number) => dolly([5, 1.9, 8], [0, 2.7, 0], pushK(f, 1847, 0.0012), { fov: 38 }); // Sun Kink: LOW ANGLE hero shot — the plaque held high against the curtain (QA 3 Des: fov 46->38 so Lotito + plaque read bigger)
const S7b = (f: number) => dolly([1.5, 2.8, 3.5], [0, 2.6, 0], pushK(f, 1929, 0.0022), { fov: 40 }); // camera upgrade 3 Des: bite push-in ~6%/s
// S8 callback — golden-hour wide echoing the hook (S8a): the plane skeleton,
// Lotito waving beside it, the crowd; then his smiling close-up at LOTITO
// 2278f (S8b glides in).
const S8a = (f: number) => dolly([-8, 6, 20], [-20, 1.5, -1], pushK(f, 2174, 0.001), { fov: 52 });
const S8b = (f: number) => dolly([-18, 2.2, 4.5], [-20, 1.8, 0], pushK(f, 2278, 0.0018, 0.004, 30), { fov: 40 });

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 60, cut: true, s: S1b }, // hard cut at 2 s: biting -> his chewing face
    { f: 150, cut: true, s: S1c }, // hard cut at 5 s: the table + the Cessna wide
  ],
  2: [
    { f: 371, s: S2a },
    { f: 440, dur: 30, s: S2b },
  ],
  3: [
    { f: 640, s: S3a },
    { f: 776, cut: true, s: S3b },
  ],
  4: [
    { f: 930, s: S4a },
    { f: 1024, cut: true, s: S4b },
  ],
  5: [
    { f: 1250, s: S5a },
    { f: 1378, cut: true, s: S5b },
  ],
  6: [
    { f: 1529, s: S6a },
    { f: 1610, cut: true, s: S6b },
  ],
  7: [
    { f: 1847, s: S7a },
    { f: 1929, cut: true, s: S7b },
  ],
  8: [
    { f: 2174, s: S8a },
    { f: 2278, dur: 28, s: S8b },
  ],
};

// impact kicks: the first bite at TORE (9f) and the plaque bite at ATE2 (1929f).
// Flip sign every frame, decay over 7 f.
const KICKS: [number, number][] = [
  [TORE / FPS, 0.25],
  [ATE2 / FPS, 0.25],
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
