"""Audio Video 354 surprise-floor-elevator: voice + SFX aksi SAJA. TANPA MUSIK MUTLAK.
Cue mendarat di pop caption / frame aksi shot. Output mix_raw.wav -> loudnorm -14 LUFS di stitch."""
import numpy as np, subprocess, wave

SR = 48000
DUR = 93.97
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
    (pop(),0.02,0.95),
    (ding(1320),0.55,0.4),
    (spray(),1.15,0.22),
    (thud(),2.05,0.3),
    (whoosh(),2.44,0.5),
    (ding(1320),2.97,0.4),
    (spray(),3.57,0.22),
    (thud(),4.47,0.3),
    (whoosh(),5.05,0.5),
    (ding(1320),5.58,0.4),
    (spray(),6.18,0.22),
    (thud(),7.08,0.3),
    (whoosh(),7.47,0.5),
    (ding(1320),8.00,0.4),
    (spray(),8.60,0.22),
    (thud(),9.50,0.3),
    (whoosh(),10.07,0.5),
    (ding(1320),10.60,0.4),
    (spray(),11.20,0.22),
    (thud(),12.10,0.3),
    (whoosh(),12.68,0.5),
    (ding(1320),13.21,0.4),
    (spray(),13.81,0.22),
    (thud(),14.71,0.3),
    (whoosh(),15.28,0.5),
    (ding(1320),15.81,0.4),
    (spray(),16.41,0.22),
    (thud(),17.31,0.3),
    (whoosh(),17.89,0.5),
    (ding(1320),18.42,0.4),
    (spray(),19.02,0.22),
    (thud(),19.92,0.3),
    (whoosh(),20.50,0.5),
    (ding(1320),21.03,0.4),
    (spray(),21.63,0.22),
    (thud(),22.53,0.3),
    (whoosh(),23.10,0.5),
    (ding(1320),23.63,0.4),
    (spray(),24.23,0.22),
    (thud(),25.13,0.3),
    (whoosh(),25.71,0.5),
    (ding(1320),26.24,0.4),
    (spray(),26.84,0.22),
    (thud(),27.74,0.3),
    (whoosh(),28.32,0.5),
    (ding(1320),28.85,0.4),
    (spray(),29.45,0.22),
    (thud(),30.35,0.3),
    (whoosh(),30.92,0.5),
    (ding(1320),31.45,0.4),
    (spray(),32.05,0.22),
    (thud(),32.95,0.3),
    (whoosh(),33.53,0.5),
    (ding(1320),34.06,0.4),
    (spray(),34.66,0.22),
    (thud(),35.56,0.3),
    (whoosh(),35.95,0.5),
    (ding(1320),36.48,0.4),
    (spray(),37.08,0.22),
    (thud(),37.98,0.3),
    (whoosh(),38.55,0.5),
    (ding(1320),39.08,0.4),
    (spray(),39.68,0.22),
    (thud(),40.58,0.3),
    (whoosh(),41.16,0.5),
    (ding(1320),41.69,0.4),
    (spray(),42.29,0.22),
    (thud(),43.19,0.3),
    (whoosh(),43.58,0.5),
    (ding(1320),44.11,0.4),
    (spray(),44.71,0.22),
    (thud(),45.61,0.3),
    (whoosh(),46.19,0.5),
    (ding(1320),46.72,0.4),
    (spray(),47.32,0.22),
    (thud(),48.22,0.3),
    (whoosh(),48.79,0.5),
    (ding(1320),49.32,0.4),
    (spray(),49.92,0.22),
    (thud(),50.82,0.3),
    (whoosh(),51.40,0.5),
    (ding(1320),51.93,0.4),
    (spray(),52.53,0.22),
    (thud(),53.43,0.3),
    (whoosh(),54.01,0.5),
    (ding(1320),54.54,0.4),
    (spray(),55.14,0.22),
    (thud(),56.04,0.3),
    (whoosh(),56.61,0.5),
    (ding(1320),57.14,0.4),
    (spray(),57.74,0.22),
    (thud(),58.64,0.3),
    (whoosh(),59.22,0.5),
    (ding(1320),59.75,0.4),
    (spray(),60.35,0.22),
    (thud(),61.25,0.3),
    (cheer(),60.75,0.45),
    (whoosh(),61.82,0.5),
    (ding(1320),62.35,0.4),
    (spray(),62.95,0.22),
    (thud(),63.85,0.3),
    (cheer(),63.35,0.45),
    (whoosh(),64.79,0.5),
    (ding(1320),65.32,0.4),
    (spray(),65.92,0.22),
    (thud(),66.82,0.3),
    (whoosh(),67.40,0.5),
    (ding(1320),67.93,0.4),
    (spray(),68.53,0.22),
    (thud(),69.43,0.3),
    (whoosh(),70.01,0.5),
    (ding(1320),70.54,0.4),
    (spray(),71.14,0.22),
    (thud(),72.04,0.3),
    (cheer(),71.54,0.45),
    (whoosh(),72.61,0.5),
    (ding(1320),73.14,0.4),
    (spray(),73.74,0.22),
    (thud(),74.64,0.3),
    (cheer(),74.14,0.45),
    (whoosh(),75.22,0.5),
    (ding(1320),75.75,0.4),
    (spray(),76.35,0.22),
    (thud(),77.25,0.3),
    (whoosh(),78.19,0.5),
    (ding(1320),78.72,0.4),
    (spray(),79.32,0.22),
    (thud(),80.22,0.3),
    (ding(1760),79.72,0.4),
    (whoosh(),80.61,0.5),
    (ding(1320),81.14,0.4),
    (spray(),81.74,0.22),
    (thud(),82.64,0.3),
    (whoosh(),83.58,0.5),
    (ding(1320),84.11,0.4),
    (spray(),84.71,0.22),
    (thud(),85.61,0.3),
    (ding(1760),85.11,0.4),
    (whoosh(),86.18,0.5),
    (ding(1320),86.71,0.4),
    (spray(),87.31,0.22),
    (thud(),88.21,0.3),
    (whoosh(),88.79,0.5),
    (ding(1320),89.32,0.4),
    (spray(),89.92,0.22),
    (thud(),90.82,0.3),
    (ding(1760),90.32,0.4),
    (whoosh(),91.21,0.5),
    (ding(1320),91.74,0.4),
    (spray(),92.34,0.22),
    (thud(),93.24,0.3),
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
