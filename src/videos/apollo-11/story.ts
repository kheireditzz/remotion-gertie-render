// Timeline of the Apollo 11 short — "The Computer That Almost Crashed the Moon Landing" (20 July 1969).
// Vertical 9:16, 1080x1920, 30 fps, 2550 frames (84.984 s voice, words.json in
// ~/workspace/cartoon-shorts-10/apollo-11/voice/). Shots timed to the voice words; camera grammar from the
// bridge short: continuous slow push-ins, symmetric ease-in-out glides ~23 f, big reframes are cuts,
// impacts are 7-frame kicks that flip sign every frame, no hand-held float.
// Every visual reaction lands 0-3 f before its word.
// World: lunar surface (Eagle at EAGLE0, boulder field, crater, Earth in the black sky) + a Houston
// control-room set at x ~48 (consoles, big screen, Garman) — one world, cameras cut between the two sets.
export const FPS = 30;
export const TOTAL = 2550;
export const D0 = 0; // lunar surface level (m)
export const EAGLE0: V3 = [0, 0, -18]; // Eagle landing site (flat spot past the crater)
export const CRATER: V3 = [7, 0, -27]; // small crater the Eagle flies past
export const HOUSTON: V3 = [48, 0, 30]; // Garman's console position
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
export const ALARM1 = 18.32; // "alarm" flashes: 1202 (words.json 19.38-20.04)
export const ALARM1_END = 20.6;
export const ALARM2 = 32.66; // second alarm: 1201 (33.58-33.82)
export const ALARM2_END = 34.6;
export const GRAB = 41.92; // "grabs" the controls (Armstrong takes manual control)
export const DUST_START = 43.56; // "Dust hides the ground"
export const FUEL60 = 46.64; // "Sixty seconds"
export const FUEL30 = 47.96; // "Thirty seconds"
export const LUCKILY = 49.08;
export const UNLUCKILY = 51.78;
export const TOUCHDOWN = 70.0; // "set Eagle down" (68.06) / "landed" (73.9) — wheels touch at 70 s
export const DESCENT_START = 4.58; // "July the twentieth, 1969" — the descent begins
/** Eagle altitude (m): steady descent, then a slow hover-search after Armstrong grabs the controls */
export const eagleAlt = (tau: number) => tau < DESCENT_START ? 16 : lin(
  [[DESCENT_START, 16], [16, 13], [30, 9], [GRAB, 6.5], [50, 4.5], [60, 2.2], [65, 1.0], [TOUCHDOWN, 0]], tau);
/** Eagle drifts sideways past the boulders toward the flat spot once Armstrong flies it himself */
export const eaglePos = (tau: number): V3 => {
  const u = smooth((tau - GRAB) / (TOUCHDOWN - GRAB));
  return [EAGLE0[0] + 3 * u, eagleAlt(tau), EAGLE0[2] + 4 * u];
};
/** alarm lamp: 1 while an alarm is flashing (pulsing), 0 otherwise */
export const alarmU = (tau: number) => {
  const inWin = (a: number, b: number) => tau >= a && tau < b ? 0.6 + 0.4 * Math.sin((tau - a) * 12) : 0;
  return Math.max(inWin(ALARM1, ALARM1_END), inWin(ALARM2, ALARM2_END));
};
/** dust kicked up under the Eagle: rises after DUST_START, hangs through touchdown, settles by ~78 s */
export const dustU = (tau: number) => smooth((tau - DUST_START) / 6) * (1 - smooth((tau - 72) / 6));
/** Eagle landed (wheels on the surface) */
export const landed = (tau: number) => tau >= TOUCHDOWN;

