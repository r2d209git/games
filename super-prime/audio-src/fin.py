import sys,pickle,subprocess
sys.path.insert(0,'/root/vx');sys.path.insert(0,'/root/art')
import numpy as np
from lines import *   # fx, HALL, ROOM, save, trim
from plan import HERO,OTHER
from meas import meas
R={k:(cap,o) for k,cap,o in pickle.load(open('/root/vx/sel.pkl','rb'))}
def tempo(x,r):
    p=subprocess.run(['ffmpeg','-loglevel','error','-f','f32le','-ar','44100','-ac','1','-i','-','-af',f'atempo={r:.4f}','-f','f32le','-'],input=x.astype('<f4').tobytes(),stdout=subprocess.PIPE,check=True).stdout
    return np.frombuffer(p,'<f4').astype(np.float64)
def hero(x,emo):
    x=bw(x,90,'high');x=comp(x,.3);x=x+.35*bw(x,2800,'high');x=x/np.abs(x).max()
    hot=emo in('shout','sharp','grunt','pain','bright','resolve')
    y=np.pad(st(dist(x,1.7 if hot else 1.15)),((0,0),(0,int(.22*SR))));return rev(y,ROOM,.09 if hot else .06)
def lev(y,db): # 크게 들리는 구간의 크기를 맞춤
    m=y.mean(0);n=2205;e=np.array([np.sqrt((m[i:i+n]**2).mean()) for i in range(0,len(m)-n,n)]);y=y*(10**(db/20)/np.percentile(e,85));p=np.abs(y).max();return np.tanh(y/1.0)*.97 if p>.95 else y
if __name__=='__main__':
    from g import hear,sim
    only=sys.argv[1] if len(sys.argv)>1 else '.'
    import re
    ks=[k for k in R if re.search(only,k)]
    def job(k):
        cap,o=R[k];best=None
        for j,q in enumerate(o):
            x0=q[5]
            for mild in((0,1) if k[0]!='h' else (0,)):
              for rr in((1,0) if k[0]=='h' else (0,)):
                if k[0]=='h':
                    s_,kk=k[1],k[3:];_,_,_,emo,dur=HERO[kk];L=len(x0)/SR;dur*=.8 if emo in('shout','sharp') else 1;r=min(1.18,max(1,L/(dur*1.05+.07))) if rr else 1
                    if rr and r<=1.02:continue
                    x=tempo(x0,r) if r>1.02 else x0;y=lev(hero(x,emo),{'relief':-15,'strain':-13}.get(emo,-10.5));n=f'v{s_}_{kk}'
                else:
                    x=x0;f=fx(x,{'o':'obs','q':'queen','w':'warden'}[k[0]])
                    if mild:z=np.zeros_like(f);z[:,:len(x)]=x/np.abs(x).max()*np.abs(f).max();f=.5*f+.5*z
                    y=lev(f,-12);n='v_'+k
                h=hear(y.mean(0));v=(sim(cap,h) if cap else 1)*3-.35*j+(.35 if rr else 0)-.3*mild
                if best is None or v>best[0]:best=(v,n,x,y,h,j,rr,mild)
        v,n,x,y,h,j,rr,mild=best;save(n,y,80);m=meas(x,syl=max(1,len(cap)));return f"{n} {cap} {len(x)/SR:.2f}초 들림:{h} 음{m['음높이']}/{m['최고음']} 밝기{float(m['밝기dB'])} 후보{j} 빠르게{rr} 연하게{mild}"
    from multiprocessing import Pool
    globals()['job']=job
    with Pool(4) as P:
        for r in P.imap(job,ks,chunksize=2):print(r,flush=True)
