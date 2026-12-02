// Timeline of the Great Stink long — "The Smell That Stopped Parliament."
// (Long 2, True Toon Tales). London 1858: the Thames full of raw sewage, Parliament
// nearly fled, cholera + John Snow's Broad Street pump (1854), Bazalgette's 82 miles
// of brick intercepting sewers (1859-1875). LONG 16:9, 1920x1080, 30 fps, 7565 frames
// (252.168 s voice x 30 fps, from words.json). All word-frame constants below were
// derived from words.json by aligning narration.txt with difflib — NEVER from word
// index / 3.1 (Long 1 lesson: the old estimates were wrong). Shots timed to the voice
// words; camera grammar from the skill: continuous slow push-ins (creeping holds),
// smootherstep glides 24-32 f, big reframes are cuts, impacts are 7-frame kicks that
// flip sign every frame, no hand-held float, no whip-pans. Every visual reaction lands
// 0-3 f before its word.
//
// KUALITAS REFERENSI — VIDEO ES PUTER (Kondo, 2 Des 2026): round smooth shapes
// (sphere tree canopies, big round character heads + full round bodies, high-segment
// cylinders), characters BIG in frame (medium/close-up dominant, 60-70% frame height
// in 16:9 too — cameras closer, not wider), warm soft light, harmonious palette,
// CLEAN cutaways, cameras wide -> medium -> close-up -> cutaway -> high angle ->
// golden hour. No sharp boxes, no facets.
//
// WORLD LAYOUT (metres, y=0 ground, front faces +z):
// - Zone A — Thames riverbank + Parliament at the origin: the river is a band
//   z = 10..34 (brown-green water + foam), the stone quay z = 4..10, the Palace of
//   Westminster x -22..8, z -12..-4 (12 m tall) with Big Ben tower at (-16,0,-8),
//   28 m tall with a clock face. A bridge crosses the river at x = 32. Sewer pipes
//   at the quay edge (x = -8, 0, 8) spill brown flow into the river. Lime barrels on
//   the quay. Boats on the river at (10,0,20) and (-30,0,24).
// - Zone A-int — the Parliament chamber INTERIOR at (0,0,-31): floor y = 0.05, back
//   wall z = -36 with tall windows + lime-soaked curtains, Disraeli's podium at
//   (0,0,-32), benches in rows. It sits BEHIND the palace (z -12..-4), so exterior
//   cameras never see it and interior cameras (z ~ -22) never see the palace front.
// - Zone B — Soho / Broad Street at (62,0,-52): brick houses both sides of a
//   cobbled street (x 45..78, z -58..-42), the public pump at (60,0,-50), Snow's
//   map table at (64,0,-52), the brewery at (70,0,-56). ~40 m from Zone A.
// - Zone C — the sewer construction site at (-62,0,-55): the brick tunnel cutaway
//   at (-60,0,-55) facing +z (clean X-ray: brick arch + brown flow moving east),
//   navvies digging + laying bricks, brick stacks, Bazalgette with his plans at
//   (-64,0,-52), Crossness pumping station at (-78,0,-62). ~40 m from Zone A.
// - Zone D — modern London at (0,0,-100): glass towers at z -105..-115, a CLEAN
//   blue Thames band z -95..-80, a modern embankment (walkers at z -74), and a dug
//   cross-section pit at (5,0,-77) on the south bank showing the brick tunnel still
//   running under the street — 3 m SOUTH of the walker lane (z -74) so the walkers
//   pass BY the pit, never through it (QA round: the pit + walkers were first placed
//   at z -88/-86, INSIDE the river band; then the pit sat in the walker lane).
// - Trees stand ONLY at the zone corners listed in TREES (world.ts) — every trunk
//   is >= 5 m from every camera path and >= 2.5 m from every look-ray (Video 17
//   lesson: a trunk 1.3 m from the camera swept a dark void across the frame).
//   Verified by ~/workspace/cartoon-shorts-10/great-stink-long/check-clearance.py.
//
// RIG CHECK (every script action: BISA, or "Stage it as" — skill 3d-video-studio):
// - "the smell ... got so bad that Parliament nearly ran away" -> hook: CLOSE-UP of
//   a shocked MP covering his nose, green stink waves rising from the Thames behind
//   him — BISA (MP card swaps to "shock" at "Parliament"; stink waves = green
//   translucent 3D props rising over the river; NO calm establishing shot first).
// - "every toilet ... emptied into the Thames" -> sewer pipes at the quay spill
//   brown flow into the river ON SCREEN — BISA (pipe props + animated brown flow).
// - "Faraday dropped white cards into the water, and they vanished" -> close-up:
//   white cards fall from Faraday's hand into the brown water and sink out of sight
//   at "vanished" — BISA (card props that drop at DROPPEDf and sink at VANISHEDf).
// - "The curtains were soaked in chloride of lime" -> chamber interior: a servant
//   dips a curtain into a lime barrel ON SCREEN — BISA (curtain prop lowers into
//   the barrel at CURTAINSf).
// - "Members of Parliament fled ... each man with a handkerchief to his nose" ->
//   a crowd of MPs WALKS FORWARD out of the chamber / along the quay, shock faces —
//   BISA (crowd cards walking forward along +x / +z, never in place; white
//   handkerchief squares drawn at their faces).
// - "Disraeli ... called the Thames a Stygian pool" -> Disraeli at the podium,
//   pointing toward the river — BISA (arm wave at STYGIANf; podium prop).
// - "John Snow walked those streets and marked every death on a map" -> Snow WALKS
//   FORWARD from house to house, then red dots appear one by one on his map — BISA
//   (Snow card walks +x; map = 3D prop, dots appear from SNOWf to HANDLEf).
// - "the parish took the handle off the pump" -> close-up of the Broad Street pump:
//   the handle comes OFF on screen at "handle" and drops to the ground — BISA
//   (handle is a 3D prop that rotates off + falls at HANDLEf).
// - "Bazalgette ... catch the sewage in great brick tunnels" -> clean X-ray cutaway:
//   brick arch + brown flow moving east + navvies laying bricks — BISA (cutaway like
//   the ice-cream bucket: neat arch, flow boxes translating +x, bricks appearing).
// - "Three hundred and eighteen million bricks ... dug out by hand" -> navvies dig
//   + lay bricks ON SCREEN, brick stacks grow — BISA (navvy cards + brick props).
// - "the sewers ... are still under your feet" -> callback: modern London above, a
//   dug pit showing the brick tunnel below — BISA (pit cutaway + modern walker).
//
// TABEL KONTINUITAS (every change happens ON SCREEN in the named setup):
// - white cards (Faraday): in Faraday's hand (S2b start) -> falling at "dropped"
//   (DROPPEDf) -> sunk + gone at "vanished" (VANISHEDf) -> gone (S2c on).
// - Snow's dot map: empty (S4b start) -> red dots appear one by one from SNOWf ->
//   full of dots (S4d) -> gone (S5 on).
// - pump handle: attached (S4a start) -> comes OFF at "handle" (HANDLEf, S4d) ->
//   lying on the ground beside the pump (S4d end) -> gone (S5 on).
// - The Times / Faraday's letter: in Faraday's hand in the boat (S2b) -> on the
//   chamber table (S3b) -> gone (S4 on).
// - bricks: in stacks (S7a) -> laid into the tunnel arch, arch grows (S7b) ->
//   finished tunnel with flow (S7c) -> still there under modern London (S8).
// - Thames: opaque brown soup (S1-S6) -> lime cloud spreads, still brown (S3d) ->
//   CLEAN blue water in the callback (S8a).
// - stink waves: rising over the river (S1-S3) -> gone in the callback (S8).
export const FPS = 30;
export const TOTAL = 7565; // 252.168 s voice x 30 fps (from words.json)
export const ENDCARD_START = TOTAL - 150; // end card CTA: last 5 s (150 frames), visual only, no new voice
// beat boundaries (shot starts) — use these, never hardcode frame numbers.
export const SETTING = 172;   // shot 2 starts (5.76 s)
export const ACTION = 1222;   // shot 3 starts (40.76 s)
export const SNAP = 2781;     // shot 4 starts (92.70 s)
export const DEADPAN = 4347;  // shot 5 starts = "Luckily" (144.90 s)
export const EXPLAIN = 4580;  // shot 6 starts (152.68 s)
export const CONSEQ = 5461;   // shot 7 starts (182.04 s)
export const CALLBACK = 6767; // shot 8 starts (225.58 s)
export const D0 = 0; // ground (m)
export const PARL: V3 = [-7, 0, -8]; // Palace of Westminster centre
export const BIGBEN: V3 = [-16, 0, -8]; // Big Ben tower base
export const RIVER: V3 = [0, 0, 20]; // Thames centre (band z 10..34)
export const BRIDGE_X = 32; // bridge across the Thames
export const CHAMBER: V3 = [0, 0, -31]; // Parliament chamber interior centre
export const PODIUM: V3 = [0, 0, -32]; // Disraeli's podium
export const SOHO: V3 = [62, 0, -52]; // Broad Street centre
export const PUMP_POS: V3 = [60, 0, -50]; // Broad Street pump
export const MAPTABLE: V3 = [64, 0, -52]; // Snow's map table
export const BREWERY: V3 = [70, 0, -56]; // brewery building
export const SEWER: V3 = [-62, 0, -55]; // construction site centre
export const TUNNEL: V3 = [-60, 0, -55]; // brick tunnel cutaway
export const CROSSNESS: V3 = [-78, 0, -62]; // Crossness pumping station
export const MODERN: V3 = [0, 0, -100]; // modern London centre
export const TUNNELPIT: V3 = [5, 0, -77]; // dug pit showing the tunnel below (south bank, on the embankment, 3 m SOUTH of the walker lane so the walkers pass BY it, never through it — QA fix round)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- story beats (frames at 30 fps, from words.json via difflib) ----------------
export const AWAY = 148;       // "away." 4.92 s — hook punch word (MP shock + kick)
export const FARADAY = 914;    // "Faraday" 30.48 s — Faraday in the boat
export const DROPPED = 1011;   // "dropped" 33.70 s — white cards fall into the river
export const VANISHED = 1063;  // "vanished" 35.42 s — cards sink out of sight
export const FOG = 1530;       // "fog." 51.00 s — smell rolls off the Thames like a fog
export const CURTAINS = 1675;  // "curtains" 55.84 s — curtains dipped in chloride of lime
export const TRAP = 1858;      // "trap." 61.92 s — the library becomes a stench trap
export const NOSE = 1991;      // "nose." 66.38 s — MPs flee, handkerchief to nose
export const DISRAELI = 2441;  // "Disraeli," 81.38 s — Disraeli rises at the podium
export const STYGIAN = 2509;   // "Stigian" 83.62 s — "a Stygian pool" (Disraeli points)
export const LIME200 = 2708;   // "lime" (200 tons) 90.26 s — lime dumped in the river
export const CHOLERA = 2901;   // "Coloura" 96.70 s — start of the snap
export const SNOW = 3532;      // "Snow" 117.74 s — John Snow at the map table
export const MAP = 3612;       // "map." 120.40 s — deaths marked on the map
export const PUMP = 3692;      // "pump." 123.08 s — the Broad Street pump
export const DUG = 3764;       // "dug" 125.48 s — Snow walks the streets
export const SEPTEMBER = 4038; // "September," 134.60 s — 7th of September
export const HANDLE = 4079;    // "handle" 135.98 s — the handle comes OFF the pump
export const LUCKILY = 4347;   // "Luckily," 144.90 s — start of the deadpan
export const UNLUCKILY = 4480; // "Unluckily," 149.34 s — record scratch, music stops
export const ALARM = 5222;     // "alarm." 174.06 s — the stink was the alarm
export const EIGHTEEN = 5461;  // "18" 182.04 s — eighteen days later, Parliament passed it
export const BAZALGETTE = 5686;// "Basilgett." 189.54 s — Bazalgette with his plans
export const TUNNELS = 5829;   // "tunnels," 194.30 s — brick tunnels reveal (kick)
export const EIGHTYTWO = 5990; // "82" 199.68 s — eighty-two miles of sewers
export const BRICKS = 6324;    // "bricks." 210.80 s — 318 million bricks
export const EMBANKMENT = 6635;// "Embankment" 221.16 s — Victoria Embankment opens
export const WORKED = 6781;    // "worked:" 226.02 s — and it worked (callback)
export const FEET = 7445;      // "feet," 248.18 s — sewers still under your feet
export const LATER = 7536;     // "later." 251.20 s — final word (kick)

