// Timeline of the Manjhi short — "He Spent 22 Years Chiseling Through a Mountain —
// With a Hammer." (Video 62, Global, True Toon Tales).
// Vertical 9:16, 720x1280, 30 fps, 2182 frames (72.73 s voice Twenty EN speed 140,
// words.json: ~/cartoon-shorts-10/manjhi/voice/words.json,
// 276 heard words, last word "day." ends 72.67 s; aligned-words.json maps the
// 281 script words to Whisper timings, numbers as digits, names fixed).
// Shots timed to the voice words; camera grammar from the bridge short: continuous
// slow push-ins (creeping holds), smootherstep glides 24-32 f, big reframes are cuts,
// NO camera shake anywhere (skill TANPA GLITCH/TANPA GETAR), no hand-held float,
// no whip-pans. Every visual reaction lands 0-3 frames before its word.
//
// WORLD LAYOUT (metres, y=0 ground, road along +x) — see build.ts:
// - Gehlaur village: x -115..-30 (mud huts + thatch, fields, palms, haystacks).
// - Mountain ridge: x -25..+35, z -70..+70, crest ~30 m; the ROAD CUT at z -5..+5.
//   Before the breakthrough the cut ends at the plug wall at x=+8 (PLUG_X); after
//   BREAK (f 1310, "through") the cut runs through to x=+35. Hard cut hides the
//   state change (same pattern as Lindbergh's plane repositioning across cuts).
// - Far side: x +35..+140 (fields, road, huts, Wazirganj town at x 120-140).
// - Falguni's rocky path: switchbacks up the WEST face of the ridge (x -40..-22,
//   z 8..20, y 0..13) — the trail she slipped on.
// Camera safety (Video 17 lesson): no tall prop within 5 m of any camera path —
// enforced in world.ts (camClear) and verified by check-clearance.py.
//
// SCRIPT.md: 10 shot — S1 hook close-up Manjhi hammering at the rock face;
// S2 Gehlaur 1960 village wide + mountain; S3 Manjhi in the field + Falguni on
// the rocky path with the tiffin; S4 she slips, he runs, the village mourns;
// S5 goats sold, tools, hammering, villagers laugh; S6 the crack, helpers, the
// last wall breaks (golden); S7 deadpan in the new road; S8 the cutaway + the
// children + the 55->15 km board; S9 the road in use + the hero's funeral;
// S10 old Manjhi smiling on his road + end card.
// "Dashrath Manjhi", "Gehlaur", "Falguni", "Wazirganj", "Bihar" = FAKTA (SCRIPT.md).
// Karakter TETAP stickman (perintah Kondo 3 Des 2026).
//
// RIG CHECK (every script action: BISA, or "Stage it as" — skill 3d-video-studio):
// - "attacked a mountain with a hammer and a chisel" -> Manjhi stands at the plug
//   wall, hammer prop ["hammer", strike] cycling 0..1, chips burst at each strike
//   — BISA (hammer prop + fxBurst at the chisel point).
// - "carried his lunch across the rocks" -> Falguni WALKS FORWARD along the rocky
//   path (translate along the path, never in place) with a tiffin Fx card at her
//   side — BISA (walk + translate; tiffin as Fx card, the rig has no tiffin prop).
// - "she slipped on stone and fell" -> she stumbles (lean + expr shock), then a
//   DISSOLVE to her seated on the path, tiffin spilled beside her — BISA (dissolve
//   to the result; the rig cannot show a body mid-fall).
// - "sold his goats, bought a hammer, a chisel, and a crowbar" -> 3 goat props +
//   a buyer holding out coins (cash burst Fx), then the tools leaning on the rock
//   (3D toolsGroup) — BISA (goats + coins + static tools).
// - "The villagers laughed. They called him mad." -> 2 villagers point + laugh
//   at the cut mouth while tiny Manjhi hammers at the wall — BISA (point + laugh).
// - "a crack appeared in the rock" -> a dark jagged crack Fx card on the plug
//   face, growing 0..1 across S6a — BISA (crackAt + Fx card, fades in, no pop).
// - "broke through the last wall of stone and walked out the other side" -> KICK
//   at BREAK + hard cut to the open road; old Manjhi WALKS FORWARD x 10->26 —
//   BISA (kick + cut hides the plug swap; walk translates).
// - "Three hundred and sixty feet long..." -> the road cutaway wide (S8a, like the
//   reference photo) + the 55->15 km board (readable in 1 s) — BISA (mapBoardGroup).
// - "Sixty villages use it every day" -> schoolchildren + a villager pushing a
//   bicycle down the road — BISA (walk + translate; the bike moves with him).
// - "Bihar gave him a hero's funeral" -> the Indian flag + a bowed crowd (no
//   Manjhi: it is HIS funeral) — BISA (flagGroup + crowd, heads bowed).
// - "One man. One hammer. Twenty-two years." -> old Manjhi (grey hair) smiles on
//   his road, the village crowd behind him — BISA (old outfit swap + crowd).
//
// TABEL KONTINUITAS (every change happens ON SCREEN in the named setup):
// - Manjhi: young, hammering at the wall (S1) -> in the field (S3a) -> running
//   (S4b) -> mourning (S4c) -> selling goats (S5a) -> hammering (S5c/S5d) ->
//   OLD, grey hair, hammering the last wall (S6a) -> walking through (S6b) ->
//   standing in the road (S7) -> OLD, smiling on his road (S10).
// - Falguni: walking the path with the tiffin (S3b) -> slips, seated, hurt (S4a)
//   -> gone (her death is the S4c mourning; she never appears again).
// - the goats: with Manjhi (S5a) -> sold (gone after S5a; the buyer keeps them
//   off-screen — the sale is the coins, not the goats walking away).
// - the plug wall: whole (S1/S5/S6a) -> GONE from BREAK (S6b onward).
// - the crack: absent (before S6a) -> grows on the plug face (S6a) -> the wall
//   breaks (BREAK) -> gone with the plug.
// - sky: hot day (S1-S5, S8) -> golden sunset (S6, S7, S9, S10: the years pass
//   and the story ends in warm light).
// - the crowd: village mourners (S4c) -> laughing villagers (S5d) -> helpers
//   with hammers (S6a) -> road users + children (S8b/S9a) -> funeral crowd (S9b)
//   -> celebrating villagers (S10).
export const FPS = 30;
export const TOTAL = 2182; // 72.73 s voice (72.73 s); end card overlays the last 5 s
export const D0 = 0; // ground (m)
export const PLUG_X = 8; // the last wall of rock (build.ts)
export const BREAK = 1310; // "through" (43.67 s) — the last wall breaks; plug hidden from here
export const ENDCARD_START = 2032; // last 5 s: Subscribe + Like + Share (visual only)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- story beats (frames at 30 fps, from words.json) ----------------
export const HOOK_END = 115;     // "years." 3.84 s — hook punch word
export const YEAR = 124;         // "1960." 4.14 s — start of the setting
export const FIFTY = 278;        // "fifty-five" 9.28 s — fifty-five kilometres around it
export const DASHRATH = 358;     // "Dashrath" 11.94 s — start of action 1
export const FALGUNI = 502;      // "Falguni" 16.72 s — his wife carries his lunch
export const CARRIED = 517;      // "carried" 17.22 s — across the rocks
export const SLIPPED = 577;      // "slipped" 19.24 s — she slips on stone
export const FELL = 599;         // "fell" 19.96 s — she fell
export const HURT = 634;         // "hurt" 21.12 s — she was badly hurt
export const GONE = 803;         // "gone." 26.92 s — Falguni was gone
export const SOLD = 829;         // "sold" 27.62 s — sold his goats
export const GOATS = 839;        // "goats," 27.98 s — the sale
export const CROWBAR = 892;      // "crowbar" 29.74 s — hammer, chisel, crowbar
export const LAUGHED = 967;      // "laughed." 32.24 s — the villagers laughed
export const MAD = 1006;         // "mad." 33.52 s — they called him mad
export const HAMMERING = 1040;   // "hammering." 34.66 s — he kept hammering
export const CRACK = 1136;       // "crack" 37.88 s — a crack appeared in the rock
export const APPEARED = 1141;    // "appeared" 38.02 s — the crack appears
export const YEAR1982 = 1266;    // "1982," 42.19 s — in 1982
export const BROKE = 1304;       // "broke" 43.47 s — broke through the last wall (KICK)
export const THROUGH = 1310;     // "through" 43.67 s — BREAK: plug hidden from here
export const WALKED = 1352;      // "walked" 45.05 s — walked out the other side
export const LUCKILY = 1383;     // "Luckily," 46.09 s — the mountain had finally lost
export const UNLUCKILY = 1437;   // "Unluckily," 47.91 s — record scratch 0.4 s before (f 1425)
export const TUNNEL = 1533;      // "tunnel" 51.11 s — digging a tunnel with a spoon
export const SPOON = 1548;       // "spoon" 51.61 s — the spoon was a hammer
export const SIXTY = 1851;       // "60" 61.71 s — sixty villages use it every day
export const FIFTEEN = 1822;     // "15" 60.75 s — fifteen kilometres
export const VILLAGES = 1858;    // "villages" 61.95 s — sixty villages
export const FUNERAL = 1976;     // "funeral." 65.87 s — a hero's funeral
export const MOVED = 2076;       // "moved" 69.21 s — and a mountain moved
export const SUBSCRIBE = 2107;   // "Subscribe," 70.23 s — CTA voice starts
export const LIKE = 2125;        // "like," 70.83 s
export const SHARE = 2133;       // "share" 71.09 s

