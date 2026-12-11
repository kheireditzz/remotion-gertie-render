// Entry Video 132 ship-two-centuries — HANYA komposisi ShipTwoCenturiesEasy
// (1080x1920, 30fps). TANPA upload / trigger render dari entry ini tanpa
// perintah koordinator.
import { registerRoot } from "remotion";
import { Composition } from "remotion";
import { ShipTwoCenturiesEasy } from "./videos/ship-two-centuries-easy/ShipTwoCenturiesEasy";
import { FPS, TOTAL } from "./videos/ship-two-centuries-easy/story";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="ShipTwoCenturiesEasy"
        component={ShipTwoCenturiesEasy}
        durationInFrames={TOTAL}
        fps={FPS}
        width={1080}
        height={1920}
      />
    </>
  );
};

registerRoot(RemotionRoot);
