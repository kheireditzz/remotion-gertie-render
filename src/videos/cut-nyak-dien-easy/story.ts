// Timeline of the Cut Nyak Dien short — "Suaminya Gugur, Matanya Hampir Buta,
// Belanda Tetap Takut Padanya." (Video 79, versi Indo, True Toon Tales).
// Vertical 9:16, 720x1280, 30 fps, 2630 frames (87.65 s voice Conor ID speed 155,
// words.json: ~/cartoon-shorts-10/cut-nyak-dien/voice-indo/words.json, 268 heard
// words; sentence boundaries aligned via difflib — see voice-indo/align-sentences.py).
// Shots timed to the voice words; camera grammar from the bridge short: continuous
// slow push-ins (creeping holds), smootherstep glides 24-32 f, big reframes are cuts,
// NO camera shake anywhere (skill TANPA GLITCH/TANPA GETAR), no hand-held float,
// no whip-pans. Every visual reaction lands 0-3 frames before its word.
//
// WORLD LAYOUT (metres, y=0 ground, action along +x) — reused from Teuku Umar 65:
// - Meulaboh village: x -130..-40, stilt houses (rumah panggung), palms, jungle.
// - Dutch fort (benteng/pos Belanda): x -30..45, white stone walls, gate at x=-28,
//   governor office at (12,-18), barracks (25,-25), arsenal (24..34, 10..18) with
//   supply crates OUTSIDE it at (26.5, 7), flag pole at (0,-16), cannons by the gate.
// - Guerrilla jungle + outpost: x 55..120, palisade at x=70, huts, dense trees.
// - Modern street sign "JALAN CUT NYAK DIEN" at (-70,6) for the S8 callback.
// Cut Nyak Dien walks (march mode, never in place when the script says she moves);
// Dutch soldiers march in column; the ambush is staged — Umar falls on cue.
// Karakter TETAP stickman (Bimo dkk. — perintah Kondo 3 Des 2026).
// KOREKSI FAKTA (vs brief tugas): dia memimpin sendiri ~6 tahun setelah Umar gugur
// (1899-1905), bukan 25 tahun; total perjuangan ~32 tahun (1870-an-1905).
//
// RIG CHECK (every script action: BISA, or "Stage it as"):
// - "Suaminya gugur. Matanya hampir buta. Belanda masih takut padanya." -> Nyak
//   raises her rencong, Dutch soldiers closing in behind her — BISA (rencong = prop
//   in hand, crowd). Low angle hook, face BIG.
// - "Perang Aceh 26 tahun, Belanda punya tentara/meriam/kapal" -> Dutch column
//   marching + cannons by the fort gate — BISA (RIFLEMAN outfits + cannon props).
// - "lahir 1848, suami pertama gugur 1878, bersumpah" -> young Nyak in the village,
//   stern oath (pointing) — BISA (point + stern expr).
// - "menikah dengan Teuku Umar, memimpin gerilya 20 tahun" -> Nyak + Umar planning
//   together in the village, fighters beside them — BISA.
// - "Umar gugur 11 Feb 1899, putrinya menangis, kutipan syahid" -> Umar falls
//   (mode fall) in the jungle ambush as Dutch rifles fire; Gambang bows her head;
//   Nyak points sternly while the quote plays — BISA (fall + point; the SLAP in
//   the history books is NOT shown: rig cannot do contact, staged as stern point).
// - "mengambil alih komando, masuk hutan, serang pos, putus komunikasi, menghilang"
//   -> Nyak marches into the jungle (side tracking), fighters ambush the outpost,
//   Dutch confused — BISA (march + fall + laugh/shock).
// - "Untungnya 6 tahun tak tertangkap / Sayangnya makin rabun" -> Nyak ALONE at
//   dawn in the jungle clearing, mist, serious face — BISA (close-up + fog).
// - "petak umpet di hutan, hanya dia yang tahu jalan setapaknya" -> wide jungle,
//   Nyak + fighters vanishing between trees, Dutch column lost — BISA.
// - "Pang Laot melapor, pengepungan Beutong Leupung, melawan dengan rencong" ->
//   Dutch column through the gate, then the siege: Nyak surrounded, raising her
//   rencong; Pang Laot stands with the Dutch, sad — BISA.
// - "'Jangan kau sentuh kulitku, kafir!'" -> Nyak shouts (shock/angry expr), Dutch
//   officer recoils — BISA (expr swap + point).
// - "dibuang ke Sumedang, mengajar agama, wafat 1908" -> Nyak among village houses
//   (Sumedang), teaching gesture (wave) — BISA.
// - "Pahlawan Nasional 1964, namanya hidup di jalan-jalan" -> modern street sign
//   "JALAN CUT NYAK DIEN" + crowd waving — BISA (readable sign prop).
//
// TABEL KONTINUITAS (every change happens ON SCREEN in the named setup):
// - Nyak Dien: raising the rencong in the jungle (S1) -> in the village (S2) ->
//   young, with Umar, planning the guerrilla (S3) -> at the ambush, pointing
//   sternly as Gambang weeps (S4) -> marching into the jungle (S5) -> alone at
//   dawn, serious (S6) -> surrounded at the siege, rencong raised (S7) -> teaching
//   in Sumedang (S7c) -> proud by the street sign (S8).
// - Teuku Umar: with Nyak in the village (S3) -> fallen in the ambush (S4).
// - The Dutch: closing in on Nyak (S1) -> column + cannons (S2) -> the column
//   marching through the gate (S7a) -> surrounding Nyak (S7b).
// - Pang Laot: stands with the Dutch at the siege, sad (S7b).
// - sky: day (S1-S5, S7) -> golden dawn (S6) -> day (S7) -> golden dusk (S8).
export const FPS = 30;
export const TOTAL = 2630; // 87.65 s voice (87.65 s); end card overlays the last 5 s
export const D0 = 0; // ground (m)
export const GATE_X = -28; // fort gate
export const ARSENAL_X = 28; // supply crates / arsenal
export const OUTPOST_X = 70; // guerrilla outpost palisade
export const SIGN_X = -70; // "JALAN CUT NYAK DIEN" street sign
export const ENDCARD_START = 2480; // last 5 s: Subscribe + Like + Share (visual only)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- story beats (frames at 30 fps, from words.json) ----------------
export const HOOK_END = 132;     // "padanya." 4.42 s — hook punch word
export const YEAR = 132;         // "Tahun" 4.42 s — start of the setting
export const WAR26 = 189;        // "Perang" 6.32 s — the war ran 26 years
export const CANNON = 254;       // "Belanda" 8.48 s — Dutch troops, cannon, warship
export const FOREST = 315;       // "Pejuang" 10.51 s — the fighters have the forest
export const BORN = 414;         // "Cut" 13.82 s — born 1848 in Lampadang
export const OATH = 580;         // "Dia" 19.36 s — she swears the war goes on
export const MARRY = 628;        // "Lalu" 20.94 s — she marries Teuku Umar
export const LEAD20 = 726;       // "Mereka" 24.20 s — 20 years leading the guerrilla
export const UMAR_FALLS = 789;   // "Lalu," 26.30 s — 11 Feb 1899, Umar falls
export const DAUGHTER = 914;     // "Putrinya" 30.48 s — her daughter weeps
export const QUOTE = 943;        // "Cut" 31.44 s — "we do not weep for a martyr"
export const COMMAND = 1134;     // "Dan" ~37.8 s — she takes command
export const ATTACK = 1246;      // "Menyerang" 41.56 s — attacking the Dutch post
export const VANISH = 1344;      // "Lalu" 44.82 s — then she vanishes
export const LUCKILY = 1357;     // "Untungnya" 45.25 s — six years, never caught
export const UNLUCKILY = 1429;   // "Sayangnya" 47.65 s — her sight fading (record scratch 0.4 s before, f 1417)
export const ANALOGY = 1501;     // "Bayangkan" 50.06 s — hide-and-seek in the forest
export const THOUSAND = 1644;    // "Belanda" 54.82 s — a thousand Dutch soldiers
export const PANG = 1718;        // "Tahun" 57.27 s — 1905, Pang Laot reports her
export const SIEGE = 1878;       // "Belanda" 62.63 s — the Dutch surround her
export const RENCONG = 1916;     // "Saat" 63.90 s — caught, still fighting with her rencong
export const JANGAN = 2050;      // "Jangan" 68.34 s — "Don't touch my skin, infidel!"
export const SUMEDANG = 2139;    // "Sumedang," 71.32 s — exiled to Sumedang
export const TEACH = 2175;       // "Di" 72.52 s — she teaches religion there
export const DIED = 2227;        // "Dia" 74.26 s — she dies 6 Nov 1908
export const HERO1964 = 2273;    // "Pada" 75.79 s — National Hero, 2 May 1964
export const STREETS = 2393;     // "Namanya" 79.78 s — her name lives on the streets
export const NEVER = 2449;       // "Perempuan" 81.66 s — she never stopped fighting
export const CTA = 2515;         // "Dia" 83.84 s — callback + CTA

