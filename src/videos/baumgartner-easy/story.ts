// Timeline of the Felix Baumgartner 2012 short — "He Jumped From the Edge of Space —
// Faster Than Sound." (Video 36, True Toon Tales).
// Vertical 9:16, 720x1280, 30 fps, 2637 frames (87.91 s voice, words.json:
// ~/cartoon-shorts-10/baumgartner/voice/words.json, 281 words). Shots timed to the
// voice words; camera grammar from the bridge short: continuous slow push-ins
// (creeping holds), smootherstep glides 18-40 f, big reframes are cuts, impacts
// are 7-frame kicks that flip sign every frame, no hand-held float, no whip-pans.
// Every visual reaction lands 0-3 f before its word.
//
// KUALITAS REFERENSI — VIDEO ES PUTER (Kondo, 2 Des 2026): round smooth shapes
// (sphere balloon, round-canopy trees, big round character heads + full round
// bodies, high-segment cylinders), characters BIG in frame (medium/close-up
// dominant, 60-70% frame height), warm soft light, harmonious palette, CLEAN
// cutaways (here: the TWO JARS — honey vs air), cameras wide -> medium ->
// close-up -> cutaway -> high angle -> golden hour. No sharp boxes, no facets.
//
// HARUS BANYAK — DIPERKETAT (Kondo, 1 Des 2026): hangars, trees, rocks, clouds,
// PEOPLE are MANY in every scene — dense but neat; people are MANY and whole;
// renders must be PERFECT (no broken/half-missing/floating shapes); flow CLEAR
// (every shot reads in 1 s, cause -> effect visible); angles CLEAR, NEAT, SMOOTH
// (subject always clear, camera smooth, holds always creeping).
//
// HARUS NYATA / SAMA PERSIS DENGAN DUNIA NYATA (Kondo, 1 Des 2026): everything
// looks like the real world and EXACTLY like it. The BALLOON must look like the
// real Red Bull Stratos balloon (a giant white sphere, as tall as a building);
// the CAPSULE is a small white box with a door and a step; Felix wears the WHITE
// PRESSURE SUIT with a helmet; the Earth below is a big blue curve with white
// clouds; the desert is sand with rocks and scrub. Characters MOVE and look good
// (walk cycle, pointing, matching expressions) and FOLLOW THE FLOW; camera angles
// are good (subject clear, tracking shots follow the action, smooth glide,
// movement looks real). RENDER MUST MATCH (result = script + shot plan, nothing
// missing/changed/appearing on its own) and ANTI-BUG.
//
// TANPA GLITCH, TANPA BUG, TANPA GETAR (Kondo, 1 Des 2026): the final render must
// have NO glitch, bug, flicker or shake — smooth camera, stable characters, no
// black/white/frozen frames, no blinking/appearing-disappearing elements.
//
// WORLD LAYOUT (metres, y=0 desert, front faces +z):
// - Launch site at origin: concrete pad at (0,0,-8), capsule cradle there at
//   ground level; hangars ring the site at |x| 30-55; mission control consoles
//   at (0,0,6); the jars table at (0,0,12) for the S6 cutaway.
// - The CAPSULE flies at (capsuleX, capsuleY, -20): on the ground (0,2,-8) at
//   launch, rising to (0,38,-20) at altitude. The BALLOON (r=12 white sphere)
//   hangs 16 m above the capsule. The EARTH CURVE is a huge blue sphere
//   (r=300, centre (0,-262,-20), top at y=38) — the capsule sits just above it.
// - Felix falls at (0, y, -20), drifting to z=-14 for the landing; he lands at
//   (0,0,-14) and the crowd runs in from z=-8..-2.
// Camera lesson from Video 17 (D.B. Cooper v3): a tree trunk 1.3 m from the S1b
// camera swept a 98% dark-red void across the frame. Every camera path here keeps
// >= 5 m from every tree trunk AND >= 2 m from every hangar face; the high
// cameras stay in the corridor above the Earth sphere (y >= 39.5 when over it).
// Verified by ~/cartoon-shorts-10/baumgartner/check-clearance.py.
//
// RIG CHECK (every script action: BISA, or "Stage it as" — skill 3d-video-studio):
// - "stepped off a tiny ledge above the Earth" -> hook CLOSE-UP: Felix in the
//   white suit ON the capsule step from frame 0, black sky above, blue Earth
//   curve far below — BISA (capsule = 3D box + step; Felix = flat 2D card).
// - "giant balloon lifted Felix in a small capsule" -> launch site: the huge
//   round balloon above the capsule on the desert, crew + MANY spectators — BISA.
// - "climbed past the clouds, into the black edge of space" -> ascent: the
//   capsule RISES (capsuleY 2 -> 38 over S3), balloon above, clouds pass below —
//   BISA (capsuleY + balloonY animated; the light stays day for the climb).
// - "Kittinger talked him through the checklist" -> mission control: Kittinger
//   + crew at consoles, pointing at screens — BISA (stand + point).
// - "stood on the step, saluted, and jumped" -> Felix on the step, wave (salute),
//   then steps off and falls — BISA (wave pose = salute; the fall is felixPos).
// - "he spun, wild and flat, tumbling" -> freefall spin: Felix's card ROLLS a
//   full turn in-plane (spinRoll 0 -> 2 PI over ~80 f) while falling — BISA.
// - "visor had fogged up, falling blind" -> close-up: Felix face + a soft white
//   fog blob over the visor — BISA (fog = soft white Fx circle over the face).
// - "dropping a stone through honey, then through air" -> THE CUTAWAY (S6): two
//   jars on a table — a stone sinking SLOWLY in the honey jar, a stone dropping
//   FAST in the air jar — BISA (jars = 3D cylinders, honey = amber cylinder,
//   stones = small spheres animating down at different speeds).
// - "parachute opened, floated down, landing on his feet" -> red-white canopy
//   scales in above Felix (chuteU 0 -> 1 over 30 f), Felix descends slowly to
//   the desert, crowd runs to him — BISA (canopy = half-sphere; Felix y animates).
// - "curve of the Earth below him" -> callback: golden hour, Felix standing on
//   the desert looking up, Earth curve + balloon dot in the sky — BISA.
//
// REAL-LIFE CHECK + TABEL KONTINUITAS:
// - the balloon: on the ground at launch (S2) -> rising with the capsule (S3)
//   -> high above the capsule (S1/S4/S5) -> gone after the jump (S6-S8).
// - the capsule: on the desert at launch (S2) -> rising (S3) -> at altitude
//   y=38 (S1/S4) -> drifting away empty after Felix jumps (S5) -> gone (S6-S8).
// - Felix: walking to the capsule (S2) -> inside / on the step (S3) -> freefall
//   (S4) -> still falling, visor fogged (S5) -> slow descent (S6) -> under
//   parachute, landing (S7) -> standing on the desert (S8).
// - Kittinger: mission control (S1b/S3/S5) -> at the landing site cheering (S7).
// - The crowd/spectators: at the launch site (S2) -> mission control screens
//   (S1b/S5) -> running to Felix at landing (S7).
// - Story object: THE CAPSULE + BALLOON (they carry him up; the jump is the
//   story). The pressure suit is the STORY OBJECT of the explanation.
export const FPS = 30;
export const TOTAL = 2637;
export const D0 = 0; // desert level (m)
export const CAPSULE_GROUND: V3 = [0, 2, -8]; // capsule base on the launch pad
export const CAPSULE_HIGH: V3 = [0, 38, -20]; // capsule base at altitude
export const CAP_Y = 38; // altitude capsule base height (m, representing 39 km)
export const EARTH_C: V3 = [0, -262, -20]; // Earth-curve sphere centre
export const EARTH_R = 300;
export const LAND: V3 = [0, 0, -14]; // landing point
export const JARS: V3 = [0, 0, 12]; // cutaway table position
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- story beats (frames at 30 fps, from words.json) ----------------
export const BULLET = 97;        // "bullet." 3.22 s — hook punch word (Felix already on the step)
export const SOUND1 = 395;       // "sound." 13.18 s — end of the hook motive
export const THAT = 434;         // "That" 14.45 s — start of the setting
export const BALLOON = 511;      // "balloon" 17.03 s
export const CAPSULEW = 567;     // "capsule." 18.91 s
export const UP = 759;           // "up." 25.31 s — end of the setting
export const INSIDE = 786;       // "Inside," 26.21 s — start of the action
export const CHECKLIST = 864;    // "checklist." 28.79 s
export const DOOR = 919;         // "door." 30.63 s
export const NOTHING = 1051;     // "nothing." 35.03 s
export const SALUTED = 1118;     // "saluted," 37.27 s — Felix salutes on the step
export const JUMPED = 1136;      // "jumped." 37.85 s — he steps off
export const FELL = 1173;        // "fell." 39.09 s — start of the snap
export const MACH = 1313;        // "Mach" 43.75 s
export const SOUND2 = 1373;      // "sound." 45.77 s — faster than sound
export const SPUN = 1456;        // "spun," 48.53 s — the flat spin starts
export const SKY = 1514;         // "sky." 50.45 s — end of the snap
export const LUCKILY = 1546;     // "Luckily," 51.53 s — start of the deadpan
export const AGAIN = 1599;       // "again." 53.29 s — steady again
export const UNLUCKILY = 1631;   // "Unluckily," 54.35 s — visor fogged
export const VISOR = 1654;       // "visor" 55.13 s
export const SPEED = 1733;       // "speed." 57.77 s — end of the deadpan
export const SO = 1769;          // "So" 58.95 s — start of the explanation
export const SOUNDQ = 1828;      // "sound?" 60.93 s
export const HONEY = 1973;       // "honey," 65.75 s — the stone in the honey jar
export const AIRW = 2001;        // "air." 66.69 s — the stone in the air jar
export const DOWNLOW = 2036;     // "Down" 67.85 s
export const BACK = 2090;        // "back." 69.65 s
export const DOWN2 = 2163;       // "down." 72.09 s — end of the explanation
export const AFTER = 2191;       // "After" 73.03 s — start of the consequence
export const PARACHUTE = 2259;   // "parachute" 75.31 s — the canopy opens
export const OPENED = 2267;      // "opened," 75.57 s
export const DESERT = 2312;      // "desert," 77.07 s
export const FEET = 2344;        // "feet." 78.13 s — landing
export const RECORDS = 2412;     // "records." 80.39 s — end of the consequence
export const FORGOT = 2457;      // "forgot" 81.89 s — start of the callback
export const LEDGE = 2483;       // "ledge." 82.77 s
export const EARTH2 = 2518;      // "Earth" 83.93 s — the curve of the Earth
export const HOME = 2611;        // "home." 87.03 s — the last word

