# 1장 새 음악: 곳마다 악기와 리듬이 다른 곡. 이름이 x_로 시작하는 줄은 위급할 때만 켜지는 층(파일 이름 끝 _x)으로 따로 나가요
import synth
from music import *
OUT='/root/tac/audio/'
def fsave(name,x,kb,pre,mono=False):
    x=np.concatenate([x[:,-pre:],x,x[:,:pre]],1) if pre else x
    if mono:x=np.stack([x.mean(0)])
    subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar','44100','-ac',str(x.shape[0]),'-i','-','-c:a','libmp3lame','-b:a',f'{kb}k',OUT+name+'.mp3'],input=np.clip(x,-1,1).T.astype('<f4').tobytes(),check=True)
def done(M,name,g,kicks,duck,revs,kb=96,target=-13.5,xt=-18.5):
    e=M.side(kicks) if kicks else np.ones(M.n);out=np.zeros((2,M.n));ex=np.zeros((2,M.n));has=0
    for k,x in M.tr.items():
        if k in revs:h,m=revs[k];x=rev(x,h,m,True)
        d=duck.get(k,0);y=x*g.get(k,1.)*(1-d+d*e)
        if k[:2]=='x_':ex+=y;has=1
        else:out+=y
    y,l=master(out,target);p=int(.25*SR);fsave(name,y,kb,p);r=[name,round(M.n/SR,4),'LUFS',round(l,1),bands(y)]
    if has:
        ex=bw(ex,60,'high');ex=np.tanh(ex/np.percentile(np.abs(ex),99.5)*.9);ex*=10**((xt-lufs(ex))/20);ex*=min(1,.85/np.abs(ex).max());fsave(name+'_x',ex,56,p,True);r+=['층',round(lufs(ex),1),bands(ex)]
        z=y+ex;r+=['합친 최고',round(np.abs(z).max(),2)]
    print(*r,flush=True);np.save(f'/tmp/{name}.npy',y[:,::8].astype(np.float32))
def pl(m,l,cut=900,dec=.22,q=.9,v=3,det=.05,a=.004): # 둥글게 뜯는 톱니
    n=int(l*SR);x=supersaw(m,n,det,v);return svf(x,120+cut*np.exp(-T(n)/dec),q)*env(n,a,dec*1.4,.12,.04)
def tri(m,l,g=1.):
    n=int(l*SR);t=T(n);p=np.cumsum(np.full(n,hz(m)))/SR;x=(2/np.pi)*np.arcsin(np.sin(2*np.pi*p))+.18*np.sin(4*np.pi*p);return dist(x,1.3)*np.minimum(t/.008,1)*(.55+.45*np.exp(-t/.25))*np.clip((l-t)/.03,0,1)*g
def shaker(l=.09,a=.018,f=6200):
    n=int(l*SR);t=T(n);return bw(rng.standard_normal(n),[f,13000],'band')*np.minimum(t/a,1)*np.exp(-np.maximum(t-a,0)/.02)
def rim(f=420):
    n=int(.09*SR);t=T(n);return dist((np.sin(2*np.pi*f*t)+.6*np.sin(2*np.pi*f*1.62*t))*np.exp(-t/.011)+bw(rng.standard_normal(n),2500,'high')*np.exp(-t/.004)*.5,1.6)
def clank(f=210,l=.7):
    n=int(l*SR);t=T(n);x=sum(np.sin(2*np.pi*f*r*t+i)*np.exp(-t/(.16/(1+.5*i))) for i,r in enumerate((1,1.47,2.09,2.56,3.91,5.3)));z=rng.standard_normal(n)*np.exp(-t/.02);return bw(dist(x*.5+z*.5,3),[140,5200],'band')
def heart(g=1.):
    a=kick(40,95,.34,0,1.6,.12);b=kick(38,80,.34,0,1.6,.10);n=int(.65*SR);o=np.zeros(n);o[:len(a)]+=a;i=int(.24*SR);o[i:i+len(b)]+=b*.7;return o*g
def vinyl(n):
    x=bw(rng.standard_normal((2,n)),[300,3800],'band')*.012;c=np.zeros((2,n));
    for i in rng.integers(0,n-400,int(n/SR*5)):c[:,i:i+60]+=rng.standard_normal((2,60))*np.exp(-np.arange(60)/12)*rng.random()*.09
    return x+bw(c,[900,6000],'band')
