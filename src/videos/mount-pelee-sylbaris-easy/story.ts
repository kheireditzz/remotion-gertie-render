// Timeline of the Mount Pelée / Ludger Sylbaris short — "Dia Selamat dari Gunung
// Berapi yang Menewaskan 30.000 Orang — Karena Dipenjara." (Video 60, versi Indo,
// True Toon Tales).
// Vertical 9:16, 720x1280, 30 fps, 2326 frames (77.52 s voice, words.json:
// ~/cartoon-shorts-10/mount-pelee-sylbaris/voice/words.json, 229 words heard,
// Conor Bahasa Indonesia speed 155).
// Shots timed to the voice words; camera grammar from the bridge short: continuous
// slow push-ins (creeping holds), smootherstep glides 24-32 f, big reframes are cuts,
// impacts are 7-frame kicks that flip sign every frame, no hand-held float, no
// whip-pans. Every visual reaction lands 0-3 frames before its word.
//
// SCRIPT.md: 8 shot — S1 hook wajah Ludger di sel gelap + cahaya oranye di celah
// pintu, S2 Saint-Pierre kota paling cantik + Gunung Pelée berasap, S3 Ludger mabuk
// berkelahi di bar + ditangkap polisi + dilempar ke sel isolasi, S4 pagi hari gunung
// meledak, S5 awan panas meluncur + kota lenyap, S6 di dalam sel (Ludger menyumpal
// baju + menahan napas), S7 empat hari kemudian penyelamat menggali + sirkus Barnum
// & Bailey, S8 end card (overlay 5 detik terakhir, bukan shot sendiri).
// Fakta terverifikasi (SCRIPT.md): 8 Mei 1902 jam 07:52, awan panas 161 km/jam,
// kota hancur <1 menit, ~30.000 tewas, Sylbaris satu dari hanya TIGA penyintas di
// kota (bukan satu-satunya — naskah memakai klaim yang akurat), sel batu cachot
// tanpa jendela + celah sempit di pintu menghadap laut, ditemukan 4 hari kemudian,
// diampuni, tampil di sirkus Barnum & Bailey.
//
// WORLD LAYOUT (metres, y=0 town ground):
// - Mount Pelée: centre (-75, -95), base radius ~85, height ~115, crater at the top.
//   Smoke puffs from the crater (S2); eruption column + pyroclastic cloud from f1051.
// - Saint-Pierre town: main street along x -10..55 at z=12; pastel colonial houses
//   on both sides (z=2 and z=22); church with tower at (45, 0); plaza at (20, 12).
//   The town is INTACT until the cloud arrives (f1321 "lenyap"), then RUINS.
// - Sea: z >= 55, big blue plane (y=-0.5); quay wall at z=52; 2 sailing ships.
// - Prison (cachot): (32, -12) — stone building; the CELL is an open-front room
//   x 30.2..33.8, z -13.5..-10.5, height 2.6; door on the SOUTH wall (z=-10.5,
//   facing the sea, away from the volcano) with the narrow slit. Ludger sits
//   against the EAST wall; the camera looks in from the north-west corner so both
//   Ludger and the door + glowing slit are in frame.
// - Bar/tavern: (-15, 25) — open-front room (tables, bottles, hanging lamp).
// - Circus: (95, -25) — big red-white striped tent, stage, banner, crowd.
// Camera safety (Video 17 lesson): no tall prop within 5 m of any camera path —
// keep trees/rocks clear of the paths listed in the camera section below.
//
// KUALITAS REFERENSI — VIDEO ES PUTER + STANDAR VISUAL REL KERETA (Kondo, 3 Des
// 2026): round smooth shapes, characters BIG in frame (medium/close-up dominant,
// 60-70% frame height), warm soft light, harmonious palette, cameras wide ->
// medium -> close-up -> cutaway -> high angle -> golden hour. TEXTURE PER BENDA:
// batu sel berlapis, kayu bar berserat, genteng merah berlapis, laut biru + buih,
// gunung hijau gelap + kawah abu-abu — bukan warna polos. EFEK sebagai bahasa
// visual: panas = cahaya oranye berdenyut di celah + asap; letusan = flash +
// kolom asap hitam + awan panas bergulung; kota hancur = puing + debu, bukan
// hilang bersih. KAMERA dramatis: low angle, tracking mengikuti Ludger, close-up
// ekstrem wajah, wide bencana. Perspektif kuat + kedalaman berlapis.
//
// RIG CHECK (every script action: BISA, or "Stage it as" — skill 3d-video-studio):
// - "Dia selamat ... adalah penjara" -> Ludger's shocked face BIG in the dark cell,
//   orange glow in the door slit — BISA (stand + expr shock, close-up).
// - "Kota paling cantik di Karibia" -> town wide + crowd walking the street — BISA.
// - "mabuk, berkelahi di bar, menusuk dengan parang" -> bar: Ludger swings the
//   machete (prop), the other man staggers back, a bottle smashes — BISA (stand +
//   armTo prop + fx burst; the stab itself is staged as a lunge + the other man
//   clutching his chest, no gore).
// - "Polisi menangkapnya" -> two policemen take Ludger by the arms, walk him out
//   (walk cycle MAJU along the street to the prison) — BISA (march + translate).
// - "sel isolasi ... tanpa jendela" -> the cell: stone room, door slams shut
//   (door angle 0->90 over 8 f + dust puff) — BISA (world prop rotation).
// - "gunung itu meledak" -> crater flash + black column + rocks — BISA (FLASHES +
//   world fx).
// - "Awan panas raksasa meluncur" -> the pyroclastic cloud: a wall of dark
//   orange-grey spheres rolling down the slope toward the town, growing — BISA
//   (world prop group, position + scale animated per frame).
// - "seluruh kota lenyap" -> the cloud engulfs the town; afterwards the town group
//   hides and the RUINS group shows (rubble, broken walls) — BISA (visibility
//   toggle at f1321, no pop: the cloud covers the switch).
// - "mengencingi bajunya ... menyumpalnya ke celah" -> Ludger holds the shirt
//   (prop) to the door slit, kneeling — staged as lean + armTo shirt prop at the
//   slit — BISA (lean + prop; the urination itself is NOT shown, only the shirt
//   being stuffed into the slit — the narration says it, the picture shows the
//   shirt + his desperate face).
// - "tim penyelamat mendengar teriakannya ... menggali" -> rescuers with shovels
//   digging in the rubble, Ludger's hand reaching up — BISA (stand + prop shovel
//   + armTo).
// - "sirkus Barnum dan Bailey" -> big top tent, stage, readable banner, crowd —
//   BISA (world set + crowd).
//
// TABEL KONTINUITAS (every change happens ON SCREEN in the named setup):
// - the volcano: smoking gently (S2) -> ERUPTS (S4, flash + column) -> ash-covered,
//   still smoking thin (S7).
// - the town: intact, lively (S2-S4) -> engulfed by the cloud (S5) -> RUINS (S7).
// - the prison: intact (S3) -> the door slams shut (S3c/S4) -> ruins with the cell
//   STILL STANDING (S7 — the cell is the one building that survived).
// - Ludger: in the street (S2) -> drunk in the bar (S3a) -> dragged to prison
//   (S3b, walking) -> alone in the cell (S3c, S4, S6) -> dug out of the rubble
//   (S7a) -> on the circus stage (S7b/S7c).
// - the machete: in Ludger's hand in the bar (S3a) -> confiscated by the police
//   (S3b, gone from his hand).
// - sky: day blue (S2-S4) -> ash-dark (S5-S6, night preset) -> golden hour (S7).
export const FPS = 30;
export const TOTAL = 2326; // 77.52 s voice (77.52 s); end card overlays the last 5 s
export const D0 = 0; // town ground (m)
export const VOLC_X = -75; // volcano centre x
export const VOLC_Z = -95; // volcano centre z
export const VOLC_H = 115; // volcano height
export const PRISON_X = 32; // prison / cell centre x
export const PRISON_Z = -12; // prison / cell centre z
export const ENDCARD_START = 2176; // last 5 s: Subscribe + Like + Share (visual only)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- story beats (frames at 30 fps, from words.json) ----------------
export const DIA = 0;          // "Dia" 0.00 s — hook punch word
export const SELAMAT = 8;      // "selamat" 0.28 s
export const PENJARA = 118;    // "penjara." 3.92 s — end of the hook paragraph
export const DELAPAN = 145;    // "8" 4.84 s — "Delapan Mei seribu sembilan ratus dua."
export const TAHUN1902 = 155;  // "1902," 5.18 s
export const KOTA = 201;       // "Kota" 6.70 s — Saint-Pierre
export const PELEE = 376;      // "PLA" 12.52 s — Gunung Pelée (Whisper hears "Pelée" as "PLA")
export const LUDGER = 432;     // "Ludger" 14.40 s
export const MALAM = 556;      // "Malam" 18.54 s — start of the action
export const MABUK = 567;      // "Amabuk" 18.90 s — mabuk
export const PARANG = 641;     // "parang." 21.38 s
export const POLISI = 665;     // "Polisi" 22.18 s
export const ISOLASI = 717;    // "isolasi." 23.90 s
export const SEBUAH = 747;     // "Sebuah" 24.90 s — the stone room
export const JENDELA = 832;    // "jendela." 27.74 s
export const HANYA = 841;      // "Hanya" 28.04 s — the narrow slit
export const GUNUNG = 950;     // "gunung." 31.66 s — membelakangi gunung
export const PAGI = 968;       // "Pagi" 32.26 s — start of the snap
export const MELEDAK = 1051;   // "meledak." 35.04 s — THE EXPLOSION
export const AWAN = 1073;      // "Awan" 35.78 s — start of the consequence
export const PANAS = 1078;     // "panas" 35.94 s
export const CEPAT161 = 1144;  // "161" 38.12 s — 161 km per hour
export const DUNIA = 1234;     // "dunia." 41.14 s
export const DALAM = 1255;     // "Dalam" 41.82 s
export const LENYAP = 1321;    // "lenyap," 44.04 s — the whole town is gone
export const TEWAS = 1358;     // "tewas." 45.26 s — thirty thousand people died
export const TAPI = 1381;      // "Tapi" 46.04 s — start of the explanation (the turn)
export const HIDUP = 1435;     // "hidup," 47.84 s — Ludger masih hidup
export const PINTU = 1484;     // "pintu." 49.48 s — hot air through the door slit
export const MENGENCINGI = 1507; // "mengencingi" 50.28 s
export const PANAS2 = 1587;    // "Panas" 52.90 s
export const TERBAKAR = 1685;  // "terbakar." 56.18 s
export const MENAHAN = 1697;   // "menahan" 56.58 s
export const MENUNGGU = 1733;  // "menunggu." 57.76 s
export const EMPAT = 1758;     // "Mepat" 58.60 s — start of the callback
export const TERIAK = 1806;    // "teriakannya" 60.20 s
export const RUNTUHAN = 1829;  // "runtuhan." 60.98 s
export const MEREKA = 1856;    // "Mereka" 61.86 s
export const MENEMUKAN = 1886; // "menemukannya." 62.88 s
export const HIDUP2 = 1916;    // "Hidup," 63.86 s
export const SATU = 1934;      // "satu" 64.48 s — one of only three
export const KOTA2 = 1980;     // "Kota" 66.00 s
export const LUDGER2 = 2003;   // "Ludger" 66.76 s
export const DIAMPUNI = 2010;  // "diampuni" 67.00 s
export const SIRKUS = 2057;    // "sirkus" 68.56 s
export const BARNUM = 2099;    // "Barnum" 69.98 s
export const AMERIKA = 2154;   // "Amerika," 71.80 s
export const NYAWA = 2231;     // "nyawanya." 74.36 s
export const KADANG = 2254;    // "Kadang" 75.12 s
export const TERBAIK = 2307;   // "terbaik." 76.90 s — the last word

