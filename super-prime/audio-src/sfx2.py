# 효과음 2: 바닥, 무기, 적, 전장, 돌발 발동마다 다른 소리. 종소리처럼 울리는 높은 음은 쓰지 않아요
import subprocess,sys
from synth import *
from music2 import pl,clank,heart
O='/root/tac/audio/';HALL=ir(2.0,4800,.015);PL=ir(.8,7000,.006);TUN=ir(1.4,3200,.02)
N=lambda l:int(l*SR);st=lambda x:np.stack([x,x]) if x.ndim==1 else x
def fin(name,x,peak=.7,kb=64):
    x=bw(st(x),45,'high');n=x.shape[1];k=min(n,N(.03));x[:,-k:]*=np.linspace(1,0,k);e=np.abs(x).max(0);i=np.nonzero(e>e.max()*.012)[0][-1];x=x[:,:min(n,i+N(.03))];x[:,-N(.01):]*=np.linspace(1,0,N(.01));x=x/np.abs(x).max()*peak
    subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar','44100','-ac','1','-i','-','-c:a','libmp3lame','-b:a',f'{kb}k',O+name+'.mp3'],input=x.mean(0).astype('<f4').tobytes(),check=True);print(name,round(x.shape[1]/SR,2),end=' | ')
def put(l,*parts):
    o=np.zeros((2,N(l)))
    for x,at,g in parts:x=st(x);i=N(at);k=min(x.shape[1],o.shape[1]-i);o[:,i:i+k]+=x[:,:k]*g
    return o
def tail(x,h,m,extra):return rev(np.pad(st(x),((0,0),(0,N(extra)))),h,m)
def noise(l,lo,hi,dec,a=.0005):n=N(l);t=T(n);return bw(rng.standard_normal((2,n)),[lo,hi],'band')*np.exp(-t/dec)*np.minimum(t/a,1)
def sweep(f0,f1,l,dec,shape=1.):n=N(l);u=T(n)/l;return np.sin(2*np.pi*np.cumsum(f0*(f1/f0)**(u**shape))/SR)*np.exp(-T(n)/dec)
def whoosh(l,f0,f1,q=1.2,c=.4):n=N(l);u=T(n)/l;return svf(rng.standard_normal((2,n)),f0*(f1/f0)**u,q,'bp')*np.sin(np.pi*np.where(u<c,u/c*.5,.5+(u-c)/(1-c)*.5))**1.5
def debris(l,n,lo=300,hi=3800,first=.0):
    o=np.zeros((2,N(l)))
    for i in range(n):
        at=first+(l-.2-first)*rng.random()**1.6;d=.012+.05*rng.random();o+=put(l,(noise(min(.18,d*5),lo*(1+rng.random()),hi*(.5+rng.random()),d),at,(1-at/l)*(.3+.7*rng.random())),(kick(70+90*rng.random(),200,.1,.2,1.5,.03),at,.5*(1-at/l)))
    return o
def voicey(l,f0,f1,fm1,fm2,rough=0,nz=.3): # 짐승 소리: 톱니에 입 모양 울림
    n=N(l);u=T(n)/l;f=f0+(f1-f0)*u+f0*.04*bw(rng.standard_normal(n),30,'low')*20;x=saw(f,n)+nz*rng.standard_normal(n);x*=1-rough*(.5+.5*np.sign(np.sin(2*np.pi*(38+20*u)*T(n))));y=svf(x,fm1[0]+(fm1[1]-fm1[0])*u,5.,'bp')+.7*svf(x,fm2[0]+(fm2[1]-fm2[0])*u,6.,'bp');return dist(y,2.4)*np.minimum(T(n)/.02,1)*np.clip((l-T(n))/(l*.4),0,1)
