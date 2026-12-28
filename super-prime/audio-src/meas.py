import numpy as np,pyworld as pw,subprocess,sys
def rd(p,sr=44100):
    b=subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(sr),'-f','f32le','-'],stdout=subprocess.PIPE).stdout
    return np.frombuffer(b,'<f4').astype(np.float64)
def meas(x,sr=44100,syl=None):
    n=int(.01*sr);e=np.array([np.sqrt((x[i:i+n]**2).mean()) for i in range(0,len(x)-n,n)]);pk=e.max();on=np.nonzero(e>.1*pk)[0];a,b=on[0],on[-1]
    f0,t=pw.harvest(x,sr,f0_floor=70,f0_ceil=700);v=f0[(f0>0)&(t>=a*.01)&(t<=b*.01)]
    S=np.abs(np.fft.rfft(x))**2;f=np.fft.rfftfreq(len(x),1/sr);tilt=10*np.log10(S[(f>1000)&(f<4000)].sum()/S[(f>80)&(f<1000)].sum())
    st=12*np.log2(v/np.median(v)) if len(v) else np.array([0])
    d=(b-a+1)*.01;return dict(앞무음=round(a*.01,2),말길이=round(d,2),초당음절=round(syl/d,1) if syl else None,최고점=round((a+int(np.argmax(e[a:b+1]))-a)*.01,2),음높이=round(float(np.median(v))) if len(v) else 0,최고음=round(float(np.percentile(v,97))) if len(v) else 0,음폭=round(float(np.percentile(st,95)-np.percentile(st,5)),1),크기폭dB=round(float(20*np.log10(np.percentile(e[a:b+1],95)/np.percentile(e[a:b+1],25))),1),밝기dB=round(float(tilt),1))
if __name__=='__main__':
    import re;sys.path.insert(0,'/root/art')
    src=open('/root/art/lines.py').read();L={k:t for k,t in re.findall(r"'(\w_\w+)':\('([^']+)'",src)}
    for k,t in L.items():print(k,t,meas(rd(f'/root/game/audio/v_{k}.mp3'),syl=len(re.sub('[^가-힣]','',t))))
