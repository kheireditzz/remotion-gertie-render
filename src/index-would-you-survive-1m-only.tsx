// Entry KHUSUS Video 82 Would You Survive For $1M — HANYA komposisi WouldYouSurvive1mEasy
// (720x1280, 30fps, 2109 frame = 70,30 dtk). Dipakai oleh workflow GitHub
// would-you-survive-1m-only.yml — BUKAN src/index.ts/Root.tsx (Root.tsx mengimpor
// folder yang belum tentu ada di repo). JANGAN hapus file ini selama workflow
// would-you-survive-1m-only masih dipakai.
import { registerRoot } from "remotion";
import { Composition } from "remotion";
import { WouldYouSurvive1mEasy } from "./videos/would-you-survive-1m-easy/WouldYouSurvive1mEasy";
import { FPS as WYSFPS, TOTAL as WYSTOTAL } from "./videos/would-you-survive-1m-easy/story";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="WouldYouSurvive1mEasy"
        component={WouldYouSurvive1mEasy}
        durationInFrames={WYSTOTAL}
        fps={WYSFPS}
        width={720}
        height={1280}
      />
    </>
  );
};

registerRoot(RemotionRoot);
