// Sandbox entry for Hudson stills only: registers ONLY HudsonShort (1080x1920, 30 fps, 2318 frames).
// Used with BRIDGE_ENTRY=src/sandboxes/hudson/index.tsx node scripts/stills-hudson.mjs
// so the main Root.tsx (owned by the coordinator) is never touched.
import React from "react";
import { Composition } from "remotion";
import { registerRoot } from "remotion";
import { HudsonShort } from "../../videos/hudson/Hudson";
import { FPS, TOTAL } from "../../videos/hudson/story";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="HudsonShort"
      component={HudsonShort}
      durationInFrames={TOTAL}
      fps={FPS}
      width={1080}
      height={1920}
    />
  );
};

registerRoot(RemotionRoot);
