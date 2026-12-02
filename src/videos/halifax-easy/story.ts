// Timeline of the Halifax Explosion 1917 short — "Two Ships Bumped — and One of
// Them Was a Floating Bomb" (Video 26, True Toon Tales).
// Vertical 9:16, 720x1280, 30 fps, 2201 frames (73.37 s voice, words.json:
// ~/cartoon-shorts-10/halifax/voice/words.json, 244 words). Shots timed to the voice
// words; camera grammar from the bridge short: continuous slow push-ins (creeping holds),
// smootherstep glides 18-40 f, big reframes are cuts, impacts are 7-frame kicks that
// flip sign every frame, no hand-held float, no whip-pans. Every visual reaction lands
// 0-3 f before its word.
//
// KUALITAS REFERENSI — VIDEO ES PUTER (Kondo, 2 Des 2026): round smooth shapes
// (sphere tree canopies, big round character heads + full round bodies, high-segment
// cylinders for barrels/funnels), characters BIG in frame (medium/close-up dominant,
// 60-70% frame height), warm soft light, harmonious palette, CLEAN cutaways (like the
// es puter bucket — here the Mont-Blanc hold full of neat explosive barrels, and the
// fireworks warehouse), cameras wide -> medium -> close-up -> cutaway -> high angle
// -> golden hour. No sharp boxes, no facets.
//
// HARUS BANYAK — DIPERKETAT (Kondo, 1 Des 2026): houses, ships, barrels, cranes,
// clouds, rocks and PEOPLE are MANY in every scene — dense but neat; people are MANY
// and whole; renders must be PERFECT (no broken/half-missing/floating shapes); flow
// CLEAR (every shot reads in 1 s, cause -> effect visible); angles CLEAR, NEAT, SMOOTH
// (subject always clear, camera smooth, holds always creeping).
//
// HARUS NYATA / SAMA PERSIS DENGAN DUNIA NYATA (Kondo, 1 Des 2026): everything looks
// like the real world and EXACTLY like it. The two freighters are REAL ships (hull /
// deck / funnel / masts / bridge windows / lifeboats / anchor complete, round funnels,
// floating ON the water with foam at the waterline, never hovering); characters MOVE
// and look good (rowing that really travels across the water, pointing, matching
// expressions) and FOLLOW THE FLOW; camera angles are good (subject clear, tracking
// shots follow the action, smooth glide, movement looks real). RENDER MUST MATCH
// (result = script + shot plan, nothing missing/changed/appearing on its own) and
// ANTI-BUG (no missing elements, broken shapes, floating / clipping, flicker,
// black/white/frozen frames, out-of-sync sound).
//
// TANPA GLITCH, TANPA BUG, TANPA GETAR (Kondo, 1 Des 2026): the final render must have
// NO glitch, bug, flicker or shake — smooth camera, stable characters, no black/white/
// frozen frames, no blinking/appearing-disappearing elements.
//
// WORLD LAYOUT (metres, y=0 waterline, front faces +z / south toward the camera):
// - The harbour water: x -70..70, z -55..10. The Narrows channel runs along x at
//   z=-8 (Mont-Blanc) and z=-6 (Imo, the wrong side of the channel).
// - The quay (wood): x -40..45, z 10..16. Richmond's wooden houses: x -25..35,
//   z 18..32 (west row) + a flattened/rubble zone east x 20..40, z 18..30 (S6b only).
// - The relief-train snow ground: far west x -70..-42, z 18..34, track along x at z=26.
// - Boston Common: east x 46..75, z 12..40, the giant Christmas tree at (60,0,24).
// - The cutaway stage: (0,2,3) — the Mont-Blanc hold (S3a) and the fireworks
//   warehouse (S6a) stand there, facing the camera, like the es puter bucket.
// Camera safety (Video 17 lesson): every tree trunk, crane mast and pier post stands
// >= 5 m from every camera path, and >= 2.5 m from every look-ray. Pier posts stand
// at z=12, x in {-28,-20,-12,12,20,28} — a gap in the middle where the lifeboat lands.
// Verified by ~/cartoon-shorts-10/halifax/check-clearance.py.
//
// RIG CHECK (every script action: BISA, or "Stage it as" — skill 3d-video-studio):
// - "Two ships bumped" -> hook: CLOSE-UP of the two bows touching + flame on deck
//   from frame 0 — BISA (two complete 3D freighters; flame = effect cards + orange light).
// - "The harbour was packed with wartime ships" -> wide harbour: MANY ships + wooden
//   houses + quay + cranes + barrels — BISA (distant ships instanced, houses many).
// - "she carried nearly three thousand tons of explosives" -> CUTAWAY bersih (ala ember
//   es puter): a cross-section of the hold with neat rows of TNT / picric-acid / benzol
//   barrels — BISA (cutaway group, high-segment smooth cylinders).
// - "they scraped together, and the benzol burst into flame" -> both ships move toward
//   each other ON SCREEN and touch + a benzol barrel falls and flame rises — BISA
//   (ships translate along the channel; flame cards grow on deck).
// - "Her crew jumped into lifeboats and rowed for shore" -> the lifeboat rows AWAY
//   across the water ON SCREEN — BISA (the boat translates toward the quay + seated
//   rowers + turning oars; movement forward, never treadmill).
// - "crowds gathered at the windows to watch" -> crowds of townsfolk on the quay and
//   at house windows, pointing at the burning ship — BISA (characters waving/pointing,
//   "shock" expressions).
// - "the Mont-Blanc exploded" -> the explosion: a fireball + a giant smoke column
//   towering up + a wave running ashore — BISA (effect cards + growing smoke spheres,
//   7-frame camera kick).
// - "Luckily... Unluckily..." -> a crewman shrugs (Luckily), then a close-up shocked
//   face staring at the smoke column (Unluckily) — BISA (shrug + "shock" expression).
// - "a giant fireworks warehouse" -> cutaway: one spark -> the fire creeps from box to
//   box -> the whole warehouse goes off at once — BISA (cutaway two, fire spreads
//   between the firework boxes over frames).
// - "Boston sent a relief train... through a blizzard" -> the relief train rolls
//   through falling snow ON SCREEN — BISA (3D train translating forward + snow points;
//   Stage it as: the train on its snowy track, not the whole 700 km journey).
// - "Nova Scotia has sent Boston a giant tree" -> the giant Christmas tree on Boston
//   Common + volunteers lifting it — BISA (big round fir + characters lifting, golden light).
// - "Boston's Christmas tree" -> callback: the lit tree in golden hour + END CARD — BISA.
//
// REAL-LIFE CHECK + TABEL KONTINUITAS (every change happens ON SCREEN in the named setup):
// - Mont-Blanc: waiting in the harbour (S2) -> sails in + collides + burns (S3) ->
//   explodes and is gone, only the smoke column left (S4+) — the change happens ON
//   SCREEN in the named setup.
// - Imo: sails out of the harbour (S2) -> collides (S3) -> drifts away damaged,
//   smoking (S4, S5) — the change happens ON SCREEN.
// - benzol barrels: on Mont-Blanc's deck (S2/S3a) -> one falls + bursts into flame
//   (S3c) -> gone in the explosion (S4).
// - the lifeboat: at Mont-Blanc's side (S3a) -> rowed across the water to the quay
//   (S3c/S4a) -> tied up at the quay (S4b+).
// - the Christmas tree: cut in Nova Scotia (S7a, on the train) -> carried to Boston
//   Common (S7b) -> standing lit in golden hour (S8).
// - story object vs gag prop: Mont-Blanc + her explosive cargo is the STORY OBJECT
//   (found -> collides -> burns -> explodes -> explained); the Christmas tree is the
//   second story object (the thank-you gift); cranes, barrels and the lifeboat are gag props.
export const FPS = 30;
export const TOTAL = 2201;
export const D0 = 0; // waterline (m)
export const CHANNEL_Z = -8; // Mont-Blanc's lane in the Narrows
export const IMO_Z = -6; // Imo's lane (the wrong side of the channel)
export const MONT_WAIT: V3 = [-20, 0, CHANNEL_Z]; // Mont-Blanc waiting to join the convoy
export const IMO_WAIT: V3 = [24, 0, IMO_Z]; // Imo coming the other way
export const COLLIDE: V3 = [0, 0, -7]; // where the bows meet
export const QUAY: V3 = [0, 0, 13]; // the quay edge where the lifeboat lands
export const TREE: V3 = [60, 0, 24]; // the giant Christmas tree on Boston Common
export const CUTAWAY: V3 = [0, 2, 3]; // the cutaway stage (hold + warehouse)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- story beats (frames at 30 fps, from words.json) ----------------
export const BOMB = 98;         // "bomb." 3.26 s — hook punch word (flame already burning)
export const HALIFAX = 200;     // "Halifax," 6.66 s
export const MONTBLANC = 335;   // "Mont-Blanc" 11.16 s — the freighter is named
export const CONVOY = 377;      // "convoy." 12.56 s — end of the setting sentence
export const EXPLOSIVES = 480;  // "explosives," 16.0 s — the hold cutaway
export const TNT = 511;         // "TNT," 17.04 s
export const BENZOL = 562;      // "Benzol" 18.72 s
export const IMO = 634;         // "Imo" 21.12 s — the Norwegian ship appears
export const SCRAPED = 773;     // "scraped" 25.76 s — the ships touch ON SCREEN
export const BENZOL2 = 806;     // "Benzol" 26.88 s — the barrel bursts
export const FLAME = 833;       // "flame." 27.78 s — flame on deck
export const LIFEBOATS = 886;   // "lifeboats" 29.52 s — the crew rows away
export const WATCH = 1020;      // "watch." 34.0 s — the crowd watches
export const EXPLODED = 1087;   // "exploded." 36.24 s — the blast (kick + fireball)
export const LUCKILY = 1122;    // "Luckily," 37.4 s — start of the deadpan
export const SECOND = 1167;     // "second." 38.9 s
export const UNLUCKILY = 1195;  // "Unluckily," 39.84 s — the shocked close-up
export const TNT2 = 1342;       // "TNT," 44.72 s — end of the deadpan
export const WAREHOUSE = 1397;  // "warehouse." 46.58 s — the fireworks warehouse
export const SPARK = 1427;      // "spark" 47.58 s — one spark lights the fuel
export const WAREHOUSE2 = 1507; // "warehouse" 50.24 s — the whole warehouse goes off
export const FLATTENED = 1567;  // "flattened" 52.22 s — a square mile flattened
export const WAVE = 1669;       // "wave" 55.62 s — the wave runs ashore
export const DIED = 1730;       // "died," 57.66 s — start of the consequence
export const BOSTON = 1802;     // "Boston" 60.06 s — the relief train
export const BLIZZARD = 1885;   // "blizzard." 62.82 s — end of the train beat
export const CHRISTMAS = 1922;  // "Christmas" 64.06 s — the tree is named
export const BOSTON2 = 2000;    // "Boston" 66.66 s
export const TREE_W = 2021;     // "tree" 67.38 s — the giant tree
export const CHRISTMAS2 = 2095; // "Christmas" 69.82 s — start of the callback
export const REMEMBER = 2117;   // "remember" 70.58 s
export const BUMPED = 2171;     // "bumped." 72.38 s — the last word

