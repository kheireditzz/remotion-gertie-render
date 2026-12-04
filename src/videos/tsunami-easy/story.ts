// 90s (1m 30s) Tsunami 3D Stickmen short — 2700 frames at 30 fps, 720x1280, Indonesian voice & subtitles.
export const FPS = 30;
export const TOTAL = 2700;
export const D0 = 0;
export const ENDCARD_START = 2550; // last 5 s: Subscribe + Like + Share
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

export const T_RECEDE = 21.5;
export const T_FAULT_SNAP = 36.5;
export const T_WAVE_START = 44.0;
export const T_IMPACT = 57.0;
export const T_GOLDEN = 79.0;

export type LightName = "day" | "golden";
export type CrowdMode = "hook" | "setting" | "recede" | "cutaway" | "run" | "flood" | "explain" | "callback";
export type ShotDef = { id: number; a: number; b: number; light: LightName; crowd: CrowdMode };

export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 300, light: "day", crowd: "hook" },           // 0 - 10s
  { id: 2, a: 300, b: 630, light: "day", crowd: "setting" },      // 10 - 21s
  { id: 3, a: 630, b: 960, light: "day", crowd: "recede" },       // 21 - 32s
  { id: 4, a: 960, b: 1320, light: "day", crowd: "cutaway" },     // 32 - 44s
  { id: 5, a: 1320, b: 1710, light: "day", crowd: "run" },        // 44 - 57s
  { id: 6, a: 1710, b: 2040, light: "day", crowd: "flood" },      // 57 - 68s
  { id: 7, a: 2040, b: 2370, light: "day", crowd: "explain" },    // 68 - 79s
  { id: 8, a: 2370, b: 2700, light: "golden", crowd: "callback" },// 79 - 90s
];

