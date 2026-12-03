// Timeline of the Stanislav Petrov short — "One Man Refused to Push the Button —
// and Saved the World." (Video 46, True Toon Tales).
// Vertical 9:16, 720x1280, 30 fps, 2415 frames (80.49 s voice, words.json:
// ~/cartoon-shorts-10/petrov/voice/words.json, 271 words, Casper EN speed 150).
// Shots timed to the voice words; camera grammar from the bridge short: continuous
// slow push-ins (creeping holds), smootherstep glides 24-32 f, big reframes are cuts,
// impacts are 7-frame kicks that flip sign every frame, no hand-held float, no
// whip-pans. Every visual reaction lands 0-3 frames before its word.
//
// KUALITAS REFERENSI — VIDEO ES PUTER (Kondo, 2 Des 2026): round smooth shapes
// (sphere pine canopies, big round character heads + full round bodies), characters
// BIG in frame (medium/close-up dominant, 60-70% frame height), warm soft light,
// harmonious palette, cameras wide -> medium -> close-up -> cutaway -> high angle ->
// golden hour. No sharp boxes, no facets.
//
// WORLD LAYOUT (metres):
// - EXTERIOR (around origin): Serpukhov-15 at night — a grass-covered concrete
//   bunker mound at (0,0,-14) with its entrance facing +z, two big radar dishes
//   on masts (-12,-18) and (14,-20), an antenna mast (8,-24), a dirt road to the
//   gate, pine forest ringing the site, stars + moon.
// - INTERIOR (x 56..84, z -12..8, floor y=0, ceiling y=7): the command room —
//   a big wall screen (12 x 3.4 m) on the wall z=-12 showing the world map +
//   LAUNCH + 5 missile icons, two rows of consoles (z=-5 and z=0), Petrov's desk
//   at (70,0,-2.5) with the RED telephone, 6 operators at the consoles, red
//   alarm lights, a ground-radar scope console at (64,0,-5).
// - SPACE CUTAWAY (above the exterior, y ~96..132): Earth (sphere r=28, centre
//   (0,96,-10)), white cloud puffs on its top, the Oko satellite at (3,131,-6)
//   with solar panels + dish, a sun-glint sprite over the clouds.
// - TOAST CUTAWAY (120,0,30): a clean kitchen corner — wall + counter + toaster
//   + smoke alarm on the wall, the toast pops up at TOAST.
// Camera safety (Video 17 lesson): every tree trunk stands >= 5 m from every camera
// path — enforced at build time in world.ts (camClear) and verified by
// ~/workspace/cartoon-shorts-10/petrov/check-clearance.py.
//
// RIG CHECK (every script action: BISA, or "Stage it as" — skill 3d-video-studio):
// - "stared at the screen" -> Petrov standing/sitting facing the big screen, shock
//   face, head tilted up — BISA.
// - "alarm screamed / screen flashed LAUNCH" -> big screen flashing red + alarm
//   lights pulsing + operators turning, shocked — BISA (world fx).
// - "Then a second. A third. A fourth. A fifth." -> 5 missile icons appear ONE BY
//   ONE on the big screen (blip planes, visible per frame) — BISA.
// - "One phone call" -> the RED telephone on Petrov's desk + Petrov leaning over
//   it, hand reaching — BISA (3D phone prop + headTilt down).
// - "did nothing" -> Petrov straightens, stands still, hands at his sides — BISA.
// - "men around him kept shouting" -> operators standing, shock faces, pointing
//   at the screen — BISA (crowd + push pose).
// - "smoke alarm / making toast" -> cutaway: smoke alarm on the wall + toaster,
//   toast pops up — BISA (clean cutaway like the es-puter bucket).
// - "sunlight bouncing off high clouds" -> SPACE cutaway: Oko satellite + Earth
//   + white clouds + sun glint — BISA (separate space set, S6b only).
// - "ground radar saw nothing" -> close-up of the green radar scope, EMPTY (no
//   blips), Petrov pointing at it — BISA.
// - "filed it as a system malfunction" -> Petrov seated at his desk writing the
//   report on paper — BISA (sit + paper prop).
// - "the world never knew / dawn" -> exterior at dawn, sun rising over the pine
//   forest + the bunker, calm — BISA (day light).
//
// TABEL KONTINUITAS (every change happens ON SCREEN in the named setup):
// - the big screen: dark map, calm (S2b) -> LAUNCH + 1 blip (S3a, 739f) -> 5
//   blips (S3b, 832/854/877/888f) -> still flashing (S4-S5) -> calm map again (S7b).
// - Petrov: at his desk, shocked close-up (S1a) -> seated at his desk (S2b) ->
//   standing at his desk pointing at the screen (S3a) -> leaning over the red
//   phone (S4a) -> standing still, hands down (S4b) -> seated, relieved (S5a)
//   -> pointing at the empty radar scope (S6c) -> seated writing the report
//   (S7b) -> outside the bunker, smiling (S8a-S8b).
// - the red telephone: on Petrov's desk (S2b) -> in front of his hand (S4a) ->
//   back on the desk (S5+).
// - the operators: seated at consoles (S2b) -> standing, pointing, shouting
//   (S3-S5) -> seated again, calm (S7b).
// - sky: night dark blue (S1-S6) -> dawn morning blue (S7) -> golden hour (S8).
export const FPS = 30;
export const TOTAL = 2415; // CTA 4 Des 2026: voice 80.49 s (was 2308 / 76.92 s)
export const D0 = 0; // ground floor (m)
// ---- exterior set (around origin) ----
export const MOUND: V3 = [0, 0, -14]; // the bunker mound
export const DISH1: V3 = [-12, 0, -18]; // radar dish 1
export const DISH2: V3 = [14, 0, -20]; // radar dish 2
export const MAST: V3 = [8, 0, -24]; // antenna mast
export const GUARD1: V3 = [-2.0, 0, -3.2]; // guards at the bunker entrance — ON THE APRON in front of the door (door front z=-4.65); x=±2.0 (was ±2.5) so the right guard is fully inside the S7a wide frame instead of half-cut at the edge
export const GUARD2: V3 = [2.0, 0, -3.2];
export const PETROV_DOOR: V3 = [2, 0, -3.2]; // Petrov at the bunker entrance (S8a/S8b) — on the apron in front of the door
// ---- interior set (x 56..84, z -12..8) ----
export const ROOM_X0 = 56; export const ROOM_X1 = 84;
export const ROOM_Z0 = -12; export const ROOM_Z1 = 8;
export const ROOM_H = 7; // ceiling height
export const SCREEN: V3 = [70, 3.9, -11.9]; // big wall screen centre
export const SCREEN_W = 12; export const SCREEN_H = 3.4;
export const PETROV_DESK: V3 = [70, 0, -2.5]; // Petrov's desk
export const PETROV_POS: V3 = [70, 0, -1.6]; // Petrov stands/sits BEHIND his desk (never inside it)
export const PHONE: V3 = [69.3, 0.86, -2.2]; // the red telephone on his desk (desk top y=0.86)
export const SCOPE: V3 = [64, 0, -5]; // ground-radar scope console
export const PETROV_SCOPE: V3 = [65.6, 0, -3.4]; // Petrov pointing at the scope
// ---- space cutaway set ----
export const EARTH: V3 = [0, 96, -10]; // Earth sphere centre (r=28)
export const EARTH_R = 28;
export const SAT: V3 = [3, 131, -6]; // the Oko satellite
// ---- toast cutaway set ----
export const TOASTER: V3 = [120, 0, 30];
export const ENDCARD_START = 2158; // last 5 s: Subscribe + Like + Share (visual only)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- story beats (frames at 30 fps, from words.json) ----------------
export const BUTTON = 104;       // "button." 3.48 s — hook punch word
export const BECAUSE = 212;      // "because" 7.06 s — the motive lands before 10 s
export const PETROV2 = 375;      // "Petrov" 12.50 s — start of the setting
export const JUST = 643;         // "Just" 21.44 s — start of the action
export const ALARM = 673;        // "alarm" 22.44 s — the alarm screams
export const LAUNCH = 739;       // "LAUNCH" 24.62 s — the screen flashes + blip 1
export const SECOND = 832;       // "second," 27.74 s — blip 2
export const THIRD = 854;        // "third," 28.48 s — blip 3
export const FOURTH = 877;       // "fourth," 29.22 s — blip 4
export const FIFTH = 888;        // "fifth," 29.60 s — blip 5
export const FIVE = 909;         // "five" 30.30 s — five missiles
export const PROTOCOL = 978;     // "Protocol" 32.60 s — start of the snap
export const PHONE_W = 1118;     // "phone" 37.28 s — one phone call
export const NOTHING = 1218;     // "nothing." 40.60 s — and did nothing
export const LUCKILY = 1245;     // "Luckily," 41.50 s — start of the deadpan
export const UNLUCKILY = 1318;   // "Unluckily," 43.92 s — the computer kept screaming
export const SCRATCH = 1306;     // record scratch 0.4 s before "Unluckily"
export const SO = 1441;          // "So" 48.02 s — start of the explanation
export const TOAST = 1564;       // "toast." 52.14 s — the toast pops up
export const FIVE2 = 1657;       // "five." 55.22 s — not five (space cutaway)
export const TESTED = 1720;      // "tested." 57.32 s — never been tested
export const RADAR = 1740;       // "The" 58.00 s — the ground radar (scope close-up)
export const TWENTYFIVE = 1796;  // "25" 59.86 s — start of the consequence
export const SUNLIGHT = 1904;    // "sunlight" 63.46 s
export const FIRE = 1982;        // "fire." 66.06 s — seeing fire
export const FILED = 2009;       // "Petrov" 66.98 s — Petrov filed it (desk shot)
export const MALFUNCTION = 2042; // "malfunction" 68.06 s
export const SO2 = 2106;         // "So" 70.20 s — start of the callback
export const REMEMBER = 2161;    // "remember" 72.02 s — remember Stanislav Petrov
export const BUTTON2 = 2245;     // "button." 74.84 s — by pushing a button
export const REFUSING = 2279;    // "refusing" 75.96 s
export const LAST = 2288;        // "to." 76.28 s — the last word

