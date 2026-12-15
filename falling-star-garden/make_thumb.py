from PIL import Image, ImageDraw, ImageFont
im=Image.open("thumb_base.jpg").convert("RGB").resize((1080,1920))
d=ImageDraw.Draw(im)
def font(s):
    try: return ImageFont.truetype("Anton.ttf",s)
    except: return ImageFont.load_default()
for txt,y,col,size in [("A STAR",70,"white",230),("FELL?!",310,"#ffd21f",250)]:
    f=font(size); w=d.textlength(txt,font=f); x=(1080-w)/2
    for dx,dy in [(-8,0),(8,0),(0,-8),(0,8),(-6,-6),(6,6),(-6,6),(6,-6)]:
        d.text((x+dx,y+dy),txt,font=f,fill="black")
    d.text((x,y),txt,font=f,fill=col)
# lingkaran kuning-hitam menyorot bintang (kanan atas tengah)
d.ellipse([620,620,1010,1010],outline="black",width=26)
d.ellipse([632,632,998,998],outline="#ffd21f",width=16)
im.save("video-355-falling-star-garden-thumbnail.jpg",quality=92)
print("thumbnail ok")
