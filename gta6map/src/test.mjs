// node test.mjs <app 폴더> <그림 폴더> <너비> <높이> [dark]  jsdom과 @napi-rs/canvas 필요. DB=1이면 저장 시험
// 화면마다 html을 남기고 shot.py가 그림으로 바꾼다(브라우저가 아니라 배치만 흉내 낸 그림)
import {createRequire} from 'module';import fs from 'fs';import path from 'path';
const req=createRequire(process.cwd()+'/x.js');const {JSDOM}=req('jsdom');const N=req('@napi-rs/canvas');
const [app,out,w0,h0,dark]=process.argv.slice(2);const Wd=+w0,Hd=+h0;fs.mkdirSync(out,{recursive:true});
const FD='node_modules/pretendard/dist/public/static/';for(const f of ['Bold','Medium','Regular'])if(fs.existsSync(FD))N.GlobalFonts.registerFromPath(FD+`Pretendard-${f}.otf`,'Pretendard');
const html=fs.readFileSync(app+'/index.html','utf8').replace(/<script src="(.*?)"><\/script>/g,'');
const dom=new JSDOM(html,{url:'https://x.test/',runScripts:'outside-only',pretendToBeVisual:true});const w=dom.window,d=w.document;
const wide=Wd>=900,mainH=wide?Hd-60:Hd-60-59,sw=wide?Wd-420:Wd;
Object.defineProperty(w,'innerWidth',{value:Wd});Object.defineProperty(w,'devicePixelRatio',{value:2});
const real=new WeakMap();const get=e=>{let c=real.get(e);if(!c){c=N.createCanvas(300,150);real.set(e,c)}return c};
const cp=w.HTMLCanvasElement.prototype;
Object.defineProperty(cp,'width',{get(){return get(this).width},set(v){get(this).width=Math.round(v)}});Object.defineProperty(cp,'height',{get(){return get(this).height},set(v){get(this).height=Math.round(v)}});
cp.getContext=function(){const g=get(this).getContext('2d');if(!g.__p){g.__p=1;const di=g.drawImage.bind(g);g.drawImage=(i,...a)=>di(real.get(i)||i,...a)}return g};
w.Path2D=N.Path2D;w.ResizeObserver=class{constructor(f){this.f=f}observe(){setTimeout(this.f,0)}disconnect(){}};
w.matchMedia=()=>({matches:!!dark,addEventListener(){}});
const PHT={home:250,half:mainH*.58,full:mainH-6,peek:84};
w.Element.prototype.getBoundingClientRect=function(){if(this.id==='panel'){const v=PHT[this.dataset.h]||300;return{width:sw,height:wide?mainH:v,left:0,top:0}}return{width:sw,height:mainH,left:0,top:0}};
w.fetch=async f=>({ok:true,json:async()=>JSON.parse(fs.readFileSync(path.join(app,f),'utf8'))});
const css=html.match(/<style>([\s\S]*?)<\/style>/)[1],vars={};for(const m of css.matchAll(/--([a-z]+):(light-dark\((#\w+),(#\w+)\)|#\w+)/g))vars[m[1]]??=m[3]?(dark?m[4]:m[3]):m[2];
const gcs=w.getComputedStyle.bind(w);w.getComputedStyle=e=>e.style?.color?.startsWith('var(')?{color:vars[e.style.color.slice(6,-1)]}:gcs(e);
const mk=d.createElement.bind(d);d.createElement=t=>{const e=mk(t);if(t==='i')Object.defineProperty(e,'style',{value:{color:''}});return e};
const DB={};if(process.env.DB){DB['data/users/u1/safe']={ids:['미리저장']};const snap=(k,id)=>({id,exists:k in DB,data:()=>DB[k],metadata:{fromCache:false}});
w.claude={use:async n=>n==='user'?{id:async()=>'u1'}:n==='db'?{doc:k=>({get:async()=>snap(k),set:async v=>{DB[k]=JSON.parse(JSON.stringify(v))}}),collection:c=>({get:async()=>({metadata:{fromCache:false},docs:Object.keys(DB).filter(k=>k.startsWith(c+'/')).map(k=>snap(k,k.split('/').pop()))})})}:null}}
const errs=[];w.addEventListener('error',e=>errs.push(String(e.error?.stack||e.message)));w.console.error=(...a)=>errs.push(a.map(x=>x?.stack||x).join(' '));
if(process.env.OLD)w.localStorage.setItem('leonida-map-1',JSON.stringify({found:{'safe-1':1,[process.env.OLD]:1},ops:{},cats:null,vt:'r',wt:'r'}));
for(const f of['meta','pics','app'])w.eval(fs.readFileSync(app+'/'+f+'.js','utf8'));
const wait=ms=>new Promise(r=>setTimeout(r,ms)),A=()=>w.__app,$=s=>d.querySelector(s);
const pal=k=>vars[k];const sym={};
const shot=n=>{A().draw();const png=real.get($('#map')).toBuffer('image/png').toString('base64');let b=dom.serialize();
  // 기호를 그림으로 펼치고 색 변수를 값으로 바꾼다
  const S={};d.querySelectorAll('#defs symbol').forEach(s=>S[s.id]=[s.getAttribute('viewBox'),s.innerHTML]);
  b=b.replace(/<svg[^>]*id="defs"[\s\S]*?<\/svg>/,'').replace(/<svg class="(\w+)( rare)?"([^>]*)><use href="#([\w-]+)"><\/use><\/svg>/g,(m,c,r,x,id)=>{const st=(x.match(/style="([^"]*)"/)||[])[1]||'';return`<span class="${c}X ${c}" style="${st}" data-svg="${id}" data-rare="${r?1:''}"></span>`}).replace(/<canvas[^>]*>\s*<\/canvas>/,`<img src="data:image/png;base64,${png}" style="position:absolute;left:0;top:0;width:${sw}px;height:${mainH}px">`);
  fs.writeFileSync(out+'/'+n+'.json',JSON.stringify({html:b,S,w:Wd,h:Hd,dark:!!dark,scroll:$('#find').classList.contains('on')?0:0}))};
let pass=0,fail=0;const t=(n,c,x='')=>{c?pass++:fail++;console.log(c?'ok  ':'FAIL',n,x)};
const hash=async(x,ms=350)=>{w.location.hash=x;await wait(ms)};const ttl=()=>$('#panel h2')?.textContent;
await wait(1800);
t('자료 불러옴',A()?.P.length===w.META.total,A()?.P.length);if(!A()?.P.length){console.log(errs.join('\n'));process.exit(1)}
t('첫 화면에 큰 단추 8개',d.querySelectorAll('.tile').length===8);t('지역 단추가 보임',A().hits.filter(h=>h[3].area).length>=6,A().hits.filter(h=>h[3].area).map(h=>h[3].area.n).join());shot('01-home');
if(process.env.OLD)t('첫 버전 찾음 표시 유지',A().F.has(process.env.OLD));
d.querySelector('.tile').click();await wait(900);t('희귀 차량 목록 한 번에',ttl()?.startsWith('희귀 차량')&&d.querySelectorAll('#rows .row').length>=20&&d.querySelectorAll('#rows .pic').length>=20,ttl());shot('02-list');
const dd=[...d.querySelectorAll('#rows .row>span:last-child')].map(x=>x.textContent);t('가까운 순서',dd.length>3,dd.slice(0,5).join());
d.querySelector('#rows .row').click();await wait(500);t('핀 하나 열림',A().SEL>=0&&$('.guide'),$('#panel').textContent.replace(/\s+/g,' ').slice(0,260));shot('03-detail');
const nm=ttl();$('[data-f]').click();await wait(150);t('찾음 표시',A().F.size>=1&&$('[data-f]').textContent.includes('찾음'));
if(process.env.DB){await wait(1200);t('계정에 저장',DB['data/users/u1/vehicle']?.ids.length===1&&DB['data/users/u1/safe'].ids.length===1)}
$('[data-n]').click();await wait(400);t('다음 가까운 곳',ttl()!==nm,ttl());
$('[data-back]').click();await wait(450);$('[data-back]')?.click();await wait(450);t('뒤로 가면 목록',ttl()?.startsWith('희귀 차량'),ttl());
$('#fk').value='슈퍼카';$('#fk').onchange();await wait(200);t('차종으로 거르기',A().shown.length>0&&A().shown.every(i=>A().P[i].g0==='super'),A().shown.length);
await hash('map');t('첫 화면으로',!!$('.tiles'));
await hash('find');const q=$('#q');const top=[];
const find=async s=>{q.value=s;q.dispatchEvent(new w.Event('input'));await wait(130);const r=[...d.querySelectorAll('#fr .row')].map(x=>x.querySelector('b').textContent+'|'+(x.querySelector('small[lang]')?.textContent||x.querySelector('small')?.textContent||''));return r};
const want=[['비텔로','비텔로'],['vitello','Vitello'],['비탤로','비텔로'],['vitelo','Vitello'],['비텔로 빨간색','비텔로'],['블랙위도우','블랙 위도'],['블랙 위도우 에메루스','블랙 위도 에메루스'],['kz59','KZ-59'],['KZ-59','KZ-59'],['겔혼 금고','포트 겔혼 금고'],['포트겔혼금고','포트 겔혼 금고'],['헬기','헬기'],['오토바이','오토바이'],['저격총','저격총'],['스나이퍼','저격총'],['샷건','산탄총'],['ufo','UFO'],['유에프오','이스터에그'],['ㅎㄱ','헬기'],['ㅂㅌㄹ','비텔로'],['금고','금고'],['현금인출기','끌고 가는 인출기'],['희귀차','희귀 차량'],['악어','악어'],['바이스비치 운석','바이스 비치 운석'],['햄릿','햄릿'],['엘레지','엘레지'],['쓰랙스','트랙스'],['thrax','Thrax'],['건틀렛','건틀릿'],['도미내이터','도미네이터'],['배트','배트'],['화염병','화염병'],['상어칼','샤크 나이프'],['보물','침몰선 보물'],['택시','택시'],['탱크','전차']];
let miss=[];let ms=0;for(const[s,x]of want){const r=await find(s);ms=Math.max(ms,A().R?.ms||0);const k=r.slice(0,6).findIndex(z=>z.toLowerCase().includes(x.toLowerCase()));if(k<0)miss.push(s+' -> '+r.slice(0,4).join(' / '));top.push(s+':'+(k+1))}
console.log(top.join('  '));t('찾기 '+want.length+'가지가 앞 6개 안에',!miss.length,miss.join('\n   '));t('찾기 빠르기',ms<400,Math.round(ms)+'ms');
await find('비텔로');shot('04-find');await find('겔혼 금고');shot('05-area');d.querySelector('#fr .row').click();await wait(500);t('지역과 종류로 목록',A().shown.every(i=>A().P[i].c==='safe'&&A().P[i].p==='포트 겔혼'),ttl());
await hash('find');t('최근 찾은 말',$('#fr')!=null&&(q.value='',q.dispatchEvent(new w.Event('input')),await wait(130),$('#fr').textContent.includes('최근에 찾은 말')));shot('06-blank');
await find('블랙 위도');d.querySelector('#fr .row').click();await wait(500);t('희귀 차 하나로 바로',ttl()?.includes('블랙 위도'),ttl());shot('07-rare');
await hash('q-near',600);A().zoom(6);await wait(500);shot('08-near');t('돈 되는 파밍',d.querySelectorAll('#rows .row').length>0,ttl());
const cl=A().hits.find(x=>x[3].n>1);if(cl){const s=A().V.s;A().tap(cl[0],cl[1]);await wait(400);t('묶음 누르면 확대',A().V.s>s||A().Q.id[0]==='s')}
await hash('map');const ar=A().hits.find(x=>x[3].area);A().tap(ar[0],ar[1]);await wait(600);t('지역 단추 누르기',ttl()?.startsWith(ar[3].area.n),ttl());shot('09-arealist');
// 구역 경계
{await hash('map',400);const c=$('#map'),ev=(k,x,y,p)=>{const e=new w.Event(k,{bubbles:true});Object.assign(e,{pointerId:1,pointerType:p});Object.defineProperty(e,'offsetX',{value:x});Object.defineProperty(e,'offsetY',{value:y});c.dispatchEvent(e)};
const at=n=>{const z=A().ZN.find(z=>z.n===n);return[(z.a.X-A().V.x)*A().V.s+A().W.w/2,(z.a.Y-A().V.y)*A().V.s+A().W.h/2]};
t('구역 64곳 읽음',A().ZN.length===64,A().ZN.length);const inz=A().ZN.filter(z=>{const i=A().P.filter(p=>p.p===z.n);return i.length}).length;console.log('핀 있는 구역',inz);
let [x,y]=at('마리아나 카운티');ev('pointermove',x,y,'mouse');t('마우스를 올리면 구역 이름',A().HOV&&!$('#tip').hidden&&$('#tip').textContent.includes(A().HOV.n),$('#tip').textContent);shot('z-hover');
let same=0,tot=0;for(let k=0;k<400;k++){const o=A().P[(k*37)%A().P.length],z=A().zoneAt((o.X-A().V.x)*A().V.s+A().W.w/2,(o.Y-A().V.y)*A().V.s+A().W.h/2);if(z){tot++;if(z.n===o.p)same++}}t('핀의 지역과 경계가 같음',same/tot>.94,same+'/'+tot);
ev('pointerleave',x,y,'mouse');t('마우스가 나가면 사라짐',!A().HOV&&$('#tip').hidden);
await hash('c-safe',500);A().V.s=4;const z0=A().ZN.find(z=>z.n==='크로스타운');A().V.x=z0.a.X;A().V.y=z0.a.Y;A().draw();let e=null;for(let a=20;a<A().W.w&&!e;a+=14)for(let b=20;b<200;b+=14)if(!A().hits.some(h=>Math.hypot(h[0]-a,h[1]-b)<h[2]+14)&&A().zoneAt(a,b)){e=[a,b];break}
const tp=(x,y)=>{ev('pointerdown',x,y,'touch');ev('pointerup',x,y,'touch')};tp(...e);t('손으로 빈 곳을 누르면 구역',A().TAP&&!$('#tag').hidden&&$('#tag a'),$('#tag').textContent);const pinned=A().TAP.n;shot('z-tap');
ev('pointerdown',...e,'touch');ev('pointermove',e[0]+30,e[1]+30,'touch');ev('pointerup',e[0]+30,e[1]+30,'touch');t('끌어도 구역이 안 바뀜',A().TAP?.n===pinned);A().draw();
const hp=A().hits.find(h=>h[3].n===1&&h[0]>20&&h[0]<A().W.w-20&&h[1]>20&&h[1]<A().W.h-20);if(hp){tp(hp[0],hp[1]);await wait(400);t('핀을 누르면 핀이 먼저',A().SEL>=0)}
A().V.s=2;const zi=A().ZN.find(z=>z.n==='햄릿').a.i;await hash('a-'+zi,600);t('지역 목록에서도 경계',ttl().startsWith('햄릿'));shot('z-area')}
for(const v of['kinds','guide-safe','guide-vehicle','guide-weapon','book','mine']){await hash(v,250);const e=$('#v'+v.split('-')[0]);t('화면 '+v,e.classList.contains('on')&&e.textContent.length>200);if(!['guide-vehicle','guide-weapon'].includes(v))shot('1-'+v)}
await hash('kinds',200);$('#vkinds [data-m]').click();await wait(80);d.querySelector('#vkinds [data-c=safe]').click();await wait(60);d.querySelector('#vkinds [data-c=bank]').click();await wait(60);$('#vkinds [data-see]').click();await wait(500);t('여러 종류 함께',A().shown.every(i=>['safe','bank'].includes(A().P[i].c))&&A().shown.length>400,ttl());
await hash('book',200);$('#sr').value='0';$('#sr').onchange({target:$('#sr')});$('#sm').value='2';$('#sm').onchange({target:$('#sm')});const L=()=>[...d.querySelectorAll('#sl .st')].map(x=>x.querySelector('b').textContent+' '+x.querySelector('strong').textContent);console.log('속도 순',L().slice(0,3).join(', '));
d.querySelectorAll('#sl [data-v]')[0].click();d.querySelectorAll('#sl [data-v]')[2].click();t('나란히 비교',d.querySelectorAll('#cmp th').length===2);$('#sq').value='엘레지';$('#sq').oninput({target:$('#sq')});t('도감에서 찾기',L().length>2&&L()[0].includes('엘레지'),L().slice(0,3).join());
$('#vbook [data-t=w]').click();await wait(80);shot('1-bookw');$('#sl [data-k]').click();await wait(500);t('도감에서 위치로',A().Q||A().SEL>=0,ttl());
await hash('q-found',400);t('찾은 곳 다시 보기',A().shown.length>=1,ttl());
const bad=[];for(const r of['map','c-event','c-card','c-weapon','c-vehicle','mine']){await hash(r,250);for(const e of d.querySelectorAll('main *'))if(/undefined|NaN|\[object|null/.test([...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.data).join('')))bad.push(r+e.outerHTML.slice(0,120))}
t('깨진 글자 없음',!bad.length,bad.slice(0,2).join());t('없는 그림 없음',![...d.querySelectorAll('use')].some(u=>!d.querySelector(u.getAttribute('href').replace('#','#defs #'))));
t('오류 없음',!errs.length,errs.slice(0,3).join('\n'));console.log('통과',pass,'실패',fail);process.exit(fail?1:0);