def town(): # 물탑촌: 따뜻하고 느슨한 다운템포. 둥근 저음, 먼지 낀 북, 닫힌 패드
    M=Mix(86,32);b0=4;C=[(38,(53,57,60,64)),(43,(53,57,59,64)),(36,(52,55,59,62)),(33,(52,55,60,62)),(34,(53,57,60,62)),(43,(53,58,60,65)),(36,(52,57,59,64)),(33,(49,55,58,64))]
    K=[];kd=kick(50,120,.34,.12,1.7,.13);sn=rev(snare(188,.24,4800,.07,.9),ROOM,.3);sh=[shaker(),shaker(.07,.012,7000)];rm=rim(390);sw=.17
    for bar in range(32):
        b=bar*4;sec=bar//8;root,ch=C[bar%8]
        n=int((4*M.b+.5)*SR);t=T(n);x=sum(supersaw(m,n,.07,5) for m in ch)/2.2;x=svf(x,(420,560,520,700)[sec]*(1+.25*np.sin(2*np.pi*.11*t+bar)),.8);x*=np.minimum(t/.12,1)*(.7+.3*np.exp(-t/.9))*np.clip((n/SR-t)/.5,0,1);M.add('pad',x,b,.6)
        if sec!=2 or bar%8>=4:
            for k in((0,2.5+sw/2) if bar%2==0 else (0,1.5+sw,2.5+sw/2)):K.append(b+k);M.add('kick',kd,b+k,.9)
            for s in(1,3):M.add('snare',sn,b+s+.015,.55)
            if bar%4==3:M.add('snare',sn,b+3.5+sw,.22)
        for i in range(8):M.add('hat',sh[i%2],b+i*.5+(sw if i%2 else 0),(.5,.28,.4,.34)[i%4],.3*(-1)**i)
        if sec in(1,3):
            for o in(.5+sw,1.75,3.5+sw):M.add('rim',rm,b+o,.26,.45)
        for o,d,iv in(((0,1.3,0),(1.5+sw,.4,7),(2.5+sw/2,1.1,0)) if bar%2==0 else ((0,.9,0),(1.5+sw,.5,12),(2.5,.6,10 if bar%8!=2 else 7),(3.5+sw,.35,-1 if bar%8<7 else 5))):M.add('bass',tri(root+iv-(12 if root+iv>45 else 0),d*M.b),b+o,.62)
        if sec>=1: # 엇박 화음을 짧게 뜯어요
            for o,g in((.5+sw,.5),(2,.34),(3.5+sw,.42)) if bar%2 else ((1.5+sw,.5),(3,.34)):
                M.add('keys',sum(pl(m+(12 if j<1 else 0),.55,1100,.16,.8,3,.04) for j,m in enumerate(ch))/2.4,b+o,g*.8,.2)
    lead(M,'lead',[(64,2,69),(66,1,67),(67,1,64),(68,3,65),(72,1.5,64),(73.5,1.5,67),(75,1,71),(76,4,67),(80,2,69),(82,1,72),(83,1,69),(84,3,70),(88,2,67),(90,2,64),(92,3.5,61),(96,2,69),(98,1,72),(99,1,76),(100,3,74),(104,1.5,71),(105.5,1.5,67),(107,1,64),(108,4,67),(112,2,65),(114,2,69),(116,3,70),(120,2,69),(122,2,64),(124,3.5,61)],.26,det=.05,cut=1300,glide=.09,vib=4.6)
    M.tr['dust']=vinyl(M.n);M.tr['keys']=delay(M.tr['keys'],.75*M.b,.4,.3);M.tr['lead']=delay(M.tr['lead'],.75*M.b,.4,.3)
    done(M,'town',{'kick':.85,'snare':.62,'hat':.5,'rim':.45,'bass':.95,'pad':.75,'keys':.5,'lead':.6,'dust':1.},K,{'pad':.35,'bass':.3},{'pad':(HALL,.45),'keys':(PLATE,.3),'lead':(HALL,.35)},target=-15.5)
