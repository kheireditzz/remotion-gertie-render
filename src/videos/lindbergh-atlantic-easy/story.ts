// Timeline of the Lindbergh short — "Dia Terbang Sendirian Melintasi Samudra —
// Tak Ada yang Yakin Dia Akan Sampai." (Video 61, versi Indo, True Toon Tales).
// Vertical 9:16, 720x1280, 30 fps, 2369 frames (78.96 s voice Conor ID speed 160,
// words.json: ~/cartoon-shorts-10/lindbergh-atlantic/voice-indo/words.json,
// 237 heard words, last word ends 78.68 s).
// Shots timed to the voice words; camera grammar from the bridge short: continuous
// slow push-ins (creeping holds), smootherstep glides 24-32 f, big reframes are cuts,
// NO camera shake anywhere (skill TANPA GLITCH/TANPA GETAR), no hand-held float,
// no whip-pans. Every visual reaction lands 0-3 frames before its word.
//
// WORLD LAYOUT (metres, y=0 ground, flight along +x):
// - Roosevelt Field: x -120..120, runway centreline z=0 (dirt strip), hangars at
//   z=-28, crowd lines z=+10..+16, telephone poles + wires at x=88 (runway end).
// - Atlantic Ocean: x 140..400, water plane y=0.05, fog + storm + rain (S5).
// - Coast + Le Bourget: x 420..560 grass; Paris skyline + lights x 500..540;
//   the Le Bourget crowd (SANGAT BANYAK) x 430..470, z -20..20.
// - The Spirit of St. Louis: high-wing monoplane, silver fuselage, dark wing,
//   8.4 m long, 14 m span, radial engine + 2-blade prop, fixed gear, periscope.
//   Reference: ref-photos/spirit-*.jpg (3-view blueprint + postcard + front).
// Camera safety (Video 17 lesson): no tall prop within 5 m of any camera path —
// enforced in world.ts (camClear) and verified by check-clearance.py.
//
// SCRIPT.md (parent, pakai apa adanya): 8 shot — S1 hook close-up wajah lelah di
// kokpit malam hujan; S2 Roosevelt Field 1927 kerumunan BANYAK + pesawat perak;
// S3 Lindbergh di samping pesawat; S4 takeoff tracking rendah, nyaris kabel telepon;
// S5 samudra kabut + badai + kokpit gelap + periskop + hujan menampar wajah;
// S6 fajar kabut terbelah; S7 garis pantai + lampu Paris + Le Bourget kerumunan
// SANGAT BANYAK; S8 mendarat + kerumunan mengangkat Lindbergh + end card.
// "Spirit of St. Louis", Roosevelt Field, Le Bourget = FAKTA sejarah (SCRIPT.md).
// Karakter TETAP stickman (Bimo dkk. — perintah Kondo 3 Des 2026).
//
// RIG CHECK (every script action: BISA, or "Stage it as" — skill 3d-video-studio):
// - "terbang sendirian melintasi Atlantik" -> plane translates FORWARD over the
//   ocean, prop spinning, Lindbergh in the cockpit — BISA (planeAt: forward
//   translate, never in place).
// - "menawarkan $25.000" -> Orteig (boss) holds up a prize board "$25,000" —
//   BISA (stand + readable board prop in world.ts).
// - "Empat orang sudah mati... Tiga luka... Dua hilang" -> crowd faces turn
//   grave one by one (expr changes at FOUR/THREE_HURT/TWO_LOST) — BISA (expr swap).
// - "rencana gila: terbang SENDIRIAN" -> Lindbergh points at the map, then at
//   himself, then climbs in — BISA (point + climb = walk forward into cockpit).
// - "nyaris menyenggol kabel telepon" -> plane passes UNDER the wires at x=88,
//   wires visibly sag just above the wing — BISA (world prop + tracking cam).
// - "kabut menelan pesawatnya" -> fog closes in (per-shot fog near/far) — BISA.
// - "mengintip lewat periskop" -> Lindbergh leans to the periscope tube on the
//   cockpit side — BISA (lean + small tube prop on the plane).
// - "membuka jendela... hujan menampar wajahnya" -> rain streaks + Lindbergh
//   face wet, head tilted into the rain — BISA (rain meshes + expr).
// - "melihat hantu di dalam kokpit" -> a faint pale ghost card behind him, brief
//   (f 1585-1609), JANGAN berlebihan — BISA (fx card, low opacity via soft).
// - "kabut pecah saat fajar" -> fog lifts (fog far 90 -> 300 across S6) — BISA.
// - "lebih dari seratus ribu orang menunggu" -> the Le Bourget crowd: MANY
//   billboards in rows (cast.ts) — BISA (crowd billboards, instanced draws).
// - "kerumunan mengangkat Lindbergh di bahu" -> Lindbergh card raised above the
//   crowd (y +1.6 m) with arms up, crowd cheering — BISA (raised place + wave).
//
// TABEL KONTINUITAS (every change happens ON SCREEN in the named setup):
// - the Spirit: parked at Roosevelt (S2-S3) -> takeoff roll + climb (S4) ->
//   over the ocean in fog/storm (S5) -> dawn above the clouds (S6) ->
//   descending over the coast + Paris (S7) -> landing roll + stopped (S8).
// - Lindbergh: in the cockpit at night (S1 flash-forward) -> beside the plane
//   with the map (S3) -> in the cockpit for takeoff (S4) -> fighting sleep in
//   the dark cockpit (S5) -> relieved + worried at dawn (S6) -> waving at the
//   crowd (S7) -> lifted on shoulders (S8).
// - sky: night rain (S1) -> morning day (S2-S4) -> night storm fog (S5) ->
//   golden dawn (S6) -> golden dusk over Paris (S7) -> night, city lights (S8).
// - the crowd: 500 at Roosevelt (S2-S4, holding breath at WIRES) -> none over
//   the ocean (S5-S6) -> 100.000+ at Le Bourget (S7-S8, surging at LAND).
export const FPS = 30;
export const TOTAL = 2369; // 78.96 s voice (78.96 s); end card overlays the last 5 s
export const D0 = 0; // ground (m)
export const RUNWAY_Z = 0; // runway centreline
export const WIRES_X = 88; // telephone wires at the runway end (the near-miss)
export const FIELD_X0 = -120; // Roosevelt Field west edge
export const OCEAN_X0 = 140; // Atlantic starts here
export const COAST_X = 420; // French coastline
export const BOURGET_X = 450; // Le Bourget airfield centre
export const ENDCARD_START = 2219; // last 5 s: Subscribe + Like + Share (visual only)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- story beats (frames at 30 fps, from words.json) ----------------
export const HOOK_END = 104;      // "sampai." 3.48 s — hook punch word
export const YEAR = 119;          // "Tahun" 3.96 s — start of the setting
export const FOUR = 307;          // "Mepat" (Empat) 10.24 s — four men died
export const THREE_HURT = 347;    // "3" 11.58 s — three badly hurt
export const TWO_LOST = 376;      // "2" 12.54 s — two vanished
export const CHARLES = 414;       // "Charles" 13.80 s — start of action 1
export const SPIRIT = 615;        // "spirit" 20.50 s — Spirit of St. Louis
export const TAKEOFF = 646;       // "pukul" 21.52 s — 07:52, takeoff begins
export const ROLL = 733;          // "meluncur" 24.42 s — speeding down the field
export const WIRES = 859;         // "menyenggol" 28.64 s — nearly clipped the wires
export const CROWD500 = 918;      // "500" 30.60 s — five hundred held their breath
export const OCEAN = 968;         // "di" 32.26 s — over the ocean
export const STORM = 1037;        // "badai" 34.58 s — the storm battered its wings
export const SLEEP = 1081;        // "kantuk" 36.02 s — sleep, the most dangerous enemy
export const RADIO = 1168;        // "Lindbergh" 38.92 s — no radio, no parachute
export const PERISCOPE = 1338;    // "mengintip" 44.60 s — peeked through a periscope
export const WINDOW = 1380;       // "Dia" 46.00 s — opened the side window
export const RAIN_FACE = 1435;    // "hujan" 47.84 s — rain slapped his face
export const GHOST = 1585;        // "hantu" 52.82 s — seeing ghosts in the cockpit
export const LUCKILY = 1609;      // "Untungnya" 53.62 s — the fog broke at dawn
export const UNLUCKILY = 1684;    // "Sayangnya" 56.12 s — fuel almost gone (record scratch 0.4 s before, f 1672)
export const COAST = 1805;        // "Lalu" 60.16 s — then he saw it: the coastline
export const SHORE = 1837;        // "garis" 61.24 s — the coastline
export const LIGHTS_PARIS = 1867; // "lampu" 62.24 s — the lights of Paris
export const BOURGET = 1925;      // "lebur" (Le Bourget) 64.16 s — Le Bourget airfield
export const HUNDRED = 1967;      // "100" 65.56 s — more than a hundred thousand waiting
export const NIGHT21 = 2010;      // "Malam" 67.00 s — the night of May 21
export const LAND = 2065;         // "menarat" (mendarat) 68.82 s — the Spirit landed
export const MILES = 2089;        // "3600" 69.62 s — three thousand six hundred miles
export const ALONE = 2173;        // "Sendirian" 72.44 s — Alone.
export const SINCE = 2197;        // "sejak" 73.24 s — since that night

