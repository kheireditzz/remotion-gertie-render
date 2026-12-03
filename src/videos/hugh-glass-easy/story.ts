// Timeline of the Hugh Glass short — "A Grizzly Bear Mauled Him — Then He
// Crawled 200 Miles to Safety." (Video 49, True Toon Tales).
// Vertical 9:16, 720x1280, 30 fps, 2308 frames (76.944 s voice, words.json:
// ~/cartoon-shorts-10/hugh-glass/voice/words.json, 270 words, Casper EN speed 150).
// Shots timed to the voice words; camera grammar from the bridge short: continuous
// slow push-ins (creeping holds), smootherstep glides 24-32 f, big reframes are cuts,
// impacts are 7-frame kicks that flip sign every frame, no hand-held float, no
// whip-pans. Every visual reaction lands 0-3 frames before its word.
//
// HARUS BENER-BENER MIRIP ASLI (Kondo, 3 Des 2026 — SYARAT SERAH): the grizzly
// must look EXACTLY like a real grizzly — big brown rounded body, shoulder hump,
// long snout, small round ears, long claws, two small cubs beside her; the
// prairie, the Grand River, the driftwood raft and Fort Kiowa's log palisade
// must read as the real 1823 Dakota frontier in 1 second. "Almost" is a defect.
//
// WORLD LAYOUT (metres; ground y=0):
// - Grand River: water strip x -29..-23, z -40..40 (runs north-south).
// - Attack site at (-20, 0, 0), just east of the river; cubs at (-23.5, 0, 3.5)
//   and (-17.5, 0, -3.5); the shallow grave at (-17, 0, 5).
// - Crawl trail: from (-12, 0, 2) east to (8, 0, 1); berry bushes at (2, 0, 9)
//   and (8, 0, -3).
// - Cheyenne River: water strip x 44..50, z -30..30; the raft floats z -6 -> 6
//   at x=47.
// - Fort Kiowa: palisade 24x18 m centred (92, 0, 5), gate on the west side at
//   (80, 0, 5); forgiveness beat in front of the gate at (74, 0, 8).
// - Distant buttes ring the horizon at radius ~160-200 m.
//
// RIG CHECK (every script action: BISA, or "Stage it as" — skill 3d-video-studio):
// - "bear charged / claws tore" -> the 3D bear charges, rears over Glass, paws
//   come down (kick at CLAWS) — BISA (world anim + kick).
// - "crawled" -> RIG CANNOT crawl prone. STAGE IT AS: Glass SEATED on the ground,
//   leaning forward, both arms reaching forward and pulling (side "push" pose,
//   hands low), his position TRANSLATING forward along the trail — BISA.
// - "dug him a shallow grave" -> Fitzgerald + Bridger with shovels, dirt mound
//   + small wooden cross appear — BISA (world prop).
// - "took his rifle and his knife" -> Fitzgerald holds the rifle, then both
//   walk away — BISA (prop "rifle" in hand + walkAt).
// - "wrapped himself in the bear's hide" -> brown hide blanket over Glass's
//   shoulders from WRAPPED on — BISA (world prop following Glass).
// - "ate berries and roots" -> Glass seated by the berry bush, hand to the
//   berries — BISA (prop bush + reach pose).
// - "built a driftwood raft and floated" -> log raft on the Cheyenne, Glass
//   seated on it, drifting downstream — BISA (world anim).
// - "walked / staggered" -> walk cycle + translate forward, leaning (limp) —
//   BISA (walkAt).
// - "forgave him" -> two men face to face, Glass raises his hand (NO handshake
//   — rig cannot shake hands), Bridger bows his head — BISA.
//
// TABEL KONTINUITAS (every change happens ON SCREEN in the named setup):
// - the bear: rearing over Glass (S1 hook flash-forward) -> hidden in S2 (not
//   yet met) -> charging (S3a) -> rearing over Glass, mauling (S3b) -> DEAD on
//   her side (S3c onward, carcass stays by the attack site).
// - Glass's rifle: in his hand (S2-S3) -> taken by Fitzgerald (S4b) -> gone.
// - the grave: dug during S4a (mound + cross grow on screen) -> stays.
// - the bear hide: on Glass from WRAPPED (S6a) -> follows him to the raft
//   (S6c) -> gone at the fort (S7).
// - Glass's leg: broken, cannot walk (S3-S5) -> heals enough to limp-walk
//   (S6b) -> staggers into the fort (S7).
// - the raft: built on the Cheyenne bank (visible from CHEYENNE 1555) ->
//   floats downstream.
// - Glass: scouting (S2) -> mauled, down (S3) -> alone, waking (S5) ->
//   crawling (S6a) -> limping (S6b) -> rafting (S6c) -> staggering into the
//   fort (S7) -> forgiving Bridger (S8). The hook (S1) is a flash-forward of
//   the mauling — the cut to S2 hides the reset.
export const FPS = 30;
export const TOTAL = 2308;
export const D0 = 0; // ground level (m)
// ---- world layout (metres) ----
export const ATTACK: V3 = [-20, 0, 0]; // the mauling spot, east of the Grand River
export const CUB1: V3 = [-23.5, 0, 3.5];
export const CUB2: V3 = [-17.5, 0, -3.5];
export const GRAVE: V3 = [-17, 0, 5]; // the shallow grave
export const GRAND_RIVER_X: [number, number] = [-29, -23]; // water strip, z -40..40
export const BERRY1: V3 = [2, 0, 9];
export const BERRY2: V3 = [8, 0, -3];
export const CHEYENNE_X: [number, number] = [44, 50]; // water strip, z -30..30
export const RAFT_X = 47;
export const FORT_GATE: V3 = [80, 0, 5]; // west gate of Fort Kiowa
export const FORT_C: V3 = [92, 0, 5]; // fort centre
export const FORGIVE: V3 = [74, 0, 8]; // forgiveness beat, in front of the gate
export const ENDCARD_START = 2158; // last 5 s: Subscribe + Like + Share (visual only)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- story beats (frames at 30 fps, from words.json) ----------------
export const MAULED = 24;         // "mauled" 0.80 s — hook punch word
export const SAFETY = 109;        // "safety." 3.62 s — end of the hook line
export const SETTING = 135;       // "It" 4.50 s — start of the setting
export const BECAUSE = 277;       // "because" 9.22 s — the motive, before 10 s
export const NEAR = 326;          // "Near" 10.88 s — start of the action
export const CUBS = 415;          // "cubs." 13.84 s
export const CHARGED = 440;       // "She" 14.66 s — she charges
export const CLAWS = 517;         // "Her" 17.22 s — the claws tear
export const DIED = 643;          // "The" 21.44 s — the bear died
export const TWO = 753;           // "Two" 25.10 s — start of the snap
export const FITZ = 816;          // "Fitzgerald" 27.20 s
export const DUG = 970;           // "They" 32.32 s — they dug the grave
export const TOOK = 1010;         // "took" 33.68 s — took his rifle
export const WALKED = 1054;       // "walked" 35.14 s — and walked away
export const LUCKILY = 1090;      // "Luckily," 36.32 s — start of the deadpan
export const UNLUCKILY = 1147;    // "Unluckily," 38.22 s
export const HERE = 1293;         // "Here" 43.10 s — start of the explanation
export const WRAPPED = 1332;      // "He" 44.40 s — wrapped in the hide
export const CRAWLED = 1445;      // "crawled." 48.16 s
export const WALKED2 = 1512;      // "he" 50.40 s — he walked (limp)
export const CHEYENNE = 1555;     // "Cheyenne" 51.84 s
export const RAFT = 1601;         // "raft" 53.36 s
export const SIX = 1714;          // "Six" 57.12 s — start of the consequence
export const STAGGERED = 1757;    // "staggered" 58.58 s
export const KIOWA = 1791;        // "Kiowa," 59.70 s
export const ALIVE = 1824;        // "alive." 60.80 s
export const WENT = 1976;         // "He" 65.86 s — start of the callback
export const FOUND = 2035;        // "He" 67.82 s — he found Bridger
export const FORGAVE = 2075;      // "forgave" 69.16 s
export const REVENANT = 2191;     // "Revenant," 73.02 s
export const LEGEND = 2278;       // "legend." 75.94 s — the last word

