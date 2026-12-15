from PIL import Image
import glob,statistics
files=sorted(glob.glob('stills/*.jpg')); print(files)
lumas=[]
for fn in files:
    im=Image.open(fn).convert('L').resize((54,96)); px=list(im.getdata()); l=sum(px)/len(px); lumas.append(l); print(fn,round(l,1))
print('luma median',round(statistics.median(lumas),1),'min',round(min(lumas),1),'max',round(max(lumas),1))
ims=[Image.open(f).resize((270,480)) for f in files]
sheet=Image.new('RGB',(270*5,480*5),'white')
for i,im in enumerate(ims): sheet.paste(im,((i%5)*270,(i//5)*480))
sheet.save('probe_sheet.jpg',quality=88)
