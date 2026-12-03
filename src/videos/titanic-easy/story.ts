// Timeline of the Titanic short — "The Biggest Ship Ever Built Split in Half
// and Sank in Two Hours." (Video 44, True Toon Tales).
// Vertical 9:16, 720x1280, 30 fps, 2303 frames (76.78 s voice, words.json:
// ~/cartoon-shorts-10/titanic/voice/words.json, 283 words, Casper EN speed 150).
// Shots timed to the voice words; camera grammar from the bridge short: continuous
// slow push-ins (creeping holds), smootherstep glides 24-32 f, big reframes are cuts,
// impacts are 7-frame kicks that flip sign every frame, no hand-held float, no
// whip-pans. Every visual reaction lands 0-3 frames before its word.
//
// HARUS BENER-BENER MIRIP ASLI (Kondo, 3 Des 2026 — SYARAT SERAH): the ship must
// look EXACTLY like the real RMS Titanic — black hull + white sheer line + white
// superstructure + FOUR buff-orange funnels with black tops in the right places,
// neat rows of lit windows, fore + aft masts, lifeboats on davits; night sea dark
// blue + neon waterline + moon + stars + reflection; cross-section bulkheads and
// compartments like the real ship; the break at the right point, sinking with
// believable physics. "Almost" is a defect — check stills against real photos.
//
// WORLD LAYOUT (metres; sea level y=0; 1 world unit = ~6 real metres, ship 44 u
// long standing for the real 269 m):
// - The ship lies along X (bow +X, stern -X), centre z=0: hull x -22..22, keel
//   y=-3.6, deck y=+3.0, white superstructure to y=+5.6, 4 funnels to y=+10.2,
//   fore mast x=+17 (crow's nest y=9.6), aft mast x=-16.
// - Iceberg ahead of the bow at x=+34, z=-6 (starboard side), ~8 m above water.
// - Cross-section cutaway on a demonstration pier at x=+70, z=0, facing +z:
//   the real hull profile, 16 compartments, glowing blue water rising one
//   compartment at a time; the ice-cube-tray demo sits on a table beside it.
// - Seabed at y=-16.2: the wreck (bow + stern, two pieces) rests there in S8.
// - Moon high in the sky (+x, +y), stars, neon waterline strip + mirrored
//   reflection of the ship (15% opacity) on the dark sea.
//
// RIG CHECK (every script action: BISA, or "Stage it as" — skill 3d-video-studio):
// - "lookout shouted Iceberg" -> Bimo in the crow's nest, side-on, arm pointing
//   at the berg (push mode hand target) — BISA.
// - "water spilled over each wall" -> cross-section: water rises compartment by
//   compartment, then spills over bulkhead tops — BISA (world anim, seg()).
// - "ice cube tray" -> the tray demo on the pier table: water sloshes from one
//   cube to the next — BISA (world prop).
// - "band played on" -> 4 stickman musicians on the boat deck + floating music
//   notes — BISA (cards + fxNote).
// - "lifeboats went down" -> lifeboats descend from the davits to the water —
//   BISA (world anim, smooth lower, no pop).
// - "ship broke in two" -> the hull splits at x=0 (between funnels 2 and 3, as
//   the real ship broke near the third funnel), stern rises, both halves sink —
//   BISA (two ship groups, pitch + sink keys).
// - "wreck on the seabed" -> two wreck pieces on the dark seabed + depth gauge
//   counting down to -3,800 m — BISA (world + HTML overlay gauge).
//
// TABEL KONTINUITAS (every change happens ON SCREEN in the named setup):
// - the ship: whole + proud (S2) -> scraped, bow settling (S3b) -> bow lower,
//   pitch grows (S4-S6) -> BREAKS at 1844f (S7a) -> both halves sink (S7b) ->
//   two wreck pieces on the seabed (S8). The hook (S1) is a flash-forward of
//   the break — the cut to S2 hides the reset.
// - flood water (cutaway): compartments 1-5 fill in order during S4, then water
//   spills over bulkhead tops into 6-8 during S6b — always ON SCREEN.
// - lifeboats: on the davits (S1-S4) -> lowering (S5a) -> at the water, full of
//   people (S5b, S7a background).
// - Bimo: crow's nest (S3) -> pointing at the cutaway (S4a) -> on the pier by
//   the tray (S6a) -> in a lifeboat (S5b/S7a, far).
// - moon + stars + sea: all night, all shots; the sea never changes colour.
export const FPS = 30;
export const TOTAL = 2303;
export const D0 = 0; // sea level (m)
// ---- the real ship, in world metres (1 u ~ 6 real m; length 44 u = 269 m) ----
export const SHIP_LEN = 44; // x -22..22 (bow +X)
export const SHIP_BEAM = 5.4;
export const SHIP_KEEL = -3.6;
export const SHIP_DECK = 3.0;
export const SHIP_SUPER_TOP = 5.6;
export const FUNNEL_X = [10, 3.5, -3, -9.5]; // four funnels, fore -> aft
export const FUNNEL_TOP = 10.2;
export const MAST_FORE_X = 17;
export const MAST_AFT_X = -16;
export const CROWS_NEST: V3 = [17, 9.6, 0]; // Bimo's lookout post
export const BREAK_X = 0; // the hull breaks here (between funnels 2 and 3)
export const BERG: V3 = [34, 0, -6]; // the iceberg, ahead of the bow, starboard
export const CUT_X = 70; // cross-section cutaway centre (demonstration pier)
export const TRAY_POS: V3 = [88, 0, 0]; // ice-cube-tray demo table, on the pier
export const SEABED_Y = -16.2;
export const WRECK_BOW: V3 = [10, SEABED_Y + 0.4, 0]; // bow piece resting place
export const WRECK_STERN: V3 = [-13, SEABED_Y + 0.4, 0]; // stern piece resting place
export const ENDCARD_START = 2153; // last 5 s: Subscribe + Like + Share (visual only)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- story beats (frames at 30 fps, from words.json) ----------------
export const SPLIT = 37;          // "split" 1.24 s — hook punch word
export const MINUTES = 102;       // "minutes." 3.42 s — end of the hook line
export const UNSINKABLE = 138;    // "unsinkable." 4.60 s
export const TITANIC = 182;       // "Titanic," 6.08 s
export const SETTING = 292;       // "Titanic" 9.76 s — start of the setting
export const SIXTEEN = 421;       // "16" 14.04 s — sixteen compartments
export const MIDNIGHT = 559;      // "20" 18.64 s — "twenty to midnight"
export const ICEBERG = 640;       // "Iceberg," 21.36 s — the shout
export const FIVE_C = 840;        // "five" 28.00 s — five compartments open
export const FIVE = 886;          // "Five." 29.56 s — start of the snap
export const LUCKILY = 1176;      // "Luckily," 39.20 s — start of the deadpan
export const BAND = 1188;         // "band" 39.62 s
export const UNLUCKILY = 1275;    // "Unluckily," 42.52 s
export const SO = 1420;           // "So" 47.36 s — start of the explanation
export const TRAY = 1500;         // "tray" 50.02 s — the ice-cube tray
export const SPILL = 1683;        // "so" 56.12 s — "so once five were full"
export const TWO_AM = 1794;       // "20" 59.80 s — "twenty past two"
export const BROKE = 1844;        // "broke" 61.48 s — the ship breaks in two
export const FLOOR = 1891;        // "floor," 63.04 s — the ocean floor
export const DEAD = 1962;         // "1,517" 65.42 s — fifteen hundred and seventeen
export const WRECK = 2042;        // "wreck" 68.10 s — start of the callback
export const UNSINKABLE2 = 2255;  // "unsinkable" 75.18 s
export const WORD = 2284;         // "word." 76.16 s — the last word

