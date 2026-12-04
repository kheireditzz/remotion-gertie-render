// Timeline of the Ngurah Rai short — "96 Orang Melawan 2.000 Tentara — Mereka
// Memilih Mati Daripada Menyerah." (Video 66, versi Indo, True Toon Tales).
// Vertical 9:16, 720x1280, 30 fps, 2419 frames (80.63 s voice Conor ID speed 158,
// words.json: ~/cartoon-shorts-10/ngurah-rai/voice-indo/words.json,
// 230 heard words, last word ends 80.32 s).
// Shots timed to the voice words; camera grammar from the bridge short: continuous
// slow push-ins (creeping holds), smootherstep glides 24-32 f, big reframes are cuts,
// NO camera shake anywhere except ONE deliberate bomb-impact kick (7 f),
// no hand-held float, no whip-pans. Every visual reaction lands 0-3 frames
// before its word.
//
// WORLD LAYOUT (metres, y=0 ground, road along +x):
// - Desa Marga: x -80..120, dirt road centreline z=0; houses (Balinese, tile
//   roofs) along the south side z=-12..-30; pura gate at (-30,0,-8); village
//   square + flag pole at (4,0,8); monument at (34,0,-30).
// - Cornfield (the battlefield): x -50..90, z 12..55; rows of tall corn.
// - Gunung Agung: big cone at (-320,0,-260), visible in wide shots.
// - Dutch column: enters from the east (x=118) along the road, advances west.
// - Bomber B-25: flies west->east over the cornfield (z=25, y=55), drops bombs
//   at f1264; explosion f1284 in the cornfield at (-8,0,25).
// - Candle (explanation analogy): on a stone at the monument base (34,0.9,-28).
// - Airliner (consequence: the airport bears his name): flies over in S7b.
// Camera safety (Video 17 lesson): no tall prop within 5 m of any camera path —
// enforced in world.ts (camClear) and verified by check-clearance.py.
//
// SCRIPT.md: 8 shot — S1 hook close-up wajah Rai teguh di ladang jagung; S2 desa
// Marga 1946 (rumah, kelapa, jagung, Agung); S3 Rai di depan 95 prajurit, sumpah
// puputan; S4 kolom Belanda mengepung; S5 pertempuran di ladang jagung + pembom;
// S6 senja: ladang sunyi, bendera masih berdiri, lilin; S7 monumen + bandara;
// S8 monumen + kerumunan + end card.
// "Puputan Margarana", "I Gusti Ngurah Rai", "Batalyon Ciung Wanara" = FAKTA
// sejarah (SCRIPT.md). Karakter TETAP stickman (perintah Kondo 3 Des 2026).
//
// RIG CHECK (every script action: BISA, or "Stage it as" — skill 3d-video-studio):
// - "berdiri di tengah ladang jagung, dikepung" -> Rai stands in the cornfield,
//   Dutch silhouettes at the far east edge — BISA (stand + distant column).
// - "memimpin Batalyon Ciung Wanara" -> Rai stands before rows of soldiers —
//   BISA (crowd billboards in rows).
// - "memerintahkan pasukannya bubar... tetap tinggal" -> soldiers step forward
//   one step as Rai points (march 1 step, then stand) — BISA (translate + stand).
// - "memilih puputan" -> Rai raises his rifle / points forward, soldiers raise
//   rifles — BISA (wave=1 arm up + rifle).
// - "tentara Belanda datang... mengepung dari segala arah" -> Dutch column
//   translates FORWARD along the road + a second group on the field edge —
//   BISA (march + forward translate, never in place).
// - "melawan dari balik rumpun jagung" -> soldiers fire from behind corn rows
//   (muzzle flash fx + recoil lean) — BISA (fx burst + headTilt).
// - "Tembakan pertama Belanda dipukul mundur" -> Dutch column falls BACK
//   (translate east) — BISA (dutchAt keys reverse).
// - "pesawat pembom datang — bom jatuh, ladang terbakar" -> B-25 translates
//   across the sky, bombs drop, white flash + smoke + impact kick — BISA
//   (bomberAt + bombAt + flashAt + smokeAt + KICKS).
// - "Sembilan puluh enam pejuang gugur" -> dusk field: a few fallen soldiers
//   (mode "fall"), the flag still standing, smoke lingering — BISA (fall mode).
// - "seperti lilin yang menyala sampai habis" -> close-up of a lit candle on
//   the monument stone, flame up — BISA (candle prop + flame fx).
// - "Bandara terbesar di Bali memakai namanya" -> airliner flies low over the
//   monument + crowd — BISA (jetAt translate across the sky).
// - "tidak pernah menyerah" -> crowd stands at the monument, flag waving —
//   BISA (stand + wave).
//
// TABEL KONTINUITAS (every change happens ON SCREEN in the named setup):
// - Rai: in the cornfield at dawn (S1 flash-forward) -> in the village square
//   (S2) -> before his soldiers (S3) -> among the corn, firing (S5) -> fallen
//   at dusk (S6, shown by the empty field + flag, not his body) -> remembered
//   at the monument (S7-S8, portrait statue, not the man).
// - the soldiers: rows before Rai (S3) -> firing from the corn (S5) -> a few
//   fallen at dusk (S6) -> honoured at the monument (S7-S8, as the crowd).
// - the Dutch: far east (S1b silhouettes) -> advancing column (S4) -> pushed
//   back (S5a) -> bombing (S5c/d) -> holding at the field edge at dusk (S6a).
// - the cornfield: green rows (S1-S4) -> battle + muzzle flashes (S5) ->
//   scorched + smoking (S5d-S6) -> golden dusk, quiet (S6-S7).
// - sky: morning day (S1-S5) -> golden dusk (S6-S8); the bomber crosses once.
export const FPS = 30;
export const TOTAL = 2419; // 80.63 s voice (80.62 s); end card overlays the last 5 s
export const D0 = 0; // ground (m)
export const ROAD_Z = 0; // village road centreline
export const CORN_X0 = -50; // cornfield west edge
export const CORN_X1 = 90; // cornfield east edge
export const MONUMENT_X = 34; // Margarana monument centre
export const FLAG_X = 4; // village flag pole
export const ENDCARD_START = 2269; // last 5 s: Subscribe + Like + Share (visual only)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- story beats (frames at 30 fps, from words.json) ----------------
export const HOOK_END = 99;       // hook sentence ends ~3.26 s ("-1946," — Whisper merged "menyerah")
export const YEAR = 148;          // "Tahun" 4.94 s — start of the setting
export const RAI_NAMED = 366;     // "Igusti" 12.20 s — I Gusti Ngurah Rai named
export const BATTALION = 414;     // "batalion" 13.78 s — Batalyon Ciung Wanara
export const ORDER = 453;         // "Murah Rai sudah..." 15.10 s — start of action 1
export const STAYED = 545;        // "95" 18.18 s — ninety-five stayed with him
export const PUPUTAN = 620;       // "puputan," 20.66 s — they chose puputan
export const MORNING = 726;       // "Pagi" 24.20 s — the morning of 20 November 1946
export const EIGHT = 813;         // "delapan," 27.10 s — eight o'clock
export const TWO_THOUSAND = 896;  // "Dua" 29.86 s — two thousand soldiers
export const ENCIRCLE = 992;      // "mengepung" 33.08 s — surrounding the field
export const FIGHT = 1051;        // "Pasukan" 35.04 s — Rai's men fight back
export const FIRST_SHOT = 1118;   // "tembakan" 37.28 s — the first shots are beaten back
export const BOMBER = 1210;       // "pesawat" 40.32 s — the bomber from Makassar
export const BOMBS = 1264;        // "Bomjatu," 42.12 s — bombs fall (release)
export const EXPLOSION = 1284;    // bombs hit the cornfield (~42.8 s) — flash + kick
export const BURNING = 1292;      // "terbakar," 43.06 s — the field burns
export const FIVE_PM = 1349;      // "Jam" 44.96 s — five in the afternoon
export const FALLEN = 1409;       // "96" 46.98 s — ninety-six fighters fell
export const FOUR_HUNDRED = 1486; // "Empat" 49.52 s — four hundred Dutch also died
export const LUCKILY = 1567;      // "Untungnya," 52.22 s — their name never faded
export const UNLUCKILY = 1637;    // "Sayangnya," 54.58 s — not one of them came home (record scratch 0.4 s before, f 1625)
export const CANDLE = 1732;       // "Pemputan" 57.72 s — puputan is like a candle
export const LIGHT = 1751;        // "lilin" 58.36 s — the candle
export const SINCE = 1974;        // "Sejak" 65.80 s — since that day
export const AIRPORT = 2039;      // "Bandar" 67.96 s — the biggest airport in Bali
export const HERO = 2200;         // "pahlawan" 73.32 s — National Hero 1975
export const CALLBACK = 2259;     // "96" 75.30 s — ninety-six against two thousand
export const CTA = 2333;          // "Subscribe," 77.78 s — subscribe, like, share

