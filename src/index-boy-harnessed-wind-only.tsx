// Entry KHUSUS Boy Harnessed Wind — HANYA komposisi BoyHarnessedWindEasy
// (1080x1920, 30fps, 1945 frame = 64,83 dtk). Dipakai oleh workflow GitHub
// boy-harnessed-wind-easy.yml — BUKAN src/index.ts/Root.tsx (Root.tsx mengimpor
// folder yang belum tentu ada di repo). JANGAN hapus file ini selama workflow
// boy-harnessed-wind-easy masih dipakai.
// VIDEO 120 — "THE BOY WHO BUILT A WINDMILL FROM JUNK" (Seri: Fakta Unik).
// Build ke STOK — JANGAN upload, JANGAN WA.
import { registerRoot } from "remotion";
import { Composition } from "remotion";
import { BoyHarnessedWindEasy } from "./videos/boy-harnessed-wind-easy/BoyHarnessedWindEasy";
import { FPS as BHWFPS, TOTAL as BHWTOTAL } from "./videos/boy-harnessed-wind-easy/story";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="BoyHarnessedWindEasy"
        component={BoyHarnessedWindEasy}
        durationInFrames={BHWTOTAL}
        fps={BHWFPS}
        width={1080}
        height={1920}
      />
    </>
  );
};

registerRoot(RemotionRoot);
