// Timeline of the Terry Fox short — "He Ran a Marathon a Day on One Leg.
// Then Canada Ran With Him." (Video 41, True Toon Tales).
// Vertical 9:16, 720x1280, 30 fps, 2618 frames (87.264 s voice, words.json:
// ~/cartoon-shorts-10/terry-fox/voice/words.json, 263 words, Casper EN speed 150).
// Shots timed to the voice words; camera grammar from the bridge short: continuous
// slow push-ins (creeping holds), smootherstep glides 24-32 f, big reframes are cuts,
// impacts are 7-frame kicks that flip sign every frame, no hand-held float, no
// whip-pans. Every visual reaction lands 0-3 frames before its word.
//
// KUALITAS REFERENSI — VIDEO ES PUTER (Kondo, 2 Des 2026): round smooth shapes
// (sphere canopies, big round character heads + full round bodies), characters
// BIG in frame (medium/close-up dominant, 60-70% frame height), warm soft light,
// harmonious palette, cameras wide -> medium -> close-up -> cutaway -> high angle ->
// golden hour. No sharp boxes, no facets.
//
// WORLD LAYOUT (metres, y=0 ground, front faces +z; +x = west, the direction Terry runs):
// - The Atlantic shore at x ~ -50: ocean plane (z < -20), sand beach (z -20..-12),
//   rocks; Terry dips his prosthetic leg in at (-50,0,-17).
// - The hospital at (-28,0,-34): white building + bed at (-28,0,-26), kids nearby.
// - The Trans-Canada highway: asphalt strip along z=0..4, x -48..+80; Terry runs at z=2.
// - Town 1 (houses x -8..14, z +/-9..18) and Town 2 (houses x 24..42, z +/-9..18):
//   crowds line the far side of the road (z +7..9) cheering.
// - Thunder Bay stop at (44,0,2): Terry slows, hand to chest, grey sky.
// - The explanation set at x ~ 50-64: the big prosthetic leg on a platform at
//   (50,0,-24) + the long staircase at (58..64,0,-16) Terry hops up.
// - The September park run: park road along z=14, x 55..88, masses of runners +
//   maple-leaf flags; Terry leads.
// - The Pacific ridge at (72..82,0,-6): golden-hour callback, Terry runs toward
//   the sunset (+x).
// Camera safety (Video 17 lesson): every tree trunk stands >= 5 m from every camera
// path — enforced at build time in world.ts (camClear) and verified by
// ~/workspace/cartoon-shorts-10/terry-fox/check-clearance.py.
//
// RIG CHECK (every script action: BISA, or "Stage it as" — skill 3d-video-studio):
// - "dipped his plastic leg into the Atlantic" -> Terry stands at the water's edge,
//   prosthetic foot in the surf + a splash crown (fxSplash) (S1a/S3a) — BISA.
// - "started running / ran a marathon a day" -> run cycle + forward translate
//   along the highway (roadRunAt), tracking shot from the side (S1c/S3) — BISA
//   (run, no treadmill).
// - "Rain, wind, snow" -> rain streaks + snow flakes around Terry (S3c) — BISA
//   (world effect, fades in/out, never pops).
// - "Doug following in the van" -> Doug's van follows 7 m behind Terry (S3) — BISA.
// - "towns lined the road, cheering, pressing money into his hands" -> billboard
//   crowds lining the far side of the road, waving; a gold cash burst (fxBurst)
//   flies toward Terry's hands (S3d) — STAGE IT AS (rig cannot do a fine grip).
// - "his chest began to hurt" -> Terry stops, hand to chest ("chest" prop),
//   pained expression, grey sky (S4a) — BISA.
// - "the cancer was in his lungs" -> cut to the hospital: Terry sitting on the
//   bed, doctor nearby (S4b) — STAGE IT AS (rig cannot lie prone; sitOn is allowed).
// - "raised over a million dollars" -> Terry smiling, holding the paper cheque,
//   big "$1 MILLION+" board behind him (S5a) — BISA.
// - "the cancer was back" -> hospital room again, Terry in bed, somber (S5b) — BISA.
// - "no ankle and no spring, a hop against gravity, like climbing stairs" ->
//   the big prosthetic leg close-up (no ankle, no spring) + gravity arrows, then
//   Terry HOPPING up a long staircase (S6) — BISA.
// - "twenty-four million" -> the big "$24 MILLION" check + crowds (S7a) — BISA.
// - "millions in 60+ countries run in his name" -> masses of runners on the park
//   road, Terry leading, maple-leaf flags (S7b) — BISA.
// - "he never reached the Pacific — but his marathon never ended" -> golden-hour
//   ridge, Terry running toward the sunset, camera pulls back wide (S8) — BISA.
//
// TABEL KONTINUITAS (every change happens ON SCREEN in the named setup):
// - Terry's prosthetic right leg: grey cylinder + flat foot, NO shoe — worn in
//   every running shot (S1-S3, S6b-S8), visible in the dip close-ups.
// - Terry's shirt: red/white Canada running shirt in every shot; hospital gown
//   (white) only in the hospital beats (S2a-b, S4b, S5b).
// - Doug's van: appears in S3 (following 4 m behind) -> gone after S3.
// - money/coins: the gold cash burst only in S3d (f1224-1256) -> gone.
// - the checks: "$1 MILLION+" board in S5a only; "$24 MILLION" board in S7a only.
// - sky: bright day (S1-S3) -> grey overcast when Terry stops (S4) and in the
//   hospital (S5b) -> bright day again (S5a, S6, S7) -> golden hour (S8).
// - Terry: healthy and running (S1-S3) -> stops, hand to chest (S4a) -> in
//   hospital (S4b, S5b) -> smiling with the cheque (S5a, S7a) -> hopping the
//   stairs (S6b) -> leading the September run (S7b) -> running the ridge,
//   symbolic (S8).
export const FPS = 30;
export const TOTAL = 2618;
export const D0 = 0; // ground (m)
export const SHORE: V3 = [-50, 0, -17]; // Terry dips his leg in the Atlantic here
export const HOSPITAL: V3 = [-28, 0, -34]; // hospital building
export const BED: V3 = [-28, 0, -26]; // hospital bed
export const TERRY_BED: V3 = [-28, 0.25, -24.9]; // Terry sitting on the bed's front edge (feet dangle)
export const TERRY_HOSP: V3 = [-28, 0, -24]; // Terry standing at the hospital
export const ROAD_Z = 2; // Terry runs along z=2 on the highway
export const STOP: V3 = [44, 0, 2]; // Thunder Bay: Terry stops, hand to chest
export const CHECK1: V3 = [0, 0, -2]; // Terry with the "$1 MILLION+" board
export const CHECK1_BOARD: V3 = [0, 0, -6]; // the "$1 MILLION+" board
export const CHECK2: V3 = [32, 0, -2]; // Terry with the "$24 MILLION" board
export const CHECK2_BOARD: V3 = [32, 0, -6]; // the "$24 MILLION" board
export const BIGLEG: V3 = [50, 0, -24]; // the big prosthetic leg, on a platform
export const STAIRS: V3 = [58, 0, -16]; // base of the long staircase
export const PARK_Z = 14; // the September park road
export const RIDGE: V3 = [72, 0, -6]; // the Pacific ridge (callback)
export const ENDCARD_START = TOTAL - 150; // last 5 s: Subscribe + Like + Share (visual only)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- story beats (frames at 30 fps, from words.json) ----------------
export const HE = 0;           // "He" 0.00 s — hook punch word
export const PLASTIC = 25;     // "plastic" 0.84 s
export const LEG = 35;         // "leg" 1.18 s
export const ATLANTIC = 54;    // "Atlantic" 1.80 s
export const CANADA = 124;     // "Canada." 4.14 s — end of the hook line
export const TERRY = 152;      // "Terry" 5.08 s — start of the setting
export const TWENTYONE = 175;  // "21," 5.84 s
export const BECAUSE = 292;    // "because" 9.74 s
export const LEG2 = 346;       // "leg." 11.54 s — cancer took his right leg
export const Y1977 = 380;      // "1977," 12.68 s
export const HOSPITAL_W = 498; // "hospital," 16.60 s
export const CHILDREN = 527;   // "children" 17.58 s
export const PROMISE = 575;    // "promise." 19.16 s
export const APRIL = 604;      // "April" 20.14 s
export const Y1980 = 626;      // "1980," 20.88 s — start of the action
export const DIPPED = 654;     // "dipped" 21.80 s — the second dip
export const WEST = 770;       // "west." 25.66 s
export const MARATHON = 830;   // "marathon" 27.66 s
export const RAIN = 972;       // "Rain," 32.40 s
export const SNOW = 1006;      // "snow," 33.54 s
export const VAN = 1083;       // "van." 36.10 s
export const NOTICED = 1129;   // "noticed." 37.64 s
export const TOWNS = 1161;     // "towns" 38.70 s
export const MONEY = 1229;     // "money" 40.98 s
export const HANDS = 1247;     // "hands." 41.58 s
export const DAYS143 = 1307;   // "143" 42.72 s — start of the snap
export const KM5373 = 1333;    // "5373" 44.44 s
export const CHEST = 1420;     // "chest" 47.32 s — his chest began to hurt
export const BAY = 1464;       // "Bay." 48.80 s — outside Thunder Bay
export const LUNGS = 1511;     // "lungs." 50.36 s
export const SEPT1 = 1540;     // "September" 51.32 s
export const OVER = 1598;      // "over." 53.26 s
export const LUCKILY = 1619;   // "Luckily," 53.98 s — start of the deadpan
export const MILLION = 1664;   // "million" 55.48 s
export const UNLUCKILY = 1701; // "Unluckily," 56.70 s
export const BACK = 1736;      // "back," 57.88 s
export const HERE = 1803;      // "Here" 60.10 s — start of the explanation
export const HARD = 1827;      // "hard." 60.90 s
export const PLASTIC2 = 1853;  // "plastic" 61.76 s
export const ANKLE = 1879;     // "ankle" 62.62 s
export const HOP = 1943;       // "hop" 64.76 s
export const GRAVITY = 1956;   // "gravity" 65.20 s
export const STAIRS_W = 1990;  // "stairs" 66.34 s
export const MONTHS = 2048;    // "months." 68.28 s
export const GOAL = 2087;      // "goal," 69.58 s — start of the consequence
export const DOLLAR1 = 2102;   // "$1" 70.08 s
export const MILLION24 = 2153; // "$24" 71.76 s
export const STOPPED = 2210;   // "stopped." 73.68 s
export const SEPTEMBER = 2242; // "September," 74.72 s
export const COUNTRIES = 2289; // "countries" 76.30 s
export const FUNDRAISER = 2374;// "fundraiser." 79.14 s
export const DIED = 2416;      // "died" 80.54 s — start of the callback
export const Y1981 = 2447;     // "1981," 81.56 s
export const AGED22 = 2495;    // "22." 83.18 s
export const PACIFIC = 2549;   // "Pacific" 84.96 s
export const ENDED = 2597;     // "ended." 86.58 s — the last word

