from fin import *;from g import *;import soundfile as sf
from pick3 import one,dry,alen
import pickle
L={'v_sol':('곽도윤이요! 꼭이요, 형!',['곽도윤이요!! 꼭이요, 형!!','곽도윤이요! 꼭이요... 형!'],(3,2,0),1.12,1.9),'v_maru':('아니. 근데 너 혼자 죽게는 못 둬.',['아니! 근데 너 혼자, 죽게는 못 둬!','아니... 근데 너 혼자 죽게는 못 둬!'],(2,1,3),1.05,2.2),'va_rage':('누가 이랬어. 나와!',['누가 이랬어!!! 나와!!!','누가... 이랬어!! 나와!!!'],(8,),1,1.25),'v_idam':('폐역 여왕을 잡았다길래 와 봤습니다.',['폐역 여왕을 잡았다길래, 와 봤습니다.','폐역 여왕을 잡았다길래... 와 봤습니다.'],(1,0),.94,2.5)}
tts=mk(th=4);B={}
from w1 import rb
for k,(cap,tx,sids,pit,dur) in L.items():
    best=None
    for sid in sids:
        for i in range(8):
            x=say(tts,tx[i%2],sid,(1.05,1.15,1.25)[i%3],14);x=np.asarray(x,np.float64);on,ln=alen(x);x=x[max(0,int((on-.02)*SR)):int((on+ln+.06)*SR)]
            v=sim(cap,hear(np.pad(x,2000)))
            try:m=meas(x,syl=len(ko(cap)))
            except Exception as e:print("오류",repr(e)[:150],flush=True);m={"음폭":6,"음높이":0}
            q=4*v+.05*min(m['음폭'] or 0,14)-1.2*abs(np.log(len(x)/SR/dur))
            if best is None or q>best[0]:best=(q,v,x,sid,m)
    q,v,x,sid,m=best
    if pit!=1:
        import scipy.signal as ss;y=rb(x,1/pit) if pit>1 else rb(x,1/pit);y=ss.resample(y,int(len(y)/pit));x=y
    B[k]=x;print(k,cap,'사람',sid,'또렷',round(v,2),'길이',round(len(x)/SR,2),m['음높이'],flush=True)
pickle.dump(B,open('newl.pkl','wb'))