def story(): # 이야기: 북 없이 숨 쉬는 저음과 뒤집힌 소리, 느린 현 같은 선율
    M=Mix(66,24);C=[(26,(50,57,60,65)),(26,(50,56,59,65)),(22,(50,53,57,62)),(21,(49,52,57,64)),(26,(50,57,62,64)),(31,(50,55,58,62))]
    for i in range(6):
        b=i*16;root,ch=C[i];pad(M,'pad',ch,b,16,.55,260,900+200*(i%3),.2,7,.05,i*.17);n=int(16.6*M.b*SR);t=T(n);x=saw(hz(root+12+.06*np.sin(2*np.pi*.13*t)),n)+saw(hz(root+12.07),n);x=svf(x*.4,180+140*(.5-.5*np.cos(2*np.pi*t/(4*M.b))),1.4)*np.minimum(t/.6,1)*np.clip((n/SR-t)/.6,0,1);M.add('drone',x,b,.55);M.add('sub',sub(root+(12 if root<24 else 0),15.8*M.b)*.8,b,.5)
        for o in(0,8):M.add('beat',heart(.8),b+o,.55 if i else .3)
        l=6*M.b;n=int(l*SR);x=sum(supersaw(m+12,n,.18,5) for m in ch[1:])/2;x=svf(x,300+3800*(T(n)/l)**3,1.)*(T(n)/l)**2.2;M.add('back',x,b+10,.34)
    lead(M,'lead',[(32,5,62),(37,3,65),(40,6,64),(48,5,61),(53,3,64),(56,7,57),(64,4,65),(68,4,69),(72,6,67),(80,4,70),(84,4,67),(88,7,62)],.30,det=.07,cut=1500,glide=.16,vib=4.4)
    M.tr['back']=delay(M.tr['back'],1.5*M.b,.4,.3)
    done(M,'story',{'pad':.8,'drone':.6,'sub':.6,'beat':.8,'back':.45,'lead':.6},[],{},{'pad':(HALL,.9),'back':(HALL,.7),'lead':(HALL,.7),'beat':(HALL,.25)},target=-17.)
def gate(): # 개찰구: 비틀거리는 2스텝. 잘게 썬 화음과 통통 튀는 저음
    M=Mix(132,44);K=[];C=[(29,(56,60,63,67)),(32,(55,60,63,67)),(27,(55,58,63,65)),(24,(55,58,64,68))];sw=.055
    kd=kick(50,220,.24,.7,2.4,.085);sn=rev(snare(214,.2,8500,.065,.6),PLATE,.35);hh=hat(.04,.011,8800);oh=hat(.16,.05,7800);rm=rim(610);gh=snare(260,.07,6500,.022,.3)
    for bar in range(44):
        b=bar*4;s8=bar//4;root,ch=C[(bar//2)%4];brk=20<=bar<24;full=bar>=8
        if bar%2==0:pad(M,'pad',ch,b,8,.36,300,900+60*s8,.12,5,.08,bar*.09)
        if not brk:
            for k in((0,2.5+sw) if bar%2==0 else (0,1.75,2.5+sw)):K.append(b+k);M.add('kick',kd,b+k,1.)
            for s in(1,3):M.add('snare',sn,b+s,.7)
            for i in range(16):
                if i%4==0:continue
                M.add('hat',hh,b+i*.25+(sw if i%2 else 0),(.0,.22,.42,.26)[i%4]*(1.15 if i in(6,14) else 1),.35*(-1)**i)
            for o in(1.75+sw,3.25+sw) if bar%2 else (.75+sw,2.25+sw):M.add('snare',gh,b+o,.3)
            if full:M.add('hat',oh,b+(1.5 if bar%2 else 3.5),.3,-.25);[M.add('rim',rm,b+o,.3,.5) for o in((.75+sw,2.75+sw) if bar%4<2 else (1.25+sw,3.75+sw))]
        # 말하듯 휘는 저음
        for o,d,iv,c in(((0,.45,0,900),(.75+sw,.3,12,1500),(1.5,.45,0,700),(2.75+sw,.45,10,1300),(3.5,.35,7,900)) if bar%2==0 else ((.25+sw,.4,0,800),(1.25+sw,.3,12,1700),(1.75+sw,.6,3,900),(3,.5,-2,700))):
            if brk and bar<23:continue
            l=d*M.b;n=int(l*SR);t=T(n);f=hz(root+12+iv)*(1+.5*np.exp(-t/.018)*.25);x=np.sign(np.sin(2*np.pi*np.cumsum(f)/SR))*.6+saw(f*1.004,n)*.5;x=svf(x,180+c*np.sin(np.pi*np.clip(t/l,0,1))**1.4,2.6);x=dist(x,2.4)*np.minimum(t/.004,1)*np.clip((l-t)/.02,0,1);M.add('bass',bw(x,85,'high'),b+o,.5);M.add('sub',sub(root+(12 if root+iv<28 else 0)+(iv if iv<0 else 0),l),b+o,.6)
        # 썬 화음
        pat=((0,.2,0),(.75+sw,.12,0),(1.5,.12,1),(2.25+sw,.2,0),(3.25+sw,.12,1)) if bar%4<2 else ((.5,.12,1),(1.25+sw,.2,0),(2,.12,0),(2.75+sw,.12,1),(3.5,.2,0))
        if full or brk:
            for o,d,v in pat:
                n=int((d+.06)*M.b*2*SR);x=sum(supersaw(m+(12 if v else 0),n,.08,5) for m in ch)/2.4;y=svf(x,(900 if v else 650)+2400*np.exp(-T(n)/.05),1.8)*env(n,.003,.07,.1,.02);M.add('chop',y,b+o,.36*(.7 if brk else 1),.4*(-1)**(bar+int(o)))
        if bar%8==7:
            for i in range(6):M.add('snare',gh,b+2.5+i*.25,.2+.08*i)
        # 위급 층: 16분 맥박과 사이렌처럼 오르내리는 톱니
        for i in range(16):
            m=ch[(i*5+bar)%4]+12;M.add('x_arp',pl(m,.14,2600*(1+.3*(i%4==0)),.05,1.8,3,.08,.002),b+i*.25+(sw if i%2 else 0),.5 if i%4 else .7,.5*(-1)**i)
        if bar%2==0:n=int(8*M.b*SR);t=T(n);x=saw(hz(ch[0]+12+1.*np.sin(2*np.pi*t/(4*M.b))),n)*.5;M.add('x_siren',svf(x,900+500*np.sin(2*np.pi*t/(4*M.b)),3.,'bp'),b,.4)
        for i in range(4):M.add('x_tom',kick(74-4*i,150,.2,.2,2,.07),b+(.5,1.25,2.75,3.5)[i],.6)
    lead(M,'lead',[(48,1.5,75),(49.75,1,72),(51,1,70),(52,3,67),(56,1.5,72),(57.75,1,74),(59,1,75),(60,3,70),(64,1.5,70),(65.75,1,67),(67,1,65),(68,3,63),(72,2,65),(74,2,64),(76,3,60),(112,1.5,75),(113.75,1,79),(115,1,77),(116,3,72),(120,1.5,72),(121.75,1,75),(123,1,74),(124,3,70),(128,1.5,75),(129.75,1,72),(131,1,70),(132,4,67),(136,2,70),(138,2,68),(140,3,64),(144,1.5,79),(145.75,1,77),(147,1,75),(148,4,72),(152,4,74),(156,4,70),(160,4,67),(168,6,64)],.28,det=.08,cut=2700,glide=.05)
    swells(M,(32,96),.35);[crash(M,b,.26) for b in(0,32,96,128)];M.tr['chop']=delay(M.tr['chop'],.75*M.b,.42,.32);M.tr['lead']=delay(M.tr['lead'],.75*M.b,.4,.3)
    done(M,'gate',{'kick':1.,'snare':.8,'hat':.6,'rim':.5,'bass':.62,'sub':.85,'pad':.55,'chop':.62,'lead':.5,'fx':.5},K,{'pad':.6,'bass':.35,'sub':.5,'chop':.35,'x_arp':.4,'x_siren':.5},{'pad':(HALL,.6),'chop':(PLATE,.3),'lead':(PLATE,.4),'x_siren':(HALL,.4)})
