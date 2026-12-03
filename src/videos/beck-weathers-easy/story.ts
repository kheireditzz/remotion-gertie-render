// Timeline of the Beck Weathers short — "They Left Him for Dead on Everest.
// Then He Walked Back." (Video 47, True Toon Tales).
// Vertical 9:16, 720x1280, 30 fps, 2311 frames (77.016 s voice, words.json:
// ~/cartoon-shorts-10/beck-weathers/voice/words.json, 278 words, Casper EN speed 150).
// Shots timed to the voice words; camera grammar from the bridge short: continuous
// slow push-ins (creeping holds), smootherstep glides 24-32 f, big reframes are cuts,
// impacts are 7-frame kicks that flip sign every frame, no hand-held float, no
// whip-pans. Every visual reaction lands 0-3 frames before its word.
//
// KUALITAS REFERENSI — VIDEO ES PUTER (Kondo, 2 Des 2026): round smooth shapes
// (round snow-capped mountain, big round character heads + full round bodies),
// characters BIG in frame (medium/close-up dominant, 60-70% frame height), warm
// soft light, harmonious palette, cameras wide -> medium -> close-up -> cutaway ->
// high angle -> golden hour. No sharp boxes, no facets.
//
// WORLD LAYOUT (metres, y=0 snow ground, front faces +z):
// - The snow slope at the origin: Beck is left in the snow at (0,0,0); the snow
//   trail climbs from (4,0,8) up to the Balcony at (-6,0,-18).
// - Camp IV (South Col) at (0,0,-34): a cluster of MANY small orange/yellow tents.
// - The big round snow-capped Everest peak behind at (0,0,-110), ridge hills ring
//   the horizon; prayer-flag lines at x=+/-10, z=-10..-30; MANY rounded grey
//   boulders; 8 small memorial stones at (-14,0,-26).
// - The callback (S8) is at base/home staging (8,0,-8): Beck holds his book
//   "Left for Dead" and tells the crowd, golden light.
// Camera safety (Video 17 lesson): every rock/tent/pole/prop stands >= 5 m from
// every camera path — enforced at build time in world.ts (camClear) and verified by
// ~/workspace/cartoon-shorts-10/beck-weathers/check-clearance.py.
//
// RIG CHECK (every script action: BISA, or "Stage it as" — skill 3d-video-studio):
// - "went blind" -> Beck gropes forward, hands out, eyes closed (dazed) — BISA.
// - "storm hit / white-out" -> snow particles + white fog + wind (world effect) — BISA.
// - "left in the snow / hypothermic coma" -> Beck sits in the snow, half-buried in
//   a snow drift (sitOn + drift prop) — STAGE IT AS (rig cannot lie prone).
// - "stood up and walked into Camp Four" -> sit -> stand at "stood", then walk
//   cycle + forward translate down the slope to the tents — BISA (walk, no treadmill).
// - "rescuers dragged two back" -> 2 rescuers walk forward dragging 2 seated
//   climbers behind them — BISA.
// - "found him and Yasuko Namba, barely alive — and left them" -> second team
//   stands over the two seated climbers, then walks away — BISA.
// - "his wife Peach had already been told he was" -> a climber at camp with the
//   radio crate + grave faces (no literal phone call) — STAGE IT AS.
// - "frozen body slows down, like a phone battery in the cold" -> cutaway: Beck
//   half-buried in snow beside a big simple battery prop, charge bar low — BISA.
// - "the sun warmed him, and he woke up" -> sun disc rises, Beck stirs (sit ->
//   head up, eyes open) — BISA.
// - "frostbite took his right hand, his left fingers, and his nose" -> close-up,
//   Beck pained, hand clutched to his chest (dark staging, not graphic) — STAGE IT AS.
// - "Eight climbers died" -> 8 small memorial stones on the slope — BISA (world prop).
// - "wrote Left for Dead" -> Beck holds the book (prop "paper") — BISA.
//
// TABEL KONTINUITAS (every change happens ON SCREEN in the named setup):
// - Beck's eyes: open (S1-S2) -> CLOSED / blind (S3 on, never magically healed).
// - Snow on Beck: clean (S1-S3) -> piling up, half-buried (S4-S6) -> falls away as
//   he stands (S7) -> clean again, book in hand (S8).
// - Camp IV tents: visible far below since S2 -> Beck reaches them (S7).
// - Storm: blizzard (S1 hook) -> clear climb (S2) -> full storm (S3) -> easing
//   morning snow (S4-S5) -> clear, sun rises (S6) -> clear day (S7) -> golden (S8).
// - Beck's hands: whole (S1-S6) -> frostbitten staging (S7b close-up).
export const FPS = 30;
export const TOTAL = 2311;
export const D0 = 0; // snow ground (m)
export const BECK_HOOK: V3 = [0, 0, 0]; // Beck's hook close-up / left-in-snow spot
export const BECK_SNOW: V3 = [0, 0, 0]; // where Beck is left in the snow
export const BALCONY: V3 = [-6, 0, -18]; // the Balcony (27,000 ft) — Beck waits, blind
export const CAMP: V3 = [0, 0, -34]; // Camp IV (South Col) — tent cluster centre
export const TRAIL_START: V3 = [4, 0, 8]; // climb trail start (low on the slope)
export const TRAIL_END: V3 = [-4, 0, -14]; // climb trail end (high, near the Balcony)
export const MEMORIAL: V3 = [-14, 0, -26]; // 8 memorial stones on the slope
export const YASUKO: V3 = [1.6, 0, -0.6]; // Yasuko Namba, seated beside Beck
export const RADIO: V3 = [5, 0, -31]; // radio staging at camp (climber + crate)
export const BOOK_SPOT: V3 = [8, 0, -8]; // callback: Beck with his book, golden light
export const PEAK: V3 = [0, 0, -110]; // the big round snow-capped Everest peak
export const ENDCARD_START = 2161; // last 5 s: Subscribe + Like + Share (visual only)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- story beats (frames at 30 fps, from words.json) ----------------
export const THE = 0;         // "The" 0.00 s — hook punch word
export const STOOD = 23;      // "stood" 0.76 s
export const BLIZZARD = 38;   // "blizzard" 1.26 s
export const EVEREST = 51;    // "Everest" 1.70 s
export const WALKED = 68;     // "walked" 2.26 s
export const BLIND1 = 92;     // "blind." 3.06 s — end of the hook line
export const BECK = 121;      // "Beck" 4.02 s — start of the setting
export const BECAUSE = 180;   // "because" 6.00 s
export const MAY = 270;       // "May" 9.00 s
export const WORLD = 361;     // "world." 12.04 s
export const HIGH = 383;      // "High" 12.76 s — start of the action
export const BLIND2 = 419;    // "blind." 13.98 s — Beck goes blind
export const BALCONY_W = 607; // "Balcony" 20.22 s — Hall tells him to wait
export const STORM = 673;     // "storm" 22.42 s — THE STORM HITS
export const WINDS = 701;     // "Winds" 23.38 s
export const SEVENTY = 713;   // "70" 23.78 s
export const SIXTY = 749;     // "60" 24.98 s
export const ELEVEN = 787;    // "11" 26.22 s — white-out, climbers lost
export const WHITE = 820;     // "white" 27.34 s
export const CAMPW = 861;     // "camp." 28.70 s
export const BY = 882;        // "By" 29.40 s — start of the snap
export const MORNING = 894;   // "morning," 29.80 s
export const RESCUERS = 959;  // "Rescuers" 31.98 s — the drag begins
export const LEFT = 1021;     // "left" 34.02 s — Beck left in the snow
export const HOURS = 1060;    // "Hours" 35.32 s
export const YASUKO_W = 1115; // "Yasuko" 37.18 s — the second team finds them
export const DEAD = 1195;     // "dead." 39.84 s — left for dead
export const LUCKILY = 1223;  // "Luckily," 40.76 s — start of the deadpan
export const UNLUCKILY = 1283; // "Unluckily," 42.78 s
export const PEACH = 1307;    // "Peach" 43.56 s
export const WAS = 1344;      // "was." 44.80 s
export const HERE = 1366;     // "Here" 45.54 s — start of the explanation
export const FROZEN = 1408;   // "frozen" 46.92 s
export const PHONE = 1454;    // "phone" 48.48 s — the battery analogy
export const SUN = 1627;      // "sun" 54.24 s — the sun warms him
export const WOKE = 1655;     // "woke" 55.18 s — he wakes up
export const BLIND3 = 1667;   // "Blind" 55.56 s — start of the consequence
export const STOOD2 = 1711;   // "stood" 57.04 s — Beck STANDS UP
export const WALKED2 = 1730;  // "walked" 57.68 s
export const CAMP4 = 1743;    // "Camp" 58.10 s — into Camp Four
export const LIVED = 1790;    // "lived," 59.68 s
export const FROSTBITE = 1808; // "Frostbite" 60.26 s — the frostbite close-up
export const EIGHT = 1909;    // "Eight" 63.64 s — the memorial stones
export const ROB = 1968;      // "Rob" 65.60 s
export const HALL = 1975;     // "Hall." 65.82 s
export const BECK2 = 2003;    // "Beck" 66.76 s — start of the callback
export const HOME = 2012;     // "home," 67.06 s
export const LEFT2 = 2033;    // "Left" 67.76 s — the book
export const MOUNTAIN = 2107; // "mountain" 70.22 s
export const FINISHED = 2127; // "finished," 70.90 s
export const DISAGREED = 2161; // "disagreed." 72.02 s — end card starts here
export const SO = 2191;       // "So" 73.02 s
export const REMEMBER = 2239; // "remember" 74.64 s
export const CAMP5 = 2286;    // "camp." 76.20 s — the last word (ends 76.42 s)

