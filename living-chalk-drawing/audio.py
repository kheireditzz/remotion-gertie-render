"""Audio Video 361 living-chalk-drawing: voice + SFX aksi SAJA. TANPA MUSIK MUTLAK.
Cue mendarat di pop caption / frame aksi shot. Output mix_raw.wav -> loudnorm -14 LUFS di stitch."""
import numpy as np, subprocess, wave

SR = 48000
DUR = 99.78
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
    (pop(),0.05,0.95),
    (pageflip(),0.45,0.5),
    (squeak(),1.05,0.26),
    (tinkle(),2.05,0.42),
    (pop(),0.45,0.42),
    (whoosh(),2.64,0.5),
    (pageflip(),3.07,0.5),
    (squeak(),3.67,0.26),
    (tinkle(),4.67,0.42),
    (pop(),3.07,0.42),
    (whoosh(),5.26,0.5),
    (pageflip(),5.69,0.5),
    (squeak(),6.29,0.26),
    (tinkle(),7.29,0.42),
    (pop(),5.69,0.42),
    (whoosh(),7.88,0.5),
    (pageflip(),8.31,0.5),
    (squeak(),8.91,0.26),
    (tinkle(),9.91,0.42),
    (pop(),8.31,0.42),
    (whoosh(),10.50,0.5),
    (pageflip(),10.93,0.5),
    (squeak(),11.53,0.26),
    (tinkle(),12.53,0.42),
    (pop(),10.93,0.42),
    (whoosh(),13.12,0.5),
    (pageflip(),13.55,0.5),
    (squeak(),14.15,0.26),
    (tinkle(),15.15,0.42),
    (pop(),13.55,0.42),
    (whoosh(),15.74,0.5),
    (pageflip(),16.17,0.5),
    (squeak(),16.77,0.26),
    (tinkle(),17.77,0.42),
    (pop(),16.17,0.42),
    (whoosh(),18.70,0.5),
    (pageflip(),19.13,0.5),
    (squeak(),19.73,0.26),
    (tinkle(),20.73,0.42),
    (pop(),19.13,0.42),
    (whoosh(),22.08,0.5),
    (pageflip(),22.51,0.5),
    (squeak(),23.11,0.26),
    (tinkle(),24.11,0.42),
    (pop(),22.51,0.42),
    (whoosh(),24.70,0.5),
    (pageflip(),25.13,0.5),
    (squeak(),25.73,0.26),
    (tinkle(),26.73,0.42),
    (whoosh(),27.66,0.5),
    (pageflip(),28.09,0.5),
    (squeak(),28.69,0.26),
    (tinkle(),29.69,0.42),
    (whoosh(),30.28,0.5),
    (pageflip(),30.71,0.5),
    (squeak(),31.31,0.26),
    (tinkle(),32.31,0.42),
    (whoosh(),32.90,0.5),
    (pageflip(),33.33,0.5),
    (squeak(),33.93,0.26),
    (tinkle(),34.93,0.42),
    (whoosh(),35.52,0.5),
    (pageflip(),35.95,0.5),
    (squeak(),36.55,0.26),
    (tinkle(),37.55,0.42),
    (whoosh(),38.14,0.5),
    (pageflip(),38.57,0.5),
    (squeak(),39.17,0.26),
    (tinkle(),40.17,0.42),
    (pop(),38.57,0.42),
    (whoosh(),40.76,0.5),
    (pageflip(),41.19,0.5),
    (squeak(),41.79,0.26),
    (tinkle(),42.79,0.42),
    (pop(),41.19,0.42),
    (whoosh(),43.72,0.5),
    (pageflip(),44.15,0.5),
    (squeak(),44.75,0.26),
    (tinkle(),45.75,0.42),
    (pop(),44.15,0.42),
    (whoosh(),46.69,0.5),
    (pageflip(),47.12,0.5),
    (squeak(),47.72,0.26),
    (tinkle(),48.72,0.42),
    (pop(),47.12,0.42),
    (whoosh(),49.65,0.5),
    (pageflip(),50.08,0.5),
    (squeak(),50.68,0.26),
    (tinkle(),51.68,0.42),
    (pop(),50.08,0.42),
    (whoosh(),52.61,0.5),
    (pageflip(),53.04,0.5),
    (squeak(),53.64,0.26),
    (tinkle(),54.64,0.42),
    (pop(),53.04,0.42),
    (whoosh(),55.23,0.5),
    (pageflip(),55.66,0.5),
    (squeak(),56.26,0.26),
    (tinkle(),57.26,0.42),
    (pop(),55.66,0.42),
    (whoosh(),57.85,0.5),
    (pageflip(),58.28,0.5),
    (squeak(),58.88,0.26),
    (tinkle(),59.88,0.42),
    (pop(),58.28,0.42),
    (whoosh(),60.81,0.5),
    (pageflip(),61.24,0.5),
    (squeak(),61.84,0.26),
    (tinkle(),62.84,0.42),
    (pop(),61.24,0.42),
    (whoosh(),63.78,0.5),
    (pageflip(),64.21,0.5),
    (squeak(),64.81,0.26),
    (tinkle(),65.81,0.42),
    (cheer(),65.31,0.38),
    (whoosh(),67.15,0.5),
    (pageflip(),67.58,0.5),
    (squeak(),68.18,0.26),
    (tinkle(),69.18,0.42),
    (pop(),67.58,0.42),
    (whoosh(),69.77,0.5),
    (pageflip(),70.20,0.5),
    (squeak(),70.80,0.26),
    (tinkle(),71.80,0.42),
    (whoosh(),72.39,0.5),
    (pageflip(),72.82,0.5),
    (squeak(),73.42,0.26),
    (tinkle(),74.42,0.42),
    (cheer(),73.92,0.38),
    (whoosh(),75.35,0.5),
    (pageflip(),75.78,0.5),
    (squeak(),76.38,0.26),
    (tinkle(),77.38,0.42),
    (cheer(),76.88,0.38),
    (pop(),75.78,0.42),
    (whoosh(),77.97,0.5),
    (pageflip(),78.40,0.5),
    (squeak(),79.00,0.26),
    (tinkle(),80.00,0.42),
    (cheer(),79.50,0.38),
    (pop(),78.40,0.42),
    (whoosh(),80.59,0.5),
    (pageflip(),81.02,0.5),
    (squeak(),81.62,0.26),
    (tinkle(),82.62,0.42),
    (whoosh(),83.21,0.5),
    (pageflip(),83.64,0.5),
    (squeak(),84.24,0.26),
    (tinkle(),85.24,0.42),
    (spray(),83.99,0.5),
    (pop(),83.64,0.42),
    (whoosh(),86.18,0.5),
    (pageflip(),86.61,0.5),
    (squeak(),87.21,0.26),
    (tinkle(),88.21,0.42),
    (spray(),86.96,0.5),
    (pop(),86.61,0.42),
    (whoosh(),88.80,0.5),
    (pageflip(),89.23,0.5),
    (squeak(),89.83,0.26),
    (tinkle(),90.83,0.42),
    (ding(1760),90.33,0.4),
    (whoosh(),91.76,0.5),
    (pageflip(),92.19,0.5),
    (squeak(),92.79,0.26),
    (tinkle(),93.79,0.42),
    (ding(1760),93.29,0.4),
    (whoosh(),94.38,0.5),
    (pageflip(),94.81,0.5),
    (squeak(),95.41,0.26),
    (tinkle(),96.41,0.42),
    (ding(1760),95.91,0.4),
    (pop(),94.81,0.42),
    (whoosh(),97.00,0.5),
    (pageflip(),97.43,0.5),
    (squeak(),98.03,0.26),
    (tinkle(),99.03,0.42),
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
