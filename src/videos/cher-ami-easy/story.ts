// Timeline of the Cher Ami 1918 short — "A Pigeon Flew Through Bullets to Save
// 194 Soldiers" (Video 38, True Toon Tales).
// Vertical 9:16, 720x1280, 30 fps, 2641 frames (88.02 s voice, words.json:
// ~/cartoon-shorts-10/cher-ami/voice/words.json, 284 words). Shots timed to the
// voice words; camera grammar from the bridge short: continuous slow push-ins
// (creeping holds), smootherstep glides 18-40 f, big reframes are cuts, impacts
// are 7-frame kicks that flip sign every frame, no hand-held float, no whip-pans.
// Every visual reaction lands 0-3 f before its word.
//
// KUALITAS REFERENSI — VIDEO ES PUTER (Kondo, 2 Des 2026): round smooth shapes
// (sphere tree canopies, big round character heads + full round bodies,
// high-segment cylinders), characters BIG in frame (medium/close-up dominant,
// 60-70% frame height), warm soft light, harmonious palette, CLEAN cutaways
// (here: the PIGEON + MESSAGE CAPSULE close-up), cameras wide -> medium ->
// close-up -> cutaway -> high angle -> golden hour. No sharp boxes, no facets.
//
// HARUS BANYAK — DIPERKETAT (Kondo, 1 Des 2026): trees, grass, rocks, clouds,
// PEOPLE are MANY in every scene — dense but neat; people are MANY and whole;
// renders must be PERFECT (no broken/half-missing/floating shapes); flow CLEAR
// (every shot reads in 1 s, cause -> effect visible); angles CLEAR, NEAT, SMOOTH
// (subject always clear, camera smooth, holds always creeping).
//
// HARUS NYATA / SAMA PERSIS DENGAN DUNIA NYATA (Kondo, 1 Des 2026): everything
// looks like the real world and EXACTLY like it. The Argonne Forest MUST look
// like a real dense forest (many round-canopy trees, ferns, rocks, a hollow
// ravine); the soldiers wear real 1918 US Army olive uniforms with helmets and
// rifles; the field guns look like real artillery; Cher Ami is a real-looking
// pigeon (grey-blue body, head, beak, flapping wings, tail, a leg hanging by a
// thread with the brass message capsule on it). Characters MOVE and look good
// (walk cycle, pointing, matching expressions) and FOLLOW THE FLOW; camera
// angles are good (subject clear, tracking shots follow the action, smooth
// glide, movement looks real). RENDER MUST MATCH (result = script + shot plan,
// nothing missing/changed/appearing on its own) and ANTI-BUG (no missing
// elements, broken shapes, floating / clipping, flicker, black/white/frozen
// frames, out-of-sync sound).
//
// TANPA GLITCH, TANPA BUG, TANPA GETAR (Kondo, 1 Des 2026): the final render
// must have NO glitch, bug, flicker or shake — smooth camera, stable characters,
// no black/white/frozen frames, no blinking/appearing-disappearing elements.
//
// WORLD LAYOUT (metres, y=0 forest floor, front faces +z):
// - The RAVINE (Lost Battalion hollow) at (0,0,12): a shallow earth hollow,
//   sandbags around it, MANY US soldiers crouched inside (x -5..5, z 8..18).
// - The ARGONNE FOREST: MANY round-canopy trees all around (x -70..70,
//   z -50..70), kept >= 5 m from every camera path (clearings around the
//   ravine and the loft). Ferns + grass blades + rocks on the forest floor.
// - GERMAN LINES at z=-25..-35: grey-green soldiers behind sandbags, a machine
//   gun nest at (-15,0,-30) and (15,0,-30).
// - AMERICAN ARTILLERY at z=55..62: four field guns (x -15,-5,5,15) firing
//   toward -z; their shells land SHORT in the ravine (S3).
// - A ruined FRENCH VILLAGE in the distance (z=-55, x -45..15): 6-8 houses,
//   smoke rising, visible in the wide shots.
// - The PIGEON LOFT at Rampont (38,0,40): a small hut + a loft box on a post,
//   handler Kockler. Cher Ami lands here in S7 and perches in golden light in S8.
// - Cher Ami's flight: released at the ravine (0,1.5,10) at "leapt" (1414f),
//   arcs up to ~12 m over the forest, and lands on the loft roof (38,3.4,40)
//   at ~2210f. He is HIT at "bullet" (1505f): a 1.2 m dip + tilt, then recovers.
// Camera lesson from Video 17 (D.B. Cooper v3): a tree trunk 1.3 m from the S1b
// camera swept a 98% dark-red void across the frame. Every camera path here
// keeps >= 5 m from every tree trunk. Verified by
// ~/cartoon-shorts-10/cher-ami/check-clearance.py.
//
// RIG CHECK (every script action: BISA, or "Stage it as" — skill 3d-video-studio):
// - "flew through a storm of bullets" -> the hook: CLOSE-UP of Cher Ami FLYING
//   through bullet tracers over the forest from frame 0 — BISA (pigeon = 3D
//   round-shape model in world.ts, wings flap; tracers = thin glowing cylinders
//   crossing the sky; shell bursts = orange flash spheres + smoke).
// - "554 soldiers trapped" -> the RAVINE: MANY US soldiers crouched in a forest
//   hollow, looking up, rifles, helmets — BISA (2D cards, crowd wedge).
// - "their own artillery opened fire" -> American guns in the distance firing
//   (muzzle flashes + shell bursts landing in the ravine) — BISA (gun = 3D
//   box + cylinder barrel; bursts = animated flash spheres, timed to words).
// - "sent pigeon after pigeon... shot every one down" -> two small pigeons rise
//   and DROP from the sky (falling = position animates down + tumble) — BISA
//   (reuse the 3D pigeon model at small scale, falling path).
// - "scribbled a note and tied it to the pigeon's leg" -> CLOSE-UP: Whittlesey
//   (officer card) with the pigeon basket; the note is a small white card and
//   the brass capsule on the pigeon's leg IS the visible story object — BISA
//   (capsule = tiny brass cylinder on the pigeon's leg, visible in close-ups).
// - "leapt into the sky — Germans opened fire" -> Cher Ami launches from
//   Whittlesey's hand, rises, bullet tracers converge, he DIPS (hit) then
//   recovers and keeps flying — BISA (flight path function cherAmiFlight(f),
//   dip at the hit frame).
// - "a letter with wings" -> THE CUTAWAY (S6): close-up of Cher Ami flying
//   steadily, the message capsule on his leg clearly visible, forest far below
//   — BISA (the capsule is the visual of the analogy).
// - "landed at his loft" -> the LOFT: a small hut + pigeon loft, handler
//   Kockler takes the message from the leg — BISA (handler card reaches toward
//   the perched pigeon; capsule visible).
// - "194 men walked out alive" -> soldiers MARCH FORWARD out of the ravine
//   toward camera — BISA (walk cycle + forward travel, never in place).
// - "stands at the Smithsonian" -> NOT shown literally (a museum interior
//   would need a new set); the callback is the golden-hour loft shot with Cher
//   Ami perched, proud, medal glint — the narration carries the Smithsonian
//   line. (Stage it as: golden light + the pigeon perched on the loft roof,
//   end card over it.)
//
// REAL-LIFE CHECK + TABEL KONTINUITAS (every change happens ON SCREEN in the named setup):
// - the message capsule: tied to Cher Ami's leg in S4 (shown ON SCREEN:
//   Whittlesey ties it) -> visible on his leg in flight S4/S5/S6 -> still
//   there when he lands in S7 (handler takes it).
// - Cher Ami: in the basket (S2/S3) -> released (S4) -> flying wounded
//   (S4/S5/S6) -> lands at the loft (S7) -> perched golden (S8). In the HOOK
//   (S1) he is already flying — a flash-forward of the flight, like Petit's
//   hook (he is already on the wire from frame 0).
// - the pigeons sent before him: two small pigeons rise and fall in S3 (shot
//   down) — they never reappear.
// - the soldiers: crouched in the ravine (S2/S3/S4) -> looking up at the
//   pigeon (S4) -> marching out (S7).
// - the artillery: firing in S3 (muzzle flashes + bursts) -> silent from S7
//   on (the shelling stopped).
// - story object vs gag prop: THE MESSAGE CAPSULE is the STORY OBJECT (drives
//   every beat: written -> tied -> carried through bullets -> delivered). The
//   pigeon is the HERO; the forest is the STAGE.
export const FPS = 30;
export const TOTAL = 2641;
export const D0 = 0; // forest floor (m)
export const RAVINE: V3 = [0, 0, 12]; // Lost Battalion hollow centre
export const LOFT: V3 = [38, 0, 40]; // pigeon loft at Rampont (hut + loft box)
export const LOFT_ROOF_Y = 3.4; // where Cher Ami perches (loft roof)
export const GUNS: V3[] = [[-15, 0, 58], [-5, 0, 60], [5, 0, 58], [15, 0, 60]]; // US field guns
export const VILLAGE_Z = -55; // ruined French village, distant

