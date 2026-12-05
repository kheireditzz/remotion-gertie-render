// Komposisi DIAGNOSTIK #2 @remotion/effects v4.0.548 — BUKAN video produksi.
// Latar: test #1 (EffectsTest) menunjukkan lapisan ATAS (frame-a + glow +
// vignette + lightLeak + filmBurn) TIDAK PERNAH kelihatan — semua 90 frame
// hanya menampilkan lapisan BAWAH (frame-b). Padahal .d.ts filmBurn bilang
// progress 0 = unchanged (opaque) -> 1 = transparent.
// Test ini mengisolasi filmBurn SENDIRIAN: lapisan bawah B polos (tanpa efek
// apa pun), lapisan atas A HANYA filmBurn (progress 0 -> 1 di f45-80).
// Harapan kalau filmBurn sehat: f10 = A polos ("waves"), f67 = campuran A+B,
// f89 = B polos ("laughter,"). Kalau f10 tetap B -> filmBurn sendiri yang
// merusak opacity lapisan di jalur render kita (swangle/GitHub).
import {
  AbsoluteFill,
  CanvasImage,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { filmBurn } from "@remotion/effects/film-burn";

export const EffectsTest2: React.FC = () => {
  const frame = useCurrentFrame();
  const burnProgress = interpolate(frame, [45, 80], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill>
      {/* Lapisan BAWAH: still B polos, tanpa efek */}
      <CanvasImage
        src={staticFile("effects-test/frame-b.jpg")}
        width={720}
        height={1280}
      />
      {/* Lapisan ATAS: still A, SATU-SATUNYA efek = filmBurn */}
      <CanvasImage
        src={staticFile("effects-test/frame-a.jpg")}
        width={720}
        height={1280}
        effects={[filmBurn({ progress: burnProgress, seed: 7 })]}
      />
    </AbsoluteFill>
  );
};
