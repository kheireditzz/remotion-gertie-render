// Timeline of the Great Emu War short — "Australia Declared War on 20,000 Birds —
// and Lost." (Video 23, True Toon Tales).
// Vertical 9:16, 720x1280, 30 fps, 2496 frames (83.18 s voice, words.json:
// ~/cartoon-shorts-10/emu-war/voice/words.json, 270 words). Shots timed to the voice
// words; camera grammar from the bridge short: continuous slow push-ins (creeping holds),
// smootherstep glides 24-30 f, big reframes are cuts, impacts are 7-frame kicks that
// flip sign every frame, no hand-held float, no whip-pans. Every visual reaction lands
// 0-3 f before its word.
//
// KUALITAS REFERENSI — VIDEO ES PUTER (Kondo, 2 Des 2026): round smooth shapes
// (sphere gum-tree canopies, big round character heads + full round bodies, high-segment
// cylinders), characters BIG in frame (medium/close-up dominant, 60-70% frame height),
// warm soft light, harmonious palette, cameras wide -> medium -> close-up -> cutaway ->
// high angle -> golden hour. No sharp boxes, no facets.
//
// WORLD LAYOUT (metres, y=0 ground, front faces +z):
// - The Campion wheat field at the origin: dense GOLDEN wheat around (0,0,-8), a wire
//   fence along z=-2 (x -20..20), the 1930s military truck parked at (4,0,-6) with the
//   Lewis gun on its bed pointing -z (toward the emus), the farmhouse at (16,0,-22) with
//   a windmill at (22,0,-26), the small dam at (-26,0,-26), gum trees ringing the field
//   edges (all >= 5 m from every camera path — Video 17 lesson, verified by
//   check-clearance.py in ~/cartoon-shorts-10/emu-war/).
// - The EMU FLOCK (24 birds, 3D props, not flat cards): big bodies, long necks, long
//   strong legs, small heads, dull-brown feathers; they run FORWARD with long strides,
//   bodies leaning forward — never treadmill. One HERO emu stands proud at the fence
//   in the callback (S8).
//
// RIG CHECK (every script action: BISA, or "Stage it as" — skill 3d-video-studio):
// - "sent soldiers with machine guns to fight twenty thousand birds — and lost" ->
//   the hook: CLOSE-UP of the emu flock CHARGING straight at the camera + a shocked
//   soldier beside the truck, from frame 0 — BISA (the flock is 3D and really advances
//   +z toward the camera; the soldier's "shock" expression swaps in at frame 0).
// - "trampling wheat, smashing fences, letting rabbits in" -> the field wide: emus
//   trampling the golden wheat (the corridor wheat flattens under them), the fence
//   already smashed by the charging flock in the hook, three rabbits hopping through
//   the gap — BISA (fence lean is animated; rabbits are 3D props that hop forward
//   through the gap; the corridor wheat flattens so the birds' legs stay visible).
// - "Major Meredith arrived with two Lewis guns... his men marched into Campion" ->
//   soldiers MARCH FORWARD across the field toward the camera/field, the Lewis gun
//   mounted on the truck bed — BISA (march mode + real forward translation, no
//   treadmill; the gun is a 3D prop on the truck).
// - "the emus scattered... the gun jammed" -> the flock SPLITS and sprints in every
//   direction ON SCREEN at "scattered" (862f); the soldier slaps the Lewis gun and
//   grey smoke puffs rise from it at "jammed" (907f) — BISA (flock anchors fan out
//   radially; the gun tilts + smoke animates).
// - "Luckily, the emus could not shoot back. Unluckily, they could run at fifty
//   kilometres an hour" -> the deadpan: soldiers stare at the fleeing emus, then one
//   emu sprints PAST the camera at "Unluckily" — BISA (stare = dazed expression;
//   the sprint-past is a 3D emu crossing the frame at speed).
// - "the flock splits and sprints in every direction — like a crowd leaving a stadium
//   through every exit at once" -> THE DIAGRAM (S6): the flock fans out through the
//   fence gaps in all directions while a line of soldiers marches in a straight line
//   beside them — BISA (flock scatter + straight soldier line, same frame, contrast
//   visible in 1 second).
// - "the soldiers went home, and the farmers built fences instead" -> the truck
//   DRIVES AWAY (+x, wheels turning) in golden light, then farmers HAMMER the fence
//   posts back upright ON SCREEN — BISA (truck translates; fence lean animates back
//   to 0 while farmers swing hammers).
// - "one stands on Australia's coat of arms... The emus won" -> the callback: the
//   HERO emu stands proud at the rebuilt fence in golden light, soldiers gone — BISA
//   (hero emu rig stands upright, head high, facing the camera).
//
// REAL-LIFE CHECK (would real people do this?):
// - Soldiers really marched in carrying rifles, really mounted the Lewis gun on the
//   truck, really slapped a jammed gun — all shown as they would do it.
// - Farmers really watched from the fence line, really rebuilt the fence with hammers
//   after the army left — shown hammering, not standing idle.
// - Emus really run at ~50 km/h with long strides, really scatter in all directions
//   when charged — the flock does exactly that, never a cartoon waddle.
//
// TABEL KONTINUITAS (every change happens ON SCREEN in the named setup):
// - Lewis gun: mounted on the truck bed (S1b, S3b) -> firing (S4a, muzzle smoke) ->
//   JAMMED at "jammed" (907f, S4b: gun tilts, soldier slaps it, smoke) -> jammed again
//   at "jammed again" (1061f, S4b) -> stowed flat in the bed as the army leaves in
//   S7a (the gun rides away on the departing truck).
// - wire fence: whole (f 0-60) -> SMASHED BY THE CHARGING FLOCK in the hook
//   (60-100f: centre posts lean over, rails sag, the flock crashes through) ->
//   broken through S6 (the setting shows the damage + rabbits hopping through the
//   gap at 436f) -> REBUILT at "built fences" (2149f, S7b: farmers hammer posts back
//   upright) -> whole again, hero emu standing before it (S8).
// - truck: parked at (4,0,-6) (S1b, S3, S4, S5) -> drives away +x in S7a (1903f on,
//   wheels turning) -> gone by S7b/S8.
// - emu flock: charging at the camera (S1) -> trampling the field (S2) -> facing the
//   soldiers (S3) -> SCATTERED in all directions (S4 on) -> fleeing far away (S5, S6)
//   -> tiny specks on the horizon (S7) -> only the hero emu remains at the fence (S8).
// - wheat: standing tall (S1, S2a) -> trampled flat in the emus' path (S2b on: a
//   trample patch of flattened gold blades appears where the flock ran) -> golden
//   hour field (S7, S8).
//
// CARRY LINES (per location: who is there, what they carry, why):
// - Field / fence line: farmers carry hammers (S7: to rebuild the fence) and nothing
//   else; soldiers carry rifles (S3-S5: they marched in with them) and the Lewis gun
//   (S3-S4: mounted on the truck; S7: carried away as the army leaves).
// - Truck: Meredith carries nothing but his pointing arm (he commands, his men carry
//   the guns); the Lewis gun lives on the truck bed until the army leaves with it.
export const FPS = 30;
export const TOTAL = 2496;
export const D0 = 0; // ground (m)
export const FIELD: V3 = [0, 0, -8]; // wheat field centre
export const FENCE_Z = -2; // wire fence line
export const TRUCK: V3 = [4, 0, -6]; // military truck, parked
export const FARM: V3 = [16, 0, -22]; // farmhouse
export const WINDMILL: V3 = [22, 0, -26]; // windmill
export const DAM: V3 = [-26, 0, -26]; // small dam
export const HERO_EMU: V3 = [0.5, 0, -6]; // hero emu at the rebuilt fence (S8)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- story beats (frames at 30 fps, from words.json) ----------------
export const LOST = 163;        // "lost." 5.42 s — hook punch word (flock already charging)
export const AFTER = 194;        // "After" 6.46 s — start of the setting
export const TRAMPLING = 404;    // "trampling" 13.48 s
export const FENCES = 436;       // "fences," 14.52 s — the fence smashes ON SCREEN
export const FARMERS_W = 498;    // "The farmers" 16.6 s — start of the action
export const MEREDITH = 605;     // "Meredith" 20.16 s
export const MARCHED = 746;      // "marched" 24.88 s — soldiers march FORWARD
export const VICTORY = 805;      // "victory." 26.84 s — end of the action
export const THEN = 833;         // "Then" 27.76 s — start of the snap
export const SCATTERED = 862;    // "scattered." 28.72 s — the flock splits ON SCREEN
export const JAMMED = 907;       // "jammed" 30.24 s — the gun jams ON SCREEN
export const JAMMED2 = 1061;     // "jammed" 35.36 s — the gun jams AGAIN
export const THIRTY = 1173;      // "30" 39.1 s — end of the snap
export const LUCKILY = 1217;     // "Luckily," 40.56 s — start of the deadpan
export const UNLUCKILY = 1284;   // "Unluckily," 42.8 s — the emu sprints past
export const TRUCKS = 1385;      // "trucks." 46.18 s — end of the deadpan
export const HERE = 1408;        // "Here" 46.94 s — start of the explanation
export const SPRINGS = 1504;     // "springs." 50.14 s
export const SPLITS = 1568;      // "splits" 52.26 s — the flock splits (diagram)
export const STADIUM = 1657;     // "stadium" 55.22 s
export const LINE = 1780;        // "line," 59.34 s — soldiers in a straight line
export const DIRECTIONS = 1875;  // "directions." 62.5 s — end of the explanation
export const IN6WEEKS = 1903;    // "In" (six weeks) 63.42 s — start of the consequence
export const BULLETS = 1975;     // "bullets" 65.82 s
export const TEN2 = 2045;        // "10" (bullets per bird) 68.18 s
export const FENCES2 = 2149;     // "fences" (built) 71.64 s — the fence is rebuilt ON SCREEN
export const ARMS = 2282;        // "arms." 76.06 s — end of the consequence
export const SO = 2303;          // "So" 76.76 s — start of the callback
export const TRUCKW = 2386;      // "truck." 79.54 s
export const WON = 2423;         // "won," 80.76 s
export const AGAIN = 2476;       // "again." 82.52 s — the last word

