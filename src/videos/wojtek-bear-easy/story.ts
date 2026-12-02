// Timeline of the Wojtek the Bear short — "A Bear Joined the Army — and Carried
// Artillery Shells." (Video 35, True Toon Tales).
// Vertical 9:16, 720x1280, 30 fps, 2546 frames (84.87 s voice, words.json:
// ~/cartoon-shorts-10/wojtek-bear/voice/words.json, 269 words, 268 recognised).
// Shots timed to the voice words; camera grammar from the bridge short: continuous
// slow push-ins (creeping holds), smootherstep glides 18-40 f, big reframes are cuts,
// impacts are 7-frame kicks that flip sign every frame, no hand-held float, no whip-pans.
// Every visual reaction lands 0-3 f before its word.
//
// KUALITAS REFERENSI — VIDEO ES PUTER (Kondo, 2 Des 2026): this video must look as
// good as the reference es puter video: round smooth shapes (sphere tree canopies,
// big round character heads + full round bodies, high-segment cylinders), characters
// BIG in frame (medium/close-up dominant, 60-70% frame height), warm soft light,
// harmonious palette, CLEAN cutaways (here: the PAWS + CRATE close-up), cameras
// wide -> medium -> close-up -> cutaway -> high angle -> golden hour.
// No sharp boxes, no facets.
//
// HARUS BANYAK — DIPERKETAT (Kondo, 1 Des 2026): houses/tents, trees, clouds,
// rocks, PEOPLE are MANY in every scene — dense but neat; people are MANY and whole;
// renders must be PERFECT (no broken/half-missing/floating shapes); flow CLEAR
// (every shot reads in 1 s, cause -> effect visible); angles CLEAR, NEAT, SMOOTH
// (subject always clear, camera smooth, holds always creeping).
//
// HARUS NYATA / SAMA PERSIS DENGAN DUNIA NYATA (Kondo, 1 Des 2026): everything
// looks like the real world and EXACTLY like it (shape, colour, size, proportion,
// movement — recognisable in 1 s, nothing "roughly"). Wojtek MUST look like a real
// Syrian brown bear (big brown body, round ears, lighter snout, standing on his
// hind legs to carry); the artillery guns MUST look like real guns (long barrel,
// big wheels, trail); Monte Cassino MUST be a real mountain with monastery ruins
// on top; the Polish soldiers wear real 1940s uniforms. Characters MOVE and look
// good (walk cycle that MOVES FORWARD, pointing, matching expressions) and FOLLOW
// THE FLOW; camera angles are good (subject clear, tracking shots follow the
// action, smooth glide, movement looks real). RENDER MUST MATCH (result = script
// + shot plan, nothing missing/changed/appearing on its own) and ANTI-BUG
// (no missing elements, broken shapes, floating / clipping, flicker, black/white/
// frozen frames, out-of-sync sound).
//
// TANPA GLITCH, TANPA BUG, TANPA GETAR (Kondo, 1 Des 2026): the final render must
// have NO glitch, bug, flicker or shake — smooth camera, stable characters, no
// black/white/frozen frames, no blinking/appearing-disappearing elements.
//
// WORLD LAYOUT (metres, y=0 ground, front faces +z):
// - BATTLEFIELD (x -15..15, z -5..35): the supply path runs along z from the TRUCK
//   (z=26) to the GUNS (z=-2). Crates stacked by the truck, sandbags along the path.
//   Monte Cassino mountain rises at z=-60 with monastery ruins on top.
// - CAMP (x 25..55, z 0..30): tents, crates, a flag pole, the enlistment table.
// - MOUNTAIN PASS (x -55..-25, z -5..25): rocky pass in Iran, dirt road, big rocks.
// - ZOO (x -55..-25, z 40..65): low fence, trees, benches, MANY visitors.
// - STATUE GARDEN (x 25..55, z 40..65): stone plinth with the bronze bear +
//   bronze soldier, golden light.
// Camera lesson from Video 17 (D.B. Cooper v3): a tree trunk 1.3 m from the S1b
// camera swept a 98% dark-red void across the frame. Every camera path here keeps
// >= 5 m from every tree trunk AND >= 2 m from every gun/truck/tent. Verified by
// ~/cartoon-shorts-10/wojtek-bear/check-clearance.py.
//
// RIG CHECK (every script action: BISA, or "Stage it as" — skill 3d-video-studio):
// - "walked into battle on two legs, carrying an artillery shell" -> HOOK: close-up
//   of Wojtek standing on hind legs, shell in both front paws, WALKING FORWARD along
//   the path past stunned soldiers — BISA (bear = custom 2D card drawn with the Pen
//   API; shell = 3D prop at his chest; march mode + forward travel, never in place).
// - "found a tiny orphan cub, bought him from a shepherd boy" -> mountain pass:
//   soldier kneels (SIT mode), hands coins to a boy, small cub card beside them —
//   BISA (cub = smaller bear card; coins = small gold discs).
// - "enlisted the bear... service number, paybook" -> camp: officer hands Wojtek a
//   paper (paybook) + a small cap on his head; soldiers cheer — BISA (paybook =
//   small white card prop; cap = drawn on the bear card).
// - "stood up on his hind legs, and copied them" -> battlefield: soldiers carry
//   crates (march forward); Wojtek watches on all fours, then a HARD CUT at "stood"
//   to him standing and lifting a crate — BISA (two bear draw modes: "quad" side
//   view on all fours, "stand" front view; the cut carries the rise).
// - "carried shells to the guns, never dropping one" -> Wojtek walks FORWARD along
//   the supply path from truck to gun, shell/crate in paws — BISA (march + forward
//   travel; the shell/crate is a 3D prop that follows his chest).
// - "promoted him to corporal" -> officer pins two stripes on Wojtek's shoulder;
//   Wojtek salutes (paw up = wave arm) — BISA (stripes = small chevron card on the
//   bear's shoulder; salute = wave).
// - "strong friend helps you carry heavy shopping bags" -> CUTAWAY: close-up of
//   Wojtek's paws gripping a crate + a soldier straining under a crate beside him
//   — BISA (the crate IS the visual of the analogy).
// - "Edinburgh Zoo... statue stands in Edinburgh" -> zoo: Wojtek sitting behind a
//   low fence, MANY visitors waving; then golden-hour statue: bronze bear + bronze
//   soldier walking together on a plinth — BISA (statue = the bear card in bronze
//   colours, standing on a stone plinth).
//
// REAL-LIFE CHECK + TABEL KONTINUITAS (every change happens ON SCREEN in the named setup):
// - the shell/crate: first seen in the hook (Wojtek already carrying one) -> crates
//   stacked by the truck in S4 -> carried to the guns -> gone in S7 (zoo: he holds
//   nothing) and S8 (statue: paws empty).
// - Wojtek: cub (S2, small) -> grown bear with cap (S3) -> standing soldier-bear
//   carrying shells (S1/S4/S5/S6) -> old bear in the zoo (S7, no cap) -> bronze
//   statue (S8).
// - the cap: only in S3 (enlistment) and S5 (promotion); NOT in the hook (S1: bare
//   bear, the shell is the subject) or the zoo (S7).
// - the soldiers: Polish 1940s uniforms throughout; the same 4-6 soldiers recur
//   (pass -> camp -> battlefield -> zoo visitors).
// - story object vs gag prop: THE SHELL/CRATE is the STORY OBJECT (it drives every
//   beat: carried -> enlisted for -> explained -> left behind). The guns are the STAGE.
export const FPS = 30;
export const TOTAL = 2546;
export const D0 = 0; // ground level (m)
// ---- zones ----
export const TRUCK: V3 = [0, 0, 26];      // supply truck at the back of the path
export const GUNS: V3 = [0, 0, -2];       // artillery guns at the front of the path
export const MOUNTAIN: V3 = [0, 0, -60];  // Monte Cassino mountain + monastery ruins
export const CAMP: V3 = [40, 0, 15];      // army camp centre (tents, flag, table)
export const PASS: V3 = [-40, 0, 10];     // Iran mountain pass centre
export const ZOO_CTR: V3 = [-40, 0, 52];  // Edinburgh Zoo enclosure centre
export const STATUE: V3 = [40, 0, 52];    // statue garden centre
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- story beats (frames at 30 fps, from words.json) ----------------
export const SHELL = 77;         // "shell" 2.56 s — hook punch word (Wojtek already carrying it)
export const STARED = 129;       // "stared." 4.30 s
export const BECAUSE = 249;      // "because" 8.30 s — the motive lands before 10 s
export const MASCOT = 292;       // "mascot." 9.72 s — end of the hook
export const IN1942 = 326;       // "In" 10.88 s — start of the setting
export const BOY = 490;          // "boy." 16.32 s
export const WARRIOR = 562;      // "warrior," 18.72 s
export const EVERYWHERE = 608;   // "everywhere." 20.26 s — end of the setting
export const BUT = 640;          // "But" 21.32 s — start of the action (enlistment)
export const ITALY = 699;        // "Italy." 23.30 s
export const ENLISTED = 737;     // "enlisted" 24.56 s
export const COMPANY = 965;      // "Company." 32.16 s — end of the action
export const THEN = 993;         // "Then" 33.10 s — start of the snap (Monte Cassino)
export const CASSINO = 1031;     // "Casino" 34.38 s
export const FIRING = 1135;      // "firing." 37.84 s
export const WATCHED = 1240;     // "watched," 41.34 s
export const STOOD = 1264;       // "stood" 42.14 s — Wojtek stands up (hard cut)
export const COPIED = 1304;      // "copied" 43.48 s
export const CRATE = 1339;       // "Crate" 44.62 s
export const CARRIED = 1372;     // "carried" 45.72 s
export const ONE = 1427;         // "one." 47.58 s — end of the snap
export const LUCKILY = 1454;     // "Luckily," 48.46 s — start of the deadpan
export const CORPORAL = 1543;    // "corporal." 51.42 s
export const UNLUCKILY = 1572;   // "Unluckily," 52.40 s
export const WORKING = 1668;     // "working." 55.60 s — end of the deadpan
export const SO = 1696;          // "So" 56.52 s — start of the explanation
export const SHELLSQ = 1739;     // "shells?" 57.96 s
export const BAGS = 1835;        // "bags." 61.18 s
export const CRATE2 = 1865;      // "crate" 62.16 s
export const MAN = 1900;         // "man," 63.32 s
export const MUSCLE = 1968;      // "muscle," 65.60 s
export const WATCHING = 2014;    // "watching." 67.14 s — end of the explanation
export const AFTER = 2044;       // "After" 68.12 s — start of the consequence (zoo)
export const ZOO = 2101;         // "Zoo," 70.02 s
export const YEARS = 2171;       // "years." 72.38 s
export const DIED = 2204;        // "died" 73.48 s
export const STATUEW = 2279;     // "statue" 75.96 s
export const SOLDIER = 2360;     // "soldier." 78.68 s — end of the consequence
export const HE2 = 2369;         // "He" 78.98 s — start of the callback
export const CORPORAL2 = 2435;   // "corporal," 81.16 s
export const NUMBER = 2515;      // "number." 83.84 s — the last word

