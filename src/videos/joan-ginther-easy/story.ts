// Timeline of the Joan Ginther short — "She Won the Lottery Four Times — $20 Million."
// (Video 58, True Toon Tales).
// Vertical 9:16, 720x1280, 30 fps, 2180 frames (72.65 s voice, words.json:
// ~/cartoon-shorts-10/joan-ginther/voice/words.json, 253 words, Casper EN speed 161 + CTA).
// Shots timed to the voice words; camera grammar from the bridge short: continuous
// slow push-ins (creeping holds), smootherstep glides 24-32 f, big reframes are cuts,
// impacts are 7-frame kicks that flip sign every frame, no hand-held float, no
// whip-pans. Every visual reaction lands 0-3 frames before its word.
//
// KUALITAS REFERENSI — VIDEO ES PUTER (Kondo, 2 Des 2026): round smooth shapes,
// characters BIG in frame (medium/close-up dominant, 60-70% frame height), warm soft
// light, harmonious palette, cameras wide -> medium -> close-up -> cutaway -> high
// angle -> golden hour. No sharp boxes, no facets.
//
// WORLD LAYOUT (metres, y=0 ground, Joan walks +x along Main Street):
// - Bishop, Texas: grass ground x -160..160, z -160..160; Main Street asphalt
//   x -60..70, z -3..3; sidewalks z -5..-3 and 3..5.
// - Times Market store: x -8..8, z -14..-8, front wall z=-8 facing +z (south),
//   big "TIMES MARKET" sign above the door, porch z -8..-4, chalkboard at (6.5,-7.2).
// - Houses: north row z=-24 facing south (yaw 0), south row z=+20 facing north
//   (yaw PI); round trees + bushes + rocks scattered, camClear-enforced.
// - Parked cars along the street (north side x=-20,12; south side x=-32,28).
// - The ticket pile (raffle cutaway): x 24..30, z -6..-2, across the street.
// - Stanford cutaway (S2b): campus building x 52..68, z -38..-28, quad lawn
//   z -28..-18, students there; young Joan at (60, 0, -24).
// - Joan: hook at the store porch (0, 0, -5.5) -> walks east along the south
//   sidewalk (z=2.5) -> back to the porch for the deadpan (chalkboard + whispers)
//   -> the ticket pile (S6) -> town square east (S7) -> walks away east (S8).
// - Lightning: 4 strikes over the store in S4 (f 935, 965, 995, 1025).
// - Sky: day blue (S1-S7) -> golden hour (S8).
//
// RIG CHECK (every script action: BISA, or "Stage it as" — skill 3d-video-studio):
// - "walked into a tiny Texas store, bought a ticket" -> Joan marches FORWARD
//   along the sidewalk to the store door (joanAt: forward translate + march
//   pose, never walking in place).
// - "won ten million dollars" -> Joan lifts a GIANT $10M ticket, crowd cheers,
//   gold money burst (fxBurst + world puffs) — BISA.
// - "won 5.4 / 2 / 3 / 10 million" -> 4 ticket close-ups, the pile grows —
//   BISA (ticket props + win bursts at 409/489/571/627f).
// - "two winning tickets from the same little store" -> TIMES MARKET sign +
//   Joan holding two tickets — BISA.
// - "lightning striking the same spot four times" -> 4 lightning bolts + white
//   flashes over the store, Joan calm below — BISA (bolt group + FLASHES).
// - "knew the odds / studying chance" -> Joan at the chalkboard by the store,
//   numbers on it — BISA (chalkboard prop + point pose).
// - "whispers followed her" -> crowd around her whispering, pointing — BISA
//   (crowd point + expr nervous).
// - "bought more than eighty thousand tickets" -> the giant ticket pile vs one
//   small ticket in her hand — BISA (cutaway S6).
// - "never gave a single interview" -> Joan turns away from the reporters'
//   microphones and walks off — BISA (walk away + reporters).
// - "lightning never strikes twice... it struck four times" -> golden-hour
//   callback: Joan walking away down the street — BISA.
//
// TABEL KONTINUITAS (every change happens ON SCREEN in the named setup):
// - Bishop town: whole throughout (S1-S8), same street, store, houses, cars.
// - Joan: at the store porch (S1) -> walking east (S2a, S3) -> young Joan at
//   Stanford (S2b cutaway only) -> at the store porch again (S5, cut hides the
//   move) -> the ticket pile (S6) -> town square (S7) -> walking away (S8).
// - The giant ticket: in Joan's hands (S1) -> on the counter close-ups (S3) ->
//   the pile (S6).
// - The lightning: ONLY in S4 (4 strikes); the bolt group is hidden elsewhere.
// - Sky: day blue (S1-S7) -> golden hour (S8).
export const FPS = 30;
export const TOTAL = 2180;
export const D0 = 0; // ground level (m)
export const STORE_X = 0; // Times Market centre
export const STORE_FRONT_Z = -8; // store front wall
export const PILE_X = 27; // ticket pile centre
export const PILE_Z = -4;
export const CAMPUS_X = 60; // young Joan at Stanford
export const CAMPUS_Z = -24;
export const ENDCARD_START = 2030; // last 5 s: Subscribe + Like + Share (visual only)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- story beats (frames at 30 fps, from words.json) ----------------
export const WON = 79;           // "won" 2.63 s — hook punch word
export const TEN = 86;           // "ten" 2.87 s — ten million dollars
export const FOURTH = 154;       // "fourth" 5.13 s — the fourth time
export const HER = 197;          // "Her" 6.57 s — start of the setting
export const STANFORD = 331;     // "Stanford." 11.03 s — PhD from Stanford
export const IN1993 = 356;       // "In" 11.87 s — 1993, first win
export const WIN1993 = 391;      // "won" 13.03 s — $5.4 million
export const IN2006 = 467;       // "In" 15.57 s — 2006, $2 million
export const SCRATCH_CUT = 493;  // "she" 16.43 s — crash cut to the scratch close-up (S3s)
export const SCRATCH_WORD = 498; // "scratched" 16.60 s — the coin starts moving; the SFX scratch_rustle lands here
export const SCRATCH_END = 551;  // end of the 2006 win burst — match cut back to the tracking shot (S3a)
/** scratch progress 0..1 over f520-540 ("scratched" -> "million"): the silver
 *  cover peels away left-to-right as the coin sweeps the ticket. */
