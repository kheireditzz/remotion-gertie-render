// GabunganTestEasy — video test 30 DETIK jalan kota ramai (720x1280, 30 fps,
// 900 frame = 30,00 dtk): bus kota kuning v6 (reference-first, arch + kolong)
// + 8 penumpang + kerumunan 20 orang
// + rumput per-bilah, 4 shot hard cut (CU sopir -> wide -> medium -> CU penumpang).
// TEMPLATE UPGRADE (standar wajib — pola terverifikasi Video 75 / demo-10s):
// ACES tone mapping + MSAA 4 + GTAO (N8AO) + shadow map 4096 + PMREM env
// dari langit. Post chain: InkPass -> GTAO -> Bloom (thr 1,0) -> ACES -> grade.
// TANPA DepthOfField (multi-shot: fokus tetap = shot CU blur; tajam di mana-mana
// lebih aman). TANPA end card visual — aturan Kondo 6 Des 03:59 WIB: CTA hanya
// lewat SUARA, tanpa UI Subscribe/Like/Share (overlay DOM f>=810 DIHAPUS v6).
// Catatan jujur: naskah test ini (125 kata) TIDAK punya kalimat CTA lisan —
// audio dibekukan sesuai brief v6, jadi v6 berakhir bersih di adegan cerita +
// fade musik (tanpa CTA apa pun). Tanpa audio di render (mix.wav di-mux di job
// stitch GitHub); subtitle dibakar SETELAH validasi visual lolos.
import React, { useMemo } from "react";
import type { PerspectiveCamera } from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer, N8AO, Bloom } from "@react-three/postprocessing";
import { ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { World } from "./world";
import { InkPass, noInkFallback } from "./assets/textures/ink";
import { GradeEffect, GRADES, GRADE_STRENGTH, gradeFor } from "./assets/textures/grade";
import { TOTAL } from "./story";

export const GABUNGAN_TEST_EASY_FRAMES = TOTAL;

const Inner: React.FC = () => {
  const f = useCurrentFrame();
  const { camera, scene, gl } = useThree();
  const world = useMemo(() => new World(), []);
  const fx = useMemo(() => ({
    ink: new InkPass(scene, camera as PerspectiveCamera),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.ACES_FILMIC }),
    grade: new GradeEffect(GRADES.day, GRADE_STRENGTH.day),
  }), [camera, scene]);
  const post = useMemo(() => {
    return (
      <EffectComposer multisampling={4}>
        <primitive object={fx.ink} dispose={null} />
        <N8AO quality="performance" intensity={1} aoRadius={2} distanceFalloff={1} />
        <Bloom mipmapBlur intensity={0.15} luminanceThreshold={1.0} luminanceSmoothing={0.1} />
        <primitive object={fx.tone} dispose={null} />
        <primitive object={fx.grade} dispose={null} />
      </EffectComposer>
    );
  }, [fx]);
  const cam = camera as PerspectiveCamera;
  world.update(f, cam, scene);
  world.applySkyEnvironment(gl, scene, "day");
  noInkFallback(world.root);
  gradeFor(fx.grade, "day");
  return (
    <>
      <primitive object={world.root} dispose={null} />
      {post}
    </>
  );
};

export const GabunganTestEasy: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: "#cfe3f2" }}>
      <AbsoluteFill>
        <ThreeCanvas width={720} height={1280} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }}
          camera={{ fov: 40, near: 0.2, far: 1500 }}>
          <Inner />
        </ThreeCanvas>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
