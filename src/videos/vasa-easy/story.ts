// Timeline of the Vasa short — "Sweden Built the Mightiest Warship on Earth. It Sank in Twenty Minutes."
// (Video 22, True Toon Tales). Vertical 9:16, 720x1280, 30 fps, 2347 frames (78.216 s voice, words.json:
// ~/cartoon-shorts-10/vasa/voice/words.json, 261 words). Shots timed to the voice words; camera
// grammar from the ice-cream short: continuous slow push-ins (creeping holds), smootherstep
// glides 24-30 f, big reframes are cuts, impacts are 7-frame kicks that flip sign every
// frame, no hand-held float, no whip-pans. Every visual reaction lands 0-3 f before its word.
//
// KUALITAS REFERENSI — VIDEO ES PUTER (Kondo, 2 Des 2026): round smooth shapes (sphere tree
// canopies, big round character heads + full round bodies, high-segment cylinders), characters
// BIG in frame (medium/close-up dominant, 60-70% of frame height), warm soft light,
// harmonious palette, a CLEAN cutaway (like the es puter bucket), cameras wide -> medium ->
// close-up -> cutaway -> high angle -> golden hour. No sharp boxes, no facets.
//
// WORLD LAYOUT (metres, y=0 water surface, front faces +z):
// - Stockholm harbour at the origin: the Vasa alongside the quay at SHIP (0,0,-11), hull
//   along x, length 34 m. The quay is a wooden platform x -48..48, z -6..6, top y=1.2.
//   Houses/gabled warehouses stand behind the quay at z 10..24; round-canopy trees along
//   the quay (z 8.5) and behind the houses; small rowboats on the water.
// - The cutaway zone at CUT (72,0,-48): the hull cross-section + the block tower.
// - The museum zone at MUSEUM (-72,0,-55): the Vasa on supports + visitors (golden light).
// Camera safety (Video 17 lesson): every tree trunk stands >= 5 m from every camera path
// and >= 2.5 m from every look-ray (extended 5 m past the target); masts (the subject)
// >= 4 m / >= 1 m. Verified by ~/cartoon-shorts-10/vasa/check-clearance.py.
//
// RIG CHECK (every script action: BISA, or "Stage it as" — skill 3d-video-studio):
// - "thirty sailors ran across the deck, to test her" -> 30 sailors run ACROSS the deck
//   (z direction, positions really advance) + the ship rolls under them — BISA (run cycle +
//   translate, deckPoint() rotates their feet with the heel, no treadmill).
// - "the guns fired a salute" -> salute smoke puffs at the gunports + SFX in the mix — BISA.
// - "a gust caught her sails, and she leaned hard... and came back. A second gust hit her
//   harder" -> the ship heels as ONE rigid body (rotation.x), 20 deg then back, then to
//   ~70 deg — BISA (heelAt; never a full 180 deg roll).
// - "water poured in through the lower gun ports... rolled over and went down" -> foam at
//   the lower gunports + the ship sinking straight down (shipY) while heeled, then a CUT
//   to the masts above the water — BISA (Stage it as: heel to ~70 deg, sink, cut to masts).
// - "people could cling to them... perahu menjemput" -> sailors clinging to the mast tips
//   + rescue rowboats gliding in — BISA (mastTips group + boats translate forward).
// - "two decks of heavy cannons... hull too narrow, too little ballast" -> THE CUTAWAY
//   (S6a): hull cross-section — heavy gun decks high, narrow hull, small ballast below —
//   BISA (cutaway group swaps in for S6 only, like the es puter bucket).
// - "a tower of blocks... one small push, and the whole tower tips over" -> the block
//   tower (S6b) tips over ON SCREEN at "tips" — BISA (towerTipU rotates the tower group).
// - "raised in 1961... stands in the Vasa Museum" -> S7a: the ship rising on pontoons;
//   S7b/S8: the museum ship on supports + visitors gazing — BISA (shipY branch + museum ship).
// - TIDAK BISA: people swimming/drowning realistically -> STAGE IT AS: masts above water,
//   people clinging, boats fetching them; nobody is shown going under.
//
// TABEL KONTINUITAS (every change happens ON SCREEN in the named setup):
// - Vasa: alongside the quay (S1 hook flash-forward heeled, S2, S3a) -> sails set + glides
//   out (S3b) -> heels, recovers, heels harder (S3c) -> gunports awash, rolls, sinks
//   (S4) -> masts above water (S5) -> raised on pontoons (S7a) -> museum ship (S7b, S8).
// - Sails: furled (S1-S3a) -> set at "sails" 727f (S3b) -> filled, heeling with the ship
//   -> under water (S4 on) -> furled on the museum ship.
// - Gunports: closed/furled (S1-S2) -> open for the salute (S3b) -> water pouring in (S4a)
//   -> under water.
// - Crowd: cheering on the quay (S2) -> gasping, pointing (S4b) -> (boats in S5) ->
//   museum visitors gazing (S7b, S8).
// - Captain: on the quarterdeck pointing (S2b, S3) -> shocked at the rail (S4) -> (gone
//   after the sinking; the clinging sailors are the crew in S5).
// - Water: calm -> small waves -> foam at the gunports -> calm again (museum: floor, no water).
export const FPS = 30;
export const TOTAL = 2347;
export const D0 = 0; // water surface (m)
export const SHIP: V3 = [0, 0, -11]; // Vasa centre (hull along x) while alongside the quay
export const SHIP_Z = -11;
export const DECK_Y = 2.75; // deck top, ship-local y
export const QUAY_Y = 1.2; // quay platform top
export const CUT: V3 = [72, 0, -48]; // cutaway zone centre (hull cross-section + block tower)
export const MUSEUM: V3 = [-72, 0, -55]; // museum zone centre (ship on supports)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- story beats (frames at 30 fps, from words.json) ----------------
export const SWEDEN = 1;        // "Sweden" 0.02 s
export const MIGHTIEST = 38;    // "mightiest" 1.28 s — hook punch word
export const WARSHIP = 53;      // "warship" 1.76 s
export const SINK = 107;        // "sink" 3.58 s
export const FLAT = 128;        // "flat." 4.28 s — end of the hook
export const IT = 152;          // "It" 5.08 s — start of the setting
export const Y1628 = 181;       // "1628" 6.04 s
export const STOCKHOLM = 221;   // "Stockholm." 7.36 s
export const VASA_W = 256;      // "Vasa" 8.52 s
export const M69 = 267;         // "69" 8.9 s
export const CARVED = 295;      // "carved" 9.82 s
export const C64 = 329;         // "64" 10.96 s
export const CANNONS = 359;     // "cannons." 11.96 s
export const BALTIC = 392;      // "Baltic's" 13.08 s
export const POWERFUL = 407;    // "powerful" 13.56 s
export const THOUSANDS = 452;   // "thousands" 15.06 s
export const CROWDED = 461;     // "crowded" 15.38 s
export const WATCH = 486;       // "watch." 16.2 s — end of the setting
export const DAY = 514;         // "day" 17.14 s — start of the action
export const N30 = 535;         // "30" 17.82 s — the sailors start running
export const SAILORS = 539;     // "sailors" 17.98 s
export const RAN = 550;         // "ran" 18.34 s
export const DECK_W = 570;      // "deck" 19.0 s
export const TEST = 581;        // "test" 19.36 s
export const ROLLED = 613;      // "rolled" 20.42 s
export const ADMIRAL = 636;     // "admiral" 21.2 s
export const STOPPED = 644;     // "stopped" 21.48 s
export const SAILED = 689;      // "sailed" 22.96 s
export const ANYWAY = 696;      // "anyway." 23.2 s
export const SAILS_W = 727;     // "sails" 24.24 s — the sails are set ON SCREEN
export const GUNS = 752;        // "guns" 25.08 s
export const FIRED = 757;       // "fired" 25.22 s — the salute fires ON SCREEN
export const SALUTE = 772;      // "salute," 25.72 s
export const GLIDED = 792;      // "glided" 26.4 s
export const HARBOR_W = 815;    // "harbor." 27.16 s
export const GUST1 = 850;       // "gust" 28.32 s — first gust
export const CAUGHT = 855;      // "caught" 28.5 s
export const LEANED = 892;      // "leaned" 29.72 s
export const HARD = 898;        // "hard" 29.92 s
export const CAME = 949;        // "came" 31.62 s
export const BACK = 953;        // "back." 31.76 s — she comes back upright
export const SECOND = 986;      // "second" 32.86 s
export const HARDER = 1009;     // "harder." 33.62 s — end of the action
export const THIS = 1032;       // "This" 34.4 s — start of the snap
export const LEANED2 = 1045;    // "leaned" 34.84 s
export const FURTHER = 1051;    // "further" 35.04 s
export const SEA = 1076;        // "sea" 35.86 s
export const GUNPORTS = 1094;   // "gunports." 36.46 s — the sea reaches the gunports
export const WATER_W = 1125;    // "Water" 37.5 s — water pours in ON SCREEN
export const POURED = 1133;     // "poured" 37.76 s
export const LOWER = 1154;      // "lower" 38.46 s
export const ROLLED2 = 1200;    // "rolled" 40.0 s — she rolls over
export const DOWN = 1222;       // "down," 40.74 s
export const M120 = 1244;       // "120" 41.48 s
export const SHORE = 1279;      // "shore," 42.62 s
export const EVERYONE = 1306;   // "everyone." 43.54 s — end of the snap
export const LUCKILY = 1339;    // "Luckily," 44.64 s — start of the deadpan
export const MAST_W = 1358;     // "mast" 45.28 s
export const CLING = 1409;      // "cling" 46.98 s
export const UNLUCKILY = 1442;  // "Unluckily," 48.06 s
export const N30B = 1464;       // "30" 48.8 s
export const UP = 1498;         // "up." 49.94 s — end of the deadpan
export const HERE = 1519;       // "Here" 50.64 s — start of the explanation
export const SANK = 1537;       // "sank." 51.22 s
export const TOPHEAVY = 1579;   // "top" 52.62 s ("top-heavy,")
export const TWO = 1604;        // "two" 53.46 s
export const CANNONS2 = 1624;   // "cannons" 54.12 s
export const NARROW = 1667;     // "narrow," 55.58 s
export const BALLAST = 1702;    // "ballast" 56.72 s
export const BELOW = 1711;      // "below." 57.04 s
export const TOWER_W = 1751;    // "tower" 58.36 s
export const BLOCKS = 1763;     // "blocks" 58.76 s
export const HEAVIEST = 1778;   // "heaviest" 59.26 s
export const TOP2 = 1799;       // "top," 59.96 s
export const PUSH = 1832;       // "push," 61.08 s
export const TIPS = 1867;       // "tips" 62.24 s — the block tower tips over ON SCREEN
export const OVER = 1873;       // "over." 62.42 s — end of the explanation
export const WRECK = 1906;      // "wreck" 63.52 s — start of the consequence
export const MUD = 1921;        // "mud" 64.04 s
export const Y333 = 1929;       // "333" 64.3 s
export const RAISED = 1992;     // "raised" 66.4 s — the ship rises ON SCREEN
export const Y1961 = 2004;      // "1961." 66.8 s
export const TODAY = 2047;      // "Today," 68.22 s
export const STANDS = 2065;     // "stands" 68.84 s
export const MUSEUM_W = 2087;   // "Museum," 69.56 s
export const COMPLETE = 2118;   // "complete" 70.6 s
export const C17TH = 2127;      // "17th" 70.9 s
export const WORLD_W = 2166;    // "world." 72.2 s — end of the consequence
export const SO = 2189;         // "So" 72.98 s — start of the callback
export const MIGHTIEST2 = 2200; // "mightiest" 73.34 s
export const NEVER = 2231;      // "never" 74.36 s
export const FIRED2 = 2239;     // "fired" 74.64 s
export const ANGER = 2262;      // "anger." 75.4 s
export const BEATEN = 2293;     // "beaten" 76.44 s
export const GUST_W = 2311;     // "gust" 77.04 s
export const WIND = 2323;       // "wind." 77.42 s — the last word

