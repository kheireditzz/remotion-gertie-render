// Komposisi TEST @remotion/effects v4.0.548 — BUKAN video produksi.
// Tujuan: membuktikan paket effects jalan di pipeline render kita (lokal + GitHub
// Actions, swangle) dan efeknya KELIHATAN di frame tanpa merusak bentuk/warna.
// 720x1280, 30fps, 90 frame = 3,00 dtk. Dua still dari adegan gabungan-test v5:
//   frame-a (f200, jalan + bus) — lapisan ATAS, terbakar habis f45-80
//   frame-b (f600, bus + penumpang) — lapisan BAWAH, muncul setelah burn + hujan
// Efek yang diuji (5): glow, vignette, lightLeak (lapisan A) + rainFall (lapisan B)
//   + filmBurn sebagai transisi antar lapisan (progress digerakkan useCurrentFrame).
// CATATAN ARSITEKTUR (docs remotion.dev/docs/effects/api): prop `effects` HANYA
// didukung <Solid>, <HtmlInCanvas>, <Video>, <Img>, <CanvasImage>, <AnimatedImage>,
// <Gif>, <RemotionRiveCanvas>, @remotion/shapes — TIDAK <ThreeCanvas>. Jadi efek
// 2D ini TIDAK bisa langsung membungkus render three.js kita; jalur pakainya:
//   (1) transisi antar scene (filmBurn/wipe di TransitionSeries),
//   (2) layer <Video>/<CanvasImage>/<HtmlInCanvas> di atas/di antara scene,
//   (3) pass kedua: render 3D dulu, lalu komposisi <Video effects={...}>.
// Komposisi ini membuktikan jalur (2): CanvasImage + effects.
import {
  AbsoluteFill,
  CanvasImage,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { glow } from "@remotion/effects/glow";
import { vignette } from "@remotion/effects/vignette";
import { lightLeak } from "@remotion/effects/light-leak";
import { filmBurn } from "@remotion/effects/film-burn";
import { rainFall } from "@remotion/effects/rain-fall";

export const EffectsTest: React.FC = () => {
  const frame = useCurrentFrame();
  const burnProgress = interpolate(frame, [45, 80], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill>
      {/* Lapisan BAWAH: hujan di atas still B (kelihatan setelah lapisan A terbakar) */}
      <CanvasImage
        src={staticFile("effects-test/frame-b.jpg")}
        width={720}
        height={1280}
        effects={[
          glow({ radius: 24, intensity: 1.2, threshold: 0.55 }),
          vignette({ amount: 0.55 }),
          rainFall({
            time: frame / 30,
            drops: 12000,
            opacity: 0.6,
            speed: 100,
            size: 2,
            wind: 0,
          }),
        ]}
      />
      {/* Lapisan ATAS: still A + glow + vignette + light leak, terbakar f45-80 */}
      <CanvasImage
        src={staticFile("effects-test/frame-a.jpg")}
        width={720}
        height={1280}
        effects={[
          glow({ radius: 24, intensity: 1.2, threshold: 0.55 }),
          vignette({ amount: 0.55 }),
          lightLeak({ progress: 0.5, seed: 7 }),
          filmBurn({ progress: burnProgress, seed: 7 }),
        ]}
      />
    </AbsoluteFill>
  );
};