// ---------------- beat boundaries (frames) ----------------
// Hook 0-194 | Setting 194-498 | Action 498-833 | Snap 833-1217 |
// Deadpan 1217-1408 | Explanation 1408-1903 | Consequence 1903-2303 | Callback 2303-2496

// ---------------- animated world state (0..1, no pop-in anywhere) ----------------
/** the fence lean (0 = whole, 1 = smashed flat): the charging flock CRASHES THROUGH
 *  it in the hook (lead birds hit the fence ~f60, posts fall 60-100f), it stays broken
 *  through S6, farmers hammer it back upright at "built fences" (2149f). */
export const fenceLean = (f: number) =>
  smooth((f - 60) / 40) * (1 - smooth((f - FENCES2) / 120));
/** the truck drives away +x in S7a (1903f on): 0 = parked, 1 = gone (x +26 m). */
export const truckAway = (f: number) => smooth((f - IN6WEEKS) / 320);
/** the Lewis gun jam: 0 = firing straight, 1 = tilted + smoking. Two jams: 907f and
 *  1061f; the smoke lingers ~3 s after each jam, then clears. */
export const jamU = (f: number) => {
  const j1 = smooth((f - JAMMED) / 8) * (1 - smooth((f - (JAMMED + 110)) / 40));
  const j2 = smooth((f - JAMMED2) / 8) * (1 - smooth((f - (JAMMED2 + 110)) / 40));
  return Math.max(j1, j2);
};
/** the gun is lowered off the truck as the army leaves (S7a): 0 = mounted, 1 = carried */
export const gunLowered = (f: number) => smooth((f - (IN6WEEKS + 60)) / 120);
/** the trample patch: wheat flattened where the flock charged (appears as the flock
 *  charges through, f 30-150, and stays flat for the rest of the video). */
