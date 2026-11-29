// Timeline of the Chicago short — "The Fire That Ate a City (and the Cow That Didn't Start It)"
// (Great Chicago Fire, 1871). Vertical 9:16, 1080x1920, 30 fps, 2469 frames (82.3 s voice).
// Shots timed to the voice words (~/cartoon-shorts-10/chicago-fire/voice/words.json); camera grammar
// from the bridge short: continuous slow push-ins, symmetric ease-in-out glides ~23 f, big reframes
// are cuts, impacts are 7-frame kicks that flip sign every frame, no hand-held float.
// Every visual reaction lands 0-3 f before its word.
// Street axis = Z (DeKoven Street runs z -70..+70, houses on both sides at |x| ~ 11-15, the O'Leary
// barn at z = -32). The wind blows from the south-west, pushing the fire toward +z and +x.
export const FPS = 30;
export const TOTAL = 2469;
export const D0 = 0; // street level (m)
export const BARN: V3 = [0, 0, -32]; // the O'Leary barn on DeKoven Street
export const CAMPFIRE_POS: V3 = [0, 0, 10]; // the analogy campfire (shot 6), street centre
export const TOWER_POS: V3 = [7, 0, -18]; // the Water Tower (shot 7, the one building that survived)
export const SKY_POS: V3 = [-9, 0, -34]; // the first skyscraper (shot 7)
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
// word onsets from words.json (s)
export const SPARK = 17.6;     // "a spark found it" — the fire starts in the barn
export const WRONG = 23.8;     // "the wrong address"
export const GONE = 25.96;     // "the barn was gone"
export const WIND = 27.06;     // "A strong wind pushed the flames"
export const EMBERS = 29.3;    // "Embers flew ahead"
export const BURNED = 32.98;   // "the city burned"
export const BUILDINGS = 34.94;// "buildings destroyed"
export const DIED = 39.54;     // "people died."
export const HOMELESS = 42.15; // "left homeless."
export const LUCKILY = 43.03;  // "Luckily, the fire stopped"
export const UNLUCKILY = 45.75;// "Unluckily, the city's most famous story was a lie"
export const KICKED = 48.99;   // "The cow never kicked over a lantern"
export const AHERN = 50.89;    // "a reporter named Michael Ahern"
export const ADMITTED = 53.53; // "he admitted it"
export const CAMPFIRE = 55.77; // "built like a campfire"
export const FEASTS = 59.57;   // "a fire in a wooden city feasts"
export const EMBERS2 = 61.07;  // "the wind carries embers ahead"
export const HUNDRED = 65.63;  // "It is a hundred fires, all at once"
export const REBUILT = 67.91;  // "The city rebuilt in stone and steel"
export const SKYSCRAPER = 70.25; // "invented the skyscraper"
export const Y1997 = 71.61;    // "And in 1997"
export const CLEARED = 73.81;  // "formally cleared Mrs. O'Leary"
export const CULPRIT = 76.27;  // "The real culprit was simpler"
export const SPARK2 = 81.57;   // final word: "one small spark."
export const FIRE_OUT = 43.03; // the fire stops (deadpan); flames die, smoke + char remain

/** fire front position along the street: starts at the barn at SPARK, runs down the street on the wind */
export const fireZ = (tau: number) => tau < SPARK ? BARN[2] : BARN[2] + 92 * easeOut((tau - SPARK) / 26);
/** embers fly ~14 m ahead of the flame front */
export const emberZ = (tau: number) => fireZ(tau) + 14 * smooth((tau - SPARK) / 4);
/** how much of the house at street position z is burning (0 = untouched, 1 = fully alight) */
export const burnAt = (z: number, tau: number) => smooth((fireZ(tau) - z) / 7);
/** flame strength overall: 0 before the spark, full through the snap, dying after the fire stops */
export const flameU = (tau: number) => tau < SPARK ? 0 : 1 - smooth((tau - FIRE_OUT) / 2.5);
/** char stays after the flames die: how blackened the street is */
export const charU = (tau: number) => tau < SPARK ? 0 : smooth((tau - SPARK) / 20);
/** smoke: rises with the fire, lingers after it stops */
export const smokeU = (tau: number) => tau < SPARK ? 0 : Math.min(1, smooth((tau - SPARK) / 8) * (tau < FIRE_OUT ? 1 : 0.7));
/** wind strength (0-1): still in the setting, strong from WIND on, gusting in the callback */
export const windU = (tau: number) => tau < WIND ? 0.15 : 0.55 + 0.45 * smooth((tau - WIND) / 6);
/** campfire flame flicker (shot 6): steady burn with a slow breathing swell */
export const campFlame = (tau: number) => 0.75 + 0.25 * Math.sin(tau * 2.1) * Math.sin(tau * 0.7 + 1.3);

