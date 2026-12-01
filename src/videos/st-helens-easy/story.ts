// Timeline of the St. Helens short — "The Mountain That Blew Sideways" (Mount St. Helens, 18 May 1980).
// Vertical 9:16, 1080x1920, 30 fps, 2451 frames (81.696 s voice). Shots timed to the voice words
// (~/cartoon-shorts-10/st-helens/voice/words.json); camera grammar from the bridge short: continuous slow
// push-ins, symmetric ease-in-out glides ~23 f, big reframes are cuts, impacts are 7-frame kicks that flip
// sign every frame, no hand-held float. Every visual reaction lands 0-3 f before its word.
// World axis: the mountain stands far north (z = -300, peak y = 150); Spirit Lake + Harry's lodge sit on
// its south shore (z ~ -60); the valley floor runs z = -120..200; Johnston's ridge post is at z = 55.
export const FPS = 30;
export const TOTAL = 2451;
export const D0 = 0; // valley floor (m)
export const MTN: V3 = [0, 0, -420]; // mountain base centre
export const PEAK_Y = 130; // intact summit height (m)
export const CRATER_Y = 80; // summit height after the blast (m)
export const LAKE: V3 = [0, 0, -95]; // Spirit Lake centre
export const LODGE: V3 = [10, 0, -58]; // Harry Truman's lodge, south shore
export const POST: V3 = [-24, 0, 55]; // Johnston's observation post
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
export const QUAKE = 29.98; // "a magnitude five-point-one earthquake shook it" (words.json 29.98)
export const SLIDE = 32.14; // "Its north face slid away" (32.14)
export const BLAST = 38.44; // "It exploded sideways" (38.44)
export const FLAT = 43.14; // "flattening two hundred and thirty square miles" (43.14)
export const LUCKILY = 45.58; // "Luckily, it was a Sunday" (45.58)
export const UNLUCKILY = 48.36; // "Unluckily, fifty-seven people died" (48.36)
export const JOHNSTON = 53.0; // "And David Johnston" (53.00)
export const RADIO = 55.04; // "radioed his last words" (55.04)
export const CORK = 66.84; // "When the quake knocked the cork out sideways" (66.84)
export const LATERAL = 70.56; // "It's called a lateral blast" (70.56)
export const DOME = 74.56; // "the mountain is growing back" (74.56)
export const ALIVE = 77.16; // "The mountain that blew sideways and lost thirteen hundred feet is still alive" (77.16)
/** the bulge on the north side swells while the mountain grumbles (12.22 "For two months" -> QUAKE) */
export const bulgeU = (tau: number) => (tau < 12.22 ? 0 : tau < QUAKE ? smooth((tau - 12.22) / (QUAKE - 12.22)) : tau < BLAST ? 1 : 0);
/** quake shake: trembles 29.5-31.7, then the slide carries the motion */
export const quakeU = (tau: number) => (tau < QUAKE ? 0 : tau < SLIDE ? smooth((tau - QUAKE) / 1.2) * (1 - smooth((tau - QUAKE - 0.6) / 1.2)) : 0);
/** the north face slides away: 31.7 -> ~35.7, the slab runs down to the valley */
export const slideU = (tau: number) => clamp01((tau - SLIDE) / 4);
/** the lateral blast cloud expands from the crater: 38.34 -> ~46, then hangs as ash */
export const blastU = (tau: number) => clamp01((tau - BLAST) / 8);
/** ash column climbs above the crater after the blast */
export const ashU = (tau: number) => clamp01((tau - BLAST) / 12);
/** the forest is flattened: 43.56 -> ~49, trees lie pointing away from the mountain */
export const flatU = (tau: number) => clamp01((tau - FLAT) / 6);
/** the lava dome grows back in the crater (74.18 -> end) */
export const domeU = (tau: number) => clamp01((tau - DOME) / 5);
/** the summit is gone once the blast goes off */
export const crater = (tau: number) => tau >= BLAST;

