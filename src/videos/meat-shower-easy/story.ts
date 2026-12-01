// Timeline of the Meat Shower short — "It Rained Meat in Kentucky" (Video 15, True Toon Tales).
// Vertical 9:16, 720x1280, 30 fps, 2707 frames (90.216 s voice, words.json:
// ~/cartoon-shorts-10/meat-shower/voice/words.json). Shots timed to the voice words;
// camera grammar from the bridge short: continuous slow push-ins (creeping holds),
// smootherstep glides 24-32 f, big reframes are cuts, impacts are 7-frame kicks that
// flip sign every frame, no hand-held float, no whip-pans (QA audit 1 Des 2026: 26/30
// defects were fast whip-pan transitions). Every visual reaction lands 0-3 f before its word.
// World layout: a Kentucky farm in 1876 — farmhouse at (0, 0, -16) facing +z, porch on its
// front, barn at (-26, 0, -22), a wide grass field z 2..40 in front of the house where the
// meat falls, split-rail fences around the yard, a swing set at (-12, 0, 14), a small
// museum building at (24, 0, 40). Meat chunks fall from the sky over the field during S3
// and stay on the ground / stuck to the fences for the rest of the short.
export const FPS = 30;
export const TOTAL = 2707;
export const D0 = 0; // farm ground (m)
export const HOUSE: V3 = [0, 0, -16]; // farmhouse (front faces +z, porch at z -12)
export const PORCH: V3 = [0, 0, -11]; // porch front edge, where Mrs. Crouch makes soap
export const BARN: V3 = [-26, 0, -22];
export const FIELD: V3 = [0, 0, 18]; // centre of the meat-fall field
export const FENCE_Z = 6; // yard fence line (meat sticks to it)
export const SWING_POS: V3 = [-12, 0, 14]; // swing set (kid-on-a-swing analogy)
export const MUSEUM: V3 = [24, 0, 40]; // small museum building (front faces +z)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- story beats (frames at 30 fps, from words.json) ----------------
export const MEAT = 77;       // "meat" 2.58 s — hook punchline
export const MEAT2 = 171;     // "meat." 5.7 s
export const CLEAR = 203;     // "clear" 6.78 s
export const MRS = 305;       // "Mrs." 10.16 s
export const SOAP = 352;      // "soap" 11.74 s
export const ALLEN = 400;     // "Alan" 13.32 s
export const THEN = 442;      // "Then," 14.72 s — the meat starts falling
export const CHUNKS = 495;    // "chunks" 16.5 s
export const FALLING = 526;   // "falling" 17.54 s
export const HIT = 733;       // "hit" 24.44 s — meat hits the ground
export const FENCES = 796;    // "fences" 26.52 s — meat stuck to the fences
export const STOPPED = 945;   // "stopped," 31.5 s
export const COVERED = 977;   // "covered" 32.58 s — yard covered in fresh flesh
export const WAGON = 1046;    // "wagon" 34.88 s — half a wagonload
export const NEIGHBORS = 1085;// "Neighbors" 36.16 s
export const TASTED = 1163;   // "tasted" 38.76 s
export const MUTTON = 1190;   // "Mutton," 39.66 s
export const BEAR = 1283;     // "bare." 42.76 s
export const LUCKILY = 1340;  // "Luckily," 44.66 s
export const UNLUCKILY = 1392;// "Unluckily," 46.4 s
export const SCIENTISTS = 1513;// "Scientists" 50.44 s
export const LUNG = 1571;     // "Lung" 52.36 s
export const VULTURES = 1761; // "Vultures." 58.7 s
export const STARTLED = 1857; // "startled" 61.96 s
export const THREW_UP = 1879; // "threw" 62.62 s — vultures throw it all up
export const SWING = 1957;    // "swing" 65.24 s — kid on a swing analogy
export const WIND = 2000;     // "wind" 66.82 s
export const WRONG = 2118;    // "wrong" 70.6 s
export const HEADLINES = 2209;// "headlines" 73.66 s
export const MUSEUM_F = 2375; // "museum" 79.16 s
export const LOOK_UP = 2524;  // "look" 84.12 s
export const SERVED = 2625;   // "served" 87.5 s — the sky served dinner
export const ORDERED = 2678;  // "ordered" 89.2 s

