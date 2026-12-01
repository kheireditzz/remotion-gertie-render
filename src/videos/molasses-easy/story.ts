// Timeline of the molasses short — VERTICAL 9:16 version (MolassesVertical, 1080x1920). Shots timed to the
// voice words (~/molasses-short/voice/words.json), the flood physics and the camera grammar from the bridge
// short: continuous slow push-ins; symmetric ease-in-out moves ~23 f; big reframes are cuts; impacts are
// 7-frame kicks that flip sign every frame; no hand-held float. 30 fps, 8734 frames (291.12 s).
// Shot boundaries, word timings and physics are IDENTICAL to the 16:9 version (src/videos/molasses/story.ts);
// only the cameras were reframed for vertical: subjects centred, cameras closer, FOVs widened where a group
// must fit the narrow frame. NOT a crop of the 16:9 image — every shot is reframed in the 3D world.
export const FPS = 30;
export const TOTAL = 8734;
export const D0 = 0; // street level (m)
export const TANK: V3 = [0, 0, -45]; // tank centre; radius 13.5 m, height 15 m
export const TANK_R = 13.5;
export const TANK_H = 15;
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
/** wave-front easing: quadratic ease-out (initial slope 2, not 4). The quartic easeOut made the
 *  burst dome/flood front sweep toward the lens at ~53 m/s in the first frames (QA Ep2 33.83-34.13 dtk,
 *  YDIF 21.66) — halving the initial speed keeps the burst dramatic but readable, same arrival time. */
const waveEase = (u: number) => 1 - (1 - clamp01(u)) ** 2;
const lin = (pts: [number, number][], x: number) => {
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
  }
  return pts[pts.length - 1][1];
};

// ---------------- story physics (tau = story time in seconds) ----------------
export const SNAP = 132.63; // "burst open" (words.json); rivets pop from ~120.9
export const RIVETS = 120.89;
export const WAVE_Z0 = -31; // tank near face
export const WAVE_Z1 = 75; // how far down Commercial Street the flood reaches
export const FLOOD_MAX = 0.9; // flood depth on the street (m)
/** wave front position along the street: bursts out of the tank at SNAP, reaches the far end ~8 s later */
export const waveZ = (tau: number) => tau < SNAP + 0.7 ? WAVE_Z0 : WAVE_Z0 + (WAVE_Z1 - WAVE_Z0) * waveEase((tau - (SNAP + 0.7)) / 8);
/** flood depth on the street: rises to knee/waist depth over ~12 s after the burst */
export const floodY = (tau: number) => tau < SNAP ? 0 : FLOOD_MAX * smooth((tau - SNAP) / 12) * (1 - smooth((tau - 230) / 10));
export const broken = (tau: number) => tau >= SNAP;
/** tank groan: the steel shudders as pressure climbs (120.9 -> SNAP) */
export const groan = (tau: number) => (tau < RIVETS ? 0 : lin([[RIVETS, 0], [SNAP, 1]], tau));

