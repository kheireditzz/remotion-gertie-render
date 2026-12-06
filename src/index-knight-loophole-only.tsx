// Entry KHUSUS Video 96 This Knight Found the Ultimate Loophole — HANYA komposisi KnightLoopholeEasy
// (720x1280, 30fps, 2096 frame = 69,88 dtk). Dipakai oleh workflow GitHub
// knight-loophole-easy.yml — BUKAN src/index.ts/Root.tsx (Root.tsx mengimpor
// folder yang belum tentu ada di repo). JANGAN hapus file ini selama workflow
// knight-loophole-easy masih dipakai.
import { registerRoot } from "remotion";
import { Composition } from "remotion";
import { KnightLoopholeEasy } from "./videos/knight-loophole-easy/KnightLoopholeEasy";
import { FPS as TTHFPS, TOTAL as TTHTOTAL } from "./videos/knight-loophole-easy/story";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="KnightLoopholeEasy"
        component={KnightLoopholeEasy}
        durationInFrames={TTHTOTAL}
        fps={TTHFPS}
        width={720}
        height={1280}
      />
    </>
  );
};

registerRoot(RemotionRoot);
