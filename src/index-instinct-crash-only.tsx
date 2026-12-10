// Entry KHUSUS The Instinct That Makes You Crash — HANYA komposisi InstinctCrashEasy
// (1080x1920, 30fps, 1935 frame = 64,49 dtk). Dipakai oleh workflow GitHub
// instinct-crash-easy.yml — BUKAN src/index.ts/Root.tsx (Root.tsx mengimpor
// folder yang belum tentu ada di repo). JANGAN hapus file ini selama workflow
// instinct-crash-easy masih dipakai.
// VIDEO 115 — "THE INSTINCT THAT MAKES YOU CRASH" (Seri: Fakta Unik).
// Build ke STOK — JANGAN upload, JANGAN WA.
import { registerRoot } from "remotion";
import { Composition } from "remotion";
import { InstinctCrashEasy } from "./videos/instinct-crash-easy/InstinctCrashEasy";
import { FPS as ICFPS, TOTAL as ICTOTAL } from "./videos/instinct-crash-easy/story";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="InstinctCrashEasy"
        component={InstinctCrashEasy}
        durationInFrames={ICTOTAL}
        fps={ICFPS}
        width={1080}
        height={1920}
      />
    </>
  );
};

registerRoot(RemotionRoot);
