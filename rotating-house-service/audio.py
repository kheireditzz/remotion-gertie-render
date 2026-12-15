"""Audio Video 356 rotating-house-service: voice + SFX aksi SAJA. TANPA MUSIK MUTLAK.
Cue mendarat di pop caption / frame aksi shot. Output mix_raw.wav -> loudnorm -14 LUFS di stitch."""
import numpy as np, subprocess, wave

SR = 48000
DUR = 97.65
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
def creak(): return mix_sigs(tone(140,420,0.7,0.22,kind="square",decay=0.4),noise(0.6,0.18,lp=0.2,decay=0.35))
def rumble(): return mix_sigs(tone(62,40,1.0,0.65,decay=0.55),noise(0.9,0.3,lp=0.08,decay=0.5))
def birds():
    sigs = []
    for i, f in enumerate([3200, 3800, 3400]):
        s = tone(f, f * 1.25, 0.14, 0.12, decay=0.08)
        pad = np.zeros(int(i * 0.22 * SR) + len(s), np.float32); pad[int(i*0.22*SR):] = s; sigs.append(pad)
    return mix_sigs(*sigs)

# (sfx, detik, gain) — mendarat di kata pemicu / frame aksi
CUES = [
    (pop(),0.05,0.95),
    (keys_click(),0.35,0.55),
    (creak(),0.75,0.4),
    (rumble(),1.15,0.42),
    (thud(),2.05,0.5),
    (jingle(),0.50,0.4),
    (whoosh(),2.64,0.5),
    (keys_click(),2.97,0.55),
    (creak(),3.37,0.4),
    (rumble(),3.77,0.42),
    (thud(),4.67,0.5),
    (whoosh(),5.26,0.5),
    (keys_click(),5.59,0.55),
    (creak(),5.99,0.4),
    (rumble(),6.39,0.42),
    (thud(),7.29,0.5),
    (jingle(),5.74,0.4),
    (whoosh(),7.88,0.5),
    (keys_click(),8.21,0.55),
    (creak(),8.61,0.4),
    (rumble(),9.01,0.42),
    (thud(),9.91,0.5),
    (whoosh(),10.84,0.5),
    (keys_click(),11.17,0.55),
    (creak(),11.57,0.4),
    (rumble(),11.97,0.42),
    (thud(),12.87,0.5),
    (whoosh(),13.46,0.5),
    (keys_click(),13.79,0.55),
    (creak(),14.19,0.4),
    (rumble(),14.59,0.42),
    (thud(),15.49,0.5),
    (whoosh(),16.08,0.5),
    (keys_click(),16.41,0.55),
    (creak(),16.81,0.4),
    (rumble(),17.21,0.42),
    (thud(),18.11,0.5),
    (whoosh(),18.70,0.5),
    (keys_click(),19.03,0.55),
    (creak(),19.43,0.4),
    (rumble(),19.83,0.42),
    (thud(),20.73,0.5),
    (whoosh(),22.08,0.5),
    (keys_click(),22.41,0.55),
    (creak(),22.81,0.4),
    (rumble(),23.21,0.42),
    (thud(),24.11,0.5),
    (whoosh(),24.70,0.5),
    (keys_click(),25.03,0.55),
    (creak(),25.43,0.4),
    (rumble(),25.83,0.42),
    (thud(),26.73,0.5),
    (whoosh(),27.66,0.5),
    (keys_click(),27.99,0.55),
    (creak(),28.39,0.4),
    (rumble(),28.79,0.42),
    (thud(),29.69,0.5),
    (whoosh(),30.28,0.5),
    (keys_click(),30.61,0.55),
    (creak(),31.01,0.4),
    (rumble(),31.41,0.42),
    (thud(),32.31,0.5),
    (whoosh(),32.90,0.5),
    (keys_click(),33.23,0.55),
    (creak(),33.63,0.4),
    (rumble(),34.03,0.42),
    (thud(),34.93,0.5),
    (whoosh(),35.86,0.5),
    (keys_click(),36.19,0.55),
    (creak(),36.59,0.4),
    (rumble(),36.99,0.42),
    (thud(),37.89,0.5),
    (whoosh(),38.48,0.5),
    (keys_click(),38.81,0.55),
    (creak(),39.21,0.4),
    (rumble(),39.61,0.42),
    (thud(),40.51,0.5),
    (whoosh(),41.10,0.5),
    (keys_click(),41.43,0.55),
    (creak(),41.83,0.4),
    (rumble(),42.23,0.42),
    (thud(),43.13,0.5),
    (whoosh(),44.07,0.5),
    (keys_click(),44.40,0.55),
    (creak(),44.80,0.4),
    (rumble(),45.20,0.42),
    (thud(),46.10,0.5),
    (whoosh(),46.69,0.5),
    (keys_click(),47.02,0.55),
    (creak(),47.42,0.4),
    (rumble(),47.82,0.42),
    (thud(),48.72,0.5),
    (whoosh(),49.31,0.5),
    (keys_click(),49.64,0.55),
    (creak(),50.04,0.4),
    (rumble(),50.44,0.42),
    (thud(),51.34,0.5),
    (whoosh(),52.27,0.5),
    (keys_click(),52.60,0.55),
    (creak(),53.00,0.4),
    (rumble(),53.40,0.42),
    (thud(),54.30,0.5),
    (jingle(),52.75,0.4),
    (whoosh(),54.89,0.5),
    (keys_click(),55.22,0.55),
    (creak(),55.62,0.4),
    (rumble(),56.02,0.42),
    (thud(),56.92,0.5),
    (jingle(),55.37,0.4),
    (whoosh(),57.51,0.5),
    (keys_click(),57.84,0.55),
    (creak(),58.24,0.4),
    (rumble(),58.64,0.42),
    (thud(),59.54,0.5),
    (ding(1760),59.04,0.4),
    (whoosh(),60.13,0.5),
    (keys_click(),60.46,0.55),
    (creak(),60.86,0.4),
    (rumble(),61.26,0.42),
    (thud(),62.16,0.5),
    (whoosh(),62.75,0.5),
    (keys_click(),63.08,0.55),
    (creak(),63.48,0.4),
    (rumble(),63.88,0.42),
    (thud(),64.78,0.5),
    (cheer(),64.28,0.38),
    (whoosh(),65.71,0.5),
    (keys_click(),66.04,0.55),
    (creak(),66.44,0.4),
    (rumble(),66.84,0.42),
    (thud(),67.74,0.5),
    (whoosh(),68.33,0.5),
    (keys_click(),68.66,0.55),
    (creak(),69.06,0.4),
    (rumble(),69.46,0.42),
    (thud(),70.36,0.5),
    (whoosh(),70.95,0.5),
    (keys_click(),71.28,0.55),
    (creak(),71.68,0.4),
    (rumble(),72.08,0.42),
    (thud(),72.98,0.5),
    (cheer(),72.48,0.38),
    (whoosh(),73.57,0.5),
    (keys_click(),73.90,0.55),
    (creak(),74.30,0.4),
    (rumble(),74.70,0.42),
    (thud(),75.60,0.5),
    (cheer(),75.10,0.38),
    (whoosh(),76.19,0.5),
    (keys_click(),76.52,0.55),
    (creak(),76.92,0.4),
    (rumble(),77.32,0.42),
    (thud(),78.22,0.5),
    (cheer(),77.72,0.38),
    (whoosh(),78.81,0.5),
    (keys_click(),79.14,0.55),
    (creak(),79.54,0.4),
    (rumble(),79.94,0.42),
    (thud(),80.84,0.5),
    (whoosh(),81.43,0.5),
    (keys_click(),81.76,0.55),
    (creak(),82.16,0.4),
    (rumble(),82.56,0.42),
    (thud(),83.46,0.5),
    (whoosh(),84.39,0.5),
    (keys_click(),84.72,0.55),
    (creak(),85.12,0.4),
    (rumble(),85.52,0.42),
    (thud(),86.42,0.5),
    (whoosh(),87.01,0.5),
    (keys_click(),87.34,0.55),
    (creak(),87.74,0.4),
    (rumble(),88.14,0.42),
    (thud(),89.04,0.5),
    (ding(1760),88.54,0.4),
    (whoosh(),89.63,0.5),
    (keys_click(),89.96,0.55),
    (creak(),90.36,0.4),
    (rumble(),90.76,0.42),
    (thud(),91.66,0.5),
    (ding(1760),91.16,0.4),
    (whoosh(),92.25,0.5),
    (keys_click(),92.58,0.55),
    (creak(),92.98,0.4),
    (rumble(),93.38,0.42),
    (thud(),94.28,0.5),
    (ding(1760),93.78,0.4),
    (whoosh(),94.87,0.5),
    (keys_click(),95.20,0.55),
    (creak(),95.60,0.4),
    (rumble(),96.00,0.42),
    (thud(),96.90,0.5),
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