export const scratchU = (f: number): number => clamp01((f - SCRATCH_WORD) / 20);
export const IN2008 = 547;       // "In" 18.23 s — 2008, $3 million
export const IN2010 = 607;       // "in" 20.23 s — 2010, $10 million
export const TWO = 703;          // "Two" 23.43 s — two tickets, same store
export const MARKET = 799;       // "Market" 26.63 s — Times Market
export const EACH = 820;         // "Each" 27.33 s — collected quietly
export const MATH = 926;         // "Mathematicians" 30.87 s — nearly impossible
export const LIGHTNING = 983;   // "lightning" 32.77 s — same spot four times
export const TIMES_SNAP = 1027;  // "times." 34.23 s — four times
export const LUCKILY = 1055;     // "Luckily," 35.17 s — start of the deadpan
export const UNLUCKILY = 1202;   // "Unluckily," 40.07 s — the whispers
export const TRICK = 1354;       // "trick." 45.13 s — not a single trick
export const SO = 1377;          // "So" 45.90 s — start of the explanation
export const THINK = 1418;       // "Think" 47.27 s — think of a raffle
export const ONE = 1448;         // "One" 48.27 s — one ticket is a whisper
export const EIGHTY = 1507;      // "eighty" 50.23 s — eighty thousand tickets
export const BEAT = 1625;        // "beat" 54.17 s — did not beat the odds
export const BOUGHT = 1655;      // "bought" 55.17 s — she bought them
export const END = 1679;         // "In" 55.97 s — start of the consequence
export const NEVER = 1777;       // "never" 59.23 s — never gave an interview
export const DIED = 1823;        // "died" 60.77 s — she died in 2024
export const MYSTERY = 1871;     // "mystery" 62.37 s — the mystery went with her
export const SO2 = 1906;         // "So" 63.53 s — start of the callback
export const REMEMBER = 1979;    // "remember" 65.97 s — remember Joan Ginther
export const TINY = 2026;        // "tiny" 67.53 s — a tiny Texas town
export const STRUCK = 2060;      // "struck" 68.67 s — it struck four times
export const TIMES_END = 2075;   // "times." 69.17 s — the last word