/** deterministic forest: grid + jitter (LCG seed 11, same algorithm as the
 *  Python clearance check). Exclusions: ravine clearing r=14, loft clearing
 *  r=10, gun clearings r=8, camera anchors r=6, village zone z<-40, and a 5 m
 *  flight corridor along the segment ravine (0,10) -> loft (38,40) so no tree
 *  ever blocks Cher Ami's flight. [x, z, height] — height 6-10 m. */
export const TREE_SPOTS: [number, number, number][] = (() => {
  const out: [number, number, number][] = [];
  let seed = 11;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const cams: [number, number][] = [[0.5, 19], [0, 44], [-14, 30], [1.8, 15], [-10, 47], [0, 23], [1.4, 14], [35.5, 44.5], [0, 27], [30, 52], [37, 43.8]];
  const segDist = (x: number, z: number) => {
    const ax = 0, az = 10, bx = 38, bz = 40;
    const dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz;
    let u = ((x - ax) * dx + (z - az) * dz) / L2;
    u = Math.max(0, Math.min(1, u));
    return Math.hypot(x - (ax + u * dx), z - (az + u * dz));
  };
  for (let gx = -70; gx <= 70; gx += 8) {
    for (let gz = -48; gz <= 68; gz += 8) {
      const x = gx + (rnd() - 0.5) * 5, z = gz + (rnd() - 0.5) * 5;
      if (Math.hypot(x, z - 12) < 14) continue; // ravine clearing
      if (Math.hypot(x - 38, z - 40) < 10) continue; // loft clearing
      if (GUNS.some(([gx2, , gz2]) => Math.hypot(x - gx2, z - gz2) < 8)) continue;
      if (cams.some(([cx, cz]) => Math.hypot(x - cx, z - cz) < 6)) continue;
      if (z < -40) continue; // village zone
      if (segDist(x, z) < 5) continue; // flight corridor
      out.push([x, z, 6 + rnd() * 4]);
    }
  }
  return out;
})();
/** far tree line: ring at radius ~85, 20 tall trees (never near any camera) */
export const FAR_TREES: [number, number, number][] = (() => {
  const out: [number, number, number][] = [];
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2 + 0.13;
    out.push([Math.cos(a) * 88, Math.sin(a) * 88, 9 + (i % 3) * 2]);
  }
  return out;
})();
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- story beats (frames at 30 fps, from words.json) ----------------
export const LIVED = 113;        // "lived." 3.78 s — hook punch word (pigeon already flying through bullets)
export const BECAUSE = 315;      // "because" 10.5 s — the motive lands before 10.5 s
export const SAVE = 388;         // "save." 12.92 s — end of the hook
export const ON = 430;           // "On" 14.34 s — start of the setting
export const OCTOBER = 451;      // "October" 15.04 s
export const TRAPPED = 607;      // "trapped" 20.22 s
export const WERE = 788;         // "were." 26.26 s — end of the setting
export const THEN = 827;         // "Then" 27.55 s — start of the action (own artillery)
export const SHELL = 897;        // "shell" 29.91 s — first shell burst lands
export const SHOOK = 955;        // "shook." 31.83 s
export const SENT = 995;         // "sent" 33.15 s — pigeons sent one by one
export const SHOT = 1058;        // "shot" 35.27 s — the first pigeon is shot down
export const BASKET = 1148;      // "basket." 38.27 s — end of the action
export const WHITTLESEY = 1189;  // "Whittlesey" 39.64 s — start of the snap
export const LEG = 1250;         // "leg." 41.68 s — the note is tied to his leg
export const STOPIT = 1376;      // "stop it." 45.85 s — the message is complete
export const LEAPT = 1414;       // "leapt" 47.13 s — Cher Ami launches into the sky
export const FIRE = 1478;        // "fire," 49.27 s — the Germans open fire
export const BULLET = 1505;      // "bullet" 50.15 s — THE HIT: he dips, chest/eye/leg wounded
export const THREAD = 1600;      // "thread." 53.33 s — end of the snap
export const LUCKILY = 1640;     // "Luckily," 54.68 s — start of the deadpan
export const FALL = 1672;        // "fall." 55.72 s
export const UNLUCKILY = 1699;   // "Unluckily," 56.62 s — the bullets keep coming
export const FLYING = 1813;      // "flying." 60.44 s — end of the deadpan
export const SO = 1862;          // "So" 62.05 s — start of the explanation
export const MILES = 1930;       // "miles" 64.23 s — twenty-five miles
export const WINGS = 2035;       // "wings." 67.83 s — a letter with wings
export const EYE = 2152;         // "eye." 71.73 s — end of the explanation
export const LANDED = 2190;      // "He landed" 73.01 s — start of the consequence
export const STOPPED = 2281;     // "stopped." 76.03 s — the shelling stopped
export const ALIVE = 2407;       // "alive." 80.23 s — 194 men walked out alive
export const FRANCE = 2441;      // "France" 81.35 s — start of the callback
export const SMITHSONIAN = 2526; // "Smithsonian," 84.19 s
export const OUTFLEW = 2587;     // "outflew" 86.23 s — callback punch word
export const ARMY = 2603;        // "army." 86.77 s — the last word

