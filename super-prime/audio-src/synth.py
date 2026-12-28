import numpy as np,numba as nb,wave,subprocess
from scipy.signal import butter,sosfilt,fftconvolve,sosfiltfilt
SR=44100
rng=np.random.default_rng(7)
def T(n):return np.arange(n)/SR
def hz(m):return 440*2**((np.asarray(m,float)-69)/12)
@nb.njit(cache=True)
def _saw(f,ph,n):
    o=np.empty(n,np.float32);p=ph
    for i in range(n):
        dt=f[i]/44100.;p+=dt
        if p>=1:p-=1
        v=2*p-1
        if p<dt:t=p/dt;v-=t+t-t*t-1
        elif p>1-dt:t=(p-1)/dt;v-=t*t+t+t+1
        o[i]=v
    return o
def saw(f,n,ph=None):
    f=np.broadcast_to(np.asarray(f,np.float64),(n,)).copy();return _saw(f,rng.random() if ph is None else ph,n)
def supersaw(m,n,det=.12,v=7,width=.9):
    L=np.zeros(n);R=np.zeros(n)
    for k in range(v):
        c=(k/(v-1)*2-1) if v>1 else 0;s=saw(hz(m+det*c*(1+.1*rng.random())),n);p=.5+.5*width*c*(1 if k%2 else -1);L+=s*np.sqrt(1-p);R+=s*np.sqrt(p)
    return np.stack([L,R])/np.sqrt(v)
@nb.njit(cache=True)
def _svf(x,fc,q,mode):
    lo=0.;bp=0.;n=len(x);o=np.empty(n,np.float32)
    ic1=0.;ic2=0.
    for i in range(n):
        g=np.tan(3.14159265*min(fc[i],19000.)/44100.);k=1/q[i];a1=1/(1+g*(g+k));a2=g*a1;a3=g*a2
        v3=x[i]-ic2;v1=a1*ic1+a2*v3;v2=ic2+a2*ic1+a3*v3;ic1=2*v1-ic1;ic2=2*v2-ic2
        o[i]=v2 if mode==0 else (v1 if mode==1 else x[i]-k*v1-v2)
    return o
def svf(x,fc,q=.8,mode='lp'):
    if x.ndim==2:return np.stack([svf(c,fc,q,mode) for c in x])
    n=len(x);b=lambda a:np.broadcast_to(np.asarray(a,np.float64),(n,)).copy()
    return _svf(x.astype(np.float64),b(fc),b(q),{'lp':0,'bp':1,'hp':2}[mode])
def bw(x,f,t,o=2):return sosfilt(butter(o,f,t,fs=SR,output='sos'),x,axis=-1)
def env(n,a=.005,d=.2,s=0.,r=.05,hold=None):
    t=T(n);h=(hold if hold is not None else n/SR-r);e=np.minimum(t/a,1)*(s+(1-s)*np.exp(-np.maximum(t-a,0)/d));return e*np.clip((h+r-t)/r,0,1)
def dist(x,g):return np.tanh(x*g)/np.tanh(g)
def fold(x,g):return np.sin(x*g)
def ir(sec,dark=5000,pre=.012,hp=180):
    n=int(sec*SR);h=rng.standard_normal((2,n))*np.exp(-6.9*T(n)/sec);h=bw(h,dark,'low');h=bw(h,hp,'high');h[:,:int(pre*SR)]=0
    return h/np.sqrt((h**2).sum(1,keepdims=True))
def rev(x,h,mix,loop=None):
    if x.ndim==1:x=np.stack([x,x])
    w=np.stack([fftconvolve(x[c],h[c]) for c in(0,1)]);n=x.shape[1]
    if loop: # 루프가 이어지도록 꼬리를 앞에 더함
        y=w[:,:n].copy();t=w[:,n:];y[:,:t.shape[1]]+=t[:,:n]
    else:y=w[:,:n]
    return x+y*mix
def delay(x,t,fb,mix,loop=True):
    d=int(t*SR);o=x.copy();w=x;g=mix
    for k in range(6):
        w=np.roll(w,d,axis=1)[::-1] if loop else np.pad(w,((0,0),(d,0)))[:,:x.shape[1]][::-1];w=bw(w,[250,4500],'band');o=o+w*g;g*=fb
    return o
class Mix:
    def __init__(s,bpm,bars,beats=4):s.bpm=bpm;s.b=60/bpm;s.n=int(round(bars*beats*s.b*SR));s.bars=bars;s.tr={}
    def add(s,name,x,beat,g=1.,pan=0.):
        if x.ndim==1:x=np.stack([x*np.sqrt(.5*(1-pan))*1.414,x*np.sqrt(.5*(1+pan))*1.414])
        t=s.tr.setdefault(name,np.zeros((2,s.n)));i=int(round(beat*s.b*SR))%s.n;m=x.shape[1]
        while m>0:
            k=min(m,s.n-i);t[:,i:i+k]+=x[:,:k]*g;x=x[:,k:];m-=k;i=0
    def side(s,kicks,depth=.8,rel=.22):
        e=np.ones(s.n);n=int(rel*2*SR);t=T(n);d=1-depth*np.exp(-(t/rel)**1.5*2.2)
        for b in kicks:
            i=int(round(b*s.b*SR))%s.n;k=min(n,s.n-i);e[i:i+k]=np.minimum(e[i:i+k],d[:k])
            if k<n:e[:n-k]=np.minimum(e[:n-k],d[k:])
        return e
