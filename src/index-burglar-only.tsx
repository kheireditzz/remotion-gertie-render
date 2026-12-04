// TEMPORARY minimal entry for stills verification ONLY (Video 72, 4 Des 2026).
// Registers ONLY BurglarFurnitureEasy so the bundle stays small (~1 composition
// instead of 86) and a stills render fits in a small RAM window on the shared 8 GB VM.
// The rendered frames are identical to the full entry (same composition code).
// DELETE after verification — do not use for production renders.
import { registerRoot } from "remotion";
import { Composition } from "remotion";
import { BurglarFurnitureEasy } from "./videos/burglar-furniture-easy/BurglarFurnitureEasy";
import { FPS as BFFPS, TOTAL as BFTOTAL } from "./videos/burglar-furniture-easy/story";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="BurglarFurnitureEasy"
        component={BurglarFurnitureEasy}
        durationInFrames={BFTOTAL}
        fps={BFFPS}
        width={720}
        height={1280}
      />
    </>
  );
};

registerRoot(RemotionRoot);
