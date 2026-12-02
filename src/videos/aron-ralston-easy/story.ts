// Timeline of the Aron Ralston short — "He Cut Off His Own Arm to Live.
// Then He Walked Out." (Video 40, True Toon Tales).
// Vertical 9:16, 720x1280, 30 fps, 2501 frames (83.35 s voice, words.json:
// ~/cartoon-shorts-10/aron-ralston/voice/words.json, 281 words, Casper EN speed 150).
// Shots timed to the voice words; camera grammar from the bridge short: continuous
// slow push-ins (creeping holds), smootherstep glides 24-32 f, big reframes are cuts,
// impacts are 7-frame kicks that flip sign every frame, no hand-held float, no
// whip-pans. Every visual reaction lands 0-3 frames before its word.
//
// KUALITAS REFERENSI — VIDEO ES PUTER (Kondo, 2 Des 2026): round smooth shapes
// (round boulders, big round character heads + full round bodies), characters
// BIG in frame (medium/close-up dominant, 60-70% frame height), warm soft light,
// harmonious palette, cameras wide -> medium -> close-up -> cutaway -> high angle ->
// golden hour. No sharp boxes, no facets.
//
// WORLD LAYOUT (metres, y=0 ground, front faces +z):
// - Bluejohn Canyon slot runs along z: floor x -3.5..3.5, sandstone walls at
//   x ~ +/-4.5, 12-16 m tall, from z=-70 (deep canyon) to z=+30 (the mouth).
// - The pinch point at (0,0,-6): the 800-pound chockstone boulder (r 0.95 m)
//   wedged in the slot on Aron's right (west side), pinning his right arm
//   (hidden behind it) against the canyon wall.
// - The desert opens beyond the mouth (z 30..130): sand, round rocks, desert
//   shrubs, flat-topped mesas ringing the horizon at radius ~120.
// - The rappel cliff at the mouth: Aron descends a rope at (5.5, y, 30).
// - The explanation diorama at (-16,0,48): a slot-canyon cross-section model —
//   two wall slabs, a mini boulder wedged in the gap, an arrow "nowhere to go".
// - The rescue: Aron waves at (0,0,45); the helicopter flies in from the sky.
// - The callback: Aron climbs a rocky slope at (0,0,66) in golden hour.
// Camera safety (Video 17 lesson): every free-standing shrub/rock stands >= 5 m
// from every camera path — enforced at build time in world.ts (camClear) and
// verified by ~/workspace/cartoon-shorts-10/aron-ralston/check-clearance.py.
// The canyon walls and the boulder are the set (cameras look ALONG the slot,
// never through a wall); close-ups on the boulder are the subject, not an
// obstruction, so the checker only tests free-standing shrubs/rocks/mesas.
//
// RIG CHECK (every script action: BISA, or "Stage it as" — skill 3d-video-studio):
// - "boulder fell, pinned his arm" -> a 3D round boulder drops from above the
//   slot (f 0-44) + impact kick + dust; Aron's right arm stays hidden BEHIND
//   the boulder (never drawn in detail) — BISA (world prop + lean).
// - "he pushed and pulled" -> Aron leans on the boulder (side push pose), the
//   boulder does not move — BISA.
// - "chipped at the rock with his knife" -> close-up: Aron holds the small
//   knife prop (toon ["knife", n]) + rock chips at the wall — STAGE IT AS
//   close-up prop (no finger detail).
// - "water ran out / drank his own urine" -> NOT shown vulgarly: Aron shakes
//   the empty bottle, stares at it — STAGE IT AS the empty bottle.
// - "carved his name into the wall" -> close-up of the wall + scratched
//   carving lines + Aron's arm raised to the wall — BISA.
// - "filmed a goodbye" -> camcorder world prop in Aron's hand — BISA (prop
//   bigger than the hand).
// - "twisted his arm until the bones snapped / cut his arm free" -> NOT drawn:
//   close-up of Aron's strained face + the dull knife + the boulder, then a
//   WHITE FLASH + cut to the result (Aron walks out, right forearm in a white
//   bandage) — STAGE IT AS flash + dissolve (rig cannot do gore/fingers).
// - "rappel down a 65-foot cliff with one hand" -> Aron on the rope, sliding
//   DOWN the cliff face (translate down + lean) — BISA.
// - "hike seven miles through the desert" -> walk cycle + forward translate
//   on the desert trail — BISA (walkAt, no treadmill).
// - "a helicopter found him" -> 3D helicopter + spinning rotor + Aron waving
//   (wave=1) — BISA.
// - "end card" -> last 5 s: Subscribe + Like + Share buttons (visual only).
//
// TABEL KONTINUITAS (every change happens ON SCREEN in the named setup):
// - boulder: hanging above the slot (S1a, f 0-44) -> falls, pins Aron's arm
//   (S1, f 44) -> stays wedged, arm pinned (S2-S4) -> still there, arm free
//   (S5+, Aron walks away).
// - water bottle: full on the rock (S3) -> shaken empty (S3c) -> gone (S5+).
// - Aron's right arm: pinned behind the boulder (S1-S4) -> bandaged white,
//   forearm gone (S5+ — white bandage wrap, no gore).
// - sky: blue desert day (S1-S4, S6-S7) -> golden dawn (S5 snap) -> golden
//   hour callback (S8).
// - camcorder: in Aron's hand while filming (S4b) -> gone after that.
export const FPS = 30;
export const TOTAL = 2501;
export const D0 = 0; // ground (m)
export const PINCH: V3 = [0, 0, -6]; // where Aron is pinned
export const BOULDER: V3 = [-1.0, 0.95, -6]; // the 800-pound chockstone — on Aron's
// RIGHT side (screen-left: he faces the camera, so his right is the viewer's
// left). Its right edge (x -0.05) overlaps his right arm (x -0.28) at arm height,
// so the arm disappears BEHIND it — the pin reads. His face stays clear because
// the sphere narrows toward the top: at face height the boulder only reaches
// x -0.58. (Fix 3 Des 2026: at +0.95/+1.35 it pinned his LEFT arm and hid half
// his face.) The boulder stays cropped at the left frame edge in the hook
// close-up on purpose: it is 1.9 m wide, fitting it whole would shrink Aron
// below the es-puter 60-70% standard; a cropped giant reads as MASSIVE.
export const MOUTH: V3 = [0, 0, 30]; // canyon mouth
export const RAPPEL: V3 = [5.5, 0, 30]; // rappel cliff at the mouth
export const DIORAMA: V3 = [-16, 0, 48]; // explanation cutaway model
export const RESCUE: V3 = [0, 0, 45]; // where Aron waves at the helicopter
export const CLIMB: V3 = [0, 0, 66]; // callback mountain slope
export const ARON_PINNED: V3 = [0, 0, -6];
export const ARON_SIT: V3 = [-1.8, 0, -6]; // Aron sits, leaning on the west wall
export const ARON_CARVE: V3 = [-2.2, 0, -7.5]; // Aron at the carving on the west wall
export const ENDCARD_START = TOTAL - 150; // last 5 s: Subscribe + Like + Share (visual only)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- story beats (frames at 30 fps, from words.json) ----------------
export const HE = 0;           // "He" 0.00 s — hook punch word
export const BOULDER_W = 44;   // "boulder," 1.46 s — the boulder drops
export const SLAMMED2 = 74;    // "slammed" 2.48 s
export const PINNING = 100;    // "pinning" 3.32 s
export const ARM = 109;        // "arm." 3.64 s — end of the hook line
export const ARON = 136;       // "Aaron" 4.54 s — start of the setting
export const CLIMBER = 185;    // "climber," 6.18 s
export const BLUEJOHN = 221;   // "Blue" 7.36 s
export const UTAH = 245;       // "Utah," 8.18 s
export const APRIL = 269;      // "April" 8.96 s
export const Y2003 = 287;      // "2003." 9.58 s
export const TOLD = 335;       // "told" 11.50 s
export const NOBODY = 397;     // "nobody" 13.24 s
export const ARON2 = 427;      // "Aaron." 14.22 s
export const AN800 = 452;      // "An" 15.08 s — start of the action
export const BOULDER2 = 477;   // "boulder" 15.90 s
export const CRUSHED = 511;    // "crushed" 17.04 s
export const PUSHED = 569;     // "pushed" 18.98 s
export const PULLED = 587;     // "pulled." 19.56 s
export const CHIPPED = 613;    // "chipped" 20.42 s
export const KNIFE = 637;      // "knife." 21.24 s
export const NOTHING = 662;    // "Nothing" 22.08 s
export const BOTTLE = 700;     // "bottle" 23.32 s
export const BURRITOS = 732;   // "burritos." 24.52 s
export const HELP = 782;       // "help." 26.06 s
export const DAY1 = 800;       // "Day" 26.66 s — start of the escalation
export const DAY2 = 831;       // "Day" 27.70 s
export const DAY3 = 863;       // "Day" 28.76 s
export const WATER = 893;      // "water" 29.76 s
export const FOOD = 932;       // "food" 31.06 s
export const DAY5 = 979;       // "day" 32.64 s
export const DRANK = 997;      // "drank" 33.22 s
export const CARVED = 1038;    // "carved" 34.60 s
export const FILMED = 1082;    // "filmed" 36.06 s
export const EXPECT = 1118;    // "expect" 37.66 s
export const MORNING = 1147;   // "mourning." 38.22 s
export const THEN = 1172;      // "Then," 39.08 s — start of the snap
export const DAWN = 1190;      // "dawn" 39.68 s
export const DAY6 = 1205;      // "6," 40.18 s
export const IDEA = 1236;      // "idea." 41.20 s
export const BREAK = 1314;     // "break" 43.80 s
export const TWISTED = 1345;   // "twisted" 44.82 s
export const SNAPPED = 1377;   // "snapped." 45.90 s — WHITE FLASH here
export const CUT = 1465;       // "cut" 48.84 s
export const FREE = 1486;      // "free." 49.28 s — dissolve to Aron walking out
export const HOUR = 1517;      // "hour." 50.58 s
export const LUCKILY = 1542;   // "Luckily," 51.40 s — start of the deadpan
export const FREE2 = 1570;     // "free." 52.34 s
export const UNLUCKILY = 1600; // "Unluckily," 53.32 s
export const CLIMB_W = 1633;   // "climb" 54.42 s
export const RAPPEL_W = 1670;  // "rappel" 55.66 s
export const SIXTYFIVE = 1684; // "65" 56.12 s
export const HIKE = 1738;      // "hike" 57.92 s
export const SEVENM = 1741;    // "seven" 58.04 s
export const DESERT = 1768;    // "desert." 58.92 s
export const HERE = 1790;      // "Here" 59.66 s — start of the explanation
export const SLOT = 1815;      // "slot" 60.50 s
export const CRACKS = 1855;    // "cracks" 61.82 s
export const SHOULDERS = 1897; // "shoulders." 63.22 s
export const ROCK = 1928;      // "rock" 64.26 s
export const NOWHERE = 1953;   // "nowhere" 65.10 s
export const DOOR = 1990;      // "door" 66.34 s
export const OUTSIDE = 2018;   // "outside." 67.26 s
export const SIX = 2049;       // "Six" 68.30 s — start of the consequence
export const HELICOPTER = 2081;// "helicopter" 69.38 s
export const FOUND = 2087;     // "found" 69.58 s
export const LOST = 2120;      // "lost" 70.86 s
export const KEPT = 2199;      // "kept" 73.32 s
export const TODAY = 2234;     // "today." 74.66 s
export const CUT2 = 2265;      // "cut" 75.50 s — start of the callback
export const FILM = 2339;      // "film" 77.98 s
export const H127 = 2385;      // "127" 79.50 s
export const NEVER = 2457;     // "never" 81.90 s
export const UP = 2486;        // "up." 82.62 s — the last word