// ---------------- beat boundaries (frames) ----------------
// Hook 0-210 | Setting 210-470 | Action 470-890 | Snap 890-1120 |
// Deadpan 1120-1380 | Explanation 1380-1700 | Consequence 1700-2070 | Callback 2070-2201
// END CARD: f2051-2201 (the last 5 s, Subscribe + Like + Share over the callback)

/** the end card fades in over the last 5 s (f2051-2201), no new voice */
export const ENDCARD_AT = 2051;

// ---------------- animated world state (0..1, no pop-in anywhere) ----------------
/** Mont-Blanc sails in from her waiting spot (-20) to the collision point (-4.5),
 *  f 470-773 — she really travels, never teleports */
export const montX = (f: number) => -20 + 15.5 * smooth((f - 470) / 303);
/** Imo sails in from the other way (24) to the collision point (9.0), f 470-773,
 *  then drifts away damaged to x=16, f 1087-1250 */
export const imoX = (f: number) => (f < 1087 ? 24 - 15 * smooth((f - 470) / 303) : 9 + 7 * smooth((f - 1087) / 163));
/** the ships touch at "scraped" (773f): the contact flash + the benzol barrel falls */
export const scrapeU = (f: number) => smooth((f - SCRAPED) / 12);
/** flame on Mont-Blanc's deck: small at "Benzol" (806f), full at "flame" (833f),
 *  gone in the explosion (1087f) */
