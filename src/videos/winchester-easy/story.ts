// Timeline of the Winchester short — "The House With Stairs to Nowhere" (Video 16, True Toon Tales).
// Vertical 9:16, 720x1280, 30 fps, 2853 frames (95.088 s voice, words.json:
// ~/cartoon-shorts-10/winchester-house/voice/words.json). Shots timed to the voice words;
// camera grammar from the bridge short: continuous slow push-ins (creeping holds),
// smootherstep glides 24-32 f, big reframes are cuts, impacts are 7-frame kicks that
// flip sign every frame, no hand-held float, no whip-pans (QA audit 1 Des 2026: 26/30
// defects were fast whip-pan transitions). Every visual reaction lands 0-3 f before its word.
//
// WORLD LAYOUT (metres, y=0 lawn, front faces +z): the Winchester mansion at (0,0,-18)
// — main block (cream, 3 floors + gable) + west wing + east wing + a 4-floor tower base at
// (10.5,0,-20) whose top 3 floors TOPPLE in the 1906 earthquake (S6). In front of it, the
// oddities as set pieces in the yard: the staircase that climbs into a ceiling (-13,0,-4),
// the second-floor door that opens onto a drop (11,0,-6), the door that opens onto a solid
// wall (-20,0,-2), the window in the floor (4,0,10), the corridor that doubles back
// (-4,0,16), the inches-wide balcony on the facade, a 13-pane window (3,0,-4). Scaffolding
// + lumber + nail board at (10,0,-9); the sealed door on the west wing (-16,0,-14.8);
// the museum sign by the front gate (2,0,30).
//
// RIG CHECK (every script action: BISA, or "Stage it as" — skill 3d-video-studio):
// - "door opens onto a drop" -> the door is OPEN from frame 0 (the money shot: the open
//   doorway with the garden far below visible THROUGH it); Sarah looks up shocked in S1b — BISA.
// - "stairs climb into the ceiling" -> static set piece; a ghost climbs it in the callback — BISA.
// - "carpenters hammer / nail" -> prop ["hammer", k] strike cycle, on the nail board — BISA.
// - "carpenters put down tools and walked away" -> they walk FORWARD (+x, side view, position
//   translates, no treadmill); the lead carpenter's hammer scales in on the ground at his feet
//   at "put" (2371f) — Stage it as (hand -> ground, on screen).
// - "nails half-hammered" -> world prop: nails sticking out of the board at an angle — BISA.
// - "earthquake knocks the top three floors off" -> the tower topples (rotation) + 3 staggered
//   kicks + dust puffs — Stage it as (topple + dust, not a real collapse sim).
// - "sealed the broken rooms shut" -> carpenter hammers planks over the side door ON SCREEN — BISA.
// - "Sarah had the money" -> open chest of gold coins + grin; no finger-counting — Stage it as.
// - "a medium told her" -> the medium points, Sarah reacts, a pale ghost stands behind — BISA.
// - "the house made no sense" -> Sarah nervous + the stairs-to-ceiling behind her — BISA.
//
// TABEL KONTINUITAS (every change happens ON SCREEN in the named setup):
// - drop door: OPEN from frame 0 (swings fully open by f=5, the hook money shot) -> stays open.
// - wall door: closed -> open onto brick (S4b, swings at "doors" 1363f+7) -> stays open.
// - tower top: upright (S1-S6a) -> toppling (S6a, "knocked" 1958f) -> lying behind the house (S6b on).
// - hammer (story object): in the lead carpenter's hand (S3, S7a) -> on the ground at (9.1,0,4)
//   (S7a, scales in at "put" 2371f) -> stays on the lawn (S7b/S7c/S8 wides).
// - nails: being hammered into the board (S3b) -> half-hammered, carpenter gone (S7b close-up).
// - planks over the sealed door: nailed on screen by the sealing carpenter (S6b, "sealed" 2075f).
// - money chest: on the porch from S5 on (introduced in S5, never moves).
// - rifle: leaning on the porch post from S2 on (introduced in S2, never moves).
// - ghosts: pale figure behind the medium (S3a, foreshadowing) -> climbing the stairs (S8a).
export const FPS = 30;
export const TOTAL = 2853;
export const D0 = 0; // lawn ground (m)
export const HOUSE: V3 = [0, 0, -18]; // the Winchester mansion (front faces +z, porch at z -11)
export const PORCH: V3 = [0, 0, -11]; // porch front edge
export const WING_W: V3 = [-12, 0, -20]; // west wing
export const WING_E: V3 = [17, 0, -21]; // east wing
export const TOWER: V3 = [10.5, 0, -20]; // tower base (4 floors); top 3 floors topple in the quake
export const TOWER_TOP_Y = 11.2; // base of the toppling top 3 floors
export const STAIR_ODD: V3 = [-13, 0, -4]; // staircase that climbs into a ceiling (13 steps, +x)
export const DOOR_DROP: V3 = [11, 0, -6]; // second-floor door opening onto the drop
export const DOOR_WALL: V3 = [-20, 0, -2]; // door that opens onto a solid wall
export const WINDOW_FLOOR: V3 = [4, 0, 10]; // window set into the ground
export const CORRIDOR: V3 = [-4, 0, 16]; // corridor that doubles back (U-shaped walls)
export const SCAFFOLD: V3 = [10, 0, -9]; // scaffolding + nail board
export const NAIL_PANEL: V3 = [10, 1.3, -6.2]; // work board with half-hammered nails
export const LUMBER: V3 = [6, 0, -6]; // lumber pile
export const SEAL_DOOR: V3 = [-16, 0, -14.8]; // door sealed shut with planks (west wing front)
export const MUSEUM_SIGN: V3 = [2, 0, 29]; // museum sign by the front gate
export const GATE_Z = 30; // front fence / gate line
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- story beats (frames at 30 fps, from words.json) ----------------
export const ROOMS_END = 118;    // "rooms," 3.94 s
export const STAIRS_W = 135;     // "stairs" 4.5 s
export const CEILING_END = 182;  // "ceiling," 6.06 s
export const DOOR_W = 200;       // "door" 6.66 s
export const OPENS = 237;        // "opens" 7.9 s — the word lands while the door is already open (v2: open from frame 0)
export const DROP_W = 269;       // "drop" 8.98 s
export const BELOW_END = 300;    // "below." 10.0 s — end of the hook
export const SARAH1 = 338;       // "Sarah" 11.28 s
export const RIFLE_END = 419;    // "rifle," 13.98 s
export const WEST_END = 465;     // "West." 15.5 s
export const DIED = 488;         // "died" 16.26 s
export const Y1881_END = 518;    // "1881," 17.26 s
export const CURSE_END = 629;    // "curse." 20.98 s — end of the setting
export const MEDIUM = 655;       // "medium" 21.84 s
export const SPIRITS = 676;      // "spirits" 22.54 s
export const KEEP = 811;         // "keep" 27.02 s
export const NEVER = 884;        // "never" 29.46 s
export const STOP_END = 898;     // "stop." 29.94 s
export const Y1886 = 926;        // "1886," 30.88 s
export const BOUGHT = 971;       // "bought" 32.38 s
export const STARTED = 1019;     // "started" 33.98 s
export const BUILDING_END = 1038;// "building." 34.6 s
export const CARPENTERS = 1057;  // "Carpenters" 35.22 s
export const NIGHT_END = 1094;   // "night," 36.46 s
export const WEEK_END = 1126;    // "week." 37.54 s
export const NOARCH = 1145;      // "No" 38.16 s
export const JUST = 1205;        // "just" 40.18 s
export const BUILD_END = 1223;   // "build," 40.78 s
export const STRANGER = 1255;    // "stranger" 41.84 s
export const DAY2_END = 1281;    // "day." 42.7 s — end of the action
export const STAIRCASES = 1303;  // "Staircases" 43.42 s — start of the snap
export const CEILINGS_END = 1346;// "ceilings," 44.86 s
export const DOORS = 1363;       // "doors" 45.42 s — the wall door swings open
export const WALLS_END = 1406;   // "walls," 46.86 s
export const WINDOWS = 1427;     // "windows" 47.58 s
export const FLOORS_END = 1448;  // "floors," 48.26 s
export const CORRIDORS = 1471;   // "corridors" 49.04 s
export const BACK_END = 1502;    // "back." 50.06 s
export const BALCONY = 1523;     // "balcony" 50.76 s
export const WIDE_END = 1559;    // "wide," 51.98 s
export const THIRTEEN = 1581;    // "13" 52.7 s
export const EVERYWHERE_END = 1608; // "everywhere." 53.6 s
export const PANES_END = 1652;   // "panes," 55.06 s
export const STEPS_END = 1681;   // "steps." 56.04 s — end of the snap
export const LUCKILY = 1705;     // "Luckily," 56.82 s
export const MONEY = 1740;       // "money" 58.0 s
export const IT_END = 1761;      // "it." 58.7 s
export const UNLUCKILY = 1778;   // "Unluckily," 59.26 s
export const SENSE = 1821;       // "sense" 60.7 s
export const ALL_END = 1837;     // "all." 61.24 s — end of the deadpan
export const THEN = 1855;        // "Then," 61.84 s
export const Y1906 = 1874;       // "1906," 62.48 s
export const EARTHQUAKE = 1910;  // "earthquake" 63.68 s
export const SHOOK = 1920;       // "shook" 64.0 s
export const KNOCKED = 1958;     // "knocked" 65.26 s — the tower topples
export const OFF_END = 2005;     // "off." 66.82 s
export const NEVER2 = 2031;      // "never" 67.7 s
export const SEALED = 2075;      // "sealed" 69.16 s
export const SHUT_END = 2108;    // "shut," 70.26 s
export const KEPT = 2124;        // "kept" 70.8 s
export const ELSE_END = 2156;    // "else." 71.88 s
export const SEVEN = 2176;       // "Seven" 72.54 s
export const FOUR_END = 2213;    // "four." 73.76 s — end of the explanation
export const DIED2 = 2241;       // "died" 74.7 s
export const Y1922_END = 2275;   // "1922," 75.82 s
export const AT82_END = 2301;    // "82." 76.7 s
export const MOMENT = 2326;      // "moment" 77.52 s
export const CARPENTERS2 = 2360; // "carpenters" 78.66 s
export const PUT = 2371;         // "put" 79.02 s — the lead carpenter puts his hammer down
export const TOOLS = 2385;       // "tools" 79.5 s
export const WALKED = 2398;      // "walked" 79.92 s
export const AWAY_END = 2411;    // "away." 80.38 s
export const NAILS = 2459;       // "nails" 81.98 s
export const HALF = 2466;        // "half" 82.2 s
export const HAMMERED = 2476;    // "hammered" 82.52 s
export const WALLS2_END = 2501;  // "walls." 83.36 s
export const TODAY = 2517;       // "Today," 83.9 s
export const MUSEUM_END = 2569;  // "museum." 85.64 s — end of the consequence
export const SO = 2586;          // "So" 86.2 s — start of the callback
export const STRANGE_END = 2632; // "strange," 87.74 s
export const REMEMBER = 2647;    // "remember" 88.22 s
export const SPENT = 2703;       // "spent" 90.1 s
export const Y38 = 2708;         // "38" 90.28 s
export const GHOSTS_END = 2758;  // "ghosts," 91.92 s
export const COMPLAINED = 2802;  // "complained" 93.4 s
export const STAIRS_END = 2831;  // "stairs." 94.36 s

