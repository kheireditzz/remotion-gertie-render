// Entry KHUSUS Held Breath 22 Minutes — HANYA komposisi HeldBreath22MinutesEasy
// (1080x1920, 30fps, 2165 frame = 72,15 dtk). Dipakai oleh workflow GitHub
// held-breath-22-minutes-easy.yml — BUKAN src/index.ts/Root.tsx (Root.tsx mengimpor
// folder yang belum tentu ada di repo). JANGAN hapus file ini selama workflow
// held-breath-22-minutes-easy masih dipakai.
// VIDEO 124 — "HE HELD HIS BREATH FOR 22 MINUTES — UNDERWATER" (Stig Severinsen).
// Build ke STOK — JANGAN upload, JANGAN WA.
import { registerRoot } from "remotion";
import { Composition } from "remotion";
import { HeldBreath22MinutesEasy } from "./videos/held-breath-22-minutes-easy/HeldBreath22MinutesEasy";
import { FPS as HBFPS, TOTAL as HBTOTAL } from "./videos/held-breath-22-minutes-easy/story";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="HeldBreath22MinutesEasy"
        component={HeldBreath22MinutesEasy}
        durationInFrames={HBTOTAL}
        fps={HBFPS}
        width={1080}
        height={1920}
      />
    </>
  );
};

registerRoot(RemotionRoot);
