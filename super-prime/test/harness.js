// jsdom + napi canvas 로 실제 페이지 코드를 돌려요 (브라우저 아님)
const {JSDOM}=require('jsdom'),NC=require('@napi-rs/canvas'),fs=require('fs'),path=require('path');
const F='/root/tools/node_modules/@expo-google-fonts/';NC.GlobalFonts.registerFromPath(F+'black-han-sans/400Regular/BlackHanSans_400Regular.ttf','Black Han Sans');NC.GlobalFonts.registerFromPath(F+'ibm-plex-sans-kr/600SemiBold/IBMPlexSansKR_600SemiBold.ttf','IBM Plex Sans KR');
const G='/root/game/';
module.exports=async function boot({w=390,h=410,storage={},clock,claude,dpr=2,noStore}={}){
  const html=fs.readFileSync(G+'index.html','utf8').replace(/<script src.*?<\/script>/g,'').replace(/<link[^>]*>/g,'');
  const dom=new JSDOM(html,{url:'https://x.test/',runScripts:'outside-only',pretendToBeVisual:false});const W=dom.window;const errs=[];
  const c={t:clock||Date.UTC(2026,11,26,3,0,0)};W.Date.now=()=>c.t;let pt=0;W.performance.now=()=>pt;
  for(const k in storage)W.localStorage.setItem(k,storage[k]);
  if(noStore)Object.defineProperty(W,'localStorage',{get(){throw new Error('denied')}});
  if(claude)W.claude=claude;
  W.devicePixelRatio=dpr;W.matchMedia=()=>({matches:false});W.PointerEvent=W.PointerEvent||class extends W.MouseEvent{constructor(t,o={}){super(t,o);Object.defineProperty(this,'pointerId',{value:o.pointerId||1});}};W.ResizeObserver=class{observe(){}};let rq=[];W.requestAnimationFrame=f=>{rq.push(f);return rq.length};W.cancelAnimationFrame=()=>{rq=[]};
  let hidden=false;Object.defineProperty(W.document,'hidden',{get:()=>hidden});
  const real=new WeakMap();const get=e=>{let r=real.get(e);if(!r){r=NC.createCanvas(e._w||300,e._h||150);real.set(e,r);}return r;};
  const P=W.HTMLCanvasElement.prototype;for(const[k,f]of[['width','_w'],['height','_h']])Object.defineProperty(P,k,{get(){return this[f]},set(v){this[f]=v;get(this)[k]=v;}});
  P.getContext=function(){const r=get(this).getContext('2d');if(!r.__p){r.__p=1;const d=r.drawImage.bind(r);r.drawImage=(im,...a)=>{for(const v of a)if(!Number.isFinite(v))throw new Error('NaN in drawImage');d(real.get(im)||im._im||im,...a)};}return r;};
  W.Image=class{set src(s){NC.loadImage(G+s).then(i=>{this._im=i;this.width=i.width;this.height=i.height;this.onload&&this.onload()},e=>this.onerror(e))}};
  W.HTMLElement.prototype.getBoundingClientRect=function(){return{left:0,top:0,right:w,bottom:h,width:w,height:h}};
  for(const f of['meta.js','core.js','scene.js','sound.js','app.js']){let s=fs.readFileSync(G+f,'utf8');if(f==='meta.js')s=s.replace('const META','window.META');if(f==='app.js')s='const META=window.META,Core=window.Core,Scene=window.Scene,Sound=window.Sound;'+s;
    dom.getInternalVMContext&&require('vm').runInContext('(function(){'+s+'}).call(window)',dom.getInternalVMContext(),{filename:f});}
  await new Promise(r=>{const i=setInterval(()=>{if(W.__game.scene){clearInterval(i);setTimeout(r,20)}},20)});
  const api={W,$:id=>W.document.getElementById(id),g:W.__game,c,
    run(sec,step=1/30){for(let t=0;t<sec;t+=step){pt+=step*1000;c.t+=step*1000;const q=rq;rq=[];q.forEach(f=>f(pt));}},
    fast(sec,bot){for(let t=0;t<sec;t+=.05){c.t+=50;if(bot)bot();W.__game.advance(.05);}},ptr(id,type,x=0,p=1){const e=new W.PointerEvent(type,{bubbles:true,cancelable:true,clientX:x,clientY:10,pointerId:p});W.document.getElementById(id).dispatchEvent(e);},key(t,k){W.dispatchEvent(new W.KeyboardEvent(t,{key:k,bubbles:true,cancelable:true}));},
    hide(v){hidden=v;W.document.dispatchEvent(new W.Event('visibilitychange'))},
    shot(p){fs.writeFileSync(p,real.get(W.document.getElementById('cv')).toBuffer('image/png'))},
    html(p,png){fs.writeFileSync(p,dom.serialize().replace('<canvas id="cv"></canvas>',`<img id="cv" src="${png}">`))}};
  return api;};
