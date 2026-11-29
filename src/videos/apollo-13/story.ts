// Timeline of the Apollo 13 short — "The Duct-Tape Spaceship" (Apollo 13, April 1970).
// Vertical 9:16, 1080x1920, 30 fps, 2436 frames (81.192 s voice). Shots timed to the voice words
// (~/cartoon-shorts-10/apollo-13/voice/words.json); camera grammar from the bridge short: continuous
// slow push-ins, symmetric ease-in-out glides ~23 f, big reframes are cuts, impacts are 7-frame kicks
// that flip sign every frame, no hand-held float. Every visual reaction lands 0-3 f before its word.
// World layout: the spacecraft stack lies along Z near the origin (Aquarius z -14..-8, Odyssey CM
// z -6..-2, service module z -2..+6, y ~2); the Moon is a big sphere at (0,-45,-140), Earth at
// (-55,30,-180). Cabin interior set centred (0,0,40); Mission Control set centred (0,0,80);
// splashdown ocean y = -1 around z -60. Cabin floor y = 0, Mission Control floor y = 0.
export const FPS = 30;
export const TOTAL = 2436;
export const D0 = 0; // cabin / control-room floor (m)
export const MOON: V3 = [0, -80, -320];
export const MOON_R = 30;
export const EARTH: V3 = [-55, 30, -180];
export const EARTH_R = 14;
export const CABIN: V3 = [0, 0, 40];
export const CONTROL: V3 = [0, 0, 80];
export const SPLASH_POS: V3 = [0, -1, -60];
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
export const SWITCH = 16.96;   // "flip a switch." (words.json)
export const BANG = 21.3;      // "a bang shook the whole ship" (words.json: "bang" 21.3)
export const VENT = 25.1;      // "venting into space" (words.json: "venting" 25.1)
export const LUCKILY = 44.92;  // "Luckily, Houston had a plan."
export const UNLUCKILY = 48.1; // "Unluckily, the plan needed duct tape." (words.json transcribes "Unlikely,")
export const FILTER_DONE = 56.52; // "it worked." — the taped filter clears the air
export const SPLASH = 70.06;   // "splashed down safely"
/** venting gas: nothing before the bang, full plume by VENT, fading as the tanks empty (~60 s) */
export const ventU = (tau: number) => (tau < BANG ? 0 : smooth((tau - BANG) / 3.5) * (1 - smooth((tau - 45) / 15)));
/** the bang: 1 at the instant, decaying over ~0.7 s (burst flash + shake) */
export const bangU = (tau: number) => (tau < BANG ? 0 : Math.max(0, 1 - (tau - BANG) / 0.7));
/** the ship shudders while the tank vents (small shake, grows then fades with the plume) */
export const shakeU = (tau: number) => ventU(tau) * 0.5;
/** parachutes: closed above the capsule until the loop ends, then open and descend to the splash */
export const chuteU = (tau: number) => clamp01((tau - 68.72) / 1.3); // "looped around the Moon" 68.72
/** capsule height above the ocean: hangs under the chutes, touches down at SPLASH */
export const capsuleY = (tau: number) => {
  if (tau < 68.72) return 26;
  const u = clamp01((tau - 68.72) / (SPLASH - 68.72));
  return 26 - 26 * u * u;
};

export type ApolloState = { tau: number; vent: number; bang: number; shake: number; chute: number; capsuleY: number };
export const apolloState = (tau: number): ApolloState => ({
  tau, vent: ventU(tau), bang: bangU(tau), shake: shakeU(tau), chute: chuteU(tau), capsuleY: capsuleY(tau),
});

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type Crowd = "space" | "cabin" | "vent" | "aquarius" | "control" | "filter" | "moon" | "splash";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
// chapter boundaries from words.json (first word of each chapter, frames at 30 fps)
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 250, light: "day", crowd: "space", tau: (t) => 20.4 + t * 0.12 }, // hook: flash-forward to the bang, slowed so the plume looms but the ship stays framed
  { id: 2, a: 250, b: 530, light: "day", crowd: "cabin", tau: (t) => t },
  { id: 3, a: 530, b: 907, light: "day", crowd: "vent", tau: (t) => t },
  { id: 4, a: 907, b: 1348, light: "day", crowd: "aquarius", tau: (t) => t },
  { id: 5, a: 1348, b: 1758, light: "day", crowd: "control", tau: (t) => t },
  { id: 6, a: 1758, b: 2062, light: "day", crowd: "filter", tau: (t) => t },
  { id: 7, a: 2062, b: 2245, light: "day", crowd: "moon", tau: (t) => t },
  { id: 8, a: 2245, b: TOTAL, light: "golden", crowd: "splash", tau: (t) => t },
];
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 2: 8, 3: 8, 4: 8, 5: 8, 6: 8, 7: 8, 8: 8 };
export const FLASH_AT = 250;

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

