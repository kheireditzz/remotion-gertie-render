"""Audio Video 350 living-story-library: voice + SFX aksi SAJA. TANPA MUSIK MUTLAK.
Cue mendarat di pop caption / frame aksi shot. Output mix_raw.wav -> loudnorm -14 LUFS di stitch."""
import numpy as np, subprocess, wave

SR = 48000
DUR = 97.31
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
    (pageflip(),0.45,0.55),
    (squeak(),1.05,0.28),
    (tinkle(),2.05,0.45),
    (whoosh(),2.64,0.5),
    (pageflip(),3.07,0.55),
    (squeak(),3.67,0.28),
    (tinkle(),4.67,0.45),
    (pop(),3.07,0.45),
    (whoosh(),5.26,0.5),
    (pageflip(),5.69,0.55),
    (squeak(),6.29,0.28),
    (tinkle(),7.29,0.45),
    (whoosh(),7.88,0.5),
    (pageflip(),8.31,0.55),
    (squeak(),8.91,0.28),
    (tinkle(),9.91,0.45),
    (whoosh(),10.84,0.5),
    (pageflip(),11.27,0.55),
    (squeak(),11.87,0.28),
    (tinkle(),12.87,0.45),
    (whoosh(),13.46,0.5),
    (pageflip(),13.89,0.55),
    (squeak(),14.49,0.28),
    (tinkle(),15.49,0.45),
    (whoosh(),16.08,0.5),
    (pageflip(),16.51,0.55),
    (squeak(),17.11,0.28),
    (tinkle(),18.11,0.45),
    (pop(),16.51,0.45),
    (whoosh(),18.70,0.5),
    (pageflip(),19.13,0.55),
    (squeak(),19.73,0.28),
    (tinkle(),20.73,0.45),
    (whoosh(),22.08,0.5),
    (pageflip(),22.51,0.55),
    (squeak(),23.11,0.28),
    (tinkle(),24.11,0.45),
    (whoosh(),24.70,0.5),
    (pageflip(),25.13,0.55),
    (squeak(),25.73,0.28),
    (tinkle(),26.73,0.45),
    (whoosh(),27.32,0.5),
    (pageflip(),27.75,0.55),
    (squeak(),28.35,0.28),
    (tinkle(),29.35,0.45),
    (pop(),27.75,0.45),
    (whoosh(),29.94,0.5),
    (pageflip(),30.37,0.55),
    (squeak(),30.97,0.28),
    (tinkle(),31.97,0.45),
    (pop(),30.37,0.45),
    (whoosh(),32.56,0.5),
    (pageflip(),32.99,0.55),
    (squeak(),33.59,0.28),
    (tinkle(),34.59,0.45),
    (pop(),32.99,0.45),
    (whoosh(),35.18,0.5),
    (pageflip(),35.61,0.55),
    (squeak(),36.21,0.28),
    (tinkle(),37.21,0.45),
    (whoosh(),37.80,0.5),
    (pageflip(),38.23,0.55),
    (squeak(),38.83,0.28),
    (tinkle(),39.83,0.45),
    (pop(),38.23,0.45),
    (whoosh(),40.42,0.5),
    (pageflip(),40.85,0.55),
    (squeak(),41.45,0.28),
    (tinkle(),42.45,0.45),
    (pop(),40.85,0.45),
    (whoosh(),43.38,0.5),
    (pageflip(),43.81,0.55),
    (squeak(),44.41,0.28),
    (tinkle(),45.41,0.45),
    (pop(),43.81,0.45),
    (whoosh(),46.00,0.5),
    (pageflip(),46.43,0.55),
    (squeak(),47.03,0.28),
    (tinkle(),48.03,0.45),
    (pop(),46.43,0.45),
    (whoosh(),48.62,0.5),
    (pageflip(),49.05,0.55),
    (squeak(),49.65,0.28),
    (tinkle(),50.65,0.45),
    (pop(),49.05,0.45),
    (whoosh(),51.58,0.5),
    (pageflip(),52.01,0.55),
    (squeak(),52.61,0.28),
    (tinkle(),53.61,0.45),
    (whoosh(),54.20,0.5),
    (pageflip(),54.63,0.55),
    (squeak(),55.23,0.28),
    (tinkle(),56.23,0.45),
    (whoosh(),56.82,0.5),
    (pageflip(),57.25,0.55),
    (squeak(),57.85,0.28),
    (tinkle(),58.85,0.45),
    (whoosh(),59.79,0.5),
    (pageflip(),60.22,0.55),
    (squeak(),60.82,0.28),
    (tinkle(),61.82,0.45),
    (pop(),60.22,0.45),
    (whoosh(),62.41,0.5),
    (pageflip(),62.84,0.55),
    (squeak(),63.44,0.28),
    (tinkle(),64.44,0.45),
    (whoosh(),65.37,0.5),
    (pageflip(),65.80,0.55),
    (squeak(),66.40,0.28),
    (tinkle(),67.40,0.45),
    (whoosh(),67.99,0.5),
    (pageflip(),68.42,0.55),
    (squeak(),69.02,0.28),
    (tinkle(),70.02,0.45),
    (whoosh(),70.61,0.5),
    (pageflip(),71.04,0.55),
    (squeak(),71.64,0.28),
    (tinkle(),72.64,0.45),
    (cheer(),72.14,0.40),
    (pop(),71.04,0.45),
    (whoosh(),73.23,0.5),
    (pageflip(),73.66,0.55),
    (squeak(),74.26,0.28),
    (tinkle(),75.26,0.45),
    (cheer(),74.76,0.40),
    (pop(),73.66,0.45),
    (whoosh(),75.85,0.5),
    (pageflip(),76.28,0.55),
    (squeak(),76.88,0.28),
    (tinkle(),77.88,0.45),
    (cheer(),77.38,0.40),
    (whoosh(),78.47,0.5),
    (pageflip(),78.90,0.55),
    (squeak(),79.50,0.28),
    (tinkle(),80.50,0.45),
    (whoosh(),81.09,0.5),
    (pageflip(),81.52,0.55),
    (squeak(),82.12,0.28),
    (tinkle(),83.12,0.45),
    (pop(),81.52,0.45),
    (whoosh(),84.05,0.5),
    (pageflip(),84.48,0.55),
    (squeak(),85.08,0.28),
    (tinkle(),86.08,0.45),
    (whoosh(),86.67,0.5),
    (pageflip(),87.10,0.55),
    (squeak(),87.70,0.28),
    (tinkle(),88.70,0.45),
    (ding(1760),88.20,0.4),
    (pop(),87.10,0.45),
    (whoosh(),89.29,0.5),
    (pageflip(),89.72,0.55),
    (squeak(),90.32,0.28),
    (tinkle(),91.32,0.45),
    (ding(1760),90.82,0.4),
    (whoosh(),91.91,0.5),
    (pageflip(),92.34,0.55),
    (squeak(),92.94,0.28),
    (tinkle(),93.94,0.45),
    (ding(1760),93.44,0.4),
    (whoosh(),94.53,0.5),
    (pageflip(),94.96,0.55),
    (squeak(),95.56,0.28),
    (tinkle(),96.56,0.45),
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
