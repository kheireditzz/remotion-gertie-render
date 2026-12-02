// Timeline of the Roy Sullivan short — "Lightning Struck Him Seven Times. He
// Walked Away Every Time." (Video 32, True Toon Tales).
// Vertical 9:16, 720x1280, 30 fps, 2730 frames (90.98 s voice, words.json:
// ~/cartoon-shorts-10/roy-sullivan/voice/words.json, 286 words, Casper EN speed 150).
// Shots timed to the voice words; camera grammar from the bridge short: continuous
// slow push-ins (creeping holds), smootherstep glides 24-32 f, big reframes are cuts,
// impacts are 7-frame kicks that flip sign every frame, no hand-held float, no
// whip-pans. Every visual reaction lands 0-3 frames before its word.
//
// KUALITAS REFERENSI — VIDEO ES PUTER (Kondo, 2 Des 2026): round smooth shapes
// (sphere pine canopies, big round character heads + full round bodies), characters
// BIG in frame (medium/close-up dominant, 60-70% frame height), warm soft light,
// harmonious palette, cameras wide -> medium -> close-up -> cutaway -> high angle ->
// golden hour. No sharp boxes, no facets.
//
// WORLD LAYOUT (metres, y=0 ground, front faces +z):
// - The ranger station yard at the origin: the station house at (-8,0,-8), the
//   fire lookout tower at (10,0,-12), the dirt road along z=2..5, Roy's truck
//   at (16,0,3).
// - Roy's home at (-28,0,-16): small house + front yard at (-26,0,-12).
// - The fishing pool at (34,0,-30): pond + bank + reeds; Roy fishes at (31,0,-25).
// - The ridge trail along z=8..10: Roy walks FORWARD there in S2b; the hiking
//   ankle strike (1976) is on the trail at (4,0,10).
// - The explanation diorama at (-42,0,-30): a hill patch with a mini tower, a
//   mini tree and a mini Roy — the bolt strikes the tallest (mini Roy).
// - The Blue Ridge mountains ring the horizon (big rounded hills at radius ~120).
// Camera safety (Video 17 lesson): every tree trunk stands >= 5 m from every camera
// path — enforced at build time in world.ts (camClear) and verified by
// ~/workspace/cartoon-shorts-10/roy-sullivan/check-clearance.py.
//
// RIG CHECK (every script action: BISA, or "Stage it as" — skill 3d-video-studio):
// - "lightning struck" (x7) -> a 3D jagged bolt (emissive zigzag + glow + white
//   flash + 7-frame kick) striking tower / truck / yard / station / trail / pond
//   (S1/S3/S4/S6) — BISA (sky effect).
// - "hair on fire" (1972, 1973, 1977) -> orange + yellow flame cones above Roy's
//   head + grey smoke puffs — BISA (world prop, hairFire).
// - "knocked him out cold" -> Roy dissolves to sitting on the ground, dazed
//   (S3b) — STAGE IT AS (rig flat 2D cannot lie prone; sitOn is allowed).
// - "he walked away" / walking the ridge -> walk cycle + forward translate on
//   the trail (S2b) — BISA (walk, no treadmill).
// - "coworkers keeping their distance" -> 3 rangers stand 8-10 m away, backs
//   turned, whispering (S5b) — BISA.
// - "Guinness gave him the record" -> Roy holds the certificate (prop "paper"),
//   smiling, two scorched hats on a display table (S7a) — BISA.
// - "fishing" -> Roy stands at the pond bank, rod leaning beside him (S4d) —
//   STAGE IT AS (no rod-in-hand prop; the pond + bobber sell it).
// - "the tallest thing for miles" -> the diorama: mini tower, mini tree, mini
//   Roy on a hill patch; the bolt picks the tallest (S6b) — BISA.
//
// TABEL KONTINUITAS (every change happens ON SCREEN in the named setup):
// - lightning bolt: huge in the stormy sky (S1) -> strikes the tower (S3a) ->
//   strikes the truck (S3b) -> strikes Roy in the yard (S3c) -> strikes the
//   station / truck / trail / pond (S4a-d) -> hovers seeking the tallest (S6a)
//   -> strikes mini Roy in the diorama (S6b) -> gone, storm cleared (S7-S8).
// - Roy's hair: normal (S1-S3) -> ON FIRE (S4a 1972, S4b 1973, S4d 1977) ->
//   normal again (S5 on — it grew back, per Guinness "new hair re-fired").
// - Roy's truck: parked on the road (S3b) -> scorched + smoking after the 1969
//   strike -> parked again, scorched (S4b 1973) -> gone after S4.
// - ranger hats: on Roy's head (S1-S6) -> TWO scorched hats on the display
//   table (S7a).
// - sky: stormy grey-blue (S1-S6, dark storm clouds) -> clear golden hour (S8).
// - tower: standing, intact (S2) -> struck, smoking (S3a on) -> still standing,
//   scorched (S4 on).
export const FPS = 30;
export const TOTAL = 2730;
export const D0 = 0; // ground (m)
export const STATION: V3 = [-8, 0, -8]; // ranger station house
export const TOWER: V3 = [10, 0, -12]; // fire lookout tower
export const TRUCK: V3 = [16, 0, 3]; // Roy's ranger truck on the dirt road
export const HOME: V3 = [-28, 0, -16]; // Roy's house
export const POND: V3 = [34, 0, -30]; // fishing pool
export const DIORAMA: V3 = [-42, 0, -30]; // explanation diorama hill patch
export const ROY_HOOK: V3 = [0, 0, 0]; // Roy's hook close-up position
export const ROY_STATION: V3 = [-2, 0, -2]; // Roy at the station yard
export const ROY_TOWER: V3 = [8, 0, -6]; // Roy at the tower base
export const ROY_TRUCK: V3 = [14, 0, 3.5]; // Roy by his truck
export const ROY_HOME: V3 = [-26, 0, -12]; // Roy in his front yard
export const ROY_FISH: V3 = [31, 0, -25]; // Roy fishing at the pond bank
export const ROY_TRAIL: V3 = [4, 0, 10]; // Roy hiking on the ridge trail (1976)
export const ROY_RIDGE: V3 = [0, 0, 8]; // Roy on the ridge (callback)
export const ENDCARD_START = TOTAL - 150; // last 5 s: Subscribe + Like + Share (visual only)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- story beats (frames at 30 fps, from words.json) ----------------
export const LIGHTNING = 0;      // "Lightning" 0.00 s — hook punch word
export const STRUCK = 18;        // "struck" 0.60 s
export const SEVEN = 46;         // "seven" 1.54 s
export const ALIVE = 133;        // "alive." 4.46 s — end of the hook line
export const ROY = 162;          // "Roy" 5.40 s — start of the setting
export const RIDGES = 298;       // "ridges" 9.96 s
export const STORMS = 336;       // "storms." 11.22 s
export const JOB = 382;          // "job." 12.76 s
export const FIRST = 408;        // "first" 13.62 s — start of the action
export const BOLT = 416;         // "bolt" 13.88 s — STRIKE 1 (tower, 1942)
export const Y1942 = 439;        // "1942," 14.64 s
export const TOWER_W = 502;      // "tower." 16.74 s
export const BURNED = 531;       // "burned" 17.70 s
export const SHOE = 592;         // "shoe." 19.74 s
export const TWENTY = 619;       // "Twenty" 20.64 s — STRIKE 2 (truck, 1969)
export const DRIVING = 672;      // "driving" 22.40 s
export const TRUCK_W = 687;      // "truck." 22.90 s
export const KNOCKED = 718;      // "knocked" 23.96 s — the bolt hits
export const EYEBROWS = 768;     // "eyebrows." 25.60 s
export const YEAR = 802;         // "year" 26.76 s — STRIKE 3 (home, 1970)
export const STRUCK2 = 825;      // "struck" 27.50 s — the bolt hits
export const HOME_W = 839;       // "home." 27.98 s
export const THEN = 861;         // "Then" 28.70 s — start of the snap
export const WORSE = 874;        // "worse." 29.14 s
export const Y1972 = 901;        // "1972," 30.04 s — STRIKE 4 (hair on fire)
export const HAIR = 954;         // "hair" 31.82 s
export const FIRE = 964;         // "fire." 32.16 s
export const Y1973 = 998;        // "1973," 33.30 s — STRIKE 5 (hair on fire again)
export const AGAIN = 1041;       // "again," 34.72 s — the bolt hits
export const INSIDE = 1065;      // "inside" 35.50 s
export const TRUCK2 = 1080;      // "truck." 36.02 s
export const Y1976 = 1112;       // "1976," 37.08 s — STRIKE 6 (ankle)
export const ANKLE = 1158;       // "ankle." 38.60 s
export const Y1977 = 1192;       // "1977," 39.74 s — STRIKE 7 (fishing)
export const FISHING = 1237;     // "fishing," 41.26 s
export const BOLT2 = 1257;       // "bolt" 41.90 s — the bolt hits
export const STRUCK3 = 1261;     // "struck" 42.06 s
export const HEAD = 1287;        // "head," 42.92 s
export const FIRE2 = 1326;       // "fire" 44.22 s
export const CHEST = 1359;       // "chest" 45.30 s
export const STOMACH = 1371;     // "stomach." 45.72 s
export const LUCKILY = 1402;     // "Luckily," 46.74 s — start of the deadpan
export const SURVIVED = 1424;    // "survived" 47.48 s
export const SEVEN2 = 1443;      // "seven" 48.12 s
export const UNLUCKILY = 1485;   // "Unluckily," 49.50 s
export const COWORKERS = 1515;   // "coworkers" 50.52 s
export const DISTANCE = 1550;    // "distance" 51.68 s
export const STORM = 1566;       // "storm." 52.22 s
export const HERE = 1593;        // "Here" 53.10 s — start of the explanation
export const LIGHTNING2 = 1649;  // "Lightning" 54.98 s
export const TALLEST = 1670;     // "tallest" 55.68 s
export const TOWER2 = 1710;      // "tower," 57.02 s
export const TREE = 1729;        // "tree," 57.66 s
export const MAN = 1750;         // "man" 58.34 s
export const RIDGE = 1773;       // "ridge." 59.12 s
export const ROY2 = 1799;        // "Roy" 59.98 s
export const WORKED = 1807;      // "worked" 60.24 s
export const ALONE = 1815;       // "alone," 60.50 s
export const MOUNTAINS = 1857;   // "mountains," 61.92 s
export const SEASON = 1887;      // "season." 62.92 s
export const HE = 1911;          // "He" 63.72 s
export const TALLEST2 = 1924;    // "tallest" 64.14 s — the diorama bolt strikes
export const MILES = 1945;       // "miles," 64.84 s
export const LIGHTNING3 = 1978;  // "lightning" 65.94 s
export const ROD = 1985;         // "rod" 66.18 s
export const LEGS = 1997;        // "legs." 66.60 s
export const GUINNESS = 2029;    // "Guinness" 67.66 s — start of the consequence
export const RECORD = 2064;      // "record" 68.82 s
export const MOST = 2078;        // "most" 69.28 s
export const HUMAN = 2130;       // "human." 71.02 s
export const TWO = 2160;         // "Two" 72.02 s
export const SCORCHED = 2172;    // "scorched" 72.40 s
export const HATS = 2191;        // "hats" 73.04 s
export const DISPLAY = 2213;     // "display" 73.78 s
export const MUSEUMS = 2227;     // "museums." 74.24 s
export const PEOPLE = 2260;      // "people?" 75.34 s
export const STOPPED = 2285;     // "stopped" 76.18 s
export const STANDING = 2292;    // "standing" 76.40 s
export const NEXT = 2303;        // "next" 76.78 s
export const STORM2 = 2320;      // "storm." 77.36 s
export const SO = 2344;          // "So" 78.14 s — start of the callback
export const REMEMBER = 2353;    // "remember" 78.44 s
export const THUNDER = 2394;     // "thunder" 79.82 s
export const ROLLS = 2404;       // "rolls" 80.14 s
export const LIGHTNING4 = 2437;  // "Lightning" 81.26 s
export const NEVER = 2443;       // "never" 81.44 s
export const KILLED = 2451;      // "killed" 81.72 s
export const HIM = 2458;         // "him." 81.96 s
export const HE2 = 2464;         // "He" 82.16 s
export const DIED = 2482;        // "died" 82.76 s
export const Y1983 = 2494;       // "1983," 83.14 s
export const SEVENTYONE = 2528;  // "71," 84.28 s
export const ENTIRELY = 2574;    // "entirely." 85.80 s
export const UNLUCKIEST = 2615;  // "unluckiest" 87.18 s
export const ALIVE2 = 2634;      // "alive?" 87.82 s
export const LUCKIEST = 2668;    // "luckiest?" 88.94 s
export const YOU = 2692;         // "You" 89.76 s
export const DECIDE = 2701;      // "decide." 90.06 s — the last word

