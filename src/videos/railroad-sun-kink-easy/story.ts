// Timeline of the Railroad Sun Kink short — "He Built a Railroad With No Gaps.
// Then Summer Came." (Video 59, True Toon Tales).
// Vertical 9:16, 720x1280, 30 fps, 2076 frames (69.19 s voice, words.json:
// ~/cartoon-shorts-10/railroad-sun-kink/voice/words.json, 257 words, Casper EN speed 150).
// Shots timed to the voice words; camera grammar from the bridge short: continuous
// slow push-ins (creeping holds), smootherstep glides 24-32 f, big reframes are cuts,
// impacts are 7-frame kicks that flip sign every frame, no hand-held float, no
// whip-pans. Every visual reaction lands 0-3 frames before its word.
//
// ANIMASI & KAMERA (skill "Animasi, Gerakan, Bentuk Karakter & Gaya Kamera" 3 Des 2026):
// - tracking shots (S3a/S3b/S6c) follow the train with a 5-frame trailing lag
//   (damping-like, natural) + look-ahead 4 m in the direction of travel;
// - push-in 6-10%/s on the gap+coin close-up (S4a rate 0.0022 = 6.6%/s);
// - boom/crane RISE on the wide reveals (S1c/S2a/S7b: camera climbs as the shot runs);
// - crash zoom (~200 ms, 6 f) at BUCKLED in S6b: fast dolly-in + fov 44->38;
// - camera shake HANYA SEKALI, at the explosion (1860) — the GROAN kick was removed;
// - rails are the leading lines to the train in every wide; holds always creep.
//
// SCRIPT.md (parent, pakai apa adanya): 8 shot — S1 hook rel melengkung di jembatan
// ngarai, S2 dua jalur rel 1880, S3 kereta mulus vs clickety-clack, S4 close-up celah
// rel + koin, S5 cutaway muai baja, S6 rel melengkung + kereta jatuh + LEDAKAN,
// S7 callback membangun lagi dengan celah, S8 end card (overlay 5 detik terakhir,
// bukan shot sendiri — seperti Diana Nyad).
// "Red Canyon" dan tokoh insinyur muda = DRAMATISASI fenomena nyata (SCRIPT.md) —
// JANGAN tambahkan nama tokoh fiktif sebagai fakta sejarah. Karakter TETAP stickman.
//
// WORLD LAYOUT (metres, track along +x, y=0 desert ground):
// - New gapless line: z=0, x -90..90, rail top y=0.35 (ballast bed y 0..0.35).
// - Old gapped line: z=7, x -90..90, same height (rival's Clickety-Clack Line).
// - The canyon: a chasm running along z, west rim x=-8, east rim x=+28, floor y=-22.
//   The steel truss bridge spans x -10..30 at deck y=0.35 (truss below to y=-8,
//   above to y=+6). The buckle happens mid-bridge, x 5..25.
// - Camp / station (west): x -70..-40, z -18..18 — tents, water tower, station house,
//   workers, crowd. East side (x 40..90): desert, rocks, bushes, distant mesas.
// - The train: steam loco (front) + tender + 3 cars, ~28 m long, moves +x.
//   It glides smoothly on the new line (S3), clacks with a bounce on the old line
//   (S3b), and derails on the buckled bridge (S6): loco tips, cars fall into the
//   canyon, explosion at the canyon floor.
// - The diagram yard (S5 cutaway): a single 39-ft rail on trestles at x -55..-40,
//   z=-25, with red expansion arrows — clean cutaway, no crowd.
// Camera safety (Video 17 lesson): no tall prop within 5 m of any camera path —
// enforced at build time in world.ts (camClear) and verified by check-clearance.py.
//
// KUALITAS REFERENSI — VIDEO ES PUTER + STANDAR VISUAL VIDEO REFERENSI REL KERETA
// (Kondo, 3 Des 2026): round smooth shapes, characters BIG in frame (medium/close-up
// dominant, 60-70% frame height), warm soft light, harmonious palette, cameras
// wide -> medium -> close-up -> cutaway -> high angle -> golden hour. TEXTURE PER
// BENDA: kerikil ballast satu per satu, kayu bantalan berserat, batu ngarai berstrata,
// baja truss + rivet — bukan warna polos. EFEK sebagai bahasa visual: panas = udara
// bergetar + gradien warna, asap, deformasi rel NYATA (bukan garis lurus), ledakan
// lengkap (flash + bola api + asap hitam + puing). KAMERA dramatis: low angle,
// tracking menyusuri objek, close-up ekstrem, wide bencana. Perspektif kuat +
// kedalaman berlapis.
//
// RIG CHECK (every script action: BISA, or "Stage it as" — skill 3d-video-studio):
// - "built the smoothest railroad" -> Eli + crew laying rails, hammering spikes —
//   BISA (stand + prop ["hammer", n] + workers march along the line).
// - "weld the rails into one long ribbon" -> Eli with welding torch, sparks (fxBurst)
//   — BISA (stand + armTo torch prop + fx).
// - "trains glided across the canyon" -> train translates FORWARD along the track,
//   wheels turning (world prop rotation) — BISA (trainAt: forward translate, never
//   in place).
// - "rival's trains clacked over every gap" -> rival train bounces a little at each
//   joint (y bob synced to sleeper spacing) — BISA (trainAt bounce).
// - "newspapers called the old line the Clickety-Clack Line" -> worker holds up a
//   newspaper (prop "paper") — BISA (stand + prop paper, close-up).
// - "gap that fit a coin in spring barely fit a sheet of paper" -> extreme close-up
//   of the gap: coin drops IN (S4a), then coin sits ON TOP, won't go in (S4b) —
//   BISA (3D coin prop, two states, cut between them).
// - "steel grows ... a third of an inch" -> cutaway: one 39-ft rail on trestles
//   grows longer (scale X) + red arrows pulse — BISA (world prop animasi).
// - "track buckled sideways — like a snake" -> bridge rails are Strands rebuilt
//   per frame along an S-curve path (buckle 0->1) — BISA (world prop deformasi nyata).
// - "train came on ... no track left" -> loco tips (roll) and falls into the canyon
//   (translate down, gravity), cars follow staggered — BISA (world prop rotasi + jatuh).
// - "burst into flame" -> white flash (6 f) + fireball + black smoke + debris —
//   BISA (FLASHES + world fx).
// - "rebuilt it the old way — with gaps" -> Eli measures a fresh gap with the coin,
//   coin drops in, smiles — BISA (lean + coin prop + expr grin).
//
// TABEL KONTINUITAS (every change happens ON SCREEN in the named setup):
// - the new line: gapless + smooth (S2-S3) -> buckled like a snake on the bridge
//   (S1 hook flash-forward, S6) -> rebuilt WITH gaps (S7).
// - the old line: gapped the whole time (S2-S7); its gaps close in the heat (S4)
//   and swallow the growth (S5).
// - the coin: in Eli's hand (S4a: drops INTO the gap) -> on top of the closed gap,
//   won't fit (S4b) -> in Eli's hand again measuring the NEW gap (S7).
// - the train: parked at the station (S2) -> glides across the canyon (S3a) ->
//   rival train clacks on the old line (S3b) -> parked east (new) / west (rival)
//   (S4-S5) -> comes on from the west and derails (S6) -> gone (S7, only smoke
//   in the distance).
// - Eli: at the camp (S2) -> waving the smooth train through (S3) -> at the gap
//   with the coin (S4) -> at the diagram rail (S5) -> on the bridge pointing at
//   the buckle, shocked (S6) -> measuring the new gap, soot-faced, smiling (S7).
// - the driver: in the loco cab (S3, S6) -> jumps clear, stands at the canyon rim
//   (S6 end) -> in the S7 crowd.
// - sky: golden hour (S1 hook) -> day blue, harsh sun (S2-S6) -> golden hour (S7).
export const FPS = 30;
export const TOTAL = 2076; // 69.2 s voice (69.192 s); end card overlays the last 5 s
export const D0 = 0; // desert ground (m)
export const NEW_Z = 0; // new gapless line
export const OLD_Z = 7; // old gapped line (rival)
export const RAIL_TOP = 0.35; // rail head height
export const CANYON_WEST = -8; // canyon west rim (x)
export const CANYON_EAST = 28; // canyon east rim (x)
export const CANYON_FLOOR = -22; // canyon floor (y)
export const BRIDGE_X0 = -10; // bridge deck span
export const BRIDGE_X1 = 30;
export const ENDCARD_START = 1926; // last 5 s: Subscribe + Like + Share (visual only)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- story beats (frames at 30 fps, from words.json) ----------------
export const BUILT = 0;          // "built" 0.00 s — hook punch word
export const GAPS = 83;          // "gaps," 2.76 s — "No gaps."
export const CLICKETY = 118;     // "clickety" 3.92 s — "No clickety-clack."
export const GO = 276;           // "go." 9.20 s — end of the hook paragraph
export const IN1880 = 302;       // "In" 10.08 s — start of the setting
export const CANYON = 367;       // "Canyon." 12.24 s
export const OLD = 398;          // "old" 13.28 s
export const RAIL39 = 465;       // "39" 15.46 s — every rail thirty-nine feet long
export const GAP = 509;          // "gap" 16.96 s
export const CLICKETY2 = 562;    // "clickety" 18.74 s — wheels went clickety-clack
export const LONG = 616;         // "long." 20.54 s — end of the setting
export const BUT = 640;          // "But" 21.32 s — start of the action
export const ENGINEER = 656;     // "engineer" 21.86 s
export const IDEA = 694;         // "idea." 23.14 s
export const CLOSE = 719;        // "Close" 23.96 s — close every gap
export const WELD = 752;         // "weld" 25.08 s
export const RIBBON = 803;       // "ribbon" 26.76 s
export const GLIDED = 843;       // "glided" 28.10 s — his trains glided across the canyon
export const RIVAL = 907;        // "rivals" 30.16 s — the rival's trains clacked
export const NEWS = 971;         // "newspapers" 32.36 s
export const RODE = 1063;        // "rode" 35.44 s — end of the action
export const THEN2 = 1094;       // "Then" 36.48 s — start of the snap
export const SUMMER2 = 1106;     // "summer." 36.88 s
export const MAY = 1130;         // "May," 37.68 s
export const BOILED = 1161;      // "boiled" 38.70 s
export const COIN = 1214;        // "coin" 40.46 s — the coin test
export const PAPER = 1257;       // "paper." 41.90 s — barely fit a sheet of paper
export const ROOM = 1315;        // "room" 43.82 s — the old line's rails had room to grow
export const NOT = 1343;         // "not." 45.18 s — "His did not."
export const STEEL = 1378;       // "Steel" 45.92 s — start of the explanation
export const THIRD = 1430;       // "third" 47.66 s — a third of an inch
export const INCH = 1446;        // "inch" 48.20 s
export const MILE = 1513;        // "mile," 50.42 s
export const FEET3 = 1546;        // "three" 51.54 s — more than three feet (named FEET3, not THREEFT: THREEFT still collided — webpack's concatenation renamed it to story_THREE, the same identifier as the three.js namespace import in cast.ts, so THREE.CanvasTexture became (1546).CanvasTexture and the whole shared bundle crashed at load with "story_THREE.CanvasTexture is not a constructor"; FEET3 contains no "THREE", so it cannot collide)
export const GO2 = 1580;         // "go." 52.66 s — end of the explanation
export const HOTTEST = 1601;     // "hottest" 53.36 s — start of the consequence
export const GROAN = 1659;       // "groan." 55.30 s — his rails started to groan
export const TOUCHED = 1682;     // "touched" 56.06 s — rail touched rail
export const HALFWAY = 1721;     // "halfway" 57.36 s
export const BUCKLED = 1756;     // "buckled" 58.54 s — the track buckled sideways
export const SNAKE = 1799;       // "snake." 59.98 s — like a snake
export const TRAIN = 1821;       // "train" 60.70 s — the train came on
export const NOTRACK = 1854;     // "track" 61.78 s — no track left to hold it
export const HOLDIT = 1877;      // "it." 62.58 s — end of the consequence
export const REBUILT = 1895;     // "rebuilt" 63.18 s — start of the callback
export const GAPS2 = 1938;       // "gaps," 64.60 s — with gaps
export const BECAUSE = 1959;     // "because" 65.30 s
export const FLAW = 1996;        // "flaw." 66.54 s
export const BREATHING = 2044;   // "breathing." 68.14 s — the last word

