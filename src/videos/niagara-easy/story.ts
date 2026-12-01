// Timeline of the Niagara EASY-RENDER short — "The Teacher Who Rode Niagara Falls in a Barrel"
// (Annie Edson Taylor, 1901). SIMPLIFIED version: 7 shots (not 11), no DOF, no crowd.
// Vertical 9:16, 720x1280, 30 fps, 1748 frames (58.27 s voice, words-easy60.json).
// Shots timed to the easy60 voice words; camera grammar from the bridge short: continuous slow
// push-ins, symmetric ease-in-out glides ~24 f, big reframes are cuts, impacts are 7-frame kicks that
// flip sign every frame, no hand-held float. Every visual reaction lands 0-3 f before its word.
// Geography: the upper river runs along -Z toward the crest at z = 0 (water y = 0); Horseshoe Falls drops
// 51 m to the lower river (water y = -51, z > 0); the viewing shore / promenade is the east bank x = 12..34.
export const FPS = 30;
export const TOTAL = 1748;
export const D0 = 0; // shore level (m)
export const FALLS_Y = -51; // lower river level (m)
export const CREST_Z = 0;
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- story physics (tau = story time in seconds, words-easy60.json) ----------------
export const DROP = 34.24; // "the barrel went over the edge" ("edge" 34.24)
export const POP = 35.16; // "it popped back up" (35.16)
export const CAT_DROP = 21.0; // the cat's barrel goes over (cat mentioned 20.12)
export const CAT_SEND = 17.0; // "First, proof: two days before, she sent the barrel over the falls" (16.32)
export const DRIFT = 26.0; // "set her adrift" (~26)
export const LUCKILY = 38.92;
export const UNLUCKILY = 42.6;
export const STEAL = 44.5; // "Her manager stole her barrel" ("stole" ~44.5)
export const ANVIL_WORD = 50.6; // "the anvil kept it upright"

export type BarrelPose = { x: number; y: number; z: number; roll: number; visible: boolean };
/** where the barrel "Queen of the Mist" is at story time tau: parked on the shore, drifting upriver,
 *  falling 51 m, bobbing in the lower river, stolen by the manager, or on show for the explanation. */
export const barrelPose = (tau: number): BarrelPose => {
  if (tau >= CAT_SEND && tau < CAT_DROP) { // the cat test: drifting toward the crest
    const u = easeOut((tau - CAT_SEND) / (CAT_DROP - CAT_SEND));
    return { x: 0, y: 0.15, z: -45 + 45 * u, roll: 0.1 * Math.sin(tau * 3), visible: true };
  }
  if (tau >= CAT_DROP && tau < CAT_DROP + 1.4) { // the cat's barrel falls
    const u = (tau - CAT_DROP) / 1.4;
    return { x: 0, y: -51 * u * u, z: 2 + 6 * u, roll: u * 1.2, visible: true };
  }
  if (tau >= CAT_DROP + 1.4 && tau < 24.5) { // the cat's barrel bobs up in the lower river
    return { x: 0, y: -50.4 + 0.25 * Math.sin(tau * 2.5), z: 10 + (tau - (CAT_DROP + 1.4)) * 2, roll: 0.2, visible: true };
  }
  if (tau >= 24.5 && tau < DRIFT) { // Annie's barrel in the rowboat, waiting at Goat Island
    return { x: -11.5, y: 0.35 + 0.05 * Math.sin(tau * 2), z: -45, roll: 0, visible: true };
  }
  if (tau >= DRIFT && tau < DROP) { // adrift: the river carries her toward Horseshoe Falls
    const u = easeOut((tau - DRIFT) / (DROP - DRIFT));
    return { x: 0, y: 0.15, z: -45 + 45 * u, roll: 0.15 * Math.sin(tau * 2.2), visible: true };
  }
  if (tau >= DROP && tau < DROP + 1.5) { // over the edge: 51 m down
    const u = (tau - DROP) / 1.5;
    return { x: 0, y: -51 * u * u, z: 2 + 7 * u, roll: u * 1.6, visible: true };
  }
  if (tau >= DROP + 1.5 && tau < LUCKILY) { // popped back up, drifting downstream
    return { x: 0, y: -50.4 + 0.3 * Math.sin(tau * 2.2), z: 11 + (tau - (DROP + 1.5)) * 2.2, roll: 0.25, visible: true };
  }
  if (tau >= LUCKILY && tau < 46.24) { // back on the shore beside Annie for the deadpan (no manager steal in EASY)
    // v3: moved left + toward the camera so it reads BESIDE seated Annie, never on her head
    return { x: 16.5, y: 0.4, z: -17, roll: 0, visible: true };
  }
  if (tau >= LUCKILY + 7.32 && tau < 52.46) { // the explanation: barrel close-up, beside the egg box (46.24-52.46)
    // v3: onto Goat Island with the egg + anvil (was floating on the river at x 1.2)
    return { x: -4.8, y: 0.4, z: -29, roll: 0, visible: true };
  }
  if (tau >= 13.5 && tau < 16.32) return { x: 16, y: 0.4, z: -19, roll: 0, visible: true }; // being built, beside Annie
  return { x: 16, y: 0.4, z: -19, roll: 0, visible: tau < 13.5 };
};

