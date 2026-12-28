# 새 판 둘의 배경, 소품, 새 적 둘을 묶어요
import sys,json,math,subprocess;sys.path.insert(0,'.')
from view import load
from PIL import Image
O='/root/tac/img/';M=json.loads(subprocess.check_output(['node','-e',"console.log(JSON.stringify(require('/root/tac/meta.js')))"]))
def meta(t):
    a=open(t).read().split();return float(a[3]),float(a[5])
def bbx(im,v=6):return im.getchannel('A').point(lambda x:255 if x>v else 0).getbbox()
for i,n in((5,'field4'),(6,'field5')):
    im=load(f'I{i}.raw');ox,oy=meta(f'I{i}.txt');bb=bbx(im);im=im.crop(bb);M[n]={'w':im.width,'h':im.height,'ox':round(ox-bb[0],1),'oy':round(oy-bb[1],1),'hw':88};im.save(O+n+'.webp',quality=84,method=6)
for i,n in((24,'shelf'),(25,'power')):
    im=load(f'P{i}.raw');ox,oy=meta(f'P{i}.txt');bb=bbx(im,8);im=im.crop(bb);M['p_'+n]={'w':im.width,'h':im.height,'ox':round(ox-bb[0],1),'oy':round(oy-bb[1],1),'hw':80};im.save(O+'p_'+n+'.webp',quality=86,method=6)
for k,n,W,H,cx,cy in((10,'blind',600,420,-.02,.62),(11,'chainer',900,560,-.42,.92)):
    rs=.8;W,H,ppm=round(W*rs),round(H*rs),260*rs;fr=[load(f'fr/{k}-i{i}.raw') for i in range(8)]+[load(f'fr/{k}-a{i}.raw') for i in range(5)];b=[bbx(f,8) for f in fr];bb=(max(0,min(x[0] for x in b)-2),max(0,min(x[1] for x in b)-2),min(W,max(x[2] for x in b)+2),min(H,max(x[3] for x in b)+2));w,h=bb[2]-bb[0],bb[3]-bb[1];p=2;S=Image.new('RGBA',(5*(w+p),3*(h+p)))
    for i,f in enumerate(fr):S.paste(f.crop(bb),((i%5)*(w+p),(i//5)*(h+p)))
    S.save(O+'mob_'+n+'.webp',quality=72,alpha_quality=57,method=6);M['mob_'+n]=dict(w=w+p,h=h+p,cols=5,ax=round(W/2-cx*ppm-bb[0],1),ay=round(H/2+cy*math.cos(.10)*ppm-bb[1],1),ppm=round(ppm,2));print(n,M['mob_'+n])
open('/root/tac/meta.js','w').write('/* 그림 묶음의 칸 크기와 기준점. packtac.py가 만들어요 */\nconst META = '+json.dumps(M,ensure_ascii=False)+';\nif (typeof module !== "undefined" && module.exports) module.exports = META;\n')
