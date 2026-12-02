// Timeline of the Alex Honnold short — "He Climbed a Wall Taller Than the Empire
// State Building — With No Rope at All." (Video 43, True Toon Tales).
// Vertical 9:16, 720x1280, 30 fps, 2385 frames (79.5 s voice, words.json:
// ~/cartoon-shorts-10/alex-honnold/voice/words.json, 281 words, Casper EN speed 150).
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
// WORLD LAYOUT (metres, y=0 valley floor, wall face at z=-28):
// - El Capitan: a granite wall x -35..35, y 0..55, face at z=-28 (2 m deep top
//   plateau at z -32..-28), built from a big box with a painted granite texture
//   plus real 3D relief: protruding ledges, dark crack grooves, rounded boulders
//   and knobs, pines growing from cracks.
// - Yosemite valley floor (z -26..+40): green meadow with thin-blade grass,
//   pine forest, boulders, a dirt path, 2-3 tents + a campfire, a river strip on
//   the east side (x 52..64), distant rounded mountains ringing the horizon.
// - Honnold climbs VERTICALLY at x=0, z=-27.2: base y=2 (S2) -> lower wall y=8-18
//   (S3a) -> Boulder Problem y=28 (S3b) -> crack y=35 (S4) -> near top y=48-55
//   (S5, he slaps the summit lip at TOP 1351f) -> summit y=55 standing (S7-S8).
//   S6b is an illustrative flashback (hands finding holds by memory, y~40-42),
//   like Petit's S6 flashback on the wire.
// - The piano cutaway sits in the meadow at (-14,0,8); the gold Oscar statuette
//   stands on a display rock at the summit (3,55,-29.5).
// Camera safety (Video 17 lesson): every tree trunk stands >= 5 m from every camera
// path — enforced at build time in world.ts (camClear) and verified by
// ~/workspace/cartoon-shorts-10/alex-honnold/check-clearance.py.
//
// RIG CHECK (every script action: BISA, or "Stage it as" — skill 3d-video-studio):
// - "climbed a wall" -> Honnold (2D card) flat against the wall, his y rising
//   between shots + arms reaching (climbAt: vertical translate + march pose) — BISA.
// - "chalk on his hands" -> Honnold dips a hand to the chalk bag at his waist +
//   a white chalk puff (world fx) — BISA.
// - "karate kick" (Boulder Problem) -> Honnold side-on, wide braced lunge, both
//   arms reaching up to a hold (push mode, wide split) — BISA.
// - "fingers found a crack" -> close-up of Honnold at the crack + the dark crack
//   groove in the wall relief behind his hand — BISA.
// - "cameras shaking / friends terrified" -> the valley crowd with telescopes
//   and cameras, shocked faces looking up — BISA.
// - "pianist plays from memory" -> cutaway: the pianist seated at the piano in
//   the meadow, keys visible (clean cutaway like the es-puter bucket) — BISA.
// - "reached the top / Oscar" -> Honnold standing on the summit, friends
//   cheering, the gold Oscar on a display rock — BISA.
// - "the last pitch almost running" -> Honnold climbs fast up the upper wall
//   (S5a, y 48 -> 55 in ~90 f) — BISA.
//
// TABEL KONTINUITAS (every change happens ON SCREEN in the named setup):
// - the granite wall: whole throughout (S1-S8), same face, same ledges.
// - Honnold: high on the wall in the hook (y=30) -> at the base chalking (S2,
//   y=2) -> climbing fast up the lower wall, tracked (S3a, y 2-28) -> Boulder
//   Problem (S3b, y=28) -> crack (S4, y=35) -> last pitch almost running,
//   tracked to the summit lip (S5a, y 35-55) -> hands by memory, flashback
//   (S6b, y~40) -> standing on the summit (S7-S8, y=55).
// - chalk bag: at his waist throughout the climb (a 3D pouch following him).
// - the valley crowd: on the valley floor watching up (S2a, S5b) -> cheering on
//   the summit (S7).
// - telescopes / cameras: with the crowd in the valley (S5b) -> at the summit (S7).
// - sky: morning blue (S1-S7) -> golden hour (S8).
export const FPS = 30;
export const TOTAL = 2385;
export const D0 = 0; // valley floor (m)
export const WALL_X0 = -35; // El Capitan: left edge
export const WALL_X1 = 35; // El Capitan: right edge
export const WALL_TOP = 55; // El Capitan: summit height (represents ~900 m)
export const WALL_FACE = -28; // the climbing face (z)
export const WALL_BACK = -32; // back of the wall slab (4 m deep summit plateau)
export const HONNOLD_X = 0; // Honnold climbs straight up the centre of the face
export const HONNOLD_Z = -27.2; // 0.8 m in front of the wall face
export const HONNOLD_BASE: V3 = [0, 2, HONNOLD_Z]; // Honnold at the base, on the boulder ledge
export const HONNOLD_BOULDER: V3 = [0, 28, HONNOLD_Z]; // the Boulder Problem
export const HONNOLD_CRACK: V3 = [0, 35, HONNOLD_Z]; // the coin-wide crack
export const HONNOLD_TOP: V3 = [0, WALL_TOP, -29]; // Honnold standing on the summit
export const PIANO: V3 = [-14, 0, 8]; // the piano cutaway in the meadow
export const PIANIST_POS: V3 = [-14, 0, 10.8]; // the pianist seated at the piano
export const OSCAR_POS: V3 = [3, WALL_TOP, -29.5]; // the gold Oscar on a display rock
export const CAMPFIRE: V3 = [12, 0, 14]; // the valley campfire
export const RIVER_X0 = 52; // the river strip (east side)
export const RIVER_X1 = 64;
export const ENDCARD_START = 2235; // last 5 s: Subscribe + Like + Share (visual only)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- story beats (frames at 30 fps, from words.json) ----------------
export const CLIMBED = 8;        // "climbed" 0.28 s — hook punch word
export const ALL = 94;           // "all." 3.12 s — end of the hook line
export const BECAUSE = 201;      // "because" 6.70 s — the motive lands before 10 s
export const EL = 388;           // "El" 12.92 s — start of the setting
export const PLANNED = 526;      // "planned" 17.54 s — Honnold at the base, chalking
export const STARTED = 636;      // "started" 21.20 s — start of the action
export const CHALK = 673;        // "chalk" 22.44 s — chalk puff at his hands
export const BOULDER = 770;      // "Boulder" 25.66 s — the Boulder Problem
export const PENCIL = 903;       // "pencil," 30.10 s — handholds no wider than a pencil
export const SIXTY = 932;        // "sixty" 31.06 s
export const HALFWAY = 986;      // "Halfway" 32.86 s — start of the snap
export const COIN = 1054;        // "coin." 35.14 s — the crack no wider than a coin
export const LUCKILY = 1258;     // "Luckily," 41.94 s — start of the deadpan
export const TOP = 1351;         // "top" 45.04 s — he reached the top (hands slap the summit lip)
export const MINUTES = 1388;     // "minutes." 46.28 s
export const UNLUCKILY = 1418;   // "Unluckily," 47.28 s — the cameras were shaking
export const CAMERAS = 1445;     // "cameras" 48.18 s
export const SO = 1541;          // "So" 51.38 s — start of the explanation
export const PIANIST = 1654;     // "pianist" 55.14 s — the piano cutaway
export const FEAR = 1843;        // "Fear" 61.44 s
export const BORING = 1940;      // "boring." 64.66 s — end of the explanation
export const FREE = 1997;        // "Free" 66.56 s — start of the consequence
export const ACADEMY = 2039;     // "Academy" 67.96 s — the Oscar word
export const SO2 = 2128;         // "So" 70.94 s — start of the callback
export const REMEMBER = 2188;    // "remember" 72.94 s
export const FEARLESS = 2273;    // "fearless." 75.78 s — the smiling close-up
export const SAY = 2361;         // "say." 78.70 s — the last word