// ---------------- beat boundaries (frames) ----------------
// Hook 0-135 | Setting 135-326 | Action 326-753 | Snap 753-1090 |
// Deadpan 1090-1293 | Explanation 1293-1714 | Consequence 1714-1976 |
// Callback 1976-2308

// ---------------- animated world state (0..1, no pop-in anywhere) ----------------
/** no white flash in this video: no lightning, no explosion — flashAt stays 0 */
export const FLASHES: number[] = [];
export const flashAt = (_f: number): number => 0;

/** Glass + 2 trappers walk FORWARD along the scouting trail (S2b, f 200-326):
 *  from (-6, 0, 8) to (-12, 0, 4) — ~7 m in 4.2 s, a real walking pace. */
export const glassWalkAt = (f: number, k: number): { x: number; z: number; moving: boolean } => {
  const u = smooth((f - (200 + k * 10)) / 110);
  return { x: -6 - k * 1.6 - 6 * u, z: 8 - k * 1.2 - 4 * u, moving: u < 0.995 };
};
/** the crawl (S6a, f 1293-1445): Glass drags himself forward along the trail,
 *  from (-12, 0, 2) to (0, 0, 3) — 12 m in ~5 s, a determined crawl. */
export const glassCrawlAt = (f: number): { x: number; z: number; moving: boolean } => {
  const u = smooth((f - 1293) / 140);
  return { x: -12 + 12 * u, z: 2 + 1 * u, moving: u < 0.995 };
};
/** the limp-walk (S6b, f 1445-1555): from (2, 0, 3) to (7, 0, 1.5). */
export const glassLimpAt = (f: number): { x: number; z: number; moving: boolean } => {
  const u = smooth((f - 1445) / 100);
  return { x: 2 + 5 * u, z: 3 - 1.5 * u, moving: u < 0.995 };
};
/** the raft floats down the Cheyenne (S6c, f 1555-1714): z -6 -> 6 at x=47. */
export const raftAt = (f: number): { x: number; z: number } => {
  const u = smooth((f - 1555) / 150);
  return { x: RAFT_X, z: -6 + 12 * u };
};
/** Fitzgerald + Bridger walk away from the grave (S4b, f 1054-1090). */
export const leaveAt = (f: number, k: number): { x: number; z: number } => {
  const u = smooth((f - (1054 + k * 8)) / 34);
  return { x: GRAVE[0] + 1.5 + k * 1.2 + 3.5 * u, z: GRAVE[2] + 1.5 + k * 0.8 + 3 * u };
};
/** Glass staggers through the fort gate (S7b, f 1791-1976): (78, 0, 5) -> (86, 0, 5). */
export const glassStaggerAt = (f: number): { x: number; z: number; moving: boolean } => {
  const u = smooth((f - 1791) / 170);
  return { x: 78 + 8 * u, z: 5, moving: u < 0.995 };
};
/** the bear's pose. S1 (hook flash-forward): rearing over Glass. S2: hidden
 *  (not yet met). S3a (326-440): charging from the riverbank toward Glass.
 *  S3b (440-643): rearing over Glass, mauling. S3c (643+): DEAD on her side. */
