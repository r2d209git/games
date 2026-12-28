import sys,subprocess,numpy as np,soundfile as sf,json
sys.argv=sys.argv[:1]+sys.argv[1:]
from pick4 import *
from scipy.signal import resample_poly,butter,sosfiltfilt
from scipy.io import wavfile
O='/root/tac/audio/';SR=44100
def enc(n,y):subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar','44100','-ac','1','-i','-','-codec:a','libmp3lame','-b:a','80k',O+n+'.mp3'],input=y.astype('<f4').tobytes(),check=True)
def clean(p):
    y,s=sf.read(p);y=y if y.ndim==1 else y.mean(1);g=np.gcd(s,SR);y=resample_poly(y,SR//g,s//g);y=sosfiltfilt(butter(2,70,'high',fs=SR,output='sos'),y)
    w=int(.01*SR);e=np.sqrt(np.convolve(y**2,np.ones(w)/w,'same'));th=e.max()*.02;i=np.where(e>th)[0];a=max(0,i[0]-int(.015*SR));b=min(len(y),i[-1]+int(.09*SR));y=y[a:b].copy();f=int(.006*SR);y[:f]*=np.linspace(0,1,f);r=min(int(.07*SR),len(y));y[-r:]*=np.linspace(1,0,r)
    act=e[a:b]>th*3;rms=np.sqrt((y[act]**2).mean());y*=.15/rms;p=np.abs(y).max()
    if p>.92:y=np.where(np.abs(y)>.7,np.sign(y)*(.7+.22*np.tanh((np.abs(y)-.7)/.22)),y) # 튀는 끝만 살짝 눌러요
    return y
WHO={'v_maru':2,'v_sol':0,'v_idam':1}
REF={'차분':116,'외침':134,'버팀':130,'밝음':128}
out={}
for k,(ss,tx,(lo,hi),kind) in L.items():
    s=WHO.get(k,ss[0]);r=REF.get(kind,130) if s==8 else None
    c=[a for a in G[k] if a['s']==s];c.sort(key=lambda a:-score(a,kind,lo,hi,r));a=c[0];y=clean(a['p'] if a['p'].startswith('/') else '/root/vx/'+a['p']);enc(k,y);out[k]=dict(t=a['t'],p=a['p'],L=round(len(y)/SR,2),mos=[round(m,2) for m in a['mos']],f0=round(a['f0']),sim=round(a['sim'],2))
    print(k,kind,len(c),out[k])
for k,f in dict(va_atk1='atk1-15x',va_atk2='atk2-4x',va_atk3='atk3-11x',va_hurt1='hurt1-8x',va_hurt2='hurt2-11x',va_down='down-11').items():
    y=clean(f'/root/vx/raw/ha_{f}.wav');enc(k,y);print(k,round(len(y)/SR,2))
json.dump(out,open('/root/vx/final4.json','w'),ensure_ascii=False)
