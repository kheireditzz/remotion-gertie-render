// Entry KHUSUS Video 102 He Could Spot Winning Tickets — 1080p UPGRADE
// HANYA komposisi WinningTicketsEasy (1080x1920, 30fps, 2038 frame = 67,93 dtk).
// Dipakai oleh workflow GitHub winning-tickets-1080p-only.yml — BUKAN
// src/index.ts/Root.tsx (Root.tsx mengimpor folder yang belum tentu ada di repo).
// UPGRADE 1080p (Kondo 8 Des 2026: semua video harus 1080p; CRF 17).
// Entry 720p (src/index-winning-tickets-only.tsx + workflow
// winning-tickets-easy.yml) TIDAK diubah — tetap ada sebagai arsip, JANGAN
// pernah di-trigger lagi (run 720p 47900343172 sudah dibatalkan).
// ThreeCanvas mengikuti komposisi via useVideoConfig (pola Video 97) —
// 720x1280 lewat entry 720p lama, 1080x1920 lewat entry ini.
// JANGAN hapus file ini selama workflow winning-tickets-1080p-only masih dipakai.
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
        width={1080}
        height={1920}
      />
    </>
  );
};

registerRoot(RemotionRoot);
