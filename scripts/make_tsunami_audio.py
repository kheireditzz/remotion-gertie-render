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
DUR = 45.0
N = int(SR * DUR)

os.makedirs("audio-tsunami", exist_ok=True)
rng = random.Random(42)

# 1. Build 45s SFX + ocean ambience bed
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
    if 17.0 <= t < 35.5:
        surf_env = 0.14 + 0.36 * math.sin(min(1.0, (t - 17.0) / 14.0) * math.pi)
    surf = noise[i] * (surf_env * (0.7 + 0.3 * math.sin(t * 1.4)))

    quake = 0.0
    if 8.2 <= t < 16.5:
        qenv = math.sin(((t - 8.2) / 8.3) * math.pi)
        quake = qenv * 0.22 * (math.sin(2 * math.pi * 46 * t) + 0.5 * math.sin(2 * math.pi * 68 * t))
    snap = 0.0
    if 9.5 <= t < 10.6:
        snap = 0.45 * math.exp(-(t - 9.5) * 4.5) * math.sin(2 * math.pi * (140 - 95 * (t - 9.5)) * t)

    siren = 0.0
    if 18.0 <= t < 27.5:
        p = (t - 18.0) % 1.5
        if p < 0.7:
            siren = 0.09 * math.sin(2 * math.pi * (640 + 180 * math.sin(p * 4.5)) * t)

    crash = 0.0
    if 28.0 <= t < 33.0:
        crash = 0.42 * math.exp(-(t - 28.0) * 1.3) * (noise[i] * 1.4 + 0.4 * math.sin(2 * math.pi * 55 * t))

    chord = 0.0
    if t >= 36.0:
        cenv = min(1.0, (t - 36.0) / 1.5) * min(1.0, max(0.0, (45.0 - t) / 1.2))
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

# 2. Optional Google AI Studio (Gemini TTS) narration
SCRIPT = (
    "The ocean vanished without warning. Boats dropped onto dry sand. "
    "Deep undersea, the fault snapped upward, shoving billions of tons of water. "
    "A thirty meter wall of water raced toward the town. Everyone ran uphill! "
    "The surge swallowed the harbor in seconds. "
    "High ground saved them all. Subscribe, like, and share!"
)

api_key = os.environ.get("GEMINI_API_KEY", "").strip()
voice_wav = "audio-tsunami/voice.wav"
has_voice = False

if api_key:
    try:
        url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key={api_key}"
        payload = json.dumps({
            "contents": [{"parts": [{"text": f"Speak dramatically like a viral short documentary narrator, clear steady pace: {SCRIPT}"}]}],
            "generationConfig": {
                "responseModalities": ["AUDIO"],
                "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": "Charon"}}},
            },
        }).encode("utf-8")
        req = urllib.request.Request(url, data=payload, headers={"Content-Type": "application/json"}, method="POST")
        with urllib.request.urlopen(req, timeout=60) as resp:
            data = json.loads(resp.read().decode("utf-8"))
        b64 = data["candidates"][0]["content"]["parts"][0]["inlineData"]["data"]
        pcm = base64.b64decode(b64)
        with wave.open(voice_wav, "wb") as wf:
            wf.setnchannels(1)
            wf.setsampwidth(2)
            wf.setframerate(24000)
            wf.writeframes(pcm)
        has_voice = True
        print("Generated Gemini AI Studio TTS voiceover")
    except Exception as exc:
        print(f"Gemini TTS skipped ({exc}); using SFX bed only")

if has_voice:
    subprocess.run([
        "ffmpeg", "-y", "-v", "error",
        "-i", bed_path, "-i", voice_wav,
        "-filter_complex", "[0:a]volume=0.55[bed];[1:a]aresample=48000,apad=whole_dur=45,volume=1.35[vo];[bed][vo]amix=inputs=2:duration=first:normalize=0[out]",
        "-map", "[out]", "-ar", "48000", "-ac", "2", mix_path,
    ], check=True)
else:
    os.replace(bed_path, mix_path)

print("Wrote", mix_path)
