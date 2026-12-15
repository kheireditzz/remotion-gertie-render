"""Audio Video 363 dust-butterfly-cleaning-service: voice + SFX aksi SAJA. TANPA MUSIK MUTLAK.
Cue mendarat di pop caption / frame aksi shot. Output mix_raw.wav -> loudnorm -14 LUFS di stitch."""
import numpy as np, subprocess, wave

SR = 48000
DUR = 94.16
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
def squeak(): return tone(900, 1600, 0.16, 0.3, decay=0.08)
def knock(): return mix_sigs(tone(180, 90, 0.16, 0.7, decay=0.06), noise(0.08, 0.3, lp=0.4, decay=0.04))
def thud(): return mix_sigs(tone(110, 55, 0.3, 0.8, decay=0.14), noise(0.18, 0.35, lp=0.15, decay=0.1))
def ignite(): return mix_sigs(noise(0.5, 0.55, lp=0.1, decay=0.35, sweep=0.4), tone(140, 320, 0.4, 0.25, decay=0.25))
def engine(dur=1.1):
    n = int(dur * SR); t = np.arange(n) / SR
    f = 55 + 75 * np.minimum(1, t / 0.35) + 8 * np.sin(t * 40)
    w = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.32 + np.sin(2 * np.pi * np.cumsum(f * 2) / SR) * 0.18
    return (w * np.minimum(1, t / 0.06) * np.exp(-np.maximum(0, t - dur + 0.3) / 0.18)).astype(np.float32)
def buzz(): return tone(120, 120, 0.7, 0.16, kind="square", decay=0.5)
def spray(): return noise(0.9, 0.42, lp=0.5, decay=0.55)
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
    (whoosh(),0.02,0.42),
    (spray(),0.55,0.38),
    (spray(),1.15,0.34),
    (pop(),1.75,0.36),
    (whoosh(),2.63,0.42),
    (spray(),3.16,0.38),
    (spray(),3.76,0.34),
    (pop(),4.36,0.36),
    (whoosh(),5.59,0.42),
    (spray(),6.12,0.38),
    (spray(),6.72,0.34),
    (pop(),7.32,0.36),
    (whoosh(),8.01,0.42),
    (spray(),8.54,0.38),
    (spray(),9.14,0.34),
    (pop(),9.74,0.36),
    (whoosh(),10.98,0.42),
    (spray(),11.51,0.38),
    (spray(),12.11,0.34),
    (pop(),12.71,0.36),
    (whoosh(),13.59,0.42),
    (spray(),14.12,0.38),
    (spray(),14.72,0.34),
    (pop(),15.32,0.36),
    (whoosh(),16.20,0.42),
    (spray(),16.73,0.38),
    (spray(),17.33,0.34),
    (pop(),17.93,0.36),
    (whoosh(),18.80,0.42),
    (spray(),19.33,0.38),
    (spray(),19.93,0.34),
    (pop(),20.53,0.36),
    (whoosh(),21.41,0.42),
    (spray(),21.94,0.38),
    (spray(),22.54,0.34),
    (pop(),23.14,0.36),
    (whoosh(),24.01,0.42),
    (spray(),24.54,0.38),
    (spray(),25.14,0.34),
    (pop(),25.74,0.36),
    (whoosh(),26.62,0.42),
    (spray(),27.15,0.38),
    (spray(),27.75,0.34),
    (pop(),28.35,0.36),
    (whoosh(),29.23,0.42),
    (spray(),29.76,0.38),
    (spray(),30.36,0.34),
    (pop(),30.96,0.36),
    (whoosh(),31.83,0.42),
    (spray(),32.36,0.38),
    (spray(),32.96,0.34),
    (pop(),33.56,0.36),
    (whoosh(),34.44,0.42),
    (spray(),34.97,0.38),
    (spray(),35.57,0.34),
    (pop(),36.17,0.36),
    (whoosh(),37.05,0.42),
    (spray(),37.58,0.38),
    (spray(),38.18,0.34),
    (pop(),38.78,0.36),
    (whoosh(),39.65,0.42),
    (spray(),40.18,0.38),
    (spray(),40.78,0.34),
    (pop(),41.38,0.36),
    (whoosh(),42.26,0.42),
    (spray(),42.79,0.38),
    (spray(),43.39,0.34),
    (pop(),43.99,0.36),
    (whoosh(),44.68,0.42),
    (spray(),45.21,0.38),
    (spray(),45.81,0.34),
    (pop(),46.41,0.36),
    (whoosh(),47.28,0.42),
    (spray(),47.81,0.38),
    (spray(),48.41,0.34),
    (pop(),49.01,0.36),
    (whoosh(),49.70,0.42),
    (spray(),50.23,0.38),
    (spray(),50.83,0.34),
    (pop(),51.43,0.36),
    (whoosh(),52.31,0.42),
    (spray(),52.84,0.38),
    (spray(),53.44,0.34),
    (pop(),54.04,0.36),
    (whoosh(),54.92,0.42),
    (spray(),55.45,0.38),
    (spray(),56.05,0.34),
    (pop(),56.65,0.36),
    (whoosh(),57.52,0.42),
    (spray(),58.05,0.38),
    (spray(),58.65,0.34),
    (pop(),59.25,0.36),
    (whoosh(),60.13,0.42),
    (spray(),60.66,0.38),
    (spray(),61.26,0.34),
    (pop(),61.86,0.36),
    (whoosh(),62.74,0.42),
    (spray(),63.27,0.38),
    (spray(),63.87,0.34),
    (pop(),64.47,0.36),
    (whoosh(),65.34,0.42),
    (spray(),65.87,0.38),
    (spray(),66.47,0.34),
    (pop(),67.07,0.36),
    (whoosh(),67.95,0.42),
    (spray(),68.48,0.38),
    (spray(),69.08,0.34),
    (pop(),69.68,0.36),
    (whoosh(),70.37,0.42),
    (spray(),70.90,0.38),
    (spray(),71.50,0.34),
    (pop(),72.10,0.36),
    (whoosh(),72.97,0.42),
    (spray(),73.50,0.38),
    (spray(),74.10,0.34),
    (pop(),74.70,0.36),
    (whoosh(),75.39,0.42),
    (spray(),75.92,0.38),
    (spray(),76.52,0.34),
    (pop(),77.12,0.36),
    (whoosh(),78.36,0.42),
    (spray(),78.89,0.38),
    (spray(),79.49,0.34),
    (pop(),80.09,0.36),
    (whoosh(),80.97,0.42),
    (spray(),81.50,0.38),
    (spray(),82.10,0.34),
    (pop(),82.70,0.36),
    (whoosh(),83.58,0.42),
    (spray(),84.11,0.38),
    (spray(),84.71,0.34),
    (pop(),85.31,0.36),
    (whoosh(),86.18,0.42),
    (spray(),86.71,0.38),
    (spray(),87.31,0.34),
    (pop(),87.91,0.36),
    (whoosh(),88.79,0.42),
    (spray(),89.32,0.38),
    (spray(),89.92,0.34),
    (pop(),90.52,0.36),
    (whoosh(),91.39,0.42),
    (spray(),91.92,0.38),
    (spray(),92.52,0.34),
    (pop(),93.12,0.36),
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
    with wave.open("mix_raw.wav", "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    print(f"mix_raw.wav {len(pcm)/SR:.2f}s, {len(CUES)} SFX hit — musik: TIDAK ADA, voice+SFX saja")

if __name__ == "__main__":
    main()
