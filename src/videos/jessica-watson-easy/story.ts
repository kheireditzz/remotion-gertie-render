// Timeline of the Jessica Watson short — "At 16, She Sailed Around the World —
// Alone." (Video 57, True Toon Tales).
// Vertical 9:16, 720x1280, 30 fps, 2396 frames (79.853 s voice, words.json:
// ~/cartoon-shorts-10/jessica-watson/voice/words.json, 290 words, Casper EN speed 150).
// Shots timed to the voice words; camera grammar from the bridge short: continuous
// slow push-ins (creeping holds), smootherstep glides 24-32 f, big reframes are cuts,
// impacts are 7-frame kicks that flip sign every frame, no hand-held float, no
// whip-pans. Every visual reaction lands 0-3 frames before its word.
//
// ANIMASI & GAYA KAMERA (skill 3 Des 2026, "Harus Asik dan Enak Dilihat"): motion is
// exponential-damped (pushK = exp(-s), the deterministic Remotion form of
// 1-exp(-lambda*dt)) and smootherstep-eased — never linear, never a pop. Per beat:
// hook = push-in 6-10%/s (S1 rates 0.0018-0.0025/f = 5.4-7.5%/s); voyage = tracking
// WITH look-ahead (+2 m ahead of the yacht, S3); capsize = crash zoom ~200 ms
// (S4b 6-frame punch) + ONE 7-frame kick per impact + slight dutch in the storm
// (roll <= 0.04 rad, eased in/out, never more); school cutaway = slow pan following
// the marching kids (S6a); callback = boom/crane RISE revealing the golden harbour
// (S8a +2.5 m over 90 f). Transitions are 8 f dissolves (18 f at the callback).
// The mast sways with a phase lag behind the hull roll (world.ts) — secondary
// motion, never glued rigid. The yacht always MOVES FORWARD along the lane
// (SAIL_KEYS, smooth-eased) — never sails in place.
//
// KUALITAS REFERENSI — VIDEO ES PUTER (Kondo, 2 Des 2026): round smooth shapes,
// characters BIG in frame (medium/close-up dominant, 60-70% frame height), warm soft
// light, harmonious palette, cameras wide -> medium -> close-up -> cutaway -> high
// angle -> golden hour. No sharp boxes, no facets.
//
// WORLD LAYOUT (metres, y=0 sea level, sailing lane z=0, Jessica sails +x):
// - The open sea: water plane x -160..160, z -160..160, bright blue + white wave
//   streaks; distant rounded islands ringing the horizon; lane buoys.
// - Sydney Harbour WEST (departure): shore at x=-40, Opera House shells +
//   Harbour Bridge arch + city buildings + crowd on the quay (x -64..-39).
// - Sydney Harbour EAST (return): the same harbour set mirrored at x 38..70,
//   big cheering crowd (thousands implied by a dense crowd).
// - Cape Horn headland (mid-lane): rocky cliffs at (0, -28), the yacht passes it.
// - The school cutaway (S6a): school building + yard + many kids at x 4..30, z 22..28.
// - Ella's Pink Lady sails x -38 (Sydney west) -> +44 (Sydney east): hook mid-sea
//   x -22..-18 (S1), at the west quay (S2, departs at SYDNEY1 ~f420), open sea
//   (S3-S6), the Atlantic storm + 4 capsizes (S4), sails into the east harbour
//   x 34 -> 44 (S7), golden harbour (S8).
// - The giant grey cargo ship looms at (-30, -9) during S2b only (the collision
//   that snapped her mast before she left). The mast leans while the cargo ship
//   is in frame; the cut to S3 hides the repair.
// Camera safety (Video 17 lesson): every palm/tree trunk stands >= 5 m from every
// camera path — enforced at build time in world.ts (camClear) and verified by
// ~/workspace/cartoon-shorts-10/jessica-watson/check-clearance.py.
//
// RIG CHECK (every script action: BISA, or "Stage it as" — skill 3d-video-studio):
// - "a wave flipped her pink yacht upside down" -> the yacht on a giant wave,
//   rolling over (yachtRoll: 4 bumps, upside down at each bump's middle) — BISA
//   (world prop, roll animation, spray fx).
// - "sailed out of Sydney Harbour" -> the pink yacht sailing past the Opera House
//   + Harbour Bridge, crowd waving on the quay — BISA (yacht translate + crowd wave).
// - "a giant cargo ship smashed into her boat and snapped her mast" -> the huge
//   grey cargo ship beside the tiny pink yacht, mast leaning — BISA (world props,
//   mastAngle).
// - "sleeping in twenty-minute naps" -> Jessica at the helm, head nodding, eyes
//   closing — BISA (pose stand, blink/expr sleepy).
// - "waves ten metres high, winds of seventy knots" -> giant wave humps + spray +
//   the yacht pitching on the swell — BISA (world props).
// - "she waited underwater until it righted itself" -> the yacht upside down,
//   then rolling back upright, Jessica holding on at the helm — BISA (yachtRoll
//   + Jessica clinging pose).
// - "she picked up the pieces in the dark, all alone" -> Jessica on deck at dusk,
//   picking up scattered gear (boxes/barrels tipped over) — BISA (pose stand,
//   scattered props).
// - "Think of a school year" -> cutaway: a school building + MANY kids walking
//   into school — BISA (school set + kid crowd).
// - "thousands cheered her home" -> the east harbour, dense cheering crowd,
//   Jessica waving from the yacht — BISA (crowd wave + Jessica wave).
// - "she refused to wait" -> Jessica smiling, one hand raised — BISA (pose stand,
//   expr smile, wave).
//
// TABEL KONTINUITAS (every change happens ON SCREEN in the named setup):
// - the sea: whole throughout (S1-S8), same water, same buoys.
// - Ella's Pink Lady: mid-sea (S1, x -22..-18) -> at the west quay (S2, x=-38)
//   -> sailing the lane (S3-S6, x -33 -> +28) -> into the east harbour (S7,
//   x 34 -> 44) -> moored at the east quay (S8).
// - the cargo ship: ONLY in S2b (the collision flashback), at (-30, -9).
// - the mast: upright everywhere EXCEPT S2b (leaning, snapped) — the cut to S3
//   hides the repair.
// - the storm: ONLY in S4 (dark clouds, giant waves, rain spray). Sky: day blue
//   (S1-S3, S5-S7) -> storm grey (S4) -> golden hour (S8).
// - the school: ONLY in the S6a cutaway.
export const FPS = 30;
export const TOTAL = 2396;
export const D0 = 0; // sea level (m)
export const QUAY_X = -40; // Sydney west quay face
export const QUAY_TOP = 1.32; // quay height
export const HARBOUR_X0 = 38; // Sydney east harbour shore starts here
export const YACHT_START: V3 = [-38, 0, 0]; // Ella's Pink Lady at the west quay
export const YACHT_HOME: V3 = [44, 0, 0]; // Ella's Pink Lady at the east quay
export const CARGO_POS: V3 = [-30, 0, -9]; // the giant cargo ship (S2b only)
export const HORN_POS: V3 = [0, 0, -28]; // Cape Horn headland
export const ENDCARD_START = 2246; // last 5 s: Subscribe + Like + Share (visual only)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- story beats (frames at 30 fps, from words.json — RE-TIMED
// 4 Des 2026 to the CTA voice (79.853 s, 290 words). The old constants were
// estimated from the pre-CTA voice and drifted up to -83 f by the end.) --------
export const FLIPPED = 65;       // "flipped" 2.18 s — hook punch word
export const BECAUSE = 218;      // "because" 7.28 s — the motive lands before 10 s
export const ON = 295;           // "On" 9.82 s — start of the setting
export const SYDNEY1 = 366;      // "Sydney" 12.20 s — out of Sydney Harbour
export const CARGO = 511;        // "cargo" 17.04 s — the giant cargo ship
export const SNAPPED = 562;      // "snapping" 18.72 s — her mast snapped in two (trimmed narration: "snapping her mast")
export const FIXED = 601;        // "fixed" 20.02 s — she fixed it
export const MILES1 = 678;       // "miles" 22.60 s — twenty-three thousand miles
export const VOYAGE = 652;       // "23" 21.74 s — start of the action beat ("Twenty-three thousand miles...")
export const CAPE = 808;         // "Cape" 26.92 s — past Cape Horn
export const WAVES = 949;        // "waves" 31.62 s — waves ten metres high
export const KNOTS = 999;        // "knots" 33.30 s — winds of seventy knots
export const ATLANTIC = 1030;    // "Atlantic," 34.32 s — start of the snap
export const ROLLED = 1091;      // "rolled" 36.38 s — her yacht rolled over
export const ONCE = 1105;        // "once," 36.84 s — first capsize
export const FOUR = 1153;        // "four" 38.44 s — four times
export const RIGHTED = 1227;     // "righted" 40.90 s — until it righted itself
export const LUCKILY = 1259;     // "Luckily," 41.98 s — start of the deadpan
export const UNLUCKILY = 1374;   // "Unluckily," 45.80 s — the cabin mess
export const SO = 1528;          // "So" 50.94 s — start of the explanation
export const SCHOOL = 1637;      // "school" 54.58 s — think of a school year
export const BOAT = 1789;        // "boat." 59.64 s — a pink boat
export const MAY = 1814;         // "May" 60.46 s — start of the consequence
export const SYDNEY2 = 1871;     // "Sydney" 62.36 s — back into Sydney Harbour
export const CHEERED = 1958;     // "cheering" 65.28 s — thousands cheered her home (trimmed narration: "to thousands cheering her home")
export const MILES2 = 2031;      // "miles" 67.70 s — twenty-three thousand miles
export const ONCE2 = 2068;       // "once." 68.92 s — without stopping once
export const SO2 = 2094;         // "So" 69.80 s — start of the callback
export const REMEMBER = 2150;    // "remember" 71.68 s
export const WAIT = 2289;        // "wait." 76.30 s — the last word

