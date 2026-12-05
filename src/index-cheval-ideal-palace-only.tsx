// Entry KHUSUS Video 86 Cheval — The Postman Who Built a Castle by Hand — HANYA komposisi ChevalIdealPalaceEasy
// (720x1280, 30fps, 2187 frame = 72,90 dtk). Dipakai oleh workflow GitHub
// cheval-ideal-palace-only.yml — BUKAN src/index.ts/Root.tsx (Root.tsx mengimpor
// folder yang belum tentu ada di repo). JANGAN hapus file ini selama workflow
// cheval-ideal-palace-only masih dipakai.
import { registerRoot } from "remotion";
import { Composition } from "remotion";
import { ChevalIdealPalaceEasy } from "./videos/cheval-ideal-palace-easy/ChevalIdealPalaceEasy";
import { FPS as CHEVALFPS, TOTAL as CHEVALTOTAL } from "./videos/cheval-ideal-palace-easy/story";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="ChevalIdealPalaceEasy"
        component={ChevalIdealPalaceEasy}
        durationInFrames={CHEVALTOTAL}
        fps={CHEVALFPS}
        width={720}
        height={1280}
      />
    </>
  );
};

registerRoot(RemotionRoot);