// ---------------- beat boundaries (frames) ----------------
// Hook 0-430 | Setting 430-827 | Action 827-1189 | Snap 1189-1640 |
// Deadpan 1640-1862 | Explanation 1862-2190 | Consequence 2190-2441 | Callback 2441-2641
// END CARD: f2491-2641 (the last 5 s, Subscribe + Like + Share over the callback)

/** the end card fades in over the last 5 s (f2491-2641), no new voice */
export const ENDCARD_AT = 2491;

// ---------------- animated world state (0..1, no pop-in anywhere) ----------------
/** Cher Ami's flight. Released at the ravine at "leapt" (1414f), arcs up to ~12 m
 *  over the forest, lands on the loft roof (38,3.4,40) at ~2210f. Hit at "bullet"
 *  (1505f): a 1.2 m dip + roll, recovering over 60 f. In the HOOK (f<430) he is
 *  already flying (flash-forward, like Petit's hook). In S2/S3 he sits in the
 *  basket at the ravine. Returns { x, y, z, flying, hit } — flying = wings beat
 *  fast and he travels; hit = the wound dip is active. */
export const cherAmiFlight = (f: number): { x: number; y: number; z: number; flying: boolean; hit: number } => {
  if (f < ON) {
    // HOOK: flash-forward — flying through the bullet storm over the forest,
    // drifting slowly +x so the tracking camera has motion to follow.
    // y=12.5: the tallest canopy tops reach ~9.6 m, so at 10.5 his feet
    // touched the canopy and he read as PERCHED, not flying (s1a still).
    const u = f / ON;
    return { x: -3 + 6 * u, y: 12.5 + 0.4 * Math.sin(f * 0.05), z: 2 + 2 * u, flying: true, hit: 0 };
  }
  if (f < LEAPT) return { x: 0, y: 0.9, z: 11, flying: false, hit: 0 }; // in the basket at the ravine
  if (f >= 2210) return { x: LOFT[0], y: LOFT_ROOF_Y, z: LOFT[2], flying: false, hit: 0 }; // perched on the loft roof
  // the flight: ravine (0,1.5,10) -> loft roof (38,3.4,40), arc peaking ~12 m
  const u = smooth((f - LEAPT) / (2210 - LEAPT));
  const x = 38 * u;
  const z = 10 + 30 * u;
  let y = 1.5 + 10.5 * Math.sin(Math.PI * Math.min(u * 1.12, 1));
  if (u > 0.85) y = y * (1 - (u - 0.85) / 0.15) + LOFT_ROOF_Y * ((u - 0.85) / 0.15);
  // THE HIT at "bullet" (1505f): dip 1.2 m + roll, recovering over 60 f
  const hk = f - BULLET;
  const hit = hk >= 0 && hk < 60 ? Math.sin((hk / 60) * Math.PI) : 0;
  y -= 1.2 * hit;
  return { x, y, z, flying: true, hit };
};
/** wing flap rate: fast in flight (wounded but beating hard), folded when perched */
export const wingFlap = (f: number) => (cherAmiFlight(f).flying ? Math.sin(f * 0.55) : 0);
/** the two doomed pigeons of S3: rise from the ravine and are shot down.
 *  Pigeon i (0/1) rises at 1000f / 1080f, climbs ~6 m over 40 f, then tumbles
 *  down (shot) over 25 f. Returns null when not in the air. */