// ---------------- beat boundaries (frames) ----------------
// Hook 0-152 | Setting 152-626 | Action 626-1307 | Snap 1307-1619 |
// Deadpan 1619-1827 | Explanation 1827-2087 | Consequence 2087-2447 |
// Callback 2447-2618

// ---------------- animated world state (0..1, no pop-in anywhere) ----------------
// No lightning in this story: no white flash at all (the flash overlay stays at 0).
export const FLASHES: number[] = [];
export const flashAt = (_f: number): number => 0;
/** splash crown when Terry dips his leg in the surf: hook dip (f20-70) + April dip (f654-710) */
export const splashAt = (f: number): { pos: V3; alpha: number } => {
  const wins: [number, number][] = [[20, 70], [654, 710]];
  for (const [a, b] of wins) {
    if (f >= a && f < b) {
      const ain = smooth((f - a) / 5), aout = 1 - smooth((f - (b - 25)) / 25);
      return { pos: [SHORE[0], 0.15, SHORE[2] - 0.6], alpha: ain * aout };
    }
  }
  return { pos: [SHORE[0], 0.15, SHORE[2] - 0.6], alpha: 0 };
};
/** weather on the highway: rain fades in at "Rain," (972f), snow joins at "snow," (1006f) */
export const rainU = (f: number) => smooth((f - RAIN) / 18) * (1 - smooth((f - 1060) / 29));
export const snowU = (f: number) => smooth((f - SNOW) / 18) * (1 - smooth((f - 1076) / 32));
/** Terry runs FORWARD along the highway (S3, f700-1307): -44 -> +44 m, ~4 m/s, no treadmill.
 *  Before f700 he is at the shore; after f1307 he has stopped at Thunder Bay (+44). */