// ---------------- beat boundaries (frames) ----------------
// Hook 0-145 | Setting 145-556 | Action 556-968 | Snap 968-1073 |
// Consequence 1073-1381 | Explanation 1381-1758 | Callback 1758-2326 |
// End card overlay 2176-2326 (S8 in SCRIPT.md)

// ---------------- animated world state (0..1, no pop-in anywhere) ----------------
/** white flash at the explosion (f 1051, 6 frames, decaying) — the only flash */
export const FLASHES: number[] = [1051];
export const flashAt = (f: number): number => {
  if (f >= 1051 && f < 1057) return 1 - (f - 1051) / 6;
  return 0;
};
/** the eruption column (0 = gentle crater smoke, 1 = full black eruption column).
 *  Grows 1051->1090, stays full through the consequence, thins to 0.25 by the
 *  callback (the volcano still smokes over the ruins). */
export const eruptAt = (f: number): number => {
  if (f < 1051) return 0;
  if (f < 1090) return smooth((f - 1051) / 39);
  if (f < 1381) return 1;
  if (f < 1758) return 1 - 0.75 * smooth((f - 1381) / 377);
  return 0.25;
};
/** the pyroclastic cloud (0 = not yet, 1 = at full size over the town).
 *  Rolls from the crater to the town 1051->1321 ("lenyap"), holds while the town
 *  dies, dissipates 1381->1500 (the cell explanation happens under clearing ash). */
