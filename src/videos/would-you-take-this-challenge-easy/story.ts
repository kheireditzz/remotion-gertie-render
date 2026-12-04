// Timeline of the Would You Take This Challenge? short — "He accepted five
// million dollars to spend fifty days locked in a white room with a beautiful
// stranger." (Video 77, Global, True Toon Tales; Ricks Clips #3, "Would You
// Take This Challenge?" — VERSI KITA, mengikuti aslinya SEDEKAT MUNGKIN per
// perintah Kondo 4 Des 2026 "harus mirip sekali").
// Vertical 9:16, 720x1280, 30 fps, 2060 frames (68.66 s voice Miles speed 135,
// words.json: ~/workspace/cartoon-shorts-10/would-you-take-this-challenge/voice/words.json,
// 264 words (whisper normalises "$5"/"50"/"20"/"$500,000"), last word "would."
// ends 68.56 s; pace 3.98 kata/dtk, DALAM gate).
// Naskah: 28 kalimat whisper (273 kata naskah), 5 beat SAMA dengan aslinya:
// hook 0-4 dtk, aturan 4-15 dtk, hari berulang + Jimmy 15-36 dtk, kotak
// misteri + Sarah 36-59 dtk, keluar + CTA 59-68.6 dtk.
// Shots timed to the voice words (batas kalimat dihitung ulang dari
// words.json, BUKAN tabel perkiraan: tiap cut duduk di celah antar kalimat).
// Camera grammar = REFERENSI Ricks Clips: mostly STATIS per shot + slow
// push-in halus + HARD CUT (tanpa dissolve). Gerakan kamera pro dipakai
// HEMAT, hanya untuk beat yang butuh. Every visual reaction lands 0-3 frames
// before its word. NO camera shake anywhere (skill TANPA GLITCH/TANPA GETAR).
//
// WORLD LAYOUT (metres, y=0 floor) — see build.ts. ONE white minimalist room,
// built as a theatre set (open toward the camera, no south wall, no ceiling):
// - ROOM: x -4..4, z -3..3, walls H 3.2. North wall z=-3 (screen, door,
//   red button, scribbles, note), west wall x=-4, east wall x=4, south OPEN.
//   Floor white tiles + LED strip along the base of all three walls.
// - Bed (low, white) against the west wall (-3.2, 0, -1.6), headboard north.
// - Small white table (2.4, 0, 0.8) with the grey drink glass + dead phone.
// - Wall screen on the north wall (-1.2, 1.75, -2.94): countdown / TREAT #1.
// - Door on the north wall (x=2.6): Kate enters S2, Mikey exits S13.
// - Red button on the north wall (0.6, 1.45, -2.94).
// - Money stack on the floor (0.2, 0, 1.5) — S1 hook only.
// - Mystery box 1 (0.9, 0, 0.9) appears after ACCEPT (S9b); box 2 same spot
//   (S11). Green crayon scribbles on the north wall from S10 on; the note
//   "Thank you for the night — Sarah" on the north wall, S12 only.
// - Jimmy the beetle: tiny black dot on the floor, walks (0.2,1.2)->(0.7,1.0)
//   across S7, stepped on in S8.
// Camera safety: the room is small — every camera sits south of the action
// (z 2.2..6.5) looking north, or inside the room; no camera inside a wall.
// The room shell is built with b.add directly (NO inTheWay cull: a back wall
// 1 m behind the look target would be culled by the ray test).
//
// ANGLE 3D DARI SEGALA ARAH (Kondo, 4 Des 2026): tiap shot foreground +
// midground + background jelas, arah kamera BERVARIASI, jangan dua shot
// berurutan dari sudut sama. S1 low / S1b CU / S2 wide high / S3a CU phone /
// S3b 3/4 bed / S3c CU drink / S4 3/4 SE / S5a medium S / S5b CU / S6a wide S
// dark / S6b medium SE / S7a low floor / S7b 3/4 SW / S8a medium / S8b low
// floor / S8c CU Mikey / S9a CU / S9b straight-on screen / S10a CU palm /
// S10b wide wall / S11a medium box / S11b medium Sarah / S11c CU Sarah /
// S12a CU note / S12b CU Kate / S13a side tracking / S13b wide empty / S14
// medium end card.
//
// SCRIPT.md: 12 shot (S1-S12) — code splits them into 14 shot ids because the
// LIGHT changes (S6 dark -> light) and several shots have internal camera
// cuts (S3 rules cutaway, S7 bug, S8 step, S10 crayon, S11 Sarah, S12 note).
// "Would You Take This Challenge?" = SKENARIO FIKSI dari sebuah film pendek
// sebagaimana diceritakan Ricks Clips — BUKAN fakta sejarah / peristiwa nyata.
// Karakter TETAP stickman 2D (kepala bulat putih besar), dunia ruangan putih
// minimalis bertekstur, karakter flat vs latar painterly (split referensi).
//
// RIG CHECK (every script action: BISA, or "Stage it as"):
// - "locked in a white room" -> the room IS the set; locked door behind
//   Mikey in S1 (door closed, red button beside it) — BISA (static set).
// - "No internet. No phones. One bed. And only one food: a grey drink." ->
//   three cutaways, one object per cut (dead phone / bed / grey glass) —
//   BISA (S3a/b/c camera cuts; phone + glass are Fx cards on the table).
// - "Both had to finish together. If one walked out, the money was gone." ->
//   two-shot, Mikey + Kate nod/agree, countdown starts on the wall screen —
//   BISA (S4, screen texture swaps to countdown).
// - "They celebrated — even though the company's last experiment had ended in
//   disaster." -> both raise arms (wave), then worried faces — BISA (S5a/b).
// - "Lights out to sleep. The drink tasted horrible." -> lights-out preset
//   (dark + dim red glow, S6a) -> lights on, Mikey drinks and grimaces —
//   BISA (S6a night light, S6b Fx glass at his hand, "pained" expr).
// - "Mikey found a tiny bug on the floor." -> Jimmy is a real 3D group on
//   the floor that WALKS (jimmyX) across S7 — BISA (world.ts moves it).
// - "He wanted to set it free, but Kate said no. They argued." -> Mikey
//   points down at the bug (bodySide "push" rig, hand target at the bug),
//   Kate shakes her head — BISA (S7b).
// - "Kate turned around... and stepped right on him." -> Kate WALKS (walk
//   cycle, feet + ground in sync) to the bug and her foot lands ON it; Jimmy
//   hides after the step; Mikey hands to head, shock CU — BISA (S8a/b/c).
// - "two mystery packages each — each one cost $500,000" -> wall screen
//   TREAT #1 $500,000 + ACCEPT, Mikey's finger PRESSES ACCEPT (Fx card,
//   fingertip ON the button) — BISA (S9b).
// - "Inside? Just a crayon." -> close-up green crayon in his open palm —
//   BISA (S10a Fx card, crayon lying across the palm).
// - "Mikey was an artist... Kate hated the drawings." -> Mikey draws green
//   scribbles on the wall (Fx hand + crayon ON the wall, green line under
//   it; the 3D scribble plane appears on the wall from S10b on), Kate hands
//   on hips, annoyed — BISA (S10b).
// - "the box held another woman — Sarah" -> box 2 opens (scale ramp, no
//   pop), Sarah stands in the light, confused — BISA (S11).
// - "on the wall she left a note, thanking Mikey for the night. Kate saw it
//   and exploded." -> the note is a readable 3D plane on the wall (S12a);
//   Kate ANGRY close-up (S12b) — BISA.
// - "he walked out — and the five million vanished with him." -> Mikey
//   WALKS (walk cycle + position REALLY advances, side tracking camera, no
//   treadmill) to the door and out; the room stays empty, money gone —
//   BISA (S13a/b).
// - CTA voice over end card — BISA (end card overlay from ENDCARD_START).
//
// TABEL KONTINUITAS (every change happens ON SCREEN in the named setup):
// - Mikey: brick-red scrub everywhere. Shock (S1) -> watching (S2) ->
//   agree (S4) -> celebrate then worried (S5) -> asleep then grimace (S6)
//   -> point + argue (S7) -> shock + furious (S8/S9a) -> press ACCEPT in
//   secret (S9b) -> crayon + draw (S10) -> watch Sarah (S11) -> nervous
//   (S12) -> walk out (S13) -> smile (S14).
// - Kate: teal scrub, long blonde hair everywhere. Enters (S2) -> agree
//   (S4) -> celebrate then worried (S5) -> asleep (S6a) -> shake head +
//   argue (S7) -> step on Jimmy (S8) -> annoyed at the drawings (S10) ->
//   ANGRY at the note (S12) -> point at the door (S13) -> smile (S14).
// - Sarah: grey scrub, blonde hair. Only S11 (confused, in the box light)
//   and S14 (smiling at the camera). Gone by morning (S12) — she simply is
//   not placed in S12+ (the narration carries it).
// - Jimmy: walks the floor S7 (jimmyX 0.2 -> 0.7) -> stepped on S8 (hidden
//   from f=1045) -> gone.
// - Money stack: S1 hook only (visible f < 123) -> vanished with Mikey
//   (S13 empty room shows no money).
// - Wall screen: off (S1-S3) -> countdown (S4/S5/S9a) -> TREAT #1 $500,000
//   + ACCEPT (S9b) -> off again (S10+).
// - Door: closed (S1) -> opens for Kate (S2, doorOpen) -> closed (S3-S12)
//   -> opens for Mikey's exit (S13).
// - Mystery box 1: appears after ACCEPT (scale ramp 1180-1192) -> gone after
//   S10. Box 2: appears 1424-1436 -> gone after S11.
// - Green scribbles: appear on the wall from S10b (f=1310) -> stay.
// - Note: S12 only (1613-1774).
// - Light: day (bright warm white) everywhere except S6a lights-out
//   (580-672, dark + dim red glow).
export const FPS = 30;
export const TOTAL = 2060; // 68.66 s voice (68.6635 s); end card overlays from f 1930
export const D0 = 0; // ground (m)
export const ENDCARD_START = 1930; // "So tell me," 64.62 s: Subscribe + Like + Share (visual only)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- walk cycle (Kondo 4 Des 2026, repo walking-characters) ----------------
/** walkPhase = t * 4 * speed + offset (repo formula, phase in radians; one
 *  step cycle = 2 PI). Step frequency = 4*speed / (2 PI) cycles/s. cast.ts
 *  picks speed = freq * PI / 2 so the rig phase (walkPhase / 2 PI) advances
 *  exactly freq cycles/s — and the body translates at stride * freq, so feet
 *  NEVER slip (no treadmill, no moonwalk). The toon rig (toon.ts) implements
 *  the rest per phase: legs swing opposite phase (foot lift
 *  max(0,sin) * lift), body bob at 2x step frequency, sway about the hips,
 *  arms swinging opposite the same-side leg, head riding the bob (+ an
 *  explicit headTilt nod in cast.ts). */
