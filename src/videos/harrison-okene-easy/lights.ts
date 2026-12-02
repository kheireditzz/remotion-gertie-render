// Light presets per time of day. The sun is CAMERA-RELATIVE and frozen per shot (world.ts update()):
// az = degrees from the shot camera's forward axis (0 = sun straight ahead = backlight, +90 = screen right,
// 180 = behind camera), el = elevation. lit/shade/lift are LINEAR RGB multipliers for shade.ts (may exceed 1).
// Field names follow lighting.md 9.1 exactly (the CHAR and POST agents read them); values are tuned on renders.
type C3 = [number, number, number];
export type LightPreset = {
  az: number; el: number;
  lit: C3; shade: C3; lift: C3; lambert: number; sideK: number; term: number;      // world two-tone (shade.ts)
  charTint: C3; charShade: number; charGrad: number; bodyGrad: number; sideTint: C3; // character cards (cast.ts)
  blob: C3; actorShadow: boolean;                                                    // contact blobs / card shadows
  top: string; hor: string; skyCurve: C3; fog: string; fogNear: number; fogFar: number; sunDisc: string; // depth.md 6.5
  sunCol: string; sunI: number; sky: string; ground: string; hemiI: number;         // three lights (unpatched mats only)
  bias: number; normalBias: number;
};
export type LightName = "day" | "golden" | "night" | "under" | "dark";
export const LIGHTS: Record<LightName, LightPreset> = {
  day: {
    az: 75, el: 48,
    lit: [1.58, 1.5, 1.33], shade: [0.36, 0.31, 0.28], lift: [0.07, 0.06, 0.05], lambert: 0.35, sideK: 0.84, term: 0.2,
    charTint: [1.0, 0.94, 0.92], charShade: 0.86, charGrad: 0.07, bodyGrad: 0.2, sideTint: [0.92, 0.90, 0.96],
    blob: [0.62, 0.58, 0.58], actorShadow: false,
    top: "#3e7fd2", hor: "#b8d0ec", skyCurve: [0.0, 0.5, 0.6], fog: "#b8d0ec", fogNear: 25, fogFar: 420, sunDisc: "#ffcf9e",
    sunCol: "#fff0d6", sunI: 2.6, sky: "#9cc0e8", ground: "#6a7a5a", hemiI: 1.1,
    bias: -0.00025, normalBias: 0.015,
  },
  golden: {
    // FIX (still review 2026-12-02): az was 6 (sun straight ahead = backlight) so every
    // golden shot showed the subjects' SHADOW side — dark blue-purple, like night. az 135
    // puts the warm sun behind-left of the camera, lighting the fronts; hemiI up so the
    // shadow side is never black; shade/lift warmed (was blue [0.15,0.15,0.3]).
    az: 135, el: 12,
    lit: [1.5, 0.68, 0.24], shade: [0.24, 0.17, 0.2], lift: [0.06, 0.05, 0.08], lambert: 0.35, sideK: 0.82, term: 0.07,
    charTint: [1.0, 0.78, 0.56], charShade: 0.88, charGrad: 0.1, bodyGrad: 0.25, sideTint: [0.85, 0.80, 0.95],
    blob: [0.75, 0.74, 0.9], actorShadow: true,
    top: "#6a4f8c", hor: "#ffd08a", skyCurve: [0.05, 0.6, 1.0], fog: "#efb489", fogNear: 50, fogFar: 380, sunDisc: "#ffcf9e",
    sunCol: "#ffab5e", sunI: 4.5, sky: "#e8b890", ground: "#9a7a60", hemiI: 0.85,
    bias: -0.0006, normalBias: 0.03,
  },
  night: {
    // D.B. Cooper: the jump + the forest at night in the rain. Moonlight, not daylight:
    // low cool sun, dark blue sky, dim hemisphere so lamps/windows carry the scene.
    az: 75, el: 30,
    lit: [0.55, 0.6, 0.85], shade: [0.12, 0.13, 0.22], lift: [0.02, 0.03, 0.08], lambert: 0.35, sideK: 0.84, term: 0.2,
    charTint: [0.85, 0.88, 1.0], charShade: 0.7, charGrad: 0.07, bodyGrad: 0.2, sideTint: [0.8, 0.82, 0.95],
    blob: [0.3, 0.3, 0.4], actorShadow: false,
    top: "#0e1a3a", hor: "#2a3a5e", skyCurve: [0.0, 0.5, 0.6], fog: "#232f4d", fogNear: 25, fogFar: 380, sunDisc: "#cfd8ff",
    sunCol: "#8fa8ff", sunI: 0.5, sky: "#1a2a4a", ground: "#1a2030", hemiI: 0.55,
    bias: -0.00025, normalBias: 0.015,
  },
  under: {
    // 30 m underwater, murky blue-green: dim sun filtered through the water,
    // dense fog (the murk), cool blue shade; the torch point light (world.ts)
    // carries the close-ups. Sky stops are the water itself (looking up = the
    // bright surface; looking down/sideways = deep murk).
    az: 75, el: 55,
    lit: [0.62, 0.78, 0.9], shade: [0.14, 0.2, 0.28], lift: [0.03, 0.05, 0.08], lambert: 0.4, sideK: 0.84, term: 0.2,
    charTint: [0.82, 0.9, 1.0], charShade: 0.72, charGrad: 0.07, bodyGrad: 0.2, sideTint: [0.78, 0.84, 0.95],
    blob: [0.2, 0.24, 0.3], actorShadow: false,
    top: "#0d3a56", hor: "#1a5a78", skyCurve: [0.0, 0.5, 0.6], fog: "#14486a", fogNear: 4, fogFar: 55, sunDisc: "#bfe8ff",
    sunCol: "#bfe0f0", sunI: 1.4, sky: "#2a6a8a", ground: "#3a4a3a", hemiI: 0.75,
    bias: -0.00025, normalBias: 0.015,
  },
  dark: {
    // Pitch dark, 100 ft down at night: almost no ambient light — the torch is
    // the only light (world.ts point light). Very dense fog so the dark swallows
    // everything past a few metres; cards stay readable only near the torch.
    az: 75, el: 30,
    lit: [0.32, 0.36, 0.5], shade: [0.06, 0.07, 0.13], lift: [0.01, 0.02, 0.05], lambert: 0.35, sideK: 0.84, term: 0.2,
    charTint: [0.7, 0.74, 0.9], charShade: 0.6, charGrad: 0.07, bodyGrad: 0.2, sideTint: [0.7, 0.72, 0.88],
    blob: [0.12, 0.12, 0.2], actorShadow: false,
    top: "#04101f", hor: "#0a1e33", skyCurve: [0.0, 0.5, 0.6], fog: "#081826", fogNear: 2, fogFar: 28, sunDisc: "#9ab8d8",
    sunCol: "#6a86b8", sunI: 0.3, sky: "#0e2238", ground: "#0c141c", hemiI: 0.32,
    bias: -0.00025, normalBias: 0.015,
  },
};

