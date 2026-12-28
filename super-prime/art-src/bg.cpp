// 폐역 배경 렌더러. bg far|near out.raw [scale]
#include "sdf.h"
bool FAR;int Z=1;F PX; // loop period
struct Lt{V p,c;F r;};std::vector<Lt>Ls;
unsigned char SN[400*720],SR[400*480];unsigned char S1[800*200],S2[800*200],S3[200*300];
F tex(unsigned char*s,int w,int h,F u,F v){if(u<0||v<0||u>=1||v>=1)return 0;return s[int(v*h)*w+int(u*w)]/255.f;}
struct H{F d;int m;};
inline void un(H&h,F d,int m){if(d<h.d){h.d=d;h.m=m;}}
inline F rep(F x,F s){return x-s*floorf(x/s+.5f);}
inline F wrp(F x){return x-PX*floorf(x/PX);}      // 0..PX
inline F dx(F x,F c){return x-c-PX*floorf((x-c)/PX+.5f);} // wrapped delta
// materials: 1 tile wall 2 concrete 3 metal 4 rail 5 train paint 6 window 7 crystal 8 floor 9 tactile 10 sign 11 lamp 12 cable 13 poster 14 red lamp 15 interior 16 hang sign
F crystals(V p,V c,F s,int seed){V q=V(dx(p.x,c.x),p.y-c.y,p.z-c.z)*(1/s);F b=len(q)-1.3f;if(b>.6f)return b*s;F d=1e9;
 for(int i=0;i<7;i++){F a=hsh(seed,i,1)*6.28f,t=.15f+hsh(seed,i,2)*.65f;F l=.45f+.75f*hsh(seed,i,3);if(i==0){t=.05f;l=1.15f;}V dir(sinf(t)*cosf(a),cosf(t),sinf(t)*sinf(a)*.6f);
  F h=dot(q,dir);V r=q-dir*h;V u=norm(cross(dir,V(.3f,.2f,1)));V w=cross(dir,u);F X=dot(r,u),Y=dot(r,w);F R=.13f+.07f*hsh(seed,i,4);
  F hx=std::max(std::max(fabsf(X),fabsf(X*.5f+Y*.866f)),fabsf(X*.5f-Y*.866f));F tip=std::max(0.f,(h-l*.72f)/(l*.28f));F e=std::max(hx-R*(1-tip),std::max(-h-.05f,h-l));d=std::min(d,e*.75f);}
 return d*s;}
H mapFar(V p){H h{1e9,0};F x=wrp(p.x);
 // back wall, ceiling
 un(h,4.75f-p.z,1);
 F ceil=3.65f-p.y; ceil=std::min(ceil,box(V(rep(p.x,2.25f),p.y-3.65f,0),V(.16f,.26f,99),.02f));
 // collapsed hole
 {F hx=dx(p.x,13.6f);F hole=len(V(hx*.9f,0,(p.z-3.1f)*1.1f))-(.80f+.35f*vn(V(hx*3,1,p.z*3)));ceil=smax(ceil,-hole,.05f);}
 un(h,ceil,2);
 un(h,3.65f+1.2f-p.y,2);
 // track bed
 F bed=p.y+1.15f-.05f*vn(p*9);un(h,bed,2);
 un(h,box(V(rep(p.x,.62f),p.y+1.10f,p.z-3.3f),V(.11f,.07f,1.05f),.02f),4);
 for(F z:{2.75f,3.85f}){un(h,box(V(0,p.y+.98f,p.z-z),V(99,.075f,.035f),.01f),4);}
 // far ledge + wainscot
 un(h,box(V(0,p.y+.75f,p.z-4.75f),V(99,.42f,.38f),.02f),2);
 // pipes along the wall and cables
 un(h,len(V(p.y-2.95f,p.z-4.6f,0))-.075f,3);un(h,len(V(p.y-3.15f,p.z-4.62f,0))-.045f,3);
 un(h,box(V(rep(p.x,1.5f),p.y-3.03f,p.z-4.66f),V(.03f,.20f,.09f),.01f),3);
 {F s=.10f*sinf(p.x*6.2831853f/PX*6)+.05f*sinf(p.x*6.2831853f/PX*11);un(h,(len(V(p.y-3.28f+.16f*fabsf(sinf(p.x*3.14159f/PX*10)),p.z-2.9f-s,0))-.022f)*.8f,12);}
 // wall columns
 {F cx=dx(p.x,9.35f);F cx2=dx(p.x,17.9f);F c3=dx(p.x,13.6f);for(F c:{cx,cx2,c3}){un(h,box(V(c,p.y-1.2f,p.z-4.65f),V(.24f,2.6f,.22f),.02f),2);}}
 // station sign
 {F sx=dx(p.x,11.45f);un(h,box(rotZ(V(sx,p.y-2.02f,p.z-4.62f),.045f),V(1.05f,.27f,.05f),.015f),10);
  un(h,box(V(dx(p.x,15.7f),p.y-1.55f,p.z-4.70f),V(.95f,.62f,.05f),.01f),3);un(h,box(V(dx(p.x,15.7f),p.y-1.55f,p.z-4.66f),V(.87f,.54f,.03f),.01f),13);}
 // derelict train, x 0.6..8.3
 {F tx=x-4.45f;V q=V(tx,p.y-1.02f,p.z-3.35f);F body=box(q,V(3.95f,1.42f,1.12f),.30f);
  F shell=body;
  // windows & doors on near face
  F fz=q.z+1.12f;
  F wx=rep(q.x+1.98f*.5f,1.98f);F cell=floorf((q.x+1.98f*.5f)/1.98f+.5f);
  F win=box(V(wx-.0f,q.y-.36f,fz),V(.46f,.34f,.10f),.07f);
  F dr=box(V(rep(q.x,1.98f),q.y+.06f,fz),V(.34f,.98f,.028f),.01f);
  F dgap=box(V(rep(q.x,1.98f),q.y+.06f,fz),V(.012f,.98f,.09f),0);
  F dwin=box(V(fabsf(rep(q.x,1.98f))-.17f,q.y-.36f,fz),V(.095f,.33f,.10f),.03f);
  if(fabsf(q.x)>3.6f){win=dr=dwin=dgap=1e3;}
  F open=1e3; {F od=q.x-1.98f;open=box(V(od,q.y+.06f,fz),V(.30f,.96f,.5f),.02f);} // forced-open door
  shell=std::max(shell,-(dr));shell=std::max(shell,-dgap);
  F skin=std::max(shell,-(body+.05f)); // hollow
  skin=std::max(skin,-win);skin=std::max(skin,-dwin);skin=std::max(skin,-open);
  un(h,skin,5);
  F gl=std::max(body+.03f,-(body+.045f));gl=std::max(gl,std::min(win,dwin));gl=std::max(gl,-open);
  if(!(cell==1||cell==-1))un(h,gl,6);
  un(h,std::max(body+.05f,-(q.z-.55f)),15); // interior back
  un(h,box(V(q.x,q.y+1.52f,q.z),V(3.6f,.16f,.8f),.03f),3); // underframe
  for(F w:{-2.9f,-2.0f,2.0f,2.9f})un(h,std::max(len(V(q.x-w,q.y+1.74f,0))-.32f,fabsf(q.z+.62f)-.07f),3);
  un(h,box(V(q.x,q.y-1.05f,fz+.012f),V(3.65f,.012f,.02f),0),3);
  un(h,box(V(q.x-1.6f*clp(floorf(q.x/1.6f+.5f),-2,2),q.y-1.47f,q.z),V(.42f,.10f,.42f),.03f),3);
  un(h,len(V(q.x+3.97f,q.y+.45f,q.z+.72f))-.09f,11);un(h,len(V(q.x+3.97f,q.y+.45f,q.z-.72f))-.09f,11);
 }
 // rubble under the hole
 for(int i=0;i<9;i++){F a=hsh(i,3,7),b=hsh(i,4,7),c=hsh(i,5,7);V c0(13.6f+(a-.5f)*1.9f,-1.0f+.35f*(1-fabsf(a-.5f)*2)*c,2.6f+b*1.4f);V q=rotY(rotZ(V(dx(p.x,c0.x),p.y-c0.y,p.z-c0.z),a*5),b*5);F s=.13f+.20f*c;un(h,box(q,V(s,s*.55f,s*.8f),.02f)+.02f*(vn(p*8)-.5f),2);}
 for(int i=0;i<4;i++){F a=hsh(i,8,7);V c(13.0f+.4f*i,3.68f,2.6f+a);V q=V(dx(p.x,c.x),p.y-c.y,p.z-c.z);un(h,cone(q,V(0),V(.12f-.2f*a,-.35f-.3f*a,.05f),.014f,.012f),4);}
 // crystals
 un(h,crystals(p,V(9.75f,-1.05f,3.0f),.95f,3),7);un(h,crystals(p,V(14.75f,-1.05f,3.4f),1.15f,5),7);un(h,crystals(p,V(17.55f,-.35f,4.4f),.62f,9),7);
 un(h,crystals(p,V(12.0f,-1.05f,3.5f),.5f,12),7);
 // red lamp & light fixtures
 un(h,box(V(dx(p.x,9.35f),p.y-2.35f,p.z-4.36f),V(.09f,.13f,.08f),.04f),14);
 {F c=rep(p.x-1.125f,4.5f);un(h,box(V(c,p.y-3.42f,p.z-2.1f),V(.62f,.045f,.09f),.02f),11);}
 return h;}
