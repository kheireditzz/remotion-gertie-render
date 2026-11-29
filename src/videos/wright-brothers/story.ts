// Timeline of the Wright short — "Twelve Seconds That Changed the World" (Wright brothers, Kitty Hawk 1903).
// Vertical 9:16, 1080x1920, 30 fps, 2429 frames (80.952 s voice). Shots timed to the voice words
// (~/cartoon-shorts-10/wright-brothers/voice/words.json); camera grammar from the bridge short: continuous
// slow push-ins, symmetric ease-in-out glides ~23 f, big reframes are cuts, impacts are 7-frame kicks that
// flip sign every frame, no hand-held float. Every visual reaction lands 0-3 f before its word.
// World axis: the Flyer flies along +Z (rail from z = -30 to z = 6, liftoff at z = 0); the ocean lies at
// z < -70, Kill Devil Hill (the big dune) at x ~ 22, z ~ -30; the Dayton bicycle shop stands at z ~ 30.
export const FPS = 30;
export const TOTAL = 2429;
export const D0 = 0; // sand level (m)
export const RAIL_Z0 = -30; // rail start (Flyer starts its roll here)
export const RAIL_Z1 = 6; // rail end
export const LIFTOFF_Z = 0;
export const FLIGHT_DIST = 36.6; // 120 feet, the first flight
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
export const COIN_TOSS = 23.88; // "Wilbur won the coin toss" (words.json)
export const CRASH14 = 25.04; // "and crashed" — Wilbur's 14 Dec attempt stalls
export const REPAIRS_END = 27.16; // "Three days of repairs" ends; Dec 17th begins
export const ROLL_START = 34.5; // "The wire was cut, and the Flyer rolled down its rail" (34.86)
export const LIFTOFF = 36.06; // "It lifted off" (36.18)
export const FLIGHT_END = 48.06; // 12 s after liftoff: "Twelve seconds" is spoken at 41.02, flight ends ~48.06
export const LUCKILY = 45.5; // "Luckily, the first flight worked"
export const UNLUCKILY = 47.0; // "Unluckily, the wind wrecked the Flyer"
export const FLIP = 49.4; // "It flipped the plane across the sand" (49.56)
export const BIRDS = 54.16; // "They watched birds"
export const TWIST = 55.52; // "twisting its wingtips"
export const BICYCLE = 61.44; // "like a bicycle. Steered by leaning."
export const LONGEST = 67.02; // "the longest, fifty-nine seconds" (59 s / 852 ft flight)
export const SMITHSONIAN = 72.6; // "The Flyer now hangs in the Smithsonian"
export const MOON = 80.26; // "walking on the Moon"

/** flight progress 0..1 during the first flight (liftoff -> touchdown) */
export const flightU = (tau: number) => clamp01((tau - LIFTOFF) / (FLIGHT_END - LIFTOFF));
/** Flyer position along the rail / flight path. Before the roll it sits at the rail start. */
export const flyerZ = (tau: number) => {
  if (tau < ROLL_START) return RAIL_Z0 + 4;
  if (tau < LIFTOFF) return RAIL_Z0 + 4 + (LIFTOFF_Z - (RAIL_Z0 + 4)) * easeOut((tau - ROLL_START) / (LIFTOFF - ROLL_START));
  if (tau < FLIGHT_END) return LIFTOFF_Z + FLIGHT_DIST * flightU(tau);
  return LIFTOFF_Z + FLIGHT_DIST;
};
/** Flyer altitude: 0 on the rail, porpoising up/down in flight (up, down, up, down — "Orville fighting for control") */
export const flyerY = (tau: number) => {
  if (tau < LIFTOFF) return 0;
  if (tau >= FLIGHT_END) return 0;
  const u = flightU(tau);
  return Math.max(0.8, 2.2 + 1.3 * Math.sin((2 * Math.PI * (tau - LIFTOFF)) / 2.6) * (1 - u * 0.3));
};
/** Flyer pitch: nose-up at liftoff, porpoising with the altitude, nose-down in the Dec 14 crash, level otherwise */
export const flyerPitch = (tau: number) => {
  if (tau >= CRASH14 && tau < REPAIRS_END) {
    // Dec 14: Wilbur stalls and crashes — nose drops, then the brothers set it right over the repairs
    const u = smooth((tau - CRASH14) / 1.2);
    return -0.45 * u * (1 - smooth((tau - 26.2) / 0.9));
  }
  if (tau < LIFTOFF || tau >= FLIGHT_END) return 0;
  return 0.12 * Math.sin((2 * Math.PI * (tau - LIFTOFF)) / 2.6 + 0.6);
};
/** Flyer roll: wing-warping demo during the explanation (birds / twisting wingtips, 55.5-59 s) */
export const flyerRoll = (tau: number) => {
  if (tau < TWIST || tau > 59.5) return 0;
  return 0.22 * Math.sin((2 * Math.PI * (tau - TWIST)) / 1.4) * smooth((tau - TWIST) / 0.4) * (1 - smooth((tau - 58.8) / 0.7));
};
/** wrecked: after the wind flips the Flyer (FLIP) it lies upside-down on the sand at the landing spot */
export const wrecked = (tau: number) => tau >= FLIP;
/** museum: from "The Flyer now hangs in the Smithsonian" the Flyer hangs in a hall (shot 7, second half) */
export const hanging = (tau: number) => tau >= SMITHSONIAN;
/** the long fourth flight (59 s, 852 ft): shown as a steady high flight in shot 7, first half */
export const longFlightU = (tau: number) => clamp01((tau - 64.92) / (LONGEST - 64.92));

