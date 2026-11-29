import React from "react";
import { Composition } from "remotion";
import { HindenburgShort } from "../../videos/hindenburg/Hindenburg";
import { FPS, TOTAL } from "../../videos/hindenburg/story";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="HindenburgShort"
        component={HindenburgShort}
        durationInFrames={TOTAL}
        fps={FPS}
        width={1080}
        height={1920}
      />
    </>
  );
};

import { registerRoot } from "remotion";
registerRoot(RemotionRoot);