H mapNear(V p){H h{1e9,0};
 un(h,std::max(p.y-.004f*fbm(p*7,2),p.z-1.62f),8);
 // edge lip
 un(h,box(V(0,p.y+.05f,p.z-1.60f),V(99,.055f,.10f),.01f),2);
 // tactile strip: domes
 {F u=rep(p.x,.075f),w=rep(p.z,.075f);F z0=fabsf(p.z-1.12f)-.185f;F t=std::max(box(V(rep(p.x,.40f),p.y,0),V(.192f,.012f,9),.004f),z0);F dm=std::max(len(V(u,p.y-.004f,w))-.022f,z0);
  F miss=hsh((int)floorf(wrp(p.x)/.40f+.5f)%int(PX/.4f+.5f),5,5);un(h,std::min(t,dm)+(miss>.86f?.03f:0),9);}
 // pillars
 for(F c:{2.1f,7.1f}){V q(dx(p.x,c),p.y,p.z-.62f);F b=box(V(q.x,q.y-2,q.z),V(.30f,2.6f,.30f),.05f);
   F dmg=len(V(q.x-(c<3?.32f:-.30f),q.y-(c<3?1.75f:.55f),q.z+.30f))-(.20f+.16f*vn(p*7));b=smax(b,-dmg,.03f);
   un(h,b,1);un(h,box(V(q.x,q.y-.10f,q.z),V(.335f,.11f,.335f),.02f),2);un(h,box(V(q.x,q.y-3.25f,q.z),V(.36f,.10f,.36f),.02f),3);
   if(c<3){un(h,len(V(q.x-.20f,0,q.z+.26f)+V(0,0,0))-.010f+(fabsf(q.y-1.72f)>.23f?1:0),4);un(h,len(V(q.x-.27f,0,q.z+.22f))-.010f+(fabsf(q.y-1.72f)>.26f?1:0),4);}
 }
 // poster on pillar 2
 un(h,box(rotZ(V(dx(p.x,7.1f)+.02f,p.y-1.62f,p.z-.315f),-.06f),V(.17f,.255f,.006f),0),13);
 // bench
 {V q(dx(p.x,4.55f),p.y,p.z-.85f);V r=rotZ(q-V(0,.42f,0),-.10f);un(h,box(r,V(.72f,.028f,.19f),.02f),3);un(h,box(rotX(r-V(0,.34f,.20f),.14f),V(.72f,.17f,.018f),.015f),3);
  un(h,box(V(q.x-.55f,q.y-.22f,q.z),V(.03f,.24f,.15f),.01f),3);un(h,box(V(q.x-.50f,q.y-.13f,q.z),V(.0f,.0f,.0f),0),3);un(h,box(rotZ(V(q.x-.55f,q.y-.15f,q.z),.3f),V(.03f,.20f,.15f),.01f),3);}
 // crystals on platform
 un(h,crystals(p,V(8.05f,-.02f,.75f),.50f,21),7);un(h,crystals(p,V(1.35f,-.02f,.95f),.34f,23),7);
 // hanging sign
 {V q(dx(p.x,9.55f),p.y-2.72f,p.z-.7f);V r=rotZ(q-V(-.8f,.0f,0),.0f)+V(-.8f,0,0);r=rotZ(q+V(.85f,-.2f,0),-.11f)-V(.85f,-.2f,0);un(h,box(r,V(.88f,.21f,.05f),.015f),16);
  un(h,len(V(q.x+.75f,0,q.z))-.012f+(q.y<.2f?1:0),4);un(h,cone(q,V(.72f,.12f,0),V(.80f,1.6f,0),.010f,.010f),4);}
 // rubble bits
 for(int i=0;i<22;i++){F a=hsh(i,3,17),b=hsh(i,4,17),c=hsh(i,5,17);F X=a*PX;F s=.018f+.045f*c*c;V q(dx(p.x,X),p.y-s*.4f,p.z-(1.45f-b*b*3.6f));if(fabsf(q.x)>.4f)continue;q=rotY(rotZ(q,a*9),b*9);un(h,box(q,V(s,s*.6f,s*.8f),.006f),2);}
 // cracks done in shading
 return h;}

