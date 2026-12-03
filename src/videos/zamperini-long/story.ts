// Timeline of the Zamperini long — "He Survived 47 Days at Sea, Then Two Years in a Prison Camp."
// (Long 7, True Toon Tales). Louis Zamperini, 1936-1945: the Olympic runner who became
// a B-24 bombardier, survived 47 days adrift on a raft in the Pacific, then two years
// as a POW (Kwajalein, Ofuna, Omori, Naoetsu) under the guard the prisoners called
// the Bird — and came home unbroken.
// LONG 16:9, 1920x1080, 30 fps. Voice Casper speed 150, 274.032 s, 964 words.
// FRAME CONSTANTS BELOW ARE ALIGNED to voice/words.json by align-words.py
// (~/workspace/cartoon-shorts-10/zamperini-long/align-words.py) — re-run it if
// the voice is ever re-generated; NEVER derive timings from word index / 3.1.
// Shots timed to the voice words; camera grammar from the skill: continuous slow
// push-ins (creeping holds), smootherstep glides 24-32 f, big reframes are cuts,
// impacts are 7-frame kicks that flip sign every frame, no hand-held float, no
// whip-pans. Every visual reaction lands 0-3 f before its word.
//
// KUALITAS REFERENSI — VIDEO ES PUTER (Kondo, 2 Des 2026): round smooth shapes
// (sphere tree canopies, big round character heads + full round bodies, high-segment
// cylinders), characters BIG in frame (medium/close-up dominant, 60-70% frame height
// in 16:9 too — cameras closer, not wider), warm soft light, harmonious palette,
// CLEAN cutaways, cameras wide -> medium -> close-up -> cutaway -> high angle ->
// golden hour. No sharp boxes, no facets.
//
// WORLD LAYOUT (metres, y=0 ground, front faces +z) — see world.ts:
// - Zone A — Berlin Olympic stadium at the origin: red track x -28..28, z -6..6,
//   finish line x=0, packed stands both sides, floodlight poles at the corners.
// - Zone B — Funafuti airfield at (85,0,0): runway x 60..110, tents, palms, drums,
//   B-24s parked (Super Man) and flying (Nauru).
// - Zone C — the open Pacific around (0,0,100): the raft, sharks, storm, the
//   strafing bomber (Betty), the crash splash.
// - Zone D — Kwajalein beach at (-80,0,45): sand, palms, huts, Japanese sailors.
// - Zone E — Ofuna camp at (-60,0,-60): barracks + fence + towers.
// - Zone F — Omori camp at (60,0,-60): barracks + fence + towers + Tokyo Bay.
// - Zone G — Naoetsu camp at (0,0,-120): barracks + fence + towers + snowy
//   mountains + the coal pile + the beam.
// - Zone H — Torrance homecoming street at (0,0,-160): houses, trees, lamps,
//   the revival tent at (24,-160).
// Pillars stand ONLY at the positions listed in PILLARS (world.ts) — every pillar
// is >= 5 m from every camera path and >= 2.5 m from every look-ray (Video 17
// lesson: a trunk 1.3 m from the camera swept a dark void across the frame).
//
// RIG CHECK (every script action: BISA, or "Stage it as" — skill 3d-video-studio):
// - "A Japanese bomber opened fire on two starving men in a rubber raft" -> hook:
//   CLOSE-UP Louie + Phil on the raft, tense faces, Betty strafing above, shark
//   fins in the water — BISA (2 cards "nervous/shock" + raft prop + Betty + fins).
//   The hook is two keys: S1a raft close-up, then S1b pull-back reveal with the
//   bomber in frame as it arrives (BOTH-30).
// - "he ran for America at the Berlin Olympics... last lap fifty-six seconds" ->
//   stadium: Louie RUNS FORWARD +x on the red track, rivals around him — BISA.
//   (The Torrance childhood is told over the race visual — the race IS the
//   "he was fast" image; no separate street shot in this build.)
// - "Hitler asked to meet him, shook his hand" -> "Stage it as": Louie stands
//   before the stands, a serious man in a dark suit shakes his hand — BISA
//   (two cards close, hands up; NO swastika, NO named figure on screen).
// - "Japanese fighters tore Super Man apart" -> B-24 flying, Zero closing in —
//   BISA (B-24 prop + Zero prop; the S2c camera looks UP so both planes share
//   the frame).
// - "the Green Hornet fell out of the sky and smashed into the sea" -> B-24
//   dives into the sea, big splash — BISA (tracking camera follows the dive,
//   then a crash wide on the splash + raft).
// - "They drank rainwater... caught small fish and ate them raw" -> Louie + Phil
//   on the raft, hands up to catch rain — BISA ("Stage it as": the fish is
//   shown in hand, not eaten in detail; no fish card prop exists).
// - "Mac beat them off with an oar" -> Mac stands on the raft, arm raised at a
//   shark fin — BISA ("Stage it as": raised arm + the fin diving away).
// - "A storm nearly flipped them over" -> dark clouds, rain, raft tilting — BISA.
// - "On the thirty-third day, Mac died... buried him at sea" -> Louie + Phil
//   bowed on the raft, Mac's side of the raft empty — BISA ("Stage it as":
//   Mac is not drawn lying down — the empty place + bowed heads + calm sea).
// - "the raft reached land... Japanese sailors" -> Kwajalein beach, sailors
//   standing on the sand, raft beached — BISA.
// - "locked them in solitary cells" -> "Stage it as": Louie sits ALONE in the
//   Ofuna yard, guards at a distance — no cell zone exists, so the solitude +
//   guards read as imprisonment, never a fake room.
// - "the Bird beat him... lift a heavy wooden beam above his head" -> Naoetsu:
//   Bird stands with his belt, Louie holds the beam overhead, one arm raised —
//   BISA (beam = world prop above his head + wave arm + "pained" expr).
// - "Louie held it... thirty-seven minutes" -> same pose, pained face, Bird
//   screaming — BISA (pose held + expr "pained" + Bird "stern").
// - "he dreamed of the Bird, and woke up strangling his own pillow" -> NOT
//   staged separately in this build (no bedroom zone): the homecoming walk
//   carries the whole consequence beat until the tent meeting. Known gap —
//   see the build notes.
// - "his wife took him to a tent meeting... Billy Graham was speaking" -> the
//   revival tent, crowd seated, preacher on a platform — BISA (tent + crowd;
//   Graham never named in the visual).
// - "he carried the Olympic torch through Japan" -> old Louie (white hair)
//   WALKS FORWARD with the flaming torch, kids running behind him — BISA
//   (torch = world prop + walk maju + crowd).
// - "Louie Zamperini died... ninety-seven" -> callback: old Louie smiles on the
//   track at golden hour, kids running behind him — BISA (old Louie + kids +
//   golden hour).
//
// TABEL KONTINUITAS (every change happens ON SCREEN in the named setup):
// - the raft: on the ocean (S1, S3c, S6a) -> beached at Kwajalein (S3d, S4a)
//   -> gone (the men are prisoners now).
// - the Green Hornet: flying (S3a, crashU) -> diving -> sunk (splash at
//   (18,106), never seen again).
// - Super Man: parked at the airfield (S2c-d) -> attacked by the Zero (S2c)
//   -> gone (the story moves to the Hornet).
// - the beam: on the ground at Naoetsu (S4c, before BEAM) -> above Louie's head
//   (S4d, S5, beamU) -> dropped when the Bird beats him down (after UNLUCKILY).
// - the torch: lit in old Louie's hand (S7c, torchU) -> carried on the track
//   (S8, the callback echo).
// - Louie: Olympic runner (S2a) -> bombardier (S2c-d) -> castaway (S1, S3) ->
//   prisoner (S4-S6) -> homecoming veteran (S7a) -> forgiven man (S7b) ->
//   old torch-bearer (S7c, S8).
export const FPS = 30;
export const TOTAL = 8221; // 274.032 s voice x 30 fps (ESTIMATE — align-story.py rewrites)
export const ENDCARD_START = 8071; // end card CTA: last 5 s (150 frames), visual only, no new voice
// beat boundaries (shot starts) — use these, never hardcode frame numbers.
export const SETTING = 158;    // shot 2 starts (5.23 s) — "The men were Louis Zamperini..."
export const ACTION = 1528;    // shot 3 starts (50.71 s) — "So on the twenty-seventh of May..."
export const SNAP = 3237;      // shot 4 starts (107.90 s) — "The Japanese took them to Kwajalein..."
export const DEADPAN = 4850;   // shot 5 starts = "Luckily" (161.66 s)
export const EXPLAIN = 5010;   // shot 6 starts (166.00 s) — "And here is what Louie learned..."
export const CONSEQ = 6132;    // shot 7 starts (204.38 s) — "In August 1945, Japan surrendered..."
export const CALLBACK = 7659;  // shot 8 starts (255.10 s) — "Louie Zamperini died..."
export const D0 = 0; // ground (m)
export const STADIUM: V3 = [0, 0, 0]; // Berlin Olympic stadium (Zone A)
export const AIRFIELD: V3 = [85, 0, 0]; // Funafuti airfield (Zone B)
export const B24_PARKED: V3 = [80, 0, 0]; // Super Man parked on the runway
export const OCEAN: V3 = [0, 0, 100]; // the open Pacific (Zone C)
export const RAFT_POS: V3 = [0, 0, 100]; // the raft in the Pacific
export const BEACH: V3 = [-80, 0, 45]; // Kwajalein beach (Zone D)
export const OFUNA: V3 = [-60, 0, -60]; // Ofuna camp (Zone E)
export const OMORI: V3 = [60, 0, -60]; // Omori camp (Zone F)
export const NAOETSU: V3 = [0, 0, -120]; // Naoetsu camp (Zone G)
export const HOME: V3 = [0, 0, -160]; // Torrance homecoming street (Zone H)
export const TORCH_TRACK: V3 = [0, 0, 0]; // the stadium track, golden hour (torch callback)
export type V3 = [number, number, number];
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// word-frame constants (ESTIMATES — align-story.py rewrites from words.json).
export const BOTH = 133;       // "both." 4.93 s — hook punch word (Betty strafes + kick)
export const BERLIN = 652;     // "Berlin" 23.47 s — the Olympics (race visual already running)
export const RACE0 = 158;     // race starts with shot 2 (Louie runs the whole setting) — same frame as SETTING; kept numeric so align-words.py can patch it
export const RACE1 = 886;      // race ends at the handshake ("Hitler")
export const HITLER = 886;     // "Hitler" 30.13 s — the handshake
export const RACE_END = 853;   // "race." 29.50 s — Louie crosses the finish line
export const BOMBARDIER = 1121; // "bombardier" 39.40 s — Louie joins the Air Forces
export const NAURU = 1325;     // "Nauru," 44.63 s — Super Man over Nauru, Zero attacks
export const LEMON = 1715;     // "lemon" 57.16 s — the Green Hornet, a lemon
export const CRASH = 1910;     // "fell" 64.13 s — the Hornet falls out of the sky (kick)
export const RAFT = 2216;      // "rafts," 73.53 s — two small rubber rafts
export const SHARKS = 2556;    // "Sharks" 85.07 s — sharks circle the raft
export const STORM = 2653;     // "storm" 89.10 s — the storm nearly flips the raft
export const STRAFE = 2743;    // "strafed" 92.33 s — Betty strafes the rafts again
export const DAY33 = 2839;     // "thirty-third" 95.27 s — Mac dies
export const DAY47 = 2986;     // "forty-seventh" 99.83 s — landfall, cut to the beach
export const KWAJALEIN = 3272; // "Kwajalein" 109.33 s — the capture
export const OFUNA_W = 3714;   // "Ofuna," 125.53 s — cut to Ofuna roll call
export const OMORI_W = 3831;   // "Omori." 129.00 s — (told inside the Ofuna roll call)
export const NAOETSU_W = 3865; // "Naoetsu," 129.57 s — (told inside the Ofuna roll call)
export const BIRD = 4037;      // "Bird." 135.07 s — the guard the prisoners called the Bird
export const BEAM = 4434;      // "beam" 148.07 s — lift the heavy wooden beam
export const THIRTYSEVEN = 4660; // "Thirty-seven" 155.30 s — 37 minutes holding the beam (kick)
export const LUCKILY = 4850;   // "Luckily" 161.66 s — start of the deadpan
export const UNLUCKILY = 4934; // "Unluckily" 163.83 s — record scratch, music stops
export const RAFT2 = 2461;     // "raft," 180.07 s — "On the raft, there was no finish line"
export const CAMP = 5786;      // "camp," 192.77 s — "And in the camp, it was the same"
export const SUNRISE = 5569;   // "sunrise." 187.63 s — "One more sunrise" (raft -> camp cut)
export const SURRENDER = 6196; // "surrendered," 205.57 s — Japan surrendered
export const NIGHT = 6538;     // "night" 215.80 s — "At night he dreamed of the Bird"
export const GRAHAM = 6897;    // "Graham" 228.70 s — the tent meeting
export const TORCH = 7540;     // "torch" 251.23 s — old Louie carries the Olympic torch
export const UNBROKEN = 8190;  // "unbroken." 273.73 s — final word (kick)

