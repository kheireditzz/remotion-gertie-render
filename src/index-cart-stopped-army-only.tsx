// Entry KHUSUS Video 113 "How One Cart Stopped an Entire Army" — 1080p ONLY
// HANYA komposisi CartStoppedArmyEasy (1080x1920, 30fps, 2312 frame = 77,06 dtk).
// Dipakai oleh workflow GitHub cart-stopped-army-easy.yml — BUKAN
// src/index.ts/Root.tsx (Root.tsx mengimpor folder yang belum tentu ada di repo).
// UPGRADE 1080p (Kondo 8 Des 2026: semua video harus 1080p; CRF 17).
// ThreeCanvas mengikuti komposisi via useVideoConfig (pola Video 97) —
// 1080x1920 lewat entry ini.
// JANGAN hapus file ini selama workflow cart-stopped-army-easy masih dipakai.
import { registerRoot } from "remotion";
import { Composition } from "remotion";
import { CartStoppedArmyEasy } from "./videos/cart-stopped-army/CartStoppedArmyEasy";
import { FPS as TTHFPS, TOTAL as TTHTOTAL } from "./videos/cart-stopped-army/story";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="CartStoppedArmyEasy"
        component={CartStoppedArmyEasy}
        durationInFrames={TTHTOTAL}
        fps={TTHFPS}
        width={1080}
        height={1920}
      />
    </>
  );
};

registerRoot(RemotionRoot);
