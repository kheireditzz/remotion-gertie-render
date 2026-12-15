# Audio Video 355: Piper beda voice per karakter + SFX 1/transisi, TANPA MUSIK. Jalan di GitHub Actions (quota lokal penuh).
import json, subprocess, os, math, sys
LINES=json.load(open("lines.json")); SHOTS=json.load(open("shots.json"))
VOICES={"N":("en_US/ryan/medium/en_US-ryan-medium",0.88,1.0),"M":("en_US/amy/medium/en_US-amy-medium",0.90,1.0),
"B":("en_GB/alan/medium/en_GB-alan-medium",0.90,1.0),"K":("en_US/joe/medium/en_US-joe-medium",0.86,1.28)}
os.makedirs("voice",exist_ok=True)
for sp,(path,ls,pitch) in VOICES.items():
    name=path.split("/")[-1]
    for ext in [".onnx",".onnx.json"]:
        if not os.path.exists(f"voice/{name}{ext}"):
            url=f"https://huggingface.co/rhasspy/piper-voices/resolve/main/en/{path}{ext}"
            r=subprocess.run(["curl","-fsSL","-o",f"voice/{name}{ext}",url])
            if r.returncode!=0: print("VOICE DL FAIL",sp,url)
def dur(f):
    return float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f]))
parts=[]
for i,(line,shot) in enumerate(zip(LINES,SHOTS)):
    sp=line["sp"]; path,ls,pitch=VOICES[sp]; name=path.split("/")[-1]
    model=f"voice/{name}.onnx"
    if not os.path.exists(model): model="voice/en_US-ryan-medium.onnx"; pitch={"N":1.0,"M":1.18,"B":0.88,"K":1.35}[sp]
    raw=f"voice/l{i:02d}.wav"
    subprocess.run([sys.executable,"-m","piper","-m",model,"--length-scale",str(ls),"-f",raw],
                   input=line["text"].encode(),check=True)
    slot=shot["b"]-shot["a"]; d=dur(raw)
    tempo=max(0.72,min(1.45,d/(slot*0.92)))
    filt=f"atempo={tempo:.3f}"
    if pitch!=1.0: filt=f"asetrate=22050*{pitch},aresample=22050,atempo={tempo/pitch:.3f}"
    out=f"voice/s{i:02d}.wav"
    subprocess.run(["ffmpeg","-v","error","-y","-i",raw,"-af",filt+",apad","-t",f"{slot:.3f}","-ar","48000","-ac","2",out],check=True)
    parts.append(out); print(i,sp,f"raw{d:.2f} slot{slot:.2f} tempo{tempo:.2f}")
# SFX: satu per transisi (whoosh/chime/pop bergantian), synth ffmpeg, tanpa musik
sfx=[]
for i,shot in enumerate(SHOTS):
    kind=i%3; f=f"voice/x{i:02d}.wav"; a=shot["a"]
    if kind==0: src="anoisesrc=d=0.45:c=pink:a=0.5"; flt="bandpass=f=900:w=700,afade=t=in:d=0.12,afade=t=out:st=0.25:d=0.2,volume=0.35"
    elif kind==1: src="sine=frequency=1568:d=0.5"; flt="afade=t=out:st=0.05:d=0.45,volume=0.16"
    else: src="sine=frequency=420:d=0.22"; flt="afade=t=out:st=0.03:d=0.19,volume=0.22"
    subprocess.run(["ffmpeg","-v","error","-y","-f","lavfi","-i",src,"-af",flt+",adelay="+str(int(a*1000))+"|"+str(int(a*1000)),"-ar","48000","-ac","2",f],check=True)
    sfx.append(f)
inputs=[]; 
for p in parts+sfx: inputs+=["-i",p]
n=len(parts)+len(sfx)
# voice concat dulu lewat amix offset: pakai adelay per line
cmd=["ffmpeg","-v","error","-y"]
for p in parts+sfx: cmd+=["-i",p]
fc=";".join([f"[{i}:a]adelay={int(SHOTS[i]['a']*1000)}|{int(SHOTS[i]['a']*1000)}[v{i}]" for i in range(len(parts))])
fc+=";"+";".join([f"[{len(parts)+i}:a][x{i}]".replace("][","]anull[") for i in range(len(sfx))])
labels="".join([f"[v{i}]" for i in range(len(parts))]+[f"[x{i}]" for i in range(len(sfx))])
fc+=f";{labels}amix=inputs={n}:normalize=0,alimiter=limit=0.92[out]"
cmd+=["-filter_complex",fc,"-map","[out]","-t",str(SHOTS[-1]["b"]),"-c:a","flac","mix_raw.flac"]
subprocess.run(cmd,check=True)
print("mix_raw.flac",dur("mix_raw.flac"))
