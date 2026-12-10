// Entry KHUSUS Astronauts Can't Flush in Space — HANYA komposisi AstronautsFlushSpaceEasy
// (1080x1920, 30fps, 1994 frame = 66,45 dtk). Dipakai oleh workflow GitHub
// astronauts-flush-space-easy.yml — BUKAN src/index.ts/Root.tsx (Root.tsx mengimpor
// folder yang belum tentu ada di repo). JANGAN hapus file ini selama workflow
// astronauts-flush-space-easy masih dipakai.
// VIDEO 117 — "WHY ASTRONAUTS CAN'T FLUSH IN SPACE" (Seri: Fakta Unik).
// Build ke STOK — JANGAN upload, JANGAN WA.
import { registerRoot } from "remotion";
import { Composition } from "remotion";
import { AstronautsFlushSpaceEasy } from "./videos/astronauts-flush-space-easy/AstronautsFlushSpaceEasy";
import { FPS as AFFPS, TOTAL as AFTOTAL } from "./videos/astronauts-flush-space-easy/story";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="AstronautsFlushSpaceEasy"
        component={AstronautsFlushSpaceEasy}
        durationInFrames={AFTOTAL}
        fps={AFFPS}
        width={1080}
        height={1920}
      />
    </>
  );
};

registerRoot(RemotionRoot);
