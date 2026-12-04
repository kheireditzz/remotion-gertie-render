// Timeline of the Prisoner Bank short — "The Prisoner Who Tunneled Into a
// Bank" (Video 73, Global, True Toon Tales; Ricks Clips #149,
// "The Prisoner Who Tunneled Into a Bank" — VERSI KITA, mengikuti aslinya
// SEDEKAT MUNGKIN per perintah Kondo 4 Des 2026 "harus mirip sekali").
// Vertical 9:16, 720x1280, 30 fps, 1947 frames (64.9 s voice Miles speed 125,
// words.json: ~/cartoon-shorts-10/prisoner-bank/voice/words.json,
// 241 words, last word "day." ends 64.52 s; pace 3.72 kata/dtk, DALAM gate).
// Naskah BARU (241 kata) — struktur 3 beat SAMA dengan aslinya: gali + masalah
// 0-20 dtk, rutinitas + penggeledahan 20-45 dtk, reveal + CTA 45-65 dtk.
// Shots timed to the voice words; camera grammar = REFERENSI Ricks Clips:
// mostly STATIS per shot + slow push-in halus + HARD CUT (tanpa dissolve).
// Gerakan kamera pro (Seedance) dipakai HEMAT, hanya untuk beat yang butuh,
// dengan angka dari skill: CAM03 push-in, CAM30 high angle, CAM07 crane up,
// CAM38 push to close-up, CAM33 POV walk. SATU signature move per video:
// the tunnel CROSS-SECTION cutaway (S2/S5). JANGAN whip pan / crash zoom /
// orbit gratisan. Every visual reaction lands 0-3 frames before its word.
// NO camera shake anywhere (skill TANPA GLITCH/TANPA GETAR).
//
// WORLD LAYOUT (metres, y=0 ground, main street along +x) — see build.ts:
// - Main street: x -60..+60, z -4..+4 (asphalt + sidewalks).
// - Prison block (north, z -14..-6): long cell block x -30..+10, barred
//   windows, watchtower (x -26), perimeter wall behind (z -16), front gate
//   at x 0 (z -4).
// - Bank (south, z +6..+14): columned facade x +22..+38, "BANK" sign;
//   vault interior set inside (x 26..34, z +7..+12).
// - Cell interior set: x -6..0, z -13..-8 (bunk beds, mattress, floor hatch
//   at (-3, -10.5), barred window on the north wall).
// - Corridor: z -8..-6, x -30..+10 (guards storm + head count).
// - Tunnel CUTAWAY diorama (a soil cross-section slab, like a museum
//   exhibit): x 44..58, z -22 (face at z -21.5), y 0..6 — street surface on
//   top (mini cell house left, mini bank right), soil strata, tunnel tube
//   horizontal at y 2.0 from x 45 (cell hatch) to x 57 (vault hatch).
// - Action points: prisoner digs in the cell (-3, -11); vault (30, +9);
//   front gate (0, -2); head count in the corridor (x -12..0, z -7).
// Camera safety: no tall prop within 5 m of any camera path — enforced in
// world.ts (camClear) and verified by check-clearance.py.
//
// SCRIPT.md: 12 shot — S1 hook: prisoner digging the cell floor (low angle);
// S2 cross-section cutaway: tunnel under the street into the vault; S3 vault
// interior: prisoner among cash stacks; S4 prisoner with cash (vault) -> guards
// search a cell; S5 crawl back through the tunnel (tube staging); S6 two-shot:
// "Congrats. You're the first man who ever broke back in."; S7 mattress tuck
// -> night dig; S8 guards storm the block -> tear it apart bunk by bunk;
// S9 mattress flip ("Clean.") -> guard moves on; S10 reveal: guard slips the
// prisoner a shovel -> head count skip -> digging for them; S11 lunch boxes
// out the front gate -> two stacks GUARD / HIS; S12 CU prisoner + end card.
// "The Prisoner" = LEGENDA (the story goes) — BUKAN fakta sejarah
// terverifikasi (lihat REFERENCE-STUDY.md: kasus nyata terdekat Morris
// Johnson 1974, Banco Central Fortaleza 2005, Willie Sutton 1945).
// Karakter TETAP stickman 2D (kepala bulat putih besar), dunia penjara + bank
// bertekstur, karakter flat vs latar painterly (split referensi).
//
// RIG CHECK (every script action: BISA, or "Stage it as"):
// - "He dug a tunnel under his prison cell" -> prisoner kneels, shovel scoops
//   (dig cycle 24 f), dirt puffs fly, floor hatch open — BISA.
// - "It came up right inside the vault" -> CROSS-SECTION diorama: prisoner
//   card horizontal inside the tunnel tube — BISA (tube = 3D cylinder, body
//   = flat card drawn side-view horizontal).
// - "He grabs all the cash he can carry" -> prisoner among cash stacks,
//   stuffing bundles into a sack (sack grows) — BISA.
// - "crawls all the way back" -> flat 2D CANNOT crawl: stage as horizontal
//   body in the tube, hips + legs kicking out the back end, sack dragged
//   behind — BISA (tube staging, like the prone card in Slow Eddie).
// - "his cellmate just stares at him" -> two-shot, cellmate front, wide
//   staring eyes — BISA.
// - "He tucks the money under his mattress" -> mattress Fx tilts up, cash
//   bundle Fx slides under — BISA.
// - "the guards storm the block" -> MANY guards march in (mode "march") — BISA.
// - "They flip the mattress — and there's nothing under it" -> mattress Fx
//   flips over, empty underneath — BISA.
// - "they slipped a prisoner a shovel" -> close-up: guard's hand passes a
//   shovel to the prisoner's hand — BISA (two hand Fx + shovel Fx).
// - "skipped his bunk at every head count" -> guard walks past the bunk
//   looking away, clipboard in hand — BISA.
// - "his cash rides out the front gate in their lunch boxes" -> guards carry
//   lunch boxes (Fx in hands), one open showing cash — BISA.
// - "Half for them. And half for him" -> two money stacks labelled GUARD /
//   HIS on the bunk — BISA.
// - CTA voice over end card — BISA (end card overlay from ENDCARD_START).
//
// TABEL KONTINUITAS (every change happens ON SCREEN in the named setup):
// - Prisoner: digging in the cell (S1) -> in the tunnel (S2/S5) -> in the
//   vault with cash (S3/S4a) -> back in the cell with the sack (S6) -> tucking
//   cash (S7a) -> digging at night (S7b) -> digging for the guards (S10c) ->
//   smiling CU (S12). Same outfit everywhere (black-white striped uniform).
// - Cellmate: in the cell, staring (S5b/S6) -> watching the search (S8b).
// - Guards: searching a cell (S4b) -> storming the block (S8a) -> tearing
//   bunks apart (S8b) -> flipping the mattress (S9a) -> "Clean." (S9b) ->
//   slipping the shovel (S10a) -> skipping the bunk at head count (S10b) ->
//   carrying lunch boxes out the gate (S11a).
// - The shovel: in the prisoner's hands (S1/S7b/S10c) -> passed by a guard (S10a).
// - The cash: stacks in the vault (S3) -> in the sack (S4a/S5/S6) -> under
//   the mattress (S7a) -> GONE at the search (S9a) -> in the lunch boxes
//   (S11a) -> two stacks GUARD / HIS (S11b).
// - Sky: day (S1-S6, S8-S10, S11b, S12) -> night (S7b) -> golden morning
//   (S11a). The sun does not jump mid-shot; light changes only on cuts.
export const FPS = 30;
export const TOTAL = 1947; // 64.9 s voice (64.872 s); end card overlays from f 1831
export const D0 = 0; // ground (m)
export const ENDCARD_START = 1831; // "Subscribe," 61.04 s: Subscribe + Like + Share (visual only)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- story beats (frames at 30 fps, from words.json) ----------------
export const FREEDOM_END = 105;   // "freedom." 3.5 s — hook punch word (first line)
export const STREET_END = 209;    // "street." 6.96 s — cross-section sentence ends
export const THAT_END = 253;      // "that?" 8.44 s — "But why would he do that?"
export const CELL2_END = 434;     // "cell." 14.46 s — "...leads straight back to his cell."
export const PRISON_END = 492;    // "prison," 16.4 s — "He can't spend a single dollar in prison,"
export const BILL_END = 599;      // "bill." 19.96 s — "...they'll find every bill."
export const CARRY_END = 665;     // "carry" 22.18 s — "grabs all the cash he can carry"
export const BACK_END = 700;      // "back," 23.32 s — "crawls all the way back."
export const HIM_END = 757;       // "him." 25.36 s — "...cellmate just stares at him."
export const IN_END = 850;        // "in." 28.34 s — "broke back in." (punch line)
export const MATTRESS_END = 898;  // "mattress," 29.94 s — "tucks the money under his mattress,"
export const MORE_END = 981;      // "more." 32.7 s — "he goes back for more."
export const SEARCH_END = 1083;   // "search." 36.1 s — "surprise search."
export const HIS_END = 1188;      // "his." 39.6 s — "until they reach his."
export const IT_END = 1276;       // "it." 42.54 s — "nothing under it."
export const ON_END = 1359;       // "on." 45.3 s — "he moves on."
export const OUT_END = 1426;      // "out." 47.54 s — "figured something out."
export const SHOVEL_END = 1470;   // "shovel" 49.0 s — "slipped a prisoner a shovel"
export const COUNT_END = 1526;    // "count," 50.88 s — "at every head count"
export const THEM_END = 1585;     // "them." 52.84 s — "he would do all the digging for them."
export const LUNCH_END = 1684;    // "lunchboxes." 56.14 s — "in their lunch boxes."
export const HALF_END = 1706;     // "Half" 56.86 s — "Half for them."
export const OUT2_END = 1814;     // "out," 60.46 s — "the day he gets out."
export const SUBSCRIBE = 1831;    // "Subscribe," 61.04 s — CTA voice starts
export const DAY = 1936;          // "day." 64.52 s — last word ends