// ---------------- beat boundaries (frames) ----------------
// Hook 0-136 | Setting 136-452 | Action 452-800 | Escalation 800-1172 |
// Snap 1172-1542 | Deadpan 1542-1790 | Explanation 1790-2049 |
// Consequence+Callback 2049-2501

// ---------------- animated world state (0..1, no pop-in anywhere) ----------------
/** white flash at the snap (the bones snap) and at the dissolve to freedom */
export const FLASHES = [SNAPPED, FREE];
/** white flash opacity for frame f (4-frame decay after each flash start) */
export const flashAt = (f: number): number => {
  let a = 0;
  for (const s of FLASHES) {
    const n = f - s;
    // CAPPED at 0.8: a full-white frame reads as a glitch — the scene must
    // stay visible through the flash.
    if (n >= 0 && n < 4) a = Math.max(a, [0.8, 0.6, 0.35, 0.15][n]);
  }
  return a;
};
/** the boulder drops from above the slot (f 0-44, eased) and wedges at the
 *  pinch point; after the impact it never moves again. */
export const boulderAt = (f: number): { y: number; alpha: number } => {
  if (f < BOULDER_W) {
    const u = smooth(f / BOULDER_W);
    return { y: 8.5 - 7.55 * u, alpha: 1 };
  }
  return { y: 0.95, alpha: 1 };
};
/** dust kicked up by the impact: rises and fades over f 44-140, no pop */
export const dustU = (f: number) => (f < BOULDER_W ? 0 : (1 - smooth((f - BOULDER_W) / 96)) * smooth((f - BOULDER_W) / 6));
/** Aron walks FORWARD along the canyon floor in S2 (136-452): from deep in
 *  the slot toward the mouth. k=0 is Aron; k=1,2 are the two hikers behind
 *  him in the wide (they turn back at the mouth — he walks on alone). */