// ---------------- beat boundaries (frames) ----------------
// Hook 0-132 | Setting 132-414 | Action 1 414-789 | Action 2 789-1185 |
// Gerilya 1185-1357 | Snap 1357-1501 | Consequence 1501-2273 | Callback 2273-2630 |
// End card overlay 2480-2630 (S8 in SCRIPT.md)

// ---------------- animated world state (0..1, no pop-in anywhere) ----------------
/** no white flash in this video (no explosion, no lightning) */
export const FLASHES: number[] = [];
export const flashAt = (_f: number): number => 0;
/** dawn mist: thin fog in S6 (the snap at dawn), fading out into S7 */
export const fogAt = (f: number): number => {
  if (f < LUCKILY) return 0;
  if (f < 1450) return 0.55 * smooth((f - LUCKILY) / 93);
  if (f < UNLUCKILY + 72) return 0.55 * (1 - smooth((f - 1450) / 51));
  return 0;
};
/** no rain in this video */
export const rainAt = (_f: number): number => 0;
/** muzzle-flash puffs when the Dutch fire in the S4 ambush (f 789-943): 3 volleys */
export const volleyAt = (f: number): number => {
  const vols = [800, 845, 890];
  for (const v of vols) {
    if (f >= v && f < v + 8) return 1 - (f - v) / 8;
  }
  return 0;
};

