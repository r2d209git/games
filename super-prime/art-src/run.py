# 예비 자세 한 장을 몸통/허벅지/정강이로 나눠 달리기 8프레임을 만들어요 (새 그림 생성 없음)
import cv2,math,numpy as np
from PIL import Image,ImageDraw,ImageFilter
P=Image.open('/mnt/project-files/characters/hajin/game-final/poses/hajin_pose_anticipation.png').convert('RGBA')
PAD=160;CW,CH=367+2*PAD,669+2*PAD
base=Image.new('RGBA',(CW,CH));base.paste(P,(PAD,PAD))
def piece(poly,blur=.8):
    m=Image.new('L',(CW,CH),0);ImageDraw.Draw(m).polygon([(x+PAD,y+PAD) for x,y in poly],fill=255);m=m.filter(ImageFilter.GaussianBlur(blur))
    a=np.array(base).astype(np.float32);a[...,3]*=np.array(m)/255.;a[...,:3]*=a[...,3:]/255.;return a
hem=[(150,276),(168,283),(200,294),(212,300)]
torso=piece([(0,0),(367,0),(367,300),(290,306),(280,302),(275,318),(262,328),(246,346),(222,346),(206,334),(203,312),(212,300),(200,294),(168,283),(150,276),(120,298),(64,318),(48,378),(0,378)])
pelvis=piece([(158,278),(200,292),(285,290),(284,330),(270,350),(240,352),(205,346),(178,338),(162,318)],2.5)
thigh=piece([(150,292),(172,282),(208,292),(216,322),(209,347),(185,372),(153,402),(142,425),(130,446),(74,446),(78,404),(92,380),(110,345),(130,310)],1.0)
shin=piece([(66,398),(112,400),(138,424),(146,470),(154,560),(154,660),(36,660),(36,606),(84,566),(84,500),(66,468)])
# 허벅지 위쪽 끝을 둥글게
H=(188,318);K=(107,436);A0=math.degrees(math.atan2(H[0]-K[0],K[1]-H[1]))
def rot(img,piv,deg,to):
    M=cv2.getRotationMatrix2D((piv[0]+PAD,piv[1]+PAD),-deg,1);M[0,2]+=to[0]-piv[0];M[1,2]+=to[1]-piv[1]
    return cv2.warpAffine(img,M,(CW,CH),flags=cv2.INTER_CUBIC,borderValue=0)
def over(d,s):
    a=np.clip(s[...,3:]/255.,0,1);return s+d*(1-a)
L=math.hypot(H[0]-K[0],H[1]-K[1])
def leg(c,ph,hip,dark):
    th=16+40*math.cos(2*math.pi*ph);d=((ph-.70+.5)%1)-.5;fl=16+84*math.exp(-(d/.145)**2)+10*math.exp(-(((ph-.08+.5)%1-.5)/.08)**2)
    kn=(hip[0]-L*math.sin(math.radians(th)),hip[1]+L*math.cos(math.radians(th)));sh=th-fl+4
    t=rot(thigh,H,th-A0,hip);s=rot(shin,K,sh,kn)
    if dark!=1:
        for q in(t,s):q[...,:3]*=dark
    c=over(c,t);c=over(c,s)
    r=math.radians(sh);foot=max(kn[1]+x*math.sin(-r)*-1*0+ (y*math.cos(r)+x*math.sin(r)) for x,y in((-60,205),(38,198),(-20,207)))
    return c,foot
N=8;out=[]
def frame(i,n=N):
    ph=i/n;c=np.zeros((CH,CW,4),np.float32);lean=-11+2.5*math.cos(4*math.pi*ph)
    c,f1=leg(c,(ph+.5)%1,(222,320),.62);
    c2=np.zeros_like(c);c2,f2=leg(c2,ph,(196,320),1)
    c=over(c,rot(pelvis,(205,320),lean*.5,(208,318)));c=over(c,c2)
    c=over(c,rot(torso,(215,320),lean,(212,318)))
    air=10*max(0,math.sin(4*math.pi*(ph+.06)));dy=(669+PAD-4)-(max(f1,f2)+PAD)-air
    c=cv2.warpAffine(c,np.float32([[1,0,0],[0,1,dy]]),(CW,CH),flags=cv2.INTER_LINEAR)
    a=np.clip(c[...,3:],0,255);rgb=np.where(a>1,c[...,:3]*255/np.maximum(a,1),0);return Image.fromarray(np.dstack([np.clip(rgb,0,255),a]).astype(np.uint8))
if __name__=='__main__':
    fr=[frame(i) for i in range(N)]
    W=Image.new('RGBA',(CW*4,CH*2),(40,66,72,255))
    for i,f in enumerate(fr):W.alpha_composite(f,((i%4)*CW,(i//4)*CH))
    W.convert('RGB').resize((CW*2,CH)).save('/root/g/run.png')
