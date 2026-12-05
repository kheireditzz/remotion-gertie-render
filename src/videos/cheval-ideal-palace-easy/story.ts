// Timeline of Video 86 — "The Postman Who Built a Castle by Hand"
// Ferdinand Cheval, Hauterives, France 1879-1912. Facts verified (SCRIPT.md):
// tripped on a strange stone April 1879 (age 43) -> 33 years building Le Palais
// ideal alone: pockets -> basket -> wheelbarrow; night work by oil lamp;
// palace 26 m long, 10 m high; finished 1912; national monument, ~120,000
// visitors/year. Voice Miles speed 145, 72.88 dtk, 266 kata heard, pace 3.65
// kata/dtk; last word "day." ends f2180; TOTAL 2187 f (72.90 s).
// Vertical 9:16, 720x1280, 30 fps. ONE village world: dirt road + stone houses
// of Hauterives + the Ideal Palace (hero object, grows shot by shot).
// Camera grammar = REFERENSI Ricks Clips: mostly STATIS per shot + slow push-in
// halus + HARD CUT (tanpa dissolve). No shake anywhere (skill TANPA GETAR).
//
// WORLD LAYOUT (metres, y=0 ground, camera looks north, -z):
// - Dirt road: x -16..16, z 3.5..7.5 (Cheval's mail route).
// - Village houses: north side z -16..-24 (backdrop) + south side z 10..16.
// - Palace garden: z -4..-14, palace centre (0,0,-9), facade faces south (+z).
// - Palace grows: tier1 walls (S7 night) -> tier2 towers (S8) -> tier3 spire+statues.
// - Trees/bushes/rocks/grass everywhere (HARUS BANYAK), sight-line culled.
//
// 11 SHOT (anchors from voice/words.json):
// S1 hook f0-124: CU Cheval TRIPS on the strange stone (f13 "tripped", f28 "stone").
// S2 f124-430: WIDE village — Cheval walks his 20-mile mail route (f172 "walked").
// S3 f430-700: MEDIUM — he examines the stone, pockets it (f517), dream shimmer.
// S4 f700-980: he returns, finds more stones (f773), decides (f846), "Luckily" f939.
// S5 f980-1180: DOUBT — neighbours laugh: "Unluckily" f998, "old fool" f1082.
// S6 f1180-1300: ESCALATION — pockets (f1181) -> basket (f1204) -> wheelbarrow (f1231).
// S7 f1300-1440: NIGHT — building by oil lamp (f1427 "lamp").
// S8 f1440-1650: palace GROWS — towers (f1472), arches, grottoes, statues (f1540).
// S9 f1650-1820: GOLDEN REVEAL — finished 1912 (f1645), 26 m x 10 m (f1708/1735).
// S10 f1820-2010: tourists — national monument (f1862), 120,000 visitors (f1890).
// S11 f2010-2187: FINALE golden — old Cheval proud + end card from f2105 ("Subscribe,").
//
// RIG CHECK: trip (lean + stone glow) — BISA; walk MAJU along road — BISA
// (chevalAt + chevalPhase); pocket stone (Fx stone shrinks into pocket) — BISA;
// wheelbarrow push (Cheval + barrow move together) — BISA; hammer building
// (prop ["hammer", n]) — BISA; palace growth (tier scale.y) — BISA; lamp glow
// (Fx soft) — BISA; tourists crowd — BISA (8 villagers).
export const FPS = 30;
export const TOTAL = 2187; // 72.90 s; end card overlays from f2105
export const D0 = 0;
export const GATE_X = -30; // unused (kept for import compat)
export const FLAG_X = 30; // unused
export const FLAG_Z = 10; // unused
export const SIGN_X = -70; // unused
export const ARSENAL_X = 28; // unused
export const ENDCARD_START = 2105; // "Subscribe," 70.18 s
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- shared world constants ----------------
export const PALACE: [number, number] = [0, -9]; // palace centre (x, z)
export const ROAD_Z = 5; // Cheval's mail route
export const CHEVAL_HOME: [number, number] = [0, 5];
// tourists in front of the finished palace (S10) — all inside the S10
// frustum (camera looks down the palace axis from x 3.2). v3: every tourist
// sits at z <= 2.0 while old Cheval steps forward to z 2.7 (cast.ts case 10),
// so he stands IN FRONT of the crowd — v2 he stood at their depth (z 1.5)
// and the centre-front woman hid ~70% of him. Every tourist is >= 0.67 m
// from Cheval's drawn spot (1.5, 2.7).
export const TOURISTS: [number, number][] = [
  [-0.3, 1.6], [0.35, 1.2], [0.95, 1.9], [2.15, 1.3], [2.7, 1.8], [3.05, 1.4], [-0.35, 2.0], [2.6, 2.0],
];
// village neighbours who laugh at Cheval (S5) — v3: spread across the right
// of Cheval (x 0.35 / 0.85 / 1.25) at two depths (z 4.5 / 4.5 / 5.0), all
// whole in frame (v2: two were fragments behind Cheval / the barrow, and
// nobody pointed — the two outer ones point now, cast.ts case 5).
export const NEIGHBOURS: [number, number][] = [[0.35, 4.5], [0.85, 4.5], [1.25, 5.0]];

