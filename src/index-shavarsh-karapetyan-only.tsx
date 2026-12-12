import React from "react";
// Entry Video 147 shavarsh-karapetyan — HANYA komposisi ShavarshKarapetyanEasy (1080x1920, 30fps).
import { registerRoot } from "remotion";
import { Composition } from "remotion";
import { ShavarshKarapetyanEasy } from "./videos/shavarsh-karapetyan-easy/ShavarshKarapetyanEasy";
import { FPS, TOTAL } from "./videos/shavarsh-karapetyan-easy/story";
export const RemotionRoot: React.FC = () => (
  <Composition id="ShavarshKarapetyanEasy" component={ShavarshKarapetyanEasy} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />
);
registerRoot(RemotionRoot);