// ---------------- beat boundaries (frames) ----------------
// Hook 0-148 | Setting 148-453 | Action 1 453-726 | Encirclement 726-1051 |
// Battle 1051-1349 | Dusk 1349-1732 | Explanation 1732-2259 | Monument 2259-2419 |
// End card overlay 2269-2419 (S8 in SCRIPT.md)

// ---------------- animated world state (0..1, no pop-in anywhere) ----------------
/** white flash at the bomb impact (EXPLOSION), decays over 10 f */
export const FLASHES: number[] = [EXPLOSION];
export const flashAt = (f: number): number => {
  if (f < EXPLOSION || f >= EXPLOSION + 10) return 0;
  return 0.85 * (1 - (f - EXPLOSION) / 10);
};
/** morning mist over the field (S4): thick at dawn, gone by the battle */
export const mistAt = (f: number): number => {
  if (f < MORNING) return 0;
  if (f < 900) return 0.55;
  if (f < FIGHT) return 0.55 * (1 - smooth((f - 900) / (FIGHT - 900)));
  return 0;
};
/** bomb smoke over the cornfield: rises at the explosion, lingers into dusk */
export const smokeAt = (f: number): number => {
  if (f < EXPLOSION) return 0;
  if (f < EXPLOSION + 30) return smooth((f - EXPLOSION) / 30);
  if (f < 1500) return 1;
  if (f < CANDLE) return 1 - 0.85 * smooth((f - 1500) / (CANDLE - 1500));
  return 0.15;
};
/** muzzle-flash flicker during the battle (S5): 4 f on, 8 f off — gunfire, not a bug */
export const muzzleAt = (f: number): number => {
  if (f < FIGHT || f >= BOMBS) return 0;
  const k = (f - FIGHT) % 12;
  return k < 4 ? 1 - k / 4 : 0;
};