// ---------------- beat boundaries (frames) ----------------
// Hook 0-434 | Setting 434-786 | Action 786-1167 | Snap 1167-1546 |
// Deadpan 1546-1769 | Explanation 1769-2191 | Consequence 2191-2443 | Callback 2443-2637
// END CARD: f2487-2637 (the last 5 s, Subscribe + Like + Share over the callback)

/** the end card fades in over the last 5 s (f2487-2637), no new voice */
export const ENDCARD_AT = 2487;

// ---------------- animated world state (0..1, no pop-in anywhere) ----------------
/** the capsule base position: on the pad (S2), rising through S3, at altitude
 *  (S1 hook flash-forward, S4/S5). After the jump it drifts +x, away. */
export const capsulePos = (f: number): V3 => {
  if (f < THAT) return [CAPSULE_HIGH[0], CAPSULE_HIGH[1], CAPSULE_HIGH[2]];
  if (f < INSIDE) return [CAPSULE_GROUND[0], CAPSULE_GROUND[1], CAPSULE_GROUND[2]];
  if (f < JUMPED) {
    const u = smooth((f - INSIDE) / (JUMPED - INSIDE));
    return [
      CAPSULE_GROUND[0] + (CAPSULE_HIGH[0] - CAPSULE_GROUND[0]) * u,
      CAPSULE_GROUND[1] + (CAPSULE_HIGH[1] - CAPSULE_GROUND[1]) * u,
      CAPSULE_GROUND[2] + (CAPSULE_HIGH[2] - CAPSULE_GROUND[2]) * u,
    ];
  }
  const drift = 8 * smooth((f - JUMPED) / 400);
  return [CAPSULE_HIGH[0] + drift, CAPSULE_HIGH[1], CAPSULE_HIGH[2]];
};
/** the balloon hangs 16 m above the capsule base; it is gone after S5 */
export const balloonPos = (f: number): V3 => {
  const c = capsulePos(f);
  return [c[0], c[1] + 16, c[2]];
};
/** the balloon is visible in shots 1-5 only */
export const balloonVisible = (id: number) => id >= 1 && id <= 5;
/** the capsule is visible in shots 1-5 only (empty, drifting away, in S5) */
export const capsuleVisible = (id: number) => id >= 1 && id <= 5;

