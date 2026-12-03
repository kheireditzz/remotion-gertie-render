// Timeline of the Nando Parrado short — "They Crashed in the Andes. He Walked
// Out to Save Them." (Video 45, True Toon Tales).
// Vertical 9:16, 720x1280, 30 fps, 2498 frames (83.256 s voice, words.json:
// ~/cartoon-shorts-10/parrado/voice/words.json, 306 words, Casper EN (CTA re-record, calibrated speed)).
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
// HARUS BENER-BENER MIRIP ASLI (Kondo, 3 Des 2026): the Fairchild FH-227D (white
// fuselage + blue cheatline, two turboprops, high tail), the Andes (huge layered
// snow peaks + blue glacier), the snow (white field, blue shadows, footprints),
// the orange rescue helicopter — all recognisable in 1 second.
//
// WORLD LAYOUT (metres, y=0 snowfield, wreck at z=-18):
// - Snow valley: x -90..90, z -60..+70. The fuselage wreck at (0,0,-18), yaw ~0.5,
//   nose-down, half-buried in a snow mound.
// - Andes peaks: giant snow mountains ringing the horizon (150-400 m), plus two
//   near peaks — west (-55,0,-70, h 70) and east (60,0,-65, h 65) — and the climb
//   ridge at (-28,0,-42) with a pass at y 22.
// - Green valley: east, x 55..120, z 20..70 — grass, river strip x 68..78,
//   trees, Catalán on the far bank (82,0,45), walkers on the near bank (66,0,45).
// - Helicopter: orange rescue helicopter, lands near the wreck (12,0,-6).
// Camera safety (Video 17 lesson): every tree trunk / peak stands >= 5 m from
// every camera path — enforced at build time in world.ts (camClear) and verified
// by ~/workspace/cartoon-shorts-10/parrado/check-clearance.py.
//
// RIG CHECK (every script action: BISA, or "Stage it as" — skill 3d-video-studio):
// - "walked ten days through the Andes" -> Parrado + Canessa (2D cards) walk
//   FORWARD across the snow (translate + march pose, footprints behind) — BISA.
// - "plane clipped a ridge / wings off / slid down a glacier" -> the 3D FH-227D
//   flies, hits the ridge (impact kick + snow burst), wings tumble away, the
//   fuselage slides down the slope to the wreck site — BISA (world anim).
// - "search planes flew over, wreck invisible" -> small plane flies over the
//   white wreck in the snow, survivors waving — BISA.
// - "radio: search called off" -> survivors huddled at the wreck, one holding
//   a small radio, shocked faces — BISA.
// - "avalanche buried the wreck" -> a snow wave grows over the wreck, then
//   survivors dig out — BISA (world anim: snow wave).
// - "ate the flesh of the dead" -> NOT shown explicitly: starving survivors sit
//   in a sad huddle around the wreck, heads bowed — the narration carries it.
// - "sewed a sleeping bag from plane insulation" -> Parrado + Canessa hold the
//   sleeping-bag roll in front of the wreck — BISA (prop).
// - "climb over the mountain" -> the two men climb the snow ridge, camera
//   tracking up — BISA (climbAt: translate up + march).
// - "followed a river down into a green valley" -> two men walk along the green
//   river bank — BISA.
// - "Catalán threw bread across the river" -> Catalán on the far bank throws
//   bread (fx arc) across the river — BISA.
// - "helicopters lifted all sixteen off" -> orange helicopter hovers/lands at
//   the wreck, survivors board, it lifts off into golden hour — BISA.
//
// TABEL KONTINUITAS (every change happens ON SCREEN in the named setup):
// - the FH-227D: whole in the sky (S2a) -> hits the ridge, wings off, fuselage
//   slides (S2b) -> the white wreck in the snow (S3-S5, S7c, S8) -> buried by
//   the avalanche, dug out again (S4).
// - Parrado: walking the snow valley (S1) -> at the wreck (S3-S5) -> setting
//   off west with the sleeping-bag roll (S5b) -> climbing the ridge (S6a) ->
//   descending toward the green valley (S6b) -> at the river with Catalán (S7)
//   -> at the wreck, smiling, boarding the helicopter (S8).
// - Canessa: beside Parrado from S5b onward (same path, +0.9 m offset).
// - Vizintín: the third man setting off (S5b, S6a) -> turns back at 1729f
//   (S6b, hidden by the cut) -> back at the wreck (S7c, S8 crowd).
// - the sleeping-bag roll: sewn at the wreck (S5) -> carried up the ridge (S6).
// - the search plane: flies over once (S3b), never again.
// - the helicopter: flies in (S7c) -> lifts off with the survivors (S8).
// - sky: cold blue day (S1-S7) -> golden hour (S8).
export const FPS = 30;
export const TOTAL = 2498;
export const D0 = 0; // snowfield (m)
export const WRECK: V3 = [0, 0, -18]; // the fuselage wreck, centre
export const WRECK_YAW = 0.5;
export const WEST_PEAK: V3 = [-55, 0, -70]; // near west peak, h 70
export const EAST_PEAK: V3 = [60, 0, -65]; // near east peak, h 65
export const RIDGE: V3 = [-28, 0, -42]; // the climb ridge, pass at y 22
export const PASS_Y = 22;
export const VALLEY: V3 = [75, 0, 45]; // green valley centre
export const RIVER_X0 = 68; // the river strip (east side)
export const RIVER_X1 = 78;
export const CATALAN: V3 = [82, 0, 45]; // Sergio Catalán, far bank
export const WALKERS_BANK: V3 = [66, 0, 45]; // Parrado + Canessa, near bank
export const HELI_PAD: V3 = [12, 0, -6]; // helicopter landing spot near the wreck
export const ENDCARD_START = 2348; // last 5 s: Subscribe + Like + Share (visual only)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- story beats (frames at 30 fps, from words.json) ----------------
export const WALKED = 4;         // "walked" 0.12 s — hook punch word
export const CRASHED = 98;      // "crashed." 3.28 s — end of the hook line
export const PARRADO = 147;      // "Parrado." 4.90 s
export const OCTOBER = 179;      // "October" 5.98 s
export const FLIGHT = 292;       // "Flight" 9.72 s — start of the setting
export const RIDGE_W = 440;      // "ridge," 14.66 s — the plane clips the ridge (IMPACT)
export const WINGS = 465;        // "wings" 15.50 s — both wings torn off
export const GLACIER = 495;      // "glacier." 16.50 s — the slide down
export const TWELVE = 578;       // "Twelve" 19.28 s — start of the action
export const RADIO = 899;        // "radio" 29.96 s — the radio close-up
export const CALLED = 931;      // "called" 31.04 s — the search was called off
export const SEVENTY = 958;     // "Seventy-two" 31.94 s — start of the snap
export const AVALANCHE = 1000;   // "avalanche" 33.32 s — the snow wave hits
export const EIGHT = 1042;       // "eight" 34.74 s — eight more killed (dig-out starts)
export const LUCKILY = 1182;     // "Luckily," 39.40 s — start of the deadpan
export const UNLUCKILY = 1274;   // "Unluckily," 42.46 s — the only way out was up
export const SO = 1405;          // "So" 46.82 s — start of the explanation
export const STEP = 1538;        // "step" 51.28 s — one step at a time
export const SEWED = 1604;       // "sewed" 53.46 s — the sleeping bag (cut to descent)
export const DECEMBER = 1671;    // "December" 55.70 s
export const VIZINTIN = 1729;    // "Vizintín" 57.64 s — he turns back (cut)
export const TEN = 1802;         // "Ten" 60.08 s — start of the consequence
export const RIVER_W = 1840;     // "river" 61.32 s — following the river down
export const CATALAN_W = 1927;   // "Catalán." 64.22 s — meeting the herdsman
export const BREAD = 1965;       // "bread" 65.50 s — bread thrown across the river
export const HELICOPTERS = 2083; // "helicopters" 69.42 s — the rescue arrives
export const HOPELESS = 2204;    // "hopeless," 73.46 s — start of the callback
export const REMEMBER = 2226;    // "remember" 74.20 s — Parrado's smiling close-up
export const RESCUED = 2296;     // "rescued." 76.52 s
export const HIM = 2386;         // "him." 79.52 s — the last word

