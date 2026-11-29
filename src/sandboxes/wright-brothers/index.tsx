import React from "react";
import { Composition, registerRoot } from "remotion";
import { WrightShort } from "../../videos/wright-brothers/Wright";
import { FPS, TOTAL } from "../../videos/wright-brothers/story";

const WrightRoot: React.FC = () => (
  <>
    <Composition
      id="WrightShort"
      component={WrightShort}
      durationInFrames={TOTAL}
      fps={FPS}
      width={1080}
      height={1920}
    />
  </>
);

registerRoot(WrightRoot);