// ---------------- beat boundaries (frames) ----------------
// Hook 0-121 | Setting 121-383 | Action 383-882 | Snap 882-1223 |
// Deadpan 1223-1366 | Explanation 1366-1667 | Consequence 1667-2003 |
// Callback 2003-2311

// ---------------- animated world state (0..1, no pop-in anywhere) ----------------
/** white-out flash starts: the storm hits (673) and the white-out swallows the
 *  lost climbers (787). Capped at 0.8 so the scene stays visible — never a
 *  pure-white frame (a full-white frame reads as a glitch). */
export const FLASHES = [STORM, ELEVEN];
/** white flash opacity for frame f (4-frame decay after each flash start) */
export const flashAt = (f: number): number => {
  let a = 0;
  for (const s of FLASHES) {
    const n = f - s;
    if (n >= 0 && n < 4) a = Math.max(a, [0.8, 0.6, 0.35, 0.15][n]);
  }
  return a;
};
/** storm strength 0..1: blizzard in the hook, clear climb, full storm from the
 *  hit, easing to light morning snow, gone by the explanation. */
export const stormU = (f: number): number => {
  if (f < 121) return 1; // hook: full blizzard from frame 0
  if (f < 383) return 0.25 * (1 - smooth((f - 121) / 60)) + 0.05; // setting: light snow, clearing
  if (f < 673) return 0.05; // the climb before the storm: nearly clear
  if (f < 703) return 0.05 + 0.95 * smooth((f - 673) / 30); // the storm hits
  if (f < 882) return 1; // full storm through the action
  if (f < 960) return 1 - 0.85 * smooth((f - 882) / 78); // morning: easing
  if (f < 1223) return 0.15; // light morning snow
  if (f < 1366) return 0.15 * (1 - smooth((f - 1223) / 143)); // clearing
  return 0; // explanation on: clear, the sun is coming
};
/** snowfall density 0..1 (drives the snow-particle count): always some snow in
 *  the air on Everest, heaviest in the storm. */
