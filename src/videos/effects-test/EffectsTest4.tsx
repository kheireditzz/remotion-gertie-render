// Komposisi DIAGNOSTIK #4 @remotion/effects v4.0.548 — BUKAN video produksi.
// Latar: test #3 membuktikan lightLeak di lapisan ATAS (di atas B polos) JUGA
// tidak kelihatan — frame test 3 IDENTIK byte-per-byte dengan test 2
// (sha256 f10 sama, MAD vs frame-b.jpg sumber = 1,68 = cuma selisih re-encode).
// Jadi bukan filmBurn-nya: EFEK APA PUN di lapisan atas yang ditumpuk di atas
// layer lain = lapisan itu HILANG TOTAL. Yang terbukti jalan di test 1 adalah
// SATU layer ber-efek (bawah: glow+vignette+rain).
// Test ini: SATU-SATUNYA layer = CanvasImage A + lightLeak (progress 0.5,
// seed 7), tanpa layer lain sama sekali. Kalau A + leak kelihatan -> lightLeak
// BOLEH sebagai single layer; aturan pemakaian = MAKSIMAL SATU layer ber-efek
// per komposisi.
import { AbsoluteFill, CanvasImage, staticFile } from "remotion";
import { lightLeak } from "@remotion/effects/light-leak";

export const EffectsTest4: React.FC = () => {
  return (
    <AbsoluteFill>
      <CanvasImage
        src={staticFile("effects-test/frame-a.jpg")}
        width={720}
        height={1280}
        effects={[lightLeak({ progress: 0.5, seed: 7 })]}
      />
    </AbsoluteFill>
  );
};