export const trampleU = (f: number) => smooth((f - 30) / 120);
/** rabbits hop through the fence gap (380-520f only, then they are gone into the field). */
export const rabbitU = (f: number) => smooth((f - 380) / 30) * (1 - smooth((f - 500) / 30));
/** the windmill blades turn slowly the whole video (one turn per ~12 s). */
export const windmillAngle = (f: number) => (f / 360) * Math.PI * 2;

// ---------------- the emu flock (24 birds, 3D, always moving FORWARD) ----------------
export const EMU_COUNT = 24;
/** per-bird lane / row / scatter direction (deterministic, from the bird index) */
const emuLane = (k: number) => ((k % 8) - 3.5) * 1.7;
const emuRow = (k: number) => Math.floor(k / 8);
const emuDir = (k: number): [number, number] => {
  const a = (k / EMU_COUNT) * Math.PI * 2 + 0.4;
  return [Math.sin(a), Math.cos(a)];
};
/** anchor positions per bird: charge-in (A1), milled in the field (A2), scattered (A3),
 *  fled far (A4). Blended with smootherstep so no bird ever pops. */
const emuAnchor = (k: number, which: number): [number, number] => {
  const lane = emuLane(k), row = emuRow(k);
  if (which === 0) return [lane, -14 - row * 2]; // start: in the field, charging in (close — the hook must be a close-up by f=60)
  if (which === 1) return [lane * 1.2, -3 - row * 1.6]; // charged up to the fence line (NOT through the camera — v1 stopped at z=+1.5, 2 m from the S1b camera, and the giant foreground bodies hid the soldiers)
  if (which === 2) return [lane * 1.4 + Math.sin(k * 2.1) * 1.5, -5 - row * 2.2]; // milled back into the field
  const [dx, dz] = emuDir(k);
  if (which === 3) { const [x2, z2] = emuAnchor(k, 2); return [x2 + dx * 15, z2 + dz * 15]; } // scattered
  const [x2, z2] = emuAnchor(k, 2);
  return [x2 + dx * 30, z2 + dz * 30]; // fled far (tiny specks on the horizon)
};
const lerp2 = (a: [number, number], b: [number, number], u: number): [number, number] =>
  [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
/** flock position + heading + run amount for bird k at frame f. Run amount 0 = standing /
 *  pecking, 1 = full sprint with long strides, body leaning forward. */
export const emuAt = (f: number, k: number): { x: number; z: number; yaw: number; run: number; phase: number } => {
  const a0 = emuAnchor(k, 0), a1 = emuAnchor(k, 1), a2 = emuAnchor(k, 2), a3 = emuAnchor(k, 3), a4 = emuAnchor(k, 4);
  let p: [number, number], run: number, yaw: number;
  const stagger = (k % 4) * 8;
  if (f < 194) {
    const u = smooth((f - stagger) / 75); // fast charge — the lead birds reach the fence line by f~75
    p = lerp2(a0, a1, u); run = 0.6 + 0.4 * u; yaw = 0; // charging straight at the camera (+z)
  } else if (f < 498) {
    const u = smooth((f - 194) / 260);
    p = lerp2(a1, a2, u); run = 0.55 - 0.25 * u; yaw = Math.PI * (1 - u); // turning back into the field, trampling
    p = [p[0] + Math.sin(f * 0.03 + k * 1.7) * 0.4, p[1]];
  } else if (f < 833) {
    p = a2; run = 0.3; yaw = Math.PI + Math.sin(k * 1.3) * 0.4; // milling, pecking, facing away
    p = [p[0] + Math.sin(f * 0.02 + k * 2.3) * 0.5, p[1] + Math.cos(f * 0.015 + k) * 0.3];
  } else if (f < 1217) {
    const u = smooth((f - SCATTERED) / 300);
    p = lerp2(a2, a3, u); run = 0.5 + 0.5 * u; // SCATTERING in every direction
    const [dx, dz] = emuDir(k);
    yaw = Math.atan2(dx, dz);
  } else if (f < 1903) {
    const u = smooth((f - 1217) / 400);
    p = lerp2(a3, a4, u); run = 1 - 0.6 * u; // fleeing far, slowing as they vanish
    const [dx, dz] = emuDir(k);
    yaw = Math.atan2(dx, dz);
    p = [p[0] + Math.sin(f * 0.06 + k * 1.9) * 0.9 * u, p[1]]; // zig-zag while fleeing
  } else {
    p = a4; run = 0.15; // tiny specks on the horizon, barely moving
    const [dx, dz] = emuDir(k);
    yaw = Math.atan2(dx, dz);
  }
  return { x: p[0], z: p[1], yaw, run, phase: f * 0.45 + k * 1.31 };
};
/** the "Unluckily" sprint-past: one extra emu sprints across the frame in S5b
 *  (1284-1408f), crossing x -8 -> +8 at z -4, faster than the truck. */
export const sprintEmuAt = (f: number): { x: number; z: number; yaw: number; run: number; phase: number } => {
  const u = smooth((f - UNLUCKILY) / 110);
  return { x: -9 + 18 * u, z: -4 + Math.sin(u * Math.PI * 2) * 1.2, yaw: Math.PI / 2, run: 1, phase: f * 0.9 };
};
/** soldiers march FORWARD (never treadmill): from z +8 to z -2 during the action. */
export const marchAt = (f: number, k: number): { x: number; z: number; moving: boolean } => {
  const x0 = -3 + k * 2.2;
  const u = smooth((f - (FARMERS_W + k * 18)) / 260);
  return { x: x0, z: 8 - 10 * u, moving: u > 0.01 && u < 0.995 };
};
/** the soldier line in the explanation (S6b): 4 soldiers marching in a straight line,
 *  +x across the field, slow and straight — the contrast to the zig-zag emus. */
export const lineAt = (f: number, k: number): { x: number; z: number; moving: boolean } => {
  const u = smooth((f - (HERE + k * 12)) / 420);
  return { x: -12 + 20 * u, z: -10 - k * 0.4, moving: u > 0.01 && u < 0.995 };
};
/** the departing soldiers walk to the truck and away in S7a (1903-2250f). */
export const leaveAt = (f: number, k: number): { x: number; z: number; moving: boolean } => {
  const x0 = -2 + k * 2.4;
  const u = smooth((f - (IN6WEEKS + 40 + k * 20)) / 260);
  return { x: x0 + 14 * u, z: -4 + 3 * u, moving: u > 0.01 && u < 0.995 };
};

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night";
export type Crowd = "hook" | "setting" | "action" | "snap" | "deadpan" | "explain" | "consequence" | "callback";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 194, light: "day", crowd: "hook", tau: (t) => t },        // hook: STOP SCROLL — emu flock charging at the camera + shocked soldier
  { id: 2, a: 194, b: 498, light: "day", crowd: "setting", tau: (t) => t },   // setting: wide wheat field, emus trampling, fence smashed, rabbits in
  { id: 3, a: 498, b: 833, light: "day", crowd: "action", tau: (t) => t },    // action: soldiers march FORWARD, Lewis gun mounted on the truck
  { id: 4, a: 833, b: 1217, light: "day", crowd: "snap", tau: (t) => t },     // snap: emus scatter in every direction, gun jams (twice)
  { id: 5, a: 1217, b: 1408, light: "day", crowd: "deadpan", tau: (t) => t }, // deadpan: luckily they can't shoot back — unluckily, they outrun the truck
  { id: 6, a: 1408, b: 1903, light: "day", crowd: "explain", tau: (t) => t }, // explanation: THE DIAGRAM — flock fans out vs soldiers in a straight line
  { id: 7, a: 1903, b: 2303, light: "golden", crowd: "consequence", tau: (t) => t }, // consequence: truck drives away, farmers rebuild the fence, golden hour
  { id: 8, a: 2303, b: TOTAL, light: "golden", crowd: "callback", tau: (t) => t }, // callback: hero emu stands proud at the rebuilt fence, golden hour
];
/** crossfades (frames) at place/time changes; longer (18 f) at the callback echo */
export const XFADE: Record<number, number> = { 2: 8, 3: 8, 4: 8, 5: 8, 6: 8, 7: 8, 8: 18 };
export const FLASH_AT = 194;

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
// S1 hook — STOP SCROLL. The emu flock is ALREADY charging at the camera from frame 0,
// a shocked soldier stands beside the truck at the frame edge. S1a: tight close-up on
// the lead emus + the soldier's shocked face. S1b (hard cut at f=90): medium —
// Meredith + two soldiers by the truck, the flock behind them. No swoop, no wide.
// Camera safety (Video 17 lesson): gum trees stand at the field edges, >= 5 m from
// every camera path (verified by check-clearance.py).
const S1a = (f: number) => dolly([0.5, 1.6, 4.2], [0, 1.3, -4], pushK(f, 0, 0.0008), { fov: 44 }); // hook close-up: lead emus BIG + soldier's shocked face at the edge
const S1b = (f: number) => dolly([10, 2.5, 5], [3, 1.3, -6], pushK(f, 90, 0.0012), { fov: 46 }); // medium: Meredith + soldiers by the truck, flock behind — camera EAST of the truck looking NW, so the farmhouse (16,-22) is NOT stacked behind the truck (v1 looked SE and the farmhouse filled the frame); camera pulled BACK to z=5 so the flock's right flank (x≈6, z≈-3) is ~9 m away, not 5 m (v2: giant foreground bodies hid the soldiers)
// S2 setting: the golden wheat field wide (emus trampling, fence, farmhouse, windmill),
// then the fence close-up — posts leaning over at "smashing fences"
const S2a = (f: number) => dolly([-15, 6.5, 7], [2, 1, -12], pushK(f, 194, 0.0012), { fov: 50 });
const S2b = (f: number) => dolly([-5.5, 1.9, 2.5], [0, 1.1, -3.5], pushK(f, 380, 0.0015), { fov: 46 });
// S3 action: soldiers march FORWARD across the field (side view, they really advance),
// then the truck close-up — the Lewis gun mounted on the bed
const S3a = (f: number) => dolly([6.5, 1.9, 3], [-1, 1.2, -1], pushK(f, 498, 0.0012), { fov: 46 }); // march: soldiers ~65% height, advancing +z->-z
const S3b = (f: number) => dolly([8, 1.8, -1.5], [4, 1.4, -6], pushK(f, 700, 0.0015), { fov: 44 }); // truck + Lewis gun close-up
// S4 snap: the scatter wide (emus fanning out in every direction), then the jammed gun
// close-up — the soldier slapping the gun, smoke rising
const S4a = (f: number) => dolly([-3.5, 4.5, 10], [1.5, 1, -7], pushK(f, 833, 0.0012), { fov: 50 }); // scatter wide (truck + soldiers fully in frame at the right)
const S4b = (f: number) => dolly([7.5, 1.8, -2], [4, 1.5, -6], pushK(f, 1000, 0.0015, 0.004, 30), { fov: 44 }); // jammed gun close-up
// S5 deadpan: soldiers stare at the fleeing emus, then the sprint-past — one emu
// crosses the frame at full speed at "Unluckily"
const S5a = (f: number) => dolly([3.5, 1.8, 1], [0, 1.2, -8], pushK(f, 1217, 0.0015), { fov: 46 }); // soldiers stare into the field
const S5b = (f: number) => dolly([-4.5, 1.7, 1.5], [1, 1.2, -5], pushK(f, 1284, 0.0018, 0.004, 30), { fov: 46 }); // the sprint-past
// S6 explanation — THE DIAGRAM: S6a wide — the flock fanning out through the fence
// gaps in all directions; S6b closer — the straight soldier line marching +x while
// emus zig-zag past them (the stadium analogy, visible in 1 second)
const S6a = (f: number) => dolly([0, 5.5, 11], [0, 1, -8], pushK(f, 1408, 0.0008), { fov: 50 }); // diagram wide
const S6b = (f: number) => dolly([5, 2, 3], [-2, 1.2, -8], pushK(f, 1650, 0.0012), { fov: 46 }); // soldier line vs zig-zag emus
// S7 consequence: golden hour — the truck drives away (+x, wheels turning), then the
// farmers hammering the fence posts back upright
const S7a = (f: number) => dolly([-11, 5, 6], [10, 1, -14], pushK(f, 1903, 0.0012), { fov: 50 }); // golden wide: truck leaving + farmhouse
const S7b = (f: number) => dolly([9, 1.9, 3.5], [13, 1.2, -2], pushK(f, 2100, 0.0015), { fov: 46 }); // farmers rebuilding the fence
// S8 callback — echo of the hook in golden light: the hero emu stands proud at the
// rebuilt fence, medium, then the close-up — head high, soldiers gone
const S8a = (f: number) => dolly([2.5, 1.8, -1], [0.5, 1.3, -6], pushK(f, 2303, 0.0012), { fov: 46 }); // callback medium (golden)
const S8b = (f: number) => dolly([3.4, 2.1, 1.8], [0.5, 1.3, -6], pushK(f, 2400, 0.0018, 0.004, 30), { fov: 44 }); // hero emu close-up (golden) — pulled back so the bird is ~35% of frame height and its feet clear the end card

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 90, cut: true, s: S1b }, // hard cut at 3 s: emu close-up -> truck medium (no swoop)
  ],
  2: [
    { f: 194, s: S2a },
    { f: 380, dur: 30, s: S2b },
  ],
  3: [
    { f: 498, s: S3a },
    { f: 700, dur: 28, s: S3b },
  ],
  4: [
    { f: 833, s: S4a },
    { f: 1000, dur: 28, s: S4b },
  ],
  5: [
    { f: 1217, s: S5a },
    { f: 1284, dur: 28, s: S5b },
  ],
  6: [
    { f: 1408, s: S6a },
    { f: 1650, dur: 30, s: S6b },
  ],
  7: [
    { f: 1903, s: S7a },
    { f: 2100, dur: 28, s: S7b },
  ],
  8: [
    { f: 2303, s: S8a },
    { f: 2400, cut: true, s: S8b }, // hard cut at 2400 (was a 28 f glide — the still at f2400 caught the camera mid-glide at S8a's framing, emu too big under the end card)
  ],
};

// impact kicks: the hook punch on "lost" (163f), the gun jam on "jammed" (907f), the
// ten-bullets punch on "10" (2045f). Flip sign every frame, decay over 7 f each.
const KICKS: [number, number][] = [
  [LOST / FPS, 0.4],
  [JAMMED / FPS, 0.5],
  [TEN2 / FPS, 0.4],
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