export const walkPhase = (t: number, speed: number, offset = 0) => t * 4 * speed + offset;

// ---------------- world layout constants (metres; shared by build/cast/world) ----------------
export const ROOM: [number, number, number, number] = [-4, -3, 4, 3]; // x0,z0,x1,z1
export const ROOM_H = 3.2;
export const BED_POS: V3 = [-3.2, 0, -1.6]; // bed against the west wall, headboard north
export const TABLE_POS: V3 = [2.4, 0, 0.8]; // small white table (drink + phone)
export const SCREEN_POS: V3 = [-1.2, 1.75, -2.94]; // wall screen, north wall
export const DOOR_X = 2.6; // door centre on the north wall
export const DOOR_HINGE_X = 2.075;
export const BUTTON_POS: V3 = [0.6, 1.45, -2.94]; // red button, north wall
export const MONEY_POS: V3 = [0.2, 0, 1.5]; // money stack, S1 hook only
export const BOX_POS: V3 = [0.9, 0, 0.9]; // mystery boxes
export const JIMMY_START: V3 = [0.2, 0.02, 1.6];
export const JIMMY_END: V3 = [0.7, 0.02, 1.45]; // QA fix: jalur lama (z 1.0-1.2) berada DI ATAS karpet (pusat 0,0.3 r=1.1, atas y~0.08) sehingga Jimmy terkubur & tak terlihat — jalur baru di selatan karpet, di ubin putih
export const SCRIBBLE_POS: V3 = [-2.6, 1.6, -2.93]; // green scribbles, north wall
export const NOTE_POS: V3 = [0.9, 1.7, -2.92]; // Sarah's note, north wall

