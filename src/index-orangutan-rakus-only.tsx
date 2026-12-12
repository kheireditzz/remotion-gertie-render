import React from "react";
// Entry Video 135 orangutan-rakus — HANYA komposisi OrangutanRakusEasy (1080x1920, 30fps).
import { registerRoot } from "remotion";
import { Composition } from "remotion";
import { OrangutanRakusEasy } from "./videos/orangutan-rakus-easy/OrangutanRakusEasy";
import { FPS, TOTAL } from "./videos/orangutan-rakus-easy/story";
export const RemotionRoot: React.FC = () => (
  <Composition id="OrangutanRakusEasy" component={OrangutanRakusEasy} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />
);
registerRoot(RemotionRoot);