// ---------------- beat boundaries (frames) ----------------
// Hook 0-300 | Setting 300-630 | Action 630-1303 | Snap 1303-1681 |
// Deadpan 1681-1837 | Explanation 1837-2213 | Consequence 2213-2569 | Callback 2569-2853

// ---------------- animated world state (0..1, no pop-in anywhere) ----------------
/** the second-floor drop door: OPEN from frame 0 — 73% open at f=0, fully open by f=5
 *  (v1 fix: the hook must show the open door + the drop in the first second, never a closed
 *  door on a plain wall). Stays open for the rest of the short. */
export const dropDoorU = (f: number) => smooth((f + 8) / 13);
/** the wall door: closed until "doors" (1363f), then swings open over 25 f */
export const wallDoorU = (f: number) => smooth((f - (DOORS + 7)) / 25);
/** the tower top: upright until "knocked" (1958f), then topples backward over 55 f */
export const quakeU = (f: number) => smooth((f - KNOCKED) / 55);
/** fallen rubble (chimney / roof chunks) fades-scales in after "off." (2005f) */
export const rubbleU = (f: number) => smooth((f - OFF_END) / 30);
/** the dropped hammer: scales in on the lawn at "put" (2371f) */
export const dropHammerU = (f: number) => smooth((f - PUT) / 14);
export const DROP_HAMMER_POS: V3 = [9.1, 0.06, 4]; // where the lead carpenter's feet are at f=2371

