// Timeline of the Tambora 1815 short — "A Volcano in Indonesia Stole Summer From the
// Whole World" (Video 27, True Toon Tales).
// Vertical 9:16, 720x1280, 30 fps, 2442 frames (81.38 s voice, words.json:
// ~/cartoon-shorts-10/tambora/voice/words.json, 264 words). Shots timed to the voice
// words; camera grammar from the bridge short: continuous slow push-ins (creeping holds),
// smootherstep glides 24-32 f, big reframes are cuts, impacts are 7-frame kicks that
// flip sign every frame, no hand-held float, no whip-pans. Every visual reaction lands
// 0-3 f before its word.
//
// KUALITAS REFERENSI — VIDEO ES PUTER (Kondo, 2 Des 2026): round smooth shapes
// (sphere tree canopies, big round character heads + full round bodies, high-segment
// cylinders/cones), characters BIG in frame (medium/close-up dominant, 60-70% frame
// height), warm soft light, harmonious palette, a CLEAN cutaway (the ash curtain sliding
// across the sun, like the es puter bucket), cameras wide -> medium -> close-up ->
// cutaway -> high angle -> golden hour. No sharp boxes, no facets.
//
// WORLD LAYOUT (metres, y=0 ground, front faces +z):
// - Mount Tambora at (0,0,-90): stratovolcano cone, radius 60, height 55, crater on top.
//   The ash column rises above the crater when it erupts.
// - The Sumbawa village at the origin: thatched houses, green rice fields, palm trees,
//   villagers. The volcano looms behind the village (base edge z=-30).
// - The New England farm at (-60,0,-40): farmhouse, golden wheat field, snow in June.
// - The Geneva villa at (60,0,-40): villa + Lake Geneva behind it (z -55..-75), Mary
//   Shelley writing at her desk inside by a rainy window.
// Camera lesson from Video 17 (D.B. Cooper v3): a tree trunk 1.3 m from the S1b camera
// swept a 98% dark-red void across the frame. Every camera path here keeps >= 5 m from
// every tree trunk — palms at x +/-12..16, farm/villa trees >= 7 m from their cameras.
// Verified by ~/workspace/cartoon-shorts-10/tambora/check-clearance.py.
//
// RIG CHECK (every script action: BISA, or "Stage it as" — skill 3d-video-studio):
// - "exploded so hard it stole summer" -> the hook: CLOSE-UP of the ash column
//   erupting + a villager's shocked face, from frame 0 — BISA (ash column = 3D cone
//   that grows; villager card draws "shock").
// - "rumbled and smoked" -> smoke puffs rise from the crater — BISA (grey spheres rise).
// - "ash fell like black snow" -> dark ash particles fall over the village — BISA
//   (particle dots falling, village cards look up).
// - "the whole top of the mountain blew off" -> the peak cone shrinks + rocks fly —
//   BISA (peak scale animates down, rock meshes fly out on arcs).
// - "blast heard in Sumatra" -> the shockwave ring races across the ground + distant
//   villagers turn and stare — BISA (expanding torus ring + head turns).
// - "crater six kilometres wide yawned" -> high-angle shot of the wide dark crater —
//   BISA (crater disc + rim, camera high).
// - "like a thick curtain pulled across the sun" -> THE CUTAWAY (S6): the sun disc +
//   a dark ash curtain sliding across it until the sun is covered — BISA (curtain
//   plane translates with curtainU; earth band below).
// - "Snow fell in June in New England" -> white snow falls on the green wheat field,
//   the farmer stares up, hands out — BISA (snow particles + farmer card, hands up).
// - "Mary Shelley wrote Frankenstein" -> Mary SITS at her desk by the rainy window,
//   the quill bobs on the paper, lightning flashes outside — BISA (mode "sit" card +
//   3D quill/paper props + window flash light).
// - "a monster was born from it" -> the monster's SHADOW on the villa wall (big
//   green-black silhouette, no detailed monster rig) — BISA (flat silhouette card on
//   the wall, grows with monsterU).
//
// TABEL KONTINUITAS (every change happens ON SCREEN in the named setup):
// - volcano: FULL ERUPTION in the hook (S1, flash-forward, hookU) -> whole + smoking
//   (S2) -> erupting, peak blown off (S3-S4) -> crater wide, thin smoke (S5 on; S6
//   cutaway is a separate staged set; S7/S8 are other places).
// - ash: falling on the village (S3-S5) -> covering the sun worldwide (S6 cutaway) ->
//   gone, replaced by June snow in New England (S7) — place changes via XFADE + narration.
// - villagers: in the village (S1-S5) -> NOT in S6/S7/S8 (different places, own people).
// - farmer: only in S7 (New England) with his family + empty wheat sacks.
// - Mary: only in S8 (Geneva villa) with desk + paper + quill + candle; monster shadow
//   appears on the wall at "monster" (2399f) and stays to the end.
// - Carry line per lokasi: Sumbawa — villagers carry baskets + palm-leaf hats (fleeing
//   the ash); New England — farmer carries an empty wheat sack (failed harvest); Jenewa
//   — Mary carries a quill + paper (writing indoors).
export const FPS = 30;
export const TOTAL = 2442;
export const D0 = 0; // ground (m)
export const VOLCANO: V3 = [0, 0, -90]; // Tambora cone centre
export const VILLAGE: V3 = [0, 0, -6]; // Sumbawa village centre
export const FARM: V3 = [-60, 0, -40]; // New England farm centre
export const VILLA: V3 = [60, 0, -40]; // Geneva villa centre
export const LAKE: V3 = [60, 0, -62]; // Lake Geneva centre (behind the villa)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- story beats (frames at 30 fps, from words.json) ----------------
export const EXPLODED = 83;      // "exploded" 2.76 s — hook punch word (ash column already rising)
export const STOLE = 130;        // "stole" 4.32 s
export const WORLD = 163;        // "world." 5.42 s — end of the hook
export const MOUNT = 194;        // "Mount" 6.46 s — start of the setting
export const TAMBORA = 203;      // "Tambora" 6.78 s
export const RUMBLED = 404;      // "rumbled" 13.46 s
export const SMOKED = 418;       // "smoked" 13.92 s
export const THEN = 478;         // "Then" 15.92 s — start of the action
export const ROAR = 535;         // "roar." 17.82 s
export const ASH = 610;          // "ash" 20.32 s — ash falls like black snow
export const DARK = 674;         // "dark." 22.46 s
export const BLEW = 754;         // "blew" 25.14 s — the top blows off
export const BLAST = 793;        // "blast" 26.44 s — start of the snap
export const SUMATRA = 816;      // "Sumatra," 27.2 s — the shockwave races out
export const SHRANK = 908;       // "shrank" 30.26 s
export const CRATER = 966;       // "crater" 32.2 s — the wide crater, high angle
export const LUCKILY = 1060;     // "Luckily," 35.32 s — start of the deadpan
export const UNLUCKILY = 1135;   // "Unluckily," 37.82 s — the worst is only just beginning
export const HERE = 1208;        // "Here" 40.26 s — start of the explanation
export const CURTAIN = 1450;     // "curtain" 48.32 s — the ash curtain slides across the sun
export const SUN = 1481;         // "sun." 49.38 s
export const SUMMER_Y = 1641;    // "Summer." 54.7 s — end of the explanation
export const SNOW = 1667;        // "Snow" 55.56 s — start of the consequence
export const JUNE = 1687;        // "June" 56.24 s
export const DIED = 1864;        // "died," 62.12 s
export const MARY = 2061;        // "Mary" 68.7 s — start of the callback
export const FRANKENSTEIN = 2158;// "Frankenstein." 71.94 s — lightning flash + monster shadow
export const REMEMBER = 2240;    // "remember" 74.68 s
export const MONSTER = 2399;     // "monster" 79.98 s — the monster shadow grows on the wall
export const ENDCARD_AT = 2292;  // end card CTA fades in (last 5 s)