// ---------------- beat boundaries (frames) ----------------
// Hook 0-285 | Setting 285-640 | Action 640-1095 | Snap 1095-1380 |
// Explanation 1380-1600 | Consequence 1600-1890 | Callback 1890-2076 |
// End card overlay 1926-2076 (S8 in SCRIPT.md)

// ---------------- animated world state (0..1, no pop-in anywhere) ----------------
/** white flash at the explosion (f 1860, 6 frames, decaying) — the only flash */
export const FLASHES: number[] = [1860];
export const flashAt = (f: number): number => {
  if (f >= 1860 && f < 1866) return 1 - (f - 1860) / 6;
  return 0;
};
/** the buckle (0 = straight rails, 1 = full S-curve snake). Hook S1 shows the
 *  finished buckle as a flash-forward; S2-S5 straight; it grows S6 GROAN->BUCKLED;
 *  S7 rebuilt straight (with gaps). */
export const buckleAt = (f: number): number => {
  if (f < 285) return 1;
  if (f < GROAN) return 0;
  if (f < BUCKLED) return smooth((f - GROAN) / (BUCKLED - GROAN));
  if (f < 1890) return 1;
  return 0;
};
/** sideways offset (m) of the buckled rail centreline at position x on the bridge.
 *  S-curve: out to +z, back through zero, out to -z — like a snake. Max ~2.6 m. */