// ---------------- beat boundaries (frames) ----------------
// Hook 0-295 | Setting 295-652 | Action 652-1030 | Snap 1030-1259 |
// Deadpan 1259-1528 | Explanation 1528-1814 | Consequence 1814-2094 |
// Callback 2094-2396

// ---------------- animated world state (0..1, no pop-in anywhere) ----------------
/** no white flash in this video: no lightning, no explosion — flashAt stays 0 */
export const FLASHES: number[] = [];
export const flashAt = (_f: number): number => 0;
/** Ella's Pink Lady along the lane. She arrives at each shot's position BY its
 *  opening cut (a hard cut hides the repositioning, like the hook -> setting
 *  reset); inside a tracking shot she moves forward smoothly with the camera
 *  following her — never sails in place.
 *  S1: mid-sea drift -22 -> -18 (she IS moving, camera tracks). S2: back at
 *  the west quay (the cut hides the reset). She departs at SYDNEY1 (356f). */
const SAIL_KEYS: [number, number][] = [
  [0, -22], [294, -18], [295, -38], [365, -38], [652, -33], [808, -26],
  [1030, -12], [1259, 2], [1528, 12], [1814, 28], [1871, 34], [2031, 40],
  [2094, 44], [TOTAL, 44],
];
/** the yacht's position along the lane */
export const yachtAt = (f: number): { x: number; y: number; z: number; moving: boolean } => {
  let x = SAIL_KEYS[0][1];
  let moving = false;
  for (let i = 1; i < SAIL_KEYS.length; i++) {
    const [f0, x0] = SAIL_KEYS[i - 1], [f1, x1] = SAIL_KEYS[i];
    if (f >= f0 && f <= f1) {
      const u = smooth((f - f0) / Math.max(1, f1 - f0));
      x = x0 + (x1 - x0) * u;
      moving = Math.abs(x1 - x0) > 0.5 && u > 0.02 && u < 0.98;
      break;
    }
    x = x1;
  }
  // gentle pitch on the swell: the yacht rides up and down 0.12 m
  const y = Math.sin(f * 0.05) * 0.06 + (f >= ATLANTIC && f < LUCKILY ? Math.sin(f * 0.09) * 0.12 : 0);
  return { x, y, z: 0, moving };
};
/** the yacht's roll: FOUR capsizes in the Atlantic storm (S4, 1091-1227).
 *  Each roll window is a bump: 0 at the edges, PI (upside down) at the middle,
 *  back to 0 — the yacht rolls over and rights itself, four times. Peaks (fully
 *  inverted): f1108, f1142, f1176, f1210. Outside S4 the roll is a gentle heel
 *  on the swell. */
