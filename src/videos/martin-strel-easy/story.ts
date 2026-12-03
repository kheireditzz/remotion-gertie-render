// Timeline of the Martin Strel short — "He Swam the Entire Amazon River —
// 3,273 Miles in 66 Days." (Video 55, True Toon Tales).
// Vertical 9:16, 720x1280, 30 fps, 2481 frames (82.68 s voice, words.json:
// ~/cartoon-shorts-10/martin-strel/voice/words.json, 287 words, Casper EN speed 150).
// Shots timed to the voice words; camera grammar from the bridge short: continuous
// slow push-ins (creeping holds), smootherstep glides 24-32 f, big reframes are cuts,
// impacts are 7-frame kicks that flip sign every frame, no hand-held float, no
// whip-pans. Every visual reaction lands 0-3 frames before its word.
//
// ANIMASI & KAMERA (skill 3 Des 2026): tracking pakai look-ahead 12f + lag 6f
// (damping λ≈5, dalam 3-8); push-in eksponensial (bukan linear); dissolve 8f
// tiap pergantian beat (XFADE) + 18f di callback; renang MAJU (bukan di tempat);
// splash fade + gravitasi; ember tenggelam (bukan pop); punch 30f di S4a/S8b
// = crash-zoom emphasis SEKALI, halus, bukan getar.
//
// KUALITAS REFERENSI — VIDEO ES PUTER (Kondo, 2 Des 2026): round smooth shapes,
// characters BIG in frame (medium/close-up dominant, 60-70% frame height), warm soft
// light, harmonious palette, cameras wide -> medium -> close-up -> cutaway -> high
// angle -> golden hour. No sharp boxes, no facets.
//
// WORLD LAYOUT (metres, y=0 river level, swim lane z=0, Martin swims +x):
// - The Amazon: brown muddy water band x -160..160, z -30..30, white flow
//   streaks; dense rainforest on both banks (z beyond +/-30) and behind the
//   villages; distant green jungle hills ringing the horizon.
// - Atalaya (west): raised muddy riverbank at x=-40 (top y=1.3), wooden dock,
//   a row of stilt houses + palms, crowd on the bank.
// - Belém (east): mud bank x 38..70, z -32..32, palms, riverside houses,
//   umbrellas, big cheering crowd + doctors with a stretcher.
// - The support boat follows Martin (z=-6); a canoe paddles on the other side
//   (z=+4.5). Piranhas school around Martin. One caiman drifts mid-river.
//   An anaconda lies coiled on a floating log near the lane. A stingray waits
//   under the boat in S5. The blood cloud (S4b only) reddens the water by the
//   boat after the crew throws the buckets.
// - Martin swims x -38 (Atalaya) -> +44 (Belém dock): hook mid-river x -22..-18
//   (S1), on the Atalaya bank (S2, slips in at SLIPPED 397f), tracking swim
//   (S3-S6), staggers ashore x 34 -> 44 (S7), golden dock (S8).
// Camera safety (Video 17 lesson): every palm trunk stands >= 5 m from every camera
// path — enforced at build time in world.ts (camClear) and verified by
// ~/workspace/cartoon-shorts-10/martin-strel/check-clearance.py.
//
// RIG CHECK (every script action: BISA, or "Stage it as" — skill 3d-video-studio):
// - "swam the entire Amazon" -> Martin (2D card, side-on, rolled horizontal)
//   glides FORWARD along the lane, limbs cycling (march) — BISA (strelAt:
//   forward translate + march pose, never swimming in place).
// - "slipped into the brown water" -> Martin stands on the Atalaya bank, then
//   slips in + a white splash (world fx) — BISA (pose stand -> dive, fxSplash).
// - "piranhas snapped at his toes" -> 3D piranhas (silver body + red belly)
//   schooling around his feet — BISA (world props, circling path).
// - "caimans drifted past like floating logs" -> 3D caiman drifting on the
//   surface — BISA (world prop, slow drift).
// - "anaconda as long as a bus waited in the dark" -> 3D anaconda coiled on a
//   floating log near the lane — BISA (world prop, gentle sway).
// - "crew threw buckets of blood and meat" -> boat crew leans over the rail,
//   tipping a bucket; the water turns red (blood cloud) — BISA (crew card lean
//   + bucket prop + red cloud fx).
// - "stingray stung his son" -> Martin's son on the boat deck, clutching his
//   leg, pained face; flat stingray under the water — BISA (son card + ray prop).
// - "swimming from New York to London" (analogy) -> cutaway: high wide of the
//   endless brown river, Martin tiny, swimming on — BISA (high wide + tiny swimmer).
// - "staggered out of the water / doctors rushed him" -> Martin walks slowly
//   out of the water onto the dock, crowd cheering, doctors with a stretcher —
//   BISA (march slow + crowd wave + stretcher prop).
// - "remember Martin Strel" -> Martin smiling, exhausted, one hand raised —
//   BISA (pose stand, expr smile, wave).
//
// TABEL KONTINUITAS (every change happens ON SCREEN in the named setup):
// - the river: whole throughout (S1-S8), same brown water, same banks.
// - Martin: mid-river swimming (S1, x -22..-18) -> on the Atalaya bank (S2,
//   x=-38, y=1.32) -> slips in at SLIPPED (397f) -> swimming the lane (S3-S6,
//   x -33 -> +28) -> staggers ashore (S7, x 34 -> 44) -> on the dock (S8).
// - support boat: beside Martin the whole swim (z=-6, x = strelX - 3); canoe on
//   the other side (z=+4.5, x = strelX + 2).
// - piranhas: schooling around Martin throughout; the caiman drifts mid-river;
//   the anaconda lies on its log near the lane in S3.
// - the blood cloud: visible ONLY in the snap shot (S4b, f 1055-1222).
// - the stingray: visible ONLY in the deadpan shot (S5b, f 1339-1458).
// - sky: day blue (S1-S7) -> golden hour (S8).
export const FPS = 30;
export const TOTAL = 2481;
export const D0 = 0; // river level (m)
export const BANK_X = -40; // Atalaya riverbank face
export const BANK_TOP = 1.32; // riverbank height
export const BELEM_X0 = 38; // Belém mud bank starts here
export const STREL_START: V3 = [-38, BANK_TOP, 0]; // Martin on the Atalaya bank
export const STREL_BELEM: V3 = [44, 0.06, 0]; // Martin on the Belém dock
export const BOAT_Z = -6; // support boat lane
export const CANOE_Z = 4.5; // canoe lane
export const ENDCARD_START = 2247; // last 5 s: Subscribe + Like + Share (visual only)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- story beats (frames at 30 fps, from words.json) ----------------
export const SWAM = 9;           // "swam" 0.30 s — hook punch word
export const DAYS = 130;         // "days." 4.32 s — end of the hook line
export const BECAUSE = 217;      // "because" 7.24 s — the motive lands before 10 s
export const ON = 294;           // "On" 9.80 s — start of the setting
export const SLIPPED = 397;      // "slipped" 13.24 s — Martin slips into the river
export const ATALAYA = 439;      // "Atalaya" 14.64 s
export const BELEM = 590;        // "Belém," 19.66 s — all the way to Belém, Brazil
export const HE2 = 625;          // "He" 20.82 s — start of the action
export const SWAM2 = 629;        // "swam" 20.98 s
export const PIRANHA = 755;      // "Piranha" 25.18 s — snapped at his toes
export const CAIMAN = 800;       // "came" 26.66 s — caimans drifted past (heard "came and")
export const ANACONDA = 893;     // "anaconda" 29.76 s — as long as a bus
export const DARK = 946;         // "dark." 31.54 s — waited in the dark
export const HALFWAY = 968;      // "Halfway" 32.28 s — start of the snap
export const THREW = 1055;       // "threw" 35.16 s — the crew threw buckets
export const BOILED = 1169;      // "boiled" 38.98 s — the water boiled red
export const BOATW = 1198;       // "boat." 39.92 s — red around the boat
export const LUCKILY = 1222;     // "Luckily," 40.74 s — start of the deadpan
export const UNLUCKILY = 1339;   // "Unluckily," 44.62 s — the stingray
export const STUNG = 1369;       // "stung" 45.64 s — stung his son
export const NUMB = 1419;        // "numb" 47.30 s — the boy's legs went numb
export const SO = 1458;          // "So" 48.60 s — start of the explanation
export const ATLANTIC = 1503;    // "Atlantic" 50.10 s — wider than the Atlantic
export const THINK = 1546;       // "Think" 51.54 s — New York to London
export const LONDON = 1582;      // "London," 52.74 s
export const STRAIGHT = 1736;    // "straight." 57.86 s — sixty-six days straight
export const ON2 = 1762;         // "On" 58.74 s — start of the consequence
export const STAGGERED = 1800;   // "staggered" 60.00 s — out of the water at Belém
export const BELEM2 = 1834;      // "Belém," 61.14 s
export const HOSPITAL = 2019;    // "hospital." 67.30 s — rushed straight to hospital
export const AMAZON = 2068;      // "Amazon," 68.94 s — he had swum the whole Amazon
export const SO2 = 2095;         // "So" 69.82 s — start of the callback
export const REMEMBER = 2171;    // "remember" 72.36 s
export const YANGTZE = 2297;     // "Yangtze." 76.58 s — Danube, Mississippi, Yangtze
export const LONGEST = 2352;     // "longest" 78.40 s
export const LIST = 2375;        // "list." 79.18 s — the last word