export const roadRunAt = (f: number): { x: number; z: number; moving: boolean } => {
  const u = smooth((f - 700) / 607);
  return { x: -44 + 88 * u, z: ROAD_Z, moving: u < 0.995 };
};
/** Terry runs FORWARD off the beach in the hook (S1c, f110-152): -50 -> -45 m */
export const shoreRunAt = (f: number): { x: number; z: number; moving: boolean } => {
  const u = smooth((f - 110) / 42);
  return { x: -50 + 5 * u, z: -14 + 16 * u, moving: u < 0.995 };
};
/** Terry walks FORWARD in training (S2c, f491-626): -32 -> -24 m along the hospital front */
export const trainWalkAt = (f: number): { x: number; z: number; moving: boolean } => {
  const u = smooth((f - 491) / 120);
  return { x: -32 + 8 * u, z: -22, moving: u < 0.995 };
};
/** Terry HOPS up the long staircase (S6b, f1956-2087): 12 steps, 0.5 m each, 0.18 m rise */
export const stairHopAt = (f: number): { x: number; y: number; z: number; moving: boolean } => {
  const u = smooth((f - 1956) / 120);
  return { x: STAIRS[0] + 6 * u, y: 2.16 * u, z: STAIRS[2], moving: u < 0.995 };
};
/** the September park run (S7b, f2210-2447): Terry leads, 12 runners follow, all moving FORWARD */
export const parkRunAt = (f: number, k: number): { x: number; z: number; moving: boolean } => {
  const u = smooth((f - (2210 + k * 8)) / 200);
  return { x: 56 + 28 * u - k * 1.2, z: PARK_Z + (k % 3) * 1.1 - 1.1, moving: u < 0.995 };
};
/** the golden callback (S8, f2447-2618): Terry runs FORWARD along the ridge toward the sunset.
 *  He runs ON the ridge crest: y follows the mound surface (the mound is a flattened
 *  sphere centred (78,-0.1,-6), radii 12.6 x 1.08 x 9 — running at y=0 would bury him). */