// ---------------- beat boundaries (frames) ----------------
// Hook 0-194 | Setting 194-478 | Action 478-774 | Snap 774-1060 |
// Deadpan 1060-1208 | Explanation 1208-1667 | Consequence 1667-2006 | Callback 2006-2442

// ---------------- animated world state (0..1, no pop-in anywhere) ----------------
/** the ash column grows as the eruption builds (action), full by the snap */
export const eruptionU = (f: number) => smooth((f - 478) / 150);
/** HOOK FLASH-FORWARD: the hook (S1) already shows the full eruption — the ash column
 *  grows in over the first 60 f, then the flash cut at 194 rewinds to the smoking
 *  mountain of the setting (S2). The flash masks the column disappearing. */
export const hookU = (f: number) => (f < 194 ? smooth(f / 60) : 0);
/** the mountain peak is intact (1) until "blew" (754f), then blows off over 40 f */
export const peakU = (f: number) => 1 - smooth((f - BLEW) / 40);
/** crater smoke: thin before the eruption, thick after the blow-off */
export const craterSmokeU = (f: number) => f < BLEW ? 0.3 : 1;
/** ash falls on the village from the first explosion (478f) until the deadpan ends */
export const ashFallU = (f: number) => smooth((f - 478) / 30) * (1 - smooth((f - 1135) / 60));
/** the shockwave ring races out from the volcano at "blast" (793f) over ~110 f */
export const shockU = (f: number) => smooth((f - BLAST) / 110);
/** the ash curtain slides across the sun in the cutaway (S6), 1450-1570f */
export const curtainU = (f: number) => smooth((f - CURTAIN) / 120);
/** snow falls on the New England farm all through S7 */
export const snowU = (f: number) => smooth((f - SNOW) / 30) * (1 - smooth((f - 2006) / 20));
/** lightning flashes outside Mary's window at "Frankenstein" (2158f) and once earlier */
export const lightningU = (f: number) => {
  const flash = (t0: number) => {
    const k = f - t0;
    if (k < 0 || k >= 12) return 0;
    return [1, 0.4, 0.9, 0.3, 0.7, 0.2, 0.5, 0.15, 0.3, 0.1, 0.15, 0.05][k];
  };
  return Math.max(flash(2100), flash(FRANKENSTEIN));
};
/** the monster shadow on the villa wall grows at "monster" (2399f) */
export const monsterU = (f: number) => smooth((f - MONSTER) / 30);
/** Mary's quill bobs while she writes (S8a on) */
export const quillU = (f: number) => (f >= 2061 ? (Math.sin(f * 0.35) * 0.5 + 0.5) : 0);
/** villagers flee FORWARD (+z, away from the volcano) in S1b, f 90-194 */
export const fleeAt = (f: number, k: number): { x: number; z: number; moving: boolean } => {
  const u = smooth((f - (90 + k * 12)) / 90);
  return { x: -3 + k * 2.2, z: -8 + 11 * u, moving: u < 0.995 };
};
/** villagers walk FORWARD along the village path in S2b, f 340-478 */
export const walkAt = (f: number, k: number): { x: number; z: number; moving: boolean } => {
  const u = smooth((f - (340 + k * 18)) / 110);
  return { x: -6 + k * 3.0, z: -12 + 10 * u, moving: u < 0.995 };
};

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night" | "ash";
export type Crowd = "hook" | "setting" | "action" | "snap" | "deadpan" | "explain" | "consequence" | "callback";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 194, light: "day", crowd: "hook", tau: (t) => t },        // hook: STOP SCROLL — ash column erupting + shocked villager close-up
  { id: 2, a: 194, b: 478, light: "day", crowd: "setting", tau: (t) => t },   // setting: the village + smoking volcano, rice fields
  { id: 3, a: 478, b: 774, light: "day", crowd: "action", tau: (t) => t },    // action: explosions, ash like black snow, peak blows off
  { id: 4, a: 774, b: 1060, light: "day", crowd: "snap", tau: (t) => t },     // snap: shockwave + wide crater, high angle
  { id: 5, a: 1060, b: 1208, light: "day", crowd: "deadpan", tau: (t) => t }, // deadpan: grey ash village, worried face
  { id: 6, a: 1208, b: 1667, light: "ash", crowd: "explain", tau: (t) => t }, // explanation: THE CUTAWAY — ash curtain across the sun
  { id: 7, a: 1667, b: 2006, light: "day", crowd: "consequence", tau: (t) => t }, // consequence: snow in June, New England farm
  { id: 8, a: 2006, b: TOTAL, light: "golden", crowd: "callback", tau: (t) => t }, // callback: Mary Shelley writes Frankenstein in Geneva
];
/** crossfades (frames) at place/time changes; longer (18 f) at the callback echo */
export const XFADE: Record<number, number> = { 2: 8, 3: 8, 4: 8, 5: 8, 6: 8, 7: 8, 8: 18 };
export const FLASH_AT = 194;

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
// S1 hook — STOP SCROLL. The ash column is ALREADY rising behind the village from frame 0,
// S1 hook — STOP SCROLL. The ERUPTION fills the frame from frame 0 (ash column +
// lava glow + crater smoke, hookU grows the column in over 60 f); three shocked
// villagers stand small at the bottom. S1a: the eruption wide. S1b (hard cut at
// f=90): village medium — villagers FLEE forward (+z, away from the volcano), ash
// falling, houses + rice fields behind.
// Camera safety (Video 17 lesson): palms stand at x +/-12..16, z -14..7, plus one at
// (-20,-24) — 8+ m from every village camera path, so no trunk can ever sweep the
// frame. (The (-12,-16) palm and the (-18,-18)/(-20,8) trees were moved after
// check-clearance.py caught them inside the S2a/S3a/S4b sightlines.)
const S1a = (f: number) => dolly([-4, 2.5, 10], [0, 26, -90], pushK(f, 0, 0.0008), { fov: 50 }); // hook: THE ERUPTION WIDE — the crater + ash column + lava glow fill the frame, villagers small at the bottom (the old close-up aimed 20 deg off the crater, so the eruption was never in frame — only the brown slope)
const S1b = (f: number) => dolly([-5.5, 2.4, 8], [0, 1.2, -5], pushK(f, 90, 0.0012), { fov: 46 }); // village medium: fleeing villagers ~60% height
// S2 setting: the village wide (volcano smoking, rice fields, palms), then villagers
// walking FORWARD along the path toward the camera
const S2a = (f: number) => dolly([-24, 8, 12], [0, 14, -60], pushK(f, 194, 0.0012), { fov: 50 });
const S2b = (f: number) => dolly([6.5, 2.2, 5], [-1, 1.2, -6], pushK(f, 340, 0.0015), { fov: 46 });
// S3 action: explosions on the volcano slope, ash falling like black snow over the
// village; then the peak blows off — camera close on the crater
const S3a = (f: number) => dolly([-26, 14, 14], [0, 20, -55], pushK(f, 478, 0.0012), { fov: 50 }); // volcano medium: explosions + ash — pulled back + higher so the cone top, ash column, village AND sky read (FIX: was (-14,6,-18) looking at (0,26,-90) — only ~20 m from the cone surface, the near slope filled the whole frame brown for ~11 s, f540-840)
const S3b = (f: number) => dolly([16, 30, -22], [0, 52, -90], pushK(f, 620, 0.0015, 0.004, 30), { fov: 44 }); // crater close-up: the peak blows off — pulled back so the crater top, lava glow, ash column + sky read (FIX: was (2,22,-48) — only ~6 m from the cone surface, frame was all brown slope)
// S4 snap: high angle over the wide crater, then the shockwave racing across the ground
const S4a = (f: number) => dolly([24, 50, -28], [0, 42, -90], pushK(f, 774, 0.001), { fov: 50 }); // crater 3/4 angle: the blown-off flat top + dark crater floor + rim + lava glow + ash column, seen from the side-above (a straight top-down view is impossible — the ash cap sits directly over the crater and hides it)
const S4b = (f: number) => dolly([-30, 4, 12], [0, 10, -60], pushK(f, 920, 0.0012), { fov: 48 }); // shockwave wide
// S5 deadpan: the grey ash-covered village (Luckily the eruption ended), then the
// close-up — a villager's worried face at "Unluckily"
const S5a = (f: number) => dolly([-4.5, 2.2, 7], [0, 1.2, -5], pushK(f, 1060, 0.0015), { fov: 46 }); // grey village medium
const S5b = (f: number) => dolly([-1.2, 1.7, 0.2], [0.2, 1.35, -3.5], pushK(f, 1135, 0.0018, 0.004, 30), { fov: 44 }); // worried face close-up
// S6 explanation — THE CUTAWAY (like the es puter bucket): the sun disc + the dark ash
// curtain sliding across it until the sun is covered, green earth band below. S6a:
// straight-on. S6b: high angle looking down — the curtain + the darkened earth.
const S6a = (f: number) => dolly([0, 45, -30], [0, 45.5, -55], pushK(f, 1208, 0.0008), { fov: 40 }); // cutaway fills frame (set floats high in the sky, above the volcano — background is clean sky + the pale backdrop, not the volcano slope)
const S6b = (f: number) => dolly([5, 52, -35], [0, 45, -55], pushK(f, 1450, 0.0012), { fov: 46 }); // cutaway high angle
// S7 consequence: the New England farm wide (snow falling on the green June wheat
// field), then the farmer medium — staring up at the snow, empty wheat sack in hand
const S7a = (f: number) => dolly([-74, 6, -22], [-60, 1, -40], pushK(f, 1667, 0.0012), { fov: 50 });
const S7b = (f: number) => dolly([-64.5, 2.1, -31], [-60, 1.2, -40], pushK(f, 1830, 0.0015), { fov: 46 });
// S8 callback — Geneva villa, golden light: Mary Shelley at her desk by the rainy
// window, writing; then the close-up — her + the paper, the monster shadow growing
// on the wall behind her as the last words land
const S8a = (f: number) => dolly([57.0, 2.3, -32.0], [60, 1.15, -42.0], pushK(f, 2006, 0.0012), { fov: 46 }); // villa room medium: Mary at her desk (camera high enough to see her over the desk)
const S8b = (f: number) => dolly([59.0, 2.0, -40.3], [60, 1.05, -42.3], pushK(f, 2200, 0.0018, 0.004, 30), { fov: 44 }); // Mary writing close-up: camera close + low over the desk so she is ~44% of frame height (was ~24% from 3.9 m — a head peeking over the desk)

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 90, cut: true, s: S1b }, // hard cut at 3 s: face close-up -> village medium (no swoop)
  ],
  2: [
    { f: 194, s: S2a },
    { f: 340, dur: 30, s: S2b },
  ],
  3: [
    { f: 478, s: S3a },
    { f: 620, dur: 28, s: S3b },
  ],
  4: [
    { f: 774, s: S4a },
    { f: 920, dur: 28, s: S4b },
  ],
  5: [
    { f: 1060, s: S5a },
    { f: 1135, dur: 28, s: S5b },
  ],
  6: [
    { f: 1208, s: S6a },
    { f: 1450, dur: 30, s: S6b },
  ],
  7: [
    { f: 1667, s: S7a },
    { f: 1830, dur: 28, s: S7b },
  ],
  8: [
    { f: 2006, s: S8a },
    { f: 2200, dur: 28, s: S8b },
  ],
};

// impact kicks: the hook punch on "exploded" (83f), the peak blow-off on "blew" (754f),
// the shockwave on "blast" (793f). Flip sign every frame, decay over 7 f each.
const KICKS: [number, number][] = [
  [EXPLODED / FPS, 0.4],
  [BLEW / FPS, 0.5],
  [BLAST / FPS, 0.4],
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

/** end card CTA: fades in over 15 f at ENDCARD_AT (last 5 s), visual only */
export const endcardU = (f: number) => smooth((f - ENDCARD_AT) / 15);
