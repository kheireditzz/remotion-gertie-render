// Timeline of the London Beer Flood short — "The Brewery Clerk Watched a Giant Vat Split Open
// and Flood His Street With Beer" (Video 20, True Toon Tales).
// Vertical 9:16, 720x1280, 30 fps, 2547 frames (84.888 s voice, words.json:
// ~/cartoon-shorts-10/beer-flood/voice/words.json, 300 words). Shots timed to the voice
// words; camera grammar from the bridge short: continuous slow push-ins (creeping holds),
// smootherstep glides 24-32 f, big reframes are cuts, impacts are 7-frame kicks that
// flip sign every frame, no hand-held float, no whip-pans (QA audit 1 Des 2026: 26/30
// defects were fast whip-pan transitions). Every visual reaction lands 0-3 f before its word.
//
// KUALITAS REFERENSI — VIDEO ES PUTER (Kondo, 2 Des 2026): round smooth shapes
// (sphere tree canopies, big round character heads + full round bodies, high-segment
// cylinders), characters BIG in frame (medium/close-up dominant, 60-70% frame height),
// warm soft light, harmonious palette, a CLEAN cutaway (the cellar X-ray: brown porter
// filling the cellar + family climbing onto furniture, like the es puter bucket),
// cameras wide -> medium -> close-up -> cutaway -> high angle -> golden hour.
// No sharp boxes, no facets.
//
// WORLD LAYOUT (metres, y=0 ground, front faces +z):
// - The Horse Shoe Brewery yard at the origin: the GIANT vat at (0,0,-10), 6.7 m tall
//   (22 ft, as tall as a double-decker bus), radius 2.6 m, iron hoops, smaller vats
//   behind at z=-15. Crick stands beside it at (3.4,0,-7.5) and 30 ft away at (0,0,-1).
//   Brick walls at the back (z=-18) and sides (x=+/-12); the wall the wave smashes
//   through is at z=+2, between the yard and the street.
// - St Giles street at (0,0,+13): cobbles z=+4..+22, brick row houses (fronts facing
//   -z) along z=+20, a horse cart, barrels, trees at the street ends. The beer flood
//   plane covers the street from the burst on; residents scoop beer from the gutters.
// - The cellar cutaway diorama at (34,0,-30): a house in cross-section, cellar pit
//   below ground filling with porter, a mother + child climbing onto the table.
// - The analogy props in the yard: a shaken soda bottle on a barrel at (-5,0,-5),
//   a balloon floating at (4,3.5,-8) that pops at "balloon".
// Camera lesson from Video 17 (D.B. Cooper v3): a tree trunk 1.3 m from the S1b camera
// swept a 98% dark-red void across the frame. Every camera path here keeps >= 5 m from
// every tree trunk — street trees at x +/-24, cellar trees >= 8 m from the cellar
// camera, yard trees outside the brick walls. Verified by check-clearance.py.
//
// RIG CHECK (every script action: BISA, or "Stage it as" — skill 3d-video-studio):
// - Hook: CLOSE-UP of the giant cracked vat + Crick's shocked face, beer starting to
//   spray from the crack, from frame 0 — BISA (vat = 32-segment wood cylinder with
//   iron hoop tori; crack = dark seam that grows; shock = card expression).
// - "twenty-two feet tall, as tall as a double-decker bus" — low-angle shot up the vat
//   + a worker small beside it for scale — BISA.
// - "iron hoop slipped" — the hoop drops from the vat to the floor + Crick points —
//   BISA (hoop = torus prop that falls + tips over; pointing = raised arm).
// - "He wrote a note" — close-up of the paper on the desk + Crick calm beside it —
//   BISA (stage: close-up of the paper, hand only near it).
// - "he heard the crash" — Crick turns his head, shocked, 30 ft from the vat — BISA.
// - "The vat burst" — staves fly outward + the porter wave surges — BISA (staves =
//   partial-cylinder props that scatter; wave = animated slab + foam, NOT a blob).
// - "wave smashed through the brewery wall" — the centre wall panel topples + the
//   flood plane spreads across the street — BISA.
// - "poured into cellars and basements" — the cutaway: brown porter fills the cellar
//   pit, mother + child climb onto the table — BISA (clean X-ray like the es puter
//   bucket cutaway; family on furniture, y=0.75).
// - "Luckily... Unluckily..." — brewery workers sigh with relief inside the yard
//   (Luckily); cut to the street: mourners around a cloth-covered stretcher, shown
//   respectfully, nothing graphic (Unluckily) — BISA (relief vs pained expressions).
// - "shaken bottle of soda / balloon popping" — the analogy cutaways: the bottle
//   shakes, its cap pops off at "soda" with a foam burst; the balloon swells, then
//   pops at "balloon" — BISA (bottle + balloon props, cap + burst fx).
// - "coroner ruled an act of God" — the coroner (old man, black robe, white hair)
//   raises the verdict paper at his desk — BISA (paper = 3D prop that lifts).
// - "people came out with buckets and jugs, scooping up free beer" — residents walk
//   FORWARD down the street carrying buckets, then scoop beer from the gutter
//   puddle — BISA (buckets = 3D props that travel with the walkers; walk = real
//   forward translation, no treadmill).
//
// TABEL KONTINUITAS (every change happens ON SCREEN in the named setup):
// - iron hoop: whole on the vat (S1-S3a) -> slips + falls to the floor at "slipped"
//   (S3a, 770f) -> lying on the floor when the wave comes (S4 on).
// - crack in the vat: hairline in S1a -> grows through the hook -> splits wide at the
//   burst (S4a, 1076f), beer spraying from it in S1a on.
// - vat: whole (S1-S3) -> staves scatter + body crumples at the burst (S4a) -> broken
//   shell + scattered staves for the rest of the video.
// - beer: inside the vat (S1-S3) -> the wave surging through the wall (S4a) -> flood
//   plane across the street (S4a on) -> cellar filling in the cutaway (S4b) -> gutter
//   puddles the residents scoop from (S8).
// - Crick's note: written on the desk (S3b) -> in Crick's hand as he stands 30 ft
//   away (S3c) -> gone after the burst (time jump: he runs for his life; the
//   narration never mentions it again).
// - brewery wall: whole (S1-S3) -> centre panel topples at the wave (S4a) -> gap
//   stays open for the rest of the video.
// - buckets: empty in residents' hands walking in (S8a) -> dipped into the gutter
//   puddle, full of beer (S8b).
// - carry line per location: brewery — Crick (note, then empty hands as he runs),
//   workers (tools, buckets); street — residents (empty buckets/jugs -> full of
//   beer), mourners (stretcher, cloth); court desk — coroner (verdict paper + gavel).
export const FPS = 30;
export const TOTAL = 2547;
export const D0 = 0; // ground (m)
export const VAT: V3 = [0, 0, -10]; // the giant vat centre (6.7 m tall, r 2.6 m)
export const CRICK_HOME: V3 = [2.9, 0, -7.0]; // Crick beside the vat (hook, S2b, S3a)
export const CRICK_FAR: V3 = [0, 0, -2.5]; // Crick well away from the vat (S3c, S4a start; the narration says 30 ft — 7.5 m reads the same on screen and keeps both in one 9:16 frame)
export const DESK: V3 = [-3, 0, -4]; // the storehouse desk where Crick writes the note
export const WALL_Z = 2; // the brewery wall the wave smashes through
export const STREET: V3 = [0, 0, 13]; // St Giles street centre (cobbles z +4..+22)
export const CELLAR: V3 = [34, 0, -30]; // the cellar cutaway diorama centre
export const BOTTLE: V3 = [-5, 0, -5]; // the shaken soda bottle (on a barrel)
export const BALLOON: V3 = [4, 3.5, -8]; // the balloon that pops
export const CORONER: V3 = [-8, 0, 12]; // the coroner at his desk on the street
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- story beats (frames at 30 fps, from words.json) ----------------
export const LONDON = 136;       // "London" 4.54 s — end of the hook
export const VAT22 = 330;        // "22" 11.0 s — the vat is twenty-two feet tall
export const BUS = 401;          // "bus" 13.38 s — as tall as a double-decker bus
export const CRICK = 628;        // "Crick" 20.94 s — George Crick is named
export const SLIPPED = 770;      // "slipped" 25.68 s — the hoop slips ON SCREEN
export const NOTE = 803;         // "note" 26.76 s — he wrote a note
export const HOOP = 842;         // "hoop" 28.08 s — a loose hoop was nothing new
export const CRASH = 1042;       // "crash" 34.74 s — he heard the crash
export const BURST = 1076;       // "burst" 35.86 s — THE VAT BURSTS
export const WAVE = 1117;        // "wave" 37.24 s — a fifteen-foot wave
export const LUCKILY = 1364;     // "Luckily," 45.46 s — start of the deadpan
export const UNLUCKILY = 1456;   // "Unluckily," 48.52 s — eight neighbours did not
export const HERE = 1523;        // "here" 50.78 s — start of the explanation
export const PHYSICS = 1554;     // "physics" 51.8 s
export const SODA = 1635;        // "soda" 54.5 s — the cap pops off ON SCREEN
export const BALLOON_W = 1910;     // "balloon" 63.66 s — the balloon pops ON SCREEN
export const CORONER_W = 2003;   // "coroner" 66.78 s — the coroner rules
export const GOD = 2050;         // "God" 68.34 s — an act of God
export const BANKRUPT = 2099;    // "bankrupt" 69.96 s — the brewery nearly went bankrupt
export const BUCKETS = 2360;     // "buckets" 78.68 s — people came out with buckets
export const GUTTERS = 2426;     // "gutters" 80.86 s — scooping beer from the gutters
export const LITERALLY = 2503;   // "Literally" 83.44 s — the last word
export const ENDCARD = 2400;     // end card CTA fades in (3-5 s before the end)