// ---- animation helpers (0..1 progress curves, driven by the word frames) ----
// crashU: 0 ten seconds before the crash -> 1 AT the crash (the Hornet dives
// diagonally toward the splash point (18,106) as u goes 0->1).
export const crashU = (f: number) => smooth((f - (CRASH - 300)) / 300);
export const splashU = (f: number) => smooth((f - CRASH) / 18) * (1 - smooth((f - (CRASH + 150)) / 90));
export const beamU = (f: number) => smooth((f - BEAM) / 24);
export const torchU = (f: number) => smooth((f - TORCH) / 18);
export const raftBob = (f: number) => Math.sin(f * 0.08) * 0.06;
// ---- Louie walks/runs FORWARD (never in place — the treadmill rule) ----
export const louieRunAt = (f: number): { x: number; z: number; moving: boolean } => {
  const u = smooth((f - RACE0) / (RACE1 - RACE0));
  return { x: -24 + 48 * u, z: 0, moving: f > RACE0 && f < RACE1 };
};
export const louieHomeAt = (f: number): { x: number; z: number; moving: boolean } => {
  const u = smooth((f - CONSEQ) / (GRAHAM - CONSEQ));
  return { x: -12 + 22 * u, z: -160, moving: f > CONSEQ && f < GRAHAM };
};
export const louieTorchAt = (f: number): { x: number; z: number; moving: boolean } => {
  if (f >= CALLBACK) return { x: 5 + (f - CALLBACK) * 0.008, z: 0, moving: true }; // slow victory walk
  const u = smooth((f - TORCH) / (CALLBACK - TORCH));
  return { x: -15 + 20 * u, z: 0, moving: f > TORCH && f < CALLBACK };
};
/** generic crowd walker: walks FORWARD +x, k-th member offset in z and start */
export const travelerAt = (f: number, k: number, f0: number): { x: number; z: number; moving: boolean } => {
  const u = smooth((f - f0 - k * 40) / 600);
  return { x: -20 + k * 3 + 34 * u, z: -158 + (k % 3) * 2, moving: f > f0 + k * 40 && u < 1 };
};
export const homeWalkerAt = (f: number, k: number, f0: number): { x: number; z: number; moving: boolean } => travelerAt(f, k, f0);
export const airfieldWalkerAt = (f: number, k: number, f0: number): { x: number; z: number; moving: boolean } => {
  const u = smooth((f - f0 - k * 40) / 500);
  return { x: 64 + k * 4 + 30 * u, z: -6 + (k % 3) * 3, moving: f > f0 + k * 40 && u < 1 };
};
export const campWalkerAt = (f: number, k: number, f0: number): { x: number; z: number; moving: boolean } => {
  const u = smooth((f - f0 - k * 50) / 500);
  return { x: -12 + k * 3 + 20 * u, z: -116 + (k % 3) * 2, moving: f > f0 + k * 50 && u < 1 };
};
export const queueAt = (k: number): { x: number; z: number } => ({ x: -14 + k * 4, z: -6 - Math.floor(k / 4) * 3 });