// ---------------- beat boundaries (frames) ----------------
// Hook 0-162 | Setting 162-407 | Action 407-861 | Snap 861-1402 |
// Deadpan 1402-1593 | Explanation 1593-2029 | Consequence 2029-2344 |
// Callback 2344-2730

// ---------------- animated world state (0..1, no pop-in anywhere) ----------------
/** lightning flash starts (white flash + kick + thunder): hook bolt + 7 strikes + diorama */
export const FLASHES = [0, BOLT, KNOCKED, STRUCK2, Y1972, AGAIN, Y1976, BOLT2, TALLEST2];
/** white flash opacity for frame f (4-frame decay after each flash start) */
export const flashAt = (f: number): number => {
  let a = 0;
  for (const s of FLASHES) {
    const n = f - s;
    // CAPPED at 0.8 (was 1.0): a full-white frame reads as a glitch — the scene
    // and the bolt must stay visible through the flash at every strike.
    if (n >= 0 && n < 4) a = Math.max(a, [0.8, 0.6, 0.35, 0.15][n]);
  }
  return a;
};
/** the lightning bolt: ground target + alpha, piecewise per beat.
 *  The bolt is a jagged zigzag from the sky (y ~55) to its target; it fades
 *  in over 6 f, holds, then fades out over 30 f — never a pop. */
