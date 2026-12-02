// Timeline of the Philippe Petit 1974 short — "He Danced on a Wire Between the
// Twin Towers." (Video 33, True Toon Tales).
// Vertical 9:16, 720x1280, 30 fps, 2435 frames (81.14 s voice, words.json:
// ~/cartoon-shorts-10/philippe-petit/voice/words.json, 291 words). Shots timed to the
// voice words; camera grammar from the bridge short: continuous slow push-ins
// (creeping holds), smootherstep glides 18-40 f, big reframes are cuts, impacts
// are 7-frame kicks that flip sign every frame, no hand-held float, no whip-pans.
// Every visual reaction lands 0-3 f before its word.
//
// KUALITAS REFERENSI — VIDEO ES PUTER (Kondo, 2 Des 2026): this video must look as
// good as the reference es puter video: round smooth shapes (sphere tree canopies,
// big round character heads + full round bodies, high-segment cylinders), characters
// BIG in frame (medium/close-up dominant, 60-70% frame height), warm soft light,
// harmonious palette, CLEAN cutaways (here: the WIRE close-up + the roof anchor),
// cameras wide -> medium -> close-up -> cutaway -> high angle -> golden hour.
// No sharp boxes, no facets.
//
// HARUS BANYAK — DIPERKETAT (Kondo, 1 Des 2026): buildings, trees, clouds, cars,
// PEOPLE are MANY in every scene — dense but neat; people are MANY and whole;
// renders must be PERFECT (no broken/half-missing/floating shapes); flow CLEAR
// (every shot reads in 1 s, cause -> effect visible); angles CLEAR, NEAT, SMOOTH
// (subject always clear, camera smooth, holds always creeping).
//
// HARUS NYATA / SAMA PERSIS DENGAN DUNIA NYATA (Kondo, 1 Des 2026): everything
// looks like the real world and EXACTLY like it (shape, colour, size, proportion,
// movement — recognisable in 1 s, nothing "roughly"). The Twin Towers MUST look
// like the real Twin Towers (two identical tall grey towers with vertical window
// strips, the North Tower with its antenna); the wire is a thin steel cable
// strung between them at 411 m; Petit wears BLACK (his real outfit) and carries
// the long balancing pole; the crowd below is MANY New Yorkers staring up.
// Characters MOVE and look good (walk cycle, pointing, matching expressions) and
// FOLLOW THE FLOW; camera angles are good (subject clear, tracking shots follow
// the action, smooth glide, movement looks real). RENDER MUST MATCH (result =
// script + shot plan, nothing missing/changed/appearing on its own) and ANTI-BUG
// (no missing elements, broken shapes, floating / clipping, flicker, black/white/
// frozen frames, out-of-sync sound).
//
// TANPA GLITCH, TANPA BUG, TANPA GETAR (Kondo, 1 Des 2026): the final render must
// have NO glitch, bug, flicker or shake — smooth camera, stable characters, no
// black/white/frozen frames, no blinking/appearing-disappearing elements.
//
// WORLD LAYOUT (metres, y=0 street, front faces +z):
// - Twin Towers at z=-20: North Tower centred (-9,0,-20), South Tower centred
//   (9,0,-20); each 10 m wide x 10 m deep x 40 m tall (representing 411 m).
//   The WIRE is strung between their inner faces (x=-4 to +4) at y=38.
// - The plaza/street at y=0, z=0..45: grey asphalt, sidewalks, MANY New Yorkers
//   looking up, yellow taxis parked at the edges, street trees in planters.
// - More NYC buildings ring the plaza (heights 8-22 m, warm brick/cream/grey,
//   window grids), green horizon hills far away, wide blue sky + many puff clouds.
// - Central Park at (-48,0,30): green lawn, round-canopy trees, a LOW wire (1 m
//   high) strung between two trees for the S7 performance, kids watching.
// Camera lesson from Video 17 (D.B. Cooper v3): a tree trunk 1.3 m from the S1b
// camera swept a 98% dark-red void across the frame. Every camera path here keeps
// >= 5 m from every tree trunk AND >= 2 m from every tower face — wire-shot
// cameras stay inside the gap corridor (x in [-2, 2], z >= -14.8) when z is between
// the towers, and the tracking camera x is clamped to [-2, 2] so it never gets
// closer than 2 m to a tower corner. The balancing pole (a thin 0.04 m cylinder)
// may come within ~1.7 m of a wire close-up camera — it is thin, it is the subject,
// and it cannot fill the frame. Verified by ~/cartoon-shorts-10/philippe-petit/check-clearance.py.
//
// RIG CHECK (every script action: BISA, or "Stage it as" — skill 3d-video-studio):
// - "walked on a wire, 1,350 feet up" -> the hook: CLOSE-UP of Petit ON the wire
//   from frame 0 (black outfit, balancing pole, towers on both sides, sky + city
//   far below), then the crowd below staring up, then the towers wide — BISA
//   (wire = 3D cylinder; Petit = flat 2D card standing on it; pole = 3D cylinder
//   at his hands, tilting slightly; the card always faces the camera).
// - "sneaking inside in disguise — a worker, a journalist, an architect" -> Petit
//   + 2 friends in different disguises WALK FORWARD into the plaza — BISA (outfit
//   variants: worker hard hat / journalist / architect suit; walk cycle + forward
//   travel, no treadmill).
// - "shot an arrow across the gap, trailing a fishing line" -> night roof: a thin
//   LINE grows across the gap ON SCREEN, then friends haul the cable — BISA (the
//   line is a thin 3D cylinder scaling across; the cable is a thicker cylinder
//   pulled by friends; the arrow itself is tiny — the LINE is the visible story).
// - "crossed the wire eight times — walking, kneeling, even lying down" -> Petit
//   TRAVELS along the wire (position animates, never walks in place); kneeling ->
//   staged as SIT mode; lying down -> FALL mode on the wire — BISA.
// - "the police waited patiently... they arrested him" -> police on the roof,
//   Petit steps OFF the wire onto the roof, hands up, police lead him away — BISA
//   (stand + march forward).
// - "balancing a broom flat on your palm" -> THE CUTAWAY (S6): close-up of the
//   wire SAGGING under his feet + the pole dipping side to side — the pole IS the
//   visual of the analogy — BISA (Petit dips 0.12 m at mid-wire, pole tilt animated).
// - "performed for children in Central Park" -> Petit on a LOW wire between two
//   park trees, kids watching, golden light — BISA.
//
// REAL-LIFE CHECK + TABEL KONTINUITAS (every change happens ON SCREEN in the named setup):
// - the wire: strung at dawn in S4 (rigged the night before in S3 — the line grows
//   across the gap, the cable is hauled) -> Petit walks it S1/S4/S6/S8 -> gone in
//   S7 (the park LOW wire instead, a different wire).
// - the pole: in Petit's hands whenever he is on the HIGH wire (S1, S4, S6, S8);
//   NOT in his hands on the ground (S2/S5) or on the low wire (S7 — there he holds
//   a short performance pole... keep it simple: no long pole in S7).
// - Petit: on the wire (S1, S4, S6, S8) -> in disguise on the ground (S2) -> on
//   the roof at night (S3) -> arrested on the roof (S5) -> low wire in the park (S7).
// - the crowd: on the street below looking up (S1b, S4d), in the park (S7).
// - story object vs gag prop: THE WIRE is the STORY OBJECT (it drives every beat:
//   rigged -> walked -> explained -> danced); the towers are the STAGE.
export const FPS = 30;
export const TOTAL = 2435;
export const D0 = 0; // street level (m)
export const NORTH: V3 = [-9, 0, -20]; // North Tower centre (10x10 footprint, 40 m tall)
export const SOUTH: V3 = [9, 0, -20]; // South Tower centre (10x10 footprint, 40 m tall)
export const TOWER_H = 40;
export const WIRE_Y = 38; // the high wire height (inner faces x=-4..+4, z=-20)
export const WIRE_X0 = -4;
export const WIRE_X1 = 4;
export const PARK: V3 = [-48, 0, 30]; // Central Park centre (low wire between two trees)
export const LOW_WIRE_Y = 1.0; // the park performance wire height
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- story beats (frames at 30 fps, from words.json) ----------------
export const WIRE = 86;         // "wire" 2.86 s — hook punch word (Petit already on the wire)
export const FEET1350 = 94;      // "1" 3.14 s — "1,350 feet"
export const UP = 145;           // "up." 4.82 s
export const BECAUSE = 310;      // "because" 10.34 s — the motive lands before 10.5 s
export const EARTH = 359;        // "Earth." 11.96 s — end of the hook
export const ON = 383;           // "On" 12.78 s — start of the setting
export const AUGUST = 401;       // "August" 13.36 s
export const READY = 516;        // "ready." 17.2 s
export const DISGUISE = 589;     // "disguise" 19.62 s (whisper heard "skies")
export const ROOFTOP = 694;      // "rooftop." 23.14 s — end of the setting
export const THENIGHT = 723;     // "The" 24.1 s — start of the action (night)
export const ARROW = 815;        // "arrow" 27.16 s — the line shoots across the gap
export const LINE = 884;         // "line." 29.48 s
export const ROPE = 932;         // "rope." 31.06 s
export const CABLE = 970;        // "cable" 32.34 s
export const POUNDS = 1008;      // "pounds." 33.6 s
export const DAWN = 1042;        // "dawn" 34.74 s — the wire is strung, light turns day
export const POLE = 1113;        // "pole." 37.1 s — end of the action
export const AT = 1136;          // "At" 37.88 s — start of the snap (dawn)
export const STEPPED = 1169;     // "stepped" 38.96 s — he steps out over the void
export const VOID = 1190;        // "void." 39.66 s
export const MINS45 = 1225;      // "45" 40.84 s
export const EIGHT = 1272;       // "eight" 42.4 s
export const WALKING = 1303;     // "walking," 43.44 s
export const KNEELING = 1322;    // "kneeling," 44.06 s — Petit kneels on the wire (SIT mode)
export const LYING = 1341;       // "lying" 44.7 s — Petit lies down on the wire (FALL mode)
export const HUNDRED = 1381;     // "hundred" 46.02 s
export const GATHERED = 1412;    // "gathered" 47.06 s
export const STARING = 1438;     // "staring" 47.94 s — end of the snap
export const LUCKILY = 1469;     // "Luckily," 48.98 s — start of the deadpan
export const POLICE = 1487;      // "police" 49.58 s
export const DOWN = 1535;        // "down." 51.18 s
export const UNLUCKILY = 1564;   // "Unluckily," 52.14 s — Petit steps off, hands up
export const ARRESTED = 1628;    // "arrested" 54.26 s
export const SPOT = 1651;        // "spot." 55.02 s — end of the deadpan
export const SO = 1671;          // "So" 55.7 s — start of the explanation
export const BALANCE = 1745;     // "balance." 58.16 s
export const POLE2 = 1776;       // "pole" 59.2 s
export const LOWERS = 1781;      // "lowers" 59.38 s
export const GRAVITY = 1807;     // "gravity," 60.22 s
export const BROOM = 1849;       // "broom" 61.62 s
export const PALM = 1868;        // "palm" 62.28 s
export const SAGS = 1925;        // "sags" 64.18 s — the wire sags under his feet ON SCREEN
export const FEET = 1946;        // "feet," 64.88 s
export const CORRECTION = 1993;  // "correction," 66.44 s
export const CONSTANT = 2046;    // "constant." 68.2 s — end of the explanation
export const CHARGED = 2075;     // "Charged" 69.18 s — start of the consequence
export const CENTRAL = 2164;     // "Central" 72.14 s
export const PARKW = 2171;       // "Park." 72.38 s
export const HAPPILY = 2192;     // "He" 73.08 s — "He happily agreed"
export const FAMOUS = 2255;      // "famous." 75.18 s — end of the consequence
export const HE2 = 2280;         // "He" 76.0 s — start of the callback
export const FAME = 2299;        // "fame." 76.64 s
export const BECAUSE2 = 2327;    // "because" 77.58 s
export const DANCE = 2387;       // "dance" 79.58 s — callback punch word
export const SKY = 2408;         // "sky." 80.28 s — the last word