// ---------------- beat boundaries (frames) ----------------
// Hook 0-294 | Setting 294-625 | Action 625-968 | Snap 968-1222 |
// Deadpan 1222-1458 | Explanation 1458-1762 | Consequence 1762-2095 |
// Callback 2095-2397

// ---------------- animated world state (0..1, no pop-in anywhere) ----------------
/** no white flash in this video: no lightning, no explosion — flashAt stays 0 */
export const FLASHES: number[] = [];
export const flashAt = (_f: number): number => 0;
/** Martin's swim: his x along the lane over the video. He arrives at each
 *  shot's position BY its opening cut (a hard cut hides the repositioning, like
 *  the hook -> setting reset); inside a tracking shot he moves forward
 *  smoothly with the camera following him — never swims in place.
 *  S1: mid-river drift -22 -> -18 (he IS moving, camera tracks). S2: back on
 *  the Atalaya bank (the cut hides the reset). He slips in at SLIPPED (397f). */
const SWIM_KEYS: [number, number][] = [
  [0, -22], [293, -18], [294, -38], [396, -38], [625, -33], [755, -26],
  [968, -12], [1055, -6], [1222, 2], [1339, 6], [1458, 12], [1546, 18],
  [1762, 28], [1800, 34], [2095, 44], [TOTAL, 44],
];
/** Martin's height: 0.28 while swimming (body half-submerged), 1.32 on the
 *  Atalaya bank (294-396), slip 397-409 (smooth drop into the water), 0.06 on
 *  the Belém bank from 1872. */
