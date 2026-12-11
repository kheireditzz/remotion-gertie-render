// Entry KHUSUS Video 128 — HANYA ChainsawChildbirthEasy (1080x1920, 30fps, 2122 frame).
// Dipakai workflow chainsaw-childbirth-easy.yml — BUKAN Root.tsx.
import { registerRoot } from "remotion";
import { Composition } from "remotion";
import { ChainsawChildbirthEasy } from "./videos/chainsaw-childbirth-easy/ChainsawChildbirthEasy";
import { FPS, TOTAL } from "./videos/chainsaw-childbirth-easy/story";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="ChainsawChildbirthEasy" component={ChainsawChildbirthEasy}
      durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />
  </>
);
registerRoot(RemotionRoot);