// ---------------- beat boundaries (frames) ----------------
// Hook 0-292 | Setting 292-559 | Action 559-886 | Snap 886-1176 |
// Deadpan 1176-1420 | Explanation 1420-1794 | Consequence 1794-2042 |
// Callback 2042-2303

// ---------------- animated world state (0..1, no pop-in anywhere) ----------------
/** no white flash in this video: no lightning, no explosion — flashAt stays 0 */
export const FLASHES: number[] = [];
export const flashAt = (_f: number): number => 0;

/** Cutaway flood: fill level (0..1) of each of the 16 compartments.
 *  S4 (886-1176): compartments 0-4 (the forward five) fill in order, one
 *  starting every ~45 f, each filling over ~70 f. S6b (1560-1794): water
 *  spills over the bulkhead tops into compartments 5-7. Never a pop: every
 *  level moves only by smooth(). */
const FLOOD_START = [886, 931, 976, 1021, 1066]; // compartments 0..4
export const floodAt = (f: number): number[] => {
  const out: number[] = [];
  for (let i = 0; i < 16; i++) {
    let lv = 0;
    if (i < 5) lv = smooth((f - FLOOD_START[i]) / 70);
    else if (i < 8) lv = 0.85 * smooth((f - (1560 + (i - 5) * 60)) / 90);
    out.push(lv);
  }
  return out;
};
/** spill-over: during S6b the water in compartment 4 overtops its bulkhead and
 *  pours into 5 (a visible waterfall sliver between the compartments). */
