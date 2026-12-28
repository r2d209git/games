from synth import *
import sys
HALL=ir(3.2,4200,.025);ROOM=ir(1.1,6500,.008);PLATE=ir(1.8,7000,.012)
def pad(M,name,chord,beat,beats,g,c0=700,c1=1800,det=.16,voices=7,lfo=.12,ph=0.):
    n=int((beats*M.b+.5)*SR);t=T(n);x=sum(supersaw(m,n,det,voices) for m in chord)/len(chord)**.7
    f=c0+(c1-c0)*(.5+.5*np.sin(2*np.pi*(lfo*t+ph)));x=svf(x,f,.7);x*=np.minimum(t/.35,1)*np.clip((n/SR-t)/.5,0,1);M.add(name,x,beat,g)
def growl(m,l,cut,amt=1.,q=2.2,wob=0.,drive=4.,fm=0.,ph=.0):
    n=int(l*SR);t=T(n);f=hz(m)*(1+.6*np.exp(-t/.012)*.15);mod=fm*np.sin(2*np.pi*hz(m)*t*.5)
    a=saw(f*(1+.004),n)+saw(f*(1-.0045),n)+.6*np.sign(np.sin(2*np.pi*np.cumsum(f)/SR+mod))
    c=cut*(.35+amt*np.exp(-t/.09)+.55*(wob>0)*(.5-.5*np.cos(2*np.pi*wob*t+ph)));x=svf(a*.5,c,q);x=dist(x,drive);x=x+.5*svf(x,np.clip(c*2.6,200,9000),4.,'bp');x=bw(x,90,'high')
    e=np.minimum(t/.003,1)*np.clip((l-t)/.02,0,1);w=int(.0009*SR);L=x*e;R=np.roll(x,w)*e;return np.stack([L*.75+R*.25,R*.75+L*.25])
def sub(m,l,g=1.):
    n=int(l*SR);t=T(n);return dist(np.sin(2*np.pi*hz(m)*t),1.4)*np.minimum(t/.006,1)*np.clip((l-t)/.03,0,1)*g
def lead(M,name,notes,g,det=.10,cut=3800,glide=.05,vib=5.2):
    # notes: (beat, dur, midi) 이어지는 한 줄 선율
    s=notes[0][0];e=max(b+d for b,d,_ in notes);n=int(((e-s)*M.b+.25)*SR);f=np.zeros(n);a=np.zeros(n);cur=notes[0][2]
    for b,d,m in notes:
        i=int((b-s)*M.b*SR);j=min(n,int((b-s+d)*M.b*SR));k=j-i;gl=np.minimum(T(k)/glide,1);f[i:]=m;f[i:j]=cur+(m-cur)*(1-(1-gl)**2);cur=m;ev=np.minimum(T(k)/.02,1)*(.62+.38*np.exp(-T(k)/.25))*np.clip((k/SR-T(k))/.05,0,1);a[i:j]=np.maximum(a[i:j],ev)
    t=T(n);f+=.10*np.sin(2*np.pi*vib*t)*np.clip(t/.4,0,1)
    x=np.zeros((2,n))
    for i,(d,p) in enumerate(((-1,.1),(-.5,.8),(0,.5),(.45,.25),(1,.9))):
        s0=saw(hz(f+det*d),n);x[0]+=s0*np.sqrt(1-p);x[1]+=s0*np.sqrt(p)
    x+=.35*saw(hz(f-12),n);x=svf(x*.35,cut*(.5+.5*a),1.0);x=dist(x,1.6)*a;M.add(name,x,s,g)
def swells(M,beats,g=.5):
    for b in beats:
        l=4*M.b;M.add('fx',riser(l),b-4,g)
def crash(M,b,g=.35):
    n=int(2.2*SR);x=bw(rng.standard_normal((2,n)),5200,'high')*np.exp(-T(n)/.55);M.add('fx',x*.5,b,g);k=int(1.4*SR);M.add('fx',np.sin(2*np.pi*np.cumsum(38+70*np.exp(-T(k)/.18))/SR)*np.exp(-T(k)/.5),b,.7*g/.35)
def finish(M,name,g,kicks,duck,revs,kb=112):
    e=M.side(kicks);out=np.zeros((2,M.n))
    for k,x in M.tr.items():
        if k in revs:h,m=revs[k];x=rev(x,h,m,True)
        d=duck.get(k,0);out+=x*g.get(k,1.)*(1-d+d*e)
    y,l=master(out);save(name,y,kb,int(.25*SR));print(name,'초',round(M.n/SR,2),'LUFS',round(l,1),'peak',round(np.abs(y).max(),2),'저/중/고 %',bands(y));return M.n/SR