// ---------------- beat boundaries (frames) ----------------
// Beat 1 dig + problem 0-599 | Beat 2 routine + search 599-1359 |
// Beat 3 reveal + CTA 1359-1947 | End card overlay 1831-1947
// (SCRIPT.md: gali + masalah 0-20 dtk, rutinitas + penggeledahan 20-45 dtk,
//  reveal + CTA 45-65 dtk)

// ---------------- animated world state (0..1, no pop-in anywhere) ----------------
/** no white flash in this video (no explosion, no lightning) */
export const FLASHES: number[] = [];
export const flashAt = (_f: number): number => 0;
/** the dig cycle 0 (shovel in the dirt) .. 1 (shovel lifted, dirt flying):
 *  one scoop every 24 f while the prisoner digs (S1 0-105, S7b 914-981,
 *  S10c 1526-1580). Sharp lift, slow lower — like a real person digging. */
export const digAt = (f: number): number => {
  const digging = (f >= 0 && f < 105) || (f >= 914 && f < 981) || (f >= 1526 && f < 1580);
  if (!digging) return 0;
  const start = f < 105 ? 0 : f < 981 ? 914 : 1526;
  const ph = ((f - start) % 24) / 24;
  return ph < 0.35 ? ph / 0.35 : 1 - (ph - 0.35) / 0.65;
};
/** dirt puff after each scoop: 0..1, rises and fades in the 6 f after the lift */
export const dirtAt = (f: number): number => {
  const digging = (f >= 0 && f < 105) || (f >= 914 && f < 981) || (f >= 1526 && f < 1580);
  if (!digging) return 0;
  const start = f < 105 ? 0 : f < 981 ? 914 : 1526;
  const ph = ((f - start) % 24);
  if (ph < 8 || ph > 14) return 0;
  return smooth((ph - 8) / 3) * (1 - smooth((ph - 11) / 3));
};
/** the crawl through the tunnel 0 (at the vault hatch) .. 1 (at the cell hatch):
 *  S5 (599-757) — the prisoner crawls BACK from the vault to the cell.
 *  In S2 (105-209) he is mid-tunnel, still (posed at 0.45). */
