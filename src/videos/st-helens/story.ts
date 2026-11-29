// Timeline of the St. Helens short — "The Mountain That Blew Sideways" (Mount St. Helens, 18 May 1980).
// Vertical 9:16, 1080x1920, 30 fps, 2381 frames (79.344 s voice). Shots timed to the voice words
// (~/cartoon-shorts-10/st-helens/voice/words.json); camera grammar from the bridge short: continuous slow
// push-ins, symmetric ease-in-out glides ~23 f, big reframes are cuts, impacts are 7-frame kicks that flip
// sign every frame, no hand-held float. Every visual reaction lands 0-3 f before its word.
// World axis: the mountain stands far north (z = -300, peak y = 150); Spirit Lake + Harry's lodge sit on
// its south shore (z ~ -60); the valley floor runs z = -120..200; Johnston's ridge post is at z = 55.
export const FPS = 30;
export const TOTAL = 2381;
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
export const QUAKE = 29.5; // "a magnitude five-point-one earthquake shook it" (words.json 29.50)
export const SLIDE = 31.7; // "Its north face slid away" (31.70)
export const BLAST = 38.34; // "It exploded sideways" (38.34)
export const FLAT = 43.56; // "flattening two hundred and thirty square miles" (43.56)
export const LUCKILY = 45.9; // "Luckily, it was a Sunday" (45.90)
export const UNLUCKILY = 48.88; // "Unluckily, fifty-seven people died" (48.88)
export const JOHNSTON = 53.38; // "And David Johnston" (53.38)
export const RADIO = 55.16; // "radioed his last words" (55.16)
export const CORK = 66.42; // "When the quake knocked the cork out sideways" (66.42)
export const LATERAL = 70.04; // "It's called a lateral blast" (70.04)
export const DOME = 74.18; // "a lava dome rising in the crater" (74.18)
export const ALIVE = 77.2; // "Mount St. Helens is still alive" (77.20)
/** the bulge on the north side swells while the mountain grumbles (12.40 "For two months" -> QUAKE) */
export const bulgeU = (tau: number) => (tau < 12.4 ? 0 : tau < QUAKE ? smooth((tau - 12.4) / (QUAKE - 12.4)) : tau < BLAST ? 1 : 0);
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
  { id: 2, a: 224, b: 575, light: "day", crowd: "lodge", tau: (t) => t }, // setting: perfect cone, then Spirit Lake + Harry's lodge
  { id: 3, a: 575, b: 885, light: "day", crowd: "bulge", tau: (t) => t }, // escalation: bulge, steam, sheriff, Harry says no
  { id: 4, a: 885, b: 1377, light: "day", crowd: "panic", tau: (t) => t }, // snap: quake, landslide, lateral blast, flattening
  { id: 5, a: 1377, b: 1785, light: "day", crowd: "deadpan", tau: (t) => t }, // deadpan: loggers home, Harry buried, Johnston's last words
  { id: 6, a: 1785, b: 2150, light: "day", crowd: "none", tau: (t) => t }, // explanation: champagne bottle, cork pops, crater wide
  { id: 7, a: 2150, b: 2316, light: "day", crowd: "science", tau: (t) => t }, // consequence: science changed, observatory
  { id: 8, a: 2316, b: TOTAL, light: "golden", crowd: "callback", tau: (t) => t }, // callback: golden crater, lava dome rising, still alive
];
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 2: 8, 5: 8, 6: 8, 7: 8, 8: 8 };
export const FLASH_AT = 224;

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
const S2a = (f: number) => zoom([0, 10, 130], [0, 60, -420], 52, pushK(f, 224, 0.0012));
const S2b = (f: number) => dolly([4, 4, 60], [0, 50, -380], pushK(f, 400, 0.0015), { fov: 48 });
const S2c = (f: number) => dolly([16, 2.4, -38], [10, 1.6, -58], pushK(f, 560, 0.002, 0.005, 30), { fov: 42, roll: 0.03 }); // cut to Harry at the lodge on "Harry Truman was eighty-three" (19.16 s)
// shot 3 (escalation): the bulge on the north face, steam puffs, then the sheriff at the lodge door
const S3a = (f: number) => dolly([0, 30, -60], [0, 55, -308], pushK(f, 575, 0.0015), { fov: 44 });
const S3b = (f: number) => dolly([14, 2.2, -44], [10, 1.5, -58], pushK(f, 720, 0.002, 0.005, 30), { fov: 40, roll: -0.03 }); // cut on "The sheriff told him to leave" (24.04 s = 721 f)
const S3c = (f: number) => dolly([12.5, 1.9, -50], [10, 1.7, -58], pushK(f, 766, 0.0025), { fov: 36 }); // cut to Harry's face on "Harry said no" (25.52 s = 766 f)
// shot 4 (snap): quake on the cone, the slide, the blast wide, the flattened forest
const S4a = (f: number) => dolly([0, 14, 100], [0, 60, -400], pushK(f, 885, 0.002, 0.006, 35), { fov: 50, roll: 0.02 }); // quake shake rides on top via kickAt
const S4b = (f: number) => dolly([0, 25, -20], [0, 50, -310], pushK(f, 951, 0.002), { fov: 46 }); // cut on "Its north face slid away" (31.70 s = 951 f)
const S4c = (f: number) => dolly([0, 18, 90], [0, 40, -280], pushK(f, 1150, 0.0015), { fov: 54 }); // cut on "It exploded sideways" (38.34 s = 1150 f)
const S4d = (f: number) => dolly([-6, 3, 40], [0, 2, -40], pushK(f, 1307, 0.002), { fov: 48, roll: -0.03 }); // cut on "flattening two hundred and thirty square miles" (43.56 s = 1307 f)
// shot 5 (deadpan): loggers at home, the buried lodge, Johnston at his post
const S5a = (f: number) => dolly([-8, 2.6, 44], [-14, 1.6, 30], pushK(f, 1377, 0.0015), { fov: 46 }); // loggers' houses, quiet Sunday
const S5b = (f: number) => dolly([16, 3, -40], [10, 1, -58], pushK(f, 1530, 0.002), { fov: 44 }); // cut on "Harry Truman was buried under his lodge" (51.10 s = 1533 f): lodge debris under ash
const S5c = (f: number) => dolly([-18, 2.2, 68], [-24, 1.8, 55], pushK(f, 1601, 0.002, 0.005, 30), { fov: 38, roll: 0.03 }); // cut on "And David Johnston" (53.38 s = 1601 f)
// shot 6 (explanation): the champagne bottle on a table, cork pops, then the crater wide
const S6a = (f: number) => dolly([1.6, 1.7, 25.5], [0, 1.2, 20], pushK(f, 1785, 0.0025), { fov: 38 }); // bottle CU
const S6b = (f: number) => dolly([2.2, 1.9, 26], [0, 1.4, 20], pushK(f, 1993, 0.002, 0.006, 30), { fov: 40, roll: -0.03 }); // cut on "When the quake knocked the cork out sideways" (66.42 s = 1993 f)
const S6c = (f: number) => dolly([0, 12, 110], [0, 70, -420], pushK(f, 2100, 0.0012), { fov: 50 }); // cut back to the crater on "It's called a lateral blast" (70.04 s = 2101 f)
// shot 7 (consequence): scientists at the observatory, the new crater rim
const S7a = (f: number) => dolly([-14, 3, 72], [-24, 2, 55], pushK(f, 2150, 0.0015), { fov: 44 });
const S7b = (f: number) => dolly([0, 20, 60], [0, 75, -420], pushK(f, 2230, 0.0015), { fov: 48 }); // glide up to the crater on "changed volcano science forever"
// shot 8 (callback, golden): the crater at sunset, the lava dome rising
const S8a = (f: number) => zoom([0, 14, 120], [0, 80, -420], 50, pushK(f, 2316, 0.0012));
const S8b = (f: number) => dolly([4, 8, 80], [0, 78, -415], pushK(f, 2340, 0.001, 0.005, 30), { fov: 46 }); // slow push on the dome

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 100, dur: 32, s: S1b }, // centred on 131 ("sideways," 4.36 s = 131 f), roll -0.03
  ],
  2: [
    { f: 224, s: S2a },
    { f: 400, dur: 24, s: S2b },
    { f: 560, cut: true, s: S2c },
  ],
  3: [
    { f: 575, s: S3a },
    { f: 720, cut: true, s: S3b },
    { f: 766, cut: true, s: S3c },
  ],
  4: [
    { f: 885, s: S4a },
    { f: 951, cut: true, s: S4b },
    { f: 1150, cut: true, s: S4c },
    { f: 1307, cut: true, s: S4d },
  ],
  5: [
    { f: 1377, s: S5a },
    { f: 1530, cut: true, s: S5b },
    { f: 1601, cut: true, s: S5c },
  ],
  6: [
    { f: 1785, s: S6a },
    { f: 1993, cut: true, s: S6b },
    { f: 2100, cut: true, s: S6c },
  ],
  7: [
    { f: 2150, s: S7a },
    { f: 2230, dur: 24, s: S7b },
  ],
  8: [
    { f: 2316, s: S8a },
    { f: 2340, dur: 24, s: S8b },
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

// ---------------- lens: depth of field + foreground framing ----------------
/** Lens blur per shot (thin lens). cInf = blur-disc radius in px at 1080x1920 for things at infinity; 0 = all sharp.
 *  DOF on in ~1/3 of shots; establishing/wide shots stay sharp. Entries switch on cuts or ramp with the camera glide. */
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
const lodgeFace = (f: number): V3 => [10, 1.7, -58];
const harryFace = (f: number): V3 => [10, 1.7, -58];
const bottleTop = (f: number): V3 => [0, 1.4, 20];
const johnstonFace = (f: number): V3 => [-24, 1.8, 55];
export const DOF: Dof[] = [
  { f: 0, cInf: 14, focus: (f) => [0, 35, -260] }, // hook: the blast cloud sharp, valley soft
  { f: 224, cInf: 0 }, // setting wide (establishing)
  { f: 560, cInf: 12, focus: harryFace }, // Harry at the lodge
  { f: 575, cInf: 12, focus: (f) => [0, 55, -308] }, // bulge CU
  { f: 720, cInf: 12, focus: lodgeFace }, // sheriff at the lodge
  { f: 885, cInf: 0 }, // snap wides stay sharp
  { f: 1377, cInf: 10, focus: () => [-14, 1.6, 30] }, // loggers at home MS
  { f: 1601, cInf: 14, focus: johnstonFace }, // Johnston radioing
  { f: 1785, cInf: 14, focus: bottleTop }, // champagne bottle CU
  { f: 2100, cInf: 0 }, // crater wide
  { f: 2150, cInf: 10, focus: () => [-24, 2, 55] }, // observatory MS
  { f: 2316, cInf: 2, focus: (f) => [0, 88, -420] }, // golden callback: focus on the dome, mild blur only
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
