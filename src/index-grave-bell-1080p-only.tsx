// Entry KHUSUS Video 101 What the Grave Bell Really Meant — 1080p UPGRADE
// HANYA komposisi GraveBellEasy (1080x1920, 30fps, 2081 frame = 69,36 dtk).
// Dipakai oleh workflow GitHub grave-bell-1080p-only.yml — BUKAN
// src/index.ts/Root.tsx (Root.tsx mengimpor folder yang belum tentu ada di repo).
// UPGRADE 1080p (Kondo 8 Des 2026: semua video harus 1080p; CRF 17).
// CATATAN: entry 720p lama salah tulis "2069 frame" di komentarnya — TOTAL yang
// benar dari story.ts adalah 2081 (voice berakhir f2078 "share.", fade f2069-2081).
// Entry 720p (src/index-grave-bell-only.tsx + workflow
// grave-bell-easy.yml) TIDAK diubah — tetap ada sebagai arsip, JANGAN
// pernah di-trigger lagi. Workflow 720p itu juga yang nama-nya salah tempel
// ("Render Pirate Cannonballs Only 720p") — jangan ulangi kesalahan itu:
// workflow 1080p ini bernama BENAR "Render Grave Bell Only 1080p".
// JANGAN hapus file ini selama workflow grave-bell-1080p-only masih dipakai.
import { registerRoot } from "remotion";
import { Composition } from "remotion";
import { GraveBellEasy } from "./videos/grave-bell-easy/GraveBellEasy";
import { FPS as TTHFPS, TOTAL as TTHTOTAL } from "./videos/grave-bell-easy/story";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="GraveBellEasy"
        component={GraveBellEasy}
        durationInFrames={TTHTOTAL}
        fps={TTHFPS}
        width={1080}
        height={1920}
      />
    </>
  );
};

registerRoot(RemotionRoot);