// ---------------- beat boundaries (frames) ----------------
// Hook 0-383 | Setting 383-723 | Action-night 723-1042 | Snap-dawn 1042-1469 |
// Deadpan 1469-1671 | Explanation 1671-2075 | Consequence 2075-2280 | Callback 2280-2435
// END CARD: f2285-2435 (the last 5 s, Subscribe + Like + Share over the callback)

/** the end card fades in over the last 5 s (f2285-2435), no new voice */
export const ENDCARD_AT = 2285;

// ---------------- animated world state (0..1, no pop-in anywhere) ----------------
/** the fishing line grows across the gap at "arrow" (815f): 0 -> 1 over 60 f */
export const lineU = (f: number) => smooth((f - ARROW) / 60);
/** the cable is hauled across after the line: 0 -> 1 over 80 f from "line" (884f) */
export const cableU = (f: number) => smooth((f - LINE) / 80);
/** the high wire appears at dawn (1042f), fading in over 20 f (rigged overnight) */
export const wireU = (f: number) => smooth((f - DAWN) / 20);
/** the pole tilt: slow balance wobble, plus a visible dip at "sags" (1925f) */
export const poleTilt = (f: number) => 0.05 * Math.sin(f * 0.05) + (f >= SAGS && f < SAGS + 90 ? 0.09 * Math.sin((f - SAGS) * 0.12) : 0);

