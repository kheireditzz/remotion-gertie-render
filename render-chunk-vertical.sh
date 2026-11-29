#!/bin/bash
# render-chunk-vertical.sh — render SATU segmen 70 frame MolassesVertical (1080x1920, 30fps)
# + rakit episode begitu batas episode tercapai. Dipanggil cron tiap 25 menit; flock mencegah tumpang tindih.
# State: out/molasses-vertical/render-state.txt = frame awal berikutnya (mulai 0).
# Segmen TIDAK PERNAH melewati batas episode (2986, 5866) supaya tiap episode dijahit dari segmen utuh.
# Episode (frame @30fps, audio dari mix.wav yang sama):
#   Ep1 f 0-2985    (2986 frame, 99,5333 dtk; audio 0-99,5333)
#   Ep2 f 2986-5865 (2880 frame, 96 dtk;      audio 99,5333-195,5333)
#   Ep3 f 5866-8733 (2868 frame, 95,6 dtk;    audio 195,5333-291,12)
# Kecepatan terukur (tes 30 frame vertikal, 29 Nov 2026): 551 dtk/30 frame (bundle + render),
# steady-state ~13-17 dtk/frame — 70 frame/run ≈ 17-23 menit, aman di bawah batas exec ~29 menit.
set -u
PROJ="$HOME/workspace/remotion-cartoon"
OUT="$PROJ/out/molasses-vertical"
STATE="$OUT/render-state.txt"
FAILS="$OUT/render-fails.txt"
LOCK="$OUT/render.lock"
LOG="$OUT/render.log"
TOTAL=8734
CHUNK=70
EP1_END=2986
EP2_END=5866
MIX="$PROJ/audio-molasses/mix.wav"

mkdir -p "$OUT"
[ -f "$STATE" ] || echo 0 > "$STATE"
[ -f "$FAILS" ] || echo 0 > "$FAILS"

exec 9>"$LOCK"
if ! flock -n 9; then
  echo "$(date -Iseconds) SKIP: render sedang berjalan" >> "$LOG"
  exit 0
fi

START=$(cat "$STATE")
NFAIL=$(cat "$FAILS")
RENDERED_THIS_RUN=0

