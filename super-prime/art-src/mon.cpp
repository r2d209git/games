// 잔영(괴물) 스프라이트 렌더러: SDF 레이마칭 + 셀 명암 + 연기. 사용: mon <종류> <클립> <프레임> <출력.raw>
#include "sdf.h"
int kind;F T=0,A=0;bool atk=false; // T: idle phase 0..1, A: attack 0..1
const F PI=3.14159265f;
struct H{F d;int m;};
inline void un(H&h,F d,int m){if(d<h.d){h.d=d;h.m=m;}}
F S(F f,F ph=0){return sinf(2*PI*(T*f+ph));}
// attack lunge curve: -1 pull back .. +1 strike
F K(){ if(!atk)return 0; if(A<.3f)return -ss(0,.3f,A); if(A<.5f)return mix(-1,1,ss(.3f,.5f,A)); return 1-ss(.6f,1.05f,A);}
struct Pose{F k,br;}P;
H spider(V p){
  F k=P.k,br=S(1)*.018f;
  p.x+= k>0? .10f*k : .05f*k; // lunge toward -x
  F lift=k<0?-k*.10f:0;
  V b=p-V(0,.50f+br+lift,0);
  H h{1e9,0};
  // abdomen, thorax, head (faces -x)
  V ab=rotZ(b-V(.36f,.17f,0),.42f);
  F d=ell(ab,V(.36f,.255f,.27f));
  d=smin(d,ell(b-V(-.04f,-.01f,0),V(.22f,.15f,.17f)),.13f);
  V hp=b-V(-.27f,-.03f-k*.03f,0);
  d=smin(d,ell(hp,V(.15f,.125f,.135f)),.08f);
  // spikes along abdomen
  for(int i=0;i<4;i++){F u=i/3.f;V q=V(.16f+.40f*u,.36f+.12f*sinf(u*2.4f)-.12f*u*u,0);d=smin(d,cone(b,q,q+V(.09f+.05f*u,.13f,0),.035f,.003f),.05f);}
  // fangs
  for(int s=-1;s<=1;s+=2){V a=hp-V(-.10f,-.07f,s*.055f);F o=k>0?.05f*k:-.02f*k;
    d=smin(d,cone(hp,V(-.10f,-.05f,s*.055f),V(-.19f-o,-.10f+o,s*(.065f+o)),.036f,.024f),.03f);
    un(h,cone(hp,V(-.19f-o,-.10f+o,s*(.065f+o)),V(-.165f-o*.3f,-.25f,s*.03f),.022f,.003f),1);}
  F dis=.030f*(ridge(p*5.5f)-.55f)+.010f*(ridge(p*15)-.5f);
  d-=dis;
  // legs
  static const F ang[4]={.62f,.15f,-.35f,-.95f}; // splay (toward head +)
  for(int s=-1;s<=1;s+=2)for(int i=0;i<4;i++){
    F ph=(i*.27f+(s>0?.5f:0));F w=S(1,ph);
    F a=ang[i];V dir=V(-sinf(a),0,s*cosf(a));
    F reach=.70f+(i==0||i==3?.12f:0);
    V hip=V(-.05f+(1.5f-i)*-.055f,.50f+br+lift-.02f,s*.11f);
    V foot=V(hip.x,0,0)+V(dir.x,0,dir.z)*reach; foot.y=.0f+std::max(0.f,w)*.018f;
    if(i==0&&k!=0){ if(k<0){foot.y+=.62f*-k;foot.x+=.10f*k*-1;} else {foot.y+=.12f*k;foot.x-=.30f*k;} }
    V knee=mix(hip,foot,.42f)+V(0,.40f+.03f*w+(i==0&&k<0?-k*.12f:0),0);
    V ank=mix(knee,foot,.62f)+V(dir.x*.05f,.03f,dir.z*.05f);
    F l=cone(p,hip,knee,.046f,.034f);
    l=smin(l,cone(p,knee,ank,.040f,.022f),.03f);
    l=smin(l,cone(p,ank,foot,.022f,.002f),.02f);
    l=smin(l,cone(p,knee,knee+V(dir.x*.02f,.09f,dir.z*.02f),.028f,.002f),.03f);
    l-=.010f*(ridge(p*11)-.5f);
    d=smin(d,l,.035f);}
  un(h,d,0);
  // eyes
  static const F ex[4][3]={{-.118f,.035f,.050f},{-.100f,.082f,.030f},{-.085f,.055f,.090f},{-.055f,.105f,.065f}};
  static const F er[4]={.026f,.017f,.016f,.012f};
  for(int s=-1;s<=1;s+=2)for(int i=0;i<4;i++)un(h,len(hp-V(ex[i][0]-.012f,ex[i][1]-.012f,ex[i][2]*s))-er[i],3);
  return h;
}
H wraith(V p){
  F k=P.k,fl=S(1)*.035f;
  V o=V(k>0?-.16f*k:-.06f*k,.98f+fl+(k<0?-k*.05f:0),0);
  V b=p-o; H h{1e9,0};
  F lean=.20f+.10f*(k>0?k:k*.5f);
  V q=rotZ(b,-lean);
  // ribcage + spine tail
  F d=ell(q-V(0,.14f,0),V(.175f,.26f,.21f));
  d=smin(d,cone(q,V(-.02f,.33f,-.20f),V(-.02f,.33f,.20f),.075f,.075f),.10f);
  V pr=V(.0f,-.05f,0);F r=.115f;
  for(int i=1;i<=6;i++){F u=i/6.f;V c=V(.05f+.42f*u*u+.05f*u*S(1,-u*.7f),-.05f-.62f*u,.05f*u*S(1,.25f-u*.7f));F r2=.115f*(1-u)+.012f;d=smin(d,cone(q,pr,c,r,r2),.05f);pr=c;r=r2;}
  // tattered strips
  for(int i=0;i<5;i++){F a=i*1.257f;V s=V(cosf(a)*.12f,-.08f,sinf(a)*.15f);V e=V(s.x*1.5f+.22f+.04f*S(1,i*.2f),-.50f-.10f*(i%3),s.z*1.5f);d=smin(d,cone(q,s,e,.048f,.004f),.05f);}
  // neck + head
  V hd=V(-.13f,.53f,0)+V(-.02f*k,0,0);
  d=smin(d,cone(q,V(-.03f,.34f,0),hd+V(.05f,-.05f,0),.055f,.045f),.05f);
  V hq=rotZ(q-hd,lean*.9f+.12f*(k>0?k:0));
  d=smin(d,ell(hq-V(.045f,.02f,0),V(.105f,.125f,.095f)),.04f);
  // arms: long, two bones, claws
  for(int s=-1;s<=1;s+=2){
    V sh=V(-.02f,.33f,s*.23f);
    F sw=S(1,s>0?.12f:.0f)*.03f;
    V el=sh+V(-.16f,-.27f+sw,s*.15f), wr=el+V(-.24f,-.08f+sw*1.6f,-s*.02f);
    if(s<0||true){F m=(s<0)?1.f:.35f; // near arm strikes
      if(k<0){el=el+V(.16f,.36f,0)*(-k*m);wr=wr+V(.24f,.62f,0)*(-k*m);}
      else {el=el+V(-.10f,.05f,0)*(k*m);wr=wr+V(-.22f,-.05f,0)*(k*m);}}
    F l=cone(q,sh,el,.052f,.034f);l=smin(l,cone(q,el,wr,.036f,.026f),.03f);
    l=smin(l,len(q-wr)-.040f,.03f);
    V fd=norm(wr-el);
    for(int f=0;f<4;f++){F u=(f-1.5f);V fa=wr+V(0,-.01f*fabsf(u),u*.024f);V m1=fa+fd*.09f+V(-.01f,.02f,u*.026f);V m2=m1+fd*.10f+V(-.0f,-.085f,u*.008f);
      l=smin(l,cone(q,fa,m1,.015f,.012f),.012f);l=std::min(l,cone(q,m1,m2,.012f,.001f));}
    d=smin(d,l,.05f);}
  // ribs carved
  F rib=sinf(q.y*46+q.x*7);F rm=ss(.0f,.08f,q.y)*(1-ss(.26f,.33f,q.y));
  d+=rm*.010f*rib;
  d-=.022f*(ridge(p*6.f)-.55f)+.007f*(ridge(p*17)-.5f);
  un(h,d,0);
  // bone mask
  V mq=hq-V(-.035f,.0f,0);
  F m=ell(mq,V(.085f,.165f,.092f));
  m=smax(m,-(ell(hq-V(.075f,.0f,0),V(.125f,.19f,.12f))),.015f);
  m=smax(m,-(ell(mq-V(-.075f,-.115f,0),V(.05f,.045f,.012f))),.01f); // split jaw
  for(int s=-1;s<=1;s+=2)m=smax(m,-ell(rotX(mq-V(-.075f,.022f,s*.042f),s*.45f),V(.06f,.021f,.030f)),.008f);
  m+=.0035f*ss(.62f,.8f,ridge(hq*9.f));
  un(h,m,1);
  for(int s=-1;s<=1;s+=2)un(h,ell(rotX(mq-V(-.045f,.020f,s*.042f),s*.45f),V(.018f,.011f,.020f)),3);
  // rebar antlers
  for(int s=-1;s<=1;s+=2){V a=hq;F e=1e9;V p0(.02f,.12f,s*.055f),p1(.05f,.27f,s*.13f),p2(-.03f,.40f,s*.19f),p3(.15f,.35f,s*.20f),p4(-.09f,.29f,s*.17f);
    e=std::min(e,cone(a,p0,p1,.015f,.013f));e=std::min(e,cone(a,p1,p2,.013f,.010f));e=std::min(e,cone(a,p1,p3,.012f,.010f));e=std::min(e,cone(a,mix(p1,p2,.35f),p4,.010f,.008f));
    e-=.002f*sinf((a.y+a.x)*190);un(h,e,2);}
  return h;
}
H brute(V p){
  F k=P.k,br=S(1)*.02f;
  V b=p-V(k>0?-.18f*k:-.10f*k,br+(k<0?-k*.07f:-k*.05f),0);H h{1e9,0};
  // torso hunched, faces -x
  F d=ell(rotZ(b-V(.05f,1.16f,0),-.35f),V(.44f,.36f,.42f));
  d=smin(d,ell(b-V(.26f,.83f,0),V(.27f,.30f,.27f)),.20f);
  d=smin(d,ell(b-V(.13f,1.42f,0),V(.27f,.16f,.30f)),.14f);
  // head low
  V hd=b-V(-.36f-(k>0?.05f*k:0),1.16f,-.03f);
  d=smin(d,ell(hd,V(.195f,.180f,.165f)),.07f);
  d=smin(d,ell(hd-V(-.10f,.088f,0),V(.10f,.034f,.145f)),.04f);         // brow
  F jaw=ell(hd-V(-.10f,-.135f-(k>0?.05f*k:0),0),V(.13f,.05f,.115f)); d=smin(d,jaw,.03f);
  // legs
  for(int s=-1;s<=1;s+=2){V hip(.34f,.68f,s*.17f),kn(.17f+(s>0?.10f:0),.40f,s*.25f),an(.36f+(s>0?.12f:0),.10f,s*.25f),to=an+V(-.17f,-.05f,0);
    V q=p-V(0,br*.4f,0);
    d=smin(d,cone(q,hip+V(0,br,0),kn,.17f,.115f),.09f);d=smin(d,cone(q,kn,an,.105f,.07f),.06f);d=smin(d,cone(p,an,to,.075f,.045f),.05f);}
  // arms
  for(int s=-1;s<=1;s+=2){V sh=V(-.03f,1.30f,s*.40f);
    V el=V(-.20f,.80f,s*.60f),wr=V(-.36f,.32f,s*.50f),fi=V(-.42f,.10f,s*.48f);
    if(s<0){ // near arm = rail hammer, swings
      if(k<0){el=mix(el,V(.05f,1.75f,s*.62f),-k);wr=mix(wr,V(.10f,2.0f,s*.55f),-k);fi=mix(fi,V(-.10f,2.12f,s*.52f),-k);}
      else{el=mix(el,V(-.36f,1.02f,s*.60f),k);wr=mix(wr,V(-.68f,.55f,s*.52f),k);fi=mix(fi,V(-.80f,.30f,s*.50f),k);}}
    d=smin(d,len(b-sh)-.20f,.12f);
    d=smin(d,cone(b,sh,el,.165f,.115f),.08f);
    d=smin(d,cone(b,el,wr,.135f,.105f),.06f);
    d=smin(d,len(b-fi)-.125f,.09f);
    for(int f=0;f<3;f++){V a=fi+V(-.06f,-.02f,(f-1)*.075f);d=smin(d,cone(b,a,a+V(-.09f,-.075f,(f-1)*.01f),.045f,.012f),.03f);}
    if(s<0){ // rail lashed on forearm: I-beam
      V ax=norm(wr-el),u=norm(cross(ax,V(0,0,1))),w=cross(ax,u);V c=mix(el,wr,.55f)+u*(-.155f);V q=b-c;V l(dot(q,ax),dot(q,u),dot(q,w));
      F I=std::min(box(l-V(0,.055f,0),V(.42f,.018f,.055f),.006f),std::min(box(l-V(0,-.052f,0),V(.42f,.024f,.036f),.008f),box(l,V(.42f,.055f,.012f),.004f)));
      un(h,I,2);
      for(int j=-1;j<=1;j+=2){V bl=l-V(.17f*j,.02f,0);F t=fabsf(len(V(0,bl.y-.12f,bl.z))-.165f)-.012f;t=std::max(t,fabsf(bl.x)-.022f);un(h,t,2);}
    }
    // concrete slabs on shoulder
    V cq=rotX(rotZ(b-sh-V(.03f,.16f,s*.05f),s<0?.35f:-.2f),s*.5f);
    F sl=box(cq,V(.19f,.055f,.16f),.012f);sl=std::max(sl,-(len(cq-V(.17f,.05f,.13f))-.09f));sl+=.018f*(vn(p*14)-.5f);un(h,sl,2);
    V cq2=rotZ(b-sh-V(-.14f,.10f,s*.08f),.9f);F s2=box(cq2,V(.10f,.035f,.11f),.01f)+.014f*(vn(p*17)-.5f);un(h,s2,2);
  }
  // back rubble & rebar
  for(int i=0;i<4;i++){V c=V(.20f+.09f*i,1.53f-.10f*i,(i%2?.13f:-.12f));V q=rotZ(rotX(b-c,i*.7f),.5f+i*.4f);un(h,box(q,V(.09f,.06f,.08f),.01f)+.014f*(vn(p*15)-.5f),2);
    F r=cone(b,c,c+V(.06f+.05f*i,.26f-.03f*i,(i%2?.06f:-.08f)),.012f,.010f)-.002f*sinf(b.y*170);un(h,r,2);}
  {F hm=ss(.17f,.30f,len(hd));d-=(.060f*(ridge(b*3.4f)-.55f)+.016f*(ridge(b*10)-.5f))*mix(.22f,1,hm);}
  un(h,d,0);
  for(int s=-1;s<=1;s+=2)un(h,ell(hd-V(-.186f,.024f,s*.066f),V(.026f,.020f,.034f)),3);
  // teeth
  for(int i=-3;i<=3;i++){V a=hd-V(-.200f+.013f*abs(i),-.065f,i*.030f);un(h,cone(a,V(0,0,0),V(-.008f,-.05f,0),.011f,.002f),1);}
  return h;
}

