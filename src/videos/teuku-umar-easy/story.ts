// Timeline of the Teuku Umar short — "Dia Berpura-pura Berkhianat — Lalu Membalikkan 800 Senjata Belanda."
// (Video 65, versi Indo, True Toon Tales). Vertical 9:16, 720x1280, 30 fps,
// 2661 frames (88.69 s voice Conor ID speed 155, words.json:
// ~/cartoon-shorts-10/teuku-umar/voice-indo/words.json, 256 heard words,
// last word "hari." ends 88.58 s; sentence boundaries aligned from words.json
// via difflib sequence matching + interpolation — see RUN-2026-12-04.md).
// Shots timed to the voice words; camera grammar from the bridge short: continuous
// slow push-ins (creeping holds), smootherstep glides 24-32 f, big reframes are cuts,
// NO camera shake anywhere (skill TANPA GLITCH/TANPA GETAR), no hand-held float,
// no whip-pans. Every visual reaction lands 0-3 frames before its word.
//
// WORLD LAYOUT (metres, y=0 ground, action along +x):
// - Meulaboh village: x -130..-40, stilt houses (rumah panggung), palms, jungle.
// - Dutch fort (benteng): x -30..45, white stone walls, gate at x=-28, governor
//   office at (12,-18), barracks (25,-25), arsenal (24..34, 10..18) with the OPEN
//   weapon crates OUTSIDE it at (26.5, 7), flag pole at (0,-16), cannons by the gate.
// - Acehnese outpost + jungle: x 55..120, palisade at x=70, huts, dense trees.
// - Modern street sign "JALAN TEUKU UMAR" at (-70,6) for the S8 callback.
// Teuku Umar walks (march mode, never in place when the script says he moves);
// Dutch soldiers march in column; the mock war is staged — fighters fall on cue.
// Karakter TETAP stickman (Bimo dkk. — perintah Kondo 3 Des 2026).
//
// RIG CHECK (every script action: BISA, or "Stage it as"):
// - "berpura-pura berkhianat ... 800 senjata" -> Umar smiles thinly beside OPEN
//   weapon crates, Dutch soldiers cheering behind him — BISA (crates + crowd).
// - "Belanda punya tentara, meriam, kapal perang" -> Dutch column marching +
//   cannons by the fort gate — BISA (RIFLEMAN outfits + cannon props).
// - "menyerah ... membungkuk ... bersumpah setia" -> Umar bows (headTilt) before
//   the Governor in the office doorway — BISA (bow = headTilt + tilt).
// - "gelar Johan Pahlawan + 250 pasukan" -> Governor pins a medal (fx burst) +
//   rows of Dutch soldiers stand at attention — BISA (fx + crowd rows).
// - "menyerang pos Aceh ... pura-pura kalah" -> fighters fall (mode fall) as Umar
//   advances; Dutch cheer — BISA (fall mode + laugh expr).
// - "17 komandan + 120 tentara" -> more soldiers march in behind Umar — BISA.
// - "berjalan keluar ... 800 senjata, 25.000 peluru ..." -> Umar marches out of
//   the fort gate past stacked crates, then turns and aims a rifle at the Dutch
//   — BISA (march + rifle outfit + side view).
// - "kunci gudang senjata" -> Umar points at the arsenal door / crates — BISA.
// - "Belanda murka ... Van Heutsz" -> Governor slams the table (stomp) + a big
//   Dutch column marches in — BISA (stomp + march crowd).
// - "gugur di Meulaboh ... serangan mendadak" -> jungle ambush: Umar falls
//   (mode fall) as Dutch rifles fire (muzzle flash fx) — BISA, tasteful, no gore.
// - "Cut Nyak Dien meneruskan perang" -> Nyak Dien raises her rencong, fighters
//   rally behind her — BISA (wave + crowd).
// - "jalan-jalan memakai namanya" -> modern street sign "JALAN TEUKU UMAR" +
//   crowd waving — BISA (readable sign prop, like the prize board).
//
// TABEL KONTINUITAS (every change happens ON SCREEN in the named setup):
// - Umar: by the crates, smiling (S1) -> in the village (S2) -> bowing before
//   the Governor, then with his 250 troops (S3) -> attacking the outpost (S4)
//   -> before the arsenal at dawn, serious (S5) -> marching out of the fort
//   with the guns, turning them on the Dutch (S6) -> fallen in the jungle
//   ambush (S7) -> remembered: street sign + crowd (S8, Umar stands proud).
// - The Dutch: cheering by the crates (S1) -> column + cannons (S2) -> the
//   Governor rewarding Umar (S3-S4) -> cheated, furious (S7) -> Van Heutsz
//   column (S7).
// - Cut Nyak Dien: angry at the door (S3) -> raising the rencong (S7-S8).
// - sky: day (S2-S4) -> golden dawn (S5-S6) -> day, storm-darkening (S7) ->
//   golden dusk (S8).
export const FPS = 30;
export const TOTAL = 2661; // 88.69 s voice (88.69 s); end card overlays the last 5 s
export const D0 = 0; // ground (m)
export const GATE_X = -28; // fort gate
export const ARSENAL_X = 28; // weapon crates / arsenal
export const OUTPOST_X = 70; // Acehnese outpost palisade
export const SIGN_X = -70; // "JALAN TEUKU UMAR" street sign
export const ENDCARD_START = 2511; // last 5 s: Subscribe + Like + Share (visual only)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- story beats (frames at 30 fps, from words.json) ----------------
export const HOOK_END = 112;     // "senjata." 3.76 s — hook punch word
export const YEAR = 113;         // "Tahun" 3.78 s — start of the setting
export const WAR20 = 142;        // "Perang" 4.75 s — the war ran 20 years
export const CANNON = 194;       // "Belanda" 6.49 s — Dutch troops, cannon, warship
export const NO_GUNS = 254;      // "Pejuang" 8.48 s — almost no guns
export const UMAR = 321;         // "Teuku" 10.71 s — start of action 1
export const SURRENDER = 424;    // "menyerah." 14.14 s — he surrenders
export const GOVERNOR = 454;     // "Dia" 15.16 s — he comes to Governor Van Teijn
export const BELIEVE = 595;      // "Belanda" 19.86 s — the Dutch believe him
export const TITLE1894 = 617;    // "Pada" 20.59 s — 1 Jan 1894, Johan Pahlawan
export const MOCK = 799;         // "Lalu" 26.64 s — then Umar attacks the outpost
export const FALL = 864;         // "Satu" 28.82 s — one by one they fall
export const SMILE_GOV = 903;    // "Gubernur" 30.10 s — the governor smiles
export const TRICK = 936;        // "Tapi" 31.22 s — but it was all theatre
export const REWARD = 1082;      // "Hadiahnya" 36.08 s — the rewards grow
export const UMAR_SMILE = 1207;  // "Umar" 40.26 s — Umar smiles
export const PILE = 1239;        // "Senjata" 41.32 s — the guns pile up
export const LUCKILY = 1305;     // "Untungnya" 43.50 s — the theatre ran 2 years
export const UNLUCKILY = 1367;   // "Sayangnya" 45.58 s — 30 March 1896 (record scratch 0.4 s before, f 1355)
export const MARCH_OUT = 1471;   // "Pagi" 49.06 s — he walks out of Dutch service
export const TURN_GUNS = 1657;   // "Lalu" 55.26 s — then he turns the guns on the Dutch
export const ANALOGY = 1725;     // "Bayangkan" 57.50 s — imagine this
export const FURY = 1900;        // "Belanda" 63.34 s — the Dutch are furious
export const CHEATED = 1941;     // "Gubernur" 64.72 s — the governor feels cheated
export const VANHEUTSZ = 1978;   // "Mereka" 65.96 s — they send Van Heutsz
export const FALL1899 = 2065;    // "Tiga" 68.84 s — three years later, Feb 1899
export const NYAK = 2212;        // "Cut" 73.75 s — Cut Nyak Dien carries on
export const HERO1973 = 2287;    // "Dan" 76.24 s — 1973, National Hero
export const STREETS = 2453;     // "Jalan-jalan" 81.77 s — streets bear his name
export const SINCE = 2501;       // "Dia" 83.38 s — callback + CTA

