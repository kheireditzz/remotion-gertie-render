#!/usr/bin/env python3
"""Voice lokal multi-karakter (Piper) + timing kata per karakter untuk lip-sync.

JALUR UTAMA tetap Google AI Studio TTS (perintah Kondo) — itu butuh browser login,
tidak bisa dari subagent/pipeline; file ini fallback lokal yang jujur dicatat.
ElevenLabs berbayar DILARANG. TANPA MUSIK: output hanya voice, SFX ditambah audio.py.

Cast: tiap karakter = model Piper sendiri ATAU model sama + pitch/length beda
(hero: ryan length 0.92 pitch 1.00; peragu: ryan length 0.88 pitch 1.12;
pendukung wanita/anak: model en_US-amy / pitch 1.25). Model .onnx TIDAK ada di
workspace saat audit 14 Des 2026 (hanya .onnx.json) — unduh dulu dari
huggingface.co/rhasspy/piper-voices ke voice/ sebelum jalan.

Usage: python3 tools/voice_multi.py script.json voice.wav work/words.json
script.json: {"dur": 100.0, "lines": [{"who":"hero","a":0.0,"b":3.1,"text":"..."}, ...]}
CAST di bawah diedit per video. Output words.json: [{w,start,end,who}] -> captions_big.py
+ lip-sync: di story.js, talk = 1 bila frame/30 di dalam [start,end] kata milik karakter itu
(rick.js: opts.talk 0..1, >0.5 mulut 'o', <=0.5 'small'; toon.js roman: ganti expr mouth
open/o bergantian tiap kata). Contoh helper JS ada di PIPELINE-UPGRADE.md.
"""
import subprocess, json, os, sys, wave
import numpy as np

_V = "voice" if os.path.isdir("voice") else "../../video-345-puddle-taxi/build/voice"
CAST = {
    "hero":       (f"{_V}/en_US-ryan-medium.onnx", 0.90, 0.96, 1.0),
    "neighbor":   (f"{_V}/en_US-joe-medium.onnx", 0.88, 1.12, 1.0),
    "boss":       (f"{_V}/en_GB-alan-medium.onnx", 0.98, 0.88, 1.05),
    "student":    (f"{_V}/en_US-ryan-medium.onnx", 0.86, 1.32, 1.0),
    "seller":     (f"{_V}/en_US-joe-medium.onnx", 0.86, 0.82, 1.0),
    "politician": (f"{_V}/en_GB-alan-medium.onnx", 0.94, 1.08, 1.05),
}
SR = 48000

def sh(cmd, inp=None):
    r = subprocess.run(cmd, input=inp, capture_output=True)
    if r.returncode:
        raise SystemExit(f"GAGAL {' '.join(cmd[:3])}: {r.stderr.decode('utf-8','replace')[:400]}")
    return r

def dur_of(path):
    return float(sh(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                     "-of", "csv=p=0", path]).stdout)

def main():
    script_p, out_wav, words_p = sys.argv[1], sys.argv[2], sys.argv[3]
    S = json.load(open(script_p)); DUR = float(S["dur"]); N = int(DUR * SR)
    os.makedirs("work", exist_ok=True)
    buf = np.zeros(N, np.float32); words = []
    for i, ln in enumerate(S["lines"]):
        who, a, b, text = ln["who"], float(ln["a"]), float(ln["b"]), ln["text"]
        model, length, pitch, vol = CAST[who]
        if not os.path.exists(model):
            raise SystemExit(f"model Piper hilang: {model} (unduh .onnx+ .onnx.json ke voice/ dulu)")
        raw = f"work/ln{i}.wav"
        sh(["piper", "-m", model, "-f", raw, "--length-scale", str(length),
            "--sentence-silence", "0.05"], inp=text.encode())
        trim = f"work/ln{i}_t.wav"
        sh(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af",
            "silenceremove=start_periods=1:start_threshold=-50dB,areverse,"
            "silenceremove=start_periods=1:start_threshold=-50dB,areverse",
            "-ar", str(SR), "-ac", "1", trim])
        d = dur_of(trim); target = b - a
        tempo = max(0.8, min(1.35, d / target))  # jangan stretch ekstrem: tulis ulang naskah
        if abs(d / target - tempo) > 0.01:
            print(f"PERINGATAN baris {i} ({who}): piper {d:.2f}s vs slot {target:.2f}s, atempo dibatasi {tempo:.2f}")
        fit = f"work/ln{i}_f.wav"
        af = f"atempo={tempo:.4f}"
        if abs(pitch - 1.0) > 0.01:  # pitch shift tanpa ubah durasi: asetrate + atempo kompensasi
            af = f"asetrate={SR}*{pitch:.4f},aresample={SR},atempo={tempo/pitch:.4f}"
        sh(["ffmpeg", "-v", "error", "-y", "-i", trim, "-af", f"{af},volume={vol}",
            "-ar", str(SR), "-ac", "1", fit])
        pcm = sh(["ffmpeg", "-v", "error", "-i", fit, "-ac", "1", "-ar", str(SR),
                  "-f", "f32le", "-"]).stdout
        v = np.frombuffer(pcm, np.float32)
        s0 = int(a * SR); e0 = min(N, s0 + len(v)); buf[s0:e0] += v[:e0 - s0]
        real_end = a + len(v) / SR
        disp = text.split(); wts = [max(2, len(w.strip('.,!?:"'))) for w in disp]
        tot = sum(wts); t = a
        for w, wt in zip(disp, wts):
            span = (real_end - a) * wt / tot
            words.append({"w": w, "start": round(t, 3), "end": round(t + span, 3), "who": who})
            t += span
        print(f"baris {i} {who}: {a:.2f}-{real_end:.2f}s  {text[:60]}")
    pcm16 = (np.clip(buf, -1, 1) * 32767).astype(np.int16)
    with wave.open(out_wav, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(pcm16.tobytes())
    json.dump(words, open(words_p, "w"), indent=1)
    print(out_wav, len(pcm16) / SR, "s; words", len(words), "->", words_p)

if __name__ == "__main__":
    main()