// ---- 새 잔영과 보스 ----
// 뱀장어 몸통: 바닥에서 솟은 S자 곡선을 따라 구를 이어 붙임
V eelPt(F u,F big){ // u 0(바닥)~1(머리)
  F k=P.k;F w=S(1,-u*.8f)*.05f*(1-u*.4f);
  F x=.45f-.86f*u*u+ .30f*sinf(u*5.6f)*(1-.5f*u)+w, y=-.12f+1.22f*sinf(std::min(u,.90f)*1.95f)*(u<.7f?1:1-(u-.7f)*.35f);
  if(k<0){x+=.34f*-k*u;y+=.26f*-k*u;}else{x-=.55f*k*u*u;y=mix(y,.34f+.1f*u,k*u);}
  return V(x,y,.10f*sinf(u*6.0f)+w*.5f);}
H eel(V p,bool boss){
  H h{1e9,0};F d=1e9;V pr=eelPt(0,0);const int N=18;F rb=boss?.215f:.150f;F fin=1e9;
  for(int i=1;i<=N;i++){F u=i/(F)N;V c=eelPt(u,0);F r=rb*(1.05f-.32f*fabsf(u-.45f)*1.6f);F r0=rb*(1.05f-.32f*fabsf((i-1)/(F)N-.45f)*1.6f);d=smin(d,cone(p,pr,c,r0,r),.05f);
    // 등지느러미
    if(i>3&&i<N-1){V t=norm(c-pr);V up=norm(cross(V(0,0,1),t));if(up.x<0)up=-up;V fc=c+up*(r+.05f);F e=cone(p,c,fc+up*(.10f+.06f*S(1,-u))+t*-.05f,.035f,.004f);fin=std::min(fin,e);}
    pr=c;}
  V hd=eelPt(1,0),tp=eelPt(.9f,0);V f=norm(hd-tp);V side(0,0,1);V up=norm(cross(side,f));if(up.y<0)up=-up;V q=p-hd;V l(dot(q,f),dot(q,up),q.z);
  F s=boss?1.55f:1.1f;l=l*(1/s);F op=P.k<0?-P.k*.9f+.25f:(P.k>0?.45f*(1-P.k)+.12f:.20f);
  F hh=ell(l-V(.05f,.035f,0),V(.24f,.105f,.125f));hh=smin(hh,ell(l-V(-.05f,.05f,0),V(.17f,.12f,.14f)),.06f);
  V j=rotZ(l-V(-.08f,-.03f,0),op*.75f);F jw=ell(j-V(.14f,-.035f,0),V(.20f,.045f,.095f));hh=smin(hh,jw,.035f);
  hh=std::max(hh,-ell(rotZ(l-V(.12f,-.02f,0),op*.35f),V(.20f,.03f+.05f*op,.085f)));
  d=smin(d,hh*s,.07f);
  for(int a=-1;a<=1;a+=2)for(int i=0;i<3;i++){V b0=V(-.10f-.03f*i,.02f-.05f*i,a*.12f),b1=b0+V(-.20f-.05f*i,.10f-.09f*i,a*(.12f));fin=std::min(fin,cone(l,b0,b1,.030f,.003f)*s);}
  if(boss){for(int a=-1;a<=1;a+=2)for(int i=0;i<2;i++)fin=std::min(fin,cone(l,V(-.02f,.12f,a*.07f),V(-.22f-.12f*i,.28f-.06f*i,a*(.12f+.05f*i)),.030f,.004f)*s);}
  F dd=.020f*(ridge(p*7.5f)-.5f)+.006f*(ridge(p*20)-.5f);d-=dd;
  un(h,smin(d,fin,.03f),4);
  for(int i=0;i<6;i++){F x=.29f-.045f*i;for(int a=-1;a<=1;a+=2){F z=a*(.030f+.013f*i);un(h,cone(l,V(x,.0f,z),V(x+.01f,-.055f-(i==1?.03f:0),z),.012f,.002f)*s,1);un(h,cone(j,V(x+.0f,-.02f,z*.9f),V(x+.01f,.035f+(i==1?.02f:0),z*.9f),.011f,.002f)*s,1);}}
  for(int a=-1;a<=1;a+=2){un(h,(len(l-V(.13f,.095f,a*.095f))-.028f)*s,3);}
  // 바닥 물기둥 고리
  V w=p-V(.40f,.0f,0);F ring=len(V(len(V(w.x,0,w.z*1.6f))-(rb+.10f+.02f*S(1)),w.y*1.6f,0))-.035f+.02f*(fbm(p*9)-.5f);un(h,ring*.6f,5);
  return h;}
