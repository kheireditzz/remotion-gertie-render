// Entry KHUSUS Effects Test 4 — HANYA komposisi EffectsTest4 (720x1280, 30fps, 90 frame).
// Dipakai oleh workflow GitHub effects-test4-only.yml — BUKAN src/index.ts/Root.tsx.
// Diagnostik lightLeak sebagai SATU-SATUNYA layer (lihat EffectsTest4.tsx).
import { registerRoot } from "remotion";
import { Composition } from "remotion";
import { EffectsTest4 } from "./videos/effects-test/EffectsTest4";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="EffectsTest4"
        component={EffectsTest4}
        durationInFrames={90}
        fps={30}
        width={720}
        height={1280}
      />
    </>
  );
};

registerRoot(RemotionRoot);