// ---------------- beat boundaries (frames) ----------------
// Hook 0-137 | Setting 137-493 | Action 493-1015 | Snap 1015-1318 |
// Deadpan 1318-1504 | Explanation 1504-1881 | Consequence 1881-2176 | Callback 2176-2347

// ---------------- animated world state (0..1, no pop-in anywhere) ----------------
/** the ship's x: alongside the quay until the sails are set (727f), then she glides
 *  out into the harbour, 0 -> 16 m over 720-850f, and stays there (she sank 120 m from
 *  shore — staged close so the cameras stay tight). */
export const shipX = (f: number) => 16 * smooth((f - 720) / 130);
/** the ship's heel (radians, rotation.x — NEGATIVE = leaning away from the quay cameras,
 *  to port, which is how the real Vasa went: the port gunports dip, the masts lean out to
 *  sea where the boats can reach them, and the mast tips stay clear of the quay land).
 *  Hook (f<137) is a flash-forward: heeled at -0.5 rad (~29 deg) with a slow sway — FIX 7: at -0.85 both port gunport rows were under water, so the sea-side hook showed only the featureless bilge. Then the
 *  test roll (-0.20 rad, 534-660f), gust 1 (-0.35 rad, 849-905f, back by ~955f), gust 2
 *  (0 -> -1.22 rad = -70 deg over 992-1172f, held while she sinks). Raised upright in S7a. */