def bands(x):
    p=np.abs(np.fft.rfft(x.mean(0)))**2;f=np.fft.rfftfreq(x.shape[1],1/SR);s=p.sum();return [round(100*p[(f>=a)&(f<b)].sum()/s) for a,b in((20,120),(120,500),(500,2500),(2500,8000),(8000,20000))]
def z1():
    M=Mix(104,24);K=[];C=[(29,(53,56,60,67)),(25,(53,56,60,65)),(22,(53,58,61,65)),(24,(52,55,60,65))]
    kd=kick(46,180,.40,.6,2.6,.17);sn=rev(snare(176,.34,7000,.13,.9),ROOM,.5);hh=[hat(.05,.014),hat(.05,.02,7400)];oh=hat(.24,.07,7200)
    for bar in range(24):
        b=bar*4;root,ch=C[(bar//2)%4];sec=bar//8;fill=bar%8==7
        pad(M,'pad',ch,b,4,.50,450+250*sec,1500+700*sec,ph=bar*.13) if bar%2==0 else pad(M,'pad',ch,b,4,.44,500+250*sec,1300+700*sec,ph=.4)
        ks=[0,2]+([3.5] if bar%2 else [2.75] if sec else [])
        for k in ks:K.append(b+k);M.add('kick',kd,b+k,1.)
        for s in(1,3):M.add('snare',sn,b+s,.72)
        for i in range(16):
            v=(.42,.14,.30,.18)[i%4]*(1 if sec else .75);M.add('hat',hh[i%2],b+i*.25+(.028 if i%2 else 0),v*.55,.25*(-1)**i)
        if sec:
            for o in(.5,2.5):M.add('hat',oh,b+o,.22,-.2)
        if fill:
            for i in range(6):M.add('snare',snare(200+i*14,.16,8000,.05,.6),b+2.5+i*.25,.25+.07*i)
        pat=[(0,.7,0),(.75,.35,0),(1.5,.35,12),(2.25,.6,0),(3,.3,-2 if bar%2 else 0),(3.5,.4,7 if fill else 0)] if bar%2==0 else [(0,.45,0),(.75,.35,0),(1.25,.3,0),(1.75,.3,12),(2.5,.7,0),(3.25,.6,-2)]
        for j,(o,d,iv) in enumerate(pat):
            wob=(0,0,8,0,4,0)[j]/M.b/2 if sec else 0;M.add('bass',growl(root+12+iv,d*M.b,520+240*sec+130*(j%3),1.7,2.4,wob,4.6,.8*sec),b+o,.50);M.add('sub',sub(root+(12 if root<26 else 0)+min(iv,0),d*M.b*1.02),b+o,.62)
        # 거친 톱니 아르페지오: 종소리 대신 어두운 맥박
        if sec>=1:
            for i in range(16):
                if i%4==3 and not fill:continue
                m=ch[(i*3)%4]+(12 if i%8>4 else 0);l=.16;n=int(l*SR);x=supersaw(m,n,.10,5);x=svf(x,500+2600*np.exp(-T(n)/.045)*(1+.4*np.sin(bar+i)),1.6)*env(n,.002,.09,0,.02);M.add('arp',x,b+i*.25,.30)
    lead(M,'lead',[(64,1.5,72),(65.5,.5,75),(66,2,68),(68,1,67),(69,1,68),(70,2,65),(72,1.5,72),(73.5,.5,73),(74,2,70),(76,3,67),(79,1,70),(80,1.5,72),(81.5,.5,75),(82,2,77),(84,1,75),(85,1,72),(86,2,68),(88,1.5,70),(89.5,.5,68),(90,2,65),(92,2,64),(94,2,60)],.34)
    lead(M,'lead',[(32,3,60),(35,1,63),(36,4,56),(40,3,61),(43,1,60),(44,4,55),(48,3,60),(51,1,63),(52,4,65),(56,3,61),(59,1,65),(60,4,64)],.20,cut=1900)
    swells(M,(32,64),.42);[crash(M,b,.32) for b in(0,32,64)]
    M.tr['lead']=delay(M.tr['lead'],.75*M.b,.45,.34);M.tr['arp']=delay(M.tr['arp'],.75*M.b,.4,.30)
    return finish(M,'zone1',{'kick':1.0,'snare':.85,'hat':.75,'bass':.62,'sub':.85,'pad':.62,'arp':.55,'lead':.62,'fx':.6},K,{'pad':.75,'bass':.55,'sub':.7,'arp':.5,'lead':.35},{'pad':(HALL,.55),'lead':(PLATE,.40),'arp':(PLATE,.30),'hat':(ROOM,.12)})
def z2():
    M=Mix(172,40);K=[];C=[(31,(58,62,65,69)),(27,(58,62,67,70)),(34,(57,62,65,70)),(26,(57,60,65,69))]
    kd=kick(52,210,.26,.8,2.4,.09);sn=rev(snare(205,.22,9000,.075,.8),ROOM,.30);gh=snare(230,.09,7000,.03,.4);hh=hat(.045,.012,8600);rd=hat(.20,.075,6500)
    for bar in range(40):
        b=bar*4;root,ch=C[(bar//2)%4];sec=bar//8
        if bar%2==0:pad(M,'pad',ch,b,8,.55,380+120*sec,1500+450*min(sec,3),lfo=.09,ph=bar*.07)
        if sec!=2:
            ks=[0,2.5] if bar%2==0 else [0,1.75,2.5]
            for k in ks:K.append(b+k);M.add('kick',kd,b+k,1.)
            for s in(1,3):M.add('snare',sn,b+s,.75)
            for o in((1.75,3.25) if bar%2 else (2.25,3.75)):M.add('snare',gh,b+o,.22)
            for i in range(8):M.add('hat',hh,b+i*.5+(.02 if i%2 else 0),(.36,.22,.30,.24)[i%4],.3*(-1)**i)
            if sec>=1:
                for i in range(4):M.add('hat',rd,b+i,.15,.35)
            if bar%8==7:
                for i in range(8):M.add('snare',gh,b+2+i*.25,.14+.05*i)
        else: # 물속으로 가라앉는 쉬는 대목
            for s in(0,):K.append(b);M.add('kick',kd,b,.7)
            if bar%2:M.add('snare',sn,b+3,.4)
        # 리스 베이스
        for o,d,iv in(((0,1.4,0),(1.5,.45,0),(2.25,.7,12),(3,.9,0)) if bar%2==0 else ((0,2.2,0),(2.5,.45,-2),(3,.9,3 if bar%4==3 else 0))):
            l=d*M.b;n=int(l*SR);t=T(n);x=saw(hz(root+12+iv+.13),n)+saw(hz(root+12+iv-.15),n,.3)+.5*saw(hz(root+iv+.05),n);x=x*.4;f=300+(420+240*sec)*(.5+.5*np.sin(2*np.pi*(.7+.4*(bar%3))*t+bar));y=svf(x,f*2.2,1.1);nt=svf(x,f*3.4,3.,'bp');y=dist(y+.6*nt,2.6)*np.minimum(t/.006,1)*np.clip((l-t)/.03,0,1);y=bw(y,95,'high');w=int(.0013*SR);M.add('bass',np.stack([y,np.roll(y,w)]),b+o,.42 if sec!=2 else .2);M.add('sub',sub(root+iv*(iv<0),l),b+o,.62)
        # 화음 스탭: 점음표 메아리
        if sec in(1,3,4):
            for o in((0,1.5) if bar%2==0 else (.75,)):
                n=int(.34*SR);x=sum(supersaw(m+12,n,.09,5) for m in ch)/2.4;x=svf(x,600+4200*np.exp(-T(n)/.07),1.2)*env(n,.003,.13,0,.04);M.add('stab',x,b+o,.30)
        if sec==2 and bar%2==0:
            lead(M,'lead',[(b,3,ch[3]+0),(b+3,1,ch[2]),(b+4,4,ch[1])],.30,cut=1700,glide=.12)
    lead(M,'lead',[(96,3,74),(99,1,77),(100,4,72),(104,3,70),(107,1,74),(108,4,67),(112,3,74),(115,1,77),(116,2,81),(118,2,77),(120,6,76),(126,2,72),(128,3,74),(131,1,77),(132,4,79),(136,3,77),(139,1,74),(140,4,70),(144,3,72),(147,1,74),(148,4,77),(152,4,76),(156,4,69)],.30,cut=4200,glide=.09)
    swells(M,(32,96,128),.40);[crash(M,b,.30) for b in(0,32,96,128)]
    M.tr['stab']=delay(M.tr['stab'],.75*M.b,.55,.5);M.tr['lead']=delay(M.tr['lead'],1.5*M.b,.45,.34)
    return finish(M,'zone2',{'kick':.98,'snare':.85,'hat':.62,'bass':.62,'sub':.85,'pad':.72,'stab':.52,'lead':.60,'fx':.55},K,{'pad':.55,'bass':.5,'sub':.6,'stab':.4,'lead':.3},{'pad':(HALL,.75),'lead':(HALL,.40),'stab':(PLATE,.35),'hat':(ROOM,.10)})
def z3():
    M=Mix(132,32);K=[];kd=kick(47,230,.36,.9,3.2,.14);cl=rev(snare(240,.20,8200,.07,.25),PLATE,.45);oh=hat(.17,.055,7600);hh=hat(.045,.012,9000)
    acid=[38,38,50,38,41,38,39,50,38,38,53,38,44,38,39,36];on=[1,0,1,1,1,0,1,1,1,1,1,0,1,1,0,1];acc=[1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1]
    for bar in range(32):
        b=bar*4;sec=bar//8;brk=sec==2 and bar%8<4
        if not brk:
            for k in range(4):K.append(b+k);M.add('kick',kd,b+k,1.)
            if bar%4==3:K.append(b+3.75);M.add('kick',kd,b+3.75,.7)
            for i in range(4):M.add('hat',oh,b+i+.5,.34,.1)
            for i in range(16):M.add('hat',hh,b+i*.25,(.10,.20,.12,.26)[i%4],.35*(-1)**i)
            if sec:
                for s in(1,3):M.add('clap',cl,b+s,.5)
        # 저음 울림
        for i in range(16):
            if i%4==0:continue
            n=int(.13*SR);x=sub(26 if bar%8<6 else 27,.13)*(.5+.18*(i%4));M.add('rumble',x+.25*bw(dist(x,6),[80,260],'band'),b+i*.25,.75 if not brk else .3)
        if sec>=1 or bar>=4:
            for i in range(16):
                if not on[i]:continue
                l=.25*M.b*(1.5 if acc[i] else .85);n=int(l*SR);t=T(n);c=260+(420+520*sec+700*(bar%8)/8)*(1.6 if acc[i] else 1);nx=acid[(i+1)%16];f=acid[i]+(nx-acid[i])*np.clip((t-l*.75)/(l*.25),0,1)*acc[i];x=saw(hz(f),n);x=svf(x*.6,130+c*np.exp(-t/(.09 if acc[i] else .05)),7.5);x=dist(x,3.4)*np.minimum(t/.002,1)*np.clip((l-t)/.012,0,1);M.add('acid',x,b+i*.25,.34*(1.15 if acc[i] else .85),.12*(-1)**i)
        for o,f0,g0 in(((1.75,310,.20),(3.25,470,.13)) if bar%2 else ((.75,265,.16),(2.75,390,.18))):M.add('metal',metal(.5,f0,.10),b+o,g0,.5 if o<2 else -.5)
        if bar%2==0:
            ch=(50,57,62,65) if bar%8<6 else (51,58,62,67);pad(M,'pad',ch,b,8,.42,300,1100+500*sec,.22,7,.06,bar*.1)
        if sec>=2 and bar%4==0: # 어긋난 화음 충돌음
            n=int(1.3*SR);x=sum(supersaw(m,n,.2,7) for m in(50,51,57,62,63))/2.4;x=svf(x,5200*np.exp(-T(n)/.35)+260,1.1)*env(n,.004,.5,0,.1);M.add('stab',x,b,.55)
    lead(M,'lead',[(64,6,62),(70,2,63),(72,8,57),(80,6,62),(86,2,65),(88,4,63),(92,4,58),(96,3,69),(99,1,70),(100,4,65),(104,3,67),(107,1,65),(108,4,63),(112,3,69),(115,1,72),(116,4,74),(120,4,75),(124,4,70)],.30,det=.18,cut=2700,glide=.14,vib=4.2)
    swells(M,(32,80,96),.42);[crash(M,b,.30) for b in(0,32,80,96)]
    M.tr['acid']=delay(M.tr['acid'],.75*M.b,.35,.18);M.tr['lead']=delay(M.tr['lead'],1.5*M.b,.4,.3)
    return finish(M,'zone3',{'kick':1.0,'clap':.7,'hat':.58,'rumble':.8,'acid':.58,'metal':.7,'pad':.7,'stab':.6,'lead':.55,'fx':.55},K,{'pad':.7,'rumble':.75,'acid':.3,'stab':.4,'lead':.4},{'pad':(HALL,.7),'lead':(HALL,.5),'metal':(PLATE,.6),'stab':(HALL,.5),'acid':(ROOM,.12)})
def boss():
    M=Mix(150,32);K=[];C=[28,28,29,26];kd=kick(45,210,.44,.8,3.2,.19);sn=rev(snare(172,.40,8000,.15,1.),PLATE,.55);hh=hat(.045,.012,8200);oh=hat(.2,.06,7000);tom=lambda f:kick(f,f*2.2,.34,.2,1.8,.14)
    for bar in range(32):
        b=bar*4;sec=bar//8;root=C[(bar//2)%4]
        ks=[0,.75,2.5] if bar%2==0 else [0,1.5,2.75,3.5]
        if sec==3:ks=[0,1,2,3]
        for k in ks:K.append(b+k);M.add('kick',kd,b+k,1.)
        M.add('snare',sn,b+2,.85) if sec<3 else [M.add('snare',sn,b+s,.7) for s in(1,3)]
        for i in range(16):M.add('hat',hh,b+i*.25,(.34,.12,.24,.16)[i%4],.3*(-1)**i)
        if sec:M.add('hat',oh,b+1.5,.25,.2);M.add('hat',oh,b+3.5,.22,-.2)
        if bar%4==3:
            for i,f in enumerate((110,110,92,92,78,78,64,64)):M.add('tom',tom(f),b+2+i*.25,.36,(-.6+.17*i))
        # 몰아치는 16분 저음
        for i in range(16):
            iv=(0,0,12,0,0,0,1,0,0,12,0,0,3 if bar%2 else 0,0,1,-2)[i];l=.25*M.b*.92;M.add('bass',growl(root+12+iv,l,(430,300,900,330)[i%4]*(1+.35*sec),1.6,2.,0,5.,.6),b+i*.25,.44 if i%4 else .52)
            if i%4==0:M.add('sub',sub(root+(12 if root<27 else 0),M.b*.9),b+i*.25,.6)
        ch={28:(52,59,64,67),29:(53,60,65,69),26:(50,57,62,66)}[root]
        if bar%2==0: # 합창처럼 들리는 공명 패드
            n=int((8*M.b+.4)*SR);x=sum(supersaw(m+12,n,.2,7) for m in ch)/2.2;y=svf(x,620,5.,'bp')*1.0+svf(x,1080,6.,'bp')*.7+svf(x,2500,7.,'bp')*.32;t=T(n);y*=np.minimum(t/.3,1)*np.clip((n/SR-t)/.4,0,1);M.add('choir',y,b,.42)
        for o,d in(((0,.5),(1.5,.35),(2.25,.35)) if bar%2==0 else ((0,.35),(.75,.35),(3,.9))):
            if sec in(1,3) or bar%8>=6:
                n=int(d*M.b*SR+.08*SR);x=sum(supersaw(m,n,.14,7)+.4*supersaw(m-12,n,.1,5) for m in ch)/2.6;t=T(n);x=dist(svf(x,900+5200*np.exp(-t/.12),1.1),1.8)*env(n,.004,.4,.3,.05);M.add('brass',x,b+o,.42)
    mel=[(0,1.5,71),(1.5,.5,72),(2,2,71),(4,1,67),(5,1,69),(6,2,64),(8,1.5,72),(9.5,.5,74),(10,2,72),(12,1,69),(13,1,66),(14,2,69)]
    for s,g in((64,.30),(80,.32),(96,.36),(112,.38)):lead(M,'lead',[(s+a,d,m+(12 if s==112 and a>=8 else 0)) for a,d,m in mel],g,det=.14,cut=4600,glide=.04)
    swells(M,(32,64,96),.45);[crash(M,b,.36) for b in(0,32,64,96)]
    M.tr['lead']=delay(M.tr['lead'],.75*M.b,.4,.28)
    return finish(M,'boss',{'kick':1.0,'snare':.88,'hat':.6,'tom':.7,'bass':.60,'sub':.8,'choir':.62,'brass':.55,'lead':.58,'fx':.6},K,{'bass':.5,'sub':.65,'choir':.5,'brass':.3,'lead':.25},{'choir':(HALL,.8),'brass':(PLATE,.35),'lead':(PLATE,.4),'tom':(ROOM,.4)})
if __name__=='__main__':print(sys.argv[1],globals()[sys.argv[1]]())
