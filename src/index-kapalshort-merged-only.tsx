// Entry KHUSUS KapalShort Merged — HANYA komposisi KapalShortMergedEasy
// (720x1280, 30fps, 1792 frame = 59,72 dtk). Dipakai oleh workflow GitHub
// kapalshort-merged-only.yml — BUKAN src/index.ts/Root.tsx (Root.tsx mengimpor
// folder yang belum tentu ada di repo). JANGAN hapus file ini selama workflow
// kapalshort-merged-only masih dipakai.
// VIDEO CONTOH — TIDAK DI-UPLOAD.
import { registerRoot } from "remotion";
import { Composition } from "remotion";
import { KapalShortMergedEasy } from "./videos/kapalshort-merged-easy/KapalShortMergedEasy";
import { FPS as KSFPS, TOTAL as KSTOTAL } from "./videos/kapalshort-merged-easy/story";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="KapalShortMergedEasy"
        component={KapalShortMergedEasy}
        durationInFrames={KSTOTAL}
        fps={KSFPS}
        width={720}
        height={1280}
      />
    </>
  );
};

registerRoot(RemotionRoot);
