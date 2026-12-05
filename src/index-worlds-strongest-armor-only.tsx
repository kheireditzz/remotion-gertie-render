// Entry KHUSUS Video 84 World's Strongest Armor — HANYA komposisi WorldsStrongestArmorEasy
// (720x1280, 30fps, 1890 frame = 63,00 dtk). Dipakai oleh workflow GitHub
// worlds-strongest-armor-only.yml — BUKAN src/index.ts/Root.tsx (Root.tsx mengimpor
// folder yang belum tentu ada di repo). JANGAN hapus file ini selama workflow
// worlds-strongest-armor-only masih dipakai.
import { registerRoot } from "remotion";
import { Composition } from "remotion";
import { WorldsStrongestArmorEasy } from "./videos/worlds-strongest-armor-easy/WorldsStrongestArmorEasy";
import { FPS as WSAFPS, TOTAL as WSATOTAL } from "./videos/worlds-strongest-armor-easy/story";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="WorldsStrongestArmorEasy"
        component={WorldsStrongestArmorEasy}
        durationInFrames={WSATOTAL}
        fps={WSAFPS}
        width={720}
        height={1280}
      />
    </>
  );
};

registerRoot(RemotionRoot);
