// Timeline of the Tree Road short — "Why Do Cars Hit the Only Tree on the Road".
// Vertical 9:16, 720x1280, 30 fps, 1954 frames (65.13 s voice, words.json:
// ~/cartoon-shorts-10/tree-road/voice/words.json). Shots timed to the voice words;
// camera grammar from the bridge short: continuous slow push-ins (creeping holds),
// smootherstep glides 24-32 f, big reframes are cuts, impacts are 7-frame kicks that
// flip sign every frame, no hand-held float, no whip-pans (QA audit 1 Des 2026: 26/30
// defects were fast whip-pan transitions). Every visual reaction lands 0-3 f before its word.
// World layout: one long straight road along Z (x -3.5..3.5, z -220..+140), grass both sides,
// ONE BIG MAIN TREE at (4.6, 0, 0) beside the road — the joke depends on it being obvious
// from shot 1. Houses in the distance, poles, signs, rocks, clouds. Car travels toward -z.
export const FPS = 30;
export const TOTAL = 1954;
export const D0 = 0; // road / grass ground (m)
export const TREE: V3 = [4.6, 0, 0]; // the one big tree
export const POTHOLE: V3 = [-1, 0, -30];
export const POLICE: V3 = [-5.5, 0, -45];
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- story beats (frames at 30 fps, from words.json) ----------------
export const HIT_WORD = 159;    // "hit" 5.3 s — hook punchline
export const MAGNET = 393;      // "magnetized" 13.1 s
export const SEES = 488;        // "He sees the tree" 16.26 s
export const STARE = 955;       // "Stare at the tree" 31.82 s — snap lead-in
export const IMPACT = 1000;     // car hits the tree ("drive into the tree" 32.86-33.58 s)
export const LUCKILY = 1028;    // "Luckily" 34.28 s
export const UNLUCKILY = 1082;  // "Unluckily" 36.06 s
export const POTHOLE_F = 1195;  // cyclist rides into the pothole (~39.8 s)
export const MOTH = 1345;       // "moth effect" 44.84 s
export const FIX = 1474;        // "The fix is simple" 49.12 s
export const LOOK_ROAD = 1640;  // "Look at the road" 54.66 s
export const AGAIN = 1923;      // "Again." 64.1 s

// ---------------- the car (open-top cartoon car so the driver is visible inside) ----------------
export type CarPose = { x: number; z: number; yaw: number; tilt: number; crashed: boolean };
export const carAt = (f: number): CarPose => {
  if (f < 215) { // S1 hook: car approaches down the long road, z 70 -> 55 (visible in frame)
    const u = smooth(f / 215);
    return { x: 0, z: 70 - u * 15, yaw: 0, tilt: 0, crashed: false };
  }
  if (f < 425) { // S2 setting: keeps coming, z 55 -> 20
    const u = smooth((f - 215) / 210);
    return { x: 0, z: 55 - u * 35, yaw: 0, tilt: 0, crashed: false };
  }
  if (f < 950) { // S3 action: closes in on the tree, z 20 -> 8
    const u = smooth((f - 425) / 525);
    return { x: 0, z: 20 - u * 12, yaw: 0, tilt: 0, crashed: false };
  }
  if (f < 1000) { // S4: the swerve — hands follow eyes, car steers INTO the tree
    const u = smooth((f - 950) / 50);
    return { x: u * 3.4, z: 8 - u * 10, yaw: u * 0.55, tilt: u * 0.05, crashed: false };
  }
  if (f < 1470) { // S4 tail + S5 + S6: crumpled against the tree
    const settle = f < 1015 ? (f - 1000) / 15 : 1;
    return { x: 3.4, z: -2, yaw: 0.55, tilt: 0.12 * settle, crashed: true };
  }
  if (f < 1760) { // S7 fix: the same car driving smoothly down the empty road
    const u = smooth((f - 1470) / 290);
    return { x: 0, z: 30 - u * 55, yaw: 0, tilt: 0, crashed: false };
  }
  // S8 callback: far down the road, creeping toward the tree again
  const u = smooth((f - 1760) / 194);
  return { x: 0, z: 55 - u * 10, yaw: 0, tilt: 0, crashed: false };
};
/** dust/smoke puff strength at the impact (0 before, 1 at impact, fading over ~2 s) */
export const crashU = (f: number) => (f < IMPACT ? 0 : Math.max(0, 1 - (f - IMPACT) / 60));
/** police light-bar phase: slow steady alternation, 15 f per side (NOT wild flicker) */
export const policePhase = (f: number) => Math.floor(f / 15) % 2;

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type Crowd = "road" | "driver" | "snap" | "deadpan" | "explain" | "fix" | "callback";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 215, light: "day", crowd: "road", tau: (t) => t },       // hook: one tree, miles of empty road, car hits it
  { id: 2, a: 215, b: 425, light: "day", crowd: "road", tau: (t) => t },     // setting: highway, single pole, lone tree in a field
  { id: 3, a: 425, b: 950, light: "day", crowd: "driver", tau: (t) => t },   // action: driver stares at the tree, hands follow eyes
  { id: 4, a: 950, b: 1030, light: "day", crowd: "snap", tau: (t) => t },    // snap: swerve + impact
  { id: 5, a: 1030, b: 1155, light: "day", crowd: "deadpan", tau: (t) => t }, // deadpan: tree fine, car not
  { id: 6, a: 1155, b: 1470, light: "golden", crowd: "explain", tau: (t) => t }, // explanation: pothole cyclist + police lights (dusk)
  { id: 7, a: 1470, b: 1760, light: "day", crowd: "fix", tau: (t) => t },    // fix: eyes on the empty road
  { id: 8, a: 1760, b: TOTAL, light: "day", crowd: "callback", tau: (t) => t }, // callback: the tree again — it will win. Again.
];
/** crossfades (frames) at place/time changes; longer (18 f) at the day->dusk and dusk->day jumps */
export const XFADE: Record<number, number> = { 2: 8, 3: 8, 4: 8, 5: 8, 6: 18, 7: 18, 8: 8 };
export const FLASH_AT = 215;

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

