// Timeline of the Everest 1953 short — "Two Men Stood on Top of the World for the First Time."
// (Video 47, True Toon Tales). Vertical 9:16, 720x1280, 30 fps, 2528 frames
// (82.84 s voice, words.json: ~/cartoon-shorts-10/everest-1953/voice/words.json,
// 271 words, Casper EN speed 153 — CTA re-record 4 Des 2026, frame constants re-derived from new words.json).
// Shots timed to the voice words; camera grammar from the bridge short: continuous
// slow push-ins (creeping holds), smootherstep glides 24-32 f, big reframes are cuts,
// impacts are 7-frame kicks that flip sign every frame, no hand-held float, no
// whip-pans. Every visual reaction lands 0-3 frames before its word.
//
// KUALITAS REFERENSI — VIDEO ES PUTER (Kondo, 2 Des 2026): round smooth shapes,
// characters BIG in frame (medium/close-up dominant, 60-70% frame height), warm soft
// light, harmonious palette, cameras wide -> medium -> close-up -> cutaway -> high
// angle -> golden hour. No sharp boxes, no facets.
//
// WORLD LAYOUT (metres, y=0 base camp snowfield, ice face at z=-28):
// - Everest: a steep snow/ice face x -35..35, y 0..55, face at z=-28 (the Lhotse
//   Face, the real steep ice wall of the 1953 route), snow/ice texture with blue
//   crevasse bands, rock outcrops, seracs at the base; a snow summit ridge cap
//   y 55..62 above it, apex (0,62,-42) — BEHIND the plateau (QA FIX 4: was -31,
//   which buried the pair standing at z=-29 inside the cap).
// - The Hillary Step: a dark rock outcrop y 40..48 on the climb line (x 0) — the
//   40-foot rock wall Hillary chimneyed up through a crack.
// - Base camp (z -26..+40): snowfield with MANY A-frame tents (orange/blue/red),
//   prayer-flag lines, a crowd of porters and Sherpas, supply crates, the Khumbu
//   icefall seracs near the face base, distant snow-capped Himalayan peaks.
// - Hillary + Tenzing climb TOGETHER at x -0.7 / +0.7, z=-27.2: base y=0 (S2) ->
//   lower face y=28 (S3) -> high tent ledge y=30 (S4a, dawn, frozen boots) ->
//   Hillary Step y=44 (S4b, squeeze up the crack) -> above the Step y=48 (S5) ->
//   final ridge y=46 (S6b) -> summit y=55 standing (S7-S8).
// - The oxygen-tank cutaway sits in the snow at (-6,0,6); the four summit flags
//   stand on the plateau at (2.5,55,-29.5).
// Camera safety (Video 17 lesson): every serac/rock stands >= 5 m from every camera
// path — enforced at build time in world.ts (camClear) and verified by
// ~/workspace/cartoon-shorts-10/everest-1953/check-clearance.py.
//
// RIG CHECK (every script action: BISA, or "Stage it as" — skill 3d-video-studio):
// - "climbed the tallest mountain" -> the two climbers (2D cards) flat against the
//   ice face, their y rising between shots + arms reaching (march pose) — BISA.
// - "marched in with four hundred people" -> base camp crowd of MANY porters and
//   Sherpas + a line of porters walking the snow path (translate forward, never in
//   place) — BISA.
// - "oxygen failed, and they turned back" -> two climbers at y=28, one holding the
//   oxygen gauge, both worried, then turning down-slope — BISA.
// - "boots were frozen solid / thawing over a tiny stove" -> dawn at the high tent:
//   Hillary holds a boot over a small stove flame (world fx) — BISA.
// - "squeezed himself up a crack in the rock" -> side-on at the Hillary Step, the
//   dark rock crack behind his hand, braced push pose — BISA.
// - "planted four flags, shook hands, took photographs" -> summit: the four flags
//   on one pole (3D prop), the two climbers shaking hands (hands up + sparkle fx
//   between them), Tenzing posing with his ice axe — BISA.
// - "breathing through a drinking straw" -> cutaway: the silver oxygen cylinder +
//   mask in the snow, clean and readable (like the es-puter bucket) — BISA.
// - "knighted / hero across Asia" -> golden-hour summit wide, both climbers smiling
//   and waving — BISA.
//
// TABEL KONTINUITAS (every change happens ON SCREEN in the named setup):
// - the ice face + summit ridge: whole throughout (S1-S8), same face, same Step.
// - Hillary + Tenzing: on the summit in the hook (y=55) -> at base camp (S2, y=0)
//   -> climbing fast up the lower face, tracked (S3a, y 0-28) -> checking oxygen
//   (S3b, y=28) -> high tent at dawn (S4a, y=30) -> the Hillary Step (S4b, y=44)
//   -> above the Step, relieved (S5a, y=48) -> gasping on the ridge (S5b, y=48)
//   -> oxygen cutaway (S6a) -> trudging the final ridge (S6b, y=46) -> standing
//   on the summit (S7-S8, y=55).
// - oxygen tanks: on their backs throughout the climb (3D cylinders following them).
// - the base camp crowd: at base camp watching up (S2) -> cheering at the summit
//   in the callback (S8, as fellow climbers on the plateau).
// - the four flags: planted on the summit (S7-S8), standing in the hook too (the
//   hook is the summit, after the planting — the flags are already there).
// - sky: cold blue day (S1-S7) -> golden hour (S8).
export const FPS = 30;
export const TOTAL = 2528;
export const D0 = 0; // base camp snowfield (m)
export const FACE_X0 = -35; // Everest ice face: left edge
export const FACE_X1 = 35; // Everest ice face: right edge
export const FACE_TOP = 55; // summit plateau height (represents 8,848 m)
export const FACE_Z = -28; // the ice face (z)
export const FACE_BACK = -32; // back of the face slab (4 m deep summit plateau)
export const SUMMIT_APEX: V3 = [0, 62, -31]; // snow ridge cap apex
export const CLIMB_X = 0; // climb line centre
export const CLIMB_Z = -27.2; // 0.8 m in front of the ice face
export const HILLARY_DX = -0.7; // Hillary climbs 0.7 m left of the line
export const TENZING_DX = 0.7; // Tenzing climbs 0.7 m right of the line
export const STEP_Y0 = 40; // the Hillary Step: rock outcrop y 40..48
export const STEP_Y1 = 48;
export const HIGH_TENT: V3 = [0, 30, -27.0]; // high camp tent ledge (y=30)
export const OXYGEN_CUTAWAY: V3 = [-6, 0, 6]; // oxygen cylinder + mask in the snow
export const FLAGS_POS: V3 = [1.0, 55, -29.5]; // the four summit flags (QA FIX 3 Des 2026: was x=2.5 — out of frame in S1b/S7a; now beside Tenzing, in frame)
export const ENDCARD_START = 2378; // last 5 s: Subscribe + Like + Share (visual only)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- story beats (frames at 30 fps, from words.json) ----------------
export const CLIMBED = 11;       // "climbed" 0.37 s — hook punch word
export const STOOD = 118;        // "stood" 3.93 s — end of the hook line
export const IT = 141;           // "It" 4.70 s — start of the setting
export const EVEREST = 201;      // "Everest," 6.70 s
export const HUNT = 415;         // "Hunt" 13.83 s — John Hunt leads the team in
export const ON = 488;           // "On" 16.27 s — start of the action
export const OXYGEN = 614;       // "oxygen" 20.47 s — the oxygen failed
export const FAILED = 622;       // "failed" 20.73 s
export const HILLARY = 715;      // "Hillary," 23.83 s — Edmund Hillary introduced
export const TENZING = 779;      // "Tenzing" 25.97 s — Tenzing Norgay introduced
export const TRY = 876;          // "try." 29.20 s — end of the action
export const DAWN = 901;         // "dawn," 30.03 s — start of the snap
export const BOOTS = 927;        // "boots" 30.90 s — frozen solid
export const STOVE = 1020;       // "stove." 34.00 s — thawing over a tiny stove
export const WALL = 1105;        // "wall" 36.83 s — the forty-foot wall of rock
export const SQUEEZED = 1207;    // "squeezed" 40.23 s — up the crack
export const CRACK = 1234;       // "crack" 41.13 s
export const INCH = 1258;        // "inch." 41.93 s — end of the snap
export const LUCKILY = 1296;     // "Luckily," 43.20 s — start of the deadpan
export const HELD = 1321;        // "held." 44.03 s — the crack held
export const UNLUCKILY = 1349;   // "Unluckily," 44.97 s
export const MARATHON = 1447;    // "marathon." 48.23 s — end of the deadpan
export const SUMMIT = 1486;      // "summit," 49.53 s — start of the explanation
export const THIRD = 1534;       // "third" 51.13 s — a third of the oxygen
export const STRAW = 1655;       // "straw." 55.17 s — breathing through a straw
export const HALF = 1806;        // "half" 60.20 s — start of the consequence
export const STEPPED = 1862;     // "stepped" 62.07 s — onto the summit
export const SUMMIT2 = 1883;     // "summit." 62.77 s
export const FLAGS = 1923;       // "flags," 64.10 s — planted four flags
export const HANDS = 1945;       // "hands," 64.83 s — shook hands
export const PHOTOS = 1966;      // "photographs." 65.53 s
export const FIFTEEN = 2020;     // "15" 67.33 s — fifteen minutes
export const MINUTES = 2031;     // "minutes" 67.70 s
export const KNIGHTED = 2129;    // "knighted." 70.97 s — start of the callback
export const ASIA = 2204;        // "Asia." 73.47 s
export const BEATEN = 2280;      // "beaten" 76.00 s — the mountain had been beaten
export const BEEKEEPER = 2310;   // "beekeeper" 77.00 s
export const BACK = 2369;        // "back." 78.97 s — the last word