// ---------------- falling meat ----------------
// Deterministic per-chunk hash in [0, 1).
const hh = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
export const MEAT_N = 57; // 56 shower chunks + 1 slow callback chunk ("the sky served dinner")
export type MeatChunk = { x: number; z: number; y0: number; yLand: number; t0: number; dur: number; s: number; rot: number; spin: number };
export const meatChunk = (i: number): MeatChunk => {
  if (i === 56) { // S8 callback: one last chunk drifts down in front of the porch as the narrator says "served dinner"
    return { x: 0.5, z: -6, y0: 6, yLand: 0.18, t0: SERVED - 75, dur: 150, s: 0.3, rot: 0.7, spin: 0.02 };
  }
  if (i >= 52) { // S6: the startled vultures throw it all up mid-flight ("threw it all up")
    return {
      x: -8 + 16 * hh(i, 1), z: 4 + 20 * hh(i, 2), y0: 32, yLand: 0.16,
      t0: THREW_UP + (i - 52) * 10, dur: 50, s: 0.2 + 0.15 * hh(i, 5),
      rot: hh(i, 6) * Math.PI * 2, spin: (hh(i, 7) - 0.5) * 0.3,
    };
  }
  const onFence = i % 7 === 0; // every 7th chunk sticks to the yard fence instead of the ground
  return {
    x: onFence ? -18 + 36 * hh(i, 1) : -14 + 28 * hh(i, 1),
    z: onFence ? FENCE_Z : 2 + 32 * hh(i, 2),
    y0: 26 + 6 * hh(i, 4),
    yLand: onFence ? 1.05 : 0.16,
    t0: 442 + Math.floor((i / 56) * 520),
    dur: 36 + Math.floor(24 * hh(i, 3)),
    s: 0.16 + 0.24 * hh(i, 5),
    rot: hh(i, 6) * Math.PI * 2,
    spin: (hh(i, 7) - 0.5) * 0.3,
  };
};
/** pose of falling chunk i at frame f: scale 0 before it starts falling, accelerating fall, then resting */
export const meatAt = (f: number, i: number): { x: number; y: number; z: number; rx: number; ry: number; s: number } => {
  const c = meatChunk(i);
  if (f < c.t0) return { x: c.x, y: c.y0, z: c.z, rx: c.rot, ry: c.rot, s: 0 };
  const u = clamp01((f - c.t0) / c.dur);
  const y = c.y0 - (c.y0 - c.yLand) * u * u; // accelerating fall
  const sc = Math.min(1, (f - c.t0) / 6); // fade in over 6 f at the top of the sky (no pop-in)
  return { x: c.x, y, z: c.z, rx: c.rot + c.spin * (f - c.t0), ry: c.rot * 1.3 + c.spin * (f - c.t0) * 0.7, s: c.s * sc };
};
/** the yard gets covered: blanket chunks fade in smoothly once the shower stops (no pop-in) */
export const blanketU = (f: number) => smooth((f - 900) / 170);

// ---------------- hook hero meat (S1 close-up: the stop-scroll money shot) ----------------
// Four BIG meat lumps tumble down right in front of the camera, one after another, while Mrs.
// Crouch looks up in shock — the first thing the viewer sees. They are already in frame at f=0
// (close to the lens, on the view axis between camera and porch), fall out the bottom of frame,
// and are gone after f=215 (the cut to the calm setting) so they never appear in the wide shots.
export const HOOK_N = 4;
export type HookChunk = { x: number; z: number; y0: number; yLand: number; t0: number; dur: number; s: number; rot: number; spin: number };
export const hookChunk = (i: number): HookChunk => ([
  { x: 0.3, z: -5.5, y0: 3.0, yLand: 0.4, t0: 0, dur: 55, s: 1.1, rot: 0.4, spin: 0.25 },
  { x: -1.8, z: -4.5, y0: 3.4, yLand: 0.4, t0: 40, dur: 60, s: 0.85, rot: 1.9, spin: -0.3 },
  { x: 2.2, z: -6.5, y0: 2.8, yLand: 0.4, t0: 80, dur: 60, s: 0.9, rot: 3.1, spin: 0.2 },
  { x: -0.5, z: -7.5, y0: 3.2, yLand: 0.4, t0: 120, dur: 70, s: 0.75, rot: 5.0, spin: -0.25 },
] as HookChunk[])[i];
/** pose of hook chunk i at frame f: invisible before its start and after the hook ends (f >= 215) */
export const hookMeatAt = (f: number, i: number): { x: number; y: number; z: number; rx: number; ry: number; s: number } => {
  const c = hookChunk(i);
  if (f < c.t0 || f >= 215) return { x: c.x, y: c.y0, z: c.z, rx: c.rot, ry: c.rot, s: 0 };
  const u = clamp01((f - c.t0) / c.dur);
  const y = c.y0 - (c.y0 - c.yLand) * u * u; // accelerating fall (gravity)
  const sc = Math.min(1, (f - c.t0) / 6); // fade in over 6 f (no pop-in)
  return { x: c.x, y, z: c.z, rx: c.rot + c.spin * (f - c.t0), ry: c.rot * 1.3 + c.spin * (f - c.t0) * 0.7, s: c.s * sc };
};

