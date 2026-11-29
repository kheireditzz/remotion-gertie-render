// Timeline of the Gertie short — "The Bridge That Danced Itself to Death" (Tacoma Narrows 1940).
// Vertical 9:16, 1080x1920, 30 fps, 2459 frames (81.936 s voice). Shots timed to the voice words
// (~/gertie-short/voice/words.json); camera grammar from the bridge short: continuous slow push-ins,
// symmetric ease-in-out glides ~23 f, big reframes are cuts, impacts are 7-frame kicks that flip sign
// every frame, no hand-held float. Every visual reaction lands 0-3 f before its word.
// Deck axis = Z (towers at z = +/-42, midspan between them). Deck top y = 0, water y = -12.
export const FPS = 30;
export const TOTAL = 2459;
export const D0 = 0; // deck level (m)
export const TOWER_Z = 42;
export const WATER_Y = -12;
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
const lin = (pts: [number, number][], x: number) => {
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
  }
  return pts[pts.length - 1][1];
};

// ---------------- story physics (tau = story time in seconds) ----------------
export const BOUNCE_START = 15.06; // "From day one, it moved"
export const TWIST_START = 32.1;   // "Instead of rising and falling, the deck began to twist"
export const TWIST_WORD = 34.24;   // "twist."
export const SWAP = 38.0;          // "swapped, every five seconds"
export const COLLAPSE = 44.0;      // "a six-hundred-foot section tore loose" (45.02) — the fall starts just before
export const FALL_WORD = 45.76;    // "fell into Puget Sound"
export const LUCKILY = 47.54;
export const UNLUCKILY = 49.34;
export const TUBBY = 50.72;
export const BITE = 54.52;         // "Tubby bit his hand"
export const SWING_WORD = 57.9;    // "pushing a swing"
export const FLUTTER = 69.88;      // "aeroelastic flutter"

/** midspan shape: 0 at the towers, 1 at midspan (z = 0) */
export const spanShape = (z: number) => {
  if (z <= -TOWER_Z || z >= TOWER_Z) return 0;
  return Math.sin((Math.PI * (z + TOWER_Z)) / (2 * TOWER_Z));
};
/** vertical gallop before the twist: grows from BOUNCE_START, ~2.5 s period, up to 0.9 m at midspan */
export const bounceAmp = (tau: number) => (tau < BOUNCE_START ? 0 : 0.9 * smooth((tau - BOUNCE_START) / 5));
export const bounceY = (z: number, tau: number) => bounceAmp(tau) * spanShape(z) * Math.sin((2 * Math.PI * tau) / 2.5);
/** torsional twist: ramps up after TWIST_START, swings with a 10 s period (swaps every 5 s), peak ~0.55 rad */
export const twistAmp = (tau: number) => (tau < TWIST_START ? 0 : 0.55 * smooth((tau - TWIST_START) / 11));
export const twistAt = (z: number, tau: number) =>
  twistAmp(tau) * spanShape(z) * Math.sin((2 * Math.PI * (tau - TWIST_START)) / 10) * (1 - 0.85 * collapseU(tau));
/** collapse: midspan sections (|z| < 21) tear loose at COLLAPSE and fall 12 m to the water over ~3 s */
export const collapseU = (tau: number) => clamp01((tau - COLLAPSE) / 3);
export const isFalling = (z: number) => Math.abs(z) < 21;
export const fallY = (tau: number) => 12 * collapseU(tau) ** 2;
export const sunk = (tau: number) => tau >= COLLAPSE + 6; // fallen sections are under the water by then
/** deck vertical position + roll at (z, tau): bounce + twist, plus the fall for the collapsing section */
export const deckPose = (z: number, tau: number): { y: number; roll: number } => {
  const y = bounceY(z, tau) * (1 - collapseU(tau));
  const roll = twistAt(z, tau);
  if (isFalling(z) && tau >= COLLAPSE) {
    const u = collapseU(tau);
    return { y: y - fallY(tau), roll: roll + u * 0.9 * (z >= 0 ? 1 : -1) };
  }
  return { y, roll };
};

/** swing angle for the shore swing (shot 6): the kid pumps it like the wind pumped the bridge */
export const swingAngle = (tau: number) => 0.45 * Math.sin((2 * Math.PI * tau) / 2.4);
export const SWING_PIVOT: V3 = [0, 3.4, 124];
export const swingSeat = (tau: number): V3 => {
  const a = swingAngle(tau);
  return [SWING_PIVOT[0], SWING_PIVOT[1] - 2.5 * Math.cos(a), SWING_PIVOT[2] + 2.5 * Math.sin(a)];
};