// ---------------- beat boundaries (frames) ----------------
// Hook 0-124 | Setting 124-358 | Action 1 358-560 | Action 2 560-815 |
// Action 3 815-1136 | Action 4 1136-1383 | Deadpan 1383-1515 |
// Explanation 1515-1770 | Consequence 1770-1990 | Callback 1990-2182 |
// End card overlay 2032-2182 (S10 in SCRIPT.md)

// ---------------- animated world state (0..1, no pop-in anywhere) ----------------
/** no white flash in this video (no explosion, no lightning) */
export const FLASHES: number[] = [];
export const flashAt = (_f: number): number => 0;
/** the crack in the plug wall: grows 0..1 across S6a (CRACK..BROKE), then the
 *  plug is gone (world.ts hides it from BREAK). Fades in over 15 f, no pop. */
export const crackAt = (f: number): number => {
  if (f < CRACK) return 0;
  if (f < BROKE) return smooth((f - CRACK) / (BROKE - CRACK));
  return 1;
};
/** hammer strike 0 (raised) .. 1 (struck): one strike every 20 f (0.67 s) while
 *  Manjhi hammers at the wall (S1, S5c, S6a). Sharp strike, slow raise. */
export const hammerAt = (f: number): number => {
  if ((f < 124) || (f >= 960 && f < 1060) || (f >= 1136 && f < BROKE)) {
    const ph = ((f % 20) + 20) % 20 / 20;
    return ph < 0.75 ? ph / 0.75 : 1 - (ph - 0.75) / 0.25;
  }
  return 0;
};
/** rock chips burst at each strike (cast.ts): true for 3 f right after the strike */
export const chipAt = (f: number): boolean => {
  if (!((f < 124) || (f >= 960 && f < 1060) || (f >= 1136 && f < BROKE))) return false;
  const ph = ((f % 20) + 20) % 20;
  return ph >= 15 && ph < 18;
};