export const crawlAt = (f: number): number => {
  if (f >= 105 && f < 209) return 0.45;
  if (f < 599) return 0;
  if (f < 757) return smooth((f - 599) / 158);
  return 1;
};
/** crawl leg-kick phase: 0..1, two kicks per second while crawling (S5) */
export const crawlKick = (f: number): number => {
  if (f < 599 || f >= 757) return 0;
  return 0.5 + 0.5 * Math.sin(((f - 599) / 15) * Math.PI * 2);
};
/** the cash sack fills 0 (empty) .. 1 (full) in the vault (S3 209-434) */
export const sackAt = (f: number): number => {
  if (f < 209) return 0;
  if (f < 434) return smooth((f - 209) / 225);
  return 1;
};
/** the mattress lift 0 (flat) .. 1 (tilted up, cash sliding under): S7a (850-914) */
export const mattressAt = (f: number): number => {
  if (f < 850 || f >= 914) return 0;
  return smooth((f - 850) / 32) * (1 - smooth((f - 882) / 32));
};
/** the mattress FLIP 0 (on the bunk) .. 1 (flipped over, empty underneath):
 *  S9a (1181-1271) — flips fast at 1210-1230, stays flipped. */
export const flipAt = (f: number): number => {
  if (f < 1210) return 0;
  if (f < 1230) return smooth((f - 1210) / 20);
  return 1;
};
/** the guards storm down the corridor: x 6 -> 1.25 across S8a (981-1070).
 *  WALK CYCLE (Kondo 4 Des ~18:19): LINEAR, 4.75 m in 89 f (2.97 s) = 1.60 m/s
 *  = stride 0.80 m/cycle (toon.ts side view S=370 units x SU 0.00216) x 2 cycles/s.
 *  No smooth() easing — easing makes the speed vary while the legs cycle at a
 *  constant 2 Hz = sliding feet. Hard cut hides the start/stop. */
