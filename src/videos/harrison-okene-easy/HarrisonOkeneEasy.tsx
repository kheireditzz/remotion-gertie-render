// "He Survived 60 Hours at the Bottom of the Ocean." — EASY-RENDER version (HarrisonOkeneEasy, 720x1280, 30 fps, 2476 frames).
// Simplified from Apollo13Short: NO lens blur / DOF, NO bloom, MSAA 0, shadow map 1024, no Kenney kit loading.
// Post chain: InkPass (world ink lines, own pass) -> [NEUTRAL tone mapping + colour grade], MSAA 0.
// One three.js world (world.ts) posed per frame from the story timeline (story.ts).
// Place changes crossfade by stacking a second canvas for the fade frames; the hook ends on a 4-frame white flash.
// END CARD (f2326-2476, the last 5 s): Subscribe (red button) + Like (thumb) + Share (arrow) as an HTML overlay
// over the callback close-up — visual only, no new voice (skill: End Card CTA, Kondo 2 Des 2026).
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
import { TOTAL, FLASH_AT, SHOTS, layersAt, endcardU } from "./story";

export const HARRISONOKENE_EASY_FRAMES = TOTAL;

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

/** END CARD CTA (last 5 s): red Subscribe button + Like thumb + Share arrow + short text,
 *  on a soft dark strip at the bottom so it reads over the golden callback close-up. */
const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  const u = endcardU(f);
  if (u <= 0) return null;
  const pill: React.CSSProperties = {
    display: "flex", alignItems: "center", gap: 10, background: "rgba(255,255,255,0.94)",
    borderRadius: 999, padding: "10px 18px", fontFamily: "Arial, sans-serif",
    fontWeight: 900, fontSize: 26, color: "#241726", boxShadow: "0 4px 14px rgba(0,0,0,0.35)",
  };
  return (
    <AbsoluteFill style={{ opacity: u, justifyContent: "flex-end", alignItems: "center", paddingBottom: 120 }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
        <div style={{ ...pill, background: "#e62429", color: "#ffffff", fontSize: 30, padding: "12px 26px" }}>
          <svg width="30" height="22" viewBox="0 0 30 22"><path d="M15 3 L27 19 L3 19 Z" fill="#fff" /></svg>
          SUBSCRIBE
        </div>
        <div style={{ display: "flex", gap: 14 }}>
          <div style={pill}>
            <svg width="26" height="26" viewBox="0 0 24 24" fill="#241726"><path d="M2 10h3v11H2zM7 21V9l4.5-6.5c.8-.4 1.8.1 2 .9l.7 3.4 4.6.7c1 .2 1.7 1.1 1.6 2.1l-.7 6.4c-.1 1-.9 1.7-1.9 1.7H7z" /></svg>
            LIKE
          </div>
          <div style={pill}>
            <svg width="26" height="26" viewBox="0 0 24 24" fill="#241726"><path d="M13 3l8 9-8 9v-5.5H4a1.5 1.5 0 01-1.5-1.5V9.5A1.5 1.5 0 014 8h9V3z" /></svg>
            SHARE
          </div>
        </div>
        <div style={{ fontFamily: "Arial, sans-serif", fontWeight: 900, fontSize: 24, color: "#ffffff",
          textShadow: "0 2px 8px rgba(0,0,0,0.8)" }}>
          He Survived 60 Hours Underwater!
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const HarrisonOkeneEasy: React.FC = () => {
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
