// TEMPORARY minimal entry for stills verification ONLY (Slow Eddie v3, 4 Des 2026).
// Registers ONLY SlowEddieEasy so the bundle stays small (~1 composition
// instead of 86) and a stills render fits in a small RAM window on the shared 8 GB VM.
// The rendered frame is identical to the full entry (same composition code).
// DELETE after verification — do not use for production renders.
import { registerRoot } from "remotion";
import { Composition } from "remotion";
import { SlowEddieEasy } from "./videos/slow-eddie-easy/SlowEddieEasy";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="SlowEddieEasy"
        component={SlowEddieEasy}
        durationInFrames={1673}
        fps={30}
        width={720}
        height={1280}
      />
    </>
  );
};

registerRoot(RemotionRoot);