// ---------------- beat boundaries (frames) ----------------
// Hook 0-326 | Setting 326-640 | Action-camp 640-993 | Snap-battle 993-1454 |
// Deadpan 1454-1696 | Explanation 1696-2044 | Consequence-zoo 2044-2369 | Callback 2369-2546
// END CARD: f2396-2546 (the last 5 s, Subscribe + Like + Share over the callback)

/** the end card fades in over the last 5 s (f2396-2546), no new voice */
export const ENDCARD_AT = 2396;

// ---------------- animated world state (0..1, no pop-in anywhere) ----------------
/** Wojtek's position on the SUPPLY PATH (truck z=26 -> guns z=0). He walks the
 *  path in the hook (S1) and in the snap (S4b); returns { x, z, moving }. */
export const wojtekPath = (f: number): { x: number; z: number; moving: boolean } => {
  if (f < 60) { // S1a: walking toward the camera, truck -> guns
    const u = smooth(f / 200);
    return { x: 0, z: 24 - 14 * u, moving: true };
  }
  if (f < 150) return { x: 0, z: 14, moving: false }; // S1b: the soldiers (Wojtek off-frame)
  if (f < IN1942) { // S1c: mid-path, still walking
    const u = smooth((f - 150) / 120);
    return { x: 0, z: 14 - 8 * u, moving: u > 0.02 && u < 0.98 };
  }
  if (f < STOOD) return { x: -2, z: 12, moving: false }; // S4a: watching on all fours at the path side (QA FIX 2 Des 2026: was (-6,8), never in frame)
  if (f < LUCKILY) { // S4b: carrying a crate, truck -> guns (one full trip)
    const u = smooth((f - STOOD) / (LUCKILY - STOOD));
    return { x: 0, z: 22 - 18 * u, moving: u > 0.02 && u < 0.98 };
  }
  if (f < UNLUCKILY) return { x: 0, z: 6, moving: false }; // S5a: promotion (near the camp table — see cast)
  if (f < SO) { // S5b: marching with a crate again, guns -> truck
    const u = smooth((f - UNLUCKILY) / (SO - UNLUCKILY));
    return { x: 0, z: 6 + 14 * u, moving: u > 0.02 && u < 0.98 };
  }
  if (f < CRATE2) return { x: 0, z: 12, moving: false }; // S6a cutaway: standing still, paws on the crate
  if (f < AFTER) { // S6b: carrying again, slow trip toward the guns
    const u = smooth((f - CRATE2) / (AFTER - CRATE2));
    return { x: 0, z: 12 - 8 * u, moving: u > 0.02 && u < 0.98 };
  }
  return { x: 0, z: 12, moving: false }; // zoo/statue: not on the path (cast places him there)
};
/** Wojtek's pose on the path: "march" while travelling, "stand" otherwise. */
export const wojtekPose = (f: number): "stand" | "march" | "quad" | "sit" => {
  if (f >= IN1942 && f < STOOD) return "quad"; // S2 cub + S4a watching: on all fours
  if (f >= AFTER && f < HE2) return "sit"; // S7 zoo: the old bear sits
  if (f >= HE2) return "stand"; // S8 statue: standing (bronze)
  const w = wojtekPath(f);
  return w.moving ? "march" : "stand";
};
/** what Wojtek is carrying in his paws at frame f (the 3D prop follows his chest
 *  in world.ts: a brass SHELL in the hook, a wooden CRATE on the supply trips) */