// ---------------- beat boundaries (frames) ----------------
// Hook 0-118 | Setting 118-321 | Action 1 321-617 | Mock war 617-1305 |
// Snap 1305-1471 | The turn 1471-1725 | Consequence 1725-2212 | Callback 2212-2661 |
// End card overlay 2511-2661 (S8 in SCRIPT.md)

// ---------------- animated world state (0..1, no pop-in anywhere) ----------------
/** no white flash in this video (no explosion, no lightning) */
export const FLASHES: number[] = [];
export const flashAt = (_f: number): number => 0;
/** dawn mist: thin fog in S5 (the snap at dawn), fading out into S6 */
export const fogAt = (f: number): number => {
  if (f < LUCKILY) return 0;
  if (f < 1400) return 0.55 * smooth((f - LUCKILY) / 95);
  if (f < MARCH_OUT) return 0.55 * (1 - smooth((f - 1400) / 71));
  return 0;
};
/** no rain in this video */
export const rainAt = (_f: number): number => 0;
/** muzzle-flash puffs when the Dutch fire in the S7 ambush (f 2065-2212): 3 volleys */
export const volleyAt = (f: number): number => {
  const vols = [2075, 2120, 2165];
  for (const v of vols) {
    if (f >= v && f < v + 8) return 1 - (f - v) / 8;
  }
  return 0;
};