export const strelAt = (f: number): { x: number; y: number; z: number; moving: boolean } => {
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
  if (f >= 294 && f < 397) y = BANK_TOP;
  else if (f >= 397 && f < 409) y = BANK_TOP + (0.28 - BANK_TOP) * smooth((f - 397) / 12);
  else if (f >= 1800 && f < 1872) y = 0.28 + (0.06 - 0.28) * smooth((f - 1800) / 72);
  else if (f >= 1872) y = 0.06;
  return { x, y, z: 0, moving };
};
/** Martin's pose: "swim" (side-on, rolled horizontal, limbs cycling) while he
 *  swims; "stand" on the bank, treading water at the boat, and on the dock;
 *  "march" while he staggers ashore (1800-2095). */
export const strelPose = (f: number): "swim" | "stand" | "march" => {
  if (f >= 294 && f < 397) return "stand"; // on the Atalaya bank
  if (f >= 1222 && f < 1458) return "stand"; // stopped at the boat: blood trick / stingray (treading water)
  if (f >= 1800) return f < 1872 ? "march" : "stand"; // staggering ashore, then standing
  return "swim";
};
/** the support boat + canoe follow Martin along the lane (boat slightly behind
 *  him, canoe slightly ahead on the other side). Both stay IN THE WATER:
 *  clamped to x -39..37 — never on the Atalaya bank (bank face x=-40,
 *  bank top 1.3 m above the water) and never beached on the Belém mud bank
 *  (x>=38). The boat anchors offshore while Martin walks ashore; the canoe
 *  waits beside it. */