// ---------------- story beats (frames at 30 fps, from words.json) ----------------
export const TRIP = 13;        // "tripped"
export const STONE = 28;       // "stone"
export const CASTLE = 94;      // "castle"
export const Y1879 = 125;      // "1879"
export const CHEVAL = 164;     // "Cheval"
export const WALKED = 172;     // "walked"
export const MILES20 = 194;    // "miles"
export const POOR = 298;       // "poor,"
export const APRIL = 359;      // "April"
export const FOOT = 384;       // "foot"
export const STRANGE = 404;    // "strange."
export const POCKET = 517;     // "pocket"
export const HOME = 542;       // "home."
export const DREAM = 590;      // "dream"
export const PALACE_W = 641;   // "palace,"
export const GARDEN = 695;     // "garden."
export const BACK = 740;       // "back"
export const STONES = 773;     // "stones."
export const BEAUTIFUL = 803;  // "beautiful"
export const DECISION = 846;   // "decision."
export const LUCKILY = 939;    // "Luckily,"
export const UNLUCKILY = 998;  // "Unluckily,"
export const NEIGHBOURS_W = 1019; // "neighbours"
export const FOOL = 1082;      // "fool,"
export const ROCKS = 1121;     // "rocks."
export const ANYWAY = 1154;    // "anyway."
export const POCKETS = 1181;   // "pockets."
export const BASKET = 1204;    // "basket."
export const WHEELBARROW = 1231; // "wheelbarrow,"
export const EVENING = 1278;   // "evening."
export const WALL = 1355;      // "wall,"
export const LAMP = 1427;      // "lamp."
export const GREW = 1453;      // "grew."
export const TOWERS = 1472;    // "towers,"
export const STATUES = 1540;   // "statues,"
export const HANDS = 1622;     // "hands."
export const Y1912 = 1645;     // "1912,"
export const FINISHED = 1668;  // "finished."
export const LONG = 1708;      // "long,"
export const HIGH = 1735;      // "high,"
export const ROAD_W = 1805;    // "road."
export const TODAY = 1824;     // "Today,"
export const MONUMENT = 1862;  // "monument."
export const VISITORS = 1913;  // "visitors"
export const BECAUSE = 2019;   // "All because"
export const REFUSED = 2062;   // "refused"
export const DOWN = 2087;      // "down."
export const SUBSCRIBE = 2105; // "Subscribe,"
export const SHARE = 2129;     // "share"
export const DAY_LAST = 2180;  // "day." — last word
export const HOOK_END = 115;   // hook sentence ends ("it.")
export const CTA = SUBSCRIBE;
// compat aliases (template cast/world import some older names)
export const YEAR156 = 0; export const NAME_LIVES = 0;
export const MALUKU = 0; export const SPICE = 0; export const THOMAS = 0;
export const SANIRI_DAY = 0; export const NAME = 0; export const MORNING = 0;
export const WALL2 = 0; export const FALL_WORD = 0; export const RESIDENT = 0;
export const MARTHA = 0; export const DUTCH300 = 0;
export const HABIS = 0; export const WIPE = 0; export const IMAGINE = 0;
export const ONE_FORT = 0; export const THAT_IS = 0; export const ARREST = 0;
export const BETRAYED = 0; export const AGE34 = 0;

