// Timeline of the Violet Jessop short — "She Survived Three Shipwrecks — Including
// the Titanic." (Video 34, True Toon Tales).
// Vertical 9:16, 720x1280, 30 fps, 2564 frames (85.46 s voice, words.json:
// ~/cartoon-shorts-10/violet-jessop/voice/words.json, 278 words). Shots timed to the
// voice words; camera grammar from the bridge short: continuous slow push-ins
// (creeping holds), smootherstep glides 18-40 f, big reframes are cuts, impacts
// are 7-frame kicks that flip sign every frame, no hand-held float, no whip-pans.
// Every visual reaction lands 0-3 frames before its word.
//
// KUALITAS REFERENSI — VIDEO ES PUTER (Kondo, 2 Des 2026): round smooth shapes
// (sphere tree canopies, big round character heads + full round bodies, high-segment
// cylinders), characters BIG in frame (medium/close-up dominant, 60-70% frame height),
// warm soft light, harmonious palette, CLEAN cutaways (here: the lifeboat close-up +
// the three-ships cutaway), cameras wide -> medium -> close-up -> cutaway -> high
// angle -> golden hour. No sharp boxes, no facets.
//
// HARUS BANYAK — DIPERKETAT (Kondo, 1 Des 2026): houses, trees, clouds, rocks,
// lifeboats, PEOPLE are MANY in every scene — dense but neat; people are MANY and
// whole; renders must be PERFECT (no broken/half-missing/floating shapes); flow CLEAR
// (every shot reads in 1 s, cause -> effect visible); angles CLEAR, NEAT, SMOOTH
// (subject always clear, camera smooth, holds always creeping).
//
// HARUS NYATA / SAMA PERSIS DENGAN DUNIA NYATA (Kondo, 1 Des 2026): everything looks
// like the real world and EXACTLY like it. The Olympic-class liners MUST look like
// real ocean liners (black hull, white superstructure, FOUR buff-yellow funnels with
// black tops, masts); the warship Hawke is grey and smaller; the iceberg is a white
// rounded mound; lifeboats are wooden boats with white interiors; Violet wears a
// navy stewardess uniform (S2-S5) and a white nurse uniform with a red-cross cap
// (S6). Characters MOVE and look good and FOLLOW THE FLOW; camera angles are good
// (subject clear, tracking shots follow the action, smooth glide, movement looks
// real). RENDER MUST MATCH (result = script + shot plan) and ANTI-BUG.
//
// TANPA GLITCH, TANPA BUG, TANPA GETAR (Kondo, 1 Dec 2026): no glitch, bug, flicker
// or shake — smooth camera, stable characters, no black/white/frozen frames, no
// blinking/appearing-disappearing elements.
//
// WORLD LAYOUT (metres, y=0 sea/dock level, front faces +z):
// - SEA: z in [-120, -5], a big blue plane at y=0 with white foam lines + waves.
// - DOCK/QUAY: z in [-5, 45], grey stone; houses ring the dock at |x| >= 26, z 5..40;
//   trees along the dock edges; a park lawn at (-55..-35, 15..45).
// - OLYMPIC (dock, upright): centre (-6,0,-30), length 42 m along x, beam 6 m.
// - HAWKE (grey warship): centre (24,0,-28), length 16 m, angled toward Olympic.
// - TITANIC (night): centre (0,0,-48); ICEBERG at (14,0,-40), a white rounded mound.
// - CARPATHIA (smaller liner, dawn): centre (18,0,-38).
// - BRITANNIC (sinking, stern-up): centre (4,0,-52), tilted by britannicTilt(f).
// - LIFEBOAT 16: animated (lifeboatPos) — lowers from Titanic's side (S4), beside
//   Carpathia (S5), drifting toward Britannic's propellers (S6), golden echo (S9).
// - THREE MINI SHIPS (S7 cutaway): small liners at (-8,0,-22), (0,0,-26), (8,0,-22).
// Camera lesson from Video 17 (D.B. Cooper v3): a tree trunk 1.3 m from the S1b
// camera swept a 98% dark-red void across the frame. Every camera path here keeps
// >= 5 m from every tree trunk AND >= 2 m from every ship hull — water close-up
// cameras look along the sea, never through a hull. Verified by
// ~/cartoon-shorts-10/violet-jessop/check-clearance.py.
//
// RIG CHECK (every script action: BISA, or "Stage it as" — skill 3d-video-studio):
// - "jumped into the sea as a giant ship sank behind her" -> hook CLOSE-UP: Violet
//   IN the water from frame 0 (waist-up card at sea level, shocked face), the
//   Britannic's stern rearing behind her — BISA (card at y≈0.3, sea plane occludes
//   her legs; ship = 3D tilted hull behind).
// - "collided with the warship Hawke, tearing a great gash" -> two ships side by
//   side, Hawke's bow touching Olympic's side + a dark gash quad on the hull, the
//   dock crowd pointing — BISA (ships = 3D hulls/funnels; gash = dark painted quad).
// - "ordered into lifeboat sixteen... an officer pressed a baby into her arms" ->
//   night deck: the officer hands Violet a small white bundle (the baby = 3D
//   swaddled bundle prop at her arms), then the lifeboat lowers — BISA (bundle prop
//   in world.ts; Violet in the lifeboat holding it; the boat descends 3 m).
// - "Carpathia found them at dawn" -> dawn wide: Carpathia beside the lifeboat,
//   golden light, Violet waving — BISA.
// - "forgotten... her toothbrush" -> deadpan close-up: Violet pats her empty pocket,
//   shrugs — BISA (stand + headTilt + hands-up wave).
// - "mine exploded... propellers... keel struck her head" -> Britannic tilts
//   stern-up, the lifeboat drifts toward the SPINNING propellers (rotating 3D
//   blades), Violet jumps (card drops into the water), splash + shocked face —
//   BISA (propeller = rotating 3D blades; jump = card y animates down).
// - "a cat with nine lives" -> CUTAWAY: Violet calm on a sunny promenade while
//   THREE small ship silhouettes sit behind her on the sea — BISA (three mini
//   ship models in a row = the visual of the analogy).
// - "went back to sea for thirty more years" -> older Violet (grey hair) WALKING
//   FORWARD along the deck with crew, golden light — BISA (walk cycle + forward
//   travel, never in place).
//
// REAL-LIFE CHECK + TABEL KONTINUITAS (every change happens ON SCREEN in the named setup):
// - the ships: Olympic (S2-S3, docked then colliding) -> Titanic (S4, night, iceberg,
//   sinking) -> Carpathia (S5, dawn rescue) -> Britannic (S1 hook + S6, sinking
//   stern-up). Each ship appears only in its own beat; no ship teleports.
// - Violet: in the water (S1 hook) -> stewardess on the dock (S2) -> on Olympic's
//   deck (S3) -> in lifeboat 16 with the baby (S4) -> on Carpathia's deck (S5) ->
//   nurse jumping from the Britannic's lifeboat (S6) -> calm on a sunny promenade
//   (S7) -> older, walking the deck (S8) -> waving in the lifeboat, golden (S9).
// - The baby bundle: handed to Violet in S4 (officer, night deck) -> in her arms in
//   the lifeboat (S4-S5) -> taken by the mother on Carpathia (S5, staged: a woman
//   steps in, takes the bundle, walks away) -> gone after S5.
// - The toothbrush: never shown as a prop — a spoken joke only (Violet pats an empty
//   pocket in S5).
// - Story object: THE THREE SHIPS (each disaster is a different ship; Violet is the
//   constant).
export const FPS = 30;
export const TOTAL = 2564;
export const D0 = 0; // sea/dock level (m)
export const OLYMPIC: V3 = [-6, 0, -30]; // Olympic centre (42 m long along x, beam 6 m)
export const HAWKE: V3 = [24, 0, -28]; // HMS Hawke centre (16 m grey warship)
export const TITANIC: V3 = [0, 0, -48]; // Titanic centre (night)
export const ICEBERG: V3 = [14, 0, -40]; // iceberg (white rounded mound)
export const CARPATHIA: V3 = [18, 0, -38]; // Carpathia centre (smaller liner, dawn)
export const BRITANNIC: V3 = [4, 0, -52]; // Britannic centre (sinking stern-up)
export const MINI_SHIPS: V3[] = [[-8, 0, -22], [0, 0, -26], [8, 0, -22]]; // S7 cutaway: three small liners
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- story beats (frames at 30 fps, from words.json) ----------------
export const SEA = 29;           // "sea" 0.98 s — the hook's first image word
export const LIVED = 106;        // "lived." 3.54 s — hook punch word (Violet already in the water)
export const BECAUSE = 251;      // "because" 8.36 s — the motive lands before 10 s
export const VIOLET2 = 331;      // "Violet" 11.03 s — start of the setting
export const OLYMPICW = 566;     // "Olympic," 18.87 s
export const THAT = 645;         // "That" 21.51 s — start of the action (September)
export const COLLIDED = 683;     // "collided" 22.77 s — the impact
export const GASH = 751;         // "gash" 25.03 s — the tear in Olympic's side
export const TITANICW = 867;     // "Titanic." 28.91 s — end of the action
export const ON = 897;           // "On" 29.89 s — start of the snap (April night)
export const ICEBERGW = 997;     // "iceberg" 33.23 s
export const SANK = 1014;        // "sank." 33.81 s
export const BABY = 1139;        // "baby" 37.97 s — the officer hands her the baby
export const LUCKILY = 1263;     // "Luckily," 42.09 s — start of the deadpan
export const CARPATHIAW = 1299;  // "Carpathia" 43.29 s
export const UNLUCKILY = 1362;   // "Unluckily," 45.39 s — Violet pats her empty pocket
export const TOOTHBRUSH = 1462;  // "toothbrush." 48.73 s — end of the deadpan
export const FOUR = 1491;        // "Four" 49.69 s — start of the Britannic beat
export const MINE = 1653;        // "mine" 55.11 s — the explosion
export const HOUR = 1740;        // "hour." 57.99 s — the ship sank in under an hour
export const PROPELLERS = 1817;  // "propellers," 60.55 s — the lifeboat drifts toward them
export const JUMPED = 1843;      // "jumped" 61.43 s — she jumps into the sea
export const KEEL = 1882;        // "keel" 62.73 s — the keel strikes her head
export const HEAD = 1900;        // "head." 63.33 s — end of the Britannic beat
export const SO = 1922;          // "So" 64.07 s — start of the explanation
export const LIVES = 2019;       // "lives." 67.31 s — the cat with nine lives
export const COLLISIONW = 2091;  // "collision," 69.71 s
export const MOMENT = 2242;      // "moment." 74.73 s — end of the explanation
export const SHE8 = 2263;        // "She" 75.43 s — start of the consequence
export const SKULL = 2281;       // "skull," 76.03 s
export const PEOPLE = 2407;      // "People" 80.23 s — start of the callback
export const MISS = 2441;        // "Miss" 81.37 s — "Miss Unsinkable"
export const FAILED = 2534;      // "failed." 84.45 s — callback punch word, the last word