export const guardsX = (f: number): number => {
  if (f < 981) return 6;
  if (f < 1070) return 6 - 4.75 * ((f - 981) / 89);
  return 1.25;
};
/** the shovel handoff 0 (in the guard's hand) .. 1 (in the prisoner's hand):
 *  S10a (1352-1442) — the pass lands on "shovel" (1470 is the word; the
 *  handoff completes 0-3 f before it, so the pass runs 1400-1467). */
export const shovelAt = (f: number): number => {
  if (f < 1400) return 0;
  if (f < 1467) return smooth((f - 1400) / 67);
  return 1;
};
/** the lunch-box guards walk OUT of the front gate, diagonally south-east:
 *  (0,-5.5) -> (4.75,-0.75) across S11a (1580-1706). WALK CYCLE: LINEAR,
 *  6.72 m in 126 f (4.2 s) = 1.60 m/s = stride x frequency. The gate opening
 *  is REAL (build.ts front wall segments) — they emerge from it, not past it. */
export const lunchX = (f: number): number => {
  if (f < 1580) return 0;
  if (f < 1706) return 4.75 * ((f - 1580) / 126);
  return 4.75;
};
/** the lunch path's z: -5.5 (gate threshold) -> -0.75 (street). */
export const lunchZ = (f: number): number => {
  if (f < 1580) return -5.5;
  if (f < 1706) return -5.5 + 4.75 * ((f - 1580) / 126);
  return -0.75;
};
/** the two money stacks grow 0..1 in S11b (1706-1814): GUARD stack first,
 *  HIS stack second (split at 1760). */
export const stackAt = (f: number): number => {
  if (f < 1706) return 0;
  if (f < 1814) return smooth((f - 1706) / 108);
  return 1;
};

// ---------------- prisoner + cellmate + guard positions ----------------
const lerpKeys = (keys: [number, number][], f: number): number => {
  let x = keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [f0, x0] = keys[i - 1], [f1, x1] = keys[i];
    if (f >= f0 && f <= f1) return x0 + (x1 - x0) * smooth((f - f0) / Math.max(1, f1 - f0));
    x = x1;
  }
  return x;
};
/** the prisoner's x: cell floor hatch (S1) -> vault (S3/S4a) -> cell (S6/S7/S9/S10)
 *  -> gate area is guards only. Hard cuts hide repositioning. */