G={}
def sec(f):G[f.__name__]=f;return f
@sec
def steps():
    for i in(1,2):
        fin(f'st_t{i}',put(.12,(noise(.09,140,1700,.016),0,1),(noise(.04,2400,7000,.006),.004,.35+.1*i)),.30)
        q=N(.22);bub=np.sin(2*np.pi*np.cumsum(np.linspace(260+80*i,760,N(.05)))/SR)*np.hanning(N(.05));fin(f'st_w{i}',put(.30,(noise(.22,600,5200,.05,.006),0,.8),(noise(.12,150,900,.03),0,.8),(bub,.05,.4),(bub,.10+.03*i,.25)),.42)
        fin(f'st_r{i}',put(.22,(clank(330+70*i,.2)*np.exp(-T(N(.2))/.05),0,.7),(noise(.06,200,2400,.014),0,.8)),.34)
        fin(f'st_g{i}',put(.2,*[(noise(.05,900,6500,.008),.0+.02*k*rng.random()*2,.5) for k in range(6)]),.30)
    fin('st_b1',put(.22,(noise(.2,300,2200,.05,.02)*(.5+.5*np.sign(np.sin(2*np.pi*55*T(N(.2))))),0,1)),.32)
@sec
def weapons():
    for i in(1,2,3):
        fin(f'h_bar{i}',tail(put(.26,(kick(62+8*i,380+60*i,.18,.9,3.4,.05),0,.9),(clank(210+45*i,.24)*np.exp(-T(N(.24))/.045),.002,.55),(noise(.1,500,5200,.022),0,.7)),PL,.2,.1),.72)
        fin(f'h_fang{i}',tail(put(.26,(whoosh(.06,2500,7000,1.6,.7),0,.6),(noise(.13,240,1700,.035),.03,1),(kick(80,240,.1,.2,2.2,.03),.03,.8),(noise(.16,700,2600,.05,.02),.06,.35)),PL,.18,.1),.68)
    for i in(1,2):fin(f'h_wrench{i}',tail(put(.4,(clank(420+130*i,.38)*np.exp(-T(N(.38))/.08),0,.8),(kick(90,420,.12,.7,3,.035),0,.7)),PL,.25,.15),.62)
    fin('throw',put(.3,(whoosh(.24,700,2600,2.,.5)*(.6+.4*np.sin(2*np.pi*19*T(N(.24)))),0,1)),.4)
    fin('pop',tail(put(.5,(kick(60,500,.2,1.2,3.6,.05),0,1),(noise(.4,900,9000,.09),0,.6)),PL,.3,.2),.7)
    fin('push1',tail(put(.4,(whoosh(.26,260,2600,1.1,.35),0,1),(kick(50,150,.24,0,1.8,.09),.10,.8)),PL,.2,.1),.6)
@sec
def foes():
    for i in(1,2):
        n=N(.34);cl=sum((put(.34,(noise(.012,2200,9000,.004),.02*k+.004*rng.random(),.8-.05*k),) for k in range(9+3*i)),np.zeros((2,n)));fin(f'sp_cry{i}',put(.36,(voicey(.26,520+90*i,300,(1400,900),(3200,2300),.3,.7),0,.7),(cl,0,.6)),.5)
        fin(f'wr_cry{i}',tail(put(.6,(voicey(.5,170-20*i,105,(600,380),(1300,900),0,1.4),0,.9),(whoosh(.5,2400,500,2.,.3),0,.4)),HALL,.6,.5),.5)
    fin('br_cry1',tail(put(.9,(voicey(.8,64,44,(420,260),(980,600),.8,.8),0,1),(clank(120,.7),0,.4)),TUN,.5,.4),.75)
    n=N(.32);fin('tl_spider',put(.36,(sum((put(.34,(noise(.014,1500,7000,.005),.30*(1-.86**k),.35+.05*k),) for k in range(13)),np.zeros((2,n+N(.02)))),0,1),(whoosh(.3,900,3600,2.5,.9),0,.5)),.5)
    fin('tl_wraith',tail(put(.5,(svf(sum(saw(f,N(.42)) for f in(92,97.5,138)),np.linspace(240,1300,N(.42)),4.)*np.linspace(0,1,N(.42))**1.4,0,.6),(whoosh(.42,300,1800,3.,.95),0,.6)),HALL,.4,.2),.5)
    fin('tl_brute',tail(put(.7,(voicey(.5,48,70,(260,520),(700,1200),.7,.5),0,1),(clank(95,.6),.1,.6)),TUN,.4,.3),.7)
    fin('bite',put(.3,(whoosh(.09,4200,1200,1.5,.5),0,.7),(noise(.1,350,3000,.02),.07,1),(noise(.06,1800,8000,.01),.075,.7)),.6)