export type BoltSeg = { a: number; b: number; target: V3; peak: number };
const BOLT_SEGS: BoltSeg[] = [
  { a: 0, b: 60, target: [0, 0, -40], peak: 1 },        // hook: bolt strikes the ridge
  { a: BOLT, b: 540, target: [TOWER[0], 12, TOWER[2]], peak: 1 }, // strike 1: the tower
  { a: KNOCKED - 6, b: 790, target: [TRUCK[0], 2, TRUCK[2]], peak: 1 }, // strike 2: the truck
  { a: STRUCK2 - 6, b: 880, target: [ROY_HOME[0], 2, ROY_HOME[2]], peak: 1 }, // strike 3: Roy at home
  { a: Y1972 - 6, b: 1010, target: [STATION[0], 6, STATION[2]], peak: 1 }, // strike 4: the station
  { a: AGAIN - 6, b: 1130, target: [TRUCK[0], 2, TRUCK[2]], peak: 1 }, // strike 5: the truck again
  { a: Y1976 - 6, b: 1190, target: [ROY_TRAIL[0], 1.5, ROY_TRAIL[2]], peak: 1 }, // strike 6: the trail
  { a: BOLT2 - 6, b: 1402, target: [ROY_FISH[0], 2, ROY_FISH[2]], peak: 1 }, // strike 7: Roy fishing
  { a: LIGHTNING2, b: 1773, target: [0, 30, -50], peak: 0.9 }, // explanation: the bolt hovers, seeking the tallest
  { a: TALLEST2 - 6, b: 2029, target: [DIORAMA[0], 2, DIORAMA[2]], peak: 1 }, // diorama: strikes mini Roy
];
export const boltAt = (f: number): { target: V3; alpha: number } => {
  for (const s of BOLT_SEGS) {
    if (f >= s.a && f < s.b) {
      const ain = smooth((f - s.a) / 6), aout = 1 - smooth((f - (s.b - 30)) / 30);
      return { target: s.target, alpha: s.peak * ain * aout };
    }
  }
  return { target: [0, 0, -40], alpha: 0 };
};
/** Roy's hair on fire: flame + smoke above his head (world prop).
 *  Windows: 1972 station (937-1010), 1973 truck (1029-1130), 1977 fishing (1254-1402). */