// ---------------- vultures ----------------
// A flock circling high over the farm during the explanation shot (S6). Centre (0, 32, 8).
// The circle is small enough (r 5-10) that every vulture stays fully inside the S6b frame.
export const VULT_N = 6;
export const vultureAt = (f: number, i: number): { x: number; y: number; z: number; yaw: number; flap: number } => {
  const a0 = (i / VULT_N) * Math.PI * 2 + 0.4;
  const a = a0 + (f - SCIENTISTS) * 0.0035;
  const r = 5 + i * 1.0;
  const x = Math.cos(a) * r, z = 8 + Math.sin(a) * r, y = 30 + i * 1.2;
  const yaw = Math.atan2(-Math.sin(a), Math.cos(a)); // tangent to the circle
  const flap = Math.sin((f - SCIENTISTS) * 0.12 + i * 1.3) * 0.45;
  return { x, y, z, yaw, flap };
};

// ---------------- the swing (kid-on-a-swing analogy, S6) ----------------
export const SWING_T = 1.55; // swing period (s), like the bridge short
export const SWING_START = 1960; // swing shot begins (f)
export const swingAmp = (t: number) => 8 + 20 * smooth((t - SWING_START / FPS) / 6);
export const swingAngle = (t: number) => -((swingAmp(t) * Math.PI) / 180) * Math.cos((2 * Math.PI * (t - SWING / FPS)) / SWING_T);

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type Crowd = "hook" | "setting" | "action" | "snap" | "deadpan" | "explain" | "consequence" | "callback";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 215, light: "day", crowd: "hook", tau: (t) => t },        // hook: wide farm, house + porch, Mrs. Crouch making soap
  { id: 2, a: 215, b: 442, light: "day", crowd: "setting", tau: (t) => t },   // setting: calm clear morning, wide field, fences, trees
  { id: 3, a: 442, b: 1066, light: "day", crowd: "action", tau: (t) => t },   // action: MEAT FALLS FROM THE SKY over the field
  { id: 4, a: 1066, b: 1340, light: "day", crowd: "snap", tau: (t) => t },    // snap: neighbors rush over, two men taste it
  { id: 5, a: 1340, b: 1513, light: "day", crowd: "deadpan", tau: (t) => t }, // deadpan: "Luckily... Unluckily..." close-up on the porch
  { id: 6, a: 1513, b: 2185, light: "day", crowd: "explain", tau: (t) => t }, // explanation: scientist, then vultures in the sky, then the swing kid
  { id: 7, a: 2185, b: 2483, light: "day", crowd: "consequence", tau: (t) => t }, // consequence: headlines + the museum
  { id: 8, a: 2483, b: TOTAL, light: "day", crowd: "callback", tau: (t) => t }, // callback: look up — the sky served dinner
];
/** crossfades (frames) at place/time changes; longer (18 f) at the field->museum and museum->porch jumps */
export const XFADE: Record<number, number> = { 2: 8, 3: 8, 4: 8, 5: 8, 6: 8, 7: 18, 8: 18 };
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

