// Timeline of the Burglar Who Only Moved Furniture short — "A man snuck into
// a family's house every night — and moved every single thing one inch to the
// left." (Video 72, Global, True Toon Tales; Ricks Clips #131, "The Burglar Who
// Only Moved Furniture" — VERSI KITA, mengikuti aslinya SEDEKAT MUNGKIN per
// perintah Kondo 4 Des 2026 "harus mirip sekali").
// Vertical 9:16, 720x1280, 30 fps, 1939 frames (64.63 s voice NoSugar speed 135,
// words.json: ~/workspace/cartoon-shorts-10/burglar-furniture/voice/words.json,
// 254 words, last word "day." ends 64.26 s; pace 3.93 kata/dtk, DALAM gate).
// Naskah: 12 kalimat, 3 beat SAMA dengan aslinya: gangguan 0-24 dtk (kalimat
// 1-4), eskalasi + ayah berkemah 24-45 dtk (kalimat 5-8), penjualan + twist +
// CTA 45-64.6 dtk (kalimat 9-12).
// Shots timed to the voice words; camera grammar = REFERENSI Ricks Clips:
// mostly STATIS per shot + slow push-in halus + HARD CUT (tanpa dissolve).
// Gerakan kamera pro dipakai HEMAT, hanya untuk beat yang butuh. Every visual
// reaction lands 0-3 frames before its word. NO camera shake anywhere (skill
// TANPA GLITCH/TANPA GETAR).
//
// WORLD LAYOUT (metres, y=0 ground) — see build.ts. One suburban house, built
// as theatre sets (open toward the camera, no ceilings):
// - EXTERIOR: main house front wall z=-9.5 (house body z -16.5..-9.5, x -6..6,
//   custom facade, NOT house() — the S1 look target IS the window, and
//   house()'s inTheWay cull would delete a house whose facade the ray hits);
//   front yard z -9.5..-2, street z -2..2, sidewalk z 2..3, open lawn strip
//   z 3..6 (S1 + S8b cameras stand here). Neighbour houses x +/-16 (house()).
//   FOR SALE sign (4.5,0,-6) — visible from S8 on (world.ts toggles it).
// - LIVING ROOM set: x -5..5, z 7..15. Sofa home (0,0,8.2) against the north
//   wall (z=7), facing +z (the camera). Rug (0,0,10.5), coffee table (0,0,10.8),
//   TV on the north wall, front door on the east wall (x=5, z=11).
// - KITCHEN set: x 8..14, z 7..15. Fridge (13.2,0,8.2) BLOCKING the back door
//   on the east wall (x=14, z=8.5). Table (11,0,11).
// - BEDROOM set: x -14..-8, z 7..15. Bed (-11,0,8.0) pressed against the north
//   wall (z=7). Dresser, nightstand + lamp.
// - DAUGHTER'S ROOM set: x 8..14, z 17..23. Bed (9.8,0,18.2); wall clock on
//   the north wall (12.5,1.7,17.15) showing 3:00; warm night lamp.
// Camera safety: no tall prop within 5 m of any camera path — enforced in
// world.ts (camClear) and verified by check-clearance.py.
//
// ANGLE 3D DARI SEGALA ARAH (Kondo, 4 Des 2026): tiap shot foreground +
// midground + background jelas, arah kamera BERVARIASI, jangan dua shot
// berurutan dari sudut sama. S1 low / S2 3/4 SE / S3 wide SW high / S4 OTS-style
// 3/4 SE / S5a CU SW low / S5b high angle SE / S6 CU S low / S7a wide S low /
// S7b 3/4 SW / S8a wide high S + S8b exterior low / S9a 3/4 SW / S9b CU push /
// S10 medium S.
//
// SCRIPT.md: 10 shot — S1 hook malam hujan penyusup masuk jendela; S2 pagi
// ruang tamu ayah bingung; S3 dapur kulkas menghalangi pintu belakang; S4
// polisi di pintu depan tertawa; S5 malam kunci pintu/jendela -> pagi tempat
// tidur menempel dinding; S6 kamar anak jam 3 pagi; S7 ayah berkemah di sofa
// dengan pemukul baseball + headlamp -> pagi sofa bergeser 1 inci dengan ayah
// masih di atasnya; S8 sofa setengah melintasi ruang tamu + keluarga mengepak
// kardus + papan FOR SALE; S9 twist pembeli = penyusup memegang SATU kunci;
// S10 end card penyusup bersantai di sofa bersama kucing.
// Code splits S5 and S7 into a/b shots because the LIGHT changes (night ->
// morning) and world.ts lights per shot: S5a night / S5b day, S7a night /
// S7b day. S8 and S9 keep one shot id each with an internal camera cut.
// "The Burglar Who Only Moved Furniture" = CERITA sebagaimana diceritakan
// Ricks Clips — BUKAN fakta sejarah terverifikasi dengan nama/lokasi/tanggal.
// Karakter TETAP stickman 2D (kepala bulat putih besar), dunia rumah suburbia
// hangat bertekstur, karakter flat vs latar painterly (split referensi).
//
// RIG CHECK (every script action: BISA, or "Stage it as"):
// - "snuck into a house... moved every single thing one inch" -> burglar at
//   the window (S1, side push pose) + the SOFA SLIDES on screen (sofaAt:
//   0 -> -0.35 m across S7b, -0.35 -> -2.6 m across S8a) — BISA (the sofa is
//   a real 3D group moved per frame in world.ts; the slide is slow and smooth).
// - "who measures their couch?" -> dad stares at the sofa, mom shrugs — BISA
//   (stand + headTilt + wave shrug).
// - "the fridge was blocking the back door" -> fridge built IN FRONT of the
//   back door (build.ts, static) + dad scratching his head — BISA.
// - "The officer looked at the couch, then at the dad, and said..." -> OTS-style
//   3/4 two-shot; officer "laugh" expr, dad "nervous" — BISA (look + expr swap
//   0-3 f before "laughed").
// - "locking every door and window at night" -> CU hand turning a key in the
//   front-door lock (Fx card, key rotates 90 deg) — BISA (Fx + rotation).
// - "the bed was pressed up against the wall" -> bed built against the wall +
//   high angle showing the gap on the other side — BISA (static set + camera).
// - "she heard something sliding across the floor at three in the morning" ->
//   daughter sits up in bed listening (headTilt, "shock"), wall clock 3:00 —
//   BISA (sit + clock texture with hands at 3:00).
// - "the dad camped out on the couch with a baseball bat" -> dad WALKS to the
//   sofa (walk cycle, bat in hand), SITS, falls asleep; then the burglar
//   PUSHES the sofa from the side (bodySide "push" rig: braced lunge, lean
//   14 deg, both hands locked on the sofa arm, body shuffling west WITH the
//   sofa) while dad sleeps — the push is shown WITH full contact, the mystery
//   stays (dad is asleep, so he never catches him) — BISA (push rig + sofaAt).
// - "the couch had moved one inch to the left. With him still on it." -> the
//   sofa slides -0.35 m with dad ASLEEP on it (dad's card follows sofaAt) —
//   BISA (dad position = sofa position; the slide is the joke, exaggerated
//   from 1 inch to a readable 0.35 m with tape marks on the floor showing
//   where the sofa used to be).
// - "the couch was halfway across the living room" -> sofa at -2.6 m + family
//   packing cardboard boxes (boxes group visible only in S8) — BISA.
// - "the buyer was him... kept one key" -> burglar in a DAY SUIT (grey, no
//   cap) signing a paper at the coffee table, then CU: ONE brass key in his
//   open palm (Fx card, big and readable) — BISA (outfit swap on cut + Fx).
// - CTA voice over end card — BISA (end card overlay from ENDCARD_START).
//
// TABEL KONTINUITAS (every change happens ON SCREEN in the named setup):
// - Penyusup: black hoodie + black cap at the window (S1) -> day suit, no cap,
//   signing papers (S9a) -> lounging on the sofa, smug, with the cat (S10).
//   Same face everywhere; the outfit change happens on the S8->S9 cut.
// - Ayah: pajamas + moustache everywhere. Confused (S2) -> scratching head
//   (S3) -> embarrassed (S4) -> locking (S5a, hands only) -> by the bed (S5b)
//   -> camping on the sofa (S7a) -> asleep on the sliding sofa (S7b) ->
//   packing boxes (S8a).
// - Sofa: home (0, 8.2) S1-S7a1 -> slides to -0.35 across the night push
//   (S7a2-S7b, dad asleep on it) -> slides to -2.6 across S8a (halfway across
//   the room) -> stays -2.6 (S9/S10).
// - Kulkas: always blocking the back door (built that way, S3).
// - Tempat tidur: always pressed against the north wall (built that way, S5b).
// - Kunci: in the door lock (S5a) -> ONE key in the burglar's open palm (S9b).
// - Papan FOR SALE: appears S8b (world.ts toggles it visible from S8 on).
// - Kucing: only S10, on the sofa arm next to the burglar.
// - Sky: night rain (S1, S5a, S6, S7a) -> day (S2-S4, S5b, S7b-S10). The sun
//   does not jump mid-shot; light changes only on cuts.
export const FPS = 30;
export const TOTAL = 1939; // 64.63 s voice (64.608 s); end card overlays from f 1830
export const D0 = 0; // ground (m)
export const ENDCARD_START = 1830; // "Subscribe," 61.0 s: Subscribe + Like + Share (visual only)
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
 *  explicit headTilt nod in cast.ts). Push mode (bodySide "push") is the
 *  braced-lunge rig for shoving heavy furniture: lean 14 deg * pose, both
 *  hands locked on the target, body shuffling with the load. */
