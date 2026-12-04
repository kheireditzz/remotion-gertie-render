// Timeline of the Huss Huss Huss short — "The Kid Who Stayed Home and
// Practised" (Video 69, True Toon Tales). TikTok trend, November 2026:
// @larpniverse's Roblox-style animation "While they are out partying"
// (13 Nov 2026) — a kid in a blue beanie practising basketball alone while
// his town parties; 36M views in 6 days, 70M+, the most-used original sound
// on TikTok that week; sequel: the whole town says HUSS.
// Vertical 9:16, 720x1280, 30 fps, 2041 frames (68.0 s voice, words.json:
// ~/cartoon-shorts-10/huss-huss-huss/voice/words.json, 228 words, Miles EN speed 120).
// Shots timed to the voice words; camera grammar (Kondo 4 Des 2026, Ricks Clips
// reference): mostly STATIC per shot + slow push-in pelan (creeping holds) +
// HARD CUT, one clear subject in the middle — NO orbit / whip pan / crash zoom /
// dolly zoom inside a shot, NO crane (S6a crane-up removed). Angles still vary
// BETWEEN shots (low / high / OTS / three-quarter / side tracking / top-down) —
// that is the 3D-from-all-directions rule; the stillness is INSIDE each shot.
// Impacts are 7-frame kicks that flip sign every frame, no hand-held float.
// Every visual reaction lands 0-3 frames before its word.
//
// KUALITAS REFERENSI — VIDEO ES PUTER (Kondo, 2 Des 2026): round smooth shapes
// (round tree canopies, big round character heads + full round bodies), characters
// BIG in frame (medium/close-up dominant, 60-70% frame height), warm soft light,
// harmonious palette, cameras wide -> medium -> close-up -> cutaway -> high angle
// -> golden hour. No sharp boxes, no facets.
//
// STANDAR VISUAL — VIDEO REFERENSI REL KERETA (Kondo, 3 Des 2026): texture per
// benda (asphalt + court lines, brick, neon glow), ONE clear light source (moon +
// street lamps), strong perspective (the court leading the eye to the hoop, the
// party street vanishing point), dramatic camera (low angle from the court,
// tracking along the street, extreme close-up of the kid's eyes + ball), full
// interiors (schoolhouse + party street built, not backdrops), effects as
// language (ball bounce, swish through the net, glowing phone screens).
//
// ANGLE KAMERA 3D DARI SEGALA ARAH (Kondo, 4 Des 2026) + PENAHAN DIRI / GAYA
// KAMERA RICKS CLIPS (Kondo, 4 Des 2026 ~18:19 WIB): every shot has foreground +
// midground + background; angles vary BETWEEN shots (low / high / top-down-ish /
// OTS / three-quarter / side tracking) — no two consecutive shots from the same
// angle, no shot that reads flat like a poster — BUT inside one shot the camera
// is mostly static + slow push-in only. Variasi sudut antar shot = YA, gerakan
// kamera liar dalam shot = TIDAK.
//
// GERAKAN KARAKTER — WALK CYCLE (Kondo, 4 Des 2026 ~18:19 WIB, walking-characters-
// remotion): walkPhase = t*4*speed + offset; legs swing +/-15 deg opposite phase,
// pivot at hip; footLift = max(0,sin(phase))*0.1; body bob sin(phase*2)*0.05;
// sway rotation.z = sin(phase)*0.02; arms swing OPPOSITE the same-side leg (+/-25
// deg). Forward speed = stride length x frequency — legs moving but body still =
// BUG, body moving but legs still = BUG. The postman's phase is derived from his
// POSITION (distance / stride), never from time, so his feet can never slide.
// No vehicles in this video (no bike/horse/motor) — the saddle/pedal rules do not
// apply here. Dribble: hand presses the ball to the ground, ball bounces back to
// the hand. Push-up: straight body, full down-up, hands on the ground.
//
// WORLD LAYOUT (metres, y=0 ground):
// - Basketball court x -8..8, z -12..4, blue asphalt + white lines; hoop at the
//   north end (0, 0, -11), backboard facing south (+z, toward the cameras).
// - Party street z +10..+28 running along x; houses lining both sides
//   (west row x -26..-14, east row x 14..26), neon signs + string lights + lamps.
// - Schoolhouse at (-20, 0, 14), front facing the street (+z).
// - Park / grandma corner east (16, 0, 6): bench + trees.
// - Postman route along the street z=12, x -12..-8 (4 m real walk, S5a).
// - MANY round-canopy trees ringing the town (north behind the hoop, west/east
//   edges, south edge), rocks, bushes, clouds, moon.
// Camera safety (Video 17 lesson): every tree trunk stands >= 5 m from every
// camera path — enforced at build time in world.ts (camClear) and verified by
// ~/workspace/cartoon-shorts-10/huss-huss-huss/check-clearance.py.
//
// RIG CHECK (every script action: BISA, or "Stage it as" — skill 3d-video-studio):
// - "bouncing a ball / dribble" -> kid side-on, push mode with hand tracking the
//   bouncing 3D ball (ball bounces to the ground and back, hand follows) — BISA.
// - "shoot / the ball goes in" -> kid jumps (y arc), the 3D ball flies a parabola
//   to the rim and drops through the net — BISA (ball = 3D prop, not in the card).
// - "push-up" -> TIDAK BISA tengkurap (rig: no lying prone). STAGED AS: kid
//   side-on in push mode with the rig lean override (30-42 deg, hands on the
//   ground, body bobbing up-down full — pose oscillates) — reads as a push-up
//   from the side. The rig's push mode alone only leans 14 deg (reads as
//   standing); the lean override in toon.ts/cast.ts is what makes it a push-up.
// - "dancing at the party" -> crowd billboards dancing (bob + arms up) — BISA.
// - "postman delivered the mail" -> postman marching forward (walk + translate),
//   mailbag on his shoulder, letter in hand — BISA.
// - "teacher took the register" -> teacher standing by the chalkboard, pointing
//   (armTo) at the register book — BISA.
// - "grandma did her push-ups" -> same push-up stage as the kid (lean + arms) — BISA.
// - "filmed himself / posted the clip" -> kid holding a glowing phone toward the
//   camera (3D phone prop in world.ts) + cut to MANY glowing phones in the crowd — BISA.
// - "Subscribe, like, and share" -> end card (visual, last 5 s) + CTA voice — BISA.
//
// TABEL KONTINUITAS (every change happens ON SCREEN in the named setup):
// - the kid (blue beanie + blue hoodie): centre court (S1) -> court edge, party
//   behind (S2) -> dribbling / shooting / push-up / filming (S3) -> surrounded
//   by the phone crowd (S4) -> watching the postman / teacher / grandma (S5) ->
//   centre court, smiling with the ball (S6/S7). Same beanie + hoodie everywhere.
// - the ball: in the kid's hands (S1) -> bouncing (S3a) -> flying to the rim,
//   swish, bounce on the ground (S3b) -> resting on the ground (S3c/S4) ->
//   at the kid's feet while he watches the town (S5) -> back in his hands (S6/S7).
// - the sky: dark blue night + moon (S1-S6) -> golden hour (S7 callback echo).
// - the town: party neon + dancing crowd (S2/S4) -> calm, people saying HUSS (S5).
export const FPS = 30;
export const TOTAL = 2041;
export const D0 = 0; // ground (m)
export const COURT: V3 = [0, 0, -4]; // centre of the basketball court
export const HOOP: V3 = [0, 3.05, -10.7]; // rim centre (backboard at z=-11.2)
export const SCHOOL: V3 = [-20, 0, 14]; // the schoolhouse
export const PARK: V3 = [16, 0, 6]; // the park / grandma corner
export const STREET_Z = 12; // the party street runs along x at z=12
export const ENDCARD_START = 1891; // last 5 s: Subscribe + Like + Share (visual only)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- story beats (frames at 30 fps, from words.json) ----------------
export const ME = 91;          // "me." 3.04 s — end of the hook line
export const NOVEMBER = 140;   // "November" ~4.6 s — the cold night
export const MUSIC = 294;      // "music" 9.74 s — the party starts
export const NEON = 334;       // "neon," 11.16 s
export const BEANIE = 440;     // "beanie." ~14.7 s — the blue beanie
export const PRACTICED = 522;  // "practiced." 17.40 s — start of the action
export const DRIBBLE = 550;    // "Dribble," 18.36 s
export const SHOOT = 570;      // "shoot," 19.02 s — the shot
export const PUSHUP = 589;     // "push-up." 19.66 s
export const HUSS1 = 606;      // "Huss," 20.20 s — the breath motif
export const CLIP = 866;       // "clip." 28.88 s — end of the action
export const THIRTYSIX = 962;  // "Thirty-six" 32.08 s — the snap
export const DAYS = 1014;      // "days." 33.82 s — 36M in six days
export const SEVENTY = 1031;   // "Seventy" 34.38 s
export const COUNTING = 1063;  // "counting." 35.44 s
export const WEEK = 1161;      // "week." 38.72 s — most-used sound
export const REMIXES = 1183;   // "Remixes," 39.46 s
export const POSTMAN = 1382;   // "postman" 46.08 s — start of the twist
export const HUSS2 = 1420;     // "huss," 47.36 s — the postman says HUSS
export const TEACHER = 1459;   // "teacher" 48.66 s
export const HUSS3 = 1493;     // "huss," 49.78 s — the teacher says HUSS
export const GRANDMA = 1536;   // "grandma" 51.20 s
export const HUSS4 = 1575;     // "huss," 52.53 s — grandma says HUSS
export const KID2 = 1617;      // "kid" 53.90 s — "The kid who stayed home"
export const VIRAL = 1655;     // "viral" 55.18 s
export const BECAUSE = 1790;   // "Because" ~59.7 s — start of the closing
export const SOMETIMES = 1797; // "sometimes" 59.92 s
export const PRACTICES = 1906; // "practices." 63.56 s
export const SUBSCRIBE = 1933; // "Subscribe," 64.46 s — the CTA voice
export const DAY = 2022;       // "day!" 67.40 s — the last word

