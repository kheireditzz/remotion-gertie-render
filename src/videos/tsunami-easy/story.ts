// V2 Tsunami 3D Stickmen short (30.0 s = 900 frames at 30 fps, 720x1280).
// Tightly paced 5-shot arc synced to per-shot voiceover & word-by-word subtitles.
export const FPS = 30;
export const TOTAL = 900;
export const D0 = 0;
export const ENDCARD_START = 750; // last 5 s: Subscribe + Like + Share
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => {
  const u = clamp01(x);
  return u * u * (3 - 2 * u);
};
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
export const glide = (u: number) => {
  const x = clamp01(u);
  return x * x * x * (x * (6 * x - 15) + 10);
};

export const T_RECEDE = 0.8;
export const T_FAULT_SNAP = 6.6;
export const T_WAVE_START = 11.5;
export const T_IMPACT = 18.0;
export const T_GOLDEN = 24.0;

export type LightName = "day" | "golden";
export type CrowdMode = "recede" | "cutaway" | "run" | "flood" | "callback";
export type ShotDef = { id: number; a: number; b: number; light: LightName; crowd: CrowdMode };

export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 165, light: "day", crowd: "recede" },      // 0.0 - 5.5s
  { id: 2, a: 165, b: 345, light: "day", crowd: "cutaway" },   // 5.5 - 11.5s
  { id: 3, a: 345, b: 540, light: "day", crowd: "run" },       // 11.5 - 18.0s
  { id: 4, a: 540, b: 720, light: "day", crowd: "flood" },     // 18.0 - 24.0s
  { id: 5, a: 720, b: 900, light: "golden", crowd: "callback" }, // 24.0 - 30.0s
];

export const FLASHES: number[] = [198]; // tectonic snap flash at 6.6s
export const flashAt = (f: number): number => {
  for (const ff of FLASHES) {
    const d = f - ff;
    if (d >= 0 && d < 6) return (1 - d / 6) * 0.7;
  }
  return 0;
};

export type TsunamiState = {
  t: number;
  seaLevel: number;
  shoreZ: number;
  faultLift: number;
  waveZ: number;
  waveH: number;
  waveLive: boolean;
  floodY: number;
  shakeX: number;
  shakeY: number;
  runU: number;
};

export const tsunamiState = (f: number): TsunamiState => {
  const t = f / FPS;
  const rec = smooth((t - T_RECEDE) / 4.0);
  const faultLift = t < T_FAULT_SNAP ? 0 : 4.5 * easeOut((t - T_FAULT_SNAP) / 1.8);
  const waveU = clamp01((t - T_WAVE_START) / 6.5);
  const waveZ = -75 + 77 * (waveU ** 1.12);
  const waveH = t < T_WAVE_START ? 0 : 13.5 * smooth((t - T_WAVE_START) / 2.2) * (1 - smooth((t - 18.5) / 2.0));
  const waveLive = t >= T_WAVE_START && t < 20.5;
  const floodIn = smooth((t - 17.5) / 2.2);
  const floodOut = smooth((t - 23.5) / 2.0);
  const floodY = floodIn * (1 - floodOut) * 3.6;
  const seaLevel = t < 11.5 ? -1.8 * rec : -1.8 * (1 - smooth((t - 11.5) / 2.5)) + floodY * 0.55;
  const shoreZ = t < 11.5 ? -14 - 24 * rec : -38 + 40 * smooth((t - 15.5) / 3.5);
  const quakeAmp = t >= 5.6 && t <= 11.0 ? Math.sin(clamp01((t - 5.6) / 5.4) * Math.PI) : 0;
  const shakeX = quakeAmp * 0.16 * Math.sin(t * 36);
  const shakeY = quakeAmp * 0.10 * Math.sin(t * 52 + 1.1);
  const runU = clamp01((t - T_WAVE_START) / 6.2);
  return { t, seaLevel, shoreZ, faultLift, waveZ, waveH, waveLive, floodY, shakeX, shakeY, runU };
};

export const layersAt = (f: number): { id: number; alpha: number }[] => {
  const s = SHOTS.find((x) => f >= x.a && f < x.b) ?? SHOTS[SHOTS.length - 1];
  return [{ id: s.id, alpha: 1 }];
};

export type Cam = { pos: V3; look: V3; fov: number; roll: number };
const lerp3 = (a: V3, b: V3, k: number): V3 => [
  a[0] + (b[0] - a[0]) * k,
  a[1] + (b[1] - a[1]) * k,
  a[2] + (b[2] - a[2]) * k,
];

