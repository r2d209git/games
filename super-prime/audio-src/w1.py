from fin import *;import fin;from g import *
from pick import cutx,segs,env
import soundfile as sf
from multiprocessing import Pool
def rb(x,r):
    p=subprocess.run(['ffmpeg','-loglevel','error','-f','f32le','-ar','44100','-ac','1','-i','-','-af',f'rubberband=tempo={r}:transients=crisp:formant=preserved','-f','f32le','-'],input=x.astype('<f4').tobytes(),stdout=subprocess.PIPE,check=True).stdout
    return np.frombuffer(p,'<f4').astype(np.float64)
def hero2(x):
    x=bw(x,90,'high');x=x+.35*bw(x,2800,'high');x=x/np.abs(x).max();y=np.pad(st(dist(x,1.2)),((0,0),(0,int(.18*SR))));return rev(y,ROOM,.05)
def job(a):
    s,i,x=a;out=[]
    for r in(1,1.12,1.25):
        z=rb(x,r) if r>1 else x
        for fxn,f in(('원래',lambda q:hero(q,'shout')),('담백',hero2)):
            y=lev(f(z),-10);h=[hear(np.pad(y.mean(0),(p,0))) for p in(0,700,1900)];v=np.mean([sim('부서져라',q) for q in h]);m=meas(z,syl=4);out.append((s,i,r,fxn,round(float(v),2),h[0],m['말길이'],m['음높이'],m['최고음'],m['밝기dB'],y))
    return out
if __name__=='__main__':
    import glob
    J=[]
    for s in 'cba':
        for p in glob.glob(f'raw/h{s}_wave1-*.wav'):
            x,_=sf.read(p);sg=segs(x)
            for q in sg[-2:]:
                y=cutx(x,q[0],sg[-1][1])
                if .25*SR<len(y)<.85*SR and sim('부서져라',hear(y))>=.99:J.append((s,p.split('-')[-1],y));break
    print(len(J))
    with Pool(4) as P:O=[o for l in P.map(job,J,chunksize=1) for o in l]
    pickle.dump(O,open('w1.pkl','wb'))
    for s in'cba':
        L=[o for o in O if o[0]==s and o[4]>=.95];L.sort(key=lambda o:-(.13*min(o[9],1)-3*max(0,o[6]-.40)-1.5*abs(np.log(o[7]/np.clip(o[7],180,260)))+.05*o[8]/50))
        for o in L[:6]:print(*[float(v) if isinstance(v,np.floating) else v for v in o[:10]])
