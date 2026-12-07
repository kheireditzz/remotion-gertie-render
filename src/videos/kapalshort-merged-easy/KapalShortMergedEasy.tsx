// KapalShort Merged — "The Ship With a Giant Nose" (CONTOH — TIDAK DI-UPLOAD).
// EASY-RENDER version (KapalShortMergedEasy, 720x1280, 30 fps, 1792 frames).
// FILM LOOK (Kondo 5 Des 2026): subtle DepthOfField (subject sharp, background
// soft — focus = the camera look point, worldFocusRange 3 m) + Bloom
// (threshold 1.0 — only the sun/lamps/fire glow; strength per light: day 0.22,
// golden 0.35, night 0.45, silver 0.3 — FIX BLOOM 7 Des 2026, naik dari
// 0.15/0.2/0.35/0.35; iterasi 3: day 0.3->0.22, golden 0.45->0.35,
// night 0.55->0.45, silver 0.4->0.3). Chain: InkPass -> GTAO -> DOF -> Bloom
// -> ACES -> grade.
// TEMPLATE UPGRADE (5 Des 2026, standar wajib): ACES tone mapping + MSAA 4 +
// GTAO (N8AO) + shadow map 4096 + PMREM environment from the sky.
// FIX BLOOM (7 Des 2026 — finishing: bloom TIDAK KELIHATAN di 11/11 frame,
// padahal kode Bloom sudah ada). AKAR YANG TERBUKTI (bukan tebakan):
// (1) BloomEffect LuminanceMaterial: mask = smoothstep(threshold,
// threshold+smoothing, luminanceLINEAR) — dengan threshold 1,0, hanya
// piksel berluminansi linear > 1,0 yang lolos. SEMUA sumber cahaya
// KapalShort berwarna LDR hex: api tungku #FF6F00 -> lum linear 0,33,
// lidah api #FFB300 -> 0,55, bara #FF5A00 -> 0,30, bulb bawah air
// #D32F2F -> 0,16, bulb merah/ungu Lambert twoTone -> ~0,23. Mask = 0
// persis untuk semuanya — intensity berapapun tidak ada yang di-bloom.
// (2) Satu-satunya sumber HDR, sun disc (6.0, 4.4, 2.4, lum 4,6),
// TIDAK PERNAH masuk frame: day = disembunyikan (world.ts showSun
// hanya golden/silver), golden az 135 = di belakang kamera, S9 dikecualikan.
// (3) Pipeline-nya SENDIRI sanggup HDR: @react-three/postprocessing
// EffectComposer default frameBufferType HalfFloatType + set
// gl.toneMapping = NoToneMapping saat mount, dan Bloom dipasang SEBELUM
// ToneMappingEffect — jadi Bloom melihat buffer linear pre-tonemap.
// BUKAN salah urutan pass, BUKAN konflik InkPass (InkPass hanya
// menggelapkan mask, tidak clamp HDR). Perbaikan: sumber cahaya dibuat
// HDR (warna > 1,0, lum 1,2-2,0) + intensity dinaikkan; threshold TETAP
// 1,0 supaya awan putih (lum 0,94) + langit tidak ikut bloom.
// One three.js world (world.ts) posed per frame from the story timeline (story.ts).
// NO VISUAL END CARD (Kondo 6 Des 2026 ~03:59 WIB): no Subscribe button, no
// Like/Share icons, no bell, no CTA text on screen — the subscribe+like+share
// call is VOICE ONLY, the last line of the script over the closing scene (S10),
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
import { TOTAL, FLASHES, flashAt, SHOTS, layersAt, camAt, lightAt, fadeAt } from "./story";

export const KAPALSHORT_MERGED_EASY_FRAMES = TOTAL;

const Inner: React.FC<{ id: number }> = ({ id }) => {
  const f = useCurrentFrame();
  const { camera, scene, gl } = useThree();
  const world = useMemo(() => new World(), []);
  const fx = useMemo(() => ({
    ink: new InkPass(scene, camera as PerspectiveCamera),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.ACES_FILMIC }),
    grade: new GradeEffect(GRADES.day, GRADE_STRENGTH.day),
  }), [camera, scene]);
  const post = useMemo(() => {
    // DOF focus: FIXED per shot (mid-shot camera->look distance). The
    // DepthOfField effect is RECREATED when worldFocusDistance changes, so a
    // per-frame value would rebuild it every frame. The creep inside a shot
    // moves the distance by ~1-3 m, inside worldFocusRange 3.
    const s = SHOTS[id - 1];
    const mid = camAt(id, Math.floor((s.a + s.b) / 2));
    const fd = Math.hypot(mid.pos[0] - mid.look[0], mid.pos[1] - mid.look[1], mid.pos[2] - mid.look[2]);
    // BLOOM per light: threshold 1.0 so only HDR-bright sources glow (sun
    // disc 6.0/4.4/2.4, furnace flames, sparks); strength day 0.4 / golden
    // 0.45 / night 0.55 / silver 0.5. Light is constant inside a shot.
    // FIX BLOOM (7 Des 2026): intensity lama day 0,15/golden 0,2/night
    // 0,35/silver 0,35 TERLALU LEMAH — dan (akar utama) tidak ada sumber
    // yang lolos threshold 1,0 (semua warna api/bulb LDR, lum 0,16-0,55).
    // Sekarang sumbernya HDR (buildRandom.ts + world.ts) dan intensity
    // naik supaya halo TERLIHAT JELAS tapi tidak mencuci frame.
    // ITERASI 3: day 0,3 -> 0,22, golden 0,45 -> 0,35, night 0,55 -> 0,45,
    // silver 0,4 -> 0,3. V2 membuktikan halo (S3 bahu +40-80, S1 bahu
    // +40-100) TAPI sumbernya tercuci pucat (api S5 254,243,187 krem,
    // bulb S9 254,228,203 krem-pink) — self-overlap bloom SCREEN +
    // tone map mengangkat G/B sumber besar. Intensity diturunkan +
    // warna api (2.6,1.05,0.05) -> (2.6,0.85,0.03) lum ~1,16 supaya
    // sumber kembali oranye/merah tapi halo tetap kelihatan.
    const bloomLight = lightAt(Math.floor((s.a + s.b) / 2));
    const bloomI = { day: 0.22, golden: 0.35, night: 0.45, silver: 0.3 }[bloomLight];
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
  world.applySkyEnvironment(gl, scene, lightAt(f)); // per-frame light (day/night/golden/silver); cached by key, regenerates only on change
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
    <ThreeCanvas width={720} height={1280} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }}
      camera={{ fov: 40, near: 0.2, far: 1500 }}>
      <Inner id={id} />
    </ThreeCanvas>
  </AbsoluteFill>
);

export const KapalShortMergedEasy: React.FC = () => {
  const f = useCurrentFrame();
  const flash = flashAt(f);
  const fade = fadeAt(f);
  void FLASHES; // flash start frames live in story.ts (FLASHES) — flashAt(f) reads them
  return (
    <AbsoluteFill style={{ background: "#cfe3f2" }}>
      {layersAt(f).map((l, i) => <ShotView key={i ? "over" : "base"} id={l.id} alpha={l.alpha} />)}
      {flash > 0 && <AbsoluteFill style={{ background: "#ffffff", opacity: flash }} />}
      {fade > 0 && <AbsoluteFill style={{ background: "#000000", opacity: fade }} />}
    </AbsoluteFill>
  );
};