export type FlyerPose = { x: number; y: number; z: number; pitch: number; roll: number; wrecked: boolean; hanging: boolean };
export const flyerPose = (tau: number): FlyerPose => {
  if (hanging(tau)) return { x: 0, y: 5.2, z: -2, pitch: 0.06, roll: 0.03, wrecked: false, hanging: true };
  if (wrecked(tau)) return { x: 0.6, y: 0.55, z: LIFTOFF_Z + FLIGHT_DIST, pitch: 0, roll: Math.PI, wrecked: true, hanging: false };
  return { x: 0, y: flyerY(tau), z: flyerZ(tau), pitch: flyerPitch(tau), roll: flyerRoll(tau), wrecked: false, hanging: false };
};

export type WrightState = { tau: number; flyer: FlyerPose };
export const wrightState = (tau: number): WrightState => ({ tau, flyer: flyerPose(tau) });

/** shot-aware Flyer pose: the story pose is the first flight, but some shots restage the Flyer —
 *  shot 6 demos the wing-twist on the Flyer back on its rail, shot 7 first flies the long fourth flight,
 *  shot 8 rests the (repaired) Flyer on the sand under the golden sky. World + cast both use this. */
export const flyerPoseShot = (id: number, tau: number): FlyerPose => {
  if (id === 7 && tau < SMITHSONIAN) {
    const u = longFlightU(tau);
    return { x: 0, y: 5.5 + 0.8 * Math.sin((tau - 64.92) * 1.2), z: -5 + 25 * u, pitch: 0.05, roll: 0, wrecked: false, hanging: false };
  }
  if (id === 6 && tau >= TWIST && tau < BICYCLE) return { x: 0, y: 0, z: RAIL_Z0 + 4, pitch: 0, roll: flyerRoll(tau), wrecked: false, hanging: false };
  if (id === 8) return { x: -8, y: 0, z: 14, pitch: 0, roll: 0, wrecked: false, hanging: false }; // parked to the LEFT of the brothers: centred, it hid them behind its wings and threw a giant T-shaped shadow straight at the lens
  return flyerPose(tau);
};

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type Crowd = "fly" | "shop" | "dunes" | "snap" | "deadpan" | "explain" | "consequence" | "callback";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
// chapter boundaries from words.json (first word of each chapter, frames at 30 fps)
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 158, light: "day", crowd: "fly", tau: (t) => 40 + t * 0.25 }, // hook: flash-forward, the Flyer already in the air over the dunes
  { id: 2, a: 158, b: 529, light: "day", crowd: "shop", tau: (t) => t }, // Dayton bicycle shop + the bird question
  { id: 3, a: 529, b: 926, light: "day", crowd: "dunes", tau: (t) => t }, // Kitty Hawk: coin toss, Dec 14 crash, repairs
  { id: 4, a: 926, b: 1366, light: "day", crowd: "snap", tau: (t) => t }, // the first flight: roll, liftoff, porpoising
  { id: 5, a: 1366, b: 1541, light: "day", crowd: "deadpan", tau: (t) => t }, // Luckily / Unluckily: the wrecked Flyer
  { id: 6, a: 1541, b: 1948, light: "day", crowd: "explain", tau: (t) => t }, // birds, twisting wings, the bicycle
  { id: 7, a: 1948, b: 2224, light: "day", crowd: "consequence", tau: (t) => t }, // four flights, the long one, Smithsonian
  { id: 8, a: 2224, b: TOTAL, light: "golden", crowd: "callback", tau: (t) => t }, // golden dunes, the Moon
];
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 2: 8, 6: 8, 8: 8 };
export const FLASH_AT = 158;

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
// Same grammar as the bridge short: symmetric smootherstep glides of 18-40 f, holds push in (dolly toward the
// look point or a fov zoom), rolls of 4-8 deg on emphasis beats, flip kicks decaying over 7 f on impacts.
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
/** zoom push (camera stays put, for lenses next to walls/dunes): tan(fov/2) shrinks by k */
const zoom = (pos: V3, look: V3, fov: number, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos, look, fov: (360 / Math.PI) * Math.atan(Math.tan((fov * Math.PI) / 360) * k), ...rest });

