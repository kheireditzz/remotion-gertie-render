// Timeline of the D.B. Cooper short — "The Man Who Jumped Out of a Plane With $200,000" (Video 17, True Toon Tales).
// Vertical 9:16, 720x1280, 30 fps, 2600 frames (86.64 s voice, words.json:
// ~/cartoon-shorts-10/db-cooper/voice/words.json, 294 words). Shots timed to the voice words;
// camera grammar from the bridge short: continuous slow push-ins (creeping holds),
// smootherstep glides 24-32 f, big reframes are cuts, impacts are 7-frame kicks that
// flip sign every frame, no hand-held float, no whip-pans (QA audit 1 Des 2026: 26/30
// defects were fast whip-pan transitions). Every visual reaction lands 0-3 f before its word.
//
// WORLD LAYOUT (metres, y=0 ground, front faces +z): Portland airport on the tarmac
// (z -40..30) and the Washington forest + Columbia River beyond it (z 45..90).
// - The Boeing 727 (fuselage along x, nose +x) parked at (0, 3.6, -8), tail airstair down
//   at x -23. Terminal at (0,0,-34), control tower at (-30,0,-32), hangar at (32,0,-32).
// - Cabin set (rows of seats + window wall) at (14,0,16), facing the camera.
// - Seattle handover on the tarmac at (10,0,4): money bags + 4 parachute packs on a cart.
// - Forest clearing at (0,0,55); the Columbia River strip z 62..74; sandy bank z 56..62
//   where the boy finds the money at (6,0,60).
// - FBI archive desk + file boxes + the black tie on display at (-18,0,20).
// The plane is its own group (not merged into the Batch) so it can TAKE OFF in S4:
// parked (S1-S4a) -> lifting low over the forest (S4b-S4c) -> rear door open, Cooper jumps (S4d).
//
// RIG CHECK (every script action: BISA, or "Stage it as" — skill 3d-video-studio):
// - "jumped out of a plane with $200,000" -> the hook: Cooper in a dark suit WITH a
//   parachute pack (tan harness straps on his chest) steps out of the ALREADY-OPEN rear
//   door into night rain from frame 0; green bills fly around him — BISA (door open
//   from frame 0, v16 lesson). V17 FIX: he must stand ON THE AIRSTAIR just behind the
//   tail-cone apex (x -24.4, on step 2) — in v1 he stood at x -22.6, INSIDE the tail
//   cone's cross-section, and the cone surface hid his whole body from the S1 cameras
//   (only his head peeked out). The S1 cameras now look at him from behind-below the
//   tail (S1a) and from the side (S1b), with the cone behind him, never in front.
// - "handed the flight attendant a note" -> Cooper holds out a white note card (fxNote)
//   to Florence, who takes it — BISA (note is a world fx card at his hand).
// - "bomb in his briefcase / red sticks and wires" -> briefcase on the seat, lid opens
//   ON SCREEN at "opened" (754f), red sticks + wires visible inside — BISA.
// - "two hundred thousand dollars, and four parachutes" -> money bags + 4 parachute
//   packs on a cart, handed over on the tarmac — BISA (countable props, no finger-counting).
// - "let the passengers go" -> passengers WALK FORWARD (+z, side view, position
//   translates, no treadmill) down the airstair and across the tarmac — BISA.
// - "ordered the plane back up, low and slow" -> the whole 727 group lifts and glides
//   low over the forest (position + pitch animate, no pop) — BISA.
// - "opened the back door — and jumped" -> the rear door swings open ON SCREEN at
//   "opened" (1300f); Cooper falls away from the plane, then the parachute opens
//   (canopy scales in over 20 f) — BISA.
// - "the parachute opened" -> canopy half-sphere + lines above Cooper, descending
//   slowly over the forest — BISA.
// - "one parachute was a dummy — sewn shut" -> the dummy pack on the ground, stitched
//   X visible in close-up — BISA (prop, not fingers).
// - "he wore loafers and a suit made for an office, not a forest" -> Cooper stands in
//   the forest in his suit, looking lost, loafers sinking in mud — BISA.
// - "a boy found $5,800 on the Columbia River" -> the boy kneels on the sandy bank and
//   lifts green bills out of the sand ON SCREEN — BISA.
// - "the FBI closed the case" -> agents at the archive desk close a file box on screen
//   at "closed" (2278f) — BISA.
// - "the sky kept the receipt" -> callback echo of the hook: Cooper at the open door
//   again, a white receipt card flutters down through the rain — BISA.
// - Sunglasses: toon.ts has NO glasses drawing — Cooper is drawn with dark hair and a
//   dark suit; the sunglasses are NOT shown (limitation, see report). Do not fake them.
//
// TABEL KONTINUITAS (every change happens ON SCREEN in the named setup):
// - rear door: OPEN from frame 0 (hook money shot) -> stays open (S1-S4d, the jump).
// - briefcase: closed on Cooper's seat (S3a) -> lid opens at "opened" (754f, S3b) -> stays open.
// - note: in Cooper's hand (S3a, handed over at "handed" 640f) -> in Florence's hand (S3b on).
// - money bags: on the cart at the handover (S4a) -> carried aboard by Cooper (S4b on, one bag
//   tied to him in the jump, S4d/S5) -> one bag on the forest floor (S5b on, found money).
// - parachute packs: 4 on the cart (S4a) -> Cooper wears one + carries the dummy (S4b on) ->
//   the worn one OPEN above him (S5a) -> canopy draped in a tree (S5b on); the dummy pack
//   on the forest floor (S6a on).
// - passengers: seated in the cabin (S2c-S3) -> walking off down the airstair (S4a) -> gone (S4b on).
// - plane: parked on the tarmac (S1-S4a) -> airborne low over the forest (S4b-S4d, S8b).
// - tie: on Cooper (S2-S4) -> left on the cabin seat (S7a, on the archive desk by S7a).
// - river money: buried in the sand (S7b start) -> lifted out by the boy at "found" (2109f).
// - file box: open on the archive desk (S7a) -> closed at "closed" (2278f, S7c).
export const FPS = 30;
export const TOTAL = 2600;
export const D0 = 0; // ground (m)
export const PLANE: V3 = [0, 3.6, -8]; // Boeing 727 centre (fuselage along x, nose +x, tail -x)
export const PLANE_NOSE_X = 22;
export const PLANE_TAIL_X = -23;
export const AIRSTAIR: V3 = [-23, 0, -8]; // rear airstair foot on the tarmac
export const REAR_DOOR: V3 = [-22.4, 3.4, -8]; // rear door (opens from frame 0)
export const TERMINAL: V3 = [0, 0, -34]; // Portland terminal front
export const TOWER: V3 = [-30, 0, -32]; // control tower
export const HANGAR: V3 = [32, 0, -32]; // hangar
export const CABIN: V3 = [14, 0, 16]; // cabin set (seats + window wall)
export const HANDOVER: V3 = [10, 0, 4]; // Seattle handover cart (money + parachutes)
export const CLEARING: V3 = [0, 0, 55]; // forest clearing where Cooper comes down
export const RIVER_Z0 = 62; // Columbia River strip z 62..74
export const RIVER_BANK: V3 = [6, 0, 60]; // sandy bank where the boy finds the money
export const ARCHIVE: V3 = [-18, 0, 20]; // FBI archive desk
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- story beats (frames at 30 fps, from words.json) ----------------
export const JUMPED = 87;       // "jumped" 2.9 s — hook punch word (Cooper already at the open door)
export const PLANE_W = 101;     // "plane" 3.38 s
export const MONEY200 = 114;    // "$200" 3.8 s — the money burst flies
export const NEVER = 171;       // "never" 5.7 s
export const AGAIN_END = 184;   // "again." 6.12 s
export const STUNT = 216;       // "stunt," 7.2 s
export const HIJACKING = 266;   // "hijacking." 8.88 s — end of the hook
export const HIS = 295;         // "His" 9.84 s — start of the setting
export const DAN = 314;         // "Dan" 10.48 s
export const PORTLAND = 373;    // "Portland" 12.42 s
export const QUIET = 411;       // "quiet" 13.7 s
export const SUIT = 430;        // "suit," 14.34 s
export const TIE_W = 458;       // "tie," 15.26 s
export const SUNGLASSES = 485;  // "sunglasses." 16.18 s
export const BOUGHT = 524;      // "bought" 17.46 s
export const TICKET = 539;      // "ticket" 17.96 s
export const SEATTLE1 = 551;    // "Seattle" 18.36 s
export const SAT = 570;         // "sat" 19.0 s
export const PASSENGER = 600;   // "passenger." 20.0 s — end of the setting
export const THEN = 628;        // "Then" 20.92 s — start of the action
export const HANDED = 640;      // "handed" 21.32 s — the note goes to Florence
export const NOTE = 668;        // "note." 22.28 s
export const BOMB = 708;        // "bomb" 23.6 s
export const BRIEFCASE = 719;   // "briefcase." 23.98 s
export const OPENED = 754;      // "opened" 25.14 s — the briefcase lid opens ON SCREEN
export const RED = 787;         // "red" 26.24 s
export const WIRES = 803;       // "wires" 26.78 s
export const DEMAND = 840;      // "demand." 28.0 s
export const MONEY2 = 868;      // "$200" 28.92 s
export const FOUR = 908;        // "four" 30.26 s
export const PARACHUTES = 915;  // "parachutes." 30.5 s — end of the action
export const IN_SEATTLE = 949;  // "In" 31.62 s — start of the snap
export const GAVE = 975;        // "gave" 32.5 s — money + parachutes handed over
export const LETGO = 1022;      // "Cooper" 34.06 s — passengers start walking off
export const KEPT = 1078;       // "kept" 35.94 s
export const ORDERED = 1100;    // "ordered" 36.66 s
export const LOW = 1139;        // "low" 37.96 s — the plane lifts
export const SLOW = 1154;       // "slow" 38.48 s
export const MEXICO = 1169;     // "Mexico." 38.98 s
export const SOMEWHERE = 1206;  // "somewhere" 40.2 s — low over the forest
export const FORESTS = 1224;    // "forests" 40.8 s
export const WASHINGTON = 1238; // "Washington," 41.26 s
export const DARK = 1264;       // "dark" 42.14 s
export const RAIN = 1279;       // "rain," 42.64 s
export const OPENED2 = 1300;    // "opened" 43.32 s — the back door swings (already open; Cooper steps out)
export const DOOR_W = 1315;     // "door" 43.82 s
export const JUMPED2 = 1336;    // "jumped." 44.52 s — Cooper leaves the plane — end of the snap
export const LUCKILY = 1369;    // "Luckily," 45.64 s — start of the deadpan
export const PARACHUTE_W = 1393;// "parachute" 46.42 s
export const OPENED3 = 1400;    // "opened." 46.66 s — the canopy is fully open
export const UNLUCKILY = 1433;  // "Unluckily," 47.78 s
export const SURVIVED = 1478;   // "survived" 49.28 s
export const LANDING = 1492;    // "landing," 49.72 s
export const FOREST_W = 1520;   // "forest," 50.66 s
export const COLD = 1544;       // "cold," 51.48 s
export const RIVER_W = 1571;    // "river." 52.36 s — end of the deadpan
export const HERE = 1594;       // "Here" 53.14 s — start of the explanation
export const STRANGEST = 1607;  // "strangest" 53.56 s
export const ONE = 1645;        // "One" 54.84 s
export const DUMMY = 1676;      // "dummy," 55.88 s
export const SEWN = 1698;       // "sewn" 56.6 s
export const LOAFERS = 1739;    // "loafers" 57.98 s
export const SUIT2 = 1756;      // "suit" 58.54 s
export const OFFICE = 1774;     // "office," 59.12 s
export const FOREST2 = 1796;    // "forest." 59.88 s
export const JUMPED3 = 1830;    // "jumped" 61.0 s
export const NIGHT_W = 1843;    // "night," 61.44 s
export const MILES = 1865;      // "miles" 62.18 s
export const NOPLAN = 1903;     // "plan" 63.42 s — end of the explanation
export const YEARS50 = 1939;    // "50" 64.62 s — start of the consequence
export const SEARCHING = 1956;  // "searching" 65.2 s
export const FOUND1 = 1962;     // "found" 65.4 s
export const NOTHING = 1980;    // "nothing." 66.0 s
export const TIE2 = 2014;       // "tie," 67.14 s
export const LEFT = 2035;       // "left" 67.82 s
export const Y1980 = 2077;      // "1980," 69.24 s
export const BOY = 2104;        // "boy" 70.14 s
export const FOUND2 = 2109;     // "found" 70.3 s — the boy lifts the money out of the sand
export const MONEY5800 = 2116;  // "$5" 70.54 s
export const COLUMBIA = 2158;   // "Columbia" 71.94 s
export const NEVERFOUND = 2198; // "never" 73.26 s
export const Y2016 = 2242;      // "2016," 74.72 s
export const FBI_W = 2271;      // "FBI" 75.7 s
export const CLOSED = 2278;     // "closed" 75.94 s — the file box closes ON SCREEN
export const ONLY = 2319;       // "only" 77.3 s
export const UNSOLVED = 2325;   // "unsolved" 77.5 s
export const HISTORY = 2362;    // "history." 78.74 s — end of the consequence
export const SO = 2384;         // "So" 79.48 s — start of the callback
export const PERFECT = 2418;    // "perfect" 80.6 s
export const REMEMBER = 2465;   // "remember" 82.16 s
export const DAN2 = 2473;       // "Dan" 82.42 s
export const JUMPED4 = 2510;    // "jumped" 83.66 s
export const FORTUNE = 2532;    // "fortune," 84.4 s
export const SKY = 2561;        // "sky" 85.38 s
export const RECEIPT = 2578;    // "receipt." 85.92 s — the receipt flutters down

