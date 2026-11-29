// Timeline of the Alaska short — "The Earthquake That Turned Ground Into Liquid" (Anchorage 1964).
// Vertical 9:16, 1080x1920, 30 fps, 2633 frames (87.74 s voice). Shots timed to the voice words
// (~/cartoon-shorts-10/alaska-quake/voice/words.json); camera grammar from the bridge short: continuous
// slow push-ins, symmetric ease-in-out glides ~23 f, big reframes are cuts, impacts are 7-frame kicks
// that flip sign every frame, no hand-held float. Every visual reaction lands 0-3 f before its word.
// Street axis = Z (Fourth Avenue, Anchorage; ocean / Cook Inlet at the far -z end, z ~ -60..-95).
// Street level y = 0. Turnagain landslide slope on the west side (x < -12, z 25..60).
export const FPS = 30;
export const TOTAL = 2633;
export const D0 = 0; // street level (m)
export const OCEAN_Z = -60; // shoreline (ocean plane beyond it)
export const PENNEY: V3 = [13, 0, -8]; // J.C. Penney building (5 storeys, tilts + sinks in the quake)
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
export const SHAKE_START = 12.55; // "Below the city, two plates had pushed..." — first tremor
export const SHAKE_FULL = 22.59;  // "The shaking lasted four minutes, thirty-eight seconds"
export const LIQUEFY = 26.71;     // "In Anchorage, the soil beneath whole neighborhoods turned to jelly"
export const DROP = 29.5;          // Fourth Avenue drops ~3 m
export const SLIDE = 30.35;        // "A landslide swallowed seventy-five homes at Turnagain Heights"
export const WAVE = 33.65;         // "The quake had shoved the ocean floor upward, and the sea came back"
export const VALDEZ = 37.59;       // "At Valdez, an underwater landslide and a wave killed thirty-two"
export const BIGWAVE = 42.45;      // "The biggest wave — two hundred and twenty feet — struck Shoup Bay"
export const LUCKILY = 45.43;
export const UNLUCKILY = 48.75;
export const STAMP = 73.67;        // "when you stamp on wet sand"
export const PLATES = 77.49;       // "It proved plate tectonics"

/** ground shake 0..1: tremor from SHAKE_START, full from SHAKE_FULL, dies out after the wave passes (~48 s) */
export const shakeAmp = (tau: number) => smooth((tau - SHAKE_START) / 10) * (1 - smooth((tau - 44) / 4));
/** shake offset (m) at time tau — fast jitter, scaled by the amplitude */
export const shakeX = (tau: number) => shakeAmp(tau) * 0.12 * Math.sin(tau * 31);
export const shakeY = (tau: number) => shakeAmp(tau) * 0.06 * Math.sin(tau * 47 + 1.3);
/** liquefaction 0..1: ground turns to jelly from LIQUEFY, stays liquid through the deadpan, firms up in the consequence */
export const liqU = (tau: number) => smooth((tau - LIQUEFY) / 3) * (1 - smooth((tau - 75.33) / 3));
/** Fourth Avenue drop (m, 0..3) + Turnagain landslide slide (0..1) */
export const dropU = (tau: number) => 3 * smooth((tau - DROP) / 2.5);
export const slideU = (tau: number) => smooth((tau - SLIDE) / 4);
/** J.C. Penney tilt (rad) + sink (m): leans as the ground liquefies, worst at the wave */
export const penneyTilt = (tau: number) => 0.16 * liqU(tau) * (0.6 + 0.4 * smooth((tau - 33) / 6));
export const penneySink = (tau: number) => 1.1 * liqU(tau);
/** tsunami front: rises out of the ocean at WAVE, reaches the street ~45 s, 220-ft crest at BIGWAVE */
export const WAVE_Z0 = -70; // front starts offshore
export const WAVE_Z1 = 28;  // how far up the street the water gets
export const waveZ = (tau: number) => tau < WAVE ? WAVE_Z0 : WAVE_Z0 + (WAVE_Z1 - WAVE_Z0) * easeOut((tau - WAVE) / 11);
export const waveH = (tau: number) => tau < WAVE ? 0 : 9 * smooth((tau - WAVE) / 9) * (1 - smooth((tau - 45.5) / 6));
export const waveLive = (tau: number) => tau >= WAVE && tau < 52;
/** wet-sand stamp (shot 6): the boot is down for 1 frame on STAMP, raised before, sand grains float after */
export const stampK = (tau: number) => {
  const n = (tau - STAMP) * FPS; // frames to contact
  if (n < -11) return 1; // boot raised
  if (n < 0) return 1 - smooth((n + 11) / 11); // lowers over 11 f
  return Math.min(1, n / 6); // lifts again over 6 f
};
export const sandFloat = (tau: number) => (tau < STAMP ? 0 : smooth((tau - STAMP) / 2));