// ---------------- beat boundaries (frames) ----------------
// Hook 0-375 | Setting 375-643 | Action 643-978 | Snap 978-1245 |
// Deadpan 1245-1441 | Explanation 1441-1796 | Consequence 1796-2106 |
// Callback 2106-2415

// ---------------- animated world state (0..1, no pop-in anywhere) ----------------
/** no white flash in this video: no lightning, no explosion — flashAt stays 0 */
export const FLASHES: number[] = [];
export const flashAt = (_f: number): number => 0;
/** missile blips on the big screen: how many are visible at frame f.
 *  The hook (S1b) is a flash-forward: all 5 already there. In the action they
 *  appear one by one on their words (739 / 832 / 854 / 877 / 888). */
export const blipsAt = (f: number): number => {
  if (f >= 60 && f < 375) return 5; // hook flash-forward
  if (f < LAUNCH) return 0;
  if (f < SECOND) return 1;
  if (f < THIRD) return 2;
  if (f < FOURTH) return 3;
  if (f < FIFTH) return 4;
  if (f < TWENTYFIVE) return 5;
  return 0; // consequence: the screen is calm again
};
/** the red alarm is ON (flashing) during the hook flash-forward, the whole
 *  action, the snap and the deadpan's second half. */
export const alarmOn = (f: number): boolean =>
  (f >= 60 && f < 375) || (f >= ALARM && f < LUCKILY) || (f >= UNLUCKILY && f < SO);
