// Entry KHUSUS Video 100 "Why Cashiers Keep Winning The Lottery" — 1080p UPGRADE
// HANYA komposisi CashiersLotteryEasy (1080x1920, 30fps, 2046 frame = 68,20 dtk FINAL).
// Dipakai oleh workflow GitHub cashiers-lottery-1080p-only.yml — BUKAN
// src/index.ts/Root.tsx (Root.tsx mengimpor folder yang belum tentu ada di repo).
// UPGRADE 1080p (Kondo 8 Des 2026: semua video harus 1080p; CRF 17).
// Komposisi sudah v2 (root fix 8 cacat verifikasi v1: S16/S13/S12/S11/S17/papan/S2 —
// stills fix-v2: 5/8 LOLOS penuh, 3/8 LOLOS SEBAGIAN (S11 Tommy setengah di tepi kiri,
// S17a pita kanopi ~25% atas, S17b mobil kotak — diterima sebagai minor).
// Entry 720p (src/index-cashiers-lottery-only.tsx + workflow
// cashiers-lottery-only.yml) TIDAK diubah — tetap ada sebagai arsip, JANGAN
// pernah di-trigger lagi. JANGAN hapus file ini selama workflow
// cashiers-lottery-1080p-only masih dipakai.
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
        width={1080}
        height={1920}
      />
    </>
  );
};

registerRoot(RemotionRoot);