// ---------------- beat boundaries (frames) ----------------
// Hook 0-172 | Setting 172-1222 | Action 1222-2781 | Snap 2781-4347 |
// Deadpan 4347-4580 | Explanation 4580-5461 | Consequence 5461-6767 | Callback 6767-7565

// ---------------- animated world state (0..1, no pop-in anywhere) ----------------
/** Faraday's white cards drop into the river at "dropped" (DROPPEDf), over 12 f */
export const cardDropU = (f: number) => smooth((f - DROPPED) / 12);
/** the cards sink below the brown water at "vanished" (VANISHEDf), over 15 f */
export const cardSinkU = (f: number) => smooth((f - VANISHED) / 15);
/** the lime-soaked curtain dips into the lime barrel at "curtains" (CURTAINSf), over 30 f */
export const curtainU = (f: number) => smooth((f - CURTAINS) / 30);
/** the 200 tons of lime spread a white cloud over the river at LIME200f, over 40 f */
export const limeU = (f: number) => smooth((f - LIME200) / 40);
/** Snow's red dots appear on the map one by one, SNOWf -> HANDLEf (20 dots, one every 8 f — QA fix round: at 40 f/dot only 1 dot was on the map at f3600) */
export const mapDots = (f: number) => Math.min(20, Math.max(0, Math.floor((f - SNOW) / 8)));
/** the pump handle comes OFF at "handle" (HANDLEf): rotates off over 18 f, then falls */
export const handleU = (f: number) => smooth((f - HANDLE) / 18);
/** the brick tunnel arch grows brick by brick from TUNNELSf, over 240 f */
export const brickU = (f: number) => smooth((f - TUNNELS) / 240);
/** green stink waves pulse gently the whole video (stronger in shots 1-3) */
export const stinkPulse = (f: number) => 0.5 + 0.5 * Math.sin(f * 0.03);
/** MPs fleeing along the quay (S1b): walk FORWARD +x from x=-8, starting at f=90 */
export const fleeAt = (f: number, k: number): { x: number; z: number; moving: boolean } => {
  const u = smooth((f - (90 + k * 18)) / 300);
  return { x: -8 + k * 2.5 + 16 * u, z: 6 + (k % 2) * 1.2, moving: u < 0.995 };
};
/** MPs fleeing out of the chamber (S3b): walk FORWARD +z toward the door, from CURTAINSf */
export const chamberFleeAt = (f: number, k: number): { x: number; z: number; moving: boolean } => {
  const u = smooth((f - (CURTAINS + k * 20)) / 320);
  return { x: -3 + k * 1.8, z: -32 + 9 * u, moving: u < 0.995 };
};
/** John Snow walks FORWARD along Broad Street from house to house (S4c), DUGf -> HANDLEf */
export const snowWalkAt = (f: number): { x: number; z: number; moving: boolean } => {
  const u = smooth((f - DUG) / 250);
  return { x: 56 + 6 * u, z: -50, moving: u < 0.995 };
};
/** the modern walker strolls FORWARD along the embankment above the tunnel (S8b) */
export const modernWalkAt = (f: number, k: number): { x: number; z: number; moving: boolean } => {
  const u = smooth((f - (CALLBACK + 270 + k * 20)) / 400);
  return { x: -8 + k * 2 + 16 * u, z: -74 + k * 1.2, moving: u < 0.995 };
};

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night";
export type Crowd = "hook" | "setting" | "action" | "snap" | "deadpan" | "explain" | "consequence" | "callback";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 172, light: "day", crowd: "hook", tau: (t) => t },        // hook: STOP SCROLL — shocked MP + green stink waves over the Thames
  { id: 2, a: 172, b: 1222, light: "day", crowd: "setting", tau: (t) => t },  // setting: London + the river, Faraday's white cards
  { id: 3, a: 1222, b: 2781, light: "day", crowd: "action", tau: (t) => t },  // action: stink fog, lime curtains, MPs flee, Disraeli, lime
  { id: 4, a: 2781, b: 4347, light: "day", crowd: "snap", tau: (t) => t },    // snap: cholera, Snow's map, the pump handle comes off
  { id: 5, a: 4347, b: 4580, light: "day", crowd: "deadpan", tau: (t) => t }, // deadpan: Luckily / Unluckily (record scratch)
  { id: 6, a: 4580, b: 5461, light: "day", crowd: "explain", tau: (t) => t }, // explanation: the river is the city's blood, the stink was the alarm
  { id: 7, a: 5461, b: 6767, light: "golden", crowd: "consequence", tau: (t) => t }, // consequence: Bazalgette, brick tunnels, Crossness, embankment
  { id: 8, a: 6767, b: TOTAL, light: "golden", crowd: "callback", tau: (t) => t }, // callback: modern London, clean river, sewers still under your feet
];
/** crossfades (frames) at place/time changes; longer (18 f) at the callback echo */
export const XFADE: Record<number, number> = { 2: 8, 3: 8, 4: 8, 5: 8, 6: 8, 7: 8, 8: 18 };
export const FLASH_AT = 172;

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

