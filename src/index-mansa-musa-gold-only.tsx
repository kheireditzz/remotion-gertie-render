// Entry Video 134 mansa-musa-gold — HANYA komposisi MansaMusaGoldEasy
// (1080x1920, 30fps).
import { registerRoot } from "remotion";
import { Composition } from "remotion";
import { MansaMusaGoldEasy } from "./videos/mansa-musa-gold-easy/MansaMusaGoldEasy";
import { FPS, TOTAL } from "./videos/mansa-musa-gold-easy/story";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="MansaMusaGoldEasy"
        component={MansaMusaGoldEasy}
        durationInFrames={TOTAL}
        fps={FPS}
        width={1080}
        height={1920}
      />
    </>
  );
};

registerRoot(RemotionRoot);