// ---------------- beat boundaries (frames) ----------------
// Hook 0-141 | Setting 141-488 | Action 488-901 | Snap 901-1296 |
// Deadpan 1296-1486 | Explanation 1486-1806 | Consequence 1806-2129 |
// Callback 2129-2528

// ---------------- animated world state (0..1, no pop-in anywhere) ----------------
/** no white flash in this video: no lightning, no explosion — flashAt stays 0 */
export const FLASHES: number[] = [];
export const flashAt = (_f: number): number => 0;
/** The pair's climb: their soles' height (y) over the video. They arrive at each
 *  shot's height BY its opening cut (a hard cut hides the repositioning); inside a
 *  tracking shot (S3a, S5a) they rise smoothly with the camera following them —
 *  never climb in place. S6b drops back to y~46 (a flashback to the final ridge,
 *  hidden by the cut from the oxygen cutaway). */
const CLIMB_KEYS: [number, number][] = [
  [0, 55], [140, 55], [141, 0], [487, 0], [613, 28], [900, 28],
  [901, 30], [1104, 30], [1105, 44], [1295, 44], [1296, 48], [1485, 48],
  [1575, 46], [1805, 46], [1806, 55], [TOTAL, 55],
];
export const climbAt = (f: number): { x: number; y: number; z: number; moving: boolean } => {
  let y = CLIMB_KEYS[0][1];
  let moving = false;
  for (let i = 1; i < CLIMB_KEYS.length; i++) {
    const [f0, y0] = CLIMB_KEYS[i - 1], [f1, y1] = CLIMB_KEYS[i];
    if (f >= f0 && f <= f1) {
      const u = smooth((f - f0) / Math.max(1, f1 - f0));
      y = y0 + (y1 - y0) * u;
      moving = Math.abs(y1 - y0) > 0.5 && u > 0.02 && u < 0.98;
      break;
    }
    y = y1;
  }
  // as they top out (y 48 -> 55) they step BACK off the climb line onto the
  // summit plateau (z -27.2 -> -29), so on top they stand on snow, not over air
  // QA FIX (3 Des 2026): at the Hillary Step (y 40..48) the pair squeezes up the
  // crack IN FRONT of the rock slab (slab front z=-26.7) — at the old z=-27.2
  // they were embedded inside the rock and invisible (step.jpg was solid rock).
  // Both y 40/48 transitions fall on hard cuts, so the z jump never shows mid-shot.
  const z = y >= 40 && y <= 48 ? -26.55 : y > 48 ? CLIMB_Z - 1.8 * smooth((y - 48) / 7) : CLIMB_Z;
  return { x: CLIMB_X, y, z, moving };
};
export const hillaryAt = (f: number) => { const c = climbAt(f); return { x: c.x + HILLARY_DX, y: c.y, z: c.z, moving: c.moving }; };
export const tenzingAt = (f: number) => { const c = climbAt(f); return { x: c.x + TENZING_DX, y: c.y, z: c.z, moving: c.moving }; };
/** climber pose: "march" (limbs moving) while climbing, "stand" at rest;
 *  the Hillary Step squeeze is a wide side-on braced push ("kick"). */