const ROLL_WINS: [number, number][] = [[1091, 1125], [1125, 1159], [1159, 1193], [1193, 1227]];
export const yachtRoll = (f: number): number => {
  for (const [a, b] of ROLL_WINS) {
    if (f >= a && f <= b) return Math.PI * Math.sin(Math.PI * (f - a) / (b - a));
  }
  if (f >= ATLANTIC && f < LUCKILY) return Math.sin(f * 0.07) * 0.12; // storm heel
  return Math.sin(f * 0.04) * 0.05; // gentle heel on the swell
};
/** the mast: upright everywhere EXCEPT the collision shot (S2b, CARGO+37 to
 *  the S3 cut at VOYAGE) — it leans ~0.65 rad where the cargo ship snapped it.
 *  The hard cut to S3 hides the repair. */
export const mastAngle = (f: number): number => {
  if (f < CARGO) return 0;
  if (f < SNAPPED) return 0.65 * smooth((f - CARGO) / (SNAPPED - CARGO));
  if (f < VOYAGE) return 0.65;
  return 0;
};
/** Jessica's pose: "helm" (standing at the wheel, sailing) most of the time;
 *  "cling" (holding on tight, crouched low) during the four capsizes;
 *  "wave" (one hand raised, smiling) at the harbour return; "pickup" (bending
 *  to pick up scattered gear) in the deadpan Unluckily beat. */
