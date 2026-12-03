// Timeline of the Simo Häyhä short — "The Farmer Who Became the Deadliest
// Sniper in History." (Video 63, True Toon Tales).
// Vertical 9:16, 720x1280, 30 fps, 1924 frames (64.1 s voice, words.json:
// ~/cartoon-shorts-10/simo-hayha/voice/words.json, 270 words, Twenty EN speed 155).
// Shots timed to the voice words; camera grammar from the bridge short: continuous
// slow push-ins (creeping holds), smootherstep glides 24-32 f, big reframes are cuts,
// impacts are 7-frame kicks that flip sign every frame, no hand-held float, no
// whip-pans. Every visual reaction lands 0-3 frames before its word.
//
// KUALITAS REFERENSI — VIDEO ES PUTER (Kondo, 2 Des 2026): round smooth shapes
// (sphere pine canopies with snow caps, big round character heads + full round
// bodies), characters BIG in frame (medium/close-up dominant, 60-70% frame
// height), warm soft light, harmonious palette, cameras wide -> medium ->
// close-up -> cutaway -> high angle -> golden hour. No sharp boxes, no facets.
//
// STANDAR VISUAL — VIDEO REFERENSI REL KERETA (Kondo, 3 Des 2026): texture per
// benda (snow = drifts + footprints + sparkle, pine bark, log cabin timber),
// ONE clear light source, strong perspective (the ski-track vanishing point,
// the frozen river leading the eye), dramatic camera (low angle from the snow,
// tracking along the trail, extreme close-up of Simo's eyes + rifle), full
// interiors (farmhouse + hospital tent built, not backdrops), effects as
// language (muzzle flash + snow burst, artillery snow columns, breath vapour).
//
// WORLD LAYOUT (metres, y=0 snow ground, Simo's snowbank at z=-6):
// - Snow field x -70..70, z -40..+50, white with drifts, footprints and ski tracks.
// - Finnish pine forest: MANY round-canopy pines with white snow caps, west
//   forest (x -70..-25), east forest (x 24..32), south edge (z 26..48), far ring.
// - Farmhouse (Finnish log cabin, brown timber, snow roof) at (-16, 0, 14),
//   two more cabins at (-26, 0, 22) and (-6, 0, 24) — a small village.
// - Frozen Kollaa river strip on the east side (x 34..44, z -26..40), ice blue.
// - Hospital tent (white canvas) at (-20, 0, -16).
// - Deer clearing (the explanation cutaway) at (-14, 0, -20).
// - Soviet approach path at x=10, z +28 -> -2 (their column marches down it).
// - Distant rounded white hills ringing the horizon.
// - Simo is ALONE at his snowbank for most of the video (he IS alone — that is
//   the story); crowds appear as the Soviet column, the farmhouse comrades and
//   the hospital scene. Every other scene has 3+ people (Kondo 1 Des 2026).
// Camera safety (Video 17 lesson): every tree trunk stands >= 5 m from every
// camera path — enforced at build time in world.ts (camClear) and verified by
// ~/workspace/cartoon-shorts-10/simo-hayha/check-clearance.py.
//
// RIG CHECK (every script action: BISA, or "Stage it as" — skill 3d-video-studio):
// - "killed 505 men with a rifle, no scope" -> Simo prone aiming (side-on,
//   rifle at order) + muzzle flash fx + a Soviet soldier falling (fall mode) — BISA.
// - "dressed all in white, walked into the snow alone" -> Simo marching along
//   the ski track, advancing (never treadmill) — BISA.
// - "buried himself in a snowbank, packed the snow, snow in his mouth" -> Simo
//   behind the snowbank mound (3D prop), packing with both hands (push mode),
//   then a snow lump at his mouth — BISA (staged as hands to face + white lump).
// - "one shot, and the soldier fell" -> muzzle flash + the soldier's fall mode — BISA.
// - "counter-snipers, then artillery" -> snow-burst columns (fx) around the
//   snowbank, Simo ducking (dazed) — BISA.
// - "a bullet tore half his face away, his men carried him off" -> Simo fall
//   mode + two comrades marching beside a stretcher (3D prop) — BISA.
// - "woke up ... the war ended" -> hospital tent, Simo sitting up in bed
//   (sit mode), bandaged (white cap + dazed expr) — BISA.
// - "a hunter outwaits a deer" -> CUTAWAY: hunter hidden behind snowbank +
//   a 3D deer grazing in the clearing (head bobbing) — BISA.
// - "invisible — no scope, no breath, no sound" -> extreme close-up: only
//   Simo's eyes + rifle barrel above the snowbank — BISA.
// - "went home, hunted moose, lived to ninety-six" -> OLD Simo (grey hair,
//   white parka) walking the golden forest trail with his rifle — BISA.
// - "Subscribe, like, and share" -> end card (visual, last 5 s) + CTA voice — BISA.
//
// TABEL KONTINUITAS (every change happens ON SCREEN in the named setup):
// - Simo: at the snowbank aiming in the hook (S1) -> at the farmhouse grabbing
//   his rifle (S2) -> walking the trail (S3a) -> packing the snowbank (S3b) ->
//   prone firing (S3c) -> firing again + ducking artillery (S4) -> shot, carried
//   off (S4c) -> in the hospital bed (S5) -> hunter in the cutaway (S6a) ->
//   invisible in the snow (S6b) -> standing with comrades, honorary rifle (S7)
//   -> OLD Simo on the golden trail (S8).
// - the rifle: at Simo's shoulder throughout (outfit rifle flag); the honorary
//   rifle is the same rifle, presented by the officer in S7 (no second rifle).
// - the snowbank: at (0,0,-6) throughout S1/S3/S4/S6b/S7 (same mound, same place).
// - Soviet soldiers: marching down the x=10 path (S2) -> falling one by one in
//   the distance (S3c/S4a) -> gone by S5 (the war ended).
// - sky: pale winter silver (S1-S7) -> golden hour (S8).
export const FPS = 30;
export const TOTAL = 1924;
export const D0 = 0; // snow ground (m)
export const BANK: V3 = [0, 0, -6]; // Simo's snowbank
export const FARMHOUSE: V3 = [-16, 0, 14]; // the Finnish log cabin
export const HOSPITAL: V3 = [-20, 0, -16]; // the field hospital tent
export const DEER_CLEAR: V3 = [-14, 0, -20]; // the explanation cutaway clearing
export const RIVER_X0 = 34; // the frozen Kollaa river strip (east side)
export const RIVER_X1 = 44;
export const SOVIET_X = 10; // the Soviet approach path
export const ENDCARD_START = 1774; // last 5 s: Subscribe + Like + Share (visual only)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- story beats (frames at 30 fps, from words.json) ----------------
export const KILLED = 5;         // "killed" 0.18 s — hook punch word
export const ALL = 66;           // "all." 2.20 s — end of the hook line
export const SIMO = 97;          // "Simo" 3.22 s
export const WHITE = 176;        // "White" 5.86 s — the White Death
export const BECAUSE = 185;      // "because" 6.16 s — the motive lands before 10 s
export const NOVEMBER = 230;     // "November" 7.68 s — start of the setting
export const GRABBED = 446;      // "grabbed" 14.88 s — start of the action
export const BURIED = 548;       // "buried" 18.26 s — the snowbank
export const WAITED = 697;       // "waited" 23.24 s
export const SHOT = 766;         // "shot" 25.52 s — the first shot lands
export const CHRISTMAS = 815;    // "Christmas" 27.18 s — start of the snap
export const TWENTYFIVE = 881;   // "25." 29.36 s — twenty-five in one day
export const ARTILLERY = 953;    // "artillery" 31.78 s
export const MARCH = 1037;       // "March" 34.56 s — he is shot
export const DEAD = 1162;        // "dead." 38.74 s — end of the snap
export const LUCKILY = 1184;     // "Luckily," 39.46 s — start of the deadpan
export const UNLUCKILY = 1276;   // "Unluckily," 42.52 s — the jaw
export const JAW = 1300;         // "jaw" 43.32 s
export const HOW = 1379;         // "how" 45.96 s — start of the explanation
export const INVISIBLE = 1493;   // "invisible." 49.77 s
export const KILLS = 1638;       // "kills" 54.61 s — start of the consequence
export const WHITED = 1736;      // "White" 57.85 s — the Russians never caught him
export const SUBSCRIBE = 1838;   // "Subscribe," 61.27 s — the CTA voice
export const DAY = 1907;         // "day." 63.41 s — the last word

