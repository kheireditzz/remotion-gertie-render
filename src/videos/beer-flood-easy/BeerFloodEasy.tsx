// "The Brewery Clerk Watched a Giant Vat Split Open and Flood His Street With Beer" — EASY-RENDER version (BeerFloodEasy, 720x1280, 30 fps, 2547 frames).
// Simplified from Apollo13Short: NO lens blur / DOF, NO bloom, MSAA 0, shadow map 1024, no Kenney kit loading.
// Post chain: InkPass (world ink lines, own pass) -> [NEUTRAL tone mapping + colour grade], MSAA 0.
// One three.js world (world.ts) posed per frame from the story timeline (story.ts).
// Place changes crossfade by stacking a second canvas for the fade frames; the burst lands on a 4-frame white flash.
// End card CTA (frames 2400-2547): Subscribe + Like + Share as a DOM overlay, visual only, no new voice.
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
import { TOTAL, FLASH_AT, SHOTS, ENDCARD, layersAt } from "./story";

export const BEERFLOOD_EASY_FRAMES = TOTAL;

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

export const BeerFloodEasy: React.FC = () => {
  const f = useCurrentFrame();
  const flash = f >= FLASH_AT && f < FLASH_AT + 4 ? [1, 0.75, 0.45, 0.2][f - FLASH_AT] : 0;
  // End card CTA (visual only, no new voice): fades in over 12 f at ENDCARD (2400),
  // stays to the end. Red Subscribe pill + Like thumb + Share arrow + channel name.
  const cardU = f < ENDCARD ? 0 : Math.min(1, (f - ENDCARD) / 12);
  return (
    <AbsoluteFill style={{ background: "#cfe3f2" }}>
      {layersAt(f).map((l, i) => <ShotView key={i ? "over" : "base"} id={l.id} alpha={l.alpha} />)}
      {flash > 0 && <AbsoluteFill style={{ background: "#ffffff", opacity: flash }} />}
      {cardU > 0 && (
        <AbsoluteFill style={{ opacity: cardU, justifyContent: "flex-start", alignItems: "center", paddingTop: 80 }}>
          <div style={{
            display: "flex", flexDirection: "column", alignItems: "center", gap: 18,
            background: "rgba(20,12,8,0.55)", borderRadius: 28, padding: "26px 40px",
          }}>
            <div style={{ color: "#fff", fontFamily: "Georgia, serif", fontWeight: 800, fontSize: 34, letterSpacing: 1 }}>
              TRUE TOON TALES
            </div>
            <div style={{ display: "flex", flexDirection: "row", alignItems: "center", gap: 22 }}>
              <div style={{
                display: "flex", flexDirection: "row", alignItems: "center", gap: 10,
                background: "#c8323a", borderRadius: 999, padding: "14px 26px",
              }}>
                <svg width="26" height="26" viewBox="0 0 24 24" fill="#fff"><path d="M12 2.5l2.4 4.9 5.4.8-3.9 3.8.9 5.4-4.8-2.5-4.8 2.5.9-5.4L4.2 8.2l5.4-.8L12 2.5z" /></svg>
                <span style={{ color: "#fff", fontFamily: "Arial, sans-serif", fontWeight: 800, fontSize: 30 }}>SUBSCRIBE</span>
              </div>
              <div style={{
                width: 64, height: 64, borderRadius: "50%", background: "#fff",
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#2a2a30" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 10v12" /><path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88z" /></svg>
              </div>
              <div style={{
                width: 64, height: 64, borderRadius: "50%", background: "#fff",
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                <svg width="34" height="34" viewBox="0 0 24 24" fill="#2a2a30"><path d="M14 5l7 7-7 7v-4.2C8.5 14.8 5.5 16.6 3.5 20c.5-5 3.5-8.6 10.5-9.4V5z" /></svg>
              </div>
            </div>
            <div style={{ color: "#ffe9b0", fontFamily: "Arial, sans-serif", fontWeight: 700, fontSize: 24 }}>
              Like &amp; Share — more true tales every day!
            </div>
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
