#!/usr/bin/env python3
"""Setup Video 356 rotating-house-service. Harness2: A hook rumah berputar saat
kunci diputar (menang) B tukang kunci tersesat dulu (kalah) C bisnis dulu (kalah).
Compose A + twist atap menghadap pasar 5-8dtk + because pintu mengikuti kunci
<10dtk + bisnis Rotating House Service + eskalasi semua memutar bersamaan,
walikota menghadap sungai + twist kunci pertama memutar rumah pulang -> callback.
Di Actions: --words work/words.json menyuntik lip-sync Piper asli ke story.js."""
import json,os,re,sys
D=os.path.dirname(os.path.abspath(__file__))
LINES=[('hook', 'neighbor', 'Leo, your house just turned?!'), ('hook2', 'hero', 'Here, one key turn rotates houses!'), ('twist', 'neighbor', 'Wait, the roof faces market now?!'), ('because', 'hero', 'Because every front door follows its key.'), ('school', 'student', 'My schoolhouse turned toward sunrise today!'), ('market', 'seller', 'My bakery faces market square now!'), ('rally', 'boss', 'I turned town hall. River view!'), ('hats', 'hero', 'Bakers, dancers, grandmas turned houses before breakfast daily.'), ('market2', 'seller', 'But doors, roofs, gardens pointed everywhere!'), ('milo', 'hero', "I'm Leo, the most lost locksmith alive."), ('tiny', 'neighbor', 'Leo, you got lost going home.'), ('soup', 'neighbor', 'You carried keys, never found doors.'), ('library', 'neighbor', 'Never turn that giant brass key, Leo.'), ('library2', 'hero', 'No... I mean yes. Just once.'), ('office', 'boss', 'Leo, mayor wants sunny streets today.'), ('fired', 'hero', 'Wait. People would PAY for turning houses?'), ('broke', 'hero', "Welcome to Leo's Rotating House Service!"), ('idea', 'hero', 'Five coins. One turn. New view!'), ('clinic', 'hero', 'Ready? Key first, door second, house third.'), ('machine', 'hero', 'See? Your house faces sunrise now!'), ('patient', 'neighbor', 'My kitchen caught morning sunshine perfectly!'), ('result', 'neighbor', 'Best service ever! Breakfast feels golden!'), ('queue', 'hero', 'Soon whole town queued with keys.'), ('queue2', 'hero', 'Houses turned toward markets, gardens, sunshine daily.'), ('school2', 'student', 'Our schoolhouse turned toward playground swings!'), ('rich', 'hero', 'I got rich, still finding doors.'), ('rich2', 'boss', 'Leo, everyone turned at once!'), ('rich3', 'hero', 'Then streets spun houses across town.'), ('lonely', 'hero', 'Doors, roofs, chimneys pointed everywhere together.'), ('lonely2', 'neighbor', 'Leo, only YOU started this. Help!'), ('fine', 'hero', 'So I turned my very first key.'), ('wings', 'hero', 'My house slowly faced home again.'), ('fly', 'hero', 'Because some doors remember home themselves.'), ('laugh', 'neighbor', 'Leo! Your house found your street!'), ('callback', 'hero', 'Leo, your house just turned?!'), ('cta', 'hero', 'Subscribe, like, share, then turn kindly!')]
if "--words" in sys.argv:
    W=json.load(open(os.path.join(D,sys.argv[sys.argv.index("--words")+1])))
    words=[[w["who"],round(w["start"],3),round(w["end"],3)] for w in W]
    story=open(f"{D}/web/story.js").read()
    story=re.sub(r"export const WORDS = \[.*?\];","export const WORDS = "+json.dumps(words)+";",story,flags=re.S,count=1)
    open(f"{D}/web/story.js","w").write(story); print("WORDS asli",len(words))
else:
    print("setup356: file sudah ter-generate; pakai --words di Actions prep")
