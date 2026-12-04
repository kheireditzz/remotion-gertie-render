// TEMPORARY minimal entry for stills verification + GitHub render ONLY (Video 79, 5 Des 2026).
// Registers ONLY CutNyakDienEasy so the bundle stays small (~1 composition
// instead of 86) and a stills render fits in a small RAM window on the shared 8 GB VM.
// The rendered frames are identical to the full entry (same composition code).
// Root.tsx is NOT touched (Video 75 is being built by the main agent — do not disturb).
import { registerRoot } from "remotion";
import { Composition } from "remotion";
import { CutNyakDienEasy } from "./videos/cut-nyak-dien-easy/CutNyakDienEasy";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="CutNyakDienEasy"
        component={CutNyakDienEasy}
        durationInFrames={2630}
        fps={30}
        width={720}
        height={1280}
      />
    </>
  );
};

registerRoot(RemotionRoot);
