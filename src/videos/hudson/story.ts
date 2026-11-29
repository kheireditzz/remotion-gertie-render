// Timeline of the Hudson short — "The Plane That Landed on a River" (Miracle on the Hudson, 15 Jan 2009).
// Vertical 9:16, 1080x1920, 30 fps, 2318 frames (77.256 s voice, ~/cartoon-shorts-10/hudson/voice/words.json).
// Camera grammar from the bridge short: continuous slow push-ins, smootherstep glides ~23 f, big reframes
// are cuts, impacts are 7-frame kicks that flip sign every frame, no hand-held float.
// Every visual reaction lands 0-3 f before its word.
// World axis: the Hudson River runs along Z (water y = 0), Manhattan skyline on the east bank (x > 38),
// New Jersey on the west bank (x < -38). The plane flies south (+z) along the river.
export const FPS = 30;
export const TOTAL = 2318;
export const D0 = 0; // water level (m)
export const RIVER_HALF = 30; // half-width of the river (m)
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
export const TAKEOFF = 8.24;   // "lifts off" (words.json)
export const GEESE = 19.54;    // "flock" — the plane flies into the Canada geese
export const STRIKE = 21.02;   // "Birds slam into both engines"
export const ENGINES_DIE = 22.54; // "both die"
export const TURN = 29.46;     // "Sully turns south, over the Hudson"
export const TOUCHDOWN = 34.22; // "sets the jet down on the water"
export const FLOATS = 37.5;    // "The plane floats"
export const WINGS = 41.54;    // "Passengers step onto the wings"
export const LUCKILY = 42.24;
export const UNLUCKILY = 45.8; // "the plane was sinking"
export const FERRIES = 63.24;  // "Ferries arrived within minutes"
export const STONE = 59.64;    // "Like skipping a stone across a pond"

/** plane position along the flight: runway z=-150, climbs to ~45 m, geese at z=-70, glides south
 *  down the river and touches down at z=0, then floats and slowly sinks. */
export const planePos = (tau: number): V3 => {
  if (tau < TAKEOFF) return [0, 0, -150 + (tau / TAKEOFF) * 10]; // taxi / takeoff roll
  if (tau < GEESE) { // climb: z -140 -> -70, y 0 -> 45
    const u = smooth((tau - TAKEOFF) / (GEESE - TAKEOFF));
    return [0, 45 * u, -140 + 70 * u];
  }
  if (tau < TOUCHDOWN) { // glide south, losing height: z -70 -> 0, y 45 -> 0.6
    const u = (tau - GEESE) / (TOUCHDOWN - GEESE);
    return [0, 45 * Math.pow(1 - u, 1.25) + 0.6 * u, -70 + 70 * u];
  }
  if (tau < UNLUCKILY) return [0, 0.6, (tau - TOUCHDOWN) * 0.45]; // floats, drifts slowly south
  if (tau < FERRIES) { // sinking: y 0.6 -> -0.9, drifts to z ~ 10
    const u = smooth((tau - UNLUCKILY) / (FERRIES - UNLUCKILY));
    return [0, 0.6 - 0.9 * u, 5.6 + 4.4 * u];
  }
  return [0, -0.3, 10];
};
/** nose pitch (rad, + = nose up) and bank roll (rad) */
export const planePitch = (tau: number) => {
  if (tau < TAKEOFF) return 0.02;
  if (tau < GEESE) return 0.21 * smooth((tau - TAKEOFF) / 2); // climb attitude
  if (tau < TOUCHDOWN - 1.2) return -0.10; // glide, nose slightly down
  if (tau < TOUCHDOWN) return lin([[TOUCHDOWN - 1.2, -0.10], [TOUCHDOWN, 0.14]], tau); // flare: nose up, tail first
  return 0.14 - 0.10 * smooth((tau - TOUCHDOWN) / 6); // settles onto the water
};
export const planeRoll = (tau: number) => {
  if (tau < TURN) return 0;
  if (tau < TURN + 3) return -0.16 * Math.sin((Math.PI * (tau - TURN)) / 6); // gentle bank into the turn south
  return 0;
};
/** engine smoke: 0 until the strike, ramps up as both engines die, fades once on the water */
export const smokeU = (tau: number) => tau < STRIKE ? 0 : tau < TOUCHDOWN ? smooth((tau - STRIKE) / 3) : Math.max(0, 1 - (tau - TOUCHDOWN) / 4);
/** ferry distance from the plane: holds off-river until FERRIES, then closes in over ~8 s */
export const ferryU = (tau: number) => clamp01((tau - FERRIES) / 8);
/** geese flock: visible from just before the strike until just after, crossing the flight path */
export const geeseU = (tau: number) => tau < GEESE - 1.5 || tau > STRIKE + 2 ? 0 : 1;

