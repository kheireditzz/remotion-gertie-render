// Demo 10 s — "The Blacksmith Who Folded Steel 2,000 Times" (Japan 1843).
// Vertical 9:16, 720x1280, 30 fps, 300 frames (10.00 s).
// Voice Miles EN speed 145, 30 kata (words.json: 31 heard, last word
// "mid-air." ends 8.56 s; mix padded to 10.00 s with march + SFX tail).
// Golden hour throughout (lightAt = "golden"): warm key + cool fill + warm
// rim, god rays through the workshop window, bloom threshold 1.0 (only the
// glowing steel + forge fire + sun bloom).
// Shots (cut on the narration, every hold creeps, no shake):
//   S1 wide   f0-30    — the whole smithy + village green (hook: hammer up,
//                        glowing steel on the anvil, forge fire behind)
//   S2 medium f30-150  — blacksmith 60-70% of frame, slow push-in, hammer
//                        strikes land on the beat (see STRIKE_FRAMES)
//   S3 macro  f150-300 — hammer + white-hot steel on the anvil, sparks on
//                        every strike, "white-hot" / "sharp" / "silk" land here
// WORLD LAYOUT (metres, y=0 ground, camera looks north, -z):
// - Open smithy shed centred on the origin: anvil (0.4, 0, 0.3), blacksmith
//   (-0.35, 0, 0.95) facing the camera (south, 0.99 m from the anvil so the
//   drawn hammer head lands on the anvil's edge), stone forge with fire
//   (-3.2, 0, -2.5), workbench (2.5, 0, -2), tool wall north (z=-4),
//   timber posts + roof (x -5..4, z -4.5..2, h 3.2), open south + east.
// - Village green around it: 6 timber houses, MANY trees/bushes/rocks,
//   real grass-blade tufts, 8 villagers watching/working in the yard,
//   golden sky + puff clouds + god rays + dust motes.
// RIG CHECK (every script action: BISA):
// - "folded steel two thousand times" -> the steel bar on the anvil is
//   folded: the hammer strikes, the bar glows, sparks fly each hit — BISA
//   (hammer prop ["hammer", k], spark fx on STRIKE_FRAMES, glowing HDR steel).
// - "hammered it white-hot" -> steel emissive HDR (2.2,0.55,0.12) + bloom,
//   forge fire HDR + smoke rising — BISA.
// - "a blade so sharp it could cut silk" -> macro on the glowing blade
//   edge + sparks; a silk ribbon cutaway is NOT staged (no silk prop in the
//   kit) — sharpness is carried by the glowing edge + sparks + narration.
//   (Dicatat jujur di DEMO_NOTES.md — demo 10 s, bukan video tayang.)
// Karakter TETAP stickman 2D (kepala 35%, outline #111); realisme penuh
// untuk DUNIA/BENDA/CAHAYA (ADAPTASI.md). Kostum pandai besi: apron kulit
// (jacket coklat tua + belt) + cap + palu, dari character sheet (Pekerja:
// hammer prop; apron = leather jacket + belt, pola sheet maks 3 warna).
// NOTE: this file keeps the Pattimura-era export names (HOOK_END, THOMAS,
// pattAt, ...) so cast.ts / world.ts / build.ts (copied from pattimura-easy)
// keep compiling; the demo values are mapped to the demo beats below.
export const FPS = 30;
export const TOTAL = 300; // 10.00 s
export const D0 = 0;
export const GATE_X = -30; // unused in the demo (kept for import compat)
export const FLAG_X = 30; // unused in the demo
export const FLAG_Z = 10; // unused in the demo
export const SIGN_X = -70; // unused in the demo
export const ARSENAL_X = 28; // unused in the demo
export const ENDCARD_START = 10000; // demo: NO end card, NO subscribe CTA
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- story beats (frames at 30 fps, from words.json) ----------------
export const HOOK_END = 82;    // "impossible." ends 2.74 s
export const YEAR = 8;         // "1843," 0.28 s
export const MALUKU = 39;      // "blacksmith" 1.30 s
export const SPICE = 70;       // "impossible." 2.34 s
export const THOMAS = 94;      // "He" 3.14 s — the folding begins
export const SANIRI_DAY = 97;  // "folded" 3.22 s
export const NAME = 113;       // "two" 3.76 s
export const MORNING = 136;    // "times," 4.52 s
export const WALL = 154;       // "hammered" 5.14 s — macro cut lands here
export const FALL_WORD = 163;  // "white" 5.42 s — the steel is white-hot
export const RESIDENT = 185;   // "and" 6.18 s
export const MARTHA = 193;     // "blade" 6.44 s
export const DUTCH300 = 208;   // "sharp" 6.92 s
export const EMPTY = 226;      // "cut" 7.54 s
export const HABIS = 232;      // "silk" 7.74 s
export const WIPE = 246;       // "mid-air." 8.20 s
export const LUCKILY = 246;    // (compat) end of the narration
export const UNLUCKILY = 246;  // (compat)
export const IMAGINE = 154;    // (compat) "hammered"
export const ONE_FORT = 163;   // (compat) "white-hot"
export const THAT_IS = 193;    // (compat) "blade"
export const ARREST = 226;     // (compat) "cut"
export const BETRAYED = 246;   // (compat)
export const AGE34 = 246;      // (compat)
export const NAME_LIVES = 246; // (compat)
export const YEARS156 = 246;   // (compat)
export const TODAY = 246;      // (compat)
export const CTA = 10000;      // demo: no CTA