export type FlameWin = { a: number; b: number; pos: V3 };
const FLAME_WINS: FlameWin[] = [
  { a: Y1972, b: 1010, pos: [ROY_STATION[0], 2.15, ROY_STATION[2]] },
  { a: AGAIN, b: 1130, pos: [ROY_TRUCK[0], 2.15, ROY_TRUCK[2]] },
  { a: BOLT2, b: 1402, pos: [ROY_FISH[0], 2.15, ROY_FISH[2]] },
];
export const flameAt = (f: number): { pos: V3; alpha: number } => {
  for (const w of FLAME_WINS) {
    if (f >= w.a && f < w.b) {
      const ain = smooth((f - w.a) / 5), aout = 1 - smooth((f - (w.b - 25)) / 25);
      return { pos: w.pos, alpha: ain * aout };
    }
  }
  return { pos: [0, 2.15, 0], alpha: 0 };
};
/** the tower smokes after strike 1 (from 540f on, fading by 1402f) */
export const towerSmokeU = (f: number) => (f < 540 ? 0 : (1 - smooth((f - 1000) / 400)) * smooth((f - 540) / 30));
/** the truck smokes after strike 2 (700-1402f) and again after strike 5 */
export const truckSmokeU = (f: number) => {
  const w1 = f >= 700 && f < 1402 ? 1 - smooth((f - 1000) / 400) : 0;
  const w2 = f >= 1041 && f < 1402 ? 1 : 0;
  return Math.max(w1 * smooth((f - 700) / 20), w2 * smooth((f - 1041) / 20));
};
/** Roy runs OUT of the tower at "hiding" (474f) — from the tower base toward the
 *  camera, 56 f of forward motion (no treadmill) */