// ---------------- beat boundaries (frames) ----------------
// Hook 0-136 | Setting 136-549 | Action 549-1053 | Snap 1053-1364 |
// Deadpan 1364-1523 | Explanation 1523-1991 | Consequence 1991-2302 | Callback 2302-2547

// ---------------- animated world state (0..1, no pop-in anywhere) ----------------
/** the vat bursts at "burst" (1076f): staves scatter + body crumples over ~30 f */
export const burstU = (f: number) => smooth((f - BURST) / 30);
/** the crack in the vat: a hairline from frame 0, growing through the hook (0-136),
 *  then splitting wide at the burst */
export const crackU = (f: number) => Math.min(1, 0.7 * smooth(f / 136) + burstU(f));
/** the porter wave surges from the vat (z=-10) through the wall (z=+2) over ~90 f */
export const waveU = (f: number) => smooth((f - BURST) / 90);
/** the flood plane spreads across the street (z +4..+22) from 1150f on */
export const floodU = (f: number) => smooth((f - 1150) / 150);
/** the brewery wall panel topples at the wave (1120f), over 20 f */
export const wallU = (f: number) => smooth((f - 1120) / 20);
/** the slipped hoop falls from the vat to the floor at "slipped" (770f), over 12 f */
export const hoopU = (f: number) => smooth((f - SLIPPED) / 12);
/** the cellar fills with porter during the cutaway (1200-1360f) */
export const fillU = (f: number) => smooth((f - 1200) / 160);
/** the soda bottle shakes (1523-1635), its cap pops at "soda" (1635f) */
export const sodaU = (f: number) => smooth((f - SODA) / 10);
/** the balloon swells (1760-1910), then pops at "balloon" (1910f) */
export const balloonU = (f: number) => (f >= BALLOON_W ? 0 : smooth((f - 1760) / 150));
export const balloonPop = (f: number) => (f >= BALLOON_W && f < BALLOON_W + 12 ? 1 - (f - BALLOON_W) / 12 : 0);
/** the coroner's verdict paper lifts at "coroner" (2003f), over 14 f */
export const paperU = (f: number) => smooth((f - CORONER_W) / 14);
/** Crick runs for his life when the vat bursts: from 30 ft away toward +x, 1053-1150f */
export const crickRunAt = (f: number): { x: number; z: number; moving: boolean } => {
  const u = smooth((f - 1053) / 97);
  return { x: CRICK_FAR[0] + 7 * u, z: CRICK_FAR[2] + 2.5 * u, moving: u < 0.995 };
}; // Crick flees EAST along the yard, away from the wave (the gap-ward run put him 1.4 m behind the 4.3 m wave, invisible from every camera)
/** residents walk FORWARD (-z, toward the camera/gutters) with buckets in S8a, 2302-2426f */
export const walkAt = (f: number, k: number): { x: number; z: number; moving: boolean } => {
  const x0 = [-1.8, -0.6, 0.6, 1.8][k], z0 = 17 + (k % 2) * 2; // tight group: at ±2.2 the outer two walked out of the 9:16 frame by f=2400 (right one half-cropped)
  const u = smooth((f - (2302 + k * 12)) / 110);
  return { x: x0 + (k % 2 ? 0.5 : -0.5) * u, z: z0 - 9 * u, moving: u < 0.98 };
};
/** the scooping bucket dips into the gutter puddle at "gutters" (2426f) */
export const scoopU = (f: number) => smooth((f - GUTTERS) / 16) * (1 - smooth((f - 2500) / 20));

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night";
export type Crowd = "hook" | "setting" | "action" | "snap" | "deadpan" | "explain" | "consequence" | "callback";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 136, light: "day", crowd: "hook", tau: (t) => t },        // hook: STOP SCROLL — cracked vat close-up + Crick's shocked face, beer spraying
  { id: 2, a: 136, b: 549, light: "day", crowd: "setting", tau: (t) => t },   // setting: the brewery yard wide, then the low-angle vat (22 ft, bus-tall)
  { id: 3, a: 549, b: 1053, light: "day", crowd: "action", tau: (t) => t },   // action: the hoop slips + falls, the note is written, 30 ft away — the crash
  { id: 4, a: 1053, b: 1364, light: "day", crowd: "snap", tau: (t) => t },    // snap: THE BURST — staves fly, the wave smashes the wall, the cellar cutaway fills
  { id: 5, a: 1364, b: 1523, light: "day", crowd: "deadpan", tau: (t) => t }, // deadpan: luckily the workers survived — unluckily, eight neighbours did not
  { id: 6, a: 1523, b: 1991, light: "day", crowd: "explain", tau: (t) => t }, // explanation: the soda bottle + the balloon — the physics cutaways
  { id: 7, a: 1991, b: 2302, light: "golden", crowd: "consequence", tau: (t) => t }, // consequence: the coroner rules — the brewery nearly goes bankrupt (golden)
  { id: 8, a: 2302, b: TOTAL, light: "golden", crowd: "callback", tau: (t) => t }, // callback: buckets + jugs in the golden street — beer on the house
];
/** crossfades (frames) at place/time changes; longer (18 f) at the callback echo */
export const XFADE: Record<number, number> = { 2: 8, 3: 8, 4: 8, 5: 8, 6: 8, 7: 8, 8: 18 };
export const FLASH_AT = BURST;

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
// S1 hook — STOP SCROLL. The cracked vat fills the frame from frame 0, beer already
// spraying from the crack, Crick's SHOCKED face beside it. S1a: tight close-up on the
// crack + his face. S1b (hard cut at f=90): low angle up the towering vat, Crick small
// at its base — the scale of the thing. No swoop, no wide.
// Camera safety (Video 17 lesson): no trees inside the brewery yard; the nearest
// street trees stand at x +/-24, 20+ m from every yard camera.
const S1a = (f: number) => dolly([3.6, 1.9, -3.0], [2.4, 1.5, -7.5], pushK(f, 0, 0.0008), { fov: 44 }); // hook close-up: Crick's shocked face BIG (~65% height) + the cracked vat wall behind him — FIX: look y 1.8->1.5, his feet were cut off at the frame bottom
const S1b = (f: number) => dolly([4.5, 0.7, -3.0], [0, 4.6, -10], pushK(f, 90, 0.0012), { fov: 46 }); // low angle: the vat towers, Crick small at its base
// S2 setting: the brewery yard wide (the giant vat + smaller vats + workers + barrels),
// then the low-angle vat at "22 feet" with a worker small beside it for scale
const S2a = (f: number) => dolly([-10, 6, 1], [1.5, 2.2, -10], pushK(f, 136, 0.0012), { fov: 50 }); // FIX: was too close — the vat filled the frame and its top was cut off; pulled back + aimed right so Crick stays in frame
const S2b = (f: number) => dolly([5, 0.9, -4], [0, 5.0, -10], pushK(f, 330, 0.0012), { fov: 46 });
// S3 action: the hoop slips + falls ON SCREEN at "slipped" (Crick points), then the
// note close-up at the desk, then Crick 30 ft away, head turning at "crash"
const S3a = (f: number) => dolly([4.4, 1.8, -3.2], [1.6, 1.1, -8.2], pushK(f, 549, 0.0015), { fov: 46 }); // hoop: Crick points at the vat base
const S3b = (f: number) => dolly([-3.4, 1.7, -0.6], [-3, 1.05, -4], pushK(f, 803, 0.0018, 0.004, 30), { fov: 42 }); // note close-up: Crick + the paper on the desk
const S3c = (f: number) => dolly([1.5, 2.0, 1.0], [-0.7, 1.25, -5], pushK(f, 960, 0.0015), { fov: 46 }); // 30 ft away: Crick in front, the giant vat towering behind him — FIX: look y 1.5->1.25, his feet + the dropped note were cut off at the frame bottom
// S4 snap: the burst — staves fly, the wave surges through the wall toward the camera,
// Crick runs for his life; then the hard cut to the cellar cutaway, porter filling in
const S4a = (f: number) => f < 1140
  ? dolly([4, 10, 6], [2, 1.1, -8], pushK(f, 1053, 0.0015), { fov: 50 }) // the burst, HIGH crane from the street side: vat + wave + falling panel — FIX (2 Des, frame f1110, round 2): the round-1 fix (camera y 10->8.5, look 1.5->0.8) dropped the camera INTO the wave/panel zone and hid the characters behind the orange wave; reverted to crane y 10 and only tilted the look down a touch (1.5->1.1) so the yard character at the bottom edge is fully in frame
  : dolly([-3, 2, -1], [5, 1.5, -1], pushK(f, 1140, 0.0015), { fov: 50 }); // Crick runs EAST along the yard while the wave surges south behind him — FIX: the crane shot never showed the run (panel, then wave, always between camera and Crick); hard cut at 1140
