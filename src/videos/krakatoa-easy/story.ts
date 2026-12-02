// Timeline of the Krakatoa 1883 short — "The Loudest Sound in History Came From a Volcano."
// (Video 24, True Toon Tales).
// Vertical 9:16, 720x1280, 30 fps, 2583 frames (86.09 s voice, words.json:
// ~/cartoon-shorts-10/krakatoa/voice/words.json, 265 words, hand-fixed 2 Des 2026 — the
// VAD-dropped phrase "and it was the loudest sound ever heard in human history"
// (26.9-29.32 s) is restored: "loudest" f=821, "history." ends f=880). Shots timed to
// the voice words; camera grammar from the bridge short: continuous slow push-ins
// (creeping holds), smootherstep glides 24-32 f, big reframes are cuts, impacts are
// 7-frame kicks that flip sign every frame, no hand-held float, no whip-pans.
// Every visual reaction lands 0-3 f before its word.
//
// KUALITAS REFERENSI — VIDEO ES PUTER (Kondo, 2 Des 2026): round smooth shapes
// (sphere tree canopies, big round character heads + full round bodies, high-segment
// cylinders), characters BIG in frame (medium/close-up dominant, 60-70% frame height),
// warm soft light, harmonious palette, a CLEAN pressure-cooker cutaway (like the es
// puter bucket), cameras wide -> medium -> close-up -> cutaway -> high angle ->
// blood-red sunset. No sharp boxes, no facets.
//
// WORLD LAYOUT (metres, y=0 sea level, front faces +z):
// - Krakatoa island at (0,0,-45): cone ~20 m tall, crater, ash column above it.
// - The Sunda Strait: sea plane everywhere; the steamship at (-14,0,-22), fishing
//   boats scattered, Sumatra coast far side at z=-75 with houses + palms.
// - Java coast (foreground, south): beach + grass hill at z +6..+40, the coastal
//   village at z +10..+22 (MANY houses, palms), the hill top at z +30 where the
//   villagers run UPHILL to safety.
// - The scientist's desk + barograph at (30,0,14), village east end.
// - The pressure-cooker cutaway table at (-28,0,16), village west end; the globe
//   with the pressure-wave rings on a stand at (-20,0,16).
// Camera safety (Video 17 lesson): every palm trunk stands >= 5 m from every camera
// path and >= 2.5 m from every look-ray — palms live at z <= 12 or z >= 26, cameras
// at z 20-34 look over them, never through them. Verified by
// ~/cartoon-shorts-10/krakatoa/check-clearance.py.
//
// RIG CHECK (every script action: BISA, or "Stage it as" — skill 3d-video-studio):
// - Hook: close-up of the volcano exploding + giant ash column + fire, from frame 0,
//   captain's shocked face on the ship deck in S1b — BISA (ash column = stacked smoke
//   spheres that grow; fire = orange glow cones at the crater; the captain card
//   shows "shock").
// - "For months it had rumbled and smoked" — the volcano smoking, smoke rising
//   slowly — BISA (smoke puffs rise; small kicks).
// - "Four huge explosions ripped through the island" — four flashes + the ash column
//   growing with each blast — BISA (flash + ash scale steps at 637/695/773/821).
// - "people thought a nearby ship was firing its cannons" — the captain on the deck
//   pointing at the horizon (wave:1 arm) + the ship's cannon — BISA.
// - "Two-thirds of the island vanished, collapsing into the sea" — the cone shrinks
//   to one-third + white water bursts — BISA (cone scale.y animates at 1186).
// - "Unluckily, the sea was coming" — the tsunami wall approaches, villagers RUN
//   UPHILL — BISA (villagers walk FORWARD +z up the hill, positions translate,
//   never treadmill; the wave wall advances).
// - "Think of a pressure cooker" — CUTAWAY: big cooker on a table, lid rattling
//   then blowing off, steam bursting — BISA (cutaway clean like the ice-cream bucket).
// - "pressure wave racing around the planet" — the globe + rings circling it three
//   times — BISA (globe prop + 3 expanding rings).
// - "thirty metres high onto Java and Sumatra" — the wave hits the coast, houses
//   swept away — BISA (houses tilt + slide in the water; no gore).
// - "sunsets worldwide burned blood red" — red sky, big red sun, villagers looking
//   up — BISA (red light preset; characters look up with headTilt).
// - "remember Krakatoa" — callback echo of the hook: volcano silhouette + ash in
//   the red sunset — BISA.
// - TIDAK BISA: no finger actions, lying down, hugs, or costume changes in the
//   script — no stand-ins needed.
//
// TABEL KONTINUITAS (every change happens ON SCREEN in the named setup):
// - volcano: whole + smoking (S1 hook flash, S2) -> exploding, ash column growing
//   (S3) -> collapsing to one-third + water bursting (S4) -> small cone + caldera
//   (S5 on) -> silhouette in the red sunset (S8).
// - ash column: small in S2 -> bigger with each blast in S3 -> giant towering in S4
//   -> spreading over the sky in S7 (ash-darkened sky) -> red-lit haze in S8.
// - steamship: sailing calm in S2 -> captain pointing in S4 -> rolling in the swell
//   in S5 -> sailing away safe in S7.
// - villagers: on the beach/village in S2 -> RUNNING UPHILL in S5 (positions move
//   forward) -> safe on the hill watching the sea in S7 -> looking up at the red
//   sky in S8.
// - tsunami wall: appears on the horizon in S5 -> hits the coast in S7 (houses
//   swept) -> recedes in S8.
// - pressure cooker: whole + rattling at the start of S6 -> lid blown off + steam
//   bursting at "blew" (1723) -> only in S6.
// - barograph: needle normal in S5 -> needle jumping at "pressure wave" (1770, S6).
// - sky: bright blue S1-S5 -> grey with ash S6-S7 -> blood red S8 (sunset).
export const FPS = 30;
export const TOTAL = 2583;
export const D0 = 0; // sea level / ground (m)
export const VOLCANO: V3 = [0, 0, -45]; // Krakatoa island centre
export const SHIP: V3 = [-14, 0, -22]; // the steamship in the strait
export const VILLAGE: V3 = [0, 0, 16]; // Java coastal village centre
export const HILL: V3 = [0, 3, 30]; // the hill top the villagers run to
export const DESK: V3 = [30, 0, 22]; // scientist's desk + barograph, open plaza east end (clear of houses)
export const COOKER_TABLE: V3 = [-28, 0, 16]; // pressure-cooker cutaway table, village west end
export const GLOBE: V3 = [-20, 0, 16]; // the globe stand, next to the cooker table
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

