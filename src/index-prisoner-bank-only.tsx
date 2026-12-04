// Entry KHUSUS Prisoner Bank (Video 73, 4 Des 2026) — dipakai untuk stills DAN
// render produksi GitHub Actions (workflow prisoner-bank-only.yml).
// Registers ONLY PrisonerBankEasy so the bundle stays small (~1 composition
// instead of 86) and a stills render fits in a small RAM window on the shared 8 GB VM.
// KENAPA BUKAN Root.tsx (keputusan induk 4 Des 2026 ~20:08 WIB, pola Burglar 72):
// Root.tsx mengimpor semua video dan tree lokal saat ini kotor (error sibling) —
// render dari entry ini tidak ikut bundle error tersebut. Registrasi PrisonerBankEasy
// di Root.tsx tetap ada secara lokal untuk render full-tree nanti.
// The rendered frames are identical to the full entry (same composition code).
// DELETE after verification — do not use for production renders.
import { registerRoot } from "remotion";
import { Composition } from "remotion";
import { PrisonerBankEasy } from "./videos/prisoner-bank-easy/PrisonerBankEasy";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="PrisonerBankEasy"
        component={PrisonerBankEasy}
        durationInFrames={1947}
        fps={30}
        width={720}
        height={1280}
      />
    </>
  );
};

registerRoot(RemotionRoot);
