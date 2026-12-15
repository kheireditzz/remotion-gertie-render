"""Audio Video 353 fridge-winter-city: voice + SFX aksi SAJA. TANPA MUSIK MUTLAK.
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
    (pop(),0.05,0.95),
    (squeak(),0.45,0.5),
    (ding(1560),1.05,0.30),
    (thud(),2.05,0.34),
    (pop(),0.45,0.45),
    (whoosh(),2.63,0.5),
    (squeak(),3.06,0.5),
    (ding(1560),3.66,0.30),
    (thud(),4.66,0.34),
    (whoosh(),5.59,0.5),
    (squeak(),6.02,0.5),
    (ding(1560),6.62,0.30),
    (thud(),7.62,0.34),
    (pop(),6.02,0.45),
    (whoosh(),8.01,0.5),
    (squeak(),8.44,0.5),
    (ding(1560),9.04,0.30),
    (thud(),10.04,0.34),
    (whoosh(),10.98,0.5),
    (squeak(),11.41,0.5),
    (ding(1560),12.01,0.30),
    (thud(),13.01,0.34),
    (pop(),11.41,0.45),
    (whoosh(),13.59,0.5),
    (squeak(),14.02,0.5),
    (ding(1560),14.62,0.30),
    (thud(),15.62,0.34),
    (whoosh(),16.20,0.5),
    (squeak(),16.63,0.5),
    (ding(1560),17.23,0.30),
    (thud(),18.23,0.34),
    (whoosh(),18.80,0.5),
    (squeak(),19.23,0.5),
    (ding(1560),19.83,0.30),
    (thud(),20.83,0.34),
    (whoosh(),21.41,0.5),
    (squeak(),21.84,0.5),
    (ding(1560),22.44,0.30),
    (thud(),23.44,0.34),
    (whoosh(),24.01,0.5),
    (squeak(),24.44,0.5),
    (ding(1560),25.04,0.30),
    (thud(),26.04,0.34),
    (whoosh(),26.62,0.5),
    (squeak(),27.05,0.5),
    (ding(1560),27.65,0.30),
    (thud(),28.65,0.34),
    (whoosh(),29.23,0.5),
    (squeak(),29.66,0.5),
    (ding(1560),30.26,0.30),
    (thud(),31.26,0.34),
    (pop(),29.66,0.45),
    (whoosh(),31.83,0.5),
    (squeak(),32.26,0.5),
    (ding(1560),32.86,0.30),
    (thud(),33.86,0.34),
    (pop(),32.26,0.45),
    (whoosh(),34.44,0.5),
    (squeak(),34.87,0.5),
    (ding(1560),35.47,0.30),
    (thud(),36.47,0.34),
    (whoosh(),37.05,0.5),
    (squeak(),37.48,0.5),
    (ding(1560),38.08,0.30),
    (thud(),39.08,0.34),
    (pop(),37.48,0.45),
    (whoosh(),39.65,0.5),
    (squeak(),40.08,0.5),
    (ding(1560),40.68,0.30),
    (thud(),41.68,0.34),
    (pop(),40.08,0.45),
    (whoosh(),42.26,0.5),
    (squeak(),42.69,0.5),
    (ding(1560),43.29,0.30),
    (thud(),44.29,0.34),
    (whoosh(),44.68,0.5),
    (squeak(),45.11,0.5),
    (ding(1560),45.71,0.30),
    (thud(),46.71,0.34),
    (pop(),45.11,0.45),
    (whoosh(),47.28,0.5),
    (squeak(),47.71,0.5),
    (ding(1560),48.31,0.30),
    (thud(),49.31,0.34),
    (pop(),47.71,0.45),
    (whoosh(),49.70,0.5),
    (squeak(),50.13,0.5),
    (ding(1560),50.73,0.30),
    (thud(),51.73,0.34),
    (whoosh(),52.31,0.5),
    (squeak(),52.74,0.5),
    (ding(1560),53.34,0.30),
    (thud(),54.34,0.34),
    (whoosh(),54.92,0.5),
    (squeak(),55.35,0.5),
    (ding(1560),55.95,0.30),
    (thud(),56.95,0.34),
    (cheer(),56.45,0.45),
    (pop(),55.35,0.45),
    (whoosh(),57.52,0.5),
    (squeak(),57.95,0.5),
    (ding(1560),58.55,0.30),
    (thud(),59.55,0.34),
    (pop(),57.95,0.45),
    (whoosh(),60.13,0.5),
    (squeak(),60.56,0.5),
    (ding(1560),61.16,0.30),
    (thud(),62.16,0.34),
    (pop(),60.56,0.45),
    (whoosh(),62.74,0.5),
    (squeak(),63.17,0.5),
    (ding(1560),63.77,0.30),
    (thud(),64.77,0.34),
    (cheer(),64.27,0.45),
    (pop(),63.17,0.45),
    (whoosh(),65.34,0.5),
    (squeak(),65.77,0.5),
    (ding(1560),66.37,0.30),
    (thud(),67.37,0.34),
    (whoosh(),67.95,0.5),
    (squeak(),68.38,0.5),
    (ding(1560),68.98,0.30),
    (thud(),69.98,0.34),
    (whoosh(),70.37,0.5),
    (squeak(),70.80,0.5),
    (ding(1560),71.40,0.30),
    (thud(),72.40,0.34),
    (cheer(),71.90,0.45),
    (whoosh(),72.97,0.5),
    (squeak(),73.40,0.5),
    (ding(1560),74.00,0.30),
    (thud(),75.00,0.34),
    (cheer(),74.50,0.45),
    (pop(),73.40,0.45),
    (whoosh(),75.39,0.5),
    (squeak(),75.82,0.5),
    (ding(1560),76.42,0.30),
    (thud(),77.42,0.34),
    (whoosh(),78.36,0.5),
    (squeak(),78.79,0.5),
    (ding(1560),79.39,0.30),
    (thud(),80.39,0.34),
    (whoosh(),80.97,0.5),
    (squeak(),81.40,0.5),
    (ding(1560),82.00,0.30),
    (thud(),83.00,0.34),
    (whoosh(),83.58,0.5),
    (squeak(),84.01,0.5),
    (ding(1560),84.61,0.30),
    (thud(),85.61,0.34),
    (ding(1760),85.11,0.4),
    (whoosh(),86.18,0.5),
    (squeak(),86.61,0.5),
    (ding(1560),87.21,0.30),
    (thud(),88.21,0.34),
    (ding(1760),87.71,0.4),
    (whoosh(),88.79,0.5),
    (squeak(),89.22,0.5),
    (ding(1560),89.82,0.30),
    (thud(),90.82,0.34),
    (ding(1760),90.32,0.4),
    (pop(),89.22,0.45),
    (whoosh(),91.39,0.5),
    (squeak(),91.82,0.5),
    (ding(1560),92.42,0.30),
    (thud(),93.42,0.34),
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