// ---------------- Manjhi + Falguni positions ----------------
const lerpKeys = (keys: [number, number][], f: number): number => {
  let x = keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [f0, x0] = keys[i - 1], [f1, x1] = keys[i];
    if (f >= f0 && f <= f1) return x0 + (x1 - x0) * smooth((f - f0) / Math.max(1, f1 - f0));
    x = x1;
  }
  return x;
};
/** Manjhi's x (his z is 0 in the cut, 16 on the run, -12 in the field).
 *  Hard cuts at shot boundaries hide the repositioning. */
const MANJHI_X: [number, number][] = [
  [0, 5.5], [124, 5.5], [125, -50], [560, -50], [660, -40], [750, -58], [751, -66],
  [815, -66], [816, -58], [900, -58], [901, 5.5], [1136, 5.5],
  [1304, 5.5], [1383, 16], [1384, 16], [2182, 16],
];
const MANJHI_Z: [number, number][] = [
  [0, 0.5], [124, 0.5], [125, -12], [560, -12], [660, 12], [750, 8], [751, 2],
  [815, 2], [816, 6], [900, 6], [901, 0.5], [1136, 0.5],
  [1310, 0], [1383, 0], [1384, 0], [2182, 0],
];
export type ManjhiState = { x: number; y: number; z: number; old: boolean; walking: boolean };
export const manjhiAt = (f: number): ManjhiState => {
  const x = lerpKeys(MANJHI_X, f), z = lerpKeys(MANJHI_Z, f);
  const walking = (f >= 660 && f < 750) || (f >= 1310 && f < 1383);
  const old = f >= 1136; // grey hair from the crack on (22 years have passed)
  return { x, y: 0, z, old, walking };
};
/** Falguni's path position: walks FORWARD along the rocky path (S3b), then sits
 *  hurt after the slip (S4a). She never appears after S4.
 *  GEOMETRI (4 Des 2026): her walk/sit point MUST stay west of x=-25 — the
 *  mountain's west rock face (x=-25, z 5..45, y 0..13) hides anything east of it
 *  from the western cameras. She stops at (-26,4,18): still a visible climb,
 *  always in the clear. The dirt trail in build.ts continues to the saddle,
 *  but its upper part disappears behind the face — like a real trail. */