const PRISONER_X: [number, number][] = [
  [0, -3], [208, -3], [209, 30], [432, 30], [433, -3], [1947, -3],
];
const PRISONER_Z: [number, number][] = [
  [0, -11], [208, -11], [209, 9], [432, 9], [433, -11], [1947, -11],
];
export type PrisonerState = { x: number; y: number; z: number; digging: boolean; inTunnel: boolean; inVault: boolean };
export const prisonerAt = (f: number): PrisonerState => {
  const x = lerpKeys(PRISONER_X, f), z = lerpKeys(PRISONER_Z, f);
  return {
    x, y: 0, z,
    digging: (f >= 0 && f < 105) || (f >= 914 && f < 981) || (f >= 1526 && f < 1580),
    inTunnel: (f >= 105 && f < 209) || (f >= 599 && f < 757),
    inVault: f >= 209 && f < 433,
  };
};
/** the cellmate: always in the cell, on the top bunk (-1.5, -11.5) */
export const cellmateAt = (_f: number) => ({ x: -1.5, y: 0, z: -11.5 });
/** the guards: corridor (S8), cell search (S4b/S8b/S9), gate (S11a).
 *  Guard A = the searcher (at the bunk), Guard B = the shovel-passer (S10a),
 *  Guard C = the head-count walker (S10b). */
export const guardAt = (which: "A" | "B" | "C", f: number): { x: number; y: number; z: number } => {
  if (which === "A") {
    if (f >= 513 && f < 599) return { x: -4.5, y: 0, z: -10 }; // S4b: searching the cell
    if (f >= 981 && f < 1070) return { x: guardsX(f), y: 0, z: -7 }; // S8a: storming
    if (f >= 1070 && f < 1181) return { x: -4, y: 0, z: -10.5 }; // S8b: tearing bunks apart
    if (f >= 1181 && f < 1352) return { x: -3.8, y: 0, z: -10 }; // S9: flipping the mattress, "Clean."
    if (f >= 1580 && f < 1706) return { x: lunchX(f), y: 0, z: lunchZ(f) }; // S11a: lunch box out the gate
    return { x: -4, y: 0, z: -10 };
  }
  if (which === "B") {
    if (f >= 1352 && f < 1442) return { x: -2.2, y: 0, z: -10 }; // S10a: slipping the shovel
    if (f >= 1580 && f < 1706) return { x: lunchX(f) - 0.85, y: 0, z: lunchZ(f) - 0.85 }; // S11a: second lunch box, trailing 1.2 m behind A on the path
    return { x: -2.2, y: 0, z: -10 };
  }
  // Guard C: head count — walks the corridor toward the S10b camera (west),
  // LINEAR 0 -> -4.48: 4.48 m in 84 f (2.8 s) = 1.60 m/s = stride x frequency.
  if (f >= 1442 && f < 1526) return { x: -4.48 * ((f - 1442) / 84), y: 0, z: -7 };
  return { x: -4.48, y: 0, z: -7 };
};

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night" | "silver";
export type Crowd = "dig" | "cutaway" | "vault" | "search" | "crawl" | "stare" | "tuck" | "storm" | "flip" | "reveal" | "gate" | "callback";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 105, light: "day", crowd: "dig", tau: (t) => t },          // hook: prisoner digging the cell floor, low angle
  { id: 2, a: 105, b: 209, light: "day", crowd: "cutaway", tau: (t) => t },   // cross-section: tunnel under the street into the vault
  { id: 3, a: 209, b: 434, light: "day", crowd: "vault", tau: (t) => t },     // vault interior: prisoner among cash stacks
  { id: 4, a: 434, b: 599, light: "day", crowd: "search", tau: (t) => t },    // prisoner with cash -> guards search a cell
  { id: 5, a: 599, b: 757, light: "day", crowd: "crawl", tau: (t) => t },     // crawl back through the tunnel (tube staging)
  { id: 6, a: 757, b: 850, light: "day", crowd: "stare", tau: (t) => t },     // two-shot: "the first man who ever broke back in."
  { id: 7, a: 850, b: 981, light: "night", crowd: "tuck", tau: (t) => t },    // mattress tuck -> night dig (S7b night light)
  { id: 8, a: 981, b: 1181, light: "day", crowd: "storm", tau: (t) => t },    // guards storm the block, tear it apart bunk by bunk
  { id: 9, a: 1181, b: 1352, light: "day", crowd: "flip", tau: (t) => t },    // mattress flip ("Clean.") -> guard moves on
  { id: 10, a: 1352, b: 1580, light: "day", crowd: "reveal", tau: (t) => t }, // reveal: shovel slipped -> head count skipped
  { id: 11, a: 1580, b: 1814, light: "golden", crowd: "gate", tau: (t) => t },// golden morning: lunch boxes out the gate -> two stacks
  { id: 12, a: 1814, b: TOTAL, light: "day", crowd: "callback", tau: (t) => t }, // CU prisoner smiling + end card
];
/** HARD CUT semua (gaya referensi Ricks Clips): tanpa dissolve. XFADE kosong. */
export const XFADE: Record<number, number> = {};

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => [{ id: shotAt(f).id, alpha: 1 }];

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

