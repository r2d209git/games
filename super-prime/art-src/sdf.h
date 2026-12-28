#pragma once
#include <cmath>
#include <algorithm>
#include <vector>
#include <cstdio>
#include <cstring>
#include <functional>
#include <thread>
#include <atomic>
typedef float F;
struct V{F x,y,z;V(F a=0):x(a),y(a),z(a){}V(F a,F b,F c):x(a),y(b),z(c){}};
inline V operator+(V a,V b){return{a.x+b.x,a.y+b.y,a.z+b.z};}
inline V operator-(V a,V b){return{a.x-b.x,a.y-b.y,a.z-b.z};}
inline V operator*(V a,V b){return{a.x*b.x,a.y*b.y,a.z*b.z};}
inline V operator*(V a,F s){return{a.x*s,a.y*s,a.z*s};}
inline V operator/(V a,V b){return{a.x/b.x,a.y/b.y,a.z/b.z};}
inline V operator-(V a){return{-a.x,-a.y,-a.z};}
inline F dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
inline F len(V a){return sqrtf(dot(a,a));}
inline V norm(V a){return a*(1/std::max(1e-9f,len(a)));}
inline V cross(V a,V b){return{a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
inline F clp(F x,F a=0,F b=1){return x<a?a:x>b?b:x;}
inline F mix(F a,F b,F t){return a+(b-a)*t;}
inline V mix(V a,V b,F t){return a+(b-a)*t;}
inline F ss(F a,F b,F x){x=clp((x-a)/(b-a));return x*x*(3-2*x);}
inline V vabs(V a){return{fabsf(a.x),fabsf(a.y),fabsf(a.z)};}
inline V vmax(V a,F b){return{std::max(a.x,b),std::max(a.y,b),std::max(a.z,b)};}
inline V rotY(V p,F a){F c=cosf(a),s=sinf(a);return{c*p.x+s*p.z,p.y,-s*p.x+c*p.z};}
inline V rotX(V p,F a){F c=cosf(a),s=sinf(a);return{p.x,c*p.y-s*p.z,s*p.y+c*p.z};}
inline V rotZ(V p,F a){F c=cosf(a),s=sinf(a);return{c*p.x-s*p.y,s*p.x+c*p.y,p.z};}
inline F hsh(int x,int y,int z){unsigned h=x*374761393u+y*668265263u+z*2147483647u;h=(h^(h>>13))*1274126177u;h^=h>>16;return (h&0xffffff)/16777215.f;}
inline F vn(V p){int X=floorf(p.x),Y=floorf(p.y),Z=floorf(p.z);F x=p.x-X,y=p.y-Y,z=p.z-Z;x=x*x*(3-2*x);y=y*y*(3-2*y);z=z*z*(3-2*z);
 auto h=[&](int a,int b,int c){return hsh(X+a,Y+b,Z+c);};
 return mix(mix(mix(h(0,0,0),h(1,0,0),x),mix(h(0,1,0),h(1,1,0),x),y),mix(mix(h(0,0,1),h(1,0,1),x),mix(h(0,1,1),h(1,1,1),x),y),z);}
inline F fbm(V p,int o=4){F s=0,a=.5,n=0;for(int i=0;i<o;i++){s+=a*vn(p);n+=a;p=p*2.03f+V(1.7f,9.2f,3.1f);a*=.5;}return s/n;}
inline F ridge(V p,int o=3){F s=0,a=.5,n=0;for(int i=0;i<o;i++){s+=a*(1-fabsf(2*vn(p)-1));n+=a;p=p*2.1f+V(4.7f,1.2f,8.1f);a*=.5;}return s/n;}
inline F smin(F a,F b,F k){F h=std::max(k-fabsf(a-b),0.f)/k;return std::min(a,b)-h*h*k*.25f;}
inline F smax(F a,F b,F k){return -smin(-a,-b,k);}
inline F box(V p,V b,F r=0){V q=vabs(p)-b+V(r);return len(vmax(q,0))+std::min(std::max(q.x,std::max(q.y,q.z)),0.f)-r;}
inline F ell(V p,V r){F k0=len(p/r),k1=len(p/(r*r));return k0*(k0-1)/std::max(k1,1e-6f);}
// tapered capsule (cheap)
inline F cone(V p,V a,V b,F ra,F rb){V pa=p-a,ba=b-a;F h=clp(dot(pa,ba)/dot(ba,ba));return len(pa-ba*h)-mix(ra,rb,h);}
template<class Fn> void par(int n,Fn f){std::atomic<int>i(0);std::vector<std::thread>t;for(int k=0;k<4;k++)t.emplace_back([&]{int j;while((j=i++)<n)f(j);});for(auto&x:t)x.join();}