// ---------------- beat boundaries (frames) ----------------
// Hook 0-292 | Setting 292-579 | Action 579-958 | Snap 958-1182 |
// Deadpan 1182-1404 | Explanation 1404-1803 | Consequence 1803-2204 |
// Callback 2204-2498

// ---------------- animated world state (0..1, no pop-in anywhere) ----------------
/** no white flash in this video: no lightning, no explosion — flashAt stays 0 */
export const FLASHES: number[] = [];
export const flashAt = (_f: number): number => 0;

/** Parrado's path: [frame, x, y, z]. Jumps happen in 1 frame AT a hard cut
 *  (1802->1803 ridge->river bank, 2203->2204 river->wreck); inside a tracking
 *  shot he walks/climbs smoothly — never walks in place. */
const PARRADO_KEYS: [number, number, number, number][] = [
  [0, -22, 0, 14], [292, -14, 0, 14], [579, -2, 0, -12], [958, -2, 0, -12],
  [1182, 0, 0, -14], [1274, 0, 0, -14], [1404, -8, 2, -24], [1603, -28, 22, -42],
  [1802, 12, 3, -2], [1803, 66, 0, 45], [1926, 66, 0, 45], [2203, 66, 0, 45],
  [2204, 2, 0, -10], [TOTAL, 2, 0, -10],
];
const pathAt = (keys: [number, number, number, number][], f: number): { x: number; y: number; z: number; moving: boolean } => {
  let x = keys[0][1], y = keys[0][2], z = keys[0][3], moving = false;
  for (let i = 1; i < keys.length; i++) {
    const [f0, x0, y0, z0] = keys[i - 1], [f1, x1, y1, z1] = keys[i];
    if (f >= f0 && f <= f1) {
      const u = smooth((f - f0) / Math.max(1, f1 - f0));
      x = x0 + (x1 - x0) * u; y = y0 + (y1 - y0) * u; z = z0 + (z1 - z0) * u;
      moving = Math.hypot(x1 - x0, y1 - y0, z1 - z0) > 0.5 && u > 0.02 && u < 0.98;
      break;
    }
    x = x1; y = y1; z = z1;
  }
  return { x, y, z, moving };
};
export const parradoAt = (f: number) => pathAt(PARRADO_KEYS, f);
/** Canessa walks beside Parrado (0.9 m to his left, 0.7 m behind) */
export const canessaAt = (f: number) => {
  const p = parradoAt(f);
  return { x: p.x - 0.9, y: p.y, z: p.z + 0.7, moving: p.moving };
};
/** Vizintín walks on Parrado's other side — only until he turns back (1729f) */
export const vizintinAt = (f: number) => {
  const p = parradoAt(f);
  return { x: p.x + 0.9, y: p.y, z: p.z + 0.7, moving: p.moving };
};
export const parradoPose = (f: number): "stand" | "march" => parradoAt(f).moving ? "march" : "stand";