export const jessicaPose = (f: number): "helm" | "cling" | "wave" | "pickup" => {
  if (f >= ROLLED && f < RIGHTED) return "cling"; // the four capsizes
  if (f >= UNLUCKILY && f < SO) return "pickup"; // picking up the pieces
  if (f >= CHEERED) return "wave"; // welcomed home
  return "helm";
};
/** spray bursts: the capsize at ROLLED (1091f) and the giant wave at WAVES
 *  (949f). Each window fades in over 4 f and out over 25 f — never a pop. */
const SPRAY_WINS: [number, number][] = [[WAVES, 1011], [ROLLED, 1153]];
export const sprayAt = (f: number): { pos: V3; alpha: number } => {
  for (const [a, b] of SPRAY_WINS) {
    if (f >= a && f < b) {
      const d = yachtAt(f);
      const ain = smooth((f - a) / 4), aout = 1 - smooth((f - (b - 25)) / 25);
      return { pos: [d.x, 0.15, d.z], alpha: ain * aout };
    }
  }
  const d = yachtAt(f);
  return { pos: [d.x, 0.15, d.z], alpha: 0 };
};

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night" | "silver" | "storm";
export type Crowd = "hook" | "setting" | "action" | "snap" | "deadpan" | "explain" | "consequence" | "callback";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 295, light: "day", crowd: "hook", tau: (t) => t },        // hook: STOP SCROLL — the pink yacht flipping on a giant wave
  { id: 2, a: 295, b: 652, light: "day", crowd: "setting", tau: (t) => t },   // setting: Sydney Harbour departure + the cargo ship collision
  { id: 3, a: 652, b: 1030, light: "day", crowd: "action", tau: (t) => t },   // action: the voyage — Cape Horn, giant waves
  { id: 4, a: 1030, b: 1259, light: "storm", crowd: "snap", tau: (t) => t },  // snap: the Atlantic storm — four capsizes
  { id: 5, a: 1259, b: 1528, light: "day", crowd: "deadpan", tau: (t) => t }, // deadpan: luckily upright — unluckily, the cabin mess
  { id: 6, a: 1528, b: 1814, light: "day", crowd: "explain", tau: (t) => t }, // explanation: the school-year cutaway + steady sailing
  { id: 7, a: 1814, b: 2094, light: "day", crowd: "consequence", tau: (t) => t }, // consequence: back in Sydney Harbour + cheering crowd
  { id: 8, a: 2094, b: TOTAL, light: "golden", crowd: "callback", tau: (t) => t }, // callback: golden harbour wide + smiling close-up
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
/** storm dutch envelope: 0 outside S4, eases in over 30 f at the storm's start,
 *  out over the last 30 f — a LITTLE dutch for imbalance, never more (skill C). */