export const flameU = (f: number) => (f >= EXPLODED ? 0 : smooth((f - BENZOL2) / 27));
/** the lifeboat rows from Mont-Blanc's side (x=-2, z=-5) straight to the quay
 *  (x=-2, z=7), f 886-1120 — it really travels across the water, rowers seated,
 *  never a treadmill. In the hook flash-forward (f<210) it is already out at z=-4.5. */
export const boatAt = (f: number): { x: number; z: number; moving: boolean } => {
  if (f < 210) return { x: -1, z: -4.5, moving: false };
  if (f < LIFEBOATS) return { x: montX(f) + 2.5, z: -5, moving: false }; // at the ship's side
  const u = smooth((f - LIFEBOATS) / 234);
  return { x: -2, z: -5 + 12 * u, moving: u > 0.005 && u < 0.995 };
};
/** the explosion: fireball 0 -> full over f 1087-1110, smoke column rises f 1087-1400
 *  (FIX: was /613 — at f1150 the column was only 3% risen and invisible) */
export const blastU = (f: number) => smooth((f - EXPLODED) / 23);
export const smokeU = (f: number) => smooth((f - EXPLODED) / 313);
/** the fireworks warehouse: the spark at "spark" (1427f), the fire creeps from box to
 *  box f 1427-1507, the whole warehouse goes off at "warehouse" (1507f) */
