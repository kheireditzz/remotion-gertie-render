// Timeline of the Tunguska 1908 short — "A Rock From Space Slammed Into the Sky —
// and Eighty Million Trees Fell Down" (Video 21, True Toon Tales).
// Vertical 9:16, 720x1280, 30 fps, 2441 frames (81.38 s voice, words.json:
// ~/cartoon-shorts-10/tunguska/voice/words.json, 271 words, Casper EN speed 150).
// Shots timed to the voice words; camera grammar from the bridge short: continuous
// slow push-ins (creeping holds), smootherstep glides 24-32 f, big reframes are cuts,
// impacts are 7-frame kicks that flip sign every frame, no hand-held float, no
// whip-pans. Every visual reaction lands 0-3 f before its word.
//
// KUALITAS REFERENSI — VIDEO ES PUTER (Kondo, 2 Des 2026): round smooth shapes
// (sphere pine canopies, big round character heads + full round bodies), characters
// BIG in frame (medium/close-up dominant, 60-70% frame height), warm soft light,
// harmonious palette, cameras wide -> medium -> close-up -> cutaway -> high angle ->
// golden hour. No sharp boxes, no facets.
//
// WORLD LAYOUT (metres, y=0 ground, front faces +z):
// - The Evenki hunters' camp at the origin: 3 tents, campfire, hunters. The river
//   Podkamennaya Tunguska runs along x at z -24..-14, cold and clear.
// - The blast ground-centre at (0,0,-48). Trees in the annulus radius 10..40 around
//   it fall radially outward when the shockwave hits (S4) and stay fallen through
//   S5/S7. At the very centre, bare trunks stand stripped like telegraph poles.
// - The firecracker-analogy diorama at (-42,0,-30): a crater patch at (-46,0,-30)
//   and an air-burst patch with mini trees at (-38,0,-30).
// - Europe: the bright-night scene sits at (58,0,-36): 3 houses, a
//   cobbled square, a lamp, two men reading a newspaper under a silvery sky.
// Camera safety (Video 17 lesson): every tree trunk stands >= 5 m from every camera
// path — enforced at build time in world.ts (camClear) and verified by
// ~/workspace/cartoon-shorts-10/tunguska/check-clearance.py.
//
// RIG CHECK (every script action: BISA, or "Stage it as" — skill 3d-video-studio):
// - "a fireball brighter than the sun tore across the sky" -> the fireball is a 3D
//   glowing sphere + halo streaking across the sky (S1a/S3a) — BISA (sky effect).
// - "one man thought his shirt was on fire" -> the hunter clutches his shirt,
//   nervous expression + sweat drop (S3b) — BISA ("chest" prop + nervous expr).
// - "the sky split open" -> white flash + fireball burst + expanding shockwave
//   ring on the ground (S3b/S4a) — BISA (FLASH_AT + ring mesh).
// - "knocking men off their feet, throwing tents through the air" -> tents tumble
//   through the air and land wrecked; hunters dissolve to sitting on the ground,
//   shocked (S4b) — STAGE IT AS (rig flat 2D cannot lie prone; sitOn is allowed).
// - "a shockwave flattened eighty million trees" -> instanced pine trees rotate
//   from standing to lying, radially away from the blast centre, staggered by the
//   shockwave travel time (S4a) — BISA.
// - "Leonid Kulik finally reached the site... trees lying flat, all pointing away
//   from the centre" -> Kulik walks FORWARD among the fallen trees with a notebook,
//   then points up at the bare standing poles (S7a) — BISA (walk + wave/point).
// - "people could read by them at midnight" -> two men stand under the bright
//   silvery sky holding a newspaper prop (S7b/S8) — BISA ("paper" prop).
// - "the bomb never touched the ground. It went off in the sky" -> callback echo:
//   the fireball fading in the sky + saplings regrowing among the fallen trunks
//   in golden light (S9) — BISA.
//
// TABEL KONTINUITAS (every change happens ON SCREEN in the named setup):
// - fireball: huge in the sky (S1) -> streaks across (S3a) -> bursts at "split"
//   (S3b, 732f) -> gone, smoke column rising (S4 on) -> asteroid bursts in the
//   sky cutaway (S6a) -> faint echo fading (S9).
// - taiga forest: standing rimbun (S1-S3) -> falling radially (S4a) -> lying flat
//   (S4b, S5, S7a) -> saplings regrowing among the fallen trunks (S9).
// - hunter Evenki: at camp (S2) -> looks up shocked (S3) -> thrown / sitting on
//   the ground (S4b) -> standing alone in the flat forest (S5) -> standing among
//   saplings (S9).
// - tents: standing at camp (S2-S3) -> tumbling through the air at "tents" (892f)
//   -> lying wrecked where they landed (S4 on).
// - notebook Kulik: in his hand when he walks in (S7a1) -> still in his hand
//   while he measures/points (S7a2).
// - sky: clear blue morning (S1-S5) -> white at the blast (S3b) -> silvery bright
//   over Europe at night (S7b/S8) -> golden hour (S9).
export const FPS = 30;
export const TOTAL = 2441;
export const D0 = 0; // ground (m)
export const CAMP: V3 = [0, 0, 0]; // Evenki camp centre
export const RIVER_Z = -19; // river band z -24..-14
export const BLAST: V3 = [0, 0, -48]; // blast ground-centre
export const DIORAMA: V3 = [-42, 0, -30]; // firecracker-analogy diorama
export const CRATER_PATCH: V3 = [-46, 0, -30]; // firecracker pops ON the ground
export const AIR_PATCH: V3 = [-38, 0, -30]; // firecracker pops IN the air
export const EUROPE: V3 = [58, 0, -36]; // bright-night square in Europe
export const HUNTER1: V3 = [0, 0, 1.5]; // main hunter (Semyon-like)
export const HUNTER2: V3 = [-3.5, 0, 2.5];
export const HUNTER3: V3 = [3.2, 0, 2];
export const ENDCARD_START = TOTAL - 150; // last 5 s: Subscribe + Like + Share (visual only)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- story beats (frames at 30 fps, from words.json) ----------------
export const SLAMMED = 31;       // "slammed" 1.02 s — hook punch word
export const EIGHTY = 98;        // "80" 3.28 s
export const TREES_W = 116;      // "trees" 3.86 s
export const DOWN_W = 133;       // "down." 4.42 s — end of the hook line
export const FIREBALL = 539;     // "fireball" 17.96 s — start of the action
export const SUN_W = 570;        // "sun" 19.0 s
export const HOT = 640;          // "hot" 21.34 s — hunter clutches his shirt
export const SHIRT = 673;        // "shirt" 22.44 s
export const SPLIT = 732;        // "split" 24.4 s — THE BLAST (flash + shockwave)
export const BLAST_W = 763;      // "blast" 25.42 s
export const KNOCKING = 833;     // "knocking" 27.78 s
export const TENTS_W = 892;      // "tents" 29.74 s — tents fly through the air
export const SHOCKWAVE = 959;    // "shockwave" 31.96 s — start of the snap
export const FLATTENED = 971;    // "flattened" 32.36 s
export const WINDOWS = 1078;     // "Windows" 35.92 s
export const SHATTERED = 1088;   // "shattered" 36.28 s
export const HEARD = 1153;       // "Heard" 38.44 s
export const LUCKILY = 1211;     // "Luckily," 40.36 s — start of the deadpan
export const UNLUCKILY = 1319;   // "Unluckily," 43.96 s
export const NEVER = 1456;       // "never" 48.52 s — start of the explanation
export const ASTEROID = 1507;    // "asteroid" 50.24 s
export const BLEW = 1550;        // "blew" 51.66 s — the airburst
export const FIRECRACKER = 1626; // "firecracker." 54.2 s — the analogy
export const POPS_GROUND = 1661;// "pops" 55.38 s — on the ground: a hole
export const HOLE = 1698;        // "hole." 56.6 s
export const POPS_AIR = 1738;    // "pops" 57.56 s — in the air: trees flatten
export const FLATTENS = 1779;    // "flattens" 59.3 s
export const CRATER_W = 1829;    // "crater" 60.98 s
export const KULIK = 1912;       // "Kulik" 63.74 s — start of the consequence
export const CRATER2 = 1981;     // "crater" 66.02 s
export const LYING = 2037;       // "lying" 67.9 s
export const POINTING = 2068;    // "pointing" 68.94 s
export const NIGHTS = 2120;      // "nights" 70.66 s — Europe bright nights
export const EUROPE_W = 2169;    // "Europe" 72.3 s
export const READ = 2218;        // "read" 73.92 s — reading by the bright sky
export const MIDNIGHT = 2236;    // "midnight." 74.52 s
export const SO_W = 2263;        // "So" 75.44 s — start of the callback
export const CRATER3 = 2329;     // "crater." 77.64 s
export const SKY_W = 2422;       // "sky." 80.74 s — the last word

