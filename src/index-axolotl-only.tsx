import React from "react";
// Entry Video 149 axolotl — HANYA komposisi AxolotlEasy (1080x1920, 30fps).
import { registerRoot } from "remotion";
import { Composition } from "remotion";
import { AxolotlEasy } from "./videos/axolotl-easy/AxolotlEasy";
import { FPS, TOTAL } from "./videos/axolotl-easy/story";
export const RemotionRoot: React.FC = () => (
  <Composition id="AxolotlEasy" component={AxolotlEasy} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />
);
registerRoot(RemotionRoot);