// ---------------- animated world state ----------------
/** white flash: the strange stone glints when Cheval trips (f28) — 7 f decay. */
export const FLASHES: number[] = [28];
export const flashAt = (f: number): number => {
  for (const s of FLASHES) {
    if (f >= s && f < s + 7) {
      const u = (f - s) / 7;
      return 0.7 * (1 - u) * (1 - u);
    }
  }
  return 0;
};
/** no rain in this video. */
export const rainAt = (_f: number): number => 0;
export const fogAt = (_f: number): number => 0;
export const gateOpenAt = (_f: number): number => 0;
export const flagDropAt = (_f: number): number => 0;
export const emberAt = (_f: number): number => 0;
export const islandAt = (_i: number, _f: number): number => 0;
/** palace growth 0..1 per tier (time-lapse): tier1 walls rise in the night
 *  shot (f1300-1440), tier2 towers rise in S8 (f1440-1560), tier3 spire +
 *  statues rise late S8 (f1560-1650). Before f1300 the palace does not exist
 *  (only the empty garden plot). */
export const palaceGrowthAt = (f: number): { t1: number; t2: number; t3: number } => ({
  t1: f < 1300 ? 0 : smooth((f - 1300) / 140),
  t2: f < 1440 ? 0 : smooth((f - 1440) / 120),
  t3: f < 1560 ? 0 : smooth((f - 1560) / 90),
});
/** oil lamp glow 0..1: night shot S7 only (f1300-1440), 12 f fade in/out. */
export const lampAt = (f: number): number => {
  if (f < 1300 || f >= 1440) return 0;
  if (f < 1312) return smooth((f - 1300) / 12);
  if (f >= 1428) return 1 - smooth((f - 1428) / 12);
  return 1;
};
/** dream shimmer 0..1: the palace ghost glows over the empty garden while
 *  Cheval remembers his dream (f590-700). */
export const dreamAt = (f: number): number => {
  if (f < 590 || f >= 700) return 0;
  if (f < 602) return smooth((f - 590) / 12);
  if (f >= 688) return 1 - smooth((f - 688) / 12);
  return 1;
};
/** the strange stone glows on the road: bright at the trip (f13-60), then
 *  held in his hand (f404-542, S3) as a small glow. v1 BUG: the glow died
 *  at f60, so the stone VANISHED for the rest of S1 — it now stays lit
 *  (0.55) until the S1 cut at f124. */
export const stoneGlowAt = (f: number): number => {
  if (f >= 13 && f < 60) return 1 - smooth((f - 13) / 47) * 0.4;
  if (f >= 60 && f < 124) return 0.55;
  if (f >= 404 && f < 542) return 0.6;
  return 0;
};

// ---------------- character positions ----------------
const lerpKeys = (keys: [number, number][], f: number): number => {
  let x = keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [f0, x0] = keys[i - 1], [f1, x1] = keys[i];
    if (f >= f0 && f <= f1) return x0 + (x1 - x0) * smooth((f - f0) / Math.max(1, f1 - f0));
    x = x1;
  }
  return x;
};
export type CharState = { x: number; y: number; z: number; mode: string };
/** Cheval's x along the road (z = ROAD_Z unless noted). Keyframes per shot;
 *  S2/S4/S6 walk MAJU (position advances with the walk phase). */