// ---------------- beat boundaries (frames) ----------------
// Hook 0-156 | Setting 156-524 | Action 524-929 | Snap 929-1211 |
// Deadpan 1211-1448 | Explanation 1448-1869 | Consequence-Kulik 1869-2098 |
// Consequence-Europe 2098-2263 | Callback 2263-2441

// ---------------- animated world state (0..1, no pop-in anywhere) ----------------
/** the fireball: where it is, how big, how visible — piecewise per beat.
 *  S1: big and bright in the morning sky. S3: streaks across, then bursts at
 *  SPLIT (732f). S6a: the asteroid bursts in the sky cutaway. S9: a faint echo. */
export const fireballAt = (f: number): { pos: V3; r: number; a: number } => {
  if (f < 156) { // hook: huge in the sky, pulsing gently
    const p = 1 + 0.06 * Math.sin(f * 0.12);
    return { pos: [6, 30, -70], r: 8 * p, a: 1 };
  }
  if (f < 524) return { pos: [6, 30, -70], r: 8, a: 0 }; // setting: no fireball in frame
  if (f < SPLIT) { // action: streaking across the sky, 524 -> 700
    const u = smooth((f - 524) / 176);
    return { pos: [-60 + 85 * u, 52 - 22 * u, -100 + 22 * u], r: 7, a: 1 };
  }
  if (f < 780) { // the burst: grows and fades over ~48 f
    const u = (f - SPLIT) / 48;
    return { pos: [25, 30, -78], r: 4.5 + 26 * u, a: 1 - u * 0.85 };
  }
  if (f < 1448) return { pos: [25, 30, -78], r: 30, a: 0 }; // gone, smoke remains
  if (f < 1626) { // explanation sky cutaway: the asteroid bursts at BLEW (1550f)
    const u = smooth((f - BLEW) / 22);
    return { pos: [0, 34, -72], r: 3 + 24 * u, a: u < 0.98 ? 1 : Math.max(0, 1 - (f - 1604) / 22) };
  }
  if (f < 2263) return { pos: [0, 34, -72], r: 27, a: 0 };
  // callback: a faint echo of the fireball, fading away in the golden sky
  const u = smooth((f - 2263) / 120);
  return { pos: [-5, 42, -90], r: 3.5, a: Math.max(0, 0.4 - 0.4 * u) };
};
/** the shockwave ring on the ground: expands from the blast centre after SPLIT */
export const shockU = (f: number) => {
  const u = smooth((f - SPLIT) / 90);
  return { r: 62 * u, a: f < SPLIT ? 0 : (1 - u) * 0.85 };
};
/** a falling tree's lean (radians): the shockwave travels ~1.1 m/frame, the tree
 *  takes 40 f to fall flat once the wave reaches it */
