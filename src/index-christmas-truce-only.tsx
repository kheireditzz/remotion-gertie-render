// Entry KHUSUS Christmas Truce 1914 — HANYA komposisi ChristmasTruce1914Easy
// (1080x1920, 30fps, 2019 frame = 67,29 dtk). Dipakai oleh workflow GitHub
// christmas-truce-only.yml — BUKAN src/index.ts/Root.tsx (Root.tsx mengimpor
// folder yang belum tentu ada di repo). JANGAN hapus file ini selama workflow
// christmas-truce-only masih dipakai.
// VIDEO CONTOH — TIDAK DI-UPLOAD.
import { registerRoot } from "remotion";
import { Composition } from "remotion";
import { ChristmasTruce1914Easy } from "./videos/christmas-truce-1914/ChristmasTruce1914Easy";
import { FPS as CTFPS, TOTAL as CTTOTAL } from "./videos/christmas-truce-1914/story";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="ChristmasTruce1914Easy"
        component={ChristmasTruce1914Easy}
        durationInFrames={CTTOTAL}
        fps={CTFPS}
        width={1080}
        height={1920}
      />
    </>
  );
};

registerRoot(RemotionRoot);
