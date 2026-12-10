// Entry KHUSUS Pink Prison Cell — HANYA komposisi PinkPrisonCellEasy
// (1080x1920, 30fps, 2098 frame = 69,92 dtk). Dipakai oleh workflow GitHub
// pink-prison-cell-easy.yml — BUKAN src/index.ts/Root.tsx (Root.tsx mengimpor
// folder yang belum tentu ada di repo). JANGAN hapus file ini selama workflow
// pink-prison-cell-easy masih dipakai.
// VIDEO 110 — "THE PINK PRISON CELL EXPERIMENT" (Seri: Fakta Unik).
// Build ke STOK — JANGAN upload, JANGAN WA.
import { registerRoot } from "remotion";
import { Composition } from "remotion";
import { PinkPrisonCellEasy } from "./videos/pink-prison-cell-easy/PinkPrisonCellEasy";
import { FPS as PPFPS, TOTAL as PPTOTAL } from "./videos/pink-prison-cell-easy/story";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="PinkPrisonCellEasy"
        component={PinkPrisonCellEasy}
        durationInFrames={PPTOTAL}
        fps={PPFPS}
        width={1080}
        height={1920}
      />
    </>
  );
};

registerRoot(RemotionRoot);
