import React from "react";
import { Composition, registerRoot } from "remotion";
import { TsunamiEasy, TSUNAMI_EASY_FRAMES } from "./videos/tsunami-easy/TsunamiEasy";

const TsunamiRoot: React.FC = () => (
  <Composition
    id="TsunamiEasy"
    component={TsunamiEasy}
    durationInFrames={TSUNAMI_EASY_FRAMES}
    fps={30}
    width={720}
    height={1280}
  />
);

registerRoot(TsunamiRoot);