export type GertieState = { tau: number; twist: number; collapse: number; sunk: boolean };
export const gertieState = (tau: number): GertieState => ({
  tau, twist: twistAmp(tau), collapse: collapseU(tau), sunk: sunk(tau),
});

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type Crowd = "panic" | "street" | "bounce" | "twist" | "deadpan" | "explain" | "newbridge" | "callback";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
// chapter boundaries from words.json (first word of each chapter, frames at 30 fps)
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 226, light: "day", crowd: "panic", tau: (t) => 40 + t * 0.25 }, // hook: flash-forward, the deck already twisting hard
  { id: 2, a: 226, b: 623, light: "day", crowd: "street", tau: (t) => t },
  { id: 3, a: 623, b: 963, light: "day", crowd: "bounce", tau: (t) => t },
  { id: 4, a: 963, b: 1426, light: "day", crowd: "twist", tau: (t) => t },
  { id: 5, a: 1426, b: 1660, light: "day", crowd: "deadpan", tau: (t) => 40 + (t - 47.54) * 0.25 }, // deadpan is a flashback: the car + Tubby on the still-twisting deck just before the fall (the collapse is at tau 44+, so a live tau would show sunken deck and no car)
  { id: 6, a: 1660, b: 2136, light: "day", crowd: "explain", tau: (t) => t },
  { id: 7, a: 2136, b: 2296, light: "day", crowd: "newbridge", tau: (t) => t },
  { id: 8, a: 2296, b: TOTAL, light: "golden", crowd: "callback", tau: (t) => t },
];
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 2: 8, 5: 8, 6: 8, 7: 8, 8: 8 };
export const FLASH_AT = 226;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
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
const zoom = (pos: V3, look: V3, fov: number, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos, look, fov: (360 / Math.PI) * Math.atan(Math.tan((fov * Math.PI) / 360) * k), ...rest });