// ---------------- the Dutch column ----------------
const lerpKeys = (keys: [number, number][], f: number): number => {
  let x = keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [f0, x0] = keys[i - 1], [f1, x1] = keys[i];
    if (f >= f0 && f <= f1) return x0 + (x1 - x0) * smooth((f - f0) / Math.max(1, f1 - f0));
    x = x1;
  }
  return x;
};
/** head of the Dutch column (x): advances from the east, pushed back at
 *  FIRST_SHOT, advances again after the bombing, holds at dusk. */
const DUTCH_X: [number, number][] = [
  [0, 118], [726, 118], [896, 105], [1051, 78], [1118, 88], [1264, 76], [1349, 64], [2419, 64],
];
export const dutchAt = (f: number): { x: number } => ({ x: lerpKeys(DUTCH_X, f) });

// ---------------- the B-25 bomber ----------------
export type BomberState = { x: number; y: number; z: number; visible: boolean };
export const bomberAt = (f: number): BomberState => {
  if (f < BOMBER || f >= 1400) return { x: 0, y: 55, z: 25, visible: false };
  const x = -120 + ((f - BOMBER) / (1349 - BOMBER)) * 260;
  return { x, y: 55, z: 25, visible: true };
};
/** the two bombs: released at BOMBS from the bomber, fall to the cornfield
 *  at (-8, 0, 25) by EXPLOSION, then gone (the smoke takes over). */
export type BombState = { x: number; y: number; z: number; visible: boolean };
export const bombAt = (f: number): BombState => {
  if (f < BOMBS || f >= EXPLOSION) return { x: 0, y: 0, z: 0, visible: false };
  const u = smooth((f - BOMBS) / (EXPLOSION - BOMBS));
  return { x: -19 + u * 11, y: 55 * (1 - u), z: 25, visible: true };
};

// ---------------- the airliner (consequence: the airport bears his name) ----------------
export const jetAt = (f: number): { x: number; y: number; z: number; visible: boolean } => {
  if (f < AIRPORT || f >= CALLBACK) return { x: 0, y: 40, z: -60, visible: false };
  const x = -150 + ((f - AIRPORT) / (CALLBACK - AIRPORT)) * 300;
  return { x, y: 42, z: -60, visible: true };
};

// ---------------- Rai's position ----------------
/** Rai: in the cornfield at dawn (S1 flash-forward) -> village square (S2) ->
 *  before his soldiers (S3) -> among the corn, firing (S5) -> fallen at dusk
 *  (S6: not shown as a body — the empty field + flag carry it) -> remembered
 *  (S7-S8: the monument, not the man). */
