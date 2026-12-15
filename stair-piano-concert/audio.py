"""Audio Video 351 stair-piano-concert: voice + SFX aksi SAJA. TANPA MUSIK MUTLAK.
Cue mendarat di pop caption / frame aksi shot. Output mix_raw.wav -> loudnorm -14 LUFS di stitch."""
import numpy as np, subprocess, wave

SR = 48000
DUR = 97.88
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
def piano(f=523.25):  # SFX aksi diegetik: satu nada tuts tangga, decay pendek, BUKAN musik latar
    return mix_sigs(tone(f,f,0.55,0.42,decay=0.20), tone(f*2,f*2,0.38,0.16,decay=0.13), tone(f*3.01,f*3.01,0.22,0.06,decay=0.08), noise(0.05,0.18,lp=0.6,decay=0.03))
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
    (pop(),0.05,0.9),
    (piano(261.63),0.45,0.34),
    (piano(293.66),1.05,0.34),
    (piano(329.63),1.65,0.34),
    (squeak(),2.05,0.26),
    (whoosh(),2.64,0.45),
    (piano(293.66),3.07,0.34),
    (piano(329.63),3.67,0.34),
    (piano(392.00),4.27,0.34),
    (squeak(),4.67,0.26),
    (whoosh(),5.57,0.45),
    (piano(329.63),6.00,0.34),
    (piano(392.00),6.60,0.34),
    (piano(440.00),7.20,0.34),
    (squeak(),7.60,0.26),
    (whoosh(),8.19,0.45),
    (piano(392.00),8.62,0.34),
    (piano(440.00),9.22,0.34),
    (piano(523.25),9.82,0.34),
    (squeak(),10.22,0.26),
    (whoosh(),11.11,0.45),
    (piano(440.00),11.54,0.34),
    (piano(523.25),12.14,0.34),
    (piano(587.33),12.74,0.34),
    (squeak(),13.14,0.26),
    (whoosh(),14.04,0.45),
    (piano(261.63),14.47,0.34),
    (piano(293.66),15.07,0.34),
    (piano(329.63),15.67,0.34),
    (squeak(),16.07,0.26),
    (whoosh(),16.97,0.45),
    (piano(293.66),17.40,0.34),
    (piano(329.63),18.00,0.34),
    (piano(392.00),18.60,0.34),
    (squeak(),19.00,0.26),
    (whoosh(),19.59,0.45),
    (piano(329.63),20.02,0.34),
    (piano(392.00),20.62,0.34),
    (piano(440.00),21.22,0.34),
    (squeak(),21.62,0.26),
    (whoosh(),22.52,0.45),
    (piano(392.00),22.95,0.34),
    (piano(440.00),23.55,0.34),
    (piano(523.25),24.15,0.34),
    (squeak(),24.55,0.26),
    (whoosh(),25.44,0.45),
    (piano(440.00),25.87,0.34),
    (piano(523.25),26.47,0.34),
    (piano(587.33),27.07,0.34),
    (squeak(),27.47,0.26),
    (whoosh(),28.06,0.45),
    (piano(261.63),28.49,0.34),
    (piano(293.66),29.09,0.34),
    (piano(329.63),29.69,0.34),
    (squeak(),30.09,0.26),
    (whoosh(),30.68,0.45),
    (piano(293.66),31.11,0.34),
    (piano(329.63),31.71,0.34),
    (piano(392.00),32.31,0.34),
    (squeak(),32.71,0.26),
    (whoosh(),33.61,0.45),
    (piano(329.63),34.04,0.34),
    (piano(392.00),34.64,0.34),
    (piano(440.00),35.24,0.34),
    (squeak(),35.64,0.26),
    (whoosh(),36.23,0.45),
    (piano(392.00),36.66,0.34),
    (piano(440.00),37.26,0.34),
    (piano(523.25),37.86,0.34),
    (squeak(),38.26,0.26),
    (whoosh(),38.85,0.45),
    (piano(440.00),39.28,0.34),
    (piano(523.25),39.88,0.34),
    (piano(587.33),40.48,0.34),
    (squeak(),40.88,0.26),
    (whoosh(),41.47,0.45),
    (piano(261.63),41.90,0.34),
    (piano(293.66),42.50,0.34),
    (piano(329.63),43.10,0.34),
    (squeak(),43.50,0.26),
    (whoosh(),44.09,0.45),
    (piano(293.66),44.52,0.34),
    (piano(329.63),45.12,0.34),
    (piano(392.00),45.72,0.34),
    (squeak(),46.12,0.26),
    (whoosh(),46.71,0.45),
    (piano(329.63),47.14,0.34),
    (piano(392.00),47.74,0.34),
    (piano(440.00),48.34,0.34),
    (squeak(),48.74,0.26),
    (whoosh(),49.33,0.45),
    (piano(392.00),49.76,0.34),
    (piano(440.00),50.36,0.34),
    (piano(523.25),50.96,0.34),
    (squeak(),51.36,0.26),
    (whoosh(),52.26,0.45),
    (piano(440.00),52.69,0.34),
    (piano(523.25),53.29,0.34),
    (piano(587.33),53.89,0.34),
    (squeak(),54.29,0.26),
    (whoosh(),54.88,0.45),
    (piano(261.63),55.31,0.34),
    (piano(293.66),55.91,0.34),
    (piano(329.63),56.51,0.34),
    (squeak(),56.91,0.26),
    (whoosh(),57.50,0.45),
    (piano(293.66),57.93,0.34),
    (piano(329.63),58.53,0.34),
    (piano(392.00),59.13,0.34),
    (squeak(),59.53,0.26),
    (whoosh(),60.12,0.45),
    (piano(329.63),60.55,0.34),
    (piano(392.00),61.15,0.34),
    (piano(440.00),61.75,0.34),
    (squeak(),62.15,0.26),
    (whoosh(),62.74,0.45),
    (piano(392.00),63.17,0.34),
    (piano(440.00),63.77,0.34),
    (piano(523.25),64.37,0.34),
    (squeak(),64.77,0.26),
    (whoosh(),65.36,0.45),
    (piano(440.00),65.79,0.34),
    (piano(523.25),66.39,0.34),
    (piano(587.33),66.99,0.34),
    (squeak(),67.39,0.26),
    (whoosh(),67.98,0.45),
    (piano(261.63),68.41,0.34),
    (piano(293.66),69.01,0.34),
    (piano(329.63),69.61,0.34),
    (squeak(),70.01,0.26),
    (whoosh(),70.60,0.45),
    (piano(293.66),71.03,0.34),
    (piano(329.63),71.63,0.34),
    (piano(392.00),72.23,0.34),
    (squeak(),72.63,0.26),
    (cheer(),72.13,0.36),
    (whoosh(),73.22,0.45),
    (piano(329.63),73.65,0.34),
    (piano(392.00),74.25,0.34),
    (piano(440.00),74.85,0.34),
    (squeak(),75.25,0.26),
    (cheer(),74.75,0.36),
    (whoosh(),75.84,0.45),
    (piano(392.00),76.27,0.34),
    (piano(440.00),76.87,0.34),
    (piano(523.25),77.47,0.34),
    (squeak(),77.87,0.26),
    (cheer(),77.37,0.36),
    (whoosh(),78.46,0.45),
    (piano(440.00),78.89,0.34),
    (piano(523.25),79.49,0.34),
    (piano(587.33),80.09,0.34),
    (squeak(),80.49,0.26),
    (whoosh(),81.08,0.45),
    (piano(261.63),81.51,0.34),
    (piano(293.66),82.11,0.34),
    (piano(329.63),82.71,0.34),
    (squeak(),83.11,0.26),
    (whoosh(),83.70,0.45),
    (piano(293.66),84.13,0.34),
    (piano(329.63),84.73,0.34),
    (piano(392.00),85.33,0.34),
    (squeak(),85.73,0.26),
    (piano(261.63),84.13,0.5),
    (whoosh(),86.62,0.45),
    (piano(329.63),87.05,0.34),
    (piano(392.00),87.65,0.34),
    (piano(440.00),88.25,0.34),
    (squeak(),88.65,0.26),
    (whoosh(),89.55,0.45),
    (piano(392.00),89.98,0.34),
    (piano(440.00),90.58,0.34),
    (piano(523.25),91.18,0.34),
    (squeak(),91.58,0.26),
    (cheer(),91.08,0.36),
    (whoosh(),92.17,0.45),
    (piano(440.00),92.60,0.34),
    (piano(523.25),93.20,0.34),
    (piano(587.33),93.80,0.34),
    (squeak(),94.20,0.26),
    (piano(261.63),92.60,0.5),
    (whoosh(),94.79,0.45),
    (piano(261.63),95.22,0.34),
    (piano(293.66),95.82,0.34),
    (piano(329.63),96.42,0.34),
    (squeak(),96.82,0.26),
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