// ---------------- beat boundaries (frames) ----------------
// Hook 0-230 | Setting 230-446 | Action 446-815 | Snap 815-1184 |
// Deadpan 1184-1379 | Explanation 1379-1638 | Consequence 1638-1774 |
// Callback 1774-1924

// ---------------- animated world state (0..1, no pop-in anywhere) ----------------
export const FLASHES: number[] = [];
export const flashAt = (_f: number): number => 0;
/** Simo's position over the video. He arrives at each shot's place BY its
 *  opening cut (a hard cut hides the repositioning); inside a tracking shot
 *  (S3a) he walks FORWARD along the trail (never in place). */
export type SimoPos = { x: number; y: number; z: number; moving: boolean };
const SIMO_KEYS: [number, number, number, number][] = [
  // [frame, x, y, z] — y stays 0 (snow ground); the snowbank is a 3D mound he hides behind.
  // Position is CONSTANT inside every shot; jumps happen only at a hard cut or a
  // shot-boundary dissolve (S2b cut f330, S6b cut f1493, dissolves at 1184/1379/1774).
  [0, 0, 0, -6], [229, 0, 0, -6], [230, 0, 0, -6], [329, 0, 0, -6],
  [330, -16, 0, 19], [446, -16, 0, 19],
  [548, 0, 0, -6], [1183, 0, 0, -6],
  [1184, -20, 0, -16], [1378, -20, 0, -16],
  [1379, -14, 0, -20], [1492, -14, 0, -20],
  [1493, 0, 0, -6], [1773, 0, 0, -6],
  [1774, 6, 0, 8], [TOTAL, 6, 0, 8],
];
export const simoAt = (f: number): SimoPos => {
  let x = SIMO_KEYS[0][1], z = SIMO_KEYS[0][3];
  let moving = false;
  for (let i = 1; i < SIMO_KEYS.length; i++) {
    const [f0, x0, , z0] = SIMO_KEYS[i - 1], [f1, x1, , z1] = SIMO_KEYS[i];
    if (f >= f0 && f <= f1) {
      const u = smooth((f - f0) / Math.max(1, f1 - f0));
      x = x0 + (x1 - x0) * u; z = z0 + (z1 - z0) * u;
      moving = (Math.abs(x1 - x0) + Math.abs(z1 - z0)) > 0.5 && u > 0.02 && u < 0.98;
      break;
    }
    x = x1; z = z1;
  }
  return { x, y: 0, z, moving };
};
/** Simo walks the trail S3a (f 446-548): from the farmhouse front (-16,19) to the
 *  snowbank (0,-6), advancing ~0.22 m/frame — the walk cycle moves him. */
