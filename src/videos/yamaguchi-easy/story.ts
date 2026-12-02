// Timeline of the Tsutomu Yamaguchi short — "He Survived the First Atomic Bomb —
// Then Walked Into the Second" (Video 25, True Toon Tales).
// Vertical 9:16, 720x1280, 30 fps, 2302 frames (76.73 s voice, words.json:
// ~/cartoon-shorts-10/yamaguchi/voice/words.json, 286 words). Shots timed to the voice
// words; camera grammar from the bridge short: continuous slow push-ins (creeping holds),
// smootherstep glides 24-32 f, big reframes are cuts, impacts are 7-frame kicks that
// flip sign every frame, no hand-held float, no whip-pans. Every visual reaction lands
// 0-3 f before its word.
//
// TONE: a real, tragic true story — RESPECTFUL, not cheap comedy. The deadpan
// "Luckily/Unluckily" is used sparingly and never laughs at the victims. The blasts are
// shown TASTEFULLY: blinding white light + smoke rising far away, NEVER gore, never
// burning bodies, never bloody rubble. The ending is a call for peace ("never again").
//
// KUALITAS REFERENSI — VIDEO ES PUTER (Kondo, 2 Des 2026): round smooth shapes
// (sphere tree canopies, big round character heads + full round bodies, high-segment
// cylinders), characters BIG in frame (medium/close-up dominant, 60-70% frame height),
// warm soft light, harmonious palette, a CLEAN pond cutaway (stone + ripples fading
// with distance, like the es puter bucket), cameras wide -> medium -> close-up ->
// cutaway -> high angle -> golden hour. No sharp boxes, no facets.
//
// WORLD LAYOUT (metres, y=0 ground, front faces +z):
// - Hiroshima street 1945 at the origin: road along x (-24..+30), wooden Japanese
//   houses both sides (z = +/-10), the docks + sea at x >= 34, a tanker ship at (40,0,4).
//   Yamaguchi walks +x toward the docks (z = 1), briefcase in hand.
// - The air-raid shelter at (-48,0,-28) + the train station platform at (-44,0,-18)
//   with a green passenger train along x at z = -21.
// - The Mitsubishi office INTERIOR at (42,0,-28): floor x 34..50, z -34..-22, back wall
//   z = -34 with big windows, desks, the boss's desk at (46,0,-30).
// - The pond (stone-in-pond cutaway) at (-42,0,34) with a ditch beside it at (-37,0,38).
// - The epilogue garden at (30,0,44): a wooden house, a bench, old Yamaguchi + family.
// - The mushroom cloud FAR away at (90,40,-140): visible in the S7b wide, never close.
// Camera lesson from Video 17 (D.B. Cooper v3): a tree trunk 1.3 m from the S1b camera
// swept a 98% dark-red void across the frame. Every camera path here keeps >= 5 m from
// every tree trunk — street trees at z +/-15, pond trees ring the pond but never on the
// camera (south) side, office/garden trees outside the rooms. Verified by
// ~/cartoon-shorts-10/yamaguchi/check-clearance.py.
//
// RIG CHECK (every script action: BISA, or "Stage it as" — skill 3d-video-studio):
// - "walking to the docks" -> walk cycle + translate FORWARD along the street (BUKAN
//   treadmill); the camera tracks beside him, so the ground moves past.
// - "the sky split open. A blinding flash" -> white flash overlay at 583f + Yamaguchi's
//   face looking up, shocked (S1 hook already shows him staring at the light).
// - "threw him to the ground" -> mode "fall" (S3b) + the briefcase lands on the ground
//   beside him (world prop) — then a CUT to the shelter, never a gore shot.
// - "He woke up burned... unable to see" -> STAGED AS: dissolve/cut to Yamaguchi
//   SITTING in the shelter, bandaged (white head-wrap cap), eyes closed, dazed — the
//   burn itself is never shown.
// - "rode the train home" -> Yamaguchi walks FORWARD along the platform and steps to
//   the train door (S4b); the train is a real 3D prop, he does not treadmill.
// - "walked into his office to tell his boss" -> walks FORWARD through the office door
//   (S4c), then stands telling the story, gesturing (wave arm) while the boss shakes
//   his head (S5b close-up, headTilt + stern expr).
// - "stone dropped in a pond" -> THE CUTAWAY (S6a): a stone drops at "pond" (1290f),
//   ripple rings expand and FADE with distance — the blast fading with distance, made visible.
// - "A ditch and a concrete office took the worst" -> S6b: the ditch + the concrete
//   office exterior, Yamaguchi standing by the ditch, gesturing.
// - "the sky went white again" -> SECOND white flash overlay at 1657f + the mushroom
//   cloud far away in the S7b wide (smoke rising, tasteful) + the office windows crack
//   (world prop swaps at the flash, ON SCREEN).
// - "His bandages were torn clean off" -> ON SCREEN: Yamaguchi's white head-wrap cap
//   is GONE after 1657f (outfit switch), jacket rumpled, expr dazed — the change
//   happens at the flash, in the same office.
// - "He lived to ninety-three... never again" -> S8: old Yamaguchi (grey hair) on a
//   bench in a warm golden garden with his wife + grandchildren, peaceful.
//
// TABEL KONTINUITAS (every change happens ON SCREEN in the named setup):
// - perban Yamaguchi: none (Hiroshima morning, S1-S3a) -> white head-wrap cap, sitting
//   in the shelter (S3c/S4a) -> full bandage cap in the office (S4c/S5/S6b/S7a) ->
//   GONE after the second flash (S7c on: no cap, rumpled jacket, dazed) -> no bandage
//   as an old man (S8, healed long ago).
// - tas kerja (briefcase): carried while walking to the docks (S2b/S3a) -> falls to the
//   ground when he is thrown (S3b, lies at (9.5,0,2)) -> NEVER appears again (he carries
//   only his spoken report to the office, per the real-life check).
// - hanko (stamp): NOT shown (he carries only the report — the stamp stays in Hiroshima).
// - kantor Mitsubishi Nagasaki: same desks + boss + clerks throughout S5/S7; the windows
//   CRACK at the second flash (1657f, ON SCREEN) and stay cracked in S7c.
// - langit: blue morning (Hiroshima) -> white at the flashes -> smoke cloud far away
//   (Nagasaki) -> warm golden sunset in the epilogue garden (S8).
export const FPS = 30;
export const TOTAL = 2302;
export const D0 = 0; // ground (m)
export const STREET: V3 = [0, 0, 0]; // Hiroshima street centre (road along x)
export const DOCKS: V3 = [34, 0, 0]; // the docks / quay edge
export const SHIP: V3 = [40, 0, 4]; // oil tanker at the docks
export const SHELTER: V3 = [-48, 0, -28]; // air-raid shelter
export const TRAIN: V3 = [-42, 0, -21]; // passenger train (along x)
export const PLATFORM: V3 = [-44, 0, -18]; // station platform
export const OFFICE: V3 = [42, 0, -28]; // Mitsubishi office interior centre
export const BOSS_DESK: V3 = [46, 0, -30]; // the boss's desk
export const POND: V3 = [-42, 0, 34]; // the pond (stone-in-pond cutaway)
export const DITCH: V3 = [-37, 0, 38]; // the ditch beside the pond
export const GARDEN: V3 = [30, 0, 44]; // epilogue garden (old Yamaguchi's home)
export const CLOUD: V3 = [75, 38, -115]; // mushroom cloud, FAR away in the sky (FIX: was (90,40,-140) — too small at that distance)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- story beats (frames at 30 fps, from words.json) ----------------
export const SURVIVED = 13;      // "survived" 0.44 s — hook punch word
export const BOMB1 = 45;         // "bomb" 1.50 s
export const SECOND = 119;       // "second" 3.96 s
export const BOMB1B = 127;       // "bomb." 4.22 s — end of the hook line
export const YAMAGUCHI = 180;    // "Yamaguchi" 6.00 s
export const Y1945 = 227;        // "1945" 7.58 s
export const HIROSHIMA = 361;    // "Hiroshima" 12.04 s
export const MITSUBISHI = 418;   // "Mitsubishi" 13.92 s — end of the setting line
export const SIXTH = 472;        // "sixth" 15.74 s
export const DOCKS_W = 510;      // "docks" 17.00 s — he is walking to the docks
export const FLASH_W = 583;      // "flash" 19.42 s — THE FIRST FLASH (white overlay)
export const GROUND = 637;       // "ground" 21.24 s — thrown to the ground
export const BURNED = 675;       // "burned" 22.50 s
export const SEE = 734;          // "see" 24.48 s — end of the action
export const SHELTER_W = 779;    // "shelter" 25.98 s
export const TRAIN_W = 806;      // "train" 26.88 s
export const NAGASAKI = 821;     // "Nagasaki" 27.38 s
export const OFFICE_W = 928;     // "office" 30.94 s — he walks into the office
export const BOSS_W = 947;       // "boss" 31.58 s
export const CITY = 990;         // "city" 33.00 s — end of the snap
export const LUCKILY = 1018;     // "Luckily," 33.92 s — start of the deadpan
export const LIVE = 1102;        // "live" 36.72 s
export const UNLUCKILY = 1129;   // "Unluckily," 37.62 s — the boss does not believe
export const BELIEVE = 1163;     // "believe" 38.76 s — end of the deadpan
export const HERE = 1198;        // "Here" 39.94 s — start of the explanation
export const POND_W = 1290;      // "pond" 43.00 s — the stone drops in the pond
export const SPLASH = 1337;      // "splash" 44.56 s
export const WAVE = 1367;        // "wave" 45.56 s
export const KM = 1397;          // "kilometres" 46.58 s
export const DITCH_W = 1486;     // "ditch" 49.54 s
export const OFFICE2 = 1507;     // "office" 50.22 s
export const LEFT = 1542;        // "left" 51.40 s — end of the explanation
export const THEN = 1564;        // "Then" 52.14 s — start of the consequence
export const ELEVEN = 1577;      // "eleven" 52.58 s
export const WHITE = 1657;       // "white" 55.22 s — THE SECOND FLASH (white overlay)
export const AGAIN = 1662;       // "again" 55.40 s
export const NAGASAKI2 = 1721;   // "Nagasaki" 57.38 s
export const SURVIVED2 = 1843;   // "survived" 61.44 s
export const BANDAGES = 1880;    // "bandages" 62.66 s — torn clean off
export const FEVER = 1954;       // "fever" 65.14 s
export const ALIVE = 1990;       // "alive" 66.32 s — end of the consequence
export const HUNDRED60 = 2029;   // "a hundred and sixty" 67.64 s
export const RECOGNISED = 2146;  // "recognised" 71.54 s
export const NINETY3 = 2194;     // "ninety-three" 73.12 s
export const NEVER = 2259;       // "never" 75.30 s
export const AGAIN2 = 2273;      // "again" 75.76 s — the last word