// ---------------- beat boundaries (frames) ----------------
// Hook 0-331 | Setting 331-645 | Action 645-897 | Snap 897-1263 | Deadpan 1263-1491 |
// Britannic 1491-1922 | Explanation 1922-2263 | Consequence 2263-2407 | Callback 2407-2564
// END CARD: f2414-2564 (the last 5 s, Subscribe + Like + Share over the callback)

/** the end card fades in over the last 5 s (f2414-2564), no new voice */
export const ENDCARD_AT = 2414;

// ---------------- animated world state (0..1, no pop-in anywhere) ----------------
/** Britannic's stern-up tilt: 0 before the mine (1653f), ramps to 0.32 rad by "hour" (1740f) */
export const britannicTilt = (f: number) => 0.32 * smooth((f - MINE) / (HOUR - MINE));
/** Britannic sinks: y 0 -> -2.5 m from the mine (1653f) to the end of the beat (1922f) */
export const britannicSink = (f: number) => -2.5 * smooth((f - MINE) / (HEAD - MINE + 22));
/** Titanic lists and sinks after "sank." (1014f): list 0 -> 0.12 rad, y 0 -> -1.5 m by the deadpan (1263f) */
export const titanicList = (f: number) => 0.12 * smooth((f - SANK) / (LUCKILY - SANK));
export const titanicSink = (f: number) => -1.5 * smooth((f - SANK) / (LUCKILY - SANK));
/** the mine explosion flash: 1 at MINE (1653f), decaying over 12 f */
export const explosionU = (f: number) => (f >= MINE && f < MINE + 12 ? 1 - (f - MINE) / 12 : 0);
/** the propellers spin faster as the lifeboat drifts toward them in S6 */
export const propellerAngle = (f: number) => f * (f < PROPELLERS ? 0.05 : 0.35);

