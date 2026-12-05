// Komposisi DIAGNOSTIK #3 @remotion/effects v4.0.548 — BUKAN video produksi.
// Latar: test #2 membuktikan filmBurn SENDIRIAN membuat lapisan atas transparan
// total di semua frame (f10 progress 0 pun = B, bukan A) — bertentangan dengan
// .d.ts (progress 0 = unchanged). Tapi masih ada satu keraguan: apakah masalahnya
// filmBurn, atau "lapisan ATAS + efek apa pun = tidak kelihatan"?
// Test ini: lapisan bawah B polos, lapisan atas A HANYA lightLeak (progress 0.5,
// seed 7, statis — tanpa animasi). lightLeak hanya mengubah WARNA, bukan alpha.
// Harapan: f10 = A + light leak kelihatan; f89 = A yang sama.
// Kalau A kelihatan -> filmBurn SATU-SATUNYA yang rusak; lightLeak BOLEH.
// Kalau A tetap tidak kelihatan -> efek apa pun di lapisan atas bermasalah
// (soal compositing/z-order di jalur render kita), dan lightLeak ikut DILARANG.
import { AbsoluteFill, CanvasImage, staticFile } from "remotion";
import { lightLeak } from "@remotion/effects/light-leak";

export const EffectsTest3: React.FC = () => {
  return (
    <AbsoluteFill>
      {/* Lapisan BAWAH: still B polos, tanpa efek */}
      <CanvasImage
        src={staticFile("effects-test/frame-b.jpg")}
        width={720}
        height={1280}
      />
      {/* Lapisan ATAS: still A, SATU-SATUNYA efek = lightLeak */}
      <CanvasImage
        src={staticFile("effects-test/frame-a.jpg")}
        width={720}
        height={1280}
        effects={[lightLeak({ progress: 0.5, seed: 7 })]}
      />
    </AbsoluteFill>
  );
};
