# 새 판 둘의 음악: mall(어둠 상가), cars(멈춘 열차)
from music2 import *
import music2
def whistle(l,ch=(62,65,69,72),g=1.): # 멀리서 우는 기적: 화음이 살짝 처지며 울려요
    n=int(l*SR);t=T(n);d=-1.2*np.clip((t-l*.7)/(l*.3),0,1)**2-.5*np.exp(-t/.08);x=sum(np.sin(2*np.pi*np.cumsum(np.full(n,1.)*hz(m+d+.04*np.sin(2*np.pi*(4.7+i*.3)*t)))/SR+i)*(1,.8,.9,.5)[i] for i,m in enumerate(ch));x=dist(x*.6,1.8)+.5*bw(rng.standard_normal(n),[700,3200],'band')*.5
    return bw(x,[260,2600],'band')*np.minimum(t/.12,1)*np.clip((l-t)/.35,0,1)*g
def mall(): # 어둠 상가: 딸깍거리는 작은 소리와 낮은 저음만. 불이 켜지면 층이 더해져 쫓기는 박자가 돼요
    M=Mix(104,32);R=[26,26,29,24,26,26,22,21];ck=[rim(f) for f in(780,1240,520)];tk=noise_=lambda l,lo,hi,d:bw(rng.standard_normal(int(l*SR)),[lo,hi],'band')*np.exp(-T(int(l*SR))/d);K=[]
    tick=tk(.05,3200,9500,.006);tock=tk(.07,900,3000,.012);kd=kick(41,120,.42,.12,2.,.18);sw=.09
    for bar in range(32):
        b=bar*4;sec=bar//8;root=R[bar%8]+12
        # 딸깍: 박자를 비워 두고 엇갈려 떨어져요
        for i,o in enumerate(((.0,1.25+sw,2.75+sw,3.5) if bar%2 else (.5,1.75+sw,2.25+sw,3.75+sw))):M.add('click',(ck[i%3],tick,tock,tick)[i],b+o,(.34,.5,.36,.42)[i],(-.75,.65,-.3,.85)[i])
        if sec%2:
            for i in range(8):M.add('click',tick,b+i*.5+(sw if i%2 else 0),(.10,.2)[i%2],.5*(-1)**i)
        K.append(b);M.add('kick',kd,b,.8 if bar%2==0 else .5)
        for o,d,iv in(((0,1.6,0),(2.5+sw,.6,0),(3.25+sw,.5,7)) if bar%2==0 else ((0,.9,0),(1.75+sw,1.4,-2 if bar%8==7 else 3))):
            l=d*M.b;M.add('sub',sub(root if root<36 else root-12,l),b+o,.8);n=int(l*SR);t=T(n);M.add('bass',dist(svf(saw(hz(root+iv),n)*.6+np.sign(np.sin(2*np.pi*hz(root+iv-.05)*t))*.3,110+240*np.exp(-t/.18),1.8),2.)*np.minimum(t/.01,1)*np.clip((l-t)/.05,0,1),b+o,.4)
        if bar%4==0: # 숨은 형광등이 웅웅거려요
            n=int(16*M.b*SR);t=T(n);h=svf(saw(hz(47.02),n)+saw(hz(47.1),n),900+300*np.sin(2*np.pi*t/7),6.,'bp')*(.4+.6*(bw(rng.standard_normal(n),3,'low')*30>.2))*np.sin(np.pi*t/t[-1])**.5;M.add('hum',h,b,.16,.4*(-1)**(bar//4))
        if bar%8==6:ch=(root+24,root+27,root+31,root+34);pad(M,'pad',ch,b,8,.4,200,900,.4,7,.05,0)
        ch=[(50,57,60,65),(50,57,62,65),(53,57,60,67),(48,55,58,63),(50,57,60,65),(50,57,62,69),(46,53,58,62),(45,52,57,61)][bar%8]
        for k in(0,.75,1.5,2.5,3.25):M.add('x_kick',kick(52,210,.22,.6,2.6,.09),b+k,.9 if k in(0,2.5) else .55)
        for s in(1,3):M.add('x_snare',rev(snare(226,.16,7600,.055,.5),PLATE,.3),b+s,.7)
        for i in range(16):M.add('x_arp',pl(ch[(0,2,1,3,2,1,3,2)[i%8]]+12,.13,1900+900*(i%4==0),.05,2.,3,.07,.002),b+i*.25+(sw/2 if i%2 else 0),.55 if i%4 else .75,.55*(-1)**i)
        if bar%2==0:n=int(1.6*SR);x=sum(supersaw(m+12,n,.16,5) for m in ch)/2.4;M.add('x_stab',svf(x,300+3600*np.exp(-T(n)/.16),1.2)*env(n,.004,.4,.2,.1),b,.5)
    lead(M,'lead',[(38,3,62),(46,2,65),(54,5,57),(70,3,64),(76,3,60),(86,5,62),(102,2,69),(105,4,67),(118,4,61)],.20,det=.05,cut=900,glide=.22,vib=3.8)
    for k in('click','lead','x_arp'):M.tr[k]=delay(M.tr[k],.75*M.b,.45,.34)
    done(M,'mall',{'click':.9,'kick':.8,'sub':.85,'bass':.7,'hum':.8,'pad':.5,'lead':.5,'x_kick':1.,'x_snare':.75,'x_arp':.5,'x_stab':.5},K,{'bass':.3,'sub':.4},{'click':(HALL,.35),'pad':(HALL,.8),'lead':(HALL,.8),'hum':(HALL,.4),'x_stab':(HALL,.35)},target=-17.,xt=-15.5)
def cars(): # 멈춘 열차: 바퀴가 이음매를 넘는 셔플 박자와 굵은 저음. 시동이 걸리면 기적과 몰아치는 북이 얹혀요
    M=Mix(126,36);K=[];sw=1/6;C=[(28,(52,59,62,67)),(28,(52,59,64,67)),(31,(50,55,62,66)),(33,(52,57,60,64)),(28,(52,59,62,67)),(26,(50,57,62,66)),(24,(52,55,60,67)),(23,(51,57,59,66))];kd=kick(48,190,.28,.6,2.4,.11);sn=rev(snare(196,.2,6800,.07,.7),ROOM,.4);wheel=[clank(f,.22)*np.exp(-T(int(.22*SR))/.05) for f in(300,250,340,250)];sh=shaker(.08,.012,6500)
    for bar in range(36):
        b=bar*4;sec=bar//9 if bar<36 else 3;root,ch=C[bar%8];full=bar>=4;brk=16<=bar<20
        if not brk:
            for k in((0,1.5+sw,2) if bar%2==0 else (0,2,2.5+sw)):K.append(b+k);M.add('kick',kd,b+k,1.)
            for s in(1,3):M.add('snare',sn,b+s,.68)
        for j,o in enumerate((0,.33,2,2.33)):M.add('wheel',wheel[j],b+o,(.5,.38,.44,.34)[j],(-.5,-.3,.5,.3)[j]) # 덜컹, 덜컹
        for i in range(8):M.add('hat',sh,b+i*.5+(sw if i%2 else 0),(.5,.34,.4,.4)[i%4],.3*(-1)**i)
        if full:
            for o,d,iv in(((0,.5,0),(.5+sw,.3,12),(1.5+sw,.3,10),(2,.5,0),(2.5+sw,.3,7),(3.5+sw,.3,3)) if bar%2==0 else ((0,.5,0),(.5+sw,.3,0),(1,.4,12),(2,.3,0),(2.5+sw,.5,-2),(3.5+sw,.3,-1))):l=d*M.b+.03;M.add('bass',growl(root+12+iv,l,620+260*(sec%3),1.5,2.2,0,4.4,.6),b+o,.52);M.add('sub',sub(root+(12 if root+iv<27 else 0),l),b+o,.55)
        if bar%2==0:pad(M,'pad',ch,b,8,.36,260,900+200*sec,.12,5,.06,bar*.1)
        if full:
            for o in((.5+sw,2.5+sw) if bar%4<2 else (1.5+sw,3.5+sw)):n=int(.3*SR);x=sum(supersaw(m,n,.09,5) for m in ch)/2.3;M.add('chop',svf(x,500+2300*np.exp(-T(n)/.06),1.5)*env(n,.004,.09,.1,.03),b+o,.42,.35*(-1)**bar)
        if bar%8==7:M.add('steam',bw(rng.standard_normal((2,int(1.1*SR))),[1800,9000],'band')*np.sin(np.pi*T(int(1.1*SR))/1.1)**1.5,b+2,.24)
        for i in range(12):M.add('x_tom',kick((82,64,70)[i%3],170,.16,.4,2.3,.06),b+i/3,(.9,.35,.5)[i%3]) # 셋잇단으로 몰아치는 북
        for i in range(12):M.add('x_arp',pl(ch[(i*2+bar)%4]+12,.12,2400,.05,1.7,3,.08,.002),b+i/3,.4,.5*(-1)**i)
        if bar%4==0:M.add('x_horn',whistle(1.5*M.b),b,.8);M.add('x_horn',whistle(2.4*M.b),b+1.75,.9)
    lead(M,'lead',[(16,1.5,71),(17.67,1,74),(19,3,76),(24,1.5,74),(25.67,1,71),(27,3,69),(32,2,67),(34,2,69),(36,4,71),(48,3,64),(52,3,67),(56,5,62),(80,1.5,76),(81.67,1,74),(83,3,71),(88,1.5,74),(89.67,1,76),(91,3,79),(96,2,78),(98,2,74),(100,4,71),(104,3,67),(108,4,69),(112,2,71),(114,2,74),(116,4,76),(120,3,74),(124,4,69),(128,4,71),(134,5,64)],.28,det=.07,cut=2100,glide=.07,vib=4.6)
    swells(M,(16,80,112),.35);[crash(M,b,.24) for b in(0,16,80,112)];M.tr['chop']=delay(M.tr['chop'],M.b*2/3,.35,.26);M.tr['lead']=delay(M.tr['lead'],M.b*2/3,.4,.28)
    done(M,'cars',{'kick':1.,'snare':.78,'hat':.55,'wheel':.6,'bass':.62,'sub':.8,'pad':.6,'chop':.55,'steam':.5,'lead':.55,'fx':.5,'x_tom':.8,'x_arp':.4,'x_horn':.55},K,{'pad':.55,'bass':.35,'sub':.5,'chop':.3},{'pad':(HALL,.6),'lead':(PLATE,.4),'wheel':(ROOM,.35),'steam':(HALL,.5),'x_horn':(HALL,.5)},target=-14.)
if __name__=='__main__':
    for k in sys.argv[1:]:globals()[k]()