export const heelAt = (f: number) => {
  if (f < 137) return -0.5 - 0.03 * Math.sin(f * 0.08);
  if (f >= 1881) return 0;
  let h = 0;
  h += -0.20 * smooth((f - 534) / 40) * (1 - smooth((f - 620) / 40)); // the stability test
  h += -0.35 * smooth((f - 849) / 45) * (1 - smooth((f - 905) / 50)); // gust 1: lean, come back
  h += -1.22 * smooth((f - 992) / 180); // gust 2: lean to ~70 deg and hold
  return h;
};
/** the ship's y: 0 until she rolls over, then she sinks straight down (1200-1330f) to
 *  -5.5 m — deep enough that the deck is under water, shallow enough that the mast tips
 *  (21.5 m masts leaning at 70 deg) stay ~1-2 m above the water, as in 1628; the opaque
 *  water plane hides the submerged hull, so no separate mast-tips group is needed.
 *  Raised in S7a (-3 -> 0.5, 1881-2001f). */
export const shipY = (f: number) => {
  if (f >= 1881 && f < 2020) return -3 + 3.5 * smooth((f - 1881) / 120);
  if (f >= 2020) return 0.5;
  return -5.5 * smooth((f - 1170) / 160);
};
/** is the main ship group visible this frame? (Hidden during the explanation — the S6
 *  cameras look at the cutaway zone — and from 2020 on, when the museum shot uses the
 *  separate museum ship. During the deadpan she stays visible: hull under water, masts out.) */
