#!/usr/bin/env python3
"""Setup Video 362 dancing-laundry-service dari baseline 361.
Harness2: A hook kemeja menari di tali + jaket walikota terbang (menang)
B Theo pemalu dulu (kalah) C bisnis dulu (kalah). Compose A + twist jaket
5-8dtk + because matahari mengajarkan irama <10dtk + bisnis Dancing
Laundry Service + festival jemuran sekota + walikota pakai overall petani
+ twist kemeja pertama menari pulang memimpin semua -> callback hook.
Cek dobel: folder 306-361 tidak ada laundry/clothesline; beda Zar (leher),
Lie Ears, Red Paperclip, Never Ring Bell."""
import json, re, statistics, os, sys
D = os.path.dirname(os.path.abspath(__file__)); SLUG = "dancing-laundry-service"
LINES = [
 ("hook","neighbor","Theo, your shirt is dancing?!"),
 ("hook2","hero","Here, dry clothes dance home!"),
 ("twist","neighbor","Wait, mayor's jacket flew away?!"),
 ("because","hero","Because sunshine teaches every sleeve rhythm."),
 ("school","student","My school uniform danced home!"),
 ("market","seller","My apron swapped with pajamas!"),
 ("rally","boss","My jacket landed at farmer's house!"),
 ("hats","hero","Shirts, dresses, socks swapped owners before breakfast daily."),
 ("market2","seller","But trousers danced across whole streets!"),
 ("milo","hero","I'm Theo, the shyest laundry boy alive."),
 ("tiny","neighbor","Theo, you whispered even to socks."),
 ("soup","neighbor","You folded towels like tiny blankets."),
 ("library","neighbor","Never hang that giant festival sheet, Theo."),
 ("library2","hero","No... I mean yes. Just small."),
 ("office","boss","Theo, mayor wants laundry festival today."),
 ("fired","hero","Wait. People would PAY for dancing laundry?"),
 ("broke","hero","Welcome to Theo's Dancing Laundry Service!"),
 ("idea","hero","Five coins. One basket. Dry dancing included!"),
 ("clinic","hero","Ready? Wash first, hang second, dance third."),
 ("machine","hero","See? Your shirt bowed politely home!"),
 ("patient","neighbor","My dress twirled back for dinner!"),
 ("result","neighbor","Best laundry ever! Clothes dance beside us!"),
 ("queue","hero","Soon whole town queued with laundry baskets."),
 ("queue2","hero","Shirts tangoed. Dresses spun across rooftops daily."),
 ("school2","student","Our uniforms marched home together!"),
 ("rich","hero","I got rich, still whispering everywhere."),
 ("rich2","boss","Theo, festival lines covered every street!"),
 ("rich3","hero","Mayor wore farmer overalls to ceremony!"),
 ("lonely","hero","Jackets, dresses, trousers, socks everywhere together."),
 ("lonely2","neighbor","Theo, only YOU started this. Help!"),
 ("fine","hero","So I hung my very first shirt."),
 ("wings","hero","It danced home, leading everyone back."),
 ("fly","hero","Because that first line remembered home."),
 ("laugh","neighbor","Theo! Mayor hugged his jacket!"),
 ("callback","hero","Theo, your shirt is dancing?!"),
 ("cta","hero","Subscribe, like, share, then hang kindly!"),
]
assert len(LINES)==36
BAD=["stupid","idiot","dumb","fool","loser","coward","shut up","tolol","bodoh"]
assert not any(b in t.lower() for *_,t in LINES for b in BAD)
slots=[]; t=0.0
for sid,who,text in LINES:
    dur=max(2.55, len(text.split())/2.42)
    slots.append((sid,who,text,round(t,2),round(t+dur,2))); t+=dur+0.07
total=round(t-0.07+0.25,2); durs=[b-a for *_,a,b in slots]
print("total",total,"median",statistics.median(durs),"words",sum(len(x[2].split()) for x in LINES))
print("twist",slots[2][3],"because",slots[3][3])
assert 90<=total<=110 and 2.5<=statistics.median(durs)<=3.5
assert 5<=slots[2][3]<=8 and slots[3][3]<10
json.dump({"dur":total,"lines":[{"who":w,"a":a,"b":b,"text":tx} for _,w,tx,a,b in slots]},open(f"{D}/script.json","w"),indent=1)
json.dump(slots,open(f"{D}/slots.json","w"),indent=1)
story=open(f"{D}/web/story.js").read(); orig={}
for m in re.finditer(r"SH\('(\w+)',[\d.]+,[\d.]+,('[^']+','[^']+',\[[^\]]+\],\{[^}]+\}(?:,\{[^}]+\})?)\)",story):
    orig[m.group(1)]=m.group(2)