// ---------------- beat boundaries (frames) ----------------
// Hook 0-197 | Setting 197-356 | Action 356-926 | Snap 926-1055 |
// Deadpan 1055-1377 | Explanation 1377-1679 | Consequence 1679-1906 |
// Callback 1906-2180  (re-derived 4 Des 2026 from CTA re-record words.json)

// ---------------- animated world state (0..1, no pop-in anywhere) ----------------
/** lightning strikes over the store in S4: 4 white flashes, one per strike */
export const FLASHES: number[] = [935, 965, 995, 1025];
export const flashAt = (f: number): number => {
  for (const a of FLASHES) {
    const n = f - a;
    if (n >= 0 && n < 8) return 0.55 * (1 - n / 8);
  }
  return 0;
};
/** Joan walks +x along Main Street. She arrives at each shot's position BY
 *  its opening cut (a hard cut hides the repositioning); inside a tracking
 *  shot she moves forward smoothly with the camera following her — never
 *  walks in place. S1: standing at the store porch. S2a: walking east from
 *  the west end. S2b: the Stanford cutaway (cast draws young Joan at the
 *  campus instead). S5: back at the store porch (the cut hides the move). */
const JOAN_KEYS: [number, number][] = [
  [0, 0], [196, 0], [197, -28], [355, -16], [356, -14], [547, -4], [703, 0],
  [820, 4], [926, 8], [1055, 8], [1202, 8], [1377, 10], [1507, 20], [1679, 24],
  [1823, 26], [1906, 28], [TOTAL, 34],
];
/** Joan's z: the store porch (-5.5) for the hook (S1) and the deadpan (S5);
 *  the south sidewalk (2.5) everywhere else. */
export const joanZ = (f: number): number => (f < 197 || (f >= 1055 && f < 1377) ? -5.5 : 2.5);
export const joanAt = (f: number): { x: number; y: number; z: number; moving: boolean } => {
  let x = JOAN_KEYS[0][1];
  let moving = false;
  for (let i = 1; i < JOAN_KEYS.length; i++) {
    const [f0, x0] = JOAN_KEYS[i - 1], [f1, x1] = JOAN_KEYS[i];
    if (f >= f0 && f <= f1) {
      const u = smooth((f - f0) / Math.max(1, f1 - f0));
      x = x0 + (x1 - x0) * u;
      moving = Math.abs(x1 - x0) > 0.5 && u > 0.02 && u < 0.98;
      break;
    }
    x = x1;
  }
  return { x, y: 0.06, z: joanZ(f), moving };
};
/** Joan's pose: "march" while she walks (S2a, S3, S6, S7a, S8); "stand"
 *  at the porch (S1, S5), at the pile (S6b) and for the close-ups. */
export const joanPose = (f: number): "stand" | "march" => {
  if (f < 200) return "stand";
  if (f >= SCRATCH_CUT && f < SCRATCH_END) return "stand"; // S3s: she stops to scratch the ticket (front-facing close-up; her feet are out of frame, so the position glide underneath is invisible)
  if (f >= 1055 && f < 1377) return "stand";
  if (f >= 1507 && f < 1679) return "stand";
  if (f >= 1777 && f < 1823) return "stand";
  return "march";
};
/** gold win bursts: one at each win word (1993 / 2006 / 2008 / 2010).
 *  Each window fades in over 4 f and out over 25 f — never a pop. */
