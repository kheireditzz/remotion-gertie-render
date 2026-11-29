import { registerRoot } from "remotion";
import { Composition } from "remotion";
import { Apollo11Short } from "../../videos/apollo-11/Apollo11";
import { FPS, TOTAL } from "../../videos/apollo-11/story";

export const RemotionRoot: React.FC = () => (
  <Composition id="Apollo11Short" component={Apollo11Short} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />
);
registerRoot(RemotionRoot);