// ---------------- beat boundaries (frames) ----------------
// Hook 0-292 | Setting 292-522 | Action 522-866 | Snap 866-1382 |
// Twist 1382-1608 | Consequence 1608-1891 | Callback 1891-2041

// ---------------- animated world state (0..1, no pop-in anywhere) ----------------
export const FLASHES: number[] = [];
export const flashAt = (_f: number): number => 0;
/** the kid's position over the video. He arrives at each shot's place BY its
 *  opening cut (a hard cut hides the repositioning); inside a tracking shot he
 *  walks FORWARD (never in place). y jumps only during the shot (f570-600). */
export type KidPos = { x: number; y: number; z: number; moving: boolean };
const KID_KEYS: [number, number, number, number][] = [
  // [frame, x, y, z] — y stays 0 except the shot jump (handled in kidAt).
  [0, 0, 0, -4], [521, 0, 0, -4],
  [522, 0, 0, -2], [569, 0, 0, -2],
  [570, -1, 0, -7], [647, -1, 0, -7],
  [648, 2, 0, -2], [759, 2, 0, -2],
  [760, 0, 0, -2], [1381, 0, 0, -2],
  [1382, 0, 0, 2], [1449, 0, 0, 2],
  [1450, -12, 0, 12], [1528, -12, 0, 12],
  [1529, 12, 0, 6], [1607, 12, 0, 6],
  [1608, 0, 0, -4], [TOTAL, 0, 0, -4],
];
export const kidAt = (f: number): KidPos => {
  let x = KID_KEYS[0][1], z = KID_KEYS[0][3];
  let moving = false;
  for (let i = 1; i < KID_KEYS.length; i++) {
    const [f0, x0, , z0] = KID_KEYS[i - 1], [f1, x1, , z1] = KID_KEYS[i];
    if (f >= f0 && f <= f1) {
      const u = smooth((f - f0) / Math.max(1, f1 - f0));
      x = x0 + (x1 - x0) * u; z = z0 + (z1 - z0) * u;
      moving = (Math.abs(x1 - x0) + Math.abs(z1 - z0)) > 0.5 && u > 0.02 && u < 0.98;
      break;
    }
    x = x1; z = z1;
  }
  // the shot jump (f570-600): up 0.55 m and back down, smooth arc
  let y = 0;
  if (f >= SHOOT && f < SHOOT + 30) {
    const u = (f - SHOOT) / 30;
    y = 0.55 * Math.sin(u * Math.PI);
  }
  return { x, y, z, moving };
};
/** the basketball: in the kid's hands, bouncing, flying to the rim, swishing,
 *  resting on the ground — one continuous 3D prop, never a pop. */