// ---- framings (vertical 9:16: subjects centred, cameras close, wides centred on the ship) ----
// shot 1 (hook): the ship against the Moon, then closer as the tank bursts
const S1a = (f: number) => dolly([10, 6, 26], [0, 2, 0], pushK(f, 0, 0.002), { fov: 50 });
const S1b = (f: number) => dolly([6, 4, 18], [0, 2, -2], pushK(f, 120, 0.002, 0.006, 35), { fov: 46, roll: -0.03 });
// shot 2 (setting): Earth + ship wide, then inside the cabin as Swigert reaches for the switch
const S2a = (f: number) => dolly([16, 10, 34], [-8, 6, -20], pushK(f, 250, 0.0012), { fov: 50 });
const S2b = (f: number) => dolly([0, 2.2, 45.5], [0, 1.6, 41], pushK(f, 420, 0.0018, 0.005, 30), { fov: 54 }); // Swigert flips the switch (509)
// shot 3 (escalation): cabin CU on the bang, then exterior — the ship venting into space
const S3a = (f: number) => dolly([0, 2.0, 45.5], [0, 1.6, 41], pushK(f, 530, 0.0018), { fov: 54, roll: 0.03 }); // bang (639)
const S3b = (f: number) => dolly([9, 5, 20], [0, 2, 2], pushK(f, 753, 0.0012), { fov: 48 }); // cut on "venting into space" (753)
// shot 4 (snap): three men squeezed into Aquarius, then the square filter / round hole insert
const S4a = (f: number) => dolly([0, 2.2, 45], [0, 1.4, 41], pushK(f, 907, 0.0015), { fov: 54 });
const S4b = (f: number) => dolly([1.6, 1.8, 43.5], [0, 1.2, 40.5], pushK(f, 1230, 0.002, 0.005, 30), { fov: 40 }); // cut on "the wrong shape" (1230)
// shot 5 (deadpan): Mission Control inventing the filter, then the cabin — the astronauts build it
const S5a = (f: number) => dolly([0, 3.0, 90], [0, 1.8, 80], pushK(f, 1348, 0.0015), { fov: 48 });
const S5b = (f: number) => dolly([0, 2.0, 44.5], [0, 1.4, 41], pushK(f, 1500, 0.0018), { fov: 54 }); // cut on "the plan needed duct tape" (1443)
// shot 6 (explanation): the taped filter CU, then the ship looping past the Moon
const S6a = (f: number) => dolly([1.4, 1.6, 43], [0, 1.2, 40.5], pushK(f, 1758, 0.0025), { fov: 38 }); // "a tube is a tube" (1967)
const S6b = (f: number) => dolly([14, 8, 30], [0, -6, -40], pushK(f, 1920, 0.0012), { fov: 50 }); // cut on "So the engineers built a funnel" (1843)
// shot 7 (consequence): the Moon loop wide, then the parachutes opening over the ocean
const S7a = (f: number) => dolly([12, 6, 26], [0, -8, -50], pushK(f, 2062, 0.0012), { fov: 50 });
const S7b = (f: number) => dolly([8, 6, -38], [0, 6, -60], pushK(f, 2120, 0.0015), { fov: 48 }); // chutes open (~2062+)
// shot 8 (callback): golden ocean, the capsule bobbing, the crew safe
const S8a = (f: number) => dolly([7, 4, -42], [0, 0, -60], pushK(f, 2245, 0.0015), { fov: 48 });
const S8b = (f: number) => dolly([4, 2.2, -50], [0, 0.8, -60], pushK(f, 2350, 0.002, 0.005, 30), { fov: 42 }); // "every spacecraft carries duct tape" (2283)

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 120, dur: 32, s: S1b },
  ],
  2: [
    { f: 250, s: S2a },
    { f: 420, dur: 24, s: S2b },
  ],
  3: [
    { f: 530, s: S3a },
    { f: 753, cut: true, s: S3b }, // cut to the venting exterior on "venting into space" (753)
  ],
  4: [
    { f: 907, s: S4a },
    { f: 1230, cut: true, s: S4b }, // cut to the filter insert on "the wrong shape" (1230)
  ],
  5: [
    { f: 1348, s: S5a },
    { f: 1500, cut: true, s: S5b }, // cut to the cabin build (after "Unluckily", 1443)
  ],
  6: [
    { f: 1758, s: S6a },
    { f: 1920, cut: true, s: S6b }, // cut to the Moon flyby
  ],
  7: [
    { f: 2062, s: S7a },
    { f: 2120, dur: 24, s: S7b },
  ],
  8: [
    { f: 2245, s: S8a },
    { f: 2350, dur: 24, s: S8b },
  ],
};

// impact kicks: the bang, the vent slam, the splashdown.
const KICKS: [number, number][] = [
  [BANG, 1.4], [VENT, 0.8], [SPLASH, 1.2],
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
  { f: 0, cInf: 12, focus: () => [0, 2, 0] }, // hook: the ship sharp, the Moon soft
  { f: 250, cInf: 0 }, // setting wide (establishing)
  { f: 420, cInf: 12, focus: () => [0, 1.6, 40] }, // Swigert at the panel
  { f: 530, cInf: 14, focus: () => [0, 1.6, 40] }, // bang CU: faces sharp
  { f: 753, cInf: 0 }, // venting exterior wide
  { f: 907, cInf: 12, focus: () => [0, 1.4, 40] }, // squeezed crew
  { f: 1230, cInf: 14, focus: () => [0, 1.2, 40.5] }, // filter insert CU
  { f: 1348, cInf: 8, focus: () => [0, 1.8, 82] }, // Mission Control
  { f: 1500, cInf: 12, focus: () => [0, 1.4, 40] }, // building the filter
  { f: 1758, cInf: 16, focus: () => [0, 1.2, 40.5] }, // taped filter CU: tape sharp
  { f: 1920, cInf: 0 }, // Moon flyby wide
  { f: 2062, cInf: 0 }, // Moon loop wide
  { f: 2120, cInf: 8, focus: () => [0, 6, -60] }, // parachutes
  { f: 2245, cInf: 8, focus: () => [0, 0, -60] }, // golden capsule
  { f: 2350, cInf: 10, focus: () => [0, 0.8, -60] }, // crew safe CU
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
