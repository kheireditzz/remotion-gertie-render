// Timeline of the Niagara short — "The Teacher Who Rode Niagara Falls in a Barrel" (Annie Edson Taylor, 1901).
// Vertical 9:16, 1080x1920, 30 fps, 2475 frames (82.49 s voice). Shots timed to the voice words
// (~/cartoon-shorts-10/niagara-barrel/voice/words.json); camera grammar from the bridge short: continuous
// slow push-ins, symmetric ease-in-out glides ~23 f, big reframes are cuts, impacts are 7-frame kicks that
// flip sign every frame, no hand-held float. Every visual reaction lands 0-3 f before its word.
// Geography: the upper river runs along -Z toward the crest at z = 0 (water y = 0); Horseshoe Falls drops
// 51 m to the lower river (water y = -51, z > 0); the viewing shore / promenade is the east bank x = 12..34.
export const FPS = 30;
export const TOTAL = 2475;
export const D0 = 0; // shore level (m)
export const FALLS_Y = -51; // lower river level (m)
export const CREST_Z = 0;
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- story physics (tau = story time in seconds) ----------------
export const DROP = 47.38; // "the barrel went over the edge" (words.json: "barrel" 47.38)
export const POP = 49.2; // "the barrel popped back up" (49.20)
export const CAT_DROP = 28.14; // the cat's barrel goes over ("over" 27.90 / "falls." 28.24)
export const CAT_SEND = 26.0; // "Two days before her trip, she sent the barrel over the falls"
export const DRIFT = 41.1; // "set her adrift" ends 41.10
export const LUCKILY = 55.54;
export const UNLUCKILY = 59.84;
export const STEAL = 62.32; // "Her manager stole her barrel" ("stole" 62.32)
export const ANVIL_WORD = 71.24; // "the anvil kept it upright"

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
  if (tau >= CAT_DROP + 1.4 && tau < 31.5) { // the cat's barrel bobs up in the lower river
    return { x: 0, y: -50.4 + 0.25 * Math.sin(tau * 2.5), z: 10 + (tau - (CAT_DROP + 1.4)) * 2, roll: 0.2, visible: true };
  }
  if (tau >= 35 && tau < DRIFT) { // Annie's barrel in the rowboat, waiting at Goat Island
    return { x: -4, y: 0.35 + 0.05 * Math.sin(tau * 2), z: -45, roll: 0, visible: true };
  }
  if (tau >= DRIFT && tau < DROP) { // adrift: the river carries her toward Horseshoe Falls
    const u = easeOut((tau - DRIFT) / (DROP - DRIFT));
    return { x: 0, y: 0.15, z: -45 + 45 * u, roll: 0.15 * Math.sin(tau * 2.2), visible: true };
  }
  if (tau >= DROP && tau < DROP + 1.5) { // over the edge: 51 m down
    const u = (tau - DROP) / 1.5;
    return { x: 0, y: -51 * u * u, z: 2 + 7 * u, roll: u * 1.6, visible: true };
  }
  if (tau >= DROP + 1.5 && tau < 55) { // popped back up, drifting downstream
    return { x: 0, y: -50.4 + 0.3 * Math.sin(tau * 2.2), z: 11 + (tau - (DROP + 1.5)) * 2.2, roll: 0.25, visible: true };
  }
  if (tau >= 55 && tau < STEAL) { // back on the shore beside Annie for the deadpan
    return { x: 18, y: 0.4, z: -16, roll: 0, visible: true };
  }
  if (tau >= STEAL && tau < 63.1) { // the manager drags it away
    const u = (tau - STEAL) / 0.8;
    return { x: 18 + 10 * u, y: 0.4, z: -16 - 12 * u, roll: u * 0.5, visible: true };
  }
  if (tau >= 63.58 && tau < 72.04) { // the explanation: barrel close-up, centre stage
    return { x: 0, y: 0.4, z: -24, roll: 0, visible: true };
  }
  if (tau >= 19 && tau < 23.8) return { x: 16, y: 0.4, z: -30, roll: 0, visible: true }; // being built
  return { x: 16, y: 0.4, z: -30, roll: 0, visible: tau < 19 || (tau >= 31.5 && tau < 35) };
};

