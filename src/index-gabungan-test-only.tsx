// Entry KHUSUS Gabungan Test — HANYA komposisi GabunganTestEasy (720x1280, 30fps, 900 frame).
// Dipakai oleh workflow GitHub gabungan-test-only.yml — BUKAN src/index.ts/Root.tsx
// (Root.tsx mengimpor folder yang belum tentu ada di repo).
// JANGAN hapus file ini selama workflow gabungan-test-only masih dipakai.
import { registerRoot } from "remotion";
import { Composition } from "remotion";
import { GabunganTestEasy } from "./videos/gabungan-test-easy/GabunganTestEasy";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="GabunganTestEasy"
        component={GabunganTestEasy}
        durationInFrames={900}
        fps={30}
        width={720}
        height={1280}
      />
    </>
  );
};

registerRoot(RemotionRoot);
