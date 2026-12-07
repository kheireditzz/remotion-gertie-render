// Entry KHUSUS Video 100 "Why Cashiers Keep Winning The Lottery" — HANYA komposisi CashiersLotteryEasy
// (720x1280, 30fps, 2046 frame = 68,20 dtk FINAL dari segments.json). Dipakai oleh workflow GitHub
// cashiers-lottery-only.yml — BUKAN src/index.ts/Root.tsx (Root.tsx mengimpor
// folder yang belum tentu ada di repo). JANGAN hapus file ini selama workflow
// cashiers-lottery-only masih dipakai.
import { registerRoot } from "remotion";
import { Composition } from "remotion";
import { CashiersLotteryEasy } from "./videos/cashiers-lottery-easy/CashiersLotteryEasy";
import { FPS as TTHFPS, TOTAL as TTHTOTAL } from "./videos/cashiers-lottery-easy/story";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="CashiersLotteryEasy"
        component={CashiersLotteryEasy}
        durationInFrames={TTHTOTAL}
        fps={TTHFPS}
        width={720}
        height={1280}
      />
    </>
  );
};

registerRoot(RemotionRoot);