// ---------------- walking carpenters (they really walk: position translates, no treadmill) ----------------
/** S7a: four carpenters walk +x across the yard, f 2213-2440, z = 4, from x -8 to x 14 */
export const walkAwayAt = (f: number, k: number): { x: number; z: number; moving: boolean } => {
  const u = smooth((f - 2213) / 227);
  return { x: -8 + 22 * u, z: 4 + k * 1.6, moving: u < 0.995 };
};
/** S3c: a carpenter carries a plank across the yard, f 1080-1303, from (2,0,2) to (14,0,-4) */
export const plankCarrierAt = (f: number): { x: number; z: number; moving: boolean } => {
  const u = smooth((f - 1080) / 223);
  return { x: 2 + 12 * u, z: 2 - 6 * u, moving: u < 0.995 };
};
/** S8a: a pale ghost climbs the 13 stairs (steps: 0.46 m run, 0.35 m rise, from x -16), f 2569-2709 */
export const ghostClimbAt = (f: number): { x: number; y: number; z: number; moving: boolean } => {
  const u = smooth((f - 2569) / 140);
  const x = -15.5 + 5 * u;
  const i = Math.max(0, Math.min(12, Math.floor((x + 16) / 0.46)));
  return { x, y: i * 0.35, z: -4, moving: u < 0.995 };
};

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type Crowd = "hook" | "setting" | "action" | "snap" | "deadpan" | "explain" | "consequence" | "callback";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 300, light: "day", crowd: "hook", tau: (t) => t },        // hook: STOP SCROLL — the 2nd-floor door swings open onto the drop
  { id: 2, a: 300, b: 630, light: "day", crowd: "setting", tau: (t) => t },   // setting: the mansion, Sarah, the rifle, the curse
  { id: 3, a: 630, b: 1303, light: "day", crowd: "action", tau: (t) => t },   // action: the medium, the spirits, carpenters hammer day and night
  { id: 4, a: 1303, b: 1681, light: "day", crowd: "snap", tau: (t) => t },    // snap: tour of the oddities — stairs, doors, windows, balcony, 13
  { id: 5, a: 1681, b: 1837, light: "day", crowd: "deadpan", tau: (t) => t }, // deadpan: "Luckily... Unluckily..." Sarah + the money chest
  { id: 6, a: 1837, b: 2213, light: "day", crowd: "explain", tau: (t) => t }, // explanation: the 1906 quake, the sealed rooms, 7 became 4
  { id: 7, a: 2213, b: 2569, light: "day", crowd: "consequence", tau: (t) => t }, // consequence: tools down, walk away, nails, the museum
  { id: 8, a: 2569, b: TOTAL, light: "day", crowd: "callback", tau: (t) => t }, // callback: the ghost climbs the stairs — never complained
];
/** crossfades (frames) at place/time changes; longer (18 f) at the museum->callback jump */
export const XFADE: Record<number, number> = { 2: 8, 3: 8, 4: 8, 5: 8, 6: 8, 7: 8, 8: 18 };
export const FLASH_AT = 300;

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