export type NiagaraState = { tau: number; barrel: BarrelPose; mist: number };
export const niagaraState = (tau: number): NiagaraState => ({
  tau, barrel: barrelPose(tau),
  mist: tau >= DROP && tau < DROP + 8 ? 1 : tau >= CAT_DROP && tau < CAT_DROP + 4 ? 0.7 : 0.45,
});

// ---------------- shots (7, timed to words-easy60.json) ----------------
export type Light = "day" | "golden";
export type Crowd = "falls" | "shore" | "river" | "pool" | "none";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 236, light: "day", crowd: "falls", tau: (t) => 33.5 + t * 0.3 }, // hook: flash-forward, the barrel already falling
  { id: 2, a: 236, b: 490, light: "day", crowd: "shore", tau: (t) => t }, // setting: Annie on the promenade
  { id: 3, a: 490, b: 855, light: "day", crowd: "river", tau: (t) => t }, // escalation: cat test + Annie climbs in
  { id: 4, a: 855, b: 1168, light: "day", crowd: "falls", tau: (t) => t }, // snap: drift + drop + pop-up
  { id: 5, a: 1168, b: 1387, light: "day", crowd: "shore", tau: (t) => t }, // deadpan: Annie alive, barrel stolen
  { id: 6, a: 1387, b: 1574, light: "day", crowd: "shore", tau: (t) => t }, // explanation: egg + anvil
  { id: 7, a: 1574, b: TOTAL, light: "golden", crowd: "shore", tau: (t) => t }, // consequence + callback: postcards, golden
];
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 2: 8, 3: 8, 4: 8, 5: 8, 6: 8, 7: 8 };
export const FLASH_AT = 236;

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