// ---------------- beat boundaries (frames) ----------------
// Hook 0-295 | Setting 295-628 | Action 628-949 | Snap 949-1369 |
// Deadpan 1369-1594 | Explanation 1594-1939 | Consequence 1939-2384 | Callback 2384-2600

// ---------------- animated world state (0..1, no pop-in anywhere) ----------------
/** the rear door: OPEN from frame 0 — 73% open at f=0, fully open by f=5
 *  (v16 lesson: the hook must show the open door + the jump in the first second, never a
 *  closed door). Stays open for the rest of the short. */
export const rearDoorU = (f: number) => smooth((f + 8) / 13);
/** the briefcase lid: closed until "opened" (754f), then opens over 20 f */
export const caseU = (f: number) => smooth((f - OPENED) / 20);
/** the parachute canopy: shut until "opened." (1400f), fully open 20 f later */
export const canopyU = (f: number) => smooth((f - OPENED3) / 20);
/** the file box on the archive desk: open until "closed" (2278f), then closes over 16 f */
export const fileU = (f: number) => 1 - smooth((f - CLOSED) / 16);
/** the plane takeoff: parked until "low" (1139f), then lifts + glides over the forest.
 *  u 0..1 over 1139-1336 (takeoff), then the plane cruises low (u stays 1). */