/** the FH-227D in flight (S2a): from the west sky toward the ridge, until the
 *  impact at RIDGE_W (440f). After that the fuselage slides (see fuselageAt). */
export const planeFly = (f: number): { x: number; y: number; z: number; yaw: number; pitch: number; roll: number; visible: boolean } => {
  if (f < 292 || f >= RIDGE_W) return { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, roll: 0, visible: false };
  const u = smooth((f - 292) / (RIDGE_W - 292));
  return {
    x: -70 + 46 * u, y: 42 - 12 * u, z: -55 + 7 * u,
    yaw: 0.9, pitch: -0.06, roll: 0.05, visible: true,
  };
};
/** the fuselage after the impact: slides down the glacier from the ridge to the
 *  wreck site (440-572f), then rests at the wreck. The wings are separate
 *  (see wingAt) and tumble away. */
export const fuselageAt = (f: number): { x: number; y: number; z: number; yaw: number; pitch: number; roll: number; visible: boolean } => {
  if (f < RIDGE_W) return { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, roll: 0, visible: false };
  const u = smooth((f - RIDGE_W) / 132); // 440 -> 572
  return {
    x: -24 + 24 * u, y: 30 - 29.4 * u, z: -48 + 30 * u,
    yaw: 0.5 + 0.3 * (1 - u), pitch: -0.25 * (1 - u) + 0.04, roll: 0.35 * (1 - u),
    visible: true,
  };
};
/** the two wings, torn off at the impact: they tumble and fall to the snow
 *  (440-512f), then lie half-buried beside the slide path. */