// ---------------- beat boundaries (frames) ----------------
// Hook 0-119 | Setting 119-414 | Action 1 414-646 | Takeoff 646-968 |
// Ocean 968-1609 | Dawn 1609-1805 | Paris 1805-2010 | Landing 2010-2369 |
// End card overlay 2219-2369 (S8 in SCRIPT.md)

// ---------------- animated world state (0..1, no pop-in anywhere) ----------------
/** no white flash in this video (no explosion, no lightning) */
export const FLASHES: number[] = [];
export const flashAt = (_f: number): number => 0;
/** fog: how thick the ocean fog is (0 = clear, 1 = swallowed). S5 the plane is
 *  swallowed (f 968-1500), then it thins toward dawn; S6 it breaks open. */
export const fogAt = (f: number): number => {
  if (f < OCEAN) return 0;
  if (f < 1500) return 1;
  if (f < LUCKILY) return 1 - smooth((f - 1500) / (LUCKILY - 1500));
  return 0;
};
/** rain: 1 while it rains (hook night + ocean storm), 0 elsewhere. Fades over
 *  12 f so it never pops in/out. */
export const rainAt = (f: number): number => {
  if (f < 119) return 1;
  if (f < 131) return 1 - (f - 119) / 12;
  if (f < OCEAN) return 0;
  if (f < 980) return (f - OCEAN) / 12;
  if (f < 1560) return 1;
  if (f < 1572) return 1 - (f - 1560) / 12;
  return 0;
};
/** storm wobble of the plane (roll, radians) — ocean storm only, smooth sines */
export const stormRoll = (f: number): number => {
  if (f < OCEAN || f >= LUCKILY) return 0;
  const u = smooth((f - OCEAN) / 40) * (1 - smooth((f - (LUCKILY - 40)) / 40));
  return u * (0.08 * Math.sin(f * 0.11) + 0.05 * Math.sin(f * 0.043));
};
/** the ghost in the cockpit: faint, brief (GHOST..LUCKILY), fades in/out */
export const ghostAt = (f: number): number => {
  if (f < GHOST || f >= LUCKILY) return 0;
  return Math.min(smooth((f - GHOST) / 15), 1 - smooth((f - (LUCKILY - 15)) / 15)) * 0.55;
};