export const takeoffU = (f: number) => smooth((f - LOW) / 197);
/** plane position while airborne: rises to 9 m and drifts +x over the forest */
export const planeAt = (f: number): { x: number; y: number; z: number; pitch: number } => {
  const u = takeoffU(f);
  return { x: 6 * u, y: 3.6 + 9 * u, z: -8 + 63 * u, pitch: -0.06 * u };
};
/** Cooper's jump: at the door of the AIRBORNE plane until "jumped." (1336f), then falls
 *  away from the plane (down + back) over 24 f into the night; the parachute takes over in S5. */
export const cooperJumpAt = (f: number): { x: number; y: number; z: number; falling: boolean } => {
  const p = planeAt(f);
  const u = smooth((f - JUMPED2) / 24);
  return { x: p.x - 22.4 - 3.5 * u, y: p.y - 0.2 - 2.6 * u, z: p.z + 2.5 * u, falling: u > 0 && u < 1 };
};
/** Cooper under the canopy in S5: descends from 16 m to 9 m over the clearing, drifting +x */
export const cooperDescentAt = (f: number): { x: number; y: number; z: number } => {
  const u = smooth((f - LUCKILY) / 200);
  return { x: -2 + 4 * u, y: 16 - 7 * u, z: 55 };
};
/** S4a: passengers walk FORWARD (+z) off the plane down the airstair and across the tarmac,
 *  f 1022-1139, from (-23,0,-6) to (-23,0,10), staggered per person */