export const shipVisible = (f: number) => f < 1504 || (f >= 1881 && f < 2020);
/** the sails: furled until "sails" (727f), set over 30 f, full for the departure. */
export const sailU = (f: number) => smooth((f - 727) / 30);
/** the salute smoke at the gunports: fires at "fired" (757f), drifts up and fades by ~815f. */
export const saluteU = (f: number) => smooth((f - 757) / 10) * (1 - smooth((f - 788) / 27));
/** foam at the gunports / around the sinking hull: in the hook flash-forward, then
 *  from "gunports." (1094f) through the sinking, fading as only the masts are left. */
export const foamU = (f: number) => {
  if (f < 137) return 0.8;
  return smooth((f - 1094) / 30) * (1 - smooth((f - 1300) / 60));
};
/** the block tower tips over at "tips" (1867f), over 26 f. */
export const towerTipU = (f: number) => smooth((f - 1855) / 26);
/** a point on the deck in world space: ship-local (lx, lz) rotated by the heel around
 *  the ship's long axis and translated by the ship's position. Sailors' feet use this,
 *  so they roll WITH the deck (no floating, no treadmill). */
export const deckPoint = (f: number, lx: number, lz: number): V3 => {
  const h = heelAt(f);
  return [
    shipX(f) + lx,
    shipY(f) + DECK_Y * Math.cos(h) - lz * Math.sin(h),
    SHIP_Z + DECK_Y * Math.sin(h) + lz * Math.cos(h),
  ];
};
/** the 30 sailors running the stability test: ALL THIRTY run TOGETHER, side by side,
 *  across the deck (z -2.4 -> +2.4) over 70 f, then back again (604-674 f) — the real
 *  test was a group run, repeated; positions really advance, feet stepping (march
 *  phase), no treadmill, no waiting-in-a-row chorus line. After the run they stand
 *  braced at the port rail (z -2.4). dir: +1 running to starboard, -1 running back. */
