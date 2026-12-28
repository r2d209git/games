import sys,json,re,glob;sys.path.insert(0,'.')
from view import load
from PIL import Image
import numpy as np
O='/root/tac/img/';M={}
def meta(t):
    a=open(t).read().split();return float(a[3]),float(a[5])
def save(im,n,q):im.save(O+n+'.webp',quality=q,method=6)
for i,n in((1,'field1'),(2,'field2'),(3,'field3'),(4,'town')):
    im=load(f'I{i}.raw');ox,oy=meta(f'I{i}.txt');bb=im.getchannel('A').point(lambda v:255 if v>6 else 0).getbbox();im=im.crop(bb)
    M[n]={'w':im.width,'h':im.height,'ox':round(ox-bb[0],1),'oy':round(oy-bb[1],1),'hw':88};save(im,n,84)
for i,n in((10,'pillar'),(11,'crates'),(12,'crystal'),(13,'bench'),(14,'barricade'),(15,'egg'),(16,'lantern'),(17,'gate'),(18,'cocoon')):
    im=load(f'P{i}.raw');ox,oy=meta(f'P{i}.txt');bb=im.getchannel('A').point(lambda v:255 if v>8 else 0).getbbox();im=im.crop(bb)
    M['p_'+n]={'w':im.width,'h':im.height,'ox':round(ox-bb[0],1),'oy':round(oy-bb[1],1),'hw':80};save(im,'p_'+n,86)
C='/mnt/project-files/characters/'
def sheet(name,frames,A,k,ppm0,cols=5,q=86):
    a=np.max([np.asarray(f.getchannel('A')) for f in frames],0);ys,xs=np.nonzero(a>10);bb=(max(0,xs.min()-2),max(0,ys.min()-2),min(a.shape[1],xs.max()+3),min(a.shape[0],ys.max()+3))
    w,h=round((bb[2]-bb[0])*k),round((bb[3]-bb[1])*k);S=Image.new('RGBA',(w*cols,h*-(-len(frames)//cols)))
    for i,f in enumerate(frames):S.paste(f.crop(bb).resize((w,h),Image.LANCZOS),((i%cols)*w,i//cols*h))
    save(S,name,q);M[name]={'w':w,'h':h,'cols':cols,'ax':round((A[0]-bb[0])*k,1),'ay':round((A[1]-bb[1])*k,1),'ppm':round(ppm0*k,1)}
def fr(p,W,H,i,c=6):
    s=SH.setdefault(p,Image.open(p).convert('RGBA'));return s.crop((i%c*W,i//c*H,i%c*W+W,i//c*H+H))
SH={};g=C+'maru/game-final/maru_'
PP=json.load(open('/root/g/ppm.json')) if glob.glob('/root/g/ppm.json') else 0
hj=json.load(open(C+'hajin/game-final/hajin_anim.json'));print(hj.get('frameWidth'),hj.get('frameHeight'),hj.get('anchor'))
# 하진 원본 시트와 게임 시트의 배율로 1미터가 몇 픽셀인지 구해요
src=Image.open(C+'hajin/game-final/hajin_idle.png').convert('RGBA');W,H=hj['frameWidth'],hj['frameHeight'];a=np.asarray(src.crop((0,0,W,H)).getchannel('A'));ys=np.nonzero(a.max(1)>40)[0];hsrc=ys[-1]-ys[0]
gm=Image.open('/root/game/img/hero.webp').convert('RGBA').crop((0,0,304,552));ys=np.nonzero(np.asarray(gm.getchannel('A')).max(1)>40)[0];hg=ys[-1]-ys[0];ppm=292*hsrc/hg;print('ppm',ppm)
fs=[fr(g+'idle.png',773,693,i) for i in range(0,24,2)]+[fr(g+'attack.png',773,693,i) for i in(2,4,6)]+[fr(g+'hit.png',773,693,1)]
sheet('maru',fs,(503,687),292/ppm*.9,ppm);M['maru']['idle']=12
P=lambda c,p:Image.open(f'{C}{c}/game-final/poses/{c}_pose_{p}.png').convert('RGBA')
i=P('seoidam','idle');sheet('idam',[i],(i.width/2,i.height-4),.7,ppm,1)
for c,ps in(('hajin',('idle','anticipation','windup','smash')),('maru',('idle','ready','attack','hurt')),('seoidam',('idle','ready'))):
    for p in ps:
        im=P(c,p);im=im.crop(im.getbbox());print(c,p,im.size)
        if p in('smash','windup','attack'):continue
        z=700/ P(c,'idle').getbbox()[3] ;im=im.resize((round(im.width*z),round(im.height*z)),Image.LANCZOS);n={'seoidam':'idam'}.get(c,c);M[f'd_{n}_{p}']={'w':im.width,'h':im.height};save(im,f'd_{n}_{p}',88)
    pt=Image.open(f'{C}{c}/game-final/{c}_portrait.png').convert('RGBA').resize((128,128),Image.LANCZOS);save(pt,'f_'+{'seoidam':'idam'}.get(c,c),88)
import shutil,subprocess
for f in 'hero run mob_spider mob_wraith mob_brute mob_queen far near fg cut title'.split():shutil.copy(f'/root/game/img/{f}.webp',O)
old=json.loads(subprocess.check_output(['node','-e',"console.log(JSON.stringify(require('/root/game/meta.js')))"]))
for k in list(old):
    if k.startswith('mob_') and k[4:] not in('spider','wraith','brute','queen'):del old[k]
old['bg']=old['bg'][:1];old.update(M);open('/root/tac/meta.js','w').write('/* 그림 묶음의 칸 크기와 기준점. packtac.py가 만들어요 */\nconst META = '+json.dumps(old,ensure_ascii=False)+';\nif (typeof module !== "undefined" && module.exports) module.exports = META;\n')
S=Image.new('RGB',(1800,1240),(24,34,40))
for i,n in enumerate(('field1','field2','field3','town')):
    im=Image.open(O+n+'.webp').convert('RGBA');im.thumbnail((890,520));S.paste(im,(i%2*900,i//2*530),im)
x=0
for n in('pillar','crates','crystal','bench','barricade','egg','lantern','gate','cocoon'):
    im=Image.open(O+f'p_{n}.webp').convert('RGBA');im.thumbnail((190,180));S.paste(im,(x,1060),im);x+=195
S.save('/root/g/pk.jpg',quality=88)
