from fin import *;from g import *;from pick import segs,env
from w1 import rb
import soundfile as sf
from multiprocessing import Pool
IDE={'a':(230,350),'b':(170,290),'c':(170,280)}
def alen(y,db=-35):
    m=np.abs(y);n=int(.004*SR);e=np.array([m[i:i+n].max() for i in range(0,len(m)-n,n)]);on=np.nonzero(e>e.max()*10**(db/20))[0];return on[0]*.004,(on[-1]-on[0]+1)*.004
def dry(x,emo):
    x=bw(x,95,'high');x=comp(x,.55 if emo!='relief' else .3);x=x+.4*bw(x,2800,'high');x=x/np.abs(x).max();y=dist(x,1.5 if emo!='relief' else 1.1)
    th=.05*np.abs(y).max();on=np.nonzero(np.abs(y)>th)[0][0];y=y[max(0,on-int(.004*SR)):];n=int(.003*SR);y[:n]*=np.linspace(0,1,n);return y
def tail(y,cut):
    e=env(y);pk=np.nonzero(e>.35*e.max())[0][-1];b=min(len(y),int((pk+1)*441+.03*SR));b=max(int(.1*SR),b-int(cut*SR));y=y[:b].copy();n=int(.028*SR);y[-n:]*=np.linspace(1,0,n)**1.5;return y
import plan_v2
def OLD(k,cap): # 앞서 녹음해 둔 같은 대사
    v=plan_v2.HERO.get(k[3:]);return glob.glob(f'raw/{k}-*.wav') if v and ko(v[0])==ko(cap) else []
def one(k):
    s,kk=k[1],k[3:];cap,_,_,emo,dur=HERO[kk];C=[];syl=len(ko(cap))
    for p in glob.glob(f'raw3/{k}-*.wav')+OLD(k,cap):
        x,_=sf.read(p);sg=segs(x,.07,3)
        for i in range(len(sg)-1,-1,-1):
            a=max(0,int(sg[i][0]*441-.01*SR));y=x[a:min(len(x),int(sg[-1][1]*441+.05*SR))]
            if len(y)<.12*SR:continue
            if len(y)>1.2*SR:break
            if sim(cap,hear(y))>=.99:C.append((p,y));break
    out=[]
    for p,x in C:
        try:m=meas(x,syl=syl)
        except Exception:continue
        f=m['음높이'] or 60;q=.12*min(m['밝기dB'],1)+.04*min(m['음폭'],14)-2*abs(np.log(f/np.clip(f,*IDE[s]))) if emo!='relief' else 0
        L0=alen(x)[1]
        for r in sorted({1,1.15,1.3,1.45,1.6}|{round(min(1.7,max(1,L0/dur)),2)}):
            z=rb(x,r) if r>1 else x;d=dry(z,emo)
            for c in(0,.04,.08):
                y=tail(d,c);L=alen(y)[1]
                if L>dur*1.45 or L<.6*dur:continue
                out.append((q-7*max(0,np.log(L/dur))-.8*np.log(r),L,r,c,p,y,m))
    out.sort(key=lambda o:-o[0]);n=0;best=[]
    for o in out[:70]:
        v=np.mean([sim(cap,hear(np.pad(o[5],(p,1500)))) for p in(0,900,2100)]);best.append((o[0]+4*v,v)+o[1:])
        if v>=.99:n+=1
        if n>=3:break
    best.sort(key=lambda o:-o[0]);return k,cap,len(C),best[:4]
if __name__=='__main__':
    ks=[f'h{s}_{k}' for s in'a' for k in HERO];ks=[k for k in ks if re.search(sys.argv[1] if len(sys.argv)>1 else '.',k)];R={}
    if os.path.exists('sel3.pkl'):R=pickle.load(open('sel3.pkl','rb'))
    with Pool(4) as P:
        for k,cap,n,b in P.imap(one,ks,chunksize=1):
            if b:R[k]=(cap,b);o=b[0];print(k,cap,f'후보{n} 또렷{o[1]:.2f} 길이{o[2]:.2f} 빨리{o[3]} 음{o[7]["음높이"]:.0f}/{o[7]["최고음"]:.0f} 밝기{o[7]["밝기dB"]:.0f}',flush=True)
            else:print(k,cap,'없음',n,flush=True)
    pickle.dump(R,open('sel3.pkl','wb'))