export type AlaskaState = { shake: number; liq: number; slide: number; drop: number; waveZ: number; waveH: number; waveLive: boolean; stamp: number };
export const alaskaState = (tau: number): AlaskaState => ({
  shake: shakeAmp(tau), liq: liqU(tau), slide: slideU(tau), drop: dropU(tau),
  waveZ: waveZ(tau), waveH: waveH(tau), waveLive: waveLive(tau), stamp: stampK(tau),
});

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type Crowd = "street" | "stumble" | "panic" | "deadpan" | "explain" | "rebuild" | "callback" | "none";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number; towns?: boolean };
// chapter boundaries from words.json (first word of each chapter, frames at 30 fps)
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 219, light: "day", crowd: "stumble", tau: (t) => 27 + t * 0.4 }, // hook: flash-forward, ground already jelly, houses tilting
  { id: 2, a: 219, b: 678, light: "day", crowd: "street", tau: (t) => t, towns: true },
  { id: 3, a: 678, b: 1010, light: "day", crowd: "stumble", tau: (t) => t },
  { id: 4, a: 1010, b: 1363, light: "day", crowd: "panic", tau: (t) => t },
  { id: 5, a: 1363, b: 1730, light: "day", crowd: "deadpan", tau: (t) => t },
  { id: 6, a: 1730, b: 2260, light: "day", crowd: "explain", tau: (t) => t },
  { id: 7, a: 2260, b: 2528, light: "day", crowd: "rebuild", tau: (t) => t, towns: true },
  { id: 8, a: 2528, b: TOTAL, light: "golden", crowd: "callback", tau: (t) => t, towns: true },
];
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 2: 8, 4: 6, 6: 8, 7: 8, 8: 8 };
export const FLASH_AT = 219;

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
/** zoom push (camera stays put, for lenses next to walls/buildings): tan(fov/2) shrinks by k */
const zoom = (pos: V3, look: V3, fov: number, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos, look, fov: (360 / Math.PI) * Math.atan(Math.tan((fov * Math.PI) / 360) * k), ...rest });

