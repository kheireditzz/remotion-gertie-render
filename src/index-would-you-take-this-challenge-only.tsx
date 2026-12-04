// TEMPORARY minimal entry for stills verification ONLY (Video 77, 5 Des 2026).
// Registers ONLY WouldYouTakeThisChallengeEasy so the bundle stays small (~1 composition
// instead of 86) and a stills render fits in a small RAM window on the shared 8 GB VM.
// The rendered frames are identical to the full entry (same composition code).
// DELETE after verification — do not use for production renders.
import { registerRoot } from "remotion";
import { Composition } from "remotion";
import { WouldYouTakeThisChallengeEasy } from "./videos/would-you-take-this-challenge-easy/WouldYouTakeThisChallengeEasy";
import { FPS as CHFPS, TOTAL as CHTOTAL } from "./videos/would-you-take-this-challenge-easy/story";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="WouldYouTakeThisChallengeEasy"
        component={WouldYouTakeThisChallengeEasy}
        durationInFrames={CHTOTAL}
        fps={CHFPS}
        width={720}
        height={1280}
      />
    </>
  );
};

registerRoot(RemotionRoot);
