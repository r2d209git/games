from voice import *
import numpy as np,sys,subprocess
sys.path.insert(0,'/root/aud')
from synth import *
from scipy.signal import resample_poly,resample
HALL=ir(2.6,3800,.02);ROOM=ir(.5,7000,.004)
# 이름: (대사, 목소리, 속도, 효과)
L={'o_start':('들리나. 이제부터 네 기록을 남긴다.',9,.92,'obs'),'o_boss':('조심해라. 놈이 온다.',9,.95,'obs'),'o_zone2':('두 번째 구역, 침수 상가. 물 아래를 조심해라.',9,.98,'obs'),'o_zone3':('세 번째 구역, 정전 병동. 불빛을 믿지 마라.',9,.98,'obs'),'o_deep':('여기부터는 기록에 없는 깊이다.',9,.95,'obs'),'o_down':('다시 일어나라. 기록은 지워지지 않는다.',9,.95,'obs'),'o_prime':('재측정 완료. 등급이 올랐다.',9,.95,'obs'),
'h_start':('혼자서라도, 끝까지 간다.',8,1.02,'hero'),'h_see':('보였어.',8,1.1,'hero'),'h_slow':('너무 느려.',8,1.05,'hero'),'h_wave':('부서져라!',8,1.12,'hero'),'h_web':('움직이지 마!',8,1.12,'hero'),'h_cut':('비켜!',8,1.12,'hero'),'h_light':('눈 감아!',8,1.12,'hero'),'h_low':('아직, 안 끝났어.',8,1.0,'hero'),'h_win':('다음은 누구야.',8,1.0,'hero'),'h_level':('한 단계 더.',8,1.05,'hero'),
'q_in':('내 둥지에, 제 발로 들어왔구나.',4,.92,'queen'),'q_half':('얘들아, 먹이가 왔다.',4,.95,'queen'),'q_die':('내가, 너 따위에게.',4,.92,'queen'),
'w_in':('소등 시간이다.',6,.88,'warden'),'w_half':('이제, 불을 끄겠다.',6,.88,'warden'),'w_die':('불이, 꺼지는구나.',6,.85,'warden')}
def trim(x,th=.012):
    i=np.nonzero(np.abs(x)>th*np.abs(x).max()*2)[0];a=max(0,i[0]-int(.02*SR));b=min(len(x),i[-1]+int(.09*SR));y=x[a:b].copy();y[-int(.03*SR):]*=np.linspace(1,0,int(.03*SR));return y
def pitch(x,s): # 길이는 그대로 두고 음높이만 바꿈
    r=2**(s/12);y=resample(x,int(len(x)/r)).astype('<f4');p=subprocess.run(['ffmpeg','-loglevel','error','-f','f32le','-ar','44100','-ac','1','-i','-','-af',f'atempo={1/r:.5f}','-f','f32le','-'],input=y.tobytes(),stdout=subprocess.PIPE,check=True).stdout
    z=np.frombuffer(p,'<f4').astype(np.float64);return np.pad(z,(0,max(0,len(x)-len(z))))[:len(x)]
def comp(x,a=.4):
    e=np.sqrt(sosfilt(butter(1,12,'low',fs=SR,output='sos'),x**2))+1e-4;return x*(np.percentile(e,80)/np.maximum(e,.05*e.max()))**a
def fx(x,k):
    if k=='hero':x=comp(pitch(x,.4));x=bw(x,95,'high');x=x+.25*bw(x,3200,'high');y=np.pad(st(dist(x/np.abs(x).max(),1.3)),((0,0),(0,int(.25*SR))));return rev(y,ROOM,.12)
    if k=='obs':
        x=comp(pitch(x,-1.5));n=len(x);t=T(n);lo=pitch(x,-5);lo=np.pad(lo,(0,max(0,n-len(lo))))[:n];rm=x*np.sin(2*np.pi*62*t);b=np.round(x/np.abs(x).max()*24)/24*np.abs(x).max();y=.85*x+.24*lo+.10*rm+.06*b;y=bw(y,110,'high');d=int(.011*SR);L_=y+.18*np.roll(y,d);R_=y+.18*np.roll(y,int(d*1.45));y=np.pad(np.stack([L_,R_]),((0,0),(0,int(.9*SR))));return rev(y,HALL,.15)
    if k=='queen':
        x=comp(pitch(x,-1.));n=len(x);h=pitch(x,3.);h=np.pad(h,(0,max(0,n-len(h))))[:n];lo=pitch(x,-7);lo=np.pad(lo,(0,max(0,n-len(lo))))[:n];br=bw(rng.standard_normal(n),[2500,9000],'band')*np.sqrt(sosfilt(butter(1,18,'low',fs=SR,output='sos'),x**2));y=np.stack([x*.9+h*.14+lo*.26,x*.9+np.roll(h,300)*.14+lo*.26])+br*.22;return rev(np.pad(y,((0,0),(0,int(1.*SR)))),HALL,.18)
    if k=='warden':
        x=comp(pitch(x,-3.5));n=len(x);lo=pitch(x,-6);lo=np.pad(lo,(0,max(0,n-len(lo))))[:n];y=dist((x*.85+lo*.36)/np.abs(x).max(),1.4);return rev(np.pad(st(y),((0,0),(0,int(1.1*SR)))),HALL,.20)
def st(x):return np.stack([x,x]) if x.ndim==1 else x
if __name__=='__main__':
    import sherpa_onnx,glob,wave
    D=glob.glob('/root/dl/ko/*/')[0];g=lambda p:[f for f in glob.glob(D+p) if 'int8' in f][0]
    rec=sherpa_onnx.OfflineRecognizer.from_transducer(encoder=g('encoder*.onnx'),decoder=glob.glob(D+'decoder*.onnx')[0],joiner=g('joiner*.onnx'),tokens=D+'tokens.txt',num_threads=2)
    def hear(y):
        m=resample_poly(y.mean(0) if y.ndim==2 else y,160,441).astype(np.float32);m=np.concatenate([np.zeros(4800,np.float32),m*.6/np.abs(m).max(),np.zeros(4800,np.float32)]);s=rec.create_stream();s.accept_waveform(16000,m);rec.decode_stream(s);return s.result.text
    import re
    for k,(t,v,sp,f) in L.items():
        best=None
        comp_sp=1.0
        for tr in range(3):
            x,sr=say(t,v,sp*comp_sp,24);x=trim(np.array(x,dtype=np.float64));h=hear(x);c=lambda q:re.sub(r'[^가-힣]','',q)
            import difflib;r=difflib.SequenceMatcher(None,c(t),c(h)).ratio()
            if best is None or r>best[0]:best=(r,x,h)
            if r==1:break
        y=fx(best[1],f);y=y/np.abs(y).max()*.9;h2=hear(y);save('v_'+k,y,80);print(k,round(y.shape[1]/SR,1),'초',t,'| 원음 인식:',best[2],'| 효과 후:',h2)
