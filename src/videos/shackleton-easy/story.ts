// Timeline of the Shackleton short — "His Ship Was Crushed by Ice. He Brought
// Every Man Home Alive." (Video 44, True Toon Tales).
// Vertical 9:16, 720x1280, 30 fps, 2471 frames (82.34 s voice, words.json:
// ~/cartoon-shorts-10/shackleton/voice/words.json, 279 words, Casper EN speed 150).
// Shots timed to the voice words; camera grammar from the bridge short: continuous
// slow push-ins (creeping holds), smootherstep glides 24-32 f, big reframes are cuts,
// impacts are 7-frame kicks that flip sign every frame, no hand-held float, no
// whip-pans. Every visual reaction lands 0-3 frames before its word.
//
// HARUS BENER-BENER MIRIP ASLI (Kondo, 3 Des 2026 — SYARAT SERAH): the ship must
// look EXACTLY like the real Endurance — a wooden three-masted barquentine:
// black hull + white sheer line + wooden deck + THREE masts with yards and
// furled sails + lifeboats on davits + a crow's nest; pack ice white-blue in
// heavy floes, big icebergs, dark Weddell Sea, pale polar sky. The James Caird
// is a small open lifeboat with a canvas deck, one mast, six men. South Georgia
// is steep snowy mountains + a whaling station. "Almost" is a defect — check
// stills against real photos (Hurley's Endurance photos).
//
// WORLD LAYOUT (metres; sea level y=0):
// - Endurance lies along X (bow +X, stern -X), centre z=0: hull x -15..15,
//   keel y=-2.6, deck y=+2.6, masts at x=+10/0/-10, mast tops y=+12.
// - Pack-ice floes all around the ship (x -60..60, z -40..40); big bergs at
//   (+28,-14), (-30,+16), (-18,-22).
// - Ice camp on a big floe at x=+55, z=0: 3 tents, crates, 3 lifeboats, crowd.
// - Garden-shed cutaway on a floe platform at x=+78, z=0: shed + James Caird.
// - James Caird sailing open sea around x=-60, z=0 (S6b/S7a), big waves.
// - South Georgia mountains at x=-110, z=-10: snowy peaks to y=+38; whaling
//   station huts at their base (x=-92, z=-6).
// - Rescue ship at x=+46, z=+10 near the camp in S8 (Elephant Island shore).
//
// RIG CHECK (every script action: BISA, or "Stage it as" — skill 3d-video-studio):
// - "ice closed like a fist" -> floes slide inward around the ship — BISA (world anim).
// - "timbers cracked, rudder tore away" -> hull lists, mast leans, crack glow — BISA.
// - "men abandoned their ship" -> crowd walks FORWARD off the ship onto the floe — BISA (translate + walk cycle).
// - "three small lifeboats" -> 3 boats full of men on the ice + at the water — BISA.
// - "garden shed lifeboat" -> cutaway: shed beside the James Caird, scale visible — BISA (world prop).
// - "waves as tall as houses" -> big swells lift and drop the little boat — BISA (world anim).
// - "crossed the mountains on foot" -> 3 men climb the snowy ridge, moving up — BISA (translate up-slope).
// - "rescue ship reached Elephant Island" -> steamer + 22 men waving on the shore — BISA.
//
// TABEL KONTINUITAS (every change happens ON SCREEN in the named setup):
// - the ship: whole + proud (S1-S2) -> ice closes in (S3) -> lists, cracks (S3b/c)
//   -> sinks under the ice (S4) -> GONE (S5-S8). The hook (S1) is a flash-forward
//   of the crush — the cut to S2 hides the reset.
// - ice: open water + floes (S2) -> floes close in (S3) -> pressure ridges (S4)
//   -> broken floes + camp floe (S5-S8).
// - lifeboats: on the davits (S1-S3) -> on the ice at the camp (S5) -> James Caird
//   alone at sea (S6b-S7a).
// - Bimo: on deck pointing at the ice (S3) -> at the camp pointing at the sea (S5)
//   -> in the James Caird (S6b) -> climbing (S7b) -> waving on the shore (S8).
export const FPS = 30;
export const TOTAL = 2471;
export const D0 = 0; // sea level (m)
// ---- the real ship, in world metres ----
export const SHIP_LEN = 30; // x -15..15 (bow +X)
export const SHIP_BEAM = 4.6;
export const SHIP_KEEL = -2.6;
export const SHIP_DECK = 2.6;
export const MAST_X = [10, 0, -10]; // three masts, fore -> aft
export const MAST_TOP = 12;
export const CROWS_NEST: V3 = [10, 9.0, 0]; // Bimo's lookout post (fore mast)
export const CAMP_X = 55; // ice camp centre (big floe)
export const SHED_X = 78; // garden-shed cutaway centre
export const CAIRD_X0 = -45; // James Caird start (S6b)
export const CAIRD_X1 = -72; // James Caird end (S7a)
export const MOUNTAIN_X = -110; // South Georgia peaks
export const STATION_X = -92; // whaling station at the mountain base
export const RESCUE_X = 46; // rescue steamer (S8), near the camp
export const BERGS: V3[] = [[28, 0, -14], [-30, 0, 16], [-18, 0, -22], [38, 0, 18]];
export const ENDCARD_START = 2321; // last 5 s: Subscribe + Like + Share (visual only)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- story beats (frames at 30 fps, from words.json) ----------------
export const CRUSHED = 22;        // "crushed" 0.72 s — hook punch word
export const ALIVE = 110;         // "alive." 3.66 s — end of the hook line
export const ENDURANCE = 312;     // "Endurance." 10.40 s
export const ANTARCTICA = 373;    // "Antarctica," 12.42 s
export const FIST = 602;          // "fist." 20.06 s — the ice closes like a fist
export const GROANED = 709;       // "groaned" 23.62 s
export const CRACKED = 824;       // "cracked," 27.48 s — the timbers crack
export const ABANDONED = 926;     // "abandoned" 30.88 s — the men abandon ship
export const SANK = 1001;         // "sank" 33.36 s — she sank beneath the ice
export const TWENTYEIGHT = 1049;  // "28" 34.96 s — start of the snap
export const LIFEBOATS = 1176;    // "lifeboats." 39.20 s
export const LUCKILY = 1213;      // "Luckily," 40.42 s — start of the deadpan
export const UNLUCKILY = 1309;    // "Unluckily," 43.64 s
export const MILES800 = 1349;     // "800" 44.96 s — eight hundred miles away
export const SO = 1452;           // "So" 48.40 s — start of the explanation
export const SHED = 1585;         // "shed," 52.84 s — the garden shed
export const CAIRD = 1716;        // "Caird," 57.20 s — the James Caird
export const SAILED = 1745;       // "sailed" 58.16 s
export const WAVES = 1854;        // "waves" 61.80 s — waves as tall as houses
export const HOUSES = 1874;       // "houses" 62.48 s
export const CROSSED = 2006;      // "crossed" 66.86 s — crossed the mountains
export const WHALING = 2059;      // "whaling" 68.64 s — the whaling station
export const AUGUST = 2116;       // "August" 70.54 s — start of the callback
export const ELEPHANT = 2192;     // "Elephant" 73.06 s — Elephant Island
export const ALIVE2 = 2243;       // "alive," 74.78 s — every man was alive
export const BROUGHT = 2420;      // "brought" 80.68 s
export const HOME = 2443;         // "home." 81.42 s — the last word
export const WORD = 2452;         // last word ends 81.72 s

