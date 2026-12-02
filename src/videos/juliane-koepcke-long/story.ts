// Timeline of the Juliane Koepcke long — "She Fell Two Miles Out of the Sky — and Walked Out of the Jungle."
// (Long 3, True Toon Tales). Peru 1971: LANSA Flight 508, struck by lightning on Christmas Eve,
// breaks apart at ~3,000 m over the Amazon; Juliane Koepcke, 17, falls strapped to a row of
// three seats and SURVIVES — the sole survivor of 92 — then walks 11 days through the jungle
// following a stream to a river until loggers find her. LONG 16:9, 1920x1080, 30 fps, 7048 frames
// (234.936 s voice x 30 fps, from words.json). All word-frame constants below were
// derived from words.json by aligning narration.txt with difflib — NEVER from word
// index / 3.1 (Long 1 lesson: the old estimates were wrong). Shots timed to the voice
// words; camera grammar from the skill: continuous slow push-ins (creeping holds),
// smootherstep glides 24-32 f, big reframes are cuts, impacts are 7-frame kicks that
// flip sign every frame, no hand-held float, no whip-pans. Every visual reaction lands
// 0-3 f before its word.
//
// KUALITAS REFERENSI — VIDEO ES PUTER (Kondo, 2 Des 2026): round smooth shapes
// (sphere tree canopies, big round character heads + full round bodies, high-segment
// cylinders), characters BIG in frame (medium/close-up dominant, 60-70% frame height
// in 16:9 too — cameras closer, not wider), warm soft light, harmonious palette,
// CLEAN cutaways, cameras wide -> medium -> close-up -> cutaway -> high angle ->
// golden hour. No sharp boxes, no facets.
//
// WORLD LAYOUT (metres, y=0 ground, front faces +z):
// - Zone A — Lima airport tarmac at the origin: the LANSA Lockheed Electra on the
//   runway (fuselage along x, nose +x, centre (0,1.2,0)), the terminal building at
//   (0,0,-16) with a Christmas tree + lights (it is Christmas Eve), passengers
//   boarding by the stairs at the door (x 2, z 3). Storm clouds gathering overhead.
// - Zone A-int — the cabin INTERIOR at (0,0,-30): a fuselage section with seat rows,
//   windows, overhead bins; Juliane + her mother Maria seated in a row, passengers
//   around them. It sits BEHIND the terminal (z -30), so exterior cameras never see
//   it and interior cameras (z ~ -24) never see the tarmac.
// - Zone B — the storm sky ABOVE the jungle: the plane flies at y 35 over the canopy
//   (the jungle floor is Zone C below, y 0). Lightning strikes the wing at
//   LIGHTNINGf; the plane breaks apart; the seat row (Juliane strapped in) falls
//   from y 55 to the forest floor at (0,0,24). The screen goes BLACK at BLACKf
//   ("Then everything went black") until she wakes.
// - Zone C — the jungle floor at (0,0,24): DENSE Amazon rainforest — MANY round-canopy
//   trees in a ring around the clearing, real grass blades, rocks, flowers, lianas,
//   butterflies; the seat row rests on the forest floor at (1.5,0,24) where Juliane
//   wakes. A small stream runs from (0,0,26) south to the river at z 44.
// - Zone D — the river + loggers' hut at (0,0,50): a wide brown river band z 44..56,
//   the hut at (14,0,50) with a dugout canoe + a gasoline can beside it, the canoe
//   journey downstream (x -14 -> +14) in S7b.
// - Zone E — the hospital interior at (-60,0,-60): a white room, bed, window, nurse +
//   doctor; Juliane in bed, "the only survivor of the ninety-two".
// - Zone F — Panguana research station / lab at (40,0,-50): a wooden station building
//   in a jungle clearing, a lab table with books + microscope, bats hanging under the
//   eaves; adult Juliane (biologist) + Werner Herzog with his film camera on a tripod.
// - Trees stand ONLY at the zone corners listed in TREES (world.ts) — every trunk
//   is >= 5 m from every camera path and >= 2.5 m from every look-ray (Video 17
//   lesson: a trunk 1.3 m from the camera swept a dark void across the frame).
//   Verified by ~/workspace/cartoon-shorts-10/juliane-koepcke-long/check-clearance.py.
//
// RIG CHECK (every script action: BISA, or "Stage it as" — skill 3d-video-studio):
// - "She fell two miles out of the sky, still strapped to her airplane seat — and
//   she lived." -> hook: CLOSE-UP of Juliane strapped to the seat row FALLING through
//   the clouds, her face big, wind in her hair — BISA (seat-row prop + Juliane card
//   falling slowly in the hook shot; clouds rush past; NO calm establishing shot first).
// - "Half an hour into the flight, the plane flew into a thunderstorm" -> the plane
//   flies into a wall of black storm clouds — BISA (plane group at y 35 + dark cloud
//   bank ahead, rain streaks).
// - "Lightning struck the wing. The plane broke apart." -> a lightning bolt hits the
//   wing ON SCREEN at LIGHTNINGf, the fuselage splits into tumbling chunks — BISA
//   (bolt mesh + flash + fuselage pieces that separate and fall after LIGHTNINGf).
// - "Then everything went black." -> the frame dims to BLACK over 25 f at BLACKf —
//   BISA (world light rig dims to near-black in S3c).
// - "She woke the next morning on the forest floor." -> Juliane LYING on the jungle
//   floor, then sitting up at WOK Ef — BISA (lying card -> sitting card swap at WOK Ef;
//   the seat row rests beside her).
// - "She was alone." -> wide jungle, Juliane small among MANY trees, no other person
//   in frame — BISA (the deliberate solitude beat; crowd rule exception, like the
//   Stink hook: the jungle itself is the subject).
// - "she found a small stream, and she followed it" -> Juliane WALKS FORWARD along
//   the stream, the camera tracking with her — BISA (walk card + camera glide +z,
//   never in place).
// - "fly larvae began to eat the wound" -> close-up of her arm: the wound + flies
//   circling — BISA (arm close-up card + fly Fx dots circling the wound).
// - "her father had taught her" -> Juliane walks CONFIDENTLY, pointing downstream —
//   BISA (pointing card + steady walk).
// - "spun like a maple seed" -> the seat row SPINS slowly in the sky above the
//   canopy, like a maple seed — BISA (seat-row prop rotating in S6a, slow-mo).
// - "On the ninth day, she found a small hut" -> the loggers' hut in a clearing —
//   BISA (hut prop + boat + gasoline can).
// - "she poured the gasoline on the wound" -> close-up: gasoline pours from the can
//   onto her arm ON SCREEN at GASOLINEf — BISA (pour stream prop + wound clears).
// - "the loggers came back" -> three loggers arrive at the hut, clean her wound,
//   feed her cassava — BISA (logger cards + wound-cleaning staging).
// - "an eleven-hour journey by canoe" -> the canoe glides down the river, camera
//   tracking with it — BISA (canoe group translating +x, camera gliding with it).
// - "the only survivor of the ninety-two" -> hospital room: Juliane in bed, doctor
//   beside her — BISA (hospital interior set).
// - "She studied bats" -> adult Juliane at the lab table, bats hanging under the
//   eaves — BISA (bat props + adult Juliane card).
// - "She fell two miles out of the sky, and she walked out of the jungle." ->
//   callback echo: Juliane WALKS FORWARD out of the jungle toward the camera,
//   golden light — BISA (walk card + camera creep, the hook image answered).
//
// TABEL KONTINUITAS (every change happens ON SCREEN in the named setup):
// - the seat row: Juliane strapped in, falling (S1 hook) -> in the cabin row (S2b)
//   -> falling again in the storm (S3b) -> resting on the forest floor beside her
//   (S4a on) -> spinning like a maple seed in the sky (S6a, the explanation replays
//   the fall) -> gone (S7 on).
// - the plane: on the tarmac (S2a) -> flying into the storm (S2c, S3a) -> breaking
//   apart at LIGHTNINGf (S3b) -> gone (S4 on; only the seat row survives).
// - her arm wound: clean cut (S4a) -> infected, larvae + flies (S4d) -> gasoline
//   poured on it at GASOLINEf, maggots out (S6c) -> bandaged by the loggers (S7a).
// - the stream: a trickle at her feet (S4c) -> wider, downhill (S5) -> the river
//   (S6c/S7b, the canoe journey) -> gone (S8).
// - the gasoline can: beside the hut (S6c start) -> poured at GASOLINEf -> set down
//   (S6c end) -> gone (S7 on).
// - Juliane: 17, red sweater, one shoe lost (S4 on — one bare foot, one white shoe).
export const FPS = 30;
export const TOTAL = 7048; // 234.936 s voice x 30 fps (from words.json)
export const ENDCARD_START = TOTAL - 150; // end card CTA: last 5 s (150 frames), visual only, no new voice
// beat boundaries (shot starts) — use these, never hardcode frame numbers.
export const SETTING = 135;    // shot 2 starts (4.50 s)
export const ACTION = 1406;    // shot 3 starts = "Half" (46.86 s)
export const SNAP = 2353;      // shot 4 starts = "She woke" (78.42 s)
export const DEADPAN = 3829;   // shot 5 starts = "Luckily" (127.62 s)
export const EXPLAIN = 4045;   // shot 6 starts = "Here" (134.84 s)
export const CONSEQ = 5478;    // shot 7 starts = "A few hours later" (182.60 s)
export const CALLBACK = 6199;  // shot 8 starts = "Juliane did" (206.62 s)
export const D0 = 0; // ground (m)
export const PLANE: V3 = [0, 1.2, 0]; // LANSA Electra centre on the tarmac (nose +x)
export const TERMINAL: V3 = [0, 0, -16]; // Lima terminal building centre
export const CABIN: V3 = [0, 0, -30]; // cabin interior set centre
export const SEAT_POS: V3 = [0, 0, 24]; // where the seat row rests on the forest floor
export const JUNGLE: V3 = [0, 0, 24]; // jungle floor clearing centre
export const STREAM: V3 = [0, 0, 34]; // the stream she follows (z 26..44)
export const RIVER: V3 = [0, 0, 50]; // the river band (z 44..56)
export const HUT: V3 = [14, 0, 50]; // loggers' hut
export const BOAT: V3 = [10, 0, 50]; // loggers' dugout canoe at the hut
export const HOSPITAL: V3 = [-60, 0, -60]; // hospital room centre
export const LAB: V3 = [40, 0, -50]; // Panguana station / lab centre
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- story beats (frames at 30 fps, from words.json via difflib) ----------------
export const LIVED = 131;      // "lived." 4.38 s — hook punch word (Juliane's face + kick)
export const SEAT = 99;        // "seat," 3.30 s — "still strapped to her airplane seat"
export const LIGHTNING = 1813; // "Lightning" 60.44 s — lightning strikes the wing (flash + kick)
export const BLACK = 2322;     // "black." 77.40 s — "Then everything went black" (frame fully black)
export const WOKE = 2353;      // "She woke" 78.42 s — she wakes on the forest floor (shot 4)
export const ALONE = 2857;     // "alone." 95.24 s — "She was alone"
export const STREAMF = 3226;   // "stream," 107.54 s — "she found a small stream"
export const LARVAE = 3701;    // "fly" 123.36 s — "fly larvae began to eat the wound"
export const LUCKILY = 3829;   // "Luckily," 127.62 s — start of the deadpan
export const UNLUCKILY = 3945; // "Unluckily," 131.50 s — record scratch, music stops
export const MAPLE = 4200;     // "spun" 140.00 s — "spun like a maple seed"
export const NINTH = 4972;     // "On" 165.74 s — "On the ninth day, she found a small hut"
export const GASOLINE = 5197;  // "gasoline" 173.22 s — "she poured the gasoline" (pour starts 5183)
export const POUR = 5183;      // "she poured" 172.78 s — the pour begins
export const WAITED = 5458;    // "waited." 181.94 s — "So she waited"
export const LOGGERS = 5507;   // "the" 183.56 s — "the loggers came back"
export const CANOE = 5634;     // "11" 187.80 s — "an eleven-hour journey by canoe"
export const SURVIVOR = 5894;  // "the" 196.48 s — "the only survivor of the ninety-two"
export const BATS = 6302;      // "She studied bats" 210.08 s — adult Juliane, biologist
export const HERZOG = 6527;    // "Werner" 217.56 s — "Werner Herzog took her back"
export const FELL = 6728;      // "She fell" 224.28 s — callback echo (she walks out)
export const WALKED = 6777;    // "walked" ~225.9 s — "and she walked out of the jungle"
export const FINAL = 7023;     // "her." 234.10 s — final word ("that saved her")