export const walkPhase = (t: number, speed: number, offset = 0) => t * 4 * speed + offset;
/** the burglar starts pushing the sofa while dad sleeps (S7a2, night) */
export const PUSH_START = 1145;
export const PUSH_END = 1268;

// ---------------- world layout constants (metres; shared by build/cast/world) ----------------
export const SOFA_HOME: V3 = [0, 0, 8.2]; // sofa home position (living room, against north wall)
export const LIVING: [number, number, number, number] = [-5, 7, 5, 15]; // x0,z0,x1,z1
export const KITCHEN: [number, number, number, number] = [8, 7, 14, 15];
export const BEDROOM: [number, number, number, number] = [-14, 7, -8, 15];
export const DAUGHTER: [number, number, number, number] = [8, 17, 14, 23];
export const FRIDGE_POS: V3 = [13.2, 0, 8.2];
export const BED_POS: V3 = [-11, 0, 8.0];
export const KIDBED_POS: V3 = [9.8, 0, 18.2];
export const CLOCK_POS: V3 = [12.5, 1.7, 17.15];
export const SIGN_POS: V3 = [4.5, 0, -6];
export const WINDOW_POS: V3 = [1.25, 0, -9.0]; // burglar's window (exterior front wall)

// ---------------- story beats (frames at 30 fps, from words.json) ----------------
export const LEFT_END = 147;    // "left." 4.90 s — hook line ends, S1 -> S2
export const COUCH_Q = 263;     // "couch?" 8.76 s — "who measures their couch?"
export const FRIDGE = 322;      // "fridge" 10.74 s — the fridge is named
export const MIND = 427;        // "mind." 14.22 s — "losing his mind."
export const POLICE = 468;      // "police." 15.60 s — they called the police
export const LAUGHED = 667;     // "laughed" 22.24 s — the officer laughed
export const LOCKING = 736;     // "locking" 24.52 s — locking every door
export const BED = 897;         // "bed" 29.88 s — the bed is named
export const WALL = 934;        // "wall." 31.12 s — bed pressed against the wall
export const THREE_AM = 1039;   // "three" 34.62 s — three in the morning
export const BAT = 1129;        // "bat," 37.64 s — baseball bat
export const WOKE = 1208;       // "He" 40.26 s — "He woke up the next morning"
export const MOVED = 1265;      // "moved" 42.18 s — the couch had moved
export const HALFWAY = 1397;    // "halfway" 46.58 s — halfway across the room
export const SOLD = 1499;       // "sold" 49.98 s — they sold the house
export const BUYER = 1561;      // "buyer" 52.02 s — the buyer was him
export const KEY = 1691;        // "key." 56.36 s — kept one key
export const HALF_PRICE = 1816; // "price." 60.52 s — half the price
export const SUBSCRIBE = 1830;  // "Subscribe," 61.0 s — CTA voice starts
export const DAY_END = 1928;    // "day." 64.26 s — last word

