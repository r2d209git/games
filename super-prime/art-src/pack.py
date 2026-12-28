import json,math,os
from PIL import Image,ImageDraw,ImageFilter
from view import load
O='/root/game/img/';CH='/mnt/project-files/characters/hajin/';meta={}
def pack(name,frames,cols,scale,ppm,ax,ay,q):
    bb=None
    for f in frames:
        b=f.getchannel('A').point(lambda v:255 if v>8 else 0).getbbox();bb=b if bb is None else (min(bb[0],b[0]),min(bb[1],b[1]),max(bb[2],b[2]),max(bb[3],b[3]))
    bb=(max(0,bb[0]-2),max(0,bb[1]-2),bb[2]+2,bb[3]+2);w=round((bb[2]-bb[0])*scale);h=round((bb[3]-bb[1])*scale);rows=math.ceil(len(frames)/cols);p=2
    s=Image.new('RGBA',(cols*(w+p),rows*(h+p)))
    for i,f in enumerate(frames):s.paste(f.crop(bb).resize((w,h),Image.LANCZOS),((i%cols)*(w+p),(i//cols)*(h+p)))
    s.save(O+name+'.webp',quality=q,alpha_quality=q-15,method=6)
    meta[name]=dict(w=w+p,h=h+p,cols=cols,ax=round((ax-bb[0])*scale,1),ay=round((ay-bb[1])*scale,1),ppm=round(ppm*scale,2))
cfg=[('spider',440,340,.02,.55,260,1),('wraith',400,520,0,1.12,260,1),('brute',640,640,-.02,1.18,250,1),('eel',560,440,-.32,.72,260,.8),('diver',640,480,-.35,.78,260,.8),('nurse',480,480,-.15,.80,260,.8),('moth',480,440,.0,1.08,260,.8),('queen',800,760,-.02,1.10,270,1),('eelking',960,800,-.55,1.26,225,.8),('warden',860,900,-.25,1.46,270,.8)]
for k,(n,W,H,cx,cy,ppm,rs) in enumerate(cfg):
    if not os.path.exists(f'fr/{k}-a4.raw'): print('없음',n); continue
    W,H,ppm=round(W*rs),round(H*rs),ppm*rs
    fr=[load(f'fr/{k}-i{i}.raw') for i in range(8)]+[load(f'fr/{k}-a{i}.raw') for i in range(5)]
    boss=k>=7;pack('mob_'+n,fr,5,(.72 if boss else .80)/rs,ppm,W/2-cx*ppm,H/2+cy*math.cos(.10)*ppm,70 if boss else 72)
G=CH+'game-final/'
def cells(n,idx):
    im=Image.open(G+f'hajin_{n}.png').convert('RGBA');return [im.crop(((i%6)*526,(i//6)*774,(i%6)*526+526,(i//6)*774+774)) for i in idx]
fr=cells('idle',range(0,24,2))+cells('attack',[1,3,8])
pack('hero',fr,5,.72,730/1.80,300,768,86);meta['hero']['idle']=12
import run
pack('run',[run.frame(i) for i in range(8)],4,.72,730/1.80,212+run.PAD,run.PAD+665,84)
A=Image.open(CH+'2d-concepts/hajin_2d_A_webtoon.png').convert('RGB')
bg=A.getpixel((60,60));meta['cut']={'bg':'#%02x%02x%02x'%A.getpixel((330,60))}
c=A.crop((250,0,860,330));c.save(O+'cut.webp',quality=84,method=6)
A.crop((140,0,964,1250)).resize((725,1100),Image.LANCZOS).save(O+'title.webp',quality=82,method=6)
A.crop((380,30,600,250)).resize((156,156),Image.LANCZOS).save(O+'face.webp',quality=86,method=6)
for z,ff,nn in((1,'far.raw','near.raw'),(2,'f2.raw','g2.raw'),(3,'f3.raw','g3.raw')):
    if z>1 and not os.path.exists('fr/DONE3'): print('배경 없음',z); continue
    f=load(ff).convert('RGB');n=load(nn);f=f.resize((round(f.width*.86),round(f.height*.86)),Image.LANCZOS)
    f.save(O+('far.webp' if z==1 else f'far{z}.webp'),quality=78,method=6);n.save(O+('near.webp' if z==1 else f'near{z}.webp'),quality=80,alpha_quality=80,method=6)
near=dict(m=10,y0=-1.32,y1=4.45)
meta['bg']=[dict(far=dict(m=18,kx=k,y0=y,y1=4.45),near=near) for k,y in((.66,.12),(.66,.12),(.74,.10))]
meta['reach']=dict(spider=dict(r=1.75),brute=dict(r=2.0),eel=dict(r=2.0),diver=dict(r=2.3),nurse=dict(r=2.0),queen=dict(r=2.6),eelking=dict(r=2.8),warden=dict(r=2.7))
# 앞쪽 흐린 실루엣
W,H=1100,460;S=Image.new('RGBA',(W,H),(4,8,10,0));d=ImageDraw.Draw(S);k=(4,8,10,255)
for a,b,s in((78,600,70),(78,900,120),(600,1100,60)):
    P=[(a+(b-a)*t/40,-6+s*4*(t/40)*(1-t/40)) for t in range(41)];d.line(P,fill=k,width=7)
d.polygon([(640,H),(690,H-24),(760,H-16),(830,H-34),(900,H-10),(960,H)],fill=k);d.line((745,H-14,782,H-74),fill=k,width=7);d.line((760,H-14,742,H-58),fill=k,width=6)
S=S.filter(ImageFilter.GaussianBlur(5));S.putalpha(S.getchannel('A').point(lambda v:int(v*.93)));S.save(O+'fg.webp',quality=60,method=6)
open('/root/game/meta.js','w').write('/* 그림 묶음의 칸 크기와 기준점. pack.py가 만들어요. */\nconst META = '+json.dumps(meta,indent=1)+';\nif (typeof module !== "undefined" && module.exports) module.exports = META;\n')
print(meta);os.system('ls -la '+O)