export const buckleZ = (f: number, x: number): number => {
  const b = buckleAt(f);
  if (b <= 0) return 0;
  const u = clamp01((x - 5) / 20); // buckle zone x 5..25
  return b * 2.6 * Math.sin(u * Math.PI * 2) * Math.sin(u * Math.PI);
};
/** the train: loco front x over the video. S1: frozen tilted on the buckle (the
 *  hook flash-forward). S2: parked at the station. S3a: the smooth new-line train
 *  glides west -> east across the canyon. S3b: the rival train on the old line.
 *  S4-S5: parked east (new) / west (rival). S6: the new-line train comes on from
 *  the west and derails on the buckle. S7: gone (only smoke remains). */
export type TrainCar = { x: number; y: number; roll: number; visible: boolean };
const lerpKeys = (keys: [number, number][], f: number): number => {
  let x = keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [f0, x0] = keys[i - 1], [f1, x1] = keys[i];
    if (f >= f0 && f <= f1) return x0 + (x1 - x0) * smooth((f - f0) / Math.max(1, f1 - f0));
    x = x1;
  }
  return x;
};
// loco-front x keys per shot (hard cuts hide the repositioning, like Diana's hook->setting reset)
const NEW_X: [number, number][] = [
  [0, 8], [284, 8], [285, -75], [639, -75], [640, -70], [906, 45], [907, 60], [1094, 60],
  [1095, 60], [1599, 60], [1600, -70], [1798, 8], [1890, 14], [2076, 14],
];
const OLD_X: [number, number][] = [
  [0, -40], [906, -40], [907, -60], [1094, -5], [1095, -40], [1890, -40], [1891, -45], [2076, 35],
];
/** the rival train bounces a little at every joint while it clacks (S3b only) */
const clackBob = (f: number): number => (f >= 907 && f < 1095 ? Math.abs(Math.sin((f - 907) * 0.55)) * 0.09 : 0);
/** per-car state: loco + tender + 3 cars, each 7 m long with 1 m gaps.
 *  In S6 the cars derail staggered after the loco (each 10 f later): they tip
 *  (roll -> ~1.1 rad) and fall into the canyon (y 0.35 -> -20). */