export type ChicagoState = { tau: number; fireZ: number; flame: number; char: number; smoke: number; wind: number };
export const chicagoState = (tau: number): ChicagoState => ({
  tau, fireZ: fireZ(tau), flame: flameU(tau), char: charU(tau), smoke: smokeU(tau), wind: windU(tau),
});

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type Crowd = "panic" | "street" | "fire" | "burn" | "deadpan" | "explain" | "rebuild" | "callback";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
// chapter boundaries from words.json (first word of each chapter, frames at 30 fps)
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 223, light: "golden", crowd: "panic", tau: (t) => 40 + t * 0.25 }, // hook: flash-forward, the city already burning
  { id: 2, a: 223, b: 616, light: "day", crowd: "street", tau: (t) => t }, // setting: wooden Chicago, the barn
  { id: 3, a: 616, b: 957, light: "day", crowd: "fire", tau: (t) => t }, // escalation: pumpers, wrong address, wind, embers
  { id: 4, a: 957, b: 1291, light: "golden", crowd: "burn", tau: (t) => t }, // snap: two days, the city burns
  { id: 5, a: 1291, b: 1619, light: "day", crowd: "deadpan", tau: (t) => t }, // deadpan: the cow + the reporter
  { id: 6, a: 1619, b: 2029, light: "day", crowd: "explain", tau: (t) => t }, // explanation: the campfire analogy
  { id: 7, a: 2029, b: 2279, light: "day", crowd: "rebuild", tau: (t) => t }, // consequence: stone + steel, skyscraper
  { id: 8, a: 2279, b: TOTAL, light: "golden", crowd: "callback", tau: (t) => t }, // callback: dry city, wind, one spark
];
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 2: 8, 5: 8, 6: 8, 7: 8, 8: 8 };
export const FLASH_AT = 223;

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

