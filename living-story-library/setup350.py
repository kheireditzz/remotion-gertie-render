#!/usr/bin/env python3
"""Setup Video 350 living-story-library dari baseline 346.
Harness2: A hook kesatria melangkah keluar buku raksasa (menang)
B Milo pendiam dulu (kalah) C bisnis dulu (kalah). Compose A + twist naga
5-8dtk + because halaman=pintu <10dtk + bisnis + eskalasi semua buku
terbuka + twist buku pertama menutup sendiri, kesatria tinggal jadi
pustakawan kedua -> callback. Tokoh generik, bukan karya berhak cipta."""
import json, re, statistics, os, sys
D = os.path.dirname(os.path.abspath(__file__)); SLUG = "living-story-library"
LINES = [
 ("hook","neighbor","Milo, that knight stepped out?!"),
 ("hook2","hero","Here, opening stories lets heroes out!"),
 ("twist","neighbor","Wait, the dragon followed him too?!"),
 ("because","hero","Because every open page becomes a doorway."),
 ("school","student","My astronaut floated above school today!"),
 ("market","seller","My pirate ship sailed through market!"),
 ("rally","boss","I opened history. Knights filled stadium!"),
 ("hats","hero","Bakers, dancers, grandmas opened stories before breakfast daily."),
 ("market2","seller","But dragons, pirates, astronauts filled streets!"),
 ("milo","hero","I'm Milo, the quietest librarian alive."),
 ("tiny","neighbor","Milo, you whispered even to bookmarks."),
 ("soup","neighbor","You shelved books softly every morning."),
 ("library","neighbor","Never open that giant storybook, Milo."),
 ("library2","hero","No... I mean yes. Just peek."),
 ("office","boss","Milo, mayor wants story night today."),
 ("fired","hero","Wait. People would PAY for living stories?"),
 ("broke","hero","Welcome to Milo's Living Story Library!"),
 ("idea","hero","Five coins. One book. Heroes included!"),
 ("clinic","hero","Ready? Cover first, pages second, heroes third."),
 ("machine","hero","See? Your knight guards the street!"),
 ("patient","neighbor","My dragon toasted marshmallows for everyone!"),
 ("result","neighbor","Best library ever! Stories walk beside us!"),
 ("queue","hero","Soon whole town queued with storybooks."),
 ("queue2","hero","Dragons circled roofs. Pirates sailed fountains daily."),
 ("school2","student","Our astronaut planted flags on rooftops!"),
 ("rich","hero","I got rich, still whispering everywhere."),
 ("rich2","boss","Milo, every book opened at once!"),
 ("rich3","hero","Then heroes played scenes across town."),
 ("lonely","hero","Knights, dragons, pirates, astronauts everywhere together."),
 ("lonely2","neighbor","Milo, only YOU started this. Help!"),
 ("fine","hero","So I opened my very first book."),
 ("wings","hero","It closed gently, all by itself."),
 ("fly","hero","Because some heroes choose home themselves."),
 ("laugh","neighbor","Milo! He stayed as second librarian!"),
 ("callback","hero","Milo, that knight stepped out?!"),
 ("cta","hero","Subscribe, like, share, then read kindly!"),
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
story=story.replace("hatCol: '#2e9a5c', outfit: 'vest', top: '#3a6ea8'","hatCol: '#7a2e8e', outfit: 'vest', top: '#6b4630'")
story=story.replace("hatCol: '#e0a81c', outfit: 'hoodie', top: '#7a4e28'","hatCol: '#c9d1da', outfit: 'hoodie', top: '#b8282b'")
assert "'#7a2e8e', outfit: 'vest'" in story
story=re.sub(r"const HELD = \{[^}]*\};",
 "const HELD = { rich3: ['money','doc','R','holdUp'], school: ['homework','student','R','holdUp'], market: ['book','seller','R','holdUp'], clinic: ['book','doc','R','holdUp'], machine: ['book','doc','R','point'], queue2: ['book','doc','R','holdUp'], callback: ['book','doc','R','point'], cta: ['book','doc','R','holdUp'] };",story)
assert "'book','doc'" in story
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
story=re.sub(r"export const WORDS = \[.*?\];","export const WORDS = "+json.dumps(words)+";",story,flags=re.S,count=1)
open(f"{D}/web/story.js","w").write(story); print("TOTAL frames",TOTAL)
main=open(f"{D}/web/main.js").read()
repl=[("shop(1.6, 'INSTANT GARDEN'","shop(1.6, 'STORY LIBRARY'"),
 ("['ONE DROP', 'ONE YEAR!']","['OPEN BOOK', 'HEROES OUT!']"),
 ("['SEED TO TREE', 'IN 10 SECONDS!']","['BOOKS COME', 'ALIVE HERE!']"),
 ("stall(-0.6, -2.6, '#c0453e', 'INSTANT APPLES')","stall(-0.6, -2.6, '#c0453e', 'STORY BOOKS')"),
 ("stall(4.6, -3.2, '#e0a81c', 'WATER FIRST')","stall(4.6, -3.2, '#e0a81c', 'READ FIRST')"),
 ("['GARDENS GROW!']","['STORIES LIVE!']"),
 ("['FELIX CO.', 'GROWS DAILY!']","['MILO CO.', 'READS DAILY!']"),
 ("['INSTANT GARDEN']","['LIVING STORY LIBRARY']"),
 ("['GARDEN', 'TICKETS']","['STORY', 'TICKETS']"),
 ("['5 COINS', 'PER YEAR!']","['5 COINS', 'PER HERO!']"),
 ("['INSTANT TREE']","['LIVING BOOK']"),
 ("['1 DROP = 1 YEAR', '100%']","['1 PAGE = 1 DOOR', '100%']"),
 ("['FELIX', 'TREEHOUSE']","['MILO', 'LIBRARY']"),
 ("paperProp(['SEEDS!', '1 YEAR']","paperProp(['STORY!', 'HEROES']")]
for a,b in repl:
    assert a in main or b in main, a; main=main.replace(a,b)
if True:
    start=main.index("    // ---------- LIVING STORY LIBRARY") if "LIVING STORY LIBRARY" in main else main.index("    // ---------- INSTANT GARDEN"); end=main.index("// ---------- benda di tangan")
    scene=open(f"{D}/library_scene.js").read(); main=main[:start]+scene+"\n"+main[end:]
    main=main.replace("  can: () => wateringCanProp(0.62), trowel: () => trowelProp(0.9),",
     "  book: () => closedBookProp(0.85, '#7a2e8e'),")
    assert "book: () => closedBookProp" in main
    assert "gardenScene" not in main and "INSTANT GARDEN" not in main and "FELIX" not in main
open(f"{D}/web/main.js","w").write(main)
audio=open(f"{D}/audio.py").read()
audio=re.sub(r"DUR = [\d.]+",f"DUR = {total}",audio)
audio=audio.replace("Audio Video 346 instant-garden","Audio Video 350 living-story-library")
cues=[]
for i,(sid,who,tx,a,b) in enumerate(slots):
    cues.append(f"    (pop(),{a+0.05:.2f},0.95)," if i==0 else f"    (whoosh(),{a+0.02:.2f},0.5),")
    cues.append(f"    (pageflip(),{a+0.45:.2f},0.55),")
    cues.append(f"    (squeak(),{a+1.05:.2f},0.28),")
    cues.append(f"    (tinkle(),{a+2.05:.2f},0.45),")
    if sid in ("rich2","rich3","lonely"): cues.append(f"    (cheer(),{a+1.55:.2f},0.40),")
    if sid in ("fly","laugh","callback"): cues.append(f"    (ding(1760),{a+1.55:.2f},0.4),")
    if any(k in tx for k in ["PAY","book","Book","story","Story","heroes","Heroes"]): cues.append(f"    (pop(),{a+0.45:.2f},0.45),")
audio=re.sub(r"CUES = \[.*?\]\s*\n","CUES = [\n"+"\n".join(cues)+"\n]\n",audio,flags=re.S)
open(f"{D}/audio.py","w").write(audio); print("SFX cues",len(cues))
for src,dst in [("../../video-346-instant-garden/build/instant-garden.yml",f"{SLUG}.yml"),
                ("../../video-346-instant-garden/build/instant-garden-probe.yml",f"{SLUG}-probe.yml")]:
    if not os.path.exists(os.path.join(D,src)): continue
    y=open(os.path.join(D,src)).read().replace("instant-garden",SLUG)
    y=re.sub(r"TOTAL: \d+",f"TOTAL: {TOTAL}",y); y=re.sub(r"PER: \d+","PER: 185",y)
    nch=(TOTAL+184)//185; y=re.sub(r"NCHUNK: \d+",f"NCHUNK: {nch}",y)
    y=re.sub(r"chunk: \[[^\]]+\]","chunk: ["+", ".join(str(i) for i in range(nch))+"]",y)
    open(f"{D}/{dst}","w").write(y); print(dst,"chunks",nch)
mids=",".join(str(int((a+b)/2*30)) for *_,a,b in slots)
trans=",".join(str(int(a*30)+8) for *_,a,b in slots[1:8])
p=open(f"{D}/{SLUG}-probe.yml").read() if os.path.exists(f"{D}/{SLUG}-probe.yml") else 'node render.mjs stills "0"'
p=re.sub(r'node render\.mjs stills "[^"]+"',f'node render.mjs stills "0,{mids},{trans}"',p)
open(f"{D}/{SLUG}-probe.yml","w").write(p) if os.path.exists(f"{D}/{SLUG}-probe.yml") else None
th=open(f"{D}/make_thumbnail.py").read() if os.path.exists(f"{D}/make_thumbnail.py") else 'text_line("BOOKS COME", 215 text_line("ALIVE?!", 455'
th=th.replace('text_line("SEED TO TREE", 215','text_line("BOOKS COME", 215')
th=th.replace('text_line("IN 10 SECONDS?!", 455','text_line("ALIVE?!", 455')
assert "ALIVE?!" in th
if os.path.exists(f"{D}/make_thumbnail.py"): open(f"{D}/make_thumbnail.py","w").write(th)
gh=open(f"{D}/gh_push.py").read() if os.path.exists(f"{D}/gh_push.py") else "".replace("instant-garden",SLUG).replace("Video 346","Video 350")
open(f"{D}/gh_push.py","w").write(gh) if gh else None
print("setup OK total",total)
