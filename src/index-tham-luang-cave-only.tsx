import React from "react";
import { registerRoot } from "remotion";
import { Composition } from "remotion";
import { ThamLuangCaveEasy } from "./videos/tham-luang-cave-easy/ThamLuangCaveEasy";
import { FPS, TOTAL } from "./videos/tham-luang-cave-easy/story";
export const RemotionRoot: React.FC = () => (
  <Composition id="ThamLuangCaveEasy" component={ThamLuangCaveEasy} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />
);
registerRoot(RemotionRoot);
