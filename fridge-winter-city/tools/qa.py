#!/usr/bin/env python3
"""QA final satu perintah (tanpa cv2): ffprobe, freeze/black, loudness, luma, contact sheet, diff gerak.

Usage: python3 tools/qa.py out/<slug>-final-subbed.mp4 [--sheet out/qa_sheet.jpg]
qa_motion.py kit (tools/qa_motion.py) butuh opencv: pip install opencv-python-headless
lalu: python3 tools/qa_motion.py <preview.mp4>  (target PASS: >=95% moving, dead <=4.5%,
longest dead <=0.7s, moving area >=30%, komposisi <=2.2s, hard cuts <=2)
"""
import subprocess, sys, json, statistics

def run(cmd):
    return subprocess.run(cmd, capture_output=True, text=True)

def main():
    v = sys.argv[1]
    sheet = sys.argv[sys.argv.index("--sheet") + 1] if "--sheet" in sys.argv else "out/qa_sheet.jpg"
    pr = run(["ffprobe", "-v", "error", "-show_entries",
              "format=duration,size:stream=codec_name,width,height,r_frame_rate,sample_rate,channels",
              "-of", "json", v])
    d = json.loads(pr.stdout)
    vs = next(s for s in d["streams"] if s["codec_name"] == "h264")
    dur = float(d["format"]["duration"])
    print(f"ffprobe: {vs['width']}x{vs['height']} {vs['r_frame_rate']} dur={dur:.2f}s size={int(d['format']['size'])/1e6:.1f}MB")
    assert (vs["width"], vs["height"]) == (1080, 1920), "BUKAN 1080x1920"
    print("durasi OK 90-110" if 90 <= dur <= 111 else f"PERINGATAN durasi {dur:.1f}s di luar 90-110 (contoh/probe saja yang boleh)")
    fb = run(["ffmpeg", "-i", v, "-vf", "freezedetect=n=0.0005:d=0.4,blackdetect=d=0.05:pix_th=0.10",
              "-an", "-f", "null", "-"]).stderr
    hits = [l for l in fb.splitlines() if "freeze_start" in l or "black_start" in l]
    print("freeze/black:", hits if hits else "bersih")
    eb = run(["ffmpeg", "-i", v, "-af", "ebur128=peak=true", "-f", "null", "-"]).stderr
    loud = [l.strip() for l in eb.splitlines() if l.strip().startswith(("I:", "Peak:"))][-2:]
    print("loudness:", " | ".join(loud), "(target I=-14 LUFS, TP<=-1.5)")
    # luma per detik + frame diff (jitter/getar kasar) via rawvideo kecil
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", v, "-vf", "fps=2,scale=54:96",
                          "-pix_fmt", "gray", "-f", "rawvideo", "-"], capture_output=True).stdout
    import numpy as np
    F = np.frombuffer(raw, np.uint8).reshape(-1, 96, 54).astype(np.float32)
    luma = F.mean(axis=(1, 2)); diff = np.abs(np.diff(F, axis=0)).mean(axis=(1, 2))
    print(f"luma mean={luma.mean():.1f} min={luma.min():.1f} max={luma.max():.1f} (target rata-rata 100-130)")
    print(f"diff/0.5s mean={diff.mean():.2f} max={diff.max():.2f} lonjakan>40: {int((diff>40).sum())} (flash tak terencana = gagal)")
    run(["ffmpeg", "-v", "error", "-y", "-i", v, "-vf", "fps=1,scale=180:-1,tile=10x11",
         "-frames:v", "1", sheet])
    print("contact sheet:", sheet, "(cek mata: monoton <=30% mirip, wajah utuh, caption tidak menimpa)")

if __name__ == "__main__":
    main()