export const cloudAt = (f: number): number => {
  if (f < 1051) return 0;
  if (f < 1321) return smooth((f - 1051) / 270);
  if (f < 1381) return 1;
  if (f < 1500) return 1 - smooth((f - 1381) / 119);
  return 0;
};
/** cloud centre (x, z): from the crater (-75, -95) to the town centre (20, 12),
 *  following cloudAt; y stays low (the cloud hugs the ground). */
export const cloudPos = (f: number): { x: number; z: number; r: number } => {
  const u = cloudAt(f);
  return { x: -75 + (20 - -75) * u, z: -95 + (12 - -95) * u, r: 12 + 55 * u };
};
/** the town is gone once the cloud arrives ("lenyap," f1321): intact town hides,
 *  ruins show. The cloud covers the switch (no visible pop). */
export const townGone = (f: number): boolean => f >= 1321;
/** orange glow in the cell door slit: pulsing in the hook (the heat is coming),
 *  dark while Ludger is locked up (S3), blazing from the explosion (f1051),
 *  cooling through the explanation (1381->1758), gone in the callback. */
export const cellGlowAt = (f: number): number => {
  if (f < 145) return 0.55 + 0.25 * Math.sin(f * 0.12); // hook: pulsing orange
  if (f < 1051) return 0.12; // locked up, a faint warm slit
  if (f < 1090) return 0.12 + 0.88 * smooth((f - 1051) / 39); // the blast lights the slit
  if (f < 1381) return 1;
  if (f < 1758) return 1 - 0.8 * smooth((f - 1381) / 377); // cooling ash
  return 0.2;
};
/** the prison door: open (1 = 100 deg open) while Ludger is brought in (S3b),
 *  SLAMS shut over 8 f at f 950 ("membelakangi gunung." — the last word before
 *  "Pagi harinya"), stays shut. Returns the door angle in radians (0 = shut). */