H diver(V p){
  F k=P.k,br=S(1)*.014f;V b=p-V(k>0?-.22f*k:-.10f*k,br+(k<0?k*.05f:-k*.04f),0);H h{1e9,0};F lean=.22f+(k>0?.22f*k:.12f*k);V q=rotZ(b-V(.06f,.78f,0),-lean)+V(0,.0f,0);
  // 우비 자락
  F coat=cone(q,V(0,.52f,0),V(.05f,-.32f,0),.20f,.36f);coat=std::max(coat,-(q.y+.42f+.05f*sinf(atan2f(q.z,q.x)*7)));coat=smax(coat,-(cone(q,V(0,.40f,0),V(.05f,-.45f,0),.13f,.33f)),.02f);
  F fold=.018f*sinf(atan2f(q.z,q.x-.02f)*11+q.y*3)*ss(.35f,-.3f,q.y);coat-=fold+.010f*(ridge(p*8)-.5f);un(h,coat,6);
  F d=ell(q-V(-.01f,.46f,0),V(.20f,.17f,.27f));
  for(int s=-1;s<=1;s+=2){V hip(.10f,.55f,s*.12f),kn(-.02f+(s>0?.10f:0),.32f,s*.15f),an(.10f+(s>0?.12f:0),.05f,s*.15f);d=smin(d,cone(p,hip,kn,.085f,.065f),.05f);d=smin(d,cone(p,kn,an,.062f,.055f),.04f);d=smin(d,cone(p,an,an+V(-.13f,-.01f,0),.055f,.045f),.03f);}
  un(h,d,6);
  // 잠수 헬멧
  V hd=q-V(-.12f,.76f,0);un(h,len(hd)-.185f,2);un(h,len(V(hd.y+.155f,len(V(hd.x,0,hd.z))-.165f,0))-.035f,2);
  V fv=rotY(hd,0);F port=std::max(len(V(0,hd.y-.01f,hd.z))-.105f,fabsf(hd.x+.165f)-.045f);un(h,port,2);un(h,std::max(len(V(0,hd.y-.01f,hd.z))-.078f,fabsf(hd.x+.185f)-.030f),3);
  for(int i=0;i<6;i++){F a=i*1.047f;un(h,len(hd-V(-.20f,.01f+.105f*sinf(a),.105f*cosf(a)))-.014f,2);}
  un(h,len(V(len(V(hd.x-.08f,hd.y-.02f,0))-.0f,0,fabsf(hd.z)-.18f))-.05f,2);
  un(h,cone(hd,V(.12f,.10f,.06f),V(.26f,-.20f,.12f),.028f,.030f)-.004f*sinf(hd.y*120),7);
  // 팔 + 우산 창
  for(int s=-1;s<=1;s+=2){V sh=V(-.02f,.54f,s*.25f),el=sh+V(-.10f,-.24f,s*.06f),wr=el+V(-.22f,.02f,-s*.10f);if(k<0){el=el+V(.20f*-k,.04f,0);wr=wr+V(.34f*-k,.10f*-k,0);}else{el=el+V(-.14f*k,.10f*k,0);wr=wr+V(-.34f*k,.12f*k,0);}
    F l=cone(q,sh,el,.085f,.070f);l=smin(l,cone(q,el,wr,.068f,.050f),.04f);l=smin(l,len(q-wr)-.060f,.03f);l-=.010f*(ridge(p*9)-.5f);un(h,l,6);
    if(s<0){V dir=norm(V(-1,k>0?-.04f:.10f-.15f*k,.12f));V a=wr-dir*.45f;un(h,cone(q,a,wr+dir*.95f,.013f,.011f),2);un(h,cone(q,wr+dir*.18f,wr+dir*.80f,.070f,.012f)-.010f*sinf(atan2f(q.z-wr.z,q.y-wr.y)*8),7);un(h,cone(q,wr+dir*.80f,wr+dir*1.12f,.020f,.002f),1);
      un(h,len(V(len(V(q.x-a.x,q.y-a.y-.05f,0))-.05f,q.z-a.z,0))-.013f,2);}}
  return h;}
H nurse(V p){ // 붕대 잔영
  F k=P.k,br=S(1)*.015f;V b=p-V(k>0?-.30f*k:-.08f*k,br+(k<0?k*.10f:k*.02f),0);H h{1e9,0};V q=rotZ(b-V(.10f,.80f,0),-(.55f+(k>0?.15f*k:.1f*k)));
  F d=ell(q-V(0,.30f,0),V(.13f,.22f,.18f));d=smin(d,ell(q-V(.02f,.02f,0),V(.10f,.17f,.12f)),.09f);
  V hd=q-V(-.10f,.62f+.0f,0);d=smin(d,cone(q,V(-.02f,.45f,0),V(-.08f,.55f,0),.05f,.05f),.05f);
  F head=ell(hd,V(.125f,.150f,.115f));d=smin(d,head,.03f);
  for(int s=-1;s<=1;s+=2){V hip(.14f,.72f,s*.09f),kn(-.04f+(s>0?.16f:0),.44f,s*.16f),an(.14f+(s>0?.16f:0),.08f,s*.16f);V w=p-V(0,br*.3f,0);hip.x+=(k>0?-.30f*k:-.08f*k);hip.y+=(k<0?k*.10f:0);kn.x+=(k>0?-.20f*k:-.05f*k);d=smin(d,cone(w,hip,kn,.075f,.050f),.05f);d=smin(d,cone(w,kn,an,.048f,.034f),.03f);d=smin(d,cone(w,an,an+V(-.15f,-.03f,0),.036f,.022f),.03f);
    V sh=V(-.02f,.40f,s*.19f),el=sh+V(-.22f,-.16f+S(1,s*.1f)*.02f,s*.14f),wr=el+V(-.10f,-.36f,-s*.03f);if(k<0){el=el+V(.16f*-k,.34f*-k,0);wr=wr+V(.24f*-k,.80f*-k,0);}else{F m=s<0?1.f:.7f;el=el+V(-.14f*k*m,.02f,0);wr=wr+V(-.30f*k*m,.20f*k*m,0);}
    d=smin(d,cone(q,sh,el,.050f,.038f),.04f);d=smin(d,cone(q,el,wr,.038f,.030f),.03f);d=smin(d,len(q-wr)-.045f,.02f);
    V fd=norm(wr-el);for(int f=0;f<3;f++){F u=f-1;V a=wr+V(0,0,u*.03f);un(h,cone(q,a,a+fd*.12f+V(0,0,u*.02f),.012f,.011f),2);un(h,cone(q,a+fd*.12f+V(0,0,u*.02f),a+fd*.40f+V(-.03f,-.02f,u*.04f),.007f,.001f),1);}}
  // 붕대 결
  V z=q;F wr2=sinf((z.y+.35f*z.x+.12f*sinf(z.z*9))*62);d-=.006f*wr2+.012f*(ridge(p*6)-.5f);
  // 눈 틈
  F slit=ell(rotX(hd-V(-.11f,.03f,-.0f),.25f),V(.06f,.028f,.085f));d=smax(d,-slit,.01f);F jaw=ell(hd-V(-.10f,-.075f,0),V(.07f,.040f,.055f));d=smax(d,-jaw,.012f);un(h,d,8);
  un(h,ell(hd-V(-.082f,.034f,-.022f),V(.03f,.020f,.028f)),3);
  // 풀린 붕대
  for(int i=0;i<3;i++){V s0=V(.06f,.40f-.22f*i,(i%2?.12f:-.12f));V c1=s0+V(.22f+.05f*S(1,i*.3f),-.06f+.04f*S(1,.2f+i*.3f),.03f),c2=c1+V(.20f,-.14f+.06f*S(1,.4f+i*.3f),0);un(h,std::min(cone(q,s0,c1,.022f,.018f),cone(q,c1,c2,.018f,.006f)),8);}
  return h;}