# ---------- rakit satu episode: $1=nomor, $2=frame awal, $3=frame akhir (inklusif), $4=audio mulai (dtk), $5=durasi audio (dtk) ----------
assemble_episode() {
  local EP=$1 F0=$2 F1=$3 ASS=$4 ADUR=$5
  local V="$OUT/ep${EP}-video.mp4" F="$OUT/ep${EP}.mp4" NFR=$((F1 - F0 + 1))
  if [ -f "$OUT/ep${EP}-done.txt" ]; then echo "$(date -Iseconds) EP$EP: sudah dirakit" >> "$LOG"; return 0; fi
  echo "$(date -Iseconds) EP$EP: mulai rakit frame $F0-$F1 ($NFR frame)" >> "$LOG"
  cd "$OUT" || return 1
  : > "$OUT/concat-ep${EP}.txt"
  for f in $(ls seg-*.mp4 2>/dev/null | sort -t- -k2 -n); do
    local s=${f#seg-}; s=${s%%-*}; local e=${f##*-}; e=${e%.mp4}
    if [ "$s" -ge "$F0" ] && [ "$e" -le "$F1" ]; then echo "file '$f'" >> "$OUT/concat-ep${EP}.txt"; fi
  done
  local NSEG=$(grep -c "^file" "$OUT/concat-ep${EP}.txt" || true)
  echo "$(date -Iseconds) EP$EP: $NSEG segmen dalam daftar concat" >> "$LOG"
  [ "$NSEG" -eq 0 ] && { echo "$(date -Iseconds) EP$EP-FAIL: tidak ada segmen" >> "$LOG"; return 1; }
  ffmpeg -y -v error -f concat -safe 0 -i "$OUT/concat-ep${EP}.txt" -c copy "$V" >> "$LOG" 2>&1 || { echo "$(date -Iseconds) EP$EP-FAIL concat" >> "$LOG"; return 1; }
  local VDUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$V")
  local VOK=$(python3 -c "print(1 if abs(float('$VDUR') - $NFR/30) < 0.3 else 0)" 2>/dev/null || echo 0)
  echo "$(date -Iseconds) EP$EP: video $VDUR dtk (harap $(python3 -c "print(round($NFR/30,3))"))" >> "$LOG"
  [ "$VOK" != "1" ] && { echo "$(date -Iseconds) EP$EP-FAIL durasi video $VDUR" >> "$LOG"; return 1; }
  ffmpeg -y -v error -i "$V" -ss "$ASS" -t "$ADUR" -i "$MIX" -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac "$F" >> "$LOG" 2>&1 || { echo "$(date -Iseconds) EP$EP-FAIL mux" >> "$LOG"; return 1; }
  ffmpeg -v error -i "$F" -f null - >> "$LOG" 2>&1 || { echo "$(date -Iseconds) EP$EP-FAIL decode" >> "$LOG"; return 1; }
  local FDUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$F")
  echo "$(date -Iseconds) EP$EP: $F durasi $FDUR dtk" >> "$LOG"
  echo DONE > "$OUT/ep${EP}-done.txt"
  echo "$(date -Iseconds) EP$EP: selesai -> $F" >> "$LOG"
  return 0
}

# ---------- episode yang batasnya sudah tercapai, rakit bila belum (mis. run sebelumnya mati setelah chunk terakhir) ----------
[ "$START" -ge "$EP1_END" ] && assemble_episode 1 0 2985 0 99.5333
[ "$START" -ge "$EP2_END" ] && assemble_episode 2 2986 5865 99.5333 96

# ---------- bakar subtitle kata-per-kata ke episode yang sudah dirakit (satu run khusus, tanpa render chunk) ----------
burn_subs() {
  local EP=$1
  local F="$OUT/ep${EP}.mp4" SUB="$OUT/ep${EP}-sub.mp4"
  if [ ! -f "$OUT/ep${EP}-done.txt" ] || [ -f "$OUT/ep${EP}-subbed.txt" ]; then return 1; fi
  echo "$(date -Iseconds) SUB$EP: mulai bakar subtitle ke ep${EP}.mp4" >> "$LOG"
  ffmpeg -y -v error -i "$F" -vf "subtitles=$OUT/ep${EP}.ass:fontsdir=$HOME/workspace/fonts" -c:v libx264 -preset veryfast -crf 16 -pix_fmt yuv420p -c:a copy "$SUB" >> "$LOG" 2>&1 || { echo "$(date -Iseconds) SUB$EP-FAIL burn" >> "$LOG"; return 1; }
  ffmpeg -v error -i "$SUB" -f null - >> "$LOG" 2>&1 || { echo "$(date -Iseconds) SUB$EP-FAIL decode" >> "$LOG"; rm -f "$SUB"; return 1; }
  mv "$SUB" "$F"
  echo DONE > "$OUT/ep${EP}-subbed.txt"
  echo "$(date -Iseconds) SUB$EP: selesai -> $F (dengan subtitle)" >> "$LOG"
  return 0
}
for EP in 1 2 3; do
  if [ -f "$OUT/ep${EP}-done.txt" ] && [ ! -f "$OUT/ep${EP}-subbed.txt" ]; then
    burn_subs "$EP" && exit 0 || exit 1
  fi
done

# ---------- semua frame selesai: rakit Ep3 + QA (QA hanya di run tanpa render chunk, supaya tidak kehabisan waktu) ----------
if [ "$START" -ge "$TOTAL" ]; then
  assemble_episode 3 5866 8733 195.5333 95.5867
  if [ -f "$OUT/ep3-done.txt" ] && [ ! -f "$OUT/qa-ep3-done.txt" ] && [ -f "$PROJ/scripts/short_qa.py" ]; then
    echo "$(date -Iseconds) QA: mulai short_qa.py untuk ep3.mp4" >> "$LOG"
    python3 "$PROJ/scripts/short_qa.py" "$OUT/ep3.mp4" "$OUT/qa-ep3" "$OUT/qa-ep3-shots.json" >> "$LOG" 2>&1 \
      && echo DONE > "$OUT/qa-ep3-done.txt" \
      && echo "$(date -Iseconds) QA: selesai" >> "$LOG" \
      || echo "$(date -Iseconds) QA: short_qa.py error (lihat log)" >> "$LOG"
  fi
  [ -f "$OUT/ep3-done.txt" ] && echo "$(date -Iseconds) DONE: semua episode selesai" >> "$LOG"
  exit 0
fi

# ---------- render satu chunk (dipotong di batas episode berikutnya) ----------
END=$((START + CHUNK - 1))
NEXTB=$TOTAL
[ "$START" -lt "$EP1_END" ] && NEXTB=$EP1_END
[ "$START" -ge "$EP1_END" ] && [ "$START" -lt "$EP2_END" ] && NEXTB=$EP2_END
[ $((NEXTB - 1)) -lt "$END" ] && END=$((NEXTB - 1))
[ "$END" -ge "$TOTAL" ] && END=$((TOTAL - 1))
FRAMES=$((END - START + 1))
OUTFILE="$OUT/seg-${START}-${END}.tmp.mp4"
FINAL="$OUT/seg-${START}-${END}.mp4"

echo "$(date -Iseconds) START chunk $START-$END ($FRAMES frame)" >> "$LOG"
cd "$PROJ" || exit 1
export REMOTION_TMP="$HOME/workspace/remotion-tmp" TEMP="$HOME/workspace/remotion-tmp" TMP="$HOME/workspace/remotion-tmp"
npx remotion render src/index.ts MolassesVertical "$OUTFILE" --codec=h264 --crf 16 --concurrency=1 --frames=${START}-${END} --chromium-flags='{"enable-unsafe-swiftshader": true}' --timeout=180000 >> "$LOG" 2>&1
RC=$?
if [ $RC -ne 0 ]; then
  echo "$(date -Iseconds) FAIL chunk $START-$END rc=$RC" >> "$LOG"
  rm -f "$OUTFILE"
  echo $((NFAIL + 1)) > "$FAILS"
  exit 1
fi
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUTFILE" 2>/dev/null)
EXP=$(python3 -c "print($FRAMES/30)")
OK=$(python3 -c "d=float('$DUR'); e=$EXP; print(1 if abs(d-e) < 0.15 else 0)" 2>/dev/null || echo 0)
if [ "$OK" != "1" ]; then
  echo "$(date -Iseconds) FAIL-VERIFY chunk $START-$END dur=$DUR exp=$EXP" >> "$LOG"
  rm -f "$OUTFILE"
  echo $((NFAIL + 1)) > "$FAILS"
  exit 1
fi
mv "$OUTFILE" "$FINAL"
echo $((END + 1)) > "$STATE"
echo 0 > "$FAILS"
RENDERED_THIS_RUN=1
# bersihkan bundle temp Remotion (tiap render menyalin public/ ~1,3 GB dan tidak menghapusnya)
rm -rf "$HOME/workspace/remotion-tmp"/remotion-webpack-bundle-* "$HOME/workspace/remotion-tmp"/remotion-v4.0.547-assets* 2>/dev/null
echo "$(date -Iseconds) OK chunk $START-$END -> $FINAL (next: $((END+1))/$TOTAL)" >> "$LOG"

# ---------- rakit episode yang batasnya baru tercapai (tanpa QA di run ini) ----------
NEWSTART=$((END + 1))
[ "$NEWSTART" -ge "$EP1_END" ] && assemble_episode 1 0 2985 0 99.5333
[ "$NEWSTART" -ge "$EP2_END" ] && assemble_episode 2 2986 5865 99.5333 96
[ "$NEWSTART" -ge "$TOTAL" ] && assemble_episode 3 5866 8733 195.5333 95.5867
exit 0
