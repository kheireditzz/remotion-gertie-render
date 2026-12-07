// Entry KHUSUS Drain Part 1 — HANYA komposisi DrainPart1Easy
// (1080x1920, 30fps, 1767 frame = 58,91 dtk). Dipakai oleh workflow GitHub
// drain-part-1-only.yml — BUKAN src/index.ts/Root.tsx (Root.tsx mengimpor
// folder yang belum tentu ada di repo). JANGAN hapus file ini selama workflow
// drain-part-1-only masih dipakai.
// VIDEO 103 — "WHO BLOCKED OUR DRAIN?" (Seri: The Flooded Alley).
// Build ke STOK — JANGAN upload, JANGAN WA.
import { registerRoot } from "remotion";
import { Composition } from "remotion";
import { DrainPart1Easy } from "./videos/drain-part-1/DrainPart1Easy";
import { FPS as DPFPS, TOTAL as DPTOTAL } from "./videos/drain-part-1/story";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="DrainPart1Easy"
        component={DrainPart1Easy}
        durationInFrames={DPTOTAL}
        fps={DPFPS}
        width={1080}
        height={1920}
      />
    </>
  );
};

registerRoot(RemotionRoot);
