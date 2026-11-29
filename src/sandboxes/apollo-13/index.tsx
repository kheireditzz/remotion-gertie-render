// Sandbox entry for the Apollo 13 short only: registers just Apollo13Short (1080x1920, 30 fps,
// 2436 frames) so stills can render without the main Root.tsx. Used with:
//   BRIDGE_ENTRY=src/sandboxes/apollo-13/index.tsx node scripts/stills-apollo-13.mjs out/apollo-13/x_ <frames> 0.5
import React from "react";
import { Composition, registerRoot } from "remotion";
import { Apollo13Short } from "../../videos/apollo-13/Apollo13";
import { FPS, TOTAL } from "../../videos/apollo-13/story";

const Apollo13Root: React.FC = () => {
  return (
    <>
      <Composition
        id="Apollo13Short"
        component={Apollo13Short}
        durationInFrames={TOTAL}
        fps={FPS}
        width={1080}
        height={1920}
      />
    </>
  );
};

registerRoot(Apollo13Root);