export const simoWalk = (f: number): SimoPos => {
  if (f < 446 || f > 548) return simoAt(f);
  const u = smooth((f - 446) / 102);
  return { x: -16 + 16 * u, y: 0, z: 19 - 25 * u, moving: u > 0.02 && u < 0.98 };
};
/** muzzle flash windows [start, end]: the hook shot (f 60-78) and the first
 *  aimed shot (f 766-784). Each fades in over 2 f and out over 10 f. */
const FLASH_WINS: [number, number][] = [[60, 78], [766, 784]];
export const muzzleAt = (f: number): { pos: V3; alpha: number } => {
  for (const [a, b] of FLASH_WINS) {
    if (f >= a && f < b) {
      const s = simoAt(f);
      const ain = smooth((f - a) / 2), aout = 1 - smooth((f - (b - 10)) / 10);
      return { pos: [s.x + 0.5, 1.1, s.z - 0.9], alpha: ain * aout };
    }
  }
  const s = simoAt(f);
  return { pos: [s.x + 0.5, 1.1, s.z - 0.9], alpha: 0 };
};
/** artillery snow bursts (S4b, f 953-1037): 3 columns of snow erupting around
 *  the snowbank, staggered, each rising then settling — never a pop. */
const BURST_SPOTS: [number, number, number][] = [[-4, 0, -10], [5, 0, -12], [2, 0, -2]];
export const burstAt = (f: number, i: number): { pos: V3; alpha: number; scale: number } => {
  const [x, , z] = BURST_SPOTS[i];
  const a = 953 + i * 22, b = a + 46;
  if (f < a || f >= b) return { pos: [x, 0, z], alpha: 0, scale: 0.5 };
  const u = (f - a) / (b - a);
  // low wide cloud (with the Basic-white flat puff in world.ts): render 2's
  // tall Lambert eggs (scale 1.0-4.0) read as grey balloons, not snow
  return { pos: [x, 0, z], alpha: Math.sin(u * Math.PI) * 0.9, scale: 0.8 + u * 1.6 };
};

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night" | "silver";
export type Crowd = "hook" | "setting" | "action" | "snap" | "deadpan" | "explain" | "consequence" | "callback";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 230, light: "silver", crowd: "hook", tau: (t) => t },        // hook: STOP SCROLL — Simo's eyes + rifle in the snow
  { id: 2, a: 230, b: 446, light: "silver", crowd: "setting", tau: (t) => t },   // setting: the winter forest wide, then the farmhouse
  { id: 3, a: 446, b: 815, light: "silver", crowd: "action", tau: (t) => t },    // action: walk the trail, pack the snowbank, fire
  { id: 4, a: 815, b: 1184, light: "silver", crowd: "snap", tau: (t) => t },     // snap: 25 in a day, artillery, he is shot
  { id: 5, a: 1184, b: 1379, light: "silver", crowd: "deadpan", tau: (t) => t }, // deadpan: he wakes — unluckily, his jaw
  { id: 6, a: 1379, b: 1638, light: "silver", crowd: "explain", tau: (t) => t }, // explanation: hunter + deer cutaway, then invisible
  { id: 7, a: 1638, b: 1774, light: "silver", crowd: "consequence", tau: (t) => t }, // consequence: the honorary rifle
  { id: 8, a: 1774, b: TOTAL, light: "golden", crowd: "callback", tau: (t) => t }, // callback: old Simo, golden forest trail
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
// S1 hook — STOP SCROLL. S1a: extreme close-up — Simo prone in the snow, white
// hood, stern eyes, rifle barrel, from frame 0. S1b (hard cut at f=60): Simo
// fires (muzzle flash + kick). S1c (hard cut at f=120): the RESULT — the Soviet
// soldier lying fallen in the snow, close-up. Cause -> effect across two cuts.
// No establishing shot.
const S1a = (f: number) => dolly([1.4, 1.5, -1.2], [0, 0.9, -6], pushK(f, 0, 0.0012), { fov: 44 });
const S1b = (f: number) => dolly([2.6, 2.2, 0.5], [0, 1.0, -6], pushK(f, 60, 0.0015), { fov: 46 }); // look AT Simo (0,1,-6): render 1 aimed at (2,1,-6) and Simo + the flash fell out of frame
const S1c = (f: number) => dolly([11.6, 2.0, 2.0], [10, 1.0, -2], pushK(f, 120, 0.0015), { fov: 44 });
// S2 setting: the winter forest wide (snow + pines + farmhouse + river, S2a),
// then the farmhouse — Simo grabs his rifle, comrades beside him (S2b glides in at f=330).
const S2a = (f: number) => dolly([-24, 8, 34], [-6, 2, -6], pushK(f, 230, 0.001), { fov: 52 });
const S2b = (f: number) => dolly([-11.5, 2.8, 24.5], [-15.7, 1.4, 19.2], pushK(f, 330, 0.0015), { fov: 44 }); // Simo + mates IN FRONT of the cabin (z 19+): render 2 had them INSIDE it (Simo at (-16,14) = the cabin's centre) and the camera pressed against the wall
// S3 action — S3a: TRACKING Simo walking the ski trail from the farmhouse to
// the snowbank (he ADVANCES, never in place). S3b (hard cut at BURIED 548f):
// Simo packing the snowbank, snow in his mouth. S3c (hard cut at WAITED 697f):
// Simo prone aiming; he fires at SHOT 766f. S3d (hard cut at SHOT 766f): the
// RESULT — the Soviet soldier lying fallen, close-up.
const S3a = (f: number) => { const s = simoWalk(f); return dolly([s.x + 2.4, 2.0, s.z + 4.5], [s.x, 1.2, s.z], pushK(f, 446, 0.0012), { fov: 44 }); };
const S3b = (f: number) => dolly([1.8, 1.8, -1.0], [0, 1.0, -6], pushK(f, 548, 0.0015), { fov: 44 });
const S3c = (f: number) => dolly([2.2, 1.6, -0.5], [0, 0.9, -6], pushK(f, 697, 0.0012), { fov: 44 });
const S3d = (f: number) => dolly([10.6, 2.0, 1.0], [9, 1.0, -3], pushK(f, 766, 0.0015), { fov: 44 });
// S4 snap — S4a: Simo at the snowbank, distant Soviets falling one by one
// (staggered at f 830/860/881). S4b (hard cut at ARTILLERY 953f): artillery —
// snow columns erupting around the snowbank, Simo ducking. S4c (hard cut at
// MARCH 1037f): Simo is shot — he falls, comrades rush in and carry him off.
const S4a = (f: number) => dolly([3.5, 3.5, 6.0], [1.0, 1.0, -9], pushK(f, 815, 0.001), { fov: 52 }); // pulled back + wide: Simo foreground-left AND the three falling soldiers downrange in the same frame (the narrow 46° shot cropped them out)
const S4b = (f: number) => dolly([-3.5, 3.0, 2.0], [0, 1.0, -6], pushK(f, 953, 0.001), { fov: 50 });
const S4c = (f: number) => dolly([2.0, 2.0, -0.5], [0, 0.8, -6], pushK(f, 1037, 0.0015), { fov: 44 });
// S5 deadpan — the hospital tent. S5a (hard cut at LUCKILY 1184f): Simo sitting
// up in bed, dazed, bandaged, a comrade beside him. S5b (hard cut at UNLUCKILY
// 1276f): closer — Simo touches his bandaged jaw, comrades somber.
const S5a = (f: number) => dolly([-16.5, 2.4, -11.0], [-20, 1.2, -16], pushK(f, 1184, 0.0015), { fov: 44 });
const S5b = (f: number) => dolly([-18.2, 2.0, -12.5], [-20, 1.3, -16], pushK(f, 1276, 0.0018), { fov: 42 });
// S6 explanation — S6a (hard cut at HOW 1379f): THE CUTAWAY — the hunter
// hidden behind a snowbank, a deer grazing in the clearing, clean and readable.
// S6b (hard cut at INVISIBLE 1493f): Simo invisible — only his eyes + rifle
// barrel above the snowbank, extreme close-up.
const S6a = (f: number) => dolly([-10.5, 2.2, -14.5], [-14, 1.0, -20], pushK(f, 1379, 0.0015), { fov: 44 });
const S6b = (f: number) => dolly([0.9, 1.3, -2.2], [0, 0.85, -6], pushK(f, 1493, 0.0018, 0.004, 30), { fov: 40 });
// S7 consequence — the honorary rifle: Simo standing at the snowbank, the
// officer presenting his rifle, comrades cheering (S7a); then Simo looking at
// the camera, proud (S7b, hard cut at WHITED 1736f).
const S7a = (f: number) => dolly([3.5, 2.6, 1.0], [0, 1.4, -6], pushK(f, 1638, 0.0012), { fov: 46 });
const S7b = (f: number) => dolly([1.6, 2.0, -1.5], [0, 1.5, -6], pushK(f, 1736, 0.0018), { fov: 42 });
// S8 callback — golden-hour forest trail: OLD Simo walking with his rifle
// (S8a wide), then his smiling close-up at SUBSCRIBE 1838f (S8b glides in).
const S8a = (f: number) => dolly([2.0, 3.0, 14.0], [6, 1.4, 8], pushK(f, 1774, 0.001), { fov: 50 });
const S8b = (f: number) => dolly([7.6, 2.2, 11.5], [6, 1.5, 8], pushK(f, 1838, 0.0018, 0.004, 30), { fov: 42 });

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 60, cut: true, s: S1b }, // hard cut at 2 s: eyes + rifle -> the shot
    { f: 120, cut: true, s: S1c }, // hard cut: the fallen soldier (the result)
  ],
  2: [
    { f: 230, s: S2a },
    { f: 330, cut: true, s: S2b }, // hard cut: the wide -> the farmhouse (Simo jumps to the cabin, hidden by the cut)
  ],
  3: [
    { f: 446, s: S3a },
    { f: 548, cut: true, s: S3b },
    { f: 697, cut: true, s: S3c },
    { f: 766, cut: true, s: S3d }, // hard cut at the shot: the fallen soldier
  ],
  4: [
    { f: 815, s: S4a },
    { f: 953, cut: true, s: S4b },
    { f: 1037, cut: true, s: S4c },
  ],
  5: [
    { f: 1184, s: S5a },
    { f: 1276, cut: true, s: S5b },
  ],
  6: [
    { f: 1379, s: S6a },
    { f: 1493, cut: true, s: S6b },
  ],
  7: [
    { f: 1638, s: S7a },
    { f: 1736, cut: true, s: S7b },
  ],
  8: [
    { f: 1774, s: S8a },
    { f: 1838, dur: 28, s: S8b },
  ],
};

// impact kicks: the rifle shots (f 60 hook, f 766 first aimed shot) and the
// artillery burst (f 953). Flip sign every frame, decay over 7 f.
const KICKS: [number, number][] = [
  [60 / FPS, 0.3],
  [766 / FPS, 0.3],
  [953 / FPS, 0.45],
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