@sec
def place():
    fin('dust',tail(put(.9,(debris(.8,9,900,6500),0,.7),(whoosh(.8,300,900,1.,.3),0,.25)),TUN,.35,.3),.42)
    fin('crumble',tail(put(1.5,(kick(32,150,.9,1.,3.8,.3),.03,1.1),(noise(.9,70,1400,.22),.0,.9),(debris(1.4,26,200,3200),.05,.8)),TUN,.45,.5),.9,72)
    fin('panel',tail(put(.7,(clank(260,.25)*np.exp(-T(N(.25))/.05),0,.7),(svf(sum(saw(f,N(.5)) for f in(98,98.6,147)),np.linspace(180,1500,N(.5)),1.6)*np.clip((.5-T(N(.5)))/.2,0,1)*np.minimum(T(N(.5))/.05,1),.10,.55)),PL,.25,.2),.62)
    fin('jam',tail(put(1.0,(dist(debris(.6,14,1200,9000),3),0,.6),(svf(saw(np.where((T(N(.7))*26).astype(int)%3==0,40.,92.),N(.7)),1700,1.8)*np.exp(-T(N(.7))/.3),0,.6),(clank(150,.6),.2,.7)),TUN,.4,.3),.78)
    fin('shutter',tail(put(2.0,(sum((put(1.3,(clank(150+(k%3)*25,.09),.085*k,.4+.03*k),) for k in range(13)),np.zeros((2,N(1.3)))),0,.7),(noise(1.2,90,900,2.),0,.25),(kick(34,170,1.,1.,4.,.32),1.18,1.2),(clank(110,.7),1.18,.9)),HALL,.4,.6),.88,72)
    n=N(2.6);t=T(n);u=t/2.6;roll=bw(rng.standard_normal((2,n)),[50,700],'band')*(.2+u**1.4)*(.7+.3*np.sin(2*np.pi*(5+9*u)*t));sq=svf(st(saw(740*(1-.12*u)*(1+.01*np.sin(2*np.pi*31*t)),n)+rng.standard_normal(n)*.6),1900-500*u,7.,'bp')*np.clip((u-.35)/.4,0,1)*np.clip((1-u)/.1,0,1)
    fin('train',tail(put(3.6,(roll*np.clip((1-u)/.03,0,1),0,1.1),(sq,0,.34),(kick(30,190,1.2,1.2,4.4,.4),2.5,1.4),(clank(90,1.),2.5,1.),(debris(1.,18),2.55,.7)),TUN,.4,.5),.95,80)
    fin('webgrow',tail(put(.8,(noise(.7,400,2600,.4,.1)*(.35+.65*np.abs(np.sin(2*np.pi*23*T(N(.7)))**3)),0,1),(whoosh(.7,500,1600,2.4,.7),0,.4)),TUN,.3,.2),.45)
    fin('hatch',tail(put(.8,(noise(.2,250,2200,.05),0,1),(noise(.4,900,4200,.10,.03),.08,.5),(voicey(.4,430,640,(900,1500),(2600,3300),.3,.6),.22,.6)),TUN,.3,.3),.62)
    fin('siren',tail(put(1.8,(svf(dist(saw(330+130*np.sin(2*np.pi*.62*T(N(1.7))-1.57),N(1.7)),1.6),1500,1.2)*np.minimum(T(N(1.7))/.1,1)*np.clip((1.7-T(N(1.7)))/.4,0,1),0,.6)),HALL,.5,.5),.5)
    fin('scream',tail(put(2.2,(voicey(1.7,520,820,(1200,1700),(2700,3400),.15,.5),0,.8),(voicey(1.7,260,190,(700,500),(1500,1100),.5,.6),.05,.7)),HALL,.8,.8),.8,72)