export const raiAt = (f: number): { x: number; y: number; z: number; fallen: boolean } => {
  if (f < 148) return { x: 0, y: 0, z: 20, fallen: false }; // S1: in the cornfield
  if (f < 453) return { x: 2, y: 0, z: 6, fallen: false }; // S2: village square
  if (f < 726) return { x: 0, y: 0, z: 21, fallen: false }; // S3: before his soldiers
  if (f < 1051) return { x: 0, y: 0, z: 21, fallen: false }; // S4: waiting in the corn
  if (f < 1349) return { x: 2, y: 0, z: 26, fallen: false }; // S5: firing from the corn
  return { x: 0, y: 0, z: 20, fallen: true }; // S6+: fallen — cast shows the field, not the body
};

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night" | "silver";
export type Crowd = "hook" | "setting" | "action" | "encircle" | "battle" | "dusk" | "explain" | "monument";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 148, light: "day", crowd: "hook", tau: (t) => t },       // hook: STOP SCROLL — Rai's resolute face in the cornfield, Dutch far behind
  { id: 2, a: 148, b: 453, light: "day", crowd: "setting", tau: (t) => t },  // setting: Desa Marga 1946 — houses, palms, corn, Agung
  { id: 3, a: 453, b: 726, light: "day", crowd: "action", tau: (t) => t },   // action 1: Rai before his 95 soldiers, the puputan oath
  { id: 4, a: 726, b: 1051, light: "day", crowd: "encircle", tau: (t) => t }, // encirclement: the Dutch column closes in from the east
  { id: 5, a: 1051, b: 1349, light: "day", crowd: "battle", tau: (t) => t },  // battle: cornfield firefight, then the bomber + the bombs
  { id: 6, a: 1349, b: 1732, light: "golden", crowd: "dusk", tau: (t) => t }, // dusk: the quiet field, the flag still standing, the candle
  { id: 7, a: 1732, b: 2259, light: "golden", crowd: "explain", tau: (t) => t }, // explanation: candle + monument + the airliner
  { id: 8, a: 2259, b: TOTAL, light: "golden", crowd: "monument", tau: (t) => t }, // monument + end card: the crowd honours them
];
/** crossfades (frames) at place/time changes; longer (18 f) at the monument echo */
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
// S1 hook — STOP SCROLL. S1a: Rai's resolute face BIG in the cornfield, morning
// light, Dutch silhouettes far behind (push-in 6-10%/s). The camera sits SOUTH
// of Rai (z 13.5) and looks NORTH (+z) so the corn rows (z 26+) read behind him;
// looking south would show the village and hide the corn entirely (QA still
// 4 Des 2026: hook v1 had no corn in frame). S1b (cut f=60): low wide
// — the cornfield, Rai standing, the Dutch column on the eastern horizon.
const S1a = (f: number) => dolly([2.4, 2.1, 13.5], [0, 1.75, 22], pushK(f, 0, 0.0022), { fov: 40 });
const S1b = (f: number) => dolly([-28, 5, 42], [15, 1.5, 20], pushK(f, 60, 0.0012), { fov: 50 });
// S2 setting: the village wide (S2a, boom RISE), then medium on the square +
// the flag + villagers (S2b glides in at 300f).
const S2a = (f: number) => dolly([-48, 9 + (f - 148) * 0.015, 40], [0, 2, -5], pushK(f, 148, 0.0012), { fov: 52 });
const S2b = (f: number) => dolly([-10, 2.6, 14], [4, 1.5, 6], pushK(f, 300, 0.0015), { fov: 44 });
// S3 action 1: medium on Rai before his soldiers, the rows behind him (S3a);
// then he points forward — the puputan oath (S3b glides in at 600f).
// Cameras stay SOUTH of the corn rows (z<=20) so no corn stands between the
// lens and Rai; the rows read behind him.
const S3a = (f: number) => dolly([-10, 2.6, 18], [0, 1.5, 24], pushK(f, 453, 0.0015), { fov: 44 });
const S3b = (f: number) => dolly([-4, 2.2, 20], [0, 1.6, 22], pushK(f, 600, 0.0015), { fov: 42 });
// S4 encirclement — the Dutch column. S4a: wide of the column advancing along
// the road (tracking the column head, 5-frame trailing lag + look-ahead).
// S4b (cut at TWO_THOUSAND 896f): low angle at the road — the column marches
// PAST the lens, trucks + soldiers filling the frame, the village behind them.
const S4a = (f: number) => { const hx = dutchAt(f - 5).x, p = dutchAt(f).x; return dolly([hx - 14, 4.5, 14], [p + 4, 1.5, 0], pushK(f, 726, 0.0012), { fov: 46 }); };
const S4b = (f: number) => dolly([88, 1.8, 7], [108, 2, 0], pushK(f, 896, 0.0015), { fov: 46 });
// S5 battle — the cornfield. S5a: wide of the firefight (muzzle flashes).
// S5b (cut at FIRST_SHOT 1118f): close on Rai among the corn, firing.
// S5c (cut at BOMBER 1210f): looking up — the B-25 crosses the sky.
// S5d (cut at BOMBS 1264f): wide of the explosion + burning corn + smoke.
const S5a = (f: number) => dolly([-30, 6, 45], [15, 1.5, 28], pushK(f, 1051, 0.001), { fov: 48 });
const S5b = (f: number) => dolly([6, 2.2, 24.5], [2, 1.4, 26], pushK(f, 1118, 0.0018), { fov: 40 });
const S5c = (f: number) => { const b = bomberAt(f); return dolly([10, 2, 35], [b.x, 50, 25], pushK(f, 1210, 0.0012), { fov: 50 }); };
const S5d = (f: number) => dolly([-30, 6, 45], [0, 1.5, 25], pushK(f, 1264, 0.0012), { fov: 48 });
// S6 dusk: the quiet field at golden hour (S6a); the flag still standing,
// close (S6b, cut at UNLUCKILY 1637f).
const S6a = (f: number) => dolly([-22, 5, 40], [10, 1, 22], pushK(f, 1349, 0.0012), { fov: 50 });
const S6b = (f: number) => dolly([8, 1.8, 14], [4, 4, 8], pushK(f, 1637, 0.0015), { fov: 44 });
// S7 explanation: the candle close-up (S7a); then the monument + the crowd +
// the airliner overhead (S7b glides in at AIRPORT 2039f).
// S7a camera sits SOUTH-WEST of the candle stone (34, 0, -26.5) and looks
// north-east: the candle fills the lower frame, the monument rises behind it
// at an angle (depth, not a flat wall). The v1/v2 cameras looked straight north
// from due south — the monument wall filled the whole frame and an unidentified
// vertical gold bar (statue pole? tree? sun?) sat dead-centre (QA 4 Des 2026);
// shooting at an angle moves any such object off-centre and gives the shot depth.
const S7a = (f: number) => dolly([28, 2.0, -22], [34, 1.2, -27], pushK(f, 1732, 0.0018), { fov: 40 });
const S7b = (f: number) => dolly([18, 4, -8], [34, 3, -30], pushK(f, 2039, 0.0012), { fov: 50 });
// S8 monument: the crowd honours them (S8a); closer on the crowd + the flag
// as the CTA is spoken (S8b, cut at CTA 2333f).
const S8a = (f: number) => dolly([22, 3, -12], [34, 2.5, -30], pushK(f, 2259, 0.0012), { fov: 44 });
const S8b = (f: number) => dolly([26, 2.6, -16], [34, 2, -30], pushK(f, 2333, 0.0012), { fov: 44 });

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 60, cut: true, s: S1b },
  ],
  2: [
    { f: 148, s: S2a },
    { f: 300, dur: 30, s: S2b },
  ],
  3: [
    { f: 453, s: S3a },
    { f: 600, dur: 28, s: S3b },
  ],
  4: [
    { f: 726, s: S4a },
    { f: 896, cut: true, s: S4b },
  ],
  5: [
    { f: 1051, s: S5a },
    { f: 1118, cut: true, s: S5b },
    { f: 1210, cut: true, s: S5c },
    { f: 1264, cut: true, s: S5d },
  ],
  6: [
    { f: 1349, s: S6a },
    { f: 1637, cut: true, s: S6b },
  ],
  7: [
    { f: 1732, s: S7a },
    { f: 2039, dur: 28, s: S7b },
  ],
  8: [
    { f: 2259, s: S8a },
    { f: 2333, cut: true, s: S8b },
  ],
};

// impact kick: ONE deliberate bomb impact (EXPLOSION), decaying over 7 f
const KICKS: [number, number][] = [[EXPLOSION / FPS, 1.2]];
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
