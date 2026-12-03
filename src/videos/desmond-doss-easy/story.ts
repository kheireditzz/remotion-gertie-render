// Timeline of the Desmond Doss short — "He Saved 75 Men Without Firing a Single Shot."
// (Video 54, True Toon Tales).
// Vertical 9:16, 720x1280, 30 fps, 2078 frames (69.0 s voice, words.json:
// ~/cartoon-shorts-10/desmond-doss/voice/words.json, 248 words, Twenty EN speed 140).
// Shots timed to the voice words; camera grammar from the bridge short: continuous
// slow push-ins (creeping holds), smootherstep glides 24-32 f, big reframes are cuts,
// impacts are 7-frame kicks that flip sign every frame, no hand-held float, no
// whip-pans. Every visual reaction lands 0-3 frames before its word.
//
// ANIMASI, GERAKAN & GAYA KAMERA (skill, 3 Des 2026 — "Harus Asik dan Enak
// Dilihat"): gerakan halus + frame-rate independent — camera follow pakai
// damping eksponensial 1-exp(-λ·dt), λ=5/s (FOLLOW_LAG 6 f); walk cycle
// DIKUNCI KE JARAK (dossPhase: 1 siklus = 0.80 m) — treadmill = BUG; lowering
// berat dua tahap + re-grip pause + sway follow-through; push-in ketegangan
// 6-10%/detik; boom-naik untuk reveal tebing, truck menyusuri gully, pull-out
// untuk reveal kamp, crash zoom ~200 ms di tembakan sniper; shake HANYA sekali
// (ledakan granat); transisi: dissolve 8 f antar shot, whip pan 5 f di hook,
// hard cut HANYA tepat di kata beat. Hold selalu creeping.
//
// KUALITAS REFERENSI — VIDEO ES PUTER (Kondo, 2 Des 2026): round smooth shapes,
// characters BIG in frame (medium/close-up dominant, 60-70% frame height), warm soft
// light, harmonious palette, cameras wide -> medium -> close-up -> cutaway -> high
// angle -> golden hour. No sharp boxes, no facets.
//
// WORLD LAYOUT (metres, cliff top y=10, base y=0, cliff face at x=0):
// - The Maeda Escarpment ("Hacksaw Ridge"), Okinawa: a limestone cliff wall
//   running along z at x=0, grassy top plateau x -70..0 (y=10), dirt base
//   x 0..70 (y=0) with the medic tent + stretcher rows + ceremony clearing.
// - Doss works on the top near the edge (x -8..-2, z 0); the rope lowering
//   point is (0.8, 2) on the face; the lowered man descends y 9.5 -> 0.6.
// - The well (bucket analogy cutaway) stands on the plateau at (-14, 14).
// - The retreat gully: a dirt ramp at z=-12 from (-8, 10) down to (8, 0).
// - Okinawa village huts far west on the plateau (x -55); ruined bare trees;
//   smoke columns rising; distant rounded hills ringing the horizon.
// - Doss's path: hook at the edge dragging a stretcher (S1) -> advancing with
//   the platoon (S2) -> alone with the wounded while the platoon retreats down
//   the gully (S3) -> dragging + lowering at the edge (S4) -> rope + wounded
//   sitting (S5) -> well cutaway + lowering + prayer (S6) -> base camp +
//   medal ceremony (S7) -> golden cliff top (S8).
// Camera safety (Video 17 lesson): every ruined-tree trunk stands >= 5 m from
// every camera path — enforced at build time in world.ts (camClear) and verified
// by ~/workspace/cartoon-shorts-10/desmond-doss/check-clearance.py.
//
// RIG CHECK (every script action: BISA, or "Stage it as" — skill 3d-video-studio):
// - "dragged wounded men off a cliff" -> Doss (march) drags a stretcher with a
//   wounded man lying on it, FORWARD to the edge — BISA (dragAt: forward
//   translate + march, stretcher follows 2 m behind).
// - "tied a rope, lowered him down" -> wounded man (sit) in a rope sling,
//   descending the cliff face smoothly — BISA (loweredAt: y falls 9.5 -> 0.6,
//   rope is a 3D strand from the edge to the sling).
// - "like lowering a bucket into a well" -> cutaway: stone well on the plateau,
//   bucket on a rope descending at the same slow pace — BISA (world prop).
// - "unit retreated down the cliff" -> soldiers march down the dirt gully ramp
//   (y falls 10 -> 0 as x crosses the face) — BISA (retreatAt per soldier).
// - "grenade shattered his leg / sniper broke his arm" -> Doss sitting, leg
//   bandaged, arm in a rifle-stock splint — BISA (pose sit + bandage + splint).
// - "Truman hung the Medal of Honor" -> Doss standing at attention, Truman
//   hanging the medal, gold stars burst — BISA (two front cards + fxStars).
// - "Lord, please help me get one more" -> Doss standing, head bowed, hands
//   folded — BISA (pose stand, headTilt, expr neutral).
// - "seventy-five men alive" -> big crowd of saved soldiers + medics at the
//   base camp, stretchers, tent — BISA (crowd 9+, wave).
//
// TABEL KONTINUITAS (every change happens ON SCREEN in the named setup):
// - the cliff: whole throughout (S1-S8), same wall, same plateau, same base.
// - Doss: at the edge dragging (S1) -> advancing with the platoon (S2) ->
//   alone on top with the wounded (S3-S6) -> wounded, sitting on top (S5b) ->
//   at the base camp + ceremony (S7) -> back on the cliff top, golden (S8).
// - wounded men: on the plateau (S1, S3) -> dragged to the edge (S4a) ->
//   lowered down the face (S4a/S6b) -> on stretchers at the base (S4c, S7a).
// - the platoon: advancing on the plateau (S2) -> retreating down the gully
//   (S3) -> saved, at the base camp (S7a) -> in formation at the ceremony (S7b).
// - the rope: coiled at the edge (S1-S3) -> taut down the face (S4a, S6b) ->
//   coiled again (S5a).
// - the well + bucket: visible ONLY in the cutaways (S4b, S6a).
// - sky: day blue + smoke (S1-S7) -> golden hour (S8).
export const FPS = 30;
export const TOTAL = 2078;
export const TOP_Y = 10; // cliff top plateau height (m)
export const FACE_X = 0; // cliff face plane
export const EDGE_X = -2; // Doss's working spot at the edge
export const ROPE_X = 0.8; // rope lowering point (just off the face)
export const ROPE_Z = 2;
export const WELL_X = -14; // the well (bucket analogy cutaway)
export const WELL_Z = 14;
export const TENT_X = 14; // medic tent at the base
export const TENT_Z = -10;
export const ENDCARD_START = 1928; // last 5 s: Subscribe + Like + Share (visual only)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- story beats (frames at 30 fps, from words.json) ----------------
export const DRAGGED = 3;        // "dragged" 0.10 s — hook punch word
export const FIRE = 98;         // "fire," 3.28 s — end of the hook line
export const GUN = 144;          // "gun." 4.80 s — he never carried a gun
export const HIS = 169;          // "His" 5.62 s — start of the setting
export const DOSS = 193;         // "Doss," 6.44 s
export const FIFTH = 269;        // "5," 8.96 s — May fifth
export const RIDGE = 368;        // "Ridge." 12.28 s — Hacksaw Ridge
export const THE = 395;          // "The" 13.18 s — start of the action
export const TOP = 448;          // "top." 14.92 s — drove his unit off the top
export const EVERYONE = 470;     // "Everyone" 15.66 s — retreat begins
export const EXCEPT = 528;       // "except" 17.60 s — everyone except Doss
export const STAYED = 571;       // "stayed" 19.04 s
export const ALONE = 608;        // "alone," 20.28 s
export const FIRE2 = 631;        // "fire." 21.04 s — alone, under fire
export const ONE = 659;          // "One" 21.98 s — start of the snap
export const EDGE = 711;         // "edge," 23.70 s — dragged each man to the edge
export const ROPE = 734;         // "rope" 24.48 s — tied a rope around him
export const LOWERED = 758;      // "lowered" 25.28 s — the lowering begins
export const BUCKET = 811;       // "bucket" 27.02 s — like lowering a bucket
export const WELL = 828;         // "well," 27.60 s — into a well
export const BELOW = 864;        // "below." 28.80 s — to the medics waiting below
export const LUCKILY = 871;     // "Luckily," 29.04 s — start of the deadpan
export const SMOKE = 929;       // "smoke" 30.98 s — the smoke hid him
export const ENEMY = 950;       // "enemy." 31.68 s
export const UNLUCKILY = 983;   // "Unluckily," 32.76 s — the grenade
export const GRENADE = 999;     // "grenade" 33.30 s
export const LEG = 1019;         // "leg" 33.96 s — shattered his leg
export const SNIPER = 1087;      // "sniper's" 36.24 s
export const ARM = 1112;         // "arm." 37.08 s — broke his arm
export const SO = 1140;          // "So" 38.01 s — start of the explanation
export const SEVENTYFIVE = 1178; // "75?" 39.27 s — save seventy-five?
export const BUCKET2 = 1229;     // "bucket" 40.97 s — think of a bucket on a rope
export const SYSTEM = 1306;      // "system." 43.55 s — he needed a system
export const DRAG = 1330;        // "Drag," 44.33 s
export const REPEAT = 1374;      // "repeat." 45.81 s
export const LORD = 1455;        // "Lord," 48.51 s — the prayer
export const MORE = 1483;        // "more." 49.43 s — get one more
export const WHEN = 1508;        // "When" 50.27 s — start of the consequence
export const COUNT = 1515;       // "count" 50.49 s
export const ALIVE = 1563;       // "alive" 52.11 s — seventy-five men were alive
export const ON = 1598;          // "On" 53.25 s — October twelfth
export const TRUMAN = 1633;      // "Truman" 54.43 s
export const NECK = 1675;        // "neck." 55.83 s — hung the Medal around his neck
export const GUN2 = 1758;        // "gun." 58.59 s — refused to carry a gun
export const SO2 = 1786;         // "Remember" 59.53 s — start of the callback
export const REMEMBER = 1786;    // "remember" 59.53 s — remember Desmond Doss
export const ARMED = 1884;       // "armed." 62.79 s — because he was armed
export const LEAVE = 1949;       // "leave." 64.97 s — the last story word (CTA follows)