export const wingAt = (f: number, side: -1 | 1): { x: number; y: number; z: number; yaw: number; pitch: number; roll: number; visible: boolean } => {
  if (f < RIDGE_W) return { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, roll: 0, visible: false };
  const u = smooth((f - RIDGE_W) / 72); // 440 -> 512
  return {
    x: -24 + side * (4 + 10 * u), y: 30 - 29 * u, z: -48 + side * 3 * u + 8 * u,
    yaw: side * 1.2 * u, pitch: 0.4 * u, roll: side * 2.2 * u, visible: true,
  };
};
/** the search plane flyover (S3b): one pass over the wreck, 791-940f */
export const searchPlaneAt = (f: number): { x: number; y: number; z: number; visible: boolean } => {
  if (f < 791 || f > 940) return { x: 0, y: 0, z: 0, visible: false };
  const u = (f - 791) / 160;
  return { x: -90 + 180 * u, y: 45, z: -35, visible: true };
};
/** the avalanche (S4a): a snow wave grows over the wreck from the north
 *  (958-1042f), then settles; the dig-out (1042-1182f) shrinks it back a little
 *  as the survivors dig the wreck out. Returns 0..1 coverage. */
export const avalancheAt = (f: number): number => {
  if (f < SEVENTY) return 0;
  if (f < EIGHT) return smooth((f - SEVENTY) / (EIGHT - SEVENTY));
  if (f < LUCKILY) return 1 - 0.35 * smooth((f - EIGHT) / (LUCKILY - EIGHT));
  return 0.65;
};
/** snow burst at the ridge impact (440-492f) and at the avalanche (1000-1057f):
 *  0..1 intensity, fades in over 4 f, out over 25 f. */
export const burstAt = (f: number): { pos: V3; alpha: number } => {
  const wins: [number, number, V3][] = [
    [RIDGE_W, RIDGE_W + 52, [-24, 28, -48]],
    [AVALANCHE, AVALANCHE + 57, [0, 2, -18]],
  ];
  for (const [a, b, pos] of wins) {
    if (f >= a && f < b) {
      const ain = smooth((f - a) / 4), aout = 1 - smooth((f - (b - 25)) / 25);
      return { pos, alpha: ain * aout };
    }
  }
  return { pos: [0, 0, -18], alpha: 0 };
};
/** the rescue helicopter: flies in from the east (2083-2176f), hovers over the
 *  wreck (2176-2204f), sits on the snow (2204-2274f), then lifts off into the
 *  golden sky and flies away east (2274-2498f). Rotor spins whenever visible. */
