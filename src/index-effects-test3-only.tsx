// Entry KHUSUS Effects Test 3 — HANYA komposisi EffectsTest3 (720x1280, 30fps, 90 frame).
// Dipakai oleh workflow GitHub effects-test3-only.yml — BUKAN src/index.ts/Root.tsx.
// Diagnostik lightLeak sendirian di lapisan atas (lihat EffectsTest3.tsx).
import { registerRoot } from "remotion";
import { Composition } from "remotion";
import { EffectsTest3 } from "./videos/effects-test/EffectsTest3";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="EffectsTest3"
        component={EffectsTest3}
        durationInFrames={90}
        fps={30}
        width={720}
        height={1280}
      />
    </>
  );
};

registerRoot(RemotionRoot);
