// "He Survived 47 Days at Sea, Then Two Years in a Prison Camp." — LONG version (ZamperiniLong, 1920x1080, 30 fps).
// Louis Zamperini, 1936-1945: the Olympic runner who became a B-24 bombardier,
// survived 47 days adrift on a raft in the Pacific, then two years as a POW
// (Kwajalein, Ofuna, Omori, Naoetsu) under the guard the prisoners called the Bird —
// and came home unbroken.
// EASY-RENDER version (copied from NasseriAirportLong): NO lens blur / DOF, NO bloom, MSAA 0,
// shadow map 1024, no Kenney kit loading.
// Post chain: InkPass (world ink lines, own pass) -> [NEUTRAL tone mapping + colour grade], MSAA 0.
// One three.js world (world.ts) posed per frame from the story timeline (story.ts).
// Place changes crossfade by stacking a second canvas for the fade frames; the hook ends on a 4-frame white flash.
// 16:9 LANDSCAPE: ThreeCanvas 1920x1080, cameras framed wide (Berlin stadium, Funafuti airfield, the Pacific raft, Kwajalein beach, the POW camps, the homecoming street, the torch track).
import React, { useMemo } from "react";
import type { PerspectiveCamera } from "three";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { World } from "./world";
import { InkPass, noInkFallback } from "./ink";
import { GradeEffect, GRADES, GRADE_STRENGTH, gradeFor } from "./grade";
import { TOTAL, FLASH_AT, SHOTS, layersAt, ENDCARD_START } from "./story";

export const ZAMPERINI_LONG_FRAMES = TOTAL;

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
    <ThreeCanvas width={1920} height={1080} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }}
      camera={{ fov: 40, near: 0.2, far: 1500 }}>
      <Inner id={id} />
    </ThreeCanvas>
  </AbsoluteFill>
);

export const ZamperiniLong: React.FC = () => {
  const f = useCurrentFrame();
  const flash = f >= FLASH_AT && f < FLASH_AT + 4 ? [1, 0.75, 0.45, 0.2][f - FLASH_AT] : 0;
  // ---- end card CTA (skill "End Card CTA — Semua Video, Long dan Short"): last 5 s,
  // VISUAL ONLY, no new voice, existing music keeps playing. Red Subscribe button +
  // Like (thumbs-up) + Share (arrow) + Bell (Long) + one short text line. The panel sits
  // in the upper 2/3 so the burned-in word-by-word subtitle (bottom-centre) stays clear.
  const endU = f >= ENDCARD_START
    ? interpolate(f, [ENDCARD_START, ENDCARD_START + 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    : 0;
  const bellSwing = endU > 0 ? Math.sin(((f - ENDCARD_START) / 30) * Math.PI * 2) * 7 : 0;
  return (
    <AbsoluteFill style={{ background: "#cfe3f2" }}>
      {layersAt(f).map((l, i) => <ShotView key={i ? "over" : "base"} id={l.id} alpha={l.alpha} />)}
      {flash > 0 && <AbsoluteFill style={{ background: "#ffffff", opacity: flash }} />}
      {endU > 0 && (
        <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", pointerEvents: "none" }}>
          <div style={{
            marginTop: 168, width: 1160, padding: "34px 40px 30px", borderRadius: 28,
            background: "rgba(18,14,10,0.78)", border: "4px solid #fff8e7",
            display: "flex", flexDirection: "column", alignItems: "center", gap: 26,
            opacity: endU, transform: `translateY(${(1 - endU) * 24}px)`,
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 34 }}>
              <div style={{
                background: "#ff0000", color: "#ffffff", borderRadius: 16, padding: "16px 46px",
                fontFamily: "'Montserrat Black','Arial Black',sans-serif", fontWeight: 900,
                fontSize: 62, letterSpacing: 2, lineHeight: 1,
              }}>SUBSCRIBE</div>
              <svg width="96" height="96" viewBox="0 0 24 24" style={{ transform: `rotate(${bellSwing}deg)` }}>
                <path fill="#ffd23e" d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.63-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.64 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z" />
              </svg>
            </div>
            <div style={{ display: "flex", alignItems: "flex-start", gap: 64 }}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
                <div style={{ width: 108, height: 108, borderRadius: "50%", background: "#2f7de1", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <svg width="62" height="62" viewBox="0 0 24 24"><path fill="#ffffff" d="M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z" /></svg>
                </div>
                <div style={{ color: "#ffffff", fontFamily: "'Montserrat Black','Arial Black',sans-serif", fontWeight: 900, fontSize: 26, letterSpacing: 2 }}>LIKE</div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
                <div style={{ width: 108, height: 108, borderRadius: "50%", background: "#2fae5f", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <svg width="62" height="62" viewBox="0 0 24 24"><path fill="#ffffff" d="M12 2l6 6h-3.5v5.5h-5V8H6l6-6zM5 17h14v3H5v-3z" /></svg>
                </div>
                <div style={{ color: "#ffffff", fontFamily: "'Montserrat Black','Arial Black',sans-serif", fontWeight: 900, fontSize: 26, letterSpacing: 2 }}>SHARE</div>
              </div>
            </div>
            <div style={{
              color: "#ffffff", fontFamily: "'Montserrat Black','Arial Black',sans-serif",
              fontWeight: 900, fontSize: 42, letterSpacing: 1, lineHeight: 1.1, textAlign: "center",
            }}>Subscribe • Like • Share • Ring the Bell</div>
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
