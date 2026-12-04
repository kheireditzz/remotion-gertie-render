// Timeline of the Slow Eddie short — "The Fastest Gun in the West Had One
// Rule: Never Draw First." (Video 68, Global, True Toon Tales; Ricks Clips #1,
// "Why the Second Draw Always Wins" — VERSI KITA, mengikuti aslinya SEDEKAT
// MUNGKIN per perintah Kondo 4 Des 2026 "harus mirip sekali").
// Vertical 9:16, 720x1280, 30 fps, 1673 frames (55.75 s voice Briggs speed 120,
// words.json: ~/cartoon-shorts-10/slow-eddie/voice/words.json,
// 216 words, last word "day." ends 55.40 s; pace 3.87 kata/dtk, DALAM gate).
// Naskah BARU (216 kata) — beat "Scientists measured it" DIHAPUS (tidak ada di
// aslinya); struktur 3 beat SAMA: duel 0-28 dtk, pola + analogi HP 28-44 dtk,
// reveal + ulang aturan + CTA 44-56 dtk.
// Shots timed to the voice words; camera grammar = REFERENSI Ricks Clips:
// mostly STATIS per shot + slow push-in halus + HARD CUT (tanpa dissolve).
// Gerakan kamera pro (Seedance) dipakai HEMAT, hanya untuk beat yang butuh,
// dengan angka dari skill: CAM03 push-in, OBJ01 push-in objek, ACT08 fall drop,
// CAM30 high angle, CAM07 crane up, CAM38 push to close-up, CAM33 POV walk.
// SATU signature move per video: freeze-frame peluru S4. JANGAN whip pan /
// crash zoom / orbit gratisan. Every visual reaction lands 0-3 frames before
// its word. NO camera shake anywhere (skill TANPA GLITCH/TANPA GETAR), except
// ONE deliberate 7 f impact kick when the challenger hits the dust (f 440).
//
// WORLD LAYOUT (metres, y=0 ground, main street along +x) — see build.ts:
// - Main street: x -60..+60, z -4..+4 (dirt, wheel ruts, dust).
// - Buildings line both sides (fronts at z = +/-9.5): saloon (north, x -26..-14),
//   general store, bank, hotel, livery stable (south), telegraph poles north.
// - Duel spot: x=0, z=0. Eddie (0,0,0); challenger (1.8,0,0) in S3/S9/S10.
// - Saloon interior set: room x -26..-14, z -20..-13 (bar + table + window);
//   Eddie eats at the table (-20,0,-16.5); beer man passes the south window.
// - WANTED poster board: (3.0,0,-8), facing the street (+z) — 1 m right of Eddie, in frame in S7.
// - Phone cutaway table: saloon porch side table (8,0,-8).
// - Mesas: far north/south (z +/-120..160), flat-topped, hazy.
// Camera safety: no tall prop within 5 m of any camera path — enforced in
// world.ts (camClear) and verified by check-clearance.py.
//
// SCRIPT.md: 12 shot — S1 hook MW Eddie + revolver ke penonton; S2 Eddie
// berdiri, tangan longgar, anggukan "After you"; S3 two-shot, penantang
// menghunus -> telungkup (high angle); S4 ECU sarung + peluru beku (freeze);
// S5 interior saloon, Eddie makan kacang dengan sendok, pria bir lewat;
// S6 wide golden-hour tiga penunggang masuk kota; S7 CU wajah Eddie + poster
// WANTED, mata melirik ke tangan; S8 cutaway HP jatuh -> tangan menangkap;
// S9 medium penantang gugup, tangan di sarung; S10 CU tangan twitch -> CUT
// Eddie sudah menghunus, penantang telungkup (top-down); S11 long POV lewat
// bukaan melingkar (seperti laras pistol); S12 CU Eddie smug + end card.
// "Slow Eddie" = LEGENDA (the story goes) — BUKAN fakta sejarah terverifikasi.
// Karakter TETAP stickman 2D (kepala bulat putih besar), dunia Western hangat
// bertekstur, karakter flat vs latar painterly (split referensi).
//
// RIG CHECK (every script action: BISA, or "Stage it as"):
// - "never draw first... just nodded. After you." -> Eddie stands, hands loose,
//   small nod (headTilt), hand wave = "after you" — BISA (stand + headTilt).
// - "The challenger drew as fast as he ever had" -> challenger side view, hand
//   to holster -> grip -> pull (revolver Fx card follows drawAt) — BISA.
// - "still ended up face down in the dust" -> fall pose (mode "fall", 20 f)
//   then HARD CUT to the prone figure (flat Fx card on the ground) + dust puff
//   — BISA (the rig cannot show a body mid-fall; the cut hides the swap).
// - "his gun cleared its holster" -> S4 ECU: holster Fx (leather + stitching)
//   + pistol half-out + 3 bullets FROZEN mid-air — BISA (freeze-frame, the
//   signature move of this video).
// - "lose a race to the saloon against a man carrying two beers" -> saloon
//   interior: Eddie eats beans with a spoon, SLOW (spoon cycle 30 f); a
//   townsman carrying two mugs hurries past the window — BISA (spoon Fx +
//   mugs Fx, beer man translates, never in place).
// - "men rode in from three states" -> 3 riders on 3D horses, blankets
//   labelled TEXAS / ARIZONA / NEW MEXICO, riding FORWARD (translate x
//   45 -> 22) with bob — BISA (horses + sit-mode riders; walk translates).
// - "He only stared at the hand" -> CU Eddie, eyes glance DOWN (look=-0.6),
//   poster WANTED beside him — BISA (look param + poster group).
// - "When a phone slides off a table, you catch it" -> cutaway: phone slides
//   off the table edge and falls (phone Fx y animates), hand catches it —
//   BISA (phone Fx + hand Fx; the catch lands 0-3 f before "catch").
// - "you have to decide the exact moment to draw" -> nervous challenger,
//   hand hovering at the holster, indecision (panic expr, sweat, teeth) —
//   BISA (panic expr + hand hover Fx).
// - "He waited for your hand to twitch" -> CU challenger hand, one visible
//   twitch (2 f jitter), then CUT: Eddie already drawn, challenger down —
//   BISA (twitch Fx + hard cut).
// - "The fastest gun... had one rule: never draw first." -> long POV down the
//   street through a circular opening (barrel vignette overlay) — BISA.
// - CTA voice over end card — BISA (end card overlay from ENDCARD_START).
//
// TABEL KONTINUITAS (every change happens ON SCREEN in the named setup):
// - Eddie: hook MW (S1) -> standing + nod (S2) -> duelling (S3) -> eating in
//   the saloon (S5) -> CU + poster (S7) -> drawn, revolver out (S10b) ->
//   smug CU (S12). Same outfit everywhere (cream cowboy hat, brown coat,
//   teal shirt, moustache, toothpick).
// - Challenger: drawing (S3a) -> face down (S3b, S10b) -> nervous (S9) ->
//   hand twitch (S10a). Same outfit (red torso, black cowboy hat, gold band).
// - The revolver: Eddie's, pointed at camera (S1) -> in Eddie's hand (S10b).
// - The challenger's pistol: in holster (S3a/S9) -> half-out (S4 ECU) ->
//   on the ground beside the prone body (S3b/S10b).
// - Sky: hot day (S1-S5, S7-S10) -> golden hour (S6 riders, S11-S12 dusk
//   warmth). The sun does not jump mid-shot; light changes only on cuts.
export const FPS = 30;
export const TOTAL = 1673; // 55.75 s voice (55.75 s); end card overlays from f 1583
export const D0 = 0; // ground (m)
export const ENDCARD_START = 1583; // "Subscribe," 52.76 s: Subscribe + Like + Share (visual only)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- story beats (frames at 30 fps, from words.json) ----------------
export const RULE_END = 58;      // "rule." 1.92 s — hook punch word (first line)
export const FIRST_END = 95;     // "first." 3.18 s — hook line ends, S1 -> S2
export const EDDIE_NAMED = 146;  // "Eddie." 4.88 s — his name is given
export const NOD = 289;          // "nodded." 9.64 s — the nod lands
export const AFTER = 307;        // "After" 10.24 s — "After you."
export const CHALLENGER = 346;   // "challenger" 11.52 s — S3 starts
export const DREW = 357;         // "drew" 11.90 s — the draw starts
export const HOLSTER = 494;      // "holster." 16.46 s — gun never cleared it
export const NOTFAST = 514;      // "Eddie" 17.12 s — "Eddie was not fast at all."
export const LOSE = 560;         // "lose" 18.68 s — the race to the saloon
export const SALOON_W = 581;     // "saloon" 19.38 s — the saloon is named
export const BUT_RIDERS = 645;   // "But" ~21.5 s — "But men rode in from three states"
export const RODE = 654;         // "rode" 21.80 s — the riders arrive
export const WAY = 773;          // "way." 25.78 s — "...went down the same way."
export const FACE = 892;         // "face." 29.72 s — "...opponent's face."
export const HAND = 938;         // "hand." 31.28 s — "He only stared at the hand."
export const WHEN = 950;         // "When" 31.68 s — the phone analogy starts
export const CATCH = 995;        // "catch" 33.16 s — the hand catches the phone
export const BUT_GUN = 1144;     // "But" 38.12 s — "But when you go for a gun..."
export const DECIDE = 1189;      // "decide" 39.62 s — "...you have to decide..."
export const DECIDED = 1318;     // "Eddie" 43.92 s — "Eddie never decided anything."
export const WAITED = 1367;      // "waited" 45.58 s — "He waited for your hand..."
export const TWITCH = 1389;      // "twitch," ~46.3 s — the hand twitches
export const REACT = 1430;       // "react" 47.68 s — "...let his body react..."
export const RULE_REPEAT = 1523; // "rule." 50.76 s — the rule, repeated
export const SUBSCRIBE = 1583;   // "Subscribe," 52.76 s — CTA voice starts
export const DAY = 1662;         // "day." 55.40 s — last word