// ---------------- story beats (frames at 30 fps, from words.json) ----------------
export const STRANGER_END = 115;  // "stranger." 3.84 s — hook line ends
export const CHALLENGE_Q = 152;   // "challenge?" 5.08 s
export const BRUTAL = 192;        // "brutal." 6.40 s
export const NO_INTERNET = 205;   // "No" 6.82 s — rules cutaway starts
export const ONE_BED = 259;       // "bed," 8.62 s
export const DRINK = 326;         // "drink." 10.86 s
export const TOGETHER = 368;      // "together." 12.26 s
export const GONE = 429;          // "gone." 14.30 s
export const COUNTDOWN = 453;     // "started." 15.10 s
export const CELEBRATED = 470;    // "celebrated," 15.66 s
export const DISASTER = 568;      // "disaster." 18.94 s
export const EVERY_DAY = 592;     // "Every" 19.72 s
export const LIGHTS_OUT = 644;    // "lights" 21.48 s
export const HORRIBLE = 709;      // "horrible," 23.62 s
export const DAY20 = 805;         // "20," 26.82 s
export const BUG_FLOOR = 858;     // "floor." 28.60 s
export const KATE_NO = 902;       // "no." 30.08 s
export const ARGUED = 911;        // "They" 30.38 s — argument starts
export const JIMMY = 982;         // "Jimmy." 32.74 s
export const STEPPED = 1061;      // "him." 35.36 s — Kate stepped on Jimmy
export const FURIOUS = 1090;      // "furious." 36.34 s
export const RULES = 1127;        // "rules." 37.56 s
export const COST = 1219;         // "$500,000," 40.64 s
export const BOUGHT = 1258;       // "one." 41.94 s — he bought one
export const CRAYON = 1302;       // "crayon." 43.40 s
export const LUCKILY = 1340;      // "artist." 44.68 s
export const UNLUCKILY = 1355;    // "Unluckily," 45.18 s
export const DRAWINGS = 1418;     // "drawings," 47.28 s
export const LAST_PACKAGE = 1463; // "package." 48.78 s
export const SARAH = 1531;        // "Sarah," 51.04 s
export const ACTRESS = 1543;      // "an" 51.42 s — "an actress"
export const GONE2 = 1646;        // "gone." 54.86 s — Sarah was gone
export const NOTE = 1724;         // "night." 57.48 s
export const EXPLODED = 1766;     // "exploded." 58.88 s
export const ANYMORE = 1814;      // "anymore." 60.48 s
export const WALKED_OUT = 1874;   // "out," 62.48 s
export const VANISHED = 1920;     // "him." 64.00 s — the money vanished
export const TELL_ME = 1939;      // "So" 64.62 s — CTA starts
export const SUBSCRIBE = 1992;    // "Hit" 66.40 s — "Hit subscribe"
export const WOULD_END = 2057;    // "would." 68.56 s — last word

