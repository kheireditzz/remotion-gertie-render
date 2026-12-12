import React from "react";
// Entry Video 161 brinicle — HANYA komposisi BrinicleEasy (1080x1920, 30fps).
import { registerRoot } from "remotion";
import { Composition } from "remotion";
import { BrinicleEasy } from "./videos/brinicle-easy/BrinicleEasy";
import { FPS, TOTAL } from "./videos/brinicle-easy/story";
export const RemotionRoot: React.FC = () => (
  <Composition id="BrinicleEasy" component={BrinicleEasy} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />
);
registerRoot(RemotionRoot);
