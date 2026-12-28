// 칸 전장과 마을을 비스듬히 내려다본 그림으로 만드는 렌더러: iso scene out.raw HW
#include <string>
#include "sdf.h"
struct Lt{V p,c;F r;};std::vector<Lt>Ls;struct H{F d;int m;};
inline void un(H&h,F d,int m){if(d<h.d){h.d=d;h.m=m;}}
inline F rep(F x,F s){return x-s*floorf(x/s+.5f);}
int SC=0;int GW=9,GH=7;std::vector<std::string>L;
F crystals(V p,V c,F s,int seed){V q=(p-c)*(1/s);F b=len(q)-1.3f;if(b>.6f)return b*s;F d=1e9;
 for(int i=0;i<7;i++){F a=hsh(seed,i,1)*6.28f,t=.15f+hsh(seed,i,2)*.65f;F l=.45f+.75f*hsh(seed,i,3);if(i==0){t=.05f;l=1.15f;}V dir(sinf(t)*cosf(a),cosf(t),sinf(t)*sinf(a));
  F h=dot(q,dir);V r=q-dir*h;V u=norm(cross(dir,V(.3f,.2f,1)));V w=cross(dir,u);F X=dot(r,u),Y=dot(r,w);F R=.13f+.07f*hsh(seed,i,4);
  F hx=std::max(std::max(fabsf(X),fabsf(X*.5f+Y*.866f)),fabsf(X*.5f-Y*.866f));F tip=std::max(0.f,(h-l*.72f)/(l*.28f));F e=std::max(hx-R*(1-tip),std::max(-h-.05f,h-l));d=std::min(d,e*.75f);}
 return d*s;}