// ---- framings (vertical 9:16: subjects centred, cameras close, wides centred over the flight path) ----
// shot 1 (hook): low over the dunes, the Flyer in the air ahead (flash-forward tau 40-44.6: z ~18-30, y ~2)
const S1a = (f: number) => dolly([0, 2.2, 44], [0, 3.5, 18], pushK(f, 0, 0.002), { fov: 50 });
const S1b = (f: number) => dolly([3, 2.0, 38], [0, 3.0, 14], pushK(f, 80, 0.002, 0.006, 35), { fov: 46, roll: -0.03 });
// shot 2 (setting): the bicycle shop in Dayton, brothers out front; then a CU of the brothers + a bicycle
const S2a = (f: number) => dolly([0, 2.6, 46], [0, 2.4, 34], pushK(f, 158, 0.0015), { fov: 50 });
const S2b = (f: number) => dolly([2.5, 1.9, 42], [0, 1.6, 36], pushK(f, 360, 0.002, 0.005, 30), { fov: 42, roll: 0.03 }); // centred on "how do birds steer?" (366)
// shot 3 (escalation): wide of the dunes + Flyer on its rail, then the coin toss CU, then the crash
const S3a = (f: number) => dolly([0, 4, 30], [0, 2, -14], pushK(f, 529, 0.0012), { fov: 50 });
const S3b = (f: number) => dolly([3.5, 2.0, -14], [0, 1.4, -24], pushK(f, 700, 0.002, 0.005, 30), { fov: 42 }); // coin toss (716)
const S3c = (f: number) => dolly([-4, 3.0, -12], [0, 1.5, -24], pushK(f, 760, 0.002), { fov: 44, roll: -0.03 }); // the Dec 14 crash (751) + repairs
// shot 4 (snap): low beside the rail as the Flyer rolls, then the liftoff wide, then the porpoising flight
const S4a = (f: number) => dolly([7, 2.2, -2], [0, 1.2, -18], pushK(f, 926, 0.0015), { fov: 48 }); // pulled back: the 12.3 m wingspan overflows a 9:16 frame closer than ~20 m
const S4b = (f: number) => dolly([18, 6.0, 24], [0, 4.5, 2], pushK(f, 1060, 0.001, 0.003, 35), { fov: 54, roll: 0.03 }); // liftoff (1085): ~26 m out, look at the WING centre (y 4.5) so the span fits instead of clipping the right tip
const S4c = (f: number) => dolly([12, 4.5, 38], [0, 3.0, 14], pushK(f, 1180, 0.0012), { fov: 50 }); // "Twelve seconds" (1231), porpoising
// shot 5 (deadpan): the two brothers beside the flipped Flyer
const S5a = (f: number) => dolly([3.5, 2.0, 44], [0, 1.4, 36], pushK(f, 1366, 0.0018), { fov: 44, roll: -0.03 });
// shot 6 (explanation): birds in the sky, then the wing-twist CU on the Flyer, then the bicycle
const S6a = (f: number) => dolly([0, 4, 20], [0, 8, -10], pushK(f, 1541, 0.0015), { fov: 50 }); // birds overhead
const S6b = (f: number) => dolly([4, 2.2, -16], [0, 1.5, -24], pushK(f, 1660, 0.002, 0.005, 30), { fov: 40 }); // twisting wingtips (1666)
const S6c = (f: number) => dolly([2.5, 1.8, 42], [0, 1.2, 36], pushK(f, 1840, 0.002), { fov: 42, roll: 0.03 }); // "like a bicycle" (1843)
// shot 7 (consequence): the long flight wide, then the Flyer hanging in the Smithsonian hall
const S7a = (f: number) => dolly([10, 6, 34], [0, 4, 10], pushK(f, 1948, 0.0012), { fov: 50 });
const S7b = (f: number) => dolly([4, 5.5, 8], [0, 5.2, -2], pushK(f, 2180, 0.002), { fov: 44 }); // the hanging Flyer (2178)
// shot 8 (callback): golden dunes wide, brothers looking up at the Moon
const S8a = (f: number) => zoom([0, 8, 52], [0, 3, 0], 48, pushK(f, 2224, 0.0015));
const S8b = (f: number) => dolly([4, 2.4, 20], [0, 1.6, 8], pushK(f, 2360, 0.0015), { fov: 46 }); // "walking on the Moon" (2408)

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 80, dur: 32, s: S1b },
  ],
  2: [
    { f: 158, s: S2a },
    { f: 360, dur: 24, s: S2b },
  ],
  3: [
    { f: 529, s: S3a },
    { f: 700, dur: 24, s: S3b },
    { f: 760, cut: true, s: S3c }, // cut to the crash + repairs (751)
  ],
  4: [
    { f: 926, s: S4a },
    { f: 1060, dur: 24, s: S4b },
    { f: 1180, dur: 24, s: S4c },
  ],
  5: [{ f: 1366, s: S5a }],
  6: [
    { f: 1541, s: S6a },
    { f: 1660, cut: true, s: S6b }, // cut to the twisting wing (1666)
    { f: 1840, cut: true, s: S6c }, // cut to the bicycle (1843)
  ],
  7: [
    { f: 1948, s: S7a },
    { f: 2180, cut: true, s: S7b }, // cut to the Smithsonian hall (2178)
  ],
  8: [
    { f: 2224, s: S8a },
    { f: 2360, dur: 24, s: S8b },
  ],
};