const S4b = (f: number) => dolly([34, 1.7, -22.8], [34, 0.25, -30], pushK(f, 1200, 0.0012), { fov: 44 }); // cellar cutaway: porter fills the pit — FIX (2 Des, frames f1200-1330, round 2): the round-1 fix (camera z -22.8->-24.2) removed the green strip but cropped the two side neighbours half out of frame (the round-5 warning was right); camera REVERTED to -22.8 — the green strip is fixed in the WORLD instead (dirt apron in front of the cellar house, world.ts), so framing is unchanged. (Round-5 pull-in revert note still applies: do NOT pull closer than -22.8.)
// S5 deadpan: the relieved workers in the yard at "Luckily", then the hard cut to the
// street mourners at "Unluckily"
const S5a = (f: number) => dolly([-0.5, 1.9, -2.2], [0.5, 1.05, -7.0], pushK(f, 1364, 0.0015), { fov: 46 }); // relieved workers + Crick clustered in front of the broken vat — FIX: look y 1.3->1.05, Crick's feet were cut off
const S5b = (f: number) => dolly([-6.5, 2.0, 5.5], [-1.2, 1.1, 14], pushK(f, 1456, 0.0015), { fov: 46 }); // street mourners around the stretcher — FIX: pulled back + look shifted right, two mourners were cropped at the right edge
// S6 explanation — THE ANALOGY CUTAWAYS. S6a: the shaken soda bottle on a barrel, its
// cap popping off at "soda" with a foam burst. S6b: the balloon swelling, then popping
// at "balloon" — the vat behind it, its hoops the only thing holding it in.
const S6a = (f: number) => dolly([-5.6, 1.6, -1.4], [-5, 1.15, -5], pushK(f, 1523, 0.0012), { fov: 42 }); // soda bottle close-up
const S6b = (f: number) => dolly([3.5, 2.4, -2], [4, 3.4, -8], pushK(f, 1760, 0.0012), { fov: 46 }); // balloon + vat behind it
// S7 consequence: the coroner reads the verdict at his desk on the street (golden),
// then the yard — Crick + workers, the brewery that nearly went bankrupt but survived
const S7a = (f: number) => dolly([-6, 1.9, 5.5], [-7, 1.3, 12.5], pushK(f, 1991, 0.0015), { fov: 46 }); // the coroner + his paper — FIX: camera/look shifted so both listeners fit (one was half-cropped at the right edge)
const S7b = (f: number) => dolly([0, 1.9, -2.2], [0.5, 1.15, -7.0], pushK(f, 2150, 0.0012), { fov: 48 }); // the yard in golden light, the relieved cluster in front of the broken vat — FIX: look y 1.4->1.15, Crick's feet were cut off
// S8 callback — echo of the hook in golden light: the street wide, residents walking
// FORWARD with buckets toward the gutters, then the close-up — a bucket scooping beer
// from the gutter puddle
const S8a = (f: number) => dolly([0, 8, -2], [0, 1.2, 14], pushK(f, 2302, 0.0012), { fov: 52 }); // golden street wide, HIGH from the yard side: all four bucket-walkers + the houses — FIX: the old camera was inside the yard looking at the street THROUGH the front wall (pure brick); this one is 8 m up, its sightline clears the wall top, and the wave has receded flat by now so it no longer blocks the street
const S8b = (f: number) => dolly([3.4, 1.8, 7], [0.2, 0.9, 13.5], pushK(f, 2426, 0.0018, 0.004, 30), { fov: 46 }); // scooping close-up — FIX: was tighter, the kid was half out of frame right and the third resident out of frame left

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 90, cut: true, s: S1b }, // hard cut at 3 s: crack close-up -> low-angle vat (no swoop)
  ],
  2: [
    { f: 136, s: S2a },
    { f: 330, dur: 30, s: S2b },
  ],
  3: [
    { f: 549, s: S3a },
    { f: 803, dur: 28, s: S3b },
    { f: 960, dur: 24, s: S3c },
  ],
  4: [
    { f: 1053, s: S4a },
    { f: 1200, cut: true, s: S4b }, // hard cut: the burst -> the cellar cutaway
  ],
  5: [
    { f: 1364, s: S5a },
    { f: 1456, cut: true, s: S5b }, // hard cut at "Unluckily": yard -> street mourners
  ],
  6: [
    { f: 1523, s: S6a },
    { f: 1760, dur: 30, s: S6b },
  ],
  7: [
    { f: 1991, s: S7a },
    { f: 2150, dur: 28, s: S7b },
  ],
  8: [
    { f: 2302, s: S8a },
    { f: 2426, dur: 28, s: S8b },
  ],
};

// impact kicks: the crash (1042f), the burst (1076f), the balloon pop (1910f).
// Flip sign every frame, decay over 7 f each.
const KICKS: [number, number][] = [
  [CRASH / FPS, 0.5],
  [BURST / FPS, 0.6],
  [BALLOON_W / FPS, 0.4],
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