export const doorAt = (f: number): number => {
  if (f < 950) return 1.75; // wide open
  if (f < 958) return 1.75 * (1 - smooth((f - 950) / 8)); // SLAM
  // FIX S7a (4 Des 2026): in S7a (f>=1758) the rescue team has opened the door to
  // dig Ludger out — open again (the hard cut at 1758 hides the state change;
  // S6b never shows the door). Before this the door stayed shut and hid Ludger.
  // PILIHAN B (4 Des 2026, run 4 Des): Pilihan A GAGAL — pintu terbuka ke LUAR
  // (1.75) tetap menutupi ~setengah wajah+badan Ludger di x=32 (stills 21:33/
  // 21:37 UTC: panel di ~61-64% lebar frame, Ludger ~66-78%, gelombang tak
  // kelihatan). Pintu kini mengayun KE DALAM sel (-1.75; world.ts: rotation.y =
  // -doorAt): panel berakhir di ~(31.2, -10.2) di dalam sel, tersembunyi di balik
  // dinding selatan dari kamera luar — ambang pintu bersih, Ludger utuh.
  // Hanya berlaku f>=1758 (S7a; S7b/S7c sirkus, penjara tak terlihat).
  if (f >= 1758) return -1.75;
  return 0;
};
/** Ludger's walk from the bar to the prison (S3b, f 665-950): from the bar door
 *  (-15, 25) to the prison door (32, -9.5). He actually ADVANCES (treadmill = bug).
 *  Returns his ground position; the two policemen flank him (offsets in cast.ts). */