export const doomedPigeon = (f: number, i: number): { x: number; y: number; z: number; falling: boolean } | null => {
  const t0 = 1000 + i * 80;
  if (f < t0 || f > t0 + 70) return null;
  const k = f - t0;
  const x = -2 + i * 4, z = 10 + i * 2;
  if (k < 40) return { x, y: 1.5 + 6 * smooth(k / 40), z, falling: false };
  const u = smooth((k - 40) / 25);
  return { x: x + 1.5 * u, y: 7.5 - 7.5 * u, z, falling: true };
};
/** shell bursts in the ravine (S3): burst i (0..3) erupts at 897f + i*45f, grows
 *  over 12 f, holds, fades over 40 f. Returns 0..1 intensity, 0 = no burst. */
export const burstU = (f: number, i: number) => {
  const t0 = 897 + i * 45;
  const k = f - t0;
  if (k < 0 || k > 55) return 0;
  if (k < 12) return k / 12;
  if (k < 30) return 1;
  return 1 - (k - 30) / 25;
};
/** muzzle flashes at the guns (S3 only): gun i fires every ~90 f from 830f,
 *  flash visible for 6 f. Returns 0..1. */
export const muzzleU = (f: number, i: number) => {
  if (f < 830 || f >= 1189) return 0;
  const k = (f - 830 - i * 23) % 90;
  return k < 6 ? 1 - k / 6 : 0;
};
/** bullet tracers near Cher Ami: tracer i crosses the sky near him. Active in
 *  the hook (S1) and the snap/deadpan flight (1414-1862). Each tracer sweeps
 *  across over 12 f, staggered every ~25 f. Returns 0..1 progress, -1 = off. */