// ---------------- beat boundaries (frames) ----------------
// Beat 1 hook 0-123 | Beat 2 rules 123-432 | Beat 3 days + Jimmy 432-1068 |
// Beat 4 boxes + Sarah 1068-1774 | Beat 5 exit + CTA 1774-2060 |
// End card overlay 1930-2060
// (SCRIPT.md: hook 0-3 dtk, aturan 3-15 dtk, hari berulang + Jimmy 15-36 dtk,
//  kotak misteri + Sarah 36-59 dtk, keluar + CTA 59-68.6 dtk)

// ---------------- animated world state (0..1, no pop-in anywhere) ----------------
/** no white flash in this video (no explosion, no lightning) */
export const FLASHES: number[] = [];
export const flashAt = (_f: number): number => 0;
/** the door: closed (0) .. open (1, swung into the room). Opens for Kate
 *  (123-150), closes behind her (203-230); opens for Mikey's exit
 *  (1860-1885) and stays open. Smooth both ways, never a pop. */
export const doorOpen = (f: number): number => {
  if (f < 123) return 0;
  if (f < 150) return smooth((f - 123) / 27);
  if (f < 203) return 1;
  if (f < 230) return 1 - smooth((f - 203) / 27);
  if (f < 1860) return 0;
  if (f < 1885) return smooth((f - 1860) / 25);
  return 1;
};
/** mystery box 1: scales in 1180-1192 (after ACCEPT), visible 1180-1424 */
export const box1Scale = (f: number): number => {
  if (f < 1180 || f >= 1424) return 0;
  if (f < 1192) return smooth((f - 1180) / 12);
  return 1;
};
/** mystery box 2: scales in 1424-1436, visible 1424-1613 */
export const box2Scale = (f: number): number => {
  if (f < 1424 || f >= 1613) return 0;
  if (f < 1436) return smooth((f - 1424) / 12);
  return 1;
};
/** Jimmy the beetle walks the floor across S7 (765-940), then waits; he is
 *  stepped on at f~1040 and hidden from f=1045 (world.ts). */
export const jimmyAt = (f: number): { x: number; z: number } => {
  const u = smooth((f - 765) / 175);
  return { x: JIMMY_START[0] + (JIMMY_END[0] - JIMMY_START[0]) * u, z: JIMMY_START[2] + (JIMMY_END[2] - JIMMY_START[2]) * u };
};
export const jimmyVisible = (f: number): boolean => f >= 765 && f < 1045;
/** the money stack: S1 hook only (vanishes with Mikey in S13) */
export const moneyVisible = (f: number): boolean => f < 123;
/** the green crayon scribbles appear on the north wall from S10b (f=1310) */
export const scribbleVisible = (f: number): boolean => f >= 1310;
/** Sarah's note: S12 only (1613-1774) */
export const noteVisible = (f: number): boolean => f >= 1613 && f < 1774;
/** the wall screen state: countdown while they agree/celebrate (S4, S5, S9a),
 *  TREAT #1 $500,000 + ACCEPT while Mikey buys (S9b), off otherwise. */
export const screenState = (f: number): "off" | "countdown" | "treat" => {
  if (f >= 1139 && f < 1221) return "treat";
  if ((f >= 334 && f < 580) || (f >= 1068 && f < 1139)) return "countdown";
  return "off";
};
/** the dim red glow: only while the lights are out (S6a, 580-672) */
export const redLightOn = (f: number): boolean => f >= 580 && f < 672;
/** Mikey's exit walk: from (-1.5, 1.0) to the door (2.5, -2.4), f 1774-1918.
 *  Linear (constant speed) so cast.ts walk() and the tracking camera agree. */
export const EXIT_FROM: [number, number] = [-1.5, 1.0];
export const EXIT_TO: [number, number] = [2.5, -2.4];
export const EXIT_F0 = 1774;
export const EXIT_F1 = 1918; // QA fix: dulu 1900 sehingga di f1900 Mikey sudah sampai pintu lalu hilang (S13b ruangan kosong) — kini di f1900 dia masih jelas melangkah di dekat pintu (u=0.875), baru sampai pintu di f1918 saat cut ke ruangan kosong
export const exitPos = (f: number): { x: number; z: number } => {
  const u = clamp01((f - EXIT_F0) / Math.max(1, EXIT_F1 - EXIT_F0));
  return { x: EXIT_FROM[0] + (EXIT_TO[0] - EXIT_FROM[0]) * u, z: EXIT_FROM[1] + (EXIT_TO[1] - EXIT_FROM[1]) * u };
};
/** Kate's step: from (0.5, 2.2) to the bug (0.5, 1.05), f 998-1045. Her foot
 *  lands on Jimmy at f=1045, right as "him." ends (1061). */