export const ballAt = (f: number): { pos: V3; visible: boolean } => {
  const k = kidAt(f);
  // hook + setting (S1, S2): resting on the ground beside the kid — NEVER in
  // front of his face (the S1a close-up must show his eyes + beanie, not the ball)
  if (f < DRIBBLE) return { pos: [k.x + 0.9, 0.15, k.z + 0.8], visible: true };
  // dribble (S3a): bounce IN FRONT of the kid at (0.45, y, -2.45), ~2 bounces/s
  // — 0.45 m north of him, the side he faces in the S3a side view (screen-right),
  // so his dribbling hand reaches TOWARD the ball. It used to bounce at z -1.6,
  // 0.4 m SOUTH of him (behind him), while his hand pointed north — the ball
  // and the hand were on opposite sides of his body.
  if (f >= DRIBBLE && f < SHOOT) {
    const u = (f - DRIBBLE) / 8; // 8 f per bounce
    const y = 0.15 + Math.abs(Math.sin(u * Math.PI)) * 0.75;
    return { pos: [0.45, y, -2.45], visible: true };
  }
  // the shot (S3b): parabola from the kid's hands to the rim, then drop
  // through the net and a small bounce on the ground
  if (f >= SHOOT && f < 648) {
    const t = (f - SHOOT) / 78;
    if (t < 0.55) { // rising to the rim
      const u = t / 0.55;
      return { pos: [-0.6 + 0.6 * u, 1.4 + 2.6 * Math.sin(u * Math.PI * 0.62), -6.5 - 4.2 * u], visible: true };
    }
    if (t < 0.72) { // dropping through the net
      const u = (t - 0.55) / 0.17;
      return { pos: [0, 3.05 - 2.4 * u, -10.7], visible: true };
    }
    // bounce on the court under the hoop, settling
    const u = (t - 0.72) / 0.28;
    const y = 0.15 + Math.abs(Math.sin(u * Math.PI * 2)) * 0.5 * (1 - u);
    return { pos: [0.3 * u, y, -10.2 + 0.6 * u], visible: true };
  }
  // push-up + phone + snap: resting on the ground near the kid
  if (f >= 648 && f < 1382) return { pos: [k.x + 0.9, 0.15, k.z + 0.8], visible: true };
  // twist: at the kid's feet while he watches the town
  if (f >= 1382 && f < 1608) return { pos: [k.x + 0.6, 0.15, k.z + 0.6], visible: true };
  // consequence + callback: back in the kid's hands
  return { pos: [k.x + 0.4, 1.05 + k.y, k.z + 0.4], visible: true };
};
/** the postman walks the street (S5a): from x=-12 to x=-8 at z=12, advancing.
 *  WALK CYCLE (Kondo 4 Des 2026): 4 m in 68 f (2.27 s) = 1.76 m/s — a real brisk
 *  walk at stride 0.75 m x 2.35 steps/s (was 10 m in 68 f = 4.4 m/s, a sprint
 *  with a 1.38 m stride — BUG). cast.ts derives his march phase from POSITION
 *  (distance / stride), never from time, so his feet can never treadmill or slide. */