// ---- 2구역 침수 상가 ----
H far2(V p){H h{1e9,0};
 un(h,4.3f-p.z+0.f,1);F X=p.x-3*floorf(p.x/3)-1.5f;int id=((int)floorf(p.x/3)%6+6)%6;
 // 가게 안쪽: 벽을 파냄
 F op=box(V(X,p.y-.98f,p.z-4.6f),V(1.12f,1.18f,.95f),.03f);h.d=std::max(h.d,-op);un(h,5.45f-p.z,15);
 un(h,box(V(X,p.y-2.52f,p.z-4.22f),V(1.22f,.27f,.12f),.03f),18);                       // 간판
 un(h,box(V(fabsf(X)-1.42f,p.y-1.6f,p.z-4.2f),V(.10f,2.6f,.13f),.02f),2);
 F sh=(id==1||id==4)?1.95f:(id==3?.95f:.32f);                                          // 셔터 내려온 길이
 un(h,box(V(X,p.y-2.16f+sh*.5f,p.z-4.34f+.022f*sinf(p.y*48)),V(1.10f,sh*.5f,.02f),.005f)*.7f,19);
 if(id==0||id==5||id==2){un(h,box(V(X,p.y-.20f,p.z-4.62f),V(1.08f,.32f,.22f),.02f),2);}
 if(id==0||id==3){for(int i=0;i<2;i++){V m=V(X-(i?.52f:-.42f),p.y-(id==3?.0f:.52f),p.z-4.75f);F d=cone(m,V(0,.62f,0),V(0,.28f,0),.14f,.10f);d=smin(d,cone(m,V(0,.28f,0),V(0,.0f,0),.10f,.13f),.05f);d=smin(d,cone(m,V(0,.70f,0),V(0,.78f,0),.05f,.045f),.03f);d=std::min(d,ell(m-V(0,.92f,0),V(.075f,.10f,.085f)));if(i)d=std::max(d,-(len(m-V(.02f,.95f,-.02f))-.10f));d=smin(d,cone(m,V(.15f,.60f,0),V(.22f,.22f,-.06f),.045f,.03f),.04f);un(h,d,20);}}
 // 천장과 배관
 F ceil=3.35f-p.y;ceil=std::min(ceil,box(V(rep(p.x,3.f),p.y-3.35f,0),V(.12f,.20f,99),.02f));un(h,ceil,2);
 un(h,len(V(p.y-3.0f,p.z-2.6f,0))-.085f,3);un(h,len(V(p.y-3.02f,p.z-3.1f,0))-.05f,3);un(h,box(V(rep(p.x,1.8f),p.y-3.1f,p.z-2.85f),V(.03f,.18f,.38f),.01f),3);
 for(F c:{4.3f,11.2f,15.4f})un(h,cone(V(dx(p.x,c),p.y,p.z),V(0,3.3f,2.4f),V(.25f,2.45f,2.35f),.014f,.010f),12);
 // 물
 F rp=.018f*sinf(p.x*7.f*6.2831853f/PX*2+p.z*9)+.014f*sinf(p.z*17+3*sinf(p.x*6.2831853f/PX*9));un(h,(p.y+.34f-rp)*.8f,17);
 // 에스컬레이터
 {V e(dx(p.x,13.4f),p.y,p.z-3.05f);V r=rotZ(e-V(0,.55f,0),-.52f);F b=box(r,V(2.3f,.20f,.52f),.05f);un(h,b,3);F st=box(V(rep(r.x,.36f),r.y-.20f,r.z),V(.15f,.06f,.44f),.01f);if(fabsf(r.x)<2.2f)un(h,st,4);
  un(h,box(V(r.x,r.y-.55f,fabsf(r.z)-.50f),V(2.25f,.34f,.02f),.02f),6);un(h,box(V(r.x,r.y-.92f,fabsf(r.z)-.50f),V(2.32f,.045f,.05f),.04f),12);}
 // 떠다니는 것들
 for(int i=0;i<9;i++){F a=hsh(i,3,27),b=hsh(i,4,27);V c0(a*18,-.31f,2.0f+b*1.7f);V q=rotY(rotZ(V(dx(p.x,c0.x),p.y-c0.y,p.z-c0.z),.25f*(b-.5f)),a*6);if(i%3==0)un(h,box(q,V(.26f,.10f,.17f),.01f),23);else un(h,cone(q,V(-.09f,0,0),V(.09f,.02f,0),.045f,.030f),6);}
 // 자판기
 {V q(dx(p.x,8.95f),p.y-.55f,p.z-3.95f);un(h,box(q,V(.40f,.92f,.30f),.04f),5);un(h,box(q-V(-.06f,.22f,-.29f),V(.27f,.46f,.03f),.01f),11);}
 un(h,crystals(p,V(6.1f,-.40f,3.3f),.62f,41),7);un(h,crystals(p,V(16.9f,-.40f,3.0f),.72f,43),7);
 return h;}
H near2(V p){H h{1e9,0};un(h,std::max(p.y-.003f*fbm(p*7,2),p.z-1.62f),8);un(h,box(V(0,p.y+.07f,p.z-1.60f),V(99,.075f,.09f),.01f),2);
 // 난간
 {F X=rep(p.x,1.25f);int i=((int)floorf(wrp(p.x)/1.25f+.5f))%8;bool gone=(i==3||i==6);if(!gone){un(h,cone(V(X,p.y,p.z-1.42f),V(0,0,0),V(0,.92f,0),.026f,.026f),3);}
  F bend=.0f;F brk=(dx(p.x,3.75f)>-.8f&&dx(p.x,3.75f)<.75f)||fabsf(dx(p.x,7.5f))<.8f?1.f:0.f;if(!brk){un(h,len(V(p.y-.93f-bend,p.z-1.42f,0))-.035f,3);un(h,len(V(p.y-.50f,p.z-1.42f,0))-.018f,3);}
  un(h,cone(V(dx(p.x,3.1f),p.y,p.z),V(-.18f,.93f,1.42f),V(.55f,.30f,1.05f),.034f,.032f),3);un(h,cone(V(dx(p.x,8.4f),p.y,p.z),V(.0f,.93f,1.42f),V(-.62f,.55f,1.60f),.034f,.032f),3);}
 // 둥근 기둥과 광고판
 for(F c:{1.6f,6.6f}){V q(dx(p.x,c),p.y,p.z-.72f);un(h,len(V(q.x,0,q.z))-.29f-.006f*fabsf(sinf(atan2f(q.z,q.x)*9)),21);un(h,std::max(len(V(q.x,0,q.z))-.36f,fabsf(q.y-.09f)-.10f),2);un(h,std::max(len(V(q.x,0,q.z))-.40f,fabsf(q.y-3.2f)-.13f),2);
  if(c>3){un(h,box(rotY(V(q.x,q.y-1.45f,q.z+.33f),0),V(.26f,.46f,.035f),.01f),3);un(h,box(V(q.x,q.y-1.45f,q.z+.355f),V(.225f,.425f,.025f),.005f),13);}else{un(h,box(rotZ(V(q.x+.04f,q.y-1.62f,q.z+.30f),.10f),V(.16f,.22f,.012f),0),23);}}
 // 모래주머니
 for(int i=0;i<9;i++){int row=i<4?0:i<7?1:2;F xx=3.95f+(row==0?i*.34f:row==1?(i-4)*.34f+.17f:(i-7)*.34f+.34f);V q=rotZ(V(dx(p.x,xx),p.y-.085f-.145f*row,p.z-.95f-.03f*(i%2)),.08f*(i%3-1));un(h,ell(q,V(.21f,.095f,.15f))-.008f*sinf(q.x*60)*0-.012f*(vn(p*16)-.5f),24);}
 // 안전 고깔
 {V q(dx(p.x,9.1f),p.y,p.z-.55f);V r=rotZ(q-V(0,.03f,0),.0f);un(h,cone(r,V(0,.02f,0),V(0,.50f,0),.13f,.028f),25);un(h,box(r,V(.18f,.02f,.18f),.02f),25);}
 {V q(dx(p.x,5.35f),p.y-.075f,p.z-.30f);V r=rotY(q,.6f);un(h,cone(r,V(-.20f,0,0),V(.26f,.03f,0),.075f,.020f),25);}
 un(h,crystals(p,V(8.0f,-.02f,.95f),.46f,51),7);un(h,crystals(p,V(2.55f,-.02f,1.05f),.30f,53),7);
 {V q(dx(p.x,9.45f),p.y-2.62f,p.z-.7f);un(h,box(rotZ(q,.05f),V(.88f,.21f,.05f),.015f),16);un(h,len(V(fabsf(q.x)-.7f,0,q.z))-.010f+(q.y<.15f?1:0),4);}
 for(int i=0;i<14;i++){F a=hsh(i,3,37),b=hsh(i,4,37),c=hsh(i,5,37);F s=.016f+.03f*c*c;V q(dx(p.x,a*PX),p.y-s*.3f,p.z-(1.2f-b*b*3.3f));if(fabsf(q.x)>.4f)continue;q=rotY(q,b*9);un(h,box(q,V(s*1.6f,s*.3f,s),.004f),2);}
 return h;}
