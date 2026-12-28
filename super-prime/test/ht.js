// 택티컬 버전을 jsdom + napi canvas로 돌려요 (브라우저 아님). 시간은 모두 가상 시계
const {JSDOM}=require('jsdom'),NC=require('@napi-rs/canvas'),fs=require('fs'),vm=require('vm');
const F='/root/tools/node_modules/@expo-google-fonts/';NC.GlobalFonts.registerFromPath(F+'black-han-sans/400Regular/BlackHanSans_400Regular.ttf','Black Han Sans');NC.GlobalFonts.registerFromPath(F+'ibm-plex-sans-kr/600SemiBold/IBMPlexSansKR_600SemiBold.ttf','IBM Plex Sans KR');
const G=process.env.GAME||'/root/tac/',IC=new Map();
module.exports=async function boot({w=780,h=360,storage={},claude,dpr=1.5,noStore,draw=true,seed,audio}={}){
  const html=fs.readFileSync(G+'index.html','utf8').replace(/<script src.*?<\/script>/g,'').replace(/<link[^>]*>/g,'');
  const dom=new JSDOM(html,{url:'https://x.test/',runScripts:'outside-only',pretendToBeVisual:false}),W=dom.window;let pt=0,now=Date.UTC(2026,11,26,3);const errs=[];
  W.innerWidth=w;W.innerHeight=h;W.Date.now=()=>now;W.performance.now=()=>pt;let rq=[],to=[],tid=1;W.requestAnimationFrame=f=>{rq.push(f);return 1};W.setTimeout=(f,ms=0)=>{to.push({f,at:pt+ms,id:tid});return tid++};W.clearTimeout=i=>{to=to.filter(q=>q.id!==i)};
  if(seed){let s=seed;W.Math.random=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}}
  for(const k in storage)W.localStorage.setItem(k,storage[k]);if(noStore)Object.defineProperty(W,'localStorage',{get(){throw new Error('denied')}});if(claude)W.claude=claude;
  W.devicePixelRatio=dpr;W.matchMedia=()=>({matches:false});let hidden=false;Object.defineProperty(W.document,'hidden',{get:()=>hidden});
  const real=new WeakMap(),get=e=>{let r=real.get(e);if(!r){r=NC.createCanvas(e._w||300,e._h||150);real.set(e,r)}return r},P=W.HTMLCanvasElement.prototype;for(const[k,f]of[['width','_w'],['height','_h']])Object.defineProperty(P,k,{get(){return this[f]},set(v){this[f]=v;get(this)[k]=v}});
  P.getContext=function(){const r=get(this).getContext('2d');if(!r.__p){r.__p=1;const d=r.drawImage.bind(r);r.drawImage=(im,...a)=>{for(const v of a)if(!Number.isFinite(v))throw new Error('NaN in drawImage');const q=real.get(im)||im&&im._im;if(!q)throw new Error('그림 없음');d(q,...a)}}return r};
  W.Image=class{set src(s){const p=IC.get(s)||NC.loadImage(G+s);IC.set(s,p);p.then(i=>{this._im=i;this.width=i.width;this.height=i.height;this.onload&&this.onload()},()=>this.onerror())}};
  /*opt.audio*/if(audio)audio(W,()=>pt);
  const cx=dom.getInternalVMContext();for(const m of fs.readFileSync(G+'index.html','utf8').matchAll(/script src="(.*?)"/g))vm.runInContext(fs.readFileSync(G+m[1],'utf8'),cx,{filename:m[1]});
  const g=W.__game,$=id=>W.document.getElementById(id),flush=()=>new Promise(r=>setImmediate(r));
  for(let i=0;i<400&&!g.field;i++)await new Promise(r=>setTimeout(r,10));
  const api={W,$,g,errs,flush,
    async run(sec,step=1/30){for(let t=0;t<sec;t+=step){pt+=step*1000;now+=step*1000;const due=to.filter(q=>q.at<=pt);to=to.filter(q=>q.at>pt);due.forEach(q=>q.f());const q=rq;rq=[];q.forEach(f=>f(pt));await flush();await flush()}},
    async until(f,max=60){for(let t=0;t<max;t+=.1){if(f())return true;await api.run(.1,.05)}return false},
    click(sel){const e=typeof sel==='string'?W.document.querySelector(sel):sel;if(!e)throw new Error('없음 '+sel);if(e.disabled)throw new Error('꺼짐 '+sel);e.dispatchEvent(new W.MouseEvent('click',{bubbles:true,cancelable:true}))},
    tapCv(x,y){const r=g.rot;$('cv').dispatchEvent(new W.MouseEvent('click',{bubbles:true,clientX:r?w-y:x,clientY:r?x:y}))},cell(x,y){const[a,b]=g.field.P(x,y);api.tapCv(a,b)},
    png(p){fs.writeFileSync(p,real.get($('cv')).toBuffer('image/png'))},hide(v){hidden=v;W.document.dispatchEvent(new W.Event('visibilitychange'))},
    page(name){const png='/root/g/'+name+'-cv.png';api.png(png);fs.writeFileSync('/root/g/'+name+'.html',dom.serialize().replace(/<canvas id="cv"[^>]*><\/canvas>/,`<img id="cv" src="file://${png}">`).replace('</head>',`<style>${fs.readFileSync(G+'style.css','utf8').replace(/url\(img/g,'url('+G+'img')}</style></head>`).replace(/(src="|url\()img\//g,'$1file://'+G+'img/'))}};
  const oe=W.console.error;W.addEventListener('error',e=>errs.push(e.message));return api};