export const deplaneAt = (f: number, k: number): { x: number; z: number; moving: boolean } => {
  const u = smooth((f - (LETGO + k * 12)) / 90);
  return { x: -23 + k * 1.8, z: -6 + 16 * u, moving: u < 0.995 };
};
/** S2b: Cooper walks FORWARD (+x) along the terminal front to the gate, f 420-540 */
export const terminalWalkAt = (f: number): { x: number; z: number; moving: boolean } => {
  const u = smooth((f - 420) / 120);
  return { x: -14 + 16 * u, z: -27, moving: u < 0.995 };
};
/** S7b: the boy kneels and lifts the river money out of the sand at "found" (2109f) */
export const riverMoneyU = (f: number) => smooth((f - FOUND2) / 18);

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night";
export type Crowd = "hook" | "setting" | "action" | "snap" | "deadpan" | "explain" | "consequence" | "callback";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 295, light: "night", crowd: "hook", tau: (t) => t },        // hook: STOP SCROLL — Cooper at the OPEN rear door in the rain, money flying
  { id: 2, a: 295, b: 628, light: "day", crowd: "setting", tau: (t) => t },     // setting: Portland airport, the quiet man, the ticket, the seat
  { id: 3, a: 628, b: 949, light: "day", crowd: "action", tau: (t) => t },      // action: the note, the bomb in the briefcase, the demand
  { id: 4, a: 949, b: 1369, light: "golden", crowd: "snap", tau: (t) => t },    // snap: Seattle handover, passengers off, low and slow, the jump
  { id: 5, a: 1369, b: 1594, light: "night", crowd: "deadpan", tau: (t) => t }, // deadpan: the parachute opens — but did he survive?
  { id: 6, a: 1594, b: 1939, light: "night", crowd: "explain", tau: (t) => t }, // explanation: dummy parachute, loafers, night over miles of trees
  { id: 7, a: 1939, b: 2384, light: "day", crowd: "consequence", tau: (t) => t }, // consequence: the tie, the boy on the Columbia, FBI closes the case
  { id: 8, a: 2384, b: TOTAL, light: "night", crowd: "callback", tau: (t) => t }, // callback: echo of the hook — the sky kept the receipt
];
/** crossfades (frames) at place/time changes; longer (18 f) at the callback echo */
export const XFADE: Record<number, number> = { 2: 8, 3: 8, 4: 8, 5: 8, 6: 8, 7: 8, 8: 18 };
export const FLASH_AT = 295;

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