export const aronWalkAt = (f: number, k: number): { x: number; z: number; moving: boolean } => {
  const u = smooth((f - (136 + k * 14)) / 300);
  return { x: -k * 1.2, z: -20 - k * 2 + 24 * u, moving: u < 0.995 };
};
/** after the flash, Aron walks OUT of the canyon (1486-1542): from the pinch
 *  point toward the mouth, bandaged arm at his side */
export const aronOutAt = (f: number): { x: number; z: number; moving: boolean } => {
  const u = smooth((f - FREE) / 56);
  return { x: 0, z: -6 + 14 * u, moving: u < 0.995 };
};
/** Aron rappels DOWN the cliff at the mouth (1542-1670): from the rim (y 12)
 *  to the desert floor (y 1), sliding down the rope, never a pop */
export const rappelAt = (f: number): { y: number; moving: boolean } => {
  const u = smooth((f - LUCKILY) / 128);
  return { y: 12 - 11 * u, moving: u < 0.995 };
};
/** Aron hikes FORWARD on the desert trail (1670-1790): z 40 -> 68 */
export const aronHikeAt = (f: number): { x: number; z: number; moving: boolean } => {
  const u = smooth((f - RAPPEL_W) / 120);
  return { x: 0, z: 40 + 28 * u, moving: u < 0.995 };
};
/** the rescue helicopter: far in the sky during the explanation (from 1928),
 *  then it flies in and hovers over Aron (2049-2234), rotor always spinning */