// ---- 3구역 정전 병동 ----
H far3(V p){H h{1e9,0};
 un(h,p.y,8);un(h,3.5f-p.z,21);F X=rep(p.x-1.5f,4.5f);int id=((int)floorf((p.x-1.5f)/4.5f+.5f)%4+4)%4;
 F dr=box(V(X,p.y-1.03f,p.z-3.5f),V(.52f,1.05f,.10f),.01f);h.d=std::max(h.d,-dr);un(h,3.72f-p.z,15);
 {V d=V(X,p.y-1.03f,p.z-3.53f);if(id==1){d=rotY(d-V(-.5f,0,0),.75f)+V(-.5f,0,0);}F l=box(d,V(.50f,1.04f,.025f),.01f);l=std::max(l,-box(d-V(.12f,.42f,0),V(.17f,.24f,.1f),.01f));un(h,l,26);un(h,box(d-V(.12f,.42f,0),V(.17f,.24f,.006f),0),6);un(h,cone(d,V(.38f,-.05f,-.05f),V(.38f,.07f,-.05f),.014f,.014f),4);}
 un(h,box(V(fabsf(X)-.57f,p.y-1.06f,p.z-3.48f),V(.05f,1.12f,.05f),.01f),2);un(h,box(V(X,p.y-2.16f,p.z-3.48f),V(.62f,.05f,.05f),.01f),2);un(h,box(V(X-.86f,p.y-1.75f,p.z-3.47f),V(.20f,.085f,.02f),.005f),10);
 un(h,box(V(0,p.y-.92f,p.z-3.44f),V(99,.055f,.045f),.03f),3);un(h,box(V(0,p.y-.09f,p.z-3.46f),V(99,.09f,.04f),.01f),2);
 // 창문
 {F W=rep(p.x-3.75f,4.5f);F w=box(V(W,p.y-1.72f,p.z-3.5f),V(.72f,.62f,.16f),.02f);h.d=h.m==21?std::max(h.d,-w):h.d;un(h,std::max(3.62f-p.z,box(V(W,p.y-1.72f,p.z-3.6f),V(.75f,.65f,.2f),0)),27);un(h,std::max(std::min(fabsf(W)-.022f,fabsf(p.y-1.72f)-.022f),box(V(W,p.y-1.72f,p.z-3.52f),V(.72f,.62f,.03f),0)),2);
  F fr=box(V(W,p.y-1.72f,p.z-3.47f),V(.79f,.69f,.04f),.02f);un(h,std::max(fr,-box(V(W,p.y-1.72f,p.z-3.47f),V(.71f,.61f,.1f),0)),2);}
 F ceil=3.05f-p.y;un(h,ceil,2);un(h,box(V(rep(p.x,2.25f),p.y-3.0f,p.z-2.4f),V(.55f,.05f,.10f),.02f),11);{V q=rotZ(V(dx(p.x,6.75f)-.4f,p.y-2.72f,p.z-2.4f),.55f);un(h,box(q,V(.55f,.04f,.10f),.02f),4);}
 un(h,len(V(p.y-2.80f,p.z-3.30f,0))-.045f,3);un(h,len(V(p.y-2.68f,p.z-3.34f,0))-.028f,3);
 // 비상구 등, 붉은 등
 un(h,box(V(dx(p.x,9.9f),p.y-2.52f,p.z-3.40f),V(.30f,.13f,.06f),.02f),28);un(h,box(V(dx(p.x,16.2f),p.y-2.55f,p.z-3.42f),V(.07f,.09f,.06f),.03f),14);un(h,box(V(dx(p.x,.6f),p.y-2.55f,p.z-3.42f),V(.07f,.09f,.06f),.03f),14);
 // 침대
 for(F c:{4.2f,13.0f}){V q=rotY(V(dx(p.x,c),p.y,p.z-2.75f),c>9?.22f:-.10f);un(h,box(q-V(0,.52f,0),V(.92f,.075f,.36f),.05f),22);un(h,box(q-V(0,.42f,0),V(.95f,.025f,.38f),.01f),3);for(int a=-1;a<=1;a+=2){un(h,cone(q,V(a*.82f,.42f,-.28f),V(a*.82f,.06f,-.28f),.018f,.018f),3);un(h,len(V(q.x-a*.82f,q.y-.055f,q.z+.28f))-.05f,12);F hd=box(q-V(a*.97f,.66f,0),V(.018f,.28f,.36f),.02f);hd=std::max(hd,-box(q-V(a*.97f,.68f,0),V(.1f,.19f,.28f),.02f));un(h,hd,3);}un(h,ell(q-V(-.66f,.64f,0),V(.19f,.075f,.25f)),22);}
 // 휠체어
 {V q=rotY(V(dx(p.x,8.3f),p.y,p.z-2.75f),.35f);for(int a=-1;a<=1;a+=2){un(h,len(V(len(V(q.x+.08f,q.y-.30f,0))-.29f,q.z-a*.26f,0))-.018f,3);for(int i=0;i<4;i++){F an=i*.785f;un(h,std::max(fabsf((q.x+.08f)*sinf(an)-(q.y-.30f)*cosf(an))-.005f,std::max(len(V(q.x+.08f,q.y-.30f,0))-.28f,fabsf(q.z-a*.26f)-.005f)),3);}}un(h,box(q-V(0,.48f,0),V(.22f,.025f,.23f),.01f),12);un(h,box(rotZ(q-V(-.24f,.74f,0),.12f),V(.02f,.26f,.23f),.01f),12);}
 // 등불: 파수꾼이 걸어 둔 것
 for(F c:{2.6f,6.2f,11.4f,17.2f}){F yy=1.95f+.25f*sinf(c*5);V q(dx(p.x,c),p.y-yy,p.z-2.55f);un(h,ell(q,V(.075f,.10f,.075f)),23+6);un(h,len(V(len(V(q.x,0,q.z))-.085f,fabsf(q.y)-.10f,0))-.013f,4);un(h,std::max(len(V(q.x,0,q.z))-.006f,-q.y+.1f),12);}
 un(h,crystals(p,V(15.0f,-.02f,3.0f),.60f,61),7);
 return h;}
H near3(V p){H h{1e9,0};un(h,std::max(p.y,p.z-1.62f),8);
 for(F c:{2.0f,7.0f}){V q(dx(p.x,c),p.y,p.z-.85f);F b=box(V(q.x,q.y-2,q.z),V(.27f,2.6f,.27f),.03f);F dm=len(V(q.x+(c<3?-.27f:.24f),q.y-(c<3?1.3f:2.1f),q.z+.27f))-(.17f+.16f*vn(p*7));b=smax(b,-dm,.03f);un(h,b,21);un(h,box(V(q.x,q.y-.09f,q.z),V(.295f,.09f,.295f),.01f),2);un(h,box(V(q.x,q.y-.92f,q.z),V(.30f,.05f,.30f),.02f),3);}
 // 커튼 칸막이
 {F c=4.35f;V q(dx(p.x,c),p.y,p.z-1.15f);un(h,cone(q,V(-.85f,2.05f,0),V(.85f,2.05f,0),.018f,.018f),3);for(int a=-1;a<=1;a+=2)un(h,cone(q,V(a*.85f,2.05f,0),V(a*.85f,0,0),.018f,.018f),3);
  F fold=.05f*sinf(q.x*24)+.02f*sinf(q.x*41+1);F cl=box(V(q.x+.12f,q.y-1.22f,q.z-fold),V(.68f,.80f,.008f),.004f);F rip=q.y-(.55f+.28f*fbm(V(q.x*5,1,1),3)+.35f*ss(.1f,.7f,q.x));cl=std::max(cl,-rip);un(h,cl*.55f,22);}
 // 링거대
 {V q(dx(p.x,5.75f),p.y,p.z-.75f);un(h,cone(q,V(0,.05f,0),V(.03f,1.75f,0),.014f,.012f),3);for(int i=0;i<4;i++){F a=i*1.57f+.4f;un(h,cone(q,V(0,.09f,0),V(.22f*cosf(a),.04f,.22f*sinf(a)),.012f,.012f),3);}un(h,cone(q,V(-.13f,1.75f,0),V(.17f,1.75f,0),.010f,.010f),3);un(h,box(rotZ(q-V(-.12f,1.58f,0),.06f),V(.065f,.11f,.022f),.02f),30);un(h,cone(q,V(-.12f,1.47f,0),V(-.05f,.95f,-.02f),.006f,.006f),12);}
 // 쓰러진 의자와 바닥 등불
 {V q=rotZ(rotY(V(dx(p.x,.75f),p.y-.20f,p.z-.70f),.5f),1.45f);un(h,box(q,V(.20f,.02f,.20f),.01f),12);un(h,box(q-V(-.20f,.22f,0),V(.018f,.20f,.20f),.01f),12);for(int a=-1;a<=1;a+=2)for(int b=-1;b<=1;b+=2)un(h,cone(q,V(a*.17f,0,b*.17f),V(a*.20f,-.40f,b*.20f),.012f,.012f),3);}
 for(F c:{8.4f,3.05f}){V q(dx(p.x,c),p.y-.13f,p.z-.55f);un(h,ell(q,V(.075f,.105f,.075f)),29);un(h,len(V(len(V(q.x,0,q.z))-.09f,fabsf(q.y)-.11f,0))-.014f,4);for(int i=0;i<5;i++){F a=i*1.2566f;un(h,cone(q,V(.09f*cosf(a),-.11f,.09f*sinf(a)),V(.09f*cosf(a),.11f,.09f*sinf(a)),.007f,.007f),4);}un(h,len(V(len(V(q.x,q.y-.13f,0))-.07f,q.z,0))-.007f,4);}
 {V q(dx(p.x,9.45f),p.y-2.62f,p.z-.7f);un(h,box(rotZ(q,-.06f),V(.88f,.21f,.05f),.015f),16);un(h,len(V(fabsf(q.x)-.7f,0,q.z))-.010f+(q.y<.15f?1:0),4);}
 for(int i=0;i<20;i++){F a=hsh(i,3,47),b=hsh(i,4,47);V q(dx(p.x,a*PX),p.y-.004f,p.z-(1.3f-b*b*3.4f));if(fabsf(q.x)>.4f)continue;q=rotY(q,b*9);un(h,box(q,V(.07f,.004f,.05f),.001f),23);}
 return h;}
