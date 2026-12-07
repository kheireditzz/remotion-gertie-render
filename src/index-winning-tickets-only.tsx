// Entry KHUSUS Video 102 He Could Spot Winning Tickets — HANYA komposisi WinningTicketsEasy
// (720x1280, 30fps, 2038 frame = 67,93 dtk). Dipakai oleh workflow GitHub
// winning-tickets-easy.yml — BUKAN src/index.ts/Root.tsx (Root.tsx mengimpor
// folder yang belum tentu ada di repo). JANGAN hapus file ini selama workflow
// winning-tickets-easy masih dipakai.
import { registerRoot } from "remotion";
import { Composition } from "remotion";
import { WinningTicketsEasy } from "./videos/winning-tickets-easy/WinningTicketsEasy";
import { FPS as TTHFPS, TOTAL as TTHTOTAL } from "./videos/winning-tickets-easy/story";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="WinningTicketsEasy"
        component={WinningTicketsEasy}
        durationInFrames={TTHTOTAL}
        fps={TTHFPS}
        width={720}
        height={1280}
      />
    </>
  );
};

registerRoot(RemotionRoot);