const BURST_WINS: [number, number][] = [[WIN1993, 453], [IN2006, 529], [IN2008, 609], [IN2010, 669]];
export const burstAt = (f: number): { pos: V3; alpha: number } => {
  for (const [a, b] of BURST_WINS) {
    if (f >= a && f < b) {
      const d = joanAt(f);
      const ain = smooth((f - a) / 4), aout = 1 - smooth((f - (b - 25)) / 25);
      return { pos: [d.x, 1.6, d.z], alpha: ain * aout };
    }
  }
  const d = joanAt(f);
  return { pos: [d.x, 1.6, d.z], alpha: 0 };
};
/** the lightning bolt is visible only during S4, from the first strike to
 *  the end of the snap (f 935-1055); it jumps between 4 strike points. */
export const boltAt = (f: number): { visible: boolean; x: number; z: number; strike: number } => {
  if (f < 935 || f >= 1055) return { visible: false, x: 0, z: STORE_FRONT_Z, strike: 0 };
  const strike = Math.min(3, Math.floor((f - 935) / 30));
  return { visible: true, x: [-2, 3, 0, 6][strike], z: STORE_FRONT_Z - 2, strike };
};

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night" | "silver";
export type Crowd = "hook" | "setting" | "action" | "snap" | "deadpan" | "explain" | "consequence" | "callback";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 197, light: "day", crowd: "hook", tau: (t) => t },        // hook: STOP SCROLL — Joan + giant $10M ticket at the store
  { id: 2, a: 197, b: 356, light: "day", crowd: "setting", tau: (t) => t },   // setting: Bishop wide, then the Stanford cutaway
  { id: 3, a: 356, b: 926, light: "day", crowd: "action", tau: (t) => t },    // action: the four wins — tracking, ticket close-ups, the store sign
  { id: 4, a: 926, b: 1055, light: "day", crowd: "snap", tau: (t) => t },     // snap: lightning strikes the store four times
  { id: 5, a: 1055, b: 1377, light: "day", crowd: "deadpan", tau: (t) => t }, // deadpan: chalkboard odds — unluckily, the whispers
  { id: 6, a: 1377, b: 1679, light: "day", crowd: "explain", tau: (t) => t }, // explanation: the giant ticket pile vs one small ticket
  { id: 7, a: 1679, b: 1906, light: "day", crowd: "consequence", tau: (t) => t }, // consequence: $20.4M, never an interview, she walks away
  { id: 8, a: 1906, b: TOTAL, light: "golden", crowd: "callback", tau: (t) => t }, // callback: golden street wide + smiling close-up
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