// ---- framings (vertical 9:16: subjects centred, cameras close, the 727 always readable) ----
// S1 hook — STOP SCROLL. The rear door is OPEN from frame 0; Cooper in his dark suit
// with the parachute pack stands WHOLE on the airstair at the open door, rain behind
// him, money flying. V17 FIX: he stands at (-24.4, 2.26, -8) — on step 2 of the
// airstair, 0.15 m BEHIND the tail-cone apex (-24.25), so no cone surface can ever sit
// between him and the camera (v1: he stood at x -22.6 inside the cone and only his
// head showed). Verified by projection math (see /tmp/check_s1_framing.py): S1a shows
// him head-to-toe at 43-45% of frame height, door panel + money in frame, rays clear
// of the cone; S1b shows him whole at 19-22% with Florence + crew looking up below.
// S1a: close-up from behind-below the tail, looking UP at Cooper in the doorway (the
// impossible thing, in the first second). S1b (hard cut at f=90): medium from the
// side of the tail — Cooper whole on the airstair, Florence + crew on the tarmac below
// looking up at him. No swoop, no establishing wide.
// V17 FIX ROUND 2 (1 Des 2026): the old S1b was a dolly from (-25.5, 3.0, 5) toward
// the look point (-24.3, 2.6, -8) — in the v2 render its path crossed the OPEN rear
// door panel / tail cone, and frames f=90-255 came out as a dark-red void (55% of the
// frame at f=90, 98% at f=240, only the f=270 framing was good). The endpoint-only
// projection check missed it because it never sampled the middle of the glide.
// The fix: NO glide at all in S1b. The camera is STATIC at the verified-good f=270
// framing (the @9s shot: Cooper whole on the airstair + 2 shocked onlookers), hard
// cut at f=90, with only a 0.43 m PULL-OUT over the whole 205 f (k 1 -> 1.041).
// The pull-out widens the frame a touch, so the two onlookers at the left edge drift
// INTO frame (a push-in would push them out) and the camera-panel distance grows.
// With no camera travel there is no panel/cone crossing by construction; verified by
// /tmp/check_s1b_fix.py (projection + ray-occlusion at 15 sample frames f=90-295).
const S1a = (f: number) => dolly([-28.8, 1.8, -4.2], [-24.2, 3.3, -8], pushK(f, 0, 0.0008), { fov: 44 });
const S1b = (f: number) => dolly([-25.259, 2.92, 2.391], [-24.3, 2.6, -8], 1 + 0.0002 * (f - 90), { fov: 48 });
// S2 setting: wide of the Portland terminal + the 727 on the tarmac, then Cooper walking
// forward along the terminal front to the gate, then seated in the cabin like any passenger
const S2a = (f: number) => dolly([-24, 9, 26], [0, 4, -12], pushK(f, 295, 0.0012), { fov: 52 });
const S2b = (f: number) => dolly([-8, 2.8, -18], [-4, 1.8, -27], pushK(f, 420, 0.0015), { fov: 46 });
const S2c = (f: number) => dolly([14, 2.4, 24], [14, 1.6, 16], pushK(f, 520, 0.0018, 0.004, 30), { fov: 46 });
// S3 action (cabin set): the note passed to Florence, then the briefcase opens ON SCREEN
// showing the red sticks and wires, then Cooper stern making his demand
const S3a = (f: number) => dolly([14, 2.2, 23], [14, 1.5, 16], pushK(f, 628, 0.0015), { fov: 46 });
const S3b = (f: number) => dolly([15.5, 2.0, 21], [14.5, 1.2, 16.5], pushK(f, 750, 0.0018, 0.004, 30), { fov: 42 });
const S3c = (f: number) => dolly([12, 2.4, 22], [14, 1.7, 16], pushK(f, 860, 0.0015), { fov: 46 });
// S4 snap — Seattle handover on the tarmac (money + parachutes on the cart, passengers
// walking off FORWARD), then the plane lifts low over the forest, then the door + the jump
const S4a = (f: number) => dolly([2, 2.8, 14], [8, 1.6, 2], pushK(f, 949, 0.0015), { fov: 48 });
const S4b = (f: number) => dolly([-16, 6, 18], [-2, 5, -2], pushK(f, 1100, 0.0012), { fov: 52 });
const S4c = (f: number) => dolly([-8, 10, 44], [2, 10, 58], pushK(f, 1206, 0.0012), { fov: 50 });
const S4d = (f: number) => dolly([-26, 9, 47], [-17, 11.5, 55], pushK(f, 1300, 0.0018, 0.004, 30), { fov: 46 }); // airborne tail over the forest
// S5 deadpan: the parachute opens above the night forest — Cooper descends slowly; then
// the empty clearing: canopy draped in a tree, money bag on the ground, NO Cooper (mystery)
const S5a = (f: number) => dolly([-6, 12, 48], [0, 12, 55], pushK(f, 1369, 0.0012), { fov: 50 });
const S5b = (f: number) => dolly([-4, 2.6, 50], [2, 2, 56], pushK(f, 1478, 0.0015), { fov: 46 });
// S6 explanation: the dummy parachute pack close-up (stitched shut), then Cooper in his
// office suit standing lost among the trees, then the wide night forest — miles of trees
const S6a = (f: number) => dolly([2, 1.8, 52], [0, 0.8, 55], pushK(f, 1594, 0.0018, 0.004, 30), { fov: 42 });
const S6b = (f: number) => dolly([-3, 2.4, 51], [0, 1.6, 55], pushK(f, 1700, 0.0015), { fov: 46 });
const S6c = (f: number) => dolly([-14, 9, 44], [4, 6, 60], pushK(f, 1830, 0.0012), { fov: 52 });
// S7 consequence: the FBI archive (the black tie on the desk, file boxes), then the boy
// on the Columbia riverbank lifting the money out of the sand, then the case closing
const S7a = (f: number) => dolly([-18, 2.6, 27], [-18, 1.4, 20], pushK(f, 1939, 0.0015), { fov: 46 });
const S7b = (f: number) => dolly([6, 2.4, 66], [6, 0.8, 60], pushK(f, 2077, 0.0018, 0.004, 30), { fov: 44 });
const S7c = (f: number) => dolly([-16, 2.8, 26], [-18, 1.4, 20], pushK(f, 2200, 0.0015), { fov: 46 });
// S8 callback — echo of the hook: Cooper at the open rear door again at night, the receipt
// fluttering down through the rain; then the wide — the plane in the night sky, the sky
// keeping the receipt
const S8a = (f: number) => dolly([-25, 13, 47], [-17, 12.4, 55], pushK(f, 2384, 0.0008), { fov: 44 }); // echo: door of the AIRBORNE plane
const S8b = (f: number) => dolly([-14, 10, 40], [0, 10, 55], pushK(f, 2510, 0.0012), { fov: 52 });

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 90, cut: true, s: S1b }, // hard cut at 3 s: doorway close-up -> airstair medium (no swoop)
  ],
  2: [
    { f: 295, s: S2a },
    { f: 420, dur: 30, s: S2b },
    { f: 520, dur: 28, s: S2c },
  ],
  3: [
    { f: 628, s: S3a },
    { f: 750, dur: 28, s: S3b },
    { f: 860, dur: 28, s: S3c },
  ],
  4: [
    { f: 949, s: S4a },
    { f: 1100, dur: 30, s: S4b },
    { f: 1206, dur: 30, s: S4c },
    { f: 1300, dur: 28, s: S4d },
  ],
  5: [
    { f: 1369, s: S5a },
    { f: 1478, dur: 28, s: S5b },
  ],
  6: [
    { f: 1594, s: S6a },
    { f: 1700, dur: 28, s: S6b },
    { f: 1830, dur: 28, s: S6c },
  ],
  7: [
    { f: 1939, s: S7a },
    { f: 2077, dur: 28, s: S7b },
    { f: 2200, dur: 28, s: S7c },
  ],
  8: [
    { f: 2384, s: S8a },
    { f: 2510, dur: 28, s: S8b },
  ],
};

// impact kicks: the jump — one small kick as Cooper leaves the door (1336f), one as the
// canopy snaps open (1400f). Flip sign every frame, decay over 7 f each.
const KICKS: [number, number][] = [
  [JUMPED2 / FPS, 0.5],
  [OPENED3 / FPS, 0.7],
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
