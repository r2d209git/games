// node test.mjs <app dir> <out dir> <width> <height> [dark]   (jsdom, @napi-rs/canvas 필요)
import {createRequire} from 'module';import fs from 'fs';import path from 'path';
const req=createRequire(process.cwd()+'/x.js');const {JSDOM}=req('jsdom');const N=req('@napi-rs/canvas');
const [app,out,w0,h0,dark]=process.argv.slice(2);const Wd=+w0,Hd=+h0;
const FD='node_modules/@fontsource/ibm-plex-sans-kr/files/';if(fs.existsSync(FD))for(const f of fs.readdirSync(FD))if(/(korean|latin)-(500|700)-normal(-\d+)?\.woff2$/.test(f))N.GlobalFonts.registerFromPath(FD+f,'IBM Plex Sans KR');
let html=fs.readFileSync(app+'/index.html','utf8').replace(/<script src="(.*?)"><\/script>/g,'');
const dom=new JSDOM(html,{url:'https://x.test/',runScripts:'outside-only',pretendToBeVisual:true});const w=dom.window,d=w.document;
const wide=Wd>=900,sw=wide?Wd-400:Wd,sh=wide?Hd-44:Hd-44-50;
Object.defineProperty(w,'innerWidth',{value:Wd});Object.defineProperty(w,'devicePixelRatio',{value:2});
const real=new WeakMap();const get=e=>{let c=real.get(e);if(!c){c=N.createCanvas(300,150);real.set(e,c)}return c};
const cp=w.HTMLCanvasElement.prototype;
Object.defineProperty(cp,'width',{get(){return get(this).width},set(v){get(this).width=Math.round(v)}});Object.defineProperty(cp,'height',{get(){return get(this).height},set(v){get(this).height=Math.round(v)}});
cp.getContext=function(){const g=get(this).getContext('2d');if(!g.__p){g.__p=1;const di=g.drawImage.bind(g);g.drawImage=(i,...a)=>di(real.get(i)||i,...a)}return g};
w.Path2D=N.Path2D;w.ResizeObserver=class{constructor(f){this.f=f}observe(){setTimeout(this.f,0)}disconnect(){}};
w.matchMedia=()=>({matches:!!dark,addEventListener(){}});
w.Element.prototype.getBoundingClientRect=function(){return{width:sw,height:sh,left:0,top:0}};
w.fetch=async f=>({ok:true,json:async()=>JSON.parse(fs.readFileSync(path.join(app,f),'utf8'))});
// light-dark()와 변수 풀기
const css=html.match(/<style>([\s\S]*?)<\/style>/)[1],vars={};for(const m of css.matchAll(/--([a-z]+):(light-dark\((#\w+),(#\w+)\)|#\w+)/g))vars[m[1]]=m[3]?(dark?m[4]:m[3]):m[2];
const gcs=w.getComputedStyle.bind(w);w.getComputedStyle=e=>e.style?.color?.startsWith('var(')?{color:vars[e.style.color.slice(6,-1)]}:gcs(e);
const cs=Object.getOwnPropertyDescriptor(w.CSSStyleDeclaration.prototype,'color');
w.eval('window.onerror=(m)=>{window.__err=m}');
const mk=w.document.createElement.bind(d);d.createElement=t=>{const e=mk(t);if(t==='i')Object.defineProperty(e,'style',{value:{color:''}});return e};
const DB={};if(process.env.DB){DB['data/users/u1/safe']={ids:['미리저장']};const snap=(k,id)=>({id,exists:k in DB,data:()=>DB[k],metadata:{fromCache:false}});
w.claude={use:async n=>n==='user'?{id:async()=>'u1'}:n==='db'?{doc:k=>({get:async()=>snap(k),set:async v=>{DB[k]=JSON.parse(JSON.stringify(v))}}),collection:c=>({get:async()=>({metadata:{fromCache:false},docs:Object.keys(DB).filter(k=>k.startsWith(c+'/')).map(k=>snap(k,k.split('/').pop()))})})}:null}}
const errs=[];w.addEventListener('error',e=>errs.push(String(e.error?.stack||e.message)));const ce=console.error;w.console.error=(...a)=>errs.push(a.map(x=>x?.stack||x).join(' '));
w.eval(fs.readFileSync(app+'/meta.js','utf8'));w.eval(fs.readFileSync(app+'/app.js','utf8'));
const wait=ms=>new Promise(r=>setTimeout(r,ms)),A=()=>w.__app,$=s=>d.querySelector(s);
const shot=n=>fs.writeFileSync(out+'/'+n+'.png',real.get($('#map')).toBuffer('image/png'));
let pass=0,fail=0;const t=(n,c,x='')=>{c?pass++:fail++;console.log(c?'ok  ':'FAIL',n,x)};
await wait(2000);
t('모든 핀 불러옴',A().P.length===w.META.total,A().P.length);t('불러오기 화면 사라짐',!$('#load'));shot('1-all');
const chip=async n=>{[...d.querySelectorAll('.chip')].find(b=>b.textContent===n).click();await wait(500)};
await chip('희귀 차량');t('희귀 차량만',A().shown.length>0&&A().shown.every(i=>A().P[i].c==='vehicle'&&A().P[i].h==='r'),A().shown.length);shot('2-rare');
await chip('특별 총기');t('특별 총기만',A().shown.every(i=>A().P[i].c==='weapon'&&A().P[i].h==='r'),A().shown.length);
await chip('이벤트');t('이벤트만',A().shown.every(i=>['event','side'].includes(A().P[i].c)),A().shown.length);
await chip('전체');t('전체로 돌아감',A().shown.length===w.META.total);
const q=$('#q');const find=async s=>{q.value=s;q.dispatchEvent(new w.Event('input'));await wait(300);return d.querySelectorAll('#res .row').length};
for(const s of ['비텔로','Vitello','금고 포트 겔혼','운석','외계인','희귀 엘레지','KZ-59','없는말없는말'])t('찾기 '+s,s.startsWith('없는')?await find(s)===0:await find(s)>1,$('#res b')?.textContent);
await find('Black Widow Emerus');d.querySelector('#res .row[data-i]').click();await wait(600);
t('찾은 결과로 공략 열림',!$('#sheet').hidden&&$('#sheet h2').textContent.includes('Black Widow'),$('#sheet').textContent.replace(/\s+/g,' ').slice(0,420));shot('3-detail');
$('#sheet [data-f]').click();await wait(200);t('찾음 표시',A().F.size>=1&&JSON.parse(w.localStorage.getItem('leonida-map-1')).found);
if(process.env.DB){await wait(1200);t('계정에 저장',DB['data/users/u1/vehicle']?.ids.length===1&&DB['data/users/u1/safe'].ids.length===1,JSON.stringify(DB))}
$('#sheet [data-n]').click();await wait(500);t('가까운 다음 자리',$('#sheet h2').textContent!=='Progen Black Widow Emerus',$('#sheet h2').textContent);
$('#sheet [data-x]').click();await wait(300);t('닫힘',$('#sheet').hidden);
// 지도에서 핀 누르기
await chip('이벤트');A().V.s=8;A().zoom(1);await wait(500);let hit=A().hits.find(x=>x[3].n===1);if(!hit){A().zoom(2);await wait(400);hit=A().hits.find(x=>x[3].n===1)}
if(hit){A().tap(hit[0],hit[1]);await wait(500);t('핀을 눌러 공략 열림',!$('#sheet').hidden,$('#sheet h2').textContent+' / '+$('#sheet p')?.textContent.slice(0,80))}else t('핀 찾기',false);shot('4-pin');
w.location.hash='map';await wait(300);t('뒤로 가면 닫힘',$('#sheet').hidden);
const cl=A().hits.find(x=>x[3].n>1);if(cl){const s=A().V.s;A().tap(cl[0],cl[1]);await wait(400);t('묶음 누르면 확대',A().V.s>s||!$('#sheet').hidden)}
$('#count').click();await wait(200);t('화면 목록',!$('#sheet').hidden,$('#sheet h2').textContent);
for(const v of ['filter','guide','guide-safe','guide-weapon','guide-vehicle','stats','mine']){w.location.hash=v;await wait(250);t('화면 '+v,d.body.dataset.view===v.split('-')[0]&&$('#v'+v.split('-')[0]).textContent.length>200)}
w.location.hash='stats';await wait(200);const L=()=>[...d.querySelectorAll('#sl .st')].map(x=>x.querySelector('b').textContent+' '+x.querySelector('strong').textContent);
console.log(L().slice(0,4));$('#sr').value='0';$('#sr').onchange({target:$('#sr')});$('#sm').value='2';$('#sm').onchange({target:$('#sm')});console.log('속도 순',L().slice(0,4));
d.querySelectorAll('#sl [data-v]')[0].click();d.querySelectorAll('#sl [data-v]')[1].click();t('나란히 비교',d.querySelectorAll('#cmp th').length===2,$('#cmp').textContent.slice(0,120));
$('#vstats [data-t=w]').click();await wait(100);console.log('총기',L().slice(0,4));t('총기 성능',L().length>0);
$('#sl [data-k]').click();await wait(600);t('성능표에서 지도로',d.body.dataset.view==='map'&&A().shown.length>0,A().shown.length+' '+$('#count').textContent);
await chip('전체');w.location.hash='filter';await wait(200);const cb=$('#c-safe');cb.click();await wait(200);t('종류 끄기',!A().shown.some(i=>A().P[i].c==='safe'));
const bad=[...d.querySelectorAll('*')].filter(e=>/undefined|NaN|\[object/.test([...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.data).join('')));t('깨진 글자 없음',!bad.length,bad.slice(0,2).map(e=>e.outerHTML.slice(0,150)).join());
t('오류 없음',!errs.length,errs.slice(0,3).join('\n'));console.log('통과',pass,'실패',fail);process.exit(fail?1:0);