// ---- framings (4 Des 2026, perintah Kondo "ANGLE KAMERA HARUS 3D DARI SEGALA
// ARAH DAN BAGUS"): tiap shot memakai ruang 3D — foreground + midground +
// background jelas, arah kamera BERVARIASI, JANGAN dua shot berurutan dari
// sudut yang sama (aturan 30°: geser ≥30° ATAU ganti 2 ukuran).
// Lensa di sini = vertical fov: 24mm→53°, 28mm→46°, 35mm→38°, 50mm→27°.
// S1 hook — CAM29 low angle (24mm, kamera rendah y=1,2 menatap ke atas ke
// tahanan yang berlutut menggali): lantai sel FOREGROUND, tahanan MIDGROUND,
// jeruji + dinding sel BACKGROUND. Tahanan BESAR di tengah frame.
const S1a = (f: number) => dolly([-0.5, 1.2, -7.8], [-3, 0.8, -11], pushK(f, 0, 0.0022), { fov: 53 });
// S2: cross-section diorama — kamera di selatan, menatap tegak lurus ke muka
// slab (side elevation): permukaan jalan + rumah mini FOREGROUND (atas slab),
// tabung terowongan + tahanan MIDGROUND, strata tanah BACKGROUND (di dalam slab).
// PERBAIKAN 4 Des ~20:50 WIB (QA still s2cutaway f150 GAGAL): kamera lama
// (51,3.0,-12) fov 46 hanya melihat ~4,5 m dari slab 14 m — tahanan di tepi
// kanan frame nyaris terpotong, rumah mini + jalan tidak kelihatan. Kamera baru
// mundur ke z 0 (jarak 21,5 m) + fov 62 -> lebar terlihat 14,6 m = SELURUH slab
// (x 44..58) + kedua rumah mini masuk frame; push-in diperlambat 0.0006 supaya
// rumah mini tetap di frame sampai akhir shot (lebar akhir 13,7 m, hanya tepi
// tanah 0,15 m terpotong). Dressing depan (semak/batu <=1,2 m di z -15..-16,5)
// tetap di bawah garis pandang ke dasar slab — jadi foreground, bukan penghalang.
const S2a = (f: number) => dolly([51, 4.5, 0], [51, 3.0, -22], pushK(f, 105, 0.0006), { fov: 62 });
// S3: interior brankas — 3/4 dari barat-laut: tumpukan uang FOREGROUND,
// tahanan + karung MIDGROUND, pintu brankas baja + rak BACKGROUND.
const S3a = (f: number) => dolly([27.5, 2.2, 6.5], [30.5, 1.0, 10], pushK(f, 209, 0.0012), { fov: 40 });
// S4: S4a (f434-513) reverse di brankas — 3/4 dari tenggara, tahanan dengan
// uang, pintu brankas di latar; S4b (f513-599, CUT) sel penjara dari timur-laut:
// penjaga menggeledah, tahanan berdiri di samping (sudut geser ~90°).
const S4a = (f: number) => dolly([33, 1.9, 11.5], [30, 1.1, 8.5], pushK(f, 434, 0.0015), { fov: 40 });
const S4b = (f: number) => dolly([1.5, 2.4, -7.8], [-3, 1.0, -11.5], pushK(f, 513, 0.0015), { fov: 40 });
// S5: merangkak di terowongan — close-up diorama dari selatan, lebih dekat +
// lebih rendah dari S2 (sudut sama, ukuran beda 2 tingkat: wide -> close-up):
// dinding tabung FOREGROUND, badan horizontal tahanan MIDGROUND, ujung
// terowongan + karung terseret BACKGROUND.
const S5a = (f: number) => {
  // PERBAIKAN 4 Des ~21:15 WIB (QA still f620/680/740 GAGAL): kamera lama statis
  // sementara crawler menempuh 5 m (x 55->50) lewat jendela pandang ~2,5 m —
  // tahanan tidak pernah utuh di terowongan (f620 kosong, f680 wajah di tepi,
  // f740 badan di tepi). Kamera kini TRACKING: pos/look mengikuti crawlAt.
  const tx = 55 - crawlAt(f) * 5;
  return dolly([tx - 1, 2.8, -16], [tx, 2.2, -22], pushK(f, 599, 0.0015), { fov: 40 });
};
// S6: two-shot sel — dari selatan (straight-on): tahanan kiri dengan karung,
// cellmate kanan menatap lebar; ranjang susun FOREGROUND kiri, jeruji BACKGROUND.
const S6a = (f: number) => dolly([-2.0, 1.7, -6.5], [-2.0, 1.1, -11], pushK(f, 757, 0.002), { fov: 53 });
// PERBAIKAN 4 Des ~21:15 WIB (QA still f780/800/830 GAGAL): kamera lama menatap
// x -3 (tahanan) dengan fov 40 — jendela di z -11 hanya ~1,85 m, cellmate di
// x -1,5 jatuh 0,6 m di luar tepi kanan, jadi two-shot hanya berisi 1 orang.
// Kamera digeser ke tengah pasangan (-2,25) + fov 53 (lebar ~2,5 m): tahanan
// kiri, cellmate kanan, karung di tengah — semua masuk frame.
// KOREKSI 4 Des ~21:30 WIB (verifikasi v6): di -2,25 wajah tahanan masih
// setengah tertutup tiang ranjang foreground (parallax) — geser ke -2,0 supaya
// tiang bergeser ke barat relatif terhadap tahanan dan wajahnya bersih.
// S7: S7a (f850-914) kasur — 3/4 dari tenggara, dekat: kasur FOREGROUND,
// tahanan MIDGROUND, dinding sel BACKGROUND; S7b (f914-981, CUT) malam —
// low angle dari barat-laut, lampu redup, tahanan menggali lagi.
const S7a = (f: number) => dolly([1.5, 1.8, -7.8], [-3.75, 0.7, -11], pushK(f, 850, 0.0018), { fov: 53 });
// PERBAIKAN 4 Des ~21:15 WIB (QA still f860/880 GAGAL): kamera lama menatap
// kasur (x -4,5) dengan fov 40 — tahanan di x -3 jatuh di luar tepi kanan,
// jadi kasur terangkat melayang tanpa ada yang menyentuh. Kamera mundur +
// fov 53 (lebar ~3 m): kasur + tahanan sama-sama masuk frame.
// KOREKSI 4 Des ~21:30 WIB (verifikasi v7 GAGAL): kamera mundur itu (z -6,0)
// jatuh di selatan jeruji sel — jeruji memenuhi 2/3 frame, tahanan terpotong
// di tepi kanan, kasur tertutup jeruji. Kamera baru dari TIMUR-LAUT seperti
// S4b (terbukti lolos): membidik lewat pintu yang terbuka, bukan lewat
// jeruji — kasur + tangan + tahanan + bundel uang semua kelihatan.
const S7b = (f: number) => dolly([-5.5, 1.2, -8.5], [-3, 0.8, -11], pushK(f, 914, 0.0015), { fov: 40 });
// S8: S8a (f981-1070) koridor wide dari barat (28mm): penjaga berbaris
// dari timur ke barat MENDEKATI kamera, pintu sel + jeruji FOREGROUND/BACKGROUND; S8b
// (f1070-1181, CUT) sel dari tenggara: penjaga membongkar ranjang.
const S8a = (f: number) => dolly([-10, 1.6, -7], [2, 1.1, -7], pushK(f, 981, 0.0008), { fov: 46 });
const S8b = (f: number) => dolly([0.5, 2.0, -7.5], [-3.5, 0.9, -11.5], pushK(f, 1070, 0.0012), { fov: 40 });
// S9: S9a (f1181-1271) flip kasur — close-up 3/4 DARI ATAS: kasur
// FOREGROUND, tangan penjaga MIDGROUND, lantai sel BACKGROUND; S9b
// (f1271-1352, CUT) medium dari selatan: penjaga "Clean." + berjalan pergi.
// S9b camera SHIFTED EAST to x -2.4 (was -3.0): the straight-on ray from
// x -3.0 threaded the ajar door leaf — its centre line passed 0.031 m from
// a door bar (check-clearance.py), a "tiang menembus kepala" defect in front
// of the guard. From x -2.4 the ray clears the whole leaf by >= 0.30 m and
// still threads the open doorway (x -2.68 at z -8, between the posts).
const S9a = (f: number) => dolly([-2.2, 2.6, -9.0], [-4.5, 0.6, -11], pushK(f, 1181, 0.0018), { fov: 40 });
const S9b = (f: number) => dolly([-2.4, 1.8, -6.8], [-3.5, 1.2, -11.5], pushK(f, 1271, 0.0015), { fov: 40 });
// S10: S10a (f1352-1442) close-up tangan + sekop — 3/4 dari tenggara;
// S10b (f1442-1526, CUT) koridor dari barat: penjaga apel melewati ranjang
// tanpa menoleh; S10c (f1526-1580, CUT) sel dari timur-laut: tahanan menggali
// untuk para penjaga (sudut beda dari S10a ~70°).
const S10a = (f: number) => dolly([-1.5, 1.5, -8.0], [-3, 0.9, -10.5], pushK(f, 1352, 0.002), { fov: 40 });
const S10b = (f: number) => dolly([-10, 1.8, -7], [0, 1.0, -7], pushK(f, 1442, 0.001), { fov: 40 });
const S10c = (f: number) => dolly([0, 1.9, -8.0], [-3, 0.9, -11], pushK(f, 1526, 0.0015), { fov: 40 });
// S11: S11a (f1580-1706) gerbang wide golden morning dari tenggara (28mm):
// penjaga membawa kotak makan siang keluar gerbang, tembok + menara jaga
// BACKGROUND; S11b (f1706-1814, CUT) sel medium dari tenggara: dua tumpukan
// uang di ranjang + kalender di dinding.
const S11a = (f: number) => dolly([8, 2.6, 5.5], [2.4, 1.2, -3.1], pushK(f, 1580, 0.0008), { fov: 46 });
// PERBAIKAN 4 Des ~21:15 WIB (QA still f1620/1650 GAGAL): kamera lama menatap
// (0,-2) sementara penjaga berjalan (0,-5,5)->(4,75,-0,75) — di tengah jalan
// mereka sudah 18 derajat di luar sumbu pandang (setengah fov horizontal
// ~13,4 derajat), jadi keluar frame (f1620 satu penjaga di tepi, f1650 jalan
// kosong). Kamera kini membidik tengah jalur (2,4,-3,1) dari tenggara: gerbang
// + kedua penjaga + kotak makan siang masuk frame sepanjang jalan.
const S11b = (f: number) => dolly([-1.0, 1.8, -7.2], [-3.2, 0.9, -11], pushK(f, 1706, 0.0015), { fov: 40 });
// S12: CU tahanan tersenyum — CAM03 slow push-in dari barat-daya (sudut beda
// dari S11b ~60°); end card overlay dari 1831 (bar kompak di bawah supaya
// tidak menutupi wajah tahanan).
const S12a = (f: number) => dolly([-5.5, 1.7, -8.0], [-3, 1.4, -11], pushK(f, 1814, 0.002), { fov: 40 });

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }],
  2: [{ f: 105, s: S2a }],
  3: [{ f: 209, s: S3a }],
  4: [
    { f: 434, s: S4a },
    { f: 513, cut: true, s: S4b },
  ],
  5: [{ f: 599, s: S5a }],
  6: [{ f: 757, s: S6a }],
  7: [
    { f: 850, s: S7a },
    { f: 914, cut: true, s: S7b },
  ],
  8: [
    { f: 981, s: S8a },
    { f: 1070, cut: true, s: S8b },
  ],
  9: [
    { f: 1181, s: S9a },
    { f: 1271, cut: true, s: S9b },
  ],
  10: [
    { f: 1352, s: S10a },
    { f: 1442, cut: true, s: S10b },
    { f: 1526, cut: true, s: S10c },
  ],
  11: [
    { f: 1580, s: S11a },
    { f: 1706, cut: true, s: S11b },
  ],
  12: [{ f: 1814, s: S12a }],
};

// no impact kick in this video (no body hits the ground on camera — the
// mattress flip is a soft prop move, not an impact).
const KICKS: [number, number][] = [];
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