// ---------------- beat boundaries (frames) ----------------
// Hook 0-138 | Setting 138-475 | Action 475-1049 | Snap 1049-1213 |
// Deadpan 1213-1452 | Explanation 1452-1817 | Consequence 1817-2111 |
// Callback 2111-2471

// ---------------- animated world state (0..1, no pop-in anywhere) ----------------
/** no white flash in this video: no lightning, no explosion — flashAt stays 0 */
export const FLASHES: number[] = [];
export const flashAt = (_f: number): number => 0;

/** The Endurance's pose. Hook (f < 138): flash-forward of the crush — listed
 *  hard, ice pressing, crack glowing. 138-824: upright, list grows 0 -> 0.08
 *  as the ice closes. 824-1001: list -> 0.28, pitch bow-down, settles lower.
 *  1001-1150: sinks under the ice (y -> -7, pitch -0.35). After 1150: gone
 *  (y=-9, hidden below the ice). */
export type ShipPose = { y: number; list: number; pitch: number; yaw: number };
export const shipPose = (f: number): ShipPose => {
  if (f < 138) {
    const u = smooth((f - 20) / 80);
    return { y: -0.4 - u * 0.3, list: 0.18 + u * 0.06, pitch: -0.06 - u * 0.03, yaw: 0 };
  }
  if (f < CRACKED) {
    return { y: 0, list: 0.08 * smooth((f - 475) / (CRACKED - 475)), pitch: 0, yaw: 0 };
  }
  if (f < SANK) {
    const u = smooth((f - CRACKED) / (SANK - CRACKED));
    return { y: -1.5 * u, list: 0.08 + u * 0.2, pitch: -0.12 * u, yaw: -0.02 * u };
  }
  if (f < 1150) {
    const u = smooth((f - SANK) / (1150 - SANK));
    return { y: -1.5 - u * 5.5, list: 0.28 + u * 0.07, pitch: -0.12 - u * 0.23, yaw: -0.02 };
  }
  return { y: -9, list: 0.35, pitch: -0.35, yaw: -0.02 };
};
/** pack ice closes in on the ship during S3 (475-900): floes slide inward. */
export const iceCloseAt = (f: number): number => smooth((f - 475) / 425);
/** the James Caird sails west (S6b-S7a, 1620-2050): x -45 -> -72, bobbing on
 *  big swells, pitching with the waves. */