export type NiagaraState = { tau: number; barrel: BarrelPose; mist: number };
export const niagaraState = (tau: number): NiagaraState => ({
  tau, barrel: barrelPose(tau),
  mist: tau >= DROP && tau < DROP + 8 ? 1 : tau >= CAT_DROP && tau < CAT_DROP + 4 ? 0.7 : 0.45,
});

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type Crowd = "falls" | "shore" | "river" | "pool" | "none";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
// chapter boundaries from words.json (first word of each chapter, frames at 30 fps)
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 224, light: "day", crowd: "falls", tau: (t) => 46.5 + t * 0.45 }, // hook: flash-forward, the barrel already falling
  { id: 2, a: 224, b: 570, light: "day", crowd: "shore", tau: (t) => t },
  { id: 3, a: 570, b: 714, light: "day", crowd: "shore", tau: (t) => t },
  { id: 4, a: 714, b: 944, light: "day", crowd: "river", tau: (t) => t },
  { id: 5, a: 944, b: 1233, light: "day", crowd: "shore", tau: (t) => t },
  { id: 6, a: 1233, b: 1493, light: "day", crowd: "falls", tau: (t) => t },
  { id: 7, a: 1493, b: 1665, light: "day", crowd: "pool", tau: (t) => t },
  { id: 8, a: 1665, b: 1892, light: "day", crowd: "shore", tau: (t) => t },
  { id: 9, a: 1892, b: 2161, light: "day", crowd: "shore", tau: (t) => t },
  { id: 10, a: 2161, b: 2368, light: "day", crowd: "shore", tau: (t) => t },
  { id: 11, a: 2368, b: TOTAL, light: "golden", crowd: "shore", tau: (t) => t },
];
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 2: 8, 4: 8, 6: 8, 7: 8, 8: 8, 9: 8, 11: 8 };
export const FLASH_AT = 224;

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
const zoom = (pos: V3, look: V3, fov: number, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos, look, fov: (360 / Math.PI) * Math.atan(Math.tan((fov * Math.PI) / 360) * k), ...rest });

// ---- framings (vertical 9:16: subjects centred, cameras close, wides centred over the river) ----
// shot 1 (hook): low over the lower river, far enough back that the curtain texture reads at scale and
// the falling barrel stays in the upper third (the close camera put the barrel above the frame and the
// curtain streaks filled the picture like wallpaper); foam and mist along the bottom edge
const S1a = (f: number) => dolly([6, -40, 55], [0, -15, 4], pushK(f, 0, 0.002), { fov: 44 });
const S1b = (f: number) => dolly([4, -44, 34], [2, -50, 12], pushK(f, 150, 0.002, 0.006, 35), { fov: 46, roll: -0.03 }); // centred on the pop-up (tau 49.2, f ~180)
// shot 2 (setting): Annie on the east promenade, the falls behind her
const S2a = (f: number) => dolly([22, 2.5, -10], [18, 1.4, -22], pushK(f, 224, 0.0015), { fov: 46 });
const S2b = (f: number) => dolly([20, 2, -14], [18, 1.5, -22], pushK(f, 330, 0.0018, 0.005, 30), { fov: 42 }); // "terrified of the poorhouse" (333)
// shot 3 (the barrel): Annie + friends building the oak barrel, then a CU of the iron hoops
const S3a = (f: number) => dolly([20, 2.2, -20], [15.5, 1, -29], pushK(f, 570, 0.0015), { fov: 44 });
const S3b = (f: number) => dolly([18, 1.2, -24], [16, 0.8, -30], pushK(f, 620, 0.002, 0.005, 30), { fov: 38 }); // "iron hoops" (632)
// shot 4 (the cat test): aerial of the upper river, then low as the barrel goes over
const S4a = (f: number) => zoom([14, 18, -60], [0, 0, -20], 50, pushK(f, 714, 0.0012));
const S4b = (f: number) => dolly([8, 3, -38], [0, 0.5, -8], pushK(f, 850, 0.0015), { fov: 46 }); // cut on the cat's drop (846)
// shot 5 (birthday): the rowboat at Goat Island, Annie climbs in, friends pump air in
const S5a = (f: number) => dolly([2, 2.5, -32], [-4, 1, -45], pushK(f, 944, 0.0015), { fov: 46 });
const S5b = (f: number) => dolly([0, 1.5, -38], [-4, 0.8, -45], pushK(f, 1150, 0.002, 0.005, 30), { fov: 40 }); // "bicycle pump" (1168)
// shot 6 (drift + drop): aerial of the drift, then the low falls shot as she goes over
const S6a = (f: number) => dolly([20, 22, -70], [0, 0, -10], pushK(f, 1233, 0.0012), { fov: 50 });
const S6b = (f: number) => dolly([6, -38, 52], [0, -10, 3], pushK(f, 1420, 0.0015), { fov: 44 }); // cut on "went over the edge" (1421)
const S6c = (f: number) => dolly([5, -46, 30], [2, -50, 12], pushK(f, 1480, 0.002), { fov: 44 }); // the barrel pops back up (1476)
// shot 7 (rescue): the rescue boat in the lower river, Annie alive
const S7a = (f: number) => dolly([12, -46, 34], [6, -50, 18], pushK(f, 1493, 0.0015), { fov: 46 });
const S7b = (f: number) => dolly([9, -48, 26], [6, -50, 18], pushK(f, 1550, 0.002, 0.005, 30), { fov: 40 }); // "Annie was alive" (1544)
// shot 8 (deadpan): Annie seated on the shore, the manager drags the barrel away
const S8a = (f: number) => dolly([21, 2, -6], [18, 1, -16], pushK(f, 1665, 0.0018), { fov: 44, roll: -0.03 });
const S8b = (f: number) => dolly([24, 2.2, -10], [20, 1, -20], pushK(f, 1800, 0.0018), { fov: 42 }); // "Unluckily" (1795)
// shot 9 (explanation): the egg in a padded box, then the barrel + anvil CU
const S9a = (f: number) => dolly([3, 1.6, -18], [0, 0.8, -24], pushK(f, 1892, 0.002), { fov: 38 }); // egg insert
const S9b = (f: number) => dolly([4, 1.5, -18], [1, 0.5, -24], pushK(f, 2100, 0.002, 0.005, 30), { fov: 40 }); // "the anvil kept it upright" (2137)
// shot 10 (consequence): Annie selling postcards at her stall on the promenade
const S10a = (f: number) => dolly([24, 2.5, -12], [19, 1.2, -24], pushK(f, 2161, 0.0015), { fov: 46 });
const S10b = (f: number) => dolly([22, 1.8, -16], [19, 1.2, -24], pushK(f, 2300, 0.002), { fov: 40 }); // "illegal since 1951" (2329)
// shot 11 (callback): golden falls wide, then Annie waving on the promenade
const S11a = (f: number) => dolly([16, 6, -40], [0, -10, 0], pushK(f, 2368, 0.0012), { fov: 50 });
const S11b = (f: number) => dolly([20, 2, -12], [18, 1.4, -22], pushK(f, 2415, 0.0018), { fov: 44 }); // "No one ought ever do that again" (2419)

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 150, dur: 32, s: S1b },
  ],
  2: [
    { f: 224, s: S2a },
    { f: 330, dur: 24, s: S2b },
  ],
  3: [
    { f: 570, s: S3a },
    { f: 620, dur: 24, s: S3b },
  ],
  4: [
    { f: 714, s: S4a },
    { f: 850, cut: true, s: S4b },
  ],
  5: [
    { f: 944, s: S5a },
    { f: 1150, dur: 24, s: S5b },
  ],
  6: [
    { f: 1233, s: S6a },
    { f: 1420, cut: true, s: S6b },
    { f: 1480, cut: true, s: S6c },
  ],
  7: [
    { f: 1493, s: S7a },
    { f: 1550, dur: 24, s: S7b },
  ],
  8: [
    { f: 1665, s: S8a },
    { f: 1800, dur: 24, s: S8b },
  ],
  9: [
    { f: 1892, s: S9a },
    { f: 2100, dur: 24, s: S9b },
  ],
  10: [
    { f: 2161, s: S10a },
    { f: 2300, dur: 24, s: S10b },
  ],
  11: [
    { f: 2368, s: S11a },
    { f: 2415, dur: 24, s: S11b },
  ],
};

