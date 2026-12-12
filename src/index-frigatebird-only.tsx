import React from "react";
// Entry Video 155 frigatebird — HANYA komposisi FrigatebirdEasy (1080x1920, 30fps).
import { registerRoot } from "remotion";
import { Composition } from "remotion";
import { FrigatebirdEasy } from "./videos/frigatebird-easy/FrigatebirdEasy";
import { FPS, TOTAL } from "./videos/frigatebird-easy/story";
export const RemotionRoot: React.FC = () => (
  <Composition id="FrigatebirdEasy" component={FrigatebirdEasy} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />
);
registerRoot(RemotionRoot);