// ---- framings (f -> camera); each pushes in from the frame its key starts ----
// VERTICAL 9:16: subjects centred, cameras close, wides centred over the street, CUs tight.
// shot 1 (hook, flash-forward): low on Fourth Avenue, the cracked street and the leaning Penney building bear down
const S1a = (f: number) => dolly([0, 1.5, 48], [0, 3, -10], pushK(f, 0, 0.0025), { fov: 50 });
const S1b = (f: number) => dolly([1.5, 1.2, 42], [0, 2.5, -12], pushK(f, 110, 0.002, 0.006, 35), { fov: 46, roll: -0.03 });
// shot 2 (setting aerial): high over Fourth Avenue, ocean at the far end (centred over the street for vertical)
const S2a = (f: number) => zoom([6, 26, 62], [0, 6, -25], 50, pushK(f, 219, 0.0015));
const S2b = (f: number) => zoom([4, 20, 48], [0, 5, -30], 46, pushK(f, 420, 0.0015, 0.005, 35));
// shot 3 (escalation): low on the shaking street, people staggering; then a CU of the cracked, sinking ground
const S3a = (f: number) => dolly([6.5, 2.2, 12], [0, 1.5, -15], pushK(f, 678, 0.0012), { fov: 50, roll: 0.03 });
const S3b = (f: number) => dolly([3, 1.6, 20], [0, 0.8, 4], pushK(f, 850, 0.002, 0.005, 30), { fov: 42, roll: -0.03 });
// shot 4 (snap): wave aerial from the ocean, then low as the wall of water bears down, then Valdez fleeing
const S4a = (f: number) => dolly([0, 16, 10], [0, 3, -40], pushK(f, 1010, 0.002), { fov: 50 });
const S4b = (f: number) => dolly([0, 1.8, 48], [0, 4, 0], pushK(f, 1200, 0.002, 0.005, 35), { fov: 48, roll: 0.04 }); // camera ahead of the front (z 27.5 at 1250), looking back as the wall bears down
const S4c = (f: number) => dolly([-4, 2.0, 20], [0, 1.5, -5], pushK(f, 1128, 0.0015), { fov: 44 }); // cut on "At Valdez" (1128)
// shot 5 (deadpan): two residents standing on the cracked street, "Luckily... Unluckily..."
const S5a = (f: number) => dolly([1.8, 2.0, 10], [0, 1.0, 4], pushK(f, 1363, 0.0018), { fov: 44, roll: -0.03 });
// shot 6 (explanation): wet-sand box CU (the stamp), then a wide of the tilted street
const S6a = (f: number) => dolly([2.5, 1.8, 24], [0, 1.0, 17], pushK(f, 1730, 0.0025), { fov: 42 });
const S6b = (f: number) => dolly([0, 8, 40], [0, 2, -5], pushK(f, 1960, 0.0012), { fov: 50 }); // cut on "When the shaking hit" (1960)
// shot 7 (consequence): the rebuilt street + the new tsunami warning tower
const S7a = (f: number) => dolly([5, 2.4, 34], [0.5, 2.2, 19], pushK(f, 2260, 0.001), { fov: 48 });
const S7b = (f: number) => dolly([1.8, 2.2, 26], [0, 2.5, 19], pushK(f, 2400, 0.0025), { fov: 40, roll: -0.03 });
// shot 8 (callback): golden street wide, people watching the horizon
const S8a = (f: number) => zoom([0, 12, 62], [0, 3, -5], 48, pushK(f, 2528, 0.0015));
const S8b = (f: number) => dolly([6, 3.5, 34], [0, 2, -2], pushK(f, 2590, 0.0015), { fov: 46 });

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 110, dur: 32, s: S1b },
  ],
  2: [
    { f: 219, s: S2a },
    { f: 420, dur: 20, s: S2b },
  ],
  3: [
    { f: 678, s: S3a },
    { f: 850, dur: 24, s: S3b }, // centred on 860 ("turned to jelly" ~863)
  ],
  4: [
    { f: 1010, s: S4a },
    { f: 1128, cut: true, s: S4c }, // cut to Valdez fleeing on "At Valdez" (1128)
    { f: 1200, cut: true, s: S4b }, // cut back low as the big wave bears down ("The biggest wave" 1245)
  ],
  5: [{ f: 1363, s: S5a }],
  6: [
    { f: 1730, s: S6a }, // sand box CU
    { f: 1960, cut: true, s: S6b }, // wide on "When the shaking hit" (1960)
  ],
  7: [
    { f: 2260, s: S7a },
    { f: 2400, dur: 24, s: S7b },
  ],
  8: [
    { f: 2528, s: S8a },
    { f: 2590, dur: 24, s: S8b }, // centred on 2600 ("Only when" ~2600)
  ],
};

// impact kicks: the full shake, liquefaction, the landslide, the wave, the 220-ft crest, the sand stamp.
// They start on the first frame at/after the event, flip sign every frame, decay to 0 in 7 f.
const KICKS: [number, number][] = [
  [SHAKE_FULL, 1.0], [LIQUEFY, 0.8], [SLIDE, 1.2], [WAVE, 1.0], [BIGWAVE, 1.6], [STAMP, 0.5],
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
  { f: 0, cInf: 14, focus: () => [0, 2.5, -8] }, // hook: the leaning Penney building sharp
  { f: 219, cInf: 0 }, // setting aerial (establishing)
  { f: 678, cInf: 12, focus: () => [0, 1.5, -15] }, // staggering street
  { f: 850, cInf: 14, focus: () => [0, 0.8, 4] }, // cracked ground CU
  { f: 1010, cInf: 0 }, // wave aerial + low wave
  { f: 1128, cInf: 12, focus: () => [0, 1.5, -5] }, // Valdez fleeing
  { f: 1363, cInf: 16, focus: () => [0, 1.0, 4] }, // deadpan pair: faces sharp, street ~13 px
  { f: 1730, cInf: 14, focus: () => [0, 1.0, 17] }, // sand box CU
  { f: 1960, cInf: 0 }, // tilted street wide
  { f: 2260, cInf: 10, focus: () => [0.5, 2.2, 19] }, // warning tower MS
  { f: 2528, cInf: 5 }, // golden callback: mild, focus = look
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
// the frame edge would sit outside the picture or block the subject.
export const FOREGROUND: Fg[] = [];