export type MolassesState = { waveZ: number; floodY: number; broken: boolean; snap: number; groan: number };
export const molassesState = (tau: number): MolassesState => ({
  waveZ: waveZ(tau), floodY: floodY(tau), broken: broken(tau),
  snap: clamp01((tau - SNAP) / 0.7), groan: groan(tau),
});

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type Crowd = "street" | "leak" | "rush" | "panic" | "flood" | "rescue" | "court" | "law" | "smell" | "none";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number; towns?: boolean };
// chapter boundaries from words.json (first word of each chapter, frames at 30 fps)
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 136, light: "day", crowd: "panic", tau: (t) => 132 + t * 0.6 }, // hook: flash-forward to the wave, slowed so the front looms but never reaches the lens (wave delayed 0.7s after the burst)
  { id: 2, a: 136, b: 761, light: "day", crowd: "street", tau: (t) => t, towns: true },
  { id: 3, a: 761, b: 1729, light: "day", crowd: "street", tau: (t) => t },
  { id: 4, a: 1729, b: 2283, light: "day", crowd: "leak", tau: (t) => t },
  { id: 5, a: 2283, b: 2986, light: "day", crowd: "rush", tau: (t) => t },
  { id: 6, a: 2986, b: 3285, light: "day", crowd: "none", tau: (t) => t },
  { id: 7, a: 3285, b: 3960, light: "day", crowd: "street", tau: (t) => t, towns: true },
  { id: 8, a: 3960, b: 4914, light: "day", crowd: "panic", tau: (t) => t },
  { id: 9, a: 4914, b: 5866, light: "day", crowd: "rescue", tau: (t) => t },
  { id: 10, a: 5866, b: 5988, light: "day", crowd: "flood", tau: (t) => t },
  { id: 11, a: 5988, b: 7153, light: "day", crowd: "flood", tau: (t) => t },
  { id: 12, a: 7153, b: 7768, light: "day", crowd: "court", tau: (t) => t },
  { id: 13, a: 7768, b: 8409, light: "day", crowd: "law", tau: (t) => t },
  { id: 14, a: 8409, b: TOTAL, light: "golden", crowd: "smell", tau: (t) => t, towns: true },
];
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 2: 8, 6: 8, 8: 6, 9: 8, 12: 8, 13: 8, 14: 8 };
export const FLASH_AT = 136;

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
/** zoom push (camera stays put, for lenses next to walls/tank): tan(fov/2) shrinks by k */
const zoom = (pos: V3, look: V3, fov: number, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos, look, fov: (360 / Math.PI) * Math.atan(Math.tan((fov * Math.PI) / 360) * k), ...rest });