export const spillAt = (f: number): number => smooth((f - 1600) / 40) * (1 - smooth((f - 1760) / 30));

/** The ship's pose. Before the break the whole ship pitches bow-down as the
 *  bow floods (0 at 886 -> -0.05 at 1420 -> -0.10 at 1794) and settles lower
 *  (y 0 -> -1.2). At BROKE (1844) it splits: the bow half pitches down hard
 *  and slides under (y -> -15 by 2000, pitch -> -0.55), the stern half rears
 *  up (pitch +0.45, y +1) then plunges vertically (y -> -14 by 2020, pitch
 *  -> -1.2) and both come to rest on the seabed by 2042. The hook (f < 292)
 *  is a flash-forward: the break pose frozen mid-split. */
export type ShipPose = { broken: boolean; bowY: number; bowPitch: number; bowX: number; sternY: number; sternPitch: number; sternX: number };
export const shipPose = (f: number): ShipPose => {
  if (f < SETTING) {
    // HOOK flash-forward: mid-break — bow low and sliding under, stern reared up
    const u = smooth((f - 60) / 120);
    return { broken: true, bowY: -1.5 - u * 1.5, bowPitch: -0.28 - u * 0.12, bowX: 1.5 + u, sternY: 0.8 + u * 0.6, sternPitch: -(0.38 + u * 0.12), sternX: -1.5 - u };
  }
  if (f < BROKE) {
    const pitch = -0.10 * smooth((f - FIVE) / (BROKE - FIVE));
    const y = -1.2 * smooth((f - FIVE) / (BROKE - FIVE));
    return { broken: false, bowY: y, bowPitch: pitch, bowX: 0, sternY: y, sternPitch: pitch, sternX: 0 };
  }
  const u = smooth((f - BROKE) / 170); // 1844 -> 2014: the split + plunge
  const v = smooth((f - 1960) / 82); // 1960 -> 2042: settling onto the seabed
  // the stern REARS UP first (up 0->1 by 1894), then plunges vertically
  // (down 0->1 by 2010) — the classic image: stern high out of the water,
  // then sliding under. A single smooth() made it level out too early.
  const up = smooth((f - BROKE) / 50);
  const down = smooth((f - 1910) / 100);
  const bowY = -1.2 - u * 12 - v * 2.2;
  const sternY = -1.2 + 2.2 * up * (1 - down) - 11 * down - v * 2.4;
  const bowPitch = -0.10 - u * 0.42;
  const sternPitch = -0.10 - 0.5 * up * (1 - down) - 1.25 * down; // negative = stern end up (Rz: local -x rises when sin<0)
  const bowX = u * 8 + v * 2;
  const sternX = -u * 10 - v * 3;
  if (f >= WRECK) return { broken: true, bowY: SEABED_Y + 0.4, bowPitch: -0.08, bowX: 10, sternY: SEABED_Y + 0.4, sternPitch: -0.12, sternX: -13 };
  return { broken: true, bowY, bowPitch, bowX, sternY, sternPitch, sternX };
};
/** lifeboats lower from the davits to the water during S5a (1200-1350), then
 *  sit on the water, full of people, for the rest of the video. */
