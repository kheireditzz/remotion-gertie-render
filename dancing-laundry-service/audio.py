"""Audio Video 362 dancing-laundry-service: voice + SFX aksi SAJA. TANPA MUSIK MUTLAK.
Cue mendarat di pop caption / frame aksi shot. Output mix_raw.wav -> loudnorm -14 LUFS di stitch."""
import numpy as np, subprocess, wave

SR = 48000
DUR = 98.34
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
    (clap(),1.05,0.3),
    (tinkle(),2.05,0.42),
    (pop(),0.45,0.42),
    (whoosh(),2.64,0.5),
    (pageflip(),3.07,0.5),
    (clap(),3.67,0.3),
    (tinkle(),4.67,0.42),
    (pop(),3.07,0.42),
    (whoosh(),5.26,0.5),
    (pageflip(),5.69,0.5),
    (clap(),6.29,0.3),
    (tinkle(),7.29,0.42),
    (pop(),5.69,0.42),
    (whoosh(),7.88,0.5),
    (pageflip(),8.31,0.5),
    (clap(),8.91,0.3),
    (tinkle(),9.91,0.42),
    (whoosh(),10.50,0.5),
    (pageflip(),10.93,0.5),
    (clap(),11.53,0.3),
    (tinkle(),12.53,0.42),
    (pop(),10.93,0.42),
    (whoosh(),13.12,0.5),
    (pageflip(),13.55,0.5),
    (clap(),14.15,0.3),
    (tinkle(),15.15,0.42),
    (whoosh(),15.74,0.5),
    (pageflip(),16.17,0.5),
    (clap(),16.77,0.3),
    (tinkle(),17.77,0.42),
    (pop(),16.17,0.42),
    (whoosh(),18.36,0.5),
    (pageflip(),18.79,0.5),
    (clap(),19.39,0.3),
    (tinkle(),20.39,0.42),
    (whoosh(),21.74,0.5),
    (pageflip(),22.17,0.5),
    (clap(),22.77,0.3),
    (tinkle(),23.77,0.42),
    (pop(),22.17,0.42),
    (whoosh(),24.36,0.5),
    (pageflip(),24.79,0.5),
    (clap(),25.39,0.3),
    (tinkle(),26.39,0.42),
    (pop(),24.79,0.42),
    (whoosh(),27.32,0.5),
    (pageflip(),27.75,0.5),
    (clap(),28.35,0.3),
    (tinkle(),29.35,0.42),
    (whoosh(),29.94,0.5),
    (pageflip(),30.37,0.5),
    (clap(),30.97,0.3),
    (tinkle(),31.97,0.42),
    (whoosh(),32.56,0.5),
    (pageflip(),32.99,0.5),
    (clap(),33.59,0.3),
    (tinkle(),34.59,0.42),
    (whoosh(),35.52,0.5),
    (pageflip(),35.95,0.5),
    (clap(),36.55,0.3),
    (tinkle(),37.55,0.42),
    (whoosh(),38.14,0.5),
    (pageflip(),38.57,0.5),
    (clap(),39.17,0.3),
    (tinkle(),40.17,0.42),
    (pop(),38.57,0.42),
    (whoosh(),40.76,0.5),
    (pageflip(),41.19,0.5),
    (clap(),41.79,0.3),
    (tinkle(),42.79,0.42),
    (pop(),41.19,0.42),
    (whoosh(),43.72,0.5),
    (pageflip(),44.15,0.5),
    (clap(),44.75,0.3),
    (tinkle(),45.75,0.42),
    (whoosh(),46.34,0.5),
    (pageflip(),46.77,0.5),
    (clap(),47.37,0.3),
    (tinkle(),48.37,0.42),
    (pop(),46.77,0.42),
    (whoosh(),49.31,0.5),
    (pageflip(),49.74,0.5),
    (clap(),50.34,0.3),
    (tinkle(),51.34,0.42),
    (spray(),50.09,0.5),
    (pop(),49.74,0.42),
    (whoosh(),52.27,0.5),
    (pageflip(),52.70,0.5),
    (clap(),53.30,0.3),
    (tinkle(),54.30,0.42),
    (spray(),53.05,0.5),
    (pop(),52.70,0.42),
    (whoosh(),54.89,0.5),
    (pageflip(),55.32,0.5),
    (clap(),55.92,0.3),
    (tinkle(),56.92,0.42),
    (whoosh(),57.51,0.5),
    (pageflip(),57.94,0.5),
    (clap(),58.54,0.3),
    (tinkle(),59.54,0.42),
    (pop(),57.94,0.42),
    (whoosh(),60.47,0.5),
    (pageflip(),60.90,0.5),
    (clap(),61.50,0.3),
    (tinkle(),62.50,0.42),
    (pop(),60.90,0.42),
    (whoosh(),63.43,0.5),
    (pageflip(),63.86,0.5),
    (clap(),64.46,0.3),
    (tinkle(),65.46,0.42),
    (cheer(),64.96,0.38),
    (whoosh(),66.40,0.5),
    (pageflip(),66.83,0.5),
    (clap(),67.43,0.3),
    (tinkle(),68.43,0.42),
    (whoosh(),69.02,0.5),
    (pageflip(),69.45,0.5),
    (clap(),70.05,0.3),
    (tinkle(),71.05,0.42),
    (whoosh(),71.64,0.5),
    (pageflip(),72.07,0.5),
    (clap(),72.67,0.3),
    (tinkle(),73.67,0.42),
    (cheer(),73.17,0.38),
    (whoosh(),74.26,0.5),
    (pageflip(),74.69,0.5),
    (clap(),75.29,0.3),
    (tinkle(),76.29,0.42),
    (cheer(),75.79,0.38),
    (whoosh(),76.88,0.5),
    (pageflip(),77.31,0.5),
    (clap(),77.91,0.3),
    (tinkle(),78.91,0.42),
    (cheer(),78.41,0.38),
    (whoosh(),79.50,0.5),
    (pageflip(),79.93,0.5),
    (clap(),80.53,0.3),
    (tinkle(),81.53,0.42),
    (whoosh(),82.12,0.5),
    (pageflip(),82.55,0.5),
    (clap(),83.15,0.3),
    (tinkle(),84.15,0.42),
    (pop(),82.55,0.42),
    (whoosh(),85.08,0.5),
    (pageflip(),85.51,0.5),
    (clap(),86.11,0.3),
    (tinkle(),87.11,0.42),
    (pop(),85.51,0.42),
    (whoosh(),87.70,0.5),
    (pageflip(),88.13,0.5),
    (clap(),88.73,0.3),
    (tinkle(),89.73,0.42),
    (ding(1760),89.23,0.4),
    (whoosh(),90.32,0.5),
    (pageflip(),90.75,0.5),
    (clap(),91.35,0.3),
    (tinkle(),92.35,0.42),
    (ding(1760),91.85,0.4),
    (pop(),90.75,0.42),
    (whoosh(),92.94,0.5),
    (pageflip(),93.37,0.5),
    (clap(),93.97,0.3),
    (tinkle(),94.97,0.42),
    (ding(1760),94.47,0.4),
    (pop(),93.37,0.42),
    (whoosh(),95.56,0.5),
    (pageflip(),95.99,0.5),
    (clap(),96.59,0.3),
    (tinkle(),97.59,0.42),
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