export const runAt = (f: number, k: number): { x: number; z: number; moving: boolean; phase: number; dir: number } => {
  const x = -12 + k * 0.85;
  const cyc = (f - 534) / 70;
  if (f < 534 || cyc >= 2) return { x, z: -2.4, moving: false, phase: 0, dir: 0 };
  const n = Math.floor(cyc), u = smooth(cyc - n);
  const z = n === 0 ? -2.4 + 4.6 * u : 2.2 - 4.6 * u;
  return { x, z, moving: true, phase: (f * 0.09 + k * 0.3) % 1, dir: n === 0 ? 1 : -1 };
};
/** the rescue rowboats glide in toward the mast tips during the deadpan (1360-1480f). */
export const boatAt = (f: number, k: number): { x: number; z: number } => {
  const u = smooth((f - 1360 - k * 30) / 120);
  const from: [number, number][] = [[30, -38], [-8, -40]];
  const to: [number, number][] = [[24, -24], [10, -32]]; // boat 0 to the fore tip, boat 1 to the mizzen tip — clear of the S5b lens (14,2.2,-26)
  return { x: from[k][0] + (to[k][0] - from[k][0]) * u, z: from[k][1] + (to[k][1] - from[k][1]) * u };
};
/** mast-tip positions (world) while the masts stick out of the water (deadpan): the ship
 *  lies at y -5.5 heeled -70 deg, so the tips are out to sea — main (18, 1.9, -31.2),
 *  fore (27, 0.9, -28.4), mizzen just awash (7, -0.2, -25.6). */