H moth(V p){
  F k=P.k,fl=S(1)*.05f;V b=p-V(k>0?-.22f*k:-.12f*k,1.08f+fl+(k<0?-k*.14f:-k*.10f),0);H h{1e9,0};V q=rotZ(b,-.35f);
  F d=ell(q-V(0,.05f,0),V(.105f,.14f,.105f));V hd=q-V(-.06f,.22f,0);d=smin(d,len(hd)-.078f,.05f);
  for(int s=-1;s<=1;s+=2){d=smin(d,cone(hd,V(-.03f,.05f,s*.03f),V(-.13f,.20f,s*.10f),.014f,.006f),.02f);d=std::min(d,cone(hd,V(-.13f,.20f,s*.10f),V(-.24f,.22f,s*.12f),.010f,.002f));
    for(int i=0;i<3;i++){V a=V(-.04f,.02f-.06f*i,s*.07f),e=a+V(-.14f,-.10f-.02f*i,s*.05f);d=smin(d,cone(q,a,e,.016f,.010f),.02f);d=std::min(d,cone(q,e,e+V(.02f,-.13f,0),.010f,.002f));}}
  d-=.014f*(ridge(p*13)-.5f);un(h,d,0);
  // 등불 배
  V ab=q-V(.12f,-.20f,0);F gl=ell(rotZ(ab,.5f),V(.10f,.165f,.10f));un(h,gl,9);for(int i=0;i<4;i++){V r=rotZ(ab,.5f);F y=-.10f+.065f*i;F ra=.105f*sqrtf(std::max(.05f,1-(y/.165f)*(y/.165f)));un(h,len(V(len(V(r.x,0,r.z))-ra,r.y-y,0))-.010f,2);}
  // 날개
  F flap=S(2)*.55f+.25f;if(k<0)flap=.9f*-k+.1f;if(k>0)flap=-.5f*k;
  for(int s=-1;s<=1;s+=2)for(int w=0;w<2;w++){V r=q-V(.02f,.10f,s*.07f);r.z*=s;r=rotX(r,-(flap*(w?.8f:1.f)));r=rotY(r,0);V c=w?V(.20f,-.16f,.25f):V(.10f,.14f,.36f);V t=r-c;t=rotX(t,w?-.35f:.42f);V sz=w?V(.17f,.010f,.24f):V(.21f,.011f,.40f);t=V(t.x,t.y,t.z);
    V tt=V(t.x,t.y,t.z);F e=ell(V(tt.x,tt.y,tt.z),V(sz.x,sz.y+.004f,sz.z));F tear=.05f*(fbm(V(tt.x*9,1,tt.z*9),3)-.45f);e=std::max(e,-(len(V(tt.x-.10f,0,tt.z-.12f))-.055f-tear));e+=.004f*sinf(atan2f(tt.x+.2f,tt.z+.4f)*40);un(h,e*.7f,10);}
  for(int s=-1;s<=1;s+=2)un(h,len(hd-V(-.055f,.012f,s*.045f))-.026f,3);
  return h;}
H queen(V p){
  F k=P.k,br=S(1)*.016f;const F sc=1.42f;V sp=p*(1/sc);F kk=P.k;H h=spider(sp);h.d*=sc;
  // 상반신: 거미 가슴 위로 솟은 여왕
  F lift=(k<0?-k*.10f*sc:0);V b=p-V(-.34f-(k>0?.14f*k:.07f*k),.84f+br*sc+lift,0);H t{1e9,0};V q=rotZ(b,-(.10f+(k>0?.28f*k:.16f*k)));
  F d=cone(q,V(.06f,-.12f,0),V(.0f,.24f,0),.17f,.085f);d=smin(d,ell(q-V(-.01f,.47f,0),V(.13f,.17f,.175f)),.10f);d=smin(d,ell(q-V(-.07f,.45f,.07f),V(.07f,.075f,.07f)),.05f);d=smin(d,ell(q-V(-.07f,.45f,-.07f),V(.07f,.075f,.07f)),.05f);
  d=smin(d,cone(q,V(0,.60f,0),V(-.03f,.78f,0),.05f,.042f),.05f);V hd=q-V(-.06f,.90f,0);d=smin(d,ell(hd-V(.03f,.01f,0),V(.10f,.125f,.095f)),.03f);
  for(int s=-1;s<=1;s+=2){V sh=V(.0f,.58f,s*.19f),el=sh+V(.03f,-.30f,s*.16f),wr=el+V(-.24f,-.05f+S(1,s*.12f)*.02f,-s*.05f);if(k<0){el=el+V(-.02f,.40f*-k,0);wr=wr+V(.12f*-k,.92f*-k,s*.08f);}else{el=el+V(-.12f*k,.16f*k,0);wr=wr+V(-.28f*k,.12f*k,0);}
    F l=cone(q,sh,el,.052f,.036f);l=smin(l,cone(q,el,wr,.036f,.026f),.03f);l=smin(l,len(q-wr)-.036f,.03f);V fd=norm(wr-el);for(int f=0;f<4;f++){F u=f-1.5f;V a=wr+V(0,0,u*.02f);V m=a+fd*.10f+V(0,.01f,u*.022f);l=smin(l,cone(q,a,m,.012f,.010f),.01f);l=std::min(l,cone(q,m,m+fd*.16f+V(0,-.05f,0),.010f,.001f));}d=smin(d,l,.05f);}
  d-=.016f*(ridge(p*7)-.55f);un(t,d,0);
  V mq=hd-V(-.045f,-.005f,0);F m=ell(mq,V(.075f,.150f,.088f));m=smax(m,-ell(hd-V(.075f,0,0),V(.12f,.17f,.115f)),.012f);for(int s=-1;s<=1;s+=2)m=smax(m,-ell(rotX(mq-V(-.068f,.018f,s*.040f),-s*.35f),V(.05f,.016f,.028f)),.006f);un(t,m,1);
  for(int s=-1;s<=1;s+=2)un(t,ell(rotX(mq-V(-.040f,.018f,s*.040f),-s*.35f),V(.017f,.010f,.020f)),3);
  un(t,ell(mq-V(-.070f,-.085f,0),V(.012f,.010f,.026f)),3);
  // 철근 왕관과 거미줄 베일
  for(int i=-3;i<=3;i++){F a=i*.42f;V r0(.02f-.05f*cosf(a),.115f,.095f*sinf(a)),r1(.03f-.15f*cosf(a),.33f-.028f*i*i+.03f,.20f*sinf(a));F e=cone(hd,r0,r1,.013f,.004f)-.0018f*sinf((hd.y+hd.x)*190);un(t,e,2);}
  for(int i=0;i<9;i++){F a=(i-4)*.30f;V v0(.10f,.07f,.10f*sinf(a*1.2f)),v1(.26f+.03f*cosf(a*2),-.34f,.24f*sinf(a)),v2(.44f+.05f*S(1,i*.11f),-.78f,.34f*sinf(a)+.03f*S(1,i*.2f));F e=std::min(cone(hd,v0,v1,.020f,.026f),cone(hd,v1,v2,.026f,.006f));un(t,e,11);}
  if(t.d<h.d)h=t;return h;}
