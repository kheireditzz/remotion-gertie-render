// V2 Tsunami 3D Stickmen short (30.0 s = 900 frames at 30 fps, 720x1280) — Indonesian voice & subtitles.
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
  { id: 1, a: 0, b: 165, light: "day", crowd: "recede" },
  { id: 2, a: 165, b: 345, light: "day", crowd: "cutaway" },
  { id: 3, a: 345, b: 540, light: "day", crowd: "run" },
  { id: 4, a: 540, b: 720, light: "day", crowd: "flood" },
  { id: 5, a: 720, b: 900, light: "golden", crowd: "callback" },
];

export const FLASHES: number[] = [198];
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
      return {
        pos: lerp3([9.5, 3.6, -13], [7.5, 3.2, -11], g),
        look: lerp3([-2.5, 1.4, -7], [-3.5, 1.2, -16], g),
        fov: 46 - 3 * g,
        roll: 0,
      };
    case 2:
      return {
        pos: [22 - 2.5 * g + st.shakeX, 5.5 + 1.5 * g + st.shakeY, -46],
        look: [0, 2.2 + st.faultLift * 0.4, -52],
        fov: 46,
        roll: 0.015 * Math.sin(u * Math.PI),
      };
    case 3:
      return {
        pos: lerp3([11, 10.5, 10], [12, 13.5, 24], g),
        look: lerp3([-1, 4.0, -10], [0, 7.5, 20], g),
        fov: 50,
        roll: -0.02 * g,
      };
    case 4:
      return {
        pos: lerp3([-13, 15.5, 32], [-10, 14.0, 38], g),
        look: lerp3([0, 4.0, 8], [1.5, 8.5, 26], g),
        fov: 48,
        roll: 0.015 * (1 - g),
      };
    case 5:
    default:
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
  // Babak 1 (0.0 - 5.5s)
  { start: 0.2, end: 0.7, text: "LAUT" },
  { start: 0.7, end: 1.4, text: "TIBA-TIBA" },
  { start: 1.4, end: 2.0, text: "SURUT" },
  { start: 2.0, end: 2.6, text: "TANPA" },
  { start: 2.6, end: 3.4, text: "PERINGATAN." },
  { start: 3.6, end: 4.2, text: "KAPAL" },
  { start: 4.2, end: 4.8, text: "KANDAS" },
  { start: 4.8, end: 5.4, text: "DI PASIR." },

  // Babak 2 (5.5 - 11.5s)
  { start: 5.6, end: 6.3, text: "DI BAWAH" },
  { start: 6.3, end: 7.0, text: "LAUT," },
  { start: 7.0, end: 7.8, text: "PATAHAN" },
  { start: 7.8, end: 8.6, text: "TERANGKAT" },
  { start: 8.6, end: 9.5, text: "MENDADAK," },
  { start: 9.5, end: 10.3, text: "MENDORONG" },
  { start: 10.3, end: 10.9, text: "AIR" },
  { start: 10.9, end: 11.4, text: "KE ATAS." },

  // Babak 3 (11.5 - 18.0s)
  { start: 11.6, end: 12.3, text: "DINDING" },
  { start: 12.3, end: 12.9, text: "AIR" },
  { start: 12.9, end: 13.7, text: "RAKSASA" },
  { start: 13.7, end: 14.6, text: "MENERJANG" },
  { start: 14.6, end: 15.4, text: "KOTA." },
  { start: 15.6, end: 16.3, text: "WARGA" },
  { start: 16.3, end: 17.0, text: "LARI" },
  { start: 17.0, end: 17.9, text: "KE BUKIT!" },

  // Babak 4 (18.0 - 24.0s)
  { start: 18.2, end: 19.1, text: "GELOMBANG" },
  { start: 19.1, end: 19.9, text: "BESAR" },
  { start: 19.9, end: 20.8, text: "MENELAN" },
  { start: 20.8, end: 21.8, text: "PELABUHAN" },
  { start: 21.8, end: 22.5, text: "DALAM" },
  { start: 22.5, end: 23.2, text: "HITUNGAN" },
  { start: 23.2, end: 23.9, text: "DETIK." },

  // Babak 5 (24.0 - 30.0s)
  { start: 24.2, end: 24.9, text: "BUKIT" },
  { start: 24.9, end: 25.6, text: "TINGGI" },
  { start: 25.6, end: 26.5, text: "MENYELAMATKAN" },
  { start: 26.5, end: 27.3, text: "MEREKA." },
  { start: 27.5, end: 28.3, text: "SUBSCRIBE," },
  { start: 28.3, end: 29.0, text: "LIKE," },
  { start: 29.0, end: 29.9, text: "SHARE!" },
];
