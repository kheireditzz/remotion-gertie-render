// "The fastest gun in the West had one rule: never draw first." — EASY-RENDER
// version (SlowEddieEasy, 720x1280, 30 fps, 1673 frames). Our version of the
// Ricks Clips Short "Why the Second Draw Always Wins" — same beats, same shots,
// our stickman characters, our 3D Western town, our voice (Briggs 120).
// Simplified from Apollo13Short: NO lens blur / DOF, NO bloom, MSAA 0, shadow map 1024, no Kenney kit loading.
// Post chain: InkPass (world ink lines, own pass) -> [NEUTRAL tone mapping + colour grade], MSAA 0.
// One three.js world (world.ts) posed per frame from the story timeline (story.ts).
// Place changes are HARD CUTS (reference style); no crossfade. The S11 long POV
// looks down the street through a circular opening, like a gun barrel — a
// barrel-vignette overlay (radial gradient + metal ring) is drawn on top for
// f 1455-1516 only.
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
import { TOTAL, FLASHES, flashAt, SHOTS, layersAt, ENDCARD_START } from "./story";

export const SLOW_EDDIE_EASY_FRAMES = TOTAL;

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

export const SlowEddieEasy: React.FC = () => {
  const f = useCurrentFrame();
  const flash = flashAt(f);
  void FLASHES; // flash start frames live in story.ts (FLASHES) — flashAt(f) reads them
  // ---- barrel vignette (S11, f 1455-1516): the long POV down the street is
  // seen through a circular opening, like a gun barrel. Radial dark mask +
  // a metal ring; fades in/out over 8 f at the shot edges.
  const barrelU = f >= 1455 && f < 1516
    ? interpolate(f, [1455, 1463, 1508, 1516], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    : 0;
  // ---- end card CTA (skill "End Card CTA — Semua Video, Long dan Short"): last 5 s,
  // VISUAL ONLY, no new voice, existing music keeps playing. Red Subscribe button +
  // Like (thumbs-up) + Share (arrow) + one short text line. NO bell (Long only).
  // Vertical adaptation of LustigLong's end card: the panel sits in the upper 2/3
  // so the burned-in word-by-word subtitle (bottom-centre) stays clear.
  const endU = f >= ENDCARD_START
    ? interpolate(f, [ENDCARD_START, ENDCARD_START + 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    : 0;
  return (
    <AbsoluteFill style={{ background: "#cfe3f2" }}>
      {layersAt(f).map((l, i) => <ShotView key={i ? "over" : "base"} id={l.id} alpha={l.alpha} />)}
      {flash > 0 && <AbsoluteFill style={{ background: "#ffffff", opacity: flash }} />}
      {barrelU > 0 && (
        <AbsoluteFill style={{ pointerEvents: "none", opacity: barrelU }}>
          <div style={{
            position: "absolute", inset: 0,
            // v2: ELIPS (bukan lingkaran) — lingkaran di frame 9:16 (720x1280)
            // menyisakan ±40% frame hitam pekat di atas-bawah (QA v1: "lingkaran
            // TERLALU BESAR"). Elips 46%x46% = bukaan 662x1178 px — hitam hanya
            // di sudut-sudut (~25% luas frame), penantang di tengah terbaca.
            // v2 stills: stop warna "transparent 0 46%" SALAH — 46% dihitung
            // dari TEPI elips (46% x 46%), jadi bukaan cuma ~300x500 px.
            // Sekarang "transparent 0 88%": bukaan ~580x1030 px, hitam hanya
            // di tepi/sudut (cincin laras tetap di tepi elips).
            background: "radial-gradient(ellipse 46% 46% at 50% 50%, transparent 0 88%, rgba(8,6,5,0.97) 100%)",
          }} />
          <div style={{
            position: "absolute", left: "50%", top: "50%", width: 660, height: 1180,
            transform: "translate(-50%, -50%)", borderRadius: "50%",
            border: "12px solid #2a2a30", boxShadow: "0 0 0 4px #6a6a72, inset 0 0 40px rgba(0,0,0,0.6)",
          }} />
        </AbsoluteFill>
      )}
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
