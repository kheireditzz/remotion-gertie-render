// Entry KHUSUS The Honey That Never Goes Bad — HANYA komposisi Honey3000YearsEasy
// (1080x1920, 30fps, 2102 frame = 70,06 dtk). Dipakai oleh workflow GitHub
// honey-3000-years-easy.yml — BUKAN src/index.ts/Root.tsx (Root.tsx mengimpor
// folder yang belum tentu ada di repo). JANGAN hapus file ini selama workflow
// honey-3000-years-easy masih dipakai.
// TEST VIDEO — "THE HONEY THAT NEVER GOES BAD" (cara baru riset GitHub + YouTube ronde 1-2).
// TEST SAJA — JANGAN upload ke mana pun.
import { registerRoot } from "remotion";
import { Composition } from "remotion";
import { Honey3000YearsEasy } from "./videos/honey-3000-years-easy/Honey3000YearsEasy";
import { FPS as HYFPS, TOTAL as HYTOTAL } from "./videos/honey-3000-years-easy/story";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Honey3000YearsEasy"
        component={Honey3000YearsEasy}
        durationInFrames={HYTOTAL}
        fps={HYFPS}
        width={1080}
        height={1920}
      />
    </>
  );
};

registerRoot(RemotionRoot);