export const cairdAt = (f: number): { x: number; y: number; pitch: number; list: number } => {
  const u = smooth((f - 1620) / 430);
  const w = Math.sin(f * 0.11) * 0.5 + Math.sin(f * 0.043 + 1.7) * 0.35;
  return {
    x: CAIRD_X0 + (CAIRD_X1 - CAIRD_X0) * u,
    y: 0.25 + w,
    pitch: 0.1 * Math.sin(f * 0.09 + 0.6) + (f >= WAVES && f < 1960 ? 0.06 * Math.sin(f * 0.22) : 0),
    list: 0.08 * Math.sin(f * 0.07 + 2.1),
  };
};
/** the mountain climb (S7b, 1960-2111): three men progress up the ridge 0..1. */
export const climbAt = (f: number): number => smooth((f - 1960) / 150);
/** the camp crowd walks off the ship onto the floe (S3c, 900-1049): 0..1. */
export const walkOffAt = (f: number): number => smooth((f - 900) / 149);

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night" | "silver";
export type Crowd = "hook" | "setting" | "action" | "snap" | "deadpan" | "explain" | "consequence" | "callback";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 138, light: "silver", crowd: "hook", tau: (t) => t },        // hook: STOP SCROLL — the ship being CRUSHED by ice
  { id: 2, a: 138, b: 475, light: "silver", crowd: "setting", tau: (t) => t },  // setting: the proud Endurance in the pack ice
  { id: 3, a: 475, b: 1049, light: "silver", crowd: "action", tau: (t) => t },  // action: ice closes in, timbers crack, men leave the ship
  { id: 4, a: 1049, b: 1213, light: "silver", crowd: "snap", tau: (t) => t },   // snap: she sinks beneath the ice
  { id: 5, a: 1213, b: 1452, light: "silver", crowd: "deadpan", tau: (t) => t }, // deadpan: the camp on the ice, three lifeboats
  { id: 6, a: 1452, b: 1817, light: "silver", crowd: "explain", tau: (t) => t }, // explanation: the garden shed, then the James Caird at sea
  { id: 7, a: 1817, b: 2111, light: "silver", crowd: "consequence", tau: (t) => t }, // consequence: giant waves, then the mountain climb
  { id: 8, a: 2111, b: TOTAL, light: "day", crowd: "callback", tau: (t) => t }, // callback: the rescue ship at Elephant Island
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