// ---------------- beat boundaries (frames) ----------------
// Beat 1 gangguan 0-724 | Beat 2 eskalasi + ayah berkemah 724-1351 |
// Beat 3 penjualan + twist + CTA 1351-1939 | End card overlay 1830-1939
// (SCRIPT.md: beat 1 0-23 dtk, beat 2 23-43 dtk, beat 3 43-62 dtk)

// ---------------- animated world state (0..1, no pop-in anywhere) ----------------
/** no white flash in this video (no explosion, no lightning) */
export const FLASHES: number[] = [];
export const flashAt = (_f: number): number => 0;
/** the sofa slide: home x=0 -> -0.35 m across the night push (PUSH_START-1268,
 *  the burglar shoves while dad sleeps — the slide IS the joke) -> -2.6 m
 *  across S8a (1351-1420, "halfway across the living room"). Smooth both
 *  ways, never a pop. 1 inch in the story is exaggerated to a readable
 *  0.35 m + tape marks on the floor. */
export const sofaX = (f: number): number => {
  if (f < PUSH_START) return 0;
  if (f < PUSH_END) return -0.35 * smooth((f - PUSH_START) / (PUSH_END - PUSH_START));
  if (f < 1351) return -0.35;
  if (f < 1420) return -0.35 - 2.25 * smooth((f - 1351) / 69);
  return -2.6;
};
/** the sofa's x position + fixed z + slight yaw once it is halfway across */
export const sofaAt = (f: number): { x: number; z: number; yaw: number } => ({
  x: SOFA_HOME[0] + sofaX(f), z: SOFA_HOME[2], yaw: f >= 1420 ? 0.05 : 0,
});
/** the key turning in the front-door lock (S5a): 0 (key in) .. 1 (turned 90 deg),
 *  turns 736-760, right on "locking" (736). */