// ---- framings (f -> camera); each pushes in from the frame its key starts ----
// VERTICAL 9:16: horizontal FOV is only ~0.56x the vertical FOV, so wide 16:9 group framings cannot be kept
// by widening the lens alone — cameras move closer / pull back so the subject group fits the narrow frame,
// wides are centred over the street, and CUs stay tight (they already fit).
// shot 1 (hook, flash-forward): low on the street, the wave front bears down on the lens (stays 9+ m ahead of it)
const S1a = (f: number) => dolly([0, 1.5, 48], [0, 3, 0], pushK(f, 0, 0.0025), { fov: 50 });
const S1b = (f: number) => dolly([1.5, 1.2, 42], [0, 2.5, -5], pushK(f, 73, 0.002, 0.006, 35), { fov: 46, roll: -0.03 });
// shot 2 (setting aerial): high over Commercial Street, tank at the far end, harbour behind it (centred over the street for vertical)
const S2a = (f: number) => zoom([6, 26, 62], [0, 6, -25], 50, pushK(f, 132, 0.0015));
const S2b = (f: number) => zoom([4, 20, 48], [0, 5, -30], 46, pushK(f, 420, 0.0015, 0.005, 35));
// shot 3 (the tank): Jell + workers at the tank base, then a CU of the steel wall
// (pulled back + slow push: the 16:9 push-in closes to 45% distance, which in vertical cuts the group)
const S3a = (f: number) => dolly([6.5, 2.8, -14], [1, 2.2, -30], pushK(f, 761, 0.001), { fov: 48 });
const S3b = (f: number) => dolly([3.5, 1.9, -24], [0, 1.8, -31.5], pushK(f, 1150, 0.0025), { fov: 42, roll: 0.03 });
const S3c = (f: number) => dolly([2.2, 1.6, -27.5], [-1.5, 2.0, -31.8], pushK(f, 1280, 0.003), { fov: 38 }); // QA fix ronde 2b (1 Des 2026): rate 0.001 -> 0.003 — hold 56.57-57.60 dtk Ep1 YDIF 0.15 (lama) / 0.23 (rate 0.002, ronde 1), masih < 0,3. JANGAN tambah drift lateral: percobaan drift +0.003 m/f membuat frame 1700 BLANK (lensa 1,2 m dari dinding, frame jatuh di petak baja tanpa fitur). Rate 0.003 saja: framing terbukti aman oleh still 1697/1728 ronde 1 (tiang tetap di frame, hanya membesar).
// shot 4 (the leak): low at the tank base, kids with buckets catching drips (pulled back + slow push: 4 kids span 6.6 m)
const S4a = (f: number) => dolly([6.5, 1.6, -15], [0, 0.8, -30.5], pushK(f, 1729, 0.0012), { fov: 50 });
const S4b = (f: number) => dolly([1.5, 0.8, -27.5], [-1.5, 0.6, -31.5], pushK(f, 1930, 0.002, 0.005, 30), { fov: 40, roll: -0.03 });
// shot 5 (the rush): workers rolling barrels, hose into the tank (pulled back + slow push: the line spans 7.2 m)
const S5a = (f: number) => dolly([5, 2.4, -10], [0, 1.4, -28], pushK(f, 2283, 0.001), { fov: 50 }); // QA fix ronde 2 (1 Des 2026): pos x 9 -> 5 — kamera lama (x 9) berjalan DI DALAM deret rumah kanan (fasad x 7,5): dinding bata pink memenuhi frame 2283-~2465 dan kamera menembus dinding samping rumah di f~2434 (pop 81,13 dtk Ep1, YDIF 13,28). Dari x 5 kamera 2,5 m bebas dari fasad.
const S5b = (f: number) => dolly([8, 2.4, -14], [0, 1.4, -29], pushK(f, 2620, 0.0008), { fov: 50 });
// shot 6 (the ferment): dough bowl on a barrel (analogy insert), then the tank with gas puffs
const S6a = (f: number) => dolly([1.6, 1.5, -22.5], [0, 1.0, -25.5], pushK(f, 2986, 0.0025), { fov: 40 });
const S6b = (f: number) => dolly([5, 3.2, -18], [0, 6, -32], pushK(f, 3156, 0.002), { fov: 44, roll: 0.03 });
// shot 7 (the day): busy lunch-hour street wide, then rivet CU on the tank wall
const S7a = (f: number) => dolly([0, 3.2, 42], [0, 2, -20], pushK(f, 3285, 0.0015), { fov: 50 });
const S7b = (f: number) => dolly([-3, 1.8, -26], [-2, 2.2, -31.8], pushK(f, 3624, 0.0025, 0.006, 30), { fov: 38, roll: -0.035 });
// shot 8 (snap): seam insert from above the wave, wave aerial, low wave shot down the street, flood + streetcar
// S8a pulled back + up: at the 16:9 position the burst dome fills the narrow frame as a featureless brown blob
const S8a = (f: number) => dolly([-5, 14, -6], [-1, 2, -32], pushK(f, 3976, 0.0025), { fov: 60 }); // QA fix 1 Des 2026: punch 0.006 dihapus — kamera ikut melesat ke arah gelombang tepat saat burst (Ep2 33.83 dtk), memperbesar lonjakan YDIF; kick impact tetap ada
const S8b = (f: number) => dolly([0, 18, 30], [0, 2, -5], pushK(f, 4020, 0.002), { fov: 48 });
const S8c = (f: number) => dolly([0, 1.5, 20], [0, 2, 55], pushK(f, 4300, 0.002, 0.005, 35), { fov: 48, roll: 0.04 });
const S8d = (f: number) => dolly([-4, 2.0, 18], [0, 1.5, -2], pushK(f, 4600, 0.002), { fov: 44, roll: -0.03 });
// shot 9 (the rescue): waist-deep people, firemen with hoses — shot from the LEFT: the tipped streetcar sits at
// x ~3.9, z 8.5..15.5, and the 16:9 lens stood right beside it (its sunlit windows filled the frame edge).
// Slow pushes: the 16:9 rates close to 45% distance, which in vertical cuts the group mid-body.
const S9a = (f: number) => dolly([-5, 1.8, 19], [0, 1.0, 0], pushK(f, 4914, 0.001), { fov: 48 });
const S9b = (f: number) => dolly([-2, 1.8, 16], [0, 1.0, 0], pushK(f, 5300, 0.0006), { fov: 50, roll: 0.03 }); // pulled further back + centred: the waders spread z -2.5..3, and the near ones sit at the frame edge when the lens is close
// shot 10 (deadpan): two sitters in the molasses, "Luckily... Unluckily..."
const S10a = (f: number) => dolly([1.8, 2.0, 10], [0, 1.0, 4], pushK(f, 5866, 0.0018), { fov: 44, roll: -0.03 }); // camera above the flood (y 0.9) so the brown surface reads around the waist-deep sitters, not as an edge-on line
// shot 11 (physics): honey ladle CU, then the wave in slow motion wide
const S11a = (f: number) => dolly([1.2, 1.6, -22.5], [0, 1.2, -25.5], pushK(f, 5988, 0.0025), { fov: 38 }); // aim at the ladle + honey drip (y 1.2-1.9), whole barrel assembly in frame
const S11b = (f: number) => dolly([0, 12, 48], [0, 2, 0], pushK(f, 6180, 0.0006), { fov: 50 }); // slow push: at 0.0015 the wide ends 16 m out and the 15 m wave overflows the frame
const S11c = (f: number) => dolly([2, 1.2, 16], [0, 1.6, -4], pushK(f, 6900, 0.0015), { fov: 44, roll: 0.03 });
// shot 12 (the blame): courthouse steps, Jell + judge (pulled back + slow push: the group spans 6 m)
const S12a = (f: number) => dolly([5, 2.4, 34], [0.5, 1.6, 19], pushK(f, 7153, 0.001), { fov: 48 });
const S12b = (f: number) => dolly([1.8, 1.7, 24], [0.5, 1.5, 19.5], pushK(f, 7450, 0.0025), { fov: 40, roll: -0.03 });
// shot 13 (the law): engineer stamping the plans
const S13a = (f: number) => dolly([3.2, 1.9, 26], [0, 1.2, 18], pushK(f, 7768, 0.002), { fov: 44 });
const S13b = (f: number) => dolly([1.4, 1.5, 21], [0, 1.1, 17.5], pushK(f, 8304, 0.0025, 0.005, 30), { fov: 40 });
// shot 14 (callback): golden street wide, people smelling the air
const S14a = (f: number) => zoom([0, 12, 62], [0, 3, -5], 48, pushK(f, 8409, 0.0015));
const S14b = (f: number) => dolly([6, 3.5, 34], [0, 2, -2], pushK(f, 8666, 0.0015), { fov: 46 });

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 73, dur: 32, s: S1b }, // centred on 89 ("faster than a horse"), roll -0.03
  ],
  2: [
    { f: 132, s: S2a },
    { f: 420, dur: 20, s: S2b },
  ],
  3: [
    { f: 761, s: S3a },
    { f: 1150, dur: 40, s: S3b }, // QA fix 1 Des 2026: dur 24 -> 40 (glide 38.70-38.97 dtk Ep1 terlalu cepat)
    { f: 1280, cut: true, s: S3c }, // cut to the steel wall CU on "never had the steel inspected" (1283)
  ],
  4: [
    { f: 1729, s: S4a },
    { f: 1930, cut: true, s: S4b }, // centred on 1942 ("like free candy") — QA fix ronde 2 (1 Des 2026): glide 40 f MASIH puncak YDIF 16.47 selama 15 f (dolly 13 m terlalu jauh untuk glide); ganti hard cut bersih, sesuai skill "hard cuts on big jumps"
  ],
  5: [
    { f: 2283, s: S5a },
    { f: 2620, dur: 24, s: S5b },
  ],
  6: [
    { f: 2986, s: S6a }, // dough bowl insert
    { f: 3156, cut: true, s: S6b }, // cut back to the tank on "Gas means pressure" (3159)
  ],
  7: [
    { f: 3285, s: S7a },
    { f: 3624, cut: true, s: S7b }, // cut to the rivets on "The rivets began to pop" (3627)
  ],
  8: [
    { f: 3976, s: S8a }, // cut to the seam on "burst open" (3979)
    { f: 4020, cut: true, s: S8b }, // cut to the aerial as the wave comes out
    { f: 4300, cut: true, s: S8c }, // low wave shot
    { f: 4600, cut: true, s: S8d }, // QA fix 1 Des 2026: glide 24 f -> hard cut — look berbalik ~180° (dari +z ke -z) dalam 0,8 dtk, whip-pan; konsisten dengan cut S8b/S8c di shot yang sama; pop 54.10 dtk Ep2 ada di puncak glide ini
  ],
  9: [
    { f: 4914, s: S9a },
    { f: 5300, dur: 24, s: S9b },
  ],
  10: [{ f: 5866, s: S10a }],
  11: [
    { f: 5988, s: S11a }, // honey ladle CU
    { f: 6180, cut: true, s: S11b }, // wide on "gravity alone" (6183)
    { f: 6900, dur: 40, s: S11c }, // QA fix 1 Des 2026: dur 24 -> 40 (glide 34.83-35.00 dtk Ep3 terlalu cepat; drop 32 m dari wide tinggi)
  ],
  12: [
    { f: 7153, s: S12a },
    { f: 7450, dur: 40, s: S12b }, // QA fix 1 Des 2026: dur 24 -> 40 (glide 53.07-53.53 dtk Ep3 terlalu cepat)
  ],
  13: [
    { f: 7768, s: S13a },
    { f: 8304, dur: 40, s: S13b }, // centred on 8316 ("engineer's stamp") — QA fix 1 Des 2026: dur 24 -> 40 (glide 81.63-81.83 dtk Ep3 bertabrakan dengan kick stamp)
  ],
  14: [
    { f: 8409, s: S14a },
    { f: 8666, dur: 24, s: S14b }, // centred on 8678 ("smell molasses in the air")
  ],
};

