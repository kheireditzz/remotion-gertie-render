// Entry KHUSUS Video 89 Your Brain's Secret Idea Zone — HANYA komposisi SecretIdeaZoneEasy
// (720x1280, 30fps, 1907 frame = 63,58 dtk). Dipakai oleh workflow GitHub
// secret-idea-zone-only.yml — BUKAN src/index.ts/Root.tsx (Root.tsx mengimpor
// folder yang belum tentu ada di repo). JANGAN hapus file ini selama workflow
// secret-idea-zone-only masih dipakai.
import { registerRoot } from "remotion";
import { Composition } from "remotion";
import { SecretIdeaZoneEasy } from "./videos/secret-idea-zone-easy/SecretIdeaZoneEasy";
import { FPS as SIZFPS, TOTAL as SIZTOTAL } from "./videos/secret-idea-zone-easy/story";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="SecretIdeaZoneEasy"
        component={SecretIdeaZoneEasy}
        durationInFrames={SIZTOTAL}
        fps={SIZFPS}
        width={720}
        height={1280}
      />
    </>
  );
};

registerRoot(RemotionRoot);
