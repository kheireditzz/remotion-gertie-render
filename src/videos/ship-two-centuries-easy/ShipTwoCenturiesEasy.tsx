// Ship in Two Centuries? SS Warrimoo 1899/1900 — Video 132 (ShipTwoCenturiesEasy, legenda UNPROVEN,
// 1080x1920, 30 fps). TANPA upload/trigger render tanpa perintah koordinator.
// Film look template: Ink -> GTAO -> DOF -> Bloom (thr 1.0, opsional) -> ACES -> grade.
// Dissolve 10 frame (0,33 dtk) di tiap batas shot; CTA suara saja, tanpa kartu UI.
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
import { TOTAL, SHOTS, shotAt, camAt, lightAt, fadeAt } from "./story";

export const SHIP_TWO_CENTURIES_EASY_FRAMES = TOTAL;

const Inner: React.FC<{ id: number; frozenCamAt?: number }> = ({ id, frozenCamAt }) => {
  const f = useCurrentFrame();
  const { camera, scene, gl } = useThree();
  const world = useMemo(() => new World(), []);
  const fx = useMemo(() => ({
    ink: new InkPass(scene, camera as PerspectiveCamera),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.ACES_FILMIC }),
    grade: new GradeEffect(GRADES.calm, GRADE_STRENGTH.calm),
  }), [camera, scene]);
  const post = useMemo(() => {
    const s = SHOTS[id - 1];
    const mid = camAt(Math.floor((s.a + s.b) / 2));
    const fd = Math.hypot(mid.pos[0] - mid.look[0], mid.pos[1] - mid.look[1], mid.pos[2] - mid.look[2]);
    return (
    <EffectComposer multisampling={4}>
      <primitive object={fx.ink} dispose={null} />
      <N8AO quality="performance" intensity={1} aoRadius={2} distanceFalloff={1} />
      <DepthOfField worldFocusDistance={fd} worldFocusRange={3} focalLength={0.05} bokehScale={1.2} />
      <Bloom mipmapBlur intensity={0.3} luminanceThreshold={1.0} luminanceSmoothing={0.1} />
      <primitive object={fx.tone} dispose={null} />
      <primitive object={fx.grade} dispose={null} />
    </EffectComposer>
    );
  }, [fx, id]);
  const cam = camera as PerspectiveCamera;
  world.update(id, f, cam, scene, frozenCamAt);
  world.applySkyEnvironment(gl, scene, lightAt(f));
  noInkFallback(world.root);
  gradeFor(fx.grade, lightAt(f));
  return (
    <>
      <primitive object={world.root} dispose={null} />
      {post}
    </>
  );
};

const ShotView: React.FC<{ id: number; alpha: number; frozenCamAt?: number }> = ({ id, alpha, frozenCamAt }) => (
  <AbsoluteFill style={{ opacity: alpha }}>
    <ThreeCanvas width={1080} height={1920} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }}
      camera={{ fov: 40, near: 0.2, far: 1500 }}>
      <Inner id={id} frozenCamAt={frozenCamAt} />
    </ThreeCanvas>
  </AbsoluteFill>
);

const XFADE_FRAMES = 10; // dissolve 0,33 dtk (Ricks 0,2-0,5)

export const ShipTwoCenturiesEasy: React.FC = () => {
  const f = useCurrentFrame();
  const fade = fadeAt(f);
  const id = shotAt(f);
  const s = SHOTS[id - 1];
  const inDissolve = id > 1 && f - s.a < XFADE_FRAMES;
  const dissolveIn = inDissolve ? (f - s.a + 1) / XFADE_FRAMES : 1;
  return (
    <AbsoluteFill style={{ background: "#2a3038" }}>
      {inDissolve && (
        <ShotView id={id - 1} alpha={1 - dissolveIn} frozenCamAt={SHOTS[id - 2].b} />
      )}
      <ShotView id={id} alpha={dissolveIn} />
      {fade > 0 && <AbsoluteFill style={{ background: "#000000", opacity: fade }} />}
    </AbsoluteFill>
  );
};
