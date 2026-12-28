from g import *;from plan import *;from meas import meas;import soundfile as sf
from multiprocessing import Pool
IDE={'a':(200,320),'b':(170,280),'c':(150,250)}
def env(x):
    n=441;return np.array([np.sqrt((x[i:i+n]**2).mean()) for i in range(0,len(x)-n,n)])
def segs(x,th=.07,gap=4):
    e=env(x);m=e>th*e.max();r=[];i=0
    while i<len(m):
        if m[i]:
            j=i
            while j<len(m) and (m[j] or m[j:j+gap].any()):j+=1
            r.append((i,j));i=j
        i+=1
    return r
def cutx(x,a,b,pre=.012,post=.06):
    a=max(0,int(a*441-pre*SR));b=min(len(x),int(b*441+post*SR));y=x[a:b].copy();n=int(.006*SR);y[:n]*=np.linspace(0,1,n);n=int(.03*SR);y[-n:]*=np.linspace(1,0,n);return y
def vfrac(y):
    import pyworld as pw;f,t=pw.harvest(y,SR,f0_floor=70,f0_ceil=700,frame_period=10.);e=env(y);n=min(len(e),len(f));a=e[:n]>.15*e.max();return float((f[:n][a]>0).mean()) if a.any() else 0
def one(k):
    if k in OTHER:cap,tx,cut,emo,dur,_=OTHER[k];ide=None
    else:
        s,kk=k[1],k[3:];cap,tx,cut,emo,dur=HERO[kk];ide=IDE[s]
    out=[]
    for p in glob.glob(f'raw/{k}-*.wav'):
        x,_=sf.read(p);sg=segs(x)
        if not sg:continue
        c=[]
        if cut==2:
            a,b=max(sg,key=lambda q:(env(x)[q[0]:q[1]]**2).sum());c=[(1.,cutx(x,a,b),'')]
        elif cut==1:
            for i in range(len(sg)):
                y=cutx(x,sg[i][0],sg[-1][1])
                if len(y)<.18*SR:continue
                h=hear(y);c.append((sim(cap,h),y,h))
        else:
            y=cutx(x,sg[0][0],sg[-1][1]);h=hear(y);c=[(sim(cap,h),y,h)]
        if not c:continue
        r,y,h=max(c,key=lambda q:q[0])
        try:m=meas(y,syl=max(1,len(ko(cap))))
        except Exception:continue
        d=float(m['말길이']);f=m['음높이'];br=min(m['밝기dB'],1)-1.5*max(0,m['밝기dB']-3);vf=vfrac(y);sc=4*r-2.6*abs(np.log(max(d,.05)/dur))-6*max(0,.6-vf)
        if emo in('shout','sharp','grunt','bright','pain','resolve','warn'):sc+=.13*br
        elif emo in('strain',):sc+=.08*br
        sc+=.05*min(m['음폭'],14)
        if ide and f and emo not in('strain','relief'):sc-=2.2*abs(np.log(f/np.clip(f,*ide)))
        if emo=='relief':sc-=.05*max(0,m['밝기dB']+6)
        out.append((sc,r,p,h,{a:float(b) if b is not None else 0 for a,b in m.items()},y))
    out.sort(key=lambda q:-q[0]);return k,cap,out[:4]
if __name__=='__main__':
    ks=[f'h{s}_{k}' for s in SID for k in HERO]+list(OTHER)
    if len(sys.argv)>1:ks=[k for k in ks if re.search(sys.argv[1],k)]
    os.makedirs('sel',exist_ok=True)
    with Pool(4) as P:
        R=P.map(one,ks,chunksize=1)
    pickle.dump(R,open('sel.pkl','wb'))
    for k,cap,o in R:
        if not o:print(k,'없음');continue
        q=o[0];m=q[4];print(k,cap,f'점수{q[0]:.1f} 일치{q[1]:.2f} 들림:{q[3]} 길이{m["말길이"]} 음{m["음높이"]:.0f}/{m["최고음"]:.0f} 폭{m["음폭"]} 밝기{m["밝기dB"]}')
        sf.write(f'sel/{k}.wav',q[5].astype(np.float32),SR,subtype='FLOAT')
