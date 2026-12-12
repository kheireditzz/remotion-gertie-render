import React from "react";
// Entry Video 145 kon-tiki — HANYA komposisi KonTikiEasy (1080x1920, 30fps).
import { registerRoot } from "remotion";
import { Composition } from "remotion";
import { KonTikiEasy } from "./videos/kon-tiki-easy/KonTikiEasy";
import { FPS, TOTAL } from "./videos/kon-tiki-easy/story";
export const RemotionRoot: React.FC = () => (
  <Composition id="KonTikiEasy" component={KonTikiEasy} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />
);
registerRoot(RemotionRoot);