// ---------------- Cut Nyak Dien's position ----------------
const lerpKeys = (keys: [number, number][], f: number): number => {
  let x = keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [f0, x0] = keys[i - 1], [f1, x1] = keys[i];
    if (f >= f0 && f <= f1) return x0 + (x1 - x0) * smooth((f - f0) / Math.max(1, f1 - f0));
    x = x1;
  }
  return x;
};
// Nyak's x keys (hard cuts at shot boundaries hide the repositioning)
const NYAK_X: [number, number][] = [
  [0, 74], [132, 74], [133, -80], [414, -80], [415, -76], [789, -76], [790, 102], [1185, 102],
  [1186, 56], [1357, 66], [1358, 78], [1501, 78], [1502, 80], [2050, 80], [2051, -80], [2273, -80],
  [2274, -67], [2630, -67],
];
const NYAK_Z: [number, number][] = [
  [0, 2], [132, 2], [133, 4], [414, 4], [415, 2], [789, 2], [790, 4], [1185, 4],
  [1186, 0], [1357, 0], [1358, 0], [1501, 0], [1502, 2], [2050, 2], [2051, 4], [2273, 4],
  [2274, 8], [2630, 8],
];
export type NyakState = { x: number; y: number; z: number };
export const nyakAt = (f: number): NyakState => {
  const x = lerpKeys(NYAK_X, f), z = lerpKeys(NYAK_Z, f);
  return { x, y: 0, z };
};
/** Nyak's walk phase for march mode (S5 march into the jungle) */
export const nyakPhase = (f: number): number => {
  if (f >= 1186 && f < 1357) return ((f - 1186) / 30) * 0.55;
  return 0;
};