// ---------------- beat boundaries (frames) ----------------
// Beat 1 duel 0-773 | Beat 2 pattern + phone analogy 773-1300 |
// Beat 3 reveal + rule repeat + CTA 1300-1673 | End card overlay 1583-1673
// (SCRIPT.md: duel 0-28 dtk, pola + analogi 28-44 dtk, reveal + ulang 44-56 dtk)

// ---------------- animated world state (0..1, no pop-in anywhere) ----------------
/** no white flash in this video (no explosion, no lightning) */
export const FLASHES: number[] = [];
export const flashAt = (_f: number): number => 0;
/** the challenger's draw 0 (hand at side) .. 1 (pistol half-out): hand to the
 *  holster (345-380), grip (380-400), pull (400-440). The fall starts at 420. */
export const drawAt = (f: number): number => {
  if (f < 357) return 0;
  if (f < 380) return smooth((f - 357) / 23) * 0.4;
  if (f < 400) return 0.4 + smooth((f - 380) / 20) * 0.3;
  if (f < 440) return 0.7 + smooth((f - 400) / 40) * 0.3;
  return 1;
};
/** the challenger's fall 0 (standing) .. 1 (prone): lean -> knees -> down,
 *  420-440 (0.67 s, like a real body giving way). The hard cut at 440 hides
 *  the swap to the prone flat card. */