export type HudsonState = { plane: V3; pitch: number; roll: number; smoke: number; ferry: number; geese: number };
export const hudsonState = (tau: number): HudsonState => ({
  plane: planePos(tau), pitch: planePitch(tau), roll: planeRoll(tau),
  smoke: smokeU(tau), ferry: ferryU(tau), geese: geeseU(tau),
});

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type Crowd = "wings" | "airport" | "geese" | "glide" | "deadpan" | "explain" | "ferry" | "callback" | "none";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
// chapter boundaries from words.json (first word of each chapter, frames at 30 fps)
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 130, light: "day", crowd: "wings", tau: (t) => 33.5 + t * 0.2 }, // hook: flash-forward, the jet already down on the river, passengers on the wings
  { id: 2, a: 130, b: 533, light: "day", crowd: "airport", tau: (t) => t },
  { id: 3, a: 533, b: 884, light: "day", crowd: "geese", tau: (t) => t },
  { id: 4, a: 884, b: 1267, light: "day", crowd: "glide", tau: (t) => t },
  { id: 5, a: 1267, b: 1462, light: "day", crowd: "deadpan", tau: (t) => t },
  { id: 6, a: 1462, b: 1897, light: "day", crowd: "explain", tau: (t) => t },
  { id: 7, a: 1897, b: 2056, light: "day", crowd: "ferry", tau: (t) => t },
  { id: 8, a: 2056, b: TOTAL, light: "golden", crowd: "callback", tau: (t) => t },
];
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 2: 8, 3: 8, 4: 8, 5: 8, 6: 8, 7: 8, 8: 8 };
export const FLASH_AT = 130;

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
const zoom = (pos: V3, look: V3, fov: number, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos, look, fov: (360 / Math.PI) * Math.atan(Math.tan((fov * Math.PI) / 360) * k), ...rest });

// ---- framings (vertical 9:16: subjects centred, cameras close) ----
// shot 1 (hook): low over the water, the floating jet + passengers on the wings bear down on the lens
const S1a = (f: number) => dolly([7, 2.6, 26], [0, 1.5, 2], pushK(f, 0, 0.002), { fov: 50 });
const S1b = (f: number) => dolly([5, 2.0, 18], [0, 1.2, 2], pushK(f, 65, 0.002, 0.006, 35), { fov: 46, roll: -0.03 });
// shot 2 (setting): aerial of NYC + the river, then the takeoff roll, then Sully + Skiles by the runway
const S2a = (f: number) => zoom([34, 58, 40], [0, 8, -80], 50, pushK(f, 130, 0.0012));
const S2b = (f: number) => dolly([16, 5, -108], [0, 6, -142], pushK(f, 300, 0.0015, 0.005, 35), { fov: 48 });
const S2c = (f: number) => dolly([9, 2.2, -128], [5, 1.6, -136], pushK(f, 400, 0.002), { fov: 42, roll: 0.03 }); // Sully + Skiles beside the runway, plane climbing behind them
// shot 3 (escalation): the jet climbing, geese crossing its path, then the smoking engines CU
const S3a = (f: number) => dolly([16, 46, -28], [0, 44, -68], pushK(f, 533, 0.0015), { fov: 50 });
const S3b = (f: number) => dolly([10, 40, -48], [0, 42, -70], pushK(f, 620, 0.002, 0.006, 30), { fov: 42, roll: -0.035 }); // centred on the strike (586)
const S3c = (f: number) => dolly([6, 42, -58], [0, 43, -70], pushK(f, 700, 0.0015), { fov: 38 }); // engine smoke CU on "both die" (676)
// shot 4 (snap): the glide wide, the touchdown low over the water, passengers stepping onto the wings
const S4a = (f: number) => dolly([22, 16, 44], [0, 10, -20], pushK(f, 884, 0.0015), { fov: 50 });
const S4b = (f: number) => dolly([9, 2.0, 24], [0, 1.0, 0], pushK(f, 1000, 0.002, 0.006, 35), { fov: 48, roll: 0.04 }); // centred on touchdown (1027)
const S4c = (f: number) => dolly([6, 3.0, 15], [0, 1.2, 2], pushK(f, 1150, 0.0018), { fov: 44, roll: -0.03 }); // wings + slides on "step onto the wings" (1246)
// shot 5 (deadpan): passengers standing on the wings, "Luckily... Unluckily..." — the jet visibly lower in the water
const S5a = (f: number) => dolly([5.5, 2.4, 16], [0, 1.0, 4], pushK(f, 1267, 0.0018), { fov: 44, roll: -0.03 });
// shot 6 (explanation): Sully on the wing, then the stone-skipping analogy over the river
const S6a = (f: number) => dolly([4.5, 2.2, 13], [0, 1.4, 6], pushK(f, 1462, 0.002), { fov: 42 });
const S6b = (f: number) => dolly([10, 3.5, 34], [0, 0.5, 22], pushK(f, 1750, 0.0015), { fov: 48, roll: 0.03 }); // stone skips on "skipping a stone" (1789)
// shot 7 (consequence): the ferry closes in on the floating jet
const S7a = (f: number) => dolly([14, 4.5, 34], [0, 1.0, 8], pushK(f, 1897, 0.0015), { fov: 48 });
const S7b = (f: number) => dolly([8, 2.8, 22], [0, 1.0, 8], pushK(f, 1980, 0.002), { fov: 44 });
// shot 8 (callback): golden aerial, the jet + ferries below, geese flying home in a V overhead
const S8a = (f: number) => zoom([0, 22, 58], [0, 4, 0], 48, pushK(f, 2056, 0.0012));
const S8b = (f: number) => dolly([8, 10, 40], [0, 2, 4], pushK(f, 2200, 0.0015), { fov: 46 });

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 65, dur: 32, s: S1b },
  ],
  2: [
    { f: 130, s: S2a },
    { f: 300, dur: 24, s: S2b }, // takeoff roll on "lifts off" (247)
    { f: 400, cut: true, s: S2c }, // cut to Sully + Skiles on "At the controls" (379)
  ],
  3: [
    { f: 533, s: S3a },
    { f: 620, dur: 24, s: S3b },
    { f: 700, cut: true, s: S3c },
  ],
  4: [
    { f: 884, s: S4a },
    { f: 1000, cut: true, s: S4b },
    { f: 1150, dur: 24, s: S4c },
  ],
  5: [{ f: 1267, s: S5a }],
  6: [
    { f: 1462, s: S6a },
    { f: 1750, cut: true, s: S6b },
  ],
  7: [
    { f: 1897, s: S7a },
    { f: 1980, dur: 24, s: S7b },
  ],
  8: [
    { f: 2056, s: S8a },
    { f: 2200, dur: 24, s: S8b },
  ],
};

