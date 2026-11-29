#!/bin/bash
# render-continuous.sh — render Molasses vertikal TERUS-MENERUS tanpa jeda cron.
# Memanggil render-chunk-vertical.sh berulang sampai QA episode 3 selesai.
# Cron molasses-render tetap aktif sebagai cadangan (flock mencegah tumpang tindih)
# dan untuk mengirim episode ke chat. Dijalankan detached (setsid nohup).
PROJ="$HOME/workspace/remotion-cartoon"
OUT="$PROJ/out/molasses-vertical"
LOG="$OUT/continuous.log"
STATE="$OUT/render-state.txt"
FAIL=0
FINALTRIES=0
echo "$(date -Iseconds) CONTINUOUS: mulai loop render" >> "$LOG"
while [ ! -f "$OUT/qa-ep3-done.txt" ]; do
  BEFORE=$(cat "$STATE" 2>/dev/null || echo 0)
  bash "$PROJ/render-chunk-vertical.sh"
  RC=$?
  AFTER=$(cat "$STATE" 2>/dev/null || echo 0)
  if [ $RC -eq 0 ]; then
    FAIL=0
  else
    FAIL=$((FAIL + 1))
    echo "$(date -Iseconds) CONTINUOUS: driver gagal (rc=$RC), gagal beruntun=$FAIL" >> "$LOG"
    if [ "$FAIL" -ge 5 ]; then
      echo "$(date -Iseconds) CONTINUOUS: BERHENTI setelah 5 kegagalan beruntun — cron akan mengambil alih" >> "$LOG"
      exit 1
    fi
    sleep 30
  fi
  # bila state tidak maju (render lain sedang jalan / burn / rakit), jeda lebih lama
  if [ "$BEFORE" = "$AFTER" ]; then
    sleep 120
  else
    sleep 5
  fi
  # pengaman: bila semua frame sudah dirender tapi QA belum selesai setelah 3 percobaan, serahkan ke cron
  if [ "$AFTER" -ge 8734 ] && [ ! -f "$OUT/qa-ep3-done.txt" ]; then
    FINALTRIES=$((FINALTRIES + 1))
    [ "$FINALTRIES" -ge 3 ] && { echo "$(date -Iseconds) CONTINUOUS: frame selesai, QA diserahkan ke cron" >> "$LOG"; exit 0; }
  fi
done
echo "$(date -Iseconds) CONTINUOUS: selesai — semua episode + QA done" >> "$LOG"
exit 0
