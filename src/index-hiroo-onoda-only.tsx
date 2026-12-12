import React from "react";
// Entry Video 140 hiroo-onoda — HANYA komposisi HirooOnodaEasy (1080x1920, 30fps).
import { registerRoot } from "remotion";
import { Composition } from "remotion";
import { HirooOnodaEasy } from "./videos/hiroo-onoda-easy/HirooOnodaEasy";
import { FPS, TOTAL } from "./videos/hiroo-onoda-easy/story";
export const RemotionRoot: React.FC = () => (
  <Composition id="HirooOnodaEasy" component={HirooOnodaEasy} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />
);
registerRoot(RemotionRoot);