// impact kicks: the bird strike, the touchdown + splash. Start on the first frame at/after the event,
// flip sign every frame, decay to 0 in 7 f.
const KICKS: [number, number][] = [
  [STRIKE, 0.8], // birds slam into both engines ("Birds slam", words.json 21.02 s)
  [TOUCHDOWN, 1.2], // the jet sets down on the water (34.22 s)
  [TOUCHDOWN + 0.4, 0.8], // splash crown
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

// ---------------- lens: depth of field + foreground framing ----------------
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
const planeAt = (f: number): V3 => { const p = planePos(f / FPS); return [p[0], p[1] + 1, p[2]]; };
export const DOF: Dof[] = [
  { f: 0, cInf: 14, focus: () => [0, 1.2, 2] }, // hook: the floating jet sharp, river soft
  { f: 130, cInf: 0 }, // setting aerial (establishing)
  { f: 300, cInf: 10, focus: () => [0, 6, -142] }, // takeoff roll
  { f: 400, cInf: 14, focus: () => [5, 1.6, -136] }, // Sully + Skiles CU
  { f: 533, cInf: 0 }, // climbing jet wide
  { f: 700, cInf: 14, focus: planeAt }, // smoking engines CU
  { f: 884, cInf: 0 }, // glide wide
  { f: 1000, cInf: 12, focus: () => [0, 1, 0] }, // touchdown
  { f: 1150, cInf: 12, focus: () => [0, 1.2, 2] }, // wings MS
  { f: 1267, cInf: 16, focus: () => [0, 1.0, 4] }, // deadpan: faces sharp, river soft
  { f: 1462, cInf: 14, focus: () => [0, 1.4, 6] }, // Sully on the wing
  { f: 1750, cInf: 8 }, // stone skipping wide
  { f: 1897, cInf: 10, focus: () => [0, 1.0, 8] }, // ferry MS
  { f: 2056, cInf: 5 }, // golden callback: mild, focus = look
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

/** near framing objects: visible while a <= f < b; kit = a GLB name accepted by build.ts prop() */
export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number };
// Vertical: no foreground framing objects — the 9:16 frame is too narrow for edge dressing.
export const FOREGROUND: Fg[] = [];
