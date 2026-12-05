// Entry KHUSUS Effects Test 2 — HANYA komposisi EffectsTest2 (720x1280, 30fps, 90 frame).
// Dipakai oleh workflow GitHub effects-test2-only.yml — BUKAN src/index.ts/Root.tsx.
// Diagnostik filmBurn sendirian (lihat EffectsTest2.tsx).
import { registerRoot } from "remotion";
import { Composition } from "remotion";
import { EffectsTest2 } from "./videos/effects-test/EffectsTest2";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="EffectsTest2"
        component={EffectsTest2}
        durationInFrames={90}
        fps={30}
        width={720}
        height={1280}
      />
    </>
  );
};

registerRoot(RemotionRoot);
