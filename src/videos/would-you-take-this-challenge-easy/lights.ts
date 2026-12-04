// Light presets per time of day. The sun is CAMERA-RELATIVE and frozen per shot (world.ts update()):
// az = degrees from the shot camera's forward axis (0 = sun straight ahead = backlight, +90 = screen right,
// 180 = behind camera), el = elevation. lit/shade/lift are LINEAR RGB multipliers for shade.ts (may exceed 1).
// Field names follow lighting.md 9.1 exactly (the CHAR and POST agents read them); values are tuned on renders.
// THIS VIDEO IS AN INTERIOR: a white minimalist room. "day" is a bright warm
// white interior (no blue sky — the sky is never visible; LOOK.day is a pale
// warm-white interior wash). "night" is the LIGHTS-OUT preset: dark room with
// a dim red glow (the red ceiling lamp, S6a f580-672), NOT a blue moonlit
// night. golden/silver are kept only so the Record type stays complete.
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
export const LIGHTS: Record<"day" | "golden" | "night" | "silver", LightPreset> = {
  day: {
    // Bright warm-white interior: one warm key (az 75, el 48 — in front of the
    // camera, lighting the faces) + cool fill via sideTint; white walls read
    // warm, never blue; hemiI high so the shadow side of the room never goes black.
    az: 75, el: 48,
    lit: [1.6, 1.55, 1.45], shade: [0.38, 0.34, 0.30], lift: [0.08, 0.07, 0.06], lambert: 0.35, sideK: 0.84, term: 0.2,
    charTint: [1.0, 0.96, 0.92], charShade: 0.86, charGrad: 0.07, bodyGrad: 0.2, sideTint: [0.94, 0.92, 0.96],
    blob: [0.55, 0.52, 0.50], actorShadow: false,
    top: "#f6efe4", hor: "#efe8dc", skyCurve: [0.0, 0.5, 0.6], fog: "#efe8dc", fogNear: 25, fogFar: 420, sunDisc: "#fff2dd",
    sunCol: "#fff2dd", sunI: 2.6, sky: "#f2ecdf", ground: "#d8cfc0", hemiI: 1.2,
    bias: -0.00025, normalBias: 0.015,
  },
  golden: {
    // Kept for type completeness (unused in this video — no golden shot).
    az: 135, el: 12,
    lit: [1.5, 0.68, 0.24], shade: [0.24, 0.17, 0.2], lift: [0.06, 0.05, 0.08], lambert: 0.35, sideK: 0.82, term: 0.07,
    charTint: [1.0, 0.78, 0.56], charShade: 0.88, charGrad: 0.1, bodyGrad: 0.25, sideTint: [0.85, 0.80, 0.95],
    blob: [0.75, 0.74, 0.9], actorShadow: true,
    top: "#6a4f8c", hor: "#ffd08a", skyCurve: [0.05, 0.6, 1.0], fog: "#efb489", fogNear: 50, fogFar: 380, sunDisc: "#ffcf9e",
    sunCol: "#ffab5e", sunI: 4.5, sky: "#e8b890", ground: "#9a7a60", hemiI: 0.85,
    bias: -0.0006, normalBias: 0.03,
  },
  night: {
    // LIGHTS-OUT (S6a, f580-672): the room lights are off; only a dim red glow
    // from the red ceiling lamp. Warm-red key, very dark red-black shade, low
    // hemisphere so faces stay just readable — NEVER blue.
    az: 75, el: 30,
    lit: [0.5, 0.18, 0.14], shade: [0.08, 0.03, 0.04], lift: [0.03, 0.01, 0.01], lambert: 0.35, sideK: 0.84, term: 0.2,
    charTint: [1.0, 0.62, 0.55], charShade: 0.7, charGrad: 0.07, bodyGrad: 0.2, sideTint: [0.9, 0.55, 0.5],
    blob: [0.25, 0.08, 0.07], actorShadow: false,
    top: "#1a0806", hor: "#2a0e0a", skyCurve: [0.0, 0.5, 0.6], fog: "#1a0a08", fogNear: 25, fogFar: 380, sunDisc: "#ff5a3a",
    sunCol: "#ff5a3a", sunI: 0.6, sky: "#241010", ground: "#180c0a", hemiI: 0.25,
    bias: -0.00025, normalBias: 0.015,
  },
  silver: {
    // Kept for type completeness (unused in this video).
    az: 75, el: 35,
    lit: [1.05, 1.1, 1.28], shade: [0.34, 0.37, 0.5], lift: [0.09, 0.1, 0.16], lambert: 0.35, sideK: 0.84, term: 0.2,
    charTint: [0.95, 0.97, 1.05], charShade: 0.85, charGrad: 0.07, bodyGrad: 0.2, sideTint: [0.9, 0.92, 1.0],
    blob: [0.5, 0.5, 0.6], actorShadow: false,
    top: "#8a9ac0", hor: "#dfe6f2", skyCurve: [0.0, 0.5, 0.6], fog: "#dfe6f2", fogNear: 25, fogFar: 380, sunDisc: "#e8ecff",
    sunCol: "#c8d4ff", sunI: 1.2, sky: "#a8b8d8", ground: "#5a6070", hemiI: 1.3,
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
export const LOOK: Record<"day" | "golden" | "night" | "silver", WorldLook> = {
  day: {
    // Interior: pale warm-white wash (the room's walls), not a blue sky.
    sky: { c: ["#efe8dc", "#f2ecdf", "#f6efe4", "#f8f3e8", "#faf6ee"], e: [0, 3, 8, 16, 40] },
    water: { near: "#d8cfc0", mid: "#cfc4b2", far: "#c2b7a4", crest: "#f6efe4", trough: "#b8ad9c", glint: "#ffffff", shade: [0.5, 0.5, 0.5] },
    cloud: { lit: "#fbf8f1", mid: "#efe8dc", shade: "#ddd2c0" },
    bounce: [0, 0, 0],
    sat: 1.0,
  },
  golden: {
    sky: { c: ["#ffc47c", "#f7ae78", "#e8967c", "#c4848e", "#8a6f8a"], e: [0, 4, 10, 20, 40] },
    water: { near: "#1e3a6e", mid: "#355f96", far: "#d4a48e", crest: "#d9a088", trough: "#16294f", glint: "#ffe2b0", shade: [0.42, 0.46, 0.72] },
    cloud: { lit: "#ffd2a8", mid: "#f2a08f", shade: "#a98fc4" },
    bounce: [0.04, 0.02, 0.0],
    sat: 1.1,
  },
  night: {
    // Lights-out: dark red-black wash, dim red "clouds" (the red lamp glow).
    sky: { c: ["#1a0a08", "#160806", "#120604", "#0e0503", "#0a0302"], e: [0, 3, 8, 16, 40] },
    water: { near: "#2a0e0a", mid: "#24100c", far: "#1a0a08", crest: "#5a1a10", trough: "#120604", glint: "#ff5a3a", shade: [0.4, 0.12, 0.1] },
    cloud: { lit: "#6a2018", mid: "#3a120c", shade: "#1a0a08" },
    bounce: [0, 0, 0],
    sat: 0.9,
  },
  silver: {
    sky: { c: ["#dfe6f2", "#c8d4e8", "#a8bcd8", "#8a9ac0", "#6a7aa8"], e: [0, 3, 8, 16, 40] },
    water: { near: "#8aa8c8", mid: "#6a8ab0", far: "#4a6a98", crest: "#dfe8f8", trough: "#3a5a80", glint: "#ffffff", shade: [0.5, 0.56, 0.72] },
    cloud: { lit: "#f4f6fb", mid: "#d8deee", shade: "#b8c2dd" },
    bounce: [0, 0, 0],
    sat: 0.95,
  },
};
