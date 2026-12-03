// Timeline of the Diana Nyad short — "At 64, She Swam From Cuba to Florida.
// No Shark Cage." (Video 48, True Toon Tales).
// Vertical 9:16, 720x1280, 30 fps, 2385 frames (79.5 s voice, words.json:
// ~/cartoon-shorts-10/diana-nyad/voice/words.json, 282 words, Casper EN speed 150).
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
// WORLD LAYOUT (metres, y=0 sea level, swim lane z=0, Diana swims +x):
// - The open sea: water plane x -160..160, z -160..160, bright blue + white wave
//   streaks; distant rounded islands ringing the horizon; buoys marking the lane.
// - Havana (west): stone seawall at x=-40 (top y=1.3), promenade behind it,
//   a row of colourful houses + palms, crowd on the seawall.
// - Key West beach (east): sand x 38..70, z -32..32, palms, beach houses,
//   umbrellas, big cheering crowd.
// - The boardwalk cutaway (S6a): a sandy beach path x -2..22, z 22..28, a walker
//   strolling at the same slow pace Diana swims — the "slow walk" analogy.
// - Diana swims x -38 (Havana) -> +44 (Key West beach): hook mid-sea x -22..-18
//   (S1), on the seawall (S2, jumps in at JUMPED 408f), tracking swim (S3-S6),
//   staggers ashore x 34 -> 44 (S7), golden beach (S8).
// - Escort boat at z=-6 follows Diana (x = dianaX - 3); kayak at z=+4.5
//   (x = dianaX + 2). Jellyfish drift along the lane. One shark circles at
//   (0, -9). The yellow brick road (hallucination) lies on the seabed at
//   x -8..8, z -4..4, under a translucent blue water slab.
// Camera safety (Video 17 lesson): every palm trunk stands >= 5 m from every camera
// path — enforced at build time in world.ts (camClear) and verified by
// ~/workspace/cartoon-shorts-10/diana-nyad/check-clearance.py.
//
// RIG CHECK (every script action: BISA, or "Stage it as" — skill 3d-video-studio):
// - "swam 53 hours" -> Diana (2D card, side-on, rolled horizontal) glides FORWARD
//   along the lane, limbs cycling (march) — BISA (dianaAt: forward translate +
//   march pose, never swimming in place).
// - "jumped off a seawall" -> Diana stands on the seawall, then dives in +
//   a white splash (world fx) — BISA (pose stand -> dive, fxSplash).
// - "jellyfish like glowing ghosts" -> 3D jellyfish (translucent bell +
//   hanging tentacles) drifting around her, glowing softly — BISA (world props).
// - "sharks circled below" -> 3D shark swimming a circle under the surface,
//   dorsal fin breaking the water — BISA (world prop, circular path).
// - "yellow brick road + tiny figures" -> golden bricks on the seabed under a
//   translucent blue slab + tiny marching figures — BISA (cutaway, high angle).
// - "team fed her bananas" -> boat crew leans over the rail, holds out a banana;
//   Diana stops, treads water, takes it — BISA (crew card lean + banana prop).
// - "mask made her vomit" -> Diana stops, head down, pained face + splash —
//   BISA (front stand, expr pained, fxSplash).
// - "slow walk" analogy -> cutaway: a walker strolls the beach path at the
//   same slow pace — BISA (walker card, march slow).
// - "staggered onto the beach / crowd lifted her up" -> Diana walks slowly out
//   of the water onto the sand, crowd cheering, hands up — BISA (march slow +
//   crowd wave).
// - "never, ever give up" -> Diana smiling, exhausted, one hand raised — BISA
//   (pose stand, expr smile, wave).
//
// TABEL KONTINUITAS (every change happens ON SCREEN in the named setup):
// - the sea: whole throughout (S1-S8), same water, same buoys.
// - Diana: mid-sea swimming (S1, x -22..-18) -> on the Havana seawall (S2,
//   x=-38, y=1.32) -> dives in at JUMPED (408f) -> swimming the lane (S3-S6,
//   x -33 -> +28) -> staggers ashore (S7, x 34 -> 44) -> on the beach (S8).
// - escort boat: beside Diana the whole swim (z=-6, x = dianaX - 3); kayak on
//   the other side (z=+4.5, x = dianaX + 2).
// - jellyfish: drifting along the lane throughout; the shark circles mid-lane.
// - the yellow brick road: visible ONLY in the hallucination shot (S4b).
// - sky: day blue (S1-S7) -> golden hour (S8).
export const FPS = 30;
export const TOTAL = 2385;
export const D0 = 0; // sea level (m)
export const SEAWALL_X = -40; // Havana seawall face
export const SEAWALL_TOP = 1.32; // promenade height
export const BEACH_X0 = 38; // Key West sand starts here
export const DIANA_START: V3 = [-38, SEAWALL_TOP, 0]; // Diana on the seawall
export const DIANA_BEACH: V3 = [44, 0.06, 0]; // Diana on Key West beach
export const BOAT_Z = -6; // escort boat lane
export const KAYAK_Z = 4.5; // kayak lane
export const ROAD_X0 = -8; // yellow brick road (hallucination)
export const ROAD_X1 = 8;
export const ENDCARD_START = 2235; // last 5 s: Subscribe + Like + Share (visual only)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- story beats (frames at 30 fps, from words.json) ----------------
export const SWAM = 13;          // "swam" 0.42 s — hook punch word
export const ALL = 139;          // "all." 4.64 s — end of the hook line
export const BECAUSE = 248;      // "because" 8.26 s — the motive lands before 10 s
export const ON = 330;           // "On" 11.00 s — start of the setting
export const JUMPED = 408;       // "jumped" 13.60 s — Diana dives off the seawall
export const HAVANA = 437;       // "Havana." 14.56 s
export const MILES = 471;        // "miles" 15.70 s — one hundred ten miles
export const KEY = 573;          // "Key" 19.10 s — until Key West
export const SWAM2 = 611;        // "swam" 20.38 s — start of the action
export const NIGHT = 650;        // "night," 21.66 s
export const JELLYFISH = 728;    // "Jellyfish" 24.28 s — glowing ghosts
export const DARK = 848;         // "dark." 28.28 s — sharks circled in the dark
export const HALFWAY = 868;      // "Halfway" 28.94 s — start of the snap
export const MIND = 928;         // "mind." 30.92 s — tricks on her mind
export const ROAD = 977;         // "road" 32.56 s — the yellow brick road
export const THEM = 1117;        // "them." 37.24 s — she followed them
export const LUCKILY = 1143;     // "Luckily," 38.10 s — start of the deadpan
export const BANANAS = 1179;     // "bananas" 39.30 s — fed her bananas
export const AWAY = 1274;        // "away." 42.46 s — kept the stings away
export const UNLUCKILY = 1300;   // "Unluckily," 43.34 s — the mask
export const VOMITED = 1408;     // "vomited" 46.94 s
export const SO = 1460;          // "So" 48.68 s — start of the explanation
export const STOPPING = 1547;    // "stopping?" 51.56 s
export const WALK = 1594;        // "walk." 53.14 s — think of a slow walk
export const SHOPS = 1700;       // "shops." 56.68 s — strolling to the shops
export const NIGHTS = 1783;      // "nights." 59.42 s — two days and two nights
export const SEPTEMBER = 1808;   // "September" 60.28 s — start of the consequence
export const BEACH = 1856;       // "beach" 61.88 s — staggered onto the beach
export const UP = 1928;          // "up." 64.26 s — the crowd lifted her up
export const CAGE2 = 2018;       // "cage." 67.28 s — without a shark cage
export const NEVER = 2075;       // "never," 69.18 s — never, ever give up
export const SO2 = 2123;         // "So" 70.76 s — start of the callback
export const REMEMBER = 2210;    // "remember" 73.68 s
export const YOUNG = 2294;       // "young." 76.48 s — not because she was young
export const STOP = 2359;        // "stop." 78.64 s — the last word