export const snowU = (f: number): number => {
  const s = stormU(f);
  if (f < 121) return 1;
  if (f < 383) return 0.3;
  return Math.max(0.08, s);
};
/** Beck rises out of the snow in the hook (f 0-60): y from -0.55 (buried to the
 *  chest in the drift) to 0 (standing), smooth — no pop. */
export const beckRiseAt = (f: number): { y: number; buried: number } => {
  const u = smooth(f / 60);
  return { y: -0.55 * (1 - u), buried: 1 - u };
};
/** Beck + 2 teammates climb FORWARD along the snow trail in S2b (240-383f) */
export const beckClimbAt = (f: number, k: number): { x: number; z: number; moving: boolean } => {
  const u = smooth((f - (240 + k * 12)) / 110);
  return { x: 4 - k * 1.5 - 8 * u, z: 8 - k * 1.0 - 22 * u, moving: u < 0.995 };
};
/** Beck stands up and WALKS FORWARD down the slope into Camp IV in S7a
 *  (1711-1800f): from (0,0,-6) to (0,0,-30) — no treadmill. */
export const beckWalkCampAt = (f: number): { x: number; z: number; moving: boolean } => {
  const u = smooth((f - STOOD2) / 90);
  return { x: 0, z: -6 - 24 * u, moving: u < 0.995 };
};
/** in S4b the rescuers DRAG two climbers forward toward camp (959-1021f) */
export const dragAt = (f: number, k: number): { x: number; z: number; moving: boolean } => {
  const u = smooth((f - (RESCUERS + k * 10)) / 60);
  return { x: 4 - k * 2.5 - 4 * u, z: -22 - k * 1.5 - 9 * u, moving: u < 0.995 };
};
/** in S4c the second team WALKS AWAY from Beck + Yasuko (1115-1185f) */
export const walkAwayAt = (f: number, k: number): { x: number; z: number; moving: boolean } => {
  const u = smooth((f - (YASUKO_W + k * 10)) / 70);
  return { x: 2 + k * 1.8 + 6 * u, z: -2 - k * 1.0 - 10 * u, moving: u < 0.995 };
};

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night" | "silver";
export type Crowd = "hook" | "setting" | "action" | "snap" | "deadpan" | "explain" | "consequence" | "callback";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 121, light: "silver", crowd: "hook", tau: (t) => t },        // hook: STOP SCROLL — Beck rises out of the snow in the blizzard
  { id: 2, a: 121, b: 383, light: "day", crowd: "setting", tau: (t) => t },      // setting: the slope wide, then the climb forward
  { id: 3, a: 383, b: 882, light: "silver", crowd: "action", tau: (t) => t },    // action: blind at the Balcony, the storm, the white-out
  { id: 4, a: 882, b: 1223, light: "day", crowd: "snap", tau: (t) => t },         // snap: left in the snow, the drag, found and left again
  { id: 5, a: 1223, b: 1366, light: "day", crowd: "deadpan", tau: (t) => t },     // deadpan: luckily alive — unluckily, Peach was told
  { id: 6, a: 1366, b: 1667, light: "day", crowd: "explain", tau: (t) => t },     // explanation: the frozen-body / phone-battery cutaway, sunrise
  { id: 7, a: 1667, b: 2003, light: "day", crowd: "consequence", tau: (t) => t }, // consequence: the walk into Camp IV, frostbite, the memorial
  { id: 8, a: 2003, b: TOTAL, light: "golden", crowd: "callback", tau: (t) => t }, // callback: Beck with his book, golden light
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
// S1 hook — STOP SCROLL. S1a: close-up of Beck RISING out of the snow in the
// blizzard, frozen face, eyes closed, snow blowing. S1b (hard cut at f=60): a
// slightly wider shot of him standing in the white-out. NO calm mountain shot.
const S1a = (f: number) => dolly([0.6, 1.7, 4.6], [0, 1.6, 0], pushK(f, 0, 0.0015), { fov: 44 });
const S1b = (f: number) => dolly([2.2, 2.6, 9.5], [0, 1.3, 0], pushK(f, 60, 0.0012), { fov: 48 });
// S2 setting: the Everest slope wide (mountain, tents of Camp IV far below, other
// climbers), then Beck + teammates climb FORWARD along the snow trail, the camera
// TRACKING alongside them — profile, big, with the slope + peak behind them
const S2a = (f: number) => dolly([3.5, 6, 24], [3, 1, -6], pushK(f, 121, 0.001), { fov: 50 });
const S2b = (f: number) => { const p = beckClimbAt(f, 0); return dolly([p.x + 2.5, 2.2, p.z + 7.5], [p.x, 1.2, p.z], pushK(f, 240, 0.0012), { fov: 46 }); };
// S3 action — three cuts. S3a: Beck goes blind at the Balcony (hands out, groping,
// dazed). S3b: the storm hits — wide white-out. S3c: 11 climbers lost near camp,
// huddled, tents barely visible through the snow.
const S3a = (f: number) => dolly([-3, 1.9, -11.5], [-6, 1.4, -18], pushK(f, 383, 0.0015), { fov: 44 });
const S3b = (f: number) => dolly([-11, 4.5, 4], [-4, 2, -20], pushK(f, 673, 0.001), { fov: 50 });
const S3c = (f: number) => dolly([3, 3, -16], [0, 1, -33], pushK(f, 787, 0.0012), { fov: 48 });
// S4 snap — three cuts. S4a: morning — Beck too weak, sitting in the snow.
// S4b: rescuers drag two climbers forward to camp. S4c: the second team finds
// Beck + Yasuko barely alive, then walks away, leaving them.
const S4a = (f: number) => dolly([1.4, 1.5, 3.6], [0, 0.9, 0], pushK(f, 882, 0.0015), { fov: 44 });
const S4b = (f: number) => dolly([2, 2.6, -19], [1, 1, -29], pushK(f, 959, 0.0012), { fov: 48 });
const S4c = (f: number) => dolly([-2.5, 1.9, 5.5], [0, 1, 0], pushK(f, 1115, 0.0015), { fov: 46 });
// S5 deadpan: "Luckily" — Beck still breathing in the snow, close-up (S5a), then
// "Unluckily" — cut to the radio staging at camp: a climber with the radio,
// grave faces (S5b)
const S5a = (f: number) => dolly([0.5, 1.5, 3.4], [0, 1.1, 0], pushK(f, 1223, 0.0018), { fov: 44 });
const S5b = (f: number) => dolly([4, 1.9, -26.5], [5, 1.2, -31], pushK(f, 1283, 0.0012), { fov: 46 });
// S6 explanation: the cutaway — Beck half-buried in snow beside the big battery
// prop (S6a), then the sun rises and Beck stirs (S6b)
const S6a = (f: number) => dolly([2.0, 2.0, 5.8], [0, 0.9, 0], pushK(f, 1366, 0.0012), { fov: 42 });
const S6b = (f: number) => dolly([-6, 3.2, 10], [0, 2, -4], pushK(f, 1627, 0.001), { fov: 50 });
// S7 consequence — three cuts. S7a: Beck stands up and WALKS FORWARD down the
// slope into Camp IV, camera tracking. S7b: the frostbite close-up at camp.
// S7c: the 8 memorial stones on the slope.
const S7a = (f: number) => { const p = beckWalkCampAt(f); return dolly([p.x + 2.5, 2.2, p.z + 7.5], [p.x, 1.2, p.z], pushK(f, 1667, 0.0012), { fov: 46 }); };
const S7b = (f: number) => dolly([-2.5, 1.6, -25.5], [0, 1.3, -30], pushK(f, 1808, 0.0018), { fov: 44 });
const S7c = (f: number) => dolly([-9, 2.6, -18], [-14, 1, -26], pushK(f, 1909, 0.0012), { fov: 46 });
// S8 callback — golden light: Beck with his book at base, the crowd around him
// (S8a), then his smiling close-up at "disagreed / remember" (S8b)
const S8a = (f: number) => dolly([9.5, 1.9, -1.5], [8, 1.3, -8], pushK(f, 2003, 0.0015), { fov: 46 });
const S8b = (f: number) => dolly([8.5, 1.6, -3.5], [8, 1.5, -8], pushK(f, 2191, 0.0018, 0.004, 30), { fov: 44 });

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 60, cut: true, s: S1b }, // hard cut at 2 s: the rising close-up -> the wider white-out (no swoop)
  ],
  2: [
    { f: 121, s: S2a },
    { f: 240, dur: 30, s: S2b },
  ],
  3: [
    { f: 383, s: S3a },
    { f: 673, cut: true, s: S3b },
    { f: 787, cut: true, s: S3c },
  ],
  4: [
    { f: 882, s: S4a },
    { f: 959, cut: true, s: S4b },
    { f: 1115, cut: true, s: S4c },
  ],
  5: [
    { f: 1223, s: S5a },
    { f: 1283, cut: true, s: S5b },
  ],
  6: [
    { f: 1366, s: S6a },
    { f: 1627, cut: true, s: S6b },
  ],
  7: [
    { f: 1667, s: S7a },
    { f: 1808, cut: true, s: S7b },
    { f: 1909, cut: true, s: S7c },
  ],
  8: [
    { f: 2003, s: S8a },
    { f: 2191, cut: true, s: S8b },
  ],
};

// impact kicks: the storm hits (673f), the white-out swallows the lost climbers
// (787f), Beck wakes (1655f), Beck stands up (1711f).
// Flip sign every frame, decay over 7 f each.
const KICKS: [number, number][] = [
  [STORM / FPS, 0.5],
  [ELEVEN / FPS, 0.4],
  [WOKE / FPS, 0.3],
  [STOOD2 / FPS, 0.3],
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
