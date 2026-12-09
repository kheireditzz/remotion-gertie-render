// Entry KHUSUS Drain Part 2 — HANYA komposisi DrainPart2Easy
// (1080x1920, 30fps, 1874 frame = 62,47 dtk, v2 retensi). Dipakai oleh workflow GitHub
// drain-part-2-only.yml — BUKAN src/index.ts/Root.tsx (Root.tsx mengimpor
// folder yang belum tentu ada di repo). JANGAN hapus file ini selama workflow
// drain-part-2-only masih dipakai.
// VIDEO 104 — "THE BANNER WAS HIS" (Seri: The Flooded Alley, Part 2).
// Build ke STOK — JANGAN upload, JANGAN WA.
import { registerRoot } from "remotion";
import { Composition } from "remotion";
import { DrainPart2Easy } from "./videos/drain-part-2/DrainPart2Easy";
import { FPS as D2FPS, TOTAL as D2TOTAL } from "./videos/drain-part-2/story";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="DrainPart2Easy"
        component={DrainPart2Easy}
        durationInFrames={D2TOTAL}
        fps={D2FPS}
        width={1080}
        height={1920}
      />
    </>
  );
};

registerRoot(RemotionRoot);