def kick(f0=48,top=190,l=.42,click=.5,drive=2.2,dec=.16):
    n=int(l*SR);t=T(n);f=f0+(top-f0)*np.exp(-t/.022)+300*np.exp(-t/.004);x=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t/dec);x+=click*bw(rng.standard_normal(n),3000,'high')*np.exp(-t/.004)*.5;return dist(x,drive)*np.clip((l-t)/.03,0,1)
def snare(tone=190,l=.30,bright=7500,dec=.10,body=.7):
    n=int(l*SR);t=T(n);x=body*np.sin(2*np.pi*np.cumsum(tone*(1+.8*np.exp(-t/.012)))/SR)*np.exp(-t/.055);z=bw(rng.standard_normal((2,n)),[900,bright],'band');y=np.stack([x,x])+z*np.exp(-t/dec)*1.0+bw(rng.standard_normal((2,n)),4500,'high')*np.exp(-t/.02)*.6;return dist(y,1.8)
def hat(l=.06,dec=.018,f=8200):
    n=int(l*SR);t=T(n);x=np.zeros(n)
    for q in(1.,1.342,1.231,1.653,1.972,2.152):x+=np.sign(np.sin(2*np.pi*3180*q*t+q))
    x=x*.12+rng.standard_normal(n)*.5;return bw(x,f,'high')*np.exp(-t/dec)
def metal(l=.5,f=320,dec=.12):
    n=int(l*SR);t=T(n);x=sum(np.sin(2*np.pi*f*r*t+3*np.sin(2*np.pi*f*r*1.41*t)*np.exp(-t/.05))*np.exp(-t/(dec/(.6+.4*i))) for i,r in enumerate((1,1.71,2.43,3.89)));return dist(x*.6,2.5)
def riser(l,f0=300,f1=9000):
    n=int(l*SR);u=T(n)/l;x=rng.standard_normal((2,n));return svf(x,f0*(f1/f0)**u,2.2,'bp')*(u**2)
TARGET={(20,50):.13,(50,110):.30,(110,250):.18,(250,600):.14,(600,1500):.115,(1500,3500):.07,(3500,8000):.04,(8000,16000):.018}
def tone(x,amt=.9,lim=9):
    n=x.shape[1];X=np.fft.rfft(x,axis=1);f=np.fft.rfftfreq(n,1/SR);p=(np.abs(X)**2).sum(0);p/=p.sum();c=[];g=[]
    for (a,b),t in TARGET.items():
        m=p[(f>=a)&(f<b)].sum();c.append(np.log(np.sqrt(a*b)));g.append(np.clip(10*np.log10(t/m)*amt,-lim,lim))
    G=np.interp(np.log(np.maximum(f,1)),c,g);k=np.exp(-.5*(np.linspace(-3,3,9))**2);return np.fft.irfft(X*10**(G/20),n,axis=1),np.round(g,1)
def master(x,target=-13.5,ceil=.89):
    x=bw(x,28,'high');lo=bw(x,110,'low');m=lo.mean(0);x=x-lo+np.stack([m,m]) # 저음은 가운데로
    x/=np.abs(x).max();x,g=tone(x);x/=np.abs(x).max();print('  EQ dB',g)
    # 순간 튀는 소리 누르기 (빠른 압축)
    e=np.sqrt(sosfilt(butter(1,18,'low',fs=SR,output='sos'),np.maximum(x[0]**2,x[1]**2)));e=np.maximum(e,1e-6);th=np.percentile(e,70);x=x*np.minimum(1,(th/e)**.35)
    for _ in range(4):
        y=np.tanh(x*1.05)/np.tanh(1.05);r=lufs(y);x=x*10**((target-r)/20*.9)
    y=np.tanh(x*1.05)/np.tanh(1.05);p=np.abs(y).max();return y*min(1,ceil/p),lufs(y)
def lufs(x):
    y=bw(x,60,'high');y=y+.58*bw(y,1500,'high');b=int(.4*SR);z=(y**2).sum(0);k=len(z)//b;e=z[:k*b].reshape(k,b).mean(1);e=e[e>1e-7];g=e[e>e.mean()*.1];return -.691+10*np.log10(g.mean())
def save(name,x,kb=112,pre=0):
    if x.ndim==1:x=np.stack([x,x])
    if pre:x=np.concatenate([x[:,-pre:],x,x[:,:pre]],1)
    d=(np.clip(x.T,-1,1)*32767).astype('<i2');w=wave.open('/tmp/_%s.wav'%name.replace('/','_'),'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes(d.tobytes());w.close()
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/_%s.wav'%name.replace('/','_'),'-c:a','libmp3lame','-b:a',f'{kb}k',f'/root/game/audio/{name}.mp3'],check=True)