export const fallAt = (f: number): number => {
  if (f < 420) return 0;
  if (f < 440) return smooth((f - 420) / 20);
  return 1;
};
/** dust puff after the fall: 0..1, rises and fades 440-500 (S3b) and 1380-1440 (S10b) */
export const dustAt = (f: number): number => {
  if (f >= 440 && f < 500) return smooth((f - 440) / 30) * (1 - smooth((f - 470) / 30));
  if (f >= 1380 && f < 1440) return smooth((f - 1380) / 30) * (1 - smooth((f - 1410) / 30));
  return 0;
};
/** spoon cycle 0 (in the bowl) .. 1 (at the mouth): one scoop every 30 f
 *  while Eddie eats in the saloon (S5a, 560-700). Sharp lift, slow lower. */
export const spoonAt = (f: number): number => {
  if (f < 560 || f >= 700) return 0;
  const ph = ((f - 560) % 30) / 30;
  return ph < 0.4 ? ph / 0.4 : 1 - (ph - 0.4) / 0.6;
};
/** the hand twitch: a 2 f jitter at TWITCH (the tell Eddie waits for) */
export const twitchAt = (f: number): number => {
  if (f < TWITCH - 1 || f > TWITCH + 1) return 0;
  return f === TWITCH ? 1 : 0.6;
};
/** the phone fall 0 (on the table edge) .. 1 (caught): slides off 950-995,
 *  falls 995-1010, caught at CATCH (995-1010 lands 0-3 f before "catch"). */
