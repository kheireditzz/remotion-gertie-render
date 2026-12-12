import React from "react";
// Entry Video 148 poon-lim — HANYA komposisi PoonLimEasy (1080x1920, 30fps).
import { registerRoot } from "remotion";
import { Composition } from "remotion";
import { PoonLimEasy } from "./videos/poon-lim-easy/PoonLimEasy";
import { FPS, TOTAL } from "./videos/poon-lim-easy/story";
export const RemotionRoot: React.FC = () => (
  <Composition id="PoonLimEasy" component={PoonLimEasy} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />
);
registerRoot(RemotionRoot);
