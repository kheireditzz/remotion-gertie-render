// Entry KHUSUS Town Built Around a Button — HANYA komposisi TownBuiltAroundButtonEasy
// (1080x1920, 30fps, 2063 frame = 68,78 dtk, v2). Dipakai oleh workflow GitHub
// town-built-around-button-easy.yml — BUKAN src/index.ts/Root.tsx (Root.tsx mengimpor
// folder yang belum tentu ada di repo). JANGAN hapus file ini selama workflow
// town-built-around-button-easy masih dipakai.
// VIDEO 106 — "THE TOWN BUILT AROUND A BUTTON" (True Toon Tales, Ricks Clips #138).
// Build ke STOK — JANGAN upload, JANGAN WA.
import { registerRoot } from "remotion";
import { Composition } from "remotion";
import { TownBuiltAroundButtonEasy } from "./videos/town-built-around-button/TownBuiltAroundButtonEasy";
import { FPS as TBFPS, TOTAL as TBTOTAL } from "./videos/town-built-around-button/story";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="TownBuiltAroundButtonEasy"
        component={TownBuiltAroundButtonEasy}
        durationInFrames={TBTOTAL}
        fps={TBFPS}
        width={1080}
        height={1920}
      />
    </>
  );
};

registerRoot(RemotionRoot);