// ---------------- beat boundaries (frames) ----------------
// Hook 0-330 | Setting 330-605 | Action 605-868 | Snap 868-1143 |
// Deadpan 1143-1460 | Explanation 1460-1805 | Consequence 1805-2123 |
// Callback 2123-2385

// ---------------- animated world state (0..1, no pop-in anywhere) ----------------
/** no white flash in this video: no lightning, no explosion — flashAt stays 0 */
export const FLASHES: number[] = [];
export const flashAt = (_f: number): number => 0;
/** Diana's swim: her x along the lane over the video. She arrives at each
 *  shot's position BY its opening cut (a hard cut hides the repositioning, like
 *  the hook -> setting reset); inside a tracking shot she moves forward
 *  smoothly with the camera following her — never swims in place.
 *  S1: mid-sea drift -22 -> -18 (she IS moving, camera tracks). S2: back on
 *  the Havana seawall (the cut hides the reset). She dives at JUMPED (408f). */
const SWIM_KEYS: [number, number][] = [
  [0, -22], [329, -18], [330, -38], [407, -38], [605, -33], [728, -26],
  [868, -12], [977, -6], [1143, 2], [1300, 6], [1460, 12], [1594, 18],
  [1805, 28], [1856, 34], [1928, 40], [2123, 44], [TOTAL, 44],
];
/** Diana's height: 0.28 while swimming (body half-submerged), 1.32 on the
 *  seawall (330-407), dive 408-420 (smooth drop into the water), 0.06 on the
 *  beach sand from 1928. */
