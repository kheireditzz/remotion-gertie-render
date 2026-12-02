// "He Survived the First Atomic Bomb — Then Walked Into the Second" — EASY-RENDER version (YamaguchiEasy, 720x1280, 30 fps, 2302 frames).
// Simplified from Apollo13Short: NO lens blur / DOF, NO bloom, MSAA 0, shadow map 1024, no Kenney kit loading.
// Post chain: InkPass (world ink lines, own pass) -> [NEUTRAL tone mapping + colour grade], MSAA 0.
// One three.js world (world.ts) posed per frame from the story timeline (story.ts).
// Place changes crossfade by stacking a second canvas for the fade frames; BOTH blasts end
// on a 4-frame white flash (583f Hiroshima, 1657f Nagasaki — tasteful light, never gore).
// End card: the last ~4 s (2180-2302) show Subscribe + Like + Share over the golden garden close-up.
import React, { useMemo } from "react";
import type { PerspectiveCamera } from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { World } from "./world";
import { InkPass, noInkFallback } from "./ink";
import { GradeEffect, GRADES, GRADE_STRENGTH, gradeFor } from "./grade";
import { TOTAL, FLASH_AT, FLASH2_AT, ENDCARD_AT, SHOTS, layersAt } from "./story";

export const YAMAGUCHI_EASY_FRAMES = TOTAL;

const Inner: React.FC<{ id: number }> = ({ id }) => {
  const f = useCurrentFrame();
  const { camera, scene } = useThree();
  const world = useMemo(() => new World(), []);
  const fx = useMemo(() => ({
    ink: new InkPass(scene, camera as PerspectiveCamera),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
    grade: new GradeEffect(GRADES.day, GRADE_STRENGTH.day),
  }), [camera, scene]);
  const post = useMemo(() => (
    <EffectComposer multisampling={0}>
      <primitive object={fx.ink} dispose={null} />
      <primitive object={fx.tone} dispose={null} />
      <primitive object={fx.grade} dispose={null} />
    </EffectComposer>
  ), [fx]);
  const cam = camera as PerspectiveCamera;
  world.update(id, f, cam, scene);
  noInkFallback(world.root);
  gradeFor(fx.grade, SHOTS[id - 1].light);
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

/** end card: Subscribe (red button) + Like + Share, fades in over 12 f, no new voice */
const EndCard: React.FC<{ f: number }> = ({ f }) => {
  const u = Math.max(0, Math.min(1, (f - ENDCARD_AT) / 12));
  if (u <= 0) return null;
  return (
    <AbsoluteFill style={{ opacity: u, justifyContent: "flex-end", alignItems: "center", paddingBottom: 90 }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
        <div style={{ background: "#c8323a", color: "#ffffff", fontFamily: "Montserrat, Arial, sans-serif", fontWeight: 900, fontSize: 44, letterSpacing: 2, padding: "16px 44px", borderRadius: 60, border: "4px solid #ffffff", boxShadow: "0 6px 24px rgba(0,0,0,0.45)" }}>
          SUBSCRIBE
        </div>
        <div style={{ display: "flex", gap: 16 }}>
          <div style={{ background: "rgba(255,255,255,0.94)", color: "#1f2a44", fontFamily: "Montserrat, Arial, sans-serif", fontWeight: 900, fontSize: 30, padding: "12px 28px", borderRadius: 40, boxShadow: "0 4px 16px rgba(0,0,0,0.35)" }}>
            LIKE
          </div>
          <div style={{ background: "rgba(255,255,255,0.94)", color: "#1f2a44", fontFamily: "Montserrat, Arial, sans-serif", fontWeight: 900, fontSize: 30, padding: "12px 28px", borderRadius: 40, boxShadow: "0 4px 16px rgba(0,0,0,0.35)" }}>
            SHARE
          </div>
        </div>
        <div style={{ color: "#ffffff", fontFamily: "Montserrat, Arial, sans-serif", fontWeight: 700, fontSize: 26, textShadow: "0 2px 8px rgba(0,0,0,0.7)" }}>
          True Toon Tales — a new true story every day
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const YamaguchiEasy: React.FC = () => {
  const f = useCurrentFrame();
  const flash = f >= FLASH_AT && f < FLASH_AT + 4 ? [1, 0.75, 0.45, 0.2][f - FLASH_AT] : 0;
  const flash2 = f >= FLASH2_AT && f < FLASH2_AT + 4 ? [1, 0.75, 0.45, 0.2][f - FLASH2_AT] : 0;
  const white = Math.max(flash, flash2);
  return (
    <AbsoluteFill style={{ background: "#cfe3f2" }}>
      {layersAt(f).map((l, i) => <ShotView key={i ? "over" : "base"} id={l.id} alpha={l.alpha} />)}
      {white > 0 && <AbsoluteFill style={{ background: "#ffffff", opacity: white }} />}
      <EndCard f={f} />
    </AbsoluteFill>
  );
};