// impact kicks: rivet pops, the burst, the wave slamming the streetcar, stamp blows on the plans.
// They start on the first frame at/after the event, flip sign every frame, decay to 0 in 7 f.
const KICKS: [number, number][] = [
  [RIVETS, 0.6], [SNAP, 1.2], [SNAP + 0.5, 1.6], // burst + wave slam
  [148.23, 0.7], // wave hits the streetcar ("tipped a streetcar", words.json 148.23 s)
  [276.89, 0.5], [277.19, 0.5], [277.85, 0.7], // stamp blows on "professional engineer's stamp" (words.json)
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
const tankWall = (f: number): V3 => [-1.5, 2.0, -31.8];
const kidFace = (f: number): V3 => [-1, 0.9, -31];
export const DOF: Dof[] = [
  { f: 0, cInf: 14, focus: (f) => [0, 2.6, waveZ(132 + (f / FPS) * 0.6)] }, // hook: the wave front sharp, street soft
  { f: 136, cInf: 0 }, // setting aerial (establishing)
  { f: 761, cInf: 10, focus: () => [0, 2.0, -30] }, // Jell + workers at the tank
  { f: 1450, cInf: 14, focus: tankWall }, // steel wall CU
  { f: 1729, cInf: 12, focus: kidFace }, // kids with buckets
  { f: 2283, cInf: 0 }, // rush (busy, kept sharp)
  { f: 2986, cInf: 14, focus: () => [0, 1.0, -25.5] }, // dough bowl CU
  { f: 3120, cInf: 8 }, // tank with gas puffs
  { f: 3285, cInf: 0 }, // lunch-hour street wide
  { f: 3600, cInf: 14, focus: tankWall }, // rivet CU
  { f: 3960, cInf: 12 }, // seam insert, focus = look
  { f: 4020, cInf: 0 }, // wave aerial + low wave
  { f: 4914, cInf: 10, focus: () => [0, 1.0, 0] }, // rescue MS
  { f: 5866, cInf: 16, focus: () => [0, 1.0, 4] }, // deadpan sitters: faces sharp, street ~13 px
  { f: 5988, cInf: 14, focus: () => [0, 0.9, -25.2] }, // honey ladle CU
  { f: 6400, cInf: 0 }, // physics wide
  { f: 7153, cInf: 10, focus: () => [0.5, 1.5, 19.5] }, // court MS
  { f: 7768, cInf: 12, focus: () => [0, 1.1, 17.5] }, // engineer stamping plans
  { f: 8409, cInf: 5 }, // golden callback: mild, focus = look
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
// Vertical: no foreground framing objects — the 9:16 frame is too narrow for edge dressing; a cart/bush at
// the frame edge would sit outside the picture or block the subject. (16:9 version keeps cart + bush.)
export const FOREGROUND: Fg[] = [];
