# 직접 녹음한 하진 목소리를 게임 음성으로: 앞뒤 빈 곳만 자르고 크기만 맞춰요. 빠르기, 음높이, 음색은 건드리지 않아요.
# 폴더에 있는 이름만 바꾸므로 녹음이 나눠 와도 다시 돌리면 돼요.  python3 user.py <hajin-user 폴더> <audio 출력 폴더>
import sys,glob,os,subprocess,numpy as np,soundfile as sf
I,O=sys.argv[1:3]
for p in sorted(glob.glob(I+'/va_*.wav')):
    n=os.path.basename(p)[:-4];y,s=sf.read(p);y=y if y.ndim==1 else y.mean(1)
    w=int(.01*s);e=np.sqrt(np.convolve(y**2,np.ones(w)/w,'same'));m=e.max();on=np.where(e>m*.03)[0];off=np.where(e>m*.012)[0]
    a=max(0,on[0]-int(.02*s));b=min(len(y),off[-1]+int(.05*s));act=e[a:b]>m*.06;y=y[a:b].copy();f=int(.006*s);r=min(int(.08*s),len(y));y[:f]*=np.linspace(0,1,f);y[-r:]*=np.cos(np.linspace(0,np.pi/2,r))**2
    # 녹음 화면이 크기를 이미 고르게 맞춰서 똑같이만 올리고, 조용히 하는 말은 조금 낮춰요
    g=10**((.8+{'va_win1':-3.3,'va_win2':-3.3,'va_hurt2':-3.8,'va_down':-4.3}.get(n,0))/20);g=min(g,.92/np.abs(y).max());y*=g
    subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(s),'-ac','1','-i','-','-ar','44100','-codec:a','libmp3lame','-b:a','112k',f'{O}/{n}.mp3'],input=y.astype('<f4').tobytes(),check=True)
    print(n,'원본',round(len(e)/s,2),'→',round(len(y)/s,2),'초, 앞',round(a/s,3),'자름, 크기',round(20*np.log10(g),1),'dB, 최고',round(float(np.abs(y).max()),2))