// ---------------- beat boundaries (frames) ----------------
// Hook 0-169 | Setting 169-395 | Action 395-659 | Snap 659-871 |
// Deadpan 871-1140 | Explanation 1140-1508 | Consequence 1508-1786 |
// Callback 1786-2078

// ---------------- animated world state (0..1, no pop-in anywhere) ----------------
/** no white flash in this video: no lightning, no explosion flash — flashAt stays 0 */
export const FLASHES: number[] = [];
export const flashAt = (_f: number): number => 0;
/** Doss's x along the cliff top over the video. He arrives at each shot's
 *  position BY its opening cut (a hard cut hides the repositioning); inside a
 *  tracking shot he moves forward smoothly — never walks in place.
 *  S1: dragging at the edge -8 -> -3. S2: advancing with the platoon -28 -> -18.
 *  S3: back at the wounded -10 -> -8. S4: dragging to the edge -6 -> -2.
 *  S5: at the edge -3, then sitting wounded at -4. S6: at the edge -3, praying -5.
 *  S7: at the base camp (x 10..14, y 0). S8: back on the cliff top -3 (y 10). */
const DOSS_KEYS: [number, number][] = [
  [0, -8], [169, -3], [169, -28], [395, -18], [395, -10], [659, -8],
  [659, -6], [758, -2], [871, -3], [983, -4], [1140, -3], [1229, -3],
  [1455, -5], [1508, 10], [1598, 14], [1785, 14], [1786, -3], [TOTAL, -3],  // V6: hold at 14 until f1785 — v5 Doss drifted back during the ceremony (x≈-1.8 at f1750) so no S7b camera could show him; the 1-frame snap 1785->1786 lands on the S7b/S8a hard cut
];
export const dossAt = (f: number): { x: number; y: number; z: number; moving: boolean } => {
  let x = DOSS_KEYS[0][1];
  let moving = false;
  for (let i = 1; i < DOSS_KEYS.length; i++) {
    const [f0, x0] = DOSS_KEYS[i - 1], [f1, x1] = DOSS_KEYS[i];
    if (f >= f0 && f <= f1) {
      const u = smooth((f - f0) / Math.max(1, f1 - f0));
      x = x0 + (x1 - x0) * u;
      moving = Math.abs(x1 - x0) > 0.5 && u > 0.02 && u < 0.98;
      break;
    }
    x = x1;
  }
  // y: cliff top (10) everywhere except the base camp (S7, f 1508-1786, y 0)
  const y = f >= 1508 && f < 1786 ? 0.06 : TOP_Y;
  return { x, y, z: 0, moving };
};
/** walk-cycle phase LOCKED TO DISTANCE (skill A: treadmill = BUG): one march
 *  cycle = 370 design units = 0.80 m (SU 0.00216 m/unit, stride 1 in toon.ts).
 *  The legs step exactly as far as the body travels — feet plant, no sliding,
 *  and the cycle freezes the instant the body stops (segment ends). */
