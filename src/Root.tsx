import React from "react";
import { Composition } from "remotion";
import { BridgeShort } from "./videos/bridge/Bridge";
import { FPS, TOTAL } from "./videos/bridge/story";
import { MolassesShort } from "./videos/molasses/Molasses";
import { FPS as MFPS, TOTAL as MTOTAL } from "./videos/molasses/story";
import { MolassesVertical } from "./videos/molasses-vertical/Molasses";
import { FPS as VFPS, TOTAL as VTOTAL } from "./videos/molasses-vertical/story";
import { GertieShort } from "./videos/gertie/Gertie";
import { FPS as GFPS, TOTAL as GTOTAL } from "./videos/gertie/story";
import { StHelensShort } from "./videos/st-helens/StHelens";
import { FPS as SFPS, TOTAL as STOTAL } from "./videos/st-helens/story";
import { WrightShort } from "./videos/wright-brothers/Wright";
import { FPS as WFPS, TOTAL as WTOTAL } from "./videos/wright-brothers/story";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="BridgeShort"
        component={BridgeShort}
        durationInFrames={TOTAL}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="MolassesShort"
        component={MolassesShort}
        durationInFrames={MTOTAL}
        fps={MFPS}
        width={1920}
        height={1080}
      />
      {/* MolassesVertical: 9:16 version for YouTube Shorts (1080x1920, 30 fps, same 8734 frames, same voice
          and mix). Cameras reframed for vertical in src/videos/molasses-vertical/story.ts — NOT a crop.
          Delivered as 3 episodes: Ep1 f 0-2985, Ep2 f 2986-5865, Ep3 f 5866-8733. */}
      <Composition
        id="GertieShort"
        component={GertieShort}
        durationInFrames={GTOTAL}
        fps={GFPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="StHelensShort"
        component={StHelensShort}
        durationInFrames={STOTAL}
        fps={SFPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="WrightShort"
        component={WrightShort}
        durationInFrames={WTOTAL}
        fps={WFPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="MolassesVertical"
        component={MolassesVertical}
        durationInFrames={VTOTAL}
        fps={VFPS}
        width={1080}
        height={1920}
      />
      {/* NOTE: 1920x1080 native (no --scale): Remotion 4.0.547 passes the unrounded product
          (1080*1.3333 = 1439.964) to stitchFramesToVideo, which rejects non-integers — so a 2K
          target would need a native 2560x1440 composition instead. Same 16:9 framing; the post
          chain scales pixel params with output size, so the look matches. */}
    </>
  );
};
