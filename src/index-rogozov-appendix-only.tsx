import React from "react";
import { registerRoot } from "remotion";
import { Composition } from "remotion";
import { RogozovAppendixEasy } from "./videos/rogozov-appendix-easy/RogozovAppendixEasy";
import { FPS, TOTAL } from "./videos/rogozov-appendix-easy/story";
export const RemotionRoot: React.FC = () => (
  <Composition id="RogozovAppendixEasy" component={RogozovAppendixEasy} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />
);
registerRoot(RemotionRoot);