// ---------------- beat boundaries (frames) ----------------
// Hook 0-135 | Setting 135-1406 | Action 1406-2353 | Snap 2353-3829 |
// Deadpan 3829-4045 | Explanation 4045-5478 | Consequence 5478-6199 | Callback 6199-7048

// ---------------- animated world state (0..1, no pop-in anywhere) ----------------
/** the lightning flash at LIGHTNINGf: fast rise, ~25 f decay, one echo strike at +40 f */
export const lightningU = (f: number) => {
  if (f < LIGHTNING) return 0;
  const d = f - LIGHTNING;
  const main = Math.exp(-d / 9);
  const echo = d >= 40 ? 0.5 * Math.exp(-(d - 40) / 9) : 0;
  return Math.min(1, main + echo);
};
/** the seat row falls from the sky in shot 3 (LIGHTNINGf -> BLACKf), 55 m -> 1.5 m */
export const fallU = (f: number) => smooth((f - LIGHTNING) / (BLACK - LIGHTNING));
/** the seat row falls slowly in the hook shot (f 0..135), 52 m -> 44 m */
export const hookFallU = (f: number) => smooth(f / 135);
/** seat-row height (m) at frame f: hook fall, storm fall, then resting on the floor */
export const seatY = (f: number) => {
  if (f < SETTING) return 52 - 8 * hookFallU(f);
  if (f < BLACK) return 55 - 53.5 * fallU(f);
  return 1.5;
};
/** the frame dims to BLACK at "Then everything went black" (2297f -> 2322f) */
export const blackU = (f: number) => smooth((f - 2297) / 25);
/** the seat row spins like a maple seed in S6a (from MAPLEf, slow-mo) */
export const spinU = (f: number) => (f - MAPLE) * 0.045;
/** the gasoline pours onto her arm at POURf, over 24 f */
export const pourU = (f: number) => smooth((f - POUR) / 24);
/** the canoe glides down the river in S7b (CANOEf -> +260 f), x -14 -> +14 */
export const canoeU = (f: number) => smooth((f - CANOE) / 260);
/** Juliane walks FORWARD along the stream in S4c (STREAMFf -> +380 f), z 26 -> 40 */
export const streamWalkAt = (f: number): { x: number; z: number; moving: boolean } => {
  const u = smooth((f - STREAMF) / 380);
  return { x: 0, z: 26 + 14 * u, moving: u < 0.995 };
};
/** Juliane walks FORWARD out of the jungle in S8c (FELLf -> +280 f), z 24 -> 32 */
export const walkOutAt = (f: number): { x: number; z: number; moving: boolean } => {
  const u = smooth((f - FELL) / 280);
  return { x: 0, z: 24 + 8 * u, moving: u < 0.995 };
};

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night";
export type Crowd = "hook" | "setting" | "action" | "snap" | "deadpan" | "explain" | "consequence" | "callback";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 135, light: "night", crowd: "hook", tau: (t) => t },        // hook: STOP SCROLL — Juliane falling, strapped to her seat, clouds rushing past
  { id: 2, a: 135, b: 1406, light: "day", crowd: "setting", tau: (t) => t },    // setting: Lima airport, the cabin, the plane flies into the storm
  { id: 3, a: 1406, b: 2353, light: "night", crowd: "action", tau: (t) => t },  // action: storm, lightning strikes, the plane breaks apart, black
  { id: 4, a: 2353, b: 3829, light: "day", crowd: "snap", tau: (t) => t },      // snap: she wakes on the forest floor, alone, the stream, the larvae
  { id: 5, a: 3829, b: 4045, light: "day", crowd: "deadpan", tau: (t) => t },   // deadpan: Luckily (father taught her) / Unluckily (record scratch)
  { id: 6, a: 4045, b: 5478, light: "day", crowd: "explain", tau: (t) => t },   // explanation: maple seed, canopy, the hut + gasoline
  { id: 7, a: 5478, b: 6199, light: "golden", crowd: "consequence", tau: (t) => t }, // consequence: loggers return, canoe journey, hospital
  { id: 8, a: 6199, b: TOTAL, light: "golden", crowd: "callback", tau: (t) => t }, // callback: biologist + bats, Herzog, she walks out of the jungle
];
/** crossfades (frames) at place/time changes; longer (18 f) at the callback echo */
export const XFADE: Record<number, number> = { 2: 8, 3: 8, 4: 8, 5: 8, 6: 8, 7: 8, 8: 18 };
export const FLASH_AT = 135;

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