export const heliAt = (f: number): { x: number; y: number; z: number; yaw: number; visible: boolean; rotor: number } => {
  if (f < HELICOPTERS) return { x: 0, y: 0, z: 0, yaw: 0, visible: false, rotor: 0 };
  if (f < 2176) {
    const u = smooth((f - HELICOPTERS) / 87);
    return { x: 120 - 108 * u, y: 60 - 54 * u, z: -80 + 74 * u, yaw: -0.6, visible: true, rotor: f * 0.9 };
  }
  if (f < 2274) return { x: 12, y: 0.6, z: -6, yaw: -0.6, visible: true, rotor: f * 0.9 };
  const u = smooth((f - 2274) / 138);
  return { x: 12 + 60 * u, y: 0.6 + 45 * u, z: -6 + 30 * u, yaw: -0.6, visible: true, rotor: f * 0.9 };
};
/** Catalán's horse: stands by the river (84,0,47) until the bread is thrown,
 *  then Catalán mounts and rides off east for help (1998-2083f, hidden by the
 *  cut to the helicopter at 2083f). */
export const horseAt = (f: number): { x: number; y: number; z: number; mounted: boolean } => {
  if (f < BREAD + 33) return { x: 84, y: 0, z: 47, mounted: false };
  const u = smooth((f - (BREAD + 33)) / 93);
  return { x: 84 + 28 * u, y: 0, z: 47 + 8 * u, mounted: true };
};
/** the bread Catalán throws across the river (1965-1993f): an arc from his hand
 *  to the walkers. 0..1 progress, -1 when not flying. */