export const treeFall = (f: number, dist: number) => {
  const start = 929 + dist * 0.9;
  return (85 * Math.PI / 180) * smooth((f - start) / 40);
};
/** the tents tumble through the air at "tents" (892f) and land wrecked */
export const tentFly = (f: number, k: number): { x: number; y: number; z: number; rz: number } => {
  const starts: [number, number][] = [[-4, -3], [4, -4.5]];
  const lands: [number, number][] = [[-13, 7], [11, 9]];
  const [sx, sz] = starts[k], [lx, lz] = lands[k];
  const u = smooth((f - TENTS_W) / 55);
  return {
    x: sx + (lx - sx) * u,
    y: Math.sin(u * Math.PI) * 7,
    z: sz + (lz - sz) * u,
    rz: (k === 0 ? -1 : 1) * u * 2.4,
  };
};
/** the crater in the diorama: appears when the ground firecracker pops (1661f) */
export const craterU = (f: number) => smooth((f - POPS_GROUND) / 12);
/** a mini tree's lean in the diorama air patch: falls when the air firecracker pops */
export const miniFall = (f: number, dist: number) => {
  const start = POPS_AIR + dist * 2;
  return (85 * Math.PI / 180) * smooth((f - start) / 30);
};
/** the campfire burns until the blast blows it out (929f) */
export const fireAlive = (f: number) => f < 929;
/** the smoke column above the blast centre: rises from 760f on */
export const smokeU = (f: number) => smooth((f - 760) / 40);
/** the hunters walk FORWARD along the river bank in S2b (330-524f) — no treadmill */
export const walkAt = (f: number, k: number): { x: number; z: number; moving: boolean } => {
  const u = smooth((f - (330 + k * 12)) / 150);
  return { x: 2 - k * 1.2 - 5 * u, z: 6 - k * 1.0 - 7 * u, moving: u < 0.995 };
};
/** Kulik walks FORWARD among the fallen trees in S7a1 (1869-1980f), then stands.
 *  The walk stays NORTH of the river (z -28..-40): the old path (z -14..-33)
 *  crossed the river band (z -25..-13) and Kulik walked ON the water. */