assert all(sid in orig for sid,*_ in LINES)
shots=[f"  SH('{sid}',{a:.2f},{b:.2f},{orig[sid]})," for sid,who,tx,a,b in slots]
story=re.sub(r"export const SHOTS = \[.*?\n\];","export const SHOTS = [\n"+"\n".join(shots)+"\n];",story,flags=re.S)
TOTAL=int(round(total*30))
story=re.sub(r"export const FPS = 30, TOTAL = \d+;",f"export const FPS = 30, TOTAL = {TOTAL};",story)
# Theo tukang laundry: topi biru + vest langit; Theo jasa: hoodie teal
story=story.replace("hatCol: '#e86a9a', outfit: 'vest', top: '#159a8c'","hatCol: '#2e7fd9', outfit: 'vest', top: '#7fd4ff'")
story=story.replace("hatCol: '#ffd94e', outfit: 'hoodie', top: '#7a2e8e'","hatCol: '#ffd94e', outfit: 'hoodie', top: '#159a8c'")
assert "'#2e7fd9', outfit: 'vest'" in story
assert "case 'rally': A.push(['boss'" in story
story=re.sub(r"const HELD = \{[^}]*\};",
 "const HELD = { rich3: ['money','doc','R','holdUp'], school: ['homework','student','R','holdUp'], market: ['pin','seller','R','holdUp'], clinic: ['pin','doc','R','holdUp'], machine: ['pin','doc','R','point'], queue2: ['basketmini','doc','R','holdUp'], callback: ['pin','doc','R','point'], cta: ['basketmini','doc','R','holdUp'] };",story)
assert "'pin','doc'" in story
if "--words" in sys.argv:
    W=json.load(open(os.path.join(D,sys.argv[sys.argv.index("--words")+1])))
    words=[[w["who"],round(w["start"],3),round(w["end"],3)] for w in W]; print("WORDS asli",len(words))
else:
    words=[]
    for sid,who,tx,a,b in slots:
        ws=tx.split(); wts=[max(2,len(w.strip('.,!?:'))) for w in ws]; tt=a
        for w,wt in zip(ws,wts):
            span=(b-a)*wt/sum(wts); words.append([who,round(tt,3),round(tt+span,3)]); tt+=span
    print("WORDS estimasi",len(words))
assert words and words[0][1]==0.0, "caption kata pertama wajib 0,00 dtk"
story=re.sub(r"export const WORDS = \[.*?\];","export const WORDS = "+json.dumps(words)+";",story,flags=re.S,count=1)
open(f"{D}/web/story.js","w").write(story); print("TOTAL frames",TOTAL)
main=open(f"{D}/web/main.js").read()
repl=[("shop(1.6, 'CHALK STUDIO'","shop(1.6, 'DANCING LAUNDRY'"),
 ("shop(6.2, 'ART SHOP'","shop(6.2, 'SOAP SHOP'"),
 ("['CHALK COMES', 'ALIVE HERE!']","['CLOTHES DANCE', 'HOME HERE!']"),
 ("stall(-0.6, -2.6, '#c0453e', 'CHALK STICKS')","stall(-0.6, -2.6, '#c0453e', 'CLOTHESPINS')"),
 ("stall(4.6, -3.2, '#e0a81c', 'DRAW FIRST')","stall(4.6, -3.2, '#e0a81c', 'WASH FIRST')"),
 ("['CHALK FESTIVAL!']","['LAUNDRY FESTIVAL!']"),
 ("['LIVING CHALK DRAWING']","['DANCING LAUNDRY CO.']"),
 ("['CHALK', 'TICKETS']","['WASH', 'TICKETS']"),
 ("['5 COINS', 'PER DRAWING!']","['5 COINS', 'PER BASKET!']"),
 ("['LIVING CHALK']","['LAUNDRY!']"),
 ("['PIA', 'CHALK CO.']","['THEO', 'LAUNDRY CO.']"),
 ("['DRAW IT', 'IT STANDS UP!']","['HANG IT', 'IT DANCES!']"),
 ("['PIA CO.', 'DRAWS DAILY!']","['THEO CO.', 'WASHES DAILY!']"),
 ("paperProp(['CHALK!', 'DRAWINGS']","paperProp(['LAUNDRY!', 'DANCES!']")]
for a,b in repl:
    assert a in main or b in main, a; main=main.replace(a,b)
