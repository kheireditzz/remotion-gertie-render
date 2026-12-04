// TEMPORARY minimal entry for stills verification ONLY (Video 71, 4 Des 2026).
// Registers ONLY ChainsawPantsEasy so the bundle stays small (~1 composition
// instead of 85+) and a stills render fits in a small RAM window on the shared 8 GB VM.
// The rendered frames are identical to the full entry (same composition code).
// DELETE after verification — do not use for production renders.
// (The full bundle OOMs at a 1536 MB V8 heap and gets kernel-OOM-killed at 2048.)
import { registerRoot } from "remotion";
import { Composition } from "remotion";
import { ChainsawPantsEasy } from "./videos/chainsaw-pants-easy/ChainsawPantsEasy";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="ChainsawPantsEasy"
        component={ChainsawPantsEasy}
        durationInFrames={1890}
        fps={30}
        width={720}
        height={1280}
      />
    </>
  );
};

registerRoot(RemotionRoot);