export const dianaAt = (f: number): { x: number; y: number; z: number; moving: boolean } => {
  let x = SWIM_KEYS[0][1];
  let moving = false;
  for (let i = 1; i < SWIM_KEYS.length; i++) {
    const [f0, x0] = SWIM_KEYS[i - 1], [f1, x1] = SWIM_KEYS[i];
    if (f >= f0 && f <= f1) {
      const u = smooth((f - f0) / Math.max(1, f1 - f0));
      x = x0 + (x1 - x0) * u;
      moving = Math.abs(x1 - x0) > 0.5 && u > 0.02 && u < 0.98;
      break;
    }
    x = x1;
  }
  let y = 0.28;
  if (f >= 330 && f < 408) y = SEAWALL_TOP;
  else if (f >= 408 && f < 420) y = SEAWALL_TOP + (0.28 - SEAWALL_TOP) * smooth((f - 408) / 12);
  else if (f >= 1856 && f < 1928) y = 0.28 + (0.06 - 0.28) * smooth((f - 1856) / 72);
  else if (f >= 1928) y = 0.06;
  return { x, y, z: 0, moving };
};
/** Diana's pose: "swim" (side-on, rolled horizontal, limbs cycling) while she
 *  swims; "stand" on the seawall, treading water at the boat, and on the beach;
 *  "march" while she staggers ashore (1856-2123). */
export const dianaPose = (f: number): "swim" | "stand" | "march" => {
  if (f >= 330 && f < 408) return "stand"; // on the seawall
  if (f >= 1143 && f < 1460) return "stand"; // stopped at the boat: feeding / sick (treading water)
  if (f >= 1856) return f < 1928 ? "march" : "stand"; // staggering ashore, then standing
  return "swim";
};
/** the escort boat + kayak follow Diana along the lane (boat slightly behind
 *  her, kayak slightly ahead on the other side). Both stay IN THE WATER:
 *  clamped to x -39..37 — never on the Havana promenade (seawall face x=-40,
 *  walkway 1.3 m above the water) and never beached on the Key West sand
 *  (x>=38). The boat anchors offshore while Diana walks ashore; the kayak
 *  waits beside it. (QA still f420 caught the boat sitting on the promenade.) */
const clampBoat = (x: number) => Math.max(-39, Math.min(37, x));
export const boatAt = (f: number): V3 => [clampBoat(dianaAt(f).x - 3), 0, BOAT_Z];
export const kayakAt = (f: number): V3 => [clampBoat(dianaAt(f).x + 2), 0, KAYAK_Z];
/** splash bursts: the dive at JUMPED (408f) and the sick splash at VOMITED
 *  (1408f). Each window fades in over 4 f and out over 25 f — never a pop. */