// ---- framings (vertical 9:16: subjects centred, cameras close, the mansion always readable) ----
// S1 hook — STOP SCROLL (v2 fix: v1 showed a CLOSED door on a plain grey wall for 8 s, and
// the open door showed roof/wall instead of the drop). The door is OPEN from frame 0.
// S1a: a steep high close-up looking DOWN through the open doorway — the garden far below is
// visible THROUGH the doorway (the impossible thing, in the first second). The swung-open
// door panel sticks toward the camera on the left, the piers frame the doorway.
// S1b (hard cut at f=90): the medium — Sarah below, shocked, looking up at the open door,
// the garden drop between her and the door. Slow creep only; the dolly never passes her.
const S1a = (f: number) => dolly([11, 7.5, -1], [11, 4.2, -6], pushK(f, 0, 0.0008), { fov: 44 });
const S1b = (f: number) => dolly([7.5, 2.6, 7], [10.8, 2.8, -6], pushK(f, 90, 0.001, 0.003, 30), { fov: 48 });
// S2 setting: high wide of the rambling mansion, then a push-in on Sarah by the porch (rifle on its stand)
const S2a = (f: number) => dolly([-20, 10, 34], [0, 5, -18], pushK(f, 300, 0.0012), { fov: 52 });
const S2b = (f: number) => dolly([-6, 3.2, 8], [0, 2.2, -11], pushK(f, 420, 0.0018, 0.004, 30), { fov: 46 });
// S3 action: the medium tells Sarah (ghost behind her), then the hammering close-up at the
// nail board, then a wide of the yard full of carpenters building day and night
const S3a = (f: number) => dolly([-4, 2.6, 12], [-3, 2, 0], pushK(f, 630, 0.0015), { fov: 48 });
// S3b (v2 fix: v1's camera sat 4.7 m from the drop-door wall, which filled 60% of the frame
// with flat grey and hid the hammerers behind the nail board). Now shot from the WEST side:
// the two hammerers stand clear of the board's sightline (visible, hammering), the board to
// their right, the scaffold carpenter above it, the lumber crew at the left edge — and the
// background is open yard (grass, east fence, trees), the wall seen edge-on as a thin strip.
const S3b = (f: number) => dolly([-1, 2.2, -3], [9.5, 1.2, -6.5], pushK(f, 900, 0.0018, 0.004, 30), { fov: 46 });
const S3c = (f: number) => dolly([-14, 6, 22], [2, 4, -14], pushK(f, 1080, 0.0012), { fov: 52 });
// S4 snap — the oddity tour, one glide per oddity (no whip-pan): stairs-to-ceiling, door-to-wall,
// window-in-the-floor + doubling corridor, balcony + the thirteen
const S4a = (f: number) => dolly([-13, 3.2, 6], [-13, 2.6, -4], pushK(f, 1303, 0.0015), { fov: 46 });
const S4b = (f: number) => dolly([-20, 2.2, 6], [-20, 1.4, -2], pushK(f, 1390, 0.0018, 0.004, 30), { fov: 44 });
const S4c = (f: number) => dolly([2, 3.5, 19], [2, 0.6, 10], pushK(f, 1471, 0.0015), { fov: 48 });
const S4d = (f: number) => dolly([0, 4.5, 2], [0, 4, -12], pushK(f, 1560, 0.0018, 0.004, 30), { fov: 46 });
// S5 deadpan: Sarah on the porch beside the open money chest, then a push-in on her face
// as the line turns — grin for "Luckily", nervous for "Unluckily"
const S5a = (f: number) => dolly([3, 2.6, -2], [0, 1.8, -11], pushK(f, 1681, 0.0015), { fov: 46 });
const S5b = (f: number) => dolly([1.5, 2.4, -5], [0, 1.8, -11], pushK(f, 1760, 0.002, 0.005, 30), { fov: 44 });
// S6 explanation: wide of the 7-storey house, the quake topples the tower (kicks + dust),
// then the sealing — a carpenter hammers planks over the side door — then the wide again:
// seven stories became four
const S6a = (f: number) => dolly([-18, 9, 30], [2, 6, -19], pushK(f, 1837, 0.0012), { fov: 52 });
const S6b = (f: number) => dolly([-13, 2.4, -8], [-16, 1.8, -14.8], pushK(f, 2010, 0.0018, 0.004, 30), { fov: 46 });
const S6c = (f: number) => dolly([-16, 8, 28], [0, 4, -18], pushK(f, 2140, 0.0015), { fov: 50 });
// S7 consequence: the carpenters walk away across the yard (forward, +x), the lead one puts
// his hammer down; then the nails half-hammered close-up; then the museum sign + visitors
const S7a = (f: number) => dolly([0, 2.6, 20], [2, 1.6, 4], pushK(f, 2213, 0.0015), { fov: 48 });
const S7b = (f: number) => dolly([10.5, 2.2, -4], [10.5, 1.2, -8.6], pushK(f, 2380, 0.0018, 0.004, 30), { fov: 44 });
const S7c = (f: number) => dolly([2, 2.8, 38], [2, 2, 30], pushK(f, 2470, 0.0015), { fov: 46 });
// S8 callback: the pale ghost climbs the thirteen stairs into the ceiling, calm as anything;
// then the wide — Sarah, the ghosts, the house — echoing the hook
const S8a = (f: number) => dolly([-13, 3, 7], [-13, 2.4, -4], pushK(f, 2569, 0.0015), { fov: 46 });
const S8b = (f: number) => dolly([-10, 5, 20], [4, 3, -10], pushK(f, 2720, 0.0012), { fov: 50 });

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 90, cut: true, s: S1b }, // hard cut at 3 s: door close-up -> Sarah + door medium (no swoop)
  ],
  2: [
    { f: 300, s: S2a },
    { f: 420, dur: 30, s: S2b },
  ],
  3: [
    { f: 630, s: S3a },
    { f: 900, dur: 28, s: S3b },
    { f: 1080, dur: 30, s: S3c },
  ],
  4: [
    { f: 1303, s: S4a },
    { f: 1390, dur: 28, s: S4b },
    { f: 1471, dur: 28, s: S4c },
    { f: 1560, dur: 28, s: S4d },
  ],
  5: [
    { f: 1681, s: S5a },
    { f: 1760, dur: 28, s: S5b },
  ],
  6: [
    { f: 1837, s: S6a },
    { f: 2010, dur: 30, s: S6b },
    { f: 2140, dur: 28, s: S6c },
  ],
  7: [
    { f: 2213, s: S7a },
    { f: 2380, dur: 28, s: S7b },
    { f: 2470, dur: 28, s: S7c },
  ],
  8: [
    { f: 2569, s: S8a },
    { f: 2720, dur: 28, s: S8b },
  ],
};

// impact kicks: the 1906 earthquake — three staggered kicks (a 21 f rumble, not one jolt).
// Flip sign every frame, decay over 7 f each.
const KICKS: [number, number][] = [
  [KNOCKED / FPS, 0.9],
  [(KNOCKED + 7) / FPS, 0.6],
  [(KNOCKED + 14) / FPS, 0.4],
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
