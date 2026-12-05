// Entry KHUSUS Video 81 Life In The Future — HANYA komposisi LifeInTheFutureEasy
// (720x1280, 30fps, 1860 frame = 62,00 dtk). Dipakai oleh workflow GitHub
// life-in-the-future-only.yml — BUKAN src/index.ts/Root.tsx (Root.tsx mengimpor
// folder yang belum tentu ada di repo). JANGAN hapus file ini selama workflow
// life-in-the-future-only masih dipakai.
import { registerRoot } from "remotion";
import { Composition } from "remotion";
import { LifeInTheFutureEasy } from "./videos/life-in-the-future-easy/LifeInTheFutureEasy";
import { FPS as LIFTFPS, TOTAL as LIFTTOTAL } from "./videos/life-in-the-future-easy/story";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="LifeInTheFutureEasy"
        component={LifeInTheFutureEasy}
        durationInFrames={LIFTTOTAL}
        fps={LIFTFPS}
        width={720}
        height={1280}
      />
    </>
  );
};

registerRoot(RemotionRoot);