export const lockAt = (f: number): number => {
  if (f < 736) return 0;
  if (f < 760) return smooth((f - 736) / 24);
  return 1;
};
/** the rain falls (S1 only): streak group drifts down, wraps every 0.5 m */
export const rainDrop = (f: number): number => -((f * 0.15) % 0.5);

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night" | "silver";
export type Crowd = "hook" | "living" | "kitchen" | "police" | "lock" | "bedroom" | "daughter" | "camp" | "wake" | "moving" | "twist" | "endcard";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 147, light: "night", crowd: "hook", tau: (t) => t },      // S1 HOOK: malam hujan, penyusup masuk jendela — low angle
  { id: 2, a: 147, b: 281, light: "day", crowd: "living", tau: (t) => t },    // S2 pagi: ayah bingung menatap sofa, ibu shrug — 3/4 SE
  { id: 3, a: 281, b: 441, light: "day", crowd: "kitchen", tau: (t) => t },   // S3 dapur: kulkas menghalangi pintu belakang — wide SW high
  { id: 4, a: 441, b: 724, light: "day", crowd: "police", tau: (t) => t },    // S4 polisi di pintu depan tertawa — OTS-style 3/4
  { id: 5, a: 724, b: 790, light: "night", crowd: "lock", tau: (t) => t },    // S5a malam: close-up tangan mengunci pintu — CU SW low
  { id: 6, a: 790, b: 953, light: "day", crowd: "bedroom", tau: (t) => t },   // S5b pagi: tempat tidur menempel dinding — high angle SE
  { id: 7, a: 953, b: 1072, light: "night", crowd: "daughter", tau: (t) => t }, // S6 kamar anak jam 3 pagi — CU S low, lampu hangat
  { id: 8, a: 1072, b: 1208, light: "night", crowd: "camp", tau: (t) => t },  // S7a malam: ayah berkemah di sofa + bat + headlamp — wide S low
  { id: 9, a: 1208, b: 1351, light: "day", crowd: "wake", tau: (t) => t },    // S7b pagi: sofa bergeser, ayah masih di atasnya — 3/4 SW
  { id: 10, a: 1351, b: 1496, light: "day", crowd: "moving", tau: (t) => t }, // S8 sofa setengah melintasi ruang + kardus + FOR SALE — wide high + exterior cut
  { id: 11, a: 1496, b: 1830, light: "day", crowd: "twist", tau: (t) => t },  // S9 twist: pembeli = penyusup + SATU kunci — 3/4 SW + CU key cut
  { id: 12, a: 1830, b: TOTAL, light: "day", crowd: "endcard", tau: (t) => t }, // S10 end card: penyusup santai di sofa + kucing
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
// S1 hook — CAM29 low angle: kamera rendah (y=0,7) di jalan menatap ke atas ke
// jendela; trotoar + pagar FOREGROUND, penyusup + fasad rumah MIDGROUND, rumah
// tetangga + pohon + langit malam BACKGROUND. Hujan + penyusup BESAR di tengah.
// Cut f=90 (S1b): CLOSE-UP jendela — penyusup BESAR menatap kamera (60%+
// tinggi frame), tangan bersarung di kusen; jendela + tirai BACKGROUND.
// (Stills QA: wide saja membuat penyusup terlalu kecil untuk hook 1-3 dtk.)
const S1b = (f: number) => dolly([1.25, 1.6, -5.2], [1.25, 1.7, -9.5], pushK(f, 90, 0.002), { fov: 35 });
const S1a = (f: number) => dolly([0, 0.7, 4.5], [1.25, 2.0, -9.5], pushK(f, 0, 0.0022), { fov: 46 });
// S2: ruang tamu pagi — 3/4 dari tenggara: meja kopi + karpet FOREGROUND,
// ayah + ibu MIDGROUND, sofa + dinding belakang + jendela BACKGROUND.
const S2a = (f: number) => dolly([3.8, 1.9, 16.5], [-0.2, 1.2, 8.8], pushK(f, 147, 0.0015), { fov: 40 });
// S3: dapur — wide dari barat-daya, sedikit tinggi: meja dapur FOREGROUND,
// ayah MIDGROUND, kulkas + pintu belakang BACKGROUND.
const S3a = (f: number) => dolly([8.8, 2.2, 15.8], [12.6, 1.5, 8.8], pushK(f, 281, 0.0015), { fov: 40 });
// S4: polisi di pintu depan — OTS-style 3/4: polisi di tepi kanan FOREGROUND
// (besar), ayah MIDGROUND di dekat sofa, sofa + dinding BACKGROUND. Polisi
// tertawa (ekspresi "laugh" dari LAUGHED), ayah malu ("nervous").
const S4a = (f: number) => dolly([3.4, 1.9, 14.2], [-0.6, 1.25, 9.0], pushK(f, 441, 0.0015), { fov: 38 });
// S5a: close-up mengunci pintu — 3/4 rendah dari barat-daya: kusen pintu
// FOREGROUND, tangan + kunci MIDGROUND, ayah + dinding BACKGROUND. Kunci
// berputar 90° tepat di "locking" (lockAt, story.ts).
const S5a = (f: number) => dolly([3.0, 1.5, 12.6], [4.9, 1.25, 11.0], pushK(f, 724, 0.002), { fov: 40 });
// S5b: kamar tidur pagi — CAM30 high angle dari tenggara (~3,4 m, turun ~40°):
// karpet + nakas FOREGROUND, tempat tidur menempel dinding MIDGROUND,
// jendela + dinding BACKGROUND. Celah di sisi lain tempat tidur kelihatan.
const S5b = (f: number) => dolly([-8.6, 3.4, 14.6], [-11.5, 0.7, 8.6], pushK(f, 790, 0.001), { fov: 40 });
// S6: kamar anak jam 3 pagi — close-up lurus dari selatan, rendah: kaki
// tempat tidur + mainan FOREGROUND, anak duduk mendengarkan MIDGROUND, jam
// dinding 3:00 + lampu hangat BACKGROUND.
// FIX 4 Des 2026 (verifikasi render run 47341198356): kamera lama menatap
// (10.2, 1.05, 18.0) sementara anak duduk di (9.8, 0.5, 18.9) — wajahnya
// terpotong tepi kiri sepanjang shot + jam 3:00 (x=12.5) di luar frame.
// Kamera digeser -0.4 m di x + tatap ke posisi anak; jam dipindah ke x=10.6
// (build.ts) supaya masuk frame di belakang kepalanya.
const S6a = (f: number) => dolly([10.6, 1.5, 22.4], [9.8, 1.05, 18.9], pushK(f, 953, 0.002), { fov: 38 });
// S7a: ayah berkemah — wide dari selatan, sedikit rendah: karpet + meja kopi
// FOREGROUND, ayah di sofa + pemukul + headlamp MIDGROUND, dinding + lampu
// BACKGROUND. Gelap malam, headlamp menyala. Cut f=1145 (S7a2): ayah SUDAH
// TERTIDUR + penyusup mendorong sofa dari sisi timur — 3/4 dari timur, push
// rig (lean + tangan di lengan sofa), sofa mulai bergeser.
const S7a = (f: number) => dolly([0, 1.6, 17.5], [0, 1.0, 8.4], pushK(f, 1072, 0.0012), { fov: 42 });
// FIX 4 Des 2026 (verifikasi render run 47341198356): kamera lama menatap
// (-0.6, 0.9, 8.3) sementara penyusup mendorong di x≈+1.1 — dia di luar
// tepi kanan frame (hanya secuil kepala kelihatan), padahal komentar kode
// bilang "the push is fully visible". Tatap digeser ke x=0.4 + kamera +0.6 m
// ke timur supaya ayah (x≈0) DAN penyusup (x≈+1.1) sama-sama masuk frame.
const S7a2 = (f: number) => dolly([4.8, 1.6, 12.5], [0.4, 0.9, 8.3], pushK(f, 1145, 0.0015), { fov: 40 });
// S7b: pagi, sofa bergeser — 3/4 dari barat-daya, medium: karpet FOREGROUND,
// ayah terbangun di sofa yang bergeser + tanda selotip di lantai MIDGROUND,
// dinding BACKGROUND. Geser sofa 0 -> -0,35 m terjadi di awal shot ini.
// Cut f=1268 (S7b2): INSERT close-up rendah — kaki sofa + selotip penanda
// di lantai (mekanisme cerita: sofa SUDAH bergeser, selotip menandai posisi
// lama) — karpet FOREGROUND, kaki sofa + selotip MIDGROUND, kaki ayah +
// dasar sofa BACKGROUND.
const S7b = (f: number) => dolly([-3.6, 1.9, 15.8], [-0.3, 1.0, 8.4], pushK(f, 1208, 0.0018), { fov: 40 });
const S7b2 = (f: number) => dolly([-2.0, 0.4, 11.2], [-1.2, 0.2, 8.3], pushK(f, 1268, 0.001), { fov: 38 });
// S8a: sofa setengah melintasi ruang — wide high dari selatan: kardus
// FOREGROUND, keluarga mengepak MIDGROUND, sofa di tengah ruang + dinding
// BACKGROUND. S8b cut f=1420: eksterior low angle — halaman + papan FOR SALE
// FOREGROUND, rumah MIDGROUND, jalan + pohon BACKGROUND.
const S8a = (f: number) => dolly([0, 2.6, 18.5], [-0.5, 1.0, 9.0], pushK(f, 1351, 0.001), { fov: 42 });
const S8b = (f: number) => dolly([1.5, 1.2, 3.5], [4.5, 1.1, -6.0], pushK(f, 1420, 0.0015), { fov: 46 });
// S9a: twist — 3/4 dari barat-daya: meja kopi + kertas FOREGROUND, penyusup
// bersetelan siang hari menandatangani MIDGROUND, keluarga menonton
// BACKGROUND. S9b cut f=1592 ("You see..."): close-up push ke telapak tangan
// terbuka dengan SATU kunci kuningan — kunci HARUS terbaca dalam 1 detik.
const S9a = (f: number) => dolly([3.6, 1.9, 15.6], [-0.2, 1.05, 9.8], pushK(f, 1496, 0.0015), { fov: 40 });
const S9b = (f: number) => dolly([1.0, 1.7, 12.5], [0, 1.1, 9.9], pushK(f, 1592, 0.0018), { fov: 35 });
// S10: end card — medium lurus dari selatan: karpet FOREGROUND, penyusup
// bersantai di sofa + kucing di lengan sofa MIDGROUND, dinding + lampu
// BACKGROUND. End card visual (SUBSCRIBE/Like/Share) dari f=1830, di bawah
// supaya tidak menutupi wajah.
// FIX 4 Des 2026 (verifikasi render run 47341198356): kamera lama menatap
// (0, 1.05, 8.4) — posisi AWAL sofa — sementara sofa sudah bergeser ke
// x=-2.6 (sofaAt) sehingga end card menampilkan RUANG KOSONG (penyusup +
// kucing di luar tepi kiri). Kamera digeser ke x=-1.7 (tengah antara
// penyusup x=-2.6 dan kucing x=-1.35, +0.3 m ke timur dari -2.0 supaya
// sinar pandang berjarak >=1,0 m dari kursi lengan di x -4,1..-2,9).
const S10a = (f: number) => dolly([-1.7, 1.7, 14.8], [-1.7, 1.05, 8.4], pushK(f, 1830, 0.0015), { fov: 40 });

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 90, cut: true, s: S1b },
  ],
  2: [{ f: 147, s: S2a }],
  3: [{ f: 281, s: S3a }],
  4: [{ f: 441, s: S4a }],
  5: [{ f: 724, s: S5a }],
  6: [{ f: 790, s: S5b }],
  7: [{ f: 953, s: S6a }],
  8: [
    { f: 1072, s: S7a },
    { f: 1145, cut: true, s: S7a2 },
  ],
  9: [
    { f: 1208, s: S7b },
    { f: 1268, cut: true, s: S7b2 },
  ],
  10: [
    { f: 1351, s: S8a },
    { f: 1420, cut: true, s: S8b },
  ],
  11: [
    { f: 1496, s: S9a },
    { f: 1592, cut: true, s: S9b },
  ],
  12: [{ f: 1830, s: S10a }],
};

// No impact kick in this video (nothing hits the ground hard); the sofa slide
// is slow and smooth on purpose. kickAt stays 0 — skill TANPA GLITCH/GETAR.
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