// ---------------- beat boundaries (frames) ----------------
// Hook 0-388 | Setting 388-632 | Action 632-986 | Snap 986-1258 |
// Deadpan 1258-1541 | Explanation 1541-1965 | Consequence 1965-2128 |
// Callback 2128-2385

// ---------------- animated world state (0..1, no pop-in anywhere) ----------------
/** no white flash in this video: no lightning, no explosion — flashAt stays 0 */
export const FLASHES: number[] = [];
export const flashAt = (_f: number): number => 0;
/** Honnold's climb: his soles' height (y) over the video. He arrives at each
 *  shot's height BY its opening cut (a hard cut hides the repositioning, like
 *  Petit's wire positions across cuts); inside a tracking shot (S3a, S5a, S6b)
 *  he rises smoothly with the camera following him — never climbs in place.
 *  S6b is a flashback (y drops back to ~40, hidden by the cut to the piano). */
const CLIMB_KEYS: [number, number][] = [
  [0, 30], [387, 30], [388, 2], [632, 2], [770, 28], [985, 28],
  [986, 35], [1258, 35], [1351, WALL_TOP], [1541, WALL_TOP], [1654, 40],
  [1965, WALL_TOP], [TOTAL, WALL_TOP],
];
export const honnoldAt = (f: number): { x: number; y: number; z: number; moving: boolean } => {
  let y = CLIMB_KEYS[0][1];
  let moving = false;
  for (let i = 1; i < CLIMB_KEYS.length; i++) {
    const [f0, y0] = CLIMB_KEYS[i - 1], [f1, y1] = CLIMB_KEYS[i];
    if (f >= f0 && f <= f1) {
      const u = smooth((f - f0) / Math.max(1, f1 - f0));
      y = y0 + (y1 - y0) * u;
      moving = Math.abs(y1 - y0) > 0.5 && u > 0.02 && u < 0.98;
      break;
    }
    y = y1;
  }
  // as he tops out (y 48 -> 55) he steps BACK off the climb line onto the
  // summit plateau (z -27.2 -> -29), so on top he stands on rock, not over air
  const z = y > 48 ? HONNOLD_Z - 1.8 * smooth((y - 48) / 7) : HONNOLD_Z;
  return { x: HONNOLD_X, y, z, moving };
};
/** Honnold's pose: "march" (limbs moving) while he climbs, "stand" at rest;
 *  the Boulder Problem is a wide side-on reach ("kick"). */
