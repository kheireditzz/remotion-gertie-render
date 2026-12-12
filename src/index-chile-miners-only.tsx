import React from "react";
import { registerRoot } from "remotion";
import { Composition } from "remotion";
import { ChileMinersEasy } from "./videos/chile-miners-easy/ChileMinersEasy";
import { FPS, TOTAL } from "./videos/chile-miners-easy/story";
export const RemotionRoot: React.FC = () => (
  <Composition id="ChileMinersEasy" component={ChileMinersEasy} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />
);
registerRoot(RemotionRoot);