export const boatLowerAt = (f: number): number => smooth((f - 1200) / 150);
/** depth gauge (metres below the surface) for the sinking + wreck shots:
 *  0 until FLOOR, then down to 3,800 m by WRECK, held at 3,800 in S8. */
export const depthAt = (f: number): number => 3800 * smooth((f - FLOOR) / (WRECK - FLOOR));
export const depthShown = (f: number): boolean => f >= FLOOR;
/** the iceberg drifts slowly toward the ship during S3, then the ship turns
 *  (the scrape): berg x 40 -> 34, ship yaw 0 -> -0.06 during 700-800. */
export const bergAt = (f: number): { x: number; z: number } => {
  const u = smooth((f - 559) / 200);
  return { x: 40 - u * 6, z: -6 };
};
export const shipYawAt = (f: number): number => -0.06 * smooth((f - 700) / 100);

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night" | "silver";
export type Crowd = "hook" | "setting" | "action" | "snap" | "deadpan" | "explain" | "consequence" | "callback";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: SETTING, light: "night", crowd: "hook", tau: (t) => t },        // hook: STOP SCROLL — the great ship BREAKING in two
  { id: 2, a: SETTING, b: MIDNIGHT, light: "night", crowd: "setting", tau: (t) => t }, // setting: the proud ship, full side view, moon
  { id: 3, a: MIDNIGHT, b: FIVE, light: "night", crowd: "action", tau: (t) => t },  // action: Bimo in the crow's nest -> the iceberg -> the scrape
  { id: 4, a: FIVE, b: LUCKILY, light: "night", crowd: "snap", tau: (t) => t },     // snap: CROSS-SECTION — water fills 5 compartments
  { id: 5, a: LUCKILY, b: SO, light: "night", crowd: "deadpan", tau: (t) => t },    // deadpan: the band plays, the lifeboats go down
  { id: 6, a: SO, b: TWO_AM, light: "night", crowd: "explain", tau: (t) => t },    // explanation: the ice-cube tray, then the spill-over
  { id: 7, a: TWO_AM, b: WRECK, light: "night", crowd: "consequence", tau: (t) => t }, // consequence: she breaks in two and goes down
  { id: 8, a: WRECK, b: TOTAL, light: "night", crowd: "callback", tau: (t) => t }, // callback: the wreck on the seabed, -3,800 m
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