export const STRIDE_M = 370 * 0.00216; // 0.80 m per march cycle
export const dossPhase = (f: number): number => {
  const d = dossAt(f);
  let start: number | null = null;
  if (f >= 0 && f < 169) start = -8;
  else if (f >= 169 && f < 395) start = -28;
  else if (f >= 659 && f < 758) start = -6;
  if (start === null) return 0;
  return ((((d.x - start) / STRIDE_M) % 1) + 1) % 1;
};
/** Doss's pose: "march" while dragging/advancing, "stand" at the edge and
 *  praying, "sit" while wounded (S5b, f 983-1140). */
export const dossPose = (f: number): "march" | "stand" | "sit" => {
  if (f >= 983 && f < 1140) return "sit";
  if (f >= 0 && f < 169) return "march"; // dragging the stretcher
  if (f >= 169 && f < 395) return "march"; // advancing with the platoon
  if (f >= 659 && f < 758) return "march"; // dragging to the edge
  return "stand";
};
/** the stretcher with the wounded man Doss is dragging: 2 m behind Doss,
 *  visible only while he drags (S1, S4a). */
export const dragAt = (f: number): { visible: boolean; x: number; y: number; z: number } => {
  const on = (f >= 0 && f < 169) || (f >= 659 && f < 758);
  if (!on) return { visible: false, x: -6, y: TOP_Y, z: 0.5 };
  const d = dossAt(f);
  return { visible: true, x: d.x - 2, y: TOP_Y, z: 0.5 };
};
/** the man being lowered down the cliff face in the rope sling: S4a
 *  (LOWERED 758 -> BELOW 864) and S6b (1268 -> 1386). y falls 9.5 -> 0.6.
 *  HEAVY (skill A): a 75 kg man on a rope does NOT drop smoothly — Doss
 *  lowers in two stages with a re-grip pause mid-way (rope goes taut, he
 *  re-grips, then continues), slow start + slow landing. Follow-through: the
 *  man sways gently on the rope (6 s pendulum period) and the rope in world.ts
 *  leans with him. */
