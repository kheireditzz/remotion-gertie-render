import { registerRoot } from "remotion";
import { Composition } from "remotion";
import { AlaskaShort } from "../../videos/alaska-quake/Alaska";
import { FPS, TOTAL } from "../../videos/alaska-quake/story";

export const RemotionRoot: React.FC = () => (
  <Composition id="AlaskaShort" component={AlaskaShort} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />
);
registerRoot(RemotionRoot);