export type BearPose = { visible: boolean; x: number; z: number; rear: number; dead: number; charge: number };
export const bearPose = (f: number): BearPose => {
  if (f < SETTING) return { visible: true, x: ATTACK[0], z: ATTACK[2], rear: 1, dead: 0, charge: 0 };
  if (f < NEAR) return { visible: false, x: ATTACK[0], z: ATTACK[2], rear: 0, dead: 0, charge: 0 };
  if (f < CHARGED) {
    const u = smooth((f - NEAR) / 110);
    return { visible: true, x: -26 + 6 * u, z: -2 + 2 * u, rear: 0.25 * u, dead: 0, charge: u };
  }
  if (f < DIED) return { visible: true, x: ATTACK[0], z: ATTACK[2], rear: 1, dead: 0, charge: 0 };
  return { visible: true, x: ATTACK[0] + 1.5, z: ATTACK[2] + 1, rear: 0, dead: 1, charge: 0 };
};
/** the bear hide blanket on Glass's shoulders: appears at WRAPPED (1332),
 *  follows the crawl (S6a), the limp (S6b) and the raft (S6c); gone at the
 *  fort (S7). Returns null when not worn. */
export const hideAt = (f: number): { x: number; z: number; y: number; onRaft: boolean } | null => {
  if (f < WRAPPED || f >= SIX) return null;
  // the hide is a shoulder blanket, NOT a disc: its top must stay just below
  // Glass's chin in every pose (crawl: chin ~1.3; limp: chin ~1.45; seated
  // on the raft: chin ~1.0) — verified against stills 1350/1600 v1, where the
  // old 1.9 m-wide disc at y=1.0-1.15 swallowed him whole.
  if (f < 1445) { const p = glassCrawlAt(f); return { x: p.x, z: p.z, y: 0.85, onRaft: false }; }
  if (f < 1555) { const p = glassLimpAt(f); return { x: p.x, z: p.z, y: 1.0, onRaft: false }; }
  const p = raftAt(f); return { x: p.x, z: p.z, y: 0.55, onRaft: true };
};
/** the grave: the mound + cross grow on screen while they dig (970-1090). */
export const graveAt = (f: number): number => smooth((f - DUG) / 110);
/** the raft is built on the Cheyenne bank (visible from CHEYENNE 1555). */
export const raftShown = (f: number): boolean => f >= CHEYENNE;

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night" | "silver";
export type Crowd = "hook" | "setting" | "action" | "snap" | "deadpan" | "explain" | "consequence" | "callback";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: SETTING, light: "day", crowd: "hook", tau: (t) => t },        // hook: STOP SCROLL — the grizzly rearing over Glass
  { id: 2, a: SETTING, b: NEAR, light: "day", crowd: "setting", tau: (t) => t }, // setting: the prairie, the river, Glass scouting
  { id: 3, a: NEAR, b: TWO, light: "day", crowd: "action", tau: (t) => t },      // action: the charge, the mauling, the bear dies
  { id: 4, a: TWO, b: LUCKILY, light: "day", crowd: "snap", tau: (t) => t },     // snap: the grave, the rifle taken, they walk away
  { id: 5, a: LUCKILY, b: HERE, light: "day", crowd: "deadpan", tau: (t) => t }, // deadpan: Glass wakes — alone, unarmed, 200 miles out
  { id: 6, a: HERE, b: SIX, light: "day", crowd: "explain", tau: (t) => t },     // explanation: the crawl, the limp, the raft
  { id: 7, a: SIX, b: WENT, light: "day", crowd: "consequence", tau: (t) => t }, // consequence: Fort Kiowa — he staggered in alive
  { id: 8, a: WENT, b: TOTAL, light: "golden", crowd: "callback", tau: (t) => t }, // callback: forgiveness at golden hour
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