def platform(): # 승강장: 쇳소리 섞인 창고 테크노. 뒤로 갈수록 열차가 다가오는 느낌
    M=Mix(132,48);K=[];kd=kick(47,230,.36,.9,3.2,.14);cl=rev(snare(240,.20,8200,.07,.25),PLATE,.45);oh=hat(.17,.055,7600);hh=hat(.045,.012,9000);rail=[metal(.4,f,.07) for f in(300,300,410,300)]
    A=[[38,38,50,38,41,38,39,50,38,38,53,38,44,38,39,36],[38,50,38,38,45,38,38,46,38,50,38,41,38,38,48,39],[38,38,38,50,38,38,53,38,38,51,38,38,50,38,44,45]];on=[1,0,1,1,1,0,1,1,1,1,1,0,1,1,0,1];acc=[1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1]
    for bar in range(48):
        b=bar*4;sec=bar//8;brk=(sec==2 and bar%8<4) or (sec==4 and bar%8<2);acid=A[(sec//2)%3];low=26 if bar%8<6 else 27
        if not brk:
            for k in range(4):K.append(b+k);M.add('kick',kd,b+k,1.)
            if bar%4==3:K.append(b+3.75);M.add('kick',kd,b+3.75,.7)
            for i in range(4):M.add('hat',oh,b+i+.5,.34,.1)
            for i in range(16):M.add('hat',hh,b+i*.25,(.10,.20,.12,.26)[i%4],.35*(-1)**i)
            if sec:[M.add('clap',cl,b+s,.5) for s in(1,3)]
        for i in range(16):
            if i%4==0:continue
            n=int(.13*SR);x=sub(low,.13)*(.5+.18*(i%4));M.add('rumble',x+.25*bw(dist(x,6),[80,260],'band'),b+i*.25,.75 if not brk else .3)
        if bar>=4 and sec!=3:
            for i in range(16):
                if not on[(i+sec)%16]:continue
                l=.25*M.b*(1.5 if acc[i] else .85);n=int(l*SR);t=T(n);c=260+(420+330*sec+600*(bar%8)/8)*(1.6 if acc[i] else 1);nx=acid[(i+1)%16];f=acid[i]+(nx-acid[i])*np.clip((t-l*.75)/(l*.25),0,1)*acc[i];x=svf(saw(hz(f),n)*.6,130+c*np.exp(-t/(.09 if acc[i] else .05)),7.);x=dist(x,3.4)*np.minimum(t/.002,1)*np.clip((l-t)/.012,0,1);M.add('acid',x,b+i*.25,.34*(1.15 if acc[i] else .85),.12*(-1)**i)
        if sec==3: # 가운데 대목은 산성 저음 대신 덜컹거리는 선로 박자
            for i,o in enumerate((0,.5,.75,1.5,2,2.5,2.75,3.5)):M.add('metal',rail[i%4],b+o,.34,.5*(-1)**i)
            n=int(3.6*M.b*SR);t=T(n);M.add('stab',dist(svf(sum(supersaw(m,n,.2,7) for m in(38,45,50))/2,300+900*np.sin(np.pi*t/t[-1])**2,1.4),2)*env(n,.05,2,.5,.2),b,.4)
        for o,f0,g0 in(((1.75,310,.20),(3.25,470,.13)) if bar%2 else ((.75,265,.16),(2.75,390,.18))):M.add('metal',metal(.5,f0,.10),b+o,g0,.5 if o<2 else -.5)
        if bar%2==0:ch=(50,57,62,65) if bar%8<6 else (51,58,62,67);pad(M,'pad',ch,b,8,.42,300,1000+260*sec,.22,7,.06,bar*.1)
        if sec in(2,5) and bar%4==0:
            n=int(1.3*SR);x=sum(supersaw(m,n,.2,7) for m in(50,51,57,62,63))/2.4;M.add('stab',svf(x,5200*np.exp(-T(n)/.35)+260,1.1)*env(n,.004,.5,0,.1),b,.55)
        for i in range(16):M.add('x_drive',growl(low+12+(12 if i%8 in(3,6) else 0),.25*M.b*.9,(700,420,1300,520)[i%4],1.5,2.,0,4.5,.5),b+i*.25,.5 if i%4 else .1)
        for o in(0,2) if bar%2==0 else (0,1.5,3):n=int(1.1*M.b*SR);x=sum(supersaw(m,n,.25,7) for m in(62,63,69))/2;M.add('x_horn',dist(svf(x,700+2200*np.exp(-T(n)/.2),1.3),2.)*env(n,.01,.3,.2,.1),b+o,.42)
        if bar%4==3:[M.add('x_roll',snare(230+12*i,.12,7000,.04,.4),b+2+i*.25,.2+.05*i) for i in range(8)]
    lead(M,'lead',[(64,6,62),(70,2,63),(72,8,57),(80,6,62),(86,2,65),(88,4,63),(92,4,58),(96,4,57),(100,4,58),(104,8,50),(112,4,62),(116,4,63),(120,8,65),(136,3,69),(139,1,70),(140,4,65),(144,3,67),(147,1,65),(148,4,63),(152,3,69),(155,1,72),(156,4,74),(160,3,75),(163,1,74),(164,4,70),(168,3,69),(171,1,67),(172,4,65),(176,8,63),(184,7,58)],.30,det=.18,cut=2500,glide=.14,vib=4.2)
    swells(M,(32,80,136,160),.42);[crash(M,b,.30) for b in(0,32,80,96,136,160)];M.tr['acid']=delay(M.tr['acid'],.75*M.b,.35,.18);M.tr['lead']=delay(M.tr['lead'],1.5*M.b,.4,.3)
    done(M,'platform',{'kick':1.,'clap':.7,'hat':.58,'rumble':.8,'acid':.58,'metal':.7,'pad':.7,'stab':.6,'lead':.55,'fx':.55,'x_drive':.7,'x_horn':.6},K,{'pad':.7,'rumble':.75,'acid':.3,'stab':.4,'lead':.4,'x_drive':.6,'x_horn':.4},{'pad':(HALL,.7),'lead':(HALL,.5),'metal':(PLATE,.6),'stab':(HALL,.5),'acid':(ROOM,.12),'x_horn':(PLATE,.35)})