// ---- framings (vertical 9:16: subjects centred, cameras close, the farmhouse always readable) ----
// S1 hook — STOP SCROLL: a tight close-up on Mrs. Crouch's shocked face looking up, with BIG meat
// lumps tumbling down right in front of the lens (the money shot, not a calm establishing shot).
// The camera then creeps back to a medium shot of the porch: both characters fully in frame with
// headroom, hero chunks still falling in the sky above the porch.
const S1a = (f: number) => dolly([1.2, 2.4, -3.5], [-0.05, 2.4, -11.3], pushK(f, 0, 0.0008), { fov: 46 });
const S1b = (f: number) => dolly([0, 3.2, 2.0], [0, 2.0, -11.3], pushK(f, 110, 0.002, 0.005, 30), { fov: 48 });
// S2 setting: high wide — calm morning, field, fences, trees, porch in the distance
const S2a = (f: number) => dolly([-16, 9, 50], [2, 1, -8], pushK(f, 215, 0.0012), { fov: 52 });
const S2b = (f: number) => dolly([-9, 5, 30], [0, 2, -11], pushK(f, 320, 0.0018, 0.004, 30), { fov: 48 });
// S3 action: the meat shower — camera low, looking up across the field so the falling red
// chunks read against the sky and the fence; second key pushes in on the field
const S3a = (f: number) => dolly([12, 5, 40], [0, 6, 12], pushK(f, 442, 0.001), { fov: 52 });
const S3b = (f: number) => dolly([7, 3.5, 28], [0, 4, 10], pushK(f, 700, 0.0012, 0.004, 30), { fov: 46 });
// S4 snap: neighbors in the field around the fallen meat, then a CLOSE-UP on the two tasters:
// the cutter chopping a lump on the stump, the eater tasting a piece — both men fully in frame.
const S4a = (f: number) => dolly([-10, 3.5, 32], [3, 1.5, 12], pushK(f, 1066, 0.0015), { fov: 50 });
const S4b = (f: number) => dolly([-0.5, 1.9, 18.5], [3.9, 1.2, 11.3], pushK(f, 1180, 0.0018, 0.004, 30), { fov: 44 });
// S5 deadpan: close on Mrs. Crouch on the porch, meat on the porch rail beside her — both her and
// Allen fully in frame (look x = 0 centres the pair, not just her)
const S5a = (f: number) => dolly([3, 2.8, -1], [0, 1.8, -11], pushK(f, 1340, 0.0015), { fov: 46 });
const S5b = (f: number) => dolly([1.8, 2.4, -4.2], [0, 1.7, -11.3], pushK(f, 1420, 0.002, 0.005, 30), { fov: 46 });
// S6 explanation: scientist in the field, then the camera tilts up to the circling vultures,
// then the swing kid (the analogy) — three keys, each a smooth glide, no whip-pan
const S6a = (f: number) => dolly([5, 2.8, 22], [0, 1.5, 8], pushK(f, 1513, 0.0015), { fov: 48 });
const S6b = (f: number) => dolly([0, 3, 50], [0, 32, 8], pushK(f, 1760, 0.0012), { fov: 52 });
const S6c = (f: number) => dolly([-12, 2.5, 24], [-12, 1.8, 14], pushK(f, 1960, 0.0018, 0.004, 30), { fov: 46 });
// S7 consequence: the museum + the newspaper headline board in front of it
const S7a = (f: number) => dolly([24, 3.5, 54], [24, 2.5, 43], pushK(f, 2185, 0.0015), { fov: 48 });
const S7b = (f: number) => dolly([24, 2.8, 48.5], [24, 2, 43.5], pushK(f, 2330, 0.002, 0.005, 30), { fov: 44 });
// S8 callback: low camera looking up at the sky over the house, then down to Mrs. Crouch
// and Allen looking up as one last chunk drifts down
const S8a = (f: number) => dolly([0, 2.2, 10], [0, 8, -12], pushK(f, 2483, 0.0012), { fov: 50 });
const S8b = (f: number) => dolly([0, 2, 2], [0, 1.8, -11], pushK(f, 2580, 0.002, 0.005, 30), { fov: 44 });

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
    { f: 442, s: S3a },
    { f: 700, dur: 28, s: S3b },
  ],
  4: [
    { f: 1066, s: S4a },
    { f: 1180, dur: 28, s: S4b },
  ],
  5: [
    { f: 1340, s: S5a },
    { f: 1420, dur: 28, s: S5b },
  ],
  6: [
    { f: 1513, s: S6a },
    { f: 1760, dur: 30, s: S6b },
    { f: 1960, dur: 30, s: S6c },
  ],
  7: [
    { f: 2185, s: S7a },
    { f: 2330, dur: 28, s: S7b },
  ],
  8: [
    { f: 2483, s: S8a },
    { f: 2580, dur: 28, s: S8b },
  ],
};

// impact kicks: the first meat hitting the ground. Flip sign every frame, decay over 7 f.
const KICKS: [number, number][] = [
  [HIT / FPS, 0.6],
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
