// Entry KHUSUS bukti Tommy 3D volumetrik — HANYA komposisi Tommy3DStills +
// Tommy3DMotion (1080x1920, 30fps). Dipakai oleh
// scripts/tommy-3d-stills.mjs + scripts/tommy-3d-motion.mjs.
// BUKAN src/index.ts/Root.tsx (Root.tsx JANGAN disentuh).
import { registerRoot } from "remotion";
import { Composition } from "remotion";
import { Tommy3DTest, TOMMY_3D_MOTION_FRAMES } from "./videos/character-tommy-3d/Tommy3DTest";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Tommy3DStills"
        component={Tommy3DTest}
        durationInFrames={30}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ view: "front", outfit: "main", mode: "still" }}
      />
      <Composition
        id="Tommy3DMotion"
        component={Tommy3DTest}
        durationInFrames={TOMMY_3D_MOTION_FRAMES}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ view: "front", outfit: "main", mode: "motion" }}
      />
    </>
  );
};

registerRoot(RemotionRoot);
