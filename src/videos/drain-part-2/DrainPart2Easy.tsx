// Drain Part 2 — "THE BANNER WAS HIS" (Video 104, Seri: The Flooded Alley).
// EASY-RENDER version (DrainPart2Easy, 1080x1920, 30 fps, 1874 frames, v2 retensi).
// FILM LOOK (Kondo 5 Des 2026): subtle DepthOfField (subject sharp, background
// soft — focus = the camera look point, worldFocusRange 3 m) + Bloom
// (threshold 1.0 — only HDR sources glow; rain 0.3). Chain: InkPass -> GTAO
// -> DOF -> Bloom -> ACES -> grade.
// BLOOM TIDAK WAJIB (Kondo 8 Des ~03:07 WIB): di contoh soldier Drive tidak
// ada bloom yang kelihatan — hangatnya dari painted shading + cahaya hangat.
// Bloom di sini OPSIONAL (0.3, tipis, hanya lampu HDR) — bukan syarat lolos.
// Yang wajib: hasil ENAK DILIHAT kayak contoh soldier (terang, hangat, lembut,
// kontras jelas, tidak gelap/kusam).
// TEMPLATE UPGRADE (5 Des 2026, standar wajib): ACES tone mapping + MSAA 4 +
// GTAO (N8AO) + shadow map 4096 + PMREM environment from the sky.
// FIX BLOOM (7 Des 2026 — finishing KapalShort: bloom TIDAK KELIHATAN di 11/11
// frame karena semua sumber cahaya LDR di bawah threshold 1,0). AKAR YANG
// TERBUKTI: BloomEffect mask = smoothstep(threshold, threshold+smoothing,
// luminanceLINEAR) — hanya piksel berluminansi linear > 1,0 yang lolos.
// Perbaikan di video ini: SEMUA sumber cahaya HDR — lampu beranda
// (2.0,1.1,0.35), jendela hangat (1.6,1.0,0.45). Threshold TETAP 1,0 supaya
// awan putih + langit mendung tidak bloom.
// One three.js world (world.ts) posed per frame from the story timeline (story.ts).
// PATOKAN GAYA VISUAL KARAKTER (Kondo 8 Des ~02:58 WIB): contoh soldier Drive
// (stills.jpg + story.js) — HANYA gaya: kartun datar, outline tebal, kepala
// besar, mata deadpan, warna datar, dunia 3D painted. Naskah + kondisi TETAP
// Drain (gang Indonesia, selokan surut, Raka/Tommy/Hartono, debat 3 ronde,
// spanduk lama + spanduk baru).
// TIDAK ADA KILAT di Part 2 (hujan sudah reda — flashAt selalu 0; overlay
// putih di bawah tidak pernah tampil).
// NO VISUAL END CARD (Kondo 6 Des 2026 ~03:59 WIB): no Subscribe button, no
// Like/Share icons, no bell, no CTA text on screen — the subscribe+like+share
// call is VOICE ONLY, the last line of the script over the closing scene (S8),
// then a plain fade out.
import React, { useMemo } from "react";
import type { PerspectiveCamera } from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer, N8AO, DepthOfField, Bloom } from "@react-three/postprocessing";
import { ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { World } from "./world";
import { InkPass, noInkFallback } from "./ink";
import { GradeEffect, GRADES, GRADE_STRENGTH, gradeFor } from "./grade";
import { TOTAL, FLASHES, flashAt, SHOTS, shotAt, camAt, lightAt, fadeAt } from "./story";

export const DRAIN_PART_2_EASY_FRAMES = TOTAL;

const Inner: React.FC<{ id: number }> = ({ id }) => {
  const f = useCurrentFrame();
  const { camera, scene, gl } = useThree();
  const world = useMemo(() => new World(), []);
  const fx = useMemo(() => ({
    ink: new InkPass(scene, camera as PerspectiveCamera),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.ACES_FILMIC }),
    grade: new GradeEffect(GRADES.rain, GRADE_STRENGTH.rain),
  }), [camera, scene]);
  const post = useMemo(() => {
    // DOF focus: FIXED per shot (mid-shot camera->look distance). The
    // DepthOfField effect is RECREATED when worldFocusDistance changes, so a
    // per-frame value would rebuild it every frame. The creep inside a shot
    // moves the distance by ~1-3 m, inside worldFocusRange 3.
    const s = SHOTS[id - 1];
    const mid = camAt(Math.floor((s.a + s.b) / 2));
    const fd = Math.hypot(mid.pos[0] - mid.look[0], mid.pos[1] - mid.look[1], mid.pos[2] - mid.look[2]);
    // BLOOM: threshold 1.0 so only HDR-bright sources glow (lampu beranda,
    // jendela hangat); strength rain 0.3 (seperti silver — langit mendung
    // tidak boleh bloom). Light is "rain" S1-S6, "morning" S7-S8.
    const bloomI = 0.3;
    return (
    <EffectComposer multisampling={4}>
      <primitive object={fx.ink} dispose={null} />
      <N8AO quality="performance" intensity={1} aoRadius={2} distanceFalloff={1} />
      <DepthOfField worldFocusDistance={fd} worldFocusRange={3} focalLength={0.05} bokehScale={1.5} />
      <Bloom mipmapBlur intensity={bloomI} luminanceThreshold={1.0} luminanceSmoothing={0.1} />
      <primitive object={fx.tone} dispose={null} />
      <primitive object={fx.grade} dispose={null} />
    </EffectComposer>
    );
  }, [fx, id]);
  const cam = camera as PerspectiveCamera;
  world.update(id, f, cam, scene);
  world.applySkyEnvironment(gl, scene, lightAt(f)); // per-frame light ("rain" S1-S6, "morning" S7-S8); cached by key, regenerates only on change
  noInkFallback(world.root);
  gradeFor(fx.grade, lightAt(f));
  return (
    <>
      <primitive object={world.root} dispose={null} />
      {post}
    </>
  );
};

const ShotView: React.FC<{ id: number; alpha: number }> = ({ id, alpha }) => (
  <AbsoluteFill style={{ opacity: alpha }}>
    <ThreeCanvas width={1080} height={1920} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }}
      camera={{ fov: 40, near: 0.2, far: 1500 }}>
      <Inner id={id} />
    </ThreeCanvas>
  </AbsoluteFill>
);

export const DrainPart2Easy: React.FC = () => {
  const f = useCurrentFrame();
  const flash = flashAt(f); // Part 2: selalu 0 (tidak ada kilat)
  const fade = fadeAt(f);
  void FLASHES; // flash start frames live in story.ts (FLASHES) — flashAt(f) reads them
  return (
    <AbsoluteFill style={{ background: "#2a3038" }}>
      <ShotView id={shotAt(f)} alpha={1} />
      {flash > 0 && <AbsoluteFill style={{ background: "#ffffff", opacity: flash }} />}
      {fade > 0 && <AbsoluteFill style={{ background: "#000000", opacity: fade }} />}
    </AbsoluteFill>
  );
};
