"""Audio Video 404 pepper-rain-service: voice + SFX aksi SAJA. TANPA MUSIK MUTLAK.
Cue mendarat di pop caption / frame aksi shot. Output mix_raw.wav -> loudnorm -14 LUFS di stitch."""
import numpy as np, subprocess, wave

SR = 48000
DUR = 96.59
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
def vln(f=440.0):  # SFX diegetik: satu bunyi setem senar pendek (pluck+gesek), BUKAN musik latar
    return mix_sigs(tone(f*0.94,f,0.42,0.40,decay=0.16), tone(f*2,f*2.01,0.30,0.14,decay=0.11), tone(f*3.02,f*3.02,0.18,0.05,decay=0.07), noise(0.16,0.10,lp=0.45,decay=0.09))
def creak():  # bangunan miring: kayu/batu berderit rendah
    return mix_sigs(tone(92,64,0.55,0.34,decay=0.30), noise(0.45,0.20,lp=0.10,decay=0.28,sweep=0.25))
def sneeze():  # SFX aksi: awan bersin (desis naik + hentakan turun), bukan musik
    return mix_sigs(noise(0.42, 0.65, lp=0.35, decay=0.16, sweep=-0.6), tone(700, 180, 0.34, 0.4, decay=0.12))
def shake():  # botol merica digoyang: rattle biji
    return mix_sigs(noise(0.30, 0.5, lp=0.8, decay=0.12), noise(0.22, 0.4, lp=0.9, decay=0.08))
def stitch_old():
    return mix_sigs(tone(880,520,0.28,0.30,decay=0.12), noise(0.4,0.22,lp=0.35,decay=0.22,sweep=0.3))
def rainleak():  # hujan bocor dari robekan awan (desis air jatuh)
    return noise(0.95,0.30,lp=0.45,decay=0.6,sweep=-0.2)
def thunder():  # guntur jauh lembut (bukan musik)
    return mix_sigs(noise(1.1,0.42,lp=0.08,decay=0.7), tone(72,48,1.0,0.30,decay=0.6))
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
    (sneeze(),0.55,0.55),
    (rainleak(),1.45,0.42),
    (whoosh(),2.68,0.45),
    (sneeze(),3.21,0.55),
    (rainleak(),4.11,0.42),
    (whoosh(),5.72,0.45),
    (sneeze(),6.25,0.55),
    (rainleak(),7.15,0.42),
    (whoosh(),8.29,0.45),
    (sneeze(),8.82,0.55),
    (rainleak(),9.72,0.42),
    (whoosh(),10.95,0.45),
    (sneeze(),11.48,0.55),
    (rainleak(),12.38,0.42),
    (whoosh(),13.61,0.45),
    (sneeze(),14.14,0.55),
    (rainleak(),15.04,0.42),
    (whoosh(),16.27,0.45),
    (sneeze(),16.80,0.55),
    (rainleak(),17.70,0.42),
    (whoosh(),18.84,0.45),
    (sneeze(),19.37,0.55),
    (rainleak(),20.27,0.42),
    (whoosh(),21.41,0.45),
    (sneeze(),21.94,0.55),
    (rainleak(),22.84,0.42),
    (whoosh(),24.08,0.45),
    (sneeze(),24.61,0.55),
    (rainleak(),25.51,0.42),
    (whoosh(),27.11,0.45),
    (sneeze(),27.64,0.55),
    (rainleak(),28.54,0.42),
    (whoosh(),29.77,0.45),
    (sneeze(),30.30,0.55),
    (rainleak(),31.20,0.42),
    (whoosh(),32.43,0.45),
    (sneeze(),32.96,0.55),
    (rainleak(),33.86,0.42),
    (whoosh(),35.00,0.45),
    (sneeze(),35.53,0.55),
    (rainleak(),36.43,0.42),
    (whoosh(),37.67,0.45),
    (sneeze(),38.20,0.55),
    (rainleak(),39.10,0.42),
    (whoosh(),40.33,0.45),
    (sneeze(),40.86,0.55),
    (rainleak(),41.76,0.42),
    (whoosh(),42.99,0.45),
    (sneeze(),43.52,0.55),
    (rainleak(),44.42,0.42),
    (whoosh(),45.56,0.45),
    (sneeze(),46.09,0.55),
    (rainleak(),46.99,0.42),
    (whoosh(),48.22,0.45),
    (sneeze(),48.75,0.55),
    (rainleak(),49.65,0.42),
    (whoosh(),50.89,0.45),
    (sneeze(),51.42,0.55),
    (rainleak(),52.32,0.42),
    (whoosh(),53.55,0.45),
    (sneeze(),54.08,0.55),
    (rainleak(),54.98,0.42),
    (whoosh(),56.21,0.45),
    (sneeze(),56.74,0.55),
    (rainleak(),57.64,0.42),
    (cheer(),58.14,0.34),
    (whoosh(),58.78,0.45),
    (sneeze(),59.31,0.55),
    (rainleak(),60.21,0.42),
    (whoosh(),61.44,0.45),
    (sneeze(),61.97,0.55),
    (rainleak(),62.87,0.42),
    (whoosh(),64.11,0.45),
    (sneeze(),64.64,0.55),
    (rainleak(),65.54,0.42),
    (whoosh(),66.68,0.45),
    (sneeze(),67.21,0.55),
    (rainleak(),68.11,0.42),
    (whoosh(),69.34,0.45),
    (sneeze(),69.87,0.55),
    (rainleak(),70.77,0.42),
    (thunder(),71.27,0.5),
    (whoosh(),72.37,0.45),
    (sneeze(),72.90,0.55),
    (rainleak(),73.80,0.42),
    (thunder(),74.30,0.5),
    (whoosh(),74.94,0.45),
    (sneeze(),75.47,0.55),
    (rainleak(),76.37,0.42),
    (thunder(),76.87,0.5),
    (whoosh(),77.51,0.45),
    (sneeze(),78.04,0.55),
    (rainleak(),78.94,0.42),
    (whoosh(),80.08,0.45),
    (sneeze(),80.61,0.55),
    (rainleak(),81.51,0.42),
    (whoosh(),83.12,0.45),
    (sneeze(),83.65,0.55),
    (rainleak(),84.55,0.42),
    (whoosh(),85.78,0.45),
    (sneeze(),86.31,0.55),
    (rainleak(),87.21,0.42),
    (whoosh(),88.44,0.45),
    (sneeze(),88.97,0.55),
    (rainleak(),89.87,0.42),
    (cheer(),90.37,0.34),
    (whoosh(),91.10,0.45),
    (sneeze(),91.63,0.55),
    (rainleak(),92.53,0.42),
    (cheer(),93.03,0.34),
    (whoosh(),93.77,0.45),
    (sneeze(),94.30,0.55),
    (rainleak(),95.20,0.42),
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