@sec
def lucky(): # 돌발 발동: 종류마다 다른 짧은 신호. 화음은 낮은 톱니로만
    def brass(ms,l,c=2600,dec=.18):n=N(l);return dist(svf(sum(supersaw(m,n,.1,5) for m in ms)/2.2,300+c*np.exp(-T(n)/dec),1.2),1.8)*env(n,.004,l*.4,.15,.05)
    fin('pr_assist',tail(put(.8,(whoosh(.16,500,4600,1.4,.8),0,.8),(brass((45,52,57),.42),.13,.8),(kick(52,240,.3,.8,3,.1),.13,1)),PL,.3,.25),.8)
    fin('pr_cover',tail(put(.8,(clank(170,.5),.05,.9),(kick(44,200,.4,.9,3.4,.14),.05,1),(brass((38,45,50),.5,1300,.25),.05,.6)),PL,.35,.25),.85)
    fin('pr_dodge',tail(put(.7,(whoosh(.22,5200,420,1.1,.2),0,1),(whoosh(.18,600,4800,1.6,.8),.2,.8),(brass((50,57,64),.26,3200,.08),.30,.5)),PL,.35,.25),.72)
    a=[(pl(m,.16,2600,.06,1.4,5,.1),.07*i,.5+.12*i) for i,m in enumerate((45,52,57,62,64))];fin('pr_item',tail(put(.9,*a,(kick(60,200,.2,.2,2,.07),.28,.7),(noise(.3,3000,11000,.08),.28,.25)),PL,.35,.3),.7)
    fin('pr_pick',tail(put(.5,(pl(57,.12,2800,.05,1.4,5,.1),0,.6),(pl(64,.2,3200,.08,1.4,5,.1),.07,.7),(kick(70,200,.12,.2,2,.05),.07,.6)),PL,.25,.15),.6)
    n=N(1.0);t=T(n);fin('pr_log',tail(put(1.3,(svf(st(rng.standard_normal(n))*(np.sin(2*np.pi*70*t)>.2),900+2400*t,3.,'bp')*np.exp(-t/.4),0,.35),(brass((38,45,50,57),.9,3800,.35),.10,.9),(kick(36,210,.7,.9,3.4,.25),.10,1.1)),HALL,.45,.4),.9)
    fin('pr_heal',tail(put(.9,(sum((put(.6,(noise(.03,1200,5200,.010),.055*k,.5),) for k in range(7)),np.zeros((2,N(.6)))),0,.6),(svf(sum(supersaw(m,N(.7),.08,5) for m in(50,57,62,66))/2.6,np.linspace(300,2200,N(.7)),1.)*np.sin(np.pi*T(N(.7))/.7),.1,.7)),PL,.35,.25),.62)
    fin('pr_ready',tail(put(.5,(kick(58,150,.2,0,1.6,.07),0,.8),(pl(50,.3,1900,.12,1.6,5,.12),0,.7),(pl(56,.3,1900,.12,1.6,5,.12),0,.6)),PL,.2,.1),.62)
    c=[(brass(ms,l,3000,.3),at,g) for ms,l,at,g in(((45,52,57,61),.32,0,.7),((47,54,59,62),.32,.30,.75),((50,57,62,66,69),1.5,.60,1.))]
    fin('win',tail(put(2.6,*c,(kick(42,220,.5,.8,3,.2),.60,1.),(noise(1.2,4500,13000,.3),.60,.3),(snare(190,.2,7500,.07),.30,.5),(snare(190,.2,7500,.07),.45,.4)),HALL,.4,.6),.85,80)
    d=[(brass(ms,l,900,.6),at,g) for ms,l,at,g in(((38,41,45),.8,0,.8),((37,40,45),.8,.7,.8),((33,36,40),1.9,1.4,1.))];fin('lose',tail(put(3.4,*d,(kick(34,110,1.,.2,2.4,.4),1.4,1.)),HALL,.6,.6),.8,72)
if __name__=='__main__':
    for k in sys.argv[1:] or G:G[k]()