/** alarm pulse 0..1 (smooth, never a hard pop) */
export const alarmAt = (f: number): number => (alarmOn(f) ? 0.55 + 0.45 * Math.sin(f * 0.35) : 0);
/** the toast pops up out of the toaster around TOAST (1564f): 0 = down, 1 = up */
export const toastAt = (f: number): number => smooth((f - (TOAST - 14)) / 14);
/** sun glint over the clouds in the space cutaway: bright while the sunlight
 *  words land (S6b, 1587-1740), gentle pulse */
export const glintAt = (f: number): number => {
  if (f < SO + 146 || f >= TESTED) return 0.35; // faint base glint
  return 0.7 + 0.3 * Math.sin(f * 0.2);
};

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night" | "silver";
export type Crowd = "hook" | "setting" | "action" | "snap" | "deadpan" | "explain" | "consequence" | "callback";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 375, light: "night", crowd: "hook", tau: (t) => t },        // hook: STOP SCROLL — Petrov's shocked face + the LAUNCH screen
  { id: 2, a: 375, b: 643, light: "night", crowd: "setting", tau: (t) => t },   // setting: the bunker at night outside, then the command room inside
  { id: 3, a: 643, b: 978, light: "night", crowd: "action", tau: (t) => t },    // action: the alarm — blips appear one by one
  { id: 4, a: 978, b: 1245, light: "night", crowd: "snap", tau: (t) => t },     // snap: the red phone — and did nothing
  { id: 5, a: 1245, b: 1441, light: "night", crowd: "deadpan", tau: (t) => t }, // deadpan: luckily calm — unluckily the computer kept screaming
  { id: 6, a: 1441, b: 1796, light: "night", crowd: "explain", tau: (t) => t }, // explanation: toast cutaway -> space cutaway -> empty radar scope
  { id: 7, a: 1796, b: 2106, light: "day", crowd: "consequence", tau: (t) => t }, // consequence: dawn over the bunker, Petrov files the report
  { id: 8, a: 2106, b: TOTAL, light: "golden", crowd: "callback", tau: (t) => t }, // callback: golden bunker wide + Petrov smiling
];
/** crossfades (frames) at place/time changes; longer (18 f) at the callback echo */
export const XFADE: Record<number, number> = { 2: 8, 3: 8, 4: 8, 5: 8, 6: 8, 7: 8, 8: 18 };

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

