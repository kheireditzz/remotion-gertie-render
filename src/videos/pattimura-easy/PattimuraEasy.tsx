// "Seorang Sersan Biasa yang Menyerbu Benteng Belanda." —
// EASY-RENDER version (PattimuraEasy, 720x1280, 30 fps, 1957 frames).
// Simplified from Apollo13Short: no Kenney kit loading.
// FILM LOOK (Kondo 5 Des 2026): subtle DepthOfField (subject sharp, background
// soft — focus = the camera look point, worldFocusRange 3 m) + Bloom
// (threshold 1.0 — only the sun/lamps/fire glow; strength per light: day 0.15,
// golden 0.2, night 0.5, silver 0.35 — Kondo 5 Des 2026 ~03:57 WIB "LEBIH
// TERANG DAN BAGUS"). Chain: InkPass -> GTAO -> DOF -> Bloom -> ACES -> grade.
// TEMPLATE UPGRADE (5 Des 2026, standar wajib — pola terverifikasi Video 75):
// ACES tone mapping + MSAA 4 + GTAO (N8AO) + shadow map 4096 + PMREM environment
// from the sky. Post chain: InkPass (world ink lines, own pass) -> [GTAO -> ACES
// tone mapping + colour grade], MSAA 4.
// One three.js world (world.ts) posed per frame from the story timeline (story.ts).
// Place changes crossfade by stacking a second canvas for the fade frames; there
// is no white flash in this video (no explosion, no lightning).
import React, { useMemo } from "react";
import type { PerspectiveCamera } from "three";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer, N8AO, DepthOfField, Bloom } from "@react-three/postprocessing";
import { ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { World } from "./world";
import { InkPass, noInkFallback } from "./ink";
import { GradeEffect, GRADES, GRADE_STRENGTH, gradeFor } from "./grade";
import { TOTAL, FLASHES, flashAt, SHOTS, layersAt, ENDCARD_START, camAt, lightAt } from "./story";

export const PATTIMURA_EASY_FRAMES = TOTAL;

const Inner: React.FC<{ id: number }> = ({ id }) => {
  const f = useCurrentFrame();
  const { camera, scene, gl } = useThree();
  const world = useMemo(() => new World(), []);
  const fx = useMemo(() => ({
    ink: new InkPass(scene, camera as PerspectiveCamera),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.ACES_FILMIC }),
    grade: new GradeEffect(GRADES.day, GRADE_STRENGTH.day),
  }), [camera, scene]);
  const post = useMemo(() => {
    // DOF focus: FIXED per shot (mid-shot camera->look distance). The
    // DepthOfField effect is RECREATED when worldFocusDistance changes, so a
    // per-frame value would rebuild it every frame. The creep inside a shot
    // moves the distance by ~1-3 m, inside worldFocusRange 3.
    const s = SHOTS[id - 1];
    const mid = camAt(id, Math.floor((s.a + s.b) / 2));
    const fd = Math.hypot(mid.pos[0] - mid.look[0], mid.pos[1] - mid.look[1], mid.pos[2] - mid.look[2]);
    // BLOOM per light (Kondo 5 Des 2026 ~03:57 WIB): threshold 1.0 so only
    // HDR-bright sources glow (sun disc 6.0/4.4/2.4, ember, torch flames);
    // strength day 0.15 / golden 0.2 / night 0.5 / silver 0.35. Light is
    // constant inside a shot (lightAt changes only on cuts), so the mid-frame
    // light is the shot's light; the memo is keyed on [fx, id].
    const bloomLight = lightAt(Math.floor((s.a + s.b) / 2));
    const bloomI = { day: 0.15, golden: 0.2, night: 0.5, silver: 0.35 }[bloomLight];
    return (
    <EffectComposer multisampling={4}>
      <primitive object={fx.ink} dispose={null} />
      <N8AO quality="performance" intensity={1} aoRadius={2} distanceFalloff={1} />
      <DepthOfField worldFocusDistance={fd} worldFocusRange={3} focalLength={0.05} bokehScale={1.5} />
      <Bloom mipmapBlur intensity={bloomI} luminanceThreshold={1.0} luminanceSmoothing={0.1} />
      <primitive object={fx.tone} dispose={null} />
      <primitive object={fx.grade} dispose={null} />
    </EffectComposer>
    );
  }, [fx, id]);
  const cam = camera as PerspectiveCamera;
  world.update(id, f, cam, scene);
  world.applySkyEnvironment(gl, scene, lightAt(f)); // per-frame light (S5b night, S8b/S8c silver); cached by key, regenerates only on change
  noInkFallback(world.root);
  gradeFor(fx.grade, lightAt(f));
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

export const PattimuraEasy: React.FC = () => {
  const f = useCurrentFrame();
  const flash = flashAt(f);
  void FLASHES; // flash start frames live in story.ts (FLASHES) — flashAt(f) reads them
  // 3-VIDEO peephole (S5b f946-1021, the ambush wait): the viewer spies on the
  // hidden fighters through a circular opening in the dark jungle — the circle
  // slowly grows (a slow zoom inside the peephole) over the 2.5 s shot. No
  // brass ring: there is no door in a jungle, the dark foliage is the frame.
  // The subtitle is burned on top afterwards, so it stays readable.
  const peepholeR = f >= 946 && f < 1021
    ? interpolate(f, [946, 1021], [34, 42], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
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
      {peepholeR > 0 && (
        <AbsoluteFill
          style={{
            background: `radial-gradient(circle at 50% 45%, transparent 0%, transparent ${peepholeR}%, rgba(3,7,14,0.85) ${peepholeR + 13}%, rgba(2,5,11,0.96) 100%)`,
            pointerEvents: "none",
          }}
        />
      )}
      {endU > 0 && (
        <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", pointerEvents: "none" }}>
          <div style={{
            marginTop: 200, width: 560, padding: "26px 28px 24px", borderRadius: 24,
            background: "rgba(18,14,10,0.78)", border: "4px solid #fff8e7",
            display: "flex", flexDirection: "column", alignItems: "center", gap: 22,
            opacity: endU, transform: `translateY(${(1 - endU) * 24}px)`,
          }}>
            <div style={{
              background: "#ff0000", color: "#ffffff", borderRadius: 14, padding: "14px 40px",
              fontFamily: "'Montserrat Black','Arial Black',sans-serif", fontWeight: 900,
              fontSize: 44, letterSpacing: 2, lineHeight: 1,
            }}>SUBSCRIBE</div>
            <div style={{ display: "flex", alignItems: "flex-start", gap: 56 }}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
                <div style={{ width: 92, height: 92, borderRadius: "50%", background: "#2f7de1", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <svg width="52" height="52" viewBox="0 0 24 24"><path fill="#ffffff" d="M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z" /></svg>
                </div>
                <div style={{ color: "#ffffff", fontFamily: "'Montserrat Black','Arial Black',sans-serif", fontWeight: 900, fontSize: 22, letterSpacing: 2 }}>LIKE</div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
                <div style={{ width: 92, height: 92, borderRadius: "50%", background: "#2fae5f", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <svg width="52" height="52" viewBox="0 0 24 24"><path fill="#ffffff" d="M12 2l6 6h-3.5v5.5h-5V8H6l6-6zM5 17h14v3H5v-3z" /></svg>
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