// ---- framings (vertical 9:16; the ship is 44 m long, so full-length side views
// sit ~85 m out at fov 52 — the night fog is pushed far (lights.ts) so the ship
// stays crisp. Close-ups sit 8-15 m out at fov 38-44, characters 60-70% high.)
// S1 hook — STOP SCROLL. S1a: the breaking ship wide, stern reared up, moon
// behind, neon waterline. S1b (hard cut at f=60): close on the crack — the two
// halves separating, sparks of light at the break.
const S1a = (f: number) => dolly([0, 18, 88], [0, 1, 0], pushK(f, 0, 0.0008), { fov: 52 });
const S1b = (f: number) => dolly([14, 12, 46], [0, 3, 0], pushK(f, 60, 0.0015), { fov: 44 });
// S2 setting: the proud ship. S2a wide side view, full length + moon + sea.
// S2b (glide at SIXTEEN 421f): closer on the four funnels + lit windows.
const S2a = (f: number) => dolly([0, 16, 86], [0, 1, 0], pushK(f, 292, 0.001), { fov: 52 });
const S2b = (f: number) => dolly([2, 14, 46], [0, 4, 0], pushK(f, 421, 0.0012), { fov: 44 });
// S3 action: S3a Bimo in the crow's nest pointing at the berg (560-700).
// S3b (hard cut at 700f): the iceberg close + the bow turning past it.
const S3a = (f: number) => dolly([20, 10.5, 9], [17, 9.6, 0], pushK(f, 559, 0.0015), { fov: 40 });
const S3b = (f: number) => dolly([30, 4, 22], [32, 2, -4], pushK(f, 700, 0.0012), { fov: 44 });
// S4 snap — THE CROSS-SECTION on the pier. S4a wide: all 16 compartments, Bimo
// pointing. S4b (hard cut at 1050f): close on compartments 3-5 as the water
// climbs from one to the next.
const S4a = (f: number) => dolly([70, 5, 78], [70, 1, 0], pushK(f, 886, 0.001), { fov: 52 });
const S4b = (f: number) => dolly([58, 3, 30], [55, 0, 0], pushK(f, 1050, 0.0015), { fov: 40 });
// S5 deadpan: S5a the boat deck — the band plays, lifeboats lowering (1176-1300).
// S5b (hard cut at 1300f): a lifeboat at the water, full of people.
const S5a = (f: number) => dolly([4, 8, 22], [0, 5.5, 0], pushK(f, 1176, 0.0012), { fov: 44 });
const S5b = (f: number) => dolly([8, 2.5, 14], [6, 0.5, 2], pushK(f, 1300, 0.0015), { fov: 40 });
// S6 explanation: S6a (hard cut at SO 1420f) — THE TRAY CUTAWAY on the pier
// table: water sloshing cube to cube. S6b (hard cut at 1560f): back to the
// cross-section — water spilling over the bulkhead tops.
const S6a = (f: number) => dolly([88, 9, 18], [88, 1.0, 0], pushK(f, 1420, 0.0015), { fov: 40 });
const S6b = (f: number) => dolly([66, 3, 34], [64, 0.5, 0], pushK(f, 1560, 0.0012), { fov: 40 });
// S7 consequence: S7a the break — stern rearing up, bow sliding under
// (1794-1930). S7b (hard cut at 1930f): the plunge — the stern goes vertical
// and slides under the surface.
const S7a = (f: number) => dolly([0, 16, 80], [0, 1, 0], pushK(f, 1794, 0.001), { fov: 52 });
const S7b = (f: number) => dolly([-4, 4, 48], [-6, 0, 0], pushK(f, 1930, 0.0012), { fov: 44 });
// S8 callback — the wreck on the seabed: camera BELOW the surface (y -10),
// the two pieces on the dark sand, faint light from above, marine snow.
const S8a = (f: number) => dolly([16, -9, 50], [21, -15.5, 0], pushK(f, 2042, 0.0008), { fov: 48 });
const S8b = (f: number) => dolly([26, -12, 18], [24, -15.5, 0], pushK(f, 2220, 0.0015), { fov: 40 });

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 60, cut: true, s: S1b },
  ],
  2: [
    { f: 292, s: S2a },
    { f: 421, dur: 30, s: S2b },
  ],
  3: [
    { f: 559, s: S3a },
    { f: 700, cut: true, s: S3b },
  ],
  4: [
    { f: 886, s: S4a },
    { f: 1050, cut: true, s: S4b },
  ],
  5: [
    { f: 1176, s: S5a },
    { f: 1300, cut: true, s: S5b },
  ],
  6: [
    { f: 1420, s: S6a },
    { f: 1560, cut: true, s: S6b },
  ],
  7: [
    { f: 1794, s: S7a },
    { f: 1930, cut: true, s: S7b },
  ],
  8: [
    { f: 2042, s: S8a },
    { f: 2220, dur: 28, s: S8b },
  ],
};

// impact kicks: the scrape at 760f (hull shudder) and the break at BROKE.
const KICKS: [number, number][] = [
  [760 / FPS, 0.3],
  [BROKE / FPS, 0.45],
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
