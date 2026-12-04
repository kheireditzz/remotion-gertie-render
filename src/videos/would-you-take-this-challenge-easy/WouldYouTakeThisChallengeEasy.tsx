// "He accepted five million dollars to spend fifty days locked in a white
// room with a beautiful stranger." — EASY-RENDER version
// (WouldYouTakeThisChallengeEasy, 720x1280, 30 fps, 2060 frames). Our version
// of the Ricks Clips Short "Would You Take This Challenge?" — same beats, same
// shots, our stickman characters, our 3D white room, our voice (Miles 135).
// Simplified from Apollo13Short: NO lens blur / DOF, NO bloom, no Kenney kit loading.
// TEMPLATE UPGRADE (5 Des 2026, ported from Video 75 WhatWasInTheSandEasy —
// rollout disetujui Kondo 5 Des ~01:54 WIB, STANDAR WAJIB): ACES tone mapping
// + MSAA 4 + GTAO (N8AO) + shadow map 4096 + PMREM environment from the sky.
// Post chain: InkPass (world ink lines, own pass) -> [GTAO -> ACES tone mapping + colour grade], MSAA 4.
// One three.js world (world.ts) posed per frame from the story timeline (story.ts).
// Place changes are HARD CUTS (reference style); no crossfade. No barrel
// vignette in this video (no long POV shot).
import React, { useMemo } from "react";
import type { PerspectiveCamera } from "three";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer, N8AO } from "@react-three/postprocessing";
import { ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { World } from "./world";
import { InkPass, noInkFallback } from "./ink";
import { GradeEffect, GRADES, GRADE_STRENGTH, gradeFor } from "./grade";
import { TOTAL, FLASHES, flashAt, SHOTS, layersAt, ENDCARD_START } from "./story";

export const WOULD_YOU_TAKE_THIS_CHALLENGE_EASY_FRAMES = TOTAL;

const Inner: React.FC<{ id: number }> = ({ id }) => {
  const f = useCurrentFrame();
  const { camera, scene, gl } = useThree();
  const world = useMemo(() => new World(), []);
  const fx = useMemo(() => ({
    ink: new InkPass(scene, camera as PerspectiveCamera),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.ACES_FILMIC }),
    grade: new GradeEffect(GRADES.day, GRADE_STRENGTH.day),
  }), [camera, scene]);
  const post = useMemo(() => (
    <EffectComposer multisampling={4}>
      <primitive object={fx.ink} dispose={null} />
      <N8AO quality="performance" intensity={1} aoRadius={2} distanceFalloff={1} />
      <primitive object={fx.tone} dispose={null} />
      <primitive object={fx.grade} dispose={null} />
    </EffectComposer>
  ), [fx]);
  const cam = camera as PerspectiveCamera;
  world.update(id, f, cam, scene);
  world.applySkyEnvironment(gl, scene, SHOTS[id - 1].light);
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

export const WouldYouTakeThisChallengeEasy: React.FC = () => {
  const f = useCurrentFrame();
  const flash = flashAt(f);
  void FLASHES; // flash start frames live in story.ts (FLASHES) — flashAt(f) reads them
  // ---- end card CTA (skill "End Card CTA — Semua Video, Long dan Short"): last 5 s,
  // VISUAL ONLY, no new voice, existing music keeps playing. Red Subscribe button +
  // Like (thumbs-up) + Share (arrow) + one short text line. NO bell (Long only).
  // Vertical adaptation of LustigLong's end card: the panel sits in the upper 2/3
  // so the burned-in word-by-word subtitle (bottom-centre) stays clear.
  const endU = f >= ENDCARD_START
    ? interpolate(f, [ENDCARD_START, ENDCARD_START + 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    : 0;
  return (
    <AbsoluteFill style={{ background: "#f4f0ea" }}>
      {layersAt(f).map((l, i) => <ShotView key={i ? "over" : "base"} id={l.id} alpha={l.alpha} />)}
      {flash > 0 && <AbsoluteFill style={{ background: "#ffffff", opacity: flash }} />}
      {endU > 0 && (
        <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", pointerEvents: "none" }}>
          {/* v2: BAR KOMPAK HORIZONTAL di bawah (marginTop 950, tinggi ~110 px)
            — QA v1: panel lama (marginTop 200, ~300 px, SUBSCRIBE + 2 lingkaran
            besar bertumpuk) menutupi mahkota topi Eddie (topi ~480 px, wajah
            600-780 px). Sekarang bar satu baris DI BAWAH dagu (~780 px) dan DI
            BAWAH zona subtitle (~675-780 px): SUBSCRIBE + Like + Share sejajar.
            Skill: end card Subscribe + Like + Share WAJIB di semua video. */}
          <div style={{
            marginTop: 950, width: 600, padding: "16px 24px", borderRadius: 20,
            background: "rgba(18,14,10,0.78)", border: "4px solid #fff8e7",
            display: "flex", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 28,
            opacity: endU, transform: `translateY(${(1 - endU) * 24}px)`,
          }}>
            <div style={{
              background: "#ff0000", color: "#ffffff", borderRadius: 12, padding: "12px 26px",
              fontFamily: "'Montserrat Black','Arial Black',sans-serif", fontWeight: 900,
              fontSize: 30, letterSpacing: 2, lineHeight: 1,
            }}>SUBSCRIBE</div>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
              <div style={{ width: 56, height: 56, borderRadius: "50%", background: "#2f7de1", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <svg width="32" height="32" viewBox="0 0 24 24"><path fill="#ffffff" d="M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z" /></svg>
              </div>
              <div style={{ color: "#ffffff", fontFamily: "'Montserrat Black','Arial Black',sans-serif", fontWeight: 900, fontSize: 15, letterSpacing: 2 }}>LIKE</div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
              <div style={{ width: 56, height: 56, borderRadius: "50%", background: "#2fae5f", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <svg width="32" height="32" viewBox="0 0 24 24"><path fill="#ffffff" d="M12 2l6 6h-3.5v5.5h-5V8H6l6-6zM5 17h14v3H5v-3z" /></svg>
              </div>
              <div style={{ color: "#ffffff", fontFamily: "'Montserrat Black','Arial Black',sans-serif", fontWeight: 900, fontSize: 15, letterSpacing: 2 }}>SHARE</div>
            </div>
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