// ---------------- beat boundaries (frames) ----------------
// Hook 0-153 | Setting 153-449 | Action 449-757 | Snap 757-1018 |
// Deadpan 1018-1198 | Explanation 1198-1564 | Consequence 1564-2011 | Callback 2011-2302

// ---------------- animated world state (0..1, no pop-in anywhere) ----------------
/** Yamaguchi walking to the docks: x -10 -> +8 along z = 1, f 300-583 (smooth, never a treadmill) */
export const walkAt = (f: number): { x: number; z: number; moving: boolean } => {
  const u = smooth((f - 300) / 283);
  return { x: -10 + 18 * u, z: 1, moving: u > 0.005 && u < 0.995 };
};
/** Yamaguchi walking FORWARD along the train platform to the train door, f 850-930 */
export const trainWalkAt = (f: number): { x: number; z: number; moving: boolean } => {
  const u = smooth((f - 850) / 80);
  return { x: -48 + 8 * u, z: -18, moving: u > 0.005 && u < 0.995 };
};
/** Yamaguchi walking FORWARD through the office door to the boss's desk, f 930-1018 */
export const officeWalkAt = (f: number): { x: number; z: number; moving: boolean } => {
  const u = smooth((f - 930) / 88);
  return { x: 37 + 5.5 * u, z: -24 - 3 * u, moving: u > 0.005 && u < 0.995 };
};
/** the stone drops in the pond at "pond" (1290f): ripple rings expand + fade, 1290-1564 */
export const rippleU = (f: number) => smooth((f - POND_W) / 274);
/** the mushroom cloud far away grows after the second flash (1657f), over ~120 f */
export const mushroomU = (f: number) => smooth((f - WHITE) / 120);
/** the office windows crack at the second flash (1657f) and stay cracked */
export const windowsCracked = (f: number) => f >= WHITE;
/** the briefcase lies on the ground where he was thrown (S3b only, f 583-637) */
export const briefcaseDown = (f: number) => f >= FLASH_W && f < GROUND + 0;
/** is Yamaguchi bandaged right now (white head-wrap cap)? Shelter on — torn off at 1657f */
export const bandaged = (f: number) => f >= GROUND && f < WHITE;

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night";
export type Crowd = "hook" | "setting" | "action" | "snap" | "deadpan" | "explain" | "consequence" | "callback";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 153, light: "day", crowd: "hook", tau: (t) => t },        // hook: STOP SCROLL — close-up face staring at the white light
  { id: 2, a: 153, b: 449, light: "day", crowd: "setting", tau: (t) => t },   // setting: Hiroshima street 1945, Yamaguchi walks to the docks
  { id: 3, a: 449, b: 757, light: "day", crowd: "action", tau: (t) => t },    // action: flash -> thrown -> shelter, bandaged
  { id: 4, a: 757, b: 1018, light: "day", crowd: "snap", tau: (t) => t },     // snap: shelter -> train -> walks into the office
  { id: 5, a: 1018, b: 1198, light: "day", crowd: "deadpan", tau: (t) => t }, // deadpan: luckily he lived — unluckily, the boss does not believe
  { id: 6, a: 1198, b: 1564, light: "day", crowd: "explain", tau: (t) => t }, // explanation: THE POND CUTAWAY — stone + fading ripples
  { id: 7, a: 1564, b: 2011, light: "day", crowd: "consequence", tau: (t) => t }, // consequence: second flash -> cloud far away -> bandages torn
  { id: 8, a: 2011, b: TOTAL, light: "golden", crowd: "callback", tau: (t) => t }, // callback: old Yamaguchi at peace in a golden garden
];
/** crossfades (frames) at place/time changes; longer (18 f) at the callback echo */
export const XFADE: Record<number, number> = { 2: 8, 3: 8, 4: 8, 5: 8, 6: 8, 7: 8, 8: 18 };
export const FLASH_AT = 583;   // first flash: "flash" 19.42 s
export const FLASH2_AT = 1657; // second flash: "white" 55.22 s
export const ENDCARD_AT = 2180; // end card: last ~4 s (2180-2302), Subscribe + Like + Share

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
// S1 hook — STOP SCROLL. Yamaguchi's face BIG, looking up at the white light in the sky,
// shock in his eyes from frame 0 — NOT a calm establishing shot of the city. The flash
// glow is in the sky behind him (world sun disc + white overlay at 583f).
// Camera safety (Video 17 lesson): no tree within 5 m of these paths — the nearest
// street trees stand at z +/-15, the cameras stay near z 3..5.
const S1a = (f: number) => dolly([0.2, 1.6, 3.2], [0, 1.45, 1], pushK(f, 0, 0.0008), { fov: 44 }); // hook close-up: face ~45% width, eyes up at the light
const S1b = (f: number) => dolly([-2.5, 1.8, 4.5], [0, 1.1, 1], pushK(f, 90, 0.0012), { fov: 46 }); // hook medium: Yamaguchi WHOLE + street + houses behind
// S2 setting: the Hiroshima street wide (wooden houses, trees, people, a bicycle cart,
// the docks + ship at the far end), then the TRACKING shot — Yamaguchi walks FORWARD
// toward the docks, the camera gliding beside him, the street moving past
const S2a = (f: number) => dolly([-14, 6, 10], [4, 1, -2], pushK(f, 153, 0.0012), { fov: 50 });
const S2b = (f: number) => { const w = walkAt(f); return dolly([w.x - 2.2, 2.0, w.z + 4.2], [w.x, 1.1, w.z], pushK(f, 300, 0.0015), { fov: 46 }); };
// S3 action: the walk continues toward the docks (S3a), the flash hits at 583f (S3b:
// hard cut to Yamaguchi FALLEN, the briefcase on the ground beside him), then the
// shelter (S3c: hard cut — he sits, bandaged, eyes closed, two colleagues beside him)
const S3a = (f: number) => { const w = walkAt(f); return dolly([w.x - 2.0, 1.9, w.z + 3.8], [w.x, 1.15, w.z], pushK(f, 449, 0.0015), { fov: 46 }); };
const S3b = (f: number) => dolly([5.5, 1.2, 4.5], [8, 0.7, 1], pushK(f, 583, 0.0018, 0.004, 30), { fov: 46 }); // thrown: low camera, Yamaguchi sitting up on the ground, dazed (FIX: the "fall" card floated upright — sitting reads as thrown-to-the-ground)
const S3c = (f: number) => dolly([-41, 1.8, -23.5], [-44, 1.0, -27], pushK(f, 637, 0.0012), { fov: 46 }); // shelter: bandaged, sitting, dazed
// S4 snap: shelter medium (S4a), then the train platform — Yamaguchi walks FORWARD to
// the train door (S4b, tracking), then through the office door (S4c, tracking)
const S4a = (f: number) => dolly([-40.5, 2.2, -22], [-44.5, 1.0, -28], pushK(f, 757, 0.0012), { fov: 48 });
const S4b = (f: number) => { const w = trainWalkAt(f); return dolly([w.x - 2.5, 2.0, w.z + 4.5], [w.x, 1.1, w.z], pushK(f, 850, 0.0015), { fov: 46 }); };
const S4c = (f: number) => { const w = officeWalkAt(f); return dolly([w.x - 2.5, 2.0, w.z + 4.0], [w.x, 1.1, w.z], pushK(f, 930, 0.0015), { fov: 46 }); };
// S5 deadpan: the office medium — Yamaguchi tells the story, gesturing, the boss at his
// desk with 4-5 clerks behind theirs (S5a); then the close-up — the boss shakes his head,
// "did not believe a word of it" (S5b)
const S5a = (f: number) => dolly([40.5, 1.9, -23.5], [44.5, 1.2, -28.5], pushK(f, 1018, 0.0015), { fov: 46 });
const S5b = (f: number) => dolly([44.5, 1.8, -27.5], [46, 1.4, -30], pushK(f, 1129, 0.0018, 0.004, 30), { fov: 42 }); // boss close-up: head shake, stern
// S6 explanation — THE POND CUTAWAY (like the es puter bucket): straight-on, the pond
// fills the frame, the stone drops at "pond" (1290f) and the ripple rings expand and
// FADE with distance (S6a). S6b: the ditch + the concrete office exterior, Yamaguchi
// standing by the ditch, gesturing at it.
const S6a = (f: number) => dolly([-42, 5.5, 44], [-42, 0, 34], pushK(f, 1198, 0.0008), { fov: 40 }); // pond cutaway fills frame — FIX: was (-42,2.2,46), the pond sat in the lower half and the far train showed above the horizon
const S6b = (f: number) => dolly([-32, 3, 48], [-38, 0.8, 36], pushK(f, 1400, 0.0012), { fov: 48 }); // ditch + pond + office block
// S7 consequence: the office again (S7a, Yamaguchi mid-story), then the SECOND flash
// at 1657f — hard cut to the WIDE: the office roof + the mushroom cloud FAR away in
// the sky (S7b, no people — the cloud is the subject, tasteful smoke rising), then back
// inside (S7c): Yamaguchi's bandages torn off, dazed, the boss reaching to help him
const S7a = (f: number) => dolly([40.8, 1.9, -23.8], [44.5, 1.2, -28.5], pushK(f, 1564, 0.0015), { fov: 46 });
const S7b = (f: number) => dolly([30, 4, -10], [55, 15, -80], pushK(f, 1657, 0.0012), { fov: 50 }); // cloud far away in the sky
const S7c = (f: number) => dolly([40.5, 1.9, -23.5], [44, 1.1, -28], pushK(f, 1850, 0.0015), { fov: 46 });
// S8 callback — echo of the hook in golden light: old Yamaguchi + wife standing in
// his garden with the grandchildren just behind them (S8a group), then the close-up —
// his peaceful face, "never again" (S8b, the end card overlays the last ~4 s)
const S8a = (f: number) => dolly([25.5, 2.2, 49.5], [30, 1.1, 44], pushK(f, 2011, 0.0012), { fov: 46 }); // garden medium (golden) — FIX: was (26.5,2,48), the kids stood on the camera axis and the house filled the frame
const S8b = (f: number) => dolly([29, 1.7, 46.5], [30, 1.4, 44], pushK(f, 2180, 0.0018, 0.004, 30), { fov: 42 }); // old Yamaguchi close-up (golden)

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 90, cut: true, s: S1b }, // hard cut at 3 s: face close-up -> street medium (no swoop)
  ],
  2: [
    { f: 153, s: S2a },
    { f: 300, dur: 30, s: S2b },
  ],
  3: [
    { f: 449, s: S3a },
    { f: 583, cut: true, s: S3b }, // hard cut at the flash: walking -> thrown
    { f: 637, cut: true, s: S3c }, // hard cut: thrown -> shelter, bandaged
  ],
  4: [
    { f: 757, s: S4a },
    { f: 850, cut: true, s: S4b }, // hard cut: shelter -> train platform
    { f: 930, cut: true, s: S4c }, // hard cut: platform -> office door
  ],
  5: [
    { f: 1018, s: S5a },
    { f: 1129, dur: 28, s: S5b },
  ],
  6: [
    { f: 1198, s: S6a },
    { f: 1400, cut: true, s: S6b }, // hard cut: pond cutaway -> ditch wide
  ],
  7: [
    { f: 1564, s: S7a },
    { f: 1657, cut: true, s: S7b }, // hard cut at the second flash: office -> cloud wide
    { f: 1850, cut: true, s: S7c }, // hard cut: cloud -> office, bandages torn
  ],
  8: [
    { f: 2011, s: S8a },
    { f: 2180, dur: 28, s: S8b },
  ],
};

// impact kicks: the hook punch on "survived" (13f), the first flash (583f), the second
// flash (1657f). Flip sign every frame, decay over 7 f each.
const KICKS: [number, number][] = [
  [SURVIVED / FPS, 0.4],
  [FLASH_W / FPS, 0.5],
  [WHITE / FPS, 0.5],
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