export const carrying = (f: number): "shell" | "crate" | null => {
  if (f < IN1942) return "shell"; // hook: the shell
  if (f >= STOOD && f < LUCKILY) return "crate"; // S4b: carrying to the guns
  if (f >= UNLUCKILY && f < SO) return "crate"; // S5b: still carrying shells
  if (f >= SO && f < AFTER) return "crate"; // S6: the cutaway + the analogy
  return null;
};
/** the end card overlay: 0 before f2396, ramps in over 15 f */
export const endcardU = (f: number) => smooth((f - ENDCARD_AT) / 15);

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night";
export type Crowd = "hook" | "setting" | "action" | "snap" | "deadpan" | "explain" | "consequence" | "callback";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 326, light: "day", crowd: "hook", tau: (t) => t },        // hook: STOP SCROLL — Wojtek ON the path carrying a shell, soldiers staring
  { id: 2, a: 326, b: 640, light: "day", crowd: "setting", tau: (t) => t },   // setting: the Iran mountain pass — the cub bought from a shepherd boy
  { id: 3, a: 640, b: 993, light: "day", crowd: "action", tau: (t) => t },    // action: the camp — Wojtek is ENLISTED, cap + paybook
  { id: 4, a: 993, b: 1454, light: "day", crowd: "snap", tau: (t) => t },     // snap: Monte Cassino — soldiers haul crates, Wojtek stands and copies them
  { id: 5, a: 1454, b: 1696, light: "day", crowd: "deadpan", tau: (t) => t },  // deadpan: promoted to corporal — unluckily, he still carries shells
  { id: 6, a: 1696, b: 2044, light: "day", crowd: "explain", tau: (t) => t },  // explanation: THE CUTAWAY — paws on the crate, the shopping-bags analogy
  { id: 7, a: 2044, b: 2369, light: "day", crowd: "consequence", tau: (t) => t }, // consequence: Edinburgh Zoo — old friends visit
  { id: 8, a: 2369, b: TOTAL, light: "golden", crowd: "callback", tau: (t) => t }, // callback: the bronze statue in golden light + END CARD
];
/** crossfades (frames) at place/time changes; longer (18 f) at the callback echo */
export const XFADE: Record<number, number> = { 2: 8, 3: 8, 4: 8, 5: 8, 6: 8, 7: 8, 8: 18 };
export const FLASH_AT = 326;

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
// S1 hook — STOP SCROLL. Wojtek is ALREADY carrying the shell from frame 0.
// S1a: tight close-up on Wojtek walking toward the camera, shell in his paws, guns behind.
// S1b (hard cut at f=60): the soldiers' shocked faces, pointing at him.
// S1c (hard cut at f=150): the wide — the mountain + monastery, the guns, the truck, Wojtek mid-path.
const S1a = (f: number) => { const w = wojtekPath(f); return dolly([w.x, 2.6, w.z + 7], [w.x, 1.6, w.z], pushK(f, 0, 0.0008), { fov: 46 }); };
const S1b = (f: number) => dolly([0.5, 2.0, 12], [0, 1.4, 6], pushK(f, 60, 0.0012), { fov: 44 });
const S1c = (f: number) => dolly([0, 5, 40], [0, 8, -20], pushK(f, 150, 0.001), { fov: 52 });
// S2 setting: the Iran mountain pass — soldiers march along the dirt road with the
// cub; then the close-up: a soldier kneels, hands coins to the shepherd boy, the cub beside them.
const S2a = (f: number) => dolly([-34, 3.5, 26], [-42, 1.5, 8], pushK(f, 326, 0.0012), { fov: 52 });
const S2b = (f: number) => dolly([-38, 1.8, 16], [-41, 1.0, 9], pushK(f, 490, 0.0015), { fov: 44 });
// S3 action: the camp — tents, flag, the enlistment table; then the close-up:
// the officer hands Wojtek the paybook and puts the cap on his head.
// CLEARANCE FIX (2 Des 2026, check-clearance.py): the old S3a camera [34,3.5,30]
// glided to within 0.87 m of the (33,24) tent corner by f=820 — the new start
// [37,4.5,31] keeps >= 3 m from every tent while keeping the same framing direction.
const S3a = (f: number) => dolly([37, 4.5, 31], [42, 1.5, 12], pushK(f, 640, 0.0012), { fov: 52 });
const S3b = (f: number) => dolly([38, 2.0, 20], [41, 1.3, 13], pushK(f, 820, 0.0015), { fov: 44 });
// S4 snap: soldiers haul crates along the supply path, Wojtek watches on all fours
// at the side — then (hard cut at "stood", f=1264) Wojtek stands and carries a crate,
// the tracking camera following him to the guns — then the wide of the battle.
const S4a = (f: number) => dolly([-4, 2.6, 22], [0, 1.2, 10], pushK(f, 993, 0.0012), { fov: 50 });
const S4b = (f: number) => { const w = wojtekPath(f); return dolly([w.x, 2.6, w.z + 7], [w.x, 1.6, w.z], pushK(f, 1264, 0.0012), { fov: 46 }); };
const S4c = (f: number) => dolly([0, 6, 42], [0, 10, -30], pushK(f, 1380, 0.001), { fov: 52 });
// S5 deadpan: the promotion — the officer pins stripes on Wojtek's shoulder, Wojtek
// salutes — then Wojtek marches with a crate again, soldiers laughing.
const S5a = (f: number) => dolly([38, 2.0, 20], [41, 1.3, 13], pushK(f, 1454, 0.0015), { fov: 44 });
const S5b = (f: number) => { const w = wojtekPath(f); return dolly([w.x + 1, 2.4, w.z + 6], [w.x, 1.5, w.z], pushK(f, 1572, 0.0012), { fov: 46 }); };
// S6 explanation — THE CUTAWAY: close-up of Wojtek's paws gripping the crate —
// then the medium shot: Wojtek carrying, a soldier straining under a crate beside him.
const S6a = (f: number) => dolly([0.8, 1.6, 17], [0, 1.0, 12], pushK(f, 1696, 0.0012), { fov: 42 });
const S6b = (f: number) => { const w = wojtekPath(f); return dolly([w.x + 1.5, 2.2, w.z + 6], [w.x, 1.4, w.z], pushK(f, 1865, 0.001), { fov: 46 }); };
// S7 consequence: Edinburgh Zoo — Wojtek sits behind the low fence, MANY visitors
// waving — then the close-up: old soldiers visit, Wojtek waves a paw back.
const S7a = (f: number) => dolly([-40, 3.0, 64], [-40, 1.5, 52], pushK(f, 2044, 0.0012), { fov: 50 });
const S7b = (f: number) => dolly([-38, 1.8, 59], [-40, 1.2, 52], pushK(f, 2204, 0.0015), { fov: 44 });
// S8 callback — echo of the hook in golden light: the statue garden wide —
// then the close-up on the bronze bear + soldier as the last words land, END CARD.
const S8a = (f: number) => dolly([34, 3.5, 64], [40, 2.0, 52], pushK(f, 2369, 0.0012), { fov: 50 });
const S8b = (f: number) => dolly([38, 2.2, 58], [40, 1.8, 52], pushK(f, 2435, 0.0018, 0.004, 30), { fov: 44 });

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 60, cut: true, s: S1b }, // hard cut at 2 s: Wojtek carrying -> soldiers staring
    { f: 150, cut: true, s: S1c }, // hard cut at 5 s: soldiers -> the mountain wide
  ],
  2: [
    { f: 326, s: S2a },
    { f: 490, dur: 30, s: S2b },
  ],
  3: [
    { f: 640, s: S3a },
    { f: 820, dur: 30, s: S3b },
  ],
  4: [
    { f: 993, s: S4a },
    { f: 1264, cut: true, s: S4b }, // hard cut at "stood": Wojtek stands and carries
    { f: 1380, cut: true, s: S4c }, // hard cut: the battle wide
  ],
  5: [
    { f: 1454, s: S5a },
    { f: 1572, cut: true, s: S5b }, // hard cut: marching with the crate again
  ],
  6: [
    { f: 1696, s: S6a },
    { f: 1865, dur: 30, s: S6b },
  ],
  7: [
    { f: 2044, s: S7a },
    { f: 2204, dur: 28, s: S7b },
  ],
  8: [
    { f: 2369, s: S8a },
    { f: 2435, dur: 28, s: S8b },
  ],
};

// impact kicks: the hook punch on "shell" (77f), the stand-up on "stood"
// (1264f), the callback punch on "corporal" (2435f). Flip sign every frame, decay over 7 f.
const KICKS: [number, number][] = [
  [SHELL / FPS, 0.4],
  [STOOD / FPS, 0.5],
  [CORPORAL2 / FPS, 0.4],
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
