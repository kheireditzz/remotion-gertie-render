import React from "react";
// Entry Video 138 arunima-everest — HANYA komposisi ArunimaEverestEasy (1080x1920, 30fps).
import { registerRoot } from "remotion";
import { Composition } from "remotion";
import { ArunimaEverestEasy } from "./videos/arunima-everest-easy/ArunimaEverestEasy";
import { FPS, TOTAL } from "./videos/arunima-everest-easy/story";
export const RemotionRoot: React.FC = () => (
  <Composition id="ArunimaEverestEasy" component={ArunimaEverestEasy} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />
);
registerRoot(RemotionRoot);