export const heliAt = (f: number): { pos: V3; alpha: number } => {
  if (f < ROCK) return { pos: [-16, 28, 25], alpha: 0 };
  if (f < SIX) {
    const u = smooth((f - ROCK) / (SIX - ROCK));
    return { pos: [-16 + 22 * u, 28 - 6 * u, 25 + 10 * u], alpha: smooth((f - ROCK) / 24) };
  }
  const u = smooth((f - SIX) / 150);
  return { pos: [6 - 1 * u, 22 - 8 * u, 35 + 7 * u], alpha: 1 };
};

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night" | "silver";
export type Crowd = "hook" | "setting" | "action" | "escalation" | "snap" | "deadpan" | "explain" | "callback";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 136, light: "day", crowd: "hook", tau: (t) => t },        // hook: STOP SCROLL — the boulder + Aron's shocked face
  { id: 2, a: 136, b: 452, light: "day", crowd: "setting", tau: (t) => t },   // setting: Aron walks the slot, then the wide canyon
  { id: 3, a: 452, b: 800, light: "day", crowd: "action", tau: (t) => t },    // action: push/pull, the knife, the empty bottle
  { id: 4, a: 800, b: 1172, light: "day", crowd: "escalation", tau: (t) => t },// escalation: the days pass, the carving, the camcorder
  { id: 5, a: 1172, b: 1542, light: "golden", crowd: "snap", tau: (t) => t },  // snap: golden dawn, the flash, Aron walks out free
  { id: 6, a: 1542, b: 1790, light: "day", crowd: "deadpan", tau: (t) => t },  // deadpan: rappel down the cliff, the desert hike
  { id: 7, a: 1790, b: 2049, light: "day", crowd: "explain", tau: (t) => t },  // explanation: the slot cutaway diorama
  { id: 8, a: 2049, b: TOTAL, light: "golden", crowd: "callback", tau: (t) => t }, // consequence+callback: the helicopter, the climb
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
// S1 hook — STOP SCROLL. S1a: the boulder drops from above the slot onto Aron's
// arm, dust explodes, Aron recoils. S1b (hard cut at f=60): Aron's shocked face
// looking at the camera, BIG (~63% frame height), the boulder wedged at his side.
const S1a = (f: number) => dolly([0.5, 2.2, 2.5], [-0.2, 1.5, -6], pushK(f, 0, 0.0008), { fov: 46 });
const S1b = (f: number) => dolly([0.5, 1.8, -1.2], [-0.4, 1.9, -6], pushK(f, 60, 0.0015), { fov: 44 });
// S2 setting: Aron walks FORWARD along the canyon floor (camera TRACKING from
// his left, profile, big, sandstone walls towering both sides), then the wide
// canyon — the slot stretching away under a strip of blue sky.
const S2a = (f: number) => { const p = aronWalkAt(f, 0); return dolly([p.x - 2.2, 2.0, p.z + 3.5], [p.x, 1.2, p.z], pushK(f, 136, 0.0012), { fov: 46 }); };
const S2b = (f: number) => dolly([0, 3, 18], [0, 4, -30], pushK(f, 300, 0.001), { fov: 50 });
// S3 action — three cuts. S3a: Aron leans on the boulder, pushing with all his
// weight; it does not move. S3b: close-up — the little knife chipping the rock.
// S3c: Aron shakes the empty water bottle, staring at it.
const S3a = (f: number) => dolly([-2.8, 1.8, -1.5], [-0.2, 1.2, -6], pushK(f, 452, 0.0012), { fov: 46 });
const S3b = (f: number) => dolly([0.3, 1.6, -1.0], [-0.2, 1.1, -6], pushK(f, 613, 0.0015), { fov: 44 });
const S3c = (f: number) => dolly([-1.5, 1.7, -0.8], [0, 1.0, -6], pushK(f, 700, 0.0015), { fov: 46 });
// S4 escalation — two cuts. S4a: Aron sits slumped, leaning on the west wall,
// the light hard and high. S4b: the carving on the wall + the camcorder in his hand.
const S4a = (f: number) => dolly([1.5, 1.6, -1.0], [-1.5, 1.0, -6], pushK(f, 800, 0.0012), { fov: 46 });
const S4b = (f: number) => dolly([-0.5, 1.7, -2.5], [-2.8, 1.6, -7.5], pushK(f, 1038, 0.0015), { fov: 44 });
// S5 snap — golden dawn. S5a: close-up — Aron's strained face, the dull knife,
// the boulder; the WHITE FLASH at "snapped." S5b (cut at f=1486, masked by the
// second flash): Aron walks OUT of the canyon, right forearm in a white bandage.
const S5a = (f: number) => dolly([0.0, 1.8, -0.2], [0.2, 1.6, -6], pushK(f, 1172, 0.0015, 0.004, 30), { fov: 44 });
const S5b = (f: number) => { const p = aronOutAt(f); return dolly([p.x + 3.0, 2.2, p.z + 2.5], [p.x, 1.2, p.z], pushK(f, 1486, 0.0012), { fov: 46 }); };
// SIDE view from the east wall (fix 3 Des 2026): the old behind-side camera put the
// boulder right above Aron's head like a floating balloon (still f1500 v2) and the
// low dawn sun beside it; from the side both are out of frame and Aron is ~60% tall.
// S6 deadpan: the rappel down the 65-foot cliff (S6a), then the desert hike —
// Aron walks FORWARD on the trail, camera TRACKING alongside him (S6b).
const S6a = (f: number) => dolly([5.5, 4, 36.5], [5.5, 6, 30], pushK(f, 1542, 0.0012), { fov: 46 });
const S6b = (f: number) => { const p = aronHikeAt(f); return dolly([p.x + 2.6, 1.9, p.z + 3.0], [p.x, 1.2, p.z], pushK(f, 1670, 0.0012), { fov: 46 }); };
// Closer than before (fix 3 Des 2026): Aron was only ~30% of frame height at f1730;
// now ~50% with the trail and desert still reading.
// S7 explanation: the slot-canyon cutaway diorama (S7a), then Aron pointing at
// it, the model showing why a fallen rock has nowhere to go (S7b).
const S7a = (f: number) => dolly([-16, 2.2, 55.5], [-16, 1.0, 48], pushK(f, 1790, 0.0012), { fov: 46 });
const S7b = (f: number) => dolly([-10, 2, 54], [-14, 1.2, 48], pushK(f, 1928, 0.0012), { fov: 46 });
// S8 consequence+callback — golden hour: the helicopter hovers over Aron as he
// waves (S8a), then Aron climbs the rocky slope, smiling, the mesas behind him (S8b).
const S8a = (f: number) => dolly([3, 2.5, 53], [0.5, 3, 45], pushK(f, 2049, 0.001), { fov: 48 });
const S8b = (f: number) => dolly([0, 2.2, 70.5], [0, 1.8, 66], pushK(f, 2234, 0.001), { fov: 48 });
// SYMMETRIC front view (fix 3 Des 2026): the old camera at x 2.2 put the left
// rescuer half-cut at the frame edge (still f2450 v2); centred, both rescuers fit.

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 60, cut: true, s: S1b }, // hard cut at 2 s: the falling boulder -> Aron's shocked face (no swoop)
  ],
  2: [
    { f: 136, s: S2a },
    { f: 300, dur: 30, s: S2b },
  ],
  3: [
    { f: 452, s: S3a },
    { f: 613, cut: true, s: S3b },
    { f: 700, cut: true, s: S3c },
  ],
  4: [
    { f: 800, s: S4a },
    { f: 1038, cut: true, s: S4b },
  ],
  5: [
    { f: 1172, s: S5a },
    { f: 1486, cut: true, s: S5b },
  ],
  6: [
    { f: 1542, s: S6a },
    { f: 1670, cut: true, s: S6b },
  ],
  7: [
    { f: 1790, s: S7a },
    { f: 1928, dur: 30, s: S7b },
  ],
  8: [
    { f: 2049, s: S8a },
    { f: 2234, dur: 28, s: S8b },
  ],
};

// impact kicks: the boulder slams down (44f) and the bones snap (1377f).
// Flip sign every frame, decay over 7 f each.
const KICKS: [number, number][] = [
  [BOULDER_W / FPS, 0.5],
  [SNAPPED / FPS, 0.5],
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
