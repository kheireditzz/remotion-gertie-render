// Entry KHUSUS Video 97 Levels of Pirate Cannonballs — 1080p UPGRADE
// HANYA komposisi PirateCannonballsEasy (1080x1920, 30fps, 2010 frame = 67,01 dtk).
// Dipakai oleh workflow GitHub pirate-cannonballs-1080p-only.yml — BUKAN
// src/index.ts/Root.tsx (Root.tsx mengimpor folder yang belum tentu ada di repo).
// UPGRADE 1080p (Kondo 8 Des 2026 ~01:19 WIB: semua video harus 1080p; CRF 17).
// Entry 720p (src/index-pirate-cannonballs-only.tsx + workflow
// pirate-cannonballs-easy.yml) TIDAK diubah — tetap ada sebagai arsip, JANGAN
// pernah di-trigger lagi. JANGAN hapus file ini selama workflow
// pirate-cannonballs-1080p-only masih dipakai.
import { registerRoot } from "remotion";
import { Composition } from "remotion";
import { PirateCannonballsEasy } from "./videos/pirate-cannonballs-easy/PirateCannonballsEasy";
import { FPS as TTHFPS, TOTAL as TTHTOTAL } from "./videos/pirate-cannonballs-easy/story";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="PirateCannonballsEasy"
        component={PirateCannonballsEasy}
        durationInFrames={TTHTOTAL}
        fps={TTHFPS}
        width={1080}
        height={1920}
      />
    </>
  );
};

registerRoot(RemotionRoot);