const SPLASH_WINS: [number, number][] = [[JUMPED, 470], [VOMITED, 1470]];
export const splashAt = (f: number): { pos: V3; alpha: number } => {
  for (const [a, b] of SPLASH_WINS) {
    if (f >= a && f < b) {
      const d = dianaAt(f);
      const ain = smooth((f - a) / 4), aout = 1 - smooth((f - (b - 25)) / 25);
      return { pos: [d.x, 0.15, d.z], alpha: ain * aout };
    }
  }
  const d = dianaAt(f);
  return { pos: [d.x, 0.15, d.z], alpha: 0 };
};

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night" | "silver";
export type Crowd = "hook" | "setting" | "action" | "snap" | "deadpan" | "explain" | "consequence" | "callback";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 330, light: "day", crowd: "hook", tau: (t) => t },        // hook: STOP SCROLL — Diana swimming, jellyfish + shark fin
  { id: 2, a: 330, b: 605, light: "day", crowd: "setting", tau: (t) => t },   // setting: Havana wide, then the dive off the seawall
  { id: 3, a: 605, b: 868, light: "day", crowd: "action", tau: (t) => t },    // action: the swim — tracked, then the jellyfish
  { id: 4, a: 868, b: 1143, light: "day", crowd: "snap", tau: (t) => t },     // snap: the box jellyfish + the yellow brick road
  { id: 5, a: 1143, b: 1460, light: "day", crowd: "deadpan", tau: (t) => t }, // deadpan: fed bananas — unluckily, the mask
  { id: 6, a: 1460, b: 1805, light: "day", crowd: "explain", tau: (t) => t }, // explanation: the slow-walk cutaway + steady swim
  { id: 7, a: 1805, b: 2123, light: "day", crowd: "consequence", tau: (t) => t }, // consequence: ashore at Key West + never give up
  { id: 8, a: 2123, b: TOTAL, light: "golden", crowd: "callback", tau: (t) => t }, // callback: golden beach wide + smiling close-up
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
// S1 hook — STOP SCROLL. S1a: Diana swimming BIG side-on, jellyfish glowing
// around her, shark fin behind — from frame 0. S1b (hard cut at f=60): her
// determined face above the water, BIG (~62% frame height). S1c (hard cut at
// f=150): pulled back — Diana swimming, the shark fin and jellyfish in frame.
// No establishing shot.
const S1a = (f: number) => { const d = dianaAt(f); return dolly([d.x + 3.2, 1.4, 5.5], [d.x + 1, 0.3, 0], pushK(f, 0, 0.0015), { fov: 44 }); };
const S1b = (f: number) => { const d = dianaAt(f); return dolly([d.x + 0.8, 1.1, 3.2], [d.x, 0.55, 0], pushK(f, 60, 0.0018), { fov: 40 }); };
const S1c = (f: number) => { const d = dianaAt(f); return dolly([d.x + 5, 2.2, 9], [d.x + 1, 0.2, -2], pushK(f, 150, 0.0012), { fov: 50 }); };
// S2 setting: Havana wide — the seawall, colourful houses, palms, crowd, boats
// (S2a), then Diana on the seawall, diving in at JUMPED (S2b glides in at 408f)
const S2a = (f: number) => dolly([-18, 6, 26], [-44, 2, -2], pushK(f, 330, 0.0012), { fov: 52 });
const S2b = (f: number) => dolly([-33, 2.6, 6], [-38, 1.2, 0], pushK(f, 408, 0.0015), { fov: 44 });
// S3 action — the swim, tracking. S3a: the camera TRACKS Diana as she swims
// forward. S3b (hard cut at JELLYFISH 728f): closer on the glowing jellyfish
// drifting around her.
const S3a = (f: number) => { const d = dianaAt(f); return dolly([d.x + 2.5, 1.6, 6.5], [d.x, 0.3, 0], pushK(f, 605, 0.0012), { fov: 44 }); };
const S3b = (f: number) => { const d = dianaAt(f); return dolly([d.x + 1.5, 1.5, 3.8], [d.x - 1, 0.25, 1.2], pushK(f, 728, 0.0015), { fov: 44 }); }; // cam lifted off the kayak lane (was 0.33 m from the kayak, now ~1.0 m)
// S4 snap — the jellyfish + the hallucination. S4a: close-up on a big glowing
// box jellyfish, Diana pained behind it. S4b (hard cut at ROAD 977f): high
// angle DOWN at the yellow brick road under the translucent water, tiny figures
// marching, Diana swimming over it.
const S4a = (f: number) => { const d = dianaAt(f); const mx = (d.x + 1) * 0.65 - 2.8; return dolly([mx, 3.5, 13], [mx, 0.3, 1.5], pushK(f, 868, 0.0018, 0.004, 30), { fov: 50 }); }; // two-shot weighted to Diana (body centre d.x+1) + the big jellyfish at (-8,3): both fully in frame; camera raised to y=3.5 to clear the lane buoy at (-10,7) (was fixed on the jellyfish: Diana hidden behind the bell at f900, half-cut at the right edge at f950 — QA still 3 Des 2026)
const S4b = (f: number) => { const d = dianaAt(f); return dolly([d.x + 8, 14, 12], [d.x, 0, 0], pushK(f, 977, 0.001), { fov: 50 }); }; // camera TRACKS Diana's x so she stays centred (was fixed [2,14,12]->[0,0,0]: at f1000 Diana x=-5.5 sat half-cut at the left frame edge — QA still 3 Des 2026)
// S5 deadpan: S5a — the feeding: the boat crew leans over the rail, Diana
// stopped at the boat side, taking the banana. S5b (hard cut at UNLUCKILY
// 1300f): Diana front-on, pained, the mask — the sick splash.
const S5a = (f: number) => { const d = dianaAt(f); return dolly([d.x + 1, 2.0, 2.5], [d.x - 1, 0.6, -3], pushK(f, 1143, 0.0012), { fov: 44 }); };
const S5b = (f: number) => { const d = dianaAt(f); return dolly([d.x + 0.5, 1.5, 3.3], [d.x, 0.5, 0], pushK(f, 1300, 0.0015), { fov: 40 }); }; // cam lifted off the kayak lane (was 0.49 m from the kayak, now ~1.3 m)
// S6 explanation: S6a (hard cut at SO 1460f) — THE CUTAWAY: the beach path, a
// walker strolling at the same slow pace Diana swims. S6b (hard cut at WALK
// 1594f): Diana swimming steadily, calm, camera tracking.
const S6a = (f: number) => dolly([6, 2.0, 30], [10, 1.0, 25], pushK(f, 1460, 0.0015), { fov: 44 });
const S6b = (f: number) => { const d = dianaAt(f); return dolly([d.x + 3, 2.0, 8], [d.x, 0.3, 0], pushK(f, 1594, 0.0012), { fov: 46 }); };
// S7 consequence — ashore at Key West: Diana staggers out of the water onto
// the sand, the crowd cheering (S7a), then her smiling close-up, "never, ever
// give up" (S7b, hard cut at UP 1928f).
const S7a = (f: number) => dolly([46, 2.5, 10], [40, 0.8, 0], pushK(f, 1805, 0.0012), { fov: 50 });
const S7b = (f: number) => dolly([43.5, 1.8, 5.5], [42, 1.2, 0], pushK(f, 1928, 0.0015), { fov: 40 });
// S8 callback — golden-hour beach wide echoing the hook (S8a), then Diana's
// smiling close-up at YOUNG 2294f (S8b glides in).
const S8a = (f: number) => dolly([30, 6, 26], [44, 1.5, 0], pushK(f, 2123, 0.001), { fov: 52 });
const S8b = (f: number) => dolly([43.5, 1.9, 5.0], [42, 1.3, 0], pushK(f, 2294, 0.0018, 0.004, 30), { fov: 40 });

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 60, cut: true, s: S1b }, // hard cut at 2 s: swimming -> her determined face
    { f: 150, cut: true, s: S1c }, // hard cut at 5 s: the shark fin + jellyfish wide
  ],
  2: [
    { f: 330, s: S2a },
    { f: 408, dur: 30, s: S2b },
  ],
  3: [
    { f: 605, s: S3a },
    { f: 728, cut: true, s: S3b },
  ],
  4: [
    { f: 868, s: S4a },
    { f: 977, cut: true, s: S4b },
  ],
  5: [
    { f: 1143, s: S5a },
    { f: 1300, cut: true, s: S5b },
  ],
  6: [
    { f: 1460, s: S6a },
    { f: 1594, cut: true, s: S6b },
  ],
  7: [
    { f: 1805, s: S7a },
    { f: 1928, cut: true, s: S7b },
  ],
  8: [
    { f: 2123, s: S8a },
    { f: 2294, dur: 28, s: S8b },
  ],
};

// impact kick: one only — the dive off the seawall at JUMPED (408f).
// Flip sign every frame, decay over 7 f.
const KICKS: [number, number][] = [
  [JUMPED / FPS, 0.3],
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