// ---- framings (vertical 9:16; the ship is 30 m long, so full-length side views
// sit ~60 m out at fov 52. Close-ups sit 8-15 m out at fov 38-44, characters 60-70% high.)
// S1 hook — STOP SCROLL. S1a: the ship listed hard in the crushing ice, floes
// piled against the hull. S1b (hard cut at f=60): bow-quarter medium — the whole
// listed ship + the ice ridges pressing her hull, crack glow mid-hull (QA 3 Des:
// the old 20 m close-up filled the frame with one black hull wall).
const S1a = (f: number) => dolly([0, 10, 62], [0, 2, 0], pushK(f, 0, 0.0008), { fov: 52 });
const S1b = (f: number) => dolly([18, 7, 34], [0, 2, 0], pushK(f, 60, 0.0015), { fov: 46 });
// S2 setting: the proud ship. S2a wide side view, full length + ice field + bergs.
// S2b (glide at ENDURANCE 312f): closer on the three masts + deck + lifeboats.
const S2a = (f: number) => dolly([0, 8, 58], [0, 1.5, 0], pushK(f, 138, 0.001), { fov: 50 });
const S2b = (f: number) => dolly([2, 7, 30], [0, 3, 0], pushK(f, 312, 0.0012), { fov: 44 });
// S3 action: S3a Bimo on deck pointing at the closing ice (475-700).
// S3b (hard cut at 700f): the ice closing in — floes sliding toward the hull.
// S3c (hard cut at 900f): the men walking off the ship onto the floe.
const S3a = (f: number) => dolly([12, 6, 12], [10, 5, 0], pushK(f, 475, 0.0015), { fov: 40 });
const S3b = (f: number) => dolly([-10, 5, 38], [0, 1, 0], pushK(f, 700, 0.0012), { fov: 48 });
const S3c = (f: number) => dolly([26, 6, 26], [14, 1.5, 0], pushK(f, 900, 0.0015), { fov: 46 });
// S4 snap — the sinking. S4a wide: the stern going under the ice, men on the
// floe watching. S4b (hard cut at 1120f): close on the stern sliding under.
const S4a = (f: number) => dolly([0, 8, 55], [0, 0, 0], pushK(f, 1049, 0.001), { fov: 52 });
const S4b = (f: number) => dolly([-16, 5, 30], [-10, 0, 0], pushK(f, 1120, 0.0015), { fov: 46 });
// S5 deadpan — the camp on the ice. S5a wide: tents, crates, crowd, 3 lifeboats.
// S5b (hard cut at 1340f): close on Bimo pointing out across the sea.
const S5a = (f: number) => dolly([55, 7, 34], [55, 1, 0], pushK(f, 1213, 0.001), { fov: 52 });
const S5b = (f: number) => dolly([58, 2.5, 10], [55, 1.8, 0], pushK(f, 1340, 0.0015), { fov: 40 });
// S6 explanation: S6a (hard cut at SO 1452f) — THE SHED CUTAWAY: the garden shed
// beside the little James Caird, scale plain to see (QA 3 Des: the old 16 m shot
// cut both props off at the frame edges — pulled back to 30 m, fov 48).
// S6b (hard cut at 1620f): the James Caird alone on the open sea, sailing west —
// the camera TRACKS the boat (cairdAt), the old static look left it out of frame.
const S6a = (f: number) => dolly([78, 5, 30], [78, 1.5, 0], pushK(f, 1452, 0.0015), { fov: 48 });
const S6b = (f: number) => { const bx = cairdAt(f).x; return dolly([bx + 10, 4.5, 20], [bx, 1, 0], pushK(f, 1620, 0.0012), { fov: 44 }); };
// S7 consequence: S7a the giant waves — the little boat lifted and dropped
// (1817-1960), camera tracks the boat from a HIGH vantage (QA 3 Des: the old
// low 22 m shot hid the boat behind the wave — only heads showed). S7b (hard cut at 1960f): the mountain climb — three men on the
// snowy ridge, the whaling station far below (QA 3 Des: the old camera sat INSIDE
// a peak cone — pulled out to [-78,14,14] looking at the ridge midpoint).
const S7a = (f: number) => { const bx = cairdAt(f).x; return dolly([bx + 8, 9, 30], [bx, 1.5, 0], pushK(f, 1817, 0.001), { fov: 46 }); };
const S7b = (f: number) => dolly([-62, 18, 30], [-96, 10, -8], pushK(f, 1960, 0.0012), { fov: 50 }); // QA 3 Des r3: old [-78,14,14] was 17 m from the ridge — the 26 m slab filled the frame and the men were tiny at the edge; pulled 51 m back so ridge + peaks + station + climbers all read
// S8 callback — the rescue: the steamer at the shore, the men waving (QA 3 Des:
// the old +z cameras put the black steamer hull between lens and crowd, and S8b
// sat 4 m from the hull — both cameras now shoot from the -z side, camp first,
// steamer behind the waving crowd).
// S8b (glide at ALIVE2 2243f): closer on the waving crowd.
const S8a = (f: number) => dolly([50, 8, -40], [49, 1, 2], pushK(f, 2111, 0.0008), { fov: 52 });
const S8b = (f: number) => dolly([62, 7, -26], [48, 1.5, 8], pushK(f, 2243, 0.0015), { fov: 50 }); // QA 3 Des r3: old [55,3.5,-6] sat 13 m from the hull looking along it — black hull filled the endcard background and hid the crowd; pulled 30 m back/side so crowd stands in front of the ship

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 60, cut: true, s: S1b },
  ],
  2: [
    { f: 138, s: S2a },
    { f: 312, dur: 30, s: S2b },
  ],
  3: [
    { f: 475, s: S3a },
    { f: 700, cut: true, s: S3b },
    { f: 900, cut: true, s: S3c },
  ],
  4: [
    { f: 1049, s: S4a },
    { f: 1120, cut: true, s: S4b },
  ],
  5: [
    { f: 1213, s: S5a },
    { f: 1340, cut: true, s: S5b },
  ],
  6: [
    { f: 1452, s: S6a },
    { f: 1620, cut: true, s: S6b },
  ],
  7: [
    { f: 1817, s: S7a },
    { f: 1960, cut: true, s: S7b },
  ],
  8: [
    { f: 2111, s: S8a },
    { f: 2243, dur: 28, s: S8b },
  ],
};

// impact kicks: the timbers crack at CRACKED (824f), the ship goes under at SANK (1001f), a giant wave at HOUSES (1874f).
const KICKS: [number, number][] = [
  [CRACKED / FPS, 0.3],
  [SANK / FPS, 0.35],
  [HOUSES / FPS, 0.3],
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