// v3 (1 Des 2026 — dari 5 screenshot Kondo): kamera yang tadinya membelakangi air terjun DIBALIK
// menghadap air terjun (latar jadi air terjun + buih + mist, bukan blok warna datar), dan shot
// sungai jadi TRACKING mengikuti tong supaya tong besar dan terbaca, bukan titik kecil di kejauhan.
// shot 1 (hook): low in the lower river, closer to the falling barrel — full falls curtain behind it
const S1a = (f: number) => dolly([3, -12, 18], [0, -4, 1], pushK(f, 0, 0.002), { fov: 46 });
const S1b = (f: number) => dolly([3, -46, 26], [2, -50, 12], pushK(f, 150, 0.002, 0.006, 35), { fov: 46, roll: -0.03 });
// shot 2 (setting): Annie on the east promenade, camera looking north along the promenade.
// (The falls can NOT be the background here: from upstream the flat river plane hides the curtain's
// face from any camera above the water — so the background is the promenade + lawn + trees + river + sky,
// all dense in v3, not the flat colour blocks of v2.)
const S2a = (f: number) => dolly([16.5, 2.5, -38], [18, 1.4, -20], pushK(f, 236, 0.0015), { fov: 46 });
const S2b = (f: number) => dolly([17, 2, -34], [18, 1.5, -20], pushK(f, 330, 0.0018, 0.005, 30), { fov: 42 });
// shot 3 (escalation): TRACKING the barrel down the upper river (was a far aerial: barrel was a dot,
// falls invisible). Camera stays ~22 m behind and 8 m above the barrel so it stays big AND the falls
// curtain reads behind it; crest + falls behind it. Before the barrel appears (tau < 17) the camera
// waits at the entry point (0,0,-45).
const S3a = (f: number) => {
  const tau = T(f), bp = barrelPose(tau);
  const lx = tau < CAT_SEND ? 0 : bp.x, lz = tau < CAT_SEND ? -45 : bp.z;
  return dolly([lx + 10, 8, lz - 22], [lx, 0.5, lz], pushK(f, 490, 0.0012), { fov: 48 });
};
const S3b = (f: number) => dolly([4, -25, 30], [0, -15, 4], pushK(f, 620, 0.0015), { fov: 48 }); // cut on the cat's drop (~630): FRONT view from the lower river — the drop is visible against the curtain (was upstream-low: the barrel hid behind the curtain, falls edge-on)
const S3b2 = (f: number) => dolly([3, -49, 20], [0, -50, 10], pushK(f, 672, 0.002), { fov: 46 }); // cut at the pop-up (672): close on the cat's barrel bobbing at the foot, foam + mist around it
const S3c = (f: number) => dolly([-4, 2.5, -32], [-11.5, 1, -45], pushK(f, 700, 0.0015), { fov: 46 }); // Goat Island rowboat, Annie climbs in (714)
// shot 4 (snap): TRACKING the drift (was a far aerial), then the low falls shot as she goes over
const S4a = (f: number) => {
  const bp = barrelPose(T(f));
  return dolly([bp.x + 10, 8, bp.z - 22], [bp.x, 0.5, bp.z], pushK(f, 855, 0.0012), { fov: 48 });
};
const S4b = (f: number) => dolly([2, -16, 22], [0, -3, 3], pushK(f, 1027, 0.0015), { fov: 44 }); // cut on "went over the edge" (1027): look raised so the falling barrel stays centred, not at the top edge
const S4c = (f: number) => dolly([4, -46, 26], [2, -50, 12], pushK(f, 1055, 0.002), { fov: 44 }); // the barrel pops back up (1055)
// shot 5 (deadpan): Annie seated on the shore, camera looking north along the promenade (falls not
// visible from upstream — see shot 2 note); barrel beside her on the ground, never on her head
const S5a = (f: number) => dolly([16.5, 2, -30], [18, 1, -16.5], pushK(f, 1168, 0.0018), { fov: 44, roll: -0.03 });
const S5b = (f: number) => dolly([17.5, 2.2, -28], [19, 1, -18], pushK(f, 1278, 0.0018), { fov: 42 }); // "Unluckily" (1278)
// shot 6 (explanation): the egg + barrel + anvil on GOAT ISLAND (was floating on the river at x 0..2)
const S6a = (f: number) => dolly([1, 3.5, -18], [-5.8, 0.8, -29], pushK(f, 1387, 0.002), { fov: 44 }); // egg insert — raised to y 3.5 to look OVER the island bushes/rocks that hid Annie's body
const S6b = (f: number) => dolly([1.5, 3.5, -17], [-4, 0.8, -28.5], pushK(f, 1518, 0.002, 0.005, 30), { fov: 44 }); // "the anvil kept it upright" (1518)
// shot 7 (consequence + callback): Annie selling postcards at her stall, golden, camera looking north
// along the promenade (falls not visible from upstream — see shot 2 note)
const S7a = (f: number) => dolly([17, 2.5, -38], [19, 1.2, -23], pushK(f, 1574, 0.0015), { fov: 46 });
const S7b = (f: number) => dolly([18, 2, -34], [19, 1.4, -23], pushK(f, 1700, 0.0018), { fov: 44 }); // "No one ought ever do that again" (1723)

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 150, dur: 32, s: S1b },
  ],
  2: [
    { f: 236, s: S2a },
    { f: 330, dur: 24, s: S2b },
  ],
  3: [
    { f: 490, s: S3a },
    { f: 630, cut: true, s: S3b },
    { f: 672, cut: true, s: S3b2 },
    { f: 700, cut: true, s: S3c },
  ],
  4: [
    { f: 855, s: S4a },
    { f: 1027, cut: true, s: S4b },
    { f: 1055, cut: true, s: S4c },
  ],
  5: [
    { f: 1168, s: S5a },
    { f: 1278, dur: 24, s: S5b },
  ],
  6: [
    { f: 1387, s: S6a },
    { f: 1518, dur: 24, s: S6b },
  ],
  7: [
    { f: 1574, s: S7a },
    { f: 1700, dur: 24, s: S7b },
  ],
};

// impact kicks: the cat's barrel over, Annie's barrel over, the pop-up.
const KICKS: [number, number][] = [
  [CAT_DROP, 0.7], [DROP, 1.2], [POP, 0.8],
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