const LOWER_WINS: [number, number][] = [[LOWERED, BELOW], [1268, 1386]];
export const loweredAt = (f: number): { visible: boolean; x: number; y: number; z: number } => {
  for (const [a, b] of LOWER_WINS) {
    if (f >= a && f <= b) {
      const u = (f - a) / (b - a);
      // two stages: 0 -> 0.55 (u 0..0.45), re-grip hold (u 0.45..0.60), 0.55 -> 1 (u 0.60..1)
      let v: number;
      if (u < 0.45) v = 0.55 * smooth(u / 0.45);
      else if (u < 0.6) v = 0.55;
      else v = 0.55 + 0.45 * smooth((u - 0.6) / 0.4);
      const sway = 0.2 * Math.sin((2 * Math.PI * (f - a)) / 180) * smooth((f - a) / 30);
      return { visible: true, x: ROPE_X, y: 9.5 - 8.9 * v, z: ROPE_Z + sway };
    }
  }
  return { visible: false, x: ROPE_X, y: 9.5, z: ROPE_Z };
};
/** the well bucket (cutaways S4b 780-864 and S6a 1140-1229): descends slowly
 *  into the well, y 10.9 -> 9.6, at the well (WELL_X, WELL_Z). */
const BUCKET_WINS: [number, number][] = [[780, 864], [1140, 1229]];
export const bucketAt = (f: number): { visible: boolean; x: number; y: number; z: number } => {
  for (const [a, b] of BUCKET_WINS) {
    if (f >= a && f <= b) {
      const u = smooth((f - a) / (b - a));
      return { visible: true, x: WELL_X, y: 10.9 - 1.3 * u, z: WELL_Z };
    }
  }
  return { visible: false, x: WELL_X, y: 10.9, z: WELL_Z };
};
/** one retreating soldier on the gully ramp (z=-12): x -8 (y 10) -> +8 (y 0),
 *  staggered 14 f apart, starting at EVERYONE (485). dist = metres travelled
 *  along the ramp (length sqrt(16^2+10^2) = 18.87 m) — drives the walk cycle. */