// ---------------- the Spirit of St. Louis ----------------
const lerpKeys = (keys: [number, number][], f: number): number => {
  let x = keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [f0, x0] = keys[i - 1], [f1, x1] = keys[i];
    if (f >= f0 && f <= f1) return x0 + (x1 - x0) * smooth((f - f0) / Math.max(1, f1 - f0));
    x = x1;
  }
  return x;
};
// plane centre x keys (hard cuts at shot boundaries hide the repositioning,
// like the railroad hook->setting reset: S1 night ocean -> S2 parked at Roosevelt)
const PLANE_X: [number, number][] = [
  [0, 200], [119, 200], [120, -10], [414, -10], [646, -70], [733, -40], [820, 30],
  [859, 88], [900, 110], [968, 140], [1168, 220], [1380, 280], [1609, 360],
  [1805, 410], [1925, 445], [2010, 458], [2065, 455], [2197, 432], [2369, 432],
];
const PLANE_Y: [number, number][] = [
  [0, 14], [119, 14], [120, 0], [646, 0], [820, 0], [859, 0.5], [900, 4], [968, 8],
  [1168, 12], [1380, 11], [1609, 12], [1805, 11], [1925, 6], [2010, 2], [2065, 0],
  [2369, 0],
];
export type PlaneState = { x: number; y: number; z: number; roll: number; pitch: number; visible: boolean };
export const planeAt = (f: number): PlaneState => {
  const x = lerpKeys(PLANE_X, f), y = lerpKeys(PLANE_Y, f);
  // pitch: nose-up while climbing out (820-968), nose-down on the descent (1805-2065)
  let pitch = 0;
  if (f >= 820 && f < 968) pitch = 0.06 * smooth((f - 820) / 60) * (1 - smooth((f - 920) / 48));
  if (f >= 1805 && f < 2065) pitch = -0.04 * smooth((f - 1805) / 60);
  return { x, y, z: 0, roll: stormRoll(f), pitch, visible: true };
};
/** Lindbergh's position: beside the plane (S3), in the cockpit (S1/S4/S5/S6/S7),
 *  lifted on shoulders (S8 end). The cockpit seat is ~1.0 m above the plane
 *  centre, 1.2 m behind the nose. */