export type Light = "day" | "golden" | "night";
export type Crowd = "hook" | "setting" | "action" | "snap" | "deadpan" | "explain" | "consequence" | "callback";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: SETTING, light: "day", crowd: "hook", tau: (t) => t },        // hook: STOP SCROLL — Betty strafes the raft, Louie + Phil tense
  { id: 2, a: SETTING, b: ACTION, light: "day", crowd: "setting", tau: (t) => t },  // setting: the Berlin race, the handshake, the airfield, Nauru
  { id: 3, a: ACTION, b: SNAP, light: "day", crowd: "action", tau: (t) => t },  // action: the Hornet falls, 47 days on the raft, landfall
  { id: 4, a: SNAP, b: DEADPAN, light: "day", crowd: "snap", tau: (t) => t },    // snap: Kwajalein, Ofuna, Naoetsu, the beam
  { id: 5, a: DEADPAN, b: EXPLAIN, light: "day", crowd: "deadpan", tau: (t) => t }, // deadpan: Luckily / Unluckily (record scratch)
  { id: 6, a: EXPLAIN, b: CONSEQ, light: "day", crowd: "explain", tau: (t) => t }, // explanation: one more sunrise, one more morning
  { id: 7, a: CONSEQ, b: CALLBACK, light: "golden", crowd: "consequence", tau: (t) => t }, // consequence: home, the tent, the torch
  { id: 8, a: CALLBACK, b: TOTAL, light: "golden", crowd: "callback", tau: (t) => t }, // callback: old Louie on the track, kids running, unbroken
];
/** crossfades (frames) at place/time changes; longer (18 f) at the callback echo */
export const XFADE: Record<number, number> = { 2: 8, 3: 8, 4: 8, 5: 8, 6: 8, 7: 8, 8: 18 };
export const FLASH_AT = SETTING;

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
// cameras closer rather than wider) ----
// S1 hook — STOP SCROLL. Two keys: S1a raft close-up (Louie + Phil tense, sharks
// circling), then S1b pull-back reveal as the Betty arrives (BOTH-30) so the
// bomber AND the little raft share the frame on the punch word "both".
const S1a = (f: number) => dolly([2.5, 1.8, 104.5], [0, 0.8, 100], pushK(f, 0, 0.0006), { fov: 42 });
const S1b = (f: number) => dolly([0, 3.5, 112], [0, 5, 100], 1, { fov: 56 });
// S2 setting: the Berlin race (tracking side view — look 2 m behind Louie so the
// rivals behind him stay in frame), the handshake, the airfield (camera looks UP
// so the Zero AND Super Man share the frame). NOTE: LEMON (1715) falls in shot 3
// — the "lemon" Green Hornet IS the diving plane in S3a, so there is no S2d key.
const S2a = (f: number) => { // TRACKING: the camera glides +x WITH Louie (same 48 m as louieRunAt)
  const u = smooth((f - RACE0) / (RACE1 - RACE0));
  const x = -24 + 48 * u;
  return dolly([x, 2.0, 5.5], [x - 2, 1.1, 0], 1, { fov: 38 });
};
const S2b = (f: number) => dolly([1, 2.0, -6.5], [1, 1.2, -12], pushK(f, HITLER, 0.001), { fov: 42 });
const S2c = (f: number) => dolly([80, 2, 26], [82, 8, 0], pushK(f, NAURU, 0.0006), { fov: 56 });
// S3 action: the Hornet dive (tracking camera follows the plane down — it starts
// 32 m off so the 12 m plane never fills the frame), the crash wide (splash +
// raft both in frame), the raft close-up, the Kwajalein beach
const S3a = (f: number) => { // TRACKING the dive: camera holds a fixed offset from the Hornet
  const u = crashU(f);
  const px = -30 + 48 * u, py = 26 - 25 * u, pz = 70 + 36 * u;
  return dolly([px - 10, 6, pz + 22], [px, py, pz], 1, { fov: 50 });
};
const S3b = (f: number) => dolly([9, 12, 135], [9, 0, 100], pushK(f, CRASH, 0.0006), { fov: 50 }); // HIGH wide: the 20 m plane at 17 m filled the frame from y=5 — from y=12 the plane + splash + rafts all fit, and the far-shore clutter drops toward the top edge
const S3c = (f: number) => dolly([5, 2.2, 107], [0, 1.0, 100], pushK(f, CRASH + 60, 0.0006), { fov: 44 });
const S3d = (f: number) => dolly([-73, 2.2, 47], [-79, 1.2, 41], pushK(f, DAY47, 0.0008), { fov: 46 });
// S4 snap: Kwajalein solitary (Ofuna yard), Ofuna roll call, Naoetsu roll call
// (camera 1.5 m behind the (0,-110) barrack, looking away from it), the beam
// close-up (camera from the south — the barrack is behind the camera)
const S4a = (f: number) => dolly([-62, 2.0, -61.5], [-61, 1.0, -56], pushK(f, SNAP, 0.001), { fov: 44 }); // FIX 4 Des 2026 (render run 47162386213): camera was SOUTH of the Ofuna barrack (-66,-54; z -56..-52) looking north straight through it — the barrack wall filled the frame for the whole solitary shot (f3237-3714, t 107.9-123.8 s, brown wall). Moved NORTH of the barrack so Louie (sitting against its north face at (-62,-56)) + the nearest guard are visible; dolly pushes in 5.6 m -> ~3.5 m. V2: first fix put the look at x=-60.5, which pushed Louie (x=-62, west = screen-right when facing south) half out of the right frame edge — look moved to x=-61 so Louie sits right-of-centre, whole, with the guard (x=-58) at frame left.
const S4b = (f: number) => dolly([-60, 3, -52], [-60, 1.2, -60], pushK(f, OFUNA_W, 0.0008), { fov: 48 });
const S4c = (f: number) => dolly([0, 3, -113.5], [0, 1.2, -120], pushK(f, BIRD, 0.0008), { fov: 48 });
const S4d = (f: number) => dolly([0.5, 2.0, -114], [0, 1.5, -119], pushK(f, BEAM, 0.001), { fov: 46 }); // fov 46 (was 42): the Bird + POWs must fit beside Louie
// S5 deadpan: Naoetsu yard from the SOUTH (camera at z=-121 — the (0,-110)
// barrack is 11 m behind the subjects, never between camera and Louie)
const S5a = (f: number) => dolly([0, 2.0, -121], [0, 1.3, -116], pushK(f, LUCKILY, 0.0015), { fov: 44 });
const S5b = (f: number) => dolly([0.5, 2.0, -121], [0.5, 1.3, -115.5], pushK(f, UNLUCKILY, 0.0015), { fov: 44 });
// S6 explanation: the raft at dawn, then the Naoetsu roll call (same camera as S4c)
const S6a = (f: number) => dolly([4, 2.2, 106.5], [0, 1.0, 100], pushK(f, EXPLAIN, 0.0006), { fov: 44 });
const S6b = (f: number) => dolly([0, 3, -113.5], [0, 1.2, -120], pushK(f, SUNRISE, 0.0008), { fov: 48 });
// S7 consequence (golden): the homecoming walk (tracking +x WITH Louie), the
// revival tent, the torch walk on the track (same tracking grammar as the race)
const S7a = (f: number) => { // TRACKING: the camera glides +x WITH Louie (same 22 m as louieHomeAt)
  const u = smooth((f - CONSEQ) / (GRAHAM - CONSEQ));
  return dolly([-12 + 22 * u, 2.5, -153], [-10 + 22 * u, 1.3, -160], 1, { fov: 46 });
};
const S7b = (f: number) => dolly([16, 2.5, -146], [21, 1.3, -154], pushK(f, GRAHAM, 0.0008), { fov: 46 });
const S7c = (f: number) => { // TRACKING: the camera glides +x WITH old Louie (same 20 m as louieTorchAt)
  const u = smooth((f - TORCH) / (CALLBACK - TORCH));
  const x = -15 + 20 * u;
  return dolly([x, 2.2, 5.5], [x - 2, 1.2, 0], 1, { fov: 38 });
};
// S8 callback (golden): the stadium wide, then a slow lateral glide past the track
const S8a = (f: number) => dolly([0, 4, 14], [0, 1.5, 0], pushK(f, CALLBACK, 0.0006), { fov: 54 });
const S8b = (f: number) => { // slow lateral glide past the track (14 m over 135 f)
  const u = smooth((f - (CALLBACK + 300)) / 135);
  return dolly([-8 + 14 * u, 2.4, 6], [-6 + 14 * u, 1.4, 0], 1, { fov: 48 });
};

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 90, dur: 30, s: S1b }, // glide (not cut): pull-back reveal as the Betty arrives
  ],
  2: [
    { f: SETTING, s: S2a },
    { f: HITLER, cut: true, s: S2b }, // hard cut: race -> the handshake
    { f: NAURU, cut: true, s: S2c }, // hard cut: stands -> the airfield, Zero attacks
  ],
  3: [
    { f: ACTION, s: S3a },
    { f: CRASH, cut: true, s: S3b }, // hard cut: the dive -> the crash wide
    { f: CRASH + 60, cut: true, s: S3c }, // hard cut: splash -> the raft close-up
    { f: DAY47, cut: true, s: S3d }, // hard cut: the raft -> the Kwajalein beach
  ],
  4: [
    { f: SNAP, s: S4a },
    { f: OFUNA_W, cut: true, s: S4b }, // hard cut: solitary -> the Ofuna roll call
    { f: BIRD, cut: true, s: S4c }, // hard cut: Ofuna -> the Naoetsu roll call, the Bird
    { f: BEAM, cut: true, s: S4d }, // hard cut: roll call -> the beam close-up
  ],
  5: [
    { f: DEADPAN, s: S5a },
    { f: UNLUCKILY, cut: true, s: S5b }, // hard cut: smile -> face falls (record scratch)
  ],
  6: [
    { f: EXPLAIN, s: S6a },
    { f: SUNRISE, cut: true, s: S6b }, // hard cut: the raft at dawn -> the camp roll call
  ],
  7: [
    { f: CONSEQ, s: S7a },
    { f: GRAHAM, cut: true, s: S7b }, // hard cut: the street -> the revival tent
    { f: TORCH, cut: true, s: S7c }, // hard cut: the tent -> the torch walk
  ],
  8: [
    { f: CALLBACK, s: S8a },
    { f: CALLBACK + 300, dur: 28, s: S8b }, // lateral glide past the track
  ],
};

// impact kicks: the hook punch on "both" (148f), the crash (1924f), the
// 37-minutes beat (4659f), the final word "unbroken" (8212f).
// Flip sign every frame, decay over 7 f each.
const KICKS: [number, number][] = [
  [BOTH / FPS, 0.4],
  [CRASH / FPS, 0.5],
  [THIRTYSEVEN / FPS, 0.4],
  [UNBROKEN / FPS, 0.4],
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