export type ApolloState = { alt: number; pos: V3; alarm: number; dust: number; landed: boolean };
export const apolloState = (tau: number): ApolloState => ({
  alt: eagleAlt(tau), pos: eaglePos(tau), alarm: alarmU(tau), dust: dustU(tau), landed: landed(tau),
});

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type Crowd = "lunar" | "houston" | "alarm" | "snap" | "deadpan" | "juggler" | "landing" | "callback";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
// chapter boundaries from words.json (first word of each chapter, frames at 30 fps)
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 137, light: "day", crowd: "lunar", tau: (t) => 38 + t * 0.3 }, // hook: flash-forward, Eagle low over the boulders, alarm lamp already blinking
  { id: 2, a: 137, b: 480, light: "day", crowd: "lunar", tau: (t) => t }, // setting: Eagle high over the Moon, Earth in the sky
  { id: 3, a: 480, b: 1070, light: "day", crowd: "alarm", tau: (t) => t }, // escalation: alarm 1202, Garman in Houston, alarm 1201
  { id: 4, a: 1070, b: 1470, light: "day", crowd: "snap", tau: (t) => t }, // snap: wrong site, boulders, Armstrong grabs, dust, fuel count
  { id: 5, a: 1470, b: 1610, light: "day", crowd: "deadpan", tau: (t) => t }, // deadpan: Garman + controller, "Luckily... Unluckily..."
  { id: 6, a: 1610, b: 1957, light: "day", crowd: "juggler", tau: (t) => t }, // explanation: the juggler drops the soft balls
  { id: 7, a: 1957, b: 2225, light: "day", crowd: "landing", tau: (t) => t }, // consequence: touchdown, "The Eagle has landed"
  { id: 8, a: 2225, b: TOTAL, light: "golden", crowd: "callback", tau: (t) => t }, // callback: golden lunar wide, astronauts by the Eagle
];
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 2: 8, 3: 8, 5: 8, 6: 8, 7: 8, 8: 8 };
export const FLASH_AT = 137;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
/** layers to draw at frame f: base shot, plus the next shot fading in during a crossfade */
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
/** reference camera ease: symmetric smootherstep (attack = release, ~10 f each on a 23 f move) */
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
/** push-in factor since f0: the subject grows ~rate per frame; `punch` raises it (with 8 f soft edges) for the first n frames */
const pushK = (f: number, f0: number, rate: number, punch = 0, n = 35) => {
  const x = Math.max(0, f - f0);
  let s = rate * x;
  if (punch > rate) for (let i = 0; i < Math.min(x, n); i++) s += (punch - rate) * Math.max(0, Math.min(1, (i + 0.5) / 8, (n - i - 0.5) / 8));
  return Math.exp(-s);
};
/** dolly push: camera slides toward the look point by factor k */
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });
/** zoom push (camera stays put, for lenses next to walls): tan(fov/2) shrinks by k */
const zoom = (pos: V3, look: V3, fov: number, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos, look, fov: (360 / Math.PI) * Math.atan(Math.tan((fov * Math.PI) / 360) * k), ...rest });

// ---- framings (f -> camera); each pushes in from the frame its key starts ----
// VERTICAL 9:16: subjects centred, cameras closer, FOVs widened where a group must fit the narrow frame.
// Lunar set: Eagle at (0, ~alt, -18), boulders x -10..-4 / z -28..-14, crater (7, 0, -27).
// Houston set: Garman at (48, 0, 30), consoles z 31-33, back wall z 38; cameras look +z from z ~20.
// shot 1 (hook, flash-forward): low over the boulders, Eagle looming low with the alarm lamp blinking
const S1a = (f: number) => dolly([-2, 1.6, -2], [0, 4, -18], pushK(f, 0, 0.0025), { fov: 50 });
const S1b = (f: number) => dolly([-1, 1.2, -6], [0.5, 3, -18], pushK(f, 70, 0.002, 0.006, 35), { fov: 46, roll: -0.03 });
// shot 2 (setting): high wide — Eagle descending against the black sky, Earth above, grey plain below
const S2a = (f: number) => zoom([5, 10, 8], [0, 8, -18], 50, pushK(f, 137, 0.0015));
const S2b = (f: number) => zoom([3, 7, 2], [0, 6, -18], 46, pushK(f, 300, 0.0015, 0.005, 35));
// shot 3 (escalation): Eagle CU as the alarm flashes, cut to Garman in Houston, cut back to the Eagle
const S3a = (f: number) => dolly([2.5, 6, -6], [0, 8, -18], pushK(f, 480, 0.0015), { fov: 44 });
const S3b = (f: number) => dolly([48, 2.0, 21.5], [48, 1.6, 30], pushK(f, 700, 0.002, 0.006, 30), { fov: 42, roll: 0.03 }); // cut to Garman on "In Houston" (690)
const S3c = (f: number) => dolly([-2, 5, -8], [0, 7, -18], pushK(f, 960, 0.002), { fov: 44, roll: -0.03 }); // cut back on the second alarm (980)
// shot 4 (snap): boulder field wide, then low over the boulders as Eagle slides past, dust CU
const S4a = (f: number) => dolly([-4, 3, -2], [-4, 1, -22], pushK(f, 1070, 0.0015), { fov: 50 });
const S4b = (f: number) => dolly([1, 2.2, -6], [1.5, 3, -16], pushK(f, 1240, 0.002, 0.006, 30), { fov: 44, roll: 0.04 }); // cut on "Armstrong grabs" (1258)
const S4c = (f: number) => dolly([0, 1.2, -8], [1, 1.5, -15], pushK(f, 1380, 0.002), { fov: 40, roll: -0.03 }); // dust hides the ground
// shot 5 (deadpan): Garman + controller at the consoles, two-shot
const S5a = (f: number) => dolly([48, 2.0, 21], [48.5, 1.5, 30], pushK(f, 1470, 0.0018), { fov: 44, roll: -0.03 });
// shot 6 (explanation): the juggler — Garman tossing balls in Houston, then the Eagle flying steady
const S6a = (f: number) => dolly([48, 1.9, 22], [48, 1.6, 30], pushK(f, 1610, 0.002), { fov: 42 });
const S6b = (f: number) => dolly([3, 4, -4], [1, 3, -16], pushK(f, 1830, 0.0015), { fov: 46 }); // cut to the Eagle on "The 1202 alarm" (1809)
// shot 7 (consequence): touchdown wide, then the two astronauts standing by the landed Eagle
const S7a = (f: number) => dolly([-3, 2.5, -2], [1, 1.5, -16], pushK(f, 1957, 0.0015), { fov: 48 });
const S7b = (f: number) => dolly([2.5, 1.8, -8], [0.5, 1.4, -16], pushK(f, 2100, 0.002, 0.005, 30), { fov: 42, roll: 0.03 });
// shot 8 (callback): golden lunar wide — Eagle, astronauts, Earth
const S8a = (f: number) => zoom([0, 8, 6], [0, 3, -18], 48, pushK(f, 2225, 0.0015));
const S8b = (f: number) => dolly([4, 3.5, -2], [0, 2, -16], pushK(f, 2400, 0.0015), { fov: 46 });

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 70, dur: 32, s: S1b },
  ],
  2: [
    { f: 137, s: S2a },
    { f: 300, dur: 20, s: S2b },
  ],
  3: [
    { f: 480, s: S3a },
    { f: 700, cut: true, s: S3b },
    { f: 960, cut: true, s: S3c },
  ],
  4: [
    { f: 1070, s: S4a },
    { f: 1240, cut: true, s: S4b },
    { f: 1380, dur: 24, s: S4c },
  ],
  5: [{ f: 1470, s: S5a }],
  6: [
    { f: 1610, s: S6a },
    { f: 1830, cut: true, s: S6b },
  ],
  7: [
    { f: 1957, s: S7a },
    { f: 2100, dur: 24, s: S7b },
  ],
  8: [
    { f: 2225, s: S8a },
    { f: 2400, dur: 24, s: S8b },
  ],
};

