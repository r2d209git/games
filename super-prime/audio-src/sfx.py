from synth import *
HALL=ir(2.2,5200,.015);PL=ir(.9,7500,.006)
N=lambda l:int(l*SR)
def st(x):return np.stack([x,x]) if x.ndim==1 else x
def fin(name,x,peak=.8,kb=80):
    x=st(x);x=bw(x,40,'high');n=x.shape[1];k=min(n,N(.02));x[:,-k:]*=np.linspace(1,0,k);x=x/np.abs(x).max()*peak;save(name,x,kb);print(name,round(n/SR,2),'초')
def whoosh(l,f0,f1,q=1.2,c=.4):
    n=N(l);u=T(n)/l;f=f0*(f1/f0)**u;x=svf(rng.standard_normal((2,n)),f,q,'bp');return x*np.sin(np.pi*np.clip(u/(2*c) if False else np.where(u<c,u/c*.5,.5+(u-c)/(1-c)*.5),0,1))**1.5
def tail(x,h,m,extra):
    x=st(x);x=np.pad(x,((0,0),(0,N(extra))));return rev(x,h,m)
def put(l,*parts):
    o=np.zeros((2,N(l)))
    for x,at,g in parts:x=st(x);i=N(at);k=min(x.shape[1],o.shape[1]-i);o[:,i:i+k]+=x[:,:k]*g
    return o
def noise(l,lo,hi,dec):n=N(l);return bw(rng.standard_normal((2,n)),[lo,hi],'band')*np.exp(-T(n)/dec)
fin('sw1',whoosh(.20,900,3800,1.6),.5);fin('sw2',whoosh(.20,3600,1000,1.6),.5);fin('sw3',put(.34,(whoosh(.30,420,4600,1.3,.55),0,1),(kick(40,90,.2,0,1.5,.08),.12,.35)),.6)
fin('hit',tail(put(.22,(kick(70,420,.16,.8,3.2,.05),0,.9),(noise(.14,500,5200,.028),0,.9),(noise(.1,180,700,.04),.004,.7)),PL,.22,.12),.72)
fin('heavy',tail(put(.42,(kick(44,330,.38,1.,3.6,.13),0,1),(noise(.22,300,6500,.05),0,.8),(metal(.25,190,.05),.004,.35)),PL,.32,.2),.85)
cr=put(.6,(kick(42,520,.45,1.2,4.5,.15),0,1),(noise(.3,900,9500,.06),0,.9),(metal(.4,260,.09),0,.5))
for i in range(9):cr+=put(.6,(noise(.05,1200+400*i,9000,.012),.02+.018*i+.01*rng.random(),.35*(1-i/10)))
fin('crit',tail(dist(cr,1.6),PL,.35,.3),.9)
fin('dodge',put(.30,(whoosh(.26,2600,500,1.1,.25),0,1),(noise(.08,3000,11000,.03),0,.25)),.5)
n=N(1.5);t=T(n);sh=sum(np.sin(2*np.pi*f*t*(1+.0006*np.sin(2*np.pi*4*t)))*np.exp(-t/d) for f,d in((1244,.5),(1864,.4),(2489,.3),(3322,.22)));sh=np.stack([sh,np.roll(sh,300)])*.18
fin('perfect',tail(put(1.3,(whoosh(.35,7000,220,.9,.12),0,.8),(np.sin(2*np.pi*np.cumsum(34+150*np.exp(-T(N(1.1))/.10))/SR)*np.exp(-T(N(1.1))/.35),.03,.95),(sh[:,:N(1.0)],.05,.35)),HALL,.4,.5),.85)
w=np.zeros((2,N(1.5)))
for i in range(13):
    f=520*2**(i/9);k=N(.35);q=T(k);w+=put(1.5,(bw(rng.standard_normal((2,k)),[1500,9000],'band')*np.exp(-q/.03)*.6+st(sum(np.sin(2*np.pi*f*r*q)*np.exp(-q/(.10/r)) for r in(1,2.76,5.4))*.25),.34+i*.026,.5))
fin('wave',tail(put(1.5,(whoosh(.40,180,5200,1.4,.92),0,.7),(kick(36,240,.7,.6,3.,.26),.34,1.1),(noise(.5,200,3000,.12),.34,.6),(w,0,.8)),HALL,.35,.5),.9)
fin('hurt',tail(put(.34,(kick(58,260,.28,.5,4.,.09),0,1),(noise(.2,200,2200,.05),0,.9),(svf(saw(110*np.exp(-T(N(.25))/.3),N(.25)),900,2.)*np.exp(-T(N(.25))/.07),0,.5)),PL,.2,.12),.8)
fin('kill',tail(put(.75,(whoosh(.6,240,3200,1.1,.2),0,.8),(svf(saw(np.linspace(150,48,N(.5)),N(.5)),np.linspace(1500,200,N(.5)),2.5)*np.exp(-T(N(.5))/.17),0,.6),(noise(.4,2500,9000,.12),.05,.3)),HALL,.4,.4),.65)
fin('core',put(.16,(st(np.sin(2*np.pi*np.cumsum(np.linspace(620,1500,N(.12)))/SR)*np.exp(-T(N(.12))/.03)),0,.6),(noise(.08,4000,12000,.015),0,.3)),.3,64)
fin('step',put(.10,(noise(.09,120,1500,.02),0,1),(noise(.05,2500,6000,.008),0,.3)),.28,64)
fin('tell',put(.30,(svf(sum(saw(f,N(.28)) for f in(174,184.6,261)),np.linspace(500,3200,N(.28)),3.)*np.linspace(.1,1,N(.28))**1.5,0,.5)),.42,64)
fin('orb',tail(put(.4,(st(np.sin(2*np.pi*np.cumsum(520*np.exp(-T(N(.35))/.12)+90)/SR+2*np.sin(2*np.pi*70*T(N(.35))))*np.exp(-T(N(.35))/.12)),0,.8),(noise(.2,600,4000,.05),0,.5)),PL,.3,.2),.55)
c=sum(supersaw(m,N(1.5),.12,7) for m in(53,60,65,68,72))/3;c=svf(c,300+6500*np.minimum(T(N(1.5))/.35,1)*np.exp(-np.maximum(T(N(1.5))-.35,0)/.5),1.1)*np.minimum(T(N(1.5))/.03,1)*np.clip((1.5-T(N(1.5)))/.6,0,1)
fin('level',tail(put(2.0,(riser(.36,300,9000),0,.5),(kick(38,260,.7,.8,2.8,.24),.35,1),(noise(.9,5000,14000,.25),.35,.35),(c,.33,.75)),HALL,.4,.6),.85,96)
def horn(ms,l):
    n=N(l);t=T(n);x=sum(supersaw(m,n,.16,7) for m in ms)/2;return dist(svf(x,180+1700*np.minimum(t/.5,1)*np.exp(-np.maximum(t-.7,0)/.9),1.3),2.2)*np.minimum(t/.08,1)*np.clip((l-t)/.7,0,1)