/** ground height at z on the Java coast: flat 0.10, then the hill ramp 28 -> 36 up to 2.80.
 *  Characters' feet use this (cast.ts) so runners really climb the hill. The village
 *  plaza (z <= 28) stays flat so the desk / cooker / globe sit level. */
export const hillY = (z: number) => (z <= 28 ? 0.10 : z >= 36 ? 2.80 : 0.10 + (z - 28) * 0.3375);

// ---------------- story beats (frames at 30 fps, from words.json, 265 words) ----------------
export const BLAST = 199;        // "blast." 6.64 s — hook punch word (the eruption is already on screen)
export const KRAKATOA = 244;     // "Krakatoa," 8.12 s
export const THEN = 561;         // "Then" 18.7 s — start of the action
export const AUGUST = 595;       // "August" 19.84 s
export const BLEW = 637;         // "blew" 21.22 s — first big blast (kick + flash)
export const EXPLOSIONS = 695;   // "explosions" 23.16 s — second blast
export const BIGGEST = 754;      // "biggest" 25.12 s
export const TEN02 = 773;        // "1002," 25.76 s — the 10:02 blast (kick + flash)
export const LOUDEST = 821;      // "loudest" 27.36 s — the loudest sound ever (kick + flash)
export const HISTORY_END = 880;  // "history." ends 29.32 s — end of the action
export const BLAST2 = 899;       // "blast" 29.98 s — start of the snap
export const PERTH = 923;        // "Perth" 30.78 s
export const RODRIGUES = 1012;   // "Rodrig's" 33.74 s
export const CANNONS = 1132;     // "cannons." 37.74 s
export const VANISHED = 1186;    // "vanished" 39.54 s — the island collapses (kick)
export const COLLAPSING = 1210;  // "collapsing" 40.32 s
export const LUCKILY = 1256;     // "Luckily," 41.88 s — start of the deadpan
export const UNLUCKILY = 1365;   // "Unluckily," 45.5 s — the sea is coming (wave appears)
export const SEA_COMING = 1389;  // "sea" 46.3 s — villagers start running uphill
export const KILLER = 1450;      // "killer." 48.34 s — end of the deadpan
export const HERE = 1474;        // "Here" 49.12 s — start of the explanation
export const PRESSURE = 1522;    // "pressure" 50.74 s — the cooker lid rattles
export const COOKER = 1530;      // "cooker" 50.98 s
export const LID_JAMMED = 1552;  // "lid" 51.72 s
export const DEEP = 1598;        // "Deep" 53.26 s
export const BUILDING = 1637;    // "building" 54.56 s
export const WHEN = 1687;        // "When" 56.24 s
export const BLEW2 = 1723;       // "blew," 57.44 s — the lid BLOWS OFF (kick + steam burst)
export const WAVE = 1770;        // "wave" 58.98 s — the pressure wave rings the globe
export const PLANET = 1797;      // "planet," 59.9 s
export const THREE = 1817;       // "three" 60.58 s
export const COLLAPSE = 1865;    // "collapse" 62.18 s — start of the consequence
export const WALL = 1888;        // "wall" 62.92 s
export const METERS = 1904;      // "30" 63.46 s — the wave hits the coast (houses swept)
export const VILLAGES = 2018;    // "villages" 67.28 s
export const DIED = 2108;        // "died," 70.28 s
export const DROWNED = 2141;     // "drowned." 71.38 s
export const ASH = 2175;         // "ash" 72.5 s
export const DEGREE = 2240;      // "degree" 74.68 s
export const YEARS = 2262;       // "years." 75.4 s — end of the consequence
export const FOR = 2289;         // "For" 76.3 s — start of the callback
export const SUNSETS = 2320;     // "sunsets" 77.32 s — the red sky
export const WORLDWIDE = 2329;   // "worldwide" 77.62 s
export const BLOOD = 2356;       // "blood" 78.52 s
export const RED = 2363;         // "red." 78.76 s
export const SO = 2387;          // "So" 79.58 s
export const REMEMBER = 2446;    // "remember" 81.52 s
export const KRAKATOA2 = 2454;   // "Krakatoa," 81.8 s
export const LOUDEST2 = 2487;    // "loudest" 82.9 s
export const BANG = 2498;        // "bang" 83.28 s
export const WORLD_END = 2566;   // "world." ends 85.52 s — the last word

