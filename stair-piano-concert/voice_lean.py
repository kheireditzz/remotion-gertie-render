#!/usr/bin/env python3
import subprocess, json, os, wave
import numpy as np
CAST={"hero":("voice/en_US-ryan-medium.onnx",0.90,0.96,1.0),"neighbor":("voice/en_US-joe-medium.onnx",0.88,1.12,1.0),
"boss":("voice/en_GB-alan-medium.onnx",0.98,0.88,1.05),"student":("voice/en_US-ryan-medium.onnx",0.86,1.32,1.0),
"seller":("voice/en_US-joe-medium.onnx",0.86,0.82,1.0),"politician":("voice/en_GB-alan-medium.onnx",0.94,1.08,1.05)}
SR=48000
S=json.load(open("script.json")); DUR=float(S["dur"]); N=int(DUR*SR)
buf=np.zeros(N,np.float32); words=[]
for i,ln in enumerate(S["lines"]):
    who,a,b,text=ln["who"],float(ln["a"]),float(ln["b"]),ln["text"]
    model,length,pitch,vol=CAST[who]
    raw=subprocess.run(["piper","-m",model,"-f","-","--length-scale",str(length),"--sentence-silence","0.05"],input=text.encode(),capture_output=True)
    if raw.returncode: raise SystemExit(f"piper fail {i} {raw.stderr.decode()[:300]}")
    trim=subprocess.run(["ffmpeg","-v","error","-i","pipe:0","-af","silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse","-ar",str(SR),"-ac","1","-f","f32le","pipe:1"],input=raw.stdout,capture_output=True)
    v=np.frombuffer(trim.stdout,np.float32).copy(); d=len(v)/SR; tempo=max(0.8,min(1.35,d/(b-a)))
    af=f"atempo={tempo:.4f}"
    if abs(pitch-1)>0.01: af=f"asetrate={SR}*{pitch:.4f},aresample={SR},atempo={tempo/pitch:.4f}"
    fit=subprocess.run(["ffmpeg","-v","error","-f","f32le","-ar",str(SR),"-ac","1","-i","pipe:0","-af",f"{af},volume={vol}","-ar",str(SR),"-ac","1","-f","f32le","pipe:1"],input=v.tobytes(),capture_output=True)
    v=np.frombuffer(fit.stdout,np.float32); s0=int(a*SR); e0=min(N,s0+len(v)); buf[s0:e0]+=v[:e0-s0]
    real_end=a+len(v)/SR; disp=text.split(); wts=[max(2,len(w.strip('.,!?:\"'))) for w in disp]; tot=sum(wts); t=a
    for w,wt in zip(disp,wts):
        span=(real_end-a)*wt/tot; words.append({"w":w,"start":round(t,3),"end":round(t+span,3),"who":who}); t+=span
pcm16=(np.clip(buf,-1,1)*32767).astype(np.int16)
with wave.open("voice.wav","wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm16.tobytes())
os.makedirs("work",exist_ok=True); json.dump(words,open("work/words.json","w"),indent=1)
print("VOICE_LEAN_OK",len(pcm16)/SR,"words",len(words))