export const camAt = (id: number, f: number): Cam => {
  const s = SHOTS[id - 1];
  const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
  const g = glide(u);
  const st = tsunamiState(f);
  switch (id) {
    case 1:
      // 3/4 diagonal shoreline: stickmen big in front, tilted stranded boats + houses + trees behind
      return {
        pos: lerp3([9.5, 3.6, -13], [7.5, 3.2, -11], g),
        look: lerp3([-2.5, 1.4, -7], [-3.5, 1.2, -16], g),
        fov: 46 - 3 * g,
        roll: 0,
      };
    case 2:
      // Clean side cutaway of tectonic seafloor diorama at z=-52 (never buried)
      return {
        pos: [22 - 2.5 * g + st.shakeX, 5.5 + 1.5 * g + st.shakeY, -46],
        look: [0, 2.2 + st.faultLift * 0.4, -52],
        fov: 46,
        roll: 0.015 * Math.sin(u * Math.PI),
      };
    case 3:
      // High-side tracking camera always above terrain/hill (y >= 9.5 -> cam y 11..14)
      return {
        pos: lerp3([11, 10.5, 10], [12, 13.5, 24], g),
        look: lerp3([-1, 4.0, -10], [0, 7.5, 20], g),
        fov: 50,
        roll: -0.02 * g,
      };
    case 4:
      // High angle overlooking flooded town & safe hill with warning siren tower
      return {
        pos: lerp3([-13, 15.5, 32], [-10, 14.0, 38], g),
        look: lerp3([0, 4.0, 8], [1.5, 8.5, 26], g),
        fov: 48,
        roll: 0.015 * (1 - g),
      };
    case 5:
    default:
      // Centered golden-hour survivors on hill (y=8), ample margin so nobody clips edges
      return {
        pos: lerp3([0.5, 10.8, 39], [0.5, 10.4, 36.5], g),
        look: lerp3([0.5, 9.6, 26], [0.5, 9.8, 27], g),
        fov: 46,
        roll: 0,
      };
  }
};

export type WordCue = { start: number; end: number; text: string };
export const TSUNAMI_WORDS: WordCue[] = [
  // Shot 1 (0.0 - 5.5s)
  { start: 0.2, end: 0.65, text: "THE" },
  { start: 0.65, end: 1.2, text: "OCEAN" },
  { start: 1.2, end: 1.9, text: "VANISHED" },
  { start: 1.9, end: 2.5, text: "WITHOUT" },
  { start: 2.5, end: 3.3, text: "WARNING." },
  { start: 3.5, end: 4.1, text: "BOATS" },
  { start: 4.1, end: 4.7, text: "HIT" },
  { start: 4.7, end: 5.4, text: "SAND." },

  // Shot 2 (5.5 - 11.5s)
  { start: 5.6, end: 6.2, text: "DEEP" },
  { start: 6.2, end: 6.9, text: "BELOW," },
  { start: 6.9, end: 7.4, text: "THE" },
  { start: 7.4, end: 8.1, text: "FAULT" },
  { start: 8.1, end: 8.9, text: "SNAPPED" },
  { start: 8.9, end: 9.8, text: "UPWARD," },
  { start: 9.8, end: 10.5, text: "LIFTING" },
  { start: 10.5, end: 11.4, text: "THE SEA." },

  // Shot 3 (11.5 - 18.0s)
  { start: 11.6, end: 12.1, text: "A" },
  { start: 12.1, end: 12.8, text: "GIANT" },
  { start: 12.8, end: 13.5, text: "WALL" },
  { start: 13.5, end: 14.0, text: "OF" },
  { start: 14.0, end: 14.8, text: "WATER" },
  { start: 14.9, end: 15.6, text: "RACED" },
  { start: 15.6, end: 16.4, text: "INWARD." },
  { start: 16.5, end: 17.2, text: "RUN" },
  { start: 17.2, end: 17.9, text: "UPHILL!" },

  // Shot 4 (18.0 - 24.0s)
  { start: 18.2, end: 18.8, text: "THE" },
  { start: 18.8, end: 19.6, text: "SURGE" },
  { start: 19.6, end: 20.6, text: "SWALLOWED" },
  { start: 20.6, end: 21.2, text: "THE" },
  { start: 21.2, end: 22.1, text: "HARBOR" },
  { start: 22.1, end: 22.7, text: "IN" },
  { start: 22.7, end: 23.8, text: "SECONDS." },

  // Shot 5 (24.0 - 30.0s)
  { start: 24.2, end: 24.9, text: "HIGH" },
  { start: 24.9, end: 25.7, text: "GROUND" },
  { start: 25.7, end: 26.5, text: "SAVED" },
  { start: 26.5, end: 27.3, text: "THEM." },
  { start: 27.5, end: 28.3, text: "SUBSCRIBE," },
  { start: 28.3, end: 29.0, text: "LIKE," },
  { start: 29.0, end: 29.9, text: "SHARE!" },
];