// ---------------- beat boundaries (frames) ----------------
// Hook 0-223 | Setting 223-561 | Action 561-899 | Snap 899-1256 |
// Deadpan 1256-1474 | Explanation 1474-1862 | Consequence 1862-2289 | Callback 2289-2583

// ---------------- animated world state (0..1, no pop-in anywhere) ----------------
/** the ash column scale: 0.3 smoking (S1-S2) -> steps up at each blast (637/695/773/821)
 *  to 1.0 towering (S4) -> 0.8 spreading (S7) -> 0.55 red-lit haze (S8) */
export const ashU = (f: number) => {
  let u = 0.3;
  if (f >= BLEW) u += 0.18 * smooth((f - BLEW) / 20);
  if (f >= EXPLOSIONS) u += 0.18 * smooth((f - EXPLOSIONS) / 20);
  if (f >= TEN02) u += 0.2 * smooth((f - TEN02) / 20);
  if (f >= LOUDEST) u += 0.14 * smooth((f - LOUDEST) / 20);
  if (f >= 1862) u -= 0.2 * smooth((f - 1862) / 120); // spreading + thinning in S7
  if (f >= 2289) u -= 0.25 * smooth((f - 2289) / 120); // red haze in S8
  return u;
};
/** HOOK: the eruption is ALREADY huge at frame 0 — the ash column in S1 is 0.8-1.0
 *  (not the 0.3 smoking wisp ashU gives), growing to full over the first 3 s.
 *  world.ts uses max(ashU, hookAshU) in shot 1 only, so S2 keeps its small smoking
 *  column (the cut at f=223 absorbs the size change). */