export const kulikAt = (f: number, k: number): { x: number; z: number; moving: boolean } => {
  const u = smooth((f - (1869 + k * 14)) / 100);
  return { x: 3 + k * 2.2 - 2.5 * u, z: -28 + k * 1.5 - 12 * u, moving: u < 0.995 };
};

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night" | "silver";
export type Crowd = "hook" | "setting" | "action" | "snap" | "deadpan" | "explain" | "kulik" | "europe" | "callback";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 156, light: "day", crowd: "hook", tau: (t) => t },        // hook: STOP SCROLL — the fireball + the hunter's shocked face
  { id: 2, a: 156, b: 524, light: "day", crowd: "setting", tau: (t) => t },   // setting: the taiga, the river, the camp, hunters walking
  { id: 3, a: 524, b: 929, light: "day", crowd: "action", tau: (t) => t },    // action: fireball streaks, shirt on fire, sky splits, tents fly
  { id: 4, a: 929, b: 1211, light: "day", crowd: "snap", tau: (t) => t },     // snap: the shockwave flattens the forest, hunter thrown
  { id: 5, a: 1211, b: 1448, light: "day", crowd: "deadpan", tau: (t) => t }, // deadpan: luckily empty — unluckily, nobody came for 19 years
  { id: 6, a: 1448, b: 1869, light: "day", crowd: "explain", tau: (t) => t }, // explanation: airburst + the firecracker analogy diorama
  { id: 7, a: 1869, b: 2098, light: "day", crowd: "kulik", tau: (t) => t },   // consequence: Kulik 1927 walks the fallen forest, bare poles
  { id: 8, a: 2098, b: 2263, light: "silver", crowd: "europe", tau: (t) => t }, // consequence: Europe's bright nights — reading at midnight
  { id: 9, a: 2263, b: TOTAL, light: "golden", crowd: "callback", tau: (t) => t }, // callback: echo of the fireball + the forest regrowing
];
/** crossfades (frames) at place/time changes; longer (18 f) at the callback echo */
export const XFADE: Record<number, number> = { 2: 8, 3: 8, 4: 8, 5: 8, 6: 8, 7: 8, 8: 8, 9: 18 };
export const FLASH_AT = SPLIT; // the sky splits open at 732f: 4-frame white flash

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
// S1 hook — STOP SCROLL. S1a: the fireball itself, huge in the morning sky, from
// frame 0. S1b (hard cut at f=60): the hunter's shocked face looking up, BIG
// (~63% frame height), the other two hunters at the frame edges. No establishing shot.
const S1a = (f: number) => dolly([0, 3, 18], [6, 30, -70], pushK(f, 0, 0.0008), { fov: 46 }); // fireball close-up in the sky
const S1b = (f: number) => dolly([0.6, 1.7, 5.7], [0, 2.2, 0.5], pushK(f, 60, 0.0015), { fov: 44 }); // hunter's shocked face, BIG
// S2 setting: the taiga wide (camp + river + forest), then the hunters walk FORWARD
// along the river bank, the camera TRACKING alongside them from the south —
// a static west camera put the Europe square (58,-36) in the background, and an
// east camera saw the hunters head-on in a bunch; tracking from the south keeps
// them in profile, big, with the river + north forest behind them (never Europe)
const S2a = (f: number) => dolly([-13, 6, 16], [0, 2, -26], pushK(f, 156, 0.0012), { fov: 50 });
const S2b = (f: number) => { const h = walkAt(f, 0); return dolly([h.x + 2, 2.2, h.z + 8], [h.x, 1.2, h.z], pushK(f, 330, 0.0012), { fov: 46 }); };
// S3 action: the fireball streaks across the sky (S3a) — the camera TRACKS it
// (look = the fireball itself, so it stays centred with its trail behind it),
// then the hunter close-up — he clutches his shirt at "hot", the sky splits
// at 732f (flash + kick), tents fly
const S3a = (f: number) => { const fb = fireballAt(f); return dolly([-3, 4, 14], fb.pos, pushK(f, 524, 0.001), { fov: 50 }); };
const S3b = (f: number) => dolly([0.6, 1.7, 5.7], [0, 1.45, 1.2], pushK(f, 700, 0.0018, 0.004, 30), { fov: 44 });
// S4 snap: the wide — the shockwave flattens the forest radially (S4a), then the
// hunter sitting on the ground, shocked, fallen trees behind him (S4b)
const S4a = (f: number) => dolly([-18, 13, 18], [0, 2, -48], pushK(f, 929, 0.0012), { fov: 50 });
const S4b = (f: number) => dolly([1.4, 1.45, 3.2], [0, 0.85, 1.5], pushK(f, 1080, 0.0015), { fov: 46 }); // hunter sitting, BIG (~55% frame height)
// S5 deadpan: the hunter standing alone in the flat forest at "Luckily" (S5a), then
// looking up at the empty sky at "Unluckily" (S5b)
const S5a = (f: number) => dolly([4, 2, 8], [0, 1.2, -2], pushK(f, 1211, 0.0015), { fov: 46 });
const S5b = (f: number) => dolly([2.5, 2.2, 6.5], [0, 2.5, -8], pushK(f, 1319, 0.0012), { fov: 46 });
// S6 explanation: the asteroid bursts in the sky (S6a), then the firecracker
// diorama — ground pop digs a hole, air pop flattens the mini trees (S6b)
const S6a = (f: number) => dolly([0, 4, 12], [0, 32, -70], pushK(f, 1448, 0.0008), { fov: 48 });
const S6b = (f: number) => dolly([-42, 2.6, -19], [-46, 0.8, -30], pushK(f, 1626, 0.0012), { fov: 46 }); // ground patch: the crater (look AT the patch, not 4 m beside it)
const S6c = (f: number) => dolly([-38, 2.2, -23], [-38, 1, -30], pushK(f, 1738, 0.0015), { fov: 44 });
// S7 consequence (Kulik 1927): he walks FORWARD among the fallen trees, the camera
// tracking him (S7a), then the bare standing poles like telegraph posts (S7b)
const S7a = (f: number) => { const k = kulikAt(f, 0); return dolly([k.x + 5, 2.2, k.z + 6], [k.x, 1.2, k.z], pushK(f, 1869, 0.0012), { fov: 46 }); };
const S7b = (f: number) => dolly([1.5, 3.5, -35], [0, 7, -48], pushK(f, 1980, 0.0012), { fov: 48 }); // bare poles, camera due south of the centre so the look-ray passes BETWEEN poles
// S8 consequence (Europe bright nights): the square wide under the silvery sky
// (S8a), then the two men reading the newspaper at midnight (S8b)
const S8a = (f: number) => dolly([50, 4.5, -22], [58, 2, -36], pushK(f, 2098, 0.0012), { fov: 50 });
const S8b = (f: number) => dolly([54, 1.9, -26], [58.5, 1.3, -31], pushK(f, 2176, 0.0018), { fov: 44 });
// S9 callback — echo of the hook in golden light: the faint fireball fading in the
// sky over the regrowing forest (S9a), then saplings among the fallen trunks (S9b)
const S9a = (f: number) => dolly([-10, 5, 14], [0, 22, -70], pushK(f, 2263, 0.001), { fov: 50 });
const S9b = (f: number) => dolly([4, 2, 6], [0, 1.5, -18], pushK(f, 2360, 0.0018, 0.004, 30), { fov: 46 });

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 60, cut: true, s: S1b }, // hard cut at 2 s: fireball -> the hunter's shocked face (no swoop)
  ],
  2: [
    { f: 156, s: S2a },
    { f: 330, dur: 30, s: S2b },
  ],
  3: [
    { f: 524, s: S3a },
    { f: 700, dur: 28, s: S3b },
  ],
  4: [
    { f: 929, s: S4a },
    { f: 1080, dur: 28, s: S4b },
  ],
  5: [
    { f: 1211, s: S5a },
    { f: 1319, dur: 28, s: S5b },
  ],
  6: [
    { f: 1448, s: S6a },
    { f: 1626, dur: 30, s: S6b },
    { f: 1738, dur: 28, s: S6c },
  ],
  7: [
    { f: 1869, s: S7a },
    { f: 1980, dur: 28, s: S7b },
  ],
  8: [
    { f: 2098, s: S8a },
    { f: 2176, dur: 28, s: S8b },
  ],
  9: [
    { f: 2263, s: S9a },
    { f: 2360, dur: 28, s: S9b },
  ],
};

// impact kicks: the sky splits on "split" (732f), the trees flatten (971f), the
// airburst (1550f). Flip sign every frame, decay over 7 f each.
const KICKS: [number, number][] = [
  [SPLIT / FPS, 0.5],
  [FLATTENED / FPS, 0.4],
  [BLEW / FPS, 0.4],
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
