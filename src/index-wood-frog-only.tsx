import React from "react";
// Entry Video 142 wood-frog — HANYA komposisi WoodFrogEasy (1080x1920, 30fps).
import { registerRoot } from "remotion";
import { Composition } from "remotion";
import { WoodFrogEasy } from "./videos/wood-frog-easy/WoodFrogEasy";
import { FPS, TOTAL } from "./videos/wood-frog-easy/story";
export const RemotionRoot: React.FC = () => (
  <Composition id="WoodFrogEasy" component={WoodFrogEasy} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />
);
registerRoot(RemotionRoot);