/** world-only look per light (sky stops by elevation in degrees, river colours, cloud palette). All colours are
 *  ON-SCREEN targets under the current PBR-Neutral tone map; world.ts pre-inverts the tone map (shade.ts untone). */
export type WorldLook = {
  sky: { c: string[]; e: number[] };                         // 5 stops: c[i] at elevation e[i] (deg), smoothstep between
  water: { near: string; mid: string; far: string; crest: string; trough: string; glint: string; shade: C3 };
  bounce: C3;                                                 // shade.ts uBounce: albedo x bounce on shaded faces turned to the lens
  sat: number;                                                // shade.ts uSat: world albedo saturation (1 = as painted)
  cloud: { lit: string; mid: string; shade: string };
};
export const LOOK: Record<LightName, WorldLook> = {
  day: {
    // depth.md 2.2: horizon #b8d0ec just above the skyline, upper sky #5e93d9 at ~20 deg, top #3e7fd2
    sky: { c: ["#b8d0ec", "#a8c4e8", "#7ba7dd", "#5e93d9", "#3e7fd2"], e: [0, 3, 8, 16, 40] },
    water: { near: "#22a7b6", mid: "#167fb2", far: "#1a5596", crest: "#7ddfe8", trough: "#0e4a80", glint: "#ffffff", shade: [0.5, 0.56, 0.72] },
    cloud: { lit: "#fbf8f1", mid: "#e1e5f3", shade: "#c3cbe9" }, // clouds only show over the ocean (shots 7-8)
    bounce: [0, 0, 0],
    sat: 1.08,
  },
  golden: {
    // sunset, not dusk: #ffd08a horizon, peach/orange through ~10 deg, warm rose at 20, muted warm mauve only near the top
    // (the golden grade adds ~+11/255 blue to shadows/mids, so these lean warm)
    sky: { c: ["#ffc47c", "#f7ae78", "#e8967c", "#c4848e", "#8a6f8a"], e: [0, 4, 10, 20, 40] },
    water: { near: "#1e3a6e", mid: "#355f96", far: "#d4a48e", crest: "#d9a088", trough: "#16294f", glint: "#ffe2b0", shade: [0.42, 0.46, 0.72] },
    cloud: { lit: "#ffd2a8", mid: "#f2a08f", shade: "#a98fc4" },
    bounce: [0.04, 0.02, 0.0],
    sat: 1.1,
  },
  night: {
    // night rain: dark blue sky, dark river, dim clouds
    sky: { c: ["#232f4d", "#1c2a4a", "#16233f", "#0e1a3a", "#0a1226"], e: [0, 3, 8, 16, 40] },
    water: { near: "#16324e", mid: "#122a44", far: "#0e1f38", crest: "#3a6a8a", trough: "#0a1626", glint: "#cfd8ff", shade: [0.3, 0.34, 0.5] },
    cloud: { lit: "#8a94b8", mid: "#5a6488", shade: "#3a4266" },
    bounce: [0, 0, 0],
    sat: 0.9,
  },
  under: {
    // underwater: looking up, the surface glows pale blue-green; sideways/down
    // is deep blue murk. Water colours are the sea itself (surface plane + fog).
    sky: { c: ["#1a5a78", "#155078", "#10486a", "#0d3a56", "#082a44"], e: [0, 3, 8, 16, 40] },
    water: { near: "#2a8ab0", mid: "#1a6a94", far: "#0e4066", crest: "#bfe8ff", trough: "#0a3050", glint: "#dff4ff", shade: [0.4, 0.5, 0.66] },
    cloud: { lit: "#cfe8f2", mid: "#9ac4d8", shade: "#6a94ac" },
    bounce: [0, 0, 0],
    sat: 1.0,
  },
  dark: {
    // pitch dark: the "sky" is just darker murk in every direction; the torch
    // cone + point light do all the work.
    sky: { c: ["#0a1e33", "#081826", "#061220", "#04101f", "#02080f"], e: [0, 3, 8, 16, 40] },
    water: { near: "#0e2a44", mid: "#0a2036", far: "#061426", crest: "#4a7a9a", trough: "#040e1a", glint: "#9ab8d8", shade: [0.3, 0.34, 0.5] },
    cloud: { lit: "#3a4a66", mid: "#2a3648", shade: "#1a2233" },
    bounce: [0, 0, 0],
    sat: 0.9,
  },
};
