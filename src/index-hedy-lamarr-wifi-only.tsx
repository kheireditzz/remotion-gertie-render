import { registerRoot } from "remotion";
import { Composition } from "remotion";
import { HedyLamarrWifiEasy } from "./videos/hedy-lamarr-wifi-easy/HedyLamarrWifiEasy";
import { FPS, TOTAL } from "./videos/hedy-lamarr-wifi-easy/story";
export const RemotionRoot: React.FC = () => (
  <Composition id="HedyLamarrWifiEasy" component={HedyLamarrWifiEasy} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />
);
registerRoot(RemotionRoot);