// ---- framings (vertical 9:16; characters 60-70% of frame height in
// medium/close-up — Kualitas Referensi, Video Es Puter)
// S1 hook — STOP SCROLL. S1a: the grizzly REARING over Glass, cubs behind,
// prairie + river behind them. S1b (hard cut at f=60): close on the bear's
// head and Glass's shocked face.
const S1a = (f: number) => dolly([-13, 3.6, 13.5], [-20, 1.9, 0], pushK(f, 0, 0.0012), { fov: 48 });
const S1b = (f: number) => dolly([-16.5, 2.4, 6.5], [-19.5, 2.2, 0.5], pushK(f, 60, 0.0018), { fov: 40 });
// S2 setting: S2a wide prairie + Grand River + the scouting party in the
// distance. S2b (glide at 200f): tracking the three trappers walking forward.
const S2a = (f: number) => dolly([-8, 6, 26], [-16, 1, -4], pushK(f, 135, 0.0008), { fov: 52 });
const S2b = (f: number) => { const p = glassWalkAt(f, 0); return dolly([p.x + 3, 2.4, p.z + 9], [p.x, 1.3, p.z], pushK(f, 200, 0.0012), { fov: 46 }); };
// S3 action: S3a the charge — the bear running at Glass (326-440).
// S3b (hard cut at 440f): the mauling close — bear rearing over Glass.
// S3c (hard cut at 643f): the bear dead on her side, Glass down, friends near.
const S3a = (f: number) => dolly([-16, 2.6, 10], [-22, 1.2, -1], pushK(f, 326, 0.0012), { fov: 46 });
const S3b = (f: number) => dolly([-15, 2.8, 8], [-20, 2.0, 0], pushK(f, 440, 0.0015), { fov: 46 });
const S3c = (f: number) => dolly([-13, 3.4, 11], [-19, 0.8, 0.5], pushK(f, 643, 0.001), { fov: 48 });
// S4 snap: S4a the grave being dug (753-970). S4b (hard cut at 970f): the
// rifle taken, the two men walking away from the grave.
const S4a = (f: number) => dolly([-11, 2.6, 12], [-17, 0.8, 5], pushK(f, 753, 0.0012), { fov: 46 });
const S4b = (f: number) => dolly([-9, 2.8, 13], [-15, 1, 6], pushK(f, 970, 0.0012), { fov: 48 });
// S5 deadpan: S5a Glass wakes, sits up alone (1090-1147). S5b (hard cut at
// 1147f): the WIDE — one small man alone in the vast prairie.
const S5a = (f: number) => dolly([-12, 2.2, 7], [-16, 1, 2], pushK(f, 1090, 0.0015), { fov: 44 });
const S5b = (f: number) => dolly([-4, 5, 20], [-14, 0.8, 2], pushK(f, 1147, 0.0008), { fov: 52 });
// S6 explanation: S6a the crawl — camera tracks alongside Glass (1293-1445).
// S6b (hard cut at 1445f): the limp-walk. S6c (hard cut at 1555f): the raft
// floating down the Cheyenne.
const S6a = (f: number) => { const p = glassCrawlAt(f); return dolly([p.x + 2, 2.0, p.z + 8], [p.x, 0.9, p.z], pushK(f, 1293, 0.0012), { fov: 46 }); };
const S6b = (f: number) => { const p = glassLimpAt(f); return dolly([p.x + 2.5, 2.2, p.z + 8.5], [p.x, 1.2, p.z], pushK(f, 1445, 0.0012), { fov: 46 }); };
const S6c = (f: number) => { const p = raftAt(f); return dolly([p.x + 4, 3.0, p.z + 12], [p.x, 1.0, p.z], pushK(f, 1555, 0.001), { fov: 48 }); };
// S7 consequence: S7a the fort gate wide (1714-1791). S7b1 (hard cut at 1791f):
// Glass staggers toward the gate from OUTSIDE the fort — camera west of him,
// sightline through the gate gap (v1's inside camera was blocked by the open
// gate door, Glass invisible). S7b2 (hard cut at 1850f, Glass at the gate):
// camera INSIDE the fort at (90, 2.6, 9), look follows Glass — sightline
// passes through the gap between the two open doors (z 4-6), never through a
// door panel; the camera never crosses the palisade or a cabin.
const S7a = (f: number) => dolly([66, 5, 22], [82, 2.5, 5], pushK(f, 1714, 0.0008), { fov: 52 });
const S7b1 = (f: number) => { const p = glassStaggerAt(f); return dolly([p.x - 2, 2.0, p.z + 6], [p.x, 1.3, p.z], pushK(f, 1791, 0.0012), { fov: 46 }); };
const S7b2 = (f: number) => { const p = glassStaggerAt(f); return dolly([90, 2.6, 9], [p.x, 1.3, p.z], pushK(f, 1850, 0.0012), { fov: 46 }); };
// S8 callback — golden hour: S8a Glass faces young Bridger and forgives him
// (1976-2075). S8b (hard cut at 2075f): the golden wide — Glass + the party
// by the fort, the sun low, end card from 2158.
const S8a = (f: number) => dolly([70, 2.4, 15], [74, 1.3, 8], pushK(f, 1976, 0.0012), { fov: 44 });
const S8b = (f: number) => dolly([62, 6, 26], [80, 2, 6], pushK(f, 2075, 0.0008), { fov: 52 });

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 60, cut: true, s: S1b },
  ],
  2: [
    { f: 135, s: S2a },
    { f: 200, dur: 30, s: S2b },
  ],
  3: [
    { f: 326, s: S3a },
    { f: 440, cut: true, s: S3b },
    { f: 643, cut: true, s: S3c },
  ],
  4: [
    { f: 753, s: S4a },
    { f: 970, cut: true, s: S4b },
  ],
  5: [
    { f: 1090, s: S5a },
    { f: 1147, cut: true, s: S5b },
  ],
  6: [
    { f: 1293, s: S6a },
    { f: 1445, cut: true, s: S6b },
    { f: 1555, cut: true, s: S6c },
  ],
  7: [
    { f: 1714, s: S7a },
    { f: 1791, cut: true, s: S7b1 },
    { f: 1850, cut: true, s: S7b2 },
  ],
  8: [
    { f: 1976, s: S8a },
    { f: 2075, cut: true, s: S8b },
  ],
};

// impact kicks: the claws land at 517f, the bear falls dead at 643f.
const KICKS: [number, number][] = [
  [CLAWS / FPS, 0.4],
  [DIED / FPS, 0.3],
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