export const hookAshU = (f: number) => 0.8 + 0.2 * smooth(f / 90);
/** explosion fire flash: spikes at each blast, decays over ~15 f */
export const fireU = (f: number) => {
  let u = 0;
  for (const t0 of [BLEW, EXPLOSIONS, TEN02, LOUDEST]) {
    const d = f - t0;
    if (d >= 0 && d < 18) u = Math.max(u, 1 - d / 18);
  }
  // HOOK FLASH: the eruption bursts at frame 0 — full flash decaying over the first 45 f
  if (f < 45) u = Math.max(u, 1 - f / 45);
  // a low simmering glow in the hook + setting (the volcano is already erupting)
  if (f < 561) u = Math.max(u, 0.25 + 0.1 * Math.sin(f * 0.08));
  return u;
};
/** the island collapse: cone scale.y 1 -> 0.35 from "vanished" (1186) over 50 f */
export const collapseU = (f: number) => smooth((f - VANISHED) / 50);
/** the water burst when the island collapses into the sea (1186-1260) */
export const burstU = (f: number) => {
  if (f < VANISHED) return 0;
  const d = f - VANISHED;
  return d < 70 ? Math.sin((d / 70) * Math.PI) : 0;
};
/** the tsunami wall: appears at "Unluckily" (1365), advances -30 -> -16 in S5,
 *  then rushes -16 -> +8 in S7 (1862-2050), then recedes to -12 by S8 */
export const waveZ = (f: number) => {
  if (f < UNLUCKILY) return -60; // hidden far out at sea
  if (f < 1862) return -30 + 14 * smooth((f - UNLUCKILY) / 109);
  if (f < 2050) return -16 + 24 * smooth((f - 1862) / 188);
  return 8 - 20 * smooth((f - 2050) / 239);
};
/** the tsunami wall height: 6 m approaching -> 14 m at the coast -> 8 m receding */
export const waveH = (f: number) => {
  if (f < UNLUCKILY) return 6;
  if (f < 1862) return 6 + 4 * smooth((f - UNLUCKILY) / 109);
  if (f < 2050) return 10 + 4 * smooth((f - 1862) / 188);
  return 14 - 6 * smooth((f - 2050) / 239);
};
/** the wave is visible from "Unluckily" on (until it recedes past the horizon in S8) */
export const waveVisible = (f: number) => f >= UNLUCKILY && f < 2500;
/** villagers run FORWARD uphill (+z, from the plaza z=14 to the hill z=25) in S5,
 *  starting at "sea" (1389), each with a 12 f stagger — positions translate, never
 *  treadmill. They run up the WEST side of the plaza, clear of the swept houses. */
export const runAt = (f: number, k: number): { x: number; z: number; moving: boolean } => {
  const x0 = -27 + k * 3, z0 = 14 + (k % 3) * 2, x1 = -25 + k * 3, z1 = 25 + (k % 3) * 2;
  const u = smooth((f - (SEA_COMING + k * 12)) / 70);
  return { x: x0 + (x1 - x0) * u, z: z0 + (z1 - z0) * u, moving: u > 0.005 && u < 0.995 };
};
/** the steamship rolls in the swell from S5 on (small, smooth roll) */
export const shipRoll = (f: number) => (f >= UNLUCKILY ? Math.sin(f * 0.05) * 0.05 * smooth((f - UNLUCKILY) / 60) : 0);
/** the cooker lid rattles from "pressure" (1522) and BLOWS OFF at "blew" (1723):
 *  lidU 0 -> 1 over 20 f (flies up + spins), steam bursts 1723-1800 */