export const postmanAt = (f: number): { x: number; z: number; moving: boolean } => {
  if (f < POSTMAN) return { x: -12, z: STREET_Z, moving: false };
  if (f > 1450) return { x: -8, z: STREET_Z, moving: false };
  const u = smooth((f - POSTMAN) / 68);
  return { x: -12 + 4 * u, z: STREET_Z, moving: u > 0.02 && u < 0.98 };
};

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night" | "silver";
export type Crowd = "hook" | "setting" | "action" | "snap" | "twist" | "consequence" | "callback";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 292, light: "night", crowd: "hook", tau: (t) => t },         // hook: STOP SCROLL — the kid's eyes + beanie + ball
  { id: 2, a: 292, b: 522, light: "night", crowd: "setting", tau: (t) => t },    // setting: the party street wide, then the kid alone
  { id: 3, a: 522, b: 866, light: "night", crowd: "action", tau: (t) => t },     // action: dribble, shoot + swish, push-up, phone
  { id: 4, a: 866, b: 1382, light: "night", crowd: "snap", tau: (t) => t },      // snap: the clip explodes — phones up everywhere
  { id: 5, a: 1382, b: 1608, light: "night", crowd: "twist", tau: (t) => t },    // twist: postman, teacher, grandma say HUSS
  { id: 6, a: 1608, b: 1891, light: "night", crowd: "consequence", tau: (t) => t }, // consequence: the kid who stayed home
  { id: 7, a: 1891, b: TOTAL, light: "golden", crowd: "callback", tau: (t) => t }, // callback: golden echo + end card
];
/** crossfades (frames): NONE — all hard cuts (Kondo 4 Des 2026 camera rule:
 *  mostly static + slow push-in + HARD CUT, like the Ricks Clips reference.
 *  The golden callback used to crossfade 12 f; it is now a hard cut too. */