export const trainAt = (f: number): { loco: TrainCar; cars: TrainCar[]; oldX: number; oldBob: number } => {
  const nx = lerpKeys(NEW_X, f);
  const hook = f < 285;
  const derail = f >= SNAKE; // from "like a snake" the train is coming off the rails
  const mk = (dx: number, delay: number): TrainCar => {
    const start = SNAKE + delay;
    if (!derail || f < start) {
      // on the rails: loco frozen tilted in the hook, otherwise level
      return { x: nx - dx, y: RAIL_TOP, roll: hook && dx < 7 ? 0.35 : 0, visible: f < 1890 };
    }
    const u = smooth((f - start) / 55);
    return {
      x: nx - dx + u * 5, // slides forward as it tips off the bridge
      y: RAIL_TOP + (CANYON_FLOOR + 2 - RAIL_TOP) * u * u, // falls with gravity (accelerating)
      roll: (hook ? 0.35 : 0) + u * 1.15,
      visible: f < 1890,
    };
  };
  return {
    loco: mk(0, 0),
    cars: [mk(8, 10), mk(16, 20), mk(24, 30), mk(32, 40)],
    oldX: lerpKeys(OLD_X, f),
    oldBob: clackBob(f),
  };
};
/** the coin test (S4): S4a the coin drops INTO the open spring gap; S4b the coin
 *  sits ON TOP of the closed gap and won't go in. S7: the coin drops into the
 *  NEW gap Eli just cut. Returns coin centre + whether it is inside the gap. */