export const lidU = (f: number) => smooth((f - BLEW2) / 20);
export const lidRattle = (f: number) => (f >= PRESSURE && f < BLEW2 ? Math.sin(f * 1.1) * 0.03 : 0);
export const steamU = (f: number) => {
  if (f < BLEW2) return 0;
  const d = f - BLEW2;
  return d < 90 ? Math.sin((d / 90) * Math.PI) : 0;
};
/** the pressure-wave rings around the globe: 3 rings, staggered from "wave" (1770),
 *  each expanding over 70 f and fading out */
export const ringU = (f: number, k: number) => {
  const t0 = WAVE + k * 24;
  if (f < t0) return 0;
  return smooth((f - t0) / 70);
};
/** the barograph needle jumps when the pressure wave reaches Batavia ("wave" 1770) */
export const needleU = (f: number) => smooth((f - WAVE) / 25);
/** houses swept away when the wave hits the coast ("30" 1904): tilt + slide over 45 f */
export const sweepU = (f: number) => smooth((f - METERS) / 45);
/** the end card fades in over the last 5 s (f2433-2583), no new voice */
export const ENDCARD_AT = TOTAL - 150;
export const endcardU = (f: number) => smooth((f - ENDCARD_AT) / 15);

// ---------------- shots ----------------
export type Light = "day" | "golden" | "red";
export type Crowd = "hook" | "setting" | "action" | "snap" | "deadpan" | "explain" | "consequence" | "callback";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 223, light: "day", crowd: "hook", tau: (t) => t },        // hook: STOP SCROLL — the volcano exploding, ash column + fire, captain shocked
  { id: 2, a: 223, b: 561, light: "day", crowd: "setting", tau: (t) => t },   // setting: the strait wide — smoking volcano, steamship, boats, villages
  { id: 3, a: 561, b: 899, light: "day", crowd: "action", tau: (t) => t },    // action: four explosions, ash column growing each blast, 10:02 biggest
  { id: 4, a: 899, b: 1256, light: "day", crowd: "snap", tau: (t) => t },     // snap: captain pointing at the horizon; the island collapses into the sea
  { id: 5, a: 1256, b: 1474, light: "day", crowd: "deadpan", tau: (t) => t }, // deadpan: tsunami wall approaching, villagers run uphill; scientist at the barograph
  { id: 6, a: 1474, b: 1862, light: "day", crowd: "explain", tau: (t) => t }, // explanation: THE CUTAWAY — pressure cooker lid blows off + globe with pressure wave
  { id: 7, a: 1862, b: 2289, light: "day", crowd: "consequence", tau: (t) => t }, // consequence: 30 m wave hits the coast, houses swept, ash-darkened sky
  { id: 8, a: 2289, b: TOTAL, light: "red", crowd: "callback", tau: (t) => t }, // callback: blood-red sunset worldwide + END CARD
];
/** crossfades (frames) at place/time changes; longer (18 f) at the callback echo */
export const XFADE: Record<number, number> = { 2: 8, 3: 8, 4: 8, 5: 8, 6: 8, 7: 8, 8: 18 };
export const FLASH_AT = 223;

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
// S1 hook — STOP SCROLL. The volcano is ALREADY exploding from frame 0: giant ash
// column + fire at the crater, NOT a calm sea. S1a (f 0-90): LOW close-up on the
// steamship deck — the captain BIG (60% of frame height), shocked, arm raised
// pointing at the volcano, the eruption towering directly behind him and the ash
// column filling the upper frame. The look is aimed 6.5 deg EAST of the
// volcano-captain axis (captain + volcano sit on the left third, rule of thirds)
// so the ship's funnel — 2.5 m from the lens, a black bar at the frame edge if the
// camera looks straight down the axis — stays out of frame. S1b (f 90-223, hard
// cut): THE ERUPTION close-up — fireball at the crater, the billowing ash column
// filling the upper frame, lava streaks on the cone. No ship in frame, so the
// funnel + its smoke cannot read as floating balls (the pulled-back ship framing
// made the funnel loom as a giant black pillar).
// Camera safety: palms live at z <= 12 (village) or z >= 26 (hill); S1 cameras are
// out at sea (z -12..-26), 20+ m from every palm.
const S1a = (f: number) => dolly([-15.8, 1.8, -19.0], [-9.85, 4.13, -26.69], pushK(f, 0, 0.0008), { fov: 55 }); // captain close-up, low, looking up: captain 60% of frame, crater + ash filling the top (FIX 2: look aimed 6.5 deg east — the funnel sliver is out of frame)
const S1b = (f: number) => dolly([-6, 8, -8], [0, 20, -45], pushK(f, 90, 0.0012), { fov: 50 }); // THE ERUPTION itself, close-up: fireball at the crater centre-frame, the billowing ash column filling the upper frame, lava streaks on the cone (FIX 3: was a pulled-back ship shot — the funnel loomed as a giant black pillar and its smoke read as floating balls; the captain's close-up is S1a, the eruption's close-up is S1b)
// S2 setting: the strait wide (smoking volcano, steamship, fishing boats, villages on
// both coasts, palms, clouds), then the Java village medium — houses, palms, people
const S2a = (f: number) => dolly([30, 13, 32], [0, 6, -45], pushK(f, 223, 0.0012), { fov: 50 });
const S2b = (f: number) => dolly([10, 3.2, 28], [-6, 1.5, 12], pushK(f, 380, 0.0015), { fov: 46 });
// S3 action: the volcano medium — four explosions, ash column growing with each blast;
// S3b closes in for the biggest blast at 10:02 ("loudest" 821)
const S3a = (f: number) => dolly([20, 14, -6], [0, 20, -45], pushK(f, 561, 0.0012), { fov: 50 }); // FIX 2 Des 2026: was (13,9,-22) looking at mid-cone (0,13,-45) ~27 m — the cone filled the frame, all brown slope, no crater/sky/sea (QA t=20 s). Pulled back to ~44 m, look at the crater (y=20), fov 50 — sea at the bottom, whole cone, crater + ash column + sky read
const S3b = (f: number) => dolly([14, 12, -14], [0, 20, -45], pushK(f, 760, 0.0018, 0.004, 30), { fov: 46 }); // FIX 2 Des 2026: was (6,7,-29) looking at (0,16,-45) only ~19 m — all brown slope. Pulled back to ~35 m, look at the crater — the biggest blast reads (crater + ash + lava) with sky around
// S4 snap: the captain on deck pointing at the horizon (the "cannons" he hears), then
// the island collapsing — the cone shrinking into the sea, water bursting white
const S4a = (f: number) => dolly([-6.5, 3.2, -12.5], [-14, 2.2, -22], pushK(f, 899, 0.0015), { fov: 46 }); // captain pointing
const S4b = (f: number) => dolly([24, 14, -2], [0, 12, -45], pushK(f, 1100, 0.0012), { fov: 50 }); // collapse wide — FIX 2 Des 2026: was (14,8,-20) looking at mid-cone (0,8,-45) ~29 m — all brown slope (QA t=40 s). Pulled back to ~49 m, look at mid-upper cone (y=12), fov 50 — sea + whole cone + water burst + ash column read, the collapse is visible
// S5 deadpan: the tsunami wall approaching + villagers RUNNING UPHILL (camera tracks
// from the side so the forward motion reads), then the scientist at the barograph
const S5a = (f: number) => dolly([-20, 4, 24], [2, 2, 12], pushK(f, 1256, 0.0012), { fov: 48 }); // wave + runners, side tracking
const S5b = (f: number) => dolly([26, 2.6, 28], [30, 1.2, 22], pushK(f, 1380, 0.0015), { fov: 46 }); // scientist + barograph (FIX: was (25,20) — inside a house; (24,27) was 4.5 m from the (20,29) palm)
// S6 explanation — THE CUTAWAY (like the es puter bucket): the pressure cooker in
// cross-section on the table, lid rattling then blowing off, steam bursting. S6b:
// the globe with the pressure-wave rings circling it.
const S6a = (f: number) => dolly([-28, 2.3, 20.5], [-28, 1.3, 16], pushK(f, 1474, 0.0008), { fov: 40 }); // cooker cutaway fills frame
const S6b = (f: number) => dolly([-16, 3.0, 21], [-20, 1.6, 16], pushK(f, 1680, 0.0012), { fov: 46 }); // globe + rings (FIX: was x=-14 — the glide ended 1.5 m from the swept house wall)
// S7 consequence: the 30 m wave hitting the coast (houses swept), then the villagers
// safe on the hill watching the sea under an ash-darkened sky
const S7a = (f: number) => dolly([30, 12, -32], [-5, 3, 5], pushK(f, 1862, 0.0002), { fov: 46 }); // the wave as a towering wall of water, shot from the sea — a sailboat gives it scale (reverted: the east profile put the near row houses between lens and wave; the coast + people are in S7b)
const S7b = (f: number) => dolly([-16, 3, 34], [-18, 3, 20], pushK(f, 2060, 0.0002), { fov: 46 }); // hill medium from mid-slope: villagers whole in the lower frame, houses + wave behind (FIX 4: was (-16,3,38) — on the hilltop, 0.2 m above the ground, the hill's edge hid the villagers' bodies and near grass loomed huge)
// S8 callback — blood-red sunset: villagers looking up at the red sky, the volcano
// silhouette + red sun; S8b closes in on the upturned faces as the last words land
// (the end card fades in over the last 5 s — keep faces in the upper half)
const S8a = (f: number) => dolly([0, 10, 32], [0, 5, -20], pushK(f, 2289, 0.0012), { fov: 44 }); // red sunset wide (reverted: the pulled-back (0,10,44) put a wrecked-house roof across the foreground; this framing is the clean landscape — people are in S8b)
const S8b = (f: number) => dolly([-4.75, 3, 29], [-4.75, 3.2, 18], pushK(f, 2420, 0.0002), { fov: 44 }); // upturned faces close-up, looking north through the gap between the wrecked houses (FIX 6: was z=27.5 with a punch — the creep carried the camera into the wreck's lean; slow creep, camera stays south of z=28)

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 90, cut: true, s: S1b }, // hard cut at 3 s: eruption close-up -> captain medium (no swoop)
  ],
  2: [
    { f: 223, s: S2a },
    { f: 380, cut: true, s: S2b }, // hard cut: strait wide -> village medium (a glide would sweep across the hill trees)
  ],
  3: [
    { f: 561, s: S3a },
    { f: 760, dur: 28, s: S3b },
  ],
  4: [
    { f: 899, s: S4a },
    { f: 1100, dur: 28, s: S4b },
  ],
  5: [
    { f: 1256, s: S5a },
    { f: 1380, cut: true, s: S5b }, // hard cut: runners -> scientist's desk (a glide would swoop across the village)
  ],
  6: [
    { f: 1474, s: S6a },
    { f: 1680, dur: 30, s: S6b },
  ],
  7: [
    { f: 1862, s: S7a },
    { f: 2060, cut: true, s: S7b }, // hard cut: wave wide -> hill medium (a glide would sweep past the hill palms)
  ],
  8: [
    { f: 2289, s: S8a },
    { f: 2420, cut: true, s: S8b }, // hard cut: red sunset wide -> faces close-up (keeps the end card clear)
  ],
};

// impact kicks: the four blasts (637/695/773/821 — the biggest at "loudest" 821),
// the island collapse at "vanished" (1186), the cooker lid blowing off (1723).
// Flip sign every frame, decay over 7 f each.
const KICKS: [number, number][] = [
  [BLEW / FPS, 0.4],
  [EXPLOSIONS / FPS, 0.45],
  [TEN02 / FPS, 0.5],
  [LOUDEST / FPS, 0.6],
  [VANISHED / FPS, 0.5],
  [BLEW2 / FPS, 0.5],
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
