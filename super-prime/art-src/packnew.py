# 새 동료(무진, 연우)와 새 마을 사람(미숙, 강토, 봉)을 게임용으로 묶어요. 그림이 바뀌면 다시 돌리면 돼요
import json,numpy as np
from PIL import Image
C='/mnt/project-files/characters/';O='/root/tac/img/';p='/root/tac/meta.js';s=open(p).read();a=s.index('{');b=s.index(';\nif');M=json.loads(s[a:b]);PPM=405.1569
K=M['maru']['ppm']/PPM
def save(im,n,q=87):im.save(O+n+'.webp',quality=q,method=6)
for n in('mujin','yeonu'):
    g=f'{C}{n}/game-final/';J=json.load(open(g+n+'_anim.json'));W,H,A=J['frameWidth'],J['frameHeight'],J['anchor'];S={c:Image.open(g+f'{n}_{c}.png').convert('RGBA') for c in('idle','attack','hit')}
    f=lambda c,i:S[c].crop((i%6*W,i//6*H,i%6*W+W,i//6*H+H))
    F=[f('idle',i) for i in range(0,24,2)]+[f('attack',i) for i in(2,4,6)]+[f('hit',4)]
    al=np.max([np.asarray(x.getchannel('A')) for x in F],0);ys,xs=np.nonzero(al>10);bb=(max(0,xs.min()-2),max(0,ys.min()-2),min(W,xs.max()+3),min(H,ys.max()+3));w,h=round((bb[2]-bb[0])*K),round((bb[3]-bb[1])*K);T=Image.new('RGBA',(w*5,h*4))
    for i,x in enumerate(F):T.paste(x.crop(bb).resize((w,h),Image.LANCZOS),(i%5*w,i//5*h))
    save(T,n);M[n]={'w':w,'h':h,'cols':5,'ax':float(round((A[0]-bb[0])*K,1)),'ay':float(round((A[1]-bb[1])*K,1)),'ppm':M['maru']['ppm'],'idle':12};print(n,M[n])
    for q in('idle','ready','hurt'):
        im=Image.open(g+f'poses/{n}_pose_{q}.png').convert('RGBA');im=im.crop(im.getbbox());k={'mujin':1.02,'yeonu':1.}[n];px=round(im.height*k);z=min(1,700/im.height,900/im.width);im=im.resize((round(im.width*z),round(im.height*z)),Image.LANCZOS);save(im,f'd_{n}_{q}',88);M[f'd_{n}_{q}']={'w':im.width,'h':im.height,'px':px};print(q,im.size,px)
    save(Image.open(g+n+'_portrait.png').convert('RGBA').resize((128,128),Image.LANCZOS),'f_'+n,88)
J=json.load(open(C+'town/town_npcs.json'))
for f,n in(('misuk','misuk'),('gangto','gangto'),('bong','bong')):
    g=J[f]['game'];im=Image.open(C+'town/'+g['file']).convert('RGBA');k=.42;w,h=round(im.width*k),round(im.height*k);save(im.resize((w,h),Image.LANCZOS),'n_'+n,88);M['n_'+n]={'w':w,'h':h,'cols':1,'ax':round(g['anchor'][0]*k,1),'ay':round(g['anchor'][1]*k,1),'ppm':round(PPM*k,1)}
    z=700/735;d=im.resize((round(im.width*z),round(im.height*z)),Image.LANCZOS);save(d,f'd_{n}_idle',88);M[f'd_{n}_idle']={'w':d.width,'h':d.height,'px':im.height};save(Image.open(f'{C}town/portraits/{f}_portrait_256.png').convert('RGBA').resize((128,128),Image.LANCZOS),'f_'+n,88)
open(p,'w').write(s[:a]+json.dumps(M,ensure_ascii=False)+s[b:])
