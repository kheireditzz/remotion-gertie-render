import React, { useMemo } from "react";
import type { PerspectiveCamera } from "three";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { InkPass, noInkFallback } from "../alex-honnold-easy/ink";
import { GradeEffect, GRADES, GRADE_STRENGTH, gradeFor } from "../alex-honnold-easy/grade";
import { World } from "./world";
import { TOTAL, FPS, SHOTS, layersAt, flashAt, ENDCARD_START, TSUNAMI_WORDS } from "./story";

export const TSUNAMI_EASY_FRAMES = TOTAL;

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
  world.update(id, f, camera as PerspectiveCamera, scene);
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
    <ThreeCanvas
      width={720}
      height={1280}
      shadows
      gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }}
      camera={{ fov: 46, near: 0.2, far: 1200 }}
    >
      <Inner id={id} />
    </ThreeCanvas>
  </AbsoluteFill>
);

export const TsunamiEasy: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const flash = flashAt(f);
  const word = TSUNAMI_WORDS.find((w) => t >= w.start && t < w.end);
  const endU = f >= ENDCARD_START
    ? interpolate(f, [ENDCARD_START, ENDCARD_START + 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    : 0;

  return (
    <AbsoluteFill style={{ background: "#b8d0ec" }}>
      {layersAt(f).map((l, i) => <ShotView key={i ? "over" : "base"} id={l.id} alpha={l.alpha} />)}
      {flash > 0 && <AbsoluteFill style={{ background: "#ffffff", opacity: flash }} />}

      {word && (
        <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", pointerEvents: "none", paddingBottom: 170 }}>
          <div style={{
            fontFamily: "'Montserrat Black', 'Arial Black', sans-serif",
            fontWeight: 900,
            fontSize: 64,
            color: "#FFE81F",
            textAlign: "center",
            letterSpacing: "2px",
            textShadow: "-4px -4px 0 #000, 4px -4px 0 #000, -4px 4px 0 #000, 4px 4px 0 #000, 0 8px 18px rgba(0,0,0,0.9)",
          }}>
            {word.text}
          </div>
        </AbsoluteFill>
      )}

      {endU > 0 && (
        <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", pointerEvents: "none" }}>
          <div style={{
            marginTop: 190, width: 560, padding: "26px 28px 24px", borderRadius: 24,
            background: "rgba(18,14,10,0.80)", border: "4px solid #fff8e7",
            display: "flex", flexDirection: "column", alignItems: "center", gap: 20,
            opacity: endU, transform: `translateY(${(1 - endU) * 24}px)`,
          }}>
            <div style={{
              background: "#ff0000", color: "#ffffff", borderRadius: 14, padding: "14px 40px",
              fontFamily: "'Montserrat Black','Arial Black',sans-serif", fontWeight: 900,
              fontSize: 44, letterSpacing: 2, lineHeight: 1,
            }}>SUBSCRIBE</div>
            <div style={{ display: "flex", alignItems: "flex-start", gap: 56 }}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
                <div style={{ width: 90, height: 90, borderRadius: "50%", background: "#2f7de1", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <svg width="48" height="48" viewBox="0 0 24 24"><path fill="#ffffff" d="M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z" /></svg>
                </div>
                <div style={{ color: "#ffffff", fontFamily: "'Montserrat Black','Arial Black',sans-serif", fontWeight: 900, fontSize: 22, letterSpacing: 2 }}>LIKE</div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
                <div style={{ width: 90, height: 90, borderRadius: "50%", background: "#2fae5f", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <svg width="48" height="48" viewBox="0 0 24 24"><path fill="#ffffff" d="M12 2l6 6h-3.5v5.5h-5V8H6l6-6zM5 17h14v3H5v-3z" /></svg>
                </div>
                <div style={{ color: "#ffffff", fontFamily: "'Montserrat Black','Arial Black',sans-serif", fontWeight: 900, fontSize: 22, letterSpacing: 2 }}>SHARE</div>
              </div>
            </div>
            <div style={{
              color: "#ffffff", fontFamily: "'Montserrat Black','Arial Black',sans-serif",
              fontWeight: 900, fontSize: 30, letterSpacing: 1, lineHeight: 1.1, textAlign: "center",
            }}>Subscribe • Like • Share</div>
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