void lantern(H&h,V q,F s){q=q*(1/s);un(h,ell(q,V(.075f,.105f,.075f))*s,29);un(h,(len(V(len(V(q.x,0,q.z))-.09f,fabsf(q.y)-.11f,0))-.014f)*s,4);for(int i=0;i<4;i++){F a=i*1.57f+.4f;un(h,cone(q,V(.09f*cosf(a),-.11f,.09f*sinf(a)),V(.09f*cosf(a),.11f,.09f*sinf(a)),.008f,.008f)*s,4);}}
void crate(H&h,V q,F s,int m){F b=box(q,V(s,s,s),.015f);un(h,b,m);F e=std::min(std::min(box(V(fabsf(q.x)-s,fabsf(q.y)-s,q.z),V(.035f,.035f,s+.02f),.005f),box(V(fabsf(q.x)-s,q.y,fabsf(q.z)-s),V(.035f,s+.02f,.035f),.005f)),box(V(q.x,fabsf(q.y)-s,fabsf(q.z)-s),V(s+.02f,.035f,.035f),.005f));un(h,e,m+1);}
void barrel(H&h,V q){F r=len(V(q.x,0,q.z));un(h,std::max(r-.24f-.010f*(fabsf(rep(q.y,.22f))<.02f),fabsf(q.y-.34f)-.34f),33);}
char cell(int x,int z){if(x<0||z<0||x>=GW||z>=GH)return' ';return L[z][x];}
bool RAILROW(int z){return SC==1?z==3:SC==2?(z==2):false;}
H map(V p){H h{1e9,0};
 if(SC<=3||SC==5||SC==6){ // 전장
  F fl=p.y;int cz=(int)floorf(p.z);
  F tr=1e9;if(SC<3||SC==6){F rz=SC==2?2.5f:3.5f;F q=box(V(0,p.y,p.z-rz),V(99,.16f,.5f),0);fl=std::max(p.y,-q);tr=q;
   un(h,std::max(p.y+.13f-.05f*vn(p*11),fabsf(p.z-rz)-.6f),34);
   F pl=box(V(p.x-4.5f,p.y+.04f,p.z-rz),V(.5f,.045f,.5f),.01f);F pk=std::max(pl,.012f-fabsf(rep(p.x-4.5f,.2f)));
   un(h,box(V(rep(p.x+.2f,.42f),p.y+.10f,p.z-rz),V(.075f,.045f,.44f),.01f),35);
   for(F s:{-.27f,.27f})un(h,box(V(0,p.y+.035f,p.z-rz-s),V(99,.055f,.028f),.008f),4);
   if(SC==1)un(h,pk,35);
   un(h,box(V(0,p.y+.012f,fabsf(p.z-rz)-.56f),V(99,.016f,.06f),.004f),9);}
  F ext=std::max(p.x-(GW+.55f),p.z-(GH+.55f));fl=std::max(fl,std::max(ext,std::max(-(p.z+1.25f),-(p.x+(SC==1?2.7f:SC==6?3.6f:1.25f)))));un(h,fl,8);
  un(h,std::max(p.y+.10f,std::max(ext-.06f,-(p.y+3.f))),2);
  // 뒤쪽 벽 (z<0)
  {F w=std::max(p.z+1.15f,-(p.z+1.40f));F d=std::max(w,p.y-2.9f);un(h,std::max(std::max(d,p.x-GW-.6f),-(p.x+1.40f)),1);un(h,box(V(p.x-4,p.y-2.95f,p.z+1.12f),V(GW*.5f+1.2f,.07f,.14f),.02f),3);
   F cx=rep(p.x-1.5f,3.f);un(h,box(V(cx,p.y-1.4f,p.z+1.06f),V(.2f,1.5f,.16f),.02f)+(p.x>GW+.4f?1:0),2);
   if(SC!=5)un(h,box(V(p.x-3,p.y-1.75f,p.z+1.08f),V(.95f,.24f,.05f),.015f),SC!=2?10:3);
   un(h,len(V(p.y-2.45f,p.z+1.02f,0))-.06f+(p.x>GW+.5f?1:0),3);un(h,len(V(p.y-2.28f,p.z+1.04f,0))-.035f+(p.x>GW+.5f?1:0),3);
   if(SC!=5)un(h,box(V(p.x-6.f,p.y-1.05f,p.z+1.12f),V(.42f,.6f,.04f),.01f),13);
   else{F ox=p.x>GW+.3f||p.x<-1.f?1.f:0.f;F sx=rep(p.x-3.f,3.f);int id=(int)floorf((p.x-1.5f)/3.f);F op=id==1?.62f:id==0?.0f:.18f; // 닫힌 가게 셔터와 꺼진 간판
    un(h,std::max(box(V(sx,p.y-.86f-op,p.z+1.13f),V(1.16f,.88f,.035f),.01f)-.013f*fabsf(sinf(p.y*32)),-p.y)+ox,46);un(h,box(V(fabsf(sx)-1.2f,p.y-.95f,p.z+1.08f),V(.05f,.98f,.07f),.01f)+ox,3);
    un(h,box(V(sx,p.y-2.02f,p.z+.99f),V(1.12f,.23f,.10f),.03f)+ox,47);un(h,box(V(sx,p.y-1.74f,p.z+.92f),V(1.24f,.03f,.22f),.01f)+ox,3);
    if(op>.0f){un(h,box(V(sx,p.y-op*.5f,p.z+1.30f),V(1.1f,op*.5f,.10f),0)+ox,15);}}
   un(h,box(V(rep(p.x-1.5f,6.f),p.y-2.05f,p.z+.86f),V(.07f,.11f,.07f),.03f)+(p.x>GW?1:0),14);}
  // 왼쪽 벽 (x<0): 멈춘 열차
  if(SC==1){V q=V(p.x+1.75f,p.y-1.05f,p.z-2.9f);F b=box(q,V(.72f,1.25f,4.6f),.22f);F fx=q.x-.72f;F wz=rep(q.z,1.5f);F win=box(V(fx,q.y-.32f,wz),V(.10f,.32f,.42f),.06f);F dr=box(V(fx,q.y+.12f,rep(q.z-.75f,1.5f)),V(.03f,.95f,.26f),.01f);
   F sk=std::max(std::max(b,-win),-dr);un(h,sk,5);un(h,std::max(b+.05f,win),6);un(h,box(V(q.x,q.y+1.42f,q.z),V(.6f,.2f,4.3f),.03f),3);}
  else if(SC==6){F w=std::max(std::max(p.x+1.15f,-(p.x+1.60f)),std::max(std::max(p.y-2.9f,p.z-GH-.6f),-(p.z+1.40f)));V q(0,p.y,p.z-3.5f);F ar=std::min(box(V(0,q.y-.6f,q.z),V(9,1.1f,1.15f),0),len(V(0,(q.y-1.45f)*1.1f,q.z))-1.15f);un(h,std::max(w,-ar),1);
   F rg=std::max(fabsf(std::min(box(V(0,q.y-.6f,q.z),V(9,1.1f,1.15f),0),len(V(0,(q.y-1.45f)*1.1f,q.z))-1.15f)-.10f)-.11f,fabsf(p.x+1.16f)-.12f);un(h,std::max(rg,-p.y),2);
   un(h,std::max(std::max(ar-.02f,-(ar+.06f)),std::max(p.x+1.3f,-(p.x+3.6f))),2);un(h,box(V(p.x+3.5f,p.y-1.3f,q.z),V(.05f,1.6f,1.3f),0),12);
   for(int i=0;i<2;i++)un(h,len(p-V(-.98f,2.0f-i*.0f,3.5f+(i?1.42f:-1.42f)))-.10f,i?14:29);}
  else{F w=std::max(p.x+1.15f,-(p.x+1.40f));un(h,std::max(std::max(std::max(w,p.y-2.9f),p.z-GH-.6f),-(p.z+1.40f)),SC==3?21:SC==5?48:1);
   if(SC==5){F oz=p.z>GH+.3f||p.z<-.9f?1.f:0.f;F sz=rep(p.z-3.5f,3.f);int id=(int)floorf((p.z-2.f)/3.f);un(h,box(V(p.x+1.13f,p.y-1.0f,sz),V(.05f,.92f,1.16f),.01f)+oz,id==0?6:15);un(h,box(V(p.x+1.06f,p.y-1.0f,sz),V(.05f,.95f,.035f),.01f)+oz,3);un(h,box(V(p.x+1.06f,p.y-.10f,sz),V(.09f,.10f,1.2f),.01f)+oz,3);un(h,box(V(p.x+.99f,p.y-2.12f,sz),V(.10f,.21f,1.14f),.03f)+oz,47);
    if(id!=0)for(int j=0;j<3;j++){V m=V(p.x+1.02f,p.y-.9f,sz)-V(.0f,.5f-.45f*j,.5f-.5f*j);un(h,std::max(rotX(m,.5f+j).y*.0f+box(rotX(m,.6f+j*1.1f),V(.012f,.30f,.16f),0),0.f)+oz,30);}}F c2=rep(p.z-2.f,3.f);un(h,box(V(p.x+1.06f,p.y-1.4f,c2),V(.16f,1.5f,.2f),.02f)+(p.z>GH+.4f?1:0),2);
   if(SC==2){un(h,std::max(len(V(p.x+1.2f,p.y-.9f,p.z-2.5f)*V(.3f,1,1).x)-9,1.f),2);}}
  // 자잘한 잔해와 결정
  for(int i=0;i<26;i++){F a=hsh(i,3,SC+17),b=hsh(i,4,SC+17),c=hsh(i,5,17);F s=.018f+.04f*c*c;V q(p.x-a*(GW+.8f),p.y-s*.4f,p.z-b*(GH+.8f));if(fabsf(q.x)>.3f||fabsf(q.z)>.3f)continue;q=rotY(rotZ(q,a*9),b*9);un(h,box(q,V(s,s*.6f,s*.8f),.006f),2);}
  un(h,crystals(p,V(-.75f,0,-.55f),.55f,3),7);un(h,crystals(p,V(GW+.25f,0,-.65f),.6f,5),7);if(SC!=1&&SC!=6)un(h,crystals(p,V(-.7f,0,5.2f),.5f,9),7);
  if(SC==2){for(int i=0;i<5;i++){V q=p-V(-.55f+hsh(i,1,5)*.5f,.0f,.6f+i*1.45f);un(h,smin(ell(q-V(0,.12f,0),V(.16f,.2f,.16f)),ell(q-V(.18f,.09f,.12f),V(.12f,.15f,.12f)),.05f),36);}}
  return h;}
 if(SC==4){ // 마을: 옛 환승 통로에 차린 대피소
  F ext=std::max(std::max(p.x-10.6f,p.z-8.6f),std::max(-(p.z+1.95f),-(p.x+.75f)));un(h,std::max(p.y-.004f*fbm(p*7,2),ext),8);un(h,std::max(p.y+.10f,ext-.06f),2);
  {F d=std::max(std::max(p.z+.65f,p.y-2.3f-.55f*vn(V(p.x*1.1f,1,1))),std::max(-(p.z+1.05f),-(p.x+1.05f)));F ar=1e9;for(F c:{2.2f,6.8f}){V q(p.x-c,p.y,0);F a=std::max(std::min(box(V(q.x,q.y-.7f,0),V(.75f,.8f,9),0),len(V(q.x,q.y-1.4f,0))-.75f),-(p.z+1.9f));ar=std::min(ar,a);}un(h,std::max(std::max(d,-ar),p.x-10.6f),1);
   F cx=p.x-4.45f;un(h,box(V(cx,p.y-1.6f,p.z+.6f),V(.25f,1.7f,.2f),.02f),2);un(h,box(V(p.x-9.3f,p.y-1.6f,p.z+.6f),V(.25f,1.7f,.2f),.02f),2);}
  {F d=std::max(std::max(std::max(p.x+.65f,-(p.x+1.05f)),p.y-2.2f-.6f*vn(V(p.z*1.1f,2,1))),std::max(p.z-8.6f,-(p.z+1.05f)));un(h,d,1);for(F c:{1.8f,5.2f})un(h,box(V(p.x+.6f,p.y-1.6f,p.z-c),V(.2f,1.7f,.25f),.02f),2);}
  // 대장간 (왼쪽 뒤)
  {V q=p-V(1.1f,0,2.9f);F rf=box(rotZ(q-V(-.35f,1.78f,0),-.22f),V(1.05f,.035f,1.15f),.01f)+.012f*sinf(q.z*40);un(h,rf*.8f,19);for(F z:{-1.f,1.f})un(h,cone(q,V(.55f,0,z),V(.55f,1.58f,z),.045f,.045f),35);
   un(h,box(q-V(-.75f,.55f,-.35f),V(.42f,.55f,.45f),.05f),33);un(h,box(q-V(-.40f,.52f,-.35f),V(.12f,.22f,.26f),.05f),29);un(h,box(q-V(-.75f,1.7f,-.35f),V(.14f,.9f,.14f),.02f),3);
   un(h,box(q-V(.25f,.22f,.35f),V(.15f,.22f,.12f),.02f),35);un(h,smin(box(q-V(.25f,.50f,.35f),V(.24f,.07f,.09f),.02f),cone(q,V(.45f,.52f,.35f),V(.62f,.55f,.35f),.05f,.015f),.04f),3);
   un(h,box(q-V(-.7f,.42f,.75f),V(.34f,.04f,.3f),.01f),35);for(int i=0;i<4;i++)un(h,cone(q,V(-.92f+i*.15f,.46f,.62f),V(-.97f+i*.15f,1.25f,.95f),.018f,.018f),i%2?3:14+0*i);}
  // 급수탑
  {V q=p-V(3.15f,0,.55f);for(int a=-1;a<=1;a+=2)for(int b=-1;b<=1;b+=2){un(h,cone(q,V(a*.55f,0,b*.55f),V(a*.34f,2.5f,b*.34f),.05f,.045f),3);}for(int i=0;i<2;i++){F y=.75f+i*.85f,r=.50f-.07f*i;un(h,box(V(q.x,q.y-y,fabsf(q.z)-r),V(r,.03f,.025f),.005f),3);un(h,box(V(fabsf(q.x)-r,q.y-y,q.z),V(.025f,.03f,r),.005f),3);un(h,cone(V(q.x,q.y,fabsf(q.z)-r),V(-r,y,0),V(r,y+.8f,0),.016f,.016f),3);}
   F r=len(V(q.x,0,q.z));un(h,std::max(r-.62f-.012f*(fabsf(rep(q.y,.3f))<.025f),fabsf(q.y-3.05f)-.52f),33);un(h,std::max((r-.70f+(q.y-3.55f)*1.45f)*.55f,-(q.y-3.55f)),19);un(h,std::max(r-.85f,fabsf(q.y-2.5f)-.03f),35);un(h,(len(V(r-.82f,q.y-2.72f,0))-.014f),3);
   un(h,crystals(q,V(0,3.95f,0),.34f,31),7);un(h,box(q-V(0,3.02f,.64f),V(.46f,.17f,.02f),.01f),16);un(h,len(V(q.x+.1f,0,q.z-.3f))-.04f+(q.y>2.5f?1:0),3);}
  // 협회 출장소
  {V q=p-V(7.0f,0,7.2f);un(h,box(q-V(0,.42f,0),V(.75f,.42f,.26f),.02f),42);un(h,box(q-V(0,.86f,0),V(.80f,.03f,.31f),.01f),35);un(h,box(rotX(q-V(-.35f,1.08f,0),.2f),V(.17f,.20f,.03f),.02f),12);un(h,box(rotX(q-V(-.35f,1.08f,0),.2f)-V(0,0,-.032f),V(.14f,.16f,.006f),0),30);for(int i=0;i<4;i++)un(h,box(rotY(q-V(.25f,.90f+.025f*i,.02f),.2f*i),V(.13f,.011f,.17f),0),39);lantern(h,q-V(.66f,1.02f,0),1.1f);un(h,cone(q,V(-.7f,.88f,-.2f),V(-.7f,1.75f,-.2f),.018f,.018f),3);un(h,box(q-V(-.48f,1.6f,-.2f),V(.22f,.14f,.01f),0),43);}
  // 상점 (오른쪽 뒤)
  {V q=p-V(5.4f,0,1.0f);F st=rotX(q-V(0,1.92f,.25f),.28f).y;V r=rotX(q-V(0,1.92f,.25f),.28f);un(h,(box(r,V(1.25f,.03f,.8f),.01f)+.0f)*.9f,37);for(F x:{-1.15f,1.15f})for(F z:{-.45f,.85f})un(h,cone(q,V(x,0,z),V(x,z<0?2.05f:1.7f,z),.035f,.035f),35);
   un(h,box(q-V(0,.42f,.55f),V(1.1f,.42f,.28f),.02f),31);for(int i=0;i<9;i++){F a=hsh(i,2,8);V c(-.95f+i*.235f,.93f,.45f+.18f*(i%2));un(h,i%3==0?ell(q-c,V(.09f,.10f,.09f)):i%3==1?box(q-c,V(.075f,.09f,.07f),.02f):cone(q-c,V(0,-.08f,0),V(0,.12f,0),.05f,.025f),i%3==0?38:i%3==1?31:30);}
   crate(h,q-V(-1.0f,.26f,-.6f),.26f,31);crate(h,q-V(-.42f,.22f,-.62f),.22f,31);crate(h,rotY(q-V(-.95f,.72f,-.6f),.4f),.2f,31);barrel(h,q-V(1.65f,0,.1f));}
  // 의뢰판
  {V q=p-V(8.55f,0,1.1f);un(h,box(q-V(0,1.15f,0),V(.75f,.5f,.04f),.02f),35);for(F x:{-.68f,.68f})un(h,box(q-V(x,.85f,0),V(.05f,.88f,.05f),.01f),31);for(int i=0;i<7;i++){F a=hsh(i,1,3),b=hsh(i,2,3);un(h,box(rotZ(q-V(-.52f+.35f*(i%4)+.05f*a,i<4?1.36f:1.0f,.055f),(a-.5f)*.3f),V(.11f,.14f,.006f),0),39);}lantern(h,q-V(0,1.88f,.06f),1.2f);}
  // 모닥불과 동료 쉼터
  {V q=p-V(5.3f,0,4.9f);F r=len(V(q.x,0,q.z));for(int i=0;i<9;i++){F a=i*.698f;un(h,ell(q-V(.38f*cosf(a),.05f,.38f*sinf(a)),V(.12f,.09f,.11f)),2);}for(int i=0;i<4;i++){F a=i*.8f;un(h,cone(q,V(.26f*cosf(a),.05f,.26f*sinf(a)),V(-.2f*cosf(a),.14f,-.2f*sinf(a)),.045f,.04f),35);}
   F fl=ell(q-V(0,.28f,0),V(.17f,.32f,.17f))+.06f*(vn(q*V(1,1,1).x*9+V(3))-.5f);un(h,smin(fl,ell(q-V(.09f,.16f,.05f),V(.11f,.2f,.11f)),.06f)*.7f,40);
   un(h,cone(q,V(-1.15f,.16f,.55f),V(-.45f,.16f,1.15f),.15f,.15f),35);un(h,cone(q,V(1.05f,.16f,-.75f),V(1.25f,.16f,.35f),.15f,.15f),35);crate(h,rotY(q-V(.3f,.2f,1.3f),.5f),.2f,31);}
  // 천막 (왼쪽 앞)
  {V q=rotY(p-V(1.55f,0,6.4f),.0f);F a=fabsf(q.x)*.80f+q.y*.60f-.92f;F t=std::max(std::max(a,fabsf(q.z)-1.0f),-q.y);F in=std::max(fabsf(q.x)*.80f+q.y*.60f-.86f,-(q.z-.2f));t=std::max(t,-in);un(h,t*.9f,41);un(h,box(q-V(0,.05f,.2f),V(.5f,.05f,.7f),.04f),37);}
  // 출구 바리케이드와 짐 (오른쪽)
  {V q=p-V(9.4f,0,5.2f);for(int i=0;i<3;i++){un(h,box(rotX(q-V(0,.5f+.32f*i,-.0f),.05f*(i-1)),V(.05f,.10f,.95f),.01f),i==1?25:35);}for(F z:{-.8f,.8f})un(h,box(rotZ(q-V(.0f,.6f,z),.2f),V(.05f,.7f,.05f),.01f),31);lantern(h,q-V(0,1.55f,-.8f),1.1f);
   crate(h,q-V(.1f,.28f,-1.75f),.28f,31);crate(h,rotY(q-V(.05f,.80f,-1.75f),.3f),.22f,31);barrel(h,q-V(.1f,0,1.7f));}
  barrel(h,p-V(8.6f,0,7.8f));crate(h,rotY(p-V(3.6f,.22f,7.9f),.3f),.22f,31);
  // 줄 전구
  {F t=clp((p.x-.2f)/9.8f),y=2.75f-.45f*sinf(3.1416f*fmodf(t*3,1.f)),z=2.4f+.9f*t;un(h,len(V(p.y-y,p.z-z,0))-.012f+((p.x<.1f||p.x>10)?1:0),12);F u=rep(p.x-.25f,.55f);un(h,ell(V(u,p.y-y+.085f,p.z-z),V(.05f,.065f,.05f))+((p.x<.3f||p.x>9.9f)?1:0),29);}
  un(h,crystals(p,V(10.2f,0,.1f),.55f,21),7);un(h,crystals(p,V(-.25f,0,8.1f),.45f,23),7);
  return h;}
 // 따로 세우는 물건들 (한 칸 가운데가 원점)
 V q=p;
 if(SC==10){un(h,box(V(q.x,q.y-1.05f,q.z),V(.30f,1.05f,.30f),.04f)+0,1);F dm=len(V(q.x-.30f,q.y-1.35f,q.z-.28f))-(.20f+.16f*vn(p*7));h.d=smax(h.d,-dm,.03f);un(h,box(V(q.x,q.y-.10f,q.z),V(.36f,.11f,.36f),.02f),2);un(h,box(rotX(rotZ(V(q.x,q.y-2.1f,q.z),.12f),.1f),V(.30f,.10f,.30f),.05f)-.03f*vn(p*9),2);un(h,box(V(q.x-.03f,q.y-1.0f,q.z-.305f),V(.17f,.25f,.006f),0),13);for(int i=0;i<3;i++)un(h,cone(q,V(-.15f+.14f*i,2.1f,.05f*i),V(-.17f+.16f*i,2.35f+.08f*i,.1f*i-.05f),.014f,.012f),4);}
 if(SC==11){crate(h,rotY(q-V(-.12f,.27f,-.08f),.12f),.27f,31);crate(h,rotY(q-V(.20f,.20f,.22f),-.35f),.20f,31);crate(h,rotY(q-V(-.10f,.73f,-.08f),.5f),.19f,31);}
 if(SC==12){un(h,crystals(q,V(0),.62f,21),7);}
 if(SC==13){V r=q-V(0,.42f,0);un(h,box(r,V(.44f,.028f,.19f),.02f),3);un(h,box(rotX(r-V(0,.30f,-.20f),-.14f),V(.44f,.16f,.018f),.015f),3);for(F x:{-.36f,.36f})un(h,box(V(q.x-x,q.y-.2f,q.z),V(.03f,.22f,.15f),.01f),3);}
 if(SC==14){for(int i=0;i<3;i++)un(h,box(rotZ(q-V(0,.2f+.27f*i,.02f*i),.06f*(i-1)),V(.46f,.105f,.03f),.01f),i==1?25:35);for(F x:{-.32f,.32f})un(h,cone(q,V(x,.0f,-.22f),V(x,.92f,.05f),.035f,.035f),31);}
 if(SC==15){for(int i=0;i<4;i++){F a=i*1.7f;un(h,ell(q-V(.17f*cosf(a)*(i>0),.17f,.17f*sinf(a)*(i>0)),V(.15f,.20f,.15f)),36);}for(int i=0;i<5;i++){F a=i*1.26f;un(h,cone(q,V(.12f*cosf(a),.2f,.12f*sinf(a)),V(.46f*cosf(a),.0f,.46f*sinf(a)),.012f,.02f),39);}}
 if(SC==16){lantern(h,q-V(0,.95f,0),1.3f);un(h,cone(q,V(0,0,0),V(0,1.25f,0),.03f,.025f),35);un(h,cone(q,V(0,1.2f,0),V(.14f,1.2f,0),.018f,.015f),3);}
 if(SC==17){un(h,box(q-V(0,.45f,0),V(.42f,.45f,.13f),.05f),44);un(h,box(q-V(0,.92f,0),V(.43f,.035f,.15f),.02f),3);un(h,box(q-V(.22f,.96f,0),V(.09f,.015f,.07f),.01f),14);un(h,box(q-V(-.05f,.5f,.16f),V(.03f,.18f,.10f),.03f),45);}
 if(SC==18){V r=q-V(0,.62f,0);un(h,smin(ell(r,V(.27f,.58f,.25f)),ell(r-V(.05f,-.25f,.04f),V(.30f,.36f,.27f)),.1f)-.012f*sinf(r.y*34+3*r.x)-.01f*vn(p*14),36);for(int i=0;i<7;i++){F a=i*.9f;un(h,cone(q,V(.2f*cosf(a),.4f+.1f*i,.2f*sinf(a)),V(.55f*cosf(a),i%2?0:.05f,.55f*sinf(a)),.014f,.022f),39);}}
 if(SC==19){un(h,box(q-V(0,.58f,0),V(.27f,.58f,.15f),.03f),33);un(h,box(q-V(0,1.19f,0),V(.30f,.035f,.18f),.01f),3);un(h,box(q-V(0,.05f,0),V(.32f,.06f,.20f),.01f),2);un(h,box(rotX(q-V(0,.88f,.155f),-.12f),V(.20f,.15f,.02f),.01f),30);un(h,box(q-V(0,.56f,.155f),V(.20f,.03f,.02f),.005f),25);
  for(int i=0;i<3;i++)un(h,len(q-V(-.13f+.13f*i,.66f,.165f))-.026f,i==1?29:14);un(h,cone(q,V(.10f,.34f,.15f),V(.14f,.50f,.30f),.018f,.018f),4);un(h,len(q-V(.14f,.51f,.31f))-.04f,14);un(h,cone(q,V(-.22f,1.2f,-.05f),V(-.30f,1.75f,-.12f),.025f,.025f),12);un(h,cone(q,V(-.27f,.1f,.1f),V(-.52f,.02f,.34f),.03f,.03f),12);un(h,len(q-V(.16f,1.29f,0))-.055f,14);}
 if(SC==20){for(int i=0;i<9;i++){F a=hsh(i,1,20),b=hsh(i,2,20),c=hsh(i,3,20);F s=.10f+.16f*c;V r=q-V((a-.5f)*.55f*(i>1),s*.55f+(i<2?.10f+.26f*i:.02f),(b-.5f)*.55f*(i>1));r=rotY(rotZ(r,(a-.5f)*1.1f),b*3);un(h,box(r,V(s*1.25f,s*.62f,s),.02f)-.012f*vn(p*9),i==3?1:2);}
  un(h,cone(q,V(-.1f,.3f,0),V(-.42f,.95f,.1f),.014f,.012f),4);un(h,cone(q,V(.12f,.3f,.05f),V(.30f,.88f,-.1f),.014f,.012f),4);un(h,cone(q,V(.05f,.35f,.1f),V(.45f,.55f,.32f),.014f,.012f),4);}
 if(SC>=21&&SC<=23){F X=q.x;F cap=SC==22?-.42f:SC==23?.42f:9;V r=q-V(0,1.0f,0);F b=box(V(0,r.y,r.z),V(1,.86f,.43f),.12f);F e=fabsf(X)-.5f;if(SC==22)e=std::max(e,-(X+.42f));if(SC==23)e=std::max(e,X-.42f);
  F win=box(V(X,r.y-.24f,fabsf(r.z)-.43f),V(.31f,.27f,.06f),.05f);un(h,std::max(std::max(b,e),-win),5);un(h,std::max(std::max(b+.03f,e),win),6);un(h,std::max(box(V(0,r.y-.90f,r.z),V(1,.07f,.34f),.02f),e),3);un(h,std::max(box(V(0,q.y-.16f,q.z),V(1,.10f,.30f),.02f),e),3);
  for(F z:{-.27f,.27f})un(h,std::max(len(V(X,q.y-.14f,0))-.13f,fabsf(q.z-z)-.03f),4);
  if(SC>21){F s=SC==22?-1.f:1.f;un(h,len(V(q.x-s*.43f,q.y-.52f,q.z-.22f))-.05f,29);un(h,len(V(q.x-s*.43f,q.y-.52f,q.z+.22f))-.05f,14);un(h,box(V(q.x-s*.42f,q.y-1.26f,q.z),V(.03f,.22f,.30f),.02f),6);}}
 if(SC==24){ // 무너진 진열대
  for(F x:{-.40f,.40f})un(h,box(rotZ(q-V(x,.62f,0),.05f),V(.028f,.64f,.24f),.006f),3);for(int i=0;i<4;i++){V r=rotZ(q-V(0,.12f+.34f*i,0),i==2?.20f:i==3?-.09f:.03f);un(h,box(r,V(.42f,.018f,.25f),.005f),44);
   for(int j=0;j<4;j++){F a=hsh(i,j,24);if(a<.35f)continue;F x=-.29f+.19f*j,s=.055f+.03f*a;V c=r-V(x,s+.018f,.05f*(a-.5f));un(h,a>.8f?box(rotY(c,a*5),V(s*.9f,s*1.2f,s*.8f),.01f):a>.55f?std::max(len(V(c.x,0,c.z))-s*.62f,fabsf(c.y)-s):ell(c,V(s,s*.8f,s)),a>.8f?31:a>.65f?33:38);}}
  un(h,box(q-V(0,.62f,-.24f),V(.40f,.62f,.012f),0),3);for(int i=0;i<4;i++){F a=hsh(i,1,24);un(h,box(rotY(rotZ(q-V(-.35f+.24f*i,.05f,.36f+.06f*a),a*2),a*6),V(.07f,.04f,.06f),.01f),i%2?31:38);}}
 if(SC==25){ // 비상 전원함
  un(h,box(q-V(0,.75f,0),V(.30f,.55f,.16f),.02f),49);un(h,box(q-V(0,.12f,0),V(.24f,.13f,.13f),.01f),2);un(h,box(q-V(0,1.34f,0),V(.33f,.03f,.19f),.01f),3);un(h,box(q-V(-.02f,.78f,.165f),V(.22f,.42f,.012f),.01f),3);un(h,box(q-V(-.10f,.98f,.18f),V(.10f,.07f,.01f),0),30);for(int i=0;i<3;i++)un(h,len(q-V(.05f+.06f*i,.98f,.18f))-.020f,i?14:29);un(h,cone(q,V(.02f,.62f,.17f),V(.02f,.84f,.30f),.022f,.022f),4);un(h,len(q-V(.02f,.86f,.31f))-.042f,14);
  un(h,box(q-V(0,1.52f,.02f),V(.22f,.13f,.015f),.01f),25);un(h,cone(q,V(-.24f,.3f,0),V(-.50f,.02f,.3f),.028f,.028f),12);un(h,cone(q,V(.24f,.3f,0),V(.5f,.02f,.18f),.028f,.028f),12);}
 return h;}