H map(V p){return Z==2?(FAR?far2(p):near2(p)):Z==3?(FAR?far3(p):near3(p)):FAR?mapFar(p):mapNear(p);}
int main(int c,char**v){
 FAR=!strcmp(v[1],"far");F sc=c>3?atof(v[3]):1;Z=c>4?atoi(v[4]):1;
 FILE*f;f=fopen("s_neon.raw","rb");fread(SN,1,sizeof SN,f);fclose(f);f=fopen("s_room.raw","rb");fread(SR,1,sizeof SR,f);fclose(f);f=fopen(Z==2?"s_mall.raw":Z==3?"s_ward.raw":"s_station.raw","rb");fread(S1,1,sizeof S1,f);fclose(f);f=fopen(Z==2?"s_mall2.raw":Z==3?"s_ward2.raw":"s_hang.raw","rb");fread(S2,1,sizeof S2,f);fclose(f);f=fopen("s_poster.raw","rb");fread(S3,1,sizeof S3,f);fclose(f);
 V teal(.16f,.95f,.92f),red(1.f,.16f,.08f),cold(.55f,.75f,.95f),amber(1.f,.62f,.28f);
 F ppm=190*sc,kx,y0,y1;
 if(FAR){PX=18;kx=Z==3?.74f:.66f;y0=Z==3?.10f:.12f;y1=4.45f;
  Ls={{V(3.4f,3.1f,-.6f),cold*.42f,2.6f},{V(12.4f,3.1f,-.6f),cold*.42f,2.6f},{V(9.75f,-.2f,2.6f),teal*.85f,2.2f},{V(14.75f,.0f,2.9f),teal*1.05f,2.5f},{V(17.5f,.2f,3.9f),teal*.5f,1.5f},{V(12.f,-.6f,3.2f),teal*.4f,1.1f},
      {V(9.35f,2.3f,4.0f),red*1.7f,1.9f},{V(5.6f,1.7f,3.1f),amber*1.5f,1.9f},{V(1.125f,3.2f,2.0f),cold*.8f,2.2f},{V(.2f,.6f,2.4f),amber*.35f,1.2f}};
 }else{PX=10;kx=1;y0=-1.32f;y1=4.45f;
  Ls={{V(8.05f,.35f,.35f),teal*.9f,1.6f},{V(1.35f,.25f,.6f),teal*.7f,1.2f},{V(5.0f,2.9f,-1.2f),cold*.75f,3.4f},{V(0.f,2.9f,-1.2f),cold*.6f,3.4f}};}
 V pink(1.f,.16f,.52f),green(.20f,1.f,.45f),blue(.22f,.45f,1.f);
 if(Z==2){if(FAR)Ls={{V(1.5f,2.45f,3.7f),pink*1.5f,2.0f},{V(7.5f,2.45f,3.7f),teal*1.1f,1.9f},{V(8.95f,.8f,3.3f),cold*1.1f,1.5f},{V(16.5f,2.45f,3.7f),pink*1.2f,1.9f},{V(1.5f,1.0f,4.9f),amber*.8f,1.3f},{V(15.6f,3.1f,2.9f),cold*1.6f,2.6f},{V(6.1f,.2f,2.8f),teal*.6f,1.4f},{V(16.9f,.2f,2.6f),teal*.7f,1.5f},{V(4.5f,2.9f,.6f),blue*.55f,2.8f},{V(12.0f,2.9f,.6f),blue*.55f,2.8f}};
  else Ls={{V(8.0f,.35f,.6f),teal*.8f,1.5f},{V(2.55f,.25f,.8f),teal*.5f,1.1f},{V(6.6f,1.45f,-.1f),pink*.75f,1.4f},{V(4.4f,2.9f,-1.2f),cold*.62f,3.2f},{V(9.6f,2.9f,-1.2f),blue*.75f,3.2f},{V(1.0f,2.4f,1.9f),pink*.55f,2.2f}};}
 if(Z==3){if(FAR){Ls={{V(9.9f,2.3f,3.0f),green*1.4f,2.2f},{V(16.2f,2.4f,3.1f),red*1.3f,1.7f},{V(.6f,2.4f,3.1f),red*1.2f,1.7f}};for(F c2:{2.6f,6.2f,11.4f,17.2f})Ls.push_back({V(c2,1.95f+.25f*sinf(c2*5),2.4f),amber*1.15f,1.5f});for(F c2:{3.75f,8.25f,12.75f,17.25f})Ls.push_back({V(c2,2.0f,2.7f),blue*.42f,1.7f});}
  else Ls={{V(8.4f,.22f,.35f),amber*1.2f,1.4f},{V(3.05f,.22f,.35f),amber*1.2f,1.4f},{V(5.4f,2.7f,-1.2f),cold*.55f,3.2f},{V(.4f,2.7f,-1.2f),green*.42f,3.2f},{V(9.4f,2.6f,1.2f),red*.5f,2.0f}};}
 int W=roundf(PX*ppm*kx),HH=roundf((y1-y0)*ppm);const int SS=2;int w=W*SS,hh=HH*SS;
 struct P{V c;F a;F dep;V n;int m;V g;};std::vector<P>B((size_t)w*hh);
 const F cy=1.45f,cz=-7;V sun=norm(V(-.18f,1,-.10f));
 auto march=[&](V ro,V rd,F t0,F tm,H&h)->F{F t=t0;for(int s=0;s<220&&t<tm;s++){h=map(ro+rd*t);if(h.d<.0011f*(1+t*.12f))return t;t+=std::max(h.d*.85f,.0012f);}return -1;};
 auto shade=[&](V p,V rd,V n,int m,F&lum,V&em)->V{
  em=V(0);V al(.2f);F x=wrp(p.x);F gr=fbm(V(x*1.3f,p.y*1.1f,p.z*1.3f),4);F fine=fbm(V(x*9,p.y*9,p.z*9),3);
  F spec=0;
  switch(m){
   case 1:{F U=fabsf(n.x)>.6f?p.z:p.x;F tw=FAR?.30f:.15f,th=FAR?.15f:.075f;F row=floorf(p.y/th);F uu=U/tw+.5f*fmodf(fabsf(row),2.f);F gx=fabsf(uu-floorf(uu)-.5f),gy=fabsf(p.y/th-row-.5f);F gt=std::max(ss(.462f,.485f,gx),ss(.43f,.47f,gy));
     F id=hsh((int)floorf(uu),(int)row,3);al=mix(V(.36f,.43f,.42f),V(.48f,.55f,.53f),id);
     if(FAR&&p.y>1.08f&&p.y<1.23f)al=V(.75f,.36f,.13f);if(!FAR&&p.y>1.05f&&p.y<1.205f)al=V(.75f,.36f,.13f);
     if(id>.93f){al=V(.13f,.13f,.13f);gt*=.3f;}
     al=mix(al,V(.10f,.115f,.12f),gt*.85f);F st=ss(.42f,.70f,fbm(V(x*2.6f,p.y*.35f,p.z*2.6f),4));al=mix(al,V(.12f,.13f,.12f),st*.75f);spec=.25f*(1-gt);break;}
   case 2:al=mix(V(.17f,.175f,.18f),V(.31f,.31f,.30f),gr);al=mix(al,V(.09f),ss(.88f,.94f,ridge(V(x*1.1f,p.y*1.1f,p.z*1.1f),2)));al=al*(.75f+.5f*fine);break;
   case 3:al=mix(V(.17f,.19f,.20f),V(.29f,.16f,.09f),ss(.48f,.62f,gr*.6f+fine*.4f));spec=.4f;break;
   case 4:al=V(.27f,.16f,.11f)*(.7f+.6f*fine);spec=.5f;break;
   case 5:{al=V(.40f,.44f,.46f);F q=p.y-1.02f;if(q>-.42f&&q<-.20f)al=V(.10f,.42f,.44f);if(q>-.17f&&q<-.13f)al=V(.75f,.36f,.13f);if(q>1.02f)al=V(.30f,.33f,.35f);
     F ru=ss(.50f,.64f,fbm(V(x*2.2f,p.y*.8f,p.z*2),4));al=mix(al,V(.24f,.135f,.085f),ru*.85f);F dr=ss(.5f,.75f,fbm(V(x*7,p.y*.5f,1),3));al=mix(al,V(.10f,.11f,.115f),dr*.6f);
     F scr=ss(.93f,.965f,ridge(V(x*1.3f+p.y*.8f,p.y*2.5f-x*.4f,2),2));al=mix(al,V(.55f,.58f,.58f),scr*.5f);spec=.5f;break;}
   case 6:al=V(.03f,.05f,.06f);spec=1.f;{F cr=ss(.90f,.95f,ridge(V(x*2.6f,p.y*2.6f,4),2));al=mix(al,V(.35f,.45f,.46f),cr*.7f);}break;
   case 7:{F q=clp(-dot(n,rd));al=V(.10f,.55f,.55f);F e=.35f+.65f*ss(.2f,.9f,q);em=mix(V(.02f,.20f,.25f),V(.16f,.78f,.78f),e*e)*(.30f+.85f*ss(-.5f,.9f,n.y*.7f+.8f*n.x));spec=1;break;}
   case 8:{F tw=.62f;F ux=p.x/ (PX/16),uz=p.z/tw;F gx=fabsf(ux-floorf(ux)-.5f),gz=fabsf(uz-floorf(uz)-.5f);F gt=std::max(ss(.485f,.495f,gx),ss(.485f,.495f,gz));F id=hsh(((int)floorf(ux)%16+16)%16,(int)floorf(uz),9);
     al=mix(V(.19f,.205f,.215f),V(.29f,.30f,.305f),id*.6f+gr*.4f);al=al*(.8f+.4f*fine);al=mix(al,V(.05f,.055f,.06f),gt);
     F X=x*6.2831853f/PX;V q(cosf(X)*3.2f,sinf(X)*3.2f,p.z*1.6f);F ck=ss(.962f,.980f,ridge(q*.8f,2));al=mix(al,V(.04f,.045f,.05f),ck);
     F wet=ss(.50f,.58f,fbm(q*.62f+V(4,2,7),3));al=mix(al,al*.42f,wet);spec=wet;if(Z==2){al=mix(V(.17f,.205f,.225f),V(.25f,.285f,.295f),id*.5f+gr*.5f)*(.85f+.3f*fine);al=mix(al,V(.04f,.055f,.06f),gt);wet=ss(.40f,.50f,fbm(q*.62f+V(4,2,7),3));al=mix(al,al*.40f,wet);spec=.35f+.65f*wet;}
     if(Z==3){F cx=floorf(p.x/(PX/20)),cz=floorf(p.z/.5f);F ch=fmodf(fabsf(cx+cz)+.1f,2.f)<1?0:1;al=mix(V(.24f,.27f,.25f),V(.33f,.355f,.325f),ch);al=mix(al,V(.13f,.12f,.10f),ss(.45f,.72f,gr)*.8f);if(!FAR){if(p.z>1.18f&&p.z<1.27f)al=mix(V(.62f,.14f,.09f),al,ss(.5f,.7f,gr));if(p.z>1.34f&&p.z<1.43f)al=mix(V(.70f,.52f,.12f),al,ss(.5f,.7f,gr));if(p.z>1.50f&&p.z<1.59f)al=mix(V(.12f,.36f,.52f),al,ss(.5f,.7f,gr));}F ck2=ss(.965f,.985f,ridge(q*.7f,2));al=mix(al,V(.05f),ck2);wet=ss(.58f,.66f,fbm(q*.5f+V(1,8,2),3));al=mix(al,al*.45f,wet);spec=.18f+.8f*wet;}break;}
   case 9:al=V(.62f,.47f,.13f)*(.55f+.75f*fine);al=mix(al,V(.16f,.14f,.10f),ss(.45f,.68f,gr));break;
   case 10:{if(Z==3){F X=rep(p.x-1.5f,4.5f)-.86f;int id=((int)floorf((p.x-1.5f)/4.5f+.5f)%4+4)%4;F u=(X+.20f)/.40f,vv=(1.835f-p.y)/.17f;F t=u>0&&u<1&&vv>0&&vv<1?SR[int((id+vv)*120)*400+int(u*400)]/255.f:0;al=mix(V(.58f,.62f,.58f),V(.05f,.09f,.08f),t);break;}F u=(dx(p.x,11.45f)*cosf(.045f)-(p.y-2.02f)*sinf(.045f)+1.05f)/2.1f,vv=(.27f-(dx(p.x,11.45f)*sinf(.045f)+(p.y-2.02f)*cosf(.045f)))/.54f;F t=tex(S1,800,200,u,vv);al=mix(V(.62f,.66f,.64f),V(.05f,.07f,.08f),t);al=mix(al,V(.17f,.13f,.10f),ss(.58f,.74f,fbm(V(x*3,p.y*3,1),4))*.7f);em=al*.10f;break;}
   case 16:{if(Z>1){F X=dx(p.x,9.45f),Y=p.y-2.62f;V r=rotZ(V(X,Y,0),Z==2?.05f:-.06f);F u=(r.x+.88f)/1.76f,vv=(.21f-r.y)/.42f;F t=tex(S2,800,200,u,vv);V bc=Z==2?V(.05f,.10f,.17f):V(.05f,.16f,.11f);al=mix(bc,Z==2?V(.35f,.95f,.95f):V(.45f,1.f,.62f),t);if(u>.46f)al=mix(bc,V(.92f,.92f,.86f),t);al=mix(al,V(.06f),ss(.58f,.72f,fbm(V(x*4,p.y*4,1),4))*.6f);em=al*(.10f+.40f*t);break;}F X=dx(p.x,9.55f)+.85f,Y=p.y-2.72f-.2f;V r=rotZ(V(X,Y,0),-.11f);F u=(r.x-.85f+.88f)/1.76f,vv=(.21f-(r.y+.2f))/.42f;F t=tex(S2,800,200,u,vv);al=mix(V(.09f,.12f,.13f),V(.95f,.42f,.14f),t);if(u>.44f)al=mix(al,V(.90f,.88f,.80f),t);al=mix(al,V(.06f),ss(.55f,.68f,fbm(V(x*4,p.y*4,1),4))*.7f);em=al*(.10f+.35f*t);break;}
   case 13:{if(FAR){F u=(dx(p.x,15.7f)+.87f)/1.74f,vv=(p.y-1.01f)/1.08f;F tr=ss(.50f,.54f,fbm(V(x*2.4f,p.y*2.4f,2),4));V a=mix(V(.42f,.22f,.10f),V(.12f,.36f,.38f),ss(.2f,.8f,vv+.25f*sinf(u*5)));a=mix(a,V(.62f,.58f,.48f),ss(.23f,.21f,len(V((u-.68f)*1.7f,vv-.55f,0))));al=mix(a,V(.20f,.20f,.19f),tr);}
      else if(Z==2){F u=(dx(p.x,6.6f)+.225f)/.45f,vv=(p.y-1.025f)/.85f;V a=mix(V(.95f,.20f,.45f),V(.25f,.10f,.45f),vv);F s1=len(V(u-.5f,(vv-.62f)*1.9f,0));a=mix(a,V(1.f,.78f,.40f),ss(.27f,.255f,s1));if(vv<.62f&&fmodf(vv*22,1.f)<.45f)a=mix(a,V(.25f,.10f,.45f),ss(.27f,.255f,s1));F tr=ss(.55f,.58f,fbm(V(x*5,p.y*5,2),4));al=mix(a,V(.15f,.15f,.17f),tr);em=al*(tr>.5f?.05f:.75f);}
      else{F u=(dx(p.x,7.1f)+.02f+.17f)/.34f,vv=(1.875f-p.y)/.51f;F t=tex(S3,200,300,u,vv);al=V(.60f,.56f,.46f);F fc=ss(.15f,.14f,len(V((u-.5f),(vv-.40f)*1.5f,0)));F bd=ss(.24f,.23f,len(V((u-.5f),(vv-.64f)*1.5f,0)))*(vv<.60f);al=mix(al,V(.10f),std::max(t,std::max(fc,bd)));al=mix(al,V(.28f,.22f,.15f),ss(.5f,.7f,gr)*.6f);}break;}
   case 11:{al=V(.5f,.55f,.55f);F on=0;if(FAR&&fabsf(dx(p.x,1.125f))<1)on=1;em=V(.60f,.85f,.95f)*on*.9f;break;}
   case 12:al=V(.05f,.055f,.06f);break;
   case 17:al=V(.012f,.035f,.045f);spec=1;break;
   case 18:{int id=((int)floorf(p.x/3)%6+6)%6;F u=(p.x-3*floorf(p.x/3)-1.5f+1.16f)/2.32f,vv=(2.75f-p.y)/.46f;F t=u>0&&u<1&&vv>0&&vv<1?SN[int((id+vv)*120)*400+int(u*400)]/255.f:0;bool on=id==0||id==2||id==5;V c=id==2?V(.35f,1,.95f):V(1.f,.30f,.62f);al=mix(V(.07f,.08f,.10f),V(.24f,.25f,.26f),t);al=mix(al,V(.10f,.08f,.07f),ss(.52f,.7f,gr)*.6f);if(on&&n.z<-.5f)em=c*(t*1.1f+.035f);break;}
   case 19:{al=mix(V(.20f,.24f,.26f),V(.33f,.36f,.36f),gr);F ru=ss(.50f,.66f,fbm(V(x*2.4f,p.y*1.2f,3),4));al=mix(al,V(.20f,.11f,.07f),ru*.8f);F tg=ss(.955f,.98f,ridge(V(x*.9f,p.y*1.6f,7),2));al=mix(al,V(.65f,.12f,.30f),tg*.7f);spec=.3f;break;}
   case 20:al=V(.50f,.46f,.42f);spec=.3f;break;
   case 21:{if(Z==2){al=mix(V(.30f,.33f,.35f),V(.42f,.44f,.44f),gr);al=mix(al,V(.12f,.16f,.16f),ss(.75f,.25f,p.y+.4f*gr)*.75f);spec=.35f;}else{al=p.y<.92f?V(.20f,.33f,.29f):V(.47f,.49f,.45f);F st=ss(.44f,.72f,fbm(V(x*2.2f,p.y*.40f,p.z*2.2f),4));al=mix(al,V(.17f,.16f,.13f),st*.75f);F pe=ss(.60f,.63f,fbm(V(x*1.7f+9,p.y*1.7f,p.z*1.7f),4));al=mix(al,V(.27f,.25f,.22f),pe);al=mix(al,V(.08f),ss(.94f,.965f,ridge(V(x*.8f,p.y*.8f,p.z),2)));}break;}
   case 22:{al=mix(V(.44f,.46f,.44f),V(.60f,.60f,.55f),gr);al=mix(al,V(.26f,.22f,.16f),ss(.50f,.68f,fbm(V(x*3,p.y*2,p.z*3),4))*.7f);break;}
   case 23:al=V(.42f,.36f,.27f)*(.7f+.6f*fine);break;
   case 24:al=mix(V(.27f,.25f,.19f),V(.38f,.34f,.25f),fine);break;
   case 25:al=(p.y>.20f&&p.y<.33f)?V(.75f,.73f,.68f):V(.80f,.26f,.08f);al=al*(.7f+.5f*gr);break;
   case 26:al=V(.30f,.38f,.37f);al=mix(al,V(.13f,.14f,.13f),ss(.48f,.68f,gr)*.7f);if(p.y<.45f)al=al*.7f;break;
   case 27:{F u=rep(p.x-3.75f,4.5f);F cl=fbm(V(x*1.4f,p.y*2.2f,3),4);al=V(0);em=mix(V(.05f,.09f,.17f),V(.16f,.25f,.38f),cl);F mo=len(V(dx(p.x,8.5f),p.y-1.95f,0));em=mix(em,V(.75f,.88f,.95f),ss(.17f,.155f,mo));em=em+V(.12f,.18f,.26f)*ss(.75f,.15f,mo);F ra=ss(.72f,.78f,vn(V((u+p.y*.18f)*34,p.y*2.2f,1)));em=em+V(.10f,.14f,.18f)*ra;break;}
   case 28:{al=V(.1f,.3f,.2f);F u=dx(p.x,9.9f),w2=p.y-2.52f;F ar=ss(.02f,.0f,box(V(u-.10f,w2,0),V(.09f,.018f,1)))+((u>.15f&&u<.24f&&fabsf(w2)<(.24f-u)*.8f)?1:0);F mn=ss(.0f,-.01f,std::min(len(V(u+.12f,w2-.055f,0))-.022f,cone(V(u+.12f,w2,0),V(0,.02f,0),V(-.03f,-.05f,0),.022f,.018f)));em=mix(V(.10f,.75f,.36f),V(.85f,1.f,.90f),clp(ar+mn))*(n.z<-.5f?1:.4f);break;}
   case 29:em=V(1.f,.62f,.24f)*(.8f+.3f*clp(-dot(n,rd)));al=V(.6f,.4f,.2f);break;
   case 30:al=V(.50f,.55f,.52f);em=V(.05f,.10f,.08f);spec=1;break;
   case 14:al=V(.4f,.05f,.03f);em=V(1.f,.22f,.12f);break;
   case 15:al=V(.16f,.15f,.13f)*(.6f+.7f*gr);break;}
  // light
  F ao=1;for(int q=1;q<=4;q++){F r=.05f*q*q;ao-=(r-map(p+n*r).d)*(.9f/(q*q*.6f+.4f)) ;}ao=clp(ao,.12f,1);
  V L=V(.055f,.075f,.090f)*(.6f+.4f*n.y)*ao*1.7f;L=L+V(.035f,.045f,.055f)*clp(-n.z)*ao*1.6f;
  V vL(0);
  for(auto&l:Ls){V d(dx(l.p.x,p.x),l.p.y-p.y,l.p.z-p.z);F D=len(d);if(D>l.r*3.2f)continue;V ld=d*(1/D);F nl=clp(dot(n,ld)*.85f+.15f);F at=1/(1+(D*D)/(l.r*l.r)*2.6f);at*=ss(l.r*3.2f,l.r*1.6f,D);if(nl*at<.004f)continue;
   F sh=1;{F t=.04f;for(int q=0;q<26&&t<D-.32f;q++){H k=map(p+ld*t+n*.01f);F dd=k.m==7||k.m==14||k.m==11||k.m==18||k.m==28||k.m==29?1e3f:k.d;sh=std::min(sh,7*dd/t);if(sh<.02f)break;t+=clp(dd,.03f,.3f);}sh=clp(sh);}
   // cel: quantise each light's falloff into brushy bands
   F e=nl*at*sh;F jit=(fine-.5f)*.05f;F s=sqrtf(e)+jit;F Q=5;F qf=s*Q;F fl=floorf(qf);F fr=ss(.38f,.62f,qf-fl);s=(fl+fr)/Q;s=std::max(0.f,s);vL=vL+l.c*(s*s);}
  // sky shaft through the hole
  if(FAR&&Z==1){F hx=dx(p.x,13.6f);if(fabsf(hx)<2.2f&&dot(n,sun)>0){F t=.04f;F sh=1;for(int q=0;q<50&&t<6;q++){F y=p.y+sun.y*t;if(y>4.6f)break;V pp=p+sun*t+n*.01f;H k=map(pp);F dd=k.d;if(pp.y>3.5f&&k.m==2&&pp.y>4.5f)break;sh=std::min(sh,10*dd/t);if(sh<.02f)break;t+=clp(dd,.03f,.3f);}
      vL=vL+cold*(ss(.10f,.22f,clp(sh)*dot(n,sun))*.95f);}}
  L=L+vL;V col=al*L*2.1f;
  if(spec>0&&m!=8){for(auto&l:Ls){V d(dx(l.p.x,p.x),l.p.y-p.y,l.p.z-p.z);F D=len(d);if(D>l.r*2.5f)continue;V hv=norm(norm(d)-rd);F s=powf(clp(dot(n,hv)),40)*spec/(1+D*D);col=col+l.c*(ss(.10f,.20f,s)*.35f);}}
  lum=spec;return col+em;};
 par(hh,[&](int j){for(int i=0;i<w;i++){
   F sx=(i+.5f)/SS/(ppm*kx),sy=y1-(j+.5f)/SS/ppm;V ro(sx,cy,cz);V tgt(sx,sy,0);F ob=.22f;V rd=norm(tgt-ro+V(ob*7,0,0));ro.x-=ob*7*1.0f;
   P&o=B[(size_t)j*w+i];o.a=0;o.m=-1;o.dep=99;o.c=V(0);o.g=V(0);o.n=V(0);H h;
   F t0=FAR?(-1.9f-cz)/rd.z:3.f;F t=march(ro,rd,t0,FAR?20:14,h);
   if(!FAR&&t>0){V p=ro+rd*t;if(p.y<-.12f&&p.z>1.5f)t=-1;}
   F tt=t>0?t:14;
   if(t>0){V p=ro+rd*t;const F e=.0015f;V n=norm(V(map(p+V(e,0,0)).d-map(p-V(e,0,0)).d,map(p+V(0,e,0)).d-map(p-V(0,e,0)).d,map(p+V(0,0,e)).d-map(p-V(0,0,e)).d));
     F lum;V em;V col=shade(p,rd,n,h.m,lum,em);
     if((h.m==8&&lum>.05f&&n.y>.8f)||h.m==17){V r=norm(rd-n*(2*dot(rd,n))+V((vn(p*30)-.5f)*.03f,0,0));H h2;F t2=march(p+n*.01f,r,.02f,5,h2);V rc(.02f,.03f,.035f);if(t2>0){V q=p+n*.01f+r*t2;V n2=norm(V(map(q+V(e,0,0)).d-map(q-V(e,0,0)).d,map(q+V(0,e,0)).d-map(q-V(0,e,0)).d,map(q+V(0,0,e)).d-map(q-V(0,0,e)).d));F l2;V e2;rc=shade(q,r,n2,h2.m,l2,e2);}
       if(h.m==17){F fr=.35f+.65f*powf(1-clp(-dot(n,rd)),2.f);col=col*.7f+V(.006f,.022f,.030f)+rc*fr;F gl=ss(.72f,.80f,vn(V(wrp(p.x)*5,1,p.z*22)));col=col+V(.05f,.10f,.11f)*gl;}else col=mix(col,col*.6f+rc*.85f,lum*.8f);}
     o.c=col;o.a=1;o.m=h.m;o.dep=t;o.n=n;o.g=em;
     // depth haze
     F fz=FAR?ss(8.f,14.5f,t)*.34f:ss(5.5f,2.5f,t)*0;o.c=mix(o.c,Z==2?V(.035f,.060f,.115f):Z==3?V(.050f,.075f,.075f):V(.045f,.085f,.10f),fz);}
   // glow in air
   V fogc(0);for(auto&l:Ls){for(int q=-1;q<=1;q++){V lp=l.p+V(q*PX,0,0);V d=lp-ro;F b=dot(d,rd);F D=sqrtf(std::max(.02f,dot(d,d)-b*b));if(D>l.r*2.2f)continue;F I=(atanf((tt-b)/D)+atanf(b/D))/D;fogc=fogc+l.c*(I*.028f*ss(l.r*2.2f,0,D));}}
   if(FAR&&Z==1){F acc=0;for(int s=0;s<40;s++){F tz=t0+(tt-t0)*(s+.5f)/40;V q=ro+rd*tz;F hx=dx(q.x-sun.x*(q.y-3.65f)/sun.y*-1*-1,13.6f),hz=q.z-sun.z*(q.y-3.65f)/sun.y-3.1f;F r=len(V(hx*.9f,0,hz*1.1f));acc+=ss(1.15f,.65f,r)*(q.y<3.9f)*(.55f+.9f*fbm(V(wrp(q.x)*1.6f,q.y*.7f,q.z*2),3))*(tt-t0)/40;}fogc=fogc+V(.42f,.60f,.72f)*(acc*.20f);}
   if(FAR||o.a>0)o.c=o.c+fogc;
 }});
 // ink
 std::vector<F>ink((size_t)w*hh,0);
 for(int j=1;j<hh-1;j++)for(int i=0;i<w;i++){P&p=B[(size_t)j*w+i];if(p.m<0||p.m==8&&0)continue;F e=0;for(int q=0;q<4;q++){int ii=(i+(q==0)-(q==1)+w)%w;P&r=B[(size_t)(j+(q==2)-(q==3))*w+ii];if(r.m<0){e=std::max(e,.9f);continue;}if(r.dep-p.dep>.05f+.012f*p.dep*(p.m==8?6:1))e=1;if(r.m!=p.m&&!(p.m==6&&r.m==15))e=std::max(e,.75f);if(dot(r.n,p.n)<.6f)e=std::max(e,.55f);}ink[(size_t)j*w+i]=e;}
 std::vector<unsigned char>out((size_t)W*HH*4);
 auto tm=[](F x){x=std::max(0.f,x);x=x*(1+x*.18f)/(1+x*.62f);return powf(clp(x),1/1.55f);};
 for(int j=0;j<HH;j++)for(int i=0;i<W;i++){V s(0);F a=0;for(int y=0;y<SS;y++)for(int x=0;x<SS;x++){size_t k=(size_t)(j*SS+y)*w+i*SS+x;P&p=B[k];V q=p.c*(1-ink[k]*(FAR?.62f:.75f));s=s+V(tm(q.x),tm(q.y),tm(q.z))*p.a;a+=p.a;}
   unsigned char*o=&out[((size_t)j*W+i)*4];F ia=a>0?1/a:0;o[0]=clp(s.x*ia)*255;o[1]=clp(s.y*ia)*255;o[2]=clp(s.z*ia)*255;o[3]=a/(SS*SS)*255;}
 f=fopen(v[2],"wb");fwrite(&W,4,1,f);fwrite(&HH,4,1,f);fwrite(out.data(),1,out.size(),f);fclose(f);fprintf(stderr,"%d %d\n",W,HH);
}
