import React from "react";
// Entry Video 151 zombie-ant-fungus — HANYA komposisi ZombieAntFungusEasy (1080x1920, 30fps).
import { registerRoot } from "remotion";
import { Composition } from "remotion";
import { ZombieAntFungusEasy } from "./videos/zombie-ant-fungus-easy/ZombieAntFungusEasy";
import { FPS, TOTAL } from "./videos/zombie-ant-fungus-easy/story";
export const RemotionRoot: React.FC = () => (
  <Composition id="ZombieAntFungusEasy" component={ZombieAntFungusEasy} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />
);
registerRoot(RemotionRoot);
