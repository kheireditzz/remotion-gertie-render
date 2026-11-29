// Sandbox entry for St. Helens stills only: registers ONLY the StHelensShort composition,
// so stills render without bundling the whole Root (and without touching src/Root.tsx).
import React from "react";
import { Composition, registerRoot } from "remotion";
import { StHelensShort } from "../../videos/st-helens/StHelens";
import { FPS, TOTAL } from "../../videos/st-helens/story";

const StHelensRoot: React.FC = () => (
  <Composition
    id="StHelensShort"
    component={StHelensShort}
    durationInFrames={TOTAL}
    fps={FPS}
    width={1080}
    height={1920}
  />
);

registerRoot(StHelensRoot);