export const mastTipAt = (k: number): V3 => [[16 - 9, 0.5, -25.6], [16 + 2, 1.2, -30], [16 + 11, 0.8, -27.5]][k] as V3;

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night";
export type Crowd = "hook" | "setting" | "action" | "snap" | "deadpan" | "explain" | "consequence" | "callback";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 137, light: "day", crowd: "hook", tau: (t) => t },        // hook: STOP SCROLL — the ship heeled hard, water at the gunports, shocked faces
  { id: 2, a: 137, b: 493, light: "day", crowd: "setting", tau: (t) => t },   // setting: Stockholm harbour wide, the majestic Vasa, the cheering crowd
  { id: 3, a: 493, b: 1015, light: "day", crowd: "action", tau: (t) => t },   // action: 30 sailors run the test, sails set, salute, two gusts
  { id: 4, a: 1015, b: 1318, light: "day", crowd: "snap", tau: (t) => t },    // snap: water pours in, she rolls over and goes down
  { id: 5, a: 1318, b: 1504, light: "day", crowd: "deadpan", tau: (t) => t }, // deadpan: masts above water, clinging sailors, rescue boats
  { id: 6, a: 1504, b: 1881, light: "day", crowd: "explain", tau: (t) => t }, // explanation: THE CUTAWAY — hull cross-section + the tipping block tower
  { id: 7, a: 1881, b: 2176, light: "golden", crowd: "consequence", tau: (t) => t }, // consequence: raised 1961 -> museum, golden hour for both
  { id: 8, a: 2176, b: TOTAL, light: "golden", crowd: "callback", tau: (t) => t }, // callback: the museum ship in golden light
];
/** crossfades (frames) at place/time changes; longer (18 f) at the callback echo */
export const XFADE: Record<number, number> = { 2: 8, 3: 8, 4: 8, 5: 8, 6: 8, 7: 8, 8: 18 };
export const FLASH_AT = 137;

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
// S1 hook — STOP SCROLL. The Vasa ALREADY heeled hard from frame 0 (flash-forward), foam
// at the lower gunports, the captain's shocked face BIG in frame. S1a: tight close-up on
// the gunports + the captain. S1b (hard cut at f=75): medium — the heeled ship + the quay
// crowd gasping. No calm harbour establishing shot first.
// Camera safety: quay trees stand at z 8.5, x -30..42 — 6+ m from every harbour camera.
const S1a = (f: number) => dolly([8, 1.6, -20], [4, 2.2, -13.8], pushK(f, 0, 0.0008), { fov: 44 }); // hook close-up: the captain BIG at the DIPPING port rail (feet at the waterline, head ~2.1 m), foam at the gunports below him, deck sloping up behind — FIX 4 (QA still f=30): the old camera aimed at the high rail, cropping the captain's head off and showing only flat deck; the captain now stands at the low rail so head + foam + waterline all fit in one frame
const S1b = (f: number) => dolly([-20, 2.5, -36], [4, 2.5, -11], pushK(f, 75, 0.0012), { fov: 48 }); // hook medium: the heeled ship + gasping quay crowd
// S2 setting: the harbour wide from the water side (ship + quay + houses behind), then the
// medium — the majestic ship + the cheering crowd, the captain pointing from the quarterdeck
const S2a = (f: number) => dolly([18, 6, -38], [-2, 2, -2], pushK(f, 137, 0.0012), { fov: 50 }); // harbour wide: ship, quay, houses, boats, trees
const S2b = (f: number) => dolly([10, 4.5, 4], [0, 3, -11], pushK(f, 300, 0.0015), { fov: 46 }); // ship medium + cheering crowd
// S3 action: the deck run (sailors REALLY cross the deck), then the departure wide (sails
// set, salute smoke, she glides out), then the gusts medium (she heels, recovers, heels harder)
const S3a = (f: number) => dolly([14, 6.5, -1], [0, 3.5, -11], pushK(f, 493, 0.0015), { fov: 46 }); // deck run: 30 sailors crossing, ship rolling under them
const S3b = (f: number) => dolly([-24, 7, -34], [8, 2, -11], pushK(f, 700, 0.0012), { fov: 50 }); // departure wide: sails up, salute, gliding out
const S3c = (f: number) => dolly([16, 5, -2], [8, 3, -11], pushK(f, 860, 0.0015), { fov: 44 }); // gusts medium: she heels toward the camera
// S4 snap: the gunport close-up (water pouring in, foam), then the sinking wide (she rolls
// to ~70 deg and goes down, masts last)
const S4a = (f: number) => dolly([14, 2.5, -18], [12, 0.8, -13.5], pushK(f, 1015, 0.0018, 0.004, 30), { fov: 42 }); // gunport close-up: water + foam at the dipping port gunports, from the water side — FIX 2: was aimed at x=8 from the quay side, 3.4 m from the heeled mizzen mast
const S4b = (f: number) => dolly([34, 8, -26], [6, 0, -11], pushK(f, 1120, 0.0006), { fov: 50 }); // sinking wide
// S5 deadpan: the masts above the water (wide, clinging sailors + boats coming in), then the
// close-up — sailors clinging to the mast, a rescue boat alongside
const S5a = (f: number) => dolly([0, 2.8, -17], [17, 1.0, -29], pushK(f, 1318, 0.0015), { fov: 44 }); // masts above water wide — FIX 2: re-aimed at the real mast tips out to sea (the ship heels to port, tips at z -28..-31)
const S5b = (f: number) => dolly([14, 2.2, -26], [18, 1.2, -29.5], pushK(f, 1442, 0.0018, 0.004, 30), { fov: 44 }); // clinging close-up: the main-mast clingers BIG — FIX 3: was aimed between both mast tips from (24,2.2,-24), 3.99 m from the fore mast (and the rescue boats sat on the lens); now on the main-mast group from the side
// S6 explanation — THE CUTAWAY (like the es puter bucket): the hull in cross-section,
// heavy gun decks high, narrow hull, small ballast below. S6a: straight-on cutaway.
// S6b: the block tower — heavy blocks on top, one small push, it tips over at "tips".
const S6a = (f: number) => dolly([72, 5, -32], [72, 2.6, -48], pushK(f, 1504, 0.0008), { fov: 42 }); // cutaway: pulled back so the whole 7.4 m board fits (was cropped left/right), raised so the camera looks DOWN onto the deck surfaces and the cannons read — FIX 4 + FIX 5 (QA still f=1600: dark barrels invisible on dark decks from a level camera)
const S6b = (f: number) => dolly([79, 3, -34], [80, 2, -48], pushK(f, 1700, 0.0012), { fov: 40 }); // block tower
// S7 consequence: the raising wide (ship rising on pontoons, day), then the museum medium
// (golden: the ship on supports, visitors gazing up at her)
const S7a = (f: number) => dolly([-18, 6, -32], [0, 1, -11], pushK(f, 1881, 0.0012), { fov: 50 }); // raising wide
const S7b = (f: number) => dolly([-38, 6, -30], [-64, 4, -58], pushK(f, 2020, 0.0015), { fov: 50 }); // museum medium (golden): 3/4 view along the hull — bow + fore mast + visitors in the foreground — FIX 4 (QA still f=2100): the old head-on side view was a flat purple wall with the visitor cropped at the bottom edge; FIX 6: shifted 2 m east — the old camera (-52) let a far-ring tree's canopy peek in at the frame's right edge
// S8 callback — echo of the ship in golden light: museum medium, then the close-up — the
// carved bow + a kid gazing up, calm
const S8a = (f: number) => dolly([-40, 5, -32], [-66, 4, -56], pushK(f, 2176, 0.0012), { fov: 48 }); // callback medium (golden): same 3/4 museum angle as S7b, visitors gazing — FIX 4: was the same flat head-on side view as old S7b
const S8b = (f: number) => dolly([-60, 3.5, -42], [-59, 3, -59.5], pushK(f, 2280, 0.0018, 0.004, 30), { fov: 44 }); // callback close-up (golden): the carved bow + fore mast + the kid and parent in front — FIX 4: the old look point (-70,-53) was mid-ship, nowhere near the bow at (-56,-62), and the kid stood 17 m from the bow

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 75, cut: true, s: S1b }, // hard cut at 2.5 s: gunport close-up -> heeled-ship medium (no swoop)
  ],
  2: [
    { f: 137, s: S2a },
    { f: 300, dur: 28, s: S2b },
  ],
  3: [
    { f: 493, s: S3a },
    { f: 700, dur: 28, s: S3b },
    { f: 860, dur: 28, s: S3c },
  ],
  4: [
    { f: 1015, s: S4a },
    { f: 1120, dur: 28, s: S4b },
  ],
  5: [
    { f: 1318, s: S5a },
    { f: 1442, dur: 24, s: S5b },
  ],
  6: [
    { f: 1504, s: S6a },
    { f: 1700, dur: 28, s: S6b },
  ],
  7: [
    { f: 1881, s: S7a },
    { f: 2020, dur: 28, s: S7b },
  ],
  8: [
    { f: 2176, s: S8a },
    { f: 2280, dur: 24, s: S8b },
  ],
};

// impact kicks: the hook punch on "mightiest" (38f), the first gust on "gust" (850f),
// the roll-over on "rolled" (1200f). Flip sign every frame, decay over 7 f each.
const KICKS: [number, number][] = [
  [MIGHTIEST / FPS, 0.4],
  [GUST1 / FPS, 0.5],
  [ROLLED2 / FPS, 0.5],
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