const stormEnv = (f: number) => smooth((f - ATLANTIC) / 30) * (1 - smooth((f - (LUCKILY - 30)) / 30));

// ---- framings (vertical 9:16: subjects centred, cameras close, characters 60-70% of frame height in medium/close-up) ----
// S1 hook — STOP SCROLL. S1a: WIDE (15 m) — the pink yacht on a giant wave,
// Jessica at the helm, spray — from frame 0. S1b (hard cut at f=60): her
// determined face at the helm, BIG — 60-70% frame height (STANDAR VISUAL p4/p8),
// shot from the STERN quarter (sail behind her, never between camera and
// Jessica). S1c (hard cut at f=150): pulled back
// (17 m) — the yacht heeling on the huge wave, spray flying. No establishing
// shot. LESSON from QA stills 3 Des: 3-9 m side-on cameras put the 12 m sail
// across the whole frame (hook2 = blank sail) and the storm-wave humps blocked
// the S4 cameras — all yacht cameras are now 12-17 m out (wides) or stern-
// quarter close-ups, and the wave humps sit BEHIND the lane (z -8..-10).
// QA 4 Des: Jessica stood INSIDE the cabin at the mast (x +0.5) so only her
// head showed, and the S1b camera looked AT the mast — the sail swallowed her.
// FIX: Jessica moved to the helm (x -3.0, cast.ts) and EVERY tracking wide +
// close-up moved to the STERN quarter (camera -x of the yacht, looking at the
// helm) — the sail now sits BEHIND her in frame, she is whole and centred.
// QA 4 Des: Jessica stood INSIDE the cabin at the mast (x +0.5) so only her
// head showed, and the S1b camera looked AT the mast — the sail swallowed her.
// FIX: Jessica moved to the helm (x -3.0, cast.ts) and EVERY tracking wide +
// close-up moved to the STERN quarter (camera -x of the yacht, looking at the
// helm) — the sail now sits BEHIND her in frame, she is whole and centred.
// QA 4 Des: Jessica stood INSIDE the cabin at the mast (x +0.5) so only her
// head showed, and the S1b camera looked AT the mast — the sail swallowed her.
// FIX: Jessica moved to the helm (x -3.0, cast.ts) and EVERY tracking wide +
// close-up moved to the STERN quarter (camera -x of the yacht, looking at the
// helm) — the sail now sits BEHIND her in frame, she is whole and centred.
// QA 4 Des: Jessica stood INSIDE the cabin at the mast (x +0.5) so only her
// head showed, and the S1b camera looked AT the mast — the sail swallowed her.
// FIX: Jessica moved to the helm (x -3.0, cast.ts) and EVERY tracking wide +
// close-up moved to the STERN quarter (camera -x of the yacht, looking at the
// helm) — the sail now sits BEHIND her in frame, she is whole and centred.
// Push-in rates 0.0018-0.0025/f = 5.4-7.5%/s (skill C: 6-10%/s for tension).
const S1a = (f: number) => { const d = yachtAt(f); return dolly([d.x - 13, 5, 19], [d.x - 2, 3.0, -2], pushK(f, 0, 0.0025), { fov: 55 }); };
const S1b = (f: number) => { const d = yachtAt(f); return dolly([d.x - 6.0, 2.3, 2.6], [d.x - 3.0, 1.9, 0], pushK(f, 60, 0.0022), { fov: 38 }); };
const S1c = (f: number) => { const d = yachtAt(f); return dolly([d.x - 9, 4.5, 15], [d.x - 2, 3.0, -3], pushK(f, 150, 0.0018), { fov: 55 }); };
// S2 setting: Sydney Harbour wide — Opera House, Harbour Bridge, city, crowd on
// the quay, the pink yacht departing (S2a), then the collision: the giant grey
// cargo ship looming over the tiny pink yacht, mast snapped (S2b glides in at
// CARGO 511f)
const S2a = (f: number) => dolly([-18, 6, 26], [-44, 2, -2], pushK(f, ON, 0.0012), { fov: 52 });
const S2b = (f: number) => dolly([-19, 4.5, 16], [-33, 2, -5], pushK(f, CARGO + 37, 0.0015), { fov: 54 });
// S3 action — the voyage, tracking. S3a: the camera TRACKS the yacht as she sails
// forward, sails full — look-ahead +2 m in the direction of travel (skill C:
// tracking + look-ahead, lag kecil = natural). S3b (hard cut at WAVES 949f):
// closer on the giant wave towering over the yacht, spray flying.
const S3a = (f: number) => { const d = yachtAt(f); return dolly([d.x - 9, 3.5, 12], [d.x - 3, 2, -2], pushK(f, VOYAGE, 0.0012), { fov: 52 }); };
const S3b = (f: number) => { const d = yachtAt(f); return dolly([d.x - 8, 4, 13], [d.x - 3, 2.5, -3], pushK(f, WAVES, 0.0015), { fov: 54 }); };
// S4 snap — the Atlantic storm. S4a: the yacht pitching on giant waves, dark
// clouds, spray. S4b (hard cut at ROLLED 1091f): close on the yacht rolling
// over — upside down, then righting itself, Jessica clinging to the helm.
// Crash zoom ~200 ms at the capsize (6-frame punch) + slight dutch (roll <= 0.04)
// eased in/out with the storm — imbalance, never more (skill C).
// QA 4 Des: the old S4b was a SIDE view (z+13) — the roll is about the X axis,
// so from the side the mast points AT the camera (foreshortened to nothing)
// and the capsize did not read. S4b now looks ALONG the yacht's axis from the
// stern, so the mast's sweep reads in the image plane (and the (-4) hump
// looms at the right of frame).
const S4a = (f: number) => { const d = yachtAt(f); return dolly([d.x - 10, 5, 14], [d.x - 3, 2, -2], pushK(f, ATLANTIC, 0.0012), { fov: 55, roll: 0.04 * stormEnv(f) }); };
const S4b = (f: number) => { const d = yachtAt(f); return dolly([d.x - 13, 3.2, 4], [d.x - 2, 2.0, 0], pushK(f, ROLLED, 0.0015, 0.02, 6), { fov: 56, roll: 0.04 * stormEnv(f) }); };
// S5 deadpan: S5a — the calm after the storm: the yacht upright, Jessica smiling
// at the helm, blue sky again. S5b (hard cut at UNLUCKILY 1374f): Jessica on deck
// at dusk, picking up scattered gear, pained.
const S5a = (f: number) => { const d = yachtAt(f); return dolly([d.x - 9, 3.5, 12], [d.x - 3, 2, 0], pushK(f, LUCKILY, 0.0012), { fov: 52 }); };
const S5b = (f: number) => { const d = yachtAt(f); return dolly([d.x - 6.0, 2.3, 2.6], [d.x - 3.0, 1.8, 0], pushK(f, UNLUCKILY, 0.0015), { fov: 38 }); };
// S6 explanation: S6a (hard cut at SO 1528f) — THE CUTAWAY: the schoolyard, a
// school building + MANY kids walking into school — a whole school year. Slow
// PAN following the marching kids (look sweeps +4 m across the yard, skill C).
// S6b (hard cut at BOAT 1789f): Jessica alone on the calm sea, yacht steady.
// QA 4 Des: the old S6a (low, close, at (6,2.5,32)) put the 14 m school
// building almost entirely OUT of the narrow 9:16 frame (24-31 deg off-axis
// vs a 13.4 deg half-fov) and the kids stood on blue water (the sand yard is
// invisible at a grazing angle). S6a is now HIGHER + FARTHER (16,8,44),
// looking DOWN at the yard so the sand, the SCHOOL sign and the kids read.
const S6a = (f: number) => dolly([16, 8, 44], [15 + 4 * smooth((f - SO) / 200), 1.5, 32], pushK(f, SO, 0.0015), { fov: 46 });
const S6b = (f: number) => { const d = yachtAt(f); return dolly([d.x - 9, 3.5, 12], [d.x - 3, 2, 0], pushK(f, BOAT, 0.0012), { fov: 52 }); };
// S7 consequence — back in Sydney Harbour: the yacht sailing in, the huge crowd
// cheering on the quay (S7a), then Jessica waving, smiling close-up (S7b, hard
// cut at CHEERED 1958f).
// QA 4 Des: the old S7a camera (52,3.2,12) sat INSIDE the east-quay crowd
// (x 44..60, z -8..10) — two crowd members filled the frame and hid the yacht
// and the harbour. S7a is now a proper elevated wide from the south-east.
// QA 4 Des: the old S7a look (44,2,0) put the yacht (x~35.7 at f1900) 19 deg
// off-axis, outside the 9:16 horizontal half-fov (~14.7 deg) — the yacht was
// cut off at the left edge. Camera pulled back + up and the look shifted left
// so the yacht + the near crowd + the Opera House all fit (~22 m frame).
const S7a = (f: number) => dolly([30, 9, 38], [42, 2, 0], pushK(f, MAY, 0.0012), { fov: 50 });
const S7b = (f: number) => { const d = yachtAt(f); return dolly([d.x - 6.0, 2.3, 2.6], [d.x - 3.0, 1.9, 0], pushK(f, CHEERED, 0.0015), { fov: 38 }); };
// S8 callback — golden-hour harbour wide echoing the hook (S8a), then Jessica's
// smiling close-up at REMEMBER 2150f (S8b glides in). S8a is a BOOM/CRANE RISE
// (skill C: reveal) — the camera climbs +2.5 m over the first 90 f while the
// slow push-in continues, opening the wide golden harbour.
const S8a = (f: number) => {
  const s = dolly([30, 6, 26], [44, 1.5, 0], pushK(f, SO2, 0.001), { fov: 52 });
  return { ...s, pos: [s.pos[0], s.pos[1] + 2.5 * smooth((f - SO2) / 90), s.pos[2]] as V3 };
};
const S8b = (f: number) => { const d = yachtAt(f); return dolly([d.x - 6.0, 2.3, 2.6], [d.x - 3.0, 1.9, 0], pushK(f, REMEMBER, 0.0018, 0.004, 30), { fov: 38 }); };

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 60, cut: true, s: S1b }, // hard cut at 2 s: sailing -> her determined face
    { f: 150, cut: true, s: S1c }, // hard cut at 5 s: the yacht rolling on the huge wave
  ],
  2: [
    { f: ON, s: S2a },
    { f: CARGO, dur: 30, s: S2b },
  ],
  3: [
    { f: VOYAGE, s: S3a },
    { f: WAVES, cut: true, s: S3b },
  ],
  4: [
    { f: ATLANTIC, s: S4a },
    { f: ROLLED, cut: true, s: S4b },
  ],
  5: [
    { f: LUCKILY, s: S5a },
    { f: UNLUCKILY, cut: true, s: S5b },
  ],
  6: [
    { f: SO, s: S6a },
    { f: BOAT, cut: true, s: S6b },
  ],
  7: [
    { f: MAY, s: S7a },
    { f: CHEERED, cut: true, s: S7b },
  ],
  8: [
    { f: SO2, s: S8a },
    { f: REMEMBER, dur: 28, s: S8b },
  ],
};

// impact kicks: the cargo ship hit (CARGO 512f) and the first capsize (ROLLED 1106f).
// Flip sign every frame, decay over 7 f.
const KICKS: [number, number][] = [
  [CARGO / FPS, 0.3],
  [ROLLED / FPS, 0.35],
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