export const STEP_FROM: [number, number] = [0.5, 2.2];
export const STEP_TO: [number, number] = [0.7, 1.45]; // = JIMMY_END: kaki Kate mendarat TEPAT di atas Jimmy
export const STEP_F0 = 998;
export const STEP_F1 = 1045;
/** Kate's entrance: from the door (2.6, -2.6) to (1.8, -1.0), f 123-185. */
export const ENTER_FROM: [number, number] = [2.6, -2.6];
export const ENTER_TO: [number, number] = [1.8, -1.0];
export const ENTER_F0 = 123;
export const ENTER_F1 = 185;
/** TIDUR REBAHAN (Kondo 5 Des 2026 ~03:26 WIB): S6a (f 580-672) — dua tokoh
 *  REBAHAN horizontal di kasur, kepala di bantal, selimut menutupi badan,
 *  mata tertutup. BUKAN duduk tegak. world.ts menyembunyikan bantal +
 *  selimut 3D selama rentang ini (diganti kartu top-down "sleepersTop"
 *  di cast.ts); cast.ts memakai SLEEP_F1 sebagai batas S6a/S6b. */
export const SLEEP_F0 = 580;
export const SLEEP_F1 = 672;

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night" | "silver";
export type Crowd = "hook" | "room" | "rules" | "deal" | "celebrate" | "dark" | "bug" | "step" | "screen" | "crayon" | "sarah" | "note" | "exit" | "endcard";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 123, light: "day", crowd: "hook", tau: (t) => t },       // S1 HOOK: close-up Mikey kaget + tumpukan uang $5 jt, pintu terkunci — low angle
  { id: 2, a: 123, b: 203, light: "day", crowd: "room", tau: (t) => t },     // S2 wide ruangan putih, Kate masuk dari pintu — wide high
  { id: 3, a: 203, b: 334, light: "day", crowd: "rules", tau: (t) => t },    // S3 cutaway aturan: HP mati -> ranjang -> gelas minuman — CU per objek
  { id: 4, a: 334, b: 432, light: "day", crowd: "deal", tau: (t) => t },     // S4 two-shot sepakat, countdown mulai di layar dinding — 3/4 SE
  { id: 5, a: 432, b: 580, light: "day", crowd: "celebrate", tau: (t) => t }, // S5 countdown + perayaan, lalu wajah khawatir — medium + CU
  { id: 6, a: 580, b: 765, light: "night", crowd: "dark", tau: (t) => t },   // S6 montase hari berulang: lampu mati (GELAP + merah redup, TIDUR REBAHAN top-down) -> lampu nyala -> minum meringis — top-down bed + medium
  { id: 7, a: 765, b: 940, light: "day", crowd: "bug", tau: (t) => t },      // S7 DAY 20: kumbang Jimmy di lantai; Mikey menunjuk, Kate menggeleng — low floor + 3/4
  { id: 8, a: 940, b: 1068, light: "day", crowd: "step", tau: (t) => t },    // S8 Kate berbalik, melangkah, menginjak Jimmy; Mikey kaget — medium + low floor + CU
  { id: 9, a: 1068, b: 1221, light: "day", crowd: "screen", tau: (t) => t }, // S9 layar TREAT #1 $500,000, jari menekan ACCEPT diam-diam — CU + straight-on
  { id: 10, a: 1221, b: 1424, light: "day", crowd: "crayon", tau: (t) => t }, // S10 krayon hijau di telapak tangan; Mikey menggambar di dinding; Kate kesal — CU + wide wall
  { id: 11, a: 1424, b: 1613, light: "day", crowd: "sarah", tau: (t) => t },  // S11 kotak kedua dibuka, Sarah berdiri dalam cahaya; wajah Sarah bingung — medium + CU
  { id: 12, a: 1613, b: 1774, light: "day", crowd: "note", tau: (t) => t },   // S12 pagi: tulisan di dinding "Thank you for the night — Sarah"; Kate MARAH — CU note + CU Kate
  { id: 13, a: 1774, b: 1930, light: "day", crowd: "exit", tau: (t) => t },   // S13 Mikey BERJALAN KELUAR pintu (walk cycle + maju beneran), ruangan kosong — side tracking + wide
  { id: 14, a: 1930, b: TOTAL, light: "day", crowd: "endcard", tau: (t) => t }, // S14 END CARD: Mikey + Kate + Sarah tersenyum ke kamera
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