// ---------------- Teuku Umar's position (S3 village + S4 ambush only) ----------------
const UMAR_X: [number, number][] = [
  [414, -72], [789, -72], [790, 100], [1185, 100],
];
const UMAR_Z: [number, number][] = [
  [414, 4], [789, 4], [790, 0], [1185, 0],
];
export type UmarState = { x: number; y: number; z: number; fallen: boolean };
export const umarAt = (f: number): UmarState => {
  const x = lerpKeys(UMAR_X, f), z = lerpKeys(UMAR_Z, f);
  // he falls in the ambush at f 810 ("gugur" lands ~f 800) and stays down until S5
  const fallen = f >= 810 && f < 1185;
  return { x, y: 0, z, fallen };
};

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night" | "silver";
export type Crowd = "hook" | "setting" | "action" | "fall" | "gerilya" | "snap" | "consequence" | "callback";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 132, light: "day", crowd: "hook", tau: (t) => t },          // hook: Nyak raises her rencong, Dutch closing in
  { id: 2, a: 132, b: 414, light: "day", crowd: "setting", tau: (t) => t },     // setting: Meulaboh village + the Dutch fort
  { id: 3, a: 414, b: 789, light: "day", crowd: "action", tau: (t) => t },      // action 1: oath, marriage to Umar, 20 years leading
  { id: 4, a: 789, b: 1185, light: "day", crowd: "fall", tau: (t) => t },       // action 2: Umar falls, the quote, she takes command
  { id: 5, a: 1185, b: 1357, light: "day", crowd: "gerilya", tau: (t) => t },   // gerilya: marching into the jungle, ambush, vanish
  { id: 6, a: 1357, b: 1501, light: "golden", crowd: "snap", tau: (t) => t },   // snap: alone at dawn, the smile gone, sight fading
  { id: 7, a: 1501, b: 2273, light: "day", crowd: "consequence", tau: (t) => t }, // consequence: column, siege, rencong, Sumedang
  { id: 8, a: 2273, b: TOTAL, light: "golden", crowd: "callback", tau: (t) => t }, // callback + end card: the street sign, the name lives on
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
// S1 hook — STOP SCROLL. S1a: Nyak's face BIG, rencong raised, Dutch soldiers
// closing in behind her (low angle, push-in 6-10%/s). S1b (cut f=60): wider —
// Nyak + the Dutch closing in from the jungle. Both cameras EAST of the palisade
// (x=70): no ray ever crosses it (logs every 1.6 m would fail the pole check).
const S1a = (f: number) => dolly([74, 2.3, -2.5], [74, 1.5, 2], pushK(f, 0, 0.0022), { fov: 48 }); // QA stills v1: was 7 m from Nyak (she read ~25% tall) — now 4.5 m, ~50% tall; still 2 m west of hut 1, east of the palisade
const S1b = (f: number) => dolly([90, 3.5, -4], [74, 1.6, 3], pushK(f, 60, 0.0012), { fov: 50 }); // from the NE: clear of the watchtower (3 m) and hut 1 (ray passes north of it)
// S2 setting: the village wide (S2a, boom RISE), then medium on the fort gate +
// the marching Dutch column and cannons (S2b glides in at 254f). S2b looks
// THROUGH the gate gap (z -2.2..2.2): the old camera at z=12 looked at the wall.
const S2a = (f: number) => dolly([-110, 9 + (f - 132) * 0.015, 30], [-60, 1.5, 0], pushK(f, 132, 0.0012), { fov: 52 }); // z=30: the old z=42 ray passed through the stilt house at (-88,24)
const S2b = (f: number) => dolly([-38, 3.0, 3], [-26, 1.8, 0], pushK(f, 254, 0.0015), { fov: 44 });
// S3 action 1: medium on young Nyak + Umar planning the guerrilla in the village
// (S3a); then the two of them with the fighters marching along the village path
// (S3b glides in at 540f).
const S3a = (f: number) => dolly([-84, 2.8, 12], [-76, 1.5, 3], pushK(f, 414, 0.0015), { fov: 44 });
const S3b = (f: number) => dolly([-88, 3.0, 8], [-72, 1.6, 3], pushK(f, 540, 0.0015), { fov: 46 });
// S4 action 2 — the ambush in open jungle EAST of the outpost (clear of both huts).
// S4a: Umar falls as the Dutch fire (muzzle flashes). S4b (cut at QUOTE 943f):
// Nyak points sternly as Gambang bows her head, weeping.
const S4a = (f: number) => dolly([95, 2.6, -8], [100, 1.4, 0], pushK(f, 789, 0.0015), { fov: 44 });
const S4b = (f: number) => dolly([98, 2.2, 0], [103, 1.5, 5], pushK(f, 943, 0.0006), { fov: 44 }); // QA stills v1: was 12.8 m from Nyak+Gambang (she read ~20% tall, wave unreadable) — now 7.1 m closing to 4.7 m, 33-50% tall; rate halved so the push-in never crops her; clear of the tower (5 m) and hut 2
// S5 gerilya — DEAD SIDE-ON tracking (Manjhi lesson: cos viewOf 0, no moonwalk):
// the camera moves WITH Nyak at the same x, 8 m south, looking due north at her
// walking line (z=0). March limited to x 56->66 so the camera never nears the
// palisade logs (x=70).
const S5a = (f: number) => { const u = nyakAt(f); return dolly([u.x, 2.2, 8], [u.x, 1.2, 0], pushK(f, 1185, 0.0012), { fov: 44 }); };
// S6 snap: Nyak ALONE at dawn in the jungle clearing, mist, the smile gone —
// close-up, camera from the SE so the ray never crosses the palisade.
const S6a = (f: number) => dolly([84, 2.4, 4], [78, 1.5, 0], pushK(f, 1357, 0.0018), { fov: 42 });
// S7 consequence: S7a the Dutch column marching through the fort gate (the
// consequence of Pang Laot's report); S7b (cut at SIEGE 1878f): the siege — Nyak
// surrounded, rencong raised, Pang Laot standing sad with the Dutch; S7c (cut at
// JANGAN 2050f): Sumedang — Nyak teaching among the houses.
const S7a = (f: number) => dolly([-38, 3.0, 1.5], [-18, 1.6, 0], pushK(f, 1501, 0.0012), { fov: 46 }); // through the gate gap, like S2b
const S7b = (f: number) => dolly([88, 2.8, -4], [80, 1.5, 2], pushK(f, 1878, 0.0015), { fov: 44 }); // clear of hut 2 (ray passes z<6) and hut 1 (ray passes north of it)
const S7c = (f: number) => dolly([-88, 3.0, 12], [-79, 1.5, 4], pushK(f, 2050, 0.0015), { fov: 44 });
// S8 callback: the street sign + the crowd waving (S8a); then Nyak standing
// proud by the sign as the crowd cheers (S8b, cut at NEVER 2449f).
const S8a = (f: number) => dolly([-86, 3.5, 18], [-68, 1.8, 7], pushK(f, 2273, 0.0012), { fov: 50 });
const S8b = (f: number) => dolly([-74, 2.8, 11], [-63, 1.6, 2], pushK(f, 2449, 0.0015), { fov: 44 });

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 60, cut: true, s: S1b },
  ],
  2: [
    { f: 132, s: S2a },
    { f: 254, dur: 30, s: S2b },
  ],
  3: [
    { f: 414, s: S3a },
    { f: 540, dur: 28, s: S3b },
  ],
  4: [
    { f: 789, s: S4a },
    { f: 943, cut: true, s: S4b },
  ],
  5: [
    { f: 1185, s: S5a },
  ],
  6: [
    { f: 1357, s: S6a },
  ],
  7: [
    { f: 1501, s: S7a },
    { f: 1878, cut: true, s: S7b },
    { f: 2050, cut: true, s: S7c },
  ],
  8: [
    { f: 2273, s: S8a },
    { f: 2449, cut: true, s: S8b },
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