const CHEV_X: [number, number][] = [
  [0, 0], [124, 0], [125, -4.5], [430, 4.5], [431, 0], [700, 0],
  // v3: he STOPS at x -1.74 f780-860 to bend and pick a stone (cast.ts case 4)
  // — v2 he walked straight through the bend window, so the reach never
  // landed on a stone. The pause freezes chevalPhase too (feet stop).
  [701, -3], [780, -1.74], [860, -1.74], [980, 3],
  // v3: S5 Cheval steps west to x -0.35 so the 3 neighbours (x 0.35-1.25) are
  // clear of him instead of hiding behind him (v2: x 0, two neighbours
  // fragmented behind his body).
  [981, -0.35], [1180, -0.35], [1181, -3], [1300, 3],
  [1301, 0], [1440, 0], [1441, 0], [1650, 0], [1651, 0], [1820, 0],
  [1821, 1.5], [2009, 1.5], [2010, 0.5], [2011, 0], [2187, 0],
];
const CHEV_Z: [number, number][] = [
  [0, 5], [1300, 5], [1301, -6.6], [1440, -6.6], [1441, -3.5], [1650, -3.5],
  [1651, 1.5], [2187, 1.5],
];
export const chevalAt = (f: number): CharState => {
  const walking =
    (f >= 125 && f < 430) || (f >= 701 && f < 980) || (f >= 1181 && f < 1300);
  return { x: lerpKeys(CHEV_X, f), y: 0, z: lerpKeys(CHEV_Z, f), mode: walking ? "walk" : "stand" };
};
/** walk phase from real distance: stride ~0.8 m, phase advances with x so
 *  feet and ground speed match (MAJU = langkah x frekuensi, no treadmill). */
export const chevalPhase = (f: number): number => {
  const at = chevalAt(f);
  return ((at.x + 4.5) / 0.8) % 1;
};
/** wheelbarrow follows Cheval in S6 (pushed ahead of him). v3: the pushed
 *  barrow sits 0.55 m NORTH of Cheval (bz = at.z - 0.55), so the tub's south
 *  face (z 4.9) is BEHIND his body plane (z 5.0) — v2 the tub (z 5.0-5.35)
 *  stood in front of the plane and hid his arms + torso, so no hand ever
 *  read on the handles. Parked S5 barrow moved to (1.6, 4.0): north, behind
 *  the neighbours, so its handles no longer cross Cheval's chest (v2) or any
 *  neighbour's waist — they hide behind the neighbours where they overlap. */
export const barrowAt = (f: number): { x: number; z: number; vis: boolean } => {
  const at = chevalAt(f);
  const vis = (f >= 1180 && f < 1300) || (f >= 980 && f < 1180);
  const bx = f >= 1180 ? at.x + 0.8 : 1.6;
  const bz = f >= 1180 ? at.z - 0.55 : 4.0;
  return { x: bx, z: bz, vis };
};
// compat (template cast imported these; our cast does not use them)
export const pattAt = (f: number): CharState => chevalAt(f);
export const pattPhase = (_f: number): number => 0;
export const hammerK = (_f: number): number => 0;
export const STRIKE_FRAMES: number[] = [];
export const SMITH_X = 0; export const SMITH_Z = -4.2;
export const ANVIL_X = 0; export const ANVIL_Z = -9;

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night" | "silver";
export type Crowd = "hook" | "wide" | "crowd" | "scan" | "tokyo" | "glitch" | "two" | "alone" | "phone" | "finale";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 124, light: "day", crowd: "hook", tau: (t) => t },
  { id: 2, a: 124, b: 430, light: "day", crowd: "wide", tau: (t) => t },
  { id: 3, a: 430, b: 700, light: "day", crowd: "crowd", tau: (t) => t },
  { id: 4, a: 700, b: 980, light: "day", crowd: "crowd", tau: (t) => t },
  { id: 5, a: 980, b: 1180, light: "day", crowd: "crowd", tau: (t) => t },
  { id: 6, a: 1180, b: 1300, light: "day", crowd: "crowd", tau: (t) => t },
  { id: 7, a: 1300, b: 1440, light: "night", crowd: "alone", tau: (t) => t },
  { id: 8, a: 1440, b: 1650, light: "day", crowd: "alone", tau: (t) => t },
  { id: 9, a: 1650, b: 1820, light: "golden", crowd: "finale", tau: (t) => t },
  { id: 10, a: 1820, b: 2010, light: "day", crowd: "wide", tau: (t) => t },
  { id: 11, a: 2010, b: TOTAL, light: "golden", crowd: "finale", tau: (t) => t },
];
/** HARD CUT semua (gaya referensi Ricks Clips): tanpa dissolve. */
export const XFADE: Record<number, number> = {};

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
/** light is per-FRAME (changes only on cuts): day S1-S6, night S7, day S8,
 *  golden S9, day S10, golden S11. */
