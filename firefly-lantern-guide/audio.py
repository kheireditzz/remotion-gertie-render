"""Audio Video 367 firefly-lantern-guide: voice + SFX aksi SAJA. TANPA MUSIK MUTLAK.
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

CUES=[]
CUES.append((whoosh(),0.02,0.32))
CUES.append((ignite(),0.55,0.34))
CUES.append((ding(1760),1.05,0.22))
CUES.append((whoosh(),2.63,0.32))
CUES.append((ignite(),3.16,0.34))
CUES.append((ding(1760),3.66,0.22))
CUES.append((whoosh(),5.59,0.32))
CUES.append((ignite(),6.12,0.34))
CUES.append((ding(1760),6.62,0.22))
CUES.append((pop(),7.17,0.30))
CUES.append((whoosh(),8.01,0.32))
CUES.append((ignite(),8.54,0.34))
CUES.append((ding(1760),9.04,0.22))
CUES.append((whoosh(),10.98,0.32))
CUES.append((ignite(),11.51,0.34))
CUES.append((ding(1760),12.01,0.22))
CUES.append((whoosh(),13.59,0.32))
CUES.append((ignite(),14.12,0.34))
CUES.append((ding(1760),14.62,0.22))
CUES.append((whoosh(),16.20,0.32))
CUES.append((ignite(),16.73,0.34))
CUES.append((ding(1760),17.23,0.22))
CUES.append((whoosh(),18.80,0.32))
CUES.append((ignite(),19.33,0.34))
CUES.append((ding(1760),19.83,0.22))
CUES.append((whoosh(),21.41,0.32))
CUES.append((ignite(),21.94,0.34))
CUES.append((ding(1760),22.44,0.22))
CUES.append((pop(),22.99,0.30))
CUES.append((whoosh(),24.01,0.32))
CUES.append((whoosh(),26.62,0.32))
CUES.append((whoosh(),29.23,0.32))
CUES.append((whoosh(),31.83,0.32))
CUES.append((ignite(),32.36,0.34))
CUES.append((ding(1760),32.86,0.22))
CUES.append((whoosh(),34.44,0.32))
CUES.append((ignite(),34.97,0.34))
CUES.append((ding(1760),35.47,0.22))
CUES.append((whoosh(),37.05,0.32))
CUES.append((ignite(),37.58,0.34))
CUES.append((ding(1760),38.08,0.22))
CUES.append((whoosh(),39.65,0.32))
CUES.append((ignite(),40.18,0.34))
CUES.append((ding(1760),40.68,0.22))
CUES.append((whoosh(),42.26,0.32))
CUES.append((ignite(),42.79,0.34))
CUES.append((ding(1760),43.29,0.22))
CUES.append((whoosh(),44.68,0.32))
CUES.append((ignite(),45.21,0.34))
CUES.append((ding(1760),45.71,0.22))
CUES.append((whoosh(),47.28,0.32))
CUES.append((ignite(),47.81,0.34))
CUES.append((ding(1760),48.31,0.22))
CUES.append((whoosh(),49.70,0.32))
CUES.append((ignite(),50.23,0.34))
CUES.append((ding(1760),50.73,0.22))
CUES.append((whoosh(),52.31,0.32))
CUES.append((ignite(),52.84,0.34))
CUES.append((ding(1760),53.34,0.22))
CUES.append((pop(),53.89,0.30))
CUES.append((whoosh(),54.92,0.32))
CUES.append((ignite(),55.45,0.34))
CUES.append((ding(1760),55.95,0.22))
CUES.append((cheer(1.0),56.15,0.28))
CUES.append((whoosh(),57.52,0.32))
CUES.append((ignite(),58.05,0.34))
CUES.append((ding(1760),58.55,0.22))
CUES.append((whoosh(),60.13,0.32))
CUES.append((ignite(),60.66,0.34))
CUES.append((ding(1760),61.16,0.22))
CUES.append((whoosh(),62.74,0.32))
CUES.append((ignite(),63.27,0.34))
CUES.append((ding(1760),63.77,0.22))
CUES.append((cheer(1.0),63.97,0.28))
CUES.append((whoosh(),65.34,0.32))
CUES.append((whoosh(),67.95,0.32))
CUES.append((ignite(),68.48,0.34))
CUES.append((ding(1760),68.98,0.22))
CUES.append((whoosh(),70.37,0.32))
CUES.append((ignite(),70.90,0.34))
CUES.append((ding(1760),71.40,0.22))
CUES.append((cheer(1.0),71.60,0.28))
CUES.append((whoosh(),72.97,0.32))
CUES.append((ignite(),73.50,0.34))
CUES.append((ding(1760),74.00,0.22))
CUES.append((cheer(1.0),74.20,0.28))
CUES.append((pop(),74.55,0.30))
CUES.append((whoosh(),75.39,0.32))
CUES.append((whoosh(),78.36,0.32))
CUES.append((whoosh(),80.97,0.32))
CUES.append((ignite(),81.50,0.34))
CUES.append((ding(1760),82.00,0.22))
CUES.append((whoosh(),83.58,0.32))
CUES.append((ignite(),84.11,0.34))
CUES.append((ding(1760),84.61,0.22))
CUES.append((whoosh(),86.18,0.32))
CUES.append((ignite(),86.71,0.34))
CUES.append((ding(1760),87.21,0.22))
CUES.append((pop(),87.76,0.30))
CUES.append((whoosh(),88.79,0.32))
CUES.append((ignite(),89.32,0.34))
CUES.append((ding(1760),89.82,0.22))
CUES.append((whoosh(),91.39,0.32))
CUES.append((ignite(),91.92,0.34))
CUES.append((ding(1760),92.42,0.22))
def main():
    sfx = np.zeros(N, np.float32)
    for sig, t0, gain in CUES:
        i = int(t0 * SR); j = min(N, i + len(sig))
        if i < N and j > i:
            sfx[i:j] += sig[:j - i] * gain
    mix = load_voice() + sfx * 0.40
    mix = np.tanh(mix * 0.95) / np.tanh(0.95)
    fade = int(0.04 * SR); mix[-fade:] *= np.linspace(1, 0, fade)
    pcm = (np.clip(mix, -1, 1) * 32767).astype(np.int16)
    with wave.open("mix_raw.wav", "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    print(f"mix_raw.wav {len(pcm)/SR:.2f}s, {len(CUES)} SFX hit — musik latar: TIDAK ADA, voice+SFX saja")
if __name__ == "__main__":
    main()