// impact kicks: the Dec 14 crash, the liftoff, the touchdown, the wind flipping the Flyer.
const KICKS: [number, number][] = [
  [CRASH14, 1.0], [LIFTOFF, 0.8], [FLIGHT_END, 0.7], [FLIP, 1.4],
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
export const DOF: Dof[] = [
  { f: 0, cInf: 12, focus: () => [0, 3, 20] }, // hook: the Flyer in the air sharp, dunes soft
  { f: 158, cInf: 0 }, // shop wide (establishing)
  { f: 360, cInf: 12, focus: () => [0, 1.6, 36] }, // brothers + bicycle CU
  { f: 529, cInf: 0 }, // dunes wide
  { f: 700, cInf: 14, focus: () => [0, 1.4, -24] }, // coin toss CU
  { f: 760, cInf: 10, focus: () => [0, 1.5, -24] }, // crash
  { f: 926, cInf: 10, focus: () => [0, 1.2, -20] }, // the rail roll
  { f: 1060, cInf: 12, focus: () => [0, 2.5, 2] }, // liftoff
  { f: 1180, cInf: 8, focus: () => [0, 3, 22] }, // the flight
  { f: 1366, cInf: 16, focus: () => [0, 1.4, 36] }, // deadpan brothers: faces sharp
  { f: 1541, cInf: 10, focus: () => [0, 8, -10] }, // birds
  { f: 1660, cInf: 14, focus: () => [0, 1.5, -24] }, // twisting wing CU
  { f: 1840, cInf: 12, focus: () => [0, 1.2, 36] }, // bicycle CU
  { f: 1948, cInf: 0 }, // long flight wide
  { f: 2180, cInf: 10, focus: () => [0, 5.2, -2] }, // the hanging Flyer
  { f: 2224, cInf: 5 }, // golden callback: mild, focus = look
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