export const lightAt = (f: number): Light => {
  if (f < 1300) return "day";
  if (f < 1440) return "night";
  if (f < 1650) return "day";
  if (f < 1820) return "golden";
  if (f < 2010) return "day";
  return "golden";
};
export const layersAt = (f: number): { id: number; alpha: number }[] => [{ id: shotAt(f).id, alpha: 1 }];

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

// S1 hook — LOW ANGLE CU: Cheval trips on the road, stone glows at his feet.
// v1 BUG: Cheval only ~47-48% of frame (harness assumed a 2.0 m figure, but
// the drawn stickman is ~1.46 m tall) AND the push-in drifted the stone
// below the frame edge by f100. Camera moved closer (z 9.2 -> 8.0) and the
// push-in gentled (0.0018/0.005 -> 0.0003/0.0008): Cheval 61-64% all shot,
// stone fully in frame f28-124 (verified by /tmp/cheval-proj.py).
const S1 = (f: number) => dolly([0.7, 1.32, 8.0], [0, 1.12, 5], pushK(f, 0, 0.0003, 0.0008), { fov: 42 });
// S2 wide — whole village + road, Cheval walks his route left->right.
// Side tracking: camera glides with him (x follows chevalAt, smoothed).
const S2 = (f: number) => {
  const at = chevalAt(f);
  return dolly([at.x - 1.5, 3.4, 15.5], [at.x + 0.5, 1.3, 4], pushK(f, 124, 0.0003), { fov: 56 });
};
// S3 medium — Cheval examines the strange stone in his hand, dream shimmer behind.
// Three-quarter, palace garden (empty plot) + dream glow in the background.
// Camera a touch closer (z 8.8 -> 8.2) so the postcard + dream read. Push-in
// gentled (0.0012 -> 0.0006): v1's push drifted his feet below the frame
// edge by f560 (harness STRICT fail).
const S3 = (f: number) => dolly([1.6, 1.6, 8.2], [-0.2, 1.2, 5], pushK(f, 430, 0.0006), { fov: 40 });
// S4 medium — Cheval walks the road collecting stones, bends to pick them up.
// Side tracking from the south side, low angle so the road leads to him.
const S4 = (f: number) => {
  const at = chevalAt(f);
  return dolly([at.x - 0.5, 1.7, 9.6], [at.x + 0.3, 1.1, 5], pushK(f, 700, 0.0004), { fov: 44 });
};
// S5 two-shot doubt — neighbours laugh + point at Cheval with his wheelbarrow.
// Eye-level, Cheval left, neighbours right, village behind. Push-in gentled
// (0.001 -> 0.0004) so the parked barrow is not shoved off the right edge.
const S5 = (f: number) => dolly([-1.8, 1.8, 9.4], [0.2, 1.2, 5.2], pushK(f, 980, 0.0004), { fov: 44 });
// S6 side tracking — Cheval pushes the wheelbarrow along the road (MAJU).
// Dead side-on (cos viewOf = 0) so the stride + the barrow read clearly.
// v1 BUG: look x = Cheval x put the wheel (+1.4 m) outside the frame.
// Look/pos shifted +0.45 m right: Cheval left-third, wheel in frame.
const S6 = (f: number) => {
  const at = chevalAt(f);
  return dolly([at.x + 0.45, 1.6, 9.8], [at.x + 0.45, 1.1, 5], pushK(f, 1180, 0.0004), { fov: 42 });
};
// S7 night — Cheval builds the first wall by oil-lamp light. v1 BUG: camera
// sat south of him while he faced it, hammer static. Now the camera sits
// EAST of him (pos x 3.6, z -4.2) looking west-north at the wall face, so
// his side profile faces the wall (screen-right = toward the wall, z -7.5);
// he stands at the wall base (z -6.6, 0.9 m from the face). Look raised
// (y 1.55) so the wall top reads instead of cropping.
const S7 = (f: number) => dolly([3.6, 1.65, -4.2], [-0.6, 1.45, -6.9], pushK(f, 1300, 0.001), { fov: 44 });
// S8 crane up — the palace GROWS: camera rises + pulls back as towers rise.
// Signature move of this video (crane up = release/hero moment).
const S8a = (f: number) => dolly([-4, 2.5, 13], [0, 2.2, -9], pushK(f, 1440, 0.0006), { fov: 56 });
const S8b = (f: number) => dolly([-2.5, 5.0, 17], [0, 3.2, -9], pushK(f, 1440, 0.0006), { fov: 58 });
// S9 golden reveal — finished palace, wide low angle, Cheval old stands proud.
// Low angle makes the 10 m palace tower over the frame (hero shot).
// Pulled back (z 17 -> 19.5) so the left wing no longer crops at the edge.
const S9 = (f: number) => dolly([-4.2, 2.2, 19.5], [-0.5, 3.6, -9], pushK(f, 1650, 0.0005), { fov: 58 });
// S10 medium — tourists crowd in front of the palace, old Cheval among them.
// Camera looks down the palace axis (look x +0.6, z -2.5) so the palace centre
// sits in frame behind the crowd, not off to the right.
// Pulled back (z 9.5 -> 11.0, look y 1.9) so the spire top stays in frame.
const S10 = (f: number) => dolly([3.2, 2.4, 11.0], [0.6, 1.9, -2.5], pushK(f, 1820, 0.0008), { fov: 50 });
// S11 finale golden — CU old Cheval faces the camera, palace behind, end card.
// v1 BUG: Cheval only ~34% (camera 4.7 m away; drawn figure is 1.46 m, not
// 2.0 m). Moved to ~3.5 m: Cheval 58-59%, head top just below the end-card
// panel (bottom ~y531) with feet at the bottom edge — 60-70% is impossible
// without the head sliding behind the end card, so 58-59% is the CU maximum
// with the card untouched. Push-in nearly flat (0.0003) for the same reason.
// v3: z STAYS 5.0 — the projector proves any closer (z 4.9) already cuts the
// feet (8 px) and z 4.4 would cut ~110 px while pushing the head ~20 px
// behind the card. The v3 S11 fix is REMOVING the two neighbours (cast.ts
// case 11), which restores the solo CU at 58-59% — inside the 58-70% band.
const S11 = (f: number) => dolly([0.4, 1.42, 5.0], [0, 1.27, 1.5], pushK(f, 2010, 0.0003), { fov: 40 });

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1 }],
  2: [{ f: 124, s: S2 }],
  3: [{ f: 430, s: S3 }],
  4: [{ f: 700, s: S4 }],
  5: [{ f: 980, s: S5 }],
  6: [{ f: 1180, s: S6 }],
  7: [{ f: 1300, s: S7 }],
  8: [
    { f: 1440, s: S8a },
    { f: 1440, dur: 210, s: S8b },
  ],
  9: [{ f: 1650, s: S9 }],
  10: [{ f: 1820, s: S10 }],
  11: [{ f: 2010, s: S11 }],
};

// No impact kick in this video (no explosion — skill TANPA GETAR).
export const kickAt = (_t: number) => 0;
export const camAt = (id: number, f: number): Cam => run(CAMS[id], f);
export const keyEnd = (id: number, f: number) => {
  let e = 0;
  for (const k of CAMS[id]) if (f >= k.f) e = k.f + (k.cut ? 0 : k.dur ?? 24);
  return Math.max(f, e);
};

export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [{ f: 0, cInf: 0 }];
export const dofAt = (_f: number) => ({ cInf: 0, focus: undefined as ((f: number) => V3) | undefined });
export const focusAt = (id: number, f: number): V3 => camAt(id, f).look;

export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [];
void T;