export const falguniAt = (f: number): { x: number; y: number; z: number; sitting: boolean; walking: boolean } => {
  if (f < 460) return { x: -29, y: 1.5, z: 12, sitting: false, walking: false };
  if (f < 560) {
    const u = smooth((f - 460) / 100);
    return { x: -29 + 3 * u, y: 1.5 + 2.5 * u, z: 12 + 6 * u, sitting: false, walking: true };
  }
  if (f < FELL) return { x: -26, y: 4, z: 18, sitting: false, walking: false };
  return { x: -26, y: 4, z: 18, sitting: true, walking: false }; // slipped, seated, hurt
};

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night" | "silver";
export type Crowd = "hook" | "setting" | "action1" | "action2" | "action3" | "action4" | "deadpan" | "explain" | "consequence" | "callback";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 124, light: "day", crowd: "hook", tau: (t) => t },          // hook: STOP SCROLL — hammering at the rock face, face BIG
  { id: 2, a: 124, b: 358, light: "day", crowd: "setting", tau: (t) => t },     // setting: Gehlaur 1960 — huts, fields, palms, the mountain
  { id: 3, a: 358, b: 560, light: "day", crowd: "action1", tau: (t) => t },     // action 1: Manjhi in the field; Falguni on the rocky path
  { id: 4, a: 560, b: 815, light: "day", crowd: "action2", tau: (t) => t },     // action 2: she slips; he runs; the village mourns
  { id: 5, a: 815, b: 1136, light: "day", crowd: "action3", tau: (t) => t },    // action 3: goats sold, tools, hammering, villagers laugh
  { id: 6, a: 1136, b: 1383, light: "golden", crowd: "action4", tau: (t) => t }, // action 4: the crack, helpers, the last wall breaks
  { id: 7, a: 1383, b: 1515, light: "golden", crowd: "deadpan", tau: (t) => t }, // deadpan: Manjhi in the new road, walls towering
  { id: 8, a: 1515, b: 1770, light: "day", crowd: "explain", tau: (t) => t },   // explanation: the cutaway + children + the 55->15 km board
  { id: 9, a: 1770, b: 1990, light: "golden", crowd: "consequence", tau: (t) => t }, // consequence: the road in use + the hero's funeral
  { id: 10, a: 1990, b: TOTAL, light: "golden", crowd: "callback", tau: (t) => t }, // callback + end card: old Manjhi smiling on his road
];
/** crossfades (frames) at place/time changes; longer (18 f) at the callback echo.
 *  Shots 4, 6, 7 are HARD CUTS, not dissolves (QA stills 4 Des 2026): each of them
 *  reframes the SAME subject at the SAME place from a different camera (Falguni on
 *  the path S3b->S4a; Manjhi young->old at the wall S5d->S6a; Manjhi walking out
 *  S6b->S7a) — an 8 f opacity dissolve double-exposes the character (a giant faint
 *  ghost Manjhi over the small one at f1380). Big reframes are cuts. */