/** Felix's position. Hook: on the capsule step at altitude. S3 end: on the
 *  step, saluting, then he steps off at JUMPED. Freefall S4: y 38 -> 12.
 *  S5: y 12 -> 8 (steady, visor fogged). S6: y 8 -> 5, drifting toward the
 *  landing point. S7: under the canopy, y 5 -> 0, landing at FEET. S8: standing
 *  on the desert at the landing point. Returns { x, y, z, roll, moving }. */
export const felixPos = (f: number): { x: number; y: number; z: number; roll: number; moving: boolean } => {
  if (f < THAT) return { x: 0, y: CAP_Y + 0.15, z: -18.6, roll: 0, moving: false }; // hook: on the step
  if (f < SALUTED) return { x: 0, y: 0, z: 6, roll: 0, moving: false }; // S2/S3: on the ground / inside (cast places him)
  if (f < JUMPED) return { x: 0, y: CAP_Y + 0.15, z: -18.6, roll: 0, moving: false }; // on the step, saluting
  if (f < LUCKILY) { // S4 freefall: y 38 -> 12
    const u = smooth((f - JUMPED) / (LUCKILY - JUMPED));
    return { x: 0.5 * u, y: CAP_Y + 0.15 - 26.15 * u, z: -20 + 0.5 * u, roll: spinRoll(f), moving: true };
  }
  if (f < SO) { // S5: y 12 -> 8, steady
    const u = smooth((f - LUCKILY) / (SO - LUCKILY));
    return { x: 0.5, y: 12 - 4 * u, z: -19.5, roll: 0, moving: true };
  }
  if (f < AFTER) { // S6: y 8 -> 5, drifting toward the landing point
    const u = smooth((f - SO) / (AFTER - SO));
    return { x: 0.5 - 0.5 * u, y: 8 - 3 * u, z: -19.5 + 5.5 * u, roll: 0, moving: true };
  }
  if (f < FEET) { // S7: under the canopy, y 5 -> 0
    const u = smooth((f - AFTER) / (FEET - AFTER));
    return { x: 0, y: 5 - 5 * u, z: -14, roll: 0, moving: true };
  }
  return { x: 0, y: 0, z: -14, roll: 0, moving: false }; // landed / callback: on the desert
};
/** the flat spin: one full in-plane tumble (0 -> 2 PI) over ~80 f from SPUN,
 *  then steady again (roll returns to 0 = upright). */