def tunnel(): # 선로 터널: 다섯 박자로 절뚝이는 어두운 산업음. 심장 소리와 쇠 두드림, 멀리서 우는 저음
    M=Mix(100,28,5);K=[];R=[25,25,28,24,25,25,21,20];cl=[clank(f) for f in(190,240,160,310)];kd=kick(40,150,.5,.4,3.6,.22);hh=hat(.05,.014,6800);sc=bw(rng.standard_normal((2,int(.5*SR))),[1200,4200],'band')*np.sin(np.pi*T(int(.5*SR))/.5)**2
    for bar in range(28):
        b=bar*5;sec=bar//7;root=R[(bar//2)%8]+12
        if sec:
            for k in(0,2.5) if bar%2==0 else (0,2.5,4.25):K.append(b+k);M.add('kick',kd,b+k,1.)
        else:M.add('heart',heart(),b,.9);M.add('heart',heart(),b+2.5,.6)
        for i,o in enumerate((1,1.75,3.5,4.5) if bar%2==0 else (.75,2,3,3.75,4.5)):M.add('clank',cl[(i+bar)%4],b+o,(.5,.28,.55,.3,.38)[i]*(.6 if sec==0 else 1),(-.6,.5,-.25,.6,0)[i])
        if sec>=1:
            for i in range(10):M.add('hat',hh,b+i*.5,(.3,.14)[i%2],.4*(-1)**i)
            M.add('scrape',sc,b+2,.4,-.4)
        n=int(5.2*M.b*SR);t=T(n);x=saw(hz(root+.05*np.sin(2*np.pi*.3*t)),n)+saw(hz(root+7.04),n,.4)*.5+saw(hz(root+.11),n,.2);w=.5-.5*np.cos(2*np.pi*t/(2.5*M.b));y=dist(svf(x*.4,130+(260+160*sec)*w,3.2),3.)*np.minimum(t/.1,1)*np.clip((n/SR-t)/.2,0,1);M.add('drone',y,b,.5);M.add('sub',sub(root-12 if root>36 else root,4.9*M.b),b,.55)
        if bar%2==0:ch=(root+24,root+27,root+31,root+32) if bar%4==0 else (root+24,root+26,root+31,root+35);pad(M,'pad',ch,b,10,.4,240,620+170*sec,.26,7,.05,bar*.2)
        if sec>=2:
            for i,(o,iv) in enumerate(((0,0),(.5,0),(1.25,3),(2,0),(2.5,1),(3.25,0),(4,-2),(4.5,0))):M.add('bass',growl(root+12+iv,.42*M.b,420+180*(i%3),1.4,2.6,0,4.2,.5),b+o,.36)
        if bar%4==3:l=3*M.b;n=int(l*SR);x=sum(supersaw(m,n,.4,7) for m in(root+36,root+37,root+42))/2;M.add('cry',svf(x,500+1400*(T(n)/l)**2,3.,'bp')*(T(n)/l)**2,b+2,.6)
        for i in range(20): # 위급 층: 재촉하는 시계 같은 톱니 맥박과 큰북
            M.add('x_pulse',pl(root+24+(0,0,1,0,3)[i%5],.12,1700+500*(i%5==0),.045,2.2,3,.06,.002),b+i*.25,.62 if i%5==0 else .42,.3*(-1)**i)
        for o,g in((0,1),(.75,.6),(1.5,.8),(2.5,1),(3.25,.6),(4,.8),(4.5,.7)):M.add('x_drum',kick(58,140,.3,.3,2.6,.11),b+o,g*.8)
        if bar%2:n=int(2.4*M.b*SR);t=T(n);M.add('x_wail',svf(saw(hz(root+36+2*t/t[-1]),n),1300,3.,'bp')*np.sin(np.pi*t/t[-1]),b+2.5,.5)
    lead(M,'lead',[(35,5,61),(40,5,64),(45,5,62),(50,4.5,59),(70,3,61),(73,2,64),(75,5,68),(80,3,67),(83,2,64),(85,5,60),(105,2.5,68),(107.5,2.5,71),(110,5,73),(115,2.5,72),(117.5,2.5,68),(120,5,64),(125,5,63),(130,8,61)],.28,det=.15,cut=1700,glide=.18,vib=4.)
    swells(M,(35,70,105),.4);[crash(M,b,.26) for b in(35,70,105)];M.tr['clank']=delay(M.tr['clank'],1.25*M.b,.45,.3);M.tr['lead']=delay(M.tr['lead'],1.25*M.b,.45,.35)
    done(M,'tunnel',{'kick':1.,'heart':1.,'clank':.6,'hat':.5,'scrape':.35,'drone':.62,'sub':.7,'pad':.6,'bass':.55,'cry':.45,'lead':.55,'fx':.5},K,{'drone':.55,'sub':.6,'pad':.5,'bass':.4},{'clank':(HALL,.45),'pad':(HALL,.8),'lead':(HALL,.6),'cry':(HALL,.8),'heart':(ROOM,.3),'x_wail':(HALL,.6),'scrape':(PLATE,.5)},target=-14.5)
