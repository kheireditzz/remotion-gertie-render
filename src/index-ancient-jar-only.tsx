// Entry KHUSUS Video 98 The Ancient Jar That Warned an Empire — HANYA komposisi AncientJarEasy
// (720x1280, 30fps, 2121 frame = 70,68 dtk). Dipakai oleh workflow GitHub
// ancient-jar-easy.yml — BUKAN src/index.ts/Root.tsx (Root.tsx mengimpor
// folder yang belum tentu ada di repo). JANGAN hapus file ini selama workflow
// ancient-jar-easy masih dipakai.
import { registerRoot } from "remotion";
import { Composition } from "remotion";
import { AncientJarEasy } from "./videos/ancient-jar-easy/AncientJarEasy";
import { FPS as TTHFPS, TOTAL as TTHTOTAL } from "./videos/ancient-jar-easy/story";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="AncientJarEasy"
        component={AncientJarEasy}
        durationInFrames={TTHTOTAL}
        fps={TTHFPS}
        width={720}
        height={1280}
      />
    </>
  );
};

registerRoot(RemotionRoot);
