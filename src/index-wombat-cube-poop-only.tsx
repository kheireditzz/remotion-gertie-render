// Entry KHUSUS Wombat Cube Poop — HANYA komposisi WombatCubePoopEasy
// (1080x1920, 30fps, 2108 frame = 70,25 dtk). Dipakai oleh workflow GitHub
// wombat-cube-poop-easy.yml — BUKAN src/index.ts/Root.tsx (Root.tsx mengimpor
// folder yang belum tentu ada di repo). JANGAN hapus file ini selama workflow
// wombat-cube-poop-easy masih dipakai.
// VIDEO 119 — "WHY WOMBATS POOP CUBES" (Seri: Fakta Unik).
// Build ke STOK — JANGAN upload, JANGAN WA.
import { registerRoot } from "remotion";
import { Composition } from "remotion";
import { WombatCubePoopEasy } from "./videos/wombat-cube-poop-easy/WombatCubePoopEasy";
import { FPS as WCFPS, TOTAL as WCTOTAL } from "./videos/wombat-cube-poop-easy/story";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="WombatCubePoopEasy"
        component={WombatCubePoopEasy}
        durationInFrames={WCTOTAL}
        fps={WCFPS}
        width={1080}
        height={1920}
      />
    </>
  );
};

registerRoot(RemotionRoot);