export const lindberghAt = (f: number): { x: number; y: number; z: number; lifted: boolean } => {
  const p = planeAt(f);
  if (f >= 414 && f < 540) return { x: -8.5, y: 0, z: 2.2, lifted: false }; // beside the plane, pointing at the map
  if (f >= 540 && f < 646) return { x: p.x - 1.0, y: p.y + 0.4, z: 1.6, lifted: false }; // climbing into the cockpit
  if (f >= 2197) return { x: 440, y: 0, z: 4, lifted: true }; // lifted on shoulders at Le Bourget
  if (f >= 2010) return { x: p.x - 1.0, y: p.y + 0.4, z: 1.6, lifted: false }; // in the cockpit, landing
  return { x: p.x - 1.0, y: p.y + 1.0, z: 0.9, lifted: false }; // in the cockpit (S1/S4/S5/S6/S7)
};

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night" | "silver";
export type Crowd = "hook" | "setting" | "action" | "takeoff" | "ocean" | "dawn" | "paris" | "landing";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 119, light: "night", crowd: "hook", tau: (t) => t },       // hook: STOP SCROLL — tired face in the dark cockpit, rain, black ocean
  { id: 2, a: 119, b: 414, light: "day", crowd: "setting", tau: (t) => t },    // setting: Roosevelt Field 1927 — hangars, BIG crowd, silver Spirit
  { id: 3, a: 414, b: 646, light: "day", crowd: "action", tau: (t) => t },     // action 1: Lindbergh beside the plane, map, climbs in
  { id: 4, a: 646, b: 968, light: "day", crowd: "takeoff", tau: (t) => t },    // takeoff: low tracking, nearly the telephone wires
  { id: 5, a: 968, b: 1609, light: "night", crowd: "ocean", tau: (t) => t },   // ocean: fog swallows the plane, storm, dark cockpit, periscope, rain
  { id: 6, a: 1609, b: 1805, light: "golden", crowd: "dawn", tau: (t) => t },  // dawn: the fog breaks, first light, silver wing shining
  { id: 7, a: 1805, b: 2010, light: "golden", crowd: "paris", tau: (t) => t }, // Paris: coastline, city lights, Le Bourget — a HUGE crowd
  { id: 8, a: 2010, b: TOTAL, light: "night", crowd: "landing", tau: (t) => t }, // landing + end card: touchdown, crowd lifts Lindbergh
];
/** crossfades (frames) at place/time changes; longer (18 f) at the landing echo */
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
// S1 hook — STOP SCROLL. S1a: Lindbergh's tired face BIG in the dark cockpit,
// rain on the window, black ocean below (push-in 6-10%/s). S1b (cut f=60): the
// plane small over the black ocean in the rain — the scale of the night.
const S1a = (f: number) => dolly([197.8, 16.4, 2.6], [199, 16.3, 0.9], pushK(f, 0, 0.0022), { fov: 40 }); // serializer fix 3 Des 2026: look was [199, 15.0, 0.9] (Lindbergh's feet) — his face (y~16.5) sat ~23 deg above centre, cut off at the top (hook.jpg f30), camera 4.4 m away (medium). Now 2.1 m, aimed at his face, head+shoulders ~60% of frame.
const S1b = (f: number) => dolly([182, 19, 26], [204, 13, 0], pushK(f, 60, 0.0012), { fov: 50 });
// S2 setting: the field wide (S2a, boom RISE), then medium on the $25,000 prize
// board + the crowd's grave faces (S2b glides in at 300f).
const S2a = (f: number) => dolly([-72, 9 + (f - 119) * 0.015, 40], [-10, 1, 0], pushK(f, 119, 0.0012), { fov: 52 });
const S2b = (f: number) => dolly([-24, 2.8, 12], [-12, 1.4, 3], pushK(f, 300, 0.0015), { fov: 44 });
// S3 action 1: medium on Lindbergh beside the plane, pointing at the map (S3a);
// then he climbs into the cockpit and waves (S3b glides in at 540f).
const S3a = (f: number) => dolly([-15, 2.6, 8.5], [-9, 1.4, 1], pushK(f, 414, 0.0015), { fov: 44 });
const S3b = (f: number) => dolly([-14.5, 3.2, 6.5], [-10, 1.8, 0], pushK(f, 540, 0.0015), { fov: 42 });
// S4 takeoff — tracking. S4a: the camera TRACKS the plane low along the runway
// as it accelerates (5-frame trailing lag + look-ahead 4 m, like the railroad
// tracking shots). S4b (cut at WIRES 859f): low angle at the runway end — the
// plane passes UNDER the telephone wires, the crowd gasping.
const S4a = (f: number) => { const lag = planeAt(f - 5), p = planeAt(f); return dolly([lag.x - 8, 2.4, 5], [p.x, 1.2, 0], pushK(f, 646, 0.0012), { fov: 44 }); }; // serializer fix 3 Des 2026: look-ahead +4 m + side offset z=10 pushed the plane 17.6 deg off-axis (outside the 9:16 half-FOV ~12.8 deg) by f818 — the plane left the frame before the S4b cut (cut818-822.jpg empty runway); now the look sits on the plane, camera trails 8 m at z=5 (~3-7 deg off-axis across S4a).
const S4b = (f: number) => dolly([74, 1.8, 9], [90, 3.5, 0], pushK(f, 859, 0.0015), { fov: 46 });
// S5 ocean — fog + storm. S5a: the plane swallowed by fog, tracking wide.
// S5b (cut at RADIO 1168f): the dark cockpit close-up — Lindbergh + periscope.
// S5c (cut at WINDOW 1380f): the side window — rain slapping his face.
const S5a = (f: number) => { const p = planeAt(f); return dolly([p.x - 13, p.y + 4, 15], [p.x + 2, p.y, 0], pushK(f, 968, 0.001), { fov: 48 }); };
const S5b = (f: number) => { const p = planeAt(f); return dolly([p.x - 3.4, p.y + 3.5, 4.6], [p.x - 1, p.y + 2.3, 0.9], pushK(f, 1168, 0.0018), { fov: 40 }); }; // serializer fix 4 Des 2026: same root cause as S1a (look was at feet y=p.y+1, face ~1.5 above centre, head cut at top) — aim at face, camera up the same +1.3, distance/fov unchanged so the periscope stays in frame.
const S5c = (f: number) => { const p = planeAt(f); return dolly([p.x - 1.5, p.y + 3.3, 5.2], [p.x - 1, p.y + 2.3, 0.9], pushK(f, 1380, 0.0018), { fov: 40 }); }; // serializer fix 4 Des 2026: same as S5b — look was at feet, aim at face.
// S6 dawn: wide above the cloud sea, the silver wing shining in the first light.
const S6a = (f: number) => { const p = planeAt(f); return dolly([p.x - 15, p.y + 4, 18], [p.x + 2, p.y, 0], pushK(f, 1609, 0.0012), { fov: 50 }); };
// S7 Paris: the coastline + city lights wide (S7a), then the Le Bourget crowd,
// HUGE, the plane coming down over them (S7b glides in at 1925f).
const S7a = (f: number) => dolly([392, 16, 30], [455, 2, 0], pushK(f, 1805, 0.001), { fov: 52 });
const S7b = (f: number) => dolly([428, 5, 26], [452, 3, 0], pushK(f, 1925, 0.0012), { fov: 50 });
// S8 landing: low tracking as the Spirit touches down and rolls (S8a); then the
// crowd lifts Lindbergh on their shoulders (S8b, cut at SINCE 2197f).
const S8a = (f: number) => { const p = planeAt(f); return dolly([p.x - 11, 2.6, 11], [p.x + 3, 1, 0], pushK(f, 2010, 0.0012), { fov: 44 }); };
const S8b = (f: number) => dolly([432, 3.2, 14], [440, 2.2, 4], pushK(f, 2197, 0.0012), { fov: 44 });

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 60, cut: true, s: S1b },
  ],
  2: [
    { f: 119, s: S2a },
    { f: 300, dur: 30, s: S2b },
  ],
  3: [
    { f: 414, s: S3a },
    { f: 540, dur: 28, s: S3b },
  ],
  4: [
    { f: 646, s: S4a },
    { f: 859, cut: true, s: S4b },
  ],
  5: [
    { f: 968, s: S5a },
    { f: 1168, cut: true, s: S5b },
    { f: 1380, cut: true, s: S5c },
  ],
  6: [
    { f: 1609, s: S6a },
  ],
  7: [
    { f: 1805, s: S7a },
    { f: 1925, dur: 28, s: S7b },
  ],
  8: [
    { f: 2010, s: S8a },
    { f: 2197, cut: true, s: S8b },
  ],
};

// impact kick: NONE in this video — the landing is a smooth touchdown, and the
// skill forbids camera shake except one deliberate impact (there is no explosion
// here). kickAt stays as a no-op so world.ts/cast.ts keep their shape.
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