def rage(): # 여왕 격노: 두 배로 쪼개지는 드럼앤베이스와 합창
    M=Mix(174,64);K=[];C=[(28,(52,59,64,67)),(29,(53,57,65,69)),(26,(50,57,62,65)),(23,(51,54,59,66))];kd=kick(50,240,.24,.9,2.9,.085);sn=rev(snare(200,.24,9500,.08,.9),PLATE,.3);gh=snare(230,.08,7000,.026,.4);hh=hat(.04,.011,8800);rd=hat(.18,.06,6400)
    for bar in range(64):
        b=bar*4;sec=bar//8;root,ch=C[(bar//2)%4];half=sec==4
        if half:
            K.append(b);M.add('kick',kd,b,1.);M.add('snare',sn,b+2,.9);[M.add('tom',kick(f,f*2.2,.3,.2,1.9,.12),b+o,.5,p) for o,f,p in((.75,92,-.5),(1.25,78,-.2),(3,64,.3),(3.5,56,.5))]
        else:
            for k in((0,2.5) if bar%2==0 else (0,.75,2.5)):K.append(b+k);M.add('kick',kd,b+k,1.)
            for s in(1,3):M.add('snare',sn,b+s,.8)
            for o in(1.75,2.25,3.75) if bar%2 else (1.5,3.25):M.add('snare',gh,b+o,.28)
            for i in range(8):M.add('hat',hh,b+i*.5,(.4,.24)[i%2],.3*(-1)**i)
            if sec>=2:[M.add('hat',rd,b+i,.2,.35) for i in range(4)]
        if bar%8==7:[M.add('snare',gh,b+2+i*.25,.2+.07*i) for i in range(8)]
        P=((0,.5,0),(.5,.25,0),(.75,.5,12),(1.5,.5,0),(2,.25,1),(2.25,.5,0),(3,.25,-2),(3.25,.6,3)) if bar%4<2 else ((0,.75,0),(1,.25,12),(1.25,.25,0),(1.5,.75,-1),(2.5,.25,0),(2.75,1.1,0))
        for j,(o,d,iv) in enumerate(P):M.add('bass',growl(root+12+iv,d*M.b*.96,(520,900,1500,620)[(j+sec)%4]*(1+.12*sec),1.7,2.6,(0,0,4,0,0,2)[j%6]/M.b/2 if sec%2 else 0,5.,.7),b+o,.48);M.add('sub',sub(root+(12 if root<26 else 0),d*M.b),b+o,.55)
        if bar%2==0:n=int((8*M.b+.3)*SR);x=sum(supersaw(m+12,n,.2,7) for m in ch)/2.2;y=svf(x,620,5.,'bp')+svf(x,1080,6.,'bp')*.7+svf(x,2500,7.,'bp')*.32;t=T(n);M.add('choir',y*np.minimum(t/.15,1)*np.clip((n/SR-t)/.3,0,1),b,.42)
        if sec in(1,3,5,6,7):
            for o,d in(((0,.6),(1.5,.4),(3,.8)) if bar%2==0 else ((.5,.4),(2,1.4))):n=int((d*M.b+.08)*SR);x=sum(supersaw(m,n,.14,7)+.4*supersaw(m-12,n,.1,5) for m in ch)/2.6;M.add('brass',dist(svf(x,900+5200*np.exp(-T(n)/.12),1.1),1.8)*env(n,.004,.4,.3,.05),b+o,.40)
        for i in range(16):M.add('x_saw',pl(ch[(i*3+bar)%4]+12+(12 if i%4==2 else 0),.1,4200,.045,1.6,5,.1,.002),b+i*.25,.5,.5*(-1)**i)
        for o in(0,1,2,3):M.add('x_hit',kick(60,260,.2,.8,3,.07),b+o,.5)
        if bar%4==0:n=int(4*M.b*SR);t=T(n);M.add('x_alarm',svf(saw(hz(76+np.sign(np.sin(2*np.pi*t/(M.b)))*.5),n),1900,2.5,'bp')*np.clip((t[-1]-t)/.2,0,1),b,.35)
    m1=[(0,2,76),(2,1,77),(3,1,76),(4,3,72),(7,1,71),(8,2,74),(10,1,72),(11,1,69),(12,4,71)];m2=[(0,3,79),(3,1,77),(4,2,76),(6,2,72),(8,3,77),(11,1,76),(12,2,74),(14,2,78)]
    for s,mel,g,u in((64,m1,.30,0),(80,m2,.30,0),(96,m1,.32,0),(112,m2,.34,0),(128,[(0,8,64),(8,7,65)],.3,0),(144,[(0,8,62),(8,7,59)],.3,0),(160,m1,.34,0),(176,m2,.36,0),(192,m1,.36,0),(208,m2,.36,0),(224,m1,.38,3),(240,m2,.38,0)):lead(M,'lead',[(s+a,d,m+(0 if u==0 else 0)) for a,d,m in mel],g,det=.14,cut=4600,glide=.04)
    swells(M,(32,64,128,160,224),.45);[crash(M,b,.34) for b in(0,32,64,96,128,160,192,224)];M.tr['lead']=delay(M.tr['lead'],1.5*M.b,.4,.28)
    done(M,'rage',{'kick':1.,'snare':.9,'hat':.6,'tom':.7,'bass':.60,'sub':.8,'choir':.6,'brass':.5,'lead':.56,'fx':.55},K,{'bass':.5,'sub':.6,'choir':.5,'brass':.3,'lead':.25,'x_saw':.3},{'choir':(HALL,.8),'brass':(PLATE,.35),'lead':(PLATE,.4),'tom':(ROOM,.4)})