export const spinRoll = (f: number) => 2 * Math.PI * smooth((f - SPUN) / 80);
/** Felix's pose: "fall" while freefalling (S4-S6), "sit" = kneeling after landing
 *  (RECORDS), "march" while walking to the capsule (cast), "stand" otherwise. */
export const felixPose = (f: number): "stand" | "march" | "sit" | "fall" => {
  if (f >= RECORDS && f < FORGOT) return "sit"; // kneeling on the desert, overcome
  if (f >= JUMPED && f < AFTER) return "fall"; // freefall / slow descent
  return "stand";
};
/** the parachute canopy: 0 before PARACHUTE, scales in over 30 f */
export const chuteU = (f: number) => smooth((f - PARACHUTE) / 30);
/** the honey-jar stones (S6 cutaway): the honey stone sinks slowly (0 -> 1 over
 *  120 f from HONEY), the air stone drops fast (0 -> 1 over 18 f from AIRW). */
export const honeyU = (f: number) => smooth((f - HONEY) / 120);
export const airU = (f: number) => smooth((f - AIRW) / 18);
/** the end card overlay: 0 before f2487, ramps in over 15 f */
export const endcardU = (f: number) => smooth((f - ENDCARD_AT) / 15);

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night";
export type Crowd = "hook" | "setting" | "action" | "snap" | "deadpan" | "explain" | "consequence" | "callback";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 434, light: "night", crowd: "hook", tau: (t) => t },        // hook: STOP SCROLL — Felix ON the capsule step above the Earth curve
  { id: 2, a: 434, b: 786, light: "day", crowd: "setting", tau: (t) => t },   // setting: Roswell launch site — balloon, capsule, crew walks in
  { id: 3, a: 786, b: 1167, light: "day", crowd: "action", tau: (t) => t },   // action: ascent — capsule rises; Kittinger on the radio; the jump
  { id: 4, a: 1167, b: 1546, light: "night", crowd: "snap", tau: (t) => t },  // snap: freefall — 843 mph, then the wild flat spin
  { id: 5, a: 1546, b: 1769, light: "night", crowd: "deadpan", tau: (t) => t }, // deadpan: steady again — unluckily, the visor fogged
  { id: 6, a: 1769, b: 2191, light: "day", crowd: "explain", tau: (t) => t }, // explanation: THE CUTAWAY — two jars: honey vs air
  { id: 7, a: 2191, b: 2443, light: "day", crowd: "consequence", tau: (t) => t }, // consequence: parachute, landing, crowd runs in
  { id: 8, a: 2443, b: TOTAL, light: "golden", crowd: "callback", tau: (t) => t }, // callback: golden hour on the desert + END CARD
];
/** crossfades (frames) at place/time changes; longer (18 f) at the callback echo */
export const XFADE: Record<number, number> = { 2: 8, 3: 8, 4: 8, 5: 8, 6: 8, 7: 8, 8: 18 };
export const FLASH_AT = 434;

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
// S1 hook — STOP SCROLL. Felix is ALREADY on the capsule step from frame 0.
// S1a: tight close-up on Felix on the step, black sky above, blue Earth curve below.
// S1b (hard cut at f=60): mission control, shocked faces watching the screens.
// S1c (hard cut at f=150): the wide — balloon + capsule + the curve of the Earth.
const S1a = (f: number) => dolly([4.2, 40.2, -12], [0, 38.8, -19.5], pushK(f, 0, 0.0008), { fov: 46 });
const S1b = (f: number) => dolly([0, 2.2, 12.5], [0, 1.3, 6], pushK(f, 60, 0.0012), { fov: 44 });
// S1c: the wide — balloon + capsule + the Earth curve below. Raised from (0,34,42):
// the old camera skimmed 1-2 m above the Earth sphere surface and its look-ray
// cleared the surface by <1 m (QA, Video 36) — a flicker/occlusion risk.
const S1c = (f: number) => dolly([0, 38, 44], [0, 40, -20], pushK(f, 150, 0.001), { fov: 55 });
// S2 setting: the launch site wide — balloon, capsule, crew walking in; then
// Felix + Kittinger walk FORWARD toward the capsule.
const S2a = (f: number) => dolly([-14, 3.5, 28], [0, 7, -10], pushK(f, 434, 0.0012), { fov: 52 });
const S2b = (f: number) => dolly([1.5, 2.2, 12], [0, 1.3, 4], pushK(f, 567, 0.0015), { fov: 44 });
// S3 action: the ascent — the camera TRACKS the rising capsule; then mission
// control (Kittinger on the radio); then the step — Felix salutes and jumps.
const S3a = (f: number) => { const c = capsulePos(f); return dolly([c[0] + 6, c[1] + 2.5, c[2] + 10], [c[0], c[1] + 1.5, c[2]], pushK(f, 786, 0.0012), { fov: 46 }); };
const S3b = (f: number) => dolly([0, 2.2, 12.5], [0, 1.3, 6], pushK(f, 919, 0.0012), { fov: 44 });
// S3c: the step — same side-shifted close-up as S1a (QA, Video 36): the old
// head-on camera let the capsule fill the frame and hide the Earth curve.
const S3c = (f: number) => dolly([4.2, 40.2, -12], [0, 38.8, -19.5], pushK(f, 1051, 0.0015), { fov: 46 });
// S4 snap: freefall — the tracking camera follows Felix down; then the spin
// close-up (the card rolls); then the wide — the tiny falling man over the Earth.
// S4c is an UP-LOOK from below Felix (QA, Video 36): the old camera at (0,w.y+6,8)
// stared straight at the [0,-55] hangar and left Felix a speck on its face;
// the site is ringed by hangars, so any level look hits one — looking up puts
// the white suit against the black sky, with the capsule above him in frame.
const S4a = (f: number) => { const w = felixPos(f); return dolly([2.5, w.y + 1.8, -12], [w.x, w.y + 1, -20], pushK(f, 1167, 0.0012), { fov: 46 }); };
const S4b = (f: number) => { const w = felixPos(f); return dolly([1.8, w.y + 1.6, -14.5], [w.x, w.y + 1, -20], pushK(f, 1373, 0.0015), { fov: 44 }); };
const S4c = (f: number) => { const w = felixPos(f); return dolly([0, w.y - 8, -14], [w.x, w.y + 1, -20], pushK(f, 1456, 0.001), { fov: 52 }); };
// S5 deadpan: the fogged-visor close-up — then mission control, relieved.
const S5a = (f: number) => { const w = felixPos(f); return dolly([1.4, w.y + 1.7, -14.8], [w.x, w.y + 1.3, -20], pushK(f, 1546, 0.0015), { fov: 44 }); };
const S5b = (f: number) => dolly([0, 2.2, 12.5], [0, 1.3, 6], pushK(f, SPEED, 0.0012), { fov: 44 });
// S6 explanation — THE CUTAWAY: the two jars on the table (honey stone sinks
// slowly, air stone drops fast) — then Felix descending slowly in blue sky.
// S6a looks DOWN at the table from 33 deg (QA, Video 36): the old near-level
// camera let the jars fill the frame and put the consoles + a hangar in the
// background; now the background is clean sand.
const S6a = (f: number) => dolly([0, 5.5, 19], [0, 0.9, 12], pushK(f, 1769, 0.0012), { fov: 44 });
const S6b = (f: number) => { const w = felixPos(f); return dolly([2.5, w.y + 1.8, -8], [w.x, w.y + 1, w.z], pushK(f, BACK, 0.001), { fov: 46 }); };
// S7 consequence: the landing — parachute + crowd running in — then the
// close-up: Felix kneeling on the desert, the crowd cheering around him.
// S7a is a side angle from the east (QA, Video 36): the old head-on camera sat
// at (1,3,-2) — right where the crowd starts running, so a runner's head filled
// the bottom of the frame — and stared straight at the [0,-55] hangar.
const S7a = (f: number) => { const w = felixPos(f); return dolly([12, 4, -6], [w.x, Math.max(1, w.y + 1), -14], pushK(f, 2191, 0.0012), { fov: 48 }); };
const S7b = (f: number) => dolly([1.2, 1.9, -8.5], [0, 1.2, -14], pushK(f, 2344, 0.0015), { fov: 44 });
// S8 callback — golden hour on the desert: Felix standing, looking up at the
// sky where he came from — then the close-up as the last words land, END CARD.
// S8a is a side angle from the east (QA, Video 36): the old camera stared
// straight at the [0,-55] hangar and left Felix tiny in the middle distance.
const S8a = (f: number) => dolly([5, 2.5, -6], [0, 1.5, -14], pushK(f, 2443, 0.0012), { fov: 52 });
const S8b = (f: number) => dolly([1.2, 2.0, -8.5], [0, 1.3, -14], pushK(f, 2518, 0.0018, 0.004, 30), { fov: 44 });

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 60, cut: true, s: S1b }, // hard cut at 2 s: the step above Earth -> mission control watching
    { f: 150, cut: true, s: S1c }, // hard cut at 5 s: control -> the wide: balloon + capsule + Earth
  ],
  2: [
    { f: 434, s: S2a },
    { f: 567, dur: 30, s: S2b },
  ],
  3: [
    { f: 786, s: S3a },
    { f: 919, cut: true, s: S3b }, // hard cut at 30.6 s: the rising capsule -> Kittinger on the radio
    { f: 1051, cut: true, s: S3c }, // hard cut: control -> the step, Felix salutes and jumps
  ],
  4: [
    { f: 1167, s: S4a },
    { f: 1373, cut: true, s: S4b }, // hard cut: the fall -> the spin close-up
    { f: 1456, cut: true, s: S4c }, // hard cut: spin -> the wide over the Earth
  ],
  5: [
    { f: 1546, s: S5a },
    { f: SPEED, cut: true, s: S5b }, // hard cut at SPEED: the fogged-visor line ends -> mission control, relieved
  ],
  6: [
    { f: 1769, s: S6a },
    { f: BACK, dur: 30, s: S6b }, // the jars -> Felix descending slowly in blue sky (split at BACK so both stones' drops stay on screen)
  ],
  7: [
    { f: 2191, s: S7a },
    { f: 2344, cut: true, s: S7b }, // hard cut: the landing -> Felix kneeling, crowd cheering
  ],
  8: [
    { f: 2443, s: S8a },
    { f: 2518, dur: 28, s: S8b },
  ],
};

// impact kicks: the hook punch on "bullet" (97f), the jump on "jumped"
// (1136f), the callback punch on "home" (2611f). Flip sign every frame, decay over 7 f.
const KICKS: [number, number][] = [
  [BULLET / FPS, 0.4],
  [JUMPED / FPS, 0.5],
  [HOME / FPS, 0.4],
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
