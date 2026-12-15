"""Audio Video 381 sunflower-lamp-guide: voice + SFX aksi SAJA. TANPA MUSIK MUTLAK.
Cue mendarat di pop caption / frame aksi shot. Output mix_raw.wav -> loudnorm -14 LUFS di stitch."""
import numpy as np, subprocess, wave

SR = 48000
DUR = 94.54
N = int(DUR * SR)
rng = np.random.default_rng(252)

def load_voice(path="voice.wav"):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1",
                          "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout
    v = np.frombuffer(raw, np.float32).copy()
    out = np.zeros(N, np.float32); out[:min(N, len(v))] = v[:N]; return out

def env(n, a=0.005, d=0.25):
    t = np.arange(n) / SR
    return np.minimum(1, t / a) * np.exp(-t / d)

def tone(f0, f1, dur, gain=0.5, kind="sine", decay=0.18):
    n = int(dur * SR); t = np.arange(n) / SR
    f = f0 + (f1 - f0) * (t / dur)
    ph = 2 * np.pi * np.cumsum(f) / SR
    w = np.sin(ph) if kind == "sine" else np.sign(np.sin(ph)) * 0.6
    return (w * env(n, 0.004, decay) * gain).astype(np.float32)

def noise(dur, gain=0.4, lp=0.25, decay=0.2, sweep=0.0):
    n = int(dur * SR); x = rng.standard_normal(n).astype(np.float32)
    y = np.zeros(n, np.float32); a = lp
    for i in range(n):
        aa = max(0.02, min(0.95, a + sweep * i / n))
        y[i] = y[i-1] + aa * (x[i] - y[i-1]) if i else x[i] * aa
    return y * env(n, 0.01, decay) * gain * 2.2

def mix_sigs(*sigs):
    n = max(len(s) for s in sigs); out = np.zeros(n, np.float32)
    for s in sigs: out[:len(s)] += s
    return out

def pop(): return tone(620, 180, 0.14, 0.55, decay=0.05)
def ding(f=1560): return mix_sigs(tone(f, f, 0.5, 0.34, decay=0.22), tone(f*2.02, f*2.02, 0.35, 0.14, decay=0.14))
def whoosh(): return noise(0.55, 0.5, lp=0.06, decay=0.3, sweep=0.5)
def knock(): return tone(900, 1600, 0.16, 0.3, decay=0.08)
def knock(): return mix_sigs(tone(180, 90, 0.16, 0.7, decay=0.06), noise(0.08, 0.3, lp=0.4, decay=0.04))
def thud(): return mix_sigs(tone(110, 55, 0.3, 0.8, decay=0.14), noise(0.18, 0.35, lp=0.15, decay=0.1))
def ignite(): return mix_sigs(noise(0.5, 0.55, lp=0.1, decay=0.35, sweep=0.4), tone(140, 320, 0.4, 0.25, decay=0.25))
def engine(dur=1.1):
    n = int(dur * SR); t = np.arange(n) / SR
    f = 55 + 75 * np.minimum(1, t / 0.35) + 8 * np.sin(t * 40)
    w = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.32 + np.sin(2 * np.pi * np.cumsum(f * 2) / SR) * 0.18
    return (w * np.minimum(1, t / 0.06) * np.exp(-np.maximum(0, t - dur + 0.3) / 0.18)).astype(np.float32)
def buzz(): return tone(120, 120, 0.7, 0.16, kind="square", decay=0.5)
def pop(): return noise(0.9, 0.42, lp=0.5, decay=0.55)
def ding_low(): return mix_sigs(noise(0.45, 0.6, lp=0.45, decay=0.28, sweep=-0.3), tone(520, 140, 0.3, 0.35, decay=0.12))
def boom(): return mix_sigs(noise(0.85, 0.55, lp=0.05, decay=0.5, sweep=0.75), tone(300, 900, 0.7, 0.16, decay=0.4))
def catch(): return mix_sigs(knock(), ding(1244))
def tinkle(): return noise(1.6, 0.30, lp=0.55, decay=1.2)
def slip(): return mix_sigs(tone(700, 240, 0.32, 0.32, decay=0.2), thud())
def cheer(dur=1.2):
    x = noise(dur, 0.5, lp=0.35, decay=2.5)
    t = np.arange(len(x)) / SR
    swell = np.sin(np.pi * np.minimum(1, t / dur)) ** 1.5
    return x * swell * (0.8 + 0.3 * np.sin(t * 23))
def slam(): return mix_sigs(thud(), noise(0.22, 0.5, lp=0.3, decay=0.1), tone(320, 140, 0.2, 0.3, decay=0.09))
def jingle():
    sigs = []
    for i, f in enumerate([2093, 2637, 3136, 2637, 2093]):
        s = ding(f) * 0.55; pad = np.zeros(int(i * 0.07 * SR) + len(s), np.float32); pad[int(i*0.07*SR):] = s; sigs.append(pad)
    return mix_sigs(*sigs)
def clap(): return mix_sigs(noise(0.09, 0.8, lp=0.7, decay=0.035), tone(900, 500, 0.08, 0.4, decay=0.04))
def ring():
    sigs = []
    for i in range(3):
        s = mix_sigs(tone(1244, 1244, 0.32, 0.2, decay=0.3), tone(1866, 1866, 0.32, 0.12, decay=0.3))
        pad = np.zeros(int(i * 0.42 * SR) + len(s), np.float32); pad[int(i*0.42*SR):] = s; sigs.append(pad)
    return mix_sigs(*sigs)