export const sparkU = (f: number) => smooth((f - SPARK) / 10);
export const creepU = (f: number) => smooth((f - SPARK) / 80);
export const warehouseBoomU = (f: number) => smooth((f - WAREHOUSE2) / 18);
/** the wave runs ashore at "wave" (1669f), over 60 f */
export const waveU = (f: number) => smooth((f - WAVE) / 60);
/** the relief train rolls forward along its snowy track, f 1700-1885 — it really travels */
export const trainX = (f: number) => -62 + 20 * smooth((f - 1700) / 185);
/** the end card overlay: 0 before f2051, ramps in over 15 f */
export const endcardU = (f: number) => smooth((f - ENDCARD_AT) / 15);

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night";
export type Crowd = "hook" | "setting" | "action" | "snap" | "deadpan" | "explain" | "consequence" | "callback";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 210, light: "day", crowd: "hook", tau: (t) => t },         // hook: STOP SCROLL — the bows touch + flame, the crew shocked
  { id: 2, a: 210, b: 470, light: "day", crowd: "setting", tau: (t) => t },   // setting: the packed harbour wide, Mont-Blanc waiting
  { id: 3, a: 470, b: 890, light: "day", crowd: "action", tau: (t) => t },    // action: the hold cutaway, the ships close in, they scrape + burn
  { id: 4, a: 890, b: 1120, light: "day", crowd: "snap", tau: (t) => t },     // snap: the lifeboat rows away, the crowd watches, THE EXPLOSION
  { id: 5, a: 1120, b: 1380, light: "day", crowd: "deadpan", tau: (t) => t }, // deadpan: luckily it was over in a second — unluckily, the biggest ever
  { id: 6, a: 1380, b: 1700, light: "day", crowd: "explain", tau: (t) => t }, // explanation: THE CUTAWAY — the fireworks warehouse + the flattened mile
  { id: 7, a: 1700, b: 2070, light: "day", crowd: "consequence", tau: (t) => t }, // consequence: the relief train in the blizzard, then the tree (golden)
  { id: 8, a: 2070, b: TOTAL, light: "golden", crowd: "callback", tau: (t) => t }, // callback: the lit tree + END CARD
];
/** crossfades (frames) at place/time changes; longer (18 f) at the callback echo */
export const XFADE: Record<number, number> = { 2: 8, 3: 8, 4: 8, 5: 8, 6: 8, 7: 8, 8: 18 };
export const FLASH_AT = 210;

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
// S1 hook — STOP SCROLL. The two bows are ALREADY touching + flame on deck from frame 0.
// S1a: tight close-up on the touching bows + flame (the impossible moment, first
// second). S1b (hard cut at f=60): the flame on Mont-Blanc's deck, big. S1c (hard cut
// at f=120): the lifeboat medium — the shocked crew rowing away. No calm harbour wide.
// S2 setting: the packed harbour wide (ships, houses, cranes, quay), then a glide to
// Mont-Blanc waiting at "Mont-Blanc" (335f)
// S3 action: S3a the HOLD CUTAWAY (clean, like the es puter bucket) at "explosives"
// (480f); S3b the two ships closing in; S3c the scrape + flame at "scraped" (773f)
// S4 snap: S4a the lifeboat rowing to the quay (TRACKING — the camera follows the
// boat); S4b the crowd watching the burning ship, then THE EXPLOSION at f1087
// S5 deadpan: S5a the crewman shrugs on the quay at "Luckily" (1122f); S5b the
// close-up — he stares at the towering smoke column at "Unluckily" (1195f)
// S6 explanation — THE CUTAWAY (like the es puter bucket): S6a the fireworks
// warehouse — one spark, the fire creeps, the whole warehouse goes off at f1507;
// S6b the flattened mile + the wave running ashore
// S7 consequence: S7a the relief train rolling through the blizzard (snow falling);
// S7b the giant tree on Boston Common in golden hour, volunteers lifting it
// S8 callback — echo of the hook in golden light: the lit tree, medium, then the
// close-up — the tree glowing as the last words land, END CARD over it
const S1a = (f: number) => dolly([16, 10, 8], [0, 2, -7], pushK(f, 0, 0.0008), { fov: 50 }); // bows touching + flame, close-up — HIGH from the south-east, looking down the channel so BOTH bows + the flame read (FIX: was (14,3.5,-1) — the Imo's lifeboat filled the frame)
const S1b = (f: number) => dolly([-7, 6.5, 3], [0, 2.5, -7.5], pushK(f, 60, 0.0012), { fov: 44 }); // flame on deck, big — from above-south so the deck + flame read (FIX: was (-3.5,3,-2) — the hull side filled the frame, no flame visible)
const S1c = (f: number) => dolly([4.5, 2.2, 2.5], [-1, 1.2, -5], pushK(f, 120, 0.0012), { fov: 46 }); // lifeboat medium, shocked crew
const S2a = (f: number) => dolly([-30, 10, 24], [0, 2, -10], pushK(f, 210, 0.0012), { fov: 50 }); // the packed harbour wide (FIX: was (-24,10,20) — inside the (-24,20) house)
const S2b = (f: number) => dolly([-26, 3, 0], [-20, 2, -8], pushK(f, 335, 0.0015), { fov: 46 }); // Mont-Blanc waiting, medium
const S3a = (f: number) => dolly([0, 3.2, 10], [0, 2.2, 3], pushK(f, 470, 0.0012), { fov: 46 }); // THE HOLD CUTAWAY
const S3b = (f: number) => dolly([-2, 4, 4], [2, 1.5, -7], pushK(f, 634, 0.0015), { fov: 48 }); // the two ships closing in
const S3c = (f: number) => dolly([5, 2.5, 0], [0, 1.5, -7.5], pushK(f, 773, 0.0015), { fov: 46 }); // the scrape + flame
const S4a = (f: number) => { const b = boatAt(f); return dolly([b.x - 4, 2.2, b.z + 4.5], [b.x, 1.0, b.z], pushK(f, 890, 0.0015), { fov: 46 }); }; // TRACKS the rowing lifeboat
const S4b = (f: number) => dolly([-6, 3, 6], [0, 4, -8], pushK(f, 1020, 0.0012), { fov: 46 }); // the crowd + the burning ship + THE BLAST
const S5a = (f: number) => dolly([0, 2.5, 21], [-4, 1.2, 13], pushK(f, 1122, 0.0015), { fov: 46 }); // the crewman shrugs on the quay (FIX: was z=18 — the two crewmen were cut off at the frame edges)
const S5b = (f: number) => dolly([-2, 1.8, 17.5], [-1.5, 2.5, 2], pushK(f, 1195, 0.0018, 0.004, 30), { fov: 42 }); // shocked close-up — the captain in the foreground, the TOWERING smoke column behind him (FIX: was looking at the quay — the column was 29° off-axis, out of frame)
const S6a = (f: number) => dolly([0, 3.2, 10], [0, 2.2, 3], pushK(f, 1380, 0.0012), { fov: 46 }); // THE FIREWORKS WAREHOUSE CUTAWAY
const S6b = (f: number) => dolly([-18, 8, 18], [5, 1, -5], pushK(f, 1507, 0.0012), { fov: 52 }); // the flattened mile + the wave
const S7a = (f: number) => { const tx = trainX(f); return dolly([tx - 6, 3, 32], [tx + 2, 1.5, 26], pushK(f, 1700, 0.0015), { fov: 46 }); }; // TRACKS the relief train in the blizzard
const S7b = (f: number) => dolly([46, 4, 40], [60, 4, 24], pushK(f, 1885, 0.0015), { fov: 46 }); // the giant tree, golden hour — pulled back so the tree + volunteers + Common all read (FIX: was (52,3,34) — the tree filled the whole frame)
const S8a = (f: number) => dolly([48, 3.5, 38], [60, 4, 24], pushK(f, 2070, 0.0012), { fov: 46 }); // the lit tree, medium (golden) — pulled back so the 9 m tree + volunteers fit
const S8b = (f: number) => dolly([50, 4, 36], [60, 5, 24], pushK(f, 2135, 0.0018, 0.004, 30), { fov: 42 }); // the tree close-up (golden) — FIX: was (57,2.2,28), inside the canopy (frame was all green)

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 60, cut: true, s: S1b }, // hard cut at 2 s: bows -> flame on deck
    { f: 120, cut: true, s: S1c }, // hard cut at 4 s: flame -> the lifeboat
  ],
  2: [
    { f: 210, s: S2a },
    { f: 335, dur: 30, s: S2b },
  ],
  3: [
    { f: 470, s: S3a },
    { f: 634, cut: true, s: S3b }, // hard cut: hold cutaway -> the ships closing in
    { f: 773, cut: true, s: S3c }, // hard cut: approach -> the scrape + flame
  ],
  4: [
    { f: 890, s: S4a },
    { f: 1020, cut: true, s: S4b }, // hard cut: the rowing boat -> the crowd + the blast
  ],
  5: [
    { f: 1122, s: S5a },
    { f: 1195, dur: 28, s: S5b },
  ],
  6: [
    { f: 1380, s: S6a },
    { f: 1507, cut: true, s: S6b }, // hard cut: warehouse -> the flattened mile
  ],
  7: [
    { f: 1700, s: S7a },
    { f: 1885, cut: true, s: S7b }, // hard cut: blizzard train -> golden Boston Common
  ],
  8: [
    { f: 2070, s: S8a },
    { f: 2135, dur: 28, s: S8b },
  ],
};

// impact kicks: the hook punch on "bomb" (98f), the blast on "exploded" (1087f), the
// callback punch on "bumped" (2171f). Flip sign every frame, decay over 7 f each.
const KICKS: [number, number][] = [
  [BOMB / FPS, 0.4],
  [EXPLODED / FPS, 0.5],
  [BUMPED / FPS, 0.4],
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