export const coinAt = (f: number): { x: number; y: number; z: number; inside: boolean; visible: boolean } => {
  const GX = -30, GZ = OLD_Z; // the test gap on the old line
  if (f >= 1095 && f < COIN) { const df = f - 1095; return { x: GX, y: 1.6 - 6.71e-5 * df * df, z: GZ - 0.72, inside: false, visible: true }; } // coin falling toward the gap — accelerating (gravity), ends at y 0.65 like before
  if (f >= COIN && f < 1380) return { x: GX, y: RAIL_TOP + 0.02, z: GZ - 0.72, inside: f < 1214, visible: true }; // in the gap (spring) / on top (summer)
  if (f >= 1890 && f < GAPS2) { const df = f - 1890; return { x: GX, y: 1.6 - 4.12e-4 * df * df, z: GZ - 0.72, inside: false, visible: true }; } // measuring the new gap — accelerating fall, ends at y 0.65
  if (f >= GAPS2) return { x: GX, y: RAIL_TOP + 0.02, z: GZ - 0.72, inside: true, visible: true };
  return { x: GX, y: 0, z: GZ, inside: false, visible: false };
};
/** the old-line gap at the test joint: open in spring (0.025 m), closed in the
 *  summer heat (0.002 m), open again in the rebuilt S7 (0.025 m). */
export const gapAt = (f: number): number => {
  if (f < 1214) return 0.025;
  if (f < 1890) return 0.002;
  return 0.025;
};
/** the S5 cutaway rail: a single 39-ft rail on trestles grows longer as it heats
 *  (scale X 1 -> 1.03, exaggerated so the growth is visible) + red arrows pulse. */
export const expandAt = (f: number): number => {
  if (f < 1380) return 0;
  if (f < 1560) return smooth((f - 1380) / 180);
  return 1;
};
/** the explosion: fireball at the canyon floor under the bridge (x 14, y -20).
 *  Ignites at f 1860 (the flash), blooms to full size by 1880, burns down through
 *  S7 as smoke. Returns fireball scale (0 = none) and smoke amount. */