/** Petit's position on the HIGH wire. He steps off the South Tower (x=+3.8) at
 *  "stepped" (1169f) and crosses back and forth; he is mid-wire in the hook (S1)
 *  and in the explanation/callback (S6/S8). He dips 0.12 m at mid-wire (the sag).
 *  Returns { x, y, moving } — moving = he is travelling (march), else standing. */
export const petitWire = (f: number): { x: number; y: number; moving: boolean } => {
  const tri01 = (v: number) => 1 - Math.abs(1 - 2 * (v - Math.floor(v)));
  if (f < DAWN) return { x: 0, y: WIRE_Y, moving: false }; // hook: mid-wire (the wire is already there in the hook shot)
  if (f < STEPPED) { // S4a: at the South Tower edge, taking up the pole, then steps out
    const u = smooth((f - DAWN) / (STEPPED - DAWN));
    return { x: 3.8 - 0.8 * u, y: WIRE_Y, moving: u > 0.05 && u < 0.95 };
  }
  if (f < LUCKILY) { // S4b: crossings — 2 full crossings over the snap
    const u = tri01((f - STEPPED) / 150);
    const x = 3.2 - 6.4 * u;
    const sag = 0.12 * (1 - (x / 3.2) ** 2);
    return { x, y: WIRE_Y - sag, moving: true };
  }
  if (f < UNLUCKILY) return { x: 3.2, y: WIRE_Y, moving: false }; // waiting at the tower edge
  if (f < ARRESTED) { // steps OFF the wire onto the South Tower roof
    const u = smooth((f - UNLUCKILY) / (ARRESTED - UNLUCKILY));
    return { x: 3.8 + 2.2 * u, y: WIRE_Y + 2 * u, moving: u > 0.05 && u < 0.95 };
  }
  if (f < 2075) { // S6 explanation: BACK on the wire (an illustrative flashback —
    // the balance is explained while he walks) — a slow crossing, mid-wire
    const u = tri01((f - 1671) / 200);
    const x = 2.5 - 5 * u;
    const sag = 0.12 * (1 - (x / 3.2) ** 2);
    return { x, y: WIRE_Y - sag, moving: true };
  }
  if (f < 2280) return { x: 6, y: 40, moving: false }; // S7 park: not on the high wire
  return { x: 0, y: WIRE_Y, moving: false }; // S8 callback: mid-wire at sunset, still
};
/** Petit's pose on the wire: "march" while travelling, "sit" = kneeling (1322f),
 *  "fall" = lying down (1341f), "stand" otherwise. */
