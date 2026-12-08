// Entry KHUSUS Sailors Storm Oil — HANYA komposisi SailorsStormOilEasy
// (1080x1920, 30fps, 2167 frame = 72,238 dtk). Dipakai oleh workflow GitHub
// sailors-storm-oil-only.yml — BUKAN src/index.ts/Root.tsx (Root.tsx mengimpor
// folder yang belum tentu ada di repo). JANGAN hapus file ini selama workflow
// sailors-storm-oil-only masih dipakai.
// VIDEO 108 — "WHY SAILORS CARRIED STORM OIL" (Seri: Fakta Unik).
// Build ke STOK — JANGAN upload, JANGAN WA.
import { registerRoot } from "remotion";
import { Composition } from "remotion";
import { SailorsStormOilEasy } from "./videos/sailors-storm-oil/SailorsStormOilEasy";
import { FPS as SSFPS, TOTAL as SSTOTAL } from "./videos/sailors-storm-oil/story";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="SailorsStormOilEasy"
        component={SailorsStormOilEasy}
        durationInFrames={SSTOTAL}
        fps={SSFPS}
        width={1080}
        height={1920}
      />
    </>
  );
};

registerRoot(RemotionRoot);