export const explodeAt = (f: number): { fire: number; smoke: number } => {
  if (f < 1860) return { fire: 0, smoke: 0 };
  if (f < 1880) return { fire: smooth((f - 1860) / 20), smoke: smooth((f - 1860) / 20) * 0.4 };
  if (f < 1980) return { fire: 1 - smooth((f - 1880) / 100) * 0.55, smoke: 0.4 + smooth((f - 1880) / 100) * 0.6 };
  return { fire: 0.45 - smooth((f - 1980) / 96) * 0.45, smoke: 1 - smooth((f - 1980) / 96) * 0.7 };
};

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night" | "silver";
export type Crowd = "hook" | "setting" | "action" | "snap" | "explain" | "consequence" | "callback";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 285, light: "golden", crowd: "hook", tau: (t) => t },        // hook: STOP SCROLL — buckled rail + train on the bridge, golden hour
  { id: 2, a: 285, b: 640, light: "day", crowd: "setting", tau: (t) => t },     // setting: two lines, 1880, the camp
  { id: 3, a: 640, b: 1095, light: "day", crowd: "action", tau: (t) => t },     // action: smooth train vs clickety-clack rival
  { id: 4, a: 1095, b: 1380, light: "day", crowd: "snap", tau: (t) => t },      // snap: the coin test — gap closed by the heat
  { id: 5, a: 1380, b: 1600, light: "day", crowd: "explain", tau: (t) => t },   // explanation: cutaway — one rail grows
  { id: 6, a: 1600, b: 1890, light: "day", crowd: "consequence", tau: (t) => t }, // consequence: buckle, derail, fall, EXPLOSION
  { id: 7, a: 1890, b: TOTAL, light: "golden", crowd: "callback", tau: (t) => t }, // callback: rebuilt with gaps, golden hour
];
/** crossfades (frames) at place/time changes; longer (18 f) at the callback echo */
export const XFADE: Record<number, number> = { 2: 8, 3: 8, 4: 8, 5: 8, 6: 8, 7: 18 };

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
// S1 hook — STOP SCROLL. S1a: low tracking along the hot rail from the west
// end — the buckled rail snakes away, the tilted loco ahead, truss thin in the
// background (ref f-09). The first S1a sat 2 m from the truss plane, so the
// near posts filled the frame (QA 3 Des 2026); this one looks ALONG the deck.
const S1a = (f: number) => dolly([-6, 0.9, 4.5], [16, 1.2, 0], pushK(f, 0, 0.0015), { fov: 44 });
// S1b (cut f=90): Eli's shocked face BIG, camera on the deck looking along the
// track — background is deck + buckle + canyon, not the truss plane (the first
// S1b looked straight through the truss, posts looming over Eli — QA 3 Des 2026).
const S1b = (f: number) => dolly([8, 2.6, 3.2], [10, 2.1, 0], pushK(f, 90, 0.0018), { fov: 40 });
const S1c = (f: number) => dolly([-42, 12 + (f - 180) * 0.02, 42], [10, 0, 0], pushK(f, 180, 0.001), { fov: 52 }); // boom/crane RISE: camera climbs 2.1 m across the golden reveal
// S2 setting: the two lines + camp wide (S2a), then medium on Eli + workers
// laying the smooth rail (S2b glides in at 470f)
const S2a = (f: number) => dolly([-72, 8 + (f - 285) * 0.015, 32], [-40, 1, 3], pushK(f, 285, 0.0012), { fov: 52 }); // boom/crane RISE: +2.8 m across the setting wide
const S2b = (f: number) => dolly([-38, 2.6, 11], [-30, 1, 3], pushK(f, 470, 0.0015), { fov: 44 });
// S3 action — tracking. S3a: the camera TRACKS the smooth train as it glides
// across the canyon. S3b (cut at RIVAL 907f): the rival train clacking on the
// old line, bouncing at each joint. S3c (cut at NEWS 971f): the newspaper
// close-up — a worker holds up "THE CLICKETY-CLACK LINE!", headline READABLE.
// Tracking = 5-frame trailing lag on the camera position (damping-like) +
// look-ahead 4 m in the direction of travel (skill: tracking + look-ahead).
const S3a = (f: number) => { const lag = trainAt(f - 5), ah = trainAt(f + 8); return dolly([lag.loco.x - 8, 3.2, 11], [ah.loco.x + 4, 2, 0], pushK(f, 640, 0.0012), { fov: 44 }); };
const S3b = (f: number) => { const lag = trainAt(f - 5), ah = trainAt(f + 8); return dolly([lag.oldX - 8, 3.2, 17], [ah.oldX + 4, 2, 7], pushK(f, 907, 0.0012), { fov: 44 }); };
const S3c = (f: number) => dolly([-48, 2.4, 1.5], [-48, 1.7, -4], pushK(f, 971, 0.0015), { fov: 40 });
// S4 snap — the coin test. S4a: EXTREME close-up of the gap, the coin dropping
// in (spring). S4b (cut at COIN 1214f): the coin sits on top of the closed gap,
// won't go in; Eli leaning over it. S4c (cut at ROOM 1315f): wide hot desert,
// heat shimmer over the rails.
const S4a = (f: number) => dolly([-28, 1.3, 9.8], [-30, 0.5, 7], pushK(f, 1095, 0.0022), { fov: 40 }); // push-in 6.6%/s (skill: 6-10%/s for tension/hook)
const S4b = (f: number) => dolly([-26, 2.4, 11.5], [-30, 0.8, 7], pushK(f, 1214, 0.0015), { fov: 44 });
const S4c = (f: number) => dolly([-46, 6, 22], [-18, 1, 3], pushK(f, 1315, 0.001), { fov: 50 });
// S5 explanation — THE CUTAWAY: a single 39-ft rail on trestles growing longer,
// red arrows pulsing (S5a); then wide on the old line's gaps swallowing the
// growth (S5b, cut at MILE 1513f).
const S5a = (f: number) => dolly([-47, 3.2, -17], [-47, 0.8, -25], pushK(f, 1380, 0.0015), { fov: 44 });
const S5b = (f: number) => dolly([-22, 5, 19], [-8, 1, 7], pushK(f, 1513, 0.001), { fov: 50 });
// S6 consequence — the buckle + derail + explosion. S6a: wide canyon, the train
// coming on. S6b (cut at HALFWAY 1721f): close-up of the rail groaning into the
// S-curve. S6c (cut at SNAKE 1799f): tracking the train onto the buckle. S6d
// (cut at 1860f, the explosion): high angle down at the fall + fireball.
const S6a = (f: number) => dolly([-46, 10, 36], [0, 2, 0], pushK(f, 1600, 0.001), { fov: 52 });
// crash zoom at BUCKLED (6 f ~ 200 ms): fast dolly-in + fov 44 -> 38, then held
const crashU = (f: number) => clamp01((f - BUCKLED) / 6);
const S6b = (f: number) => dolly([17, 4.2, 9], [10, 1.5, 0], pushK(f, 1721, 0.0018) * Math.exp(-0.03 * Math.min(Math.max(0, f - BUCKLED), 6)), { fov: 44 - 6 * crashU(f) });
const S6c = (f: number) => { const lag = trainAt(f - 5), ah = trainAt(f + 8); return dolly([lag.loco.x - 9, 4.5, 13], [ah.loco.x + 4, 2, 0], pushK(f, 1799, 0.0012), { fov: 46 }); }; // tracking + look-ahead, like S3a
const S6d = (f: number) => dolly([26, 26, 32], [12, -12, 0], pushK(f, 1860, 0.001), { fov: 50 });
// S7 callback — golden hour. S7a: medium on Eli measuring the new gap, soot on
// his face, the coin dropping in. S7b (glide at 1980f): wide golden canyon, the
// rival train passing on the old line, thin smoke in the distance.
const S7a = (f: number) => dolly([-26, 2.4, 11.5], [-30, 1, 7], pushK(f, 1890, 0.0015), { fov: 44 });
const S7b = (f: number) => dolly([-52, 8 + (f - 1980) * 0.02, 32], [0, 2, 3], pushK(f, 1980, 0.001), { fov: 52 }); // boom/crane RISE: +1.9 m across the closing wide

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 90, cut: true, s: S1b }, // hard cut at 3 s: the buckle -> Eli's shocked face
    { f: 180, cut: true, s: S1c }, // hard cut at 6 s: the golden canyon wide
  ],
  2: [
    { f: 285, s: S2a },
    { f: 470, dur: 30, s: S2b },
  ],
  3: [
    { f: 640, s: S3a },
    { f: 907, cut: true, s: S3b },
    { f: 971, cut: true, s: S3c },
  ],
  4: [
    { f: 1095, s: S4a },
    { f: 1214, cut: true, s: S4b },
    { f: 1315, cut: true, s: S4c },
  ],
  5: [
    { f: 1380, s: S5a },
    { f: 1513, cut: true, s: S5b },
  ],
  6: [
    { f: 1600, s: S6a },
    { f: 1721, cut: true, s: S6b },
    { f: 1799, cut: true, s: S6c },
    { f: 1860, cut: true, s: S6d },
  ],
  7: [
    { f: 1890, s: S7a },
    { f: 1980, dur: 28, s: S7b },
  ],
};

// impact kick: the explosion (big, 1860f). Flip sign every frame, decay over 7 f.
// ONE camera shake only, at the explosion — the GROAN kick (0.15 at 1659f) was
// REMOVED 3 Des 2026: skill "Animasi & Kamera" — shake HANYA sekali saat
// ledakan, lalu reda; the groan's drama is the buckle itself + the crash zoom.
const KICKS: [number, number][] = [
  [1860 / FPS, 0.5],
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
