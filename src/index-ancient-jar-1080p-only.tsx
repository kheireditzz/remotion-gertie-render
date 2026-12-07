// Entry KHUSUS Video 98 The Ancient Jar That Warned an Empire — 1080p UPGRADE
// HANYA komposisi AncientJarEasy (1080x1920, 30fps, 2121 frame = 70,68 dtk).
// Dipakai oleh workflow GitHub ancient-jar-1080p-only.yml — BUKAN
// src/index.ts/Root.tsx (Root.tsx mengimpor folder yang belum tentu ada di repo).
// UPGRADE 1080p (Kondo 8 Des 2026: semua video harus 1080p; CRF 17).
// Komposisi sudah v2 (perbaikan 5 blocker verifikasi v1: S2/S5/S12/S15/S16 —
// stills-v2 lolos, dicek koordinator 8 Des ~02:50 WIB).
// Entry 720p (src/index-ancient-jar-only.tsx + workflow
// ancient-jar-easy.yml) TIDAK diubah — tetap ada sebagai arsip, JANGAN
// pernah di-trigger lagi. JANGAN hapus file ini selama workflow
// ancient-jar-1080p-only masih dipakai.
import { registerRoot } from "remotion";
import { Composition } from "remotion";
import { AncientJarEasy } from "./videos/ancient-jar-easy/AncientJarEasy";
import { FPS as TTHFPS, TOTAL as TTHTOTAL } from "./videos/ancient-jar-easy/story";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="AncientJarEasy"
        component={AncientJarEasy}
        durationInFrames={TTHTOTAL}
        fps={TTHFPS}
        width={1080}
        height={1920}
      />
    </>
  );
};

registerRoot(RemotionRoot);