/** Lifeboat 16's position. S4: lowers from Titanic's side (y 3.5 -> 0.4) between
 *  "sank." (1014f) and "baby" (1139f), then sits on the water. S5: beside Carpathia.
 *  S6: drifts from (10, 0.4, -40) toward the propellers (14, 0.4, -44). S9: golden echo. */
export const lifeboatPos = (f: number): { x: number; y: number; z: number } => {
  if (f < SANK) return { x: -2, y: 3.5, z: -38 };
  if (f < BABY) { const u = smooth((f - SANK) / (BABY - SANK)); return { x: -2 + 2 * u, y: 3.5 - 3.1 * u, z: -38 + 4 * u }; }
  if (f < LUCKILY) return { x: 0, y: 0.4, z: -34 };
  if (f < FOUR) return { x: 8, y: 0.4, z: -30 };
  if (f < JUMPED) { const u = smooth((f - FOUR) / (JUMPED - FOUR)); return { x: 10 + 4 * u, y: 0.4, z: -40 - 4 * u }; }
  if (f < PEOPLE) return { x: 14, y: 0.4, z: -44 };
  return { x: 0, y: 0.4, z: -12 };
};
/** Violet IN the water (hook S1 + jump S6c): the card's soles sit 0.9 m BELOW the
 *  sea plane (y=0) so the water occludes her legs and she reads waist-deep; she
 *  bobs gently on the waves. After the jump (1843f) she drops from the lifeboat
 *  into the sea. */