// ---- framings (angle 3D dari segala arah, Kondo 4 Des 2026): tiap shot
// foreground + midground + background jelas, arah BERVARIASI, jangan dua shot
// berurutan dari sudut sama. Lensa = vertical fov: 24mm→53°, 28mm→46°,
// 35mm→38°, 50mm→27°. Semua hold creeping push-in 6-10%/dtk (rate 0.001-0.0025).
// S1 hook — CAM29 low angle: kamera rendah (y=0,7) menatap ke atas ke Mikey;
// tumpukan uang FOREGROUND, Mikey + pintu terkunci MIDGROUND, dinding utara
// + layar BACKGROUND. Cut f=60 (S1b): CLOSE-UP wajah Mikey kaget (60%+
// tinggi frame), tumpukan uang di bawah frame.
const S1a = (f: number) => dolly([1.6, 0.7, 5.2], [0, 1.3, 0.5], pushK(f, 0, 0.0022), { fov: 40 });
const S1b = (f: number) => dolly([0.3, 1.5, 3.2], [0, 1.35, 0.5], pushK(f, 60, 0.002), { fov: 35 });
// S2: wide ruangan putih dari barat-daya, sedikit tinggi: meja + gelas
// FOREGROUND, Mikey menatap + Kate masuk dari pintu MIDGROUND, dinding utara
// + layar + tombol merah BACKGROUND.
const S2a = (f: number) => dolly([-3.4, 2.4, 6.5], [0.8, 1.2, -1.5], pushK(f, 123, 0.0012), { fov: 46 });
// S3a: close-up HP mati di atas meja — meja FOREGROUND, HP MIDGROUND, dinding
// + ranjang BACKGROUND. S3b: ranjang putih — 3/4 dari tenggara. S3c: close-up
// gelas minuman abu-abu di meja.
const S3a = (f: number) => dolly([2.4, 1.6, 2.6], [2.3, 0.8, 0.7], pushK(f, 203, 0.002), { fov: 38 });
const S3b = (f: number) => dolly([-1.2, 1.6, 1.2], [-3.2, 0.6, -1.6], pushK(f, 244, 0.002), { fov: 40 });
const S3c = (f: number) => dolly([2.4, 1.5, 2.4], [2.4, 0.85, 0.8], pushK(f, 264, 0.002), { fov: 35 });
// S4: two-shot sepakat — QA fix: kamera lama (3/4 SE, fov 40) memotong Kate
// di tepi kanan & layar countdown terpotong ("49:23:5"). Kini lurus dari
// selatan, JAUH (z 7.0) + fov 46: Mikey + Kate (di cast digeser ke kanan layar,
// x -0.15/0.85, di luar jangkauan x layar) UTUH, layar countdown 1.7 m masuk
// penuh (DAY 50, 49:23:59, DAYS LEFT • $5,000,000) di kiri frame.
const S4a = (f: number) => dolly([0, 1.9, 7.0], [-0.35, 1.15, -0.6], pushK(f, 334, 0.0006), { fov: 46 });
// S5a: perayaan — QA fix: kamera lama memotong Kate di kanan & S5b memotong
// wajah Mikey di tepi kiri (look x=0 padahal Mikey di x=-0.6). Kini medium
// shot lurus dari selatan, JAUH (z 6.0/5.7) + fov 46, look di tengah kedua
// karakter (cast: Mikey -0.15, Kate 0.85): keduanya UTUH kepala-kaki, tangan
// terangkat terbaca, layar countdown di belakang tidak tertutup kepala.
// Cut f=504 (S5b): wajah khawatir — framing medium yang sama, bukan CU rapat.
const S5a = (f: number) => dolly([-0.1, 1.7, 6.0], [-0.1, 1.2, 0.0], pushK(f, 432, 0.0008), { fov: 46 });
const S5b = (f: number) => dolly([-0.1, 1.7, 5.7], [-0.1, 1.15, 0.2], pushK(f, 504, 0.0008), { fov: 46 });
// S6a: lampu mati — TIDUR REBAHAN (Kondo 5 Des 2026 ~03:26 WIB, foto
// referensi 17726_4_lgs0.jpg): kamera HIGH ANGLE dari kaki kasur, menatap
// ke bawah sepanjang kasur — kepala di bantal di ATAS frame, selimut di
// bawahnya, lantai di foreground bawah, headboard + dinding utara di
// background atas. Persis framing referensi. BUKAN kamera lama (dari
// tenggara, y=1,9) yang membuat dua tokoh duduk tegak di kasur.
// Cut f=672 (S6b): lampu NYALA — QA fix: kamera lama memotong Kate setengah
// di tepi kanan; kini tarik mundur (z 5.0) + look geser ke Kate (x=0.45) +
// fov 40: keduanya utuh.
const S6a = (f: number) => dolly([-3.2, 3.3, 1.15], [-3.2, 0.55, -1.9], pushK(f, 580, 0.0006), { fov: 40 });
const S6b = (f: number) => dolly([2.8, 1.7, 5.0], [0.45, 1.2, 0.4], pushK(f, 672, 0.0015), { fov: 40 });
// S7a: DAY 20 — QA fix TOTAL: kamera lama (y=0.35, jarak ~2.9 m, look y=0.1)
// hanya menangkap perut + kaki Mikey, kepala terpotong, Jimmy tak kelihatan.
// Kini low angle dari lantai TAPI tarik mundur jauh (z 5.0) + look naik
// (y=0.9): lantai FOREGROUND, Jimmy di lantai MIDGROUND, Mikey UTUH
// kepala-kaki + Kate di dekatnya. Cut f=856 (S7b): 3/4 dari barat-daya —
// Mikey menunjuk ke bawah (ke arah Jimmy di jalur barunya), Kate menggeleng.
const S7a = (f: number) => dolly([2.6, 0.7, 5.0], [0.3, 0.9, 0.9], pushK(f, 765, 0.001), { fov: 46 });
const S7b = (f: number) => dolly([-2.2, 1.7, 4.6], [0.3, 1.0, 1.0], pushK(f, 856, 0.0015), { fov: 40 });
// S8a: Jimmy diberi nama — QA fix: kamera lama terlalu dekat (Kate di
// z=2.2 terpotong tepi). Kini tarik mundur (z 4.8) + fov 40: keduanya utuh.
// Cut f=998 (S8b): QA fix TOTAL: kamera lama (y=0.4, jarak ~2.4 m) hanya
// menunjukkan kaki Kate, bug tak kelihatan. Kini tarik mundur jauh (z 5.6)
// + naik (y=1.1) + fov 48: kaki Kate + BUG DI LANTAI tepat sebelum diinjak +
// badan bawah Kate utuh + wajah kaget Mikey di frame yang sama (two-shot).
// QA fix 2 Video 77 (5 Des 2026): di still s8b f1045 kepala Kate TERPOTONG
// tepi kanan (pusat ~0,92 lebar frame) sementara kepala Mikey sudah mepet
// tepi kiri — geser look tidak bisa (Mikey ikut terpotong), jadi fov
// diperlebar 48 -> 58 (zoom-out simetris): kepala Kate ke ~0,84, kepala
// Mikey tetap di dalam frame.
// Cut f=1052 (S8c): crash-zoom kecil ke wajah Mikey kaget, tangan ke kepala.
const S8a = (f: number) => dolly([1.2, 1.7, 4.8], [0.2, 1.0, 1.0], pushK(f, 940, 0.0015), { fov: 40 });
const S8b = (f: number) => dolly([0.3, 1.1, 5.6], [-0.1, 0.85, 1.2], pushK(f, 998, 0.001), { fov: 58 });
const S8c = (f: number) => dolly([-0.9, 1.5, 3.0], [-0.9, 1.35, 1.2], pushK(f, 1052, 0.002, 0.012, 12), { fov: 35 });
// S9a: close-up wajah Mikey FURIOUS — lurus dari selatan. Cut f=1139 (S9b):
// QA fix: kamera lama 2.3 m dari layar (fov 35, setengah lebar frame 0.41 m)
// memotong layar 1.7 m ("$500,00", jari menutupi ACCEPT, kepala menutupi
// layar). Kini straight-on dari JAUH (z 3.2, jarak 6.1 m) + fov 46: "TREAT #1"
// dan "$500,000" terbaca PENUH; Mikey (cast) berdiri di kiri layar, jari Fx
// menekan sudut bawah-kanan tombol ACCEPT tanpa menutupi teks.
const S9a = (f: number) => dolly([0.2, 1.6, 3.0], [0, 1.3, 0.5], pushK(f, 1068, 0.002), { fov: 35 });
const S9b = (f: number) => dolly([-1.2, 1.75, 3.2], [-1.2, 1.7, -2.9], pushK(f, 1139, 0.001), { fov: 46 });
// S10a: close-up krayon hijau di telapak tangan Mikey — lurus dari selatan.
// Cut f=1310 (S10b): wide dinding utara — Mikey menggambar coretan hijau di
// dinding, Kate tangan di pinggul, kesal.
const S10a = (f: number) => dolly([0.8, 1.5, 2.6], [0, 1.1, 0.6], pushK(f, 1221, 0.002), { fov: 35 });
const S10b = (f: number) => dolly([1.5, 1.8, 3.5], [-2.0, 1.5, -2.9], pushK(f, 1310, 0.0012), { fov: 40 });
// S11a: kotak kedua dibuka — QA fix: kamera lama terlalu dekat (jarak ~2.4 m)
// sehingga Mikey keluar frame kiri & Kate terpotong kanan; hanya kotak yang
// kelihatan. Kini medium dari tenggara, JAUH (z 5.0) + fov 46: kotak +
// Mikey (cast: x 0.0) + Kate utuh. Cut f=1478 (S11b): QA fix yang sama —
// medium Sarah berdiri dalam cahaya, bingung, Mikey + Kate menatap dari
// samping (cast: posisi merapat) — ketiganya utuh. Cut f=1550 (S11c): QA fix:
// kamera lama berjarak 0.9 m sehingga wajah Sarah terpotong di semua sisi.
// Kini medium close-up dari 2.5 m: kepala UTUH (rambut + dagu + bahu) +
// ekspresi BINGUNG (cast: "confused", tanpa mata spiral).
const S11a = (f: number) => dolly([1.6, 1.7, 5.0], [0.7, 0.9, 0.7], pushK(f, 1424, 0.001), { fov: 46 });
const S11b = (f: number) => dolly([0.6, 1.7, 6.0], [0.6, 1.15, 0.5], pushK(f, 1478, 0.001), { fov: 44 });
const S11c = (f: number) => dolly([0.9, 1.6, 3.8], [0.9, 1.45, 0.9], pushK(f, 1550, 0.0015), { fov: 38 });
// S12a: pagi — close-up tulisan di dinding "Thank you for the night —
// Sarah" (HARUS terbaca). Cut f=1738 (S12b): close-up wajah Kate MARAH.
const S12a = (f: number) => dolly([0.9, 1.8, -0.2], [0.9, 1.7, -2.9], pushK(f, 1613, 0.0015), { fov: 35 });
const S12b = (f: number) => dolly([0.6, 1.6, 2.8], [0.6, 1.35, 0.6], pushK(f, 1738, 0.002), { fov: 35 });
// S13a: Mikey BERJALAN KELUAR pintu — side tracking dari selatan, kamera
// mengikuti posisinya (exitPos): meja + lantai FOREGROUND, Mikey berjalan
// MIDGROUND (posisi BENAR-BENAR berpindah), pintu terbuka + dinding utara
// BACKGROUND. Cut f=1918 (QA fix: dulu 1900 — tepat saat Mikey sampai pintu,
// sehingga still f1900 hanya ruangan kosong; kini tracking berlanjut sampai
// dia benar-benar di pintu) ke S13b: wide ruangan kosong, pintu terbuka terang.
const S13a = (f: number) => {
  const e = exitPos(f);
  return dolly([e.x + 0.3, 1.7, 4.2], [e.x, 1.15, -0.8], pushK(f, 1774, 0.001), { fov: 40 });
};
const S13b = (f: number) => dolly([0, 2.0, 6.0], [0, 1.0, -1.0], pushK(f, 1918, 0.001), { fov: 46 });
// S14: end card — medium lurus dari selatan: lantai FOREGROUND, Mikey + Kate
// + Sarah tersenyum ke kamera MIDGROUND, dinding utara BACKGROUND. End card
// visual (SUBSCRIBE/Like/Share) dari f=1930, di bawah supaya tidak menutupi
// wajah.
// QA fix Video 77 (5 Des 2026): kamera lama (z=4,6, fov 40, look x=0) hanya
// menampung setengah-lebar ~0,85 m — Mikey terpotong tepi kiri, Sarah di luar
// frame kanan, cuma Kate yang utuh di still s14endcard. Perbaikan: kamera
// mundur ke z=5,6 + fov 46 + look x=0,2 (tengah trio) + push-in diperlambat
// (0,0015 -> 0,0005/f, supaya trio tidak ter-zoom keluar di frame akhir).
const S14a = (f: number) => dolly([0.2, 1.7, 5.6], [0.2, 1.2, 0.4], pushK(f, 1930, 0.0005), { fov: 46 });

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 60, cut: true, s: S1b },
  ],
  2: [{ f: 123, s: S2a }],
  3: [
    { f: 203, s: S3a },
    { f: 244, cut: true, s: S3b },
    { f: 264, cut: true, s: S3c },
  ],
  4: [{ f: 334, s: S4a }],
  5: [
    { f: 432, s: S5a },
    { f: 504, cut: true, s: S5b },
  ],
  6: [
    { f: 580, s: S6a },
    { f: 672, cut: true, s: S6b },
  ],
  7: [
    { f: 765, s: S7a },
    { f: 856, cut: true, s: S7b },
  ],
  8: [
    { f: 940, s: S8a },
    { f: 998, cut: true, s: S8b },
    { f: 1052, cut: true, s: S8c },
  ],
  9: [
    { f: 1068, s: S9a },
    { f: 1139, cut: true, s: S9b },
  ],
  10: [
    { f: 1221, s: S10a },
    { f: 1310, cut: true, s: S10b },
  ],
  11: [
    { f: 1424, s: S11a },
    { f: 1478, cut: true, s: S11b },
    { f: 1550, cut: true, s: S11c },
  ],
  12: [
    { f: 1613, s: S12a },
    { f: 1738, cut: true, s: S12b },
  ],
  13: [
    { f: 1774, s: S13a },
    { f: 1918, cut: true, s: S13b },
  ],
  14: [{ f: 1930, s: S14a }],
};

// No impact kick in this video (the step on Jimmy is a small soft beat, not a
// hard impact); keep the camera smooth — skill TANPA GLITCH/GETAR.
export const kickAt = (_t: number) => 0;
export const camAt = (id: number, f: number): Cam => run(CAMS[id], f);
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
void T;