// ---- framings (vertical 9:16: subjects centred, cameras close, the big tree always readable) ----
// S1 hook: wide down the road — big tree right of centre, car approaching toward the camera
// (base z 82/80 with a slow creep: the push-in must NOT carry the camera past the car)
const S1a = (f: number) => dolly([0, 4.5, 82], [2.5, 3, 0], pushK(f, 0, 0.0008), { fov: 50 });
const S1b = (f: number) => dolly([0, 3.5, 80], [3.5, 3.5, 0], pushK(f, 110, 0.002, 0.005, 30), { fov: 48 });
// S2 setting: high wide — road stretching for miles, single pole, lone tree in the field
const S2a = (f: number) => dolly([-7, 7, 70], [1, 1, -40], pushK(f, 215, 0.0012), { fov: 52 });
const S2b = (f: number) => dolly([-4, 4.5, 28], [4.6, 4, 0], pushK(f, 320, 0.0018, 0.004, 30), { fov: 48 });
// S3 action: side-tracking shot — the camera rides beside the car (fixed offset from the
// moving car, so it can never meet it) while the driver stares at the tree ahead
const S3a = (f: number) => { const cz = carAt(f).z; return dolly([5.5, 2.3, cz + 3], [-0.3, 1.6, cz], pushK(f, 425, 0.001), { fov: 50 }); };
const S3b = (f: number) => { const cz = carAt(f).z; return dolly([4.5, 2.0, cz + 1.5], [-0.3, 1.7, cz], pushK(f, 700, 0.0012, 0.004, 30), { fov: 44 }); };
// S4 snap: side view of the swerve into the tree, then closer on the impact
const S4a = (f: number) => dolly([-8, 3, 14], [2.5, 1.5, 0], pushK(f, 950, 0.0018), { fov: 50 });
const S4b = (f: number) => dolly([-5, 2.5, 7], [3.8, 1.5, -1], pushK(f, 995, 0.002, 0.006, 25), { fov: 46 });
// S5 deadpan: pulled back and widened so the whole tree, the crumpled car AND the crowd fit;
// the crowd stands just beyond the tree along the road (on the camera's axis), never beside the lens
const S5a = (f: number) => dolly([9, 4, 16], [4, 2, -3], pushK(f, 1030, 0.0012), { fov: 54 });
const S5b = (f: number) => dolly([7.5, 3, 12], [4, 2.2, -2], pushK(f, 1100, 0.0018, 0.004, 30), { fov: 48 });
// S6 explanation: cyclist into the pothole, then the police car with steady flashing lights (dusk)
const S6a = (f: number) => dolly([3.5, 2.2, -16], [-1, 1, -30], pushK(f, 1155, 0.0015), { fov: 48 });
const S6b = (f: number) => dolly([4, 2.8, -30], [-5.5, 1.8, -45], pushK(f, 1300, 0.0018, 0.004, 30), { fov: 48 });
// S7 fix: behind/above the car, eyes on the empty road ahead (camera ahead of the car, looking back down the road it came from is wrong — camera sits behind the car at larger z, looking -z past it)
const S7a = (f: number) => dolly([0, 4.5, 42], [0, 1, -20], pushK(f, 1470, 0.0012), { fov: 50 });
const S7b = (f: number) => dolly([0, 3.5, 26], [0, 1, -40], pushK(f, 1620, 0.0018, 0.005, 30), { fov: 48 });
// S8 callback: the tree again, hero shot — pulled back so the whole tree fits with headroom
const S8a = (f: number) => dolly([-8, 5, 34], [4.6, 3, 0], pushK(f, 1760, 0.0015), { fov: 48 });
const S8b = (f: number) => dolly([-5, 4, 26], [4.6, 3.5, 0], pushK(f, 1860, 0.002, 0.005, 30), { fov: 44 });

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 110, dur: 30, s: S1b },
  ],
  2: [
    { f: 215, s: S2a },
    { f: 320, dur: 30, s: S2b },
  ],
  3: [
    { f: 425, s: S3a },
    { f: 700, dur: 28, s: S3b },
  ],
  4: [
    { f: 950, s: S4a },
    { f: 995, dur: 24, s: S4b },
  ],
  5: [
    { f: 1030, s: S5a },
    { f: 1100, dur: 28, s: S5b },
  ],
  6: [
    { f: 1155, s: S6a },
    { f: 1300, dur: 30, s: S6b },
  ],
  7: [
    { f: 1470, s: S7a },
    { f: 1620, dur: 28, s: S7b },
  ],
  8: [
    { f: 1760, s: S8a },
    { f: 1860, dur: 28, s: S8b },
  ],
};

// impact kicks: the tree hit, the pothole bump. Flip sign every frame, decay over 7 f.
const KICKS: [number, number][] = [
  [IMPACT / FPS, 1.4], [POTHOLE_F / FPS, 0.6],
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
