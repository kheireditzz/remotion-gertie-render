// Timeline of the Tsunami 3D Stickmen short — "The Ocean Disappeared. Minutes Later, a 30-Meter Wall of Water Hit."
// Vertical 9:16, 720x1280, 30 fps, 1350 frames (45.0 s).
export const FPS = 30;
export const TOTAL = 1350;
export const D0 = 0;
export const ENDCARD_START = 1200; // last 5 s: Subscribe + Like + Share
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

// Story timestamps (seconds)
export const T_RECEDE = 1.5;
export const T_FAULT_SNAP = 9.5;
export const T_WAVE_START = 17.0;
export const T_IMPACT = 28.0;
export const T_GOLDEN = 36.0;

export type LightName = "day" | "golden";
export type CrowdMode = "recede" | "cutaway" | "run" | "flood" | "callback";
export type ShotDef = {
  id: number;
  a: number;
  b: number;
  light: LightName;
  crowd: CrowdMode;
};

export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 240, light: "day", crowd: "recede" },
  { id: 2, a: 240, b: 510, light: "day", crowd: "cutaway" },
  { id: 3, a: 510, b: 840, light: "day", crowd: "run" },
  { id: 4, a: 840, b: 1080, light: "day", crowd: "flood" },
  { id: 5, a: 1080, b: 1350, light: "golden", crowd: "callback" },
];

export const FLASHES: number[] = [285]; // tectonic snap flash in shot 2
export const flashAt = (f: number): number => {
  for (const ff of FLASHES) {
    const d = f - ff;
    if (d >= 0 && d < 7) return (1 - d / 7) * 0.75;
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
  const rec = smooth((t - T_RECEDE) / 5.5);
  const faultLift = t < T_FAULT_SNAP ? 0 : 4.2 * easeOut((t - T_FAULT_SNAP) / 2.2);
  const waveU = clamp01((t - T_WAVE_START) / 11.0);
  const waveZ = -82 + 84 * (waveU ** 1.15);
  const waveH = t < T_WAVE_START ? 0 : 14.5 * smooth((t - T_WAVE_START) / 3.5) * (1 - smooth((t - 29.0) / 3.0));
  const waveLive = t >= T_WAVE_START && t < 31.5;
  const floodIn = smooth((t - 27.5) / 3.0);
  const floodOut = smooth((t - 35.5) / 2.5);
  const floodY = floodIn * (1 - floodOut) * 3.8;
  const seaLevel = t < 17 ? -1.8 * rec : -1.8 * (1 - smooth((t - 17) / 4)) + floodY * 0.6;
  const shoreZ = t < 17 ? -16 - 24 * rec : -40 + 42 * smooth((t - 24) / 5);
  const quakeAmp = t >= 8.2 && t <= 16.5 ? Math.sin(clamp01((t - 8.2) / 8.3) * Math.PI) : 0;
  const shakeX = quakeAmp * 0.22 * Math.sin(t * 37);
  const shakeY = quakeAmp * 0.14 * Math.sin(t * 53 + 1.1);
  const runU = clamp01((t - T_WAVE_START) / 10.5);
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
      return {
        pos: lerp3([-2, 3.2, 10], [1.5, 2.6, 2], g),
        look: lerp3([0, 1.4, -22], [0, 0.8, -32], g),
        fov: 48 - 4 * g,
        roll: 0,
      };
    case 2:
      return {
        pos: [lerp3([12, 8, -36], [10, 10, -40], g)[0] + st.shakeX, 8 + 2 * g + st.shakeY, -38],
        look: [0, 1.5 + st.faultLift * 0.35, -52],
        fov: 46,
        roll: 0.02 * Math.sin(u * Math.PI),
      };
    case 3:
      return {
        pos: lerp3([3.5, 4.0, 26], [5.0, 11.5, 42], g),
        look: lerp3([0, 3.5, -18], [0, 4.5, 16], g),
        fov: 50,
        roll: -0.025 * g,
      };
    case 4:
      return {
        pos: lerp3([-14, 15, 34], [-10, 13, 44], g),
        look: lerp3([0, 3.0, 6], [4, 7.5, 26], g),
        fov: 48,
        roll: 0.02 * (1 - g),
      };
    case 5:
    default:
      return {
        pos: lerp3([-2, 12.2, 46], [0, 11.4, 41], g),
        look: lerp3([0, 11.2, 26], [0, 11.4, 28], g),
        fov: 44,
        roll: 0,
      };
  }
};

export type WordCue = { start: number; end: number; text: string };
export const TSUNAMI_WORDS: WordCue[] = [
  { start: 0.2, end: 0.7, text: "THE" },
  { start: 0.7, end: 1.3, text: "OCEAN" },
  { start: 1.3, end: 2.2, text: "VANISHED" },
  { start: 2.4, end: 3.1, text: "WITHOUT" },
  { start: 3.1, end: 3.9, text: "WARNING." },
  { start: 4.3, end: 4.9, text: "BOATS" },
  { start: 4.9, end: 5.5, text: "DROPPED" },
  { start: 5.5, end: 6.2, text: "ONTO" },
  { start: 6.2, end: 7.0, text: "DRY" },
  { start: 7.0, end: 7.8, text: "SAND." },

  { start: 8.2, end: 8.8, text: "DEEP" },
  { start: 8.8, end: 9.5, text: "UNDERSEA," },
  { start: 9.5, end: 10.2, text: "THE" },
  { start: 10.2, end: 11.0, text: "FAULT" },
  { start: 11.0, end: 12.0, text: "SNAPPED" },
  { start: 12.0, end: 12.8, text: "UPWARD," },
  { start: 13.0, end: 13.8, text: "SHOVING" },
  { start: 13.8, end: 14.6, text: "BILLIONS" },
  { start: 14.6, end: 15.4, text: "OF" },
  { start: 15.4, end: 16.5, text: "TONS" },

  { start: 17.1, end: 17.7, text: "A" },
  { start: 17.7, end: 18.6, text: "THIRTY" },
  { start: 18.6, end: 19.3, text: "METER" },
  { start: 19.3, end: 20.1, text: "WALL" },
  { start: 20.1, end: 20.7, text: "OF" },
  { start: 20.7, end: 21.6, text: "WATER" },
  { start: 21.8, end: 22.7, text: "RACED" },
  { start: 22.7, end: 23.6, text: "TOWARD" },
  { start: 23.6, end: 24.4, text: "THE" },
  { start: 24.4, end: 25.3, text: "TOWN." },
  { start: 25.5, end: 26.3, text: "EVERYONE" },
  { start: 26.3, end: 27.1, text: "RAN" },
  { start: 27.1, end: 27.9, text: "UPHILL!" },

  { start: 28.2, end: 29.0, text: "THE" },
  { start: 29.0, end: 29.9, text: "SURGE" },
  { start: 29.9, end: 30.8, text: "SWALLOWED" },
  { start: 30.8, end: 31.7, text: "THE" },
  { start: 31.7, end: 32.7, text: "HARBOR" },
  { start: 33.0, end: 33.8, text: "IN" },
  { start: 33.8, end: 35.2, text: "SECONDS." },

  { start: 36.2, end: 37.0, text: "HIGH" },
  { start: 37.0, end: 37.9, text: "GROUND" },
  { start: 37.9, end: 38.8, text: "SAVED" },
  { start: 38.8, end: 39.7, text: "THEM" },
  { start: 39.7, end: 40.6, text: "ALL." },
  { start: 40.8, end: 41.8, text: "SUBSCRIBE," },
  { start: 41.8, end: 42.8, text: "LIKE," },
  { start: 42.8, end: 44.5, text: "SHARE!" },
];