export const breadAt = (f: number): { x: number; y: number; z: number; visible: boolean } => {
  if (f < BREAD || f > BREAD + 28) return { x: 0, y: 0, z: 0, visible: false };
  const u = (f - BREAD) / 28;
  return { x: 82 - 16 * u, y: 1.2 + Math.sin(u * Math.PI) * 2.2, z: 45, visible: true };
};

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night" | "silver";
export type Crowd = "hook" | "setting" | "action" | "snap" | "deadpan" | "explain" | "consequence" | "callback";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 292, light: "day", crowd: "hook", tau: (t) => t },        // hook: STOP SCROLL — two tiny walkers in the vast white Andes, then Parrado's face BIG
  { id: 2, a: 292, b: 579, light: "day", crowd: "setting", tau: (t) => t },   // setting: the plane over the Andes -> the ridge impact -> the slide down the glacier
  { id: 3, a: 579, b: 958, light: "day", crowd: "action", tau: (t) => t },   // action: the wreck + the huddle -> the search plane flies over -> the radio
  { id: 4, a: 958, b: 1182, light: "day", crowd: "snap", tau: (t) => t },    // snap: the avalanche buries the wreck -> the survivors dig out
  { id: 5, a: 1182, b: 1404, light: "day", crowd: "deadpan", tau: (t) => t }, // deadpan: Parrado points up the mountain -> the three men set off west
  { id: 6, a: 1404, b: 1803, light: "day", crowd: "explain", tau: (t) => t }, // explanation: the climb up the ridge -> the descent, Vizintín turns back
  { id: 7, a: 1803, b: 2204, light: "day", crowd: "consequence", tau: (t) => t }, // consequence: the river + green valley -> Catalán + the bread -> the helicopter flies in
  { id: 8, a: 2204, b: TOTAL, light: "golden", crowd: "callback", tau: (t) => t }, // callback: golden lift-off + Parrado's smiling close-up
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
// S1 hook — STOP SCROLL. S1a: low wide — two tiny walkers in the vast white
// valley, giant snow peaks behind, from frame 0. S1b (hard cut at f=49): Parrado
// close-up walking toward the camera, determined face, BIG (~62% frame height),
// tracking him as he walks east. S1c (hard cut at OCTOBER 179f): the two walkers
// side by side, medium shot, snow peaks behind.
const S1a = (f: number) => dolly([-17, 2.5, 26], [-21, 1.2, 14], pushK(f, 0, 0.0008), { fov: 52 }); // the vast white Andes + two tiny walkers
// QA FIX (4 Des 2026, still f25): was [-14,2.5,26]->[-18,1.5,12] — the walkers
// (x≈-21.5) sat ~17° off-axis vs ~15° half-fov, so S1a opened on an EMPTY
// snowscape (footprints only, no people) for the first 1.6 s. Re-aimed at the
// walkers so the hook opens ON them.
const S1b = (f: number) => { const p = parradoAt(f); return dolly([p.x + 1.2, 1.9, p.z - 4.2], [p.x, 1.4, p.z], pushK(f, 49, 0.0015), { fov: 44 }); }; // Parrado walking toward camera, BIG
const S1c = (f: number) => { const p = parradoAt(f); return dolly([p.x + 2.2, 2.0, p.z - 5.5], [p.x - 0.4, 1.3, p.z], pushK(f, 179, 0.0012), { fov: 46 }); }; // the two walkers, medium
// S2 setting: S2a — the FH-227D flying over the Andes, camera tracking the plane.
// S2b (hard cut at f=421): the ridge + the slope wide — the impact, the wings
// shearing off, the fuselage sliding down the glacier to the wreck site.
const S2a = (f: number) => { const pl = planeFly(f); return dolly([pl.x, pl.y + 3, pl.z + 30], [pl.x, pl.y, pl.z], pushK(f, 292, 0.001), { fov: 48 }); }; // REF-RAIL FIX (3 Des 2026, standar rel kereta #4): was [pl.x-18, pl.y-6, pl.z+22] — behind-below the plane, so the plane flew AWAY from the camera and read tail-on / tiny. Now a SIDE-ON tracking shot (camera south of the flight path, plane crossing left-to-right against the peaks, ~30 m away, 5.8 m plane ~40% of frame width)
const S2b = (f: number) => { const t = f < RIDGE_W ? planeFly(f) : fuselageAt(f); return dolly([t.x, t.y + 5, t.z + 26], [t.x, t.y + 1, t.z], pushK(f, 421, 0.001), { fov: 50 }); }; // QA FIX 5 (3 Des 2026): the static wide [26,18,6]->[-12,14,-33] STILL stared into the ridge peak's lobes (f440/f572 = white blobs, fuselage 22° off-axis, out of frame). Now a TRACKING shot following the plane into the ridge (f421-440) then the fuselage sliding down the glacier (f440-572) — plane and fuselage meet exactly at (-24,30,-48) at RIDGE_W 440f, so the handover inside the shot is seamless; camera stays east of the peak, descending y 37 -> 6.6 above the glacier. REF-RAIL FIX (3 Des 2026, standar rel kereta #4): that tracking shot sat AHEAD of the plane's path (camera +10 x), so the plane flew head-on toward it and read as a tiny grey pill in impact.jpg. Now side-on (camera due south of the path, z+26): the plane crosses the frame against the ridge and the impact + slide read as a disaster wide
// S3 action: S3a — the wreck wide, survivors huddled around the fuselage.
// S3b (hard cut at f=791): the search plane passes overhead (camera looks up),
// then the radio close-up at RADIO 899f (hard cut).
const S3a = (f: number) => dolly([7, 3.2, 0], [0, 1.4, -18], pushK(f, 579, 0.0012), { fov: 50 });
const S3b = (f: number) => dolly([0, 1.6, -6], [0, 30, -32], pushK(f, 791, 0.001), { fov: 50 }); // looking up at the search plane
const S3c = (f: number) => dolly([-1.5, 1.9, -8.5], [-2.6, 1.2, -12.5], pushK(f, 899, 0.0018, 0.004, 30), { fov: 44 }); // the radio in a survivor's hands
// S4 snap: S4a — the avalanche: the snow wave rolling down onto the wreck.
// S4b (hard cut at EIGHT 1042f): the dig-out — survivors digging at the wreck.
const S4a = (f: number) => dolly([9, 4.5, 4], [0, 1.5, -18], pushK(f, 958, 0.001), { fov: 50 });
const S4b = (f: number) => dolly([3.5, 2.2, -9], [-1, 1.0, -16], pushK(f, 1042, 0.0015), { fov: 44 });
// S5 deadpan: S5a — Parrado standing at the wreck, arm raised toward the
// mountain (Luckily). S5b (hard cut at UNLUCKILY 1274f): the three men setting
// off west up the slope, camera tracking from the side.
const S5a = (f: number) => dolly([3.2, 2.0, -8.5], [0, 1.4, -14], pushK(f, 1182, 0.0015), { fov: 44 });
const S5b = (f: number) => { const p = parradoAt(f); return dolly([p.x + 3.5, p.y + 2.2, p.z + 5.5], [p.x, p.y + 1.3, p.z], pushK(f, 1274, 0.0012), { fov: 46 }); };
// S6 explanation: S6a — the climb: camera TRACKS the two men up the snow ridge.
// S6b (hard cut at SEWED 1604f): the descent toward the green valley, wide;
// then the goodbye at VIZINTIN 1729f (hard cut): Vizintín turns back.
const S6a = (f: number) => { const p = parradoAt(f); return dolly([p.x + 3.6, p.y - 1.6, p.z + 3.2], [p.x, p.y + 1.2, p.z], pushK(f, 1404, 0.0012), { fov: 44 }); };
const S6a2 = (f: number) => dolly([4, 12, 4], [-23, 17, -37], pushK(f, 1503, 0.001), { fov: 50 }); // the upper climb, wide: the ridge + the pass
// QA FIX 3 (4 Des 2026, video render run 47187776710): the climb path
// (-8,2,-24)->(-28,22,-42) runs straight into the ridge peak's lobe field
// (PASS_Y 22). The first camera [p.x+3, p.y+1.8, p.z+6] sat SOUTH of the path,
// inside a lobe: climbers visible f1404-1503, then blank white/grey snow for
// ~3.3 s (f1503-1603; luma >0.93 at f1522-1529 + f1585-1586). Two on-path
// tries ((5,0,4.5) and (3.6,-1.6,3.2)) fixed f1525 but NOT f1585 — near the
// top the pass narrows to the path itself and any close camera sits inside a
// lobe (f1585 still blank in stills). So S6a now runs only f1404-1503 (where
// the tracking is proven good) and HARD-CUTS at f1503 to S6a2, a wide of the
// upper climb + the pass: the climbers read as small coloured figures + the
// red roll on the white ridge, and the shot shows the SCALE of the climb.
// S6b (f1603) continues the same wide language for the descent.
const S6b = (f: number) => dolly([24, 12, 14], [-12, 8, -32], pushK(f, 1603, 0.001), { fov: 52 }); // the ridge + the green valley far below
const S6c = (f: number) => { const p = parradoAt(f); return dolly([p.x + 2.6, p.y + 1.9, p.z + 5.0], [p.x, p.y + 1.2, p.z], pushK(f, 1730, 0.0015), { fov: 44 }); }; // Vizintín turns back
// S7 consequence: S7a — the green valley: the two men walk along the river.
// S7b (hard cut at CATALAN_W 1927f): Catalán across the river, both banks in
// frame, the bread arc. S7c (hard cut at HELICOPTERS 2083f): the orange
// helicopter flying in over the wreck site.
const S7a = (f: number) => { const p = parradoAt(f); return dolly([p.x - 4.5, 2.6, p.z + 7.5], [p.x, 1.2, p.z], pushK(f, 1803, 0.0012), { fov: 46 }); };
const S7b = (f: number) => dolly([74, 5, 9], [74, 1.0, 45], pushK(f, 1926, 0.0006), { fov: 60 }); // QA FIX 5 (3 Des 2026): was [70,2.6,36]->[76,1.4,45] fov 48 — only ~10 m from the midpoint, both groups 24-58° off-axis, camera stared at empty river. QA FIX 6: the first reframe ([74,5,13] fov 56) got all three in frame but at the extreme edges — and the pushK creep (0.0012) would pull Parrado OUT of frame by the end of the shot (f2083). Now 36 m back + fov 60 (~23 m visible width) + slow creep (0.0006): Parrado + Canessa (x 66, west bank) AND Catalán + horse (x 82-84, east bank) stay inside with margin for the whole shot, and the bread arc (f1965-1993) crosses mid-frame
const S7c = (f: number) => dolly([-45, 16, 22], [6, 10, -12], pushK(f, 2082, 0.001), { fov: 50 }); // the helicopter coming in
// QA FIX 2 (4 Des 2026, stills f2083/f2145/f2185): the old camera [22,5,4]
// looked north-west, so the heli's approach (from the north-east, high) stayed
// outside the frustum until ~f2160 — the word "helicopters" (f2083) played over
// 2.6 s of empty wreck shot. Iterations: [36,13,18] hid the fly-in entirely;
// [-24,8,20] showed the heli from f2083 but the ridge's flank hid the wreck;
// [-45,18,22] look [12,12,-6] showed the fly-in but the wreck sat at the left
// edge (15 m west of the pad = ~13 deg at 65 m). FINAL: look target moved to
// (6,10,-12), midway between wreck (0,0,-18) and pad (12,0.6,-6) — both ~8 deg
// off-center, heli in frame (upper area) from f2083, descending onto the pad
// in full view (~65 m away, the 17 m heli fits).
// S8 callback — golden hour: S8a — the helicopter lifting off, survivors waving.
// S8b (glide in at REMEMBER 2226f): Parrado's smiling close-up at the wreck.
const S8a = (f: number) => dolly([36, 12, 22], [8, 3, -8], pushK(f, 2204, 0.001), { fov: 52 });
// QA FIX (4 Des 2026, still f2220): was [20,5.5,8] — the sitting helicopter's
// tail boom was sliced by the frame edge for the whole sit phase. Pulled back
// to ~38 m so the whole heli + wreck + survivors fit; S8b close-up still
// carries the emotion.
const S8b = (f: number) => dolly([4.2, 2.0, -4.5], [2, 1.5, -10], pushK(f, 2226, 0.0018, 0.004, 30), { fov: 44 });

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 49, cut: true, s: S1b }, // hard cut at 2 s: the vast Andes -> Parrado's determined face (no swoop)
    { f: 179, cut: true, s: S1c }, // hard cut at "October": the two walkers, medium
  ],
  2: [
    { f: 292, s: S2a },
    { f: 421, cut: true, s: S2b },
  ],
  3: [
    { f: 579, s: S3a },
    { f: 791, cut: true, s: S3b },
    { f: 899, cut: true, s: S3c },
  ],
  4: [
    { f: 958, s: S4a },
    { f: 1042, cut: true, s: S4b },
  ],
  5: [
    { f: 1182, s: S5a },
    { f: 1274, cut: true, s: S5b },
  ],
  6: [
    { f: 1404, s: S6a },
    { f: 1503, cut: true, s: S6a2 }, // QA FIX 3 (4 Des 2026): hard cut — the tracking camera goes blank inside a lobe past f1503; the wide takes over for the upper climb
    { f: 1603, cut: true, s: S6b },
    { f: 1730, cut: true, s: S6c },
  ],
  7: [
    { f: 1803, s: S7a },
    { f: 1926, cut: true, s: S7b },
    { f: 2082, cut: true, s: S7c },
  ],
  8: [
    { f: 2204, s: S8a },
    { f: 2226, dur: 28, s: S8b },
  ],
};

// impact kicks: the ridge impact (RIDGE_W, 440f) and the avalanche hit
// (AVALANCHE, 1000f). Flip sign every frame, decay over 7 f.
const KICKS: [number, number][] = [
  [RIDGE_W / FPS, 0.5],
  [AVALANCHE / FPS, 0.35],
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
