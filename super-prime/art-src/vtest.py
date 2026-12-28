from voice import *
import numpy as np
def f0(x,sr):
    n=2048;out=[]
    for i in range(0,len(x)-n*2,n):
        w=x[i:i+n*2]*np.hanning(n*2)
        if np.sqrt((w**2).mean())<.01:continue
        r=np.fft.irfft(np.abs(np.fft.rfft(w,n*4))**2);a,b=int(sr/400),int(sr/65);k=a+r[a:b].argmax()
        if r[k]>.35*r[0]:out.append(sr/k)
    return np.median(out) if out else 0
for s in range(10):
    x,sr=say('여기까지 온 건, 네가 처음이다. 그래, 이름이 뭐지?',s);x=np.array(x);print(s,round(len(x)/sr,2),'F0',round(f0(x,sr)),'peak',round(abs(x).max(),2))