if True:
    start=main.index("    // ---------- DANCING LAUNDRY SERVICE") if "DANCING LAUNDRY SERVICE: pakaian" in main else main.index("    // ---------- LIVING CHALK DRAWING")
    end=main.index("// ---------- benda di tangan")
    scene=open(f"{D}/laundry_scene.js").read(); main=main[:start]+scene+"\n"+main[end:]
    main=main.replace("  chalk: () => chalkStickProp(1.15, '#ffffff'), chalkbox: () => chalkBoxProp(0.8),",
     "  pin: () => clothespinProp(1.5, '#e2453c'), basketmini: () => basketProp(0.45, '#2e7fd9'),")
    assert "pin: () => clothespinProp" in main
    assert "chalkScene" not in main and "CHALK" not in main and "PIA" not in main
open(f"{D}/web/main.js","w").write(main)
audio=open(f"{D}/audio.py").read()
audio=re.sub(r"DUR = [\d.]+",f"DUR = {total}",audio)
audio=audio.replace("Audio Video 361 living-chalk-drawing","Audio Video 362 dancing-laundry-service")
cues=[]
for i,(sid,who,tx,a,b) in enumerate(slots):
    # SATU SFX transisi per shot (whoosh/pop hook), sisanya SFX aksi
    cues.append(f"    (pop(),{a+0.05:.2f},0.95)," if i==0 else f"    (whoosh(),{a+0.02:.2f},0.5),")
    cues.append(f"    (pageflip(),{a+0.45:.2f},0.5),")   # kibasan kain
    cues.append(f"    (clap(),{a+1.05:.2f},0.3),")       # jepitan klik
    cues.append(f"    (tinkle(),{a+2.05:.2f},0.42),")    # gelembung sabun
    if sid in ("rich2","rich3","lonely","queue2"): cues.append(f"    (cheer(),{a+1.55:.2f},0.38),")
    if sid in ("clinic","machine"): cues.append(f"    (spray(),{a+0.8:.2f},0.5),")  # air cucian
    if sid in ("fly","laugh","callback"): cues.append(f"    (ding(1760),{a+1.55:.2f},0.4),")
    if any(k in tx for k in ["PAY","laundry","shirt","dance","dancing","jacket"]): cues.append(f"    (pop(),{a+0.45:.2f},0.42),")
audio=re.sub(r"CUES = \[.*?\]\s*\n","CUES = [\n"+"\n".join(cues)+"\n]\n",audio,flags=re.S)
assert "music" not in audio.lower().replace("tanpa musik","").replace("no music","")
open(f"{D}/audio.py","w").write(audio); print("SFX cues",len(cues))
for dst in [f"{SLUG}.yml", f"{SLUG}-probe.yml"]:
    if not os.path.exists(f"{D}/{dst}"): continue  # di Actions yml ada di .github/workflows
    y=open(f"{D}/{dst}").read()
    y=y.replace("living-chalk-drawing",SLUG).replace("setup361","setup362").replace("chalk_scene","laundry_scene")
    y=re.sub(r'TOTAL: \d+',f"TOTAL: {TOTAL}",y); y=re.sub(r"PER: \d+","PER: 185",y)
    nch=(TOTAL+184)//185; y=re.sub(r"NCHUNK: \d+",f"NCHUNK: {nch}",y)
    y=re.sub(r"chunk: \[[^\]]+\]","chunk: ["+", ".join(str(i) for i in range(nch))+"]",y)
    y=re.sub(r'--keys "[^"]+"','--keys "laundry,shirt,dance,dancing,jacket,festival,mayor,socks,dress,clothes"',y)
    open(f"{D}/{dst}","w").write(y); print(dst,"chunks",nch)
mids=",".join(str(int((a+b)/2*30)) for *_,a,b in slots)
trans=",".join(str(int(a*30)+8) for *_,a,b in slots[1:8])
p=open(f"{D}/{SLUG}-probe.yml").read() if os.path.exists(f"{D}/{SLUG}-probe.yml") else ""
p=re.sub(r'node render\.mjs stills "[^"]+"',f'node render.mjs stills "0,{mids},{trans}"',p)
open(f"{D}/{SLUG}-probe.yml","w").write(p) if p else None
th=open(f"{D}/make_thumbnail.py").read() if os.path.exists(f"{D}/make_thumbnail.py") else "CLOTHES"
th=th.replace('text_line("CHALK COMES", 215','text_line("CLOTHES", 215')
th=th.replace('text_line("ALIVE?!", 455','text_line("DANCE?!", 455')
open(f"{D}/make_thumbnail.py","w").write(th) if os.path.exists(f"{D}/make_thumbnail.py") else None; assert "CLOTHES" in th
gh=open(f"{D}/gh_push.py").read() if os.path.exists(f"{D}/gh_push.py") else "".replace("living-chalk-drawing",SLUG).replace("Video 361","Video 362").replace("setup361","setup362").replace("chalk_scene","laundry_scene")
open(f"{D}/gh_push.py","w").write(gh) if gh else None
print("setup OK total",total)