// impact kicks: the cat's barrel over, Annie's barrel over, the pop-up, the lid sawn off.
const KICKS: [number, number][] = [
  [CAT_DROP, 0.7], [DROP, 1.2], [POP, 0.8], [50.44, 0.4],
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

// ---------------- lens: depth of field ----------------
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [
  { f: 0, cInf: 12, focus: () => [0, -25, 2] }, // hook: the falls curtain sharp
  { f: 224, cInf: 10, focus: () => [18, 1.4, -22] }, // Annie MS
  { f: 570, cInf: 12, focus: () => [16, 0.8, -30] }, // barrel build
  { f: 714, cInf: 0 }, // cat aerial (establishing)
  { f: 850, cInf: 10, focus: () => [0, 0.5, -8] }, // cat's barrel over the edge
  { f: 944, cInf: 12, focus: () => [-4, 1, -45] }, // the rowboat
  { f: 1233, cInf: 0 }, // drift aerial
  { f: 1420, cInf: 12, focus: () => [0, -25, 2] }, // the drop
  { f: 1480, cInf: 12, focus: () => [2, -50, 12] }, // pop-up CU
  { f: 1493, cInf: 10, focus: () => [6, -50, 18] }, // rescue MS
  { f: 1665, cInf: 14, focus: () => [18, 1, -16] }, // deadpan: Annie's face sharp
  { f: 1892, cInf: 14, focus: () => [0, 0.8, -24] }, // egg insert CU
  { f: 2100, cInf: 12, focus: () => [1, 0.5, -24] }, // barrel + anvil CU
  { f: 2161, cInf: 10, focus: () => [19, 1.2, -24] }, // postcard stall MS
  { f: 2368, cInf: 5 }, // golden callback: mild, focus = look
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
export const focusAt = (id: number, f: number): V3 => {
  const d = dofAt(f);
  return d.focus ? d.focus(f) : camAt(id, f).look;
};

export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [];