export const phoneAt = (f: number): number => {
  if (f < 950) return 0;
  if (f < 995) return smooth((f - 950) / 45) * 0.3;
  if (f < 1010) return 0.3 + smooth((f - 995) / 15) * 0.7;
  return 1;
};
/** the riders ride in: x 45 -> 22 across S6 (773-890), canter pace.
 *  They translate FORWARD — never in place (skill: jalan harus maju). */
export const ridersX = (f: number): number => {
  if (f < 773) return 45;
  if (f < 890) return 45 - 23 * smooth((f - 773) / 117);
  return 22;
};
/** horse bob 0..1 while riding (S6): two-beat canter bob, ~2 Hz */
export const horseBob = (f: number): number => {
  if (f < 773 || f >= 890) return 0;
  return 0.5 + 0.5 * Math.sin(((f - 773) / 15) * Math.PI * 2);
};
/** Eddie's nod 0..1 at NOD (277-310): head dips once, "After you." */
export const nodAt = (f: number): number => {
  if (f < 277 || f >= 310) return 0;
  const u = (f - 277) / 33;
  return Math.sin(u * Math.PI);
};
/** the beer man walks past the open saloon front: x -27 -> -13 across S5b */
export const beerManX = (f: number): number => {
  if (f < 700) return -27;
  if (f < 773) return -27 + 14 * smooth((f - 700) / 73);
  return -13;
};

// ---------------- Eddie + challenger positions ----------------
const lerpKeys = (keys: [number, number][], f: number): number => {
  let x = keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [f0, x0] = keys[i - 1], [f1, x1] = keys[i];
    if (f >= f0 && f <= f1) return x0 + (x1 - x0) * smooth((f - f0) / Math.max(1, f1 - f0));
    x = x1;
  }
  return x;
};
/** Eddie's x: duel spot (S1-S3) -> saloon table (S5) -> poster spot (S7) ->
 *  duel spot, drawn (S10b) -> duel spot CU (S12). Hard cuts hide repositioning. */
const EDDIE_X: [number, number][] = [
  [0, 0], [470, 0], [471, -20], [773, -20], [774, 2], [1300, 2],
  [1301, -1.2], [1673, -1.2],
];
const EDDIE_Z: [number, number][] = [
  [0, 0], [470, 0], [471, -16.5], [773, -16.5], [774, -6], [1300, -6],
  [1301, 0], [1673, 0],
];
export type EddieState = { x: number; y: number; z: number; sitting: boolean };
export const eddieAt = (f: number): EddieState => {
  const x = lerpKeys(EDDIE_X, f), z = lerpKeys(EDDIE_Z, f);
  return { x, y: 0, z, sitting: f >= 560 && f < 773 };
};
/** the challenger: duel spot (S3, S9, S10a) — face down from the fall on */
const CHALL_X = 1.8;
export const challengerAt = (f: number): { x: number; y: number; z: number; down: boolean } => {
  const down = (f >= 440 && f < 470) || f >= 1380;
  return { x: CHALL_X, y: 0, z: 0, down };
};

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night" | "silver";
export type Crowd = "hook" | "stand" | "duel" | "holster" | "saloon" | "riders" | "poster" | "phone" | "nervous" | "twitch" | "pov" | "callback";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 95, light: "day", crowd: "hook", tau: (t) => t },          // hook: STOP SCROLL — MW Eddie, revolver ke penonton
  { id: 2, a: 95, b: 345, light: "day", crowd: "stand", tau: (t) => t },       // Eddie berdiri, tangan longgar, anggukan "After you"
  { id: 3, a: 345, b: 470, light: "day", crowd: "duel", tau: (t) => t },        // two-shot: penantang menghunus -> telungkup
  { id: 4, a: 470, b: 560, light: "day", crowd: "holster", tau: (t) => t },     // ECU sarung + peluru beku (freeze-frame)
  { id: 5, a: 560, b: 773, light: "day", crowd: "saloon", tau: (t) => t },      // interior saloon: Eddie makan, pria bir lewat
  { id: 6, a: 773, b: 890, light: "golden", crowd: "riders", tau: (t) => t },   // wide golden-hour: tiga penunggang masuk kota
  { id: 7, a: 890, b: 950, light: "day", crowd: "poster", tau: (t) => t },      // CU wajah Eddie + poster WANTED, mata ke tangan
  { id: 8, a: 950, b: 1130, light: "day", crowd: "phone", tau: (t) => t },      // cutaway: HP jatuh -> tangan menangkap
  { id: 9, a: 1130, b: 1300, light: "day", crowd: "nervous", tau: (t) => t },   // medium penantang gugup, tangan di sarung
  { id: 10, a: 1300, b: 1455, light: "day", crowd: "twitch", tau: (t) => t },   // CU tangan twitch -> Eddie menghunus, telungkup
  { id: 11, a: 1455, b: 1516, light: "golden", crowd: "pov", tau: (t) => t },   // long POV lewat bukaan melingkar (laras pistol)
  { id: 12, a: 1516, b: TOTAL, light: "golden", crowd: "callback", tau: (t) => t }, // CU Eddie smug + end card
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