H warden(V p){
  F k=P.k,br=S(1)*.018f;V b=p-V(k>0?-.24f*k:-.10f*k,br+(k<0?-k*.05f:-k*.05f),0);H h{1e9,0};V q=rotZ(b-V(.10f,1.20f,0),-(.12f+(k>0?.26f*k:.10f*k)));
  // 긴 외투
  F an=atan2f(q.z,q.x);F coat=cone(q,V(.0f,.62f,0),V(.06f,-.85f,0),.20f,.50f);F hem=-1.02f+.10f*sinf(an*5)+.10f*(fbm(V(an*3,1,2),3)-.5f);coat=std::max(coat,-(q.y-hem));coat=smax(coat,-cone(q,V(.0f,.40f,0),V(.06f,-1.0f,0),.10f,.46f),.02f);coat-=.030f*sinf(an*12+q.y*2)*ss(.5f,-.8f,q.y)+.018f*(ridge(p*4.5f)-.5f);un(h,coat,12);
  F d=ell(q-V(0,.60f,0),V(.22f,.18f,.34f));for(int s=-1;s<=1;s+=2){d=smin(d,cone(q,V(.02f,.66f,s*.26f),V(.10f,.78f,s*.42f),.10f,.02f),.06f);d=smin(d,cone(q,V(.06f,.62f,s*.24f),V(.22f,.66f,s*.44f),.08f,.015f),.05f);}
  d-=.02f*(ridge(p*6)-.5f);un(h,d,12);
  // 등불 머리: 철창 안의 불
  V hd=q-V(-.08f,.98f,0);un(h,cone(q,V(0,.72f,0),V(-.05f,.84f,0),.06f,.05f),0);un(h,ell(hd-V(0,.0f,0),V(.085f,.115f,.085f)),9);
  for(int i=0;i<8;i++){F a=i*.7854f;V r0(.13f*cosf(a),-.14f,.13f*sinf(a)),r1(.155f*cosf(a),.02f,.155f*sinf(a)),r2(.07f*cosf(a),.19f,.07f*sinf(a));un(h,std::min(cone(hd,r0,r1,.012f,.012f),cone(hd,r1,r2,.012f,.012f)),2);}
  un(h,len(V(len(V(hd.x,0,hd.z))-.135f,hd.y+.14f,0))-.018f,2);un(h,ell(hd-V(0,.21f,0),V(.11f,.035f,.11f)),2);un(h,cone(hd,V(0,.22f,0),V(0,.34f,0),.025f,.008f),2);
  for(int s=-1;s<=1;s+=2){F e=std::min(cone(hd,V(.02f,.19f,s*.08f),V(.08f,.34f,s*.26f),.016f,.013f),cone(hd,V(.08f,.34f,s*.26f),V(-.04f,.50f,s*.30f),.013f,.004f));un(h,e,2);}
  // 팔 + 갈고리 지팡이
  for(int s=-1;s<=1;s+=2){V sh=V(-.02f,.62f,s*.32f),el=sh+V(-.10f,-.42f,s*.12f),wr=el+V(-.34f,-.02f,-s*.12f);if(s<0){if(k<0){el=el+V(.12f*-k,.46f*-k,0);wr=wr+V(.44f*-k,.86f*-k,0);}else{el=el+V(-.12f*k,.10f*k,0);wr=wr+V(-.26f*k,-.12f*k,0);}}
    F l=cone(q,sh,el,.095f,.085f);l=smin(l,cone(q,el,wr,.080f,.100f),.05f);l-=.014f*(ridge(p*7)-.5f);un(h,l,12);F hn=len(q-wr-V(-.06f,0,0))-.055f;V fd=norm(wr-el);for(int f=0;f<4;f++){F u=f-1.5f;V a=wr+V(-.06f,0,u*.028f);hn=smin(hn,cone(q,a,a+fd*.10f+V(0,-.07f,u*.01f),.016f,.008f),.02f);}un(h,hn,0);
    if(s<0){V g=wr+V(-.08f,0,0);V ax=norm(k<0?V(.55f*k*-1+.05f,1,0):V(-.05f-.95f*k,1-.55f*k,0));V a=g-ax*.95f,t=g+ax*.95f;un(h,cone(q,a,t,.024f,.022f),2);
      V per=norm(V(-ax.y,ax.x,0));V pv=t;F hk=1e9;for(int i=1;i<=7;i++){F u=i/7.f;V c=t+ax*(.24f*sinf(u*2.6f))+per*(.56f*u);hk=std::min(hk,cone(q,pv,c,.030f*(1.1f-u*.9f)+.004f,.030f*(1.1f-u*1.0f)+.003f));pv=c;}un(h,hk,1);
      V lc=t+per*.30f+V(0,-.30f,0);un(h,cone(q,t+per*.30f+ax*.20f,lc+V(0,.12f,0),.008f,.008f),2);un(h,ell(q-lc,V(.06f,.085f,.06f)),9);un(h,len(V(len(V(q.x-lc.x,0,q.z-lc.z))-.070f,fabsf(q.y-lc.y)-.075f,0))-.012f,2);}
    else{V lc=wr+V(-.06f,-.34f,0);un(h,cone(q,wr+V(-.06f,0,0),lc+V(0,.12f,0),.008f,.008f),2);un(h,ell(q-lc,V(.085f,.115f,.085f)),9);for(int i=0;i<6;i++){F a=i*1.047f;un(h,cone(q,lc+V(.10f*cosf(a),-.11f,.10f*sinf(a)),lc+V(.10f*cosf(a),.11f,.10f*sinf(a)),.008f,.008f),2);}un(h,len(V(len(V(q.x-lc.x,0,q.z-lc.z))-.10f,fabsf(q.y-lc.y)-.11f,0))-.014f,2);}}
  return h;}

