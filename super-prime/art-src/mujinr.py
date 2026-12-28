# 무진은 방패에 글자가 있어서, 오른쪽을 볼 때 글자가 뒤집히지 않게 따로 만들어요. 방패 안쪽만 방패의 긴 축으로 다시 뒤집어요
import json,numpy as np
from PIL import Image
from scipy import ndimage as ni
O='/root/tac/img/';p='/root/tac/meta.js';s=open(p).read();a=s.index('{');b=s.index(';\nif');M=json.loads(s[a:b]);m=M['mujin'];S=Image.open(O+'mujin.webp').convert('RGBA');T=Image.new('RGBA',S.size);w,h=m['w'],m['h']
for i in range(16):
    x,y=i%5*w,i//5*h;f=np.asarray(S.crop((x,y,x+w,y+h))).astype(float)[:,::-1].copy();r,g,bl,al=[f[...,k] for k in range(4)]
    red=(al>120)&(r>135)&(r>g*2.0)&(r>bl*1.9);red=ni.binary_opening(red,iterations=1);L,n=ni.label(ni.binary_dilation(red,iterations=6));sz=ni.sum(red,L,range(1,n+1));red&=L==1+int(np.argmax(sz));ys,xs=np.nonzero(red);P=np.stack([xs,ys],1).astype(float)
    from scipy.spatial import ConvexHull
    H=P[ConvexHull(P).vertices]
    # 볼록 껍질 다각형에 타원 맞추기
    im=Image.new('L',(w,h));from PIL import ImageDraw;ImageDraw.Draw(im).polygon([tuple(q) for q in H],fill=1);yy,xx=np.nonzero(np.asarray(im));c=np.array([xx.mean(),yy.mean()]);C=np.cov(np.stack([xx,yy]));ev,V=np.linalg.eigh(C);ax=V[:,1];mn,mj=2*np.sqrt(ev)
    gy,gx=np.mgrid[0:h,0:w].astype(float);d=np.stack([gx-c[0],gy-c[1]],-1);u=d@ax;v=d@V[:,0];e=np.sqrt((u/mj)**2+(v/mn)**2)
    q=c+u[...,None]*ax-v[...,None]*V[:,0];R=np.stack([ni.map_coordinates(f[...,k],[q[...,1],q[...,0]],order=1,mode='nearest') for k in range(4)],-1);k=np.clip((1.0-e)/.05,0,1)[...,None];out=f*(1-k)+R*k
    T.paste(Image.fromarray(np.clip(out,0,255).astype('uint8')),(x,y))
    if i in(0,12,13,15):print(i,c.round(),mn.round(),mj.round(),ax.round(2))
T.save(O+'mujinR.webp',quality=87,method=6);M['mujinR']=dict(m,ax=round(w-m['ax'],1));open(p,'w').write(s[:a]+json.dumps(M,ensure_ascii=False)+s[b:])
Z=Image.new('RGB',(w*4,h),(40,52,60));[Z.paste(T.crop((i%5*w,i//5*h,i%5*w+w,i//5*h+h)),(j*w,0),T.crop((i%5*w,i//5*h,i%5*w+w,i//5*h+h))) for j,i in enumerate((0,12,13,15))];Z.save('/root/g/z.png')