// ---- framings (vertical 9:16: subjek di tengah, karakter 60-70% tinggi frame di medium/close-up) ----
// GEOMETRI KAMERA: jalan utama sepanjang +x; duel di (0,0,0); kamera duel di sisi
// selatan jalan (z+), melihat ke utara — bangunan utara jadi latar. Kamera tidak
// pernah masuk ke dalam bangunan; semua kamera di atas jalan / di dalam set
// saloon yang sengaja terbuka ke arah kamera.
// S1 hook — STOP SCROLL. CAM03 push-in pelan (50mm, MS->MCU, 0,15-0,4 m/s):
// Eddie medium-wide, revolver besar mengarah ke penonton, satu subjek tengah.
const S1a = (f: number) => dolly([0, 1.9, 5.5], [0, 1.5, 0], pushK(f, 0, 0.0022), { fov: 40 });
// S2: Eddie berdiri, tangan longgar (S2a medium); anggukan + "After you" (S2b
// cut f=277: lebih dekat, CAM03 push-in pelan ke MCU).
const S2a = (f: number) => dolly([0, 1.9, 4.5], [0, 1.5, 0], pushK(f, 95, 0.0015), { fov: 40 });
const S2b = (f: number) => dolly([0, 1.9, 3.4], [0, 1.55, 0], pushK(f, 277, 0.002), { fov: 40 });
// S3: two-shot duel (S3a) — Eddie (0,0,0) kiri, penantang (1,8) kanan, kamera
// selatan; lalu CUT f=440 ke tubuh telungkup (S3b): CAM30 high angle (28mm,
// ~6 m di atas, turun ~40°) + ACT08 fall drop (kamera ikut turun 2,2 -> 1,2 m
// dalam 22 f pertama S3b, mengikuti badan yang jatuh).
const S3a = (f: number) => dolly([0.3, 1.9, 8], [0.3, 1.4, 0], pushK(f, 345, 0.0012), { fov: 44 });
const S3b = (f: number) => {
  const drop = f < 462 ? 2.2 - 1.0 * smooth((f - 440) / 22) : 1.2;
  return dolly([1.8, drop + 4.8, 3.2], [1.8, 0, 0], pushK(f, 440, 0.0008), { fov: 40 });
};
// S4: ECU sarung + peluru beku — OBJ01 push-in objek (50mm, wide->insert, 5-7 dtk
// dipadatkan ke 3 dtk); freeze-frame peluru = SATU signature move video ini.
const S4a = (f: number) => dolly([1.8, 1.15, 1.7], [1.8, 0.9, 0.2], pushK(f, 470, 0.0025), { fov: 40 });
// S5: interior saloon (S5a) — Eddie duduk makan di meja, kamera statis + creep;
// S5b cut f=700: reverse ke depan saloon yang terbuka, pria bir lewat membawa dua mug.
const S5a = (f: number) => dolly([-20, 1.8, -12.8], [-20, 1.1, -16.5], pushK(f, 560, 0.0012), { fov: 40 });
const S5b = (f: number) => dolly([-19, 1.8, -15], [-17, 1.4, -12], pushK(f, 700, 0.0012), { fov: 40 });
// S6: wide golden-hour tiga penunggang — CAM07 crane up (28mm, naik 1,5 -> 6,5 m,
// 3,9 dtk, dipadatkan dari 6-8 dtk); kamera mengikuti centroid penunggang.
const S6a = (f: number) => {
  const r = ridersX(f);
  const y = 1.5 + 5 * smooth((f - 773) / 117);
  return dolly([r + 2, y, 14], [r, 1.5, 0], pushK(f, 773, 0.0008), { fov: 46 });
};
// S7: CU wajah Eddie + poster WANTED — CAM38 push to close-up (85mm, MCU->CU,
// 6 dtk dipadatkan ke 2 dtk); mata Eddie melirik ke bawah (cast: look=-0,6).
const S7a = (f: number) => dolly([2, 1.75, -1.6], [2.2, 1.5, -6], pushK(f, 890, 0.0025), { fov: 40 });
// S8: cutaway HP — S8a: HP meluncur dari tepi meja (close-up tangan + HP);
// S8b cut f=1043: tangan menangkap HP yang jatuh.
const S8a = (f: number) => dolly([8, 1.5, -5.2], [8, 0.95, -8], pushK(f, 950, 0.0015), { fov: 40 });
const S8b = (f: number) => dolly([8, 1.35, -5.6], [8, 0.8, -8], pushK(f, 1043, 0.0018), { fov: 40 });
// S9: medium penantang gugup — CAM03 push-in pelan; tangan melayang di sarung.
const S9a = (f: number) => dolly([1.8, 1.8, 4.6], [1.8, 1.4, 0], pushK(f, 1130, 0.0018), { fov: 40 });
// S10: CU tangan penantang (S10a, twitch di f=1389) -> CUT f=1380 ke top-down
// (S10b): OBJ06 top-down (35mm, ~10 m di atas, rotasi pelan), penantang
// telungkup + Eddie sudah menghunus di tepi frame.
const S10a = (f: number) => dolly([1.8, 1.25, 2.4], [1.8, 0.9, 0], pushK(f, 1300, 0.002), { fov: 40 });
const S10b = (f: number) => dolly([1.8, 10, 2.2], [1.8, 0, 0], pushK(f, 1380, 0.0006), { fov: 40 });
// S11: long POV menyusuri jalan lewat bukaan melingkar — CAM33 POV walk (24mm,
// bob langkah 2 cm, ~1,7 m/s): kamera berjalan +x 3,4 m dalam 2 dtk.
const S11a = (f: number) => {
  const x = -6 + 3.4 * smooth((f - 1455) / 61);
  const bob = 0.02 * Math.sin(((f - 1455) / 15) * Math.PI * 2);
  return dolly([x, 1.6 + bob, 0], [x + 8, 1.4, 0], pushK(f, 1455, 0.0006), { fov: 46 });
};
// S12: CU wajah Eddie, senyum smug — statis + creep; end card overlay dari 1583.
const S12a = (f: number) => dolly([-1.2, 1.8, 3.2], [-1.2, 1.55, 0], pushK(f, 1516, 0.0012), { fov: 40 });

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }],
  2: [
    { f: 95, s: S2a },
    { f: 277, cut: true, s: S2b },
  ],
  3: [
    { f: 345, s: S3a },
    { f: 440, cut: true, s: S3b },
  ],
  4: [{ f: 470, s: S4a }],
  5: [
    { f: 560, s: S5a },
    { f: 700, cut: true, s: S5b },
  ],
  6: [{ f: 773, s: S6a }],
  7: [{ f: 890, s: S7a }],
  8: [
    { f: 950, s: S8a },
    { f: 1043, cut: true, s: S8b },
  ],
  9: [{ f: 1130, s: S9a }],
  10: [
    { f: 1300, s: S10a },
    { f: 1380, cut: true, s: S10b },
  ],
  11: [{ f: 1455, s: S11a }],
  12: [{ f: 1516, s: S12a }],
};

// impact kick: SATU kick saat tubuh penantang menghantam debu (f 440), decay 7 f.
// Tidak ada shake lain di mana pun (skill TANPA GLITCH/TANPA GETAR).
const KICKS: [number, number][] = [[440 / FPS, 1.0]];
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