// impact kicks: alarm flashes, Armstrong grabbing the controls, touchdown.
// They start on the first frame at/after the event, flip sign every frame, decay to 0 in 7 f.
const KICKS: [number, number][] = [
  [ALARM1, 0.5], [ALARM2, 0.5], // alarm lamps flash
  [GRAB, 0.6], // Armstrong grabs the controls
  [TOUCHDOWN, 0.9], // wheels touch the Moon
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
  const m = (3 / 640) * Math.tan((c.fov * Math.PI) / 360) * L * a; // metres at the look distance for 3 px x a
  return { ...c, look: [c.look[0] - (d[2] / h) * m, c.look[1] + 0.6 * m, c.look[2] + (d[0] / h) * m], roll: c.roll + a * 0.004 };
};
/** frame at which the current key's move has finished (for picking billboard views per key, not per frame) */
export const keyEnd = (id: number, f: number) => {
  let e = 0;
  for (const k of CAMS[id]) if (f >= k.f) e = k.f + (k.cut ? 0 : k.dur ?? 24);
  return Math.max(f, e);
};

// ---------------- lens: depth of field + foreground framing ----------------
/** Lens blur per shot (thin lens). cInf = blur-disc radius in px at 1080x1920 for things at infinity; 0 = all sharp.
 *  DOF on in ~1/3 of shots; establishing/wide shots stay sharp. Entries switch on cuts or ramp with the camera glide. */
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
const eagleFace = (f: number): V3 => { const p = eaglePos(f / FPS); return [p[0], p[1] + 1.5, p[2]]; };
const garmanFace = (): V3 => [HOUSTON[0], 1.7, HOUSTON[2]];
export const DOF: Dof[] = [
  { f: 0, cInf: 14, focus: eagleFace }, // hook: the low Eagle sharp, boulders soft
  { f: 137, cInf: 0 }, // setting wide (establishing)
  { f: 480, cInf: 12, focus: eagleFace }, // Eagle CU as the alarm flashes
  { f: 700, cInf: 12, focus: garmanFace }, // Garman in Houston
  { f: 960, cInf: 12, focus: eagleFace }, // back to the Eagle, second alarm
  { f: 1070, cInf: 0 }, // boulder field wide
  { f: 1240, cInf: 10, focus: eagleFace }, // Armstrong flying it himself
  { f: 1380, cInf: 12, focus: eagleFace }, // dust CU
  { f: 1470, cInf: 16, focus: () => [48.5, 1.5, 30] }, // deadpan pair: faces sharp, consoles soft
  { f: 1610, cInf: 14, focus: garmanFace }, // the juggler CU
  { f: 1830, cInf: 0 }, // Eagle flying steady, wide
  { f: 1957, cInf: 10, focus: () => [1, 1.5, -16] }, // touchdown MS
  { f: 2225, cInf: 5 }, // golden callback: mild, focus = look
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
/** what the lens focuses on (DOF): the DOF table's focus point, else the camera look point */
export const focusAt = (id: number, f: number): V3 => {
  const d = dofAt(f);
  return d.focus ? d.focus(f) : camAt(id, f).look;
};

/** near framing objects: visible while a <= f < b; kit = a GLB name accepted by build.ts prop() */
export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number };
// Vertical: no foreground framing objects — the 9:16 frame is too narrow for edge dressing.
export const FOREGROUND: Fg[] = [];