def pageflip(): return noise(0.35, 0.4, lp=0.65, decay=0.16, sweep=-0.4)
def stamp(): return mix_sigs(thud(), tone(240, 120, 0.18, 0.5, decay=0.08))
def tinkle():
    sigs = []
    for i, f in enumerate([2637, 3136, 3520, 3136]):
        s = ding(f) * 0.4; pad = np.zeros(int(i * 0.09 * SR) + len(s), np.float32); pad[int(i*0.09*SR):] = s; sigs.append(pad)
    return mix_sigs(*sigs)
def keys_click():
    sigs = []
    for i in range(7):
        s = noise(0.045, 0.5, lp=0.8, decay=0.02)
        pad = np.zeros(int(i * 0.13 * SR) + len(s), np.float32); pad[int(i*0.13*SR):] = s; sigs.append(pad)
    return mix_sigs(*sigs)
def birds():
    sigs = []
    for i, f in enumerate([3200, 3800, 3400]):
        s = tone(f, f * 1.25, 0.14, 0.12, decay=0.08)
        pad = np.zeros(int(i * 0.22 * SR) + len(s), np.float32); pad[int(i*0.22*SR):] = s; sigs.append(pad)
    return mix_sigs(*sigs)

# (sfx, detik, gain) — mendarat di kata pemicu / frame aksi
CUES = [
    (pop(),0.03,0.5),
    (ding(1560),1.55,0.42),
    (whoosh(),2.64,0.5),
    (ding(1560),4.16,0.42),
    (whoosh(),5.24,0.5),
    (ding(1560),6.76,0.42),
    (whoosh(),7.85,0.5),
    (ding(1560),9.37,0.42),
    (whoosh(),10.82,0.5),
    (ding(1560),12.34,0.42),
    (whoosh(),13.42,0.5),
    (ding(1560),14.94,0.42),
    (whoosh(),16.03,0.5),
    (ding(1560),17.55,0.42),
    (whoosh(),18.64,0.5),
    (ding(1560),20.16,0.42),
    (cheer(),20.46,0.38),
    (whoosh(),21.24,0.5),
    (ding(1560),22.76,0.42),
    (whoosh(),23.85,0.5),
    (ding(1560),25.37,0.42),
    (whoosh(),26.45,0.5),
    (ding(1560),27.97,0.42),
    (whoosh(),29.06,0.5),
    (ding(1560),30.58,0.42),
    (whoosh(),31.67,0.5),
    (ding(1560),33.19,0.42),
    (whoosh(),34.27,0.5),
    (ding(1560),35.79,0.42),
    (whoosh(),36.88,0.5),
    (ding(1560),38.40,0.42),
    (whoosh(),39.49,0.5),
    (ding(1560),41.01,0.42),
    (whoosh(),42.09,0.5),
    (ding(1560),43.61,0.42),
    (whoosh(),44.70,0.5),
    (ding(1560),46.22,0.42),
    (whoosh(),47.30,0.5),
    (ding(1560),48.82,0.42),
    (whoosh(),49.72,0.5),
    (ding(1560),51.24,0.42),
    (whoosh(),52.33,0.5),
    (ding(1560),53.85,0.42),
    (whoosh(),54.94,0.5),
    (ding(1560),56.46,0.42),
    (whoosh(),57.54,0.5),
    (ding(1560),59.06,0.42),
    (cheer(),59.36,0.38),
    (whoosh(),60.15,0.5),
    (ding(1560),61.67,0.42),
    (cheer(),61.97,0.38),
    (whoosh(),62.76,0.5),
    (ding(1560),64.28,0.42),
    (whoosh(),65.36,0.5),
    (ding(1560),66.88,0.42),
    (whoosh(),67.97,0.5),
    (ding(1560),69.49,0.42),
    (whoosh(),70.57,0.5),
    (ding(1560),72.09,0.42),
    (whoosh(),73.18,0.5),
    (ding(1560),74.70,0.42),
    (whoosh(),75.79,0.5),
    (ding(1560),77.31,0.42),
    (whoosh(),78.76,0.5),
    (ding(1560),80.28,0.42),
    (whoosh(),81.36,0.5),
    (ding(1560),82.88,0.42),
    (whoosh(),83.97,0.5),
    (ding(1560),85.49,0.42),
    (whoosh(),86.57,0.5),
    (ding(1560),88.09,0.42),
    (cheer(),88.39,0.38),
    (whoosh(),89.18,0.5),
    (ding(1560),90.70,0.42),
    (whoosh(),91.79,0.5),
    (ding(1560),93.31,0.42),
]
def main():
    sfx = np.zeros(N, np.float32)
    for sig, t0, gain in CUES:
        i = int(t0 * SR); j = min(N, i + len(sig))
        if i < N and j > i:
            sfx[i:j] += sig[:j - i] * gain
    mix = load_voice() + sfx * 0.42
    mix = np.tanh(mix * 0.95) / np.tanh(0.95)
    fade = int(0.04 * SR); mix[-fade:] *= np.linspace(1, 0, fade)
    pcm = (np.clip(mix, -1, 1) * 32767).astype(np.int16)
    subprocess.run(["ffmpeg","-v","error","-y","-f","s16le","-ar",str(SR),"-ac","1","-i","-","-c:a","flac","mix_raw.flac"],input=pcm.tobytes(),check=True)
    print(f"mix_raw.flac {len(pcm)/SR:.2f}s, {len(CUES)} SFX hit - musik: TIDAK ADA, voice+SFX saja")

if __name__ == "__main__":
    main()