// ---- framings (16:9 LANDSCAPE: characters still 60-70% of frame height in medium/close-up,
// cameras closer rather than wider; the jungle and the river get true wide shots) ----
// S1 hook — STOP SCROLL. Juliane strapped to her seat row, FALLING through the clouds,
// her face big in frame (~65%), wind in her hair. The camera rides WITH the seat
// (both descend together, so she stays framed while the clouds rush past behind her).
// No calm establishing shot first — the fall IS the first frame.
const S1a = (f: number) => {
  const y = seatY(f);
  return dolly([2.4, y + 1.0, 6.0], [0, y + 0.6, 0], pushK(f, 0, 0.0006), { fov: 40 });
};
// S2 setting: the airport wide (plane + terminal + storm clouds), then the cabin
// interior (Juliane + her mother seated), then the plane flying into the storm wall
const S2a = (f: number) => dolly([-26, 7, 20], [0, 2, -4], pushK(f, 135, 0.0012), { fov: 52 }); // Lima airport wide: plane + terminal + Christmas tree
const S2b = (f: number) => dolly([0, 2.0, -24], [0, 1.4, -30], pushK(f, 520, 0.0012), { fov: 46 }); // cabin interior: Juliane + mother in their row
const S2c = (f: number) => dolly([16, 38, 14], [0, 35, 0], pushK(f, 1080, 0.0012), { fov: 50 }); // the plane flies into the black storm wall
// S3 action: the plane buffeted in the storm; lightning strikes the wing at
// LIGHTNINGf and the plane breaks apart; then the frame goes BLACK at BLACKf
const S3a = (f: number) => dolly([16, 38, 14], [0, 35, 0], pushK(f, ACTION, 0.0008), { fov: 50 }); // storm flight, rain, turbulence
const S3b = (f: number) => dolly([10, 37, 10], [0, 35, 0], pushK(f, LIGHTNING, 0.0015, 0.004, 30), { fov: 46 }); // lightning + break-up
const S3c = (f: number) => dolly([0, 36, 8], [0, 35, 0], 1, { fov: 40 }); // black: the world dims to near-black (world.ts blackU)
// S4 snap: she wakes on the forest floor; she stands ALONE in the wide jungle; she
// WALKS FORWARD along the stream (camera tracking); close-up of the larvae on her arm
const S4a = (f: number) => dolly([2.5, 1.6, 28.5], [0, 0.8, 24], pushK(f, WOKE, 0.0012), { fov: 42 }); // wake-up: lying, then sitting up
const S4b = (f: number) => dolly([-6, 3, 32], [0, 1.5, 24], pushK(f, ALONE, 0.0012), { fov: 50 }); // alone: wide jungle, Juliane small among MANY trees
const S4c = (f: number) => { // TRACKING shot: the camera glides +z WITH Juliane (same 14 m over 380 f as streamWalkAt)
  const u = smooth((f - STREAMF) / 380);
  return dolly([3, 2.2, 28 + 14 * u], [0, 1.2, 26 + 14 * u], 1, { fov: 46 });
};
const S4d = (f: number) => dolly([1.2, 1.6, 41.5], [0, 0.9, 40], pushK(f, LARVAE, 0.0015), { fov: 40 }); // larvae close-up: her arm + flies (where the walk ended, z 40)
// S5 deadpan: "Luckily" — Juliane walks confidently, pointing downstream; "Unluckily"
// — hard cut: the same walk, her face worried, the infected arm (record scratch).
// The walk CONTINUES from z 40 (end of the stream walk) to z 46 — the S5a camera
// tracks with her, so she never walks in place.
const S5a = (f: number) => { // TRACKING shot: the camera glides +z WITH Juliane (z 40 -> 46 over 116 f)
  const u = smooth((f - LUCKILY) / 116);
  return dolly([3, 2, 42 + 6 * u], [0, 1.3, 40 + 6 * u], 1, { fov: 44 });
};
const S5b = (f: number) => dolly([1.5, 1.8, 48.5], [0, 1.0, 46], pushK(f, UNLUCKILY, 0.0015), { fov: 40 }); // worried face + infected arm (where the walk stopped, z 46)
// S6 explanation: the seat row spins like a maple seed above the canopy; the canopy
// close-up (branches bending, absorbing the fall); the hut + the gasoline pour
const S6a = (f: number) => dolly([6, 27, 20], [0, 26, 12], pushK(f, EXPLAIN, 0.0012), { fov: 44 }); // maple seed: seat row spinning above the canopy
const S6b = (f: number) => dolly([4, 6, 18], [0, 3, 24], pushK(f, 4600, 0.0012), { fov: 48 }); // canopy close-up: branches bending
const S6c = (f: number) => dolly([6, 3, 58], [14, 1.5, 50], pushK(f, NINTH, 0.0012), { fov: 50 }); // the loggers' hut wide
const S6d = (f: number) => dolly([15.5, 1.8, 52.5], [14, 1.0, 50], pushK(f, POUR, 0.0015), { fov: 40 }); // gasoline pour close-up
// S7 consequence (golden): the loggers return to the hut; the canoe journey down the
// river (camera tracking); the hospital room — "the only survivor of the ninety-two"
const S7a = (f: number) => dolly([8, 2.5, 56], [14, 1.4, 50], pushK(f, CONSEQ, 0.0012), { fov: 46 }); // loggers return to the hut
const S7b = (f: number) => { // TRACKING shot: the camera glides +x WITH the canoe (same 28 m over 260 f as canoeU)
  const u = canoeU(f);
  return dolly([-14 + 28 * u, 2.5, 56], [-14 + 28 * u, 1.0, 50], 1, { fov: 48 });
};
const S7c = (f: number) => dolly([-56, 2.2, -54], [-60, 1.2, -60], pushK(f, SURVIVOR, 0.0012), { fov: 44 }); // hospital: Juliane in bed
// S8 callback (golden): adult Juliane the biologist with her bats at Panguana; Werner
// Herzog with his film camera; then the echo — 17-year-old Juliane WALKS OUT of the
// jungle toward the camera
const S8a = (f: number) => dolly([34, 2.4, -40.5], [39.5, 1.4, -45], pushK(f, CALLBACK, 0.0012), { fov: 46 }); // adult Juliane + bats at the lab — v2: camera pulled back off the veranda (v1 sat ~1.2 m from the bats, Juliane hidden inside the house)
const S8b = (f: number) => dolly([36, 2.2, -40.5], [40.5, 1.4, -45.2], pushK(f, HERZOG, 0.0012), { fov: 44 }); // Herzog with his film camera — v2: same pull-back, bats now read behind the subjects
const S8c = (f: number) => dolly([0, 2.2, 34], [0, 1.4, 24], pushK(f, FELL, 0.0012), { fov: 46 }); // she walks out of the jungle (golden)

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
  ],
  2: [
    { f: 135, s: S2a },
    { f: 520, cut: true, s: S2b }, // hard cut: tarmac exterior -> cabin interior (location change)
    { f: 1080, cut: true, s: S2c }, // hard cut: cabin -> the plane in the storm (location change)
  ],
  3: [
    { f: 1406, s: S3a },
    { f: 1813, dur: 30, s: S3b }, // same sky: glide into the break-up (lightning kick at 1813f)
    { f: 2297, cut: true, s: S3c }, // hard cut: break-up -> BLACK (the world dims)
  ],
  4: [
    { f: 2353, s: S4a },
    { f: 2849, dur: 28, s: S4b },
    { f: 3205, dur: 28, s: S4c }, // tracking: camera walks WITH Juliane along the stream
    { f: 3701, cut: true, s: S4d }, // hard cut: stream walk -> arm close-up
  ],
  5: [
    { f: 3829, s: S5a },
    { f: 3945, cut: true, s: S5b }, // hard cut: confident -> worried (record scratch)
  ],
  6: [
    { f: 4045, s: S6a },
    { f: 4600, dur: 28, s: S6b },
    { f: 4972, cut: true, s: S6c }, // hard cut: canopy -> the hut (location change)
    { f: 5183, dur: 28, s: S6d }, // same set (hut): glide into the pour close-up
  ],
  7: [
    { f: 5478, s: S7a },
    { f: 5634, dur: 28, s: S7b }, // tracking: camera glides WITH the canoe
    { f: 5894, cut: true, s: S7c }, // hard cut: river -> hospital room (location change)
  ],
  8: [
    { f: 6199, s: S8a },
    { f: 6527, dur: 28, s: S8b },
    { f: 6728, cut: true, s: S8c }, // hard cut: lab -> the jungle walk-out (the echo)
  ],
};

// impact kicks: the hook punch on "lived" (131f), the lightning strike (LIGHTNINGf),
// the gasoline pour (GASOLINEf), the callback echo on "fell" (FELLf).
// Flip sign every frame, decay over 7 f each.
const KICKS: [number, number][] = [
  [LIVED / FPS, 0.4],
  [LIGHTNING / FPS, 0.7],
  [GASOLINE / FPS, 0.35],
  [FELL / FPS, 0.4],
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
