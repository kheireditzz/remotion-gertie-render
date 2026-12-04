// Entry khusus untuk render Video 75 (What Was In The Sand?) di GitHub Actions.
// Registers ONLY WhatWasInTheSandEasy so the bundle stays small and does not
// depend on Root.tsx (yang mengimpor puluhan komposisi lain — keputusan induk
// 4 Des 2026, sama seperti burglar-only / chainsaw-pants-only / prisoner-bank-only /
// self-healing-concrete-only). Dipakai oleh workflow
// .github/workflows/what-was-in-the-sand-only.yml.
// VIDEO UJI TEMPLATE UPGRADE (ACES + shadow 4096 + PMREM + GTAO + MSAA 4).
import { registerRoot } from "remotion";
import { Composition } from "remotion";
import { WhatWasInTheSandEasy } from "./videos/what-was-in-the-sand-easy/WhatWasInTheSandEasy";
import { FPS as WWITSFPS, TOTAL as WWITSTOTAL } from "./videos/what-was-in-the-sand-easy/story";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="WhatWasInTheSandEasy"
        component={WhatWasInTheSandEasy}
        durationInFrames={WWITSTOTAL}
        fps={WWITSFPS}
        width={720}
        height={1280}
      />
    </>
  );
};

registerRoot(RemotionRoot);
