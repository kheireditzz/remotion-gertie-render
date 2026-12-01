// Timeline of the Hindenburg short — "The Balloon That Burned in 34 Seconds" (Lakehurst NJ 1937).
// Vertical 9:16, 720x1280, 30 fps, 2573 frames (85.78 s voice). Shots timed to the voice words
// (~/cartoon-shorts-10/hindenburg/voice/words.json); camera grammar from the bridge short: continuous slow
// push-ins, symmetric ease-in-out glides ~23 f, big reframes are cuts, impacts are 7-frame kicks that flip
// sign every frame, no hand-held float. Every visual reaction lands 0-3 f before its word.
// Airship axis = Z (nose at z = +122, tail at z = -122). Field level y = 0, mooring mast at z = +140.
export const FPS = 30;
export const TOTAL = 2573;
export const D0 = 0; // field level (m)
export const SHIP_LEN = 244;
export const SHIP_R = 20;
export const SHIP_HALF = 122;
export const MAST_Z = 140;
export const MAST_H = 46;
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
export const FIRE_START = 39.9;  // "Then a flame appeared near the tail" ("Then" 39.96, "flame" 40.44)
export const FLAME_WORD = 40.44;
export const FALL_START = 41.5;  // the ship starts falling tail-first just after the fire races
export const FALL_WORD = 45.22;  // "fell" (45.22) — the great ship fell tail-first
export const GROUND_WORD = 48.02; // "ground." (48.02) — folded into the ground
export const WRECK_AT = 52.0;    // "burning skeleton." (51.88) — only the skeleton is left
export const LUCKILY = 53.04;
export const UNLUCKILY = 58.08;
export const SPARK = 74.02;      // "a spark jumped" (74.02)
export const ROPE_TOUCH = 72.38; // "When the wet ropes touched the ground" (72.38)
export const CALLBACK = 80.32;   // "Three days of luxury across the Atlantic" (80.32) — first word of the new callback
export const HUMANITY = 83.56;   // "Oh, the humanity!" (83.56)

/** hull centre height: cruising at 70, landing approach 70 -> 28 over the arrival (34.88-39.9),
 *  holds 28 while the fire starts, then the tail-first fall: the tail tip never goes below y = 2 —
 *  the ship pivots on its tail as it folds down, and settles flat (y = 6) once the pitch eases. */
export const shipY = (tau: number) => {
  if (tau < 34.88) return 70;
  if (tau < FIRE_START) return lin([[34.88, 70], [FIRE_START, 28]], tau);
  if (tau < FALL_START) return 28;
  const descent = 28 - 22 * smooth((tau - FALL_START) / 8);
  return Math.max(descent, 2 + SHIP_HALF * Math.sin(Math.abs(shipPitch(tau))));
};
/** tail-down pitch (rotation.x, negative = tail down): ramps to ~0.38 rad as the tail drops, then eases
 *  back to ~0 as the ship folds flat on the field by tau = 52 ("burning skeleton") */
export const shipPitch = (tau: number) => {
  if (tau < FALL_START + 0.5) return 0;
  const peak = -0.38 * smooth((tau - (FALL_START + 0.5)) / 6);
  if (tau < 48) return peak;
  return peak * (1 - smooth((tau - 48) / 4));
};
/** fire front position along the hull: starts at the tail at FIRE_START, races to the nose in ~5 s */
export const fireZ = (tau: number) => (tau < FIRE_START ? -SHIP_HALF : -SHIP_HALF + SHIP_LEN * clamp01((tau - FIRE_START) / 5));
export const fireU = (tau: number) => clamp01((tau - FIRE_START) / 5);
export const isWreck = (tau: number) => tau >= WRECK_AT;
/** height of a hull point at station z (pitch rotates the hull about its centre) */
export const fireY = (z: number, tau: number) => shipY(tau) - z * Math.sin(shipPitch(tau));
/** hull radius at station z (ellipsoid profile, pointed nose and tail) */
export const hullR = (z: number) => SHIP_R * Math.sqrt(Math.max(0, 1 - (z / (SHIP_HALF + 3)) ** 2));

export type HindenburgState = { tau: number; y: number; pitch: number; fireZ: number; fireU: number; wreck: boolean };
export const hindenburgState = (tau: number): HindenburgState => ({
  tau, y: shipY(tau), pitch: shipPitch(tau), fireZ: fireZ(tau), fireU: fireU(tau), wreck: isWreck(tau),
});

