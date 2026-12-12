import React from "react";
// Entry Video 143 platypus — HANYA komposisi PlatypusEasy (1080x1920, 30fps).
import { registerRoot } from "remotion";
import { Composition } from "remotion";
import { PlatypusEasy } from "./videos/platypus-easy/PlatypusEasy";
import { FPS, TOTAL } from "./videos/platypus-easy/story";
export const RemotionRoot: React.FC = () => (
  <Composition id="PlatypusEasy" component={PlatypusEasy} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />
);
registerRoot(RemotionRoot);
