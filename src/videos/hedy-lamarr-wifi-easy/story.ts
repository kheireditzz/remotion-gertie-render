// Video 130 Hedy Lamarr frequency hopping — 1080x1920 30fps TOTAL 2279 frame
// (75.96 dtk timing NYATA segments.json; because 7.52dtk). 25 shot, setup 4
// (studio/piano/sea/modern), onetake carry piano-roll+signal dot tiap batas,
// dissolve 10 frame. Raka memerankan Hedy (gaun 1940an), Tommy skeptis,
// Antheil/officer/jammer + crowd semua 2.98D. Lip-sync gated per pembicara
// (cues dari words.json via rhubarb-cues.json fallback); Miles talk=0.
export const FPS = 30;
export const TOTAL = 2279;
export const D0 = 0;
export const SIGN_X = 0;
export type V3 = [number, number, number];
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const smootherstep = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
export const lerp3 = (a: V3, b: V3, k: number): V3 =>
  [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
export type CharDef = { name: string; scale: number };
export const CHARACTERS: Record<string, CharDef> = {
  raka: { name: "Raka as Hedy Lamarr (gaun 1940an)", scale: 0.97 },
  tommy: { name: "Tommy (skeptis 1940an)", scale: 1.0 },
  antheil: { name: "George Antheil (composer)", scale: 0.98 },
  officer: { name: "Navy officer", scale: 1.0 },
  jammer: { name: "Enemy jammer", scale: 0.98 },
};
export const charDef = (id: string): CharDef => {
  const c = CHARACTERS[id];
  if (!c) throw new Error(`CharDef tidak dikenal: "${id}"`);
  return c;
};
export type CastMember = { who: string; action: string; pos: V3; rotY?: number; scale?: number };
export const CAST: Record<number, CastMember[]> = {
  1: [{ who: "raka", action: "point", pos: [-0.36, 0, 0.35] }, { who: "tommy", action: "shock", pos: [0.42, 0, 0.3] }],
  2: [{ who: "tommy", action: "point", pos: [-0.3, 0, 0.45] }, { who: "raka", action: "cross", pos: [0.4, 0, 0.25] }],
  3: [{ who: "raka", action: "point", pos: [27.62, 0, 0.4] }, { who: "tommy", action: "shock", pos: [28.4, 0, 0.35] }],
  4: [{ who: "raka", action: "point", pos: [13.45, 0, 0.4] }, { who: "tommy", action: "idle", pos: [14.62, 0, 0.35] }, { who: "antheil", action: "idle", pos: [14.0, 0, -0.55] }],
  5: [{ who: "tommy", action: "shock", pos: [13.66, 0, 0.45] }, { who: "raka", action: "cross", pos: [14.42, 0, 0.3] }],
  6: [{ who: "raka", action: "point", pos: [13.58, 0, 0.4] }, { who: "tommy", action: "idle", pos: [14.45, 0, 0.35] }, { who: "antheil", action: "point", pos: [14.0, 0, -0.6] }],
  7: [{ who: "raka", action: "point", pos: [13.6, 0, 0.4] }, { who: "tommy", action: "shock", pos: [14.42, 0, 0.35] }],
  8: [{ who: "tommy", action: "shock", pos: [13.58, 0, 0.4] }, { who: "raka", action: "point", pos: [14.38, 0, 0.35] }],
  9: [{ who: "tommy", action: "point", pos: [13.68, 0, 0.45] }, { who: "raka", action: "idle", pos: [14.42, 0, 0.3] }],
  10: [{ who: "raka", action: "point", pos: [27.6, 0, 0.4] }, { who: "tommy", action: "idle", pos: [28.45, 0, 0.35] }, { who: "jammer", action: "shock", pos: [28.95, 0, -0.7] }],
  11: [{ who: "raka", action: "point", pos: [13.56, 0, 0.4] }, { who: "tommy", action: "idle", pos: [14.48, 0, 0.35] }, { who: "antheil", action: "idle", pos: [14.0, 0, -0.65] }],
  12: [{ who: "tommy", action: "shock", pos: [13.56, 0, 0.4] }, { who: "raka", action: "point", pos: [14.4, 0, 0.35] }],
  13: [{ who: "tommy", action: "point", pos: [27.64, 0, 0.45] }, { who: "raka", action: "cross", pos: [28.44, 0, 0.3] }],
  14: [{ who: "raka", action: "point", pos: [-0.5, 0, 0.4] }, { who: "tommy", action: "idle", pos: [0.58, 0, 0.35] }, { who: "officer", action: "point", pos: [0.0, 0, -0.6] }],
  15: [{ who: "raka", action: "wave", pos: [-0.42, 0, 0.4] }, { who: "tommy", action: "shock", pos: [0.46, 0, 0.35] }],
  16: [{ who: "tommy", action: "point", pos: [13.64, 0, 0.45] }, { who: "raka", action: "idle", pos: [14.44, 0, 0.3] }],
  17: [{ who: "raka", action: "point", pos: [13.58, 0, 0.4] }, { who: "tommy", action: "shock", pos: [14.46, 0, 0.35] }],
  18: [{ who: "raka", action: "point", pos: [27.56, 0, 0.4] }, { who: "tommy", action: "idle", pos: [28.48, 0, 0.35] }],
  19: [{ who: "tommy", action: "shock", pos: [27.56, 0, 0.4] }, { who: "raka", action: "point", pos: [28.42, 0, 0.35] }],
  20: [{ who: "tommy", action: "point", pos: [27.66, 0, 0.45] }, { who: "raka", action: "idle", pos: [28.44, 0, 0.3] }],
  21: [{ who: "raka", action: "point", pos: [41.5, 0, 0.4] }, { who: "tommy", action: "shock", pos: [42.56, 0, 0.35] }],
  22: [{ who: "tommy", action: "idle", pos: [41.54, 0, 0.4] }, { who: "raka", action: "point", pos: [42.42, 0, 0.35] }],
  23: [{ who: "tommy", action: "point", pos: [41.64, 0, 0.45] }, { who: "raka", action: "cross", pos: [42.46, 0, 0.3] }],
  24: [{ who: "raka", action: "point", pos: [41.58, 0, 0.4] }, { who: "tommy", action: "idle", pos: [42.48, 0, 0.35] }],
  25: [{ who: "raka", action: "wave", pos: [41.6, 0, 0.4] }, { who: "tommy", action: "wave", pos: [42.44, 0, 0.35] }],
};
export const castFor = (id: number): (CastMember & { rotY: number })[] =>
  (CAST[id] ?? []).map((m) => { charDef(m.who); return { ...m, rotY: 0 }; });
export type ShotDef = {
  n: number; a: number; b: number; light: "day" | "calm" | "silver" | "golden";
  setup: "studio" | "piano" | "sea" | "modern"; name: string;
  camA: V3; camB: V3; lookA: V3; lookB: V3; fov: number;
  onetake: { carry: string; inFrame: string; concept: string };
};
export const SHOTS: ShotDef[] = [
  { n: 1, a: 0, b: 114, light: "day", setup: "studio", name: "HOOK Hedy+roll+torpedo",
    camA: [0, 1.12, 3.05], camB: [0.04, 1.22, 2.78], lookA: [0, 1.02, -0.4], lookB: [0, 1.0, -0.4], fov: 54,
    onetake: { carry: "Piano roll hero + torpedo foreground, studio lights", inFrame: "HOOK Hedy+roll+torpedo", concept: "HOOK Hedy+roll+torpedo" } },
  { n: 2, a: 115, b: 209, light: "day", setup: "studio", name: "Tommy prove it, flash",
    camA: [-0.16, 1.42, 2.62], camB: [-0.18, 1.38, 2.42], lookA: [-0.08, 1.24, -0.3], lookB: [-0.1, 1.22, -0.3], fov: 54,
    onetake: { carry: "Camera flash, blueprint/roll behind", inFrame: "Tommy prove it, flash", concept: "Tommy prove it, flash" } },
  { n: 3, a: 210, b: 298, light: "day", setup: "sea", name: "Jamming throws torpedo off",
    camA: [26.45, 1.5, 3.05], camB: [29.15, 1.45, 2.95], lookA: [28.15, 1.05, -1.1], lookB: [27.9, 1.05, -1.1], fov: 55,
    onetake: { carry: "Torpedo veers, jammer static rings", inFrame: "Jamming throws torpedo off", concept: "Jamming throws torpedo off" } },
  { n: 4, a: 299, b: 415, light: "calm", setup: "piano", name: "1940 Hedy+Antheil vs subs",
    camA: [14, 1.95, 3.85], camB: [14.05, 1.88, 3.6], lookA: [14, 1.22, -0.8], lookB: [14, 1.2, -0.8], fov: 56,
    onetake: { carry: "Antheil at player piano, submarine window", inFrame: "1940 Hedy+Antheil vs subs", concept: "1940 Hedy+Antheil vs subs" } },
  { n: 5, a: 416, b: 511, light: "calm", setup: "piano", name: "Tommy opera joke",
    camA: [13.82, 1.45, 3.12], camB: [13.8, 1.41, 2.86], lookA: [13.95, 1.18, -0.5], lookB: [13.95, 1.16, -0.5], fov: 54,
    onetake: { carry: "Torpedo + music notes", inFrame: "Tommy opera joke", concept: "Tommy opera joke" } },
  { n: 6, a: 512, b: 612, light: "calm", setup: "piano", name: "Piano rolls sync two radios",
    camA: [14, 3.35, 2.75], camB: [14, 3.2, 2.55], lookA: [14, 0.75, -0.9], lookB: [14, 0.75, -0.9], fov: 55,
    onetake: { carry: "Roll holes drive both radio dials", inFrame: "Piano rolls sync two radios", concept: "Piano rolls sync two radios" } },
  { n: 7, a: 613, b: 680, light: "calm", setup: "piano", name: "88 frequencies 88 keys",
    camA: [14.18, 1.45, 3.12], camB: [14.2, 1.41, 2.86], lookA: [14.05, 1.18, -0.5], lookB: [14.05, 1.16, -0.5], fov: 54,
    onetake: { carry: "Keys light up, signal dots hop", inFrame: "88 frequencies 88 keys", concept: "88 frequencies 88 keys" } },
  { n: 8, a: 681, b: 745, light: "calm", setup: "piano", name: "Punch-in hopping signal radios",
    camA: [14.16, 1.42, 2.62], camB: [14.18, 1.38, 2.42], lookA: [14.08, 1.24, -0.3], lookB: [14.1, 1.22, -0.3], fov: 54,
    onetake: { carry: "Both dials hop together", inFrame: "Punch-in hopping signal radios", concept: "Punch-in hopping signal radios" } },
  { n: 9, a: 746, b: 832, light: "calm", setup: "piano", name: "Tommy who gets lost",
    camA: [13.84, 1.42, 2.62], camB: [13.82, 1.38, 2.42], lookA: [13.92, 1.24, -0.3], lookB: [13.9, 1.22, -0.3], fov: 54,
    onetake: { carry: "Hopping dot dizzy chase", inFrame: "Tommy who gets lost", concept: "Tommy who gets lost" } },
  { n: 10, a: 833, b: 944, light: "day", setup: "sea", name: "Jammer chases yesterday",
    camA: [26.45, 1.5, 3.05], camB: [29.15, 1.45, 2.95], lookA: [28.15, 1.05, -1.1], lookB: [27.9, 1.05, -1.1], fov: 55,
    onetake: { carry: "Jammer grabs empty frequency, torpedo straight", inFrame: "Jammer chases yesterday", concept: "Jammer chases yesterday" } },
  { n: 11, a: 945, b: 1019, light: "calm", setup: "piano", name: "Patent 2292387 document",
    camA: [14.18, 1.45, 3.12], camB: [14.2, 1.41, 2.86], lookA: [14.05, 1.18, -0.5], lookB: [14.05, 1.16, -0.5], fov: 54,
    onetake: { carry: "Patent doc label utuh", inFrame: "Patent 2292387 document", concept: "Patent 2292387 document" } },
  { n: 12, a: 1020, b: 1091, light: "calm", setup: "piano", name: "Punch-in patent stamp",
    camA: [14.16, 1.42, 2.62], camB: [14.18, 1.38, 2.42], lookA: [14.08, 1.24, -0.3], lookB: [14.1, 1.22, -0.3], fov: 54,
    onetake: { carry: "Stamp slams patent", inFrame: "Punch-in patent stamp", concept: "Punch-in patent stamp" } },
  { n: 13, a: 1092, b: 1203, light: "day", setup: "sea", name: "Tommy Navy used it immediately?",
    camA: [27.82, 1.45, 3.12], camB: [27.8, 1.41, 2.86], lookA: [27.95, 1.18, -0.5], lookB: [27.95, 1.16, -0.5], fov: 54,
    onetake: { carry: "Torpedo fleet ready on deck/sea", inFrame: "Tommy Navy used it immediately?", concept: "Tommy Navy used it immediately?" } },
  { n: 14, a: 1204, b: 1300, light: "day", setup: "studio", name: "Navy rejected, sell war bonds",
    camA: [0.18, 1.45, 3.12], camB: [0.2, 1.41, 2.86], lookA: [0.05, 1.18, -0.5], lookB: [0.05, 1.16, -0.5], fov: 54,
    onetake: { carry: "Officer waves patent away, bond poster", inFrame: "Navy rejected, sell war bonds", concept: "Navy rejected, sell war bonds" } },
  { n: 15, a: 1301, b: 1382, light: "day", setup: "studio", name: "Seven million one night rally",
    camA: [0, 1.95, 3.85], camB: [0.05, 1.88, 3.6], lookA: [0, 1.22, -0.8], lookB: [0, 1.2, -0.8], fov: 56,
    onetake: { carry: "Rally crowd, $7,000,000 board", inFrame: "Seven million one night rally", concept: "Seven million one night rally" } },
  { n: 16, a: 1383, b: 1491, light: "calm", setup: "piano", name: "Forgotten dusty drawer",
    camA: [13.82, 1.45, 3.12], camB: [13.8, 1.41, 2.86], lookA: [13.95, 1.18, -0.5], lookB: [13.95, 1.16, -0.5], fov: 54,
    onetake: { carry: "Patent in dusty drawer", inFrame: "Forgotten dusty drawer", concept: "Forgotten dusty drawer" } },
  { n: 17, a: 1492, b: 1595, light: "calm", setup: "piano", name: "Expired 1959 not one penny",
    camA: [14.18, 1.45, 3.12], camB: [14.2, 1.41, 2.86], lookA: [14.05, 1.18, -0.5], lookB: [14.05, 1.16, -0.5], fov: 54,
    onetake: { carry: "Calendar pages to 1959, empty purse", inFrame: "Expired 1959 not one penny", concept: "Expired 1959 not one penny" } },
  { n: 18, a: 1596, b: 1667, light: "day", setup: "sea", name: "1962 Cuban blockade ships",
    camA: [28, 3.15, 3.8], camB: [28.05, 3.0, 3.55], lookA: [28, 0.85, -1.4], lookB: [28, 0.85, -1.4], fov: 56,
    onetake: { carry: "Warships at sea 1962 board", inFrame: "1962 Cuban blockade ships", concept: "1962 Cuban blockade ships" } },
  { n: 19, a: 1668, b: 1736, light: "day", setup: "sea", name: "Signal arcs ship to ship",
    camA: [26.45, 1.5, 3.05], camB: [29.15, 1.45, 2.95], lookA: [28.15, 1.05, -1.1], lookB: [27.9, 1.05, -1.1], fov: 55,
    onetake: { carry: "Hopping arcs between ships", inFrame: "Signal arcs ship to ship", concept: "Signal arcs ship to ship" } },
  { n: 20, a: 1737, b: 1852, light: "day", setup: "sea", name: "Too late for royalties",
    camA: [27.84, 1.42, 2.62], camB: [27.82, 1.38, 2.42], lookA: [27.92, 1.24, -0.3], lookB: [27.9, 1.22, -0.3], fov: 54,
    onetake: { carry: "Royalties $0 check, old torpedo", inFrame: "Too late for royalties", concept: "Too late for royalties" } },
  { n: 21, a: 1853, b: 1918, light: "golden", setup: "modern", name: "Bluetooth Wi-Fi GPS principle",
    camA: [42, 1.95, 3.85], camB: [42.05, 1.88, 3.6], lookA: [42, 1.22, -0.8], lookB: [42, 1.2, -0.8], fov: 56,
    onetake: { carry: "Phone router satellite chips", inFrame: "Bluetooth Wi-Fi GPS principle", concept: "Bluetooth Wi-Fi GPS principle" } },
  { n: 22, a: 1919, b: 1982, light: "golden", setup: "modern", name: "Punch-in hopping dots devices",
    camA: [42.16, 1.42, 2.62], camB: [42.18, 1.38, 2.42], lookA: [42.08, 1.24, -0.3], lookB: [42.1, 1.22, -0.3], fov: 54,
    onetake: { carry: "Dots connect phone-router-satellite", inFrame: "Punch-in hopping dots devices", concept: "Punch-in hopping dots devices" } },
  { n: 23, a: 1983, b: 2073, light: "golden", setup: "modern", name: "Phone plays piano roll?",
    camA: [41.82, 1.45, 3.12], camB: [41.8, 1.41, 2.86], lookA: [41.95, 1.18, -0.5], lookB: [41.95, 1.16, -0.5], fov: 54,
    onetake: { carry: "Tiny roll unrolls from phone (taunt returns)", inFrame: "Phone plays piano roll?", concept: "Phone plays piano roll?" } },
  { n: 24, a: 2074, b: 2184, light: "golden", setup: "modern", name: "Not literally, electronic hops",
    camA: [42.18, 1.45, 3.12], camB: [42.2, 1.41, 2.86], lookA: [42.05, 1.18, -0.5], lookB: [42.05, 1.16, -0.5], fov: 54,
    onetake: { carry: "Paper roll dissolves to glowing hops", inFrame: "Not literally, electronic hops", concept: "Not literally, electronic hops" } },
  { n: 25, a: 2185, b: 2278, light: "golden", setup: "modern", name: "PAYOFF hopping signal audience",
    camA: [42, 1.35, 3.0], camB: [42, 2.45, 3.95], lookA: [42, 1.15, -0.6], lookB: [42, 1.25, -0.6], fov: 55,
    onetake: { carry: "Signal hops to crowd phones, CTA suara", inFrame: "PAYOFF hopping signal audience", concept: "PAYOFF hopping signal audience" } },
];
export const shotAt = (f: number): number => {
  for (let i = SHOTS.length - 1; i >= 0; i--) if (f >= SHOTS[i].a) return SHOTS[i].n;
  return 1;
};
export const camAt = (f: number): { pos: V3; look: V3; fov: number } => {
  const s = SHOTS[shotAt(f) - 1];
  const u = smootherstep((f - s.a) / Math.max(1, s.b - s.a));
  return { pos: lerp3(s.camA, s.camB, u), look: lerp3(s.lookA, s.lookB, u), fov: s.fov };
};
export const lightAt = (f: number): "day" | "calm" | "silver" | "golden" => SHOTS[shotAt(f) - 1].light;
export const FLASHES: number[] = [];
export const flashAt = (_f: number): number => 0;
export const shakeAt = (_f: number): number => 0;
export const floatEnv = (_f: number): number => 0;
export const fadeAt = (f: number): number => f < TOTAL - 15 ? 0 : smooth((f - (TOTAL - 15)) / 15);
const TALK_RAKA: [number, number][] = [[2, 111], [211, 295], [513, 610], [834, 941], [1205, 1297], [1597, 1733], [2075, 2182]];
const TALK_TOMMY: [number, number][] = [[116, 206], [417, 509], [747, 829], [1093, 1201], [1384, 1489], [1738, 1850], [1984, 2071]];
export const rakaTalking = (f: number): boolean => TALK_RAKA.some(([a, b]) => f >= a && f < b);
export const tommyTalking = (f: number): boolean => TALK_TOMMY.some(([a, b]) => f >= a && f < b);
export const talkAt = (f: number): number => (rakaTalking(f) || tommyTalking(f)) ? rhubarbTalkAt(f) : 0;
export const RHUBARB_CUES: [number, number][] = [[0.0, 0], [0.05, 0.5], [0.31, 0], [0.53, 1], [0.73, 0.5], [0.93, 0.5], [1.13, 0.5], [1.35, 0], [1.65, 1], [1.87, 0.5], [2.07, 0.5], [2.43, 0.5], [2.79, 1], [3.29, 0.5], [3.59, 0], [3.857, 0.5], [4.117, 0], [4.377, 0.5], [4.517, 1], [4.837, 0.5], [5.057, 0], [5.477, 0.5], [5.557, 0.5], [5.717, 1], [6.117, 0.5], [6.557, 0.5], [6.837, 0], [7.022, 0.5], [7.182, 1], [7.342, 0], [7.522, 0.5], [7.662, 0.5], [7.942, 0.5], [8.262, 1], [8.422, 0.5], [8.622, 0.5], [8.882, 0.5], [9.362, 1], [9.462, 0.5], [9.662, 0], [9.999, 0.5], [10.139, 0.5], [10.409, 1], [10.679, 0], [10.959, 0.5], [11.079, 0.5], [11.299, 0.5], [11.499, 1], [11.719, 0.5], [12.059, 0.5], [12.299, 0.5], [12.659, 1], [12.819, 0.5], [13.059, 0.5], [13.379, 0.5], [13.719, 0], [13.89, 1], [14.01, 0.5], [14.53, 0], [14.71, 0.5], [14.91, 0], [15.41, 0.5], [15.51, 1], [15.65, 0.5], [16.03, 0.5], [16.27, 0.5], [16.49, 1], [16.65, 0.5], [16.81, 0], [17.109, 0.5], [17.269, 0.5], [17.449, 0], [17.709, 1], [17.829, 0.5], [18.109, 0.5], [18.409, 0.5], [18.709, 1], [18.769, 0.5], [19.229, 0.5], [19.389, 0.5], [19.729, 1], [20.089, 0], [20.467, 0.5], [20.707, 0.5], [20.887, 0.5], [21.087, 1], [21.687, 0.5], [21.937, 0.5], [22.187, 0], [22.527, 0.5], [22.627, 1], [22.727, 0.5], [23.467, 0.5], [23.707, 0.5], [24.067, 1], [24.147, 0.5], [24.447, 0.5], [24.707, 0], [24.888, 0.5], [25.048, 0], [25.268, 1], [25.388, 0.5], [25.628, 0.5], [25.988, 0.5], [26.168, 1], [26.588, 0], [26.968, 0.5], [27.108, 0.5], [27.248, 0.5], [27.468, 0], [27.792, 1], [27.932, 0.5], [28.212, 0], [28.272, 0.5], [28.472, 0], [28.752, 0.5], [28.832, 1], [29.132, 0.5], [29.632, 0.5], [29.912, 0.5], [30.192, 1], [30.332, 0.5], [30.632, 0.5], [31.032, 0.5], [31.272, 0], [31.53, 1], [31.63, 0.5], [32.09, 0], [32.23, 0.5], [32.5, 0.5], [32.77, 0], [33.09, 1], [33.18, 0.5], [33.27, 0.5], [33.59, 0.5], [33.97, 1], [34.29, 0.5], [34.53, 0.5], [34.79, 0.5], [36.13, 0], [36.44, 1], [36.6, 0.5], [36.86, 0], [37.08, 0.5], [37.2, 0.5], [37.6, 1], [38.16, 0.5], [38.56, 0.5], [39.0, 0.5], [39.16, 1], [39.5, 0.5], [39.86, 0], [40.17, 0.5], [40.37, 0], [40.55, 0.5], [40.65, 1], [40.89, 0.5], [41.23, 0.5], [41.39, 0.5], [41.59, 1], [41.79, 0.5], [42.03, 0.5], [42.15, 0.5], [42.35, 1], [42.57, 0.5], [42.77, 0.5], [43.09, 0], [43.387, 0.5], [43.547, 1], [43.727, 0.5], [44.107, 0.5], [44.487, 0.5], [44.747, 1], [44.907, 0.5], [45.007, 0.5], [45.247, 0.5], [45.407, 1], [45.627, 0.5], [45.827, 0], [46.133, 0.5], [46.473, 0.5], [46.753, 1], [46.933, 0.5], [47.073, 0.5], [47.413, 0], [47.833, 0.5], [47.973, 1], [48.193, 0.5], [48.513, 0.5], [48.753, 0.5], [49.233, 0], [49.393, 1], [49.493, 0], [49.774, 0.5], [49.874, 0.5], [50.014, 0.5], [50.274, 1], [50.494, 0.5], [50.834, 0.5], [51.174, 0], [51.454, 0.5], [51.594, 1], [51.954, 0.5], [52.294, 0.5], [52.514, 0.5], [52.814, 1], [53.034, 0], [53.249, 0.5], [53.469, 0], [53.629, 0.5], [53.789, 0.5], [53.949, 1], [54.169, 0.5], [54.469, 0.5], [54.769, 0.5], [54.989, 1], [55.149, 0.5], [55.449, 0.5], [55.749, 0.5], [56.169, 1], [56.569, 0.5], [56.949, 0.5], [57.089, 0.5], [57.369, 1], [57.649, 0], [57.922, 0.5], [58.102, 0.5], [58.262, 0.5], [58.442, 1], [58.922, 0.5], [59.102, 0], [59.522, 0.5], [59.722, 0.5], [60.122, 1], [60.522, 0.5], [60.802, 0.5], [61.022, 0.5], [61.622, 0], [61.811, 1], [61.971, 0.5], [62.191, 0.5], [62.431, 0.5], [62.591, 1], [62.771, 0.5], [63.011, 0], [63.391, 0.5], [63.511, 0.5], [63.871, 0], [64.151, 1], [64.291, 0.5], [64.571, 0.5], [65.071, 0.5], [65.291, 1], [65.531, 0.5], [65.831, 0], [66.129, 0.5], [66.289, 0.5], [66.749, 1], [67.009, 0.5], [67.449, 0.5], [67.749, 0.5], [68.149, 1], [68.369, 0.5], [68.649, 0.5], [68.929, 0], [69.179, 0.5], [69.359, 1], [69.699, 0.5], [69.939, 0], [70.199, 0.5], [70.399, 0.5], [70.739, 1], [70.879, 0.5], [71.439, 0], [71.659, 0.5], [71.779, 0.5], [72.119, 1], [72.359, 0.5], [72.559, 0], [72.879, 0.5], [73.199, 0], [73.379, 0.5], [73.479, 0], [73.639, 1], [73.639, 0.5], [73.879, 0], [74.319, 0.5], [74.479, 0.5], [74.619, 1], [74.899, 0.5], [75.279, 0.5], [75.459, 0.5], [75.599, 1], [75.779, 0]];
export const rhubarbTalkAt = (f: number): number => {
  if (RHUBARB_CUES.length === 0) {
    const v = 0.5 + 0.5 * Math.sin(f * 0.85) * Math.sin(f * 0.31 + 1.2);
    return v > 0.72 ? 1 : v > 0.38 ? 0.5 : 0;
  }
  const t = f / FPS;
  let lo = 0, hi = RHUBARB_CUES.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (t < RHUBARB_CUES[mid][0]) hi = mid - 1;
    else if (mid + 1 < RHUBARB_CUES.length && t >= RHUBARB_CUES[mid + 1][0]) lo = mid + 1;
    else return RHUBARB_CUES[mid][1];
  }
  return 0;
};
const EXPR: Record<string, string[]> = {"raka": ["grin", "stern", "stern", "smile", "stern", "grin", "grin", "grin", "stern", "smile", "smile", "stern", "grin", "neutral", "stern", "stern", "grin", "neutral", "grin", "grin", "stern", "grin", "grin", "grin", "grin"], "tommy": ["shock", "stern", "shock", "neutral", "shock", "neutral", "shock", "shock", "shock", "neutral", "shock", "neutral", "stern", "shock", "shock", "neutral", "shock", "neutral", "shock", "neutral", "shock", "shock", "grin", "neutral", "grin"], "antheil": ["neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral"], "officer": ["stern", "stern", "stern", "stern", "stern", "stern", "stern", "stern", "stern", "stern", "stern", "stern", "stern", "stern", "stern", "stern", "stern", "stern", "stern", "stern", "stern", "stern", "stern", "stern", "stern"], "jammer": ["shock", "shock", "shock", "shock", "shock", "shock", "shock", "shock", "shock", "shock", "shock", "shock", "shock", "shock", "shock", "shock", "shock", "shock", "shock", "shock", "shock", "shock", "shock", "shock", "shock"]};
export const exprAt = (who: string, f: number): string => EXPR[who][shotAt(f) - 1] ?? "neutral";
export const rakaExpr = (f: number): string => exprAt("raka", f);
export const tommyExpr = (f: number): string => exprAt("tommy", f);
export const SHOT_DURATIONS = SHOTS.map((s) => s.b - s.a + 1);
export const CARRY = SHOTS.map((s) => s.onetake.carry);