def pro(): # 무너진 선로: 북 없이 우는 쇠와 낮은 저음. 로그가 뜨면 x_ 층으로 처음 박자가 들어와요
    M=Mix(92,28);R=[26,26,24,27,26,29,22];n0=M.n;K=[0,2]
    for i in range(7):
        b=i*16;root=R[i]+12;n=int((16*M.b+.8)*SR);t=T(n);x=sum(saw(hz(root+d+.05*np.sin(2*np.pi*(.07+.03*j)*t)),n) for j,d in enumerate((0,.09,7.03)))*.3;y=dist(svf(x,120+180*(.5-.5*np.cos(2*np.pi*t/(8*M.b))),2.4),2.)*np.minimum(t/.8,1)*np.clip((n/SR-t)/.8,0,1);M.add('drone',y,b,.6);M.add('sub',sub(root-12 if root>37 else root,15.6*M.b),b,.4)
        for o,f0,f1,g in((3,310,262,.5),(9.5,205,233,.42),(13,415,370,.3)): # 휘며 우는 쇠
            l=4.2;m=int(l*SR);q=T(m);f=f0*(f1/f0)**(q/l)*(1+.012*np.sin(2*np.pi*5.1*q)*(q/l));ph=2*np.pi*np.cumsum(f)/SR;z=sum(np.sin(ph*r+k)*a for k,(r,a) in enumerate(((1,1),(1.51,.6),(2.32,.35),(3.17,.2))));z=bw(dist(z*.7*(1+.5*bw(rng.standard_normal(m),14,'low')*8),1.6),[160,2400],'band')*np.sin(np.pi*q/l)**1.6;M.add('groan',z,b+o+(i%3)*.5,g,(-.6,.5,.1)[(i+int(o))%3])
        for k in range(5):M.add('grit',bw(rng.standard_normal((2,int(.5*SR))),[700,5200],'band')*np.exp(-T(int(.5*SR))/(.05+.1*rng.random())),b+16*rng.random(),.14+.12*rng.random())
        pad(M,'pad',(root+12,root+15,root+19,root+22),b,16,.35,220,520+60*i,.2,7,.04,i*.2)
    kd=kick(42,170,.45,.4,3.,.2);sn=rev(snare(168,.34,6200,.13,1.),ROOM,.5);hh=hat(.05,.014,7200)
    for bar in range(28):
        b=bar*4;root=R[bar//4]+12
        for k in(0,2.75) if bar%2==0 else (0,1.5,2.75):M.add('x_kick',kd,b+k,.95)
        M.add('x_snare',sn,b+2,.8)
        for i in range(16):
            if i%4!=1:M.add('x_hat',hh,b+i*.25,(.4,.2,.34,.24)[i%4],.3*(-1)**i)
        for o,d,iv in((0,.7,0),(1,.4,0),(1.5,.4,12),(2.75,.5,-2 if bar%2 else 3),(3.5,.4,0)):M.add('x_bass',growl(root+iv,d*M.b,620+200*(bar%3),1.6,2.4,0,4.4,.6),b+o,.6)
    lead(M,'lead',[(32,6,62),(38,4,65),(48,7,57),(64,5,60),(69,3,63),(72,6,62),(88,5,65),(93,3,62),(96,8,58)],.24,det=.08,cut=1200,glide=.2,vib=4.)
    done(M,'pro',{'drone':.8,'sub':.6,'groan':.6,'grit':.4,'pad':.55,'lead':.5,'x_kick':1.,'x_snare':.75,'x_hat':.45,'x_bass':.5},[],{},{'groan':(HALL,.9),'pad':(HALL,.8),'lead':(HALL,.7),'grit':(HALL,.5)},target=-17.,xt=-15.)
if __name__=='__main__':
    import time
    for k in sys.argv[1:]:t=time.time();globals()[k]();print(k,'걸린 시간',round(time.time()-t))