export const climbPose = (f: number): "stand" | "march" | "kick" => {
  if (f >= WALL && f < LUCKILY) return "kick";
  return climbAt(f).moving ? "march" : "stand";
};
/** snow spray at their boots while they climb: at the start of the climb (S3a),
 *  at the Step (S4b) and on the final ridge (S6b). Each window fades in over 5 f
 *  and out over 25 f — never a pop. */
const SPRAY_WINS: [number, number][] = [[ON, 613], [WALL, 1295], [1575, 1805]];
export const sprayAt = (f: number): { pos: V3; alpha: number } => {
  for (const [a, b] of SPRAY_WINS) {
    if (f >= a && f < b) {
      const h = climbAt(f);
      const ain = smooth((f - a) / 5), aout = 1 - smooth((f - (b - 25)) / 25);
      return { pos: [h.x, h.y + 0.3, h.z + 0.35], alpha: ain * aout };
    }
  }
  const h = climbAt(f);
  return { pos: [h.x, h.y + 0.3, h.z + 0.35], alpha: 0 };
};

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night" | "silver";
export type Crowd = "hook" | "setting" | "action" | "snap" | "deadpan" | "explain" | "consequence" | "callback";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 141, light: "day", crowd: "hook", tau: (t) => t },        // hook: STOP SCROLL — the two climbers ON the summit
  { id: 2, a: 141, b: 488, light: "day", crowd: "setting", tau: (t) => t },   // setting: base camp wide, then the pair at camp
  { id: 3, a: 488, b: 901, light: "day", crowd: "action", tau: (t) => t },    // action: the climb — lower face, then the oxygen failure
  { id: 4, a: 901, b: 1296, light: "day", crowd: "snap", tau: (t) => t },     // snap: dawn at the high tent + the Hillary Step
  { id: 5, a: 1296, b: 1486, light: "day", crowd: "deadpan", tau: (t) => t }, // deadpan: the crack held — unluckily, the thin air
  { id: 6, a: 1486, b: 1806, light: "day", crowd: "explain", tau: (t) => t }, // explanation: the oxygen cutaway + the final ridge
  { id: 7, a: 1806, b: 2129, light: "day", crowd: "consequence", tau: (t) => t }, // consequence: the summit — flags, handshake, photo
  { id: 8, a: 2129, b: TOTAL, light: "golden", crowd: "callback", tau: (t) => t }, // callback: golden summit wide + smiling close-up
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
// S1 hook — STOP SCROLL. S1a: low angle UP the giant ice face, two tiny climbers
// on the summit ridge, from frame 0. S1b (hard cut at f=60): the two climbers
// close-up on the summit, faces BIG (~62% frame height), flags behind them.
// No establishing shot.
const S1a = (f: number) => dolly([0, 58, 40], [0, 40, -28], pushK(f, 0, 0.0008), { fov: 50 }); // QA FIX 3 (3 Des 2026): was [0,3,14] low angle — the summit plateau (y=55) hid the climbers from below, so the wide showed a flat grey wall with no one on top; from above the summit (y=58) the whole face + tiny pair + camp all read. QA FIX 4: that still hid the pair — the summit cap (apex y=62, centre z=-30) buried them; cap moved to z=-48 (QA FIX 5) so the pair now stands in front of it and reads, tiny, on the ridge
const S1b = (f: number) => dolly([0.8, 56.4, -23.5], [0.2, 56.3, -29], pushK(f, 60, 0.0015), { fov: 50 }); // the pair on the summit, BIG (QA FIX 2: fov 44->50 + look x 0.4->0.2 — Hillary was cut off at the left edge; now pair + flags both full)
// S2 setting: base camp wide (tents + crowd + prayer flags + icefall + the face),
// then the pair at camp with their packs (S2b glides in at HUNT 402f)
const S2a = (f: number) => dolly([-18, 7, 28], [0, 14, -28], pushK(f, 140, 0.0012), { fov: 52 });
const S2b = (f: number) => dolly([2.2, 2.6, 4.5], [0, 1.4, -2], pushK(f, 402, 0.0015), { fov: 44 });
// S3 action — the climb, tracking UP. S3a: the lower face, the camera TRACKS the
// pair as they rise y 2 -> 28. S3b (hard cut at OXYGEN 669f): the oxygen check —
// close on the pair, one holding the gauge, worried faces.
const S3a = (f: number) => { const h = climbAt(f); return dolly([2.2, h.y + 1.2, -20.5], [0, h.y + 1.4, h.z], pushK(f, 539, 0.0012), { fov: 44 }); };
const S3b = (f: number) => dolly([1.8, 29.4, -21.5], [0, 29.2, -27.2], pushK(f, 669, 0.0015), { fov: 44 });
// S4 snap — dawn at the high tent, then the Hillary Step. S4a: the small tent on
// its ledge at y=30, Hillary thawing a boot over the stove flame. S4b (hard cut
// at WALL 1170f): the Step — dark rock, the pair squeezing up the crack, close.
const S4a = (f: number) => dolly([-3.2, 32.6, -17.8], [0.3, 30.8, -26.9], pushK(f, 959, 0.0015), { fov: 44 }); // QA FIX 2 (3 Des 2026): pulled back 6.5 m -> ~9 m — the 2.4 m tent filled 80% of the frame and Hillary was only a hat over the ridge; now tent ~55% width, Hillary + boot + flame fully visible
const S4b = (f: number) => dolly([1.6, 45.0, -17.5], [0, 44.2, -26.6], pushK(f, 1170, 0.0018, 0.004, 30), { fov: 50 }); // QA FIX 2: look y 45->44.2 + fov 44->48 — Tenzing sits 1.6 m below Hillary in the kick pose and was cut off at the bottom edge; now both climbers full. QA FIX 4 (3 Des 2026): look x 0->-0.3 — Tenzing's reaching arm was cut off at the right frame edge in step.jpg; shifted left so the arm + hand stay in frame. QA FIX 5 (3 Des 2026): that still cut Tenzing (blue) half off at the right edge — pulled the camera back z -20.5 -> -17.5 and widened fov 48 -> 50, look x back to the pair midpoint 0: at ~9.2 m the visible width is ~4.8 m, both climbers + reaching arms fit with margin
// S5 deadpan: S5a tracks the pair up the last stretch above the Step (y 44 -> 48,
// hands on the ridge at HELD 1394f). S5b (hard cut at UNLUCKILY 1425f): the pair
// bent over gasping on the ridge, slow trudging steps.
const S5a = (f: number) => { const h = climbAt(f); return dolly([2.0, h.y + 1.0, -20.5], [0, h.y + 1.2, h.z], pushK(f, 1370, 0.0012), { fov: 44 }); };
const S5b = (f: number) => dolly([1.8, 49.4, -21.0], [0, 49.0, -26.6], pushK(f, 1425, 0.0012), { fov: 44 });
// S6 explanation: S6a (hard cut at SUMMIT 1566f) — THE CUTAWAY: the silver oxygen
// cylinder + mask in the snow, clean and readable. S6b (hard cut at THIRD 1613f):
// the pair trudging the final ridge (y~46), slow and steady.
const S6a = (f: number) => dolly([-3.5, 1.6, 9.5], [-6, 0.5, 6], pushK(f, 1566, 0.0015), { fov: 44 });
const S6b = (f: number) => { const h = climbAt(f); return dolly([1.8, h.y + 1.2, -21.0], [0, h.y + 1.0, h.z], pushK(f, 1613, 0.0012), { fov: 44 }); };
// S7 consequence — the summit: the pair standing on top, the four flags planted
// (S7a), the handshake at HANDS 2022f, then Tenzing posing with his ice axe,
// the "photograph" close-up (S7b, hard cut at PHOTOS 2045f).
const S7a = (f: number) => dolly([3.2, 57.2, -21.0], [0.3, 56.2, -29], pushK(f, 1882, 0.0012), { fov: 48 }); // QA FIX 2: tightened (was [4,57.5,-19.5] fov 52) — characters were ~22% of frame height over a big empty grey slab; flags stay in frame
const S7b = (f: number) => dolly([2.8, 57.0, -22.0], [0.2, 55.8, -28.5], pushK(f, 2045, 0.0015), { fov: 46 }); // Tenzing (x +0.7) posing with his ice axe. QA FIX 5 (3 Des 2026): was [2.6,56.4,-24]->[0.7,56.3,-27.2] fov 44 — axe-photo.jpg showed HEADS ONLY, bodies swallowed by the summit slope from that low camera. Now higher (57.0, looking down like the working S7a), pulled back to ~7 m and widened to fov 46: both climbers full (heads ~56.7 down to soles 55) + the ice axe (x ~1.25, y ~56.9) + the four flags (x 1.0-1.64) fit with margin
// S8 callback — golden-hour summit wide echoing the hook (S8a), then the pair's
// smiling close-up at BEATEN 2409f (S8b glides in).
const S8a = (f: number) => dolly([0, 60, 12], [0, 56, -29], pushK(f, 2235, 0.001), { fov: 52 }); // QA FIX 3: was [0,50,8] look [0,53,-28] — camera below the summit plateau (y=55) so the cap/plateau hid the pair + flags; from y=58 the golden wide shows them. QA FIX 4: it still did not — the cap (centre z=-30) buried the pair; cap moved to z=-42, pair now in front of the cap. REF-RAIL FIX (standar rel kereta #4): camera y 58->60 + look y 55->56 — the Hillary Step slab (y40-48) dominated the centre of golden.jpg like a brown box; now it drops toward the bottom edge and the summit pair + flags own the frame
const S8b = (f: number) => dolly([2.0, 56.4, -18.5], [-0.2, 56.3, -29], pushK(f, 2409, 0.0018, 0.004, 30), { fov: 44 });

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 60, cut: true, s: S1b }, // hard cut at 2 s: the giant face -> the pair's faces (no swoop)
  ],
  2: [
    { f: 141, s: S2a },
    { f: 415, dur: 30, s: S2b },
  ],
  3: [
    { f: 488, s: S3a },
    { f: 614, cut: true, s: S3b },
  ],
  4: [
    { f: 901, s: S4a },
    { f: 1105, cut: true, s: S4b },
  ],
  5: [
    { f: 1296, s: S5a },
    { f: 1349, cut: true, s: S5b },
  ],
  6: [
    { f: 1486, s: S6a },
    { f: 1534, cut: true, s: S6b },
  ],
  7: [
    { f: 1806, s: S7a },
    { f: 1966, cut: true, s: S7b },
  ],
  8: [
    { f: 2129, s: S8a },
    { f: 2280, dur: 28, s: S8b },
  ],
};

// impact kick: one only — both climbers' hands reach the ridge above the Step at HELD (1394f).
// Flip sign every frame, decay over 7 f.
const KICKS: [number, number][] = [
  [HELD / FPS, 0.35],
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
