// Entry KHUSUS Video 94 How Painkillers Actually Work — HANYA komposisi HowPainkillersWorkEasy
// (720x1280, 30fps, 2089 frame = 69,63 dtk). Dipakai oleh workflow GitHub
// how-painkillers-work-only.yml — BUKAN src/index.ts/Root.tsx (Root.tsx mengimpor
// folder yang belum tentu ada di repo). JANGAN hapus file ini selama workflow
// how-painkillers-work-only masih dipakai.
import { registerRoot } from "remotion";
import { Composition } from "remotion";
import { HowPainkillersWorkEasy } from "./videos/how-painkillers-work-easy/HowPainkillersWorkEasy";
import { FPS as TTHFPS, TOTAL as TTHTOTAL } from "./videos/how-painkillers-work-easy/story";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="HowPainkillersWorkEasy"
        component={HowPainkillersWorkEasy}
        durationInFrames={TTHTOTAL}
        fps={TTHFPS}
        width={720}
        height={1280}
      />
    </>
  );
};

registerRoot(RemotionRoot);