export const royRunAt = (f: number): { x: number; z: number; moving: boolean } => {
  const u = smooth((f - 474) / 56);
  return { x: 8 - 5 * u, z: -6 + 4 * u, moving: u < 0.995 };
};
/** Roy + 2 coworkers walk FORWARD along the ridge trail in S2b (300-407f) */
export const royWalkAt = (f: number, k: number): { x: number; z: number; moving: boolean } => {
  const u = smooth((f - (300 + k * 12)) / 90);
  return { x: 6 - k * 1.5 - 9 * u, z: 10 - k * 1.0 - 3 * u, moving: u < 0.995 };
};
/** in S7b the two coworkers STEP BACK from Roy (2254-2320f) */
export const stepBackAt = (f: number, k: number): number => smooth((f - (2254 + k * 10)) / 40) * 2.5;

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night" | "silver";
export type Crowd = "hook" | "setting" | "action" | "snap" | "deadpan" | "explain" | "record" | "callback";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 162, light: "day", crowd: "hook", tau: (t) => t },        // hook: STOP SCROLL — the bolt + Roy's shocked face
  { id: 2, a: 162, b: 407, light: "day", crowd: "setting", tau: (t) => t },   // setting: the ridge, the station, the tower, Roy walking
  { id: 3, a: 407, b: 861, light: "day", crowd: "action", tau: (t) => t },    // action: strikes 1-3 — tower, truck, home
  { id: 4, a: 861, b: 1402, light: "day", crowd: "snap", tau: (t) => t },     // snap: strikes 4-7 — hair on fire, ankle, fishing
  { id: 5, a: 1402, b: 1593, light: "day", crowd: "deadpan", tau: (t) => t }, // deadpan: luckily alive — unluckily, coworkers keep away
  { id: 6, a: 1593, b: 2029, light: "day", crowd: "explain", tau: (t) => t }, // explanation: the tallest thing + the diorama
  { id: 7, a: 2029, b: 2344, light: "day", crowd: "record", tau: (t) => t },  // consequence: the Guinness record + hats + people avoid him
  { id: 8, a: 2344, b: TOTAL, light: "golden", crowd: "callback", tau: (t) => t }, // callback: golden ridge, the storm has cleared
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
// S1 hook — STOP SCROLL. S1a: the lightning bolt itself, huge in the stormy sky,
// from frame 0. S1b (hard cut at f=60): Roy's shocked face looking up, BIG
// (~63% frame height), hair smoking. No establishing shot.
const S1a = (f: number) => dolly([0, 4, 20], [0, 26, -45], pushK(f, 0, 0.0008), { fov: 46 }); // the bolt in the sky
const S1b = (f: number) => dolly([0.6, 1.7, 5.7], [0, 2.2, 0.5], pushK(f, 60, 0.0015), { fov: 44 }); // Roy's shocked face, BIG
// S2 setting: the ridge wide (station + tower + forest + mountains), then Roy +
// 2 coworkers walk FORWARD along the ridge trail, the camera TRACKING alongside
// them from the south — profile, big, with the ridge + forest behind them
const S2a = (f: number) => dolly([-14, 7, 18], [0, 2, -20], pushK(f, 162, 0.0012), { fov: 50 });
const S2b = (f: number) => { const p = royWalkAt(f, 0); return dolly([p.x + 2, 2.2, p.z + 8], [p.x, 1.2, p.z], pushK(f, 300, 0.0012), { fov: 46 }); };
// S3 action — three strikes, three cuts. S3a: the tower strike — the bolt hits
// the tower, Roy runs out of it. S3b: the truck strike — Roy knocked out cold.
// S3c: the home strike — Roy in his front yard.
const S3a = (f: number) => dolly([2, 3, 6], [10, 8, -12], pushK(f, 407, 0.0012), { fov: 46 });
const S3b = (f: number) => dolly([7.5, 3, 12.5], [16, 1.3, 3], pushK(f, 619, 0.0012), { fov: 48 }); // pulled back + wider so the WHOLE truck fits in frame
const S3c = (f: number) => dolly([-22, 2, -6], [-26, 1.2, -12], pushK(f, 797, 0.0015), { fov: 46 });
// S4 snap — four strikes, four cuts. S4a: 1972, hair on fire at the station.
// S4b: 1973, hair on fire again by the truck. S4c: 1976, the ankle on the trail.
// S4d: 1977, fishing — the bolt hits his head.
const S4a = (f: number) => dolly([0.6, 1.9, 3.2], [-2, 1.6, -2], pushK(f, 861, 0.0018, 0.004, 30), { fov: 44 });
const S4b = (f: number) => dolly([10, 2.2, 9], [14, 1.6, 3.5], pushK(f, 1000, 0.0015), { fov: 46 });
const S4c = (f: number) => dolly([6.5, 1.9, 14.5], [4, 1.2, 10], pushK(f, 1120, 0.0018), { fov: 44 });
const S4d = (f: number) => dolly([27, 2.2, -18], [31, 1.2, -25], pushK(f, 1183, 0.0012), { fov: 46 });
// S5 deadpan: Roy standing alone at the station at "Luckily" (S5a), then the
// coworkers keeping their distance at "Unluckily" (S5b)
const S5a = (f: number) => dolly([2, 2, 6], [-2, 1.2, -2], pushK(f, 1402, 0.0015), { fov: 46 });
const S5b = (f: number) => dolly([-6, 2.5, 8], [4, 1.2, 0], pushK(f, 1485, 0.0012), { fov: 48 });
// S6 explanation: the bolt hovers in the sky seeking the tallest thing (S6a),
// then the diorama — mini tower, mini tree, mini Roy; the bolt strikes the
// tallest (S6b)
const S6a = (f: number) => dolly([0, 4, 16], [0, 26, -50], pushK(f, 1593, 0.0008), { fov: 48 });
const S6b = (f: number) => dolly([-42, 2.6, -19], [-42, 0.8, -30], pushK(f, 1773, 0.0012), { fov: 46 });
// S7 consequence: the Guinness record — Roy holds the certificate, the two
// scorched hats on the display table (S7a), then the people stepping back (S7b)
const S7a = (f: number) => dolly([1, 2, 5], [-1, 1.2, -2], pushK(f, 2029, 0.0015), { fov: 46 });
const S7b = (f: number) => dolly([-4, 2, 6], [2, 1.2, 0], pushK(f, 2254, 0.0012), { fov: 46 });
// S8 callback — echo of the hook in golden light: Roy on the ridge as the storm
// clears (S8a), then his smiling close-up at "unluckiest / luckiest" (S8b)
const S8a = (f: number) => dolly([-8, 5, 14], [0, 4, -30], pushK(f, 2344, 0.001), { fov: 50 });
const S8b = (f: number) => dolly([0.6, 1.7, 13.5], [0, 2.2, 8.5], pushK(f, 2609, 0.0018, 0.004, 30), { fov: 44 });

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 60, cut: true, s: S1b }, // hard cut at 2 s: the bolt -> Roy's shocked face (no swoop)
  ],
  2: [
    { f: 162, s: S2a },
    { f: 300, dur: 30, s: S2b },
  ],
  3: [
    { f: 407, s: S3a },
    { f: 619, cut: true, s: S3b },
    { f: 797, cut: true, s: S3c },
  ],
  4: [
    { f: 861, s: S4a },
    { f: 1000, cut: true, s: S4b },
    { f: 1120, cut: true, s: S4c },
    { f: 1183, cut: true, s: S4d },
  ],
  5: [
    { f: 1402, s: S5a },
    { f: 1485, dur: 28, s: S5b },
  ],
  6: [
    { f: 1593, s: S6a },
    { f: 1773, dur: 30, s: S6b },
  ],
  7: [
    { f: 2029, s: S7a },
    { f: 2254, dur: 28, s: S7b },
  ],
  8: [
    { f: 2344, s: S8a },
    { f: 2609, dur: 28, s: S8b },
  ],
};

// impact kicks: one per strike — the tower (416f), the truck (713f), home (825f),
// hair 1972 (937f), hair 1973 (1029f), ankle (1141f), fishing (1254f), diorama (1924f).
// Flip sign every frame, decay over 7 f each.
const KICKS: [number, number][] = [
  [BOLT / FPS, 0.5],
  [KNOCKED / FPS, 0.5],
  [STRUCK2 / FPS, 0.4],
  [Y1972 / FPS, 0.4],
  [AGAIN / FPS, 0.4],
  [Y1976 / FPS, 0.4],
  [BOLT2 / FPS, 0.5],
  [TALLEST2 / FPS, 0.4],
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
