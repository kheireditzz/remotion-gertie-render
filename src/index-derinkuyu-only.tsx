import React from "react";
// Entry Video 159 derinkuyu — HANYA komposisi DerinkuyuEasy (1080x1920, 30fps).
import { registerRoot } from "remotion";
import { Composition } from "remotion";
import { DerinkuyuEasy } from "./videos/derinkuyu-easy/DerinkuyuEasy";
import { FPS, TOTAL } from "./videos/derinkuyu-easy/story";
export const RemotionRoot: React.FC = () => (
  <Composition id="DerinkuyuEasy" component={DerinkuyuEasy} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />
);
registerRoot(RemotionRoot);
