// "How One Cart Stopped an Entire Army" — Video 113 (Ricks Clips).
// EASY-RENDER version (CartStoppedArmyEasy, 1080x1920, 30 fps, 2312 frames = 77.06 s).
// Battle of Sudoměř, 25 Mar 1420, Bohemia: 400 Hussites + 12 chained war wagons
// on a narrow dam between two ponds hold off ~2,000 royalist heavy cavalry.
// Jan Žižka never lost a battle; houfnice -> the English word "howitzer".
// Raka (Hussite wagon crew) + Tommy (sceptical senior) debate the fact.
// TEMPLATE UPGRADE (standar wajib — pola terverifikasi Video 98):
// ACES tone mapping + MSAA 4 + GTAO (N8AO) + shadow map 4096 + PMREM environment
// from the sky. Post chain: InkPass (world ink lines, own pass) -> [GTAO -> ACES
// tone mapping + colour grade], MSAA 4.
// One dam world (world.ts) posed per frame from the story timeline (story.ts).
// Place changes crossfade by stacking a second canvas for the fade frames; no flash
// in this video (no explosion, no lightning — the houfnice fires, the truck passes).
// NO VISUAL END CARD (Kondo 6 Des 2026 ~03:59 WIB): no Subscribe button, no
// Like/Share icons, no bell, no CTA text on screen — the subscribe+like+share
// call is VOICE ONLY, the last line of the script over the closing scene (S18),
// then a plain fade out.
// AUDIO: the composition carries NO <Audio> tag (template pattern —
// AncientJarEasy has none either). The GitHub stitch job muxes
// audio-cart-stopped-army/mix.wav over the silent video track.
import React, { useMemo } from "react";
import type { PerspectiveCamera } from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer, N8AO, DepthOfField, Bloom } from "@react-three/postprocessing";
import { ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { World } from "./world";
import { InkPass, noInkFallback } from "./ink";
import { GradeEffect, GRADES, GRADE_STRENGTH, gradeFor } from "./grade";
import { TOTAL, FLASHES, flashAt, SHOTS, layersAt, camAt, lightAt, fadeAt } from "./story";

export const CART_STOPPED_ARMY_FRAMES = TOTAL;

const Inner: React.FC<{ id: number; frame: number }> = ({ id, frame }) => {
  const gf = useCurrentFrame(); // frame GLOBAL (untuk dawn blend) — beda dari `frame` (frame layer, bisa beku saat dissolve)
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
    // BLOOM per light: threshold 1.0 so only HDR-bright sources glow
    // (sun disc 6.0/4.4/2.4, houfnice flash); strength day 0.15 / golden 0.2.
    // Light is constant inside a shot (lightAt changes only on cuts), so the
    // mid-frame light is the shot's light; the memo is keyed on [fx, id].
    const bloomLight = lightAt(Math.floor((s.a + s.b) / 2));
    const bloomI = { day: 0.15, golden: 0.2, night: 0.35, silver: 0.35 }[bloomLight];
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
  world.update(id, frame, cam, scene, gf);
  world.applySkyEnvironment(gl, scene, SHOTS[id - 1].light); // cahaya per-SHOT (bukan lightAt(frame): frame layer bisa beku di luar range shotnya saat dissolve); cached by key, regenerates only on change
  noInkFallback(world.root);
  gradeFor(fx.grade, SHOTS[id - 1].light); // grade per-SHOT (lapisan dissolve tetap memakai gradenya sendiri — GradeEffect milik tiap Inner, tidak dishare)
  return (
    <>
      <primitive object={world.root} dispose={null} />
      {post}
    </>
  );
};

const ShotView: React.FC<{ id: number; alpha: number; frame: number }> = ({ id, alpha, frame }) => (
  <AbsoluteFill style={{ opacity: alpha }}>
    <ThreeCanvas width={1080} height={1920} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }}
      camera={{ fov: 40, near: 0.2, far: 1500 }}>
      <Inner id={id} frame={frame} />
    </ThreeCanvas>
  </AbsoluteFill>
);

export const CartStoppedArmyEasy: React.FC = () => {
  const f = useCurrentFrame();
  const flash = flashAt(f);
  const fade = fadeAt(f);
  void FLASHES; // flash start frames live in story.ts (FLASHES) — flashAt(f) reads them
  return (
    <AbsoluteFill style={{ background: "#cfe3f2" }}>
      {layersAt(f).map((l, i) => <ShotView key={i ? "over" : "base"} id={l.id} alpha={l.alpha} frame={l.frame} />)}
      {flash > 0 && <AbsoluteFill style={{ background: "#ffffff", opacity: flash }} />}
      {fade > 0 && <AbsoluteFill style={{ background: "#000000", opacity: fade }} />}
    </AbsoluteFill>
  );
};
