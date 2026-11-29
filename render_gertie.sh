#!/usr/bin/env bash
# Script render otomatis GertieShort untuk Remotion di Termux Android
set -e

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$DIR"

termux-wake-lock 2>/dev/null || true

OUT_DIR="$DIR/out/gertie_frames"
OUTPUT_MP4="$DIR/out/gertie-short.mp4"
EXPORT_SDCARD="/sdcard/Download/GertieShort.mp4"
AUDIO_MIX="$DIR/audio-gertie/mix.wav"

mkdir -p "$OUT_DIR"
mkdir -p "$DIR/out"
export REMOTION_TMP="$HOME/workspace/remotion-tmp"
export TEMP="$HOME/workspace/remotion-tmp"
export TMP="$HOME/workspace/remotion-tmp"
mkdir -p "$REMOTION_TMP"

echo "=========================================="
echo "🎬 Memulai Render Remotion: GertieShort"
echo "=========================================="

FRAMES_ARG="${1:-0-2458}"

echo "➡️ [1/3] Merender frame gambar (Remotion Chromium Headless)..."
npx remotion render src/index.ts GertieShort "$OUT_DIR" --sequence --frames="$FRAMES_ARG" --gl=angle-egl --chromium-flags='{"enable-unsafe-swiftshader": true, "disable-gpu-sandbox": true}' --concurrency=1 --overwrite

echo "➡️ [2/3] Menggabungkan visual & audio (FFmpeg)..."
if [ -f "$OUT_DIR/element-0000.jpeg" ]; then
  PATTERN="$OUT_DIR/element-%04d.jpeg"
elif [ -f "$OUT_DIR/element-0.jpeg" ]; then
  PATTERN="$OUT_DIR/element-%d.jpeg"
else
  PATTERN="$OUT_DIR/element-%d.jpeg"
fi

ffmpeg -y -framerate 30 -i "$PATTERN" -i "$AUDIO_MIX" \
  -c:v libx264 -pix_fmt yuv420p -preset fast -crf 18 \
  -c:a aac -b:a 192k -shortest \
  "$OUTPUT_MP4"

echo "➡️ [3/3] Menyalin video final ke Download..."
mkdir -p /sdcard/Download
cp "$OUTPUT_MP4" "$EXPORT_SDCARD"

echo "=========================================="
echo "✅ RENDER SELESAI!"
echo "📁 Video tersimpan di: $EXPORT_SDCARD"
echo "=========================================="