export const XFADE: Record<number, number> = { 2: 8, 3: 8, 5: 8, 8: 8, 9: 8, 10: 18 };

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
// GEOMETRI KAMERA (4 Des 2026, dari analisis oklusi — BUKAN tebakan): the mountain
// is two single-sided rock masses (x -25..+35, z ±5..±45+, y 0..13..30) flanking a
// road cut (z -5..+5). A camera OUTSIDE the cut looking at a subject INSIDE it is
// blocked by the cut wall / the west face (x=-25). So: every camera that looks
// along the road sits INSIDE the corridor (z -4..+4) or on its axis (z=0), and
// Falguni's walk/sit point stays west of x=-25 (see falguniAt). S1b/S5d look
// straight down the cut mouth from z=0; S6a/S10a sit at z=3, 1.2 m+ off the wall.
// S8b/S9a were at z=8 (INSIDE the south rock mass — the frame went solid orange,
// QA stills 4 Des) and are now at z=2, y=4, above the wall-base boulders.
// S1 hook — STOP SCROLL. S1a: Manjhi's sweating face BIG at the rock face, hammer
// raised, the plug wall behind him (push-in 6-10%/s). S1b (cut f=60): wide down
// the cut mouth — the mountain towers over tiny Manjhi at the wall (the scale of the task).
const S1a = (f: number) => dolly([1.2, 1.9, 2.4], [5.5, 1.5, 0.3], pushK(f, 0, 0.0022), { fov: 40 });
const S1b = (f: number) => dolly([-30, 5, 0], [5, 6, 0], pushK(f, 60, 0.0012), { fov: 50 });
// S2 setting: the village wide with the mountain behind it (S2a, slow boom rise),
// then medium on the rocky path up the mountain (S2b glides in at 240f).
const S2a = (f: number) => dolly([-115, 14 + (f - 124) * 0.02, 48], [-60, 4, 0], pushK(f, 124, 0.001), { fov: 52 });
const S2b = (f: number) => dolly([-30, 8, 26], [-27, 4, 15], pushK(f, 240, 0.0012), { fov: 46 });
// S3 action 1: Manjhi hoeing in the field (S3a); then Falguni walking the rocky
// path with the tiffin (S3b, cut at 460f, tracking her along the path).
const S3a = (f: number) => dolly([-56, 3.0, -2], [-50, 1.2, -12], pushK(f, 358, 0.0015), { fov: 44 }); // was (-58,2.6,-4): a foreground bush hid Manjhi's legs — this sightline puts the bush off-frame
const S3b = (f: number) => { const a = falguniAt(f); return dolly([a.x - 12, a.y + 2.5, a.z + 10], [a.x, a.y + 1.2, a.z], pushK(f, 460, 0.0012), { fov: 44 }); };
// S4 action 2: the slip (S4a, on the path); Manjhi running along the mountain
// base (S4b, tracking, cut at 660f); the village mourning (S4c, cut at 750f).
// S4b camera sits DEAD SIDE-ON (x = m.x, due south of him, looking due north):
// the old lead (m.x-6) put viewOf's cos at 0.60, just over the 0.57 side
// threshold, so the run rendered FRONT view — a moonwalk, not a run (QA stills
// 4 Des 2026: legs together, facing camera). Dead side gives a true profile run.
const S4a = (f: number) => dolly([-34, 8, 26], [-26, 5, 18], pushK(f, 560, 0.0015), { fov: 44 });
const S4b = (f: number) => { const m = manjhiAt(f); return dolly([m.x, 2.2, m.z + 8], [m.x, 1.2, m.z], pushK(f, 660, 0.0012), { fov: 44 }); };
const S4c = (f: number) => dolly([-74, 2.6, 10], [-66, 1.4, 2], pushK(f, 750, 0.0015), { fov: 44 });
// S5 action 3: the goat sale (S5a); the tools close-up (S5b, cut at 900f); Manjhi
// hammering at the wall (S5c, cut at 960f); the villagers laughing wide (S5d, cut
// at 1060f — tiny Manjhi at the huge wall, they point and laugh).
const S5a = (f: number) => dolly([-64, 2.4, 12], [-57, 1.2, 6], pushK(f, 815, 0.0015), { fov: 44 });
const S5b = (f: number) => dolly([5.5, 2.0, -1.0], [6.8, 0.5, 3.2], pushK(f, 900, 0.0018), { fov: 40 }); // from the NORTH (road) — the old west camera (3.5,1.0,1.5) was blocked by a south-wall base boulder: only the crowbar tip showed
const S5c = (f: number) => dolly([1.2, 1.9, 2.4], [5.5, 1.5, 0.3], pushK(f, 960, 0.002), { fov: 40 });
const S5d = (f: number) => dolly([-30, 4, 0], [0, 3, 0], pushK(f, 1060, 0.0012), { fov: 50 });
// S6 action 4 (golden): the crack on the plug face, WIDE enough to hold old
// Manjhi + the 3 helpers chipping at the wall base (the first close-up framing
// hid them all — QA stills 4 Des). The camera sits INSIDE the road cut
// (z=2) and looks east down the corridor; the breakthrough — cut at BROKE
// (1310f) to the open road, old Manjhi walking out toward the light (S6b).
const S6a = (f: number) => dolly([-8, 4, 2], [7, 3.5, 0], pushK(f, 1136, 0.0015), { fov: 48 });
const S6b = (f: number) => { const m = manjhiAt(f); return dolly([m.x + 8, 2.5, 3], [m.x, 1.5, 0], pushK(f, 1310, 0.0012), { fov: 44 }); };
// S7 deadpan (golden): medium on Manjhi standing in the new road (S7a); wide —
// the road between the towering walls, light at the end (S7b, cut at 1450f).
const S7a = (f: number) => dolly([12, 1.9, 1.8], [16, 1.6, 0], pushK(f, 1383, 0.0015), { fov: 40 });
const S7b = (f: number) => dolly([2, 2.6, 2.5], [30, 3, 0], pushK(f, 1450, 0.001), { fov: 48 });
// S8 explanation (day): the road cutaway wide, like the reference photo (S8a);
// schoolchildren walking the road (S8b, cut at 1620f); the 55->15 km board (S8c,
// cut at 1700f).
const S8a = (f: number) => dolly([-22, 3.5, 0], [35, 3, 0], pushK(f, 1515, 0.001), { fov: 48 });
const S8b = (f: number) => dolly([30, 4, 2], [20, 1.5, 0], pushK(f, 1620, 0.0012), { fov: 44 });
const S8c = (f: number) => dolly([40, 2.4, -1], [50, 1.8, -6], pushK(f, 1700, 0.0015), { fov: 42 }); // pulled back 44->40 (render 2: board 3.2 m wide overflowed the frame at 7.8 m, "55 km -> 15 km" cut at both edges; at 11.2 m the board spans ~62% of frame width with margin) — sightline still clears the north wall end (x<46) at x=48
// S9 consequence (golden): the road in use — a villager RIDES his bicycle
// past the children (S9a); the hero's funeral — flag + bowed crowd (S9b, cut at 1880f).
// S9b camera pulled back + re-aimed at the flag (60,2,-10, the crowd centroid):
// the old camera (52,2.6,0) sat ~7 m from the nearest mourner, who filled the
// left edge half out of frame, and the north members fell off the frame (QA
// stills 4 Des 2026). From (44,3,4) all 10 are inside the 44 deg frame.
// S9a camera (v2, 4 Des 2026): TRACKS the cyclist from the front-side
// (bx+3, 2.4, 3.0) -> (bx, 1.1, 0.3) — the old camera (30,4,2) looked straight
// down the road, so the bike read sideways under a standing man (Kondo:
// "naik sepeda bukannya dinaikin tapi malah didorong"). From ~45 deg off the
// bike's axis the saddle, the pedals and both hands on the grips read in 1 s;
// the camera stays inside the road corridor (z = 3.0, 1.2 m from the north
// wall, above the wall-base boulders) and the rider fills ~50% of the frame height.
const S9a = (f: number) => { const bx = 8 + 22 * smooth((f - 1770) / 110); return dolly([bx + 3, 2.4, 3.0], [bx, 1.1, 0.3], pushK(f, 1770, 0.0012), { fov: 44 }); };
const S9b = (f: number) => dolly([44, 3, 4], [60, 2, -10], pushK(f, 1880, 0.0012), { fov: 44 });
// S10 callback (golden): old Manjhi smiling on his road, the village crowd
// behind him (S10a); the camera holds as the end card fades in (S10b is the same
// shot — the end card is a DOM overlay from ENDCARD_START).
const S10a = (f: number) => dolly([6, 2.4, 3], [16, 1.8, 0], pushK(f, 1990, 0.0012), { fov: 44 });

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 60, cut: true, s: S1b },
  ],
  2: [
    { f: 124, s: S2a },
    { f: 240, dur: 30, s: S2b },
  ],
  3: [
    { f: 358, s: S3a },
    { f: 460, cut: true, s: S3b },
  ],
  4: [
    { f: 560, s: S4a },
    { f: 660, cut: true, s: S4b },
    { f: 750, cut: true, s: S4c },
  ],
  5: [
    { f: 815, s: S5a },
    { f: 900, cut: true, s: S5b },
    { f: 960, cut: true, s: S5c },
    { f: 1060, cut: true, s: S5d },
  ],
  6: [
    { f: 1136, s: S6a },
    { f: 1310, cut: true, s: S6b },
  ],
  7: [
    { f: 1383, s: S7a },
    { f: 1450, cut: true, s: S7b },
  ],
  8: [
    { f: 1515, s: S8a },
    { f: 1620, cut: true, s: S8b },
    { f: 1700, cut: true, s: S8c },
  ],
  9: [
    { f: 1770, s: S9a },
    { f: 1880, cut: true, s: S9b },
  ],
  10: [
    { f: 1990, s: S10a },
  ],
};

// impact kick: ONE deliberate kick at BROKE (the last wall breaks), decaying over
// 7 f. No other shake anywhere (skill TANPA GLITCH/TANPA GETAR).
const KICKS: [number, number][] = [[BROKE / FPS, 1.0]];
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