export type StHelensState = { tau: number; bulge: number; quake: number; slide: number; blast: number; ash: number; flat: number; dome: number; crater: boolean };
export const stHelensState = (tau: number): StHelensState => ({
  tau, bulge: bulgeU(tau), quake: quakeU(tau), slide: slideU(tau), blast: blastU(tau),
  ash: ashU(tau), flat: flatU(tau), dome: domeU(tau), crater: crater(tau),
});

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type Crowd = "panic" | "lodge" | "bulge" | "deadpan" | "science" | "callback" | "none";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
// chapter boundaries from words.json (first word of each chapter, frames at 30 fps)
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 224, light: "day", crowd: "panic", tau: (t) => 38.34 + t * 0.25 }, // hook: flash-forward, the blast cloud already looming over the valley
  { id: 2, a: 223, b: 583, light: "day", crowd: "lodge", tau: (t) => t }, // setting: perfect cone, then Spirit Lake + Harry's lodge
  { id: 3, a: 583, b: 899, light: "day", crowd: "bulge", tau: (t) => t }, // escalation: bulge, steam, sheriff, Harry says no
  { id: 4, a: 899, b: 1367, light: "day", crowd: "panic", tau: (t) => t }, // snap: quake, landslide, lateral blast, flattening
  { id: 5, a: 1367, b: 1794, light: "day", crowd: "deadpan", tau: (t) => t }, // deadpan: loggers home, Harry buried, Johnston's last words
  { id: 6, a: 1794, b: 2169, light: "day", crowd: "none", tau: (t) => t }, // explanation: champagne bottle, cork pops, crater wide
  { id: 7, a: 2169, b: 2315, light: "day", crowd: "science", tau: (t) => t }, // consequence: science changed, observatory
  { id: 8, a: 2315, b: TOTAL, light: "golden", crowd: "callback", tau: (t) => t }, // callback: golden crater, lava dome rising, still alive
];
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 2: 8, 5: 8, 6: 8, 7: 8, 8: 8 };
export const FLASH_AT = 223;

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
// VERTICAL 9:16: the mountain is far (z -300), so wides are centred on it and CUs stay tight on the lodge/post/bottle.
// shot 1 (hook, flash-forward): low in the valley, the blast cloud bears down on the lens
const S1a = (f: number) => dolly([0, 3, 110], [0, 40, -280], pushK(f, 0, 0.0025), { fov: 52 });
const S1b = (f: number) => dolly([2, 2.2, 95], [0, 35, -260], pushK(f, 100, 0.002, 0.006, 35), { fov: 48, roll: -0.03 });
// shot 2 (setting): perfect snow-capped cone wide, then glide down to Spirit Lake + the lodge
const S2a = (f: number) => zoom([0, 10, 130], [0, 60, -420], 52, pushK(f, 223, 0.0012));
const S2b = (f: number) => dolly([4, 4, 60], [0, 50, -380], pushK(f, 400, 0.0015), { fov: 48 });
const S2c = (f: number) => dolly([16, 2.4, -38], [10, 1.6, -58], pushK(f, 568, 0.002, 0.005, 30), { fov: 42, roll: 0.03 }); // cut to Harry at the lodge on "Harry Truman was eighty-three" (19.42 s)
// shot 3 (escalation): the bulge on the north face, steam puffs, then the sheriff at the lodge door
const S3a = (f: number) => dolly([0, 30, -60], [0, 55, -308], pushK(f, 583, 0.0015), { fov: 44 });
const S3b = (f: number) => dolly([14, 2.2, -44], [10, 1.5, -58], pushK(f, 724, 0.002, 0.005, 30), { fov: 40, roll: -0.03 }); // cut on "The sheriff told him to leave" (24.16 s = 725 f)
const S3c = (f: number) => dolly([12.5, 1.9, -50], [10, 1.7, -58], pushK(f, 777, 0.0025), { fov: 36 }); // cut to Harry's face on "Harry said no" (25.9 s = 777 f)
// shot 4 (snap): quake on the cone, the slide, the blast wide, the flattened forest
const S4a = (f: number) => dolly([0, 14, 100], [0, 60, -400], pushK(f, 899, 0.002, 0.006, 35), { fov: 50, roll: 0.02 }); // quake shake rides on top via kickAt
const S4b = (f: number) => dolly([0, 25, -20], [0, 50, -310], pushK(f, 964, 0.002), { fov: 46 }); // cut on "Its north face slid away" (32.14 s = 964 f)
const S4c = (f: number) => dolly([0, 18, 90], [0, 40, -280], pushK(f, 1153, 0.0015), { fov: 54 }); // cut on "It exploded sideways" (38.44 s = 1153 f)
const S4d = (f: number) => dolly([-6, 3, 40], [0, 2, -40], pushK(f, 1294, 0.002), { fov: 48, roll: -0.03 }); // cut on "flattening two hundred and thirty square miles" (43.14 s = 1294 f)
// shot 5 (deadpan): loggers at home, the buried lodge, Johnston at his post
const S5a = (f: number) => dolly([-8, 2.6, 44], [-14, 1.6, 30], pushK(f, 1367, 0.0015), { fov: 46 }); // loggers' houses, quiet Sunday
const S5b = (f: number) => dolly([16, 3, -40], [10, 1, -58], pushK(f, 1522, 0.002), { fov: 44 }); // cut on "Harry Truman was buried under his lodge" (50.84 s = 1525 f): lodge debris under ash
const S5c = (f: number) => dolly([-18, 2.2, 68], [-24, 1.8, 55], pushK(f, 1590, 0.002, 0.005, 30), { fov: 38, roll: 0.03 }); // cut on "And David Johnston" (53.0 s = 1590 f)
// shot 6 (explanation): the champagne bottle on a table, cork pops, then the crater wide
const S6a = (f: number) => dolly([1.6, 1.7, 25.5], [0, 1.2, 20], pushK(f, 1794, 0.0025), { fov: 38 }); // bottle CU
const S6b = (f: number) => dolly([2.2, 1.9, 26], [0, 1.4, 20], pushK(f, 2005, 0.002, 0.006, 30), { fov: 40, roll: -0.03 }); // cut on "When the quake knocked the cork out sideways" (66.84 s = 2005 f)
const S6c = (f: number) => dolly([0, 12, 110], [0, 70, -420], pushK(f, 2116, 0.0012), { fov: 50 }); // cut back to the crater on "It's called a lateral blast" (70.56 s = 2117 f)
// shot 7 (consequence): scientists at the observatory, the new crater rim — pulled back so the
// hut no longer fills the frame and both scientists are visible (was: 17 m out, hut filled the
// frame and the scientists were half-hidden behind its edges)
const S7a = (f: number) => dolly([-6, 4, 88], [-24, 2, 55], pushK(f, 2169, 0.0015), { fov: 46 });
const S7b = (f: number) => dolly([0, 20, 60], [0, 75, -420], pushK(f, 2250, 0.0015), { fov: 48 }); // glide up to the crater on "changed volcano science forever"
// shot 8 (callback, golden): the crater at sunset, the lava dome rising
const S8a = (f: number) => zoom([0, 14, 120], [0, 80, -420], 50, pushK(f, 2315, 0.0012));
const S8b = (f: number) => dolly([4, 8, 80], [0, 78, -415], pushK(f, 2339, 0.001, 0.005, 30), { fov: 46 }); // slow push on the dome

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 100, dur: 32, s: S1b }, // centred on 131 ("sideways," 4.36 s = 131 f), roll -0.03
  ],
  2: [
    { f: 223, s: S2a },
    { f: 400, dur: 24, s: S2b },
    { f: 568, cut: true, s: S2c },
  ],
  3: [
    { f: 583, s: S3a },
    { f: 724, cut: true, s: S3b },
    { f: 777, cut: true, s: S3c },
  ],
  4: [
    { f: 899, s: S4a },
    { f: 964, cut: true, s: S4b },
    { f: 1153, cut: true, s: S4c },
    { f: 1294, cut: true, s: S4d },
  ],
  5: [
    { f: 1367, s: S5a },
    { f: 1522, cut: true, s: S5b },
    { f: 1590, cut: true, s: S5c },
  ],
  6: [
    { f: 1794, s: S6a },
    { f: 2005, cut: true, s: S6b },
    { f: 2116, cut: true, s: S6c },
  ],
  7: [
    { f: 2169, s: S7a },
    { f: 2250, cut: true, s: S7b }, // CUT (was 24 f glide): look jumps ~475 m observatory->crater, a whip-pan in 75.07-75.40 s (QA 1 Des 2026); hard cut per skill "big jumps are cuts"
  ],
  8: [
    { f: 2315, s: S8a },
    { f: 2339, dur: 24, s: S8b },
  ],
};

// impact kicks: the quake, the slide, the blast, the cork pop. They start on the first frame at/after the
// event, flip sign every frame, decay to 0 in 7 f. The quake also shakes the mountain itself (world.ts).
const KICKS: [number, number][] = [
  [QUAKE, 1.0], [SLIDE, 1.2], [BLAST, 1.6], [BLAST + 0.5, 1.2], // quake + slide + blast
  [CORK, 0.7], // cork pops out of the bottle ("knocked the cork out sideways")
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

// ---------------- lens: EASY version has NO depth of field (all shots sharp) ----------------
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [{ f: 0, cInf: 0 }];
export const dofAt = (_f: number) => ({ cInf: 0, focus: undefined as ((f: number) => V3) | undefined });
export const focusAt = (id: number, f: number): V3 => camAt(id, f).look;

export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number };
// Vertical: no foreground framing objects — the 9:16 frame is too narrow for edge dressing.
export const FOREGROUND: Fg[] = [];
