// "Australia Declared War on 20,000 Birds — and Lost." — EASY-RENDER version (EmuWarEasy, 720x1280, 30 fps, 2496 frames).
// Simplified from Apollo13Short: NO lens blur / DOF, NO bloom, MSAA 0, shadow map 1024, no Kenney kit loading.
// Post chain: InkPass (world ink lines, own pass) -> [NEUTRAL tone mapping + colour grade], MSAA 0.
// One three.js world (world.ts) posed per frame from the story timeline (story.ts).
// Place changes crossfade by stacking a second canvas for the fade frames; the hook ends on a 4-frame white flash.
// End card: the last 150 frames (5 s) show a Subscribe + Like + Share overlay over the callback scene, no new voice.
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
import { TOTAL, FLASH_AT, SHOTS, layersAt } from "./story";

export const EMUWAR_EASY_FRAMES = TOTAL;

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

/** End card CTA (last 150 frames = 5 s, no new voice): red Subscribe pill + Like +
 *  Share pills over the callback scene, fading in over 12 f. */
const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  if (f < TOTAL - 150) return null;
  const fade = Math.min(1, (f - (TOTAL - 150)) / 12);
  const pill: React.CSSProperties = {
    display: "flex", alignItems: "center", justifyContent: "center",
    fontFamily: "Montserrat, Arial, sans-serif", fontWeight: 900, color: "#ffffff",
    borderRadius: 999, boxShadow: "0 4px 16px rgba(0,0,0,0.45)",
  };
  return (
    <AbsoluteFill style={{ opacity: fade, pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 60, display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
        <div style={{ ...pill, background: "#e8352c", fontSize: 36, padding: "12px 38px", letterSpacing: 1 }}>SUBSCRIBE</div>
        <div style={{ display: "flex", gap: 16 }}>
          <div style={{ ...pill, background: "rgba(30,30,36,0.85)", fontSize: 26, padding: "9px 26px" }}>LIKE</div>
          <div style={{ ...pill, background: "rgba(30,30,36,0.85)", fontSize: 26, padding: "9px 26px" }}>SHARE</div>
        </div>
        <div style={{ fontFamily: "Montserrat, Arial, sans-serif", fontWeight: 800, fontSize: 22, color: "#ffffff", textShadow: "0 2px 8px rgba(0,0,0,0.8)", letterSpacing: 2 }}>TRUE TOON TALES</div>
      </div>
    </AbsoluteFill>
  );
};

export const EmuWarEasy: React.FC = () => {
  const f = useCurrentFrame();
  const flash = f >= FLASH_AT && f < FLASH_AT + 4 ? [1, 0.75, 0.45, 0.2][f - FLASH_AT] : 0;
  return (
    <AbsoluteFill style={{ background: "#cfe3f2" }}>
      {layersAt(f).map((l, i) => <ShotView key={i ? "over" : "base"} id={l.id} alpha={l.alpha} />)}
      {flash > 0 && <AbsoluteFill style={{ background: "#ffffff", opacity: flash }} />}
      <EndCard />
    </AbsoluteFill>
  );
};
