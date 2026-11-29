// Sandbox entry for the Niagara short only: registers just NiagaraShort (1080x1920, 30 fps,
// 2475 frames) so stills can render without the main Root.tsx. Used with:
//   BRIDGE_ENTRY=src/sandboxes/niagara-barrel/index.tsx node scripts/stills-niagara-barrel.mjs out/niagara-barrel/x_ <frames> 0.5
import React from "react";
import { Composition, registerRoot } from "remotion";
import { NiagaraShort } from "../../videos/niagara-barrel/Niagara";
import { FPS, TOTAL } from "../../videos/niagara-barrel/story";

const NiagaraRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="NiagaraShort"
        component={NiagaraShort}
        durationInFrames={TOTAL}
        fps={FPS}
        width={1080}
        height={1920}
      />
    </>
  );
};
registerRoot(NiagaraRoot);