export const petitPose = (f: number): "stand" | "march" | "sit" | "fall" => {
  if (f >= LYING && f < LYING + 40) return "fall";
  if (f >= KNEELING && f < LYING) return "sit";
  const w = petitWire(f);
  return w.moving ? "march" : "stand";
};
/** the end card overlay: 0 before f2285, ramps in over 15 f */
export const endcardU = (f: number) => smooth((f - ENDCARD_AT) / 15);

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night";
export type Crowd = "hook" | "setting" | "action" | "snap" | "deadpan" | "explain" | "consequence" | "callback";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 383, light: "day", crowd: "hook", tau: (t) => t },        // hook: STOP SCROLL — Petit ON the wire, crowd below, towers wide
  { id: 2, a: 383, b: 723, light: "day", crowd: "setting", tau: (t) => t },   // setting: the towers wide, Petit in disguise walks into the plaza
  { id: 3, a: 723, b: 1042, light: "night", crowd: "action", tau: (t) => t }, // action: night roof — the line shoots across, the cable is hauled
  { id: 4, a: 1042, b: 1469, light: "day", crowd: "snap", tau: (t) => t },     // snap: dawn — Petit steps out, crosses, kneels, lies down, crowd stares
  { id: 5, a: 1469, b: 1671, light: "day", crowd: "deadpan", tau: (t) => t },  // deadpan: police wait — unluckily, they arrest him
  { id: 6, a: 1671, b: 2075, light: "day", crowd: "explain", tau: (t) => t },  // explanation: THE CUTAWAY — the wire sags, the pole dips
  { id: 7, a: 2075, b: 2280, light: "day", crowd: "consequence", tau: (t) => t }, // consequence: Central Park — the low wire, kids watching
  { id: 8, a: 2280, b: TOTAL, light: "golden", crowd: "callback", tau: (t) => t }, // callback: echo of the hook in golden light + END CARD
];
/** crossfades (frames) at place/time changes; longer (18 f) at the callback echo */
export const XFADE: Record<number, number> = { 2: 8, 3: 8, 4: 8, 5: 8, 6: 8, 7: 8, 8: 18 };
export const FLASH_AT = 383;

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
// S1 hook — STOP SCROLL. Petit is ALREADY on the wire from frame 0 (dawn).
// S1a: tight close-up on Petit mid-wire, pole in hand, towers on both sides.
// S1b (hard cut at f=60): the crowd below, shocked faces staring up.
// S1c (hard cut at f=150): the wide — both towers + the tiny man on the wire + the street below.
const S1a = (f: number) => dolly([1.4, 39.2, -15.2], [0, 38.9, -20], pushK(f, 0, 0.0008), { fov: 46 });
const S1b = (f: number) => dolly([1.5, 2.0, 8.5], [0, 1.3, 4], pushK(f, 60, 0.0012), { fov: 44 });
const S1c = (f: number) => dolly([0, 6, 38], [0, 20, -20], pushK(f, 150, 0.001), { fov: 52 });
// S2 setting: the towers wide in the morning light, Petit in disguise WALKS FORWARD
// into the plaza with two friends; then Petit looks up at the towers, pointing.
const S2a = (f: number) => dolly([-12, 3, 30], [-2, 4, 0], pushK(f, 383, 0.0012), { fov: 52 });
const S2b = (f: number) => dolly([0.5, 2.0, 10], [0, 1.3, 4], pushK(f, 589, 0.0015), { fov: 44 });
// S3 action (night): the South Tower roof — friends haul the cable — then the
// GAP itself: the thin line grows across it (S3b, hard cut at f=870).
const S3a = (f: number) => dolly([0, 41.6, -13], [6, 40.4, -20], pushK(f, 723, 0.0012), { fov: 46 });
const S3b = (f: number) => dolly([8, 44, -4], [0, 38.5, -20], pushK(f, 870, 0.0012), { fov: 46 });
// S4 snap (dawn): Petit takes up the pole and steps out over the void, then crosses
// back and forth, kneels, lies down — the tracking camera follows him along the wire —
// then the crowd below, staring up.
const trackX = (w: { x: number }) => Math.max(-1.5, Math.min(1.5, w.x * 0.55 + 1.0)); // keep the tracking camera in the gap corridor, >= 2 m from every tower corner
const S4a = (f: number) => { const w = petitWire(f); return dolly([trackX(w), 40.0, -11], [w.x, 38.8, -20], pushK(f, 1042, 0.0012), { fov: 46 }); };
const S4b = (f: number) => { const w = petitWire(f); return dolly([trackX(w), 40.0, -11], [w.x, 38.8, -20], pushK(f, 1169, 0.0012), { fov: 46 }); };
const S4c = (f: number) => { const w = petitWire(f); return dolly([trackX(w) - 3, 39.8, -11], [w.x, 38.4, -20], pushK(f, 1303, 0.0015), { fov: 44 }); };
const S4d = (f: number) => dolly([0, 2.5, 11], [0, 1.3, 4], pushK(f, 1380, 0.001), { fov: 50 });
// S5 deadpan: police wait on the roof — then Petit steps off the wire, hands up,
// and the police lead him away.
const S5a = (f: number) => dolly([1, 43, -10], [6.5, 40.5, -19.5], pushK(f, 1469, 0.0015), { fov: 46 });
const S5b = (f: number) => dolly([2, 44.5, -11], [5.5, 40, -19.5], pushK(f, 1564, 0.0015), { fov: 46 });
// S6 explanation — THE CUTAWAY: the wire close-up (feet on the sagging wire, the
// pole dipping) — then the medium shot of Petit mid-wire, the pole tilting.
// BOTH cameras TRACK Petit along the wire (a fixed camera at x=0 loses him as he
// walks — the f1750/f1950 stills showed an empty wire).
const S6a = (f: number) => { const w = petitWire(f); return dolly([trackX(w), 38.8, -14], [w.x, 38.3, -20], pushK(f, 1671, 0.0012), { fov: 44 }); };
const S6b = (f: number) => { const w = petitWire(f); return dolly([trackX(w) + 0.5, 39.5, -11], [w.x, 38.8, -20], pushK(f, 1868, 0.001), { fov: 46 }); };
// S7 consequence: Central Park — Petit on the LOW wire between two trees, kids
// watching — then the close-up: kids laughing, Petit bowing.
const S7a = (f: number) => dolly([-42, 2.2, 38], [-48, 1.3, 30], pushK(f, 2075, 0.0012), { fov: 46 });
const S7b = (f: number) => dolly([-45, 1.8, 35.5], [-48, 1.4, 30], pushK(f, 2192, 0.0015), { fov: 44 });
// S8 callback — echo of the hook in golden light: the towers + the wire + Petit —
// then the close-up on Petit at sunset as the last words land, END CARD.
// The close-up TRACKS Petit (a fixed camera at x=0 loses him as he walks).
const S8a = (f: number) => dolly([0, 8, 42], [0, 22, -20], pushK(f, 2280, 0.0012), { fov: 52 });
const S8b = (f: number) => { const w = petitWire(f); return dolly([trackX(w), 39.4, -11], [w.x, 38.9, -20], pushK(f, 2387, 0.0018, 0.004, 30), { fov: 44 }); };

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 60, cut: true, s: S1b }, // hard cut at 2 s: Petit on the wire -> crowd below staring up
    { f: 150, cut: true, s: S1c }, // hard cut at 5 s: crowd -> the towers wide
  ],
  2: [
    { f: 383, s: S2a },
    { f: 589, dur: 30, s: S2b },
  ],
  3: [
    { f: 723, s: S3a },
    { f: 870, cut: true, s: S3b }, // hard cut at 29 s: the roof crew -> the gap, the line growing across
  ],
  4: [
    { f: 1042, s: S4a },
    { f: 1169, dur: 24, s: S4b }, // he steps out over the void
    { f: 1303, cut: true, s: S4c }, // hard cut: kneeling / lying down close-up
    { f: 1380, cut: true, s: S4d }, // hard cut: the crowd below staring up
  ],
  5: [
    { f: 1469, s: S5a },
    { f: 1564, cut: true, s: S5b }, // hard cut: Petit steps off, hands up
  ],
  6: [
    { f: 1671, s: S6a },
    { f: 1868, dur: 30, s: S6b },
  ],
  7: [
    { f: 2075, s: S7a },
    { f: 2192, dur: 28, s: S7b },
  ],
  8: [
    { f: 2280, s: S8a },
    { f: 2387, dur: 28, s: S8b },
  ],
};

// impact kicks: the hook punch on "wire" (86f), the step out on "stepped"
// (1169f), the callback punch on "dance" (2387f). Flip sign every frame, decay over 7 f.
const KICKS: [number, number][] = [
  [WIRE / FPS, 0.4],
  [STEPPED / FPS, 0.5],
  [DANCE / FPS, 0.4],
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
