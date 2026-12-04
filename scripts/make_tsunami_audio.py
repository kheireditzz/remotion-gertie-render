import asyncio
import base64
import json
import math
import os
import random
import struct
import subprocess
import urllib.request
import wave

SR = 48000
DUR = 90.0
N = int(SR * DUR)

os.makedirs("audio-tsunami", exist_ok=True)
rng = random.Random(42)

# 1. Build 90s SFX + ocean ambience bed
noise = [0.0] * N
lp = 0.0
for i in range(N):
    w = rng.uniform(-1.0, 1.0)
    lp = 0.96 * lp + 0.04 * w
    noise[i] = lp

samples = bytearray()
for i in range(N):
    t = i / SR
    surf_env = 0.14
    if 44.0 <= t < 67.5:
        surf_env = 0.14 + 0.34 * math.sin(min(1.0, (t - 44.0) / 16.0) * math.pi)
    surf = noise[i] * (surf_env * (0.7 + 0.3 * math.sin(t * 1.4)))

    quake = 0.0
    if 33.0 <= t < 43.0:
        qenv = math.sin(((t - 33.0) / 10.0) * math.pi)
        quake = qenv * 0.22 * (math.sin(2 * math.pi * 46 * t) + 0.5 * math.sin(2 * math.pi * 68 * t))
    snap = 0.0
    if 36.5 <= t < 37.8:
        snap = 0.42 * math.exp(-(t - 36.5) * 4.5) * math.sin(2 * math.pi * (140 - 95 * (t - 36.5)) * t)

    siren = 0.0
    if (2.0 <= t < 9.0) or (45.0 <= t < 56.5):
        p = t % 1.4
        if p < 0.65:
            siren = 0.08 * math.sin(2 * math.pi * (640 + 180 * math.sin(p * 4.5)) * t)

    crash = 0.0
    if 57.0 <= t < 63.0:
        crash = 0.42 * math.exp(-(t - 57.0) * 1.2) * (noise[i] * 1.4 + 0.4 * math.sin(2 * math.pi * 55 * t))

    chord = 0.0
    if t >= 79.0:
        cenv = min(1.0, (t - 79.0) / 1.5) * min(1.0, max(0.0, (90.0 - t) / 1.2))
        chord = cenv * 0.10 * (
            math.sin(2 * math.pi * 220 * t)
            + 0.7 * math.sin(2 * math.pi * 277.18 * t)
            + 0.6 * math.sin(2 * math.pi * 329.63 * t)
        )

    fade = min(1.0, t / 0.3) * min(1.0, max(0.0, (DUR - t) / 0.8))
    val = max(-0.85, min(0.85, (surf + quake + snap + siren + crash + chord) * fade))
    s16 = int(val * 32767)
    samples += struct.pack("<hh", s16, s16)

bed_path = "audio-tsunami/bed.wav"
mix_path = "audio-tsunami/mix.wav"
with wave.open(bed_path, "wb") as wf:
    wf.setnchannels(2)
    wf.setsampwidth(2)
    wf.setframerate(SR)
    wf.writeframes(bytes(samples))

# 2. Per-shot synced Indonesian voiceover (Gemini AI Studio TTS if GEMINI_API_KEY set, else free edge-tts id-ID-ArdiNeural)
SHOT_LINES = [
    (0.3, "Bayangkan laut tenang tiba-tiba menghilang di depan matamu. Dalam hitungan menit, dinding air menghantam!"),
    (10.2, "Pagi itu, warga pesisir beraktivitas seperti biasa. Perahu nelayan berlabuh tenang di pelabuhan."),
    (21.2, "Tiba-tiba, air laut surut ratusan meter tanpa peringatan. Kapal langsung kandas di pasir!"),
    (32.2, "Jauh di dasar samudra, lempeng bumi bergeser hebat. Patahan terangkat mendadak, melontarkan miliaran ton air!"),
    (44.2, "Energi raksasa membentuk dinding air setinggi gedung sepuluh lantai. Sirine berbunyi, warga berlari ke bukit!"),
    (57.2, "Gelombang dahsyat menelan dermaga dan merendam rumah pesisir dalam hitungan detik."),
    (68.2, "Ingat tanda alamnya: jika gempa terasa dan laut surut, segera lari ke tempat tinggi!"),
    (79.2, "Kewaspadaan dan bukit tinggi menyelamatkan mereka semua. Subscribe, like, share!"),
]

api_key = os.environ.get("GEMINI_API_KEY", "").strip()
shot_wavs = []

def gen_gemini(text, out_wav):
    url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key={api_key}"
    payload = json.dumps({
        "contents": [{"parts": [{"text": f"Ucapkan dengan tegas, jelas, dan dramatis dalam Bahasa Indonesia: {text}"}]}],
        "generationConfig": {
            "responseModalities": ["AUDIO"],
            "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": "Charon"}}},
        },
    }).encode("utf-8")
    req = urllib.request.Request(url, data=payload, headers={"Content-Type": "application/json"}, method="POST")
    with urllib.request.urlopen(req, timeout=45) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    pcm = base64.b64decode(data["candidates"][0]["content"]["parts"][0]["inlineData"]["data"])
    with wave.open(out_wav, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(24000)
        wf.writeframes(pcm)

async def gen_edge(text, out_mp3):
    import edge_tts
    comm = edge_tts.Communicate(text, "id-ID-ArdiNeural", rate="+6%")
    await comm.save(out_mp3)

for idx, (start_s, line) in enumerate(SHOT_LINES):
    wav_p = f"audio-tsunami/shot_{idx}.wav"
    ok = False
    if api_key:
        try:
            gen_gemini(line, wav_p)
            ok = True
        except Exception as exc:
            print(f"Gemini TTS shot {idx} failed ({exc}), trying edge-tts")
    if not ok:
        try:
            mp3_p = f"audio-tsunami/shot_{idx}.mp3"
            asyncio.run(gen_edge(line, mp3_p))
            subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", mp3_p, "-ar", "48000", "-ac", "2", wav_p], check=True)
            ok = True
        except Exception as exc:
            print(f"edge-tts shot {idx} failed ({exc})")
    if ok:
        shot_wavs.append((start_s, wav_p))

if shot_wavs:
    cmd = ["ffmpeg", "-y", "-v", "error", "-i", bed_path]
    f_parts = ["[0:a]volume=0.45[bed]"]
    mix_labels = ["[bed]"]
    for idx, (start_s, wav_p) in enumerate(shot_wavs, start=1):
        cmd += ["-i", wav_p]
        ms = int(start_s * 1000)
        f_parts.append(f"[{idx}:a]aresample=48000,adelay={ms}|{ms},volume=1.35[v{idx}]")
        mix_labels.append(f"[v{idx}]")
    f_parts.append(f"{''.join(mix_labels)}amix=inputs={len(mix_labels)}:duration=first:normalize=0[out]")
    cmd += ["-filter_complex", ";".join(f_parts), "-map", "[out]", "-ar", "48000", "-ac", "2", mix_path]
    subprocess.run(cmd, check=True)
    print(f"Mixed {len(shot_wavs)} Indonesian 90s voice clips into {mix_path}")
else:
    os.replace(bed_path, mix_path)
    print("No voice clips generated; using 90s SFX bed only")
