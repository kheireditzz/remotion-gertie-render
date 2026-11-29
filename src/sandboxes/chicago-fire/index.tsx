// Sandbox entry for the Chicago short: registers ONLY ChicagoShort, so stills can be rendered
// without bundling every other composition in src/Root.tsx.
// Usage: BRIDGE_ENTRY=src/sandboxes/chicago-fire/index.tsx node scripts/stills-chicago-fire.mjs out/chicago-fire/x_ <frames> 0.5
import { registerRoot } from "remotion";
import React from "react";
import { Composition } from "remotion";
import { ChicagoShort } from "../../videos/chicago-fire/Chicago";
import { FPS, TOTAL } from "../../videos/chicago-fire/story";

const ChicagoRoot: React.FC = () => (
  <Composition
    id="ChicagoShort"
    component={ChicagoShort}
    durationInFrames={TOTAL}
    fps={FPS}
    width={1080}
    height={1920}
  />
);

registerRoot(ChicagoRoot);
