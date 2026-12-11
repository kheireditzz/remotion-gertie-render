// Entry KHUSUS Man Planted Forest — HANYA komposisi ManPlantedForestEasy
// (1080x1920, 30fps, 2060 frame = 68,67 dtk). Dipakai oleh workflow GitHub
// man-planted-forest-easy.yml — BUKAN src/index.ts/Root.tsx (Root.tsx mengimpor
// folder yang belum tentu ada di repo). JANGAN hapus file ini selama workflow
// man-planted-forest-easy masih dipakai.
// VIDEO 122 — "ONE MAN PLANTED AN ENTIRE FOREST — ALONE" (Seri: Fakta Unik).
// Build ke STOK — JANGAN upload, JANGAN WA.
import { registerRoot } from "remotion";
import { Composition } from "remotion";
import { ManPlantedForestEasy } from "./videos/man-planted-forest-easy/ManPlantedForestEasy";
import { FPS as MPFFPS, TOTAL as MPFTOTAL } from "./videos/man-planted-forest-easy/story";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="ManPlantedForestEasy"
        component={ManPlantedForestEasy}
        durationInFrames={MPFTOTAL}
        fps={MPFFPS}
        width={1080}
        height={1920}
      />
    </>
  );
};

registerRoot(RemotionRoot);