export const tracerU = (f: number, i: number) => {
  const active = (f < 430) || (f >= 1414 && f < 1862);
  if (!active) return -1;
  const base = f < 430 ? 0 : 1414;
  const k = (f - base - i * 25) % 110;
  return k < 12 ? k / 12 : -1;
};
/** the end card overlay: 0 before f2491, ramps in over 15 f */
export const endcardU = (f: number) => smooth((f - ENDCARD_AT) / 15);

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night";
export type Crowd = "hook" | "setting" | "action" | "snap" | "deadpan" | "explain" | "consequence" | "callback";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 430, light: "day", crowd: "hook", tau: (t) => t },        // hook: STOP SCROLL — Cher Ami flying through bullet tracers
  { id: 2, a: 430, b: 827, light: "day", crowd: "setting", tau: (t) => t },   // setting: the ravine, 554 men trapped, the basket
  { id: 3, a: 827, b: 1189, light: "day", crowd: "action", tau: (t) => t },   // action: own artillery fires, shells burst, pigeons shot down
  { id: 4, a: 1189, b: 1640, light: "day", crowd: "snap", tau: (t) => t },    // snap: the note tied, the leap, THE HIT
  { id: 5, a: 1640, b: 1862, light: "day", crowd: "deadpan", tau: (t) => t },  // deadpan: luckily he did not fall / unluckily bullets kept coming
  { id: 6, a: 1862, b: 2190, light: "day", crowd: "explain", tau: (t) => t },  // explanation: THE CUTAWAY — pigeon + capsule close-up
  { id: 7, a: 2190, b: 2441, light: "day", crowd: "consequence", tau: (t) => t }, // consequence: the loft landing + 194 men march out
  { id: 8, a: 2441, b: TOTAL, light: "golden", crowd: "callback", tau: (t) => t }, // callback: golden loft, pigeon perched + END CARD
];
/** crossfades (frames) at place/time changes; longer (18 f) at the callback echo */
export const XFADE: Record<number, number> = { 2: 8, 3: 8, 4: 8, 5: 8, 6: 8, 7: 8, 8: 18 };
export const FLASH_AT = 430;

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
// S1 hook — STOP SCROLL. Cher Ami is ALREADY flying through bullet tracers from frame 0.
// S1a: tight close-up tracking the pigeon, forest + sky behind, tracers crossing.
// S1b (hard cut at f=60): the soldiers in the ravine, shocked faces looking up, one pointing.
// S1c (hard cut at f=150): the wide — the forest, the ravine, the pigeon small in the sky.
const S1a = (f: number) => { const p = cherAmiFlight(f); return dolly([p.x + 0.6, p.y + 0.5, p.z + 2.2], [p.x, p.y, p.z], pushK(f, 0, 0.0008), { fov: 46 }); };
const S1b = (f: number) => dolly([0.5, 3.0, 21], [0, 1.3, 10.5], pushK(f, 60, 0.0012), { fov: 44 });
const S1c = (f: number) => dolly([0, 9, 44], [0, 4, 0], pushK(f, 150, 0.001), { fov: 52 });
// S2 setting: the ravine wide in the morning light, MANY soldiers crouched, the
// forest closing in — then Whittlesey with the pigeon basket, close.
const S2a = (f: number) => dolly([-14, 4.5, 30], [0, 1.5, 10], pushK(f, 430, 0.0012), { fov: 52 });
const S2b = (f: number) => dolly([1.8, 2.1, 15], [0, 1.2, 10.5], pushK(f, 620, 0.0015), { fov: 44 });
// S3 action: the American guns firing (S3a) — then the ravine under shell bursts,
// two pigeons rising and falling (S3b, hard cut at f=1000).
const S3a = (f: number) => dolly([-33, 4, 50], [-6, 1.5, 58], pushK(f, 827, 0.0012), { fov: 52 }); // side-diagonal: all 4 guns recede in a row; look -6 (not 0) so the nearest gun's trail (+z) stays inside the right edge (s3a_guns2 still, 2 Des 2026)
const S3b = (f: number) => dolly([0, 3.2, 23], [0, 3, 10], pushK(f, 1000, 0.0012), { fov: 46 });
// S4 snap: Whittlesey ties the note (S4a close-up) — then the release: the tracking
// camera follows Cher Ami up and away (S4b), the hit at "bullet" — then the
// medium flight shot (S4c, hard cut at f=1560).
const S4a = (f: number) => dolly([2.4, 2.0, 19], [0, 1.1, 10.8], pushK(f, 1189, 0.0015), { fov: 44 });
const S4b = (f: number) => { const p = cherAmiFlight(f); return dolly([p.x + 0.8, p.y + 0.6, p.z + 2.6], [p.x, p.y, p.z], pushK(f, 1414, 0.0012), { fov: 46 }); };
const S4c = (f: number) => { const p = cherAmiFlight(f); return dolly([p.x + 1.2, p.y + 0.4, p.z + 3.2], [p.x, p.y, p.z], pushK(f, 1560, 0.0012), { fov: 46 }); };
// S5 deadpan: the pigeon flying on, wingbeat hard, tracers still crossing —
// then a wider tracking shot, the loft far ahead in the distance.
const S5a = (f: number) => { const p = cherAmiFlight(f); return dolly([p.x + 0.7, p.y + 0.5, p.z + 2.4], [p.x, p.y, p.z], pushK(f, 1640, 0.0012), { fov: 46 }); };
const S5b = (f: number) => { const p = cherAmiFlight(f); return dolly([p.x - 1.5, p.y + 1.5, p.z + 5], [p.x + 4, p.y + 0.5, p.z + 4], pushK(f, 1760, 0.001), { fov: 50 }); };
// S6 explanation — THE CUTAWAY: the pigeon close-up, the brass message capsule
// on his leg clearly visible, forest far below — then the medium flight shot.
// BOTH cameras TRACK Cher Ami (a fixed camera loses him as he flies).
const S6a = (f: number) => { const p = cherAmiFlight(f); return dolly([p.x + 0.5, p.y + 0.35, p.z + 1.8], [p.x, p.y - 0.1, p.z], pushK(f, 1862, 0.0012), { fov: 44 }); };
const S6b = (f: number) => { const p = cherAmiFlight(f); return dolly([p.x + 0.5, p.y + 2.5, p.z + 4.2], [p.x, p.y, p.z], pushK(f, 2030, 0.001), { fov: 46 }); };
// S7 consequence: the loft — Cher Ami lands, Kockler takes the message — then
// the soldiers MARCH OUT of the ravine toward camera (S7b, hard cut at f=2330).
const S7a = (f: number) => dolly([35.0, 2.6, 46.5], [37.6, 2.3, 40.8], pushK(f, 2190, 0.0012), { fov: 48 }); // pulled back + look lowered: the old (35.5,2.4,44.5)/(38,2.8,40) filled the frame with the loft box and cut Kockler off at the bottom edge (s7a_loft still, 2 Des 2026) — pigeon on the roof + Kockler reaching must both be whole
const S7b = (f: number) => dolly([0, 2.4, 29], [0, 1.5, 12], pushK(f, 2330, 0.0012), { fov: 46 }); // pulled back 2 m: the old z=27 cut the two outer marchers half off at the frame edges mid-march (s7b_march still, 2 Des 2026)
// S8 callback — echo of the hook in golden light: the loft wide — then the
// close-up on Cher Ami perched on the loft roof as the last words land, END CARD.
const S8a = (f: number) => dolly([30, 5.5, 52], [38, 3, 40], pushK(f, 2441, 0.0012), { fov: 52 });
const S8b = (f: number) => dolly([37, 4.6, 44.5], [38, 3.3, 40], pushK(f, 2560, 0.0018, 0.004, 30), { fov: 44 }); // raised 1.2 m: the old y=3.4 put the lens level with the roof ridge, so the near roof slope hid the pigeon's body — only his head + wingtips peeked over the roof (s8b_endcard still, 2 Des 2026)

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 60, cut: true, s: S1b }, // hard cut at 2 s: the pigeon in the bullet storm -> the soldiers below looking up
    { f: 150, cut: true, s: S1c }, // hard cut at 5 s: the ravine -> the forest wide
  ],
  2: [
    { f: 430, s: S2a },
    { f: 620, dur: 30, s: S2b },
  ],
  3: [
    { f: 827, s: S3a },
    { f: 1000, cut: true, s: S3b }, // hard cut at 33 s: the guns -> the ravine under shell bursts
  ],
  4: [
    { f: 1189, s: S4a },
    { f: 1414, dur: 24, s: S4b }, // he leaps into the sky
    { f: 1560, cut: true, s: S4c }, // hard cut: the hit is past, he flies on
  ],
  5: [
    { f: 1640, s: S5a },
    { f: 1760, dur: 30, s: S5b },
  ],
  6: [
    { f: 1862, s: S6a },
    { f: 2030, dur: 30, s: S6b },
  ],
  7: [
    { f: 2190, s: S7a },
    { f: 2330, cut: true, s: S7b }, // hard cut: the loft -> the soldiers marching out
  ],
  8: [
    { f: 2441, s: S8a },
    { f: 2560, dur: 28, s: S8b },
  ],
};

// impact kicks: the hook punch on "lived." (113f), THE HIT on "bullet" (1505f),
// the callback punch on "outflew" (2587f). Flip sign every frame, decay over 7 f.
const KICKS: [number, number][] = [
  [LIVED / FPS, 0.4],
  [BULLET / FPS, 0.5],
  [OUTFLEW / FPS, 0.4],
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