export const XFADE: Record<number, number> = {};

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
// S1 hook — STOP SCROLL. S1a: low-angle close-up — the kid's face, blue beanie,
// ball in hand, court lights behind. S1b (hard cut at f=60): low angle on the
// bouncing ball. S1c (hard cut at f=120): three-quarter — kid + hoop + town
// lights behind. No establishing shot.
const S1a = (f: number) => dolly([1.3, 0.9, 0.2], [0, 1.35, -4], pushK(f, 0, 0.0012), { fov: 42 });
const S1b = (f: number) => dolly([2.3, 0.7, 0.9], [0, 0.5, -2], pushK(f, 60, 0.0015), { fov: 44 });
const S1c = (f: number) => dolly([-4.5, 2.6, 2.5], [0, 1.4, -6], pushK(f, 120, 0.001), { fov: 46 });
// S2 setting: the party street wide from a high angle (S2a), then the kid
// alone at the court edge with the party behind him (S2b, hard cut at f=400).
const S2a = (f: number) => dolly([0, 9.5, 32], [0, 1, 14], pushK(f, 292, 0.0008), { fov: 52 });
const S2b = (f: number) => dolly([1.2, 2.4, 1.0], [0, 1.3, 10], pushK(f, 400, 0.0012), { fov: 44 });
// S3 action — S3a: SIDE TRACKING the dribble (dead side-on, CAM11): the kid in
// profile, the ball bouncing beside him. S3b (hard cut at SHOOT 570f): low
// three-quarter of the jump shot — kid, ball arc, hoop. S3c (hard cut at f=648):
// side-on push-up. S3d (hard cut at f=760): close-up, the kid filming himself.
const S3a = (f: number) => dolly([4.6, 1.8, -2], [0, 1.0, -2], pushK(f, 522, 0.0012), { fov: 44 });
const S3b = (f: number) => dolly([-3.4, 1.3, -2.2], [-0.4, 2.2, -9], pushK(f, 570, 0.0012), { fov: 46 });
const S3c = (f: number) => dolly([5.2, 1.1, -2], [2, 0.8, -2], pushK(f, 648, 0.0015), { fov: 44 });
const S3d = (f: number) => dolly([1.1, 1.9, 1.2], [0, 1.3, -2], pushK(f, 760, 0.0015), { fov: 42 });
// S4 snap — S4a: high angle down the party street, the crowd with phones up.
// S4b (hard cut at DAYS 1014f): low angle, the crowd dancing with phones.
// S4c (hard cut at REMIXES 1183f): medium — the kid surrounded by the crowd.
const S4a = (f: number) => dolly([0, 6.0, 25], [0, 1.2, 14], pushK(f, 866, 0.0008), { fov: 50 });
const S4b = (f: number) => dolly([-6.5, 1.3, 21], [2, 1.4, 12], pushK(f, 1014, 0.0012), { fov: 46 });
const S4c = (f: number) => dolly([2.6, 2.1, 3.6], [0, 1.3, -2], pushK(f, 1183, 0.0012), { fov: 44 });
// S5 twist — S5a: side tracking the postman walking the street. S5b (hard cut
// at TEACHER 1459f): three-quarter, the teacher at the schoolhouse chalkboard.
// S5c (hard cut at GRANDMA 1536f): low angle, grandma's push-up in the park.
const S5a = (f: number) => { const p = postmanAt(f); return dolly([p.x + 1.5, 2.0, 17.5], [p.x, 1.2, 12], pushK(f, 1382, 0.0012), { fov: 44 }); };
const S5b = (f: number) => dolly([-10, 2.0, 20], [-14.5, 1.3, 14], pushK(f, 1459, 0.0012), { fov: 44 });
const S5c = (f: number) => dolly([13.5, 1.0, 11.5], [16, 0.8, 6], pushK(f, 1536, 0.0015), { fov: 44 });
// S6 consequence — S6a: STATIC wide (was a crane-up — removed per Kondo 4 Des
// 2026 camera rule: mostly static + slow push-in, no crane/orbit inside a shot) —
// the court + the town behind, the kid centre frame. S6b (hard cut at SOMETIMES
// 1797f): close-up, the kid smiling with the ball under his arm.
const S6a = (f: number) => dolly([0, 6.0, 12], [0, 1.4, -4], pushK(f, 1608, 0.0008), { fov: 48 });
const S6b = (f: number) => dolly([1.5, 2.0, -0.4], [0, 1.4, -4], pushK(f, 1797, 0.0015, 0.004, 30), { fov: 42 });
// S7 callback — golden-hour echo of the hook: slow push-in on the kid's smile.
const S7a = (f: number) => dolly([1.2, 1.9, -0.6], [0, 1.4, -4], pushK(f, 1891, 0.0015, 0.004, 30), { fov: 42 });

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 60, cut: true, s: S1b }, // hard cut at 2 s: face -> the bouncing ball
    { f: 120, cut: true, s: S1c }, // hard cut: kid + hoop + town lights
  ],
  2: [
    { f: 292, s: S2a },
    { f: 400, cut: true, s: S2b }, // hard cut: the wide -> the kid alone
  ],
  3: [
    { f: 522, s: S3a },
    { f: 570, cut: true, s: S3b }, // hard cut at the shot: jump + ball arc
    { f: 648, cut: true, s: S3c }, // hard cut: the push-up, side-on
    { f: 760, cut: true, s: S3d }, // hard cut: the kid filming himself
  ],
  4: [
    { f: 866, s: S4a },
    { f: 1014, cut: true, s: S4b }, // hard cut: low angle, dancing crowd
    { f: 1183, cut: true, s: S4c }, // hard cut: the kid surrounded
  ],
  5: [
    { f: 1382, s: S5a },
    { f: 1459, cut: true, s: S5b }, // hard cut: the teacher
    { f: 1536, cut: true, s: S5c }, // hard cut: grandma's push-up
  ],
  6: [
    { f: 1608, s: S6a },
    { f: 1797, cut: true, s: S6b }, // hard cut: the smiling close-up
  ],
  7: [
    { f: 1891, s: S7a },
  ],
};

// impact kick: the swish (ball drops through the net, f~613). Flip sign every
// frame, decay over 7 f.
const KICKS: [number, number][] = [
  [613 / FPS, 0.18],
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