export const FLASHES: number[] = [1095]; // tectonic snap flash at 36.5s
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
  // Hook previews ominous swell (0-10s), Setting is calm (10-21s), Recede drops (21.5-32s)
  const rec = t < 21.0 ? 0 : smooth((t - T_RECEDE) / 7.5);
  const faultLift = t < T_FAULT_SNAP ? 0 : 4.8 * easeOut((t - T_FAULT_SNAP) / 2.2);
  const waveU = clamp01((t - T_WAVE_START) / 13.0);
  const waveZ = -80 + 82 * (waveU ** 1.12);
  const waveH = t < T_WAVE_START ? 0 : 14.0 * smooth((t - T_WAVE_START) / 3.5) * (1 - smooth((t - 58.0) / 3.0));
  const waveLive = (t >= 2.0 && t < 10.0) || (t >= T_WAVE_START && t < 61.0);
  const hookWaveZ = -58 + (t - 2.0) * 3.2;
  const floodIn = smooth((t - 56.5) / 3.0);
  const floodOut = smooth((t - 68.0) / 4.0);
  const floodY = floodIn * (1 - floodOut) * 3.8;
  const seaLevel = t < 44.0 ? -1.8 * rec : -1.8 * (1 - smooth((t - 44.0) / 4.0)) + floodY * 0.55;
  const shoreZ = t < 44.0 ? -14 - 24 * rec : -38 + 40 * smooth((t - 53.0) / 5.0);
  const quakeAmp = t >= 33.0 && t <= 43.0 ? Math.sin(clamp01((t - 33.0) / 10.0) * Math.PI) : 0;
  const shakeX = quakeAmp * 0.16 * Math.sin(t * 36);
  const shakeY = quakeAmp * 0.10 * Math.sin(t * 52 + 1.1);
  const runU = clamp01((t - T_WAVE_START) / 12.2);
  return {
    t,
    seaLevel,
    shoreZ,
    faultLift,
    waveZ: t < 10.0 ? hookWaveZ : waveZ,
    waveH: t < 10.0 ? 9.5 * smooth((t - 2.0) / 2.5) : waveH,
    waveLive,
    floodY,
    shakeX,
    shakeY,
    runU,
  };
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
    case 1: // Hook: ominous swell + shoreline tension
      return {
        pos: lerp3([-7, 5.2, 6], [-4, 4.2, 2], g),
        look: lerp3([0, 2.5, -26], [0, 3.0, -34], g),
        fov: 48 - 3 * g,
        roll: 0.015 * g,
      };
    case 2: // Setting: calm lively harbor & town
      return {
        pos: lerp3([11, 11.5, 20], [8, 4.5, 6], g),
        look: lerp3([0, 2.5, -6], [-3, 1.8, -14], g),
        fov: 48,
        roll: 0,
      };
    case 3: // Recede: 3/4 shoreline, boats tilted on dry sand
      return {
        pos: lerp3([9.5, 3.6, -13], [7.2, 3.1, -10.5], g),
        look: lerp3([-2.5, 1.4, -7], [-3.8, 1.2, -16], g),
        fov: 46 - 3 * g,
        roll: 0,
      };
    case 4: // Cutaway: diorama fault snapping upward
      return {
        pos: [22 - 3.0 * g + st.shakeX, 5.5 + 1.8 * g + st.shakeY, -46],
        look: [0, 2.2 + st.faultLift * 0.4, -52],
        fov: 46,
        roll: 0.015 * Math.sin(u * Math.PI),
      };
    case 5: // Run uphill: elevated side tracking camera
      return {
        pos: lerp3([11, 10.5, 10], [12, 13.8, 25], g),
        look: lerp3([-1, 4.0, -10], [0, 7.6, 20], g),
        fov: 50,
        roll: -0.02 * g,
      };
    case 6: // Flood impact over town & pier
      return {
        pos: lerp3([-13, 15.5, 32], [-10, 14.0, 38], g),
        look: lerp3([0, 4.0, 8], [1.5, 8.5, 26], g),
        fov: 48,
        roll: 0.015 * (1 - g),
      };
    case 7: // Explain warning tower & high ground lesson
      return {
        pos: lerp3([9.5, 11.2, 37], [6.8, 11.4, 34.5], g),
        look: lerp3([2.0, 10.2, 27], [4.5, 11.0, 28], g),
        fov: 45,
        roll: 0,
      };
    case 8:
    default: // Golden hour callback + End Card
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
  // Shot 1 (0 - 10s)
  { start: 0.3, end: 1.0, text: "BAYANGKAN" },
  { start: 1.0, end: 1.6, text: "LAUT" },
  { start: 1.6, end: 2.3, text: "TENANG" },
  { start: 2.3, end: 3.1, text: "TIBA-TIBA" },
  { start: 3.1, end: 4.0, text: "MENGHILANG" },
  { start: 4.0, end: 4.6, text: "DI DEPAN" },
  { start: 4.6, end: 5.3, text: "MATAMU." },
  { start: 5.5, end: 6.2, text: "DALAM" },
  { start: 6.2, end: 7.0, text: "HITUNGAN" },
  { start: 7.0, end: 7.7, text: "MENIT," },
  { start: 7.7, end: 8.5, text: "DINDING" },
  { start: 8.5, end: 9.2, text: "AIR" },
  { start: 9.2, end: 9.9, text: "MENGHANTAM!" },

  // Shot 2 (10 - 21s)
  { start: 10.2, end: 10.9, text: "PAGI" },
  { start: 10.9, end: 11.6, text: "ITU," },
  { start: 11.6, end: 12.4, text: "WARGA" },
  { start: 12.4, end: 13.2, text: "PESISIR" },
  { start: 13.2, end: 14.3, text: "BERAKTIVITAS" },
  { start: 14.3, end: 15.1, text: "SEPERTI" },
  { start: 15.1, end: 16.0, text: "BIASA." },
  { start: 16.2, end: 17.0, text: "PERAHU" },
  { start: 17.0, end: 17.9, text: "NELAYAN" },
  { start: 17.9, end: 18.8, text: "BERLABUH" },
  { start: 18.8, end: 19.7, text: "TENANG" },
  { start: 19.7, end: 20.8, text: "DI PELABUHAN." },

  // Shot 3 (21 - 32s)
  { start: 21.2, end: 22.1, text: "TIBA-TIBA," },
  { start: 22.1, end: 22.8, text: "AIR" },
  { start: 22.8, end: 23.6, text: "LAUT" },
  { start: 23.6, end: 24.5, text: "SURUT" },
  { start: 24.5, end: 25.4, text: "RATUSAN" },
  { start: 25.4, end: 26.2, text: "METER" },
  { start: 26.2, end: 27.1, text: "TANPA" },
  { start: 27.1, end: 28.1, text: "PERINGATAN." },
  { start: 28.3, end: 29.2, text: "KAPAL" },
  { start: 29.2, end: 30.1, text: "LANGSUNG" },
  { start: 30.1, end: 31.0, text: "KANDAS" },
  { start: 31.0, end: 31.9, text: "DI PASIR!" },

  // Shot 4 (32 - 44s)
  { start: 32.2, end: 32.9, text: "JAUH" },
  { start: 32.9, end: 33.7, text: "DI DASAR" },
  { start: 33.7, end: 34.7, text: "SAMUDRA," },
  { start: 34.7, end: 35.6, text: "LEMPENG" },
  { start: 35.6, end: 36.4, text: "BUMI" },
  { start: 36.4, end: 37.3, text: "BERGESER" },
  { start: 37.3, end: 38.2, text: "HEBAT." },
  { start: 38.4, end: 39.3, text: "PATAHAN" },
  { start: 39.3, end: 40.3, text: "TERANGKAT" },
  { start: 40.3, end: 41.3, text: "MENDADAK," },
  { start: 41.3, end: 42.3, text: "MELONTARKAN" },
  { start: 42.3, end: 43.1, text: "MILIARAN" },
  { start: 43.1, end: 43.9, text: "TON AIR!" },

  // Shot 5 (44 - 57s)
  { start: 44.2, end: 45.0, text: "ENERGI" },
  { start: 45.0, end: 45.9, text: "RAKSASA" },
  { start: 45.9, end: 46.7, text: "MEMBENTUK" },
  { start: 46.7, end: 47.6, text: "DINDING" },
  { start: 47.6, end: 48.3, text: "AIR" },
  { start: 48.3, end: 49.3, text: "SETINGGI" },
  { start: 49.3, end: 50.3, text: "GEDUNG" },
  { start: 50.3, end: 51.3, text: "SEPULUH" },
  { start: 51.3, end: 52.2, text: "LANTAI." },
  { start: 52.4, end: 53.3, text: "SIRINE" },
  { start: 53.3, end: 54.2, text: "BERBUNYI," },
  { start: 54.2, end: 55.1, text: "WARGA" },
  { start: 55.1, end: 56.0, text: "BERLARI" },
  { start: 56.0, end: 56.9, text: "KE BUKIT!" },

  // Shot 6 (57 - 68s)
  { start: 57.2, end: 58.2, text: "GELOMBANG" },
  { start: 58.2, end: 59.1, text: "DAHSYAT" },
  { start: 59.1, end: 60.1, text: "MENELAN" },
  { start: 60.1, end: 61.1, text: "DERMAGA" },
  { start: 61.1, end: 62.0, text: "DAN" },
  { start: 62.0, end: 63.0, text: "MERENDAM" },
  { start: 63.0, end: 64.0, text: "RUMAH" },
  { start: 64.0, end: 64.9, text: "PESISIR" },
  { start: 64.9, end: 65.8, text: "DALAM" },
  { start: 65.8, end: 66.8, text: "HITUNGAN" },
  { start: 66.8, end: 67.9, text: "DETIK." },

  // Shot 7 (68 - 79s)
  { start: 68.2, end: 69.0, text: "INGAT" },
  { start: 69.0, end: 69.9, text: "TANDA" },
  { start: 69.9, end: 70.8, text: "ALAMNYA:" },
  { start: 71.0, end: 71.8, text: "JIKA" },
  { start: 71.8, end: 72.7, text: "GEMPA" },
  { start: 72.7, end: 73.5, text: "TERASA" },
  { start: 73.5, end: 74.4, text: "DAN LAUT" },
  { start: 74.4, end: 75.3, text: "SURUT," },
  { start: 75.5, end: 76.4, text: "SEGERA" },
  { start: 76.4, end: 77.3, text: "LARI KE" },
  { start: 77.3, end: 78.8, text: "TEMPAT TINGGI!" },

  // Shot 8 (79 - 90s)
  { start: 79.2, end: 80.3, text: "KEWASPADAAN" },
  { start: 80.3, end: 81.1, text: "DAN" },
  { start: 81.1, end: 82.0, text: "BUKIT" },
  { start: 82.0, end: 82.9, text: "TINGGI" },
  { start: 82.9, end: 84.3, text: "MENYELAMATKAN" },
  { start: 84.3, end: 85.4, text: "MEREKA" },
  { start: 85.4, end: 86.4, text: "SEMUA." },
  { start: 86.6, end: 87.6, text: "SUBSCRIBE," },
  { start: 87.6, end: 88.6, text: "LIKE," },
  { start: 88.6, end: 89.8, text: "SHARE!" },
];