unsigned char S1[800*200],S2[800*200],S3[200*300];F tex(unsigned char*s,int w,int h,F u,F v){if(u<0||v<0||u>=1||v>=1)return 0;return s[int(v*h)*w+int(u*w)]/255.f;}
int main(int c,char**v){SC=atoi(v[1]);F HW=c>3?atof(v[3]):96;bool PROP=SC>=10;const int SS=2;
 auto ld=[&](const char*n,void*b,size_t z){FILE*f=fopen(n,"rb");if(f){fread(b,1,z,f);fclose(f);}};ld("s_station.raw",S1,sizeof S1);ld("s_town.raw",S2,sizeof S2);ld("s_poster.raw",S3,sizeof S3);
 L=SC==5?std::vector<std::string>{".........",".........",".........",".........",".........",".........","........."}:SC==6?std::vector<std::string>{".........",".........",".....w...","rrrrrrrrr",".........","..w......","........."}:SC==3?std::vector<std::string>{".........","..w......",".ww......",".........",".......w.","......ww.","........."}:SC==2?std::vector<std::string>{"#....w..#",".s....s..","rrrrrrrrr","..w...#..",".ww..s...","....c..w.","#.s....c#"}:std::vector<std::string>{"..#...#..",".c....w..","......ww.","rrrr.rrrr","..w...c..","#.......#","...c.....",};
 V teal(.16f,.95f,.92f),red(1.f,.16f,.08f),cold(.55f,.75f,.95f),amber(1.f,.60f,.26f);
 if(SC==1)Ls={{V(4.5f,4.2f,3.5f),cold*.85f,4.6f},{V(1.f,3.8f,6.5f),cold*.55f,3.6f},{V(8.4f,3.8f,1.f),cold*.5f,3.4f},{V(-.5f,.6f,-.3f),teal*1.0f,1.9f},{V(GW+.1f,.6f,-.4f),teal*1.0f,2.0f},{V(1.5f,2.0f,-.6f),red*1.3f,1.8f},{V(7.5f,2.0f,-.6f),red*1.3f,1.8f},{V(-1.2f,1.4f,2.2f),amber*1.0f,1.9f}};
 if(SC==2)Ls={{V(4.5f,4.2f,3.5f),cold*.6f,4.6f},{V(7.8f,3.8f,5.5f),teal*.35f,3.6f},{V(-.5f,.6f,-.3f),teal*1.2f,2.2f},{V(GW+.1f,.6f,-.4f),teal*1.1f,2.2f},{V(-.45f,.6f,5.2f),teal*1.1f,2.0f},{V(1.5f,2.0f,-.6f),red*1.6f,2.2f},{V(7.5f,2.0f,-.6f),red*1.6f,2.2f},{V(-.4f,1.2f,2.6f),red*.9f,2.0f}};
 if(SC==4)Ls={{V(5.3f,.75f,4.9f),amber*2.1f,3.0f},{V(1.0f,.65f,2.6f),V(1.f,.42f,.12f)*1.9f,1.7f},{V(5.4f,1.6f,1.6f),amber*1.3f,1.9f},{V(8.55f,1.9f,1.5f),amber*1.2f,1.7f},{V(9.2f,1.6f,4.5f),amber*1.1f,1.7f},{V(1.8f,2.4f,2.7f),amber*.55f,1.9f},{V(4.2f,2.5f,2.8f),amber*.55f,1.9f},{V(7.f,2.5f,3.1f),amber*.55f,1.9f},{V(5.f,4.6f,5.5f),cold*.55f,5.2f},{V(1.6f,.7f,7.2f),amber*.8f,1.4f},{V(10.f,.6f,.4f),teal*.9f,1.6f},{V(-.1f,.5f,7.9f),teal*.8f,1.4f},{V(3.15f,4.4f,1.6f),teal*1.5f,2.6f},{V(7.4f,1.5f,7.7f),amber*1.0f,1.5f}};
if(SC==3)Ls={{V(4.5f,4.2f,3.5f),cold*.95f,4.8f},{V(1.f,3.8f,6.f),cold*.6f,3.6f},{V(-.5f,.6f,-.3f),teal*.8f,1.7f},{V(GW+.1f,.6f,-.4f),teal*.9f,1.9f},{V(1.5f,2.0f,-.6f),red*1.0f,1.7f},{V(7.5f,2.0f,-.6f),amber*1.4f,2.0f},{V(4.5f,2.2f,-.5f),amber*.9f,2.0f},{V(-.5f,2.f,3.5f),cold*.9f,2.0f}};
 if(SC==5)Ls={{V(4.5f,4.2f,3.5f),cold*.62f,4.8f},{V(1.f,3.8f,6.f),V(.62f,.45f,.95f)*.55f,3.8f},{V(-.5f,.6f,-.3f),teal*.8f,1.8f},{V(GW+.1f,.6f,-.4f),teal*.8f,1.8f},{V(-.45f,.6f,5.2f),teal*.7f,1.6f},{V(3.f,2.1f,-.35f),V(1.f,.22f,.62f)*1.7f,2.3f},{V(6.2f,2.1f,-.35f),V(.50f,.30f,1.f)*1.1f,2.0f},{V(-.35f,2.1f,3.5f),V(.55f,.30f,1.f)*1.1f,2.0f}};
 if(SC==6)Ls={{V(4.5f,4.2f,3.5f),cold*.72f,4.6f},{V(8.4f,3.8f,3.5f),amber*.95f,3.6f},{V(-.5f,.6f,-.3f),teal*.8f,1.8f},{V(GW+.1f,.6f,-.4f),teal*.9f,1.9f},{V(1.5f,2.0f,-.6f),red*1.3f,2.0f},{V(7.5f,2.0f,-.6f),amber*1.5f,2.2f},{V(4.5f,2.2f,-.5f),amber*1.1f,2.0f},{V(-.6f,2.f,2.1f),amber*1.1f,1.8f},{V(-.6f,2.f,4.9f),red*1.2f,1.8f},{V(-1.6f,.8f,3.5f),red*.7f,1.8f}};
 if(PROP)Ls={{V(.9f,2.6f,1.6f),cold*.95f,3.4f},{V(-1.4f,1.5f,.4f),teal*.45f,2.2f},{V(1.6f,.7f,-.6f),red*.35f,1.8f}};if(SC==12)Ls.push_back({V(0,.4f,.3f),teal*.7f,1.0f});if(SC==16)Ls.push_back({V(.1f,.9f,.2f),amber*1.0f,1.0f});
 F ppm=HW/.70710678f;V R(.70710678f,0,-.70710678f),U(-.35355339f,.8660254f,-.35355339f),FW(-.61237244f,-.5f,-.61237244f);
 // 화면 범위 (격자 0,0 모서리가 원점)
 F x0,x1,y0,y1;if(PROP){x0=-.95f;x1=.95f;y0=-.62f;y1=2.45f;}else if(SC==4){x0=-9.3f*.7071f;x1=11.3f*.7071f;y1=4.05f;y0=-19.4f*.35355f-.12f;}else{x0=-(GH+1.9f)*.7071f;x1=(GW+1.9f)*.7071f;y1=2.95f;y0=-(GW+GH+1.2f)*.35355f-.25f;}
 int W=roundf((x1-x0)*ppm),HH=roundf((y1-y0)*ppm);int w=W*SS,hh=HH*SS;struct P{V c;F a,dep;V n;int m;};std::vector<P>B((size_t)w*hh);
 auto march=[&](V ro,V rd,F t0,F tm,H&h)->F{F t=t0;for(int s=0;s<200&&t<tm;s++){h=map(ro+rd*t);if(h.d<.0016f)return t;t+=std::max(h.d*.85f,.0016f);}return -1;};
 auto shade=[&](V p,V rd,V n,int m,F&lum,V&em)->V{em=V(0);V al(.2f);F x=p.x;F gr=fbm(V(x*1.3f,p.y*1.1f,p.z*1.3f),4),fine=fbm(p*9,3);F spec=0;F SD=fabsf(n.x)>.6f?p.z:p.x;
  switch(m){
   case 1:{F tw=.30f,th=.15f;F row=floorf(p.y/th);F uu=SD/tw+.5f*fmodf(fabsf(row),2.f);F gx=fabsf(uu-floorf(uu)-.5f),gy=fabsf(p.y/th-row-.5f);F gt=std::max(ss(.455f,.485f,gx),ss(.42f,.47f,gy));F id=hsh((int)floorf(uu),(int)row,3);al=mix(V(.36f,.43f,.42f),V(.48f,.55f,.53f),id);if(p.y>1.03f&&p.y<1.21f)al=SC==4?V(.16f,.40f,.44f):V(.75f,.36f,.13f);if(id>.93f){al=V(.13f);gt*=.3f;}al=mix(al,V(.10f,.115f,.12f),gt*.85f);F st=ss(.42f,.70f,fbm(V(x*2.6f,p.y*.35f,p.z*2.6f),4));al=mix(al,V(.12f,.13f,.12f),st*(SC==4?.5f:.75f));spec=.25f*(1-gt);break;}
   case 2:al=mix(V(.17f,.175f,.18f),V(.31f,.31f,.30f),gr);al=mix(al,V(.09f),ss(.88f,.94f,ridge(p*1.1f,2)));al=al*(.75f+.5f*fine);break;
   case 3:al=mix(V(.17f,.19f,.20f),V(.29f,.16f,.09f),ss(.48f,.62f,gr*.6f+fine*.4f));spec=.4f;break;
   case 4:al=V(.30f,.22f,.18f)*(.7f+.6f*fine);if(!PROP&&(SC<3||SC==6)&&n.y>.7f)al=V(.55f,.56f,.56f);spec=.6f;break;
   case 5:{al=V(.40f,.44f,.46f);F q=p.y-1.05f;if(q>-.42f&&q<-.20f)al=V(.10f,.42f,.44f);if(q>-.17f&&q<-.13f)al=V(.75f,.36f,.13f);if(q>1.1f)al=V(.22f,.25f,.27f);F ru=ss(.50f,.64f,fbm(V(x*2.2f,p.y*.8f,p.z*2),4));al=mix(al,V(.24f,.135f,.085f),ru*.85f);F dr=ss(.5f,.75f,fbm(V(p.z*7,p.y*.5f,1),3));al=mix(al,V(.10f,.11f,.115f),dr*.6f);spec=.5f;break;}
   case 6:al=V(.03f,.05f,.06f);spec=1.f;em=amber*.10f*ss(.4f,.6f,vn(V(floorf(p.z/1.5f)*3.3f,1,1)));break;
   case 7:{F q=clp(-dot(n,rd));al=V(.10f,.55f,.55f);F e=.35f+.65f*ss(.2f,.9f,q);em=mix(V(.02f,.20f,.25f),V(.16f,.78f,.78f),e*e)*(.30f+.85f*ss(-.5f,.9f,n.y*.7f+.8f*n.x));spec=1;break;}
   case 8:{F u=p.x*2,w2=p.z*2;F gx=fabsf(u-floorf(u)-.5f),gz=fabsf(w2-floorf(w2)-.5f);F gt=std::max(ss(.475f,.492f,gx),ss(.475f,.492f,gz));F id=hsh((int)floorf(u),(int)floorf(w2),9),id2=hsh((int)floorf(p.x),(int)floorf(p.z),4);
     al=mix(V(.20f,.215f,.225f),V(.31f,.32f,.325f),id*.45f+gr*.35f+id2*.2f);if(SC==5){int cx=(int)floorf(p.x),cz=(int)floorf(p.z);al=mix((cx+cz)&1?V(.20f,.17f,.25f):V(.36f,.34f,.38f),V(.28f,.27f,.31f),gr*.5f+id*.2f);}if(SC==4)al=mix(V(.25f,.235f,.21f),V(.37f,.345f,.31f),id*.5f+gr*.5f);al=al*(.8f+.4f*fine);al=mix(al,V(.05f,.055f,.06f),gt);if(id>.95f)al=al*.45f;
     F ck=ss(.955f,.975f,ridge(V(x*.55f,1,p.z*.55f),2));al=mix(al,V(.04f,.045f,.05f),ck);F wet=ss(.54f,.62f,fbm(V(x*.55f+4,2,p.z*.55f+7),3));if(SC==4)wet*=.4f;al=mix(al,al*.5f,wet);
     F pd=0;if(SC<4||SC==6){int cx=(int)floorf(p.x),cz=(int)floorf(p.z);for(int a=-1;a<=1;a++)for(int b=-1;b<=1;b++)if(cell(cx+a,cz+b)=='w'){V q(p.x-(cx+a+.5f),0,p.z-(cz+b+.5f));F d=box(q,V(.46f,1,.46f),.25f)+.10f*(fbm(V(p.x*3,2,p.z*3),3)-.5f);pd=std::max(pd,ss(.03f,-.03f,d));}}
     if(pd>0){al=mix(al,V(.030f,.075f,.095f),pd*.9f);wet=std::max(wet,pd);}spec=wet;if(pd>.5f)spec=1;break;}
   case 9:al=V(.70f,.52f,.14f)*(.55f+.75f*fine);al=mix(al,V(.16f,.14f,.10f),ss(.45f,.68f,gr)*.8f);break;
   case 10:{F u=(p.x-2.05f)/1.9f,vv=(1.99f-p.y)/.48f;F t=tex(S1,800,200,u,vv);al=mix(V(.62f,.66f,.64f),V(.05f,.07f,.08f),t);al=mix(al,V(.17f,.13f,.10f),ss(.58f,.74f,fbm(V(x*3,p.y*3,1),4))*.7f);em=al*.10f;break;}
   case 16:{F u=(p.x-3.15f+.46f)/.92f,vv=(3.02f+.17f-p.y)/.34f;F t=tex(S2,800,200,u,vv);al=mix(V(.30f,.17f,.08f),V(1.f,.80f,.42f),t);al=mix(al,V(.10f,.07f,.05f),ss(.55f,.72f,gr)*.4f);em=al*(.08f+.45f*t);break;}
   case 13:{F u=PROP?(p.x+.03f+.17f)/.34f:(p.x-5.58f)/.84f,vv=PROP?(1.25f-p.y)/.50f:(1.65f-p.y)/1.2f;F t=tex(S3,200,300,u,vv);al=V(.60f,.56f,.46f);F fc=ss(.15f,.14f,len(V((u-.5f),(vv-.40f)*1.5f,0)));F bd=ss(.24f,.23f,len(V((u-.5f),(vv-.64f)*1.5f,0)))*(vv<.60f);al=mix(al,V(.10f),std::max(t,std::max(fc,bd)));al=mix(al,V(.28f,.22f,.15f),ss(.5f,.7f,gr)*.6f);break;}
   case 12:al=V(.05f,.055f,.06f);break;
   case 14:al=V(.45f,.07f,.04f);em=(SC==4)?V(0):V(1.f,.22f,.12f);break;
   case 15:al=V(.10f,.10f,.10f)*(.6f+.7f*gr);break;
   case 19:{al=mix(V(.24f,.27f,.28f),V(.36f,.38f,.38f),gr);al=mix(al,V(.26f,.13f,.08f),ss(.46f,.62f,fbm(V(x*2.4f,3,p.z*1.2f),4))*.85f);spec=.3f;break;}
   case 21:{al=p.y<.92f?V(.20f,.33f,.29f):V(.47f,.49f,.45f);al=mix(al,V(.17f,.16f,.13f),ss(.44f,.72f,fbm(V(x*2.2f,p.y*.4f,p.z*2.2f),4))*.75f);break;}
   case 46:{F g2=fbm(V(x*3,p.y*1.2f,p.z*3),4);al=mix(V(.27f,.30f,.33f),V(.38f,.40f,.43f),gr);al=mix(al,V(.27f,.15f,.09f),ss(.50f,.66f,g2)*.8f);F t=ss(.49f,.53f,fbm(V(x*1.6f+3,p.y*2.2f,1),2))*ss(.35f,.6f,p.y)*(1-ss(1.2f,1.5f,p.y));al=mix(al,V(.58f,.16f,.36f),t*.55f);spec=.35f;break;}
   case 47:{F v2=SD;int k=(int)floorf((v2+.0f)/3.f);F lit=(SC==5&&fabsf(n.z)>.5f&&p.x>1.6f&&p.x<4.4f)?1.f:0.f;F u=fabsf(rep(v2,.42f));al=lit>0?V(.80f,.20f,.45f):k%2?V(.20f,.17f,.30f):V(.15f,.22f,.28f);F st=ss(.10f,.08f,fabsf(p.y-(fabsf(n.x)>.5f?2.12f:2.02f)))*(u<.15f?1.f:0.f)*(hsh((int)floorf(v2/.42f),3,1)>.25f?1.f:0.f);al=mix(al,lit>0?V(1.f,.75f,.85f):V(.45f,.47f,.50f),st*.9f);al=al*(.7f+.4f*fine);em=lit>0?al*(.55f+.5f*st):V(0);break;}
   case 48:{al=p.y<.75f?V(.23f,.19f,.33f):V(.45f,.43f,.47f);al=mix(al,V(.15f,.14f,.15f),ss(.44f,.72f,fbm(V(x*2.2f,p.y*.4f,p.z*2.2f),4))*.75f);break;}
   case 49:al=mix(V(.62f,.45f,.12f),V(.72f,.55f,.18f),gr);al=mix(al,V(.20f,.12f,.08f),ss(.52f,.68f,fbm(p*3.f,4))*.75f);spec=.4f;break;
   case 25:al=(fmodf(fabsf((SC==4?p.z:p.x)*1.f+p.y)*5.f,2.f)<1)?V(.78f,.70f,.60f):V(.75f,.22f,.08f);al=al*(.65f+.5f*gr);break;
   case 29:em=V(1.f,.62f,.24f)*(.85f+.3f*clp(-dot(n,rd)));al=V(.6f,.4f,.2f);break;
   case 30:al=V(.20f,.45f,.42f);em=V(.02f,.06f,.06f);spec=1;break;
   case 31:case 32:{F g2=fbm(V(p.x*3,p.y*14,p.z*3),3);al=m==31?mix(V(.33f,.22f,.13f),V(.47f,.33f,.20f),g2):mix(V(.24f,.16f,.10f),V(.34f,.24f,.15f),g2);al=al*(.75f+.4f*gr);break;}
   case 33:al=mix(V(.14f,.30f,.33f),V(.20f,.38f,.40f),gr);al=mix(al,V(.27f,.14f,.08f),ss(.50f,.64f,fbm(p*2.6f,4)));spec=.4f;break;
   case 34:{al=mix(V(.13f,.125f,.12f),V(.27f,.25f,.23f),vn(p*22));al=mix(al,V(.05f),ss(.35f,.2f,vn(p*22)));break;}
   case 35:{F g2=fbm(V(p.x*(SC<4||SC==6?14:4),p.y*6,p.z*(SC<4||SC==6?4:9)),3);al=mix(V(.20f,.135f,.09f),V(.36f,.25f,.16f),g2);break;}
   case 36:al=mix(V(.42f,.40f,.36f),V(.62f,.60f,.55f),ridge(p*7,2));em=V(.10f,.30f,.28f)*ss(.6f,.1f,fabsf(n.y));spec=.6f;break;
   case 37:{bool s=fmodf(fabsf(p.x+20)*2.2f,2.f)<1;al=s?V(.70f,.24f,.12f):V(.78f,.70f,.56f);al=al*(.65f+.5f*gr);break;}
   case 44:al=mix(V(.42f,.45f,.46f),V(.52f,.55f,.55f),gr);al=mix(al,V(.24f,.14f,.09f),ss(.5f,.66f,fbm(p*3.f,4))*.8f);if(p.y>.62f&&p.y<.72f)al=V(.75f,.36f,.13f);spec=.5f;break;
   case 45:al=V(.55f,.20f,.10f);break;
   case 38:al=V(.75f,.30f,.12f)*(.7f+.4f*fine);break;
   case 39:al=V(.72f,.68f,.58f)*(.75f+.3f*fine);break;
   case 40:{F y=clp((p.y-.05f)/.6f);em=mix(V(1.6f,1.05f,.35f),V(1.2f,.30f,.06f),y);al=V(0);break;}
   case 42:al=mix(V(.22f,.27f,.34f),V(.30f,.36f,.44f),gr);al=al*(.8f+.3f*fine);if(fabsf(p.y-.62f)<.03f)al=V(.75f,.62f,.25f);break;
   case 43:al=V(.16f,.24f,.42f);if(len(V(p.x-6.52f,p.y-1.6f,0))<.08f)al=V(.85f,.75f,.4f);break;
   case 41:{al=mix(V(.20f,.29f,.27f),V(.29f,.38f,.34f),gr);al=al*(.8f+.35f*fine);if(fabsf(rep(p.z,.66f))<.02f)al=al*.6f;break;}}
  F ao=1;for(int q=1;q<=4;q++){F r=.05f*q*q;ao-=(r-map(p+n*r).d)*(.9f/(q*q*.6f+.4f));}ao=clp(ao,.12f,1);
  F A=SC==4?1.35f:PROP?1.25f:1.15f;V Lt=V(.055f,.075f,.090f)*(.6f+.4f*n.y)*ao*1.9f*A;V vL(0);
  for(auto&l:Ls){V d=l.p-p;F D=len(d);if(D>l.r*3.2f)continue;V ld=d*(1/D);F nl=clp(dot(n,ld)*.85f+.15f);F at=1/(1+(D*D)/(l.r*l.r)*2.6f);at*=ss(l.r*3.2f,l.r*1.6f,D);if(nl*at<.004f)continue;
   F sh=1;{F t=.04f;for(int q=0;q<30&&t<D-.32f;q++){H k=map(p+ld*t+n*.01f);bool e2=k.m==7||k.m==14||k.m==29||k.m==40||k.m==6;F dd=e2?1e3f:k.d;sh=std::min(sh,7*dd/t);if(sh<.02f)break;t+=clp(dd,.03f,.35f);}sh=clp(sh);}
   F e=nl*at*sh,s=sqrtf(e)+(fine-.5f)*.05f,qf=s*5,fl=floorf(qf);s=std::max(0.f,(fl+ss(.38f,.62f,qf-fl))/5);vL=vL+l.c*(s*s);}
  Lt=Lt+vL;V col=al*Lt*2.1f;if(spec>0&&m!=8){for(auto&l:Ls){V d=l.p-p;F D=len(d);if(D>l.r*2.5f)continue;V hv=norm(norm(d)-rd);F s=powf(clp(dot(n,hv)),40)*spec/(1+D*D);col=col+l.c*(ss(.10f,.20f,s)*.35f);}}
  lum=spec;return col+em;};
 auto nrm=[&](V p){const F e=.002f;return norm(V(map(p+V(e,0,0)).d-map(p-V(e,0,0)).d,map(p+V(0,e,0)).d-map(p-V(0,e,0)).d,map(p+V(0,0,e)).d-map(p-V(0,0,e)).d));};
 par(hh,[&](int j){for(int i=0;i<w;i++){F sx=x0+(i+.5f)/SS/ppm,sy=y1-(j+.5f)/SS/ppm;V ro=R*sx+U*sy-FW*16;P&o=B[(size_t)j*w+i];o.a=0;o.m=-1;o.dep=99;o.c=V(0);o.n=V(0);H h;F t=march(ro,FW,PROP?11:4,34,h);
   if(t>0){V p=ro+FW*t;if(PROP&&p.y<-.05f){continue;}V n=nrm(p);F lum;V em;V col=shade(p,FW,n,h.m,lum,em);
    if(h.m==8&&lum>.05f&&n.y>.8f){V r=norm(FW-n*(2*dot(FW,n))+V((vn(p*30)-.5f)*.04f,0,0));H h2;F t2=march(p+n*.01f,r,.02f,6,h2);V rc(.02f,.03f,.035f);if(t2>0){V q=p+n*.01f+r*t2;F l2;V e2;rc=shade(q,r,nrm(q),h2.m,l2,e2);}col=mix(col,col*.6f+rc*.8f,lum*.75f);}
    if(!PROP){F dd=ss(-.1f,-1.6f,p.y);col=col*(1-dd);}
    o.c=col;o.a=1;o.m=h.m;o.dep=t;o.n=n;}
   if(!PROP){V fg(0);F tt=t>0?t:30;for(auto&l:Ls){V d=l.p-ro;F b=dot(d,FW);F D=sqrtf(std::max(.02f,dot(d,d)-b*b));if(D>l.r*2.2f)continue;F I=(atanf((tt-b)/D)+atanf(b/D))/D;fg=fg+l.c*(I*.022f*ss(l.r*2.2f,0,D));}o.c=o.c+fg;o.a=1;}
 }});
 std::vector<F>ink((size_t)w*hh,0);
 for(int j=1;j<hh-1;j++)for(int i=1;i<w-1;i++){P&p=B[(size_t)j*w+i];if(p.m<0)continue;F e=0;for(int q=0;q<4;q++){P&r=B[(size_t)(j+(q==2)-(q==3))*w+i+(q==0)-(q==1)];if(r.m<0){e=std::max(e,.9f);continue;}if(r.dep-p.dep>.09f)e=1;if(r.m!=p.m&&!(p.m==6&&r.m==15))e=std::max(e,.75f);if(dot(r.n,p.n)<.6f)e=std::max(e,.55f);}ink[(size_t)j*w+i]=e;}
 std::vector<unsigned char>out((size_t)W*HH*4);auto tm=[](F x){x=std::max(0.f,x);x=x*(1+x*.18f)/(1+x*.62f);return powf(clp(x),1/1.55f);};
 for(int j=0;j<HH;j++)for(int i=0;i<W;i++){V s(0);F a=0;for(int y=0;y<SS;y++)for(int x=0;x<SS;x++){size_t k=(size_t)(j*SS+y)*w+i*SS+x;P&p=B[k];V q=p.c*(1-ink[k]*.70f);s=s+V(tm(q.x),tm(q.y),tm(q.z))*p.a;a+=p.a;}unsigned char*o=&out[((size_t)j*W+i)*4];F ia=a>0?1/a:0;o[0]=clp(s.x*ia)*255;o[1]=clp(s.y*ia)*255;o[2]=clp(s.z*ia)*255;o[3]=a/(SS*SS)*255;}
 FILE*f=fopen(v[2],"wb");fwrite(&W,4,1,f);fwrite(&HH,4,1,f);fwrite(out.data(),1,out.size(),f);fclose(f);printf("%d %d ox %.1f oy %.1f\n",W,HH,-x0*ppm,y1*ppm);}
