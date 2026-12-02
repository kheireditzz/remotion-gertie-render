// "Sweden Built the Mightiest Warship on Earth. It Sank in Twenty Minutes." — EASY-RENDER version (VasaEasy, 720x1280, 30 fps, 2347 frames).
// Simplified from Apollo13Short: NO lens blur / DOF, NO bloom, MSAA 0, shadow map 1024, no Kenney kit loading.
// Post chain: InkPass (world ink lines, own pass) -> [NEUTRAL tone mapping + colour grade], MSAA 0.
// One three.js world (world.ts) posed per frame from the story timeline (story.ts).
// Place changes crossfade by stacking a second canvas for the fade frames; the hook ends on a 4-frame white flash.
// End card: a 2D Subscribe + Like + Share card overlays the last 4 seconds (frames TOTAL-120..TOTAL),
// visual only, no new voice — drawn in the DOM, not in the 3D world.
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

export const VASA_EASY_FRAMES = TOTAL;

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

/** End card CTA (last 4 s): dark rounded card, three pills — Subscribe (red), Like, Share.
 *  Fades in over 12 f. Pure DOM overlay in front of the camera; no text lives in the 3D world. */
const EndCard: React.FC<{ f: number }> = ({ f }) => {
  const u = Math.max(0, Math.min(1, (f - (TOTAL - 120)) / 12));
  if (u <= 0) return null;
  const pill: React.CSSProperties = {
    flex: 1, textAlign: "center", padding: "14px 0", borderRadius: 999,
    fontFamily: "Montserrat, Arial, sans-serif", fontWeight: 900, fontSize: 26,
    color: "#fff", letterSpacing: 1,
  };
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", opacity: u, pointerEvents: "none" }}>
      <div style={{
        width: 620, marginBottom: 90, padding: "22px 24px", borderRadius: 28,
        background: "rgba(20,16,28,0.82)", border: "3px solid rgba(255,255,255,0.35)",
        display: "flex", flexDirection: "column", gap: 14, alignItems: "stretch",
      }}>
        <div style={{ textAlign: "center", fontFamily: "Montserrat, Arial, sans-serif", fontWeight: 900, fontSize: 34, color: "#ffe9a8", letterSpacing: 1 }}>
          TRUE TOON TALES
        </div>
        <div style={{ display: "flex", gap: 12 }}>
          <div style={{ ...pill, background: "#c8323a" }}>SUBSCRIBE</div>
          <div style={{ ...pill, background: "#2f6fb5" }}>LIKE</div>
          <div style={{ ...pill, background: "#2f7a4a" }}>SHARE</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const VasaEasy: React.FC = () => {
  const f = useCurrentFrame();
  const flash = f >= FLASH_AT && f < FLASH_AT + 4 ? [1, 0.75, 0.45, 0.2][f - FLASH_AT] : 0;
  return (
    <AbsoluteFill style={{ background: "#cfe3f2" }}>
      {layersAt(f).map((l, i) => <ShotView key={i ? "over" : "base"} id={l.id} alpha={l.alpha} />)}
      {flash > 0 && <AbsoluteFill style={{ background: "#ffffff", opacity: flash }} />}
      <EndCard f={f} />
    </AbsoluteFill>
  );
};
