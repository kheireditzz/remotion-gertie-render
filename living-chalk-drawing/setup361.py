#!/usr/bin/env python3
"""Setup Video 361 living-chalk-drawing dari baseline 350.
Harness2: A hook tangga kapur nyata + sepeda meluncur (menang)
B Pia pemalu dulu (kalah) C bisnis dulu (kalah). Compose A + twist sepeda
5-8dtk + because kapur mengingat garis <10dtk + bisnis Living Chalk
Drawing Service + festival naga/kastil + walikota terjebak labirin +
twist hujan menghapus gambar pertama, semua benda kembali jadi gambar
-> callback tangga. Tokoh/gambar generik, bukan karya berhak cipta.
Cek dobel: 306-357 daftar folder tidak ada chalk/drawing; beda dari
Zar (leher), Lie Ears, Red Paperclip, Never Ring Bell."""
import json, re, statistics, os, sys
D = os.path.dirname(os.path.abspath(__file__)); SLUG = "living-chalk-drawing"
LINES = [
 ("hook","neighbor","Pia, that chalk ladder is real?!"),
 ("hook2","hero","Here, my chalk drawings stand up!"),
 ("twist","neighbor","Wait, the bicycle rolled away itself?!"),
 ("because","hero","Because sidewalk chalk remembers every line."),
 ("school","student","My chalk bridge crossed the river!"),
 ("market","seller","My chalk cart carried real apples!"),
 ("rally","boss","I ordered chalk stairs for city hall!"),
 ("hats","hero","Bakers, dancers, grandmas ordered drawings before breakfast daily."),
 ("market2","seller","But ladders, bicycles, bridges filled streets!"),
 ("milo","hero","I'm Pia, the shyest street artist alive."),
 ("tiny","neighbor","Pia, you whispered even to pigeons."),
 ("soup","neighbor","You drew tiny suns every morning."),
 ("library","neighbor","Never draw that giant dragon, Pia."),
 ("library2","hero","No... I mean yes. Just small."),
 ("office","boss","Pia, mayor wants chalk festival today."),
 ("fired","hero","Wait. People would PAY for living drawings?"),
 ("broke","hero","Welcome to Pia's Living Chalk Drawing Service!"),
 ("idea","hero","Five coins. One drawing. Real things included!"),
 ("clinic","hero","Ready? Chalk first, lines second, magic third."),
 ("machine","hero","See? Your ladder reaches the roof!"),
 ("patient","neighbor","My bicycle delivered bread for everyone!"),
 ("result","neighbor","Best drawings ever! Chalk walks beside us!"),
 ("queue","hero","Soon whole town queued with chalk sticks."),
 ("queue2","hero","Dragons circled roofs. Castles filled the square daily."),
 ("school2","student","Our chalk castle guarded the playground!"),
 ("rich","hero","I got rich, still whispering everywhere."),
 ("rich2","boss","Pia, the festival drew everything at once!"),
 ("rich3","hero","Mayor got trapped inside chalk maze!"),
 ("lonely","hero","Dragons, castles, bridges, bicycles everywhere together."),
 ("lonely2","neighbor","Pia, only YOU started this. Help!"),
 ("fine","hero","So rain washed my very first drawing."),
 ("wings","hero","Every drawing folded back into chalk."),
 ("fly","hero","Because that first line held them together."),
 ("laugh","neighbor","Pia! The mayor hugged the sidewalk!"),
 ("callback","hero","Pia, that chalk ladder is real?!"),
 ("cta","hero","Subscribe, like, share, then draw kindly!"),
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
# Pia seniman jalanan: topi pink + vest teal; Pia jasa: hoodie teal
story=story.replace("hatCol: '#7a2e8e', outfit: 'vest', top: '#6b4630'","hatCol: '#e86a9a', outfit: 'vest', top: '#159a8c'")
story=story.replace("hatCol: '#c9d1da', outfit: 'hoodie', top: '#b8282b'","hatCol: '#ffd94e', outfit: 'hoodie', top: '#7a2e8e'")
assert "'#e86a9a', outfit: 'vest'" in story
# walikota = boss di rally (bukan poli) agar suara+visual sama
story=story.replace("case 'rally': A.push(['poli'","case 'rally': A.push(['boss'")
assert "case 'rally': A.push(['boss'" in story
story=re.sub(r"const HELD = \{[^}]*\};",
 "const HELD = { rich3: ['money','doc','R','holdUp'], school: ['homework','student','R','holdUp'], market: ['chalk','seller','R','holdUp'], clinic: ['chalk','doc','R','holdUp'], machine: ['chalk','doc','R','point'], queue2: ['chalkbox','doc','R','holdUp'], callback: ['chalk','doc','R','point'], cta: ['chalkbox','doc','R','holdUp'] };",story)
assert "'chalk','doc'" in story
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
repl=[("shop(1.6, 'STORY LIBRARY'","shop(1.6, 'CHALK STUDIO'"),
 ("shop(6.2, 'LIBRARY'","shop(6.2, 'ART SHOP'"),
 ("['OPEN BOOK', 'HEROES OUT!']","['DRAW IT', 'IT STANDS UP!']"),
 ("['BOOKS COME', 'ALIVE HERE!']","['CHALK COMES', 'ALIVE HERE!']"),
 ("stall(-0.6, -2.6, '#c0453e', 'STORY BOOKS')","stall(-0.6, -2.6, '#c0453e', 'CHALK STICKS')"),
 ("stall(4.6, -3.2, '#e0a81c', 'READ FIRST')","stall(4.6, -3.2, '#e0a81c', 'DRAW FIRST')"),
 ("['STORIES LIVE!']","['CHALK FESTIVAL!']"),
 ("['MILO CO.', 'READS DAILY!']","['PIA CO.', 'DRAWS DAILY!']"),
 ("['LIVING STORY LIBRARY']","['LIVING CHALK DRAWING']"),
 ("['STORY', 'TICKETS']","['CHALK', 'TICKETS']"),
 ("['5 COINS', 'PER HERO!']","['5 COINS', 'PER DRAWING!']"),
 ("['LIVING BOOK']","['LIVING CHALK']"),
 ("['1 PAGE = 1 DOOR', '100%']","['1 LINE = 1 THING', '100%']"),
 ("['MILO', 'LIBRARY']","['PIA', 'CHALK CO.']"),
 ("paperProp(['STORY!', 'HEROES']","paperProp(['CHALK!', 'DRAWINGS']")]
for a,b in repl:
    assert a in main or b in main, a; main=main.replace(a,b)
if True:
    start=main.index("    // ---------- LIVING CHALK DRAWING") if "LIVING CHALK DRAWING: gambar" in main else main.index("    // ---------- LIVING STORY LIBRARY")
    end=main.index("// ---------- benda di tangan")
    scene=open(f"{D}/chalk_scene.js").read(); main=main[:start]+scene+"\n"+main[end:]
    main=main.replace("  book: () => closedBookProp(0.85, '#7a2e8e'),",
     "  chalk: () => chalkStickProp(1.15, '#ffffff'), chalkbox: () => chalkBoxProp(0.8),")
    assert "chalk: () => chalkStickProp" in main
    assert "libraryScene" not in main and "STORY LIBRARY" not in main and "MILO" not in main
open(f"{D}/web/main.js","w").write(main)
audio=open(f"{D}/audio.py").read()
audio=re.sub(r"DUR = [\d.]+",f"DUR = {total}",audio)
audio=audio.replace("Audio Video 350 living-story-library","Audio Video 361 living-chalk-drawing")
cues=[]
for i,(sid,who,tx,a,b) in enumerate(slots):
    # SATU SFX transisi per shot (whoosh/pop hook), sisanya SFX aksi
    cues.append(f"    (pop(),{a+0.05:.2f},0.95)," if i==0 else f"    (whoosh(),{a+0.02:.2f},0.5),")
    cues.append(f"    (pageflip(),{a+0.45:.2f},0.5),")   # gesekan kapur
    cues.append(f"    (squeak(),{a+1.05:.2f},0.26),")    # roda/derit benda
    cues.append(f"    (tinkle(),{a+2.05:.2f},0.42),")    # debu kapur ajaib
    if sid in ("rich2","rich3","lonely","queue2"): cues.append(f"    (cheer(),{a+1.55:.2f},0.38),")
    if sid in ("fine","wings"): cues.append(f"    (spray(),{a+0.8:.2f},0.5),")  # hujan
    if sid in ("fly","laugh","callback"): cues.append(f"    (ding(1760),{a+1.55:.2f},0.4),")
    if any(k in tx for k in ["PAY","chalk","Chalk","ladder","bicycle","drawing"]): cues.append(f"    (pop(),{a+0.45:.2f},0.42),")
audio=re.sub(r"CUES = \[.*?\]\s*\n","CUES = [\n"+"\n".join(cues)+"\n]\n",audio,flags=re.S)
assert "music" not in audio.lower().replace("tanpa musik","").replace("no music","")
open(f"{D}/audio.py","w").write(audio); print("SFX cues",len(cues))
for dst in [f"{SLUG}.yml", f"{SLUG}-probe.yml"]:
    if not os.path.exists(f"{D}/{dst}"): continue
    y=open(f"{D}/{dst}").read()
    y=y.replace("living-story-library",SLUG).replace("setup350","setup361").replace("library_scene","chalk_scene")
    y=re.sub(r'TOTAL: \d+',f"TOTAL: {TOTAL}",y); y=re.sub(r"PER: \d+","PER: 185",y)
    nch=(TOTAL+184)//185; y=re.sub(r"NCHUNK: \d+",f"NCHUNK: {nch}",y)
    y=re.sub(r"chunk: \[[^\]]+\]","chunk: ["+", ".join(str(i) for i in range(nch))+"]",y)
    y=re.sub(r'--keys "[^"]+"','--keys "chalk,ladder,bicycle,bridge,dragon,castle,maze,rain,festival,drawing"',y)
    open(f"{D}/{dst}","w").write(y); print(dst,"chunks",nch)
mids=",".join(str(int((a+b)/2*30)) for *_,a,b in slots)
trans=",".join(str(int(a*30)+8) for *_,a,b in slots[1:8])
if os.path.exists(f"{D}/{SLUG}-probe.yml"):
    p=open(f"{D}/{SLUG}-probe.yml").read()
    p=re.sub(r'node render\.mjs stills "[^"]+"',f'node render.mjs stills "0,{mids},{trans}"',p)
    open(f"{D}/{SLUG}-probe.yml","w").write(p)
if os.path.exists(f"{D}/make_thumbnail.py"):
    th=open(f"{D}/make_thumbnail.py").read()
    th=th.replace('text_line("BOOKS COME", 215','text_line("CHALK COMES", 215')
    open(f"{D}/make_thumbnail.py","w").write(th); assert "CHALK COMES" in th
if os.path.exists(f"{D}/gh_push.py"):
    gh=open(f"{D}/gh_push.py").read().replace("living-story-library",SLUG).replace("Video 350","Video 361").replace("setup350","setup361").replace("library_scene","chalk_scene")
    open(f"{D}/gh_push.py","w").write(gh)
print("setup OK total",total)