// ---- framings (vertical 9:16: subjects centred, cameras close, wides centred over the street) ----
// shot 1 (hook): low on the burning street, flames ahead of the lens
const S1a = (f: number) => dolly([0, 2.2, 42], [0, 4, -10], pushK(f, 0, 0.002), { fov: 50 });
const S1b = (f: number) => dolly([2, 1.8, 34], [0, 3.5, -14], pushK(f, 110, 0.002, 0.006, 35), { fov: 46, roll: -0.04 });
// shot 2 (setting): aerial of wooden Chicago, then the barn on DeKoven Street
const S2a = (f: number) => zoom([6, 26, 58], [0, 4, -20], 50, pushK(f, 223, 0.0012));
const S2b = (f: number) => dolly([6, 2.6, -12], [0, 2, -32], pushK(f, 430, 0.0015, 0.005, 35), { fov: 46 }); // centred on "a spark found it" (528)
// shot 3 (escalation): the barn alight, pumpers arriving, embers flying ahead
const S3a = (f: number) => dolly([5, 2.4, -14], [0, 2.5, -32], pushK(f, 616, 0.0015), { fov: 48 });
const S3b = (f: number) => dolly([-4, 2.0, -6], [0, 2, -26], pushK(f, 760, 0.002, 0.006, 30), { fov: 44, roll: 0.03 }); // centred on "Embers flew ahead" (879)
// shot 4 (snap): the burning city wide, then low on the street as houses go
const S4a = (f: number) => dolly([0, 16, 52], [0, 3, -10], pushK(f, 957, 0.0012), { fov: 50 });
const S4b = (f: number) => dolly([0, 1.8, 30], [0, 3, -12], pushK(f, 1120, 0.0018, 0.006, 35), { fov: 46, roll: -0.03 }); // glide closer through "17,500 buildings" (1048)
// shot 5 (deadpan): the cow in the yard, the reporter with his notebook
const S5a = (f: number) => dolly([4.5, 2.0, -22], [0, 1.4, -32], pushK(f, 1291, 0.0018), { fov: 42, roll: -0.03 });
const S5b = (f: number) => dolly([-3.5, 1.7, -24], [0, 1.2, -31], pushK(f, 1420, 0.002, 0.005, 30), { fov: 40 }); // centred on "kicked over a lantern" (1470)
// shot 6 (explanation): the campfire CU, then the ember drift wide
const S6a = (f: number) => dolly([2.2, 1.6, 16], [0, 0.9, 10], pushK(f, 1619, 0.002), { fov: 40 });
const S6b = (f: number) => dolly([0, 10, 44], [0, 2, -6], pushK(f, 1830, 0.0012), { fov: 50 }); // cut on "embers ahead" (1832)
// shot 7 (consequence): the new stone city — Water Tower + skyscraper
const S7a = (f: number) => dolly([10, 8, 26], [0, 6, -22], pushK(f, 2029, 0.0015), { fov: 48 });
const S7b = (f: number) => dolly([4, 3.2, 6], [2, 5, -20], pushK(f, 2140, 0.0018, 0.005, 30), { fov: 44 }); // centred on "invented the skyscraper" (2108)
// shot 8 (callback): golden wooden street, one small spark at the barn
const S8a = (f: number) => dolly([0, 3.0, 30], [0, 2.5, -28], pushK(f, 2279, 0.0012), { fov: 48 });
const S8b = (f: number) => dolly([3, 2.0, -8], [0, 1.8, -32], pushK(f, 2380, 0.002, 0.005, 30), { fov: 42 }); // centred on "one small spark" (2430)

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 110, dur: 32, s: S1b },
  ],
  2: [
    { f: 223, s: S2a },
    { f: 430, dur: 24, s: S2b },
  ],
  3: [
    { f: 616, s: S3a },
    { f: 760, dur: 24, s: S3b },
  ],
  4: [
    { f: 957, s: S4a },
    { f: 1120, dur: 24, s: S4b },
  ],
  5: [
    { f: 1291, s: S5a },
    { f: 1420, dur: 24, s: S5b },
  ],
  6: [
    { f: 1619, s: S6a },
    { f: 1830, cut: true, s: S6b }, // cut to the ember drift wide on "embers ahead" (1832)
  ],
  7: [
    { f: 2029, s: S7a },
    { f: 2140, dur: 24, s: S7b },
  ],
  8: [
    { f: 2279, s: S8a },
    { f: 2380, dur: 24, s: S8b },
  ],
};

// impact kicks: the spark, the barn gone, the embers, the snap numbers, the lantern lie, a hundred fires.
const KICKS: [number, number][] = [
  [SPARK, 0.7], [GONE, 0.9], [EMBERS, 0.6], [BURNED, 1.2], [BUILDINGS, 0.8],
  [KICKED, 0.6], [HUNDRED, 1.0], [SKYSCRAPER, 0.7], [SPARK2, 0.8],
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
  { f: 0, cInf: 9, focus: () => [0, 4, -10] }, // hook: the burning street sharp (was 12: near runners blurred into edge blobs)
  { f: 223, cInf: 0 }, // setting aerial (establishing)
  { f: 430, cInf: 10, focus: () => [0, 2, -32] }, // the barn
  { f: 616, cInf: 12, focus: () => [0, 2.5, -32] }, // barn alight
  { f: 760, cInf: 14, focus: () => [0, 2, -26] }, // embers CU
  { f: 957, cInf: 0 }, // snap wide
  { f: 1120, cInf: 10, focus: () => [0, 3, -12] }, // low burning street
  { f: 1291, cInf: 16, focus: () => [0, 1.4, -32] }, // deadpan: the cow's face sharp
  { f: 1619, cInf: 14, focus: () => [0, 0.9, 10] }, // campfire CU
  { f: 1830, cInf: 0 }, // ember drift wide
  { f: 2029, cInf: 0 }, // new city wide
  { f: 2140, cInf: 10, focus: () => [2, 5, -20] }, // Water Tower
  { f: 2279, cInf: 8, focus: () => [0, 2.5, -28] }, // golden callback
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