// ---- framings (16:9 LANDSCAPE: characters still 60-70% of frame height in medium/close-up,
// cameras closer rather than wider; the Thames and Parliament get true wide shots) ----
// S1 hook — STOP SCROLL. A shocked MP covers his nose at the camera from frame 0,
// green stink waves rising from the Thames behind him. The camera stands NORTH of
// the MP looking SOUTH, so the brown river + green stink waves are BEHIND him in
// frame (QA round 1: the first version put the camera south of him, so the river
// was behind the camera and the background was a blank palace wall).
// FIX ROUND: the MP now stands at the QUAY EDGE (z=5, right by the river) and the
// camera is closer + narrower (fov 38, MP ~67% of frame height, face + handkerchief
// big) — the old framing (MP at z=2, fov 42) left him ~50% tall, the river a thin
// brown band that read as a field, and the quay pipes (x=±8) cut off at both frame
// edges. At fov 38 the pipes + their flow sheets fall outside the frame.
// S1a: tight close-up on his face (~67% frame) + stink waves. S1b (hard cut at f=90):
// the quay wide — MPs fleeing FORWARD along the embankment, the palace + stink fog
// behind them.
const S1a = (f: number) => dolly([0, 2.1, 0.4], [0, 1.45, 5], pushK(f, 0, 0.0006), { fov: 38 }); // hook close-up: shocked MP BIG + river + stink waves behind
const S1b = (f: number) => dolly([18, 3.5, 22], [-2, 2, 6], pushK(f, 90, 0.0012), { fov: 50 }); // MPs fleeing along the quay, palace behind
// S2 setting: the Thames wide (pipes spilling, boats, houses), then Faraday in his
// boat dropping the white cards, then the brown soup close-up
const S2a = (f: number) => dolly([-30, 7, 30], [0, 2, 8], pushK(f, 188, 0.0012), { fov: 52 }); // London + Thames wide
const S2b = (f: number) => dolly([10, 2.2, 24.8], [10, 1.2, 20], pushK(f, FARADAY, 0.0015), { fov: 44 }); // Faraday + white cards close-up
const S2c = (f: number) => dolly([4, 2, 27], [8, 0.8, 18], pushK(f, VANISHED, 0.0012), { fov: 48 }); // the pale-brown soup + foam
// S3 action: the stink fog rolls over the Thames toward Parliament; the chamber
// interior (lime curtains, MPs fleeing); Disraeli at the podium pointing at the
// river; the lime dumped into the river (short cutaway)
const S3a = (f: number) => dolly([24, 7, 42], [-12, 14, -8], pushK(f, ACTION, 0.0005), { fov: 54 }); // stink fog over the Thames — FIX ROUND: pulled back + higher + wider so Big Ben (35 m tower + clock face) fits WHOLE in frame; the old camera cut the tower top off and the palace read as an apartment block. Look target raised (y=14) so the quay pipes drop to the bottom edge, small. Slow creep (0.0005) so the tower top never drifts out of frame during the shot.
const S3b = (f: number) => dolly([0, 2.2, -22], [0, 1.5, -32], pushK(f, CURTAINS, 0.0012), { fov: 48 }); // chamber: curtains + fleeing MPs
const S3c = (f: number) => dolly([2.5, 2, -24], [0, 1.6, -32], pushK(f, DISRAELI, 0.0012), { fov: 46 }); // Disraeli at the podium
const S3d = (f: number) => dolly([-10, 2.5, 24], [0, 0.5, 16], pushK(f, LIME200, 0.0015), { fov: 46 }); // lime cloud spreading on the river
// S4 snap: Soho street wide (cholera), Snow at the map table (red dots appearing),
// Snow WALKS forward from house to house, then the pump handle comes OFF on screen
const S4a = (f: number) => dolly([50, 5, -36], [62, 2, -52], pushK(f, 2797, 0.0012), { fov: 52 }); // Soho street wide
const S4b = (f: number) => dolly([66.2, 2.4, -49.8], [64, 0.95, -52], pushK(f, SNOW, 0.0015), { fov: 42 }); // Snow's map table close-up (from the EAST: the pump no longer blocks the table — QA round 1). FIX ROUND: closer + HIGHER (steeper down-angle, ~25 deg) so the map paper reads flat and the red dots are big; the old low camera foreshortened the map to a sliver and the brewery barrels crowded the right edge.
const S4c = (f: number) => { // TRACKING shot: the camera glides +x WITH Snow (same 6 m over 250 f as snowWalkAt), keeping him in frame
  const u = smooth((f - DUG) / 250);
  return dolly([56 + 6 * u, 2, -44], [58 + 6 * u, 1.2, -50], 1, { fov: 46 });
};
const S4d = (f: number) => dolly([60.5, 1.9, -47], [60, 1.1, -50], pushK(f, HANDLE, 0.0018, 0.004, 30), { fov: 44 }); // pump handle close-up (camera EAST of the pump: Snow + parish man at the frame edges, not looming in front — QA round 1). FIX ROUND 2: fov 42 -> 44 so the parish man (now standing clear of the pink woman) fits whole.
// S5 deadpan: MPs at the quay, relieved (Luckily) — then the record scratch: the
// same MPs, the stink wave hits them again (Unluckily)
const S5a = (f: number) => dolly([0, 2, 10.5], [0, 1.4, 6], pushK(f, LUCKILY, 0.0015), { fov: 44 }); // relieved MPs medium
const S5b = (f: number) => dolly([3, 2, 11], [-1, 1.4, 6], pushK(f, UNLUCKILY, 0.0015), { fov: 44 }); // stink hits them again
// S6 explanation: high angle over the Thames + city (the river is the city's blood),
// then the palace windows — MPs covering their noses (the stink was the alarm)
const S6a = (f: number) => dolly([0, 18, 40], [0, 0, 0], pushK(f, EXPLAIN, 0.0012), { fov: 50 }); // high angle: river + city
const S6b = (f: number) => dolly([6, 2.5, 14], [-2, 2, -6], pushK(f, ALARM, 0.0012), { fov: 48 }); // palace windows, MPs at the windows
// S7 consequence (golden): Bazalgette with his plans at the site, the brick tunnel
// cutaway (arch + flow + navvies laying bricks), Crossness pumping station
const S7a = (f: number) => dolly([-56, 3, -44], [-62, 1.5, -55], pushK(f, CONSEQ, 0.0012), { fov: 50 }); // Bazalgette + plans medium
const S7b = (f: number) => dolly([-58, 3.5, -40], [-58, 2, -55], pushK(f, TUNNELS, 0.0012, 0.004, 30), { fov: 42 }); // tunnel cutaway (QA round 3: the closer camera filled the frame with the earth block and cut the arch + hid the men — pulled back so block + arch + navvies all fit). FIX ROUND 2: shifted +2 m east — the old camera caught a sliver of the Crossness chimney at the left frame edge.
const S7c = (f: number) => dolly([-72, 3.5, -50], [-78, 4, -62], pushK(f, BRICKS, 0.0012), { fov: 50 }); // Crossness pumping station
// S8 callback (golden): modern London wide — clean blue river, glass towers, the
// tunnel pit in the foreground; then a modern walker strolls FORWARD along the
// embankment above the tunnel, the camera tracking with them
const S8a = (f: number) => dolly([0, 8, -50], [0, 5, -95], pushK(f, CALLBACK, 0.0006), { fov: 54 }); // modern London wide (golden): pulled back + higher so the pit, the walkers, the clean river AND the tower tops all fit (QA round 2: the closer camera cut the towers and lost the pit + walkers off-frame)
const S8b = (f: number) => { // TRACKING shot: the camera glides east WITH the walkers (same 16 m over 400 f as modernWalkAt)
  const u = smooth((f - (CALLBACK + 270)) / 400);
  return dolly([-6 + 16 * u, 2.2, -68], [-8 + 16 * u, 1.4, -74], 1, { fov: 48 });
};

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 90, cut: true, s: S1b }, // hard cut at 3 s: face close-up -> quay wide (no swoop)
  ],
  2: [
    { f: 172, s: S2a },
    { f: 914, dur: 30, s: S2b },
    { f: 1063, cut: true, s: S2c }, // hard cut: boat close-up -> river soup (no fly-through)
  ],
  3: [
    { f: 1222, s: S3a },
    { f: 1675, cut: true, s: S3b }, // hard cut: river exterior -> chamber interior (location change)
    { f: 2272, dur: 28, s: S3c }, // same set (chamber): glide, not cut
    { f: 2708, cut: true, s: S3d }, // hard cut: podium -> lime on the river (location change)
  ],
  4: [
    { f: 2781, s: S4a },
    { f: 3532, dur: 30, s: S4b },
    { f: 3764, dur: 28, s: S4c }, // tracking: camera walks WITH Snow
    { f: 4079, cut: true, s: S4d }, // hard cut: street -> pump close-up
  ],
  5: [
    { f: 4347, s: S5a },
    { f: 4480, cut: true, s: S5b }, // hard cut: relieved -> stink hits (record scratch)
  ],
  6: [
    { f: 4580, s: S6a },
    { f: 5222, cut: true, s: S6b }, // hard cut: high angle -> palace windows
  ],
  7: [
    { f: 5461, s: S7a },
    { f: 5829, dur: 28, s: S7b },
    { f: 6324, cut: true, s: S7c }, // hard cut: tunnel cutaway -> Crossness (location change)
  ],
  8: [
    { f: 6767, s: S8a },
    { f: 7037, dur: 28, s: S8b }, // tracking: camera walks WITH the modern walker
  ],
};

// impact kicks: the hook punch on "away" (148f), the pump handle coming off
// (HANDLEf), the brick tunnel reveal (TUNNELSf), the final word "later" (LATERf).
// Flip sign every frame, decay over 7 f each.
const KICKS: [number, number][] = [
  [AWAY / FPS, 0.4],
  [HANDLE / FPS, 0.5],
  [TUNNELS / FPS, 0.4],
  [LATER / FPS, 0.4],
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