// ---------------- Teuku Umar's position ----------------
const lerpKeys = (keys: [number, number][], f: number): number => {
  let x = keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [f0, x0] = keys[i - 1], [f1, x1] = keys[i];
    if (f >= f0 && f <= f1) return x0 + (x1 - x0) * smooth((f - f0) / Math.max(1, f1 - f0));
    x = x1;
  }
  return x;
};
// Umar's x keys (hard cuts at shot boundaries hide the repositioning)
const UMAR_X: [number, number][] = [
  [0, 22], [118, 22], [119, -80], [321, -80], [322, 10], [454, 10], [540, 4], [617, 4],
  [618, 52], [799, 58], [900, 66], [1082, 66], [1305, 66], [1306, 22], [1471, 22],
  [1472, -24], [1560, -8], [1657, 8], [1725, 8], [1726, 85], [2065, 85], [2212, 85],
  [2213, -63], [2661, -63],
];
const UMAR_Z: [number, number][] = [
  [0, 10], [118, 10], [119, 4], [321, 4], [322, -12], [617, -12], [618, 0], [1305, 0],
  [1306, 10], [1471, 10], [1472, 2], [1725, 2], [1726, 0], [2212, 0], [2213, 2], [2661, 2],
];
export type UmarState = { x: number; y: number; z: number; fallen: boolean };
export const umarAt = (f: number): UmarState => {
  const x = lerpKeys(UMAR_X, f), z = lerpKeys(UMAR_Z, f);
  // he falls in the ambush at FALL1899 (f 2065) and stays down until the callback
  const fallen = f >= 2065 && f < 2212;
  return { x, y: 0, z, fallen };
};
/** Umar's walk phase for march mode (S6 walk-out + S4 advance) */
export const umarPhase = (f: number): number => {
  if (f >= 1472 && f < 1657) return ((f - 1472) / 30) * 0.55;
  if (f >= 799 && f < 900) return ((f - 799) / 30) * 0.5;
  return 0;
};

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night" | "silver";
export type Crowd = "hook" | "setting" | "action" | "mockwar" | "snap" | "turn" | "consequence" | "callback";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 118, light: "day", crowd: "hook", tau: (t) => t },          // hook: Umar's thin smile beside the open crates
  { id: 2, a: 118, b: 321, light: "day", crowd: "setting", tau: (t) => t },     // setting: Meulaboh village + the Dutch fort
  { id: 3, a: 321, b: 617, light: "day", crowd: "action", tau: (t) => t },      // action 1: the surrender + the reward
  { id: 4, a: 617, b: 1305, light: "day", crowd: "mockwar", tau: (t) => t },    // mock war: the staged attack on the outpost
  { id: 5, a: 1305, b: 1471, light: "golden", crowd: "snap", tau: (t) => t },   // snap: dawn before the arsenal, the smile gone
  { id: 6, a: 1471, b: 1725, light: "golden", crowd: "turn", tau: (t) => t },   // the turn: out of the fort, guns turned on the Dutch
  { id: 7, a: 1725, b: 2212, light: "day", crowd: "consequence", tau: (t) => t }, // consequence: fury, Van Heutsz, the ambush
  { id: 8, a: 2212, b: TOTAL, light: "golden", crowd: "callback", tau: (t) => t }, // callback + end card: the street sign, the name lives on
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
// S1 hook — STOP SCROLL. S1a: Umar's face BIG beside the open crates, Dutch
// soldiers cheering behind him (push-in 6-10%/s). S1b (cut f=60): the crates +
// the cheering column wide — the scale of the gift. S1b looks from the south so
// the crates (not the arsenal wall) fill the frame.
const S1a = (f: number) => dolly([20, 4, -8], [24.5, 1.6, 8], pushK(f, 0, 0.0022), { fov: 52 }); // pulled back 8 m: at 10 m Umar and the crates sat at opposite frame edges (15 deg each, QA stills v4); at 18 m both sit ~8 deg off-axis
const S1b = (f: number) => dolly([16, 4, -4], [25, 1.6, 9], pushK(f, 60, 0.0012), { fov: 50 }); // pulled back: Umar + crates both in frame (Umar was 29 deg off-axis, QA stills v2)
// S2 setting: the village wide (S2a, boom RISE), then medium on the fort gate +
// the marching Dutch column and cannons (S2b glides in at 254f). S2b looks
// THROUGH the gate gap (z -2.2..2.2): the old camera at z=12 looked at the wall.
const S2a = (f: number) => dolly([-110, 9 + (f - 118) * 0.015, 30], [-60, 1.5, 0], pushK(f, 118, 0.0012), { fov: 52 }); // z=30: the old z=42 ray passed through the stilt house at (-88,24)
const S2b = (f: number) => dolly([-38, 3.0, 3], [-26, 1.8, 0], pushK(f, 254, 0.0015), { fov: 44 });
// S3 action 1: medium on Umar bowing before the Governor at the office door
// (S3a); then the reward — Governor pins the medal, the 250 troops stand at
// attention (S3b glides in at 540f).
const S3a = (f: number) => dolly([4, 2.8, -6], [11, 1.5, -13], pushK(f, 321, 0.0015), { fov: 44 });
const S3b = (f: number) => dolly([-8, 3.0, 16], [2, 1.6, 6], pushK(f, 540, 0.0015), { fov: 44 });
// S4 mock war — tracking. S4a: the camera TRACKS Umar advancing on the outpost
// (5-frame trailing lag + look on Umar). S4b (cut at FALL 864f): the outpost —
// fighters fall on cue as Umar advances. S4c (cut at REWARD 1082f): the Governor
// smiling as more soldiers march in.
const S4a = (f: number) => { const u = umarAt(f); return dolly([u.x - 5, 2.4, 6], [u.x, 1.2, 0], pushK(f, 617, 0.0012), { fov: 44 }); }; // offset -5: the -8 camera started INSIDE the fort east wall (x 43.6..45)
const S4b = (f: number) => dolly([58, 2.6, 12], [70, 1.6, 0], pushK(f, 864, 0.0015), { fov: 46 });
const S4c = (f: number) => dolly([-6, 2.8, 12], [4, 1.6, 2], pushK(f, 1082, 0.0015), { fov: 44 });
// S5 snap: Umar before the arsenal at dawn, mist, the smile gone — close-up.
const S5a = (f: number) => dolly([16, 3, 16], [25, 1.6, 9], pushK(f, 1305, 0.0018), { fov: 42 }); // pulled west: Umar + crates + soldiers in frame (crates were 35 deg off-axis, QA stills v2)
// S6 the turn: S6a tracks Umar marching out of the fort gate past the crates;
// the camera runs on the road centreline (z=0) so it threads the gate gap, 12 m
// behind Umar so the flag pole (moved to (0,-16)) never crosses the look axis.
// S6b (cut at TURN_GUNS 1657f): Umar + fighters aim their rifles at the Dutch.
const S6a = (f: number) => { const u = umarAt(f); return dolly([u.x - 9, 2.2, 0], [u.x + 2, 1.4, 2], pushK(f, 1471, 0.0012), { fov: 44 }); }; // camera on the road centreline (z=0: 2.2 m clear of both gate posts), look on Umar's walking line (z=2) so he stays centred; camera z=2 grazed the south post by 0.21 m (clearance FAIL 4 Des)
const S6b = (f: number) => dolly([16, 2.4, 10], [8, 1.5, 2], pushK(f, 1657, 0.0018), { fov: 42 });
// S7 consequence: S7a the Governor slamming the table in fury; S7b (cut at
// VANHEUTSZ 1978f): Van Heutsz's big column marching in; S7c (cut at FALL1899
// 2065f): the jungle ambush — Umar falls.
const S7a = (f: number) => dolly([5, 2.8, -7], [12, 1.5, -14], pushK(f, 1725, 0.0015), { fov: 44 });
const S7b = (f: number) => dolly([-38, 3.0, 1.5], [-18, 1.6, 0], pushK(f, 1978, 0.0012), { fov: 46 }); // through the gate gap, like S2b
const S7c = (f: number) => dolly([80, 2.6, -2], [85, 1.4, 0], pushK(f, 2065, 0.0015), { fov: 44 }); // clear of outpost hut 2 (was (76,2.6,10), ray through the hut)
// S8 callback: the street sign + the crowd waving (S8a); then Umar standing
// proud by the sign as the crowd cheers (S8b, cut at SINCE 2501f).
const S8a = (f: number) => dolly([-86, 3.5, 18], [-68, 1.8, 7], pushK(f, 2212, 0.0012), { fov: 50 }); // pulled back: sign + Nyak + 6 villagers in frame (Nyak was 25 deg off-axis, a villager filled the lens corner, QA stills v2)
const S8b = (f: number) => dolly([-74, 2.8, 11], [-63, 1.6, 2], pushK(f, 2501, 0.0015), { fov: 44 });

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 60, cut: true, s: S1b },
  ],
  2: [
    { f: 118, s: S2a },
    { f: 254, dur: 30, s: S2b },
  ],
  3: [
    { f: 321, s: S3a },
    { f: 540, dur: 28, s: S3b },
  ],
  4: [
    { f: 617, s: S4a },
    { f: 864, cut: true, s: S4b },
    { f: 1082, cut: true, s: S4c },
  ],
  5: [
    { f: 1305, s: S5a },
  ],
  6: [
    { f: 1471, s: S6a },
    { f: 1657, cut: true, s: S6b },
  ],
  7: [
    { f: 1725, s: S7a },
    { f: 1978, cut: true, s: S7b },
    { f: 2065, cut: true, s: S7c },
  ],
  8: [
    { f: 2212, s: S8a },
    { f: 2501, cut: true, s: S8b },
  ],
};

// impact kick: NONE in this video — the ambush fall is staged without camera shake
// (skill forbids camera shake except one deliberate impact; there is none here).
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
