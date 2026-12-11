// Entry KHUSUS TEST snake-venom-man — HANYA komposisi SnakeVenomManTestEasy
// (1080x1920, 30fps, 2043 frame = 68,07 dtk). TEST: jangan render penuh/upload
// dari entry ini tanpa perintah berikutnya.
import { registerRoot } from "remotion";
import { Composition } from "remotion";
import { SnakeVenomManTestEasy } from "./videos/snake-venom-man-test-easy/SnakeVenomManTestEasy";
import { FPS, TOTAL } from "./videos/snake-venom-man-test-easy/story";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="SnakeVenomManTestEasy"
        component={SnakeVenomManTestEasy}
        durationInFrames={TOTAL}
        fps={FPS}
        width={1080}
        height={1920}
      />
    </>
  );
};

registerRoot(RemotionRoot);