// ---------------- hammer strikes ----------------
// Strike cycle: 24 f, starting f40. The hammer raises slowly (18 f) then
// slams fast (6 f); k = 1 (struck) on the impact frame. SFX clangs + spark
// bursts are synced to these exact frames (make-mix.py + cast.ts sparkFx).
export const STRIKE_FRAMES = [63, 87, 111, 135, 159, 183, 207, 231, 255, 279];
export const STRIKE_PERIOD = 24;
export const STRIKE_START = 40;
/** hammer prop value 0 (raised) .. 1 (struck) for frame f */
export const hammerK = (f: number): number => {
  if (f < STRIKE_START) return 0.12; // hammer held ready, slightly raised
  const cyc = ((f - STRIKE_START) % STRIKE_PERIOD) / STRIKE_PERIOD;
  if (cyc < 0.7) return 0.12 * (cyc / 0.7); // slow raise
  return 0.12 + 0.88 * ((cyc - 0.7) / 0.26); // fast slam, k=1 at cyc 0.96
};
export const isStrikeFrame = (f: number): boolean => STRIKE_FRAMES.includes(f);

// ---------------- animated world state ----------------
export const FLASHES: number[] = [];
export const flashAt = (_f: number): number => 0;
export const fogAt = (_f: number): number => 0;
export const rainAt = (_f: number): number => 0;
export const gateOpenAt = (_f: number): number => 0;
export const flagDropAt = (_f: number): number => 0;
/** forge fire: glows from f30 (after the wide establishes the smithy) */
export const emberAt = (f: number): number => (f < 30 ? 0.4 : 1);
export const islandAt = (_i: number, _f: number): number => 0;

// ---------------- blacksmith position ----------------
export const SMITH_X = -0.35;
export const SMITH_Z = 0.95;
export const ANVIL_X = 0.4;
export const ANVIL_Z = 0.3;
export type PattState = { x: number; y: number; z: number; onRock: boolean };
export const pattAt = (_f: number): PattState => ({ x: SMITH_X, y: 0, z: SMITH_Z, onRock: false });
export const pattPhase = (_f: number): number => 0;

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night" | "silver";
export type Crowd = "hook" | "setting" | "saniri" | "assault" | "beetjes" | "snap" | "analogy" | "consequence" | "callback" | "wide" | "medium" | "macro";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 30, light: "golden", crowd: "wide", tau: (t) => t },
  { id: 2, a: 30, b: 150, light: "golden", crowd: "medium", tau: (t) => t },
  { id: 3, a: 150, b: TOTAL, light: "golden", crowd: "macro", tau: (t) => t },
];
export const XFADE: Record<number, number> = { 2: 8, 3: 8 };

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
/** golden hour for the whole demo — one light, no mid-shot pop */
export const lightAt = (_f: number): Light => "golden";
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

// S1 wide (f0-30): the whole smithy + village green. Low angle, slow push-in.
// Camera south-east of the shed, looking north-west at the anvil + forge.
const S1 = (f: number) => dolly([5.5, 3.2, 11], [0, 1.2, -1], pushK(f, 0, 0.0015), { fov: 52 });
// S2 medium (f30-150): blacksmith ~65% of frame height. Camera ~3.9 m away,
// low angle, slow push-in following the hammer rhythm.
const S2 = (f: number) => dolly([1.6, 1.8, 4.0], [-0.3, 1.3, 0.3], pushK(f, 30, 0.0012), { fov: 46 });
// S3 macro (f150-300): hammer + white-hot steel on the anvil.
// V2 FIX (parent 5 Des 2026 ~19:42 WIB — v1 macro RUSAK: karakter + palu
// TIDAK ADA di frame, cuma landasan statis): camera pulled BACK + EAST and
// the look point moved WEST so the smith's torso + arm + hammer AND the
// hammer-steel contact point are ALL in frame for the whole macro.
// Verified numerically BEFORE the re-render (three.js projection):
// f150: head (181,317), torso (186,668), hand (381,630), bar (483..658, 748..778),
// spark (566,747); f299 (push-in 0.928): head (166,290), bar right (684,790) —
// still inside. Forge fire also in frame left (223,596) for depth.
const S3 = (f: number) => dolly([2.8, 1.6, 3.6], [-0.15, 1.05, 0.5], pushK(f, 150, 0.0005), { fov: 44 });

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1 }],
  2: [{ f: 30, s: S2 }],
  3: [{ f: 150, s: S3 }],
};

// Impact kick: a tiny 3-frame flip on each hammer strike (the ONLY shake
// allowed by the skill — a deliberate impact kick, decaying over 7 f).
const KICKS: [number, number][] = STRIKE_FRAMES.map((f) => [f / FPS, 0.35] as [number, number]);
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

export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [{ f: 0, cInf: 0 }];
export const dofAt = (_f: number) => ({ cInf: 0, focus: undefined as ((f: number) => V3) | undefined });
export const focusAt = (id: number, f: number): V3 => camAt(id, f).look;

export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [];