/** the 1930s airplane (consequence shot): flies along +X at y = 55, z = -20, crossing during 76.92-80.42 */
export const planeAt = (tau: number): V3 => [-130 + 260 * clamp01((tau - 76.92) / 3.5), 55, -20];

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type Crowd = "panic" | "street" | "crew" | "deadpan" | "explain" | "plane" | "callback";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
// chapter boundaries from words.json (first word of each chapter, frames at 30 fps)
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 296, light: "golden", crowd: "panic", tau: (t) => 40 + t * 0.55 }, // hook: flash-forward, the ship already burning and falling
  { id: 2, a: 296, b: 644, light: "day", crowd: "street", tau: (t) => t },
  { id: 3, a: 644, b: 1046, light: "day", crowd: "crew", tau: (t) => t },
  { id: 4, a: 1046, b: 1591, light: "golden", crowd: "panic", tau: (t) => t },
  { id: 5, a: 1591, b: 1872, light: "golden", crowd: "deadpan", tau: (t) => t },
  { id: 6, a: 1872, b: 2308, light: "day", crowd: "explain", tau: (t) => 36 + (t - 62.4) * 0.28 }, // rewind: the landing approach, ropes coming down
  { id: 7, a: 2308, b: 2413, light: "day", crowd: "plane", tau: (t) => t },
  { id: 8, a: 2413, b: TOTAL, light: "golden", crowd: "callback", tau: (t) => t },
];
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 2: 8, 3: 8, 5: 8, 6: 8, 7: 8, 8: 8 };
export const FLASH_AT = 296;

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
// ---- the fire races tail -> nose in ~5 s of story time, so any fixed lens loses it within
// seconds (round-1 stills showed a clean hull, no flame): the hook + snap lenses CHASE the
// fire front, ~110 m out on the +x side, keeping the burst centred while the hull recedes
// out of frame both ways. The ship is 244 m long — a lens within ~40 m of the hull surface
// sees nothing but hull, however it is aimed. ----
/** look point riding the fire front at story time tau */
const fireAt = (tau: number): V3 => [0, fireY(fireZ(tau), tau), fireZ(tau)];
// shot 1 (hook): low on the field, the burning ship bears down the lens, then the falling tail
const S1a = (f: number) => { const L = fireAt(40 + (f / FPS) * 0.55); return dolly([90, L[1] + 15, L[2] + 110], L, pushK(f, 0, 0.002), { fov: 50 }); };
const S1b = (f: number) => { const L = fireAt(40 + (f / FPS) * 0.55); return dolly([70, L[1] + 12, L[2] + 85], L, pushK(f, 140, 0.002, 0.006, 35), { fov: 46, roll: -0.04 }); };
// shot 2 (setting): front-quarter aerial of the whole airship + mooring mast, then a closer side shot
const S2a = (f: number) => zoom([70, 110, 330], [0, 50, -10], 44, pushK(f, 296, 0.0012));
const S2b = (f: number) => dolly([62, 42, 118], [0, 55, 0], pushK(f, 460, 0.0015, 0.005, 35), { fov: 44 });
// shot 3 (escalation): low looking up at the ship passing overhead, then the mast + ground crew
const S3a = (f: number) => dolly([0, 3, 40], [0, 66, -10], pushK(f, 644, 0.0015), { fov: 50, roll: 0.03 });
const S3b = (f: number) => dolly([26, 4, 172], [0, 14, 140], pushK(f, 840, 0.0015), { fov: 44 });
// shot 4 (snap): tail close-up as the flame appears, wide of the fall, wreck close-up
const S4a = (f: number) => { const L = fireAt(f / FPS); return dolly([95, L[1] + 28, L[2] - 115], L, pushK(f, 1046, 0.0008), { fov: 44, roll: 0.04 }); }; // chase the fire front (tail -> nose): a fixed lens on the tail showed only a charred tail + black band once the flame had raced to midship
const S4b = (f: number) => dolly([72, 18, 62], [0, 20, -20], pushK(f, 1300, 0.0012), { fov: 50 }); // cut on the fall (1357 "fell")
const S4c = (f: number) => dolly([95, 30, 45], [0, 6, -45], pushK(f, 1480, 0.002), { fov: 50, roll: -0.03 }); // the fallen ship, burning (1495)
// (was [60,18,10] -> [0,6,-55]: 40 m off the hull side, so the lying ship filled the frame as a golden
// blur at f1550; pulled back so the fallen ship reads whole with its char bands)
const S4d = (f: number) => dolly([62, 16, 5], [0, 7, -50], pushK(f, 1560, 0.002), { fov: 48, roll: -0.03 }); // the burning skeleton CU (1560)
// close on the wreck rings: the pulled-back S4c leaves the skeleton small in a loose frame (f1570 QA)
// shot 5 (deadpan): survivors walking away from the wreck, then the wreck wide
const S5a = (f: number) => dolly([14, 3, -38], [0, 4, -70], pushK(f, 1591, 0.0018), { fov: 42, roll: -0.03 });
const S5b = (f: number) => dolly([30, 30, 20], [0, 4, -60], pushK(f, 1720, 0.0015), { fov: 46 }); // QA fix v2 (kamera tertutup balok 62,0-62,67 dtk): lensa [38,14,4] ternyata masih duduk 3 m dari bidang cincin wreck z=-5 — cincin tetap memenuhi frame. Lensa baru dari ATAS-DEPAN (y 30, z 20): cincin terbaca sebagai rangka runtuh di lapangan, tidak ada yang melintas di depan lensa
// shot 6 (explanation): the wet rope touching the ground + the spark, then the ship in the storm
const S6a = (f: number) => dolly([26, 4, 112], [0, 8, 138], pushK(f, 1872, 0.0018), { fov: 42 }); // QA fix (balok menutupi frame di 62,67 dtk): lensa lama [12,3,128] berdiri 12 m dari tiang tambat dan menatap ke atas — kaki/balok tiang memenuhi frame; lensa baru 38 m dari tiang, tiang + tali + kru terbaca utuh
const S6b = (f: number) => dolly([62, 32, 185], [0, 42, 70], pushK(f, 2100, 0.0012), { fov: 48 }); // cut on "Flying through stormy air" (2034)
// shot 7 (consequence): the airplane crossing the sky where the airship used to be
// QA fix (shot beku/kosong 77,4-80,3 dtk): lensa lama menatap titik tetap [0,55,-20] sementara
// pesawat melintas 260 m dalam 3,5 dtk — pesawat hanya sebentar di tengah frame, selebihnya
// langit + tanah kosong tanpa gerakan. Sekarang lensa mengikuti pesawat (tracking) + creeping.
const S7a = (f: number) => { const P = planeAt(T(f)); return dolly([P[0] - 18, P[1] + 6, P[2] + 48], P, pushK(f, 2308, 0.0015), { fov: 46 }); };
// shot 8 (callback): Morrison at the microphone, golden, the wreck smoking behind him
const S8a = (f: number) => dolly([5, 2.6, 96], [0, 2.2, 104], pushK(f, 2413, 0.0018), { fov: 40 });
const S8b = (f: number) => dolly([28, 9, 62], [0, 6, 100], pushK(f, 2480, 0.0012), { fov: 48 });

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 140, dur: 32, s: S1b },
  ],
  2: [
    { f: 296, s: S2a },
    { f: 460, dur: 24, s: S2b },
  ],
  3: [
    { f: 644, s: S3a },
    { f: 840, dur: 24, s: S3b },
  ],
  4: [
    { f: 1046, s: S4a },
    { f: 1300, cut: true, s: S4b }, // cut to the wide on the fall (1357 "fell")
    { f: 1480, cut: true, s: S4c }, // cut to the fallen ship (1495)
    { f: 1560, cut: true, s: S4d }, // cut to the burning skeleton (1556 "burning skeleton")
  ],
  5: [
    { f: 1591, s: S5a },
    { f: 1720, dur: 40, s: S5b }, // QA fix: glide diperpanjang 24 -> 40 f (lensa baru bergerak lebih jauh: naik ke y 30 + mundur ke z 20)
  ],
  6: [
    { f: 1872, s: S6a },
    { f: 2100, cut: true, s: S6b }, // cut to the ship in the storm (2034 "Flying through stormy air")
  ],
  7: [{ f: 2308, s: S7a }],
  8: [
    { f: 2413, s: S8a },
    { f: 2480, dur: 24, s: S8b },
  ],
};

// impact kicks: the flame appears, the fire races, the ship falls, it hits the ground, the spark jumps.
const KICKS: [number, number][] = [
  [FLAME_WORD, 0.8], [43.24, 0.6], [FALL_WORD, 1.2], [GROUND_WORD, 1.6], [SPARK, 0.5],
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

// ---------------- lens: EASY version has NO depth of field (all shots sharp) ----------------
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [{ f: 0, cInf: 0 }];
export const dofAt = (_f: number) => ({ cInf: 0, focus: undefined as ((f: number) => V3) | undefined });
export const focusAt = (id: number, f: number): V3 => camAt(id, f).look;

export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [];