export const retreatAt = (f: number, i: number): { x: number; y: number; z: number; moving: boolean; dist: number } => {
  const u = smooth((f - (EVERYONE + i * 14)) / 150);
  return { x: -8 + 16 * u, y: TOP_Y - TOP_Y * u, z: -12, moving: u > 0.02 && u < 0.98, dist: 18.87 * u };
};
/** distant shell bursts on the plateau (orange flash + smoke puff): short
 *  windows that fade in over 3 f and out over 20 f — never a pop. */
const BURST_WINS: [number, number, number, number][] = [
  [60, 85, -20, -14], [150, 175, -14, 8], [500, 525, -24, 10], [575, 600, -18, -8], [941, 966, -12, 6],
];
export const burstAt = (f: number): { pos: V3; alpha: number } => {
  for (const [a, b, x, z] of BURST_WINS) {
    if (f >= a && f < b) {
      const ain = smooth((f - a) / 3), aout = 1 - smooth((f - (b - 18)) / 18);
      return { pos: [x, TOP_Y + 0.5, z], alpha: ain * aout };
    }
  }
  return { pos: [-20, TOP_Y + 0.5, -14], alpha: 0 };
};

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night" | "silver";
export type Crowd = "hook" | "setting" | "action" | "snap" | "deadpan" | "explain" | "consequence" | "callback";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 169, light: "day", crowd: "hook", tau: (t) => t },        // hook: STOP SCROLL — Doss dragging a wounded man at the cliff edge, smoke + bursts
  { id: 2, a: 169, b: 395, light: "day", crowd: "setting", tau: (t) => t },   // setting: the platoon advances across the plateau toward the ridge
  { id: 3, a: 395, b: 659, light: "day", crowd: "action", tau: (t) => t },    // action: the counterattack — the platoon retreats down the gully, Doss stays
  { id: 4, a: 659, b: 871, light: "day", crowd: "snap", tau: (t) => t },     // snap: drag to the edge, tie the rope, lower him down; the well cutaway
  { id: 5, a: 871, b: 1140, light: "day", crowd: "deadpan", tau: (t) => t }, // deadpan: the rope holds — unluckily, the grenade + the sniper
  { id: 6, a: 1140, b: 1508, light: "day", crowd: "explain", tau: (t) => t }, // explanation: the bucket cutaway + drag, tie, lower, repeat + the prayer
  { id: 7, a: 1508, b: 1786, light: "day", crowd: "consequence", tau: (t) => t }, // consequence: the base camp + the Medal of Honor ceremony
  { id: 8, a: 1786, b: TOTAL, light: "golden", crowd: "callback", tau: (t) => t }, // callback: golden cliff top + smiling close-up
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
/** pull-out (skill C: reveal) — the dolly factor GROWS, the camera drifts
 *  back and reveals context. S7a base camp. */