// ---- framings (vertical 9:16: subjects centred, cameras close, wides centred over the deck) ----
// shot 1 (hook): low on the deck, the twisted midspan bears down the lens
const S1a = (f: number) => dolly([0, 2.5, 52], [0, 3, 0], pushK(f, 0, 0.002), { fov: 50 });
const S1b = (f: number) => dolly([2, 2.2, 44], [0, 3.5, -4], pushK(f, 110, 0.002, 0.006, 35), { fov: 46, roll: -0.04 });
// shot 2 (setting): aerial of the whole bridge over Puget Sound, then a closer deck shot
const S2a = (f: number) => zoom([26, 34, 88], [0, 4, -10], 50, pushK(f, 226, 0.0012));
const S2b = (f: number) => dolly([12, 9, 58], [0, 2, -8], pushK(f, 430, 0.0015, 0.005, 35), { fov: 46 });
// shot 3 (escalation): low on the bouncing deck with the cars, then the engineers on the shore
const S3a = (f: number) => dolly([0, 2.2, 34], [0, 1.5, -18], pushK(f, 623, 0.0015), { fov: 50, roll: 0.03 });
const S3b = (f: number) => dolly([0, 2.4, 132], [0, 1.5, 119], pushK(f, 800, 0.0015), { fov: 46 }); // face the engineers on the shore (bridge behind them); centred so both engineers sit inside the frame
// shot 4 (snap): twist close-up on the deck edge, collapse wide, Coatsworth crawling CU
const S4a = (f: number) => dolly([6, 5, 20], [0, 1.5, -2], pushK(f, 963, 0.0015), { fov: 44, roll: 0.04 }); // high + centred between suspenders: the old lens stood 1.5 m from a suspender rod, which filled the frame edge as a black bar
const S4b = (f: number) => dolly([30, 16, 68], [0, -2, 0], pushK(f, 1290, 0.0012), { fov: 50 }); // cut on "At eleven o'clock" (1292)
const S4c = (f: number) => dolly([3.5, 1.6, -1], [0, 0.6, -9], pushK(f, 1200, 0.002), { fov: 42, roll: -0.03 }); // Coatsworth crawling (1208)
const S4d = (f: number) => dolly([26, 14, 60], [0, -4, 0], pushK(f, 1350, 0.0015), { fov: 48 }); // the section falls (1351 "tore loose")
// shot 5 (deadpan): Tubby in the car on the tilted deck, professor reaching in
const S5a = (f: number) => dolly([5.5, 2.6, 2], [1.4, 1.1, -8], pushK(f, 1426, 0.0012), { fov: 44, roll: -0.03 }); // centred on the car (x 1.8): the old lens looked at x 0, so the car — 1.8 m off-axis in a 24 deg horizontal FOV — filled the frame edge and the cast fell outside it
const S5b = (f: number) => dolly([0, 2.0, 0], [1.4, 1.0, -8], pushK(f, 1560, 0.0015, 0.004, 30), { fov: 42 }); // centred on "Tubby bit his hand" (1636)
// shot 6 (explanation): the swing on the shore (analogy), then a wide of the twisting deck
const S6a = (f: number) => dolly([4, 2.4, 131], [0, 2.2, 124], pushK(f, 1660, 0.0018), { fov: 42 });
const S6b = (f: number) => dolly([24, 14, 58], [0, 1, 0], pushK(f, 1880, 0.0012), { fov: 48 }); // cut on "The bridge's own twisting" (1823)
// shot 7 (consequence): the new bridge — open truss deck, wind passing through
const S7a = (f: number) => dolly([20, 12, 70], [0, 4, 0], pushK(f, 2136, 0.0015), { fov: 48 });
// shot 8 (callback): golden water, the wreck below sheltering fish
const S8a = (f: number) => dolly([10, 7, 42], [0, -8, 0], pushK(f, 2296, 0.0012), { fov: 50 });
const S8b = (f: number) => dolly([6, 3, 118], [0, 1.5, 100], pushK(f, 2390, 0.0015), { fov: 46 }); // shore folk, golden

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 110, dur: 32, s: S1b },
  ],
  2: [
    { f: 226, s: S2a },
    { f: 430, dur: 24, s: S2b },
  ],
  3: [
    { f: 623, s: S3a },
    { f: 800, dur: 24, s: S3b },
  ],
  4: [
    { f: 963, s: S4a },
    { f: 1200, cut: true, s: S4c }, // cut to Coatsworth crawling (1208)
    { f: 1290, cut: true, s: S4b }, // cut to the wide on "At eleven o'clock" (1292)
    { f: 1350, dur: 20, s: S4d }, // glide closer as the section tears loose (1351)
  ],
  5: [
    { f: 1426, s: S5a },
    { f: 1560, dur: 24, s: S5b },
  ],
  6: [
    { f: 1660, s: S6a },
    { f: 1880, cut: true, s: S6b }, // cut to the twisting deck wide
  ],
  7: [{ f: 2136, s: S7a }],
  8: [
    { f: 2296, s: S8a },
    { f: 2390, dur: 24, s: S8b },
  ],
};

// impact kicks: the twist snap, the cable slip, the collapse, the splash.
const KICKS: [number, number][] = [
  [TWIST_WORD, 0.7], [38.0, 0.6], [COLLAPSE, 1.2], [FALL_WORD, 1.6], [BITE, 0.5],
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

// ---------------- lens: depth of field ----------------
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [
  { f: 0, cInf: 14, focus: () => [0, 3, 0] }, // hook: the twisting deck sharp
  { f: 226, cInf: 0 }, // setting aerial (establishing)
  { f: 430, cInf: 10, focus: () => [0, 2, -8] }, // deck + cars
  { f: 623, cInf: 12, focus: () => [0, 1.5, -18] }, // bouncing deck
  { f: 800, cInf: 10, focus: () => [0, 1.5, 120] }, // engineers on the shore (the old focus at z 70 left them 50 m out of focus — brown blobs)
  { f: 963, cInf: 14, focus: () => [0, 2, 0] }, // twist CU
  { f: 1200, cInf: 14, focus: () => [0, 0.6, -9] }, // Coatsworth crawling
  { f: 1290, cInf: 0 }, // collapse wide
  { f: 1426, cInf: 16, focus: () => [1.4, 1.2, -8] }, // Tubby in the car: faces sharp
  { f: 1660, cInf: 14, focus: () => [0, 2.2, 124] }, // swing CU
  { f: 1880, cInf: 0 }, // twisting deck wide
  { f: 2136, cInf: 0 }, // new bridge wide
  { f: 2296, cInf: 8, focus: () => [0, -8, 0] }, // wreck under the water
  { f: 2390, cInf: 10, focus: () => [0, 1.5, 100] }, // shore folk golden
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
export const focusAt = (id: number, f: number): V3 => {
  const d = dofAt(f);
  return d.focus ? d.focus(f) : camAt(id, f).look;
};

export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [];