export const ludgerWalkAt = (f: number): { x: number; z: number; walking: boolean } => {
  if (f < 665) return { x: -15, z: 25, walking: false };
  if (f < 950) {
    const u = smooth((f - 665) / 285);
    return { x: -15 + (32 - -15) * u, z: 25 + (-9.5 - 25) * u, walking: true };
  }
  return { x: 32, z: -9.5, walking: false };
};

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night" | "silver";
export type Crowd = "hook" | "setting" | "action" | "snap" | "explain" | "consequence" | "callback";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 145, light: "night", crowd: "hook", tau: (t) => t },        // hook: STOP SCROLL — Ludger's shocked face in the dark cell, orange slit glow
  { id: 2, a: 145, b: 556, light: "day", crowd: "setting", tau: (t) => t },     // setting: Saint-Pierre, the prettiest town in the Caribbean, Pelée smoking
  { id: 3, a: 556, b: 968, light: "day", crowd: "action", tau: (t) => t },      // action: bar fight, arrest, the walk to prison, the cell
  { id: 4, a: 968, b: 1073, light: "day", crowd: "snap", tau: (t) => t },       // snap: the morning, then the mountain explodes
  { id: 5, a: 1073, b: 1381, light: "night", crowd: "consequence", tau: (t) => t }, // consequence: the pyroclastic cloud, the town is gone
  { id: 6, a: 1381, b: 1758, light: "night", crowd: "explain", tau: (t) => t }, // explanation: inside the cell — the shirt in the slit, holding his breath
  { id: 7, a: 1758, b: TOTAL, light: "golden", crowd: "callback", tau: (t) => t }, // callback: the rescue + the Barnum & Bailey circus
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
// S1 hook — STOP SCROLL. S1a: EXTREME close-up of Ludger's shocked face in the dark
// cell (he sits against the east wall at x 33.2, z -12.2); the orange slit glows
// behind the camera-left. S1b (cut f=70): a touch wider — Ludger + the door with
// its glowing slit in frame.
const S1a = (f: number) => dolly([31.1, 1.5, -12.9], [33.1, 1.35, -12.2], pushK(f, 0, 0.0022), { fov: 38 });
// NOTE (serializer fix 3 Des 2026): S1b's look was [32.4, 1.2, -11.2], the midpoint
// between Ludger (33.2, -12.2) and the door slit (32.0, -9.06) — but at ~2.4 m range
// with the narrow 9:16 horizontal FOV that put BOTH ~30 deg off-axis, so the whole
// 2.5 s shot showed an empty cell (qa-s1b frames). Ludger and the slit are 47 deg
// apart from this camera and cannot share a frame, so the look now points AT Ludger
// as he turns toward the door ("penjara." f118); the orange slit spill on the floor
// still reads at the frame's bottom-right.
const S1b = (f: number) => dolly([31.0, 1.7, -13.1], [33.2, 1.3, -12.2], pushK(f, 70, 0.0018), { fov: 46 });
// S2 setting: the town + the volcano. S2a: wide from the harbour looking north —
// the street in the foreground, the town midground, Pelée looming behind (boom
// RISE). S2b (cut at 300f): medium down the main street — pastel houses,
// crowd, volcano in the background. S2c (glide at 432f): medium on Ludger walking
// toward the bar.
const S2a = (f: number) => dolly([18, 9 + (f - 145) * 0.02, 62], [-10, 30, -60], pushK(f, 145, 0.001), { fov: 52 }); // boom RISE: +3.1 m across the establishing wide
const S2b = (f: number) => dolly([2, 2.6, 20], [25, 2, 10], pushK(f, 300, 0.0015), { fov: 44 });
const S2c = (f: number) => dolly([10, 2.6, 18], [20, 1.5, 12], pushK(f, 432, 0.0015), { fov: 44 });
// S3 action — the bar, the arrest, the walk. S3a: inside the bar — Ludger + the
// other man at the table, bottles, the hanging lamp. S3b (cut at POLISI 665f):
// TRACKING the walk to prison — the camera follows Ludger + the two policemen
// with a 5-frame trailing lag + look-ahead (like the railroad train tracking).
// S3c (cut at HANYA 841f): medium on the prison — the stone building, the door
// standing open, Ludger being pushed inside.
const S3a = (f: number) => dolly([-12.5, 2.2, 28.5], [-16.5, 1.4, 23], pushK(f, 556, 0.0015), { fov: 44 });
const S3b = (f: number) => {
  const lag = ludgerWalkAt(f - 5), ah = ludgerWalkAt(f + 8);
  // TRACKING the walk to prison — the camera trails 9 m behind-LEFT (south-west)
  // of Ludger at HEIGHT 5.5 (a high trailing wide): the low (y=2.8) version put
  // the camera path through the bar itself (f665-753: sightline blocked by the
  // west/east walls, blank brown wall for ~3 s, s3b.jpg f750), and trailing NORTH
  // (-9/-12) ran the sight-ray through the street palms/lamps/crates (clearance
  // FAIL: lamp-8 0.67-0.92 m, crate-24 0.28-0.62 m, 1-3 palm hits). At y=5.5 the
  // camera flies OVER the bar's 3.2 m walls (sight-ray >=1 m above the wall tops)
  // and the walk reads as a high wide tracking shot through the town.
  return dolly([lag.x - 9, 5.5, lag.z + 7], [ah.x + 2, 1.5, ah.z], pushK(f, 665, 0.0012), { fov: 44 });
};
const S3c = (f: number) => dolly([27, 2.4, -3.5], [32, 1.6, -11], pushK(f, 841, 0.0015), { fov: 42 });
// S4 snap — the morning + the explosion. S4a: peaceful morning wide — the town,
// the sea, Pelée. S4b (cut at the explosion 1051f): close on the crater as it
// tears open — the flash lands on this cut.
const S4a = (f: number) => dolly([15, 12, 70], [-30, 40, -80], pushK(f, 968, 0.001), { fov: 50 });
const S4b = (f: number) => dolly([-38, 32, -18], [-75, 105, -95], pushK(f, 1051, 0.0018), { fov: 40 });
// S5 consequence — the cloud. S5a: wide from the harbour — the black-orange wall
// rolling down the slope toward the town. S5b (cut at DUNIA 1234f): close on the
// cloud engulfing the first houses.
const S5a = (f: number) => dolly([30, 25, 80], [-40, 30, -60], pushK(f, 1073, 0.001), { fov: 52 });
const S5b = (f: number) => dolly([5, 8, 42], [-12, 15, -30], pushK(f, 1234, 0.0015), { fov: 46 });
// (the look target is the pyroclastic cloud itself, high over the town — aiming
// at the house at (12,6,0) made the sight-ray guard CULL that house at build
// time, leaving a gap in the north row; the cloud is the subject here)
// S6 explanation — inside the cell. S6a: medium — Ludger stuffing the shirt into
// the slit, the orange glow cooling. S6b (cut at 1567f): close-up of Ludger's
// face, holding his breath, soot on his cheeks.
// NOTE (serializer fix 3 Des 2026): S6a's look was [32.8, 1.0, -11.2], the midpoint
// between Ludger's two S6 positions — but at ~2.3 m range with the narrow 9:16
// horizontal FOV (~12 deg half) that put Ludger 17-20 deg off-axis, i.e. OUT of
// frame for the whole 6.2 s shot (s6check f1500 showed an empty cell corner).
// Ludger stands at (32.4, -10.6) for ALL of S6a (he only moves at MENUNGGU f1733,
// inside S6b), so the look now points AT him; FOV 42->46 and a gentler push keep
// him whole (60-85% of frame height) through the shot.
const S6a = (f: number) => dolly([31.0, 1.5, -13.0], [32.4, 1.25, -10.6], pushK(f, 1381, 0.0012), { fov: 46 });
const S6b = (f: number) => dolly([31.6, 1.6, -12.6], [32.4, 1.4, -10.6], pushK(f, 1567, 0.0018), { fov: 38 }); // serializer fix 3 Des 2026: look was [33.0, 1.4, -12.2] (Ludger's spot only after MENUNGGU f1733) — for f1567-1733 he stands at (32.4, -10.6), 52 deg off-axis, so the close-up showed an empty wall (s6b.jpg f1650); now points at (32.4, -10.6)
// S7 callback — golden hour. S7a: the rescue at the ruins — the team digging at
// the prison rubble, Ludger's hand reaching up. S7b (cut at 1980f): the circus
// wide — the big top, the crowd, golden light. S7c (cut at AMERIKA 2154f): medium
// on Ludger on the stage, the readable banner behind him.
const S7a = (f: number) => dolly([24, 4, 0], [32, 1, -9.8], pushK(f, 1758, 0.0015), { fov: 44 }); // FIX S7a percobaan 2 (4 Des 2026): look tadinya [32, 1, -11] (interior sel) — Ludger di (32, 0, -8.6) jatuh ~87% lebar frame, terpotong tepi kanan (stills mini 20:38 UTC); look kini menatap ambang pintu/Ludger (~61% lebar frame, utuh)
const S7b = (f: number) => dolly([78, 10 + (f - 1980) * 0.015, 6], [98, 4, -25], pushK(f, 1980, 0.001), { fov: 52 }); // boom RISE: +2.6 m across the circus wide
const S7c = (f: number) => dolly([91, 3, -11], [98, 2.5, -25], pushK(f, 2154, 0.0015), { fov: 42 });

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 70, cut: true, s: S1b }, // hard cut at 2.3 s: the face -> face + glowing door slit
  ],
  2: [
    { f: 145, s: S2a },
    // hard cut (not a 30 f glide): the glide flew the camera low over the street
    // and its sight-rays culled 3 north-row houses + 3 palms at build time
    // (clearance check, 3 Des 2026) — big reframes are cuts (skill)
    { f: 300, cut: true, s: S2b },
    { f: 432, dur: 30, s: S2c },
  ],
  3: [
    { f: 556, s: S3a },
    { f: 665, cut: true, s: S3b },
    { f: 841, cut: true, s: S3c },
  ],
  4: [
    { f: 968, s: S4a },
    { f: 1051, cut: true, s: S4b }, // hard cut ON the explosion
  ],
  5: [
    { f: 1073, s: S5a },
    { f: 1234, cut: true, s: S5b },
  ],
  6: [
    { f: 1381, s: S6a },
    { f: 1567, cut: true, s: S6b },
  ],
  7: [
    { f: 1758, s: S7a },
    // hard cut (not a 28 f glide): the glide flew the camera THROUGH the church
    // nave and its sight-rays culled 2 north-row houses at build time
    // (clearance check, 3 Des 2026) — big reframes are cuts (skill)
    { f: 1980, cut: true, s: S7b },
    { f: 2154, cut: true, s: S7c },
  ],
};

// impact kick: the explosion (big, 1051f) + the door SLAM (small, 950f). Flip sign
// every frame, decay over 7 f. Shake HANYA at these two impacts, lalu reda.
const KICKS: [number, number][] = [
  [1051 / FPS, 0.5],
  [950 / FPS, 0.18],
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