// ---- framings (vertical 9:16: subjects centred, cameras close, characters 60-70% of frame height in medium/close-up) ----
// S1 hook — STOP SCROLL. S1a: Petrov's shocked face BIG, lit red by the alarm,
// the big screen glowing behind him, from frame 0. S1b (hard cut at f=60): the
// big screen close-up — LAUNCH flashing + 5 missile icons (flash-forward).
const S1a = (f: number) => dolly([70.8, 1.9, 1.6], [70, 1.7, -2.5], pushK(f, 0, 0.0015, 0.004, 30), { fov: 44 });
const S1b = (f: number) => dolly([70, 3.9, -4.6], [70, 3.9, -11.9], pushK(f, 60, 0.001), { fov: 44 });
// S2 setting: the bunker at night from outside (mound + dishes + pines + stars),
// then the command room inside (S2b glides in at PETROV2 375f... the interior
// wide arrives with the glide at 505f "His job").
const S2a = (f: number) => dolly([-16, 6, 26], [0, 4, -14], pushK(f, 375, 0.0012), { fov: 52 });
const S2b = (f: number) => dolly([70, 4.5, 6.5], [70, 2.2, -8], pushK(f, 505, 0.0012), { fov: 52 });
// S3 action — the alarm. S3a: Petrov standing at his desk, the screen flashing
// behind him, blip 1 appearing at LAUNCH 739f. S3b (hard cut at SECOND 832f):
// the screen close-up, blips 2-5 appearing one by one on their words.
const S3a = (f: number) => dolly([67.6, 2.2, 1.6], [70, 2.0, -6], pushK(f, 643, 0.0012), { fov: 44 });
const S3b = (f: number) => dolly([70, 3.9, -1.2], [70, 3.9, -11.9], pushK(f, 832, 0.0006), { fov: 50 }); // REF-RAIL FIX (3 Des 2026, standar rel kereta #6 — prop kunci harus terbaca): was [70,3.9,-5.6] fov 44 — visible width only ~2.6 m, so the 2.7 m LAUNCH text cropped to "AUNC" and the 5 missile blips (span 4.5 m) were cut at both edges in five-missiles.jpg. Now 10.7 m back + fov 50 (~5.2 m visible): LAUNCH + all 5 blips fit with margin
// S4 snap — the red phone. S4a: Petrov close-up leaning over the red telephone.
// S4b (hard cut at 1175f "Petrov stared"): the wide room — everyone staring
// at Petrov, tense silence.
const S4a = (f: number) => dolly([71.2, 1.8, 0.8], [70, 1.6, -2.5], pushK(f, 978, 0.0018, 0.004, 30), { fov: 44 });
const S4b = (f: number) => dolly([70, 4.0, 6.0], [70, 1.8, -4], pushK(f, 1175, 0.001), { fov: 52 });
// S5 deadpan: S5a — "Luckily" — Petrov seated, relieved, calm. S5b (hard cut
// at UNLUCKILY 1318f): the operators standing and shouting at the screen.
const S5a = (f: number) => dolly([68.8, 1.9, 0.2], [70, 1.4, -2.5], pushK(f, 1245, 0.0012), { fov: 44 });
const S5b = (f: number) => dolly([70, 2.6, 2.5], [70, 2.2, -6], pushK(f, 1318, 0.0012), { fov: 46 });
// S6 explanation — three cutaways. S6a (hard cut at SO 1441f): THE TOAST
// CUTAWAY — smoke alarm on the wall + toaster on the counter, toast pops at
// TOAST 1564f. S6b (hard cut at 1587f "A real"): SPACE — the Oko satellite
// above Earth, sun glinting off the clouds. S6c (hard cut at RADAR 1740f):
// the ground-radar scope, EMPTY, Petrov pointing at it.
const S6a = (f: number) => dolly([120, 1.9, 33.5], [120, 1.3, 29.5], pushK(f, 1441, 0.0015), { fov: 44 });
const S6b = (f: number) => dolly([7, 130.5, 14], [1, 130, -8], pushK(f, 1587, 0.001), { fov: 46 });
const S6c = (f: number) => dolly([64, 1.7, -1.6], [64, 1.4, -5], pushK(f, 1740, 0.0015), { fov: 44 });
// S7 consequence — dawn. S7a: the bunker outside at dawn, calm, sun rising.
// S7b (hard cut at FILED 2009f): Petrov seated at his desk, writing the report.
const S7a = (f: number) => dolly([-14, 5, 24], [0, 4, -14], pushK(f, 1796, 0.001), { fov: 52 });
const S7b = (f: number) => dolly([68.5, 2.0, 0.5], [70, 1.3, -2.5], pushK(f, 2009, 0.0012), { fov: 44 });
// S8 callback — golden-hour bunker wide echoing the setting (S8a), then
// Petrov's smiling close-up outside the bunker at REMEMBER 2161f (S8b glides in).
const S8a = (f: number) => dolly([-16, 6, 26], [0, 4, -14], pushK(f, 2106, 0.001), { fov: 52 });
const S8b = (f: number) => dolly([2, 2.6, 4.7], [2, 2.6, -3.2], pushK(f, 2161, 0.0012), { fov: 44 }); // ENDCARD FIX (4 Des 2026): Petrov + guards were at z=-8/-9 — INSIDE the mound hill (hill surface at y=0 is z=-5.1, hill top ~3.4 m above them), so endcard.jpg showed an empty road/void with no hero. Moved to the apron in front of the door (z=-3.2, door front -4.65) and pulled the camera back to z=4.7 so the distance stays ~7-8 m: head ~66% height (just below the card), body visible to ~95%, door as backdrop, lamp posts flanking. REF-RAIL S8b [2,2.6,0.6] look -8 is superseded — the "61% head" math was right, the hero was just buried.

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 60, cut: true, s: S1b }, // hard cut at 2 s: the shocked face -> the LAUNCH screen (no swoop)
  ],
  2: [
    { f: 375, s: S2a },
    { f: 505, dur: 30, s: S2b },
  ],
  3: [
    { f: 643, s: S3a },
    { f: 832, cut: true, s: S3b },
  ],
  4: [
    { f: 978, s: S4a },
    { f: 1175, cut: true, s: S4b },
  ],
  5: [
    { f: 1245, s: S5a },
    { f: 1318, cut: true, s: S5b },
  ],
  6: [
    { f: 1441, s: S6a },
    { f: 1587, cut: true, s: S6b },
    { f: 1740, cut: true, s: S6c },
  ],
  7: [
    { f: 1796, s: S7a },
    { f: 2009, cut: true, s: S7b },
  ],
  8: [
    { f: 2106, s: S8a },
    { f: 2161, dur: 28, s: S8b },
  ],
};

// impact kick: one only — the alarm hits at ALARM (673f): the room jolts.
// Flip sign every frame, decay over 7 f.
const KICKS: [number, number][] = [
  [ALARM / FPS, 0.35],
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
