// Entry Video 126 scilly-335-year-war — HANYA komposisi Scilly335YearWarEasy
// (1080x1920, 30fps). TANPA upload / trigger render dari entry ini tanpa
// perintah koordinator.
import { registerRoot } from "remotion";
import { Composition } from "remotion";
import { Scilly335YearWarEasy } from "./videos/scilly-335-year-war-easy/Scilly335YearWarEasy";
import { FPS, TOTAL } from "./videos/scilly-335-year-war-easy/story";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Scilly335YearWarEasy"
        component={Scilly335YearWarEasy}
        durationInFrames={TOTAL}
        fps={FPS}
        width={1080}
        height={1920}
      />
    </>
  );
};

registerRoot(RemotionRoot);