// 눈먼 잔영: 눈이 없고, 귀 자리에 상가 확성기가 돋아 소리로 사냥해요
F horn(V p,V b,V dir,F L,F r0,F r1,F th,F&in){V q=p-b;F h=dot(q,dir);F r=len(q-dir*h);F u=clp(h/L);F R=mix(r0,r1,u*u*.7f+u*.3f);F d=std::max(fabsf(r-R)-th,std::max(-h,h-L));d=std::min(d,len(V(r-r1,h-L,0))-th*1.7f);in=std::max(r-R*.55f,fabsf(h-L*.32f)-.012f);return d*.8f;}
H blind(V p){
  F k=P.k,br=S(1)*.014f;V b=p-V(k>0?-.30f*k:-.12f*k,br+(k<0?k*.10f:k*.03f),0);H h{1e9,0};
  F d=ell(rotZ(b-V(.12f,.66f,0),-.18f),V(.36f,.185f,.20f));d=smin(d,ell(b-V(.40f,.60f,0),V(.17f,.17f,.16f)),.12f);d=smin(d,ell(b-V(-.16f,.70f,0),V(.20f,.20f,.225f)),.10f);
  for(int i=0;i<6;i++){F u=i/5.f;V q=V(-.18f+.62f*u,.86f-.06f*u*u-.03f*sinf(u*9),0);d=smin(d,cone(b,q,q+V(.06f,.085f-.03f*u,0),.034f,.004f),.045f);}
  // 머리: 길쭉하고 매끈, 눈이 없음
  F op=k>0?.55f*(1-k)+.35f:(k<0?-k*.95f:.10f+.05f*S(2));V hd=b-V(-.45f-(k>0?.08f*k:0),.70f-(k<0?.02f*k:0),0);d=smin(d,cone(b,V(-.22f,.72f,0),V(-.36f,.70f,0),.10f,.085f),.06f);
  F head=ell(rotZ(hd,-.10f),V(.200f,.115f,.112f));head=smin(head,ell(hd-V(.06f,.045f,0),V(.13f,.10f,.115f)),.05f);
  V jq=rotZ(hd-V(.10f,-.05f,0),op*.62f)+V(.10f,.05f,0);F jaw=ell(jq-V(-.02f,-.095f,0),V(.17f,.036f,.085f));head=smin(head,jaw,.025f);head=smax(head,-ell(rotZ(hd-V(-.07f,-.055f,0),op*.3f),V(.17f,.012f+.055f*op,.10f)),.012f);
  d=smin(d,head,.04f);
  for(int s=-1;s<=1;s+=2)for(int i=0;i<6;i++){F x=-.170f+.036f*i,z=s*(.036f+.0105f*i);un(h,cone(hd,V(x,-.040f,z),V(x-.004f,-.085f-(i%2)*.014f,z*.95f),.0105f,.0015f),1);un(h,cone(jq,V(x+.006f,-.080f,z*.92f),V(x+.002f,-.036f+(i%2)*.012f,z*.92f),.0100f,.0015f),1);}
  // 다리 넷: 무릎이 등보다 높이 솟음
  for(int s=-1;s<=1;s+=2)for(int f=0;f<2;f++){F ph=(f?.5f:0)+(s>0?.25f:0),w=S(1,ph);V hip=f?V(.38f,.60f,s*.13f):V(-.14f,.70f,s*.17f);V ft=f?V(.52f+(s>0?.10f:0),.03f,s*.34f):V(-.40f+(s>0?.14f:0),.03f,s*.33f);ft.y+=std::max(0.f,w)*.012f;V w0=V(b.x,b.y,b.z);
    if(!f){F m=s<0?1.f:.55f;if(k<0){ft=ft+V(.10f,.62f,-s*.06f)*(-k*m);}else{ft=ft+V(-.28f,.14f*(1-k),-s*.10f)*(k*m);}}
    V kn=mix(hip,ft,.45f)+V(f?.10f:-.02f,.36f-(k!=0&&!f?.10f*fabsf(k):0),s*.10f);V an=mix(kn,ft,.80f)+V(f?.05f:.04f,.03f,0);F l=cone(w0,hip,kn,.066f,.040f);l=smin(l,cone(w0,kn,an,.042f,.026f),.03f);l=smin(l,len(w0-an)-.034f,.03f);
    for(int c=-1;c<=1;c++){V a=an,m=mix(an,ft,.7f)+V(-.05f,.035f,c*.045f),e=ft+V(-.11f,-.01f,c*.060f);l=smin(l,cone(w0,a,m,.018f,.013f),.015f);l=std::min(l,cone(w0,m,e,.013f,.002f));}d=smin(d,l,.05f);}
  d-=(.022f*(ridge(p*6.2f)-.55f)+.007f*(ridge(p*17)-.5f))*mix(.35f,1,ss(.12f,.26f,len(hd)));
  un(h,d,0);
  // 확성기 귀
  for(int s=-1;s<=1;s+=2){F tw=.10f*S(1,s*.2f)+(k!=0?.12f:0);V dir=norm(V(-.42f-tw,.62f,s*.72f));V bs=V(.055f,.075f,s*.055f);F in;F e=horn(hd,bs,dir,.27f,.026f,.150f,.0085f,in);un(h,e,2);un(h,in,13);un(h,cone(hd,bs-dir*.05f,bs+dir*.05f,.044f,.036f),2);}
  {V dir=norm(V(-.25f,.80f,-.20f));F in;V bs(.10f,.84f,-.04f);F e=horn(b,bs,dir,.20f,.022f,.105f,.008f,in);un(h,e,2);un(h,in,13);V d2=norm(V(.30f,.72f,.42f));V b2(.27f,.78f,.06f);F e2=horn(b,b2,d2,.17f,.02f,.088f,.008f,in);un(h,e2,2);un(h,in,13);un(h,cone(b,V(.10f,.84f,-.04f),V(.27f,.80f,.06f),.013f,.013f),2);}
  return h;}
// 쇠사슬 고리: 가운데 c, 방향 t, 번갈아 눕는 고리
F link(V p,V c,V t,bool fl,F s){V q=p-c;if(dot(q,q)>.05f*s*s*40)return len(q)-.12f*s;V z(0,0,1);V u=norm(cross(t,z));V w=cross(t,u);F a=dot(q,t),x=dot(q,fl?u:w),y=dot(q,fl?w:u);F aa=std::max(0.f,fabsf(a)-.028f*s);return len(V(len(V(aa,x,0))-.034f*s,y,0))-.0125f*s;}
template<class C>F chain(V p,C cv,int n,F s){F d=1e9;V pr=cv(0);for(int i=1;i<=n;i++){V c=cv(i/(F)n);d=std::min(d,link(p,(pr+c)*.5f,norm(c-pr),i%2,s));pr=c;}return d;}
H chainer(V p){
  F k=P.k,br=S(1)*.016f;V b=p-V(k>0?-.12f*k:-.12f*k,br+(k<0?k*.05f:-k*.02f),0);H h{1e9,0};V q=rotZ(b-V(.06f,.86f,0),-(.16f+(k>0?.20f*k:.20f*k)));
  F d=ell(q-V(-.02f,.36f,0),V(.245f,.27f,.335f));d=smin(d,ell(q-V(.03f,.06f,0),V(.18f,.22f,.21f)),.12f);d=smin(d,ell(q-V(.05f,.56f,0),V(.20f,.12f,.25f)),.10f);
  for(int s=-1;s<=1;s+=2){V hip(.08f,.82f,s*.14f),kn(-.03f+(s>0?.17f:0),.46f,s*.20f),an(.10f+(s>0?.20f:0),.11f,s*.20f);V w=p-V(0,br*.3f,0);if(k<0){hip.x+=-.12f*k;kn.x+=-.08f*k;}else hip.x-=.12f*k;d=smin(d,cone(w,hip,kn,.135f,.085f),.08f);d=smin(d,cone(w,kn,an,.080f,.065f),.05f);d=smin(d,cone(w,an,an+V(-.17f,-.05f,0),.070f,.040f),.04f);
    un(h,len(V(len(V(w.x-an.x,0,w.z-an.z))-.090f,w.y-an.y-.10f,0))-.026f,2);}
  // 쇠가면
  V hd=q-V(-.15f,.70f,0);F m=len(V(hd.x,0,hd.z));F mk=std::max(m-(.128f+.022f*ss(.10f,-.16f,hd.y)),fabsf(hd.y-.01f)-.165f);mk=smax(mk,-(hd.y+.18f+.3f*hd.x*0),.01f);un(h,mk-.008f,2);un(h,std::max(m-.150f,fabsf(hd.y+.06f)-.014f),2);un(h,ell(hd-V(0,.17f,0),V(.13f,.045f,.13f)),2);
  un(h,std::max(std::max(m-.142f,fabsf(hd.y-.035f)-.017f),hd.x+.055f),3);for(int i=0;i<5;i++)un(h,box(rotY(hd,(i-2)*.32f)-V(-.146f,-.115f,0),V(.012f,.030f,.006f),.002f),1);
  d=smin(d,cone(q,V(.0f,.52f,0),V(-.11f,.62f,0),.10f,.09f),.06f);
  V wr0,wr1;
  for(int s=-1;s<=1;s+=2){V sh=V(-.02f,.50f,s*.33f),el=sh+V(-.05f,-.32f,s*.15f),wr=el+V(-.24f,-.20f+S(1,s*.1f)*.012f,-s*.04f);if(s<0){if(k<0){el=el+V(.22f*-k,.36f*-k,0);wr=wr+V(.52f*-k,.86f*-k,0);}else{el=el+V(-.18f*k,.26f*k,s*-.06f*k);wr=wr+V(-.34f*k,.46f*k,0);}wr0=wr;}else wr1=wr;
    d=smin(d,len(q-sh)-.145f,.10f);d=smin(d,cone(q,sh,el,.120f,.085f),.06f);d=smin(d,cone(q,el,wr,.092f,.078f),.05f);d=smin(d,len(q-wr)-.090f,.04f);V fd=norm(wr-el);for(int f=0;f<3;f++){V a=wr+fd*.05f+V(0,0,(f-1)*.052f);d=smin(d,cone(q,a,a+fd*.09f+V(-.02f,-.05f,0),.034f,.018f),.02f);}
    un(h,len(V(dot(q-wr+fd*.10f,fd),len((q-wr+fd*.10f)-fd*dot(q-wr+fd*.10f,fd))-.094f,0))-.028f,2);}
  d-=(.040f*(ridge(p*4.2f)-.55f)+.012f*(ridge(p*12)-.5f));un(h,d,0);
  // 몸을 감은 사슬
  for(int j=0;j<2;j++){F sg=j?-1.f:1.f;auto cv=[&](F u){F a=u*2*PI;V c(-.02f+.285f*cosf(a),.34f+.24f*sinf(a)*sg,.375f*sinf(a));return c;};un(h,chain(q,cv,26,1.05f),2);}
  // 던지는 사슬과 갈고리
  F ext=k>0?k:0,up=k<0?-k:0;auto cv=[&](F u){V a=wr0+V(-.04f,-.05f,0);V idle=a+V(-.02f-.34f*u*u,-.50f*std::min(1.f,u*1.35f)+.03f*S(1,u),-.05f*u);V thr=a+V(-1.02f*u,-.10f*u+.10f*sinf(u*7)*(1-ext),0);V bk=a+V(.42f*u,-.30f*u*u+.10f*u,0);V c=mix(mix(idle,bk,up),thr,ss(0,1,ext));return c;};
  un(h,chain(q,cv,13,1.45f),2);{V e=cv(1),t=norm(cv(1)-cv(.92f));V n=norm(cross(V(0,0,1),t));V a=e+t*.10f;F hk=cone(q,e,a,.022f,.024f);V pv=a;for(int i=1;i<=6;i++){F an=i/6.f*3.6f;V c=a+n*(.085f*(1-cosf(an)))+t*(.085f*sinf(an));hk=std::min(hk,cone(q,pv,c,.026f*(1-.12f*(i-1)),.026f*(1-.12f*i)));pv=c;}un(h,hk,1);}
  {auto c2=[&](F u){V a=wr1+V(-.03f,-.06f,0);return a+V(-.03f-.10f*u*u+.03f*S(1,u*.5f)*u,-.42f*u,0);};un(h,chain(q,c2,8,1.35f),2);}
  // 등에 꽂힌 이정표 철근
  for(int i=0;i<3;i++){V c=V(.16f,.50f-.10f*i,(i-1)*.16f);un(h,cone(q,c,c+V(.24f+.05f*i,.20f-.04f*i,(i-1)*.10f),.014f,.011f)-.002f*sinf(q.y*170),2);}
  return h;}