fin('bossin',tail(put(3.2,(horn((28,35,40,41),2.6),.0,1),(kick(32,180,1.3,.8,3.5,.5),0,1.1),(horn((29,36,41,42),1.6),1.5,.8),(kick(30,150,1.2,.5,3.,.45),1.5,1),(noise(1.2,60,400,.5),0,.5)),HALL,.6,.8),.9,96)
def roar(l,f0,f1,gr):
    n=N(l);t=T(n);u=t/l;f=f0+(f1-f0)*np.sin(np.pi*u);f=f*(1+.07*bw(rng.standard_normal(n),35,'low')/.03*.03);x=saw(f,n)+.7*saw(f*1.503,n)+rng.standard_normal(n)*.5;x*=.6+.4*np.sign(np.sin(2*np.pi*gr*t+3*np.sin(2*np.pi*3*t)));y=svf(x,520+500*np.sin(np.pi*u),4.,'bp')+.8*svf(x,1250+700*np.sin(np.pi*u*1.3),5.,'bp')+.4*svf(x,2900,4.,'bp');return dist(y*.8,3.)*np.minimum(t/.06,1)*np.clip((l-t)/.35,0,1)
fin('roar1',tail(roar(1.5,190,430,46),HALL,.5,.6),.85);fin('roar2',tail(put(1.9,(roar(1.8,62,120,28),0,1),(noise(1.6,80,900,.8),0,.35)),HALL,.6,.7),.9);fin('roar3',tail(put(2.0,(horn((26,32,33),1.9),0,.7),(roar(1.8,75,95,19),0,.6),(metal(1.2,140,.4),0,.5)),HALL,.7,.8),.85)
fin('slam',tail(put(.9,(kick(30,170,.85,1.,4.2,.30),0,1.2),(noise(.5,90,2600,.12),0,.9),(noise(.6,1500,7000,.16),.03,.35)),HALL,.4,.4),.95)
z=np.zeros((2,N(.8)))
for i in range(16):z+=put(.8,(noise(.06,1500,13000,.010),.02+.045*i*rng.random(),.8*np.exp(-i/9)))
fin('bolt',tail(put(.8,(dist(z,3),0,.8),(kick(40,900,.4,1.5,4.,.10),0,1),(svf(saw(55*(1+.5*np.sign(np.sin(2*np.pi*47*T(N(.5))))),N(.5)),3000,1.5)*np.exp(-T(N(.5))/.12),0,.35)),HALL,.4,.5),.85)
fin('web',tail(put(.5,(whoosh(.22,4200,700,1.8,.15),0,1),(dist(noise(.25,900,5000,.05),3),.08,.6)),PL,.35,.2),.6)
fin('flash',tail(put(1.3,(st(sum(np.sin(2*np.pi*f*T(N(1.2))) for f in(3100,3107,4650))*np.exp(-T(N(1.2))/.4)*.12),0,.8),(noise(.9,300,12000,.18),0,.9),(kick(44,300,.5,1,3,.18),0,1)),HALL,.5,.5),.85)
fin('dive',tail(put(.9,(svf(rng.standard_normal((2,N(.8))),1800*np.exp(-T(N(.8))/.25)+200,1.4)*np.exp(-T(N(.8))/.25),0,1.6),(kick(45,150,.4,0,2,.14),0,.8)),HALL,.35,.4),.8)
fin('bossdie',tail(put(3.4,(kick(28,200,1.6,1,4,.6),0,1),(roar(1.6,140,60,22),0,.6),(riser(1.5,200,9000)[:,::-1],0,.5),(horn((41,48,53,56,60),2.2),1.1,.8),(kick(34,220,1,.8,3,.3),1.1,1)),HALL,.6,.8),.92,96)
fin('ui',put(.09,(noise(.06,1200,5000,.012),0,.6),(st(np.sin(2*np.pi*300*T(N(.07)))*np.exp(-T(N(.07))/.015)),0,.6)),.3,64)
fin('buy',tail(put(.4,(metal(.35,520,.10),0,.6),(kick(80,300,.15,.6,2.5,.05),0,.7),(noise(.2,3000,11000,.04),0,.4)),PL,.3,.15),.6)