const pullK = (f: number, f0: number, rate: number) => Math.exp(rate * Math.max(0, f - f0));
/** crash zoom (skill C: ~200 ms = 6 f, emphasis/surprise) — a quick push-in
 *  that HOLDS the tighter framing. Used once, at the sniper hit (SNIPER). */
const crashK = (f: number, f0: number, mag = 0.06, n = 6) => {
  const x = f - f0;
  if (x <= 0) return 1;
  if (x >= n) return Math.exp(-mag);
  return Math.exp(-mag * smooth(x / n));
};
/** camera follow damping (skill A: λ 3-8, frame-rate independent): the camera
 *  anchor trails the subject by 1/λ s — λ = 5/s → 6 frames at 30 fps — while
 *  the look point stays on the subject's CURRENT position (look-ahead). The
 *  lag never crosses a cut: it clamps to the current camera key's start. */
export const FOLLOW_LAG = 6;
const da = (f: number, start: number) => dossAt(Math.max(f - FOLLOW_LAG, start));
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });

// ---- framings (vertical 9:16: subjects centred, cameras close, characters 60-70% of frame height in medium/close-up) ----
// Tracking shots anchor on da(f, start) — the damped follow (6 f lag) —
// while the look point uses dossAt(f) (look-ahead). Push-in rates: tension
// shots 6-10%/s (0.0021-0.0035/f), calm holds ~0.0012/f.
// S1 hook — STOP SCROLL. S1a: Doss dragging the stretcher BIG, side-on, smoke
// and a shell burst behind him — from frame 0. S1b (whip pan at f=60, 5 f):
// his determined face, BIG (~62% frame height). S1c (whip pan at f=150, 5 f):
// pulled back — Doss, the stretcher, the cliff edge and the smoke in frame.
// No establishing shot.
const S1a = (f: number) => { const d = dossAt(f), dl = da(f, 0); return dolly([dl.x + 3.2, TOP_Y + 1.4, 6.5], [d.x - 1, TOP_Y + 0.3, 0], pushK(f, 0, 0.0022), { fov: 46 }); };  // V5: look d.x-1 + pulled back — v4 stills showed the stretcher (2 m behind Doss) out of frame
const S1b = (f: number) => { const d = dossAt(f), dl = da(f, 60); return dolly([dl.x + 1.2, TOP_Y + 1.5, 4.0], [d.x, TOP_Y + 0.9, 0], pushK(f, 60, 0.0028), { fov: 40 }); };  // SUN KINK: extreme close-up — Doss's face 60-70% of frame height (was 4.6 m, ~55%)
const S1c = (f: number) => { const d = dossAt(f), dl = da(f, 150); return dolly([dl.x + 5, TOP_Y + 2.2, 11], [d.x - 0.5, TOP_Y + 0.2, -2], pushK(f, 150, 0.0012), { fov: 52 }); };  // V5: look d.x-0.5 + pulled back — v4 s1c160 showed the stretcher half out of frame
// S2 setting: the plateau wide — the platoon advancing, huts, ruined trees,
// the cliff edge ahead (S2a BOOM-UP: the camera rises 13.5 -> 17.5 m, revealing
// the ridge + base camp), then Doss marching with the platoon (S2b glides in)
const S2a = (f: number) => { const u = smooth((f - 169) / 150); return dolly([-32 + 2 * u, TOP_Y + 2.5 + 3 * u, 22 + 2 * u], [-10, TOP_Y - 2, -2], pushK(f, 169, 0.0012), { fov: 52 }); };  // SUN KINK: lower + aimed at the edge — the strata cliff face + base camp enter the frame (was a flat high shot with 40% empty sky) // V5: lower start + look down 1.5 m — v4 ridge.jpg was fog wash with no readable ridge
const S2b = (f: number) => { const d = dossAt(f), dl = da(f, 308); return dolly([dl.x + 3, TOP_Y + 1.6, 6.5], [d.x, TOP_Y + 0.5, 0], pushK(f, 308, 0.0018), { fov: 44 }); };
// S3 action — the counterattack. S3a: TRUCK along the gully — the camera
// slides sideways following the retreating platoon, low angle up the ramp.
// S3b (hard cut at EXCEPT 528f): Doss alone, kneeling by a wounded man.
const S3a = (f: number) => { const r = retreatAt(f, 0); return dolly([r.x + 3.5, r.y - 1, -9], [r.x, r.y + 0.5, -12], pushK(f, 395, 0.0012), { fov: 50 }); };  // V7: along-the-gully tracking — camera ~1.2 m above the ramp, 3.5 m behind the lead soldier, looking slightly up at him (in the notch airspace, below the plateau, clear of the face plane); v6 gully6 (camera at x 0.45, 0.35 m from the face plane x 0.8) showed only rock stripes
const S3b = (f: number) => { const d = dossAt(f), dl = da(f, 528); return dolly([dl.x + 2.5, TOP_Y + 1.6, 5.5], [d.x, TOP_Y + 0.4, 0], pushK(f, 528, 0.002), { fov: 44 }); };
// S4 snap — drag to the edge, lower him down. S4a: Doss dragging the
// stretcher to the edge, then the rope going taut. S4b (hard cut at BUCKET
// 780f): THE CUTAWAY — the well, the bucket descending on its rope. S4c
// (hard cut at BELOW 864f): the base — the wounded man reaches the medics.
const S4a = (f: number) => { const d = dossAt(f), dl = da(f, 659); return dolly([dl.x + 3.5, TOP_Y + 1.8, 7], [d.x - 1, TOP_Y + 0.3, 0.5], pushK(f, 659, 0.0018), { fov: 46 }); };  // V6: look d.x-1 so the stretcher (2 m behind Doss) stays in frame while dragging to the edge — same fix as S1a
const S4b = (f: number) => dolly([WELL_X + 1.8, TOP_Y + 1.6, WELL_Z + 3.5], [WELL_X, TOP_Y + 0.8, WELL_Z], pushK(f, 780, 0.0015), { fov: 44 });  // SUN KINK: macro on the bucket + rope over the rim (was 6.5 m, well only ~25% of frame)
const S4c = (f: number) => dolly([8, 2.5, 10], [1.5, 2, 2], pushK(f, 864, 0.0012), { fov: 50 });
// S5 deadpan: S5a — the rope: Doss coiling it at the edge, smoke drifting.
// S5b (hard cut at UNLUCKILY 983f): Doss sitting wounded, a medic bandaging
// his leg, his arm in a rifle-stock splint. Crash zoom at the sniper hit.
const S5a = (f: number) => { const d = dossAt(f), dl = da(f, 871); return dolly([dl.x + 2.5, TOP_Y + 1.6, 5], [d.x, TOP_Y + 0.5, 1], pushK(f, 871, 0.0012), { fov: 44 }); };
const S5b = (f: number) => { const d = dossAt(f), dl = da(f, 983); return dolly([dl.x + 2, TOP_Y + 1.4, 4.5], [d.x, TOP_Y + 0.5, 0], pushK(f, 983, 0.0022) * crashK(f, SNIPER), { fov: 40 }); };
// S6 explanation: S6a (hard cut at SO 1140f) — THE CUTAWAY again: the well,
// the bucket descending slowly, same pace as the man. S6b (hard cut at
// BUCKET2 1229f): Doss lowering a second man, then praying, head bowed.
const S6a = (f: number) => dolly([WELL_X + 1.8, TOP_Y + 1.6, WELL_Z + 3.5], [WELL_X, TOP_Y + 0.8, WELL_Z], pushK(f, 1140, 0.0012), { fov: 46 });  // SUN KINK: macro on the bucket + rope over the rim (same as S4b)
const S6b = (f: number) => dolly([9, 12, 8], [ROPE_X - 0.8, 5.5, ROPE_Z - 1], pushK(f, 1229, 0.0004), { fov: 54 });  // V7: camera ABOVE the plateau (y 12) looking down at the face, so Doss at the edge clears the cliff — gentle push (0.0004) keeps the camera above y 10.4 through f1508; v6 rope6 (camera y 6.5, below the plateau) showed the rope + man but Doss was occluded by the edge
// S7 consequence — the base camp: the saved men + medics + tent + stretchers
// (S7a PULL-OUT: the camera drifts back, revealing the whole camp), then the
// medal ceremony: Doss at attention, Truman hanging the medal (S7b, hard cut
// at ON 1598f).
const S7a = (f: number) => dolly([22, 3.5, 12], [12, 1, -2], pullK(f, 1508, 0.001), { fov: 52 });
const S7b = (f: number) => dolly([12, 2.0, -3.5], [13.5, 1.0, 0.6], pushK(f, 1598, 0.0015), { fov: 48 });  // V6: medium two-shot centred between Doss (14,0) + Truman (13,1.2), gentler push-in — v5 medal5 missed both (Truman just outside the right edge; Doss had already walked back: DOSS_KEYS now holds him at 14 until f1785); x 12 (not 11) keeps 1.36 m clear of the flag pole at (10,-4)
// S8 callback — golden-hour cliff top wide echoing the hook (S8a), then Doss's
// smiling close-up at ARMED 1884f (S8b glides in).
const S8a = (f: number) => dolly([-12, TOP_Y + 6, 24], [-3, TOP_Y + 1, 0], pushK(f, 1786, 0.001), { fov: 52 });
const S8b = (f: number) => dolly([-2.2, TOP_Y + 1.9, 5.0], [-3, TOP_Y + 1.3, 0], pushK(f, 1884, 0.0018, 0.004, 30), { fov: 40 });

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 60, dur: 5, s: S1b }, // WHIP PAN ~150 ms at 2 s: dragging -> his determined face
    { f: 150, dur: 5, s: S1c }, // WHIP PAN ~150 ms at 5 s: the cliff edge + smoke wide
  ],
  2: [
    { f: 169, s: S2a },
    { f: 308, dur: 30, s: S2b },
  ],
  3: [
    { f: 395, s: S3a },
    { f: 528, cut: true, s: S3b },
  ],
  4: [
    { f: 659, s: S4a },
    { f: 780, cut: true, s: S4b },
    { f: 864, cut: true, s: S4c },
  ],
  5: [
    { f: 871, s: S5a },
    { f: 983, cut: true, s: S5b },
  ],
  6: [
    { f: 1140, s: S6a },
    { f: 1229, cut: true, s: S6b },
  ],
  7: [
    { f: 1508, s: S7a },
    { f: 1598, cut: true, s: S7b },
  ],
  8: [
    { f: 1786, s: S8a },
    { f: 1884, dur: 28, s: S8b },
  ],
};

// impact kick: the grenade at GRENADE (1036f) — the ONE shake in the video
// (skill C: shake HANYA sekali saat ledakan). The sniper hit is a crash zoom
// instead (see S5b), NOT a second shake. Flip sign every frame, decay over 7 f.
const KICKS: [number, number][] = [
  [GRENADE / FPS, 0.3],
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
