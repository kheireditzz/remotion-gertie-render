// Entry KHUSUS Effects Test — HANYA komposisi EffectsTest (720x1280, 30fps, 90 frame).
// Dipakai oleh workflow GitHub effects-test-only.yml — BUKAN src/index.ts/Root.tsx
// (Root.tsx mengimpor folder yang belum tentu ada di repo).
// JANGAN hapus file ini selama workflow effects-test-only masih dipakai.
import { registerRoot } from "remotion";
import { Composition } from "remotion";
import { EffectsTest } from "./videos/effects-test/EffectsTest";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="EffectsTest"
        component={EffectsTest}
        durationInFrames={90}
        fps={30}
        width={720}
        height={1280}
      />
    </>
  );
};

registerRoot(RemotionRoot);