// ---- framings (vertical 9:16: subjects centred, cameras close, characters 60-70% of frame height in medium/close-up) ----
// S1 hook — STOP SCROLL. S1a: Joan BIG at the store porch holding the giant
// $10M ticket, reporters + townsfolk around her — from frame 0. S1b (hard cut
// at f=60): her shocked-smiling face, BIG (~62% frame height). S1c (hard cut
// at f=150): pulled back — Joan, the store sign, the whole crowd. No
// establishing shot.
const S1a = (f: number) => { const d = joanAt(f); return dolly([d.x + 1.5, 1.8, 0.5], [d.x, 1.2, -5.5], pushK(f, 0, 0.0015), { fov: 44 }); };
const S1b = (f: number) => { const d = joanAt(f); return dolly([d.x + 0.9, 1.9, -1.2], [d.x + 0.45, 1.3, -5.5], pushK(f, 60, 0.0018), { fov: 50 }); }; // finisher 3 Des: look +0.45 & fov 50 — still f60 baru tiket terpotong kanan ~19% (grid hilang); hitungan: sumbu di bid. tiket x≈0.49, setengah lebar tampak ~1.07 m → tepi kanan tiket (1.325 m) masuk frame s.d. akhir shot
const S1c = (f: number) => { const d = joanAt(f); return dolly([d.x + 1, 2.5, 9], [d.x, 1.2, -8], pushK(f, 150, 0.0012), { fov: 55 }); }; // finisher 3 Des: kamera frontal + mundur — dulu pos x+6 menengok kiri: papan 10 m cuma tampak -5..1,5 → "TIMES MAR"; hitungan: jarak ~17 m, setengah lebar tampak ~4,98 m → papan -5..5 muat, teks utuh s.d. akhir shot (tepi papan boleh sentuh tepi di f196)
// S2 setting: Bishop wide — Main Street, houses, trees, cars, the store
// (S2a), then the Stanford cutaway: young Joan on the campus quad with
// students, the big brick building behind (S2b glides in at 297f)
const S2a = (f: number) => dolly([-38, 12, 26], [-10, 2, -6], pushK(f, 197, 0.0012), { fov: 52 }); // y=12: clears the south-row roofs (~9.5-10.9 m) so the sight-line culler keeps those houses
const S2b = (f: number) => dolly([58, 3, -12], [60, 1.5, -30], pushK(f, 297, 0.0015), { fov: 44 });
// S3 action — the four wins, tracking Joan east along the sidewalk. S3a:
// camera TRACKS her as she walks (look +1.2 ahead of her, in the direction
// of the walk — look-ahead, skill section C). S3s (crash cut at SCRATCH_CUT
// 514f): the SCRATCH close-up — she stops, holds the $2M ticket up and
// scratches it with a coin; the silver cover peels away and the prize
// appears at "million" (f540). Push-in for tension (6-10%/s). Match cut
// back to S3a at SCRATCH_END 529f. S3b (hard cut at IN2008 547f): closer —
// Joan holding a ticket up, the store behind her. S3c (hard cut at TWO
// 703f): the TIMES MARKET sign with Joan below it.
const S3a = (f: number) => { const d = joanAt(f); return dolly([d.x + 2.5, 1.8, 8.5], [d.x + 1.2, 1.0, 0], pushK(f, 356, 0.0012), { fov: 44 }); };
const S3s = (f: number) => { const d = joanAt(f); return dolly([d.x + 0.5, 1.6, 6.0], [d.x + 0.3, 1.25, 2.9], pushK(f, SCRATCH_CUT, 0.0025), { fov: 38 }); };
const S3b = (f: number) => { const d = joanAt(f); return dolly([d.x + 2.5, 1.8, 7], [d.x, 1.2, 1], pushK(f, 547, 0.0015), { fov: 44 }); };
const S3c = (f: number) => { const d = joanAt(f); return dolly([d.x + 2, 2.0, 7], [d.x, 1.3, -4], pushK(f, 703, 0.0012), { fov: 50 }); }; // look tracks Joan; the TIMES MARKET sign sits behind her in the background
// S4 snap — lightning over the store. S4a: Joan + the store + the sky, the
// bolt striking above the roof. S4b (hard cut at LIGHTNING 983f): close-up
// on Joan, calm under the storm, the crowd gasping behind her.
const S4a = (f: number) => { const d = joanAt(f); return dolly([d.x + 8, 6, 16], [0, 4, -8], pushK(f, 926, 0.0015), { fov: 55 }); }; // wide: Joan lower frame + the bolt over the store, both inside the frustum
const S4b = (f: number) => { const d = joanAt(f); return dolly([d.x + 1.5, 1.7, 6.5], [d.x, 1.2, 2.5], pushK(f, 983, 0.0018), { fov: 40 }); };
// S5 deadpan: S5a — the chalkboard: Joan at the store porch, pointing at the
// odds written on the board. S5b (hard cut at UNLUCKILY 1202f): the whispering
// crowd closes in around her, pointing.
const S5a = (f: number) => { const d = joanAt(f); return dolly([d.x, 1.8, 0.5], [7.2, 1.3, -6.3], pushK(f, 1055, 0.0012), { fov: 44 }); }; // two-shot: Joan (8,-5.5) + chalkboard (6.5,-7.2), look on their midpoint
const S5b = (f: number) => { const d = joanAt(f); return dolly([d.x - 2, 2.0, 0.5], [d.x, 1.2, -5.5], pushK(f, 1202, 0.0015), { fov: 44 }); };
// S6 explanation: S6a (hard cut at SO 1377f) — THE CUTAWAY: the giant ticket
// pile across the street, Joan walking toward it. S6b (hard cut at EIGHTY
// 1507f): Joan beside the pile, holding ONE small ticket up.
const S6a = (f: number) => dolly([27, 2.5, 4], [27, 0.8, -4], pushK(f, 1377, 0.0012), { fov: 50 }); // THE CUTAWAY: the giant ticket pile alone, slow push-in
const S6b = (f: number) => { const d = joanAt(f); return dolly([16, 2.5, 10], [23, 1.0, -2], pushK(f, 1507, 0.0015), { fov: 44 }); }; // Joan beside the pile, holding ONE small ticket up
// S7 consequence — the town square: Joan with the cheering crowd (S7a), then
// her turning away from the reporters' microphones and walking off (S7b,
// hard cut at DIED 1823f).
const S7a = (f: number) => { const d = joanAt(f); return dolly([d.x + 6, 2.5, 10], [d.x, 1.2, 2], pushK(f, 1679, 0.0012), { fov: 50 }); };
const S7b = (f: number) => { const d = joanAt(f); return dolly([d.x + 1, 0.9, 7], [d.x, 1.6, 2.5], pushK(f, 1823, 0.0015), { fov: 40 }); }; // LOW ANGLE (Sun Kink point 4): camera at knee height looking up at Joan as she walks away from the microphones
// S8 callback — golden-hour street wide echoing the hook (S8a), then Joan's
// smiling close-up at REMEMBER 1979f (S8b glides in).
const S8a = (f: number) => dolly([18, 12, 24], [30, 1.5, 0], pushK(f, 1906, 0.001), { fov: 52 }); // y=12: clears the south-row roofs so the sight-line culler keeps those houses
const S8b = (f: number) => { const d = joanAt(f); return dolly([d.x + 1.5, 1.9, 6], [d.x, 1.3, 2.5], pushK(f, 1979, 0.0018, 0.004, 30), { fov: 40 }); };

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 60, cut: true, s: S1b }, // hard cut at 2 s: the ticket -> her shocked-smiling face
    { f: 150, cut: true, s: S1c }, // hard cut at 5 s: the store sign + the whole crowd
  ],
  2: [
    { f: 197, s: S2a },
    { f: 297, dur: 30, s: S2b },
  ],
  3: [
    { f: 356, s: S3a },
    { f: SCRATCH_CUT, cut: true, s: S3s }, // crash cut: the scratch close-up (AKSI TERLIHAT — skill section A)
    { f: SCRATCH_END, cut: true, s: S3a }, // match cut back: she walks on
    { f: 547, cut: true, s: S3b },
    { f: 703, cut: true, s: S3c },
  ],
  4: [
    { f: 926, s: S4a },
    { f: 983, cut: true, s: S4b },
  ],
  5: [
    { f: 1055, s: S5a },
    { f: 1202, cut: true, s: S5b },
  ],
  6: [
    { f: 1377, s: S6a },
    { f: 1507, cut: true, s: S6b },
  ],
  7: [
    { f: 1679, s: S7a },
    { f: 1823, cut: true, s: S7b },
  ],
  8: [
    { f: 1906, s: S8a },
    { f: 1979, dur: 28, s: S8b },
  ],
};

// impact kicks: the four lightning strikes (935, 965, 995, 1025f).
// Flip sign every frame, decay over 7 f.
const KICKS: [number, number][] = [
  [935 / FPS, 0.25], [965 / FPS, 0.25], [995 / FPS, 0.25], [1025 / FPS, 0.25],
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