export const ridgeRunAt = (f: number): { x: number; y: number; z: number; moving: boolean } => {
  const u = smooth((f - 2447) / 120);
  const x = RIDGE[0] + 10 * u;
  const y = -0.1 + 1.08 * Math.sqrt(Math.max(0, 1 - ((x - 78) / 12.6) ** 2));
  return { x, y, z: RIDGE[2], moving: u < 0.995 };
};
/** Doug's van follows 4 m behind Terry on the highway (S3 only) — close enough
 *  to read in the same frame as Terry in S3c */
export const vanAt = (f: number): { x: number; z: number } => {
  const r = roadRunAt(f);
  return { x: r.x - 4, z: ROAD_Z };
};
/** the "$1 MILLION+" board (S5a) and "$24 MILLION" board (S7a) scale in over 12 f, never pop */
export const boardU = (f: number, a: number, b: number) => smooth((f - a) / 12) * (1 - smooth((f - (b - 12)) / 12));

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night" | "silver";
export type Crowd = "hook" | "setting" | "action" | "snap" | "deadpan" | "explain" | "record" | "callback";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 152, light: "day", crowd: "hook", tau: (t) => t },        // hook: STOP SCROLL — the dip + Terry's determined face
  { id: 2, a: 152, b: 626, light: "day", crowd: "setting", tau: (t) => t },   // setting: hospital, the lost leg, the promise, training
  { id: 3, a: 626, b: 1307, light: "day", crowd: "action", tau: (t) => t },   // action: the dip, the run, weather, van, cheering towns
  { id: 4, a: 1307, b: 1619, light: "day", crowd: "snap", tau: (t) => t },    // snap: chest pain at Thunder Bay -> hospital
  { id: 5, a: 1619, b: 1827, light: "day", crowd: "deadpan", tau: (t) => t }, // deadpan: luckily $1M — unluckily, the cancer was back
  { id: 6, a: 1827, b: 2087, light: "day", crowd: "explain", tau: (t) => t }, // explanation: the big leg + the staircase hop
  { id: 7, a: 2087, b: 2447, light: "day", crowd: "record", tau: (t) => t },  // consequence: $24M + the September run
  { id: 8, a: 2447, b: TOTAL, light: "golden", crowd: "callback", tau: (t) => t }, // callback: golden ridge, toward the Pacific sunset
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
// S1 hook — STOP SCROLL. S1a: Terry dips his prosthetic leg into the Atlantic
// surf, close-up, BIG, splash crown. S1b (hard cut at f=60): Terry's determined
// face, BIG. S1c (f=110): he starts RUNNING forward off the beach.
const S1a = (f: number) => dolly([-48.8, 1.4, -14.6], [-50, 1.0, -17], pushK(f, 0, 0.0008), { fov: 46 });
const S1b = (f: number) => dolly([-49.2, 1.9, -15.2], [-50, 1.9, -17], pushK(f, 60, 0.0015), { fov: 44 });
const S1c = (f: number) => { const p = shoreRunAt(f); return dolly([p.x + 1.5, 2.0, p.z + 6.5], [p.x, 1.2, p.z], pushK(f, 110, 0.0012), { fov: 46 }); };
// S2 setting: the hospital. S2a: Terry sitting on the bed, two sad kids nearby.
// S2b: 1977 — Terry standing in his gown, pained. S2c: the promise + training —
// Terry walks FORWARD along the hospital front, camera tracking from the side.
const S2a = (f: number) => dolly([-28, 1.9, -20.0], [-28, 1.0, -25.0], pushK(f, 152, 0.0012), { fov: 46 });
const S2b = (f: number) => dolly([-25.8, 1.8, -20.8], [-28, 1.3, -24.5], pushK(f, 373, 0.0015), { fov: 46 });
const S2c = (f: number) => { const p = trainWalkAt(f); return dolly([p.x + 1.5, 2.0, p.z + 6.5], [p.x, 1.2, p.z], pushK(f, 491, 0.0012), { fov: 46 }); };
// S3 action — the Marathon of Hope. S3a: the second dip at St. John's (echo of
// the hook). S3b: Terry RUNNING forward along the highway, tracking shot from the
// side, empty road. S3c: weather — rain, then snow — Doug's van following behind.
// S3d: the towns — crowds lining the far side of the road, cheering, money flying.
const S3a = (f: number) => dolly([-48.8, 1.4, -14.6], [-50, 1.0, -17], pushK(f, 626, 0.0008), { fov: 46 });
const S3b = (f: number) => { const p = roadRunAt(f); return dolly([p.x + 1.5, 2.0, p.z + 5.5], [p.x, 1.2, p.z], pushK(f, 700, 0.0012), { fov: 46 }); };
// S3c looks BACK down the road from in front of Terry, so Doug's van (4 m behind
// him) reads in the same frame — Terry runs screen-right, the van trails screen-left
const S3c = (f: number) => { const p = roadRunAt(f); return dolly([p.x + 6, 2.2, p.z + 5.5], [p.x - 2, 1.2, p.z], pushK(f, 972, 0.0012), { fov: 48 }); };
// S3d stays on the +z side (same screen direction as S3b/S3c — Terry runs
// screen-right); the crowd lines the FAR side of the road (z -6.5/-8), visible
// behind Terry with the town houses behind them
const S3d = (f: number) => { const p = roadRunAt(f); return dolly([p.x + 2.5, 2.0, p.z + 6.5], [p.x, 1.2, p.z], pushK(f, 1108, 0.0012), { fov: 46 }); };
// S4 snap — the run ends. S4a: Terry slows to a stop outside Thunder Bay, hand
// to chest, pained, grey sky. S4b (hard cut): the hospital — Terry sitting on the
// bed, the doctor nearby.
const S4a = (f: number) => dolly([41.5, 2.0, -3.5], [44, 1.3, 2], pushK(f, 1307, 0.0015, 0.004, 30), { fov: 46 });
const S4b = (f: number) => dolly([-26, 1.9, -21], [-28, 1.1, -26], pushK(f, 1464, 0.0012), { fov: 46 });
// S5 deadpan: "Luckily" — Terry smiling, holding the paper cheque, the big
// "$1 MILLION+" board behind him (S5a); "Unluckily" — the hospital room again,
// Terry in bed, somber, the doctor standing by (S5b)
const S5a = (f: number) => dolly([0, 2.0, 4.5], [0, 1.3, -4], pushK(f, 1619, 0.0015), { fov: 46 });
const S5b = (f: number) => dolly([-26, 1.9, -21.5], [-28, 1.0, -26], pushK(f, 1701, 0.0012), { fov: 46 });
// S6 explanation: the big prosthetic leg close-up (no ankle, no spring) with
// gravity arrows (S6a — camera pulled back so the arrows above the leg read too),
// then Terry HOPPING up the long staircase (S6b)
const S6a = (f: number) => dolly([50, 1.8, -18.8], [50, 1.5, -24], pushK(f, 1827, 0.0012), { fov: 44 });
const S6b = (f: number) => { const p = stairHopAt(f); return dolly([p.x, 1.8, -11.5], [p.x, 1.2 + p.y, -16], pushK(f, 1956, 0.0012), { fov: 46 }); };
// S7 consequence: the "$24 MILLION" board + crowds (S7a), then the September run
// — masses of runners on the park road, Terry leading, maple-leaf flags (S7b,
// high angle so the whole crowd reads)
const S7a = (f: number) => dolly([32, 2.0, 4.5], [32, 1.3, -4], pushK(f, 2087, 0.0015), { fov: 46 });
const S7b = (f: number) => { const p = parkRunAt(f, 0); return dolly([p.x + 1, 3.5, p.z + 6.5], [p.x, 1.2, p.z], pushK(f, 2210, 0.001), { fov: 48 }); };
// S8 callback — golden hour: Terry running on the ridge crest toward the Pacific
// sunset (S8a), then the camera pulls back to a wide (S8b) for the end card.
// The cameras ride Terry's crest height (p.y) so he stays centred, not buried.
const S8a = (f: number) => { const p = ridgeRunAt(f); return dolly([p.x - 3, p.y + 2.0, p.z + 4], [p.x, p.y + 1.4, p.z], pushK(f, 2447, 0.001), { fov: 50 }); };
const S8b = (f: number) => { const p = ridgeRunAt(f); return dolly([p.x - 14, p.y + 6, p.z + 12], [p.x, p.y + 1.5, p.z], pushK(f, 2549, 0.0008), { fov: 50 }); };

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 60, cut: true, s: S1b }, // hard cut at 2 s: the dip -> Terry's determined face (no swoop)
    { f: 110, cut: true, s: S1c }, // hard cut: he starts running forward off the beach
  ],
  2: [
    { f: 152, s: S2a },
    { f: 373, cut: true, s: S2b },
    { f: 491, cut: true, s: S2c },
  ],
  3: [
    { f: 626, s: S3a },
    { f: 700, cut: true, s: S3b },
    { f: 972, cut: true, s: S3c },
    { f: 1108, cut: true, s: S3d },
  ],
  4: [
    { f: 1307, s: S4a },
    { f: 1464, cut: true, s: S4b }, // hard cut: the road -> the hospital bed
  ],
  5: [
    { f: 1619, s: S5a },
    { f: 1701, cut: true, s: S5b },
  ],
  6: [
    { f: 1827, s: S6a },
    { f: 1956, dur: 30, s: S6b },
  ],
  7: [
    { f: 2087, s: S7a },
    { f: 2210, dur: 30, s: S7b },
  ],
  8: [
    { f: 2447, s: S8a },
    { f: 2549, dur: 30, s: S8b },
  ],
};

// impact kicks: the chest pain (1420f), the run is over (1598f), "Unluckily"
// (1701f), the goal reached (2087f). Flip sign every frame, decay over 7 f each.
const KICKS: [number, number][] = [
  [CHEST / FPS, 0.5],
  [OVER / FPS, 0.4],
  [UNLUCKILY / FPS, 0.4],
  [GOAL / FPS, 0.4],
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