H map(V p){switch(kind){case 10:return blind(p);case 11:return chainer(p);case 0:return spider(p);case 1:return wraith(p);case 2:return brute(p);case 3:return eel(p,false);case 4:return diver(p);case 5:return nurse(p);case 6:return moth(p);case 7:return queen(p);case 8:{const F s=1.75f;H h=eel(p*(1/s),true);h.d*=s;return h;}default:return warden(p);}}
struct Px{F r,g,b,a;F er,eg,eb;F dep;V n;int m;};
F loopf(V p,F sp){ // looping rising noise
  F t=atk?A*.5f:T;F a=fbm(p*1.f-V(0,sp*t,0),4),b=fbm(p-V(0,sp*(t-1),0),4);return mix(a,b,t);}
int main(int c,char**v){
  kind=atoi(v[1]);atk=!strcmp(v[2],"a");F f=atof(v[3]);if(atk)A=f;else T=f;P.k=K();
  struct Cfg{int w,h;F cx,cy,yaw;}C[12]={{440,340,.02f,.55f,.62f},{400,520,.0f,1.12f,.60f},{640,640,-.02f,1.18f,.62f},{560,440,-.32f,.72f,.45f},{640,480,-.35f,.78f,.62f},{480,480,-.15f,.80f,.62f},{480,440,.0f,1.08f,.75f},{800,760,-.02f,1.10f,.62f},{960,800,-.55f,1.26f,.45f},{860,900,-.25f,1.46f,.60f},{600,420,-.02f,.62f,.62f},{900,560,-.42f,.92f,.60f}};
  Cfg g=C[kind];const F RS=kind>=8||(kind>=3&&kind<7)?.8f:1.f;g.w=roundf(g.w*RS);g.h=roundf(g.h*RS);const F ppm=RS*(kind==2?250:kind==8?225:kind==7||kind==9?270:260);const int SS=2;int W=g.w,HH=g.h;
  std::vector<Px>buf(W*SS*HH*SS);F pitch=.10f;
  auto toObj=[&](V q){return rotY(q,g.yaw);};
  V fwd=toObj(rotX(V(0,0,1),pitch)),up=toObj(rotX(V(0,1,0),pitch)),rt=toObj(V(1,0,0));
  V ctr(0,g.cy,0);
  auto L=[&](F x,F y,F z){return norm(rt*x+up*y-fwd*z);}; // view-space light: x right,y up,z toward viewer
  V rimL=L(.80f,.55f,-.45f),keyL=L(-.55f,.62f,.55f);
  par(HH*SS,[&](int j){for(int i=0;i<W*SS;i++){
    F sx=((i+.5f)/SS-W*.5f)/ppm+g.cx,sy=(HH*.5f-(j+.5f)/SS)/ppm;
    V ro=ctr+rt*sx+up*sy-fwd*3.4f;F t=0;H h;bool hit=false;F near=1e9;
    F smoke=0;
    for(int s=0;s<190&&t<7;s++){V p=ro+fwd*t;h=map(p);near=std::min(near,h.d);if(h.d<.0012f){hit=true;break;}
      F st=std::max(h.d*.72f,.002f);
      if(kind!=8&&kind!=3&&h.d<.20f&&h.m!=2&&h.m!=5&&h.m!=9&&kind!=6&&p.y>-.02f){st=std::min(st,kind>=7?.055f:.045f);F n=loopf(p*V(6.5f,3.0f,6.5f),3.f);F fall=ss(.17f,.0f,h.d);F hi=(kind==1?.95f:kind==3||kind==8?.25f:kind==9?.8f:.55f)*ss(.04f,.45f,p.y);F den=clp((n-.545f)*6.f)*fall*hi*(kind==11?.8f:1);smoke+=den*st*13;}
      t+=st;}
    Px&o=buf[j*W*SS+i];o={0,0,0,0,0,0,0,99,V(0),-1};
    if(hit){V p=ro+fwd*t;const F e=.0022f;
      V n=norm(V(map(p+V(e,0,0)).d-map(p-V(e,0,0)).d,map(p+V(0,e,0)).d-map(p-V(0,e,0)).d,map(p+V(0,0,e)).d-map(p-V(0,0,e)).d));
      F ao=1;for(int q=1;q<=4;q++){F r=.035f*q*q*.6f;ao-=(r-map(p+n*r).d)*(1.5f/q);}ao=clp(ao,.0f);
      F sh=1;{F tt=.03f;for(int q=0;q<22&&tt<1.2f;q++){F d=map(p+keyL*tt).d;sh=std::min(sh,9*d/tt);if(sh<.02f)break;tt+=clp(d,.02f,.12f);}sh=clp(sh);}
      F shr=1;{F tt=.04f;for(int q=0;q<20&&tt<1.2f;q++){F d=map(p+rimL*tt).d;shr=std::min(shr,8*d/tt);if(shr<.02f)break;tt+=clp(d,.02f,.12f);}shr=clp(shr);}
      F kd=dot(n,keyL)*.5f+.5f;kd=kd*mix(.55f,1,sh)*mix(.35f,1,ao);
      F fr=1-clp(-dot(n,fwd));
      F grain=(fbm(p*22,2)-.5f)*.10f;F l=kd+grain;
      V dk,md,lt,hl;
      if(h.m==0){dk=V(.020f,.028f,.044f);md=V(.070f,.088f,.118f);lt=V(.165f,.200f,.240f);hl=V(.33f,.40f,.45f);}
      else if(h.m==1){dk=V(.20f,.19f,.21f);md=V(.48f,.46f,.44f);lt=V(.80f,.78f,.72f);hl=V(.96f,.95f,.90f);}
      else{dk=V(.065f,.070f,.080f);md=V(.185f,.180f,.180f);lt=V(.34f,.32f,.30f);hl=V(.55f,.52f,.48f);
        F ru=ss(.52f,.62f,fbm(p*9,3));md=mix(md,V(.24f,.13f,.08f),ru*.7f);lt=mix(lt,V(.42f,.23f,.13f),ru*.7f);}
      if(h.m==4){dk=V(.010f,.026f,.036f);md=V(.030f,.080f,.098f);lt=V(.085f,.19f,.205f);hl=V(.36f,.62f,.62f);F bl=ss(.02f,-.12f,n.y);md=mix(md,V(.20f,.26f,.25f),bl*.7f);}
      else if(h.m==5){dk=V(.03f,.12f,.14f);md=V(.10f,.34f,.37f);lt=V(.45f,.78f,.78f);hl=V(.9f,1,1);}
      else if(h.m==6){dk=V(.055f,.050f,.022f);md=V(.20f,.175f,.060f);lt=V(.46f,.40f,.13f);hl=V(.80f,.74f,.40f);F gm=ss(.45f,.7f,fbm(p*V(7,3,7),3));md=mix(md,V(.07f,.075f,.05f),gm*.8f);lt=mix(lt,V(.17f,.17f,.10f),gm*.8f);}
      else if(h.m==7){dk=V(.03f,.012f,.016f);md=V(.16f,.035f,.040f);lt=V(.38f,.09f,.075f);hl=V(.65f,.22f,.18f);}
      else if(h.m==8){dk=V(.10f,.095f,.105f);md=V(.30f,.285f,.265f);lt=V(.60f,.575f,.50f);hl=V(.86f,.83f,.74f);F bd=ss(.60f,.70f,fbm(p*V(6,6,6)+V(5),3));md=mix(md,V(.22f,.05f,.045f),bd*.8f);lt=mix(lt,V(.36f,.09f,.07f),bd*.8f);}
      else if(h.m==9){dk=md=lt=hl=V(1,.62f,.22f);}
      else if(h.m==10){dk=V(.045f,.035f,.040f);md=V(.17f,.125f,.095f);lt=V(.40f,.28f,.17f);hl=V(.75f,.56f,.32f);F ey=ss(.62f,.72f,ridge(p*6.f,2));md=mix(md,V(.03f,.03f,.04f),ey*.7f);lt=mix(lt,V(.08f,.06f,.06f),ey*.7f);}
      else if(h.m==11){dk=V(.12f,.14f,.16f);md=V(.30f,.34f,.36f);lt=V(.58f,.64f,.65f);hl=V(.88f,.94f,.94f);}
      else if(h.m==13){dk=md=lt=hl=V(.4f,1,.95f);}
      else if(h.m==12){dk=V(.020f,.022f,.036f);md=V(.065f,.072f,.105f);lt=V(.16f,.17f,.22f);hl=V(.34f,.36f,.42f);}
      F s1=ss(.36f,.40f,l),s2=ss(.63f,.67f,l),s3=ss(.86f,.89f,l);
      V col=mix(mix(mix(dk,md,s1),lt,s2),hl,s3);
      F rim=clp(dot(n,rimL))*shr;F rr=ss(.42f,.50f,rim*(.55f+.8f*fr));
      V rc=h.m==1?V(.62f,.95f,.97f):V(.22f,.66f,.70f);col=mix(col,rc,rr*.92f);
      F rr2=ss(.72f,.78f,rim*(.5f+.8f*fr));col=mix(col,V(.75f,.98f,.98f),rr2*.8f);
      V em(0);
      // glowing cracks (결정핵 기운)
      if(h.m==0&&(kind<=2||kind==7||kind>=10)){F cr=ridge(p*(kind==2?3.6f:5.f)+V(3.1f),2);F z=kind==0?ss(.10f,.35f,p.x):kind==1?ss(.02f,.2f,.30f-len(p-V(-.05f,1.12f,0))):kind==7?ss(.25f,.6f,p.x):kind==10?ss(-.1f,.3f,p.x)*ss(.35f,.6f,p.y):kind==11?ss(.0f,.25f,.42f-len(p-V(-.02f,1.18f,-.1f))):ss(.0f,.3f,.55f-len(p-V(-.2f,1.05f,-.1f)));
        F pu=.8f+.2f*sinf(2*PI*(atk?A:T));F ck=ss(.905f,.95f,cr)*z*pu;em=V(.10f,.85f,.80f)*ck;col=mix(col,V(.55f,1,.95f),ck);}
      if(h.m==9){F q=clp(-dot(n,fwd));F fk=.85f+.15f*sinf(2*PI*(T*2));col=mix(V(.95f,.42f,.10f),V(1,.93f,.70f),ss(.25f,.8f,q));em=V(1.0f,.48f,.13f)*(.75f*fk);}
      if(h.m==4||h.m==6){V hv=norm(keyL-fwd);F sp=powf(clp(dot(n,hv)),50);col=mix(col,V(.85f,1,.98f),ss(.35f,.5f,sp)*.75f);}
      if(h.m==13){F fk=.8f+.2f*sinf(2*PI*(atk?A:T)*2);if(atk&&A>.12f)fk*=1.6f;col=mix(V(.10f,.75f,.72f),V(.8f,1,.98f),ss(.3f,.9f,clp(-dot(n,fwd))));em=V(.10f,.80f,.76f)*(.8f*fk);}
      if(h.m==4&&kind==8){F cr=ridge(p*2.6f+V(1.7f),2);F ck=ss(.93f,.965f,cr)*(.7f+.3f*sinf(2*PI*T));em=V(.12f,.8f,.9f)*ck;col=mix(col,V(.7f,1,1),ck);}
      if(h.m==3){F q=clp(-dot(n,fwd));col=mix(V(1,.22f,.08f),V(1,.90f,.66f),ss(.45f,.85f,q));em=V(1.3f,.26f,.07f);}
      // feet of wraith dissolve
      F al=1;if((kind==3||kind==8)&&p.y<.02f)al=ss(-.05f,.02f,p.y);if(kind==1){F y=p.y;F nn=loopf(p*V(5,3,5),2.5f);al=ss(.0f,.22f,(y-.30f)+ (nn-.5f)*.7f);}
      else{al=1;}
      o={col.x,col.y,col.z,al,em.x*al,em.y*al,em.z*al,t,n,h.m};
    }
    // smoke over
    F sa=1-expf(-smoke*1.5f);sa=ss(.10f,.62f,sa)*.58f;V sc=mix(V(.040f,.060f,.080f),V(.12f,.21f,.24f),ss(.7f,.0f,sa));
    if(hit){F q=sa*.42f*(o.m==3?0:o.m==1?.35f:1);o.r=mix(o.r,sc.x,q);o.g=mix(o.g,sc.y,q);o.b=mix(o.b,sc.z,q);o.a=std::max(o.a,sa);}
    else{o.r=sc.x;o.g=sc.y;o.b=sc.z;o.a=sa;}
  }});
  int w=W*SS,hh=HH*SS;
  // ink lines
  std::vector<F>ink(w*hh,0);
  for(int j=1;j<hh-1;j++)for(int i=1;i<w-1;i++){Px&p=buf[j*w+i];if(p.m<0)continue;F e=0;for(int q=0;q<4;q++){Px&r=buf[(j+(q==2)-(q==3))*w+i+(q==0)-(q==1)];if(r.m<0){continue;}if(r.dep-p.dep>.035f)e=1;if(r.m!=p.m)e=std::max(e,.9f);F nd=dot(r.n,p.n);if(nd<.45f)e=std::max(e,.55f);}ink[j*w+i]=e;}
  // glow blur
  std::vector<F>gl(w*hh*3,0),tm(w*hh*3);for(int i=0;i<w*hh;i++){gl[i*3]=buf[i].er;gl[i*3+1]=buf[i].eg;gl[i*3+2]=buf[i].eb;}
  std::vector<F>acc(w*hh*3,0);
  int R[2]={5,kind>=7?26:20};F WG[2]={.9f,1.9f};
  for(int q=0;q<2;q++){for(int it=0;it<3;it++){int r=R[q];
    for(int j=0;j<hh;j++)for(int c2=0;c2<3;c2++){F s=0;for(int i=-r;i<w;i++){if(i+r<w)s+=gl[(j*w+i+r)*3+c2];if(i-r-1>=0)s-=gl[(j*w+i-r-1)*3+c2];if(i>=0)tm[(j*w+i)*3+c2]=s/(2*r+1);}}
    for(int i=0;i<w;i++)for(int c2=0;c2<3;c2++){F s=0;for(int j=-r;j<hh;j++){if(j+r<hh)s+=tm[((j+r)*w+i)*3+c2];if(j-r-1>=0)s-=tm[((j-r-1)*w+i)*3+c2];if(j>=0)gl[(j*w+i)*3+c2]=s/(2*r+1);}}}
    for(size_t i=0;i<acc.size();i++)acc[i]+=gl[i]*WG[q];}
  std::vector<unsigned char>out(W*HH*4);
  for(int j=0;j<HH;j++)for(int i=0;i<W;i++){F r=0,G=0,b=0,a=0;for(int y=0;y<SS;y++)for(int x=0;x<SS;x++){int k=((j*SS+y)*w+i*SS+x);Px&p=buf[k];F ik=1-ink[k]*.85f;
      F pr=p.r*ik*p.a,pg=p.g*ik*p.a,pb=p.b*ik*p.a,pa=p.a;F gr=std::min(1.f,acc[k*3]),gg=std::min(1.f,acc[k*3+1]),gb=std::min(1.f,acc[k*3+2]);
      pr=1-(1-pr)*(1-gr);pg=1-(1-pg)*(1-gg);pb=1-(1-pb)*(1-gb);pa=std::max(pa,std::max(gr,std::max(gg,gb))*.9f);
      r+=pr;G+=pg;b+=pb;a+=pa;}
    F n=SS*SS;a/=n;r/=n;G/=n;b/=n;// edge fade at sprite border
    F bx=std::min(std::min(i,W-1-i),std::min(j,HH-1-j))/14.f;bx=clp(bx);
    unsigned char*o=&out[(j*W+i)*4];F ia=a>1e-4f?1/a:0;o[0]=clp(r*ia)*255;o[1]=clp(G*ia)*255;o[2]=clp(b*ia)*255;o[3]=clp(a*bx)*255;}
  FILE*fo=fopen(v[4],"wb");fwrite(&W,4,1,fo);fwrite(&HH,4,1,fo);fwrite(out.data(),1,out.size(),fo);fclose(fo);
}
