// Entry KHUSUS Demo 10 s realism — HANYA komposisi Demo10sEasy (720x1280, 30fps, 300 frame).
// Dipakai oleh workflow GitHub demo-10s-only.yml — BUKAN src/index.ts/Root.tsx
// (Root.tsx mengimpor folder yang belum tentu ada di repo).
// JANGAN hapus file ini selama workflow demo-10s-only masih dipakai.
import { registerRoot } from "remotion";
import { Composition } from "remotion";
import { Demo10sEasy } from "./videos/demo-10s-easy/Demo10sEasy";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Demo10sEasy"
        component={Demo10sEasy}
        durationInFrames={300}
        fps={30}
        width={720}
        height={1280}
      />
    </>
  );
};

registerRoot(RemotionRoot);