const clampBoat = (x: number) => Math.max(-39, Math.min(37, x));
export const boatAt = (f: number): V3 => [clampBoat(strelAt(f).x - 3), 0, BOAT_Z];
export const canoeAt = (f: number): V3 => [clampBoat(strelAt(f).x + 2), 0, CANOE_Z];
/** splash bursts: the slip into the river at SLIPPED (397f) and the blood
 *  buckets at THREW (1055f). Each window fades in over 4 f and out over 25 f
 *  — never a pop. */
const SPLASH_WINS: [number, number][] = [[SLIPPED, 459], [THREW, 1117]];
export const splashAt = (f: number): { pos: V3; alpha: number } => {
  for (const [a, b] of SPLASH_WINS) {
    if (f >= a && f < b) {
      const d = strelAt(f);
      const ain = smooth((f - a) / 4), aout = 1 - smooth((f - (b - 25)) / 25);
      return { pos: [d.x, 0.15, d.z], alpha: ain * aout };
    }
  }
  const d = strelAt(f);
  return { pos: [d.x, 0.15, d.z], alpha: 0 };
};

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night" | "silver";
export type Crowd = "hook" | "setting" | "action" | "snap" | "deadpan" | "explain" | "consequence" | "callback";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 294, light: "day", crowd: "hook", tau: (t) => t },        // hook: STOP SCROLL — Martin swimming, piranhas + caiman
  { id: 2, a: 294, b: 625, light: "day", crowd: "setting", tau: (t) => t },   // setting: Atalaya wide, then the slip into the river
  { id: 3, a: 625, b: 968, light: "day", crowd: "action", tau: (t) => t },    // action: the swim — tracked, then the piranhas
  { id: 4, a: 968, b: 1222, light: "day", crowd: "snap", tau: (t) => t },     // snap: the piranha frenzy + the blood buckets
  { id: 5, a: 1222, b: 1458, light: "day", crowd: "deadpan", tau: (t) => t }, // deadpan: the blood trick worked — unluckily, the stingray
  { id: 6, a: 1458, b: 1762, light: "day", crowd: "explain", tau: (t) => t }, // explanation: the endless-river cutaway + steady swim
  { id: 7, a: 1762, b: 2095, light: "day", crowd: "consequence", tau: (t) => t }, // consequence: ashore at Belém + hospital
  { id: 8, a: 2095, b: TOTAL, light: "golden", crowd: "callback", tau: (t) => t }, // callback: golden dock wide + smiling close-up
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
// S1 hook — STOP SCROLL. S1a: Martin swimming BIG side-on, piranhas around
// him, caiman behind — from frame 0. S1b (hard cut at f=60): his determined
// face above the brown water, BIG (~62% frame height). S1c (hard cut at
// f=150): pulled back — Martin swimming, the caiman and piranhas in frame.
// No establishing shot.
/** tracking with look-ahead + lag (animation std, 3 Des 2026): the camera
 *  aims at where Martin WILL be (12 f ahead — space ahead of the subject,
 *  natural look-ahead) and its position trails where he WAS (6 f behind —
 *  first-order damping feel, λ ≈ 5 at 30 fps: 1-exp(-5·0.2) ≈ 0.63, in the
 *  skill's 3-8 range). Both clamp inside the shot so a boundary can never
 *  jump the camera. */
const lagAt = (f: number, shotStart: number, lag = 6) => strelAt(Math.max(shotStart, f - lag));
const aheadAt = (f: number, shotEnd: number, lead = 12) => strelAt(Math.min(shotEnd - 1, f + lead));