export const violetWaterY = (f: number) => {
  if (f < JUMPED) return -0.9 + 0.08 * Math.sin(f * 0.08);
  if (f < JUMPED + 20) { const u = smooth((f - JUMPED) / 20); return -0.5 - 0.4 * u + 0.08 * Math.sin(f * 0.08); }
  return -0.9 + 0.08 * Math.sin(f * 0.08);
};
/** the end card overlay: 0 before f2414, ramps in over 15 f */
export const endcardU = (f: number) => smooth((f - ENDCARD_AT) / 15);

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night";
export type Crowd = "hook" | "setting" | "action" | "snap" | "deadpan" | "britannic" | "explain" | "consequence" | "callback";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 331, light: "day", crowd: "hook", tau: (t) => t },        // hook: STOP SCROLL — Violet IN the water, the Britannic sinking behind her
  { id: 2, a: 331, b: 645, light: "day", crowd: "setting", tau: (t) => t },   // setting: the dock, the Olympic at berth, Violet walks forward
  { id: 3, a: 645, b: 897, light: "day", crowd: "action", tau: (t) => t },    // action: Olympic + Hawke collide, the gash, the crowd points
  { id: 4, a: 897, b: 1263, light: "night", crowd: "snap", tau: (t) => t },   // snap: Titanic at night, the iceberg, lifeboat 16 lowers, the baby
  { id: 5, a: 1263, b: 1491, light: "day", crowd: "deadpan", tau: (t) => t },  // deadpan: Carpathia at dawn — unluckily, the toothbrush
  { id: 6, a: 1491, b: 1922, light: "day", crowd: "britannic", tau: (t) => t }, // britannic: the mine, the tilt, the propellers, the jump, the keel
  { id: 7, a: 1922, b: 2263, light: "day", crowd: "explain", tau: (t) => t },  // explanation: THE CUTAWAY — three small ships behind calm Violet
  { id: 8, a: 2263, b: 2407, light: "golden", crowd: "consequence", tau: (t) => t }, // consequence: older Violet walks the deck, golden light
  { id: 9, a: 2407, b: TOTAL, light: "golden", crowd: "callback", tau: (t) => t }, // callback: echo of the hook in golden light + END CARD
];
/** crossfades (frames) at place/time changes; longer (18 f) at the callback echo */
export const XFADE: Record<number, number> = { 2: 8, 3: 8, 4: 8, 5: 8, 6: 8, 7: 8, 8: 8, 9: 18 };
export const FLASH_AT = 331;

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
// S1 hook — STOP SCROLL. Violet is ALREADY in the water from frame 0, the Britannic
// sinking behind her.
// S1a: tight close-up on Violet in the water, shocked face, waves around her.
// S1b (hard cut at f=60): the wide — the Britannic stern-up, lifeboats, the sea.
// S1c (hard cut at f=150): medium — Violet in the water + the sinking ship behind.
const S1a = (f: number) => dolly([0, 1.6, -4.5], [0.5, 1.2, -20], pushK(f, 0, 0.0008), { fov: 46 });
const S1b = (f: number) => dolly([0, 4, 6], [2, 1.5, -32], pushK(f, 60, 0.0012), { fov: 52 });
const S1c = (f: number) => dolly([1, 2.2, 2], [1, 1.2, -20], pushK(f, 150, 0.001), { fov: 46 });
// S2 setting: the dock wide, the Olympic at berth — Violet + stewardesses WALK
// FORWARD along the dock; then Violet looks up at the Olympic, pointing.
const S2a = (f: number) => {
  // TRACKING shot: the camera walks beside Violet as she walks the dock, so she
  // never leaves the 9:16 frame (QA still f566: the fixed wide lost her — she
  // walked up to 34 deg off-axis, out of the ~15 deg half-FOV, invisible).
  const u = smooth((f - VIOLET2) / (OLYMPICW - VIOLET2));
  const wx = -6 + 4 * u, wz = 24 - 16 * u;
  return dolly([-16, 2.2, wz + 8], [wx, 1.8, wz], pushK(f, 331, 0.0012), { fov: 52 });
};
const S2b = (f: number) => dolly([0.5, 2.0, 14], [0, 1.3, 6], pushK(f, 566, 0.0015), { fov: 44 });
// S3 action: the collision — Olympic's side + Hawke's bow touching, the dock crowd
// pointing; then the close-up on the gash in Olympic's side.
const S3a = (f: number) => dolly([0, 4, 6], [8, 2.5, -29], pushK(f, 645, 0.0012), { fov: 50 });
const S3b = (f: number) => dolly([6, 3, -12], [10, 2, -29], pushK(f, 751, 0.0015), { fov: 44 });
// S4 snap (night): the Titanic wide at night, then the iceberg + the ship, then the
// lifeboat close-up — Violet in the boat, holding the baby bundle.
const S4a = (f: number) => dolly([0, 4, 10], [0, 4, -48], pushK(f, 897, 0.0012), { fov: 52 });
const S4b = (f: number) => dolly([10, 3, -8], [8, 2, -42], pushK(f, 997, 0.0012), { fov: 46 });
const S4c = (f: number) => { const b = lifeboatPos(f); return dolly([b.x + 1.5, 2.5, b.z + 8], [b.x, 2.2, b.z], pushK(f, 1139, 0.0015), { fov: 44 }); };
// S5 deadpan: Carpathia at dawn beside the lifeboat — then Violet on Carpathia's deck,
// patting her empty pocket.
const S5a = (f: number) => dolly([2, 3, -6], [12, 3, -36], pushK(f, 1263, 0.0012), { fov: 50 });
const S5b = (f: number) => dolly([10, 2.5, -28], [13, 2, -34], pushK(f, 1362, 0.0015), { fov: 44 });
// S6 britannic: the mine flash + the tilt — then the lifeboat drifting toward the
// spinning propellers — then Violet in the water, the keel passing.
const S6a = (f: number) => dolly([0, 5, 8], [4, 5, -52], pushK(f, 1491, 0.0012), { fov: 52 });
const S6b = (f: number) => { const b = lifeboatPos(f); return dolly([b.x - 4, 2.5, b.z + 10], [b.x + 2, 1.5, b.z - 2], pushK(f, 1653, 0.0012), { fov: 46 }); };
const S6c = (f: number) => dolly([4, 2.5, -36], [10, 1.2, -44], pushK(f, 1843, 0.0015), { fov: 46 });
// S7 explanation — THE CUTAWAY: Violet calm on a sunny promenade, THREE small ships
// behind her on the sea (the visual of the "cat with nine lives" analogy).
const S7a = (f: number) => dolly([1.5, 2.0, 14], [0, 1.5, -10], pushK(f, 1922, 0.0012), { fov: 46 });
// S8 consequence: older Violet WALKS FORWARD along the deck with crew, golden light.
const S8a = (f: number) => dolly([-2, 2.2, 16], [0, 1.4, 6], pushK(f, 2263, 0.0012), { fov: 46 });
// S9 callback — echo of the hook in golden light: Violet in the lifeboat, waving, the
// golden sea — then the close-up as the last words land, END CARD.
const S9a = (f: number) => dolly([2, 2.0, -4], [0, 1.8, -12], pushK(f, 2407, 0.0012), { fov: 50 });
const S9b = (f: number) => dolly([1.2, 2.0, -5], [0, 1.4, -12], pushK(f, 2534, 0.0018, 0.004, 30), { fov: 44 });

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 60, cut: true, s: S1b }, // hard cut at 2 s: Violet in the water -> the sinking ship wide
    { f: 150, cut: true, s: S1c }, // hard cut at 5 s: the wide -> Violet + the ship, medium
  ],
  2: [
    { f: 331, s: S2a },
    { f: 566, dur: 30, s: S2b },
  ],
  3: [
    { f: 645, s: S3a },
    { f: 751, cut: true, s: S3b }, // hard cut at "gash": the collision -> the tear in the hull
  ],
  4: [
    { f: 897, s: S4a },
    { f: 997, cut: true, s: S4b }, // hard cut at "iceberg": the ship wide -> the iceberg
    { f: 1139, cut: true, s: S4c }, // hard cut at "baby": the iceberg -> the lifeboat close-up
  ],
  5: [
    { f: 1263, s: S5a },
    { f: 1362, cut: true, s: S5b }, // hard cut at "Unluckily": the rescue wide -> Violet's empty pocket
  ],
  6: [
    { f: 1491, s: S6a },
    { f: 1653, cut: true, s: S6b }, // hard cut at "mine": the tilt -> the lifeboat near the propellers
    { f: 1843, cut: true, s: S6c }, // hard cut at "jumped": the lifeboat -> Violet in the water
  ],
  7: [
    { f: 1922, s: S7a },
  ],
  8: [
    { f: 2263, s: S8a },
  ],
  9: [
    { f: 2407, s: S9a },
    { f: 2534, dur: 28, s: S9b },
  ],
};

// impact kicks: the hook punch on "lived" (106f), the collision (683f), the mine
// (1653f), the keel strike (1882f), the callback punch on "failed" (2534f).
// Flip sign every frame, decay over 7 f.
const KICKS: [number, number][] = [
  [LIVED / FPS, 0.4],
  [COLLIDED / FPS, 0.5],
  [MINE / FPS, 0.5],
  [KEEL / FPS, 0.4],
  [FAILED / FPS, 0.4],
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
