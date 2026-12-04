// Entry khusus untuk render Video 74 (Self-Healing Concrete) di GitHub Actions.
// Registers ONLY SelfHealingConcreteEasy so the bundle stays small and does not
// depend on Root.tsx (yang mengimpor puluhan komposisi lain — keputusan induk
// 4 Des 2026, sama seperti burglar-only / chainsaw-pants-only / prisoner-bank-only).
// Dipakai oleh workflow .github/workflows/self-healing-concrete-only.yml.
import { registerRoot } from "remotion";
import { Composition } from "remotion";
import { SelfHealingConcreteEasy } from "./videos/self-healing-concrete-easy/SelfHealingConcreteEasy";
import { FPS as SHCFPS, TOTAL as SHCTOTAL } from "./videos/self-healing-concrete-easy/story";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="SelfHealingConcreteEasy"
        component={SelfHealingConcreteEasy}
        durationInFrames={SHCTOTAL}
        fps={SHCFPS}
        width={720}
        height={1280}
      />
    </>
  );
};

registerRoot(RemotionRoot);
