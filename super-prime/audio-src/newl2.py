exec(open('sv0.py').read().split("def job")[0].replace("R=pickle.load(open('sel3.pkl','rb'))",""))
from g import *;from lines import bw,comp
B=pickle.load(open('newl.pkl','rb'));tts=mk(th=4);best=None
for i in range(8):
    x=np.asarray(say(tts,('피 제로가 폐역 여왕을 잡았다길래, 와 봤습니다.','피제로가, 폐역 여왕을 잡았다길래 와 봤습니다.')[i%2],1,(1.1,1.2)[i//2%2],14),float);a,l=alen(x);x=x[int(max(0,a-.01)*SR):int((a+l+.05)*SR)];v=sim('피제로가 폐역 여왕을 잡았다길래 와 봤습니다',hear(np.pad(x,2000)))
    if best is None or v>best[0]:best=(v,x)
print('이담',best[0],len(best[1])/SR);B['v_idam']=best[1]
for k,r in(('v_sol',1.0),('v_maru',1.08),('va_rage',1.3),('v_idam',1.0)):
    x=np.asarray(B[k],float);x=tempo(x/np.abs(x).max(),r);x=bw(x,90,'high');x=comp(x,.4);x=x+.25*bw(x,2800,'high');n=int(.01*SR);x[-n:]*=np.linspace(1,0,n);y=lev(np.stack([x,x]),-11);enc(k,y);print(k,round(len(x)/SR,2),hear(np.pad(y[0],2000)))