export const honnoldPose = (f: number): "stand" | "march" | "kick" => {
  if (f >= BOULDER && f < HALFWAY) return "kick";
  return honnoldAt(f).moving ? "march" : "stand";
};
/** chalk puffs at his hands: chalking at the start of the climb (673f), before
 *  the pencil holds (903f) and at the coin crack (1054f). Each window fades in
 *  over 5 f and out over 25 f — never a pop. */
const CHALK_WINS: [number, number][] = [[CHALK, 760], [PENCIL, 960], [COIN, 1120]];
export const chalkAt = (f: number): { pos: V3; alpha: number } => {
  for (const [a, b] of CHALK_WINS) {
    if (f >= a && f < b) {
      const h = honnoldAt(f);
      const ain = smooth((f - a) / 5), aout = 1 - smooth((f - (b - 25)) / 25);
      return { pos: [h.x + 0.35, h.y + 1.35, h.z + 0.35], alpha: ain * aout };
    }
  }
  const h = honnoldAt(f);
  return { pos: [h.x + 0.35, h.y + 1.35, h.z + 0.35], alpha: 0 };
};

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night" | "silver";
export type Crowd = "hook" | "setting" | "action" | "snap" | "deadpan" | "explain" | "consequence" | "callback";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 388, light: "day", crowd: "hook", tau: (t) => t },        // hook: STOP SCROLL — Honnold ON the giant wall
  { id: 2, a: 388, b: 632, light: "day", crowd: "setting", tau: (t) => t },   // setting: the valley wide, then Honnold at the base chalking
  { id: 3, a: 632, b: 986, light: "day", crowd: "action", tau: (t) => t },    // action: the climb — lower wall, then the Boulder Problem
  { id: 4, a: 986, b: 1258, light: "day", crowd: "snap", tau: (t) => t },     // snap: the coin-wide crack + the dizzying drop
  { id: 5, a: 1258, b: 1541, light: "day", crowd: "deadpan", tau: (t) => t }, // deadpan: he reached the top — unluckily, the cameras shook
  { id: 6, a: 1541, b: 1965, light: "day", crowd: "explain", tau: (t) => t }, // explanation: the pianist cutaway + hands by memory
  { id: 7, a: 1965, b: 2128, light: "day", crowd: "consequence", tau: (t) => t }, // consequence: the summit + the Oscar
  { id: 8, a: 2128, b: TOTAL, light: "golden", crowd: "callback", tau: (t) => t }, // callback: golden summit wide + smiling close-up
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
// S1 hook — STOP SCROLL. S1a: low angle UP the giant granite wall, Honnold a
// tiny figure high on it, from frame 0. S1b (hard cut at f=60): Honnold close-up
// clinging to the rock, chalked hands, determined face, BIG (~62% frame height).
// No establishing shot.
const S1a = (f: number) => dolly([0, 3, 14], [0, 30, -28], pushK(f, 0, 0.0008), { fov: 50 }); // the giant wall + tiny Honnold
const S1b = (f: number) => dolly([1.0, 31.2, -23.0], [0, 31.1, -27.2], pushK(f, 60, 0.0015), { fov: 44 }); // Honnold clinging, BIG
// S2 setting: the valley wide (wall + forest + crowd + tents + river), then
// Honnold at the base chalking his hands (S2b glides in at PLANNED 526f)
const S2a = (f: number) => dolly([-18, 7, 28], [0, 14, -28], pushK(f, 388, 0.0012), { fov: 52 });
const S2b = (f: number) => dolly([1.8, 3.4, -22.5], [0, 3.0, -27.2], pushK(f, 526, 0.0015), { fov: 44 });
// S3 action — the climb, tracking UP. S3a: the lower wall, the camera TRACKS
// Honnold as he rises y 8 -> 18. S3b (hard cut at BOULDER 770f): the Boulder
// Problem — the karate-kick pose, close.
const S3a = (f: number) => { const h = honnoldAt(f); return dolly([2.2, h.y + 1.2, -20.5], [0, h.y + 1.4, h.z], pushK(f, 632, 0.0012), { fov: 44 }); };
const S3b = (f: number) => dolly([1.6, 29.2, -22.0], [0, 29.0, -27.2], pushK(f, 770, 0.0015), { fov: 44 });
// S4 snap — the crack. S4a: close-up at the coin-wide crack. S4b (hard cut at
// f=1120): the dizzying drop — Honnold small on the wall, the valley floor far below.
const S4a = (f: number) => dolly([1.2, 36.2, -22.5], [0, 36.0, -27.2], pushK(f, 986, 0.0018, 0.004, 30), { fov: 44 });
const S4b = (f: number) => dolly([0, 24, 30], [0, 17, -28], pushK(f, 1120, 0.001), { fov: 52 }); // pulled far back + wide: Honnold in the upper third AND the wall base + meadow below (a close camera cannot fit both — 60° of vertical span)
// S5 deadpan: S5a tracks Honnold up the last stretch to the summit (y 48 -> 55,
// hands slap the lip at TOP 1351f). S5b (hard cut at UNLUCKILY 1418f): the valley
// floor — the photographers' cameras and the terrified friends looking up.
const S5a = (f: number) => { const h = honnoldAt(f); return dolly([2.0, h.y + 1.0, -20.5], [0, h.y + 1.2, h.z], pushK(f, 1258, 0.0012), { fov: 44 }); };
const S5b = (f: number) => dolly([3, 2.2, 4], [0, 1.6, -8], pushK(f, 1418, 0.0012), { fov: 46 });
// S6 explanation: S6a (hard cut at SO 1541f) — THE CUTAWAY: the pianist at the
// piano in the meadow, keys clean and readable. S6b (hard cut at PIANIST 1654f):
// Honnold's hands finding holds by memory (flashback, mid-wall).
const S6a = (f: number) => dolly([-10, 2.0, 11.5], [-14, 1.0, 8], pushK(f, 1541, 0.0015), { fov: 44 });
const S6b = (f: number) => { const h = honnoldAt(f); return dolly([1.6, h.y + 1.2, -21.5], [0, h.y + 1.0, h.z], pushK(f, 1654, 0.0012), { fov: 44 }); };
// S7 consequence — the summit: Honnold standing on top, friends cheering (S7a),
// then the gold Oscar on its display rock, Honnold smiling behind it (S7b,
// hard cut at ACADEMY 2039f).
const S7a = (f: number) => dolly([4, 57.5, -19.5], [0, 56.2, -28.5], pushK(f, 1965, 0.0012), { fov: 52 }); // pulled back + wide: Honnold AND the three friends AND the Oscar all in frame (the old 48° shot cropped the crowd out)
const S7b = (f: number) => dolly([4.5, 56.3, -24.5], [1.8, 55.9, -29.5], pushK(f, 2039, 0.0015), { fov: 44 }); // looks at the Oscar (x 1.8) with Honnold smiling behind it
// S8 callback — golden-hour summit wide echoing the hook (S8a), then Honnold's
// smiling close-up at FEARLESS 2273f (S8b glides in). S8b is pulled back +
// shifted right with the look nudged left (f 2300 fix): the friend at x=-2 was
// sliced by the left frame edge; now he is whole, the friend at x=0.9 stays
// whole, and the third friend at x=2.2 stays fully out of frame.
const S8a = (f: number) => dolly([0, 50, 8], [0, 53, -28], pushK(f, 2128, 0.001), { fov: 52 });
const S8b = (f: number) => dolly([2.0, 56.4, -18.5], [-0.4, 56.3, -28], pushK(f, 2273, 0.0018, 0.004, 30), { fov: 44 });

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 60, cut: true, s: S1b }, // hard cut at 2 s: the giant wall -> Honnold's determined face (no swoop)
  ],
  2: [
    { f: 388, s: S2a },
    { f: 526, dur: 30, s: S2b },
  ],
  3: [
    { f: 632, s: S3a },
    { f: 770, cut: true, s: S3b },
  ],
  4: [
    { f: 986, s: S4a },
    { f: 1120, cut: true, s: S4b },
  ],
  5: [
    { f: 1258, s: S5a },
    { f: 1418, cut: true, s: S5b },
  ],
  6: [
    { f: 1541, s: S6a },
    { f: 1654, cut: true, s: S6b },
  ],
  7: [
    { f: 1965, s: S7a },
    { f: 2039, cut: true, s: S7b },
  ],
  8: [
    { f: 2128, s: S8a },
    { f: 2273, dur: 28, s: S8b },
  ],
};

// impact kick: one only — both hands slap the summit lip at TOP (1351f).
// Flip sign every frame, decay over 7 f.
const KICKS: [number, number][] = [
  [TOP / FPS, 0.35],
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