const S1a = (f: number) => { const d = lagAt(f, 0), a = aheadAt(f, 60); return dolly([d.x + 3.2, 1.4, 5.5], [a.x + 1, 0.3, 0], pushK(f, 0, 0.0015), { fov: 44 }); };
const S1b = (f: number) => { const d = lagAt(f, 60), a = aheadAt(f, 150); return dolly([d.x + 0.6, 1.0, 2.3], [a.x, 0.55, 0], pushK(f, 60, 0.0018), { fov: 38 }); }; // face 60-70% of frame (Sun Kink std 4/8)
const S1c = (f: number) => { const d = lagAt(f, 150), a = aheadAt(f, 294); return dolly([d.x + 5.5, 3.0, 10.5], [a.x + 1, 0.2, -2], pushK(f, 150, 0.0012), { fov: 50 }); }; // pulled up/back so the canoe (z 4.5) sits whole in frame
// S2 setting: Atalaya wide — the riverbank, stilt houses, palms, jungle, crowd
// (S2a), then Martin on the bank, slipping in at SLIPPED (S2b glides in at 397f)
const S2a = (f: number) => dolly([-18, 6, 26], [-44, 2, -2], pushK(f, 294, 0.0012), { fov: 52 });
const S2b = (f: number) => dolly([-34, 3.8, 7.5], [-38, 0.4, 0], pushK(f, 397, 0.0015), { fov: 40 }); // raised + pulled out (was [-35,2.2,4.5]→[-38,1.4,0]): the dock occluded Martin in the water — s2b2 f450 showed only his arm; the higher sightline clears the dock so the slip-in + swim-away read
// S3 action — the swim, tracking. S3a: the camera TRACKS Martin as he swims
// forward. S3b (hard cut at PIRANHA 755f): closer on the piranhas snapping
// around his feet.
const S3a = (f: number) => { const d = lagAt(f, 625), a = aheadAt(f, 755); return dolly([d.x + 2.5, 1.6, 6.5], [a.x, 0.3, 0], pushK(f, 625, 0.0012), { fov: 44 }); };
const S3b = (f: number) => { const d = lagAt(f, 755), a = aheadAt(f, 968); return dolly([d.x + 2, 1.6, 4.5], [a.x + 0.25, 0.25, 0], pushK(f, 755, 0.0015), { fov: 44 }); }; // look +0.25: -0.5 put Martin on the RIGHT edge (v2 f755/f900); +0.5 centred him at f755 but pushed his head off the LEFT edge by f900 as the camera dollied in — +0.25 splits the difference (f755 +3°, f900 -6°, both in frame)
// S4 snap — the piranha frenzy + the blood buckets. S4a: close-up on the
// frenzy — piranhas churning the brown water around Martin. S4b (hard cut at
// THREW 1055f): the crew tipping buckets over the rail, the water boiling red.
const S4a = (f: number) => { const d = lagAt(f, 968), a = aheadAt(f, 1055); const mx = (d.x + 1) * 0.65 - 2.8, mxA = (a.x + 1) * 0.65 - 2.8; return dolly([mx, 3.5, 13], [mxA, 0.3, 1.5], pushK(f, 968, 0.0018, 0.004, 30), { fov: 50 }); };
const S4b = (f: number) => { const d = lagAt(f, 1055), a = aheadAt(f, 1222); return dolly([d.x + 8, 3.2, 10], [a.x - 1, 0.6, -3], pushK(f, 1055, 0.0012), { fov: 50 }); };
// S5 deadpan: S5a — the blood trick worked: Martin stopped at the boat side,
// the crew smiling, the piranhas chasing the meat. S5b (hard cut at UNLUCKILY
// 1339f): Martin's son on the boat deck clutching his leg, the stingray below.
const S5a = (f: number) => { const d = lagAt(f, 1222), a = aheadAt(f, 1339); return dolly([d.x + 1, 2.0, 4.2], [a.x - 1, 0.6, -3], pushK(f, 1222, 0.0012), { fov: 44 }); }; // pulled back (z 4.2, like S5b): s5a still v2 showed only Martin's cap on the bottom edge
const S5b = (f: number) => { const d = lagAt(f, 1339), a = aheadAt(f, 1458); return dolly([d.x + 0.5, 2.0, 4.2], [a.x - 1, 0.7, -2.5], pushK(f, 1339, 0.0015), { fov: 42 }); }; // pulled back so Martin's head is not on the bottom edge
// S6 explanation: S6a (hard cut at SO 1458f) — THE CUTAWAY: looking DOWN the
// river — the brown water converges to a vanishing point, Martin tiny,
// swimming on (Sun Kink std 3: every wide has a vanishing point + layers).
// S6b (hard cut at THINK 1546f): Martin swimming steadily, calm, camera tracking.
const S6a = (f: number) => { const d = strelAt(f); return dolly([d.x - 14, 12, 14], [d.x + 6, 0, 0], pushK(f, 1458, 0.001), { fov: 52 }); }; // look +6 (was +30): the high camera looking 30 m ahead put Martin ~27° off-axis — OUT of frame (s6a2 f1500: empty river, no swimmer); +6 keeps him ~10° off-axis, tiny, in frame, with the river converging ahead
const S6b = (f: number) => { const d = lagAt(f, 1546), a = aheadAt(f, 1762); return dolly([d.x + 4, 2.8, 10.5], [a.x, 0.3, -1], pushK(f, 1546, 0.0012), { fov: 46 }); }; // pulled back: the canoe is hidden in S6b, Martin owns the frame
// S7 consequence — ashore at Belém: Martin staggers out of the water onto the
// dock, the crowd cheering (S7a, LOW tracking shot from behind/side — Sun Kink
// std 4: low angle for the climax), then his exhausted close-up, doctors with
// the stretcher (S7b, hard cut at STAGGERED 1800f). Both cameras TRACK Martin
// (fixed [43.5/42] left him 8 m out of frame — the f1800 still was an empty beach).
const S7a = (f: number) => { const d = lagAt(f, 1762), a = aheadAt(f, 1800); return dolly([d.x - 4, 1.8, 7], [a.x, 1.2, 0], pushK(f, 1762, 0.0012), { fov: 50 }); }; // look-ahead was a.x+8: Martin 39° off-axis, OUT of frame (s7a still v2: empty bank); aheadAt's 12f lead already gives lead room — camera pulled back so Martin stays in frame with the dock ahead
const S7b = (f: number) => { const d = lagAt(f, 1800), a = aheadAt(f, 2095); return dolly([d.x + 1.5, 1.8, 5.5], [a.x, 1.2, 0], pushK(f, 1800, 0.0015), { fov: 40 }); };
// S8 callback — golden-hour dock wide echoing the hook (S8a), then Martin's
// smiling close-up at YANGTZE 2297f (S8b glides in).
const S8a = (f: number) => dolly([30, 6, 26], [44, 1.5, 0], pushK(f, 2095, 0.001), { fov: 52 });
const S8b = (f: number) => dolly([43.5, 1.9, 5.0], [44, 1.2, 0], pushK(f, 2297, 0.0018, 0.004, 30), { fov: 40 }); // look ON Martin (was [42,1.3,0]): the old look was 2 m left + 1.24 m above him — he was 22-28° off-axis, OUT of frame (s8bclose f2400: empty ground + end card, no Martin); now his smiling face is centred for the callback

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 60, cut: true, s: S1b }, // hard cut at 2 s: swimming -> his determined face
    { f: 150, cut: true, s: S1c }, // hard cut at 5 s: the caiman + piranhas wide
  ],
  2: [
    { f: 294, s: S2a },
    { f: 397, dur: 30, s: S2b },
  ],
  3: [
    { f: 625, s: S3a },
    { f: 755, cut: true, s: S3b },
  ],
  4: [
    { f: 968, s: S4a },
    { f: 1055, cut: true, s: S4b },
  ],
  5: [
    { f: 1222, s: S5a },
    { f: 1339, cut: true, s: S5b },
  ],
  6: [
    { f: 1458, s: S6a },
    { f: 1546, cut: true, s: S6b },
  ],
  7: [
    { f: 1762, s: S7a },
    { f: 1800, cut: true, s: S7b },
  ],
  8: [
    { f: 2095, s: S8a },
    { f: 2297, dur: 28, s: S8b },
  ],
};

// impact kick: one only — the slip into the river at SLIPPED (397f).
// Flip sign every frame, decay over 7 f.
const KICKS: [number, number][] = [
  [SLIPPED / FPS, 0.3],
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
